"""Mèo Mặc Liên (Nguyệt Ảnh dùng chung) và chuột Tý: một lưới da liền thân, bốn chân, bọc quanh khung xương mà web/khopmeo.js điều khiển."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nan import *
LT, LS, VAI, HONG = .235, .245, (.118, -.185, .5), (.175, .085, .225)
XUONG = ["than", "tren+", "duoi+", "ban+", "tren-", "duoi-", "ban-", "dui+", "cang+", "chan+", "dui-", "cang-", "chan-"]
LONG, SOFT, TAT, ES, EL = (.078, .078, .118), (.150, .146, .205), (.165, .158, .225), (.03, .03, .045), (.03, .03, .05)

def khung(D, goi):
    """hệ trục của một khúc xương: -z chỉ dọc khúc xương, y hướng về phía gối"""
    Z = -np.asarray(D, F) / np.linalg.norm(D); Y = np.asarray(goi, F); Y = Y - (Y @ Z) * Z; Y /= np.linalg.norm(Y); return np.stack([np.cross(Y, Z), Y, Z], 1).astype(F)
def tu_the_goc(s=1):
    """tư thế gốc: tay chân đưa ra trước chừng 50 độ, ở giữa tầm cử động khi ngồi và khi phi"""
    R = rot(-.95, -s * .42, 0); Dt = R @ A(0, 0, -1); T = khung(Dt, R @ A(s * .22, 1, 0)); Dc = A(s * .40, -.70, -.62); Dc /= np.linalg.norm(Dc); C = khung(Dc, A(s * .30, -1, .05) @ np.eye(3, dtype=F) + A(0, 0, .9)); S = A(s * VAI[0], VAI[1], VAI[2]); H = A(s * HONG[0], HONG[1], HONG[2]); LAT = rot(0, 0, pi)
    return {"tren": (T, S), "duoi": (T, S + Dt * LT), "ban": (T, S + Dt * LT * 2), "dui": (C, H), "cang": (C, H + Dc * LS), "chan": (C @ LAT, H + Dc * LS * 2)}

def than(v):
    """v: 'meo' hay 'chuot'"""
    chuot = v == "chuot"; G = tu_the_goc(1); T, S = G["tren"]; C, H = G["dui"]; L = []
    if chuot: LG, KM, HG = (.50, .37, .29), (.88, .74, .58), (.90, .58, .53); lng = lambda P, N: lerp(np.array(LG, F), np.array(KM, F), ss(.10, -.16, P[:, 1] + .35 * P[:, 2] - .16)[:, None] * ss(.30, .10, np.abs(P[:, 0]))[:, None]) * (.90 + .2 * fbm(P, 7))[:, None]
    else: lng = lambda P, N: lerp(np.array(LONG, F), np.array(SOFT, F), (ss(-.10, -.19, P[:, 1]) * ss(.11, .04, np.abs(P[:, 0])) * ss(.10, .28, P[:, 2]))[:, None])
    th = dict(mau=lng, sang=(0, 0, 0) if chuot else EL, bong=.5, vien=1, xuong="than", k=.10)
    # thân: mông, bụng, ngực, cổ
    b = 1.10 if chuot else 1
    L += [bau((0, .10, .22), (.262 * b, .250 * b, .235), **th), bau((0, .055, .40), (.205 * b, .200, .20), **th), bau((0, -.005, .53), (.178, .172, .165), **th), ong([(0, -.02, .60), (0, -.05, .80)], [.150, .135], **th)]
    dv = {**th, "k": .06}; Lp = []
    def tay(t0, gt):      # trọng số dọc cánh tay: vai -> khuỷu -> cổ tay
        def f(P):
            t = -((P - S) @ T)[:, 2]; a = ss(-.05, .085, t); e = ss(LT - .055, LT + .055, t); w = ss(2 * LT - .055, 2 * LT - .005, t); return {"than": 1 - a, "tren+": a * (1 - e), "duoi+": a * e * (1 - w), "ban+": a * e * w}
        return f
    def chn(P):
        t = -((P - H) @ C)[:, 2]; a = ss(-.09, .10, t); e = ss(LS - .06, LS + .06, t); w = ss(2 * LS - .06, 2 * LS - .005, t); return {"than": 1 - a, "dui+": a * (1 - e), "cang+": a * e * (1 - w), "chan+": a * e * w}
    pT = lambda x, y, z: S + T @ A(x, y, -z); pC = lambda x, y, z: H + C @ A(x, y, -z)      # toạ độ dọc khúc xương, z là quãng đường từ gốc
    if chuot: g = .84; mt = lambda P, N: lerp(np.array(LG, F), np.array(HG, F), ss(.27, .36, -((P - S) @ T)[:, 2])[:, None]); mc = lambda P, N: lerp(np.array(LG, F) * (.92 + .16 * fbm(P, 7))[:, None], np.array(HG, F), ss(.30, .40, -((P - H) @ C)[:, 2])[:, None])
    else: g = 1.; mt = lambda P, N: lerp(np.array(LONG, F), np.array(TAT, F), ss(.30, .46, -((P - S) @ T)[:, 2])[:, None]); mc = lambda P, N: lerp(np.array(LONG, F), np.array(TAT, F), ss(.32, .48, -((P - H) @ C)[:, 2])[:, None])
    tq = dict(mau=mt, sang=th["sang"], bong=.5, vien=1, xuong=tay(0, 0)); cq = dict(mau=mc, sang=th["sang"], bong=.5, vien=1, xuong=chn)
    Lp += [bau(pT(.004, .012, .00), (.092, .098, .118), R=T, **{**tq, "k": .075}),      # bả vai
           ong([pT(0, 0, .02), pT(0, .006, .13), pT(0, .008, LT)], [.084 * g, .075 * g, .062 * g], **{**tq, "k": .05}), ong([pT(0, .008, LT), pT(0, .002, LT + .10), pT(0, 0, 2 * LT - .02)], [.063 * g, .061 * g, .050 * g], **{**tq, "k": .025}),
           bau(pC(-.012, .015, .045), (.118, .150, .160), R=C, **{**cq, "k": .07}),      # bắp đùi
           ong([pC(0, .02, .06), pC(0, .015, .16), pC(0, .012, LS)], [.112, .096 * g, .070 * g], **{**cq, "k": .045}), ong([pC(0, .012, LS), pC(0, -.012, LS + .10), pC(0, -.012, 2 * LS - .03)], [.069 * g, .058 * g, .046 * g], **{**cq, "k": .022})]
    def ban(M0, ten, dau, dai):      # bàn chân: đệm, bốn ngón; dau: hướng mũi chân theo trục y của khung
        R, p = M0; ra = []; m = (HG if chuot else TAT); q = dict(mau=m, sang=(.02, .01, .01) if chuot else ES, bong=.55, vien=1, xuong=ten + "+"); X = lambda x, y, z: p + R @ A(x, y, z)
        if chuot:
            ra.append(bau(X(0, -.018, -.012), (.058, .072, .034), R=R, **{**q, "k": .03}))
            for i, a in enumerate((-.62, -.2, .2, .62)): ra.append(ong([X(sin(a) * .035, -.055, -.018), X(sin(a) * .075, -.115 - .02 * cos(a * 2) - dai, -.018), X(sin(a) * .088, -.150 - .025 * cos(a * 2) - dai, -.042)], [.023, .019, .011], **{**q, "k": .010}))
        else:
            ra += [bau(X(0, -.012, -.004), (.076, .092 + dai * .6, .054), R=R, **{**q, "k": .030}), bau(X(0, -.055 - dai, -.016), (.080, .058, .042), R=R, **{**q, "k": .025})]
            for i, a in enumerate((-.060, -.021, .021, .060)): ra.append(bau(X(a, -.098 - dai + abs(a) * .55, -.020), (.0235, .036, .034), R=R, **{**q, "k": .006, "mem": .02}))
        return ra
    Lp += ban(G["ban"], "ban", -1, 0) + ban(G["chan"], "chan", -1, .03)
    if not chuot:      # túm lông ở khuỷu và ức
        for x, z, l in ((0, .52, .19), (.062, .53, .16), (.035, .43, .15)): Lp.append(tum((x, -.135, z), (x * 1.5, -.225, z - l), .055, mau=SOFT, sang=ES, bong=.45, vien=1, xuong="than", k=.022))
        Lp.append(tum(pT(0, .04, LT - .03), pT(0, .115, LT + .045), .034, **{**tq, "k": .02})); Lp.append(tum(pC(0, .03, 2 * LS - .13), pC(0, -.085, 2 * LS - .06), .034, **{**cq, "k": .02}))
    else: L.append(bau((0, .22, .12), (.12, .12, .10), **th))
    return luoi(L + soi(Lp), .0135, 7600 if not chuot else 7000)

def vong_sen():
    ra = []
    for lop, (n, r0, dai, rong, z0) in enumerate(((11, .178, .235, .088, .672), (11, .165, .19, .075, .690))):
        for i in range(n):
            a = tau * (i + lop * .5) / n - pi / 2; c1, c2 = ((.92, .40, .39), (.97, .84, .60)) if (i + lop) % 2 else ((.97, .84, .60), (.92, .40, .39)); c1 = np.array(c1, F); ph = .5 + .5 * bam(np.array([i, lop, 1.]))
            def f(u, w, dai=dai, rong=rong): x = (w - .5) * 2; b = rong * np.maximum(np.sin(pi * (.17 + .83 * u)), 0) ** .75 * (1 - .10 * u); s = u * 1.45; return np.stack([.012 + dai * .74 * np.sin(s) + .02 * x * x, x * b, -dai * .92 * (1 - np.cos(s)) ** .9 + .030 * (1 - x * x) * np.sin(pi * np.minimum(u * 1.1, 1)) + .030 * u ** 4], 1)
            m = mat_cong(f, 9, 6, lambda P, N, u, w, c1=c1: c1 * (.70 + .34 * u[:, None] - .13 * (np.abs(w - .5) < .09)[:, None] * (u < .85)[:, None]), lambda P, N, u, w, c1=c1: c1 * (.10 + .14 * u[:, None]), .55, .9, day=.014); m["o"] = m["o"] + ss(.55, 0, np.linalg.norm(m["v"][:, :2], axis=1) / dai) * .5; ra.append(doi(m, (cos(a) * r0, sin(a) * r0 * .92 - .025, z0), (0, .08 * lop, a)))
    return gan_xuong(gop(ra), "than")

def tren_dau(x, z, ra=0.): return np.array([x, -math.sqrt(max(0, 1 - (x / .445) ** 2 - ((z - .23) / .345) ** 2)) * .375 - ra, z], F)
def dau_meo(cu_):
    th = dict(mau=LONG, sang=EL, bong=.5, vien=1); m2 = dict(mau=SOFT, sang=ES, bong=.45, vien=1); L = [bau((0, 0, .235), (.436, .372, .342), k=.02, **th)]; D = []
    D += [bau((.215, -.115, .135), (.195, .215, .165), k=.09, **th), bau((.050, -.345, .112), (.083, .066, .064), k=.022, mem=.012, **m2), bau((0, -.325, .052), (.062, .055, .040), k=.03, mem=.01, **m2), bau((.165, -.262, .392), (.10, .06, .042), k=.07, **th)]
    for p, q, r in (((.300, -.06, .170), (.525, -.015, .075), .100), ((.250, -.09, .080), (.435, -.055, -.055), .095)): D.append(tum(p, q, r, k=.055, **th))      # lông má
    for x, y, z, l, n in ((0, -.15, .535, .13, 0), (.060, -.13, .535, .085, .9)): D.append(tum((x, y, z - .03), (x + n * .05, y - .085, z + l * .72), .062, k=.035, **th))      # chỏm lông giữa hai tai
    ho = [bau(tuple(tren_dau(.185, .245, .01)), (.118, .055, .128), k=.03, tru=True)]      # hốc mắt
    M = luoi(L + soi(D) + soi(ho), .0155, 6400)
    giu = [m for m in manh(cu_) if not (abs(m["c"].mean(0) - np.array(LONG)).max() < .03 or abs(m["c"].mean(0) - np.array((.21, .20, .27))).max() < .03) and m["c"].max() < .5]      # chòm sao và ria giữ nguyên
    kh = L + soi(D) + soi(ho)
    for m in giu:
        t = (m["v"].min(0) + m["v"].max(0)) / 2
        if t[2] > .33: d = truong(kh, m["v"]); m["v"] = m["v"] + A(0, -1, .25) * np.maximum(0, .010 - d)[:, None]      # chòm sao nổi trên trán
    mui = luoi([bau((0, -.408, .160), (.040, .022, .022), mau=(.95, .50, .52), sang=(.13, .06, .055), bong=1, vien=.6, k=.01), bau((0, -.405, .143), (.018, .018, .016), mau=(.95, .50, .52), sang=(.13, .06, .055), bong=1, vien=.6, k=.012)], .005, 260); mieng = [luoi([ongcong([(0, -.412, .128), (0, -.413, .112), (s * .020, -.415, .096), (s * .052, -.404, .092), (s * .078, -.385, .106)], [.0045, .0055, .0055, .0045, .002], mau=(.03, .02, .04), bong=.7, k=.004)], .0035, 150) for s in (1, -1)]
    # vết lông sáng hình cánh sen dưới mắt để mặt rõ nét trong đêm
    return gop([M] + giu + [mui] + mieng)
def tai_meo():
    H = .40
    def f(u, w):
        a = (w - .5) * 2; r = .182 * np.maximum(1 - u ** 1.5, 0) ** .85 + .002; x = np.sin(a * 1.75) * r * 1.02; y = np.cos(a * 1.75) * r * .62 - .030 - .035 * u; return np.stack([x + .030 * u * u, y, -.055 + H * (u ** .92) * (1.09 - .09 * np.abs(a) ** 2)], 1)
    ngoai = mat_cong(f, 16, 18, LONG, EL, .5, 1, day=.026)
    # mặt trong hồng, nằm lọt trong lòng tai
    tr = mat_cong(lambda u, w: f(u * .90 + .01, .5 + (w - .5) * .84) + A(0, -.022, .004), 12, 10, lambda P, N, u, w: np.array((.92, .50, .50), F) * (.58 + .42 * ss(0, .5, u) * ss(1.0, .55, np.abs(w - .5) * 2))[:, None], lambda P, N, u, w: np.array((.13, .06, .055), F) * (.5 + .5 * u)[:, None], .4, .6)
    if (tr["n"][:, 1].mean()) > 0: tr["n"] = -tr["n"]; tr["i"] = tr["i"][:, ::-1]
    tr["o"] = ss(.22, -.05, tr["v"][:, 2]) * .6; lg = luoi(soi([tum((.070, -.035, -.03), (.045, -.085, .15), .042, mau=SOFT, sang=ES, vien=1, k=.012), tum((.115, -.02, -.02), (.110, -.055, .10), .034, mau=SOFT, sang=ES, vien=1, k=.012)]) + [tum((.0, -.035, -.04), (.0, -.085, .09), .040, mau=SOFT, sang=ES, vien=1, k=.012)], .0085, 420); return gop([ngoai, tr, lg])
def duoi(v):
    """đuôi: ống liền dọc trục z, dài 11 đốt; trọng số tính theo z ở trong game. Gốc to dần rồi thuôn"""
    n, k, DL = 44, 12, .118 * 11; chuot = v == "chuot"
    def r(u): return (.034 * np.maximum(1 - u, 0) ** .8 + .007 + .0022 * np.sin(u * 150)) if chuot else .052 + .014 * np.maximum(0, np.sin(pi * np.minimum(1, u * 1.15))) ** 1.5 - .012 * u + .010 * ss(0.10, 0, u)
    def f(u, w): z = -.05 + (DL + .05 + (.02 if not chuot else 0)) * u; q = r(u) * np.where(u > .985, .3, 1); return np.stack([np.cos(w * tau) * q, np.sin(w * tau) * q, z], 1)
    if chuot: m = mat_cong(f, 60, 10, lambda P, N, u, w: lerp(np.array((.72, .50, .44), F), np.array((.94, .64, .58), F), ss(0, .5, u)[:, None]) * (.9 + .1 * np.sin(u * 150))[:, None], (.02, .01, .01), .5, .9)
    else: m = mat_cong(f, n, k, lambda P, N, u, w: lerp(np.array(LONG, F), np.array(SOFT, F), ss(.70, 1, u)[:, None]), EL, .5, 1)
    if (m["n"] * (m["v"] * A(1, 1, 0))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return m
def vuot():
    """ba móng: nằm ở đầu ngón, chĩa theo -z của cánh tay"""
    return luoi([ongcong([(x * .72, -.030, -.045), (x * .95 + 0, -.040, -.095), (x * 1.18, -.012, -.150), (x * 1.3, .030, -.180)], [.017, .015, .010, .0015], mau=(.98, .96, .90), sang=lambda P, N: np.array((.52, .54, .50), F) * ss(-.05, -.17, P[:, 2])[:, None], bong=.9, vien=.8, k=.003) for x in (-.056, 0, .056)], .0062, 500)

def xuat():
    D = goc_cu()["meo"]; K = Kho(); no = []; G = {}
    for t in ("tren", "duoi", "ban", "dui", "cang", "chan"):
        for s in (1, -1): R, p = tu_the_goc(s)[t]; G[t + ("+" if s > 0 else "-")] = [[round(float(x), 5) for x in p], [round(float(x), 5) for x in R.ravel()]]
    dm = gop([than("meo"), vong_sen()]); dc = than("chuot"); M = dict(Than=dm, Dau=dau_meo(cu(D, "Dau")), Tai=tai_meo(), Duoi=duoi("meo"), Vuot=vuot())
    da = dict(meo=K.them(dm, XUONG), chuot=K.them(dc, XUONG), duoi=K.them(M["Duoi"]), duoichuot=K.them(duoi("chuot")), vuot=K.them(M["Vuot"]))
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None); r = None
        if n == "Dau": r = M["Dau"]
        elif n in ("Tai1", "Tai-1"): r = M["Tai"] if n == "Tai1" else doi(M["Tai"], s=(-1, 1, 1))
        elif n.startswith(("Mat", "MiMat", "MiengGoc", "BupSen")) and m: r = cu(D, n)
        if r is not None: q["m"] = K.them(r)
        no.append(q)
    M["Chuot"] = dc; return dict(f=2, nodes=no, da=da, xuong=XUONG, goc=G, buf=K.xong()), K, M
if __name__ == "__main__":
    import sys, time; t = time.time(); d, K, M = xuat(); json.dump(d, open(os.path.join(os.path.dirname(__file__), "..", "_tam", "3d2", "meo.json"), "w")); print("MEO", K.dinh, "đỉnh", K.tam, "tam giác", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s", {k: (len(m["v"]), len(m["i"])) for k, m in M.items()})
