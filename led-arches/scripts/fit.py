"""Ukur geometri tiub + cahaya setiap tiub daripada frame rujukan.
guna: python3 fit.py <folder frame 720x1280> <shared/ledArchesData.js>"""
import numpy as np, glob, sys, base64, json
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.png')); N = len(fs)
F = np.stack([np.asarray(Image.open(f).convert('RGB'), np.uint8) for f in fs])
# T=atas UL,UR=serong L,R=tegak LL,LR=kaki ; titik kasar frame 1
A = [
 [(262,209,470,209),(254,211,70,350),(477,211,659,352),(68,358,62,636),(661,359,669,637),(62,643,172,802),(667,643,552,803)],
 [(277,283,454,283),(272,286,122,403),(460,284,609,405),(120,408,116,639),(612,409,616,640),(118,645,211,776),(614,645,518,778)],
 [(290,340,442,340),(285,342,160,441),(447,342,573,444),(157,447,156,642),(575,447,577,643),(158,647,240,757),(575,648,491,759)],
 [(301,381,433,381),(296,383,187,472),(437,383,546,473),(185,476,184,644),(547,476,548,647),(186,650,228,708),(547,650,502,709)],
 [(308,414,424,414),(304,416,209,494),(428,416,524,495),(208,498,207,648),(525,498,526,648),(208,652,259,716),(525,652,475,713)],
 [(314,440,419,440),(311,442,226,514),(421,442,507,514),(225,517,223,650),(508,517,508,650),(225,654,271,714),(507,654,461,713)],
 [(319,463,413,463),(316,464,241,527),(416,464,492,527),(240,530,239,651),(493,530,494,652),(240,654,281,711),(493,654,451,712)],
 [(360,18,180,139),(174,143,-5,262),(373,18,554,141),(559,145,725,258),(0,693,91,841),(720,693,620,843),(78,0,0,50)],
 [(650,0,720,46)]]
SEG = np.array([s for a in A for s in a], float); ARCH = [i for i, a in enumerate(A) for _ in a]
n = len(SEG); VP = np.array([366, 627.])
L = {t: F[t].astype(np.float32).sum(2) for t in range(0, N, 6)}
def bil(im, x, y):
    x = np.clip(x, 0, im.shape[1]-1.001); y = np.clip(y, 0, im.shape[0]-1.001)
    im = im if im.dtype != np.uint8 else im.astype(np.float32)
    i, j = x.astype(int), y.astype(int); a, b = x-i, y-j
    if im.ndim == 3: a, b = a[..., None], b[..., None]
    return im[j,i]*(1-a)*(1-b)+im[j,i+1]*a*(1-b)+im[j+1,i]*(1-a)*b+im[j+1,i+1]*a*b
grow = [.030,.020,.016,.013,.011,.010,.009,.036,.036]
EP = np.zeros((N, n, 4)); W = np.zeros(n)
fr = list(range(0, N, 6))
for s in range(n):
    rows = []
    for t in fr:
        g = 1+grow[ARCH[s]]*t/(N-1); p = np.concatenate([VP+(SEG[s,:2]-VP)*g, VP+(SEG[s,2:]-VP)*g])
        d = p[2:]-p[:2]; ln = np.hypot(*d); d /= ln; m = np.array([-d[1], d[0]])
        u = np.linspace(.1, .9, 15); o = np.arange(-7, 7.01, .25)
        P = p[:2]+u[:,None]*ln*d; X = P[:,0,None]+o*m[0]; Y = P[:,1,None]+o*m[1]
        ok = (P[:,0]>2)&(P[:,0]<717)&(P[:,1]>2)
        v = np.maximum(bil(L[t], X, Y)-430, 0)**2; c = (v*o).sum(1)/(v.sum(1)+1e-6); ok &= v.sum(1)>1e5
        if ok.sum() > 4:
            k = np.polyfit(u[ok], c[ok], 1); r = abs(np.polyval(k,u)-c) < 1.2; ok &= r
            if ok.sum() > 4: k = np.polyfit(u[ok], c[ok], 1)
            rows.append((t, *(p[:2]+m*k[1]), *(p[2:]+m*(k[0]+k[1]))))
            W[s] += np.median((bil(L[t],X,Y)[ok] > 480).sum(1))*.25/len(fr)
        else: rows.append((t, *p))
    r = np.array(rows)
    for c in range(4): EP[:,s,c] = np.polyval(np.polyfit(r[:,0], r[:,c+1], 1), np.arange(N))
print('lebar', W.round(1)); print('F1 G1', EP[0,:7].round(1).tolist())
for a in range(9):
    ix = [i for i in range(n) if ARCH[i]==a]; W[ix] = np.median(W[ix])
K = 8
def basis(x, y, t):
    """kernel cahaya (mesti sama dengan shader) -> matriks piksel x (n*K), jarak min"""
    M = np.zeros((len(x), n*K), np.float32); dm = np.full(len(x), 1e9)
    for s in range(n):
        a, b = EP[t,s,:2], EP[t,s,2:]; d = b-a; q = np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d), 0, 1)
        r = np.hypot(x-a[0]-q*d[0], y-a[1]-q*d[1]); dm = np.minimum(dm, r-W[s]/2)
        r = np.maximum(r-W[s]/2, 0); sc = SC[ARCH[s]]
        k = .62*np.exp(-r/(7*sc))+.30*np.exp(-r/(30*sc))+.08*np.exp(-r/(95*sc))
        z = q*(K-1); i = np.minimum(z.astype(int), K-2); f = z-i; j = np.arange(len(x))
        M[j, s*K+i] += k*(1-f); M[j, s*K+i+1] += k*f
    return M, dm
SC = np.array([1,.85,.72,.62,.55,.5,.46,1.25,1.25])
yy, xx = np.mgrid[1:745:6, 1:720:6]; x = xx.ravel().astype(float); y = yy.ravel().astype(float)
AMB = np.array([6, 9, 15.]); S = np.zeros((N, n*K, 3), np.float32); R = np.zeros((N, 3), np.float32); C = np.zeros((N, n, K, 3), np.float32); err = []
for t in range(N):
    M, dm = basis(x, y, t); ft = F[t].astype(np.float32); im = ft[yy, xx].reshape(-1, 3)
    w = ((dm > 1.5) & (im.max(1) < 235)).astype(np.float32)
    w[(x > 330) & (x < 402) & (y > 590) & (y < 660)] = 0
    if t < 60: w[(x < 235) & (y > 340) & (y < 655)] *= .12
    room = np.exp(-(((x-366)/105)**4+((y-575)/125)**4))[:,None].astype(np.float32); M = np.hstack([M, room])  # ruang tengah
    m = np.maximum(im-AMB, 0); Mw = M*w[:,None]; Q = Mw.T@M; rhs = Mw.T@m
    s = np.full((n*K+1, 3), 40., np.float32) if t == 0 else np.vstack([S[t-1], R[t-1:t]])+2
    for _ in range(150): s = s*(rhs/(Q@s+1e-2))+1e-3   # NNLS multiplikatif
    s = np.minimum(s, 420); S[t] = s[:-1]; R[t] = s[-1]; err.append(np.average(abs(M@s-m).mean(1), weights=w))
    for g in range(n):
        for k in range(K):
            u = np.clip((k+np.linspace(-.35,.35,5))/(K-1), .02, .98); p = EP[t,g,:2]+u[:,None]*(EP[t,g,2:]-EP[t,g,:2])
            C[t,g,k] = bil(ft, p[:,0], p[:,1]).mean(0)
# bahagian tiub dalam kabus (y>725) tidak boleh diukur: anggar daripada warna teras tiub
for g in range(n):
    ys = EP[0,g,1]+np.arange(K)/(K-1)*(EP[0,g,3]-EP[0,g,1])
    for k in range(K):
        if ys[k] > 725:                     # hue daripada teras tiub, kuasa 6 menguatkan ketepuan
            c = np.median(C[:, g, max(k-1,0):k+2], 1); m = c.max(1, keepdims=True)+1; S[:, g*K+k] = 170*(c/m)**6*np.clip(m/200, 0, 1)
print('ralat cahaya purata /255', np.mean(err).round(2), np.max(err).round(2))
from numpy import convolve
def sm(a):  # lembut sedikit pada masa
    b = a.copy(); b[1:-1] = .2*a[:-2]+.6*a[1:-1]+.2*a[2:]; return b
S = sm(S); C = sm(C)
# grid cahaya kabus 9x5 pada x 0..720, y 745..1010
G = np.zeros((N, 5, 9, 3), np.float32)
for t in range(N):
    for j in range(5):
        for i in range(9):
            cx, cy = i*90, 760+j*52; b = F[t].astype(np.float32)[max(cy-24,0):cy+24, max(cx-40,0):cx+40].reshape(-1,3)
            l = b.sum(1); G[t,j,i] = np.median(b[(l >= np.percentile(l,55)) & (l <= np.percentile(l,88))], 0)
H = G.copy()
for k in range(5): H[:, k] = np.maximum(G[:, k], G.max(1)*.72) # sel lantai gelap ambil warna kabus berhampiran
G = sm(H)
e = lambda a, q: base64.b64encode(np.clip(a*q, 0, 255).round().astype(np.uint8).tobytes()).decode()
o = dict(frames=N, segs=n, k=K, arch=ARCH, width=W.round(2).tolist(), scale=SC.tolist(), p0=EP[0].round(2).tolist(), p1=EP[-1].round(2).tolist(), room=sm(R).round(1).tolist())
open(sys.argv[2], 'w').write('// Dijana oleh led-arches/scripts/fit.py. Jangan sunting dengan tangan.\nexport const DATA = '+json.dumps(o)+';\n'
 +f'DATA.glow = "{e(S.reshape(N,n*K,3), 255/420)}";\nDATA.core = "{e(C.reshape(N,n*K,3), 1)}";\nDATA.fog = "{e(G.reshape(N,45,3), 1)}";\n')
