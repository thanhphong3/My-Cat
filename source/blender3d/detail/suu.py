import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Chuong("suu")
D1, D2, MOM, SUNG, SON, VANG, DAYT = (.26, .27, .36), (.50, .53, .66), (.90, .80, .80), (.94, .88, .76), (.86, .14, .12), (.98, .76, .32), (.80, .62, .36)
da = loang_(D1, D2, 5.); th = dict(bong=.55, vien=1, lop=LONG_)
def sung(D, r, c1, c2, k=.02, s0=26., **o):
    """ridged horns, darkening toward the tips"""
    D = np.array(D, F); C_ = cong(D, 8); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]); a, b = np.array(c1, F), np.array(c2, F)
    def m(P, N): t = l[np.argmin(((P[:, None] - C_[None]) ** 2).sum(2), 1)] / l[-1]; return tron(a, b, np.clip(t * 1.25 - .15, 0, 1)) * (1 - .22 * (np.sin(t * s0 * l[-1] * 2.2) > .55) * (t < .7))[:, None]
    return ongcong(D, r, n=8, mau=m, k=k, **{**dict(bong=.9, vien=.6, lop=MEN), **o})
def dau():
    def mau(P, N):
        q = da(P, N); x, y, z = P.T; q = tron(q, V3(*MOM), ss(.06, -.03, kc(P, (0, -.50, .03), (1.35, 1.15, 1.)) - .20)); q = tron(q, V3(.96, .60, .60), (np.exp(-kc(P, (.30, -.26, .10), .075) ** 2) + np.exp(-kc(P, (-.30, -.26, .10), .075) ** 2)) * .5); return tron(q, V3(.70, .72, .82), ss(.02, -.02, kc(P, (0, -.36, .44), (1., 1., 1.25)) - .055))
    d = dict(mau=mau, **th); L = [bau((0, .03, .240), (.410, .385, .345), k=.02, **d), bau((0, -.27, .105), (.250, .22, .19), k=.10, **d), bau((0, -.455, .045), (.235, .170, .155), k=.07, **d), bau((0, -.43, -.075), (.150, .125, .060), k=.05, **d)] + soi([bau((.22, -.10, .10), (.18, .21, .17), k=.08, **d), bau((.16, -.275, .405), (.11, .05, .036), k=.06, **d), bau((.095, -.605, .085), (.040, .035, .028), R=(0, .5, .5), k=.022, tru=True), ong([(.0, -.628, -.030), (.07, -.612, -.040), (.150, -.54, -.018)], .007, tru=True, k=.016)])
    M = [dung(L, .0145, 7600, lan=2), luoi(soi([bau((.095, -.588, .083), (.030, .020, .021), mau=(.17, .10, .13), k=.004)]), .008, 160)]
    M.append(luoi(soi([sung([(.24, .05, .46), (.46, .08, .50), (.60, .16, .68), (.56, .20, .90), (.40, .17, 1.04)], lambda u: .098 * (1 - u) ** .72 + .006, SUNG, (.42, .34, .33))]), .0125, 2400)); K = []
    for i, (x, a) in enumerate(((0, 0), (.09, .5), (-.09, -.5), (.05, -.35), (-.05, .4), (.15, .8), (-.15, -.8))): K.append(((x, -.02, .55), (x + a * .12, -.17, .64), (x + a * .24, -.33 + abs(a) * .05, .51)))
    M.append(luoi(bom(K, .058, (.13, .12, .17), (.30, .29, .38), k=.016), .0105, 1500)); M.append(dt(luoi([vanh((0, -.625, .0), .070, .015, R=(.45, 0, 0), mau=VANG, bong=1)], .008, 500), KIM, .8))
    for s in (1, -1): M.append(day_([(s * .07, -.60, -.02), (s * .275, -.43, .01), (s * .405, -.10, .13), (s * .36, .14, .24)], .0175, DAYT, bong=.3))
    # red bow tied at the horn base
    M.append(dt(luoi([vanh((.34, .07, .485), .098, .026, R=(.2, 1.32, .1), mau=SON), bau((.35, -.045, .50), (.040, .035, .040), mau=SON, k=.012), ongcong([(.35, -.05, .50), (.44, -.12, .56), (.47, -.10, .47), (.36, -.06, .49)], [.030, .045, .040, .02], mau=SON, k=.014), ongcong([(.35, -.05, .50), (.27, -.13, .57), (.24, -.12, .47), (.34, -.06, .49)], [.030, .045, .040, .02], mau=SON, k=.014), ongcong([(.35, -.055, .48), (.40, -.10, .38), (.44, -.08, .29)], [.02, .032, .026], mau=SON, k=.014)], .0095, 1500), VAI_)); return khuat(gop(M), .3, .6)
c.dat("suu.0", dau); E = mat_con((.50, .28, .14), 0, .120, .146); c.dat("suu.1", lambda: E(1)); c.dat("suu.2", lambda: E(-1))
for i, s in ((3, -1), (4, 1)): c.dat(f"suu.{i}", lambda s=s: doi(lat(la_tai(.38, .125, .03, .0, D2, (.93, .66, .66), cong=1.5, ch=D1), s), (s * .03, .02, -.10), (0, s * 1.80, 0)))
def than():
    B = Than(); bung = lambda P, N: tron(da(P, N), V3(.72, .72, .80), ss(-.08, -.18, P[:, 1]) * ss(.15, .05, np.abs(P[:, 0])) * ss(.62, .45, P[:, 2])); B.than([((0, .10, .225), (.285, .275, .245)), ((0, .05, .40), (.235, .230, .21)), ((0, -.01, .53), (.205, .195, .175))], bung, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.165, .145], mau=bung, xuong="than", k=.10, **th))
    vo = lambda f, z0, z1: lambda P, N: tron(da(P, N), V3(.20, .19, .27), ss(z0, z1, f(P))); B.chan([.096, .086, .074, .070, .070], [.128, .108, .082, .070, .070], vo(B.zt, .24, .40), vo(B.zc, .28, .42), dui=1.08, vai=1.08, **th); B.mong(.088, (.16, .13, .16), che=True); return B.xong()
if c.can("suu.da"): c.da(than())
def duoi():
    r = np.random.default_rng(1); B = []
    for i in range(9): a = i * 2.4; q = .012 + .035 * sqrt_(i / 9); B.append(((cos(a) * q * .4, sin(a) * q * .4, .92), (cos(a) * q * 2.6, sin(a) * q * 2.6, 1.10), (cos(a) * q, sin(a) * q, 1.36 - .12 * r.random())))
    return luoi([ongcong([(0, 0, -.05), (0, 0, .5), (0, 0, 1.0)], [.052, .036, .026], mau=da, k=.02, **th)] + bom(B, .044, (.12, .11, .16), (.32, .30, .40), k=.012), .0115, 2200)
if c.can("suu.duoi"): c.duoi(duoi())
def mo():
    L = [vanh((0, -.03, .655), .287, .028, R=(.14, 0, 0), mau=DAYT, lop=VAI_), vanh((0, -.035, .690), .278, .018, R=(.14, 0, 0), mau=SON, lop=VAI_)]; g = lambda P, N: tron(V3(.44, .25, .14), V3(.76, .50, .28), np.clip(fbm(P * A(3, 3, .7), 6.) * 1.5 - .3, 0, 1)); return gop([luoi(L, .010, 1500), tienv([(0, .0), (.075, .005), (.10, .02), (.108, .06), (.094, .150), (.080, .175), (.05, .19), (0, .195)], g, (0, -.375, .395), 20, GO_), tienv([(.100, .045), (.114, .05), (.114, .075), (.101, .08)], VANG, (0, -.375, .395), 20, KIM, .8, bong=1), luoi([ong([(0, -.375, .39), (0, -.375, .345)], .012, mau=(.4, .25, .14), lop=GO_), bau((0, -.375, .34), (.034, .034, .034), mau=VANG, bong=1, lop=KIM, k=.004)], .008, 260)])
c.dat("suu.5", mo)
c.dat("suu.8", lambda: chat_(c.lay("suu.8"), NCO, .5)); c.dat("suu.9", lambda: bui_co((.20, .40, .14), (.70, .90, .38), 10, 5, .62, .085, .42)); c.dat("suu.10", lambda: nha_tranh(2.6, 2.0, 1.5, s=2)); c.dat("suu.11", lambda: dong_rom(r=1.08, h=2.5)); c.dat("suu.12", lambda: bui_tre(9, 7.2, (.34, .54, .22), (.42, .66, .26), s=6)); c.dat("suu.13", lambda: nui_(66, 25, (.14, .28, .26), (.34, .50, .50), 20, 2.6, 2, .6))
def trau_con(tam=2600):
    d = dict(mau=da, **th); L = [ong([(0, .50, .66), (0, .1, .64), (0, -.30, .68)], [.25, .30, .28], k=.1, **d), bau((0, -.62, .80), (.19, .25, .19), k=.08, **d), bau((0, -.88, .70), (.13, .12, .11), mau=MOM, k=.05, **th), ongcong([(0, .72, .72), (0, .84, .56), (0, .82, .28)], [.03, .022, .035], k=.02, **d)]; Q = [sung([(.10, -.62, .92), (.30, -.58, .96), (.40, -.52, 1.12), (.30, -.50, 1.28)], lambda u: .062 * (1 - u) + .006, SUNG, (.42, .34, .33)), bau((.13, -.80, .84), (.034, .026, .040), mau=(.05, .04, .05), bong=1, k=.006), ongcong([(.14, -.56, .84), (.34, -.54, .78)], [.05, .02], k=.03, **d)]
    for y in (-.34, .40): Q += [ong([(.17, y, .56), (.17, y, .12)], [.105, .075], k=.05, **d), ong([(.17, y, .12), (.17, y - .01, .0)], [.075, .085], mau=(.17, .14, .16), k=.01)]
    return luoi(L + soi(Q), .024, tam)
c.dat("suu.6", trau_con)
# The Kite Boy
c.nguoi("dieu", da=(.95, .72, .54), dau=dict(toc=(.11, .08, .09), kieu="choai", mo=.2, mat=(.34, .20, .10)), chan=("tran",), nam=1., giu_dau=20)
# The Fox Spirit: new fox head, white fur on chest and cheeks
CAM, CAM2, NGA, NAU = (1., .60, .24), (.82, .36, .13), (1, .95, .87), (.26, .13, .12)
def dau_cao():
    f0 = loang_(CAM2, CAM, 5.)
    def mau(P, N): x, y, z = P.T; q = f0(P, N); q = tron(q, V3(*NGA), ss(.03, -.03, z + .02 - .28 * np.abs(x) + .10 * ss(-.2, -.45, y)) * ss(.12, -.05, y)); return tron(q, V3(*NGA), ss(.016, -.012, kc(P, (.10, -.17, .205), (1.2, 1., .75)) - .035) + ss(.016, -.012, kc(P, (-.10, -.17, .205), (1.2, 1., .75)) - .035))
    d = dict(mau=mau, bong=.5, vien=1, lop=LONG_); L = [bau((0, .01, .055), (.275, .260, .235), k=.02, **d), ong([(0, -.16, .01), (0, -.34, -.03), (0, -.47, -.045)], [.150, .085, .048], k=.08, **d)] + soi([bau((.15, -.07, -.03), (.13, .13, .11), k=.06, **d), tum((.18, -.04, -.03), (.40, .04, -.16), .085, k=.04, **d), tum((.15, -.05, -.10), (.28, .02, -.28), .075, k=.04, **d), tum((.20, .0, .04), (.42, .08, -.02), .065, k=.04, **d)])
    M = [dung(L, .0105, 6500, lan=2, lmin=.005), luoi([bau((0, -.515, -.030), (.036, .028, .028), mau=(.10, .06, .08), bong=1, k=.004)], .006, 200), luoi([bau((0, -.215, .205), (.024, .014, .042), mau=(.90, .16, .14), sang=(.35, .05, .04), k=.004)], .006, 150)]
    for s in (1, -1): M.append(doi(lat(la_tai(.44, .118, .06, 0, CAM, NGA, ch=NAU), s), (s * .15, .04, .20), (0, s * .20, 0))); p = (s * .118, -.205, .088); M.append(mat9(p, .058, .070, .040, (.98, .74, .22), 1, xoay=s * .52, lat=1)); M.append(luoi([mi_mat(p, .062, .070, s * .52, R=.012, a0=-.05, a1=2.85, day=.05, s=s, mau=(.12, .05, .05), duoi=.7)], .005, 260))
    return khuat(gop(M), .25, .6)
c.dat("hotinh.2", dau_cao)
def long_xu(k, a=.018): return lambda P: a * (nhieu(P * A(1, 1, .35), k, 3) - .4)
def lop_cao(cc, g, i, m):
    if cc[0] > .75 and cc[1] < .25: return (VAI_, .5)
    if cc[2] < .4 and cc[1] > .7: return (KIM, .7)
    return (LONG_, .5)
def duoi_cao(i, L=.31):
    """one tail segment: puffy in the middle, pointed tip; fur tufts flaring at the edge"""
    R = [.075, .150, .185, .190, .170, .120, .004]; r0 = [.05, .125, .175, .19, .18, .150, .105][i]; r1 = [.125, .175, .19, .18, .150, .105, .004][i]; m = lambda P, N: tron(loang_(CAM2, CAM, 6.)(P, N), V3(*NGA), ss(.10, .22, P[:, 2] + (i - 4) * L + .035 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); d = dict(mau=m, bong=.4, vien=1, lop=LONG_); K = [ong([(0, 0, -.03), (0, 0, L * .5), (0, 0, L + (.02 if i < 6 else .14))], [r0, (r0 + r1) / 2 * 1.04, r1], k=.03, **d)]
    for j in range(5): a = j * tau / 5 + i * .7; K.append(tum((cos(a) * r0 * .82, sin(a) * r0 * .82, .02), (cos(a) * (r0 * 1.02 + .02), sin(a) * (r0 * 1.02 + .02), L * .95), max(.02, r0 * .34), k=.025, **d))
    return luoi(K, .0165, 850)
for i in range(7):
    if c.can("hotinh.12"):
        x = c.K.them(duoi_cao(i))
        for j in range(9): c.L[c.lay(f"hotinh.{12 + 7 * j + i}")["kk"]] = x
gd = lambda i, q: long_xu(9. if i > 11 else 14., .055 if 12 <= i < 75 else .010); gd.theo_khoi = True; td = lambda i, q: 900 if i > 11 else 3600 if i < 2 else 1500; td.theo_khoi = True; mnd = lambda i, q: 34 if i > 11 else 84; mnd.theo_khoi = True
c.tu_dong("hotinh", lop_cao, gai=gd, tam=td, mn=mnd)
# The Mud Ox
B1, B2 = (.30, .20, .13), (.58, .42, .28); bun = lambda P, N: tron(V3(*B1), V3(*B2), np.clip(fbm(P, 3.2, 1) * 1.3 - .25 + .25 * N[:, 2], 0, 1)); gb = lambda P: .030 * (fbm(P, 3., 2) - .5) - .012 * ss(.03, .0, o_vo(P, 3.4, 5)[0])
def dau_trau():
    d = dict(mau=bun, bong=.75, vien=.6, lop=DA_, tso=.1); L = [bau((0, .04, .02), (.33, .35, .29), k=.05, **d), ong([(0, -.16, -.04), (0, -.36, -.09), (0, -.54, -.12)], [.26, .205, .19], k=.10, **d), bau((0, -.58, -.10), (.205, .13, .135), k=.06, **d), bau((0, -.18, .20), (.20, .14, .08), k=.08, **d)] + soi([bau((.21, -.24, .135), (.13, .08, .045), R=(0, .45, .3), k=.04, **d), bau((.205, -.30, .055), (.062, .055, .048), k=.03, tru=True), bau((.095, -.70, -.06), (.042, .04, .034), k=.025, tru=True), ongcong([(.24, .06, .02), (.46, .10, -.04), (.62, .12, -.16)], [.10, .11, .02], dep=((0, 1, 0), 2.4), k=.05, **d)])
    for i in range(9): a = (i - 4) * .28; L.append(tum((sin(a) * .20, -.42 + .1 * cos(a), -.24), (sin(a) * .22, -.42 + .1 * cos(a), -.36 - .10 * bam(np.array([i, 1, 2.]))), .034, k=.03, **d))
    M = [luoi(L, .0165, 7000, gai=gb), luoi(soi([bau((.205, -.292, .058), (.046, .040, .034), mau=(1, .82, .4), sang=(.95, .55, .14), k=.004)]), .009, 360), luoi(soi([sung([(.18, .05, .16), (.46, .08, .16), (.72, .14, .34), (.74, .20, .68), (.52, .20, .92)], lambda u: .125 * (1 - u) ** .7 + .006, (.62, .50, .38), (.20, .15, .12), s0=14.)]), .018, 2600)]
    r = np.random.default_rng(2); n = 60; a = r.random(n) * tau; q = np.sqrt(r.random(n)) * .20; P = np.stack([np.cos(a) * q, np.sin(a) * q * .8 - .05, np.full(n, .27)], 1); M.append(phien_la(P, np.stack([np.cos(a) * .5, np.sin(a) * .5, np.ones(n)], 1), np.stack([-np.cos(a), -np.sin(a), .4 * np.ones(n)], 1), r.uniform(.14, .30, n), .045, (.24, .42, .12), (.66, .84, .32), -.3, None, 3, CO_)); return khuat(gop(M), .4, .7)
c.dat("traubun.1", dau_trau)
def lop_bun(cc, g, i, m): return (CO_, .5) if cc[1] > cc[0] else (VAI_, .5) if cc[1] < .3 and cc[0] > .7 else (DA_, .1)
c.tu_dong("traubun", lop_bun, gai=gb, tam=lambda i, q: 0) if 0 else c.tu_dong("traubun", lop_bun, gai=gb, tam=4200, mn=84)
c.tu_dong("suu", lop_mau((VAI_, .5)), bo=["suu.14"], tam=1600); c.dat("suu.14", lambda: tu_nan(c.lay("suu.14"), lop_mau((DA_, .3))))
c.xong()
