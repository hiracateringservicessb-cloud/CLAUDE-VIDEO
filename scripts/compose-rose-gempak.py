"""Compose the "gempak" Pakej Rose track: music (BPM from the timeline) + sound effects on the visual cues.

Everything is generated here (royalty-free). Cues come from
remotion/src/rose/gempak/timeline.json, the same file the video reads, so every
slam, pop and whoosh lands on its frame.

Usage: python3 scripts/compose-rose-gempak.py   -> remotion/public/rose/audio/rose-gempak.wav
"""
import json
import os
import wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..", "remotion")
TL = json.load(open(os.path.join(ROOT, "src", "rose", "gempak", "timeline.json"), encoding="utf-8"))
SR = 44100
FPS = TL["fps"]
DUR = TL["frames"] / FPS
BEAT = 60.0 / TL["bpm"]
N = int(SR * DUR) + SR  # 1 s tail room, trimmed at the end
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)


def sec(frame):
    return frame / FPS


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def band(x, lo, hi):
    """Band-pass with soft edges (FFT mask)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0:
        return
    s = sig[: N - i]
    L[i : i + len(s)] += s * gain * (1 - max(0, pan))
    R[i : i + len(s)] += s * gain * (1 + min(0, pan))


def tt(d):
    return np.arange(int(d * SR)) / SR


# ---------------------------------------------------------------- instruments
def kick(vel=1.0):
    t = tt(0.32)
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    click = band(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 220) * 0.25
    return (np.sin(ph) * np.exp(-t * 9) + click) * vel


def clap():
    t = tt(0.25)
    n = band(rng.standard_normal(len(t)), 900, 5000)
    env = np.exp(-t * 30) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 40) * (t > 0.012) + 0.4 * np.exp(-np.maximum(t - 0.024, 0) * 22) * (t > 0.024)
    return n * env * 0.5


def hat(open_=False):
    t = tt(0.22 if open_ else 0.06)
    return band(rng.standard_normal(len(t)), 7000, None) * np.exp(-t * (14 if open_ else 70)) * 0.35


def bass(m, d):
    t = tt(d)
    f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    x = band(x, None, 520)
    return x * np.minimum(1, t * 200) * np.exp(-t * 3.5) * 0.55


def stab(notes, d, bright=1.0):
    t = tt(d)
    x = np.zeros(len(t))
    for m in notes:
        for k, a in ((1, 1), (2, 0.45 * bright), (3, 0.22 * bright), (4, 0.1 * bright)):
            det = 1 + (rng.random() - 0.5) * 0.004
            x += a * np.sin(2 * np.pi * hz(m) * k * det * t)
    return x * np.minimum(1, t * 300) * np.exp(-t * 6) * 0.12


def pad(notes, d):
    t = tt(d)
    x = np.zeros(len(t))
    for m in notes:
        for det in (0.997, 1.0, 1.003):
            x += np.sin(2 * np.pi * hz(m) * det * t + rng.random() * 6)
    env = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3)
    return band(x, 200, 2500) * env * 0.03


def bell(f, d=2.5, vel=1.0):
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dk) for r, a, dk in ((1, 1, 2.2), (2.76, 0.5, 4), (5.4, 0.25, 7), (8.9, 0.1, 11)))
    return x * np.minimum(1, t * 800) * vel * 0.3


# ---------------------------------------------------------------- sound effects
def impact():
    t = tt(1.2)
    f = 38 + 70 * np.exp(-t * 10)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    crack = band(rng.standard_normal(len(t)), 300, 8000) * np.exp(-t * 18) * 0.5
    return sub + crack


def whoosh(d=0.4, up=True):
    t = tt(d)
    n = rng.standard_normal(len(t))
    lo, hi = band(n, 300, 1200), band(n, 2500, 9000)
    k = t / d if up else 1 - t / d
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * env * 0.55


def pop(f0=700):
    t = tt(0.09)
    f = f0 * (1 + 0.6 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * 0.5


def tick():
    t = tt(0.025)
    return band(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 300) * 0.6


def sparkle(t0, n=7):
    for i in range(n):
        add(bell(hz(rng.choice([93, 95, 97, 98, 100, 102])), 1.2, 0.5), t0 + i * 0.045 + rng.random() * 0.02, gain=0.35, pan=rng.random() * 1.2 - 0.6)


def riser(d):
    t = tt(d)
    n = band(rng.standard_normal(len(t)), 1500, 9000) * (t / d) ** 2 * 0.35
    f = 200 + 900 * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.12
    return n + s


# ---------------------------------------------------------------- music
# One chord per bar (2 s): D – Bm – G – A, looped.  MIDI (pad/stab, bass root)
PROG = [([62, 66, 69, 74], 38), ([59, 62, 66, 71], 35), ([55, 59, 62, 67], 31), ([57, 61, 64, 69], 33)]
cuts = [sec(c) for c in TL["cuts"]]
breakdown = (sec(TL["percuma"]["items"][-1]) - 0.4, sec(TL["harga"]["head"]))  # short build into the prices
end_hit = sec(TL["cta"]["head"])

side = np.ones(N)  # sidechain envelope (ducks pad/bass under the kick)
music_L = np.zeros(N)
music_R = np.zeros(N)


def madd(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    s = sig[: max(0, N - i)]
    music_L[i : i + len(s)] += s * gain * (1 - max(0, pan))
    music_R[i : i + len(s)] += s * gain * (1 + min(0, pan))


beats = int(DUR / BEAT)
for b in range(beats):
    t0 = b * BEAT
    bar = int(t0 // (4 * BEAT))
    notes, root = PROG[bar % 4]
    in_break = breakdown[0] <= t0 < breakdown[1]
    after_end = t0 >= DUR - 2 * BEAT  # groove carries through the final hold
    if after_end:
        continue
    if in_break:
        madd(kick(0.8), t0, 0.75)  # steady pulse keeps the build moving (no bass/clap)
        madd(stab(notes, 0.2, 0.5), t0 + BEAT / 2, 0.8, pan=-0.2)
    if not in_break:
        madd(kick(), t0, 0.9)
        i = int(t0 * SR)
        d = np.ones(int(0.3 * SR))
        d -= 0.65 * np.exp(-np.arange(len(d)) / SR * 9)
        side[i : i + len(d)] = np.minimum(side[i : i + len(d)], d[: N - i])
        if b % 2 == 1:
            madd(clap(), t0, 0.7, pan=0.1)
    for h in range(2):
        madd(hat(open_=(h == 1 and b % 4 == 3)), t0 + h * BEAT / 2, 0.5, pan=-0.3)
        if in_break:  # snare roll that speeds up into the price drop
            k = (t0 - breakdown[0]) / (breakdown[1] - breakdown[0])
            for r in range(1 + int(k * 4)):
                madd(clap(), t0 + h * BEAT / 2 + r * BEAT / (2 * (1 + int(k * 4))), 0.25 + 0.4 * k)
    # bass on the off-beats (pumping)
    if not in_break:
        madd(bass(root, BEAT / 2 * 0.9), t0 + BEAT / 2, 1.0)
    # stabs: syncopated pattern per bar
    pos = b % 4
    if pos in (0, 2):
        madd(stab(notes, 0.35, 1.0 if not in_break else 0.4), t0 + (0 if pos == 0 else BEAT * 0.75), 1.0, pan=0.2)
    if pos == 0:
        madd(pad(notes, 4 * BEAT), t0, 1.0)

# sidechain on everything except drums is approximated by ducking the whole bed lightly
music_L *= 0.55 + 0.45 * side
music_R *= 0.55 + 0.45 * side
L += music_L
R += music_R

# "Tempah": big chord + bell; last bar: final chord that rings out
add(stab([50, 62, 66, 69, 74, 78], 2.5, 1.2), end_hit, 1.6)
add(bell(hz(86), 3.0, 1.0), end_hit + 0.02, 0.5)
add(stab([50, 62, 66, 69, 74, 78], 2.0, 1.0), DUR - 2 * BEAT, 1.3)
add(bell(hz(93), 2.0, 0.8), DUR - 2 * BEAT + 0.02, 0.4)
sparkle(DUR - 2 * BEAT, 6)

# ---------------------------------------------------------------- SFX on cues
H, M, P, F, G, CT = (TL[k] for k in ("hook", "menu", "pakej", "percuma", "harga", "cta"))
add(impact(), sec(H["question"]), 0.8)  # "BAJET KAHWIN KETAT?" on frame 0
add(pop(420), sec(H["question"] + 9), 0.35)  # KETAT? thump
add(riser(sec(H["price"]) - 0.35), 0.3, 0.9)  # tension into the answer
add(impact(), sec(H["price"]), 0.95)  # the answer: price crashes in
add(whoosh(0.45, up=False), sec(H["price"]) - 0.1, 0.7)
sparkle(sec(H["price"]) + 0.05, 10)
for k in ("kenduri", "kahwin", "lengkap"):  # headline lands word by word
    add(kick(0.9), sec(H[k]), 0.45)
    add(pop(520), sec(H[k]), 0.25)
for i in range(6):  # checklist chips + ticks
    t0 = sec(H["chips"] + i * H["chipStep"])
    add(whoosh(0.18), t0 - 0.08, 0.25, pan=-0.5 if i % 2 == 0 else 0.5)
    add(pop(880 + 60 * i), t0 + 0.12, 0.3, pan=-0.4 if i % 2 == 0 else 0.4)
for k in (10, 24, 38):  # price thumps with "dua belas ribu / tiga ratus / ringgit"
    add(kick(0.7), sec(H["dari"] + k), 0.3)
add(impact(), sec(H["je"]), 0.55)
sparkle(sec(H["je"]) + 0.03, 8)

for cut in TL["cuts"][1:-1]:
    add(whoosh(0.32), sec(cut) - 0.22, 0.5)

add(pop(980), sec(M["nine"]), 0.4)
for i in range(9):
    add(pop(620 + 40 * (i % 4)), sec(M["items"] + i * M["step"]), 0.3)
add(impact(), sec(M["extras"]), 0.35)

for f in P["items"]:
    add(pop(760), sec(f), 0.4)
add(impact(), sec(P["done"]), 0.45)
add(bell(hz(90), 1.6), sec(P["done"]), 0.35)

add(impact(), sec(F["head"]), 0.6)
sparkle(sec(F["head"]) + 0.05, 9)
for f in F["items"]:
    add(pop(840), sec(f), 0.35)
add(riser(breakdown[1] - breakdown[0]), breakdown[0], 1.4)

add(impact(), sec(G["head"]), 0.65)
for c in G["cards"]:
    add(whoosh(0.28, up=False), sec(c) - 0.1, 0.4)
    for f in np.arange(c + 4, c + 4 + G["count"], 2):
        add(tick(), sec(f), 0.28)
    add(bell(hz(91), 1.4), sec(c + 4 + G["count"]), 0.35)

add(impact(), sec(CT["head"]), 0.7)
add(impact(), sec(CT["sekarang"]), 0.5)
add(pop(900), sec(CT["phones"]), 0.4)
sparkle(sec(CT["brand"]), 6)

# ---------------------------------------------------------------- master
out = np.stack([L, R], axis=1)[: int(SR * DUR)]
out = band(out[:, 0], 30, None), band(out[:, 1], 30, None)
out = np.stack(out, axis=1)
fo = int(0.6 * SR)
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
out = np.tanh(out / np.max(np.abs(out)) * 1.6) / np.tanh(1.6)  # gentle glue / saturation
out *= 10 ** (-1 / 20)

dst = os.path.join(ROOT, "public", "rose", "audio")
path = os.path.join(dst, "rose-gempak.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype("<i2").tobytes())
print("wrote", os.path.normpath(path), f"rms={20*np.log10(np.sqrt(np.mean(out**2))):.1f} dBFS")
