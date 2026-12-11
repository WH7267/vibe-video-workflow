# -*- coding: utf-8 -*-
"""Resolve GitHub-Release-safe ASCII/Pinyin filenames for rendered MP4s.

GitHub Releases strips non-ASCII characters (like Chinese Hanzi) from uploaded
asset filenames, which turns `凯利公式_zh.mp4` into `_zh.mp4` / `zh.mp4`.
This helper converts Chinese titles (`exportZh` or `《...》`) into readable
CamelCase Pinyin filenames (e.g. `KaiLiGongShi_zh.mp4`) and writes a release
summary mapping Pinyin filenames back to the original Chinese/English titles.
"""
import argparse
import re
import shutil
import unicodedata
from pathlib import Path


def _is_hanzi(ch: str) -> bool:
    code = ord(ch)
    return (0x4E00 <= code <= 0x9FFF) or (0x3400 <= code <= 0x4DBF)


def to_pinyin_ascii(text: str, max_len: int = 88) -> str:
    """Convert mixed Chinese/English text into a readable ASCII Pinyin identifier."""
    try:
        from pypinyin import Style, lazy_pinyin
    except ImportError:
        lazy_pinyin = None
        Style = None

    tokens: list[str] = []
    cur: list[str] = []

    def flush_cur():
        if not cur:
            return
        raw = "".join(cur)
        cur.clear()
        norm = unicodedata.normalize("NFKD", raw).encode("ascii", "ignore").decode("ascii")
        cleaned = re.sub(r"[^A-Za-z0-9-]+", "_", norm).strip("_-")
        if cleaned:
            tokens.append(cleaned)

    def push_hanzi_run(run: str):
        if not run or lazy_pinyin is None:
            return
        syllables = lazy_pinyin(run, style=Style.NORMAL, v_to_u=False, errors=lambda s: [s])
        camel = "".join(
            re.sub(r"[^A-Za-z0-9]+", "", s).capitalize()
            for s in syllables
            if re.sub(r"[^A-Za-z0-9]+", "", s)
        )
        if camel:
            tokens.append(camel)

    han_buf: list[str] = []
    for ch in text:
        if _is_hanzi(ch):
            flush_cur()
            han_buf.append(ch)
        else:
            if han_buf:
                push_hanzi_run("".join(han_buf))
                han_buf.clear()
            if ch.isascii() and (ch.isalnum() or ch in "-"):
                cur.append(ch)
            else:
                flush_cur()
    flush_cur()
    if han_buf:
        push_hanzi_run("".join(han_buf))

    joined = "_".join(t for t in tokens if t)
    joined = re.sub(r"_+", "_", joined).strip("._-")
    if len(joined) > max_len:
        cut = joined[:max_len]
        if "_" in cut and cut.rfind("_") >= max_len // 2:
            cut = cut[: cut.rfind("_")]
        joined = cut.strip("._-")
    return joined


def resolve_raw_title(proj: Path, film_txt: str, lang_tag: str) -> str:
    """Read the raw human-readable Chinese/English title from film.js or markdown docs."""
    key = "exportEn" if lang_tag == "en" else "exportZh"
    m = re.search(rf'\b{key}\s*:\s*["\']([^"\']+)["\']', film_txt)
    if m:
        return m.group(1).strip()
    if lang_tag != "en":
        for doc in ("facts.md", "storyboard.md", "publish.md"):
            p = proj / doc
            if p.exists():
                dm = re.search(r"《([^》]+)》", p.read_text(encoding="utf-8", errors="ignore"))
                if dm:
                    return dm.group(1).strip()
    else:
        for line in film_txt.splitlines()[:8]:
            lm = re.match(r"^\s*(?:/\*|\*)\s*([A-Za-z0-9][^*/]{3,})$", line)
            if lm and "Duration:" not in lm.group(1) and "Pure deterministic" not in lm.group(1):
                return lm.group(1).strip()
    return proj.name


def resolve_release_stem(proj: Path, film_txt: str, lang_tag: str) -> tuple[str, str]:
    """Return `(raw_title, release_ascii_stem)` for a rendered language variant."""
    raw_title = resolve_raw_title(proj, film_txt, lang_tag)
    slug_fallback = to_pinyin_ascii(proj.name) or re.sub(r"[^A-Za-z0-9._-]+", "_", proj.name).strip("._-") or "video"

    if lang_tag != "en":
        pm = re.search(r'\bexportPinyin\s*:\s*["\']([^"\']+)["\']', film_txt)
        if pm:
            custom = re.sub(r"[^A-Za-z0-9._-]+", "_", pm.group(1).strip()).strip("._-")
            if custom:
                return raw_title, custom
        stem = to_pinyin_ascii(raw_title) or slug_fallback
        return raw_title, stem

    stem = to_pinyin_ascii(raw_title) or slug_fallback
    return raw_title, stem


def stage_release_assets(proj: Path, out_dir: Path, notes_path: Path | None = None, backend: str = "Modal") -> list[tuple[Path, str]]:
    """Copy `renders/final*.mp4` into `out_dir` with ASCII/Pinyin asset names."""
    out_dir.mkdir(parents=True, exist_ok=True)
    film_txt = (proj / "film.js").read_text(encoding="utf-8", errors="ignore") if (proj / "film.js").exists() else ""
    staged: list[tuple[Path, str]] = []
    note_lines = [f"Rendered by {backend}. Direct MP4 downloads below (no unzip needed):", ""]

    for src in sorted((proj / "renders").glob("final*.mp4")):
        stem = src.stem
        lang_tag = stem[len("final_"):] if stem.startswith("final_") else ""
        raw_title, ascii_stem = resolve_release_stem(proj, film_txt, lang_tag)
        suffix = f"_{lang_tag}" if lang_tag else ""
        dest = out_dir / f"{ascii_stem}{suffix}.mp4"
        shutil.copy2(src, dest)
        staged.append((dest, raw_title))
        note_lines.append(f"- `{dest.name}` -> {raw_title}")
        print(f"Release asset: {src.name} -> {dest.name} ({raw_title})")

    if notes_path is not None:
        notes_path.write_text("\n".join(note_lines) + "\n", encoding="utf-8")
    return staged


def main():
    parser = argparse.ArgumentParser(description="Stage Release MP4s with Pinyin/ASCII filenames")
    parser.add_argument("project", help="Project directory")
    parser.add_argument("--out-dir", required=True, help="Staging directory for release MP4 assets")
    parser.add_argument("--notes", help="Optional path to write markdown release notes")
    parser.add_argument("--backend", default="Modal distributed cloud", help="Backend label for notes")
    args = parser.parse_args()
    stage_release_assets(
        Path(args.project).resolve(),
        Path(args.out_dir).resolve(),
        Path(args.notes).resolve() if args.notes else None,
        args.backend,
    )


if __name__ == "__main__":
    main()
