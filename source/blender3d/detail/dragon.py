import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("dragon")
L1, L2, L3, BUNG, BOM, BOM2, SG, SG2 = (.36, .82, .90), (.13, .46, .70), (.62, .95, .92), (1, .95, .80), (.96, .99, 1), (.50, .78, .95), (1, .76, .30), (1, .95, .72)
vay = dict(bong=.75, vien=1, lop=VAY); lg = loang_(L2, L1, 4.)
def tren_(P, N): return tron(V3(*L1), V3(*L2), np.clip(.15 + .75 * ss(.2, 1., N[:, 2]) + .5 * (fbm(P, 5., 1) - .5), 0, 1))
# ---- baby dragon head
def dau():
    def mau(P, N):
        x, y, z = P.T; ax = np.abs(x); q = tron(V3(*L1), V3(*L2), np.clip(.70 * ss(.34, .56, z) + .5 * ss(.0, .3, y) * ss(.1, .3, z) + .35 * (fbm(P, 6., 2) - .5), 0, 1)); q = tron(q, V3(*L3), np.exp(-kc(np.stack([ax, y, z], 1), (.16, -.33, .40), (.13, .10, .05)) ** 2) * .8)
        q = tron(q, V3(*BUNG), np.maximum(ss(.022, -.022, z - .040 - .14 * ax + .10 * ss(-.35, -.5, y)) * ss(.24, .05, y), 0)); return tron(q, V3(1, .58, .60), np.exp(-kc(np.stack([ax, y, z], 1), (.30, -.27, .12), .062) ** 2) * .65)
    d = dict(mau=mau, **vay); L = [bau((0, .03, .245), (.425, .385, .350), k=.02, **d), bau((0, -.30, .115), (.225, .20, .135), k=.10, **d), bau((0, -.445, .095), (.185, .130, .108), k=.06, **d), bau((0, -.35, -.055), (.150, .15, .055), k=.05, **d)] + soi([bau((.24, -.10, .10), (.18, .21, .16), k=.08, **d), bau((.085, -.505, .175), (.060, .062, .046), k=.035, **d), bau((.085, -.560, .185), (.022, .026, .018), k=.014, tru=True), bau((.165, -.285, .415), (.110, .050, .036), k=.05, **d), ongcong([(0, -.578, .022), (.07, -.560, .008), (.15, -.47, .022), (.215, -.36, .058)], .0085, tru=True, k=.014)])
    M = [dung(L, .0140, 8500, lan=2, lmin=.005), luoi(soi([bau((.085, -.545, .182), (.020, .020, .015), mau=(.06, .22, .32), k=.003), ong([(.105, -.512, .012), (.108, -.518, -.032)], [.018, .003], mau=(1, 1, .96), bong=1, lop=MEN, k=.002)]), .007, 260)]
    # mane tufts around cheeks and nape, ear fins
    B = []
    for r_, n_, l0, y0 in ((.375, 9, .34, .10), (.350, 9, .40, .20)):
        for i in range(n_):
            a = (i - (n_ - 1) / 2) * .40 + (.18 if y0 > .15 else 0); X, Z = sin(a), cos(a); l = l0 * (.80 + .35 * abs(sin(a * 1.3 + 1))) * (1 if abs(a) > .5 else .82); p = A(X * r_, y0, .235 + Z * r_ * .86); B.append((p - A(X, 0, Z) * .05, p + A(X * l * .45, .10, Z * l * .35), p + A(X * l * .85, .26 + .1 * (y0 > .15), Z * l * .55 - .06 * abs(X) + .02)))
    M.append(luoi(bom(B, .078, BOM2, BOM, k=.02), .0165, 4200))
    for s in (1, -1):
        def vf(u, w, s=s): g = (w - .5) * 1.75 + .12; r = .06 + u * (.40 + .07 * np.cos((w - .5) * tau * 2.5)) * (1 - .25 * np.abs(w - .5)); return np.stack([s * (.33 + np.cos(g) * r * .92), .02 + .16 * u + .05 * np.sin(w * tau * 2.5) * u, .13 + np.sin(g) * r], 1)
        M.append(tam_(vf, 9, 26, lambda P, N, u, w: tron(tron(V3(1, .70, .40), V3(1, .92, .66), u), V3(.95, .48, .34), ss(.55, .95, np.cos((w - .5) * tau * 5) * .5 + .5) * .55), THIT, .5, .012, .6, .8))
    return khuat(gop(M), .3, .55)
c.dat("dragon.0", dau); E = mat_con((1., .64, .16), 0, .120, .146); c.dat("dragon.1", lambda: E(1)); c.dat("dragon.2", lambda: E(-1))
def tai(s): return doi(lat(la_tai(.24, .070, .03, .02, L1, (1, .74, .66), ch=L2, cong=1.4), 1), (s * .02, .02, -.06), (0, s * .95, 0))
c.dat("dragon.3", lambda: tai(-1)); c.dat("dragon.4", lambda: tai(1))
def sung_rau():
    def m(P, N): return tron(tron(V3(*SG), V3(*SG2), ss(.62, 1.02, P[:, 2])), V3(.72, .44, .16), ss(.72, .50, P[:, 2]) * .45 + .18 * (np.sin(P[:, 2] * 85) > .6) * ss(.95, .8, P[:, 2]))
    d = dict(mau=m, bong=.95, vien=.7, lop=MEN); L = soi([ongcong([(.14, .06, .50), (.20, .17, .72), (.25, .36, .88), (.21, .54, 1.08)], [.070, .058, .044, .008], k=.02, **d), ongcong([(.215, .24, .78), (.32, .24, .88), (.36, .30, 1.00)], [.044, .034, .006], k=.03, **d), ongcong([(.245, .40, .92), (.33, .48, .98), (.35, .52, 1.08)], [.034, .026, .005], k=.03, **d)]); R = []
    for s in (1, -1): R.append(luoi([ongcong([(s * .15, -.515, .085), (s * .34, -.64, .15), (s * .54, -.55, .02), (s * .72, -.42, .12), (s * .80, -.36, .24)], [.024, .021, .016, .010, .003], mau=lambda P, N: tron(V3(*SG), V3(*SG2), ss(.2, .7, np.abs(P[:, 0]))), bong=.8, lop=LONG_, k=.004)], .0095, 700))
    B = [((x, -.42, -.06), (x * 1.5, -.46, -.16), (x * 1.2 + .02, -.40, -.30 + abs(x) * .9)) for x in (-.09, -.045, 0, .045, .09)]; return khuat(gop([luoi(L, .0115, 2600), luoi(bom(B, .034, BOM2, BOM, k=.012), .0095, 900)] + R), .25, .5)
c.dat("dragon.5", sung_rau)
def tay():
    d = dict(mau=tren_, **vay); L = [ongcong([(.20, -.02, .55), (.35, -.10, .43), (.31, -.32, .40)], [.092, .078, .056], k=.03, **d), bau((.315, -.355, .400), (.062, .062, .048), k=.03, **d)]
    for i in (-1, 0, 1): L += [ongcong([(.315 + i * .034, -.37, .405), (.315 + i * .055, -.435, .415), (.315 + i * .058, -.462, .385)], [.028, .026, .020], k=.010, **d), ong([(.315 + i * .058, -.462, .388), (.315 + i * .062, -.490, .345)], [.017, .003], k=.004, mau=SG2, lop=MEN, bong=1)]
    B = [((.33 + .03 * j, -.08 + .05 * j, .44), (.42 + .03 * j, .02 + .05 * j, .44), (.50 + .03 * j, .14 + .05 * j, .50 - .05 * j)) for j in range(3)]; return gop([luoi(soi(L), .0115, 2300), luoi(soi(bom(B, .034, BOM2, BOM, k=.012)), .012, 700)])
c.dat("dragon.6", tay)
def bom_lung():
    B = []
    for i in range(8):
        z = .80 - .095 * i
        for x in (-.05, .05, 0): B.append(((x, .14, z), (x * 1.7, .31, z + .05), (x * 2.0, .43 - .05 * abs(x) * 10, z - .02 - .05 * (x == 0))))
    return luoi(bom(B, .068, BOM2, BOM, k=.035), .0125, 2400)
c.dat("dragon.7", bom_lung)
if c.can("dragon.da"):
    B = Than(); m = lambda P, N: (lambda b: tron(tron(tren_(P, N), V3(*BUNG), b), V3(.90, .74, .50), b * ss(.80, .97, np.sin(P[:, 2] * 62) * .5 + .5)))(ss(.17, .14, np.abs(P[:, 0])) * ss(-.03, -.08, P[:, 1])); B.than([((0, .10, .225), (.275, .270, .240)), ((0, .05, .40), (.225, .220, .21)), ((0, -.01, .53), (.200, .190, .172))], m, **vay); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.165, .150], mau=m, xuong="than", k=.10, **vay)); c.da(dung(B.L, .0135, 5000, None, 2, .007, .09, 14000))
# cloud transformation
def dau_may():
    D = [((0, .06, .24), (.56, .50, .46)), ((-.33, .0, .54), (.27, .26, .25)), ((.02, .04, .68), (.33, .30, .30)), ((.36, .06, .48), (.29, .28, .27)), ((-.47, .08, .22), (.26, .27, .25)), ((.48, .10, .16), (.26, .26, .24)), ((0, -.18, .20), (.50, .44, .40)), ((-.25, .1, -.08), (.27, .27, .2)), ((.25, .1, -.08), (.27, .27, .2)), ((0, .42, .3), (.36, .3, .32))]; M = [may_khoi(D, (.60, .72, .88), (.98, .99, 1), .030, 5200, .07, .022, 3.4, -.3, 1.)]
    for s in (1, -1): p = (s * .185, -.590, .27); M += [mat9(p, .098, .135, .06, (.30, .62, .95), 0, xoay=s * .30, lat=1), luoi([bau((s * .345, -.535, .11), (.070, .028, .040), mau=(1, .70, .74), k=.004)], .011, 150)]
    M.append(luoi([ongcong([(-.05, -.622, .125), (0, -.632, .105), (.05, -.622, .125)], [.004, .010, .004], mau=(.30, .36, .55), k=.003)], .006, 160)); return khuat(gop(M), .3, .4)
c.dat("dragon.8", dau_may); c.dat("dragon.9", lambda: may_khoi([((cos(i * 2.4) * .20, sin(i * 2.4) * .20 + .03, .06 + .085 * i), (.28, .28, .25)) for i in range(9)], (.60, .72, .88), (.98, .99, 1), .030, 3200, .06, .022, 3.4, -.1, .95))
# chaining body segment: stretched along y five times the width, so remap coordinates
def khuc():
    s = A(1, 1.45, 1)      # the drawn segment is squashed in y by .20/.29
    def f(u, w):
        a = w * tau; g = u * 2 - 1; e = np.clip((np.abs(g) - .72) / .28, 0, 1); y = np.sign(g) * (np.minimum(np.abs(g) / .72, 1) * .86 + .62 * np.sin(e * pi / 2)); r = np.maximum(np.cos(e * pi / 2), .02); return np.stack([np.sin(a) * r, y, np.cos(a) * r * .98], 1)
    def m(P, N, u, w):
        z = P[:, 2]; q = tron(V3(*L1), V3(*L2), np.clip(ss(.15, 1., z) * .9 + .4 * (fbm(P * A(1, .7, 1), 2.4, 1) - .5), 0, 1)); a = np.arctan2(P[:, 0], z) * 6.0 / pi * 1.5; hg = np.floor(P[:, 1] * 1.02 + .5); t = P[:, 1] * 1.02 + .5 - hg; e = (a + .5 * (hg % 2)) % 1 - .5; ria = ss(.10, .02, np.abs(np.hypot(e * 1.5, t - .15) - .62)); q = tron(q, V3(*L3), ria * .55 * ss(-.4, -.1, z)); b = ss(-.40, -.50, z); vach = ss(.86, .97, np.cos(P[:, 1] * tau * .98) * .5 + .5); return tron(q, tron(V3(*BUNG), V3(.88, .70, .44), vach * .8), b)
    M = [dt(mat_cong(f, 20, 44, m, (0, 0, 0), .85, 1), 0)]; B = []
    for j, (x, y0, h) in enumerate(((0, -.70, .62), (-.12, -.25, .55), (.12, -.10, .55), (0, .30, .66), (-.10, .62, .5), (.10, .70, .5))): B.append(((x, y0, .84), (x * 1.6, y0 + .50, .92 + h * .62), (x * 2.2, y0 + 1.35, .92 + h * .72)))
    M.append(luoi(bom(B, .17, BOM2, BOM, k=.05), .078, 700)); return gop(M)
c.dat("dragon.10", khuc)
def chum():
    B = []; r = np.random.default_rng(3)
    for i in range(13): a = (i - 6) / 6; z = .30 * sin(i * 2.1); l = 1.95 - .85 * abs(a) ** 1.4 + .15 * r.random(); B.append(((a * .16, -.30, z * .4), (a * .75, .62 * l * .6, z * 1.2), (a * 1.02, l, z + .34 * cos(a * 2))))
    return luoi([ong([(0, -.55, 0), (0, .1, 0)], [.34, .22], mau=L1, k=.1, **vay)] + bom(B, .20, BOM2, BOM, k=.05), .040, 3200)
c.dat("dragon.11", chum)
c.dat("dragon.12", lambda: dt(luoi([ong([(0, 0, -.08), (0, 0, .34)], [.135, .006], mau=lambda P, N: tron(V3(.42, .78, 1), V3(.92, 1, 1), np.clip(.5 - .5 * N[:, 1] + .3 * N[:, 2], 0, 1)), sang=(.10, .24, .34), bong=1, k=.03)], .022, 420), MEN))
def song():
    q = c.lay("dragon.13"); m = chat_(q, MEN, .5); T = tach(q, False); x = dt(T[0]["goc"], MEN); D = [((i * .13, -.44 + .013 * i * i, .92 - .030 * abs(i) + .03 * sin(i * 3)), (.12, .12, .11)) for i in range(-6, 7)]; return gop([x, may_khoi(D, (.70, .92, 1), (1, 1, 1), .034, 900, .04, .02, 4., .7, 1.05, (.08, .12, .14))])
c.dat("dragon.13", song)
da2 = lambda s: gop([hon_da((.82, .76, .62), (.26, .32, .36), (.62, .66, .62), s, 520, .75), doi(hon_da((.46, .42, .36), (.26, .32, .36), (.60, .64, .60), s + 3, 260, .75), (.52, .20, -.18))])
c.dat("dragon.14", lambda: da2(2))
# limestone mountain: sheer block, vertical cracks, tree clumps on top and cliffs
def nui_da(k):
    r = _r(k + 20); D = [((0, 0), .74, 4.25), ((.38, .16), .46, 3.1), ((-.36, -.14), .50, 3.5), ((.05, -.44), .40, 2.2), ((-.12, .42), .42, 2.6)]
    if k == 1: D = [((-.20, 0), .58, 4.35), ((.36, .05), .48, 3.5), ((.05, .42), .40, 2.2), ((-.1, -.42), .44, 1.9), ((.55, -.3), .28, 1.5)]
    if k == 2: D = [((.1, .1), .80, 3.7), ((-.40, -.1), .44, 4.2), ((.42, -.32), .40, 2.6), ((-.1, -.5), .36, 1.7)]
    m = lambda P, N: (lambda q: tron(q, V3(.30, .46, .26), ss(.40, .75, N[:, 2] + .7 * (fbm(P, 1.6, 9) - .5)) * ss(.3, .9, P[:, 2])))(tron(tron(V3(.34, .39, .44), V3(.80, .80, .74), np.clip(fbm(P * A(2.2, 2.2, .45), 1.5, k) * 1.9 - .45, 0, 1)), V3(.24, .30, .34), ss(.55, .05, P[:, 2]) * .7)); d = dict(mau=m, lop=DA_, tso=.35, bong=.15, vien=.5); L = [ongcong([(x, y, -.1), (x * .95, y * .95, h * .5), (x * .85, y * .85, h - w * .55)], [w * .92, w * 1.0, w * .62], k=.10, **d) for (x, y), w, h in D]
    def gai(P): a = np.arctan2(P[:, 1], P[:, 0]); g = 1 - np.abs(2 * nhieu(np.stack([np.cos(a) * 3.1, np.sin(a) * 3.1, P[:, 2] * .30], 1), 1.4, k) - 1); return .16 * (g ** 2 - .4) + .10 * (fbm(P * A(1, 1, 1.6), 2.6, k + 3) - .5) - .05 * ss(.12, .02, np.abs((P[:, 2] * .9 + .15 * sin(k)) % 1 - .5))
    M = [luoi(L, .085, 1900, gai=gai)]; T = [((x * .85 + .05, y * .85, h - .02), (w * .66, w * .64, .20 + .10 * w)) for (x, y), w, h in D]
    for i in range(5): a = i * 2.4 + k; z = 1.0 + 2.4 * r.random(); T.append(((cos(a) * .66, sin(a) * .62, z), (.18, .18, .13)))
    M.append(tan_la(T, 620, .19, .105, (.13, .30, .20), (.52, .70, .32), k, ru=.35, tam_loi=420)); return khuat(gop(M), .8, .6)
for k in range(3): c.dat(f"dragon.{15 + k}", lambda k=k: nui_da(k))
c.dat("dragon.18", lambda: gop([da2(5), doi(bui_co((.20, .40, .22), (.62, .80, .40), 9, 3, .40, .06, .5), (.1, .1, .42))]))
def mieu():
    DT = lambda P, N: tron(V3(.38, .44, .46), V3(.76, .78, .74), np.clip(fbm(P, 1.1, 2) * 1.5 - .3 + .25 * N[:, 2], 0, 1)); L = [tienv([(0, -.3), (3.7, -.3), (3.62, .35), (3.3, .55), (3.15, .78), (0, .80)], DT, k=18, lop=DA_, tso=.7), tienv([(0, .75), (2.65, .75), (2.60, 1.18), (2.45, 1.28), (0, 1.28)], DT, (0, .3, 0), 18, DA_, .4)]
    L += [hopv((0, 1.5, 1.62), (1.30, .50, .36), DT, .06, DA_, .3), hopv((0, 1.5, 2.02), (1.45, .60, .07), DT, .03, DA_, .3), mai_ngoi(5.6, 2.6, 4.05, .85, (.14, .30, .34), (.36, .62, .62), .4, hang=.24, nong=(.22, .44, .46))]; L[-1] = doi(L[-1], (0, 1.5, 0))
    for s in (1, -1): L += [tru_(.14, .13, 2.85, SON_, (s * 2.1, 1.5, 1.22), 12, bong=.9), tienv([(0, 0), (.24, 0), (.24, .10), (.17, .16), (0, .16)], DT, (s * 2.1, 1.5, 1.22), 12, DA_, .3), hopv((s * 2.1, .78, 3.42), (.20, .20, .24), (1, .80, .48), .06, GIAY, .5, e=(.85, .46, .14)), tienv([(0, .24), (.30, .22), (.12, .36), (0, .40)], (.50, .12, .08), (s * 2.1, .78, 3.42), 8, GO_), hopv((s * 2.1, .78, 3.16), (.16, .16, .03), (.50, .12, .08), .01, GO_)]
    L += [hopv((0, 1.5, 3.72), (2.35, .12, .14), SON_, .03, GO_, .8), hopv((0, 1.36, 3.62), (.62, .05, .20), (.12, .20, .40), .02, GO_), hopv((0, 1.31, 3.62), (.50, .02, .11), (.98, .78, .34), .01, KIM, e=(.24, .15, .03))]
    qua = ((.95, .30, .20), (.98, .74, .24), (.62, .80, .30), (.95, .36, .24), (.98, .60, .24)); L.append(luoi([bau((-1.0 + i * .5, 1.38, 2.22), (.18, .18, .165), mau=q, bong=.8, k=.005) for i, q in enumerate(qua)] + [bau((-.75 + i * .5, 1.52, 2.24), (.16, .16, .15), mau=qua[(i + 2) % 5], bong=.8, k=.005) for i in range(4)], .035, 1100)); L.append(tienv([(0, 0), (.16, 0), (.12, .06), (.21, .16), (.20, .27), (.16, .28), (0, .24)], (.98, .76, .32), (0, 1.05, 2.09), 16, KIM, .8, bong=1)); L += [hopv((i * .06, 1.05, 2.54), (.012, .012, .24), (.86, .14, .12), .003, GO_) for i in (-1, 0, 1)]; return khuat(gop(L), 1.2, .6)
SON_ = (.84, .16, .12); c.dat("dragon.19", mieu)
def thac():
    m = lambda P, N: tron(tron(V3(.32, .38, .43), V3(.78, .78, .72), np.clip(fbm(P * A(1, 1, .4), .7, 2) * 1.8 - .4, 0, 1)), V3(.30, .46, .26), ss(.45, .8, N[:, 2] + .5 * (fbm(P, .7, 4) - .5))); d = dict(mau=m, lop=DA_, tso=.5, bong=.15, vien=.5); L = [ongcong([(s * 3.1, 0, -.4), (s * 3.0, .1, 3.4), (s * 2.5, 0, 6.6), (s * 1.1, 0, 8.5)], [1.55, 1.25, 1.1, .95], k=.5, **d) for s in (1, -1)] + [ong([(-1.2, 0, 8.5), (1.2, 0, 8.5)], .85, k=.5, **d)]; M = [luoi(L, .22, 2600, gai=lambda P: .34 * ((1 - np.abs(2 * nhieu(P * A(1, 1, .3), .9, 3) - 1)) ** 2 - .4))]; o = tach(c.lay("dragon.20"), False)
    M.append(tan_la([((s * 1.6, -.1, 9.1), (1.4, 1.0, .55)) for s in (1, -1)] + [((s * 3.2, -.2, 6.2), (.8, .7, .5)) for s in (1, -1)], 420, .45, .24, (.13, .30, .20), (.52, .70, .32), 2, tam_loi=300))
    def f(u, w): return np.stack([(w - .5) * 3.9, -.15 - .62 * u * u + .10 * np.sin(w * 46) * (.3 + u), 8.1 - 8.3 * u], 1)
    M.append(dt(mat_cong(f, 16, 60, lambda P, N, u, w: tron(V3(.52, .80, .92), V3(1, 1, 1), np.clip(ss(.45, .8, nhieu(np.stack([w * 34, u * 2.2, u * 0], 1), 1., 3)) + ss(.8, 1., u) + ss(.10, .0, u) * .5, 0, 1)), (.05, .08, .09), .8, .5), 0)); q = M[-1]
    if q["n"][:, 1].mean() > 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
    M.append(may_khoi([((x, -1.0 + .1 * sin(x * 5), .0), (.55, .5, .42)) for x in (-1.7, -.9, 0, .8, 1.6)], (.74, .90, .96), (1, 1, 1), .15, 500, .2, .08, 1.4, -.4, .5)); return gop(M)
c.dat("dragon.20", thac)
def thuyen():
    def g(P, N, *a): return tron(V3(.36, .22, .13), V3(.68, .46, .27), np.clip(.25 + .35 * np.sin(P[:, 2] * 34) + fbm(P * A(1, .3, 3), 3.) * .7, 0, 1))
    def f(u, w): y = (u - .5) * 4.7; k = 1 - (np.abs(y) / 2.35) ** 2.4; a = (w - .5) * pi; return np.stack([np.sin(a) * .74 * np.maximum(.04, k), y, .54 + .42 * (np.abs(y) / 2.35) ** 3 - .72 * np.cos(a) * (.35 + .65 * k) * .8], 1)
    L = [tam_(f, 26, 16, g, GO_, .5, .055), hopv((0, 0, .27), (.50, 1.6, .03), (.60, .43, .27), .01, GO_, .5)] + [hopv((0, y, .50), (.55 - .10 * abs(y), .09, .025), (.56, .38, .22), .01, GO_, .9) for y in (-1.15, 1.45)]
    L.append(tam_(lambda u, w: (lambda a: np.stack([np.sin(a) * .70, .35 + (w - .5) * 1.8, .48 + np.cos(a) * .78], 1))((u - .5) * pi), 14, 22, lambda P, N, u, w: tron(V3(.52, .38, .22), V3(.90, .76, .50), np.where(np.sin(w * 75) * np.sin(u * 60) > 0, .9, .35)), ROM, .5, .04)); L += [luoi([ong([((-1) ** 0 * sin(a) * .72, .35 + y, .48 + cos(a) * .80) for a in np.linspace(-1.5, 1.5, 9)], .028, mau=(.55, .38, .20), lop=GO_, k=.004) for y in (-.9, 0, .9)], .04, 420), tru_(.030, .026, 1.55, (.45, .32, .2), (0, -1.9, .5), 7), hopv((0, -1.72, 2.02), (.02, .2, .02), (.45, .32, .2), .004), luoi([bau((0, -1.56, 1.80), (.15, .15, .18), mau=(1, .72, .36), sang=(.85, .44, .13), lop=GIAY, k=.004)], .045, 220)]; return gop(L)
c.dat("dragon.21", thuyen); c.dat("dragon.22", thuyen)
c.dat("dragon.23", lambda: nui_(74, 21, (.46, .58, .66), (.62, .74, .80), 12, 6, 3, .55, k=240)); c.dat("dragon.24", lambda: nui_(60, 12, (.32, .46, .50), (.50, .64, .62), 9, 6, 6, .7, k=240))
# ---- Thuồng Luồng (water serpent)
G1, G2, G3, GB, VC = (.38, .70, .44), (.12, .34, .30), (.70, .90, .50), (.98, .90, .64), (.96, .50, .28)
def than_tl(P, N, z, th=None):
    q = tron(V3(*G1), V3(*G2), np.clip(.30 + .55 * ss(-.2, .8, N[:, 1]) + .7 * (fbm(P, 2.6, 2) - .5), 0, 1)); d, i = o_vo(P * A(1, 1, .8), 6.5, 3); q = tron(q, V3(*G3), ss(.012, .035, d) * ss(.10, .05, d) * .35 * (i > .35)); return q
def khuc_co(i):
    LC = .46; rN = lambda u: .56 - .18 * u; r, r1 = rN(i / 8), rN((i + 1) / 8)
    def f(u, w): z = -.13 + (LC + .24) * u; a = w * tau; q = (r + (r1 - r) * np.clip(z / LC, 0, 1)) * (1 + .010 * np.cos((z / LC) * tau * 2)) * np.where((u < .05) | (u > .95), .94, 1); return np.stack([np.sin(a) * q, -np.cos(a) * q, z], 1)
    def m(P, N, u, w): b = ss(-.42, -.52, N[:, 1]); v = ss(.80, .97, np.cos((P[:, 2] + .03) / LC * tau * 3) * .5 + .5); return tron(than_tl(P + A(0, 0, i * LC), N, P[:, 2]), tron(V3(*GB), V3(.74, .56, .32), v), b)
    a = mat_cong(f, 26, 72, m, (0, 0, 0), .8, 1); V = []
    for j in range(3): z = -.02 + j * .155; V.append(ongcong([(0, r * .84, z), (0, r * 1.28, z + .13), (0, r * 1.42, z + .34)], [.085, .070, .006], mau=lambda P, N: tron(V3(*VC), V3(1, .80, .42), ss(r * .95, r * 1.4, P[:, 1])), dep=None, k=.02, bong=.5, lop=THIT) if False else ongcong([(0, r * .84, z), (0, r * 1.28, z + .13), (0, r * 1.42, z + .34)], [.085, .070, .006], mau=lambda P, N: tron(V3(*VC), V3(1, .80, .42), ss(r * .95, r * 1.4, P[:, 1])), k=.02, bong=.5, lop=THIT))
    return gop([dt(a, VAY), doi(luoi(V, .026, 700), s=(.55, 1, 1))])
for i in range(8): c.dat(f"thuongluong.{i}", lambda i=i: khuc_co(i))
def dau_tl():
    def m(P, N): x, y, z = P.T; q = tron(than_tl(P, N, z), V3(*G2), ss(.35, .6, z) * .6); q = tron(q, V3(*G3), ss(-.55, -.9, y) * ss(.1, .2, z) * .5); return tron(q, V3(*GB), ss(.05, .0, z - .02 * np.cos(x * 5)))
    d = dict(mau=m, **vay); L = [bau((0, .02, .20), (.53, .50, .41), k=.05, **d), ong([(0, -.10, .15), (0, -.50, .11), (0, -.80, .10)], [.40, .33, .25], dep=((0, 0, 1), 1.45), k=.12, **d)] + soi([bau((.30, -.20, .47), (.22, .22, .22), k=.08, **d), bau((.16, -.92, .20), (.095, .090, .070), k=.06, **d), bau((.15, -1.0, .215), (.038, .040, .030), k=.02, tru=True), ongcong([(.15, -.36, .735), (.33, -.40, .775), (.52, -.24, .70)], [.035, .055, .025], k=.04, **d), bau((.40, -.08, .10), (.17, .24, .17), k=.08, **d)])
    M = [dung(L, .024, 9000, lan=2, lmin=.009)]
    for s in (1, -1):
        p = (s * .325, -.385, .515); M += [mat9(p, .185, .195, .100, (1, .80, .22), 1, xoay=s * .42, lat=1), luoi([mi_mat(p, .190, .196, s * .42, R=.026, a0=.0, a1=2.8, day=.10, s=s, mau=(.08, .16, .14), duoi=.35)], .014, 400)]
        M.append(luoi([ongcong([(s * .26, -.84, .10), (s * .60, -.98, .10), (s * .84, -.84, -.14), (s * .98, -.68, -.05)], [.040, .032, .020, .004], mau=lambda P, N: tron(V3(*VC), V3(1, .84, .46), ss(.4, .95, np.abs(P[:, 0]))), lop=LONG_, k=.006)], .018, 700))
        def vf(u, w, s=s): g = (w - .5) * 1.9 + .15; r = .10 + u * (.62 + .10 * np.cos((w - .5) * tau * 3)); return np.stack([s * (.42 + np.cos(g) * r * .85), .06 + .26 * u + .07 * np.sin(w * tau * 3) * u, .18 + np.sin(g) * r * .80], 1)
        M.append(tam_(vf, 9, 30, lambda P, N, u, w: tron(tron(V3(*VC), V3(1, .82, .44), u), V3(.72, .24, .18), ss(.6, .95, np.cos((w - .5) * tau * 6) * .5 + .5) * .55), THIT, .5, .02, .6, .8))
    R = []
    for i in range(-3, 4): R.append(ong([(i * .085, -.93 + .013 * i * i, .02), (i * .088, -.94 + .013 * i * i, -.10 - .05 * (abs(i) == 2))], [.030, .004], mau=(1, .98, .88), bong=1, lop=MEN, k=.003))
    M.append(luoi(R, .013, 600)); B = [((sin(a) * .30, .22, .26 + cos(a) * .22), (sin(a) * .52, .50, .28 + cos(a) * .40), (sin(a) * .66, .82, .22 + cos(a) * .46)) for a in np.linspace(-1.9, 1.9, 11)]; M.append(luoi(bom(B, .085, (.80, .30, .20), (1, .78, .40), k=.03), .026, 2200)); return khuat(gop(M), .6, .55)
c.dat("thuongluong.8", dau_tl)
def ham_tl():
    d = dict(mau=lambda P, N: tron(V3(*GB), V3(.86, .34, .36), ss(.2, .6, N[:, 2]) * ss(-.09, -.03, P[:, 2])), bong=.7, lop=VAY, vien=.8); L = [ong([(0, .02, -.06), (0, -.40, -.07), (0, -.66, -.06)], [.36, .32, .20], dep=((0, 0, 1), 2.6), k=.05, **d)]; T = [ong([(x, -.70 + 1.1 * x * x, -.03), (x, -.71 + 1.1 * x * x, .07)], [.024, .004], mau=(1, .98, .88), bong=1, lop=MEN, k=.003) for x in (-.24, -.14, .14, .24)]; return gop([luoi(L, .020, 1700), luoi(T, .012, 260), luoi([ong([(0, -.10, .0), (0, -.52, .02), (0, -.68, .05)], [.10, .085, .03], dep=((0, 0, 1), 2.2), mau=(.95, .42, .46), lop=THIT, bong=.8, k=.01)], .018, 420)])
c.dat("thuongluong.9", ham_tl)
def sung_tl(day=True):
    m = lambda P, N: tron(V3(.40, .25, .15), V3(.78, .56, .36), np.clip(fbm(P * A(3, 3, .8), 5.) * 1.4 - .35 + .4 * ss(.4, 1.2, P[:, 2]), 0, 1)); d = dict(mau=m, bong=.25, lop=GO_, tso=.1); L = soi([ongcong([(.16, .10, -.06), (.33, .18, .40), (.30, .30, .84), (.47, .34, 1.18)], [.105, .080, .058, .016], k=.03, **d), ongcong([(.325, .20, .44), (.50, .16, .58), (.66, .16, .78)], [.058, .044, .012], k=.04, **d), ongcong([(.30, .28, .80), (.20, .32, .98), (.12, .30, 1.14)], [.044, .034, .010], k=.04, **d)]); M = [luoi(L, .021, 2100, gai=lambda P: .010 * (fbm(P * A(2, 2, .5), 9.) - .5))]; r = _r(4); P0, D, U = [], [], []
    for s in (1, -1):
        for q in ((.66, .16, .80), (.48, .34, 1.20), (.13, .30, 1.15), (.40, .33, 1.0)):
            for j in range(7): a = j * 2.4; P0.append((s * q[0], q[1], q[2] - .02)); D.append((cos(a), sin(a), .5 + .5 * r.random())); U.append((-cos(a) * .3, -sin(a) * .3, 1))
    n = len(P0); M.append(phien_la(P0, D, U, r.uniform(.12, .2, n), r.uniform(.06, .09, n), (.26, .46, .20), (.66, .84, .36), .3, None, 3, CO_, .3)); return gop(M + ([luoi([vanh((0, 0, -.02), .405, .034, mau=(.88, .16, .12), lop=VAI_, k=.01), ongcong([(.34, -.24, -.04), (.42, -.28, -.14), (.41, -.26, -.27)], [.03, .034, .02], mau=(.88, .16, .12), lop=VAI_, k=.02), ongcong([(.32, -.25, -.04), (.33, -.31, -.14), (.30, -.31, -.24)], [.03, .034, .02], mau=(.88, .16, .12), lop=VAI_, k=.02)], .017, 1100)] if day else []))
c.dat("thuongluong.10", sung_tl)
def lung_tl(i):
    r = .52 - .08 * i
    def f(u, w): a = (u - .5) * pi; g = w * tau; return np.stack([np.cos(g) * r, np.sin(a) * .85, np.cos(a) * .72 - .45 + np.sin(g) * r], 1)
    def m(P, N, u, w): b = ss(-.5, -.75, np.sin(w * tau)); return tron(than_tl(P[:, [0, 2, 1]], N[:, [0, 2, 1]], 0), V3(*GB), b)
    B = []
    for j in range(5): a = (-.62 + .31 * j); y, z = sin(a) * .85, cos(a) * .72 - .45 + r; B.append(ongcong([(0, y, z - .06), (0, y + .12, z + .20), (0, y + .34, z + .30)], [.11, .085, .008], mau=lambda P, N: tron(V3(*VC), V3(1, .82, .44), ss(.4, 1.0, P[:, 2])), lop=THIT, bong=.5, k=.02))
    return gop([dt(mat_cong(f, 26, 60, m, (0, 0, 0), .8, 1), VAY), doi(luoi(B, .032, 700), s=(.55, 1, 1))])
for i in range(3): c.dat(f"thuongluong.{11 + i}", lambda i=i: lung_tl(i))
def duoi_tl():
    L = [ongcong([(0, -.1, -.6), (0, .25, .4), (0, .1, 1.15)], [.27, .19, .10], k=.03, mau=lambda P, N: than_tl(P, N, 0), **vay)]; M = [luoi(L, .030, 1500)]
    for s in (1, -1): M.append(tam_(lambda u, w, s=s: np.stack([s * .92 * u * np.sin(pi * (.16 + .74 * w)) * (1 + .08 * np.cos(w * tau * 3)), .1 + .16 * u + .05 * np.sin(w * tau * 3) * u, .92 + 1.25 * (w - .16) * (.35 + u)], 1), 9, 26, lambda P, N, u, w: tron(tron(V3(*VC), V3(1, .82, .44), u), V3(.72, .24, .18), ss(.6, .95, np.cos(w * tau * 6) * .5 + .5) * .5), THIT, .5, .02, .6, .8))
    return gop(M)
c.dat("thuongluong.14", duoi_tl)
# ---- Headless rain god
def lop_cd(cc, g, i, m): return (KIM, .7) if cc[0] > .85 and cc[2] < .5 and cc[1] > .5 else (GO_, .1) if cc[0] < .62 and cc[2] < .3 else (VAI_, .5)
c.nguoi("cutdau", da=(.92, .78, .68), dau=None, chan=("hai", (.30, .30, .42)), nam=.9, b=(2, 6), them_lop=lop_cd, nep=.018)
# ---- Cloud Curtain
xam = [((.36 + .055 * i, .45 + .055 * i, .62 + .055 * i), (.76 + .055 * i, .84 + .038 * i, .94 + .015 * i)) for i in range(5)]
def lop_may(l, j):
    q = c.lay(f"manmay.{2 * l + j}"); T = tach(q); D, R = [], []
    for i, m in enumerate(T):
        v = m["v"]; a, b = v.min(0), v.max(0)
        if len(m["vong"]) == 0 and i < 17: D.append(((a + b) / 2, (b - a) / 2))
        else: D.append(((a + b) / 2 * A(1, 1, 0) + A(0, 0, b[2] - .42), (.30, .24, .40))); R.append((a, b))
    c1, c2 = xam[l]; M = [may_khoi(D, c1, c2, .105, 6500, .24, .10, 1.5, -2.6, 2.4, (0, 0, 0))]; mm = lambda P, N: tron(np.array(c1, F) * .9, np.array(c2, F) * .92, ss(-3., -1.8, P[:, 2])); W = [tum(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1.75), ((a[0] + b[0]) / 2 + .1, 0, a[2]), .22, mau=mm, k=.10, bong=.05, vien=1.1) for a, b in R]
    if W: M.append(dt(luoi(W, .08, 900), 0))
    return khuat(gop(M), .9, .5)
for l in range(5):
    for j in range(2): c.dat(f"manmay.{2 * l + j}", lambda l=l, j=j: lop_may(l, j))
def mat_mm():
    M = []
    for s in (1, -1): p = (s * .47, -.05, .22); M += [mat9(p, .215, .265, .11, (.34, .62, .98), 0, xoay=s * .18, lat=1), luoi([mi_mat(p, .222, .268, s * .18, R=.030, a0=.15, a1=2.9, day=.12, s=s, mau=(.10, .14, .28), duoi=.3)], .015, 420)]
    return gop(M)
c.dat("manmay.12", mat_mm); c.dat("manmay.14", lambda: chat_(c.lay("manmay.14"), 0)); c.dat("manmay.18", lambda: meo_con(True)); c.dat("manmay.19", lambda: meo_con(False))
def ca():
    def m(P, N): x, y, z = P.T; q = tron(V3(1, .52, .14), V3(1, .76, .30), np.clip(.5 - .7 * z / .25 + .4 * (fbm(P, 9.) - .5), 0, 1)); q = tron(q, V3(1, .94, .78), ss(-.08, -.14, z)); return tron(q, V3(1, .97, .90), (np.abs(y + .18) < .035) * 1. + (np.abs(y - .12) < .028) * 1.)
    d = dict(mau=m, bong=.95, lop=VAY, sang=(.08, .03, .01)); L = [ongcong([(0, -.50, 0), (0, -.30, 0), (0, .0, 0), (0, .30, 0), (0, .48, 0)], [.07, .19, .24, .11, .05], k=.02, **d)]; M = [doi(luoi(L, .021, 1400), s=(.78, 1, 1))]
    for s in (1, -1): M += [mat9((s * .118, -.375, .055), .042, .046, .03, (.98, .72, .2), 0, xoay=s * 1.1, lat=1, n=14), tam_(lambda u, w, s=s: np.stack([s * .40 * u * (.25 + w * .8), .44 + .52 * w * (.4 + u), .06 * np.sin(w * 9) * u], 1), 6, 12, lambda P, N, u, w: tron(V3(1, .60, .20), V3(1, .93, .70), u), THIT, .5, .008), tam_(lambda u, w, s=s: np.stack([s * (.14 + .26 * u), -.14 + .24 * w + .14 * u, -.06 - .12 * u], 1), 5, 8, lambda P, N, u, w: tron(V3(1, .60, .20), V3(1, .93, .70), u), THIT, .5, .008)]
    M.append(tam_(lambda u, w: np.stack([0 * u, -.18 + .48 * w + .10 * u, .20 + .24 * u * np.sin(pi * w)], 1), 6, 14, lambda P, N, u, w: tron(V3(1, .60, .20), V3(1, .93, .70), u), THIT, .5, .010)); return gop(M)
c.dat("manmay.20", ca)
c.tu_dong("manmay", lambda cc, g, i, m: (0, .5) if cc[2] > cc[0] * 1.02 and cc[0] > .4 else (VAI_, .5), tam=1800, mn=60); c.tu_dong("dragon", lop_mau((VAI_, .5), them=lambda cc, g, i, m: (THIT, .5) if abs(cc[0] - .9) < .03 and abs(cc[1] - .66) < .04 else (ROM, .5) if abs(cc[0] - .82) < .08 and abs(cc[2] - .47) < .09 and cc[0] > cc[1] > .6 else None), tam=2200, mn=74)
c.xong()
