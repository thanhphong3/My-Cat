import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Bell("tiger")
ORANGE, ORANGE2, IVORY, STRIPE, LACQUER2, GOLD2 = (1., .66, .22), (.86, .42, .12), (1, .96, .88), (.12, .08, .10), (.84, .14, .11), (.98, .76, .32)
base_2 = blotch_(ORANGE2, ORANGE, 5.); th = dict(shine=.5, outline=1, layer_=LONG_)
def stripe(P, N, u, dragon_=.42, s=0, bend3=.8, canopy=3.2):
    """stripes: u is the coordinate across the stripe; stripes taper at both ends and wave"""
    w = np.sin(u + bend3 * (many(P, canopy, s) - .5) * 4); m = dragon_ + .5 * (many(P, canopy * 1.7, s + 4) - .5); return ss(m - .13, m + .13, w)
def head2():
    def color2(P, N):
        x, y, z = P.T; ax = np.abs(x); q = base_2(P, N); tr_ = np.maximum(ss(.03, -.03, z - .125 + .5 * np.maximum(0, .24 - ax)) * ss(.25, -.05, y), ss(.02, -.02, kc(P, (0, -.40, .045), (1.15, 1., .8)) - .165)); q = mix_(q, V3(*IVORY), tr_); q = mix_(q, V3(*IVORY), ss(.014, -.014, np.abs(kc(np.stack([ax, y, z], 1), (.185, -.33, .395), (1.35, 1., .62)) - .0) - .062))
        v = ss(.02, .10, z - .36) * stripe(P, N, ax * 46 + 1.6, .30, 1, .25) * ss(.13, .06, ax - .10) * ss(.25, .1, y)      # "king" mark on the forehead
        v = np.maximum(v, ss(.27, .33, ax) * stripe(P, N, z * 34 + ax * 8 + 1.2, .30, 2, .5) * ss(.28, .18, y) * ss(.0, .06, z)); v = np.maximum(v, ss(-.02, .10, y) * stripe(P, N, y * 26 + ax * 4, .25, 3, .7) * ss(.08, .16, z)); v = np.maximum(v, ss(.012, .0, np.abs(x) - .016 - .03 * ss(.40, .52, z)) * ss(.36, .42, z) * ss(.2, .0, y)); q = mix_(q, V3(*STRIPE), np.clip(v, 0, 1)); return mix_(q, V3(1, .62, .52), (np.exp(-kc(np.stack([ax, y, z], 1), (.29, -.27, .115), .07) ** 2)) * .55)
    d = dict(color2=color2, **th); L = [blob((0, .03, .245), (.440, .390, .360), k=.02, **d), blob((0, -.30, .100), (.17, .14, .12), k=.08, **d), blob((0, -.33, -.055), (.105, .095, .060), k=.04, **d)] + thread2([blob((.088, -.375, .060), (.105, .090, .080), k=.03, **d), blob((.26, -.09, .12), (.18, .22, .17), k=.08, **d), blob((.17, -.29, .405), (.11, .055, .040), k=.06, **d)] + [tum(a, b, r, k=.045, **d) for a, b, r in (((.33, -.08, .16), (.58, .01, .08), .095), ((.31, -.10, .08), (.52, .0, -.06), .090), ((.25, -.12, .01), (.38, -.04, -.17), .080), ((.36, -.04, .24), (.56, .04, .21), .070))] + [curved_tube([(.0, -.462, .070), (.0, -.462, .045), (.045, -.455, .012), (.10, -.425, .020), (.135, -.38, .045)], .0075, cyl=True, k=.012)])
    M = [assemble(L, .0140, 9000, tumble=3, lmin=.0045, maximum_=24000), mesh_grid([blob((0, -.455, .108), (.052, .034, .032), color2=(.96, .50, .48), shine=1, k=.01), blob((0, -.458, .086), (.022, .024, .022), color2=(.96, .50, .48), shine=1, k=.015)], .007, 340)]
    for s in (1, -1):
        M.append(mesh_grid([pipe([(s * .062, -.440, .008), (s * .064, -.450, -.040), (s * .064, -.445, -.062)], [.017, .012, .002], color2=(1, 1, .96), shine=1, layer_=GLAZE, k=.003)], .006, 110))
        for i in range(3): M.append(mesh_grid([curved_tube([(s * .135, -.435, .060 - .026 * i), (s * .32, -.50, .085 - .055 * i), (s * .50, -.46, .070 - .085 * i)], [.0058, .0045, .0012], color2=(1, 1, 1), k=.003)], .0065, 90)); M.append(mesh_grid([blob((s * (.09 + .03 * i), -.462 + .012 * i, .062 + .012 * (i % 2)), (.008, .006, .008), color2=STRIPE, k=.002)], .005, 40))
    return hidden(merge(M), .3, .6)
c.ground("tiger.0", head2); E = small_eye((.98, .72, .16), 0, .118, .142); c.ground("tiger.1", lambda: E(1)); c.ground("tiger.2", lambda: E(-1))
def ear2(s):
    d = dict(shine=.5, outline=1, layer_=LONG_); m = lambda P, N: mix_(mix_(V3(*ORANGE), V3(*STRIPE), ss(.0, .06, P[:, 2] - .07) * ss(.3, -.1, -N[:, 1])), V3(*IVORY), ss(.05, .03, kc(P, (s * .02, .06, .06), (1, 2, 1))) * ss(.0, .3, N[:, 1])); L = [blob((s * .02, .0, .03), (.150, .062, .155), color2=m, k=.02, **d), blob((s * .02, -.060, .025), (.105, .050, .110), k=.022, cyl=True)]; M = [assemble(L, .0085, 1500, tumble=2, lmin=.004), mesh_grid([blob((s * .02, -.012, .025), (.108, .016, .112), color2=(1, .76, .70), layer_=LONG_, k=.004)], .0085, 400), mesh_grid([tum((s * (.02 + a), -.03, -.07), (s * (.02 + a * 1.4), -.055, .075 - abs(a)), .030, color2=IVORY, k=.01, **d) for a in (-.055, -.015, .025, .065)], .0075, 500)]; return merge(M)
c.ground("tiger.3", lambda: ear2(-1)); c.ground("tiger.4", lambda: ear2(1))
def body_color(P, N):
    x, y, z = P.T; ax = np.abs(x); q = base_2(P, N); b = ss(-.05, -.16, y) * ss(.17, .07, ax) * ss(.70, .60, z); q = mix_(q, V3(*IVORY), b); return mix_(q, V3(*STRIPE), stripe(P, N, z * 40 + ax * 9 - y * 5, .36, 5, .5, 4.) * (1 - b) * ss(.02, .09, ax + ss(.05, .2, y)))
def body2():
    B = Body(); B.body2([((0, .10, .225), (.265, .255, .238)), ((0, .05, .40), (.215, .210, .20)), ((0, -.01, .53), (.200, .190, .172))], body_color, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.165, .145], color2=body_color, bones_="torso", k=.10, **th))
    def ch(f, a):
        def m(P, N): t = f(P); q = mix_(base_2(P, N), V3(*STRIPE), stripe(P, N, t * 44, .34, 6, .5, 4.) * ss(a, a - .05, t)); return mix_(q, V3(*IVORY), ss(a - .02, a + .02, t))
        return m
    B.leg([.090, .082, .070, .068, .062], [.122, .104, .080, .068, .062], ch(B.zt, .40), ch(B.centerZ, .42), role_=1.06, thigh=1.05, **th); B.table(.092, IVORY, .0, 4, (.20, .16, .17), **th)
    for i, (x, z, l) in enumerate(((0, .60, .18), (.07, .61, .15), (.13, .62, .12))): B.P.append(tum((x, -.15, z), (x * 1.4, -.25, z - l), .058, color2=IVORY, bones_="torso", k=.022, **th))
    return B.rush(tau=.10, tumble=3, maximum_=26000)
if c.drought("tiger.skin"): c.stone2(body2())
if c.drought("tiger.tail2"): c.tail2(tail_tube(lambda u: .062 + .016 * np.sin(pi * np.clip(u * 1.1, 0, 1)) - .012 * u - .062 * ss(.965, 1.0, u), lambda P, N, u, w: mix_(mix_(V3(*ORANGE2), V3(*ORANGE), np.clip(.5 + .5 * N[:, 0], 0, 1)), V3(*STRIPE), np.maximum(ss(.15, .35, np.sin(u * 62 + .4 * np.sin(w * tau))) * ss(.06, .1, u), ss(.88, .90, u))), k=18, n=110))
def tiger_cub(vertMap, vn):
    a, v = np.array(vertMap, F), np.array(vn, F); sg = a.mean() < .25
    def m(P, N): x, y, z = P.T; q = mix_(a * .78, a * 1.04, np.clip(.5 + .5 * N[:, 2], 0, 1)); bg = np.maximum(ss(.45, .36, z), ss(-.86, -.96, y) * ss(.80, .74, z)); q = mix_(q, V3(*IVORY), bg); return mix_(q, v, stripe(P, N, y * 24 + np.abs(x) * 5, .35, 4, .5, 3.) * (1 - bg))
    d = dict(color2=m, **th); L = [pipe([(0, .50, .60), (0, .10, .60), (0, -.28, .66), (0, -.50, .72)], [.20, .235, .245, .19], k=.08, **d), blob((0, -.72, .84), (.225, .205, .195), k=.05, **d), blob((0, -.90, .775), (.115, .080, .070), k=.04, **d), curved_tube([(0, .64, .64), (0, .92, .70), (0, 1.16, .92), (0, 1.14, 1.12)], [.05, .042, .040, .03], k=.03, **d)]; Q = [blob((.16, -.68, 1.02), (.068, .035, .068), k=.02, **d), blob((.095, -.905, .885), (.036, .024, .044), color2=(1, .9, .4), glow2=(.5, .34, .06), k=.004), blob((.098, -.928, .887), (.012, .010, .032), color2=(.03, .02, .03), k=.002)]
    for y, k in ((-.40, -1), (.50, 1)): Q += [curved_tube([(.15, y, .54), (.165, y + k * .10, .32), (.16, y + k * .02, .10)], [.105, .080, .058], k=.05, **d), blob((.16, y + k * .02 - .04, .055), (.072, .105, .052), color2=IVORY, k=.03, **th)]
    return assemble(L + [blob((0, -.978, .80), (.030, .018, .020), color2=(.90, .45, .42), k=.004)] + thread2(Q), .0195, 3000, tumble=1, lmin=.014, maximum_=5200)
for i in range(5):
    q = c.jolt(f"tiger.{6 + i}"); CL_ = np.array(q["C"], F).reshape(-1, 3); P = np.array(q["P"], F).reshape(-1, 3); w = CL_[(np.abs(P[:, 0]) < .1) & (P[:, 1] > .7)]; u = np.unique(np.round(w, 2), axis=0); u = u[np.argsort(u.sum(1))]; a, b = (u[-1], u[0]) if len(u) > 1 else (V3(*ORANGE), V3(*STRIPE))
    if i == 4 or a.max() < .25: pass
    c.ground(f"tiger.{6 + i}", lambda a=a, b=b: tiger_cub(a, b))
c.ground("tiger.5", lambda: mesh_grid(thread2([tum((.25 + .02 * i, .02 + .10 * i, .62 - .03 * i), (.37 + .02 * i, -.02 + .11 * i, .46), .055, color2=IVORY, k=.02, **th) for i in range(3)]), .0115, 900))
# scene: mountain temple
c.ground("tiger.11", lambda: material_(c.jolt("tiger.11"), N_GROUND, .5)); c.ground("tiger.14", lambda: pine_tree(6.2, (.12, .28, .26), (.36, .58, .42), ledger=760)); c.ground("tiger.15", lambda: merge([rock_((1.0, .8, .75), (.32, .30, .37), (.60, .57, .62), 3, 520, .5), dual2(rock_((.55, .5, .5), (.32, .30, .37), (.56, .53, .60), 5, 260, .5), (.7, .3, -.1))]))
c.ground("tiger.13", lambda: thatched_hut(3.2, 2.4, 1.5, (.52, .42, .34), (.32, .21, .15), ((.26, .22, .20), (.52, .44, .34)), True, 4))
for k, R, h, rg, kw in (("tiger.17", 62, 27, .85, {}), ("tiger.18", 48, 9, .35, dict(autoPlay=-.95 * pi + .5, lamp=pi / 2 - .32)), ("tiger.19", 48, 9, .35, dict(autoPlay=pi / 2 + .32, lamp=pi + .1))): c.ground(k, lambda R=R, h=h, rg=rg, kw=kw, k=k: mountain_(R, h, (.14, .20, .28) if R > 50 else (.12, .20, .20), (.42, .40, .54) if R > 50 else (.28, .38, .34), 22 if R > 50 else 10, 2.6 if R > 50 else 3.4, 4, rg, k=260 if R > 50 else 120, **kw))
def temple_gate():
    r = _r(4); L = []; X = lambda i: .5 * sin(i * .3); DT = lambda P, N: mix_(V3(.36, .34, .42), V3(.64, .60, .64), np.clip(fbm(P, .9, 2) * 1.5 - .3 + .2 * N[:, 2], 0, 1))
    for i in range(34):
        y, z = 24.5 + i * 1.35, i * .46; L.append(vbox((X(i), y, z), (4.1 - .03 * i, .85, .31), DT, .05, ROCKS, .7))
        for s in (1, -1): L.append(vbox((X(i) + s * (4.35 - .03 * i), y, z + .16), (.30, .69, .42), DT, .06, ROCKS, .8))
        if i % 6 == 2:
            for s in (1, -1): p = (s * 4.7 + X(i), y, z); L += [gold_coin([(0, 0), (.42, 0), (.42, .18), (.22, .30), (.17, .75), (.20, 1.30), (.44, 1.42), (.44, 1.50), (0, 1.50)], DT, p, 8, ROCKS, .5), vbox((p[0], y, z + 1.76), (.26, .26, .26), (1, .80, .50), .03, PAPER, .5, e=(.92, .52, .18)), gold_coin([(.0, 2.02), (.66, 2.00), (.62, 2.08), (.34, 2.30), (.12, 2.42), (.10, 2.56), (0, 2.62)], DT, p, 8, ROCKS, .6)] + [vbox((p[0] + a * .27, y + b * .27, z + 1.76), (.05, .05, .27), DT, .01, ROCKS, .4) for a in (1, -1) for b in (1, -1)]
    Z, Y = 15.6, 71.5; IVORY2 = lambda P, N: mix_(V3(.70, .56, .44), V3(.96, .86, .70), np.clip(fbm(P, .7, 5) * 1.3 - .1, 0, 1)); go = (.48, .10, .08); M = lambda w, z, d, x=0.: dual2(tile_roof(w, d * 2, 0, 1.7, (.12, .22, .30), (.34, .50, .56), .9, row=.42, heat=(.20, .32, .40)), (x, Y, z))
    for s in (1, -1):
        L += [vbox((s * 4.2, Y, Z + 5.2), (.95, 1.1, 5.2), IVORY2, .10, GROUND_), vbox((s * 9.6, Y, Z + 3.7), (.8, 1.0, 3.7), IVORY2, .1, GROUND_), vbox((s * 7, Y, Z + 6.3), (2.1, .9, 1.1), IVORY2, .08, GROUND_)]
        for x, h in ((4.2, 5.6), (9.6, 3.8)): L += [vbox((s * x, Y - 1.12, Z + (3.9 if x < 5 else 3)), (.42, .07, h / 2), LACQUER2, .03, GO_), vbox((s * x, Y, Z + .4), (1.2, 1.35, .42), DT, .1, ROCKS), vbox((s * x, Y, Z + (10.2 if x < 5 else 7.1)), (1.12, 1.25, .16), go, .04, GO_)]
        L.append(M(7.4, Z + 7.4, 2.4, s * 8.4))
    L += [vbox((0, Y, Z + 9.1), (3.4, 1.0, 1.3), IVORY2, .08, GROUND_), vbox((0, Y, Z + 13.4), (4.4, .95, 1.5), IVORY2, .08, GROUND_), M(13.4, Z + 10.4, 2.7), M(11.6, Z + 14.9, 2.5), vbox((0, Y - 1.0, Z + 9.1), (2.6, .15, .85), (.14, .18, .40), .05, GO_), vbox((0, Y - 1.2, Z + 9.1), (2.25, .05, .5), GOLD2, .03, GOLD, e=(.5, .34, .08))]
    for x in (-2.6, 0, 2.6): L += [gold_coin([(0, 0), (.75, 0), (.75, .12), (.62, .16), (0, .16)], LACQUER2, (x, Y - .92, Z + 13.4), 20, GO_, R=(pi / 2, 0, 0)), gold_coin([(.70, .10), (.80, .10), (.80, .2), (.70, .2)], GOLD2, (x, Y - .92, Z + 13.4), 24, GOLD, .8, R=(pi / 2, 0, 0), shine=1)]
    return merge(L)
c.ground("tiger.12", temple_gate)
def shrine():
    q = c.jolt("tiger.16"); L = [vbox((0, 0, .25), (1.6, .9, .25), (.52, .49, .54), .05, ROCKS, .5), vbox((0, .7, 1.4), (1.3, .15, 1.0), (.70, .26, .18), .03, GROUND_), tile_roof(4.2, 3.2, 2.55, 1.0, (.40, .12, .09), (.76, .30, .20), .35, row=.22), vbox((0, .52, 1.55), (1.08, .035, .70), (.97, .86, .62), .02, ROLES_, e=(.16, .11, .04))] + [pillar_(.12, .11, 2.1, LACQUER2, (s * 1.3, y, .5), 10, shine=.8) for s in (1, -1) for y in (-.6, .62)] + [vbox((0, -.6, 2.5), (1.5, .07, .10), (.56, .10, .08), .02, GO_, .8), gold_coin([(0, 0), (.14, 0), (.10, .10), (.17, .26), (.12, .34), (.13, .40), (0, .36)], GOLD2, (0, -.5, .5), 14, GOLD, .7, shine=1)]
    T = splitGeo(q, False)
    for m in T[8:]:      # the five tigers painting
        if m["v"][:, 1].max() < .56 and m["v"][:, 1].min() > .40 and np.ptp(m["v"], 0).max() < 1: L.append(dt(m["rootNode"], ROLES_))
    return merge(L)
c.ground("tiger.16", shrine)
# Tiger Trap
def trowel_layer(tintColor, g, i, m): return (GOLD, .7) if g > .95 and tintColor[0] > .8 else (STRAW, .5) if tintColor[2] > .45 and tintColor[0] < .82 and tintColor[1] > .55 else (ROLES_, .5) if tintColor[0] > .7 and tintColor[1] < .3 else (GO_, .1) if np.ptp(m["v"], 0).argmax() == 2 else (GO_, .5) if np.ptp(m["v"], 0).argmax() == 1 else (GO_, .9)
def vague():
    m = lambda P, N: (lambda q: mix_(q, V3(*STRIPE), stripe(P, N, P[:, 2] * 22 + np.abs(P[:, 0]) * 8, .45, 3, .5, 3.) * ss(.16, .26, np.abs(P[:, 0])) + ss(.012, .0, np.abs(P[:, 0]) - .02) * ss(.24, .30, P[:, 2])))(mix_(V3(.86, .62, .26), V3(1, .86, .48), np.clip(fbm(P * A(4, 4, 1), 5.) * 1.4 - .2, 0, 1))); d = dict(color2=m, layer_=STRAW, shine=.2, outline=.7); L = [blob((0, 0, 0), (.50, .44, .44), **d), blob((0, -.36, -.06), (.22, .12, .14), k=.06, **d)] + thread2([blob((.33, 0, .38), (.14, .07, .14), k=.03, **d), blob((.17, -.40, .12), (.115, .06, .10), k=.03, cyl=True)]) + [blob((0, -.44, -.20), (.24, .10, .065), k=.03, cyl=True)]; K = [assemble(L, .021, 5000, tumble=2, lmin=.008), mesh_grid(thread2([blob((.17, -.365, .115), (.10, .05, .085), color2=(1, .92, .62), glow2=(.9, .52, .14), k=.004), curved_tube([(.07, -.435, .20), (.17, -.45, .27), (.30, -.37, .29)], [.025, .038, .012], color2=STRIPE, layer_=STRAW, k=.01)]), .013, 1100), mesh_grid([blob((0, -.485, .01), (.055, .035, .038), color2=(.80, .22, .18), k=.005), blob((0, -.38, -.20), (.21, .05, .05), color2=(.60, .10, .08), k=.01)] + thread2([blob((.17, -.418, .115), (.024, .012, .060), color2=(.05, .03, .03), k=.002)] + [tum((x, -.47, z), (x, -.475, z + g * .12), .028, color2=(1, .96, .86), layer_=GLAZE, k=.003) for x, z, g in ((.05, -.15, -1), (.13, -.15, -1.3), (.09, -.26, 1))]), .0105, 1300), mesh_grid([pipe([(0, 0, .38), (0, 0, .86)], .032, color2=(.80, .66, .40), layer_=STRAW, k=.01), torus((0, 0, .44), .06, .025, color2=(.80, .66, .40), layer_=STRAW, k=.01)], .016, 300)]; return hidden(merge(K), .3, .7)
c.ground("tigertrap.1", vague)
def gong():
    m = lambda P, N: (lambda r: mix_(V3(.98, .74, .30), V3(.55, .34, .12), np.maximum(ss(.022, .010, np.abs(r - .40)), ss(.018, .006, np.abs(r - .27)) * .8) + .35 * (np.sin(r * 160) > .3) * (r > .43)))(np.hypot(P[:, 0], P[:, 2] + .68)); return merge([gold_coin([(0, 0), (.50, 0), (.56, .03), (.585, .09), (.55, .12), (.50, .10), (.42, .115), (.22, .115), (.19, .17), (.12, .215), (0, .225)], m, (0, .06, -.68), 40, GOLD, .9, R=(pi / 2, 0, 0), shine=1, e=(.10, .06, .01)), mesh_grid([pipe([(s * .3, 0, -.24), (s * .3, 0, .05)], .022, color2=LACQUER2, layer_=ROLES_, k=.004) for s in (1, -1)], .012, 200)])
c.ground("tigertrap.4", gong); c.automatic("tigertrap", trowel_layer, faces_=6500, mn=150, hold2=lambda m, i: len(m["rootNode"]["i"]) < 160 and False)
# Ma Trành: a girl with a torn conical hat, white face, long hair
SPEEDS = (.10, .09, .14)
def ghost_head():
    dd = V3(.90, .95, .94); m = lambda P, N: mix_(dd, V3(.62, .80, .88), np.exp(-kc(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1), (.12, -.29, .33), (.085, .1, .08)) ** 2) * .75); d = dict(color2=m, layer_=FLESH, shine=.4, outline=1, glow2=(.03, .05, .06)); L = [blob((0, .02, .37), (.315, .315, .335), k=.02, **d), blob((0, -.08, .22), (.235, .215, .17), k=.09, **d), blob((0, -.20, .10), (.085, .08, .05), k=.07, **d), pipe([(0, .02, .08), (0, .02, -.06)], [.085, .08], k=.04, **d), blob((0, -.315, .255), (.018, .024, .018), k=.02, **d)]; M = [mesh_grid(L, .013, 3400), mesh_grid([curved_tube([(-.038, -.292, .165), (0, -.305, .160), (.038, -.292, .165)], [.003, .010, .003], color2=(.55, .20, .30), k=.003)], .005, 160)]
    for s in (1, -1): p = (s * .122, -.262, .335); M += [mat9(p, .070, .072, .05, (.45, .85, 1.), 3, rotate_=s * .42, flipOver=1), mesh_grid([eyelid_(p, .073, .073, s * .42, R=.012, a0=.1, a1=2.95, thread=.06, s=s, color2=SPEEDS, tail2=.4)], .006, 240), mesh_grid([curved_tube([(s * .06, -.305, .462), (s * .12, -.292, .475), (s * .19, -.255, .455)], [.004, .009, .003], color2=SPEEDS, k=.003)], .006, 130)]
    t = np.array(SPEEDS, F); time_ = lambda P, N: mix_(t * .8, V3(.30, .32, .46), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 30 + P[:, 2] * 4), 0, 1) * np.clip(N[:, 2] * .5 + .45, 0, 1)); h = dict(color2=time_, layer_=LONG_, shine=.7, outline=1); L = [blob((0, .035, .405), (.350, .335, .350), k=.03, **h), blob((0, -.285, .24), (.225, .24, .27), k=.03, cyl=True)]
    for i in range(15): a = .95 + i * (tau - 1.90) / 14; X, Y = sin(a) * .31, -cos(a) * .30; l = 1.0 + .5 * cling(np.array([i, 2, 1.])); L.append(curved_tube([(X, Y, .46), (X * 1.12, Y * 1.12 + .03, .10), (X * 1.22, Y * 1.18 + .08, .1 - l * .55), (X * 1.02, Y * 1.08 + .12, .1 - l)], [.10, .095, .075, .006], k=.03, **h))
    L += [tum((x, -.27, .66), (x * 1.9, -.335 + abs(x) * .5, .41), .062, k=.025, **h) for x in (-.13, -.05, .04, .12)]; M.append(mesh_grid(L, .0195, 6200, spikes=lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 34 + P[:, 2] * 3)))
    a, b = V3(.42, .36, .30), V3(.86, .77, .60); f = lambda u, w: (lambda r, z: np.stack([np.cos(w * tau) * r, np.sin(w * tau) * r + .02, z], 1))(.01 + .64 * u + .03 * ss(.8, 1, u) * np.sin(w * 60), .90 - .30 * u ** 1.12 - .05 * ss(.75, 1, u) * many(np.stack([w * 14, u * 0, u * 0], 1), 1., 3)); M.append(dual2(dt(curved_eye(f, 14, 48, lambda P, N, u, w: mix_(b, a, np.maximum((np.sin(u * 60) > .55) * .5, ss(.62, .72, many(P * A(7, 7, 7), 1., 5)))), (0, 0, 0), .2, .7, thread=.022), STRAW), (0, 0, 0), (.10, 0, 0))); return hidden(merge(M), .4, .65)
c.ground("tigerGhost.1", ghost_head)
def ghost_body():
    m = lambda P, N: mix_(V3(.40, .56, .72), V3(.92, .97, .98), ss(-1.35, .1, P[:, 2] + .25 * (many(P * A(3, 3, .8), 1., 2) - .5))); d = dict(color2=m, layer_=MA, shine=.2, outline=1.2, glow2=lambda P, N: V3(.10, .20, .26) * ss(-.3, -1.3, P[:, 2])[:, None]); L = [pipe([(0, 0, .72), (0, 0, .45), (0, 0, .12)], [.17, .215, .195], flatten=((0, 1, 0), 1.35), k=.08, **d), pipe([(0, 0, .12), (0, .02, -.40), (0, .04, -.95)], [.20, .36, .55], k=.08, **d)]
    for i in range(13): a = i * tau / 13; X, Y = sin(a), -cos(a); l = .30 + .28 * cling(np.array([i, 4, 4.])); L.append(tum((X * .46, Y * .46 + .03, -.86), (X * .66, Y * .62 + .06, -1.0 - l), .13, k=.05, **d))
    M = [mesh_grid(L, .026, 7000, spikes=lambda P: .022 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 13 + 2 * P[:, 2]) * ss(.1, -.8, P[:, 2]))]; M.append(mesh_grid([curved_tube([(-.20, -.05, .70), (.02, -.185, .46), (.13, -.17, .22)], [.02, .03, .03], color2=(.55, .74, .86), layer_=ROLES_, k=.01), curved_tube([(.20, -.05, .70), (-.02, -.19, .46), (-.13, -.17, .22)], [.02, .03, .03], color2=(.55, .74, .86), layer_=ROLES_, k=.01), torus((0, .0, .17), .205, .035, R=(0, 0, 0), color2=(.42, .30, .52), layer_=ROLES_, k=.01)], .014, 1300)); return merge(M)
c.ground("tigerGhost.0", ghost_body); c.person("tigerGhost", stone2=(.90, .95, .94), layer_=(MA, .5), b=(2, 6), body2=False, add_layer=lambda tintColor, g, i, m: (GO_, .5) if tintColor[0] > tintColor[2] else None)
c.ground("tigerGhost.10", lambda: self_sculpt(c.jolt("tigerGhost.10"), lambda *a: (FLESH, .5))) if len(c.byId.get("tigerGhost.10", [])) else 0
# Thiên Lôi
def core_layer(tintColor, g, i, m): return (GOLD, .5) if tintColor[2] > tintColor[0] * 1.1 and g > .65 and tintColor.mean() < .62 and tintColor[1] > .45 else None
BLUE, FIRE, FIRE2 = (.46, .60, .92), (.98, .40, .12), (1, .80, .28)
def thunder_head():
    h = dict(k=.022, glow2=(.06, .015, 0)); B = []; r = np.random.default_rng(5)
    for i in range(21): a = pi + (i - 10) * .165; X, Y = sin(a) * .34, -cos(a) * .31; l = .34 + .24 * r.random(); B.append(((X * .8, Y * .8, .50), (X * 1.25, Y * 1.30, .78), (X * (1.15 + .15 * r.random()), Y * 1.25 + .05, .82 + l)))
    for i in range(7): x = (i - 3) * .10; B.append(((x, -.05, .70), (x * 1.3, -.02, .92), (x * 1.7, .06, 1.12 + .22 * (1 - abs(i - 3) / 3))))
    M = [mesh_grid(pump(B, .115, FIRE, FIRE2, **h), .0185, 4600)]; R = []
    for i in range(11): a = (i - 5) * .27; X, Y = sin(a) * .315, -cos(a) * .315; R.append(((X, Y + .02, .19), (X * 1.10, Y * 1.16, .02), (X * .62, Y * 1.10 - .02, -.18 - .16 * cos(a * 1.3))))
    M.append(mesh_grid(pump(R, .085, (.90, .30, .10), FIRE2, **h), .0165, 3000))
    M.append(mesh_grid(thread2([curved_tube([(.015, -.372, .215), (.14, -.400, .200), (.27, -.385, .215), (.36, -.30, .31)], [.022, .040, .030, .003], color2=FIRE2, layer_=LONG_, k=.01), curved_tube([(.055, -.365, .49), (.15, -.375, .535), (.29, -.29, .60)], [.022, .040, .004], color2=FIRE, layer_=LONG_, glow2=(.2, .05, .01), k=.01)]), .0095, 1300))
    M.append(dt(mesh_grid([torus((0, .005, .575), .372, .034, R=(.10, 0, 0), color2=GOLD2, shine=1, k=.01)] + [blob((sin(a) * .385, -cos(a) * .385, .585 + .04 * cos(a)), (.036, .036, .036), color2=GOLD2, shine=1, k=.01) for a in np.arange(12) * tau / 12] + [blob((0, -.375, .64), (.090, .035, .105), color2=GOLD2, shine=1, k=.01)], .0125, 2600), GOLD, .8)); M.append(dt(mesh_grid([blob((0, -.402, .645), (.052, .026, .065), color2=(.5, .85, 1), glow2=(.25, .55, .8), shine=1, k=.004)], .008, 260), GLAZE)); return merge(M)
c.person("thunderGod", stone2=BLUE, head2=dict(speed_=FIRE, style_="bald", faded=.7, eye2=(1., .82, .25), rmat=(.080, .098), fresh=0, rosy_cheek=.25), leg=("second", (.20, .15, .24)), lightLamps=1., add_layer=core_layer, head_set=range(14, 50), head_extra=thunder_head, crease=.004)
c.automatic("tiger", color_layer((ROLES_, .5), addFoe=lambda tintColor, g, i, m: (FLESH, .5) if abs(tintColor[0] - .9) < .05 and abs(tintColor[1] - .66) < .05 else (LONG_, .5) if tintColor.max() < .2 else None), faces_=2300, mn=76)
c.rush()
