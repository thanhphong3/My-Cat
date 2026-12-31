# plants, rocks and houses for backdrops: branches are SDF blocks, leaves are curved blades arranged into crowns (LA_ material in the shader), a few thousand triangles per object since they're instanced
import sculpt as _nan
_r = lambda s: np.random.default_rng(s)
def chat_(q, lop, tso=.5, ao=None):
    """keep the original block shapes, only add materials"""
    P, N, C_, E, G = (np.array(q[k], F).reshape(-1, n) for k, n in (("P", 3), ("N", 3), ("C", 3), ("E", 3), ("G", 2))); return dt(dict(v=P, n=N, i=np.array(q["I"], int).reshape(-1, 3), c=np.clip(C_, 0, 1), e=np.clip(E, 0, 1), g=np.clip(G, 0, 1), o=np.zeros(len(P), F)), lop, tso)
def phien_la(P0, D, U, dai, rong, c1, c2, cong=.25, tam=None, nu=2, lop=LA_, bong=.35, giua=.5):
    """many leaf blades at once. P0 base, D direction, U normal (n×3), dai, rong (n), c1, c2 base and tip colors (n×3); tam: crown center, normals lean from here for a round volume"""
    P0, D, U = (np.asarray(x, F) for x in (P0, D, U)); n = len(P0); D = D / np.maximum(np.linalg.norm(D, axis=1), 1e-6)[:, None]; S = np.cross(D, U); S /= np.maximum(np.linalg.norm(S, axis=1), 1e-6)[:, None]; U = np.cross(S, D); dai = np.broadcast_to(np.asarray(dai, F), (n,)); rong = np.broadcast_to(np.asarray(rong, F), (n,)); c1, c2 = (np.broadcast_to(np.asarray(x, F), (n, 3)) for x in (c1, c2)); V, C_, N, I = [], [], [], []; b = 0; hg = [(0, 0)] + [(j / nu, w) for j in range(1, nu) for w in (-1, 1)] + [(1, 0)]
    for u, w in hg:
        q = P0 + D * (dai * u)[:, None] - U * (dai * cong * u * u)[:, None] + S * (w * rong * .5 * sin(pi * min(.98, u ** (.8 if giua >= .5 else .6))))[:, None] + U * (abs(w) * rong * .12)[:, None]; V.append(q); C_.append(c1 + (c2 - c1) * u); N.append(U + S * w * .35 if tam is None else U * .35 + (q - np.asarray(tam, F)) / np.maximum(np.linalg.norm(q - np.asarray(tam, F), axis=-1), 1e-3)[:, None])
    m = len(hg); T = [(0, 1, 2)] + [t for j in range(1, nu - 1) for t in ((2 * j - 1, 2 * j + 1, 2 * j), (2 * j, 2 * j + 1, 2 * j + 2))] + [(2 * nu - 3, 2 * nu - 1, 2 * nu - 2)]
    V, C_, N = (np.stack(x, 1).reshape(-1, 3) for x in (V, C_, N)); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]; I = (np.array(T)[None] + (np.arange(n) * m)[:, None, None]).reshape(-1, 3); return dt(dict(v=V.astype(F), n=N.astype(F), i=np.vstack([I, I[:, ::-1]]) if lop == CO_ else I, c=C_.astype(F), e=np.zeros((n * m, 3), F), g=np.tile(A(bong, .5), (n * m, 1)), o=np.zeros(n * m, F)), lop)
def tan_la(T, so, dai, rong, c1, c2, s=0, ru=.25, loi=True, buoc=None, tam_loi=900):
    """foliage around clusters T = [(center, radius)], so blades; dark core inside so you can't see through"""
    r = _r(s); K = [(np.array(p, F), np.array(q if np.ndim(q) else (q,) * 3, F)) for p, q in T]; w = np.array([float(np.prod(q)) ** (2 / 3) for _, q in K]); w /= w.sum(); P, N, H = [], [], []; zmin = min(p[2] - q[2] for p, q in K); zmax = max(p[2] + q[2] for p, q in K)
    for (p, q), x in zip(K, w):
        n = int(so * x * 1.6) + 1; d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d = d[d[:, 2] > -.55]; v = p + d * q * r.uniform(.86, 1.06, (len(d), 1)); t = np.ones(len(d), bool)
        for a, b in K:
            if a is not p: t &= np.linalg.norm((v - a) / b, axis=1) > .86
        P.append(v[t]); g = d / q; N.append((g / np.linalg.norm(g, axis=1)[:, None])[t])
    P, N = np.vstack(P).astype(F), np.vstack(N).astype(F); n = len(P); t = r.normal(size=(n, 3)); t -= (t * N).sum(1)[:, None] * N; t /= np.linalg.norm(t, axis=1)[:, None]; D = t * .85 + N * .55 + A(0, 0, -ru); cao = np.clip((P[:, 2] - zmin) / (zmax - zmin) * .75 + .30 * N[:, 2] + r.uniform(-.18, .18, n), 0, 1)[:, None]; a, b = np.array(c1, F), np.array(c2, F); q = a + (b - a) * cao; m = phien_la(P - D * dai * .4, D, N, dai * r.uniform(.75, 1.25, n), rong * r.uniform(.8, 1.2, n), q * .84, np.clip(q * 1.12, 0, 1), .22, None); tb = np.repeat(N, len(m["v"]) // n, 0); m["n"] = (m["n"] * .22 + tb * .9).astype(F); m["n"] /= np.linalg.norm(m["n"], axis=1)[:, None]; m["o"] = np.repeat(np.clip((1 - cao[:, 0]) * .34, 0, .4), len(m["v"]) // n).astype(F); ra = [m]
    if loi: L = [bau(p, q * .90, mau=lambda P, N: tron(a * .72, tron(a, b, .55) * .92, np.clip(N[:, 2] * .5 + .45, 0, 1)), lop=LA_, k=float(q.min()) * .30, bong=.1, vien=.3) for p, q in K]; ra.append(luoi(L, buoc or float(np.mean([q.min() for _, q in K])) * .17, tam_loi))
    return gop(ra)
def than_go(D, r, c1, c2, buoc, tam, gai=.10, k=.12, lop=GO_, tso=.1, s=0):
    """trunk and branches: D list of [path, radius]; vertically cracked bark"""
    m = lambda P, N: tron(np.array(c1, F), np.array(c2, F), np.clip(fbm(P * A(1, 1, .35), 3.2 / max(.3, buoc * 12), s) * 1.5 - .25, 0, 1)); return dung([ongcong(d, q, mau=m, k=k, lop=lop, tso=tso, bong=.15, vien=.4) for d, q in zip(D, r)], buoc, tam, gai=lambda P: gai * .5 * (fbm(P * A(1, 1, .25), 5. / max(.4, buoc * 10), s) - .5), lan=0)
def cay_da(s=3, la1=(.20, .36, .12), la2=(.60, .76, .28), go1=(.30, .21, .17), go2=(.56, .43, .33), h=4.6, so=900):
    r = _r(s); D, R = [], []
    for i in range(6): a = i * tau / 6 + .3; D.append([(cos(a) * .95, sin(a) * .95, -.1), (cos(a) * .42, sin(a) * .42, .55), (cos(a) * .12, sin(a) * .12, h * .42)]); R.append([.15, .22, .30])
    T = []
    for i in range(7): a = i * 2.4; q = 1.0 + .9 * r.random(); z = h * (.88 + .20 * r.random()); p = (cos(a) * q * 1.25, sin(a) * q * 1.25, z); D.append([(0, 0, h * .36), (cos(a) * q * .45, sin(a) * q * .45, h * .62), p]); R.append([.27, .17, .06]); T.append(((p[0] * 1.05, p[1] * 1.05, z + .25), (1.25 + .25 * r.random(), 1.25 + .25 * r.random(), .72 + .15 * r.random())))
    T.append(((0, 0, h * 1.20), (1.55, 1.55, .85))); g = than_go(D, R, go1, go2, .075, 2000, k=.16, s=s); return gop([g, tan_la(T, so, .46, .25, la1, la2, s)])
def bui_cay(c1, c2, so=420, s=1): return tan_la([((0, 0, .45), (1.7, 1.25, 1.30)), ((1.75, .15, .25), (1.25, 1.05, .95)), ((-1.7, .1, .30), (1.2, 1.0, .85)), ((.8, -.45, .20), (1.0, .8, .75))], so, .46, .24, c1, c2, s, tam_loi=360)
def bui_co(c1, c2, n=9, s=2, cao=.34, rong=.075, xoe=.34):
    r = _r(s); a = np.arange(n) * 2.4; q = .02 + .09 * r.random(n); P = np.stack([np.cos(a) * q, np.sin(a) * q, np.full(n, -.02)], 1); h = cao * r.uniform(.6, 1.25, n); D = np.stack([np.cos(a) * xoe, np.sin(a) * xoe, np.ones(n)], 1); U = np.stack([-np.cos(a), -np.sin(a), np.full(n, .3)], 1); m = phien_la(P, D, U, h, rong, np.array(c1, F) * .8, np.array(c2, F) * r.uniform(.85, 1.1, (n, 1)), -.35, None, 2, CO_, .15, .3); m["n"] = (m["n"] * .3 + A(0, 0, 1)).astype(F); m["n"] /= np.linalg.norm(m["n"], axis=1)[:, None]; return m
def hoa_cuc(c=(1, .97, .90), nh=(.98, .76, .25), n=9, h=.34, r=.085):
    a = np.arange(n) * tau / n; K = [phien_la(np.stack([np.cos(a) * .018, np.sin(a) * .018, np.full(n, h)], 1), np.stack([np.cos(a), np.sin(a), np.full(n, .22)], 1), np.tile(A(0, 0, 1), (n, 1)), r, r * .52, np.array(c, F) * A(1, .92, .80), c, .20, None, 3, CO_, .3)]; q = np.array([.4, 2.6]); K.append(phien_la(np.stack([np.cos(q) * .0, np.sin(q) * 0, np.array([.06, .12])], 1), np.stack([np.cos(q), np.sin(q), np.full(2, .8)], 1), np.stack([-np.cos(q), -np.sin(q), np.ones(2)], 1), .13, .045, (.30, .46, .16), (.52, .68, .26), .3, None, 3, LA_)); K.append(luoi([ong([(0, 0, 0), (.006, .004, h)], .011, mau=(.36, .54, .20), lop=LA_, k=.003), bau((0, 0, h + .008), (.030, .030, .020), mau=nh, sang=(.12, .08, .01), k=.004)], .009, 110)); return gop(K)
def bui_tre(n, h0, c1, c2, h=0, s=4, la=True, r0=.085, xoe=.8):
    """bamboo clump: jointed stems, drooping tips, pointed leaves in bunches"""
    r = _r(s); K, P, D, U = [], [], [], []
    for i in range(n):
        a = i * 2.4; q = .12 + .62 * sqrt_(i / n); H = h0 * (.72 + .36 * r.random()); x, y = cos(a) * q, sin(a) * q; k = xoe * (.6 + .8 * r.random()); C_ = cong([(x, y, -.05), (x * 1.15, y * 1.15, H * .5), (x + cos(a) * k * .7, y + sin(a) * k * .7, H * .86), (x + cos(a) * k * 2.0, y + sin(a) * k * 2.0, H * .95)], 6); m = _ong_tre(C_, r0 * (.8 + .4 * r.random()), c1, c2); K.append(m)
        if la:
            for j in range(26):
                u = .42 + .58 * r.random(); t = u * (len(C_) - 1); e = min(int(t), len(C_) - 2); p = C_[e] + (C_[e + 1] - C_[e]) * (t - e); b = r.random() * tau
                for w in range(3): g = b + (w - 1) * .55; P.append(p + A(cos(b), sin(b), .1) * .16); D.append((cos(g), sin(g), -.35 - .5 * r.random())); U.append((0, 0, 1))
    if la: n_ = len(P); q = r.random((n_, 1)); K.append(phien_la(P, D, U, r.uniform(.42, .72, n_), r.uniform(.085, .13, n_), np.array(c2, F) * (.62 + .3 * q), np.clip(np.array(c2, F) * (1.0 + .35 * q), 0, 1), .35, None, 3, LA_, .3))
    return gop(K)
sqrt_ = math.sqrt
def _ong_tre(C_, r, c1, c2, k=7):
    """bamboo tube along path C_, swelling at the nodes"""
    C_ = np.asarray(C_, F); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C_, axis=0), axis=1))]); L = l[-1]; dot = .55; ds = [0]
    for j in range(1, int(L / dot) + 1): z = j * dot; ds += [z - .035, z, z + .035]
    ds = [z for z in ds if z < L] + [L]; ds = np.array(ds, F); P = np.stack([np.interp(ds, l, C_[:, j]) for j in range(3)], 1); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-6)[:, None]; X = np.cross(T, A(.3, 1, 0)); X /= np.linalg.norm(X, axis=1)[:, None]; Y = np.cross(T, X); w = np.linspace(0, tau, k + 1); mat = np.array([abs((z / dot) - round(z / dot)) < .01 and z > .1 for z in ds]); R = r * (1 - .72 * (ds / L) ** 1.6) * np.where(mat, 1.14, 1); N = X[:, None] * np.cos(w)[None, :, None] + Y[:, None] * np.sin(w)[None, :, None]; V = P[:, None] + N * R[:, None, None]; a, b = np.array(c1, F), np.array(c2, F); q = tron(a, b, np.clip(.25 + .5 * ds / L, 0, 1)); q = np.where(mat[:, None], q * A(.72, .66, .55), q); I = np.arange(len(ds) * (k + 1)).reshape(len(ds), k + 1); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); t = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = len(ds) * (k + 1); V, N = V.reshape(-1, 3), N.reshape(-1, 3)
    if np.einsum("ij,ij->i", np.cross(V[t[:, 1]] - V[t[:, 0]], V[t[:, 2]] - V[t[:, 0]]), N[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return dt(dict(v=V.astype(F), n=N.astype(F), i=t, c=np.repeat(q, k + 1, 0).astype(F), e=np.zeros((n, 3), F), g=np.tile(A(.75, .6), (n, 1)), o=np.zeros(n, F)), GO_, .1)
def hon_da(r=(1, 1, .7), c1=(.34, .34, .38), c2=(.62, .61, .60), s=1, tam=700, reu=.4, goc=6):
    """boulder: many-faceted block with chamfered edges"""
    g = _r(s); d = g.normal(size=(goc + 6, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; h = g.uniform(.72, 1., goc + 6); R = np.array(r, F)
    def f(P): q = P / R; e = np.linalg.norm(q, axis=1) - 1; x = (q @ d.T - h); w = np.maximum(e, 0); t = np.log(np.exp(np.clip(x * 14, -60, 60)).sum(1) + np.exp(np.clip(e * 14, -60, 60))) / 14; return t * float(R.min())
    k = Khoi(f, _nan._hop((0, 0, 0), float(R.max()) * 1.1), mau=lambda P, N: tron(np.array(c1, F), np.array(c2, F), np.clip(.35 + .5 * N[:, 2] + (fbm(P / R, 2.5, s) - .5), 0, 1)), lop=DA_, tso=reu, bong=.2, vien=.5); b = float(R.max()) / 17; return luoi([k], b, tam, gai=lambda P: .05 * float(R.min()) * (fbm(P / R, 4., s) - .5))

def nui_(R, h, c1, c2, day=9, nh=5, s=0, rang=.5, tu=0, den=tau, k=260, lop=DOI, tso=.5, nen=0.):
    """mountain and hill ranges around: ridged flanks, crested tops; c1 foot, c2 summit"""
    nu = 14; U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(tu, den, k + 1), indexing="ij"); u, a = U.ravel(), W.ravel(); X = lambda f, z: np.stack([np.cos(a) * f, np.sin(a) * f, np.full_like(a, z)], 1).astype(F); g = 1 - np.abs(2 * nhieu(X(nh * 1.1, 0), 1., s) - 1); t = .12 + .62 * ss(.15, .85, nhieu(X(nh * .6, 3), 1., s + 1)) + .50 * rang * g ** 2 + .22 * rang * nhieu(X(nh * 4, 5), 1., s + 2) + .10 * rang * nhieu(X(nh * 10, 5), 1., s + 3)
    suon = np.sin(np.minimum(u * 1.02, 1) * pi / 2) ** (1.05 + .4 * rang); gan_ = (nhieu(np.stack([np.cos(a) * nh * 5, np.sin(a) * nh * 5, u * 1.6], 1), 1., s + 5) - .5) * rang * np.sin(u * pi); r = R + day * u * (1 + .25 * gan_) - .8 * day * gan_ * .5; z = -.4 + nen + h * t * suon * (1 + .30 * gan_); V = np.stack([np.cos(a) * r, np.sin(a) * r, z], 1).astype(F); I = np.arange(len(u)).reshape(nu + 1, k + 1); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); T = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V); [np.add.at(N, T[:, j], n) for j in range(3)]
    if den - tu > 6.28: N = N.reshape(nu + 1, k + 1, 3); m = N[:, 0] + N[:, -1]; N[:, 0] = N[:, -1] = m; N = N.reshape(-1, 3)
    if N[:, 2].sum() < 0: N = -N; T = T[:, ::-1]
    N /= np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None]; q = np.clip(z / h + (fbm(V, .22, s) - .5) * .35 - .25 * (1 - N[:, 2]), 0, 1); return dt(dict(v=V, n=N.astype(F), i=T, c=tron(np.array(c1, F), np.array(c2, F), q).astype(F), e=np.zeros_like(V), g=np.tile(A(.1, .3), (len(V), 1)), o=np.clip(.25 - gan_, 0, .5).astype(F)), lop, tso)
# ------------------------------------------------ building kit: beveled box, lathe shape, thatch roof, tile roof, house
def _luoi(V, N, I, c, lop, tso, bong=.3, vien=.5, e=(0, 0, 0), o=None):
    n = len(V); f = lambda x: np.asarray(x(V, N) if callable(x) else np.broadcast_to(np.asarray(x, F), (n, 3)), F).copy(); return dt(dict(v=V.astype(F), n=N.astype(F), i=np.asarray(I, int), c=f(c), e=f(e), g=np.tile(A(bong, vien), (n, 1)), o=np.zeros(n, F) if o is None else o), lop, tso)
def hopv(p, r, c, v=.02, lop=GO_, tso=.1, R=None, **o):
    """beveled box centered at p, half-size r"""
    r = A(*r); v = min(v, float(r.min()) * .45); g = np.array([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], F); V, N = [], []
    for s in g:
        for a in range(3): q = s * (r - v); q[a] = s[a] * r[a]; n = np.zeros(3, F); n[a] = s[a]; V.append(q); N.append(n)
    V, N = np.array(V, F), np.array(N, F); k = lambda s, a: (int(s[0] > 0) * 4 + int(s[1] > 0) * 2 + int(s[2] > 0)) * 3 + a; I = []
    def quad_(a, b, c_, d):
        n = np.cross(V[b] - V[a], V[c_] - V[a]); m = V[[a, b, c_, d]].mean(0); L = [(a, b, c_), (a, c_, d)] if n @ m > 0 else [(a, c_, b), (a, d, c_)]; I.extend(L)
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3
        for s in (-1, 1): q = []; [q.append(k([s if j == a else (x if j == b else y) for j in range(3)], a)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; quad_(*q)
        for x in (-1, 1):
            for y in (-1, 1): h = lambda t, f: k([t if j == a else (x if j == b else y) for j in range(3)], f); quad_(h(-1, b), h(1, b), h(1, d), h(-1, d))
    for s in g: t = [k(s, 0), k(s, 1), k(s, 2)]; n = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]); I.append(t if n @ s > 0 else t[::-1])
    m = _luoi(V, N, I, (1, 1, 1), lop, tso, **{x: y for x, y in o.items() if x != "e"}); m = doi(m, p, R); m["c"] = np.asarray(c(m["v"], m["n"]) if callable(c) else np.broadcast_to(np.asarray(c, F), (24, 3)), F).copy(); e = o.get("e", (0, 0, 0)); m["e"] = np.asarray(e(m["v"], m["n"]) if callable(e) else np.broadcast_to(np.asarray(e, F), (24, 3)), F).copy(); return m
def tienv(D, c, p=(0, 0, 0), k=16, lop=GO_, tso=.1, R=None, nap=True, goc=.75, s=1, **o):
    """lathe shape around z: D = [(radius, height)]; edges sharper than the given angle stay crisp"""
    D = np.array(D, F); T = np.diff(D, axis=0); Q = np.stack([T[:, 1], -T[:, 0]], 1); Q /= np.maximum(np.linalg.norm(Q, axis=1), 1e-6)[:, None]; L = []      # (point, normal)
    for j in range(len(D)):
        if 0 < j < len(D) - 1 and Q[j - 1] @ Q[j] > goc: m = Q[j - 1] + Q[j]; L.append((D[j], m / np.linalg.norm(m), 0))
        else:
            if j > 0: L.append((D[j], Q[j - 1], 0))
            if j < len(D) - 1: L.append((D[j], Q[j], 1 if j > 0 else 0))
    w = np.linspace(0, tau, k + 1); V, N, I = [], [], []; n = k + 1
    for j, (d, q, ngat) in enumerate(L):
        V.append(np.stack([np.cos(w) * d[0], np.sin(w) * d[0], np.full(n, d[1])], 1)); N.append(np.stack([np.cos(w) * q[0], np.sin(w) * q[0], np.full(n, q[1])], 1))
        if j and not ngat: a = np.arange(k) + (j - 1) * n; I += [np.stack([a, a + 1, a + n + 1], 1), np.stack([a, a + n + 1, a + n], 1)]
    V, N, I = np.vstack(V), np.vstack(N), np.vstack(I); t = np.linalg.norm(np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]), axis=1) > 1e-9; I = I[t]
    if D[-1][1] < D[0][1]: pass
    if np.einsum("ij,ij->i", np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]), N[I[:, 0]] + N[I[:, 1]] + N[I[:, 2]]).sum() < 0: I = I[:, ::-1]
    return doi(_luoi(V, N, I, c, lop, tso, **o), p, R, s)
def tru_(r1, r2, h, c, p=(0, 0, 0), k=12, **o): b = min(r1, r2, h) * .12; return tienv([(0, 0), (r1 - b, 0), (r1, b), (r2, h - b), (r2 - b, h), (0, h)], c, p, k, **o)
def tam_(f, nu, nw, c, lop, tso=.5, day=.0, bong=.2, vien=.4, e=(0, 0, 0)): return dt(mat_cong(f, nu, nw, c, e, bong, vien, day=day), lop, tso)
def _ngua(m):
    """flip faces so the average normal points up"""
    if m["n"][:, 2].sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return m
def mai_rom(w, d, z, h, c1=(.46, .34, .20), c2=(.86, .70, .42), day=.16, s=0, xe=.12, nu=16, nw=26):
    """two-slope thatch roof: ridge along x, shaggy eaves"""
    a, b = np.array(c1, F), np.array(c2, F); m1 = lambda P, N, u, w_: tron(a, b, np.clip(.25 + .55 * (1 - np.abs(u - .5) * 2) + .5 * (nhieu(P * A(9, 1.5, 1.5), 1., s) - .5) - .35 * (np.sin(np.abs(u - .5) * 34) > .8), 0, 1)); L = []
    for t, nho, dd in ((0, 1.0, day), (1, .60, day * .8)):
        def f(u, x): q = np.abs(u - .5) * 2 * nho; X = (x - .5) * w * (1 - .02 * t); xu = xe * nhieu(np.stack([X * 7, q * 2, np.full_like(X, t)], 1), 1., s + t); return np.stack([X * (1 + .03 * q), (u - .5) * d * nho * (1 + .02 * xu), z + h * (1 - q ** 1.15) + t * day * .9 - q ** 6 * (.10 + xu) + .10 * (np.abs(x - .5) * 2) ** 6], 1)
        L.append(dt(mat_cong(f, nu, nw, m1, (0, 0, 0), .1, .5, day=dd), ROM))
    L.append(luoi([ong([(-w * .5, 0, z + h + day * 1.35), (w * .5, 0, z + h + day * 1.35)], day * .62, mau=tuple(b * .92), lop=ROM, k=.02)] + [ong([(x, -d * .05, z + h * .9 + day), (x, 0, z + h + day * 2.05), (x, d * .05, z + h * .9 + day)], day * .22, mau=tuple(a * 1.05), lop=GO_, k=.02) for x in np.linspace(-w * .42, w * .42, 5)], day * .42, 420)); return gop(L)
def mai_ngoi(w, d, z, h, c1=(.42, .15, .10), c2=(.78, .34, .22), cong=.35, day=.07, hang=.26, nong=(.62, .26, .18), s=0, dau=True, nw=None):
    """two-slope yin-yang tile roof with curled corners; ridge along x"""
    nw = nw or int(w / hang * 4); so = max(4, int(d / 2 / hang)); a, b = np.array(c1, F), np.array(c2, F); L = []
    for t in (1, -1):
        def f(u, x):
            X = (x - .5) * w; q = u; hg = np.floor(q * so); r = q * so - hg; e = np.abs(x - .5) * 2; Z = z + h * (1 - q) ** 1.35 + cong * e ** 4 * (.35 + .65 * q ** 1.5) + .045 * np.abs(np.sin(X / hang * pi)) ** .7 + .040 * r; return np.stack([X * (1 + .05 * q * e ** 3), t * (q * d / 2 + .02), Z], 1)
        L.append(_ngua(dt(mat_cong(f, so * 3, nw, lambda P, N, u, x: tron(a, b, np.clip(.15 + .55 * np.abs(np.sin((x - .5) * w / hang * pi)) + .45 * (bam(np.stack([np.floor((x - .5) * w / hang), np.floor(u * so), np.full_like(u, s + t)], 1)) - .3) - .30 * ((u * so) % 1 < .12), 0, 1)), (0, 0, 0), .55, .5), DAT_)))
        L.append(dt(mat_cong(lambda u, x: f(np.minimum(u * .98 + .01, 1), x) * A(1, 1, 1) - A(0, 0, day + .05), 2, 12, lambda P, N, u, x: np.tile(A(.30, .19, .13), (len(P), 1)), (0, 0, 0), .2, .3), GO_, .8))
    e = lambda x: cong * .35 * (2 * abs(x) / w) ** 4; X = np.linspace(-w * .505, w * .505, 9); K = [ong([(x, 0, z + h + .09 + e(x)) for x in X], .095, mau=nong, lop=DAT_, k=.02)]
    if dau: K += soi([ongcong([(w * .50, 0, z + h + .08 + e(w * .5)), (w * .545, 0, z + h + .20 + e(w * .5)), (w * .52, 0, z + h + .42 + e(w * .5))], [.09, .075, .02], mau=nong, lop=DAT_, k=.03)])
    for t in (1, -1): K += soi([ong([(w * .5 * (1 + .05 * q), t * (q * d / 2 + .02), z + h * (1 - q) ** 1.35 + cong * (.35 + .65 * q ** 1.5) + .07) for q in np.linspace(0, 1, 6)], .062, mau=nong, lop=DAT_, k=.015)])
    L.append(luoi(K, max(.035, w / 130), 1500)); return gop(L)
def cua_so(p, w, h, sang=(1, .80, .46), e=(.80, .46, .16), go=(.30, .19, .12), nan_=3, R=None, y=0.):
    """lit window with bars, facing -y"""
    L = [hopv((0, .015, 0), (w / 2, .02, h / 2), sang, .005, GIAY, .5, e=e)]; b = .045 * max(1, h); L += [hopv((x, -.02, 0), (b, .045, h / 2 + b), go, .01) for x in (-w / 2, w / 2)] + [hopv((0, -.02, z), (w / 2 + b, .05, b), go, .01, tso=.8) for z in (-h / 2, h / 2)] + [hopv((-w / 2 + w * (i + 1) / (nan_ + 1), -.012, 0), (b * .38, .02, h / 2), go, .006) for i in range(nan_)] + [hopv((0, -.012, z), (w / 2, .018, b * .34), go, .006, tso=.8) for z in (-h * .18, h * .18)]; return doi(gop(L), p, R)
def nha_tranh(w=2.6, d=2.0, h=1.5, vach=(.66, .50, .32), go=(.38, .25, .16), rom=((.46, .34, .20), (.88, .72, .42)), sang=True, s=0, hien=0.):
    v = np.array(vach, F); m = lambda P, N: tron(v * .72, v * 1.08, np.clip(fbm(P, 2.2, s) * .8 + .22 * P[:, 2] / h, 0, 1)); L = [hopv((0, 0, h / 2), (w / 2, d / 2, h / 2), m, .04, DAT_)]
    for t in (1, -1): L.append(dt(mat_cong(lambda u, x: np.stack([np.full_like(u, t * w / 2), (x - .5) * d * (1 - u), h - .02 + u * h * .72], 1), 4, 4, lambda P, N, u, x: np.tile(v * .86, (len(P), 1)), (0, 0, 0), .2, .3, day=.03), DAT_))
    for x in (-w / 2, 0 if w > 3.4 else w / 2, w / 2): L += [tru_(.065, .055, h * 1.02, go, (x, y, 0), 8) for y in (-d / 2 - .02, d / 2 + .02)]
    L += [hopv((-w * .18, -d / 2 - .02, h * .36), (w * .135, .035, h * .36), tuple(np.array(go) * .82), .015), hopv((-w * .18, -d / 2 - .03, h * .74), (w * .16, .05, .045), go, .012, tso=.8), hopv((0, 0, .06), (w / 2 + .18, d / 2 + .20, .07), (.46, .42, .40), .03, DA_, .3), cua_so((w * .24, -d / 2 - .02, h * .62), w * .22, h * .30, *(((1, .80, .46), (.80, .46, .16)) if sang else ((.20, .15, .13), (0, 0, 0))), go)]; L.append(mai_rom(w * 1.36, d * 1.68, h * .90, h * .86, *rom, s=s)); return gop(L)
def cay_thong(h=6., c1=(.10, .26, .22), c2=(.34, .56, .36), go=((.26, .17, .15), (.48, .33, .27)), s=0, tang=7, so=780):
    """pine: tiers of spreading boughs, needles in drooping clumps"""
    r = _r(s); g = than_go([[(0, 0, -.1), (.10, .05, h * .3), (-.10, 0, h * .6), (.04, .02, h * .96)]], [[.24, .17, .11, .03]], *go, .07, 380); P, D, U, C1 = [], [], [], []
    for i in range(tang):
        z = h * (.28 + .68 * (i / (tang - 1)) ** .92); R = (1.75 - 1.40 * i / (tang - 1)) * h / 6; n = max(5, 9 - i // 2)
        for j in range(n):
            a = j * tau / n + i * 1.3 + r.random() * .4; m = int(so / tang / n * (1.35 - .7 * i / tang)) + 2
            for t in np.sqrt(r.random(m)): t = .18 + .82 * t; b = a + (r.random() - .5) * .75 * (1.15 - t * .5); P.append((cos(b) * R * t, sin(b) * R * t, z - .34 * R * t ** 1.6 + .05 * r.random())); D.append((cos(b) + (r.random() - .5) * .9, sin(b) + (r.random() - .5) * .9, -.32 + .5 * r.random() - .3 * t)); U.append((cos(b) * .4, sin(b) * .4, 1)); C1.append(np.clip(.25 + .55 * t + .25 * i / tang - .3 * r.random(), 0, 1))
    n = len(P); q = np.array(C1, F)[:, None]; a, b = np.array(c1, F), np.array(c2, F); c_ = a + (b - a) * q; return gop([g, phien_la(P, D, U, r.uniform(.30, .52, n) * h / 6 * 1.15, r.uniform(.12, .19, n) * h / 6 * 1.15, c_ * .72, np.clip(c_ * 1.18, 0, 1), .25)])
def dong_rom(c1=(.52, .38, .20), c2=(.92, .76, .44), r=1.1, h=2.2, s=0):
    d = dict(lop=ROM, bong=.1, vien=.5); m = lambda P, N: tron(np.array(c1, F), np.array(c2, F), np.clip(.35 + .30 * P[:, 2] / h + .8 * (fbm(P * A(1, 1, .3), 5., s) - .5), 0, 1)); g = luoi([tien((0, 0, 0), [(r * .92, 0), (r * 1.08, h * .18), (r * 1.04, h * .42), (r * .72, h * .68), (r * .30, h * .90), (.06, h * 1.0)], mau=m, k=.1, **d), vanh((0, 0, h * .60), r * .80, .035, mau=(.50, .34, .18), k=.02, lop=GO_)], .085, 1100, gai=lambda P: .05 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 26 + 4 * nhieu(P, 2., s)) + .06 * (fbm(P, 2.4, s) - .5)); R = _r(s); a = R.random(90) * tau; z = R.random(90) * .5; q = r * (1.02 - .1 * z); P = np.stack([np.cos(a) * q, np.sin(a) * q, z * h * .5 + .05], 1); return gop([g, phien_la(P, np.stack([np.cos(a), np.sin(a), -.9 * np.ones(90)], 1), np.stack([np.cos(a), np.sin(a), np.ones(90)], 1), .30, .05, np.array(c1) * .9, c2, .3, None, 2, ROM), tru_(.045, .035, h * 1.18, (.42, .28, .18), k=6)])
def chau_hoa(): pass
