"""Thần tướng: thân người đầu thú, mỗi con giáp một bộ giáp. Khung người, xương và động tác dùng chung; đầu, màu lông và giáp là của riêng từng con.
   python thantuong.py dan suu ...    ra data/tuyet_tuong_dan.js      (cần gói bpy; XEM=1 thì chỉ dựng ảnh xem thử vào _tam/)
Giáp tách thành từng món (nguc, vai, tay, hong, chan, mu, choang) cùng một bộ xương, nên lúc biến hình mỗi món bay vào khớp riêng.
Người cao chừng 2,2, quay mặt về -y, chân chạm z = 0. Xoay rx âm: tay chân đưa ra trước; ry âm: tay chân bên + dạng ra ngoài."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tuyet import *

# ================================================================ xương
XN = [("than", None, (0, .02, .98)), ("bung", "than", (0, .02, 1.12)), ("nguc", "bung", (0, .02, 1.30)), ("dau", "nguc", (0, 0, 1.68)), ("ham", "dau", (0, -.12, 1.80)),
      ("choang1", "nguc", (0, .20, 1.52)), ("choang2", "choang1", (0, .33, 1.08)), ("choang3", "choang2", (0, .40, .62)), ("duoi1", "than", (0, .16, .98)), ("duoi2", "duoi1", (.05, .44, .74)), ("duoi3", "duoi2", (.16, .72, .70)), ("kho", "than", (0, -.18, .98))]
for s_, x_ in (("+", 1), ("-", -1)): XN += [("vai" + s_, "nguc", (.32 * x_, .02, 1.50)), ("khuyu" + s_, "vai" + s_, (.46 * x_, .05, 1.17)), ("tay" + s_, "khuyu" + s_, (.53 * x_, -.02, .87)), ("dui" + s_, "than", (.15 * x_, .02, .94)), ("goi" + s_, "dui" + s_, (.19 * x_, -.03, .52)), ("chan" + s_, "goi" + s_, (.20 * x_, .04, .11)), ("ta" + s_, "than", (.20 * x_, 0, 1.00))]
def x_than(P):
    z = P[:, 2]; a, b = ss(1.02, 1.12, z), ss(1.20, 1.34, z); return {"than": 1 - a, "bung": a * (1 - b), "nguc": a * b}
c_ = lambda s: "+" if s > 0 else "-"

# ================================================================ khung người
def nguoi(long_, bung_, quan, mong=(.96, .93, .82), co=1., dai_vuot=1.):
    """thân, tay, chân có lông: long_, bung_ là hàm màu (P, N); quan: màu quần; co: độ vạm vỡ"""
    d = dict(bong=.42, vien=1, lop=LONG_); k = co
    L = [bau((0, .02, 1.36), (.275 * k, .190 * k, .235), mau=bung_, xuong=x_than, k=.08, **d), bau((0, .02, 1.13), (.185 * k, .145 * k, .19), mau=bung_, xuong=x_than, k=.09, **d), bau((0, .02, .97), (.205, .165, .13), mau=quan, xuong="than", k=.06, bong=.4, vien=.6, lop=VAI_), ong([(0, .04, 1.50), (0, .0, 1.72)], [.155 * k, .140], mau=long_, xuong=lambda P: {"nguc": 1 - ss(1.56, 1.68, P[:, 2]), "dau": ss(1.56, 1.68, P[:, 2])}, k=.09, **d)]
    L += soi([bau((.115, -.135, 1.405), (.125 * k, .075, .095), R=(.1, 0, .12), mau=bung_, xuong="nguc", k=.035, **d), bau((.17, .03, 1.545), (.17, .105, .075), R=(0, .42, 0), mau=long_, xuong="nguc", k=.07, **d), bau((.19, .10, 1.34), (.10, .09, .17), mau=long_, xuong="nguc", k=.07, **d)] + [bau((.050, -.128, z), (.052, .036, .042), mau=bung_, xuong=x_than, k=.018, **d) for z in (1.27, 1.18, 1.09)])
    for s in (1, -1):
        c = c_(s); L += [bau((s * .345, .02, 1.485), (.120 * k, .120 * k, .125 * k), mau=long_, xuong="vai" + c, k=.06, **d), ong([(s * .35, .02, 1.45), (s * .41, .02, 1.30), (s * .46, .05, 1.17)], [.098 * k, .102 * k, .074], mau=long_, xuong="vai" + c, k=.05, **d), ong([(s * .46, .05, 1.17), (s * .495, .005, 1.03), (s * .53, -.02, .88)], [.080, .090 * k, .062], mau=long_, xuong="khuyu" + c, k=.045, **d)]
        L += [bau((s * .545, -.035, .80), (.066, .078, .086), mau=long_, xuong="tay" + c, k=.03, **d)] + [ong([(s * .548 - s * .004, -.035 + y, .765), (s * .565, -.045 + y * 1.35, .690), (s * .545, -.060 + y * 1.35, .635)], [.036, .034, .027], mau=long_, xuong="tay" + c, k=.012, **d) for y in (-.055, -.018, .019, .054)] + [ong([(s * .53, -.09, .83), (s * .515, -.150, .775), (s * .515, -.165, .720)], [.038, .034, .026], mau=long_, xuong="tay" + c, k=.018, **d)]
        L += [ong([(s * .125, .02, .93), (s * .165, -.01, .74), (s * .19, -.03, .54)], [.145 * k, .140 * k, .108], mau=quan, xuong="dui" + c, k=.05, bong=.4, vien=.6, lop=VAI_), bau((s * .19, -.04, .55), (.118, .118, .085), mau=quan, xuong=lambda P, c=c: {"dui" + c: ss(.46, .60, P[:, 2]), "goi" + c: 1 - ss(.46, .60, P[:, 2])}, k=.04, bong=.4, vien=.6, lop=VAI_)]
        L += [ong([(s * .19, -.03, .50), (s * .197, .030, .34), (s * .20, .035, .12)], [.090, .092 * k, .062], mau=long_, xuong="goi" + c, k=.035, **d), bau((s * .20, -.045, .062), (.092, .145, .062), mau=long_, xuong="chan" + c, k=.03, **d)] + [bau((s * .20 + i * .050, -.165 + abs(i) * .018, .045), (.036, .052, .042), mau=long_, xuong="chan" + c, k=.012, **d) for i in (-1.2, -.4, .4, 1.2)]
    V = []
    for s in (1, -1):
        c = c_(s); V += [(ongcong([(s * .545, -.062 + y * 1.35, .640), (s * .530, -.080 + y * 1.4, .600), (s * .505, -.105 + y * 1.4, .575 - .01 * dai_vuot)], [.018, .014, .002], mau=mong, k=.002, bong=1), "tay" + c) for y in (-.055, -.018, .019, .054)] + [(ongcong([(s * .20 + i * .050, -.205 + abs(i) * .018, .048), (s * .20 + i * .052, -.245 + abs(i) * .018, .040), (s * .20 + i * .052, -.268 + abs(i) * .018, .010)], [.018, .013, .002], mau=mong, k=.002, bong=1), "chan" + c) for i in (-1.2, -.4, .4, 1.2)]
    return L, [rieng([q], .0075, 70, x, MEN) for q, x in V]

NHE = .56      # bớt tam giác của giáp: cả bộ chừng 80 nghìn
def noi_(L, buoc, tam, net_=.005, toida=9000, lan=1, xuong=None):
    """một món giáp: lưới, nét màu sắc cạnh, xương lấy theo khối (muot thấp vì là vật cứng)"""
    m = net(luoi(L, buoc, int(tam * NHE)), L, net_, .08, lan, int(toida * NHE))
    if xuong: m["x"] = {xuong: np.ones(len(m["v"]), F)}
    return m
VG, VG2, SON, SON2, DEN = (1., .76, .28), (.72, .44, .12), (.66, .07, .05), (.40, .03, .04), (.13, .10, .12)
kim = lambda **o: dict(mau=o.pop("mau", VG), bong=1, vien=.8, lop=KIM, **{"k": .012, **o})
son = lambda **o: dict(mau=o.pop("mau", SON), bong=.95, vien=.8, lop=MEN, **{"k": .012, **o})
def tam_giap(p, r, R, xuong, m1=SON, m2=VG, day=.012, dinh=True):
    """một lá giáp nhỏ bo tròn, viền kim loại, đinh tán"""
    r = np.asarray(r, F); L = [hop(p, (r[0], day, r[1]), .011, R=R, mau=m2, bong=1, vien=.8, lop=KIM, k=.002), ]; q = np.asarray(p, F) + rot(*R) @ A(0, -day * .7, r[1] * .10); L.append(hop(tuple(q), (r[0] * .80, day, r[1] * .80), .010, R=R, mau=m1, bong=.95, vien=.8, lop=MEN, k=.002))
    if dinh: L.append(bau(tuple(np.asarray(p, F) + rot(*R) @ A(0, -day * 1.7, -r[1] * .58)), (.011, .009, .011), mau=m2, bong=1, lop=KIM, k=.002))
    for x in L: x.xuong = xuong
    return L
def mat_na(p, s, R, xuong, tai=True, sung=False):
    """mặt thú đúc vàng: khoá đai, vai giáp"""
    M = rot(*R); X = lambda *v: tuple(np.asarray(p, F) + M @ (A(*v) * s)); b = lambda v, r, RR=None, **o: bau(X(*v), tuple(np.asarray(r) * s), R=M @ rot(*RR) if RR else M, xuong=xuong, **kim(**{"k": .02 * s * 4, **o}))
    L = [b((0, 0, 0), (.30, .16, .27)), b((0, -.14, -.08), (.17, .12, .11)), b((0, -.235, -.02), (.055, .04, .04), k=.02 * s)]
    for q in (1, -1):
        L += [b((q * .13, -.10, .13), (.13, .07, .045), (0, q * -.35, 0), k=.03 * s), b((q * .085, -.20, -.10), (.085, .07, .06), k=.03 * s), b((q * .25, .0, -.10), (.10, .08, .15), k=.05 * s)]
        L += [bau(X(q * .125, -.135, .055), (.050 * s, .030 * s, .030 * s), R=M, mau=(1, .35, .10), sang=(.9, .28, .04), bong=1, lop=MEN, k=.004, xuong=xuong), ongcong([X(q * .10, -.20, -.15), X(q * .11, -.22, -.25), X(q * .10, -.20, -.34)], [.035 * s, .025 * s, .004 * s], xuong=xuong, mau=(1, .96, .86), bong=1, lop=MEN, k=.004)]
        if tai: L.append(ongcong([X(q * .20, .02, .20), X(q * .27, .04, .34), X(q * .22, .04, .44)], [.10 * s, .065 * s, .008 * s], xuong=xuong, **kim(k=.02 * s)))
        if sung: L.append(ongcong([X(q * .16, 0, .2), X(q * .42, .02, .34), X(q * .46, .02, .62)], [.075 * s, .055 * s, .006 * s], xuong=xuong, **kim(k=.02 * s)))
    return L
def cat_(z, duoi=True, tu=.5, x=None, y=None, R=None, **o):
    """hộp lớn để cắt bỏ phần dưới (hoặc trên) mặt phẳng z"""
    return hop((x or 0, y or 0, z - tu if duoi else z + tu), (1.2, 1.2, tu), .01, R=R, k=.006, tru=True, **o)

# ================================================================ Dần: đại tướng cọp, giáp son vàng, áo choàng vằn
def dan():
    CA, CA2, VN, NG = V3(1., .56, .13), V3(.84, .33, .07), V3(.07, .045, .06), V3(1, .93, .80); d = dict(bong=.45, vien=1, lop=LONG_); nn = loang_(tuple(CA2), tuple(CA), 5., 1, .5)
    def soc(P, u, rong=.10, s=0): w = np.sin(u + .8 * (nhieu(P, 3.4, s) - .5) * 4); return ss(rong - .10, rong + .10, w + .5 * (nhieu(P, 6., s + 4) - .5) - .30)
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = nn(P, N); tay = ss(.36, .42, ax) * ss(.60, .66, z); u = np.where(tay > .5, z * 40 + ax * 14, z * 40); q = tron(q, NG, ss(.72, .66, z) * tay * .9 * ss(.2, .6, -N[:, 1] * .5 + .5)); return tron(q, VN, soc(P, u, .12) * ss(.035, .09, ax) * ss(.63, .70, z + (z < .56) * 1.) * ss(.08, .13, z))
    def mb(P, N): x, y, z = P.T; ax = np.abs(x); bg = ss(-.15, -.55, N[:, 1]) * ss(.21, .15, ax - .25 * (z - 1.3)); q = tron(nn(P, N), NG, bg); return tron(q, VN, soc(P, z * 42 - ax * 9, .10, 3) * (1 - bg))
    QU = lambda P, N: tron(V3(.16, .05, .08), V3(.34, .07, .09), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 1], np.abs(P[:, 0]) - .17) * 9 + fbm(P, 5, 2) * 5), 0, 1))
    L, ph = nguoi(m, mb, QU, co=1.10)
    # ---- đầu cọp: trán rộng, gò mày dữ, mõm vuông, má xù
    H = A(0, -.055, 1.905)
    def md(P, N):
        x, y, z = (P - H).T; ax = np.abs(x); q = nn(P, N); mm = np.stack([ax, y, z], 1)
        q = tron(q, NG, np.maximum(ss(-.02, -.09, z) * ss(-.06, -.16, y), ss(.02, -.02, kc(mm, (.105, -.17, .110), (1.25, 1.4, .62)) - .058))); q = tron(q, NG, ss(.21, .27, ax) * ss(.02, -.09, z)); w = ss(.12, .17, z) * soc(P, ax * 60 + 1.2, .05, 1) * ss(.18, .13, ax)
        w = np.maximum(w, ss(.15, .19, ax) * soc(P, z * 46 + ax * 11, .02, 2) * ss(-.17, -.08, y)); w = np.maximum(w, ss(.017, .004, ax) * ss(.09, .13, z)); w = np.maximum(w, ss(.012, .004, np.abs(z - .155 - ax * .25)) * ss(.075, .06, ax)); w = np.maximum(w, ss(.012, .004, np.abs(z - .200 - ax * .25)) * ss(.090, .075, ax)); return tron(q, VN, np.clip(w, 0, 1))
    h = lambda x, y, z: tuple(H + A(x, y, z)); D_ = dict(mau=md, xuong="dau", **d)
    L += [bau(h(0, .02, .02), (.250, .235, .225), k=.06, **D_), bau(h(0, -.175, -.060), (.135, .150, .108), k=.055, **D_), bau(h(0, -.17, .055), (.066, .150, .070), k=.05, **D_), bau(h(0, .02, .20), (.15, .15, .06), k=.06, **D_)]
    L += soi([bau(h(.068, -.275, -.085), (.082, .076, .070), mau=(1, .95, .86), xuong="dau", k=.022, **d), bau(h(.165, -.09, -.07), (.110, .12, .11), k=.05, **D_), bau(h(.105, -.185, .115), (.100, .060, .034), R=(0, -.30, 0), k=.03, **D_)] + [tum(h(*p), h(*q), r, k=.03, **D_) for p, q, r in (((.18, .0, -.03), (.40, .07, .02), .070), ((.20, .0, -.08), (.39, .08, -.12), .075), ((.18, .01, -.14), (.32, .06, -.27), .075), ((.12, -.02, -.17), (.19, .0, -.36), .070), ((.21, .02, .05), (.36, .10, .12), .060), ((.05, -.06, -.17), (.075, -.10, -.36), .060))])
    L += [bau(h(0, -.150, -.190), (.118, .155, .050), mau=tuple(NG), xuong="ham", k=.010, **d), bau(h(0, -.235, -.212), (.080, .066, .054), mau=tuple(NG), xuong="ham", k=.03, **d)] + [tum(h(x, -.20, -.23), h(x * 1.5, -.20, -.36 + abs(x)), .046, mau=tuple(NG), xuong="ham", k=.025, **d) for x in (-.05, 0, .05)]
    # đuôi vằn
    D = [(0, .14, .98), (.02, .30, .82), (.05, .46, .72), (.10, .60, .68), (.17, .74, .72), (.22, .82, .86), (.22, .84, 1.00)]; C = cong(D, 4); t_ = np.linspace(0, 1, len(C)); dm = lambda P, N: tron(nn(P, N), VN, np.maximum(ss(.1, .3, np.sin(P[:, 1] * 30 + P[:, 2] * 12)), ss(.90, .94, P[:, 2]) * ss(.6, .7, P[:, 1])))
    for i, (a, b) in enumerate(((0, 9), (8, 17), (16, 25))): L.append(ong(C[a:b], np.interp(t_[a:b], [0, .5, 1], [.062, .054, .050]), mau=dm, xuong="duoi%d" % (i + 1), k=.03, **d))
    ph += mat_than(h(.112, -.205, .055), .052, .037, .42, (1, .86, .30), (.98, .62, .10), .032, R=.016, mi=tuple(VN), duoi=.8)
    ph.append(rieng([bau(h(0, -.352, -.035), (.052, .030, .031), mau=(.86, .34, .32), bong=1, k=.01), bau(h(0, -.346, -.065), (.018, .022, .026), mau=(.78, .26, .26), k=.01, bong=1)], .007, 300, "dau", THIT)); ph.append(rieng([bau(h(0, -.165, -.158), (.074, .125, .018), mau=(.90, .30, .34), k=.004, bong=1)], .010, 260, "ham", THIT))
    for s in (1, -1):
        for p, r in ((((.078, -.292, -.115), (.083, -.306, -.165), (.079, -.296, -.208)), .021), (((.026, -.325, -.125), (.027, -.330, -.142), (.026, -.328, -.152)), .010)): ph.append(rieng([ongcong([h(s * a, b, c) for a, b, c in p], [r, r * .8, .002], mau=(1, .98, .90), k=.002, bong=1)], .0065, 150, "dau", MEN))
        ph.append(rieng([ongcong([h(s * .050, -.268, -.180), h(s * .054, -.285, -.135), h(s * .050, -.275, -.100)], [.016, .013, .002], mau=(1, .98, .90), k=.002, bong=1)], .0065, 110, "ham", MEN))
        ph.append(rieng([bau(h(s * .185, .045, .235), (.088, .042, .092), R=(0, s * .38, 0), mau=lambda P, N: tron(tuple(CA), VN, np.maximum(ss(.27, .31, P[:, 2] - H[2]), ss(.2, .6, N[:, 1]))), k=.01, **d), bau(h(s * .180, .004, .232), (.056, .030, .062), R=(0, s * .38, 0), k=.012, tru=True)], .0085, 620, "dau"))
        for i in range(3): ph.append(rieng([ongcong([h(s * .11, -.30, -.08 - .018 * i), h(s * .24, -.33, -.055 - .035 * i), h(s * .36, -.27, -.04 - .06 * i)], [.0055, .0045, .001], mau=(1, 1, .95), k=.001, bong=.8)], .0045, 60, "dau", 0))
    G = {"nguoi": khuat(gop([net(luoi(L, .0165, 9500), L, .009, .10, 2, 10500)] + ph), .42, .72)}

    # ---- giáp ngực: tấm son, gờ vàng, hộ tâm kính hình mặt trời
    R3 = lambda P, N: tron(SON, SON2, np.clip(fbm(P, 6, 3) * 1.2 - .2, 0, 1)); X = "nguc"
    L = [bau((0, .015, 1.375), (.318, .238, .250), xuong=X, **son(mau=R3)), bau((0, -.02, 1.18), (.232, .190, .16), xuong=x_than, **son(mau=R3, k=.03)), cat_(1.085), ong([(0, .02, 1.60), (0, 0, 1.80)], [.185, .20], tru=True, k=.02)] + [ong([(s * .30, .02, 1.50), (s * .60, .02, 1.42)], .135, tru=True, k=.02) for s in (1, -1)]
    G1 = [noi_(L, .013, 3800, toida=5200)]
    L = soi([bau((.125, -.165, 1.425), (.140, .085, .110), R=(.12, 0, .30), xuong=X, **son(mau=R3, k=.01)), ongcong([(.012, -.262, 1.500), (.13, -.262, 1.535), (.245, -.16, 1.50), (.27, -.11, 1.40), (.20, -.21, 1.315), (.10, -.262, 1.300), (.012, -.262, 1.330)], .0165, xuong=X, **kim()), ongcong([(.20, -.10, 1.575), (.255, -.02, 1.56), (.235, .10, 1.58), (.12, .17, 1.60)], .020, xuong=X, **kim())])
    L += [ong([(0, -.262, 1.52), (0, -.272, 1.30)], .022, xuong=X, **kim()), vanh((0, .015, 1.605), .195, .028, R=(.22, 0, 0), xuong=X, **kim()), vanh((0, .015, 1.640), .190, .014, R=(.22, 0, 0), xuong=X, **kim(mau=VG2))]
    for i, z in enumerate((1.245, 1.180, 1.115)):      # ba nẹp bụng xếp lớp
        for x in (-.135, -.045, .045, .135): a = x * 2.4; L += tam_giap((x * 1.04, -.02 - .20 * math.cos(a) + .012 * i, z), (.048, .042), (-.08, 0, a), None)
        for q in L[-12:]: q.xuong = x_than
    L += [vanh((0, -.285, 1.405), .078, .0145, R=(pi / 2 + .05, 0, 0), xuong=X, **kim()), bau((0, -.280, 1.405), (.068, .026, .068), mau=(1, .42, .10), sang=(.75, .22, .03), xuong=X, bong=1, lop=MEN, k=.006)] + [tum((sin(a) * .088, -.278, 1.405 + cos(a) * .088), (sin(a) * .135, -.268, 1.405 + cos(a) * .135), .017, xuong=X, **kim(k=.006)) for a in np.arange(12) * tau / 12]
    G1.append(noi_(L, .0082, 7500, .0045, 9500))
    B = [bau((0, .20, 1.40), (.20, .07, .16), xuong=X, **kim(k=.03)), bau((0, .235, 1.40), (.15, .06, .12), xuong=X, **son())]; G1.append(noi_(B, .014, 700, lan=0)); G["nguc"] = khuat(gop(G1), .3, .6)

    # ---- vai: ba lớp ngói, đầu cọp vàng há miệng, ngạnh vểnh
    M = []
    for s in (1, -1):
        X = "vai" + c_(s); L = []
        for i, (dx, dz, r) in enumerate(((.0, .02, .180), (.050, -.075, .178), (.088, -.165, .168))):
            p = (s * (.355 + dx), .02, 1.515 + dz); q = [bau(p, (r, r * 1.06, r * .92), xuong=X, **son(mau=R3, k=.004)), ]
            L += q + [vanh((p[0] + s * .022, p[1], p[2] - .050), r * .975, .0175, R=(0, s * .42, 0), xuong=X, **kim(k=.004))]
        n = rot(0, s * .42, 0) @ A(0, 0, 1); c = A(s * (.355 + .088), .02, 1.350) - n * .055; L.append(hop(tuple(c - n * .30), (.40, .40, .30), .01, R=(0, s * .42, 0), k=.006, tru=True))
        L += [ongcong([(s * .40, y, 1.63), (s * .52, y * 1.3, 1.70), (s * .60, y * 1.5, 1.84 - abs(y) * .8)], [.042, .032, .003], xuong=X, **kim(k=.02)) for y in (-.06, .02, .10)]
        M.append(noi_(L, .0115, 4200, toida=5600)); M.append(noi_(mat_na((s * .455, -.115, 1.575), .30, (-.15, 0, s * .75), X), .0072, 2400, toida=3000))
    G["vai"] = khuat(gop(M), .25, .55)

    # ---- hộ thủ: ống giáp loe, gân vàng, ba vuốt cọp dài
    M = []
    for s in (1, -1):
        X = "khuyu" + c_(s); a, b = A(s * .468, .045, 1.150), A(s * .528, -.018, .885); u = b - a; P_ = lambda t: a + u * t; ax = u / np.linalg.norm(u); n = np.cross(ax, A(s, 0, 0)); n /= np.linalg.norm(n); ng = np.cross(n, ax); ng *= np.sign(ng[0]) * s
        Rv = np.stack([ng / np.linalg.norm(ng), np.cross(ax, ng / np.linalg.norm(ng)), ax], 1).astype(F)
        L = [ong([P_(.05), P_(.5), P_(1.0)], [.120, .112, .084], xuong=X, **son(mau=R3)), vanh(P_(.04), .116, .020, R=Rv, xuong=X, **kim()), vanh(P_(.98), .084, .019, R=Rv, xuong=X, **kim()), vanh(P_(.52), .110, .012, R=Rv, xuong=X, **kim())]
        L += [ongcong([P_(.95) + ng * .085, P_(.5) + ng * .125, P_(.05) + ng * .135, P_(-.28) + ng * .205], [.018, .030, .034, .003], xuong=X, **kim(k=.012)), bau(P_(.30) + ng * .118, (.030, .036, .042), mau=(1, .35, .10), sang=(.8, .22, .03), xuong=X, bong=1, lop=MEN, k=.004)]
        M.append(noi_(L, .0098, 2700, toida=3600)); X = "tay" + c_(s); L = [bau((s * .585, -.035, .800), (.046, .092, .078), R=(0, s * -.12, 0), xuong=X, **son(mau=R3)), ongcong([(s * .60, -.125, .755), (s * .628, -.035, .748), (s * .60, .055, .755)], .0165, xuong=X, **kim())]
        for y in (-.085, -.035, .015): L.append(ongcong([(s * .610, y, .765), (s * .650, y * 1.15 - .01, .655), (s * .640, y * 1.25 - .035, .545), (s * .585, y * 1.3 - .070, .445)], [.024, .022, .015, .0015], dep=((1, 0, 0), 1.5), xuong=X, **kim(mau=(1, .90, .62), k=.006)))
        M.append(noi_(L, .0078, 2300, toida=3000))
    G["tay"] = khuat(gop(M), .2, .5)

    # ---- đai, mặt thú, tà giáp hai bên hông, khố trước
    L = [ong([(0, .02, 1.055), (0, .02, .985)], [.224, .232], dep=((0, 1, 0), 1.18), xuong="than", mau=(.20, .07, .06), bong=.6, lop=VAI_, k=.01)] + [ongcong([(cos(t) * .232, .02 + sin(t) * .198, z) for t in np.arange(17) * tau / 16], .0145, n=2, xuong="than", **kim()) for z in (1.066, .974)] + [bau((cos(t) * .236, .02 + sin(t) * .201, 1.020), (.022, .022, .022), xuong="than", **kim(k=.006)) for t in np.arange(16) * tau / 16 if sin(t) > -.85]
    M = [noi_(L, .0105, 3200, toida=4000), noi_(mat_na((0, -.200, 1.015), .42, (0, 0, 0), "than"), .0078, 3200, toida=4000)]
    L = []
    for s in (1, -1):
        for j in range(3):
            for i in range(4): a = (.35 + i * .42) * s; r = .205 + .026 * j; z = .925 - .092 * j; L += tam_giap((sin(a) * r * 1.13, .02 - cos(a) * r, z), (.052 + .003 * j, .054), (-.22 * cos(a) , 0, a), "ta" + c_(s))      # vảy ngói ôm hông
    M.append(noi_(L, .0098, 11000, lan=0))
    def kho(u, w): x = (w - .5) * (.17 + .05 * u); return np.stack([x, -.215 - .055 * u - .012 * np.cos(w * 14) * u, .985 - .60 * u + .055 * np.abs(w - .5) * 2 * u], 1)
    def mk(P, N, u, w): e = np.maximum(ss(.10, .06, np.minimum(w, 1 - w)), ss(.94, .96, u)); v = soc(P, P[:, 2] * 46 - np.abs(P[:, 0]) * 40, .10, 5); return tron(tron(V3(.70, .08, .06), V3(.95, .52, .12), v * .0 + .25 * v), V3(*VG), e)
    q = dt(mat_cong(kho, 16, 8, mk, bong=.5, vien=.6, day=.016), VAI_); M.append(gan_xuong(q, "kho"))
    def sau(u, w): a = (w - .5) * 1.9; r = .22 + .10 * u; return np.stack([np.sin(a) * r * 1.1, .02 + np.cos(a) * r, .985 - .42 * u], 1)
    q = dt(mat_cong(sau, 10, 16, lambda P, N, u, w: tron(V3(.42, .05, .06), V3(*VG), np.maximum(ss(.92, .95, u), ss(.05, .03, np.minimum(w, 1 - w)))), bong=.5, vien=.6, day=.014), VAI_); M.append(gan_xuong(q, "than")); G["hong"] = khuat(gop(M), .25, .6)

    # ---- xà cạp giáp, gối đầu cọp, mũi hài
    M = []
    for s in (1, -1):
        X = "goi" + c_(s); L = [ong([(s * .19, -.045, .475), (s * .197, .005, .33), (s * .20, .020, .13)], [.118, .114, .088], xuong=X, **son(mau=R3)), cat_(.075, tu=.2)] + [ongcong([(s * .198 + cos(t) * r, y + sin(t) * r, z) for t in np.arange(13) * tau / 12], .0155, n=2, xuong=X, **kim()) for z, r, y in ((.480, .116, -.045), (.305, .112, .010), (.115, .088, .020))]
        L += [ongcong([(s * .197, -.165, .47), (s * .20, -.125, .30), (s * .20, -.085, .12)], [.030, .024, .018], xuong=X, **kim())] + [ongcong([(s * .29, .02, .46 - .13 * i), (s * .34, .05, .50 - .13 * i), (s * .355, .08, .58 - .13 * i)], [.026, .019, .002], xuong=X, **kim()) for i in (0, 1)]
        M += [noi_(L, .0105, 2600, toida=3400), noi_(mat_na((s * .19, -.145, .530), .27, (-.10, 0, 0), X), .0068, 2000, toida=2600)]; X = "chan" + c_(s)
        L = [bau((s * .20, -.050, .075), (.106, .155, .066), xuong=X, **son(mau=R3)), hop((s * .20, -.05, -.06), (.3, .4, .075), .01, tru=True, k=.004), hop((s * .20, -.27, .05), (.3, .115, .15), .01, tru=True, k=.004), ongcong([(s * .20 - .085, -.150, .035), (s * .20, -.150, .135), (s * .20 + .085, -.150, .035)], .0155, xuong=X, **kim()), ongcong([(s * .20 - .10, -.065, .045), (s * .20, -.065, .150), (s * .20 + .10, -.065, .045)], .013, xuong=X, **kim())]; M.append(noi_(L, .0095, 1300, toida=1700))
    G["chan"] = khuat(gop(M), .22, .55)

    # ---- mũ miện: vành vàng, ngọc lửa, hai cánh, chùm lông đỏ
    X = "dau"; L = []
    vm = lambda a, z=0.: h(sin(a) * .238, -.004 - cos(a) * (.212 if cos(a) > 0 else .235), .148 + .035 * cos(a) + z)
    L += [ongcong([vm(a) for a in np.linspace(-pi, pi, 25)], .0185, n=2, xuong=X, **kim()), ongcong([vm(a, .030) for a in np.linspace(-1.5, 1.5, 13)], .012, n=2, xuong=X, **kim(mau=VG2))]
    L += [ongcong([h(0, -.215, .165), h(0, -.250, .26), h(0, -.215, .40)], [.050, .040, .003], dep=((0, 1, 0), 1.9), xuong=X, **kim(k=.01)), bau(h(0, -.250, .215), (.030, .022, .042), mau=(1, .30, .06), sang=(1, .34, .04), xuong=X, bong=1, lop=MEN, k=.003)]
    for s in (1, -1): L += [ongcong([h(s * .075, -.205, .175), h(s * .12, -.225, .245), h(s * .135, -.195, .335)], [.034, .027, .002], dep=((0, 1, 0), 1.8), xuong=X, **kim(k=.01))] + [ongcong([h(s * .232, -.02 + .02 * i, .150), h(s * (.315 - .02 * i), .03 + .05 * i, .20 + .02 * i), h(s * (.37 - .035 * i), .10 + .07 * i, .37 - .02 * i)], [.026, .026, .002], dep=((0, 1, 0), 1.5), xuong=X, **kim(k=.008)) for i in range(3)]
    M = [noi_(L, .0078, 4200, toida=5600)]; do = lambda P, N: tron(V3(.55, .03, .03), V3(1, .20, .06), np.clip((P[:, 2] - 2.05) * 2.2 + .3 * fbm(P, 9, 2), 0, 1))
    L = [ongcong([h(x * .25, .10, .20), h(x * .9, .16 + abs(x) * .2, .43 - abs(x) * .3), h(x * 1.6, .34, .47 - abs(x)), h(x * 2., .50 + abs(x) * .3, .24 - abs(x) * .8), h(x * 2.1, .50, .02 - abs(x))], [.040, .056, .052, .038, .003], mau=do, k=.022, bong=.45, vien=1, lop=LONG_, xuong=X) for x in (-.10, -.05, 0, .05, .10)] + [vanh(h(0, .115, .225), .052, .020, R=(-.3, 0, 0), xuong=X, **kim())]; M.append(noi_(L, .013, 2600, .007, 3200)); G["mu"] = khuat(gop(M), .25, .5)

    # ---- áo choàng da cọp: ngoài vằn vàng cam, trong son đỏ, viền lông trắng ở cổ, xẻ đuôi én
    def ao(u, w):
        a = (w - .5) * 2; g = np.abs(a); X_ = a * (.30 + .30 * u + .06 * np.sin(u * 3)); nep = .032 * np.cos(a * 13) * ss(.05, .5, u) * (.4 + u); return np.stack([X_, .165 + .10 * (1 - g ** 2) + .24 * u ** .9 - .09 * g ** 2 * (1 - u) + nep, 1.60 - .05 * g ** 2 - (1.38 - .16 * g - .30 * np.maximum(0, 1 - g * 3.2) * 1.) * u], 1)
    def ma(P, N, u, w):
        ngoai = N[:, 1] > 0; a = np.abs(w - .5) * 2; v = soc(P, u * 34 + a * 5 + 2.2 * np.sin(a * 5), .06, 7) * ss(.03, .12, a); q = tron(nn(P, N), VN, v); e = np.maximum(ss(.945, .965, u), ss(.945, .965, a)); q = tron(q, V3(*VG), e); t = tron(V3(.60, .05, .05), V3(.34, .02, .04), u); return np.where(ngoai[:, None], q, tron(t, V3(*VG), e))
    q = dt(mat_cong(ao, 46, 54, ma, bong=.4, vien=.9, day=.020), LONG_, .4); z = q["v"][:, 2]; k1, k2 = ss(1.20, .95, z), ss(.76, .50, z); q["x"] = {"choang1": 1 - k1, "choang2": k1 * (1 - k2), "choang3": k1 * k2}
    r = np.random.RandomState(4); L = []
    for a in np.linspace(-1.35, 1.35, 17):
        for j in range(2): g = A(sin(a) * .235, .045 + cos(a) * .165, 1.600 - .03 * abs(a)); n = A(sin(a), cos(a) * .9, .0); L.append(tum(g + A(0, 0, .02), g + n * (.10 + .03 * r.rand()) + A(.03 * (r.rand() - .5), 0, .035 - .13 * j), .050, mau=lambda P, N: tron(NG, V3(.98, .72, .36), np.clip((1.60 - P[:, 2]) * 5, 0, 1)), k=.02, xuong="choang1", **d))
    L += [bau((s * .215, -.095, 1.575), (.042, .030, .042), xuong="nguc", **kim()) for s in (1, -1)]; G["choang"] = khuat(gop([q, noi_(L, .0125, 3400, .008, 4200)]), .3, .5)
    return G

# ================================================================ động tác: P[xương] = (rx, ry, rz, dx, dy, dz)
def P_(**o): return {k.replace("P", "+").replace("T", "-"): v for k, v in o.items()}
def the(than=0, xoay=0, cui=0, dau=(0, 0, 0), ham=0, vaiP=(0, 0, 0), vaiT=(0, 0, 0), khP=0, khT=0, tayP=(0, 0, 0), tayT=(0, 0, 0), duiP=(0, 0, 0), duiT=(0, 0, 0), goP=0, goT=0, chP=None, chT=None, z=0, y=0, x=0, nghieng=0, bay=0, hong=0):
    """một tư thế, thành từ điển phẳng để nội suy. bay: áo choàng tung lên; tay chân ghi góc cho bên + rồi tự soi gương bên -"""
    chP = -(duiP[0] + goP + hong) if chP is None else chP; chT = -(duiT[0] + goT + hong) if chT is None else chT
    v = dict(than=(hong, nghieng, xoay * .35, x, y, z), bung=(cui * .45, 0, xoay * .30), nguc=(cui * .55 + than, 0, xoay * .55), dau=(dau[0] - cui * .7, dau[1], dau[2] - xoay * .75), ham=(ham, 0, 0), choang1=(bay * .55, 0, 0), choang2=(bay * .55, 0, 0), choang3=(bay * .35, 0, 0), duoi1=(.2 * bay, 0, 0), duoi2=(.2, 0, 0), duoi3=(.2, 0, 0))
    for c, s, va, kh, ta, du, go, ch in (("+", 1, vaiP, khP, tayP, duiP, goP, chP), ("-", -1, vaiT, khT, tayT, duiT, goT, chT)): v["vai" + c] = (va[0], s * va[1], s * va[2]); v["khuyu" + c] = (kh, 0, 0); v["tay" + c] = (ta[0], s * ta[1], s * ta[2]); v["dui" + c] = (du[0], s * du[1], s * du[2]); v["goi" + c] = (go, 0, 0); v["chan" + c] = (ch, 0, 0); v["ta" + c] = (min(.25, du[0] * .75), s * du[1] * .8, 0)
    v["kho"] = (min(0, min(duiP[0], duiT[0]) * .55), 0, 0); return {k: np.array(tuple(a) + (0,) * (6 - len(a)), float) for k, a in v.items()}
def guong(P): return {(k[:-1] + ("-" if k[-1] == "+" else "+") if k[-1] in "+-" else k): a * np.array([1, -1, -1, -1, 1, 1]) for k, a in P.items()}
def tr(a, b, u): return {k: a[k] + (b[k] - a[k]) * u for k in a}
def chuoi(u, *M, em=True):
    """nội suy qua các mốc (thời điểm, tư thế[, kiểu]): 'v' vào nhanh dần, 'r' ra chậm dần, mặc định mềm hai đầu"""
    if u <= M[0][0]: return dict(M[0][1])
    for p, q in zip(M, M[1:]):
        if u <= q[0]: t = (u - p[0]) / (q[0] - p[0]); k = q[2] if len(q) > 2 else ""; t = t * t if k == "v" else 1 - (1 - t) ** 3 if k == "r" else t * t * (3 - 2 * t); return tr(p[1], q[1], t)
    return dict(M[-1][1])
def cong_(P, **o):
    for k, a in o.items(): k = k.replace("P", "+").replace("T", "-"); P[k] = P[k] + np.array(tuple(a) + (0,) * (6 - len(a)))
    return P
THU_ = the(xoay=.30, cui=.16, vaiP=(-.35, -.42, 0), vaiT=(-.75, -.30, 0), khP=-.95, khT=-1.25, duiP=(.30, -.16, -.25), duiT=(-.50, -.14, -.10), goP=.42, goT=.62, z=-.085, y=.02, bay=.10)      # thế thủ: chân trái trước
def tho(P, u, k=1.):
    """nhịp thở, dồn trọng tâm, áo choàng và đuôi đưa theo; u lặp 0..1"""
    b = S(u) * k; c = S(u * 1 + .25) * k
    return cong_(P, than=(0, .035 * c, .04 * c, .030 * c, 0, .016 * b), bung=(-.02 * b, -.02 * c, 0), nguc=(-.060 * b, -.02 * c, -.05 * c), dau=(.035 * b, 0, .09 * S(u + .12) * k), vaiP=(.10 * b, -.06 * b, 0), vaiT=(.09 * S(u + .1) * k, .06 * b, 0), khuyuP=(-.12 * b, 0, 0), khuyuT=(.12 * c, 0, 0), tayP=(.10 * S(u + .2) * k, 0, 0), tayT=(.10 * S(u - .1) * k, 0, 0),
        choang1=(.05 * b, 0, .03 * c), choang2=(.11 * S(u - .15), 0, .05 * S(u - .1)), choang3=(.16 * S(u - .3), 0, .08 * S(u - .2)), duoi1=(.05 * c, 0, .24 * S(u)), duoi2=(0, .1 * b, .38 * S(u - .15)), duoi3=(0, 0, .50 * S(u - .3)), kho=(.06 * S(u - .1), 0, .03 * c), goiP=(-.035 * b + .03 * c, 0, 0), goiT=(-.035 * b - .03 * c, 0, 0))
def d_dung():
    @lap
    def f(u): return tho(dict(THU_), u)
    return f
# ba động tác nghỉ, đứng yên lâu thì chen vào: bắt đầu và kết thúc đúng ở thế đứng
NGa = the(xoay=.62, cui=.02, dau=(-.12, 0, .62), vaiP=(-.10, -.40, 0), vaiT=(-.45, -.34, 0), khP=-.55, khT=-1.15, duiP=(.20, -.18, -.28), duiT=(-.34, -.16, -.10), goP=.28, goT=.42, z=-.045, x=.05, bay=.18)
NGb = the(xoay=-.55, cui=.02, dau=(-.12, 0, -.66), vaiP=(-.45, -.34, 0), vaiT=(-.10, -.44, 0), khP=-1.15, khT=-.55, duiP=(.30, -.20, -.28), duiT=(-.42, -.16, -.10), goP=.44, goT=.44, z=-.055, x=-.05, bay=.18)
NBa = the(xoay=-.35, cui=-.06, dau=(.22, 0, .10), vaiP=(-1.45, .02, .25), vaiT=(-.20, -.62, 0), khP=-1.35, khT=-1.05, tayP=(-.35, 0, 0), duiP=(.16, -.24, -.30), duiT=(-.30, -.22, -.10), goP=.16, goT=.34, z=-.030, bay=.15)
NBb = the(xoay=.45, cui=.04, dau=(.05, 0, -.10), vaiP=(-1.70, -.62, 0), vaiT=(-.25, -.60, 0), khP=-.18, khT=-1.05, tayP=(-.85, 0, 0), duiP=(.20, -.24, -.30), duiT=(-.42, -.22, -.10), goP=.20, goT=.50, z=-.055, bay=.45, ham=.12)
NCa = the(cui=-.16, dau=(-.10, 0, 0), vaiP=(-1.15, -.22, .55), vaiT=(-1.15, -.22, .55), khP=-1.70, khT=-1.70, duiP=(.12, -.30, -.32), duiT=(-.16, -.30, -.20), goP=.16, goT=.24, z=-.030, bay=.12)
NCb = the(cui=.16, dau=(.12, 0, 0), vaiP=(-.98, .20, .60), vaiT=(-.98, .20, .60), khP=-2.05, khT=-2.05, duiP=(.10, -.30, -.32), duiT=(-.22, -.30, -.20), goP=.30, goT=.38, z=-.070, bay=.25)
NCc = the(cui=-.30, dau=(-.55, 0, 0), vaiP=(-.35, -1.15, 0), vaiT=(-.35, -1.15, 0), khP=-.75, khT=-.75, duiP=(.12, -.32, -.32), duiT=(-.24, -.32, -.20), goP=.22, goT=.36, z=-.050, bay=.55, ham=.75)
def d_nghi0():      # ngó trái, ngó phải, dò xét quanh mình
    @mot
    def f(u): return tho(chuoi(u, (0, THU_), (.22, NGa), (.42, NGa), (.62, NGb), (.80, NGb), (1, THU_)), u * 2)
    return f
def d_nghi1():      # giơ binh khí lên ngắm rồi vung chĩa tới trước
    @mot
    def f(u): return tho(chuoi(u, (0, THU_), (.24, NBa), (.52, NBa), (.62, NBb, "r"), (.80, NBb), (1, THU_)), u * 2, .7)
    return f
def d_nghi2():      # đấm ngực hai lần, ngửa đầu gầm
    @mot
    def f(u): return tho(chuoi(u, (0, THU_), (.16, NCa), (.24, NCb, "v"), (.33, NCa), (.41, NCb, "v"), (.56, NCc, "r"), (.80, NCc), (1, THU_)), u * 2, .5)
    return f
def d_chay():
    @lap
    def f(u):
        a = S(u); P = the(cui=.52, xoay=.34 * a, hong=.10, vaiP=(1.05 * a - .15, -.30, 0), vaiT=(-1.05 * a - .15, -.30, 0), khP=-1.25 + .35 * a, khT=-1.25 - .35 * a, z=-.06 + .055 * S(2 * u + .20), bay=1.15, ham=.10)
        for c, l in (("+", .5), ("-", 0.)): v = u + l; du = -1.02 * S(v) - .22; go = .30 + 1.45 * max(0., S(v + .27)) ** 1.3 ; P["dui" + c][0] = du; P["goi" + c][0] = go; P["chan" + c][0] = -.35 * S(v - .02) + .25; P["ta" + c][0] = min(.2, du * .7)
        P["kho"][0] = -.35 - .25 * abs(a); return cong_(P, choang1=(.05 * S(2 * u), 0, .06 * a), choang2=(.12 * S(2 * u - .2), 0, .10 * S(u - .1)), choang3=(.20 * S(2 * u - .4), 0, .16 * S(u - .2)), duoi1=(.45, 0, -.2 * a), duoi2=(.2 * S(2 * u - .2), 0, -.3 * S(u - .1)), duoi3=(.2 * S(2 * u - .3), 0, -.4 * S(u - .2)))
    return f
LEN = the(cui=-.10, dau=(-.10, 0, 0), vaiP=(-2.35, -.45, 0), vaiT=(-.35, -.75, 0), khP=-.75, khT=-.90, duiP=(-1.15, -.10, 0), duiT=(.25, -.08, 0), goP=1.65, goT=.55, chP=.5, chT=.6, bay=-.12, ham=.25)
ROI = the(cui=.34, dau=(.15, 0, 0), vaiP=(-1.15, -1.15, 0), vaiT=(-1.15, -1.15, 0), khP=-.85, khT=-.85, duiP=(-.75, -.30, 0), duiT=(-.15, -.28, 0), goP=1.05, goT=.75, chP=.35, chT=.45, bay=1.75, ham=.3)
def d_nhay():      # u: 0 bật lên, 1 sắp chạm đất
    return mot(lambda u: chuoi(u, (0, LEN), (.35, LEN), (.8, ROI), (1, ROI)))
NE_ = the(hong=.62, cui=.42, xoay=-.55, dau=(-.35, 0, 0), vaiP=(.85, -.40, 0), vaiT=(-.35, -.35, 0), khP=-.7, khT=-1.5, duiP=(.80, -.12, 0), duiT=(-1.60, -.12, 0), goP=.55, goT=1.50, chP=.45, chT=.1, z=-.40, bay=1.35)
def d_ne(): return mot(lambda u: chuoi(u, (0, THU_), (.18, NE_, "r"), (.70, NE_), (1, THU_)))
# ba nhát vuốt: chém chéo xuống, hất ngược lên, xoay người bổ hai tay
C1a = the(xoay=-.95, cui=.05, vaiP=(-2.65, -.75, 0), vaiT=(-.70, -.35, 0), khP=-.95, khT=-1.3, duiP=(.35, -.20, -.3), duiT=(-.55, -.12, 0), goP=.35, goT=.65, z=-.08, bay=.2, ham=.3)
C1b = the(xoay=1.05, cui=.62, dau=(-.12, 0, 0), vaiP=(-1.05, .45, .3), vaiT=(.55, -.55, 0), khP=-.22, khT=-1.2, duiP=(.75, -.18, -.3), duiT=(-1.15, -.14, 0), goP=.30, goT=1.20, z=-.26, y=-.20, bay=.9, ham=.65)
C2a = the(xoay=.95, cui=.30, vaiP=(-.6, -.3, 0), vaiT=(.70, -.55, 0), khP=-1.2, khT=-.35, duiP=(.45, -.2, -.3), duiT=(-.75, -.14, 0), goP=.4, goT=.95, z=-.20, y=-.08, bay=.3, ham=.2)
C2b = the(xoay=-1.05, cui=-.20, dau=(-.05, 0, 0), vaiP=(.55, -.60, 0), vaiT=(-2.45, .10, .2), khP=-1.0, khT=-.20, duiP=(-.55, -.2, 0), duiT=(.55, -.14, -.2), goP=.65, goT=.20, z=-.05, y=-.22, bay=1.1, ham=.65)
C3a = the(xoay=0, cui=-.38, dau=(-.30, 0, 0), vaiP=(-2.95, -.35, 0), vaiT=(-2.95, -.35, 0), khP=-.95, khT=-.95, duiP=(-.95, -.18, 0), duiT=(.20, -.18, 0), goP=1.35, goT=.55, chP=.3, chT=.5, z=.24, y=-.05, bay=-.1, ham=.5)
C3b = the(xoay=0, cui=.92, hong=.18, dau=(-.55, 0, 0), vaiP=(-1.25, -.10, .15), vaiT=(-1.25, -.10, .15), khP=-.18, khT=-.18, duiP=(.60, -.22, -.2), duiT=(-1.45, -.18, 0), goP=.55, goT=1.35, z=-.36, y=-.24, bay=1.6, ham=.85)
d_cao = lambda a, b, dau_=THU_: mot(lambda u: chuoi(u, (0, tr(dau_, a, .55)), (.16, a), (.38, b, "v"), (.50, tr(b, b, 0)), (.70, tr(b, THU_, .15)), (1, THU_)))
# gầm: hít sâu, dang tay ngửa cổ rống
HIT = the(cui=.42, dau=(.25, 0, 0), vaiP=(-.95, .25, .2), vaiT=(-.95, .25, .2), khP=-1.75, khT=-1.75, duiP=(.10, -.30, -.3), duiT=(-.55, -.30, -.1), goP=.75, goT=.90, z=-.20, bay=.1)
RONG_ = the(cui=-.26, dau=(-.38, 0, 0), vaiP=(-.45, -1.00, 0), vaiT=(-.45, -1.00, 0), khP=-1.10, khT=-1.10, tayP=(-.4, 0, 0), tayT=(-.4, 0, 0), duiP=(.12, -.42, -.35), duiT=(-.42, -.42, -.2), goP=.30, goT=.55, z=-.09, bay=1.30, ham=.92)
def d_gam():
    @mot
    def f(u): P = chuoi(u, (0, THU_), (.18, HIT), (.32, RONG_, "r"), (.80, RONG_), (1, THU_)); g = moc(u, (.28, 0), (.34, 1), (.78, 1), (.86, 0)); r = g * .022 * sin(u * 150); return cong_(P, nguc=(r, 0, 0), dau=(r, r, 0), ham=(r * 2, 0, 0), vaiP=(0, r, 0), vaiT=(0, -r, 0), choang2=(g * .18 * sin(u * 60), 0, 0), choang3=(g * .3 * sin(u * 60 - 1), 0, g * .1 * sin(u * 40)))
    return f
VOa = the(hong=.95, cui=.25, dau=(-.75, 0, 0), vaiP=(-2.55, -.25, 0), vaiT=(-2.55, -.25, 0), khP=-.45, khT=-.45, duiP=(.45, -.18, 0), duiT=(.10, -.18, 0), goP=.55, goT=.95, chP=.7, chT=.7, z=.10, bay=1.2, ham=.8)
def d_vo(): return mot(lambda u: chuoi(u, (0, HIT), (.25, VOa, "r"), (.62, VOa), (.80, C3b, "v"), (1, C3b)))
BANa = the(xoay=-.85, cui=.10, vaiP=(.35, -.55, 0), vaiT=(-1.45, .05, 0), khP=-1.9, khT=-.5, duiP=(.45, -.2, -.3), duiT=(-.6, -.14, 0), goP=.45, goT=.75, z=-.14, bay=.3)
BANb = the(xoay=.80, cui=.30, dau=(-.05, 0, 0), vaiP=(-1.62, .08, 0), vaiT=(.45, -.45, 0), khP=-.08, khT=-1.5, tayP=(-1.1, 0, 0), duiP=(.70, -.18, -.3), duiT=(-.95, -.14, 0), goP=.25, goT=.95, z=-.18, y=-.10, bay=1.1, ham=.7)
def d_ban(): return mot(lambda u: chuoi(u, (0, tr(THU_, BANa, .6)), (.18, BANa), (.36, BANb, "v"), (.65, BANb), (1, THU_)))
def d_nap():
    @lap
    def f(u): r = .018 * S(u * 3); return cong_(dict(BANa), nguc=(r, 0, r), vaiP=(r * 2, 0, 0), choang2=(.10 * S(u), 0, 0), choang3=(.18 * S(u - .2), 0, .06 * S(u)), than=(0, 0, 0, 0, 0, .006 * S(u * 2)))
    return f
# biến hình: quỳ cuộn mình, lực trào thì vươn dậy, ưỡn ngực lơ lửng dang tay (giáp khớp vào), rơi xuống quỳ một gối đấm đất, đứng lên thành thế
QUY = the(cui=1.05, hong=.35, dau=(.55, 0, 0), vaiP=(-1.15, .25, .4), vaiT=(-1.15, .25, .4), khP=-1.95, khT=-1.95, duiP=(-1.75, -.18, 0), duiT=(-1.75, -.18, 0), goP=2.35, goT=2.35, chP=-.55, chT=-.55, z=-.56, bay=.0)
LO = the(cui=-.42, dau=(-.55, 0, 0), vaiP=(-.10, -1.05, 0), vaiT=(-.10, -1.05, 0), khP=-.45, khT=-.45, duiP=(.12, -.12, 0), duiT=(-.35, -.12, 0), goP=.45, goT=.85, chP=.75, chT=.75, z=.0, bay=.35, ham=.35)
DON = the(cui=.10, dau=(.05, 0, 0), vaiP=(-1.30, .05, .2), vaiT=(-1.30, .05, .2), khP=-1.30, khT=-1.30, duiP=(.05, -.16, 0), duiT=(-.25, -.16, 0), goP=.30, goT=.55, chP=.6, chT=.6, bay=.4)
DAP = the(cui=.85, hong=.25, dau=(-.35, 0, 0), vaiP=(-.95, -.05, 0), vaiT=(.75, -.75, 0), khP=-.12, khT=-.65, duiP=(.42, -.16, 0), duiT=(-1.78, -.22, 0), goP=1.55, goT=1.85, chP=.35, z=-.50, bay=1.75, ham=.2)
OAI = the(cui=-.06, xoay=.28, dau=(.10, 0, 0), vaiP=(-.10, -.48, 0), vaiT=(-.55, -.30, 0), khP=-.55, khT=-1.55, duiP=(.14, -.30, -.35), duiT=(-.30, -.26, -.1), goP=.12, goT=.28, z=-.03, bay=.45, ham=.05)
def d_bien():
    @mot
    def f(u): P = chuoi(u, (0, QUY), (.25, QUY), (.55, LO, "r"), (1, LO)); r = .016 * sin(u * 190) * moc(u, (0, .3), (.25, 1), (.6, .4), (1, .2)); return cong_(P, nguc=(r, 0, 0), dau=(-r, r, 0), vaiP=(0, r * 2, 0), vaiT=(0, -r * 2, 0))
    return f
def d_mac():      # lơ lửng, từng món giáp khớp vào thì người giật theo
    @mot
    def f(u): P = chuoi(u, (0, LO), (.30, DON), (.62, tr(DON, LO, .35)), (1, LO)); g = sum(math.exp(-((u - t) / .025) ** 2) for t in (.12, .26, .40, .54, .68, .82)); return cong_(P, nguc=(-.10 * g, 0, 0), dau=(.08 * g, 0, 0), choang2=(.12 * S(u * 2), 0, 0), choang3=(.2 * S(u * 2 - .2), 0, .08 * S(u)))
    return f
def d_dap(): return mot(lambda u: chuoi(u, (0, C3a), (.20, DAP, "v"), (.55, DAP), (1, OAI)))
def d_oai():
    @lap
    def f(u): b = S(u); return cong_(dict(OAI), nguc=(-.03 * b, 0, 0), dau=(.02 * b, 0, 0), choang1=(.05 * b, 0, 0), choang2=(.14 * S(u - .1), 0, .05 * S(u)), choang3=(.24 * S(u - .25), 0, .09 * S(u - .1)), duoi1=(0, 0, .2 * b), duoi2=(0, 0, .3 * S(u - .1)), duoi3=(0, 0, .4 * S(u - .2)))
    return f
CLIPN = lambda: dict(dung=(d_dung(), 40), nghi0=(d_nghi0(), 64), nghi1=(d_nghi1(), 60), nghi2=(d_nghi2(), 60), chay=(d_chay(), 24), nhay=(d_nhay(), 14), ne=(d_ne(), 16), cao0=(d_cao(C1a, C1b), 22), cao1=(d_cao(C2a, C2b, C1b), 22), cao2=(d_cao(C3a, C3b, C2b), 24), gam=(d_gam(), 40), vo=(d_vo(), 22), ban=(d_ban(), 20), nap=(d_nap(), 16), bien=(d_bien(), 44), mac=(d_mac(), 48), dap=(d_dap(), 34), oai=(d_oai(), 32))

def xem(ten, G, tu=None):
    """dựng ảnh xem thử bằng Cycles; tu: [(tên động tác, u)]"""
    sc = bpy.context.scene; [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; C = CLIPN(); x = 0; co = [q[0] for q in XN]; bo = os.environ.get("BO", "").split(","); M = gop([G[k] for k in G if k not in bo])
    for i, (c, u) in enumerate(tu or [(None, 0)]):
        for goc in ((0, .75, pi) if not tu else (float(os.environ.get("GOC", .6)),)):
            m = dict(M)
            if c:
                f, n = C[c]; q = lambda v, f=f: f(u); q.lap = True; B = nuong(XN, q, 1)[0].reshape(-1, 3, 4); W = np.stack([M["x"].get(t, np.zeros(len(M["v"]))) for t in co], 1); W = W / np.maximum(W.sum(1, keepdims=True), 1e-6); T = np.einsum("ij,jkl->ikl", W, B); m["v"] = (np.einsum("ikl,il->ik", T[:, :, :3], M["v"]) + T[:, :, 3]).astype(F); m["n"] = np.einsum("ikl,il->ik", T[:, :, :3], M["n"]).astype(F)
            m = doi(m, R=(0, 0, goc)); vao_blender(m, "m", (x, 0, 0)); x += 1.75
    ma = bpy.data.materials["MauDinh"].node_tree.nodes["Principled BSDF"]; ma.inputs["Roughness"].default_value = .38; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.35, .42, .55, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .7
    for r_, e in (((.9, .2, -.6), 3.2), ((1.1, 0, 2.4), 1.5)): l = bpy.data.objects.new("l", bpy.data.lights.new("l", "SUN")); l.data.energy = e; l.rotation_euler = r_; sc.collection.objects.link(l)
    cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = max(x, 2.9); cam = bpy.data.objects.new("c", cd); cam.location = ((x - 1.75) / 2, -8, 1.65); cam.rotation_euler = (pi / 2 - .07, 0, 0); sc.collection.objects.link(cam); sc.camera = cam
    sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.cycles.use_denoising = False; W_ = int(os.environ.get("RONGA", 1500)); sc.render.resolution_x = W_; sc.render.resolution_y = int(W_ * 2.75 / cd.ortho_scale); sc.view_settings.view_transform = "Standard"; sc.render.filepath = ten; bpy.ops.render.render(write_still=True)

def ghi_dong_tac():
    """bộ động tác dùng chung: python thantuong.py dongtac  ra data/tuyet_tuong.js"""
    D = {}; h = 0; B = []
    for k, (f, n) in CLIPN().items(): D[k] = [h, n, int(f.lap)]; h += n; B.append(nuong(XN, f, n))
    B = np.concatenate(B).astype("<f4"); T_ = Tep("tuong"); T_.X["tuong"] = dict(x=len(XN), n=h, clip=D, buf=base64.b64encode(B.tobytes()).decode()); T_.ghi()

THUONG_ = {"dan": dan}      # các con còn lại ở thantuong_bo.py
if __name__ == "__main__":
    sys.modules["thantuong"] = sys.modules["__main__"]; import thantuong_bo; THUONG_.update(thantuong_bo.CON_)
    import pickle, time
    if "dongtac" in sys.argv: ghi_dong_tac()
    for a in [x for x in sys.argv[1:] if x in THUONG_]:
        luu = os.environ.get("LUU"); t = time.time(); p = luu and os.path.join(luu, a + ".pkl"); G = pickle.load(open(p, "rb")) if p and os.path.exists(p) and os.environ.get("CU") else THUONG_[a]()
        if p: pickle.dump(G, open(p, "wb"))
        print({k: len(m["i"]) for k, m in G.items()}, round(time.time() - t, 1), "s", flush=True)
        if os.environ.get("XEM"): tu = os.environ.get("TU"); xem(os.environ["XEM"], G, [(c.split(":")[0], float(c.split(":")[1])) for c in tu.split(",")] if tu else None); continue
        T_ = Tep("tuong_" + a)
        for k, m in G.items(): T_.L[a + "_" + k] = T_.K.them(m, [x[0] for x in XN]); T_.X[a + "_" + k] = dict(chung="tuong")      # người và giáp của cả mười hai con chạy chung một bộ động tác (tuyet_tuong.js)
        T_.ghi()
