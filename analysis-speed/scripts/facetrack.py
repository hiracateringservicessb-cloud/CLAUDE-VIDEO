"""Largest-face box (x, y, size) for every frame at 640x360. Usage: facetrack.py <video> <out.npy>"""
import subprocess, sys
import numpy as np, cv2
src, out = sys.argv[1:3]
W, H = 640, 360
c = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
res = []
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    g = np.frombuffer(b, np.uint8).reshape(H, W)
    d = c.detectMultiScale(g, 1.08, 5, minSize=(28, 28))
    if len(d):
        x, y, w, h = max(d, key=lambda r: r[2])
        res.append((x + w / 2, y + h / 2, w))
    else:
        res.append((np.nan, np.nan, np.nan))
np.save(out, np.array(res, np.float32)); print("frames", len(res))
