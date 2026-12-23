"""Topeng + frame sumber -> frame RGBA siap diletak atas pentas.
guna: python3 cutout.py <sumber> <topeng tajam> <topeng lembut> <latar 270px> <keluar> [frame,frame]"""
import numpy as np, sys, os
from PIL import Image
from scipy import ndimage as nd
src, mk, soft, bg, out = sys.argv[1:6]; os.makedirs(out, exist_ok=True); N = 119
A = lambda d, i: np.asarray(Image.open(f'{d}/{i:03d}.png'), np.float32)
def alpha(i):
    a = A(mk, i)/255; rgb = A(src, i); H, W = a.shape
    ys = np.where((a > .5).sum(1) > 40)[0]; top = ys[0]
    # rakan di belakang kepala: padankan lengkung licin r(sudut) pada garis tudung, buang yang terkeluar
    row = np.where(a[top+150] > .5)[0]; cx, cy = (row[0]+row[-1])/2, top+170
    th = np.radians(np.arange(-200, 21, 1.)); rr = np.arange(60, 330, 1.)
    X, Y = cx+np.outer(np.cos(th), rr), cy+np.outer(np.sin(th), rr)
    S = lambda m: nd.map_coordinates(m, [Y, X], order=1, mode='nearest')
    r = np.array([rr[np.where(v < .5)[0][0]] if (v < .5).any() else 330 for v in S(a)])
    pk = S(nd.gaussian_filter(rgb[...,0]-rgb[...,1], 3)); near = np.array([pk[k, max(int(r[k])-60-16, 0):int(r[k])-60-3].mean() for k in range(len(th))])
    ok = (near < 24)&(r < 300); u = th+np.pi/2; pf = None
    for _ in range(8):
        pf = np.polyfit(u[ok], r[ok], 6); e = r-np.polyval(pf, u); ok = (e < 3.5)&(e > -9)&(r < 300)&(near < 24)
    yy, xx = np.mgrid[0:H, 0:W]; t2 = np.arctan2(yy-cy, xx-cx); t2 = np.where(t2 > np.radians(20), t2-2*np.pi, t2)
    lim = np.polyval(pf, t2+np.pi/2); over = np.hypot(xx-cx, yy-cy)-lim
    band = (t2 > np.radians(-188))&(t2 < np.radians(8))&(yy < top+190)
    a = np.where(band, np.minimum(a, np.clip(1.5-over/2, 0, 1)), a)
    INFO[i] = (int(r.max()), round(float(np.ptp(np.polyval(pf, u))), 1), int(ok.sum()))
    # satu objek sahaja
    lab, n = nd.label(a > .35)
    if n > 1: a = a*nd.binary_dilation(lab == 1+np.argmax(nd.sum(a > .35, lab, range(1, n+1))), iterations=6)
    # tangan kabur gerakan: pinjam tepi lembut, hanya di bawah kepala
    s = A(soft, i)/255; near = nd.binary_dilation(a > .5, iterations=26); low = np.clip((np.arange(H)-top-520)/60, 0, 1)[:,None]
    skin = rgb[...,0]-rgb[...,2] > 30
    a = np.maximum(a, s*near*low*skin*(s < .97)*.9)
    a = nd.gaussian_filter(a, .8); a = np.clip((a-.18)/.74, 0, 1)      # kecutkan ~1px supaya tiada pinggir putih
    # tiada celah sebenar di dalam siluet: setiap lubang ialah tangan yang tersilap dibuang
    m = nd.binary_closing(np.pad(a > .5, 14), iterations=6)[14:-14, 14:-14]; full = nd.binary_fill_holes(m)
    core = nd.binary_erosion(np.pad(full, ((0, 12), (0, 0)), mode='edge'), iterations=10)[:H]
    if (core & (a < .5)).any(): HOLE.append(i)
    a[core] = 1
    return a.astype(np.float32), top
INFO = {}; HOLE = []
idx = [int(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else range(1, N+1)
# kestabilan: pusat kepala pada setiap frame -> polinomial licin -> tengah terowong x=549
fr = list(range(1, N+1, 6)); c = []
for i in fr:
    a = A(soft, i)[::4, ::4] > 128; t = np.where(a.sum(1) > 10)[0][0]; h = np.where(a[t+15:t+290].any(0))[0]
    hd = np.where(a[t+10:t+60].any(0))[0]; c.append(4*(.5*(h[0]+h[-1])/2+.5*(hd[0]+hd[-1])/2))
P = np.polyfit(fr, c, min(4, len(fr)-1)); np.save(f'{out}/dx.npy', np.array([549-np.polyval(P, i) for i in range(N+1)])); print('anjakan x', [round(549-np.polyval(P, i)) for i in (1, 40, 80, 119)])
for i in idx:
    a, top = alpha(i); rgb = A(src, i)
    # warna tepi diambil dari dalam badan supaya cahaya pejabat tidak melekat
    inn = a > .97; d, (iy, ix) = nd.distance_transform_edt(~inn, return_indices=True); rgb = rgb[iy, ix]*(d[...,None] > 0)+rgb*(d[...,None] <= 0)
    dx = 549-np.polyval(P, i); a = nd.shift(a, (0, dx), order=1); rgb = np.stack([nd.shift(rgb[...,k], (0, dx), order=1, mode='nearest') for k in range(3)], 2)
    if bg == '-':                                                      # mentah: tanpa cahaya pentas (untuk pencahayaan semula)
        Image.fromarray(np.dstack([rgb.clip(0,255), a*255]).round().astype(np.uint8), 'RGBA').save(f'{out}/{i:03d}.png', compress_level=1); continue
    # cahaya pentas membalut tepi
    g = A(bg, i)[..., :3]; g = np.stack([nd.gaussian_filter(g[...,k], 14) for k in range(3)], 2); g = np.asarray(Image.fromarray(g.clip(0,255).astype(np.uint8)).resize((1080,1920), Image.BICUBIC), np.float32)
    small = np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((270,480)), np.float32)/255
    inside = np.asarray(Image.fromarray((nd.gaussian_filter(small, 4.5)*255).astype(np.uint8)).resize((1080,1920), Image.BICUBIC), np.float32)/255
    rim = np.clip((1-inside)*1.5, 0, 1)[...,None]
    x = rgb*(.93-.16*rim)+(255-rgb)*np.clip(g*1.7/255, 0, 1)*rim*.62
    Image.fromarray(np.dstack([x.clip(0,255), a*255]).round().astype(np.uint8), 'RGBA').save(f'{out}/{i:03d}.png', compress_level=1)
print('siap', len(list(idx)), {k: v for k, v in INFO.items() if v[2] < 110}, 'lubang ditutup', HOLE)
