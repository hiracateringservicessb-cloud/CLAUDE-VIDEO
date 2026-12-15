"""Slow the gempak voice back to its natural speed and give every section room to breathe.

The approved take (rose-gempak-voice.mp3) was sped up 1.15x. This script:
  1. time-stretches it back to 1.0x with Rubber Band (no re-recording, no ElevenLabs credits),
  2. inserts short silences at the section boundaries (after "je!", "sup!", "termasuk!",
     "pramusaji!", "pax.") at the quietest point just before the next phrase starts,
  3. adds a short lead-in so the opening reveal plays before the first word,
  4. writes the paced voice + the shifted word timings for scripts/gempak-timeline.py.

Usage: python3 scripts/gempak-voice-pace.py
  -> remotion/public/rose/voice/rose-gempak-voice-paced.mp3
  -> remotion/src/rose/gempak/voice-words-paced.json
"""
import json
import os
import subprocess
import tempfile
import wave

import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..", "remotion")
SRC = os.path.join(ROOT, "public", "rose", "voice", "rose-gempak-voice.mp3")
DST = os.path.join(ROOT, "public", "rose", "voice", "rose-gempak-voice-paced.mp3")
WORDS = os.path.join(ROOT, "src", "rose", "gempak", "voice-words.json")
OUT_WORDS = os.path.join(ROOT, "src", "rose", "gempak", "voice-words-paced.json")

V = json.load(open(WORDS, encoding="utf-8"))
SR = 44100
LEAD = 1.3  # s before the first word: the question hook ("BAJET KAHWIN KETAT?") holds here
# (search window in raw-take seconds, pause to insert in seconds). The pause goes at the last
# near-silent point of the window, i.e. after the breath and right before the next phrase.
GAPS = [((4.35, 4.95), 0.6), ((8.95, 9.45), 0.5), ((15.55, 16.15), 0.6), ((20.55, 21.3), 0.7), ((23.55, 24.1), 0.5)]

with tempfile.TemporaryDirectory() as tmp:
    raw = os.path.join(tmp, "raw.wav")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", SRC, "-af",
         f"rubberband=tempo={1 / V['tempo']:.7f}:pitchq=quality:transients=crisp:detector=compound:window=short",
         "-ar", str(SR), "-ac", "1", raw],
        check=True,
    )
    with wave.open(raw) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768

hop = SR // 100
env = np.array([np.sqrt(np.mean(x[i : i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
db = 20 * np.log10(env + 1e-9)

cuts = []
for (a, b), pause in GAPS:
    seg = db[int(a * 100) : int(b * 100)]
    quiet = np.where(seg < -55)[0]
    k = quiet[-1] if len(quiet) else int(np.argmin(seg))
    cuts.append(((int(a * 100) + k) / 100, pause))

# assemble: lead + pieces with silences between them (5 ms fades at every join)
fade = int(0.005 * SR)
pieces = [np.zeros(int(LEAD * SR))]
prev = 0
for t, pause in cuts:
    p = x[int(prev * SR) : int(t * SR)].copy()
    p[:fade] *= np.linspace(0, 1, fade) if prev else 1
    p[-fade:] *= np.linspace(1, 0, fade)
    pieces += [p, np.zeros(int(pause * SR))]
    prev = t
last = x[int(prev * SR) :].copy()
last[:fade] *= np.linspace(0, 1, fade)
pieces.append(last)
y = np.concatenate(pieces)


def shift(t):
    # ElevenLabs word starts run up to ~0.1 s early, so a word just before a cut belongs after it
    return LEAD + t + sum(p for c, p in cuts if t >= c - 0.12)


with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, "paced.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "192k", DST], check=True)

out = {
    "note": "Word starts (s) in rose-gempak-voice-paced.mp3: natural speed (1.0x) with pauses between sections. Built by scripts/gempak-voice-pace.py.",
    "tempo": 1.0,
    "end": round(shift(V["end"]), 3),
    "pauses": [[round(shift(c) - p, 3), p] for c, p in cuts],
    "words": [[w, round(shift(t), 3)] for w, t in V["words"]],
}
txt = json.dumps({k: v for k, v in out.items() if k != "words"}, ensure_ascii=False)[:-1]
txt += ',\n "words": [\n  ' + ",\n  ".join(json.dumps(w, ensure_ascii=False) for w in out["words"]) + "\n ]\n}\n"
open(OUT_WORDS, "w", encoding="utf-8").write(txt)
print(f"wrote {os.path.normpath(DST)}  {len(y) / SR:.2f} s, cuts at {[c for c, _ in cuts]}")
