"""Build remotion/src/rose/gempak/timeline.json from the voice word timings.

Every slam / pop / card in the gempak video (and every sound effect) lands on the word
that is being said. Usage: python3 scripts/gempak-timeline.py
"""
import json
import math
import os

ROOT = os.path.join(os.path.dirname(__file__), "..", "remotion", "src", "rose", "gempak")
# paced take (natural speed + pauses between sections), see scripts/gempak-voice-pace.py
V = json.load(open(os.path.join(ROOT, "voice-words-paced.json"), encoding="utf-8"))
FPS = 30
words = V["words"]


def fr(t):
    return round(t / V["tempo"] * FPS)


def at(word, n=1):
    """Frame of the n-th occurrence of a word (prefix match, case-insensitive)."""
    k = 0
    for w, t in words:
        if w.lower().startswith(word.lower()):
            k += 1
            if k == n:
                return fr(t)
    raise KeyError(word)


speech_end = fr(V["end"])
cut = lambda f: f - 7  # cut inside the pause, just before the first word of a section
tl = {
    "fps": FPS,
    "bpm": 100,
    "voice": "rose/voice/rose-gempak-voice-paced.mp3",
    "speechEnd": speech_end,
    "frames": speech_end + 105,  # 3.5 s hold on the full price + phone screen
    "hook": {"kenduri": at("kenduri"), "kahwin": at("kahwin"), "lengkap": at("lengkap"), "dari": at("dari"), "question": 0, "price": at("kenduri") - 10, "chips": at("lengkap") + 3, "chipStep": 6, "je": at("je")},
    "menu": {"head": at("menu"), "nine": at("sembilan"), "items": at("sembilan") + 6, "step": 7, "extras": at("sambal") + 14},
    "pakej": {"items": [at("pelamin"), at("baju"), at("andaman"), at("fotografi"), at("dj"), at("khemah")], "done": at("semua")},
    "percuma": {"head": at("percuma"), "items": [at("food"), at("air"), at("dua", 2), at("pramusaji")]},
    "harga": {"head": cut(at("tiga", 2)), "cards": [at("tiga", 2), at("lima"), at("seribu")], "count": 20},
    "cta": {"head": at("tempah"), "sekarang": at("sekarang"), "phones": at("sekarang") + 10, "brand": at("sekarang") + 24},
}
tl["cuts"] = [0, cut(tl["menu"]["head"]), cut(tl["pakej"]["items"][0]), cut(tl["percuma"]["head"]), tl["harga"]["head"], tl["frames"]]
json.dump(tl, open(os.path.join(ROOT, "timeline.json"), "w"), indent=2)
print(json.dumps(tl))
