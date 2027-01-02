"""Vô Canh, tức Bác Mõ (web/bacmo3d.js): áo tơi rơm, nón lá sụp, mõ tre, cây đèn không lửa. Dựng: bash _tam/dep/dung.sh bacmo"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nghe import *
for t_ in ('canh.py', 'chung.py', 'nguoi2.py', 'nguoi3.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Chuong("bacmo"); DA = (.60, .50, .43); TOI_ = (.13, .115, .165); R1, R2 = (.27, .20, .13), (.66, .52, .31)
GOT = dict(mau=lambda P, N: tron(V3(.20, .125, .07), V3(.52, .35, .19), np.clip(fbm(P * A(6, 6, 1.5), 3.) * 1.5 - .25, 0, 1)), lop=GO_, bong=.5, k=.004)
DAY = dict(mau=lambda P, N: tron(V3(.34, .25, .14), V3(.72, .57, .34), .5 + .5 * np.sin((P[:, 0] + P[:, 1] + P[:, 2]) * 190)), lop=ROM, bong=.2, k=.003)
def than_mo():
    L = than_khoi(.84, vai2(TOI_, 1)); M = [luoi(L, .020, 1400), vay2(.05, -.86, .20, .40, lambda P, N, u, w: tron(V3(*TOI_) * 1.3, V3(*TOI_) * .45, u), nep=9, rang=.05, s=2)]
    for j, (z0, z1, r0, r1, n) in enumerate(((-.50, -1.20, .46, .80, 130), (-.20, -.86, .37, .69, 120), (.12, -.52, .29, .57, 112), (.42, -.18, .21, .46, 104), (.74, .16, .13, .36, 96))): M.append(rom_la(z0, z1, r0, r1, n, R1, R2, j + 1, .030)); M.append(rom_la(z0 + .01, z1 + .12, r0 - .02, r1 - .05, n // 2, (.18, .13, .09), (.42, .32, .20), j + 20, .050))
    # dây bện từng tầng, dây buộc trước ngực, khăn sờn quấn cổ
    for z, r in ((.72, .150), (.40, .225), (.10, .305), (-.22, .385), (-.52, .475)): M.append(luoi([ongcong([(sin(a) * r, -cos(a) * r * .86, z + .012 * sin(a * 9)) for a in np.linspace(-pi, pi, 41)], .013, n=2, **DAY)], .012, 900))
    M.append(luoi([ongcong([(-.20, -.10, .78), (-.10, -.25, .68), (0, -.29, .60), (.10, -.25, .68), (.20, -.10, .78)], .018, **DAY), bau((0, -.30, .59), (.038, .030, .034), **DAY), ongcong([(0, -.31, .58), (-.05, -.36, .46), (-.03, -.37, .34)], [.016, .013, .010], **DAY), ongcong([(0, -.31, .58), (.05, -.35, .48), (.07, -.37, .38)], [.016, .013, .010], **DAY)], .0105, 900))
    M.append(luoi([vanh((0, .01, .80 + .035 * i), .150 - .012 * i, .040, R=(.10 * (-1) ** i, .08, 0), mau=vai2((.34, .13, .14), 2, .6), lop=VAI_, k=.012) for i in range(3)], .013, 1100))
    # mõ tre đeo bên hông: thân tròn khoét miệng, khắc con cá ngậm
    mo = luoi([bau((0, 0, 0), (.165, .135, .135), mau=lambda P, N: tron(V3(.42, .26, .11), V3(.86, .64, .32), np.clip(fbm(P * A(1.5, 5, 5), 3.) * 1.5 - .25, 0, 1)), lop=GO_, bong=.9, k=.02), bau((.15, 0, .055), (.055, .038, .060), **{**GOT, "k": .03}), bau((-.15, 0, .050), (.050, .045, .050), **{**GOT, "k": .03}), hop((0, -.10, -.030), (.135, .11, .014), .008, tru=True, k=.006), bau((.135, -.10, -.030), (.026, .05, .026), tru=True, k=.006), bau((-.135, -.10, -.030), (.026, .05, .026), tru=True, k=.006)] + [vanh((x, 0, 0), .125, .008, R=(0, pi / 2, 0), tru=True, k=.004) for x in (-.085, .085)], .0092, 3000); M.append(doi(mo, (.26, -.52, .02), (0, 0, .25)))
    M.append(luoi([ongcong([(.38, -.49, .08), (.24, -.42, .30), (.10, -.34, .48), (.0, -.28, .62)], .011, **DAY), ongcong([(.12, -.54, .07), (.14, -.44, .28), (.08, -.35, .46), (0, -.29, .62)], .011, **DAY)], .0095, 500)); return khuat(gop(M), .30, .65)
def dau_mo():
    M = [dau_nguoi(da=DA, mat=(.10, .09, .12), kieu="troc", gia=True, moi=0., mo=.6, ma_hong=.1)]; g = np.random.default_rng(3)
    # râu tóc bạc từng lọn, lông mày rủ
    L = []
    for i in range(54):
        a = (g.random() - .5) * 1.5; t = g.random(); x, y = sin(a) * .25, -.10 - cos(a) * .235; l = (.42 + .34 * g.random()) * (1 - .42 * abs(a)); L.append(((x, y + .02, .15 - .06 * t), (x * .05 - .10 * x, -.20 - .14 * t, -1.0), l, .040 + .022 * g.random(), (.40, .40, .47), (.90, .90, .94), .07 * (1 if t > .5 else -1), (x * 2., -1, .2)))
    for s in (1, -1):
        for i in range(7): L.append(((s * (.02 + .014 * i), -.352 + .004 * i, .215 - .004 * i), (s * (.9 - .07 * i), -.18, -.34 - .10 * i), .24 + .012 * i, .022, (.52, .52, .58), (.95, .95, .97), -.16, (0, -1, .4)))
        for i in range(6): L.append(((s * (.10 + .026 * i), -.348 + .010 * i, .492 + .004 * i), (s * .55, -.35, -.55 - .05 * i), .135, .018, (.62, .62, .68), (.97, .97, 1), -.1, (0, -1, .4)))
    for i in range(40): a = pi * .30 + (i / 39) * pi * 1.4; L.append(((sin(a) * .34, -cos(a) * .33 + .02, .42), (sin(a) * .35, -cos(a) * .35, -1), .50 + .16 * g.random(), .050, (.34, .34, .40), (.80, .80, .86), .06, (sin(a), -cos(a), .2)))
    M.append(long_ga(L, 6, 3, LONG_))
    # nón lá: từng vòng nan, lá xếp, mép tưa, thủng một góc
    H = lambda r: .99 - .88 * r ** .93 - .045 * np.sin(np.clip(r / .9, 0, 1) * pi)
    def non_(u, w): a = w * tau; r = .012 + .93 * u * (1 + .016 * np.sin(a * 31) * (u > .93) + .012 * np.sin(a * 5 + 1)); return np.stack([np.sin(a) * r, -np.cos(a) * r, H(r) + .005 * np.cos(u * 15 * tau) + .006 * np.cos(a * 64) * ss(.1, .5, u) + .018 * np.sin(a * 3 + 1) * u ** 3], 1)
    def mn(P, N, u, w): q = tron(V3(.40, .30, .17), V3(.84, .72, .48), np.clip(.45 + .30 * np.cos(u * 15 * tau) + .9 * (fbm(P * A(1, 1, .3), 7., 3) - .5) + .18 * np.cos(w * tau * 64), 0, 1)); v = o_vo(P + 3, 3.4, 4)[1]; q = q * (.80 + .28 * v)[:, None]; return tron(q, V3(.22, .15, .09), np.maximum(ss(.955, .975, u), .7 * ss(.62, .86, fbm(P, 2.6, 9))))
    M += [_ngua(tam_(non_, 62, 132, mn, ROM, .5, 0, .35, .8)), nguoc(_ngua(tam_(lambda u, w: non_(u, w) * A(.985, .985, 1) - A(0, 0, .022), 10, 60, lambda P, N, u, w: tron(V3(.055, .045, .055), V3(.20, .15, .11), ss(.55, 1., u) * (.7 + .3 * np.sin(w * tau * 30))), ROM, .5, 0, .1, .2)))]
    M.append(luoi([ongcong([(sin(a) * .925, -cos(a) * .925, float(H(np.array(.925))) - .012 + .018 * sin(a * 3 + 1)) for a in np.linspace(-pi, pi, 61)], .016, n=2, mau=(.44, .32, .18), lop=GO_, k=.003), tum((0, 0, .965), (0, 0, 1.06), .034, mau=(.46, .33, .19), lop=ROM, k=.01), vanh((0, 0, .955), .050, .014, mau=(.44, .15, .13), lop=VAI_, k=.004)] + soi([ongcong([(.47, -.10, .46), (.385, -.17, .22), (.24, -.25, .03), (.03, -.285, -.06)], .012, mau=(.44, .15, .13), lop=VAI_, k=.003)]), .0135, 2200)); return khuat(gop(M), .42, .78)
def duoi_mo(s):
    v = vai2(TOI_, 3)
    if s > 0:      # tay phải: dùi mõ
        them = [luoi([ongcong([(0, .06, -.39), (0, -.24, -.33), (0, -.57, -.255)], [.020, .016, .015], **GOT), bau((0, -.60, -.25), (.048, .056, .048), mau=vai2((.46, .15, .13), 1), lop=VAI_, k=.01), vanh((0, -.545, -.262), .024, .010, R=(1.35, 0, 0), **DAY)], .0088, 900)]
    else:      # tay trái: cây đèn sắt rỗng, kính ám khói, không có lửa
        S = dict(mau=lambda P, N: tron(V3(.17, .15, .18), V3(.50, .36, .26), np.clip(fbm(P, 9.) * 1.7 - .55, 0, 1)), lop=KIM, bong=.7, k=.004); O = lambda *p: (p[0], p[1] - .05, p[2])
        them = [luoi([ongcong([(0, -.03, -.35), (0, -.05, -.50), (0, -.05, -.56)], .012, **S), vanh((0, -.05, -.625), .072, .012, R=(0, pi / 2, 0), **S), bau((0, -.05, -.70), (.030, .030, .034), **S)], .0085, 600), tienv([(0, -.69), (.035, -.69), (.060, -.72), (.120, -.755), (.195, -.785), (.205, -.80), (.165, -.805), (.160, -.825), (0, -.825)], S["mau"], (0, -.05, 0), 6, KIM, goc=.5), tienv([(0, -1.155), (.16, -1.155), (.185, -1.14), (.185, -1.11), (.155, -1.09), (.150, -1.07), (0, -1.07)], S["mau"], (0, -.05, 0), 6, KIM, goc=.5), tienv([(0, -1.075), (.118, -1.075), (.126, -.95), (.118, -.82), (0, -.82)], lambda P, N: tron(V3(.04, .045, .065), V3(.16, .18, .24), np.clip(fbm(P, 11.) * 1.6 - .4, 0, 1)), (0, -.05, 0), 6, MEN, .3, goc=.5), luoi([ong([(.148 * cos(a), -.05 + .148 * sin(a), -.81), (.148 * cos(a), -.05 + .148 * sin(a), -1.09)], .011, **S) for a in np.arange(6) * tau / 6] + [vanh((0, -.05, z), .140, .007, **S) for z in (-.90, -1.0)], .0085, 1500)]
    rach = tay_rong(s, v, DA, (.05, .045, .06), .30, (.125, .150), None, .9 if s > 0 else 1., nep=7, k=.95); return gop([rach] + them)
c.dat("bacmo.0", than_mo); c.dat("bacmo.1", dau_mo); chi3(c, "bacmo", (3, 7), lambda s: gop([tt2(s, vai2(TOI_, 2), .95), rom_la(.10, -.24, .06, .165, 46, R1, R2, 31 + s, .026, 1.)]), duoi_mo, lambda s: dui2(vai2((.12, .11, .14), 4), .95), lambda s: cang2(vai2((.12, .11, .14), 4), .95, "hai", DA, (.52, .40, .24), cuon=(.30, .26, .24)))
c.tu_dong("bacmo", (THIT, .5)); c.xong()
