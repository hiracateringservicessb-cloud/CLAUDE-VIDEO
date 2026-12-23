"""Warna LED sebenar dari rujukan -> pemacu (linear) bagi 8 gerbang x kiri/kanan x 119 frame. Tulis drive.npy."""
import json, base64, sys, numpy as np
import re; s = open(sys.argv[1]).read(); d = json.loads(s[s.index('{'):s.index('};')+1]); d['glow'] = re.search(r'DATA\.glow = "([^"]+)', s)[1]
F, N, K = d['frames'], d['segs'], d['k']
g = np.frombuffer(base64.b64decode(d['glow']), np.uint8).reshape(F, N*K, -1)[..., :3].reshape(F, N, K, 3)/255.
out = np.zeros((F, 8, 2, 3))
for a in range(8):
    ids = [i for i in range(N) if d['arch'][i] == a]; L = []; R = []
    for i in ids:
        x0, _, x1, _ = d['p0'][i]
        for k in range(K):
            (L if x0+(x1-x0)*k/(K-1) < 366 else R).append(g[:, i, k])
    out[:, a, 0] = np.mean(L, 0); out[:, a, 1] = np.mean(R, 0)
m = out.max(-1, keepdims=True); ref = np.percentile(m, 95); lum = np.clip(m/ref, 0, 1.15)
hue = (out[..., :1]-out[..., 2:])/(m+.02)                 # + merah, - cyan, ~0 putih lilac
RED, CY, WH = np.array([1, .035, .075]), np.array([.03, .62, 1.]), np.array([.62, .58, 1.])
w = lambda x, a, b: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
c = np.where(hue > 0, WH+(RED-WH)*w(hue, .05, .5), WH+(CY-WH)*w(-hue, .02, .5))
np.save(sys.argv[2], (c*(.25+.75*lum)).astype(np.float32))
print('ref', ref, 'hue f51', hue[50, :, 0, 0].round(2), 'lum', lum[50, :, 0, 0].round(2), 'lum min', lum.min())
