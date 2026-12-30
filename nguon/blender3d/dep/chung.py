# props shared by several chapters (exec after canh.py): clouds, the black-clothed kitten, dragon-snake head
def may_(P0, k=2.4, a=.10, s=1):
    """cauliflower-style bumps for clouds"""
    return a * (np.sqrt(np.clip(o_vo(P0, k, s)[0] * k, 0, .8)) - .45) + a * .35 * (np.sqrt(np.clip(o_vo(P0, k * 2.6, s + 7)[0] * k * 2.6, 0, .8)) - .45)
def may_khoi(D, c1=(.62, .72, .84), c2=(.97, .985, 1), buoc=.05, tam=2600, k=.10, a=.05, tan=2.4, z0=-1., z1=1., sang=(.03, .04, .06)):
    """D: [(centre, radius)]; darker below, lighter above"""
    m = lambda P, N: tron(np.array(c1, F), np.array(c2, F), np.clip(.50 + .42 * N[:, 2] + .35 * ((P[:, 2] - z0) / max(z1 - z0, 1e-3) - .5) + .5 * (fbm(P, tan * .8, 3) - .5), 0, 1))
    return dt(luoi([bau(p, r, mau=m, k=k, bong=.06, vien=1.1, lop=0, sang=sang) for p, r in D], buoc, tam, gai=lambda P: may_(P, tan, a)), 0)
def meo_con(khoc=False, hoa=(1, .62, .74), hoa2=(1, .82, .88), D=(.085, .09, .125), co=True):
    """the kitten in black (Mèo Khóc as a child): sitting, wearing a flower garland"""
    a, b = np.array(D, F), np.array(D, F) * 2.1 + .02; m = lambda P, N: tron(a, b, np.clip(.25 + .55 * N[:, 2] + (fbm(P, 9., 2) - .5) * .8, 0, 1)); d = dict(mau=m, bong=.55, vien=1.5, lop=LONG_)
    L = [bau((0, .05, .21), (.205, .200, .215), k=.03, **d), bau((0, .0, .36), (.150, .140, .14), k=.06, **d), bau((0, -.01, .635), (.320, .285, .255), k=.03, **d), bau((0, -.21, .565), (.115, .095, .080), k=.05, **d), ongcong([(0, .20, .10), (.12, .42, .14), (.20, .46, .40), (.12, .40, .66)], [.050, .046, .044, .040], k=.04, **d)] + soi([bau((.18, -.14, .56), (.12, .11, .10), k=.06, **d), ong([(.20, .02, .80), (.27, .035, 1.00)], [.115, .012], dep=((0, 1, 0), 1.7), k=.03, **d), ong([(.085, -.09, .32), (.080, -.14, .06)], [.060, .052], k=.035, **d), bau((.080, -.185, .045), (.062, .075, .044), k=.02, **d), bau((.17, .02, .10), (.095, .145, .11), k=.04, **d)] + [tum((.22, -.12, .56), (.40, -.10, .50 + .0), .055, k=.03, **d)])
    M = [luoi(L, .0165, 5200)]; H = dict(mau=hoa, lop=THIT, bong=.4); T = soi([ong([(.205, -.030, .815), (.255, -.010, .945)], [.062, .008], dep=((0, 1, 0), 2.2), k=.01, **H), bau((.225, -.232, .515), (.050, .020, .028), mau=(.95, .50, .56), k=.01)]) + [bau((0, -.306, .592), (.022, .016, .016), mau=hoa, bong=1, k=.004)]
    zz = .635
    if khoc: T += soi([ongcong([(.060, -.292, zz + .015), (.135, -.292, zz - .030), (.215, -.245, zz + .025)], [.010, .016, .009], mau=(.75, .92, 1), sang=(.15, .22, .28), k=.003), bau((.150, -.292, .515), (.030, .018, .046), mau=(.60, .86, 1), sang=(.12, .24, .32), bong=1, lop=MEN, k=.004)]) + [bau((0, -.300, .520), (.062, .022, .050), mau=(.80, .24, .30), k=.004)]
    else: T += soi([ongcong([(.060, -.292, zz - .01), (.135, -.296, zz + .042), (.215, -.245, zz)], [.010, .016, .009], mau=(.75, .92, 1), sang=(.15, .22, .28), k=.003), ongcong([(0, -.308, .560), (.028, -.310, .540), (.060, -.298, .555)], [.007, .008, .004], mau=(.86, .34, .40), k=.003)])
    M.append(luoi(T, .0085, 1500))
    if co:
        F_ = [bau((sin(q) * .195, -cos(q) * .185 + .005, .428 + .012 * (i % 2)), (.066, .066, .040), mau=hoa if i % 2 else hoa2, lop=LA_, k=.010, bong=.3) for i, q in enumerate(np.arange(11) * tau / 11)]; M.append(luoi(F_ + [bau((sin(q) * .245, -cos(q) * .235 + .005, .440), (.020, .020, .020), mau=(1, .86, .45), k=.003) for q in np.arange(11) * tau / 11], .0135, 1500))
        M.append(luoi([bau((.12, .40, .70), (.075, .075, .09), mau=hoa, lop=LA_, k=.02), bau((.12, .36, .73), (.05, .05, .06), mau=hoa2, lop=LA_, k=.02)], .0165, 260))
        for i in range(5): x = (i - 2) * .058; M.append(luoi([bau((x, -.235 + .5 * abs(x), .795 - .35 * abs(x)), (.018, .013, .018), mau=(1, .96, .80), sang=(.7, .6, .35), k=.003)], .009, 60))
    return khuat(gop(M), .25, .6)
def ria_vay(P, tan, s=0):
    """closeness to the edge of a shingled scale (0..1), used to outline large scales"""
    return ss(.10, .02, o_vo(P, tan, s)[0])
def long_ga(L, nu=9, nw=5, lop=LONG_, e=(0, 0, 0), day=0.):
    """many bird feathers: each item (root, direction, length, width, root colour, tip colour, upward curl[, facing]); with a shaft and frayed edges"""
    M = []
    for i, q in enumerate(L):
        p, d, l, w, c1, c2, cu = q[:7]; p = A(*p); d = np.array(d, F); d /= np.linalg.norm(d); n = np.array(q[7], F) if len(q) > 7 else None
        if n is None: h = max(1e-3, float(np.hypot(d[0], d[1]))); s = A(-d[1] / h, d[0] / h, 0)
        else: s = np.cross(d, n); s /= max(1e-6, np.linalg.norm(s))
        n = np.cross(s, d); n *= 1 if n[2] >= 0 or len(q) > 7 else -1
        def f(u, v, p=p, d=d, s=s, n=n, l=l, w=w, cu=cu): a = (v - .5) * 2; r = w * np.maximum(0, np.sin(pi * np.minimum(1, .13 + .87 * u))) ** .62 * a; return p + d * (l * u * (1 - .10 * a * a * u))[:, None] + s * r[:, None] + n * (cu * l * np.sin(u * pi / 2) * u + w * .30 * (1 - np.abs(a)) - w * .2)[:, None]
        def m(P, N, u, v, c1=c1, c2=c2, i=i): a = np.abs(v - .5) * 2; q = tron(V3(*c1), V3(*c2), np.clip(u * 1.35 - .30 + .10 * np.sin(a * 14 + i), 0, 1)); return q * (1 - .22 * ss(.30, .0, a) * ss(0, .3, u) + .10 * ss(.6, 1., a))[:, None]
        o = tam_(f, nu, nw, m, lop, .5, day, .55, .8, e)
        if len(q) <= 7 and (o["n"] @ n).mean() < 0: o["n"] = -o["n"]; o["i"] = o["i"][:, ::-1]
        M.append(o)
    return gop(M)
def den_long(c1=(.98, .22, .12), c2=(1, .62, .24), r=.34, h=.30, e=(1., .42, .12), mui=12, tua=True, p=(0, 0, 0), k=36, v=14):
    """puffy paper lantern with bamboo ribs"""
    def f(u, w): z = -h + 2 * h * u; q = r * (.36 + .64 * np.sqrt(np.maximum(0, 1 - (z / h) ** 2 * .92))) * (1 - .045 * np.abs(np.cos(w * pi * mui)) ** 6); a = w * tau; return np.stack([p[0] + np.cos(a) * q, p[1] + np.sin(a) * q, p[2] + z], 1)
    g = lambda w: np.abs(np.cos(w * pi * mui)) ** 14
    def m(P, N, u, w): return tron(tron(V3(*c1), V3(*c2), 1 - np.abs(u - .5) * 1.9), V3(*c1) * .62, g(w) * .8)
    b = tam_(f, v, k, m, GIAY, .5, 0, .3, .3); z = (b["v"][:, 2] - p[2]) / h; ch = np.clip(1 - .55 * np.abs(z), 0, 1); b["e"] = (V3(*e) * ch[:, None]).astype(F); kv = dict(k=14, lop=KIM, tso=.5, bong=1.)
    L = [b, tienv([(0, 0), (r * .40, 0), (r * .42, .02), (r * .40, .05), (0, .05)], (.96, .74, .30), (p[0], p[1], p[2] + h * .97), **kv), tienv([(0, 0), (r * .40, 0), (r * .42, .02), (r * .40, .05), (0, .05)], (.96, .74, .30), (p[0], p[1], p[2] - h * 1.12), **kv)]
    if tua: L += [tru_(.012, .012, h * .9, (.2, .14, .12), (p[0], p[1], p[2] + h), k=5), tienv([(0, 0), (.060, 0), (.040, .24), (.022, .29), (.05, .32), (.02, .36), (0, .36)], (.98, .56, .22), (p[0], p[1], p[2] - h * 1.12 - .36), k=8, lop=VAI_, tso=.5, e=(.22, .10, .02))]
    return gop(L)
