"""Kedalaman (Depth Anything V2) -> normal permukaan orang. normals.py <model.onnx> <src/> <outdir> <f0,f1..>"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image
o = ort.SessionOptions(); o.intra_op_num_threads = 2; s = ort.InferenceSession(sys.argv[1], o); n = s.get_inputs()[0].name
for f in map(int, sys.argv[4].split(',')):
    im = Image.open(f'{sys.argv[2]}/{f:03d}.png').convert('RGB').resize((518, 924), Image.LANCZOS)
    x = (np.asarray(im, np.float32)/255-[.485, .456, .406])/[.229, .224, .225]
    d = s.run(None, {n: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze(); np.save(f'{sys.argv[3]}/{f:03d}.npy', d.astype(np.float16)); print(f, d.shape, d.min(), d.max(), flush=True)
