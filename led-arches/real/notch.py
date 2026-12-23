"""Buang sisa latar gelap di celah dagu-tudung (khusus klip ini, frame 58-119). notch.py <cut/> <keluar/>"""
import sys, os, shutil, numpy as np, cv2
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); shutil.copy(f'{I}/dx.npy', O); X0, X1, Y0, Y1 = 350, 540, 960, 1130; YM = 64; n = []    # baris < YM ialah pipi/mulut: jangan sentuh
for f in range(1, 120):
    p = cv2.imread(f'{I}/{f:03d}.png', -1)
    if f >= 58:
        w = p[Y0:Y1, X0:X1].astype(np.float32); a = w[..., 3]/255; lum = w[..., :3].mean(-1)
        din = cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5)
        dark = ((lum < 118) & (a > .3) & (w[..., 2]-w[..., 0] < 75) & (din < 42)).astype(np.uint8); dark[:YM] = 0; a0 = a.copy()
        c, lab, st, _ = cv2.connectedComponentsWithStats(dark); dark = np.isin(lab, [k for k in range(1, c) if st[k, 4] >= 12]).astype(np.uint8)
        if True:
            kill = np.zeros_like(dark)
            for s in range(0, 27): kill[:, :dark.shape[1]-s] |= dark[:, s:]                       # sapu ke kiri hingga ke latar
            kill = cv2.dilate(kill, np.ones((5, 5), np.uint8)); keep = np.clip(1-cv2.GaussianBlur(kill.astype(np.float32), (0, 0), 1.1)*1.15, 0, 1); a = a*keep
            zone = np.zeros_like(kill); zone[66:128, 92:176] = 1                              # celah dagu: licinkan pada setiap frame
            K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)); op = cv2.morphologyEx(np.pad(a, 16, mode='edge'), cv2.MORPH_OPEN, K)[16:-16, 16:-16]
            z = cv2.GaussianBlur(np.maximum(cv2.dilate(kill, np.ones((25, 25), np.uint8)), zone).astype(np.float32), (0, 0), 3); a = a*(1-z)+cv2.GaussianBlur(op, (0, 0), 1.)*z   # tepi licin di sekitar celah
            g = np.clip((np.arange(Y1-Y0)-YM+8)/8, 0, 1)[:, None]; a = a0*(1-g)+np.minimum(a, a0)*g; n.append(f)
            p[Y0:Y1, X0:X1, 3] = (a*255).round().astype(np.uint8)
    cv2.imwrite(f'{O}/{f:03d}.png', p, [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('dibersihkan', len(n), n[:3], n[-1:])
