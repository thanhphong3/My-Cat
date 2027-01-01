import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nghe import *
import boss2
for t_ in ('canh.py', 'chung.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("mui")
W1, W2, HONG_, SG, SG2, VANG, SON, CHAM, KEM, D1, D2 = (1, .985, .95), (.86, .80, .75), (.95, .56, .50), (.72, .56, .40), (.36, .27, .24), (.98, .76, .32), (.86, .20, .16), (.20, .30, .62), (.98, .93, .84), (.66, .49, .42), (.38, .29, .32)
long_ = loang_(W2, W1, 6.); th = dict(bong=.35, vien=1.1, lop=LONG_)
def sung_de(D, r, n=30, **o):
    C_ = cong(np.array(D, F), 9); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]) ; l /= l[-1]
    def t_(P): j = np.argmin(((P[:, None] - C_[None]) ** 2).sum(2), 1); return l[j]
    return ong(C_, [r * (1 - x) ** .62 * (1 + .075 * np.sin(x * n * 2.2)) + .008 for x in l], mau=lambda P, N: tron(V3(*SG), V3(*SG2), np.clip(t_(P) * 1.1 - .05, 0, 1)) * (1 - .22 * (np.sin(t_(P) * n * 2.2) < -.35))[:, None], bong=.75, vien=.6, lop=MEN, tso=.2, k=.02, **o)
def dau():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = long_(P, N); q = tron(q, V3(1, .80, .72), ss(-.45, -.60, y) * .75); q = tron(q, V3(*HONG_), ss(.012, -.012, kc(np.stack([ax, y, z], 1), (.028, -.675, .062), (1.25, 1.4, .72)) - .050)); return tron(q, V3(1, .56, .52), np.exp(-kc(np.stack([ax, y, z], 1), (.285, -.29, .095), .062) ** 2) * .55)
    d = dict(mau=m, **th); L = [bau((0, .04, .235), (.405, .380, .345), k=.02, **d), bau((0, -.28, .120), (.235, .24, .185), k=.11, **d), bau((0, -.50, .045), (.180, .180, .135), k=.08, **d), bau((0, -.44, -.070), (.125, .135, .055), k=.05, **d)] + soi([bau((.23, -.12, .10), (.17, .20, .16), k=.08, **d), bau((.165, -.28, .405), (.11, .050, .036), k=.06, **d), bau((.055, -.668, .065), (.022, .024, .014), R=(0, .5, .3), k=.014, tru=True), ongcong([(0, -.678, .035), (0, -.672, -.005), (.06, -.650, -.022), (.13, -.565, -.005), (.165, -.47, .022)], .0085, tru=True, k=.014)])
    M = [dung(L, .0140, 7600, lan=2, lmin=.005), dung(soi([sung_de([(.12, .02, .46), (.17, .03, .70), (.24, .18, .93), (.32, .42, .97), (.37, .62, .80), (.40, .66, .64)], .098)]), .0125, 2800, lan=1, lmin=.006)]
    r = np.random.default_rng(3); B = []      # lông xoăn trên đỉnh đầu
    for i in range(16): a = i * 2.4; q = .19 * sqrt_(i / 16); B.append(bau((cos(a) * q * 1.05, -.05 + sin(a) * q * .95 - .06, .575 - 1.3 * q * q + .02 * r.random()), (.078, .074, .066), mau=long_, k=.016, **th))
    for x, y, z in ((.0, -.265, .535), (.085, -.255, .525), (-.085, -.255, .525), (.045, -.300, .480), (-.045, -.300, .480)): B.append(bau((x, y, z), (.056, .050, .050), mau=long_, k=.016, **th))
    for i in range(46):      # len xoăn phủ sau đầu và gáy
        g = np.arcsin(.86 - 1.20 * (i + .5) / 46); a = pi + 1.38 * np.sin(i * 2.4) + .12 * r.random(); u = A(sin(a) * cos(g), -cos(a) * cos(g), sin(g)); B.append(bau(tuple(A(0, .04, .235) + u * A(.392, .368, .333)), (.086, .084, .080), mau=long_, k=.018, **th))
    M.append(luoi(B, .0145, 5200, gai=lambda P: may_(P, 13., .014)))
    B = [((x, y, -.075), (x * 1.35, y - .035, -.24), (x * .55, y - .02, -.40 + 1.3 * abs(x))) for x, y in ((0, -.46), (.05, -.44), (-.05, -.44), (.095, -.40), (-.095, -.40), (.03, -.38), (-.03, -.38))]; M.append(luoi(bom(B, .046, W2, W1, k=.02, bong=.4), .0115, 1300)); return khuat(gop(M), .3, .55)
c.dat("mui.0", dau); E = mat_con((.98, .72, .24), 2, .120, .144)
def mat(): return E(1)
c.dat("mui.1", mat); c.dat("mui.2", mat); c.dat("dedoi.15", mat); c.dat("dedoi.17", mat); c.dat("dekia.15", mat); c.dat("dekia.17", mat)
def tai(s): return doi(lat(la_tai(.42, .115, .02, .06, W2, (.95, .66, .58), cong=1.5, ch=W1), s), (s * .02, .06, -.10), (0, s * 2.0, 0))
def tai_p(): return tai(1)
def tai_t(): return tai(-1)
for t in ("mui.4", "dedoi.14", "dekia.14"): c.dat(t, tai_p)
for t in ("mui.3", "dedoi.16", "dekia.16"): c.dat(t, tai_t)
if c.can("mui.da"):
    B = Than(); B.than([((0, .10, .225), (.300, .285, .250)), ((0, .05, .40), (.245, .240, .215)), ((0, -.01, .53), (.215, .205, .180))], long_, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.165, .145], mau=long_, xuong="than", k=.10, **th)); B.chan([.110, .096, .066, .058, .060], [.145, .118, .074, .060, .060], long_, long_, dui=1.10, vai=1.10, **th); B.mong(.080, (.30, .22, .22), che=True); c.da(B.xong(.0135, 9000, lambda P: may_(P, 9.5, .030) * ss(.10, .22, P[:, 2]), 1, .1, 15000))
if c.can("mui.duoi"):
    r = np.random.default_rng(2); B = [((cos(i * 2.4) * .02, sin(i * 2.4) * .02, -.02 + .012 * i), (cos(i * 2.4) * .075, sin(i * 2.4) * .075, .14 + .012 * i), (cos(i * 2.4) * .03, sin(i * 2.4) * .03 - .02, .33 + .05 * r.random())) for i in range(9)]; c.duoi(luoi(bom(B, .062, W2, W1, k=.025, bong=.4) + [ong([(0, 0, -.05), (0, 0, .2)], [.07, .05], mau=W2, k=.02, **th)], .0125, 1100))
def tho_cam(u, v):
    """thổ cẩm: u 0..1 vòng quanh, v 0..1 ngang dải; hoa thoi xen vạch"""
    q = np.tile(V3(*SON), (len(u), 1)); a = (u * 14) % 1 - .5; d = np.abs(a) * 1.0 + np.abs(v - .5) * 1.25; q = tron(q, V3(*VANG), ss(.40, .37, d)); q = tron(q, V3(*CHAM), ss(.28, .25, d)); q = tron(q, V3(*KEM), ss(.13, .10, d)); e = np.minimum(v, 1 - v); q = tron(q, V3(*CHAM), ss(.17, .15, e)); return tron(q, V3(*VANG), ss(.085, .070, e))
def vong_co(R=.300, z=.60, y0=-.03, h=.13, ngh=-.04, k=1.):
    def f(u, w): a = w * tau; r = R + .016 * np.sin(u * pi); return np.stack([np.sin(a) * r, y0 - np.cos(a) * r * k, z + h * u + ngh * np.cos(a)], 1)
    return tam_(f, 12, 168, lambda P, N, u, w: tho_cam(w, u), VAI_, .5, .020, .25, .7)
def chuong(p, s=1.): return doi(gop([tienv([(0, .150), (.04, .148), (.070, .125), (.082, .07), (.100, .02), (.118, .0), (.108, -.006), (.09, .01)], VANG, (0, 0, 0), 24, KIM, .8, bong=1, e=(.10, .06, .01)), luoi([bau((0, 0, -.015), (.034, .034, .034), mau=(.45, .28, .12), bong=.8, lop=KIM, k=.003), vanh((0, 0, .165), .026, .009, R=(pi / 2, 0, 0), mau=VANG, bong=1, lop=KIM, k=.003)], .009, 300)]), p, s=s)
def tua(P0, l=.10, r=.017): return luoi([k for i, p in enumerate(P0) for k in (bau(p, (r * 1.2,) * 3, mau=VANG, lop=VAI_, k=.003), ong([(p[0], p[1], p[2] - .01), (p[0] * 1.02, p[1] - .012, p[2] - l)], [r * .7, r * 1.25], mau=(SON, VANG, CHAM)[i % 3], lop=VAI_, k=.003))], r * .55, 60 * len(P0))
c.dat("mui.5", lambda: gop([vong_co(), chuong((0, -.380, .47), 1.02), tua([(s * (.12 + .06 * i), -.318 + .028 * i, .60) for s in (1, -1) for i in range(3)])]))
# ---- hai con dê đôi
def than_de():
    d = dict(mau=long_, **th); L = [ong([(0, .50, .08), (0, .18, .02), (0, -.20, .02), (0, -.50, .08)], [.27, .325, .33, .27], k=.08, **d)]; return luoi(L, .021, 4200, gai=lambda P: may_(P, 7.5, .036))
c.dat("dedoi.0", than_de); c.dat("dekia.0", than_de)
def co_de(): return gop([luoi([ong([(0, .10, -.10), (0, -.06, .12), (0, -.14, .34)], [.215, .180, .155], mau=long_, k=.05, **th)], .0165, 1300, gai=lambda P: may_(P, 9., .020)), vong_co(.212, .10, -.07, .12, -.05, 1.1), chuong((0, -.325, -.02), .85)])
c.dat("dedoi.1", co_de); c.dat("dekia.1", co_de)
def dui(r): return lambda: luoi([ong([(0, 0, .10), (0, 0, -.28)], [r * 1.25, r * .82], mau=long_, k=.03, **th)], .014, 520, gai=lambda P: may_(P, 10., .016))
def cang(r):
    return lambda: luoi([ong([(0, 0, .02), (0, 0, -.22)], [r * .92, r * .74], mau=long_, k=.02, **th), ong([(0, 0, -.22), (0, -.012, -.315)], [r * .80, r * 1.12], mau=(.30, .22, .22), bong=.85, lop=MEN, k=.006), hop((0, -r, -.31), (.007, r * .8, .10), .004, tru=True, k=.006)], .0115, 520)
def dui_t(): return dui(.105)()
def dui_s(): return dui(.120)()
def cang_t(): return cang(.075)()
def cang_s(): return cang(.080)()
for t in ("dedoi", "dekia"):
    for i, f in ((4, dui_t), (6, dui_t), (8, dui_s), (10, dui_s), (5, cang_t), (7, cang_t), (9, cang_s), (11, cang_s)): c.dat(f"{t}.{i}", f)
    c.tu_dong(t, lambda cc, g, i, m: (LONG_, .5) if cc.min() > .5 else (DA_, .3), tam=700, mn=46, bo=[f"dekia.{i}" for i in range(18, 40)])
# ---- cảnh: sân đá trên mây
c.dat("dekia.18", lambda: hon_da((.27, .23, .20), D2, D1, 2, 220, .1)); c.dat("dekia.19", lambda: chat_(c.lay("dekia.19"), 0))
def phien(k):
    m = lambda P, N: tron(V3(*D2), V3(*[(.74, .56, .47), (.66, .51, .48), (.80, .63, .52)][k]), np.clip(fbm(P, 1.7, k) * 1.5 - .15, 0, 1)); L = [hopv((0, 0, -.045), (.965, .605, .055), m, .035, DA_, .15, bong=.25)]; return gop(L)
for k in range(3): c.dat(f"dekia.{20 + k}", lambda k=k: phien(k))
c.dat("dekia.23", lambda: khuat(chat_(c.lay("dekia.23"), DA_, .5), 2., .6))
def tru_da():
    m = lambda P, N: tron(V3(*D2), V3(.78, .62, .54), np.clip(fbm(P, 2.4, 3) * 1.5 - .25 + .2 * N[:, 2], 0, 1)); return tienv([(0, 0), (.40, 0), (.40, .14), (.30, .20), (.29, .92), (.36, .98), (.36, 1.06), (.22, 1.12), (.20, 1.18), (.30, 1.28), (.34, 1.42), (.28, 1.58), (.16, 1.66), (.05, 1.72), (0, 1.73)], m, k=14, lop=DA_, tso=.4)
c.dat("dekia.24", tru_da); c.dat("dekia.25", lambda: chat_(c.lay("dekia.25"), VAI_))
def nui_ban():
    M = []; n = 0
    for s in (1, -1):
        for x, y, r, h in ((-15, 50, 11, 15), (15, 50, 11, 17), (-31, 45, 10, 9), (32, 47, 11, 11), (0, 60, 14, 6)):
            n += 1; 
            def f(u, w, x=x, y=y, r=r, h=h, s=s, n=n):
                a = w * tau; q = np.stack([np.cos(a) * 2.1 + n * 7, np.sin(a) * 2.1, u * .7], 1); g = 1 - np.abs(2 * nhieu(q * A(2.2, 2.2, .6), 1., n) - 1); t = np.minimum(u / .86, 1); v = np.clip((u - .86) / .14, 0, 1); k = r * (1.12 - .42 * t ** 1.3) * (.80 + .30 * nhieu(q, 1., n + 3) - .09 * g ** 3) * (1 + .022 * np.sin(t * 26 + 2 * nhieu(q, 1., 4))) * np.cos(v * pi / 2); return np.stack([x + np.cos(a) * k, s * y + np.sin(a) * k, -8 + (h + 8) * t + 1.3 * (nhieu(q, 1.4, 5) - .5) * t + .9 * np.sin(v * pi / 2)], 1)
            def m(P, N, u, w): z = P[:, 2] + 1.4 * (fbm(P, .16, 3) - .5); b = .5 + .5 * np.sin(z * 2.1 + 1.2 * np.sin(z * .7)); q = tron(V3(.70, .48, .42), V3(1, .84, .68), np.clip(b * .75 + (fbm(P, .35, 5) - .5) * .8, 0, 1)); q = tron(q, V3(.40, .31, .38), ss(2., -8., P[:, 2]) * .7); return tron(q, tron(V3(.40, .54, .26), V3(.74, .78, .38), np.clip(fbm(P, .5, 2) * 1.4 - .2, 0, 1)), ss(.55, .80, N[:, 2] + .5 * (fbm(P, .6, 8) - .5)) * ss(1., 4., P[:, 2]))
            q = mat_cong(f, 34, 84, m, (0, 0, 0), .12, .5)
            if (q["n"] * (q["v"] - A(x, s * y, 0)) * A(1, 1, 0)).sum() < 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
            M.append(dt(q, DA_, .1))
        M.append(hopv((0, s * 52, -2.5), (6, 7, 2.5), lambda P, N: tron(V3(.56, .38, .34), V3(.90, .70, .55), np.clip(fbm(P, .4) * 1.4 - .2, 0, 1)), .3, DA_, .3))
    M.append(tan_la([((x, s * y, h + 1.1), (r * .24, r * .22, .7)) for s in (1, -1) for x, y, r, h in ((-13, 47, 11, 15), (17, 51, 11, 17), (-31, 45, 10, 9), (32, 47, 11, 11))], 620, .9, .5, (.24, .40, .20), (.66, .78, .36), 3, tam_loi=500)); return gop(M)
c.dat("dekia.26", nui_ban)
def tung():
    g = than_go([[(0, 0, -.05), (.24, 0, 1.2), (-.12, .1, 2.4), (.28, 0, 3.7)], [(.1, 0, 1.5), (-.35, 0, 2.0), (-.75, .05, 2.15)], [(-.05, .05, 2.1), (.5, 0, 2.5), (.95, 0, 2.75)]], [[.25, .19, .13, .05], [.10, .08, .04], [.11, .08, .04]], (.36, .22, .17), (.66, .46, .34), .07, 700, .14); return gop([g, tan_la([((-.78, 0, 2.32), (1.05, .90, .30)), ((1.0, 0, 2.92), (1.12, .95, .32)), ((.24, 0, 3.92), (1.22, 1.05, .40)), ((.15, .1, 3.2), (.7, .6, .22))], 520, .36, .10, (.12, .28, .22), (.46, .64, .36), 4, ru=.1, tam_loi=300)])
c.dat("dekia.27", tung); c.dat("dekia.28", lambda: nui_(62, 19, (.52, .46, .62), (.86, .72, .76), 18, 4.5, 4, .55, k=240))
MY = lambda D, b, t, a, tan, z: may_khoi(D, (.94, .74, .74), (1, .97, .92), b, t, .5, a, tan, -z, z, (.20, .16, .16))
c.dat("dekia.29", lambda: MY([((0, 0, 0), (2.4, 1.6, .85)), ((1.9, .3, .2), (1.7, 1.4, .85)), ((-2.0, .1, .1), (1.7, 1.3, .75)), ((.4, -.3, .6), (1.3, 1.0, .65)), ((-.8, .2, .5), (1.1, .9, .6))], .20, 620, .20, .75, 1.2))
c.dat("dekia.30", lambda: MY([((x, .5 * sin(x * 3), z), (r * 1.12, r, r * .8)) for x, z, r in ((0, 0, 3.2), (3.2, -.4, 2.5), (-3.1, -.3, 2.6), (1.5, 1.4, 2.2), (-1.4, 1.5, 2.3), (5.3, -.9, 1.7), (-5.2, -.9, 1.8))], .42, 900, .55, .38, 2.6))
for i in (31, 32, 33): c.dat(f"dekia.{i}", lambda i=i: chat_(c.lay(f"dekia.{i}"), 0))
# ---- Nàng Khung Cửi, Sứ Giả
go_ = lambda cc, g, i, m: (THIT, .5) if (abs(cc[0] - .97) < .03 and abs(cc[1] - .80) < .03) else (LONG_, .5) if cc.max() < .2 else (GO_, (.9, .5, .1)[int(np.ptp(m["v"], 0).argmax())]) if cc[0] > .3 and cc[2] < .62 * cc[0] and cc[1] < .72 * cc[0] and cc[1] > .42 * cc[0] else None
boss2.tay_chan(c, "khungcui", (.40, .60, .88), (.92, .90, .86), (1, .83, .72), k=.90, gan_=(1, -1), lop_gan=go_, nam=.6, chan="hai", giay=(.86, .24, .22)); c.nguoi("khungcui", tay=False, da=(1, .83, .72), dau=dict(toc=(.12, .08, .12), kieu="ngan", mo=.2, mat=(.24, .30, .56), mieng=(.86, .30, .32), ma_hong=.9), chan=None, nam=.6, them_lop=go_, bo_dau=(17, 18))
def tam_vai(i):
    def f(u, w): X = (w - .5) * (2.2 - .04 * i); return np.stack([X, .02 * np.sin(w * 20 + u), -.245 * u], 1)
    def m(P, N, u, w):
        if i == 5: k = (u > .72); q = tho_cam(w * .4 + .03 * i, u / .72 * .999); return np.where(k[:, None], np.where((((w * 34) % 1) < .5)[:, None], V3(*KEM), V3(*CHAM)), q)
        q = np.tile(V3(*((.16, .24, .54) if i % 2 else (.80, .17, .14))), (len(u), 1)); a = (w * 11 + .5 * (i % 2)) % 1 - .5; d = np.abs(a) + np.abs(u - .5) * .80
        q = tron(q, V3(*VANG), ss(.44, .42, d)); q = tron(q, V3(*(SON if i % 2 else CHAM)), ss(.34, .32, d)); q = tron(q, V3(*KEM), ss(.18, .16, d)); q = tron(q, V3(*SON), ss(.08, .06, d)); return tron(q, V3(*VANG), ss(.08, .06, np.minimum(u, 1 - u)))
    return tam_(f, 14, 190, m, VAI_, .5, .012, .2, .6)
for i in range(6): c.dat(f"khungcui.{16 + i}", lambda i=i: tam_vai(i))
boss2.lam_sugia(c); c.nguoi("sugia", than=False, tay=False, da=(.95, .76, .62), dau=dict(toc=(.16, .13, .16), kieu="ngan", mo=.7, gia=True, mat=(.20, .14, .12), rau=(.95, .94, .92)), chan=None, nam=.9, them_lop=go_, bo_dau=range(20, 25))
c.tu_dong("mui", lop_mau((VAI_, .5), them=go_), tam=2000, mn=70)
c.xong()
