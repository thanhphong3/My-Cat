"""Giáp Uyên and Đăng Long remodelled: stone blocks, the dragon head takes its shape from the head model set (_temp/models_previous.js), blended and carved with detail; crab legs, claw fingers and lantern segments modelled anew."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extras import *; import extras
CINE, LAND2, PURPLE_C = (.31, .35, .45), (.21, .24, .32), (.56, .26, .65)
def call_block(m):
    """old mesh -> base-block format like sculpt.json, each connected piece is one block"""
    P = shard(m); o = dict(P=[], N=[], C=[], E=[], G=[], I=[], M=[]); b = 0
    for q in P: o["M"].append(b); o["P"] += q["v"].ravel().tolist(); o["N"] += q["n"].ravel().tolist(); o["C"] += q["c"].ravel().tolist(); o["E"] += q["e"].ravel().tolist(); o["G"] += q["g"].ravel().tolist(); o["I"] += (q["i"] + b).ravel().tolist(); b += len(q["v"])
    return o
def stone_curb(P):      # rock ledges: Voronoi plates with deep cracks, rough surface
    d, i = voronoi(P + .25 * fbm(P, 1.3, 9)[:, None], .95, 3); return -.12 * ss(.16, .0, d) + .11 * (i - .5) * ss(.05, .3, d) + .10 * (fbm(P, 1.7, 7) - .5)
def small_curb(P): d, i = voronoi(P, 2.0, 5); return -.05 * ss(.09, 0, d) + .05 * (i - .5) * ss(.02, .15, d) + .05 * (fbm(P, 2.6, 7) - .5)
def leg_edge(P): d, i = voronoi(P * A(1, 1, .55), 1.5, 5); return -.030 * ss(.10, 0, d) + .030 * (fbm(P, 2.2, 7) - .5)      # leg shells smoother, fewer ledges
def ke_nut(M, g, depth_=.12): x = np.clip(-g(M["v"]) / depth_, 0, 1); M["o"] = np.clip(M["o"] * .85 + .26 * x, 0, .85); M["c"] = np.clip(M["c"] * (1.14 - .26 * x)[:, None] * (.92 + .16 * fbm(M["v"], 1.1, 3))[:, None], 0, 1)

def leg(s):
    H, G, O, M_ = (0, 0, 0), (1.5, 0, 1.1), (2.3, 0, -.5), (2.7, 0, -3.5); q = dict(color2=lambda P, N: np.array(CINE, F) * (.75 + .5 * ss(-3.4, .8, P[:, 2]))[:, None], shine=.45, outline=.7)
    L = [pipe([H, (.75, 0, .72), G], [.36, .44, .40], k=.12, **q), blob(G, (.46, .44, .44), k=.14, **q), pipe([G, (2.02, 0, .30), O], [.40, .46, .36], k=.10, **q), blob(O, (.36, .36, .40), k=.10, **q), curved_tube([O, (2.52, 0, -1.5), (2.68, 0, -2.6), M_], [.34, .27, .17, .03], k=.10, **q)]
    for a, b, r in (((1.55, 0, 1.35), (1.95, 0, 2.05), .20), ((2.50, 0, -.35), (3.02, 0, .10), .16), ((.8, .30, .95), (.95, .62, 1.35), .13), ((.8, -.30, .95), (.95, -.62, 1.35), .13)): L.append(tum(a, b, r, color2=LAND2, shine=.5, outline=.7, k=.07))
    for t in (.25, .5, .75): p = lerp(A(*O), A(*M_), t); L.append(tum(tuple(p + A(.12, 0, .1)), tuple(p + A(.52 - .22 * t, 0, .10)), .12, color2=LAND2, k=.05))      # spines along the shin
    m = mesh_grid(L, .075, 1700, leg_edge); ke_nut(m, leg_edge, .04); return m if s > 0 else dual2(m, s=(-1, 1, 1))
def pinch(m0, u):
    """claw finger: keeps the old shape, adds serrations on the inner edge; u: -1 lower finger, 1 upper finger"""
    gust, hi = m0["v"].min(0), m0["v"].max(0); y0, y1 = hi[1], gust[1]; D = y1 - y0; kh = []
    zt = lambda t: float(np.mean([m0["v"][np.argsort(np.abs(m0["v"][:, 1] - (y0 + D * t)))[:10], 2].min() if u > 0 else m0["v"][np.argsort(np.abs(m0["v"][:, 1] - (y0 + D * t)))[:10], 2].max()]))
    for i, t in enumerate((.18, .33, .48, .62, .75)): z = zt(t); kh.append(tum((0, y0 + D * t, z + u * .10), (0, y0 + D * (t + .03), z - u * (.26 - .03 * i)), .15 - .015 * i, color2=(.62, .60, .66), shine=.8, outline=.8, k=.04))
    o = call_block(m0); L = [mesh_block(m, .05, .08) for m in splitGeo(o)]; m = mesh_grid(L + kh, .062, 1100, small_curb); ke_nut(m, small_curb, .05); return m
def crab():
    D = old_root()["crab"]; K = Store(); rage = []; M = {}
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None)
        if m:
            c = prev2(D, n)
            if n.startswith("CrabLeg"): r = leg(-1 if n[7] == "-" else 1)
            elif n.startswith("Pincer"): r = pinch(c, -1 if n.endswith("-1") else 1)
            elif n == "AngerCore": r = c
            elif n.startswith("CrabArm"): r = merge([upgrade_(call_block(p), faces_=t, mn=70, spikes=small_curb, bark=lambda M: ke_nut(M, small_curb, .05)) if t else p for p in shard(c) for t in ({0: 1300, 1: 1500, 2: 3200}[0 if p["v"][:, 1].mean() > -.5 else 1 if p["v"][:, 1].mean() > -1.6 else 2] if len(p["v"]) > 100 else 0,)])
            else:
                ms = shard(c)
                for p in ms:      # crab brow: pushed forward and painted dark to stand out on the stone
                    if 200 < len(p["v"]) < 270 and p["v"][:, 1].mean() < -2.5: p["v"] = p["v"] + A(0, -.24, .05); p["c"] = p["c"] * .55
                r = upgrade_(call_block(merge(ms)), faces_=11500, mn=128, k=.16, kmax=.22, spikes=stone_curb, hold2=lambda m, i: len(m["rootNode"]["v"]) < 70 or m["e"].max() > .2 or (m["v"][:, 1].mean() < -2.5 and np.ptp(m["v"], 0).max() < 1), bark=lambda M: ke_nut(M, stone_curb))
            M[n] = r; q["m"] = K.addFoe(r)
        rage.append(q)
    return dict(f=2, nodes=rage, buf=K.rush()), K, M

WIDTH = np.array((.84, .19, .17), F)
def red_leaf(m, P=None): return np.abs(m["c"].mean(0) - WIDTH).max() < .06
def dragon_skirt(P):      # small scales along the cheeks and nape
    x, y, z = P.T; v = (y + 2) / .19; o = np.floor(v); a = np.arctan2(np.abs(x), z) * 4.2 + .5 * (o % 2); fu = a - np.floor(a) - .5; fv = v - o; b = ss(.64, .42, np.sqrt(fu ** 2 * 1.1 + (fv - .1) ** 2)); return .026 * (b - .5) * ss(-.75, -.35, y)
def dot():
    """lantern segment: red paper body stretched over twelve ribs, two gilded rims"""
    VA, DEPTH_, SAM = np.array((.98, .72, .30), F), np.array((.90, .27, .17), F), np.array((.62, .10, .09), F)
    nose = lambda w: np.abs(np.sin(w * tau * 6))      # 0 right at the bamboo rib, 1 in the middle of the paper panel
    def f(u, w): a = w * tau; y = -.50 + 1.0 * u; g = np.sin(pi * np.clip(.13 + .74 * u, 0, 1)) ** .62; r = .82 * g * (1 - .17 * (1 - nose(w) ** .75) * np.maximum(0, np.sin(pi * u)) ** .6); return np.stack([np.sin(a) * r, y, np.cos(a) * r * .98], 1)
    m = curved_eye(f, 10, 60, lambda P, N, u, w: lerp(SAM, DEPTH_, ss(.05, .75, nose(w))[:, None]), lambda P, N, u, w: np.array((.36, .13, .06), F) * (ss(.05, .9, nose(w)) * (1.12 - .5 * np.abs(u - .5) * 2) + .05)[:, None], .6, .8)
    if (m["n"] * (m["v"] * A(1, 0, 1))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    m["o"] = np.clip(.35 * np.clip(np.abs(m["v"][:, 1]) / .5, 0, 1) ** 3 + .5 * ss(.80, .66, np.hypot(m["v"][:, 0], m["v"][:, 2])) * (np.abs(m["v"][:, 1]) < .4), 0, .85); return m
def lanternDragon():
    D = old_root()["lanternDragon"]; K = Store(); rage = []; M = {}
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None)
        if m:
            c = prev2(D, n)
            if n == "Head": r = upgrade_(call_block(c), faces_=10500, mn=128, k=.22, kmax=.10, spikes=lambda P: dragon_skirt(P) + .012 * (fbm(P, 2.2, 1) - .5), hold2=lambda m, i: len(m["rootNode"]["v"]) <= 24 or m["c"].max() < .4)
            elif n == "Jaw": r = upgrade_(call_block(c), faces_=2200, mn=80, k=.2, hold2=lambda m, i: len(m["rootNode"]["v"]) <= 24)
            elif n == "Dot": r = merge([dot()] + [upgrade_(call_block(p), faces_=260, mn=36) if len(p["v"]) > 60 else {k: p[k] for k in "vncegio"} for p in shard(c) if len(p["v"]) < 300])
            elif n == "Tail": r = upgrade_(call_block(c), faces_=900, mn=60, hold2=lambda m, i: len(m["rootNode"]["v"]) <= 24)
            else: r = c
            M[n] = r; q["m"] = K.addFoe(r)
        rage.append(q)
    return dict(f=2, nodes=rage, buf=K.rush()), K, M
if __name__ == "__main__":
    for t in sys.argv[sys.argv.index("--") + 1:]:
        s = time.time(); d, K, M = globals()[t](); json.dump(d, open(os.path.join(T_, "3d2", t + ".json"), "w")); print("BOSS", t, K.peak2, K.faces_, round(len(K.b) / 1e6, 2), "MB", round(time.time() - s, 1), "s", {k: len(m["i"]) for k, m in M.items()})
