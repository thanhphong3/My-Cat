import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nghe import *
import boss2
for t_ in ('canh.py', 'chung.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("than")
N1, N2, N3, MAT_D, MAT2, NGOC, VANG, SON, KEM, GO1, GO2, REU = (.86, .52, .24), (.50, .26, .13), (.98, .72, .36), (1, .86, .68), (1, .76, .58), (.14, .60, .52), (.98, .76, .32), (.86, .16, .13), (.98, .93, .84), (.58, .41, .29), (.26, .18, .15), (.48, .62, .26)
long_ = loang_(N2, N1, 6.); th = dict(bong=.45, vien=1, lop=LONG_)
def dau():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = long_(P, N); d = np.minimum(kc(P, (.150, -.32, .265), (1., 1.4, 1.12)) - .190, kc(P, (-.150, -.32, .265), (1., 1.4, 1.12)) - .190); d = np.minimum(d, kc(P, (0, -.40, .045), (1.45, 1.2, 1.)) - .185); f = ss(.014, -.014, d + .012 * np.sin(np.arctan2(x, z - .2) * 34)) * ss(-.02, -.10, y); q = tron(q, tron(V3(*MAT_D), V3(1, .93, .80), ss(-.40, -.52, y)), f); return tron(q, V3(1, .50, .42), np.exp(-kc(np.stack([ax, y, z], 1), (.285, -.28, .075), .068) ** 2) * .65)
    d = dict(mau=m, **th); L = [bau((0, .05, .225), (.420, .390, .375), k=.02, **d), bau((0, -.25, .060), (.275, .215, .180), k=.09, **d), bau((0, -.385, .030), (.215, .155, .135), k=.06, **d)] + soi([bau((.155, -.20, .28), (.17, .17, .18), k=.05, **d), bau((.165, -.295, .425), (.12, .055, .040), k=.05, **d), bau((.034, -.532, .082), (.017, .022, .012), k=.012, tru=True), ongcong([(0, -.540, -.005), (.09, -.515, -.018), (.165, -.43, .010), (.21, -.34, .045)], .0085, tru=True, k=.014)])
    M = [dung(L, .0140, 8200, lan=3, lmin=.005)]; M.append(luoi(soi([ongcong([(.055, -.372, .470), (.165, -.368, .520), (.285, -.285, .470)], [.010, .024, .007], mau=N2, k=.004, **th)]), .0085, 420)); B = []
    for i, (x, l, a) in enumerate(((0, 1, 0), (.06, .9, .55), (-.06, .95, -.55), (.03, .75, .25), (-.03, .75, -.25), (.09, .7, .9), (-.09, .7, -.9), (0, .8, 0))): B.append(((x, .02 + .04 * (i > 2), .55), (x + a * .13, -.04 * l + .04 * (i > 2), .55 + .19 * l), (x + a * .34, -.17 * l + .08 * (i == 7), .55 + .27 * l)))
    M.append(luoi(bom(B, .058, N2, N3, k=.022), .0125, 1600)); B = []
    for s in ():
        for j in range(4): B.append(((s * .33, -.10 + .05 * j, .20 - .07 * j), (s * .43, -.10 + .06 * j, .10 - .08 * j), (s * .47, -.06 + .07 * j, -.02 - .07 * j)))
    return khuat(gop(M), .3, .55)
c.dat("than.0", dau); E = mat_con((.52, .27, .10), 0, .120, .148)
def mat(): return E(1)
def mat_t(): return E(-1)
c.dat("than.1", mat_t if False else mat); c.dat("than.2", mat); c.dat("tiengvong.11", mat); c.dat("tiengvong.13", mat)
def tai(s):
    m = lambda P, N: tron(tron(V3(*N1), V3(*N2), ss(.0, .06, P[:, 1])), V3(*MAT2), ss(.02, .0, kc(P, (s * .20, -.05, -.16), (.92, 1, 1)) - .118) * ss(.1, -.2, N[:, 1])); d = dict(mau=m, **th); return dung([bau((s * .20, .02, -.16), (.185, .058, .195), k=.02, **d), vanh((s * .20, -.018, -.16), .135, .036, R=(pi / 2, 0, 0), k=.03, **d), bau((s * .20, -.055, -.16), (.105, .040, .115), k=.03, tru=True), bau((s * .15, -.03, -.17), (.035, .03, .05), k=.03, **d), bau((s * .05, .02, -.16), (.06, .05, .09), k=.04, **d)], .0098, 2400, lan=1, lmin=.005)
def tai_p(): return tai(1)
def tai_t(): return tai(-1)
c.dat("than.4", tai_p); c.dat("than.3", tai_t); c.dat("tiengvong.10", tai_p); c.dat("tiengvong.12", tai_t)
if c.can("than.da"):
    B = Than(); m = lambda P, N: tron(long_(P, N), V3(*MAT_D), ss(.020, -.010, np.abs(P[:, 0]) - .155 + .5 * np.maximum(0, P[:, 2] - .5) + .012 * np.sin(P[:, 2] * 90)) * ss(-.04, -.10, P[:, 1]) * ss(.02, .10, P[:, 2])); B.than([((0, .10, .225), (.262, .255, .240)), ((0, .05, .40), (.215, .210, .20)), ((0, -.01, .53), (.195, .185, .172))], m, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.160, .145], mau=m, xuong="than", k=.10, **th))
    ch = lambda f, a: lambda P, N: tron(long_(P, N), V3(*MAT_D), ss(a - .015, a + .015, f(P) + .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); B.chan([.082, .074, .062, .056, .054], [.116, .098, .072, .060, .056], ch(B.zt, .43), ch(B.zc, .45), **th); B.ban(.080, MAT_D, .02, 4, None, **th); c.da(B.xong(tau=.10, lan=3, toida=20000))
if c.can("than.duoi"): c.duoi(ong_duoi(lambda u: .050 - .014 * u + .010 * np.sin(np.clip((u - .80) / .2, 0, 1) * pi) - .036 * ss(.97, 1., u), lambda P, N, u, w: tron(tron(V3(*N2), V3(*N1), np.clip(.4 + .5 * u, 0, 1)), V3(*KEM), ss(.80, .83, u + .012 * np.sin(w * tau * 5))), n=90, k=16, lech=lambda u: (.16 * np.sin(u * 7) * u, .20 * u * u * np.sin(u * 5.5))))
def khan_mo():
    d = dict(mau=lambda P, N: tron(tron(V3(.08, .42, .38), V3(*NGOC), np.clip(.5 + .5 * N[:, 2], 0, 1)), V3(*KEM), (o_tam(P, 11., 4) < .020) * 1.), lop=VAI_, bong=.25, vien=.7); n = lambda P: .007 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 5 + P[:, 2] * 60); L = [vanh((0, -.03, .655), .285, .052, R=(.14, 0, 0), k=.02, **d), bau((.13, -.315, .635), (.055, .045, .05), k=.025, **d), ongcong([(.13, -.32, .63), (.19, -.36, .49), (.24, -.34, .35)], [.035, .066, .055], k=.02, **d), ongcong([(.12, -.32, .63), (.10, -.37, .53), (.12, -.38, .43)], [.03, .052, .045], k=.02, **d)]; K = [dung(L, .0125, 2600, n, 2, .005)]
    g = lambda P, N: tron(V3(.70, .16, .11), V3(.95, .34, .22), np.clip(.4 + .5 * N[:, 2], 0, 1)); K.append(luoi([bau((0, -.345, .485), (.118, .090, .102), mau=g, bong=1, lop=MEN, tso=.2, k=.01), hop((0, -.425, .462), (.086, .05, .012), .008, tru=True, k=.008), bau((0, -.345, .590), (.03, .03, .02), mau=VANG, bong=1, lop=KIM, k=.005)] + soi([bau((.050, -.418, .520), (.020, .012, .020), mau=VANG, bong=1, lop=KIM, k=.003), ongcong([(.10, -.375, .52), (.085, -.40, .555), (.045, -.41, .56)], .008, mau=VANG, bong=1, lop=KIM, k=.003)]), .0085, 1300)); return khuat(gop(K), .2, .5)
exec(open(os.path.join(H_, 'ti.py'), encoding='utf8').read().split("def o_tam", 1)[1].join(["def o_tam", ""]).split("\ndef den(", 1)[0])
c.dat("than.5", khan_mo)
def dom_lua():
    m = lambda P, N: tron(V3(1, .60, .20), V3(1, .90, .50), np.clip(.5 - .8 * P[:, 1], 0, 1)); d = dict(mau=m, sang=(.46, .26, .05), lop=GIAY, bong=.4); L = [bau((0, 0, 0), (.235, .235, .255), k=.02, **d), ongcong([(0, .10, .10), (0, .34, .24), (.10, .52, .08), (-.02, .72, .18)], [.15, .10, .055, .006], k=.06, **d)] + [tum((x, .02, .16), (x * 2.2, .10, .38 - abs(x)), .055, k=.03, **d) for x in (-.09, 0, .09)]; return gop([luoi(L, .021, 1300)] + [mat9((s * .085, -.195, .05), .045, .058, .035, (.30, .14, .08), 0, xoay=s * .35, lat=1, n=14) for s in (1, -1)] + [luoi([ongcong([(-.03, -.238, -.055), (0, -.242, -.070), (.03, -.238, -.055)], .008, mau=(.5, .16, .14), k=.002)], .008, 90)])
c.dat("than.8", dom_lua)
c.dat("than.7", lambda: gop([luoi([bau((0, 0, 0), (.152, .152, .165), mau=lambda P, N: tron(V3(.88, .22, .14), V3(1, .66, .24), np.clip(.5 + P[:, 2] * 3, 0, 1)), bong=.95, lop=LA_, k=.01), bau((0, 0, .17), (.03, .03, .03), k=.04, tru=True), ong([(0, 0, .12), (.01, 0, .26)], [.012, .015], mau=GO1, lop=GO_, k=.004)], .0145, 520), phien_la([(.0, 0, .22), (0, 0, .20)], [(1, .2, .3), (-.8, -.4, .2)], [(0, 0, 1)] * 2, .17, .10, (.24, .46, .16), (.60, .80, .30), .3, None, 3, CO_)]))
# ---- rừng già
c.dat("than.9", lambda: chat_(c.lay("than.9"), NCO, .5))
def dai_thu(k):
    r = _r(k + 7); h = 15 + 3 * k; m = lambda P, N: tron(tron(V3(*GO2), V3(*GO1), np.clip(fbm(P * A(1, 1, .28), 1.5, k) * 1.9 - .45, 0, 1)), V3(*REU), np.clip(ss(.62, .80, fbm(P * A(1, 1, .7), .8, 9)) * ss(7., 1., P[:, 2]) + ss(.4, .9, N[:, 2]) * ss(3., .5, P[:, 2]) * .8, 0, 1)); d = dict(mau=m, lop=GO_, tso=.1, bong=.12, vien=.4); X = lambda z: .8 * sin(z / h * 2.4 + k); L = [ongcong([(X(z), 0, z) for z in (-.3, h * .2, h * .45, h * .7, h * .92)], [1.75, 1.35, 1.12, 1.0, .75], k=.5, **d)]
    for i in range(7): a = i * tau / 7 + k * .4 + .2; q = 3.0 + 1.0 * r.random(); L.append(ongcong([(cos(a) * q, sin(a) * q, -.25), (cos(a) * 1.9, sin(a) * 1.9, .55), (cos(a) * 1.1 + X(2.6), sin(a) * 1.1, 3.0)], [.20, .42, .45], k=.45, **d))
    for i in range(6): a = i * 2.4 + k; L.append(ongcong([(X(h * .7), 0, h * .70), (cos(a) * 1.7 + .5, sin(a) * 1.7, h * .84), (cos(a) * 3.0 + .6, sin(a) * 3.0, h * .95)], [.65, .38, .16], k=.4, **d))
    f = -1; L += [bau((X(3.6), f * 1.75, 3.7), (.62, .70, .95), k=.25, tru=True), vanh((X(3.6), f * 1.42, 3.7), .78, .17, R=(pi / 2, 0, 0), k=.22, **d)]; M = [luoi(L, .20, 1500, gai=lambda P: .20 * (fbm(P * A(1.5, 1.5, .22), 1.6, k) - .5)), luoi([bau((X(3.6), f * 1.0, 3.7), (.62, .30, .92), mau=(.07, .05, .05), lop=0, bong=0, vien=0)], .2, 90)]; T = []
    for i in range(9): a = i * 2.4 + k; q = 4.0 * sqrt_((i + .4) / 9); T.append(((cos(a) * q + .6, sin(a) * q, h - .4 + 1.6 * r.random() - .10 * q * q), (2.5, 2.5, 1.45)))
    M.append(tan_la(T, 620, 1.05, .62, (.16, .32, .16), (.66, .76, .28), k, ru=.35, tam_loi=420)); return khuat(gop(M), 2.6, .6)
c.dat("than.10", lambda: dai_thu(0)); c.dat("than.11", lambda: dai_thu(1))
def duong_xi():
    r = _r(4); P0, D, U, L_, W_ = [], [], [], [], []
    for i in range(8):
        a = i * 2.4; l = .95 + .4 * r.random(); C_ = cong([(0, 0, 0), (cos(a) * l * .4, sin(a) * l * .4, .62), (cos(a) * l * .85, sin(a) * l * .85, .72), (cos(a) * l * 1.15, sin(a) * l * 1.15, .42)], 4); n = len(C_)
        for j in range(2, n):
            t = C_[j] - C_[j - 1]; t /= np.linalg.norm(t); s_ = np.cross(t, A(0, 0, 1)); s_ /= np.linalg.norm(s_); u = j / n; w = .36 * sin(pi * min(1, .15 + .85 * u)) + .05
            for s in (1, -1): P0.append(C_[j]); D.append(s_ * s + t * .55 - A(0, 0, .2)); U.append(np.cross(s_, t) * (1 if np.cross(s_, t)[2] > 0 else -1)); L_.append(w); W_.append(.10)
    m = phien_la(P0, D, U, L_, W_, (.16, .34, .16), (.58, .76, .30), .3, None, 2, CO_, .3); m["n"] = (m["n"] * .4 + A(0, 0, .8)).astype(F); m["n"] /= np.linalg.norm(m["n"], axis=1)[:, None]; return m
c.dat("than.12", duong_xi)
c.dat("than.13", lambda: phien_la([(0, -.2, .02)], [(0, 1, .06)], [(0, 0, 1)], .42, .20, (.80, .40, .14), (1, .74, .30), .08, None, 4, CO_, .3))
def nam():
    def m(P, N): q = tron(V3(.74, .22, .14), V3(.98, .46, .24), np.clip(ss(.44, .74, P[:, 2]) + .2 * (fbm(P, 9.) - .5), 0, 1)); q = tron(q, V3(1, .94, .82), ss(.052, .040, o_tam(P, 5.5, 3))); return tron(q, V3(1, .88, .72), ss(-.15, -.35, N[:, 2]))
    return gop([dung([bau((0, 0, .50), (.38, .38, .24), mau=m, bong=.8, lop=MEN, tso=.2, k=.02, sang=(.05, .02, .005)), bau((0, 0, .30), (.36, .36, .17), k=.05, tru=True)], .034, 700, lan=1, lmin=.012), luoi([ongcong([(0, 0, -.02), (.045, 0, .26), (0, 0, .50)], [.115, .080, .070], mau=lambda P, N: tron(V3(.86, .76, .62), V3(1, .96, .88), ss(0, .3, P[:, 2])), lop=THIT, k=.01), vanh((.02, 0, .34), .085, .022, mau=(1, .92, .80), lop=THIT, k=.02)], .030, 260)])
c.dat("than.14", nam)
def day_leo():
    o = chat_(c.lay("than.15"), LA_); return o
c.dat("than.15", day_leo); c.dat("than.16", lambda: nui_(66, 25, (.24, .38, .28), (.66, .70, .40), 14, 5, 5, .5, k=240))
def re_nhon():
    r = _r(3); m = lambda P, N: tron(tron(V3(*GO2), V3(*GO1), np.clip(fbm(P * A(1, 1, .4), 5.) * 1.8 - .4, 0, 1)), V3(*REU), ss(.6, .75, fbm(P, 2.4, 4)) * .8); L = []
    for i in range(6): a = i * tau / 5; l = .7 + .35 * r.random() if i else 1.25; L.append(ongcong([(cos(a) * .25, sin(a) * .25, -.2), (cos(a) * .42, sin(a) * .42, .7 * l), (cos(a + .7) * .25, sin(a + .7) * .25, 1.5 * l), (cos(a + 1.2) * .10, sin(a + 1.2) * .10, 2.1 * l)], [.23, .18, .10, .012], mau=m, lop=GO_, tso=.1, bong=.15, k=.06))
    return luoi(L, .042, 1500, gai=lambda P: .03 * (fbm(P * A(1, 1, .3), 7.) - .5))
c.dat("than.17", re_nhon)
# ---- Gánh Hát: mặt nạ tuồng tô nét
def mat_na(ve_, them=None):
    def f(u, w): az = (w - .5) * 2.7; el = (u - .5) * 2.35; mui = .055 * np.exp(-((az / .16) ** 2)) * np.exp(-(((u - .46) / .13) ** 2)); go = .022 * np.exp(-(((np.abs(az) - .42) / .3) ** 2) - ((u - .40) / .10) ** 2); r = .437 + mui + go; return np.stack([np.sin(az) * np.cos(el * .82) * r, -np.cos(az) * np.cos(el * .82) * r, .335 + np.sin(el) * .47], 1)
    M = [tam_(f, 74, 92, lambda P, N, u, w: ve_(P[:, 0] / .43, (P[:, 2] - .335) / .47), MEN, .15, .018, .85, .6)]; return khuat(gop(M + (them or [])), .3, .4)
hyp = np.hypot; X_ = lambda q, m, d, w=.018: tron(q, V3(*m), ss(w, -w, d))
def nen_mat(q, x, z, to): ax = np.abs(x); d = hyp((ax - .40) / to, (z - .12) / (to * .62)); return X_(X_(q, (.98, .96, .90), (d - 1) * to * .6), (.05, .04, .05), (d - .45) * to * .6)
def na0(x, z): ax = np.abs(x); q = np.tile(V3(.98, .95, .90), (len(x), 1)); q = tron(q, V3(1, .62, .56), np.exp(-(hyp((ax - .55) / .22, (z + .22) / .18)) ** 2) * .8); q = X_(q, (.10, .07, .08), np.abs(z - .38 + .3 * (ax - .4) ** 2) - .035 * (1 - ((ax - .4) / .25) ** 2)); q = X_(q, (.08, .06, .07), (hyp((ax - .40) / .19, (z - .10) / .11) - 1) * .1); q = X_(q, (.80, .16, .14), (hyp(x / .24, (z + .50) / .085) - 1) * .08); return X_(q, (.86, .14, .14), hyp(x, z - .56) - .05)
MJ, MK, ML = (.12, .46, .42), (.96, .60, .50), (.80, .18, .15)
def naJ(x, z): ax = np.abs(x); q = np.tile(V3(*MJ), (len(x), 1)); q = X_(q, (.98, .96, .9), np.abs(hyp(ax - .5, z + .16) - .22) - .045); q = X_(q, VANG, np.maximum(ax - .06, -.1 - z)); q = X_(q, (.06, .08, .08), np.maximum(np.abs(z - .34 - .55 * (ax - .1)) - .085, .12 - ax)); q = X_(q, VANG, np.maximum(np.abs(z - .48 - .55 * (ax - .1)) - .025, .12 - ax)); q = X_(q, (.98, .96, .9), (hyp(x / .42, (z + .48) / .14) - 1) * .15); q = X_(q, (.06, .04, .05), np.maximum(np.abs(z + .48) - .022, ax - .36)); return nen_mat(q, x, z, .22)
def naK(x, z): ax = np.abs(x); q = np.tile(V3(1, .84, .76), (len(x), 1)); q = tron(q, V3(1, .44, .40), np.exp(-(hyp(ax - .58, z + .18) / .20) ** 2) * .9); q = X_(q, (.24, .12, .08), np.abs(z - .36 + .5 * (ax - .36) ** 2) - .028 * (1 - ((ax - .38) / .25) ** 2)); q = X_(q, (.86, .14, .14), hyp(x, z - .56) - .07); q = X_(q, VANG, hyp(x, z - .56) - .035); q = X_(q, (.86, .14, .14), (hyp((ax - .09) / .12, (z + .46) / .075) - 1) * .08); return nen_mat(q, x, z, .19)
def naL(x, z): ax = np.abs(x); q = np.tile(V3(*ML), (len(x), 1)); q = X_(q, (.98, .96, .9), (hyp(x / .30, (z - .02) / .36) - 1) * .3); q = X_(q, (.98, .96, .9), np.maximum(np.abs(ax - .40) - .032, .28 - z)); q = X_(q, (.10, .05, .06), np.abs(z - .37 + .25 * (ax - .4) ** 2) - .035 * (1 - ((ax - .4) / .24) ** 2)); d = (hyp(x / .5, (z + .40) / .26) - 1) * .3; q = X_(q, (.98, .96, .9), np.maximum(d, z + .30 + .2 * (.25 - x * x))); q = X_(q, (.16, .05, .06), np.maximum(d, z + .47)); return nen_mat(q, x, z, .20)
kv = dict(mau=VANG, bong=1, lop=KIM)
c.dat("ganhhat.15", lambda: mat_na(na0)); c.dat("ganhhat.16", lambda: mat_na(naJ, [luoi([ongcong([(s * .22, -.33, .66), (s * .26, -.40, .80), (s * .36, -.38, .95)], [.055, .040, .004], k=.004, **kv) for s in (1, -1)], .014, 700)])); c.dat("ganhhat.17", lambda: mat_na(naK, [luoi([bau((0, -.40, .70), (.07, .06, .07), mau=SON, bong=1, lop=MEN, k=.004)] + [bau((cos(a) * .085, -.385, .70 + sin(a) * .085), (.035, .025, .035), k=.004, **kv) for a in np.arange(7) * tau / 7], .012, 700)])); c.dat("ganhhat.18", lambda: mat_na(naL, [luoi([bau((0, -.485, .30), (.095, .085, .095), mau=(.98, .24, .18), bong=1, lop=MEN, k=.004)], .012, 500)]))
def quat():
    n = 22
    def f(u, w): a = (w - .5) * 2.5; g = (w * n) % 1; r = .10 + .62 * u; return np.stack([np.sin(a) * r, .034 * (np.where(g < .5, g, 1 - g) * 4 - 1) * u, np.cos(a) * r], 1)
    def m(P, N, u, w): r = np.hypot(P[:, 0], P[:, 2]); q = tron(V3(.62, .38, .22), V3(1, .92, .70), ss(.25, .27, r)); q = tron(q, V3(*SON), np.maximum(ss(.655, .670, r), ss(.115, .105, np.hypot(P[:, 0], P[:, 2] - .48)))); return tron(q, V3(*VANG), ss(.010, .004, np.abs(r - .645)))
    return tam_(f, 20, n * 4, m, GIAY, .5, .012, .3, .6)
c.dat("ganhhat.19", quat)
tuong = lambda cc, g, i, m: (THIT, .5) if (abs(cc[0] - .96) < .03 and abs(cc[1] - .78) < .04) else (LONG_, .5) if cc.max() < .16 else (GO_, .1) if .3 < cc[0] < .75 and .5 * cc[0] < cc[1] < .8 * cc[0] and cc[2] < .66 * cc[0] else None
boss2.lam_ganhhat(c); c.nguoi("ganhhat", than=False, tay=False, da=(.98, .82, .70), dau=dict(toc=(.10, .07, .10), kieu="ngan", mo=.4, mat=(.18, .10, .10), mieng=(.80, .16, .16), ma_hong=1.), chan=None, nam=.8, them_lop=tuong)
# ---- Mộc Tinh: cây cổ thụ có mặt
vo = lambda P, N: (lambda q: tron(q, V3(*REU), np.clip(ss(.62, .84, fbm(P, 1.7, 9)) * .6 + ss(.3, .9, N[:, 2]) * .5, 0, 1)))(tron(V3(.24, .16, .13), V3(.66, .47, .32), np.clip(fbm(P * A(1, 1, .30), 3.6, 2) * 2.0 - .5, 0, 1)))
gv = lambda a=.05, t=4.2: lambda P: a * ((1 - np.abs(2 * nhieu(P * A(1, 1, .22), t, 3) - 1)) ** 2 - .4)
go = dict(mau=vo, lop=GO_, tso=.1, bong=.14, vien=.5)
def than_moc():
    L = [ongcong([(0, 0, .0), (0, 0, .7), (0, 0, 1.6), (0, 0, 2.5), (0, 0, 3.15)], [1.10, .84, .78, .88, .98], k=.2, **go)] + soi([ongcong([(.06, -.76, 2.17), (.30, -.88, 2.36), (.62, -.66, 2.28)], [.09, .15, .06], k=.07, **go), bau((.30, -.80, 1.99), (.21, .16, .19), k=.07, tru=True), ongcong([(.12, -.74, 1.80), (.34, -.80, 1.74), (.55, -.62, 1.86)], [.05, .085, .05], k=.08, **go)]) + [ongcong([(0, -.66, 2.08), (.0, -.94, 1.90), (.04, -1.16, 1.94)], [.12, .13, .055], k=.06, **go), ongcong([(-.42, -.70, 1.54), (0, -.84, 1.62), (.42, -.70, 1.54)], [.06, .10, .06], k=.08, **go), bau((0, -.80, 1.44), (.38, .20, .13), k=.05, tru=True)]
    M = [dung(L, .048, 9500, gv(.10, 3.4), 1, .02)]
    for s in (1, -1): M.append(mat9((s * .30, -.745, 1.995), .150, .150, .10, (1, .72, .18), 3, xoay=s * .22, lat=1))
    B = [((x, -.74 + x * x * .5, 1.24), (x * 1.15, -.88 + x * x * .4, .98 - l * .3), (x * .8, -.78 + x * x * .4, 1.06 - l)) for x, l in [((i - 6) * .075, .72 + .25 * ((i * 7) % 5) / 5 - abs(i - 6) * .055) for i in range(13)]]; M += [luoi(bom(B[i_::2], .046, (.40, .44, .24), (.90, .90, .68), k=.008, bong=.2), .016, 1700) for i_ in (0, 1)]; M.append(luoi([vanh((0, 0, .60), .90, .055, mau=SON, lop=VAI_, k=.01)], .05, 1200)); r = _r(3)
    for i in range(11): a = -pi / 2 + (i - 5) * .42; X = lambda u, w, a=a: np.stack([cos(a) * (.94 + .12 * u) - sin(a) * (w - .5) * .22, sin(a) * (.94 + .12 * u) + cos(a) * (w - .5) * .22, .60 - .46 * u], 1); M.append(tam_(X, 5, 5, lambda P, N, u, w: tron(tron(V3(.92, .20, .16), V3(*VANG), ss(.09, .07, np.abs(u - .5)) * ss(.42, .38, np.abs(w - .5))), V3(*VANG), ss(.40, .44, np.abs(w - .5))), GIAY, .5, .015))
    M.append(phien_la([(.06, -1.15, 1.96), (.06, -1.15, 1.95)], [(1, -.2, .9), (-.3, -.5, 1)], [(0, -1, .5)] * 2, .24, .14, (.30, .52, .20), (.70, .88, .36), .2, None, 3, CO_)); P0 = [(cos(a) * .86, sin(a) * .80, z) for a, z in ((.4, 1.4), (2.6, 2.1), (-.4, 2.6), (3.6, 1.2))]; M.append(tan_la([(p, (.24, .24, .16)) for p in P0], 160, .16, .09, (.20, .38, .16), (.66, .80, .32), 2, loi=False)); return khuat(gop(M), .9, .6)
c.dat("moctinh.0", than_moc)
c.dat("moctinh.1", lambda: gop([luoi([bau((0, .04, 0), (.35, .15, .17), mau=(.07, .04, .04), k=.01, bong=0, vien=0), bau((0, -.03, -.02), (.23, .10, .10), mau=(1, .66, .26), sang=(.60, .30, .06), k=.01)], .03, 700)]))
def tan_moc():
    r = _r(5); T = []
    for i in range(13): a = i * 2.4; q = 1.55 * sqrt_((i + .2) / 13); T.append(((cos(a) * q, sin(a) * q, .55 + .4 * r.random() - .20 * q * q), (.78, .78, .52)))
    M = [tan_la(T, 1500, .34, .20, (.18, .36, .16), (.74, .84, .30), 3, ru=.3, tam_loi=900)]
    for i in range(12):
        a = i * tau / 12 + .2; q = 1.52; l = .45 + .35 * r.random(); x, y = cos(a) * q, sin(a) * q; M.append(day_([(x, y, .2), (x * 1.01, y * 1.01, -l)], .012, SON, buoc=.012, tam=60)); M.append(hopv((x * 1.01, y * 1.01, -l - .13), (.088, .015, .135), lambda P, N, i=i: tron(V3(*(SON if i % 2 else VANG)), V3(*(VANG if i % 2 else SON)), (np.abs(P[:, 2] + l + .13) < .09) * 0. + .12), .006, GIAY, .5, R=(0, 0, a + pi / 2)))
    return khuat(gop(M), .6, .55)
c.dat("moctinh.2", tan_moc)
def tay_tren(s): return luoi([ongcong([(-s * .2, 0, 0), (s * .5, 0, .11), (s * 1.05, 0, -.10)], [.25, .19, .16], k=.05, **go)], .032, 900, gai=gv(.05))
def tay_duoi(s):
    L = [ongcong([(0, 0, 0), (s * .35, -.35, -.12), (s * .45, -.85, -.05)], [.17, .14, .12], k=.05, **go)] + [ongcong([(s * .45, -.80, -.05), (s * (.45 + .22 * i), -1.10, .02 - .1 * abs(i)), (s * (.45 + .30 * i), -1.40, -.12)], [.085, .060, .008], k=.04, **go) for i in (-1, 0, 1)] + [ongcong([(s * .36, -.78, -.08), (s * .22, -.92, -.16), (s * .24, -1.08, -.22)], [.06, .05, .008], k=.04, **go)]; return gop([luoi(L, .025, 1900, gai=gv(.04)), tan_la([((s * (.32 + .05 * i), -.30 - .17 * i, .14), (.19, .19, .11)) for i in range(4)], 260, .15, .085, (.20, .38, .16), (.70, .82, .32), 4, tam_loi=200)])
c.dat("moctinh.3", lambda: tay_tren(1)); c.dat("moctinh.5", lambda: tay_tren(-1)); c.dat("moctinh.4", lambda: tay_duoi(1)); c.dat("moctinh.6", lambda: tay_duoi(-1))
def re_():
    return luoi([ongcong([(-.25, 0, .12), (.45, 0, .14), (.85, .08, -.36), (1.38, .16, -.72)], [.32, .24, .16, .05], k=.05, **go), ongcong([(.70, .03, -.18), (1.0, -.25, -.56), (1.18, -.47, -.74)], [.13, .09, .025], k=.06, **go), ongcong([(.55, .05, -.05), (.75, .30, -.48), (.92, .48, -.74)], [.12, .08, .02], k=.06, **go)], .036, 1500, gai=gv(.055))
for i in range(7, 14): c.dat(f"moctinh.{i}", re_)
# ---- Tiếng Vọng
boss2.lam_tiengvong(c, MAT_D); c.nguoi("tiengvong", than=False, tay=False, da=MAT_D, dau=None, chan=None, nam=.3, b=(2, 6), lop=(LONG_, .5))
c.tu_dong("than", lop_mau((VAI_, .5), them=tuong), tam=1800, mn=70); c.tu_dong("moctinh", lambda *a: (LA_, .5))
c.xong()
