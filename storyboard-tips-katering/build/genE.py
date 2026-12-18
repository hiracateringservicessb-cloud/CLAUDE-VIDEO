# Versi E: whiteboard-style timeline generator.
# Writes remotion/src/tipsKateringEData.json (every pen stroke, written word,
# photo and note, timed to Kak Sam's words from editE/planE.json).
import json, math, os, random

random.seed(7)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../remotion/src/tipsKateringEData.json")

INK, RED, BLUE, GREEN, ORANGE = "#1c1c1c", "#e0342f", "#1f6fd6", "#25a244", "#f08a00"
YEL = "#ffe04a"

# board scenes [start, end]
SC = [[0, 2.56], [2.56, 9.85], [9.85, 15.45], [15.45, 44.4], [44.4, 48.88], [48.88, 54.2]]
TOTAL = 54.2
VOICE_END = 51.62
els = []


def j(a=3.0):
    return random.uniform(-a, a)


def P(pts):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def text(sc, t0, t1, s, x, y, size, color=INK, font="brush", align="center", until=None, rot=0, maxw=960):
    els.append(dict(k="text", sc=sc, t0=t0, t1=t1, s=s, x=x, y=y, size=size, color=color,
                    font=font, align=align, until=until, rot=rot, maxw=maxw))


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
text(0, 0.12, 0.85, "MAKANAN", 540, 1300, 150)
text(0, 0.9, 1.85, "TAK CUKUP?!", 540, 1475, 175, RED)
wavy(0, 1.95, 2.4, 150, 930, 1515)

# ---------------- 1 · INTRO (Kak Sam close-up)
photo(1, 2.6, 180, 250, 720, 900, 1.5)
text(1, 2.8, 3.4, "TIPS KATERING #1", 540, 175, 92, BLUE)
text(1, 3.48, 4.25, "KAK SAM", 540, 1325, 135)
text(1, 4.6, 5.3, "Katering Anda", 470, 1420, 64, BLUE, "kalam")
els.append(dict(k="logo", sc=1, t0=5.3, x=770, y=1330, w=150))
hl(1, 7.0, 7.25, 205, 1468, 670, 82)
text(1, 7.05, 8.6, "untuk bride-to-be", 540, 1530, 66, RED, "kalam")
text(1, 9.38, 9.8, "JOM!", 905, 330, 110, RED, rot=12)

# ---------------- 2 · QUESTION + real case (research: Kosmo, 8 Jan 2023)
box(2, 10.0, 10.45, 90, 200, 900, 420)
text(2, 10.5, 11.2, "MACAM MANA NAK", 540, 370, 100)
text(2, 11.25, 12.0, "KIRA JEMPUTAN?", 540, 540, 124, RED)
els.append(dict(k="news", sc=2, t0=11.9, x=110, y=720, w=860, h=600, rot=-1.5,
                head="KES SEBENAR", cap="Sumber: Kosmo, 8 Jan 2023"))
text(2, 12.1, 12.75, "Tempah makanan 500 orang,", 540, 960, 66, INK, "kalam", maxw=760)
text(2, 12.8, 13.5, "1,000 TETAMU DATANG!", 540, 1120, 112, RED, maxw=780)
wavy(2, 13.5, 13.8, 200, 880, 1150, RED, 6, 7)
text(2, 13.95, 14.75, "Kena kira TEPAT!", 540, 1500, 110, BLUE)

# ---------------- 3 · STEPS board (persistent step boxes on top)
STEPS = [(40, "STEP 1", "SENARAI", BLUE, 15.6), (380, "STEP 2", "DARAB 3", RED, 20.55), (720, "STEP 3", "TOLAK 20%", GREEN, 26.33)]
for x, s1, s2, col, t0 in STEPS:
    box(3, t0, t0 + 0.3, x, 120, 320, 210)
    text(3, t0 + 0.32, t0 + 0.6, s1, x + 160, 200, 58, maxw=280)
    text(3, t0 + 0.62, t0 + 1.02, s2, x + 160, 292, 70, col, maxw=280)

# step 1 main
U1 = 20.46
photo(3, 15.5, 600, 440, 420, 525, 3, until=U1)
box(3, 16.7, 17.15, 55, 440, 500, 800, INK, 7, until=U1)
box(3, 17.15, 17.3, 225, 416, 160, 50, INK, 6, until=U1)
for k, (t0, s_) in enumerate([(17.38, "Keluarga"), (18.25, "Kenalan"), (19.42, "Kawan-kawan")]):
    yy = 620 + k * 200
    tick(3, t0, t0 + 0.15, 100, yy - 20, 1.0, GREEN, 9, until=U1)
    text(3, t0 + 0.15, t0 + 0.72, s_, 165, yy, 78, INK, "kalam", "left", until=U1, maxw=370)
    line(3, t0 + 0.72, t0 + 0.82, 90, yy + 40, 520, yy + 40, "#9a9a9a", 3, until=U1)
text(3, 19.95, 20.4, "SEMUA!", 810, 1130, 110, RED, until=U1)

# step 2 main
U2 = 26.25
photo(3, 20.55, 60, 1200, 360, 450, -3, until=U2)
text(3, 22.1, 22.65, "500 PAX", 320, 680, 185, INK, until=U2)
for i in range(3):
    person(3, 22.72 + i * 0.25, 22.95 + i * 0.25, 600 + i * 165, 1220, 1.2, INK, 7, until=U2)
text(3, 23.55, 24.15, "× 3", 830, 680, 185, RED, until=U2)
text(3, 24.2, 24.95, "1 jemputan ≈ 3 orang", 540, 805, 60, "#555555", "kalam", until=U2)
text(3, 25.3, 25.85, "= 1,500", 540, 1070, 240, BLUE, until=U2)
line(3, 25.85, 25.98, 260, 1110, 820, 1110, BLUE, 9, until=U2)
line(3, 25.98, 26.1, 290, 1136, 790, 1136, BLUE, 7, until=U2)

# step 3a: some guests won't come
U3a = 28.8
for i in range(5):
    person(3, 27.35 + i * 0.12, 27.47 + i * 0.12, 150 + i * 195, 520, 1.3, INK, 7, until=U3a)
cross(3, 28.02, 28.3, 930, 620, 90, RED, 12, until=U3a)
text(3, 28.32, 28.72, "tak datang", 900, 790, 56, RED, "kalam", until=U3a)

# step 3b: Kak Sam explains why (strong point, real footage)
U3b = 39.41
photo(3, 28.85, 190, 400, 700, 875, -1.5, until=U3b)
text(3, 30.25, 31.65, "TAK BOLEH 100% TEPAT", 540, 1415, 104, RED, until=U3b)
note(3, 35.55, 650, 370, 390, 250, 5, until=U3b)
text(3, 35.7, 36.25, "LAST MINUTE", 845, 470, 66, INK, maxw=330, until=U3b, rot=5)
text(3, 36.3, 36.85, "tak datang!", 845, 560, 64, RED, "kalam", until=U3b, rot=5)
text(3, 38.1, 39.05, "Sebab tu TOLAK 20%", 540, 1545, 96, BLUE, until=U3b)

# step 3c: the maths
U3 = 44.4
text(3, 39.9, 41.6, "1,500 − 20%", 540, 720, 165, INK, until=U3)
text(3, 41.7, 42.6, "(biasanya ±80% je yang hadir)", 540, 840, 54, "#555555", "kalam", until=U3)
text(3, 42.95, 43.55, "= 1,200 PAX", 540, 1080, 205, RED, until=U3)
hl(3, 43.55, 43.8, 110, 935, 860, 190, YEL, until=U3)
ellipse(3, 43.6, 44.05, 540, 1020, 500, 150, RED, 9, until=U3)

# ---------------- 4 · RECAP formula
text(4, 44.55, 45.2, "FORMULA KAK SAM", 540, 230, 112, BLUE)
for k, (t0, s_) in enumerate([(45.25, "Senarai jemputan: 500"), (46.0, "× 3 orang = 1,500"), (46.75, "− 20% tak datang")]):
    y0 = 320 + k * 215
    box(4, t0, t0 + 0.22, 160, y0, 760, 150, INK, 6)
    text(4, t0 + 0.22, t0 + 0.62, s_, 540, y0 + 98, 70, INK, "kalam", maxw=700)
    if k < 2:
        arrow(4, t0 + 0.62, t0 + 0.74, 540, y0 + 156, 540, y0 + 210, INK, 6)
hl(4, 47.35, 47.6, 120, 1000, 840, 175, YEL)
text(4, 47.4, 48.05, "TEMPAH 1,200 PAX", 540, 1130, 140, GREEN, maxw=820)
tick(4, 48.1, 48.4, 800, 1300, 2.0, GREEN, 12)
photo(4, 44.5, 90, 1250, 300, 375, -3)

# ---------------- 5 · CTA + end
photo(5, 48.95, 240, 210, 600, 750, 2)
text(5, 49.2, 50.1, "NAK TIPS LAGI?", 540, 1110, 120)
text(5, 50.9, 51.55, 'KOMEN "PART 2"', 500, 1270, 128, RED)
arrow(5, 51.55, 51.9, 860, 1310, 960, 1450, RED, 9)
els.append(dict(k="logo", sc=5, t0=52.0, x=440, y=1340, w=200))
text(5, 52.1, 52.9, "Kak Sam · Katering Anda", 540, 1610, 58, INK, "kalam")

data = dict(total=TOTAL, voice_end=VOICE_END, scenes=SC, els=els)
json.dump(data, open(OUT, "w"), indent=0)
print("wrote", OUT, len(els), "elements")
