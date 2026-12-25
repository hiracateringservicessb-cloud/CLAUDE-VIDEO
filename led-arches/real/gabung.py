"""Sambung dua babak dengan peralihan lampu: gerbang menyala terang, zum kabur, babak seterusnya muncul.
gabung.py <dirA> <dirB> <keluar> [tindih=10] [N=119]"""
import sys, os, numpy as np, cv2
A, B, O = sys.argv[1:4]; T = int(sys.argv[4]) if len(sys.argv) > 4 else 10; N = int(sys.argv[5]) if len(sys.argv) > 5 else 119; os.makedirs(O, exist_ok=True)
rd = lambda d, i: (cv2.imread(f'{d}/{i:03d}.png').astype(np.float32)/255)**2.2
def zoomblur(x, s):                                          # kabur jejari dari titik lenyap terowong
    if s < .004: return x
    h, w = x.shape[:2]                                        # gandaan dua: 2^7 = 128 sampel, tiada jalur
    for q in range(7):
        z = (1+s)**(.5**(q+1)); x = (x+cv2.warpAffine(x, np.float32([[z, 0, w/2*(1-z)], [0, z, h*.43*(1-z)]]), (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE))*.5
    return x
L = 2*N-T; mid = N-T/2+.5; R_ = T/2+5                        # tengah peralihan
for j in range(1, L+1):
    u = (j-mid)/R_; out = f'{O}/{j:03d}.png'
    if abs(u) >= 1: i, d = (j, A) if j <= mid else (j-(N-T), B); os.path.lexists(out) and os.remove(out); os.link(f'{d}/{i:03d}.png', out); continue
    e = (.5+.5*np.cos(np.pi*u))**1.6; a = rd(A, j) if j <= N else None; b = rd(B, j-(N-T)) if j > N-T else None
    m = np.clip((j-mid)/3.+.5, 0, 1); m = 0. if b is None else 1. if a is None else m*m*(3-2*m)
    x = (a if a is not None and m < 1 else 0)*(1-m)+(b if b is not None and m > 0 else 0)*m; x = zoomblur(x, .34*e)
    s = cv2.resize(x, (480, 270), interpolation=cv2.INTER_AREA); g = cv2.resize(cv2.GaussianBlur(np.maximum(s-.25, 0), (0, 0), 14)*1.2+cv2.GaussianBlur(np.maximum(s-.25, 0), (0, 0), 60)*1.5, (x.shape[1], x.shape[0]))
    x = x*(1+1.5*e)+g*1.9*e+np.array([1., .93, .84], np.float32)*.07*e**2; x = np.where(x > .6, .6+.4*(1-np.exp(-(x-.6)/.4)), x)
    n = np.random.default_rng(j).random((x.shape[0], x.shape[1], 1))-.5; cv2.imwrite(out, (x.clip(0, 1)**(1/2.2)*255+n).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap', L)
