"""Sculpting toolkit for Blender: each primitive is a signed distance field (SDF), and nearby primitives merge seamlessly.
OpenVDB builds the mesh, Decimate simplifies it, then each vertex is pulled back onto the true surface and takes its normal from the field, so it stays smooth with few triangles.
Color and emission use the game's scale (square root), see VS/FS in web/scene3d.js. Characters face -y, z is up."""
import bpy, math, json, base64, struct, os, numpy as np, openvdb as vdb
from math import sin, cos, pi, tau
F = np.float32
A = lambda *v: np.array(v, F)

def lerp(a, b, u): return a + (b - a) * u
def ss(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def rot(rx=0, ry=0, rz=0):
    """rotation matrix in ZYX order as in three.js"""
    cx, sx, cy, sy, cz, sz = cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return (Z @ Y @ X).astype(F)
def cling(p, s=0):
    p = np.asarray(p, F); return np.modf(np.abs(np.sin(p @ A(127.1, 311.7, 74.7) + s * 19.19) * 43758.5453))[0]
def many(P, canopy=1.0, s=0):
    """3D value noise, 0..1"""
    Q = np.asarray(P, F) * canopy + s * 7.31; I = np.floor(Q); f = Q - I; f = f * f * (3 - 2 * f); r = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): r = r + cling(I + A(i, j, k), 3) * (f[:, 0] if i else 1 - f[:, 0]) * (f[:, 1] if j else 1 - f[:, 1]) * (f[:, 2] if k else 1 - f[:, 2])
    return r
def fbm(P, canopy=1.0, s=0, n=3): return sum(many(P, canopy * 2 ** i, s + i) * .5 ** i for i in range(n)) / sum(.5 ** i for i in range(n))
def voronoi(P, canopy=1.0, s=0):
    """Voronoi cell: returns (approximate distance to the boundary, the cell's random number)"""
    Q = np.asarray(P, F) * canopy; I = np.floor(Q); d1 = np.full(len(Q), 9, F); d2 = d1.copy(); id_ = np.zeros(len(Q), F)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1):
                C = I + A(i, j, k); T = C + np.stack([cling(C, s + 1), cling(C, s + 2), cling(C, s + 3)], 1) * .9; d = np.linalg.norm(Q - T, axis=1); h = cling(C, s + 5); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); id_ = np.where(m, h, id_); d1 = np.where(m, d, d1)
    return (d2 - d1) / canopy, id_

class Block:
    """a primitive: f(P) -> distance; color2, glow2: color and emission, array or function(P, N); shine, outline: gloss, rim light; bones_: bone name or function(P) -> {bone: weight}"""
    def __init__(s, f, panelBox, color2=(1, 1, 1), glow2=(0, 0, 0), shine=.45, outline=.6, k=.05, cyl=False, bones_=None, mem=None, layer_=0, tso=.5): s.f, s.panelBox, s.color2, s.glow2, s.shine, s.outline, s.k, s.cyl, s.bones_, s.mem, s.layer_, s.tso = f, panelBox, color2, glow2, shine, outline, k, cyl, bones_, mem, layer_, tso      # lop: material (see LOP in guardian_lion.py), tso: material parameter, 0..1

def _put(P, p, R): Q = P - A(*p); return Q @ R if R is not None else Q
def _box(p, r): p = np.asarray(p, F); return (p - r, p + r)
def blob(p, r, R=None, **o):
    """ellipsoid with center p, radii r"""
    r = np.asarray(r if np.ndim(r) else (r,) * 3, F); R = rot(*R) if isinstance(R, (tuple, list)) else R
    def f(P): q = _put(P, p, R); a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / (r * r), axis=1); return np.where(a < 1e-4, -r.min(), a * (a - 1) / np.maximum(b, 1e-6))
    return Block(f, _box(p, float(r.max())), **o)
def pipe(D, r, flatten=None, **o):
    """tube along polyline D, radius r at each node; flatten: (flatten axis, factor) squashes the tube"""
    D = np.asarray(D, F); r = np.asarray(r if np.ndim(r) else [r] * len(D), F)
    def f(P):
        m = np.full(len(P), 1e3, F)
        for i in range(len(D) - 1):
            a, b = D[i], D[i + 1]; ab = b - a; h = np.clip(((P - a) @ ab) / max(1e-9, float(ab @ ab)), 0, 1); q = P - a - h[:, None] * ab
            if flatten is not None: n = np.asarray(flatten[0], F); q = q + (q @ n)[:, None] * n * (flatten[1] - 1)
            m = np.minimum(m, np.linalg.norm(q, axis=1) - (r[i] + (r[i + 1] - r[i]) * h))
        return m
    R_ = float(r.max()); return Block(f, (D.min(0) - R_, D.max(0) + R_), **o)
def bend2(D, n=8):
    """smooth curve through the nodes (Catmull-Rom)"""
    D = np.asarray(D, F); P = np.vstack([2 * D[0] - D[1], D, 2 * D[-1] - D[-2]]); out_ = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for j in range(n): t = j / n; out_.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out_ + [D[-1]], F)
def curved_tube(D, r, n=6, **o):
    C = bend2(D, n); u = np.linspace(0, 1, len(C)); r = np.array([r(x) for x in u]) if callable(r) else np.interp(u, np.linspace(0, 1, len(r)), r) if np.ndim(r) else r; return pipe(C, r, **o)
def tum(rootNode, nose, r, **o):
    """fur tuft: thick root, pointed tip, slightly curved"""
    g, m = np.asarray(rootNode, F), np.asarray(nose, F); return pipe([g, lerp(g, m, .5), m], [r, r * .60, r * .05], **o)
def panelBox(p, r, mix_=.02, R=None, **o):
    r = np.asarray(r, F); R = rot(*R) if isinstance(R, (tuple, list)) else R
    def f(P): q = np.abs(_put(P, p, R)) - r + mix_; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - mix_
    return Block(f, _box(p, float(np.linalg.norm(r))), **o)
def torus(p, r1, r2, R=None, **o):
    R = rot(*R) if isinstance(R, (tuple, list)) else R
    def f(P): q = _put(P, p, R); return np.hypot(np.hypot(q[:, 0], q[:, 1]) - r1, q[:, 2]) - r2
    return Block(f, _box(p, r1 + r2), **o)
def money(p, D, R=None, thread=0, **o):
    """lathe shape around the z axis: D is a polygon (radius, height) closed to the axis"""
    D = np.asarray(D, F); R = rot(*R) if isinstance(R, (tuple, list)) else R; V = np.vstack([[0, D[0][1]], D, [0, D[-1][1]]]).astype(F)
    def f(P):
        q = _put(P, p, R); x = np.stack([np.hypot(q[:, 0], q[:, 1]), q[:, 2]], 1); d = np.full(len(P), 1e6, F); s = np.ones(len(P), F); n = len(V)
        for i in range(n):
            a, b = V[i], V[(i + 1) % n]; e = b - a; w = x - a; t = np.clip((w @ e) / max(1e-9, float(e @ e)), 0, 1); d = np.minimum(d, ((w - t[:, None] * e) ** 2).sum(1)); c1 = x[:, 1] >= a[1]; c2 = x[:, 1] < b[1]; c3 = e[0] * w[:, 1] > e[1] * w[:, 0]; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d) - thread
    return Block(f, _box(p, float(np.abs(D).max() * 1.5 + thread)), **o)
def thread2(L): return L + [_thread(k) for k in L]
def _thread(k):
    m = A(-1, 1, 1); g = k.f; a, b = k.panelBox; fn = lambda h: (lambda P, N: h(P * m, N * m)) if callable(h) else h; x = k.bones_
    if callable(x): h_ = x; x = lambda P: {(n[:-1] + ("-" if n[-1] == "+" else n[-1])): w for n, w in h_(P * m).items()}
    elif isinstance(x, str) and x.endswith("+"): x = x[:-1] + "-"
    return Block(lambda P: g(P * m), (np.array([-b[0], a[1], a[2]], F), np.array([-a[0], b[1], b[2]], F)), fn(k.color2), fn(k.glow2), k.shine, k.outline, k.k, k.cyl, x, k.mem, k.layer_, k.tso)

def field_(L, P, tidy=False):
    """combined field value at points P"""
    d = np.full(len(P), 50, F)
    for k in L:
        if tidy:
            q = np.maximum(np.maximum(k.panelBox[0] - P, P - k.panelBox[1]), 0); far_ = np.sqrt((q * q).sum(1)); m = np.nonzero(far_ < 3 * k.k + tidy)[0]
            if not len(m): continue
            e = np.full(len(P), 40, F); e[m] = k.f(P[m])
        else: e = k.f(P)
        if k.cyl: e = -e; h = np.clip(.5 + .5 * (e - d) / k.k, 0, 1); d = np.where(e < -39, d, d + (e - d) * h + k.k * h * (1 - h))
        else: h = np.clip(.5 - .5 * (e - d) / k.k, 0, 1); d = d + (e - d) * h - k.k * h * (1 - h)
    return d

def mesh_grid(L, step_, faces_=None, spikes=None, accept_=2, hold2=None):
    """build a mesh from primitives: step_ = grid cell size, faces_ = target triangle count, spikes = function(P) adding bumps (positive bulges out). Returns a dict v, n, i, c, e, g, o (o: ambient occlusion)"""
    gust = np.min([k.panelBox[0] for k in L if not k.cyl], 0) - 3 * step_; hi = np.max([k.panelBox[1] for k in L if not k.cyl], 0) + 3 * step_; n = np.ceil((hi - gust) / step_).astype(int) + 1; f = lambda P, g=False: field_(L, P, g) - (spikes(P) if spikes else 0)
    X = np.stack(np.meshgrid(*[np.arange(m, dtype=F) for m in n], indexing="ij"), -1).reshape(-1, 3) * step_ + gust; D = np.concatenate([f(X[i:i + 400000], 4 * step_) for i in range(0, len(X), 400000)]).reshape(n)
    G = vdb.FloatGrid(4 * step_); G.copyFromArray(np.clip(D, -4 * step_, 4 * step_).astype(F)); v, t, q = G.convertToPolygons(0.0, 0.0); v = v * step_ + gust; F_ = [tuple(x) for x in q] + [tuple(x) for x in t]
    me = bpy.data.meshes.new("t"); me.from_pydata(v.tolist(), [], F_); me.update(); ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob); ledger = sum(len(x) - 2 for x in F_)
    if faces_ and faces_ < ledger: m = ob.modifiers.new("d", "DECIMATE"); m.ratio = faces_ / ledger; m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2 = ev.to_mesh(); m2.calc_loop_triangles(); V = np.empty(len(m2.vertices) * 3, F); m2.vertices.foreach_get("co", V); V = V.reshape(-1, 3); I = np.empty(len(m2.loop_triangles) * 3, np.int32); m2.loop_triangles.foreach_get("vertices", I); I = I.reshape(-1, 3); ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    def orient(P, h): return np.stack([f(P + A(h, 0, 0)) - f(P - A(h, 0, 0)), f(P + A(0, h, 0)) - f(P - A(0, h, 0)), f(P + A(0, 0, h)) - f(P - A(0, 0, h))], 1) / (2 * h)
    for _ in range(accept_): g = orient(V, step_ * .4); l = np.maximum((g * g).sum(1), .15); V = V - np.clip(f(V) / l, -step_, step_)[:, None] * g
    N = orient(V, step_ * .55); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]
    a, b, c = V[I[:, 0]], V[I[:, 1]], V[I[:, 2]]; fn = np.cross(b - a, c - a); flipOver = (fn * (N[I[:, 0]] + N[I[:, 1]] + N[I[:, 2]])).sum(1) < 0; I[flipOver] = I[flipOver][:, ::-1]
    return to(dict(v=V.astype(F), n=N.astype(F), i=I), L, f, step_)

def to(M, L, f=None, step_=.02, smoothStep=9):
    """color by nearest primitive; compute ambient occlusion from the field"""
    V, N = M["v"], M["n"]; K = [k for k in L if not k.cyl]; D = np.stack([k.f(V) for k in K], 1); jolt = lambda x: np.asarray(x(V, N) if callable(x) else np.broadcast_to(np.asarray(x, F), (len(V), 3)), F); mem = np.array([k.mem or max(.004, k.k * .25) for k in K], F)
    Z = D - D.min(1, keepdims=True); W = np.exp(-Z / mem); W /= W.sum(1, keepdims=True); M["c"] = sum(W[:, j:j + 1] * jolt(k.color2) for j, k in enumerate(K)); M["e"] = sum(W[:, j:j + 1] * jolt(k.glow2) for j, k in enumerate(K)); M["g"] = np.stack([sum(W[:, j] * k.shine for j, k in enumerate(K)), sum(W[:, j] * k.outline for j, k in enumerate(K))], 1); M["w"] = W; J = W.argmax(1); M["l"] = np.stack([np.array([k.layer_ for k in K], F)[J], np.array([k.tso for k in K], F)[J]], 1)
    if f is not None:
        high_ = float(np.linalg.norm(V.max(0) - V.min(0))); o = 0; s = 0
        for i, h in enumerate((.018, .045, .09, .15)): h *= high_; q = .62 ** i; o = o + q * np.clip((h - f(V + N * h)) / h, 0, 1); s += q
        M["o"] = np.clip(o / s * 1.25, 0, .85)
    if any(k.bones_ for k in K):
        X = {}
        for j, k in enumerate(K):
            for t, w in (k.bones_(V) if callable(k.bones_) else {k.bones_: 1.0}).items(): X[t] = X.get(t, 0) + W[:, j] * w
        T = list(X); Q = np.stack([X[t] for t in T], 1); E = np.vstack([M["i"][:, [0, 1]], M["i"][:, [1, 2]], M["i"][:, [2, 0]]]); tally = np.zeros(len(V)); np.add.at(tally, E[:, 0], 1); np.add.at(tally, E[:, 1], 1)
        for _ in range(smoothStep):      # smooth weights along the skin so creases don't tear
            q = np.zeros_like(Q); np.add.at(q, E[:, 0], Q[E[:, 1]]); np.add.at(q, E[:, 1], Q[E[:, 0]]); Q = .4 * Q + .6 * q / np.maximum(tally, 1)[:, None]
        M["x"] = {t: Q[:, j].astype(F) for j, t in enumerate(T)}
    return M

def curved_eye(f, nu, nw, color2, glow2=(0, 0, 0), shine=.5, outline=.8, thread=0.0, closing=False):
    """curved sheet f(u, w) -> point (wing, fin, paper); day > 0 gives two faces and thickness"""
    U, W = np.meshgrid(np.linspace(0, 1, nu + 1, dtype=F), np.linspace(0, 1, nw + 1, dtype=F), indexing="ij"); u, w = U.ravel(), W.ravel(); h = 1e-3; P = f(u, w); T = np.cross(f(np.minimum(u + h, 1), w) - f(np.maximum(u - h, 0), w), f(u, np.minimum(w + h, 1)) - f(u, np.maximum(w - h, 0))); l = np.linalg.norm(T, axis=1)
    T[l < 1e-9] = A(0, 0, 1); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; k = np.arange((nu + 1) * (nw + 1)).reshape(nu + 1, nw + 1); q = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4); I = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); jolt = lambda x, P, N: np.asarray(x(P, N, u, w) if callable(x) else np.broadcast_to(np.asarray(x, F), (len(P), 3)), F)
    out_ = []
    for s in ((1, -1) if thread else (1,)):
        e = thread * .5 * np.minimum(1, np.minimum(np.minimum(w, 1 - w) * 6, (1 - u) * 5) + .12) if thread else 0; Q = P + (T * (e * s)[:, None] if thread else 0); N = T * s; J = I if s > 0 else I[:, ::-1]; out_.append(dict(v=Q.astype(F), n=N.astype(F), i=J.copy(), c=jolt(color2, Q, N), e=jolt(glow2, Q, N), g=np.tile(A(shine, outline), (len(Q), 1)), o=np.zeros(len(Q), F)))
    return merge(out_)
def merge(L):
    """merge several meshes into one"""
    out_ = {}; b = 0; I = []
    for m in L: I.append(m["i"] + b); b += len(m["v"])
    for k in "vnceg": out_[k] = np.vstack([m[k] for m in L]).astype(F)
    out_["l"] = np.vstack([m.get("l", np.zeros((len(m["v"]), 2), F)) for m in L]).astype(F)
    out_["i"] = np.vstack(I); out_["o"] = np.concatenate([m.get("o", np.zeros(len(m["v"]), F)) for m in L]); b = 0; X = {}
    if any("x" in m for m in L):
        for m in L:
            for t, w in m.get("x", {}).items(): X.setdefault(t, np.zeros(len(out_["v"]), F))[b:b + len(m["v"])] = w
            b += len(m["v"])
        out_["x"] = X
    return out_
def dual2(m, p=(0, 0, 0), R=None, s=1):
    R = rot(*R) if isinstance(R, (tuple, list)) else np.eye(3, dtype=F) if R is None else R; s = np.asarray(s if np.ndim(s) else (s,) * 3, F); q = dict(m); q["v"] = ((m["v"] * s) @ R.T + A(*p)).astype(F); n = (m["n"] / s) @ R.T; q["n"] = (n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]).astype(F)
    if s.prod() < 0: q["i"] = m["i"][:, ::-1]
    return q
def attach_bones(m, t): m["x"] = {t: np.ones(len(m["v"]), F)}; return m

# ---------------------------------------------------------------- export for the game: position 3 x 16-bit, normal, color, emission, gloss, rim, occlusion: 18 bytes per vertex
class Store:
    def __init__(s, layer_=False): s.layer_ = layer_; s.b = bytearray(); s.faces_ = s.peak2 = 0
    def addFoe(s, m, bones_=None):
        V = m["v"]; gust, hi = V.min(0), V.max(0); sc = np.maximum((hi - gust) / 65535, 1e-9); n = len(V); assert n < 65536, n
        while len(s.b) % 2: s.b.append(0)
        a = np.zeros(n, dtype=[("p", "<u2", 3), ("n", "i1", 3), ("c", "u1", 3), ("e", "u1", 3), ("g", "u1", 2), ("o", "u1")] + ([("l", "u1", 2)] if s.layer_ else [])); u8 = lambda x: np.clip(np.round(np.asarray(x) * 255), 0, 255).astype("u1"); a["p"] = np.clip(np.round((V - gust) / sc), 0, 65535); a["n"] = np.clip(np.round(m["n"] * 127), -127, 127); a["c"] = u8(m["c"]); a["e"] = u8(m["e"]); a["g"] = u8(m["g"]); a["o"] = u8(m["o"])
        if s.layer_ and "l" in m: a["l"][:, 0] = np.round(m["l"][:, 0]); a["l"][:, 1] = u8(m["l"][:, 1])
        I = m["i"].astype("<u2").ravel()
        r = [len(s.b), n]; s.b += a.tobytes(); r += [len(s.b), len(I)]; s.b += I.tobytes(); r += [[round(float(x), 5) for x in gust], [float(f"{x:.6g}") for x in sc]]; s.faces_ += len(I) // 3; s.peak2 += n
        if bones_:
            W = np.stack([np.asarray(m["x"].get(t, np.zeros(n)), F) for t in bones_], 1); t = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, t, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-6); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); r.append(len(s.b)); s.b += np.hstack([t, q]).astype("u1").tobytes()
        return r
    def rush(s): return base64.b64encode(bytes(s.b)).decode()

def into_blender(m, name_, p=(0, 0, 0)):
    """put a mesh into the Blender scene to view or save as .blend"""
    me = bpy.data.meshes.new(name_); me.from_pydata((m["v"] + A(*p)).tolist(), [], m["i"].tolist()); me.update(); c = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); o = 1 - m["o"][:, None] * .8; c.data.foreach_set("color", np.hstack([m["c"] ** 2 * o + m["e"] ** 2 * 1.5, np.ones((len(m["v"]), 1))]).astype(F).ravel()); me.normals_split_custom_set_from_vertices(m["n"].tolist()); ob = bpy.data.objects.new(name_, me); bpy.context.scene.collection.objects.link(ob); vertMap = bpy.data.materials.get("VertexColor")
    if not vertMap: vertMap = bpy.data.materials.new("VertexColor"); vertMap.use_nodes = True; nt = vertMap.node_tree; at = nt.nodes.new("ShaderNodeVertexColor"); at.layer_name = "Color"; nt.links.new(at.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"]); nt.nodes["Principled BSDF"].inputs["Roughness"].default_value = .55
    me.materials.append(vertMap); return ob
def old_root(): return json.loads(open(os.path.join(os.path.dirname(__file__), "..", "_temp", "models_previous.js"), encoding="utf8").read().split("=", 1)[1].rstrip().rstrip(";"))
def prev2(D, name_):
    """read a mesh from the old model set, pre-split into connected pieces"""
    B = base64.b64decode(D["buf"]); n = next(x for x in D["nodes"] if x["n"] == name_); shell, vn, io, inn = n["m"]; a = np.frombuffer(B, dtype=[("p", "<f4", 3), ("n", "i1", 4), ("c", "u1", 4), ("e", "u1", 4)], count=vn, offset=shell); I = np.frombuffer(B, "<u2", inn, io).reshape(-1, 3).astype(int)
    m = dict(v=a["p"].copy(), n=(a["n"][:, :3] / 127).astype(F), i=I, c=(a["c"][:, :3] / 255).astype(F), e=(a["e"][:, :3] / 255).astype(F), g=np.stack([a["c"][:, 3], a["e"][:, 3]], 1).astype(F) / 255, o=np.zeros(vn, F)); return m
def shard(m):
    """split a mesh into connected pieces"""
    k = np.unique(np.round(m["v"], 4), axis=0, return_inverse=True)[1].ravel(); parent_ = np.arange(k.max() + 1)
    def f(x):
        while parent_[x] != x: parent_[x] = parent_[parent_[x]]; x = parent_[x]
        return x
    for t in k[m["i"]]: a = f(t[0]); parent_[f(t[1])] = a; parent_[f(t[2])] = f(t[0])
    r = np.array([f(x) for x in k]); out_ = []
    for q in np.unique(r):
        s = np.nonzero(r == q)[0]; d = -np.ones(len(r), int); d[s] = np.arange(len(s)); I = m["i"][r[m["i"][:, 0]] == q]; out_.append({**{x: m[x][s] for x in "vncego"}, "i": d[I]})
    return out_
