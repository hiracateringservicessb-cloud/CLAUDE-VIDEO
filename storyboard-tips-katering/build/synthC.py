# Procedural (royalty-free) music bed + SFX for Tips Katering Versi C.
import numpy as np, wave, sys
SR=48000
def save(name,x):
    x=np.asarray(x,dtype=np.float64)
    if x.ndim==1: x=np.stack([x,x],1)
    pk=np.abs(x).max()
    if pk>0.99: x=x*0.99/pk
    w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
rng=np.random.default_rng(7)
def env(n,a,d,s=0.0):
    t=np.arange(n)/SR
    e=np.where(t<a,t/max(a,1e-4),np.exp(-(t-a)/max(d,1e-4)))
    return e*(1-s)+s if s else e
def lp(x,fc):
    # one-pole lowpass (applied twice)
    a=np.exp(-2*np.pi*fc/SR); y=np.empty_like(x); z=0.0
    for _ in range(2):
        out=np.empty_like(x); z=0.0
        for i in range(len(x)): z=(1-a)*x[i]+a*z; out[i]=z
        x=out
    return x
def lp_fast(x,fc):
    from scipy.signal import butter,lfilter
    b,a=butter(2,fc/(SR/2)); return lfilter(b,a,x)
def hp_fast(x,fc):
    from scipy.signal import butter,lfilter
    b,a=butter(2,fc/(SR/2),'high'); return lfilter(b,a,x)
def bp_fast(x,f1,f2):
    from scipy.signal import butter,lfilter
    b,a=butter(2,[f1/(SR/2),f2/(SR/2)],'band'); return lfilter(b,a,x)
mtof=lambda m:440*2**((m-69)/12)

TOTAL=float(sys.argv[1]) if len(sys.argv)>1 else 58.3
DROP=2.7; STOP=53.87
BPM=112; B=60/BPM; BAR=4*B
N=int((TOTAL+1)*SR); L=np.zeros(N); R=np.zeros(N)
def add(x,t,pan=0.0,g=1.0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    x=x[:N-i]*g; L[i:i+len(x)]+=x*(1-pan)/1.0 if pan>0 else x; R[i:i+len(x)]+=x*(1+pan) if pan<0 else x
# --- instruments
def kick():
    n=int(0.35*SR); t=np.arange(n)/SR
    f=45+80*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*9)*0.9
def clap():
    n=int(0.22*SR); x=rng.standard_normal(n); x=bp_fast(x,900,3500)
    t=np.arange(n)/SR; e=np.exp(-t*22)+0.6*np.exp(-np.maximum(t-0.012,0)*30)*(t>0.012)
    return x*e*0.5
def hat(open_=False):
    n=int((0.18 if open_ else 0.05)*SR); x=hp_fast(rng.standard_normal(n),7000)
    return x*env(n,0.001,0.06 if open_ else 0.015)*0.22
def pluck(m,dur=0.35,bright=1.0):
    n=int(dur*SR); t=np.arange(n)/SR; f=mtof(m)
    x=np.sin(2*np.pi*f*t)+0.35*bright*np.sin(2*np.pi*2*f*t)*np.exp(-t*14)+0.12*bright*np.sin(2*np.pi*3*f*t)*np.exp(-t*20)
    return x*env(n,0.003,0.16)*0.16
def bass(m,dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=mtof(m)
    x=np.sign(np.sin(2*np.pi*f*t))*0.25+np.sin(2*np.pi*f*t)
    x=lp_fast(x,420)
    e=np.minimum(1,t/0.005)*np.exp(-t*3.0)
    return x*e*0.33
def pad(ms,dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for m in ms:
        f=mtof(m)
        for dt in (-0.12,0.12):
            x+=((2*((f*(1+dt/100)*t)%1))-1)
    x=lp_fast(x,1300)/len(ms)/2
    e=np.minimum(1,t/0.25)*np.minimum(1,(dur-t)/0.3).clip(0,1)
    return x*e*0.12
# progression F G Em Am  (IV V iii vi in C)
PROG=[(53,[65,69,72]),(55,[67,71,74]),(52,[64,67,71]),(57,[69,72,76])]
ARP=[0,1,2,1, 2,1,0,1, 0,1,2,1, 2,0,1,2]
# --- intro (0..DROP): ticking clock + low drone + riser
t=0.0
while t<DROP-0.05:
    n=int(0.04*SR); tt=np.arange(n)/SR
    tk=hp_fast(rng.standard_normal(n),2500)*np.exp(-tt*120)*0.35
    add(tk,t,pan=0.3 if int(t/ (B/1))%2 else -0.3); t+=B/2
add(pad([41,48,53],DROP+0.2),0,g=1.3)
n=int(DROP*SR); tt=np.arange(n)/SR
rs=bp_fast(rng.standard_normal(n),600,6000)*(tt/DROP)**2.2*0.18
add(rs,0)
# impact at drop
add(kick()*1.2,DROP); 
n=int(1.2*SR); tt=np.arange(n)/SR; add(lp_fast(rng.standard_normal(n),2500)*np.exp(-tt*4)*0.12,DROP)
# --- main groove DROP..STOP
bar=0; t0=DROP
while t0<STOP:
    root,ch=PROG[bar%4]
    for beat in range(4):
        tb=t0+beat*B
        if tb>=STOP: break
        add(kick(),tb,g=0.85)
        if beat in (1,3): add(clap(),tb)
        add(hat(),tb+B/2, pan=0.2)
        add(hat(),tb+B/4, pan=-0.2, g=0.5); add(hat(),tb+3*B/4,pan=-0.2,g=0.5)
        # bass 8ths
        for k in range(2):
            m=root-12+(12 if (beat==3 and k==1) else 0)
            add(bass(m,B/2*0.95),tb+k*B/2)
    # arps 16ths
    for k in range(16):
        tk=t0+k*B/4
        if tk>=STOP: break
        m=ch[ARP[k]]+12
        add(pluck(m),tk,pan=(0.35 if k%2 else -0.35))
    add(pad([x for x in ch],BAR),t0)
    bar+=1; t0+=BAR
# tape-stop at STOP: resample last 0.6s slowing down
i0=int((STOP-0.6)*SR); i1=int(STOP*SR)
for ch_ in (L,R):
    seg=ch_[i0:i1+int(0.6*SR)].copy()
    n=int(0.9*SR); rate=np.linspace(1,0.05,n); pos=np.cumsum(rate); pos=pos[pos<len(seg)-1]
    y=np.interp(pos,np.arange(len(seg)),seg)*np.linspace(1,0,len(pos))
    ch_[i0:]=0; ch_[i0:i0+len(y)]=y
# outro sting (light) at TOTAL-1.6
for j,m in enumerate([72,76,79,84]): add(pluck(m,0.9,0.6)*1.5,TOTAL-1.7+j*0.09)
mus=np.stack([L,R],1)[:int(TOTAL*SR)]
save('music.wav',mus)
# --- SFX
def whoosh(d=0.45):
    n=int(d*SR); t=np.arange(n)/SR; x=rng.standard_normal(n)
    from scipy.signal import butter,lfilter
    y=np.zeros(n); seg=int(0.01*SR)
    for i in range(0,n,seg):
        fc=300+5000*np.sin(np.pi*i/n)**2
        b,a=butter(2,[fc*0.5/(SR/2),min(fc*1.6,23000)/(SR/2)],'band'); y[i:i+seg]=lfilter(b,a,x[i:i+seg])
    return y*np.sin(np.pi*t/d)**1.5*0.6
save('whoosh.wav',whoosh())
n=int(0.9*SR); t=np.arange(n)/SR; f=38+70*np.exp(-t*12)
boom=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.5)+lp_fast(rng.standard_normal(n),900)*np.exp(-t*10)*0.4
save('boom.wav',boom*0.9)
n=int(0.03*SR); t=np.arange(n)/SR
save('type.wav',bp_fast(rng.standard_normal(n),1500,6000)*np.exp(-t*180)*0.6)
n=int(0.8*SR); t=np.arange(n)/SR
spark=sum(np.sin(2*np.pi*mtof(m)*t)*np.exp(-t*(5+i*2))*np.minimum(1,t/0.004)*(t>i*0.06) for i,m in enumerate([88,91,95,100]))
save('sparkle.wav',spark*0.25)
print("ok",mus.shape[0]/SR)
