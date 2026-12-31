"""Giáp Uyên and Đăng Long remodelled: stone blocks, the dragon head takes its shape from the head model set (_tam/mohinh_truoc.js), blended and carved with detail; crab legs, claw fingers and lantern segments modelled anew."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extras import *; import extras
DA, DAT, TIM = (.31, .35, .45), (.21, .24, .32), (.56, .26, .65)
def goi_khoi(m):
    """old mesh -> base-block format like nan.json, each connected piece is one block"""
    P = manh(m); o = dict(P=[], N=[], C=[], E=[], G=[], I=[], M=[]); b = 0
    for q in P: o["M"].append(b); o["P"] += q["v"].ravel().tolist(); o["N"] += q["n"].ravel().tolist(); o["C"] += q["c"].ravel().tolist(); o["E"] += q["e"].ravel().tolist(); o["G"] += q["g"].ravel().tolist(); o["I"] += (q["i"] + b).ravel().tolist(); b += len(q["v"])
    return o
def via_da(P):      # rock ledges: Voronoi plates with deep cracks, rough surface
    d, i = o_vo(P + .25 * fbm(P, 1.3, 9)[:, None], .95, 3); return -.12 * ss(.16, .0, d) + .11 * (i - .5) * ss(.05, .3, d) + .10 * (fbm(P, 1.7, 7) - .5)
def via_nho(P): d, i = o_vo(P, 2.0, 5); return -.05 * ss(.09, 0, d) + .05 * (i - .5) * ss(.02, .15, d) + .05 * (fbm(P, 2.6, 7) - .5)
def via_chan(P): d, i = o_vo(P * A(1, 1, .55), 1.5, 5); return -.030 * ss(.10, 0, d) + .030 * (fbm(P, 2.2, 7) - .5)      # leg shells smoother, fewer ledges
def ke_nut(M, g, sau=.12): x = np.clip(-g(M["v"]) / sau, 0, 1); M["o"] = np.clip(M["o"] * .85 + .26 * x, 0, .85); M["c"] = np.clip(M["c"] * (1.14 - .26 * x)[:, None] * (.92 + .16 * fbm(M["v"], 1.1, 3))[:, None], 0, 1)

def chan(s):
    H, G, O, M_ = (0, 0, 0), (1.5, 0, 1.1), (2.3, 0, -.5), (2.7, 0, -3.5); q = dict(mau=lambda P, N: np.array(DA, F) * (.75 + .5 * ss(-3.4, .8, P[:, 2]))[:, None], bong=.45, vien=.7)
    L = [ong([H, (.75, 0, .72), G], [.36, .44, .40], k=.12, **q), bau(G, (.46, .44, .44), k=.14, **q), ong([G, (2.02, 0, .30), O], [.40, .46, .36], k=.10, **q), bau(O, (.36, .36, .40), k=.10, **q), ongcong([O, (2.52, 0, -1.5), (2.68, 0, -2.6), M_], [.34, .27, .17, .03], k=.10, **q)]
    for a, b, r in (((1.55, 0, 1.35), (1.95, 0, 2.05), .20), ((2.50, 0, -.35), (3.02, 0, .10), .16), ((.8, .30, .95), (.95, .62, 1.35), .13), ((.8, -.30, .95), (.95, -.62, 1.35), .13)): L.append(tum(a, b, r, mau=DAT, bong=.5, vien=.7, k=.07))
    for t in (.25, .5, .75): p = lerp(A(*O), A(*M_), t); L.append(tum(tuple(p + A(.12, 0, .1)), tuple(p + A(.52 - .22 * t, 0, .10)), .12, mau=DAT, k=.05))      # spines along the shin
    m = luoi(L, .075, 1700, via_chan); ke_nut(m, via_chan, .04); return m if s > 0 else doi(m, s=(-1, 1, 1))
def kep(m0, u):
    """claw finger: keeps the old shape, adds serrations on the inner edge; u: -1 lower finger, 1 upper finger"""
    lo, hi = m0["v"].min(0), m0["v"].max(0); y0, y1 = hi[1], lo[1]; D = y1 - y0; kh = []
    zt = lambda t: float(np.mean([m0["v"][np.argsort(np.abs(m0["v"][:, 1] - (y0 + D * t)))[:10], 2].min() if u > 0 else m0["v"][np.argsort(np.abs(m0["v"][:, 1] - (y0 + D * t)))[:10], 2].max()]))
    for i, t in enumerate((.18, .33, .48, .62, .75)): z = zt(t); kh.append(tum((0, y0 + D * t, z + u * .10), (0, y0 + D * (t + .03), z - u * (.26 - .03 * i)), .15 - .015 * i, mau=(.62, .60, .66), bong=.8, vien=.8, k=.04))
    o = goi_khoi(m0); L = [khoi_luoi(m, .05, .08) for m in tach(o)]; m = luoi(L + kh, .062, 1100, via_nho); ke_nut(m, via_nho, .05); return m
def cua():
    D = goc_cu()["cua"]; K = Kho(); no = []; M = {}
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None)
        if m:
            c = cu(D, n)
            if n.startswith("ChanCua"): r = chan(-1 if n[7] == "-" else 1)
            elif n.startswith("Kep"): r = kep(c, -1 if n.endswith("-1") else 1)
            elif n == "LoiGian": r = c
            elif n.startswith("TayCua"): r = gop([nang(goi_khoi(p), tam=t, mn=70, gai=via_nho, sua=lambda M: ke_nut(M, via_nho, .05)) if t else p for p in manh(c) for t in ({0: 1300, 1: 1500, 2: 3200}[0 if p["v"][:, 1].mean() > -.5 else 1 if p["v"][:, 1].mean() > -1.6 else 2] if len(p["v"]) > 100 else 0,)])
            else:
                ms = manh(c)
                for p in ms:      # crab brow: pushed forward and painted dark to stand out on the stone
                    if 200 < len(p["v"]) < 270 and p["v"][:, 1].mean() < -2.5: p["v"] = p["v"] + A(0, -.24, .05); p["c"] = p["c"] * .55
                r = nang(goi_khoi(gop(ms)), tam=11500, mn=128, k=.16, kmax=.22, gai=via_da, giu=lambda m, i: len(m["goc"]["v"]) < 70 or m["e"].max() > .2 or (m["v"][:, 1].mean() < -2.5 and np.ptp(m["v"], 0).max() < 1), sua=lambda M: ke_nut(M, via_da))
            M[n] = r; q["m"] = K.them(r)
        no.append(q)
    return dict(f=2, nodes=no, buf=K.xong()), K, M

DO_RONG = np.array((.84, .19, .17), F)
def la_do(m, P=None): return np.abs(m["c"].mean(0) - DO_RONG).max() < .06
def vay_rong(P):      # small scales along the cheeks and nape
    x, y, z = P.T; v = (y + 2) / .19; o = np.floor(v); a = np.arctan2(np.abs(x), z) * 4.2 + .5 * (o % 2); fu = a - np.floor(a) - .5; fv = v - o; b = ss(.64, .42, np.sqrt(fu ** 2 * 1.1 + (fv - .1) ** 2)); return .026 * (b - .5) * ss(-.75, -.35, y)
def dot():
    """lantern segment: red paper body stretched over twelve ribs, two gilded rims"""
    VA, D_, SAM = np.array((.98, .72, .30), F), np.array((.90, .27, .17), F), np.array((.62, .10, .09), F)
    mui = lambda w: np.abs(np.sin(w * tau * 6))      # 0 right at the bamboo rib, 1 in the middle of the paper panel
    def f(u, w): a = w * tau; y = -.50 + 1.0 * u; g = np.sin(pi * np.clip(.13 + .74 * u, 0, 1)) ** .62; r = .82 * g * (1 - .17 * (1 - mui(w) ** .75) * np.maximum(0, np.sin(pi * u)) ** .6); return np.stack([np.sin(a) * r, y, np.cos(a) * r * .98], 1)
    m = mat_cong(f, 10, 60, lambda P, N, u, w: lerp(SAM, D_, ss(.05, .75, mui(w))[:, None]), lambda P, N, u, w: np.array((.36, .13, .06), F) * (ss(.05, .9, mui(w)) * (1.12 - .5 * np.abs(u - .5) * 2) + .05)[:, None], .6, .8)
    if (m["n"] * (m["v"] * A(1, 0, 1))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    m["o"] = np.clip(.35 * np.clip(np.abs(m["v"][:, 1]) / .5, 0, 1) ** 3 + .5 * ss(.80, .66, np.hypot(m["v"][:, 0], m["v"][:, 2])) * (np.abs(m["v"][:, 1]) < .4), 0, .85); return m
def rong():
    D = goc_cu()["rong"]; K = Kho(); no = []; M = {}
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None)
        if m:
            c = cu(D, n)
            if n == "Dau": r = nang(goi_khoi(c), tam=10500, mn=128, k=.22, kmax=.10, gai=lambda P: vay_rong(P) + .012 * (fbm(P, 2.2, 1) - .5), giu=lambda m, i: len(m["goc"]["v"]) <= 24 or m["c"].max() < .4)
            elif n == "Ham": r = nang(goi_khoi(c), tam=2200, mn=80, k=.2, giu=lambda m, i: len(m["goc"]["v"]) <= 24)
            elif n == "Dot": r = gop([dot()] + [nang(goi_khoi(p), tam=260, mn=36) if len(p["v"]) > 60 else {k: p[k] for k in "vncegio"} for p in manh(c) if len(p["v"]) < 300])
            elif n == "Duoi": r = nang(goi_khoi(c), tam=900, mn=60, giu=lambda m, i: len(m["goc"]["v"]) <= 24)
            else: r = c
            M[n] = r; q["m"] = K.them(r)
        no.append(q)
    return dict(f=2, nodes=no, buf=K.xong()), K, M
if __name__ == "__main__":
    for t in sys.argv[sys.argv.index("--") + 1:]:
        s = time.time(); d, K, M = globals()[t](); json.dump(d, open(os.path.join(T_, "3d2", t + ".json"), "w")); print("BOSS", t, K.dinh, K.tam, round(len(K.b) / 1e6, 2), "MB", round(time.time() - s, 1), "s", {k: len(m["i"]) for k, m in M.items()})
