"""Player intro tanpa nama di atas pentas 3D (Cycles). Latar realistik; orang kekal potongan pelekat grafik berbingkai putih + neon.
intro_pentas.py <base.npz> <fog> <fogd> <drive.npy> <keluar> <f0,f1,..> <L|P> <cutm>:<x>:<pusat> <cutm>:<x>:<pusat>"""
import sys, os, numpy as np, cv2, OpenEXR
from comp_common import tone
cv2.setNumThreads(1); BASE, FOG, FGD, DRV, O = sys.argv[1:6]; FR = [int(v) for v in sys.argv[6].split(',')]; POT = sys.argv[7] == 'P'; P = [a.split(':') for a in sys.argv[8:10]]; os.makedirs(O, exist_ok=True)
W, H = (1080, 1920) if POT else (1920, 1080); HIT = 32; SC, YB = (.60, 1690) if POT else (.735, 1090)
b = np.load(BASE); D = np.load(DRV).astype(np.float32); GR = [f'g{a}{s}' for a in range(8) for s in 'LR']; B = np.stack([b[k] for k in GR]).astype(np.float32); BS = np.stack([b[f's{i}'] for i in range(4)]).astype(np.float32); BW = b['w'].astype(np.float32)*.5+b['h'].astype(np.float32)*.55+b['b'].astype(np.float32); bh, bw = BW.shape[:2]
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); C = lambda v, a=0., b=1.: np.clip(v, a, b); eo = lambda t: 1-(1-C(t))**4
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); CY, RD = np.array([.10, .78, 1.], np.float32), np.array([1., .10, .26], np.float32)
up = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_LINEAR); sm = lambda x: cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA); vg = 1-.34*C((xx/W-.5)**2*2.1+(yy/H-.5)**2*1.9)[..., None]
def fogf(f, d):
    rd = lambda i: OpenEXR.File(f'{d}/{i:03d}.exr').channels()['RGBA'].pixels.astype(np.float32); q = rd(f) if f % 2 else (rd(f-1)+rd(f+1))/2
    return cv2.resize(np.dstack([G(cv2.medianBlur(q[..., k].copy(), 5), 1.2) for k in range(4)]), (bw, bh), interpolation=cv2.INTER_CUBIC)
# air pancut percikan api (cold spark): zarah balistik dalam meter, diunjur ke kamera, pantulan di lantai basah
FX, UF = (1317., .52) if POT else (1205., .57); SRC = [(4.75, 13.6, 0), (4.6, 19.5, 5)] if POT else [(5.55, 9.6, 0), (6.1, 14.2, 5)]; NP = 3000; RIP = G(np.random.default_rng(3).standard_normal((H*2, W)).astype(np.float32), 1.); RIP = cv2.GaussianBlur(RIP, (0, 0), 16, sigmaY=2.2); RIP /= RIP.std(); rs = np.random.default_rng(11); JET = []
for x0, y0, dl in SRC:
    for sx in (-1, 1): JET.append((sx*x0, y0, HIT+dl, np.r_[rs.uniform(0, 17, NP*2//3), rs.uniform(48, 78, NP)], rs.random((NP*2//3+NP, 5))))
def spark(f, z, hx, hy):
    q = 2 if POT else 1; o = np.zeros((H, W, 3), np.float32); rf = np.zeros((H//2, W//2, 3), np.float32); lum = 0.
    for x0, y0, st, born, u in JET:
        age = (f-st-born)/24.; life = .60+.60*u[:, 0]; ok = np.where((age > 0) & (age < life))[0]
        if not len(ok): continue
        lum += len(ok)/600.; a, L, v = age[ok], life[ok], 7.6+3.6*u[ok, 1]; th, ph = .125*np.sqrt(-2*np.log(u[ok, 2]*.98+.01))*.75, 2*np.pi*u[ok, 3]; dg = 1.1
        def pos(t):
            t = np.maximum(t, 0); g = (1-np.exp(-dg*t))/dg; return x0+v*np.sin(th)*np.cos(ph)*g, np.maximum(.12+(v*np.cos(th)+9.8/dg)*g-9.8/dg*t, .01), y0+v*np.sin(th)*np.sin(ph)*g
        A, B2 = pos(a), pos(a-.026); w = (1-a/L)**.8*(.5+.9*u[ok, 4]); hot = (1-a/L)[:, None]; col = (np.array([1., .80, .50])*hot+np.array([1., .36, .08])*(1-hot))*w[:, None]*4.6
        pr = lambda P3, m: (W/2+(P3[0]*FX/P3[2])*z+hx, H/2+((UF-.5)*H+(1.3-m*P3[1])*FX/P3[2])*z+hy)
        (ax, ay), (bx, by) = pr(A, 1), pr(B2, 1); (cx, cy), (ex, ey) = pr(A, -1), pr(B2, -1)
        for i in range(len(ok)):
            c = tuple(float(k_) for k_ in col[i]); cv2.line(o, (int(ax[i]*16), int(ay[i]*16)), (int(bx[i]*16), int(by[i]*16)), c, 1+(u[ok[i], 4] > .72), cv2.LINE_AA, 4)
            cv2.line(rf, (int(cx[i]/2), int(cy[i]/2)), (int(ex[i]/2), int(ey[i]/2)), c, 1)
    if lum:
        rf = up(cv2.GaussianBlur(rf, (0, 0), 1.3, sigmaY=11)); rip = RIP[int(f*1.5):int(f*1.5)+H]*np.interp(yy, [H*.5, H], [2., 7.]).astype(np.float32); rf = cv2.remap(rf, xx+rip, yy, cv2.INTER_LINEAR)*C(.75+RIP[f:f+H]*.4, 0, 2)[..., None]*.42; hz = H/2+(UF-.5)*H*z; o = o+rf*C((yy-hz-20)/60)[..., None]
        for x0, y0, st, born, u in JET:                                                    # cahaya hangat pada asap dan lantai di sekeliling pancutan
            n = float(((f-st-born > 0) & (f-st-born < 12)).sum())/300.; px, py = W/2+x0*FX/y0*z+hx, H/2+((UF-.5)*H+1.0*FX/y0)*z+hy; r = 1.5*FX/y0; o = o+(np.exp(-((xx-px)/r)**2-((yy-py)/(r*.62))**2)*.085*min(n/2, 1.4))[..., None]*np.array([1., .52, .20], np.float32)
    return o
for f in FR:
    hit = np.exp(-max(f-HIT, 0)/6.)*(f >= HIT); h2 = .5*np.exp(-max(f-80, 0)/7.)*(f >= 80); on = eo((f-HIT)/7.) if f >= HIT else 0.; t = (f-1)/24; e = (f-1)/118
    pw = (.38+.62*on+1.0*hit+.45*h2)*(1 if f > 14 else np.interp(f, [1, 4, 5, 8, 9, 14], [.25, .8, .3, 1., .55, 1.]))                       # lampu berkelip hidup, malap, kemudian menghentak
    x = np.einsum('ghwc,gc->hwc', B, D[f-1].reshape(16, 3), optimize=True)*pw+BW*(.5+.5*on)
    env = []
    for i in range(4): c = D[f-1][(6, 5, 3, 1)[i]].mean(0); c = c/max(c.max(), .05); env.append((.22+.62*(.5+.5*np.sin(2*np.pi*(t/2.45-i*.23)))**2+1.5*hit+1.1*h2)*(c*.75+.25)*(.25+.75*on)*2.6)
    x = x+np.einsum('ghwc,gc->hwc', BS, np.array(env, np.float32)); q = fogf(f, FOG); x = x*(1-C(q[..., 3:])*.92)+np.maximum(q[..., :3], 0)*2.1*pw
    z = 1+.055*e+.018*hit; k = W/(bw/1.06)*z; hx, hy = 1.6*np.sin(1.9*t+.4)+.9*np.sin(4.3*t+1.)+7*hit*np.sin(f*2.6), 1.3*np.sin(2.3*t+2.)+.7*np.sin(5.1*t)+7*hit*np.cos(f*3.1); M = np.float32([[k, 0, W/2-bw/2*k+hx], [0, k, H/2-bh/2*k+hy]])
    x = np.maximum(cv2.warpAffine(x, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0); x = x+spark(f, z, hx, hy); h = sm(np.minimum(x, 14.)); an = cv2.GaussianBlur(np.maximum(h-3.2, 0), (0, 0), 70, sigmaY=1.1); x = x+up(an)*np.array([.10, .22, .34], np.float32)*.13; x = x*.92+up(G(h, 2))*.05+up(G(h, 7.5))*.024+up(G(h, 27))*.012
    x = np.maximum(tone(x*vg*1.02).astype(np.float32), 0)**2.2; x = x*C(x.mean(-1, keepdims=True)/.035)**.35          # hitam pekat;  ruang paparan linear untuk grafik
    qd = np.maximum(cv2.warpAffine(fogf(f, FGD), M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 0); r0, r1 = (.735, .15) if POT else (.80, .20); ramp = C((yy/H-r0)/r1)[..., None]
    for i, (d, X, ctr) in enumerate(P):
        p = cv2.imread(f'{d}/{f:03d}.png', -1).astype(np.float32)/255; p[..., :3] = p[..., 2::-1]**2.2*p[..., 3:]; s = SC*(1+.035*e)*(1+.04*hit); sl = (1-eo((f-4-3*i)/18.))*(-1 if i == 0 else 1)*W*.55
        q = cv2.warpAffine(G(p, .5) if s < .7 else p, np.float32([[s, 0, float(X)-float(ctr)*s+sl], [0, s, YB-1912*s]]), (W, H), flags=cv2.INTER_LINEAR); col = (CY, RD)[i]; cut = C((YB-20-yy)/(260 if POT else 150))[..., None]**.8 if POT else np.ones((H, W, 1), np.float32)
        c, al = q[..., :3]*cut, q[..., 3:]*cut; hd = (q[..., 3] > .5).astype(np.uint8); dist = cv2.distanceTransform(1-hd, cv2.DIST_L2, 5); o2, o1, pre = C(14.5-dist)[..., None]*cut, C(8.-dist)[..., None]*cut, 1-on
        shd = cv2.warpAffine(dist, np.float32([[1, 0, 13 if i == 0 else -13], [0, 1, 13]]), (W, H), borderMode=cv2.BORDER_CONSTANT, borderValue=999.); x = x*(1-.6*C(1-shd/24.)[..., None]*cut); x = x+up(G(sm(o2), 8))[..., None]*(1-o2)*col*(.34+.35*hit+.12*h2)
        x = x*(1-o2)+o2*col*(on+.9*pre); x = x*(1-o1)+o1*(.95*on+.012*pre); y0 = c.mean(-1, keepdims=True); live = np.maximum(y0+(c-y0)*1.12, 0)*1.04; swp = C(1-np.abs((xx-yy*.35)-(-700+(f-HIT-5*i)*130))/60.)[..., None]*al*.35*(f > HIT)
        x = x*(1-al)+(al*.009+c*.012)*pre+live*on+swp
    x = x*(1-(.55 if POT else .42)*ramp); a = C(qd[..., 3:]*ramp*(.95 if POT else .62), 0, .93); x = x*(1-a)+np.maximum(tone(qd[..., :3]*2.1*pw).astype(np.float32), 0)**2.2*ramp*(.8 if POT else .5)                                   # asap menutup hujung potongan
    x = x+np.array([.55, .85, 1.], np.float32)*hit**1.6*.13*np.exp(-((xx/W-.5)**2*5+(yy/H-.42)**2*5))[..., None]; x = x*eo(f/4.); x = np.where(x > .85, .85+.15*(1-np.exp(-(x-.85)/.15)), x)
    r = np.random.default_rng(f); y = C(x)**(1/2.2); y = y+G(r.standard_normal((H, W)).astype(np.float32), .62)[..., None]*.010; cv2.imwrite(f'{O}/{f:03d}.png', (y[..., ::-1]*255+r.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap')
