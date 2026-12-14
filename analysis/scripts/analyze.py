import cv2, numpy as np, glob, json, sys
fr = sorted(glob.glob(sys.argv[1]+'/f*.png'))
imgs=[cv2.imread(f) for f in fr]
C=(270,270)
def lp(im):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
    M=540/np.log(270)
    return cv2.warpPolar(g,(540,540),C,270,cv2.INTER_LINEAR+cv2.WARP_FILL_OUTLIERS+cv2.WARP_POLAR_LOG),M
res=[]
for i in range(len(imgs)):
    a,M=lp(imgs[i]); b,_=lp(imgs[(i+1)%len(imgs)])
    # columns = log r, rows = angle
    a=a[:,80:500]; b=b[:,80:500]
    (dx,dy),r=cv2.phaseCorrelate(a,b)
    res.append((i,round(np.exp(dx/M),4),round(dy*360/540,2),round(r,3)))
for x in res: print(x)
# palette
allpx=np.concatenate([im.reshape(-1,3) for im in imgs])
q=(allpx//32)*32
u,c=np.unique(q,axis=0,return_counts=True)
o=np.argsort(-c)[:25]
for k in o: print('BGR',u[k],c[k])
# per-frame color counts
def cnt(im):
    b,g,r=[im[...,k].astype(int) for k in range(3)]
    red=((r>180)&(g<80)&(b<80)).sum(); ora=((r>200)&(g>90)&(g<180)&(b<90)).sum()
    cy=((b>180)&(g>180)&(r<90)).sum(); pk=((r>200)&(b>200)&(g<200)&(g>100)).sum()
    wh=((r>200)&(g>200)&(b>200)).sum(); gr=((abs(r-g)<15)&(abs(g-b)<15)&(r>70)&(r<200)).sum()
    return dict(red=int(red),orange=int(ora),cyan=int(cy),pink=int(pk),white=int(wh),gray=int(gr))
for i,im in enumerate(imgs): print(i,cnt(im))
print('loop diff 35->0', np.abs(imgs[-1].astype(int)-imgs[0].astype(int)).mean())
