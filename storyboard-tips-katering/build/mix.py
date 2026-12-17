import subprocess, json, re, sys
import os
E=os.path.dirname(os.path.abspath(__file__))+"/"  # pop/tick/ding.wav live beside this script
src, dst = sys.argv[1], sys.argv[2]
VER = sys.argv[3] if len(sys.argv) > 3 else "A"  # A or B
# cue times must match remotion/src/tipsKateringData.ts
CUES={
 "A":dict(title=[14.78],list=[26.03,28.39,30.15,31.65],n500=34.84,x3=38.64,eq1500=40.78,minus20=51.68,eq1200=53.58,promo=74.46,pairs=78.42,whatsapp=85.4,comment=90.28),
 "B":dict(title=[],list=[9.53,11.89,13.65,15.15],n500=18.34,x3=22.14,eq1500=24.28,minus20=26.88,eq1200=28.78,promo=30.11,pairs=34.07,whatsapp=36.9,comment=41.78),
}
CUE=CUES[VER]
ev=[(0.0,"pop")]+[(t,"pop") for t in CUE["title"]]+[(t,"tick") for t in CUE["list"]]+[(CUE[k],"pop") for k in ["n500","x3","eq1500","minus20","promo","pairs","whatsapp","comment"]]+[(CUE["eq1200"],"ding")]
vol={"pop":0.35,"tick":0.3,"ding":0.45}
inputs=["-i",src]; fl=[]
for i,(t,k) in enumerate(ev):
    inputs+=["-i",E+k+".wav"]; d=int(t*1000)
    fl.append(f"[{i+1}:a]adelay={d}|{d},volume={vol[k]}[s{i}]")
n=len(ev)
fl.append("".join(f"[s{i}]" for i in range(n))+f"amix=inputs={n}:normalize=0[sfx]")
fl.append("[0:a][sfx]amix=inputs=2:normalize=0:duration=first[m]")
base=";".join(fl)
# pass 1: measure
r=subprocess.run(["ffmpeg","-hide_banner","-y",*inputs,"-filter_complex",base+";[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]","-map","[o]","-f","null","-"],capture_output=True,text=True)
j=json.loads(re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}",r.stderr,re.S)[-1])
ln=f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
r=subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",base+f";[m]{ln},aresample=48000[o]","-map","0:v","-map","[o]","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",dst],capture_output=True,text=True)
print(r.stderr[-800:] or "ok", j['input_i'])
