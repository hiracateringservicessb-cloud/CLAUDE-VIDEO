"""Player intro grafik (gaya poster, bukan babak real): siluet -> gerbang neon dilukis -> hentakan -> potongan pelekat + plat nama.
intro.py <drive.npy> <font.ttf> <keluar> <f0,f1,..> <cutmKiri>:<x>:<pusat>:<NAMA> <cutmKanan>:<x>:<pusat>:<NAMA>"""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1); D = np.load(sys.argv[1]); FT, O = sys.argv[2:4]; P = [a.split(':') for a in sys.argv[5:7]]; os.makedirs(O, exist_ok=True); W, H = 1920, 1080; HIT = 36
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); C = lambda v, a=0., b=1.: np.clip(v, a, b); eo = lambda t: 1-(1-C(t))**4; back = lambda t: 1+2.7*(C(t)-1)**3+1.7*(C(t)-1)**2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); CY, RD = np.array([1., .78, .10], np.float32), np.array([.26, .10, 1.], np.float32); VX, VY = 960, 525
up = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_LINEAR); sm = lambda x: cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA); glow = lambda x, s: up(G(sm(x), s/4))
RG = np.random.default_rng(5); SP = RG.random((70, 6))
def plate(name, col, w=560, h=128, sh=34):
    q = 2; im = Image.new('RGBA', ((w+sh)*q, (h+14)*q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); par = lambda o, y0, y1, x0=0, x1=w: [((x0+sh*(1-y0/h))*q, (y0+o)*q), ((x1+sh*(1-y0/h))*q, (y0+o)*q), ((x1+sh*(1-y1/h))*q, (y1+o)*q), ((x0+sh*(1-y1/h))*q, (y1+o)*q)]
    c = tuple(int(255*C(v)**(1/2.2)) for v in col[::-1]); d.polygon(par(12, 0, h), fill=tuple(int(v*.38) for v in c)+(255,)); d.polygon(par(0, 0, h), fill=(248, 250, 252, 255)); d.polygon(par(0, 0, h, 0, 26), fill=c+(255,)); d.polygon(par(0, 0, h, 38, 46), fill=c+(255,))
    f = ImageFont.truetype(FT, 92*q); t = Image.new('L', im.size, 0); b = f.getbbox(name); ImageDraw.Draw(t).text(((w+46)*q/2-(b[0]+b[2])/2, h*q/2-(b[1]+b[3])/2), name, font=f, fill=255); k = sh/h
    t = t.transform(im.size, Image.AFFINE, (1, k, -k*h*q/2-sh*q/2, 0, 1, 0), Image.BICUBIC); im.paste((9, 13, 24, 255), (0, 0), t); a = np.asarray(im.resize((w+sh, h+14), Image.LANCZOS), np.float32)/255; return a[..., 2::-1]**2.2, a[..., 3]
PL = [plate(p[3], c) for p, c in zip(P, (CY, RD))]
def arches(f):
    x = np.zeros((H, W, 3), np.float32)
    for a in (6, 5, 4, 3, 2, 1, 0, 7):
        y = 8. if a == 7 else 11+2.5*a; k = 1040/y*(1+.05*(f-1)/118); w, h = 4.05, 4.95; pr = eo((f-2-(0 if a == 7 else 2+a*1.6))/22.)
        pt = [(0, h), (.42*w, h), (w, 3.55), (w, 1.42), (.68*w, .05)]; seg = [np.hypot(pt[i+1][0]-pt[i][0], pt[i+1][1]-pt[i][1]) for i in range(4)]; left = pr*sum(seg)
        for s in (0, 1):
            l = left; col = D[f-1, a, s][::-1].astype(np.float32)
            for i in range(4):
                if l <= 0: break
                t = min(l/seg[i], 1); g = .03 if i else 0; l -= seg[i]; A = np.array(pt[i]); B = A+(np.array(pt[i+1])-A)*t; A = A+(np.array(pt[i+1])-A)*g; B = A+(B-A)*(1-g); m = -1 if s == 0 else 1
                q = [(int((VX+m*v[0]*k)*16), int((VY-(v[1]-1.55)*k)*16)) for v in (A, B)]; cv2.line(x, q[0], q[1], tuple(float(v) for v in (col*1.15+.10)), max(2, int(.062*k)), cv2.LINE_AA, 4)
    return x
for f in map(int, sys.argv[4].split(',')):
    hit = np.exp(-max(f-HIT, 0)/6.)*(f >= HIT); h2 = .5*np.exp(-max(f-80, 0)/6.)*(f >= 80); on = eo((f-HIT)/7.) if f >= HIT else 0.
    r2 = ((xx-VX)/1050)**2+((yy-VY)/640)**2; x = np.array([.034, .013, .008], np.float32)*np.exp(-r2*1.1)[..., None]*(1+1.2*on)+np.array([.010, .006, .005], np.float32)
    u = (xx+yy*.42)/W                                                                    # jalur serong poster
    for c0, wd, sp, col in ((.10, .050, .010, CY), (.185, .012, .010, CY), (.40, .085, -.008, CY), (.80, .070, .008, RD), (.90, .012, .008, RD), (1.16, .060, -.010, RD), (1.27, .014, -.010, RD)):
        m = C((wd/2-np.abs(u-c0-sp*(f-60)/24.))*W+.5); x = x+m[..., None]*col*(.028+.062*on)*C(1.15-yy/H)[..., None]
    cell = 22; px, py = (xx+yy) % cell-cell/2, (xx-yy) % cell-cell/2; rad = C(np.abs(yy/H-.5)*2.-.45)*11*(.5+.5*on); x = x+C(rad-np.hypot(px, py))[..., None]*np.array([.075, .045, .022], np.float32)  # titik cetakan
    a = arches(f); x = x+a*(.55+.6*on+.8*hit)+glow(a, 9)*.75+glow(a, 34)*.62+glow(a, 110)*.20
    for (px0, py0, v, sz, ph, cc) in SP:
        X = (px0*W+(v-.5)*90*f/24) % W; Y = (py0*H-(60+190*v)*f/24) % H; L = 5+18*sz; b = (.3+.7*np.sin(ph*6+f*.35)**2)*(.35+.65*on); c = (CY if cc > .45 else RD)*1.3*b+.15*b; cv2.line(x, (int(X), int(Y)), (int(X+L*.35), int(Y-L)), tuple(float(q) for q in c), 1+int(sz*2.4), cv2.LINE_AA)
    lay = []
    for i, (d, X, ctr, nm) in enumerate(P):
        p = cv2.imread(f'{d}/{f:03d}.png', -1).astype(np.float32)/255; s = .735*(1+.035*(f-1)/118)*(1+.045*hit); sl = (1-eo((f-1-3*i)/20.))*(-260 if i == 0 else 260); M = np.float32([[s, 0, float(X)-float(ctr)*s+sl], [0, s, H-1912*s+6]])
        p[..., :3] = (p[..., :3]**2.2)*p[..., 3:]; q = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_AREA); lay.append((q[..., :3], q[..., 3]))
    fade = C((H-yy)/170.)[..., None]*.9+.1
    for i, (c, al) in enumerate(lay):
        col = (CY, RD)[i]; hard = (al > .5).astype(np.uint8); hard[-1] = hard[-2]; dist = cv2.distanceTransform(1-hard, cv2.DIST_L2, 5)
        shd = cv2.warpAffine(dist, np.float32([[1, 0, 16 if i == 0 else -16], [0, 1, 16]]), (W, H), borderMode=cv2.BORDER_CONSTANT, borderValue=999.); x = x*(1-.62*C(1-shd/22.)[..., None]*(1-al)[..., None]*(.4+.6*on))
        o2 = C(16.5-dist)[..., None]; o1 = C(8.5-dist)[..., None]; pre = 1-on
        x = x*(1-o2)+o2*(col*(1.0*on+.9*pre)); x = x*(1-o1)+o1*(np.array([.95, .95, .95], np.float32)*on+np.array([.020, .012, .009], np.float32)*pre)    # tepi pelekat putih + warna
        y0 = c.mean(-1, keepdims=True); live = C(y0+(c-y0)*1.12, 0, 9)*1.04; sil = al[..., None]*np.array([.016, .009, .007], np.float32)+c*.012; swp = C(1-np.abs((xx-yy*.35)-(-300+(f-HIT-6*i)*150))/70.)[..., None]*al[..., None]*.35*(f > HIT)
        x = x*(1-al[..., None])+sil*pre+live*on*fade+swp
    x = x*(1-(C((yy-H*.80)/(H*.20))**1.3*.86)[..., None])                              # dasar gelap di belakang plat
    for i, ((pc, pa), (d, X, ctr, nm)) in enumerate(zip(PL, P)):
        t = (f-HIT-6-7*i)/9.
        if t <= 0: continue
        k = back(t); h, w = pa.shape; z = 1+.5*(1-C(t*2))+.05*h2; M = np.float32([[z, 0, float(X)-w/2*z+(1-k)*(-520 if i == 0 else 520)], [0, z, 936-h/2*z]]); A = cv2.warpAffine(pa*C(t*4), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]; c = cv2.warpAffine(pc*pa[..., None], M, (W, H), flags=cv2.INTER_LINEAR)*C(t*4)
        gl = 0.
        for g0 in (HIT+17+7*i, 84+5*i): gl = gl+C(1-np.abs((xx+yy*.3)-(float(X)-250+(f-g0)*85))/36.)[..., None]*(abs(f-g0-4) < 7)
        x = x+G(sm(A), 9)[..., None].repeat(4, 0).repeat(4, 1)*(CY, RD)[i]*.35*(1-A); x = x*(1-A)+c+A*gl*(CY, RD)[i]*.5
    fl = hit**1.6; x = x*(1+.7*fl+.25*h2)+np.array([1., .80, .55], np.float32)*fl*.26*np.exp(-r2*.6)[..., None]; x = x*(1-.28*C(r2-.5))[..., None]*eo(f/5.); x = np.where(x > .8, .8+.2*(1-np.exp(-(x-.8)/.2)), x)
    if hit > .15: j = 9*hit; x = cv2.warpAffine(x.astype(np.float32), np.float32([[1.01, 0, -9.6+j*np.sin(f*2.6)], [0, 1.01, -5.4+j*np.cos(f*3.1)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    r = np.random.default_rng(f); cv2.imwrite(f'{O}/{f:03d}.png', (C(x)**(1/2.2)*255+r.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap')
