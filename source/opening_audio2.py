"""Music and sound effects for the epic-style opening cutscene (blender3d/opening2.py). Synthesized with numpy; Granny Lotus's lullaby comes from web/music.js.
   Run: python opening_audio2.py <out.wav>"""
import sys, subprocess, os, wave
import numpy as np
SAMPLE_RATE, LENGTHS = 44100, 70.0; N = int(SAMPLE_RATE * LENGTHS); O = os.path.dirname(os.path.abspath(__file__)); rd = np.random.default_rng(5)
MUSIC, SFX, GOLD2 = [np.zeros((N, 2), np.float32) for _ in range(3)]      # music, sound effects, reverb send
def smoothStep(a, b, t): u = np.clip((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def T(d): return np.arange(int(d * SAMPLE_RATE)) / SAMPLE_RATE
def ground(x, t, to=1.0, offset_=0.0, gold_=.3, kenh=None):
    kenh = SFX if kenh is None else kenh; i = int(t * SAMPLE_RATE)
    if i >= N: return
    x = np.asarray(x, np.float32); x = x[:N - i]
    if x.ndim == 1: x = x[:, None] * np.array([np.cos((offset_ + 1) * np.pi / 4), np.sin((offset_ + 1) * np.pi / 4)], np.float32) * 1.2
    kenh[i:i + len(x)] += x * to; GOLD2[i:i + len(x)] += x * to * gold_
def loc(x, low_=None, high_=None, tier=2):
    """FFT filter, 2nd-order slope"""
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 2048))); F = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SAMPLE_RATE) + 1e-6
    if low_: F *= 1 / (1 + (f / low_) ** (2 * tier)) ** .5
    if high_: F *= 1 / (1 + (high_ / f) ** (2 * tier)) ** .5
    return np.fft.irfft(F, m)[:n].astype(np.float32)
def on(d): return rd.normal(0, 1, int(d * SAMPLE_RATE)).astype(np.float32)
def not_(k): return 440 * 2 ** ((k - 69) / 12)
# ---- instruments
def inside_(to=1.0, tr=1.0):
    t = T(2.2); p = 2 * np.pi * np.cumsum(46 * tr + 62 * tr * np.exp(-t * 26)) / SAMPLE_RATE; x = np.sin(p) * np.exp(-t * 3.4) + .35 * np.sin(p * 1.52) * np.exp(-t * 7); return np.tanh((x + loc(on(2.2), 1800, 150) * np.exp(-t * 38) * .8) * 1.6) * to
def horn(k, d, shard=1.0):
    """deep growling horn: dense stacked saws, filter opening gradually"""
    t = T(d); x = np.zeros_like(t)
    for h, a in ((0, 1), (12, .6), (7, .45), (-12, .8)):
        for c in (-.07, .0, .08): f = not_(k + h + c); ph = f * t + rd.random(); x += a * (2 * (ph % 1) - 1)
    e = smoothStep(0, .10, t) * (1 - smoothStep(d - .7, d, t)); s = loc(x, 420) * (1 - .8 * smoothStep(0, .5, t)) * .5 + loc(x, 1500) * smoothStep(0, .35, t) * (1 - .6 * smoothStep(.6, d, t)) * shard; return np.tanh(s * .5) * e
def string_(K, d, glow2=1800, enter=.6, out_=.9):
    """strings"""
    t = T(d); L, R = np.zeros_like(t), np.zeros_like(t)
    for k in K:
        for j in range(6): f = not_(k + rd.uniform(-.09, .09)) * (1 + .0025 * np.sin(2 * np.pi * rd.uniform(4.6, 5.8) * t + rd.random() * 6)); w = 2 * ((np.cumsum(f) / SAMPLE_RATE + rd.random()) % 1) - 1; g = rd.random(); L += w * g; R += w * (1 - g)
    e = smoothStep(0, enter, t) * (1 - smoothStep(d - out_, d, t)); return np.c_[loc(L, glow2, 90) * e, loc(R, glow2, 90) * e] / (len(K) * 3)
def fish(K, d, am="a", enter=.7, out_=1.0):
    """choir: glottal pulses through formant peaks"""
    t = T(d); F0 = {"a": ((700, 110, 1), (1150, 130, .6), (2700, 200, .25)), "o": ((430, 90, 1), (820, 110, .5), (2600, 200, .12)), "u": ((330, 80, 1), (700, 90, .3), (2400, 200, .06))}[am]; out_2 = []
    for _ in (0, 1):
        x = np.zeros_like(t)
        for k in K:
            for j in range(5): f = not_(k + rd.uniform(-.14, .14)) * (1 + .006 * np.sin(2 * np.pi * rd.uniform(4.5, 6) * t + rd.random() * 6)); w = (np.cumsum(f) / SAMPLE_RATE + rd.random()) % 1; x += (2 * w - 1)
        x += loc(on(d), 5000, 900) * .5; m = 1 << int(np.ceil(np.log2(len(x)))); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SAMPLE_RATE); H = sum(a / (1 + ((f - c) / b) ** 2) for c, b, a in F0); out_2.append(np.fft.irfft(X * H, m)[:len(x)])
    e = smoothStep(0, enter, t) * (1 - smoothStep(d - out_, d, t)); return np.c_[out_2[0], out_2[1]] * e[:, None] / (len(K) * 2.2)
def neck_cord(k, d=.24):                                  # rapid staccato bowed strings
    t = T(d); x = sum(2 * ((not_(k + c) * t + rd.random()) % 1) - 1 for c in (-.06, 0, .05, 12.03)); return loc(x, 2600, 120) * np.exp(-t * 11) * smoothStep(0, .008, t) * .35
def snap2(k, d=2.6):                                     # zither (đàn tranh)
    f = not_(k); n = int(SAMPLE_RATE / f); b = rd.uniform(-1, 1, n); b = np.convolve(b, np.ones(3) / 3, "same"); L = int(d * SAMPLE_RATE); x = np.zeros(L); x[:n] = b
    for i in range(n, L, n): q = x[i - n:i]; e = min(n, L - i); x[i:i + e] = (.5 * q + .5 * np.roll(q, 1))[:e] * .995
    return x * .6
# ---- sound effects
def wind(d, f=500): t = T(d); x = loc(on(d), f, 90); return x / np.abs(x).max() * (.6 + .4 * np.sin(2 * np.pi * .23 * t + 1) * np.sin(2 * np.pi * .11 * t))
def zap(k=1.0):
    t = T(3.6); a = loc(on(3.6), 7000, 500) * np.exp(-t * 22) * 1.5; beat22 = np.interp(t, np.arange(0, 3.7, .06), rd.random(62) ** 2); b = loc(on(3.6), 170, 24) * np.exp(-t * 1.25) * (.4 + beat22) * 7; return np.tanh((a + b) * .8) * k
def swoop2(d=.4, f0=500, f1=2600): t = T(d); u = t / d; a, b = loc(on(d), f0 * 1.6, f0 * .5), loc(on(d), f1 * 1.5, f1 * .5); return (a * (1 - u) + b * u) * np.sin(np.pi * u) ** 1.6
def contact(): t = T(.8); p = 2 * np.pi * np.cumsum(60 + 190 * np.exp(-t * 32)) / SAMPLE_RATE; return np.tanh(np.sin(p) * np.exp(-t * 8) * 2 + loc(on(.8), 5200, 300) * np.exp(-t * 26) * 1.1) + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * r) * .09 for f, r in ((2130, 13), (3470, 17), (4890, 21)))
def rage(d=5.0, k=1.0): t = T(d); p = 2 * np.pi * np.cumsum(26 + 78 * np.exp(-t * 4.5)) / SAMPLE_RATE; return np.tanh((np.sin(p) * np.exp(-t * .95) * 1.6 + loc(on(d), 900, 30) * np.exp(-t * 2.0) * 1.6 + loc(on(d), 6500, 800) * np.exp(-t * 9)) * 1.2) * k
def roar_(d=1.5):
    t = T(d); f = (92 + 50 * np.sin(np.pi * np.clip(t / d * 1.2, 0, 1))) * (1 + .06 * loc(on(d), 60) * 6); w = np.cumsum(f) / SAMPLE_RATE % 1; x = (2 * w - 1) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 31 * t))) + loc(on(d), 1500, 180) * .55; m = 1 << 17; X = np.fft.rfft(x, m); q = np.fft.rfftfreq(m, 1 / SAMPLE_RATE); H = sum(a / (1 + ((q - c) / b) ** 2) for c, b, a in ((420, 130, 1), (900, 190, .8), (1700, 300, .3))); return np.tanh(np.fft.irfft(X * H, m)[:len(x)] * 2.4) * smoothStep(0, .09, t) * (1 - smoothStep(d - .7, d, t))
def bell2(d=9.0):
    t = T(d); f = 98.0; x = sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * g) for r, a, g, p in ((.5, .7, .22, 0), (1, 1, .30, 1), (1.003, .6, .28, 2), (1.19, .55, .5, 0), (1.5, .3, .7, 1), (2.0, .5, .8, 0), (2.51, .28, 1.3, 2), (3.01, .2, 1.8, 0), (4.17, .16, 2.8, 1), (5.43, .1, 4, 0), (6.8, .06, 6, 0))); return x * smoothStep(0, .004, t) + loc(on(d), 900, 100) * np.exp(-t * 40) * .8
def shard(f): t = T(1.5); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)) * np.exp(-t * 5)

# ---------------------------------------------------------------- sound effects synced to picture
ground(wind(20.5, 420), 0, .30, 0, .1); ground(wind(16, 800), 29, .14, .2, .1); ground(wind(5, 300), 44.3, .16, -.2, .2); ground(wind(13, 380), 57, .17, .1, .1)
for k in range(12): ground(shard(not_([62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89][k])), 8.4 + .52 * k + (.6 if k else 0), .10, np.sin(k) * .6, .9)
t = T(5.0); ground(loc(on(5), 90, 22) * 6 * smoothStep(0, 3.5, t) * (1 - smoothStep(4.4, 5, t)), 14.6, .55, 0, .4); ground(np.sin(2 * np.pi * np.cumsum(38 - 1.6 * t) / SAMPLE_RATE) * smoothStep(0, 3, t) * (1 - smoothStep(4.2, 5, t)), 14.8, .5, 0, .2)
for g, l, k in ((20.55, -.7, .55), (22.3, .6, .8), (23.35, .2, .5), (25.35, 0, 1.0), (26.1, -.5, .6), (27.6, .5, .8), (30.0, -.7, .7), (31.9, .7, .9), (33.75, -.5, .7), (34.9, .3, .5), (42.75, 0, .7)): ground(zap(k), g, .62, l, .35)
ground(roar_(1.5), 34.15, .62, .1, .5); ground(roar_(1.0), 41.1, .40, -.2, .5)
for i in range(22): ground(loc(on(.12), 700, 80) * np.exp(-T(.12) * 40), 35.6 + i * .1, .35, -.2 + .4 * (i % 2), .1)
ground(swoop2(1.2, 300, 1800), 35.7, .55, 0, .2)
for g in (37.1, 37.45, 37.68): ground(contact(), g, .45, rd.uniform(-.5, .5), .25)
for i, g in enumerate((38.15, 38.88, 39.66, 40.42)): ground(swoop2(.34, 700, 3400), g - .2, .7, [-.5, .5, -.4, 0][i], .15); ground(contact(), g, 1.0 if i < 3 else 1.3, [-.3, .3, .2, 0][i], .35)
ground(rage(2.2, .7), 40.42, .5, 0, .3); ground(swoop2(1.6, 250, 2200), 41.0, .7, 0, .3); ground(swoop2(.9, 1500, 260), 42.55, .8, .3, .2); ground(rage(3.0, 1.0), 43.45, .95, 0, .5)
ground(bell2(12), 45.5, .60, 0, .7)
t = T(3.1); ground(np.sin(2 * np.pi * np.cumsum(1750 * np.exp(-t * .42)) / SAMPLE_RATE) * smoothStep(0, .3, t) * .5, 48.65, .16, 0, .6); ground(swoop2(3.1, 300, 1500) * (T(3.1) / 3.1), 48.65, .9, 0, .2)
ground(rage(6, 1.0), 51.75, 1.15, 0, .5); ground(loc(on(4.5), 5200, 300) * np.exp(-T(4.5) * .9) * smoothStep(0, .15, T(4.5)), 51.8, .20, 0, .3)
for k in range(46): ground(shard(1500 + (k * 977) % 3800), 51.78 + k * k * .0016 + .01 * (k % 3), .055, ((k * 7) % 13 - 6) / 7, .7)
for k in range(9): ground(contact(), 52.6 + k * .33 + rd.uniform(0, .1), .16, rd.uniform(-.8, .8), .8)
for i in range(12):
    g = 57 - .5 + .17 * ((i * 5) % 12); l = np.sin(2 * np.pi * i / 12) * .8; ground(swoop2(2.4, 1400, 420) * T(2.4) / 2.4, max(57.0, g), .30, l, .3); ground(rage(1.8, .8), g + 2.5, .34, l, .4)
for k in range(70): ground(loc(on(.03), 6000, 900) * np.exp(-T(.03) * 160), 62.6 + rd.random() * 7, .10 * rd.random(), rd.uniform(-.7, .7), .1)
for k, g in enumerate((65.2, 65.55, 65.9)): ground(shard(not_([74, 79, 86][k])), g, .13, .3, .9)

# ---------------------------------------------------------------- music: D minor pentatonic; 100 bpm on the march, 132 in battle
M = MUSIC
q = subprocess.run(["node", "-e", "const H=require('./web/music.js');const [a,b]=H.assemble2('lullaby',0);process.stdout.write(JSON.stringify([H.SAMPLE_RATE,Array.from(a,x=>+x.toFixed(4)),Array.from(b,x=>+x.toFixed(4))]))"], cwd=O, capture_output=True, text=True); import json; s0, a0, b0 = json.loads(q.stdout); lullaby = np.array([a0, b0], np.float32).T
if s0 != SAMPLE_RATE: x = np.arange(int(len(lullaby) * SAMPLE_RATE / s0)) * s0 / SAMPLE_RATE; lullaby = np.c_[np.interp(x, np.arange(len(lullaby)), lullaby[:, 0]), np.interp(x, np.arange(len(lullaby)), lullaby[:, 1])]
lullaby = lullaby / (np.sqrt((lullaby ** 2).mean()) + 1e-6) * .085; lullaby = np.tile(lullaby, (4, 1)); t = T(7.6)[:, None]; ground(lullaby[:len(t)] * smoothStep(0, .8, t) * (1 - smoothStep(6.6, 7.6, t)), 62.4, 1.15, 0, .5, M)
ground(string_([38, 50, 57], 8, 900, 2.5, 2), 0, .55, 0, .6, M); ground(fish([62, 69, 74], 6.6, "u", 2.2, 1.6), .6, .34, 0, .9, M); ground(string_([50, 57, 62, 65], 4.5, 2200, 2, 1.2), 3.2, .42, 0, .6, M); ground(fish([57, 62, 65, 69], 4, "a", 1.8, 1.2), 3.6, .34, 0, .9, M)
for k, (g, n) in enumerate(((1.0, 62), (1.9, 69), (2.4, 67), (3.3, 65), (4.2, 69), (4.7, 74), (5.5, 72), (6.6, 62), (7.2, 65), (7.8, 69), (8.4, 67), (9.6, 74), (10.2, 72), (10.8, 69), (11.4, 67), (12.0, 69), (12.7, 62))): ground(snap2(n), g, .42, -.25 + .5 * (k % 2), .6, M)
ground(string_([50, 53, 57], 7.5, 1300, 1.2, 1.4), 6.6, .40, 0, .6, M); ground(inside_(.7), 14.0, .5, 0, .5, M); ground(string_([38, 39, 45], 6.2, 700, 2.5, .3), 14.0, .8, 0, .5, M); ground(fish([50, 51, 57], 5.2, "o", 3, .3), 14.9, .5, 0, .9, M); ground(horn(26, 1.9, .8), 18.35, .8, 0, .5, M)
for i, g in enumerate((16.0, 17.2, 18.35, 19.0, 19.4, 19.7)): ground(inside_(.8, .85), g, .55, 0, .5, M)
P = .6                                                 # march
for b in range(26):
    g = 20.0 + b * P; to = .75 + .25 * smoothStep(0, 14, b)
    if g > 35.5: break
    ground(inside_(1), g, .62 * to, -.1, .3, M); (b % 2 == 1) and [ground(inside_(.6, 1.5), g + P * x, .40 * to, .35, .3, M) for x in (.5, .75)]; b % 4 == 3 and ground(inside_(.8, 1.2), g + P * .25, .4 * to, -.4, .3, M)
    for j in range(4): ground(neck_cord([38, 38, 41, 38, 43, 38, 41, 36][(b * 4 + j) % 8] + 12), g + j * P / 4, .42 * to, -.3 + .2 * j, .2, M)
for g, k, d in ((20.0, 26, 2.2), (22.4, 29, 1.5), (23.9, 26, 3.4), (27.6, 24, 1.8), (29.6, 26, 2.8), (32.6, 31, 2.6)): ground(horn(k, d), g, .85 if g != 23.9 else 1.1, 0, .4, M)
ground(fish([50, 57, 62, 65], 4.8, "a", .5, 1), 24.6, .75, 0, .8, M); ground(fish([50, 57, 62, 69], 3.4, "a", .6, .8), 29.4, .75, 0, .8, M); ground(string_([62, 65, 69], 3.6, 2600, .6, .8), 29.4, .5, 0, .6, M); ground(string_([57, 60, 64, 69], 2.8, 3000, 1.2, .2), 32.8, .6, 0, .6, M)
P = 60 / 132                                            # battle
for b in range(17):
    g = 35.6 + b * P
    if g > 43.0: break
    ground(inside_(1), g, .72, 0, .25, M); ground(inside_(.7, 1.45), g + P * .5, .46, .35, .25, M); b % 2 and ground(inside_(.7, 1.9), g + P * .75, .42, -.4, .25, M)
    for j in range(4): ground(neck_cord([50, 53, 50, 57, 50, 55, 53, 48][(b * 4 + j) % 8] + (12 if b > 8 else 0)), g + j * P / 4, .55, .3 - .2 * j, .2, M)
for i, (K, k) in enumerate((([50, 57, 62, 65], 26), ([53, 57, 60, 69], 29), ([55, 58, 62, 70], 31), ([57, 61, 64, 69], 33))): g = 35.6 + i * P * 4; d = P * 4 + .25; ground(fish([x + 12 if i > 1 else x for x in K], d, "a", .08, .3), g, .72, 0, .6, M); ground(horn(k, d), g, .72, 0, .3, M); ground(string_([x + 12 for x in K], d, 3400, .06, .3), g, .55, 0, .5, M)
for k, n in enumerate((74, 77, 79, 81, 84, 81, 86, 89)): ground(string_([n, n - 12], .5, 4200, .03, .2), 40.9 + k * .29, .42, 0, .5, M)
for i, g in enumerate(np.linspace(41.6, 43.3, 15)): ground(inside_(.9, 1.1 + i * .03), g, .30 + .03 * i, 0, .3, M)
c = 1 - .97 * smoothStep(43.9, 44.35, np.arange(N) / SAMPLE_RATE) * (1 - smoothStep(45.0, 45.4, np.arange(N) / SAMPLE_RATE)); VC = c.copy()      # dead silence before the bell
ground(fish([62], 3.4, "u", 1, 1.5), 46.6, .22, 0, .9, M); ground(string_([57, 62, 69], 3.3, 2400, 2.4, .1), 48.5, .75, 0, .5, M); ground(fish([62, 65, 69, 74], 3.2, "a", 2.4, .1), 48.6, .6, 0, .7, M)
ground(horn(26, 3.5), 51.75, 1.1, 0, .5, M); ground(fish([50, 57, 62, 65, 69], 5.5, "a", .1, 3), 51.8, .85, 0, .9, M); ground(string_([38, 50, 57, 62, 65], 6, 2000, .1, 3), 51.8, .8, 0, .7, M)
ground(string_([46, 53, 58, 62], 3.2, 1900, .8, 1), 56.9, .7, 0, .7, M); ground(string_([48, 55, 60, 64], 3.2, 2100, .7, 1.2), 59.6, .7, 0, .7, M); ground(fish([58, 62, 65, 70], 3.2, "a", .8, 1), 56.9, .6, 0, .9, M); ground(fish([60, 64, 67, 72], 3.4, "a", .7, 1.6), 59.6, .6, 0, .9, M)
for i in range(12): ground(inside_(.9), 59 + .17 * i, .42, np.sin(i) * .5, .4, M)
ground(string_([38, 50, 57], 7, 800, 1.5, 1.5), 62.6, .42, 0, .6, M); ground(horn(26, 2.4, .7), 67.3, .50, 0, .6, M); ground(inside_(1), 67.3, .75, 0, .8, M); ground(fish([50, 57, 62, 69], 2.6, "a", .15, 1.6), 67.3, .42, 0, .9, M)

# ---------------------------------------------------------------- hall reverb, mix, light compression
np.savez('_temp/opening2_layers.npz', n=MUSIC, s=SFX, v=GOLD2)
hushed = 1 - .985 * smoothStep(44.05, 44.6, np.arange(N) / SAMPLE_RATE) * (1 - smoothStep(45.40, 45.49, np.arange(N) / SAMPLE_RATE))      # effects and reverb must cut out too
GOLD2 *= c[:, None]; L = int(3.4 * SAMPLE_RATE); t = T(3.4); IR = np.stack([loc(rd.normal(0, 1, L), 4200, 140) * np.exp(-t * 2.1) * smoothStep(0, .02, t) for _ in (0, 1)], 1); m = 1 << int(np.ceil(np.log2(N + L))); V = np.stack([np.fft.irfft(np.fft.rfft(GOLD2[:, k], m) * np.fft.rfft(IR[:, k], m), m)[:N] for k in (0, 1)], 1); V *= .020 * hushed[:, None]
Z = MUSIC * .62 * c[:, None] + SFX * .72 * hushed[:, None] + V; e = np.sqrt(np.convolve((Z ** 2).mean(1), np.ones(4410) / 4410, "same") + 1e-6); g = np.minimum(1, (.30 / e) ** .55); Z = np.tanh(Z * g[:, None] * 1.5) ; tt = np.arange(N) / SAMPLE_RATE; Z *= (smoothStep(0, .6, tt) * (1 - smoothStep(69.0, 70, tt)))[:, None]; Z = Z / np.abs(Z).max() * .92
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SAMPLE_RATE); w.writeframes((Z * 32767).astype("<i2").tobytes())
r = [float(np.sqrt((Z[int(a * SAMPLE_RATE):int((a + 2) * SAMPLE_RATE)] ** 2).mean())) for a in range(0, 70, 2)]; print("DONE", " ".join(f"{a*2}:{x:.2f}" for a, x in enumerate(r)))
