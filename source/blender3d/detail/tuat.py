import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("tuat")
D1, D2, D3, REU, REU2, GO1, GO2, ONG, VOI, RM1, RM2, VANG, SON, KEM, MUC = (.72, .77, .82), (.46, .51, .60), (.93, .945, .93), (.50, .68, .30), (.26, .42, .20), (.60, .40, .26), (.28, .18, .14), (.80, .46, .32), (.90, .86, .76), (.92, .76, .44), (.56, .40, .22), (.98, .76, .32), (.88, .17, .14), (.98, .93, .84), (.12, .10, .15)
th = dict(bong=.35, vien=.8, lop=DA_, tso=.15); kv = dict(mau=VANG, bong=1, lop=KIM)
def da_(P, N, lung=1.):
    """polished stone with grain, moss clinging where the rain hits"""
    q = tron(V3(*D2), V3(*D1), np.clip(.55 + .45 * N[:, 2] + (fbm(P, 5.) - .5) * .8, 0, 1)); v = np.abs(fbm(P, 3.2, 5) - .5); q = q * (1 - .20 * ss(.020, .0, v))[:, None]; r = ss(.60, .72, fbm(P, 4.2, 9) + .30 * (np.clip(N[:, 2] * .7 + N[:, 1] * .45, -.6, 1) - .45)) * lung; return tron(q, tron(V3(*REU2), V3(*REU), np.clip(fbm(P, 16.) * 1.5 - .2, 0, 1)), r)
def dau():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); A3 = np.stack([ax, y, z], 1); q = da_(P, N, ss(-.10, .06, y) * ss(.12, .26, z)); f = np.minimum(kc(A3, (.045, -.42, .075), (1., 1., .85)) - .155, kc(A3, (.185, -.27, .37), (1.2, 1., .5)) - .062); q = tron(q, V3(*D3), ss(.02, -.02, f)); return tron(q, V3(1, .58, .52), np.exp(-kc(A3, (.29, -.25, .075), .066) ** 2) * .55)
    d = dict(mau=m, **th); L = [bau((0, .03, .255), (.395, .380, .340), k=.02, **d), bau((0, -.18, .10), (.30, .22, .20), k=.09, **d), bau((0, -.37, .085), (.200, .195, .135), k=.07, **d)] + soi([bau((.085, -.475, .052), (.112, .092, .088), k=.022, **d), bau((.28, -.10, .10), (.14, .14, .15), k=.07, **d), bau((.170, -.292, .418), (.115, .055, .040), k=.05, **d), ongcong([(0, -.578, .115), (0, -.575, .02), (.075, -.555, -.018), (.145, -.49, .005)], .0085, tru=True, k=.012)]) + [bau((0, -.45, -.040), (.085, .075, .050), k=.03, **d)]
    M = [dung(L, .0140, 7600, lan=2, lmin=.005), luoi([bau((0, -.562, .160), (.083, .052, .056), mau=lambda P, N: tron(V3(.12, .10, .16), V3(.42, .42, .54), ss(.5, 1., N[:, 2]) * .6), bong=1, lop=MEN, k=.01)] + soi([bau((.036, -.604, .150), (.016, .02, .013), tru=True, k=.01)]), .0100, 520)]; r = np.random.default_rng(5); B = []
    for i in range(11): a = i * 2.4; q = .15 * sqrt_(i / 11); B.append(tum((cos(a) * q, .06 + sin(a) * q, .57 - q * .5), (cos(a) * (q + .05), .08 + sin(a) * (q + .04), .655 - q * .5 + .03 * r.random()), .036, mau=lambda P, N: tron(V3(*REU2), V3(*REU) * 1.12, ss(.56, .66, P[:, 2])), k=.014, lop=CO_, bong=.3))
    M.append(luoi(B, .0125, 1100)); M.append(luoi(soi([ongcong([(.10, -.365, .455), (.19, -.348, .495), (.29, -.265, .455)], [.010, .023, .007], mau=(.30, .34, .42), k=.004, **th)]), .0085, 360)); return khuat(gop(M), .3, .55)
c.dat("tuat.0", dau); E = mat_con((.55, .34, .16), 0, .120, .146)
def mat(): return E(1)
c.dat("tuat.1", mat); c.dat("tuat.2", mat)
def tai(s):
    m = lambda P, N: tron(da_(P, N, .8), V3(.92, .66, .62), ss(.3, -.2, N[:, 1]) * ss(.0, .05, P[:, 2] + .06) * ss(.13, .08, np.abs(P[:, 0] * s - .11)) * .8); d = dict(mau=m, **th); return dung([ongcong([(s * .03, .0, -.02), (s * .13, -.01, .10), (s * .225, -.065, .02), (s * .235, -.110, -.125)], lambda u: .085 * np.sin(pi * np.minimum(1, .24 + .66 * u)) ** .7 + .012, dep=((0, 1, .25), 2.3), k=.03, **d)], .0115, 1300, lan=1, lmin=.006)
c.dat("tuat.3", lambda: tai(-1)); c.dat("tuat.4", lambda: tai(1))
if c.can("tuat.da"):
    B = Than(); m = lambda P, N: tron(da_(P, N, ss(-.08, .06, P[:, 1])), V3(*D3), ss(.03, -.02, np.abs(P[:, 0]) - .135) * ss(-.05, -.12, P[:, 1]) * ss(.06, .14, P[:, 2]) * .85); B.than([((0, .10, .225), (.278, .272, .245)), ((0, .05, .40), (.232, .226, .21)), ((0, -.01, .53), (.208, .200, .18))], m, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.170, .155], mau=m, xuong="than", k=.10, **th))
    ch = lambda f: lambda P, N: tron(da_(P, N, .35), V3(*D3), ss(.30, .36, f(P))); B.chan([.100, .092, .080, .074, .070], [.136, .115, .086, .074, .070], ch(B.zt), ch(B.zc), dui=1.04, vai=1.04, **th); B.ban(.094, D3, .0, 4, None, **th); c.da(B.xong(.0135, 8600, None, 2, .08, 17000))
if c.can("tuat.duoi"): c.duoi(ong_duoi(lambda u: .052 + .070 * np.maximum(0, np.sin(np.clip(u * 1.05, 0, 1) * pi)) ** 1.2 * (1 - .15 * u) - .050 * ss(.93, 1., u), lambda P, N, u, w: tron(da_(P, N, .9), V3(*D3), ss(.70, .74, u + .02 * np.sin(w * tau * 7))), n=40, k=18, dai=.78, lop=DA_, bong=.35, tso=.15))
def vong_khoa():
    R = (.16, 0, 0); return gop([luoi([vanh((0, -.03, .625), .275, .036, R=R, mau=lambda P, N: tron(V3(.62, .08, .09), V3(.98, .26, .20), np.clip(.4 + .5 * N[:, 2], 0, 1)), bong=.7, lop=VAI_, k=.004)], .0135, 1000), luoi([bau((sin(a) * .312, -.03 - cos(a) * .312, .625 - cos(a) * .05), (.020,) * 3, k=.002, **kv) for a in np.linspace(-2.2, 2.2, 12)], .0095, 420), luoi([vanh((0, -.340, .500), .040, .0125, R=(pi / 2, 0, 0), k=.003, **kv), vanh((0, -.345, .400), .058, .0165, R=(pi / 2, 0, 0), k=.004, **kv), bau((0, -.345, .335), (.024, .020, .016), k=.004, **kv), ongcong([(0, -.345, .34), (0, -.345, .165)], .0175, k=.004, **kv), hop((.045, -.345, .190), (.040, .011, .016), .004, k=.004, **kv), hop((.040, -.345, .245), (.034, .011, .014), .004, k=.004, **kv), hop((.070, -.345, .190), (.012, .011, .028), .004, k=.004, **kv)], .0085, 1100)])
c.dat("tuat.5", vong_khoa)
# ---- children and villagers (one mesh per person)
def nguoi_nho(ao, quan, toc, chom=False, duoc=False, non=False):
    va = lambda q: dict(mau=lambda P, N, q=q: V3(*q) * (.86 + .22 * np.clip(N[:, 2], -1, 1) + .06 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))[:, None], lop=VAI_, bong=.2); D = dict(mau=(1, .80, .64), lop=THIT, bong=.35)
    L = [bau((0, 0, .50), (.185, .155, .20), k=.02, **va(ao)), ong([(0, 0, .40), (0, 0, .30)], [.185, .205], k=.04, **va(ao)), ong([(0, 0, .66), (0, 0, .78)], [.07, .07], k=.02, **D)] + soi([ong([(.09, 0, .34), (.095, 0, .10)], [.090, .078], k=.01, **va(quan)), bau((.095, -.045, .04), (.062, .10, .048), k=.01, **D)]); T = [[(.15, 0, .67), (.30, -.08, .70), (.30, -.16, .90)] if duoc else [(.15, 0, .67), (.28, -.04, .54), (.25, -.15, .44)], [(-.15, 0, .67), (-.28, -.04, .54), (-.25, -.15, .44)]]
    for t in T: L += [ongcong(t, [.066, .066, .074], k=.012, **va(ao)), bau(np.array(t[2]) + (0, -.01, .03 if duoc else -.02), (.052, .052, .056), k=.006, **D)]
    M = [luoi(L, .022, 2600)]; tc = dict(mau=lambda P, N: tron(V3(*toc), V3(*toc) + .22, ss(.3, 1., N[:, 2])), lop=LONG_, bong=.8)
    M.append(luoi([bau((0, 0, 1.01), (.262, .245, .245), k=.01, mau=lambda P, N: tron(V3(1, .80, .64), V3(1, .46, .38), np.exp(-kc(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1), (.165, -.19, .93), .055) ** 2) * .7), lop=THIT, bong=.35), bau((0, -.248, .965), (.018, .014, .014), k=.012, **D), ongcong([(-.045, -.243, .885), (0, -.250, .872), (.045, -.243, .885)], .0085, mau=(.70, .22, .20), k=.004)] + soi([bau((.258, .0, .99), (.032, .04, .055), k=.012, **D)]), .019, 1300)); M += [mat9((s * .098, -.205, 1.015), .050, .066, .04, (.26, .15, .09), 0, xoay=s * .35, lat=1, n=14) for s in (1, -1)]
    H = [bau((0, .045, 1.075), (.282, .262, .232), k=.01, **tc), bau((0, -.30, .92), (.34, .20, .23), k=.035, tru=True)] + soi([tum((.05, -.17, 1.27), (.13, -.245, 1.12), .055, k=.02, **tc), tum((.18, -.10, 1.24), (.255, -.14, 1.02), .05, k=.02, **tc)])
    if chom: H += soi([bau((.21, .02, 1.27), (.085, .085, .085), k=.008, **tc), vanh((.185, .02, 1.225), .045, .016, mau=SON, lop=VAI_, k=.004)])
    M.append(luoi(H, .0185, 1500))
    if duoc: M += [tru_(.028, .032, .72, GO1, (.30, -.17, .78), 8), luoi([bau((.30, -.17, 1.50), (.055, .055, .07), mau=RM2, k=.004)], .02, 120), ngon((.30, -.17, 1.50), .10, .26)]
    if non: M.append(non_(1.43, .40, .22))
    return khuat(gop(M), .3, .4)
def ngon(p, r, h, e=(1.3, .60, .14)):
    f = lambda k, t: tienv([(0, 0), (r * .8 * k, h * .10), (r * k, h * .28), (r * .72 * k, h * .55), (r * .3 * k, h * .82), (0, h)], lambda P, N: tron(V3(*t), V3(1, .92, .56), ss(p[2] + h * .8, p[2], P[:, 2])), p, 12, GIAY, .5, bong=0, e=e); return gop([f(1, (1, .46, .14)), doi(f(.62, (1, .9, .5)), (p[0] * .0, -r * .18, 0))])
def non_(z, R, h, y0=0, vanh_=8):
    f = lambda u, w: np.stack([np.cos(w * tau) * (.004 + R * u), y0 + np.sin(w * tau) * (.004 + R * u), z - h * u ** .94 + .004 * np.sin(u * vanh_ * tau)], 1); return tam_(f, 22, 40, lambda P, N, u, w: tron(V3(*RM2), V3(1, .86, .56), np.clip(.55 + .4 * np.cos(u * vanh_ * tau) + .12 * np.sin(w * tau * 60), 0, 1)), ROM_, .5, .016, .35, .5)
try: ROM_
except NameError: ROM_ = 13
for k, a in {"tuat.6": ((.90, .32, .24), (.26, .24, .36), (.10, .08, .10), True), "tuat.7": ((.32, .60, .72), (.36, .28, .24), (.13, .10, .09)), "tuat.8": ((.98, .76, .32), (.24, .36, .34), (.10, .08, .10), True), "tuat.9": ((.54, .36, .26), (.20, .18, .26), (.10, .08, .09), False, True, True), "tuat.10": ((.36, .48, .40), (.20, .18, .26), (.12, .10, .10), False, True)}.items(): c.dat(k, lambda a=a: nguoi_nho(*a))
c.dat("tuat.11", lambda: chat_(c.lay("tuat.11"), 0))
# ---- village gate
def gach(P, N, gc=.30, gd=.62):
    d = np.where(np.abs(N[:, 1]) > np.abs(N[:, 0]), P[:, 0], P[:, 1]); q = (P[:, 2]) / gc; r = np.floor(q); f = q % 1; g = (d / gd + (r % 2) * .5 + 40) % 1; o = np.minimum(np.minimum(f, 1 - f) * gc, np.minimum(g, 1 - g) * gd); h = np.sin(r * 12.9 + np.floor(d / gd + (r % 2) * .5 + 40) * 78.2) * 43758.5; h = h - np.floor(h); return tron(V3(.72, .62, .52), tron(V3(.62, .30, .22), V3(.94, .56, .38), h), ss(.012, .030, o / (gc / .30)))
def tuong_gach(x0, x1, y, z0, z1, day, k=1.):
    """brick block: front, back and both sides finely subdivided so the brick pattern stays crisp"""
    M = []; H_z = int((z1 - z0) / .06 / k); W_ = .075 * k; gx = lambda P, n: gach(P, np.tile(A(*n), (len(P), 1)), .30 * k, .62 * k)
    for s in (1, -1): f = lambda u, w, s=s: np.stack([x0 + (x1 - x0) * w, np.full_like(u, y + s * day), z0 + (z1 - z0) * u], 1); M.append(_dung_mat(tam_(f, H_z, int((x1 - x0) / W_), lambda P, N, u, w: gx(P, (0, 1, 0)), DA_, .1), A(0, s, 0)))
    for s, x in ((-1, x0), (1, x1)): f = lambda u, w, x=x: np.stack([np.full_like(u, x), y - day + 2 * day * w, z0 + (z1 - z0) * u], 1); M.append(_dung_mat(tam_(f, H_z, max(1, int(2 * day / W_)), lambda P, N, u, w: gx(P, (1, 0, 0)), DA_, .1), A(s, 0, 0)))
    return gop(M)
def _dung_mat(m, d):
    if (m["n"] @ d).mean() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return m
voi = lambda P, N, *a_: tron(V3(.68, .60, .52), V3(.97, .93, .84), np.clip(fbm(P * A(1, 1, .6), 1.6, 4) * 1.7 - .25, 0, 1)); go = lambda P, N, *a_: tron(V3(*GO2), V3(.62, .40, .25), np.clip(fbm(P * A(3, 1, .3), 2.6) * 1.9 - .45, 0, 1)); qv = dict(c=voi, v=.03, lop=DAT_, tso=.5)
def cong_lang():
    M = []
    for s in (1, -1): M += [tuong_gach(*sorted((s * 3.35 - .62, s * 3.35 + .62)), 0, 0, 4.7, .75), hopv((s * 3.35, 0, .17), (.78, .92, .18), lambda P, N: tron(V3(*D2), V3(*D1), fbm(P, 2.)), .04, DA_), hopv((s * 3.35, 0, 4.55), (.74, .87, .08), **qv), hopv((s * 3.35, 0, 4.68), (.80, .93, .06), **qv)]
    n = 36; V = []                                      # solid arch
    def vom(u, w): a = pi * w; k = 1 + u * .34; return np.stack([-np.cos(a) * 2.75 * k, np.full_like(u, 0.), 3.35 + np.sin(a) * 1.25 * (1 + u * .5)], 1)
    for y, d in ((-.62, -1), (.62, 1)): M.append(_dung_mat(tam_(lambda u, w, y=y: vom(u, w) + A(0, y, 0), 5, 60, lambda P, N, u, w: tron(voi(P, N), V3(.70, .60, .52), ss(.06, .02, np.abs(((w * 17) % 1) - .5)) * .7), DAT_), A(0, d, 0)))
    M.append(tam_(lambda u, w: vom(np.zeros_like(u), w) + np.stack([0 * u, -.62 + 1.24 * u, 0 * u], 1), 4, 48, voi, DAT_)); M.append(hopv((0, 0, 5.05), (4.05, .725, .375), **qv)); M += [hopv((0, 0, z), (4.15, .80, .05), **qv) for z in (4.70, 5.40)]
    M += [hopv((0, -.76, 5.05), (1.42, .05, .33), VANG, .02, KIM, .5, bong=.8), hopv((0, -.79, 5.05), (1.34, .05, .26), (.66, .09, .09), .02, GO_, .5, bong=.8)]; r = _r(8)
    for i in range(3): x = (i - 1) * .80; M += [hopv((x + dx, -.845, 5.05 + dz), (a, .012, b), VANG, .004, KIM, .5, bong=.9, e=(.16, .10, .02)) for dx, dz, a, b in ((0, .15, .20, .024), (0, 0, .15, .022), (0, -.17, .22, .024), (0, 0, .024, .18), (-.14, -.08, .022, .09), (.14, .07, .022, .08))[: 4 + r.integers(3)]]
    for s in (1, -1): M += [hopv((s * 2.6, 0, 4.2), (.25, .45, .25), go, .03, GO_), hopv((s * 3.35, -.78, 2.6), (.30, .03, 1.45), (.66, .09, .09), .02, GO_, .5, bong=.6)] + [hopv((s * 3.35, -.815, 3.5 - i * .60), (.15 + .03 * (i % 2), .01, .17), VANG, .005, KIM, .5, e=(.10, .06, .01)) for i in range(4)]
    ng = ((.40, .16, .12), (.80, .38, .26)); M += [mai_ngoi(9.4, 3.1, 5.42, .95, *ng, cong=.75, s=1, nw=52), hopv((0, 0, 6.75), (1.8, .55, .42), **qv), mai_ngoi(5.0, 2.4, 7.05, .85, *ng, cong=.65, s=2, nw=30)] + [cua_so((x, -.56, 6.75), .30, .26, (1, .80, .46), (.7, .40, .14), GO2, 3) for x in (-1, 0, 1)]
    M.append(luoi([ongcong([(s * .95, 0, 8.02), (s * .60, 0, 8.22), (s * .35, 0, 8.02), (s * .16, 0, 8.18)], [.02, .07, .09, .04], mau=(.92, .56, .34), bong=.6, lop=MEN, k=.03) for s in (1, -1)] + [bau((0, 0, 8.26), (.16, .10, .16), mau=(1, .74, .34), bong=.9, lop=MEN, k=.01)], .045, 900)); P0 = [((s * (3.35 + .5 * (r.random() * 2 - 1)), -.72 - .1 * r.random(), .45 + .5 * r.random()), (.30, .16, .14)) for s in (1, -1) for _ in range(4)]; M.append(tan_la(P0 + [((3.9, -.3, 5.55), (.5, .5, .14)), ((-3.6, -.75, 4.2), (.34, .12, .5))], 520, .15, .10, REU2, (.66, .80, .36), 3, loi=False)); return khuat(gop(M), 1.6, .5)
c.dat("canhcong.0#3108", cong_lang)
def canh_cua(s):
    M = []
    for i in range(5): x = -s * (.28 + i * .515); M.append(hopv((x, 0, 2.05), (.252, .06, 2.02), lambda P, N, i=i: go(P + A(i * 3.1, 0, 0), N) * (.9 + .1 * (i % 2)), .02, GO_, .1, bong=.4))
    for z in (.7, 2.0, 3.3): M.append(hopv((-s * 1.31, -.075, z), (1.29, .05, .13), (.34, .30, .36), .02, KIM, .3, bong=.6))
    M.append(luoi([bau((-s * (.15 + i * .258), -.135, z), (.060, .045, .060), k=.002, **kv) for i in range(10) for z in (.7, 2.0, 3.3)], .03, 1500)); M.append(luoi([bau((-s * 2.28, -.10, 2.42), (.17, .07, .17), k=.01, **kv), vanh((-s * 2.28, -.17, 2.26), .16, .030, R=(pi / 2, 0, 0), k=.01, **kv)], .026, 700)); return khuat(gop(M), .5, .45)
c.dat("canhcong.1#708", lambda: canh_cua(1)); c.dat("canhcong.2#708", lambda: canh_cua(-1)); c.dat("canhcong.3#5335", lambda: chat_(c.lay("canhcong.3#5335"), 0))
def tuong():
    M = []; r = _r(4); T = []
    for s in (1, -1):
        p = A(s * 4.0, -18.6)
        for i in range(10):
            a = -pi / 2 + s * (.42 + i * .115); q = A(cos(a) * 23.4, sin(a) * 23.4); d = q - p; l = float(np.linalg.norm(d)); n = max(1, int(l / 2.4)); g = np.arctan2(d[1], d[0]); t = d / l
            for j in range(n):
                x, y = p + d * ((j + .5) / n); h = 1.55 + .22 * r.random(); w = l / n
                b = tuong_gach(-w / 2 - .02, w / 2 + .02, 0, 0, h, .30, 1.5); M.append(doi(b, (x, y, 0), (0, 0, g))); M.append(hopv((x, y, h + .05), (w / 2 + .05, .40, .06), voi, .03, DAT_, .5, R=(0, 0, g))); M.append(hopv((x, y, h + .15), (w / 2 + .03, .24, .05), (.74, .36, .25), .03, GO_, .5, R=(0, 0, g)))
                if j % 2 == 0: T.append(((x + t[0] * r.random(), y + t[1] * r.random(), h + .1), (.7, .42, .18)))
            p = q
    M.append(tan_la(T, 1500, .24, .15, REU2, (.62, .78, .34), 5, loi=False)); return khuat(gop(M), 1., .4)
c.dat("canhcong.4#1260", tuong)
c.dat("canhcong.5#2025", lambda: bui_tre(11, 7.2, (.20, .36, .16), (.56, .74, .34), 2, 5, r0=.085, xoe=1.0))
c.dat("canhcong.6#737", lambda: nha_tranh(4.3, 2.8, 2.0, sang=True, s=2, hien=.3))
def da_lang():
    m = cay_da(6, (.16, .32, .16), (.52, .72, .34), (.30, .22, .19), (.58, .46, .36), 4.6, 1500); return doi(m, (-10.5, -24.5, 0), (0, 0, 1.2), (1.85, 1.85, 1.75))
c.dat("canhcong.7#3398", da_lang); c.dat("canhcong.8#255", lambda: dong_rom()); c.dat("canhcong.9#70", lambda: bui_co((.20, .34, .16), (.72, .74, .34), 11, 5, .95, .055, .45))
c.dat("canhcong.10#176", lambda: gop([tienv([(0, 0), (.27, 0), (.27, .10), (.21, .15), (.19, .78), (.25, .84), (.25, .92), (.17, 1.02), (.06, 1.09), (0, 1.1)], lambda P, N: da_(P, N, .5), k=10, lop=DA_), tan_la([((0, 0, 1.03), (.22, .22, .07)), ((.15, -.12, .10), (.16, .16, .07))], 80, .10, .07, REU2, REU, 2, loi=False)]))
c.dat("canhcong.11#1963", lambda: nui_(66, 15, (.16, .18, .36), (.38, .36, .54), 14, 4, 6, .45, k=220))
def den_cong(): return gop([m for s in (1, -1) for m in (day_([(s * 3.0, -17.85, 4.25), (s * 2.9, -17.6, 4.28), (s * 2.9, -17.6, 3.95)], .022, MUC, buoc=.02, tam=60), den_long(p=(s * 2.9, -17.6, 3.62), r=.27, h=.27, c1=(1, .40, .16), c2=(1, .78, .40), k=30))])
c.dat("canhcong.12#384", den_cong); c.dat("canhcong.13#48", lambda: chat_(c.lay("canhcong.13#48"), 0))
# ---- the Gate (boss)
c.dat("canhcong.0#72", lambda: gop([hopv((0, 0, 0), (2.3, .15, .17), lambda P, N: go(P[:, [2, 1, 0]] * A(1, 1, 1), N), .035, GO_, .9, bong=.5)] + [hopv((x, 0, 0), (.07, .18, .20), VANG, .02, KIM, .5, bong=1) for x in (-2, -1, 1, 2)]))
def vien_mat():
    return gop([tienv([(.24, 0), (.40, 0), (.46, .03), (.46, .08), (.40, .13), (.34, .15), (.27, .13), (.24, .08)], lambda P, N: tron(V3(.78, .50, .18), V3(1, .84, .42), np.clip(.5 - .5 * N[:, 1], 0, 1)), (0, .05, 0), 36, KIM, .5, R=(pi / 2, 0, 0), nap=False, bong=1), luoi([bau((sin(a) * .385, -.075, cos(a) * .385), (.036, .03, .036), k=.002, **kv) for a in np.arange(12) * tau / 12], .021, 420), tienv([(0, 0), (.26, 0)], (.16, .20, .20), (0, .02, 0), 24, 0, R=(pi / 2, 0, 0), nap=False)])
def vien_mat0(): return vien_mat()
c.dat("canhcong.1#380", vien_mat0); c.dat("canhcong.4#380", vien_mat0)
def trong_mat():
    m = mat9((0, .02, 0), .235, .235, .19, (.30, .96, .72), 1, n=26); return m
c.dat("canhcong.2#292", trong_mat); c.dat("canhcong.5#292", trong_mat)
def mi_cong():
    f = lambda u, w: np.stack([-np.cos(pi * w) * .36, np.full_like(u, -.10) - .05 * np.sin(pi * w) * np.sin(pi * u * .9), np.sin(pi * w) * .36 * (1 - u) + .02], 1); return _dung_mat(tam_(f, 8, 24, lambda P, N, u, w: tron(V3(.86, .58, .24), V3(.46, .26, .14), ss(.7, 1., u)), KIM, .5, .02, .9), A(0, -1, 0))
c.dat("canhcong.3#102", mi_cong); c.dat("canhcong.6#102", mi_cong)
c.dat("canhcong.7#368", lambda: luoi([k for s in (1, -1) for k in (vanh((s * .45, 0, 0), .22, .046, R=(pi / 2, 0, 0), k=.004, **kv), bau((s * .45, .0, .235), (.10, .05, .07), k=.02, **kv))], .024, 1300))
c.dat("canhcong.8#45", lambda: phien_la([(0, -.4, 0)], [(0, 1, .06)], [(0, 0, 1)], .80, .34, (.62, .56, .20), (.86, .80, .36), .10, None, 5, LA_, .4))
VB = [((.76, .58, .36), (.94, .80, .56), (.80, .24, .18)), ((.50, .40, .36), (.72, .60, .50), (.30, .46, .54)), ((.70, .48, .36), (.90, .68, .50), (.40, .50, .26))]
def bi_(i, mat_mo=False, mat_ngu=True, k=1., nut=True):
    """woven sedge sack, tied at the neck, patched, a face with closed eyes"""
    c1, c2, cv = VB[i]
    def m(P, N):
        a = np.arctan2(P[:, 0], -P[:, 1]); s = np.sin(a * 34) * np.sin(P[:, 2] * 105); q = tron(V3(*c1), V3(*c2), np.clip(.5 + .7 * s + .25 * N[:, 2], 0, 1)); p = np.maximum(np.abs((a - 1.35 + 3 * i) % tau - pi) / .30, np.abs(P[:, 2] + .16) / .10); q = tron(q, V3(*cv), ss(1.03, .97, p)); q = tron(q, V3(*KEM), ss(.05, .02, np.abs(p - .84)) * (np.sin((a * 40 + P[:, 2] * 90)) > 0)); return tron(q, V3(*SON), ss(.012, .004, np.abs(P[:, 2] - .285) - .030))
    d = dict(mau=m, bong=.25, lop=VAI_, k=.03); g = lambda P: .012 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 16) * ss(.10, .24, P[:, 2]) - .004; L = [bau((0, .02, -.10), (.372, .345, .315), **d), bau((0, 0, .14), (.24, .225, .15), **{**d, "k": .10}), ong([(0, 0, .26), (0, 0, .30)], [.105, .10], **{**d, "k": .05}), ong([(0, 0, .33), (0, 0, .40)], [.10, .155], **d), bau((0, 0, .46), (.125, .115, .06), k=.02, tru=True), vanh((0, 0, .285), .105, .030, mau=SON, lop=VAI_, bong=.4, k=.004)]; M = [luoi(L, .020, 3600, gai=g)]; X = lambda a, z, r=1.: (sin(a) * .372 * r * sqrt_(max(0, 1 - ((z + .10) / .315) ** 2)), .02 - cos(a) * .345 * r * sqrt_(max(0, 1 - ((z + .10) / .315) ** 2)), z)
    for j in range(4):
        a = (j - 1.5) * .46 + (-.5 if i == 0 else .5 if i == 1 else 0) * .6; z = -.02 - .15 * (j % 2)
        if mat_mo and j == 1: M.append(mat9(X(a, z, .97), .092, .092, .06, (.92, .60, .18), 2, xoay=a, lat=1, n=18)); M.append(luoi([ongcong([X(a - .30, z + .02, 1.04), X(a, z + .115, 1.05), X(a + .30, z + .02, 1.04)], [.006, .020, .006], mau=MUC, k=.002)], .010, 160)); continue
        if mat_ngu: M.append(luoi([ongcong([X(a - .20, z + .018, 1.02), X(a, z - .030, 1.025), X(a + .20, z + .018, 1.02)], [.006, .013, .006], mau=MUC, k=.002)] + [ongcong([X(a + t, z - .02 + .10 * abs(t), 1.02), X(a + t * 1.3, z - .055 + .1 * abs(t), 1.05)], [.006, .002], mau=MUC, k=.002) for t in (-.11, 0, .11)], .0085, 260))
    if nut: M.append(luoi([ongcong([(-.10, 0, .30), (-.17, -.10, .52), (0, -.16, .63), (.15, -.10, .50), (.10, 0, .30)], lambda u: .020 + .005 * np.sin(u * 90), n=12, mau=lambda P, N: tron(V3(*RM2), V3(*RM1), np.clip(.5 + .6 * np.sin(P[:, 0] * 70 + P[:, 2] * 90), 0, 1)), k=.004, lop=ROM_)], .0125, 700))
    return khuat(gop(M), .3, .5)
c.dat("canhcong.9#255", lambda: doi(bi_(0, nut=False), (0, 0, .10), (0, 0, 0), (1.35, 1.35, 1.25)))
c.dat("canhcong.10#237", lambda: gop([tru_(.05, .05, 1.1, go, (0, 0, -.4), 10), tienv([(0, 0), (.08, 0), (.10, .10), (.15, .20), (.16, .24), (.12, .25), (0, .22)], VANG, (0, 0, .62), 18, KIM, .5, bong=1), ngon((0, 0, .80), .19, .64)]))
def ngoi_1(): f = lambda u, w: np.stack([np.sin((w - .5) * 2.2) * (.36 - .06 * u), (u - .5) * .95, np.cos((w - .5) * 2.2) * .22 - .04 * u], 1); return tam_(f, 10, 16, lambda P, N, u, w: tron(V3(.58, .24, .16), V3(.88, .46, .30), np.clip(fbm(P, 9.) * 1.5 - .2, 0, 1)), GO_, .5, .045, .4)
c.dat("canhcong.11#55", ngoi_1); c.dat("canhcong.12#48", lambda: hon_da((.13, .10, .09), D2, D1, 3, 180, .1))
# ---- Ông Ba Bị (the bogeyman)
def than_vai(c1, c2, beo=.95, vay=0.):
    m = lambda P, N: tron(V3(*c2), V3(*c1), np.clip(.5 + .4 * N[:, 2] + (fbm(P, 6.) - .5) * .7, 0, 1)); d = dict(mau=m, lop=VAI_, bong=.2, k=.06); return luoi([bau((0, 0, .12), (.27, .23, .30), **d), bau((0, 0, .50), (.29, .22, .26), **d), ong([(0, 0, .66), (0, 0, .86)], [.17, .11], **d), vanh((0, 0, .06), .245, .032, mau=(.66, .24, .18), lop=VAI_, k=.01)], .024, 2600, gai=lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 11 + P[:, 2] * 7))
def ao_toi():
    r = _r(6); L = []
    for k in range(5):
        n = 26 + 2 * k
        for i in range(n):
            a = (i + r.random() * .6 + k * .5) / n * tau; q = .275 + k * .050; z = .80 - k * .18
            if cos(a) > .84 and k > 0: continue
            L.append(((sin(a) * q, -cos(a) * q * .82, z), (sin(a) * .42, -cos(a) * .36, -1), .34 + .10 * r.random(), .030, RM2, ((1, .84, .52), RM1, (.80, .62, .34))[i % 3], .05))
    return gop([long_ga(L, 5, 3, ROM_), luoi([vanh((0, 0, .80), .235, .035, mau=RM2, lop=ROM_, k=.01)], .03, 420)])
rom_ = lambda cc, g, i, m: (ROM_, .5) if cc[0] > .5 and cc[2] < .60 * cc[0] and cc[1] > .66 * cc[0] else (THIT, .5) if (abs(cc[0] - .74) < .03 and abs(cc[1] - .56) < .04) else None
c.dat("babi.0", lambda: gop([than_vai((.42, .35, .32), (.30, .25, .27)), ao_toi()]))
c.nguoi("babi", da=(.90, .70, .54), dau=dict(toc=(.84, .82, .80), kieu="troc", mo=.45, gia=True, mat=(.22, .16, .14), rau=(.92, .90, .88)), chan=("tran",), nam=.95, them_lop=rom_, than=False, dau_them=lambda: non_(.985, .74, .42, .02, 11))
for i in range(3): c.dat(f"babibi.{i}", lambda i=i: bi_(i, mat_mo=i == 0))
# ---- Sky Torch
giap = lambda cc, g, i, m: (KIM, .5) if cc[0] > .85 and .6 < cc[1] < .82 and cc[2] < .5 else (THIT, .5) if (abs(cc[0] - .86) < .03 and abs(cc[1] - .66) < .04) else (GO_, .1) if .35 < cc[0] < .55 and cc[1] > .5 * cc[0] and cc[2] < .7 * cc[1] else (LONG_, .5) if cc.max() < .16 else None
def vay_giap(z, r, dep, n, k, c1=(.62, .12, .11), c2=(.94, .30, .20), hang=5, l=.17, p=(0, 0, 0)):
    """armour of rows of fish scales"""
    L = []
    for h in range(hang):
        for i in range(n): a = (i + .5 * (h % 2)) / n * tau; q = r(h / max(1, hang - 1)); L.append(((p[0] + sin(a) * q, p[1] - cos(a) * q * dep, p[2] + z - h * k), (sin(a) * .10, -cos(a) * .10, -1), l, tau * r(.5) / n * .60, c1, c2, .02, (sin(a), -cos(a) * dep, .1)))
    return long_ga(L, 5, 4, KIM)
def than_giap():
    d = dict(mau=(.50, .12, .12), lop=VAI_, bong=.2, k=.06); M = [luoi([bau((0, 0, .12), (.255, .215, .26), **d), bau((0, 0, .52), (.285, .215, .25), **d), ong([(0, 0, .66), (0, 0, .86)], [.16, .10], **d)], .026, 1500), vay_giap(.72, lambda t: .245 + .055 * np.sin(pi * min(1, t + .25)), .80, 18, .098, hang=6)]
    M.append(luoi([vanh((0, 0, .10), .285, .048, k=.004, **kv), vanh((0, 0, .82), .175, .036, k=.004, **kv), bau((0, -.255, .46), (.115, .035, .115), k=.01, **kv), vanh((0, -.285, .46), .082, .014, R=(pi / 2, 0, 0), k=.004, **kv), hop((0, -.255, .10), (.10, .03, .075), .02, k=.01, **kv)], .021, 2000)); M.append(luoi(soi([bau((.355, 0, .70), (.175, .175, .115), k=.01, **kv), bau((.375, 0, .615), (.165, .165, .06), k=.02, mau=(.72, .16, .13), lop=KIM, bong=.8), vanh((.37, 0, .64), .165, .018, k=.004, **kv)]), .022, 1500))
    f = lambda u, w: np.stack([(w - .5) * (.60 + .52 * u), .235 + .24 * u + .045 * np.sin(w * 26 + u * 2) * (.2 + u), .75 - 1.42 * u], 1); M.append(tam_(f, 26, 44, lambda P, N, u, w: tron(tron(V3(.70, .10, .10), V3(.96, .24, .18), np.clip(.5 + .5 * np.sin(w * 26 + u * 2), 0, 1)), V3(*VANG), np.maximum(ss(.95, .965, u), ss(.470, .480, np.abs(w - .5)))), VAI_, .5, .022))
    def v(u, w): a = w * tau; r = .285 + .12 * u + .016 * np.sin(a * 12) * u; return np.stack([np.sin(a) * r, -np.cos(a) * r * .82, .08 - .50 * u], 1)
    M.append(tam_(v, 12, 96, lambda P, N, u, w: tron(tron(V3(.56, .12, .13), V3(.80, .22, .17), np.clip(.5 + .5 * np.sin(w * tau * 12), 0, 1)), V3(*VANG), ss(.90, .92, u)), VAI_, .5, .016)); return khuat(gop(M), .4, .5)
c.dat("duoctroi.0", than_giap)
def mu_giap():
    m = lambda P, N: tron(V3(.86, .56, .20), V3(1, .84, .42), np.clip(.45 + .5 * N[:, 2] + (fbm(P, 6.) - .5) * .4, 0, 1)); d = dict(mau=m, bong=1, lop=KIM); L = [bau((0, .02, .42), (.445, .430, .425), k=.01, **d), bau((0, -.33, .20), (.36, .34, .30), k=.03, tru=True), vanh((0, 0, .475), .435, .034, R=(-.14, 0, 0), k=.01, mau=(.80, .18, .14), lop=KIM, bong=.9), ongcong([(0, -.40, .55), (0, -.27, .76), (0, .05, .87), (0, .34, .72)], [.02, .036, .036, .02], k=.02, **d), ongcong([(0, 0, .82), (0, 0, 1.02)], [.07, .022], k=.03, **d), bau((0, -.455, .525), (.085, .035, .085), k=.01, **d), bau((0, -.485, .525), (.045, .025, .045), mau=(.20, .80, .66), bong=1, lop=MEN, sang=(.05, .3, .22), k=.004)] + soi([ongcong([(.43, .0, .42), (.60, .04, .56), (.62, .08, .76)], [.06, .040, .008], k=.03, **d)]); M = [luoi(L, .021, 3600)]
    M.append(vay_giap(.40, lambda t: .40 + .05 * t, 1., 26, .085, hang=3, l=.15, p=(0, .06, 0))); q = M[-1]; g = (q["v"][q["i"]].mean(1)[:, 1] > .02); q["i"] = q["i"][g]; M.append(luoi(bom([((0, .0, .98), (0, .16 + .05 * i, 1.24 - .05 * i), (.04 * (i % 3 - 1), .42 + .05 * i, .98 - .13 * i)) for i in range(6)], .062, (.70, .08, .08), (1, .32, .22), k=.02), .019, 1400)); return gop(M)
c.nguoi("duoctroi", da=(.96, .76, .60), dau=dict(toc=(.16, .12, .12), kieu="ngan", mo=.5, mat=(.34, .18, .10)), chan=("hai", (.22, .18, .24)), nam=.95, them_lop=giap, than=False, dau_them=mu_giap)
def linh():
    M = [doi(nguoi_nho((.60, .13, .12), (.30, .26, .36), (.14, .10, .10)), (0, 0, 0), (0, 0, 0), (1.18, 1.18, 1.24)), vay_giap(.94, lambda t: .225 + .045 * t, .84, 15, .10, hang=5, l=.17)]; m = lambda P, N: tron(V3(.86, .56, .20), V3(1, .84, .42), np.clip(.45 + .5 * N[:, 2], 0, 1)); d = dict(mau=m, bong=1, lop=KIM)
    M.append(luoi([bau((0, .02, 1.33), (.372, .355, .335), k=.01, **d), bau((0, -.32, 1.16), (.31, .29, .235), k=.02, tru=True), vanh((0, 0, 1.37), .362, .026, k=.01, mau=(.80, .18, .14), lop=KIM, bong=.9), ongcong([(0, 0, 1.60), (0, 0, 1.74)], [.05, .018], k=.03, **d), ongcong([(0, 0, 1.70), (0, .05, 1.82), (0, .16, 1.74)], [.03, .05, .01], mau=SON, k=.01)] + soi([bau((.27, 0, .92), (.12, .13, .085), k=.01, **d)]), .024, 1700)); M.append(tru_(.026, .026, .95, go, (-.31, -.21, .55), 8)); return khuat(gop(M), .4, .4)
c.dat("duoctroi.11", linh)
def thung(): 
    f = lambda u, w: np.stack([np.cos(w * tau) * (.038 + .010 * np.abs(np.sin(u * 60 + w * pi * 2))), np.sin(w * tau) * (.038 + .010 * np.abs(np.sin(u * 60 + w * pi * 2))), u], 1); return tam_(f, 70, 10, lambda P, N, u, w: tron(V3(*RM2), V3(1, .84, .52), np.clip(.5 + .6 * np.sin(u * 120 + w * tau), 0, 1)), ROM_, .5, 0, .3, .5, (.10, .07, .02))
def thung0(): return thung()
for i in (12, 13, 14): c.dat(f"duoctroi.{i}", thung0)
cu_ = dict(mau=lambda P, N: tron(V3(*RM2), V3(1, .84, .52), np.clip(.5 + .6 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 34 + P[:, 2] * 90), 0, 1)), lop=ROM_, bong=.3, k=.004)
c.dat("duoctroi.15", lambda: luoi([vanh((0, 0, 0), .34, .045, **cu_), vanh((.04, .03, .055), .30, .036, **cu_), ongcong([(0, .34, 0), (.05, .62, .05), (-.06, .92, 0), (.04, 1.2, .06)], [.036, .034, .032, .020], **cu_)], .021, 1500))
# ---- the rest
c.tu_dong("duoctroi", lop_mau((VAI_, .5), them=giap), tam=1800, mn=70); c.tu_dong("babi", lop_mau((VAI_, .5), them=rom_), tam=1500, mn=70); c.tu_dong("tuat", lop_mau((GO_, .5)), tam=1500, mn=70)
c.xong()
