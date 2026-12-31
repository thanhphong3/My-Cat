"""Remodel the code-built characters (toad, carp, Tễu, turtle, butterfly, wooden hand, Cat Official, book, rat head).
Base meshes come from the game (_tam/nan.json); each solid becomes a distance field, blended for seamless skin, plus per-creature bumps, with baked ambient occlusion.
blender -b --python extras.py -- coc ly ...   writes _tam/3d2/phu_<name>.json; bundle.py combines them."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import time
T_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_tam")

def tach(o, min_=True):
    """base mesh -> list of primitive pieces, duplicate vertices welded, with the count of open boundary loops"""
    P, N, C, E, G = (np.array(o[k], F).reshape(-1, n) for k, n in (("P", 3), ("N", 3), ("C", 3), ("E", 3), ("G", 2))); I = np.array(o["I"], int).reshape(-1, 3); M = o["M"] + [len(P)]; ra = []
    for a, b in zip(M, M[1:]):
        t = I[(I[:, 0] >= a) & (I[:, 0] < b)] - a; m = dict(v=P[a:b], n=N[a:b], c=np.clip(C[a:b], 0, 1), e=np.clip(E[a:b], 0, 1), g=np.clip(G[a:b], 0, 1), i=t, o=np.zeros(b - a, F)); goc = m
        if min_ and len(t) < 700: m = chia(m, 2 if len(t) < 260 else 1)
        u, k = np.unique(np.round(m["v"], 4), axis=0, return_inverse=True); k = k.ravel(); w = k[m["i"]]; w = w[(w[:, 0] != w[:, 1]) & (w[:, 1] != w[:, 2]) & (w[:, 0] != w[:, 2])]
        c = {}
        for x in w.tolist():
            for i in range(3): e = (x[i], x[(i + 1) % 3]); c[e] = c.get(e, 0) + 1
        bien = {x: y for (x, y) in c if (y, x) not in c}; vong = []; con = dict(bien)
        while con:
            d, x = con.popitem(); L = [d]
            while x in con: L.append(x); x = con.pop(x)
            vong.append(L)
        m.update(goc=goc, hv=u.astype(F), hi=w, vong=[L for L in vong if len(L) > 2]); ra.append(m)
    return ra

def chia(m, lan=1):
    """split each triangle into four, midpoints bulged along normals (Phong) so low-poly shapes become round; flat-faced shapes keep their form"""
    for _ in range(lan):
        V, N, I = m["v"], m["n"], m["i"]; _, dau, k = np.unique(np.round(V, 4), axis=0, return_index=True, return_inverse=True); k = k.ravel(); V = V[dau][k]; tb = np.zeros((k.max() + 1, 3)); np.add.at(tb, k, N); dem = np.bincount(k); Nw = (tb / np.maximum(np.linalg.norm(tb, axis=1), 1e-6)[:, None])[k].astype(F); tron = (np.linalg.norm(tb, axis=1) / dem > .985)[k].astype(F)[:, None]      # vertices on creases don't bulge, so both sides of the edge stay tight
        E = np.sort(np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, k = np.unique(E, axis=0, return_inverse=True); k = k.ravel(); a, b = u.T; q = (V[a] + V[b]) / 2; d = lambda i: ((q - V[i]) * Nw[i]).sum(1)[:, None] * Nw[i] * tron[i]; q2 = q - .75 * (d(a) + d(b)) / 2; n = N[a] + N[b]; l = np.linalg.norm(n, axis=1); n = np.where(l[:, None] > .2, n / np.maximum(l, 1e-6)[:, None], N[a]); t = len(I); x, y, z = (k[:t] + len(V), k[t:2 * t] + len(V), k[2 * t:] + len(V)); r = {"v": np.vstack([V, q2]).astype(F), "n": np.vstack([N, n]).astype(F), "i": np.vstack([np.stack(w, 1) for w in ((I[:, 0], x, z), (x, I[:, 1], y), (z, y, I[:, 2]), (x, y, z))])}
        for c in "ceg": r[c] = np.vstack([m[c], (m[c][a] + m[c][b]) / 2]).astype(F)
        r["o"] = np.zeros(len(r["v"]), F); m = r
    return m

def khoi_luoi(m, h, k, sac=False, **o):
    """turn a solid mesh piece into a block for nan.luoi(): distance interpolated from an OpenVDB grid, colour from the nearest point on the original mesh"""
    V, I = m["hv"], m["hi"]
    for L in m["vong"]:      # cap both ends of the tube
        c = len(V); V = np.vstack([V, V[L].mean(0)]); I = np.vstack([I, [[L[(j + 1) % len(L)], L[j], c] for j in range(len(L))]])
    if np.einsum("ij,ij->i", V[I[:, 0]], np.cross(V[I[:, 1]], V[I[:, 2]])).sum() < 0: I = I[:, ::-1]
    B = 7; lo = V.min(0) - (B + 1) * h; n = np.ceil((V.max(0) - lo) / h).astype(int) + B + 2; G = vdb.FloatGrid.createLevelSetFromPolygons(((V - lo) / h).astype(F), triangles=I.astype(np.uint32), halfWidth=float(B)); D = np.zeros(n, F); G.copyToArray(D); D *= h
    def f(P):
        q = (P - lo) / h; q2 = np.clip(q, 0, n - 1.001); xa = np.linalg.norm(q - q2, axis=1) * h; i = q2.astype(int); t = q2 - i; r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): r = r + D[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
        return (r + xa).astype(F)
    cay = BVHTree.FromPolygons(m["v"].tolist(), m["i"].tolist()); nho = {}
    def lay(P):
        key = (len(P), float(P.sum()))
        if key in nho: return nho[key]
        W = np.zeros((len(P), 3), F); J = np.zeros((len(P), 3), int); v = m["v"]
        for j, p in enumerate(P.tolist()):
            q, _, t, _ = cay.find_nearest(p); t = m["i"][t]; a, b, c = v[t]; q = np.array(q, F); e0, e1, e2 = b - a, c - a, q - a; d00, d01, d11, d20, d21 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; g = d00 * d11 - d01 * d01; y = (d11 * d20 - d01 * d21) / g if g > 1e-14 else 0; z = (d00 * d21 - d01 * d20) / g if g > 1e-14 else 0; W[j] = (1 - y - z, y, z); J[j] = t
        nho.clear(); nho[key] = (np.clip(W, 0, 1), J); return nho[key]
    bang = {}
    if sac:      # few-colour blocks: snap to the original palette so boundaries stay crisp
        for t in "ce": u = np.unique(np.round(m["goc"][t], 2), axis=0); bang[t] = u.astype(F) if 1 < len(u) <= 7 else None
    def mau(t):
        def f(P, N):
            W, J = lay(P); q = (m[t][J] * W[:, :, None]).sum(1); b = bang.get(t); return q if b is None else b[((q[:, None] - b[None]) ** 2).sum(2).argmin(1)]
        return f
    return Khoi(f, (V.min(0), V.max(0)), mau("c"), mau("e"), float(m["g"][:, 0].mean()), float(m["g"][:, 1].mean()), k, mem=max(.006, h * .35) if not sac else max(.003, h * .22), **o)

def nang(o, tam=3600, mn=84, k=.30, kmax=.14, gai=None, giu=None, min_giu=.0, bo=None, sua=None):
    """tam: triangle count for the blended part; mn: grid cells along the longest edge; k: blend relative to piece thickness; giu(m, i): which pieces to leave as is"""
    ms = tach(o); dac = []; roi = []
    for i, m in enumerate(ms):
        if bo and bo(m, i): continue
        kt = m["v"].max(0) - m["v"].min(0); la = len(m["vong"]) == 1 or len(m["vong"]) > 2; sang = m["e"].max() > .55; (roi if la or sang or kt.max() < min_giu or (giu and giu(m, i)) else dac).append(m)
    ra = []; tr = None
    if dac:      # boxes and pieces thinner than three grid cells stay crisp, not blended
        V = np.vstack([m["v"] for m in dac]); h = float((V.max(0) - V.min(0)).max()) / mn; be = lambda m: (np.sort(np.ptp(m["v"], 0))[0] if len(m["vong"]) != 2 else 2 * min(float(np.linalg.norm(m["hv"][L] - m["hv"][L].mean(0), axis=1).max()) for L in m["vong"])) < 3.2 * h
        them = [m for m in dac if len(m["goc"]["i"]) <= 24 or be(m)]; dac = [m for m in dac if not any(m is x for x in them)]; roi += them
    if dac:
        V = np.vstack([m["v"] for m in dac]); h = float((V.max(0) - V.min(0)).max()) / mn; L = []
        for m in dac: q = np.sort(m["v"].max(0) - m["v"].min(0)); day = q[0] if len(m["vong"]) != 2 else min(q[0], 2 * float(np.linalg.norm(m["hv"][m["vong"][0]] - m["hv"][m["vong"][0]].mean(0), axis=1).max())); L.append(khoi_luoi(m, h * .8 if day > 4 * h else max(day / 5, h * .3), max(h * .6, min(kmax, day * k))))
        M = luoi(L, h, tam, gai); sua and sua(M); ra.append(M); tr = L
    for m in roi:
        q = dict(m["goc"]) if len(m["vong"]) == 1 or len(m["goc"]["i"]) > 150 or len(m["goc"]["i"]) <= 24 else {x: m[x] for x in "vncegio"} if len(m["goc"]["i"]) > 60 and len(m["i"]) < 1200 else dict(m["goc"])
        if tr: d = truong(tr, q["v"] + q["n"] * h * 3); q["o"] = np.clip(1 - d / (h * 3), 0, 1) * .55
        ra.append(q)
    return gop(ra)

# ------------------------------------------------ per-creature bumps: function(P) -> bulge
def da_coc(P): d, i = o_vo(P, 3.4, 2); return .030 * (fbm(P, 2.2, 1) - .5) + np.where(i > .55, .036 * ss(.02, .15, d), 0) * ss(.2, .6, P[:, 2] + .5)
def mai_rua(P): d, i = o_vo(P, 1.6, 4); return .022 * np.sin(np.clip(d, 0, .5) * 38) * ss(.05, .3, P[:, 2]) + .03 * (fbm(P, 2.4, 3) - .5)
def van_go(P): return .016 * np.sin((P[:, 0] * 1.2 + P[:, 2] * .5 + .55 * fbm(P, 1.1, 5)) * 17) + .022 * (fbm(P, 1.6, 6) - .5)
def long_(P): return .040 * (nhieu(P * A(7, 2.6, 7), 1.35, 1) - .5)
def long_chuot(P): return .014 * (nhieu(P * A(11, 5, 8), 1.4, 1) - .5)
mat_ = lambda m, i: np.ptp(m["c"].sum(1)) > 1.1 and np.ptp(m["v"], 0).max() < 1.1      # the multicolour eye: keep crisp
nhe = lambda P: .010 * (fbm(P, 2.6, 2) - .5)

BAI = {
    "coc": {0: dict(tam=6200, mn=104, gai=da_coc, giu=mat_), 1: dict(tam=3000, gai=da_coc), 8: dict(tam=5600, mn=124, giu=mat_), "*": dict(tam=1300, mn=64, gai=lambda P: .030 * (fbm(P, 2.2, 1) - .5))},
    "ly": {0: dict(tam=6000, mn=130, gai=nhe, giu=lambda m, i: 2 <= i <= 81), "*": dict(tam=600, mn=64)},      # gold-rimmed scales stay individual
    "roi": {0: dict(tam=5200, mn=104, gai=nhe), 1: dict(tam=2400, mn=84), 2: dict(tam=3600, mn=90, gai=nhe), "*": dict(tam=900, mn=56, gai=lambda P: nhe(P) * .5)},
    "rua": {0: dict(tam=4600, mn=104, gai=lambda P: .5 * mai_rua(P)), 1: dict(tam=3800, mn=110, gai=mai_rua), 3: dict(tam=3800, mn=88, gai=lambda P: .6 * mai_rua(P)), "*": dict(tam=1400, mn=60, gai=lambda P: .6 * mai_rua(P))},
    "buom": {2: dict(tam=4200, mn=92, gai=long_), 3: dict(tam=3200, mn=100, gai=lambda P: .4 * long_(P))},
    "manh": {4: dict(tam=3000, mn=80, gai=van_go), 5: dict(tam=6000, mn=110, gai=van_go), "*": dict(tam=1300, mn=60, gai=lambda P: .6 * van_go(P))},
    "quan": {0: dict(tam=9600, mn=132, gai=lambda P: .35 * van_go(P)), 3: dict(tam=4600, mn=92, gai=nhe), "*": dict(tam=640, mn=56)},
    "rat": {0: dict(tam=5600, mn=108, gai=long_chuot), 1: dict(tam=1300, mn=64)},
}
def xuat(ten):
    S = {o["k"]: o for o in json.load(open(os.path.join(T_, "nan.json"))) if o["k"].split(".")[0] == ten}; K = Kho(); L = {}; ra = {}; t = time.time(); nho = {}
    for k, o in S.items():
        i = int(k.split(".")[1]); b = BAI[ten]; c = b.get(i, b.get("*"))
        if c is None or ten == "quan" and i in (1, 2, 5, 7, 6, 8): continue
        x = hash(str(o["P"][:300]) + str(o["C"][:60]))
        if x in nho: L[k] = [len(o["P"]) // 3, nho[x][0]]; ra[k] = nho[x][1]; continue      # identical blocks share data
        try: m = nang(o, **c)
        except Exception as e: print("BỎ", k, repr(e)[:160]); continue
        if not np.isfinite(m["v"]).all(): print("NAN", k); continue
        ra[k] = m; r = K.them(m); nho[x] = (r, m); L[k] = [len(o["P"]) // 3, r]
    json.dump(dict(L=L, buf=K.xong()), open(os.path.join(T_, "3d2", f"phu_{ten}.json"), "w")); print("PHU", ten, len(L), "khối", K.dinh, "đỉnh", K.tam, "tam giác", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s"); return ra
if __name__ == "__main__":
    for t in sys.argv[sys.argv.index("--") + 1:]: xuat(t)
