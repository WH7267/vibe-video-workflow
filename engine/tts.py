# -*- coding: utf-8 -*-
"""Edge-TTS narration synthesizer for Narrated Mode (有旁白模式).

Reads <project>/narration.json, synthesizes each beat via edge-tts, measures exact
durations with ffprobe, and builds:
  - audio/voice_zh.wav + audio/timeline_zh.json (and audio/voice.wav + audio/timeline.json alias)
  - audio/voice_en.wav + audio/timeline_en.json (whenever beats contain "en" text)

Example narration.json:
{
  "voice": "zh-CN-YunxiNeural",
  "rate": "+8%",
  "en_voice": "en-US-AndrewNeural",
  "en_rate": "+5%",
  "lead": 0.35,
  "gap": 0.25,
  "beats": [
    { "id": "B01", "text": "如果把一滴墨水滴进清水里，它会自动散开。", "en": "Drop ink into clear water, and it spreads." }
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
    """Synthesize one beat to MP3 with transient network retry backoff."""
    import edge_tts
    last_exc = None
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(text, voice, rate=rate)
            await communicate.save(str(out_mp3))
            return
        except Exception as exc:
            last_exc = exc
            if attempt < 3:
                await asyncio.sleep(2.0 * (2 ** attempt))
    raise last_exc


def probe_duration(path):
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def build_lang_track(proj, beats, lang_tag, voice, rate, lead, default_gap):
    """Synthesize one language track (`zh` or `en`) and write WAV + timeline JSON."""
    text_key = "en" if lang_tag == "en" else "text"
    active_beats = [b for b in beats if (b.get(text_key) or "").strip()]
    if not active_beats:
        return None

    audio_dir = proj / "audio"
    parts_dir = audio_dir / f"tts_parts_{lang_tag}"
    parts_dir.mkdir(parents=True, exist_ok=True)

    voice_key = "en_voice" if lang_tag == "en" else "voice"
    rate_key = "en_rate" if lang_tag == "en" else "rate"

    async def run_all():
        for idx, b in enumerate(active_beats):
            bid = b.get("id") or f"B{idx + 1:02d}"
            mp3 = parts_dir / f"{bid}.mp3"
            b_voice = b.get(voice_key, voice)
            b_rate = b.get(rate_key, rate)
            await synth_beat(b[text_key], mp3, b_voice, b_rate)

    asyncio.run(run_all())

    timeline = []
    cur = lead
    filter_parts = []
    inputs = []
    for idx, b in enumerate(active_beats):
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
            "zh": b.get("text", ""),
            "en": b.get("en", ""),
        })
        inputs.extend(["-i", str(mp3)])
        delay_ms = int(round(start * 1000))
        filter_parts.append(f"[{idx}:a]aresample=48000,adelay={delay_ms}|{delay_ms}[a{idx}]")
        cur = end + float(b.get("gap", default_gap))

    total_dur = round(cur + 1.0, 3)
    mix_tags = "".join(f"[a{i}]" for i in range(len(active_beats)))
    fc = (
        ";".join(filter_parts)
        + f";{mix_tags}amix=inputs={len(active_beats)}:normalize=0,apad=whole_dur={total_dur}[out]"
    )

    wav_targets = [audio_dir / f"voice_{lang_tag}.wav"]
    tl_targets = [audio_dir / f"timeline_{lang_tag}.json"]
    if lang_tag == "zh":
        wav_targets.append(audio_dir / "voice.wav")
        tl_targets.append(audio_dir / "timeline.json")

    for voice_wav in wav_targets:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc,
             "-map", "[out]", "-ar", "48000", "-ac", "2", str(voice_wav)],
            check=True,
        )

    tl_payload = json.dumps(
        {"lang": lang_tag, "total_dur": total_dur, "voice": voice, "beats": timeline},
        ensure_ascii=False, indent=2,
    )
    for tl_path in tl_targets:
        tl_path.write_text(tl_payload, encoding="utf-8")

    print(f"TTS built [{lang_tag}]: {wav_targets[0]} ({total_dur:.2f}s, {len(timeline)} beats) -> {tl_targets[0]}")
    return tl_targets[0]


def build_voice(proj, lang="both"):
    cfg_path = proj / "narration.json"
    if not cfg_path.exists():
        sys.exit(f"Missing {cfg_path}")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    beats = cfg.get("beats", [])
    if not beats:
        sys.exit("narration.json has no beats")

    lead = float(cfg.get("lead", 0.35))
    default_gap = float(cfg.get("gap", 0.25))

    if lang in ("zh", "both"):
        build_lang_track(
            proj, beats, "zh",
            cfg.get("voice", "zh-CN-YunxiNeural"),
            cfg.get("rate", "+8%"),
            lead, default_gap,
        )
    if lang in ("en", "both"):
        build_lang_track(
            proj, beats, "en",
            cfg.get("en_voice", "en-US-AndrewNeural"),
            cfg.get("en_rate", "+5%"),
            lead, default_gap,
        )


def main():
    parser = argparse.ArgumentParser(description="Edge-TTS Narration Builder")
    parser.add_argument("project", help="Project directory containing narration.json")
    parser.add_argument("--lang", default="both", choices=("zh", "en", "both"), help="Language track(s) to synthesize")
    args = parser.parse_args()
    build_voice(Path(args.project).resolve(), lang=args.lang)


if __name__ == "__main__":
    main()
