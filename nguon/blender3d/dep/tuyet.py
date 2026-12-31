"""Nhân vật và đạo cụ cho tuyệt chiêu của các con giáp: thần thú có xương và động tác, đầu rồng, đầu rắn, phượng hoàng, gậy như ý, đá vỡ.
   python tuyet.py trau ho ...      (cần gói bpy; chạy bằng Blender cũng được: blender -b --python tuyet.py -- trau ho)
Ra data/tuyet_<tệp>.js. Lưới 20 byte một đỉnh như các tệp dep_*, thêm trọng số xương; động tác là ma trận từng xương theo khung hình, thanthu3d.js đưa vào texture để cả đàn chạy trong một lượt vẽ.
Con vật quay mặt về -y, chân chạm z = 0, vai cao chừng 1. Xoay rx dương: đầu cúi, chân đưa ra sau, đuôi vểnh."""
import sys, os
import bpy as _b
sys.path.append(os.path.join(_b.utils.resource_path("LOCAL"), "python", "lib", "python%d.%d" % sys.version_info[:2], "site-packages"))      # openvdb đi kèm trong gói bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nghe import *
RA_ = os.path.join(H_, "..", "..", "..", "data")

# ================================================================ xương và động tác
X4 = [("than", None, (0, .42, .90)), ("nguc", "than", (0, -.05, .92)), ("co", "nguc", (0, -.50, 1.00)), ("dau", "co", (0, -.80, 1.22)), ("ham", "dau", (0, -.84, 1.12)), ("duoi1", "than", (0, .72, .98)), ("duoi2", "duoi1", (0, 1.00, .94)), ("duoi3", "duoi2", (0, 1.28, .92))]
for s_, x_ in (("+", 1), ("-", -1)): X4 += [("tt" + s_, "nguc", (.19 * x_, -.38, .82)), ("td" + s_, "tt" + s_, (.20 * x_, -.35, .44)), ("st" + s_, "than", (.18 * x_, .46, .82)), ("sd" + s_, "st" + s_, (.20 * x_, .60, .42))]

def _mt(R, t): M = np.eye(4); M[:3, :3] = R; M[:3, 3] = t; return M
def nuong(XU, clip, n):
    """clip(u) -> {xương: (rx, ry, rz[, dx, dy, dz[, cỡ]])}, u chạy 0..1; trả mảng (n, số xương, 12)"""
    ten = [x[0] for x in XU]; ra = []
    for f in range(n):
        P = clip(f / n if clip.lap else f / (n - 1)); W = {}; hang = []
        for t, cha, g in XU:
            q = tuple(P.get(t, (0, 0, 0))) + (0,) * 6; c = P.get(t, ())[6] if len(P.get(t, ())) > 6 else 1; g = np.array(g, float); L = _mt(np.eye(3), g + np.array(q[3:6])) @ _mt(rot(*q[:3]) * c, 0 * g) @ _mt(np.eye(3), -g); W[t] = (W[cha] @ L) if cha else L; hang.append(W[t][:3].ravel())
        ra.append(hang)
    return np.array(ra, F)
def lap(f): f.lap = True; return f
def mot(f): f.lap = False; return f
S = lambda u: sin(tau * u)
def moc(u, *M):
    """nội suy mềm qua các mốc (thời điểm, giá trị)"""
    if u <= M[0][0]: return M[0][1]
    for (a, x), (b, y) in zip(M, M[1:]):
        if u <= b: t = (u - a) / (b - a); t = t * t * (3 - 2 * t); return x + (y - x) * t
    return M[-1][1]
def phi(co=1., nang=1.):
    """nước phi: hai chân sau đạp, thân duỗi rồi co"""
    @lap
    def f(u):
        P = {"than": (.13 * co * S(u + .05), 0, 0, 0, 0, .10 * nang * max(-.4, S(u + .30))), "nguc": (-.20 * co * S(u + .02), 0, 0), "co": (.16 * S(u + .55) + .12, 0, 0), "dau": (.10 * S(u + .62) - .10, 0, 0), "ham": (.12 + .06 * S(u), 0, 0), "duoi1": (.35 + .25 * S(u + .2), 0, 0), "duoi2": (.15 + .30 * S(u + .05), 0, .1 * S(u)), "duoi3": (.30 * S(u - .1), 0, .15 * S(u - .1))}
        for t, d, lui in (("t", "+", 0.), ("t", "-", .10), ("s", "+", .46), ("s", "-", .57)):
            v = u - lui; w = S(v); g = max(0., S(v + .30)); k = 1.0 if t == "t" else .95; P[t + "t" + d] = (.86 * co * k * w + (-.08 if t == "t" else .02), 0, 0); P[t + "d" + d] = ((1.25 if t == "t" else -1.05) * g * co, 0, 0)
        return P
    return f
def dung_(tho=1.):
    @lap
    def f(u): return {"than": (0, 0, 0, 0, 0, .008 * S(u)), "nguc": (-.02 * tho * S(u), 0, 0), "co": (.05 * S(u + .1), 0, 0), "dau": (-.04 * S(u + .1), 0, .03 * S(u + .3)), "duoi1": (-.35, 0, .12 * S(u)), "duoi2": (-.25, 0, .22 * S(u - .15)), "duoi3": (.1, 0, .3 * S(u - .3))}
    return f
def gam(cao=.55, ha=.75, rung=1.):
    """thu mình lấy hơi, ngẩng đầu há miệng gầm, rung, hạ xuống"""
    @mot
    def f(u):
        l = moc(u, (0, 0), (.22, 1), (.36, 0)); g = moc(u, (.20, 0), (.38, 1), (.82, 1), (1, .15)); r = g * .035 * rung * sin(u * 95)
        P = {"than": (-.06 * g + .05 * l, 0, 0, 0, .06 * l - .05 * g, -.10 * l), "nguc": (.12 * l - .16 * g, 0, 0), "co": (.38 * l - .42 * cao * g + r, 0, r), "dau": (.22 * l - .55 * cao * g, 0, 0), "ham": (ha * g + r, 0, 0), "duoi1": (.25 * g - .3, 0, .25 * S(u * 2)), "duoi2": (.2 * g, 0, .35 * S(u * 2 - .1)), "duoi3": (.2, 0, .4 * S(u * 2 - .2))}
        for d in "+-": k = 1 if d == "+" else -1; P["tt" + d] = (-.18 * g + .20 * l, k * .10 * g, 0); P["td" + d] = (.05 * g + .22 * l, 0, 0); P["st" + d] = (.12 * g - .22 * l, 0, 0); P["sd" + d] = (-.06 * g + .32 * l, 0, 0)
        return P
    return f
def vo_():
    """vồ: rùn xuống, bật lên duỗi hết người giơ vuốt, chụp xuống"""
    @mot
    def f(u):
        l = moc(u, (0, .4), (.18, 1), (.32, 0)); b = moc(u, (.2, 0), (.42, 1), (.72, .75), (.95, 0)); x = moc(u, (.68, 0), (.90, 1), (1, .8)); P = {"than": (-.10 * b + .10 * x, 0, 0, 0, 0, -.20 * l), "nguc": (.14 * l - .22 * b + .20 * x, 0, 0), "co": (-.10 * l - .15 * b + .25 * x, 0, 0), "dau": (-.20 * b + .20 * x, 0, 0), "ham": (.15 * l + .72 * b, 0, 0), "duoi1": (.5 * b - .1, 0, 0), "duoi2": (.4 * b, 0, 0), "duoi3": (-.4 * b, 0, 0)}
        for i, d in enumerate("+-"): e = .12 * i; k = 1 if d == "+" else -1; P["tt" + d] = (.45 * l - (1.45 - e) * b + .35 * x, k * .18 * b, 0); P["td" + d] = (-.55 * l + .10 * b, 0, 0); P["st" + d] = (-.55 * l + (1.05 - e) * b - .5 * x, 0, 0); P["sd" + d] = (.75 * l - .25 * b - .2 * x, 0, 0)
        return P
    return f
def giam():
    """chồm hai chân trước rồi giậm mạnh xuống"""
    @mot
    def f(u):
        c = moc(u, (0, 0), (.45, 1), (.62, 1), (.76, 0)); n = moc(u, (.70, 0), (.78, 1), (1, .1)); P = {"than": (-.62 * c, 0, 0, 0, .10 * c, .02 * c - .12 * n), "nguc": (-.18 * c + .16 * n, 0, 0), "co": (.18 * c + .28 * n, 0, 0), "dau": (.25 * c + .15 * n, 0, 0), "ham": (.55 * c, 0, 0), "duoi1": (-.2 * c, 0, 0), "duoi2": (.3 * c, 0, 0)}
        for d in "+-": e = .16 if d == "+" else 0; P["tt" + d] = (-(.85 + e) * c + .10 * n, 0, 0); P["td" + d] = ((1.30 - 2 * e) * c, 0, 0); P["st" + d] = (.55 * c - .2 * n, 0, 0); P["sd" + d] = (.05 * c + .25 * n, 0, 0)
        return P
    return f
CLIP4 = lambda co=1., nang=1., cao=.55, ha=.75: dict(chay=(phi(co, nang), 16), dung=(dung_(), 12), gam=(gam(cao, ha), 24), vo=(vo_(), 20), giam=(giam(), 20))

# ================================================================ ghi tệp
class Tep:
    def __init__(s, ten): s.ten = ten; s.K = Kho(True); s.L = {}; s.X = {}; s.b = bytearray()
    def them(s, ten, m, XU=None, clip=None):
        r = s.K.them(m, [x[0] for x in XU] if XU else None); s.L[ten] = r
        if XU:
            D = {}; hang = 0; B = []
            for k, (f, n) in clip.items(): D[k] = [hang, n, int(f.lap)]; hang += n; B.append(nuong(XU, f, n))
            B = np.concatenate(B).astype("<f4"); s.X[ten] = dict(x=len(XU), n=hang, clip=D, buf=base64.b64encode(B.tobytes()).decode())
        print("  ", ten, len(m["i"]), "tam giác", len(m["v"]), "đỉnh", flush=True)
    def ghi(s):
        q = json.dumps(dict(f=3, L=s.L, X=s.X, buf=base64.b64encode(bytes(s.K.b)).decode()), separators=(",", ":")); p = os.path.join(RA_, "tuyet_%s.js" % s.ten); open(p, "w", encoding="utf8", newline="").write("(window.HS_TUYET=window.HS_TUYET||{}).%s=%s;\n" % (s.ten, q)); print("GHI", os.path.basename(p), round(len(q) / 1e6, 2), "MB", flush=True)

# ================================================================ khung thú bốn chân
def tay4(r, mau, mau_ban, ban, vuot=None, **d):
    """bốn chân: r = [vai, khuỷu, cổ chân trước] và [đùi, gối, cổ chân sau]; ban: (rộng, dài, cao) của bàn chân hay móng"""
    L = []
    for s in (1, -1):
        c = "+" if s > 0 else "-"; a, b = r
        L += [ong([(s * .16, -.34, .90), (s * .20, -.38, .70), (s * .20, -.355, .44)], [a[0], a[0] * .86, a[1]], mau=mau, xuong="tt" + c, k=.09, **d), ong([(s * .20, -.355, .44), (s * .20, -.36, .24), (s * .20, -.38, .09)], [a[1], (a[1] + a[2]) * .5, a[2]], mau=mau, xuong="td" + c, k=.05, **d), bau((s * .20, -.40 - ban[1] * .25, ban[2] * .92), (ban[0], ban[1], ban[2]), mau=mau_ban, xuong="td" + c, k=.03, **d)]
        L += [bau((s * .15, .44, .78), (b[0], b[0] * 1.45, b[0] * 1.75), mau=mau, xuong="st" + c, k=.10, **d), ong([(s * .18, .44, .68), (s * .20, .58, .42)], [b[0] * .82, b[1]], mau=mau, xuong="st" + c, k=.06, **d), ong([(s * .20, .60, .42), (s * .20, .55, .20), (s * .20, .50, .09)], [b[1], b[2] * 1.05, b[2]], mau=mau, xuong="sd" + c, k=.05, **d), bau((s * .20, .48 - ban[1] * .25, ban[2] * .92), (ban[0], ban[1], ban[2]), mau=mau_ban, xuong="sd" + c, k=.03, **d)]
    return L
def vuot4(r=.022, dai=.10, cao=.06, xa=.15, mau=(.96, .92, .80), nx=.045):
    M = []
    for s in (1, -1):
        for t, y in (("td", -.40), ("sd", .48)):
            for i in (-1, 0, 1): M.append(gan_xuong(dt(luoi([ongcong([(s * .20 + i * nx, y - xa, cao), (s * .20 + i * nx * 1.1, y - xa - dai * .7, cao + .005), (s * .20 + i * nx * 1.1, y - xa - dai, cao - .05)], [r, r * .8, .003], mau=mau, k=.003, bong=1)], .010, 90), MEN), t + ("+" if s > 0 else "-")))
    return M
def mat_than(p, rx, rz, xoay, mau, sang, day=.05, mi=(.08, .05, .06), R=.018, x="dau", duoi=.55, kieu=3):
    """mắt thần thú: lòng trắng, mống mắt màu sang, con ngươi và đốm sáng do shader vẽ (chất liệu 9), vành mi dữ ở trên. kieu: 0 ngươi to, 1 khe đứng (mèo, rắn, rồng), 2 khe ngang (trâu, ngựa, dê), 3 ngươi nhỏ"""
    M = []; rx, rz = rx * 1.16, rz * 1.38
    for s in (1, -1):
        q = (s * p[0], p[1], p[2]); M.append(gan_xuong(mat9(q, rx, rz, day * 1.05, tuple(sang), kieu, xoay=s * xoay, nghieng=s * .16, lat=1), x))
        M.append(gan_xuong(dt(luoi([mi_mat(q, rx * 1.10, rz * .98, s * xoay, R=R, a0=.05, a1=2.75, day=day * 1.2, s=s, mau=mi, duoi=duoi)], R * .52, 320), 0), x))
    return M
def rieng(L, buoc, tam, x, lop=None):
    m = luoi(L, buoc, tam); m.pop("x", None); return gan_xuong(dt(m, lop) if lop is not None else m, x)
def thu(L, phan, tam=8600, buoc=.021, tau=.09, lan=2, toida=15000, gai=None):
    M = net(luoi(L, buoc, tam, gai), L, .010, tau, lan, toida); G = khuat(gop([M] + phan), .42, .72); return G
def duoi4(r, mau, chum=None, **d):
    D = [(0, .66, .98), (0, .86, .97), (0, 1.02, .94), (0, 1.28, .92), (0, 1.56, .96)]; L = [ong(cong(D[:3], 4), np.linspace(r[0], r[1], 9), mau=mau, xuong="duoi1", k=.05, **d), ong(cong(D[2:4], 4), np.linspace(r[1], r[2], 5), mau=mau, xuong="duoi2", k=.03, **d), ong(cong(D[3:], 4), np.linspace(r[2], r[3], 5), mau=mau, xuong="duoi3", k=.03, **d)]
    if chum: L += [tum((a * .02, 1.42, .95), (a * .10, 1.80 - abs(a) * .06, .98 + b * .10), chum[0], mau=chum[1], xuong="duoi3", k=.03, **d) for a, b in ((0, 1), (1, .2), (-1, .2), (.5, -.8), (-.5, -.8))]
    return L
def bom_(goc, x, c1, c2, r=.05, k=.02, **o):
    """bờm lửa/lông: danh sách (gốc, giữa, ngọn)"""
    L = bom(goc, r, c1, c2, k=k, **o)
    for q in L: q.xuong = x
    return L

# ================================================================ trâu thần
def trau():
    A1, A2, MO, SU = (.30, .28, .36), (.46, .43, .53), (.72, .60, .58), (.24, .21, .22); d = dict(bong=.45, vien=1, lop=LONG_); m = loang_(A1, A2, 5., 3, .55); mong = (.13, .11, .12)
    L = [bau((0, .40, .92), (.30, .40, .32), mau=m, xuong="than", k=.12, **d), bau((0, .05, .90), (.32, .42, .335), mau=m, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.32, .98), (.335, .33, .37), mau=m, xuong="nguc", k=.12, **d), bau((0, -.30, 1.24), (.17, .26, .13), mau=m, xuong="nguc", k=.14, **d), ong([(0, -.46, 1.06), (0, -.66, 1.14), (0, -.82, 1.20)], [.27, .23, .19], mau=m, xuong="co", k=.10, **d), ong([(0, -.55, .88), (0, -.74, .98)], [.09, .07], dep=((1, 0, 0), 2.), mau=m, xuong="co", k=.08, **d)]
    L += [bau((0, -.92, 1.24), (.205, .21, .20), mau=m, xuong="dau", k=.06, **d), ong([(0, -1.00, 1.20), (0, -1.24, 1.06)], [.165, .125], mau=m, xuong="dau", k=.07, **d), bau((0, -1.30, 1.045), (.150, .100, .098), mau=lambda P, N: tron(m(P, N), V3(*MO), ss(-1.20, -1.28, P[:, 1])), xuong="dau", k=.04, **d), bau((0, -1.08, 1.31), (.13, .16, .06), mau=m, xuong="dau", k=.06, **d)]
    L += [ong([(0, -.92, 1.08), (0, -1.10, .99), (0, -1.25, .935)], [.105, .085, .080], mau=lambda P, N: tron(m(P, N), V3(*MO), ss(-1.12, -1.22, P[:, 1])), xuong="ham", k=.025, **d)] + [ong([(s * .10, -.98, 1.335), (s * .17, -1.01, 1.31)], .045, mau=m, xuong="dau", k=.04, **d) for s in (1, -1)]
    L += tay4(([.135, .080, .066], [.150, .082, .064]), m, mong, (.085, .105, .075), **d) + duoi4([.055, .036, .028, .024], m, (.05, (.12, .10, .12)), **d)
    ph = []
    for s in (1, -1):
        van = lambda P, N: tron(V3(*SU), V3(.80, .70, .56), ss(.05, .75, kc(P, (s * .16, -.88, 1.36)))) * (.80 + .20 * np.sin(kc(P, (s * .16, -.88, 1.36)) * 95))[:, None]
        ph.append(rieng([ongcong([(s * .12, -.90, 1.36), (s * .40, -.86, 1.40), (s * .66, -.76, 1.52), (s * .72, -.68, 1.80), (s * .54, -.66, 2.04)], [.090, .088, .070, .046, .006], mau=van, k=.004, bong=.95, n=8)], .017, 900, "dau", MEN)); ph.append(rieng([ongcong([(s * .15, -.84, 1.28), (s * .32, -.80, 1.27), (s * .46, -.80, 1.18)], [.045, .072, .008], dep=((0, .5, .86), 2.2), mau=lambda P, N: tron(m(P, N), V3(.72, .50, .50), ss(.0, -.4, N[:, 1]) * .8), k=.01, **d)], .013, 500, "dau"))
        ph.append(rieng([bau((s * .062, -1.375, 1.075), (.028, .024, .022), mau=(.08, .05, .06), k=.002, bong=1)], .008, 110, "dau", 0))
        ph.append(rieng([ongcong([(s * .13, -.96, 1.385), (s * .19, -1.03, 1.375), (s * .20, -1.09, 1.335)], [.018, .032, .010], mau=(.12, .10, .12), k=.003)], .010, 200, "dau", LONG_))
    ph += mat_than((.150, -1.055, 1.290), .046, .040, .85, (1, .86, .45), (.95, .55, .12), .032, R=.014, kieu=2)
    ph.append(rieng([vanh((0, -1.375, 1.02), .068, .014, R=(.3, 0, 0), mau=(1, .80, .34), sang=(.10, .06, .01), bong=1, k=.002)], .008, 400, "dau", KIM))
    ph.append(rieng(bom_([((x * .5, -.80 + abs(x) * .05, 1.42), (x * .9, -.92, 1.50), (x * 1.3, -1.04, 1.40 - abs(x))) for x in (-.10, -.05, 0, .05, .10)] + [((0, -.80 + .13 * i, 1.38 - .015 * i), (.0, -.76 + .13 * i, 1.50 - .02 * i), (.03 * (-1) ** i, -.64 + .13 * i, 1.50 - .03 * i)) for i in range(6)], None, (.10, .08, .11), (.30, .22, .26), .045), .016, 1500, "nguc", LONG_)); q = ph[-1]; y = q["v"][:, 1]; t = ss(-.55, -.78, y); q["x"] = {"dau": t, "co": (1 - t) * ss(-.30, -.55, y), "nguc": (1 - t) * (1 - ss(-.30, -.55, y))}
    return thu(L, ph, 8200)

# ================================================================ cọp thần (năm bộ lông)
def ho(ma=(1., .56, .13), ma2=(.86, .34, .07), vn=(.07, .045, .06), bung=(1, .93, .80), mat=(1, .88, .35), sang=(.95, .62, .10), gon=(8200, .021, .13, 2, 9500)):
    a, b, v, ng = (np.array(c, F) for c in (ma, ma2, vn, bung)); d = dict(bong=.45, vien=1, lop=LONG_); nn = loang_(b, a, 5., 1, .5)
    def soc_(P, u, rong=.10, s=0): w = np.sin(u + .8 * (nhieu(P, 3.4, s) - .5) * 4); return ss(rong - .10, rong + .10, w + .5 * (nhieu(P, 6., s + 4) - .5) - .28)
    def m(P, N): x, y, z = P.T; ax = np.abs(x); bg = ss(.76, .62, z + .30 * np.maximum(0, ax - .16)) * ss(-.15, -.60, N[:, 2]); q = tron(nn(P, N), ng, bg); return tron(q, v, soc_(P, y * 21 + ax * 5, .10) * (1 - bg) * ss(.035, .10, ax + ss(.5, .8, N[:, 2]) * .08))
    def mc(P, N): x, y, z = P.T; q = tron(nn(P, N), ng, ss(.14, .08, z)); return tron(q, v, soc_(P, z * 38, .12, 6) * ss(.14, .22, z))
    def md(P, N):
        x, y, z = P.T; ax = np.abs(x); q = nn(P, N); q = tron(q, ng, np.maximum(ss(1.20, 1.13, z) * ss(-.92, -1.02, y), ss(.02, -.02, kc(np.stack([ax, y, z], 1), (.105, -1.06, 1.42), (1.2, 1.4, .60)) - .055))); q = tron(q, ng, ss(.20, .26, ax) * ss(1.24, 1.14, z)); w = ss(1.42, 1.48, z) * soc_(P, ax * 62 + 1.2, .05, 1) * ss(.17, .12, ax); w = np.maximum(w, ss(.15, .19, ax) * soc_(P, z * 46 + ax * 9, .06, 2) * ss(-1.05, -.98, y)); w = np.maximum(w, ss(.014, .0, np.abs(x) - .012) * ss(1.38, 1.44, z)); return tron(q, v, np.clip(w, 0, 1))
    L = [bau((0, .44, .90), (.245, .36, .27), mau=m, xuong="than", k=.12, **d), bau((0, .08, .90), (.245, .42, .265), mau=m, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.30, .94), (.275, .31, .32), mau=m, xuong="nguc", k=.12, **d), ong([(0, -.44, 1.04), (0, -.64, 1.16), (0, -.80, 1.26)], [.235, .205, .19], mau=m, xuong="co", k=.10, **d)]
    L += [bau((0, -.90, 1.31), (.245, .225, .215), mau=md, xuong="dau", k=.06, **d), bau((0, -1.08, 1.235), (.125, .140, .100), mau=md, xuong="dau", k=.06, **d)] + soi([bau((.062, -1.165, 1.195), (.074, .070, .062), mau=(1, .95, .86), xuong="dau", k=.025, **d), bau((.155, -.98, 1.20), (.105, .12, .10), mau=md, xuong="dau", k=.05, **d), bau((.095, -1.075, 1.40), (.080, .055, .030), mau=md, xuong="dau", k=.04, **d)] + [tum(p, q, .062, mau=md, xuong="dau", k=.035, **d) for p, q in (((.19, -.90, 1.22), (.35, -.80, 1.14)), ((.18, -.88, 1.14), (.30, -.80, 1.00)), ((.21, -.86, 1.32), (.36, -.76, 1.30)), ((.12, -.92, 1.08), (.17, -.86, .92)))])
    L += [bau((0, -1.02, 1.120), (.098, .145, .045), mau=ng, xuong="ham", k=.012, **d), bau((0, -1.10, 1.095), (.060, .060, .045), mau=ng, xuong="ham", k=.03, **d)] + tay4(([.125, .085, .078], [.140, .082, .070]), mc, tuple(ng), (.098, .125, .070), **d)
    dm = lambda P, N: tron(nn(P, N), v, np.maximum(ss(.1, .3, np.sin(P[:, 1] * 38)), ss(1.40, 1.44, P[:, 1]))); L += duoi4([.062, .056, .052, .044], dm, None, **d) + [bau((0, 1.56, .96), (.046, .06, .046), mau=v, xuong="duoi3", k=.03, **d)]
    ph = vuot4(.024, .085, .060, .11, nx=.050) + mat_than((.105, -1.085, 1.345), .047, .036, .45, mat, sang, .030, R=.015, mi=tuple(v))
    ph.append(rieng([bau((0, -1.232, 1.240), (.046, .026, .028), mau=(.88, .36, .36), bong=1, k=.01), bau((0, -1.226, 1.215), (.018, .022, .022), mau=(.80, .28, .30), k=.01, bong=1)], .008, 260, "dau", 7)); ph.append(rieng([bau((0, -1.03, 1.150), (.070, .115, .016), mau=(.90, .30, .34), k=.004, bong=1)], .010, 260, "ham", 7))
    for s in (1, -1):
        ph.append(rieng([ongcong([(s * .058, -1.150, 1.160), (s * .062, -1.165, 1.105), (s * .060, -1.150, 1.058)], [.020, .016, .002], mau=(1, .98, .90), k=.002, bong=1)], .0075, 130, "dau", MEN)); ph.append(rieng([ongcong([(s * .050, -1.125, 1.120), (s * .052, -1.140, 1.160), (s * .050, -1.130, 1.190)], [.014, .011, .002], mau=(1, .98, .90), k=.002, bong=1)], .0065, 110, "ham", MEN))
        ph.append(rieng([bau((s * .165, -.84, 1.50), (.078, .038, .082), R=(0, s * .35, 0), mau=lambda P, N: tron(tuple(a), v, ss(1.50, 1.54, P[:, 2])), k=.01, **d), bau((s * .165, -.880, 1.495), (.050, .030, .055), R=(0, s * .35, 0), k=.012, tru=True)], .0095, 520, "dau"))
    return thu(L, ph, *gon)

# ================================================================ thiên cẩu: chó săn cổ dài, bờm xù
def cho(nen=(.30, .34, .52), nen2=(.13, .15, .28), bung=(.80, .86, 1.), bom2=(.62, .74, 1.), mat=(1, .80, .40), sang=(.98, .50, .08), tai_=(.80, .55, .55)):
    a, b, ng = (np.array(c, F) for c in (nen, nen2, bung)); d = dict(bong=.45, vien=1, lop=LONG_); nn = loang_(a, b, 5., 1, .6)
    def m(P, N): x, y, z = P.T; return tron(nn(P, N), ng, ss(-.05, -.60, N[:, 2]) * ss(.86, .66, z) * .9)
    mc = lambda P, N: tron(nn(P, N), ng, ss(.26, .14, P[:, 2]))
    def md(P, N): x, y, z = P.T; ax = np.abs(x); return tron(nn(P, N), ng, np.maximum(ss(1.24, 1.16, z - .4 * np.maximum(0, ax - .1)), ss(.012, -.012, kc(np.stack([ax, y, z], 1), (.085, -1.04, 1.415), (1.1, 1.4, .7)) - .030)))
    L = [bau((0, .44, .92), (.195, .30, .235), mau=m, xuong="than", k=.12, **d), bau((0, .12, .92), (.180, .40, .215), mau=m, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.28, .92), (.235, .31, .315), mau=m, xuong="nguc", k=.12, **d), ong([(0, -.42, 1.04), (0, -.62, 1.19), (0, -.78, 1.29)], [.20, .165, .150], mau=m, xuong="co", k=.10, **d)]
    L += [bau((0, -.88, 1.33), (.180, .195, .165), mau=md, xuong="dau", k=.06, **d), ong([(0, -.98, 1.29), (0, -1.16, 1.235), (0, -1.33, 1.205)], [.110, .078, .058], mau=md, xuong="dau", k=.06, **d)] + soi([bau((.13, -.88, 1.25), (.085, .11, .09), mau=md, xuong="dau", k=.05, **d), tum((.13, -.84, 1.22), (.25, -.70, 1.10), .062, mau=md, xuong="dau", k=.03, **d), tum((.14, -.82, 1.32), (.28, -.66, 1.26), .060, mau=md, xuong="dau", k=.03, **d), bau((.080, -1.045, 1.385), (.060, .055, .026), mau=md, xuong="dau", k=.03, **d)])
    L += [ong([(0, -.90, 1.185), (0, -1.12, 1.145), (0, -1.26, 1.135)], [.070, .050, .038], mau=ng, xuong="ham", k=.012, **d)] + tay4(([.105, .062, .052], [.130, .064, .050]), mc, tuple(ng), (.074, .105, .058), **d) + duoi4([.055, .075, .085, .05], lambda P, N: tron(nn(P, N), ng, ss(1.38, 1.62, P[:, 1])), (.070, tuple(ng)), **d)
    ph = vuot4(.016, .065, .045, .09, (.10, .09, .12), .036) + mat_than((.088, -1.045, 1.345), .042, .032, .55, mat, sang, .028, R=.013, mi=(.05, .05, .10))
    ph.append(rieng([bau((0, -1.385, 1.225), (.036, .028, .028), mau=(.05, .05, .07), bong=1, k=.004)], .0075, 200, "dau", 7)); ph.append(rieng([ongcong([(0, -.98, 1.200), (0, -1.16, 1.188), (0, -1.30, 1.165)], [.030, .034, .014], dep=((0, 0, 1), 2.4), mau=(.92, .36, .40), k=.004, bong=1)], .009, 260, "ham", 7))
    for s in (1, -1):
        for y, l, r in ((-1.28, .085, .015), (-1.20, .045, .011), (-1.13, .040, .011), (-1.06, .035, .011)): ph.append(rieng([ongcong([(s * (.040 + (-1.28 - y) * -.10), y, 1.185), (s * (.042 + (-1.28 - y) * -.10), y - .008, 1.185 - l * .6), (s * (.040 + (-1.28 - y) * -.10), y, 1.185 - l)], [r, r * .8, .002], mau=(1, .98, .92), k=.002, bong=1)], .0065, 70, "dau", MEN))
        ph.append(rieng([ongcong([(s * .095, -.82, 1.44), (s * .150, -.80, 1.60), (s * .165, -.82, 1.76)], [.075, .055, .004], dep=((0, 1, 0), 2.0), mau=lambda P, N: tron(nn(P, N), V3(*tai_), ss(.1, -.5, N[:, 1]) * ss(1.70, 1.62, P[:, 2])), k=.01, **d)], .011, 480, "dau"))
    B = []
    for i in range(7):
        for j in (-1, 0, 1): y = -.84 + .10 * i; z = 1.44 - .045 * i; B.append(((j * .07, y, z - .05), (j * .13, y + .10, z + .10 - .05 * abs(j)), (j * .17, y + .27, z + .10 - .10 * abs(j))))
    q = rieng(bom_(B, None, tuple(b), bom2, .055), .0165, 2600, "co", LONG_); y = q["v"][:, 1]; q["x"] = {"dau": ss(-.62, -.82, y), "co": (1 - ss(-.62, -.82, y)) * ss(-.25, -.50, y), "nguc": 1 - ss(-.25, -.50, y)}; ph.append(q)
    return thu(L, ph, 7600)

# ================================================================ dê thần: sừng cuộn, râu dài
def de(nen=(.95, .92, .90), nen2=(.74, .72, .80), sung=(.42, .34, .40), mat=(1, .72, .86), sang=(.95, .34, .56)):
    a, b, SG = V3(*nen), V3(*nen2), V3(*sung); d = dict(bong=.42, vien=1, lop=LONG_); nn = loang_(a, b, 6., 3, .5); mc = lambda P, N: tron(nn(P, N), V3(.20, .16, .22), ss(.11, .09, P[:, 2])); md = lambda P, N: tron(nn(P, N), V3(.62, .54, .62), ss(-1.10, -1.20, P[:, 1]) * .7)
    L = [bau((0, .40, .92), (.235, .33, .275), mau=nn, xuong="than", k=.12, **d), bau((0, .06, .92), (.235, .42, .265), mau=nn, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.30, .96), (.240, .29, .305), mau=nn, xuong="nguc", k=.12, **d), ong([(0, -.42, 1.04), (0, -.62, 1.20), (0, -.78, 1.32)], [.205, .155, .135], mau=nn, xuong="co", k=.10, **d)] + [tum((sin(i * 2.1) * .10, -.52 - .05 * (i % 3), .86 + .03 * i), (sin(i * 2.1) * .13, -.60 - .05 * (i % 3), .66 + .03 * i), .07, mau=nn, xuong="co", k=.03, **d) for i in range(6)]
    L += [bau((0, -.88, 1.36), (.145, .165, .150), mau=md, xuong="dau", k=.06, **d), ong([(0, -.96, 1.33), (0, -1.12, 1.24), (0, -1.23, 1.18)], [.115, .082, .066], mau=md, xuong="dau", k=.05, **d), bau((0, -1.235, 1.175), (.064, .050, .052), mau=md, xuong="dau", k=.03, **d), ong([(0, -.92, 1.23), (0, -1.10, 1.14), (0, -1.19, 1.115)], [.070, .052, .040], mau=md, xuong="ham", k=.014, **d)] + [tum((x, -1.15 + abs(x), 1.09), (x * 1.6, -1.10 + abs(x), .84 + abs(x)), .040, mau=(1, .99, .97), xuong="ham", k=.02, **d) for x in (-.03, 0, .03)]
    L += tay4(([.105, .056, .046], [.130, .060, .046]), mc, (.18, .15, .20), (.064, .076, .058), **d) + duoi4([.05, .05, .04, .02], nn, (.05, (1, 1, 1)), **d); ph = mat_than((.112, -.985, 1.390), .040, .034, .70, mat, sang, .028, R=.012, mi=(.20, .12, .22), duoi=.5, kieu=2)
    for s in (1, -1):
        van = lambda P, N: tron(SG, V3(.88, .80, .84), .5 + .5 * np.sin(kc(P, (s * .08, -.84, 1.48)) * 80)); ph.append(rieng([ongcong([(s * .070, -.86, 1.47), (s * .13, -.76, 1.66), (s * .22, -.56, 1.66), (s * .28, -.50, 1.44), (s * .32, -.66, 1.30), (s * .40, -.82, 1.36)], [.062, .062, .056, .046, .032, .004], mau=van, k=.004, bong=.95, n=8)], .0135, 1300, "dau", MEN)); ph.append(rieng([ongcong([(s * .13, -.84, 1.38), (s * .25, -.82, 1.36), (s * .34, -.84, 1.26)], [.036, .050, .005], dep=((0, .5, .86), 2.2), mau=lambda P, N: tron(nn(P, N), V3(1, .66, .72), ss(.0, -.4, N[:, 1]) * .8), k=.01, **d)], .011, 360, "dau")); ph.append(rieng([bau((s * .026, -1.282, 1.190), (.011, .012, .009), mau=(.24, .14, .18), k=.002)], .005, 50, "dau", 0))
    return thu(L, ph, 7200)

# ================================================================ heo thần: nanh dài, bờm lửa; dùng cho cả đàn (bản bé)
def heo(than=False):
    a, b, ng = V3(1, .58, .58), V3(.96, .44, .47), V3(1, .82, .78)
    if than: a, b, ng = V3(.60, .26, .20), V3(.36, .13, .13), V3(.86, .56, .40)
    d = dict(bong=.55, vien=1, lop=THIT if not than else LONG_); nn = loang_(b, a, 4., 2, .35)
    def m(P, N): return tron(nn(P, N), ng, ss(-.1, -.75, N[:, 2]) * .8)
    mc = lambda P, N: tron(nn(P, N), V3(.24, .12, .13) if than else V3(.62, .27, .29), ss(.16, .13, P[:, 2]))
    L = [bau((0, .36, .84), (.36, .40, .37), mau=m, xuong="than", k=.12, **d), bau((0, .04, .85), (.375, .42, .385), mau=m, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.30, .90), (.36, .36, .38), mau=m, xuong="nguc", k=.12, **d), bau((0, -.58, 1.00), (.29, .28, .29), mau=m, xuong="co", k=.10, **d)]
    L += [bau((0, -.82, 1.08), (.280, .270, .265), mau=m, xuong="dau", k=.08, **d), ong([(0, -1.00, 1.05), (0, -1.21, 1.02)], [.165, .125], mau=m, xuong="dau", k=.06, **d), bau((0, -1.275, 1.025), (.150, .050, .118), mau=tuple(b * .92 + .06), xuong="dau", k=.02, **d)] + soi([bau((.055, -1.325, 1.030), (.028, .040, .042), k=.012, tru=True), bau((.17, -.96, .98), (.125, .12, .115), mau=m, xuong="dau", k=.05, **d)])
    L += [ong([(0, -.92, .93), (0, -1.14, .895)], [.115, .080], mau=m, xuong="ham", k=.018, **d)] + tay4(([.135, .098, .086], [.150, .096, .082]), mc, (.20, .10, .11) if than else (.55, .24, .26), (.094, .105, .068), **d)
    ph = []; w = np.linspace(0, 1, 16); C = [(.07 * sin(q * 9.4) * min(1, q * 4), .74 + .30 * q, .98 + .07 * cos(q * 9.4) * min(1, q * 4)) for q in w]; ph.append(rieng([ong(C, np.linspace(.040, .016, 16), mau=tuple(b), k=.004, **d)], .011, 420, "duoi1"))
    for s in (1, -1):
        ph.append(rieng([ongcong([(s * .15, -.80, 1.26), (s * .25, -.84, 1.42), (s * .30, -.98, 1.45)], [.105, .085, .008], dep=((0, .8, .6), 2.6), mau=lambda P, N: tron(tuple(a), V3(.86, .34, .38) * (.7 if than else 1), ss(.0, -.5, N[:, 1])), k=.01, **d)], .013, 560, "dau")); r, l = (.040, 1.) if than else (.018, .42)
        ph.append(rieng([ongcong([(s * .105, -1.12, .92), (s * (.105 + .10 * l), -1.12 - .11 * l, .92 + .05 * l), (s * (.105 + .13 * l), -1.12 - .16 * l, .92 + .30 * l)], [r, r * .8, .002], mau=(1, .95, .82), k=.002, bong=1)], r * .36, 260, "ham", MEN))
    ph += mat_than((.150, -1.040, 1.165), .044, .036, .50, (1, .82, .30), (1, .50, .06), .030, R=.014, mi=(.10, .04, .05)) if than else [gan_xuong(m_, "dau") for s in (1, -1) for m_ in (mat9((s * .150, -1.035, 1.150), .062, .072, .050, (.36, .17, .10), 0, xoay=s * .42), dt(luoi([mi_mat((s * .150, -1.035, 1.150), .064, .074, s * .42, R=.010, day=.052, s=s, duoi=.25)], .006, 220), 0))]
    if than:
        B = [((j * .05, -.98 + .13 * i, 1.32 - .012 * i + .02 * (i == 0)), (j * .09, -.90 + .13 * i, 1.50 - .016 * i - .04 * abs(j)), (j * .13, -.72 + .13 * i, 1.58 - .022 * i - .10 * abs(j))) for i in range(9) for j in (-1, 0, 1)]
        q = rieng(bom_(B, None, (.75, .13, .05), (1, .66, .18), .058, sang=(.30, .10, .01)), .018, 2800, "co", LONG_); y = q["v"][:, 1]; e = ss(1.36, 1.56, q["v"][:, 2]); q["e"] = np.stack([.30 + .62 * e, .08 + .40 * e, .01 + .05 * e], 1).astype(F); q["x"] = {"dau": ss(-.62, -.80, y), "co": (1 - ss(-.62, -.80, y)) * ss(-.36, -.56, y), "nguc": (1 - ss(-.36, -.56, y)) * (1 - ss(-.10, .18, y)), "than": ss(-.10, .18, y)}; ph.append(q)
    return thu(L, ph, 8000 if than else 2300, .021 if than else .030, toida=14000 if than else 3400, lan=2 if than else 1)

# ================================================================ chuột chúa: đội mão
def chuot():
    a, b, ng, hg = V3(.62, .47, .36), V3(.40, .28, .22), V3(1, .90, .78), V3(1, .62, .60); d = dict(bong=.45, vien=1, lop=LONG_); nn = loang_(a, b, 6., 2, .5); m = lambda P, N: tron(nn(P, N), ng, ss(0, -.6, N[:, 2]) * ss(.95, .70, P[:, 2]))
    md = lambda P, N: tron(nn(P, N), ng, np.maximum(ss(1.15, 1.06, P[:, 2]), ss(-1.12, -1.22, P[:, 1])))
    L = [bau((0, .38, .80), (.33, .40, .36), mau=m, xuong="than", k=.12, **d), bau((0, .05, .84), (.30, .40, .33), mau=m, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.30, .92), (.265, .32, .30), mau=m, xuong="nguc", k=.12, **d), ong([(0, -.44, 1.0), (0, -.70, 1.12)], [.22, .20], mau=m, xuong="co", k=.10, **d), bau((0, -.86, 1.18), (.245, .26, .225), mau=md, xuong="dau", k=.06, **d), ong([(0, -1.02, 1.14), (0, -1.20, 1.09), (0, -1.32, 1.075)], [.150, .095, .055], mau=md, xuong="dau", k=.06, **d), ong([(0, -.92, 1.02), (0, -1.14, .99)], [.085, .045], mau=tuple(ng), xuong="ham", k=.015, **d)] + soi([bau((.15, -.95, 1.09), (.11, .12, .10), mau=md, xuong="dau", k=.05, **d)])
    L += tay4(([.110, .066, .050], [.150, .070, .052]), lambda P, N: tron(nn(P, N), hg, ss(.24, .16, P[:, 2])), tuple(hg), (.066, .105, .045), **d); D = [(0, .70, .86), (0, .88, .82), (0, 1.02, .84), (0, 1.28, .92), (0, 1.62, 1.10)]; L += [ong(cong(D[:3], 4), np.linspace(.060, .042, 9), mau=tuple(hg), xuong="duoi1", k=.05, **d), ong(cong(D[2:4], 4), np.linspace(.042, .030, 5), mau=tuple(hg), xuong="duoi2", k=.02, **d), ong(cong(D[3:], 4), np.linspace(.030, .008, 5), mau=tuple(hg), xuong="duoi3", k=.02, **d)]
    ph = vuot4(.012, .05, .035, .085, nx=.03) + mat_than((.128, -1.055, 1.235), .050, .044, .55, (1, .84, .40), (1, .55, .10), .034, R=.012, mi=(.12, .07, .07), kieu=0); ph.append(rieng([bau((0, -1.375, 1.085), (.040, .034, .034), mau=(1, .46, .50), bong=1, k=.004)], .008, 200, "dau", 7))
    for s in (1, -1):
        ph.append(rieng([bau((s * .235, -.76, 1.42), (.165, .035, .175), R=(0, s * .30, s * .25), mau=lambda P, N: tron(tuple(a), hg, ss(.1, -.4, N[:, 1])), k=.01, **d), bau((s * .230, -.80, 1.42), (.125, .028, .135), R=(0, s * .30, s * .25), k=.02, tru=True)], .013, 700, "dau")); ph.append(rieng([hop((s * .020, -1.265, .990), (.018, .010, .055), .006, mau=(1, .97, .86), k=.002, bong=1)], .007, 90, "dau", MEN))
        for i in range(3): ph.append(rieng([ongcong([(s * .06, -1.27, 1.075 - .012 * i), (s * .24, -1.31, 1.11 - .05 * i), (s * .42, -1.24, 1.09 - .09 * i)], [.006, .005, .001], mau=(1, 1, 1), k=.002)], .0065, 80, "dau", 0))
    V = [vanh((0, -.86, 1.42), .150, .022, mau=(1, .78, .30), k=.01, bong=1), vanh((0, -.86, 1.47), .152, .012, mau=(1, .78, .30), k=.01, bong=1)]
    for i in range(7): t = tau * i / 7 - pi / 2; V += [tum((cos(t) * .150, -.86 + sin(t) * .150, 1.45), (cos(t) * .195, -.86 + sin(t) * .195, 1.64), .036, mau=(1, .78, .30), k=.012, bong=1)]
    ph.append(rieng(V, .010, 1500, "dau", KIM)); ph.append(rieng([bau((cos(tau * i / 7 - pi / 2) * .200, -.86 + sin(tau * i / 7 - pi / 2) * .200, 1.65), .022, mau=(1, .22, .20) if i % 2 else (.3, .9, .7), sang=(.5, .06, .05) if i % 2 else (.1, .4, .3), bong=1, k=.001) for i in range(7)], .008, 500, "dau", MEN))
    return thu(L, ph, 7600)

# ================================================================ thiên mã: cánh lửa, bờm lửa
def ngua():
    a, b, ng = V3(1, .86, .62), V3(.96, .66, .36), V3(1, .96, .86); d = dict(bong=.55, vien=1, lop=LONG_); nn = loang_(b, a, 5., 2, .4); mc = lambda P, N: tron(tron(nn(P, N), ng, ss(.34, .26, P[:, 2])), V3(.42, .20, .10), ss(.105, .085, P[:, 2]))
    L = [bau((0, .42, .94), (.235, .34, .27), mau=nn, xuong="than", k=.12, **d), bau((0, .06, .94), (.225, .42, .250), mau=nn, xuong=lambda P: {"than": ss(-.1, .25, P[:, 1]), "nguc": 1 - ss(-.1, .25, P[:, 1])}, k=.12, **d), bau((0, -.32, .97), (.235, .29, .295), mau=nn, xuong="nguc", k=.12, **d), ong([(0, -.42, 1.06), (0, -.60, 1.30), (0, -.74, 1.50)], [.215, .150, .125], mau=nn, xuong="co", k=.10, **d), bau((0, -.84, 1.55), (.130, .165, .135), mau=nn, xuong="dau", k=.06, **d), ong([(0, -.92, 1.53), (0, -1.10, 1.43), (0, -1.22, 1.36)], [.110, .080, .076], mau=lambda P, N: tron(nn(P, N), ng, np.maximum(ss(-1.12, -1.20, P[:, 1]), ss(.035, .02, np.abs(P[:, 0])) * ss(1.44, 1.48, P[:, 2]))), xuong="dau", k=.05, **d), ong([(0, -.90, 1.42), (0, -1.14, 1.305)], [.070, .048], mau=nn, xuong="ham", k=.02, **d)]
    L += tay4(([.105, .058, .048], [.140, .064, .048]), mc, (.40, .19, .10), (.066, .078, .062), **d)
    ph = mat_than((.108, -.945, 1.580), .040, .036, .95, (1, .92, .55), (1, .70, .20), .028, R=.012, mi=(.25, .10, .06), duoi=.4, kieu=2)
    for s in (1, -1): ph.append(rieng([ongcong([(s * .065, -.80, 1.66), (s * .085, -.80, 1.76), (s * .075, -.84, 1.86)], [.036, .032, .003], dep=((0, 1, 0), 1.7), mau=tuple(a), k=.004, **d)], .009, 260, "dau")); ph.append(rieng([bau((s * .034, -1.285, 1.375), (.014, .014, .016), mau=(.30, .12, .10), k=.002)], .006, 60, "dau", 0))
    def lua_(B, x, t=1700): q = rieng(bom_(B, None, (1, .30, .06), (1, .82, .30), .052), .0165, t, x, LONG_); return q
    B = [((j * .03, -.88 + .075 * i, 1.70 - .085 * i), (j * .07, -.76 + .075 * i, 1.80 - .080 * i), (j * .11 + .03 * (-1) ** i, -.50 + .070 * i, 1.78 - .090 * i)) for i in range(8) for j in (-1, 0, 1)]; q = lua_(B, "co", 2600); z = q["v"][:, 2]; t = ss(1.50, 1.68, z) * ss(-.55, -.72, q["v"][:, 1]); q["x"] = {"dau": t, "co": 1 - t}; e = ss(0, .35, kc(q["v"], (0, -.66, 1.45))); q["e"] = np.stack([.45 + .5 * e, .12 + .45 * e, .02 + .10 * e], 1).astype(F); ph.append(q)
    B = [((j * .03, .68, .98 + .02 * abs(j)), (j * .09, .98, 1.04 + .06 * (1 - abs(j))), (j * .15, 1.55 - .12 * abs(j), .88 + .10 * (j == 0))) for j in (-1.4, -.7, 0, .7, 1.4)]; q = lua_(B, "duoi1", 1500); y = q["v"][:, 1]; e = ss(.70, 1.5, y); q["e"] = np.stack([.45 + .5 * e, .12 + .45 * e, .02 + .10 * e], 1).astype(F); q["x"] = {"duoi1": 1 - ss(.92, 1.08, y), "duoi2": ss(.92, 1.08, y) * (1 - ss(1.2, 1.36, y)), "duoi3": ss(1.2, 1.36, y)}; ph.append(q)
    return thu(L, ph, 7600)

# ================================================================ đầu rồng, đầu rắn: thân là ống cuốn theo đường cong (thanthu3d.js)
XD = [("dau", None, (0, 0, 0)), ("ham", "dau", (0, -.10, -.18)), ("rau", "dau", (0, -1.0, .02)), ("bom", "dau", (0, .20, .15))]
def rong_clip():
    @lap
    def f(u): return {"dau": (.03 * S(u), 0, 0), "ham": (.16 + .05 * S(u), 0, 0), "rau": (.18 * S(u + .2), 0, .25 * S(u)), "bom": (.10 * S(u + .4), 0, .05 * S(u))}
    @lap
    def g(u): return {"dau": (-.12 + .02 * S(u * 3), 0, 0), "ham": (.66 + .05 * S(u * 3), 0, 0), "rau": (.35 + .25 * S(u + .2), 0, .4 * S(u)), "bom": (.22 + .10 * S(u * 2), 0, 0)}
    return dict(bay=(f, 12), gam=(g, 12))
def rong():
    LA, LB, BG, SG, BO = V3(.10, .52, .66), V3(.05, .28, .48), V3(1, .90, .66), V3(1, .76, .28), V3(.84, .97, 1); d = dict(bong=.8, vien=1, lop=VAY, tso=.25); m = lambda P, N: tron(tron(LA, LB, np.clip(.4 + .6 * N[:, 2] + (fbm(P, 3, 2) - .5) * .6, 0, 1)), BG, ss(-.10, -.18, P[:, 2]) * ss(.2, -.2, N[:, 2]))
    L = [bau((0, .05, .06), (.46, .50, .42), mau=m, xuong="dau", k=.12, **d), ong([(0, -.30, .06), (0, -.72, -.01), (0, -1.10, .0)], [.35, .25, .23], mau=m, xuong="dau", k=.14, **d), bau((0, -1.16, .055), (.26, .17, .155), mau=m, xuong="dau", k=.06, **d), ong([(0, .30, -.02), (0, .62, -.04)], [.43, .42], mau=m, xuong="dau", k=.10, **d)] + soi([bau((.135, -1.20, .165), (.105, .115, .085), mau=m, xuong="dau", k=.05, **d), bau((.30, -.30, .30), (.17, .22, .105), mau=tuple(LB), xuong="dau", k=.08, **d), bau((.37, -.06, -.05), (.19, .26, .20), mau=m, xuong="dau", k=.10, **d), bau((.150, -1.30, .185), (.034, .040, .030), k=.02, tru=True)])
    L += [ong([(0, -.12, -.24), (0, -.62, -.27), (0, -1.02, -.23)], [.24, .175, .150], mau=lambda P, N: tron(m(P, N), BG, .85), xuong="ham", k=.02, **d), bau((0, -1.08, -.21), (.17, .12, .09), mau=tuple(BG), xuong="ham", k=.05, **d)]
    M = net(luoi(L, .030, 9000), L, .014, .09, 1, 12000); ph = mat_than((.285, -.485, .205), .105, .080, .62, (1, .90, .45), (1, .68, .14), .070, R=.034, mi=(.03, .10, .20), kieu=1)
    ph.append(rieng([ongcong([(0, -.30, -.12), (0, -.70, -.125), (0, -1.10, -.10)], [.10, .11, .03], dep=((0, 0, 1), 2.2), mau=(.92, .30, .36), k=.004, bong=1)], .020, 400, "ham", 7))
    for s in (1, -1):
        for y, l, r in ((-1.18, .20, .034), (-1.02, .10, .025), (-.88, .11, .025), (-.74, .10, .025), (-.60, .09, .024)): x = s * (.165 + (y + 1.18) * .10); ph.append(rieng([ongcong([(x, y, -.10), (x * 1.04, y - .02, -.10 - l * .6), (x, y + .01, -.10 - l)], [r, r * .8, .003], mau=(1, .98, .88), k=.002, bong=1)], .012, 90, "dau", MEN)); ph.append(rieng([ongcong([(x * .88, y + .07, -.20), (x * .90, y + .06, -.20 + l * .5), (x * .88, y + .07, -.20 + l * .75)], [r * .8, r * .6, .003], mau=(1, .98, .88), k=.002, bong=1)], .011, 80, "ham", MEN))
        vs = lambda P, N: tron(SG, V3(1, .96, .74), ss(.4, 1.4, P[:, 1])); ph.append(rieng([ongcong([(s * .20, .02, .42), (s * .34, .30, .72), (s * .40, .74, .88), (s * .30, 1.16, 1.12)], [.085, .078, .054, .008], mau=vs, k=.02, bong=1, n=8), ongcong([(s * .37, .52, .80), (s * .56, .66, .96), (s * .62, .84, 1.10)], [.050, .036, .005], mau=vs, k=.03, bong=1), ongcong([(s * .32, .26, .68), (s * .44, .16, .86), (s * .44, .10, 1.00)], [.046, .032, .005], mau=vs, k=.03, bong=1)], .021, 1300, "dau", MEN))
        ph.append(rieng([ongcong([(s * .20, -1.24, .06), (s * .46, -1.46, .14), (s * .74, -1.22, -.02), (s * 1.02, -.80, .10), (s * 1.26, -.34, -.06)], [.036, .032, .026, .018, .004], mau=vs, k=.004, bong=.8, n=10)], .017, 700, "rau", 7)); ph.append(rieng([tum((s * .36, .06, .18), (s * .78, .34, .34), .10, dep=((.3, -.4, .85), 1.7), mau=tuple(LA), k=.02, **d)], .022, 300, "dau"))
        ph.append(rieng([ongcong([(s * .16, -.60, .30), (s * .34, -.52, .39), (s * .52, -.34, .42)], [.035, .062, .008], mau=tuple(BO), k=.004)], .016, 240, "dau", LONG_))
    B = []
    for i in range(13):
        t = -2.35 + 4.7 * i / 12
        for j, (l, z) in enumerate(((1.25, 0.), (.85, .10))): x, h = sin(t) * .42, .10 + cos(t) * .40; B.append(((x, .22 - .12 * j, h), (x * (1.55 + .1 * j), .55 - .15 * j, h * 1.55 + .10), (x * 1.70 + .08 * sin(i * 2.1), .22 + l, h * 1.35 + .06 * cos(i * 1.7) + z)))
    q = rieng(bom_(B, None, (.22, .72, .86), tuple(BO), .115, k=.03), .034, 4200, "bom", LONG_); q["e"] = np.outer(ss(.6, 1.6, q["v"][:, 1]), V3(.10, .32, .40)).astype(F); ph.append(q); ph.append(rieng([ongcong([(x * .12, -1.06, -.27), (x * .16, -1.10, -.44), (x * .20, -.98, -.62)], [.055, .045, .004], mau=tuple(BO), k=.02, lop=LONG_) for x in (-1, 0, 1)], .020, 420, "ham", LONG_))
    return khuat(gop([M] + ph), .5, .7)
XR = [("dau", None, (0, 0, 0)), ("ham", "dau", (0, -.02, -.14)), ("mang", "dau", (0, .28, -.10)), ("luoi", "ham", (0, -.55, -.12))]
def ran_clip():
    @lap
    def f(u): return {"dau": (.03 * S(u), 0, .05 * S(u)), "ham": (.08, 0, 0), "luoi": (.25 * S(u * 3), 0, .2 * S(u * 2), 0, .22 - .22 * max(0, S(u)), 0)}
    @lap
    def g(u): return {"dau": (-.30 + .02 * S(u * 3), 0, 0), "ham": (.92 + .04 * S(u * 3), 0, 0), "luoi": (.2 * S(u * 2), 0, .1 * S(u))}
    return dict(bay=(f, 12), gam=(g, 12))
def ran(c1=(.45, .72, .12), c2=(.18, .42, .08), bg=(1, .92, .58), mang=(.62, .30, .78), sang=(1, .74, .10)):
    a, b, ng, tg = (np.array(c, F) for c in (c1, c2, bg, mang)); d = dict(bong=.85, vien=1, lop=VAY, tso=.35); m = lambda P, N: tron(tron(tron(a, b, np.clip(.35 + .7 * N[:, 2] + (fbm(P, 3, 2) - .5), 0, 1)), ng, ss(-.02, -.14, P[:, 2])), b * .5, ss(.035, .0, np.abs(np.abs(P[:, 0]) - .13 - .15 * ss(-.5, .1, P[:, 1]))) * ss(.0, .5, N[:, 2]) * .8)
    L = [bau((0, .0, .02), (.40, .44, .26), mau=m, xuong="dau", k=.10, **d), ong([(0, -.26, .02), (0, -.62, -.02)], [.27, .20], mau=m, xuong="dau", k=.12, dep=((0, 0, 1), 1.25), **d), bau((0, -.70, -.02), (.21, .13, .12), mau=m, xuong="dau", k=.05, **d), ong([(0, .24, -.04), (0, .70, -.12), (0, 1.0, -.10)], [.33, .36, .40], dep=((0, 0, 1), 1.12), mau=m, xuong="dau", k=.12, **d)] + soi([bau((.20, -.26, .19), (.13, .17, .07), mau=tuple(b), xuong="dau", k=.06, **d), bau((.082, -.80, .035), (.020, .024, .018), k=.012, tru=True)])
    L += [ong([(0, -.04, -.17), (0, -.36, -.18), (0, -.66, -.155)], [.21, .165, .125], dep=((0, 0, 1), 1.9), mau=tuple(ng), xuong="ham", k=.016, **d)]
    M = net(luoi(L, .024, 6500), L, .012, .09, 1, 9000); ph = mat_than((.225, -.345, .120), .078, .066, .72, (1, .86, .25), sang, .052, R=.022, mi=(.06, .12, .04), kieu=1)
    for s in (1, -1):
        ph.append(rieng([ongcong([(s * .10, -.68, -.09), (s * .11, -.71, -.22), (s * .105, -.62, -.36)], [.030, .022, .002], mau=(1, .99, .90), k=.002, bong=1)], .010, 160, "dau", MEN))
        def f(u, w, s=s): t = pi * w; r = .30 + .52 * np.abs(np.sin(t)) ** .8 * u; return np.stack([s * r, .16 + 1.05 * w - .10 * u, -.10 + .18 * u * np.sin(t) - .10 * w], 1)
        q = mat_cong(f, 12, 18, lambda P, N, u, w: tron(tron(b, a, u), tg, np.maximum(ss(.10, .06, np.hypot((u - .60) * .52, (w - .5) * 1.05)), ss(.90, .95, u))), (0, 0, 0), .8, 1, day=.05); ph.append(gan_xuong(dt(q, VAY, .35), "mang"))
    ph.append(rieng([ong([(0, -.40, -.13), (0, -.92, -.12)], .022, mau=(.92, .16, .24), k=.01, bong=1), ong([(0, -.92, -.12), (.07, -1.08, -.10)], [.018, .003], mau=(.92, .16, .24), k=.01), ong([(0, -.92, -.12), (-.07, -1.08, -.10)], [.018, .003], mau=(.92, .16, .24), k=.01)], .011, 260, "luoi", 7)); return khuat(gop([M] + ph), .4, .7)

# ================================================================ phượng hoàng lửa
XP = [("than", None, (0, 0, 0)), ("co", "than", (0, -.50, .14)), ("dau", "co", (0, -.98, .50)), ("mo", "dau", (0, -1.12, .50)), ("d1", "than", (0, .60, .02)), ("d2", "d1", (0, 1.40, .0)), ("d3", "d2", (0, 2.30, -.04)), ("d4", "d3", (0, 3.20, -.06))]
for s_, x_ in (("+", 1), ("-", -1)): XP += [("c1" + s_, "than", (.24 * x_, -.24, .16)), ("c2" + s_, "c1" + s_, (1.00 * x_, -.40, .20)), ("c3" + s_, "c2" + s_, (1.90 * x_, -.30, .20))]
def phuong_clip():
    def tu(v1, v2, v3, u, them): P = {"than": (0, 0, 0, 0, 0, -.16 * v1), "co": (.10 * v1, 0, 0), "dau": (-.10 * v1, 0, 0), "mo": (.10, 0, 0), **{"d%d" % i: (.10 * S(u - .12 * i), 0, .06 * S(u * 1 - .15 * i)) for i in (1, 2, 3, 4)}, **them}; return {**P, **{"c%d%s" % (i, d): (0, -(1 if d == "+" else -1) * v, 0) for i, v in ((1, v1), (2, v2), (3, v3)) for d in "+-"}}
    @lap
    def vo(u): return tu(.62 * S(u) + .10, .55 * S(u - .13) + .05, .50 * S(u - .22), u, {})
    @lap
    def xoe(u): return tu(.42 + .04 * S(u), .16 + .05 * S(u - .1), .20 + .05 * S(u - .2), u, {"co": (-.35, 0, 0), "dau": (-.15, 0, 0), "mo": (.55, 0, 0), "than": (-.55, 0, 0)})
    @lap
    def lao(u):
        P = tu(-.10 + .03 * S(u * 2), .06, -.15, u, {"mo": (.35, 0, 0)})
        for d in "+-": k = 1 if d == "+" else -1; P["c1" + d] = (0, k * .06, k * .55); P["c2" + d] = (0, 0, k * .35); P["c3" + d] = (0, 0, k * .35)
        return P
    return dict(vo=(vo, 16), xoe=(xoe, 12), lao=(lao, 12))
for t_ in ("canh.py", "chung.py"): exec(open(os.path.join(H_, t_), encoding="utf8").read())
def phuong():
    DO, CA, VA, TR = V3(.86, .12, .05), V3(1, .42, .06), V3(1, .78, .24), V3(1, .96, .72); d = dict(bong=.5, vien=1, lop=LONG_); m = lambda P, N: tron(tron(CA, DO, np.clip(.5 + .6 * N[:, 2] + (fbm(P, 6, 1) - .5) * .8, 0, 1)), VA, ss(.0, -.7, N[:, 2]))
    L = [bau((0, .06, .0), (.30, .58, .28), mau=m, xuong="than", k=.10, **d), bau((0, -.30, .04), (.27, .32, .27), mau=m, xuong="than", k=.10, **d), ong(cong([(0, -.46, .14), (0, -.72, .30), (0, -.94, .48)], 4), np.linspace(.19, .115, 9), mau=m, xuong="co", k=.08, **d), bau((0, -1.02, .54), (.135, .165, .130), mau=m, xuong="dau", k=.05, **d), ong([(0, .5, 0), (0, .86, .0)], [.20, .09], mau=m, xuong="d1", k=.08, **d)]
    for s in (1, -1): c = "+" if s > 0 else "-"; L += [ong([(s * .16, -.24, .14), (s * 1.00, -.40, .20)], [.13, .085], mau=m, xuong="c1" + c, k=.06, **d), ong([(s * 1.00, -.40, .20), (s * 1.90, -.30, .20)], [.085, .055], mau=m, xuong="c2" + c, k=.03, **d), ong([(s * 1.90, -.30, .20), (s * 2.40, -.10, .20)], [.055, .02], mau=m, xuong="c3" + c, k=.02, **d)]
    M = luoi(L, .030, 5200); ph = []; q = M["e"]; M["e"] = q + V3(.16, .05, .01)
    ph.append(rieng([ongcong([(0, -1.13, .555), (0, -1.28, .545), (0, -1.37, .455)], [.058, .040, .003], mau=(1, .80, .28), k=.004, bong=1)], .012, 260, "dau", MEN)); ph.append(rieng([ongcong([(0, -1.12, .500), (0, -1.25, .480)], [.034, .004], mau=(1, .66, .20), k=.004, bong=1)], .010, 120, "mo", MEN)); ph += mat_than((.095, -1.105, .580), .030, .026, .80, (1, .97, .70), (1, .80, .30), .020, R=.010, mi=(.35, .05, .03))
    def nhom(Q, x, e=(.34, .11, .02), nu=6, nw=3): o = long_ga(Q, nu, nw, LONG_, e, 0.); o.pop("x", None); ph.append(gan_xuong(o, x))
    nhom([((.02 * j, -1.02, .66), (.10 * j, .55 + .12 * abs(j), .62 - .12 * abs(j)), .52 - .06 * abs(j), .045, DO, TR, .25) for j in (-2, -1, 0, 1, 2)], "dau", (.55, .28, .05))
    for s in (1, -1):
        c = "+" if s > 0 else "-"
        for x, a0, n, xa, y, la, lb, ga in (("c1", .26, 7, 1.02, -.36, 1.05, 1.35, .10), ("c2", 1.04, 8, 1.92, -.34, 1.40, 1.70, .30), ("c3", 1.92, 7, 2.40, -.22, 1.75, 1.55, .95)):
            C1, C2, C3 = [], [], []
            for i in range(n): t = i / (n - 1); X = a0 + (xa - a0) * t; g = ga + (.55 if x == "c3" else .18) * t; l = la + (lb - la) * t; h = (s * sin(g), cos(g), -.03); C1.append(((s * X, y + .04, .17), h, l, .13, DO, VA, -.06)); C2.append(((s * X, y + .0, .215), h, l * .60, .115, DO * .9, CA, -.03)); C3.append(((s * X, y - .04, .245), h, l * .32, .10, CA, VA, .02))
            nhom(C1, x + c, (.42, .16, .02), 7); nhom(C2, x + c, (.26, .06, .01), 5); nhom(C3, x + c, (.36, .16, .03), 4)
    for j in (-1.6, -.8, 0, .8, 1.6):      # đuôi dài lượn, mỗi dải một tấm uốn theo bốn đốt
        def f(u, w, j=j): a = (w - .5) * 2; r = .10 * (1 + .9 * ss(.72, .92, u) - 1.6 * ss(.93, 1.0, u)) * ss(-.05, .12, u); y = .62 + (3.6 - .35 * abs(j)) * u; return np.stack([j * (.08 + .36 * u) + a * r, y, .02 - .10 * u * abs(j) * .5 + .03 * np.abs(a)], 1)
        def mau(P, N, u, w): a = np.abs(w - .5) * 2; mt = kc(np.stack([(w - .5) * .5, (u - .86) * 3.2, u * 0], 1), (0, 0, 0)); q = tron(tron(DO, CA, ss(.1, .7, u)), VA, ss(.55, .95, a)); q = tron(q, VA, ss(.26, .20, mt)); q = tron(q, V3(.10, .55, .60), ss(.17, .13, mt)); return tron(q, TR, ss(.08, .05, mt))
        q = mat_cong(f, 26, 6, mau, lambda P, N, u, w: np.outer(.35 + .45 * u, V3(1, .36, .05)), .5, 1, day=0); q = dt(q, LONG_); y = q["v"][:, 1]; b = [0, 1.40, 2.30, 3.20]; k = [ss(p - .3, p + .3, y) if p else np.ones(len(y), F) for p in b] + [np.zeros(len(y), F)]; q["x"] = {"d%d" % (i + 1): np.maximum(k[i] - k[i + 1], 0) for i in range(4)}; ph.append(q)
    return khuat(gop([M] + ph), .35, .5)

# ================================================================ đạo cụ cứng
def gay():
    """gậy như ý dài 10, tâm ở gốc, dọc trục z; hai đầu bịt vàng chạm rồng"""
    SO = lambda P, N: tron(V3(.62, .06, .04), V3(.90, .16, .08), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 2 + P[:, 2] * 3.2) + (fbm(P, 3, 1) - .5), 0, 1)); VG = (1, .78, .28); L = [ong([(0, 0, -3.9), (0, 0, 3.9)], .34, mau=SO, k=.01, bong=.95, vien=.8, lop=MEN)]; M = [luoi(L, .085, 1500)]; V = []
    for s in (1, -1):
        V += [ong([(0, 0, s * 3.75), (0, 0, s * 4.85)], .43, mau=VG, k=.03, bong=1, lop=KIM), bau((0, 0, s * 4.86), (.47, .47, .20), mau=VG, k=.06, bong=1, lop=KIM)] + [vanh((0, 0, s * z), .44, .065, mau=VG, k=.03, bong=1, lop=KIM) for z in (3.75, 4.0, 4.62)] + [bau((cos(t) * .44, sin(t) * .44, s * 4.31), (.10, .10, .15), mau=VG, k=.03, bong=1, lop=KIM) for t in np.arange(8) * tau / 8]
    M.append(luoi(V, .045, 7000)); H = [ongcong([(cos(t) * .36, sin(t) * .36, -3.6 + 7.2 * i / 40) for i in range(41) for t in [i * .62 + e]], .038, mau=VG, sang=(.45, .26, .04), k=.004, bong=1, n=2) for e in (0, pi)]; M.append(dt(luoi(H, .042, 3600), KIM)); return khuat(gop(M), .4, .5)
def vongkim():
    """vòng kim cô bán kính 1, nằm ngang"""
    VG = (1, .78, .26); n = 24; V = [vanh((0, 0, 0), 1., .050, mau=VG, bong=1, k=.02, lop=KIM), vanh((0, 0, .062), .985, .020, mau=VG, bong=1, k=.012, lop=KIM), vanh((0, 0, -.062), .985, .020, mau=VG, bong=1, k=.012, lop=KIM)]; K = [bau((cos(t) * 1.045, sin(t) * 1.045, 0), (.028,) * 3, mau=(1, .30, .14), sang=(.9, .16, .03), bong=1, k=.004, lop=MEN) for t in np.arange(n) * tau / n]
    for s in (1, -1): V += [ongcong([(s * .02, -1.02, .0), (s * .10, -1.08, .10), (s * .16, -1.06, .24), (s * .06, -1.06, .30)], [.045, .042, .036, .012], mau=VG, bong=1, k=.02, lop=KIM)]
    return khuat(gop([luoi(V, .021, 6500), luoi(K, .014, 1600)]), .2, .5)
def tangda(i):
    r = np.random.RandomState(i * 7 + 3); m = lambda P, N: tron(V3(.30, .25, .24), V3(.56, .48, .42), np.clip(.5 + .5 * N[:, 2] + (fbm(P, 3, i) - .5), 0, 1)); L = [bau((0, 0, 0), (.62, .50, .46), mau=m, k=.02, bong=.3, vien=.6, lop=DA_, tso=.1)]
    for _ in range(11): n = r.normal(size=3); n /= np.linalg.norm(n); c = n * (.86 + .12 * r.rand()); L.append(hop(tuple(c), (.60, .60, .50), .01, R=(float(np.arccos(n[2])) * 1., 0, float(np.arctan2(n[0], -n[1]))), k=.02, tru=True))
    return luoi(L, .045, 420)

def T4(ten, f, **o): return lambda t: t.them(ten, f(), X4, CLIP4(**o))
HO5 = [dict(), dict(ma=(.86, .92, 1.), ma2=(.62, .72, .88), vn=(.10, .13, .26), bung=(1, 1, 1), mat=(.5, .9, 1), sang=(.15, .62, 1)), dict(ma=(.16, .46, .82), ma2=(.07, .24, .58), vn=(.03, .05, .16), mat=(.7, 1, 1), sang=(.2, .85, 1)), dict(ma=(.86, .13, .07), ma2=(.56, .05, .05), vn=(.16, .02, .04), mat=(1, .9, .4), sang=(1, .60, .08)), dict(ma=(.20, .17, .26), ma2=(.10, .08, .15), vn=(.98, .66, .16), bung=(.55, .48, .56), mat=(1, .7, .2), sang=(1, .45, .05))]
BAI_ = {"suu": [T4("trau", trau, co=.85)], "dan": [T4("ho%d" % i, lambda o=o, i=i: ho(**o, **({} if i in (0,) else dict(gon=(5200, .024, .16, 1, 6500))))) for i, o in enumerate(HO5)], "tuat": [T4("cho", cho, cao=1.15)], "hoi": [T4("heo", lambda: heo(False), co=.8, nang=1.2), T4("heothan", lambda: heo(True), co=.8)], "ty": [T4("chuot", chuot)], "ngo": [T4("ngua", ngua, co=1.05)], "mui": [T4("de", de)], "mao": [T4("meothan", lambda: ho((.15, .18, .30), (.07, .08, .16), (.02, .03, .07), (.26, .32, .46), (.35, 1, .82), (.12, .85, .60)))],
        "thin": [lambda t: t.them("rong", rong(), XD, rong_clip())], "ti": [lambda t: t.them("ran", ran(), XR, ran_clip()), lambda t: t.them("rantim", ran((.50, .22, .72), (.26, .09, .46), (1, .84, .90), (.72, .95, .25), (.70, 1, .25)), XR, ran_clip())], "dau": [lambda t: t.them("phuong", phuong(), XP, phuong_clip())], "than": [lambda t: t.them("gay", gay()), lambda t: t.them("vong", vongkim())], "chung": [(lambda t, i=i: t.them("da%d" % i, tangda(i))) for i in range(3)]}
if __name__ == "__main__":
    A_ = [a for a in (sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])] or list(BAI_)
    for a in A_:
        t = Tep(a); print(a, flush=True)
        for f in BAI_[a]: f(t)
        t.ghi()
