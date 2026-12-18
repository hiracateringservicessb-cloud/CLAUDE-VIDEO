# Final mix for Versi D: voice (from render) + ElevenLabs music bed ducked under the voice,
# music fades out at the end; two-pass loudnorm to -14 LUFS.
import subprocess, json, re, sys, os
A=os.path.dirname(os.path.abspath(__file__))+"/"
src, dst = sys.argv[1], sys.argv[2]
dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src],capture_output=True,text=True).stdout)
inputs=["-i",src,"-i",A+"musicD.mp3"]
fl=["[0:a]asplit=2[v][vsc]",
    f"[1:a]aresample=48000,atrim=0:{dur:.3f},volume=-11dB,afade=t=in:d=0.3,afade=t=out:st={dur-1.2:.3f}:d=1.2[mu]",
    "[mu][vsc]sidechaincompress=threshold=0.025:ratio=4:attack=25:release=450[mud]",
    "[v][mud]amix=inputs=2:normalize=0:duration=first[m]"]
base=";".join(fl)
r=subprocess.run(["ffmpeg","-hide_banner","-y",*inputs,"-filter_complex",base+";[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]","-map","[o]","-f","null","-"],capture_output=True,text=True)
j=json.loads(re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}",r.stderr,re.S)[-1])
ln=f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
r=subprocess.run(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",base+f";[m]{ln},aresample=48000[o]","-map","0:v","-map","[o]","-c:v","libx264","-preset","slow","-crf","19","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",dst],capture_output=True,text=True)
print(r.stderr[-800:] or "ok", j['input_i'])
