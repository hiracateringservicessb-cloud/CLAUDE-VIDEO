import cv2,numpy as np,glob,sys
fr=sorted(glob.glob(sys.argv[1]+'/f*.png'))
for i,f in enumerate(fr):
    im=cv2.imread(f).astype(int); b,g,r=im[...,0],im[...,1],im[...,2]
    red=(r>180)&(g<80)&(b<80)
    wh=(r>150)&(g>150)&(b>150)
    # radial histogram of red pixels in 12 sectors folded -> just radius
    y,x=np.mgrid[0:540,0:540]; R=np.hypot(x-269.5,y-269.5)
    h,_=np.histogram(R[red],bins=27,range=(0,270))
    s=''.join(' .:-=+*#%@'[min(9,v//60)] for v in h)
    hw,_=np.histogram(R[wh],bins=27,range=(0,270))
    s2=''.join(' .:-=+*#%@'[min(9,v//150)] for v in hw)
    print('%02d red|%s|  white|%s|'%(i,s,s2))
# center hole
im=cv2.imread(fr[0]); g=im.sum(2)
row=g[270]; col=g[:,270]
print('hole row', [x for x in range(240,300) if row[x]<30][:1],[x for x in range(240,300) if row[x]<30][-1:])
print('hole col', [x for x in range(240,300) if col[x]<30][:1],[x for x in range(240,300) if col[x]<30][-1:])
