"""Sintesis dengung asal (bukan salinan audio rujukan): 52 Hz, naik ke 77.3 Hz pada saat 4.0. guna: python3 audio.py out.wav"""
import numpy as np, wave, sys
sr = 48000; n = round(119/24*sr); t = np.arange(n)/sr; r = np.random.default_rng(7); db = lambda x: 10**(x/20)
A = [(51.9,-12.6),(104.1,-23),(155.9,-37),(207.6,-35.5),(246.5,-37.8),(310.3,-35.4),(415.1,-36.4),(623.5,-41.7),(780,-43),(935,-44)]
B = [(77.3,-15.7),(156,-19.4),(233.3,-20.8),(312,-33),(389.3,-38.7),(466.7,-38.8),(620,-40),(780,-43),(935,-44)]
def pad(P, ch):
    o = np.zeros(n)
    for f, g in P:
        d = .12*(1 if f < 240 else 3); am = 1+(.45 if f > 240 else .03)*np.sin(2*np.pi*(.5+f%.7)*t+f+ch)
        o += db(g)*am*np.sin(2*np.pi*(f+(ch*d if f > 120 else 0))*t+f)
    return o
def air():  # desir halus yang memuncak sekitar 2.6 s
    s = np.fft.rfft(r.standard_normal(n)); f = np.fft.rfftfreq(n, 1/sr); s *= (f > 700)*(1+f/900)**-2.2
    x = np.fft.irfft(s, n); return x/x.std()*db(-58)*(.4+np.exp(-((t-2.6)/1.0)**2)*1.2)
x = np.clip((t-3.99)/.03, 0, 1); x = x*x*(3-2*x)
y = np.stack([pad(A,c)*np.cos(x*np.pi/2)+pad(B,c)*np.sin(x*np.pi/2)*(1+.18*np.clip((t-4)/.95,0,1))+air() for c in (-.5,.5)], 1)
y *= np.clip(t/.008, 0, 1)[:,None]*np.clip((t[-1]-t)/.004, 0, 1)[:,None]
print('puncak dBFS', round(20*np.log10(abs(y).max()), 1))
w = wave.open(sys.argv[1], 'wb'); w.setparams((2,2,sr,0,'NONE','')); w.writeframes((y*32767).astype('<i2').tobytes())
