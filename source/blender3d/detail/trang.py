import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("trang"); K_ = "trcanh."; VANG, VG2, SON, KEM = (1, .80, .34), (.78, .50, .18), (.90, .22, .18), (1, .95, .86)
kv = dict(mau=lambda P, N: tron(V3(*VG2), V3(*VANG), np.clip(.55 + .5 * N[:, 2], 0, 1)), bong=1, lop=KIM)
def nguoc(m): m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]; return m
def ra_ngoai(m, tam=(0, 0, 0)): return nguoc(m) if (m["n"] * (m["v"] - A(*tam))).sum() < 0 else m
bui_ = lambda t=1.6, a=(.40, .43, .60), b=(.80, .84, .95): (lambda P, N, *a_: tron(V3(*a), V3(*b), np.clip(fbm(P, t) * 1.5 - .3 + .2 * N[:, 2], 0, 1)))
c.dat(K_ + "0", lambda: chat_(c.lay(K_ + "0"), NCAT))
def mieng_ho():
    def f(u, w): a = w * tau; e = np.stack([np.cos(a) * 1.6, np.sin(a) * 1.6, u * 2], 1); k = fbm(e, 1.4, 3) - .5; r = .60 + .62 * u + .08 * k; return np.stack([np.cos(a) * r, np.sin(a) * r, .26 * np.maximum(0, np.sin(pi * u ** .72)) ** 1.4 * (.75 + .9 * k) + .05 * (fbm(e, 5., 1) - .5) * np.sin(pi * u) - .015], 1)
    return _ngua(tam_(f, 12, 44, bui_(2.2, (.42, .45, .62), (.92, .94, 1)), 0, .4, 0, .15, .6))
c.dat(K_ + "1", mieng_ho); c.dat(K_ + "2", lambda: gop([hon_da((.80, .62, .46), (.42, .45, .60), (.84, .87, .96), 4, 620, 0.), doi(hon_da((.36, .32, .26), (.42, .45, .60), (.80, .83, .93), 9, 200, 0.), (.70, .24, -.05))]))
c.dat(K_ + "3", lambda: nui_(68, 11, (.34, .37, .54), (.80, .84, .96), 9, 6, 7, .55, k=300))
def que_nha():
    T0 = A(-34, 66, 20); d = -T0 / np.linalg.norm(T0)
    def f(u, w): a = u * pi; b = w * tau; e = np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], 1); v = fbm(e, 1.9, 6, 5); return T0 + e * (7 + .10 * ss(.50, .56, v) + .16 * np.maximum(0, v - .58) * 4)[:, None]
    def m(P, N, u, w):
        e = (P - T0) / 7; v = fbm(e, 1.9, 6, 5); q = tron(tron(V3(.04, .20, .46), V3(.12, .50, .72), ss(.36, .50, v)), V3(.30, .74, .78), ss(.47, .505, v)); la = tron(tron(V3(.30, .62, .34), V3(.70, .72, .42), np.clip(fbm(e, 5., 2) * 1.8 - .5, 0, 1)), V3(.60, .50, .40), ss(.62, .72, v)); q = tron(q, la, ss(.505, .515, v)); q = tron(q, V3(.96, .98, 1), ss(.80, .90, np.abs(e[:, 2]) + .10 * (v - .5))); may = fbm(e * A(1, 1, 1.9) + .35 * fbm(e, 2., 9)[:, None], 2.6, 11, 5); return tron(q, V3(1, 1, 1), ss(.54, .66, may) * .92)
    b = ra_ngoai(tam_(f, 90, 170, m, 0, .5, 0, .5, 1, (.05, .09, .16)), T0); b["e"] = (.18 * (b["c"] ** 1.4)).astype(F) + A(.01, .03, .07); return b
c.dat(K_ + "4", que_nha)
def cay_da_trang():
    r = np.random.default_rng(6); D, R = [], []
    for i in range(11): a = i * tau / 11 + r.uniform(-.1, .1); Q = 2.6 + 1.6 * r.random(); D.append([(cos(a) * .55, sin(a) * .55, 2.2), (cos(a) * 1.05, sin(a) * 1.05, .75), (cos(a + .15) * Q * .7, sin(a + .15) * Q * .7, .22), (cos(a + .32) * Q, sin(a + .32) * Q, -.18)]); R.append([.42, .40, .24, .09])
    CN = []
    for i in range(9):
        a = i * tau / 9 + .3; Q = 3.6 + 1.7 * r.random(); D.append([(cos(a) * .4, sin(a) * .4, 3.9), (cos(a) * Q * .45, sin(a) * Q * .45, 5.9), (cos(a) * Q, sin(a) * Q, 6.9)]); R.append([.52, .34, .12]); CN.append((a, Q))
    than = [(0, 0, -.2), (.08, 0, 1.6), (-.06, .06, 3.2), (.10, 0, 4.8), (.1, 0, 5.9)]; M = [than_go([than] + D, [[1.25, .98, .88, .98, .5]] + R, (.28, .22, .32), (.64, .54, .60), .125, 9000, gai=.13, k=.26)]; RP = []
    for a, Q in CN:
        for j in range(4): q = Q * (.42 + .17 * j); z = 5.7 + .32 * j; L = (2.2 + 2.6 * r.random()) if j else z + .1; b = a + r.uniform(-.12, .12); x, y = cos(b) * q, sin(b) * q; RP.append(ongcong([(x, y, z), (x + r.uniform(-.12, .12), y + r.uniform(-.12, .12), z - L * .5), (x + r.uniform(-.1, .1), y, z - L)], (lambda u, j=j: (.085 if not j else .040) * (1 - .3 * u)), k=.02, mau=loang_((.34, .28, .38), (.66, .56, .62), 5.)))
    M.append(dt(luoi(RP, .060, 4200), GO_, .1)); T = []
    for i in range(34): a = i * 2.4; Q = 5.5 * np.sqrt(i / 34); T.append(((cos(a) * Q, sin(a) * Q, 7.4 + 1.6 * (1 - i / 34) + .6 * r.random()), ((1.5 + .7 * r.random()), (1.5 + .7 * r.random()), 1.0 + .3 * r.random())))
    M.append(tan_la(T, 9500, .50, .28, (.16, .40, .40), (.60, .92, .72), 3, ru=.45)); return khuat(gop(M), 2.6, .7)
c.dat(K_ + "5", cay_da_trang)
def coi(do_):
    PR = [(0, 0), (.62, 0), (.80, .02), (.84, .10), (.78, .18), (.60, .27), (.56, .36), (.62, .50), (.86, .80), (1.00, .96), (1.04, 1.02), (1.00, 1.08), (.90, 1.08), (.84, 1.02), (.72, .80), (.40, .58), (0, .50)]; da = lambda P, N: tron(tron(V3(.44, .47, .58), V3(.86, .88, .95), np.clip(fbm(P, 3.2) * 1.5 - .3, 0, 1)), V3(.36, .40, .56), np.maximum(ss(.030, .012, np.abs(P[:, 2] - .90)), ss(.035, .015, np.abs(P[:, 2] - .66 - .06 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 10)))) * (np.hypot(P[:, 0], P[:, 1]) > .70) * .75); M = [tienv(PR, da, k=60, lop=DA_, tso=.5, goc=.35)]
    if not do_:
        M.append(_ngua(tam_(lambda u, w: np.stack([np.cos(w * tau) * u * .80, np.sin(w * tau) * u * .80, .87 + .05 * (1 - u) + .012 * np.sin(w * tau * 5 + u * 14)], 1), 14, 44, lambda P, N, u, w: tron(V3(.70, 1, .80), V3(.26, .78, .56), np.clip(u + .4 * (fbm(P, 6.) - .5), 0, 1)), MEN, .3, 0, 1, .7, (.14, .52, .32)))); r = np.random.default_rng(1); M.append(luoi([bau((cos(a) * q, sin(a) * q, .915), (s, s, s * .6), mau=(.82, 1, .88), sang=(.22, .62, .42), bong=1, lop=MEN, k=.01) for a, q, s in zip(r.random(9) * tau, r.uniform(.1, .62, 9), r.uniform(.035, .075, 9))], .020, 500))
    return khuat(gop(M), .4, .5)
c.dat(K_ + "6", lambda: coi(False)); c.dat(K_ + "7", lambda: coi(True))
def la_(): return tam_(lambda u, w: (lambda r: np.stack([(w - .5) * 2 * r, (u - .5) * .82, .22 * np.abs(w - .5) * r * 2 + .05 * np.sin(u * 5)], 1))(.23 * np.maximum(0, np.sin(pi * u ** .8)) ** .9 + .004), 14, 12, lambda P, N, u, w: tron(tron(V3(.18, .56, .40), V3(.56, .94, .70), np.clip(np.abs(w - .5) * 1.6 + .2, 0, 1)), V3(.92, 1, .88), np.maximum(ss(.03, .012, np.abs(w - .5)), ss(.16, .05, np.abs(np.sin((u - np.abs(w - .5) * .5) * 22))) * .5)), LA_, .5, .012, .6, .8, (.04, .16, .09))
c.dat(K_ + "8", la_)
def chay(p=(0, 0, 0)):
    go = lambda P, N: tron(V3(.44, .28, .20), V3(.88, .66, .46), np.clip(fbm(P * A(4, .7, 4), 3.) * 1.7 - .35, 0, 1)); return doi(gop([doi(tienv([(0, -1.13), (.07, -1.12), (.125, -1.05), (.135, -.90), (.130, -.55), (.105, -.44), (.062, -.36), (.052, 0), (.062, .36), (.105, .44), (.130, .55), (.135, .90), (.125, 1.05), (.07, 1.12), (0, 1.13)], go, k=28, lop=GO_, goc=.2, bong=.6), (0, 0, 0), (pi / 2, 0, 0)), luoi([vanh((0, y, 0), .132, .018, R=(pi / 2, 0, 0), k=.004, **kv) for y in (-.72, -.60, .60, .72)], .016, 900)]), p)
c.dat(K_ + "9", chay)
# ---- Jade Rabbit
LG = lambda P, N, *a_: tron(V3(.84, .84, .96), V3(1, .99, .99), np.clip(.55 + .45 * N[:, 2] + (fbm(P, 6.) - .5) * .5, 0, 1)); lo = dict(mau=LG, lop=LONG_, bong=.3, vien=1); HG = (1, .66, .74); LUA = lambda P, N, *a_: tron(V3(.46, .56, .90), V3(.88, .93, 1), np.clip(.5 + .35 * N[:, 2] + (fbm(P * A(1, 1, .4), 3.5) - .5) * .8, 0, 1))
def tho_dau():
    def m(P, N): X = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); q = LG(P, N); q = tron(q, V3(1, .62, .68), np.exp(-kc(X, (.285, -.29, .235), .075) ** 2) * .7); return tron(q, V3(1, .56, .62), np.exp(-kc(X, (.20, -.33, .40), (.13, .10, .15)) ** 4) * .22)
    d = {**lo, "mau": m}; L = [bau((0, 0, .365), (.43, .385, .375), k=.02, **d), bau((0, -.10, .235), (.36, .30, .22), k=.10, **d), ong([(0, .02, .12), (0, .02, -.03)], [.13, .13], k=.05, **d)] + soi([bau((.072, -.355, .245), (.100, .075, .078), k=.035, mem=.012, **d), bau((.155, -.335, .505), (.09, .05, .035), k=.05, **d)]) + [bau((0, -.345, .170), (.085, .055, .045), k=.03, **d), tum((0, -.10, .70), (.03, -.24, .86), .070, k=.04, **d), tum((.06, -.08, .70), (.15, -.18, .83), .055, k=.03, **d), tum((-.05, -.08, .70), (-.13, -.20, .80), .055, k=.03, **d)] + soi([tum((.36, -.10, .24), (.50, -.10, .15), .075, k=.05, **d), tum((.33, -.12, .16), (.43, -.13, .04), .07, k=.05, **d)]); M = [dung(L, .0150, 8200, lan=1, lmin=.007, toida=14000)]
    for s in (1, -1):
        M.append(mat9((s * .180, -.302, .400), .098, .128, .085, (.93, .26, .36), 0, xoay=s * .44, lat=1)); M.append(luoi([mi_mat((s * .180, -.302, .400), .101, .130, s * .44, R=.0135, a0=.24, a1=2.88, day=.095, s=-s, mau=(.34, .16, .26))], .0068, 320)); M.append(day_([(s * .10, -.365, .575), (s * .19, -.350, .605), (s * .275, -.295, .570)], lambda u: .011 * sin(pi * (.15 + .7 * u)) + .002, (.70, .62, .78), LONG_, .0060, 200))
        cup = s < 0; Q = [(s * .16, .02, .66), (s * .25, .03, 1.00), (s * .43, -.03, 1.19), (s * .60, -.10, .98)] if cup else [(s * .16, .02, .66), (s * .21, .05, 1.06), (s * .235, .06, 1.42), (s * .205, .01, 1.76)]; w_ = lambda u: .055 + .098 * np.maximum(0, np.sin(pi * np.clip(u * .84 + .12, 0, 1))) ** .8 * (1 - .35 * u); T = [ongcong(Q, lambda u: float(w_(u)) * (1 if u < .94 else .75), n=7, dep=((0, 1, .12), 1.7), k=.04, **lo)]; T.append(ongcong([tuple(A(*p) + A(0, -.078, .0)) for p in Q], lambda u: float(w_(u)) * .60 * (1 - .2 * u), n=7, dep=((0, 1, .12), 1.5), tru=True, k=.03)); M.append(luoi(T, .0155, 2400)); M.append(luoi([ongcong([tuple(A(*p) + A(0, -.030, 0)) for p in Q], lambda u: float(w_(u)) * .56 * (1 - .25 * u), n=7, dep=((0, 1, .12), 1.8), mau=lambda P, N: tron(V3(.98, .52, .62), V3(1, .80, .84), np.clip(fbm(P, 8.) * 1.3 - .1, 0, 1)), lop=THIT, bong=.5, vien=.7, k=.01)], .0170, 1200))
        M.append(luoi([ongcong([(s * .13, -.400, .235 - .03 * i), (s * .30, -.42, .25 - .05 * i), (s * .47, -.37, .25 - .085 * i)], [.0052, .0044, .002], mau=(1, 1, 1), sang=(.12, .12, .16), k=.001) for i in range(2)], .0060, 420))
    M.append(luoi([bau((0, -.428, .302), (.044, .026, .028), mau=HG, sang=(.04, .01, .02), bong=1, lop=MEN, k=.004)], .0070, 220)); M.append(luoi(soi([ongcong([(0, -.434, .280), (.004, -.434, .245), (.040, -.434, .212), (.085, -.408, .222)], [.005, .0055, .0055, .002], mau=(.62, .30, .40), k=.004)]) + [hop((0, -.420, .178), (.030, .012, .034), .008, mau=(1, 1, .98), lop=MEN, bong=1, k=.002), hop((0, -.434, .175), (.0025, .006, .034), .001, tru=True, k=.002)], .0052, 520)); return khuat(gop(M), .3, .5)
c.dat("tho.1", tho_dau)
def tho_than():
    M = [luoi([ong([(0, .01, .62), (0, .0, .84), (0, 0, .90)], [.19, .13, .11], k=.03, **lo), ong([(0, 0, .02), (0, 0, .34), (0, 0, .62)], [.285, .265, .205], dep=((0, 1, 0), 1.14), k=.02, mau=LUA, lop=VAI_, bong=.35, vien=.8)] + soi([bau((.225, 0, .62), (.115, .125, .125), k=.06, mau=LUA, lop=VAI_, bong=.35, vien=.8)]), .0190, 4200, gai=lambda P: .006 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 13 + 5 * fbm(P, 3.)))]
    def vay(u, w): a = w * tau; n = .035 * np.sin(a * 13 + 1.2 * np.sin(a * 2)) * u; r = .285 + .25 * u ** 1.15 + n; return np.stack([np.cos(a) * r, np.sin(a) * r * .90, .07 - .83 * u + .012 * np.sin(a * 13) * u], 1)
    def mv(P, N, u, w): q = LUA(P, N); a = (w * 12) % 1 - .5; h = np.hypot(a * .30, (u - .66) * .83); q = tron(q, V3(.98, .99, 1), ss(.075, .068, h) * ss(.040, .052, np.hypot(a * .30 + .03, (u - .66) * .83 - .015))); q = tron(q, V3(1, .84, .50), np.maximum(ss(.905, .915, u) * ss(.965, .955, u), ss(.82, .828, u) * ss(.846, .838, u))); return tron(q, V3(.42, .50, .86), ss(.966, .972, u))
    M.append(ra_ngoai(tam_(vay, 60, 156, mv, VAI_, .5, 0, .4, .9), (0, 0, -.3))); M.append(nguoc(ra_ngoai(tam_(lambda u, w: vay(u * .985, w) * A(.97, .97, 1), 10, 60, lambda P, N, u, w: LUA(P, N) * .55, VAI_, .5, 0, .1, .2), (0, 0, -.3))))
    vien = lambda u, w: (lambda a, r: np.stack([(w - .5) * .13 + (u - .5) * .03, -np.sqrt(np.maximum(0, r ** 2 - ((w - .5) * .13) ** 2)) - .012, .60 - .52 * u], 1))(0, .20 + .055 * u); M.append(tam_(vien, 14, 8, lambda P, N, u, w: tron(V3(1, .93, .76), V3(1, .78, .40), ss(.36, .42, np.abs(w - .5))), VAI_, .5, .012, .5, .7)); M.append(luoi([vanh((0, 0, .065), .292, .048, k=.01, mau=lambda P, N: tron(V3(.78, .16, .18), V3(1, .46, .38), np.clip(.5 + .5 * N[:, 2], 0, 1)), lop=VAI_, bong=.6), bau((-.10, -.300, .065), (.065, .035, .055), k=.03, mau=SON, lop=VAI_, bong=.6), ongcong([(-.10, -.32, .06), (-.13, -.37, -.12), (-.10, -.40, -.30)], [.02, .034, .040], dep=((0, 1, 0), 2.2), k=.02, mau=SON, lop=VAI_, bong=.6), ongcong([(-.10, -.32, .06), (-.06, -.36, -.10), (-.04, -.39, -.22)], [.02, .032, .036], dep=((0, 1, 0), 2.2), k=.02, mau=SON, lop=VAI_, bong=.6)], .0150, 1600)); M.append(luoi([vanh((-.10, -.345, .065), .034, .012, R=(pi / 2, 0, 0), k=.002, mau=(.5, .95, .74), sang=(.06, .20, .12), bong=1, lop=MEN), vanh((0, 0, .665), .175, .040, k=.01, **{**lo, "mau": (1, 1, 1)})], .0120, 1000, gai=lambda P: .010 * (fbm(P, 22.) - .5)))
    M.append(tienv([(0, -.20), (.10, -.20), (.135, -.12), (.135, .02), (.115, .08), (.125, .10), (.105, .10), (0, .04)], lambda P, N: tron(V3(.56, .38, .20), V3(.94, .74, .46), np.clip(.5 + .5 * np.sin(P[:, 2] * 110) * np.sign(np.sin(np.arctan2(P[:, 1] + .05, P[:, 0] - .34) * 10)), 0, 1)), (.37, -.06, -.06), 24, ROM, .5)); M += [doi(la_(), (.37 + .07 * cos(i * 1.7), -.06 + .07 * sin(i * 1.7), .10), (1.1, 0, i * 1.7 + 1.57), .36) for i in range(4)]; M.append(luoi([bau((0, .41, -.12), (.150, .140, .150), k=.02, **{**lo, "mau": (1, 1, 1)})], .022, 900, gai=lambda P: .030 * (fbm(P, 9.) - .45))); return khuat(gop(M), .4, .5)
c.dat("tho.0", tho_than)
def tay_lua(): return luoi([ong([(0, 0, .02), (0, 0, -.16), (0, 0, -.31)], [.108, .115, .100], k=.02, mau=LUA, lop=VAI_, bong=.35, vien=.8)], .0150, 700, gai=lambda P: .006 * np.sin(P[:, 2] * 46 + 4 * fbm(P, 5.)))
c.dat("tho.2", tay_lua); c.dat("tho.6", tay_lua)
def cang_tho(b):
    M = [luoi([ong([(0, 0, .01), (0, 0, -.18), (0, -.005, -.30)], [.100, .125, .140], k=.02, mau=LUA, lop=VAI_, bong=.35, vien=.8), ong([(0, 0, -.24), (0, 0, -.36)], [.112, .125], tru=True, k=.01)], .0135, 1000, gai=lambda P: .005 * np.sin(P[:, 2] * 40 + 4 * fbm(P, 5.))), luoi([vanh((0, -.004, -.300), .128, .014, k=.003, mau=(1, .80, .46), lop=VAI_, bong=.6)], .0105, 420), luoi([ong([(0, 0, -.12), (0, -.005, -.34)], [.062, .066], k=.02, **lo), bau((0, -.020, -.385), (.078, .070, .068), k=.02, **lo)] + [bau((x, -.082, -.395), (.026, .034, .030), k=.010, **lo) for x in (-.044, 0, .044)] + [bau((0, .012, -.425), (.034, .03, .02), k=.01, mau=HG, lop=THIT)], .0110, 900)]
    if b: M.append(doi(chay((0, 0, 0)), (0, -.03, -.385)))
    return khuat(gop(M), .2, .45)
c.dat("tho.3", lambda: cang_tho(True)); c.dat("tho.7", lambda: cang_tho(False))
def dui_tho(): return luoi([ong([(0, 0, .03), (0, 0, -.20), (0, 0, -.40)], [.125, .115, .092], k=.02, **lo)], .0165, 700)
c.dat("tho.4", dui_tho); c.dat("tho.8", dui_tho)
def chan_tho(): return khuat(luoi([ong([(0, 0, .02), (0, .01, -.22), (0, .02, -.36)], [.090, .078, .070], k=.02, **lo), bau((0, -.055, -.425), (.082, .150, .054), k=.04, **lo)] + [bau((x, -.175 + abs(x) * .4, -.430), (.030, .038, .036), k=.010, **lo) for x in (-.050, 0, .050)] + [bau((0, -.07, -.474), (.045, .07, .012), k=.01, mau=HG, lop=THIT)], .0125, 1100), .2, .45)
c.dat("tho.5", chan_tho); c.dat("tho.9", chan_tho)
# ---- Cuội the moon man
def mieng_cuoi(): return luoi([ongcong([(-.105, -.300, .205), (-.05, -.330, .165), (.02, -.336, .158), (.115, -.296, .212)], [.005, .017, .018, .005], mau=(.46, .12, .12), k=.003, bong=.6), ongcong([(-.075, -.318, .196), (0, -.342, .182), (.080, -.314, .200)], [.004, .009, .004], mau=(1, 1, .96), k=.002, bong=1, lop=MEN)], .0055, 420)
c.nguoi("cuoi", da=(.94, .70, .52), dau=dict(toc=(.10, .08, .10), kieu="bui", mo=.25, mat=(.26, .16, .10), ma_hong=.9, moi=0.), chan=("tran",), nam=.8, dau_them=mieng_cuoi, tam=900, mn=70); c.tu_dong("trcanh", (0, .5)); c.xong()
