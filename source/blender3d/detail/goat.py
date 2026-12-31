import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("goat")
W1, W2, PINK_, SG, SG2, GOLD2, LACQUER2, TOUCH_, CREAM, D1, D2 = (1, .985, .95), (.86, .80, .75), (.95, .56, .50), (.72, .56, .40), (.36, .27, .24), (.98, .76, .32), (.86, .20, .16), (.20, .30, .62), (.98, .93, .84), (.66, .49, .42), (.38, .29, .32)
fur_ = blotch_(W2, W1, 6.); th = dict(shine=.35, outline=1.1, layer_=LONG_)
def goat_horn(D, r, n=30, **o):
    CL_ = bend2(np.array(D, F), 9); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(CL_, axis=0), axis=1))]) ; l /= l[-1]
    def t_(P): j = np.argmin(((P[:, None] - CL_[None]) ** 2).sum(2), 1); return l[j]
    return pipe(CL_, [r * (1 - x) ** .62 * (1 + .075 * np.sin(x * n * 2.2)) + .008 for x in l], color2=lambda P, N: mix_(V3(*SG), V3(*SG2), np.clip(t_(P) * 1.1 - .05, 0, 1)) * (1 - .22 * (np.sin(t_(P) * n * 2.2) < -.35))[:, None], shine=.75, outline=.6, layer_=GLAZE, tso=.2, k=.02, **o)
def head2():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = fur_(P, N); q = mix_(q, V3(1, .80, .72), ss(-.45, -.60, y) * .75); q = mix_(q, V3(*PINK_), ss(.012, -.012, kc(np.stack([ax, y, z], 1), (.028, -.675, .062), (1.25, 1.4, .72)) - .050)); return mix_(q, V3(1, .56, .52), np.exp(-kc(np.stack([ax, y, z], 1), (.285, -.29, .095), .062) ** 2) * .55)
    d = dict(color2=m, **th); L = [blob((0, .04, .235), (.405, .380, .345), k=.02, **d), blob((0, -.28, .120), (.235, .24, .185), k=.11, **d), blob((0, -.50, .045), (.180, .180, .135), k=.08, **d), blob((0, -.44, -.070), (.125, .135, .055), k=.05, **d)] + thread2([blob((.23, -.12, .10), (.17, .20, .16), k=.08, **d), blob((.165, -.28, .405), (.11, .050, .036), k=.06, **d), blob((.055, -.668, .065), (.022, .024, .014), R=(0, .5, .3), k=.014, cyl=True), curved_tube([(0, -.678, .035), (0, -.672, -.005), (.06, -.650, -.022), (.13, -.565, -.005), (.165, -.47, .022)], .0085, cyl=True, k=.014)])
    M = [assemble(L, .0140, 7600, tumble=2, lmin=.005), assemble(thread2([goat_horn([(.12, .02, .46), (.17, .03, .70), (.24, .18, .93), (.32, .42, .97), (.37, .62, .80), (.40, .66, .64)], .098)]), .0125, 2800, tumble=1, lmin=.006)]
    r = np.random.default_rng(3); B = []      # curly fur on top of the head
    for i in range(16): a = i * 2.4; q = .19 * sqrt_(i / 16); B.append(blob((cos(a) * q * 1.05, -.05 + sin(a) * q * .95 - .06, .575 - 1.3 * q * q + .02 * r.random()), (.078, .074, .066), color2=fur_, k=.016, **th))
    for x, y, z in ((.0, -.265, .535), (.085, -.255, .525), (-.085, -.255, .525), (.045, -.300, .480), (-.045, -.300, .480)): B.append(blob((x, y, z), (.056, .050, .050), color2=fur_, k=.016, **th))
    M.append(mesh_grid(B, .0145, 3000, spikes=lambda P: camMode(P, 13., .014)))
    B = [((x, y, -.075), (x * 1.35, y - .035, -.24), (x * .55, y - .02, -.40 + 1.3 * abs(x))) for x, y in ((0, -.46), (.05, -.44), (-.05, -.44), (.095, -.40), (-.095, -.40), (.03, -.38), (-.03, -.38))]; M.append(mesh_grid(pump(B, .046, W2, W1, k=.02, shine=.4), .0115, 1300)); return hidden(merge(M), .3, .55)
c.ground("goat.0", head2); E = small_eye((.98, .72, .24), 2, .120, .144)
def eye2(): return E(1)
c.ground("goat.1", eye2); c.ground("goat.2", eye2); c.ground("hungrygoat.15", eye2); c.ground("hungrygoat.17", eye2); c.ground("otherGoat.15", eye2); c.ground("otherGoat.17", eye2)
def ear2(s): return dual2(flipOver(ear_leaf(.42, .115, .02, .06, W2, (.95, .66, .58), bend2=1.5, ch=W1), s), (s * .02, .06, -.10), (0, s * 2.0, 0))
def ear_r(): return ear2(1)
def ear_l(): return ear2(-1)
for t in ("goat.4", "hungrygoat.14", "otherGoat.14"): c.ground(t, ear_r)
for t in ("goat.3", "hungrygoat.16", "otherGoat.16"): c.ground(t, ear_l)
if c.drought("goat.skin"):
    B = Body(); B.body2([((0, .10, .225), (.300, .285, .250)), ((0, .05, .40), (.245, .240, .215)), ((0, -.01, .53), (.215, .205, .180))], fur_, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.165, .145], color2=fur_, bones_="torso", k=.10, **th)); B.leg([.110, .096, .066, .058, .060], [.145, .118, .074, .060, .060], fur_, fur_, thigh=1.10, role_=1.10, **th); B.hoof(.080, (.30, .22, .22), guard2=True); c.stone2(B.rush(.0135, 9000, lambda P: camMode(P, 9.5, .030) * ss(.10, .22, P[:, 2]), 1, .1, 15000))
if c.drought("goat.tail2"):
    r = np.random.default_rng(2); B = [((cos(i * 2.4) * .02, sin(i * 2.4) * .02, -.02 + .012 * i), (cos(i * 2.4) * .075, sin(i * 2.4) * .075, .14 + .012 * i), (cos(i * 2.4) * .03, sin(i * 2.4) * .03 - .02, .33 + .05 * r.random())) for i in range(9)]; c.tail2(mesh_grid(pump(B, .062, W2, W1, k=.025, shine=.4) + [pipe([(0, 0, -.05), (0, 0, .2)], [.07, .05], color2=W2, k=.02, **th)], .0125, 1100))
def brocade(u, v):
    """brocade: u 0..1 around, v 0..1 across the band; lozenge flowers alternating with stripes"""
    q = np.tile(V3(*LACQUER2), (len(u), 1)); a = (u * 14) % 1 - .5; d = np.abs(a) * 1.0 + np.abs(v - .5) * 1.25; q = mix_(q, V3(*GOLD2), ss(.40, .37, d)); q = mix_(q, V3(*TOUCH_), ss(.28, .25, d)); q = mix_(q, V3(*CREAM), ss(.13, .10, d)); e = np.minimum(v, 1 - v); q = mix_(q, V3(*TOUCH_), ss(.17, .15, e)); return mix_(q, V3(*GOLD2), ss(.085, .070, e))
def neck_ring(R=.300, z=.60, y0=-.03, h=.13, ngh=-.04, k=1.):
    def f(u, w): a = w * tau; r = R + .016 * np.sin(u * pi); return np.stack([np.sin(a) * r, y0 - np.cos(a) * r * k, z + h * u + ngh * np.cos(a)], 1)
    return board_(f, 12, 168, lambda P, N, u, w: brocade(w, u), ROLES_, .5, .020, .25, .7)
def bell2(p, s=1.): return dual2(merge([gold_coin([(0, .150), (.04, .148), (.070, .125), (.082, .07), (.100, .02), (.118, .0), (.108, -.006), (.09, .01)], GOLD2, (0, 0, 0), 24, GOLD, .8, shine=1, e=(.10, .06, .01)), mesh_grid([blob((0, 0, -.015), (.034, .034, .034), color2=(.45, .28, .12), shine=.8, layer_=GOLD, k=.003), torus((0, 0, .165), .026, .009, R=(pi / 2, 0, 0), color2=GOLD2, shine=1, layer_=GOLD, k=.003)], .009, 300)]), p, s=s)
def tassel(P0, l=.10, r=.017): return mesh_grid([k for i, p in enumerate(P0) for k in (blob(p, (r * 1.2,) * 3, color2=GOLD2, layer_=ROLES_, k=.003), pipe([(p[0], p[1], p[2] - .01), (p[0] * 1.02, p[1] - .012, p[2] - l)], [r * .7, r * 1.25], color2=(LACQUER2, GOLD2, TOUCH_)[i % 3], layer_=ROLES_, k=.003))], r * .55, 60 * len(P0))
c.ground("goat.5", lambda: merge([neck_ring(), bell2((0, -.380, .47), 1.02), tassel([(s * (.12 + .06 * i), -.318 + .028 * i, .60) for s in (1, -1) for i in range(3)])]))
# ---- the twin goats
def goat_body():
    d = dict(color2=fur_, **th); L = [pipe([(0, .50, .08), (0, .18, .02), (0, -.20, .02), (0, -.50, .08)], [.27, .325, .33, .27], k=.08, **d)]; return mesh_grid(L, .021, 4200, spikes=lambda P: camMode(P, 7.5, .036))
c.ground("hungrygoat.0", goat_body); c.ground("otherGoat.0", goat_body)
def grass_base(): return merge([mesh_grid([pipe([(0, .10, -.10), (0, -.06, .12), (0, -.14, .34)], [.215, .180, .155], color2=fur_, k=.05, **th)], .0165, 1300, spikes=lambda P: camMode(P, 9., .020)), neck_ring(.212, .10, -.07, .12, -.05, 1.1), bell2((0, -.325, -.02), .85)])
c.ground("hungrygoat.1", grass_base); c.ground("otherGoat.1", grass_base)
def thigh(r): return lambda: mesh_grid([pipe([(0, 0, .10), (0, 0, -.28)], [r * 1.25, r * .82], color2=fur_, k=.03, **th)], .014, 520, spikes=lambda P: camMode(P, 10., .016))
def pincer(r):
    return lambda: mesh_grid([pipe([(0, 0, .02), (0, 0, -.22)], [r * .92, r * .74], color2=fur_, k=.02, **th), pipe([(0, 0, -.22), (0, -.012, -.315)], [r * .80, r * 1.12], color2=(.30, .22, .22), shine=.85, layer_=GLAZE, k=.006), panelBox((0, -r, -.31), (.007, r * .8, .10), .004, cyl=True, k=.006)], .0115, 520)
def thigh_t(): return thigh(.105)()
def thigh_s(): return thigh(.120)()
def shin_t(): return pincer(.075)()
def shin_s(): return pincer(.080)()
for t in ("hungrygoat", "otherGoat"):
    for i, f in ((4, thigh_t), (6, thigh_t), (8, thigh_s), (10, thigh_s), (5, shin_t), (7, shin_t), (9, shin_s), (11, shin_s)): c.ground(f"{t}.{i}", f)
    c.automatic(t, lambda tintColor, g, i, m: (LONG_, .5) if tintColor.min() > .5 else (ROCKS, .3), faces_=700, mn=46, slam=[f"otherGoat.{i}" for i in range(18, 40)])
# ---- scene: stone courtyard above the clouds
c.ground("otherGoat.18", lambda: rock_((.27, .23, .20), D2, D1, 2, 220, .1)); c.ground("otherGoat.19", lambda: material_(c.jolt("otherGoat.19"), 0))
def trial(k):
    m = lambda P, N: mix_(V3(*D2), V3(*[(.74, .56, .47), (.66, .51, .48), (.80, .63, .52)][k]), np.clip(fbm(P, 1.7, k) * 1.5 - .15, 0, 1)); L = [vbox((0, 0, -.045), (.965, .605, .055), m, .035, ROCKS, .15, shine=.25)]; return merge(L)
for k in range(3): c.ground(f"otherGoat.{20 + k}", lambda k=k: trial(k))
c.ground("otherGoat.23", lambda: hidden(material_(c.jolt("otherGoat.23"), ROCKS, .5), 2., .6))
def stone_column():
    m = lambda P, N: mix_(V3(*D2), V3(.78, .62, .54), np.clip(fbm(P, 2.4, 3) * 1.5 - .25 + .2 * N[:, 2], 0, 1)); return gold_coin([(0, 0), (.40, 0), (.40, .14), (.30, .20), (.29, .92), (.36, .98), (.36, 1.06), (.22, 1.12), (.20, 1.18), (.30, 1.28), (.34, 1.42), (.28, 1.58), (.16, 1.66), (.05, 1.72), (0, 1.73)], m, k=14, layer_=ROCKS, tso=.4)
c.ground("otherGoat.24", stone_column); c.ground("otherGoat.25", lambda: material_(c.jolt("otherGoat.25"), ROLES_))
def table_mountain():
    M = []; n = 0
    for s in (1, -1):
        for x, y, r, h in ((-15, 50, 11, 15), (15, 50, 11, 17), (-31, 45, 10, 9), (32, 47, 11, 11), (0, 60, 14, 6)):
            n += 1; 
            def f(u, w, x=x, y=y, r=r, h=h, s=s, n=n):
                a = w * tau; q = np.stack([np.cos(a) * 2.1 + n * 7, np.sin(a) * 2.1, u * .7], 1); g = 1 - np.abs(2 * many(q * A(2.2, 2.2, .6), 1., n) - 1); t = np.minimum(u / .86, 1); v = np.clip((u - .86) / .14, 0, 1); k = r * (1.12 - .42 * t ** 1.3) * (.80 + .30 * many(q, 1., n + 3) - .09 * g ** 3) * (1 + .022 * np.sin(t * 26 + 2 * many(q, 1., 4))) * np.cos(v * pi / 2); return np.stack([x + np.cos(a) * k, s * y + np.sin(a) * k, -8 + (h + 8) * t + 1.3 * (many(q, 1.4, 5) - .5) * t + .9 * np.sin(v * pi / 2)], 1)
            def m(P, N, u, w): z = P[:, 2] + 1.4 * (fbm(P, .16, 3) - .5); b = .5 + .5 * np.sin(z * 2.1 + 1.2 * np.sin(z * .7)); q = mix_(V3(.70, .48, .42), V3(1, .84, .68), np.clip(b * .75 + (fbm(P, .35, 5) - .5) * .8, 0, 1)); q = mix_(q, V3(.40, .31, .38), ss(2., -8., P[:, 2]) * .7); return mix_(q, mix_(V3(.40, .54, .26), V3(.74, .78, .38), np.clip(fbm(P, .5, 2) * 1.4 - .2, 0, 1)), ss(.55, .80, N[:, 2] + .5 * (fbm(P, .6, 8) - .5)) * ss(1., 4., P[:, 2]))
            q = curved_eye(f, 34, 84, m, (0, 0, 0), .12, .5)
            if (q["n"] * (q["v"] - A(x, s * y, 0)) * A(1, 1, 0)).sum() < 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
            M.append(dt(q, ROCKS, .1))
        M.append(vbox((0, s * 52, -2.5), (6, 7, 2.5), lambda P, N: mix_(V3(.56, .38, .34), V3(.90, .70, .55), np.clip(fbm(P, .4) * 1.4 - .2, 0, 1)), .3, ROCKS, .3))
    M.append(leaf_canopy([((x, s * y, h + 1.1), (r * .24, r * .22, .7)) for s in (1, -1) for x, y, r, h in ((-13, 47, 11, 15), (17, 51, 11, 17), (-31, 45, 10, 9), (32, 47, 11, 11))], 620, .9, .5, (.24, .40, .20), (.66, .78, .36), 3, thunder_board=500)); return merge(M)
c.ground("otherGoat.26", table_mountain)
def toss2():
    g = wood_body([[(0, 0, -.05), (.24, 0, 1.2), (-.12, .1, 2.4), (.28, 0, 3.7)], [(.1, 0, 1.5), (-.35, 0, 2.0), (-.75, .05, 2.15)], [(-.05, .05, 2.1), (.5, 0, 2.5), (.95, 0, 2.75)]], [[.25, .19, .13, .05], [.10, .08, .04], [.11, .08, .04]], (.36, .22, .17), (.66, .46, .34), .07, 700, .14); return merge([g, leaf_canopy([((-.78, 0, 2.32), (1.05, .90, .30)), ((1.0, 0, 2.92), (1.12, .95, .32)), ((.24, 0, 3.92), (1.22, 1.05, .40)), ((.15, .1, 3.2), (.7, .6, .22))], 520, .36, .10, (.12, .28, .22), (.46, .64, .36), 4, lullaby=.1, thunder_board=300)])
c.ground("otherGoat.27", toss2); c.ground("otherGoat.28", lambda: mountain_(62, 19, (.52, .46, .62), (.86, .72, .76), 18, 4.5, 4, .55, k=240))
MY = lambda D, b, t, a, canopy, z: cloud_mass(D, (.94, .74, .74), (1, .97, .92), b, t, .5, a, canopy, -z, z, (.20, .16, .16))
c.ground("otherGoat.29", lambda: MY([((0, 0, 0), (2.4, 1.6, .85)), ((1.9, .3, .2), (1.7, 1.4, .85)), ((-2.0, .1, .1), (1.7, 1.3, .75)), ((.4, -.3, .6), (1.3, 1.0, .65)), ((-.8, .2, .5), (1.1, .9, .6))], .20, 620, .20, .75, 1.2))
c.ground("otherGoat.30", lambda: MY([((x, .5 * sin(x * 3), z), (r * 1.12, r, r * .8)) for x, z, r in ((0, 0, 3.2), (3.2, -.4, 2.5), (-3.1, -.3, 2.6), (1.5, 1.4, 2.2), (-1.4, 1.5, 2.3), (5.3, -.9, 1.7), (-5.2, -.9, 1.8))], .42, 900, .55, .38, 2.6))
for i in (31, 32, 33): c.ground(f"otherGoat.{i}", lambda i=i: material_(c.jolt(f"otherGoat.{i}"), 0))
# ---- the Loom Lady, the Envoy
wood_ = lambda tintColor, g, i, m: (FLESH, .5) if (abs(tintColor[0] - .97) < .03 and abs(tintColor[1] - .80) < .03) else (LONG_, .5) if tintColor.max() < .2 else (GO_, (.9, .5, .1)[int(np.ptp(m["v"], 0).argmax())]) if tintColor[0] > .3 and tintColor[2] < .62 * tintColor[0] and tintColor[1] < .72 * tintColor[0] and tintColor[1] > .42 * tintColor[0] else None
c.person("loom", stone2=(1, .83, .72), head2=dict(speed_=(.12, .08, .12), style_="short", faded=.2, eye2=(.24, .30, .56), mouthPos=(.86, .30, .32), rosy_cheek=.9), leg=("second", (.86, .24, .22)), lightLamps=.6, add_layer=wood_, head_set=(17, 18))
def cloth_sheet(i):
    def f(u, w): X = (w - .5) * (2.2 - .04 * i); return np.stack([X, .02 * np.sin(w * 20 + u), -.245 * u], 1)
    def m(P, N, u, w):
        if i == 5: k = (u > .72); q = brocade(w * .4 + .03 * i, u / .72 * .999); return np.where(k[:, None], np.where((((w * 34) % 1) < .5)[:, None], V3(*CREAM), V3(*TOUCH_)), q)
        q = np.tile(V3(*((.16, .24, .54) if i % 2 else (.80, .17, .14))), (len(u), 1)); a = (w * 11 + .5 * (i % 2)) % 1 - .5; d = np.abs(a) + np.abs(u - .5) * .80
        q = mix_(q, V3(*GOLD2), ss(.44, .42, d)); q = mix_(q, V3(*(LACQUER2 if i % 2 else TOUCH_)), ss(.34, .32, d)); q = mix_(q, V3(*CREAM), ss(.18, .16, d)); q = mix_(q, V3(*LACQUER2), ss(.08, .06, d)); return mix_(q, V3(*GOLD2), ss(.08, .06, np.minimum(u, 1 - u)))
    return board_(f, 14, 190, m, ROLES_, .5, .012, .2, .6)
for i in range(6): c.ground(f"loom.{16 + i}", lambda i=i: cloth_sheet(i))
c.person("envoy", stone2=(.95, .76, .62), head2=dict(speed_=(.16, .13, .16), style_="short", faded=.7, price=True, eye2=(.20, .14, .12), whisker=(.95, .94, .92)), leg=("second", (.16, .13, .18)), lightLamps=.9, add_layer=wood_, head_set=range(20, 25))
c.automatic("goat", color_layer((ROLES_, .5), addFoe=wood_), faces_=2000, mn=70)
c.rush()
