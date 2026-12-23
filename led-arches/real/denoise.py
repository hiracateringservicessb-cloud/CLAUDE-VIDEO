"""Buang hingar setiap laluan cahaya dengan OIDN (pustaka yang dibawa bpy). denoise.py <base.exr> <base.npz>"""
import ctypes as C, glob, site, sys, numpy as np
from comp_common import *
import OpenEXR
L = C.CDLL(glob.glob(site.getsitepackages()[0]+'/bpy/lib/libOpenImageDenoise.so.2')[0])
for f in ('oidnNewDevice', 'oidnNewFilter'): getattr(L, f).restype = C.c_void_p
L.oidnNewFilter.argtypes = [C.c_void_p, C.c_char_p]; Z = C.c_size_t
L.oidnSetSharedFilterImage.argtypes = [C.c_void_p, C.c_char_p, C.c_void_p, C.c_int, Z, Z, Z, Z, Z]; L.oidnSetFilterBool.argtypes = [C.c_void_p, C.c_char_p, C.c_bool]
for f in ('oidnCommitDevice', 'oidnCommitFilter', 'oidnExecuteFilter', 'oidnReleaseFilter'): getattr(L, f).argtypes = [C.c_void_p]
L.oidnGetDeviceError.argtypes = [C.c_void_p, C.POINTER(C.c_char_p)]
dev = L.oidnNewDevice(1); L.oidnCommitDevice(dev)
def den(img, alb=None, nrm=None, clean=False):
    img = np.ascontiguousarray(img, np.float32); out = np.empty_like(img); h, w = img.shape[:2]; f = L.oidnNewFilter(dev, b'RT')
    for n, a in ((b'color', img), (b'albedo', alb), (b'normal', nrm), (b'output', out)):
        if a is not None: L.oidnSetSharedFilterImage(f, n, a.ctypes.data, 3, w, h, 0, 0, 0)
    L.oidnSetFilterBool(f, b'hdr', True); L.oidnSetFilterBool(f, b'cleanAux', clean); L.oidnCommitFilter(f); L.oidnExecuteFilter(f)
    e = C.c_char_p(); 
    if L.oidnGetDeviceError(dev, C.byref(e)): raise RuntimeError(e.value)
    L.oidnReleaseFilter(f); return out
if __name__ == '__main__':
    g, z, names = load_groups(sys.argv[1]); ch = {}
    for q in OpenEXR.File(sys.argv[1], separate_channels=True).parts: ch.update(q.channels)
    G = lambda n, c: np.ascontiguousarray(np.stack([ch[f'ViewLayer.{n}.{k}'].pixels for k in c], -1).astype(np.float32))
    a, n = G('Denoising Albedo', 'RGB'), G('Denoising Normal', 'XYZ')
    np.savez(sys.argv[2], z=z.astype(np.float32), **{k: den(v, a, n).astype(np.float16) for k, v in g.items()}); print('siap', len(g), z.shape)
