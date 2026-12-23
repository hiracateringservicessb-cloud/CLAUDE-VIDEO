"""Licinkan kedalaman merentas masa supaya cahaya pada orang tidak berkelip. smooth.py <dep/> <topeng/> <keluar/>"""
import sys, os, numpy as np
from PIL import Image
I, M, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True); N = 119
D = np.stack([np.load(f'{I}/{f:03d}.npy').astype('f4') for f in range(1, N+1)])
m = np.stack([np.asarray(Image.open(f'{M}/{f:03d}.png').convert('L').resize((518, 924))) > 240 for f in range(1, N+1)])
sd = np.array([D[i][m[i]].std() for i in range(N)]); mu = np.array([D[i][m[i]].mean() for i in range(N)])
t = np.arange(N); s2 = np.polyval(np.polyfit(t, sd, 4), t); D = (D-mu[:, None, None])*(s2/sd)[:, None, None]+7   # skala seragam
W = np.array([.06, .12, .2, .24, .2, .12, .06])
for i in range(N):
    j = np.clip(np.arange(i-3, i+4), 0, N-1); np.save(f'{O}/{i+1:03d}.npy', np.tensordot(W, D[j], 1).astype('f4'))
print('sd', sd.min().round(3), sd.max().round(3), '->', s2.min().round(3), s2.max().round(3))
