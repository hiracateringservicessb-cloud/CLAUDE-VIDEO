# Versi E mix: Kak Sam's voice + music bed (ducked) + whiteboard SFX
# (marker scribble for every pen stroke, pops for photos, whoosh on board change).
# usage: python3 mixE.py <editE dir> <video in> <out.mp4>
import json, os, subprocess, sys
import numpy as np
import scipy.io.wavfile as wf
import scipy.signal as ss

E, VID, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, "../../remotion/src/tipsKateringEData.json")))
SR = 48000
T = DATA["total"]
N = int(T * SR)
rng = np.random.default_rng(5)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


voice = load(os.path.join(E, "voiceE.wav"))
music = load(os.path.join(E, "musicE.wav"))
sfx = np.zeros((N, 2))


def put(sig, t, g, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    s = sig[: j - i]
    if s.ndim == 1:
        s = np.stack([s * (1 - pan), s * (1 + pan)], 1)
    sfx[i:j] += s * g


def marker(d):
    n = max(1, int(d * SR))
    x = rng.standard_normal(n)
    b, a = ss.butter(2, [2200 / (SR / 2), 7500 / (SR / 2)], "band")
    x = ss.lfilter(b, a, x)
    t = np.arange(n) / SR
    env = np.zeros(n)
    i = 0
    while i < n:
        Lb = int(rng.uniform(0.06, 0.16) * SR)
        g = int(rng.uniform(0.015, 0.04) * SR)
        m = min(Lb, n - i)
        env[i:i + m] = np.sin(np.linspace(0, np.pi, m)) ** 0.7 * rng.uniform(0.55, 1.0)
        i += Lb + g
    y = x * env * (1 + 0.35 * np.sin(2 * np.pi * 11 * t))
    return y / (np.abs(y).max() + 1e-9)


def wav(name):
    sr, y = wf.read(os.path.join(HERE, name))
    y = y.astype(np.float32)
    y /= np.abs(y).max() + 1e-9
    if sr != SR:
        y = ss.resample(y, int(len(y) * SR / sr))
    return y


POP, WHOOSH, DING, SPARK = wav("pop.wav"), wav("whoosh.wav"), wav("ding.wav"), wav("sparkle.wav")

for e in DATA["els"]:
    if e["k"] in ("text", "path"):
        d = e["t1"] - e["t0"]
        size = e.get("size") or 60
        g = 0.05 if e["k"] == "path" else 0.035 + 0.02 * min(1, size / 150)
        put(marker(d), e["t0"], g, 0.2)
    elif e["k"] in ("photo", "note", "logo"):
        if e["t0"] > 0.05:
            put(POP, e["t0"], 0.22)
    elif e["k"] == "pill":
        put(POP, e["t0"], 0.3)
        put(SPARK, e["t0"] + 0.05, 0.12)
for s, _ in DATA["scenes"][1:]:
    put(WHOOSH, s - 0.2, 0.16)
# ding on the key numbers: "1,000 TETAMU", "= 1,200 PAX", recap tick
for e in DATA["els"]:
    if e["k"] == "text" and e["s"] in ("1,000 TETAMU DATANG!", "= 1,200 PAX", "= 1,500"):
        put(DING, e["t1"] - 0.05, 0.18)
    if e["k"] == "path" and e["sc"] == 4 and e["t0"] > DATA["scenes"][4][0] + 2.5 and e["color"] == "#25a244":
        put(DING, e["t0"], 0.18)

V = np.zeros((N, 2))
V[: min(N, len(voice))] = voice[:N]
M = np.zeros((N, 2))
M[: min(N, len(music))] = music[:N]
# duck music under voice (envelope follower)
env = np.abs(V).max(1)
win = int(0.25 * SR)
env = np.convolve(env, np.ones(win) / win, "same")
duck = 1.0 / (1 + 9 * np.clip(env / 0.05, 0, 1))  # ~ -10 dB under speech
duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same")
mus_gain = 10 ** (-17 / 20)
end = int(DATA.get("voice_end", T) * SR)
lift = np.ones(N)
lift[end:] = np.linspace(1, 2.2, N - end)  # music up on the end card
mix = V + M * (mus_gain * duck * lift)[:, None] + sfx
tmp = os.path.join(E, "mixE_pre.wav")
wf.write(tmp, SR, mix.astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", str(SR),
                os.path.join(E, "mixE.wav")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VID, "-i", os.path.join(E, "mixE.wav"), "-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart", OUT], check=True)
print("wrote", OUT)
