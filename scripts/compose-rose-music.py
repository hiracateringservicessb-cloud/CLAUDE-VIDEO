"""Compose the 15 s Pakej Rose background track (royalty-free, generated here).

Soft piano-harp arpeggios + warm pad + low bass in D major, 72 BPM, with the
chord changes on the scene cuts (0:03, 0:07, 0:11) and a resolve at the end.
Usage:
  python3 scripts/compose-rose-music.py            -> remotion/public/rose/audio/rose-theme.wav (15 s ad)
  python3 scripts/compose-rose-music.py host 300   -> rose-theme-host-300.wav, chords on the host
                                                      version's section cuts (from its voice timing)
  python3 scripts/compose-rose-music.py all        -> rose-theme-all.wav (22 s, all 3 packages in one ad)
"""
import json
import os
import sys
import wave

import numpy as np

SR = 44100
HOST = len(sys.argv) > 2 and sys.argv[1] == "host"
PAX = sys.argv[2] if HOST else None
ALL = len(sys.argv) > 1 and sys.argv[1] == "all"
if HOST:
    _t = json.load(open(os.path.join(os.path.dirname(__file__), "..", "remotion", "src", "rose", "voice", f"rose-host-{PAX}.json"), encoding="utf-8"))
    _sec = _t["sections"]
    DUR = max(30.0, _t["speechEnd"] + 1.8)
    CUTS = [0.0, _sec["menu"] - 0.2, _sec["pakej"] - 0.2, _sec["percuma"] - 0.2, _sec["harga"] - 0.2, DUR]
elif ALL:
    DUR = 22.0
    CUTS = [0.0, 3.0, 7.0, 11.0, 15.0, 22.0]
else:
    DUR = 15.0
    CUTS = [0.0, 3.0, 7.0, 11.0, 13.3, 15.0]
N = int(SR * DUR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


# (start s, end s, pad notes, arpeggio notes, bass note) — MIDI numbers
_CHORDS = [
    ([62, 66, 69, 73], [74, 78, 81, 85, 81, 78], 38),  # Dmaj7   — Hook
    ([59, 62, 66, 69], [71, 74, 78, 81, 78, 74], 35),  # Bm7     — Menu
    ([55, 59, 62, 66], [67, 71, 74, 78, 79, 74], 43),  # Gmaj7   — Pakej
    ([57, 62, 64, 69], [69, 74, 76, 81, 76, 74], 45),  # Asus4   — Percuma
    ([62, 66, 69, 73], [74, 78, 81, 86], 38),  # Dmaj7   — resolve (prices / CTA)
]
SECTIONS = [(CUTS[i], CUTS[i + 1], *_CHORDS[i]) for i in range(5)]


def env_adsr(n, a, r, sustain_n):
    e = np.ones(n)
    ai = max(1, int(a * SR))
    e[:ai] = np.linspace(0, 1, ai) ** 2
    ri = max(1, int(r * SR))
    end = min(n, sustain_n + ri)
    if sustain_n < n:
        e[sustain_n:end] *= np.linspace(1, 0, end - sustain_n) ** 2
        e[end:] = 0
    return e


def pluck(f, dur, vel):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 9):
        if f * k > 9000:
            break
        s += (1 / k**1.6) * np.exp(-t * (1.6 + 0.9 * k)) * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6))
    att = np.minimum(1, t / 0.006)
    return s * att * vel


def bell(f, dur, vel):
    n = int(dur * SR)
    t = np.arange(n) / SR
    parts = [(1, 1.0, 1.2), (2.76, 0.45, 2.2), (5.40, 0.25, 3.5), (8.93, 0.12, 5.0)]
    s = sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * m * t) for m, a, d in parts)
    return s * np.minimum(1, t / 0.004) * vel


L = np.zeros(N)
R = np.zeros(N)


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    L[i : i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 - pan))
    R[i : i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 + pan))


beat = 60 / 72
eighth = beat / 2

for si, (a, b, pad, arp, bass) in enumerate(SECTIONS):
    span = b - a
    n = int((span + 2.0) * SR)
    t = np.arange(n) / SR
    # pad: soft additive tones, slow swell, overlaps into the next chord
    for j, m in enumerate(pad):
        f = hz(m)
        tone = sum((1 / k**2.2) * np.sin(2 * np.pi * f * k * t * (1 + 0.0012 * (k - 1))) for k in range(1, 5))
        trem = 1 + 0.06 * np.sin(2 * np.pi * 0.25 * t + j)
        e = env_adsr(n, 0.9 if si else 1.4, 1.6, int(span * SR))
        add(tone * trem * e, a, pan=(-0.5 + j / 3), gain=0.050)
    # bass
    e = env_adsr(n, 0.25, 1.4, int(span * SR))
    add(np.sin(2 * np.pi * hz(bass) * t) * e + 0.25 * np.sin(4 * np.pi * hz(bass) * t) * e, a, gain=0.075)
    # arpeggio (eighths); final section rings out
    k = 0
    tt = a + (0.15 if si == 0 else 0.0)
    step = eighth if si < len(SECTIONS) - 1 else eighth * 1.5
    while tt < b - 0.05:
        m = arp[k % len(arp)]
        vel = (0.9 if k % 4 == 0 else 0.62) * (0.85 + 0.15 * rng.random())
        add(pluck(hz(m), 2.8, vel), tt, pan=0.35 * np.sin(k * 1.3), gain=0.21)
        k += 1
        tt += step

# accent bells: opening, each scene cut, price reveal (f378 = 12.6 s)
BELLS = [(0.10, 86, 0.8), (CUTS[1], 83, 0.5), (CUTS[2], 86, 0.5), (CUTS[3], 88, 0.5), (CUTS[4], 90, 0.55)]
if ALL:
    BELLS.append((15.9, 93, 0.6))  # price-table reveal in the 22 s ad
elif not HOST:
    BELLS.append((12.6, 93, 0.6))  # price-card reveal in the 15 s ad
for when, m, v in BELLS:
    add(bell(hz(m), 3.5, v), when, pan=0.2, gain=0.06)

# reverb: decaying stereo noise IR, softened
ir_n = int(2.6 * SR)
ir_t = np.arange(ir_n) / SR


def ir():
    x = rng.standard_normal(ir_n) * np.exp(-ir_t / 0.75)
    x = np.convolve(x, np.ones(12) / 12, mode="same")  # darken
    return x / np.sqrt(np.sum(x**2))


def conv(x, h):
    size = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(h, size), size)[: len(x)]


wetL, wetR = conv(L, ir()), conv(R, ir())
outL = 0.72 * L + 0.42 * wetL
outR = 0.72 * R + 0.42 * wetR

# gentle high-pass (~50 Hz) to clear sub rumble from the reverb tail


def highpass(x, lo=35.0, hi=65.0):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.clip((f - lo) / (hi - lo), 0, 1)
    return np.fft.irfft(X * (0.5 - 0.5 * np.cos(np.pi * g)), len(x))


outL, outR = highpass(outL), highpass(outR)

# fades + normalise (peak -1 dBFS, then trim for a calm level)
fade = np.ones(N)
fi = int(0.25 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fo = int(1.4 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
out = np.stack([outL * fade, outR * fade], axis=1)
out /= np.max(np.abs(out))
out *= 10 ** (-1 / 20)

dst = os.path.join(os.path.dirname(__file__), "..", "remotion", "public", "rose", "audio")
os.makedirs(dst, exist_ok=True)
path = os.path.join(dst, f"rose-theme-host-{PAX}.wav" if HOST else ("rose-theme-all.wav" if ALL else "rose-theme.wav"))
with wave.open(path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("wrote", os.path.normpath(path), f"rms={20*np.log10(np.sqrt(np.mean(out**2))):.1f} dBFS")
