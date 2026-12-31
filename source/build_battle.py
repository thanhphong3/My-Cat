"""Original battle: Ink Lotus versus Abyss Shell (the giant stone turtle). Creates battle.blend.
Reuses the utility functions, lotus pond and post-processing of build_star_seed.py; the cat comes from spirit_beast_ink_lotus.py."""
import ast, os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "build_star_seed.py"), encoding="utf-8").read()
head = SRC[:SRC.index("# ---------------------------------------------------------------- Hat Sao: ba lop canh")]
head = head.replace("FPS, END = 24, 240", "FPS, END = 24, 336").replace("= 36, 76, 106, 138, 146", "= 100, 76, 106, 138, 146")
exec(compile(head, "chung", "exec"))
for n in ast.parse(SRC).body:                       # grab a few more helper functions
    if isinstance(n, ast.FunctionDef) and n.name in ("profile", "light"):
        exec(ast.get_source_segment(SRC, n))
from mathutils import noise, Quaternion, Matrix
H = 2.0
C_FOE = collection("GiapUyen")
C_LOT = collection("SenNo")

# ================================================================= Ink Lotus
LAND_AT = POP + 24
exec(compile(open(os.path.join(HERE, "spirit_beast_ink_lotus.py"), encoding="utf-8").read(), "mac_lien", "exec"))
for o in C_PET.objects:
    o.animation_data_clear()
    o.hide_render = False
PET.scale = (1.25,) * 3
G = bpy.data.objects
for s in (-1, 1):
    G[f"Mat{s}"].scale = (1.0, .55, 1.08)

# ================================================================= Abyss Shell
FS = 1.5
FOE = obj("GiapUyen_Goc", None, C_FOE, scale=(FS,) * 3)
M_ROCK = pbr("DaVuc", (.095, .125, .20), .82)
M_ROCK2 = pbr("DaToi", (.045, .055, .10), .85)
M_MOSS = pbr("Reu", (.03, .20, .16), .9)
M_SPIKE = pbr("TinhThe", (.32, .07, .42), .25, coat=.6, emit=(.65, .10, .85), power=.9)
M_RAGE = glow("NutTim", (.95, .16, .85), 7)
M_CALM = glow("NutNgoc", (.25, 1.0, .80), 3.2)


def tube(name, pts, radii, mat, col, parent=None, seg=10, smooth=True):
    pts = [Vector(p) for p in pts]
    v, f, ref = [], [], Vector((.13, .97, .21))
    for i, c in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        sd = d.cross(ref).normalized()
        up = sd.cross(d)
        v += [c + (sd * math.cos(2 * math.pi * j / seg) + up * math.sin(2 * math.pi * j / seg)) * radii[i] for j in range(seg)]
        if i:
            f += [((i - 1) * seg + j, (i - 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg, i * seg + j) for j in range(seg)]
    f += [tuple(range(seg))[::-1], tuple(range(len(v) - seg, len(v)))]
    return obj(name, mesh(name, v, f, [mat], smooth), col, parent)


def rock(name, loc, scl, mat, col, parent=None, amp=.12, seg=22, rings=13, freq=1.6):
    o = ball(name, 1, mat, col, parent, loc, scl, seg=seg, rings=rings)
    off = Vector((random.uniform(0, 50),) * 3)
    for vt in o.data.vertices:
        vt.co *= 1 + amp * noise.noise(vt.co * freq + off) * 1.7
    o.data.polygons.foreach_set("use_smooth", [False] * len(o.data.polygons))
    return o


SC, SR = Vector((0, 0, 2.7)), Vector((3.5, 2.9, 2.3))


def on_shell(az, elv, k=1.0):
    return SC + Vector((SR.x * math.cos(az) * math.cos(elv), SR.y * math.sin(az) * math.cos(elv), SR.z * math.sin(elv))) * k


rock("MaiDa", SC, SR, M_ROCK, C_FOE, FOE, .10, 34, 20)
rock("BungDa", (0, -.2, 1.75), (3.0, 2.55, 1.3), M_ROCK2, C_FOE, FOE, .08)
for i in range(9):                                 # rock and moss layers on the shell
    az, elv = random.uniform(0, 6.28), random.uniform(.45, 1.2)
    rock(f"TangDa{i}", on_shell(az, elv, .97), [random.uniform(.35, .75) for _ in range(3)], M_MOSS if i % 2 else M_ROCK, C_FOE, FOE, .2, 10, 7)
SPIKES = []
for i in range(13):
    az, elv = i * 2.4, random.uniform(.55, 1.35)
    p, h = on_shell(az, elv, .93), random.uniform(.9, 2.0)
    d = (p - SC + Vector((0, 0, 1.2))).normalized()
    SPIKES.append(tube(f"GaiTinhThe{i}", [p, p + d * h * .55, p + d * h], [.30, .22, .01], M_SPIKE, C_FOE, FOE, 6, False))
CR, CC = [], []
for i in range(11):                                # glowing cracks on the shell
    az, pts = 2 * math.pi * i / 11 + .2, []
    for k in range(9):
        pts.append(on_shell(az, 1.25 - 1.25 * k / 8, 1.055))
        az += random.uniform(-.19, .19)
    rad = [.055 * math.sin(math.pi * (k + .6) / 9.2) + .012 for k in range(9)]
    CR.append(tube(f"NutTim{i}", pts, rad, M_RAGE, C_FOE, FOE, 6))
    CC.append(tube(f"NutNgoc{i}", pts, rad, M_CALM, C_FOE, FOE, 6))
CORE_L = Vector((0, -2.78, 1.95))
core = ball("LoiGian", .60, M_RAGE, C_FOE, FOE, loc=CORE_L)
CR.append(core)
CC.append(ball("LoiTinh", .52, M_CALM, C_FOE, FOE, loc=CORE_L))
for i, (x, z, r_) in enumerate(((-1.25, 3.05, .35), (-.45, 3.45, .12), (.45, 3.45, -.12), (1.25, 3.05, -.35))):
    y = -2.9 * math.sqrt(1 - (x / 3.5) ** 2 - ((z - 2.7) / 2.3) ** 2) - .10
    CR.append(ball(f"MatQuai{i}", .34, M_RAGE, C_FOE, FOE, loc=(x, y, z), scale=(.85, .35, .36), rot=(0, r_ * 1.6, x * .25)))
    rock(f"MayDa{i}", (x, y - .02, z + .22), (.42, .26, .15), M_ROCK2, C_FOE, FOE, .1, 10, 7).rotation_euler = (0, r_ * 1.6, 0)
for s in (-1, 1):
    for i, y in enumerate((-1.2, .3, 1.7)):
        tube(f"ChanCua{s}{i}", [(s * 2.4, y, 1.9), (s * 3.9, y * 1.3, 3.0), (s * 4.7, y * 1.6, 1.4), (s * 5.1, y * 1.8, -1.6)],
             [.55, .48, .36, .08], M_ROCK, C_FOE, FOE, 7, False)
ARM, PIN, ARM_L, ARM_LEN = {}, {}, {}, 5.4
for s in (-1, 1):
    ARM_L[s] = Vector((s * 2.8, -1.5, 2.5))
    a = ARM[s] = obj(f"TayCua{s}", None, C_FOE, FOE, loc=ARM_L[s])
    a.rotation_mode = "QUATERNION"
    rock(f"Vai{s}", (0, 0, 0), (.75, .75, .75), M_ROCK, C_FOE, a, .12, 14, 9)
    rock(f"CanhTay{s}", (0, -1.2, 0), (.50, 1.15, .50), M_ROCK2, C_FOE, a, .12, 12, 9)
    rock(f"CangGoc{s}", (0, -2.9, 0), (1.05, 1.15, .95), M_ROCK, C_FOE, a, .12, 16, 11)
    for u in (-1, 1):
        p = PIN[s, u] = obj(f"Kep{s}{u}", None, C_FOE, a, loc=(0, -3.5, u * .3))
        tube(f"KepDa{s}{u}", [(0, 0, 0), (0, -.6, u * .55), (0, -1.3, u * .52), (0, -1.9, u * .02)], [.55, .50, .32, .02], M_ROCK, C_FOE, p, 7, False)
        CR.append(tube(f"KepNut{s}{u}", [(.02, .1, u * .57), (.02, -.6, u * 1.03), (.02, -1.3, u * .84)], [.02, .07, .02], M_RAGE, C_FOE, p, 6))

FACE = math.radians(-50)


def foe(f, loc, tilt=0.0, roll=0.0, interp="BEZIER", ease="AUTO", a=FACE):
    key(FOE, "location", {f: loc}, interp=interp, ease=ease)
    key(FOE, "rotation_euler", {f: (tilt, roll, a)}, interp=interp, ease=ease)


def arm(f, s, target, open_=.35, interp="BEZIER", ease="AUTO"):
    """Aim the foreleg at a point in the world, stretching slightly to reach."""
    scene.frame_set(f)
    d = FOE.matrix_world.inverted() @ Vector(target) - ARM_L[s]
    q = d.to_track_quat("-Y", "Z")
    key(ARM[s], "rotation_quaternion", {f: q}, interp=interp, ease=ease)
    k = max(.75, min(1.35, d.length / ARM_LEN))
    key(ARM[s], "scale", {f: (1, k, 1)}, interp=interp, ease=ease)
    for u in (-1, 1):
        key(PIN[s, u], "rotation_euler", {f: -u * open_}, index=0, interp=interp)


def core_at(f):
    scene.frame_set(f)
    return FOE.matrix_world @ (CORE_L + Vector((0, -.6, 0)))


# ================================================================= effects
def matf(name, color, power, soft=0):
    m = glow(name, color, power, True)
    return soften(m, soft) if soft else m


F_WATER, F_TEAL, F_GOLD, F_RAGE = (matf(n, c, p) for n, c, p in (
    ("SongNuoc", (.55, .95, 1), 1.6), ("SongNgoc", (.2, 1, .8), 4), ("SongKim", (1, .75, .3), 4.5), ("SongTim", (.95, .2, .9), 4.5)))
S_WHITE, S_TEAL, S_GOLD, S_RAGE = (matf(n, c, p, k) for n, c, p, k in (
    ("LoeTrang", (1, .95, .85), 3, 5), ("LoeNgoc", (.3, 1, .85), 4, 2), ("LoeKim", (1, .78, .36), 5, 2), ("LoeTim", (.95, .25, .95), 5, 2)))
P_WATER, P_TEAL, P_GOLD, P_RAGE = (glow(n, c, p) for n, c, p in (
    ("HatNuoc", (.6, .93, 1), 1.5), ("HatNgoc", (.3, 1, .82), 7), ("HatKim", (1, .76, .32), 8), ("HatTim", (.95, .25, .95), 7)))
_n = [0]


def nm(b):
    _n[0] += 1
    return f"{b}_{_n[0]}"


def fade(o, f0, f1, a0=1.0):
    key(o, "color", {f0: (1, 1, 1, a0), f1: (1, 1, 1, 0)}, interp="LINEAR")
    show_between(o, f0, f1)


def ring(pos, mat, f, r1, life, width=.06, a0=.8, toward=None):
    N, v, fc = 80, [], []
    for i in range(N):
        a, k = 2 * math.pi * i / N, (i + 1) % N
        v += [(math.cos(a), math.sin(a), 0), ((1 - width) * math.cos(a), (1 - width) * math.sin(a), 0)]
        fc.append((2 * i, 2 * k, 2 * k + 1, 2 * i + 1))
    n = nm("Vong")
    o = obj(n, mesh(n, v, fc, [mat]), C_FX, loc=pos)
    if toward:
        o.rotation_euler = Vector(toward).to_track_quat("Z", "Y").to_euler()
    key(o, "scale", {f: (.15, .15, 1), f + life: (r1, r1, 1)}, interp="CUBIC", ease="EASE_OUT")
    fade(o, f, f + life, a0)


def flash(pos, mat, f, r, life=8, a0=1.0):
    o = ball(nm("Loe"), 1, mat, C_FX, loc=pos, seg=32, rings=18)
    key(o, "scale", {f: (r * .25,) * 3, f + max(2, life // 3): (r,) * 3, f + life: (r * 1.12,) * 3}, interp="QUAD", ease="EASE_OUT")
    fade(o, f, f + life, a0)


def spray(pos, mat, f, n, speed, g, life, size, up=.4, rocks=False):
    for i in range(n):
        d = Vector((random.gauss(0, 1), random.gauss(0, 1), abs(random.gauss(0, 1)) * up * 2)).normalized()
        vel, L, sz = d * speed * random.uniform(.35, 1), int(life * random.uniform(.6, 1)), size * random.uniform(.5, 1.3)
        if rocks:
            o = rock(nm("Manh"), pos, (sz, sz * random.uniform(.6, 1), sz * random.uniform(.6, 1)), mat, C_FX, None, .25, 7, 5)
            key(o, "rotation_euler", {f: (0, 0, 0), f + L: [random.uniform(-9, 9) for _ in range(3)]}, interp="LINEAR")
            s0 = tuple(o.scale)
        else:
            o = ball(nm("Hat"), sz, mat, C_FX, seg=8, rings=5)
            s0 = (1, 1, 1)
        for k in range(0, L + 1, 4):
            t = k / FPS
            o.location = Vector(pos) + vel * t + Vector((0, 0, -.5 * g * t * t))
            o.keyframe_insert("location", frame=f + k)
        key(o, "scale", {f: s0, f + int(L * .6): s0, f + L: (.01,) * 3})
        show_between(o, f, f + L)


def splash(pos, f, r, h, life=26):
    """Crown-shaped water column + droplets + ripples."""
    for j, (rr, hh) in enumerate(((1, 1), (.62, 1.45))):
        SEG, v, fc = 36, [], []
        for i in range(SEG):
            a = 2 * math.pi * i / SEG
            t = 1 if i % 2 else random.uniform(.45, .8)
            for q in range(5):
                w = q / 4 * t
                rad = .55 + .45 * w ** 1.6
                v.append((rad * math.cos(a), rad * math.sin(a), w))
        for i in range(SEG):
            k = (i + 1) % SEG
            fc += [(i * 5 + q, k * 5 + q, k * 5 + q + 1, i * 5 + q + 1) for q in range(4)]
        n = nm("CotNuoc")
        o = obj(n, mesh(n, v, fc, [F_WATER]), C_FX, loc=(pos[0], pos[1], -.05))
        key(o, "scale", {f: (r * rr * .5, r * rr * .5, .05), f + 7: (r * rr, r * rr, h * hh), f + life: (r * rr * 1.35, r * rr * 1.35, .05)})
        fade(o, f, f + life, .24)
    spray((pos[0], pos[1], .3), P_WATER, f, 26, h * 2.6, 13, 30, .035 * r + .03, 1.2)
    for j in range(3):
        ring((pos[0], pos[1], .03 + j * .006), F_WATER, f + j * 5, r * (3.4 - .6 * j), 32, .035, .6)


def streak(a, b, f, mat, w=.16, life=11, bow=.9):
    """Light trail of the claw swipe, slightly curved."""
    a, b = Vector(a), Vector(b)
    side = (b - a).cross(Vector((0, 1, 0))).normalized() * bow
    pts = [a.lerp(b, t / 16) + side * math.sin(math.pi * t / 16) for t in range(17)]
    o = tube(nm("Vet"), pts, [w * (.05 + .95 * (t / 16)) * (1 if t < 16 else .2) for t in range(17)], mat, C_FX)
    fade(o, f, f + life, .9)


def beam(a, mat_in, mat_out, w, frames):
    """frames = {frame: end point}; two layers: bright core and glow."""
    a = Vector(a)
    f0, f1 = min(frames), max(frames)
    for mat, k, al in ((mat_out, 1, .85), (mat_in, .42, 1)):
        n = nm("Tia")
        v, fc, SEG, NN = [], [], 20, 16
        for i in range(NN + 1):
            t = i / NN
            rad = (.35 + .65 * min(1, t * 5)) if t < 1 else 1.0
            v += [(rad * math.cos(2 * math.pi * j / SEG), rad * math.sin(2 * math.pi * j / SEG), t) for j in range(SEG)]
        fc = [(i * SEG + j, i * SEG + (j + 1) % SEG, (i + 1) * SEG + (j + 1) % SEG, (i + 1) * SEG + j) for i in range(NN) for j in range(SEG)]
        o = obj(n, mesh(n, v, fc, [mat]), C_FX, loc=a)
        o.color = (1, 1, 1, al)
        o.rotation_mode = "QUATERNION"
        ks = sorted(frames)
        for f in range(f0, f1 + 1, 2):
            i = max(q for q, x in enumerate(ks) if x <= f)
            j = min(i + 1, len(ks) - 1)
            t = 0 if i == j else (f - ks[i]) / (ks[j] - ks[i])
            e_ = Vector(frames[ks[i]]).lerp(Vector(frames[ks[j]]), t * t * (3 - 2 * t))
            ww = w * k * random.uniform(.82, 1.18) * min(1, .15 + (f - f0) / 6)
            o.rotation_quaternion = (e_ - a).to_track_quat("Z", "Y")
            o.scale = (ww, ww, (e_ - a).length)
            o.keyframe_insert("rotation_quaternion", frame=f)
            o.keyframe_insert("scale", frame=f)
        show_between(o, f0, f1 + 1)


def light_lotus(pos, facing, f0, f1, r):
    """Lotus of light opening in front of the cat, slowly rotating."""
    root = obj("SenAnhSang", None, C_FX, loc=pos)
    root.rotation_mode = "QUATERNION"
    root.rotation_quaternion = Vector(facing).to_track_quat("Z", "Y")
    spin = obj("SenXoay", None, C_FX, root)
    key(spin, "rotation_euler", {f0: 0.0, f1: 4.2}, index=2, interp="LINEAR")
    key(spin, "scale", {f0: (.01,) * 3, f0 + 12: (r,) * 3, f1 - 5: (r * 1.1,) * 3, f1: (.01,) * 3}, interp="BACK", ease="EASE_OUT")
    for L, (n_, k, tilt, mat) in enumerate(((9, 1.0, 1.30, F_TEAL), (7, .72, 1.05, F_GOLD))):
        v, fc = [], []
        for q in range(13):
            t = q / 12
            w = .30 * math.sin(math.pi * (.05 + .95 * t)) ** .8 if q < 12 else .002
            v += [(u * w, .10 * abs(u), .25 + t) for u in (-1, -.86, .86, 1)]
            if q:
                c = 4 * q
                fc += [(c - 4, c - 3, c + 1, c), (c - 2, c - 1, c + 3, c + 2)]          # draw only the petal edges
        me = mesh(f"SenVien{L}", v, fc, [mat])
        for i in range(n_):
            h_ = obj(f"SenTruc{L}{i}", None, C_FX, spin, rot=(0, 0, 2 * math.pi * i / n_), scale=(k,) * 3)
            o = obj(f"SenCanh{L}{i}", me, C_FX, h_, rot=(tilt, 0, 0))
            o.color = (1, 1, 1, .9)
            show_between(o, f0, f1)


exec(compile(open(os.path.join(HERE, "cat_rig.py"), encoding="utf-8").read(), "meo_khop", "exec"))

# ================================================================= staging (24 frames/s)
A1, B1, C1, D1, E1, F1, G1 = 1, 55, 85, 119, 173, 240, 264
HOME = (-4.0, -1.0, .06)
TO_FOE = 2.19
pad = obj("LaNoiLon", lily("LaNoiLon", 1.5), C_ENV, loc=(-4, -1, 0), rot=(0, 0, 1.0))
key(pad, "scale", {99: (1, 1, 1), 102: (.01,) * 3})

# --- monster: position over time
foe(1, (10, 9, -13.5), -.15)
foe(12, (10, 9, -12), -.15, interp="CUBIC", ease="EASE_OUT")
foe(40, (10, 9, 0), .12)
foe(50, (10, 9, -.3), .02)
foe(86, (10, 9, -.2), -.22)
foe(92, (8, 8.2, .3), -.30, interp="QUAD", ease="EASE_IN")
foe(100, (2.6, 5.4, -.5), .28, interp="QUAD", ease="EASE_OUT")
foe(110, (2.6, 5.4, -.2), .05)
for i, f in enumerate((126, 135, 144, 154)):        # recoil when hit
    sgn = 1 if i % 2 else -1
    foe(f - 1, (3 + .5 * i, 5.5, -.2), .04, sgn * -.03)
    foe(f + 2, (3.5 + .5 * i, 5.8, -.4), -.17, sgn * .17)
foe(166, (7.5, 6.4, -.2), .02)
foe(184, (8, 6.6, .1), -.20)
foe(194, (8, 6.6, -.1), .06)
foe(222, (8, 6.6, -.1), .02)
foe(239, (8.8, 7.2, -.2), -.28)
foe(250, (9.4, 7.6, -.6), -.36)
foe(262, (9.4, 7.6, -4.6), 0, interp="CONSTANT")
foe(G1, (8, 6.5, -4.75), 0, a=-.35)
foe(300, (8, 6.5, -4.65), .012, a=-.35)
foe(END, (8, 6.5, -4.72), 0, a=-.35)
for s in (-1, 1):
    arm(12, s, (6 + s * 5, 2, -12), .1)
    arm(40, s, (8 + s * 8, 2, 11), .55)
    arm(50, s, (4 + s * 7, 1, 7), .25)
    arm(238, s, (3 + s * 5, 1, 7), .5)
    arm(252, s, (6 + s * 9, 4, 13), .7)
    arm(262, s, (8 + s * 6, 2, -8), .1)
arm(84, 1, (2, -1, 13), .55)
arm(93, 1, (0, 0, 14.5), .6, "QUAD", "EASE_IN")
arm(100, 1, (-4, -1, .2), .05)
arm(110, 1, (-4, -1, .4), .1)
arm(120, 1, (-3, -2, 4.5), .5)
arm(84, -1, (0, 6, 9), .3)
arm(112, -1, (-5, 6, 5), .3)
for i, f in enumerate((126, 135, 144, 154)):
    arm(f, 1, (12 + (i % 2), 0, 1.5 + 5 * (i % 2)), .5)
    arm(f, -1, (-5, 5, 9 - 5 * (i % 2)), .2)
for s in (-1, 1):
    arm(172, s, (3 + s * 7, 1, 5), .35)
    arm(188, s, (4 + s * 9, 1, 9), .7)
    arm(196, s, (0 + s * 6, 0, 5), .5)
for o in CR:                                        # purple -> jade after being purified
    key(o, "hide_render", {1: True, 36: False, 246: True}, interp="CONSTANT")
for o in CC:
    key(o, "hide_render", {1: True, 246: False}, interp="CONSTANT")
for o in SPIKES:
    key(o, "hide_render", {1: False, 244: True}, interp="CONSTANT")
key(core, "scale", {172: (1, 1, 1), 190: (1.75,) * 3, 193: (1.2,) * 3, 238: (1.5,) * 3})

# --- scene A: the monster rises
splash((8, 7), 13, 5.0, 5.5, 34)
splash((12, 8), 20, 4.2, 4.2, 30)
flash((6.2, 5.8, 3.4), S_RAGE, 37, 2.6, 12)

# --- scene B: charging up
for i, f in enumerate((66, 72, 78)):
    ring((-4, -1, .10 + .01 * i), F_TEAL if i % 2 == 0 else F_GOLD, f, 3.4, 16, .07)
for i in range(42):                                 # lotus petals / glow motes rising around the cat
    a, r0, f = random.uniform(0, 6.28), random.uniform(.7, 1.9), random.randint(62, 76)
    o = ball(nm("Boc"), random.uniform(.02, .05), P_TEAL if i % 3 else P_GOLD, C_FX, seg=8, rings=5)
    for k in range(5):
        o.location = (-4 + r0 * math.cos(a + k * .5), -1 + r0 * math.sin(a + k * .5), .1 + k * k * .16)
        o.keyframe_insert("location", frame=f + k * 4)
    show_between(o, f, f + 16)

# --- scene C: foreleg slams down, cat springs away
splash((-4, -1), 100, 3.4, 4.6, 26)
flash((-4, -1, .6), S_WHITE, 100, 4.2, 8, .9)
ring((-4, -1, .14), F_RAGE, 100, 11, 22, .08)
spray((-4, -1, .4), M_ROCK, 100, 10, 9, 14, 28, .16, 1.0, True)

# --- scene D: the moves and effects are in cat_performance.py
HITS = [(1.6, 1.0, 5.8), (4.2, .5, 5.0), (2.0, .4, 6.2), (2.6, .6, 7.2)]

# --- scene E: the palm strike
CORE = core_at(200)
MUZ = Vector((-6.5, -.55, 6.2))
AX = (CORE - MUZ).normalized()
clash = {193: .50, 199: .46, 211: .17, 221: .20, 229: .52, 238: .98}
pt = {f: MUZ.lerp(CORE, t) for f, t in clash.items()}
light_lotus(MUZ, AX, 176, 246, 2.3)
beam(MUZ, S_WHITE, S_GOLD, .62, pt)
beam(CORE, S_WHITE, S_RAGE, .85, pt)
knot = ball("DiemCham", 1, S_WHITE, C_FX)
for f in range(193, 239, 2):
    ks = sorted(pt)
    i = max(q for q, x in enumerate(ks) if x <= f)
    j = min(i + 1, len(ks) - 1)
    t = 0 if i == j else (f - ks[i]) / (ks[j] - ks[i])
    knot.location = pt[ks[i]].lerp(pt[ks[j]], t * t * (3 - 2 * t))
    knot.scale = (random.uniform(1.5, 2.3),) * 3
    knot.keyframe_insert("location", frame=f)
    knot.keyframe_insert("scale", frame=f)
    if (f - 193) % 6 == 0:
        spray(tuple(knot.location), P_GOLD if (f // 6) % 2 else P_RAGE, f, 8, 10, 5, 16, .07, .5)
        ring(tuple(knot.location), F_GOLD if (f // 6) % 2 else F_RAGE, f, 3.6, 12, .07, .7, AX)
show_between(knot, 193, 240)
for i in range(30):                                 # energy sucked into the monster's core
    f, d = random.randint(173, 184), Vector((random.gauss(0, 1), random.gauss(-.6, .6), random.gauss(.2, 1))).normalized() * random.uniform(3, 5)
    o = ball(nm("Hut"), .07, P_RAGE, C_FX, seg=8, rings=5)
    key(o, "location", {f: CORE + d, f + 9: CORE}, interp="QUAD", ease="EASE_IN")
    show_between(o, f, f + 9)

# --- scene F: big explosion
BOOM = Vector((8.6, 6.6, 5.0))
for f, p, r_, m in ((240, CORE, 5, S_WHITE), (243, BOOM, 9.5, S_GOLD), (246, BOOM, 13, S_WHITE)):
    flash(p, m, f, r_, 13)
for i, (f, m) in enumerate(((240, F_GOLD), (244, F_TEAL), (249, F_GOLD))):
    ring(BOOM, m, f, 17 - 2 * i, 20, .07, .95, (-.15, -1, .25 + .2 * i))
    ring((BOOM.x, BOOM.y, .05 + .01 * i), m, f, 24 - 3 * i, 22, .05, .9)
spray(BOOM, M_ROCK, 243, 34, 17, 13, 34, .42, .9, True)
spray(BOOM, M_SPIKE, 243, 18, 19, 12, 34, .30, 1.0, True)
spray(BOOM, P_GOLD, 243, 55, 19, 5, 34, .10, .7)

# --- scene G: calm pond, lotuses blooming around the subdued Abyss Shell
TOP = (8.0, 6.3, 2.72)
MP = [(pbr(f"Sen{n}", c, .3, coat=.5, emit=e_, power=.35)) for n, c, e_ in (
    ("Ngoc", (.04, .42, .38), (.15, 1, .8)), ("Hong", (.85, .2, .2), (1, .3, .25)), ("Vang", (.95, .72, .38), (1, .72, .3)))]
v, fc = [], []
for q in range(9):
    t = q / 8
    w = .19 * math.sin(math.pi * (.10 + .90 * t)) ** .8 if q < 8 else .002
    v += [(u * w, -.06 * (1 - abs(u)), t * .8) for u in (-1, 0, 1)]
    if q:
        fc += [(3 * q - 3 + j, 3 * q - 2 + j, 3 * q + 1 + j, 3 * q + j) for j in (0, 1)]
PM = [mesh(f"CanhSen{i}", v, fc, [m]) for i, m in enumerate(MP)]
for i, (x, y, k) in enumerate(((3.6, 1.2, 1.1), (5.6, -.6, .8), (9.0, -.4, 1.0), (11.6, 1.4, 1.2), (1.4, 3.6, .9), (13.6, 4.4, 1.1), (7.2, .9, .6), (12.4, -1.2, .7), (3.0, -1.4, .6))):
    c = obj(f"SenNo{i}", None, C_LOT, loc=(x, y, .05), rot=(0, 0, i))
    f = 270 + i * 4
    key(c, "scale", {f: (.001,) * 3, f + 16: (k,) * 3}, interp="BACK", ease="EASE_OUT")
    ball(f"SenNhuy{i}", .10, P_GOLD, C_LOT, c, loc=(0, 0, .18), seg=12, rings=8)
    for L, (n_, tl) in enumerate(((8, 1.22), (6, .72))):
        for q in range(n_):
            h_ = obj(f"SenT{i}{L}{q}", None, C_LOT, c, rot=(0, 0, 2 * math.pi * q / n_ + L * .4), scale=(1 - .2 * L,) * 3)
            obj(f"SenP{i}{L}{q}", PM[(i + L) % 3], C_LOT, h_, rot=(tl, 0, 0))
    ring((x, y, .04), F_TEAL, f, 1.6 * k, 22, .06, .6)
ring((8, 6.3, 2.8), F_TEAL, 276, 5, 22, .05, .7)
for i in range(34):                                 # glow motes falling slowly
    p = Vector((random.uniform(1, 14), random.uniform(-2, 7), random.uniform(4, 9)))
    o = ball(nm("Roi"), random.uniform(.025, .055), P_GOLD if i % 2 else P_TEAL, C_FX, seg=8, rings=5)
    key(o, "location", {G1: p, END: p + Vector((random.uniform(-1, 1), random.uniform(-1, 1), -random.uniform(2.5, 4)))}, interp="LINEAR")
    show_between(o, G1, END + 1)


# ================================================================= lights
def sun(name, frm, color, power):
    o = light(name, "SUN", frm, color, power, .05, (0, 0, 0), 0)
    return o


light("DenTrang", "AREA", (-7, 6, 9), (.62, .82, 1), 500, 5, (0, 0, 1), 0)
sun("AnhTrangXa", (-14, 26, 20), (.50, .72, 1), 3.4)
sun("AnhChinh", (-10, -18, 15), (1, .86, .76), 2.1)
sun("AnhVien", (22, 12, 8), (.80, .45, 1), 1.6)
glowc = light("DenLoiQuai", "POINT", (0, 0, 0), (.95, .25, .9), 0, .5, None, 0)
glowc.parent, glowc.location = FOE, CORE_L + Vector((0, -1.0, 0))
key(glowc.data, "energy", {36: 0, 40: 900, 85: 300, 172: 300, 190: 3000, 238: 3000, 246: 0})
glowm = light("DenMeo", "POINT", (0, 0, 0), (.45, 1, .85), 0, .3, None, 0)
glowm.parent, glowm.location = PET, (0, -.9, 1.0)
key(glowm.data, "energy", {55: 6, 67: 110, 84: 60, 119: 60, 172: 60, 190: 260, 238: 420, 250: 40, G1: 25, END: 25})
boom = light("DenNo", "POINT", (3, 0, 7), (1, .82, .5), 0, 1.5, None, 0)
key(boom.data, "energy", {99: 0, 101: 5000, 110: 0, 239: 0, 243: 26000, 262: 0})

# ================================================================= cameras: one per scene
def shot(name, f0, lens, cam_keys, aim_keys, shakes=(), roll=0.0, dof=None):
    a = obj(f"Nhin_{name}", None, C_ENV)
    d = bpy.data.cameras.new(f"May_{name}")
    c = obj(f"May_{name}", d, C_ENV)
    d.lens, d.clip_end = lens, 300
    if dof:
        d.dof.use_dof, d.dof.focus_object, d.dof.aperture_fstop = True, a, dof
    t = c.constraints.new("TRACK_TO")
    t.target, t.track_axis, t.up_axis = a, "TRACK_NEGATIVE_Z", "UP_Y"
    key(c, "location", cam_keys)
    key(a, "location", aim_keys)
    for f, amp, n in shakes:
        for ax in ("shift_x", "shift_y"):
            key(d, ax, {f - 1: 0.0, **{f + k: amp * (1 - k / n) * random.uniform(-1, 1) for k in range(0, n)}, f + n: 0.0}, interp="LINEAR")
    scene.timeline_markers.new(name, frame=f0).camera = c
    return c


scene.camera = shot("A_TroiLen", A1, 24, {1: (-7.6, -5.4, 1.5), 54: (-7.0, -4.7, 1.0)},
                    {1: (0, 3, 1.4), 14: (2, 4, 1.8), 40: (4.5, 5, 4.4), 54: (4.5, 5, 4.6)}, ((14, .02, 24), (38, .03, 14)))
shot("B_TuLuc", B1, 48, {B1: (-2.0, -6.0, .9), 84: (-2.5, -4.4, 1.05)}, {B1: (-4, -1, 1.15), 84: (-3.95, -1, 1.35)}, ((67, .012, 17),), dof=1.8)
shot("F_NoLon", F1, 24, {F1: (-3.0, -19, 4.0), 263: (-4.5, -23, 6.0)}, {F1: (3.5, 3, 5.0), 263: (3.0, 3, 5.0)}, ((240, .06, 22),))
exec(compile(open(os.path.join(HERE, "cat_performance.py"), encoding="utf-8").read(), "meo_dien_xuat", "exec"))

# ================================================================= render + post-processing (shared)
tail_src = SRC[SRC.index("# ---------------------------------------------------------------- render"):SRC.index("for nm, fr in ((\"Roi\"")]
exec(compile(tail_src, "render", "exec"))
scene["linh_thu"] = "mac_lien"
scene.eevee.shadow_pool_size = "1024"
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "battle.blend"), compress=True)
print("SAVED", len(bpy.data.objects), "objects")
