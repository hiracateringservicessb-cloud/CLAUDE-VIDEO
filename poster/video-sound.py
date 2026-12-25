"""Synthesise the soundtrack for video-2027: 120 BPM, kompang build-up, drop at 3.0 s when 2026 turns to 2027.
No samples, so no licence to clear. usage: python3 video-sound.py OUT.wav"""
import numpy as np,wave,sys
SR=48000;D=10;N=SR*D;rng=np.random.default_rng(27)
bus={k:np.zeros((N,2)) for k in('drum','music','fx')};wet=np.zeros((N,2))
def add(s,t,g=1,pan=0,rev=.15,b='fx'):
    i=max(0,int(t*SR));s=s[:max(0,N-i)];st=np.stack([s*np.cos((pan+1)*np.pi/4),s*np.sin((pan+1)*np.pi/4)],1)*g*1.414
    bus[b][i:i+len(s)]+=st;wet[i:i+len(s)]+=st*rev
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=0):
    n=len(x);f=np.fft.rfft(x,2*n);q=np.fft.rfftfreq(2*n,1/SR)
    if hi:f/=np.sqrt(1+(q/hi)**6)
    if lo:f*=np.sqrt((q/lo)**4/(1+(q/lo)**4))
    return np.fft.irfft(f,2*n)[:n]
noise=lambda d:rng.normal(0,.35,int(d*SR));att=lambda t,a=.001:np.minimum(1,t/a)
def kick(d=.38):t=T(d);return np.tanh(1.8*np.sin(2*np.pi*(48*t+130*(1-np.exp(-t*34))/34))*np.exp(-t*8.5))*att(t)+filt(noise(d),2500)*np.exp(-t*260)*.5
def clap():
    t=T(.3);e=sum(np.exp(-np.maximum(0,t-o)*(170 if o<.02 else 19))*(t>=o)*(.6 if o<.02 else 1) for o in(0,.009,.018,.027));return filt(noise(.3),900,7000)*e
def hat(k=55):t=T(.16);return filt(noise(.16),7500)*np.exp(-t*k)
def crash(d=2.6):t=T(d);return filt(noise(d),3500)*(np.exp(-t*1.9)+.8*np.exp(-t*14))*att(t)
def snare():t=T(.18);return filt(noise(.18),1200,9000)*np.exp(-t*26)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*32)
def drum_skin(f,k,slap,d=.32):
    t=T(d);x=sum(a*np.sin(2*np.pi*f*r*(t+.004*(1-np.exp(-t*60)))) *np.exp(-t*k*(1+.5*r)) for r,a in((1,1),(1.59,.55),(2.14,.4),(2.65,.22),(3.5,.12)))
    return (x+filt(noise(d),1800,8000)*np.exp(-t*95)*slap)*att(t,.0006)
def kompang(kind,t,g):  # three players, a few ms apart
    for p,o in((-.55,0),(.05,.006),(.6,.011)):
        o+=rng.uniform(0,.003);f=rng.uniform(.97,1.03)
        s=drum_skin(150*f,11,1.1) if kind=='b' else drum_skin(395*f,30,3.2,.2)
        add(s,t+o,g*(.62 if kind=='b' else .60),p,.22,'drum')
saw=lambda f,t,ph:2*((f*t+ph)%1)-1
def stack(fs,d,cut,dec=0,side=0):
    t=T(d);x=sum(saw(f*c,t,rng.random()) for f in fs for c in(.992,.997,1,1.004,1.009))/(5*len(fs))**.5
    bright=filt(x,120,cut);dark=filt(x,120,cut*.3);e=np.exp(-t*dec) if dec else 1
    return (bright*e+dark*(1-e if dec else 0)*.9)*att(t,.004)*np.minimum(1,(d-t)/.03)
def pluck(f,d=.45):t=T(d);return (filt(saw(f,t,0)+.6*saw(f*2.003,t,.3),200,4200)*np.exp(-t*11)+.5*np.sin(2*np.pi*f*2*t)*np.exp(-t*7))*att(t,.002)
def bell(f,d=1.8):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2.6),(2,.5,4),(3.01,.25,7),(5.4,.12,12)))*att(t,.0015)
def boom(d=2):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*(38*t+75*(1-np.exp(-t*13))/13))*np.exp(-t*2.6))*att(t)+filt(noise(d),0,900)*np.exp(-t*6)*.9
def firework(t,g,p):  # bang, then crackle
    add(filt(noise(1.1),0,1500)*np.exp(-T(1.1)*7),t,g*.8,p,.7);add(filt(noise(.3),900)*np.exp(-T(.3)*30),t,g*.45,p,.5)
    for _ in range(46):
        o=.18+rng.gamma(2,.17);add(filt(noise(.03),3000)*np.exp(-T(.03)*190),t+o,g*rng.uniform(.12,.42)*np.exp(-o*1.1),np.clip(p+rng.normal(0,.4),-1,1),.4)
def whistle(t,d,g,p):x=T(d);f=900+1500*(x/d)**.7;add(np.sin(2*np.pi*np.cumsum(f+18*np.sin(2*np.pi*27*x))/SR)*np.sin(np.pi*(x/d)**.8)**.7,t,g,p,.5)
def whoosh(t,d,g,p):
    x=np.linspace(0,1,int(d*SR));n=noise(d);add((filt(n,300,1200)*(1-x)+filt(n,1500,7000)*x)*np.sin(np.pi*x**1.7)**2,t,g,p,.25)
# ---- build-up 0-2.88 s: kompang gets busier, clock counts 3-2-1
for bar,pat in((0,'b.....p.b..p..p.'),(2,'b.pb.pp.ppppppp.')):
    for i,c in enumerate(pat):
        t=bar+i*.125
        if c!='.' and t<2.85:kompang(c,t,.55+.5*t/3)
for t,g in((.25,.4),(.7,.45),(1.25,.4),(1.55,.45)):whoosh(t,.45,g,-.5+t*.6)
for t in(.6,1.3,2.0):add(boom(.45),t,.15,0,.3)
for i,t in enumerate((1.5,2,2.5)):add(bell(880,.5),t,.20,0,.35);add(filt(noise(.04),2500)*np.exp(-T(.04)*160),t,.5,.2)
for i in range(14):add(snare(),1.98+.875*(i/14)**.82,.10+.022*i,0,.12,'drum')
r=T(1.85);add((filt(noise(1.85),1200,9000)*.5+.22*saw(1,np.cumsum(110*2**(r/1.85*2.6))/SR,0))*(r/1.85)**2.4,1.03,.42,0,.25)
add(stack((73.42,110,146.83),2.85,700)*(T(2.85)/2.85)**1.3,0,.11,0,.2,'music')
whistle(2.2,.62,.07,.4)
# ---- the drop: 3.0-8.0 s
add(boom(),2.985,.55,0,.35);add(crash(),2.985,.5,-.2,.4);firework(3.0,.95,.35);firework(3.32,.5,-.6)
chords=[(146.83,220,293.66,369.99),(110,220,277.18,329.63),(123.47,246.94,293.66,369.99),(98,246.94,293.66,392)] # D A Bm G
kicks=[3+i*.5 for i in range(10)]
for i in range(5):
    c=chords[i%4] if i<4 else (110,220,277.18,440);t0=3+i
    for o,d,g in((0,.36,1),(.375,.22,.8),(.75,.23,.85)):add(stack(c[1:]+(c[1]*2,),d,5200,5),t0+o,.19*g,0,.3,'music')
    for k in range(8):
        x=T(.12);f=c[0]/2 if c[0]>100 else c[0];add(np.tanh(1.6*(np.sin(2*np.pi*f*x)+.35*filt(saw(f,x,0),0,600)))*np.minimum(1,(.12-x)/.02)*att(x,.003),t0+k*.125,.17 if k%4 else .07,0,0,'music')
for t in kicks:add(kick(),t,.62,0,.03,'drum')
for i in range(5):add(clap(),3.5+i,.60,0,.25,'drum')
for i in range(20):add(hat(28 if i%2 else 70),3+i*.25,.24 if i%2 else .14,.3,.05,'drum')
for bar in(3,5,7):
    for i,c in enumerate('b.pp.pb.p.pb.pp.'):
        if c!='.' and bar+i*.125<7.95:kompang(c,bar+i*.125,.62)
mel=[(0,1174.66),(.375,1479.98),(.75,1760),(1,1661.22),(1.375,1318.51),(1.75,1108.73),(2,1479.98),(2.375,1174.66),(2.75,1479.98),(3,1567.98),(3.375,1479.98),(3.75,1318.51),(4,1318.51),(4.25,1479.98),(4.5,1661.22),(4.75,1760)]
for i,(o,f) in enumerate(mel):
    add(pluck(f/2),3+o,.25,(-1)**i*.3,.35,'music');add(bell(f,.7),3+o,.075,(-1)**i*.45,.5,'music')
for t,p,g in((4.5,-.7,.35),(5.98,.65,.42)):whistle(t-.55,.5,.03,p);firework(t,g,p)
for i,f in enumerate((1174.66,1479.98,1760,2349.3)):add(bell(f),5.62+i*.07,.13,(i-1.5)*.35,.5)
for i in range(20):add(bell(2349.3*2**(i*.055),.6),6.7+i*.06,.02+.001*i,i/10-1,.6)
for i in range(8):add(snare(),7.5+i*.0625,.12+.035*i,0,.12,'drum')
whoosh(7.4,.62,.5,0)
# ---- final hit
add(boom(),7.99,.50,0,.4);add(crash(),7.99,.5,.2,.5);add(kick(),8,.6,0,.05,'drum');kompang('b',8,1.1);kompang('p',8,.8)
add(stack((146.83,220,293.66,369.99,587.33),1.9,5200,1.8)*np.exp(-T(1.9)*1.5),8,.22,0,.55,'music')
for f,p in((1174.66,-.4),(1479.98,.4),(1760,0)):add(bell(f,2),8,.10,p,.6)
firework(8.05,.75,-.45);firework(8.5,.5,.6)
# ---- mix: music ducks under the kick, stereo reverb, tail fade
tt=np.arange(N)/SR;duck=np.ones(N)
for t in kicks:x=tt-t;duck=np.minimum(duck,np.where(x>=0,1-.62*np.exp(-np.maximum(x,0)*9),1))
L=int(1.6*SR);ir=rng.normal(0,1,(L,2))*np.exp(-T(1.6)*4.6)[:,None];M=N+L
rv=np.stack([filt(np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N],250,7500) for c in(0,1)],1)*.013
o=bus['drum']+bus['music']*duck[:,None]*1.25+bus['fx']+rv
gap=np.where((tt>2.885)&(tt<2.98),.06,1);gap=np.convolve(gap,np.ones(480)/480,'same');o*=gap[:,None]  # breath before the drop
o*=(np.minimum(1,(D-tt)/1.1)**1.5)[:,None]
for k in('drum','music','fx'):print(k,'rms',[round(float(np.sqrt((bus[k][int(a*SR):int(b*SR)]**2).mean())),3) for a,b in((0,1.5),(1.5,2.9),(3,5.5),(5.5,8),(8,10))])
print('reverb rms',round(float(np.sqrt((rv**2).mean())),3))
low=np.stack([filt(o[:,c],0,95) for c in(0,1)],1);o=o-.35*low;o=np.stack([filt(o[:,c],32) for c in(0,1)],1)  # phone speakers: less sub
o=np.tanh(o*1.15);o/=np.abs(o).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype('<i2').tobytes())
