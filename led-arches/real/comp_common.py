import numpy as np, OpenEXR
def load_groups(p):
    """EXR multilayer -> {kumpulan: HxWx3}, kedalaman"""
    ch = {}; g = {}
    for q in OpenEXR.File(p, separate_channels=True).parts: ch.update(q.channels)
    for k in ch:
        if 'Combined_' in k and k.endswith('.R'):
            n = k.split('Combined_')[1][:-2]; g[n] = np.stack([ch[k[:-1]+c].pixels for c in 'RGB'], -1).astype(np.float32)
    z = next((ch[k].pixels for k in ch if '.Depth.' in k or k.endswith('Depth.Z') or k.endswith('.Z')), None); return g, z, list(ch)
def tone(x):
    """Lengkung filem: serlahan pekat bertukar putih seperti sensor kamera, kemudian sRGB."""
    x = np.maximum(x, 0); m = np.array([[.86, .09, .05], [.045, .885, .07], [.045, .085, .87]], np.float32)
    x = x@m.T; y = (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); s = .97
    y = np.clip(y, 0, 1); l = y.mean(-1, keepdims=True); y = np.clip(l+(y-l)*1.14, 0, 1); return np.where(y <= .0031308, 12.92*y, 1.055*y**(1/2.4)-.055)*s+.004
