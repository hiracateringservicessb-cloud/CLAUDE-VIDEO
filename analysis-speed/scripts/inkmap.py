"""Doodle ink coverage over time (4 samples/s).

Usage: python3 -I inkmap.py <video> <out.npz>
Ink = thin dark strokes: pixels darker than 70 that a 7x7 opening removes
(so hair, shirt and other thick dark areas are ignored) and that sit in a
bright, unsaturated neighbourhood. Counted in 6 columns x 3 rows. Also
counts dark-red ink (R>90, G,B<50) and green ink (G>R+25, G>B+15).
"""
import subprocess, sys
import numpy as np, cv2
src, out = sys.argv[1:3]
W, H = 640, 360
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=4,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
k = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
grid, red, green, white = [], [], [], []
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.int16)
    g = f.mean(2).astype(np.uint8)
    dark = (g < 70).astype(np.uint8)
    thin = dark & (1 - cv2.morphologyEx(dark, cv2.MORPH_OPEN, k))
    bright = cv2.blur((g > 200).astype(np.float32), (21, 21)) > 0.6
    ink = thin.astype(bool) & bright
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    red.append(int(((R > 90) & (G < 50) & (B < 50) & bright).sum()))
    green.append(int(((G > R + 25) & (G > B + 15) & (G < 160) & bright).sum()))
    white.append(float((g > 235).mean()))
    grid.append([[int(ink[r * 120:(r + 1) * 120, c * 107:(c + 1) * 107].sum()) for c in range(6)] for r in range(3)])
np.savez_compressed(out, grid=np.array(grid), red=red, green=green, white=white)
print("samples", len(grid))
