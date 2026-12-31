"""Original battle audio (fully synthesised, no existing samples)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "audio.py"), encoding="utf-8").read()
exec(src[:src.index("t = T(1.46)")].replace("DUR = 44100, 24, 10.0", "DUR = 44100, 24, 14.0"))
def boom(fr, vol=1.0, d=1.2, gust=38):
    t = T(d); add(sweep(170, gust, d) * np.exp(-t*3.2/d), fr, .8*vol); add(noise(d, 60, 2600) * np.exp(-t*5.5/d), fr, .55*vol)
def whoosh(fr, d=.3, vol=.3, gust=400, hi=5000, pan=0):
    t = T(d); add(noise(d, gust, hi) * np.sin(np.pi*t/d)**1.5, fr, vol, pan)
def growl(fr, d, vol):
    t = T(d); f = 58 + 10*np.sin(2*np.pi*3.1*t); ph = 2*np.pi*np.cumsum(f)/SAMPLE_RATE
    x = np.sign(np.sin(ph))*.4 + np.sin(ph*.5) + .5*noise(d, 80, 700); add(np.tanh(x)*np.sin(np.pi*t/d)**.8, fr, vol)
def meow(fr, f0, f1, d=.38, vol=.13):
    t = T(d); f = f0 + (f1-f0)*np.sin(np.pi*t/d); ph = 2*np.pi*np.cumsum(f)/SAMPLE_RATE
    add((np.sin(ph) + .5*np.sin(2*ph) + .3*np.sin(3*ph)) * np.sin(np.pi*t/d)**.7, fr, vol)
# drums and backing: self-composed, 120 bpm
for b in range(0, 21):
    fr = 1 + b * 12
    if 48 < fr < 240:
        t = T(.3); add(sweep(120, 45, .3)*np.exp(-t*11), fr, .5)
        if b % 2: t = T(.12); add(noise(.12, 1800, 9000)*np.exp(-t*35), fr, .14)
        if fr > 118: t = T(.05); add(noise(.05, 5000, 12000)*np.exp(-t*70), fr+6, .10)
for b, f in enumerate((55, 55, 65.4, 49, 55, 73.4, 65.4, 49, 55, 58.3)):
    t = T(1.0); add((np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.clip(t/.05,0,1)*np.clip((1-t)/.1,0,1), 1+b*24, .13)
# A
t = T(1.7); add(noise(1.7, 30, 240)*(t/1.7)**1.5, 1, .55); boom(13, .7, 1.4); boom(20, .55, 1.2); growl(36, .9, .28)
# B
meow(58, 520, 760); t = T(1.2); add(sweep(180, 900, 1.2)*(t/1.2)**2*np.clip((1.2-t)/.05,0,1), 58, .12)
for i, f in enumerate((440, 554.4, 659.3, 880)): add(bell(f, 1.2), 66+i*4, .12, (-1)**i*.4)
# C
whoosh(90, .45, .5, 80, 1500); boom(100, 1.0, 1.5, 32); t = T(1.1); add(noise(1.1, 200, 5000)*np.exp(-t*4), 101, .35)
# D
for i, fr in enumerate((122, 131, 140, 150)):
    whoosh(fr, .28, .38, 700, 8000, (-1)**i*.6); boom(fr+4, .55+.08*i, .5, 50); add(bell((587.3, 659.3, 784, 987.8)[i], .8), fr+4, .13)
growl(156, .6, .22)
# E
t = T(.8); add(sweep(90, 700, .8)*(t/.8)**2, 173, .16)
for i, f in enumerate((659.3, 784, 987.8, 1318.5)): add(bell(f, 1.2), 177+i*3, .09)
d = 47/24; t = T(d); w = 1+.35*np.sin(2*np.pi*23*t)
add((np.sin(2*np.pi*82.4*t)+.6*np.sin(2*np.pi*123.6*t+2*np.sin(2*np.pi*7*t)))*w*np.clip(t/.05,0,1), 193, .24); add(noise(d, 300, 4500)*w*(.5+.5*t/d), 193, .22)
t = T(.9); add(sweep(330, 1320, .9)*(t/.9)**1.5, 218, .12)
# F
boom(240, 1.0, 1.0, 40); boom(243, 1.5, 2.4, 26); t = T(2.2); add(noise(2.2, 40, 900)*np.exp(-t*1.7), 244, .6)
# G
t = T(3.2); pad = sum(np.sin(2*np.pi*f*t) for f in (110, 164.8, 220, 277.2)); add(pad*np.clip(t/1,0,1)*np.clip((3.2-t)/1,0,1), 262, .05)
t = T(.25); add(sweep(140, 60, .25)*np.exp(-t*13), 276, .5)
for i, f in enumerate((554.4, 659.3, 880, 1108.7, 987.8, 880, 1108.7, 1318.5, 1760)): add(bell(f, 1.8), 272+i*5, .09, (-1)**i*.5)
meow(306, 600, 880, .45, .15)
for D, X in ((.11, .20), (.23, .13)):
    k = int(SAMPLE_RATE*D); l, r = L.copy(), R.copy(); L[k:] += r[:-k]*X; R[k:] += l[:-k]*X
x = np.tanh(np.stack([L, R], 1)*1.05); x *= .9/np.abs(x).max(); x[-6000:] *= np.linspace(1, 0, 6000)[:, None]
with wave.open(sys.argv[-1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SAMPLE_RATE); w.writeframes((x*32767).astype("<i2").tobytes())
print("WAV", x.shape, "rms per second", [round(float(np.sqrt((x[i*SAMPLE_RATE:(i+1)*SAMPLE_RATE]**2).mean())), 2) for i in range(14)])
