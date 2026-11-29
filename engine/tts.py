# -*- coding: utf-8 -*-
"""Optional Edge-TTS narration synthesizer for Narrated Mode (有旁白模式).

Reads <project>/narration.json (or creates a starter template if requested),
synthesizes each beat via edge-tts, measures exact durations with ffprobe,
builds audio/timeline.json (for film.js beat alignment) and merges audio/voice.wav.

Example narration.json:
{
  "voice": "zh-CN-YunxiNeural",
  "rate": "+8%",
  "lead": 0.35,
  "gap": 0.25,
  "beats": [
    { "id": "B01", "text": "如果把一滴墨水滴进清水里，它会自动散开。", "en": "Drop ink into clear water, and it spreads." },
    { "id": "B02", "text": "可你从来没见过，散开的墨水自己缩回一滴。", "en": "Yet it never gathers back on its own." }
  ]
}
"""
import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path


async def synth_beat(text, out_mp3, voice, rate):
    import edge_tts
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out_mp3))


def probe_duration(path):
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def build_voice(proj):
    cfg_path = proj / "narration.json"
    if not cfg_path.exists():
        sys.exit(f"Missing {cfg_path}")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    voice = cfg.get("voice", "zh-CN-YunxiNeural")
    rate = cfg.get("rate", "+8%")
    lead = float(cfg.get("lead", 0.35))
    default_gap = float(cfg.get("gap", 0.25))
    beats = cfg.get("beats", [])
    if not beats:
        sys.exit("narration.json has no beats")

    audio_dir = proj / "audio"
    parts_dir = audio_dir / "tts_parts"
    parts_dir.mkdir(parents=True, exist_ok=True)

    async def run_all():
        for idx, b in enumerate(beats):
            bid = b.get("id") or f"B{idx + 1:02d}"
            mp3 = parts_dir / f"{bid}.mp3"
            b_voice = b.get("voice", voice)
            b_rate = b.get("rate", rate)
            await synth_beat(b["text"], mp3, b_voice, b_rate)

    asyncio.run(run_all())

    timeline = []
    cur = lead
    filter_parts = []
    inputs = []
    for idx, b in enumerate(beats):
        bid = b.get("id") or f"B{idx + 1:02d}"
        mp3 = parts_dir / f"{bid}.mp3"
        dur = probe_duration(mp3)
        start = round(cur, 3)
        end = round(cur + dur, 3)
        timeline.append({
            "id": bid,
            "start": start,
            "end": end,
            "dur": round(dur, 3),
            "zh": b["text"],
            "en": b.get("en", ""),
        })
        inputs.extend(["-i", str(mp3)])
        delay_ms = int(round(start * 1000))
        filter_parts.append(f"[{idx}:a]aresample=48000,adelay={delay_ms}|{delay_ms}[a{idx}]")
        cur = end + float(b.get("gap", default_gap))

    total_dur = round(cur + 1.0, 3)
    mix_tags = "".join(f"[a{i}]" for i in range(len(beats)))
    fc = (
        ";".join(filter_parts)
        + f";{mix_tags}amix=inputs={len(beats)}:normalize=0,apad=whole_dur={total_dur}[out]"
    )
    voice_wav = audio_dir / "voice.wav"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc,
         "-map", "[out]", "-ar", "48000", "-ac", "2", str(voice_wav)],
        check=True,
    )

    tl_path = audio_dir / "timeline.json"
    tl_path.write_text(
        json.dumps({"total_dur": total_dur, "voice": voice, "beats": timeline}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"TTS built: {voice_wav} ({total_dur:.2f}s, {len(timeline)} beats) -> {tl_path}")


def main():
    parser = argparse.ArgumentParser(description="Edge-TTS Narration Builder")
    parser.add_argument("project", help="Project directory containing narration.json")
    args = parser.parse_args()
    build_voice(Path(args.project).resolve())


if __name__ == "__main__":
    main()
