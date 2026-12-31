import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("finale"); GOLD2, VG2, LACQUER2, CREAM = (1, .80, .34), (.78, .50, .18), (.86, .18, .14), (.98, .93, .84); K_ = "finaleStage."
kv = dict(color2=lambda P, N: mix_(V3(*VG2), V3(*GOLD2), np.clip(.55 + .5 * N[:, 2], 0, 1)), shine=1, layer_=GOLD); kvs = {**kv, "glow2": (.16, .10, .02)}; vg = lambda P, N, *a_: mix_(V3(*VG2), V3(*GOLD2), np.clip(.5 + .5 * N[:, 2], 0, 1))
lacquer = lambda P, N, *a_: mix_(V3(.46, .06, .07), V3(.92, .20, .15), np.clip(.45 + .4 * N[:, 2] + (fbm(P * A(2, 2, .6), 1.6) - .5) * .6, 0, 1)); W4 = lambda s: rot(0, 0, s * pi / 2)
jade_ = lambda a=(.42, .58, .70), b=(.86, .95, .96), t=1.8: (lambda P, N, *a_: mix_(mix_(V3(*a), V3(*b), np.clip(fbm(P, t) * 1.5 - .25, 0, 1)), V3(.98, 1, 1), ss(.05, .015, np.abs(fbm(P, t * 1.3, 5) - .5)) * .5))
def reflectM(m): m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]; return m
def outward(m, faces_=(0, 0, 0)): return reflectM(m) if (m["n"] * (m["v"] - A(*faces_))).sum() < 0 else m
c.ground(K_ + "0", lambda: material_(c.jolt(K_ + "0"), 0))
def railing():
    M = [gold_coin([(0, 0), (.20, 0), (.205, .05), (.15, .09), (.125, .15), (.115, .62), (.15, .70), (.19, .74), (.20, .80), (.12, .84), (0, .84)], jade_(), k=20, layer_=GLAZE, tso=.3, rootNode=.3)]
    for i in range(8): a = i * tau / 8; M.append(board_(lambda u, w, a=a: (lambda x, r: np.stack([np.cos(a) * r - np.sin(a) * x, np.sin(a) * r + np.cos(a) * x, .80 + .15 * u ** .9], 1))((w - .5) * .17 * np.sin(pi * (.2 + .78 * u)) ** .7, .10 + .13 * np.sin(u * 1.5)), 5, 4, lambda P, N, u, w: mix_(V3(1, .90, .84), V3(1, .52, .62), u), LEAF_, .5, .008, .5, .7, (.05, .02, .02)))
    M.append(mesh_grid([blob((0, 0, 1.02), (.155, .155, .17), color2=lambda P, N: mix_(V3(1, .72, .36), V3(1, .96, .80), np.clip(.4 + .6 * N[:, 2], 0, 1)), glow2=(.62, .40, .16), shine=1, layer_=GLAZE, k=.01)], .036, 420)); return hidden(merge(M), .25, .4)
c.ground(K_ + "1", railing)
def wrist_cord():
    M = []
    for s in (1, -1):
        M.append(gold_coin([(0, 0), (.085, 0), (.085, 78), (0, 78)], lacquer, (s * 5.95, 53, .62), 12, GLAZE, .3, R=(pi / 2, 0, 0), shine=.9))
        for i in range(30): y = -24 + 2.6 * i + 1.3; M.append(vbox((s * 5.95, y, .62), (.10, .16, .10), vg, .025, GOLD))
        for i in range(29): y = -24 + 2.6 * i; M += [vbox((s * 5.95, y + 1.3, .30), (.045, 1.12, .035), jade_(), .012, GLAZE, .3), vbox((s * 5.95, y + 1.3, .44), (.035, .18, .11), jade_(), .02, GLAZE, .3)]
    return merge(M)
c.ground(K_ + "2", wrist_cord)
def brick(k):
    a, b = [((.40, .56, .70), (.80, .92, .95)), ((.34, .44, .64), (.70, .80, .92)), ((.52, .60, .72), (.92, .95, .96))][k]
    def f(u, w):
        x, y = (u - .5) * 1.87, (w - .5) * 1.93; e = np.maximum(np.abs(x) / .935, np.abs(y) / .965); r = np.hypot(x, y); t = np.arctan2(y, x); q = .24 + .20 * np.abs(np.cos(t * (4 if k == 0 else 3 if k == 1 else 2))) ** .7 if k != 2 else .46 + .07 * np.sin(t * 8); return np.stack([x, y, .080 - .075 * ss(.93, 1., e) - .014 * ss(.030, .010, np.abs(e - .84)) - .013 * ss(.035, .012, np.abs(r - q)) - .010 * ss(.03, .01, np.abs(r - .13))], 1)
    def m(P, N, u, w): q = jade_(a, b, 1.3)(P, N); h = .080 - P[:, 2]; return mix_(mix_(q, V3(1, .86, .52), ss(.004, .011, h) * (np.maximum(np.abs(P[:, 0]) / .935, np.abs(P[:, 1]) / .965) < .90) * .75), V3(.24, .32, .50), ss(.025, .06, h))
    return _horse(board_(f, 30, 30, m, GLAZE, .3, 0, .9, .5))
for k in range(3): c.ground(K_ + str(3 + k), lambda k=k: brick(k))
c.ground(K_ + "6", lambda: merge([vbox((s * 5.68, 32, .05), (.17, 60, .06), vg, .03, GOLD) for s in (1, -1)]))
def camMode():
    r = np.random.default_rng(7); D = [((0, 0, 0), (2.1, 1.5, .75)), ((1.7, .2, -.05), (1.5, 1.2, .62)), ((-1.8, -.15, -.08), (1.5, 1.15, .60))] + [((r.uniform(-2.3, 2.3), r.uniform(-.9, .9), .12 + .5 * r.random() * (1 - 0)), (.75 + .4 * r.random(),) * 2 + (.55 + .25 * r.random(),)) for _ in range(9)]; m = lambda P, N: mix_(mix_(V3(.48, .50, .82), V3(.80, .78, .98), ss(-.5, .15, P[:, 2] + .3 * N[:, 2])), V3(1, .96, .96), ss(.0, .8, N[:, 2] + .4 * P[:, 2])); return hidden(mesh_grid([blob(p, q, color2=m, k=.14, shine=.1, outline=1, glow2=(.05, .055, .10)) for p, q in D], .13, 1500, spikes=lambda P: .11 * (fbm(P, 2.2) - .5)), .8, .35)
c.ground(K_ + "7", camMode)
tile_ = lambda P, N, u, w, n: mix_(mix_(V3(.06, .26, .30), V3(.30, .74, .68), np.clip(.5 + .5 * np.cos((w * 2 - 1) * n * pi) + (fbm(P, 1.4) - .5) * .6, 0, 1)), V3(.04, .16, .22), ss(.22, .0, (u * 7) % 1) * .6)
def curved_roof(w, d, z, h, n):
    L = []
    for s in (1, -1):
        g = lambda u, x, dz=0., shake2=1.: (lambda e: np.stack([(x - .5) * w * (1 + .03 * u * e ** 4), s * (.02 + u * d / 2), z + h * (1 - u) ** 1.4 + .95 * e ** 4.5 * (.35 + .65 * u) + shake2 * (.045 * np.cos((x * 2 - 1) * n * pi) + .05 * ((u * 7) % 1)) + dz], 1))(np.abs(x - .5) * 2)
        L.append(_horse(board_(g, 21, n * 6, lambda P, N, u, x: tile_(P, N, u, x, n), GLAZE, .4, 0, .9, .8, (.0, .02, .025)))); L.append(reflectM(_horse(board_(lambda u, x: g(u, x, -.20, 0.), 6, 26, lacquer, GO_, .1, 0, .3, .4)))); L.append(outward(board_(lambda u, x: g(np.ones_like(u), x, 0, 0.) + np.stack([0 * u, s * .04 + 0 * u, .07 - .28 * u], 1), 2, 70, vg, GOLD, .5, 0, 1, .6, (.10, .06, .015)), (0, 0, z)))
        for t in (1, -1): D = [tuple(g(np.array([v]), np.array([.5 + t * .497]), .10, 0.)[0]) for v in np.linspace(0, 1, 6)]; e = A(*D[-1]); D.append(tuple(e + A(t * .22, s * .16, .42))); L.append(mesh_grid([curved_tube(D, [.11] * 6 + [.03], k=.01, **kvs)], .055, 700))
    e_ = lambda x: .95 * .35 * (2 * abs(x) / w) ** 4.5; X = np.linspace(-w / 2, w / 2, 15); K1 = [curved_tube([(x, 0, z + h + .10 + e_(x)) for x in X], .15, k=.02, **{**kvs, "color2": jade_((.10, .36, .40), (.40, .82, .74)), "layer_": GLAZE}), curved_tube([(x, 0, z + h + .28 + e_(x)) for x in X], .055, k=.02, **kvs)]
    for t in (1, -1): p = t * w / 2; q = z + h + .36; K1 += [curved_tube([(p, 0, q), (p + t * .22, 0, q + .45), (p - t * .10, 0, q + .85), (p - t * .42, 0, q + .62), (p - t * .24, 0, q + .42)], [.20, .17, .12, .08, .03], k=.05, **kvs), curved_tube([(p + t * .10, 0, q + .5), (p + t * .42, 0, q + .85)], [.10, .01], k=.05, **kvs)]
    L.append(mesh_grid(K1, .062, 3600)); return L
def bend2():
    M = []; dragon_ = dict(color2=lambda P, N: mix_(V3(.86, .56, .20), V3(1, .92, .56), ss(-.2, .9, N[:, 2]) * .6 + .4 * (voronoi(P, 9., 1)[0] > .10)), layer_=GOLD, shine=1, glow2=(.07, .045, .01))
    for j, x in enumerate((-6.4, -3.3, 3.3, 6.4)):
        M += [gold_coin([(0, .5), (.45, .5), (.43, 6.4), (0, 6.4)], lacquer, (x, 0, 0), 30, GLAZE, .3, shine=.95), gold_coin([(0, 0), (.86, 0), (.88, .10), (.74, .18), (.70, .28), (.80, .40), (.74, .52), (.56, .62), (.48, .68), (0, .68)], jade_(), (x, 0, 0), 30, GLAZE, .3, rootNode=.3), gold_coin([(0, 5.9), (.46, 5.9), (.60, 6.05), (.60, 6.22), (.46, 6.3), (0, 6.3)], vg, (x, 0, 0), 30, GOLD, .5, shine=1)]; sg = 1 if x > 0 else -1; T = np.linspace(0, 1, 40); D = [(x + (.50 + .03 * sin(t * 40)) * cos(a), (.50 + .03 * sin(t * 40)) * sin(a), 1.0 + 4.45 * t) for t in T for a in [-pi / 2 + sg * (t * 2.35 * tau)]]; M.append(mesh_grid([curved_tube(D, lambda u: .035 + .135 * min(1, u * 5) * (1 - .15 * u), n=2, k=.01, **dragon_)], .058, 4200))
        a = -pi / 2 + sg * 2.35 * tau; e = A(D[-1][0], D[-1][1], D[-1][2]); H_r = [blob(tuple(e + A(0, -.08, .10)), (.20, .24, .18), k=.05, **dragon_), blob(tuple(e + A(-sg * .05, -.32, .04)), (.13, .20, .10), k=.06, **dragon_)] + [curved_tube([tuple(e + A(t * .08, .0, .22)), tuple(e + A(t * .18, .14, .44)), tuple(e + A(t * .15, .30, .60))], [.045, .032, .008], k=.02, **dragon_) for t in (1, -1)] + [tum(tuple(e + A(.10 * i, .06, .08)), tuple(e + A(.24 * i, .20, .14 + .10 * (i % 2))), .07, k=.03, **dragon_) for i in (-2, -1, 1, 2)]; M.append(mesh_grid(H_r, .038, 1500)); R_ = [tum(tuple(A(x + .60 * cos(b), .60 * sin(b), 1.0 + 4.45 * t)), tuple(A(x + .82 * cos(b - .12), .82 * sin(b - .12), 1.14 + 4.45 * t)), .055, k=.01, **dragon_) for t in np.linspace(.10, .92, 20) for b in [-pi / 2 + sg * t * 2.35 * tau]]; M.append(mesh_grid(R_, .036, 1300))
        for i in range(5): t = .1 + i * .19; b = 2.0 * i + j; M.append(mesh_grid([blob((x + .47 * cos(b + q), .47 * sin(b + q), 1. + 4.6 * t + z), (r, r, r * .7), k=.05, color2=lambda P, N: mix_(V3(.78, .84, .96), V3(1, 1, 1), np.clip(N[:, 2] + .4, 0, 1)), shine=.7, layer_=GLAZE) for q, z, r in ((-.32, 0, .13), (0, .06, .17), (.32, 0, .12))], .062, 260))
    M += [vbox((0, 0, 6.42), (7.6, .30, .26), lambda P, N: mix_(V3(.05, .20, .34), V3(.14, .46, .56), fbm(P, 1.4)), .05, GLAZE, .3), vbox((0, 0, 6.76), (7.75, .36, .09), vg, .03, GOLD), vbox((0, 0, 6.12), (7.55, .26, .06), vg, .02, GOLD)]
    for i in range(23): x = (i - 11) * .66; M.append(mesh_grid([torus((x, -.31, 6.42), .15, .030, R=(pi / 2, 0, 0), k=.01, **kvs), blob((x, -.32, 6.42), (.07, .04, .07), k=.01, **kvs)], .040, 210)); M.append(vbox((x, 0, 6.96), (.10, .62, .13), lacquer, .03, GLAZE, .3)); M.append(vbox((x, -.64, 6.98), (.07, .03, .09), vg, .02, GOLD))
    M += curved_roof(17.5, 3.9, 7.0, 1.6, 33) + [vbox((0, 0, 8.55), (3.6, .55, .55), lacquer, .05, GLAZE, .3), vbox((0, 0, 8.95), (3.8, .66, .10), vg, .03, GOLD)] + curved_roof(9.4, 3.4, 8.95, 1.6, 18)
    M += [vbox((0, -1.98, 7.95), (1.95, .10, .72), vg, .06, GOLD, .5, shine=1, e=(.10, .06, .015)), vbox((0, -2.07, 7.95), (1.72, .05, .54), (.07, .11, .30), .03, GLAZE, .3, shine=.9)]
    def mn(D, r=.045): return curved_tube([(x, -2.14, z) for x, z in D], r, k=.01, **{**kvs, "glow2": (.42, .28, .08)})
    M.append(mesh_grid([mn([(.38, 8.30), (1.10, 8.30)]), mn([(.22, 8.06), (1.28, 8.06)]), mn([(.75, 8.30), (.74, 7.98), (.55, 7.74), (.24, 7.58)]), mn([(.76, 8.02), (.92, 7.76), (1.28, 7.58)]), mn([(-1.18, 8.32), (-.34, 8.32)]), mn([(-1.18, 7.62), (-.34, 7.62)]), mn([(-1.18, 8.32), (-1.18, 7.62)]), mn([(-.34, 8.32), (-.34, 7.62)]), mn([(-1.18, 7.98), (-.34, 7.98)]), mn([(-.76, 8.32), (-.76, 7.62)])], .032, 2600)) if False else None
    M.append(mesh_grid(thread2([curved_tube([(.0, -2.14, 8.02), (.34, -2.14, 8.18), (.66, -2.14, 7.98), (.96, -2.14, 8.16), (1.40, -2.14, 7.96)], [.09, .07, .06, .05, .015], k=.01, **kvs), curved_tube([(.15, -2.14, 7.80), (.50, -2.14, 7.66), (.90, -2.14, 7.78)], [.06, .05, .012], k=.01, **kvs)]) + [blob((0, -2.16, 7.96), (.25, .10, .25), color2=(1, .94, .70), glow2=(.8, .56, .22), shine=1, k=.01)], .040, 1500))
    M.append(mesh_grid([blob((0, 0, 11.10), (.42, .42, .42), color2=(1, .95, .72), glow2=(.95, .72, .32), shine=1, k=.02)], .085, 420)); M.append(mesh_grid(thread2([curved_tube([(.20, 0, 10.70), (.62, 0, 10.80), (.72, 0, 11.35), (.46, 0, 11.72)], [.09, .10, .07, .012], k=.03, **kvs)]), .050, 600)); return hidden(merge(M), 1.4, .5)
c.ground(K_ + "8", bend2)
def peacock_wing(s):
    X = lambda x, z, y=0.: (-s * x, y, z); moveKit = lambda P, N: mix_(V3(.48, .06, .07), V3(.90, .18, .14), np.clip(.4 + .3 * N[:, 2] + (fbm(P * A(3, 1, .4), 1.6) - .5) * .8, 0, 1)); M = [vbox(X(1.42, 3.0), (1.39, .10, 2.93), moveKit, .03, GLAZE, .3, shine=.9)] + [vbox(X(1.42, z, 0), (1.40, .14, .07), vg, .02, GOLD) for z in (.14, 5.86)] + [vbox(X(x, 3.0), (.06, .14, 2.92), vg, .02, GOLD) for x in (.07, 2.77)]
    dn = mesh_grid([blob((0, -.12, 0), (.115, .10, .115), k=.01, **kvs), torus((0, -.115, 0), .12, .022, R=(pi / 2, 0, 0), k=.01, **kvs)], .036, 260)
    for i in range(6):
        for j in range(4): M.append(dual2(dn, X(.42 + j * .54, .62 + i * .96)))
    M.append(mesh_grid([blob(X(2.40, 2.98, -.12), (.26, .13, .26), k=.02, **kvs), blob(X(2.40, 2.92, -.24), (.13, .10, .11), k=.04, **kvs), torus(X(2.40, 2.62, -.28), .21, .036, R=(pi / 2, 0, 0), k=.005, **kvs)] + [blob(X(2.40 + d * .11, 3.09, -.22), (.045, .045, .05), k=.02, **kvs) for d in (1, -1)] + [curved_tube([X(2.40 + d * .12, 3.16, -.14), X(2.40 + d * .25, 3.28, -.16), X(2.40 + d * .24, 3.42, -.16)], [.06, .045, .01], k=.02, **kvs) for d in (1, -1)], .030, 1800)); return hidden(merge(M), .4, .35)
c.ground(K_ + "9", lambda: peacock_wing(1)); c.ground(K_ + "10", lambda: peacock_wing(-1))
for k in (11, 12): c.ground(K_ + str(k), lambda k=k: material_(c.jolt(K_ + str(k)), 0))
def stone_lamp(glow2):
    stone2 = jade_(); C, E = ((1, .86, .54), (1.1, .70, .26)) if glow2 else ((.22, .25, .34), (.01, .01, .02)); M = [gold_coin([(0, 0), (.46, 0), (.47, .10), (.36, .20), (.24, .30), (.15, .40), (.14, 1.10), (.20, 1.22), (.40, 1.32), (.42, 1.44), (0, 1.44)], stone2, k=6, layer_=GLAZE, tso=.3, rootNode=.4), gold_coin([(0, 1.44), (.24, 1.44), (.24, 1.92), (0, 1.92)], C, k=6, layer_=PAPER, e=E, rootNode=.5)]
    for i in range(6): a = i * tau / 6; M.append(vbox((cos(a) * .28, sin(a) * .28, 1.68), (.035, .035, .25), stone2, .01, GLAZE, .3, R=(0, 0, a)))
    def roof_(u, w): a = w * tau; g = np.abs((w * 6) % 1 - .5) * 2; r = (.07 + .60 * u) * (1 - .075 * (1 - g ** 2)); return np.stack([np.cos(a) * r, np.sin(a) * r, 2.34 - .36 * u ** .75 + .13 * u ** 4 * g ** 3], 1)
    M += [outward(board_(roof_, 9, 42, jade_((.24, .44, .54), (.56, .80, .82)), GLAZE, .3, 0, .9, .7), (0, 0, 1.6)), gold_coin([(0, 1.92), (.52, 1.92), (.58, 1.98), (0, 2.02)], jade_((.24, .40, .50), (.50, .72, .78)), k=6, layer_=GLAZE, tso=.3, rootNode=.5), mesh_grid([blob((0, 0, 2.42), (.10, .10, .11), k=.02, **kvs), tum((0, 0, 2.46), (0, 0, 2.62), .05, k=.02, **kvs)], .022, 220)]; return hidden(merge(M), .5, .45)
c.ground(K_ + "13", lambda: stone_lamp(False)); c.ground(K_ + "14", lambda: stone_lamp(True))
def serpent_cell(glow2):
    a, b, e = ((.94, .62, .26), (1, .90, .60), (.20, .13, .04)) if glow2 else ((.34, .42, .64), (.66, .74, .92), (.03, .035, .07))
    def f(u, w): t = w * tau; r = 1.52 * u; q = .72 + .20 * np.abs(np.cos(t * 4)); return np.stack([np.cos(t) * r, np.sin(t) * r, .10 - .014 * ss(.05, .02, np.abs(r - q)) - .014 * ss(.05, .02, np.abs(r - 1.18)) - .016 * ss(.05, .02, np.abs(r - .34 - .08 * np.cos(t * 8)))], 1)
    return merge([_horse(board_(f, 44, 96, lambda P, N, u, w: mix_(mix_(V3(*a), V3(*b), np.clip(fbm(P, 1.6) * 1.5 - .25, 0, 1)), V3(1, .98, .86), ss(.003, .010, .10 - P[:, 2]) * .7), GLAZE, .3, 0, .9, .6, e)), mesh_grid([torus((0, 0, .09), 1.50, .070, k=.01, **{**kvs, "glow2": tuple(np.array(e) * 1.6)})], .042, 1700), gold_coin([(0, 0), (1.55, 0), (1.52, .08), (0, .08)], tuple(np.array(a) * .8), k=48, layer_=GLAZE, rootNode=.4)])
c.ground(K_ + "15", lambda: serpent_cell(False)); c.ground(K_ + "16", lambda: serpent_cell(True))
c.ground(K_ + "17", lambda: merge([vbox((0, 0, .035), (5.3, .17, .03), vg, .012, GOLD, .5, e=(.34, .21, .07))] + [vbox((x, 0, .062), (.16, .10, .012), (1, .95, .76), .006, GLAZE, .3, e=(.4, .28, .1)) for x in np.linspace(-4.9, 4.9, 15)]))
def guest(i):
    a, b = [((.36, .20, .13), (.66, .44, .30)), ((.20, .32, .42), (.42, .60, .70)), ((.52, .24, .22), (.84, .50, .42))][i]; mirage = dict(color2=blotch_(a, b, 3.), layer_=ROLES_, shine=.15, outline=.7); qu = dict(color2=blotch_((.10, .09, .13), (.26, .23, .28), 4.), layer_=ROLES_, shine=.15, outline=.6); stone2 = (.95, .74, .60); dd = dict(color2=stone2, layer_=FLESH, shine=.4)
    M = [mesh_grid([pipe([(0, 0, .52), (0, 0, .85), (0, 0, 1.12), (0, -.01, 1.26)], [.31, .255, .215, .12], flatten=((0, 1, 0), 1.18), k=.03, **mirage)] + thread2([pipe([(.13, 0, .56), (.135, 0, .16)], [.135, .115], k=.03, **qu), curved_tube([(.235, 0, 1.14), (.38, -.10, .94), (.30, -.27, .86)], [.095, .090, .078], k=.04, **mirage)]), .030, 3400, spikes=lambda P: .012 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 10 + 4 * fbm(P, 3.))), mesh_grid([torus((0, 0, .82), .255, .035, k=.01, **{**mirage, "color2": CREAM})], .024, 420)]
    M += [mesh_grid(thread2([blob((.13, -.05, .055), (.085, .145, .055), k=.02, **dd), blob((.285, -.315, .855), (.060, .055, .055), k=.01, **dd)]), .022, 600), dual2(human_head(stone2=stone2, speed_=(.12, .10, .13), style_="short", faded=.25, eye2=(.24, .16, .12), price=i == 1), (0, -.02, 1.26), (0, 0, 0), .70)]
    upg = lambda u, w: (lambda t, r: np.stack([np.cos(t) * r, np.sin(t) * r, 2.12 - .42 * u ** .92], 1))(w * tau, .62 * u); M.append(_horse(board_(upg, 14, 48, lambda P, N, u, w: mix_(mix_(V3(.70, .56, .32), V3(.97, .88, .64), np.clip(.55 + .45 * np.sin(u * 60) + (fbm(P, 9.) - .5) * .5, 0, 1)), V3(.60, .44, .24), ss(.90, .95, u)), STRAW, .5, .014, .3, .6))); M.append(string_([(.21, -.10, 1.80), (.17, -.20, 1.50), (0, -.24, 1.34), (-.17, -.20, 1.50), (-.21, -.10, 1.80)], .010, (.72, .24, .20), step_=.011, faces_=300))
    if i == 0:
        M.append(mesh_grid([curved_tube([(-1.35, 0, 1.18), (-.6, 0, 1.36), (0, 0, 1.40), (.6, 0, 1.36), (1.35, 0, 1.18)], .034, color2=blotch_((.52, .36, .16), (.84, .66, .36), 6.), layer_=GO_, k=.01)], .024, 700))
        for s in (1, -1):
            M += [string_([(s * 1.25, 0, 1.20), (s * (1.25 + d), e, .52)], .010, CREAM, step_=.014, faces_=90) for d, e in ((.24, 0), (-.24, 0), (0, .24), (0, -.24))]; M.append(gold_coin([(0, .18), (.25, .18), (.29, .24), (.34, .44), (.36, .50), (.34, .52), (.30, .46), (0, .44)], lambda P, N: mix_(V3(.46, .30, .14), V3(.84, .62, .34), .5 + .5 * np.sin(P[:, 2] * 90) * np.sign(np.sin(np.arctan2(P[:, 1], P[:, 0]) * 16))), (s * 1.25, 0, 0), 30, STRAW, .5)); M.append(mesh_grid([blob((s * 1.25 + .16 * cos(q * 1.26), .16 * sin(q * 1.26), .54), (.12, .12, .115), color2=blotch_((.86, .34, .12), (1, .72, .30), 5.), layer_=FLESH, shine=.8, k=.004) for q in range(5)] + [blob((s * 1.25, 0, .64), (.12, .12, .115), color2=blotch_((.86, .34, .12), (1, .72, .30), 5.), layer_=FLESH, shine=.8, k=.004)], .034, 900))
    if i == 1:
        M.append(gold_coin([(0, .80), (.19, .80), (.22, .90), (.24, 1.22), (.25, 1.26), (.21, 1.26), (0, 1.20)], lambda P, N: mix_(V3(.56, .38, .18), V3(.90, .72, .42), .5 + .5 * np.sin(P[:, 2] * 90) * np.sign(np.sin(np.arctan2(P[:, 1], P[:, 0]) * 14))), (0, .33, 0), 28, STRAW, .5)); M.append(dual2(human_head(stone2=(1, .82, .70), speed_=(.12, .09, .11), style_="splay", eye2=(.26, .16, .12), rosy_cheek=1.), (0, .33, 1.24), (0, 0, pi), .46))
    if i == 2: M.append(mesh_grid([curved_tube([(.36, -.33, .02), (.35, -.34, .9), (.37, -.31, 1.72)], [.034, .030, .036], color2=blotch_((.34, .20, .12), (.62, .42, .26), 6.), layer_=GO_, k=.01)], .024, 420)); M.append(mesh_grid([curved_tube([(-.24, .18, 1.22), (0, .27, 1.02), (.26, .16, .80)], .13, color2=blotch_((.50, .56, .44), (.80, .84, .66), 4.), layer_=ROLES_, k=.01)], .034, 700))
    return hidden(merge(M), .4, .5)
for i in range(3): c.ground(K_ + str(18 + i), lambda i=i: guest(i))
def lawsuit(): return material_(c.jolt("lawsuit.0"), GOLD)
c.ground("lawsuit.0", lawsuit); c.rush()
