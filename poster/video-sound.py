"""Synthesise the soundtrack for video-2027 (no samples). usage: python3 video-sound.py OUT.wav"""
import numpy as np,wave,sys
SR=48000;D=10;N=SR*D;rng=np.random.default_rng(3);mix=np.zeros((N,2));wet=np.zeros((N,2))
def add(s,t,g=1,pan=0,rev=.3):
    i=int(t*SR);s=s[:max(0,N-i)];st=np.stack([s*np.cos((pan+1)*np.pi/4),s*np.sin((pan+1)*np.pi/4)],1)*g
    mix[i:i+len(s)]+=st;wet[i:i+len(s)]+=st*rev
T=lambda d:np.arange(int(d*SR))/SR
def band(n,lo,hi):
    f=np.fft.rfft(rng.normal(0,1,n));q=np.fft.rfftfreq(n,1/SR);f*=np.exp(-.5*(np.log2(np.maximum(q,1)/np.sqrt(lo*hi))/(np.log2(hi/lo)/2))**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
def whoosh(d,lo,hi):x=band(int(d*SR),lo,hi);t=np.linspace(0,1,len(x));return x*np.sin(np.pi*t**1.6)**2
def thud(f=70,d=.5):t=T(d);return np.sin(2*np.pi*(f*t+f*1.1*(1-np.exp(-t*28))/28))*np.exp(-t*9)*np.minimum(1,t*400)
def bell(f,d=2.2):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2.2),(2,.45,3.6),(3.01,.2,6),(5.4,.08,11)))*np.minimum(1,t*600)
def pad(fs,d,a,r):
    t=T(d);e=np.minimum(1,t/a)*np.minimum(1,(d-t)/r);return sum(np.sin(2*np.pi*f*c*t+rng.random()*6)*h for f in fs for c,h in((.997,1),(1.003,1),(2,.22)))*e/len(fs)
for t,p in((.25,-.5),(.72,0),(1.25,.1),(1.55,.5)):add(whoosh(.5,500,2600),t,.10,p)
for t,p,f in((.62,-.4,78),(1.3,0,70),(1.95,.3,74)):add(thud(f),t,.30,p)
rise=band(int(.95*SR),900,6000)*np.linspace(0,1,int(.95*SR))**3;add(rise,2.02,.14)
add(thud(48,1.4),2.96,.75,0,.4);add(whoosh(.9,1500,8000)[::-1],2.95,.07)
add(pad((146.83,220,293.66),3.1,1.2,.5),0,.055)                       # D5, open
add(pad((146.83,185,220,293.66,369.99),7.0,.15,2.6),2.96,.085)         # D major on the turn
for f,p in((587.33,-.3),(739.99,.3),(880,0)):add(bell(f),3.1,.085,p,.6)
for i,f in enumerate((587.33,659.25,739.99,880,987.77,880,1174.66,1108.73)):add(bell(f,1.4),4.05+i*.09,.030,(-1)**i*.4,.6)
for i,f in enumerate((880,1174.66,1479.98)):add(bell(f),5.62+i*.11,.065,(i-1)*.4,.6)
for i in range(14):add(bell(2349+rng.random()*2600,.8),6.75+i*.075,.009,i/7-1,.8)
L=int(2.2*SR);ir=rng.normal(0,1,(L,2))*np.exp(-T(2.2)*3.2)[:,None];M=N+L
rv=np.stack([np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N] for c in(0,1)],1)*.022
o=mix+rv;o*=np.minimum(1,(D-np.arange(N)/SR)/.8)[:,None];o=np.tanh(o/np.abs(o).max()*1.25)*.84
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype('<i2').tobytes())
