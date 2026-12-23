import numpy as np, onnxruntime as ort,time,sys
from PIL import Image
o=ort.SessionOptions();o.intra_op_num_threads=4
s=ort.InferenceSession('bi.onnx',o);n=s.get_inputs()[0].name;t=time.time();k=0
for i in range(int(sys.argv[1]),int(sys.argv[2])+1,int(sys.argv[3])):
    im=Image.open(f'src/{i:03d}.png');x=(np.asarray(im.resize((1024,1024)),np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
    y=s.run(None,{n:x.transpose(2,0,1)[None].astype(np.float32)})[-1];y=1/(1+np.exp(-y[0,0])) if y.min()<-.01 else y[0,0]
    Image.fromarray((y*255).astype(np.uint8)).resize(im.size,Image.BICUBIC).save(f'b/{i:03d}.png');k+=1
print(k,round(time.time()-t,1))
