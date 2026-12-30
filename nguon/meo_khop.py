# Performance rig for Mac Lien (loaded by build_tran_chien.py).
# pose(frame, param_name=...) only needs what changes, the rest keeps the previous pose.
from mathutils import Euler
SPIN = obj("MeoXoay", None, C_PET, PET, loc=(0, 0, .45))      # pivot at mid-body for somersaults
BODY.parent, BODY.location = SPIN, (0, 0, -.45)
HEAD.rotation_euler = (0, 0, 0)

# fierce mouth, fangs, eyelids
M_MOUTH = pbr("Mieng", (.32, .03, .06), .5, emit=(.6, .05, .1), power=.15)
M_FANG = pbr("Nanh", (.95, .93, .86), .3, emit=(1, 1, .9), power=.3)
MOUTH = obj("MiengGoc", None, C_PET, HEAD, loc=(0, -.335, .062), scale=(1, 1, .001))
ball("MiengTrong", .075, M_MOUTH, C_PET, MOUTH, loc=(0, 0, -.05), scale=(.95, .55, .95), seg=20, rings=12)
for s in (-1, 1):
    lathe(f"Nanh{s}", [(.014, 0), (.010, -.025), (.001, -.052)], M_FANG, MOUTH, loc=(s * .038, -.036, -.004), seg=10)
M_LID = pbr("LongTron", (.006, .006, .014), .6, emit=(.13, .15, .36), power=.045)      # fur without the lit rim: eyelids, tail
BROW = {}
for s in (-1, 1):
    e_ = G[f"Mat{s}"]
    BROW[s] = ball(f"MiMat{s}", .125, M_LID, C_PET, HEAD, loc=e_.location + Vector((0, -.018, .098)), scale=(.001,) * 3,
                   rot=(.15, -s * .42, s * .42), seg=24, rings=14)

# multi-segment tail: each segment is a joint, motion lags more toward the tip
bpy.data.objects.remove(G["DuoiOng"])
tail.rotation_euler = (0, 0, 0)
NT, SEG_L = 11, .118
T_BASE = [1.20, -.10, -.18, -.24, -.28, -.26, -.16, .02, .16, .24, .28]
JOINT, SEGM, par = [], [], tail
for i in range(NT):
    j = obj(f"DuoiKhop{i}", None, C_PET, par, loc=(0, 0, SEG_L if i else 0))
    r0, r1 = .074 - .0030 * i, .074 - .0030 * (i + 1)
    prof = [(r0 * math.cos(t), r0 * math.sin(t)) for t in (-1.5, -1.0, -.5, 0)] + [(r1, SEG_L)] + \
           [(r1 * math.cos(t), SEG_L + r1 * math.sin(t)) for t in (.5, 1.0, 1.5)]
    SEGM.append(lathe(f"DuoiDot{i}", prof, M_LID, j, seg=16))
    JOINT.append(j)
    par = j
G["BupSen"].parent, G["BupSen"].location, G["BupSen"].rotation_euler = JOINT[-1], (0, 0, SEG_L), (0, 0, 0)

SIT = dict(loc=(0, 0, 0), a=0.0, pitch=0.0, roll=0.0, yaw=0.0, turns=0, sq=1.0, f1=(-.08, 0), f2=(-.08, 0), h1=0.0, h2=0.0, e=0.0,
           nod=0.0, turn=0.0, tilt=0.0, hk=.78, ear=0.0, eye=1.0, brow=0.0, mouth=0.0)
P = dict(SIT)


def pose(f, interp="BEZIER", ease="AUTO", back=1.4, **kw):
    """f1/f2: front legs (lift angle, splay angle); h1/h2: hind leg angles; e: hind leg extension 0..1; ear: ear fold 0..1."""
    P.update(kw)
    p = P
    k_ = dict(interp=interp, ease=ease, back=back)
    key(PET, "location", {f: p["loc"]}, **k_)
    key(PET, "rotation_euler", {f: (0, 0, p["a"])}, **k_)
    key(SPIN, "rotation_euler", {f: (p["pitch"] + 2 * math.pi * p["turns"], p["roll"], p["yaw"])}, **k_)
    key(BODY, "scale", {f: (p["sq"] ** -.5, p["sq"] ** -.5, p["sq"])}, **k_)
    key(HEAD, "rotation_euler", {f: (p["nod"] - p["hk"] * p["pitch"], p["tilt"], p["turn"])}, **k_)
    for s, (phi, psi), h_ in ((1, p["f1"], p["h1"]), (-1, p["f2"], p["h2"])):
        r_ = Euler((phi, s * psi, 0))
        d = r_.to_matrix() @ Vector((0, 0, -1))
        sh = Vector((s * .118, -.185, .50))
        for n_, k in ((f"ChanTruoc{s}", .24), (f"BanChan{s}", .455)):
            key(G[n_], "location", {f: sh + d * k}, **k_)
            key(G[n_], "rotation_euler", {f: tuple(r_)}, **k_)
        e_, hp = p["e"], Vector((s * .20, .08, .24))
        d = Vector((0, math.sin(h_), -math.cos(h_)))
        key(G[f"Dui{s}"], "location", {f: Vector((s * .25, .06, .20)).lerp(hp + d * .15, e_)}, **k_)
        key(G[f"Dui{s}"], "scale", {f: Vector((.78, 1.2, 1.0)).lerp(Vector((.58, .62, 1.38)), e_)}, **k_)
        key(G[f"Dui{s}"], "rotation_euler", {f: (h_ * e_, 0, 0)}, **k_)
        key(G[f"ChanSau{s}"], "location", {f: Vector((s * .30, -.20, .055)).lerp(hp + d * .45, e_)}, **k_)
        key(G[f"ChanSau{s}"], "rotation_euler", {f: (h_ * e_, 0, 0)}, **k_)
        key(G[f"Tai{s}"], "rotation_euler", {f: (-.06 - .95 * p["ear"], s * (.36 + .42 * p["ear"]), 0)}, **k_)
        key(G[f"Mat{s}"], "scale", {f: (1.0 + .06 * (p["eye"] - 1), .55, 1.08 * max(.07, p["eye"]))}, **k_)
        b = max(.001, p["brow"])
        key(BROW[s], "scale", {f: (1.05 * b, .62 * b, .60 * b)}, **k_)
    key(MOUTH, "scale", {f: (1, max(.02, p["mouth"]), max(.001, p["mouth"]))}, **k_)


def blink(f, open_=1.0):
    for s in (-1, 1):
        key(G[f"Mat{s}"], "scale", {f: (1, .55, 1.08 * open_), f + 2: (1, .55, .08), f + 3: (1, .55, .08), f + 6: (1, .55, 1.08 * open_)})


def ear_flick(f, s, n=2):
    for i in range(n):
        key(G[f"Tai{s}"], "rotation_euler", {f + 5 * i: s * .36, f + 5 * i + 2: s * .72, f + 5 * i + 5: s * .36}, index=1)


def lin(f, pts):
    for (a, x), (b, y) in zip(pts, pts[1:]):
        if a <= f <= b:
            return x + (y - x) * (f - a) / max(1, b - a)
    return pts[0][1] if f < pts[0][0] else pts[-1][1]


def secondary(fly, amp, puff, speed):
    """Tail, neck lotus petals: follow-through motion, sampled every 2-3 frames."""
    ph = 0.0
    rest = {i: G[f"CoSen{i}"].rotation_euler[2] for i in range(11)}
    f = 1
    while f <= END:
        w, A, S_ = lin(f, fly), lin(f, amp), lin(f, speed)
        ph += S_ * 2
        tail.rotation_euler = (-1.95 * w, 0, 0)
        tail.keyframe_insert("rotation_euler", frame=f)
        for i, j in enumerate(JOINT):
            lag = ph - i * .62
            j.rotation_euler = (A * .45 * math.cos(lag * .8) * (i / NT), T_BASE[i] * (1 - w) + A * (.35 + .65 * i / NT) * math.sin(lag), 0)
            j.keyframe_insert("rotation_euler", frame=f)
            pf = 1 + (lin(f, puff) - 1) * math.sin(math.pi * min(1, (i + 1.2) / NT)) ** .6
            SEGM[i].scale = (pf, pf, 1)
            SEGM[i].keyframe_insert("scale", frame=f)
        for i in range(11):
            o = G[f"CoSen{i}"]
            o.rotation_euler = (0, -.12 * A - w * (.55 + .28 * math.sin(ph * 2.3 + i * 1.7)), rest[i])
            o.keyframe_insert("rotation_euler", frame=f)
        f += 2


def slash(pos, f, mat, size=1.6, ang=0.0, toward=(0, -1, 0), n_=3, life=10):
    """Claw marks: three parallel bright curves, drawn fast then fading."""
    root = obj(nm("Cao"), None, C_FX, loc=pos)
    root.rotation_mode = "QUATERNION"
    root.rotation_quaternion = Vector(toward).to_track_quat("Z", "Y") @ Quaternion((0, 0, 1), ang)
    for i in range(n_):
        off, k = (i - (n_ - 1) / 2) * .30 * size, 1 - .16 * abs(i - (n_ - 1) / 2)
        pts = [(off + .32 * size * math.cos(t * 1.9 - .95), size * k * (t * 2 - 1), 0) for t in (q / 14 for q in range(15))]
        o = tube(nm("CaoVet"), pts, [.085 * size * math.sin(math.pi * min(.97, max(.03, q / 14))) ** .8 for q in range(15)], mat, C_FX, root, 8)
        key(o, "scale", {f + i: (1, .15, 1), f + i + 3: (1, 1, 1)}, interp="QUAD", ease="EASE_OUT")
        fade(o, f + i, f + life + min(i, 1), 1.0)
