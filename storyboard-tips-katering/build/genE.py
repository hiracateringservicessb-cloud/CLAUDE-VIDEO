# Versi E: whiteboard-style timeline generator.
# Writes remotion/src/tipsKateringEData.json (every pen stroke, written word,
# photo and note, timed to Kak Sam's words from editE/planE.json).
import json, math, os, random

random.seed(7)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../remotion/src/tipsKateringEData.json")

INK, RED, BLUE, GREEN, ORANGE = "#1c1c1c", "#e0342f", "#1f6fd6", "#25a244", "#f08a00"
YEL = "#ffe04a"

# word timings of the edited voice track (written by cutE.py)
PLAN = {p["id"]: p for p in json.load(open(os.path.join(HERE, "planE.json")))}


def ts(seg):  # segment start
    return PLAN[seg]["start"]


def te(seg):  # end of the spoken part of a segment
    p = PLAN[seg]
    return p["start"] + p["t1"] - p["t0"]


def tw(seg, word, n=0):  # start of the n-th occurrence of a word
    hits = [t for t, w in PLAN[seg]["words"] if w.lower().strip(",.?!").startswith(word.lower())]
    return hits[n]


VOICE_END = te("k2")
TOTAL = round(VOICE_END + 2.9, 2)
SC = [[0, ts("i1")], [ts("i1"), ts("q")], [ts("q"), tw("s1a", "adalah") - 0.02],
      [tw("s1a", "adalah") - 0.02, ts("k1") + 0.35], [ts("k1") + 0.35, VOICE_END + 0.55], [VOICE_END + 0.55, TOTAL]]
ZOOMS = []  # [t0, t1, cx, cy, k]: board punch-ins (unused now: they pushed content off the frame)


def zoom(t0, t1, cx, cy, k=1.08):
    ZOOMS.append([round(t0, 3), round(t1, 3), cx, cy, k])


els = []


def j(a=3.0):
    return random.uniform(-a, a)


def P(pts):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def text(sc, t0, t1, s, x, y, size, color=INK, font="brush", align="center", until=None, rot=0, maxw=960, pop=0):
    els.append(dict(k="text", sc=sc, t0=t0, t1=t1, s=s, x=x, y=y, size=size, color=color,
                    font=font, align=align, until=until, rot=rot, maxw=maxw, pop=pop))


def path(sc, t0, t1, d, color=INK, w=7, until=None):
    els.append(dict(k="path", sc=sc, t0=t0, t1=t1, d=d, color=color, w=w, until=until))


def box(sc, t0, t1, x, y, w, h, color=INK, wd=7, until=None):
    pts = [(x + j(), y + j()), (x + w + j(), y + j()), (x + w + j(), y + h + j()),
           (x + j(), y + h + j()), (x + j(2), y + j(2) - 2), (x + 26, y + j(2))]
    path(sc, t0, t1, P(pts), color, wd, until)


def line(sc, t0, t1, x1, y1, x2, y2, color=INK, wd=7, until=None):
    mx, my = (x1 + x2) / 2 + j(6), (y1 + y2) / 2 + j(6)
    path(sc, t0, t1, f"M{x1:.1f},{y1:.1f} Q{mx:.1f},{my:.1f} {x2:.1f},{y2:.1f}", color, wd, until)


def arrow(sc, t0, t1, x1, y1, x2, y2, color=INK, wd=8, until=None):
    a = math.atan2(y2 - y1, x2 - x1)
    h = 38
    l = (x2 + h * math.cos(a + 2.6), y2 + h * math.sin(a + 2.6))
    r = (x2 + h * math.cos(a - 2.6), y2 + h * math.sin(a - 2.6))
    d = (f"M{x1:.1f},{y1:.1f} Q{(x1+x2)/2+j(15):.1f},{(y1+y2)/2+j(15):.1f} {x2:.1f},{y2:.1f} "
         f"L{l[0]:.1f},{l[1]:.1f} M{x2:.1f},{y2:.1f} L{r[0]:.1f},{r[1]:.1f}")
    path(sc, t0, t1, d, color, wd, until)


def wavy(sc, t0, t1, x1, x2, y, color=RED, wd=8, amp=9, until=None):
    n = int((x2 - x1) / 40)
    pts = [(x1 + (x2 - x1) * i / n, y + (amp if i % 2 else -amp) * 0.6 + j(2)) for i in range(n + 1)]
    d = "M" + f"{pts[0][0]:.1f},{pts[0][1]:.1f}" + "".join(
        f" Q{(pts[i-1][0]+pts[i][0])/2:.1f},{pts[i][1] + (amp if i%2 else -amp):.1f} {pts[i][0]:.1f},{pts[i][1]:.1f}"
        for i in range(1, n + 1))
    path(sc, t0, t1, d, color, wd, until)


def ellipse(sc, t0, t1, cx, cy, rx, ry, color=RED, wd=8, until=None):
    pts = []
    for i in range(0, 49):
        a = -2.2 + i / 48 * (2 * math.pi + 0.5)
        k = 1 + 0.03 * math.sin(i * 0.7)
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    path(sc, t0, t1, P(pts), color, wd, until)


def tick(sc, t0, t1, x, y, s=1.0, color=GREEN, wd=9, until=None):
    path(sc, t0, t1, P([(x, y), (x + 14 * s, y + 18 * s), (x + 44 * s, y - 26 * s)]), color, wd, until)


def cross(sc, t0, t1, cx, cy, r, color=RED, wd=10, until=None):
    path(sc, t0, t1, f"M{cx-r},{cy-r} L{cx+r},{cy+r} M{cx+r},{cy-r} L{cx-r},{cy+r}", color, wd, until)


def person(sc, t0, t1, cx, top, s=1.0, color=INK, wd=6, until=None):
    r = 26 * s
    hy = top + r
    d = (f"M{cx+r:.1f},{hy:.1f} A{r:.1f},{r:.1f} 0 1 0 {cx-r:.1f},{hy:.1f} A{r:.1f},{r:.1f} 0 1 0 {cx+r:.1f},{hy:.1f} "
         f"M{cx-52*s:.1f},{top+150*s:.1f} Q{cx-50*s:.1f},{top+62*s:.1f} {cx:.1f},{top+62*s:.1f} "
         f"Q{cx+50*s:.1f},{top+62*s:.1f} {cx+52*s:.1f},{top+150*s:.1f}")
    path(sc, t0, t1, d, color, wd, until)


def heart(sc, t0, t1, cx, cy, s=1.0, color=RED, wd=8, until=None):
    d = (f"M{cx:.1f},{cy+40*s:.1f} C{cx-70*s:.1f},{cy-5*s:.1f} {cx-40*s:.1f},{cy-55*s:.1f} {cx:.1f},{cy-22*s:.1f} "
         f"C{cx+40*s:.1f},{cy-55*s:.1f} {cx+70*s:.1f},{cy-5*s:.1f} {cx:.1f},{cy+40*s:.1f}")
    path(sc, t0, t1, d, color, wd, until)


def ring(sc, t0, t1, cx, cy, r=24, color=INK, wd=5, until=None):
    d = (f"M{cx+r:.1f},{cy:.1f} A{r},{r} 0 1 0 {cx-r:.1f},{cy:.1f} A{r},{r} 0 1 0 {cx+r:.1f},{cy:.1f} "
         f"M{cx-9:.1f},{cy-r-2:.1f} L{cx:.1f},{cy-r-16:.1f} L{cx+9:.1f},{cy-r-2:.1f}")
    path(sc, t0, t1, d, color, wd, until)


def burst(sc, t0, t1, cx, cy, rx, ry, n=10, color=ORANGE, until=None):
    dt = (t1 - t0) / n
    for i in range(n):
        a = i / n * 2 * math.pi + 0.3
        x1, y1 = cx + rx * math.cos(a), cy + ry * math.sin(a)
        x2, y2 = cx + (rx + 55) * math.cos(a), cy + (ry + 40) * math.sin(a)
        line(sc, t0 + i * dt, t0 + (i + 1) * dt, x1, y1, x2, y2, color, 7, until)


def photo(sc, t0, x, y, w, h, rot=0.0, until=None):
    els.append(dict(k="photo", sc=sc, t0=t0, x=x, y=y, w=w, h=h, rot=rot, until=until))


def note(sc, t0, x, y, w, h, rot=0.0, color=YEL, until=None):
    els.append(dict(k="note", sc=sc, t0=t0, x=x, y=y, w=w, h=h, rot=rot, color=color, until=until))


def hl(sc, t0, t1, x, y, w, h, color=YEL, until=None):
    els.append(dict(k="hl", sc=sc, t0=t0, t1=t1, x=x, y=y, w=w, h=h, color=color, until=until))


# ---------------- 0 · HOOK (man: "Habis tu, makanan tak cukup macam mana Kak Sam?")
photo(0, 0.0, 150, 150, 780, 975, -2)
text(0, 0.1, 0.8, "MAKANAN", 540, 1300, 150)
text(0, 0.85, 1.8, "TAK CUKUP?!", 540, 1475, 180, RED, pop=1)
wavy(0, 1.9, 2.3, 150, 930, 1515)

# ---------------- 1 · INTRO: topic promise + who's talking
t = ts("i1")
photo(1, t + 0.05, 180, 300, 720, 900, 1.5)
text(1, t + 0.2, t + 0.95, "CARA KIRA PAX", 540, 205, 128, RED)
text(1, tw("i1", "kak"), tw("i1", "kak") + 0.7, "KAK SAM", 540, 1370, 135)
text(1, tw("i1", "katering"), tw("i1", "katering") + 0.65, "Katering Anda", 470, 1462, 64, BLUE, "kalam")
els.append(dict(k="logo", sc=1, t0=tw("i1", "katering") + 0.7, x=770, y=1375, w=150))
hl(1, tw("i2", "untuk") - 0.05, tw("i2", "untuk") + 0.2, 205, 1510, 670, 82)
text(1, tw("i2", "untuk"), tw("i2", "sana") + 0.2, "untuk bride-to-be", 540, 1572, 66, RED, "kalam")

# ---------------- 2 · QUESTION + real case (research: Kosmo, 8 Jan 2023)
t = ts("q")
photo(2, t + 0.05, 270, 690, 540, 675, -1.5, until=te("q") + 0.15)
box(2, t + 0.15, t + 0.55, 90, 200, 900, 420)
text(2, t + 0.6, t + 1.3, "MACAM MANA NAK", 540, 370, 100)
text(2, tw("q", "kira"), tw("q", "kira") + 0.8, "KIRA JEMPUTAN?", 540, 540, 124, RED, pop=1)
tn = te("q") + 0.05
els.append(dict(k="news", sc=2, t0=tn, x=110, y=720, w=860, h=600, rot=-1.5,
                head="KES SEBENAR", cap="Sumber: Kosmo, 8 Jan 2023"))
text(2, tn + 0.2, tn + 0.85, "Tempah makanan 500 orang,", 540, 960, 66, INK, "kalam", maxw=760)
text(2, tn + 0.95, tn + 1.65, "1,000 TETAMU DATANG!", 540, 1120, 112, RED, maxw=780, pop=1)
wavy(2, tn + 1.65, tn + 1.95, 200, 880, 1150, RED, 6, 7)
text(2, tw("s1a", "tepat") - 0.15, tw("s1a", "tepat") + 0.7, "Kena kira TEPAT!", 540, 1500, 116, BLUE, pop=1)

# ---------------- 3 · STEPS board (persistent step boxes on top)
STEPS = [(40, "STEP 1", "SENARAI", BLUE, SC[3][0] + 0.12), (380, "STEP 2", "DARAB 3", RED, ts("s2a") + 0.08),
         (720, "STEP 3", "TOLAK 20%", GREEN, ts("s3a") + 0.05)]
for x, s1, s2, col, t0 in STEPS:
    box(3, t0, t0 + 0.3, x, 120, 320, 210)
    text(3, t0 + 0.32, t0 + 0.6, s1, x + 160, 200, 58, maxw=280)
    text(3, t0 + 0.62, t0 + 1.02, s2, x + 160, 292, 70, col, maxw=280, pop=1)

# step 1: list everyone
U1 = ts("s2a")
photo(3, SC[3][0] + 0.08, 600, 440, 420, 525, 3, until=U1)
t = SC[3][0] + 1.15
box(3, t, t + 0.4, 55, 440, 500, 800, INK, 7, until=U1)
box(3, t + 0.4, t + 0.52, 225, 416, 160, 50, INK, 6, until=U1)
for k, (t0, s_) in enumerate([(max(t + 0.6, tw("s1a", "jemputan") - 0.1), "Keluarga"), (tw("s1b", "kenalan"), "Kenalan"),
                              (tw("s1b", "kawan"), "Kawan-kawan")]):
    yy = 620 + k * 200
    tick(3, t0, t0 + 0.15, 100, yy - 20, 1.0, GREEN, 9, until=U1)
    text(3, t0 + 0.15, t0 + 0.6, s_, 165, yy, 78, INK, "kalam", "left", until=U1, maxw=370)
    line(3, t0 + 0.6, t0 + 0.7, 90, yy + 40, 520, yy + 40, "#9a9a9a", 3, until=U1)
text(3, tw("s1b", "kawan") + 0.72, tw("s1b", "kawan") + 1.12, "SEMUA!", 810, 1130, 120, RED, until=U1)

# step 2: x3
U2 = ts("s3a")
photo(3, ts("s2a") + 0.1, 560, 1190, 440, 550, 2, until=U2)
text(3, tw("s2b", "500") - 0.05, tw("s2b", "500") + 0.55, "500 PAX", 330, 680, 185, INK, until=U2, maxw=560)
for i in range(3):
    person(3, tw("s2b", "500") + 0.65 + i * 0.25, tw("s2b", "500") + 0.88 + i * 0.25, 135 + i * 150, 1290, 1.1, INK, 7, until=U2)
text(3, tw("s2c", "3") - 0.4, tw("s2c", "3") + 0.15, "× 3", 820, 680, 185, RED, until=U2, pop=1)
text(3, tw("s2c", "3") + 0.2, tw("s2c", "3") + 0.9, "1 jemputan ≈ 3 orang", 540, 805, 62, "#555555", "kalam", until=U2)
t = tw("s2d", "1")
text(3, t - 0.05, t + 0.55, "= 1,500", 540, 1070, 240, BLUE, until=U2, pop=1)
line(3, t + 0.55, t + 0.68, 260, 1110, 820, 1110, BLUE, 9, until=U2)
line(3, t + 0.68, t + 0.8, 290, 1136, 790, 1136, BLUE, 7, until=U2)

# step 3a: some guests won't come
U3a = tw("w1", "tak") - 0.1
photo(3, ts("s3a") + 0.15, 300, 1050, 480, 600, -1.5, until=U3a)
t = ts("s3a") + 1.1
for i in range(5):
    person(3, t + i * 0.12, t + 0.12 + i * 0.12, 140 + i * 180, 520, 1.3, INK, 7, until=U3a)
tc = tw("s3c", "tak")
cross(3, tc, tc + 0.3, 860, 620, 90, RED, 12, until=U3a)
text(3, tc + 0.32, tc + 0.75, "tak datang", 860, 790, 60, RED, "kalam", until=U3a)
text(3, tc + 0.8, tc + 1.35, "20%", 860, 920, 120, RED, until=U3a, pop=1)

# step 3b: Kak Sam explains why (strong point, real footage)
U3b = ts("s3d")
photo(3, U3a + 0.03, 190, 400, 700, 875, -1.5, until=U3b)
t = tw("w1", "tak")
text(3, t, t + 1.3, "TAK BOLEH 100% TEPAT", 540, 1415, 104, RED, until=U3b, pop=1)
t = tw("w4b", "last")
note(3, t - 0.2, 650, 370, 390, 250, 5, until=U3b)
text(3, t - 0.05, t + 0.5, "LAST MINUTE", 845, 470, 66, INK, maxw=330, until=U3b, rot=5)
text(3, t + 0.55, t + 1.1, "tak datang!", 845, 560, 64, RED, "kalam", until=U3b, rot=5)
t = tw("w5", "memang")
text(3, t - 0.1, t + 0.85, "Sebab tu TOLAK 20%", 540, 1545, 100, BLUE, until=U3b, pop=1)

# step 3c: the maths
U3 = SC[3][1]
photo(3, ts("s3d") + 0.1, 330, 1250, 420, 525, 1.5, until=U3)
t = tw("s3d", "seribu")
text(3, t - 0.05, tw("s3d", "persen") + 0.35, "1,500 − 20%", 540, 720, 165, INK, until=U3)
text(3, tw("s3d", "persen") + 0.4, tw("s3d", "persen") + 1.2, "(biasanya ±80% je yang hadir)", 540, 845, 60, "#555555", "kalam", until=U3)
t = tw("s3d", "seribu", 1)
text(3, t - 0.1, t + 0.55, "= 1,200 PAX", 540, 1090, 205, RED, until=U3, pop=1)
hl(3, t + 0.55, t + 0.8, 110, 945, 860, 190, YEL, until=U3)
ellipse(3, t + 0.6, t + 1.05, 540, 1030, 480, 140, RED, 9, until=U3)

# ---------------- 4 · RECAP formula
t0r = SC[4][0]
text(4, t0r + 0.1, t0r + 0.75, "FORMULA KAK SAM", 540, 230, 112, BLUE)
for k, (t0, s_) in enumerate([(t0r + 0.85, "Senarai jemputan: 500"), (t0r + 1.6, "× 3 orang = 1,500"), (t0r + 2.35, "− 20% tak datang")]):
    y0 = 320 + k * 215
    box(4, t0, t0 + 0.22, 160, y0, 760, 150, INK, 6)
    text(4, t0 + 0.22, t0 + 0.62, s_, 540, y0 + 98, 70, INK, "kalam", maxw=700)
    if k < 2:
        arrow(4, t0 + 0.62, t0 + 0.74, 540, y0 + 156, 540, y0 + 210, INK, 6)
t = tw("k2", "dua") - 0.45
hl(4, t - 0.05, t + 0.2, 120, 1000, 840, 175, YEL)
text(4, t, t + 0.7, "TEMPAH 1,200 PAX", 540, 1130, 140, GREEN, maxw=820, pop=1)
tick(4, t + 0.75, t + 1.05, 820, 1330, 2.0, GREEN, 12)
photo(4, t0r + 0.1, 330, 1230, 420, 525, -1.5)

# ---------------- 5 · END CARD (no CTA)
t = SC[5][0]
els.append(dict(k="logo", sc=5, t0=t + 0.15, x=360, y=470, w=360))
text(5, t + 0.4, t + 1.0, "Katering Anda", 540, 1080, 130, INK)
wavy(5, t + 1.0, t + 1.25, 250, 830, 1115, RED, 6, 7)
text(5, t + 1.3, t + 1.85, "Kak Sam · Cara Kira PAX", 540, 1230, 62, BLUE, "kalam")

data = dict(total=TOTAL, voice_end=VOICE_END, scenes=SC, zooms=ZOOMS, els=els)
json.dump(data, open(OUT, "w"), indent=0)
print("wrote", OUT, len(els), "elements")
