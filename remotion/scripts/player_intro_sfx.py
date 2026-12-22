"""Synthesised sound for PlayerIntro (no samples, no licensed music). usage: player_intro_sfx.py out.wav"""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; N=int(126/30*SR); out=np.zeros(N); rng=np.random.default_rng(7)
def flt(x,kind,fc): return sosfilt(butter(2,fc,kind,fs=SR,output='sos'),x)
def add(frame,x,g):
    i=int(frame/30*SR); x=x[:N-i]; out[i:i+len(x)]+=g*x
def t(d): return np.arange(int(d*SR))/SR
def kick(d=.35,f0=150,f1=46): u=t(d); return np.sin(2*np.pi*(f1*u+(f0-f1)*.035*(1-np.exp(-u/.035))))*np.exp(-u/(d*.38))
def noise(d): return rng.standard_normal(int(d*SR))
u=t(126/30); out+=.05*flt(rng.standard_normal(N),'lowpass',160)*3                     # rumble
for k in rng.integers(0,N-400,50): out[k:k+300]+=rng.uniform(.02,.07)*rng.standard_normal(300)*np.exp(-np.arange(300)/45)  # ember crackle
def hit(f,g):                                                                             # cut: sub drop + noise burst
    w=t(1.2); add(f,np.sin(2*np.pi*(38*w+3*(1-np.exp(-w/.08))))*np.exp(-w/.4),.75*g)
    add(f,flt(noise(1.0),'lowpass',5500)*np.exp(-t(1.0)/.18),.32*g)
def whoosh(f,d,g):
    r=t(d/30); add(f,flt(noise(d/30),'bandpass',[500,7000])[:len(r)]*(r/r[-1])**2.5,g)
for i in range(8):                                                                        # one tick per giant letter
    f=i*42/8; add(f,flt(noise(.07),'highpass',1800)*np.exp(-t(.07)/.014),.10+.02*i); add(f,kick(.12,240+25*i,110),.16+.02*i)
for b in (0,14,28): add(b,kick(.3),.5)
r=t(28/30); add(14,np.sin(2*np.pi*(180*r+300*r**2))*(r/r[-1])**2,.10); whoosh(14,28,.26); whoosh(60,10,.16); whoosh(88,10,.16)
hit(42,1); hit(70,.6); hit(98,.75)
for b in range(42,126,14):
    add(b,kick(),.75); add(b+10.5,kick(.22),.45)
    add(b+7,flt(noise(.18),'bandpass',[900,5000])*np.exp(-t(.18)/.05),.26)
    for h in (0,3.5,7,10.5): add(b+h,flt(noise(.05),'highpass',7000)*np.exp(-t(.05)/.012),.11)
out[-4000:]*=np.linspace(1,0,4000); out=np.tanh(out*1.15); out*=.89/abs(out).max()
wavfile.write(sys.argv[1],SR,(np.stack([out,out],1)*32767).astype(np.int16))
