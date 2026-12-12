# -*- coding: utf-8 -*-
"""Scheduled YouTube Data API v3 batch uploader for Vibe Knowledge Studio.

Uploads pre-rendered Chinese (`--lang zh`) or English (`--lang en`) videos from
`F:\\完整影片-CH` / `F:\\完整影片-EN` using titles, descriptions, and tags parsed
from `projects/<topic>/publish.md` or `publish_en.md`, with resumable uploads,
idempotent state checkpoints, and RFC3339 `publishAt` scheduling.

Note on YouTube default API quota:
  A standard Google Cloud project grants 10,000 units/day, and `videos.insert`
  costs ~1,600 units (~6 videos/day). Use `--limit 5` per daily run (or request
  a quota increase in Google Cloud Console); re-running resumes cleanly from the
  saved state file (`secrets/youtube_state_<lang>.json`) without duplicates.

Example dry-run:
  python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --dry-run
  python scripts/youtube_upload.py --lang en --start-at 2026-12-14T21:00:00-05:00 --dry-run

Example live upload (first 5 scheduled 24h apart):
  python scripts/youtube_upload.py --lang zh --start-at 2026-12-14T20:00:00+08:00 --limit 5
"""
import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS_DIR = ROOT / "projects"
SECRETS_DIR = ROOT / "secrets"

ORDERED_PREFIXES = ("经济学", "定律", "心理")
ZH_FALLBACK_EXPORT = {
    "心理01_假性休息与躺平疲惫_rest_burnout": "假性休息与躺平式疲惫",
}


def discover_ordered_projects() -> list[Path]:
    """Return the 30 series projects in canonical series order (Econ -> Laws -> Psych)."""
    dirs = [p for p in PROJECTS_DIR.iterdir() if p.is_dir()]
    econ = sorted(p for p in dirs if p.name.startswith("经济学"))
    laws = sorted(p for p in dirs if p.name.startswith("定律"))
    psych = sorted(p for p in dirs if p.name.startswith("心理"))
    return econ + laws + psych


def parse_publish_pack(md_path: Path) -> dict:
    """Parse title, description, tags, and pinned comment draft from publish*.md."""
    text = md_path.read_text(encoding="utf-8")
    sections: dict[str, list[str]] = {}
    current = None
    for line in text.splitlines():
        if line.startswith("## "):
            current = line[3:].strip()
            sections[current] = []
        elif current is not None:
            sections[current].append(line)

    def get_section(keywords: tuple[str, ...]) -> str:
        for heading, lines in sections.items():
            if any(k in heading for k in keywords):
                return "\n".join(lines).strip()
        return ""

    raw_title = get_section(("推荐标题", "Recommended Title"))
    title = next((ln.strip() for ln in raw_title.splitlines() if ln.strip()), md_path.parent.name)
    # YouTube hard limit is 100 characters
    if len(title) > 100:
        title = title[:97].rstrip() + "..."

    desc = get_section(("视频简介", "Video Description", "Description"))
    # YouTube hard limit is 5000 characters
    if len(desc) > 5000:
        desc = desc[:4990].rstrip()

    hashtags = re.findall(r"#([^\s#]+)", desc)
    tags = []
    seen = set()
    for t in hashtags:
        clean = t.strip(".,!?;:()[]")
        if clean and clean.lower() not in seen:
            seen.add(clean.lower())
            tags.append(clean)

    pinned = get_section(("置顶互动评论", "Pinned Comment"))
    return {"title": title, "description": desc, "tags": tags[:30], "pinned_comment": pinned}


def resolve_video_path(proj: Path, lang: str) -> Path | None:
    """Locate the matching rendered MP4 in F:\\完整影片-CH or F:\\完整影片-EN (or renders/)."""
    film_txt = (proj / "film.js").read_text(encoding="utf-8", errors="ignore")
    key = "exportEn" if lang == "en" else "exportZh"
    m = re.search(rf"\b{key}\s*:\s*['\"]([^'\"]+)['\"]", film_txt)
    export_stem = m.group(1).strip() if m else proj.name

    lib_dir = Path("F:/完整影片-EN" if lang == "en" else "F:/完整影片-CH")
    candidates = [lib_dir / f"{export_stem}.mp4"]
    if lang == "zh" and proj.name in ZH_FALLBACK_EXPORT:
        candidates.append(lib_dir / f"{ZH_FALLBACK_EXPORT[proj.name]}.mp4")
    candidates.append(proj / "renders" / f"final_{lang}.mp4")

    for c in candidates:
        if c.exists() and c.stat().st_size > 1024 * 1024:
            return c
    return None


def get_youtube_service(client_secrets: Path, token_file: Path, post_comments: bool):
    """Authenticate via OAuth2 InstalledAppFlow and cache refresh token per channel."""
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    scopes = [
        "https://www.googleapis.com/auth/youtube.upload",
        "https://www.googleapis.com/auth/youtube.readonly",
    ]
    if post_comments:
        scopes.append("https://www.googleapis.com/auth/youtube.force-ssl")

    creds = None
    if token_file.exists():
        creds = Credentials.from_authorized_user_file(str(token_file), scopes)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not client_secrets.exists():
                raise FileNotFoundError(
                    f"Missing OAuth client secrets: {client_secrets}\n"
                    "Follow references/youtube-setup.md to download Desktop OAuth JSON first."
                )
            flow = InstalledAppFlow.from_client_secrets_file(str(client_secrets), scopes)
            creds = flow.run_local_server(port=0)
        token_file.parent.mkdir(parents=True, exist_ok=True)
        token_file.write_text(creds.to_json(), encoding="utf-8")

    return build("youtube", "v3", credentials=creds)


def resumable_upload(youtube, body: dict, media_path: Path) -> str:
    """Execute chunked resumable upload with transient backoff and return video ID."""
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    media = MediaFileUpload(str(media_path), chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    retries = 0
    while response is None:
        try:
            status, response = request.next_chunk()
            if status:
                print(f"    Upload progress: {int(status.progress() * 100)}%")
        except HttpError as err:
            if err.resp.status in (500, 502, 503, 504) and retries < 5:
                retries += 1
                wait_s = 2 ** retries
                print(f"    Transient HTTP {err.resp.status}, retrying in {wait_s}s...")
                time.sleep(wait_s)
            else:
                raise
    return response["id"]


def load_state(state_path: Path) -> dict:
    if state_path.exists():
        return json.loads(state_path.read_text(encoding="utf-8"))
    return {"uploaded": {}}


def save_state(state_path: Path, state: dict):
    state_path.parent.mkdir(parents=True, exist_ok=True)
    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="Scheduled YouTube Data API v3 Batch Uploader")
    parser.add_argument("--lang", required=True, choices=["zh", "en"], help="Channel language edition")
    parser.add_argument("--start-at", required=True, help="Start date/time with timezone ISO-8601 (e.g. 2026-12-14T10:00:00+08:00)")
    parser.add_argument("--interval-hours", type=float, default=24.0, help="Hours between scheduled videos when --slots is omitted")
    parser.add_argument("--slots", default="", help="Comma-separated daily HH:MM slots (e.g. '10:00,17:00'); overrides --interval-hours")
    parser.add_argument("--category-id", default="27", help="YouTube categoryId (27 = Education)")
    parser.add_argument("--client-secrets", default=str(SECRETS_DIR / "youtube_client_secret.json"))
    parser.add_argument("--token-file", help="Override OAuth token path (default secrets/token_<lang>.json)")
    parser.add_argument("--state-file", help="Override upload checkpoint JSON")
    parser.add_argument("--limit", type=int, default=5, help="Max uploads per run (default 5 to fit 10k/day quota)")
    parser.add_argument("--no-schedule", action="store_true", help="Upload immediately as --privacy without publishAt")
    parser.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    parser.add_argument("--post-comment", action="store_true", help="Post pinned-comment draft as top-level comment (requires force-ssl)")
    parser.add_argument("--dry-run", action="store_true", help="Validate all files, titles, and schedule timestamps without API calls")
    parser.add_argument("--expect-channel", default="", help="Abort and clear token if authenticated channel title does not contain this substring")
    parser.add_argument("--exclude-channel", default="", help="Abort and clear token if authenticated channel title contains this substring")
    args = parser.parse_args()

    start_dt = datetime.fromisoformat(args.start_at)
    if start_dt.tzinfo is None:
        raise ValueError("--start-at must include timezone offset, e.g. +08:00 or -05:00")

    token_file = Path(args.token_file) if args.token_file else SECRETS_DIR / f"token_{args.lang}.json"
    state_file = Path(args.state_file) if args.state_file else SECRETS_DIR / f"youtube_state_{args.lang}.json"
    state = load_state(state_file)

    projects = discover_ordered_projects()
    if not projects:
        raise RuntimeError(f"No series projects found under {PROJECTS_DIR}")

    slots = []
    if args.slots.strip():
        for tok in args.slots.split(","):
            hh_str, mm_str = tok.strip().split(":")
            slots.append((int(hh_str), int(mm_str)))

    pub_name = "publish_en.md" if args.lang == "en" else "publish.md"
    queue = []
    for idx, proj in enumerate(projects):
        pub_path = proj / pub_name
        mp4_path = resolve_video_path(proj, args.lang)
        if slots:
            day_offset = idx // len(slots)
            hh, mm = slots[idx % len(slots)]
            publish_dt = start_dt.replace(hour=hh, minute=mm, second=0, microsecond=0) + timedelta(days=day_offset)
        else:
            publish_dt = start_dt + timedelta(hours=args.interval_hours * idx)
        queue.append((idx + 1, proj, pub_path, mp4_path, publish_dt))

    missing = [(i, p.name) for i, p, pub, mp4, _ in queue if not pub.exists() or mp4 is None]
    if missing:
        print("Missing files detected:")
        for i, name in missing:
            print(f"  [{i:02d}] {name}")
        sys.exit(1)

    pending = [(i, p, pub, mp4, dt) for i, p, pub, mp4, dt in queue if p.name not in state["uploaded"]]
    print(f"[{args.lang.upper()}] Total={len(queue)}, Already uploaded={len(state['uploaded'])}, Pending={len(pending)}")

    if args.dry_run:
        for i, p, pub, mp4, dt in pending[: args.limit if args.limit > 0 else len(pending)]:
            meta = parse_publish_pack(pub)
            sz_mb = mp4.stat().st_size / (1024 * 1024)
            sched = "(immediate)" if args.no_schedule else dt.isoformat()
            print(f"  [{i:02d}] {p.name}")
            print(f"       MP4   : {mp4} ({sz_mb:.2f} MB)")
            print(f"       Title : {meta['title']} ({len(meta['title'])} chars)")
            print(f"       Tags  : {', '.join(meta['tags'][:6])}")
            print(f"       Slot  : {sched}")
        print("DRY_RUN_OK")
        return

    youtube = get_youtube_service(Path(args.client_secrets), token_file, args.post_comment)
    try:
        ch_resp = youtube.channels().list(part="snippet", mine=True).execute()
        ch_items = ch_resp.get("items") or []
        if ch_items:
            ch = ch_items[0]
            ch_title = ch["snippet"]["title"]
            print(f"Authenticated YouTube Channel: {ch_title} (id={ch['id']})")
            if args.exclude_channel and args.exclude_channel.lower() in ch_title.lower():
                token_file.unlink(missing_ok=True)
                raise RuntimeError(
                    f"Excluded channel selected ('{ch_title}', contains '{args.exclude_channel}'). "
                    "Cleared token; please re-run and pick the right Brand Account."
                )
            if args.expect_channel and args.expect_channel.lower() not in ch_title.lower():
                token_file.unlink(missing_ok=True)
                raise RuntimeError(
                    f"Wrong channel selected ('{ch_title}', expected '{args.expect_channel}'). "
                    "Cleared token; please re-run and pick the matching Brand Account."
                )
        else:
            print("Warning: Authenticated account returned 0 channels.")
    except Exception as exc:
        print(f"Warning: could not fetch channel info: {exc}")
    uploaded_now = 0
    for i, p, pub, mp4, dt in pending:
        if args.limit > 0 and uploaded_now >= args.limit:
            print(f"Reached --limit {args.limit}; run again next quota window to resume.")
            break
        meta = parse_publish_pack(pub)
        status_obj = {
            "privacyStatus": args.privacy if args.no_schedule else "private",
            "selfDeclaredMadeForKids": False,
        }
        if not args.no_schedule:
            status_obj["publishAt"] = dt.isoformat()

        body = {
            "snippet": {
                "title": meta["title"],
                "description": meta["description"],
                "tags": meta["tags"],
                "categoryId": args.category_id,
                "defaultLanguage": "en" if args.lang == "en" else "zh-Hans",
                "defaultAudioLanguage": "en" if args.lang == "en" else "zh-Hans",
            },
            "status": status_obj,
        }
        print(f"[{i:02d}/30] Uploading {mp4.name} -> '{meta['title']}' (publishAt={status_obj.get('publishAt', args.privacy)})")
        vid_id = resumable_upload(youtube, body, mp4)
        print(f"    Uploaded videoId={vid_id} -> https://youtu.be/{vid_id}")
        try:
            v_info = youtube.videos().list(part="status", id=vid_id).execute().get("items") or []
            if v_info:
                st = v_info[0].get("status", {})
                print(f"    Server status: privacyStatus={st.get('privacyStatus')}, publishAt={st.get('publishAt')}")
        except Exception as exc:
            print(f"    Warning: status check failed: {exc}")

        state["uploaded"][p.name] = {
            "idx": i,
            "video_id": vid_id,
            "title": meta["title"],
            "publish_at": status_obj.get("publishAt"),
            "file": str(mp4),
        }
        save_state(state_file, state)
        uploaded_now += 1

        if args.post_comment and meta["pinned_comment"]:
            try:
                youtube.commentThreads().insert(
                    part="snippet",
                    body={
                        "snippet": {
                            "videoId": vid_id,
                            "topLevelComment": {"snippet": {"textOriginal": meta["pinned_comment"]}},
                        }
                    },
                ).execute()
                print("    Posted starter comment (pin in YouTube Studio).")
            except Exception as exc:
                print(f"    Warning: comment post failed: {exc}")


if __name__ == "__main__":
    main()
