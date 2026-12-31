import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Bell("ox")
D1, D2, MUZZLE, HORN, LACQUER2, GOLD2, ROPE_T = (.26, .27, .36), (.50, .53, .66), (.90, .80, .80), (.94, .88, .76), (.86, .14, .12), (.98, .76, .32), (.80, .62, .36)
stone2 = blotch_(D1, D2, 5.); th = dict(shine=.55, outline=1, layer_=LONG_)
def horns(D, r, c1, c2, k=.02, s0=26., **o):
    """ridged horns, darkening toward the tips"""
    D = np.array(D, F); CL_ = bend2(D, 8); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(CL_, axis=0), axis=1))]); a, b = np.array(c1, F), np.array(c2, F)
    def m(P, N): t = l[np.argmin(((P[:, None] - CL_[None]) ** 2).sum(2), 1)] / l[-1]; return mix_(a, b, np.clip(t * 1.25 - .15, 0, 1)) * (1 - .22 * (np.sin(t * s0 * l[-1] * 2.2) > .55) * (t < .7))[:, None]
    return curved_tube(D, r, n=8, color2=m, k=k, **{**dict(shine=.9, outline=.6, layer_=GLAZE), **o})
def head2():
    def color2(P, N):
        q = stone2(P, N); x, y, z = P.T; q = mix_(q, V3(*MUZZLE), ss(.06, -.03, kc(P, (0, -.50, .03), (1.35, 1.15, 1.)) - .20)); q = mix_(q, V3(.96, .60, .60), (np.exp(-kc(P, (.30, -.26, .10), .075) ** 2) + np.exp(-kc(P, (-.30, -.26, .10), .075) ** 2)) * .5); return mix_(q, V3(.70, .72, .82), ss(.02, -.02, kc(P, (0, -.36, .44), (1., 1., 1.25)) - .055))
    d = dict(color2=color2, **th); L = [blob((0, .03, .240), (.410, .385, .345), k=.02, **d), blob((0, -.27, .105), (.250, .22, .19), k=.10, **d), blob((0, -.455, .045), (.235, .170, .155), k=.07, **d), blob((0, -.43, -.075), (.150, .125, .060), k=.05, **d)] + thread2([blob((.22, -.10, .10), (.18, .21, .17), k=.08, **d), blob((.16, -.275, .405), (.11, .05, .036), k=.06, **d), blob((.095, -.605, .085), (.040, .035, .028), R=(0, .5, .5), k=.022, cyl=True), pipe([(.0, -.628, -.030), (.07, -.612, -.040), (.150, -.54, -.018)], .007, cyl=True, k=.016)])
    M = [assemble(L, .0145, 7600, tumble=2), mesh_grid(thread2([blob((.095, -.588, .083), (.030, .020, .021), color2=(.17, .10, .13), k=.004)]), .008, 160)]
    M.append(mesh_grid(thread2([horns([(.24, .05, .46), (.46, .08, .50), (.60, .16, .68), (.56, .20, .90), (.40, .17, 1.04)], lambda u: .098 * (1 - u) ** .72 + .006, HORN, (.42, .34, .33))]), .0125, 2400)); K = []
    for i, (x, a) in enumerate(((0, 0), (.09, .5), (-.09, -.5), (.05, -.35), (-.05, .4), (.15, .8), (-.15, -.8))): K.append(((x, -.02, .55), (x + a * .12, -.17, .64), (x + a * .24, -.33 + abs(a) * .05, .51)))
    M.append(mesh_grid(pump(K, .058, (.13, .12, .17), (.30, .29, .38), k=.016), .0105, 1500)); M.append(dt(mesh_grid([torus((0, -.625, .0), .070, .015, R=(.45, 0, 0), color2=GOLD2, shine=1)], .008, 500), GOLD, .8))
    for s in (1, -1): M.append(string_([(s * .07, -.60, -.02), (s * .275, -.43, .01), (s * .405, -.10, .13), (s * .36, .14, .24)], .0175, ROPE_T, shine=.3))
    # red bow tied at the horn base
    M.append(dt(mesh_grid([torus((.34, .07, .485), .098, .026, R=(.2, 1.32, .1), color2=LACQUER2), blob((.35, -.045, .50), (.040, .035, .040), color2=LACQUER2, k=.012), curved_tube([(.35, -.05, .50), (.44, -.12, .56), (.47, -.10, .47), (.36, -.06, .49)], [.030, .045, .040, .02], color2=LACQUER2, k=.014), curved_tube([(.35, -.05, .50), (.27, -.13, .57), (.24, -.12, .47), (.34, -.06, .49)], [.030, .045, .040, .02], color2=LACQUER2, k=.014), curved_tube([(.35, -.055, .48), (.40, -.10, .38), (.44, -.08, .29)], [.02, .032, .026], color2=LACQUER2, k=.014)], .0095, 1500), ROLES_)); return hidden(merge(M), .3, .6)
c.ground("ox.0", head2); E = small_eye((.50, .28, .14), 0, .120, .146); c.ground("ox.1", lambda: E(1)); c.ground("ox.2", lambda: E(-1))
for i, s in ((3, -1), (4, 1)): c.ground(f"ox.{i}", lambda s=s: dual2(flipOver(ear_leaf(.38, .125, .03, .0, D2, (.93, .66, .66), bend2=1.5, ch=D1), s), (s * .03, .02, -.10), (0, s * 1.80, 0)))
def body2():
    B = Body(); flare = lambda P, N: mix_(stone2(P, N), V3(.72, .72, .80), ss(-.08, -.18, P[:, 1]) * ss(.15, .05, np.abs(P[:, 0])) * ss(.62, .45, P[:, 2])); B.body2([((0, .10, .225), (.285, .275, .245)), ((0, .05, .40), (.235, .230, .21)), ((0, -.01, .53), (.205, .195, .175))], flare, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.165, .145], color2=flare, bones_="torso", k=.10, **th))
    shell = lambda f, z0, z1: lambda P, N: mix_(stone2(P, N), V3(.20, .19, .27), ss(z0, z1, f(P))); B.leg([.096, .086, .074, .070, .070], [.128, .108, .082, .070, .070], shell(B.zt, .24, .40), shell(B.centerZ, .28, .42), thigh=1.08, role_=1.08, **th); B.hoof(.088, (.16, .13, .16), guard2=True); return B.rush()
if c.drought("ox.skin"): c.stone2(body2())
def tail2():
    r = np.random.default_rng(1); B = []
    for i in range(9): a = i * 2.4; q = .012 + .035 * sqrt_(i / 9); B.append(((cos(a) * q * .4, sin(a) * q * .4, .92), (cos(a) * q * 2.6, sin(a) * q * 2.6, 1.10), (cos(a) * q, sin(a) * q, 1.36 - .12 * r.random())))
    return mesh_grid([curved_tube([(0, 0, -.05), (0, 0, .5), (0, 0, 1.0)], [.052, .036, .026], color2=stone2, k=.02, **th)] + pump(B, .044, (.12, .11, .16), (.32, .30, .40), k=.012), .0115, 2200)
if c.drought("ox.tail2"): c.tail2(tail2())
def faded():
    L = [torus((0, -.03, .655), .287, .028, R=(.14, 0, 0), color2=ROPE_T, layer_=ROLES_), torus((0, -.035, .690), .278, .018, R=(.14, 0, 0), color2=LACQUER2, layer_=ROLES_)]; g = lambda P, N: mix_(V3(.44, .25, .14), V3(.76, .50, .28), np.clip(fbm(P * A(3, 3, .7), 6.) * 1.5 - .3, 0, 1)); return merge([mesh_grid(L, .010, 1500), gold_coin([(0, .0), (.075, .005), (.10, .02), (.108, .06), (.094, .150), (.080, .175), (.05, .19), (0, .195)], g, (0, -.375, .395), 20, GO_), gold_coin([(.100, .045), (.114, .05), (.114, .075), (.101, .08)], GOLD2, (0, -.375, .395), 20, GOLD, .8, shine=1), mesh_grid([pipe([(0, -.375, .39), (0, -.375, .345)], .012, color2=(.4, .25, .14), layer_=GO_), blob((0, -.375, .34), (.034, .034, .034), color2=GOLD2, shine=1, layer_=GOLD, k=.004)], .008, 260)])
c.ground("ox.5", faded)
c.ground("ox.8", lambda: material_(c.jolt("ox.8"), N_NECK, .5)); c.ground("ox.9", lambda: grass_tuft((.20, .40, .14), (.70, .90, .38), 10, 5, .62, .085, .42)); c.ground("ox.10", lambda: thatched_hut(2.6, 2.0, 1.5, s=2)); c.ground("ox.11", lambda: straw_stack(r=1.08, h=2.5)); c.ground("ox.12", lambda: bamboo_clump(9, 7.2, (.34, .54, .22), (.42, .66, .26), s=6)); c.ground("ox.13", lambda: mountain_(66, 25, (.14, .28, .26), (.34, .50, .50), 20, 2.6, 2, .6))
def calf(faces_=2600):
    d = dict(color2=stone2, **th); L = [pipe([(0, .50, .66), (0, .1, .64), (0, -.30, .68)], [.25, .30, .28], k=.1, **d), blob((0, -.62, .80), (.19, .25, .19), k=.08, **d), blob((0, -.88, .70), (.13, .12, .11), color2=MUZZLE, k=.05, **th), curved_tube([(0, .72, .72), (0, .84, .56), (0, .82, .28)], [.03, .022, .035], k=.02, **d)]; Q = [horns([(.10, -.62, .92), (.30, -.58, .96), (.40, -.52, 1.12), (.30, -.50, 1.28)], lambda u: .062 * (1 - u) + .006, HORN, (.42, .34, .33)), blob((.13, -.80, .84), (.034, .026, .040), color2=(.05, .04, .05), shine=1, k=.006), curved_tube([(.14, -.56, .84), (.34, -.54, .78)], [.05, .02], k=.03, **d)]
    for y in (-.34, .40): Q += [pipe([(.17, y, .56), (.17, y, .12)], [.105, .075], k=.05, **d), pipe([(.17, y, .12), (.17, y - .01, .0)], [.075, .085], color2=(.17, .14, .16), k=.01)]
    return mesh_grid(L + thread2(Q), .024, faces_)
c.ground("ox.6", calf)
# The Kite Boy
c.person("kite", stone2=(.95, .72, .54), head2=dict(speed_=(.11, .08, .09), style_="splay", faded=.2, eye2=(.34, .20, .10)), leg=("fight2",), lightLamps=1., keep_head=20)
# The Fox Spirit: new fox head, white fur on chest and cheeks
ORANGE, ORANGE2, IVORY, BROWN = (1., .60, .24), (.82, .36, .13), (1, .95, .87), (.26, .13, .12)
def high_top():
    f0 = blotch_(ORANGE2, ORANGE, 5.)
    def color2(P, N): x, y, z = P.T; q = f0(P, N); q = mix_(q, V3(*IVORY), ss(.03, -.03, z + .02 - .28 * np.abs(x) + .10 * ss(-.2, -.45, y)) * ss(.12, -.05, y)); return mix_(q, V3(*IVORY), ss(.016, -.012, kc(P, (.10, -.17, .205), (1.2, 1., .75)) - .035) + ss(.016, -.012, kc(P, (-.10, -.17, .205), (1.2, 1., .75)) - .035))
    d = dict(color2=color2, shine=.5, outline=1, layer_=LONG_); L = [blob((0, .01, .055), (.275, .260, .235), k=.02, **d), pipe([(0, -.16, .01), (0, -.34, -.03), (0, -.47, -.045)], [.150, .085, .048], k=.08, **d)] + thread2([blob((.15, -.07, -.03), (.13, .13, .11), k=.06, **d), tum((.18, -.04, -.03), (.40, .04, -.16), .085, k=.04, **d), tum((.15, -.05, -.10), (.28, .02, -.28), .075, k=.04, **d), tum((.20, .0, .04), (.42, .08, -.02), .065, k=.04, **d)])
    M = [assemble(L, .0105, 6500, tumble=2, lmin=.005), mesh_grid([blob((0, -.515, -.030), (.036, .028, .028), color2=(.10, .06, .08), shine=1, k=.004)], .006, 200), mesh_grid([blob((0, -.215, .205), (.024, .014, .042), color2=(.90, .16, .14), glow2=(.35, .05, .04), k=.004)], .006, 150)]
    for s in (1, -1): M.append(dual2(flipOver(ear_leaf(.44, .118, .06, 0, ORANGE, IVORY, ch=BROWN), s), (s * .15, .04, .20), (0, s * .20, 0))); p = (s * .118, -.205, .088); M.append(mat9(p, .058, .070, .040, (.98, .74, .22), 1, rotate_=s * .52, flipOver=1)); M.append(mesh_grid([eyelid_(p, .062, .070, s * .52, R=.012, a0=-.05, a1=2.85, thread=.05, s=s, color2=(.12, .05, .05), tail2=.7)], .005, 260))
    return hidden(merge(M), .25, .6)
c.ground("foxSpirit.2", high_top)
def fluffy_fur(k, a=.018): return lambda P: a * (many(P * A(1, 1, .35), k, 3) - .4)
def high_layer(tintColor, g, i, m):
    if tintColor[0] > .75 and tintColor[1] < .25: return (ROLES_, .5)
    if tintColor[2] < .4 and tintColor[1] > .7: return (GOLD, .7)
    return (LONG_, .5)
def high_tail(i, L=.31):
    """one tail segment: puffy in the middle, pointed tip; fur tufts flaring at the edge"""
    R = [.075, .150, .185, .190, .170, .120, .004]; r0 = [.05, .125, .175, .19, .18, .150, .105][i]; r1 = [.125, .175, .19, .18, .150, .105, .004][i]; m = lambda P, N: mix_(blotch_(ORANGE2, ORANGE, 6.)(P, N), V3(*IVORY), ss(.10, .22, P[:, 2] + (i - 4) * L + .035 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); d = dict(color2=m, shine=.4, outline=1, layer_=LONG_); K = [pipe([(0, 0, -.03), (0, 0, L * .5), (0, 0, L + (.02 if i < 6 else .14))], [r0, (r0 + r1) / 2 * 1.04, r1], k=.03, **d)]
    for j in range(5): a = j * tau / 5 + i * .7; K.append(tum((cos(a) * r0 * .82, sin(a) * r0 * .82, .02), (cos(a) * (r0 * 1.02 + .02), sin(a) * (r0 * 1.02 + .02), L * .95), max(.02, r0 * .34), k=.025, **d))
    return mesh_grid(K, .0165, 850)
for i in range(7):
    if c.drought("foxSpirit.12"):
        x = c.K.addFoe(high_tail(i))
        for j in range(9): c.L[c.jolt(f"foxSpirit.{12 + 7 * j + i}")["kk"]] = x
period = lambda i, q: fluffy_fur(9. if i > 11 else 14., .055 if 12 <= i < 75 else .010); period.follow_block = True; freeMode = lambda i, q: 900 if i > 11 else 3600 if i < 2 else 1500; freeMode.follow_block = True; mnd = lambda i, q: 34 if i > 11 else 84; mnd.follow_block = True
c.automatic("foxSpirit", high_layer, spikes=period, faces_=freeMode, mn=mnd)
# The Mud Ox
B1, B2 = (.30, .20, .13), (.58, .42, .28); mud = lambda P, N: mix_(V3(*B1), V3(*B2), np.clip(fbm(P, 3.2, 1) * 1.3 - .25 + .25 * N[:, 2], 0, 1)); gb = lambda P: .030 * (fbm(P, 3., 2) - .5) - .012 * ss(.03, .0, voronoi(P, 3.4, 5)[0])
def buffalo_head():
    d = dict(color2=mud, shine=.75, outline=.6, layer_=ROCKS, tso=.1); L = [blob((0, .04, .02), (.33, .35, .29), k=.05, **d), pipe([(0, -.16, -.04), (0, -.36, -.09), (0, -.54, -.12)], [.26, .205, .19], k=.10, **d), blob((0, -.58, -.10), (.205, .13, .135), k=.06, **d), blob((0, -.18, .20), (.20, .14, .08), k=.08, **d)] + thread2([blob((.21, -.24, .135), (.13, .08, .045), R=(0, .45, .3), k=.04, **d), blob((.205, -.30, .055), (.062, .055, .048), k=.03, cyl=True), blob((.095, -.70, -.06), (.042, .04, .034), k=.025, cyl=True), curved_tube([(.24, .06, .02), (.46, .10, -.04), (.62, .12, -.16)], [.10, .11, .02], flatten=((0, 1, 0), 2.4), k=.05, **d)])
    for i in range(9): a = (i - 4) * .28; L.append(tum((sin(a) * .20, -.42 + .1 * cos(a), -.24), (sin(a) * .22, -.42 + .1 * cos(a), -.36 - .10 * cling(np.array([i, 1, 2.]))), .034, k=.03, **d))
    M = [mesh_grid(L, .0165, 7000, spikes=gb), mesh_grid(thread2([blob((.205, -.292, .058), (.046, .040, .034), color2=(1, .82, .4), glow2=(.95, .55, .14), k=.004)]), .009, 360), mesh_grid(thread2([horns([(.18, .05, .16), (.46, .08, .16), (.72, .14, .34), (.74, .20, .68), (.52, .20, .92)], lambda u: .125 * (1 - u) ** .7 + .006, (.62, .50, .38), (.20, .15, .12), s0=14.)]), .018, 2600)]
    r = np.random.default_rng(2); n = 60; a = r.random(n) * tau; q = np.sqrt(r.random(n)) * .20; P = np.stack([np.cos(a) * q, np.sin(a) * q * .8 - .05, np.full(n, .27)], 1); M.append(leaf_blade(P, np.stack([np.cos(a) * .5, np.sin(a) * .5, np.ones(n)], 1), np.stack([-np.cos(a), -np.sin(a), .4 * np.ones(n)], 1), r.uniform(.14, .30, n), .045, (.24, .42, .12), (.66, .84, .32), -.3, None, 3, FLAG_COLORS)); return hidden(merge(M), .4, .7)
c.ground("mudbuffalo.1", buffalo_head)
def mud_layer(tintColor, g, i, m): return (FLAG_COLORS, .5) if tintColor[1] > tintColor[0] else (ROLES_, .5) if tintColor[1] < .3 and tintColor[0] > .7 else (ROCKS, .1)
c.automatic("mudbuffalo", mud_layer, spikes=gb, faces_=lambda i, q: 0) if 0 else c.automatic("mudbuffalo", mud_layer, spikes=gb, faces_=4200, mn=84)
c.automatic("ox", color_layer((ROLES_, .5)), slam=["ox.14"], faces_=1600); c.ground("ox.14", lambda: self_sculpt(c.jolt("ox.14"), color_layer((ROCKS, .3))))
c.rush()
