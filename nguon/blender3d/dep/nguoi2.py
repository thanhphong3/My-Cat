# bộ nặn người (exec sau nghe.py, canh.py): thân có vai, ngực, nếp áo; tay chân có bắp; đồ mặc bám sát mặt da; người quần chúng một khối.
# Khung xương theo nguoi() trong giap3d.js: gốc thân ở hông, vai (±.33·beo, 0, .64), cổ .88; tay trên dài .33, tay dưới tới bàn tay -.36; đùi dài .42, bàn chân -.425.
def vai2(c, s=0, k=.62, tan=4.5):
    """màu vải: khe nếp sậm, mặt trên sáng"""
    c = np.array(c, F); return lambda P, N, *a: tron(c * k, np.clip(c * 1.10 + .02, 0, 1), np.clip(.52 + .34 * N[:, 2] - .10 * N[:, 1] + .55 * (fbm(P, tan, s) - .5), 0, 1))
def da2(c, hong=(1.0, .72, .66)):
    c = np.array(c, F); return lambda P, N, *a: tron(c * np.array((.80, .70, .70), F), np.clip(c * 1.03, 0, 1), np.clip(.60 + .36 * N[:, 2] - .16 * N[:, 1], 0, 1))
def kim_(a=(.66, .40, .12), b=(1, .84, .42)): return dict(mau=lambda P, N, *q: tron(V3(*a), V3(*b), np.clip(.50 + .50 * N[:, 2] - .12 * N[:, 1], 0, 1)), lop=KIM, tso=.6, bong=1, vien=.8)
KV2 = kim_()
def chams_(L, a, z, off=0., R=1.2):
    """bắn cả loạt tia từ ngoài vào trục: điểm trên mặt khối theo hướng a (0 là trước mặt), độ cao z, nhô ra off. Lấy mẫu thô rồi chia đôi khoảng"""
    a, z, off = np.broadcast_arrays(np.asarray(a, F), np.asarray(z, F), np.asarray(off, F)); a, z, off = a.ravel(), z.ravel(), off.ravel(); d = np.stack([np.sin(a), -np.cos(a), 0 * a], 1); o = np.stack([0 * z, 0 * z, z], 1); T = np.linspace(R, 0, 49, dtype=F); P = (o[:, None] + T[None, :, None] * d[:, None]).reshape(-1, 3); f = truong(L, P).reshape(len(a), -1) < 0; co = f.any(1); k = np.maximum(f.argmax(1), 1); hi, lo = T[k - 1].copy(), T[k].copy()
    for _ in range(6): m = (hi + lo) / 2; g = truong(L, o + m[:, None] * d) < 0; lo = np.where(g, m, lo); hi = np.where(g, hi, m)
    return np.where(co[:, None], o + (lo + off)[:, None] * d, o).astype(F)
def cham_(L, a, z, off=0., **k): return tuple(float(x) for x in chams_(L, [a], [z], off, **k)[0])
def quan_(L, D, r, off=.0, n=5, **o): D = np.array(D, F); return ongcong([tuple(map(float, p)) for p in chams_(L, D[:, 0], D[:, 1], off)], r, n=n, **o)
def that_lung(L, z, rong, mau, off=.006, no=True, lop=None, ngh=0., **o):
    """đai quấn quanh bụng: bề mặt bám theo thân, có gờ trên dưới"""
    A_ = np.linspace(-pi, pi, 73); H = np.array((-1, -.5, 0, .5, 1))[:, None]; K = chams_(L, A_[None], z + H * rong / 2 + ngh * np.cos(A_)[None], off).reshape(5, 73, 3)
    def f(u, w): i = np.clip(u * 4, 0, 3.999); j = np.clip(w * 72, 0, 71.999); a, b = i.astype(int), j.astype(int); s, t = (i - a)[:, None], (j - b)[:, None]; return K[a, b] * (1 - s) * (1 - t) + K[a + 1, b] * s * (1 - t) + K[a, b + 1] * (1 - s) * t + K[a + 1, b + 1] * s * t + np.stack([np.sin((w - .5) * tau), -np.cos((w - .5) * tau), 0 * u], 1) * (.020 * np.maximum(np.sin(pi * u), 0) ** .5)[:, None]
    m = tam_(f, 8, 72, mau, lop or VAI_, .5, 0, .5, .6, **o); return m if (m["n"] * (m["v"] * A(1, 1, 0))).sum() > 0 else ngua_(m)
def ngua_(m): m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]; return m
def huong_ra(m, c=(0, 0, 0)): return m if (m["n"] * ((m["v"] - A(*c)) * A(1, 1, 0))).sum() > 0 else ngua_(m)
def vay2(z0, z1, r0, r1, mau, nep=14, bien=.020, dep=.84, day=.014, tu=-pi, den=pi, lop=None, nu=22, nw=None, loe=1.25, y0=0., rang=0., lung=0., e=(0, 0, 0), s=0):
    """váy, tà áo quanh thân: nếp sâu dần xuống gấu. mau(P, N, u, w): u 0 ở lưng, 1 ở gấu; rang: gấu răng cưa"""
    nw = nw or int(abs(den - tu) / tau * nep * 8) + 8
    def f(u, w):
        a = tu + (den - tu) * w; g = np.sin(a * nep + 1.1 * np.sin(a * 3 + s)); r = r0 + (r1 - r0) * u ** loe + bien * (.15 + .85 * u) * g + bien * .5 * u * np.sin(a * nep * .5 + s); return np.stack([np.sin(a) * r, y0 - np.cos(a) * r * dep, z0 + (z1 - z0) * u - rang * u ** 6 * np.abs(np.sin(a * nep * .5)) + lung * u * np.sin(a * 2 + s)], 1)
    def m(P, N, u, w): a = tu + (den - tu) * w; g = np.sin(a * nep + 1.1 * np.sin(a * 3 + s)); q = mau(P, N, u, w) if callable(mau) else np.tile(np.array(mau, F), (len(P), 1)); return np.clip(q * (.84 + .22 * g * (.3 + .7 * u))[:, None], 0, 1)
    return huong_ra(tam_(f, nu, nw, m, lop or VAI_, .5, day, .35, .6, e), (0, y0, 0))
def ta_(a0, a1, z0, z1, r0, r1, mau, vien=None, dep=.84, day=.016, lop=None, nhon=0., nep=2, bien=.008, e=(0, 0, 0)):
    """một tà vải, mảnh giáp thả trước, sau hay bên hông; vien: màu viền"""
    v = None if vien is None else np.array(vien, F)
    def f(u, w): x = (w - .5) * 2; a = a0 + (a1 - a0) * w; uu = u * (1 - nhon * np.abs(x) ** 1.5); r = r0 + (r1 - r0) * uu + bien * np.sin(x * pi * nep) * (.2 + uu); return np.stack([np.sin(a) * r, -np.cos(a) * r * dep, z0 + (z1 - z0) * uu], 1)
    def m(P, N, u, w):
        q = mau(P, N, u, w) if callable(mau) else np.tile(np.array(mau, F), (len(P), 1))
        return q if v is None else tron(q, v, np.maximum(ss(.90, .925, u), ss(.405, .425, np.abs(w - .5))))
    return huong_ra(tam_(f, 20, 22, m, lop or VAI_, .5, day, .4, .6, e))
def noi_(K):
    """nội suy song tuyến trên lưới điểm K[hàng, cột] theo (u, w)"""
    nh, nc = K.shape[0] - 1, K.shape[1] - 1
    def f(u, w): i = np.clip(u * nh, 0, nh - 1e-4); j = np.clip(w * nc, 0, nc - 1e-4); a, b = i.astype(int), j.astype(int); s, t = (i - a)[:, None], (j - b)[:, None]; return K[a, b] * (1 - s) * (1 - t) + K[a + 1, b] * s * (1 - t) + K[a, b + 1] * (1 - s) * t + K[a + 1, b + 1] * s * t
    return f
def mieng_(L, a0, a1, z0, z1, mau, off=.014, nu=30, nw=30, day=.010, lop=None, bong=.5):
    """tấm vải chữ nhật áp sát thân (bổ tử, yếm, tấm ngực); u từ trên xuống"""
    a, z = np.meshgrid(np.linspace(a0, a1, 15), np.linspace(z0, z1, 11)); K = chams_(L, a, z, off).reshape(11, 15, 3); K[1:-1] = (K[:-2] + 2 * K[1:-1] + K[2:]) / 4; K[:, 1:-1] = (K[:, :-2] + 2 * K[:, 1:-1] + K[:, 2:]) / 4
    return huong_ra(tam_(noi_(K), nu, nw, mau, lop or VAI_, .5, day, bong, .7))
def dai_(L, D, rong, mau, off=.006, day=.012, lop=None, n=60, vien=None, bong=.45, phong=.006):
    """dải vải dẹt chạy trên mặt thân theo các mốc (góc, cao): cổ áo, dây đeo. mau(P, N, u, w): u ngang dải, w dọc dải"""
    q = np.array(cong([(a * .24, 0, z) for a, z in D], max(4, n // (len(D) - 1))), F); d = np.gradient(q, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-6)[:, None]; v = np.stack([-d[:, 2], 0 * d[:, 0], d[:, 0]], 1); K = np.stack([chams_(L, (q + v * h * rong / 2)[:, 0] / .24, (q + v * h * rong / 2)[:, 2], off + phong * (1 - h * h)) for h in np.linspace(-1, 1, 5)], 0); ve = None if vien is None else np.array(vien, F)
    def m(P, N, u, w): c = mau(P, N, u, w) if callable(mau) and mau.__code__.co_argcount >= 4 and mau.__code__.co_varnames[2] == "u" else mau(P, N) if callable(mau) else np.tile(np.array(mau, F), (len(P), 1)); return c if ve is None else tron(c, ve, ss(.33, .37, np.abs(u - .5)))
    return huong_ra(tam_(noi_(K), 6, n, m, lop or VAI_, .5, day, bong, .8))
def banh(p, r, l, mau, lop=None, bong=.5, n=28, vat=.008, R=(0, pi / 2, 0), **o):
    """khúc trụ đầu phẳng, mép vát, tâm p, dọc trục x"""
    m = tienv([(0, -l / 2), (r - vat, -l / 2), (r, -l / 2 + vat), (r, l / 2 - vat), (r - vat, l / 2), (0, l / 2)], mau, (0, 0, 0), n, lop or GO_, bong=bong); return doi(m, p, R)
def day_lung(p, mau, l=.42, s=1, r=.030, no=True, **o):
    """nơ thắt lưng với hai dải thả"""
    x, y, z = p; d = dict(mau=mau, lop=VAI_, bong=.45, k=.008, **o); K = [bau((x, y, z), (.042, .034, .042), **d)]
    if no: K += [ongcong([(x, y, z), (x + q * .09, y - .02, z + .055), (x + q * .135, y - .01, z - .01), (x + q * .02, y - .01, z - .012)], [r * .7, r, r * .9, r * .5], dep=((0, 1, 0), 1.7), **d) for q in (1, -1)]
    K += [ongcong([(x, y, z), (x + q * .045, y - .035, z - l * .45), (x + q * .075 + .01, y - .015, z - l * (1 if q > 0 else .8))], [r * .7, r * 1.15, r * 1.25], dep=((0, 1, 0), 2.6), **d) for q in (1, -1)]; return luoi(K, .0115, 900)
# ---------------------------------------------------------------- thân
def than_khoi(beo=1., mau=None, co=.105, eo=1., nguc=1., vai=1., **o):
    """khối thân mặc áo: hông, eo, ngực, vai xuôi liền vào cơ cổ"""
    b = beo; d = dict(mau=mau, k=.07, **{**dict(lop=VAI_, bong=.3, vien=.7), **o}); return [bau((0, .015, .0), (.255 * b * eo, .205 * b * eo, .165), **d), bau((0, .005, .20), (.232 * b * eo, .182 * b * eo, .20), **d), bau((0, -.012, .47), (.285 * b, .205 * b * nguc, .215), **d), ong([(-.255 * b, .0, .630 * vai), (0, .012, .690), (.255 * b, .0, .630 * vai)], [.098, .118, .098], **{**d, "k": .075}), ong([(0, .015, .66), (0, .010, .80)], [.150, co], **{**d, "k": .075})]
def than_co(beo=1., mau=None, co=.13, lop=None, num=(.34, .36, .62), **o):
    """thân trần cơ bắp"""
    b = beo; d = dict(mau=mau, lop=lop or THIT, bong=.5, vien=.9, **o); e = {**d, "k": .030}
    L = [bau((0, .015, .02), (.225 * b, .175 * b, .15), k=.06, **d), bau((0, .01, .20), (.205 * b, .160 * b, .20), k=.06, **d), bau((0, .015, .48), (.275 * b, .185 * b, .215), k=.06, **d), ong([(-.27 * b, .01, .650), (0, .03, .715), (.27 * b, .01, .650)], [.100, .130, .100], k=.06, **d), ong([(0, .02, .68), (0, .01, .90)], [.16, co], k=.06, **d)]
    Q = [bau((.128 * b, -.130 * b, .525), (.150 * b, .085 * b, .108), R=(0, .18, .12), **e), bau((.245 * b, .030, .40), (.072, .130 * b, .185), R=(0, -.22, 0), **e), bau((.185 * b, -.085 * b, .215), (.062, .075, .135), R=(0, -.15, .3), **e), ong([(.05, -.085, .84), (.20 * b, -.10, .705)], [.022, .030], **e), bau((.115 * b, .150 * b, .55), (.115 * b, .075, .150), **e), bau((.070 * b, .150 * b, .28), (.055, .050, .18), **e)]
    Q += [bau((.055 * b, -.155 * b - .010 * i, z), (.054 * b, .040, .046), k=.014, **d) for i, z in enumerate((.375, .285, .190))] + [bau((.125 * b, -.195 * b, .470), (.014, .010, .014), k=.004, **{**d, "mau": num})] if num else []
    return L + soi(Q)
# ---------------------------------------------------------------- tay (gốc ở vai hoặc khuỷu, thõng theo -z)
def tt2(s, mau, k=1., co=False, buoc=.0125, tam=1700, lop=None, nep=.010, them=(), **o):
    d = dict(mau=mau, lop=lop or (THIT if co else VAI_), bong=.45 if co else .3, vien=.8, **o)
    L = [bau((s * .004, 0, -.015), (.118 * k, .115 * k, .125 * k), k=.05, **d), ong([(0, 0, -.02), (0, 0, -.18), (0, 0, -.345)], [.100 * k, .088 * k, .070 * k], k=.05, **d)]
    if co: L += [bau((0, -.034 * k, -.175), (.064 * k, .062 * k, .115), k=.025, **d), bau((s * .012, .040 * k, -.155), (.066 * k, .056 * k, .125), k=.025, **d)]
    g = None if co else (lambda P: nep * np.sin(P[:, 2] * 52 + 3.2 * np.sin(np.arctan2(P[:, 0], P[:, 1]) + s) + 4 * nhieu(P, 7., 2)) * ss(-.12, -.34, P[:, 2]))
    return gop([dung(L, buoc, tam, gai=g, lan=2, lmin=.008)] + list(them))
def td2(s, mau, da, k=1., co=True, nam=.9, lop=None, lopda=None, them=(), kb=1.12, **o):
    """cẳng tay thon, liền bàn tay"""
    d = dict(mau=mau, lop=lop or (THIT if co else VAI_), bong=.42, vien=.8, **o); L = [ong([(0, 0, .035), (0, 0, -.05)], [.066 * k, .074 * k], k=.04, **d), ong([(0, 0, -.05), (0, .002, -.19), (0, 0, -.315)], [.074 * k, .062 * k, .046 * k], k=.04, **d)]
    if co: L += [bau((s * .016, -.012, -.100), (.058 * k, .060 * k, .105), k=.03, **d)]
    g = None if co else (lambda P: .007 * np.sin(P[:, 2] * 60 + 3 * np.sin(np.arctan2(P[:, 0], P[:, 1])) + 4 * nhieu(P, 7., 5)))
    return gop([dung(L, .0112, 1500, gai=g, lan=2, lmin=.008), doi(ban_tay(s, da, nam, lopda or THIT), (0, 0, .345 * (kb * max(1, k ** .6) - 1)), None, kb * max(1, k ** .6))] + list(them))
def tay_rong(s, mau, da, trong=(.96, .90, .80), dai=.36, r=(.175, .235), vien=None, nam=.6, lopda=None, lop=None, nep=9, them=(), e=(0, 0, 0), k=1.):
    """ống tay áo thụng: miệng loe, nếp rủ, viền tay, lót trong khác màu"""
    v = None if vien is None else np.array(vien, F)
    def f(u, w): a = w * tau; g = np.sin(a * nep + 2 * np.sin(a)); q = ss(-.1, 1., u); rx = (.078 + (r[0] - .078) * q) * k; ry = (.078 + (r[1] - .078) * q) * k; n = .012 * g * u; xe = np.maximum(0, np.cos(a)); return np.stack([np.sin(a) * (rx + n), np.cos(a) * (ry + n) + .050 * q * k, .045 - (dai + .045) * u - .095 * q * xe ** 1.5], 1)
    def m(P, N, u, w): q = mau(P, N, u, w) if callable(mau) else np.tile(np.array(mau, F), (len(P), 1)); q = q * (.86 + .18 * np.sin(w * tau * nep + 2 * np.sin(w * tau)) * u)[:, None]; return np.clip(q if v is None else tron(q, v, ss(.845, .865, u)), 0, 1)
    ng = huong_ra(tam_(f, 20, nep * 7, m, lop or VAI_, .5, 0, .35, .7, e), (0, .03, 0)); tg = np.array(trong, F); t = tam_(lambda u, w: f(.30 + .70 * u, w) * A(.965, .965, 1) + A(0, .002, .004), 8, nep * 7, lambda P, N, u, w: tron(tg * .35, tg, u), lop or VAI_, .5, 0, .2, .5); t = ngua_(huong_ra(t, (0, .03, 0))); t["o"] = np.clip(.75 - .7 * np.tile(np.linspace(0, 1, 9)[:, None], (1, nep * 7 + 1)).ravel(), 0, .7).astype(F)
    d = dict(mau=da2(da), lop=lopda or THIT, bong=.42, k=.03); ct = luoi([ong([(0, 0, -.05), (0, 0, -.33)], [.060 * k, .046 * k], **d)], .013, 260); return gop([ng, t, ct, doi(ban_tay(s, da, nam, lopda or THIT), (0, 0, .345 * (1.12 * k - 1)), None, 1.12 * k)] + list(them))
def vong_tay(z=-.25, r=.066, day=.020, **o): return luoi([vanh((0, 0, z), r, day, k=.004, **(o or KV2)), vanh((0, 0, z + .030), r * 1.02, day * .5, k=.004, **(o or KV2)), vanh((0, 0, z - .030), r * .98, day * .5, k=.004, **(o or KV2))], .0085, 700)
def bao_tay(c, v=(1, .80, .36), k=1., z0=-.09, z1=-.30):
    """bao cổ tay giáp: loe về khuỷu, viền vàng, đinh tán"""
    def f(u, w): a = w * tau; z = z0 + (z1 - z0) * u; r = (.094 - .034 * u + .010 * ss(.12, .0, u) + .008 * ss(.9, 1, u)) * k; return np.stack([np.sin(a) * r, np.cos(a) * r, z + .030 * np.cos(a) * (1 - u)], 1)
    c, v = np.array(c, F), np.array(v, F); m = huong_ra(tam_(f, 12, 28, lambda P, N, u, w: tron(tron(c * .7, c * 1.1, np.clip(.5 + .5 * N[:, 2] - .3 * N[:, 1], 0, 1)), v, np.maximum(np.maximum(ss(.10, .07, u), ss(.90, .93, u)), ss(.022, .014, np.abs(w - .5)) * 1.)), KIM, .6, .012, 1, .8)); return m
# ---------------------------------------------------------------- chân
def dui2(mau, k=1., lop=None, nep=.009, co=False, rong=1., **o):
    d = dict(mau=mau, lop=lop or (THIT if co else VAI_), bong=.35, vien=.7, **o); L = [bau((0, .005, -.02), (.135 * k, .140 * k, .115), k=.05, **d), ong([(0, 0, -.02), (0, -.006, -.20), (0, 0, -.435)], [.130 * k, .118 * k * rong, .088 * k * rong], k=.05, **d)]
    return dung(L, .0140, 1300, gai=None if co else lambda P: nep * np.sin(P[:, 2] * 44 + 2.6 * np.sin(np.arctan2(P[:, 0], P[:, 1])) + 4 * nhieu(P, 6., 3)) * ss(-.10, -.38, P[:, 2]), lan=2, lmin=.009)
def cang2(mau, k=1., kieu="tran", da=(.95, .74, .60), cgiay=(.2, .15, .2), lop=None, them=(), lopda=None, cuon=None, rong=1., **o):
    """cẳng chân có bắp; kieu bàn chân: tran, giay, hai, ung (ủng cao cổ); cuon: màu xà cạp"""
    co = lop == THIT or lop == MA; d = dict(mau=mau, lop=lop or VAI_, bong=.35, vien=.7, **o); L = [bau((0, -.006, .0), (.084 * k, .086 * k, .075), k=.04, **d), ong([(0, 0, .0), (0, .016, -.15), (0, .008, -.30), (0, .004, -.38)], [.080 * k, .084 * k, .058 * k, .052 * k], k=.04, **d)]; M = [dung(L, .0122, 1200, lan=2, lmin=.009)]
    if cuon is not None: c = np.array(cuon, F); M.append(huong_ra(tam_(lambda u, w: np.stack([np.sin(w * tau) * (.076 * k + .018 * np.sin(u * pi * .9) + .006 * np.abs(np.sin((u * 7 + w) * pi))), np.cos(w * tau) * (.078 * k + .018 * np.sin(u * pi * .9) + .006 * np.abs(np.sin((u * 7 + w) * pi))) + .012, -.10 - .27 * u], 1), 42, 20, lambda P, N, u, w: tron(c * .62, c * 1.05, np.abs(np.sin((u * 7 + w) * pi)) ** .5), VAI_, .5, 0, .3, .6)))
    if kieu == "ung":
        g = dict(mau=vai2(cgiay, 3, .6), lop=VAI_, bong=.7, vien=.8); M.append(dung([ong([(0, .010, -.10), (0, .014, -.20), (0, .004, -.40)], [.100 * k, .096 * k, .076 * k], k=.03, **g), bau((0, -.080, -.428), (.086 * k, .140, .052), k=.05, **g), ongcong([(0, -.185, -.435), (0, -.245, -.415), (0, -.262, -.355)], [.045, .030, .008], k=.03, **g), vanh((0, .010, -.095), .096 * k, .016, k=.004, **KV2), bau((0, -.078, -.470), (.090 * k, .146, .020), mau=(.90, .82, .66), lop=VAI_, k=.004)], .0115, 1600, lan=1))
    else: M.append(ban_chan(kieu, cgiay, da, lopda or THIT))
    return gop(M + list(them))
# ---------------------------------------------------------------- áo mặc
def co_cheo(L, mau, vien=(1, .95, .84), z0=.80, z1=.10, r=.030, off=.004):
    """cổ áo giao lĩnh vắt chéo, hai lớp dải dẹt; vien: màu lớp áo lót ló ra"""
    M = []
    for s, c, q, k in ((-1, mau, .002, 1.), (1, mau, .012, 1.)):
        D = [(pi - s * .30, z0 + .035), (s * 1.9, z0 + .015), (s * 1.05, z0 - .035), (s * .50, z0 - .125), (s * .12, z0 - .25), (-s * .34, z0 - .42), (-s * .80, max(z1, z0 - .62))]
        M += [dai_(L, [(a + s * .0, z + r * .9) for a, z in D], r * 1.5, vai2(vien, 3, .8), off + q - .002, .008), dai_(L, D, r * 2.3, vai2(c, 3, .72), off + q, .012)]
    return gop(M)
def nut_ao(L, zs, mau=(1, .82, .36), a=0., r=.017): return luoi([k for z in zs for k in (bau(cham_(L, a, z, .006), (r, r * .8, r), mau=mau, bong=1, lop=KIM, k=.002), ongcong([cham_(L, a - .22, z, .004), cham_(L, a, z + .006, .008), cham_(L, a + .22, z, .004)], [.006, .010, .006], mau=mau, lop=VAI_, k=.002))], .0070, 170 * len(zs))
def giap_vai(c, v=(1, .80, .36), lop_=3, k=1., s=1, goc=(.0, 0, .0), vx=.30, tua=None):
    """giáp vai nhiều phiến chồng, viền vàng, gốc ở khớp vai bên phải (x dương), soi sang trái bằng doi"""
    M = []; c, v = np.array(c, F), np.array(v, F)
    for i in range(lop_):
        R = (.150 + .020 * i) * k; z = .085 - .070 * i * k; n0 = .05 + .035 * i
        def f(u, w, R=R, z=z, n0=n0, i=i): a = (w - .5) * 3.5 + pi / 2; q = u * (1.28 - .05 * i); rr = np.sin(q) * R; return np.stack([goc[0] + np.sin(a) * rr + .018 * i, goc[1] - np.cos(a) * rr * 1.02, goc[2] + z + np.cos(q) * R * .74 - R * .42 - .020 * np.abs(np.cos((w - .5) * 3.5)) * u], 1)
        M.append(huong_ra(tam_(f, 12, 34, lambda P, N, u, w: tron(tron(c * .62, np.clip(c * 1.12, 0, 1), np.clip(.45 + .5 * N[:, 2], 0, 1)), v, np.maximum(ss(.86, .89, u), ss(.47, .48, np.abs(w - .5)))), KIM, .6, .016, 1, .8), goc))
    M.append(luoi([bau((goc[0] + .035 * k, goc[1], goc[2] + .145 * k), (.046, .046, .030), k=.01, **KV2)], .011, 260))
    if tua is not None: M.append(luoi([ong([(goc[0] + sin(a) * .185 * k, goc[1] - cos(a) * .185 * k, goc[2] - .115 * k), (goc[0] + sin(a) * .200 * k, goc[1] - cos(a) * .200 * k, goc[2] - .205 * k)], [.014, .020], mau=tua, lop=VAI_, k=.004) for a in np.linspace(.25, 2.9, 9)], .0115, 700))
    m = gop(M); return m if s > 0 else doi(m, s=(-1, 1, 1))
def van_may(L, a, z, c, r=.085, off=.006, day=.0085, s=1, **o):
    """một cụm mây cuộn thêu nổi trên áo"""
    D = [(a + s * r * 4.2 * cos(t) * (1 - t / 9) * .62, z + r * sin(t) * (1 - t / 9)) for t in np.linspace(0, 7.0, 16)]; E = [(a - s * r * 2.6, z - r * .55), (a + s * r * 1.0, z - r * .75), (a + s * r * 3.4, z - r * .60)]; d = dict(mau=c, lop=VAI_, bong=.7, k=.002, **o); return [quan_(L, D, day, off, 3, **d), quan_(L, E, day * .9, off, 4, **d)]
# ---------------------------------------------------------------- mặt dữ dùng cho thần tướng
def dau_du(da, mat=(1., .80, .22), may=(.9, .3, .1), rang=True, k=1.):
    """đầu thần tướng: gò mày, mũi to, gò má, hàm bạnh, nanh; gốc ở cổ, mặt về -y"""
    m = da2(da); d = dict(mau=m, lop=THIT, bong=.5, vien=.9); L = [bau((0, .02, .400), (.352, .340, .345), k=.03, **d), bau((0, -.060, .235), (.300, .262, .195), k=.08, **d), bau((0, -.190, .090), (.170, .125, .085), k=.07, **d), ong([(0, .02, .12), (0, .02, -.08)], [.150, .155], k=.05, **d), ong([(0, -.325, .400), (0, -.372, .300)], [.032, .052], k=.03, **d), bau((0, -.385, .285), (.056, .046, .040), k=.02, **d)]
    L += soi([bau((.052, -.368, .278), (.034, .032, .028), k=.012, **d), ong([(.040, -.335, .462), (.150, -.325, .490), (.265, -.245, .520)], [.036, .046, .026], k=.022, **d), bau((.190, -.250, .270), (.090, .070, .056), k=.035, **d), bau((.345, .03, .330), (.045, .075, .105), R=(0, .12, .35), k=.02, **d), bau((.380, -.010, .330), (.022, .040, .068), k=.012, tru=True), bau((.145, -.305, .395), (.085, .050, .062), k=.030, tru=True)])
    M = [dung(L, .0120, 5600, lan=1, lmin=.012)]
    for s in (1, -1): p = (s * .142, -.262, .392); M += [mat9(p, .078, .066, .062, mat, 3, xoay=s * .40, lat=1), dt(luoi([mi_mat(p, .080, .066, s * .40, R=.016, a0=.05, a1=2.75, day=.09, s=s, mau=(.10, .06, .12), duoi=.2)], .0062, 280), 0), luoi(bom([((s * (.05 + .05 * i), -.372 + .012 * i * i * .5, .492 + .012 * i), (s * (.10 + .06 * i), -.392 + .016 * i * i * .5, .545 + .020 * i), (s * (.17 + .075 * i), -.345 + .030 * i, .590 + .040 * i)) for i in range(4)], .036, may, tuple(np.clip(np.array(may) * 1.25 + .12, 0, 1)), k=.012), .0088, 700)]
    M.append(luoi([ongcong([(-.120, -.292, .175), (-.055, -.322, .148), (0, -.328, .156), (.055, -.322, .148), (.120, -.292, .175)], [.010, .020, .024, .020, .010], mau=(.34, .08, .12), lop=THIT, k=.004)], .0066, 420))
    if rang: M.append(luoi(soi([ongcong([(.072, -.312, .140), (.080, -.348, .190), (.076, -.345, .236)], [.018, .014, .002], mau=(1, .97, .88), lop=MEN, bong=1, k=.002)]) + [bau((x, -.332, .158), (.014, .010, .014), mau=(1, .97, .88), lop=MEN, bong=1, k=.002) for x in (-.042, -.014, .014, .042)], .0062, 420))
    return gop(M)
# ---------------------------------------------------------------- người quần chúng: một khối, chừng bốn nghìn tam giác vì vẽ nhân bản
def quan_chung(tay=None, chan=None, ao=(.3, .4, .6), quan=(.26, .22, .28), da=(1, .82, .66), toc=(.12, .09, .10), z=(.46, .98, 1.22), ngoi=False, mieng=0, khan=None, non=None, toc_="ngan", vay=None, dai=(.84, .22, .16), yem=None, nghieng=0., rd=.235, gia=False, mat=(.30, .17, .09), nu=False, tam=2500, lech=(0, 0, 0)):
    """z: (hông, vai, tâm đầu). tay, chan: [đường bên phải, đường bên trái] các mốc; mieng: 0 mím, 1 cười, 2 há kêu"""
    h, v, zd = z; va = vai2(ao, 1, .66, 6.); X = lambda p: np.array(p, F) + np.array(lech, F); D = dict(mau=da2(da), lop=THIT, bong=.4, vien=.6); d = dict(mau=va, lop=VAI_, bong=.25, vien=.6); yd = -.01
    T = [bau(X((0, .01, h + .02)), (.170, .140, .115), k=.05, **d), bau(X((0, -.005, (h + v) / 2 + .03)), (.168, .134, (v - h) * .48), k=.05, **d), ong([X((-.130, 0, v - .065)), X((0, .01, v - .030)), X((.130, 0, v - .065))], [.060, .072, .060], k=.045, **d), ong([X((0, .005, v - .05)), X((0, 0, v + .06))], [.072, .062], k=.02, **D)]; L = list(T)
    tay = tay or [[(.175, 0, v - .07), (.245, -.03, v - .24), (.215, -.12, v - .40)], [(-.175, 0, v - .07), (-.245, -.03, v - .24), (-.215, -.12, v - .40)]]
    chan = chan or [[(.085, 0, h), (.092, -.015, h * .52), (.092, .01, .07)], [(-.085, 0, h), (-.092, -.015, h * .52), (-.092, .01, .07)]]
    for t in tay:
        a, b, c_ = (np.array(q, F) for q in (t[0], t[1], t[-1])); w = (c_ - b) / max(1e-3, float(np.linalg.norm(c_ - b))); L += [ongcong([a, b, c_ - w * .045], [.066, .058, .052], k=.014, **d), ong([c_ - w * .06, c_], [.036, .038], k=.008, **D), bau(c_ + w * .022, (.046, .040, .050), k=.010, **D), ong([c_ + w * .01, c_ + w * .02 + A(-.030 * np.sign(a[0]), -.032, .012)], [.018, .014], k=.008, **D)]
    q = dict(mau=vai2(quan, 2, .64, 6.), lop=VAI_, bong=.25, vien=.6)
    for t in chan: a, b, c_ = (np.array(q_, F) for q_ in t); L += [ongcong([a, b, c_ + A(0, 0, .055)], [.098, .078, .062], k=.02, **q), ong([c_ + A(0, 0, .09), c_], [.042, .040], k=.010, **D), bau(c_ + A(0, -.048, -.028), (.052, .092, .038), k=.016, **D)]
    M = [luoi(L, .0195, tam, gai=lambda P: .0055 * np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 9 + P[:, 2] * 21 + 4 * nhieu(P, 5., 2)) * ss(v + .01, v - .10, P[:, 2]) * ss(.10, .22, P[:, 2]))]
    # áo: vạt cài, cổ, đai
    K = [quan_(T, [(a, h + .075) for a in np.linspace(-pi, pi, 15)], .020, .002, 3, mau=vai2(dai, 1, .7), lop=VAI_, k=.004), quan_(T, [(.05, v - .01), (.03, (h + v) / 2), (.0, h + .09)], .0095, .002, 3, mau=tuple(np.clip(np.array(ao) * 1.35 + .10, 0, 1)), lop=VAI_, k=.002), quan_(T, [(a, v + .012) for a in np.linspace(-pi, pi, 13)], .0155, .004, 3, mau=tuple(np.clip(np.array(ao) * 1.35 + .10, 0, 1)), lop=VAI_, k=.003)]
    if yem is not None: K += [quan_(T, [(-.55, v - .04), (-.18, v - .17), (.18, v - .17), (.55, v - .04)], .016, .003, 4, mau=yem, lop=VAI_, k=.003)]
    M.append(luoi(K, .0125, 760))
    if vay is None: vay = 0 if h < .25 else .07
    if vay: M.append(doi(vay2(h + .09, h - vay, .165, .165 + .42 * vay, vai2(ao, 2, .7, 6.), nep=9, bien=.014, dep=.86, day=.010, nu=8), X((0, 0, 0))))
    # đầu: má bầu, mũi, tai, mắt có tròng, mày, miệng
    hm = np.array(da, F); hong = lambda P, N: tron(tron(hm * A(.86, .78, .76), hm, np.clip(.62 + .4 * N[:, 2] - .2 * N[:, 1], 0, 1)), hm * A(1.0, .66, .62), np.exp(-(kc(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1), (.140, yd - .165, zd - .065), .048)) ** 2) * .65); f = {**D, "mau": hong}; r = rd
    H = [bau((0, yd, zd + .01), (r, r * .94, r * .94), k=.02, **f), bau((0, yd - .035, zd - .085), (r * .80, r * .74, r * .58), k=.05, **f), bau((0, yd - r * .97, zd - .045), (.020, .020, .017), k=.014, **f)] + soi([bau((r * .985, yd + .012, zd - .02), (.028, .040, .052), k=.012, **f)]); M.append(luoi(H, .0165, 1150))
    ym = yd - (rd - .235) * 1.02
    for s in (1, -1):
        p = (s * .088, ym - .186, zd + .012); M.append(mat9(p, .047, .060, .038, mat, 0, xoay=s * .38, lat=1, n=12)); M.append(luoi([mi_mat(p, .049, .061, s * .38, R=.0092, a0=.25, a1=2.9, day=.048, s=s, mau=(.08, .05, .06), duoi=.3)] + [ongcong([(s * .045, ym - .222, zd + .096 + .012 * (mieng == 2)), (s * .092, ym - .212, zd + .112 + .020 * (mieng == 2)), (s * .145, ym - .176, zd + .094 - .012 * (mieng == 2))], [.005, .0095, .004], mau=(.86, .85, .83) if gia else tuple(np.array(toc) * .9), k=.002, lop=LONG_)], .0078, 190))
    if mieng == 2: M.append(luoi([bau((0, ym - .205, zd - .118), (.036, .022, .034), mau=(.42, .08, .10), lop=THIT, k=.003), bau((0, ym - .215, zd - .136), (.022, .012, .013), mau=(.96, .50, .48), lop=THIT, k=.003)], .0085, 190))
    else: M.append(luoi([ongcong([(-.040, ym - .212, zd - .108 + .012 * mieng), (0, ym - .222, zd - .116), (.040, ym - .212, zd - .108 + .012 * mieng)], [.0035, .0078, .0035], mau=(.72, .24, .22), lop=THIT, k=.002)], .0065, 90))
    tc = np.array(toc, F); g = dict(mau=lambda P, N: tron(tc * .72, np.clip(tc * 1.5 + .05, 0, 1), np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 22 + P[:, 2] * 7), 0, 1) * np.clip(.5 + .55 * N[:, 2], 0, 1)), lop=LONG_, bong=.75, vien=.8)
    if toc_ != "troc":
        B = [bau((0, yd + .022, zd + .038), (r * 1.085, r * 1.06, r * 1.0), k=.01, **g), bau((0, yd - r * 1.02, zd - .080), (r * 1.16, r * .82, r * .92), k=.03, tru=True)]; B += [tum((x0, yd - .135, zd + .225), (x1, yd - .232 + abs(x1) * .32, zd + .075 + .05 * abs(x1)), .050, k=.014, **g) for x0, x1 in ((-.06, -.155), (-.02, -.065), (.05, .045), (.09, .145))]
        if toc_ == "bui": B += [bau((0, yd + .05, zd + .265), (.074, .074, .068), k=.008, **g), vanh((0, yd + .05, zd + .222), .044, .016, mau=dai, lop=VAI_, k=.003)]
        if toc_ == "traidao": B += soi([bau((.170, yd + .01, zd + .205), (.072, .072, .072), k=.006, **g), vanh((.145, yd + .01, zd + .165), .036, .014, mau=dai, lop=VAI_, k=.003)])
        if toc_ == "dai": B += [ong([(0, yd + .13, zd + .02), (0, yd + .19, zd - .20), (0, yd + .17, zd - .42)], [.17, .14, .05], dep=((0, 1, 0), 1.8), k=.04, **g)]
        M.append(luoi(B, .0165, 1150, gai=lambda P: .0045 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 20 + P[:, 2] * 8)))
    elif gia: M.append(luoi([bau((0, yd + .05, zd - .01), (r * 1.06, r * 1.0, r * .62), k=.01, **{**g, "mau": (.90, .89, .86)}), bau((0, yd - r * .9, zd - .03), (r * 1.3, r * 1.0, r), k=.02, tru=True)], .018, 500))
    if gia: M.append(luoi([ongcong([(0, yd - .190, zd - .150), (0, yd - .215, zd - .245), (0, yd - .190, zd - .350)], [.046, .044, .006], mau=(.92, .91, .88), lop=LONG_, k=.01)] + soi([ongcong([(.012, yd - .222, zd - .090), (.060, yd - .218, zd - .108), (.090, yd - .195, zd - .165)], [.012, .014, .003], mau=(.92, .91, .88), lop=LONG_, k=.006)]), .0105, 420))
    if khan is not None: M.append(luoi([vanh((0, yd + .004, zd + .105), r * 1.015, .024, R=(.14, 0, 0), mau=vai2(khan, 1, .7), lop=VAI_, k=.004), ongcong([(.03, yd + r * 1.03, zd + .10), (.07, yd + r * 1.28, zd + .03), (.06, yd + r * 1.25, zd - .09)], [.018, .026, .020], mau=vai2(khan, 1, .7), lop=VAI_, k=.006), ongcong([(-.01, yd + r * 1.03, zd + .10), (-.05, yd + r * 1.24, zd + .01), (-.08, yd + r * 1.18, zd - .06)], [.018, .024, .018], mau=vai2(khan, 1, .7), lop=VAI_, k=.006)], .0125, 620))
    if non is not None: M.append(non_qc(zd + .165, non, yd))
    return khuat(gop(M), .24, .45)
def non_qc(z, mau=(.95, .84, .58), y=0., R=.44, h=.27):
    a = np.array(mau, F); f = lambda u, w: np.stack([np.sin(w * tau) * R * (.012 + .988 * u), y - np.cos(w * tau) * R * (.012 + .988 * u), z + h * (1 - u ** .93)], 1); m = tam_(f, 16, 36, lambda P, N, u, w: tron(a * .66, a * 1.04, np.clip(.45 + .55 * np.abs(np.sin(u * pi * 9)) + .25 * np.sin(w * tau * 30), 0, 1)), ROM_ if "ROM_" in globals() else ROM, .5, 0, .35, .6); m = m if m["n"][:, 2].mean() > 0 else ngua_(m); q = tam_(lambda u, w: f(u, w) - A(0, 0, .014), 4, 30, lambda P, N, u, w: np.tile(a * .50, (len(P), 1)), ROM, .5, 0, .2, .4); q = q if q["n"][:, 2].mean() < 0 else ngua_(q); return gop([m, q])
def xem_(M, tep, **o):
    """chụp thử bằng Workbench"""
    import xem as X_m; X_m.xem([(m, p) for m, p in M], tep, **o)
