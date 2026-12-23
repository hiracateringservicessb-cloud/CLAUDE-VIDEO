"""Banding render dengan rujukan, setiap frame. guna: python3 verify.py <folder rujukan> <folder render>"""
import numpy as np, glob, sys
from PIL import Image
a, b = (sorted(glob.glob(d+'/*.png')) for d in sys.argv[1:3]); assert len(a) == len(b), (len(a), len(b))
g = lambda f: np.asarray(Image.open(f).convert('RGB').resize((180, 320), Image.BOX), np.float32)
R = dict(udara=(0,185), kabus=(185,250), lantai=(250,320)); E = {k: [] for k in R}; hR = []; hM = []
for x, y in zip(a, b):
    x, y = g(x), g(y)
    for k, (p, q) in R.items(): E[k].append(abs(x[p:q]-y[p:q]).mean())
    hR.append((x[:185,:,0]-x[:185,:,2]).mean((0,)).reshape(9,-1).mean(1)); hM.append((y[:185,:,0]-y[:185,:,2]).mean((0,)).reshape(9,-1).mean(1))
for k, v in E.items(): print(f'{k}: beza purata {np.mean(v):.1f}/255, paling teruk {np.max(v):.1f} pada frame {np.argmax(v)+1}')
hR, hM = np.array(hR), np.array(hM); print('korelasi merah/cyan ikut masa', round(np.corrcoef(hR.ravel(), hM.ravel())[0,1], 4))
def lag(d): return np.corrcoef(hR[5:-5].ravel(), hM[5+d:len(hM)-5+d].ravel())[0,1]
print('anjakan masa terbaik (frame):', max(range(-5,6), key=lag))
