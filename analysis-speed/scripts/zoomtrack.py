"""Frame-to-frame similarity transform (scale, dx, dy) for every frame.

Usage: python3 -I zoomtrack.py <video> <out.npz>
Uses ORB features on 320x180 grey frames and estimateAffinePartial2D.
Only the left and right 22% of the frame are used for features where the
backdrop is plain, so the whole frame is used and RANSAC rejects the moving
speaker. scale>1 means the image grew (zoom in).
"""
import subprocess, sys
import numpy as np
import cv2

src, out = sys.argv[1], sys.argv[2]
W, H = 320, 180
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}",
                      "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
orb = cv2.ORB_create(600, fastThreshold=8)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
S, X, Y, N = [], [], [], []
prev = None
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H:
        break
    g = np.frombuffer(b, np.uint8).reshape(H, W)
    kp, de = orb.detectAndCompute(g, None)
    s, x, y, n = np.nan, np.nan, np.nan, 0
    if prev is not None and de is not None and prev[1] is not None:
        m = bf.match(prev[1], de)
        if len(m) >= 12:
            a = np.float32([prev[0][i.queryIdx].pt for i in m])
            c = np.float32([kp[i.trainIdx].pt for i in m])
            M, inl = cv2.estimateAffinePartial2D(a, c, ransacReprojThreshold=1.5)
            if M is not None:
                n = int(inl.sum())
                s = float(np.hypot(M[0, 0], M[1, 0]))
                # translation of the frame centre
                cx, cy = W / 2, H / 2
                x = float(M[0, 0] * cx + M[0, 1] * cy + M[0, 2] - cx)
                y = float(M[1, 0] * cx + M[1, 1] * cy + M[1, 2] - cy)
    S.append(s); X.append(x); Y.append(y); N.append(n)
    prev = (kp, de)
np.savez_compressed(out, scale=S, dx=X, dy=Y, inliers=N)
print("frames", len(S))
