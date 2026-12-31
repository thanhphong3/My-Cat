import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Chuong("tiger")
CAM, CAM2, NGA, VAN, SON, VANG = (1., .66, .22), (.86, .42, .12), (1, .96, .88), (.12, .08, .10), (.84, .14, .11), (.98, .76, .32)
nen_ = loang_(CAM2, CAM, 5.); th = dict(bong=.5, vien=1, lop=LONG_)
def soc(P, N, u, rong=.42, s=0, uon=.8, tan=3.2):
    """stripes: u is the coordinate across the stripe; stripes taper at both ends and wave"""
    w = np.sin(u + uon * (nhieu(P, tan, s) - .5) * 4); m = rong + .5 * (nhieu(P, tan * 1.7, s + 4) - .5); return ss(m - .13, m + .13, w)
def dau():
    def mau(P, N):
        x, y, z = P.T; ax = np.abs(x); q = nen_(P, N); tr_ = np.maximum(ss(.03, -.03, z - .125 + .5 * np.maximum(0, .24 - ax)) * ss(.25, -.05, y), ss(.02, -.02, kc(P, (0, -.40, .045), (1.15, 1., .8)) - .165)); q = tron(q, V3(*NGA), tr_); q = tron(q, V3(*NGA), ss(.014, -.014, np.abs(kc(np.stack([ax, y, z], 1), (.185, -.33, .395), (1.35, 1., .62)) - .0) - .062))
        v = ss(.02, .10, z - .36) * soc(P, N, ax * 46 + 1.6, .30, 1, .25) * ss(.13, .06, ax - .10) * ss(.25, .1, y)      # "king" mark on the forehead
        v = np.maximum(v, ss(.27, .33, ax) * soc(P, N, z * 34 + ax * 8 + 1.2, .30, 2, .5) * ss(.28, .18, y) * ss(.0, .06, z)); v = np.maximum(v, ss(-.02, .10, y) * soc(P, N, y * 26 + ax * 4, .25, 3, .7) * ss(.08, .16, z)); v = np.maximum(v, ss(.012, .0, np.abs(x) - .016 - .03 * ss(.40, .52, z)) * ss(.36, .42, z) * ss(.2, .0, y)); q = tron(q, V3(*VAN), np.clip(v, 0, 1)); return tron(q, V3(1, .62, .52), (np.exp(-kc(np.stack([ax, y, z], 1), (.29, -.27, .115), .07) ** 2)) * .55)
    d = dict(mau=mau, **th); L = [bau((0, .03, .245), (.440, .390, .360), k=.02, **d), bau((0, -.30, .100), (.17, .14, .12), k=.08, **d), bau((0, -.33, -.055), (.105, .095, .060), k=.04, **d)] + soi([bau((.088, -.375, .060), (.105, .090, .080), k=.03, **d), bau((.26, -.09, .12), (.18, .22, .17), k=.08, **d), bau((.17, -.29, .405), (.11, .055, .040), k=.06, **d)] + [tum(a, b, r, k=.045, **d) for a, b, r in (((.33, -.08, .16), (.58, .01, .08), .095), ((.31, -.10, .08), (.52, .0, -.06), .090), ((.25, -.12, .01), (.38, -.04, -.17), .080), ((.36, -.04, .24), (.56, .04, .21), .070))] + [ongcong([(.0, -.462, .070), (.0, -.462, .045), (.045, -.455, .012), (.10, -.425, .020), (.135, -.38, .045)], .0075, tru=True, k=.012)])
    M = [dung(L, .0140, 9000, lan=3, lmin=.0045, toida=24000), luoi([bau((0, -.455, .108), (.052, .034, .032), mau=(.96, .50, .48), bong=1, k=.01), bau((0, -.458, .086), (.022, .024, .022), mau=(.96, .50, .48), bong=1, k=.015)], .007, 340)]
    for s in (1, -1):
        M.append(luoi([ong([(s * .062, -.440, .008), (s * .064, -.450, -.040), (s * .064, -.445, -.062)], [.017, .012, .002], mau=(1, 1, .96), bong=1, lop=MEN, k=.003)], .006, 110))
        for i in range(3): M.append(luoi([ongcong([(s * .135, -.435, .060 - .026 * i), (s * .32, -.50, .085 - .055 * i), (s * .50, -.46, .070 - .085 * i)], [.0058, .0045, .0012], mau=(1, 1, 1), k=.003)], .0065, 90)); M.append(luoi([bau((s * (.09 + .03 * i), -.462 + .012 * i, .062 + .012 * (i % 2)), (.008, .006, .008), mau=VAN, k=.002)], .005, 40))
    return khuat(gop(M), .3, .6)
c.dat("tiger.0", dau); E = mat_con((.98, .72, .16), 0, .118, .142); c.dat("tiger.1", lambda: E(1)); c.dat("tiger.2", lambda: E(-1))
def tai(s):
    d = dict(bong=.5, vien=1, lop=LONG_); m = lambda P, N: tron(tron(V3(*CAM), V3(*VAN), ss(.0, .06, P[:, 2] - .07) * ss(.3, -.1, -N[:, 1])), V3(*NGA), ss(.05, .03, kc(P, (s * .02, .06, .06), (1, 2, 1))) * ss(.0, .3, N[:, 1])); L = [bau((s * .02, .0, .03), (.150, .062, .155), mau=m, k=.02, **d), bau((s * .02, -.060, .025), (.105, .050, .110), k=.022, tru=True)]; M = [dung(L, .0085, 1500, lan=2, lmin=.004), luoi([bau((s * .02, -.012, .025), (.108, .016, .112), mau=(1, .76, .70), lop=LONG_, k=.004)], .0085, 400), luoi([tum((s * (.02 + a), -.03, -.07), (s * (.02 + a * 1.4), -.055, .075 - abs(a)), .030, mau=NGA, k=.01, **d) for a in (-.055, -.015, .025, .065)], .0075, 500)]; return gop(M)
c.dat("tiger.3", lambda: tai(-1)); c.dat("tiger.4", lambda: tai(1))
def mau_than(P, N):
    x, y, z = P.T; ax = np.abs(x); q = nen_(P, N); b = ss(-.05, -.16, y) * ss(.17, .07, ax) * ss(.70, .60, z); q = tron(q, V3(*NGA), b); return tron(q, V3(*VAN), soc(P, N, z * 40 + ax * 9 - y * 5, .36, 5, .5, 4.) * (1 - b) * ss(.02, .09, ax + ss(.05, .2, y)))
def than():
    B = Than(); B.than([((0, .10, .225), (.265, .255, .238)), ((0, .05, .40), (.215, .210, .20)), ((0, -.01, .53), (.200, .190, .172))], mau_than, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.165, .145], mau=mau_than, xuong="than", k=.10, **th))
    def ch(f, a):
        def m(P, N): t = f(P); q = tron(nen_(P, N), V3(*VAN), soc(P, N, t * 44, .34, 6, .5, 4.) * ss(a, a - .05, t)); return tron(q, V3(*NGA), ss(a - .02, a + .02, t))
        return m
    B.chan([.090, .082, .070, .068, .062], [.122, .104, .080, .068, .062], ch(B.zt, .40), ch(B.zc, .42), vai=1.06, dui=1.05, **th); B.ban(.092, NGA, .0, 4, (.20, .16, .17), **th)
    for i, (x, z, l) in enumerate(((0, .60, .18), (.07, .61, .15), (.13, .62, .12))): B.P.append(tum((x, -.15, z), (x * 1.4, -.25, z - l), .058, mau=NGA, xuong="than", k=.022, **th))
    return B.xong(tau=.10, lan=3, toida=26000)
if c.can("tiger.da"): c.da(than())
if c.can("tiger.duoi"): c.duoi(ong_duoi(lambda u: .062 + .016 * np.sin(pi * np.clip(u * 1.1, 0, 1)) - .012 * u - .062 * ss(.965, 1.0, u), lambda P, N, u, w: tron(tron(V3(*CAM2), V3(*CAM), np.clip(.5 + .5 * N[:, 0], 0, 1)), V3(*VAN), np.maximum(ss(.15, .35, np.sin(u * 62 + .4 * np.sin(w * tau))) * ss(.06, .1, u), ss(.88, .90, u))), k=18, n=110))
def ho_con(ma, vn):
    a, v = np.array(ma, F), np.array(vn, F); sg = a.mean() < .25
    def m(P, N): x, y, z = P.T; q = tron(a * .78, a * 1.04, np.clip(.5 + .5 * N[:, 2], 0, 1)); bg = np.maximum(ss(.45, .36, z), ss(-.86, -.96, y) * ss(.80, .74, z)); q = tron(q, V3(*NGA), bg); return tron(q, v, soc(P, N, y * 24 + np.abs(x) * 5, .35, 4, .5, 3.) * (1 - bg))
    d = dict(mau=m, **th); L = [ong([(0, .50, .60), (0, .10, .60), (0, -.28, .66), (0, -.50, .72)], [.20, .235, .245, .19], k=.08, **d), bau((0, -.72, .84), (.225, .205, .195), k=.05, **d), bau((0, -.90, .775), (.115, .080, .070), k=.04, **d), ongcong([(0, .64, .64), (0, .92, .70), (0, 1.16, .92), (0, 1.14, 1.12)], [.05, .042, .040, .03], k=.03, **d)]; Q = [bau((.16, -.68, 1.02), (.068, .035, .068), k=.02, **d), bau((.095, -.905, .885), (.036, .024, .044), mau=(1, .9, .4), sang=(.5, .34, .06), k=.004), bau((.098, -.928, .887), (.012, .010, .032), mau=(.03, .02, .03), k=.002)]
    for y, k in ((-.40, -1), (.50, 1)): Q += [ongcong([(.15, y, .54), (.165, y + k * .10, .32), (.16, y + k * .02, .10)], [.105, .080, .058], k=.05, **d), bau((.16, y + k * .02 - .04, .055), (.072, .105, .052), mau=NGA, k=.03, **th)]
    return dung(L + [bau((0, -.978, .80), (.030, .018, .020), mau=(.90, .45, .42), k=.004)] + soi(Q), .0195, 3000, lan=1, lmin=.014, toida=5200)
for i in range(5):
    q = c.lay(f"tiger.{6 + i}"); C_ = np.array(q["C"], F).reshape(-1, 3); P = np.array(q["P"], F).reshape(-1, 3); w = C_[(np.abs(P[:, 0]) < .1) & (P[:, 1] > .7)]; u = np.unique(np.round(w, 2), axis=0); u = u[np.argsort(u.sum(1))]; a, b = (u[-1], u[0]) if len(u) > 1 else (V3(*CAM), V3(*VAN))
    if i == 4 or a.max() < .25: pass
    c.dat(f"tiger.{6 + i}", lambda a=a, b=b: ho_con(a, b))
c.dat("tiger.5", lambda: luoi(soi([tum((.25 + .02 * i, .02 + .10 * i, .62 - .03 * i), (.37 + .02 * i, -.02 + .11 * i, .46), .055, mau=NGA, k=.02, **th) for i in range(3)]), .0115, 900))
# scene: mountain temple
c.dat("tiger.11", lambda: chat_(c.lay("tiger.11"), NDAT, .5)); c.dat("tiger.14", lambda: cay_thong(6.2, (.12, .28, .26), (.36, .58, .42), so=760)); c.dat("tiger.15", lambda: gop([hon_da((1.0, .8, .75), (.32, .30, .37), (.60, .57, .62), 3, 520, .5), doi(hon_da((.55, .5, .5), (.32, .30, .37), (.56, .53, .60), 5, 260, .5), (.7, .3, -.1))]))
c.dat("tiger.13", lambda: nha_tranh(3.2, 2.4, 1.5, (.52, .42, .34), (.32, .21, .15), ((.26, .22, .20), (.52, .44, .34)), True, 4))
for k, R, h, rg, kw in (("tiger.17", 62, 27, .85, {}), ("tiger.18", 48, 9, .35, dict(tu=-.95 * pi + .5, den=pi / 2 - .32)), ("tiger.19", 48, 9, .35, dict(tu=pi / 2 + .32, den=pi + .1))): c.dat(k, lambda R=R, h=h, rg=rg, kw=kw, k=k: nui_(R, h, (.14, .20, .28) if R > 50 else (.12, .20, .20), (.42, .40, .54) if R > 50 else (.28, .38, .34), 22 if R > 50 else 10, 2.6 if R > 50 else 3.4, 4, rg, k=260 if R > 50 else 120, **kw))
def cong_chua():
    r = _r(4); L = []; X = lambda i: .5 * sin(i * .3); DT = lambda P, N: tron(V3(.36, .34, .42), V3(.64, .60, .64), np.clip(fbm(P, .9, 2) * 1.5 - .3 + .2 * N[:, 2], 0, 1))
    for i in range(34):
        y, z = 24.5 + i * 1.35, i * .46; L.append(hopv((X(i), y, z), (4.1 - .03 * i, .85, .31), DT, .05, DA_, .7))
        for s in (1, -1): L.append(hopv((X(i) + s * (4.35 - .03 * i), y, z + .16), (.30, .69, .42), DT, .06, DA_, .8))
        if i % 6 == 2:
            for s in (1, -1): p = (s * 4.7 + X(i), y, z); L += [tienv([(0, 0), (.42, 0), (.42, .18), (.22, .30), (.17, .75), (.20, 1.30), (.44, 1.42), (.44, 1.50), (0, 1.50)], DT, p, 8, DA_, .5), hopv((p[0], y, z + 1.76), (.26, .26, .26), (1, .80, .50), .03, GIAY, .5, e=(.92, .52, .18)), tienv([(.0, 2.02), (.66, 2.00), (.62, 2.08), (.34, 2.30), (.12, 2.42), (.10, 2.56), (0, 2.62)], DT, p, 8, DA_, .6)] + [hopv((p[0] + a * .27, y + b * .27, z + 1.76), (.05, .05, .27), DT, .01, DA_, .4) for a in (1, -1) for b in (1, -1)]
    Z, Y = 15.6, 71.5; VOI = lambda P, N: tron(V3(.70, .56, .44), V3(.96, .86, .70), np.clip(fbm(P, .7, 5) * 1.3 - .1, 0, 1)); go = (.48, .10, .08); M = lambda w, z, d, x=0.: doi(mai_ngoi(w, d * 2, 0, 1.7, (.12, .22, .30), (.34, .50, .56), .9, hang=.42, nong=(.20, .32, .40)), (x, Y, z))
    for s in (1, -1):
        L += [hopv((s * 4.2, Y, Z + 5.2), (.95, 1.1, 5.2), VOI, .10, DAT_), hopv((s * 9.6, Y, Z + 3.7), (.8, 1.0, 3.7), VOI, .1, DAT_), hopv((s * 7, Y, Z + 6.3), (2.1, .9, 1.1), VOI, .08, DAT_)]
        for x, h in ((4.2, 5.6), (9.6, 3.8)): L += [hopv((s * x, Y - 1.12, Z + (3.9 if x < 5 else 3)), (.42, .07, h / 2), SON, .03, GO_), hopv((s * x, Y, Z + .4), (1.2, 1.35, .42), DT, .1, DA_), hopv((s * x, Y, Z + (10.2 if x < 5 else 7.1)), (1.12, 1.25, .16), go, .04, GO_)]
        L.append(M(7.4, Z + 7.4, 2.4, s * 8.4))
    L += [hopv((0, Y, Z + 9.1), (3.4, 1.0, 1.3), VOI, .08, DAT_), hopv((0, Y, Z + 13.4), (4.4, .95, 1.5), VOI, .08, DAT_), M(13.4, Z + 10.4, 2.7), M(11.6, Z + 14.9, 2.5), hopv((0, Y - 1.0, Z + 9.1), (2.6, .15, .85), (.14, .18, .40), .05, GO_), hopv((0, Y - 1.2, Z + 9.1), (2.25, .05, .5), VANG, .03, KIM, e=(.5, .34, .08))]
    for x in (-2.6, 0, 2.6): L += [tienv([(0, 0), (.75, 0), (.75, .12), (.62, .16), (0, .16)], SON, (x, Y - .92, Z + 13.4), 20, GO_, R=(pi / 2, 0, 0)), tienv([(.70, .10), (.80, .10), (.80, .2), (.70, .2)], VANG, (x, Y - .92, Z + 13.4), 24, KIM, .8, R=(pi / 2, 0, 0), bong=1)]
    return gop(L)
c.dat("tiger.12", cong_chua)
def mieu():
    q = c.lay("tiger.16"); L = [hopv((0, 0, .25), (1.6, .9, .25), (.52, .49, .54), .05, DA_, .5), hopv((0, .7, 1.4), (1.3, .15, 1.0), (.70, .26, .18), .03, DAT_), mai_ngoi(4.2, 3.2, 2.55, 1.0, (.40, .12, .09), (.76, .30, .20), .35, hang=.22), hopv((0, .52, 1.55), (1.08, .035, .70), (.97, .86, .62), .02, VAI_, e=(.16, .11, .04))] + [tru_(.12, .11, 2.1, SON, (s * 1.3, y, .5), 10, bong=.8) for s in (1, -1) for y in (-.6, .62)] + [hopv((0, -.6, 2.5), (1.5, .07, .10), (.56, .10, .08), .02, GO_, .8), tienv([(0, 0), (.14, 0), (.10, .10), (.17, .26), (.12, .34), (.13, .40), (0, .36)], VANG, (0, -.5, .5), 14, KIM, .7, bong=1)]
    T = tach(q, False)
    for m in T[8:]:      # the five tigers painting
        if m["v"][:, 1].max() < .56 and m["v"][:, 1].min() > .40 and np.ptp(m["v"], 0).max() < 1: L.append(dt(m["goc"], VAI_))
    return gop(L)
c.dat("tiger.16", mieu)
# Tiger Trap
def lop_bay(cc, g, i, m): return (KIM, .7) if g > .95 and cc[0] > .8 else (ROM, .5) if cc[2] > .45 and cc[0] < .82 and cc[1] > .55 else (VAI_, .5) if cc[0] > .7 and cc[1] < .3 else (GO_, .1) if np.ptp(m["v"], 0).argmax() == 2 else (GO_, .5) if np.ptp(m["v"], 0).argmax() == 1 else (GO_, .9)
def mo_ho():
    m = lambda P, N: (lambda q: tron(q, V3(*VAN), soc(P, N, P[:, 2] * 22 + np.abs(P[:, 0]) * 8, .45, 3, .5, 3.) * ss(.16, .26, np.abs(P[:, 0])) + ss(.012, .0, np.abs(P[:, 0]) - .02) * ss(.24, .30, P[:, 2])))(tron(V3(.86, .62, .26), V3(1, .86, .48), np.clip(fbm(P * A(4, 4, 1), 5.) * 1.4 - .2, 0, 1))); d = dict(mau=m, lop=ROM, bong=.2, vien=.7); L = [bau((0, 0, 0), (.50, .44, .44), **d), bau((0, -.36, -.06), (.22, .12, .14), k=.06, **d)] + soi([bau((.33, 0, .38), (.14, .07, .14), k=.03, **d), bau((.17, -.40, .12), (.115, .06, .10), k=.03, tru=True)]) + [bau((0, -.44, -.20), (.24, .10, .065), k=.03, tru=True)]; K = [dung(L, .021, 5000, lan=2, lmin=.008), luoi(soi([bau((.17, -.365, .115), (.10, .05, .085), mau=(1, .92, .62), sang=(.9, .52, .14), k=.004), ongcong([(.07, -.435, .20), (.17, -.45, .27), (.30, -.37, .29)], [.025, .038, .012], mau=VAN, lop=ROM, k=.01)]), .013, 1100), luoi([bau((0, -.485, .01), (.055, .035, .038), mau=(.80, .22, .18), k=.005), bau((0, -.38, -.20), (.21, .05, .05), mau=(.60, .10, .08), k=.01)] + soi([bau((.17, -.418, .115), (.024, .012, .060), mau=(.05, .03, .03), k=.002)] + [tum((x, -.47, z), (x, -.475, z + g * .12), .028, mau=(1, .96, .86), lop=MEN, k=.003) for x, z, g in ((.05, -.15, -1), (.13, -.15, -1.3), (.09, -.26, 1))]), .0105, 1300), luoi([ong([(0, 0, .38), (0, 0, .86)], .032, mau=(.80, .66, .40), lop=ROM, k=.01), vanh((0, 0, .44), .06, .025, mau=(.80, .66, .40), lop=ROM, k=.01)], .016, 300)]; return khuat(gop(K), .3, .7)
c.dat("baycop.1", mo_ho)
def chieng():
    m = lambda P, N: (lambda r: tron(V3(.98, .74, .30), V3(.55, .34, .12), np.maximum(ss(.022, .010, np.abs(r - .40)), ss(.018, .006, np.abs(r - .27)) * .8) + .35 * (np.sin(r * 160) > .3) * (r > .43)))(np.hypot(P[:, 0], P[:, 2] + .68)); return gop([tienv([(0, 0), (.50, 0), (.56, .03), (.585, .09), (.55, .12), (.50, .10), (.42, .115), (.22, .115), (.19, .17), (.12, .215), (0, .225)], m, (0, .06, -.68), 40, KIM, .9, R=(pi / 2, 0, 0), bong=1, e=(.10, .06, .01)), luoi([ong([(s * .3, 0, -.24), (s * .3, 0, .05)], .022, mau=SON, lop=VAI_, k=.004) for s in (1, -1)], .012, 200)])
c.dat("baycop.4", chieng); c.tu_dong("baycop", lop_bay, tam=6500, mn=150, giu=lambda m, i: len(m["goc"]["i"]) < 160 and False)
# Ma Trành: a girl with a torn conical hat, white face, long hair
TOC = (.10, .09, .14)
def dau_ma():
    dd = V3(.90, .95, .94); m = lambda P, N: tron(dd, V3(.62, .80, .88), np.exp(-kc(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1), (.12, -.29, .33), (.085, .1, .08)) ** 2) * .75); d = dict(mau=m, lop=THIT, bong=.4, vien=1, sang=(.03, .05, .06)); L = [bau((0, .02, .37), (.315, .315, .335), k=.02, **d), bau((0, -.08, .22), (.235, .215, .17), k=.09, **d), bau((0, -.20, .10), (.085, .08, .05), k=.07, **d), ong([(0, .02, .08), (0, .02, -.06)], [.085, .08], k=.04, **d), bau((0, -.315, .255), (.018, .024, .018), k=.02, **d)]; M = [luoi(L, .013, 3400), luoi([ongcong([(-.038, -.292, .165), (0, -.305, .160), (.038, -.292, .165)], [.003, .010, .003], mau=(.55, .20, .30), k=.003)], .005, 160)]
    for s in (1, -1): p = (s * .122, -.262, .335); M += [mat9(p, .070, .072, .05, (.45, .85, 1.), 3, xoay=s * .42, lat=1), luoi([mi_mat(p, .073, .073, s * .42, R=.012, a0=.1, a1=2.95, day=.06, s=s, mau=TOC, duoi=.4)], .006, 240), luoi([ongcong([(s * .06, -.305, .462), (s * .12, -.292, .475), (s * .19, -.255, .455)], [.004, .009, .003], mau=TOC, k=.003)], .006, 130)]
    t = np.array(TOC, F); mt = lambda P, N: tron(t * .8, V3(.30, .32, .46), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 30 + P[:, 2] * 4), 0, 1) * np.clip(N[:, 2] * .5 + .45, 0, 1)); h = dict(mau=mt, lop=LONG_, bong=.7, vien=1); L = [bau((0, .035, .405), (.350, .335, .350), k=.03, **h), bau((0, -.285, .24), (.225, .24, .27), k=.03, tru=True)]
    for i in range(15): a = .95 + i * (tau - 1.90) / 14; X, Y = sin(a) * .31, -cos(a) * .30; l = 1.0 + .5 * bam(np.array([i, 2, 1.])); L.append(ongcong([(X, Y, .46), (X * 1.12, Y * 1.12 + .03, .10), (X * 1.22, Y * 1.18 + .08, .1 - l * .55), (X * 1.02, Y * 1.08 + .12, .1 - l)], [.10, .095, .075, .006], k=.03, **h))
    L += [tum((x, -.27, .66), (x * 1.9, -.335 + abs(x) * .5, .41), .062, k=.025, **h) for x in (-.13, -.05, .04, .12)]; M.append(luoi(L, .0195, 6200, gai=lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 34 + P[:, 2] * 3)))
    a, b = V3(.42, .36, .30), V3(.86, .77, .60); f = lambda u, w: (lambda r, z: np.stack([np.cos(w * tau) * r, np.sin(w * tau) * r + .02, z], 1))(.01 + .64 * u + .03 * ss(.8, 1, u) * np.sin(w * 60), .90 - .30 * u ** 1.12 - .05 * ss(.75, 1, u) * nhieu(np.stack([w * 14, u * 0, u * 0], 1), 1., 3)); M.append(doi(dt(mat_cong(f, 14, 48, lambda P, N, u, w: tron(b, a, np.maximum((np.sin(u * 60) > .55) * .5, ss(.62, .72, nhieu(P * A(7, 7, 7), 1., 5)))), (0, 0, 0), .2, .7, day=.022), ROM), (0, 0, 0), (.10, 0, 0))); return khuat(gop(M), .4, .65)
c.dat("matranh.1", dau_ma)
def than_ma():
    m = lambda P, N: tron(V3(.40, .56, .72), V3(.92, .97, .98), ss(-1.35, .1, P[:, 2] + .25 * (nhieu(P * A(3, 3, .8), 1., 2) - .5))); d = dict(mau=m, lop=MA, bong=.2, vien=1.2, sang=lambda P, N: V3(.10, .20, .26) * ss(-.3, -1.3, P[:, 2])[:, None]); L = [ong([(0, 0, .72), (0, 0, .45), (0, 0, .12)], [.17, .215, .195], dep=((0, 1, 0), 1.35), k=.08, **d), ong([(0, 0, .12), (0, .02, -.40), (0, .04, -.95)], [.20, .36, .55], k=.08, **d)]
    for i in range(13): a = i * tau / 13; X, Y = sin(a), -cos(a); l = .30 + .28 * bam(np.array([i, 4, 4.])); L.append(tum((X * .46, Y * .46 + .03, -.86), (X * .66, Y * .62 + .06, -1.0 - l), .13, k=.05, **d))
    M = [luoi(L, .026, 7000, gai=lambda P: .022 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 13 + 2 * P[:, 2]) * ss(.1, -.8, P[:, 2]))]; M.append(luoi([ongcong([(-.20, -.05, .70), (.02, -.185, .46), (.13, -.17, .22)], [.02, .03, .03], mau=(.55, .74, .86), lop=VAI_, k=.01), ongcong([(.20, -.05, .70), (-.02, -.19, .46), (-.13, -.17, .22)], [.02, .03, .03], mau=(.55, .74, .86), lop=VAI_, k=.01), vanh((0, .0, .17), .205, .035, R=(0, 0, 0), mau=(.42, .30, .52), lop=VAI_, k=.01)], .014, 1300)); return gop(M)
c.dat("matranh.0", than_ma); c.nguoi("matranh", da=(.90, .95, .94), lop=(MA, .5), b=(2, 6), than=False, them_lop=lambda cc, g, i, m: (GO_, .5) if cc[0] > cc[2] else None)
c.dat("matranh.10", lambda: tu_nan(c.lay("matranh.10"), lambda *a: (THIT, .5))) if len(c.theo.get("matranh.10", [])) else 0
# Thiên Lôi
def lop_loi(cc, g, i, m): return (KIM, .5) if cc[2] > cc[0] * 1.1 and g > .65 and cc.mean() < .62 and cc[1] > .45 else None
XANH, LUA, LUA2 = (.46, .60, .92), (.98, .40, .12), (1, .80, .28)
def dau_loi():
    h = dict(k=.022, sang=(.06, .015, 0)); B = []; r = np.random.default_rng(5)
    for i in range(21): a = pi + (i - 10) * .165; X, Y = sin(a) * .34, -cos(a) * .31; l = .34 + .24 * r.random(); B.append(((X * .8, Y * .8, .50), (X * 1.25, Y * 1.30, .78), (X * (1.15 + .15 * r.random()), Y * 1.25 + .05, .82 + l)))
    for i in range(7): x = (i - 3) * .10; B.append(((x, -.05, .70), (x * 1.3, -.02, .92), (x * 1.7, .06, 1.12 + .22 * (1 - abs(i - 3) / 3))))
    M = [luoi(bom(B, .115, LUA, LUA2, **h), .0185, 4600)]; R = []
    for i in range(11): a = (i - 5) * .27; X, Y = sin(a) * .315, -cos(a) * .315; R.append(((X, Y + .02, .19), (X * 1.10, Y * 1.16, .02), (X * .62, Y * 1.10 - .02, -.18 - .16 * cos(a * 1.3))))
    M.append(luoi(bom(R, .085, (.90, .30, .10), LUA2, **h), .0165, 3000))
    M.append(luoi(soi([ongcong([(.015, -.372, .215), (.14, -.400, .200), (.27, -.385, .215), (.36, -.30, .31)], [.022, .040, .030, .003], mau=LUA2, lop=LONG_, k=.01), ongcong([(.055, -.365, .49), (.15, -.375, .535), (.29, -.29, .60)], [.022, .040, .004], mau=LUA, lop=LONG_, sang=(.2, .05, .01), k=.01)]), .0095, 1300))
    M.append(dt(luoi([vanh((0, .005, .575), .372, .034, R=(.10, 0, 0), mau=VANG, bong=1, k=.01)] + [bau((sin(a) * .385, -cos(a) * .385, .585 + .04 * cos(a)), (.036, .036, .036), mau=VANG, bong=1, k=.01) for a in np.arange(12) * tau / 12] + [bau((0, -.375, .64), (.090, .035, .105), mau=VANG, bong=1, k=.01)], .0125, 2600), KIM, .8)); M.append(dt(luoi([bau((0, -.402, .645), (.052, .026, .065), mau=(.5, .85, 1), sang=(.25, .55, .8), bong=1, k=.004)], .008, 260), MEN)); return gop(M)
c.nguoi("thienloi", da=XANH, dau=dict(toc=LUA, kieu="troc", mo=.7, mat=(1., .82, .25), rmat=(.080, .098), moi=0, ma_hong=.25), chan=("hai", (.20, .15, .24)), nam=1., them_lop=lop_loi, bo_dau=range(14, 50), dau_them=dau_loi, nep=.004)
c.tu_dong("tiger", lop_mau((VAI_, .5), them=lambda cc, g, i, m: (THIT, .5) if abs(cc[0] - .9) < .05 and abs(cc[1] - .66) < .05 else (LONG_, .5) if cc.max() < .2 else None), tam=2300, mn=76)
c.xong()
