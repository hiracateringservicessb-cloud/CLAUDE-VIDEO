"""Synthesised sound for PlayerIntro (no samples, no licensed music). usage: player_intro_sfx.py out.wav"""
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; N=int(182/30*SR); out=np.zeros(N); rng=np.random.default_rng(7)
def flt(x,kind,fc): return sosfilt(butter(2,fc,kind,fs=SR,output='sos'),x)
def add(frame,x,g):
    i=int(frame/30*SR); x=x[:N-i]; out[i:i+len(x)]+=g*x
def t(d): return np.arange(int(d*SR))/SR
def kick(d=.35,f0=150,f1=46): u=t(d); return np.sin(2*np.pi*(f1*u+(f0-f1)*.035*(1-np.exp(-u/.035))))*np.exp(-u/(d*.38))
def noise(d): return rng.standard_normal(int(d*SR))
u=t(182/30); out+=.05*flt(rng.standard_normal(N),'lowpass',160)*3                     # rumble
for k in rng.integers(0,N-400,70): out[k:k+300]+=rng.uniform(.02,.07)*rng.standard_normal(300)*np.exp(-np.arange(300)/45)  # ember crackle
for i in range(20):                                                                     # typing
    add(8+i,flt(noise(.03),'highpass',2500)*np.exp(-t(.03)/.006),.10)
v=t(.16); add(28,np.sin(2*np.pi*(420*v+1500*v*v))*np.exp(-v/.05),.35)                   # emoji pop
add(28,flt(noise(.5),'highpass',3000)*np.exp(-t(.5)/.14),.08)
for b in (0,14,28,42,56): add(b,kick(.25,90,50),.30)                                    # soft pulse
r=t(28/30); add(56,flt(noise(28/30),'bandpass',[500,6000])*(r/r[-1])**2.5,.24)          # riser
add(56,np.sin(2*np.pi*(180*r+260*r**2))*(r/r[-1])**2,.10)
w=t(1.6); add(84,np.sin(2*np.pi*(38*w+3*(1-np.exp(-w/.08))))*np.exp(-w/.5),.75)         # impact
add(84,flt(noise(1.2),'lowpass',5000)*np.exp(-t(1.2)/.22),.30)
for b in range(84,182,14):
    add(b,kick(),.75); add(b+10.5,kick(.22),.4)
    add(b+7,flt(noise(.18),'bandpass',[900,5000])*np.exp(-t(.18)/.05),.24)
    for h in (0,3.5,7,10.5): add(b+h,flt(noise(.05),'highpass',7000)*np.exp(-t(.05)/.012),.10)
out[-4000:]*=np.linspace(1,0,4000); out=np.tanh(out*1.15); out*=.89/abs(out).max()
wavfile.write(sys.argv[1],SR,(np.stack([out,out],1)*32767).astype(np.int16))
