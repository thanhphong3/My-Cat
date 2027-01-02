"""Sân chầu nhà Trời và Bánh Xe Ngày Đêm của hồi kết (web/ketchien3d.js). Dựng: bash _tam/dep/dung.sh thien"""
import sys, os, ast; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nghe import *
for t_ in ('canh.py', 'chung.py', 'nguoi2.py', 'nguoi3.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
_may, _cong = may_, cong
# mượn mái cong, màu ngọc, sơn, vàng của ket.py
for n_ in ast.parse(open(os.path.join(H_, 'ket.py'), encoding='utf8').read()).body:
    if isinstance(n_, ast.FunctionDef) or isinstance(n_, ast.Assign) and ast.unparse(n_.targets[0]) != 'c': exec(compile(ast.Module([n_], []), 'ket', 'exec'))
may_, cong = _may, _cong; sd_ = lambda x: np.maximum(np.sin(x), 0)
c = Chuong("thien"); T_ = "thcanh."; X_ = "thxa."
DAM, NHAT = (.34, .40, .58), (.70, .76, .90)
def da_(a=DAM, b=NHAT, t=1.1, s=0): return lambda P, N, *q: tron(V3(*a), V3(*b), np.clip(fbm(P, t, s, 4) * 1.5 - .28 + .12 * N[:, 2], 0, 1))

# ---------------------------------------------------------------- hình phẳng khảm trên nền: mép sắc vì là đa giác thật
def phang(V, I, c_, z=0., lop=KIM, tso=.5, bong=1., vien=.3, e=(0, 0, 0)):
    V = np.asarray(V, F); P = np.hstack([V, np.full((len(V), 1), z, F)]) if V.shape[1] == 2 else V; return _ngua(_luoi(P, np.tile(A(0, 0, 1), (len(P), 1)), I, c_, lop, tso, bong, vien, e))
def dai_p(D, r, c_, z=.008, kin=False, **o):
    """dải phẳng chạy theo đường D (x, y), nửa bề rộng r (số hoặc mảng)"""
    D = np.asarray(D, F); T = np.gradient(D, axis=0) if not kin else np.roll(D, -1, 0) - np.roll(D, 1, 0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-6)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); r = np.broadcast_to(np.asarray(r, F), (len(D),))[:, None]; V = np.vstack([D + N * r, D - N * r]); n = len(D); k = np.arange(n if kin else n - 1); j = (k + 1) % n; return phang(V, np.vstack([np.stack([k, j, j + n], 1), np.stack([k, j + n, k + n], 1)]), c_, z, **o)
def vanh_p(r0, r1, c_, z=.008, n=160, a0=0., a1=tau, **o):
    a = np.linspace(a0, a1, n + 1); return phang(np.vstack([np.stack([np.cos(a) * r, np.sin(a) * r], 1) for r in (r0, r1)]), np.vstack([np.stack([np.arange(n), np.arange(n) + n + 1, np.arange(n) + n + 2], 1), np.stack([np.arange(n), np.arange(n) + n + 2, np.arange(n) + 1], 1)]), c_, z, **o)
def quat_p(r0, r1, a0, a1, c_, ho=.018, z=0., v=.035, n=6, lun=-.05, **o):
    """một phiến đá hình quạt: mặt phẳng, bốn cạnh vát lún xuống kẽ"""
    def vg4(d, zz):
        a = lambda r: d / r; L = [(r0 + d, t) for t in np.linspace(a0 + a(r0 + d), a1 - a(r0 + d), n)] + [(r1 - d, t) for t in np.linspace(a1 - a(r1 - d), a0 + a(r1 - d), n)]; return np.array([(cos(t) * r, sin(t) * r, zz) for r, t in L], F)
    A_, B_, C_ = vg4(ho + v, z), vg4(ho + v * .35, z - .008), vg4(ho, z + lun); m = 2 * n; N0 = np.tile(A(0, 0, 1), (m, 1)); g = A_[:, :2] - A_[:, :2].mean(0); g = B_ - A_; g[:, 2] = .012; g /= np.linalg.norm(g, axis=1)[:, None]; h = g.copy(); h[:, 2] = .25; h /= np.linalg.norm(h, axis=1)[:, None]
    V = np.vstack([A_, B_, C_]); N = np.vstack([N0, (N0 + g) / np.linalg.norm(N0 + g, axis=1)[:, None], h]); I = [(i, i + 1, m - 2 - i) for i in range(n - 1)] + [(i, m - 2 - i, m - 1 - i) for i in range(n - 1)]; k = np.arange(m); j = (k + 1) % m
    for b in (0, m): I += list(np.stack([k + b, j + b, j + b + m], 1)) + list(np.stack([k + b, j + b + m, k + b + m], 1))
    return _ngua(_luoi(V, N, I, c_, o.pop("lop", DA_), o.pop("tso", 0.), o.pop("bong", .7), .4, **o))
def canh_sen(R0, R1, a, rong, c1, c2, z=.0, cao=.05, lop=MEN, vien=None, e=(0, 0, 0)):
    """cánh sen nổi thấp trên nền, mũi chỉ ra ngoài"""
    def f(u, w): s = (w - .5) * 2; r = R0 + (R1 - R0) * u * (1 - .0 * s * s); b = rong * sd_(pi * np.clip(.16 + .84 * u, 0, 1)) ** .75 * (1 - .2 * u) * s; x, y = r, b; return np.stack([cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y, z + cao * (1 - s ** 2) ** .6 * sd_(pi * np.clip(u * .9 + .08, 0, 1)) ** .5 - .004], 1)
    M = [_ngua(tam_(f, 18, 10, lambda P, N, u, w: tron(V3(*c1), V3(*c2), np.clip(u * 1.1 - .1 + .25 * (1 - np.abs(w - .5) * 2), 0, 1)), lop, .3, 0, .95, .6, e))]
    if vien is not None:
        D = [(R0 + (R1 - R0) * u, rong * 1.04 * sin(pi * min(1, .16 + .84 * u)) ** .75 * (1 - .2 * u)) for u in np.linspace(0, 1, 22)]; D = [(x, y) for x, y in D] + [(x, -y) for x, y in D[::-1][1:]]; M.append(dai_p([(cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y) for x, y in D], .035, vien, z + .010))
    return gop(M)
def may_p(x, y, a, s, c_, z=.009, r=.034):
    """cụm mây cuộn khảm vàng"""
    L = []
    for sg in (1, -1):
        D = [(sg * (.10 + .55 * t), .04 * sin(t * pi)) for t in np.linspace(0, 1, 10)] + [(sg * (.65 + (.20 - .15 * t / (1.6 * pi) * 1.) * sin(t)), .20 - (.20 - .15 * t / (1.6 * pi)) * cos(t)) for t in np.linspace(.15, 1.75 * pi, 22)]; L.append(D)
        L.append([(sg * (.05 + (.22 - .035 * t) * sin(t)), .34 - (.22 - .035 * t) * cos(t)) for t in np.linspace(.2, 1.6 * pi, 20)])
    return gop([dai_p([(x + s * (cos(a) * p - sin(a) * q), y + s * (sin(a) * p + cos(a) * q)) for p, q in D], r * s * np.sin(np.linspace(.35, pi - .12, len(D))) ** .5, c_, z) for D in L])
VG = lambda P, N, *q: tron(V3(.66, .38, .10), V3(.96, .70, .28), np.clip(fbm(P, 1.7, 4) * 1.5 - .2, 0, 1)); BAC = lambda P, N, *q: tron(V3(.52, .60, .82), V3(.86, .92, 1), np.clip(fbm(P, 1.7, 5) * 1.5 - .2, 0, 1))

def nen_tam():
    """chính giữa: nhật nguyệt ôm nhau, mười hai cánh giờ, vành sóng nước"""
    M = []; n = 72; R = 2.55
    # đĩa nhật nguyệt: nửa ngày vàng, nửa đêm chàm, đường lượn chữ S
    S = [(R / 2 * sin(t), -R / 2 - R / 2 * cos(t)) for t in np.linspace(0, pi, 24)][::-1]; S = [(-R / 2 * sin(t), R / 2 + R / 2 * cos(t)) for t in np.linspace(0, pi, 24)][::1] + [(R / 2 * sin(t), -R / 2 + R / 2 * cos(t)) for t in np.linspace(0, pi, 24)][1:]
    S = np.array(S, F); y = S[:, 1]; bien = np.sqrt(np.maximum(0, R * R - y * y))
    for sg, a_, b_, e in ((1, (.86, .58, .24), (1, .90, .58), (.10, .06, .01)), (-1, (.06, .08, .26), (.16, .24, .56), (.01, .015, .05))):
        m_ = 14; V = np.vstack([np.stack([S[:, 0] + (sg * bien - S[:, 0]) * u, y], 1) for u in np.linspace(0, 1, m_)]); q = np.arange(len(S) * m_).reshape(m_, -1); f = np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 4); M.append(phang(V, np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), lambda P, N, a_=a_, b_=b_: tron(V3(*a_), V3(*b_), np.clip(fbm(P, 2.4, 2) * 1.6 - .3, 0, 1)), .004, lop=MEN, tso=.3, bong=.95, e=e))
    M.append(dai_p(S, .035, VG, .010))
    for yy, c1, c2 in ((R / 2, (.10, .14, .40), (.30, .40, .80)), (-R / 2, (1, .80, .38), (1, .96, .74))):
        a = np.linspace(0, tau, 33)[:-1]; M.append(phang(np.vstack([[[0, yy]], np.stack([np.cos(a) * .42, yy + np.sin(a) * .42], 1)]), [(0, 1 + i, 1 + (i + 1) % 32) for i in range(32)], lambda P, N, c1=c1, c2=c2, yy=yy: tron(V3(*c2), V3(*c1), np.clip(np.hypot(P[:, 0], P[:, 1] - yy) / .42, 0, 1)), .011, lop=MEN)); M.append(vanh_p(.42, .47, VG, .012, 40)) if 0 else M.append(dai_p(np.stack([np.cos(a) * .45, yy + np.sin(a) * .45], 1), .03, VG, .012, kin=True))
        for i in range(12): t = i * tau / 12; M.append(dai_p([(cos(t) * r, yy + sin(t) * r) for r in (.54, .66, .80)], [.045, .03, .003], VG if yy < 0 else BAC, .012))
    M += [vanh_p(R, R + .16, VG, .012), vanh_p(R + .16, R + .44, lambda P, N: np.tile(A(.10, .13, .30), (len(P), 1)), .003, lop=MEN), vanh_p(R + .44, R + .52, VG, .012)]
    for i in range(48): t = i * tau / 48; M.append(dai_p([(cos(t) * r, sin(t) * r) for r in (R + .19, R + .30, R + .41)], [.05, .028, .05], BAC if i % 2 else VG, .010))
    # mười hai cánh giờ: nửa ngày hồng ngà, nửa đêm tím chàm, giữa hai cánh là cánh lót
    M.append(vanh_p(R + .52, 7.9, da_((.20, .25, .44), (.40, .48, .70), .9), -.004, 120, lop=DA_, tso=0., bong=.7))
    for i in range(12):
        a = i * tau / 12 + tau / 24; d = cos(a) > 0; M.append(canh_sen(3.3, 7.5, a + tau / 24, .62, *(((.52, .44, .58), (.80, .70, .80)) if d else ((.20, .24, .50), (.38, .44, .74))), z=.002, cao=.02)); M.append(canh_sen(3.25, 7.35, a, .98, *(((.84, .54, .52), (1, .90, .84)) if d else ((.13, .15, .42), (.44, .52, .88))), z=.008, cao=.045, vien=VG))
        for w in (-.32, 0, .32): M.append(dai_p([(cos(a + w * (.16 + .05 * q)) * (4.0 + 2.6 * q * (1 - .25 * abs(w) * 3)), sin(a + w * (.16 + .05 * q)) * (4.0 + 2.6 * q * (1 - .25 * abs(w) * 3))) for q in np.linspace(0, 1, 9)], [.006, .016, .020, .022, .022, .020, .016, .012, .002], VG if d else BAC, .066))
    # vành sóng nước và hồi văn
    M += [vanh_p(7.9, 8.02, VG, .012, 200), vanh_p(8.02, 8.98, lambda P, N: tron(V3(.07, .12, .30), V3(.16, .30, .52), fbm(P, 1.6)), .0, 200, lop=MEN), vanh_p(8.98, 9.12, VG, .012, 200)]
    for i in range(36):
        t0 = i * tau / 36
        for j, (r, c_) in enumerate(((.34, BAC), (.24, BAC), (.14, VG))): M.append(dai_p([(cos(t0 + q * r / 8.2) * (8.10 + r * 2.0 * sqrt_(max(0, 1 - q * q))), sin(t0 + q * r / 8.2) * (8.10 + r * 2.0 * sqrt_(max(0, 1 - q * q)))) for q in np.linspace(-1, 1, 13)], .024, c_, .009))
    return gop(M)
def nen_ngoai():
    """các vòng phiến đá, dải mây vàng, diềm ngoài"""
    M = []; g = np.random.default_rng(5); VONG_ = [(9.12, 11.3, 36), (11.3, 13.6, 42), (13.6, 16.0, 48), (16.0, 18.2, 54), (19.5, 21.3, 66), (21.3, 22.9, 72)]
    M.append(vanh_p(9.1, 23.0, (.07, .09, .17), -.045, 160, lop=DA_, tso=0., bong=.2))
    for j, (r0, r1, n) in enumerate(VONG_):
        for i in range(n):
            a0 = (i + .5 * (j % 2)) * tau / n; q = g.random(); k = .80 + .32 * g.random(); a, b = [((.38, .44, .60), (.68, .74, .86)), ((.44, .46, .62), (.76, .78, .90)), ((.34, .44, .60), (.60, .74, .86)), ((.50, .46, .60), (.80, .76, .86))][int(q * 4)]; z = -.012 * g.random(); M.append(quat_p(r0, r1, a0, a0 + tau / n, da_(tuple(np.array(a) * k), tuple(np.array(b) * k), .8, i), z=z))
    M += [vanh_p(18.2, 18.34, VG, .008, 220), vanh_p(18.34, 19.36, lambda P, N: tron(V3(.09, .12, .32), V3(.18, .26, .52), fbm(P, 1.2)), -.002, 220, lop=MEN), vanh_p(19.36, 19.5, VG, .008, 220), vanh_p(13.5, 13.6, VG, .006, 200)]
    for i in range(44): a = i * tau / 44; M.append(may_p(cos(a) * 18.66, sin(a) * 18.66, a - pi / 2, .98, VG if i % 2 else BAC, .007, .05))
    # vết nứt từ bậc phía bắc: trời đang vỡ
    for a0, r0, r1, s in ((1.32, 22.6, 10.5, 1), (1.75, 22.6, 11.4, 2), (1.9, 22.7, 14.5, 3), (.95, 22.7, 15.2, 4), (2.6, 22.6, 17.0, 5), (.35, 22.6, 16.4, 6), (4.4, 22.6, 17.6, 7)):
        h = np.random.default_rng(s); m = 16; D = []; a = a0
        for t in np.linspace(0, 1, m): r = r0 + (r1 - r0) * t; a += (h.random() - .5) * .9 / r; D.append((cos(a) * r, sin(a) * r))
        w = np.linspace(.13, .008, m) * (.6 + .8 * h.random(m)); M.append(dai_p(D, w * 1.5, (.03, .03, .08), .010, lop=DA_, bong=.1)); M.append(dai_p(D, w * .6, (.40, .36, .80), .013, lop=0, bong=.1, e=(.16, .13, .46)))
        for k in (4, 7, 10):
            q = D[k]; b = a0 + (h.random() - .5) * 2.4 + pi; E = [(q[0] + cos(b) * t * 1.5 + (h.random() - .5) * .25 * (t > 0), q[1] + sin(b) * t * 1.5 + (h.random() - .5) * .25 * (t > 0)) for t in np.linspace(0, 1, 6)]; M.append(dai_p(E, np.linspace(.055, .004, 6), (.03, .03, .08), .010, lop=DA_, bong=.1)); M.append(dai_p(E, np.linspace(.022, .002, 6), (.4, .36, .8), .013, lop=0, e=(.13, .10, .38)))
    return gop(M)
def be_toa():
    """thành đài: gờ, hàng cánh sen úp ngửa, hai cấp"""
    d = lambda P, N: tron(V3(.30, .36, .56), V3(.78, .84, .96), np.clip(fbm(P, .9, 2, 4) * 1.3 - .2 + .25 * N[:, 2], 0, 1)); M = [tienv([(22.85, -.06), (22.9, .03), (23.5, .03), (23.62, -.03), (23.62, -.30), (23.3, -.42), (23.3, -1.0), (24.1, -1.14), (24.3, -1.24), (24.3, -1.60), (23.9, -1.72), (23.9, -3.2)], d, k=180, lop=DA_, tso=0., goc=.5, bong=.6), vanh_p(23.02, 23.16, VG, .036, 220)]
    for i in range(96):
        a = i * tau / 96
        def f(u, w, a=a): s = (w - .5) * 2; b = a + s * .030 * (1 - .75 * u ** 3); r = 23.34 + .30 * np.sin(u * 1.45) * (1 - .25 * s * s); return np.stack([np.cos(b) * r, np.sin(b) * r, -.96 + .56 * u - .05 * s * s], 1)
        M.append(huong_ra(tam_(f, 6, 6, lambda P, N, u, w: tron(tron(V3(.42, .50, .74), V3(.90, .84, .92), u), V3(1, .84, .48), ss(.80, .95, np.abs(w - .5) * 2)), MEN, .3, 0, .9, .6)))
    return gop(M)
c.dat(X_ + "0", nen_tam); c.dat(X_ + "1", nen_ngoai); c.dat(X_ + "2", be_toa)
# nền cũ thành tầng mây trũng phía dưới
def bien_may():
    nu, nw = 84, 260; U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nw + 1), indexing="ij"); u, a = U.ravel(), W.ravel() * tau; r = 23.2 + 150 * u ** 2.3; X = np.stack([np.cos(a) * r, np.sin(a) * r, np.zeros_like(r)], 1).astype(F)
    def h(Q):
        R_ = np.hypot(Q[:, 0], Q[:, 1]); q = Q * A(1, 1, 0); b = 0
        for t, k in ((.085, 4.2), (.20, 2.0), (.47, .95)): d, _ = o_vo(q + 3 * fbm(q, .09, 3)[:, None] * A(1, .6, 0), t, 3); b = b + k * (np.sqrt(np.clip(d * t * 1.7, 0, 1)) - .5) * ss(0, .25, 1 / (t * np.maximum(R_ - 15, 1)) * 4.5)
        return -2.3 + b * ss(23.5, 30, R_) * .62 + 5.5 * ss(38, 120, R_) * (fbm(q, .030, 6) - .30)
    z = h(X); V = X.copy(); V[:, 2] = z; e = .25; g = np.stack([-(h(X + A(e, 0, 0)) - h(X - A(e, 0, 0))) / (2 * e), -(h(X + A(0, e, 0)) - h(X - A(0, e, 0))) / (2 * e), np.ones(len(X))], 1); g /= np.linalg.norm(g, axis=1)[:, None]; I = np.arange(len(u)).reshape(nu + 1, nw + 1); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); cao = np.clip((z + 3.4) / 4.6, 0, 1); q = tron(tron(V3(.16, .17, .42), V3(.42, .40, .72), ss(.05, .6, cao)), V3(.74, .62, .80), ss(.45, 1., cao) * np.clip(g[:, 2] * 1.3 - .25, 0, 1))
    return _ngua(dt(dict(v=V, n=g.astype(F), i=np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), c=q.astype(F), e=(q * A(.05, .045, .10)[None] * 1.5).astype(F), g=np.tile(A(.04, .9), (len(V), 1)), o=(.55 * (1 - ss(.0, .6, cao))).astype(F)), 0))
c.dat(X_ + "3", bien_may); c.dat(T_ + "0", lambda: phang([(-.01, -.01), (.01, -.01), (0, .01)], [(0, 1, 2)], (0, 0, 0), -9., lop=0))

# ---------------------------------------------------------------- lan can đá: một nhịp dài 2.9 quanh vòng r = 22.55, gốc ở giữa nhịp, mặt ngoài +x
def lan_can_(vo=False):
    da = da_((.46, .52, .70), (.92, .94, 1.), 1.5); M = []; L = 1.47
    def tru__(y): return [tienv([(0, 0), (.20, 0), (.205, .06), (.15, .10), (.13, .16), (.125, .86), (.16, .92), (.19, .97), (.19, 1.02), (.10, 1.06), (0, 1.06)], da, (0, y, 0), 8, MEN, .3, goc=.4), luoi([bau((0, y, 1.20), (.115, .115, .15), mau=lambda P, N: tron(V3(1, .66, .52), V3(1, .92, .78), np.clip((P[:, 2] - 1.08) * 4, 0, 1)), k=.02, lop=MEN, bong=.9)] + [bau((.10 * cos(t), y + .10 * sin(t), 1.13), (.06, .06, .10), mau=lambda P, N: tron(V3(.92, .52, .56), V3(1, .90, .84), np.clip((P[:, 2] - 1.03) * 5, 0, 1)), k=.012, lop=MEN, bong=.9) for t in np.arange(8) * tau / 8], .026, 320), tienv([(0, 1.04), (.13, 1.04), (.13, 1.07), (0, 1.07)], vg, (0, y, 0), 8, KIM)]
    M += tru__(-L); w = .96 if not vo else .42
    M += [hopv((0, -L + w * L + .02, .80), (.075, w * L - .12, .055), da, .025, MEN, .3), hopv((0, -L + w * L + .02, .16), (.085, w * L - .12, .07), da, .025, MEN, .3)]
    # tấm chạm mây giữa nhịp
    def pn(u, x): y = -L + .16 + x * (2 * w * L - .30); return np.stack([np.full_like(u, .0), y, .22 + .53 * u - (.0 if not vo else .35 * np.maximum(0, x - .55) * (1 + np.sin(x * 40) * .3))], 1)
    M.append(tam_(pn, 8, 26, da_((.34, .42, .64), (.66, .74, .92), 1.6), DA_, 0., .07, .6, .4))
    so = 4 if not vo else 1
    for i in range(so):
        y = -L + .16 + (i + .5) * (2 * w * L - .30) / so
        for sx in (1, -1): M.append(luoi([ongcong([(sx * .045, y + d * .02, .36), (sx * .05, y + d * .20, .38), (sx * .05, y + d * .28, .50), (sx * .05, y + d * .17, .58), (sx * .05, y + d * .11, .49)], [.030, .030, .026, .022, .012], k=.01, mau=V3(.98, .88, .72) * .96, lop=MEN, bong=.9) for d in (1, -1)] + [ongcong([(sx * .05, y, .40), (sx * .055, y, .56), (sx * .045, y, .68)], [.045, .050, .008], k=.02, mau=(1, .92, .78), lop=MEN, bong=.9)], .024, 210))
    return khuat(gop(M), .5, .5)
c.dat(X_ + "4", lambda: lan_can_()); c.dat(X_ + "5", lambda: lan_can_(True))

# ---------------------------------------------------------------- trụ rồng đá, cao mười một mét
RG = dict(mau=lambda P, N: tron(tron(V3(.62, .36, .14), V3(1, .86, .46), np.clip(.45 + .5 * N[:, 2] + .25 * (fbm(P, 3.) - .5), 0, 1)), V3(.44, .24, .10), ss(.07, .0, o_vo(P, 5., 1)[0]) * .7), lop=KIM, tso=.6, bong=1, sang=(.05, .03, .006))
def tru_rong(gay=False):
    H = 11.2 if not gay else 4.6; da = da_((.30, .36, .58), (.74, .80, .96), .9); M = [tienv([(0, -2.5), (1.5, -2.5), (1.5, .30), (1.40, .42), (1.18, .50), (1.18, .66), (1.34, .80), (1.28, 1.0), (.98, 1.16), (.84, 1.30), (0, 1.3)], da, k=40, lop=DA_, tso=0., goc=.35, bong=.7)]
    for i in range(16): a = i * tau / 16; M.append(huong_ra(tam_(lambda u, w, a=a: (lambda s: np.stack([np.cos(a + s * .19) * (1.20 + .20 * np.sin(u * 1.5)), np.sin(a + s * .19) * (1.20 + .20 * np.sin(u * 1.5)), .46 + .42 * u - .05 * s * s], 1))((w - .5) * 2 * (1 - .7 * u ** 3)), 6, 6, lambda P, N, u, w: tron(tron(V3(.40, .46, .72), V3(.94, .86, .92), u), V3(1, .84, .46), ss(.78, .94, np.abs(w - .5) * 2)), MEN, .3, 0, .9, .6)))
    if gay:
        M.append(luoi([ong([(0, 0, 1.0), (0, 0, H)], [.76, .72], mau=da, lop=DA_, tso=0., bong=.6, k=.02), bau((.5, .2, H + .1), (.9, .9, .8), tru=True, k=.05), bau((-.7, -.4, H - .1), (.6, .7, .45), tru=True, k=.05)], .11, 2200, gai=lambda P: .10 * (fbm(P, 2.2) - .5) * ss(H - 1.6, H, P[:, 2]))); T1 = .30
    else:
        M += [tienv([(0, 1.2), (.78, 1.2), (.74, H - .9), (0, H - .9)], da, k=40, lop=DA_, tso=0., bong=.7), tienv([(0, H - 1.0), (.78, H - 1.0), (.92, H - .86), (.92, H - .74), (.80, H - .66), (.94, H - .44), (1.16, H - .24), (1.24, H - .12), (1.24, H), (0, H)], vg, k=40, lop=KIM, goc=.35), hopv((0, 0, H + .16), (1.18, 1.18, .16), da, .06, MEN, .3), hopv((0, 0, H + .40), (.90, .90, .10), vg, .03, KIM)]; T1 = 1.
        # ngọn đèn lửa xanh trong lồng vàng trên đỉnh trụ
        M += [tienv([(0, H + .5), (.30, H + .5), (.50, H + .72), (.58, H + .95), (.52, H + .99), (.44, H + .84), (0, H + .74)], vg, k=24, lop=KIM, goc=.3), luoi([ongcong([(0, 0, H + .75), (.05, 0, H + 1.15), (-.04, .02, H + 1.55), (.02, 0, H + 2.0)], [.30, .34, .18, .01], mau=(.80, .92, 1), sang=(.50, .74, 1.1), lop=0, k=.05), ongcong([(.18, .05, H + .8), (.26, .05, H + 1.1), (.20, 0, H + 1.5)], [.14, .14, .01], mau=(.7, .88, 1), sang=(.34, .56, 1.), lop=0, k=.05), ongcong([(-.18, -.05, H + .8), (-.28, -.05, H + 1.15), (-.22, 0, H + 1.62)], [.14, .15, .01], mau=(.7, .88, 1), sang=(.34, .56, 1.), lop=0, k=.05)], .075, 700)]
        for i in range(8): a = i * tau / 8; M.append(luoi([ongcong([(.56 * cos(a), .56 * sin(a), H + .95), (.60 * cos(a), .60 * sin(a), H + 1.3), (.42 * cos(a), .42 * sin(a), H + 1.62)], [.03, .028, .008], k=.01, **kvs)], .03, 110))
    # con rồng quấn ba vòng, đầu chúc ra trước
    z0, z1 = 1.7, (8.9 if not gay else 3.9); vq = 2.6 * T1 + (.35 if gay else 0); q = lambda t: -pi / 2 - (1 - t) * vq * tau; rr = lambda t: 1.02 + .10 * sin(t * 31); D = [(rr(t) * cos(q(t)), rr(t) * sin(q(t)), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 64)]; rb = lambda u: .07 + .25 * min(1, u * 4) * (1 - .18 * u)
    M.append(luoi([ongcong(D, rb, n=2, k=.01, **RG)], .1, 3600, gai=lambda P: .035 * ss(.02, .12, o_vo(P, 5., 1)[0])))
    g_ = []; V_ = []
    for i, t in enumerate(np.linspace(.03, .96, 62 if not gay else 20)):
        p = A(rr(t) * cos(q(t)), rr(t) * sin(q(t)), z0 + (z1 - z0) * t); n = A(cos(q(t)), sin(q(t)), .25); k = .5 + .5 * min(1, t * 4); V_.append((tuple(p + n * .22 * k), tuple(n * .7 + A(sin(q(t)) * .6, -cos(q(t)) * .6, .2)), .50 * k, .13 * k, (.80, .28, .16), (1, .78, .36), .1))
    M.append(long_ga(V_, 3, 2, KIM, (.05, .02, .0)))
    if not gay:
        for t, sg in ((.30, 1), (.52, -1), (.78, 1)):      # móng bám vào thân trụ
            a = q(t); p = A(1.0 * cos(a), 1.0 * sin(a), z0 + (z1 - z0) * t); d = A(-sin(a), cos(a), 0); M.append(luoi([ongcong([tuple(p), tuple(p + d * sg * .35 + A(cos(a) * .22, sin(a) * .22, -.25)), tuple(p + d * sg * .55 + A(-.05 * cos(a), -.05 * sin(a), -.60))], [.15, .13, .09], k=.03, **RG)] + [ongcong([tuple(p + d * sg * .55 + A(0, 0, -.60)), tuple(p + d * (sg * .55 + w) + A(.02 * cos(a), .02 * sin(a), -.80)), tuple(p + d * (sg * .55 + w * 1.4) + A(-.14 * cos(a), -.14 * sin(a), -.95))], [.07, .055, .01], k=.02, **RG) for w in (-.20, 0, .20)], .05, 900))
        hd = A(0, -1.05, z1); M += dau_rong_(hd)
    return khuat(gop(M), 1.2, .5)
def dau_rong_(h):
    X = lambda x, y, z: tuple(h + A(x, y, z) * 1.25); K_r = {**RG, "k": .06}; L = [bau(X(0, -.30, .28), (.38, .46, .36), **K_r), bau(X(0, -.78, .16), (.27, .42, .20), **K_r), bau(X(0, -1.10, .24), (.20, .16, .13), **K_r)] + soi([bau(X(.20, -.52, .46), (.15, .20, .11), **K_r), bau(X(.11, -1.16, .32), (.09, .09, .08), **K_r)]); ham = [ongcong([X(0, -.30, -.02), X(0, -.70, -.20), X(0, -1.02, -.26)], [.24, .20, .12], dep=((0, 0, 1), 1.5), k=.03, **RG)]
    sg = soi([ongcong([X(.16, -.10, .56), X(.26, .25, .86), X(.22, .58, 1.22)], [.085, .065, .012], k=.03, **RG), ongcong([X(.24, .15, .80), X(.42, .22, .98), X(.50, .30, 1.20)], [.05, .04, .01], k=.03, **RG), ongcong([X(.14, -1.16, .26), X(.50, -1.32, .18), X(.72, -1.05, .44), X(.92, -.95, .30)], [.035, .030, .024, .008], k=.01, **RG)]); rang = soi([tum(X(.15, -1.08, .12), X(.16, -1.12, -.14), .055, k=.004, mau=(1, .96, .84), lop=MEN), tum(X(.12, -.98, -.17), X(.13, -1.02, .05), .045, k=.004, mau=(1, .96, .84), lop=MEN)] + [tum(X(.19, -.60 - .13 * i, .08), X(.19, -.61 - .13 * i, -.06), .035, k=.004, mau=(1, .96, .84), lop=MEN) for i in range(3)])
    M = [luoi(L, .055, 1700, gai=lambda P: .02 * ss(.0, .10, o_vo(P, 6., 2)[0])), luoi(ham, .05, 700), luoi(sg, .042, 900), luoi(rang, .026, 700), luoi(soi([bau(X(.20, -.62, .42), (.075, .085, .075), mau=(1, .96, .70), sang=(.9, .55, .16), lop=0, k=.01)]), .030, 240)]
    bm = []
    for i in range(26): a = (i / 25 - .5) * 4.6; p = A(*X(.34 * sin(a), .02, .22 + .34 * cos(a))); bm.append((tuple(p), (sin(a) * .9, 1.0, cos(a) * .7 + .2), .75 + .25 * (i % 3), .12, (.72, .24, .14), (1, .80, .40), .12 * (1 if i % 2 else -1)))
    for i in range(9): a = (i / 8 - .5) * 1.9; bm.append((X(.16 * sin(a), -.72 + .12 * cos(a), -.26), (sin(a) * .7, -.15, -1), .5, .08, (.80, .32, .16), (1, .84, .46), .1))
    M.append(long_ga(bm, 4, 2, KIM, (.05, .02, 0))); return M
c.dat(X_ + "6", lambda: tru_rong()); c.dat(X_ + "7", lambda: tru_rong(True))

# ---------------------------------------------------------------- núi đá nổi trên mây, lưng chừng có lầu nhỏ
def mai_xa(w, d, z, h):
    """mái cong nhẹ cho lầu ở xa"""
    f = lambda u, x: (lambda q, e: np.stack([(x - .5) * w * (1 + .03 * e ** 4), (u - .5) * d, z + h * (1 - q) ** 1.4 + .95 * e ** 4.5 * (.35 + .65 * q)], 1))(np.abs(u - .5) * 2, np.abs(x - .5) * 2)
    return [_ngua(tam_(f, 12, 30, lambda P, N, u, x: tron(ngoi_(P, N, np.abs(u - .5) * 2, x, 9), V3(1, .80, .36), np.maximum(ss(.93, .96, np.abs(u - .5) * 2), ss(.95, .97, np.abs(x - .5) * 2))), MEN, .4, .16, .9, .8)), luoi([ongcong([(x, 0, z + h + .10 + .33 * (2 * abs(x) / w) ** 4.5) for x in np.linspace(-w / 2, w / 2, 9)], .16, k=.02, **kvs)] + soi([ongcong([(w / 2, 0, z + h + .4), (w / 2 + .25, 0, z + h + .9), (w / 2 - .2, 0, z + h + 1.2)], [.17, .13, .03], k=.03, **kvs)]), .13, 420)]
def nui_noi(s):
    g = np.random.default_rng(s); L = []; da = lambda P, N: tron(tron(V3(.17, .20, .40), V3(.50, .54, .76), np.clip(fbm(P * A(1, 1, .45), .32, s, 4) * 1.8 - .45, 0, 1)), V3(.90, .78, .84), ss(.35, .9, N[:, 2]) * .55)
    for i in range(6): a = i * 2.4 + s; q = 0 if i == 0 else 3.6 + 1.6 * g.random(); h = (22 if i == 0 else 6 + 11 * g.random()); w = 4.6 if i == 0 else 2.2 + 1.3 * g.random(); x, y = cos(a) * q, sin(a) * q; L.append(ongcong([(x, y, -6), (x * .95, y * .95, h * .35), (x * .85 + g.random() - .5, y * .85, h * .75), (x * .8, y * .8, h)], [w * 1.25, w, w * .86, w * .40], n=4, mau=da, lop=DA_, tso=.25, bong=.1, vien=.8, k=1.1))
    def gai(P): v = np.stack([P[:, 0], P[:, 1], P[:, 2] * .16], 1); return 1.5 * (fbm(v, .55, s, 4) - .5) + .45 * np.abs(nhieu(v, 1.7, s) - .5) * 2 - .25
    M = [luoi(L, .62, 3200, gai=gai)]; T = [((0, 0, 22.4), (4.0, 3.6, 1.7)), ((1.6, 1.2, 23.3), (2.4, 2.2, 1.5)), ((-2.2, -.8, 22.6), (2.4, 2.1, 1.3))] + [((cos(a) * 4.9, sin(a) * 4.9, 9 + 7 * g.random()), (1.7, 1.7, .9)) for a in g.random(5) * tau]; M.append(tan_la(T, 120, 1.05, .55, (.10, .22, .30), (.42, .66, .56), s, tam_loi=130))
    lau = gop([hopv((0, 0, .5), (2.6, 1.9, .6), da_((.4, .46, .66), (.8, .84, .96), .8), .1, DA_, 0.)] + [tru_(.13, .12, 2.5, son, (x, y, 1.0), 8, lop=MEN, tso=.3) for x in (-2, -.7, .7, 2) for y in (-1.35, 1.35)] + [hopv((0, 0, 2.2), (1.7, 1.0, 1.15), (.34, .14, .14), .05), cua_so((0, -1.05, 2.15), 2.6, 1.3, (1, .82, .5), (1.0, .60, .22), (.30, .12, .10), 5)] + mai_xa(6.6, 4.6, 3.4, 1.25) + [hopv((0, 0, 4.9), (.9, .6, .6), son, .05, MEN)] + mai_xa(3.4, 2.6, 5.4, 1.0)); M.append(doi(lau, (0, 0, 24.3) if s % 2 else (4.3, -3.4, 13.), (0, 0, .5 * s), 1.05)); return khuat(gop(M), 3.5, .55)
c.dat(X_ + "8", lambda: nui_noi(1)); c.dat(X_ + "9", lambda: nui_noi(2))

# ---------------------------------------------------------------- đèn đá quanh sân
def den_san():
    da = da_((.42, .48, .68), (.90, .92, 1.), 2.2); M = [tienv([(0, 0), (.66, 0), (.67, .12), (.52, .22), (.38, .30), (.34, .42), (.22, .52), (.17, .64), (.15, 1.5), (.19, 1.64), (.17, 1.72), (.26, 1.84), (.50, 2.04), (.60, 2.14), (.60, 2.30), (0, 2.30)], da, k=8, lop=DA_, tso=0., goc=.35, bong=.6)]
    for i in range(8): a = i * tau / 8; M.append(huong_ra(tam_(lambda u, w, a=a: (lambda s: np.stack([np.cos(a + s * .38) * (.25 + .37 * np.sin(u * 1.4)), np.sin(a + s * .38) * (.25 + .37 * np.sin(u * 1.4)), 1.86 + .30 * u ** 1.3 - .03 * s * s], 1))((w - .5) * 2 * (1 - .6 * u ** 3)), 6, 6, lambda P, N, u, w: tron(tron(V3(.52, .56, .80), V3(.98, .90, .94), u), V3(1, .84, .46), ss(.76, .94, np.abs(w - .5) * 2)), MEN, .3, 0, .9, .6)))
    M.append(tienv([(0, 2.30), (.33, 2.30), (.33, 3.02), (0, 3.02)], (1, .84, .54), k=6, lop=GIAY, e=(1.0, .62, .24), goc=.5))
    for i in range(6):
        a = i * tau / 6; M.append(hopv((cos(a) * .38, sin(a) * .38, 2.66), (.045, .045, .37), da, .012, MEN, .3, R=(0, 0, a))); b = a + tau / 12
        for z in (2.44, 2.68, 2.92): M.append(hopv((cos(b) * .325, sin(b) * .325, z), (.012, .17, .014), (.16, .12, .14), .004, GO_, .1, R=(0, 0, b)))
        M.append(hopv((cos(b) * .325, sin(b) * .325, 2.66), (.012, .014, .34), (.16, .12, .14), .004, GO_, .1, R=(0, 0, b)))
    def mai_(u, w): a = w * tau; g = np.abs((w * 6) % 1 - .5) * 2; r = (.08 + .86 * u) * (1 - .075 * (1 - g ** 2)); return np.stack([np.cos(a) * r, np.sin(a) * r, 3.62 - .50 * u ** .72 + .20 * u ** 4 * g ** 3], 1)
    M += [ra_ngoai(tam_(mai_, 12, 60, lambda P, N, u, w: ngoi_(P, N, u, w, 30), MEN, .3, 0, .9, .7), (0, 0, 2.6)), tienv([(0, 3.0), (.70, 3.0), (.78, 3.10), (0, 3.16)], ngoc_((.24, .40, .50), (.50, .72, .78)), k=6, lop=MEN, tso=.3, goc=.5), luoi([bau((0, 0, 3.72), (.13, .13, .13), k=.02, **kvs), tum((0, 0, 3.78), (0, 0, 4.05), .07, k=.02, **kvs)] + [ongcong([(.55 * cos(a), .55 * sin(a), 3.26), (.86 * cos(a), .86 * sin(a), 3.27), (1.02 * cos(a), 1.02 * sin(a), 3.44)], [.035, .04, .012], k=.01, **kvs) for a in np.arange(6) * tau / 6], .034, 900)]; return khuat(gop(M), .7, .5)
c.dat(T_ + "1", den_san)

# ---------------------------------------------------------------- điện trời hai tầng mái
def dien():
    da = da_((.36, .42, .64), (.80, .84, .98), .8); M = [hopv((0, 0, .35), (10.6, 4.2, .9), da, .12, DA_, 0.), hopv((0, 0, 1.05), (9.8, 3.6, .38), da, .10, DA_, 0.), hopv((0, 0, 1.40), (9.7, 3.5, .06), vg, .03, KIM)]
    for i in range(5): M.append(hopv((0, -4.35 - .42 * i, 1.16 - .28 * (i + 1)), (2.6, .24, .16), da, .05, DA_, 0.))
    for i in range(8):
        x = -8.4 + i * 2.4
        for y in (-2.9, 2.9): M += [tienv([(0, 1.4), (.34, 1.4), (.32, 6.6), (0, 6.6)], son, (x, y, 0), 10, MEN, .3, bong=.95), tienv([(0, 1.4), (.54, 1.4), (.56, 1.5), (.42, 1.66), (.36, 1.76), (0, 1.76)], da, (x, y, 0), 10, MEN, .3, goc=.35), tienv([(0, 6.2), (.35, 6.2), (.44, 6.34), (.44, 6.5), (.34, 6.6), (0, 6.6)], vg, (x, y, 0), 10, KIM)]
    M.append(hopv((0, .5, 4.1), (8.5, 1.9, 2.6), lambda P, N: tron(V3(.34, .07, .09), V3(.62, .14, .13), fbm(P, .8)), .05, MEN, .3, bong=.6))
    for i in range(7):
        x = -7.2 + i * 2.4; M.append(cua_so((x, -1.44, 3.7), 1.7, 3.7, (1, .80, .48), (.95, .55, .20) if i not in (1, 5) else (.10, .06, .03), (.42, .10, .09), 4, None)); M.append(hopv((x, -1.46, 5.9), (.95, .07, .26), lambda P, N: tron(V3(.05, .20, .34), V3(.14, .46, .56), fbm(P, 1.4)), .03, MEN, .3))
    M += [hopv((0, 0, 6.62), (9.6, 3.3, .20), lambda P, N: tron(V3(.05, .20, .34), V3(.14, .46, .56), fbm(P, 1.)), .05, MEN, .3), hopv((0, 0, 6.90), (9.8, 3.5, .08), vg, .03, KIM)]
    for i in range(17): x = (i - 8) * 1.17; M += [hopv((x, 0, 7.06), (.13, 4.0, .14), son, .03, MEN, .3), hopv((x, -4.02, 7.08), (.09, .04, .10), vg, .02, KIM)]
    M += mai_cong(23.5, 9.6, 7.1, 2.5, 22) + [hopv((0, 0, 9.9), (6.6, 2.0, 1.0), lambda P, N: tron(V3(.34, .07, .09), V3(.62, .14, .13), fbm(P, .8)), .05, MEN, .3)] + [cua_so((-5 + i * 2.0, -2.02, 9.95), 1.3, 1.1, (1, .80, .48), (.9, .50, .18), (.42, .10, .09), 3) for i in range(6)] + [hopv((0, 0, 10.75), (7.0, 2.3, .10), vg, .03, KIM)] + mai_cong(16, 6.8, 10.8, 2.3, 15)
    # bình thái cực vàng giữa nóc
    M.append(luoi([bau((0, 0, 13.9), (.50, .50, .44), k=.06, **kvs), bau((0, 0, 14.5), (.36, .36, .34), k=.06, **kvs), tum((0, 0, 14.7), (0, 0, 15.9), .24, k=.06, **kvs)], .09, 700)); return khuat(gop(M), 2.2, .5)
c.dat(T_ + "2", dien)
def cot_do():
    """khúc cột sơn son gãy, lộ thớ gỗ"""
    def m(P, N): r = np.hypot(P[:, 0], P[:, 2] - .58); return tron(tron(V3(.50, .07, .08), V3(.90, .20, .15), np.clip(fbm(P * A(2.5, .5, 2.5), 1.6) * 1.5 - .2, 0, 1)), V3(.66, .46, .28), np.maximum(ss(2.0, 2.1, np.abs(P[:, 1]) + .25 * nhieu(P, 3.)), ss(.66, .80, fbm(P, 1.1, 5))))
    M = [luoi([ong([(0, -2.25, .58), (0, 2.25, .58)], [.55, .62], mau=m, lop=GO_, tso=.9, bong=.7, k=.02), bau((.3, -2.6, .9), (.5, .5, .5), tru=True, k=.05), bau((-.3, 2.7, .3), (.55, .6, .5), tru=True, k=.05)], .060, 2600, gai=lambda P: .12 * (nhieu(P * A(7, .8, 7), 1.) - .5) * ss(1.7, 2.3, np.abs(P[:, 1])))]; rg = {**kv, "k": .01}
    M += [tienv([(.56, 0), (.68, 0), (.70, .06), (.66, .14), (.70, .22), (.68, .28), (.56, .28)], vg, (0, 1.55, .58), 30, KIM, R=(pi / 2, 0, 0)), tienv([(.54, 0), (.63, 0), (.63, .10), (.54, .10)], vg, (0, -1.1, .58), 30, KIM, R=(pi / 2, 0, 0)), luoi([ongcong([((.57 + .02 * sin(t * 9)) * cos(t * 7), -1.0 + 2.2 * t, .58 + (.57 + .02 * sin(t * 9)) * sin(t * 7)) for t in np.linspace(0, 1, 30)], lambda u: .02 + .07 * sin(pi * min(1, .1 + u)), n=2, **rg)], .032, 1700)]; return khuat(gop(M), .8, .5)
c.dat(T_ + "3", cot_do)
c.dat(T_ + "4", lambda: khuat(gop([hon_da((.72, .6, .46), (.36, .42, .60), (.84, .88, 1.), 3, 260, 0., 5), doi(hon_da((.34, .3, .26), (.36, .42, .60), (.84, .88, 1.), 5, 90, 0., 5), (.72, .35, -.10)), doi(tienv([(.30, 0), (.34, 0), (.34, .5), (.30, .5), (.30, 0)], ngoc_(), 9, MEN and (0, 0, 0)) if 0 else hopv((0, 0, 0), (.36, .26, .05), (.16, .46, .46), .03, MEN, .3), (-.15, -.45, .22), (.35, .25, .8))]), .5, .5))
def may_lon():
    g = np.random.default_rng(3); D = [((0, 0, 0), (2.4, 1.6, .95)), ((1.9, .2, -.12), (1.7, 1.3, .72)), ((-2.0, -.1, -.12), (1.8, 1.3, .74)), ((.5, .1, .62), (1.4, 1.1, .74)), ((-.8, .2, .50), (1.2, 1.0, .62))] + [((g.uniform(-2.9, 2.9), g.uniform(-.9, .9), g.uniform(-.25, .55)), (.7 + .4 * g.random(),) * 2 + (.5 + .2 * g.random(),)) for _ in range(12)]; return khuat(may_khoi(D, (.16, .17, .42), (.66, .58, .80), .12, 2100, .26, .17, 1.3, -.8, 1.1, (.03, .025, .065)), .9, .4)
c.dat(T_ + "5", may_lon); c.dat(X_ + "10", may_lon)

# ---------------------------------------------------------------- Bánh Xe Ngày Đêm: trục z, nửa y dương là ngày
NG1, NG2, DM1, DM2 = (.74, .44, .14), (1, .88, .48), (.07, .09, .30), (.24, .34, .80)
ngay_ = lambda P: P[:, 1] > -.01 * P[:, 0]
def mx(P, N, *q): d = ngay_(P)[:, None]; k = np.clip(.45 + .40 * np.abs(N[:, 2]) + .7 * (fbm(P, 1.4, 3) - .5), 0, 1); return np.where(d, tron(V3(*NG1), V3(*NG2), k), tron(V3(*DM1), V3(*DM2), k))
def ex(P, N, *q): return np.where(ngay_(P)[:, None], V3(.10, .06, .012), V3(.010, .018, .065))
def banh_xe():
    R = 8.4; M = []; kk = dict(mau=mx, sang=ex, lop=KIM, tso=.5, bong=1, vien=.9); bv = lambda P, N, *q: np.where(ngay_(P)[:, None], tron(V3(.86, .60, .24), V3(1, .96, .70), fbm(P, 2.)), tron(V3(.60, .68, .90), V3(.96, .98, 1), fbm(P, 2.)))
    # vành lớn: mặt cắt có gờ, hai bên khảm
    M.append(tienv([(R - .62, -.34), (R - .50, -.46), (R - .30, -.46), (R - .24, -.38), (R + .24, -.38), (R + .30, -.46), (R + .52, -.46), (R + .64, -.32), (R + .64, .32), (R + .52, .46), (R + .30, .46), (R + .24, .38), (R - .24, .38), (R - .30, .46), (R - .50, .46), (R - .62, .34), (R - .62, -.34)], mx, k=168, lop=KIM, goc=.6, bong=1, e=ex))
    for r in (R - .40, R + .41): M += [tienv([(r - .055, -.50), (r + .055, -.50), (r + .055, .50), (r - .055, .50), (r - .055, -.50)], bv, k=168, lop=KIM, goc=.5, bong=1, e=lambda P, N: np.where(ngay_(P)[:, None], V3(.28, .17, .04), V3(.07, .10, .24)))]
    for i in range(80):      # đinh tán, sao và mặt trời nhỏ trong rãnh
        a = i * tau / 80; d = sin(a) > 0
        for s in (1, -1): M.append(tienv([(0, 0), (.085 if i % 5 else .15, 0), (.06 if i % 5 else .10, .07), (0, .10)], (1, .96, .74) if d else (.86, .92, 1), (cos(a) * R, sin(a) * R, s * .36), 7, KIM, e=(.34, .20, .05) if d else (.14, .20, .44), R=(0 if s > 0 else pi, 0, 0)))
    # vành trong có răng
    r1 = R - 1.55; M.append(tienv([(r1 - .15, -.20), (r1 + .15, -.20), (r1 + .20, 0), (r1 + .15, .20), (r1 - .15, .20), (r1 - .20, 0), (r1 - .15, -.20)], mx, k=180, lop=KIM, goc=.3, bong=1, e=lambda P, N: np.where(ngay_(P)[:, None], V3(.22, .13, .03), V3(.03, .05, .14))))
    for i in range(72): a = i * tau / 72; M.append(hopv((cos(a) * (r1 + .28), sin(a) * (r1 + .28), 0), (.10, .07, .11), mx, .02, KIM, R=(0, 0, a), e=ex))
    # mười hai nan: cuống sen có đốt, lá cuộn hai bên
    for i in range(12):
        a = pi / 2 - (i * tau / 12 + .13); u = A(cos(a), sin(a), 0); v = A(-sin(a), cos(a), 0); L = [ongcong([tuple(u * r) for r in np.linspace(2.35, R - .55, 9)], lambda t: .115 + .075 * sin(pi * t) + .05 * abs(sin(t * pi * 3)) ** 8, n=3, k=.03, **kk)]
        for r, k in ((3.3, .9), (4.7, 1.), (6.0, .8)):
            L += [bau(tuple(u * r), (.24, .24, .20), k=.05, **kk)] + [ongcong([tuple(u * r), tuple(u * (r + .30 * k) + v * s * .42 * k), tuple(u * (r + .02) + v * s * .78 * k), tuple(u * (r - .22 * k) + v * s * .58 * k), tuple(u * (r - .04) + v * s * .42 * k)], [.085, .080, .065, .05, .02], n=5, k=.03, **kk) for s in (1, -1)]
        M.append(luoi(L, .062, 1500))
    # nụ sen mười hai giờ ở ngoài vành
    for i in range(12):
        a = pi / 2 - (i * tau / 12 + .13); u = A(cos(a), sin(a), 0); d = sin(a) > -.01; c1, c2, e_ = ((.96, .44, .30), (1, .92, .74), (.20, .09, .03)) if d else ((.22, .18, .58), (.70, .72, 1), (.04, .04, .16)); B = []
        for j, (w, l, n_) in enumerate(((0, 1.95, 0), (.42, 1.7, 0), (-.42, 1.7, 0), (.84, 1.30, 0), (-.84, 1.30, 0), (.2, 1.75, .26), (-.2, 1.75, .26), (.2, 1.75, -.26), (-.2, 1.75, -.26))):
            def f(t, x, w=w, l=l, n_=n_): s = (x - .5) * 2; b = .36 * sd_(pi * np.clip(.12 + .88 * t, 0, 1)) ** .7 * s; q = w * np.sin(t * 1.5); y = l * t; X = np.sin(q) * y * 1.15 + b * np.cos(q); Y = np.cos(q * .8) * y - b * np.sin(q); return np.stack([X, Y, n_ * np.sin(t * 2.4) * 1.3 + .14 * s * s * (1 if n_ >= 0 else -1) * np.sin(t * pi)], 1)
            B.append(tam_(f, 8, 5, lambda P, N, t, x, c1=c1, c2=c2: tron(tron(V3(*c1), V3(*c2), np.clip(t * 1.4 - .1, 0, 1)), V3(*c1) * .8, ss(.16, .0, np.abs(x - .5)) * .4), LA_ if 0 else MEN, .3, .045, .85, .9, e_))
        B.append(luoi([bau((0, .02, 0), (.30, .26, .26), k=.04, mau=mx, lop=KIM, bong=1), vanh((0, -.14, 0), .17, .07, R=(pi / 2, 0, 0), k=.02, **kvs)], .06, 420)); M.append(doi(gop(B), tuple(u * (R + .70)), (0, 0, a - pi / 2)))
    # trục: đoá sen mở, lòng trục trống
    M += [tienv([(1.95, -.42), (2.10, -.55), (2.42, -.55), (2.58, -.36), (2.58, .36), (2.42, .55), (2.10, .55), (1.95, .42), (1.95, -.42)], lambda P, N: tron(V3(.80, .52, .20), V3(1, .94, .64), np.clip(.5 + .4 * np.abs(N[:, 2]) + .5 * (fbm(P, 2.) - .5), 0, 1)), k=96, lop=KIM, goc=.5, bong=1, e=(.10, .065, .015)), tienv([(1.84, -.16), (1.95, -.20), (1.95, .20), (1.84, .16), (1.84, -.16)], (1, .94, .74), k=96, lop=0, e=(.9, .62, .26))]
    for s in (1, -1):
        for i in range(16): a = i * tau / 16; M.append(doi(canh_sen(0, 1.15, 0, .27, (.90, .46, .34) if sin(a) > 0 else (.26, .24, .66), (1, .92, .74) if sin(a) > 0 else (.76, .80, 1), z=.05, cao=.10), (cos(a) * 2.46, sin(a) * 2.46, s * .42), (0, 0, a), (1, 1, s)))
    return khuat(gop(M), 1.1, .5)
c.dat(T_ + "6", banh_xe)
for t_ in ('thien2.py', 'thien3.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
if __name__ == "__main__": c.xong()
