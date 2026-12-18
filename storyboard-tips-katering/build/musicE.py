# Versi E music: light, bouncy explainer bed (Karplus-Strong ukulele strums,
# glockenspiel melody, soft kick / snap), 102 BPM, I-V-vi-IV in C. Writes musicE.wav.
import sys
import numpy as np
import scipy.io.wavfile as wf
import scipy.signal as ss

SR = 48000
BPM = 102
BEAT = 60 / BPM
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 60.0
OUT = sys.argv[1] if len(sys.argv) > 1 else "musicE.wav"
rng = np.random.default_rng(11)
N = int(DUR * SR) + SR * 3
L = np.zeros(N)
R = np.zeros(N)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def ks(freq, dur, bright=0.5, decay=0.996):
    n = int(dur * SR)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p)
    buf = ss.lfilter([1 - bright], [1, -bright], buf)  # soften the pluck
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    j = min(N, i + len(sig))
    if i >= N:
        return
    L[i:j] += sig[: j - i] * gain * (1 - pan) / 2 * 2 ** 0.5
    R[i:j] += sig[: j - i] * gain * (1 + pan) / 2 * 2 ** 0.5


def glock(freq, dur=1.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 4.5)
    s = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 9)
         + 0.15 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t * 18))
    return s * env


def kick():
    t = np.arange(int(0.3 * SR)) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)


def snap():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    b, a = ss.butter(2, [1500 / (SR / 2), 6000 / (SR / 2)], "band")
    return ss.lfilter(b, a, x) * np.exp(-t * 55)


def shaker():
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    b, a = ss.butter(2, 6000 / (SR / 2), "high")
    return ss.lfilter(b, a, x) * np.sin(np.pi * t / t[-1]) ** 2


# chords (ukulele voicings, MIDI): C, G, Am, F
CH = [[60, 64, 67, 72], [59, 62, 67, 71], [57, 60, 64, 69], [57, 60, 65, 69]]
BASS = [48, 43, 45, 41]
# glock melody per bar (beat offset, midi)
MEL = [
    [(0, 76), (1, 79), (2, 84), (3, 79)],
    [(0, 74), (1.5, 79), (2.5, 83), (3, 79)],
    [(0, 76), (1, 72), (2, 76), (3, 81)],
    [(0, 77), (1, 76), (2, 74), (3.5, 72)],
]
STRUM = [0, 1, 1.5, 2.5, 3, 3.5]  # island strum pattern (beats)
cache = {}
bars = int(DUR / (4 * BEAT)) + 1
for b in range(bars):
    t0 = b * 4 * BEAT
    c = b % 4
    for k, sb in enumerate(STRUM):
        down = k % 2 == 0
        notes = CH[c] if down else CH[c][::-1]
        g = 0.55 if sb in (0, 2.5) else 0.38
        for n_i, m in enumerate(notes):
            key = (m, 0.45 if down else 0.6)
            if key not in cache:
                cache[key] = ks(hz(m), 1.4, key[1], 0.9965)
            add(cache[key], t0 + sb * BEAT + n_i * 0.012, g * 0.32, -0.25)
    # soft bass pluck
    kb = ("b", BASS[c])
    if kb not in cache:
        cache[kb] = ks(hz(BASS[c]), 1.8, 0.75, 0.998)
    add(cache[kb], t0, 0.55, 0.0)
    add(cache[kb], t0 + 2.5 * BEAT, 0.4, 0.0)
    if b >= 1:  # glock enters after the hook bar
        for ob, m in MEL[c] if b % 8 < 4 else MEL[(c + 2) % 4]:
            add(glock(hz(m)), t0 + ob * BEAT, 0.16, 0.35)
    for q in range(4):
        add(kick(), t0 + q * BEAT, 0.35 if q % 2 == 0 else 0.22, 0)
        if q in (1, 3):
            add(snap(), t0 + q * BEAT, 0.45, 0.15)
    for e in range(8):
        add(shaker(), t0 + e * BEAT / 2, 0.10 if e % 2 else 0.06, 0.4)

y = np.stack([L, R], 1)[: int(DUR * SR)]
fade = int(1.4 * SR)
y[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
# gentle glue: soft-clip + normalise
y = np.tanh(y * 1.2)
y /= np.abs(y).max() * 1.12
wf.write(OUT, SR, (y * 32767).astype(np.int16))
print("wrote", OUT, DUR)
