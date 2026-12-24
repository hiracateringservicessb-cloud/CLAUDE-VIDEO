"""Gabung akhir (ruang cahaya linear): pentas Cycles + kabus + orang dicahayakan semula ikut warna LED setiap frame.
comp.py <kerja> <base.npz> <fogdir> <drive.npy> <outdir> <f0,f1,...> [skala]"""
import sys, os, numpy as np, cv2, OpenEXR
from comp_common import tone
cv2.setNumThreads(1); REF = int(os.environ.get('PUSAT', 549)); EX, LOC = float(os.environ.get("EXPO", ".62")), float(os.environ.get("LOKAL", ".35")); WK, BASE, FOG, DRV, OUT = sys.argv[1:6]; FR = [int(x) for x in sys.argv[6].split(',')]; SC = float(sys.argv[7]) if len(sys.argv) > 7 else 1.
W, H = int(1920*SC), int(1080*SC); os.makedirs(OUT, exist_ok=True)
b = np.load(BASE); D = np.load(DRV); dx = np.load(f'{WK}/cutm/dx.npy'); GR = [f'g{a}{s}' for a in range(8) for s in 'LR']
B = np.stack([b[k].astype(np.float32) for k in GR]); BW = b['w'].astype(np.float32)*.5+b['h'].astype(np.float32)*.55+b['b'].astype(np.float32); bh, bw = BW.shape[:2]
NK = sorted(k for k in b.files if k[0] == 'n'); BN = np.stack([b[k].astype(np.float32) for k in NK]) if NK else None; GOLD = np.array([1., .34, .055], np.float32)
SK = sorted(k for k in b.files if k[0] == 's' and k[1:].isdigit()); BS = np.stack([b[k].astype(np.float32) for k in SK]) if SK else None
def beam_env(f):
    """Pancaran konsert: kipas menyapu dari dalam ke luar, warna pinjam gerbang berdekatan, hentakan pada saat tangan terbuka."""
    t = (f-1)/24; hit = 1.1*np.exp(-max(f-PUKUL, 0)/9.)*(f >= PUKUL)+.0; o = []
    for i in range(len(SK)):
        g = .22+.62*(.5+.5*np.sin(2*np.pi*(t/2.45-i*.23)))**2+hit; c = D[f-1][(6, 5, 3, 1)[i]].mean(0); c = c/max(c.max(), .05); o.append(g*(c*.75+.25))
    return np.array(o, np.float32)*float(os.environ.get('SINAR', 1.))
PUKUL = int(os.environ.get('PUKUL', 88)); DEP = os.environ.get('DEPAN')
def name_env(f):
    """Kecerahan setiap huruf: berkelip hidup satu demi satu, hentakan serentak pada f50, kilauan menyapu f82-104."""
    e = []
    for i in range(len(NK)):
        a = f-(9+3.6*i); fl = [.55, .05, .02, .9, .12, .75, 1.35, 1.2, 1.1]
        v = 0. if a < 0 else (fl[int(a)] if a < len(fl) else 1.)
        v *= 1+.75*np.exp(-max(f-50, 0)/6.)*(f >= 50)+.9*np.exp(-((f-(83+2.6*i))/2.6)**2)+.03*np.sin(f*2.1+i*1.7); e.append(v)
    return np.array(e, np.float32)
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s)
lin = lambda x: np.where(x <= .04045, x/12.92, ((x+.055)/1.055)**2.4).astype(np.float32)
unit = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-5)
ease = lambda t: t*t*(3-2*t)
def fogf(f, FOG=FOG):
    def rd(i):
        p = f'{FOG}/{i:03d}.exr'
        return OpenEXR.File(p).channels()['RGBA'].pixels.astype(np.float32) if os.path.exists(p) else None
    if f % 2: q = rd(f)
    else: u, v = rd(f-1), rd(f+1); q = None if u is None or v is None else (u+v)/2
    if q is None: return None
    q = np.dstack([cv2.GaussianBlur(cv2.medianBlur(q[..., k].copy(), 5), (0, 0), 1.2) for k in range(4)]); return cv2.resize(q, (bw, bh), interpolation=cv2.INTER_CUBIC)
JATUH = float(os.environ.get('JATUH', 0))
def person(f, z, ox, oy):
    p = cv2.imread(f'{WK}/cutm/{f:03d}.png', -1).astype(np.float32)/255; a = p[..., 3]; c = lin(p[..., 2::-1])
    TOP = np.where((a > .5).sum(1) > 20)[0][0]
    d = np.load(f'{WK}/dep/s/{f:03d}.npy').astype(np.float32); d = cv2.bilateralFilter(d, 9, .35, 5); d = cv2.resize(d, (1080, 1920), interpolation=cv2.INTER_CUBIC)
    d = cv2.warpAffine(d, np.float32([[1, 0, dx[f]], [0, 1, 0]]), (1080, 1920), borderMode=cv2.BORDER_REPLICATE)
    inn = (a > .9).astype(np.float32); wt = G(inn, 5)+1e-3; d = np.where(inn > 0, d, G(d*inn, 5)/wt); d = G(d, 9.)      # kedalaman badan sahaja, tiada lompatan di tepi
    gx, gy = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=3)/8, cv2.Sobel(d, cv2.CV_32F, 0, 1, ksize=3)/8; K = 62.
    sa = cv2.resize(a, (270, 480), interpolation=cv2.INTER_AREA); sa = np.pad(sa, ((0, 60), (0, 0)), mode='edge')
    inf = cv2.resize((G(sa, 5)[:480]*.6+G(sa, 12)[:480]*.4), (1080, 1920), interpolation=cv2.INTER_CUBIC); ex, ey = cv2.Sobel(inf, cv2.CV_32F, 1, 0, ksize=3)/8, cv2.Sobel(inf, cv2.CV_32F, 0, 1, ksize=3)/8
    gx, gy, ex, ey = (G(q_, 5) for q_ in (gx, gy, ex, ey)); N = unit(np.dstack([-gx*K-ex*95, gy*K+ey*95, np.ones_like(gx)]))                 # x kanan, y atas, z ke kamera
    fr = (1-np.clip(N[..., 2], 0, 1)); L3 = lambda v: (N*unit(np.array(v, np.float32))).sum(-1)
    dv = D[f-1]; near = lambda s: (dv[7, s]*1.2+dv[0, s]*1.0+dv[1, s]*.6+dv[2, s]*.4)/3.2; cl, cr = near(0), near(1); al = dv.mean((0, 1))
    key = np.clip((L3((-.50, .55, .67))+.30)/1.30, 0, 1)**1.9                         # lampu depan lembut, kiri atas
    lit = key[..., None]*np.array([1.0, .945, .90], np.float32)*.95 + (.085+.06*np.clip(-N[..., 1:2], 0, 1)*1.5)*(al*.75+.25)
    side = lambda s: np.clip((L3((s*.86, .18, -.42))+.36)/1.05, 0, 1)**2.0               # gerbang di sisi dan belakang
    rl, rr = side(-1), side(1); top = np.clip((L3((0, .88, -.45))+.30)/1.1, 0, 1)**2.2
    if NK: gl = GOLD*float(name_env(f).mean())*.30; cl = cl+gl; cr = cr+gl; al = al+gl*.25                                  # cahaya papan nama dari belakang
    y = c.mean(-1, keepdims=True); c = np.maximum(y+(c-y)*np.array([1.10, 1.10, 1.10], np.float32), 0); sheen = c*1.05+y*.12+.018
    rim = rl[..., None]*cl*2.5+rr[..., None]*cr*2.5+top[..., None]*(dv[7].mean(0)*.6+dv[0].mean(0)*.4)*1.3
    rim = rim*np.clip((1-inf)*2.4+.16, 0, 1)[..., None]; rim = rim*(1-float(os.environ.get('KULIT', 0))*G(np.clip(((c[..., 0]-c[..., 2])/np.maximum(y[..., 0], .02)-.10)/.16, 0, 1), 7))[..., None]; loc = np.clip(y/np.maximum(G(y[..., 0], 26)[..., None], .02), .5, 1.6)**LOC    # rim hanya dekat tepi; kontras tempatan kain
    if JATUH: lit = lit*(1-JATUH*np.clip((np.arange(1920, dtype=np.float32)-(TOP+420))/800, 0, 1)**.8)[:, None, None]   # lampu utama pudar ke bawah
    out = c*loc*lit*EX+sheen*rim*.95+.07*(fr**3)[..., None]*(cl*rl[..., None]+cr*rr[..., None])
    s = .745*SC*z; M = np.float32([[s, 0, W/2+ox-REF*s], [0, s, H-1912*s+oy+ (z-1)*0]])
    A = cv2.INTER_AREA if s < .5 else cv2.INTER_LINEAR
    pm = np.dstack([out*a[..., None], a]); pm = G(pm, .45/s*.55) if s < 1 else pm; return cv2.warpAffine(pm, M, (W, H), flags=A if A == cv2.INTER_LINEAR else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
WRAP, TEBAL, TERANG = (float(os.environ.get(k, v)) for k, v in (('BALUT', 0), ('TEBAL', 1), ('TERANG', 2.1)))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vg = 1-.34*np.clip(((xx/W-.5)**2*2.3+(yy/H-.5)**2*1.7), 0, 1)[..., None]
for f in FR:
    t = (f-1)/118; e = t+.06*np.sin(2*np.pi*t)*0; z = 1+.050*e; tm = (f-1)/24
    hx = SC*(1.5*np.sin(1.9*tm+.4)+.9*np.sin(4.3*tm+1.)+.35*np.sin(9.1*tm)); hy = SC*(1.2*np.sin(2.3*tm+2.)+.7*np.sin(5.1*tm))   # getaran kamera halus
    x = np.tensordot(D[f-1].reshape(16, 3)[:, None, None, :]*0+1, np.zeros(1), 0) if False else np.einsum('ghwc,gc->hwc', B, D[f-1].reshape(16, 3).astype(np.float32), optimize=True)+BW
    if NK: x = x+np.einsum('ghwc,g->hwc', BN, name_env(f))*GOLD
    if SK: x = x+np.einsum('ghwc,gc->hwc', BS, beam_env(f))
    q = fogf(f)
    if q is not None: x = x*(1-np.clip(q[..., 3:], 0, 1)*.92)+np.maximum(q[..., :3], 0)*2.1
    k = SC*1920/(bw/1.06)*z; cx, cy = bw/2, bh/2+(.05*1080/1.06)*(bh/1146)*0
    M = np.float32([[k, 0, W/2-cx*k+hx], [0, k, H/2-cy*k+hy]]); x = np.maximum(cv2.warpAffine(x, M, (W, H), flags=cv2.INTER_CUBIC if k >= .9 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 0)
    p = person(f, 1+.066*e, hx*1.25, hy*1.25+2*SC); air = G(x, 90*SC)*.020                # udara berhaba di antara kamera dan orang
    if WRAP:                                                                           # cahaya latar membalut tepi badan
        a4 = cv2.resize(p[..., 3], (W//4, H//4), interpolation=cv2.INTER_AREA); b4 = np.minimum(cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA), 5.)*(1-a4)[..., None]
        wr = cv2.resize(G(b4, 5*SC)*.7+G(b4, 16*SC)*.6, (W, H), interpolation=cv2.INTER_LINEAR); p[..., :3] += wr*p[..., 3:]*WRAP
    x = x*(1-p[..., 3:])+p[..., :3]+air*p[..., 3:]
    if DEP:                                                                            # kabus di hadapan orang
        q = fogf(f, DEP); q = np.maximum(cv2.warpAffine(q, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 0); q = q*np.clip((yy/H-.70)/.22, 0, 1)[..., None]*TEBAL; x = x*(1-np.clip(q[..., 3:], 0, .93))+q[..., :3]*TERANG
    h = np.minimum(x, 14.); hs = cv2.resize(h, (W//4, H//4), interpolation=cv2.INTER_AREA); u = lambda s: cv2.resize(G(hs, s*SC/4), (W, H), interpolation=cv2.INTER_LINEAR)
    x = x*.92+u(8)*.050+u(30)*.022+u(110)*.010                                          # sebaran cahaya lensa
    x = x*vg*1.0; y = tone(x*1.02).astype(np.float32)
    rg = np.random.default_rng(f); n = G(rg.standard_normal((H, W, 3)).astype(np.float32), .62)*np.array([1., .85, 1.15], np.float32); lum = y.mean(-1, keepdims=True); y = y+n*(.009+.015*np.sqrt(np.clip(lum*(1-lum), 0, 1)))
    cv2.imwrite(f'{OUT}/{f:03d}.png', (y[..., ::-1]*255+rg.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap', len(FR))
