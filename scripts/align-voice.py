"""Align the host voice-over to the known script (no transcription service needed).

We know the exact words, so we only need *when* they are spoken:
  1. find pauses in the audio (short-time energy),
  2. match the script's sentence breaks to pauses (monotonic DP on expected position),
  3. inside a sentence, snap phrase breaks to nearby pauses, then spread words by syllables.
With no audio file yet, a timing estimate is written instead (estimated: true).

Usage: python3 scripts/align-voice.py [300 500 1000]
Reads  remotion/src/rose/hostScript.json, remotion/public/rose/voice/rose-host-<pax>.mp3
Writes remotion/src/rose/voice/rose-host-<pax>.json
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "remotion")
SCRIPT = json.load(open(os.path.join(ROOT, "src", "rose", "hostScript.json"), encoding="utf-8"))
SR = 16000
HOP = 0.01  # 10 ms analysis frames


def syllables(word):
    w = re.sub(r"[^A-Za-z]", "", word)
    if not w:
        return 0
    if w.isupper() and len(w) <= 3:  # spelled abbreviations: PA, DJ
        return 2 * len(w)
    return max(1, len(re.findall(r"[aeiouAEIOU]+", w)))


def phrase_list(pax):
    out = []
    for sec in SCRIPT["variants"][pax]:
        for p in sec["phrases"]:
            out.append({"section": sec["id"], "say": p["say"], "show": p.get("show", p["say"])})
    for p in out:
        p["syl"] = sum(syllables(w) for w in p["say"].split())
        p["sentence_end"] = bool(re.search(r"[.!?:]$", p["say"]))
    return out


def load_audio(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0


def find_gaps(x):
    hop = int(HOP * SR)
    n = len(x) // hop
    e = np.array([np.sqrt(np.mean(x[i * hop : (i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(e)
    floor = np.percentile(db, 10)
    peak = np.percentile(db, 95)
    thr = floor + 0.32 * (peak - floor)
    voiced = db > thr
    idx = np.where(voiced)[0]
    start, end = idx[0] * HOP, (idx[-1] + 1) * HOP
    gaps, run = [], None
    for i in range(idx[0], idx[-1] + 1):
        if not voiced[i]:
            run = i if run is None else run
        elif run is not None:
            if (i - run) * HOP >= 0.09:
                gaps.append((run * HOP, i * HOP))
            run = None
    return start, end, gaps


def assign_breaks(expected, gaps, span):
    """Monotonic DP: break k -> gap j, preferring long gaps near the expected time."""
    B, G = len(expected), len(gaps)
    if G < B:
        return [None] * B
    INF = 1e18
    cost = np.full((B, G), INF)
    back = np.zeros((B, G), dtype=int)

    def c(k, j):
        mid = (gaps[j][0] + gaps[j][1]) / 2
        return ((mid - expected[k]) / (0.08 * span)) ** 2 - 6.0 * (gaps[j][1] - gaps[j][0])

    for j in range(G):
        cost[0, j] = c(0, j)
    for k in range(1, B):
        best, arg = INF, 0
        for j in range(G):
            if j >= 1 and cost[k - 1, j - 1] < best:
                best, arg = cost[k - 1, j - 1], j - 1
            if best < INF:
                cost[k, j] = best + c(k, j)
                back[k, j] = arg
    j = int(np.argmin(cost[B - 1]))
    out = [0] * B
    for k in range(B - 1, -1, -1):
        out[k] = j
        j = back[k, j]
    return [gaps[j] for j in out]


def spread(phrases, t0, t1):
    tot = sum(p["syl"] for p in phrases) or 1
    t = t0
    for p in phrases:
        d = (t1 - t0) * p["syl"] / tot
        p["start"], p["end"] = t, t + d
        t += d


def words_for(p):
    ws = p["say"].split()
    syl = [max(1, syllables(w)) for w in ws]
    tot = sum(syl)
    t, out = p["start"], []
    for w, s in zip(ws, syl):
        d = (p["end"] - p["start"]) * s / tot
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def align(pax):
    phrases = phrase_list(pax)
    sentences, cur = [], []
    for p in phrases:
        cur.append(p)
        if p["sentence_end"]:
            sentences.append(cur)
            cur = []
    if cur:
        sentences.append(cur)

    audio = os.path.join(ROOT, "public", "rose", "voice", f"rose-host-{pax}.mp3")
    estimated = not os.path.exists(audio)
    if estimated:
        rate, t = 6.6, 0.5  # syllables / s (typical brisk Malay ad read)
        for s in sentences:
            for p in s:
                d = p["syl"] / rate
                p["start"], p["end"] = t, t + d
                t += d + (0.12 if not p["sentence_end"] else 0)
            t += 0.32
        duration = t + 0.6
    else:
        x = load_audio(audio)
        duration = len(x) / SR
        start, end, gaps = find_gaps(x)
        sylls = [sum(p["syl"] for p in s) for s in sentences]
        total = sum(sylls)
        span = end - start
        expected, acc = [], 0
        for s in sylls[:-1]:
            acc += s
            expected.append(start + span * acc / total)
        chosen = assign_breaks(expected, gaps, span)
        bounds = [start]
        for g, e in zip(chosen, expected):
            bounds += [g[0], g[1]] if g else [e, e]
        bounds.append(end)
        for i, s in enumerate(sentences):
            s0, s1 = bounds[2 * i], bounds[2 * i + 1]
            spread(s, s0, s1)
            inner = [g for g in gaps if s0 + 0.05 < g[0] and g[1] < s1 - 0.05]
            for k in range(len(s) - 1):  # snap comma-level breaks to real pauses
                b = s[k]["end"]
                near = [g for g in inner if abs((g[0] + g[1]) / 2 - b) < 0.45]
                if near:
                    g = min(near, key=lambda g: abs((g[0] + g[1]) / 2 - b))
                    s[k]["end"], s[k + 1]["start"] = g[0], g[1]
                    spread(s[k + 1 :], g[1], s1)

    sections = {}
    for p in phrases:
        sections.setdefault(p["section"], round(p["start"], 3))
    out = {
        "pax": pax,
        "audio": f"rose/voice/rose-host-{pax}.mp3" if not estimated else None,
        "estimated": estimated,
        "duration": round(duration, 3),
        "speechEnd": round(phrases[-1]["end"], 3),
        "sections": sections,
        "phrases": [
            {"section": p["section"], "say": p["say"], "show": p["show"], "start": round(p["start"], 3), "end": round(p["end"], 3), "words": words_for(p)}
            for p in phrases
        ],
    }
    dst = os.path.join(ROOT, "src", "rose", "voice")
    os.makedirs(dst, exist_ok=True)
    path = os.path.join(dst, f"rose-host-{pax}.json")
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{pax}: {'ESTIMATE' if estimated else 'aligned'} duration={duration:.2f}s sections={sections}")


for pax in sys.argv[1:] or ["300", "500", "1000"]:
    align(pax)
