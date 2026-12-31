import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("dragon")
L1, L2, L3, BELLY, PUMP, BOOM2, SG, SG2 = (.36, .82, .90), (.13, .46, .70), (.62, .95, .92), (1, .95, .80), (.96, .99, 1), (.50, .78, .95), (1, .76, .30), (1, .95, .72)
scales = dict(shine=.75, outline=1, layer_=SCALES); village = blotch_(L2, L1, 4.)
def upper_2(P, N): return mix_(V3(*L1), V3(*L2), np.clip(.15 + .75 * ss(.2, 1., N[:, 2]) + .5 * (fbm(P, 5., 1) - .5), 0, 1))
# ---- baby dragon head
def head2():
    def color2(P, N):
        x, y, z = P.T; ax = np.abs(x); q = mix_(V3(*L1), V3(*L2), np.clip(.70 * ss(.34, .56, z) + .5 * ss(.0, .3, y) * ss(.1, .3, z) + .35 * (fbm(P, 6., 2) - .5), 0, 1)); q = mix_(q, V3(*L3), np.exp(-kc(np.stack([ax, y, z], 1), (.16, -.33, .40), (.13, .10, .05)) ** 2) * .8)
        q = mix_(q, V3(*BELLY), np.maximum(ss(.022, -.022, z - .040 - .14 * ax + .10 * ss(-.35, -.5, y)) * ss(.24, .05, y), 0)); return mix_(q, V3(1, .58, .60), np.exp(-kc(np.stack([ax, y, z], 1), (.30, -.27, .12), .062) ** 2) * .65)
    d = dict(color2=color2, **scales); L = [blob((0, .03, .245), (.425, .385, .350), k=.02, **d), blob((0, -.30, .115), (.225, .20, .135), k=.10, **d), blob((0, -.445, .095), (.185, .130, .108), k=.06, **d), blob((0, -.35, -.055), (.150, .15, .055), k=.05, **d)] + thread2([blob((.24, -.10, .10), (.18, .21, .16), k=.08, **d), blob((.085, -.505, .175), (.060, .062, .046), k=.035, **d), blob((.085, -.560, .185), (.022, .026, .018), k=.014, cyl=True), blob((.165, -.285, .415), (.110, .050, .036), k=.05, **d), curved_tube([(0, -.578, .022), (.07, -.560, .008), (.15, -.47, .022), (.215, -.36, .058)], .0085, cyl=True, k=.014)])
    M = [assemble(L, .0140, 8500, tumble=2, lmin=.005), mesh_grid(thread2([blob((.085, -.545, .182), (.020, .020, .015), color2=(.06, .22, .32), k=.003), pipe([(.105, -.512, .012), (.108, -.518, -.032)], [.018, .003], color2=(1, 1, .96), shine=1, layer_=GLAZE, k=.002)]), .007, 260)]
    # mane tufts around cheeks and nape, ear fins
    B = []
    for radial_, n_, l0, y0 in ((.375, 9, .34, .10), (.350, 9, .40, .20)):
        for i in range(n_):
            a = (i - (n_ - 1) / 2) * .40 + (.18 if y0 > .15 else 0); X, Z = sin(a), cos(a); l = l0 * (.80 + .35 * abs(sin(a * 1.3 + 1))) * (1 if abs(a) > .5 else .82); p = A(X * radial_, y0, .235 + Z * radial_ * .86); B.append((p - A(X, 0, Z) * .05, p + A(X * l * .45, .10, Z * l * .35), p + A(X * l * .85, .26 + .1 * (y0 > .15), Z * l * .55 - .06 * abs(X) + .02)))
    M.append(mesh_grid(pump(B, .078, BOOM2, PUMP, k=.02), .0165, 4200))
    for s in (1, -1):
        def vf(u, w, s=s): g = (w - .5) * 1.75 + .12; r = .06 + u * (.40 + .07 * np.cos((w - .5) * tau * 2.5)) * (1 - .25 * np.abs(w - .5)); return np.stack([s * (.33 + np.cos(g) * r * .92), .02 + .16 * u + .05 * np.sin(w * tau * 2.5) * u, .13 + np.sin(g) * r], 1)
        M.append(board_(vf, 9, 26, lambda P, N, u, w: mix_(mix_(V3(1, .70, .40), V3(1, .92, .66), u), V3(.95, .48, .34), ss(.55, .95, np.cos((w - .5) * tau * 5) * .5 + .5) * .55), FLESH, .5, .012, .6, .8))
    return hidden(merge(M), .3, .55)
c.ground("dragon.0", head2); E = small_eye((1., .64, .16), 0, .120, .146); c.ground("dragon.1", lambda: E(1)); c.ground("dragon.2", lambda: E(-1))
def ear2(s): return dual2(flipOver(ear_leaf(.24, .070, .03, .02, L1, (1, .74, .66), ch=L2, bend2=1.4), 1), (s * .02, .02, -.06), (0, s * .95, 0))
c.ground("dragon.3", lambda: ear2(-1)); c.ground("dragon.4", lambda: ear2(1))
def horn_whisker():
    def m(P, N): return mix_(mix_(V3(*SG), V3(*SG2), ss(.62, 1.02, P[:, 2])), V3(.72, .44, .16), ss(.72, .50, P[:, 2]) * .45 + .18 * (np.sin(P[:, 2] * 85) > .6) * ss(.95, .8, P[:, 2]))
    d = dict(color2=m, shine=.95, outline=.7, layer_=GLAZE); L = thread2([curved_tube([(.14, .06, .50), (.20, .17, .72), (.25, .36, .88), (.21, .54, 1.08)], [.070, .058, .044, .008], k=.02, **d), curved_tube([(.215, .24, .78), (.32, .24, .88), (.36, .30, 1.00)], [.044, .034, .006], k=.03, **d), curved_tube([(.245, .40, .92), (.33, .48, .98), (.35, .52, 1.08)], [.034, .026, .005], k=.03, **d)]); R = []
    for s in (1, -1): R.append(mesh_grid([curved_tube([(s * .15, -.515, .085), (s * .34, -.64, .15), (s * .54, -.55, .02), (s * .72, -.42, .12), (s * .80, -.36, .24)], [.024, .021, .016, .010, .003], color2=lambda P, N: mix_(V3(*SG), V3(*SG2), ss(.2, .7, np.abs(P[:, 0]))), shine=.8, layer_=LONG_, k=.004)], .0095, 700))
    B = [((x, -.42, -.06), (x * 1.5, -.46, -.16), (x * 1.2 + .02, -.40, -.30 + abs(x) * .9)) for x in (-.09, -.045, 0, .045, .09)]; return hidden(merge([mesh_grid(L, .0115, 2600), mesh_grid(pump(B, .034, BOOM2, PUMP, k=.012), .0095, 900)] + R), .25, .5)
c.ground("dragon.5", horn_whisker)
def arm2():
    d = dict(color2=upper_2, **scales); L = [curved_tube([(.20, -.02, .55), (.35, -.10, .43), (.31, -.32, .40)], [.092, .078, .056], k=.03, **d), blob((.315, -.355, .400), (.062, .062, .048), k=.03, **d)]
    for i in (-1, 0, 1): L += [curved_tube([(.315 + i * .034, -.37, .405), (.315 + i * .055, -.435, .415), (.315 + i * .058, -.462, .385)], [.028, .026, .020], k=.010, **d), pipe([(.315 + i * .058, -.462, .388), (.315 + i * .062, -.490, .345)], [.017, .003], k=.004, color2=SG2, layer_=GLAZE, shine=1)]
    B = [((.33 + .03 * j, -.08 + .05 * j, .44), (.42 + .03 * j, .02 + .05 * j, .44), (.50 + .03 * j, .14 + .05 * j, .50 - .05 * j)) for j in range(3)]; return merge([mesh_grid(thread2(L), .0115, 2300), mesh_grid(thread2(pump(B, .034, BOOM2, PUMP, k=.012)), .012, 700)])
c.ground("dragon.6", arm2)
def back_pump():
    B = []
    for i in range(8):
        z = .80 - .095 * i
        for x in (-.05, .05, 0): B.append(((x, .14, z), (x * 1.7, .31, z + .05), (x * 2.0, .43 - .05 * abs(x) * 10, z - .02 - .05 * (x == 0))))
    return mesh_grid(pump(B, .068, BOOM2, PUMP, k=.035), .0125, 2400)
c.ground("dragon.7", back_pump)
if c.drought("dragon.skin"):
    B = Body(); m = lambda P, N: (lambda b: mix_(mix_(upper_2(P, N), V3(*BELLY), b), V3(.90, .74, .50), b * ss(.80, .97, np.sin(P[:, 2] * 62) * .5 + .5)))(ss(.17, .14, np.abs(P[:, 0])) * ss(-.03, -.08, P[:, 1])); B.body2([((0, .10, .225), (.275, .270, .240)), ((0, .05, .40), (.225, .220, .21)), ((0, -.01, .53), (.200, .190, .172))], m, **scales); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.165, .150], color2=m, bones_="torso", k=.10, **scales)); c.stone2(assemble(B.L, .0135, 5000, None, 2, .007, .09, 14000))
# cloud transformation
def cloud_head():
    D = [((0, .06, .24), (.56, .50, .46)), ((-.33, .0, .54), (.27, .26, .25)), ((.02, .04, .68), (.33, .30, .30)), ((.36, .06, .48), (.29, .28, .27)), ((-.47, .08, .22), (.26, .27, .25)), ((.48, .10, .16), (.26, .26, .24)), ((0, -.18, .20), (.50, .44, .40)), ((-.25, .1, -.08), (.27, .27, .2)), ((.25, .1, -.08), (.27, .27, .2)), ((0, .42, .3), (.36, .3, .32))]; M = [cloud_mass(D, (.60, .72, .88), (.98, .99, 1), .030, 5200, .07, .022, 3.4, -.3, 1.)]
    for s in (1, -1): p = (s * .185, -.590, .27); M += [mat9(p, .098, .135, .06, (.30, .62, .95), 0, rotate_=s * .30, flipOver=1), mesh_grid([blob((s * .345, -.535, .11), (.070, .028, .040), color2=(1, .70, .74), k=.004)], .011, 150)]
    M.append(mesh_grid([curved_tube([(-.05, -.622, .125), (0, -.632, .105), (.05, -.622, .125)], [.004, .010, .004], color2=(.30, .36, .55), k=.003)], .006, 160)); return hidden(merge(M), .3, .4)
c.ground("dragon.8", cloud_head); c.ground("dragon.9", lambda: cloud_mass([((cos(i * 2.4) * .20, sin(i * 2.4) * .20 + .03, .06 + .085 * i), (.28, .28, .25)) for i in range(9)], (.60, .72, .88), (.98, .99, 1), .030, 3200, .06, .022, 3.4, -.1, .95))
# chaining body segment: stretched along y five times the width, so remap coordinates
def segment():
    s = A(1, 1.45, 1)      # the drawn segment is squashed in y by .20/.29
    def f(u, w):
        a = w * tau; g = u * 2 - 1; e = np.clip((np.abs(g) - .72) / .28, 0, 1); y = np.sign(g) * (np.minimum(np.abs(g) / .72, 1) * .86 + .62 * np.sin(e * pi / 2)); r = np.maximum(np.cos(e * pi / 2), .02); return np.stack([np.sin(a) * r, y, np.cos(a) * r * .98], 1)
    def m(P, N, u, w):
        z = P[:, 2]; q = mix_(V3(*L1), V3(*L2), np.clip(ss(.15, 1., z) * .9 + .4 * (fbm(P * A(1, .7, 1), 2.4, 1) - .5), 0, 1)); a = np.arctan2(P[:, 0], z) * 6.0 / pi * 1.5; hg = np.floor(P[:, 1] * 1.02 + .5); t = P[:, 1] * 1.02 + .5 - hg; e = (a + .5 * (hg % 2)) % 1 - .5; rim_ = ss(.10, .02, np.abs(np.hypot(e * 1.5, t - .15) - .62)); q = mix_(q, V3(*L3), rim_ * .55 * ss(-.4, -.1, z)); b = ss(-.40, -.50, z); slashLine = ss(.86, .97, np.cos(P[:, 1] * tau * .98) * .5 + .5); return mix_(q, mix_(V3(*BELLY), V3(.88, .70, .44), slashLine * .8), b)
    M = [dt(curved_eye(f, 20, 44, m, (0, 0, 0), .85, 1), 0)]; B = []
    for j, (x, y0, h) in enumerate(((0, -.70, .62), (-.12, -.25, .55), (.12, -.10, .55), (0, .30, .66), (-.10, .62, .5), (.10, .70, .5))): B.append(((x, y0, .84), (x * 1.6, y0 + .50, .92 + h * .62), (x * 2.2, y0 + 1.35, .92 + h * .72)))
    M.append(mesh_grid(pump(B, .17, BOOM2, PUMP, k=.05), .078, 700)); return merge(M)
c.ground("dragon.10", segment)
def cluster():
    B = []; r = np.random.default_rng(3)
    for i in range(13): a = (i - 6) / 6; z = .30 * sin(i * 2.1); l = 1.95 - .85 * abs(a) ** 1.4 + .15 * r.random(); B.append(((a * .16, -.30, z * .4), (a * .75, .62 * l * .6, z * 1.2), (a * 1.02, l, z + .34 * cos(a * 2))))
    return mesh_grid([pipe([(0, -.55, 0), (0, .1, 0)], [.34, .22], color2=L1, k=.1, **scales)] + pump(B, .20, BOOM2, PUMP, k=.05), .040, 3200)
c.ground("dragon.11", cluster)
c.ground("dragon.12", lambda: dt(mesh_grid([pipe([(0, 0, -.08), (0, 0, .34)], [.135, .006], color2=lambda P, N: mix_(V3(.42, .78, 1), V3(.92, 1, 1), np.clip(.5 - .5 * N[:, 1] + .3 * N[:, 2], 0, 1)), glow2=(.10, .24, .34), shine=1, k=.03)], .022, 420), GLAZE))
def wavePh():
    q = c.jolt("dragon.13"); m = material_(q, GLAZE, .5); T = splitGeo(q, False); x = dt(T[0]["rootNode"], GLAZE); D = [((i * .13, -.44 + .013 * i * i, .92 - .030 * abs(i) + .03 * sin(i * 3)), (.12, .12, .11)) for i in range(-6, 7)]; return merge([x, cloud_mass(D, (.70, .92, 1), (1, 1, 1), .034, 900, .04, .02, 4., .7, 1.05, (.08, .12, .14))])
c.ground("dragon.13", wavePh)
skin2 = lambda s: merge([rock_((.82, .76, .62), (.26, .32, .36), (.62, .66, .62), s, 520, .75), dual2(rock_((.46, .42, .36), (.26, .32, .36), (.60, .64, .60), s + 3, 260, .75), (.52, .20, -.18))])
c.ground("dragon.14", lambda: skin2(2))
# limestone mountain: sheer block, vertical cracks, tree clumps on top and cliffs
def rock_mountain(k):
    r = _r(k + 20); D = [((0, 0), .74, 4.25), ((.38, .16), .46, 3.1), ((-.36, -.14), .50, 3.5), ((.05, -.44), .40, 2.2), ((-.12, .42), .42, 2.6)]
    if k == 1: D = [((-.20, 0), .58, 4.35), ((.36, .05), .48, 3.5), ((.05, .42), .40, 2.2), ((-.1, -.42), .44, 1.9), ((.55, -.3), .28, 1.5)]
    if k == 2: D = [((.1, .1), .80, 3.7), ((-.40, -.1), .44, 4.2), ((.42, -.32), .40, 2.6), ((-.1, -.5), .36, 1.7)]
    m = lambda P, N: (lambda q: mix_(q, V3(.30, .46, .26), ss(.40, .75, N[:, 2] + .7 * (fbm(P, 1.6, 9) - .5)) * ss(.3, .9, P[:, 2])))(mix_(mix_(V3(.34, .39, .44), V3(.80, .80, .74), np.clip(fbm(P * A(2.2, 2.2, .45), 1.5, k) * 1.9 - .45, 0, 1)), V3(.24, .30, .34), ss(.55, .05, P[:, 2]) * .7)); d = dict(color2=m, layer_=ROCKS, tso=.35, shine=.15, outline=.5); L = [curved_tube([(x, y, -.1), (x * .95, y * .95, h * .5), (x * .85, y * .85, h - w * .55)], [w * .92, w * 1.0, w * .62], k=.10, **d) for (x, y), w, h in D]
    def spikes(P): a = np.arctan2(P[:, 1], P[:, 0]); g = 1 - np.abs(2 * many(np.stack([np.cos(a) * 3.1, np.sin(a) * 3.1, P[:, 2] * .30], 1), 1.4, k) - 1); return .16 * (g ** 2 - .4) + .10 * (fbm(P * A(1, 1, 1.6), 2.6, k + 3) - .5) - .05 * ss(.12, .02, np.abs((P[:, 2] * .9 + .15 * sin(k)) % 1 - .5))
    M = [mesh_grid(L, .085, 1900, spikes=spikes)]; T = [((x * .85 + .05, y * .85, h - .02), (w * .66, w * .64, .20 + .10 * w)) for (x, y), w, h in D]
    for i in range(5): a = i * 2.4 + k; z = 1.0 + 2.4 * r.random(); T.append(((cos(a) * .66, sin(a) * .62, z), (.18, .18, .13)))
    M.append(leaf_canopy(T, 620, .19, .105, (.13, .30, .20), (.52, .70, .32), k, lullaby=.35, thunder_board=420)); return hidden(merge(M), .8, .6)
for k in range(3): c.ground(f"dragon.{15 + k}", lambda k=k: rock_mountain(k))
c.ground("dragon.18", lambda: merge([skin2(5), dual2(grass_tuft((.20, .40, .22), (.62, .80, .40), 9, 3, .40, .06, .5), (.1, .1, .42))]))
def shrine():
    DT = lambda P, N: mix_(V3(.38, .44, .46), V3(.76, .78, .74), np.clip(fbm(P, 1.1, 2) * 1.5 - .3 + .25 * N[:, 2], 0, 1)); L = [gold_coin([(0, -.3), (3.7, -.3), (3.62, .35), (3.3, .55), (3.15, .78), (0, .80)], DT, k=18, layer_=ROCKS, tso=.7), gold_coin([(0, .75), (2.65, .75), (2.60, 1.18), (2.45, 1.28), (0, 1.28)], DT, (0, .3, 0), 18, ROCKS, .4)]
    L += [vbox((0, 1.5, 1.62), (1.30, .50, .36), DT, .06, ROCKS, .3), vbox((0, 1.5, 2.02), (1.45, .60, .07), DT, .03, ROCKS, .3), tile_roof(5.6, 2.6, 4.05, .85, (.14, .30, .34), (.36, .62, .62), .4, row=.24, heat=(.22, .44, .46))]; L[-1] = dual2(L[-1], (0, 1.5, 0))
    for s in (1, -1): L += [pillar_(.14, .13, 2.85, LACQUER_RED, (s * 2.1, 1.5, 1.22), 12, shine=.9), gold_coin([(0, 0), (.24, 0), (.24, .10), (.17, .16), (0, .16)], DT, (s * 2.1, 1.5, 1.22), 12, ROCKS, .3), vbox((s * 2.1, .78, 3.42), (.20, .20, .24), (1, .80, .48), .06, PAPER, .5, e=(.85, .46, .14)), gold_coin([(0, .24), (.30, .22), (.12, .36), (0, .40)], (.50, .12, .08), (s * 2.1, .78, 3.42), 8, GO_), vbox((s * 2.1, .78, 3.16), (.16, .16, .03), (.50, .12, .08), .01, GO_)]
    L += [vbox((0, 1.5, 3.72), (2.35, .12, .14), LACQUER_RED, .03, GO_, .8), vbox((0, 1.36, 3.62), (.62, .05, .20), (.12, .20, .40), .02, GO_), vbox((0, 1.31, 3.62), (.50, .02, .11), (.98, .78, .34), .01, GOLD, e=(.24, .15, .03))]
    past = ((.95, .30, .20), (.98, .74, .24), (.62, .80, .30), (.95, .36, .24), (.98, .60, .24)); L.append(mesh_grid([blob((-1.0 + i * .5, 1.38, 2.22), (.18, .18, .165), color2=q, shine=.8, k=.005) for i, q in enumerate(past)] + [blob((-.75 + i * .5, 1.52, 2.24), (.16, .16, .15), color2=past[(i + 2) % 5], shine=.8, k=.005) for i in range(4)], .035, 1100)); L.append(gold_coin([(0, 0), (.16, 0), (.12, .06), (.21, .16), (.20, .27), (.16, .28), (0, .24)], (.98, .76, .32), (0, 1.05, 2.09), 16, GOLD, .8, shine=1)); L += [vbox((i * .06, 1.05, 2.54), (.012, .012, .24), (.86, .14, .12), .003, GO_) for i in (-1, 0, 1)]; return hidden(merge(L), 1.2, .6)
LACQUER_RED = (.84, .16, .12); c.ground("dragon.19", shrine)
def waterfall():
    m = lambda P, N: mix_(mix_(V3(.32, .38, .43), V3(.78, .78, .72), np.clip(fbm(P * A(1, 1, .4), .7, 2) * 1.8 - .4, 0, 1)), V3(.30, .46, .26), ss(.45, .8, N[:, 2] + .5 * (fbm(P, .7, 4) - .5))); d = dict(color2=m, layer_=ROCKS, tso=.5, shine=.15, outline=.5); L = [curved_tube([(s * 3.1, 0, -.4), (s * 3.0, .1, 3.4), (s * 2.5, 0, 6.6), (s * 1.1, 0, 8.5)], [1.55, 1.25, 1.1, .95], k=.5, **d) for s in (1, -1)] + [pipe([(-1.2, 0, 8.5), (1.2, 0, 8.5)], .85, k=.5, **d)]; M = [mesh_grid(L, .22, 2600, spikes=lambda P: .34 * ((1 - np.abs(2 * many(P * A(1, 1, .3), .9, 3) - 1)) ** 2 - .4))]; o = splitGeo(c.jolt("dragon.20"), False)
    M.append(leaf_canopy([((s * 1.6, -.1, 9.1), (1.4, 1.0, .55)) for s in (1, -1)] + [((s * 3.2, -.2, 6.2), (.8, .7, .5)) for s in (1, -1)], 420, .45, .24, (.13, .30, .20), (.52, .70, .32), 2, thunder_board=300))
    def f(u, w): return np.stack([(w - .5) * 3.9, -.15 - .62 * u * u + .10 * np.sin(w * 46) * (.3 + u), 8.1 - 8.3 * u], 1)
    M.append(dt(curved_eye(f, 16, 60, lambda P, N, u, w: mix_(V3(.52, .80, .92), V3(1, 1, 1), np.clip(ss(.45, .8, many(np.stack([w * 34, u * 2.2, u * 0], 1), 1., 3)) + ss(.8, 1., u) + ss(.10, .0, u) * .5, 0, 1)), (.05, .08, .09), .8, .5), 0)); q = M[-1]
    if q["n"][:, 1].mean() > 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
    M.append(cloud_mass([((x, -1.0 + .1 * sin(x * 5), .0), (.55, .5, .42)) for x in (-1.7, -.9, 0, .8, 1.6)], (.74, .90, .96), (1, 1, 1), .15, 500, .2, .08, 1.4, -.4, .5)); return merge(M)
c.ground("dragon.20", waterfall)
def boat():
    def g(P, N, *a): return mix_(V3(.36, .22, .13), V3(.68, .46, .27), np.clip(.25 + .35 * np.sin(P[:, 2] * 34) + fbm(P * A(1, .3, 3), 3.) * .7, 0, 1))
    def f(u, w): y = (u - .5) * 4.7; k = 1 - (np.abs(y) / 2.35) ** 2.4; a = (w - .5) * pi; return np.stack([np.sin(a) * .74 * np.maximum(.04, k), y, .54 + .42 * (np.abs(y) / 2.35) ** 3 - .72 * np.cos(a) * (.35 + .65 * k) * .8], 1)
    L = [board_(f, 26, 16, g, GO_, .5, .055), vbox((0, 0, .27), (.50, 1.6, .03), (.60, .43, .27), .01, GO_, .5)] + [vbox((0, y, .50), (.55 - .10 * abs(y), .09, .025), (.56, .38, .22), .01, GO_, .9) for y in (-1.15, 1.45)]
    L.append(board_(lambda u, w: (lambda a: np.stack([np.sin(a) * .70, .35 + (w - .5) * 1.8, .48 + np.cos(a) * .78], 1))((u - .5) * pi), 14, 22, lambda P, N, u, w: mix_(V3(.52, .38, .22), V3(.90, .76, .50), np.where(np.sin(w * 75) * np.sin(u * 60) > 0, .9, .35)), STRAW, .5, .04)); L += [mesh_grid([pipe([((-1) ** 0 * sin(a) * .72, .35 + y, .48 + cos(a) * .80) for a in np.linspace(-1.5, 1.5, 9)], .028, color2=(.55, .38, .20), layer_=GO_, k=.004) for y in (-.9, 0, .9)], .04, 420), pillar_(.030, .026, 1.55, (.45, .32, .2), (0, -1.9, .5), 7), vbox((0, -1.72, 2.02), (.02, .2, .02), (.45, .32, .2), .004), mesh_grid([blob((0, -1.56, 1.80), (.15, .15, .18), color2=(1, .72, .36), glow2=(.85, .44, .13), layer_=PAPER, k=.004)], .045, 220)]; return merge(L)
c.ground("dragon.21", boat); c.ground("dragon.22", boat)
c.ground("dragon.23", lambda: mountain_(74, 21, (.46, .58, .66), (.62, .74, .80), 12, 6, 3, .55, k=240)); c.ground("dragon.24", lambda: mountain_(60, 12, (.32, .46, .50), (.50, .64, .62), 9, 6, 6, .7, k=240))
# ---- Thuồng Luồng (water serpent)
G1, G2, G3, GB, VC = (.38, .70, .44), (.12, .34, .30), (.70, .90, .50), (.98, .90, .64), (.96, .50, .28)
def serpent_body(P, N, z, th=None):
    q = mix_(V3(*G1), V3(*G2), np.clip(.30 + .55 * ss(-.2, .8, N[:, 1]) + .7 * (fbm(P, 2.6, 2) - .5), 0, 1)); d, i = voronoi(P * A(1, 1, .8), 6.5, 3); q = mix_(q, V3(*G3), ss(.012, .035, d) * ss(.10, .05, d) * .35 * (i > .35)); return q
def neck_segment(i):
    LC = .46; radiusN = lambda u: .56 - .18 * u; r, r1 = radiusN(i / 8), radiusN((i + 1) / 8)
    def f(u, w): z = -.13 + (LC + .24) * u; a = w * tau; q = (r + (r1 - r) * np.clip(z / LC, 0, 1)) * (1 + .010 * np.cos((z / LC) * tau * 2)) * np.where((u < .05) | (u > .95), .94, 1); return np.stack([np.sin(a) * q, -np.cos(a) * q, z], 1)
    def m(P, N, u, w): b = ss(-.42, -.52, N[:, 1]); v = ss(.80, .97, np.cos((P[:, 2] + .03) / LC * tau * 3) * .5 + .5); return mix_(serpent_body(P + A(0, 0, i * LC), N, P[:, 2]), mix_(V3(*GB), V3(.74, .56, .32), v), b)
    a = curved_eye(f, 26, 72, m, (0, 0, 0), .8, 1); V = []
    for j in range(3): z = -.02 + j * .155; V.append(curved_tube([(0, r * .84, z), (0, r * 1.28, z + .13), (0, r * 1.42, z + .34)], [.085, .070, .006], color2=lambda P, N: mix_(V3(*VC), V3(1, .80, .42), ss(r * .95, r * 1.4, P[:, 1])), flatten=None, k=.02, shine=.5, layer_=FLESH) if False else curved_tube([(0, r * .84, z), (0, r * 1.28, z + .13), (0, r * 1.42, z + .34)], [.085, .070, .006], color2=lambda P, N: mix_(V3(*VC), V3(1, .80, .42), ss(r * .95, r * 1.4, P[:, 1])), k=.02, shine=.5, layer_=FLESH))
    return merge([dt(a, SCALES), dual2(mesh_grid(V, .026, 700), s=(.55, 1, 1))])
for i in range(8): c.ground(f"watersnake.{i}", lambda i=i: neck_segment(i))
def serpent_head():
    def m(P, N): x, y, z = P.T; q = mix_(serpent_body(P, N, z), V3(*G2), ss(.35, .6, z) * .6); q = mix_(q, V3(*G3), ss(-.55, -.9, y) * ss(.1, .2, z) * .5); return mix_(q, V3(*GB), ss(.05, .0, z - .02 * np.cos(x * 5)))
    d = dict(color2=m, **scales); L = [blob((0, .02, .20), (.53, .50, .41), k=.05, **d), pipe([(0, -.10, .15), (0, -.50, .11), (0, -.80, .10)], [.40, .33, .25], flatten=((0, 0, 1), 1.45), k=.12, **d)] + thread2([blob((.30, -.20, .47), (.22, .22, .22), k=.08, **d), blob((.16, -.92, .20), (.095, .090, .070), k=.06, **d), blob((.15, -1.0, .215), (.038, .040, .030), k=.02, cyl=True), curved_tube([(.15, -.36, .735), (.33, -.40, .775), (.52, -.24, .70)], [.035, .055, .025], k=.04, **d), blob((.40, -.08, .10), (.17, .24, .17), k=.08, **d)])
    M = [assemble(L, .024, 9000, tumble=2, lmin=.009)]
    for s in (1, -1):
        p = (s * .325, -.385, .515); M += [mat9(p, .185, .195, .100, (1, .80, .22), 1, rotate_=s * .42, flipOver=1), mesh_grid([eyelid_(p, .190, .196, s * .42, R=.026, a0=.0, a1=2.8, thread=.10, s=s, color2=(.08, .16, .14), tail2=.35)], .014, 400)]
        M.append(mesh_grid([curved_tube([(s * .26, -.84, .10), (s * .60, -.98, .10), (s * .84, -.84, -.14), (s * .98, -.68, -.05)], [.040, .032, .020, .004], color2=lambda P, N: mix_(V3(*VC), V3(1, .84, .46), ss(.4, .95, np.abs(P[:, 0]))), layer_=LONG_, k=.006)], .018, 700))
        def vf(u, w, s=s): g = (w - .5) * 1.9 + .15; r = .10 + u * (.62 + .10 * np.cos((w - .5) * tau * 3)); return np.stack([s * (.42 + np.cos(g) * r * .85), .06 + .26 * u + .07 * np.sin(w * tau * 3) * u, .18 + np.sin(g) * r * .80], 1)
        M.append(board_(vf, 9, 30, lambda P, N, u, w: mix_(mix_(V3(*VC), V3(1, .82, .44), u), V3(.72, .24, .18), ss(.6, .95, np.cos((w - .5) * tau * 6) * .5 + .5) * .55), FLESH, .5, .02, .6, .8))
    R = []
    for i in range(-3, 4): R.append(pipe([(i * .085, -.93 + .013 * i * i, .02), (i * .088, -.94 + .013 * i * i, -.10 - .05 * (abs(i) == 2))], [.030, .004], color2=(1, .98, .88), shine=1, layer_=GLAZE, k=.003))
    M.append(mesh_grid(R, .013, 600)); B = [((sin(a) * .30, .22, .26 + cos(a) * .22), (sin(a) * .52, .50, .28 + cos(a) * .40), (sin(a) * .66, .82, .22 + cos(a) * .46)) for a in np.linspace(-1.9, 1.9, 11)]; M.append(mesh_grid(pump(B, .085, (.80, .30, .20), (1, .78, .40), k=.03), .026, 2200)); return hidden(merge(M), .6, .55)
c.ground("watersnake.8", serpent_head)
def serpent_jaw():
    d = dict(color2=lambda P, N: mix_(V3(*GB), V3(.86, .34, .36), ss(.2, .6, N[:, 2]) * ss(-.09, -.03, P[:, 2])), shine=.7, layer_=SCALES, outline=.8); L = [pipe([(0, .02, -.06), (0, -.40, -.07), (0, -.66, -.06)], [.36, .32, .20], flatten=((0, 0, 1), 2.6), k=.05, **d)]; T = [pipe([(x, -.70 + 1.1 * x * x, -.03), (x, -.71 + 1.1 * x * x, .07)], [.024, .004], color2=(1, .98, .88), shine=1, layer_=GLAZE, k=.003) for x in (-.24, -.14, .14, .24)]; return merge([mesh_grid(L, .020, 1700), mesh_grid(T, .012, 260), mesh_grid([pipe([(0, -.10, .0), (0, -.52, .02), (0, -.68, .05)], [.10, .085, .03], flatten=((0, 0, 1), 2.2), color2=(.95, .42, .46), layer_=FLESH, shine=.8, k=.01)], .018, 420)])
c.ground("watersnake.9", serpent_jaw)
def serpent_horn(thread=True):
    m = lambda P, N: mix_(V3(.40, .25, .15), V3(.78, .56, .36), np.clip(fbm(P * A(3, 3, .8), 5.) * 1.4 - .35 + .4 * ss(.4, 1.2, P[:, 2]), 0, 1)); d = dict(color2=m, shine=.25, layer_=GO_, tso=.1); L = thread2([curved_tube([(.16, .10, -.06), (.33, .18, .40), (.30, .30, .84), (.47, .34, 1.18)], [.105, .080, .058, .016], k=.03, **d), curved_tube([(.325, .20, .44), (.50, .16, .58), (.66, .16, .78)], [.058, .044, .012], k=.04, **d), curved_tube([(.30, .28, .80), (.20, .32, .98), (.12, .30, 1.14)], [.044, .034, .010], k=.04, **d)]); M = [mesh_grid(L, .021, 2100, spikes=lambda P: .010 * (fbm(P * A(2, 2, .5), 9.) - .5))]; r = _r(4); P0, D, U = [], [], []
    for s in (1, -1):
        for q in ((.66, .16, .80), (.48, .34, 1.20), (.13, .30, 1.15), (.40, .33, 1.0)):
            for j in range(7): a = j * 2.4; P0.append((s * q[0], q[1], q[2] - .02)); D.append((cos(a), sin(a), .5 + .5 * r.random())); U.append((-cos(a) * .3, -sin(a) * .3, 1))
    n = len(P0); M.append(leaf_blade(P0, D, U, r.uniform(.12, .2, n), r.uniform(.06, .09, n), (.26, .46, .20), (.66, .84, .36), .3, None, 3, FLAG_COLORS, .3)); return merge(M + ([mesh_grid([torus((0, 0, -.02), .405, .034, color2=(.88, .16, .12), layer_=ROLES_, k=.01), curved_tube([(.34, -.24, -.04), (.42, -.28, -.14), (.41, -.26, -.27)], [.03, .034, .02], color2=(.88, .16, .12), layer_=ROLES_, k=.02), curved_tube([(.32, -.25, -.04), (.33, -.31, -.14), (.30, -.31, -.24)], [.03, .034, .02], color2=(.88, .16, .12), layer_=ROLES_, k=.02)], .017, 1100)] if thread else []))
c.ground("watersnake.10", serpent_horn)
def serpent_back(i):
    r = .52 - .08 * i
    def f(u, w): a = (u - .5) * pi; g = w * tau; return np.stack([np.cos(g) * r, np.sin(a) * .85, np.cos(a) * .72 - .45 + np.sin(g) * r], 1)
    def m(P, N, u, w): b = ss(-.5, -.75, np.sin(w * tau)); return mix_(serpent_body(P[:, [0, 2, 1]], N[:, [0, 2, 1]], 0), V3(*GB), b)
    B = []
    for j in range(5): a = (-.62 + .31 * j); y, z = sin(a) * .85, cos(a) * .72 - .45 + r; B.append(curved_tube([(0, y, z - .06), (0, y + .12, z + .20), (0, y + .34, z + .30)], [.11, .085, .008], color2=lambda P, N: mix_(V3(*VC), V3(1, .82, .44), ss(.4, 1.0, P[:, 2])), layer_=FLESH, shine=.5, k=.02))
    return merge([dt(curved_eye(f, 26, 60, m, (0, 0, 0), .8, 1), SCALES), dual2(mesh_grid(B, .032, 700), s=(.55, 1, 1))])
for i in range(3): c.ground(f"watersnake.{11 + i}", lambda i=i: serpent_back(i))
def serpent_tail():
    L = [curved_tube([(0, -.1, -.6), (0, .25, .4), (0, .1, 1.15)], [.27, .19, .10], k=.03, color2=lambda P, N: serpent_body(P, N, 0), **scales)]; M = [mesh_grid(L, .030, 1500)]
    for s in (1, -1): M.append(board_(lambda u, w, s=s: np.stack([s * .92 * u * np.sin(pi * (.16 + .74 * w)) * (1 + .08 * np.cos(w * tau * 3)), .1 + .16 * u + .05 * np.sin(w * tau * 3) * u, .92 + 1.25 * (w - .16) * (.35 + u)], 1), 9, 26, lambda P, N, u, w: mix_(mix_(V3(*VC), V3(1, .82, .44), u), V3(.72, .24, .18), ss(.6, .95, np.cos(w * tau * 6) * .5 + .5) * .5), FLESH, .5, .02, .6, .8))
    return merge(M)
c.ground("watersnake.14", serpent_tail)
# ---- Headless rain god
def layer_cd(tintColor, g, i, m): return (GOLD, .7) if tintColor[0] > .85 and tintColor[2] < .5 and tintColor[1] > .5 else (GO_, .1) if tintColor[0] < .62 and tintColor[2] < .3 else (ROLES_, .5)
c.person("beheaded", stone2=(.92, .78, .68), head2=None, leg=("second", (.30, .30, .42)), lightLamps=.9, b=(2, 6), add_layer=layer_cd, crease=.018)
# ---- Cloud Curtain
gray_ = [((.36 + .055 * i, .45 + .055 * i, .62 + .055 * i), (.76 + .055 * i, .84 + .038 * i, .94 + .015 * i)) for i in range(5)]
def cloud_layer(l, j):
    q = c.jolt(f"clogCloud.{2 * l + j}"); T = splitGeo(q); D, R = [], []
    for i, m in enumerate(T):
        v = m["v"]; a, b = v.min(0), v.max(0)
        if len(m["hoop"]) == 0 and i < 17: D.append(((a + b) / 2, (b - a) / 2))
        else: D.append(((a + b) / 2 * A(1, 1, 0) + A(0, 0, b[2] - .42), (.30, .24, .40))); R.append((a, b))
    c1, c2 = gray_[l]; M = [cloud_mass(D, c1, c2, .105, 6500, .24, .10, 1.5, -2.6, 2.4, (0, 0, 0))]; mm = lambda P, N: mix_(np.array(c1, F) * .9, np.array(c2, F) * .92, ss(-3., -1.8, P[:, 2])); W = [tum(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1.75), ((a[0] + b[0]) / 2 + .1, 0, a[2]), .22, color2=mm, k=.10, shine=.05, outline=1.1) for a, b in R]
    if W: M.append(dt(mesh_grid(W, .08, 900), 0))
    return hidden(merge(M), .9, .5)
for l in range(5):
    for j in range(2): c.ground(f"clogCloud.{2 * l + j}", lambda l=l, j=j: cloud_layer(l, j))
def eye_mm():
    M = []
    for s in (1, -1): p = (s * .47, -.05, .22); M += [mat9(p, .215, .265, .11, (.34, .62, .98), 0, rotate_=s * .18, flipOver=1), mesh_grid([eyelid_(p, .222, .268, s * .18, R=.030, a0=.15, a1=2.9, thread=.12, s=s, color2=(.10, .14, .28), tail2=.3)], .015, 420)]
    return merge(M)
c.ground("clogCloud.12", eye_mm); c.ground("clogCloud.14", lambda: material_(c.jolt("clogCloud.14"), 0)); c.ground("clogCloud.18", lambda: kitten(True)); c.ground("clogCloud.19", lambda: kitten(False))
def fish():
    def m(P, N): x, y, z = P.T; q = mix_(V3(1, .52, .14), V3(1, .76, .30), np.clip(.5 - .7 * z / .25 + .4 * (fbm(P, 9.) - .5), 0, 1)); q = mix_(q, V3(1, .94, .78), ss(-.08, -.14, z)); return mix_(q, V3(1, .97, .90), (np.abs(y + .18) < .035) * 1. + (np.abs(y - .12) < .028) * 1.)
    d = dict(color2=m, shine=.95, layer_=SCALES, glow2=(.08, .03, .01)); L = [curved_tube([(0, -.50, 0), (0, -.30, 0), (0, .0, 0), (0, .30, 0), (0, .48, 0)], [.07, .19, .24, .11, .05], k=.02, **d)]; M = [dual2(mesh_grid(L, .021, 1400), s=(.78, 1, 1))]
    for s in (1, -1): M += [mat9((s * .118, -.375, .055), .042, .046, .03, (.98, .72, .2), 0, rotate_=s * 1.1, flipOver=1, n=14), board_(lambda u, w, s=s: np.stack([s * .40 * u * (.25 + w * .8), .44 + .52 * w * (.4 + u), .06 * np.sin(w * 9) * u], 1), 6, 12, lambda P, N, u, w: mix_(V3(1, .60, .20), V3(1, .93, .70), u), FLESH, .5, .008), board_(lambda u, w, s=s: np.stack([s * (.14 + .26 * u), -.14 + .24 * w + .14 * u, -.06 - .12 * u], 1), 5, 8, lambda P, N, u, w: mix_(V3(1, .60, .20), V3(1, .93, .70), u), FLESH, .5, .008)]
    M.append(board_(lambda u, w: np.stack([0 * u, -.18 + .48 * w + .10 * u, .20 + .24 * u * np.sin(pi * w)], 1), 6, 14, lambda P, N, u, w: mix_(V3(1, .60, .20), V3(1, .93, .70), u), FLESH, .5, .010)); return merge(M)
c.ground("clogCloud.20", fish)
c.automatic("clogCloud", lambda tintColor, g, i, m: (0, .5) if tintColor[2] > tintColor[0] * 1.02 and tintColor[0] > .4 else (ROLES_, .5), faces_=1800, mn=60); c.automatic("dragon", color_layer((ROLES_, .5), addFoe=lambda tintColor, g, i, m: (FLESH, .5) if abs(tintColor[0] - .9) < .03 and abs(tintColor[1] - .66) < .04 else (STRAW, .5) if abs(tintColor[0] - .82) < .08 and abs(tintColor[2] - .47) < .09 and tintColor[0] > tintColor[1] > .6 else None), faces_=2200, mn=74)
c.rush()
