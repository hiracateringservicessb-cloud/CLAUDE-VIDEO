# Per-frame colour-coverage comparison: reference GIF frames vs recreation.
# usage: python3 -I compare.py <refDir> <mineDir>
import cv2, numpy as np, glob, sys
def cnt(im):
    b,g,r=[im[...,k].astype(int) for k in range(3)]
    return dict(
      red=((r>180)&(g<80)&(b<80)).sum(), orange=((r>200)&(g>90)&(g<180)&(b<90)).sum(),
      cyan=((b>180)&(g>180)&(r<90)).sum(), lav=((r>200)&(b>200)&(g<200)&(g>100)).sum(),
      white=((r>200)&(g>200)&(b>200)).sum(),
      gray=((abs(r-g)<15)&(abs(g-b)<15)&(r>70)&(r<200)).sum())
A=sorted(glob.glob(sys.argv[1]+'/f*.png')); B=sorted(glob.glob(sys.argv[2]+'/f*.png'))
keys=['red','orange','cyan','lav','white','gray']
print('frm '+' '.join('%13s'%k for k in keys))
tot={k:[0,0] for k in keys}
for i,(a,b) in enumerate(zip(A,B)):
    ca,cb=cnt(cv2.imread(a)),cnt(cv2.resize(cv2.imread(b),(540,540),interpolation=cv2.INTER_AREA))
    for k in keys: tot[k][0]+=ca[k]; tot[k][1]+=cb[k]
    print('%02d  '%i+' '.join('%6d/%6d'%(ca[k],cb[k]) for k in keys))
print('SUM '+' '.join('%6d/%6d'%(tot[k][0]//36,tot[k][1]//36) for k in keys),' (ref/mine avg)')
