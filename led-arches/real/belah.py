"""Skrin belah penuh: dua babak berasingan, dipisahkan garis neon menyerong.  belah.py <dirKiri> <dirKanan> <keluar> <f0,f1,..>"""
import sys, os, numpy as np, cv2
cv2.setNumThreads(1); A, B, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True); W, H = 1920, 1080; CX = (925, 912); SL = 62
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s); eo = lambda t: 1-(1-np.clip(t, 0, 1))**4; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
up = lambda x: cv2.resize(x, (W, H), interpolation=cv2.INTER_LINEAR); sm = lambda x: cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA)
CY, PK = np.array([1., .80, .10], np.float32), np.array([.40, .08, 1.], np.float32)
for f in map(int, sys.argv[4].split(',')):
    hit = np.exp(-max(f-80, 0)/8.)*(f >= 80); e = eo((f-1)/18.); zm = 1+.03*(f-1)/118+.02*hit; im = []
    for s, d in enumerate((A, B)):                                     # setiap belah meluncur masuk menegak, arah bertentangan
        c = (cv2.imread(f'{d}/{f:03d}.png').astype(np.float32)/255)**2.2; tx = W*(.25+.5*s)-CX[s]*zm; ty = (H*.55)*(1-zm)+(1-e)*H*(1 if s else -1)
        t = cv2.warpAffine(c, np.float32([[zm, 0, tx], [0, zm, ty]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); im.append(t)
    dist = ((xx-W/2)+(yy-H/2)*(2*SL/H))/np.hypot(1, 2*SL/H); k = np.clip(dist+.5, 0, 1)[..., None]; x = im[0]*(1-k)+im[1]*k
    a = np.abs(dist); x = x*(1-.55*np.exp(-(a/46)**2))[..., None]*np.clip((a-7)/2, 0, 1)[..., None]     # jurang gelap di kiri kanan tiub
    grow = np.clip((eo((f-3)/12.)*1.15*H/2-np.abs(yy-H/2))/40, 0, 1)*(1+.9*hit+.05*np.sin(f*.9)); v = np.clip(.5+dist/16, 0, 1)[..., None]; col = CY*(1-v)+PK*v
    L = np.clip(5.2-a, 0, 1)[..., None]*grow[..., None]*(col*1.1+.42); far = np.clip(.5+dist/60, 0, 1)[..., None]; glow = (np.exp(-a/16)*.55+np.exp(-a/70)*.22)[..., None]*grow[..., None]*(CY*(1-far)+PK*far)
    x = x+L+glow*np.clip((a-3)/3, .3, 1)[..., None]; s4 = sm(np.minimum(x, 4)); x = x+up(G(s4, 14))*.02+hit*.10*x
    x = np.where(x > .75, .75+.25*(1-np.exp(-(x-.75)/.25)), x); r = np.random.default_rng(f)
    cv2.imwrite(f'{O}/{f:03d}.png', (x.clip(0, 1)**(1/2.2)*255+r.random((H, W, 1))-.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
print('siap')
