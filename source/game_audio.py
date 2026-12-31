"""Game-style sound version (follows game_timeline.py: slow motion, button presses). 100% synthesized, no samples.
Creates 3 files: <name>.wav (mix), <name>_sfx.wav, <name>_nhac.wav.
Adjust music / sfx loudness in the two variables below."""
import numpy as np, os, sys, wave
TL = {}; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "game_timeline.py"), encoding="utf-8").read().split("if __name__")[0], TL)
VOL_SFX, VOL_MUSIC = 0.85, 1.10
SAMPLE_RATE, FPS, FRAMES, XF = 48000, 24, TL["TOTAL"], 10
N = int(SAMPLE_RATE * FRAMES / FPS)
rng = np.random.default_rng(11)
I = lambda f: (f - 1) / FPS                       # intro frame -> seconds
K = lambda f: TL["gl"](f) / FPS            # fight frame -> seconds
BUS = {b: np.zeros((N + SAMPLE_RATE * 4, 2)) for b in ("sfx", "sfx_gold", "music", "music_gold")}

# ------------------------------------------------ tools
T = lambda d: np.arange(int(SAMPLE_RATE * d)) / SAMPLE_RATE
white = lambda d: rng.standard_normal(int(SAMPLE_RATE * d))
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def curve(d, *pts):
    """curve through points (position 0..1, value)"""
    return np.interp(np.linspace(0, 1, int(SAMPLE_RATE * d)), [p[0] for p in pts], [p[1] for p in pts])
def osc(f, d=None):
    f = f if isinstance(f, np.ndarray) else np.full(int(SAMPLE_RATE * d), float(f)); return 2 * np.pi * np.cumsum(f) / SAMPLE_RATE
def saw(f, d=None): return ((osc(f, d) / (2 * np.pi)) % 1) * 2 - 1
def eq(x, gust=None, hi=None, order=3):
    n = len(x); F = np.fft.rfft(x, n + 2048); f = np.fft.rfftfreq(n + 2048, 1 / SAMPLE_RATE) + 1e-6; g = np.ones_like(f)
    if gust: g /= np.sqrt(1 + (gust / f) ** (2 * order))
    if hi: g /= np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(F * g)[:n]
def sweep_band(x, fc, width=.5, W=1024):
    """time-varying band-pass filter; fc is an array the same length as x"""
    h, win, n = W // 4, np.hanning(W + 1)[:-1], len(x)
    p = np.pad(x, (W, W)); starts = np.arange(0, len(p) - W, h)
    X = np.fft.rfft(p[starts[:, None] + np.arange(W)] * win, axis=1); f = np.fft.rfftfreq(W, 1 / SAMPLE_RATE) + 1
    c = np.asarray(fc)[np.clip(starts - W // 2, 0, n - 1)][:, None]
    y = np.fft.irfft(X * np.exp(-(np.log2(f / c) / width) ** 2), axis=1) * win
    out = np.zeros(len(p))
    for i, s in enumerate(starts): out[s:s + W] += y[i]
    return out[W:W + n] / 1.5
def put(x, t, vol=1.0, pan=0.0, send=.25, bus="sfx"):
    i = int(t * SAMPLE_RATE); 
    if i < 0: x, i = x[-i:], 0
    m = min(len(x), len(BUS[bus]) - i); x = x[:m] * vol
    p = pan[:m] if isinstance(pan, np.ndarray) else pan
    st = np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.2
    BUS[bus][i:i + m] += st; BUS[bus + "_gold"][i:i + m] += st * send
def ad(d, a=.003, k=5.0): t = T(d); return np.minimum(1, t / a) * np.exp(-t * k / d) * np.minimum(1, (d - t) / .01)

# ------------------------------------------------ sound samples
def whoosh(t, d, f0, fp, f1, vol, pan=(0, 0), peak=.6, body=.35):
    env = curve(d, (0, 0), (peak * .6, .25), (peak, 1), (peak + (1 - peak) * .4, .3), (1, 0)) ** 1.3
    fc = np.exp(curve(d, (0, np.log(f0)), (peak, np.log(fp)), (1, np.log(f1))))
    x = norm(sweep_band(white(d), fc, .55)) + body * norm(sweep_band(white(d), fc * .3, .5))
    put(x * env, t, vol, curve(d, (0, pan[0]), (1, pan[1])), .3)
def debris(t, d, n, vol, gust=250, hi=1700, spread=.8):
    for _ in range(n):
        q = rng.uniform(.02, .07); f = np.exp(rng.uniform(np.log(gust), np.log(hi))); x = T(q)
        g = (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*1.73*x) + .5*rng.standard_normal(len(x))) * np.exp(-x*6/q)
        r = rng.beta(1.2, 2.6); put(g, t + r * d, vol * rng.uniform(.3, 1) * (1 - .6 * r), rng.uniform(-spread, spread), .3)
def impact(t, size=1.0, vol=1.0, pan=0.0, stone=True):
    """5-layer hit: click, crack, body, sub bass, reverb tail"""
    c = white(.012) * np.exp(-T(.012) * 500); put(eq(c, 2500), t, .55 * vol, pan, .1)
    d = .10 + .10 * size; put(np.tanh(3 * eq(white(d), 500, 5200) * np.exp(-T(d) * 5 / d)), t, .42 * vol, pan, .35)
    d = .28 + .22 * size; x = np.sin(osc(48 + 150 * np.exp(-T(d) * 28))); put(np.tanh(2.6 * x * np.exp(-T(d) * 4.5 / d)), t, .75 * vol, pan * .4, .18)
    d = .55 + .8 * size; x = np.sin(osc(28 + 34 * np.exp(-T(d) * 5))); put(x * ad(d, .008, 4), t, .8 * vol * min(1, size), 0, 0)
    d = .5 + 1.1 * size; put(norm(eq(white(d), 50, 420)) * ad(d, .01, 4.5), t + .01, .42 * vol, pan * .3, .5)
    if stone: debris(t + .04, .5 + .8 * size, int(8 + 22 * size), .13 * vol)
def splash(t, size=1.0, vol=1.0, pan=0.0):
    d = .9 + .7 * size
    x = norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(500)), (.08, np.log(2400)), (.5, np.log(3600)), (1, np.log(1500)))), 1.0))
    put(x * curve(d, (0, 0), (.02, 1), (.12, .55), (.35, .33), (1, 0)), t, .42 * vol, pan, .3)
    put(norm(eq(white(d), 90, 500)) * ad(d, .01, 6), t, .5 * vol, pan, .2)
    y = np.sin(osc(150 * np.exp(-T(.3) * 9) + 45)) * ad(.3, .004, 5); put(y, t, .55 * vol * size, pan, .1)
    for _ in range(int(26 + 26 * size)):                               # foam and water drops
        q = rng.uniform(.03, .09); f = rng.uniform(380, 1500); r = rng.beta(1.3, 2.2)
        put(np.sin(osc(f * (1 + 1.1 * T(q) / q))) * np.sin(np.pi * T(q) / q) ** 2 * np.exp(-T(q) * 2 / q), t + .08 + r * d * 1.3,
            vol * .085 * rng.uniform(.3, 1), pan + rng.uniform(-.6, .6), .35)
def bell(f, d=1.8, bright=1.0):
    t = T(d); return sum(a * np.sin(2*np.pi*f*m*t + rng.uniform(0, 6)) * np.exp(-t * q) for m, a, q in
        ((1, 1, 2.4), (1.003, .6, 2.1), (2.76, .34*bright, 5), (5.40, .16*bright, 9), (8.93, .07*bright, 15))) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .05)
def shimmer(t, d, n, vol, scale, up=True):
    for i in range(n):
        r = (i + rng.uniform(0, .8)) / n; f = scale[min(len(scale) - 1, int((r if up else rng.random()) * len(scale)))]
        put(bell(f * rng.choice([1, 2]), .9, .6), t + r * d, vol * rng.uniform(.4, 1), rng.uniform(-.85, .85), .7)
def crackle(t, d, n, vol):
    """gather strength: ticks getting denser"""
    for _ in range(n):
        q = rng.uniform(.008, .03); f = rng.uniform(1700, 5200); x = T(q)
        put((np.sin(2*np.pi*f*x) + .7*rng.standard_normal(len(x))) * np.exp(-x*6/q), t + d * rng.beta(3, 1.1), vol * rng.uniform(.3, 1), rng.uniform(-.5, .5), .35)
def bloom(t, chord, vol):
    whoosh(t - .30, .55, 250, 1500, 500, .30 * vol, (0, 0), .62)
    crackle(t - .42, .5, 26, .20 * vol)
    d = .5; put(np.tanh(2 * np.sin(osc(52 + 80 * np.exp(-T(d) * 20))) * ad(d, .004, 5)), t, .55 * vol, 0, .3)
    d = 1.3; put(sum(np.sin(osc(f * .5, d)) for f in chord) / len(chord) * curve(d, (0, 0), (.12, 1), (1, 0)), t, .24 * vol, 0, .6)
    for i, f in enumerate(chord): put(bell(f, 2.2), t + .02 + i * .055, .13 * vol, (-1) ** i * .4, .6)
def roar(t, d, vol, f=62, open_=1.0):
    n = int(SAMPLE_RATE * d); jit = eq(rng.standard_normal(n), None, 14); jit = jit / jit.std()
    f0 = curve(d, (0, f * .75), (.18, f * 1.45), (.55, f * 1.2), (1, f * .55)) * (1 + .06 * jit)
    src = np.tanh(1.5 * saw(f0)) + .9 * saw(f0 * .5) + .5 * saw(f0 * 1.507) + .8 * white(d) * (.5 + .5 * np.sin(osc(f0)))
    y = sum(a * sweep_band(src, curve(d, (0, c * .7), (.25, c * (1 + .5 * open_)), (.6, c * 1.2), (1, c * .7)), w)
            for c, a, w in ((150, 1.1, .7), (430, 1, .45), (980, .55, .35), (2300, .22, .4)))
    y = np.tanh(2.4 * norm(y)) * curve(d, (0, 0), (.10, 1), (.6, .85), (1, 0))
    put(eq(y, 45, 5500), t, .40 * vol, 0, .45); put(eq(np.roll(y, 700), 45, 1200), t + .015, .22 * vol, -.6, .4); put(eq(np.roll(y, 1100), 45, 1200), t + .022, .22 * vol, .6, .4)
def grind(t, d, vol, pan=0.0):
    n = int(SAMPLE_RATE * d); am = np.abs(eq(rng.standard_normal(n), None, 38)); am = np.clip(am / am.max() * 1.8, 0, 1) ** 1.5
    put(norm(eq(white(d), 110, 900)) * am * curve(d, (0, 0), (.2, 1), (.8, 1), (1, 0)), t, vol, pan, .3)
def meow(t, d, f, vol, pan=0.0):
    x = T(d); f0 = curve(d, (0, f * .82), (.3, f * 1.28), (.6, f * 1.12), (1, f * .72)) * (1 + .012 * np.sin(2*np.pi*6.5*x))
    src = saw(f0) + .10 * white(d)
    y = sum(a * sweep_band(src, curve(d, *p), w, 512) for a, w, p in (
        (1.0, .55, ((0, 420), (.18, 520), (.42, 1050), (.7, 820), (1, 430))), (.75, .30, ((0, 1300), (.18, 2500), (.42, 1900), (1, 900))), (.22, .25, ((0, 3300), (1, 3000)))))
    put(eq(norm(y), 350, 6500) * curve(d, (0, 0), (.12, .45), (.35, 1), (.7, .7), (1, 0)), t, vol, pan, .35)
def riser(t, d, vol, f0=200, f1=5000):
    e = curve(d, (0, 0), (.7, .35), (.97, 1), (1, 0)) ** 1.4
    put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(f0)), (1, np.log(f1)))), .5)) * e, t, .30 * vol, 0, .3)
    f = np.exp(curve(d, (0, np.log(110)), (1, np.log(440)))); put(sum(saw(f * k) for k in (1, 1.006, 1.5, 2.01)) / 4 * e, t, .20 * vol, 0, .3)

# ------------------------------------------------ INTRO
D5 = [587.3, 698.5, 880.0, 1046.5, 1174.7, 1396.9, 1760.0]
water = norm(eq(white(FRAMES / FPS), 180, 900)) * (1 + .5 * np.sin(2*np.pi*.23*T(FRAMES / FPS)))
backdrop = np.interp(T(FRAMES / FPS), [0, 1.2, 2, K(1), K(40), K(240), K(262), K(300), K(336)], [.0, .3, 1, 1, .4, .3, .6, 1, 0]); put(water * backdrop, 0, .035, 0, .1)
for _ in range(34):                                                    # night ambience, only in the calm part
    t0 = rng.choice([rng.uniform(1.8, 9.2), rng.uniform(K(290), K(330))]); f = rng.uniform(3900, 4700); x = T(.22)
    put(np.sin(2*np.pi*f*x) * (np.sin(2*np.pi*27*x) > 0) * np.sin(np.pi*x/.22), t0, .010, rng.uniform(-.9, .9), .3)
whoosh(I(1), 1.5, 2600, 1500, 380, .42, (.3, 0), .94, .8); x = T(1.44)
put(np.sin(osc(np.exp(curve(1.44, (0, np.log(1300)), (1, np.log(330)))))) * (x / 1.44) ** 2 * .6, 0, .10, 0, .5); shimmer(.05, 1.3, 12, .035, D5[::-1])
splash(I(36), .9, .9); impact(I(36), .35, .45, stone=False)
for f in (50, 60): splash(I(f), .12, .22, .2)
bloom(I(76), (293.7, 440, 587.3), .8); bloom(I(106), (349.2, 523.3, 698.5), .9)
riser(I(118), I(143) - I(118), .8)
bloom(I(138), (440, 587.3, 698.5, 880, 1174.7), 1.05); impact(I(143), .8, .55, stone=False); shimmer(I(143), 1.8, 34, .040, D5, False)
whoosh(I(146), .55, 500, 2200, 900, .26, (-.4, .4), .4); whoosh(I(160), .42, 900, 1500, 400, .16, (.3, 0), .8)
impact(I(170), .12, .32, stone=False); meow(I(181), .42, 560, .20)
whoosh(I(198), .28, 500, 1300, 600, .10); impact(I(209), .08, .22, stone=False); shimmer(I(210), .5, 7, .03, D5)

# ------------------------------------------------ FIGHT
d = 2.0; put(norm(eq(white(d), 22, 95)) * curve(d, (0, 0), (.35, .7), (.8, 1), (1, 0)), K(1), .60, 0, .1); grind(K(4), 1.7, .20)
splash(K(13), 1.6, .95, .3); impact(K(13), 1.0, .6, .3); splash(K(20), 1.2, .6, -.1); grind(K(24), 1.0, .28, .2)
d = .25; put(np.sin(osc(curve(d, (0, 90), (1, 700)))) * curve(d, (0, 0), (.9, 1), (1, 0)), K(37) - .2, .16, .1, .4); impact(K(38), .4, .45, .2, False); roar(K(39), 1.35, 1.0, 60)
for f in (57, 63):                                                     # heartbeat
    for o, v in ((0, .5), (.14, .35)): put(np.sin(osc(46 + 30 * np.exp(-T(.2) * 30))) * ad(.2, .005, 5), K(f) + o, v, 0, .05)
meow(K(59), .30, 430, .11, -.05); riser(K(62), .92, .7, 300, 4200)
for f, c in ((66, 440), (72, 587.3), (78, 880)):
    whoosh(K(f) - .05, .35, 300, 1800, 700, .20, (-.3, .3), .35); put(bell(c, 1.6), K(f), .16, 0, .6); put(bell(c * 1.5, 1.6), K(f) + .03, .10, .4, .6)
d = 1.0; put(sum(np.sin(osc(f, d)) for f in (146.8, 220, 293.7, 295)) / 4 * curve(d, (0, 0), (.85, 1), (1, 0)) * (1 + .5 * np.sin(2*np.pi*14*T(d))), K(64), .20, 0, .4)
grind(K(85), .55, .34, .3); whoosh(K(92), .42, 160, 900, 300, .55, (.5, -.3), .82, 1.0); whoosh(K(95), .35, 700, 2600, 1300, .22, (-.4, -.2), .4)
impact(K(100), 1.5, 1.05, -.25); splash(K(100), 1.5, .85, -.25)
SL = [(122, 1), (131, -1), (140, 1), (150, -1)]
for i, (f, s) in enumerate(SL):                                       # four swoops
    whoosh(K(f) - .04, .34, 600, 5200, 900, .46, (-.85 * s, .85 * s), .55, .5)
    d = .16; put(np.sin(osc(np.exp(curve(d, (0, np.log(4200)), (1, np.log(900)))))) * ad(d, .002, 5), K(f + 3), .10, .3 * s, .4)
    impact(K(f + 4), .45 + .16 * i, .62 + .09 * i, .15 * s); put(bell(D5[i + 1], 1.0, 1.5), K(f + 4), .10, .3 * s, .6)
roar(K(156), .75, .75, 74, .6); splash(K(158), .5, .35, .4)
riser(K(172), K(192) - K(172), 1.0, 120, 6000); d = K(192) - K(173); put(np.tanh(2 * saw(np.exp(curve(d, (0, np.log(38)), (1, np.log(110)))))) * curve(d, (0, 0), (1, .9)), K(173), .12, .4, .2)
for i, f in enumerate((440, 587.3, 698.5, 880, 1174.7)): put(bell(f, 1.6), K(177) + i * .07, .12, -.5 + .1 * i, .6)
# claw clash: two streams with their own timbres, panned by contact position
d = K(239) - K(193); x = T(d); fr = np.interp(K(193) * FPS + x * FPS, np.arange(TL["OUTN"]) + 230, TL["T"])
pos = np.interp(fr, [193, 199, 211, 221, 229, 238], [.5, .46, .17, .20, .52, .98])
am = 1 + .35 * np.clip(eq(white(d), None, 45) * 14, -1, 1); on = curve(d, (0, 0), (.02, 1), (.985, 1), (1, 0))
dim = sum(saw(f * (1 + .10 * np.sin(2*np.pi*.9*x)), None) for f in (np.full(len(x), v) for v in (41.2, 41.5, 61.9, 82.7)))
put(np.tanh(eq(dim, 35, 900)) * am * on * (1.15 - pos), K(193), .30, .45, .2)
lite = sum(saw(v * 2 ** (pos * .45)) for v in (146.8, 147.6, 220.3, 294.2))
put(np.tanh(eq(lite, 130, 3000) * .8) * on * (.45 + .75 * pos), K(193), .23, -.45, .3)
siz = eq(white(d), 3500, 11000); gate = (rng.random(len(x) // 240 + 1) > .45).repeat(240)[:len(x)]; put(norm(siz) * eq(gate.astype(float), None, 400) * on, K(193), .13, 0, .15)
put(norm(eq(white(d), 40, 260)) * on * (.7 + .5 * pos), K(193), .50, 0, .1); impact(K(193), .8, .75)
for f in (205, 212, 224, 231): impact(K(f), .3, .35, rng.uniform(-.4, .4), False)
riser(K(219), K(238) - K(219), 1.2, 300, 9000)
# short silence before the explosion, then a big blast
impact(K(240), .5, .55, .1); T0 = K(243); impact(T0, 2.0, 1.15, 0); impact(T0 + .11, 1.4, .45, .4); impact(T0 + .24, 1.2, .35, -.4)
d = 3.2; put(norm(eq(white(d), 28, 160)) * ad(d, .02, 4.5), T0, .60, 0, .3); put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(4500)), (.25, np.log(900)), (1, np.log(180)))), .9)) * ad(d, .01, 5), T0, .50, 0, .5)
debris(T0 + .25, 1.9, 60, .13, 180, 1300, .95); roar(K(246), .85, .55, 50, .3); shimmer(T0 + .15, 1.4, 22, .035, D5, False)
for f in (256, 260, 266, 271): splash(K(f), .25, .30, rng.uniform(-.7, .7))
impact(K(276), .12, .34, stone=False)
for i in range(9): put(bell(D5[(i * 2) % 7] * (.5 if i % 3 == 0 else 1), 1.6), K(272 + i * 4), .085, (-1) ** i * .5, .7); splash(K(270 + i * 4), .06, .10, (-1) ** i * .5)
meow(K(306), .55, 600, .22)

# ------------------------------------------------ SOUNDS MATCHING THE CAT'S MOVES
def hiss(t, d, vol, pan=0.0):
    put(norm(sweep_band(white(d), curve(d, (0, 3200), (.2, 5200), (1, 4200)), .7)) * curve(d, (0, 0), (.08, 1), (.6, .7), (1, 0)) * (1 + .35 * np.sin(2*np.pi*31*T(d))), t, vol, pan, .2)
def claw(t, vol, pan=0.0):
    for i in range(3):                                                 # three claw swipes in a row
        d = .13; put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(6500)), (1, np.log(1600)))), .4)) * ad(d, .004, 4), t + i * .022, vol, pan + .15 * (i - 1), .3)
        put(np.sin(osc(np.exp(curve(.2, (0, np.log(3100 + 420 * i)), (1, np.log(2500 + 300 * i)))))) * ad(.2, .002, 6), t + i * .022, vol * .22, pan, .5)
def purrgrowl(t, d, vol, f=95):
    n = int(SAMPLE_RATE * d); j = eq(rng.standard_normal(n), None, 9); f0 = curve(d, (0, f), (.7, f * 1.25), (1, f * 1.5)) * (1 + .05 * j / j.std())
    y = sum(a * sweep_band(saw(f0) + .3 * white(d), np.full(n, float(c)), w) for c, a, w in ((420, 1, .5), (1250, .5, .35), (2600, .2, .3)))
    put(norm(y) * (.55 + .45 * np.sin(2*np.pi*24*T(d))) * curve(d, (0, 0), (.15, .8), (.9, 1), (1, 0)), t, vol, -.35, .2)
meow(K(15), .16, 820, .13, -.1); impact(K(22), .05, .16, stone=False)              # startle
hiss(K(75), .34, .16); meow(K(77), .26, 520, .08); claw(K(79), .20, .2)             # bare fangs, raise paws
for f in (87, 89, 91): put(norm(eq(white(.06), 900, 3500)) * ad(.06, .01, 4), K(f), .05, .2 * (1 if f % 4 else -1), .1)
whoosh(K(95), .34, 350, 1700, 900, .20, (-.3, -.3), .3)                             # leap high, flip
for f in (104, 109): whoosh(K(f), .22, 500, 1500, 500, .13, (-.5, -.1))
for f in (121, 123, 125, 127): impact(K(f), .02, .10, 0, False)                     # running feet
claw(K(134.6), .34, -.2); claw(K(137), .30, .15); meow(K(133), .24, 700, .11, .2)
for i, f in enumerate((140, 141.4, 142.7, 143.8)): whoosh(K(f), .13, 700, 2400, 900, .20 + .04 * i, (-.5 + .3 * i, -.2 + .3 * i))
whoosh(K(146), .3, 600, 1500, 400, .16, (.2, -.4), .3); meow(K(149), .26, 760, .12, -.1); claw(K(153.6), .36)
for f in (158, 162): whoosh(K(f), .24, 500, 1400, 500, .12, (0, -.5))
impact(K(169), .08, .22, -.5, False); put(bell(1174.7, 1.0, .6), K(169), .07, -.5, .6)
purrgrowl(K(200), K(222) - K(200), .17); meow(K(222), .55, 640, .24, -.3); hiss(K(222), .4, .07, -.3)
for i, f in enumerate(range(284, 297, 2)): put(norm(eq(white(.075), 500, 3800)) * np.sin(np.pi * T(.075) / .075) ** 2, K(f), .11 * (1 - i / 9), .35 * (-1) ** i, .15)
for f in (321, 325): put(norm(eq(white(.09), 1200, 4200)) * np.sin(np.pi * T(.09) / .09) ** 2, K(f), .035, 0, .1)

# ------------------------------------------------ BUTTONS, SLOW MOTION
def contact(t0, t1, vol=1.0):
    """'time stretch' sound on entering slow motion, speed restored on a successful hit"""
    d = .38; put(np.sin(osc(np.exp(curve(d, (0, np.log(420)), (1, np.log(48)))))) * curve(d, (0, 0), (.05, 1), (1, 0)), t0 - .04, .34 * vol, 0, .4)
    whoosh(t0 - .06, .42, 3200, 1200, 240, .24 * vol, (0, 0), .25, .6)
    d = max(.2, t1 - t0); put(np.sin(osc(55, d)) * curve(d, (0, 0), (.2, .8), (1, 1)) * (.7 + .3 * np.sin(2*np.pi*7*T(d))), t0, .20 * vol, 0, .1)
    whoosh(t1 - .16, .24, 300, 3000, 5200, .26 * vol, (0, 0), .8, .3)
def appear(t, vol=1.0):
    for i, f in enumerate((1174.7, 1760)): put(bell(f, .35, 1.2), t + i * .045, .11 * vol, 0, .35)
def cling(t, f=880, vol=1.0):
    put(eq(white(.02), 1200, 7000) * np.exp(-T(.02) * 260), t, .40 * vol, 0, .1)
    put(np.sin(osc(170 * np.exp(-T(.09) * 14) + 60)) * ad(.09, .002, 5), t, .42 * vol, 0, .1)
    for i, m in enumerate((1, 1.5, 2)): put(bell(f * m, .9, 1.0), t + .015 + i * .035, .12 * vol, (-1) ** i * .3, .5)
for i, (rat3, k, lb, a, p) in enumerate(TL["QTE"]):
    a, p = a / FPS, p / FPS
    appear(a)
    if i > 2 and rat3 == "tap": contact(a, p)
    if rat3 == "tap": cling(p, {"J": 880, "K": 1046.5, "L": 1174.7}[k])
    if rat3 == "keep":
        d = p - a - .15; f = np.exp(curve(d, (0, np.log(220)), (1, np.log(880)))); put((np.sin(osc(f)) + .4 * np.sin(osc(2 * f))) * curve(d, (0, 0), (.1, .5), (.95, 1), (1, 0)) * (.6 + .4 * np.sin(osc(curve(d, (0, 6), (1, 22))))), a + .15, .10, 0, .3); cling(p, 1174.7, 1.1)
    if rat3 == "continuous": cling(p, 1174.7, 1.3)
for i, m in enumerate(TL["MASH"]):                                     # pitch rises with each press
    u = i / len(TL["MASH"]); t = m / FPS; f = 392 * 2 ** (u * 1.25)
    put(eq(white(.018), 1500, 7500) * np.exp(-T(.018) * 280), t, .34 + .12 * u, (-1) ** i * .2, .1)
    put(np.sin(osc(150 * np.exp(-T(.08) * 16) + 70)) * ad(.08, .002, 5), t, .36, 0, .05); put(bell(f, .28, 1.0), t, .10 + .05 * u, (-1) ** i * .25, .3)
for i in range(6): put(np.sin(osc(740 if i % 2 else 622, .09)) * ad(.09, .004, 2), K(209) + i * .16, .085, 0, .2)      # danger alarm
for i, f in enumerate((587.3, 740, 880, 1174.7)): put(bell(f, 1.8, 1.0), K(284) + i * .09, .15, (-1) ** i * .3, .6)     # victory
impact(K(284), .4, .35, 0, False)
for i in range(3): put(bell(1480 + 200 * i, .4, .8), K(284) + (10 + 6 * i) / FPS, .07, -.4, .4)

# ------------------------------------------------ MUSIC (original, D minor)
def strings(f, d, vol, t, short=True, cut=1700):
    x = sum(saw(f * c, d) for c in (.994, .998, 1, 1.003, 1.007)) / 5; x = eq(x, 90, cut)
    e = ad(d, .008, 4) if short else curve(d, (0, 0), (.25, 1), (.75, 1), (1, 0)); put(x * e, t, vol, rng.uniform(-.35, .35), .4, "music")
def drum(t, vol, f=52, pan=0.0):
    d = .55; put(np.tanh(2 * np.sin(osc(f + 75 * np.exp(-T(d) * 32))) * ad(d, .003, 5.5)) + .30 * norm(eq(white(d), 200, 1500)) * np.exp(-T(d) * 45), t, vol, pan, .35, "music")
def brass(f, d, vol, t):
    x = sum(saw(f * c, d) for c in (.5, .997, 1, 1.004, 1.5)); x = sweep_band(x, curve(d, (0, 180), (.15, 1100), (.5, 600), (1, 200)), 1.3)
    put(np.tanh(1.6 * norm(x)) * curve(d, (0, 0), (.06, 1), (.6, .7), (1, 0)), t, vol, 0, .5, "music")
def pad(fs, t, d, vol):
    x = sum(np.sin(osc(f * c, d) + rng.uniform(0, 6)) + .3 * np.sin(osc(2 * f * c, d)) for f in fs for c in (.997, 1.003)) / len(fs); put(x * curve(d, (0, 0), (.3, 1), (.7, 1), (1, 0)), t, vol, 0, .5, "music")
pad((73.4, 146.8, 220), 1.4, 3.4, .13); pad((87.3, 174.6, 261.6), I(100), 2.2, .14); pad((116.5, 233.1, 293.7), I(136), 2.6, .16); pad((73.4, 220, 293.7, 349.2), I(182), 3.2, .16)
for i, f in enumerate((587.3, 698.5, 880, 784, 698.5, 880, 1174.7, 1046.5, 880, 1174.7)): put(bell(f * .5, 1.4, .5), I(56 + i * 17), .10, (-1) ** i * .3, .6, "music")
pad((36.7, 73.4, 77.8), K(1), 2.6, .22); brass(73.4, 1.5, .30, K(38))
CH = [(73.4, (293.7, 349.2, 440)), (58.3, (233.1, 293.7, 349.2)), (49.0, (233.1, 293.7, 392)), (55.0, (220, 277.2, 329.6))]
beat = .5; t0 = K(55); nb = int((K(238) - t0) / beat)
for b in range(nb):
    t = t0 + b * beat; root, tri = CH[(b // 2) % 4]; hot = min(1, .45 + b / nb * .8)
    drum(t, .42 * hot, 50); 
    if b > 3: drum(t + beat * .75, .24 * hot, 78, .3)
    if b > 6 and b % 2: drum(t + beat * .5, .30 * hot, 64, -.3)
    for q in range(4): strings(tri[(0, 1, 2, 1)[q]] * (1 if b < 8 else 2 if q % 2 else 1), .17, .26 * hot, t + q * beat / 4, True, 1500 + 1500 * hot)
    strings(root, .48, .34 * hot, t, True, 700)
    if b > 5 and b % 2 == 0: strings(tri[2] * 2, 1.05, .15 * hot, t, False, 2600)
for f, n_ in ((100, 73.4), (173, 58.3), (193, 73.4), (221, 87.3)): brass(n_, 1.3, .30, K(f))
brass(73.4, 2.2, .42, T0); pad((73.4, 146.8, 220, 293.7, 370), K(262), 3.2, .22)
for i, f in enumerate((587.3, 740, 880, 1174.7, 880, 1480)): put(bell(f * .5, 1.8, .5), K(276 + i * 9), .12, (-1) ** i * .3, .6, "music")

# ------------------------------------------------ reverb, ducking, peak limiting
def reverb(x, d, damp):
    n = int(SAMPLE_RATE * d); t = np.arange(n) / SAMPLE_RATE; out = np.zeros_like(x); L = len(x) + n; m = 1 << int(np.ceil(np.log2(L)))
    for c in range(2):
        w = rng.standard_normal(n); ir = (eq(w, 120, damp) * np.exp(-t * 6.0 / d) + .5 * eq(w, 120, 9000) * np.exp(-t * 16 / d)); ir[:int(.012 * SAMPLE_RATE)] = 0; ir /= np.sqrt((ir ** 2).sum())
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(ir, m), m)[:len(x)]
    return out
sfx = BUS["sfx"] + .75 * reverb(BUS["sfx_gold"], 2.0, 3800); hint_2 = BUS["music"] + .8 * reverb(BUS["music_gold"], 2.4, 3200)
g = np.ones(len(hint_2)); tt = np.arange(len(g)) / SAMPLE_RATE
for t, flatten, rel in [(I(36), .4, .6), (I(143), .4, .7), (K(38), .5, 1.1), (K(100), .6, .8), (K(193), .4, .4), (K(240), .6, .3), (T0, .75, 1.4)] + [(K(f + 4), .4, .3) for f, _ in SL] + [(q[3] / FPS, .5, .5) for i, q in enumerate(TL["QTE"]) if i > 2 and q[0] == "tap"]:
    g *= 1 - flatten * np.where(tt >= t - .02, np.exp(-np.maximum(0, tt - t) / rel), 0)
sil = 1 - .9 * np.clip(1 - np.abs(tt - (K(240) - .055)) / .05, 0, 1)      # silence before the explosion
sfx, hint_2 = (sfx * VOL_SFX * sil[:, None])[:N], (hint_2 * g[:, None] * VOL_MUSIC * sil[:, None])[:N]
def limit(x, ceil=.89, drive=1.0):
    x = x * drive; b = 240; p = np.abs(x).max(1); p = p[:len(p) // b * b].reshape(-1, b).max(1); p = np.pad(p, 6, mode="edge")
    p = np.array([p[i:i + 13].max() for i in range(len(p) - 12)]); gg = np.minimum(1, ceil / np.maximum(p, 1e-6)); gg = np.convolve(np.pad(gg, 4, mode="edge"), np.ones(9) / 9, "valid")
    return np.clip(x * np.interp(np.arange(len(x)), np.arange(len(gg)) * b + b / 2, gg)[:, None], -.97, .97)
fade = np.minimum(1, (N - np.arange(N)) / (SAMPLE_RATE * .5))[:, None]; DR = 1.15
def save(x, p):
    with wave.open(p, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SAMPLE_RATE); w.writeframes((x * 32767).astype("<i2").tobytes())
out = sys.argv[-1][:-4]; mix = limit((sfx + hint_2) * fade, drive=DR)
save(mix, out + ".wav"); save(limit(sfx * fade, drive=DR), out + "_sfx.wav"); save(limit(hint_2 * fade, drive=DR), out + "_nhac.wav")
db = lambda x: round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)), 1)
print("SECONDS mix", [db(mix[i*SAMPLE_RATE:(i+1)*SAMPLE_RATE]) for i in range(N // SAMPLE_RATE)]); print("SECONDS sfx", [db(DR*sfx[i*SAMPLE_RATE:(i+1)*SAMPLE_RATE]) for i in range(N // SAMPLE_RATE)]); print("SECONDS music", [db(DR*hint_2[i*SAMPLE_RATE:(i+1)*SAMPLE_RATE]) for i in range(N // SAMPLE_RATE)])
raw = np.abs(DR * (sfx + hint_2)).max(1); print("PEAK mix", round(float(np.abs(mix).max()), 3), "raw", round(float(raw.max()), 2), "compressed %", round(100 * float((raw > .89).mean()), 2), "total", db(mix), "dB")
