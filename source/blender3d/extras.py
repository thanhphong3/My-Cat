"""Remodel the code-built characters (toad, carp, Tễu, turtle, butterfly, wooden hand, Cat Official, book, rat head).
Base meshes come from the game (_temp/sculpt.json); each solid becomes a distance field, blended for seamless skin, plus per-creature bumps, with baked ambient occlusion.
blender -b --python extras.py -- toad carp ...   writes _temp/3d2/extra_<name>.json; bundle.py combines them."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import time
T_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_temp")

def splitGeo(o, min_=True):
    """base mesh -> list of primitive pieces, duplicate vertices welded, with the count of open boundary loops"""
    P, N, C, E, G = (np.array(o[k], F).reshape(-1, n) for k, n in (("P", 3), ("N", 3), ("C", 3), ("E", 3), ("G", 2))); I = np.array(o["I"], int).reshape(-1, 3); M = o["M"] + [len(P)]; out_ = []
    for a, b in zip(M, M[1:]):
        t = I[(I[:, 0] >= a) & (I[:, 0] < b)] - a; m = dict(v=P[a:b], n=N[a:b], c=np.clip(C[a:b], 0, 1), e=np.clip(E[a:b], 0, 1), g=np.clip(G[a:b], 0, 1), i=t, o=np.zeros(b - a, F)); rootNode = m
        if min_ and len(t) < 700: m = divide(m, 2 if len(t) < 260 else 1)
        u, k = np.unique(np.round(m["v"], 4), axis=0, return_inverse=True); k = k.ravel(); w = k[m["i"]]; w = w[(w[:, 0] != w[:, 1]) & (w[:, 1] != w[:, 2]) & (w[:, 0] != w[:, 2])]
        c = {}
        for x in w.tolist():
            for i in range(3): e = (x[i], x[(i + 1) % 3]); c[e] = c.get(e, 0) + 1
        morph = {x: y for (x, y) in c if (y, x) not in c}; hoop = []; animal = dict(morph)
        while animal:
            d, x = animal.popitem(); L = [d]
            while x in animal: L.append(x); x = animal.pop(x)
            hoop.append(L)
        m.update(rootNode=rootNode, hv=u.astype(F), hi=w, hoop=[L for L in hoop if len(L) > 2]); out_.append(m)
    return out_

def divide(m, tumble=1):
    """split each triangle into four, midpoints bulged along normals (Phong) so low-poly shapes become round; flat-faced shapes keep their form"""
    for _ in range(tumble):
        V, N, I = m["v"], m["n"], m["i"]; _, head2, k = np.unique(np.round(V, 4), axis=0, return_index=True, return_inverse=True); k = k.ravel(); V = V[head2][k]; tb = np.zeros((k.max() + 1, 3)); np.add.at(tb, k, N); tally = np.bincount(k); Nw = (tb / np.maximum(np.linalg.norm(tb, axis=1), 1e-6)[:, None])[k].astype(F); mix_ = (np.linalg.norm(tb, axis=1) / tally > .985)[k].astype(F)[:, None]      # vertices on creases don't bulge, so both sides of the edge stay tight
        E = np.sort(np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, k = np.unique(E, axis=0, return_inverse=True); k = k.ravel(); a, b = u.T; q = (V[a] + V[b]) / 2; d = lambda i: ((q - V[i]) * Nw[i]).sum(1)[:, None] * Nw[i] * mix_[i]; q2 = q - .75 * (d(a) + d(b)) / 2; n = N[a] + N[b]; l = np.linalg.norm(n, axis=1); n = np.where(l[:, None] > .2, n / np.maximum(l, 1e-6)[:, None], N[a]); t = len(I); x, y, z = (k[:t] + len(V), k[t:2 * t] + len(V), k[2 * t:] + len(V)); r = {"v": np.vstack([V, q2]).astype(F), "n": np.vstack([N, n]).astype(F), "i": np.vstack([np.stack(w, 1) for w in ((I[:, 0], x, z), (x, I[:, 1], y), (z, y, I[:, 2]), (x, y, z))])}
        for c in "ceg": r[c] = np.vstack([m[c], (m[c][a] + m[c][b]) / 2]).astype(F)
        r["o"] = np.zeros(len(r["v"]), F); m = r
    return m

def mesh_block(m, h, k, choke=False, **o):
    """turn a solid mesh piece into a block for sculpt.mesh_grid(): distance interpolated from an OpenVDB grid, colour from the nearest point on the original mesh"""
    V, I = m["hv"], m["hi"]
    for L in m["hoop"]:      # cap both ends of the tube
        c = len(V); V = np.vstack([V, V[L].mean(0)]); I = np.vstack([I, [[L[(j + 1) % len(L)], L[j], c] for j in range(len(L))]])
    if np.einsum("ij,ij->i", V[I[:, 0]], np.cross(V[I[:, 1]], V[I[:, 2]])).sum() < 0: I = I[:, ::-1]
    B = 7; gust = V.min(0) - (B + 1) * h; n = np.ceil((V.max(0) - gust) / h).astype(int) + B + 2; G = vdb.FloatGrid.createLevelSetFromPolygons(((V - gust) / h).astype(F), triangles=I.astype(np.uint32), halfWidth=float(B)); D = np.zeros(n, F); G.copyToArray(D); D *= h
    def f(P):
        q = (P - gust) / h; q2 = np.clip(q, 0, n - 1.001); far_ = np.linalg.norm(q - q2, axis=1) * h; i = q2.astype(int); t = q2 - i; r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): r = r + D[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
        return (r + far_).astype(F)
    tree = BVHTree.FromPolygons(m["v"].tolist(), m["i"].tolist()); small_ = {}
    def jolt(P):
        key = (len(P), float(P.sum()))
        if key in small_: return small_[key]
        W = np.zeros((len(P), 3), F); J = np.zeros((len(P), 3), int); v = m["v"]
        for j, p in enumerate(P.tolist()):
            q, _, t, _ = tree.find_nearest(p); t = m["i"][t]; a, b, c = v[t]; q = np.array(q, F); e0, e1, e2 = b - a, c - a, q - a; d00, d01, d11, d20, d21 = e0 @ e0, e0 @ e1, e1 @ e1, e2 @ e0, e2 @ e1; g = d00 * d11 - d01 * d01; y = (d11 * d20 - d01 * d21) / g if g > 1e-14 else 0; z = (d00 * d21 - d01 * d20) / g if g > 1e-14 else 0; W[j] = (1 - y - z, y, z); J[j] = t
        small_.clear(); small_[key] = (np.clip(W, 0, 1), J); return small_[key]
    ice = {}
    if choke:      # few-colour blocks: snap to the original palette so boundaries stay crisp
        for t in "ce": u = np.unique(np.round(m["rootNode"][t], 2), axis=0); ice[t] = u.astype(F) if 1 < len(u) <= 7 else None
    def color2(t):
        def f(P, N):
            W, J = jolt(P); q = (m[t][J] * W[:, :, None]).sum(1); b = ice.get(t); return q if b is None else b[((q[:, None] - b[None]) ** 2).sum(2).argmin(1)]
        return f
    return Block(f, (V.min(0), V.max(0)), color2("c"), color2("e"), float(m["g"][:, 0].mean()), float(m["g"][:, 1].mean()), k, mem=max(.006, h * .35) if not choke else max(.003, h * .22), **o)

def upgrade_(o, faces_=3600, mn=84, k=.30, kmax=.14, spikes=None, hold2=None, min_giu=.0, slam=None, bark=None):
    """faces_: triangle count for the blended part; mn: grid cells along the longest edge; k: blend relative to piece thickness; hold2(m, i): which pieces to leave as is"""
    ms = splitGeo(o); solid = []; puppet = []
    for i, m in enumerate(ms):
        if slam and slam(m, i): continue
        timer = m["v"].max(0) - m["v"].min(0); leaf_ = len(m["hoop"]) == 1 or len(m["hoop"]) > 2; glow2 = m["e"].max() > .55; (puppet if leaf_ or glow2 or timer.max() < min_giu or (hold2 and hold2(m, i)) else solid).append(m)
    out_ = []; tr = None
    if solid:      # boxes and pieces thinner than three grid cells stay crisp, not blended
        V = np.vstack([m["v"] for m in solid]); h = float((V.max(0) - V.min(0)).max()) / mn; be = lambda m: (np.sort(np.ptp(m["v"], 0))[0] if len(m["hoop"]) != 2 else 2 * min(float(np.linalg.norm(m["hv"][L] - m["hv"][L].mean(0), axis=1).max()) for L in m["hoop"])) < 3.2 * h
        addFoe = [m for m in solid if len(m["rootNode"]["i"]) <= 24 or be(m)]; solid = [m for m in solid if not any(m is x for x in addFoe)]; puppet += addFoe
    if solid:
        V = np.vstack([m["v"] for m in solid]); h = float((V.max(0) - V.min(0)).max()) / mn; L = []
        for m in solid: q = np.sort(m["v"].max(0) - m["v"].min(0)); thread = q[0] if len(m["hoop"]) != 2 else min(q[0], 2 * float(np.linalg.norm(m["hv"][m["hoop"][0]] - m["hv"][m["hoop"][0]].mean(0), axis=1).max())); L.append(mesh_block(m, h * .8 if thread > 4 * h else max(thread / 5, h * .3), max(h * .6, min(kmax, thread * k))))
        M = mesh_grid(L, h, faces_, spikes); bark and bark(M); out_.append(M); tr = L
    for m in puppet:
        q = dict(m["rootNode"]) if len(m["hoop"]) == 1 or len(m["rootNode"]["i"]) > 150 or len(m["rootNode"]["i"]) <= 24 else {x: m[x] for x in "vncegio"} if len(m["rootNode"]["i"]) > 60 and len(m["i"]) < 1200 else dict(m["rootNode"])
        if tr: d = field_(tr, q["v"] + q["n"] * h * 3); q["o"] = np.clip(1 - d / (h * 3), 0, 1) * .55
        out_.append(q)
    return merge(out_)

# ------------------------------------------------ per-creature bumps: function(P) -> bulge
def toad_skin(P): d, i = voronoi(P, 3.4, 2); return .030 * (fbm(P, 2.2, 1) - .5) + np.where(i > .55, .036 * ss(.02, .15, d), 0) * ss(.2, .6, P[:, 2] + .5)
def turtle_shell(P): d, i = voronoi(P, 1.6, 4); return .022 * np.sin(np.clip(d, 0, .5) * 38) * ss(.05, .3, P[:, 2]) + .03 * (fbm(P, 2.4, 3) - .5)
def wood_grain(P): return .016 * np.sin((P[:, 0] * 1.2 + P[:, 2] * .5 + .55 * fbm(P, 1.1, 5)) * 17) + .022 * (fbm(P, 1.6, 6) - .5)
def fur_(P): return .040 * (many(P * A(7, 2.6, 7), 1.35, 1) - .5)
def rat_fur(P): return .014 * (many(P * A(11, 5, 8), 1.4, 1) - .5)
lost_ = lambda m, i: np.ptp(m["c"].sum(1)) > 1.1 and np.ptp(m["v"], 0).max() < 1.1      # the multicolour eye: keep crisp
light2 = lambda P: .010 * (fbm(P, 2.6, 2) - .5)

LESSONS = {
    "toad": {0: dict(faces_=6200, mn=104, spikes=toad_skin, hold2=lost_), 1: dict(faces_=3000, spikes=toad_skin), 8: dict(faces_=5600, mn=124, hold2=lost_), "*": dict(faces_=1300, mn=64, spikes=lambda P: .030 * (fbm(P, 2.2, 1) - .5))},
    "ly": {0: dict(faces_=6000, mn=130, spikes=light2, hold2=lambda m, i: 2 <= i <= 81), "*": dict(faces_=600, mn=64)},      # gold-rimmed scales stay individual
    "puppet": {0: dict(faces_=5200, mn=104, spikes=light2), 1: dict(faces_=2400, mn=84), 2: dict(faces_=3600, mn=90, spikes=light2), "*": dict(faces_=900, mn=56, spikes=lambda P: light2(P) * .5)},
    "turtle": {0: dict(faces_=4600, mn=104, spikes=lambda P: .5 * turtle_shell(P)), 1: dict(faces_=3800, mn=110, spikes=turtle_shell), 3: dict(faces_=3800, mn=88, spikes=lambda P: .6 * turtle_shell(P)), "*": dict(faces_=1400, mn=60, spikes=lambda P: .6 * turtle_shell(P))},
    "moth": {2: dict(faces_=4200, mn=92, spikes=fur_), 3: dict(faces_=3200, mn=100, spikes=lambda P: .4 * fur_(P))},
    "shard": {4: dict(faces_=3000, mn=80, spikes=wood_grain), 5: dict(faces_=6000, mn=110, spikes=wood_grain), "*": dict(faces_=1300, mn=60, spikes=lambda P: .6 * wood_grain(P))},
    "pants": {0: dict(faces_=9600, mn=132, spikes=lambda P: .35 * wood_grain(P)), 3: dict(faces_=4600, mn=92, spikes=light2), "*": dict(faces_=640, mn=56)},
    "rat": {0: dict(faces_=5600, mn=108, spikes=rat_fur), 1: dict(faces_=1300, mn=64)},
}
def export_(name_):
    S = {o["k"]: o for o in json.load(open(os.path.join(T_, "sculpt.json"))) if o["k"].split(".")[0] == name_}; K = Store(); L = {}; out_ = {}; t = time.time(); small_ = {}
    for k, o in S.items():
        i = int(k.split(".")[1]); b = LESSONS[name_]; c = b.get(i, b.get("*"))
        if c is None or name_ == "pants" and i in (1, 2, 5, 7, 6, 8): continue
        x = hash(str(o["P"][:300]) + str(o["C"][:60]))
        if x in small_: L[k] = [len(o["P"]) // 3, small_[x][0]]; out_[k] = small_[x][1]; continue      # identical blocks share data
        try: m = upgrade_(o, **c)
        except Exception as e: print("SKIP", k, repr(e)[:160]); continue
        if not np.isfinite(m["v"]).all(): print("BROKEN", k); continue
        out_[k] = m; r = K.addFoe(m); small_[x] = (r, m); L[k] = [len(o["P"]) // 3, r]
    json.dump(dict(L=L, buf=K.rush()), open(os.path.join(T_, "3d2", f"extra_{name_}.json"), "w")); print("PROPS", name_, len(L), "blocks", K.peak2, "vertices", K.faces_, "triangles", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s"); return out_
if __name__ == "__main__":
    for t in sys.argv[sys.argv.index("--") + 1:]: export_(t)
