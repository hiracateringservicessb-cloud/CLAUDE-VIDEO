"""Shot list with cut classification and in-shot camera motion.

Usage: python3 -I shots.py <video> <stats.npz> <zoom.npz> <out.csv>
For each detected cut, the last frame before and first frame after are
matched with ORB + similarity transform at 640x360. A good match with a
scale change = digital punch-in/out (same camera). No match = angle change,
B-roll or a full-screen graphic. Inside each shot the per-frame scale from
zoom.npz is integrated to find slow zooms.
"""
import subprocess, sys, csv
import numpy as np
import cv2

src, st, zm, out = sys.argv[1:5]
FPS = 24000 / 1001
s = np.load(st); z = np.load(zm)
p, h = s["pix_d"], s["hist_d"]
n = len(p)
cuts = []
for i in range(1, n):
    ctx = np.median(p[max(1, i - 6):i + 6])
    if (p[i] > 18 and p[i] > 3 * ctx + 4) or h[i] > 0.25:
        if not cuts or i - cuts[-1] > 2:
            cuts.append(i)
W, H = 640, 360
def grab(idx):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{idx / FPS:.4f}", "-i", src, "-frames:v", "1",
                        "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                       capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(H, W) if len(r) == W * H else None
orb = cv2.ORB_create(1500, fastThreshold=7)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
def sim(a, b):
    ka, da = orb.detectAndCompute(a, None); kb, db = orb.detectAndCompute(b, None)
    if da is None or db is None: return None, 0
    m = bf.match(da, db)
    if len(m) < 20: return None, 0
    A = np.float32([ka[x.queryIdx].pt for x in m]); B = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(A, B, ransacReprojThreshold=2.0)
    if M is None: return None, 0
    return float(np.hypot(M[0, 0], M[1, 0])), int(inl.sum())
bounds = [0] + cuts + [n]
zs = np.nan_to_num(z["scale"], nan=1.0)
rows = []
for k in range(len(bounds) - 1):
    a, b = bounds[k], bounds[k + 1]
    cum = np.cumprod(zs[a + 1:b]) if b - a > 1 else np.array([1.0])
    entry = ""
    if k > 0:
        fa, fb = grab(a - 1), grab(a)
        sc, ni = sim(fa, fb) if fa is not None and fb is not None else (None, 0)
        if sc is not None and ni >= 40:
            entry = f"punch x{sc:.2f}" if abs(sc - 1) > 0.04 else "jump-cut (same framing)"
        else:
            entry = "new angle / insert"
    rows.append(dict(shot=k, start_f=a, end_f=b - 1, start_s=round(a / FPS, 3), dur_s=round((b - a) / FPS, 3),
                     entry=entry, zoom_total=round(float(cum[-1]), 4),
                     luma=round(float(np.mean(s["luma"][a:b])), 1), sat=round(float(np.mean(s["sat"][a:b])), 1)))
with open(out, "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print(len(rows), "shots")
