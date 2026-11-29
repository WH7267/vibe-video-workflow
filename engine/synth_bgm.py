# -*- coding: utf-8 -*-
"""Original Documentary BGM Synthesizer (Pure NumPy + FFmpeg).

Presets:
  --preset aggro        Default 112.9 BPM driving documentary groove (staccato 16th arps, crisp synth stabs, snare fills)
  --preset standard     112.9 BPM nocturnal documentary groove (F-pinned 808 + 8.5s loop + bridge climb)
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


def write_wav(path, x):
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    parser = argparse.ArgumentParser(description="Synthesize Original Documentary BGM")
    parser.add_argument("output", help="Output audio path (.m4a, .mp3, or .wav)")
    parser.add_argument("--bars", type=int, default=72)
    parser.add_argument("--bpm", type=float, default=0.0)
    parser.add_argument("--preset", default="aggro", choices=("standard", "aggro"))
    parser.add_argument("--preview", action="store_true", help="Also write a 52s preview MP3")
    args = parser.parse_args()

    out = Path(args.output).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = out.with_suffix(".raw.wav")

    bpm = args.bpm or 112.9
    mix, meta = generate_standard_or_aggro(bars=args.bars, bpm=bpm, aggro=(args.preset == "aggro"))

    write_wav(tmp_wav, mix)
    target_lufs = "-12.0" if args.preset == "aggro" else "-13.5"
    af_filter = f"loudnorm=I={target_lufs}:TP=-1.0:LRA=8"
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
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(out), "-t", "52", "-b:a", "128k", str(prev)],
            check=True,
        )
        print(f"Preview clip:  {prev}")


if __name__ == "__main__":
    main()
