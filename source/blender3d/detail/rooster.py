import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("rooster")
CO1, CO2, CO3, BROWN, BROWN2, BLUE, BLUE2, RED_, INTRO2, LEG, GOLD2, LACQUER2, CREAM, WOOD1, WOOD2, PURPLE_N, WHITE_C = (1, .80, .34), (.94, .50, .16), (1, .90, .58), (.74, .30, .13), (.44, .16, .10), (.10, .46, .46), (.06, .16, .28), (.95, .13, .12), (1, .74, .26), (.98, .66, .22), (.98, .76, .32), (.86, .16, .13), (.98, .93, .84), (.56, .34, .21), (.28, .17, .13), (.34, .26, .44), (.99, .975, .95)
th = dict(shine=.45, outline=1, layer_=LONG_); kv = dict(color2=GOLD2, shine=1, layer_=GOLD); fur_ = blotch_(CO2, CO1, 6.)
def rooster_comb(L, step_, faces_): return mesh_grid([blob(p, r, color2=lambda P, N: mix_(V3(.80, .06, .09), V3(1, .30, .22), np.clip(.45 + .5 * N[:, 2] + (fbm(P, 16.) - .5) * .6, 0, 1)), shine=.8, layer_=FLESH, k=.028) for p, r in L], step_, faces_)
def head2():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = fur_(P, N); q = mix_(q, V3(1, .93, .74), ss(.04, -.04, kc(np.stack([ax, y, z], 1), (.190, -.27, .235), (1., .9, 1.05)) - .175) * .85); return mix_(q, V3(1, .46, .34), np.exp(-kc(np.stack([ax, y, z], 1), (.275, -.24, .07), .062) ** 2) * .7)
    d = dict(color2=m, **th); L = [blob((0, -.01, .245), (.350, .355, .345), k=.02, **d), blob((0, .01, .03), (.300, .290, .240), k=.07, **d), blob((0, -.25, .13), (.19, .13, .13), k=.08, **d)] + thread2([blob((.17, -.17, .10), (.13, .13, .12), k=.06, **d), blob((.165, -.262, .398), (.10, .045, .030), k=.05, **d)])
    b = dict(color2=lambda P, N: mix_(V3(*INTRO2), V3(.92, .46, .12), ss(-.44, -.62, P[:, 1])), shine=.95, layer_=GLAZE); M = [assemble(L, .0145, 5600, tumble=2, lmin=.005), mesh_grid([curved_tube([(0, -.29, .185), (0, -.42, .195), (0, -.54, .160), (0, -.63, .100)], [.098, .085, .050, .010], k=.01, **b)] + thread2([blob((.045, -.41, .222), (.010, .020, .008), cyl=True, k=.008)]), .0100, 900), mesh_grid([curved_tube([(0, -.28, .095), (0, -.42, .085), (0, -.53, .070)], [.072, .055, .012], k=.01, **b)], .0105, 420)]
    M.append(rooster_comb([((0, -.23, .60), (.046, .075, .11)), ((0, -.10, .66), (.052, .085, .165)), ((0, .05, .67), (.054, .088, .18)), ((0, .185, .61), (.048, .075, .13)), ((0, .29, .52), (.040, .06, .10)), ((0, .02, .555), (.062, .27, .06))], .0140, 1300)); M.append(rooster_comb([((s * .058, -.375, -.045), (.050, .042, .105)) for s in (1, -1)], .0120, 620)); M.append(mesh_grid(thread2([blob((.332, .03, .19), (.022, .055, .062), color2=(1, .95, .88), k=.004, shine=.5)]), .010, 160))
    L = []
    for r in range(4):
        n = 15 + r
        for i in range(n): a = (i + (r % 2) * .5) * tau / n; q = .235 + r * .034; L.append(((sin(a) * q, -cos(a) * q * .92, .10 - r * .068), (sin(a) * .62, -cos(a) * .55, -1), .20 + .038 * r, .066, CO2 if r < 3 else (.80, .30, .10), CO1 if r % 2 else CO3, .06))
    M.append(rooster_feather(L, 8, 5)); return hidden(merge(M), .3, .55)
c.ground("rooster.0", head2); E = small_eye((1, .56, .16), 0, .112, .138, high_=0, thread=.11)
def eye2(): return E(1)
c.ground("rooster.1", eye2); c.ground("rooster.2", eye2)
if c.drought("rooster.skin"):
    B = Body(); m = lambda P, N: mix_(mix_(blotch_(BROWN2, BROWN, 5.)(P, N), V3(*BLUE2), ss(.02, -.10, P[:, 1]) * ss(.42, .22, P[:, 2]) * .8), V3(*CO1), ss(.36, .50, P[:, 2] + .04 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 13)) * .9)
    B.body2([((0, .09, .250), (.262, .285, .235)), ((0, .04, .40), (.225, .220, .20)), ((0, -.01, .53), (.200, .190, .175))], m, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.165, .15], color2=m, bones_="torso", k=.10, **th))
    ch = lambda P, N: mix_(m(P, N), V3(*LEG), ss(.21, .24, B.centerZ(P) + .012 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 8))); B.leg([.070, .058, .046, .036, .026], [.110, .080, .036, .030, .030], m, ch, thigh=1.05, **th)
    R, p = B.BC; X = lambda a, b, z: p + R @ A(a, b, z)
    for a, l in ((0, .16), (.62, .13), (-.62, .13), (pi, .09)): B.P.append(curved_tube([X(0, 0, .0), X(sin(a) * l * .55, -cos(a) * l * .55, .012), X(sin(a) * l, -cos(a) * l, -.030)], [.030, .025, .010], color2=LEG, bones_="block2+", shine=.7, layer_=GLAZE, k=.014))
    c.stone2(B.rush(.0135, 7600, lambda P: .010 * np.abs(np.sin(P[:, 2] * 36 + 1.6 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))) * ss(.14, .24, P[:, 2]), 1, .09, 15000))
if c.drought("rooster.tail2"): c.tail2(tail_tube(lambda u: .05 * (1 - u) + .003, lambda P, N, u, w: np.tile(V3(*BROWN), (len(u), 1)), overreach=.25, n=10, k=10))
def clock(p, r, thread=.05, ledger=True, rx=pi / 2 + .1):
    R = (rx, 0, 0); p = A(*p); L = [gold_coin([(0, 0), (r, 0), (r * 1.10, thread * .3), (r * 1.10, thread * .8), (r * .98, thread * 1.15), (r * .88, thread * .95), (r * .86, thread * .9)], GOLD2, p, 28, GOLD, .8, R=R, charging=False, shine=1, e=(.10, .06, .01)), gold_coin([(0, thread * .92), (r * .90, thread * .92)], CREAM, p, 28, PAPER, .5, R=R, charging=False, e=(.16, .15, .12))]
    return L, None
def clock_tail():
    L = []
    for i in range(13): w = (i - 6) / 6; k = 1 - abs(w) * .35; ch = i % 3; L.append(((w * .10, .17 + .02 * (i % 2), .15), (w * .85, .80, .98 * k + .10 * (i % 2)), .70 + .22 * k, .078, (BLUE2, BROWN2, BLUE)[ch], ((.20, .72, .62), (.90, .42, .16), (.36, .84, .66))[ch], -.42))
    for i in range(11): w = (i - 5) / 5; L.append(((w * .20, .15, .23), (w * .5, .7, -.18), .30, .062, CO2, CO3, -.10))
    M = [rooster_feather(L, 13, 5)]; q = A(0, -.372, .285); g, X = clock(q, .092, .045); M += g
    M.append(mesh_grid([curved_tube([(-.18, -.13, .61), (-.13, -.30, .48), (0, -.372, .385), (.13, -.30, .48), (.18, -.13, .61)], lambda u: .0125 + .0035 * np.sin(u * 150), n=14, k=.002, **kv), torus((0, -.375, .392), .020, .007, R=(pi / 2, 0, 0), k=.002, **kv)], .0085, 520)); Y = q[1] - .050
    M.append(mesh_grid([curved_tube([(0, Y, .285), (sin(a) * l, Y + .004, .285 + cos(a) * l)], .0058, color2=(.16, .12, .18), k=.001) for a, l in ((.6, .062), (-1.9, .044))] + [blob((sin(a) * .073, Y + .002, .285 + cos(a) * .073), (.0065,) * 3, color2=(.16, .12, .18), k=.001) for a in np.arange(12) * tau / 12], .0058, 420)); return merge(M)
c.ground("rooster.3", clock_tail)
def scene_(s):
    L = [((s * .03, .02 + .018 * i, .30 - .22 * i / 6), (s * .12, .42 - .10 * i / 6, -.62 - .2 * i / 6), .42 - .035 * i, .060, (BROWN2, BLUE2)[i % 2], ((.90, .42, .16), (.24, .72, .62))[i % 2], -.06, (s, 0, .1)) for i in range(7)] + [((s * .060, -.04 + .028 * i, .37 - .05 * i), (s * .06, .28, -.8), .25, .056, BROWN, CO1, .0, (s, 0, .1)) for i in range(5)] + [((s * .080, -.05 + .035 * i, .39 - .03 * i), (s * .06, .2, -.8), .15, .050, CO2, CO3, .0, (s, 0, .1)) for i in range(4)]; return rooster_feather(L, 9, 5)
c.ground("rooster.4", lambda: scene_(1)); c.ground("rooster.5", lambda: scene_(-1)); c.ground("rooster.6", lambda: rooster_feather([((0, .30, 0), (0, -1, 0), .62, .085, CO3, RED_, .06), ((0, .30, .02), (.35, -1, .1), .34, .05, CO1, CO2, .06), ((0, .30, .02), (-.35, -1, .1), .30, .05, CO1, CO2, .06)], 12, 6, e=(.22, .10, .03)))
# ---- lantern street
c.ground("rooster.7", lambda: material_(c.jolt("rooster.7"), 0)); c.ground("rooster.8", lambda: lantern())
c.ground("rooster.9", lambda: merge([pillar_(.10, .075, 4.4, lambda P, N: mix_(V3(*WOOD2), V3(.52, .32, .20), np.clip(fbm(P * A(1, 1, .2), 9.) * 1.6 - .3, 0, 1)), (0, 0, 0), 12), gold_coin([(0, 0), (.20, 0), (.20, .16), (.14, .24), (0, .24)], (.44, .40, .44), k=10, layer_=ROCKS), gold_coin([(0, 0), (.12, 0), (.14, .06), (.08, .12), (.12, .22), (.10, .30), (.03, .38), (0, .46)], GOLD2, (0, 0, 4.36), 14, GOLD, .5, shine=1), vbox((0, 0, 4.18), (.42, .035, .035), WOOD2, .01)])); c.ground("rooster.10", lambda: material_(c.jolt("rooster.10"), ROLES_))
def house(k):
    T1, T2 = ((.52, .42, .56), (.66, .44, .38)) if k == 0 else ((.72, .44, .34), (.84, .64, .44)); slashLine = lambda T: lambda P, N: mix_(V3(*T) * .72, V3(*T), np.clip(fbm(P, .9, k) * 1.5 - .15 + .1 * P[:, 2] / 6, 0, 1)); go = lambda P, N: mix_(V3(*WOOD2), V3(.50, .30, .20), np.clip(fbm(P * A(.5, .5, .3), 7.) * 1.8 - .4, 0, 1)); q = dict(c=go, v=.015); ng = ((.24, .20, .36), (.52, .40, .60)) if k == 0 else ((.30, .16, .20), (.66, .34, .32)); L = [1.1, .60, .20]
    M = [vbox((0, 0, 1.5), (2.55, 1.55, 1.5), slashLine(T1), .04, GROUND_, .5), vbox((0, .1, 4.6), (2.25, 1.35, 1.2), slashLine(T2), .04, GROUND_, .5), tile_roof(6.3, 4.8, 3.0, .95, *ng, bend2=.40, s=k, nw=30), tile_roof(5.9, 4.4, 5.75, 1.45, *ng, bend2=.55, s=k + 2, nw=28)]
    for x in (-2.5, 2.5): M.append(vbox((x, -1.55, 1.5), (.10, .10, 1.5), **q)); M.append(vbox((x * .89, -1.27, 4.6), (.08, .08, 1.2), **q))
    M += [vbox((0, -1.56, .14), (2.6, .12, .14), **q), vbox((0, -1.28, 3.78), (2.3, .45, .06), **q)] + [vbox((x, -1.66, 4.02), (.03, .03, .24), **q) for x in np.linspace(-2.2, 2.2, 12)] + [vbox((0, -1.66, 4.27), (2.3, .045, .04), **q)]
    for x in (-1.36, 1.36): M.append(window_((x, -1.27, 4.92), .56, .50, (1, .78, .42), L, WOOD2, 3))
    M.append(window_((-.9, -1.56, 1.18), 1.30, .95, (.98, .60, .30), [.46, .22, .06], WOOD2, 7)); c1, c2 = (CREAM, LACQUER2) if k else (CREAM, (.16, .46, .48))
    def flipAnim(u, w): X = -.6 + (w - .5) * 4.6; return np.stack([X, -1.6 - 1.3 * u, 2.62 - .5 * u - .05 * np.sin(u * pi) - .07 * np.abs(np.sin(w * pi * 9)) * ss(.8, 1., u)], 1)
    M.append(board_(flipAnim, 6, 72, lambda P, N, u, w: mix_(V3(*c1), V3(*c2), (np.floor(w * 9 + .001) % 2)) * (1 - .1 * u)[:, None], ROLES_, .5, .02)); M += [vbox((x, -2.86, 1.05), (.03, .03, 1.05), **q) for x in (-2.8, 1.6)]
    M.append(vbox((2.15, -1.75, 1.75), (.33, .05, 1.0), LACQUER2, .015, GO_, .1, shine=.6)); M.append(vbox((2.15, -1.80, 1.75), (.27, .02, .92), (.62, .10, .09), .006)); r = _r(k + 4)
    for i in range(3): z = 2.36 - i * .60; M += [vbox((2.15 + dx, -1.83, z + dz), (a, .012, b), GOLD2, .004, GOLD, .5, e=(.30, .20, .05)) for dx, dz, a, b in ((0, .15, .16, .028), (0, -.02, .13, .026), (0, -.18, .18, .028), (0, 0, .026, .19), (-.12, -.10, .024, .08))[: 3 + r.integers(3)]]
    for x in (-1.7, .9): M.append(lantern(p=(x, -2.72, 1.92), r=.20, h=.18, k=20, v=8, nose=8, tassel=False))
    M += [vbox((-1.9 + i * .52, -2.05, .28), (.22, .20, .24), [(.70, .46, .26), (.60, .36, .22), (.74, .54, .32)][i % 3], .02, GO_, .9) for i in range(4)]; return hidden(merge(M), 1.2, .5)
c.ground("rooster.11", lambda: house(0)); c.ground("rooster.12", lambda: house(1)); c.ground("rooster.13", lambda: mountain_(66, 18, (.24, .15, .32), (.48, .30, .44), 14, 4, 3, .5, k=220))
def clock_hip():
    g, X = clock((0, .06, 0), .33, .12, rx=pi / 2); M = list(g); Y = -.062
    M.append(mesh_grid([curved_tube([(sin(a) * .24, Y, cos(a) * .24), (sin(a) * .28, Y, cos(a) * .28)], .010, color2=(.16, .12, .18), k=.001) for a in np.arange(12) * tau / 12] + [curved_tube([(0, Y - .012, 0), (sin(a) * l, Y - .012, cos(a) * l)], [.015, .008], color2=m, k=.001) for a, l, m in ((1.9, .22, LACQUER2), (-.7, .15, (.16, .12, .18)))] + [blob((0, Y - .01, 0), (.028, .02, .028), **kv), curved_tube([(.10, Y, .22), (.03, Y, .13), (.12, Y, .06), (.05, Y, -.04)], .005, color2=(.5, .44, .40), k=.001)], .011, 700)); M.append(mesh_grid(thread2([blob((.20, .03, .36), (.105, .085, .080), k=.004, **kv), pipe([(.16, .03, .28), (.18, .03, .34)], [.02, .02], color2=WOOD2, k=.004), curved_tube([(.16, 0, -.28), (.24, 0, -.40)], [.030, .022], k=.004, **kv), blob((.25, 0, -.41), (.035, .035, .03), k=.004, **kv)]), .0165, 700)); return merge(M)
c.ground("rooster.14", clock_hip)
wood_ = lambda P, N: mix_(V3(*WOOD2), V3(.62, .40, .25), np.clip(fbm(P * A(.4, 1, 1), 6.) * 1.8 - .4, 0, 1))
def stripe(f, n, c1, c2, nu=8, nw=60, thread=.02): return board_(f, nu, nw, lambda P, N, u, w: mix_(V3(*c1), V3(*c2), np.floor(w * n + .001) % 2), ROLES_, .5, thread)
def collapse_():
    M = [vbox((0, 0, .82), (1.7, .55, .06), wood_, .02, GO_, .9), stripe(lambda u, w: np.stack([(w - .5) * 3.5, -.58 - .02 * np.sin(w * 60) * u, .84 - .72 * u], 1), 14, LACQUER2, (.92, .60, .30)), stripe(lambda u, w: np.stack([(w - .5) * 4.0, .9 - 1.9 * u, 2.74 - .42 * u - .09 * np.sin(u * pi) - .07 * np.abs(np.sin(w * pi * 8)) * ss(.8, 1, u)], 1), 8, CREAM, (.14, .44, .46), 10, 80)] + [pillar_(.05, .05, 2.65, wood_, (x, y, 0), 8) for x in (-1.6, 1.6) for y in (.45,)] + [lantern(p=(x, -.75, 1.95), r=.17, h=.15, k=18, v=8, nose=8, tassel=False) for x in (-1.2, 0, 1.2)]
    M.append(mesh_grid([blob((x, -.05 + .2 * (i % 2), .96), (.13, .13, .12), color2=[(.96, .40, .18), (.98, .72, .24), (.86, .20, .18), (.62, .74, .28)][i % 4], shine=.7, layer_=LEAF_, k=.004) for i, x in enumerate(np.linspace(-1.4, 1.4, 12))], .040, 900)); return merge(M)
c.ground("rooster.15", collapse_)
def venom():
    M = [vbox((0, 0, 1.3), (3.5, 1.8, 1.4), lambda P, N: mix_(V3(.42, .27, .26), V3(.68, .46, .36), np.clip(fbm(P, .8) * 1.5 - .2, 0, 1)), .04, GROUND_), tile_roof(8.8, 5.4, 2.6, 1.05, (.28, .18, .24), (.62, .38, .40), bend2=.6, nw=44), vbox((0, 0, 3.70), (4.2, .15, .12), (.66, .40, .30), .03, GROUND_)]; M += [window_((x, -1.80, 1.3), .65, .62, (1, .76, .42), [.95, .50, .16], WOOD2, 3) for x in (-2.2, 0, 2.2)]; return hidden(merge(M), 1., .5)
c.ground("rooster.16", venom)
def paper_sheet():
    def f(u, w): a = (w - .5) * 2; return np.stack([np.sin(a) * 4.2, 4.2 - np.cos(a) * 4.2, .55 + 3.6 * u], 1)
    b = board_(f, 14, 48, lambda P, N, u, w: mix_(V3(1, .66, .30), V3(1, .90, .64), 1 - np.abs(u - .5) * 1.8), PAPER); u = (b["v"][:, 2] - 2.35) / 1.9; k = np.clip(1 - u * u * .75 - b["v"][:, 0] ** 2 * .035, 0, 1); b["e"] = (V3(1., .62, .24) * k[:, None]).astype(F); M = [b] + [vbox((sin(a) * 4.24, 4.2 - cos(a) * 4.24, 2.35), (.06, .06, 2.05), wood_, .015) for a in np.linspace(-1, 1, 6)]
    M.append(mesh_grid([curved_tube([(sin(a) * 4.25, 4.2 - cos(a) * 4.25, z) for a in np.linspace(-1.05, 1.05, 11)], .12, color2=LACQUER2, shine=.7, layer_=GO_, k=.01) for z in (.5, 4.2)], .09, 1300)); return merge(M)
c.ground("rooster.17", paper_sheet)
def temple():
    M = [gold_coin([(0, 0), (.62, 0), (.62, .2), (.48, .32), (.42, 1.6), (.52, 1.9), (.66, 2.1), (.66, 2.24), (0, 2.24)], lambda P, N: mix_(V3(.44, .40, .42), V3(.70, .65, .62), np.clip(fbm(P, 2.) * 1.5 - .2, 0, 1)), k=20, layer_=ROCKS), vbox((0, 0, 2.34), (1.3, 1.3, .11), LACQUER2, .03, GO_, .5), vbox((0, 0, 3.1), (.9, .9, .72), (.66, .28, .19), .03, GO_, .1)] + [pillar_(.07, .07, 1.35, LACQUER2, (x, y, 2.42), 10, shine=.7) for x in (-1.1, 1.1) for y in (-1.1, 1.1)] + [window_((0, -.90, 3.02), .42, .46, (1, .82, .5), [1.1, .62, .2], WOOD2, 2)]
    def f(u, w): a = w * tau; k = np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))) ** .92; r = (.08 + 2.1 * u) / k; return np.stack([np.cos(a) * r, np.sin(a) * r, 5.15 - 1.42 * u ** .62 + .42 * u ** 5 * np.abs(np.sin(a * 2)) ** 3 + .025 * np.cos(a * 36)], 1)
    M += [board_(f, 14, 144, lambda P, N, u, w: mix_(V3(.20, .28, .32), V3(.40, .56, .54), np.clip(.5 + .5 * np.sin(u * 60), 0, 1)), SIT, .5, .07, .5), gold_coin([(0, 0), (.16, 0), (.20, .10), (.10, .20), (.16, .34), (.05, .50), (0, .72)], GOLD2, (0, 0, 5.05), 14, GOLD, .5, shine=1)]; return hidden(merge(M), .8, .5)
try: SIT
except NameError: SIT = GLAZE
c.ground("rooster.18", temple); c.ground("rooster.19", lambda: merge([pillar_(.02, .02, .5, WOOD2, (0, 0, -.5), 6), lantern(p=(0, 0, -.74), r=.27, h=.24, tassel=False, e=(1.2, .62, .2), c1=(1, .56, .24), c2=(1, .86, .54))]))
for i in range(20, 24): c.ground(f"rooster.{i}", lambda i=i: material_(c.jolt(f"rooster.{i}"), 0))
# ---- The Spinning Lantern
def lamp_frame():
    lacquer = lambda P, N: mix_(V3(.62, .09, .08), V3(.92, .20, .15), np.clip(.4 + .5 * N[:, 2] + (fbm(P, 5.) - .5) * .5, 0, 1)); M = []
    for z, r in ((1.06, 1.22), (-1.16, 1.14)): M.append(gold_coin([(0, 0), (r * .94, 0), (r, .05), (r, .12), (r * .96, .17), (0, .17)], lacquer, (0, 0, z), 48, GO_, .5, shine=.8)); M.append(mesh_grid([torus((0, 0, z + .085), r + .01, .042, k=.004, **{**kv, "glow2": (.12, .08, .02)})], .05, 900))
    for i in range(8): a = (i + .5) / 8 * tau; x, y = cos(a) * 1.10, sin(a) * 1.10; M += [pillar_(.045, .045, 2.2, lacquer, (x, y, -1.08), 10, shine=.8), gold_coin([(0, 0), (.06, 0), (.085, .08), (.085, .12), (.06, .20), (0, .20)], GOLD2, (x, y, -.10), 12, GOLD, .5, shine=1)] + [gold_coin([(0, 0), (.055, 0), (.07, .04), (.05, .10), (0, .10)], GOLD2, (x, y, zz), 10, GOLD, .5, shine=1) for zz in (-1.0, .93)]
    def f(u, w): a = w * tau; e = np.abs(np.cos(a * 4)) ** 10; r = .08 + (1.40 + .14 * e * u ** 3) * u; return np.stack([np.cos(a) * r, np.sin(a) * r, 1.88 - .72 * u ** .7 + .26 * u ** 5 * e], 1)
    def m(P, N, u, w): g = np.abs(np.cos(w * tau * 4)); q = mix_(V3(.60, .09, .08), V3(.94, .22, .15), np.clip(.35 + .5 * np.sin(u * 44) + .2 * g, 0, 1)); q = mix_(q, V3(*GOLD2), ss(.985, .995, g)); return mix_(q, V3(*GOLD2), ss(.93, .96, u))
    M.append(board_(f, 26, 160, m, ROLES_, .5, .035, .6, .7)); M.append(gold_coin([(0, 0), (.16, 0), (.20, .08), (.12, .16), (.15, .24), (.05, .34), (0, .40)], GOLD2, (0, 0, 1.82), 18, GOLD, .5, shine=1)); M.append(mesh_grid([torus((0, 0, 2.27), .115, .028, R=(pi / 2, 0, 0), k=.004, **kv)] + [curved_tube([(cos(a) * 1.42, sin(a) * 1.42, 1.30), (cos(a) * 1.58, sin(a) * 1.58, 1.42), (cos(a) * 1.60, sin(a) * 1.60, 1.60), (cos(a) * 1.50, sin(a) * 1.50, 1.58)], [.055, .045, .030, .012], k=.004, **kv) for a in np.arange(8) * tau / 8], .034, 2200)); M.append(gold_coin([(0, 0), (.10, 0), (.24, .08), (.24, .14), (.16, .22), (0, .22)], GOLD2, (0, 0, -1.38), 16, GOLD, .5, shine=1)); return merge(M)
c.ground("spinningLantern.0", lamp_frame)
def paper():
    def f(u, w): a = w * tau; r = 1.02 - .012 * np.abs(np.cos(a * 4)) ** 8; return np.stack([np.cos(a) * r, np.sin(a) * r, -1.02 + 2.06 * u], 1)
    def m(P, N, u, w):
        z = P[:, 2]; a = np.arctan2(P[:, 1], P[:, 0]); q = mix_(V3(1, .68, .32), V3(1, .93, .70), 1 - np.abs(z)); s = np.abs(((a * 8 / tau) % 1) - .5); d = ss(.030, .020, np.abs(np.abs(z) - .80 - .035 * np.cos(a * 32))); return mix_(q, V3(.86, .24, .14), d * .8)
    b = board_(f, 40, 200, m, PAPER, .5, 0, .2, .2); z = b["v"][:, 2]; k = (1.05 - .55 * z * z) * np.clip(b["c"].min(1) * 1.4 + .25, .3, 1); b["e"] = (V3(1., .60, .22) * k[:, None]).astype(F); return b
c.ground("spinningLantern.1", paper); c.ground("spinningLantern.2", lambda: material_(c.jolt("spinningLantern.2"), 0))
def black_eye():
    M = [mat9((s * .33, -1.02, .52), .185, .215, .10, (.86, .34, .12), 0, rotate_=s * .30, flipOver=1) for s in (1, -1)]; M.append(mesh_grid(thread2([curved_tube([(.14, -1.095, .82), (.33, -1.085, .90), (.54, -.97, .80)], [.014, .042, .010], color2=(.16, .08, .10), k=.004), eyelid_((.33, -1.02, .52), .19, .218, .30, R=.022, a0=.22, a1=2.92, thread=.11, s=1, color2=(.16, .08, .10))]) + thread2([blob((.56, -.88, .30), (.10, .05, .055), color2=(1, .44, .32), glow2=(.5, .16, .08), k=.004)]), .017, 1100)); return merge(M)
c.ground("spinningLantern.3", black_eye); c.ground("spinningLantern.4", lambda: merge([mesh_grid([blob((0, 0, 0), (.17, .045, .115), color2=(.40, .07, .07), k=.004), blob((0, -.03, -.055), (.10, .025, .05), color2=(.98, .42, .36), k=.01)], .018, 420)]))
def tassel(n): return lambda: merge([pillar_(.016, .016, .46, GOLD2, (0, 0, -.46), 6), mesh_grid([blob((0, 0, -.50), (.075, .075, .07), color2=LACQUER2, shine=.8, layer_=GLAZE, k=.004), torus((0, 0, -.575), .055, .018, k=.004, **kv)], .024, 260), gold_coin([(0, 0), (.115, 0), (.10, .10), (.075, .36), (.05, .46), (0, .48)], lambda P, N: mix_(V3(.98, .72, .28), V3(.92, .24, .14), np.clip((P[:, 2] + 1.08) * 2.6 + .25 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 12), 0, 1)), (0, 0, -1.08), 24, ROLES_, .5)])
fringe_ = tassel(0)
def fringe0(): return fringe_()
for i in range(5, 15): c.ground(f"spinningLantern.{i}", fringe0)
c.ground("spinningLantern.15", lambda: merge([gold_coin([(0, 0), (.175, 0), (.14, .16), (.09, .46), (.06, .60), (0, .62)], lambda P, N: mix_(V3(.98, .72, .28), V3(*LACQUER2), np.clip((P[:, 2] + .60) * 2.2 + .25 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 14), 0, 1)), (0, 0, -.60), 28, ROLES_, .5), mesh_grid([torus((0, 0, -.10), .10, .030, k=.004, **kv)], .03, 260)]))
# ---- The Fish Spirit posing as a rooster
scalec = lambda P, N: mix_(mix_(V3(.20, .44, .66), V3(.42, .72, .84), np.clip(.4 + .5 * N[:, 2] + (fbm(P, 5.) - .5) * .6, 0, 1)), V3(.97, .95, .88), ss(-.05, -.32, P[:, 1] + .02 * np.sin(P[:, 2] * 40)))
def nt():
    d = dict(color2=scalec, layer_=SCALES, tso=.28, shine=.9, outline=.8); L = [blob((0, 0, .70), (.575, .555, .56), k=.02, **d), blob((0, -.03, 1.20), (.485, .475, .48), k=.14, **d), blob((0, -.10, 1.72), (.415, .420, .46), k=.12, **d), blob((0, -.44, 1.50), (.26, .10, .20), k=.06, **{**d, "color2": lambda P, N: np.tile(V3(.99, .66, .60), (len(P), 1)), "layer_": FLESH}), blob((0, -.55, 1.50), (.155, .10, .105), k=.03, cyl=True)] + thread2([curved_tube([(.375 + .03 * i, -.10 + .085 * i, 1.36), (.425 + .015 * i, -.06 + .085 * i, 1.48), (.40 + .015 * i, -.07 + .085 * i, 1.62)], [.004, .017, .004], cyl=True, k=.014) for i in range(3)] + [blob((.27, -.36, 1.62), (.075, .035, .045), k=.03, **{**d, "color2": (1, .62, .58)})]); M = [assemble(L, .034, 6200, tumble=1, lmin=.012)]
    M += [mat9((s * .335, -.335, 1.79), .150, .165, .09, (.20, .52, .74), 0, rotate_=s * .62, flipOver=1) for s in (1, -1)]; M.append(mesh_grid(thread2([pipe([(.22, -.02, .30), (.22, -.02, .02)], [.075, .058], color2=LEG, shine=.7, layer_=GLAZE, k=.02)] + [curved_tube([(.22, -.04, .04), (.22 + .10 * (i - 1), -.22, .035), (.22 + .14 * (i - 1), -.34, .0)], [.055, .042, .012], color2=LEG, shine=.7, layer_=GLAZE, k=.02) for i in range(3)] + [curved_tube([(.22, 0, .04), (.22, .14, .02)], [.045, .014], color2=LEG, shine=.7, layer_=GLAZE, k=.02)]), .021, 2600)); return hidden(merge(M), .6, .5)
c.ground("fishDemon.0", nt); c.ground("fishDemon.1", lambda: mesh_grid([blob((0, 0, 0), (.165, .055, .105), color2=(.42, .08, .12), k=.004), blob((0, -.035, -.045), (.10, .025, .045), color2=(.98, .46, .46), k=.01)], .017, 460))
def robe_rooster():
    L = []; q_ = [.455, .525, .580, .610, .610, .560]
    for r in range(6):
        n = 20 - r; z = 1.46 - r * .20
        for i in range(n):
            a = (i + r * .5) / n * tau
            if cos(a) > .86 and 0 < r < 5: continue
            L.append(((sin(a) * q_[r], -cos(a) * q_[r] * .95 - .02, z), (sin(a) * .55, -cos(a) * .55, -1), .38, .100, (.84, .87, .96), WHITE_C, .05))
    for i in range(9): w = (i - 4) / 4; L.append(((w * .16, .44, .62), (w * .8, .8, .85), .74 - .12 * abs(w), .10, (.80, .86, .96), WHITE_C, -.34))
    M = [rooster_feather(L, 8, 5, e=(.03, .03, .04)), rooster_comb([((0, y, 2.10 + h * .34), (.062, .10, h * .62)) for y, h in ((-.40, .20), (-.26, .30), (-.10, .34), (.05, .26))] + [((0, -.17, 2.12), (.09, .26, .07))], .022, 1200)]; M.append(mesh_grid([curved_tube([(-.37, -.10, 1.62), (-.39, -.14, 1.92), (-.21, -.16, 2.15), (.21, -.16, 2.15), (.39, -.14, 1.92), (.37, -.10, 1.62)], .018, color2=(.22, .16, .20), k=.004), curved_tube([(.05, -.50, 1.70), (.045, -.66, 1.68), (.02, -.88, 1.56)], [.125, .095, .012], color2=lambda P, N: mix_(V3(*INTRO2), V3(.94, .50, .14), ss(-.6, -.9, P[:, 1])), shine=.95, layer_=GLAZE, k=.004), blob((.066, -.605, 1.235), (.068, .055, .150), color2=RED_, shine=.8, layer_=FLESH, k=.02), blob((-.066, -.605, 1.235), (.068, .055, .150), color2=RED_, shine=.8, layer_=FLESH, k=.02)], .0195, 1300)); return hidden(merge(M), .4, .4)
c.ground("fishDemon.2", robe_rooster)
def wave_arm(s):
    def f(u, w): a = (w - .5) * 2; return np.stack([s * .64 * u * (1 - .10 * np.abs(np.sin(a * 7)) * u), .02 + .03 * np.sin(a * 11) * u, -.10 * u + a * .23 * np.sin(pi * (.2 + .62 * u))], 1)
    return board_(f, 12, 30, lambda P, N, u, w: mix_(mix_(V3(.18, .42, .62), V3(.64, .90, .95), u), V3(.14, .32, .50), ss(.75, 1., np.cos(w * tau * 5)) * .6), SCALES, .3, .035, .85, .9)
c.ground("fishDemon.3", lambda: wave_arm(1)); c.ground("fishDemon.5", lambda: wave_arm(-1))
def arm_fur(s): return rooster_feather([((s * (.10 + .085 * i), -.03, .07), (s * (.25 + .09 * i), 0, -1), .50 + .045 * i, .088, (.82, .87, .97), WHITE_C, .04, (0, -1, 0)) for i in range(7)] + [((s * (.10 + .10 * i), -.055, .09), (s * (.25 + .09 * i), 0, -1), .27, .085, WHITE_C, WHITE_C, .04, (0, -1, 0)) for i in range(6)], 9, 5, e=(.03, .03, .04))
c.ground("fishDemon.4", lambda: arm_fur(1)); c.ground("fishDemon.6", lambda: arm_fur(-1))
def tail_segment(r, r1, scales=False):
    d = dict(color2=scalec, layer_=SCALES, tso=.28, shine=.9, outline=.8); L = [mesh_grid([pipe([(0, 0, 0), (0, .34, 0)], [r, r1], k=.01, **d)], .026, 900)]
    if scales:
        def f(u, w): a = (w - .5) * 2.3; l = (.18 + .56 * u) * (1 - .26 * np.cos(a * 2.6)); return np.stack([np.sin(a) * l * u ** .55, .24 + np.cos(a) * l * u, .035 * np.sin(w * 44) * u], 1)
        L.append(board_(f, 14, 60, lambda P, N, u, w: mix_(mix_(V3(.18, .42, .62), V3(.70, .93, .97), u), V3(.14, .32, .50), ss(.7, 1., np.cos(w * 44 * 1.)) * .5), SCALES, .3, .03, .85, .9))
    return merge(L)
for i, (r, r1) in enumerate(((.26, .19), (.19, .12), (.12, .08))): c.ground(f"fishDemon.{7 + i}", lambda r=r, r1=r1, i=i: tail_segment(r, r1, i == 2))
# ---- Old Clock
period = lambda P, N: mix_(V3(.34, .18, .11), V3(.72, .43, .25), np.clip(fbm(P * A(3, 3, .5), 4.) * 1.9 - .45, 0, 1)); qd = dict(c=period, v=.014, shine=.7)
def clock_body():
    M = [vbox((0, 0, .32), (.37, .23, .46), **qd), vbox((0, 0, .795), (.43, .28, .045), **qd), vbox((0, 0, .855), (.38, .25, .025), **qd), vbox((0, 0, -.115), (.42, .27, .055), **qd), vbox((0, 0, -.18), (.36, .23, .03), **qd), vbox((0, -.232, .32), (.245, .012, .345), GOLD2, .006, GOLD, .5, shine=1), vbox((0, -.240, .32), (.225, .010, .325), lambda P, N: mix_(V3(.16, .10, .20), V3(.30, .18, .30), ss(-.1, .7, P[:, 2])), .004, GLAZE, .2, shine=1, e=(.03, .015, .03))]
    for s in (1, -1): M += [gold_coin([(0, 0), (.055, 0), (.055, .05), (.036, .08), (.036, .78), (.055, .82), (.055, .87), (0, .87)], GOLD2, (s * .32, -.225, -.09), 14, GOLD, .5, shine=1), gold_coin([(0, 0), (.17, 0), (.19, .03), (.19, .09), (.15, .12), (.06, .15), (0, .15)], GOLD2, (s * .37, -.02, .72), 24, GOLD, .5, R=(0, s * pi / 2, 0), shine=1), vbox((s * .30, -.02, -.24), (.07, .09, .05), GOLD2, .02, GOLD, .5, shine=1)]
    def f(u, w): a = (w - .5) * pi; return np.stack([np.sin(a) * .40 * (1 - u * .1), -.265 - .03 * u, .87 + np.cos(a) * (.13 - .06 * u)], 1)
    M.append(board_(f, 6, 40, GOLD2, GOLD, .5, .03, 1.)); M.append(mesh_grid([curved_tube([(0, -.30, .93), (s * .10, -.31, .98), (s * .20, -.30, .93), (s * .13, -.31, .90)], [.03, .026, .018, .008], k=.004, **kv) for s in (1, -1)] + [curved_tube([(x, -.245, .64), (x, -.245, .30)], .006, k=.001, **kv) for x in (-.13, .13)] + [pipe([(x, -.245, .30), (x, -.245, z)], [.028, .028], k=.001, **kv) for x, z in ((-.13, .14), (.13, .20))], .0125, 1300)); return hidden(merge(M), .4, .5)
c.ground("clock.0", clock_body)
def clock_head():
    P0 = A(0, .13, .40); R = (pi / 2, 0, 0); Y = -.165; mc = (.18, .12, .16)
    M = [gold_coin([(0, 0), (.36, 0), (.42, .05), (.44, .12), (.44, .22), (.47, .25), (.47, .30), (.42, .32), (.40, .29), (.395, .285)], lambda P, N: mix_(V3(.90, .58, .22), V3(*GOLD2), ss(.0, -.1, P[:, 1])), P0, 48, GOLD, .5, R=R, charging=False, shine=1), gold_coin([(0, .283), (.40, .283)], (1, .95, .82), P0, 48, PAPER, .5, R=R, charging=False, e=(.34, .30, .20))]
    M.append(mesh_grid([curved_tube([(sin(a) * (.35 - .045 * (i % 3 == 0)), Y, .40 + cos(a) * (.35 - .045 * (i % 3 == 0))), (sin(a) * .365, Y, .40 + cos(a) * .365)], .014 if i % 3 == 0 else .008, color2=(.10, .58, .48) if i == 3 else mc, k=.001) for i, a in enumerate(np.arange(12) * tau / 12)] + [curved_tube([(-.14, Y, .215), (-.06, Y - .012, .205), (0, Y - .008, .225), (.06, Y - .012, .205), (.14, Y, .215)], [.006, .026, .012, .026, .006], color2=mc, k=.006)], .0095, 1400)); M += [mat9((s * .145, Y + .02, .50), .066, .080, .045, (.36, .22, .14), 0, rotate_=s * .12, flipOver=1, n=16) for s in (1, -1)]; M.append(mesh_grid(thread2([curved_tube([(.07, Y - .01, .605), (.15, Y - .015, .635), (.23, Y - .005, .60)], [.008, .018, .005], color2=mc, k=.002)]), .009, 260))
    M.append(mesh_grid(thread2([blob((.24, .02, .86), (.175, .175, .125), k=.004, **kv), blob((.24, .02, .775), (.20, .20, .045), k=.02, cyl=True), pipe([(.17, .02, .72), (.20, .02, .80)], [.028, .024], color2=WOOD2, k=.004)]) + [pipe([(0, .02, .80), (0, .02, 1.0)], [.020, .018], k=.004, **kv), blob((0, .02, 1.02), (.09, .035, .035), color2=(.78, .80, .86), shine=1, layer_=GOLD, k=.004), torus((0, .02, 1.09), .05, .014, R=(pi / 2, 0, 0), k=.004, **kv)], .0175, 1500)); return hidden(merge(M), .4, .45)
c.ground("clock.1", clock_head)
def leg_box():
    g, X = clock((0, -.150, -.22), .092, .028, rx=pi / 2); M = [vbox((0, 0, -.22), (.135, .152, .152), **qd), vbox((0, 0, -.055), (.145, .162, .022), GOLD2, .006, GOLD, .5, shine=1), vbox((0, 0, -.375), (.145, .162, .022), GOLD2, .006, GOLD, .5, shine=1)] + g; M.append(mesh_grid([curved_tube([(0, -.182, -.22), (sin(a) * l, -.182, -.22 + cos(a) * l)], .0065, color2=(.18, .12, .16), k=.001) for a, l in ((0, .06), (1.7, .042))], .007, 80)); M.append(mesh_grid([blob((0, -.07, -.44), (.12, .17, .055), color2=(.26, .15, .12), shine=.9, layer_=GLAZE, k=.01)], .02, 420)); return merge(M)
def leg_box0(): return leg_box()
c.ground("clock.5", leg_box0); c.ground("clock.9", leg_box0)
def spring_coil(): return merge([pillar_(.055, .055, .46, (.70, .48, .24), (0, 0, -.40), 12, layer_=GOLD, shine=1)] + [gold_coin([(.05, 0), (.125, .015), (.14, .045), (.125, .075), (.05, .09)], GOLD2, (0, 0, -.42 + i * .105), 20, GOLD, .5, charging=False, shine=1) for i in range(4)])
def clock_thigh(): return merge([gold_coin([(0, 0), (.12, 0), (.135, .05), (.115, .14), (.115, .36), (.135, .46), (0, .50)], period, (0, 0, -.44), 20, GO_, .1, shine=.7), mesh_grid([torus((0, 0, z), .125, .020, k=.002, **kv) for z in (-.08, -.36)], .026, 500)])
def clock_arm(): return merge([gold_coin([(0, 0), (.09, 0), (.11, .05), (.09, .12), (.09, .26), (.11, .34), (0, .42)], period, (0, 0, -.36), 18, GO_, .1, shine=.7), mesh_grid([torus((0, 0, z), .10, .018, k=.002, **kv) for z in (-.04, -.30)], .025, 420)])
c.ground("clock.2", clock_arm); c.ground("clock.6", clock_arm); c.ground("clock.4", clock_thigh); c.ground("clock.8", clock_thigh)
def clock_shin(gold2):
    M = [hand(1, GOLD2, .9, GOLD), gold_coin([(0, 0), (.075, 0), (.10, .06), (.10, .20), (.13, .30), (.13, .36), (0, .40)], GOLD2, (0, 0, -.34), 20, GOLD, .5, shine=1)]
    if gold2:
        def f(u, w): r = .15 * np.where(u < .2, .35 + u * 3.2, (1 - u) * 1.22) ; a = (w - .5) * 2; return np.stack([a * r, -.20 - 1.57 * u, -.36 + .030 * (1 - np.abs(a))], 1)
        M += [board_(f, 30, 8, lambda P, N, u, w: mix_(V3(.22, .22, .34), V3(.62, .66, .80), ss(.25, .02, np.abs(w - .5)) * .8 + ss(.40, .49, np.abs(w - .5)) * .6), GOLD, .8, .045, 1., .8, (.03, .03, .05)), pillar_(.03, .03, .38, WOOD2, (0, .06, -.36), 10, R=(pi / 2, 0, 0)), mesh_grid([torus((0, -.62, -.36), .105, .026, k=.004, **kv), blob((0, -.21, -.36), (.075, .035, .035), k=.004, **kv)], .017, 420)]
    return merge(M)
c.ground("clock.3", lambda: clock_shin(1)); c.ground("clock.7", lambda: clock_shin(0))
c.ground("clockX.0", lambda: merge([pillar_(.012, .012, .30, GOLD2, (0, 0, -.30), 8, layer_=GOLD, shine=1), gold_coin([(0, 0), (.088, 0), (.100, .012), (.088, .026), (.05, .034), (0, .036)], GOLD2, (0, .015, -.38), 28, GOLD, .8, R=(pi / 2, 0, 0), shine=1, e=(.25, .16, .04))]))
def needle_(l, r, m, e=(0, 0, 0)):
    def f(u, w): a = (w - .5) * 2; q = r * np.interp(u, [0, .12, .35, .55, .70, .82, 1], [.7, .5, .45, .5, 1.6, .8, .05]); return np.stack([a * q, np.zeros_like(u), -.04 + (l + .04) * u], 1)
    return board_(f, 22, 4, m, GOLD, .5, .014, .9, .5, e)
c.ground("clockX.1", lambda: needle_(.20, .022, (.18, .12, .18))); c.ground("clockX.2", lambda: merge([needle_(.29, .017, LACQUER2, (.2, .02, .01)), mesh_grid([blob((0, 0, 0), (.035, .02, .035), k=.002, **kv)], .010, 160)]))
# ---- Uncle Lamp and odds and ends
og = lambda tintColor, g, i, m: (FLESH, .5) if (abs(tintColor[0] - .84) < .03 and abs(tintColor[1] - .62) < .04) else (LONG_, .5) if tintColor.min() > .82 else None
c.person("lanternman", stone2=(.94, .72, .56), head2=dict(speed_=(.92, .91, .89), style_="bald", faded=.35, price=True, eye2=(.26, .18, .14), whisker=(.95, .94, .92)), leg=("fight2",), lightLamps=.95, add_layer=og)
c.automatic("lanternman", color_layer((ROLES_, .5), addFoe=og), faces_=900, mn=70); c.automatic("rooster", color_layer((GO_, .5)), faces_=1500, mn=70)
c.rush()
