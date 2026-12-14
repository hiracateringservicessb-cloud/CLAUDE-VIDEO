import cv2,numpy as np,glob,sys
fr=sorted(glob.glob(sys.argv[1]+'/f*.png')); I=[cv2.imread(f).astype(np.float32) for f in fr]
for i in range(len(I)):
    d=np.abs(I[i]-I[(i+1)%len(I)]).mean()
    # best scale match by brute force
    best=(1e9,1)
    for s in np.linspace(0.9,1.4,51):
        M=cv2.getRotationMatrix2D((270,270),0,s)
        w=cv2.warpAffine(I[i],M,(540,540))
        e=np.abs(w-I[(i+1)%len(I)])[135:405,135:405].mean()
        if e<best[0]: best=(e,s)
    print(i,'->',(i+1)%len(I),'diff %.1f'%d,'bestscale %.2f err %.1f'%(best[1],best[0]))
