"""Builds PlayerIntro image layers.
usage: player_intro_layers.py bg|fg  <frames_dir> <alpha_dir|-> <out_dir> [output frames...]
bg : frames_dir = 720x1280 smoke loop frames -> out/bg, out/embers
fg : frames_dir = subject frames (60 fps), alpha_dir = mattes -> out/fg (graded, relit, retimed)
env RETIME="0:29,16:61,42:90,125:136"  output frame : source frame (60 fps source, 30 fps output)
env HEADFIX="50,100"  two clean source frames; removes someone peeking out behind the head between them
"""
import sys, glob, os, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1)
MODE,F,A,OUT=sys.argv[1:5]; N=182 if sys.argv[1]=='bg' else 126
fs=sorted(glob.glob(F+'/*'))
RT=[tuple(map(float,k.split(':'))) for k in os.environ.get('RETIME','0:1,125:126').split(',')]
HF=[int(k) for k in os.environ['HEADFIX'].split(',')] if os.environ.get('HEADFIX') else None; LAST=RT[-1][1]
def bg(i):
    x=cv2.imread(fs[i]); cv2.imwrite(f'{OUT}/bg/{i:03d}.jpg',cv2.resize(x,(1080,1920),interpolation=cv2.INTER_CUBIC),[1,93])
    y=cv2.imread(fs[i+241]).astype(np.float32)            # other part of the loop, so layers do not match
    p=np.clip(y-cv2.medianBlur(y.astype(np.uint8),21).astype(np.float32)-22,0,255)*1.6
    warm=np.clip((y[...,2]-y[...,0]-25)/50,0,1)[...,None]
    cv2.imwrite(f'{OUT}/embers/{i:03d}.jpg',np.clip(p*warm,0,255),[1,92])
ANG=np.arange(5,186,1.5)
def outline(a):
    m=(a>127).astype(np.uint8); top=int(np.where(m.sum(1)>25)[0][0])
    row=np.where(m[top+210])[0]; cx=(row[0]+row[-1])/2; cy=top+190.
    th=np.radians(ANG); rr=np.arange(60,330,.5)
    px=cv2.remap(a.astype(np.float32),(cx+np.outer(np.cos(th),rr)).astype(np.float32),(cy-np.outer(np.sin(th),rr)).astype(np.float32),1)
    return cx,cy,cv2.GaussianBlur(rr[np.argmax(px<127,axis=1)].reshape(-1,1),(1,5),0,borderType=cv2.BORDER_REPLICATE).ravel()
REF=[outline(cv2.imread(f'{A}/{n:03d}.png',0))[2] for n in HF] if HF else None
def clean_alpha(n):
    a=cv2.imread(f'{A}/{n:03d}.png',0)
    m=(a>40).astype(np.uint8); k,l,st,_=cv2.connectedComponentsWithStats(m)
    if k>2: a=np.where(cv2.dilate((l==1+st[1:,4].argmax()).astype(np.uint8),np.ones((9,9)))>0,a,0)
    # a colleague's scarf peeks out behind the head (upper left) for a while. Take the head
    # outline from the two clean HEADFIX frames and scale it to this frame's clean angles.
    if HF and HF[0]<n<HF[1]:
        cx,cy,r=outline(a); g=(n-HF[0])/(HF[1]-HF[0]); ref=REF[0]*(1-g)+REF[1]*g; q=r/ref; d=ANG
        lo=np.median(q[(d>58)&(d<72)]); hi=np.median(q[(d>160)&(d<172)])
        lim=ref*np.interp(d,[72,162],[lo,hi])
        Y,X=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32); D=np.degrees(np.arctan2(cy-Y,X-cx)); R=np.hypot(X-cx,Y-cy)
        inside=np.clip(np.interp(D,d,lim)+1.5-R,0,1)
        a=a*(1-np.clip((D-74)/8,0,1)*np.clip((168-D)/6,0,1)*(R<330)*(1-inside))
    return a.astype(np.float32)/255
def load(n):
    x=cv2.imread(fs[n-1]).astype(np.float32)/255; a=clean_alpha(n)
    a=np.clip((cv2.GaussianBlur(a,(0,0),1.2)-.32)/.58,0,1)      # pull the edge in ~1px to drop office light
    # replace edge colour with colour from further inside the subject
    core=(a>.97).astype(np.float32); core=cv2.erode(core,np.ones((5,5)))
    num=cv2.GaussianBlur(x*core[...,None],(0,0),5); den=cv2.GaussianBlur(core,(0,0),5)[...,None]
    inside=num/np.maximum(den,1e-3); w=(1-core)[...,None]*np.clip(den*8,0,1)
    return x*(1-w)+inside*w,a
def light(x,a):
    g=x@np.array([.114,.587,.299],np.float32); x=g[...,None]+(x-g[...,None])*.78
    x=np.clip(x,0,1)**1.14*.90; x*=np.array([1.03,1.0,.98])     # settle into the dark scene
    H,W=a.shape; u=np.linspace(0,1,W)[None,:,None]; v=np.linspace(0,1,H)[:,None,None]
    x=x*(1.02-.22*np.clip((v-.45)/.55,0,1))
    b=cv2.GaussianBlur(a,(0,0),16); gx=cv2.Sobel(b,5,1,0,ksize=3); s=np.clip(abs(gx)*9,0,1)*a
    fall=np.clip(1.25-v,0.25,1)
    x+= (s*(gx>0))[...,None]*np.array([.08,.30,.85])*.62*fall    # orange rim, left
    x+= (s*(gx<0))[...,None]*np.array([.62,.58,.34])*.55*fall    # teal rim, right
    x+= x*(np.clip(.55-u,0,1)*np.array([-.06,.02,.18])+np.clip(u-.45,0,1)*np.array([.20,.10,-.08]))
    return np.clip(x,0,1)
def src(i):
    return float(np.interp(i,*zip(*RT)))
def fg(i):
    p=min(src(i),LAST); n=int(p); r=p-n
    x,a=load(n)
    if r>.02 and n<LAST:
        y,b=load(n+1); g=lambda z:cv2.cvtColor((np.clip(z,0,1)*255).astype(np.uint8),cv2.COLOR_BGR2GRAY)
        d=cv2.DISOpticalFlow_create(1); f=d.calc(g(x),g(y),None); q=d.calc(g(y),g(x),None)
        Y,X=np.mgrid[:x.shape[0],:x.shape[1]].astype(np.float32)
        wp=lambda im,fl,k:cv2.remap(im,X-fl[...,0]*k,Y-fl[...,1]*k,1,borderMode=cv2.BORDER_REPLICATE)
        x=wp(x,f,r)*(1-r)+wp(y,q,1-r)*r; a=wp(a,f,r)*(1-r)+wp(b,q,1-r)*r
    x=light(x.astype(np.float32),a.astype(np.float32))
    cv2.imwrite(f'{OUT}/fg/{i:03d}.png',(np.dstack([x,a])*255+.5).astype(np.uint8),[16,3])
if __name__=='__main__':
    for d in(('bg','embers') if MODE=='bg' else('fg',)): os.makedirs(f'{OUT}/{d}',exist_ok=True)
    ids=[int(k) for k in sys.argv[5:]] or range(N)
    with ProcessPoolExecutor(4) as e: list(e.map(bg if MODE=='bg' else fg,ids))
