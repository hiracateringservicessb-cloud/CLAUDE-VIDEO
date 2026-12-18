# Versi E cut: Kak Sam's most fluent words, stutters/pauses removed word by word,
# then short breathing pauses (frozen frame + silence) so each point lands.
# Run from the work dir holding raw/, words*.json (or set TIPS_WORK). Writes editE/.
import json, subprocess, numpy as np, os, sys
S=os.environ.get('TIPS_WORK', '.') + '/'; R=S+'raw/'; E=S+'editE/'
W={}
for f in ['words.json','words2.json','words3.json']: W.update(json.load(open(S+f)))
CLIP={'1893':'IMG_1893.MOV','1868':'IMG_1868.mov','0953':'DJI_20260717_090953_312_video.mp4','0811':'DJI_20260717_090811_357_video.mp4',
 '1206':'DJI_20260717_091206_648_video.mp4','2114':'DJI_20260717_092114_075_video.mp4','2611':'DJI_20260717_092611_045_video.mp4'}
# crop: cx, cy, w (fractions of display frame); output 1080x1350
CROP={'1893':(0.50,0.48,0.85),'1868':(0.55,0.34,0.85),'0953':(0.47,0.435,0.60),'0811':(0.44,0.47,0.48),
 '1206':(0.48,0.435,0.60),'2114':(0.525,0.50,0.40),'2611':(0.45,0.44,0.60)}
SEG=[ # id, clip, first word start, last word start, pause after (s) - pauses slow the pace so each point lands
 ('h','1893',0.48,2.72,0.55),
 ('i1','1868',3.80,6.40,0.3),('i2','1868',7.12,10.42,0.6),
 ('q1','0953',1.80,2.56,0),('q2','0953',3.08,3.26,0),('q3','0953',4.36,6.12,1.5),
 ('s1a','0811',8.16,12.20,0.15),('s1b','0953',20.80,22.34,0.8),
 ('s2a','0953',28.24,29.34,0),('s2b','0953',29.94,30.54,0.35),('s2c','0953',32.44,33.94,0.3),('s2d','0953',35.30,36.52,0.85),
 ('s3a','0953',40.44,40.44,0),('s3b','0953',43.52,43.52,0),('s3c','0953',44.54,46.02,0.55),
 ('w1','1206',9.52,12.48,0.15),('w2','1206',12.70,12.70,0),('w3','1206',14.76,15.54,0),('w4a','1206',16.60,18.14,0),('w4b','1206',18.82,19.90,0.35),('w5','1206',21.04,22.56,0.75),
 ('s3d','0953',53.64,57.66,0.9),('k1','0953',58.60,61.94,0),('k2','0953',62.86,62.98,0),
]
def words(c): return W[[k for k in W if k.startswith(CLIP[c].split('.')[0])][0]]
def load(c):
    p=E+'a_'+c+'.npy'
    if not os.path.exists(p):
        raw=subprocess.run(['ffmpeg','-v','error','-i',R+CLIP[c],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
        np.save(p,np.frombuffer(raw,np.float32))
    return np.load(p)
def env(a,t,sr=16000,win=0.02):
    i=int(t*sr); h=int(win*sr/2); s=a[max(0,i-h):i+h]; return float(np.sqrt(np.mean(s**2)+1e-12))
def snap(a,t,lo,hi):
    best=t;bv=1e9
    for x in np.arange(lo,hi,0.005):
        v=env(a,x)+abs(x-t)*0.002
        if v<bv: bv=v;best=x
    return best
plan=[];T=0
for sid,c,ws,we,gap in SEG:
    wl=words(c); a=load(c)
    i0=min(range(len(wl)),key=lambda i:abs(wl[i][0]-ws)); i1=min(range(len(wl)),key=lambda i:abs(wl[i][0]-we))
    s=wl[i0][0]; e=wl[i1][1]
    prev_end=wl[i0-1][1] if i0>0 else 0; nxt=wl[i1+1][0] if i1+1<len(wl) else e+0.4
    t0=snap(a,s-0.05,max(prev_end,s-0.25),s+0.02)
    t1=snap(a,e+0.06,e-0.04,min(nxt,e+0.30))
    # whisper stretches a word over a following pause: end where the voice really stops
    fr=np.array([env(a,x) for x in np.arange(wl[i1][0],t1,0.01)])
    thr=0.10*np.percentile([env(a,x) for x in np.arange(s,e,0.02)],90)
    run=0
    for q,v in enumerate(fr):
        if q*0.01<0.18: continue
        run=run+1 if v<thr else 0
        if run>=14:
            t1=min(t1,wl[i1][0]+(q-run)*0.01+0.08); break
    t1=t0+int((t1-t0)*30)/30; gap=round(gap*30)/30  # whole frames: keeps lips in sync after concat
    plan.append(dict(id=sid,clip=c,t0=round(t0,3),t1=round(t1,3),gap=gap,start=round(T,3),text=' '.join(w[2].strip() for w in wl[i0:i1+1]),
        words=[[round(T+w[0]-t0,3),w[2].strip()] for w in wl if w[0]>=t0-0.02 and w[0]<t1]))
    T+=t1-t0+gap
json.dump(plan,open(E+'planE.json','w'),indent=1)
for p in plan: print(p['id'],p['clip'],p['t0'],p['t1'],round(p['t1']-p['t0'],2),'|',p['text'])
print('TOTAL',round(T,2))
if '--render' in sys.argv:
    lst=open(E+'list.txt','w')
    for k,p in enumerate(plan):
        cx,cy,w=CROP[p['clip']]
        vf=(f"crop=iw*{w}:iw*{w}*1.25:iw*{cx}-iw*{w}/2:ih*{cy}-iw*{w}*1.25/2,scale=1080:1350:flags=lanczos,fps=30,"
            "eq=saturation=1.08:contrast=1.04,format=yuv420p")
        d=p['t1']-p['t0']; dv=d+p['gap']
        af=(f"aresample=48000,highpass=f=90,atrim=0:{d:.3f},afade=t=in:d=0.012,afade=t=out:st={d-0.02:.3f}:d=0.02,"
            f"apad=whole_dur={dv:.3f}")
        out=E+f'seg{k:02d}.mp4'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(p['t0']),'-t',f'{d:.3f}','-i',R+CLIP[p['clip']],'-vf',vf+(f",tpad=stop_mode=clone:stop_duration={p['gap']:.3f}" if p['gap'] else ''),'-af',af,
            '-frames:v',str(round(dv*30)),'-c:v','libx264','-crf','16','-preset','fast','-c:a','pcm_s16le','-ac','1',out.replace('.mp4','.mov')],check=True)
        lst.write(f"file '{out.replace('.mp4','.mov')}'\n")
    lst.close()
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',E+'list.txt','-c','copy',E+'catE.mov'],check=True)
