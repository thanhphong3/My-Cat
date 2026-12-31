"""Original interface and buttons (indigo lotus theme). Outputs transparent 1280x720 PNGs.
blender -b --factory-startup --python game_hud.py -- frames A B DIR | stills 1,2,3 DIR"""
import bpy, json, math, os, random, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "game_timeline.py"), encoding="utf-8").read().split("if __name__")[0])
CAMJ = json.load(open(os.path.join(HERE, "game_cam.json")))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
r = sc.render
r.engine, r.film_transparent, r.resolution_x, r.resolution_y = "BLENDER_EEVEE", True, 1280, 720
sc.eevee.taa_render_samples = 8
sc.view_settings.view_transform = "Standard"
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
r.image_settings.compression = 10
camDef = bpy.data.cameras.new("c"); camDef.type, camDef.ortho_scale, camDef.clip_end = "ORTHO", 1280, 200
cam = bpy.data.objects.new("c", camDef); sc.collection.objects.link(cam); cam.location.z = 100; sc.camera = cam
M = bpy.data.materials.new("HUD"); nt = M.node_tree; nt.nodes.clear()
at_, i_, e_, t_, x_ = (nt.nodes.new(n) for n in ("ShaderNodeOutputMaterial", "ShaderNodeObjectInfo", "ShaderNodeEmission", "ShaderNodeBsdfTransparent", "ShaderNodeMixShader"))
for a_, b_ in ((i_.outputs["Color"], e_.inputs["Color"]), (i_.outputs["Alpha"], x_.inputs[0]), (t_.outputs[0], x_.inputs[1]), (e_.outputs[0], x_.inputs[2]), (x_.outputs[0], at_.inputs[0])):
    nt.links.new(a_, b_)
M.surface_render_method = "BLENDED"
WF = "C:/Windows/Fonts/"
FONT = {k: bpy.data.fonts.load(WF + f) for k, f in (("bash", "seguibl.ttf"), ("medium", "segoeuib.ttf"), ("regular", "seguisb.ttf")) if os.path.exists(WF + f)}
lin = lambda c: tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c)
hx = lambda s: tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))
INK, JADE, CORAL, GOLD, CREAM, PURPLE_C, WHITE = map(hx, ("0b0e1c", "3ff0c8", "ff7a6b", "ffcf6a", "fff1d6", "e254e8", "ffffff"))
DL, LAYER = [], [0]
ALPHA = [1.0]


def add(data, col, al, x=0, y=0, s=1.0, rot=0.0, sx=None):
    if al * ALPHA[0] <= .004:
        return
    o = bpy.data.objects.new("h", data)
    LAYER[0] += .02
    o.location, o.rotation_euler, o.scale = (x, y, LAYER[0]), (0, 0, rot), (s if sx is None else sx, s, 1)
    o.color = (*lin(col), min(1, al * ALPHA[0]))
    sc.collection.objects.link(o); DL.append(o)


def poly(pts, col, al=1.0, faces=None, **k):
    me = bpy.data.meshes.new("h"); me.from_pydata([(p[0], p[1], 0) for p in pts], [], faces or [tuple(range(len(pts)))]); me.materials.append(M); add(me, col, al, **k)


def bar(x, y, w, h, col, al=1.0, sk=.45):
    if w > .5: poly([(x, y), (x + w, y), (x + w + h * sk, y + h), (x + h * sk, y + h)], col, al)


CIRC = [(math.cos(2 * math.pi * i / 56), math.sin(2 * math.pi * i / 56)) for i in range(56)]
def disc(x, y, rad, col, al=1.0): poly([(a * rad, b * rad) for a, b in CIRC], col, al, x=x, y=y)
def arc(x, y, r0, r1, u, col, al=1.0, start=math.pi / 2):
    if u <= 0: return
    n = max(3, int(64 * u)); v, f = [], []
    for i in range(n + 1):
        t = start - 2 * math.pi * u * i / n
        v += [(r0 * math.cos(t), r0 * math.sin(t)), (r1 * math.cos(t), r1 * math.sin(t))]
        if i: f.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    poly(v, col, al, f, x=x, y=y)
def petal(L, w, r0=0):
    a = [(w * math.sin(math.pi * (t / 10) ** .8) if t < 10 else 0, r0 + L * t / 10) for t in range(11)]
    return a + [(-x, y) for x, y in reversed(a[1:-1])]
def lotus(x, y, rad, col, al=1.0, n=8, rot=0.0, w=.30, r0=.42):
    p = petal(rad * (1 - r0) * 1.0, rad * w, rad * r0)
    for i in range(n): poly(p, col, al, x=x, y=y, rot=rot + 2 * math.pi * i / n)
def text(s, x, y, size, col, al=1.0, f="bash", ax="CENTER", out=2.2, rot=0.0, sx=None, ocol=INK):
    def make():
        c = bpy.data.curves.new("t", "FONT"); c.body, c.size, c.align_x, c.align_y = s, size, ax, "CENTER"
        c.font = FONT.get(f) or next(iter(FONT.values())); c.materials.append(M); return c
    if out:
        c = make(); c.offset = out; add(c, ocol, al * .85, x=x, y=y - out * .6, rot=rot, sx=sx)
    add(make(), col, al, x=x, y=y, rot=rot, sx=sx)
def paw(x, y, s, col, al=1.0, rot=0.0):
    c_, s_ = math.cos(rot), math.sin(rot); P = lambda u, v: (x + s * (u * c_ - v * s_), y + s * (u * s_ + v * c_))
    for k, tintColor in ((1.22, INK), (1.0, col)):
        poly([(a * 13 * s * k, (b * 10 - 2 * (a * a) * 2) * s * k) for a, b in CIRC], tintColor, al, x=P(0, -3)[0], y=P(0, -3)[1], rot=rot)
        for u, v in ((-14, 9), (-5, 16), (5, 16), (14, 9)): disc(*P(u, v), 5.2 * s * k, tintColor, al)


clamp = lambda x, a=0, b=1: max(a, min(b, x))
smooth = lambda u: (lambda q: q * q * (3 - 2 * q))(clamp(u))
def pop(u): u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2       # pop in, overshoot slightly
def lerpk(g, pts):
    if g <= pts[0][0]: return pts[0][1]
    for (a, x), (b, y) in zip(pts, pts[1:]):
        if g <= b: return x + (y - x) * (g - a) / max(1e-6, b - a)
    return pts[-1][1]


KEYC = {"J": JADE, "K": GOLD, "L": CORAL}
def button(k, x, y, s, press=0.0, al=1.0, rot=0.0):
    """8-petal lotus button: dark outer petals, colored inner petals, icon label, letter."""
    c = KEYC[k]; s = s * (1 - .14 * press)
    disc(x, y - 5 * s * (1 - press), 50 * s, INK, al * .55)
    lotus(x, y, 74 * s, INK, al, rot=rot + .39, w=.32); lotus(x, y, 68 * s, tuple(v * .62 for v in c), al, rot=rot + .39, w=.27)
    lotus(x, y, 66 * s, INK, al, rot=rot, w=.33); lotus(x, y, 61 * s, c, al, rot=rot, w=.28)
    disc(x, y, 38 * s, INK, al); disc(x, y, 34 * s, tuple(v * (1 - .0 * press) for v in c) if press > .5 else hx("1b2140"), al)
    arc(x, y, 34 * s, 37 * s, 1, c, al)
    text(k, x, y + 1, 50 * s, INK if press > .5 else WHITE, al, out=0)


def edge_focus(al, col, g):
    """Focus lines at the frame edges during slow motion."""
    rn = random.Random(int(g // 2))
    for i in range(46):
        a = 2 * math.pi * (i + rn.random()) / 46; r1 = rn.uniform(430, 640); w = rn.uniform(.006, .020)
        poly([(r1 * math.cos(a), r1 * .66 * math.sin(a)), (900 * math.cos(a - w), 700 * math.sin(a - w)), (900 * math.cos(a + w), 700 * math.sin(a + w))], col, al * rn.uniform(.10, .34))


def result(x, y, u, s, col, ring=True):
    if 0 <= u < 1:
        q = 1 - smooth((u - .65) / .35)
        for j in range(8 if ring else 0):
            a = j * math.pi / 4 + .2; d = 60 + 95 * (1 - (1 - u) ** 3)
            poly(petal(26 * (1 - u) + 6, 7 * (1 - u) + 1), col, q, x=x + d * math.cos(a), y=y + d * math.sin(a), rot=a - math.pi / 2)
        R = 96 + 70 * (1 - (1 - u) ** 3)
        if ring: arc(x, y, R, R + 9 * (1 - u), 1, WHITE, q * .7 * (1 - u))
        text(s, x, y, 46 * (1.7 - .7 * smooth(u * 5)), col, q * smooth(u * 8), out=3.4)


g_hit = {f: gl(f) for f in (126, 135, 144, 154, 243)}
DMG = {126: "1.280", 135: "1.640", 144: "2.350", 154: "4.120", 243: "38.888"}
COMBO = [(gl(125), 3), (gl(135), 5), (gl(137), 6), (gl(142), 9), (gl(144), 12), (gl(154), 18)]
BOSS_HP = [(g_hit[126], 1), (g_hit[126] + 3, .93), (g_hit[135], .93), (g_hit[135] + 3, .85), (g_hit[144], .85), (g_hit[144] + 3, .74), (g_hit[154], .74), (g_hit[154] + 4, .56),
       (gl(222), .56), (gl(238), .17), (g_hit[243], .17), (g_hit[243] + 5, 0)]
PHP = [(gl(100), 1), (gl(100) + 5, .94), (gl(203), .94), (gl(220), .58), (gl(300), .58)]
LOTUS = [(gl(66), .15), (gl(80), .35), (g_hit[126], .35), (g_hit[154], .70), (gl(174), .70), (gl(191), 1), (gl(200), .9), (gl(238), .06)]
QPOS = {3: (0, -205), 4: (-330, -170), 5: (300, -190), 6: (-320, -150), 7: (310, -165), 10: (0, -205)}


def panel(g):
    a = smooth((g - gl(5)) / 12) * (1 - smooth((g - gl(258)) / 10)); ALPHA[0] = a
    if a > 0:
        x, y = -600 - 60 * (1 - a), 296
        hurt = g > gl(203) and g < gl(221)
        jx = random.Random(int(g)).uniform(-3, 3) if hurt else 0
        x += jx
        lotus(x + 34, y - 6, 50, INK, .9, w=.34, r0=.3); lotus(x + 34, y - 6, 45, hx("28406a"), 1, w=.28, r0=.3); disc(x + 34, y - 6, 30, INK)
        for s in (-1, 1):
            poly([(s * 5, 12), (s * 19, 27), (s * 21, 4)], hx("2a2f4a"), x=x + 34, y=y - 6); disc(x + 34 + s * 9, y - 5, 5.4, JADE); poly([(-1.3, -4), (1.3, -4), (1.3, 4), (-1.3, 4)], INK, x=x + 34 + s * 9, y=y - 5)
        poly([(-3, 0), (3, 0), (0, -3.5)], CORAL, x=x + 34, y=y - 15)
        text("MẶC LIÊN", x + 94, y + 30, 24, CREAM, ax="LEFT")
        bar(x + 88, y - 8, 312, 20, INK, .85); h, lag = lerpk(g, PHP), lerpk(g - 9, PHP)
        bar(x + 92, y - 5, 302 * lag, 14, WHITE, .75); bar(x + 92, y - 5, 302 * h, 14, CORAL if h < .6 and int(g) % 6 < 3 else JADE); bar(x + 92 + 3.4, y + 3, 302 * h - 3, 5, WHITE, .30)
        lotusPower = lerpk(g, LOTUS)
        for i in range(5):                                          # green lotus: five lotus petals
            fl = clamp(lotusPower * 5 - i); cx, cy = x + 104 + i * 30, y - 33
            poly(petal(30, 9.5), INK, .9, x=cx, y=cy); poly(petal(25, 6.8), hx("4a4030"), 1, x=cx, y=cy + 2.5)
            if fl > .02: poly(petal(25 * (.3 + .7 * fl), 6.8 * (.3 + .7 * fl)), GOLD, 1, x=cx, y=cy + 2.5)
        if lotusPower > .98 and int(g) % 8 < 5: text("SEN LỰC ĐẦY", x + 262, y - 22, 17, GOLD, ax="LEFT", out=1.6)
    b = smooth((g - gl(44)) / 10) * (1 - smooth((g - gl(258)) / 10)); ALPHA[0] = b
    if b > 0:
        x, y = 208 + 60 * (1 - b), 296; h, lag = lerpk(g, BOSS_HP), lerpk(g - 12, BOSS_HP)
        j = max((1 - (g - v) / 8 for v in g_hit.values() if 0 <= g - v < 8), default=0); rn = random.Random(int(g)); x += rn.uniform(-7, 7) * j; y += rn.uniform(-4, 4) * j
        text("GIÁP UYÊN", x + 390, y + 30, 24, CREAM, ax="RIGHT"); text("Hộ thần đáy hồ", x + 236, y + 29, 18, hx("d9b9e8"), ax="RIGHT", f="regular", out=1.4)
        bar(x - 4, y - 8, 398, 20, INK, .85)
        W_ = 388
        bar(x + W_ * (1 - lag), y - 5, W_ * lag, 14, WHITE, .8); bar(x + W_ * (1 - h), y - 5, W_ * h, 14, PURPLE_C); bar(x + W_ * (1 - h) + 3.4, y + 3, W_ * h - 3, 5, WHITE, .28)
        for i in range(1, 4): bar(x + W_ * i / 4, y - 7, 3, 18, INK)
    ALPHA[0] = 1


def draw(g):
    """g = frame index in the full film (from 0)"""
    LAYER[0] = 0; ALPHA[0] = 1; b = g - (INTRO - XF); t = T[int(b)] if 0 <= b < OUTN else (0 if b < 0 else 336)
    # dark bars top and bottom during cinematic scenes
    cine = max(1 - smooth((g - 20) / 14) * 0 if g < 226 else 1 - smooth((g - 226) / 14), smooth((g - gl(258)) / 12))
    hgt = 40 * cine
    if hgt > 1:
        for s in (-1, 1): poly([(-645, s * 365), (645, s * 365), (645, s * (360 - hgt)), (-645, s * (360 - hgt))], hx("05060c"), 1)
    foc = 0
    for i, (rat3, k, lb, a, p) in enumerate(QTE):
        if i > 2 and a - 2 <= g <= p + 2: foc = max(foc, min(smooth((g - a + 2) / 5), smooth((p + 2 - g) / 4)))
    if foc > 0:
        kc = JADE if g < QTE[9][3] else GOLD if g < QTE[10][3] else CORAL
        edge_focus(foc, kc, g)
    panel(g)
    # monster name banner
    u = (g - gl(38)) / (gl(54.9) - gl(38))
    if 0 <= u <= 1:
        q = smooth(u * 5) * smooth((1 - u) * 6)
        poly([(-420 * q, -262), (440 * q, -262), (420 * q, -178), (-440 * q, -178)], INK, .72 * q); poly([(-420 * q, -264), (440 * q, -264), (439 * q, -260), (-421 * q, -260)], PURPLE_C, q); poly([(-440 * q, -180), (420 * q, -180), (419 * q, -176), (-441 * q, -176)], PURPLE_C, q)
        text("GIÁP UYÊN", 0, -206 , 54 * (1.25 - .25 * q), CREAM, q); text("HỘ THẦN ĐÁY HỒ", 0, -247, 23, hx("e6b8f0"), q, f="medium", out=1.5)
    # combo + damage
    cur = [c for c in COMBO if g >= c[0]]
    if cur and g < gl(154) + 34:
        f0, n = cur[-1]; q = 1 - smooth((g - gl(154) - 24) / 10); z = 1 + .55 * (1 - smooth((g - f0) / 6))
        text(str(n), 500, 128, 104 * z, GOLD, q, rot=.09, out=4); text("ĐÒN LIÊN HOÀN", 496, 66, 23, CREAM, q, rot=.09)
        w = clamp(1 - (g - f0) / 40); bar(408, 40, 176 * w, 6, GOLD, q)
    for f, gh in g_hit.items():
        k = int(g - gh)
        if 0 <= k < 22:
            pts = CAMJ["hits"][str(f)]; p = pts[min(k, len(pts) - 1)]; big = f == 243
            x, y = clamp(p[0], -430, 430), clamp(p[1], -150, 190); q = 1 - smooth((k - 14) / 8)
            text(DMG[f], x + 30, y + 40 + 3.2 * k, (92 if big else 58) * (1.9 - .9 * smooth(k / 4)), CORAL if big else GOLD, q, rot=.10, out=4)
            if big or f == 154: text("CHÍ MẠNG!", x + 30, y + 96 + 3.2 * k + (24 if big else 0), 26, WHITE, q, rot=.10)
    # buttons
    for i, (rat3, k, lb, a, p) in enumerate(QTE):
        if g < a - 1 or g > p + 24: continue
        x, y = QPOS.get(i, (0, -192)); c = KEYC[k]
        if rat3 == "tap":
            if g < p:
                u = clamp((g - a) / (p - a)); s = pop((g - a + 1) / 5) * (1.0 if i < 3 else 1.12)
                near = clamp((u - .72) / .28)
                button(k, x, y, s * (1 + .05 * math.sin(g * 1.3) * near), rot=.10 * math.sin(g * .2))
                R = (128 - 60 * u) * s; arc(x, y, R - 3.5, R + 3.5, 1, WHITE if near else c, .95); arc(x, y, 72 * s, 74 * s, 1, CREAM, .35)       # closing ring
                text(lb, x, y + 158 * s, 36 if i < 3 else 46, CREAM, out=3)
                paw(x + 74 - 34 * near, y - 62 + 24 * near, 1.35, CREAM, 1, .5)
            else:
                e = (g - p) / 22
                if g - p < 5: button(k, x, y, 1.12, 1.0, 1 - (g - p) / 6); paw(x + 30, y - 30, 1.35, CREAM, 1 - (g - p) / 6, .5)
                result(x, y, e, "HOÀN HẢO!" if i != 5 else "TUYỆT ĐẸP!", c)
        elif rat3 == "keep":
            y = -200
            if g < p:
                u = clamp((g - a - 4) / (p - a - 4)); s = pop((g - a + 1) / 5) * 1.12; shake = 2.5 * u; rn = random.Random(int(g)); x += rn.uniform(-shake, shake)
                arc(x, y, 80, 94, 1, INK, .8); arc(x, y, 82, 92, u, GOLD); button(k, x, y, s, 1.0 if g > a + 4 else 0, rot=u * 1.2)
                text(lb, x, y + 124, 34, CREAM); text(f"{int(u * 100)}%", x + 142, y, 36, GOLD); paw(x + 36, y - 34, 1.35, CREAM, 1, .5)
            else: result(x, 96, (g - p) / 22, "ĐẦY SEN LỰC!", GOLD, False)
        else:                                                        # rapid tapping
            if g < p:
                n = sum(m <= g for m in MASH); last = max([m for m in MASH if m <= g], default=-99); dn = clamp(1 - (g - last) / 2.2)
                s = pop((g - a + 1) / 5) * (1.25 + .10 * clamp(n / 20)); rn = random.Random(int(g) * 7); w = 2 + 5 * n / len(MASH); x, y = rn.uniform(-w, w) * dn, -178
                for m in MASH:                                       # ripple on each press
                    q = (g - m) / 9
                    if 0 <= q < 1: arc(x, y, (70 + 90 * q) * 1.2, (70 + 90 * q) * 1.2 + 7 * (1 - q), 1, JADE if n % 2 else GOLD, (1 - q) * .8)
                button(k, x, y, s, dn, rot=n * .13)
                paw(x + 74 - 40 * dn, y - 66 + 32 * dn, 1.75, CREAM, 1, .5); paw(x - 80 + 0, y - 60 - 6 * dn, 1.1, CORAL, .0, -.4)
                text("NHẤN LIÊN TỤC!", 0, y + 124, 46 * (1 + .07 * dn), GOLD if int(g) % 6 < 3 else WHITE, out=3.4, rot=.0)
                text(f"x{n}", x + 168, y + 6, 58 * (1 + .30 * dn), JADE, rot=.10, out=3.4)
                ts = T[int(clamp(b, 0, OUTN - 1))]; pos = lerpk(ts, CLASH); X0, W_ = -330, 660; yy = -318      # tug-of-war bar positioned at the contact point
                bar(X0 - 6, yy - 4, W_ + 12, 28, INK, .9); bar(X0, yy, W_ * pos, 20, JADE); bar(X0 + W_ * pos, yy, W_ * (1 - pos), 20, PURPLE_C); bar(X0 + 4, yy + 11, W_ - 4, 7, WHITE, .22)
                cx = X0 + W_ * pos + 4; lotus(cx, yy + 10, 30 + 5 * dn, INK, 1, rot=g * .12, w=.34, r0=.1); lotus(cx, yy + 10, 26 + 5 * dn, CREAM, 1, rot=g * .12, w=.28, r0=.1); disc(cx, yy + 10, 8, GOLD)
                if pos < .25 and int(g) % 8 < 5: text("NGUY HIỂM!", 0, 176, 40, CORAL, out=3)
                if pos > .55: text("ĐẨY LÙI!", 0, 176, 40, JADE, out=3)
            else: result(0, 110, (g - p) / 22, "BỨT PHÁ!", GOLD, False)
    # flash the frame on a successful press
    for i, (rat3, k, lb, a, p) in enumerate(QTE):
        q = (g - p) / 4
        if i > 2 and 0 <= q < 1: poly([(-645, -365), (645, -365), (645, 365), (-645, 365)], WHITE, .30 * (1 - q) ** 2)
    # victory
    v = g - gl(284)
    if v >= 0:
        q = smooth(v / 9); z = 1.5 - .5 * q
        lotus(-400, 70, 120 * q, hx("17324a"), .85 * q, 12, rot=g * .012, w=.2, r0=.2); lotus(-400, 70, 96 * q, GOLD, q, 8, rot=-g * .015, w=.24, r0=.36); disc(-400, 70, 47 * q, INK, q); text("S", -400, 72, 82 * z, GOLD, q, out=0)
        text("CHIẾN THẮNG", -400, -76, 50 * z, CREAM, q, out=3.4)
        for i, s_ in enumerate((f"Đòn liên hoàn   18", f"Số lần nhấn   {len(MASH) + 10}", "Hoàn hảo   8 / 8")):
            q2 = smooth((v - 10 - 6 * i) / 7); text(s_, -400 - 40 * (1 - q2), -130 - 38 * i, 29, hx("d5f5ee"), q2, f="medium", out=1.8)


def render(g, path):
    for o in DL:
        d = o.data; bpy.data.objects.remove(o)
        (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.curves).remove(d)
    DL.clear(); draw(g); r.filepath = path; bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    mode, *a = sys.argv[sys.argv.index("--") + 1:]; t0 = time.time()
    idx = [int(float(x)) for x in a[0].split(",")] if mode == "stills" else range(int(a[0]), int(a[1])); dr = a[-1]
    for g in idx: render(g, os.path.join(dr, f"f_{g+1:04d}.png"))
    print("HUD", len(idx), "frame", round(time.time() - t0, 1), "s")
