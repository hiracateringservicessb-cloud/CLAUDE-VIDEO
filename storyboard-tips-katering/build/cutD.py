import subprocess, json, re, sys, os
R="raw/"  # folder footage asal
E="editD/"
# id, file, in, out, zoom, anchorY(0..1), grade
SEG=[
 ("d01_hook","IMG_1893.MOV",0.40,3.10,1.00,0.5,"ip",0.5),
 ("d02_intro","IMG_1868.mov",3.15,7.00,1.00,0.5,"ip",0.5),
 ("d03_jawab","IMG_1874.mov",9.90,23.05,1.00,0.5,"ip",0.5),
 ("d04_darab","DJI_20260717_090953_312_video.mp4",28.00,37.00,1.20,0.28,"dji",0.5),
 ("d05a_semua","DJI_20260717_090953_312_video.mp4",38.75,40.25,1.20,0.28,"dji",0.5),
 ("d05b_takdatang","DJI_20260717_090953_312_video.mp4",43.40,46.30,1.35,0.28,"dji",0.5),
 ("d06_tolak","DJI_20260717_090953_312_video.mp4",53.50,58.25,1.20,0.28,"dji",0.5),
 ("d08_promo","DJI_20260717_092114_075_video.mp4",7.90,14.05,1.15,0.35,"dji",0.5),
 ("d09_jalan","DJI_20260717_091823_019_video.mp4",0.00,5.60,1.00,0.5,"dji",0.5),
 ("d10_komen","DJI_20260717_092611_045_video.mp4",1.20,4.80,1.10,0.35,"dji",0.5),
]
def run(c): 
    r=subprocess.run(c,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
    return r
def lufs(f):
    r=subprocess.run(["ffmpeg","-nostats","-i",f,"-af","ebur128","-f","null","-"],capture_output=True,text=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS",r.stderr)[-1])
out=[]
for sid,f,a,b,z,ay,g,ax in SEG:
    d=b-a
    base_g="colorbalance=rs=0.02:bs=-0.03:rm=0.02:bm=-0.02:rh=0.03:gh=0.01:bh=-0.04,curves=master='0/0.035 0.5/0.5 1/0.96'"
    grade=("eq=contrast=1.02:saturation=0.88:gamma=1.03," if g=="dji" else "eq=contrast=1.02:saturation=0.94,")+base_g
    vf=(f"crop=iw/{z}:ih/{z}:(iw-iw/{z})*{ax}:(ih-ih/{z})*{ay},scale=1080:1920:flags=lanczos,fps=30,{grade},format=yuv420p,setsar=1")
    af=f"highpass=f=80,afftdn=nf=-28,aresample=48000,afade=t=in:d=0.02,afade=t=out:st={d-0.04:.3f}:d=0.04"
    tmp=E+sid+"_t.mp4"
    run(["ffmpeg","-y","-v","error","-ss",str(a),"-i",R+f,"-t",f"{d:.3f}","-vf",vf,"-af",af,"-ac","2","-c:v","libx264","-preset","medium","-crf","16","-c:a","pcm_s16le","-f","mov",tmp])
    L=lufs(tmp); gain=-15.5-L
    run(["ffmpeg","-y","-v","error","-i",tmp,"-c:v","copy","-af",f"volume={gain:.2f}dB","-c:a","aac","-b:a","192k",E+sid+".mp4"])
    os.remove(tmp); out.append((sid,d)); print(sid,f"{d:.2f}s","LUFS",L,"gain",round(gain,1),flush=True)
run(["ffmpeg","-y","-v","error","-f","lavfi","-i","color=c=black:s=1080x1920:r=30:d=3.5","-f","lavfi","-i","anullsrc=r=48000:cl=stereo","-t","3.5","-c:v","libx264","-crf","16","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k",E+"d11_end.mp4"])
out.append(("d11_end",3.5))
open(E+"list.txt","w").write("".join(f"file '{E}{s}.mp4'\n" for s,_ in out))
json.dump(out,open(E+"segs.json","w"))
run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",E+"list.txt","-c","copy",E+"base.mp4"])
print("total",sum(d for _,d in out))
