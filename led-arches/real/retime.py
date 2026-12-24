"""Tukar masa klip (selepas cutgen + smooth): aliran optik antara frame, jadi gerakan perlahan kekal licin.
retime.py <kerja> <keluar> <peta.npy> <f0,f1,..>   peta[f-1] = kedudukan frame sumber (pecahan)"""
import sys, os, numpy as np, cv2
cv2.setNumThreads(1); W, O, P = sys.argv[1], sys.argv[2], np.load(sys.argv[3]); os.makedirs(f'{O}/cutm', exist_ok=True); os.makedirs(f'{O}/dep/s', exist_ok=True)
dx = np.load(f'{W}/cutm/dx.npy'); np.save(f'{O}/cutm/dx.npy', np.zeros(len(P)+1)); Y, X = np.mgrid[0:1920, 0:1080].astype(np.float32)
def rd(i):
    p = cv2.imread(f'{W}/cutm/{i:03d}.png', -1).astype(np.float32); a = p[..., 3:]/255; return np.dstack([p[..., :3]*a, p[..., 3]]), p
def gray(q, a): return (q[..., :3].mean(2)+90*(1-a/255)).clip(0, 255).astype(np.uint8)
def warp(q, fl, t): return cv2.remap(q, X-fl[..., 0]*t, Y-fl[..., 1]*t, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def dep(i):
    d = np.load(f'{W}/dep/s/{i:03d}.npy').astype(np.float32); k = d.shape[1]/1080; return cv2.warpAffine(d, np.float32([[1, 0, dx[i]*k], [0, 1, 0]]), d.shape[::-1], borderMode=cv2.BORDER_REPLICATE)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
for f in map(int, sys.argv[4].split(',')):
    s = float(P[f-1]); i = int(np.floor(s)); t = s-i
    if t < .04 or t > .96: i = int(round(s)); q, raw = rd(i); d = dep(i)
    else:
        (q0, r0), (q1, r1) = rd(i), rd(i+1); g0, g1 = gray(q0, r0[..., 3]), gray(q1, r1[..., 3])
        f01, f10 = dis.calc(g0, g1, None), dis.calc(g1, g0, None); q = warp(q0, f01, t)*(1-t)+warp(q1, f10, 1-t)*t; d = dep(i)*(1-t)+dep(i+1)*t
    a = q[..., 3:].clip(0, 255); c = np.where(a > 2, q[..., :3]*255/np.maximum(a, 1), 0)
    cv2.imwrite(f'{O}/cutm/{f:03d}.png', np.dstack([c, a]).clip(0, 255).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1]); np.save(f'{O}/dep/s/{f:03d}.npy', d.astype(np.float16))
print('siap')
