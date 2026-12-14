import sys,glob
from PIL import Image
import numpy as np
d=sys.argv[1]; fs=sorted(glob.glob(d+'/f*.png')); prev=None
rows=[]
for i,f in enumerate(fs,1):
    a=np.asarray(Image.open(f).convert('RGB').resize((90,120))).astype(float)
    m=a.mean((0,1)); diff=0 if prev is None else np.abs(a-prev).mean()
    rows.append((i,diff,m)); prev=a
for i,diff,m in rows:
    flag=' <<CUT' if diff>25 else (' *' if diff>12 else '')
    if flag or i%10==1: print(f'{i:3d} t={(i-1)/30:5.2f} diff={diff:5.1f} rgb={m.round().astype(int)}{flag}')
