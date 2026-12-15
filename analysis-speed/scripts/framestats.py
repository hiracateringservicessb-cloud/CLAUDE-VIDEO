"""Per-frame statistics for every frame of a video.

Usage: python3 -I framestats.py <video> <out.npz>
Reads frames at 192x108 RGB through ffmpeg and stores, for every frame:
  mean luma, mean saturation, colour histogram distance to previous frame,
  mean abs pixel diff to previous frame, global scale/translation estimate
  (phase correlation on log-polar for zoom), and a 48x27 thumbnail.
"""
import subprocess, sys
import numpy as np
import cv2

src, out = sys.argv[1], sys.argv[2]
W, H = 192, 108
cmd = ["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}:flags=area",
       "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=W * H * 3 * 32)
fs = W * H * 3
luma, sat, hist_d, pix_d, scale, dx, dy, thumbs, hue = [], [], [], [], [], [], [], [], []
prev = prev_h = prev_lp = prev_g = None
center = (W / 2, H / 2)
M = W / np.log(W / 2)
win = cv2.createHanningWindow((W, H), cv2.CV_32F)
n = 0
while True:
    b = p.stdout.read(fs)
    if len(b) < fs:
        break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)
    g = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY).astype(np.float32)
    luma.append(g.mean())
    sat.append(hsv[..., 1].mean())
    hue.append(np.bincount((hsv[..., 0][hsv[..., 1] > 90] // 15).ravel(), minlength=12)[:12])
    h = cv2.calcHist([f], [0, 1, 2], None, [8, 8, 8], [0, 256] * 3)
    h = cv2.normalize(h, h).flatten()
    lp = cv2.warpPolar(g, (W, H), center, W / 2, cv2.WARP_POLAR_LOG)
    if prev is None:
        hist_d.append(0); pix_d.append(0); scale.append(1); dx.append(0); dy.append(0)
    else:
        hist_d.append(cv2.compareHist(prev_h, h, cv2.HISTCMP_BHATTACHARYYA))
        pix_d.append(np.abs(g - prev_g).mean())
        (sx, _), _ = cv2.phaseCorrelate(prev_lp, lp, win)
        scale.append(float(np.exp(sx * np.log(W / 2) / W)))
        (tx, ty), _ = cv2.phaseCorrelate(prev_g, g, win)
        dx.append(tx); dy.append(ty)
    thumbs.append(cv2.resize(f, (48, 27), interpolation=cv2.INTER_AREA))
    prev, prev_h, prev_lp, prev_g = f, h, lp, g
    n += 1
    if n % 2000 == 0:
        print(n, flush=True)
np.savez_compressed(out, luma=luma, sat=sat, hist_d=hist_d, pix_d=pix_d, scale=scale,
                    dx=dx, dy=dy, thumbs=np.array(thumbs), hue=np.array(hue))
print("frames", n)
