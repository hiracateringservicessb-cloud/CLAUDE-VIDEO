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
SC = [[0, 2.71], [2.71, 10.17], [10.17, 14.11], [14.11, 35.20], [35.20, 43.17],
      [43.17, 53.91], [53.91, 58.6]]
TOTAL = 58.6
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
wavy(0, 1.95, 2.45, 150, 930, 1515)

# ---------------- 1 · INTRO (Kak Sam close-up)
photo(1, 2.74, 180, 250, 720, 900, 1.5)
text(1, 2.95, 3.55, "TIPS KATERING #1", 540, 175, 92, BLUE)
text(1, 3.62, 4.4, "KAK SAM", 540, 1325, 135)
text(1, 4.75, 5.45, "Katering Anda", 470, 1420, 64, BLUE, "kalam")
els.append(dict(k="logo", sc=1, t0=5.45, x=770, y=1330, w=150))
hl(1, 7.35, 7.6, 205, 1468, 670, 82)
text(1, 7.4, 8.95, "untuk bride-to-be", 540, 1530, 66, RED, "kalam")
text(1, 9.55, 10.0, "JOM!", 905, 330, 110, RED, rot=12)

# ---------------- 2 · QUESTION mind-map
box(2, 10.4, 10.95, 90, 640, 900, 470)
text(2, 11.0, 11.85, "MACAM MANA NAK", 540, 820, 104)
text(2, 11.9, 12.75, "KIRA JEMPUTAN?", 540, 1000, 128, RED)
sat = [(60, 300, "BERAPA PAX?"), (620, 300, "CUKUP KE?"), (60, 1290, "MAJLIS KAHWIN"), (620, 1290, "LEBIH / KURANG?")]
t = 12.8
for i, (x, y, s) in enumerate(sat):
    bx_w, bx_h = 400, 170
    box(2, t, t + 0.2, x, y, bx_w, bx_h, INK, 6)
    text(2, t + 0.2, t + 0.5, s, x + bx_w / 2, y + 108, 56, INK, "kalam", maxw=360)
    cx = x + bx_w / 2
    line(2, t + 0.5, t + 0.58, cx, y + (bx_h if y < 700 else 0), cx + (540 - cx) * 0.35, 640 if y < 700 else 1110, INK, 5)
    t += 0.31

# ---------------- 3 · STEPS board (persistent step boxes on top)
STEPS = [(40, "STEP 1", "SENARAI", BLUE, 14.3), (380, "STEP 2", "DARAB 3", RED, 21.42), (720, "STEP 3", "TOLAK 20%", GREEN, 27.58)]
for x, s1, s2, col, t0 in STEPS:
    box(3, t0, t0 + 0.32, x, 120, 320, 210)
    text(3, t0 + 0.34, t0 + 0.62, s1, x + 160, 200, 58, maxw=280)
    text(3, t0 + 0.64, t0 + 1.08, s2, x + 160, 292, 70, col, maxw=280)

# step 1 main  (14.11 – 21.31)
U1 = 21.31
photo(3, 14.2, 600, 440, 420, 525, 3, until=U1)
text(3, 15.45, 16.3, "PALING TEPAT & IDEAL", 540, 1250, 100, RED, until=U1)
box(3, 16.35, 16.8, 55, 440, 500, 640, INK, 7, until=U1)
box(3, 16.8, 16.98, 225, 416, 160, 50, INK, 6, until=U1)
for k, (t0, s) in enumerate([(17.3, "Keluarga"), (18.95, "Kenalan"), (20.15, "Kawan-kawan")]):
    yy = 590 + k * 160
    tick(3, t0, t0 + 0.15, 100, yy - 18, 0.9, GREEN, 8, until=U1)
    text(3, t0 + 0.15, t0 + 0.75, s, 160, yy, 70, INK, "kalam", "left", until=U1, maxw=380)
    line(3, t0 + 0.75, t0 + 0.85, 90, yy + 34, 520, yy + 34, "#9a9a9a", 3, until=U1)
wavy(3, 20.85, 21.2, 200, 880, 1290, RED, 7, 8, until=U1)

# step 2 main  (21.31 – 27.52)
U2 = 27.52
text(3, 22.98, 23.55, "500 PAX", 320, 680, 185, INK, until=U2)
for i in range(3):
    person(3, 23.7 + i * 0.28, 23.95 + i * 0.28, 600 + i * 165, 1220, 1.2, INK, 7, until=U2)
text(3, 24.75, 25.35, "× 3", 830, 680, 185, RED, until=U2)
text(3, 25.45, 26.15, "1 jemputan ≈ 3 orang", 540, 805, 60, "#555555", "kalam", until=U2)
text(3, 26.55, 27.15, "= 1,500", 540, 1070, 240, BLUE, until=U2)
line(3, 27.15, 27.3, 260, 1110, 820, 1110, BLUE, 9, until=U2)
line(3, 27.3, 27.45, 290, 1136, 790, 1136, BLUE, 7, until=U2)
photo(3, 21.4, 60, 1200, 360, 450, -3, until=U2)

# step 3 main  (27.52 – 35.20)
U3 = 35.20
for i in range(5):
    person(3, 28.9 + i * 0.13, 29.03 + i * 0.13, 150 + i * 195, 430, 1.3, INK, 7, until=U3)
cross(3, 29.6, 29.9, 930, 530, 90, RED, 12, until=U3)
text(3, 29.92, 30.32, "tak datang", 900, 700, 56, RED, "kalam", until=U3)
text(3, 30.7, 31.95, "1,500 − 20%", 540, 960, 165, INK, until=U3)
hl(3, 34.35, 34.62, 110, 1100, 860, 190, YEL, until=U3)
text(3, 33.62, 34.35, "= 1,200 PAX", 540, 1245, 205, RED, until=U3)
ellipse(3, 34.45, 34.95, 540, 1185, 500, 150, RED, 9, until=U3)

# ---------------- 4 · NIAT
photo(4, 35.25, 180, 330, 720, 900, -1.5)
text(4, 37.25, 37.85, "NIAT", 470, 250, 160)
heart(4, 37.9, 38.3, 720, 190, 1.05)
text(4, 38.35, 39.3, "InsyaAllah...", 540, 1360, 74, BLUE, "kalam")
text(4, 41.6, 42.45, "MAKANAN CUKUP", 500, 1500, 118, GREEN)
tick(4, 42.5, 42.85, 935, 1460, 1.4, GREEN, 11)

# ---------------- 5 · PROMO
photo(5, 43.2, 70, 190, 520, 650, -2)
note(5, 43.45, 650, 260, 360, 330, 3)
text(5, 44.5, 45.0, "1,200", 830, 410, 100, INK)
text(5, 45.0, 45.45, "PAX ✓", 830, 510, 66, GREEN, "kalam")
text(5, 46.5, 47.2, "PROMOSI!", 540, 1020, 190, RED)
burst(5, 47.2, 47.5, 540, 960, 400, 120)
text(5, 49.5, 50.35, "10 PASANGAN", 540, 1165, 118)
for i in range(10):
    ring(5, 50.4 + i * 0.07, 50.47 + i * 0.07, 130 + i * 91, 1250, 24, RED, 5)
text(5, 51.75, 52.45, "CEPAT-CEPAT GRAB!", 540, 1370, 96, ORANGE)
els.append(dict(k="pill", sc=5, t0=52.75, x=190, y=1415, w=700, h=120, s="WhatsApp Kak Sam"))

# ---------------- 6 · CTA + end
photo(6, 53.95, 240, 210, 600, 750, 2)
text(6, 54.2, 55.15, "NAK TIPS LAGI?", 540, 1110, 120)
text(6, 55.9, 56.6, 'KOMEN "PART 2"', 500, 1270, 128, RED)
arrow(6, 56.6, 56.95, 860, 1310, 960, 1450, RED, 9)
els.append(dict(k="logo", sc=6, t0=57.0, x=440, y=1340, w=200))
text(6, 57.1, 57.9, "Kak Sam · Katering Anda", 540, 1610, 58, INK, "kalam")

data = dict(total=TOTAL, scenes=SC, els=els)
json.dump(data, open(OUT, "w"), indent=0)
print("wrote", OUT, len(els), "elements")
