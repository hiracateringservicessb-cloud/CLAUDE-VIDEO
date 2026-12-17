import subprocess, json, re, sys, os
R="/tmp/claude-0/s/457590723821/scratchpad/raw/"
E="/tmp/claude-0/s/457590723821/scratchpad/edit/"
LOGO="/home/user/CLAUDE-VIDEO/remotion/out/hira-logo-reveal-9x16.mp4"
# id, file, in, out, zoom, anchorY(0..1), grade
SEG=[
 ("01_hook","IMG_1893.MOV",0.40,3.10,1.00,0.5,"ip"),
 ("02_intro","DJI_20260717_085802_395_video.mp4",0.00,12.00,1.00,0.5,"dji"),
 ("03a_tajuk","IMG_1873.mov",1.30,3.55,1.00,0.5,"ip"),
 ("03b_tajuk","IMG_1873.mov",4.85,7.45,1.15,0.35,"ip"),
 ("04_senarai","IMG_1874.mov",9.90,23.05,1.00,0.5,"ip"),
 ("05_darab","DJI_20260717_090953_312_video.mp4",28.00,37.60,1.00,0.5,"dji"),
 ("06a_tolak","DJI_20260717_090953_312_video.mp4",38.75,46.45,1.00,0.5,"dji"),
 ("06b_tolak","DJI_20260717_090953_312_video.mp4",53.50,58.25,1.18,0.32,"dji"),
 ("07a_nasihat","DJI_20260717_091206_648_video.mp4",1.45,6.95,1.00,0.5,"dji"),
 ("07b_nasihat","DJI_20260717_091206_648_video.mp4",22.90,32.90,1.12,0.35,"dji"),
 ("08a_promo","DJI_20260717_092114_075_video.mp4",2.55,6.60,1.00,0.5,"dji"),
 ("08b_promo","DJI_20260717_092114_075_video.mp4",7.90,21.20,1.10,0.40,"dji"),
 ("09_cta","DJI_20260717_092611_045_video.mp4",1.20,4.80,1.00,0.5,"dji"),
]
def run(c): 
    r=subprocess.run(c,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
    return r
def lufs(f):
    r=subprocess.run(["ffmpeg","-nostats","-i",f,"-af","ebur128","-f","null","-"],capture_output=True,text=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS",r.stderr)[-1])
out=[]
for sid,f,a,b,z,ay,g in SEG:
    d=b-a
    grade="eq=contrast=1.06:saturation=1.12:gamma=0.97" if g=="dji" else "eq=saturation=1.04"
    vf=(f"crop=iw/{z}:ih/{z}:(iw-iw/{z})/2:(ih-ih/{z})*{ay},scale=1080:1920:flags=lanczos,fps=30,{grade},format=yuv420p,setsar=1")
    af=f"highpass=f=80,afftdn=nf=-28,aresample=48000,afade=t=in:d=0.02,afade=t=out:st={d-0.04:.3f}:d=0.04"
    tmp=E+sid+"_t.mp4"
    run(["ffmpeg","-y","-v","error","-ss",str(a),"-i",R+f,"-t",f"{d:.3f}","-vf",vf,"-af",af,"-ac","2","-c:v","libx264","-preset","medium","-crf","16","-c:a","pcm_s16le","-f","mov",tmp])
    L=lufs(tmp); gain=-15.5-L
    run(["ffmpeg","-y","-v","error","-i",tmp,"-c:v","copy","-af",f"volume={gain:.2f}dB","-c:a","aac","-b:a","192k",E+sid+".mp4"])
    os.remove(tmp); out.append((sid,d)); print(sid,f"{d:.2f}s","LUFS",L,"gain",round(gain,1),flush=True)
# logo end card
run(["ffmpeg","-y","-v","error","-ss","2.4","-i",LOGO,"-f","lavfi","-i","anullsrc=r=48000:cl=stereo","-t","3.6","-vf","fps=30,format=yuv420p,setsar=1","-map","0:v","-map","1:a","-c:v","libx264","-crf","16","-c:a","aac","-b:a","192k",E+"10_logo.mp4"])
out.append(("10_logo",3.6))
open(E+"list.txt","w").write("".join(f"file '{E}{s}.mp4'\n" for s,_ in out))
json.dump(out,open(E+"segs.json","w"))
run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",E+"list.txt","-c","copy",E+"base.mp4"])
print("total",sum(d for _,d in out))
