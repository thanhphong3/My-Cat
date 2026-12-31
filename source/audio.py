"""Synthesizes original audio for the film Hat Sao (no existing samples)."""
import numpy as np, wave, sys
SAMPLE_RATE, FPS, DUR = 44100, 24, 10.0
n = int(SAMPLE_RATE * DUR); L = np.zeros(n); R = np.zeros(n); rng = np.random.default_rng(5)
def add(x, frame, vol=1.0, pan=0.0):
    i = int((frame - 1) / FPS * SAMPLE_RATE); m = min(len(x), n - i)
    L[i:i+m] += x[:m] * vol * (1 - max(0, pan)); R[i:i+m] += x[:m] * vol * (1 + min(0, pan))
def T(d): return np.arange(int(SAMPLE_RATE * d)) / SAMPLE_RATE
def noise(d, gust, hi):
    m = int(SAMPLE_RATE * d); F = np.fft.rfft(rng.standard_normal(m)); f = np.fft.rfftfreq(m, 1 / SAMPLE_RATE)
    x = np.fft.irfft(F * ((f > gust) & (f < hi)), m); return x / np.abs(x).max()
def bell(f, d=2.0):
    t = T(d); return sum(a * np.sin(2*np.pi*f*k*t) * np.exp(-t*q) for k, a, q in ((1,1,2.6),(2.01,.45,4),(3.02,.22,6),(5.4,.1,10))) * np.minimum(1, t/.004)
def sweep(f0, f1, d): t = T(d); return np.sin(2*np.pi*(f0*t + (f1-f0)*t*t/(2*d)))
t = T(1.46); add(noise(1.46, 500, 3500) * (t/1.46)**2.2, 1, .28); add(sweep(1500, 420, 1.46) * (t/1.46)**1.5, 1, .07)
t = T(1.1); add(noise(1.1, 150, 4200) * np.exp(-t*5), 36, .5); t = T(.5); add(sweep(190, 48, .5) * np.exp(-t*8), 36, .8)
t = T(DUR); pad = sum(np.sin(2*np.pi*f*t + p) * (1 + .3*np.sin(2*np.pi*.17*t + p)) for f, p in ((98,0),(146.83,1),(196,2),(246.94,3)))
add(pad * np.clip((t-1.5)/2, 0, 1) * np.clip((DUR-t)/1.2, 0, 1), 1, .028)
for fr, notes in ((76, (392, 493.9, 587.3)), (106, (440, 587.3, 739.99)), (138, (493.9, 659.3, 784, 987.8, 1174.7))):
    t = T(.45); add(noise(.45, 300, 2500) * (t/.45)**3, fr - 10, .16)
    t = T(.35); add(sweep(150, 60, .35) * np.exp(-t*9), fr, .5)
    for i, f in enumerate(notes): add(bell(f), fr + i * 2, .17, (-1)**i * .35)
t = T(1.6); add(noise(1.6, 200, 7000) * np.exp(-t*3.2), 143, .3)
for i in range(26): add(bell(rng.choice([1174.7,1318.5,1568,1975.5,2349.3]), .9), 144 + i * 2.6 + rng.uniform(0, 1.5), .03, rng.uniform(-.8, .8))
t = T(.4); add(sweep(300, 900, .4) * np.sin(np.pi*t/.4), 146, .13)
t = T(.3); add(sweep(150, 55, .3) * np.exp(-t*12), 170, .7)
for fr, a, b in ((178, 720, 1050), (197, 820, 1280), (203, 1000, 1420)):
    t = T(.15); add((sweep(a, b, .15) + .3 * sweep(2*a, 2*b, .15)) * np.sin(np.pi*t/.15)**.7, fr, .11)
t = T(.22); add(sweep(130, 60, .22) * np.exp(-t*14), 209, .5)
for D, X in ((.11, .22), (.19, .15), (.31, .09)):
    k = int(SAMPLE_RATE * D); l, r = L.copy(), R.copy(); L[k:] += r[:-k] * X; R[k:] += l[:-k] * X
x = np.tanh(np.stack([L, R], 1) * 1.15); x *= .89 / np.abs(x).max(); x[-2000:] *= np.linspace(1, 0, 2000)[:, None]
with wave.open(sys.argv[-1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SAMPLE_RATE); w.writeframes((x * 32767).astype("<i2").tobytes())
print("WAV", x.shape, round(float(np.sqrt((x**2).mean())), 3))
