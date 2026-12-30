"""Split audio for the web version: each event becomes its own sound, plus a looping track. python web_am_thanh.py RA_DIR"""
import json, os, sys, wave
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
    """mix the sounds in items, mark 0 = t0; anything before the mark is cut"""
    items = [i for i in items if (i[1] - t0) * SR + len(i[2]) > 0]
    L = int(max((i[1] - t0) * SR + len(i[2]) for i in items)) + int(tail * SR) + 1; d, v = np.zeros((L, 2)), np.zeros((L, 2))
    for _, t, x, s in items:
        k = int(round((t - t0) * SR)); x = x[-k:] if k < 0 else x; k = max(0, k); d[k:k + len(x)] += x; v[k:k + len(x)] += x * s
    y = (d + wet * reverb(v, 1.6, 3800)) * VOL_SFX * DR
    e = np.abs(y).max(1); idx = np.nonzero(e > .004)[0]; y = y[:idx[-1] + 1] if len(idx) else y[:10]
    n = min(len(y), int(.12 * SR)); y[-n:] *= np.linspace(1, 0, n)[:, None]; return y
DR = 1.15
CL = {}
# --- sounds tied to visuals
ev = cat("# ------------------------------------------------ INTRO", "# ------------------------------------------------ NUT BAM")
bo = ("nuoc =", "nen =", "riser(K(172)", "d = K(239)", "pos = np", "am = 1", "dark =", "put(np.tanh(eq(dark", "lite =", "put(np.tanh(eq(lite", "siz =", "put(norm(eq(white(d), 40, 260)) * on", "riser(K(219)")
ev = "\n".join(l for l in ev.split("\n") if not l.startswith(bo)) + "\nimpact(K(193), .8, .75)\n"
exec(ev)
edges = sorted(set([0.0] + [q[k] for q in Q for k in ("a", "p")])); full = edges[:]
for a, b in zip(edges, edges[1:] + [722.0]): full += list(np.arange(a + 6, b - 3, 6))
full = np.array(sorted(full)); bins = {}
for r in REC: bins.setdefault(int(np.searchsorted(full, r[0] * FPS + 1.2, "right") - 1), []).append(r)
cues = []
for i, items in sorted(bins.items()): CL[f"c{i}"] = render(items, full[i] / FPS); cues.append([round(float(full[i]), 2), f"c{i}"])
# --- interface sounds
def one(name, fn, tail=1.0): REC.clear(); fn(); CL[name] = render(list(REC), 1.0, tail)
exec(cat("def cham", "for i, (ty, k, lb"))
one("hien", lambda: hien(1.0)); one("bamJ", lambda: bam(1.0, 880)); one("bamK", lambda: bam(1.0, 1046.5)); one("bamL", lambda: bam(1.0, 1174.7)); one("hoanhao", lambda: (bam(1.0, 1174.7, 1.1), shimmer(1.03, .5, 9, .05, D5)))
def vaocham():
    d = .38; put(np.sin(osc(np.exp(curve(d, (0, np.log(420)), (1, np.log(48)))))) * curve(d, (0, 0), (.05, 1), (1, 0)), 1.0, .34, 0, .4); whoosh(1.0, .42, 3200, 1200, 240, .24, (0, 0), .25, .6)
one("vaocham", vaocham)
def nhan(): put(eq(white(.018), 1500, 7500) * np.exp(-T(.018) * 280), 1.0, .4, 0, .1); put(np.sin(osc(150 * np.exp(-T(.08) * 16) + 70)) * ad(.08, .002, 5), 1.0, .40, 0, .05); put(bell(392, .28, 1.0), 1.0, .13, 0, .3)
one("nhan", nhan, .4)
def truot(): impact(1.0, .9, .8, 0, False); put(np.tanh(2 * saw(curve(.5, (0, 170), (1, 58)))) * ad(.5, .004, 3), 1.0, .22, 0, .3); meow(1.06, .30, 780, .20)
one("truot", truot)
def tualai():
    d = .9; put(norm(sweep_band(white(d), np.exp(curve(d, (0, np.log(400)), (1, np.log(5200)))), .5)) * curve(d, (0, 0), (.8, 1), (1, 0)), 1.0, .30, 0, .3); [put(bell(f, .5)[::-1], 1.0 + i * .12, .09, 0, .5) for i, f in enumerate(D5[:5])]
one("tualai", tualai)
one("baodong", lambda: [put(np.sin(osc(740 if i % 2 else 622, .09)) * ad(.09, .004, 2), 1 + i * .13, .11, 0, .2) for i in range(4)], .3)
one("thang", lambda: ([put(bell(f, 1.8, 1.0), 1 + i * .09, .16, (-1) ** i * .3, .6) for i, f in enumerate((587.3, 740, 880, 1174.7))], impact(1.0, .4, .35, 0, False)))
one("thua", lambda: ([put(bell(f, 1.8, .6), 1 + i * .22, .15, 0, .7) for i, f in enumerate((587.3, 466.2, 392, 293.7))], impact(1.0, 1.2, .5, 0, False)))
one("chon", lambda: put(bell(880, .4, .8), 1.0, .12, 0, .3), .4)
# --- sounds for free combat
src_cat = cat("def hiss", "meow(K(15)"); exec(src_cat)
for i, v in enumerate((0, 1, 2)): one(f"cao{i}", lambda v=v: (whoosh(1.0, .24, 700 + 150 * v, 4200 + 500 * v, 900, .34, (-.3, .3), .35, .4), claw(1.03, .30)))
one("trung", lambda: (impact(1.0, .32, .60, 0, True), put(bell(587.3, .5, 1.4), 1.0, .08, 0, .4)))
one("trungnang", lambda: (impact(1.0, .85, .85, 0, True), put(bell(880, .8, 1.5), 1.0, .12, 0, .5)))
one("ne", lambda: whoosh(1.0, .30, 500, 2400, 700, .30, (-.2, .3), .3, .5))
one("nechuan", lambda: (whoosh(1.0, .5, 3000, 900, 260, .30, (0, 0), .2, .6), [put(bell(f, 1.0, 1.0), 1.0 + i * .05, .12, 0, .6) for i, f in enumerate((880, 1318.5, 1760))]))
one("nhay", lambda: whoosh(1.0, .26, 350, 1500, 900, .20, (0, 0), .3, .4))
one("dap", lambda: (splash(1.0, .10, .28), impact(1.0, .05, .14, 0, False)), .5)
one("buoc", lambda: (put(np.sin(osc(620 * (1 + .5 * T(.07) / .07))) * np.sin(np.pi * T(.07) / .07) ** 2, 1.0, .05, 0, .3), put(norm(eq(white(.05), 900, 3000)) * ad(.05, .004, 4), 1.0, .03)), .2)
one("ban", lambda: (whoosh(1.0, .4, 900, 3800, 1400, .30, (0, 0), .2, .4), put(np.sin(osc(np.exp(curve(.35, (0, np.log(1500)), (1, np.log(500)))))) * ad(.35, .003, 5), 1.0, .16, 0, .4)))
one("nosen", lambda: (impact(1.0, .5, .55, 0, False), shimmer(1.0, .5, 10, .05, D5)))
one("damda", lambda: (impact(1.0, 1.2, .85), splash(1.0, .8, .6)))
one("quet", lambda: whoosh(1.0, .6, 140, 800, 260, .60, (-.7, .7), .5, 1.0))
one("songda", lambda: (impact(1.0, 1.5, .85), splash(1.0, 1.3, .7), grind(1.0, .9, .25)))
one("tuongtia", lambda: riser(1.0, 1.05, .9, 140, 4000), .4)
one("gamcua", lambda: roar(1.0, 1.4, .85, 60)); one("choang", lambda: (grind(1.0, .8, .30), roar(1.05, .7, .45, 84, .4)))
def gamrong():
    roar(1.0, 1.6, .60, 88, 1.3); d = 1.5; f0 = curve(d, (0, 300), (.25, 620), (.6, 520), (1, 240)) * (1 + .03 * np.sin(2*np.pi*11*T(d))); put(norm(sweep_band(saw(f0) + .5 * saw(f0 * 1.5), curve(d, (0, 900), (.3, 2200), (1, 800)), .8)) * curve(d, (0, 0), (.1, 1), (.7, .7), (1, 0)), 1.0, .18, 0, .6)
one("gamrong", gamrong)
one("laotoi", lambda: (whoosh(1.0, .9, 180, 1500, 300, .60, (-.8, .8), .5, 1.0), shimmer(1.1, .6, 8, .04, D5)))
one("phunlua", lambda: (put(norm(sweep_band(white(1.7), curve(1.7, (0, 300), (.2, 900), (1, 420)), 1.1)) * curve(1.7, (0, 0), (.08, 1), (.8, .8), (1, 0)) * (1 + .4 * np.clip(eq(white(1.7), None, 18) * 20, -1, 1)), 1.0, .40, 0, .3), crackle(1.0, 1.6, 40, .10)))
one("denno", lambda: (impact(1.0, .5, .55, 0, False), crackle(1.0, .5, 24, .14), put(norm(eq(white(.6), 200, 1600)) * ad(.6, .01, 5), 1.0, .22, 0, .4)))
one("canhbao", lambda: [put(bell(f, .3, 1.2), 1.0 + i * .07, .10, 0, .3) for i, f in enumerate((1396.9, 1046.5))], .3)
one("dau", lambda: (impact(1.0, .5, .6, 0, False), meow(1.03, .26, 760, .18)))
one("thaden", lambda: [put(bell(f, 2.4, .7), 1.0 + i * .22, .12, (-1) ** i * .5, .8) for i, f in enumerate((587.3, 698.5, 880, 1046.5, 1174.7, 1396.9, 1760))])
# --- loop (seamless: fold the tail into the head)
LOOPS = {}
def loop(name, L, fn, vol=1.0, drive=1.0):
    REC.clear(); fn(); n = int(L * SR); d, v = np.zeros((n * 3, 2)), np.zeros((n * 3, 2))
    for _, t, x, s in REC:
        k = int(round(t * SR)) % n; m = min(len(x), n * 3 - k); d[k:k + m] += x[:m]; v[k:k + m] += x[:m] * s
    y = d + .8 * reverb(v, 2.0, 3200); y = (y[:n] + y[n:2 * n] + y[2 * n:]) * vol; y = np.tanh(y * drive * 1.1) / 1.1
    p = int(.1 * SR); CL[name] = np.concatenate([y[-p:], y, y[:2 * p]]); LOOPS[name] = L
music = cat("def strings", "pad((73.4, 146.8, 220), 1.4").replace('"nhac")', '"sfx")')
exec(music)
CH = [(73.4, (293.7, 349.2, 440)), (58.3, (233.1, 293.7, 349.2)), (49.0, (233.1, 293.7, 392)), (55.0, (220, 277.2, 329.6))]
def nhac_em():
    for b, (r_, tri) in enumerate(CH): pad((r_, r_ * 2, *tri[:2]), b * 2.0, 2.6, .20)
    for i, f in enumerate((587.3, 698.5, 880, 784, 698.5, 880, 1174.7, 1046.5)): put(bell(f * .5, 1.6, .5), i * 1.0, .12, (-1) ** i * .3, .6)
def nhac_danh(hot=.62):
    for b in range(32):
        t = b * .5; root, tri = CH[(b // 2) % 4]; drum(t, .42 * hot, 50)
        if b % 4 != 0: drum(t + .375, .24 * hot, 78, .3)
        if b % 2: drum(t + .25, .30 * hot, 64, -.3)
        for q in range(4): strings(tri[(0, 1, 2, 1)[q]] * (2 if q % 2 and b >= 8 else 1), .17, .30 * hot, t + q * .125, True, 1500 + 1500 * hot)
        strings(root, .48, .40 * hot, t, True, 700)
def nhac_gay():
    for b in range(32):
        t = b * .5; root, tri = CH[(b // 2) % 4]
        if b % 2 == 0: strings(tri[2] * 2, 1.05, .20, t, False, 2600)
        if b % 8 == 0: brass(root, 1.6, .28, t)
        for q in range(2): drum(t + q * .25 + .125, .16, 92, .4 * (-1) ** q)
def cong(t, vol):                                                       # gong and cymbals
    for f, a in ((210, 1), (318, .7), (467, .5), (702, .35), (1130, .25)): put(np.sin(osc(f * (1 - .012 * T(1.4) / 1.4))) * ad(1.4, .003, 5), t, vol * a * .5, .2, .4)
def che(t, vol): put(norm(eq(white(.16), 5200, 14000)) * ad(.16, .001, 6), t, vol, -.25, .3)
def nhac_rong():
    """lion dance drum: tung tung cac / tung cac tung"""
    TR = (1, 0, .5, 0, 1, 0, .35, .5, 1, 0, .6, .6, 1, .4, .7, .9); CA = (0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1); MEL = (587.3, 698.5, 784, 880, 1046.5, 880, 784, 698.5, 587.3, 784, 880, 1046.5, 1174.7, 1046.5, 880, 784)
    for b in range(8):
        for q in range(16):
            t = b * 2.0 + q * .125
            if TR[q]: drum(t, .50 * TR[q], 58, -.1)
            if CA[q]: put(norm(eq(white(.05), 1400, 5200)) * ad(.05, .001, 5) + .5 * np.sin(osc(980, .05)) * ad(.05, .001, 5), t, .22, .3, .25)
            if q % 4 == 2: che(t, .10)
            if q % 2 == 0: strings((73.4, 73.4, 87.3, 98.0)[b % 4], .22, .30, t, True, 800)
        cong(b * 2.0, .16)
        if b >= 2:
            for i in range(8): strings(MEL[(b * 8 + i) % 16] * .5, .24, .24, b * 2.0 + i * .25, True, 3000); put(bell(MEL[(b * 8 + i) % 16], .5, 1.2), b * 2.0 + i * .25, .05, .3 * (-1) ** i, .4)
        if b % 4 == 0: brass(73.4, 1.6, .26, b * 2.0)
VN = VOL_NHAC * .80
loop("nhac_em", 8.0, nhac_em, VN); loop("nhac_danh", 16.0, nhac_danh, VN); loop("nhac_gay", 16.0, nhac_gay, VN); loop("nhac_rong", 16.0, nhac_rong, VN)
def lp(fn, L=3.0): return lambda: put(fn(L), 0, 1, 0, .1)
def xf(x, L):                                                          # join head and tail for noise
    n = int(L * SR); k = len(x) - n; w = np.linspace(0, 1, k); y = x[:n].copy(); y[:k] = y[:k] * np.sqrt(w) + x[n:] * np.sqrt(1 - w); return y
def toi(L): d = L + .5; return xf(np.tanh(eq(sum(saw(f, d) for f in (41.2, 41.5, 61.9, 82.7)), 35, 900)) * .30 + norm(eq(white(d), 40, 260)) * .34, L)
def sang(L): d = L + .5; return xf(np.tanh(eq(sum(saw(v, d) for v in (146.8, 147.6, 220.3, 294.2)), 130, 3000) * .8) * .26 + norm(eq(white(d), 3500, 11000)) * .10, L)
def tu(L): d = L + .5; return xf((np.tanh(2 * saw(55.0, d)) * .4 + np.sin(osc(220, d)) * .6 + np.sin(osc(440, d)) * .3) * .22, L)
loop("chuong_toi", 3.0, lp(toi)); loop("chuong_sang", 3.0, lp(sang)); loop("tuluc", 3.0, lp(tu))
loop("ho_dem", 8.0, lambda: put(xf(norm(eq(white(8.6), 180, 900)), 8.0), 0, .05, 0, .1))
# --- combine into one file
G = int(.08 * SR); pos, buf, meta = 0, [], {}
for n, y in CL.items():
    pk = np.abs(y).max(); y = y * min(1, .97 / pk) if pk > .97 and n in LOOPS else np.clip(np.where(np.abs(y) > .8, np.sign(y) * (.8 + .18 * np.tanh((np.abs(y) - .8) / .18)), y), -.98, .98)
    meta[n] = [round(pos / SR, 4), round(len(y) / SR, 4)] + ([LOOPS[n]] if n in LOOPS else []); buf += [y, np.zeros((G, 2))]; pos += len(y) + G
x = np.concatenate(buf)
with wave.open(OUT + "/tieng.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
json.dump(dict(clips=meta, cues=cues), open(OUT + "/tieng.json", "w"))
print("AM THANH", len(CL), "tieng", len(cues), "moc", round(pos / SR, 1), "giay"); print([(k, round(len(v) / SR, 1)) for k, v in CL.items() if len(v) > 4 * SR])
