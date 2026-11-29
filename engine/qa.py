# -*- coding: utf-8 -*-
"""Automated Quality Gate for rendered Vibe Knowledge videos."""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def probe(video_path):
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(video_path)],
        capture_output=True, text=True, check=True,
    )
    return json.loads(res.stdout)


def detect_anomalies(video_path):
    cmd = [
        "ffmpeg", "-i", str(video_path),
        "-vf", "blackdetect=d=1.2:pix_th=0.05,freezedetect=n=0.0005:d=3.5",
        "-af", "ebur128=framelog=quiet",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    stderr = res.stderr
    blacks = re.findall(r"black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)", stderr)
    freezes = re.findall(r"freeze_start:\s*([0-9.]+).*?freeze_end:\s*([0-9.]+).*?freeze_duration:\s*([0-9.]+)", stderr, re.S)
    lufs_match = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", stderr)
    lufs = float(lufs_match[-1]) if lufs_match else None
    return blacks, freezes, lufs


def main():
    parser = argparse.ArgumentParser(description="QA Gate for Vibe Knowledge Video")
    parser.add_argument("video", help="Path to rendered MP4 (e.g. renders/final.mp4)")
    args = parser.parse_args()

    vp = Path(args.video).resolve()
    if not vp.exists():
        sys.exit(f"Video not found: {vp}")

    info = probe(vp)
    v_stream = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a_stream = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])

    issues = []
    if not v_stream:
        issues.append("No video stream found")
    else:
        w, h = v_stream.get("width"), v_stream.get("height")
        fps_str = v_stream.get("r_frame_rate", "0/1")
        num, den = (int(x) for x in fps_str.split("/"))
        fps = num / max(1, den)
        print(f"Video: {w}x{h} @ {fps:.2f} fps, duration={dur:.2f}s")
        if (w, h) != (1920, 1080):
            issues.append(f"Expected 1920x1080, got {w}x{h}")

    if not a_stream:
        issues.append("No audio stream found (raw.mp4 without audio?)")
    else:
        print(f"Audio: {a_stream.get('codec_name')} {a_stream.get('sample_rate')} Hz")

    blacks, freezes, lufs = detect_anomalies(vp)
    if lufs is not None:
        print(f"Loudness: {lufs:.1f} LUFS")
        if lufs > -11.0 or lufs < -24.0:
            issues.append(f"Loudness {lufs:.1f} LUFS outside [-24, -11] LUFS target")

    if blacks:
        for bs, be, bd in blacks:
            issues.append(f"Long black segment {bs}s -> {be}s ({bd}s)")
    if freezes:
        for fs, fe, fd in freezes:
            issues.append(f"Frozen visual >3.5s at {fs}s -> {fe}s ({fd}s)")

    if issues:
        print("QA WARNINGS / FAILURES:")
        for item in issues:
            print("  -", item)
        sys.exit(1)
    print("QA PASS: All technical checks passed.")


if __name__ == "__main__":
    main()
