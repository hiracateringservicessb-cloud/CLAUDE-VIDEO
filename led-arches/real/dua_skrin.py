"""Dua babak berasingan pada dua skrin LED gergasi, bersudut ke dalam, berbingkai neon, dengan pantulan lantai basah.
dua_skrin.py <dirKiri> <dirKanan> <keluar> <f0,f1,..>"""
import sys, os, numpy as np, cv2
cv2.setNumThreads(1); A, B, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True); W, H = 1920, 1080; CX = (960, 925); CW = 1340; BD = 40
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); eo = lambda t: 1-(1-np.clip(t, 0, 1))**4; big = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_LINEAR); sm = lambda x: cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA)
NEON = [np.array([1., .80, .10], np.float32), np.array([.34, .08, 1.], np.float32)]                                     # BGR: cyan, merah jambu
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); rng = np.random.default_rng(2); rip = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=9, sigmaY=2.2); rip = cv2.resize(rip[:H//2], (W, H)); rip = rip/rip.std()
PW, PH, D0, F = 2.0, 2.0*1080/CW, 4.74, 1920*1.02                                                                         # skrin dalam unit dunia
def quad(side, f, flip=False):
    s = -1 if side == 0 else 1; e = eo((f-1-3*side)/20.); ang = np.radians(9+38*(1-e)); push = .16*(f-1)/118; hinge = .045+1.9*(1-e); z = D0-push+.10+.9*(1-e); p = []
    for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)):
        d = (1-u if side == 0 else u)*PW; x = s*(hinge+d*np.cos(ang)); zz = z-d*np.sin(ang); y = PH/2-v*PH; y = -PH/2-.10-(y+PH/2) if flip else y
        p.append((W/2+F*x/zz, 508-F*y/zz))
    return np.float32(p)
def power(side, f):                                                                                                      # skrin hidup berkelip
    a = f-4-4*side; fl = [.0, .7, .1, .05, .9, .35, 1.25, 1.1]; return 0. if a < 0 else fl[a] if a < len(fl) else 1.
for f in map(int, sys.argv[4].split(',')):
    x = np.zeros((H, W, 3), np.float32); refl = x.copy(); line = x.copy(); hit = np.exp(-max(f-80, 0)/8.)*(f >= 80)
    for side, d in enumerate((A, B)):
        im = (cv2.imread(f'{d}/{f:03d}.png').astype(np.float32)/255)**2.2; c = im[:, CX[side]-CW//2:CX[side]+CW//2]*power(side, f); h, w = c.shape[:2]
        n = NEON[side]*(eo((f-1)/6.)*(1+.8*hit+.05*np.sin(f*.9+side)))
        for flip in (0, 1):
            q = quad(side, f, flip); M = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), q); m = cv2.warpPerspective(np.ones((h, w), np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]; t = cv2.warpPerspective(c, M, (W, H), flags=cv2.INTER_AREA)
            L = np.zeros((H, W), np.float32); cv2.polylines(L, [np.round(q*16).astype(np.int32)], True, 1., 6, cv2.LINE_AA, 4); L = L[..., None] if L.max() <= 1 else (L/L.max())[..., None]
            if flip: refl = refl*(1-m)+t*m+L*n*1.6
            else: x = x*(1-m)+t*m; line = np.maximum(line, L*(n*1.25+.16*n.max())); cov = m if side == 0 else np.maximum(cov, m)
    base = np.maximum((quad(0, f)[2:, 1].max()), 0); dy = np.clip((yy-base)/(H-base), 0, 1)
    amp = 1+9*dy; refl = cv2.remap(refl, xx+rip*amp*.55+1.2*np.sin(yy*.35+f*.12), yy+rip*amp*.9, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); refl = G(refl, 2.2)*.6+cv2.GaussianBlur(refl, (0, 0), sigmaX=3, sigmaY=16)*.55
    s = sm(x*.5+line*3); amb = big(G(s, 60))*.13+big(G(s, 20))*.10
    y = x+(1-cov)*(amb*(.55+.45*(yy > base)[..., None])+refl*(.62*(1-dy)**.9)[..., None]*(yy > base-60)[..., None]+np.array([.0035, .0022, .002], np.float32)); y = y+line
    s = sm(y); g = lambda v: big(G(np.minimum(s, 5.), v)); y = y*.95+g(3)*.05+(big(G(sm(line), 5))*.9+big(G(sm(line), 18))*1.1)*(1-.62*cov)+g(14)*.035+g(50)*.012; y = y*(1+.35*hit*np.exp(-((xx-960)/900)**2)[..., None])
    y = y*(1-.30*np.clip(((xx/W-.5)**2*2+(yy/H-.5)**2*1.4), 0, 1))[..., None]; y = np.where(y > .7, .7+.3*(1-np.exp(-(y-.7)/.3)), y)
    r = np.random.default_rng(f); y = y.clip(0, 1)**(1/2.2)+G(r.standard_normal((H, W, 3)).astype(np.float32), .6)*.008; cv2.imwrite(f'{O}/{f:03d}.png', (y*255+r.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap')
