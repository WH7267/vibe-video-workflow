# -*- coding: utf-8 -*-
"""Pure-NumPy audio synthesizer and FFmpeg mixer (zero scipy dependency).

Supports:
  python engine/audio.py <project>                     Synthesize score.wav -> mux renders/final.mp4
  python engine/audio.py <project> --bgm track.mp3 -8  Layer external BGM + event SFX -> final.mp4
  python engine/audio.py <project> --tts audio/voice.wav  Mix TTS narration + steady low score/BGM -> final.mp4
  python engine/audio.py <project> --wav-only          Only generate audio/score.wav
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np

SR = 48000
D3 = 146.83
PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]
CHORD = [0, 7, 12, 14, 19, 24, 26]


def hz(semi, base=D3):
    return base * (2.0 ** (semi / 12.0))


def env_exp(n, tau, attack=0.004):
    t = np.arange(n, dtype=np.float64) / SR
    return np.minimum(1.0, t / max(1e-5, attack)) * np.exp(-t / tau)


def fft_filter(x, low_hz=None, high_hz=None, slope=2.0):
    """Smooth frequency-domain Butterworth-like filter in pure NumPy."""
    n = len(x)
    if n == 0:
        return x
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    gain = np.ones_like(freqs)
    if high_hz is not None:
        gain *= 1.0 / (1.0 + (freqs / max(1.0, high_hz)) ** (2 * slope))
    if low_hz is not None:
        with np.errstate(divide="ignore"):
            ratio = np.where(freqs > 0, (low_hz / np.maximum(freqs, 1e-6)) ** (2 * slope), 1e9)
        gain *= 1.0 / (1.0 + ratio)
        gain[0] = 0.0
    if x.ndim == 1:
        return np.fft.irfft(np.fft.rfft(x) * gain, n=n)
    out = np.empty_like(x)
    for c in range(x.shape[1]):
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c]) * gain, n=n)
    return out


def fft_convolve(x, h):
    n = len(x) + len(h) - 1
    nfft = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, n=nfft) * np.fft.rfft(h, n=nfft), n=nfft)[:len(x)]


def pan(x, p):
    l = np.cos((p + 1.0) * np.pi / 4.0)
    r = np.sin((p + 1.0) * np.pi / 4.0)
    return np.stack([x * l, x * r], axis=1)


def add(buf, x, t):
    i = int(t * SR)
    if i >= len(buf) or i < 0:
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]


def tone(f, dur, tau, partials=((1, 1.0),), attack=0.004, vib=0.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    out = np.zeros(n, dtype=np.float64)
    for mult, amp in partials:
        ph = 2.0 * np.pi * f * mult * t + (vib * np.sin(2.0 * np.pi * 4.3 * t) if vib else 0.0)
        out += amp * np.sin(ph) * np.exp(-t / (tau / (1.0 + 0.35 * (mult - 1.0))))
    return out * np.minimum(1.0, t / max(1e-5, attack))


def ev_tick(rng, p):
    # Unpitched crisp mechanical tick/click so it never clashes harmonically with BGM
    n = int(0.06 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    pitch_shift = 1.0 + 0.06 * (int(p.get("pitch", 0)) % 5)
    body = np.sin(2.0 * np.pi * 1150.0 * pitch_shift * t) * np.exp(-t / 0.008) * 0.35
    click = fft_filter(rng.standard_normal(n) * env_exp(n, 0.004, 0.0008), low_hz=2800, high_hz=9000) * 0.45
    x = (body + click) * np.minimum(1.0, t / 0.001)
    return pan(x * 0.14 * p.get("gain", 1.0), rng.uniform(-0.25, 0.25))


def ev_soft(rng, p):
    return pan(tone(hz(19), 2.2, 0.7, ((1, 1.0), (2, 0.2)), attack=0.03) * 0.12 * p.get("gain", 1.0), 0.0)


def ev_chord(rng, p):
    root = p.get("root", 0)
    n = int(9.0 * SR)
    out = np.zeros((n, 2), dtype=np.float64)
    for k, semi in enumerate(CHORD):
        f = hz(root + semi)
        x = tone(f, 9.0, 2.6 - k * 0.12, ((1, 1.0), (2.003, 0.32), (3.01, 0.14), (4.02, 0.06)), attack=0.012, vib=0.6)
        out += pan(x * (0.11 / (1.0 + k * 0.22)), (k % 3 - 1) * 0.5)
    sub = tone(hz(root - 12), 6.0, 2.2, ((1, 1.0),), attack=0.02)
    out[:len(sub)] += pan(sub * 0.16, 0.0)
    return out * p.get("gain", 1.0)


def ev_bloom(rng, p):
    out = ev_chord(rng, {"root": p.get("root", 0), "gain": 1.15 * p.get("gain", 1.0)})
    n = int(1.6 * SR)
    ns = rng.standard_normal((n, 2)) * env_exp(n, 0.35, 0.01)[:, None]
    out[:n] += fft_filter(ns, low_hz=500, high_hz=7000) * 0.12
    return out


def ev_rise(rng, p):
    dur = float(p.get("dur", 1.0))
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = hz(7) * (2.0 ** (t / max(0.05, dur)))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    e = np.sin(np.pi * np.minimum(1.0, t / dur) ** 1.6) ** 1.2
    ns = fft_filter(rng.standard_normal(n), high_hz=2500) * ((t / dur) ** 2) * 0.22
    return pan((np.sin(ph) * 0.10 + ns * 0.10) * e * p.get("gain", 1.0), 0.0)


def ev_thud(rng, p):
    n = int(0.6 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = 95.0 * np.exp(-t * 9.0) + 48.0
    x = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.13, 0.002)
    x += fft_filter(rng.standard_normal(n), high_hz=600) * env_exp(n, 0.04) * 0.5
    return pan(x * 0.42 * p.get("gain", 1.0), 0.0)


def ev_tock(rng, p):
    f = 520.0 * (2.0 ** (int(p.get("pitch", 0)) * 2.0 / 12.0))
    n = int(0.25 * SR)
    x = tone(f, 0.25, 0.04, ((1, 1.0), (2.7, 0.4), (5.1, 0.15)), attack=0.001)
    x += fft_filter(rng.standard_normal(n), low_hz=2500) * env_exp(n, 0.006) * 0.3
    return pan(x * 0.20 * p.get("gain", 1.0), rng.uniform(-0.5, 0.5))


def ev_stamp(rng, p):
    n = int(0.5 * SR)
    x = ev_thud(rng, {"gain": 1.1})[:n, 0] + fft_filter(rng.standard_normal(n), low_hz=1800) * env_exp(n, 0.02) * 0.35
    return pan(x * p.get("gain", 1.0), 0.0)


def ev_shimmer(rng, p):
    n = int(2.4 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    out = np.zeros(n, dtype=np.float64)
    for k in range(7):
        out += np.sin(2.0 * np.pi * hz(24 + PENTA[k + 2]) * t + rng.uniform(0, 6)) * np.exp(-((t - 0.25 - k * 0.06) / 0.5) ** 2)
    return pan(out * 0.035 * p.get("gain", 1.0), 0.0)


EV = {
    "tick": ev_tick, "soft": ev_soft, "chord": ev_chord, "bloom": ev_bloom,
    "rise": ev_rise, "thud": ev_thud, "tock": ev_tock, "stamp": ev_stamp, "shimmer": ev_shimmer,
}


def reverb(x, rng, t60=3.4, wet=0.40):
    n = int(t60 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    ir = fft_filter(rng.standard_normal((n, 2)) * np.exp(-6.9 * t / t60)[:, None], high_hz=5200)
    ramp = int(0.012 * SR)
    ir[:ramp] *= np.linspace(0.0, 1.0, ramp)[:, None]
    denom = np.sqrt((ir ** 2).sum(axis=0)).max() or 1.0
    ir /= denom
    wetsig = np.stack([fft_convolve(x[:, c], ir[:, c]) for c in (0, 1)], axis=1)
    return x + wetsig * wet


def synth(spec, bgm=False, pulse_bpm=0):
    end = float(spec["end"])
    meta = spec.get("meta") or {}
    n = int((end + 0.05) * SR)
    dry = np.zeros((n, 2), dtype=np.float64)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(20261006)
    root = meta.get("root", 0)
    hush = [(when, when + p.get("dur", 2.5)) for when, name, p in spec["events"] if name == "hush"]

    for when, name, p in spec["events"]:
        if name in EV:
            params = dict(p, root=p.get("root", 0) + root) if name in ("chord", "bloom") else p
            add(dry, EV[name](rng, params), when)

    if pulse_bpm and not bgm:
        step = 60.0 / pulse_bpm
        beat = 0
        tt = 0.4
        while tt < end - 1.0:
            semi = [0, 7, 12, 7, 14, 7, 12, 4][beat % 8]
            pluck = tone(hz(root + semi + 12), 0.9, 0.24, ((1, 1.0), (2.0, 0.22)), attack=0.006)
            add(dry, pan(pluck * 0.045, -0.25 if beat % 2 == 0 else 0.25), tt)
            tt += step
            beat += 1

    out = reverb(dry, rng)
    if not bgm:
        lv = 0.045 * meta.get("drone", 1.0)
        d = (
            np.sin(2.0 * np.pi * hz(root - 24) * t)
            + 0.6 * np.sin(2.0 * np.pi * hz(root - 24 + 0.08) * 2.0 * t)
            + 0.25 * np.sin(2.0 * np.pi * hz(root - 5) * t)
        ) * (0.75 + 0.25 * np.sin(2.0 * np.pi * t / 11.0))
        air = fft_filter(rng.standard_normal(n), low_hz=300, high_hz=1800) * 0.010 * (0.6 + 0.4 * np.sin(2.0 * np.pi * t / 17.0))
        out += np.stack([d * lv + air, d * lv + np.roll(air, 4000)], axis=1)

    for a, b, k in meta.get("noise", []):
        g = np.clip((t - a) / max(0.01, b - a), 0, 1) ** 1.5 * (t <= b) * k
        out += fft_filter(rng.standard_normal((n, 2)), low_hz=200, high_hz=6000) * (g * 0.12)[:, None]

    g = np.ones(n, dtype=np.float64)
    for a, b in list(meta.get("silence", [])) + hush:
        g *= 1.0 - np.clip((t - a) / 0.15, 0, 1) * (1.0 - np.clip((t - b) / 0.4, 0, 1))
    g *= np.clip(t / 0.6, 0, 1) * np.clip((end - t) / 1.2, 0, 1)
    out *= g[:, None]
    return out


def write_wav(path, x):
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def resolve_export_title(proj, spec, lang_tag, explicit_title=None):
    if explicit_title:
        return explicit_title
    meta = spec.get("meta") or {}
    key = "exportEn" if lang_tag == "en" else "exportZh"
    if meta.get(key):
        return str(meta[key])
    if lang_tag != "en":
        for doc_name in ("facts.md", "storyboard.md", "publish.md"):
            p = proj / doc_name
            if p.exists():
                m = re.search(r"《([^》]+)》", p.read_text(encoding="utf-8"))
                if m:
                    return m.group(1)
    else:
        film_js = proj / "film.js"
        if film_js.exists():
            for line in film_js.read_text(encoding="utf-8").splitlines()[:8]:
                m = re.match(r"^\s*(?:/\*|\*)\s*([A-Za-z0-9][^*/]{3,})$", line)
                if m and "Duration:" not in m.group(1) and "Pure deterministic" not in m.group(1):
                    return m.group(1).strip()
    return proj.name


def export_library_copy(proj, out, spec, lang_tag, explicit_title=None):
    """On Windows with F:\\ available, copy topic-named MP4 into F:\\完整影片-CH or F:\\完整影片-EN."""
    if os.name != "nt" or not Path("F:/").exists():
        return None
    dest_dir = Path("F:/完整影片-EN" if lang_tag == "en" else "F:/完整影片-CH")
    dest_dir.mkdir(parents=True, exist_ok=True)
    raw_title = resolve_export_title(proj, spec, lang_tag, explicit_title)
    safe_title = re.sub(r'[<>:"/\\|?*]+', "_", raw_title).strip(" .") or proj.name
    dest_file = dest_dir / f"{safe_title}.mp4"
    shutil.copy2(out, dest_file)
    print("exported:", dest_file)
    return dest_file


def main():
    parser = argparse.ArgumentParser(description="Vibe Knowledge Studio Audio Synthesizer & Mixer")
    parser.add_argument("project", help="Project directory")
    parser.add_argument("--bgm", help="BGM audio file (defaults to assets/music/vibe_doc_112_9_aggro.m4a if present)")
    parser.add_argument("--no-bgm", action="store_true", help="Disable default BGM and use pure synthesized score only")
    parser.add_argument("--bgm-db", type=float, default=-8.5, help="BGM volume offset in dB")
    parser.add_argument("--tts", help="Optional TTS voice WAV/MP3 track to mix over a steady low music bed")
    parser.add_argument("--tts-bed-db", type=float, default=-12.0, help="Constant bed (score+BGM) attenuation in dB when --tts is set (no ducking/pumping)")
    parser.add_argument("--pulse", type=float, default=0.0, help="Procedural pulse BPM when no BGM is used")
    parser.add_argument("--wav-only", action="store_true")
    parser.add_argument("--lang", help="Suffix for bilingual renders (reads raw_<lang>.mp4 -> final_<lang>.mp4)")
    parser.add_argument("--export-title", help="Custom topic filename when exporting to F:\\完整影片-CH / -EN")
    parser.add_argument("--no-export", action="store_true", help="Skip copying final video to F:\\完整影片-*")
    args = parser.parse_args()

    default_bgm = Path(__file__).resolve().parent.parent / "assets/music/vibe_doc_112_9_aggro.m4a"
    if not args.bgm and not args.no_bgm and default_bgm.exists():
        args.bgm = str(default_bgm)

    proj = Path(args.project).resolve()
    spec_path = proj / "audio/events.json"
    if not spec_path.exists():
        sys.exit(f"Missing {spec_path}. Run: python engine/render.py {proj} --events")

    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    x = synth(spec, bgm=bool(args.bgm), pulse_bpm=args.pulse)
    pk = np.abs(x).max() or 1.0
    x = x / pk * (10.0 ** (-3.0 / 20.0))

    wav = proj / "audio/score.wav"
    write_wav(wav, x)
    print("score:", wav, f"{len(x) / SR:.1f}s", len(spec["events"]), "events")
    if args.wav_only:
        return

    tag = f"_{args.lang}" if args.lang else ""
    raw, out, end = proj / f"renders/raw{tag}.mp4", proj / f"renders/final{tag}.mp4", float(spec["end"])
    if not raw.exists():
        sys.exit(f"Missing {raw}. Render video first.")

    inputs = ["-i", str(raw), "-i", str(wav)]
    if args.bgm and args.tts:
        inputs += ["-stream_loop", "-1", "-i", args.bgm, "-i", args.tts]
        fc = (
            f"[2:a]atrim=0:{end},volume={args.bgm_db}dB,afade=t=in:d=0.4,afade=t=out:st={max(0, end - 1.5)}:d=1.5[bgm];"
            f"[1:a][bgm]amix=inputs=2:normalize=0,volume={args.tts_bed_db}dB[bed];"
            f"[bed][3:a]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        )
    elif args.tts:
        inputs += ["-i", args.tts]
        fc = (
            f"[1:a]volume={args.tts_bed_db}dB[bed];"
            f"[bed][2:a]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        )
    elif args.bgm:
        inputs += ["-stream_loop", "-1", "-i", args.bgm]
        fc = (
            f"[2:a]atrim=0:{end},volume={args.bgm_db}dB,afade=t=in:d=0.4,afade=t=out:st={max(0, end - 1.5)}:d=1.5[b];"
            f"[1:a][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        )
    else:
        fc = "[1:a]loudnorm=I=-18:TP=-1.5:LRA=14[a]"

    cmd = [
        "ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc,
        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-shortest", str(out),
    ]
    subprocess.run(cmd, check=True)
    print("done", out)
    if not args.no_export:
        export_library_copy(proj, out, spec, args.lang, args.export_title)


if __name__ == "__main__":
    main()
