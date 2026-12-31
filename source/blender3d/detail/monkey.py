import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("monkey")
N1, N2, N3, MAT_D, MAT2, JADE, GOLD2, LACQUER2, CREAM, WOOD1, WOOD2, MOSS = (.86, .52, .24), (.50, .26, .13), (.98, .72, .36), (1, .86, .68), (1, .76, .58), (.14, .60, .52), (.98, .76, .32), (.86, .16, .13), (.98, .93, .84), (.58, .41, .29), (.26, .18, .15), (.48, .62, .26)
fur_ = blotch_(N2, N1, 6.); th = dict(shine=.45, outline=1, layer_=LONG_)
def head2():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = fur_(P, N); d = np.minimum(kc(P, (.150, -.32, .265), (1., 1.4, 1.12)) - .190, kc(P, (-.150, -.32, .265), (1., 1.4, 1.12)) - .190); d = np.minimum(d, kc(P, (0, -.40, .045), (1.45, 1.2, 1.)) - .185); f = ss(.014, -.014, d + .012 * np.sin(np.arctan2(x, z - .2) * 34)) * ss(-.02, -.10, y); q = mix_(q, mix_(V3(*MAT_D), V3(1, .93, .80), ss(-.40, -.52, y)), f); return mix_(q, V3(1, .50, .42), np.exp(-kc(np.stack([ax, y, z], 1), (.285, -.28, .075), .068) ** 2) * .65)
    d = dict(color2=m, **th); L = [blob((0, .05, .225), (.420, .390, .375), k=.02, **d), blob((0, -.25, .060), (.275, .215, .180), k=.09, **d), blob((0, -.385, .030), (.215, .155, .135), k=.06, **d)] + thread2([blob((.155, -.20, .28), (.17, .17, .18), k=.05, **d), blob((.165, -.295, .425), (.12, .055, .040), k=.05, **d), blob((.034, -.532, .082), (.017, .022, .012), k=.012, cyl=True), curved_tube([(0, -.540, -.005), (.09, -.515, -.018), (.165, -.43, .010), (.21, -.34, .045)], .0085, cyl=True, k=.014)])
    M = [assemble(L, .0140, 8200, tumble=3, lmin=.005)]; M.append(mesh_grid(thread2([curved_tube([(.055, -.372, .470), (.165, -.368, .520), (.285, -.285, .470)], [.010, .024, .007], color2=N2, k=.004, **th)]), .0085, 420)); B = []
    for i, (x, l, a) in enumerate(((0, 1, 0), (.06, .9, .55), (-.06, .95, -.55), (.03, .75, .25), (-.03, .75, -.25), (.09, .7, .9), (-.09, .7, -.9), (0, .8, 0))): B.append(((x, .02 + .04 * (i > 2), .55), (x + a * .13, -.04 * l + .04 * (i > 2), .55 + .19 * l), (x + a * .34, -.17 * l + .08 * (i == 7), .55 + .27 * l)))
    M.append(mesh_grid(pump(B, .058, N2, N3, k=.022), .0125, 1600)); B = []
    for s in ():
        for j in range(4): B.append(((s * .33, -.10 + .05 * j, .20 - .07 * j), (s * .43, -.10 + .06 * j, .10 - .08 * j), (s * .47, -.06 + .07 * j, -.02 - .07 * j)))
    return hidden(merge(M), .3, .55)
c.ground("monkey.0", head2); E = small_eye((.52, .27, .10), 0, .120, .148)
def eye2(): return E(1)
def eye_t(): return E(-1)
c.ground("monkey.1", eye_t if False else eye2); c.ground("monkey.2", eye2); c.ground("echo.11", eye2); c.ground("echo.13", eye2)
def ear2(s):
    m = lambda P, N: mix_(mix_(V3(*N1), V3(*N2), ss(.0, .06, P[:, 1])), V3(*MAT2), ss(.02, .0, kc(P, (s * .20, -.05, -.16), (.92, 1, 1)) - .118) * ss(.1, -.2, N[:, 1])); d = dict(color2=m, **th); return assemble([blob((s * .20, .02, -.16), (.185, .058, .195), k=.02, **d), torus((s * .20, -.018, -.16), .135, .036, R=(pi / 2, 0, 0), k=.03, **d), blob((s * .20, -.055, -.16), (.105, .040, .115), k=.03, cyl=True), blob((s * .15, -.03, -.17), (.035, .03, .05), k=.03, **d), blob((s * .05, .02, -.16), (.06, .05, .09), k=.04, **d)], .0098, 2400, tumble=1, lmin=.005)
def ear_r(): return ear2(1)
def ear_l(): return ear2(-1)
c.ground("monkey.4", ear_r); c.ground("monkey.3", ear_l); c.ground("echo.10", ear_r); c.ground("echo.12", ear_l)
if c.drought("monkey.skin"):
    B = Body(); m = lambda P, N: mix_(fur_(P, N), V3(*MAT_D), ss(.020, -.010, np.abs(P[:, 0]) - .155 + .5 * np.maximum(0, P[:, 2] - .5) + .012 * np.sin(P[:, 2] * 90)) * ss(-.04, -.10, P[:, 1]) * ss(.02, .10, P[:, 2])); B.body2([((0, .10, .225), (.262, .255, .240)), ((0, .05, .40), (.215, .210, .20)), ((0, -.01, .53), (.195, .185, .172))], m, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.160, .145], color2=m, bones_="torso", k=.10, **th))
    ch = lambda f, a: lambda P, N: mix_(fur_(P, N), V3(*MAT_D), ss(a - .015, a + .015, f(P) + .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); B.leg([.082, .074, .062, .056, .054], [.116, .098, .072, .060, .056], ch(B.zt, .43), ch(B.centerZ, .45), **th); B.table(.080, MAT_D, .02, 4, None, **th); c.stone2(B.rush(tau=.10, tumble=3, maximum_=20000))
if c.drought("monkey.tail2"): c.tail2(tail_tube(lambda u: .050 - .014 * u + .010 * np.sin(np.clip((u - .80) / .2, 0, 1) * pi) - .036 * ss(.97, 1., u), lambda P, N, u, w: mix_(mix_(V3(*N2), V3(*N1), np.clip(.4 + .5 * u, 0, 1)), V3(*CREAM), ss(.80, .83, u + .012 * np.sin(w * tau * 5))), n=90, k=16, offset_=lambda u: (.16 * np.sin(u * 7) * u, .20 * u * u * np.sin(u * 5.5))))
def mourning_band():
    d = dict(color2=lambda P, N: mix_(mix_(V3(.08, .42, .38), V3(*JADE), np.clip(.5 + .5 * N[:, 2], 0, 1)), V3(*CREAM), (heart_cell(P, 11., 4) < .020) * 1.), layer_=ROLES_, shine=.25, outline=.7); n = lambda P: .007 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 5 + P[:, 2] * 60); L = [torus((0, -.03, .655), .285, .052, R=(.14, 0, 0), k=.02, **d), blob((.13, -.315, .635), (.055, .045, .05), k=.025, **d), curved_tube([(.13, -.32, .63), (.19, -.36, .49), (.24, -.34, .35)], [.035, .066, .055], k=.02, **d), curved_tube([(.12, -.32, .63), (.10, -.37, .53), (.12, -.38, .43)], [.03, .052, .045], k=.02, **d)]; K = [assemble(L, .0125, 2600, n, 2, .005)]
    g = lambda P, N: mix_(V3(.70, .16, .11), V3(.95, .34, .22), np.clip(.4 + .5 * N[:, 2], 0, 1)); K.append(mesh_grid([blob((0, -.345, .485), (.118, .090, .102), color2=g, shine=1, layer_=GLAZE, tso=.2, k=.01), panelBox((0, -.425, .462), (.086, .05, .012), .008, cyl=True, k=.008), blob((0, -.345, .590), (.03, .03, .02), color2=GOLD2, shine=1, layer_=GOLD, k=.005)] + thread2([blob((.050, -.418, .520), (.020, .012, .020), color2=GOLD2, shine=1, layer_=GOLD, k=.003), curved_tube([(.10, -.375, .52), (.085, -.40, .555), (.045, -.41, .56)], .008, color2=GOLD2, shine=1, layer_=GOLD, k=.003)]), .0085, 1300)); return hidden(merge(K), .2, .5)
exec(open(os.path.join(H_, 'snake.py'), encoding='utf8').read().split("def heart_cell", 1)[1].join(["def heart_cell", ""]).split("\ndef lamp(", 1)[0])
c.ground("monkey.5", mourning_band)
def ember():
    m = lambda P, N: mix_(V3(1, .60, .20), V3(1, .90, .50), np.clip(.5 - .8 * P[:, 1], 0, 1)); d = dict(color2=m, glow2=(.46, .26, .05), layer_=PAPER, shine=.4); L = [blob((0, 0, 0), (.235, .235, .255), k=.02, **d), curved_tube([(0, .10, .10), (0, .34, .24), (.10, .52, .08), (-.02, .72, .18)], [.15, .10, .055, .006], k=.06, **d)] + [tum((x, .02, .16), (x * 2.2, .10, .38 - abs(x)), .055, k=.03, **d) for x in (-.09, 0, .09)]; return merge([mesh_grid(L, .021, 1300)] + [mat9((s * .085, -.195, .05), .045, .058, .035, (.30, .14, .08), 0, rotate_=s * .35, flipOver=1, n=14) for s in (1, -1)] + [mesh_grid([curved_tube([(-.03, -.238, -.055), (0, -.242, -.070), (.03, -.238, -.055)], .008, color2=(.5, .16, .14), k=.002)], .008, 90)])
c.ground("monkey.8", ember)
c.ground("monkey.7", lambda: merge([mesh_grid([blob((0, 0, 0), (.152, .152, .165), color2=lambda P, N: mix_(V3(.88, .22, .14), V3(1, .66, .24), np.clip(.5 + P[:, 2] * 3, 0, 1)), shine=.95, layer_=LEAF_, k=.01), blob((0, 0, .17), (.03, .03, .03), k=.04, cyl=True), pipe([(0, 0, .12), (.01, 0, .26)], [.012, .015], color2=WOOD1, layer_=GO_, k=.004)], .0145, 520), leaf_blade([(.0, 0, .22), (0, 0, .20)], [(1, .2, .3), (-.8, -.4, .2)], [(0, 0, 1)] * 2, .17, .10, (.24, .46, .16), (.60, .80, .30), .3, None, 3, FLAG_COLORS)]))
# ---- old forest
c.ground("monkey.9", lambda: material_(c.jolt("monkey.9"), N_NECK, .5))
def great_tree(k):
    r = _r(k + 7); h = 15 + 3 * k; m = lambda P, N: mix_(mix_(V3(*WOOD2), V3(*WOOD1), np.clip(fbm(P * A(1, 1, .28), 1.5, k) * 1.9 - .45, 0, 1)), V3(*MOSS), np.clip(ss(.62, .80, fbm(P * A(1, 1, .7), .8, 9)) * ss(7., 1., P[:, 2]) + ss(.4, .9, N[:, 2]) * ss(3., .5, P[:, 2]) * .8, 0, 1)); d = dict(color2=m, layer_=GO_, tso=.1, shine=.12, outline=.4); X = lambda z: .8 * sin(z / h * 2.4 + k); L = [curved_tube([(X(z), 0, z) for z in (-.3, h * .2, h * .45, h * .7, h * .92)], [1.75, 1.35, 1.12, 1.0, .75], k=.5, **d)]
    for i in range(7): a = i * tau / 7 + k * .4 + .2; q = 3.0 + 1.0 * r.random(); L.append(curved_tube([(cos(a) * q, sin(a) * q, -.25), (cos(a) * 1.9, sin(a) * 1.9, .55), (cos(a) * 1.1 + X(2.6), sin(a) * 1.1, 3.0)], [.20, .42, .45], k=.45, **d))
    for i in range(6): a = i * 2.4 + k; L.append(curved_tube([(X(h * .7), 0, h * .70), (cos(a) * 1.7 + .5, sin(a) * 1.7, h * .84), (cos(a) * 3.0 + .6, sin(a) * 3.0, h * .95)], [.65, .38, .16], k=.4, **d))
    f = -1; L += [blob((X(3.6), f * 1.75, 3.7), (.62, .70, .95), k=.25, cyl=True), torus((X(3.6), f * 1.42, 3.7), .78, .17, R=(pi / 2, 0, 0), k=.22, **d)]; M = [mesh_grid(L, .20, 1500, spikes=lambda P: .20 * (fbm(P * A(1.5, 1.5, .22), 1.6, k) - .5)), mesh_grid([blob((X(3.6), f * 1.0, 3.7), (.62, .30, .92), color2=(.07, .05, .05), layer_=0, shine=0, outline=0)], .2, 90)]; T = []
    for i in range(9): a = i * 2.4 + k; q = 4.0 * sqrt_((i + .4) / 9); T.append(((cos(a) * q + .6, sin(a) * q, h - .4 + 1.6 * r.random() - .10 * q * q), (2.5, 2.5, 1.45)))
    M.append(leaf_canopy(T, 620, 1.05, .62, (.16, .32, .16), (.66, .76, .28), k, lullaby=.35, thunder_board=420)); return hidden(merge(M), 2.6, .6)
c.ground("monkey.10", lambda: great_tree(0)); c.ground("monkey.11", lambda: great_tree(1))
def fern():
    r = _r(4); P0, D, U, L_, W_ = [], [], [], [], []
    for i in range(8):
        a = i * 2.4; l = .95 + .4 * r.random(); CL_ = bend2([(0, 0, 0), (cos(a) * l * .4, sin(a) * l * .4, .62), (cos(a) * l * .85, sin(a) * l * .85, .72), (cos(a) * l * 1.15, sin(a) * l * 1.15, .42)], 4); n = len(CL_)
        for j in range(2, n):
            t = CL_[j] - CL_[j - 1]; t /= np.linalg.norm(t); s_ = np.cross(t, A(0, 0, 1)); s_ /= np.linalg.norm(s_); u = j / n; w = .36 * sin(pi * min(1, .15 + .85 * u)) + .05
            for s in (1, -1): P0.append(CL_[j]); D.append(s_ * s + t * .55 - A(0, 0, .2)); U.append(np.cross(s_, t) * (1 if np.cross(s_, t)[2] > 0 else -1)); L_.append(w); W_.append(.10)
    m = leaf_blade(P0, D, U, L_, W_, (.16, .34, .16), (.58, .76, .30), .3, None, 2, FLAG_COLORS, .3); m["n"] = (m["n"] * .4 + A(0, 0, .8)).astype(F); m["n"] /= np.linalg.norm(m["n"], axis=1)[:, None]; return m
c.ground("monkey.12", fern)
c.ground("monkey.13", lambda: leaf_blade([(0, -.2, .02)], [(0, 1, .06)], [(0, 0, 1)], .42, .20, (.80, .40, .14), (1, .74, .30), .08, None, 4, FLAG_COLORS, .3))
def lightLamps():
    def m(P, N): q = mix_(V3(.74, .22, .14), V3(.98, .46, .24), np.clip(ss(.44, .74, P[:, 2]) + .2 * (fbm(P, 9.) - .5), 0, 1)); q = mix_(q, V3(1, .94, .82), ss(.052, .040, heart_cell(P, 5.5, 3))); return mix_(q, V3(1, .88, .72), ss(-.15, -.35, N[:, 2]))
    return merge([assemble([blob((0, 0, .50), (.38, .38, .24), color2=m, shine=.8, layer_=GLAZE, tso=.2, k=.02, glow2=(.05, .02, .005)), blob((0, 0, .30), (.36, .36, .17), k=.05, cyl=True)], .034, 700, tumble=1, lmin=.012), mesh_grid([curved_tube([(0, 0, -.02), (.045, 0, .26), (0, 0, .50)], [.115, .080, .070], color2=lambda P, N: mix_(V3(.86, .76, .62), V3(1, .96, .88), ss(0, .3, P[:, 2])), layer_=FLESH, k=.01), torus((.02, 0, .34), .085, .022, color2=(1, .92, .80), layer_=FLESH, k=.02)], .030, 260)])
c.ground("monkey.14", lightLamps)
def vine():
    o = material_(c.jolt("monkey.15"), LEAF_); return o
c.ground("monkey.15", vine); c.ground("monkey.16", lambda: mountain_(66, 25, (.24, .38, .28), (.66, .70, .40), 14, 5, 5, .5, k=240))
def sharp_root():
    r = _r(3); m = lambda P, N: mix_(mix_(V3(*WOOD2), V3(*WOOD1), np.clip(fbm(P * A(1, 1, .4), 5.) * 1.8 - .4, 0, 1)), V3(*MOSS), ss(.6, .75, fbm(P, 2.4, 4)) * .8); L = []
    for i in range(6): a = i * tau / 5; l = .7 + .35 * r.random() if i else 1.25; L.append(curved_tube([(cos(a) * .25, sin(a) * .25, -.2), (cos(a) * .42, sin(a) * .42, .7 * l), (cos(a + .7) * .25, sin(a + .7) * .25, 1.5 * l), (cos(a + 1.2) * .10, sin(a + 1.2) * .10, 2.1 * l)], [.23, .18, .10, .012], color2=m, layer_=GO_, tso=.1, shine=.15, k=.06))
    return mesh_grid(L, .042, 1500, spikes=lambda P: .03 * (fbm(P * A(1, 1, .3), 7.) - .5))
c.ground("monkey.17", sharp_root)
# ---- The Troupe: painted tuồng opera masks
def mask(draw_, addFoe=None):
    def f(u, w): az = (w - .5) * 2.7; el = (u - .5) * 2.35; nose = .055 * np.exp(-((az / .16) ** 2)) * np.exp(-(((u - .46) / .13) ** 2)); go = .022 * np.exp(-(((np.abs(az) - .42) / .3) ** 2) - ((u - .40) / .10) ** 2); r = .437 + nose + go; return np.stack([np.sin(az) * np.cos(el * .82) * r, -np.cos(az) * np.cos(el * .82) * r, .335 + np.sin(el) * .47], 1)
    M = [board_(f, 74, 92, lambda P, N, u, w: draw_(P[:, 0] / .43, (P[:, 2] - .335) / .47), GLAZE, .15, .018, .85, .6)]; return hidden(merge(M + (addFoe or [])), .3, .4)
hyp = np.hypot; X_ = lambda q, m, d, w=.018: mix_(q, V3(*m), ss(w, -w, d))
def face_base(q, x, z, to): ax = np.abs(x); d = hyp((ax - .40) / to, (z - .12) / (to * .62)); return X_(X_(q, (.98, .96, .90), (d - 1) * to * .6), (.05, .04, .05), (d - .45) * to * .6)
def na0(x, z): ax = np.abs(x); q = np.tile(V3(.98, .95, .90), (len(x), 1)); q = mix_(q, V3(1, .62, .56), np.exp(-(hyp((ax - .55) / .22, (z + .22) / .18)) ** 2) * .8); q = X_(q, (.10, .07, .08), np.abs(z - .38 + .3 * (ax - .4) ** 2) - .035 * (1 - ((ax - .4) / .25) ** 2)); q = X_(q, (.08, .06, .07), (hyp((ax - .40) / .19, (z - .10) / .11) - 1) * .1); q = X_(q, (.80, .16, .14), (hyp(x / .24, (z + .50) / .085) - 1) * .08); return X_(q, (.86, .14, .14), hyp(x, z - .56) - .05)
MJ, MK, ML = (.12, .46, .42), (.96, .60, .50), (.80, .18, .15)
def naJ(x, z): ax = np.abs(x); q = np.tile(V3(*MJ), (len(x), 1)); q = X_(q, (.98, .96, .9), np.abs(hyp(ax - .5, z + .16) - .22) - .045); q = X_(q, GOLD2, np.maximum(ax - .06, -.1 - z)); q = X_(q, (.06, .08, .08), np.maximum(np.abs(z - .34 - .55 * (ax - .1)) - .085, .12 - ax)); q = X_(q, GOLD2, np.maximum(np.abs(z - .48 - .55 * (ax - .1)) - .025, .12 - ax)); q = X_(q, (.98, .96, .9), (hyp(x / .42, (z + .48) / .14) - 1) * .15); q = X_(q, (.06, .04, .05), np.maximum(np.abs(z + .48) - .022, ax - .36)); return face_base(q, x, z, .22)
def naK(x, z): ax = np.abs(x); q = np.tile(V3(1, .84, .76), (len(x), 1)); q = mix_(q, V3(1, .44, .40), np.exp(-(hyp(ax - .58, z + .18) / .20) ** 2) * .9); q = X_(q, (.24, .12, .08), np.abs(z - .36 + .5 * (ax - .36) ** 2) - .028 * (1 - ((ax - .38) / .25) ** 2)); q = X_(q, (.86, .14, .14), hyp(x, z - .56) - .07); q = X_(q, GOLD2, hyp(x, z - .56) - .035); q = X_(q, (.86, .14, .14), (hyp((ax - .09) / .12, (z + .46) / .075) - 1) * .08); return face_base(q, x, z, .19)
def naL(x, z): ax = np.abs(x); q = np.tile(V3(*ML), (len(x), 1)); q = X_(q, (.98, .96, .9), (hyp(x / .30, (z - .02) / .36) - 1) * .3); q = X_(q, (.98, .96, .9), np.maximum(np.abs(ax - .40) - .032, .28 - z)); q = X_(q, (.10, .05, .06), np.abs(z - .37 + .25 * (ax - .4) ** 2) - .035 * (1 - ((ax - .4) / .24) ** 2)); d = (hyp(x / .5, (z + .40) / .26) - 1) * .3; q = X_(q, (.98, .96, .9), np.maximum(d, z + .30 + .2 * (.25 - x * x))); q = X_(q, (.16, .05, .06), np.maximum(d, z + .47)); return face_base(q, x, z, .20)
kv = dict(color2=GOLD2, shine=1, layer_=GOLD)
c.ground("troupe.15", lambda: mask(na0)); c.ground("troupe.16", lambda: mask(naJ, [mesh_grid([curved_tube([(s * .22, -.33, .66), (s * .26, -.40, .80), (s * .36, -.38, .95)], [.055, .040, .004], k=.004, **kv) for s in (1, -1)], .014, 700)])); c.ground("troupe.17", lambda: mask(naK, [mesh_grid([blob((0, -.40, .70), (.07, .06, .07), color2=LACQUER2, shine=1, layer_=GLAZE, k=.004)] + [blob((cos(a) * .085, -.385, .70 + sin(a) * .085), (.035, .025, .035), k=.004, **kv) for a in np.arange(7) * tau / 7], .012, 700)])); c.ground("troupe.18", lambda: mask(naL, [mesh_grid([blob((0, -.485, .30), (.095, .085, .095), color2=(.98, .24, .18), shine=1, layer_=GLAZE, k=.004)], .012, 500)]))
def fan():
    n = 22
    def f(u, w): a = (w - .5) * 2.5; g = (w * n) % 1; r = .10 + .62 * u; return np.stack([np.sin(a) * r, .034 * (np.where(g < .5, g, 1 - g) * 4 - 1) * u, np.cos(a) * r], 1)
    def m(P, N, u, w): r = np.hypot(P[:, 0], P[:, 2]); q = mix_(V3(.62, .38, .22), V3(1, .92, .70), ss(.25, .27, r)); q = mix_(q, V3(*LACQUER2), np.maximum(ss(.655, .670, r), ss(.115, .105, np.hypot(P[:, 0], P[:, 2] - .48)))); return mix_(q, V3(*GOLD2), ss(.010, .004, np.abs(r - .645)))
    return board_(f, 20, n * 4, m, PAPER, .5, .012, .3, .6)
c.ground("troupe.19", fan)
wall = lambda tintColor, g, i, m: (FLESH, .5) if (abs(tintColor[0] - .96) < .03 and abs(tintColor[1] - .78) < .04) else (LONG_, .5) if tintColor.max() < .16 else (GO_, .1) if .3 < tintColor[0] < .75 and .5 * tintColor[0] < tintColor[1] < .8 * tintColor[0] and tintColor[2] < .66 * tintColor[0] else None
c.person("troupe", stone2=(.98, .82, .70), head2=dict(speed_=(.10, .07, .10), style_="short", faded=.4, eye2=(.18, .10, .10), mouthPos=(.80, .16, .16), rosy_cheek=1.), leg=("second", (.20, .14, .24)), lightLamps=.8, add_layer=wall)
# ---- The Old Tree: an ancient tree with a face
shell = lambda P, N: (lambda q: mix_(q, V3(*MOSS), np.clip(ss(.62, .84, fbm(P, 1.7, 9)) * .6 + ss(.3, .9, N[:, 2]) * .5, 0, 1)))(mix_(V3(.24, .16, .13), V3(.66, .47, .32), np.clip(fbm(P * A(1, 1, .30), 3.6, 2) * 2.0 - .5, 0, 1)))
gv = lambda a=.05, t=4.2: lambda P: a * ((1 - np.abs(2 * many(P * A(1, 1, .22), t, 3) - 1)) ** 2 - .4)
go = dict(color2=shell, layer_=GO_, tso=.1, shine=.14, outline=.5)
def wood_spirit():
    L = [curved_tube([(0, 0, .0), (0, 0, .7), (0, 0, 1.6), (0, 0, 2.5), (0, 0, 3.15)], [1.10, .84, .78, .88, .98], k=.2, **go)] + thread2([curved_tube([(.06, -.76, 2.17), (.30, -.88, 2.36), (.62, -.66, 2.28)], [.09, .15, .06], k=.07, **go), blob((.30, -.80, 1.99), (.21, .16, .19), k=.07, cyl=True), curved_tube([(.12, -.74, 1.80), (.34, -.80, 1.74), (.55, -.62, 1.86)], [.05, .085, .05], k=.08, **go)]) + [curved_tube([(0, -.66, 2.08), (.0, -.94, 1.90), (.04, -1.16, 1.94)], [.12, .13, .055], k=.06, **go), curved_tube([(-.42, -.70, 1.54), (0, -.84, 1.62), (.42, -.70, 1.54)], [.06, .10, .06], k=.08, **go), blob((0, -.80, 1.44), (.38, .20, .13), k=.05, cyl=True)]
    M = [assemble(L, .048, 9500, gv(.10, 3.4), 1, .02)]
    for s in (1, -1): M.append(mat9((s * .30, -.745, 1.995), .150, .150, .10, (1, .72, .18), 3, rotate_=s * .22, flipOver=1))
    B = [((x, -.74 + x * x * .5, 1.24), (x * 1.15, -.88 + x * x * .4, .98 - l * .3), (x * .8, -.78 + x * x * .4, 1.06 - l)) for x, l in [((i - 6) * .075, .72 + .25 * ((i * 7) % 5) / 5 - abs(i - 6) * .055) for i in range(13)]]; M += [mesh_grid(pump(B[i_::2], .046, (.40, .44, .24), (.90, .90, .68), k=.008, shine=.2), .016, 1700) for i_ in (0, 1)]; M.append(mesh_grid([torus((0, 0, .60), .90, .055, color2=LACQUER2, layer_=ROLES_, k=.01)], .05, 1200)); r = _r(3)
    for i in range(11): a = -pi / 2 + (i - 5) * .42; X = lambda u, w, a=a: np.stack([cos(a) * (.94 + .12 * u) - sin(a) * (w - .5) * .22, sin(a) * (.94 + .12 * u) + cos(a) * (w - .5) * .22, .60 - .46 * u], 1); M.append(board_(X, 5, 5, lambda P, N, u, w: mix_(mix_(V3(.92, .20, .16), V3(*GOLD2), ss(.09, .07, np.abs(u - .5)) * ss(.42, .38, np.abs(w - .5))), V3(*GOLD2), ss(.40, .44, np.abs(w - .5))), PAPER, .5, .015))
    M.append(leaf_blade([(.06, -1.15, 1.96), (.06, -1.15, 1.95)], [(1, -.2, .9), (-.3, -.5, 1)], [(0, -1, .5)] * 2, .24, .14, (.30, .52, .20), (.70, .88, .36), .2, None, 3, FLAG_COLORS)); P0 = [(cos(a) * .86, sin(a) * .80, z) for a, z in ((.4, 1.4), (2.6, 2.1), (-.4, 2.6), (3.6, 1.2))]; M.append(leaf_canopy([(p, (.24, .24, .16)) for p in P0], 160, .16, .09, (.20, .38, .16), (.66, .80, .32), 2, lines=False)); return hidden(merge(M), .9, .6)
c.ground("treeDemon.0", wood_spirit)
c.ground("treeDemon.1", lambda: merge([mesh_grid([blob((0, .04, 0), (.35, .15, .17), color2=(.07, .04, .04), k=.01, shine=0, outline=0), blob((0, -.03, -.02), (.23, .10, .10), color2=(1, .66, .26), glow2=(.60, .30, .06), k=.01)], .03, 700)]))
def wood_canopy():
    r = _r(5); T = []
    for i in range(13): a = i * 2.4; q = 1.55 * sqrt_((i + .2) / 13); T.append(((cos(a) * q, sin(a) * q, .55 + .4 * r.random() - .20 * q * q), (.78, .78, .52)))
    M = [leaf_canopy(T, 1500, .34, .20, (.18, .36, .16), (.74, .84, .30), 3, lullaby=.3, thunder_board=900)]
    for i in range(12):
        a = i * tau / 12 + .2; q = 1.52; l = .45 + .35 * r.random(); x, y = cos(a) * q, sin(a) * q; M.append(string_([(x, y, .2), (x * 1.01, y * 1.01, -l)], .012, LACQUER2, step_=.012, faces_=60)); M.append(vbox((x * 1.01, y * 1.01, -l - .13), (.088, .015, .135), lambda P, N, i=i: mix_(V3(*(LACQUER2 if i % 2 else GOLD2)), V3(*(GOLD2 if i % 2 else LACQUER2)), (np.abs(P[:, 2] + l + .13) < .09) * 0. + .12), .006, PAPER, .5, R=(0, 0, a + pi / 2)))
    return hidden(merge(M), .6, .55)
c.ground("treeDemon.2", wood_canopy)
def upper_arm(s): return mesh_grid([curved_tube([(-s * .2, 0, 0), (s * .5, 0, .11), (s * 1.05, 0, -.10)], [.25, .19, .16], k=.05, **go)], .032, 900, spikes=gv(.05))
def lower_arm(s):
    L = [curved_tube([(0, 0, 0), (s * .35, -.35, -.12), (s * .45, -.85, -.05)], [.17, .14, .12], k=.05, **go)] + [curved_tube([(s * .45, -.80, -.05), (s * (.45 + .22 * i), -1.10, .02 - .1 * abs(i)), (s * (.45 + .30 * i), -1.40, -.12)], [.085, .060, .008], k=.04, **go) for i in (-1, 0, 1)] + [curved_tube([(s * .36, -.78, -.08), (s * .22, -.92, -.16), (s * .24, -1.08, -.22)], [.06, .05, .008], k=.04, **go)]; return merge([mesh_grid(L, .025, 1900, spikes=gv(.04)), leaf_canopy([((s * (.32 + .05 * i), -.30 - .17 * i, .14), (.19, .19, .11)) for i in range(4)], 260, .15, .085, (.20, .38, .16), (.70, .82, .32), 4, thunder_board=200)])
c.ground("treeDemon.3", lambda: upper_arm(1)); c.ground("treeDemon.5", lambda: upper_arm(-1)); c.ground("treeDemon.4", lambda: lower_arm(1)); c.ground("treeDemon.6", lambda: lower_arm(-1))
def root_():
    return mesh_grid([curved_tube([(-.25, 0, .12), (.45, 0, .14), (.85, .08, -.36), (1.38, .16, -.72)], [.32, .24, .16, .05], k=.05, **go), curved_tube([(.70, .03, -.18), (1.0, -.25, -.56), (1.18, -.47, -.74)], [.13, .09, .025], k=.06, **go), curved_tube([(.55, .05, -.05), (.75, .30, -.48), (.92, .48, -.74)], [.12, .08, .02], k=.06, **go)], .036, 1500, spikes=gv(.055))
for i in range(7, 14): c.ground(f"treeDemon.{i}", root_)
# ---- The Echo
c.person("echo", stone2=MAT_D, head2=None, leg=("fight2",), lightLamps=.3, b=(2, 6), layer_=(LONG_, .5))
c.automatic("monkey", color_layer((ROLES_, .5), addFoe=wall), faces_=1800, mn=70); c.automatic("treeDemon", lambda *a: (LEAF_, .5))
c.rush()
