"""Player intro grafik di atas video latar sedia ada (menegak 1080x1920). Orang jelas potongan pelekat berbingkai, dengan plat nama.
intro_klip.py <bgdir> <font.ttf> <keluar> <f0,f1,..> <cutm>:<x>:<pusat>:<NAMA> <cutm>:<x>:<pusat>:<NAMA>"""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1); BG, FT, O = sys.argv[1:4]; P = [a.split(':') for a in sys.argv[5:7]]; os.makedirs(O, exist_ok=True); W, H = 1080, 1920; HIT, SC, YB, PX = 32, .548, 1500, (278, 802)
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); C = lambda v, a=0., b=1.: np.clip(v, a, b); eo = lambda t: 1-(1-C(t))**4; back = lambda t: 1+2.7*(C(t)-1)**3+1.7*(C(t)-1)**2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); CY, RD = np.array([1., .78, .10], np.float32), np.array([.26, .10, 1.], np.float32)
up = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_LINEAR); sm = lambda x: cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA); SP = np.random.default_rng(5).random((44, 6))
def plate(name, col, w=560, h=128, sh=34):
    q = 2; im = Image.new('RGBA', ((w+sh)*q, (h+14)*q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); par = lambda o, y0, y1, x0=0, x1=w: [((x0+sh*(1-y0/h))*q, (y0+o)*q), ((x1+sh*(1-y0/h))*q, (y0+o)*q), ((x1+sh*(1-y1/h))*q, (y1+o)*q), ((x0+sh*(1-y1/h))*q, (y1+o)*q)]
    c = tuple(int(255*C(v)**(1/2.2)) for v in col[::-1]); d.polygon(par(12, 0, h), fill=tuple(int(v*.38) for v in c)+(255,)); d.polygon(par(0, 0, h), fill=(248, 250, 252, 255)); d.polygon(par(0, 0, h, 0, 26), fill=c+(255,)); d.polygon(par(0, 0, h, 38, 46), fill=c+(255,))
    f = ImageFont.truetype(FT, 92*q); t = Image.new('L', im.size, 0); b = f.getbbox(name); ImageDraw.Draw(t).text(((w+46)*q/2-(b[0]+b[2])/2, h*q/2-(b[1]+b[3])/2), name, font=f, fill=255); k = sh/h
    t = t.transform(im.size, Image.AFFINE, (1, k, -k*h*q/2-sh*q/2, 0, 1, 0), Image.BICUBIC); im.paste((9, 13, 24, 255), (0, 0), t); a = np.asarray(im.resize((w+sh, h+14), Image.LANCZOS), np.float32)/255; return a[..., 2::-1]**2.2, a[..., 3]
PL = [plate(p[3], c, 468, 118, 30) for p, c in zip(P, (CY, RD))]
for f in map(int, sys.argv[4].split(',')):
    hit = np.exp(-max(f-HIT, 0)/6.)*(f >= HIT); h2 = .5*np.exp(-max(f-80, 0)/6.)*(f >= 80); on = eo((f-HIT)/7.) if f >= HIT else 0.
    x = (cv2.imread(f'{BG}/{f:03d}.png').astype(np.float32)/255)**2.2*(.62+.38*on+.9*hit+.25*h2)
    for (px0, py0, v, sz, ph, cc) in SP:
        X = (px0*W+(v-.5)*60*f/24) % W; Y = (py0*H-(80+220*v)*f/24) % H; L = 6+20*sz; b = (.3+.7*np.sin(ph*6+f*.35)**2)*(.3+.7*on); c = (CY if cc > .45 else RD)*1.2*b+.15*b; cv2.line(x, (int(X), int(Y)), (int(X+L*.35), int(Y-L)), tuple(float(q) for q in c), 1+int(sz*2.4), cv2.LINE_AA)
    for i, (d, X, ctr, nm) in enumerate(P):
        p = cv2.imread(f'{d}/{f:03d}.png', -1).astype(np.float32)/255; s = SC*(1+.03*(f-1)/118)*(1+.045*hit); sl = (1-eo((f-1-3*i)/20.))*(-300 if i == 0 else 300); M = np.float32([[s, 0, float(X)-float(ctr)*s+sl], [0, s, YB-1850*s]]); col = (CY, RD)[i]
        p[..., :3] = (p[..., :3]**2.2)*p[..., 3:]; q = cv2.warpAffine(G(p, .5), M, (W, H), flags=cv2.INTER_LINEAR); q[YB:] = 0; c, al = q[..., :3], q[..., 3]; dist = cv2.distanceTransform(1-(al > .5).astype(np.uint8), cv2.DIST_L2, 5); cut = C((YB-yy)/95.)[..., None]**1.2; c = c*cut; al = al*cut[..., 0]
        shd = cv2.warpAffine(dist, np.float32([[1, 0, 14 if i == 0 else -14], [0, 1, 14]]), (W, H), borderMode=cv2.BORDER_CONSTANT, borderValue=999.); x = x*(1-.7*C(1-shd/22.)[..., None]*cut)
        o2, o1, pre = C(15.5-dist)[..., None]*cut, C(8.5-dist)[..., None]*cut, 1-on; gl = up(G(sm(o2), 7))[..., None]*(1-o2); x = x+gl*col*(.30+.25*hit)
        x = x*(1-o2)+o2*col*(1.0*on+.9*pre); x = x*(1-o1)+o1*(.95*on+np.array([.020, .012, .009], np.float32)*pre)
        y0 = c.mean(-1, keepdims=True); live = C(y0+(c-y0)*1.12, 0, 9)*1.04; sil = al[..., None]*np.array([.016, .009, .007], np.float32)+c*.012; swp = C(1-np.abs((xx-yy*.35)-(-700+(f-HIT-6*i)*120))/60.)[..., None]*al[..., None]*.35*(f > HIT); x = x*(1-al[..., None])+sil*pre+live*on+swp
    for i, (pc, pa) in enumerate(PL):
        t = (f-HIT-5-7*i)/9.
        if t <= 0: continue                                              # plat menutup hujung potongan
        k = back(t); h, w = pa.shape; z = 1+.5*(1-C(t*2))+.05*h2; M = np.float32([[z, 0, PX[i]-w/2*z+(1-k)*(-420 if i == 0 else 420)], [0, z, YB+4-h/2*z]]); a = C(t*4); A = cv2.warpAffine(pa*a, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]; c = cv2.warpAffine(pc*pa[..., None], M, (W, H), flags=cv2.INTER_LINEAR)*a; g = 0.
        for g0 in (HIT+17+7*i, 84+5*i): g = g+C(1-np.abs((xx+yy*.3)-(PX[i]+YB*.3-250+(f-g0)*75))/32.)[..., None]*(abs(f-g0-4) < 7)
        x = x+up(G(sm(A), 9))[..., None]*(CY, RD)[i]*.45*(1-A); x = x*(1-A)+c+A*g*(CY, RD)[i]*.5
    x = (x+np.array([1., .80, .55], np.float32)*hit**1.6*.22)*eo((f+1)/5.); x = np.where(x > .8, .8+.2*(1-np.exp(-(x-.8)/.2)), x)
    if hit > .15: j = 8*hit; x = cv2.warpAffine(x.astype(np.float32), np.float32([[1.012, 0, -6.5+j*np.sin(f*2.6)], [0, 1.012, -11.5+j*np.cos(f*3.1)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
    r = np.random.default_rng(f); cv2.imwrite(f'{O}/{f:03d}.png', (C(x)**(1/2.2)*255+r.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap')
