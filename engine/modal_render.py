# -*- coding: utf-8 -*-
"""Distributed cloud renderer on Modal.com for Vibe Knowledge Studio.

Usage (from GitHub Actions or local CLI after `modal token new`):
  modal run engine/modal_render.py --project projects/survivorship_bias --lang both --bgm-preset aggro
"""
import importlib.util
import os
import shutil
import subprocess
from pathlib import Path

import modal

APP_NAME = "vibe-knowledge-studio"
REMOTE_ROOT = Path("/workspace")
OPT_FONTS = Path("/opt/vk_fonts")

OFL_FONTS = {
    "NotoSerifSC-VF.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    "NotoSansSC-VF.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",
    "CormorantGaramond.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf",
    "CormorantGaramond-Italic.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf",
    "Lora.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/lora/Lora%5Bwght%5D.ttf",
    "Lora-Italic.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/lora/Lora-Italic%5Bwght%5D.ttf",
    "JetBrainsMono.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
    "CourierPrime-Regular.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/courierprime/CourierPrime-Regular.ttf",
}
PIXEL_FONT_ZIP = "https://github.com/TakWolf/fusion-pixel-font/releases/download/2026.11.10/fusion-pixel-font-12px-proportional-ttf.woff2-v2026.11.10.zip"
PIXEL_FONT_ENTRY = "fusion-pixel-12px-proportional-zh_hans.ttf.woff2"
PIXEL_FONT_DEST = "FusionPixel12-zh_hans.woff2"


def _bake_fonts():
    import io
    import urllib.request
    import zipfile

    OPT_FONTS.mkdir(parents=True, exist_ok=True)
    for name, url in OFL_FONTS.items():
        dest = OPT_FONTS / name
        if not dest.exists() or dest.stat().st_size < 1000:
            try:
                with urllib.request.urlopen(url, timeout=120) as resp:
                    dest.write_bytes(resp.read())
            except Exception as exc:
                print(f"[font-bake] warning: failed {name}: {exc}")
    pix_dest = OPT_FONTS / PIXEL_FONT_DEST
    if not pix_dest.exists() or pix_dest.stat().st_size < 1000:
        try:
            with urllib.request.urlopen(PIXEL_FONT_ZIP, timeout=120) as resp:
                with zipfile.ZipFile(io.BytesIO(resp.read())) as zf:
                    pix_dest.write_bytes(zf.read(PIXEL_FONT_ENTRY))
        except Exception as exc:
            print(f"[font-bake] warning: failed {PIXEL_FONT_DEST}: {exc}")


image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install(
        "ffmpeg",
        "wget",
        "ca-certificates",
        "fonts-noto-cjk",
        "libnss3",
        "libatk1.0-0",
        "libatk-bridge2.0-0",
        "libcups2",
        "libdrm2",
        "libxkbcommon0",
        "libxcomposite1",
        "libxdamage1",
        "libxfixes3",
        "libxrandr2",
        "libgbm1",
        "libasound2",
        "libpango-1.0-0",
        "libcairo2",
    )
    .run_commands(
        "wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb"
        " && apt-get update"
        " && apt-get install -y /tmp/chrome.deb"
        " && rm -rf /tmp/chrome.deb /var/lib/apt/lists/*"
    )
    .pip_install("numpy", "pillow", "aiohttp", "edge-tts")
    .run_function(_bake_fonts)
    .add_local_dir(
        ".",
        remote_path=str(REMOTE_ROOT),
        ignore=["**/renders/**", "**/review/**", ".git/**", "**/__pycache__/**"],
    )
)

app = modal.App(APP_NAME, image=image)


def _ensure_fonts():
    dest_dir = REMOTE_ROOT / "engine/fonts"
    dest_dir.mkdir(parents=True, exist_ok=True)
    if OPT_FONTS.exists():
        for src in OPT_FONTS.iterdir():
            dst = dest_dir / src.name
            if not dst.exists() or dst.stat().st_size < 1000:
                shutil.copy2(src, dst)


def _load_render():
    render_path = REMOTE_ROOT / "engine/render.py"
    spec = importlib.util.spec_from_file_location("vk_render", str(render_path))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _run_checked(cmd):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


@app.function(cpu=2.0, memory=2048, timeout=300)
def prepare_and_plan(project: str, lang_mode: str) -> dict:
    os.chdir(REMOTE_ROOT)
    _ensure_fonts()
    proj = (REMOTE_ROOT / project).resolve()
    render_script = str(REMOTE_ROOT / "engine/render.py")

    if lang_mode == "both":
        langs = ["zh", "en"]
    elif lang_mode == "single":
        langs = [""]
    else:
        langs = [lang_mode]

    if (proj / "narration.json").exists():
        tts_cmd = ["python", str(REMOTE_ROOT / "engine/tts.py"), str(proj)]
        if lang_mode in ("zh", "en"):
            tts_cmd += ["--lang", lang_mode]
        _run_checked(tts_cmd)

    det_cmd = ["python", render_script, str(proj), "--det"]
    if langs[0]:
        det_cmd += ["--lang", langs[0]]
    _run_checked(det_cmd)

    voice_by_lang: dict[str, bytes | None] = {}
    timeline_by_lang: dict[str, bytes | None] = {}
    end_by_lang: dict[str, float] = {}
    mod = _load_render()
    fps = 30
    for lg in langs:
        key = lg or "zh"
        vw = proj / f"audio/voice_{key}.wav"
        if not vw.exists():
            vw = proj / "audio/voice.wav"
        tl = proj / f"audio/timeline_{key}.json"
        if not tl.exists():
            tl = proj / "audio/timeline.json"
        voice_by_lang[lg] = vw.read_bytes() if vw.exists() else None
        timeline_by_lang[lg] = tl.read_bytes() if tl.exists() else None
        end_val, fps_val = mod.with_page(proj, mod.timeline, lang=(lg or None))
        end_by_lang[lg] = float(end_val)
        fps = int(fps_val)

    return {
        "end_by_lang": end_by_lang,
        "fps": fps,
        "langs": langs,
        "voice_by_lang": voice_by_lang,
        "timeline_by_lang": timeline_by_lang,
    }


def _write_lang_timeline(proj: Path, lang: str, timeline_json: bytes | None):
    if timeline_json is None:
        return
    (proj / "audio").mkdir(parents=True, exist_ok=True)
    if lang:
        (proj / f"audio/timeline_{lang}.json").write_bytes(timeline_json)
    (proj / "audio/timeline.json").write_bytes(timeline_json)


@app.function(
    cpu=4.0,
    memory=4096,
    timeout=900,
    retries=modal.Retries(max_retries=1),
)
def render_clip(
    project: str,
    lang: str,
    idx: int,
    t0: float,
    t1: float,
    timeline_json: bytes | None = None,
) -> tuple[str, int, bytes]:
    os.chdir(REMOTE_ROOT)
    _ensure_fonts()
    proj = (REMOTE_ROOT / project).resolve()
    _write_lang_timeline(proj, lang, timeline_json)
    (proj / "renders").mkdir(parents=True, exist_ok=True)
    tag = f"_{lang}" if lang else ""
    clip_name = f"_part{tag}_{idx:03d}"

    cmd = [
        "python",
        str(REMOTE_ROOT / "engine/render.py"),
        str(proj),
        "--clip",
        repr(t0),
        repr(t1),
        clip_name,
        "--encoder",
        "x264",
        "--format",
        "jpeg",
    ]
    if lang:
        cmd += ["--lang", lang]
    _run_checked(cmd)

    clip_path = proj / f"renders/{clip_name}.mp4"
    return (lang, idx, clip_path.read_bytes())


@app.function(cpu=4.0, memory=4096, timeout=600)
def assemble_final(
    project: str,
    lang: str,
    clips: list[tuple[int, bytes]],
    bgm_preset: str,
    voice_wav: bytes | None,
    timeline_json: bytes | None,
) -> tuple[str, bytes]:
    os.chdir(REMOTE_ROOT)
    _ensure_fonts()
    proj = (REMOTE_ROOT / project).resolve()
    (proj / "renders").mkdir(parents=True, exist_ok=True)
    (proj / "audio").mkdir(parents=True, exist_ok=True)

    tts_arg = []
    if voice_wav is not None:
        vw = proj / (f"audio/voice_{lang}.wav" if lang else "audio/voice.wav")
        vw.write_bytes(voice_wav)
        tts_arg = ["--tts", str(vw)]
    _write_lang_timeline(proj, lang, timeline_json)

    tag = f"_{lang}" if lang else ""
    parts = []
    for idx, data in sorted(clips, key=lambda x: x[0]):
        p = proj / f"renders/_part{tag}_{idx:03d}.mp4"
        p.write_bytes(data)
        parts.append(p)

    lst = proj / f"renders/_parts{tag}.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")

    raw_out = proj / f"renders/raw{tag}.mp4"
    _run_checked([
        "ffmpeg", "-v", "error", "-y",
        "-f", "concat", "-safe", "0", "-i", str(lst),
        "-c", "copy", "-movflags", "+faststart", str(raw_out),
    ])
    for p in parts + [lst]:
        p.unlink(missing_ok=True)

    events_cmd = ["python", str(REMOTE_ROOT / "engine/render.py"), str(proj), "--events"]
    if lang:
        events_cmd += ["--lang", lang]
    _run_checked(events_cmd)

    if bgm_preset == "aggro":
        bgm_arg = ["--bgm", "assets/music/vibe_doc_112_9_aggro.m4a"]
    elif bgm_preset == "standard":
        bgm_arg = ["--bgm", "assets/music/vibe_doc_112_9.m4a"]
    else:
        bgm_arg = ["--no-bgm"]

    audio_cmd = ["python", str(REMOTE_ROOT / "engine/audio.py"), str(proj)]
    if lang:
        audio_cmd += ["--lang", lang]
    audio_cmd += bgm_arg + tts_arg
    _run_checked(audio_cmd)

    final_name = f"final{tag}.mp4"
    final_path = proj / f"renders/{final_name}"
    _run_checked(["python", str(REMOTE_ROOT / "engine/qa.py"), str(final_path)])
    return (final_name, final_path.read_bytes())


@app.local_entrypoint()
def main(
    project: str,
    lang: str = "both",
    bgm_preset: str = "aggro",
    chunk_sec: float = 12.0,
):
    proj_local = Path(project).resolve()
    if not (proj_local / "film.js").exists():
        raise FileNotFoundError(f"Missing film.js in {proj_local}")

    print(f"[modal] Planning {project} (lang={lang}, bgm={bgm_preset}) ...")
    plan = prepare_and_plan.remote(project, lang)
    end_by_lang, fps, langs = plan["end_by_lang"], plan["fps"], plan["langs"]

    clip_tasks = []
    for lg in langs:
        end_lg = end_by_lang[lg]
        total_frames = round(end_lg * fps)
        approx_chunks = max(1, round(end_lg / max(4.0, chunk_sec)))
        num_chunks = min(16, approx_chunks)
        cuts = [round(total_frames * i / num_chunks) for i in range(num_chunks + 1)]
        tl_bytes = plan["timeline_by_lang"].get(lg)
        for i in range(num_chunks):
            clip_tasks.append((project, lg, i, cuts[i] / fps, cuts[i + 1] / fps, tl_bytes))

    print(f"[modal] Fanning out {len(clip_tasks)} parallel clip workers ({len(langs)} langs) ...")
    grouped: dict[str, list[tuple[int, bytes]]] = {lg: [] for lg in langs}
    for lg, idx, clip_bytes in render_clip.starmap(clip_tasks):
        grouped[lg].append((idx, clip_bytes))

    assemble_tasks = [
        (project, lg, grouped[lg], bgm_preset, plan["voice_by_lang"].get(lg), plan["timeline_by_lang"].get(lg))
        for lg in langs
    ]
    print(f"[modal] Assembling & QA for {len(assemble_tasks)} language track(s) in parallel ...")
    out_dir = proj_local / "renders"
    out_dir.mkdir(parents=True, exist_ok=True)
    for final_name, final_bytes in assemble_final.starmap(assemble_tasks):
        dest = out_dir / final_name
        dest.write_bytes(final_bytes)
        print(f"[modal] Saved {dest} ({len(final_bytes) / (1024 * 1024):.2f} MB)")
