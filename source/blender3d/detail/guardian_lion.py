"""Toolkit for the high-quality meshes of the zodiac chapters. One file per chapter (horse.py, tiger.py...), run:
   blender -b --factory-startup --python source/blender3d/detail/horse.py
Base meshes are extracted from the game by _temp/detail/record.js (blocks_<chapter>.json). Meshes defined in the chapter file are remodelled from scratch; the rest are auto-blended into smooth skin, with added bumps, materials and ambient occlusion.
Output is web/data/dep_<chapter>.js; web/mesh3d.js loads it and swaps the contents of exactly the mesh "name.number#vertexcount"."""
import sys, os, time, zlib
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_, os.path.join(H_, "..")]
from extras import *
import extras, sculpt as _sculpt
BLOCKS = os.path.join(H_, "..", "..", "_temp", "detail"); WEB = os.path.join(H_, "..", "..", "web", "data")
# materials, matching the numbers in the shader (web/scene3d.js)
LONG_, ROLES_, GO_, GOLD, ROCKS, LEAF_, FLESH, GLAZE, EYE_, GROUND_, SCALES, MA, STRAW, FLAG_COLORS, PAPER, N_NECK, N_GROUND, NLAT, N_CAT, TEAM = 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 21, 22, 23, 24
def V3(*c): return np.array(c, F)
def mix_(a, b, u): u = np.asarray(u, F); return np.asarray(a, F) + (np.asarray(b, F) - np.asarray(a, F)) * (u[:, None] if u.ndim else u)
def kc(P, p, r=1.0): return np.linalg.norm((P - A(*p)) / np.asarray(r, F), axis=1)
def dt(m, c=0, t=.5): m["l"] = np.tile(A(c, t), (len(m["v"]), 1)); return m

# ------------------------------------------------ line painting: subdivide triangles at color changes so stripes and streaks stay crisp
def _color(L, V, N):
    K = [k for k in L if not k.cyl]; D = np.stack([k.f(V) for k in K], 1); jolt = lambda x: np.asarray(x(V, N) if callable(x) else np.broadcast_to(np.asarray(x, F), (len(V), 3)), F); mem = np.array([k.mem or max(.004, k.k * .25) for k in K], F); W = np.exp(-(D - D.min(1, keepdims=True)) / mem); W /= W.sum(1, keepdims=True); J = W.argmax(1)
    return dict(c=sum(W[:, j:j + 1] * jolt(k.color2) for j, k in enumerate(K)), e=sum(W[:, j:j + 1] * jolt(k.glow2) for j, k in enumerate(K)), l=np.stack([np.array([k.layer_ for k in K], F)[J], np.array([k.tso for k in K], F)[J]], 1))
def sharpness(M, L, lmin=.006, tau=.07, tumble=3, maximum_=26000):
    for _ in range(tumble):
        V, I = M["v"], M["i"]; E = np.sort(np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, k = np.unique(E, axis=0, return_inverse=True); k = k.ravel(); a, b = u.T
        dc = np.maximum(np.abs(M["c"][a] - M["c"][b]).max(1), np.abs(M["e"][a] - M["e"][b]).max(1)); overreach = np.linalg.norm(V[a] - V[b], axis=1); cat = (dc > tau) & (overreach > lmin * 1.6)
        if not cat.any() or len(V) + cat.sum() > maximum_: break
        fresh = -np.ones(len(u), int); fresh[cat] = len(V) + np.arange(cat.sum()); x, y = a[cat], b[cat]; Q = (V[x] + V[y]) / 2; n = M["n"][x] + M["n"][y]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]
        Q = (Q - np.clip(field_(L, Q), -lmin, lmin)[:, None] * n * .9).astype(F); q = _color(L, Q, n)
        for t in "go": M[t] = np.concatenate([M[t], (M[t][x] + M[t][y]) / 2])
        if "x" in M: M["x"] = {t: np.concatenate([w, (w[x] + w[y]) / 2]) for t, w in M["x"].items()}
        M["v"] = np.vstack([V, Q]); M["n"] = np.vstack([M["n"], n]).astype(F)
        for t in "cel": M[t] = np.vstack([M[t], q[t]]).astype(F)
        m = fresh[k].reshape(3, -1).T; T = []; ledger = (m >= 0).sum(1); T.append(I[ledger == 0])
        for r in range(3):
            i0, i1, i2 = I[:, r], I[:, (r + 1) % 3], I[:, (r + 2) % 3]; m0, m1, m2 = m[:, r], m[:, (r + 1) % 3], m[:, (r + 2) % 3]
            s = (ledger == 1) & (m0 >= 0); T += [np.stack([i0, m0, i2], 1)[s], np.stack([m0, i1, i2], 1)[s]]; s = (ledger == 2) & (m2 < 0); T += [np.stack([m0, i1, m1], 1)[s], np.stack([i0, m0, m1], 1)[s], np.stack([i0, m1, i2], 1)[s]]
        s = ledger == 3; T += [np.stack([I[:, 0], m[:, 0], m[:, 2]], 1)[s], np.stack([m[:, 0], I[:, 1], m[:, 1]], 1)[s], np.stack([m[:, 2], m[:, 1], I[:, 2]], 1)[s], m[s]]; M["i"] = np.vstack(T).astype(np.int32)
    return M
def assemble(L, step_, faces_=6000, spikes=None, tumble=3, lmin=.006, tau=.07, maximum_=26000):
    """build the mesh then paint lines"""
    M = mesh_grid(L, step_, faces_, spikes); return sharpness(M, L, lmin, tau, tumble, maximum_) if tumble else M

# ------------------------------------------------ ray-cast ambient occlusion, for meshes made of many parts
_RAY = (lambda n: np.stack([np.sqrt(1 - (z := (np.arange(n) + .5) / n)) * np.cos(np.arange(n) * 2.39996), np.sqrt(1 - z) * np.sin(np.arange(n) * 2.39996), np.sqrt(z)], 1).astype(F))(16)
def hidden(M, far_=None, shard=.80):
    V, N = M["v"], M["n"]; high_ = float(np.linalg.norm(V.max(0) - V.min(0))); far_ = far_ or high_ * .22; tree = BVHTree.FromPolygons(V.tolist(), M["i"].tolist()); _, d, k = np.unique(np.round(np.hstack([V, N * .5]), 3), axis=0, return_index=True, return_inverse=True); k = k.ravel(); o = np.zeros(len(d), F)
    T = np.cross(N[d], np.where(np.abs(N[d][:, 2:3]) < .9, A(0, 0, 1), A(1, 0, 0))); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-6)[:, None]; B = np.cross(N[d], T); offset_ = high_ * .004
    for j, q in enumerate(d):
        p = V[q] + N[q] * offset_; p = Vector(p.tolist()); s = 0
        for t in (_RAY[:, :1] * T[j] + _RAY[:, 1:2] * B[j] + _RAY[:, 2:] * N[q]).tolist():
            h = tree.ray_cast(p, Vector(t), far_)[3]
            if h is not None: s += 1 - h / far_
        o[j] = s / len(_RAY)
    M["o"] = np.maximum(M.get("o", 0) * .6, np.clip(o[k] * 1.35, 0, shard)).astype(F); return M

# ------------------------------------------------ eyes: material 9, in-eye coordinates stored in the emission channel; the shader draws iris, pupil and highlight
def mat9(p=(0, 0, 0), rx=.12, rz=.14, thread=.075, color2=(.55, .32, .12), style_=0, rotate_=0., supine=0., tiltAngle=0., flipOver=1, n=22, extra_=.97):
    """style_: 0 big round, 1 vertical slit, 2 horizontal slit, 3 small pupil; rotate_: rotation about the vertical axis (positive turns toward +x)"""
    U, W = np.meshgrid(np.linspace(0, 1, n // 2 + 1), np.linspace(0, tau, n + 1), indexing="ij"); u, w = U.ravel(), W.ravel(); r = np.sin(u * pi / 2 * extra_); x, z = r * np.cos(w), r * np.sin(w); y = -np.cos(u * pi / 2 * extra_)
    v = np.stack([x * rx, y * thread, z * rz], 1); noise2 = np.stack([x / rx, y / thread, z / rz], 1); noise2 /= np.linalg.norm(noise2, axis=1)[:, None]; k = np.arange(len(u)).reshape(n // 2 + 1, n + 1); q = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4); I = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    if np.einsum("ij,ij->i", np.cross(v[I[:, 1]] - v[I[:, 0]], v[I[:, 2]] - v[I[:, 0]]), noise2[I[:, 0]] + noise2[I[:, 1]] + noise2[I[:, 2]]).sum() < 0: I = I[:, ::-1]
    m = dict(v=v.astype(F), n=noise2.astype(F), i=I, c=np.tile(np.array(color2, F), (len(u), 1)), e=np.stack([x * flipOver * .5 + .5, z * .5 + .5, -y], 1).astype(F), g=np.tile(A(1, .3), (len(u), 1)), o=np.zeros(len(u), F)); dt(m, EYE_, style_ / 3); return dual2(m, p, (supine, tiltAngle, rotate_))
def eyelid_(p, rx, rz, rotate_, R=.014, a0=.18, a1=2.95, color2=(.10, .07, .07), thread=.05, tail2=.35, s=1, tipRise=.6, **o):
    """upper eyelid rim: a bold stroke hugging the top half of the eye, outer corner flicked out"""
    c, q = cos(rotate_), sin(rotate_); D = []
    for i in range(9):
        t = a0 + (a1 - a0) * i / 8; u = i / 8 if s < 0 else 1 - i / 8; x, z, y = cos(t) * rx * (1 + tail2 * .5 * max(0, u - .8) * 5), sin(t) * rz + tail2 * .06 * max(0, u - .7) * 3, -thread * .55; D.append((p[0] + x * c - y * q, p[1] + x * q + y * c, p[2] + z))
    r = [R * (.35 + 1.0 * sin(pi * min(1, .12 + .80 * (i / 8 if s < 0 else 1 - i / 8)))) for i in range(9)]; return pipe(D, r, color2=color2, shine=.6, outline=.3, **{"k": .006, **o})

# ------------------------------------------------ automatically remodel a base mesh
def _flat(m): return len(m["rootNode"]["i"]) <= 24
def self_sculpt(o, layer_, faces_=4200, mn=88, k=.26, kmax=.10, spikes=None, hold2=None, slam=None, min_giu=0., drop_all=False, mirage=True):
    """layer_(c, g, i, m) -> (material, parameter), or None to drop the part; hold2(m, i): keep lines as they are"""
    ms = splitGeo(o); solid = []; puppet = []
    for i, m in enumerate(ms):
        if slam and slam(m, i): continue
        m["cl"] = layer_(m["c"].mean(0), float(m["g"][:, 0].mean()), i, m); timer = np.ptp(m["v"], 0); leaf_ = len(m["hoop"]) == 1 or len(m["hoop"]) > 2; (puppet if drop_all or leaf_ or m["e"].max() > .55 or timer.max() < min_giu or (hold2 and hold2(m, i)) else solid).append(m)
    out_ = []; tr = None; h = .01
    if solid:
        V = np.vstack([m["v"] for m in solid]); h = float(np.ptp(V, 0).max()) / mn; be = lambda m: (np.sort(np.ptp(m["v"], 0))[0] if len(m["hoop"]) != 2 else 2 * min(float(np.linalg.norm(m["hv"][L] - m["hv"][L].mean(0), axis=1).max()) for L in m["hoop"])) < 3.2 * h; addFoe = [m for m in solid if _flat(m) or be(m)]; solid = [m for m in solid if not any(m is x for x in addFoe)]; puppet += addFoe
    if solid:
        V = np.vstack([m["v"] for m in solid]); h = float(np.ptp(V, 0).max()) / mn; L = []
        for m in solid: q = np.sort(np.ptp(m["v"], 0)); thread = q[0] if len(m["hoop"]) != 2 else min(q[0], 2 * float(np.linalg.norm(m["hv"][m["hoop"][0]] - m["hv"][m["hoop"][0]].mean(0), axis=1).max())); L.append(mesh_block(m, h * .8 if thread > 4 * h else max(thread / 5, h * .3), max(h * .6, min(kmax, thread * k)), layer_=m["cl"][0], tso=m["cl"][1], choke=True))
        M = mesh_grid(L, h, faces_, spikes); M = sharpness(M, L, h * .30, .14, 2, int(len(M["v"]) * 2.1)); out_.append(M); tr = L
    for m in puppet:
        q = dict(m["rootNode"]) if len(m["hoop"]) == 1 or len(m["rootNode"]["i"]) > 150 or _flat(m) else {x: m[x] for x in "vncegio"} if len(m["rootNode"]["i"]) > 60 and len(m["i"]) < 1200 else dict(m["rootNode"])
        if _flat(m) and len(m["rootNode"]["i"]) == 12 and not m["hoop"]: q = object_(q)
        out_.append(dt(q, *m["cl"]))
    if not out_: return None
    M = merge(out_); return hidden(M) if mirage and len(M["v"]) < 30000 else M
def object_(m, k=.16):
    """flat box: bevelled edges to catch light"""
    v = np.unique(np.round(m["v"], 5), axis=0)
    if len(v) != 8: return m
    me = bpy.data.meshes.new("h"); u, j = np.unique(np.round(m["v"], 5), axis=0, return_inverse=True); j = j.ravel(); T = j[m["i"]]; me.from_pydata(u.tolist(), [], T.tolist()); ob = bpy.data.objects.new("h", me); bpy.context.scene.collection.objects.link(ob); w = float(np.sort([np.linalg.norm(u[a] - u[b]) for a in range(8) for b in range(a)])[:4].mean()) * k; b = ob.modifiers.new("b", "BEVEL"); b.width = min(w, .05); b.segments = 2; b.limit_method = "ANGLE"; ob.modifiers.new("n", "WEIGHTED_NORMAL")
    for p in me.polygons: p.use_smooth = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); x = ev.to_mesh(); x.calc_loop_triangles(); V, N, I = [], [], []
    for t in x.loop_triangles:
        for l in t.loops: V.append(x.vertices[x.loops[l].vertex_index].co[:]); N.append(x.corner_normals[l].vector[:])
    V, N = np.array(V, F), np.array(N, F); ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); _, d, k_ = np.unique(np.round(np.hstack([V, N]), 4), axis=0, return_index=True, return_inverse=True); V, N, I = V[d], N[d], k_.reshape(-1, 3); g = np.array([np.argmin(((m["v"] - p) ** 2).sum(1)) for p in V]); return dict(v=V, n=N, i=I, c=m["c"][g], e=m["e"][g], g=m["g"][g], o=np.zeros(len(V), F))

def hs(c): c = np.asarray(c, F); mx, mn = float(c.max()), float(c.min()); return mx, (mx - mn) / max(mx, 1e-3)
def color_layer(backdrop=(ROLES_, .5), gold_=True, addFoe=None):
    """guess the material from color and gloss: glossy yellow is metal, skin color is skin"""
    def f(c, g, i, m):
        if addFoe:
            r = addFoe(c, g, i, m)
            if r is not None: return r
        if gold_ and c[0] > .75 and .45 < c[1] < .88 and c[2] < .50 and g >= .85: return (GOLD, .7)
        return backdrop
    return f

# ------------------------------------------------ humans: new head, hands, feet; keep the old skeleton and belongings
def human_head(stone2=(.95, .74, .60), speed_=(.07, .06, .09), eye2=(.30, .17, .08), style_="dustPuff", faded=0., cloud=0., price=False, mouthPos=(.62, .22, .20), rmat=(.082, .108), poorIdx=0., whisker=None, layer_=FLESH, fresh=1., body_=None, rosy_cheek=.5):
    """chibi human head: origin at neck, facing -y. style_: bun, tuft (shaved tuft), short, long, bald"""
    dd = np.array(stone2, F); pink = lambda P, N: mix_(mix_(dd, dd * A(1.03, .72, .70), np.maximum(np.exp(-kc(P, (.215, -.30, .235), .075) ** 2), np.exp(-kc(P, (-.215, -.30, .235), .075) ** 2)) * rosy_cheek), dd * A(1.02, .80, .74), np.exp(-kc(P, (0, -.385, .285), .035) ** 2) * .5)
    d = dict(color2=pink, shine=.42, outline=.6, layer_=layer_); L = [blob((0, .015, .400), (.372, .355, .350), k=.03, **d), blob((0, -.065, .250), (.300, .272, .200), k=.10, **d), blob((0, -.215, .105), (.115, .105, .070), k=.10, **d), pipe([(0, .02, .10), (0, .02, -.06)], [.105, .10], k=.04, **d), blob((0, -.352, .285), (.030, .040, .026), k=.028, **d)]
    ear2 = [blob((.372, .02, .300), (.045, .070, .095), R=(0, .12, .35), k=.02, **d), blob((.402, -.012, .300), (.022, .040, .060), k=.012, cyl=True)]; L += thread2(ear2)
    if price: L += thread2([pipe([(.09, -.355, .455), (.19, -.335, .475)], .008, cyl=True, k=.02), pipe([(.10, -.330, .205), (.165, -.285, .165)], .010, cyl=True, k=.025)])
    xm, zm = .148, .362; ym = -.292; M = [assemble(L, .0125, 4200, tumble=1, lmin=.012)]
    for s in (1, -1):
        M.append(mat9((s * xm, ym, zm), *rmat, .062, eye2, 0, rotate_=s * .40, flipOver=1)); M.append(dt(mesh_grid([eyelid_((s * xm, ym, zm), rmat[0] * 1.03, rmat[1] * 1.02, s * .40, R=.0125, a0=.30, a1=2.84, thread=.090, s=-s, color2=(.07, .045, .05))], .006, 260), 0)); c = tuple(np.array(speed_) * .9 + .03) if not price else (.90, .89, .86)
        M.append(dt(mesh_grid([curved_tube([(s * .070, -.352, zm + rmat[1] + .052 - .030 * faded + .02 * cloud), (s * .150, -.340, zm + rmat[1] + .078 + .01 * faded), (s * .235, -.282, zm + rmat[1] + .050 + .030 * faded)], lambda u: .0155 * sin(pi * (.12 + .74 * u)) * (1.7 if price else 1.05), color2=c, k=.003)], .0062, 260), LONG_, .5))
    if fresh: M.append(dt(mesh_grid([curved_tube([(-.052, -.318, .172 + .010), (0, -.336, .162), (.052, -.318, .172 + .010)], [.004, .0085, .004], color2=mouthPos, shine=.7, k=.003)], .004, 140), 0))
    T = human_hair(style_, speed_)
    if T: M.append(T)
    if whisker: M.append(human_beard(whisker if isinstance(whisker, (tuple, list)) else (.93, .92, .88)))
    return hidden(merge(M), .28, .7)
def human_hair(style_, speed_):
    t = np.array(speed_, F); color2 = lambda P, N: mix_(t * .75, t * 1.5 + .02, np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 26 + P[:, 2] * 5), 0, 1) * np.clip(N[:, 2] * .6 + .5, 0, 1)); d = dict(color2=color2, shine=.62, outline=.9, layer_=LONG_); L = []
    if style_ == "bald": return None
    if style_ == "splay":      # shaved head, leaving a tuft on top and two side buns
        L = [blob((0, -.02, .735), (.105, .115, .045), k=.02, **d), tum((0, -.02, .75), (.02, .05, .95), .055, k=.03, **d), tum((.02, -.03, .75), (.08, -.10, .87), .040, k=.02, **d)] + thread2([blob((.335, .03, .47), (.055, .085, .075), k=.02, **d), tum((.35, .02, .46), (.41, -.02, .33), .042, k=.02, **d)]); return dt(assemble(L, .0115, 1800, tumble=0), LONG_)
    haste = blob((0, .03, .418), (.398, .378, .372), k=.02, **d); lost_ = blob((0, -.30, .270), (.315, .26, .262 if style_ != "short" else .30), k=.03, cyl=True); L = [haste]; L2 = []
    for x, z0, x1, z1, r in ((-.05, .70, -.19, .475, .075), (.04, .705, .10, .500, .075), (.14, .67, .27, .455, .070), (-.15, .66, -.30, .440, .065)): L2.append(tum((x, -.26, z0), (x1, -.395 + .5 * abs(x1) ** 1.6, z1), r, k=.02, **d))      # bangs
    if style_ in ("dustPuff", "overreach"): L2 += thread2([tum((.34, -.10, .47), (.355, -.14, .13), .055, k=.02, **d)])
    if style_ == "dustPuff": L2 += [blob((0, .07, .80), (.125, .125, .105), k=.02, **d), pipe([(0, .06, .735), (0, .065, .745)], .10, k=.01, color2=(.70, .16, .14), layer_=ROLES_), tum((.05, .10, .86), (.13, .15, .97), .035, k=.01, **d)]
    if style_ == "overreach": L2 += [pipe([(0, .20, .50), (0, .33, .10), (0, .34, -.45)], [.30, .26, .17], flatten=((0, 1, 0), 1.9), k=.05, **d)] + thread2([pipe([(.25, .12, .40), (.33, .12, .0), (.27, .12, -.42)], [.13, .11, .045], k=.04, **d)])
    if style_ == "short": L2 += [tum((0, .30, .30), (0, .42, .08), .11, k=.03, **d)]
    return dt(assemble([haste, lost_] + L2, .0125, 3400, spikes=lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1] + .02) * 22 + P[:, 2] * 7), tumble=0), LONG_)
def human_beard(c):
    d = dict(color2=lambda P, N: mix_(np.array(c, F) * .82, np.array(c, F), np.clip(.5 + .5 * np.sin(P[:, 0] * 90), 0, 1)), layer_=LONG_, shine=.5, outline=.9); L = [curved_tube([(0, -.30, .12), (0, -.36, -.06), (0, -.34, -.34)], [.085, .085, .012], k=.03, **d)] + thread2([curved_tube([(.03, -.355, .205), (.12, -.355, .155), (.20, -.36, .02)], [.024, .030, .006], k=.012, **d), curved_tube([(.10, -.28, .10), (.10, -.33, -.05), (.05, -.335, -.24)], [.055, .050, .008], k=.02, **d)]); return dt(assemble(L, .0095, 1500, tumble=0), LONG_)
def hand(s, stone2=(.95, .74, .60), lightLamps=.8, layer_=FLESH, f=1.):
    """hand at the end of the forearm (0, -.015, -.36), fingers curl toward -y. lightLamps: 0 open, 1 fist"""
    d = dict(color2=np.array(stone2, F), shine=.42, outline=.6, layer_=layer_); L = [pipe([(0, 0, -.27), (0, -.005, -.33)], [.047, .052], k=.02, **d), blob((0, -.012, -.375), (.066, .050, .066), k=.025, **d)]
    for i, x in enumerate((-.044, -.015, .015, .044)):
        a = 1 - abs(x) * 3; q = [(x, -.012, -.410), (x * 1.08, -.030 - .035 * lightLamps, -.468 + .02 * lightLamps), (x * 1.10, -.036 - .085 * lightLamps, -.505 + .075 * lightLamps)]; L.append(pipe(q, [.0225, .0215, .018], k=.007, **d))
    L.append(pipe([(-s * .050, -.030, -.350), (-s * .078, -.064, -.378), (-s * .060, -.098, -.402)], [.026, .024, .018], k=.014, **d)); return dt(mesh_grid(L, .0085, 1100), layer_)
def foot(style_, c, stone2=(.95, .74, .60), layer_=FLESH):
    """foot around (0, -.06, -.425). style_: bare, shoe, curled toe"""
    if style_ == "fight2":
        d = dict(color2=np.array(stone2, F), shine=.4, outline=.6, layer_=layer_); L = [pipe([(0, .0, -.30), (0, .005, -.40)], [.056, .055], k=.03, **d), blob((0, .03, -.432), (.056, .060, .044), k=.03, **d), blob((0, -.075, -.440), (.068, .095, .036), k=.03, **d)] + [blob((x, -.165 + abs(x) * .45, -.447), (.019 if i else .026, .032, .023), k=.007, **d) for i, x in enumerate((-.040, -.008, .020, .046))]; return dt(mesh_grid(L, .0095, 900), layer_)
    d = dict(color2=np.array(c, F), shine=.55, outline=.7, layer_=ROLES_); L = [pipe([(0, 0, -.30), (0, 0, -.42)], [.066, .070], k=.03, **d), blob((0, -.075, -.425), (.078, .125, .050), k=.04, **d)]
    if style_ == "second": L.append(curved_tube([(0, -.17, -.43), (0, -.235, -.405), (0, -.245, -.345)], [.045, .030, .008], k=.03, **d))
    L.append(panelBox((0, -.065, -.468), (.076, .135, .012), .012, color2=(.94, .90, .82), layer_=ROLES_, k=.004)); return mesh_grid(L, .0095, 900)

class Bell:
    def __init__(s, id, hard=None):
        s.id = s.vt = id; s.L = {}; s.K = Store(True); s.t = time.time(); s.D = {}; s.co = set(); s.jaw2 = {}; s.xg = None; s.rootNode = None
        s.o = []
        for x in (hard or [id]):
            for q in json.load(open(os.path.join(BLOCKS, f"blocks_{x}.json"))):
                if q["P"]: q["n"] = len(q["P"]) // 3; q["kk"] = f"{q['k']}#{q['n']}"; s.o.append(q)
        s.byId = {}; [s.byId.setdefault(q["k"], []).append(q) for q in s.o]
        a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; s.branch = a      # only model meshes whose names start with these strings (quick test)
    def jolt(s, k): L = s.byId[k] if "#" not in k else [q for q in s.o if q["kk"] == k]; return L[-1]
    def drought(s, k, q=None):
        if s.branch and not any(k.startswith(c) for c in s.branch): return False
        if not PURPLE: return True
        q = q or (s.byId.get(k) or [None])[-1]; return zlib.crc32((str(_cloud_swirl(q)) if q else k).encode()) % PURPLE[1] == PURPLE[0]
    def ground(s, k, m, mirage=False):
        """replace mesh k (name.number, or name.number#vertices when names collide) with mesh m"""
        o = s.jolt(k); s.co.add(o["kk"]); name_ = getattr(m, "__name__", "<lambda>")
        if name_ != "<lambda>":      # one named function used by several meshes: build only once, same part
            if (s.branch and not s.drought(k, o) and not any(k.startswith(x) for x in s.branch)) or (PURPLE and zlib.crc32(name_.encode()) % PURPLE[1] != PURPLE[0]): return
            if name_ in s.jaw2: s.L[o["kk"]] = s.D[_cloud_swirl(o)] = s.jaw2[name_]; return
        elif not s.drought(k, o): return
        m = m() if callable(m) else m
        if mirage: hidden(m)
        assert np.isfinite(m["v"]).all(), k; s.L[o["kk"]] = s.K.addFoe(m); s.D[_cloud_swirl(o)] = s.L[o["kk"]]; s.jaw2[name_] = s.L[o["kk"]]; return m
    def stone2(s, m):
        s.L[s.vt + ".skin"] = s.K.addFoe(m, BONES_)
    def tail2(s, m): s.L[s.vt + ".tail2"] = s.K.addFoe(m)
    def automatic(s, name_, layer_=(ROLES_, .5), slam=(), **o):
        """auto-model every mesh of character ten still missing"""
        for q in s.o:
            if q["k"].split(".")[0] != name_ or q["kk"] in s.L or q["kk"] in s.co or q["k"] in slam or not s.drought(q["k"], q): continue
            v = _cloud_swirl(q)
            if v in s.D: s.L[q["kk"]] = s.D[v]; continue
            f = layer_ if callable(layer_) else color_layer(layer_); i = int(q["k"].split(".")[1]); kw = {a: (b(i, q) if a in ("faces_", "mn", "spikes", "hold2", "k", "kmax", "drop_all", "skip") and callable(b) and getattr(b, "follow_block", False) else b) for a, b in o.items()}
            try: m = self_sculpt(q, f, **kw)
            except Exception as e: print("SKIP", q["kk"], repr(e)[:200]); continue
            if m is None or not np.isfinite(m["v"]).all() or len(m["v"]) > 65000: print("BROKEN", q["kk"]); continue
            s.L[q["kk"]] = s.D[v] = s.K.addFoe(m)
    def person(s, name_, stone2=(.95, .74, .60), head2=None, leg=None, lightLamps=.8, layer_=(ROLES_, .5), crease=.012, add_layer=None, arm2=True, b=(3, 7), body2=True, keep_head=14, head_set=(), head_extra=None, **o):
        """rebuild a person from person() in zodiac3d.js: new head, hands, feet; clothes with folds; attached items are kept"""
        f = color_layer(layer_, addFoe=add_layer); G = lambda i: s.jolt(f"{name_}.{i}"); creasev = lambda P: crease * (np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 11 + 3 * many(P, 3.0) * 2 + P[:, 2] * 2) * ss(.55, -.5, P[:, 2]) + .8 * np.sin(P[:, 2] * 34 + 5 * many(P, 4.0, 2)) * ss(.0, .5, np.abs(P[:, 0]) * 2) * .35)
        if body2 and s.drought(f"{name_}.0"): q = G(0); s._record(q, self_sculpt(q, f, faces_=5200, mn=104, spikes=creasev))
        if head2 is not None and s.drought(f"{name_}.1"):
            q = G(1); m = [human_head(stone2=stone2, **head2)]; x = self_sculpt(q, f, faces_=4200, mn=96, slam=lambda m, i: i < keep_head or i in head_set) if len(set(range(keep_head, len(q["M"]))) - set(head_set)) else None
            if x: m.append(x)
            if head_extra: m.append(head_extra())
            s._record(q, hidden(merge(m), .3, .75))
        for b, sg in ((b[0], 1), (b[1], -1)):
            if arm2 and s.drought(f"{name_}.{b + 1}"):
                q = G(b + 1); x = self_sculpt(q, f, faces_=1500, mn=60, slam=lambda m, i: 0 < i < 3); s._record(q, hidden(merge([y for y in (x, hand(sg, stone2, lightLamps)) if y])))
            if leg and s.drought(f"{name_}.{b + 3}"):
                q = G(b + 3); x = self_sculpt(q, f, faces_=900, mn=56, slam=lambda m, i: i == 1); s._record(q, hidden(merge([y for y in (x, foot(leg[0], leg[1] if len(leg) > 1 else (.2, .15, .15), stone2)) if y])))
        s.automatic(name_, f, faces_=o.pop("faces_", 2600), mn=o.pop("mn", 72), **o)
    def _record(s, q, m): s.L[q["kk"]] = s.D[_cloud_swirl(q)] = s.K.addFoe(m)
    def rush(s):
        d = dict(f=3, L=s.L, buf=s.K.rush())
        if s.vt + ".skin" in s.L: d.update(bones_=BONES_, rootNode=bone_root())
        if PURPLE: os.makedirs(os.path.join(BLOCKS, "part"), exist_ok=True); json.dump(dict(d, branch=s.branch), open(os.path.join(BLOCKS, "part", f"{s.id}_{PURPLE[0]}.json"), "w")); print("PART", s.id, PURPLE[0], len(s.L), "blocks", s.K.faces_, "triangles", round(time.time() - s.t, 1), "s"); return
        t = f'(window.HS_SCULPT=window.HS_SCULPT||{{}})["{s.id}"]=' + json.dumps(d, separators=(",", ":")) + ";\n"; p = os.path.join(WEB, f"detail_{s.id}.js")
        if s.branch and os.path.exists(p):      # trial: merge with the old file
            c = json.loads(open(p, encoding="utf8").read().split("=", 2)[2].rstrip().rstrip(";")); b = bytearray(base64.b64decode(c["buf"])); b += b"\0" * (len(b) % 2); e = len(b); b += s.K.b
            for k, r in s.L.items(): r = list(r); r[0] += e; r[2] += e; r[6:] = [x + e for x in r[6:]]; c["L"][k] = r
            for x in ("bones_", "rootNode"):
                if x in d: c[x] = d[x]
            c["buf"] = base64.b64encode(bytes(b)).decode(); t = f'(window.HS_SCULPT=window.HS_SCULPT||{{}})["{s.id}"]=' + json.dumps(c, separators=(",", ":")) + ";\n"
        open(p, "w", encoding="utf8", newline="").write(t); print("DONE", s.id, len(s.L), "blocks", s.K.peak2, "vertices", s.K.faces_, "triangles", round(len(t) / 1e6, 2), "MB", round(time.time() - s.t, 1), "s")
def _cloud_swirl(o):
    if "match_" not in o: o["match_"] = (o["n"], zlib.crc32((str(o["P"][:240]) + str(o["C"][:90]) + str(o["P"][-60:])).encode()))
    return o["match_"]
PURPLE = tuple(int(x) for x in os.environ["DETAIL_PART"].split("/")) if os.environ.get("DETAIL_PART") else None      # "i/n": only build part i of n parts, _temp/detail/build.sh merges them

# ------------------------------------------------ skin over the player's skeleton, using the cat's rig
from cat import base_pose, LT, LS, ROLES, PINK, BONES as BONES_
def bone_root():
    G = {}
    for t in ("upper_", "tail2", "fire", "thigh", "pincer", "block2"):
        for s in (1, -1): R, p = base_pose(s)[t]; G[t + ("+" if s > 0 else "-")] = [[round(float(x), 5) for x in p], [round(float(x), 5) for x in R.ravel()]]
    return G
class Body:
    """quadruped body: add meshes to s.L (whole body), s.P (one side, mirrored). s.t(), s.c(): coordinates along the front and hind legs; z is the distance from the leg root"""
    def __init__(s): G = base_pose(1); s.T, s.S = G["upper_"]; s.C, s.H = G["thigh"]; s.BT, s.BC = G["fire"], G["block2"]; s.L = []; s.P = []
    def pt(s, x, y, z): return s.S + s.T @ A(x, y, -z)
    def pc(s, x, y, z): return s.H + s.C @ A(x, y, -z)
    def zt(s, P): return -((P - s.S) @ s.T)[:, 2]
    def centerZ(s, P): return -((P - s.H) @ s.C)[:, 2]
    def xt(s, P): t = s.zt(P); a = ss(-.05, .085, t); e = ss(LT - .055, LT + .055, t); w = ss(2 * LT - .055, 2 * LT - .005, t); return {"torso": 1 - a, "upper_+": a * (1 - e), "tail2+": a * e * (1 - w), "fire+": a * e * w}
    def xc(s, P): t = s.centerZ(P); a = ss(-.09, .10, t); e = ss(LS - .06, LS + .06, t); w = ss(2 * LS - .06, 2 * LS - .005, t); return {"torso": 1 - a, "thigh+": a * (1 - e), "pincer+": a * e * (1 - w), "block2+": a * e * w}
    def body2(s, D, color2, k=.10, **o): s.L += [blob(p, r, color2=color2, k=k, bones_="torso", **o) for p, r in D]
    def leg(s, rt, rc, time_, mc, thigh=1., role_=1., **o):
        """rt, rc: radii (root, middle, knee, mid-shin, ankle) of front and hind legs"""
        q = dict(color2=time_, bones_=s.xt, **o); r = dict(color2=mc, bones_=s.xc, **o)
        s.P += [blob(s.pt(.004, .012, 0), np.array((.092, .098, .118)) * role_, R=s.T, k=.075, **q), pipe([s.pt(0, 0, .02), s.pt(0, .006, .13), s.pt(0, .008, LT)], rt[:3], k=.05, **q), pipe([s.pt(0, .008, LT), s.pt(0, .002, LT + .10), s.pt(0, 0, 2 * LT - .02)], rt[2:], k=.025, **q),
                blob(s.pc(-.012, .015, .045), np.array((.118, .150, .160)) * thigh, R=s.C, k=.07, **r), pipe([s.pc(0, .02, .06), s.pc(0, .015, .16), s.pc(0, .012, LS)], rc[:3], k=.045, **r), pipe([s.pc(0, .012, LS), s.pc(0, -.012, LS + .10), s.pc(0, -.012, 2 * LS - .03)], rc[2:], k=.022, **r)]
    def hoof(s, r, color2, guard2=False, high_=.075, **o):
        """hooves on all four legs; guard2: cloven"""
        for (R, p), x in ((s.BT, "fire+"), (s.BC, "block2+")):
            X = lambda a, b, c: p + R @ A(a, b, c); q = dict(color2=color2, bones_=x, shine=.85, outline=.5, layer_=GLAZE, tso=.3, **o)
            for a in ((-.45, .45) if guard2 else (0,)): s.P.append(pipe([X(a * r * .9, -.004, high_ * .45), X(a * r * 1.05, -.030, -high_ * .62)], [r * (.62 if guard2 else .84), r * (.74 if guard2 else 1.08)], k=.004, **q))
    def table(s, r, color2, overreach=0., fingers=4, swipe=None, dt=1., **o):
        """padded paw with toes"""
        for (R, p), x, d in ((s.BT, "fire+", overreach), (s.BC, "block2+", overreach + .03)):
            X = lambda a, b, c: p + R @ A(a, b, c); q = dict(color2=color2, bones_=x, **o); s.P += [blob(X(0, -.012, -.004), (r, r * 1.2 + d * .6, r * .72), R=R, k=.03, **q), blob(X(0, -.055 - d, -.016), (r * 1.05, r * .76, r * .55), R=R, k=.025, **q)]
            for i in range(fingers):
                a = (i - (fingers - 1) / 2) * r * 2.05 / fingers * 1.05; s.P.append(blob(X(a, -.098 - d + abs(a) * .5, -.020), (r * 1.25 / fingers, r * .47, r * .45), R=R, k=.006, mem=.012, **q))
                if swipe is not None: s.P.append(pipe([X(a, -.125 - d + abs(a) * .5, -.018), X(a * 1.05, -.165 - d + abs(a) * .5, -.040)], [r * .15, r * .02], k=.003, color2=swipe, bones_=x, shine=.9, layer_=GLAZE))
    def rush(s, step_=.0135, faces_=9000, spikes=None, tumble=2, tau=.08, maximum_=20000): Q = s.L + thread2(s.P); return assemble(Q, step_, faces_, spikes, tumble, .009, tau, maximum_)
def tail_tube(r, color2, overreach=1.0, n=48, k=14, layer_=LONG_, shine=.45, offset_=None, tso=.5):
    """tail along z, length 1.298; r(u), color2(P, N, u, w), offset_(u) -> (x, y)"""
    DL = .118 * 11 * overreach
    def f(u, w): q = r(u, w) if r.__code__.co_argcount > 1 else r(u); a = offset_(u) if offset_ else (0, 0); return np.stack([np.cos(w * tau) * q + a[0], np.sin(w * tau) * q + a[1], -.05 + (DL + .05) * u], 1)
    m = curved_eye(f, n, k, color2, (0, 0, 0), shine, 1)
    if (m["n"] * (m["v"] * A(1, 1, 0))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return dt(m, layer_, tso)
# ------------------------------------------------ eyes, ears, fur for animal heads (the game's eye joints: ±.185, -.313, .245, pre-scaled 1.06, .55, 1.08)
def small_eye(color2, style_=0, rx=.118, rz=.142, rotate_=.42, noodle=(.07, .05, .06), thread=.12, out_=0., high_=0., R=.0115, tail2=.30):
    """returns a function(s) for both eyes; mi: eyelid rim color, None for none"""
    def f(s):
        p = (s * out_, 0, high_); L = [mat9(p, rx, rz, thread, color2, style_, rotate_=s * rotate_)]
        if noodle is not None: L.append(dt(mesh_grid([eyelid_(p, rx * 1.02, rz * 1.01, s * rotate_, R=R, a0=.22, a1=2.92, thread=thread * 1.05, s=s, color2=noodle, tail2=tail2)], .0075, 320), 0))
        return merge(L)
    return f
def ear_leaf(H=.38, W=.15, tiltAngle=.04, depth_=.0, outdoors=(.7, .4, .25), indoors=(.95, .70, .60), bend2=1.75, nose=1.5, thread=.03, layer_=LONG_, ch=None, n=18):
    """two-layer curled ear, upright along z, inner ear facing -y"""
    def f(u, w): a = (w - .5) * 2; r = W * np.maximum(1 - u ** nose, 0) ** .85 * (.62 + .38 * ss(0, .35, u)) + .002; return np.stack([np.sin(a * bend2) * r + tiltAngle * u * u, np.cos(a * bend2) * r * .62 - .03 + depth_ * u * u, -.06 + (H + .06) * (u ** .95) * (1.06 - .06 * np.abs(a) ** 2)], 1)
    ng = np.array(outdoors, F); tg = np.array(indoors, F); m = curved_eye(f, n, 16, (lambda P, N, u, w: mix_(ng, ng if ch is None else np.array(ch, F), ss(.70, .95, u))), (0, 0, 0), .5, 1, thread=thread); q = curved_eye(lambda u, w: f(u * .90 + .01, .5 + (w - .5) * .84) + A(0, -.6 * thread - .004, .004), 14, 10, lambda P, N, u, w: tg * (.62 + .38 * ss(0, .5, u) * ss(1.0, .5, np.abs(w - .5) * 2))[:, None], (0, 0, 0), .4, .7)
    if q["n"][:, 1].mean() > 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
    q["o"] = ss(.20, -.05, q["v"][:, 2]) * .6; return merge([dt(m, layer_), dt(q, layer_)])
def flipOver(m, s): return m if s > 0 else dual2(m, s=(-1, 1, 1))
def blotch_(a, b, canopy=6., s=0, n3=.5):
    """fur color: a underneath, b on the back, plus noise"""
    a, b = np.array(a, F), np.array(b, F); return lambda P, N: mix_(a, b, np.clip(.45 + n3 * N[:, 2] + (fbm(P, canopy, s) - .5) * .7, 0, 1))
def pump(D, r, c1, c2, k=.022, **o):
    """several mane tufts: D is a list of [root, middle, tip]; lighter toward the tip"""
    out_ = []
    for i, (a, b, c) in enumerate(D):
        a, c = np.asarray(a, F), np.asarray(c, F); x, y, d = np.array(c1, F), np.array(c2, F), c - a; color2 = (lambda P, N, a=a, d=d, x=x, y=y: mix_(x, y, np.clip(((P - a) @ d) / float(d @ d) + .25 * np.sin(P[:, 0] * 60 + P[:, 2] * 40), 0, 1))); out_.append(curved_tube([a, b, c], lambda u, q=(r[i] if np.ndim(r) else r): q * sin(pi * min(1, .26 + .74 * u)) ** .8 + .003, n=5, color2=color2, k=k, **{**dict(shine=.62, outline=1, layer_=LONG_), **o}))
    return out_
def string_(D, r, color2, layer_=ROLES_, step_=.0095, faces_=700, **o): return dt(mesh_grid([curved_tube(D, r, color2=color2, k=.004, **{"shine": .5, "outline": .5, **o})], step_, faces_), layer_)
