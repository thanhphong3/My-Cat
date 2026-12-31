"""Mười một thần tướng còn lại: mỗi con một cái đầu, một bộ giáp, một món binh khí. thantuong.py nạp tệp này; thân người, xương và động tác vẫn lấy ở đó.
Đầu của trâu, chó, heo, chuột, ngựa, dê, rồng, rắn lấy từ thần thú trong tuyet.py (nặn lại kỹ hơn, chỉ phần đầu); khỉ, gà, mèo nặn riêng ở đây."""
import tuyet as TY_
from thantuong import *
H0 = A(0, -.055, 1.905); LV = lambda *v: tuple(H0 + A(*v))

# ================================================================ đầu lấy từ thần thú
def dau_thu(f, tam, co, ngua=0., buoc=.0135, mat_=5200, bo=.35, p=(0, 0, 0), gap=None):
    """f: hàm nặn thần thú; tam: tâm sọ trong toạ độ con thú; co: phóng to; ngua: cúi (dương) hay ngẩng"""
    cu = TY_.thu; TY_.thu = lambda L, ph, *a, **k: (L, ph)
    try: r = f()
    finally: TY_.thu = cu
    if isinstance(r, tuple):
        L, ph = r; L = [k for k in L if k.tru or k.xuong in ("dau", "ham")]; M = [net(luoi(L, buoc, mat_), L, .008, .09, 2, 6400)]
        for m in ph:
            w = sum((m["x"].get(k, 0) * np.ones(len(m["v"])) for k in ("dau", "ham", "co")), np.zeros(len(m["v"])))
            if float(np.mean(w)) > bo: M.append(m)
    else: M = [r]
    ra = []
    for m in M:
        h = np.asarray(m["x"].get("ham", 0) * np.ones(len(m["v"])), F); q = doi(m, p=tuple(-A(*tam)), s=1); q = doi(q, R=(ngua, 0, 0), s=co); q = doi(q, p=tuple(H0 + A(*p))); q["x"] = {"ham": h, "dau": 1 - h}
        if gap: v = q["v"].copy(); t = np.maximum(0, v[:, 1] - gap[0]); v[:, 1] -= t * (1 - gap[1]); v[:, 2] -= t * gap[2]; q["v"] = v.astype(F)      # bờm, gáy chìa ra sau thì bẻ cụp xuống lưng
        ra.append(q)
    return ra
def long_mau(a, b, c=None, s=0, tan=5.):
    """lông: hai màu loang, ngực bụng sáng hơn (c)"""
    nn = loang_(b, a, tan, s, .5); m = lambda P, N: nn(P, N)
    mb = (lambda P, N: tron(nn(P, N), V3(*c), ss(-.15, -.6, N[:, 1]) * ss(.22, .15, np.abs(P[:, 0]) - .25 * (P[:, 2] - 1.3)))) if c is not None else m
    return m, mb
def quan_(a, b): return lambda P, N: tron(V3(*a), V3(*b), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 1], np.abs(P[:, 0]) - .17) * 9 + fbm(P, 5, 2) * 5), 0, 1))
def duoi_(D, r, mau, chum=None, lop=LONG_):
    """đuôi theo các mốc D, chia cho ba xương"""
    C = cong(D, 4); n = len(C); t = np.linspace(0, 1, n); a = [0, n // 3, 2 * n // 3, n - 1]; d = dict(bong=.45, vien=1, lop=lop, k=.03); L = [ong(C[max(0, a[i] - (i > 0)):a[i + 1] + 1], np.interp(t[max(0, a[i] - (i > 0)):a[i + 1] + 1], np.linspace(0, 1, len(r)), r), mau=mau, xuong="duoi%d" % (i + 1), **d) for i in range(3)]; e = A(*D[-1])
    if chum: L += [tum(tuple(e), tuple(e + A(.10 * sin(i * 1.3), .10 * cos(i * 1.3), .16 + .05 * (i % 2)) * chum[1]), chum[0], mau=chum[2], xuong="duoi3", **d) for i in range(5)]
    return L
D_THUONG = [(0, .14, .98), (.02, .30, .82), (.05, .46, .72), (.10, .60, .68), (.17, .74, .72), (.22, .82, .86), (.22, .84, 1.00)]
def than_nguoi(m, mb, quan, dau, co=1.05, kieu="vuot", mong=(.96, .93, .82), duoi=None, them=None, lop=None):
    """kieu: vuot có móng nhọn, guoc móng guốc, tron bàn tay trần, chim chân ba ngón"""
    L, V = nguoi(m, mb, quan, mong=mong, co=co)
    if lop is not None:
        for k in L:
            if k.lop == LONG_: k.lop = lop; k.bong = .8
    if kieu != "vuot": V = []
    if kieu == "guoc": V = [rieng([bau((s * .20, -.055, .050), (.112, .172, .078), mau=mong, bong=.9, k=.01), hop((s * .20, -.22, .03), (.010, .09, .09), .004, tru=True, k=.006), hop((s * .20, 0, -.10), (.3, .4, .1), .01, tru=True, k=.004)], .012, 420, "chan" + c_(s), MEN) for s in (1, -1)]
    if kieu == "chim": V = [rieng([ongcong([(s * .20 + i * .05, -.12, .06), (s * .20 + i * .10, -.24, .055), (s * .20 + i * .12, -.31, .015)], [.036, .028, .003], mau=mong, k=.008, bong=.9) for i in (-1, 0, 1)], .010, 320, "chan" + c_(s), VAY) for s in (1, -1)]
    if duoi: L += duoi
    return khuat(gop([net(luoi(L, .0165, 7600), L, .009, .10, 1, 8600)] + V + dau + (them or [])), .42, .72)

# ================================================================ bộ giáp theo thông số
def bo_giap(C):
    """C: son, son2 màu mảnh giáp; kl, kl2 kim loại; ngoc, ngs màu ngọc và ánh sáng của nó; nguc, vai, ao: kiểu; mu, vk: hàm trả về các khối của mũ và binh khí (vk: {xương: khối}); vai_ao: màu vải"""
    SO, S2, KL, K2, NG, NS = (V3(*C[k]) for k in ("son", "son2", "kl", "kl2", "ngoc", "ngs")); kim = lambda **o: dict(mau=o.pop("mau", tuple(KL)), bong=1, vien=.8, lop=KIM, **{"k": .012, **o}); G = {}
    R3 = C.get("van") or (lambda P, N: tron(SO, S2, np.clip(fbm(P, 6, 3) * 1.2 - .2, 0, 1))); son = lambda **o: dict(mau=R3, bong=.95, vien=.8, lop=MEN, **{"k": .012, **o}); ng = lambda **o: dict(mau=tuple(NG), sang=tuple(NS), bong=1, lop=MEN, **{"k": .004, **o}); la = lambda *a, **k: tam_giap(*a, m1=tuple(SO), m2=tuple(KL), **k); X = "nguc"
    # ---- ngực
    L = [bau((0, .015, 1.375), (.318, .238, .250), xuong=X, **son()), bau((0, -.02, 1.18), (.232, .190, .16), xuong=x_than, **son(k=.03)), cat_(1.085), ong([(0, .02, 1.60), (0, 0, 1.80)], [.185, .20], tru=True, k=.02)] + [ong([(s * .30, .02, 1.50), (s * .60, .02, 1.42)], .135, tru=True, k=.02) for s in (1, -1)]; M = [noi_(L, .0135, 3400, toida=4600)]
    L = [vanh((0, .015, 1.605), .195, .028, R=(.22, 0, 0), xuong=X, **kim()), vanh((0, .015, 1.640), .190, .014, R=(.22, 0, 0), xuong=X, **kim(mau=tuple(K2)))] + soi([ongcong([(.20, -.10, 1.575), (.255, -.02, 1.56), (.235, .10, 1.58), (.12, .17, 1.60)], .020, xuong=X, **kim())]); kieu = C["nguc"]; c0 = A(0, -.272, 1.405)
    if kieu != "vay": L += soi([bau((.125, -.165, 1.425), (.140, .085, .110), R=(.12, 0, .30), xuong=X, **son(k=.01)), ongcong([(.012, -.262, 1.500), (.13, -.262, 1.535), (.245, -.16, 1.50), (.27, -.11, 1.40), (.20, -.21, 1.315), (.10, -.262, 1.300), (.012, -.262, 1.330)], .0165, xuong=X, **kim())])
    else:      # vảy xếp lớp khắp ngực
        for j in range(5):
            for i in range(7): a = (i - 3 + .5 * (j % 2)) * .36; r = (.318, .238); L += la((sin(a) * r[0] * 1.0, .015 - cos(a) * r[1] * 1.03, 1.515 - .062 * j), (.052, .046), (-.18 + .10 * j, 0, a), X, dinh=False)
    for i, z in enumerate((1.245, 1.180, 1.115)):
        q = []
        for x in (-.135, -.045, .045, .135): a = x * 2.4; q += la((x * 1.04, -.02 - .20 * math.cos(a) + .012 * i, z), (.048, .042), (-.08, 0, a), None)
        for k in q: k.xuong = x_than
        L += q
    D = lambda *v: tuple(c0 + A(*v))
    if kieu in ("troi", "vay"): L += [vanh(D(0, -.012, 0), .076, .0145, R=(pi / 2 + .05, 0, 0), xuong=X, **kim()), bau(D(0, -.008, 0), (.066, .026, .066), xuong=X, **ng())] + [tum(D(sin(a) * .088, -.006, cos(a) * .088), D(sin(a) * .135, .004, cos(a) * .135), .017, xuong=X, **kim(k=.006)) for a in np.arange(12) * tau / 12]
    if kieu == "trang": L += [ongcong([D(sin(a) * .105, -.018 + .03 * abs(sin(a)), -cos(a) * .105) for a in np.linspace(-2.2, 2.2, 9)], lambda u: .004 + .030 * sin(pi * u), n=3, xuong=X, **kim()), bau(D(0, -.016, .012), (.046, .026, .046), xuong=X, **ng())]
    if kieu == "sen":
        for a in np.arange(8) * tau / 8: L.append(bau(D(sin(a) * .066, -.012, cos(a) * .066), (.024, .016, .050), R=(0, a, 0), xuong=X, **kim(k=.004)))
        L.append(bau(D(0, -.022, 0), (.036, .024, .036), xuong=X, **ng()))
    if kieu == "xoay": L += [ongcong([D(sin(a + e) * a * .034, -.016, cos(a + e) * a * .034) for a in np.linspace(.35, 3.3, 9)], lambda u: .020 - .012 * u, n=3, xuong=X, **kim()) for e in (0, tau / 3, 2 * tau / 3)] + [bau(D(0, -.020, 0), (.034, .024, .034), xuong=X, **ng())]
    if kieu == "dau": L += [k for k in mat_na(D(0, -.02, .01), .34, (0, 0, 0), X, tai=not C.get("sung"), sung=bool(C.get("sung")))]
    M.append(noi_(L, .0085, 7200, .0045, 9000)); M.append(noi_([bau((0, .20, 1.40), (.20, .07, .16), xuong=X, **kim(k=.03)), bau((0, .235, 1.40), (.15, .06, .12), xuong=X, **son())], .014, 700, lan=0)); G["nguc"] = khuat(gop(M), .3, .6)
    # ---- vai
    M = []; kieu = C["vai"]
    for s in (1, -1):
        X = "vai" + c_(s); L = []; Rn = (0, s * .42, 0); n = rot(*Rn) @ A(0, 0, 1)
        if kieu == "ngoi" or kieu == "sung":
            for dx, dz, r in ((.0, .02, .176), (.050, -.075, .174), (.088, -.165, .165)): p = (s * (.355 + dx), .02, 1.515 + dz); L += [bau(p, (r, r * 1.06, r * .92), xuong=X, **son(k=.004)), vanh((p[0] + s * .022, p[1], p[2] - .050), r * .975, .0175, R=Rn, xuong=X, **kim(k=.004))]
            c = A(s * .443, .02, 1.350) - n * .055; L.append(hop(tuple(c - n * .30), (.40, .40, .30), .01, R=Rn, k=.006, tru=True))
            if kieu == "sung": L += [ongcong([(s * .42, .02, 1.64), (s * .62, .0, 1.70), (s * .72, -.06, 1.86), (s * .66, -.12, 2.02)], [.068, .058, .040, .003], xuong=X, mau=lambda P, N: tron(V3(.24, .20, .21), V3(.92, .84, .70), ss(1.70, 1.95, P[:, 2])), bong=.95, lop=MEN, k=.02), vanh((s * .47, .02, 1.655), .068, .015, R=(0, s * 1.2, 0), xuong=X, **kim())]
            else: L.append(bau((s * .40, .02, 1.695), (.045, .045, .040), xuong=X, **ng()))
        elif kieu == "cau":      # vai tròn, gai nhọn
            p = A(s * .385, .02, 1.500); L += [bau(tuple(p), (.190, .185, .165), xuong=X, **son()), hop(tuple(p - n * .34), (.4, .4, .30), .01, R=Rn, k=.006, tru=True), vanh(tuple(p - n * .035), .186, .022, R=Rn, xuong=X, **kim()), vanh(tuple(p + n * .085), .150, .012, R=Rn, xuong=X, **kim(mau=tuple(K2)))]
            for a, h in ((0, .19), (1.25, .13), (2.5, .13), (3.77, .13), (5.03, .13)): r_ = 0 if not a else .095; b = p + n * (.155 if not a else .12) + rot(*Rn) @ A(sin(a) * r_, cos(a) * r_, 0); u = n + (rot(*Rn) @ A(sin(a), cos(a), 0)) * (.7 if a else 0); L.append(tum(tuple(b), tuple(b + u * h), .036, xuong=X, **kim(k=.01)))
        elif kieu == "canh":      # vai xoè như cánh, năm lá dao hất lên
            p = A(s * .380, .02, 1.500); L += [bau(tuple(p), (.170, .175, .145), xuong=X, **son()), hop(tuple(p - n * .33), (.4, .4, .30), .01, R=Rn, k=.006, tru=True), vanh(tuple(p - n * .025), .170, .020, R=Rn, xuong=X, **kim()), bau((s * .44, -.12, 1.55), (.036, .032, .036), xuong=X, **ng())]
            for i in range(5): y = -.10 + .055 * i; h = 1 - abs(i - 2.4) * .13; L.append(ongcong([(s * .36, y, 1.58), (s * (.36 + .20 * h), y + .02 + .03 * i, 1.66 + .03 * i), (s * (.36 + .30 * h), y + .07 + .045 * i, 1.66 + .26 * h + .03 * i)], [.036, .040, .003], dep=((.4, .9, 0), 2.6), xuong=X, **(kim(k=.008) if i % 2 == 0 else son(k=.008))))
        elif kieu == "may":      # hai vòng mây cuộn
            p = A(s * .385, .02, 1.490); L += [bau(tuple(p), (.182, .182, .155), xuong=X, **son()), hop(tuple(p - n * .33), (.4, .4, .30), .01, R=Rn, k=.006, tru=True), vanh(tuple(p - n * .03), .180, .022, R=Rn, xuong=X, **kim())]
            for y, e in ((-.13, 1), (.17, -1)): L.append(ongcong([(s * (.40 + .10 * cos(a) * (1 - a * .11)), y + .02 * e * a * .3, 1.60 + .10 * sin(a) * (1 - a * .11)) for a in np.linspace(-.6, 5.6, 12)], lambda u: .026 - .012 * u, n=3, xuong=X, **kim(k=.008)))
            L.append(bau((s * .40, -.155, 1.60), (.034, .026, .034), xuong=X, **ng()))
        M.append(noi_(L, .0115, 4600, toida=6000))
        if C.get("mat_vai"): M.append(noi_(mat_na((s * .455, -.115, 1.565), .28, (-.15, 0, s * .75), X, sung=bool(C.get("sung"))), .0074, 2000, toida=2600))
    G["vai"] = khuat(gop(M), .25, .55)
    # ---- hộ thủ và binh khí
    M = []
    for s in (1, -1):
        X = "khuyu" + c_(s); a, b = A(s * .468, .045, 1.150), A(s * .528, -.018, .885); u = b - a; P_ = lambda t: a + u * t; ax = u / np.linalg.norm(u); n = np.cross(ax, A(s, 0, 0)); n /= np.linalg.norm(n); q = np.cross(n, ax); q *= np.sign(q[0]) * s; q /= np.linalg.norm(q); Rv = np.stack([q, np.cross(ax, q), ax], 1).astype(F)
        L = [ong([P_(.05), P_(.5), P_(1.0)], [.120, .112, .084], xuong=X, **son())] + [vanh(P_(t), r, w, R=Rv, xuong=X, **kim()) for t, r, w in ((.04, .116, .020), (.98, .084, .019), (.52, .110, .012))] + [bau(P_(.30) + q * .118, (.030, .036, .042), xuong=X, **ng())]
        L += [ongcong([P_(.95) + q * .085, P_(.5) + q * .125, P_(.05) + q * .135, P_(-.28) + q * .205], [.018, .030, .034, .003], xuong=X, **kim())] if C.get("gai_tay", True) else [vanh(P_(.75), .098, .010, R=Rv, xuong=X, **kim())]; M.append(noi_(L, .0100, 2500, toida=3300)); X = "tay" + c_(s)
        M.append(noi_([bau((s * .585, -.035, .800), (.046, .092, .078), R=(0, s * -.12, 0), xuong=X, **son()), ongcong([(s * .60, -.125, .755), (s * .628, -.035, .748), (s * .60, .055, .755)], .0165, xuong=X, **kim())], .0095, 900, toida=1200))
    for x, (L, tam) in C["vk"](kim, son, ng).items():
        for k in L: k.xuong = x
        M.append(noi_(L, C.get("vkb", .0125), tam, toida=int(tam * 1.4)))
    G["tay"] = khuat(gop(M), .2, .5)
    # ---- đai, tà giáp, khố
    L = [ong([(0, .02, 1.055), (0, .02, .985)], [.224, .232], dep=((0, 1, 0), 1.18), xuong="than", mau=tuple(S2 * .5), bong=.6, lop=VAI_, k=.01)] + [ongcong([(cos(t) * .232, .02 + sin(t) * .198, z) for t in np.arange(17) * tau / 16], .0145, n=2, xuong="than", **kim()) for z in (1.066, .974)] + [bau((cos(t) * .236, .02 + sin(t) * .201, 1.020), (.022, .022, .022), xuong="than", **kim(k=.006)) for t in np.arange(16) * tau / 16 if sin(t) > -.85]; M = [noi_(L, .0105, 3000, toida=3800)]
    if C.get("mat_dai", True): M.append(noi_(mat_na((0, -.200, 1.015), .38, (0, 0, 0), "than", tai=not C.get("sung"), sung=bool(C.get("sung"))), .0080, 2800, toida=3500))
    else: M.append(noi_([vanh((0, -.215, 1.015), .085, .020, R=(pi / 2, 0, 0), xuong="than", **kim()), bau((0, -.215, 1.015), (.066, .034, .066), xuong="than", **ng())], .0085, 900))
    L = []; k_ = C.get("ta", 3)
    for s in (1, -1):
        for j in range(k_):
            for i in range(4): a = (.35 + i * .42) * s; r = .205 + .026 * j; z = .925 - .092 * j; L += la((sin(a) * r * 1.13, .02 - cos(a) * r, z), (.052 + .003 * j, .054), (-.22 * cos(a), 0, a), "ta" + c_(s))
    M.append(noi_(L, .0100, 3500 * k_, lan=0)); V1, V2 = V3(*C["vai_ao"]), V3(*C["vai_ao2"]); van = C["hoa"]
    def kho(u, w): x = (w - .5) * (.17 + .05 * u); return np.stack([x, -.215 - .055 * u - .012 * np.cos(w * 14) * u, .985 - .60 * u + (.055 * np.abs(w - .5) * 2 * u), ], 1)
    M.append(gan_xuong(dt(mat_cong(kho, 16, 8, lambda P, N, u, w: tron(tron(V1, KL, van(P, u, w) * .6), KL, np.maximum(ss(.10, .06, np.minimum(w, 1 - w)), ss(.94, .96, u))), bong=.5, vien=.6, day=.016), VAI_), "kho"))
    def sau(u, w): a = (w - .5) * 1.9; r = .22 + .10 * u; return np.stack([np.sin(a) * r * 1.1, .02 + np.cos(a) * r, .985 - .42 * u], 1)
    M.append(gan_xuong(dt(mat_cong(sau, 10, 16, lambda P, N, u, w: tron(V2, KL, np.maximum(ss(.92, .95, u), ss(.05, .03, np.minimum(w, 1 - w)))), bong=.5, vien=.6, day=.014), VAI_), "than")); G["hong"] = khuat(gop(M), .25, .6)
    # ---- chân
    M = []
    for s in (1, -1):
        X = "goi" + c_(s); L = [ong([(s * .19, -.045, .475), (s * .197, .005, .33), (s * .20, .020, .13)], [.118, .114, .088], xuong=X, **son()), cat_(.075, tu=.2)] + [ongcong([(s * .198 + cos(t) * r, y + sin(t) * r, z) for t in np.arange(13) * tau / 12], .0155, n=2, xuong=X, **kim()) for z, r, y in ((.480, .116, -.045), (.305, .112, .010), (.115, .088, .020))]
        L += [ongcong([(s * .197, -.165, .47), (s * .20, -.125, .30), (s * .20, -.085, .12)], [.030, .024, .018], xuong=X, **kim())]
        if C.get("gai_chan"): L += [ongcong([(s * .29, .02, .46 - .13 * i), (s * .34, .05, .50 - .13 * i), (s * .355, .08, .58 - .13 * i)], [.026, .019, .002], xuong=X, **kim()) for i in (0, 1)]
        L += [bau((s * .19, -.150, .530), (.078, .050, .082), xuong=X, **kim()), bau((s * .19, -.190, .530), (.036, .026, .040), xuong=X, **ng())]; M.append(noi_(L, .0105, 3000, toida=3900)); X = "chan" + c_(s)
        M.append(noi_([bau((s * .20, -.050, .075), (.106, .155, .066), xuong=X, **son()), hop((s * .20, -.05, -.06), (.3, .4, .075), .01, tru=True, k=.004), hop((s * .20, -.27, .05), (.3, .115, .15), .01, tru=True, k=.004)] + [ongcong([(s * .20 - e, y, .04), (s * .20, y, z), (s * .20 + e, y, .04)], .0145, xuong=X, **kim()) for e, y, z in ((.085, -.150, .135), (.10, -.065, .150))], .0095, 1300, toida=1700))
    G["chan"] = khuat(gop(M), .22, .55)
    # ---- mũ
    L, mem = C["mu"](kim, son, ng)
    for k in L + mem: k.xuong = "dau"
    M = [noi_(L, C.get("mub", .0080), 4400, toida=5800)] + ([noi_(mem, .013, 2600, .007, 3200)] if mem else []); G["mu"] = khuat(gop(M), .25, .5)
    # ---- áo choàng
    M = []; kieu = C["ao"]; T1, T2 = V3(*C["trong"]), V3(*C["trong"]) * .6
    def tam_ao(f, nu, nw, vien=.05): q = dt(mat_cong(f, nu, nw, lambda P, N, u, w: tron(np.where((N[:, 1] > 0)[:, None], tron(tron(V1, V2, u), KL, van(P, u, w)), tron(T1, T2, u)), KL, np.maximum(ss(.945, .965, u), ss(1 - vien, 1 - vien * .6, np.abs(w - .5) * 2))), bong=.4, vien=.9, day=.020), VAI_, .4); z = q["v"][:, 2]; k1, k2 = ss(1.20, .95, z), ss(.76, .50, z); q["x"] = {"choang1": 1 - k1, "choang2": k1 * (1 - k2), "choang3": k1 * k2}; return q
    if kieu == "lien" or kieu == "en":      # liền một tấm; en: xẻ sâu đuôi én
        xe = .55 if kieu == "en" else .10
        def ao(u, w): a = (w - .5) * 2; g = np.abs(a); nep = .032 * np.cos(a * 13) * ss(.05, .5, u) * (.4 + u); return np.stack([a * (.30 + .30 * u + .06 * np.sin(u * 3)), .165 + .10 * (1 - g ** 2) + .24 * u ** .9 - .09 * g ** 2 * (1 - u) + nep, 1.60 - .05 * g ** 2 - (1.38 - .16 * g - xe * np.maximum(0, 1 - g * 2.6)) * u], 1)
        M.append(tam_ao(ao, 42, 50))
    elif kieu == "doi":      # hai dải lụa dài
        for s in (1, -1): M.append(tam_ao(lambda u, w, s=s: np.stack([s * (.17 + .22 * u) + (w - .5) * (.20 + .14 * u) + .05 * np.sin(u * 6 + s), .20 + .30 * u + .05 * np.sin(u * 7 + s * 2) + .02 * np.cos(w * 12), 1.60 - 1.42 * u], 1), 40, 14, .12))
    elif kieu == "long":      # áo lông xếp năm hàng
        Q = [((sin(a) * (.20 + .07 * j), .13 + .055 * j + .09 * cos(a), 1.60 - .235 * j), (sin(a) * (.26 + .10 * j), .24 + .10 * j, -1), .40, .085, V1, V2, .04) for j in range(5) for a in np.linspace(-1.35, 1.35, 9 + j)]
        q = long_ga(Q, 6, 3, LONG_, tuple(C.get("ao_sang", (0, 0, 0))), 0.); z = q["v"][:, 2]; k1, k2 = ss(1.20, .95, z), ss(.76, .50, z); q["x"] = {"choang1": 1 - k1, "choang2": k1 * (1 - k2), "choang3": k1 * k2}; M.append(q)
    elif kieu == "co":      # bốn lá cờ lệnh sau lưng, áo ngắn
        def ao(u, w): a = (w - .5) * 2; g = np.abs(a); return np.stack([a * (.30 + .18 * u), .165 + .10 * (1 - g ** 2) + .20 * u + .03 * np.cos(a * 12) * u, 1.60 - .05 * g ** 2 - .86 * u], 1)
        M.append(tam_ao(ao, 26, 40)); L = []
        for i, a in enumerate((-.95, -.38, .38, .95)):
            g, e = A(a * .16, .22, 1.40), A(a * .95, .42, 2.52 - abs(a) * .42); L += [ong([tuple(g), tuple(e)], .013, xuong="choang1", **kim()), tum(tuple(e), tuple(e + (e - g) * .13), .030, xuong="choang1", **kim())]; h = np.sign(a)
            def co(u, w, g=g, e=e, h=h): t = .42 + .54 * w; return (g + np.outer(t, e - g) + np.outer(u, A(h * .44, .10, -.10)) * (1 - .92 * np.abs(w - .5) * 2 * u)[:, None] + np.outer(.035 * np.sin(u * 7 + w * 3) * u, A(0, 1, 0))).astype(F)
            q = dt(mat_cong(co, 10, 10, lambda P, N, u, w: tron(tron(V1, V2, u), KL, np.maximum(ss(.12, .06, np.minimum(w, 1 - w)), ss(.10, .06, np.hypot((u - .32) * .8, w - .5)))), bong=.45, vien=.7, day=.012), VAI_, .4); M.append(gan_xuong(q, "choang1"))
        M.append(noi_(L, .0105, 1500))
    c1, c2 = (V3(*c) for c in C["co_long"]); r = np.random.RandomState(4); L = []
    for a in np.linspace(-1.35, 1.35, 15):
        for j in range(2): g = A(sin(a) * .235, .045 + cos(a) * .165, 1.60 - .03 * abs(a)); n = A(sin(a), cos(a) * .9, 0); L.append(tum(g + A(0, 0, .02), g + n * (.10 + .03 * r.rand()) + A(.03 * (r.rand() - .5), 0, .035 - .13 * j), .050, mau=lambda P, N: tron(c1, c2, np.clip((1.60 - P[:, 2]) * 5, 0, 1)), k=.02, xuong="choang1", bong=.45, vien=1, lop=LONG_))
    L += [bau((s * .215, -.095, 1.575), (.042, .030, .042), xuong="nguc", **kim()) for s in (1, -1)]; M.append(noi_(L, .0130, 3000, .008, 3800)); G["choang"] = khuat(gop(M), .3, .5); return G

# ================================================================ mảnh dùng lại: vành mũ, chùm lông, cán binh khí, hoa văn vải
def vanh_mu(kim, z=.150, rx=.232, ry=.225): return [ongcong([LV(sin(a) * rx, .01 - cos(a) * ry, z + .03 * cos(a)) for a in np.linspace(-pi, pi, 25)], .0175, n=2, **kim())]
def chum(c1, c2, n=5, cao=.43, goc=(.10, .20)): c1, c2 = V3(*c1), V3(*c2); return [ongcong([LV(x * .25, *goc), LV(x * .9, goc[0] + .06 + abs(x) * .2, cao - abs(x) * .3), LV(x * 1.6, goc[0] + .24, cao + .04 - abs(x)), LV(x * 2., goc[0] + .40 + abs(x) * .3, cao - .19 - abs(x) * .8), LV(x * 2.1, goc[0] + .40, cao - .41 - abs(x))], [.038, .052, .048, .034, .003], mau=lambda P, N: tron(c1, c2, np.clip((P[:, 2] - 2.0) * 2.2 + .3 * fbm(P, 9, 2), 0, 1)), k=.022, bong=.45, vien=1, lop=LONG_) for x in np.linspace(-.1, .1, n)]
TAY = lambda s: A(s * .545, -.055, .715)      # lòng bàn tay; binh khí nằm dọc y, mũi về phía trước (-y)
def can_(s, y0, y1, r, **o): t = TAY(s); return ong([tuple(t + A(0, y0, 0)), tuple(t + A(0, y1, 0))], r, **o)
def luoi_dao(s, D, r, bep=(1, 0, 0), dep=3.2, **o): t = TAY(s); return ongcong([tuple(t + A(*d)) for d in D], r, dep=(bep, dep), **o)
o_soc = lambda n=9, r=.12: lambda P, u, w: ss(r + .06, r, np.abs(np.mod(u * n + .8 * np.abs(w - .5), 1) - .5))
o_vay_ = lambda n=16: lambda P, u, w: .8 * ss(.10, .02, np.abs(np.hypot(np.mod(w * n + .5 * np.mod(np.floor(u * n), 2), 1) - .5, np.mod(u * n, 1)) - .52))
o_may = lambda P, u, w: ss(.10, .04, np.abs(np.sin(u * 13 + 2.2 * np.sin(w * 11)) * .5 + .5 * np.sin(w * 9 + u * 5)))
o_sao = lambda P, u, w: ss(.16, .10, np.hypot(np.mod(w * 6 + .5 * np.mod(np.floor(u * 7), 2), 1) - .5, np.mod(u * 7, 1) - .5))
o_lua = lambda P, u, w: ss(.0, .10, u - .70 - .14 * np.sin(w * 30) - .06 * np.sin(w * 67))
VANG_ = dict(kl=(1., .76, .28), kl2=(.72, .44, .12)); BAC_ = dict(kl=(.86, .90, .98), kl2=(.46, .52, .66)); DONG_ = dict(kl=(.90, .56, .26), kl2=(.52, .28, .12))

# ================================================================ từng con
def suu():      # đại lực: giáp sắt đen đồng đỏ, vai sừng, búa đá
    m, mb = long_mau((.34, .33, .42), (.20, .19, .26), (.50, .47, .52)); G = {"nguoi": than_nguoi(m, mb, quan_((.16, .10, .08), (.32, .19, .12)), dau_thu(TY_.trau, (0, -.93, 1.23), 1.06, .10), co=1.20, kieu="guoc", mong=(.13, .11, .12), duoi=duoi_(D_THUONG, [.045, .030, .024], m, (.05, 1.1, (.10, .08, .11))))}
    def bua(kim, son, ng): t = TAY(1); return {"tay+": ([can_(1, .62, -.95, .026, mau=(.30, .17, .10), bong=.6, lop=GO_, k=.004), hop(tuple(t + A(0, -.92, 0)), (.125, .125, .235), .03, **son(k=.01))] + [hop(tuple(t + A(0, -.92, z)), (.140, .140, .035), .014, **kim(k=.006)) for z in (-.215, .215, 0)] + [bau(tuple(t + A(x, y - .92, 0)), (.045, .045, .045), **ng()) for x, y in ((.135, 0), (-.135, 0), (0, -.135))] + [vanh(tuple(t + A(0, y, 0)), .032, .012, R=(pi / 2, 0, 0), **kim(k=.004)) for y in (.58, .20, -.18, -.68)], 4200)}
    mu = lambda kim, son, ng: (vanh_mu(kim, .165, .215, .21) + [ongcong([LV(0, -.20, .17), LV(0, -.235, .25), LV(0, -.20, .37)], [.050, .040, .003], dep=((0, 1, 0), 1.9), **kim()), bau(LV(0, -.232, .215), (.030, .022, .040), **ng())] + [ongcong([LV(s * .07, -.19, .18), LV(s * .11, -.20, .24), LV(s * .12, -.18, .31)], [.032, .026, .002], dep=((0, 1, 0), 1.8), **kim()) for s in (1, -1)], chum((.30, .16, .06), (.92, .56, .20), 3, .36))
    return {**G, **bo_giap(dict(**DONG_, son=(.17, .16, .20), son2=(.30, .20, .16), ngoc=(1, .62, .20), ngs=(.8, .42, .06), nguc="dau", vai="sung", sung=1, ao="lien", mu=mu, vk=bua, vai_ao=(.42, .22, .12), vai_ao2=(.24, .12, .08), trong=(.60, .34, .14), hoa=o_soc(7), co_long=((.36, .30, .30), (.18, .14, .16)), gai_tay=False, gai_chan=1))}
def thin():      # long vương: vảy ngọc, giáp vảy bạc, trường thương nước
    L1, L2, BG = (.12, .54, .66), (.05, .30, .48), (1, .92, .70); nn = loang_(L2, L1, 5., 1, .6); vs = lambda P: ss(.42, .52, np.abs(np.mod(P[:, 2] * 26 + .5 * np.mod(np.floor(P[:, 0] * 30), 2), 1) - .5)); m = lambda P, N: tron(nn(P, N), V3(.45, .92, .94), vs(P) * .55); mb = lambda P, N: tron(m(P, N), tron(V3(*BG), V3(.86, .66, .40), ss(.36, .48, np.abs(np.mod(P[:, 2] * 15, 1) - .5))), ss(-.15, -.55, N[:, 1]) * ss(.20, .14, np.abs(P[:, 0])))
    G = {"nguoi": than_nguoi(m, mb, quan_((.05, .12, .24), (.10, .26, .42)), dau_thu(TY_.rong, (0, -.30, .05), .47, .16, p=(0, .02, .02), gap=(.10, .72, .35)), co=1.06, mong=(1, .84, .42), lop=VAY, duoi=duoi_([(0, .14, .98), (.0, .36, .74), (.06, .56, .58), (.14, .76, .56), (.20, .94, .68), (.20, 1.02, .88)], [.085, .060, .030], m, (.055, 1.5, (.80, .96, 1)), VAY))}
    def thuong(kim, son, ng): t = TAY(1); return {"tay+": ([can_(1, .85, -1.05, .022, mau=(.10, .22, .40), bong=.8, lop=MEN, k=.004), luoi_dao(1, [(0, -1.02, 0), (0, -1.22, 0), (0, -1.50, 0)], [.050, .072, .003], **kim(k=.01)), bau(tuple(t + A(0, -1.03, 0)), (.050, .060, .050), **ng())] + [luoi_dao(1, [(0, -1.02, 0), (0, -1.12, z * .13), (0, -1.30, z * .17)], [.030, .032, .002], **kim(k=.01)) for z in (1, -1)] + [ongcong([tuple(t + A(sin(a) * .034, .7 - a * .125, cos(a) * .034)) for a in np.linspace(0, 13, 40)], .010, n=2, **kim(k=.003))], 3800)}
    mu = lambda kim, son, ng: ([ongcong([LV(x * .20, -.16 + abs(x) * .10, .17), LV(x * .24, -.17 + abs(x) * .12, .30 - abs(x) * .06), LV(x * .27, -.12 + abs(x) * .16, .44 - abs(x) * .16)], [.034, .028, .002], dep=((0, 1, 0), 1.8), **kim()) for x in (-1, -.5, 0, .5, 1)] + [ongcong([LV(sin(a) * .22, .01 - cos(a) * .19, .16) for a in np.linspace(-1.9, 1.9, 17)], .020, n=2, **kim()), bau(LV(0, -.185, .21), (.034, .026, .040), **ng())], [])
    return {**G, **bo_giap(dict(**BAC_, son=(.10, .34, .56), son2=(.05, .18, .36), ngoc=(.45, .92, 1), ngs=(.18, .62, .8), nguc="vay", vai="may", ao="en", mu=mu, vk=thuong, vai_ao=(.12, .42, .62), vai_ao2=(.05, .18, .40), trong=(.86, .94, 1), hoa=o_vay_(12), co_long=((.80, .96, 1), (.30, .72, .86)), mat_dai=False))}
def ti():      # xà vương: vảy lục, giáp tím than viền vàng, song kiếm lượn
    nn = loang_((.18, .42, .08), (.45, .72, .12), 5., 1, .6); m = lambda P, N: tron(nn(P, N), V3(.12, .28, .05), ss(.40, .50, np.abs(np.mod(P[:, 2] * 24 + .5 * np.mod(np.floor(P[:, 0] * 30), 2), 1) - .5)) * .8); mb = lambda P, N: tron(m(P, N), tron(V3(1, .92, .58), V3(.84, .66, .30), ss(.36, .48, np.abs(np.mod(P[:, 2] * 15, 1) - .5))), ss(-.15, -.55, N[:, 1]) * ss(.20, .14, np.abs(P[:, 0])))
    G = {"nguoi": than_nguoi(m, mb, quan_((.16, .08, .22), (.30, .14, .40)), dau_thu(TY_.ran, (0, -.18, .02), .62, .12, gap=(.02, .50, .45)), co=.98, mong=(.20, .10, .28), lop=VAY, duoi=duoi_([(0, .14, .98), (.02, .36, .70), (.10, .58, .44), (.26, .78, .30), (.42, .84, .36), (.46, .74, .48)], [.095, .070, .012], m, None, VAY))}
    kiem = lambda s, kim, ng: [can_(s, .16, -.10, .024, mau=(.24, .10, .30), bong=.7, lop=VAI_, k=.004), luoi_dao(s, [(0, -.10, 0), (0, -.30, .06), (0, -.50, -.05), (0, -.70, .05), (0, -.96, 0)], [.040, .044, .040, .032, .002], **kim(k=.006)), luoi_dao(s, [(0, -.10, -.12), (0, -.07, 0), (0, -.10, .12)], [.012, .030, .012], dep=1.2, **kim(k=.006)), bau(tuple(TAY(s) + A(0, .17, 0)), (.034, .034, .034), **ng())]
    mu = lambda kim, son, ng: ([ongcong([LV(sin(a) * .235, -.02 - cos(a) * .20, .13) for a in np.linspace(-1.7, 1.7, 17)], .018, n=2, **kim()), bau(LV(0, -.215, .20), (.030, .022, .048), **ng())] + [ongcong([LV(x * .19, -.17 + abs(x) * .10, .14), LV(x * .22, -.21 + abs(x) * .12, .24), LV(x * .16, -.23 + abs(x) * .1, .34 - abs(x) * .08), LV(x * .22, -.28 + abs(x) * .08, .38 - abs(x) * .08)], [.028, .024, .024, .004], **kim()) for x in (-1, -.5, .5, 1)] + [ongcong([LV(0, -.20, .24), LV(0, -.24, .36), LV(0, -.19, .46)], [.032, .026, .002], **kim())], [])
    return {**G, **bo_giap(dict(**VANG_, son=(.26, .11, .36), son2=(.13, .05, .20), ngoc=(.70, 1, .25), ngs=(.40, .75, .08), nguc="xoay", vai="canh", ao="doi", mu=mu, vk=lambda k, s, n: {"tay+": (kiem(1, k, n), 1900), "tay-": (kiem(-1, k, n), 1900)}, vkb=.0095, vai_ao=(.36, .16, .50), vai_ao2=(.16, .06, .26), trong=(.62, .80, .26), hoa=o_vay_(10), co_long=((.60, .80, .30), (.24, .42, .12)), mat_dai=False, ta=2))}
def ngo():      # hoả mã: bờm lửa, giáp trắng vàng, ngọn thương mặt trời
    m, mb = long_mau((.98, .80, .54), (.90, .58, .30), (1, .94, .82)); G = {"nguoi": than_nguoi(m, mb, quan_((.36, .10, .05), (.62, .20, .08)), dau_thu(TY_.ngua, (0, -.86, 1.54), 1.12, .22, p=(0, .02, -.01)), co=1.06, kieu="guoc", mong=(.40, .19, .10), duoi=duoi_([(0, .14, .98), (0, .34, 1.02), (0, .54, .90), (0, .66, .66), (0, .72, .40)], [.05, .10, .10, .02], lambda P, N: tron(V3(1, .80, .28), V3(1, .28, .05), ss(.5, 1.0, P[:, 2]))))}
    def thuong(kim, son, ng): t = TAY(1); return {"tay+": ([can_(1, .90, -1.05, .021, mau=(.62, .10, .05), bong=.8, lop=MEN, k=.004), luoi_dao(1, [(0, -1.05, 0), (0, -1.20, 0), (0, -1.56, 0)], [.036, .062, .002], **kim(k=.01)), vanh(tuple(t + A(0, -1.06, 0)), .105, .018, R=(0, pi / 2, 0), **kim(k=.006)), bau(tuple(t + A(0, -1.06, 0)), (.046, .055, .055), **ng())] + [tum(tuple(t + A(0, -1.06 + cos(a) * .10, sin(a) * .10)), tuple(t + A(0, -1.06 + cos(a) * .19, sin(a) * .19)), .022, **kim(k=.006)) for a in np.arange(8) * tau / 8], 3800)}
    mu = lambda kim, son, ng: ([ongcong([LV(sin(a) * .150, -.03 - cos(a) * .16, .13 + .02 * cos(a)) for a in np.linspace(-2.2, 2.2, 17)], .016, n=2, **kim()), hop(LV(0, -.21, .07), (.045, .016, .12), .014, R=(-.42, 0, 0), **son(k=.006)), bau(LV(0, -.195, .13), (.028, .024, .036), **ng())] + [ongcong([LV(x * .13, -.15 + abs(x) * .06, .15), LV(x * .22, -.15 + abs(x) * .08, .25), LV(x * .30, -.08 + abs(x) * .12, .38 - .10 * abs(x))], [.028, .026, .002], dep=((0, 1, 0), 1.7), **kim()) for x in (-1, -.5, 0, .5, 1)], [])
    return {**G, **bo_giap(dict(**VANG_, son=(.96, .90, .80), son2=(.90, .66, .42), ngoc=(1, .42, .08), ngs=(1, .34, .04), nguc="troi", vai="canh", ao="lien", mu=mu, vk=thuong, vai_ao=(.86, .16, .06), vai_ao2=(.98, .48, .10), trong=(1, .80, .34), hoa=o_lua, co_long=((1, .84, .36), (1, .34, .06)), mat_dai=False, gai_tay=False))}
def de_(): return TY_.de()
def mui():      # nguyệt dương: lông trắng, giáp bạc hồng, song nguyệt luân
    m, mb = long_mau((.94, .91, .88), (.76, .74, .80), (1, .97, .94)); G = {"nguoi": than_nguoi(m, mb, quan_((.16, .14, .26), (.34, .28, .46)), dau_thu(TY_.de, (0, -.88, 1.34), 1.14, .12), co=.98, kieu="guoc", mong=(.18, .15, .20), duoi=duoi_([(0, .14, 1.0), (0, .24, 1.03), (0, .32, 1.10)], [.06, .06, .02], m, (.045, .7, (1, 1, 1))))}
    nguyet = lambda s, kim, ng: [luoi_dao(s, [(0, .02 - cos(a) * .30, sin(a) * .30) for a in np.linspace(-2.5, 2.5, 13)], lambda u: .004 + .046 * sin(pi * u), dep=2.8, n=3, **kim(k=.006)), ong([tuple(TAY(s) + A(0, .22, -.19)), tuple(TAY(s) + A(0, .0, 0)), tuple(TAY(s) + A(0, .22, .19))], .017, mau=(.52, .28, .44), bong=.7, k=.006), bau(tuple(TAY(s) + A(0, -.28, 0)), (.034, .030, .030), **ng())]
    mu = lambda kim, son, ng: (vanh_mu(kim, .125, .190, .185) + [ongcong([LV(sin(a) * .095, -.175 + .02 * abs(sin(a)), .245 - cos(a) * .095) for a in np.linspace(-2.1, 2.1, 11)], lambda u: .003 + .022 * sin(pi * u), n=3, **kim()), bau(LV(0, -.185, .245), (.028, .022, .028), **ng())] + [ongcong([LV(s * .19, -.02, .12), LV(s * .23, .0, -.06), LV(s * .22, -.02, -.26)], [.010, .010, .010], **kim()) for s in (1, -1)] + [bau(LV(s * .22, -.02, -.29), (.020, .020, .038), **ng()) for s in (1, -1)], [])
    return {**G, **bo_giap(dict(**BAC_, son=(.80, .74, .86), son2=(.52, .42, .62), ngoc=(1, .52, .74), ngs=(.75, .22, .42), nguc="trang", vai="cau", ao="doi", mu=mu, vk=lambda k, s, n: {"tay+": (nguyet(1, k, n), 2100), "tay-": (nguyet(-1, k, n), 2100)}, vkb=.0100, vai_ao=(.78, .72, .94), vai_ao2=(.42, .34, .64), trong=(1, .66, .80), hoa=o_sao, co_long=((1, 1, 1), (.80, .78, .88)), mat_dai=False))}
def than():      # hầu vương: giáp vàng, cờ lệnh, lông trĩ, gậy như ý
    m, mb = long_mau((.80, .52, .24), (.54, .30, .13), (.96, .80, .58)); d = dict(bong=.45, vien=1, lop=LONG_, xuong="dau"); DA = (1, .74, .58)
    md = lambda P, N: (lambda q: tron(m(P, N), V3(*DA), ss(.012, -.012, np.minimum(np.minimum(kc(np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], 1), (.085, -.17, .045), (1.05, 1.3, .95)) - .108, kc(q, (0, -.20, -.10), (1.25, 1.2, 1)) - .125), 9)) * ss(-.02, -.08, q[:, 1])))(P - H0)
    L = [bau(LV(0, .02, .03), (.215, .215, .225), mau=md, k=.05, **d), bau(LV(0, -.165, -.085), (.135, .120, .095), mau=md, k=.05, **d), bau(LV(0, -.165, .115), (.165, .055, .034), mau=md, k=.03, **d)] + soi([bau(LV(.165, -.03, -.06), (.085, .12, .13), mau=md, k=.05, **d)] + [tum(LV(*p), LV(*q), .060, mau=m, k=.03, **d) for p, q in (((.18, .02, .0), (.33, .10, .06)), ((.18, .02, -.08), (.33, .10, -.10)), ((.15, .01, -.14), (.26, .06, -.27)), ((.10, .02, .19), (.16, .06, .33)))]) + [tum(LV(0, .02, .22), LV(0, .06, .36), .060, mau=m, k=.03, **d)]
    L += [bau(LV(0, -.155, -.175), (.105, .115, .046), mau=DA, k=.010, **{**d, "xuong": "ham"})]; ph = [net(luoi(L, .0135, 4200), L, .008, .09, 2, 5400)] + mat_than(LV(.082, -.215, .045), .050, .038, .30, (1, .88, .30), (1, .66, .10), .030, R=.014, mi=(.30, .10, .06), duoi=.6)
    ph.append(rieng([bau(LV(s * .024, -.285, -.050), (.013, .016, .011), mau=(.34, .12, .10), k=.004) for s in (1, -1)] + [bau(LV(0, -.268, -.045), (.045, .022, .024), mau=(.92, .58, .46), k=.01)], .007, 220, "dau", THIT)); ph += [rieng([ongcong([LV(s * .055, -.262, -.128), LV(s * .057, -.270, -.158), LV(s * .054, -.262, -.180)], [.014, .011, .002], mau=(1, .98, .9), bong=1, k=.002)], .006, 90, "dau", MEN) for s in (1, -1)] + [rieng([bau(LV(s * .225, .0, .02), (.032, .075, .088), R=(0, 0, s * .4), mau=(.96, .66, .52), k=.01), bau(LV(s * .245, -.03, .02), (.02, .045, .055), R=(0, 0, s * .4), k=.02, tru=True)], .0095, 380, "dau", THIT) for s in (1, -1)]
    G = {"nguoi": than_nguoi(m, mb, quan_((.58, .10, .06), (.84, .24, .10)), ph, co=.98, kieu="tron", duoi=duoi_([(0, .14, .98), (.02, .32, .80), (.05, .52, .76), (.10, .70, .90), (.15, .74, 1.12), (.17, .62, 1.24), (.17, .54, 1.16)], [.040, .034, .030], m))}
    def gay(kim, son, ng): t = TAY(1); return {"tay+": ([can_(1, .95, -1.05, .030, mau=(.66, .07, .05), bong=.95, lop=MEN, k=.004)] + [can_(1, a, b, .044, **kim(k=.01)) for a, b in ((.95, .70), (-.80, -1.05))] + [vanh(tuple(t + A(0, y, 0)), .044, .010, R=(pi / 2, 0, 0), **kim(k=.004)) for y in (.70, .82, .95, -.80, -.92, -1.05)] + [ongcong([tuple(t + A(sin(a) * .031, .65 - a * .085, cos(a) * .031)) for a in np.linspace(0, 16, 48)], .007, n=2, **kim(k=.003))], 3400)}
    def mu(kim, son, ng):
        L = [vanh(LV(0, .0, .120), .222, .018, R=(-.10, 0, 0), **kim())] + [ongcong([LV(s * .02, -.225, .13), LV(s * .10, -.25, .19), LV(s * .08, -.25, .28), LV(s * .025, -.24, .27)], [.022, .020, .015, .005], **kim()) for s in (1, -1)] + [bau(LV(0, -.232, .165), (.030, .024, .034), **ng())]
        return L, [ongcong([LV(s * .07, -.04, .20), LV(s * .16, .02, .52), LV(s * .32, .22, .86), LV(s * .46, .62, 1.00), LV(s * .52, 1.02, .82)], [.016, .022, .030, .034, .004], mau=lambda P, N: tron(V3(.80, .10, .06), V3(1, .80, .30), ss(.35, .5, np.abs(np.mod(kc(P, LV(0, 0, .2)) * 9, 1) - .5))), dep=((0, .5, .8), 2.2), k=.004, bong=.6, vien=1, lop=LONG_) for s in (1, -1)]
    return {**G, **bo_giap(dict(**VANG_, son=(.98, .66, .16), son2=(.80, .36, .08), ngoc=(1, .24, .10), ngs=(.8, .12, .03), nguc="vay", vai="may", ao="co", mu=mu, mub=.0095, vk=gay, vai_ao=(.86, .12, .06), vai_ao2=(.60, .05, .05), trong=(1, .78, .30), hoa=o_may, co_long=((1, .92, .74), (.92, .62, .28)), mat_dai=True, gai_tay=False))}
def dau():      # kim kê: mào lửa, áo lông vũ, song đao lông phượng
    DO, CA, VA = V3(.84, .16, .05), V3(1, .48, .10), V3(1, .84, .36); d = dict(bong=.45, vien=1, lop=LONG_, xuong="dau"); nn = loang_(tuple(DO), tuple(CA), 5., 1, .6); m = lambda P, N: tron(nn(P, N), VA, ss(.30, .48, np.abs(np.mod(P[:, 2] * 17 + 1.2 * np.abs(np.sin(P[:, 0] * 24)), 1) - .5)) * .5); mb = lambda P, N: tron(m(P, N), V3(1, .92, .68), ss(-.15, -.6, N[:, 1]) * .8); md = lambda P, N: tron(tron(CA, VA, ss(-.02, -.22, P[:, 2] - H0[2])), V3(1, .93, .72), ss(.02, .16, P[:, 2] - H0[2]) * .7)
    L = [bau(LV(0, .0, .03), (.190, .205, .205), mau=md, k=.05, **d), ong([LV(0, .02, -.05), LV(0, .04, -.24)], [.185, .225], mau=md, k=.08, **d)] + soi([tum(LV(sin(a) * .19, .03 - cos(a) * .17, -.10), LV(sin(a) * .31, .05 - cos(a) * .27, -.34), .062, mau=md, k=.02, **d) for a in (.35, .95, 1.6, 2.3, 2.9)]); ph = [net(luoi(L, .0135, 3800), L, .008, .09, 2, 4800)] + mat_than(LV(.128, -.145, .070), .044, .040, .55, (1, .92, .45), (1, .66, .12), .028, R=.013, mi=(.40, .06, .03), duoi=.7)
    ph += [rieng([ongcong([LV(0, -.16, .025), LV(0, -.30, .010), LV(0, -.41, -.075)], [.076, .052, .003], mau=(1, .78, .26), k=.004, bong=1)], .010, 420, "dau", MEN), rieng([ongcong([LV(0, -.15, -.050), LV(0, -.27, -.062), LV(0, -.335, -.075)], [.052, .032, .003], mau=(1, .62, .18), k=.004, bong=1)], .010, 240, "ham", MEN)] + [rieng([bau(LV(s * .040, -.185, -.145), (.034, .030, .075), mau=(.92, .10, .08), sang=(.18, .01, .0), k=.01, bong=.8)], .010, 220, "ham", THIT) for s in (1, -1)]
    ph.append(rieng([ongcong([LV(0, y, .19 + .03 * (y < .1)), LV(0, y - .02, .30 + h * .5), LV(0, y + .05, .30 + h)], [.052, .046, .004], dep=((1, 0, 0), 2.0), mau=lambda P, N: tron(V3(.90, .08, .06), V3(1, .56, .14), ss(2.15, 2.40, P[:, 2])), sang=(.30, .05, .01), k=.02, bong=.8) for y, h in ((-.12, .12), (-.04, .20), (.05, .24), (.14, .20), (.22, .12))], .0105, 900, "dau", THIT))
    Q = [((.03 * j, .16, 1.0), (.16 * j, .62 - .04 * abs(j), .62 - .10 * abs(j)), 1.05 - .08 * abs(j), .10, DO * .5 if j % 2 else V3(.05, .32, .36), VA if j % 2 else V3(.20, .80, .70), -.32) for j in (-3, -2, -1, 0, 1, 2, 3)]; q = long_ga(Q, 9, 3, LONG_, (.10, .04, .01), 0.); q.pop("x", None); y = q["v"][:, 1]; k1, k2 = ss(.36, .56, y), ss(.68, .90, y); q["x"] = {"duoi1": 1 - k1, "duoi2": k1 * (1 - k2), "duoi3": k1 * k2}; G = {"nguoi": than_nguoi(m, mb, quan_((.40, .06, .04), (.70, .16, .06)), ph, co=1.0, kieu="chim", mong=(1, .74, .24), them=[q])}
    dao = lambda s, kim, ng: [can_(s, .16, -.08, .022, mau=(.40, .08, .05), bong=.7, k=.004), bau(tuple(TAY(s) + A(0, -.10, 0)), (.036, .036, .050), **ng())] + [luoi_dao(s, [(0, -.10, 0), (0, -.42, e * .16), (0, -.88 + abs(e) * .16, e * .34)], [.030, .052, .002], mau=lambda P, N: tron(V3(1, .80, .30), V3(1, .30, .06), ss(-.5, -1.0, P[:, 1])), sang=(.22, .06, .0), bong=.9, lop=KIM, k=.012) for e in (-1, -.5, 0, .5, 1)]
    mu = lambda kim, son, ng: ([ongcong([LV(sin(a) * .200, .0 - cos(a) * .20, .125 + .02 * cos(a)) for a in np.linspace(-2.3, 2.3, 19)], .016, n=2, **kim()), bau(LV(0, -.205, .145), (.028, .020, .034), **ng())] + [ongcong([LV(s * .195, -.02 + .05 * i, .125), LV(s * (.28 + .01 * i), .05 + .07 * i, .17 + .03 * i), LV(s * (.33 + .01 * i), .16 + .09 * i, .30 + .05 * i)], [.024, .028, .002], dep=((0, 1, 0), 1.7), **kim()) for s in (1, -1) for i in range(3)], [])
    return {**G, **bo_giap(dict(**VANG_, son=(.74, .10, .06), son2=(.98, .40, .08), ngoc=(.30, .92, .78), ngs=(.08, .55, .42), nguc="troi", vai="canh", ao="long", ao_sang=(.12, .04, .01), mu=mu, vk=lambda k, s, n: {"tay+": (dao(1, k, n), 2400), "tay-": (dao(-1, k, n), 2400)}, vkb=.0100, vai_ao=(.86, .16, .05), vai_ao2=(1, .74, .24), trong=(1, .62, .20), hoa=o_lua, co_long=((1, .88, .50), (1, .46, .10)), mat_dai=False, ta=2))}
def tuat():      # thần khuyển giữ cổng: giáp đá xanh, khiên cổng thành, đại kích
    m, mb = long_mau((.40, .46, .62), (.22, .26, .40), (.82, .88, 1)); G = {"nguoi": than_nguoi(m, mb, quan_((.10, .13, .22), (.20, .26, .38)), dau_thu(TY_.cho, (0, -.90, 1.33), 1.20, .10, gap=(.06, .38, .95)), co=1.10, mong=(.12, .11, .14), duoi=duoi_(D_THUONG, [.055, .085, .070, .02], lambda P, N: tron(m(P, N), V3(.86, .92, 1), ss(.86, .96, P[:, 2]) * ss(.6, .7, P[:, 1]))))}
    def kich(kim, son, ng):
        t, k = TAY(1), TAY(-1) + A(-.075, -.06, .03); L = [can_(1, .85, -1.05, .024, mau=(.16, .20, .32), bong=.8, lop=MEN, k=.004), luoi_dao(1, [(0, -1.02, 0), (0, -1.18, 0), (0, -1.46, 0)], [.040, .058, .002], **kim(k=.01)), luoi_dao(1, [(0, -1.30, .16), (0, -1.10, .22), (0, -.92, .15)], [.003, .050, .003], **kim(k=.006)), bau(tuple(t + A(0, -1.02, 0)), (.042, .050, .042), **ng())] + [ong([tuple(t + A(0, y, .03)), tuple(t + A(0, y, .19))], .014, **kim(k=.004)) for y in (-1.16, -1.03)]
        K = [bau(tuple(k), (.045, .30, .36), **son(k=.01)), vanh(tuple(k), 1, .024, **kim()) if 0 else ongcong([tuple(k + A(0, cos(a) * .30, sin(a) * .36)) for a in np.arange(25) * tau / 24], .024, n=2, **kim())] + mat_na(tuple(k + A(-.05, 0, 0)), .46, (0, 0, -pi / 2), None) + [bau(tuple(k + A(-.03, cos(a) * .22, sin(a) * .27)), (.022, .022, .022), **ng()) for a in np.arange(6) * tau / 6 + .5]; return {"tay+": (L, 3000), "tay-": (K, 3800)}
    mu = lambda kim, son, ng: (vanh_mu(kim, .135, .205, .200) + [ongcong([LV(0, -.21, .10), LV(0, -.225, .20), LV(0, -.13, .33), LV(0, .05, .38), LV(0, .20, .30)], [.028, .036, .040, .036, .006], dep=((1, 0, 0), 1.8), **kim()), bau(LV(0, -.232, .165), (.028, .022, .036), **ng())], chum((.12, .22, .50), (.60, .84, 1), 3, .44, (.12, .28)))
    return {**G, **bo_giap(dict(**BAC_, son=(.20, .27, .42), son2=(.36, .44, .58), ngoc=(.45, .84, 1), ngs=(.12, .52, .9), nguc="dau", vai="ngoi", ao="lien", mu=mu, vk=kich, vai_ao=(.16, .24, .46), vai_ao2=(.08, .10, .24), trong=(.62, .80, .96), hoa=o_may, co_long=((.90, .95, 1), (.46, .58, .80)), mat_vai=1, gai_chan=1))}
def hoi():      # nguyên soái lò gốm: bụng phệ, giáp đất nung nứt lửa, đinh ba chín răng
    m, mb = long_mau((.66, .32, .25), (.42, .17, .15), (.90, .60, .44)); nut = lambda P, N: tron(tron(V3(.50, .20, .12), V3(.30, .11, .08), np.clip(fbm(P, 6, 3) * 1.2 - .2, 0, 1)), V3(1, .52, .10), ss(.045, .015, o_vo(P, 11., 1)[0])) if "o_vo" in globals() else None
    G = {"nguoi": than_nguoi(m, mb, quan_((.18, .08, .10), (.36, .15, .14)), dau_thu(lambda: TY_.heo(True), (0, -.84, 1.10), .92, .06, gap=(.06, .36, .95)), co=1.24, kieu="guoc", mong=(.20, .10, .11), duoi=duoi_([(0, .14, 1.0), (.05, .24, 1.02), (.0, .30, 1.06), (-.05, .28, 1.02), (0, .34, 1.0)], [.030, .024, .012], m), them=None)}
    def ba(kim, son, ng): t = TAY(1); return {"tay+": ([can_(1, .85, -.98, .026, mau=(.26, .12, .08), bong=.6, lop=GO_, k=.004), hop(tuple(t + A(0, -1.0, 0)), (.045, .050, .27), .016, **kim(k=.01)), bau(tuple(t + A(-.0, -1.06, 0)), (.050, .040, .050), **ng())] + [ongcong([tuple(t + A(0, -1.0, z)), tuple(t + A(-.10, -1.05, z)), tuple(t + A(-.23, -1.02, z))], [.021, .019, .002], mau=lambda P, N: tron(V3(1, .84, .50), V3(1, .34, .08), ss(.42, .32, P[:, 0])), sang=(.18, .05, 0), bong=1, lop=KIM, k=.004) for z in np.linspace(-.245, .245, 9)] + [vanh(tuple(t + A(0, y, 0)), .034, .012, R=(pi / 2, 0, 0), **kim(k=.004)) for y in (.80, .30, -.30, -.85)], 3800)}
    mu = lambda kim, son, ng: (vanh_mu(kim, .165, .235, .225) + [ong([LV(0, .02, .21), LV(0, .02, .30)], [.13, .10], **son(k=.01)), vanh(LV(0, .02, .305), .105, .020, **kim()), bau(LV(0, -.235, .20), (.036, .024, .040), **ng())] + [ongcong([LV(s * .20, -.05, .17), LV(s * .30, -.03, .24), LV(s * .31, .02, .36)], [.030, .026, .002], **kim()) for s in (1, -1)], [ongcong([LV(sin(a) * .05, .02 + cos(a) * .05, .30), LV(sin(a) * .09, .05 + cos(a) * .08, .42), LV(sin(a) * .04, .12 + cos(a) * .05, .56 + .04 * (i % 2))], [.045, .042, .003], mau=lambda P, N: tron(V3(1, .82, .30), V3(1, .24, .04), ss(2.2, 2.45, P[:, 2])), sang=(.55, .18, .02), k=.02, lop=LONG_) for i, a in enumerate(np.arange(6) * tau / 6)])
    return {**G, **bo_giap(dict(**DONG_, son=(.48, .19, .12), son2=(.28, .10, .08), van=nut if "o_vo" in globals() else None, ngoc=(1, .46, .10), ngs=(1, .32, .04), nguc="dau", vai="cau", ao="lien", mu=mu, vk=ba, vai_ao=(.52, .16, .10), vai_ao2=(.24, .07, .07), trong=(1, .52, .16), hoa=o_lua, co_long=((1, .70, .26), (.72, .16, .06)), gai_chan=1))}
def ty():      # thử vương: áo choàng rách, giáp da đính vàng, song chuỷ thủ
    m, mb = long_mau((.62, .48, .40), (.40, .29, .26), (1, .90, .78)); G = {"nguoi": than_nguoi(m, mb, quan_((.14, .10, .20), (.28, .18, .34)), dau_thu(TY_.chuot, (0, -.88, 1.17), 1.00, .14), co=.92, mong=(1, .84, .74), duoi=duoi_([(0, .14, .98), (.02, .34, .72), (.08, .58, .52), (.20, .82, .50), (.34, 1.00, .66), (.36, 1.06, .92)], [.040, .030, .008], (1, .62, .58)))}
    dao = lambda s, kim, ng: [can_(s, .12, -.08, .022, mau=(.24, .14, .28), bong=.6, k=.004), luoi_dao(s, [(0, -.08, 0), (0, -.28, .02), (0, -.46, .09), (0, -.62, .22)], [.034, .046, .036, .002], **kim(k=.006)), luoi_dao(s, [(0, -.05, -.10), (0, -.08, 0), (0, -.05, .10)], [.010, .026, .010], dep=1.2, **kim(k=.006)), bau(tuple(TAY(s) + A(0, .13, 0)), (.030, .030, .030), **ng())]
    mu = lambda kim, son, ng: ([ongcong([LV(sin(a) * .205, -.02 - cos(a) * .20, .10) for a in np.linspace(-1.5, 1.5, 15)], .016, n=2, **kim()), bau(LV(0, -.225, .115), (.030, .020, .036), **ng())] + [ongcong([LV(s * .20, -.04, .10), LV(s * .235, .0, -.04), LV(s * .21, -.03, -.18)], [.018, .022, .004], dep=((0, 1, 0), 1.8), **kim()) for s in (1, -1)], [])
    return {**G, **bo_giap(dict(**VANG_, son=(.30, .18, .36), son2=(.17, .10, .22), ngoc=(1, .40, .44), ngs=(.8, .14, .16), nguc="xoay", vai="ngoi", ao="en", mu=mu, vk=lambda k, s, n: {"tay+": (dao(1, k, n), 1600), "tay-": (dao(-1, k, n), 1600)}, vkb=.0090, vai_ao=(.34, .18, .42), vai_ao2=(.16, .08, .22), trong=(1, .72, .30), hoa=o_sao, co_long=((.86, .74, .66), (.44, .32, .30)), mat_dai=False, ta=2))}
def mao():      # mặc liên: mèo mực, giáp huyền ngọc hoa sen, trường kiếm trăng
    a, b = (.13, .15, .24), (.05, .06, .12); m, mb = long_mau(a, b, (.22, .26, .38)); d = dict(bong=.55, vien=1, lop=LONG_, xuong="dau"); L = [bau(LV(0, .01, .02), (.225, .205, .200), mau=m, k=.05, **d), bau(LV(0, -.155, -.075), (.095, .090, .070), mau=mb, k=.045, **d), bau(LV(0, -.14, .06), (.055, .09, .06), mau=m, k=.04, **d)] + soi([bau(LV(.045, -.215, -.080), (.055, .046, .046), mau=(.26, .30, .42), k=.02, **d), bau(LV(.135, -.06, -.07), (.09, .11, .09), mau=m, k=.05, **d), bau(LV(.095, -.165, .105), (.085, .045, .026), R=(0, -.25, 0), mau=m, k=.03, **d)] + [tum(LV(.17, .0, z), LV(.30, .06, z - .07 + e), .052, mau=m, k=.03, **d) for z, e in ((-.03, .04), (-.09, 0), (-.14, -.06))]) + [bau(LV(0, -.140, -.150), (.078, .095, .036), mau=(.24, .28, .40), k=.010, **{**d, "xuong": "ham"})]
    ph = [net(luoi(L, .0130, 4400), L, .008, .09, 2, 5400)] + mat_than(LV(.098, -.178, .035), .058, .050, .42, (.35, 1, .82), (.12, .80, .58), .036, R=.012, mi=(.02, .02, .05), duoi=.8, kieu=1); ph.append(rieng([bau(LV(0, -.262, -.045), (.026, .018, .016), mau=(1, .56, .66), bong=1, k=.006)], .006, 150, "dau", THIT))
    for s in (1, -1):
        ph += [rieng([ongcong([LV(s * .115, .03, .14), LV(s * .175, .03, .28), LV(s * .20, .02, .41)], [.095, .064, .004], dep=((0, 1, 0), 2.1), mau=lambda P, N: tron(V3(*a), V3(.90, .50, .62), ss(-.1, -.5, N[:, 1]) * ss(2.27, 2.20, P[:, 2])), k=.01, **{k: v for k, v in d.items() if k != "xuong"})], .0095, 520, "dau")] + [rieng([ongcong([LV(s * .035, -.248, -.112), LV(s * .036, -.255, -.138), LV(s * .034, -.250, -.156)], [.010, .008, .001], mau=(1, 1, .96), bong=1, k=.002)], .0055, 60, "dau", MEN)] + [rieng([ongcong([LV(s * .08, -.235, -.07 - .016 * i), LV(s * .21, -.265, -.045 - .035 * i), LV(s * .34, -.21, -.03 - .06 * i)], [.005, .004, .001], mau=(.85, .95, 1), k=.001)], .0045, 60, "dau", 0) for i in range(3)]
    G = {"nguoi": than_nguoi(m, mb, quan_((.05, .10, .16), (.09, .20, .28)), ph, co=.94, mong=(.80, .95, 1), duoi=duoi_([(0, .14, .98), (.02, .34, .80), (.05, .54, .78), (.10, .70, .96), (.15, .72, 1.20), (.13, .62, 1.36)], [.044, .040, .024], m))}
    kiem = lambda kim, son, ng: {"tay+": ([can_(1, .30, -.10, .022, mau=(.08, .20, .26), bong=.7, lop=VAI_, k=.004), luoi_dao(1, [(0, -.12, 0), (0, -.55, .03), (0, -1.02, .12), (0, -1.36, .28)], [.032, .040, .034, .002], mau=lambda P, N: tron(V3(.90, .97, 1), V3(.36, .96, .82), ss(-.3, -1.3, P[:, 1])), sang=(.05, .20, .16), bong=1, lop=KIM, k=.006)] + [bau(tuple(TAY(1) + A(sin(t) * .055, -.11, cos(t) * .055)), (.026, .012, .038), R=(0, t, 0), **kim(k=.006)) for t in np.arange(6) * tau / 6] + [bau(tuple(TAY(1) + A(0, .31, 0)), (.028, .028, .028), **ng())], 2600)}
    mu = lambda kim, son, ng: ([ongcong([LV(sin(t) * .205, -.0 - cos(t) * .195, .125) for t in np.linspace(-1.9, 1.9, 17)], .015, n=2, **kim())] + [bau(LV(sin(t) * .045, -.205, .175 + cos(t) * .045), (.019, .014, .040), R=(0, t, 0), **kim(k=.004)) for t in np.arange(8) * tau / 8] + [bau(LV(0, -.216, .175), (.024, .018, .024), **ng())], [ongcong([LV(s * .03, .10, .20), LV(s * .10, .26, .24), LV(s * .15, .42, .04), LV(s * .20, .50, -.24)], [.022, .036, .034, .004], dep=((0, .6, .8), 2.2), mau=(.30, .86, .74), k=.006, bong=.5, vien=1, lop=VAI_) for s in (1, -1)])
    return {**G, **bo_giap(dict(**BAC_, son=(.07, .20, .26), son2=(.04, .09, .15), ngoc=(.36, 1, .82), ngs=(.12, .80, .58), nguc="sen", vai="canh", ao="en", mu=mu, vk=kiem, vkb=.0095, vai_ao=(.06, .12, .20), vai_ao2=(.05, .26, .30), trong=(.36, .88, .76), hoa=o_sao, co_long=((.24, .30, .42), (.08, .10, .18)), mat_dai=False, gai_tay=False))}
CON_ = dict(ty=ty, suu=suu, mao=mao, thin=thin, ti=ti, ngo=ngo, mui=mui, than=than, dau=dau, tuat=tuat, hoi=hoi)
