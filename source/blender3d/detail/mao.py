import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
import cat as _meo
from math import sqrt
c = Chuong("mao", ["chung"]); c.vt = "meo"
VANG, VG2, TRANG_, SEN, SEN2, SON, NGOC_, TOI = (1, .80, .34), (.78, .50, .18), (1, .97, .90), (1, .50, .60), (1, .86, .84), (.90, .18, .13), (.32, .80, .64), (.10, .08, .13)
kv = dict(mau=lambda P, N: tron(V3(*VG2), V3(*VANG), np.clip(.55 + .5 * N[:, 2], 0, 1)), bong=1, lop=KIM); kvs = {**kv, "sang": (.10, .06, .01)}
def nguoc(m): m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]; return m
def ra_ngoai(m, tam=(0, 0, 0)): return nguoc(m) if (m["n"] * (m["v"] - A(*tam))).sum() < 0 else m
def mat_phu(f, n0, n1, mau, lop, tso=.5, tam=(0, 0, 0), bong=.5, vien=.6, e=(0, 0, 0)): return ra_ngoai(tam_(f, n0, n1, mau, lop, tso, 0, bong, vien, e), tam)
def tach_goc(k, chon):
    """keep part of the old mesh: triangles with all three vertices selected"""
    m = chat_(c.lay(k), 0); s = chon(m["v"], m["c"], m["e"]); I = m["i"][s[m["i"]].all(1)]; u, j = np.unique(I, return_inverse=True); return dict(m, i=j.reshape(-1, 3), **{x: m[x][u] for x in "vnceglo"})
# ==================== Ink Lotus
MA_, SM_, S3 = V3(.085, .082, .130), V3(.160, .152, .220), V3(.115, .110, .175); lmau = lambda P, N, *a_: tron(MA_, S3, np.clip(fbm(P * A(1, 1, .5), 7.) * 1.6 - .45, 0, 1)); th = dict(mau=lmau, sang=_meo.EL, bong=.55, vien=1, lop=LONG_); m2 = dict(mau=SM_, sang=_meo.ES, bong=.5, vien=1, lop=LONG_)
def dau():
    L = [bau((0, 0, .235), (.436, .372, .342), k=.02, **th)]; D = [bau((.215, -.115, .135), (.195, .215, .165), k=.09, **th), bau((.052, -.345, .112), (.085, .068, .064), k=.022, mem=.012, **m2), bau((0, -.325, .050), (.062, .055, .040), k=.03, mem=.01, **m2), bau((.165, -.262, .392), (.10, .06, .042), k=.07, **th)]
    for p, q, r in (((.300, -.06, .195), (.520, -.015, .135), .085), ((.285, -.075, .130), (.500, -.030, .015), .090), ((.240, -.09, .070), (.415, -.055, -.065), .085)): D.append(tum(p, q, r, k=.05, **th))
    for x, y, z, l, n in ((0, -.15, .535, .15, .15), (.062, -.13, .530, .10, .9), (.115, -.10, .510, .06, 1.2)): D.append(tum((x, y, z - .03), (x + n * .06, y - .095, z + l * .72), .055, k=.030, **th))
    ho = [bau(tuple(_meo.tren_dau(.185, .245, .01)), (.116, .055, .126), k=.03, tru=True)]; kh = L + soi(D) + soi(ho); M = [luoi(kh, .0128, 9000)]
    s = tach_goc("meo.Dau", lambda V, C, E: (C.max(1) < .03) & (E.max(1) > .2) & (V[:, 2] > .33)); d = truong(kh, s["v"]); s["v"] = s["v"] + A(0, -1, .25) * np.maximum(0, .012 - d)[:, None]; M.append(s)
    M.append(luoi([bau((0, -.410, .160), (.042, .024, .023), mau=lambda P, N: tron(V3(.92, .42, .46), V3(1, .74, .74), ss(.1, 1., N[:, 2])), sang=(.05, .02, .02), bong=1, vien=.6, lop=MEN, k=.01), bau((0, -.406, .143), (.018, .018, .016), mau=(.95, .50, .52), bong=1, lop=MEN, k=.012)], .0050, 420))
    M.append(luoi(soi([ongcong([(0, -.413, .128), (0, -.414, .112), (.020, -.416, .096), (.052, -.405, .091), (.080, -.386, .108)], [.0045, .0055, .0055, .0045, .002], mau=(.02, .015, .03), bong=.7, k=.004)]), .0042, 300))
    R = [ongcong([(.090, -.385, .120 - .020 * i), (.26, -.415, .150 - .045 * i), (.50, -.33 + .02 * i, .165 - .085 * i)], [.0074, .0064, .0034], mau=(.90, .93, 1), sang=(.12, .13, .15), k=.001, bong=.6) for i in range(3)]; M.append(luoi(soi(R), .0050, 1500)); return khuat(gop(M), .3, .5)
c.dat("meo.Dau", dau); E_ = mat_con((.24, .86, .74), 1, .108, .114, 0, day=.115, R=.0095, duoi=.42)
c.dat("meo.Mat1", lambda: E_(1)); c.dat("meo.Mat-1", lambda: E_(-1))
def mi(): return luoi([bau((0, 0, 0), (.126, .126, .122), k=.004, **th)], .0135, 700)
c.dat("meo.MiMat1", mi); c.dat("meo.MiMat-1", mi)
def tai(s):
    m = _meo.tai_meo(); C = m["c"]; h = C[:, 0] > .35; m["l"] = np.where(h[:, None], A(THIT, .5), A(LONG_, .5)).astype(F); m["c"] = np.where(h[:, None], np.clip(C * A(1.02, 1.05, 1.10), 0, 1), lmau(m["v"], m["n"])).astype(F); m["e"] = m["e"] * .5; return khuat(m if s > 0 else doi(m, s=(-1, 1, 1)), .2, .5)
c.dat("meo.Tai1", lambda: tai(1)); c.dat("meo.Tai-1", lambda: tai(-1))
def mieng(): return luoi([bau((0, -.005, -.045), (.066, .040, .066), k=.01, mau=(.42, .08, .14), sang=(.05, .01, .01), lop=THIT, bong=.8), bau((0, -.025, -.082), (.042, .026, .030), k=.01, mau=(1, .56, .60), sang=(.08, .03, .03), lop=THIT, bong=.8)] + soi([tum((.040, -.036, -.004), (.038, -.042, -.050), .012, mau=(1, .98, .93), sang=(.1, .1, .1), bong=1, lop=MEN, k=.002)]), .0075, 700)
c.dat("meo.MiengGoc", mieng)
def canh_hoa(a, r0, z0, dai, rong, moi, c1, c2, e, day=.010, nu=10, nw=8, lat=.35, lop=LA_, nhon=.16):
    """one lotus petal: base at radius r0, direction a; moi: outward tilt (0 upright, 1.57 lying)"""
    def f(u, w): x = (w - .5) * 2; b = rong * np.maximum(np.sin(pi * (nhon + (1 - nhon) * u)), 0) ** .70; t = moi * (.35 + .65 * u) - lat * u ** 3 * .6; r = r0 + dai * np.sin(moi) * u * (1 - .10 * u) + .0 * t; z = z0 + dai * np.cos(moi) * u + lat * dai * .30 * u ** 2.2; lom = b * .42 * (1 - x * x); return np.stack([r + lom * cos(moi) - .30 * b * x * x * 0, x * b, z - lom * sin(moi)], 1)
    m = tam_(f, nu, nw, lambda P, N, u, w: tron(tron(V3(*c1), V3(*c2), np.clip(u * 1.2 - .08, 0, 1)), V3(*c2) * .86, ss(.35, .0, np.abs(np.sin((w - .5) * 15))) * u * .35), lop, .5, day, .55, .8); m["e"] = (np.array(e, F) * (.35 + .65 * ss(.0, .7, m["c"][:, 1:2] * 0 + np.clip((m["v"][:, 2:3] - z0) / max(.05, dai), 0, 1)))).astype(F); return doi(m, (0, 0, 0), (0, 0, a))
def bup(): return khuat(gop([canh_hoa(i * tau / 5 + k * .63, .030 - .012 * k, -.02, .235 + .045 * k, .100 - .012 * k, .42 - .26 * k, (1, .70, .62), (1, .44, .54) if k == 0 else (1, .58, .50), (.16, .06, .05) if k == 0 else (.28, .15, .09), .008) for k in (0, 1) for i in range(5)] + [luoi([bau((0, 0, .09), (.045, .045, .10), mau=(1, .90, .56), sang=(.60, .46, .22), k=.01), bau((0, 0, -.015), (.052, .052, .035), mau=(.24, .50, .34), lop=LA_, k=.01)], .011, 420)]), .1, .4)
c.dat("meo.BupSen", bup)
if c.can("meo.da"):
    B = Than(); q = lambda P, N: tron(lmau(P, N), SM_, ss(-.10, -.19, P[:, 1]) * ss(.11, .04, np.abs(P[:, 0])) * ss(.10, .28, P[:, 2])); t2 = {**th, "mau": q}; B.than([((0, .10, .22), (.262, .250, .235)), ((0, .055, .40), (.205, .200, .20)), ((0, -.005, .53), (.180, .172, .165))], q, **{k: v for k, v in th.items() if k != "mau"}); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.150, .135], xuong="than", **{**t2, "k": .10})); o = {k: v for k, v in th.items() if k != "mau"}
    for i in range(5): B.L.append(tum((.0 + .045 * (i - 2), -.135, .46 - .02 * abs(i - 2)), (.05 * (i - 2), -.215, .36 - .03 * (i % 2)), .045, xuong="than", k=.02, **m2))
    B.chan([.088, .080, .066, .062, .058], [.118, .100, .076, .062, .058], lmau, lmau, **o); B.ban(.086, SM_, .0, 4, (.62, .62, .70), **{k: v for k, v in m2.items() if k != "mau"}); m = B.xong(.0132, 9500, None, 1, .08, 16000)
    v = _meo.vong_sen(); v["c"] = np.clip(v["c"] * 1.04, 0, 1).astype(F); v["l"] = np.tile(A(LA_, .5), (len(v["v"]), 1)); v["o"] = v["o"] * .7; c.da(gop([m, v]))
if c.can("meo.duoi"): c.duoi(ong_duoi(lambda u: .056 + .016 * np.maximum(0, np.sin(pi * np.minimum(1, u * 1.15))) ** 1.5 - .012 * u + .010 * ss(.10, 0, u), lambda P, N, u, w: tron(lmau(P, N), SM_, ss(.70, 1., u)), n=72, k=18, bong=.55))
# ==================== lotus pond
def sen_(ngoai, giua, en, eg):
    L = [canh_hoa(i * tau / n + lech, r0, z, dai, rong, moi, tron(V3(*a), V3(1, .97, .90), .55), b, e, .006, 6, 5) for n, r0, z, dai, rong, moi, lech, a, b, e in ((8, .16, .02, .92, .27, 1.36, 0, ngoai, ngoai, en), (8, .13, .05, .82, .26, .98, .39, giua, ngoai, en), (7, .10, .06, .70, .22, .62, .2, giua, giua, eg), (5, .06, .06, .56, .17, .28, .1, giua, giua, eg))] if False else [canh_hoa(i * tau / n + lech, r0, z, dai, rong, moi, tuple(tron(V3(*b), V3(1, .97, .90), .60)), b, e, .006, 6, 5) for n, r0, z, dai, rong, moi, lech, b, e in ((8, .16, .02, .92, .27, 1.36, 0, ngoai, en), (8, .13, .05, .82, .26, .98, .39, ngoai, en), (7, .10, .06, .70, .22, .62, .2, giua, eg), (5, .06, .06, .56, .17, .28, .1, giua, eg)) for i in range(n)]
    L.append(luoi([ong([(0, 0, .06), (0, 0, .24)], [.07, .115], k=.02, mau=(.92, .80, .30), sang=(.30, .22, .06), lop=LA_)] + [ongcong([(cos(a) * .10, sin(a) * .10, .14), (cos(a) * .17, sin(a) * .17, .30)], [.012, .020], mau=(1, .84, .36), sang=(.40, .28, .06), k=.004) for a in np.arange(9) * tau / 9], .030, 380)); return khuat(gop(L), .4, .5)
c.dat("ho.sen0", lambda: sen_((.96, .36, .46), (1, .66, .62), (.22, .07, .08), (.30, .14, .10))); c.dat("ho.sen1", lambda: sen_((1, .84, .62), (1, .60, .52), (.26, .16, .07), (.30, .13, .09)))
def la_noi():
    def f(u, w): a = .16 + w * (tau - .32); r = u * (1 + .025 * np.sin(a * 9)); return np.stack([np.cos(a) * r, np.sin(a) * r, .015 + .055 * u ** 5 + .012 * np.sin(a * 6) * u * u], 1)
    m = tam_(f, 8, 34, lambda P, N, u, w: tron(tron(V3(.14, .44, .30), V3(.36, .68, .40), np.clip(u * .7 + (fbm(P, 3.) - .5) * .6, 0, 1)), V3(.58, .82, .52), ss(.22, .05, np.abs(np.sin((.16 + w * 5.96) * 6))) * ss(.0, .3, u) * .55), LA_, .5, 0, .6, .6, (0, .012, .010)); return nguoc(m) if m["n"][:, 2].mean() < 0 else m
c.dat("ho.lasen", la_noi)
def la_dung():
    def f(u, w): a = w * tau; r = .54 * u * (1 + .05 * np.sin(a * 5)); return np.stack([np.cos(a) * r, np.sin(a) * r, 1 - .12 * (1 - u) ** 1.5 + .11 * u * u + .055 * np.sin(a * 3 + 1) * u * u], 1)
    m = tam_(f, 7, 26, lambda P, N, u, w: tron(tron(V3(.16, .46, .30), V3(.44, .74, .42), np.clip(u * .8 + (fbm(P, 5.) - .5) * .5, 0, 1)), V3(.70, .88, .58), ss(.25, .05, np.abs(np.sin(w * tau * 7))) * ss(.05, .3, u) * .6), LA_, .5, .010, .5, .6); return gop([m, luoi([ongcong([(0, 0, -.1), (.02, .01, .5), (0, 0, .90)], .020, mau=(.26, .50, .30), lop=LA_, k=.01)], .020, 90)])
c.dat("ho.la", la_dung)
def bup_cao(): return khuat(gop([canh_hoa(i * tau / 5 + k * .63, .028 - .014 * k, 1.06, .50 + .07 * k, .165 - .02 * k, .30 - .20 * k, (1, .88, .84), (.98, .40, .54), (.14, .05, .06), .010, 7, 5) for k in (0, 1) for i in range(5)] + [luoi([ongcong([(0, 0, -.1), (-.02, .01, .6), (0, 0, 1.10)], .021, mau=(.26, .50, .30), lop=LA_, k=.01), bau((0, 0, 1.08), (.06, .06, .05), mau=(.30, .56, .34), lop=LA_, k=.02)], .021, 130), luoi([bau((0, 0, 1.30), (.09, .09, .22), mau=(1, .62, .62), sang=(.14, .06, .06), k=.01)], .045, 60)]), .2, .4)
c.dat("ho.bup", bup_cao)
def hoa_dang(): return gop([canh_hoa(i * tau / n + l, r0, z, dai, rong, moi, (1, .86, .60), b, e, .008, 6, 5, .30, GIAY) for n, r0, z, dai, rong, moi, l, b, e in ((9, .20, .02, .50, .19, 1.02, 0, (1, .50, .36), (.42, .18, .07)), (7, .15, .04, .44, .17, .55, .3, (1, .68, .40), (.75, .40, .14))) for i in range(n)] + [luoi([ong([(0, 0, .02), (0, 0, .20)], .055, mau=(1, .94, .80), sang=(.5, .36, .16), k=.004), bau((0, 0, .29), (.030, .030, .075), mau=(1, .92, .60), sang=(1.4, .95, .40), k=.01)], .022, 200), tienv([(0, 0), (.30, 0), (.34, .03), (.30, .06), (0, .06)], (.44, .68, .42), (0, 0, -.02), 18, LA_)])
c.dat("ho.dang", hoa_dang)
da_ = lambda a=(.42, .46, .52), b=(.70, .74, .78), t=1.4: (lambda P, N, *a_: tron(tron(V3(*a), V3(*b), np.clip(fbm(P, t) * 1.5 - .3, 0, 1)), V3(.36, .52, .36), ss(.4, .9, N[:, 2]) * ss(.48, .62, fbm(P, t * 1.6, 4)) * .7))
def den_da():
    M = [hon_da((1.05, .98, .42), (.40, .44, .50), (.68, .72, .76), 4, 620, .5)]; M[0]["v"] = M[0]["v"] + A(0, 0, .06); da = da_()
    M += [tienv([(0, .40), (.50, .40), (.50, .50), (.36, .58), (.24, .66), (.20, 1.30), (.24, 1.42), (.40, 1.52), (.62, 1.62), (.64, 1.80), (.56, 1.88), (0, 1.88)], da, k=6, lop=DA_, tso=.4, goc=.5)]
    M.append(tienv([(0, 1.88), (.33, 1.88), (.33, 2.48), (0, 2.48)], lambda P, N: tron(V3(1, .92, .66), V3(1, .66, .34), np.clip(np.abs(P[:, 2] - 2.16) * 3, 0, 1)), k=6, lop=GIAY, e=(1., .56, .22), goc=.5))
    for i in range(6):
        a = i * tau / 6; M.append(hopv((cos(a) * .42, sin(a) * .42, 2.18), (.065, .065, .31), (.56, .60, .66), .015, DA_, .3, R=(0, 0, a))); b = a + tau / 12; M.append(hopv((cos(b) * .355, sin(b) * .355, 2.18), (.018, .19, .020), (.44, .47, .53), .004, DA_, .3, R=(0, 0, b)))
    def mai_(u, w): a = w * tau; g = np.abs((w * 6) % 1 - .5) * 2; r = (.10 + .98 * u) * (1 - .075 * (1 - g ** 2)); return np.stack([np.cos(a) * r, np.sin(a) * r, 3.02 - .50 * u ** .75 + .16 * u ** 4 * g ** 3], 1)
    M.append(mat_phu(mai_, 12, 60, da_((.38, .42, .50), (.66, .70, .76)), DA_, .6, (0, 0, 2.2))); M.append(tienv([(0, 2.50), (.95, 2.50), (1.02, 2.58), (0, 2.62)], da_((.34, .37, .44), (.56, .60, .66)), k=6, lop=DA_, goc=.5)); M.append(tienv([(0, 2.98), (.16, 2.98), (.18, 3.04), (.10, 3.08), (.15, 3.18), (.12, 3.30), (.03, 3.42), (0, 3.44)], da, k=16, lop=DA_, goc=.3)); return khuat(gop(M), .8, .6)
c.dat("ho.den", den_da)
def nui_voi():
    """limestone mountain: cluster of sheer rock pillars, waists pinched by water erosion, plants clinging to tops and ledges"""
    r = np.random.default_rng(12); trang = math.atan2(.86, .36); L = []
    for i in range(26):
        a = tau * (i + r.random() * .8) / 26; R0 = 72 + r.random() * 78; q = abs((a - trang + pi) % tau - pi); H = (13 + r.random() * 26) * min(1, .30 + q * 1.1); Rn = H * (.22 + r.random() * .14); x0, y0 = cos(a) * R0, sin(a) * R0
        T = [(0, 0, 1., 1.)] + [(cos(b) * Rn * k, sin(b) * Rn * k, h, .55 + .35 * r.random()) for b, k, h in zip(r.random(2) * tau, r.uniform(.9, 1.6, 2), r.uniform(.38, .82, 2))]
        for j, (dx, dy, hh, rr) in enumerate(T):
            s = i * 7 + j * 31 + 1; h_, Rm = H * hh, Rn * rr; lech = r.uniform(-.25, .25, 2) * Rm
            def f(u, w):
                t = w * tau; e = np.stack([np.cos(t), np.sin(t), 0 * t], 1); g = 1 - np.abs(2 * nhieu(np.stack([e[:, 0] * 2.2, e[:, 1] * 2.2, u * .8], 1), 1., s) - 1); k = 1 - np.abs(2 * nhieu(np.stack([e[:, 0] * 5, e[:, 1] * 5, u * 1.6], 1), 1., s + 1) - 1); b = nhieu(np.stack([e[:, 0] * 1.4, e[:, 1] * 1.4, u * 4.5], 1), 1., s + 4); pr = np.where(u < .06, .86 + 1.6 * u, 1 - .30 * ((u - .06) / .94) ** 1.2) * np.maximum(1 - np.maximum(0, (u - .74) / .26) ** 2.2, 0) ** .55; w_ = Rm * pr * (.66 + .46 * g + .22 * (k - .4) + .34 * (b - .5)); z = h_ * u * (.93 + .14 * nhieu(e * 1.5, 1., s + 3)) + h_ * .05 * (k - .5) * ss(.5, .9, u); return np.stack([x0 + dx + lech[0] * u + e[:, 0] * w_ * 1.15, y0 + dy + lech[1] * u + e[:, 1] * w_, -.6 + z], 1)
            def m(P, N, u, w): d = fbm(P * A(1, 1, .3), .8, s); b = np.sin(P[:, 2] * 1.3 + 5 * fbm(P, .2, 2)) * .5 + .5; da = tron(V3(.26, .32, .38), V3(.66, .69, .70), np.clip(d * 1.7 - .45 + .18 * b, 0, 1)); return tron(da, tron(V3(.08, .22, .18), V3(.30, .50, .30), np.clip(fbm(P, .8, 4) * 1.6 - .3, 0, 1)), np.clip(ss(.30, .55, N[:, 2]) + ss(.58, .70, fbm(P, .34, 6)) * ss(.15, .4, u), 0, 1))
            L.append(mat_phu(f, 16 if j else 26, 20 if j else 32, m, DA_, .3, (x0 + dx, y0 + dy, h_ * .3), .05, .06))
            cay = [f(np.array([u]), np.array([w]))[0] for u, w in zip(r.uniform(.62, .97, 3 if j else 6), r.random(12))]; L.append(tan_la([(tuple(p + A(0, 0, .25)), (.9 + .8 * r.random(), .9 + .8 * r.random(), .7 + .5 * r.random())) for p in cay], 10 if j else 30, 1.5, .85, (.09, .24, .18), (.32, .52, .30), s, loi=False))
    for m in L: m["g"] = np.tile(A(.05, .06), (len(m["v"]), 1)).astype(F)
    return gop(L)
c.dat("ho.nui", nui_voi)
def _lieu():
    r = np.random.default_rng(5); C_, G = [], []
    for i in range(16):
        a = i * 2.4; R0 = 1.7 + r.random() * 2.2; z0 = 4.2 + r.random() * 1.7; z1 = z0 + 1 + r.random() * .9; p0, p1, p2 = A(.4, .1, z0), A(cos(a) * R0 * .5 + .4, sin(a) * R0 * .5, z1 + .5), A(cos(a) * R0 + .4, sin(a) * R0, z1 - .5); C_.append((a, p0, p1, p2)); G.append([tuple(p0), tuple(p1 * .5 + p0 * .25 + p2 * .25), tuple(p2)])
    return r, C_, G
def cu_lao():
    _, _, G = _lieu(); co = lambda P, N: tron(tron(V3(.40, .42, .44), V3(.62, .62, .60), fbm(P, 1.5)), tron(V3(.16, .36, .22), V3(.46, .66, .34), np.clip(fbm(P, 2.) * 1.6 - .3, 0, 1)), ss(.0, .25, P[:, 2] + .15 * fbm(P, 2.)))
    M = [luoi([bau((0, 0, -.35), (3.3, 2.8, 1.05), mau=co, bong=.1, lop=DAT_ if False else 0, k=.1), bau((.4, 0, .1), (1.5, 1.4, .62), mau=co, bong=.1, k=.3)], .16, 1700, gai=lambda P: .12 * (fbm(P, 1.2) - .5)), than_go([[(0, 0, -.1), (.35, .1, 1.6), (-.1, .3, 3.2), (.5, .1, 4.8), (.4, 0, 6)]] + [[(cos(a) * .9, sin(a) * .9, .35), (cos(a) * .4, sin(a) * .4, .60), (.12, .05, 1.1)] for a in (.4, 1.9, 3.4, 5.0)] + G, [[.48, .36, .33, .28, .10]] + [[.10, .17, .20]] * 4 + [[.13, .085, .035]] * len(G), (.30, .24, .22), (.58, .48, .40), .085, 3000, k=.10)]
    r = np.random.default_rng(2)
    for i in range(9): a = i * .7 + r.random() * .3; M.append(doi(hon_da((.62 * r.uniform(.5, 1), .55 * r.uniform(.5, 1), .42), (.36, .40, .45), (.68, .70, .72), i, 190, .5), (cos(a) * 2.95, sin(a) * 2.5, .02), (0, 0, r.random() * 6)))
    for i in range(7): a = r.random() * tau; q = r.uniform(1.0, 2.4); M.append(doi(bui_co((.18, .42, .22), (.58, .80, .38), 11, i, .55, .07, .5), (cos(a) * q, sin(a) * q * .85, .42)))
    return khuat(gop(M), 1.2, .6)
c.dat("ho.cu", cu_lao)
def la_lieu():
    r, C_, _ = _lieu(); V, N_, C2, E2, G2, I = [], [], [], [], [], []; c1, c2 = V3(.24, .50, .30), V3(.66, .86, .46)
    for a, p0, p1, p2 in C_:
        for k in range(17):
            t = .22 + .78 * r.random(); q = p0 * (1 - t) ** 2 + p1 * 2 * t * (1 - t) + p2 * t * t; q = q + A(r.uniform(-.35, .35), r.uniform(-.35, .35), 0); D = 1.8 + r.random() * 3.0; o = .18 + r.random() * .35; h = r.random() * tau; m = int(D * 4.6)
            for j in range(m):
                t = (j + r.random() * .5) / m; z = q[2] - D * t
                if z < .32: break
                g = A(q[0] + cos(a) * o * sin(t * 1.6) * 1.3, q[1] + sin(a) * o * sin(t * 1.6) * 1.3, z); b = h + j * 2.4 + r.uniform(-.4, .4); l = (.34 + .10 * r.random()) * (1 - .35 * t); d = A(cos(b) * .42, sin(b) * .42, -.88); s = A(-sin(b), cos(b), 0) * .038; n = A(cos(b) * .5 + cos(a) * .5, sin(b) * .5 + sin(a) * .5, .55); n = n / np.linalg.norm(n); f = len(V)
                V += [g, g + d * l * .45 + s, g + d * l * .45 - s, g + d * l + A(0, 0, -.03)]; N_ += [n] * 4; q_ = tron(c1, c2, np.array([np.clip(.25 + .75 * r.random() * (1 - t * .4), 0, 1)]))[0]; C2 += [q_ * .8, q_, q_, np.clip(q_ * 1.12, 0, 1)]; E2 += [A(0, .05 * t, .03 * t)] * 4; G2 += [A(.35, t)] * 4; I += [(f, f + 1, f + 3), (f, f + 3, f + 2)]
    n = len(V); return dt(dict(v=A(*V).reshape(-1, 3), n=A(*N_).reshape(-1, 3), i=np.array(I, int), c=np.array(C2, F), e=A(*E2).reshape(-1, 3), g=A(*G2).reshape(-1, 2), o=np.zeros(n, F)), LA_)
c.dat("ho.lieu", la_lieu)
def chua():
    go = lambda P, N, *a_: tron(V3(.46, .14, .13), V3(.80, .30, .22), np.clip(.3 + .4 * N[:, 2] + (fbm(P * A(2, 2, .7), 1.2) - .3), 0, 1)); go2 = lambda P, N, *a_: tron(V3(.30, .11, .12), V3(.52, .20, .17), np.clip(.4 + (fbm(P, 1.4) - .3), 0, 1)); da = da_(t=.7); vg = lambda P, N, *a_: tron(V3(*VG2), V3(*VANG), np.clip(.5 + .5 * N[:, 2], 0, 1)); q9 = lambda s: rot(0, 0, s * pi / 2); W = lambda s, p: tuple(q9(s) @ A(*p))
    M = [tienv([(0, -.5), (3.0, -.5), (3.0, .10), (2.75, .32), (2.3, .42), (1.9, .55), (1.5, .60), (1.36, .85), (1.28, 3.4), (1.36, 4.6), (1.6, 5.0), (0, 5.0)], da, k=36, lop=DA_, tso=.6, goc=.3)]
    M.append(luoi([ongcong([(cos(a) * 1.1, sin(a) * 1.1, 2.3), (cos(a) * 2.3, sin(a) * 2.3, 2.9), (cos(a) * 3.3, sin(a) * 3.3, 5.1)], [.17, .23, .20], mau=go, lop=GO_, bong=.5, k=.05) for a in np.arange(8) * tau / 8 + pi / 8], .11, 2600)); M += [luoi([vanh((0, 0, 2.35), 1.30, .16, k=.02, **kv)], .09, 700)]
    M += [hopv((0, 0, 5.35), (4.2, 4.2, .25), go2, .05), hopv((0, 0, 5.68), (4.42, 4.42, .09), vg, .03, MEN, .3)] + [hopv(W(s, (x, -4.32, 5.02)), (.13, .30, .12), go, .02, R=(0, 0, s * pi / 2)) for s in range(4) for x in np.linspace(-3.7, 3.7, 9)]
    M += [hopv((0, y, 5.785), (4.3, .29, .02), (.60, .34, .24), .01) for y in np.linspace(-4.0, 4.0, 14)]
    for s in range(4):
        for i in range(7):
            if not s and 1 < i < 5: continue
            p = W(s, ((i - 3) * 1.35, -4.1, 6.3)); M.append(hopv(p, (.10, .10, .55), go, .025)); M.append(luoi([bau((p[0], p[1], 6.98), (.14, .14, .17), k=.01, **kv)], .06, 90))
        if s:
            for h in (6.12, 6.72): M.append(hopv(W(s, (0, -4.1, h)), (4.1, .065, .065), go, .015, R=(0, 0, s * pi / 2)))
            for i in range(6):
                for j in (-1, 0, 1): M.append(hopv(W(s, ((i - 2.5) * 1.35 + j * .30, -4.1, 6.42)), (.035, .03, .28), go, .006, R=(0, 0, s * pi / 2)))
    M.append(hopv((0, 0, 7.25), (2.46, 2.46, 1.56), go2, .03))
    for s in range(4):
        R = (0, 0, s * pi / 2)
        for x in (-1.55, 0, 1.55):
            M += [hopv(W(s, (x, -2.48, 7.15)), (.62, .05, 1.06), lambda P, N: tron(V3(1, .92, .66), V3(1, .72, .40), np.clip(np.abs(P[:, 2] - 7.0) * .8, 0, 1)), .01, GIAY, .5, R=R, e=(1, .60, .25))] + [hopv(W(s, (x + q, -2.56, 7.15)), (.030, .035, 1.06), go2, .006, R=R) for q in (-.42, -.21, 0, .21, .42)] + [hopv(W(s, (x, -2.565, h)), (.62, .035, .030), go2, .006, R=R) for h in (6.45, 6.90, 7.35, 7.80)] + [hopv(W(s, (x, -2.56, h)), (.72, .08, .09), go, .015, R=R) for h in (6.05, 8.25)] + [hopv(W(s, (x + q, -2.56, 7.15)), (.075, .08, 1.12), go, .015, R=R) for q in (-.68, .68)]
        p = W(s, (3.05, -3.05, 0)); M.append(tienv([(0, 5.7), (.30, 5.7), (.32, 5.82), (.22, 5.92), (.20, 8.7), (.28, 8.8), (.28, 9.0), (0, 9.0)], go, (p[0], p[1], 0), 16, bong=.6)); M.append(luoi([vanh((p[0], p[1], 6.15), .205, .04, k=.01, **kv), vanh((p[0], p[1], 8.45), .205, .04, k=.01, **kv)], .045, 300)); M += [hopv(W(s, (0, -3.05, 8.75)), (3.3, .12, .20), go, .03, R=R)] + [hopv(W(s, (x, -3.05, 8.48)), (.5, .05, .10), vg, .02, MEN, .3, R=R) for x in (-1.5, 0, 1.5)]
    ng = lambda P, N, u, w, n: tron(tron(V3(.40, .14, .12), V3(.82, .38, .25), np.clip(.5 + .5 * np.cos((w * 2 - 1) * n * pi) + (fbm(P, 1.3) - .5) * .6, 0, 1)), V3(.30, .10, .10), ss(.25, .0, (u * 9) % 1) * .6)
    def mai(R0, H, nhon, z0, n):
        L = []
        for s in range(4):
            Rm = q9(s)
            def f(u, w, d=0.): x = w * 2 - 1; v = u; q = R0 * (.06 + .94 * v); return np.stack([x * q, -q, z0 + H * (1 - v) ** 1.55 + nhon * np.abs(x) ** 4 * v * v + d], 1)
            L.append(doi((lambda m: nguoc(m) if m["n"][:, 2].mean() < 0 else m)(tam_(lambda u, w: f(u, w) + np.stack([0 * u, 0 * u, R0 * .012 * np.cos((w * 2 - 1) * n * pi) + R0 * .010 * ((u * 9) % 1)], 1), 27, n * 6, lambda P, N, u, w: ng(P, N, u, w, n), DAT_, .5, 0, .5, .8)), (0, 0, 0), Rm)); L.append(doi((lambda m: nguoc(m) if m["n"][:, 2].mean() > 0 else m)(tam_(lambda u, w: f(u, w, -.20 * R0 / 5.6), 8, 16, go2, GO_, .1, 0, .3, .5)), (0, 0, 0), Rm))
            L.append(doi(ra_ngoai(tam_(lambda u, w: f(np.ones_like(u), w) + np.stack([0 * u, -.03 + 0 * u, .06 - (.30 * R0 / 5.6) * u], 1), 2, 60, vg, MEN, .3, 0, .9, .7, (.16, .09, .02))), (0, 0, 0), Rm)); D = [tuple(f(np.array([v]), np.array([1.]))[0] + A(.02 * v, -.02 * v, .12 * R0 / 5.6 + (.30 if v == 1 else 0) * R0 / 5.6)) for v in np.linspace(0, 1, 8)]; e = A(*D[-1]); D.append(tuple(e + A(.10, -.10, .35) * R0 / 5.6)); G = [ongcong(D, [R0 * .028] * 8 + [R0 * .010], k=.01, mau=vg, lop=MEN, tso=.3, bong=1, sang=(.12, .07, .02))]; L.append(doi(luoi(G, R0 * .016, 700), (0, 0, 0), Rm))
        return L
    M += mai(5.6, 3.3, 1.7, 8.7, 26); M += [hopv((0, 0, 11.65), (.78, .78, .62), (1, .84, .54), .02, GIAY, .5, e=(.75, .44, .17))] + [hopv((sx * .80, sy * .80, 11.65), (.10, .10, .66), go, .02) for sx in (1, -1) for sy in (1, -1)] + [hopv(W(s, (x, -.81, 11.65)), (.03, .03, .6), go2, .005, R=(0, 0, s * pi / 2)) for s in range(4) for x in (-.4, 0, .4)]; M += mai(2.2, 1.7, .8, 12.1, 14)
    M.append(luoi([bau((0, 0, 14.3), (.46, .46, .46), mau=(1, .94, .74), sang=(.80, .62, .30), k=.01)], .10, 420)); M.append(luoi(soi([ongcong([(.25, 0, 13.65), (1.15, 0, 13.85), (1.35, 0, 14.6), (.78, 0, 15.15)], [.10, .13, .09, .02], k=.02, **kvs), ongcong([(1.18, 0, 14.0), (1.62, 0, 14.1), (1.75, 0, 14.5)], [.07, .06, .01], k=.03, **kvs)]) + [bau((0, 0, 13.72), (.34, .30, .18), k=.05, **kvs)], .055, 1100))
    for s in range(4): a = s * pi / 2 + pi / 4; M.append(doi(den_long(r=.44, h=.50, k=28, v=12, e=(1., .42, .13)), (cos(a) * 7.7, sin(a) * 7.7, 9.35)))
    for i in range(15): M.append(hopv((0, -4.62 - i * .56, 5.45 - i * .38), (1.72, .33, .13), da, .035, DA_, .5))
    for s in (1, -1):
        M.append(doi(hopv((0, 0, 0), (.17, 5.15, .34), da, .05, DA_, .5), (s * 1.86, -8.55, 2.78), (.5963, 0, 0))); M.append(doi(tienv([(0, -5.1), (.115, -5.1), (.115, 5.1), (0, 5.1)], go, (0, 0, 0), 12), (s * 1.86, -8.55, 3.95), (.5963 + pi / 2, 0, 0)))
        for i in range(8): y = -4.65 - i * 1.12; z = 5.95 - i * 1.12 * .6786; M += [hopv((s * 1.86, y, z - .15), (.10, .10, .72), go, .025), luoi([bau((s * 1.86, y, z + .68), (.14, .14, .16), k=.01, **kv)], .07, 70)]
        M.append(tienv([(0, -.6), (.42, -.6), (.36, 0), (.40, .5), (.46, .62), (.20, .82), (.24, 1.0), (0, 1.12)], da, (s * 1.86, -13.6, 0), 16, DA_, .5, goc=.4))
    return khuat(gop(M), 2.2, .55)
c.dat("ho.chua", chua)
# ==================== Thunder Toad
KM_ = V3(1, .86, .62)
def da_coc(P, N): v = fbm(P, 1.5, 3); q = tron(V3(.40, .09, .20), V3(.80, .24, .28), np.clip(v * 1.9 - .45, 0, 1)); d, i = o_vo(P + .12 * fbm(P, 3.)[:, None], 1.35, 8); q = tron(q, V3(.28, .06, .17), ss(.10, .16, d) * (i > .55) * .75); return tron(KM_ * (.88 + .16 * fbm(P, 3., 2))[:, None], q, ss(-.42, .0, N[:, 2] + .25 * (v - .5)))
td = dict(mau=da_coc, lop=THIT, bong=.92, vien=.8); bg = dict(mau=lambda P, N: tron(KM_ * .84, KM_, np.clip(.5 + .5 * N[:, 2], 0, 1)), lop=THIT, bong=.9)
def coc_than():
    r = np.random.default_rng(4); L = [bau((0, .28, .72), (1.62, 1.75, 1.12), R=(-.18, 0, 0), k=.05, **td), bau((0, -.72, 1.02), (1.30, 1.0, .82), k=.18, **td), bau((1.02, .75, .70), (.62, .85, .62), k=.25, **td), bau((-1.02, .75, .70), (.62, .85, .62), k=.25, **td)]; W, S = [], []
    for i in range(58):
        a = r.random() * tau; h = .12 + .86 * r.random(); k = sqrt(1 - h * h); x, y = cos(a) * k * 1.60, sin(a) * k * 1.72 + .28; z = h * 1.10 + .75 - .18 * (y - .28)
        if y < -.85: continue
        q = .075 + .15 * r.random() ** 1.6; W.append(bau((x, y, z), (q, q, q * .85), k=.07, mem=.02, **{**td, "mau": lambda P, N: tron(V3(.60, .14, .24), V3(1, .52, .44), ss(.2, 1., N[:, 2]))}))
        if i % 4 == 0: S.append(bau((x * 1.02, y * 1.02, z + q * .55), (q * .45, q * .45, q * .40), mau=(.86, .94, 1), sang=(.16, .30, .50), bong=1, k=.004))
    return khuat(gop([dung(L + W, .062, 9500, lan=1, lmin=.03, toida=16000), luoi(S, .030, 900)]), .8, .5)
c.dat("coc.0", coc_than)
def coc_dau():
    moi = {**td, "mau": lambda P, N: tron(V3(.98, .60, .42), V3(1, .84, .62), np.clip(.5 + .5 * N[:, 2], 0, 1))}; vm = [(sin(a) * 1.41, -.1 - cos(a) * 1.21, .06) for a in np.linspace(-1.75, 1.75, 13)]; L = [bau((0, -.1, .06), (1.42, 1.22, .88), k=.02, **td), ongcong(vm, .10, k=.05, mem=.015, **moi), hop((0, 0, -.62), (2, 2, .60), .02, tru=True, k=.02), bau((0, -.1, .0), (1.26, 1.05, .16), tru=True, k=.02)] + soi([bau((.80, -.10, .76), (.48, .46, .52), k=.14, **td), bau((.86, -.34, .86), (.395, .30, .395), k=.02, tru=True), bau((.22, -1.27, .50), (.055, .05, .045), k=.03, tru=True), bau((.95, .25, .40), (.24, .30, .20), k=.08, **td)])
    M = [dung(L, .046, 8000, lan=1, lmin=.02, toida=14000), mat_phu(lambda u, w: np.stack([np.cos(w * tau) * 1.32 * u, -.1 + np.sin(w * tau) * 1.12 * u, .085 + .10 * (1 - u * u)], 1), 8, 40, lambda P, N, u, w: tron(V3(.86, .24, .30), V3(.50, .08, .15), u), THIT, .5, (0, 0, 3), .8, .5, (.08, .01, .015))]
    zz = lambda x, y: .06 + .88 * sqrt(max(0, 1 - ((y + .1) / 1.22) ** 2 - (x / 1.42) ** 2)) + .012; D = [[(.10, -.50), (-.10, -.74)], [(-.13, -.72), (.13, -.80)], [(.11, -.78), (-.09, -1.02)]]; M.append(luoi([ongcong([(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, zz(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)) for t in (0, .5, 1)], .046, mau=(.86, .95, 1), sang=(.26, .42, .66), bong=.9, k=.01) for p, q in D], .026, 700)); return khuat(gop(M), .8, .5)
c.dat("coc.1", coc_dau); c.dat("coc.2", lambda: mat9((0, 0, 0), .395, .395, .40, (.98, .66, .12), 2, xoay=.18, lat=1, n=34)); c.dat("coc.4", lambda: mat9((0, 0, 0), .395, .395, .40, (.98, .66, .12), 2, xoay=-.18, lat=1, n=34))
def mi_coc(): return luoi([bau((0, 0, 0), (.45, .45, .45), k=.02, **td), hop((0, 0, -.5), (1, 1, .5), .01, tru=True, k=.02)], .036, 900)
c.dat("coc.3", mi_coc); c.dat("coc.5", mi_coc)
def coc_ham():
    m = lambda P, N: tron(tron(KM_ * .92, KM_, np.clip(.5 + .5 * N[:, 2], 0, 1)), V3(.90, .46, .40), ss(-.14, .02, P[:, 2]) * .75); L = [bau((0, -.45, 0), (1.37, 1.19, .52), k=.02, **{**td, "mau": m}), hop((0, -.45, .52), (2, 2, .50), .02, tru=True, k=.03), bau((0, -.45, .02), (1.22, 1.03, .16), k=.02, tru=True)]; return khuat(gop([luoi(L, .050, 3000), mat_phu(lambda u, w: np.stack([np.cos(w * tau) * 1.27 * u, -.45 + np.sin(w * tau) * 1.08 * u, -.03 - .09 * (1 - u * u)], 1), 8, 40, lambda P, N, u, w: tron(V3(.94, .30, .36), V3(.58, .10, .18), u), THIT, .5, (0, 0, -3), .8, .5, (.08, .01, .015)), luoi([bau((0, -.55, .0), (.62, .74, .13), k=.02, mau=lambda P, N: tron(V3(.92, .30, .38), V3(1, .60, .60), np.clip(.2 + .8 * N[:, 2], 0, 1)), sang=(.05, .01, .01), lop=THIT, bong=1)], .048, 420)]), .6, .5)
c.dat("coc.6", coc_ham); c.dat("coc.7", lambda: luoi([bau((0, 0, 0), (1, .98, 1), k=.02, mau=lambda P, N: tron(V3(1, .60, .38), V3(1, .92, .70), np.clip(-N[:, 1] * .6 + .3 + (fbm(P, 2.) - .5) * .6, 0, 1)), sang=(.05, .03, .01), lop=THIT, bong=1, vien=.9)], .095, 1300))
def chuoi_tien():
    CP = [(sin(a) * 1.42, -.62 - cos(a) * 1.05, .98 - .34 * cos(a * .8)) for a in np.linspace(-1.9, 1.9, 15)]; M = [luoi([ongcong(CP, .048, k=.01, mau=(.86, .14, .14), lop=VAI_, bong=.4)], .040, 1100)]
    for i in range(1, 14):
        x, y, z = CP[i]; a = math.atan2(x, -(y + .62)); r = .31 if i == 7 else .20; b = luoi([vanh((0, 0, 0), r * .80, r * .26, k=.004, **kvs), hop((0, 0, 0), (r * .78, r * .78, .030), .01, k=.02, **{**kvs, "mau": VG2}), hop((0, 0, 0), (r * .30, r * .30, .2), .008, tru=True, k=.01), vanh((0, 0, 0), r * .42, r * .09, k=.004, **kvs)], r * .085, 620); M.append(doi(b, (x + sin(a) * .07, y - cos(a) * .07, z - r), (pi / 2, 0, a)))
    M.append(luoi([bau((0, CP[7][1] - .10, .06), (.05, .05, .07), mau=SON, lop=VAI_, k=.01)] + [ongcong([(x * .3, CP[7][1] - .10, .02), (x, CP[7][1] - .12, -.30)], .022, mau=SON, lop=VAI_, k=.01) for x in (-.06, 0, .06)], .022, 300)); return khuat(gop(M), .3, .5)
c.dat("coc.8", chuoi_tien)
def ch_truoc(s):
    X = lambda x, y, z: (x, y, z); L = [ongcong([(0, 0, .1), (.42, -.05, -.05), (.41, -.12, -.46)], [.34, .27, .20], k=.05, **td)]; N_ = [ongcong([(.40, -.12, -.44), (.40 + sin(a) * .30, -.12 - cos(a) * .32, -.43), (.40 + sin(a) * .52, -.12 - cos(a) * .54, -.54)], [.12, .075, .10], k=.05, mem=.03, **bg) for a in (-.75, -.25, .25, .75)]; m = khuat(luoi(L + N_, .032, 1900), .4, .5); return m if s > 0 else doi(m, s=(-1, 1, 1))
def ch_sau(s):
    L = [bau((.26, -.1, .04), (.60, .92, .56), R=(.2, 0, .35), k=.05, **td), ongcong([(.5, .55, -.1), (.74, .1, -.30), (.70, -.45, -.44)], [.27, .23, .17], k=.10, **td)] + [bau((.5 + .16 * i, .2 - .22 * i, .52 - .12 * i), (.12, .12, .10), k=.06, **{**td, "mau": (.92, .40, .38)}) for i in range(3)]; N_ = [ongcong([(.70, -.42, -.44), (.70 + sin(a) * .36, -.45 - cos(a) * .40, -.44), (.70 + sin(a) * .62, -.45 - cos(a) * .68, -.54)], [.13, .085, .115], k=.05, mem=.03, **bg) for a in (-.6, 0, .6)]; N_.append(hop((.70, -.72, -.55), (.24, .22, .022), .02, k=.08, **bg)); m = khuat(luoi(L + N_, .044, 2600), .5, .5); return m if s > 0 else doi(m, s=(-1, 1, 1))
c.dat("coc.9", lambda: ch_truoc(1)); c.dat("coc.10", lambda: ch_truoc(-1)); c.dat("coc.11", lambda: ch_sau(1)); c.dat("coc.12", lambda: ch_sau(-1)); luoi_ = dict(mau=lambda P, N: tron(V3(.90, .24, .34), V3(1, .60, .60), np.clip(N[:, 2], 0, 1)), sang=(.12, .02, .03), lop=THIT, bong=1)
c.dat("coc.13", lambda: mat_phu(lambda u, w: np.stack([np.cos(w * tau) * (.24 - .07 * u), -u, np.sin(w * tau) * (.24 - .07 * u) * (.8 + .2 * u)], 1), 8, 18, lambda P, N, u, w: luoi_["mau"](P, N), THIT, .5, (0, -.5, 0), 1, .7, (.12, .02, .03))); c.dat("coc.14", lambda: luoi([bau((0, 0, 0), (.48, .52, .34), k=.02, **luoi_), bau((0, -.45, .1), (.16, .2, .3), tru=True, k=.12)], .046, 700))
# ==================== Goldscale
L0, L1 = -1.75, 1.55; be = lambda u: .10 + .74 * np.sin(pi * np.minimum(1, np.maximum(0, u * .86 + .07))) ** .72 * (1 - .32 * u)
def ca():
    khoang = lambda P: ss(.53, .57, fbm(P * A(1, .85, 1), 1.05, 5) + .10 * (P[:, 1] < -1.1)); do_, tr_, kim_ = V3(.93, .22, .13), V3(1, .96, .90), V3(1, .74, .28)
    def than_(P, N, *a_):
        q = tron(tr_, tron(V3(.80, .14, .10), V3(1, .40, .20), np.clip(fbm(P, 2.) * 1.6 - .3, 0, 1)), np.maximum(khoang(P) * ss(-.55, -.05, N[:, 2]), ss(-1.20, -1.32, P[:, 1]) * ss(-.25, .1, P[:, 2] + .1))); return tron(q, kim_, ss(-.1, .5, N[:, 2]) * ss(-.9, -.6, P[:, 1]) * .28)
    vl = lambda P, N, *a_: than_(P, N) * (.94 + .10 * fbm(P, 5.))[:, None]
    def f(u, w): a = w * tau; r = be(u) * np.where(u < .012, .5, 1.); return np.stack([np.sin(a) * r * .92, L0 + (L1 - L0) * u, -np.cos(a) * r * (1.08 + .10 * np.sin(pi * u))], 1)
    M = [mat_phu(lambda u, w: f(.17 + .83 * u, w), 68, 56, vl, VAY, .10, (0, 0, 0), 1, .8)]; d = dict(mau=than_, lop=THIT, bong=1, vien=.8); D_ = [ong([(0, L0 + (L1 - L0) * u, .03 * u) for u in (.03, .10, .18, .27)], [float(be(u)) * 1.0 for u in (.03, .10, .18, .27)], dep=None if False else ((1, 0, 0), 1.0), k=.03, **d)] if False else [bau((0, L0 + .73, .0), (.665, .74, .815), k=.02, **d), bau((0, L0 + .45, .0), (.60, .50, .66), k=.10, **d), bau((0, L0 + .20, -.02), (.36, .30, .36), k=.14, **d), bau((0, L0 - .02, -.04), (.205, .14, .155), k=.05, **{**d, "mau": tr_}), bau((0, L0 - .15, -.05), (.10, .06, .05), k=.03, tru=True)]
    D_ += soi([bau((.50, L0 + .80, .0), (.16, .30, .46), k=.05, **{**d, "mau": lambda P, N: tron(than_(P, N), V3(.86, .20, .12), ss(L0 + .92, L0 + 1.04, P[:, 1]))}), bau((.52, L0 + .50, .20), (.13, .16, .16), k=.04, **d), bau((.10, L0 - .06, .10), (.022, .03, .022), k=.01, tru=True)]); M.append(dung(D_, .030, 5200, lan=1, lmin=.014, toida=9000))
    for s in (1, -1):
        e = mat9((0, 0, 0), .165, .165, .095, (1, .74, .22), 3, n=20); e = doi(e, (s * .565, L0 + .47, .215), (0, 0, s * 1.22)); M.append(e)
        M.append(luoi([ongcong([(s * .22, L0 + .06, -.10), (s * .42, L0 - .30, -.18), (s * .72, L0 - .38, -.02), (s * .98, L0 - .14, .14)], [.055, .045, .028, .006], k=.01, **kvs), ongcong([(s * .24, L0 + .16, -.20), (s * .36, L0 + .0, -.36), (s * .46, L0 - .10, -.50)], [.035, .022, .004], k=.01, **kvs)], .020, 700))
    tia = lambda P, N, u, w, n=22: tron(tron(tr_, V3(.96, .34, .20), np.clip(1.15 * u - .10 + .25 * np.sin(w * 9 + u * 3), 0, 1)), V3(1, .84, .60), ss(.35, .05, np.abs(np.sin(w * pi * n))) * .5); vay = lambda g, nu=22, nw=40, n=22: M.append(tam_(g, nu, nw, lambda P, N, u, w: tia(P, N, u, w, n), LA_, .5, .012, .8, 1, (.03, .012, .006)))
    vay(lambda u, w: np.stack([.03 * np.sin(w * 9) * u + .0, -.68 + 1.62 * w + u * .42, .70 - .22 * w * w + u * (.72 * np.sin(pi * (w * .72 + .26)) ** .8 + .035 * np.abs(np.sin(w * pi * 7)))], 1), 20, 56, 14)
    for s in (1, -1):
        vay(lambda u, w: np.stack([s * (.54 + u * 1.15 * (1 - .18 * np.abs(w - .4))), -.72 + (w - .5) * (.28 + .85 * u) + u * .48 + .02 * np.sin(w * pi * 14) * u, -.30 - .30 * u * u + .05 * np.sin(w * 16) * u], 1)); vay(lambda u, w: np.stack([s * (.32 + u * .56), .55 + (w - .5) * (.2 + .46 * u) + u * .38, -.42 - .38 * u + .02 * np.sin(w * 14) * u], 1), 14, 26, 12)
    vay(lambda u, w: (lambda a, x: np.stack([.06 * np.sin(w * 12) * u, L1 - .10 + x * (1.08 - .46 * np.cos(a * 1.4)) + .025 * np.sin(w * pi * 22) * u, a * (.14 + 1.04 * u ** .8)], 1))((w - .5) * 2, 1.60 * u), 30, 70, 26); return khuat(gop(M), .5, .45)
c.dat("ly.0", ca)
def sung(s): return luoi([ongcong([(s * .16, 0, 0), (s * .30, .20, .40), (s * .55, .62, .62), (s * .62, 1.02, .97)], [.085, .070, .050, .008], k=.02, **{**kv, "sang": (.24, .14, .02)}), ongcong([(s * .42, .42, .52), (s * .60, .38, .66), (s * .74, .34, .82)], [.055, .040, .006], k=.03, **{**kv, "sang": (.24, .14, .02)})], .026, 700)
c.dat("ly.1", lambda: sung(1)); c.dat("ly.2", lambda: sung(-1))
# ==================== Teu
DAG = lambda P, N, *a_: tron(V3(.90, .56, .40), V3(1, .82, .64), np.clip(.55 + .45 * N[:, 2] + (fbm(P * A(1, 1, .4), 5.) - .5) * .35, 0, 1)); go_ = dict(mau=DAG, lop=MEN, tso=.2, bong=.75, vien=.8); do_ = dict(mau=lambda P, N, *a_: tron(V3(.62, .08, .08), V3(1, .26, .18), np.clip(.45 + .5 * N[:, 2], 0, 1)), lop=MEN, tso=.2, bong=.9, vien=.8); xa_ = dict(mau=lambda P, N, *a_: tron(V3(.06, .30, .28), V3(.20, .66, .54), np.clip(.45 + .5 * N[:, 2], 0, 1)), lop=MEN, tso=.2, bong=.9, vien=.8); toc_ = dict(mau=lambda P, N, *a_: tron(V3(.05, .04, .06), V3(.24, .20, .26), ss(.2, 1., N[:, 2])), lop=MEN, tso=.2, bong=1, vien=.9)
def trong_():
    M = [tienv([(0, -.12), (.70, -.12), (.72, -.08), (.80, .04), (.865, .24), (.80, .44), (.72, .56), (.70, .60), (.655, .60), (.65, .585)], lambda P, N: tron(do_["mau"](P, N), V3(*VANG), ss(.055, .045, np.abs(P[:, 2] - .24) - .0) * ss(.45, .55, np.abs(np.sin(np.arctan2(P[:, 1], P[:, 0]) * 9))) * .0), k=56, lop=MEN, tso=.2, nap=False, bong=1), mat_phu(lambda u, w: np.stack([np.cos(w * tau) * .66 * u, np.sin(w * tau) * .66 * u, .588 + .012 * (1 - u)], 1), 14, 44, lambda P, N, u, w: tron(tron(V3(1, .90, .70), V3(.86, .66, .42), ss(.70, 1., u) + .3 * (fbm(P, 4.) - .5)), V3(.72, .18, .12), np.maximum(ss(.05, .03, np.abs(u - .62)), ss(.03, .015, np.abs(u - .30 - .06 * np.cos(w * tau * 8)))) * .8), THIT, .5, (0, 0, -3), .4, .5)]
    M.append(luoi([vanh((0, 0, z), r, .034, k=.004, **kvs) for r, z in ((.795, .02), (.795, .465))], .030, 1500)); M.append(luoi([bau((cos(a) * .85, sin(a) * .85, z), (.044,) * 3, k=.002, **kvs) for z in (.13, .35) for a in np.arange(20) * tau / 20], .026, 1300))
    for i in range(9):
        a0 = i * tau / 9; f = lambda u, w, a0=a0: (lambda q, r: np.stack([np.cos(a0 + q) * r, np.sin(a0 + q) * r, -.03 + .09 * np.sin(pi * u) + .03 * np.cos(w * tau) + .05 * u * u], 1))((w - .5) * .70 * np.sin(pi * (.22 + .70 * u)) ** .6, .70 + .74 * u); M.append(tam_(f, 10, 12, lambda P, N, u, w: tron(tron(V3(.12, .40, .26), V3(.46, .76, .44), u), V3(.74, .90, .58), ss(.14, .03, np.abs(np.abs(w - .5) - .22 * u)) * .5), LA_, .5, .018, .7, .8))
    M.append(luoi([ong([(0, 0, -4), (0, 0, -.1)], .065, mau=(.62, .52, .26), lop=LA_, k=.01)] + [vanh((0, 0, z), .066, .014, mau=(.46, .38, .18), k=.01) for z in (-3.2, -2.4, -1.6, -.8)], .045, 500)); return khuat(gop(M), .4, .5)
c.dat("roi.0", trong_)
def roi_than():
    M = [luoi(soi([ongcong([(.18, 0, .56), (.25, -.02, .30), (.245, -.02, .07)], [.185, .165, .150], k=.03, **do_)]), .028, 1500, gai=lambda P: .006 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9)), luoi(soi([bau((.24, -.10, .055), (.125, .22, .085), k=.02, **go_)] + [bau((.165 + .050 * i, -.300 + abs(i - 1) * .02, .045), (.030, .040, .036), k=.010, **go_) for i in range(4)]), .021, 900)]
    bung = {**go_, "mau": lambda P, N: tron(DAG(P, N), V3(.86, .42, .34), np.exp(-(np.hypot(P[:, 0], P[:, 2] - .72) / .05) ** 2) * .8)}; M.append(luoi([bau((0, -.02, .74), (.52, .50, .34), k=.02, **bung), bau((0, 0, 1.0), (.36, .30, .20), k=.10, **bung), ong([(0, 0, 1.05), (0, 0, 1.22)], .13, k=.05, **bung), bau((0, -.53, .72), (.032, .03, .036), k=.015, tru=True)] + soi([bau((.17, -.24, .96), (.17, .14, .12), k=.05, **bung)]), .030, 3000))
    def ao(u, w): a = .50 + w * (tau - 1.0); z = .46 + .72 * u; r = np.where(u < .42, .575 - .02 * u, .575 - .24 * (np.maximum(0, u - .42) / .58) ** 1.2) + .010 * np.sin(a * 12) * (1 - u); return np.stack([np.sin(a) * r, -np.cos(a) * r, z - .05 * (u < .05)], 1)
    M.append(tam_(ao, 26, 70, lambda P, N, u, w: tron(xa_["mau"](P, N), V3(*VANG), np.maximum(ss(.045, .035, np.minimum(w, 1 - w)), np.maximum(ss(.10, .085, u), ss(.05, .03, np.abs(np.hypot((w * 9 % 1 - .5) * .62, (u - .48) * .78) - .12))))), MEN, .2, .022, .9, .8)); M.append(luoi([vanh((0, -.01, .52), .50, .055, k=.01, **{**do_, "mau": VANG, "lop": VAI_}), bau((0, -.54, .52), (.075, .05, .065), k=.02, **{**do_, "mau": VANG, "lop": VAI_})], .030, 1100))
    kh = lambda u, w: np.stack([(w - .5) * (.28 + .14 * u), -.52 - .06 * np.sin(pi * u) + .012 * np.sin(w * 16) * u, .50 - .44 * u], 1); M.append(tam_(kh, 14, 14, lambda P, N, u, w: tron(do_["mau"](P, N), V3(*VANG), np.maximum(ss(.90, .93, u), ss(.42, .45, np.abs(w - .5)))), VAI_, .5, .016, .5, .6)); return khuat(gop(M), .4, .5)
c.dat("roi.1", roi_than)
def roi_dau():
    m = lambda P, N: tron(tron(DAG(P, N), V3(1, .46, .40), np.exp(-(((np.abs(P[:, 0]) - .34) / .13) ** 2 + ((P[:, 2] - .36) / .11) ** 2)) * (P[:, 1] < 0) * .75), V3(.05, .04, .06), ss(.0, .02, P[:, 2] - .86 - .05 * np.cos(P[:, 0] * 9) + .75 * np.minimum(0, -P[:, 1] - .25) * 0) * ss(-.30, -.26, P[:, 1])); d = {**go_, "mau": m}
    L = [bau((0, -.02, .50), (.60, .56, .58), k=.02, **d), bau((0, -.575, .47), (.095, .10, .080), k=.035, **d), bau((0, -.50, .17), (.20, .10, .08), k=.08, **d)] + soi([bau((.60, 0, .48), (.075, .115, .145), k=.02, **d), bau((.625, -.03, .48), (.035, .06, .08), k=.02, tru=True), bau((.26, -.42, .32), (.15, .12, .11), k=.09, **d), bau((.24, -.52, .58), (.135, .075, .135), k=.03, tru=True), bau((.045, -.625, .435), (.018, .02, .014), k=.01, tru=True)]) + [ongcong([(sin(a) * .47, -.02 - cos(a) * .565, .30 + .13 * (a / .70) ** 2 - .10) for a in np.linspace(-.62, .62, 7)], [.012, .05, .070, .078, .070, .05, .012], tru=True, k=.02)]
    M = [dung(L, .026, 8000, lan=1, lmin=.012, toida=13000)]; M.append(mat_phu(lambda u, w: (lambda a: np.stack([np.sin(a) * .47, -.02 - np.cos(a) * .525, .215 + .13 * (a / .70) ** 2 + (u - .5) * .13 * np.cos(a * 2.2)], 1))((w - .5) * 1.24), 4, 20, lambda P, N, u, w: tron(V3(1, .98, .92), V3(.80, .10, .10), ss(.48, .44, u)), MEN, .2, (0, 0, .4), 1, .5))
    M.append(luoi(soi([bau((.50, .08, .99), (.185, .165, .190), k=.01, **toc_), ongcong([(.12, -.545, .745), (.24, -.555, .800), (.37, -.465, .745)], [.012, .034, .008], k=.004, **toc_)]) + [bau((0, .02, 1.05), (.22, .22, .19), k=.01, **toc_)], .024, 1900)); M.append(luoi(soi([vanh((.405, .05, .885), .105, .042, R=(0, .8, 0), k=.01, **do_)]) + [bau((0, -.535, .82), (.045, .03, .05), k=.004, **{**do_, "sang": (.12, .01, .01)}), vanh((0, .02, .93), .20, .035, k=.01, **do_)], .022, 1000)); return khuat(gop(M), .4, .5)
c.dat("roi.2", roi_dau); c.dat("roi.3", lambda: mat9((0, .035, 0), .125, .135, .10, (.38, .20, .10), 0, lat=1, n=20)); c.dat("roi.4", lambda: mat9((0, .035, 0), .125, .135, .10, (.38, .20, .10), 0, lat=1, n=20))
def tay_t(): return khuat(gop([luoi([bau((0, 0, 0), (.165, .155, .160), k=.03, **xa_), ong([(0, 0, 0), (0, 0, -.40)], [.140, .125], k=.03, **xa_)], .021, 800), luoi([vanh((0, 0, -.385), .118, .034, k=.004, **{**do_, "mau": VANG}), vanh((0, 0, -.06), .155, .014, k=.004, **kv)], .018, 600)]), .2, .5)
def tay_d(): return khuat(luoi([ong([(0, 0, .02), (0, -.02, -.34)], [.088, .078], k=.02, **go_), bau((0, -.02, -.42), (.100, .095, .115), k=.03, **go_), ongcong([(.06, -.05, -.38), (.12, -.10, -.42), (.09, -.13, -.47)], .032, k=.015, **go_)] + [bau((-.060 + .040 * i, -.095, -.475), (.024, .042, .050), k=.010, **go_) for i in range(4)], .0165, 1300), .2, .5)
for k in (5, 7): c.dat(f"roi.{k}", tay_t)
for k in (6, 8): c.dat(f"roi.{k}", tay_d)
c.dat("roi.9", lambda: gop([doi(tienv([(0, -.55), (.048, -.55), (.052, 0), (.050, 1.5), (0, 1.5)], lambda P, N: tron(do_["mau"](P, N), V3(*VANG), ss(.30, .22, np.abs(((P[:, 2] * 5 + np.arctan2(P[:, 1], P[:, 0]) / tau) % 1) - .5) * 2)), k=16, lop=MEN, tso=.2, bong=1), (0, 0, 0), (pi / 2, 0, 0)), luoi([bau((0, -1.58, 0), (.135,) * 3, k=.02, **{**kvs, "sang": (.26, .15, .02)}), vanh((0, -1.44, 0), .075, .030, R=(pi / 2, 0, 0), k=.01, **kvs), bau((0, .56, 0), (.07, .06, .07), k=.02, **kvs)], .022, 620)]))
def quat_():
    f = lambda u, w: (lambda a, r: np.stack([np.sin(a) * r, -np.cos(a) * r, .035 * np.abs(((w * 15) % 1) - .5) * 4 * u - .03], 1))((w - .5) * 2.5, .10 + .77 * u)
    def m(P, N, u, w): q = tron(V3(1, .90, .72), do_["mau"](P, N), ss(.40, .43, u)); a = (w - .5) * 2.5; k = np.hypot((a * 3.2 % 1 - .5) * .9, (u - .60) * 2.6); q = tron(q, V3(*VANG), np.maximum(np.maximum(ss(.90, .92, u), ss(.03, .02, np.abs(u - .43))), ss(.06, .04, np.abs(k - .22 - .05 * np.cos(np.arctan2((u - .6) * 2.6, (a * 3.2 % 1 - .5) * .9) * 5))))); return tron(q, V3(.46, .26, .16), ss(.10, .04, np.abs(((w * 15) % 1) - .5) * (.3 + u)) * (u < .42))
    return gop([tam_(f, 34, 120, m, VAI_, .5, .010, .5, .6, (.03, .015, .003)), luoi([bau((0, -.03, -.01), (.04, .04, .05), k=.01, **kv)], .014, 160)])
c.dat("roi.10", quat_)
def guom():
    f = lambda u, w: (lambda v, r: np.stack([np.sign(np.cos(v)) * np.abs(np.cos(v)) ** .9 * r, -.34 - u * 3.02, np.sign(np.sin(v)) * np.abs(np.sin(v)) ** 1.5 * r * .28 * (1 - .35 * ss(.05, .0, np.abs(np.abs(np.cos(v)) - .28)))], 1))(w * tau, .17 * np.where(u > .86, (1 - u) / .14, 1) ** .9 * (1 + .12 * np.cos(u * 3))); b = mat_phu(f, 50, 32, lambda P, N, u, w: tron(tron(V3(.62, .96, .84), V3(.94, 1, .98), ss(.55, .95, np.abs(np.cos(w * tau)))), V3(.20, .72, .56), ss(.20, .12, np.abs(np.cos(w * tau))) * (u < .84)), KIM, .4, (0, -1.8, 0), 1, 1); x = np.abs(b["v"][:, 0]) / .17; b["e"] = (V3(.08, .30, .20) + (1 - np.clip(x, 0, 1))[:, None] * V3(.14, .22, .16)).astype(F)
    M = [b, luoi([hop((0, -.28, 0), (.40, .075, .10), .05, k=.02, **kvs), ongcong([(.34, -.28, 0), (.50, -.34, 0), (.56, -.52, 0)], [.10, .085, .02], k=.04, **kvs), ongcong([(-.34, -.28, 0), (-.50, -.34, 0), (-.56, -.52, 0)], [.10, .085, .02], k=.04, **kvs), bau((0, -.36, 0), (.17, .15, .11), k=.04, **kvs), bau((0, .60, 0), (.14, .11, .14), k=.02, **kvs)], .026, 1500), doi(tienv([(0, 0), (.080, 0), (.086, .3), (.080, .62), (0, .62)], lambda P, N: tron(V3(.05, .24, .22), V3(.20, .60, .48), ss(.35, .15, np.abs(((P[:, 2] * 9 + np.arctan2(P[:, 1], P[:, 0]) / tau * 2) % 1) - .5) * 2)), k=18, lop=VAI_), (0, .56, 0), (pi / 2, 0, 0)), luoi([bau((0, -.33, .10), (.075, .075, .05), mau=(.3, 1, .75), sang=(.10, .42, .26), bong=1, k=.004), bau((0, -.33, -.10), (.075, .075, .05), mau=(.3, 1, .75), sang=(.10, .42, .26), bong=1, k=.004), bau((0, .70, 0), (.075,) * 3, mau=(.3, 1, .75), sang=(.10, .42, .26), bong=1, k=.004)], .018, 420)]; return khuat(gop(M), .3, .4)
c.dat("roi.11", guom)
# ==================== Swordkeeper
vom = lambda x, y: .80 + 1.42 * np.maximum(0, 1 - ((x / 2.02) ** 2 + (y / 2.18) ** 2)) ** .62; HAT = np.array([(0, 0)] + [(cos(i * tau / 6 + pi / 6) * 1.06, sin(i * tau / 6 + pi / 6) * 1.14) for i in range(6)] + [(cos(i * tau / 12) * 1.78, sin(i * tau / 12) * 1.92) for i in range(12)], F)
da_rua = lambda P, N, *a_: (lambda d: tron(V3(.98, .86, .58), tron(tron(V3(.22, .36, .22), V3(.60, .66, .34), np.clip(fbm(P, 2.4) * 1.6 - .3, 0, 1)), V3(.14, .25, .18), ss(.10, .16, d[0]) * .55), ss(-.55, -.10, N[:, 2])))(o_vo(P, 4.2, 3)); tr2 = dict(mau=da_rua, lop=THIT, bong=.55, vien=.7); nga = dict(mau=lambda P, N: tron(V3(.84, .78, .62), V3(1, .99, .92), np.clip(.5 + .5 * N[:, 2], 0, 1)), sang=(.03, .05, .04), bong=.9, lop=MEN)
def mai_rua():
    def cach(x, y): D = np.stack([np.hypot((x - h[0]) / 1.0, (y - h[1]) / 1.06) for h in HAT], 1); j = D.argmin(1); s = np.sort(D, 1); return j, s[:, 0], s[:, 1] - s[:, 0]
    def f(u, w): a = w * tau; x, y = np.cos(a) * u * 2.03, np.sin(a) * u * 2.19; j, d, e = cach(x, y); return np.stack([x, y, vom(x, y) - .05 + .17 * ss(.0, .16, e) + .045 * np.cos(np.minimum(d * 4.2, 3.1)) + .012 * np.sin(d * 42) * ss(.05, .2, e)], 1)
    def m(P, N, u, w): j, d, e = cach(P[:, 0], P[:, 1]); q = tron(V3(.74, .78, .32), V3(.16, .36, .24), np.clip(d * 1.75 + .16 * np.sin(d * 42) + (fbm(P, 3.) - .5) * .5, 0, 1)); return tron(V3(.10, .42, .28), q, ss(.03, .10, e))
    b = tam_(f, 84, 176, m, MEN, .2, 0, .8, .8); b = nguoc(b) if b["n"][:, 2].mean() < 0 else b; _, _, e = cach(b["v"][:, 0], b["v"][:, 1]); b["e"] = (V3(.05, .34, .20) * ss(.08, .01, e)[:, None]).astype(F); M = [b]
    def ria(u, w): a = w * tau; q = np.abs(((w * 26) % 1) - .5) * 2; k = 1 + (.035 * (1 - q ** 3)) * u; r = 1.84 + .56 * u; return np.stack([np.cos(a) * r * .94 * k, np.sin(a) * r * k, 1.0 - .30 * u + .06 * np.sin(pi * u) * (1 - q ** 4) + .05 * np.cos(a * 2) * u], 1)
    M.append(tam_(ria, 12, 156, lambda P, N, u, w: tron(tron(V3(.30, .46, .24), V3(.86, .84, .40), np.clip(u * 1.1 + (fbm(P, 3.) - .5) * .4, 0, 1)), V3(.14, .28, .18), ss(.88, .98, np.abs(((w * 26) % 1) - .5) * 2)), MEN, .2, .07, .8, .8))
    M.append(doi(tienv([(0, .30), (1.2, .32), (1.75, .46), (2.08, .72), (2.02, .90)], lambda P, N: tron(tron(V3(1, .90, .60), V3(.82, .62, .32), np.clip(fbm(P, 1.6) * 1.4 - .3, 0, 1)), V3(.56, .40, .20), np.maximum(ss(.10, .04, np.abs(np.sin(P[:, 0] * 2.6))), ss(.10, .04, np.abs(np.sin(P[:, 1] * 2.4 + .6)))) * .8), k=64, lop=MEN, tso=.2, goc=.3), (0, 0, 0), None, (.96, 1.04, 1))); return khuat(gop(M), .7, .4)
c.dat("rua.0", mai_rua)
def thap():
    ga = lambda P, N, *a_: (lambda z, x: tron(tron(V3(.70, .56, .42), V3(.98, .88, .70), np.clip(fbm(P, 6.) * 1.6 - .3, 0, 1)), V3(.52, .38, .28), np.maximum(ss(.10, .04, np.abs(z - .5) * 2 - .88 + .0 * x) * 0 + ss(.86, .94, np.abs(z - .5) * 2), ss(.90, .96, np.abs(x - .5) * 2)) * .7))((P[:, 2] * 15) % 1, ((P[:, 0] + P[:, 1]) * 8 + np.floor(P[:, 2] * 15) * .5) % 1); M = []; z = 0.
    M.append(hopv((0, 0, .02), (.60, .50, .05), (.62, .52, .42), .015, DA_, .5))
    for i, (w, d, h, n) in enumerate(((.98, .78, .36, 3), (.76, .60, .32, 3), (.52, .44, .30, 1))):
        M.append(hopv((0, 0, z + h / 2), (w / 2, d / 2, h / 2), ga, .012, DA_, .1))
        def vom_(p, R, a=.062, b=.105): 
            cung = lambda u, k: np.stack([np.where(u < .5, 0, 0) + (k - .5) * 2 * a * np.where(u > .55, np.sqrt(np.maximum(0, 1 - ((u - .55) / .45) ** 2)), 1), 0 * u, -b + 2 * b * u], 1); q = tam_(cung, 12, 8, lambda P, N, u, w: tron(V3(1, .92, .60), V3(1, .60, .24), u), 0, .5, .010, .3, .3, (.60, .36, .10)); D = [(-a - .012, 0, -b), (-a - .012, 0, b * .1), (-a * .72, 0, b * .78), (0, 0, b + .018), (a * .72, 0, b * .78), (a + .012, 0, b * .1), (a + .012, 0, -b)]; return doi(gop([q, luoi([ongcong(D, .016, k=.004, mau=(.94, .82, .62), lop=DA_)], .014, 260)]), p, R)
        for s in (1, -1):
            for j in range(n): M.append(vom_(((j - (n - 1) / 2) * w * .29, s * (d / 2 + .004), z + h * .46), (0, 0, 0)))
            M.append(vom_((s * (w / 2 + .004), 0, z + h * .46), (0, 0, pi / 2)))
        zz = z + h; Rw, Rd = w / 2 * 1.24, d / 2 * 1.26; tl = .60 if i < 2 else .05
        for s in range(4):
            R1, R2 = (Rw, Rd) if s % 2 == 0 else (Rd, Rw); f = lambda u, k: (lambda x, v: np.stack([x * R1 * v, -R2 * v, zz + (.09 if i < 2 else .30) * (1 - u) ** 1.4 + .035 * np.abs(x) ** 4 * u * u + .008 * np.cos(x * R1 * 90)], 1))(k * 2 - 1, tl + (1 - tl) * u); g = tam_(f, 8, 60, lambda P, N, u, k: tron(V3(.44, .16, .12), V3(.86, .42, .28), np.clip(.5 + .5 * np.cos((k * 2 - 1) * R1 * 90) + (fbm(P, 8.) - .5) * .6, 0, 1)), DAT_, .5, .018, .5, .7); M.append(doi(g, (0, 0, 0), (0, 0, s * pi / 2)))
        z = zz + .07
    M.append(luoi([bau((0, 0, z + .26), (.05, .05, .07), k=.02, **kvs), tum((0, 0, z + .28), (0, 0, z + .46), .035, k=.02, **kvs)], .014, 260)); return khuat(gop(M), .25, .55)
c.dat("rua.1", thap)
c.dat("rua.2", lambda: khuat(luoi([ongcong([(0, .5, -.05), (0, -.25, .05), (0, -.72, .36)], [.47, .41, .35], k=.02, **tr2)], .042, 1500, gai=lambda P: .016 * np.sin(P[:, 1] * 24 + 3 * P[:, 2])), .4, .5))
def dau_rua():
    L = [bau((0, -.16, .04), (.50, .62, .44), k=.03, **tr2), bau((0, -.62, -.02), (.37, .36, .28), k=.12, **tr2), bau((0, -.90, -.09), (.17, .12, .13), k=.08, **tr2), ongcong([(-.33, -.62, -.10), (-.20, -.90, -.13), (0, -1.02, -.10), (.20, -.90, -.13), (.33, -.62, -.10)], .020, tru=True, k=.025)] + soi([bau((.30, -.44, .30), (.18, .22, .11), k=.07, **tr2), bau((.37, -.42, .19), (.13, .17, .15), k=.03, tru=True), bau((.10, -1.0, .05), (.030, .03, .026), k=.02, tru=True), bau((.34, -.05, -.10), (.20, .30, .22), k=.10, **tr2)]); M = [dung(L, .024, 6500, lan=1, lmin=.012, toida=10000)]
    for s in (1, -1): M.append(doi(mat9((0, 0, 0), .155, .150, .115, (.36, .96, .66), 1, n=20), (s * .375, -.425, .185), (0, 0, s * 1.02)))
    M.append(luoi(soi([ongcong([(.24, -.58, .34), (.42, -.42, .47), (.56, -.10, .56), (.60, .12, .70)], [.10, .080, .050, .008], k=.02, **nga)]), .024, 700)); R = soi([ongcong([(.20, -.84, -.12), (.40, -.99, -.32), (.34, -.90, -.72), (.48, -.99, -1.04)], [.045, .036, .024, .004], k=.01, **nga), ongcong([(.07, -.88, -.22), (.12, -.95, -.55), (.05, -.84, -.94)], [.060, .046, .004], k=.02, **nga)]) + [ongcong([(0, -.86, -.20), (0, -.97, -.55), (0, -.82, -1.06)], [.080, .060, .005], k=.02, **nga)]; M.append(luoi(R, .0185, 1500)); M.append(luoi([bau((0, -.585, .355), (.105, .07, .135), mau=(.4, 1, .75), sang=(.08, .42, .26), bong=1, k=.004)], .018, 260)); M.append(luoi([vanh((0, -.575, .345), .118, .022, R=(1.15, 0, 0), k=.004, **kvs)], .014, 420)); return khuat(gop(M), .4, .5)
c.dat("rua.3", dau_rua)
def ch_rua(sx, sy): return khuat(gop([luoi([ongcong([(0, 0, .1), (sx * .36, sy * .22, -.10), (sx * .44, sy * .26, -.58)], [.47, .43, .39], k=.02, **tr2)], .046, 1700, gai=lambda P: .030 * (.5 - o_vo(P, 4.2, 3)[0] * 2)), luoi([bau((sx * .44 + sin(a) * .36, sy * .26 - cos(a) * .36, -.60), (.10, .18, .105), R=(0, 0, a), k=.01, **nga) for a in (-.75, -.25, .25, .75)], .034, 620)]), .5, .5)
for k, (a, b) in zip((4, 5, 6, 7), ((1, -1), (-1, -1), (1, 1), (-1, 1))): c.dat(f"rua.{k}", lambda a=a, b=b: ch_rua(a, b))
c.dat("rua.8", lambda: luoi([ongcong([(0, -.05, 0), (0, .4, -.05), (.1, .85, .08)], [.21, .13, .008], k=.02, **tr2)], .026, 520))
# ==================== Duskwing
def canh_buom(truoc):
    KEM, NAU, T1, T2 = V3(.95, .88, 1), V3(.20, .13, .34), V3(.36, .24, .66), V3(.72, .52, .96); m1 = (1.52, -.52, .44) if truoc else (.98, .82, .36)
    def f(u, w):
        if truoc: a = -.95 + 1.50 * w; R = 2.55 * (.60 + .40 * np.cos((a + .45) * 1.35)) * (1 + .030 * np.cos(w * 34)); z = .10 * u * u + .05 * np.sin(w * 9) * u
        else: a = .10 + 1.25 * w; R = 1.95 * (.68 + .32 * np.sin(a * 1.7 + .1)) * (1 + .045 * np.cos(w * 26)); z = -.05 * u
        return np.stack([np.cos(a) * R * u, np.sin(a) * R * u, z + .010 * np.abs(np.sin(a * 11)) * u], 1)
    def m(P, N, u, w):
        x, y = P[:, 0], P[:, 1]; a = np.arctan2(y, x); d = np.hypot(x - m1[0], y - m1[1]) / m1[2]; s = .030 * np.sin(a * 24) + .05 * (fbm(P, 6.) - .5); q = tron(T1, T2, np.clip(u * 1.15 + (fbm(P, 4.) - .5) * .5, 0, 1)); q = tron(q, KEM, ss(.035, .020, np.abs(u - .60 - s)) * .9); q = tron(q, NAU, ss(.78, .81, u + s) ); q = tron(q, KEM, ss(.905, .92, u + s * .6)); q = tron(q, NAU, ss(.10, .04, np.abs(np.sin(a * 11))) * ss(.93, .85, u) * .85); q = tron(q, T2 * 1.0, ss(.32, .28, np.hypot((a * 11 / pi % 1 - .5) * .55, (u - .855) * 6)) * .9)
        for r, k in ((1.02, KEM), (.86, V3(.90, .28, .46)), (.66, V3(1, .84, .40)), (.44, V3(.06, .04, .10))): q = tron(q, k, ss(r + .025, r - .025, d))
        return tron(q, V3(.86, .98, 1), ss(.13, .10, np.hypot(x - m1[0] + .10 * m1[2] * 1.4, y - m1[1] - .10 * m1[2] * 1.4) / m1[2]))
    b = tam_(f, 84, 104, m, VAI_, .5, 0, .35, .9); V = b["v"]; d = np.hypot(V[:, 0] - m1[0], V[:, 1] - m1[1]) / m1[2]; R = np.hypot(V[:, 0], V[:, 1]) / (2.4 if truoc else 1.8); b["e"] = (V3(.40, .25, .05) * (ss(.68, .64, d) * ss(.42, .46, d))[:, None] + V3(.14, .03, .08) * (ss(.88, .84, d) * ss(.64, .68, d))[:, None] + V3(.09, .06, .16) * ss(.90, .93, R)[:, None] + V3(.015, .008, .03)).astype(F); return b
c.dat("buom.0", lambda: canh_buom(True)); c.dat("buom.1", lambda: canh_buom(False))
LB, KB = (.42, .32, .58), (.95, .88, 1); lb = dict(mau=loang_((.30, .22, .44), (.56, .44, .74), 8.), lop=LONG_, bong=.2, vien=1)
def than_buom():
    r = np.random.default_rng(2); D = []
    for i in range(30): a = i / 30 * tau; D.append(((cos(a) * .26, -.30, sin(a) * .25 + .02), (cos(a) * .37, -.44, sin(a) * .35 + .02), (cos(a) * .38, -.62 - .05 * r.random(), sin(a) * .36 + .02)))
    for i in range(16): a = r.random() * tau; D.append(((cos(a) * .30, .0, sin(a) * .28), (cos(a) * .42, .14, sin(a) * .40), (cos(a) * .40, .38, sin(a) * .38)))
    M = [luoi([bau((0, 0, 0), (.38, .48, .36), k=.02, **lb)], .030, 1500, gai=lambda P: .03 * (fbm(P, 9.) - .5)), luoi(bom(D[:30], .072, (.72, .60, .84), KB, k=.02, bong=.2) + bom(D[30:], .080, LB, (.80, .70, .94), k=.02, bong=.2), .026, 4200)]; M.append(luoi(soi([ongcong([(.22, -.2 + i * .2, -.22), (.54, -.32 + i * .26, -.40), (.46, -.40 + i * .30, -.72), (.52, -.46 + i * .32, -.80)], [.045, .036, .026, .012], mau=(.30, .20, .42), lop=LONG_, k=.01) for i in range(3)]), .018, 1300)); return khuat(gop(M), .4, .5)
c.dat("buom.2", than_buom)
def dau_buom():
    M = [luoi([bau((0, 0, 0), (.30, .28, .29), k=.02, **lb)], .024, 900), luoi(bom([((cos(a) * .12, -.02, .20 + sin(a) * .06), (cos(a) * .20, -.02, .32 + .05 * sin(a)), (cos(a) * .24, .02, .42 + .06 * sin(a))) for a in np.arange(9) * tau / 9], .060, LB, KB, k=.02, bong=.2) + bom([((s * .06, -.24, -.10), (s * .10, -.36, -.14), (s * .07, -.42, -.26)) for s in (1, -1)], .045, LB, KB, k=.02, bong=.2), .0185, 1500)]
    for s in (1, -1): e = luoi([bau((s * .20, -.13, .05), (.170, .170, .185), mau=lambda P, N: tron(V3(.10, .50, .62), V3(.56, 1, .96), np.clip(.3 + .6 * N[:, 2] + .5 * (ss(.02, .10, o_vo(P, 22., 2)[0]) - .5), 0, 1)), bong=1, lop=MEN, k=.004)], .0165, 1400); e["e"] = (V3(.05, .30, .30) * (.6 + .4 * np.clip(e["n"][:, 2:3], 0, 1))).astype(F); M += [e, luoi([bau((s * .27, -.268, .125), (.042, .03, .045), mau=(1, 1, 1), sang=(.5, .5, .5), k=.002)], .012, 120)]
    D = [(.08, -.10, .24), (.30, -.36, .52), (.72, -.48, .74), (1.04, -.34, .84)]; C_ = cong(np.array(D, F), 8); R = [ongcong(D, [.030, .024, .018, .008], k=.006, mau=KB, sang=(.05, .03, .08), lop=LONG_)]
    for i in range(5, len(C_) - 1):
        p = C_[i]; l = .25 * sin(pi * i / len(C_)); R += [ongcong([tuple(p), tuple(p + A(.05, -.32 * q * l, .5 * l * q)), tuple(p + A(.13, -.62 * q * l, 1.0 * l * q))], [.013, .011, .004], k=.003, mau=KB, sang=(.05, .03, .08), lop=LONG_) for q in (1, -1)]
    M.append(luoi(soi(R), .0150, 4600)); return khuat(gop(M), .25, .4)
c.dat("buom.3", dau_buom)
def bung_buom():
    f = lambda u, w: (lambda y, a, r: np.stack([np.cos(a) * r, y, -.06 - .14 * u ** 1.0 + np.sin(a) * r], 1))(.05 + 1.62 * u, w * tau, .385 * (1 - .52 * u ** 2.2) * np.sin(pi * np.clip(.16 + .84 * u, 0, .999)) ** .42 * (.90 + .10 * np.abs(np.sin(u * pi * 6)) ** .6)); b = mat_phu(f, 72, 40, lambda P, N, u, w: tron(tron(V3(1, .60, .22), V3(1, .92, .56), np.abs(np.sin(u * pi * 6)) ** 1.5), V3(.26, .16, .34), ss(.30, .16, np.abs(np.sin(u * pi * 6)))), GIAY, .5, (0, .8, -.12), .7, .8); s = b["c"][:, 1] / 1.0; b["e"] = (V3(.60, .33, .07) * ss(.35, .75, s)[:, None]).astype(F); return gop([b, luoi(bom([((cos(a) * .22, .10, -.06 + sin(a) * .22), (cos(a) * .36, .20, -.06 + sin(a) * .35), (cos(a) * .36, .38, -.07 + sin(a) * .35)) for a in np.arange(16) * tau / 16], .060, LB, KB, k=.02, bong=.2), .024, 1300)])
c.dat("buom.4", bung_buom)
# ==================== Lantern Dragon: silk lantern dragon
lua = lambda c1=(.70, .07, .08), c2=(1, .30, .22): (lambda P, N, *a_: tron(V3(*c1), V3(*c2), np.clip(.45 + .45 * N[:, 2] + (fbm(P, 2.) - .5) * .6, 0, 1)))
VR = dict(mau=lambda P, N: tron(V3(.86, .56, .20), V3(1, .88, .46), np.clip(.5 + .5 * N[:, 2], 0, 1)), lop=KIM, bong=1, sang=(.06, .04, .012)); D_R = dict(mau=lua((.60, .04, .07), (1, .22, .20)), lop=VAI_, bong=.75, vien=.8, sang=(.10, .02, .012))
def buom_lua(p, d, len_, rong, n, c1, c2, uon=.35, day=.012, e=(.12, .035, .015), nu=16, nw=7):
    """flame-shaped silk ribbon: base p, direction d, facing n"""
    p, d, n = A(*p), A(*d), A(*n); d = d / np.linalg.norm(d); s = np.cross(n, d); s /= np.linalg.norm(s); n = np.cross(d, s)
    def f(u, w): x = (w - .5) * 2; b = rong * np.maximum(0, np.sin(pi * (.20 + .80 * u) ** .9)) ** .8; return p + d * (len_ * u)[:, None] + s * (b * x + uon * len_ * .30 * np.sin(u * 4.2) * u)[:, None] + n * (uon * len_ * .55 * u * u + .25 * b * (1 - x * x) + .03 * np.sin(u * 11))[:, None]
    return tam_(f, nu, nw, lambda P, N, u, w: tron(tron(V3(*c1), V3(*c2), np.clip(u * 1.25 - .15, 0, 1)), V3(1, .86, .44), np.maximum(ss(.34, .43, np.abs(w - .5)) * .85, ss(.05, .02, np.abs(w - .5)) * .6)), VAI_, .5, day, .5, 1, e)
MAU3 = (((.62, .05, .08), (1, .28, .18)), ((.90, .28, .10), (1, .70, .26)), ((.50, .04, .16), (.96, .24, .34)))
def rong_dau():
    vay = lambda P, N: (lambda d: tron(lua((.60, .04, .07), (1, .22, .20))(P, N), V3(1, .72, .30), ss(.06, .02, d[0]) * ss(-.6, .1, P[:, 1]) * .8))(o_vo(P, 3.6, 2)); d = {**D_R, "mau": vay}; vm = {**D_R, "mau": lua((.86, .26, .10), (1, .62, .28))}
    L = [bau((0, .22, .28), (.82, .92, .74), k=.03, **d), bau((0, -.82, .00), (.56, .92, .38), k=.16, **d), bau((0, -1.48, .10), (.44, .30, .29), k=.12, **vm), hop((0, -.9, -.86), (2, 2, .50), .05, tru=True, k=.05)] + soi([bau((.48, -.62, .62), (.36, .40, .24), k=.10, **d), bau((.60, -.10, -.02), (.34, .52, .36), k=.14, **d), bau((.57, -.84, .50), (.25, .20, .25), k=.05, tru=True), bau((.25, -1.70, .17), (.11, .14, .09), k=.05, tru=True), bau((.27, -1.58, .24), (.18, .18, .13), k=.05, **vm), ongcong([(.50, -.30, -.30), (.52, -.90, -.34), (.44, -1.42, -.30), (.16, -1.72, -.24)], [.09, .10, .10, .07], k=.05, **{**D_R, "mau": lua((.90, .40, .16), (1, .80, .44))})]) + [ongcong([(0, -1.30, .36), (0, -1.0, .43), (0, -.6, .62)], [.07, .09, .06], k=.05, **vm)]; M = [dung(L, .044, 11000, lan=1, lmin=.02, toida=17000)]
    for s in (1, -1): M.append(doi(mat9((0, 0, 0), .275, .270, .19, (1, .74, .20), 1, n=26), (s * .60, -.86, .515), (.10, 0, s * .66)))
    G = soi([ongcong([(.30, -1.02, .74), (.56, -1.06, .88), (.86, -.86, .98), (1.16, -.42, 1.30)], [.06, .12, .10, .012], k=.03, **VR), ongcong([(.70, -.96, .92), (.90, -.80, 1.14), (.98, -.52, 1.42)], [.08, .06, .010], k=.05, **VR), ongcong([(.40, .02, .86), (.62, .42, 1.42), (.62, .82, 1.84), (.86, 1.18, 2.32)], [.17, .13, .095, .014], k=.03, **VR), ongcong([(.62, .55, 1.56), (.84, .52, 1.86), (.92, .40, 2.14)], [.09, .065, .010], k=.05, **VR), ongcong([(.63, .82, 1.84), (.44, 1.06, 2.02), (.38, 1.18, 2.24)], [.07, .05, .010], k=.05, **VR), vanh((.41, .03, .88), .19, .05, R=(-.6, .2, 0), k=.02, **VR), ongcong([(.90, -.30, -.30), (1.0, .10, -.52), (1.16, .30, -.78)], [.07, .05, .010], k=.02, **VR)]); M.append(luoi(G, .034, 5200))
    rg = soi([tum((.50 - .03 * i, -.62 - .24 * i, -.30), (.52 - .03 * i, -.64 - .24 * i, -.50 - .02 * (i % 2)), .072, mau=(1, .97, .88), sang=(.12, .11, .09), bong=1, lop=MEN, k=.004) for i in range(4)] + [ongcong([(.27, -1.62, -.26), (.30, -1.72, -.46), (.26, -1.70, -.66)], [.085, .065, .008], mau=(1, .97, .88), sang=(.12, .11, .09), bong=1, lop=MEN, k=.004)]); M.append(luoi(rg, .024, 1500)); M.append(luoi([bau((0, -.78, .86), (.20, .17, .20), mau=lambda P, N: tron(V3(.40, .90, .86), V3(.92, 1, 1), ss(.1, .9, N[:, 2])), sang=(.20, .62, .52), bong=1, lop=MEN, k=.004)], .034, 420)); M.append(luoi([vanh((0, -.74, .80), .215, .045, R=(.4, 0, 0), k=.01, **VR)], .030, 520))
    for l, (y, r0, dai, rong, nn) in enumerate(((.18, .80, .95, .19, 11), (.52, .74, 1.12, .20, 10), (.86, .56, 1.15, .20, 9))):
        for i in range(nn):
            a = -2.05 + 4.10 * i / (nn - 1) + .08 * l; g = A(sin(a), 0, cos(a)); q = MAU3[(i + l) % 3]; M.append(buom_lua(A(0, y, .22) + g * A(r0, 0, r0 * .92), g * .62 + A(0, .95, .10), dai * (1.0 + .18 * cos(a)), rong, g, *q, uon=.30 + .1 * (i % 2)))
    for s in (1, -1):
        for i in range(4): M.append(buom_lua((s * .92, -.28 + .06 * i, .30 - .16 * i), (s * (.9 - .1 * i), .45, .55 - .42 * i), .56 - .05 * i, .12, (0, 1, 0), (.10, .46, .48), (.44, .94, .84), .15, .012, (.05, .20, .18), 10, 5))
    return khuat(gop(M), .8, .45)
c.dat("rong.Dau", rong_dau)
def rong_ham():
    L = [bau((0, -.72, -.12), (.54, .90, .22), k=.03, **{**D_R, "mau": lua((.76, .12, .10), (1, .44, .28))}), bau((0, -.05, -.10), (.44, .30, .20), k=.10, **D_R), hop((0, -.8, .52), (2, 2, .50), .03, tru=True, k=.05), bau((0, -.76, .06), (.42, .76, .14), tru=True, k=.04)]; M = [luoi(L, .040, 3000), luoi([bau((0, -.78, .01), (.26, .64, .07), k=.02, mau=lambda P, N: tron(V3(.86, .20, .26), V3(1, .52, .50), np.clip(N[:, 2], 0, 1)), sang=(.24, .05, .05), lop=THIT, bong=1), ], .034, 420), luoi(soi([tum((.45 - .035 * i, -.60 - .22 * i, -.02), (.46 - .035 * i, -.61 - .22 * i, .20), .062, mau=(1, .97, .88), sang=(.12, .11, .09), bong=1, lop=MEN, k=.004) for i in range(4)] + [tum((.18, -1.50, -.04), (.19, -1.54, .28), .072, mau=(1, .97, .88), sang=(.12, .11, .09), bong=1, lop=MEN, k=.004)]), .022, 1100)]
    for i in range(9): x = (i - 4) / 4; M.append(buom_lua((x * .40, -1.42 + .55 * abs(x), -.24), (x * .45, -.05 + .30 * abs(x), -1), .92 - .32 * abs(x) + .10 * (i % 2), .12, (0, -1, 0), *MAU3[(i + 1) % 3], .22 if i % 2 else -.10, .012, (.12, .035, .015), 14, 6))
    return khuat(gop(M), .5, .45)
c.dat("rong.Ham", rong_ham)
def rau_r(s): return luoi([ongcong([(0, 0, 0), (s * .42, -.26, .06), (s * .98, -.10, .14), (s * 1.48, .62, .02), (s * 1.74, 1.58, -.14)], [.075, .070, .052, .034, .008], n=12, k=.01, **VR), bau((0, 0, 0), (.11, .11, .11), k=.03, **VR)], .026, 1300)
c.dat("rong.Rau1", lambda: rau_r(1)); c.dat("rong.Rau-1", lambda: rau_r(-1))
def rong_dot():
    mui = lambda w: np.abs(np.sin(w * tau * 8)); f = lambda u, w: (lambda a, r: np.stack([np.sin(a) * r, -.50 + u, np.cos(a) * r * .98], 1))(w * tau, .82 * np.sin(pi * np.clip(.13 + .74 * u, 0, 1)) ** .62 * (1 - .13 * (1 - mui(w) ** .7) * np.maximum(0, np.sin(pi * u)) ** .6))
    def m(P, N, u, w): q = tron(V3(.62, .07, .07), V3(1, .34, .20), ss(.05, .75, mui(w))); a = (w * 16) % 1 - .5; b = (u - .5) * 2.6; r = np.hypot(a * 1.5, b); q = tron(q, V3(1, .82, .38), np.maximum(ss(.06, .03, np.abs(r - .42 - .09 * np.cos(np.arctan2(b, a * 1.5) * 4))), ss(.14, .11, r)) * .85); return tron(q, V3(1, .74, .30), ss(.36, .39, np.abs(u - .5)))
    b = mat_phu(f, 40, 160, m, GIAY, .5, (0, 0, 0), .6, .8); w = np.arctan2(b["v"][:, 0], b["v"][:, 2]) / tau; b["e"] = (V3(.34, .125, .055) * (ss(.05, .9, mui(w)) * (1.12 - np.abs(b["v"][:, 1])) + .05)[:, None]).astype(F); M = [b, luoi([vanh((0, y, 0), r, t, R=(pi / 2, 0, 0), k=.01, **VR) for y, r, t in ((.50, .46, .085), (-.50, .46, .085), (.40, .60, .030), (-.40, .60, .030))], .036, 2600), luoi([ong([(sin(a) * q, y, cos(a) * q * .98) for y in np.linspace(-.44, .44, 11) for q in [.82 * sin(pi * (.13 + .74 * (y + .5))) ** .62 * (1 - .13 * sin(pi * (y + .5)) ** .6) + .004]], .017, k=.004, **VR) for a in np.arange(16) * tau / 16], .022, 1600)]
    for i in range(4): M.append(buom_lua((0, -.38 + .25 * i, .74), (0, .62, .95), .58 + .10 * (i % 2), .15, (1, 0, 0) if False else (0, -.95, .62), *MAU3[i % 3], .12, .014, (.12, .035, .015), 10, 5))
    for s in (1, -1): M.append(buom_lua((s * .70, .05, -.34), (s * .8, .55, -.45), .50, .13, (0, 0, 1), (.10, .46, .48), (.44, .94, .84), .15, .012, (.05, .20, .18), 10, 5))
    M.append(luoi([bau((0, 0, -.82), (.075, .075, .09), k=.02, **VR), bau((0, 0, -.95), (.05, .05, .05), mau=NGOC_, bong=1, lop=MEN, k=.004)] + [ongcong([(cos(a) * .02, sin(a) * .02, -.98), (cos(a) * .06, sin(a) * .06, -1.18), (cos(a) * .055, sin(a) * .055, -1.40)], .017, mau=SON, sang=(.16, .03, .02), lop=VAI_, k=.004) for a in np.arange(7) * tau / 7], .020, 900)); return khuat(gop(M), .4, .35)
c.dat("rong.Dot", rong_dot)
def rong_duoi():
    M = [luoi([bau((0, -.05, 0), (.36, .46, .36), k=.02, **D_R)], .040, 900), luoi([vanh((0, -.30, 0), .32, .06, R=(pi / 2, 0, 0), k=.01, **VR), vanh((0, .28, 0), .28, .05, R=(pi / 2, 0, 0), k=.01, **VR)], .034, 900)]
    for i in range(12): a = i * tau / 12; g = A(sin(a), 0, cos(a)); M.append(buom_lua(g * .20 + A(0, .30, 0), g * (.42 + .14 * (i % 2)) + A(0, 1, 0), 1.62 + .34 * (i % 3), .19, g, *MAU3[i % 3], .30, .012, (.12, .035, .015), 18, 7))
    M.append(luoi([bau((0, .95, 0), (.17, .17, .17), mau=(.70, 1, .94), sang=(.34, .72, .62), bong=1, lop=MEN, k=.004)], .034, 420)); return khuat(gop(M), .6, .4)
c.dat("rong.Duoi", rong_duoi)
# ==================== shared props of the pond spirits
def vay_kim():
    f = lambda u, w: (lambda a, r: np.stack([np.sin(a) * r * .72, -np.cos(a) * r * np.where(np.cos(a) > 0, 1.25, .9), .12 * (1 - u * u)], 1))(w * tau, u * .42); return tam_(f, 14, 40, lambda P, N, u, w: tron(tron(V3(1, .56, .14), V3(1, .84, .42), .5 + .5 * np.sin(u * 26)), V3(1, .96, .66), ss(.74, .80, u)), KIM, .5, .02, 1, .8, (.24, .14, .02))
c.dat("kho.0", vay_kim)
c.dat("kho.1", lambda: gop([tienv([(0, -.22), (.125, -.22), (.140, -.205), (.140, .205), (.125, .22), (.03, .22), (0, .215)], lambda P, N: tron(tron(V3(.70, .08, .08), V3(1, .26, .16), np.clip(.5 + .5 * N[:, 0], 0, 1)), V3(*VANG), np.maximum(ss(.05, .04, np.abs(P[:, 2] - .165)), ss(.05, .04, np.abs(P[:, 2] + .165)))), k=20, lop=GIAY, tso=.5, bong=.7, e=(.2, .02, .01)), luoi([ongcong([(0, 0, .20), (.06, 0, .38), (.02, .05, .52)], .015, mau=(.92, .86, .70), sang=(.4, .24, .06), k=.002), bau((.02, .05, .53), (.03, .03, .035), mau=(1, .8, .4), sang=(1.2, .6, .12), k=.002)], .012, 200)]))
c.xong()
