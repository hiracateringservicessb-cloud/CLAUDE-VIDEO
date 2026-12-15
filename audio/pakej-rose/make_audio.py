#!/usr/bin/env python3
"""
Pakej Rose: procedural music bed + SFX, ducked under the voiceover.

Everything is synthesized here (no samples, no licences needed):
  music  104 BPM, D major, I-V-vi-IV: plucked "ukulele" arpeggio
         (Karplus-Strong), round bass, soft kick, clap, shaker, glockenspiel
         motif. It drops out for the sigh (babak 2) and lands on a final chord.
  sfx    pop, scribble, red-cross scratch, whoosh, sparkle, swish, tick,
         stamp, marker circle, ding, camera shutter, confetti burst.
Cue times come from shared/pakejRose.js (sfx-cues.json, exported by
`npm run audio:pakej-rose`), so the sound follows the picture.

Usage: python3 audio/pakej-rose/make_audio.py
Writes audio/pakej-rose/mix.wav (48 kHz stereo, ~-14 LUFS after the ffmpeg
loudnorm pass in the npm script).
"""
import json
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rng = np.random.default_rng(1215)

cues = json.load(open(os.path.join(HERE, "sfx-cues.json")))
DUR = cues["duration"]
S = cues["scenes"]
N = int(DUR * SR)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


def add(buf, x, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


# ---------------- music ----------------
BPM = 104
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = [  # D, A, Bm, G (midi)
    [62, 66, 69, 74],
    [57, 61, 64, 69],
    [59, 62, 66, 71],
    [55, 59, 62, 67],
]
ROOTS = [38, 33, 35, 31]
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)


def pluck(f, dur=0.9, bright=0.55):
    n = int(dur * SR)
    p = int(SR / f)
    buf = rng.uniform(-1, 1, p)
    buf = lp(buf, 2000 + 6000 * bright)
    out = np.zeros(n)
    for i in range(n):
        v = buf[i % p]
        out[i] = v
        buf[i % p] = 0.5 * (v + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.001, 0.35)


def pluck_fast(f, dur=0.8):
    # vectorised approximation of a plucked string: decaying harmonics
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 9):
        x += (0.9 ** k) / k * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) * np.exp(-t * (3 + 2.2 * k))
    x += 0.15 * bp(rng.uniform(-1, 1, n), 1500, 6000) * np.exp(-t * 60)
    return x * np.minimum(1, t / 0.002)


def bass(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return np.tanh(1.6 * x) * env(n, 0.005, dur * 0.6)


def kick():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)


def clap():
    n = int(0.18 * SR)
    x = bp(rng.uniform(-1, 1, n), 900, 3500)
    t = np.arange(n) / SR
    e = np.exp(-t * 28)
    for d in (0.0, 0.011, 0.022):
        e += 0.6 * np.exp(-np.maximum(0, t - d) * 120) * (t >= d)
    return x * e * 0.5


def shaker():
    n = int(0.07 * SR)
    return hp(rng.uniform(-1, 1, n), 6000) * env(n, 0.01, 0.02)


def bell(f, dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dcy) for r, a, dcy in [(1, 1, 3), (2.76, 0.35, 6), (5.4, 0.15, 10)])
    return x * np.minimum(1, t / 0.001)


music_L = np.zeros(N)
music_R = np.zeros(N)
drums = np.zeros(N)
sigh_a = S["s2"] - 0.02
sigh_b = S["s2"] + 0.75  # back in on "Relaks"
END_HIT = S["s7"] + 2.9

nbars = int(np.ceil(DUR / BAR))
motif = [74, 76, 78, 81, 78, 76]  # glock motif (D maj)
for b in range(nbars):
    t0 = b * BAR
    ch = CHORDS[b % 4]
    for s in range(8):  # eighth-note arpeggio
        tt = t0 + s * BEAT / 2
        if tt >= END_HIT:
            break
        note = ch[[0, 2, 1, 3, 2, 1, 3, 2][s]]
        x = pluck_fast(m2f(note), 0.7)
        pan = 0.35 if s % 2 else -0.35
        g = 0.16 * (1.0 if s % 2 == 0 else 0.8)
        add(music_L, x, tt, g * (1 - pan) / 1.35)
        add(music_R, x, tt, g * (1 + pan) / 1.35)
    for tt, d in ((t0, BEAT * 1.4), (t0 + BEAT * 2.5, BEAT * 1.4)):
        if tt < END_HIT:
            x = bass(m2f(ROOTS[b % 4]), d)
            add(music_L, x, tt, 0.22)
            add(music_R, x, tt, 0.22)
    for k in range(4):
        tt = t0 + k * BEAT
        if tt >= END_HIT:
            break
        if k in (0, 2):
            add(drums, kick(), tt, 0.5)
        else:
            add(drums, clap(), tt, 0.28)
        for h in range(4):
            add(drums, shaker(), tt + h * BEAT / 4, 0.05 if h % 2 else 0.08)
    if b % 2 == 1:
        for i, m in enumerate(motif):
            tt = t0 + i * BEAT / 2
            if tt < END_HIT:
                x = bell(m2f(m + 12), 1.0)
                add(music_L, x, tt, 0.035)
                add(music_R, x, tt, 0.045)

# final chord ring
for m in CHORDS[0] + [50]:
    x = pluck_fast(m2f(m), 2.5)
    add(music_L, x, END_HIT, 0.14)
    add(music_R, x, END_HIT, 0.14)
add(drums, kick(), END_HIT, 0.6)
add(music_L, bell(m2f(86), 2.0), END_HIT, 0.06)
add(music_R, bell(m2f(86), 2.0), END_HIT, 0.06)

# sigh gap: drop drums + pad out, leave a lone low pluck
tt = np.arange(N) / SR
gap = np.clip(np.minimum((tt - sigh_a) / 0.05, (sigh_b - tt) / 0.08), 0, 1)
music_L *= 1 - 0.85 * gap
music_R *= 1 - 0.85 * gap
drums *= 1 - gap
music_L += drums
music_R += drums

# ---------------- sfx ----------------
def noise(n):
    return rng.uniform(-1, 1, n)


def sfx(kind):
    if kind == "pop":
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        f = 300 + 700 * np.exp(-t * 45)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03) * 0.8
    if kind in ("scribble_long", "circle", "cross"):
        d = {"scribble_long": 0.55, "circle": 0.3, "cross": 0.2}[kind]
        n = int(d * SR)
        t = np.arange(n) / SR
        am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (22 if kind != "cross" else 9) * t + rng.uniform(0, 6)))
        x = bp(noise(n), 1800, 5200) * lp(am, 60)
        fade = np.minimum(1, np.minimum(t / 0.02, (d - t) / 0.05))
        return x * fade * (0.35 if kind != "cross" else 0.6)
    if kind in ("whoosh", "swish"):
        d = 0.42 if kind == "whoosh" else 0.22
        n = int(d * SR)
        t = np.arange(n) / SR
        x = noise(n)
        # sweep: crossfade a low band into a high band
        lo, hi = bp(x, 300, 1500), bp(x, 1500, 7000)
        p = t / d
        y = lo * (1 - p) + hi * p
        e = np.sin(np.pi * p) ** 2
        return y * e * (0.7 if kind == "whoosh" else 0.45)
    if kind == "sparkle":
        n = int(0.6 * SR)
        y = np.zeros(n)
        for i in range(9):
            add(y, bell(rng.uniform(2200, 4200), 0.35), i * 0.05, 0.12)
        return y
    if kind == "tick":
        n = int(0.04 * SR)
        return bp(noise(n), 2500, 6000) * env(n, 0.001, 0.008) * 0.6
    if kind == "stamp":
        n = int(0.2 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25) + 0.5 * lp(noise(n), 1500) * np.exp(-t * 60)) * 0.7
    if kind == "cut":
        n = int(0.08 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * 80 * t) * np.exp(-t * 40) * 0.4
    if kind == "ding":
        y = bell(1318.5, 1.3) * 0.35
        y[: int(1.0 * SR)] += bell(1975.5, 1.0) * 0.15
        return y
    if kind == "shutter":
        n = int(0.15 * SR)
        y = np.zeros(n)
        c = bp(noise(int(0.02 * SR)), 1500, 6000) * env(int(0.02 * SR), 0.0005, 0.005)
        add(y, c, 0.0, 0.8)
        add(y, c, 0.07, 0.6)
        return y
    if kind == "burst":
        n = int(1.4 * SR)
        t = np.arange(n) / SR
        y = bp(noise(n), 800, 8000) * np.exp(-t * 18) * 0.9
        y += np.sin(2 * np.pi * np.cumsum(60 + 120 * np.exp(-t * 20)) / SR) * np.exp(-t * 9) * 0.7
        for i in range(16):
            add(y, bell(rng.uniform(1800, 5200), 0.4), 0.08 + i * 0.06, 0.07)
        return y
    raise ValueError(kind)


fx = np.zeros(N)
for c in cues["cues"]:
    add(fx, sfx(c["type"]), c["t"], c["gain"])

# ---------------- voice + ducking ----------------
vo, vsr = sf.read(os.path.join(HERE, "vo.wav"))
assert vsr == SR, vsr
if vo.ndim > 1:
    vo = vo.mean(1)
VO_OFFSET = 0.35
voice = np.zeros(N)
add(voice, vo, VO_OFFSET)

# envelope follower (10 ms hops) -> duck music ~7 dB while she speaks
hop = 480
nh = N // hop + 1
pad = np.pad(voice, (0, nh * hop - N))
rms = np.sqrt((pad.reshape(nh, hop) ** 2).mean(1))
active = (rms > 0.02).astype(float)
# attack 30 ms, release 250 ms
duck = np.zeros(nh)
for i in range(nh):
    prev = duck[i - 1] if i else 0
    k = 0.3 if active[i] > prev else 0.04
    duck[i] = prev + k * (active[i] - prev)
gain = np.repeat(1 - 0.55 * duck, hop)[:N]

music_L *= gain
music_R *= gain
MUS = 0.55  # bed under VO sits ~-19 dB below speech peaks
L = voice * 0.95 + music_L * MUS + fx * 0.55
R = voice * 0.95 + music_R * MUS + fx * 0.55
# fade the tail
fo = np.clip((DUR - tt) / 0.4, 0, 1)
L *= fo
R *= fo
mix = np.stack([L, R], 1)
mix /= max(1e-9, np.abs(mix).max()) / 0.9
sf.write(os.path.join(HERE, "mix_raw.wav"), mix.astype(np.float32), SR, subtype="FLOAT")
print("ok", mix.shape[0] / SR, "s")
