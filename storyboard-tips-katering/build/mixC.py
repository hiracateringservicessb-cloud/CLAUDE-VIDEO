# Final mix for Versi C: voice (from render) + ducked music bed + SFX, two-pass loudnorm to -14 LUFS.
import subprocess, json, re, sys, os
A=os.path.dirname(os.path.abspath(__file__))+"/"
src, dst = sys.argv[1], sys.argv[2]
EV=[(0.0,"boom",0.55),(1.14,"boom",0.35),(2.7,"whoosh",0.35),
    (3.3,"pop",0.35),(3.9,"pop",0.3),(4.5,"pop",0.3),(5.1,"pop",0.3),
    (8.9,"whoosh",0.35),(9.7,"pop",0.35),(11.54,"pop",0.35),(13.3,"pop",0.35),(14.8,"pop",0.35),
    (15.6,"whoosh",0.25),(17.6,"whoosh",0.3),(18.0,"pop",0.35),(20.6,"pop",0.4),
    (21.0,"tick",0.3),(21.25,"tick",0.3),(21.5,"tick",0.3),(23.95,"pop",0.4),(24.05,"sparkle",0.35),
    (24.6,"whoosh",0.25),(26.4,"whoosh",0.3)]+[(28.67+i*0.07,"tick",0.18) for i in range(6)]+[
    (30.95,"pop",0.4),(32.85,"ding",0.5),(32.9,"sparkle",0.4),(33.8,"whoosh",0.3),
    (36.36,"pop",0.3),(37.82,"sparkle",0.35),(38.5,"whoosh",0.35),(39.12,"boom",0.3),(39.12,"pop",0.4)]+[
    (42.62+i*0.07,"tick",0.22) for i in range(10)]+[
    (44.667,"whoosh",0.3),(45.71,"pop",0.4),(46.5,"tick",0.35),(48.9,"sparkle",0.4),
    (50.27,"whoosh",0.3),(50.6,"pop",0.3)]+[(52.95+i*0.07,"type",0.35) for i in range(8)]+[
    (53.6,"pop",0.35),(54.0,"pop",0.45),(56.37,"boom",0.25),(57.2,"whoosh",0.3),(57.5,"sparkle",0.35)]
inputs=["-i",src,"-i",A+"music.wav"]; fl=[]
for i,(t,k,v) in enumerate(EV):
    inputs+=["-i",A+k+".wav"]; d=int(t*1000)
    fl.append(f"[{i+2}:a]adelay={d}|{d},volume={v}[s{i}]")
n=len(EV)
fl.append("".join(f"[s{i}]" for i in range(n))+f"amix=inputs={n}:normalize=0[sfx]")
fl.append("[0:a]asplit=2[v][vsc]")
fl.append("[1:a]volume=-10dB[mu]")
fl.append("[mu][vsc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=350:makeup=1[mud]")
fl.append("[v][mud][sfx]amix=inputs=3:normalize=0:duration=first[m]")
base=";".join(fl)
r=subprocess.run(["ffmpeg","-hide_banner","-y",*inputs,"-filter_complex",base+";[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]","-map","[o]","-f","null","-"],capture_output=True,text=True)
j=json.loads(re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}",r.stderr,re.S)[-1])
ln=f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
r=subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",base+f";[m]{ln},aresample=48000[o]","-map","0:v","-map","[o]","-c:v","libx264","-preset","slow","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",dst],capture_output=True,text=True)
print(r.stderr[-800:] or "ok", j['input_i'])
