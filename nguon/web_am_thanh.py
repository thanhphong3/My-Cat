"""Tach am thanh cho ban web: moi su kien thanh mot tieng rieng + vong nhac lap. python web_am_thanh.py RA_DIR, roi node web_goi_am.mjs
Moc thoi gian lay tu am_thanh_game.py; chat tieng thi dinh nghia lai o day (go, da trong, day dan, nuoc, vai). Nhac lay tu web/nhac.js. am_muc.json: do to chuan cua tung tieng."""
import json, os, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]
__file__ = os.path.join(HERE, "am_thanh_game.py")
src = open(__file__, encoding="utf-8").read()
cat = lambda a, b=None: src[src.index(a):src.index(b) if b else None]
exec(src[:src.index("# ------------------------------------------------ INTRO")])
WT = {}; exec(open(os.path.join(HERE, "web_data.py"), encoding="utf-8").read().replace('if __name__ == "__main__": main()', "").replace("__file__", repr(__file__)), WT); Q = WT["Q"]
exec(cat("def reverb", "sfx = BUS"))
REC, CUR = [], [None]
def put(x, t, vol=1.0, pan=0.0, send=.25, bus="sfx"):
    p = pan[:len(x)] if isinstance(pan, np.ndarray) else pan; x = x * vol
    REC.append((t if CUR[0] is None else CUR[0], t, np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.2, send))
# ------------------------------------------------ CHAT TIENG MOI: am, tron, khong co gi rit tren 5 kHz
tron_ = lambda d, a=.01, k=4.0: np.sin(np.minimum(1, T(d) / a) * np.pi / 2) ** 2 * np.exp(-T(d) * k / d) * np.minimum(1, (d - T(d)) / (.15 * d))
D5 = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3, 698.5]                  # re thu ngu cung, thap hon ban cu mot quang tam
def whoosh(t, d, f0, fp, f1, vol, pan=(0, 0), peak=.6, body=.35):
    """vat ao luot qua khong khi: on hep dai, phap phong nhe, khong xi"""
    ha = lambda f: 190 * (f / 190) ** .78 if f > 190 else f
    d *= 1.12; u = np.linspace(0, 1, int(SR * d)); env = np.where(u < peak, np.sin(np.pi / 2 * np.minimum(1, u / peak)) ** 2.4, np.cos(np.pi / 2 * np.maximum(0, u - peak) / (1 - peak)) ** 2)
    fc = np.exp(curve(d, (0, np.log(ha(f0))), (peak, np.log(ha(fp))), (1, np.log(ha(f1))))); vai = 1 + .22 * np.sin(2 * np.pi * (17 + rng.uniform(-3, 3)) * T(d) + rng.uniform(0, 6))
    x = norm(sweep_band(white(d), fc, .42)) * vai + (body + .25) * norm(sweep_band(white(d), fc * .36, .5)); put(eq(x, 70, 3200, 2) * env, t, vol, curve(d, (0, pan[0] * .7), (1, pan[1] * .7)), .32)
def mat_trong(t, f, d, vol, pan=0.0, send=.22, trung=1.1):
    """da trong cang tron: bon kieu rung, cao do chung xuong"""
    x = T(d); p = osc(f * (1 + trung * np.exp(-x * 26))); put(sum(a * np.sin(p * h) * np.exp(-x * k / d) for h, a, k in ((1, 1, 4.2), (1.59, .36, 8), (2.14, .18, 12), (2.65, .09, 17))) * np.minimum(1, x / .0025) * np.minimum(1, (d - x) / .05), t, vol, pan, send)
def go_moc(t, f, vol, pan=0.0, send=.3):
    """hai thanh go cham nhau"""
    x = T(.18); put((np.sin(osc(f, .18)) * np.exp(-x * 30) + .35 * np.sin(osc(f * 2.43, .18)) * np.exp(-x * 62) + .12 * np.sin(osc(f * 4.1, .18)) * np.exp(-x * 110)) * np.minimum(1, x / .0015), t, vol, pan, send)
def debris(t, d, n, vol, lo=250, hi=1700, spread=.8):
    for _ in range(int(n * .6)):
        q = rng.uniform(.03, .09); f = np.exp(rng.uniform(np.log(lo * .7), np.log(hi * .6))); x = T(q); r = rng.beta(1.2, 2.6)
        put(eq(np.sin(2*np.pi*f*x) + .4*np.sin(2*np.pi*f*1.73*x) + .35*rng.standard_normal(len(x)), None, 2400, 2) * np.exp(-x*6/q) * np.minimum(1, x / .002), t + r * d, vol * rng.uniform(.3, 1) * (1 - .6 * r), rng.uniform(-spread, spread) * .7, .4)
def impact(t, size=1.0, vol=1.0, pan=0.0, stone=True):
    """cu danh: dui boc vai, da trong, than go, hoi dat; trong luong nam o 70-400 Hz"""
    d = .05 + .05 * size; put(eq(white(d), 220, 2600, 2) * tron_(d, .002, 5), t, .30 * vol, pan, .25)
    go_moc(t, 350 - 70 * min(1.5, size), .46 * vol, pan, .25)
    mat_trong(t, 74 - 14 * min(1.5, size), .42 + .40 * size, .82 * vol, pan * .4, .22)
    d = .5 + .6 * size; x = np.sin(osc(34 + 26 * np.exp(-T(d) * 6))); put(x * tron_(d, .012, 4.5), t, .55 * vol * min(1, size), 0, 0)
    d = .4 + .9 * size; put(norm(eq(white(d), 60, 380, 2)) * tron_(d, .015, 5), t + .008, .30 * vol, pan * .3, .5)
    if stone: debris(t + .05, .5 + .7 * size, int(6 + 14 * size), .10 * vol)
def splash(t, size=1.0, vol=1.0, pan=0.0):
    """nuoc ho: tum tram, roi bot noi len"""
    d = .8 + .6 * size; x = norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(380)), (.1, np.log(1300)), (.5, np.log(1700)), (1, np.log(700)))), .8))
    put(x * curve(d, (0, 0), (.035, 1), (.15, .5), (.4, .25), (1, 0)), t, .24 * vol, pan, .35); put(norm(eq(white(d), 90, 420, 2)) * tron_(d, .014, 6), t, .42 * vol, pan, .25)
    y = np.sin(osc(120 * np.exp(-T(.34) * 9) + 52)) * tron_(.34, .006, 5); put(y, t, .55 * vol * size, pan, .15)
    for _ in range(int(14 + 16 * size)):
        q = rng.uniform(.035, .10); f = rng.uniform(260, 900); r = rng.beta(1.3, 2.2); put(np.sin(osc(f * (1 + .8 * T(q) / q))) * np.sin(np.pi * T(q) / q) ** 2 * np.exp(-T(q) * 2 / q), t + .08 + r * d * 1.3, vol * .09 * rng.uniform(.3, 1), pan + rng.uniform(-.5, .5), .45)
def gay(f, d, sang=.5):
    """day dan tranh (Karplus-Strong), gay cach dau day mot khuc nen tieng tron"""
    L = SR / f; n = int(SR * d); N = int(L); b = rng.uniform(-1, 1, N); m = max(3, int(N * (1 - sang) * .22)); w = np.hanning(m + 2)[1:-1]; w /= w.sum(); b = np.convolve(np.tile(b, 3), w, "same")[N:2 * N]; b = b - .8 * np.roll(b, int(N * .22)); b -= b.mean(); b /= np.abs(b).max() + 1e-9
    F = np.fft.rfft(b); k = np.arange(len(F)); F = F / (1 + (k * f / 2000) ** 2); out = np.zeros(n + N); tat = np.exp(-.0035 * 440 / max(f, 120) * 1.5) * np.exp(-(k / 26) ** 2 * .05)
    for i in range(0, n, N): out[i:i + N] = np.fft.irfft(F, N); F = F * tat
    y = out[:n]; r = np.interp(np.arange(n) * f * N / SR, np.arange(len(out)), out) if f * N / SR <= 1 else y; return r * np.minimum(1, T(d)[:n] / .0015) * np.minimum(1, (d - T(d)[:n]) / (.35 * d))
def bell(f, d=1.8, bright=1.0):
    """tieng bao: day tranh chong len chuong dong nho; not cao ha mot quang tam cho diu"""
    while f > 900: f /= 2
    t = T(d); ch = sum(a * np.sin(2*np.pi*f*m*t) * np.exp(-t * q) for m, a, q in ((1, .55, 3.0), (2.0, .16 * bright, 5), (2.76, .07 * bright, 9))) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / (.3 * d)); y = .75 * gay(f, d, min(.75, .35 + .2 * bright)); return ch + y[:len(ch)]
def shimmer(t, d, n, vol, scale, up=True):
    """vuot day dan tranh: it not, deu tay, khong phai bui lap lanh"""
    n = max(3, min(9, int(n * .5)))
    for i in range(n):
        f = D5[min(6, int((i / max(1, n - 1)) * 6.99))] if up else D5[rng.integers(7)]
        put(gay(f * (2 if i % 4 == 3 and f < 450 else 1), 1.2, .5), t + (i + rng.uniform(-.12, .12) * (i > 0)) / n * d, vol * 1.7 * rng.uniform(.6, 1), -.5 + i / n, .6)
def crackle(t, d, n, vol):
    """cui no lach tach"""
    for _ in range(int(n * .6)):
        q = rng.uniform(.012, .04); f = rng.uniform(600, 1900); x = T(q); put(eq(np.sin(2*np.pi*f*x) + .6*rng.standard_normal(len(x)), 200, 2800, 2) * np.exp(-x*6/q) * np.minimum(1, x / .001), t + d * rng.beta(3, 1.1), vol * rng.uniform(.3, 1), rng.uniform(-.5, .5), .35)
def bloom(t, chord, vol):
    """sen no: nuoc day len, ba not tranh, hoi am"""
    whoosh(t - .30, .55, 250, 1100, 420, .24 * vol, (0, 0), .62); mat_trong(t, 66, .6, .45 * vol); splash(t, .25, .22 * vol); d = 1.5; put(sum(np.sin(osc(f * .5, d)) for f in chord) / len(chord) * curve(d, (0, 0), (.15, 1), (1, 0)) ** 1.5, t, .26 * vol, 0, .6)
    for i, f in enumerate(chord): put(bell(f, 2.2, .6), t + .02 + i * .075, .15 * vol, (-1) ** i * .35, .6)
def roar(t, d, vol, f=62, open_=1.0):
    """gam bang hoi nguc: co hong mo ra roi khep, khong gat"""
    n = int(SR * d); jit = eq(rng.standard_normal(n), None, 9); jit = jit / jit.std(); f0 = curve(d, (0, f * .8), (.22, f * 1.3), (.55, f * 1.12), (1, f * .6)) * (1 + .035 * jit); hoi = eq(white(d), None, 1800, 2)
    src = eq(saw(f0), None, 1400, 2) + .7 * np.sin(osc(f0 * .5)) + 1.1 * hoi * (.45 + .55 * np.sin(osc(f0 * .5)) ** 2)
    y = sum(a * sweep_band(src, curve(d, (0, c * .7), (.28, c * (1 + .4 * open_)), (.6, c * 1.15), (1, c * .7)), w) for c, a, w in ((140, 1.2, .7), (380, 1, .5), (820, .42, .4), (1600, .10, .4)))
    y = np.tanh(1.4 * norm(y)) * curve(d, (0, 0), (.14, 1), (.6, .8), (1, 0)) ** 1.2; put(eq(y, 45, 2600, 2), t, .46 * vol, 0, .5)
    for s in (-1, 1): put(eq(np.roll(y, 800 + 300 * s), 45, 800, 2), t + .02, .2 * vol, .5 * s, .45)
def meow(t, d, f, vol, pan=0.0):
    d *= 1.1; x = T(d); f0 = curve(d, (0, f * .8), (.3, f * 1.16), (.6, f * 1.05), (1, f * .7)) * .86 * (1 + .010 * np.sin(2*np.pi*5.6*x)); src = eq(saw(f0), None, 2400, 2) + .05 * white(d)
    y = sum(a * sweep_band(src, curve(d, *p), w, 512) for a, w, p in ((1.0, .6, ((0, 420), (.2, 560), (.45, 900), (.7, 760), (1, 420))), (.35, .4, ((0, 1200), (.2, 1900), (.45, 1600), (1, 900)))))
    put(eq(norm(y), 250, 3200, 2) * curve(d, (0, 0), (.16, .5), (.4, 1), (.7, .65), (1, 0)) ** 1.3, t, vol, pan, .4)
def riser(t, d, vol, f0=200, f1=5000):
    """cang dan: gio don lai va day bau vuot len, tat truoc dinh"""
    f1 = min(f1, 1700); e = np.sin(np.pi / 2 * curve(d, (0, 0), (.94, 1), (1, 0))) ** 2.2; put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(f0 * .8)), (1, np.log(f1)))), .5)) * e, t, .28 * vol, 0, .35)
    f = np.exp(curve(d, (0, np.log(110)), (1, np.log(293.7)))) * (1 + .008 * np.sin(2*np.pi*5.2*T(d))); put((np.sin(osc(f)) + .3 * np.sin(osc(2 * f)) + .1 * np.sin(osc(3 * f))) * e, t, .16 * vol, 0, .45)
def grp(f):
    def g(t, *a, **k):
        top = CUR[0] is None
        if top: CUR[0] = t
        try: f(t, *a, **k)
        finally:
            if top: CUR[0] = None
    return g
for n in ("whoosh", "debris", "impact", "splash", "shimmer", "crackle", "bloom", "roar", "grind", "meow", "riser"): globals()[n] = grp(globals()[n])
def render(items, t0, tail=1.2, wet=.75):
    """tron cac am trong items, moc 0 = t0; phan truoc moc bi cat"""
    items = [i for i in items if (i[1] - t0) * SR + len(i[2]) > 0]
    L = int(max((i[1] - t0) * SR + len(i[2]) for i in items)) + int(tail * SR) + 1; d, v = np.zeros((L, 2)), np.zeros((L, 2))
    for _, t, x, s in items:
        k = int(round((t - t0) * SR)); x = x[-k:] * np.minimum(1, np.arange(len(x) + k) / 288)[:, None] if k < 0 else x; k = max(0, k); d[k:k + len(x)] += x; v[k:k + len(x)] += x * s
    y = (d + wet * reverb(v, 1.6, 3800)) * VOL_SFX * DR
    e = np.abs(y).max(1); idx = np.nonzero(e > .004)[0]; y = y[:idx[-1] + 1] if len(idx) else y[:10]
    n = min(len(y), int(.12 * SR)); y[-n:] *= np.linspace(1, 0, n)[:, None]; return y
DR = 1.15
CL = {}
# --- tieng gan voi hinh
ev = cat("# ------------------------------------------------ INTRO", "# ------------------------------------------------ NUT BAM")
bo = ("nuoc =", "nen =", "riser(K(172)", "d = K(239)", "pos = np", "am = 1", "dark =", "put(np.tanh(eq(dark", "lite =", "put(np.tanh(eq(lite", "siz =", "put(norm(eq(white(d), 40, 260)) * on", "riser(K(219)", "    d = .16; put(np.sin(osc(np.exp(curve(d, (0, np.log(4200))")
ev = "\n".join(l for l in ev.split("\n") if not l.startswith(bo)) + "\nimpact(K(193), .8, .75)\n"
exec(ev)
edges = sorted(set([0.0] + [q[k] for q in Q for k in ("a", "p")])); full = edges[:]
for a, b in zip(edges, edges[1:] + [722.0]): full += list(np.arange(a + 6, b - 3, 6))
full = np.array(sorted(full)); bins = {}
for r in REC: bins.setdefault(int(np.searchsorted(full, r[0] * FPS + 1.2, "right") - 1), []).append(r)
cues = []
for i, items in sorted(bins.items()): CL[f"c{i}"] = render(items, full[i] / FPS); cues.append([round(float(full[i]), 2), f"c{i}"])
# --- tieng giao dien
def one(name, fn, tail=1.0): REC.clear(); fn(); CL[name] = render(list(REC), 1.0, tail)
exec(cat("def cham", "for i, (ty, k, lb"))
def cham(t0, t1, vol=1.0):
    d = .5; put(np.sin(osc(np.exp(curve(d, (0, np.log(260)), (1, np.log(52)))))) * np.sin(np.pi * np.linspace(0, 1, int(SR * d)) ** .5) ** 1.5, t0 - .04, .30 * vol, 0, .4); whoosh(t0 - .06, .46, 1500, 700, 200, .22 * vol, (0, 0), .25, .6)
def hien(t, vol=1.0):
    for i, f in enumerate((587.3, 880)): put(gay(f, .7, .5), t + i * .07, .16 * vol, 0, .45)
def bam(t, f=880, vol=1.0):
    """bam trung: mo go, roi day tranh ngan"""
    f = f if f < 900 else f / 2; go_moc(t, 392, .30 * vol, 0, .2); mat_trong(t, 92, .22, .34 * vol, 0, .12)
    for i, m in enumerate((1, 1.5)): put(bell(f * m, 1.1, .7), t + .012 + i * .055, .15 * vol, (-1) ** i * .25, .5)
one("hien", lambda: hien(1.0)); one("bamJ", lambda: bam(1.0, 880)); one("bamK", lambda: bam(1.0, 1046.5)); one("bamL", lambda: bam(1.0, 1174.7)); one("hoanhao", lambda: (bam(1.0, 1174.7, 1.1), shimmer(1.03, .5, 9, .05, D5)))
def vaocham():
    d = .38; put(np.sin(osc(np.exp(curve(d, (0, np.log(420)), (1, np.log(48)))))) * curve(d, (0, 0), (.05, 1), (1, 0)), 1.0, .34, 0, .4); whoosh(1.0, .42, 3200, 1200, 240, .24, (0, 0), .25, .6)
one("vaocham", vaocham)
def nhan(): put(eq(white(.018), 1500, 7500) * np.exp(-T(.018) * 280), 1.0, .4, 0, .1); put(np.sin(osc(150 * np.exp(-T(.08) * 16) + 70)) * ad(.08, .002, 5), 1.0, .40, 0, .05); put(bell(392, .28, 1.0), 1.0, .13, 0, .3)
one("nhan", lambda: (go_moc(1.0, 430, .42, 0, .15), mat_trong(1.0, 110, .14, .30, 0, .08)), .4)
def truot(): impact(1.0, .8, .8, 0, False); d = .5; put(eq(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(900)), (1, np.log(260)))), .6)), None, 2200) * ad(d, .01, 3.5), 1.0, .30, 0, .3); meow(1.06, .30, 640, .16)
one("truot", truot)
def tualai():
    d = .9; put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(400)), (1, np.log(5200)))), .5)) * curve(d, (0, 0), (.8, 1), (1, 0)), 1.0, .30, 0, .3); [put(bell(f, .5)[::-1], 1.0 + i * .12, .09, 0, .5) for i, f in enumerate(D5[:5])]
one("tualai", tualai)
one("baodong", lambda: [go_moc(1 + i * .13, 372 if i % 2 else 430, .3, 0, .3) for i in range(4)], .4)
one("thang", lambda: ([put(bell(f, 1.8, 1.0), 1 + i * .09, .16, (-1) ** i * .3, .6) for i, f in enumerate((587.3, 740, 880, 1174.7))], impact(1.0, .4, .35, 0, False)))
one("thua", lambda: ([put(bell(f, 1.8, .6), 1 + i * .22, .15, 0, .7) for i, f in enumerate((587.3, 466.2, 392, 293.7))], impact(1.0, 1.2, .5, 0, False)))
one("chon", lambda: (go_moc(1.0, 520, .16, 0, .3), put(gay(440, .6, .45), 1.0, .14, 0, .4)), .4)
# --- tieng cho tran dau tu do
src_cat = cat("def hiss", "meow(K(15)"); exec(src_cat)
def hiss(t, d, vol, pan=0.0): put(norm(sweep_band(white(d), curve(d, (0, 1700), (.2, 2700), (1, 2100)), .5)) * curve(d, (0, 0), (.15, 1), (.6, .6), (1, 0)) ** 1.3 * (1 + .25 * np.sin(2*np.pi*23*T(d))), t, vol * .7, pan, .3)
def claw(t, vol, pan=0.0):
    """ba vuot xe qua vai lua: ngan, tram dan, khong keng kim loai"""
    for i in range(3): d = .15; put(eq(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(1900 - 180 * i)), (1, np.log(520)))), .45)), 200, 2600, 2) * tron_(d, .007, 4.5), t + i * .028, vol * .85, pan + .18 * (i - 1), .3)
    put(np.sin(osc(np.exp(curve(.12, (0, np.log(240)), (1, np.log(110)))))) * tron_(.12, .005, 5), t + .02, vol * .5, pan, .15)
for i, v in enumerate((0, 1, 2)): one(f"cao{i}", lambda v=v: (whoosh(1.0, .24, 700 + 150 * v, 4200 + 500 * v, 900, .34, (-.3, .3), .35, .4), claw(1.03, .30)))
one("trung", lambda: (impact(1.0, .30, .62, 0, False), go_moc(1.004, 390, .30), claw(1.0, .22)))
one("trungnang", lambda: (impact(1.0, .8, .85, 0, True), go_moc(1.0, 300, .46), claw(1.0, .24), mat_trong(1.035, 52, .8, .4)))
one("ne", lambda: whoosh(1.0, .30, 500, 2400, 700, .30, (-.2, .3), .3, .5))
one("nechuan", lambda: (whoosh(1.0, .5, 3000, 900, 260, .30, (0, 0), .2, .6), [put(bell(f, 1.0, 1.0), 1.0 + i * .05, .12, 0, .6) for i, f in enumerate((880, 1318.5, 1760))]))
one("nhay", lambda: whoosh(1.0, .26, 350, 1500, 900, .20, (0, 0), .3, .4))
one("dap", lambda: (splash(1.0, .10, .28), impact(1.0, .05, .14, 0, False)), .5)
one("buoc", lambda: (put(np.sin(osc(330 * (1 + .4 * T(.07) / .07))) * np.sin(np.pi * T(.07) / .07) ** 2, 1.0, .05, 0, .3), put(norm(eq(white(.06), 250, 1100, 2)) * tron_(.06, .008, 4), 1.0, .035)), .2)
one("ban", lambda: (whoosh(1.0, .4, 500, 1700, 700, .28, (0, 0), .2, .5), put(gay(392, .5, .4), 1.0, .22, 0, .4), go_moc(1.0, 300, .16)))
one("nosen", lambda: (impact(1.0, .5, .55, 0, False), shimmer(1.0, .5, 10, .05, D5)))
one("damda", lambda: (impact(1.0, 1.2, .85), splash(1.0, .8, .6)))
one("quet", lambda: whoosh(1.0, .6, 140, 800, 260, .60, (-.7, .7), .5, 1.0))
one("songda", lambda: (impact(1.0, 1.5, .85), splash(1.0, 1.3, .7), grind(1.0, .9, .25)))
one("tuongtia", lambda: riser(1.0, 1.05, .9, 140, 4000), .4)
one("gamcua", lambda: roar(1.0, 1.4, .85, 60)); one("choang", lambda: (grind(1.0, .8, .30), roar(1.05, .7, .45, 84, .4)))
def gamrong():
    roar(1.0, 1.7, .62, 78, 1.1); d = 1.6; x = T(d); f0 = curve(d, (0, 150), (.25, 262), (.6, 233), (1, 120)) * (1 + .02 * np.sin(2*np.pi*6*x)); put(eq(sum(np.sin(osc(f0 * k)) * a for k, a in ((1, 1), (2, .5), (3, .25), (1.5, .3))), None, 1500) * curve(d, (0, 0), (.2, 1), (.7, .7), (1, 0)), 1.0, .16, 0, .7)
one("gamrong", gamrong)
one("laotoi", lambda: (whoosh(1.0, .9, 180, 1500, 300, .60, (-.8, .8), .5, 1.0), shimmer(1.1, .6, 8, .04, D5)))
one("phunlua", lambda: (put(eq(norm(sweep_band(white(1.8), curve(1.8, (0, 200), (.2, 560), (1, 260)), 1.0)), 50, 1900, 2) * curve(1.8, (0, 0), (.12, 1), (.7, .75), (1, 0)) * (1 + .35 * np.clip(eq(white(1.8), None, 11) * 20, -1, 1)), 1.0, .42, 0, .35), crackle(1.0, 1.6, 30, .09)))
one("denno", lambda: (impact(1.0, .5, .55, 0, False), crackle(1.0, .5, 18, .10), put(norm(eq(white(.6), 150, 900, 2)) * tron_(.6, .015, 5), 1.0, .22, 0, .4)))
one("canhbao", lambda: (go_moc(1.0, 520, .26, -.1, .3), go_moc(1.10, 430, .22, .1, .3), put(gay(523.3, .6, .5), 1.0, .10, 0, .4)), .3)
one("dau", lambda: (impact(1.0, .5, .6, 0, False), meow(1.03, .26, 760, .18)))
one("thaden", lambda: [put(bell(f, 2.4, .7), 1.0 + i * .22, .12, (-1) ** i * .5, .8) for i, f in enumerate((587.3, 698.5, 880, 1046.5, 1174.7, 1396.9, 1760))])
# --- vong lap (lien mach: gap duoi vao dau)
LOOPS = {}
def loop(name, L, fn, vol=1.0, drive=1.0):
    REC.clear(); fn(); n = int(L * SR); d, v = np.zeros((n * 3, 2)), np.zeros((n * 3, 2))
    for _, t, x, s in REC:
        k = int(round(t * SR)) % n; m = min(len(x), n * 3 - k); d[k:k + m] += x[:m]; v[k:k + m] += x[:m] * s
    y = d + .8 * reverb(v, 2.0, 3200); y = (y[:n] + y[n:2 * n] + y[2 * n:]) * vol; y = np.tanh(y * drive * 1.1) / 1.1
    p = int(.1 * SR); CL[name] = np.concatenate([y[-p:], y, y[:2 * p]]); LOOPS[name] = L
# nhac: lay thang tu web/nhac.js de ca tro choi chung mot dan nhac
JS = "const H=require(process.argv[1]),c=(...l)=>{const n=l[0][0].length,f=new Float32Array(2*n);for(const x of l)for(let j=0;j<n;j++){f[2*j]+=x[0][j];f[2*j+1]+=x[1][j]}return Buffer.from(f.buffer)},i=process.argv[2]==='ho'?[0,1,2]:process.argv[2]==='danh'?[0]:[1,2];process.stdout.write(c(...i.map(k=>H.lam(process.argv[2]==='ho'?'ho':'tran',k))))"
def nhac_js(name, khoa, dB):
    y = np.frombuffer(subprocess.run(["node", "-e", JS, os.path.join(HERE, "web", "nhac.js"), khoa], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float); n = len(y) * SR // 32000
    F = np.fft.rfft(y, axis=0); Z = np.zeros((n // 2 + 1, 2), complex); Z[:len(F)] = F; y = np.fft.irfft(Z, n, axis=0) * n / len(y); y *= 10 ** (dB / 20) / np.sqrt((y ** 2).mean()); p = int(.1 * SR); CL[name] = np.concatenate([y[-p:], y, y[:2 * p]]); LOOPS[name] = n / SR
nhac_js("nhac_em", "ho", -20.5); nhac_js("nhac_danh", "danh", -20.5); nhac_js("nhac_gay", "gay", -22.5)
def lp(fn, L=3.0): return lambda: put(fn(L), 0, 1, 0, .1)
def xf(x, L):                                                          # noi dau duoi cho tieng on
    n = int(L * SR); k = len(x) - n; w = np.linspace(0, 1, k); y = x[:n].copy(); y[:k] = y[:k] * np.sqrt(w) + x[n:] * np.sqrt(1 - w); return y
def toi(L): d = L + .5; return xf(eq(sum(np.sin(osc(f, d)) * a for f, a in ((41.2, 1), (41.6, .8), (61.9, .6), (82.7, .4), (123.5, .2))), 30, 500) * .16 + norm(eq(white(d), 40, 220, 2)) * .26, L)
def sang(L): d = L + .5; return xf(sum(np.sin(osc(f, d)) * a for f, a in ((146.8, 1), (147.5, .8), (220.2, .6), (293.6, .45), (294.5, .35), (440.4, .15))) * .12 * (1 + .12 * np.sin(2*np.pi*2*T(d))) + norm(sweep_band(white(d), np.full(int(SR * d), 900.0), .7)) * .07, L)
def tu(L): d = L + .5; x = T(d); return xf((np.sin(osc(73.4, d)) * .8 + np.sin(osc(146.8, d)) * .5 + np.sin(osc(220.2, d)) * .22) * (.8 + .2 * np.sin(2*np.pi*4*x)) * .2 + norm(eq(white(d), 120, 700, 2)) * .05, L)
loop("chuong_toi", 3.0, lp(toi)); loop("chuong_sang", 3.0, lp(sang)); loop("tuluc", 3.0, lp(tu))
loop("ho_dem", 8.0, lambda: put(xf(norm(eq(white(8.6), 180, 900)), 8.0), 0, .05, 0, .1))
# --- gop thanh mot file
# --- lam diu lan cuoi, roi can do to theo am_muc.json (thap hon ban cu 1.5 dB; cac tieng nghe lien tuc thi thap hon nua)
MUC = json.load(open(os.path.join(HERE, "am_muc.json"))); BOT = dict(cao0=0, cao1=0, cao2=0, trung=-1, trungnang=-2.5, damda=-2.5, songda=-2.5, truot=-2.5, thang=-4, thua=-4, hien=-3, canhbao=-4, hoanhao=-3, nhan=-3, chon=-3, bamK=-3, chuong_toi=-3, chuong_sang=-4, tuluc=-2)
def diu(x):
    n = len(x); m = n + 4096; f = np.fft.rfftfreq(m, 1 / SR); g = 1 / np.sqrt(1 + (f / 6000) ** 4) * (1 - .32 * np.exp(-(np.log2(np.maximum(f, 1) / 3200) / .8) ** 2)); return np.fft.irfft(np.fft.rfft(x, m, axis=0) * g[:, None], m, axis=0)[:n]
def muc(x): k = len(x) // 1200; e = np.sqrt((x[:k * 1200].reshape(k, -1) ** 2).mean(1)); return 20 * np.log10(np.sort(e)[-max(1, min(6, k // 4)):].mean() + 1e-6)
for n in CL:
    if n.startswith("nhac_"): continue
    y = diu(CL[n]) if n not in LOOPS else CL[n]; CL[n] = y * 10 ** ((MUC[n] + BOT.get(n, -1.5) - muc(y)) / 20) if n in MUC and len(y) >= 1200 else y
G = int(.08 * SR); pos, buf, meta = 0, [], {}
for n, y in CL.items():
    pk = np.abs(y).max(); y = y * min(1, .97 / pk) if pk > .97 and n in LOOPS else np.clip(np.where(np.abs(y) > .8, np.sign(y) * (.8 + .18 * np.tanh((np.abs(y) - .8) / .18)), y), -.98, .98)
    meta[n] = [round(pos / SR, 4), round(len(y) / SR, 4)] + ([LOOPS[n]] if n in LOOPS else []); buf += [y, np.zeros((G, 2))]; pos += len(y) + G
meta["nhac_rong"] = list(meta["nhac_danh"])      # bai du phong, dung chung cho nhe tep
x = np.concatenate(buf)
with wave.open(OUT + "/tieng.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
json.dump(dict(clips=meta, cues=cues), open(OUT + "/tieng.json", "w"))
print("AM THANH", len(CL), "tieng", len(cues), "moc", round(pos / SR, 1), "giay"); print([(k, round(len(v) / SR, 1)) for k, v in CL.items() if len(v) > 4 * SR])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT + "/tieng.wav", "-b:a", "128k", OUT + "/tieng.mp3"], check=True)
