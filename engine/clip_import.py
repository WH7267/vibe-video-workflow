# -*- coding: utf-8 -*-
"""Import a Google Flow (Veo) video clip as a deterministic frame sequence with unified style grading.

Usage:
  python engine/clip_import.py flow_clip.mp4 projects/my_film/assets/clips/scene01 --style gilt --fps 30
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

STYLE_FILTERS = {
    "gilt": (
        "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
        "eq=contrast=1.12:brightness=-0.06:saturation=0.78,"
        "colorbalance=rs=0.06:gs=0.02:bs=-0.08:rm=0.05:gm=0.01:bm=-0.06,"
        "vignette=PI/3.2"
    ),
    "night": (
        "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
        "eq=contrast=1.14:brightness=-0.08:saturation=0.72,"
        "colorbalance=rs=-0.07:gs=0.01:bs=0.09:rm=-0.05:gm=0.00:bm=0.07,"
        "vignette=PI/3.2"
    ),
    "flat": (
        "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
        "eq=contrast=1.06:saturation=0.88"
    ),
}


def main():
    parser = argparse.ArgumentParser(description="Import & style-match Google Flow MP4 into deterministic frames")
    parser.add_argument("input_mp4", help="Source MP4 from Google Flow")
    parser.add_argument("out_dir", help="Output directory, e.g. <project>/assets/clips/c01")
    parser.add_argument("--style", default="gilt", choices=tuple(STYLE_FILTERS.keys()))
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()

    src = Path(args.input_mp4).resolve()
    if not src.exists():
        sys.exit(f"Input video not found: {src}")
    out = Path(args.out_dir).resolve()
    out.mkdir(parents=True, exist_ok=True)

    vf = f"fps={args.fps}," + STYLE_FILTERS[args.style]
    pattern = str(out / "f_%05d.jpg")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", vf, "-q:v", "2", pattern],
        check=True,
    )
    frames = sorted(out.glob("f_*.jpg"))
    meta = {"fps": args.fps, "count": len(frames), "style": args.style, "source": src.name}
    (out / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"Imported {len(frames)} style-matched frames ({args.style}) -> {out}")


if __name__ == "__main__":
    main()
