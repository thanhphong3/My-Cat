import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Chuong("horse")
H1, H2, KEM, BO, BO2, SON, VANG = (.50, .25, .14), (.80, .47, .25), (.97, .91, .80), (.95, .62, .25), (1, .90, .56), (.82, .13, .10), (.98, .76, .32)
da = loang_(H1, H2, 5.); th = dict(bong=.55, vien=1, lop=LONG_)

def dau():
    def mau(P, N):
        q = da(P, N); x, y, z = P.T; q = tron(q, V3(.88, .66, .50), ss(-.42, -.56, y) * .85)
        v = ss(.012, -.006, np.abs(x) - (.040 + .030 * ss(-.1, -.5, y) - .03 * ss(.50, .60, z))) * ss(-.05, .1, N[:, 2]) * ss(-.02, -.10, y); q = tron(q, V3(*KEM), v); return tron(q, V3(.95, .60, .46), np.exp(-kc(P, (.27, -.27, .10), .07) ** 2) * .35 + np.exp(-kc(P, (-.27, -.27, .10), .07) ** 2) * .35)
    d = dict(mau=mau, **th); L = [bau((0, .03, .245), (.395, .375, .345), k=.02, **d), ong([(0, -.20, .11), (0, -.38, .045), (0, -.53, .010)], [.215, .170, .150], k=.10, **d), bau((0, -.575, .005), (.150, .100, .118), k=.05, **d), bau((0, -.50, -.085), (.105, .110, .050), k=.04, **d)]
    L += soi([bau((.20, -.08, .10), (.17, .21, .17), k=.08, **d), bau((.15, -.27, .405), (.10, .05, .035), k=.06, **d), bau((.068, -.655, .035), (.030, .030, .021), R=(0, .4, .5), k=.02, tru=True), ong([(.03, -.672, -.045), (.085, -.640, -.050), (.128, -.565, -.030)], .006, tru=True, k=.015)])
    M = [dung(L, .0145, 8200, lan=2)]
    lo = soi([bau((.068, -.640, .035), (.022, .016, .015), mau=(.22, .10, .09), k=.004)]); M.append(luoi(lo, .007, 160))
    B = [((.0, -.02, .56), (.02, -.24, .60), (.03, -.36, .42)), ((.05, -.02, .56), (.14, -.24, .58), (.20, -.32, .44)), ((-.05, -.02, .56), (-.10, -.25, .59), (-.13, -.36, .45)), ((.0, .02, .57), (.10, -.10, .70), (.24, -.22, .60))]
    for i in range(7):
        u = i / 6
        for s in (1, -1): B.append(((s * .03, .02 + .37 * u, .59 - .40 * u * u), (s * (.17 + .03 * sin(i * 2)), .06 + .40 * u, .62 - .42 * u * u), (s * (.27 + .05 * sin(i * 3 + s)), .14 + .36 * u, .36 - .46 * u)))
    soc = lambda P: .009 * np.sin(np.arctan2(P[:, 0], P[:, 1] - .1) * 34 + P[:, 2] * 16) * ss(.02, .12, np.abs(P[:, 0]) + .06); M.append(luoi(bom(B, [.085] * 4 + [.095] * 14, BO, BO2, k=.018), .0115, 5200, gai=soc))
    for s in (1, -1): M.append(day_([(s * .150, -.50, .115), (s * .285, -.33, .055), (s * .392, -.02, .175), (s * .33, .18, .38)], .019, SON))
    M.append(dt(luoi([vanh((0, -.47, .025), .183, .021, R=(pi / 2 + .22, 0, 0), mau=SON, k=.005)] + soi([bau((.182, -.475, .055), (.036, .036, .036), mau=VANG, bong=1, k=.004, lop=KIM)]), .009, 1000), VAI_)); return khuat(gop(M), .3, .6)
c.dat("horse.0", dau); E = mat_con((.62, .34, .12), 0, .122, .150); c.dat("horse.1", lambda: E(1)); c.dat("horse.2", lambda: E(-1))
T = lambda: la_tai(.34, .105, .05, 0, H2, (.96, .72, .60), ch=(.38, .18, .10)); c.dat("horse.3", lambda: lat(T(), -1) if min(c.lay("horse.3")["P"][0::3]) < -.1 else T()); c.dat("horse.4", lambda: lat(T(), -1) if min(c.lay("horse.4")["P"][0::3]) < -.1 else T())

def than():
    B = Than(); bung = lambda P, N: tron(da(P, N), V3(.95, .74, .52), ss(-.06, -.17, P[:, 1]) * ss(.14, .05, np.abs(P[:, 0])) * ss(.62, .45, P[:, 2]) * .8); B.than([((0, .10, .225), (.245, .245, .230)), ((0, .05, .40), (.195, .200, .20)), ((0, -.01, .53), (.180, .180, .165))], bung, **th); B.L.append(ong([(0, -.02, .60), (0, -.05, .80)], [.150, .140], mau=bung, xuong="than", k=.10, **th))
    vo = lambda f, z0, z1: lambda P, N: tron(da(P, N), V3(*KEM), ss(z0, z1, f(P) + .02 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); B.chan([.082, .072, .060, .054, .056], [.112, .092, .068, .055, .056], vo(B.zt, .285, .300), vo(B.zc, .30, .315), **th); B.mong(.074, (.27, .17, .15)); D = []
    for (R, p), x in ((B.BT, "ban+"), (B.BC, "chan+")):      # fetlock fur
        for a in range(7): t = a / 7 * tau; D.append(tum(p + R @ A(sin(t) * .042, cos(t) * .042, .085), p + R @ A(sin(t) * .088, cos(t) * .088 - .005, .012), .030, mau=KEM, xuong=x, k=.012, **th))
    B.P += D
    for i in range(5): u = i / 4; B.L += bom([((0, .10 + .02 * i, .80 - .08 * i), ((.08, .18 + .03 * i, .76 - .09 * i)), ((.13 if i % 2 else -.13), .21 + .03 * i, .60 - .09 * i))], .055, BO, BO2, xuong="than")
    return B.xong()
if c.can("horse.da"): c.da(than())
def duoi():
    B = []; r = np.random.default_rng(3)
    for i in range(15): a = i * 2.4; q = .02 + .10 * sqrt_(i / 15); l = 1.16 - .30 * r.random(); x, y = cos(a) * q, sin(a) * q; B.append(((x * .3, y * .3, .02), (x * 1.5, y * 1.5, l * .52), (x * .9 + .03 * sin(i), y * .9, l)))
    return luoi([ong([(0, 0, -.05), (0, 0, .10)], [.055, .060], mau=H2, k=.04, **th)] + bom(B, .070, BO, BO2, k=.016), .0135, 3600)
if c.can("horse.duoi"): c.duoi(duoi())
def do_them(cc, g, i, m):
    if cc[0] > .8 and cc[1] > .7 and cc[2] > .6: return (0, .5)
c.tu_dong("horse", lop_mau((VAI_, .5)), bo=[f"horse.{i}" for i in range(6, 15)] if not c.chi or 1 else [])
# Iron Horse: the previously remodeled shape (horse.py) is the base, new details built here
def sat(M, to_=3.2, sau=.012):
    V, cc, e = M["v"], M["c"], M["e"]; d, i = o_vo(V + .05 * fbm(V, 4., 2)[:, None], to_, 7); vang = (cc[:, 0] > .55) & (cc[:, 1] > .40) & (cc[:, 2] < cc[:, 0] * .62); s = (e.sum(1) < .25) & ~vang & (M["l"][:, 0] != 8); khe = ss(sau, sau * .3, d) * s; nen = tron(V3(.17, .17, .22), V3(.40, .42, .50), np.clip(.55 * i + .35 * (M["n"][:, 2] + 1) * .5 + .1, 0, 1)); M["c"] = np.where(s[:, None], tron(nen, V3(.95, .36, .08), khe), cc).astype(F); M["e"] = np.where(s[:, None], V3(.80, .24, .03) * khe[:, None] + V3(.012, .004, 0), e).astype(F); M["g"] = np.where(s[:, None], A(.90, .8), M["g"]).astype(F); M["l"] = np.where(s[:, None], A(KIM, .35), M["l"]); M["o"] = np.where(khe > .5, 0, M["o"]).astype(F); return M
def ngua_sat():
    f = lop_mau((KIM, .35))
    for i in range(18):
        k = f"nguasat.{i}"
        if not c.can(k): continue
        t, mn, tt, ph = (11000, 130, 3.0, .006) if i == 0 else (5000, 104, 4.4, .004) if i == 1 else (5200, 110, 4.6, .006) if i == 2 else (1900, 72, 4.6, .022) if i <= 11 else (700, 40, 5.0, .010)
        c.dat(k, sat(tu_nan(c.lay(k), f, tam=t, mn=mn, k=.34, gai=lambda P, ph=ph: ph + .004 * (fbm(P, 7., 3) - .5) - .014 * ss(.016, .0, o_vo(P + .05 * fbm(P, 4., 2)[:, None], tt, 7)[0]), ao=False), tt, .011))
ngua_sat()
c.nguoi("khiengkieu", da=(.92, .66, .48), dau=dict(toc=(.09, .06, .08), kieu="ngan", mo=.1, mat=(.36, .20, .10)), chan=("tran",), nam=1.)
c.tu_dong("coxe", lop_mau((GO_, .5), them=lambda k, g, i, m: (VAI_, .5) if k[0] > .7 and k[1] < .3 else None), tam=5200, mn=120)
# scenery
c.dat("horse.10", lambda: bui_tre(8, 5.6, (.86, .74, .32), (.55, .66, .24), h=1)); c.dat("horse.11", lambda: cay_da(3)); c.dat("horse.12", lambda: bui_cay((.34, .50, .18), (.62, .76, .30))); c.dat("horse.9", hoa_cuc); c.dat("horse.8", lambda: bui_co((.26, .46, .14), (.64, .82, .32), rong=.10))
c.dat("horse.7", lambda: chat_(c.lay("horse.7"), NCO, .5)); c.dat("horse.13", lambda: nui_(58, 8, (.42, .60, .28), (.72, .84, .44), 20, 2.2, 1, .15)); c.dat("horse.14", lambda: nui_(78, 27, (.38, .62, .50), (.66, .82, .88), 14, 3.4, 5, .9))
c.xong()
