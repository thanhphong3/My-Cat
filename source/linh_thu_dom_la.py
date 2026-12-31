# Spirit beast "Dom La". Loaded by build_star_seed.py, shares the helpers there.
PET = obj("DomLa_Goc", None, C_PET)
BODY = obj("DomLa_Than", None, C_PET, PET)
M_FUR = pbr("Long", (0.92, 0.46, 0.30), .62, emit=(.9, .38, .22), power=.10)
M_BELLY = pbr("Bung", (1.0, .83, .64), .65, emit=(1, .75, .5), power=.10)
M_DARK = pbr("DauTai", (0.34, 0.09, 0.22), .6)
M_EYE = pbr("Mat", (0.02, 0.012, 0.035), .08, coat=1)
M_SHINE = glow("DomMat", (1, 1, 1), 1.6)
M_CHEEK = pbr("Ma", (.95, .22, .22), .7)
M_LEAF = pbr("DuoiLa", (.10, .55, .34), .45, emit=(.05, .5, .3), power=.25)
M_DOT = glow("DomLung", (.55, 1.0, .72), 5)

# body: pear-shaped surface of revolution
v, f = [], []
NR, NS = 26, 40


def body_r(t):
    return math.sqrt(max(0, 1 - (2 * t - 1) ** 2)) * (0.60 - 0.13 * t + 0.05 * math.sin(math.pi * t))


mi = []
for i in range(NR + 1):
    t = .5 - .5 * math.cos(math.pi * i / NR)
    r = max(body_r(t), .002)
    for j in range(NS):
        a = 2 * math.pi * j / NS
        v.append((r * math.cos(a), r * math.sin(a) * .93, 1.16 * t))
for i in range(NR):
    for j in range(NS):
        f.append((i * NS + j, i * NS + (j + 1) % NS, (i + 1) * NS + (j + 1) % NS, (i + 1) * NS + j))
obj("Than", mesh("Than", v, f, [M_FUR]), C_PET, BODY)
ball("Bung", .40, M_BELLY, C_PET, BODY, loc=(0, -.235, .36), scale=(.92, .86, .84))
ball("Mom", .15, M_BELLY, C_PET, BODY, loc=(0, -.44, .70), scale=(1.25, .62, .78))
ball("Mui", .034, M_DARK, C_PET, BODY, loc=(0, -.545, .745), scale=(1.3, .7, .85), seg=16, rings=10)
for s in (-1, 1):
    eye = ball(f"Mat{s}", .092, M_EYE, C_PET, BODY, loc=(s * .225, -.425, .80), scale=(.88, .55, 1.15), rot=(0, 0, s * .42))
    ball(f"DomMat{s}", .027, M_SHINE, C_PET, eye, loc=(-.028, -.075, .042), seg=12, rings=8)
    ball(f"DomMatNho{s}", .013, M_SHINE, C_PET, eye, loc=(.030, -.082, -.034), seg=10, rings=6)
    key(eye, "scale", {fr + d: (.88, .55, z) for fr in (176, 214) for d, z in ((0, 1.15), (2, .08), (5, 1.15))})
    ball(f"Ma{s}", .065, M_CHEEK, C_PET, BODY, loc=(s * .405, -.375, .655), scale=(1, .45, .7), rot=(0, 0, s * .75), seg=16, rings=10)
    ball(f"Tay{s}", .10, M_FUR, C_PET, BODY, loc=(s * .43, -.36, .42), scale=(.75, .75, 1.35), rot=(.7, s * -.35, 0))
    ball(f"Chan{s}", .15, M_DARK, C_PET, BODY, loc=(s * .24, -.24, .07), scale=(.95, 1.35, .62))
    # long ears drooping like willow leaves
    ear = obj(f"Tai{s}", None, C_PET, BODY, loc=(s * .27, .02, 1.02))
    v, f, mi = [], [], []
    NL, NC = 22, 14
    for i in range(NL + 1):
        t = i / NL
        c = Vector((s * (.62 * math.sin(t * 1.9)), .06 * t, .34 * math.sin(t * 3.0) - .62 * t * t))
        w = .20 * math.sin(math.pi * min(.985, .12 + .86 * t)) ** .7 + .006
        for j in range(NC):
            a = 2 * math.pi * j / NC
            v.append(c + Vector((s * .30 * w * math.cos(a), w * math.sin(a), .45 * w * math.cos(a))))
    for i in range(NL):
        for j in range(NC):
            f.append((i * NC + j, i * NC + (j + 1) % NC, (i + 1) * NC + (j + 1) % NC, (i + 1) * NC + j))
            mi.append(1 if i > NL * .62 else 0)
    obj(f"TaiLa{s}", mesh(f"TaiLa{s}", v, f, [M_FUR, M_DARK], mat_idx=mi), C_PET, ear)
    key(ear, "rotation_euler", {POP: s * .9, POP + 10: s * -.75, POP + 20: s * .35, POP + 28: s * -.12, 184: 0.0,
                                198: s * -.10, 212: s * .04, 226: s * -.08, END: 0.0}, index=1)
# leaf-shaped tail, glowing veins
tail = obj("Duoi", None, C_PET, BODY, loc=(0, .44, .22), rot=(-.55, 0, 0))
v, f = [], []
NL = 24
for i in range(NL + 1):
    t = i / NL
    w = .40 * math.sin(math.pi * t ** 1.25) ** .8 if 0 < t < 1 else .0
    w = max(w, .035 if t < .3 else .002)
    y, z = .35 * math.sin(t * 2.2), 1.45 * t
    for u in (-1, -.5, 0, .5, 1):
        v.append((u * w, y - .10 * abs(u) * (w / .4), z))
for i in range(NL):
    for j in range(4):
        f.append((i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5))
leaf = obj("DuoiLa", mesh("DuoiLa", v, f, [M_LEAF]), C_PET, tail)
so = leaf.modifiers.new("DoDay", "SOLIDIFY"); so.thickness = .045
v, f = [], []
for i in range(NL + 1):
    t = i / NL
    w = .020 * (1 - t) + .004
    for u, dy in ((-1, 0), (0, -.03), (1, 0), (0, .06)):
        v.append((u * w, .35 * math.sin(t * 2.2) + dy + (.0 if u else .005), 1.45 * t * .97))
for i in range(NL):
    for j in range(4):
        f.append((i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4 + 4, i * 4 + j + 4))
obj("GanLa", mesh("GanLa", v, f, [M_DOT]), C_PET, tail)
key(tail, "rotation_euler", {fr: .38 * (1 if i % 2 else -1) for i, fr in enumerate(range(POP + 14, END + 9, 9))}, index=1)
# glowing dots running from crown down the back
for i, t in enumerate((.93, .80, .66, .52)):
    for s in ((0,) if i == 0 else (-1, 1)):
        a = math.pi / 2 + s * (.30 + .10 * i)
        r = body_r(t)
        ball(f"DomLung{i}{s}", .038, M_DOT, C_PET, BODY, loc=(r * math.cos(a), r * math.sin(a) * .93, 1.16 * t), seg=12, rings=8)

