# dáng người của hồi kết (exec sau nguoi2.py): dùng chung cho thien.py và bacmo.py
def chi3(c, ten, b, tren, duoi, dui, cang):
    for b0, s in ((b[0], 1), (b[1], -1)):
        for i, f in enumerate((tren, duoi, dui, cang)): c.dat(f"{ten}.{b0 + i}", lambda f=f, s=s: khuat(f(s), .30, .6))
def rom_la(z0, z1, r0, r1, n, c1, c2, s=0, rong=.022, dep=.86, day=.0, y0=0.):
    """một tầng rơm rủ quanh thân: nhiều cọng dẹt so le, ngọn tơi"""
    g = np.random.default_rng(s); L = []
    for i in range(n):
        a = (i + .7 * g.random()) * tau / n; k = .86 + .28 * g.random(); t = g.random(); w = a + .10 * (g.random() - .5); q = lambda a, r, z: A(np.sin(a) * r, -np.cos(a) * r * dep + y0, z); p0, p1 = q(a, r0 + .012 * t, z0 - .02 * t), q(w, r1 + .03 * t, z0 + (z1 - z0) * k); d = p1 - p0; l = float(np.linalg.norm(d)); c = tron(np.array(c1, F), np.array(c2, F), .15 + .85 * g.random()); L.append((tuple(p0), tuple(d), l, rong * (.7 + .7 * g.random()), tuple(c * .55), tuple(np.clip(c * 1.12, 0, 1)), .05 + .06 * g.random(), (float(np.sin(a)), float(-np.cos(a)), .25)))
    return long_ga(L, 4, 2, ROM13)
ROM13 = ROM
def toc_dai(D, r, mau, lop=LONG_, buoc=.0125, tam=3800, **o):
    """những lọn tóc ướt dài: D là các đường mốc"""
    c = np.array(mau, F); return dt(luoi([ongcong(p, [r * .8, r, r * .86, r * .5, .004][:len(p)] if not callable(r) else r, n=4, mau=lambda P, N: tron(c * .7, c * 1.7 + .03, np.clip(.5 + .5 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 60 + P[:, 2] * 4), 0, 1) * np.clip(.55 + .5 * N[:, 2], 0, 1)), k=.012, bong=.8, vien=1., **o) for p in D], buoc, tam), lop, .5)
def nhuom(m, f, lop=None):
    m["c"] = np.clip(f(m["v"], m["n"], m["c"]), 0, 1).astype(F); return dt(m, lop) if lop is not None else m
def nguoc(m): m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]; return m
