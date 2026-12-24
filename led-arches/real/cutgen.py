"""Potongan umum (mana-mana klip): topeng tajam + tepi lembut tangan -> RGBA mentah, kepala distabilkan di x=549.
cutgen.py <kerja> <f0,f1,..>   (kerja/src, kerja/b tajam, kerja/a lembut -> kerja/cutm)"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
REF = int(os.environ.get('PUSAT', 549)); W = sys.argv[1]; O = f'{W}/cutm'; os.makedirs(O, exist_ok=True); N = 119
A = lambda d, i, m: np.asarray(Image.open(f'{W}/{d}/{i:03d}.png').convert(m), np.float32)
c = []; fr = np.arange(1, N+1, 3)
for i in fr:                                                     # pusat kepala daripada topeng lembut
    a = A('a', i, 'L')[::4, ::4] > 128; t = np.where(a.sum(1) > 8)[0][0]; h = np.where(a[t+8:t+45].any(0))[0]; c.append(4*(h[0]+h[-1])/2)
P = np.polyfit(fr, c, 5); dx = np.array([REF-np.polyval(P, i) for i in range(N+1)]); np.save(f'{O}/dx.npy', dx)
KL = []; AKHIR = int(sys.argv[3]) if len(sys.argv) > 3 else N+99   # selepas frame ini tangan diangkat: tiada celah
for i in map(int, sys.argv[2].split(',')):
    a = A('b', i, 'L')/255; s = A('a', i, 'L')/255; rgb = A('src', i, 'RGB'); H = len(a)
    lab, n = nd.label(a > .35)
    if n > 1: a = a*nd.binary_dilation(lab == 1+np.argmax(nd.sum(a > .35, lab, range(1, n+1))), iterations=5)
    skin = nd.gaussian_filter((rgb[..., 0]-rgb[..., 2] > 26).astype(np.float32), 2) > .3       # jari kabur: pinjam tepi lembut
    top = np.where((a > .5).sum(1) > 20)[0][0]; low = np.clip((np.arange(H)-top-330)/50, 0, 1)[:, None]
    a = np.maximum(a, s*nd.binary_dilation(a > .5, iterations=18)*low*skin*(s < .97)*.9)
    a = np.clip((nd.gaussian_filter(a, .8)-.22)/.70, 0, 1)
    m = a > .5; hole = nd.binary_fill_holes(np.pad(m, ((0, 1), (0, 0)), constant_values=False))[:H] & ~m; lab, n = nd.label(hole)
    for k in range(1, n+1):                                      # lubang kecil/berwarna ditutup; celah lengan yang nampak dinding dibiarkan
        q = lab == k; v = rgb[q]; wall = v.min() > 150 and (v.max(1)-v.min(1)).mean() < 22
        if q.sum() < 60 or not wall: a[nd.binary_dilation(q, iterations=3)] = 1
    # jalur dinding putih di celah lengan-badan: neutral, dikelilingi baju berwarna atau kulit
    f3 = np.stack([nd.gaussian_filter(rgb[..., k], 1.5) for k in range(3)], 2); sat = f3.max(2)-f3.min(2); C = lambda v: np.clip(v, 0, 1).astype(np.float32)
    q4 = np.pad(a[::4, ::4] > .5, 14); dep = nd.distance_transform_edt(np.pad(nd.binary_closing(q4, iterations=9)[14:-14, 14:-14], ((0, 40), (0, 0)), mode='edge'))[:H//4]*4
    dep = nd.zoom(dep, 4, order=1)[:H, :a.shape[1]]; col = C((np.maximum(f3[..., 2]-f3[..., 1]-9, (f3[..., 0]-f3[..., 2]-24)*.7))/6); near = nd.gaussian_filter(np.maximum(col, a < .1), 11)
    x_ = np.abs(np.arange(a.shape[1])+dx[i]-REF)[None]; w_ = C((14.5-sat)/5)*C((f3.mean(2)-120)/25)*C((dep-22)/12)*C((near-.42)/.18)*C((x_-85)/20)*C((np.arange(H)[:, None]-top-300)/40)
    w_ = nd.gaussian_filter(nd.grey_opening(w_, 3), 1.2)*float(np.clip((AKHIR-i)/8, 0, 1)); a = a*(1-C(w_*1.5)); KL.append(int(w_.sum()))      # semuanya lembut supaya tidak berkelip antara frame
    d, (iy, ix) = nd.distance_transform_edt(a <= .97, return_indices=True); rgb = rgb[iy, ix]
    a = nd.shift(a, (0, dx[i]), order=1); rgb = np.stack([nd.shift(rgb[..., k], (0, dx[i]), order=1, mode='nearest') for k in range(3)], 2)
    Image.fromarray(np.dstack([rgb.clip(0, 255), a*255]).round().astype(np.uint8), 'RGBA').save(f'{O}/{i:03d}.png', compress_level=1)
print('siap', 'piksel dinding', min(KL), max(KL), dx.min().round(1), dx.max().round(1), np.abs(np.polyval(P, fr)-c).max().round(1))
