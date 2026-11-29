# -*- coding: utf-8 -*-
"""Original Documentary & Tactical BGM Synthesizer (Pure NumPy + FFmpeg).

Presets:
  --preset standard     Default 112.9 BPM nocturnal documentary groove (F-pinned 808 + 8.5s loop + bridge climb)
  --preset aggro        +20% driving 112.9 BPM energy (staccato 16th arps, sharp upper-mid synth stabs, snare fills)
  --preset war_finance  108.0 BPM high-tension Dark Electro (4-on-floor stomping kick, gritty saw bass,
                        metallic electro riff, synthetic air-raid tension siren breakdown)
"""
import argparse
import json
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def fft_filter(x, low_hz=None, high_hz=None, slope=2.0):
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


def stereo_reverb(x, rng, t60=2.0, wet=0.25):
    n = int(t60 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    ir = fft_filter(rng.standard_normal((n, 2)) * np.exp(-6.9 * t / t60)[:, None], low_hz=180, high_hz=6000)
    ramp = int(0.010 * SR)
    ir[:ramp] *= np.linspace(0.0, 1.0, ramp)[:, None]
    denom = np.sqrt((ir ** 2).sum(axis=0)).max() or 1.0
    ir /= denom
    wet_sig = np.stack([fft_convolve(x[:, c], ir[:, c]) for c in (0, 1)], axis=1)
    return x + wet_sig * wet


def pan(x, p):
    l = np.cos((p + 1.0) * np.pi / 4.0)
    r = np.sin((p + 1.0) * np.pi / 4.0)
    return np.stack([x * l, x * r], axis=1)


def add(buf, x, t_sec):
    i = int(round(t_sec * SR))
    if i >= len(buf) or i < 0:
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]


def synth_chord_stab(freq, dur, vel=1.0, bite=1.0):
    n = int((dur + 0.22) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env_body = np.minimum(1.0, t / 0.004) * np.exp(-t / max(0.18, dur * 0.6))
    rel_start = max(0.04, dur - 0.06)
    rel = np.where(t > rel_start, np.exp(-(t - rel_start) / 0.08), 1.0)
    env = env_body * rel

    def stack(f):
        return (
            1.00 * np.sin(2 * np.pi * f * t)
            + 0.44 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.52)
            + 0.28 * bite * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / 0.34)
            + 0.18 * bite * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.20)
            + 0.12 * bite * np.sin(2 * np.pi * f * 5.0 * t) * np.exp(-t / 0.12)
        )

    l_sig = stack(freq * 0.9982)
    r_sig = stack(freq * 1.0018)
    transient = 0.28 * bite * np.sin(2 * np.pi * (freq * 7.0) * t) * np.exp(-t / 0.020) * np.minimum(1.0, t / 0.001)
    out = np.stack([(l_sig + transient) * env, (r_sig + transient) * env], axis=1)
    return np.tanh(out * (1.45 + 0.3 * (bite - 1.0))) * 0.21 * vel


def synth_staccato_saw(freq, dur=0.16, vel=1.0, p=0.0):
    """Bright staccato sawtooth/FM synth driver for upper-mid rhythmic urgency."""
    n = int((dur + 0.08) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.002) * np.exp(-t / max(0.04, dur * 0.55))
    # Band-limited sawtooth via 8 harmonics
    sig = np.zeros(n, dtype=np.float64)
    for h in range(1, 9):
        if freq * h < 12000:
            sig += ((-1.0) ** (h + 1)) * np.sin(2.0 * np.pi * freq * h * t) / h
    sig = np.tanh(sig * 1.9) * env
    return pan(sig * 0.19 * vel, p)


def synth_electro_lead(freq, dur=0.45, vel=1.0, p=0.0, harsh=False):
    """Gritty French-Electro / Dark Synthwave supersaw lead (harsh=True adds screaming wavefold bite)."""
    n = int((dur + 0.12) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.0025) * np.where(t > dur - 0.04, np.exp(-(t - (dur - 0.04)) / 0.05), 1.0)
    max_h = 16 if harsh else 10
    def saw(f):
        s = np.zeros(n, dtype=np.float64)
        for h in range(1, max_h):
            if f * h < 15000:
                s += np.sin(2.0 * np.pi * f * h * t) / h
        return s
    l_s = saw(freq * 0.992) + 0.65 * saw(freq * 2.005)
    r_s = saw(freq * 1.008) + 0.65 * saw(freq * 1.995)
    raw = np.stack([l_s, r_s], axis=1)
    if harsh:
        # Aggressive wavefold + hard asymmetric clip for piercing industrial edge
        raw = np.sin(raw * 2.1) + 0.6 * np.clip(raw * 2.8, -1.0, 1.0)
    out = np.tanh(raw * (2.2 if harsh else 1.6)) * env[:, None] * (0.28 if harsh else 0.24) * vel
    if p != 0.0:
        l_g, r_g = np.cos((p + 1.0) * np.pi / 4.0), np.sin((p + 1.0) * np.pi / 4.0)
        out = np.stack([out[:, 0] * l_g, out[:, 1] * r_g], axis=1)
    return out


def synth_arp_pluck(freq, dur=0.55, vel=1.0, p=0.0, crisp=False):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.002) * np.exp(-t / (0.14 if crisp else 0.16))
    fm_mod = 0.75 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.05) if crisp else 0.0
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t + fm_mod)
        + 0.58 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.11)
        + 0.36 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / 0.07)
        + 0.22 * np.sin(2 * np.pi * freq * 4.01 * t) * np.exp(-t / 0.04)
    ) * env
    sig = np.tanh(sig * (1.85 if crisp else 1.5))
    return pan(sig * (0.22 if crisp else 0.18) * vel, p)


def synth_808_kick(dur=0.44, drive=1.85, punchy=False):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = (48.0 if punchy else 43.65) + (175.0 if punchy else 135.0) * np.exp(-t / (0.018 if punchy else 0.024))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1.0, t / 0.0012) * np.exp(-t / (0.13 if punchy else 0.16))
    click = np.sin(2.0 * np.pi * (3200.0 if punchy else 2400.0) * t) * np.exp(-t / 0.0025) * (0.50 if punchy else 0.36)
    sig = np.tanh((np.sin(ph) * env * drive) + click) * 0.85
    return np.stack([sig, sig], axis=1)


def synth_pinned_bass(freq, dur, vel=1.0, grit=1.6):
    n = int((dur + 0.04) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.010) * np.exp(-t / max(0.28, dur * 0.85))
    rel = np.where(t > dur - 0.04, np.exp(-(t - (dur - 0.04)) / 0.025), 1.0)
    raw = (
        1.0 * np.sin(2 * np.pi * freq * t)
        + 0.48 * np.sin(2 * np.pi * freq * 2.0 * t)
        + 0.24 * np.sin(2 * np.pi * freq * 3.0 * t)
    )
    sig = np.tanh(raw * grit) * env * rel * 0.38 * vel
    return np.stack([sig, sig], axis=1)


def synth_saw_bass(freq, dur=0.24, vel=1.0):
    """Gritty French-Electro distorted 16th/8th saw bassline."""
    n = int((dur + 0.03) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / max(0.08, dur * 0.72))
    raw = np.zeros(n, dtype=np.float64)
    for h in range(1, 8):
        raw += np.sin(2.0 * np.pi * freq * h * t) / h
    sig = np.tanh(raw * 2.4) * env * 0.38 * vel
    return np.stack([sig, sig], axis=1)


def synth_clap_snare(rng, vel=1.0, crisp=False):
    n = int(0.28 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = (175.0 if crisp else 155.0) + 115.0 * np.exp(-t / 0.013)
    body = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.038) * (0.52 if crisp else 0.44)
    clap = np.zeros(n, dtype=np.float64)
    for d_ms, w in ((0.0, 0.75), (0.010, 0.6), (0.020, 0.95)):
        idx = int(d_ms * SR)
        m = n - idx
        clap[idx:] += fft_filter(rng.standard_normal(m), low_hz=1500, high_hz=11000 if crisp else 9200) * np.exp(-t[:m] / 0.045) * w
    snap_l = body + clap * (0.56 if crisp else 0.46)
    snap_r = body + np.roll(clap, 160) * (0.56 if crisp else 0.46)
    att = np.minimum(1.0, t / 0.0009)
    return np.tanh(np.stack([snap_l * att, snap_r * att], axis=1) * (1.5 if crisp else 1.3)) * (0.68 if crisp else 0.62) * vel


def synth_rim_ghost(rng, vel=0.6):
    n = int(0.07 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = np.sin(2.0 * np.pi * 720.0 * t) * np.exp(-t / 0.011) * 0.45
    sig += fft_filter(rng.standard_normal(n), low_hz=2200, high_hz=7200) * np.exp(-t / 0.013) * 0.35
    return pan(sig * 0.38 * vel, 0.25)


def synth_hat(rng, open_hat=False, vel=1.0, crisp=False):
    dur = 0.22 if open_hat else 0.052
    tau = 0.075 if open_hat else 0.012
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    ns = rng.standard_normal(n)
    sig = fft_filter(ns, low_hz=7400, high_hz=16000) * np.exp(-t / tau) * np.minimum(1.0, t / 0.0007)
    gain = (0.31 if open_hat else 0.24) if crisp else (0.28 if open_hat else 0.21)
    return pan(sig * gain * vel, rng.uniform(-0.32, 0.32))


def synth_riser(rng, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / max(0.01, dur)
    sweep_f = 180.0 * (2.0 ** (u * 3.8))
    tonal = np.sin(2.0 * np.pi * np.cumsum(sweep_f) / SR) * (u ** 2.0) * 0.18
    ns = fft_filter(rng.standard_normal((n, 2)), low_hz=500, high_hz=8800) * (u ** 2.3)[:, None] * 0.34
    fade_end = np.where(u > 0.97, (1.0 - u) / 0.03, 1.0)
    return (ns + tonal[:, None]) * fade_end[:, None] * vel


def synth_bright_brass(freq, dur=0.45, vel=1.0, p=0.0):
    """Bright blockbuster stadium supersaw brass chord stab (open, explosive, zero dark mud)."""
    n = int((dur + 0.14) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.004) * np.where(t > dur - 0.04, np.exp(-(t - (dur - 0.04)) / 0.05), 1.0)
    def bright_saw(f):
        s = np.zeros(n, dtype=np.float64)
        for h in range(1, 14):
            if f * h < 16000:
                s += np.sin(2.0 * np.pi * f * h * t) / (h ** 0.82)
        return s
    l_s = bright_saw(freq * 0.994) + 0.55 * bright_saw(freq * 1.498) + 0.50 * bright_saw(freq * 2.004)
    r_s = bright_saw(freq * 1.006) + 0.55 * bright_saw(freq * 1.502) + 0.50 * bright_saw(freq * 1.996)
    raw = np.stack([l_s, r_s], axis=1)
    raw = fft_filter(raw, low_hz=220, high_hz=14500)
    out = np.tanh(raw * 1.35) * env[:, None] * 0.24 * vel
    if p != 0.0:
        l_g, r_g = np.cos((p + 1.0) * np.pi / 4.0), np.sin((p + 1.0) * np.pi / 4.0)
        out = np.stack([out[:, 0] * l_g, out[:, 1] * r_g], axis=1)
    return out


def synth_bright_hero_lead(freq, dur=0.42, vel=1.0, p=0.0, soar=False):
    """Crisp, radiant high-impact lead synth (stadium/trailer energy, bright high presence)."""
    n = int((dur + 0.12) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.002) * np.where(t > dur - 0.04, np.exp(-(t - (dur - 0.04)) / 0.05), 1.0)
    def layer(f):
        s = np.zeros(n, dtype=np.float64)
        for h in range(1, 12):
            if f * h < 16500:
                s += np.sin(2.0 * np.pi * f * h * t) / (h ** 0.85)
        return s
    l_s = layer(freq * 0.996) + (0.65 * layer(freq * 2.003) if soar else 0.35 * layer(freq * 2.0))
    r_s = layer(freq * 1.004) + (0.65 * layer(freq * 1.997) if soar else 0.35 * layer(freq * 2.0))
    raw = np.stack([l_s, r_s], axis=1)
    raw = fft_filter(raw, low_hz=240, high_hz=15500)
    out = np.tanh(raw * (1.55 if soar else 1.25)) * env[:, None] * (0.26 if soar else 0.22) * vel
    if p != 0.0:
        l_g, r_g = np.cos((p + 1.0) * np.pi / 4.0), np.sin((p + 1.0) * np.pi / 4.0)
        out = np.stack([out[:, 0] * l_g, out[:, 1] * r_g], axis=1)
    return out


def synth_air_siren(dur, vel=1.0, piercing=True):
    """Crisp bright tactical alert siren: clean high-clarity climb (40% -> 80%) over bright air sweep."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / max(0.01, dur)
    # Clean, energetic bright tactical climb: 330 Hz -> 880 Hz with crisp fifth shine
    wail = 0.5 - 0.5 * np.cos(2.0 * np.pi * (u * 1.5))
    f = 330.0 + 310.0 * wail + 420.0 * (u ** 1.5)
    ph1 = 2.0 * np.pi * np.cumsum(f) / SR
    ph2 = 2.0 * np.pi * np.cumsum(f * 1.007) / SR
    ph_oct = 2.0 * np.pi * np.cumsum(f * 2.0) / SR
    raw_l = np.sin(ph1) + 0.55 * np.sin(ph_oct) + 0.35 * np.sin(3 * ph1) + 0.25 * np.sin(4 * ph1)
    raw_r = np.sin(ph2) + 0.55 * np.sin(ph_oct) + 0.35 * np.sin(3 * ph2) + 0.25 * np.sin(4 * ph2)
    sig = np.stack([np.tanh(raw_l * 1.35), np.tanh(raw_r * 1.35)], axis=1)
    sig = fft_filter(sig, low_hz=260, high_hz=9000)
    swell = 0.38 + 0.62 * (u ** 0.85)
    env = np.minimum(1.0, u / 0.06) * np.where(u > 0.95, (1.0 - u) / 0.05, 1.0)
    return sig * (swell * env)[:, None] * 0.34 * vel


def synth_klaxon_stab(freq=660.0, dur=0.22, vel=1.0):
    """Short harsh metallic alarm/klaxon stab for rhythmic aggression."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f_drop = freq * (1.0 + 0.08 * np.exp(-t / 0.03))
    ph = 2.0 * np.pi * np.cumsum(f_drop) / SR
    sig = np.clip((np.sin(ph + 1.1 * np.sin(2.0 * ph)) + 0.6 * np.sin(ph * 1.414)) * 2.5, -1.0, 1.0)
    env = np.minimum(1.0, t / 0.002) * np.exp(-t / max(0.05, dur * 0.55))
    return np.stack([sig * env * 0.25 * vel, np.roll(sig, 60) * env * 0.25 * vel], axis=1)


def synth_cinema_sub_reese(freq, dur=0.5, vel=1.0):
    """Deep chest-thumping analog Reese sub-bass (heavy 20-220 Hz weight, zero screech)."""
    n = int((dur + 0.08) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.008) * np.where(t > dur - 0.05, np.exp(-(t - (dur - 0.05)) / 0.045), 1.0)
    l_s = (
        1.0 * np.sin(2 * np.pi * freq * 0.996 * t)
        + 0.48 * np.sin(2 * np.pi * freq * 2.0 * t)
        + 0.18 * np.sin(2 * np.pi * freq * 3.0 * t)
    )
    r_s = (
        1.0 * np.sin(2 * np.pi * freq * 1.004 * t)
        + 0.48 * np.sin(2 * np.pi * freq * 2.0 * t)
        + 0.18 * np.sin(2 * np.pi * freq * 3.0 * t)
    )
    sig = fft_filter(np.stack([l_s, r_s], axis=1), low_hz=28, high_hz=420)
    return np.tanh(sig * 1.45) * env[:, None] * 0.36 * vel


def synth_moog_pulse(freq, dur=0.28, vel=1.0, p=0.0, warmth=1450):
    """Smooth Moog-style warm filtered analog pulse (zero harsh 3kHz+ buzz)."""
    n = int((dur + 0.08) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / max(0.08, dur * 0.65))
    def osc(f):
        return (
            1.00 * np.sin(2 * np.pi * f * t)
            + 0.55 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.16)
            + 0.30 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / 0.10)
            + 0.15 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t / 0.06)
        )
    raw = np.stack([osc(freq * 0.997), osc(freq * 1.003)], axis=1)
    sig = fft_filter(raw, low_hz=110, high_hz=warmth)
    sig = np.tanh(sig * 1.25) * env[:, None] * 0.24 * vel
    if p != 0.0:
        l_g, r_g = np.cos((p + 1.0) * np.pi / 4.0), np.sin((p + 1.0) * np.pi / 4.0)
        sig = np.stack([sig[:, 0] * l_g, sig[:, 1] * r_g], axis=1)
    return sig


def synth_velvet_pad_brass(freqs, dur=2.0, vel=1.0, high_hz=1350):
    """Lush 6-voice stereophonic Hollywood trailer low-brass / dark-string swell."""
    n = int((dur + 0.35) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    att = min(0.28, dur * 0.25)
    env = np.minimum(1.0, t / att) * np.where(t > dur - 0.18, np.exp(-(t - (dur - 0.18)) / 0.16), 1.0)
    raw_l = np.zeros(n, dtype=np.float64)
    raw_r = np.zeros(n, dtype=np.float64)
    for k, f in enumerate(freqs):
        w = 0.85 - k * 0.10
        for det_l, det_r in ((0.994, 1.006), (0.9985, 1.0015), (0.500, 0.501)):
            raw_l += w * 0.45 * (np.sin(2 * np.pi * f * det_l * t) + 0.45 * np.sin(4 * np.pi * f * det_l * t) + 0.22 * np.sin(6 * np.pi * f * det_l * t))
            raw_r += w * 0.45 * (np.sin(2 * np.pi * f * det_r * t) + 0.45 * np.sin(4 * np.pi * f * det_r * t) + 0.22 * np.sin(6 * np.pi * f * det_r * t))
    sig = fft_filter(np.stack([raw_l, raw_r], axis=1), low_hz=140, high_hz=high_hz)
    return np.tanh(sig * 1.15) * env[:, None] * 0.22 * vel


def synth_taiko_boom(dur=0.85, vel=1.0):
    """Massive low cinematic trailer impact / taiko sub-drop."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = 36.0 + 78.0 * np.exp(-t / 0.045)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / 0.28)
    body = np.tanh(np.sin(ph) * env * 1.8) * 0.88
    return np.stack([body * vel, body * vel], axis=1)


def synth_cinema_snare(rng, vel=1.0):
    """Warm blockbuster snare with crisp room snap (clean, zero harsh hiss)."""
    n = int(0.32 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = 140.0 + 100.0 * np.exp(-t / 0.015)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.055) * 0.65
    noise = fft_filter(rng.standard_normal(n), low_hz=420, high_hz=5200) * np.exp(-t / 0.075) * 0.65
    att = np.minimum(1.0, t / 0.002)
    l_s = (body + noise) * att
    r_s = (body + np.roll(noise, 140)) * att
    return np.tanh(np.stack([l_s, r_s], axis=1) * 1.25) * 0.66 * vel


def synth_distant_horn_siren(dur, vel=1.0):
    """Smooth authoritative distant bunker horn / cinematic tension swell (filtered <= 2200 Hz)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / max(0.01, dur)
    wail = 0.5 - 0.5 * np.cos(2.0 * np.pi * (u * 1.2))
    f = 165.0 + 195.0 * wail + 280.0 * (u ** 1.4)
    ph1 = 2.0 * np.pi * np.cumsum(f) / SR
    ph2 = 2.0 * np.pi * np.cumsum(f * 1.008) / SR
    ph_sub = 2.0 * np.pi * np.cumsum(f * 0.5) / SR
    raw_l = np.sin(ph1) + 0.60 * np.sin(ph_sub) + 0.45 * np.sin(2 * ph1) + 0.25 * np.sin(3 * ph1)
    raw_r = np.sin(ph2) + 0.60 * np.sin(ph_sub) + 0.45 * np.sin(2 * ph2) + 0.25 * np.sin(3 * ph2)
    sig = fft_filter(np.stack([raw_l, raw_r], axis=1), low_hz=120, high_hz=2200)
    swell = 0.38 + 0.62 * (u ** 0.85)
    env = np.minimum(1.0, u / 0.10) * np.where(u > 0.94, (1.0 - u) / 0.06, 1.0)
    return np.tanh(sig * 1.30) * (swell * env)[:, None] * 0.38 * vel


def synth_crash(rng, vel=1.0):
    n = int(2.4 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    ns = fft_filter(rng.standard_normal((n, 2)), low_hz=2600, high_hz=13500)
    env = np.minimum(1.0, t / 0.005) * np.exp(-t / 0.65)
    return ns * env[:, None] * 0.26 * vel


def generate_standard_or_aggro(bars=72, bpm=112.9, aggro=False):
    beat = 60.0 / bpm
    bar_dur = beat * 4.0
    total_dur = bars * bar_dur + 1.0
    n_samples = int(total_dur * SR)
    rng = np.random.default_rng(20261201 if aggro else 20261129)

    drums = np.zeros((n_samples, 2), dtype=np.float64)
    music_dry = np.zeros((n_samples, 2), dtype=np.float64)
    music_wet = np.zeros((n_samples, 2), dtype=np.float64)
    kick_times = []

    loop_chords = [
        [49, 56, 60, 65],  # Dbmaj7/F
        [51, 58, 63, 67],  # Eb6/F
        [53, 60, 63, 68],  # Fm9
        [53, 60, 67, 72],  # Fm9 lift
    ]
    bridge_bass = [25, 27, 29, 29]

    pluck_a = [
        [(0.0, 77, 0.85), (1.0, 75, 0.7), (1.5, 72, 0.85), (3.0, 75, 0.75)],
        [(0.0, 79, 0.90), (1.5, 75, 0.75), (2.5, 72, 0.8), (3.5, 75, 0.7)],
        [(0.0, 80, 0.95), (1.0, 77, 0.75), (1.5, 75, 0.85), (2.5, 72, 0.8), (3.5, 70, 0.7)],
        [(0.0, 77, 0.85), (1.5, 72, 0.75), (2.5, 75, 0.85), (3.0, 79, 0.9)],
    ]
    pluck_climax = [
        [(0.0, 84, 0.95), (0.75, 80, 0.7), (1.5, 79, 0.85), (2.25, 77, 0.75), (3.0, 80, 0.9)],
        [(0.0, 82, 0.90), (0.75, 79, 0.75), (1.5, 75, 0.85), (2.5, 79, 0.85), (3.5, 82, 0.8)],
        [(0.0, 84, 1.00), (1.0, 80, 0.8), (1.5, 77, 0.9), (2.5, 75, 0.85), (3.5, 72, 0.75)],
        [(0.0, 80, 0.90), (0.75, 77, 0.75), (1.5, 79, 0.85), (2.5, 84, 0.95), (3.5, 87, 0.85)],
    ]

    for b in range(bars):
        t_bar = b * bar_dur
        c_idx = b % 4
        notes = loop_chords[c_idx]
        in_intro = b < 8
        in_bridge = 40 <= b < 48
        drums_on = (8 <= b < 40) or (48 <= b < 68)
        high_energy = (24 <= b < 40) or (48 <= b < 68)

        # In aggro mode: staccato rhythmic chord pulses instead of sleepy full-bar pads + driving 16th saw arp!
        if aggro and drums_on:
            for pulse_b in (0.0, 0.75, 1.5, 2.5, 3.25):
                for k, m in enumerate(notes):
                    add(music_wet, synth_chord_stab(midi_hz(m), beat * 0.42, 0.72 * (0.95 - k * 0.08), bite=1.42), t_bar + pulse_b * beat + k * 0.004)
            # Driving 16th staccato sawtooth arp in upper-mid (cuts with urgency!)
            arp_seq = [notes[0] + 12, notes[2] + 12, notes[3] + 12, notes[1] + 12]
            for step in range(8):
                an = arp_seq[step % 4]
                add(music_wet, synth_staccato_saw(midi_hz(an), beat * 0.28, 0.65 if step % 2 == 0 else 0.42, -0.35 if step % 2 == 0 else 0.35), t_bar + step * 0.5 * beat)
        else:
            bite = 0.65 if in_intro else (1.18 if high_energy else 0.92)
            for k, m in enumerate(notes):
                add(music_wet, synth_chord_stab(midi_hz(m), bar_dur * 0.92, (0.82 if in_intro else 1.0) * (0.95 - k * 0.08), bite=bite), t_bar + k * 0.009)
            if drums_on:
                for k, m in enumerate(notes):
                    add(music_wet, synth_chord_stab(midi_hz(m), beat * 1.1, 0.55, bite=bite * 1.1), t_bar + 2.5 * beat + k * 0.006)

        # Bass pinned on F1 (29), stepping Db->Eb->F in Bridge
        bass_midi = bridge_bass[c_idx] if in_bridge else 29
        if in_intro and b >= 4:
            add(music_dry, synth_pinned_bass(midi_hz(bass_midi), bar_dur * 0.9, 0.55, grit=1.25), t_bar)
        elif in_bridge:
            add(music_dry, synth_pinned_bass(midi_hz(bass_midi), bar_dur * 0.95, 0.95, grit=1.7), t_bar)
        elif drums_on:
            add(music_dry, synth_pinned_bass(midi_hz(bass_midi), beat * 1.6, 0.95, grit=1.7), t_bar)
            add(music_dry, synth_pinned_bass(midi_hz(bass_midi), beat * 1.2, 0.85, grit=1.7), t_bar + 2.5 * beat)
        elif b == 68:
            add(music_dry, synth_pinned_bass(midi_hz(29), bar_dur * 1.5, 0.75, grit=1.3), t_bar)

        # Melody layer
        if 4 <= b < 68:
            pset = pluck_climax if (48 <= b < 68 or (aggro and 24 <= b < 40)) else pluck_a
            p_vel = 0.58 if in_intro else (0.75 if in_bridge else (1.08 if high_energy else 0.88))
            for off_b, mn, mv in pset[c_idx]:
                pan_pos = -0.36 if (int(off_b * 4) % 2 == 0) else 0.36
                if aggro and drums_on:
                    add(music_wet, synth_electro_lead(midi_hz(mn), beat * 0.45, mv * 0.72, pan_pos), t_bar + off_b * beat)
                else:
                    add(music_wet, synth_arp_pluck(midi_hz(mn), 0.60, mv * p_vel, pan_pos, crisp=aggro), t_bar + off_b * beat)

        # Drums
        if drums_on:
            k_beats = [0.0, 2.5]
            if high_energy or (b % 2 == 1) or aggro:
                k_beats.append(1.5)
            if c_idx == 3:
                k_beats.append(3.75)
            for kb in k_beats:
                kt = t_bar + kb * beat
                add(drums, synth_808_kick(punchy=aggro) * (1.0 if kb in (0.0, 2.5) else 0.82), kt)
                kick_times.append(kt)

            for sb in (1.0, 3.0):
                add(drums, synth_clap_snare(rng, 1.05, crisp=aggro), t_bar + sb * beat)
            if aggro:
                add(drums, synth_rim_ghost(rng, 0.78), t_bar + 2.25 * beat)
                if c_idx == 3:
                    # Assertive snare build fill on every 4th bar!
                    for fb in (3.25, 3.5, 3.75):
                        add(drums, synth_clap_snare(rng, 0.55 + (fb - 3.25) * 0.8, crisp=True), t_bar + fb * beat)

            for step in range(16):
                ht = t_bar + step * 0.25 * beat
                if step % 2 == 0:
                    add(drums, synth_hat(rng, open_hat=(c_idx == 3 and step == 14), vel=1.05 if step % 4 == 0 else 0.72, crisp=aggro), ht)
                elif aggro or (step in (3, 7, 11, 13, 15) and (high_energy or c_idx in (1, 3))):
                    add(drums, synth_hat(rng, open_hat=False, vel=0.55, crisp=aggro), ht)
        elif in_intro and aggro and b >= 4:
            for step in range(8):
                add(drums, synth_hat(rng, open_hat=False, vel=0.38 + (step % 2) * 0.16, crisp=True), t_bar + step * 0.5 * beat)
        elif in_bridge:
            add(drums, synth_808_kick(0.38, 1.5, punchy=aggro) * 0.52, t_bar)
            kick_times.append(t_bar)

        if b in (7, 47):
            add(music_wet, synth_riser(rng, bar_dur, 1.15), t_bar)
        if b in (8, 48):
            add(music_wet, synth_crash(rng, 1.05), t_bar)

    sc = np.ones(n_samples, dtype=np.float64)
    sc_len = int(0.22 * SR)
    sc_t = np.arange(sc_len, dtype=np.float64) / SR
    sc_curve = 1.0 - (0.42 if aggro else 0.38) * np.exp(-sc_t / 0.072)
    for kt in kick_times:
        i = int(round(kt * SR))
        if i < n_samples:
            m = min(sc_len, n_samples - i)
            sc[i:i + m] = np.minimum(sc[i:i + m], sc_curve[:m])

    music_wet_rev = stereo_reverb(music_wet, rng, t60=2.0, wet=0.28)
    mix = drums + (music_dry + music_wet_rev) * sc[:, None]
    mix += fft_filter(rng.standard_normal((n_samples, 2)), low_hz=300, high_hz=2600) * 0.003

    t_all = np.arange(n_samples, dtype=np.float64) / SR
    fade_in = np.clip(t_all / 0.2, 0.0, 1.0)
    outro_start = max(0.0, (bars - 3) * bar_dur)
    fade_out = np.clip((total_dur - 0.15 - t_all) / max(1.0, total_dur - outro_start), 0.0, 1.0)
    mix *= (fade_in * fade_out)[:, None]
    mix = np.tanh(mix * (1.28 if aggro else 1.15))
    pk = np.abs(mix).max() or 1.0
    mix = mix / pk * (10.0 ** (-1.0 / 20.0))

    meta = {
        "title": f"F-Pinned Drive ({'aggro' if aggro else 'standard'}, {bpm} BPM)",
        "preset": "aggro" if aggro else "standard",
        "license": "100% Original Pure-NumPy Synthesis - Content-ID Free for YouTube",
        "bpm": bpm, "beat": round(beat, 6), "bar": round(bar_dur, 6), "beats_per_bar": 4,
        "bars": bars, "duration": round(total_dur, 3),
        "bar_times": [round(b * bar_dur, 4) for b in range(bars)],
        "beat_times": [round(k * beat, 4) for k in range(bars * 4)],
    }
    return mix, meta


def generate_war_finance(bars=64, bpm=106.0):
    """106 BPM Deep Cinematic Thriller / Dark Trailer War & Market Score (100% rebuilt from scratch!).
    Spectral philosophy: matches commercial thriller/phonk physics (~50% sub 20-80Hz, ~30% warm mid 250-1kHz,
    <12% presence, <2% air) - lush, weighty, serious, expensive. ZERO screechy buzz, ZERO gothic, ZERO happy pop!
    Key: Cinematic C Minor (Cm -> Abmaj7 -> Fm9 -> Gsus4).
    """
    beat = 60.0 / bpm
    bar_dur = beat * 4.0
    total_dur = bars * bar_dur + 1.0
    n_samples = int(total_dur * SR)
    rng = np.random.default_rng(20261220)

    drums = np.zeros((n_samples, 2), dtype=np.float64)
    music_dry = np.zeros((n_samples, 2), dtype=np.float64)
    music_wet = np.zeros((n_samples, 2), dtype=np.float64)
    kick_times = []

    # C1 (24), Ab1 (32), F1 (29), G1 (31)
    bass_roots = [24, 32, 29, 31]
    pad_chords = [
        [48, 55, 60, 63],  # Cm
        [44, 51, 55, 60],  # Abmaj7
        [41, 48, 53, 56],  # Fm
        [43, 50, 55, 60],  # Gsus4
    ]
    # Hypnotic warm Moog thriller motif (low-mid range C4-G4, smooth and weighty!)
    motif_bars = [
        [(0.0, 60, 0.45, 1.0), (0.75, 67, 0.40, 0.92), (1.5, 63, 0.45, 0.95), (2.5, 62, 0.40, 0.88), (3.25, 67, 0.40, 0.95)],
        [(0.0, 56, 0.45, 1.0), (0.75, 63, 0.40, 0.92), (1.5, 60, 0.45, 0.95), (2.5, 58, 0.40, 0.88), (3.25, 63, 0.40, 0.95)],
        [(0.0, 53, 0.45, 1.0), (0.75, 60, 0.40, 0.92), (1.5, 56, 0.45, 0.95), (2.5, 55, 0.40, 0.88), (3.25, 60, 0.40, 0.95)],
        [(0.0, 55, 0.45, 1.0), (0.75, 62, 0.40, 0.92), (1.5, 60, 0.45, 0.95), (2.5, 59, 0.40, 0.92), (3.25, 62, 0.45, 0.98)],
    ]
    ostinato_notes = [
        [60, 67, 63, 67],
        [56, 63, 60, 63],
        [53, 60, 56, 60],
        [55, 62, 60, 62],
    ]

    for b in range(bars):
        t_bar = b * bar_dur
        c_idx = b % 4
        root = bass_roots[c_idx]

        # 0..2   (0 - 6.8s):     Stage 1 [40%]   - Mysterious warm cinema pulse + deep pad whisper
        # 3..14  (6.8 - 34.0s):  Stage 2 [80%]   - Solid weighty story groove + lush warm chords + core motif
        # 15..18 (34.0 - 43.0s): Stage 3 [40-80%]- Distant cavern horn-siren swell + taiko tension build
        # 19..34 (43.0 - 79.2s): Stage 4 [120%]  - Massive Cinema Climax: Stage 2 core + stacked low-brass walls,
        #                                          octave warm lead, urgent 16th Moog ostinato, taiko booms!
        in_stage1 = b < 3
        in_stage2 = (3 <= b < 15) or (35 <= b < 43)
        in_bridge = (15 <= b < 19) or (43 <= b < 47)
        in_climax = (19 <= b < 35) or (47 <= b < 60)
        in_outro = b >= 60

        # 1) CORE WARM THRILLER MOTIF (Consistent soul across Stage 1 -> Stage 2 -> Stage 4)
        if in_stage1 or in_outro:
            vel_m = 0.65 if in_stage1 else 0.45
            for off_b, mn, dur_b, mv in motif_bars[c_idx]:
                add(music_wet, synth_moog_pulse(midi_hz(mn), dur_b * beat * 1.15, mv * vel_m, 0.0, warmth=1850), t_bar + off_b * beat)
            # Soft warm pad foundation
            add(music_wet, synth_velvet_pad_brass([midi_hz(m) for m in pad_chords[c_idx]], bar_dur * 0.94, 0.45, high_hz=1150), t_bar)
        elif in_stage2 or in_climax:
            # Stage 2 motif with warm resonant analog clarity
            vel_m = 0.96 if in_stage2 else 1.15
            warm_cut = 2400 if in_stage2 else 3400
            for off_b, mn, dur_b, mv in motif_bars[c_idx]:
                add(music_wet, synth_moog_pulse(midi_hz(mn), dur_b * beat * 1.25, mv * vel_m, -0.10, warmth=warm_cut), t_bar + off_b * beat)
            # Velvety chord bed supporting the storytelling clearly in 250-1800 Hz
            add(music_wet, synth_velvet_pad_brass([midi_hz(m) for m in pad_chords[c_idx]], bar_dur * 0.95, 0.85 if in_stage2 else 1.25, high_hz=1650 if in_stage2 else 2800), t_bar)

        # 2) STAGE 4 MASSIVE TRAILER LAYERS (Stacks cleanly ON TOP of Stage 2 with rich midrange explosion!)
        if in_climax:
            # Octave-doubled singing warm trailer brass lead cutting clearly on phone & desktop
            for off_b, mn, dur_b, mv in motif_bars[c_idx]:
                add(music_wet, synth_moog_pulse(midi_hz(mn + 12), dur_b * beat * 1.25, mv * 1.18, 0.14, warmth=4600), t_bar + off_b * beat)
            # Urgent 16th Moog pulse ostinato driving momentum under the chords
            ost = ostinato_notes[c_idx]
            for step in range(16):
                onote = ost[step % 4]
                add(music_wet, synth_moog_pulse(midi_hz(onote + 12), beat * 0.24, 0.72 if step % 2 == 0 else 0.46, -0.35 if step % 2 == 0 else 0.35, warmth=3600), t_bar + step * 0.25 * beat)
            # Heavy rhythmic blockbuster brass chords on beats 0 & 2.5
            for kb in (0.0, 2.5):
                add(music_wet, synth_velvet_pad_brass([midi_hz(m + 12) for m in pad_chords[c_idx][:3]], beat * 0.95, 1.20, high_hz=3800), t_bar + kb * beat)

        # 3) DEEP CHEST-WEIGHT REESE SUB-BASS (Balanced 50% sub weight leaving room for chords!)
        if in_stage1:
            add(music_dry, synth_cinema_sub_reese(midi_hz(root), bar_dur * 0.90, 0.30), t_bar)
        elif in_stage2:
            for kb, dur_b in ((0.0, 1.8), (2.0, 1.8)):
                add(music_dry, synth_cinema_sub_reese(midi_hz(root), beat * dur_b, 0.72), t_bar + kb * beat)
        elif in_climax:
            for kb, dur_b in ((0.0, 0.9), (1.0, 0.9), (2.0, 0.9), (3.0, 0.9)):
                add(music_dry, synth_cinema_sub_reese(midi_hz(root), beat * dur_b, 0.96), t_bar + kb * beat)
        elif in_bridge:
            b_idx = (b - 15) if b < 20 else (b - 43)
            add(music_dry, synth_cinema_sub_reese(midi_hz(24), bar_dur * 0.94, 0.38 + 0.14 * b_idx), t_bar)

        # 4) HEAVY CINEMA DRUMS & TAIKO IMPACTS (Smooth top end, huge low-mid punch!)
        if in_stage1:
            if b == 0:
                add(drums, synth_taiko_boom(0.95, 0.45), t_bar)
            # Gentle dark clock pulse
            for kb in (0.0, 2.0):
                add(drums, synth_taiko_boom(0.45, 0.28), t_bar + kb * beat)
            if b == 2:
                for fb in (2.5, 3.0, 3.5):
                    add(drums, synth_cinema_snare(rng, 0.25 + (fb - 2.5) * 0.28), t_bar + fb * beat)
        elif in_stage2:
            for kb in (0.0, 1.5, 2.5):
                kt = t_bar + kb * beat
                add(drums, synth_808_kick(dur=0.40, drive=1.55, punchy=False) * 0.85, kt)
                kick_times.append(kt)
            for sb in (1.0, 3.0):
                add(drums, synth_cinema_snare(rng, 0.78), t_bar + sb * beat)
            for step in range(8):
                ht = t_bar + step * 0.5 * beat
                add(drums, synth_hat(rng, open_hat=False, vel=0.30 if step % 2 == 0 else 0.16, crisp=False), ht)
        elif in_climax:
            # Massive downbeat Taiko Boom + driving 4-on-floor warm kick
            if c_idx in (0, 2):
                add(drums, synth_taiko_boom(0.85, 0.92), t_bar)
            for kb in (0.0, 1.0, 2.0, 3.0):
                kt = t_bar + kb * beat
                add(drums, synth_808_kick(dur=0.42, drive=1.95, punchy=True) * 1.08, kt)
                kick_times.append(kt)
            for sb in (1.0, 3.0):
                add(drums, synth_cinema_snare(rng, 1.15), t_bar + sb * beat)
            for step in range(16):
                ht = t_bar + step * 0.25 * beat
                add(drums, synth_hat(rng, open_hat=(step % 8 == 6), vel=0.44 if step % 2 == 0 else 0.24, crisp=False), ht)
            if c_idx == 3:
                for fb in (3.0, 3.25, 3.5, 3.75):
                    add(drums, synth_cinema_snare(rng, 0.65 + (fb - 3.0) * 0.75), t_bar + fb * beat)
        elif in_bridge:
            if b in (15, 43):
                add(drums, synth_taiko_boom(1.1, 0.95), t_bar)
            else:
                add(drums, synth_taiko_boom(0.75, 0.58), t_bar)
            if b in (18, 46):
                for s in range(8):
                    add(drums, synth_cinema_snare(rng, 0.28 + s * 0.10), t_bar + s * 0.5 * beat)

        # 5) BRIDGE DISTANT HORN-SIREN & TRANSITIONS
        if b in (15, 43):
            add(music_wet, synth_distant_horn_siren(bar_dur * 4.0, 1.08), t_bar)
        if b in (2, 18, 46):
            add(music_wet, fft_filter(synth_riser(rng, bar_dur, 0.65 if b == 2 else 1.05), low_hz=200, high_hz=3800), t_bar)
        if b in (3, 19, 35, 47):
            add(music_wet, fft_filter(synth_crash(rng, 0.72 if b in (3, 35) else 1.05), low_hz=400, high_hz=4800), t_bar)

    sc = np.ones(n_samples, dtype=np.float64)
    sc_len = int(0.20 * SR)
    sc_t = np.arange(sc_len, dtype=np.float64) / SR
    sc_curve = 1.0 - 0.42 * np.exp(-sc_t / 0.068)
    for kt in kick_times:
        i = int(round(kt * SR))
        if i < n_samples:
            m = min(sc_len, n_samples - i)
            sc[i:i + m] = np.minimum(sc[i:i + m], sc_curve[:m])

    music_wet_rev = stereo_reverb(music_wet, rng, t60=2.3, wet=0.30)
    mix = drums + (music_dry + music_wet_rev) * sc[:, None]
    t_all = np.arange(n_samples, dtype=np.float64) / SR
    mix *= (np.clip(t_all / 0.18, 0.0, 1.0) * np.clip((total_dur - 0.15 - t_all) / 3.8, 0.0, 1.0))[:, None]
    mix = np.tanh(mix * 0.92) * 1.12
    pk = np.abs(mix).max() or 1.0
    mix = mix / max(1.0, pk) * 0.90

    meta = {
        "title": f"Dark Horizon (Warm Cinematic War & Finance Thriller, {bpm} BPM)",
        "preset": "war_finance",
        "license": "100% Original Pure-NumPy Synthesis - Content-ID Free for YouTube",
        "bpm": bpm, "beat": round(beat, 6), "bar": round(bar_dur, 6), "beats_per_bar": 4,
        "bars": bars, "duration": round(total_dur, 3),
        "bar_times": [round(b * bar_dur, 4) for b in range(bars)],
        "beat_times": [round(k * beat, 4) for k in range(bars * 4)],
    }
    return mix, meta


def write_wav(path, x):
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    parser = argparse.ArgumentParser(description="Synthesize Original Documentary / War-Finance BGM")
    parser.add_argument("output", help="Output audio path (.m4a, .mp3, or .wav)")
    parser.add_argument("--bars", type=int, default=72)
    parser.add_argument("--bpm", type=float, default=0.0)
    parser.add_argument("--preset", default="standard", choices=("standard", "aggro", "war_finance"))
    parser.add_argument("--preview", action="store_true", help="Also write a 50s preview MP3")
    args = parser.parse_args()

    out = Path(args.output).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = out.with_suffix(".raw.wav")

    if args.preset == "war_finance":
        bpm = args.bpm or 106.0
        bars = args.bars if args.bars != 72 else 64
        mix, meta = generate_war_finance(bars=bars, bpm=bpm)
    else:
        bpm = args.bpm or 112.9
        mix, meta = generate_standard_or_aggro(bars=args.bars, bpm=bpm, aggro=(args.preset == "aggro"))

    write_wav(tmp_wav, mix)
    target_lufs = "-12.0" if args.preset == "aggro" else "-13.5"
    af_filter = (
        "alimiter=limit=0.89:attack=5:release=60"
        if args.preset == "war_finance"
        else f"loudnorm=I={target_lufs}:TP=-1.0:LRA=8"
    )
    if out.suffix.lower() == ".wav":
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(tmp_wav),
             "-af", af_filter, "-ar", str(SR), str(out)],
            check=True,
        )
    else:
        codec = "aac" if out.suffix.lower() == ".m4a" else "libmp3lame"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(tmp_wav),
             "-af", af_filter, "-c:a", codec, "-b:a", "192k", "-ar", str(SR), str(out)],
            check=True,
        )
    tmp_wav.unlink(missing_ok=True)

    beats_path = out.with_suffix(".beats.json")
    beats_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated BGM [{args.preset}]: {out} ({meta['duration']}s @ {bpm} BPM)")

    if args.preview:
        prev = out.with_name(out.stem + "_preview.mp3")
        prev_sec = "60" if args.preset == "war_finance" else "52"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(out), "-t", prev_sec, "-b:a", "128k", str(prev)],
            check=True,
        )
        print(f"Preview clip:  {prev}")


if __name__ == "__main__":
    main()
