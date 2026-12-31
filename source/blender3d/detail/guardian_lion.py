"""Toolkit for the high-quality meshes of the zodiac chapters. One file per chapter (horse.py, tiger.py...), run:
   blender -b --factory-startup --python source/blender3d/detail/horse.py
Base meshes are extracted from the game by _tam/dep/ghi.js (goc_<chapter>.json). Meshes defined in the chapter file are remodelled from scratch; the rest are auto-blended into smooth skin, with added bumps, materials and ambient occlusion.
Output is web/data/dep_<chapter>.js; web/mesh3d.js loads it and swaps the contents of exactly the mesh "name.number#vertexcount"."""
import sys, os, time, zlib
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_, os.path.join(H_, "..")]
from extras import *
import extras, sculpt as _nan
GOC = os.path.join(H_, "..", "..", "_tam", "dep"); WEB = os.path.join(H_, "..", "..", "web", "data")
# materials, matching the numbers in the shader (web/scene3d.js)
LONG_, VAI_, GO_, KIM, DA_, LA_, THIT, MEN, MAT_, DAT_, VAY, MA, ROM, CO_, GIAY, NCO, NDAT, NLAT, NCAT, DOI = 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 21, 22, 23, 24
def V3(*c): return np.array(c, F)
def tron(a, b, u): u = np.asarray(u, F); return np.asarray(a, F) + (np.asarray(b, F) - np.asarray(a, F)) * (u[:, None] if u.ndim else u)
def kc(P, p, r=1.0): return np.linalg.norm((P - A(*p)) / np.asarray(r, F), axis=1)
def dt(m, c=0, t=.5): m["l"] = np.tile(A(c, t), (len(m["v"]), 1)); return m

# ------------------------------------------------ line painting: subdivide triangles at color changes so stripes and streaks stay crisp
def _mau(L, V, N):
    K = [k for k in L if not k.tru]; D = np.stack([k.f(V) for k in K], 1); lay = lambda x: np.asarray(x(V, N) if callable(x) else np.broadcast_to(np.asarray(x, F), (len(V), 3)), F); mem = np.array([k.mem or max(.004, k.k * .25) for k in K], F); W = np.exp(-(D - D.min(1, keepdims=True)) / mem); W /= W.sum(1, keepdims=True); J = W.argmax(1)
    return dict(c=sum(W[:, j:j + 1] * lay(k.mau) for j, k in enumerate(K)), e=sum(W[:, j:j + 1] * lay(k.sang) for j, k in enumerate(K)), l=np.stack([np.array([k.lop for k in K], F)[J], np.array([k.tso for k in K], F)[J]], 1))
def net(M, L, lmin=.006, tau=.07, lan=3, toida=26000):
    for _ in range(lan):
        V, I = M["v"], M["i"]; E = np.sort(np.vstack([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); u, k = np.unique(E, axis=0, return_inverse=True); k = k.ravel(); a, b = u.T
        dc = np.maximum(np.abs(M["c"][a] - M["c"][b]).max(1), np.abs(M["e"][a] - M["e"][b]).max(1)); dai = np.linalg.norm(V[a] - V[b], axis=1); cat = (dc > tau) & (dai > lmin * 1.6)
        if not cat.any() or len(V) + cat.sum() > toida: break
        moi = -np.ones(len(u), int); moi[cat] = len(V) + np.arange(cat.sum()); x, y = a[cat], b[cat]; Q = (V[x] + V[y]) / 2; n = M["n"][x] + M["n"][y]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]
        Q = (Q - np.clip(truong(L, Q), -lmin, lmin)[:, None] * n * .9).astype(F); q = _mau(L, Q, n)
        for t in "go": M[t] = np.concatenate([M[t], (M[t][x] + M[t][y]) / 2])
        if "x" in M: M["x"] = {t: np.concatenate([w, (w[x] + w[y]) / 2]) for t, w in M["x"].items()}
        M["v"] = np.vstack([V, Q]); M["n"] = np.vstack([M["n"], n]).astype(F)
        for t in "cel": M[t] = np.vstack([M[t], q[t]]).astype(F)
        m = moi[k].reshape(3, -1).T; T = []; so = (m >= 0).sum(1); T.append(I[so == 0])
        for r in range(3):
            i0, i1, i2 = I[:, r], I[:, (r + 1) % 3], I[:, (r + 2) % 3]; m0, m1, m2 = m[:, r], m[:, (r + 1) % 3], m[:, (r + 2) % 3]
            s = (so == 1) & (m0 >= 0); T += [np.stack([i0, m0, i2], 1)[s], np.stack([m0, i1, i2], 1)[s]]; s = (so == 2) & (m2 < 0); T += [np.stack([m0, i1, m1], 1)[s], np.stack([i0, m0, m1], 1)[s], np.stack([i0, m1, i2], 1)[s]]
        s = so == 3; T += [np.stack([I[:, 0], m[:, 0], m[:, 2]], 1)[s], np.stack([m[:, 0], I[:, 1], m[:, 1]], 1)[s], np.stack([m[:, 2], m[:, 1], I[:, 2]], 1)[s], m[s]]; M["i"] = np.vstack(T).astype(np.int32)
    return M
def dung(L, buoc, tam=6000, gai=None, lan=3, lmin=.006, tau=.07, toida=26000):
    """build the mesh then paint lines"""
    M = luoi(L, buoc, tam, gai); return net(M, L, lmin, tau, lan, toida) if lan else M

# ------------------------------------------------ ray-cast ambient occlusion, for meshes made of many parts
_TIA = (lambda n: np.stack([np.sqrt(1 - (z := (np.arange(n) + .5) / n)) * np.cos(np.arange(n) * 2.39996), np.sqrt(1 - z) * np.sin(np.arange(n) * 2.39996), np.sqrt(z)], 1).astype(F))(16)
def khuat(M, xa=None, manh=.80):
    V, N = M["v"], M["n"]; cao = float(np.linalg.norm(V.max(0) - V.min(0))); xa = xa or cao * .22; cay = BVHTree.FromPolygons(V.tolist(), M["i"].tolist()); _, d, k = np.unique(np.round(np.hstack([V, N * .5]), 3), axis=0, return_index=True, return_inverse=True); k = k.ravel(); o = np.zeros(len(d), F)
    T = np.cross(N[d], np.where(np.abs(N[d][:, 2:3]) < .9, A(0, 0, 1), A(1, 0, 0))); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-6)[:, None]; B = np.cross(N[d], T); lech = cao * .004
    for j, q in enumerate(d):
        p = V[q] + N[q] * lech; p = Vector(p.tolist()); s = 0
        for t in (_TIA[:, :1] * T[j] + _TIA[:, 1:2] * B[j] + _TIA[:, 2:] * N[q]).tolist():
            h = cay.ray_cast(p, Vector(t), xa)[3]
            if h is not None: s += 1 - h / xa
        o[j] = s / len(_TIA)
    M["o"] = np.maximum(M.get("o", 0) * .6, np.clip(o[k] * 1.35, 0, manh)).astype(F); return M

# ------------------------------------------------ eyes: material 9, in-eye coordinates stored in the emission channel; the shader draws iris, pupil and highlight
def mat9(p=(0, 0, 0), rx=.12, rz=.14, day=.075, mau=(.55, .32, .12), kieu=0, xoay=0., ngua=0., nghieng=0., lat=1, n=22, phu=.97):
    """kieu: 0 big round, 1 vertical slit, 2 horizontal slit, 3 small pupil; xoay: rotation about the vertical axis (positive turns toward +x)"""
    U, W = np.meshgrid(np.linspace(0, 1, n // 2 + 1), np.linspace(0, tau, n + 1), indexing="ij"); u, w = U.ravel(), W.ravel(); r = np.sin(u * pi / 2 * phu); x, z = r * np.cos(w), r * np.sin(w); y = -np.cos(u * pi / 2 * phu)
    v = np.stack([x * rx, y * day, z * rz], 1); nn = np.stack([x / rx, y / day, z / rz], 1); nn /= np.linalg.norm(nn, axis=1)[:, None]; k = np.arange(len(u)).reshape(n // 2 + 1, n + 1); q = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4); I = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    if np.einsum("ij,ij->i", np.cross(v[I[:, 1]] - v[I[:, 0]], v[I[:, 2]] - v[I[:, 0]]), nn[I[:, 0]] + nn[I[:, 1]] + nn[I[:, 2]]).sum() < 0: I = I[:, ::-1]
    m = dict(v=v.astype(F), n=nn.astype(F), i=I, c=np.tile(np.array(mau, F), (len(u), 1)), e=np.stack([x * lat * .5 + .5, z * .5 + .5, -y], 1).astype(F), g=np.tile(A(1, .3), (len(u), 1)), o=np.zeros(len(u), F)); dt(m, MAT_, kieu / 3); return doi(m, p, (ngua, nghieng, xoay))
def mi_mat(p, rx, rz, xoay, R=.014, a0=.18, a1=2.95, mau=(.10, .07, .07), day=.05, duoi=.35, s=1, nhon=.6, **o):
    """upper eyelid rim: a bold stroke hugging the top half of the eye, outer corner flicked out"""
    c, q = cos(xoay), sin(xoay); D = []
    for i in range(9):
        t = a0 + (a1 - a0) * i / 8; u = i / 8 if s < 0 else 1 - i / 8; x, z, y = cos(t) * rx * (1 + duoi * .5 * max(0, u - .8) * 5), sin(t) * rz + duoi * .06 * max(0, u - .7) * 3, -day * .55; D.append((p[0] + x * c - y * q, p[1] + x * q + y * c, p[2] + z))
    r = [R * (.35 + 1.0 * sin(pi * min(1, .12 + .80 * (i / 8 if s < 0 else 1 - i / 8)))) for i in range(9)]; return ong(D, r, mau=mau, bong=.6, vien=.3, **{"k": .006, **o})

# ------------------------------------------------ automatically remodel a base mesh
def _phang(m): return len(m["goc"]["i"]) <= 24
def tu_nan(o, lop, tam=4200, mn=88, k=.26, kmax=.10, gai=None, giu=None, bo=None, min_giu=0., roi_het=False, ao=True):
    """lop(c, g, i, m) -> (material, parameter), or None to drop the part; giu(m, i): keep lines as they are"""
    ms = tach(o); dac = []; roi = []
    for i, m in enumerate(ms):
        if bo and bo(m, i): continue
        m["cl"] = lop(m["c"].mean(0), float(m["g"][:, 0].mean()), i, m); kt = np.ptp(m["v"], 0); la = len(m["vong"]) == 1 or len(m["vong"]) > 2; (roi if roi_het or la or m["e"].max() > .55 or kt.max() < min_giu or (giu and giu(m, i)) else dac).append(m)
    ra = []; tr = None; h = .01
    if dac:
        V = np.vstack([m["v"] for m in dac]); h = float(np.ptp(V, 0).max()) / mn; be = lambda m: (np.sort(np.ptp(m["v"], 0))[0] if len(m["vong"]) != 2 else 2 * min(float(np.linalg.norm(m["hv"][L] - m["hv"][L].mean(0), axis=1).max()) for L in m["vong"])) < 3.2 * h; them = [m for m in dac if _phang(m) or be(m)]; dac = [m for m in dac if not any(m is x for x in them)]; roi += them
    if dac:
        V = np.vstack([m["v"] for m in dac]); h = float(np.ptp(V, 0).max()) / mn; L = []
        for m in dac: q = np.sort(np.ptp(m["v"], 0)); day = q[0] if len(m["vong"]) != 2 else min(q[0], 2 * float(np.linalg.norm(m["hv"][m["vong"][0]] - m["hv"][m["vong"][0]].mean(0), axis=1).max())); L.append(khoi_luoi(m, h * .8 if day > 4 * h else max(day / 5, h * .3), max(h * .6, min(kmax, day * k)), lop=m["cl"][0], tso=m["cl"][1], sac=True))
        M = luoi(L, h, tam, gai); M = net(M, L, h * .30, .14, 2, int(len(M["v"]) * 2.1)); ra.append(M); tr = L
    for m in roi:
        q = dict(m["goc"]) if len(m["vong"]) == 1 or len(m["goc"]["i"]) > 150 or _phang(m) else {x: m[x] for x in "vncegio"} if len(m["goc"]["i"]) > 60 and len(m["i"]) < 1200 else dict(m["goc"])
        if _phang(m) and len(m["goc"]["i"]) == 12 and not m["vong"]: q = vat(q)
        ra.append(dt(q, *m["cl"]))
    if not ra: return None
    M = gop(ra); return khuat(M) if ao and len(M["v"]) < 30000 else M
def vat(m, k=.16):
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
def lop_mau(nen=(VAI_, .5), vang=True, them=None):
    """guess the material from color and gloss: glossy yellow is metal, skin color is skin"""
    def f(c, g, i, m):
        if them:
            r = them(c, g, i, m)
            if r is not None: return r
        if vang and c[0] > .75 and .45 < c[1] < .88 and c[2] < .50 and g >= .85: return (KIM, .7)
        return nen
    return f

# ------------------------------------------------ humans: new head, hands, feet; keep the old skeleton and belongings
def dau_nguoi(da=(.95, .74, .60), toc=(.07, .06, .09), mat=(.30, .17, .08), kieu="bui", mo=0., may=0., gia=False, mieng=(.62, .22, .20), rmat=(.082, .108), ngheo=0., rau=None, lop=THIT, moi=1., than_=None, ma_hong=.5):
    """chibi human head: origin at neck, facing -y. kieu: bui, choai (shaved tuft), ngan, dai, troc"""
    dd = np.array(da, F); hong = lambda P, N: tron(tron(dd, dd * A(1.03, .72, .70), np.maximum(np.exp(-kc(P, (.215, -.30, .235), .075) ** 2), np.exp(-kc(P, (-.215, -.30, .235), .075) ** 2)) * ma_hong), dd * A(1.02, .80, .74), np.exp(-kc(P, (0, -.385, .285), .035) ** 2) * .5)
    d = dict(mau=hong, bong=.42, vien=.6, lop=lop); L = [bau((0, .015, .400), (.372, .355, .350), k=.03, **d), bau((0, -.065, .250), (.300, .272, .200), k=.10, **d), bau((0, -.215, .105), (.115, .105, .070), k=.10, **d), ong([(0, .02, .10), (0, .02, -.06)], [.105, .10], k=.04, **d), bau((0, -.352, .285), (.030, .040, .026), k=.028, **d)]
    tai = [bau((.372, .02, .300), (.045, .070, .095), R=(0, .12, .35), k=.02, **d), bau((.402, -.012, .300), (.022, .040, .060), k=.012, tru=True)]; L += soi(tai)
    if gia: L += soi([ong([(.09, -.355, .455), (.19, -.335, .475)], .008, tru=True, k=.02), ong([(.10, -.330, .205), (.165, -.285, .165)], .010, tru=True, k=.025)])
    xm, zm = .148, .362; ym = -.292; M = [dung(L, .0125, 4200, lan=1, lmin=.012)]
    for s in (1, -1):
        M.append(mat9((s * xm, ym, zm), *rmat, .062, mat, 0, xoay=s * .40, lat=1)); M.append(dt(luoi([mi_mat((s * xm, ym, zm), rmat[0] * 1.03, rmat[1] * 1.02, s * .40, R=.0125, a0=.30, a1=2.84, day=.090, s=-s, mau=(.07, .045, .05))], .006, 260), 0)); c = tuple(np.array(toc) * .9 + .03) if not gia else (.90, .89, .86)
        M.append(dt(luoi([ongcong([(s * .070, -.352, zm + rmat[1] + .052 - .030 * mo + .02 * may), (s * .150, -.340, zm + rmat[1] + .078 + .01 * mo), (s * .235, -.282, zm + rmat[1] + .050 + .030 * mo)], lambda u: .0155 * sin(pi * (.12 + .74 * u)) * (1.7 if gia else 1.05), mau=c, k=.003)], .0062, 260), LONG_, .5))
    if moi: M.append(dt(luoi([ongcong([(-.052, -.318, .172 + .010), (0, -.336, .162), (.052, -.318, .172 + .010)], [.004, .0085, .004], mau=mieng, bong=.7, k=.003)], .004, 140), 0))
    T = toc_nguoi(kieu, toc)
    if T: M.append(T)
    if rau: M.append(rau_nguoi(rau if isinstance(rau, (tuple, list)) else (.93, .92, .88)))
    return khuat(gop(M), .28, .7)
def toc_nguoi(kieu, toc):
    t = np.array(toc, F); mau = lambda P, N: tron(t * .75, t * 1.5 + .02, np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 26 + P[:, 2] * 5), 0, 1) * np.clip(N[:, 2] * .6 + .5, 0, 1)); d = dict(mau=mau, bong=.62, vien=.9, lop=LONG_); L = []
    if kieu == "troc": return None
    if kieu == "choai":      # shaved head, leaving a tuft on top and two side buns
        L = [bau((0, -.02, .735), (.105, .115, .045), k=.02, **d), tum((0, -.02, .75), (.02, .05, .95), .055, k=.03, **d), tum((.02, -.03, .75), (.08, -.10, .87), .040, k=.02, **d)] + soi([bau((.335, .03, .47), (.055, .085, .075), k=.02, **d), tum((.35, .02, .46), (.41, -.02, .33), .042, k=.02, **d)]); return dt(dung(L, .0115, 1800, lan=0), LONG_)
    voi = bau((0, .03, .418), (.398, .378, .372), k=.02, **d); mat_ = bau((0, -.30, .270), (.315, .26, .262 if kieu != "ngan" else .30), k=.03, tru=True); L = [voi]; L2 = []
    for x, z0, x1, z1, r in ((-.05, .70, -.19, .475, .075), (.04, .705, .10, .500, .075), (.14, .67, .27, .455, .070), (-.15, .66, -.30, .440, .065)): L2.append(tum((x, -.26, z0), (x1, -.395 + .5 * abs(x1) ** 1.6, z1), r, k=.02, **d))      # bangs
    if kieu in ("bui", "dai"): L2 += soi([tum((.34, -.10, .47), (.355, -.14, .13), .055, k=.02, **d)])
    if kieu == "bui": L2 += [bau((0, .07, .80), (.125, .125, .105), k=.02, **d), ong([(0, .06, .735), (0, .065, .745)], .10, k=.01, mau=(.70, .16, .14), lop=VAI_), tum((.05, .10, .86), (.13, .15, .97), .035, k=.01, **d)]
    if kieu == "dai": L2 += [ong([(0, .20, .50), (0, .33, .10), (0, .34, -.45)], [.30, .26, .17], dep=((0, 1, 0), 1.9), k=.05, **d)] + soi([ong([(.25, .12, .40), (.33, .12, .0), (.27, .12, -.42)], [.13, .11, .045], k=.04, **d)])
    if kieu == "ngan": L2 += [tum((0, .30, .30), (0, .42, .08), .11, k=.03, **d)]
    return dt(dung([voi, mat_] + L2, .0125, 3400, gai=lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1] + .02) * 22 + P[:, 2] * 7), lan=0), LONG_)
def rau_nguoi(c):
    d = dict(mau=lambda P, N: tron(np.array(c, F) * .82, np.array(c, F), np.clip(.5 + .5 * np.sin(P[:, 0] * 90), 0, 1)), lop=LONG_, bong=.5, vien=.9); L = [ongcong([(0, -.30, .12), (0, -.36, -.06), (0, -.34, -.34)], [.085, .085, .012], k=.03, **d)] + soi([ongcong([(.03, -.355, .205), (.12, -.355, .155), (.20, -.36, .02)], [.024, .030, .006], k=.012, **d), ongcong([(.10, -.28, .10), (.10, -.33, -.05), (.05, -.335, -.24)], [.055, .050, .008], k=.02, **d)]); return dt(dung(L, .0095, 1500, lan=0), LONG_)
def ban_tay(s, da=(.95, .74, .60), nam=.8, lop=THIT, f=1.):
    """hand at the end of the forearm (0, -.015, -.36), fingers curl toward -y. nam: 0 open, 1 fist"""
    d = dict(mau=np.array(da, F), bong=.42, vien=.6, lop=lop); L = [ong([(0, 0, -.27), (0, -.005, -.33)], [.047, .052], k=.02, **d), bau((0, -.012, -.375), (.066, .050, .066), k=.025, **d)]
    for i, x in enumerate((-.044, -.015, .015, .044)):
        a = 1 - abs(x) * 3; q = [(x, -.012, -.410), (x * 1.08, -.030 - .035 * nam, -.468 + .02 * nam), (x * 1.10, -.036 - .085 * nam, -.505 + .075 * nam)]; L.append(ong(q, [.0225, .0215, .018], k=.007, **d))
    L.append(ong([(-s * .050, -.030, -.350), (-s * .078, -.064, -.378), (-s * .060, -.098, -.402)], [.026, .024, .018], k=.014, **d)); return dt(luoi(L, .0085, 1100), lop)
def ban_chan(kieu, c, da=(.95, .74, .60), lop=THIT):
    """foot around (0, -.06, -.425). kieu: tran, giay, hai (curled toe)"""
    if kieu == "tran":
        d = dict(mau=np.array(da, F), bong=.4, vien=.6, lop=lop); L = [ong([(0, .0, -.30), (0, .005, -.40)], [.056, .055], k=.03, **d), bau((0, .03, -.432), (.056, .060, .044), k=.03, **d), bau((0, -.075, -.440), (.068, .095, .036), k=.03, **d)] + [bau((x, -.165 + abs(x) * .45, -.447), (.019 if i else .026, .032, .023), k=.007, **d) for i, x in enumerate((-.040, -.008, .020, .046))]; return dt(luoi(L, .0095, 900), lop)
    d = dict(mau=np.array(c, F), bong=.55, vien=.7, lop=VAI_); L = [ong([(0, 0, -.30), (0, 0, -.42)], [.066, .070], k=.03, **d), bau((0, -.075, -.425), (.078, .125, .050), k=.04, **d)]
    if kieu == "hai": L.append(ongcong([(0, -.17, -.43), (0, -.235, -.405), (0, -.245, -.345)], [.045, .030, .008], k=.03, **d))
    L.append(hop((0, -.065, -.468), (.076, .135, .012), .012, mau=(.94, .90, .82), lop=VAI_, k=.004)); return luoi(L, .0095, 900)

class Chuong:
    def __init__(s, id, kho=None):
        s.id = s.vt = id; s.L = {}; s.K = Kho(True); s.t = time.time(); s.D = {}; s.co = set(); s.ham = {}; s.xg = None; s.goc = None
        s.o = []
        for x in (kho or [id]):
            for q in json.load(open(os.path.join(GOC, f"goc_{x}.json"))):
                if q["P"]: q["n"] = len(q["P"]) // 3; q["kk"] = f"{q['k']}#{q['n']}"; s.o.append(q)
        s.theo = {}; [s.theo.setdefault(q["k"], []).append(q) for q in s.o]
        a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; s.chi = a      # only model meshes whose names start with these strings (quick test)
    def lay(s, k): L = s.theo[k] if "#" not in k else [q for q in s.o if q["kk"] == k]; return L[-1]
    def can(s, k, q=None):
        if s.chi and not any(k.startswith(c) for c in s.chi): return False
        if not PHAN: return True
        q = q or (s.theo.get(k) or [None])[-1]; return zlib.crc32((str(_van(q)) if q else k).encode()) % PHAN[1] == PHAN[0]
    def dat(s, k, m, ao=False):
        """replace mesh k (name.number, or name.number#vertices when names collide) with mesh m"""
        o = s.lay(k); s.co.add(o["kk"]); ten = getattr(m, "__name__", "<lambda>")
        if ten != "<lambda>":      # one named function used by several meshes: build only once, same part
            if (s.chi and not s.can(k, o) and not any(k.startswith(x) for x in s.chi)) or (PHAN and zlib.crc32(ten.encode()) % PHAN[1] != PHAN[0]): return
            if ten in s.ham: s.L[o["kk"]] = s.D[_van(o)] = s.ham[ten]; return
        elif not s.can(k, o): return
        m = m() if callable(m) else m
        if ao: khuat(m)
        assert np.isfinite(m["v"]).all(), k; s.L[o["kk"]] = s.K.them(m); s.D[_van(o)] = s.L[o["kk"]]; s.ham[ten] = s.L[o["kk"]]; return m
    def da(s, m):
        s.L[s.vt + ".da"] = s.K.them(m, XUONG_)
    def duoi(s, m): s.L[s.vt + ".duoi"] = s.K.them(m)
    def tu_dong(s, ten, lop=(VAI_, .5), bo=(), **o):
        """auto-model every mesh of character ten still missing"""
        for q in s.o:
            if q["k"].split(".")[0] != ten or q["kk"] in s.L or q["kk"] in s.co or q["k"] in bo or not s.can(q["k"], q): continue
            v = _van(q)
            if v in s.D: s.L[q["kk"]] = s.D[v]; continue
            f = lop if callable(lop) else lop_mau(lop); i = int(q["k"].split(".")[1]); kw = {a: (b(i, q) if a in ("tam", "mn", "gai", "giu", "k", "kmax", "roi_het", "bo") and callable(b) and getattr(b, "theo_khoi", False) else b) for a, b in o.items()}
            try: m = tu_nan(q, f, **kw)
            except Exception as e: print("BỎ", q["kk"], repr(e)[:200]); continue
            if m is None or not np.isfinite(m["v"]).all() or len(m["v"]) > 65000: print("HỎNG", q["kk"]); continue
            s.L[q["kk"]] = s.D[v] = s.K.them(m)
    def nguoi(s, ten, da=(.95, .74, .60), dau=None, chan=None, nam=.8, lop=(VAI_, .5), nep=.012, them_lop=None, tay=True, b=(3, 7), than=True, giu_dau=14, bo_dau=(), dau_them=None, **o):
        """rebuild a person from nguoi() in zodiac3d.js: new head, hands, feet; clothes with folds; attached items are kept"""
        f = lop_mau(lop, them=them_lop); G = lambda i: s.lay(f"{ten}.{i}"); nepv = lambda P: nep * (np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 11 + 3 * nhieu(P, 3.0) * 2 + P[:, 2] * 2) * ss(.55, -.5, P[:, 2]) + .8 * np.sin(P[:, 2] * 34 + 5 * nhieu(P, 4.0, 2)) * ss(.0, .5, np.abs(P[:, 0]) * 2) * .35)
        if than and s.can(f"{ten}.0"): q = G(0); s._ghi(q, tu_nan(q, f, tam=5200, mn=104, gai=nepv))
        if dau is not None and s.can(f"{ten}.1"):
            q = G(1); m = [dau_nguoi(da=da, **dau)]; x = tu_nan(q, f, tam=4200, mn=96, bo=lambda m, i: i < giu_dau or i in bo_dau) if len(set(range(giu_dau, len(q["M"]))) - set(bo_dau)) else None
            if x: m.append(x)
            if dau_them: m.append(dau_them())
            s._ghi(q, khuat(gop(m), .3, .75))
        for b, sg in ((b[0], 1), (b[1], -1)):
            if tay and s.can(f"{ten}.{b + 1}"):
                q = G(b + 1); x = tu_nan(q, f, tam=1500, mn=60, bo=lambda m, i: 0 < i < 3); s._ghi(q, khuat(gop([y for y in (x, ban_tay(sg, da, nam)) if y])))
            if chan and s.can(f"{ten}.{b + 3}"):
                q = G(b + 3); x = tu_nan(q, f, tam=900, mn=56, bo=lambda m, i: i == 1); s._ghi(q, khuat(gop([y for y in (x, ban_chan(chan[0], chan[1] if len(chan) > 1 else (.2, .15, .15), da)) if y])))
        s.tu_dong(ten, f, tam=o.pop("tam", 2600), mn=o.pop("mn", 72), **o)
    def _ghi(s, q, m): s.L[q["kk"]] = s.D[_van(q)] = s.K.them(m)
    def xong(s):
        d = dict(f=3, L=s.L, buf=s.K.xong())
        if s.vt + ".da" in s.L: d.update(xuong=XUONG_, goc=goc_xuong())
        if PHAN: os.makedirs(os.path.join(GOC, "phan"), exist_ok=True); json.dump(dict(d, chi=s.chi), open(os.path.join(GOC, "phan", f"{s.id}_{PHAN[0]}.json"), "w")); print("PHẦN", s.id, PHAN[0], len(s.L), "khối", s.K.tam, "tam giác", round(time.time() - s.t, 1), "s"); return
        t = f'(window.HS_DEP=window.HS_DEP||{{}})["{s.id}"]=' + json.dumps(d, separators=(",", ":")) + ";\n"; p = os.path.join(WEB, f"dep_{s.id}.js")
        if s.chi and os.path.exists(p):      # trial: merge with the old file
            c = json.loads(open(p, encoding="utf8").read().split("=", 2)[2].rstrip().rstrip(";")); b = bytearray(base64.b64decode(c["buf"])); b += b"\0" * (len(b) % 2); e = len(b); b += s.K.b
            for k, r in s.L.items(): r = list(r); r[0] += e; r[2] += e; r[6:] = [x + e for x in r[6:]]; c["L"][k] = r
            for x in ("xuong", "goc"):
                if x in d: c[x] = d[x]
            c["buf"] = base64.b64encode(bytes(b)).decode(); t = f'(window.HS_DEP=window.HS_DEP||{{}})["{s.id}"]=' + json.dumps(c, separators=(",", ":")) + ";\n"
        open(p, "w", encoding="utf8", newline="").write(t); print("XONG", s.id, len(s.L), "khối", s.K.dinh, "đỉnh", s.K.tam, "tam giác", round(len(t) / 1e6, 2), "MB", round(time.time() - s.t, 1), "s")
def _van(o):
    if "van" not in o: o["van"] = (o["n"], zlib.crc32((str(o["P"][:240]) + str(o["C"][:90]) + str(o["P"][-60:])).encode()))
    return o["van"]
PHAN = tuple(int(x) for x in os.environ["DEP_PHAN"].split("/")) if os.environ.get("DEP_PHAN") else None      # "i/n": only build part i of n parts, _tam/dep/dung.sh merges them

# ------------------------------------------------ skin over the player's skeleton, using the cat's rig
from cat import tu_the_goc, LT, LS, VAI, HONG, XUONG as XUONG_
def goc_xuong():
    G = {}
    for t in ("tren", "duoi", "ban", "dui", "cang", "chan"):
        for s in (1, -1): R, p = tu_the_goc(s)[t]; G[t + ("+" if s > 0 else "-")] = [[round(float(x), 5) for x in p], [round(float(x), 5) for x in R.ravel()]]
    return G
class Than:
    """quadruped body: add meshes to s.L (whole body), s.P (one side, mirrored). s.t(), s.c(): coordinates along the front and hind legs; z is the distance from the leg root"""
    def __init__(s): G = tu_the_goc(1); s.T, s.S = G["tren"]; s.C, s.H = G["dui"]; s.BT, s.BC = G["ban"], G["chan"]; s.L = []; s.P = []
    def pt(s, x, y, z): return s.S + s.T @ A(x, y, -z)
    def pc(s, x, y, z): return s.H + s.C @ A(x, y, -z)
    def zt(s, P): return -((P - s.S) @ s.T)[:, 2]
    def zc(s, P): return -((P - s.H) @ s.C)[:, 2]
    def xt(s, P): t = s.zt(P); a = ss(-.05, .085, t); e = ss(LT - .055, LT + .055, t); w = ss(2 * LT - .055, 2 * LT - .005, t); return {"than": 1 - a, "tren+": a * (1 - e), "duoi+": a * e * (1 - w), "ban+": a * e * w}
    def xc(s, P): t = s.zc(P); a = ss(-.09, .10, t); e = ss(LS - .06, LS + .06, t); w = ss(2 * LS - .06, 2 * LS - .005, t); return {"than": 1 - a, "dui+": a * (1 - e), "cang+": a * e * (1 - w), "chan+": a * e * w}
    def than(s, D, mau, k=.10, **o): s.L += [bau(p, r, mau=mau, k=k, xuong="than", **o) for p, r in D]
    def chan(s, rt, rc, mt, mc, dui=1., vai=1., **o):
        """rt, rc: radii (root, middle, knee, mid-shin, ankle) of front and hind legs"""
        q = dict(mau=mt, xuong=s.xt, **o); r = dict(mau=mc, xuong=s.xc, **o)
        s.P += [bau(s.pt(.004, .012, 0), np.array((.092, .098, .118)) * vai, R=s.T, k=.075, **q), ong([s.pt(0, 0, .02), s.pt(0, .006, .13), s.pt(0, .008, LT)], rt[:3], k=.05, **q), ong([s.pt(0, .008, LT), s.pt(0, .002, LT + .10), s.pt(0, 0, 2 * LT - .02)], rt[2:], k=.025, **q),
                bau(s.pc(-.012, .015, .045), np.array((.118, .150, .160)) * dui, R=s.C, k=.07, **r), ong([s.pc(0, .02, .06), s.pc(0, .015, .16), s.pc(0, .012, LS)], rc[:3], k=.045, **r), ong([s.pc(0, .012, LS), s.pc(0, -.012, LS + .10), s.pc(0, -.012, 2 * LS - .03)], rc[2:], k=.022, **r)]
    def mong(s, r, mau, che=False, cao=.075, **o):
        """hooves on all four legs; che: cloven"""
        for (R, p), x in ((s.BT, "ban+"), (s.BC, "chan+")):
            X = lambda a, b, c: p + R @ A(a, b, c); q = dict(mau=mau, xuong=x, bong=.85, vien=.5, lop=MEN, tso=.3, **o)
            for a in ((-.45, .45) if che else (0,)): s.P.append(ong([X(a * r * .9, -.004, cao * .45), X(a * r * 1.05, -.030, -cao * .62)], [r * (.62 if che else .84), r * (.74 if che else 1.08)], k=.004, **q))
    def ban(s, r, mau, dai=0., ngon=4, vuot=None, dt=1., **o):
        """padded paw with toes"""
        for (R, p), x, d in ((s.BT, "ban+", dai), (s.BC, "chan+", dai + .03)):
            X = lambda a, b, c: p + R @ A(a, b, c); q = dict(mau=mau, xuong=x, **o); s.P += [bau(X(0, -.012, -.004), (r, r * 1.2 + d * .6, r * .72), R=R, k=.03, **q), bau(X(0, -.055 - d, -.016), (r * 1.05, r * .76, r * .55), R=R, k=.025, **q)]
            for i in range(ngon):
                a = (i - (ngon - 1) / 2) * r * 2.05 / ngon * 1.05; s.P.append(bau(X(a, -.098 - d + abs(a) * .5, -.020), (r * 1.25 / ngon, r * .47, r * .45), R=R, k=.006, mem=.012, **q))
                if vuot is not None: s.P.append(ong([X(a, -.125 - d + abs(a) * .5, -.018), X(a * 1.05, -.165 - d + abs(a) * .5, -.040)], [r * .15, r * .02], k=.003, mau=vuot, xuong=x, bong=.9, lop=MEN))
    def xong(s, buoc=.0135, tam=9000, gai=None, lan=2, tau=.08, toida=20000): Q = s.L + soi(s.P); return dung(Q, buoc, tam, gai, lan, .009, tau, toida)
def ong_duoi(r, mau, dai=1.0, n=48, k=14, lop=LONG_, bong=.45, lech=None, tso=.5):
    """tail along z, length 1.298; r(u), mau(P, N, u, w), lech(u) -> (x, y)"""
    DL = .118 * 11 * dai
    def f(u, w): q = r(u, w) if r.__code__.co_argcount > 1 else r(u); a = lech(u) if lech else (0, 0); return np.stack([np.cos(w * tau) * q + a[0], np.sin(w * tau) * q + a[1], -.05 + (DL + .05) * u], 1)
    m = mat_cong(f, n, k, mau, (0, 0, 0), bong, 1)
    if (m["n"] * (m["v"] * A(1, 1, 0))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return dt(m, lop, tso)
# ------------------------------------------------ eyes, ears, fur for animal heads (the game's eye joints: ±.185, -.313, .245, pre-scaled 1.06, .55, 1.08)
def mat_con(mau, kieu=0, rx=.118, rz=.142, xoay=.42, mi=(.07, .05, .06), day=.12, ra=0., cao=0., R=.0115, duoi=.30):
    """returns a function(s) for both eyes; mi: eyelid rim color, None for none"""
    def f(s):
        p = (s * ra, 0, cao); L = [mat9(p, rx, rz, day, mau, kieu, xoay=s * xoay)]
        if mi is not None: L.append(dt(luoi([mi_mat(p, rx * 1.02, rz * 1.01, s * xoay, R=R, a0=.22, a1=2.92, day=day * 1.05, s=s, mau=mi, duoi=duoi)], .0075, 320), 0))
        return gop(L)
    return f
def la_tai(H=.38, W=.15, nghieng=.04, sau=.0, ngoai=(.7, .4, .25), trong=(.95, .70, .60), cong=1.75, mui=1.5, day=.03, lop=LONG_, ch=None, n=18):
    """two-layer curled ear, upright along z, inner ear facing -y"""
    def f(u, w): a = (w - .5) * 2; r = W * np.maximum(1 - u ** mui, 0) ** .85 * (.62 + .38 * ss(0, .35, u)) + .002; return np.stack([np.sin(a * cong) * r + nghieng * u * u, np.cos(a * cong) * r * .62 - .03 + sau * u * u, -.06 + (H + .06) * (u ** .95) * (1.06 - .06 * np.abs(a) ** 2)], 1)
    ng = np.array(ngoai, F); tg = np.array(trong, F); m = mat_cong(f, n, 16, (lambda P, N, u, w: tron(ng, ng if ch is None else np.array(ch, F), ss(.70, .95, u))), (0, 0, 0), .5, 1, day=day); q = mat_cong(lambda u, w: f(u * .90 + .01, .5 + (w - .5) * .84) + A(0, -.6 * day - .004, .004), 14, 10, lambda P, N, u, w: tg * (.62 + .38 * ss(0, .5, u) * ss(1.0, .5, np.abs(w - .5) * 2))[:, None], (0, 0, 0), .4, .7)
    if q["n"][:, 1].mean() > 0: q["n"] = -q["n"]; q["i"] = q["i"][:, ::-1]
    q["o"] = ss(.20, -.05, q["v"][:, 2]) * .6; return gop([dt(m, lop), dt(q, lop)])
def lat(m, s): return m if s > 0 else doi(m, s=(-1, 1, 1))
def loang_(a, b, tan=6., s=0, n3=.5):
    """fur color: a underneath, b on the back, plus noise"""
    a, b = np.array(a, F), np.array(b, F); return lambda P, N: tron(a, b, np.clip(.45 + n3 * N[:, 2] + (fbm(P, tan, s) - .5) * .7, 0, 1))
def bom(D, r, c1, c2, k=.022, **o):
    """several mane tufts: D is a list of [root, middle, tip]; lighter toward the tip"""
    ra = []
    for i, (a, b, c) in enumerate(D):
        a, c = np.asarray(a, F), np.asarray(c, F); x, y, d = np.array(c1, F), np.array(c2, F), c - a; mau = (lambda P, N, a=a, d=d, x=x, y=y: tron(x, y, np.clip(((P - a) @ d) / float(d @ d) + .25 * np.sin(P[:, 0] * 60 + P[:, 2] * 40), 0, 1))); ra.append(ongcong([a, b, c], lambda u, q=(r[i] if np.ndim(r) else r): q * sin(pi * min(1, .26 + .74 * u)) ** .8 + .003, n=5, mau=mau, k=k, **{**dict(bong=.62, vien=1, lop=LONG_), **o}))
    return ra
def day_(D, r, mau, lop=VAI_, buoc=.0095, tam=700, **o): return dt(luoi([ongcong(D, r, mau=mau, k=.004, **{"bong": .5, "vien": .5, **o})], buoc, tam), lop)
