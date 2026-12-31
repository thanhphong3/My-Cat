"""Epic-style opening film, rendered in Blender (EEVEE). Story: the star seed, the twelve zodiac animals, a shadow as big as a mountain, the Thunder God and heaven's army, the tiger holding the stairs, the bell, the star seed breaking into eight, the exile, the Rat's night.
   Run:  D:/Blender/blender.exe -b --factory-startup --python blender3d/opening2.py -- <dir> <shot name> [from frame] [to frame] [step] [width]
   Outputs EXR frames plus <shot name>.json (light source positions, flash intensity...) for blender3d/opening2_post.py to grade. Timestamps match the subtitles in web/opening.js."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from epic import *
import epic as epic2
from epic import _M, _mist

FPS = 24
#        name    from    to
SCENES = [("cloud", 0.0, 6.5), ("transition1", 6.5, 9.6), ("transition2", 9.6, 14.0), ("bubble", 14.0, 20.0), ("pants", 20.0, 24.0), ("words", 24.0, 29.0), ("leg1", 29.0, 33.0), ("leg2", 33.0, 35.6),
        ("done", 35.6, 37.8), ("strike", 37.8, 41.0), ("jump", 41.0, 44.5), ("bell", 44.5, 48.6), ("fall", 48.6, 51.0), ("shell", 51.0, 57.0), ("bottom", 57.0, 62.5), ("rat", 62.5, 70.0)]
NIGHT = "#0d1530"
SOUL = ["rat", "ox", "tiger", None, "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]

# ---------------------------------------------------------------- shared helpers
def star_seed(r=1.0, k=30, e=0, outline=True):
    g = object_("star2"); c = Gop(); c.ball2((0, 0, 0), .52, Buddha("star_fur", "#fff1c4", k), 20); object_("l", c.rush(), g, s=r)
    vs = [(0, -.22, 0), (0, .22, 0)]; n = 8
    for i in range(n * 2): a = pi * i / n; q = (1.0 if i % 4 == 0 else .78) if i % 2 == 0 else .40; vs.append((sin(a) * q, 0, cos(a) * q))
    q = object_("c", mesh_grid(vs, [f for i in range(n * 2) for f in ((0, 2 + i, 2 + (i + 1) % (n * 2)), (1, 2 + (i + 1) % (n * 2), 2 + i))], False), g, s=r, m=Buddha("star_wing", "#ffbe4a", k * .45))
    d = lamp("POINT", "#ffc266", e, r=r * .5) if e else None
    if d: d.parent = g
    return g, q, d

def cloud_carpet(m, n, swing, r, z, particles=3, a=(.5, .95), det=.62):
    rd = random.Random(particles); L = []
    for _ in range(n): L.append(cloud(m, (rd.uniform(swing[0], swing[1]), rd.uniform(swing[2], swing[3]), rd.uniform(*z)), rd.uniform(*r), rd.uniform(*a), det))
    return L

class BigThunderGod:
    """giant Thunder God, sculpted from the waist up: blue skin, fiery beard and hair, a ring of eight drums, stone hammer"""
    def __init__(g, co=10.0):
        stone2 = eye2("tg_skin", "#1b2c58", .55, firefly=.7, h2="#0a1128", co=.9, say=.35, conoi=3.5, outline="#9cc4ff", borderk=.8); vg = eye2("tg_gold", "#d99a35", .28, .95, say=.35, conoi=5, outline="#ffe0a0", borderk=.5); gt = eye2("tg_armor", "#4a1216", .38, .5, firefly=.75, h2="#15060a", co=2.2, say=.7, conoi=7, outline="#ffb27a", borderk=.7); do = eye2("tg_red", "#7e1519", .6, firefly=.6, h2="#2e060c", co=1.2, say=.3); speed_ = eye2("tg_hair", "#e2581c", .6, glow2=.16, firefly=.8, h2="#5c1208", co=1.1, outline="#ffb060", borderk=.7); skin2 = eye2("tg_hammer", "#59627c", .75, firefly=.7, h2="#2a3046", co=1.4, say=.9, conoi=2.4, outline="#a9cfff", borderk=.8)
        g.lost_ = Buddha("tg_eye", "#bfe6ff", 0.0); g.inside_ = eye2("tg_drum", "#c8a878", .7, glow2=0.0, firefly=.5, h2="#7a4a30", co=2); g.rootNode = object_("viewAspect", s=co)
        def sculpt2(name_, L, parent_, p=(0, 0, 0), vx=.085, m=stone2):
            q = Gop(); [q.ball2(a, r, m, 18, Matrix.Rotation(k[0], 3, "Y") if k else None) for a, r, *k in L]
            if name_ in ("bap", "pincer"):
                for (a, r), (b, w) in list(zip(L, L[1:]))[:3]: [q.ball2(V(a).lerp(V(b), u), tuple(mix_(x, y, u) for x, y in zip(r, w)), m, 18) for u in (.25, .5, .75)]
            o = object_(name_, q.rush(name_), parent_, p); r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = vx; r.use_smooth_shade = True; s = o.modifiers.new("s", "SMOOTH"); s.factor = .6; s.iterations = 5; return o
        T = g.body2 = object_("torso", None, g.rootNode)
        sculpt2("chest", [((0, 0, .2), (1.35, .95, 1.2)), ((0, -.1, 1.2), (1.25, .85, .9))] + [((s * .72, -.55, 2.35), (.95, .55, .66)) for s in (-1, 1)] + [((s * .85, .2, 2.3), (1.0, .8, 1.0)) for s in (-1, 1)] + [((s * .32, -.82, z), (.33, .22, .27)) for s in (-1, 1) for z in (1.55, 1.05, .55)] + [((s * .9, .1, 3.05), (.95, .55, .45)) for s in (-1, 1)] + [((0, .05, 3.3), (.62, .58, .7))], T, m=gt)
        q = Gop()
        for s in (-1, 1): q.ball2((s * 1.95, 0, 3.1), (.80, .82, .62), vg, 20); q.ball2((s * 2.2, -.05, 2.72), (.72, .76, .42), vg, 20); q.ball2((s * 1.95, -.72, 3.0), (.24, .2, .24), do, 12); q.pipe([(s * 1.1, -.92, 2.95), (s * .45, -1.15, 1.9), (0, -1.12, 1.3)], .13, vg, 10)
        q.ball2((0, -1.12, 1.35), (.42, .22, .42), vg, 18); q.ball2((0, -1.30, 1.35), (.22, .12, .22), do, 14); q.rotate_([(1.45, .0), (1.5, .15), (1.5, .42), (1.42, .55)], vg, 30); q.rotate_([(1.9, -2.6), (1.65, -1), (1.42, .05)], do, 30); object_("armor", q.rush(), T)
        D = g.head2 = object_("rooster2", None, T, (0, -.18, 4.05))
        sculpt2("ledger", [((0, .05, .35), (.72, .76, .82)), ((0, -.30, .02), (.60, .52, .50)), ((0, -.62, .56), (.62, .20, .15)), ((0, -.80, .22), (.17, .26, .20)), ((0, -.70, .40), (.10, .18, .22))] + [((s * .42, -.52, .14), (.24, .24, .20)) for s in (-1, 1)] + [((s * .75, .05, .25), (.10, .20, .28)) for s in (-1, 1)] + [((s * .34, -.70, .62), (.30, .15, .11), s * .38) for s in (-1, 1)], D, vx=.045)
        q = Gop(); rd = random.Random(4)
        for s in (-1, 1): q.ball2((s * .27, -.715, .39), (.135, .07, .062), g.lost_, 14, Matrix.Rotation(s * .28, 3, "Y")); q.pipe([(s * .12, -.86, .70), (s * .42, -.84, .80), (s * .72, -.66, 1.06), (s * .80, -.6, 1.3)], [.10, .13, .08, .01], speed_, 8); q.pipe([(s * .06, -1.0, .03), (s * .36, -.98, -.08), (s * .72, -.80, -.02), (s * 1.0, -.72, .28)], [.10, .13, .09, .01], speed_, 8); q.pipe([(s * .2, -.86, -.16), (s * .24, -.98, -.04), (s * .26, -1.0, .14)], [.065, .05, .01], eye2("topple", "#f3e6c8", .3), 7)
        for i in range(70):
            a = rd.uniform(-1.5, 1.5); x, y = sin(a) * .62, -cos(a) * .62 - .02; L = rd.uniform(.9, 2.3) * (1 - .30 * abs(a)); z = -.12 - .10 * rd.random() + .22 * abs(a); q.pipe([(x, y, z), (x * 1.22 + rd.uniform(-.1, .1), y * 1.28, z - L * .35), (x * 1.1 + rd.uniform(-.2, .2), y * 1.22, z - L * .72), (x * .8 + rd.uniform(-.35, .35), y * 1.1 - .12, z - L)], [.13, .15, .09, .01], speed_, 7)
        for i in range(95):
            a = rd.uniform(-pi, pi); c = rd.uniform(.35, 1); x, y = sin(a) * .66 * c, .1 + cos(a) * .66 * c; L = rd.uniform(.8, 2.0) * (1.25 - .45 * c); z = .85 + .35 * (1 - c)
            if y < -.42: L *= .55
            q.pipe([(x, y, z), (x * 1.5, y * 1.35 + .1, z + L * .4), (x * 1.6 + rd.uniform(-.2, .2), y * 1.4 + .3, z + L * .75), (x * 1.3 + rd.uniform(-.4, .4), y * 1.3 + .55, z + L)], [.16, .17, .10, .01], speed_, 7)
        q.pipe([(sin(a) * .80, -cos(a) * .82 + .04, .92 + .06 * cos(a * 6)) for a in [tau * i / 40 for i in range(41)]], .085, vg, 8); q.ball2((0, -.84, 1.05), (.20, .12, .28), vg, 14); q.ball2((0, -.95, 1.05), (.09, .06, .13), g.lost_, 12); object_("whisker", q.rush(), D)
        R = g.torus = object_("torus", None, T, (0, 1.5, 3.0)); q = Gop(); n = 8
        q.pipe([(sin(tau * i / 80) * 3.9, 0, cos(tau * i / 80) * 3.9) for i in range(81)], .16, vg, 10); q.pipe([(sin(tau * i / 80) * 3.25, .05, cos(tau * i / 80) * 3.25) for i in range(81)], .07, vg, 8)
        for i in range(n):
            a = tau * (i + .5) / n; c = V((sin(a) * 3.9, -.1, cos(a) * 3.9)); M = Matrix.Rotation(pi / 2, 3, "X"); q.rotate_([(.74, -.5), (.92, -.25), (.95, 0), (.92, .25), (.74, .5)], do, 26, c, M); q.rotate_([(.70, .50), (.70, .54)], g.inside_, 26, c, M); q.pipe([c + V((sin(b) * .77, -.5, cos(b) * .77)) for b in [tau * j / 26 for j in range(27)]], .06, vg, 7)
            for j in range(12): b = tau * j / 12; q.ball2(c + V((sin(b) * .90, -.33, cos(b) * .90)), .06, vg, 6)
            q.pipe([(sin(a + .39) * 3.9, 0, cos(a + .39) * 3.9), (sin(a + .39) * 4.5, .1, cos(a + .39) * 4.5), (sin(a + .47) * 4.95, .1, cos(a + .47) * 4.95)], [.14, .10, .01], vg, 7)
        object_("vt", q.rush(), R)
        g.arm2 = {}
        for s in (-1, 1):
            A = object_("role_", None, T, (s * 2.05, 0, 2.75)); sculpt2("bap", [((0, 0, -.35), (.58, .60, .75)), ((0, -.12, -.85), (.52, .56, .68)), ((0, .05, -1.45), (.40, .42, .5))], A, vx=.07); K = object_("elbow2", None, A, (0, 0, -1.7)); sculpt2("pincer", [((0, 0, -.2), (.42, .44, .5)), ((0, 0, -.7), (.44, .46, .62)), ((0, 0, -1.35), (.30, .30, .5)), ((0, -.02, -1.9), (.42, .40, .38))] + [((-.24 + .16 * i, -.34, -1.98), (.10, .16, .19)) for i in range(4)], K, vx=.06)
            q = Gop(); q.rotate_([(.50, -1.55), (.56, -1.2), (.52, -.75), (.47, -.6)], vg, 22); q.rotate_([(.62, -.66), (.64, -.6), (.60, -.54)], vg, 22, (0, 0, -.55)); object_("ring", q.rush(), K); g.arm2[s] = (A, K)
        B = g.talisman = object_("talisman", None, g.arm2[1][1], (0, -.12, -1.95)); q = Gop(); q.pipe([(0, 2.4, 0), (0, -3.6, 0)], .15, eye2("tg_handle", "#4a2c1c", .7, firefly=.6, h2="#1c0f0b", co=2), 12); [q.pipe([(0, y, 0), (0, y - .18, 0)], .20, vg, 12) for y in (2.4, 1.4, -1.2, -2.5)]
        rd = random.Random(9); vs = []; H = [(-1.6, .10, .05), (-1.35, .95, .12), (-.8, .85, .32), (-.2, .58, .46), (.35, .55, .48), (.95, .62, .42), (1.3, .5, .30)]
        for z, w, d in H:
            for k in range(14): a = tau * k / 14; c = 1 + rd.uniform(-.07, .07); vs.append((d * sin(a) * c, -3.3 + w * cos(a) * c * 1.05, z * 1.1))
        q.addFoe(vs, [(j * 14 + i, j * 14 + (i + 1) % 14, (j + 1) * 14 + (i + 1) % 14, (j + 1) * 14 + i) for j in range(6) for i in range(14)] + [tuple(range(14))[::-1], tuple(range(84, 98))], skin2); q.ball2((0, -3.3, 0), (.52, .72, .34), vg, 18); object_("mesh", q.rush(), B, r=(0, -pi / 2, 0))
        g.lamp = lamp("POINT", "#9fd0ff", 0, r=3); g.lamp.parent = T; g.lamp.location = (0, -2.6, 4.0)
    def perform(g, p, t, wind=0.0, glow2=1.0, head2=(0, 0), orient=0.0, indoors=0.0):
        """wind: 0 hammer at the side, 1 raised straight overhead, 2 struck down"""
        g.rootNode.location = p; g.rootNode.rotation_euler = (0, 0, orient); th = .02 * sin(t * 1.2); g.torus.rotation_euler = (0, t * .22, 0); g.head2.rotation_euler = (head2[0] + th, 0, head2[1]); campaign(g.lost_, 11 * glow2); g.lamp.data.energy = 1.6e4 * glow2
        a = mix_(-.5, -2.75, pinch(wind)) if wind <= 1 else mix_(-2.75, -.95, wind - 1); k = mix_(-1.25, -.75, pinch(wind)) if wind <= 1 else mix_(-.75, -.15, wind - 1); g.arm2[1][0].rotation_euler = (a, mix_(.46, .30, pinch(wind)), 0); g.arm2[1][1].rotation_euler = (k, 0, 0); g.talisman.rotation_euler = (mix_(.35, -.2, pinch(wind)), 0, 0); g.arm2[-1][0].rotation_euler = (-.35 - .3 * pinch(wind), .42, 0); g.arm2[-1][1].rotation_euler = (-1.15, 0, -.4); g.body2.rotation_euler = ((-.10 * wind if wind <= 1 else mix_(-.10, .42, wind - 1)) + th * .5, 0, 0)
        b = next(n for n in g.inside_.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value = (*lin("#8fc8ff"), 1); b.inputs["Emission Strength"].default_value = 1.5 * indoors

def army(row, column, spacing_=1.7, depth_=2.1, base_=(0, 0, 0), slam=lambda x, y: False, co=1.0, particles=1):
    me = bpy.data.meshes.get("bell2") or sky_soldier(); rd = random.Random(particles); L = []
    for j in range(row):
        for i in range(column):
            x, y = (i - (column - 1) / 2) * spacing_ + rd.uniform(-.12, .12), j * depth_ + rd.uniform(-.15, .15)
            if slam(x, y): continue
            L.append(object_("bell2", me, None, (base_[0] + x, base_[1] + y, base_[2]), (0, 0, rd.uniform(-.08, .08)), co * rd.uniform(.94, 1.06)))
    return L
def shake_neck(c, L, co=1.0):
    return [object_("neck", c.me[i % c.n], None, p, (0, 0, h), co) for i, (p, h) in enumerate(L)]
def stairs(dragon_=9, n=40, m=None, high_=.32, depth_=.62):
    """stone stairs descending toward +y, top step at z = 0"""
    g = Gop(); vi = eye2("railing", "#8b90a6", .8, firefly=.7, h2="#4c5068", co=.8, say=.5, conoi=3)
    for i in range(n): g.panelBox((0, i * depth_, -i * high_ - .5), (dragon_, depth_, 1.0), m)
    for s in (-1, 1):
        g.addFoe([(s * (dragon_ / 2 + a), y, z) for a in (0, .7) for y, z in ((-1, .9), (n * depth_, .9 - n * high_), (n * depth_, -4 - n * high_), (-1, -4))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4)], vi)
        for i in range(0, n, 5): g.panelBox((s * (dragon_ / 2 + .35), i * depth_, 1.0 - i * high_), (.62, .62, 1.5), vi); g.ball2((s * (dragon_ / 2 + .35), i * depth_, 1.95 - i * high_), .33, vi, 12)
    return outline_root(object_("win2", g.rush()))

class SlashBlade:
    """curved claw streak, bright, fades fast"""
    def __init__(g, m, table=1.7, dragon_=.34, autoPlay=-1.3, darkness=1.5):
        n = 26; vs = []
        for i in range(n + 1): u = i / n; a = mix_(autoPlay, darkness, u); w = dragon_ * sin(pi * u) ** .7 * (.35 + .65 * u); vs += [(sin(a) * (table + w), cos(a) * (table + w), 0), (sin(a) * (table - w * .3), cos(a) * (table - w * .3), .0)]
        g.n = n; g.rootNode = object_("slash"); g.o = [object_("v", mesh_grid(vs, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)], False), g.rootNode, (0, 0, (k - 1) * .24), s=1 - .07 * abs(k - 1), m=m) for k in range(3)]
    def ground(g, p, r, u, co=1.0):
        hide = not 0 <= u <= 1
        for o in g.o: o.hide_render = hide
        if not hide: g.rootNode.location = p; g.rootNode.rotation_euler = (r[0], r[1], r[2] + 1.1 * (1 - (1 - u) ** 3)); k = co * (.85 + .3 * u); g.rootNode.scale = (k, k, k * (1 - u) + .001)

def wave_ring(m, r=.03, n=96):
    g = Gop(); g.pipe([(cos(tau * i / n), sin(tau * i / n), 0) for i in range(n + 1)], r, m, 6); return object_("wavePh", g.rush())

# ---------------------------------------------------------------- 1. sea of clouds, the star seed rises
def c_cloud():
    sky("#ff9a4e", "#14306e", 1.0, .42); dew("#ff9d5c", 60, 620, .93, .95); P0 = V((14, 760, 34)); d = lamp("SUN", "#ffb468", 5.0, (0, 0, 0), -(P0 - V((0, 0, -60)))); d.data.angle = .03; lamp("SUN", "#5f86d8", .8, (0, 0, 0), (.4, 1, -1.5))
    stone2 = eye2("skin", "#4a4656", .9, firefly=.85, h2="#2c4038", co=.10, say=.8, conoi=.9); mn = eye2("sign", "#f2ddd6", 1.0, glow2=.05); cloud_sea(mn, 330, 210, 9, .030, -9, (0, 250)); m = eyebrow("m", "#ffd2a0", "#5a5f96", 1.05, .8)
    rd = random.Random(5); g = Gop(); leaf_, th = eye2("la", "#1f3a33", .9), eye2("torso", "#2c2024", .9)
    for i, (x, y, R, H) in enumerate([(-22, 46, 7, 52), (25, 64, 8, 44), (-46, 105, 13, 74), (52, 120, 14, 88), (-20, 165, 10, 50), (34, 190, 11, 62), (-80, 210, 20, 110), (92, 240, 22, 104), (-44, 290, 17, 84), (66, 330, 18, 92), (-118, 340, 28, 130), (128, 400, 30, 140), (-70, 430, 22, 96)]):
        stone_pillar(R, H, i + 1, stone2).location = (x, y, -16)
        for _ in range(7): a = rd.uniform(0, tau); z = rd.uniform(.5, .92) * H - 16; noose(g, (x + cos(a) * R * .55, y + sin(a) * R * .55, z), R * .55, leaf_, th, rd.random())
    object_("pine", g.rush()); L = cloud_carpet(m, 210, (-190, 190), 0, (9, 30), (-8, 0)) if False else cloud_carpet(m, 230, (-190, 190, 20, 480), (9, 30), (-8, 1))
    s, sm, _ = star_seed(46, 9); s.location = P0
    sink = Gop(); mc = eye2("bird", "#241c2c", .9); C = [object_("bird", mesh_grid([(0, -.6, 0), (0, .8, 0), (-1.9, .2, .3), (1.9, .2, .3), (-.8, .1, .1), (.8, .1, .1)], [(0, 4, 1), (4, 0, 2), (4, 2, 1), (0, 1, 5), (5, 3, 0), (5, 1, 3)], False), m=mc) for _ in range(9)]; cam = camera_()
    def f(t):
        u = t / 6.5; s.location.z = 6 + 46 * smoothStep(0, 6.5, t); sm.rotation_euler = (0, t * .10, 0); e = u * u * .35 + u * .65; p = (mix_(-5, 3, u) + 1.2 * sin(t * .7), -6 + 74 * e, 8.5 - 3.2 * smoothStep(0, 3, t) + 9 * smoothStep(3.2, 6.5, t)); gaze(cam, p, (mix_(0, 10, u), p[1] + 100, mix_(5, 21, smoothStep(1, 6, t))), 26, .10 * sin(t * .9 + .5))
        for i, o in enumerate(C): k = i - 4; o.location = (mix_(-30, 16, u) + k * 2.6, 70 + 40 * u + abs(k) * 2.4, 15 + 6 * u + .5 * sin(t * 2 + i)); o.rotation_euler = (0, 0, -.9); w = sin(t * 7 + i * .8); me = o.data; me.vertices[2].co.z = me.vertices[3].co.z = .2 + .9 * w; me.update()
        spin_cloud(cam, t * .03, s.location); return dict(cam=cam, sources_=tuple(s.location), beamFx=.85, flare2=.75, blank=.92, appear=smoothStep(0, 1.4, t), ton="am")
    return f

# ---------------------------------------------------------------- 2. the twelve zodiac animals pass it along
def skeleton_pillar(stone2, R, r, high_, co):
    leaf_, th, neck_ = eye2("la", "#1f3a33", .9), eye2("torso", "#2c2024", .9), eye2("grass_ground", "#33533f", 1, firefly=.7, h2="#22332f", co=.6); g = Gop(); D = []
    for i in range(12):
        a = tau * i / 12; z = 2.6 * sin(i * 2.4); c = V((sin(a) * R, cos(a) * R, z)); o = stone_pillar(r, high_, i + 20, stone2, 44, 50, isFlat=True); o.location = (c.x, c.y, z - high_); D.append(c); g.ball2((c.x, c.y, z - .28), (r * .93, r * .93, .42), neck_, 22)
        if i % 3 != 1: noose(g, (c.x + sin(a) * r * .7, c.y + cos(a) * r * .7, z), r * .9, leaf_, th, i)
    object_("tree", g.rush()); return D
def night_wing(k=1.0):
    sky("#33456e", "#050813", .8 * k, .5); sky_star(700, 1500, .02, 2.2); dew("#24345c", 40, 420, .9, 1.0)
def c_transition(near_):
    night_wing(); stone2 = eye2("skin", "#4b5068", .9, firefly=.8, h2="#2b3a40", co=.25, say=.8, conoi=1.4, outline="#7fa4ff", borderk=.25); R = 21; D = skeleton_pillar(stone2, R, 3.5, 46, 1); tr = object_("moonPin", None); G = Gop(); G.ball2((0, 0, 0), 1, Buddha("moonPin", "#e9eeff", 1.7), 40); T0 = V((90, 760, 170)); object_("tr", G.rush(), None, T0, s=62); (setattr(lamp("AREA", "#ffcf9a", 260, (3, -9, 5), (0, 0, 0)), "location", D[0] + V((4, -7, 4))) if near_ else None); lamp("SUN", "#b9cbff", 5.0, (0, 0, 0), -T0); lamp("SUN", "#7088d8", 1.0, (0, 0, 0), (-.3, 1, -.8))
    m = eyebrow("m", "#aebcf0", "#1a2452", .85, .75); cloud_sea(eye2("sign", "#8896c8", 1.0), 300, 150, 9, .03, -26, (0, 120)); cloud_carpet(m, 170, (-150, 150, -20, 330), (9, 28), (-26, -14)); guard2 = [cloud(m, D[3] + V((rd_ * 2.0, -2, 1.2 + k)), 4.4, 1, .8) for k, rd_ in enumerate((-1, 0, 1))]
    s, sm, dl = star_seed(.95 if not near_ else .52, 14 if not near_ else 3.2, 26000 if not near_ else 330); SPRINGS = {i: Role(q, "#9fb8ff", .5) for i, q in enumerate(SOUL) if q}; co = 1.75; bu, bd = dust_(Buddha("dustPuff", "#ffd98a", 7), 160, .022 if near_ else .05); H = flying_seed(160); cam = camera_(); scarf = Scarf(eye2("scarf", "#a81f24", .8, outline="#ffb090", borderk=.3), 1.7, .26)
    def slot_(i): c = D[i % 12]; v = -V((c.x, c.y, 0)).normalized(); return c + v * 1.55 * (co / 1.75) + V((0, 0, 1.75))
    def f(t):
        if near_:                                        # close-up of the Rat holding the star seed, then pushing it on
            c = D[0]; thread = smoothStep(1.9, 2.5, t); a = slot_(0); SPRINGS[0].perform("resting", t * 8, c, 0, co); s.location = a + V((0, -.15 - .0 * t, .06 * sin(t * 2.5) - .35)) if t < 1.9 else a.lerp(slot_(1), thread) + V((0, 0, 3.2 * sin(pi * thread) - .35 * (1 - thread)))
            for i, v in SPRINGS.items():
                if i: v.perform("resting", t * 8 + i * 3, D[i], -tau * i / 12, co)
            p = c + V((mix_(2.9, 1.7, t / 3.1), -6.2 + .35 * t, 1.5)); gaze(cam, p, c + V((.15 + .9 * smoothStep(2.0, 3.0, t), 0, 1.55 + .6 * smoothStep(2.0, 2.9, t))), 38, 0, (c - p).length - .8, .22)
        else:
            beat2 = .52; k = t / beat2 + .35; i0 = int(k); u = pinch((k - i0 - .25) / .75); u = u * u * (3 - 2 * u); a, b = slot_(i0 + 1), slot_(i0 + 2); s.location = a.lerp(b, u) + V((0, 0, 4.2 * sin(pi * u)))
            for i, v in SPRINGS.items(): n = i0 + 1; flipAnim = 1 if i == (n % 12) and k - i0 < .25 else 0; v.perform("resting", t * 8 + i * 3, D[i] + V((0, 0, .5 * sin(pi * min(1, (k - i0) / .25)) * flipAnim)), -tau * i / 12, co)
            g_ = mix_(-.62, -.05, t / 4.4); r = mix_(39, 33, t / 4.4); gaze(cam, (sin(g_) * r, -cos(g_) * r, mix_(9, 14, t / 4.4)), (0, 0, mix_(1.2, -.6, t / 4.4)), 27)
        bd([s.location + q * (.4 + 3.2 * ((h + t * .5) % 1)) * (.4 if near_ else 1.2) + V((0, 0, -.7 * ((h + t * .5) % 1))) for q, h, _ in H], [max(.02, 1 - (h + t * .5) % 1) for _, h, _ in H]); sm.rotation_euler = (0, t * 1.2, 0); spin_cloud(cam, t * .04, T0); return dict(cam=cam, sources_=tuple(s.location), beamFx=.30 if not near_ else .16, flare2=.6 if not near_ else .45, blank=1.9 if not near_ else 1.35, ton="tally")
    return f

# ---------------------------------------------------------------- 3. a shadow as big as a mountain holds the sky back
def t_bubble():
    night_wing(.8); dew("#2a3a78", 120, 1400, .85, .9); T0 = V((0, 1250, 330)); G = Gop(); G.ball2((0, 0, 0), 1, Buddha("moonPin", "#fff3e2", 1.15), 48); object_("tr", G.rush(), None, T0, s=265); lamp("SUN", "#cfd6ff", 2.2, (0, 0, 0), -T0 + V((300, 0, 0)))
    stone2 = eye2("mountain", "#262c48", .95, firefly=.8, h2="#141a30", co=.02, say=.6, conoi=.2); rd = random.Random(3)
    for i in range(26): x = (i - 12.5) * 62 + rd.uniform(-20, 20); y = rd.uniform(330, 520) if i % 2 else rd.uniform(560, 700); o = stone_pillar(rd.uniform(38, 62), rd.uniform(70, 150) * (1.35 if abs(x) > 260 else .8), i + 40, stone2, 40, 40, .8, roll_=.8); o.location = (x, y, -14)
    water = eye2("water", "#0a1430", .06, .4, say=.10, conoi=.35); object_("lake", mesh_grid([(-1500, -200, 0), (1500, -200, 0), (1500, 1500, 0), (-1500, 1500, 0)], [(0, 1, 2, 3)], False), m=water)
    g = Gop(); go, ng, cs = eye2("house", "#2b1c1c", .9), eye2("sit", "#33262c", .8), Buddha("crab", "#ffb45a", 9); g.panelBox((-13, 46, .7), (13, 10, 1.6), eye2("skip", "#1f2a2a", 1)); g.panelBox((-13, 46, 3.2), (6, 4.6, 3.6), go); roof(g, (-13, 46, 5), 9.5, 7.6, 2.8, ng, ng); [g.panelBox((x, 43.6, 3.1), (1.0, .1, 1.7), cs) for x in (-14.4, -11.6)]; leaf_, th = eye2("la", "#16261f", .9), eye2("torso", "#1c1418", .9); [noose(g, (x, y, 1), h, leaf_, th, x) for x, y, h in ((-19, 48, 13), (-6, 51, 8), (-24, 52, 9))]; object_("house", g.rush()); lamp("POINT", "#ffb45a", 900, (-13, 42, 3), r=.5)
    slam = eyebrow("shadow_", "#262148", "#020207", .55, 1.0, .55, 1.5); L = []; [L.append((V((rd.uniform(-34, 34), rd.uniform(-14, 14), 226 + rd.uniform(-26, 30))), rd.uniform(24, 36), 0, rd.random())) for _ in range(26)]; TR = V((0, 0, 118))
    for i in range(230):                               # body
        u = rd.random(); a = rd.uniform(0, tau); w = 190 * (1 - u) ** .55 + 36; L.append((V((cos(a) * w * rd.random() ** .5, rd.uniform(-20, 20), -40 + 262 * u)), rd.uniform(34, 62) * (1.15 - .4 * u), 0, rd.random()))
    for sg in (-1, 1):                                 # two arms curl around to embrace the star seed
        for i in range(40): u = i / 39; a = -.4 + 2.5 * u; L.append((V((sg * (122 * cos(a - .35) * (1 - .10 * u) + 6), -46 - 40 * u, 118 + 66 * sin(a + 2.6) + 10 * rd.uniform(-1, 1))), 34 - 12 * u, 1, rd.random()))
    O = [(cloud(slam, (0, 0, 0), r, 1, .95), p, arm2, q) for p, r, arm2, q in L]; m = eyebrow("m", "#8fa0dc", "#1b2450", .7, .55); SM = cloud_carpet(m, 60, (-600, 600, 260, 600), (50, 110), (-10, 30), 6, (.35, .8), .42); s, sm, d = star_seed(26, 5); time_ = Buddha("ground_shadow", "#ffd9a0", 0); GM = Gop(); [GM.ball2((x, 0, 0), (13, 3, 2.6), time_, 14, Matrix.Rotation(-.16 * (1 if x > 0 else -1), 3, "Y")) for x in (-22, 22)]; ME = object_("mb", GM.rush()); cam = camera_(); dl = lamp("POINT", "#ffb45a", 4e6, r=20)
    def f(t):
        wool_ = smoothStep(.3, 4.6, t); hug = smoothStep(2.6, 5.2, t); base_ = V((0, 640, -250 + 292 * wool_)); s.location = (0, 560, mix_(60, 150, smoothStep(0, 4.5, t))); dl.location = s.location + V((0, -60, 0)); dl.data.energy = 4e6 * (1 - .8 * hug); sm.rotation_euler = (0, t * .2, 0); k = 1 - .28 * hug; s.scale = (k, k, k)
        for o, p, arm2, q in O:
            v = V(p)
            if arm2: v.x *= mix_(2.1, 1.0, hug); v.z += 60 * (1 - hug) * -1
            o.location = base_ + v + V((9 * sin(t * .8 + q * 20), 0, 7 * sin(t * 1.1 + q * 33)))
        ME.location = base_ + V((3 * sin(t * .8), -90, 176)); ME.scale = (1, 1, .05 + .95 * smoothStep(4.5, 5.1, t)); campaign(time_, 7 * smoothStep(4.45, 4.9, t))
        gaze(cam, (mix_(8, 0, t / 6), -6 + 3 * t, 5.2), (0, 300, mix_(38, 74, smoothStep(0, 5.5, t))), mix_(27, 31, t / 6)); spin_cloud(cam, t * .05, s.location); return dict(cam=cam, sources_=tuple(s.location), beamFx=.35 * (1 - .75 * hug), flare2=.6, blank=1.15 * (1 - .28 * hug), ton="tally")
    return f

# ---------------------------------------------------------------- 4. heaven's army, the Thunder God
def arena_floor(far_=700, k=1.0, low_=(-3.2, 1.0, .85)):
    sky("#51658f", "#0c1226", .75 * k, .6); dew("#43547c", 30, far_, .9, .7, low_); a = lamp("SUN", "#bcd2ff", 3.2, (0, 0, 0), (.55, -1, -.75)); b = lamp("SUN", "#ffb070", .9, (0, 0, 0), (-1, .45, -.35)); return a, b
def flash_along(t, L): return sum(exp(-(t - x) * 7) * k * (1 if int((t - x) * 24) % 3 != 1 else .4) for x, k in L if 0 <= t - x < 1)
def c_pants():
    a, b = arena_floor(190); m = eyebrow("m", "#c3d0f2", "#3a466e", .8, .8); cloud_sea(eye2("sign", "#aab6d6", 1), 160, 150, 3.2, .09, -2.7, (0, 60)); L = army(24, 34, 1.75, 2.3, (0, 4, 0), particles=2); c = Neck(5); rd = random.Random(8); FLAG_COLORS = shake_neck(c, [((rd.uniform(-32, 32), 5 + j * 4.5 + rd.uniform(-1, 1), 0), rd.uniform(-.3, .3)) for j in range(11) for _ in range(5)]); g = sky_gate(70); g.location = (0, 150, 6)
    cloud_carpet(m, 60, (-45, 45, -4, 66), (2.4, 6), (-1.6, .1), 4, (.4, .9), .45); cloud_carpet(m, 70, (-190, 190, 90, 220), (18, 46), (-8, 24), 5, (.5, 1), .6); st = Set_(Buddha("set", "#cfe6ff", 40)); cam = camera_(); LO = [(.55, 1.2), (2.3, 1.6), (3.35, 1.0)]
    def f(t):
        c.Buddha(t); u = t / 4; x = mix_(-17, 9, u); gaze(cam, (x, -1.6 - 1.2 * u, mix_(1.15, 3.6, smoothStep(1.0, 4, t))), (x + mix_(9, 2, u), 14, mix_(1.9, 6.5, smoothStep(1.2, 4, t))), 27, -.03); k = flash_along(t, LO); a.data.energy = 3.2 + 14 * k
        for i, o in enumerate(L): o.location.z = .045 * abs(sin(t * 5.2 + (i % 34) * .05)) ; 
        h = next((i for i, (q, _) in enumerate(LO) if 0 <= t - q < .22), None); st.hideAll2() if h is None else st.strike_(((-46, 60, 20)[h], 175, 140), ((-30, 44, 34)[h], 170, 4), h * 9 + int((t - LO[h][0]) * 12), .7)
        spin_cloud(cam, t * .06, (60, 160, 90)); return dict(cam=cam, sources_=(10, 400, 130), beamFx=.16, flare2=.35, blank=1.10 + .45 * k, ton="battle", shake2=.10)
    return f
def c_words():
    a, b = arena_floor(620); m = eyebrow("m", "#b9caf6", "#2e3a64", .85, .85); m2 = eyebrow("m_attach", "#8fa2d2", "#222c50", .8, .8); cloud_sea(eye2("sign", "#aab6d6", 1), 300, 150, 6, .05, -5, (0, 170)); L = army(16, 40, 1.9, 2.6, (0, 6, 0), particles=5); c = Neck(5); rd = random.Random(2); shake_neck(c, [((rd.uniform(-36, 36), 8 + j * 5 + rd.uniform(-1, 1), 0), rd.uniform(-.3, .3)) for j in range(8) for _ in range(6)])
    TL = BigThunderGod(15); cloud_carpet(m, 90, (-210, 210, 90, 260), (22, 52), (-14, 26), 5, (.6, 1), .6); CH = [(cloud(m2, (0, 0, 0), rd.uniform(28, 46), 1, .7), rd.uniform(-1, 1), rd.uniform(22, 118)) for _ in range(42)]; st = [Set_(Buddha("set", "#cfe6ff", 40)) for _ in range(2)]; cam = camera_(); LO = [(1.35, 2.2), (2.1, 1.2), (3.6, 1.8)]; lamp("SUN", "#7fb0ff", 1.6, (0, 0, 0), (0, -1, -.15)); vd = lamp("AREA", "#9cc6ff", 0, (0, 60, 150), (0, 170, 60)); vd.data.size = 90
    def f(t):
        c.Buddha(t); k = flash_along(t, LO); a.data.energy = 3.0 + 9 * k; vd.data.energy = 3.4e5 * (.5 + 2 * k) * smoothStep(1.2, 1.8, t); faded = smoothStep(.5, 2.4, t); TL.perform((0, 175, mix_(-12, 4, smoothStep(0, 3.4, t))), t, mix_(0, .55, smoothStep(2.6, 4.8, t)), smoothStep(1.3, 1.5, t) * (.8 + .4 * k), (.16 - .05 * t, .10 * sin(t * .6)), 0, smoothStep(1.3, 1.6, t) * (.35 + k))
        for o, x, z in CH: s = 1 if x > 0 else -1; o.location = (x * 60 + s * 120 * faded, 128 + 14 * x, z); o.color = (1, 1, 1, 1 - .75 * faded)
        gaze(cam, (mix_(-5, 2, t / 5), -13 - 1.2 * t, mix_(3.2, 2.2, t / 5)), (0, 100, mix_(7, 47, smoothStep(.3, 3.0, t))), mix_(25, 29, smoothStep(.8, 5, t)))
        for q in range(2):
            h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st[q].hideAll2() if h is None else st[q].strike_(((-1) ** q * 40, 190, 175), ((-1) ** (q + h) * (75 + 20 * h), 180, 18), h * 7 + q * 3 + int((t - LO[h][0]) * 12), .9)
        spin_cloud(cam, t * .06, (0, 260, 150)); return dict(cam=cam, sources_=(0, 260, 86), beamFx=.22, flare2=.4, blank=1.12 + .45 * k, ton="battle", shake2=.10 + .5 * k)
    return f

# ---------------------------------------------------------------- 5. the tiger holds the stairs
def stone_yard():
    m = eye2("silver", "#6f748c", .85, firefly=.8, h2="#3a3f55", co=.6, say=.7, conoi=2.2, outline="#9fc0ff", borderk=.15); o = stairs(10, 44, m); g = Gop(); [g.panelBox((x * 2.2 + (y % 2) * 1.1, -1.4 - y * 1.6, -.5 + .03 * ((x * 7 + y * 3) % 3)), (2.12, 1.54, 1), m) for x in range(-6, 7) for y in range(12)]; outline_root(object_("yard", g.rush())); return m
def c_leg1():
    a, b = arena_floor(800, low_=(-20, -10, .8)); stone_yard(); m = eyebrow("m", "#b9caf6", "#2e3a64", .85, .85); cloud_sea(eye2("sign", "#aab6d6", 1), 300, 150, 6, .05, -19, (0, 190)); c = Neck(5); rd = random.Random(2)
    me = sky_soldier(); [object_("bell2", me, None, (x + rd.uniform(-.2, .2), 34 + j * 3.0 + rd.uniform(-.3, .3), -13.2), (0, 0, 0), 1.25) for j in range(24) for x in [(i - 27.5) * 2.4 for i in range(56)]]; shake_neck(c, [((rd.uniform(-62, 62), 36 + j * 6, -13.2), rd.uniform(-.3, .3)) for j in range(11) for _ in range(7)], 1.35); TL = BigThunderGod(17); cloud_carpet(m, 110, (-260, 260, 120, 300), (22, 56), (-24, 30), 5, (.6, 1), .6); cloud_carpet(m, 26, (-70, 70, 28, 100), (4, 9), (-15, -12), 6, (.4, .8), .42)
    tiger2 = Role("tiger", "#cfe0ff", .9); kh = Scarf(eye2("scarf", "#b51d22", .8, outline="#ffb090", borderk=.5), 3.0, .40); kh2 = Scarf(_M["scarf"], 2.3, .30); st = Set_(Buddha("set", "#cfe6ff", 40)); cam = camera_(); LO = [(1.0, 1.6), (2.9, 2.0)]; vd = lamp("AREA", "#9cc6ff", 6e5, (0, 90, 190), (0, 215, 80)); vd.data.size = 120; kd = lamp("SPOT", "#bfd8ff", 700, (3, 9, 8), (0, 0, .8), 1); bu, bd = dust_(Buddha("dustPuff", "#ffb066", 6), 130, .013); H = flying_seed(130, 4)
    def f(t):
        c.Buddha(t); k = flash_along(t, LO); a.data.energy = 3 + 9 * k; TL.perform((0, 235, -12), t + 4, .55 + .1 * smoothStep(0, 4, t), 1 + .4 * k, (.10, 0), 0, .4 + k); tiger2.perform("resting", t * 9, (0, 0, 0), pi, 1.0); q = V((0, -.18, .92)); kh.soar(q + V((.08, 0, 0)), (-1, -.55, .22), t, 1.05); kh2.soar(q, (-1, -.35, .05), t, .95, 1.4)
        u = smoothStep(0, 4, t); gaze(cam, (mix_(.9, 0, u), mix_(-3.4, -9.0, u), mix_(1.0, 1.75, u)), (0, 40, mix_(5.0, 7.6, u)), mix_(30, 23, u)); h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st.hideAll2() if h is None else st.strike_(((-90, 80)[h], 260, 220), ((-120, 118)[h], 250, 10), h * 5 + int((t - LO[h][0]) * 12), 1.1)
        bd([V((v.x * 6 - ((w + t * .22) % 1 - .5) * 8, v.y * 5, 1.6 + v.z * 2.2 + .3 * sin(t * 2 + w * 9))) for v, w, _ in H]); spin_cloud(cam, t * .06, (0, 330, 190)); return dict(cam=cam, sources_=(0, 300, 100), beamFx=.22, flare2=.4, blank=1.12 + .45 * k, ton="battle", shake2=.06 + .4 * k)
    return f
def c_leg2():
    a, b = arena_floor(240); a.rotation_euler = V((-.7, -.55, -.5)).to_track_quat("-Z", "Y").to_euler(); stone_yard(); m = eyebrow("m", "#7f92c6", "#1c2546", .8, .85); cloud_carpet(m, 60, (-60, 60, -80, -26), (9, 22), (-4, 22), 5, (.6, 1), .7); tiger2 = Role("tiger", "#cfe4ff", .8); kh = Scarf(eye2("scarf", "#b51d22", .8, outline="#ffb090", borderk=.5), 3.0, .40); st = Set_(Buddha("set", "#cfe6ff", 40)); cam = camera_(); LO = [(.75, 2.0), (1.9, 1.4)]; rim = lamp("SPOT", "#a9ccff", 260, (-2.6, -4, 3.0), (0, 0, 1), .4); fr = lamp("AREA", "#ffb878", 9, (1.8, 3.4, .6), (0, 0, .9)); fr.data.size = 1.5; bu, bd = dust_(Buddha("dustPuff", "#ffb066", 6), 110, .008); H = flying_seed(110, 4)
    def f(t):
        k = flash_along(t, LO); rim.data.energy = 260 + 900 * k; roar_ = smoothStep(1.0, 1.35, t); tiger2.perform("keep", 10 + t * 6, (0, 0, .015 * sin(t * 40) * roar_), pi - .12, 1.0, laps=False); kh.soar((0, -.16, .90), (-1, -.8, .28), t, 1.1); u = t / 2.6; gaze(cam, (mix_(.95, .5, u), mix_(3.3, 2.35, smoothStep(0, 2.6, t)), mix_(.42, .62, u)), (0, 0, mix_(.80, 1.02, u)), 40, .05, mix_(2.9, 2.0, smoothStep(0, 2.6, t)), .5)
        h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st.hideAll2() if h is None else st.strike_((-24, -75, 48), (-14 + 30 * h, -70, 0), h * 5 + 2 + int((t - LO[h][0]) * 12), .35)
        bd([V((v.x * 2.4 - ((w + t * .35) % 1 - .5) * 4, v.y * 2, .9 + v.z * 1.1)) for v, w, _ in H]); spin_cloud(cam, t * .06, (-20, -90, 50)); return dict(cam=cam, beamFx=0, flare2=.4, blank=1.0 + .25 * k, ton="battle", shake2=.03 + .25 * roar_)
    return f

# ---------------------------------------------------------------- 6. charge into battle
def flying_spirit(n, particles, x0, x1):
    """knocked-away soldiers: returns [(time, position, velocity, spin)]"""
    rd = random.Random(particles); return [(rd.uniform(x0, x1), rd.uniform(-1, 1), V((rd.uniform(-5, 5), rd.uniform(3, 12), rd.uniform(6, 13))), V([rd.uniform(-7, 7) for _ in range(3)])) for _ in range(n)]
def c_done():
    a, b = arena_floor(260); m = eyebrow("m", "#c3d0f2", "#3a466e", .8, .75); cloud_sea(eye2("sign", "#aab6d6", 1), 170, 170, 2.4, .10, -2.0, (0, 70)); me = sky_soldier(); rd = random.Random(3); c = Neck(4); shake_neck(c, [((rd.uniform(-26, 26), 26 + j * 5, 0), rd.uniform(-.3, .3)) for j in range(9) for _ in range(5)])
    L = [(object_("bell2", me, None, ((i - 13.5) * 1.8 + rd.uniform(-.3, .3), 17 + j * 2.4 + rd.uniform(-.4, .4), 0)), rd.random()) for j in range(17) for i in range(28)]; P0 = [o.location.copy() for o, _ in L]; Q = [(V((rd.uniform(-3, 3), rd.uniform(4, 11), rd.uniform(6, 12))), V([rd.uniform(-6, 6) for _ in range(3)])) for _ in L]; tiger2 = Role("tiger", "#cfe0ff", 1.3); kh = Scarf(eye2("scarf", "#b51d22", .8, outline="#ffb090", borderk=.5), 2.8, .36); cloud_carpet(m, 50, (-30, 30, -6, 60), (2, 5), (-1.8, -.6), 4, (.2, .5), .4); cloud_carpet(m, 60, (-160, 160, 90, 200), (18, 42), (-8, 30), 5, (.5, 1), .6); BU = [cloud(m, (0, 0, 0), 1, .8, .9) for _ in range(26)]; cam = camera_(); nx, nd = dust_(Buddha("beamFx", "#ffc06a", 5), 200, .012); H = flying_seed(200, 7); sg = wave_ring(Buddha("wavePh", "#ffe0a8", 4), .012)
    def f(t):
        c.Buddha(t); v = 15.0; y = -9 + v * t + 2 * t * t; x = .8 * sin(t * 1.4); tiger2.perform("burn", t * 30, (x, y, .12 + .45 * abs(sin(t * 11))), pi, 1.15, (.12, .10 * sin(t * 5))); kh.soar((x, y - .2, 1.15), (.1 * sin(t * 3), -1, .16), t, 1.0)
        for (o, q), p, (w, r) in zip(L, P0, Q):
            d = abs(p.x - x); tg = (p.y - 1.4 + 9 + d * .55) / (v + 2 * t); z = t - tg
            if d < 3.4 + q * 1.5 and z > 0: o.location = p + V((w.x + (1.8 if p.x > x else -1.8) * 2.6, w.y * .8, w.z)) * z + V((0, 0, -9 * z * z)); o.rotation_euler = r * z
            else: charge = max(0, t - .1) * 2.6; o.location = p + V((0, -charge, .10 * abs(sin(t * 12 + q * 6)))); o.rotation_euler = (.16, 0, .1 * sin(q * 30))
        for i, o in enumerate(BU): z = (t * 2.2 + i / 26) % 1; o.location = (x + sin(i * 5) * 1.2 * (1 + z), y - 1 - 7 * z, .3 + 1.2 * z); o.scale = [(.6 + 2.2 * z)] * 3; o.color = (1, 1, 1, .22 * (1 - z) * pinch(z * 4))
        nd([V((x, y + 1.4, 1)) + V((q.x * 5, 1.5 - 9 * ((h + t * 2) % 1), q.z * 2.4 + 1)) for q, h, _ in H], None, [V((0, 1.4, 0))] * 200); sg.location = (x, y + 1, 1); z = (t * 2.4) % 1; sg.rotation_euler = (pi / 2, 0, 0); sg.scale = [.4 + 3.5 * z] * 3; sg.hide_render = t < 1.45; r = shake2(t, .16)
        gaze(cam, V((x + 1.5 - .6 * t, y - 4.6 - .3 * t, .95 + .25 * t)) + r, V((x * .5, y + 9, 1.9)) + r, 23, .06 * sin(t * 3)); spin_cloud(cam, t * .1, (60, 260, 90)); return dict(cam=cam, sources_=(0, 260, 40), beamFx=.12, flare2=.42, blank=1.45, ton="battle", motionBlur=.022, shake2=.2)
    return f
def c_strike():
    a, b = arena_floor(170); m = eyebrow("m", "#c3d0f2", "#3a466e", .8, .75); cloud_sea(eye2("sign", "#aab6d6", 1), 120, 150, 2.0, .10, -1.7, (0, 30)); me = sky_soldier(); rd = random.Random(6); c = Neck(4); shake_neck(c, [((rd.uniform(-24, 24), 9 + j * 5, 0), rd.uniform(-.3, .3)) for j in range(7) for _ in range(5)])
    cloud_carpet(m, 46, (-26, 26, 3, 40), (2, 5), (-1.3, .2), 4, (.4, .9), .45); cloud_carpet(m, 50, (-120, 120, 60, 130), (14, 32), (-8, 26), 5, (.5, 1), .6); [object_("bell2", me, None, ((i - 11.5) * 2.0 + rd.uniform(-.4, .4), 7.5 + j * 2.4 + rd.uniform(-.4, .4), 0), (0, 0, rd.uniform(-.2, .2))) for j in range(11) for i in range(24)]
    NH = [(.35, -1.6, "strike0"), (1.05, .4, "strike1"), (1.75, 2.0, "strike2"), (2.5, .4, "strike3")]; L = []; mc = Buddha("slash", "#ffcf70", 9)
    for k, (g, x, _) in enumerate(NH):
        for i in range(5 if k < 3 else 9): hide = rd.uniform(-1.1, 1.1) if k < 3 else -1.7 + 3.4 * i / 8; L.append((object_("bell2", me), g + .02 * i, V((x + sin(hide) * 1.9, cos(hide) * (1.7 if k < 3 else 2.1), 0)), V((sin(hide) * rd.uniform(4, 9), cos(hide) * rd.uniform(2, 7) + (1 if k < 3 else -1.5), rd.uniform(5, 10))), V([rd.uniform(-8, 8) for _ in range(3)])))
    CH = [SlashBlade(mc, 1.6 + .3 * (k == 3), .5) for k in range(4)]; tiger2 = Role("tiger", "#cfe0ff", 1.3); kh = Scarf(eye2("scarf", "#b51d22", .8, outline="#ffb090", borderk=.5), 2.4, .34); sg = [wave_ring(Buddha("wavePh", "#ffe0a8", 10), .02) for _ in NH]; nx, nd = dust_(Buddha("beamFx", "#ffc06a", 9), 240, .018); H = flying_seed(240, 7); dl = lamp("POINT", "#ffb45a", 0, r=.4); cam = camera_()
    def f(t0):
        t = t0                                         # half-beat freeze on every hit
        for g, _, _ in NH: t -= .5 * max(0, min(.12, t0 - g))
        c.Buddha(t); x = milestone(t, [(0, -4.5), (.35, -1.6), (.8, -1.4), (1.05, .4), (1.5, .6), (1.75, 2.0), (2.15, 1.9), (2.5, .4), (3.2, .2)]); k = max([i for i, (g, _, _) in enumerate(NH) if t >= g - .16] + [-1]); z = 1.5 * max(0, sin(pi * pinch((t - 2.05) / .5)))
        if k < 0: tiger2.perform("burn", t * 30, (x, 0, .1), pi / 2, 1.2)
        else: g, _, d = NH[k]; tiger2.perform(d, (t - g + .16) * 17, (x, 0, z), pi / 2 + (tau * smoothStep(2.3, 2.8, t) if k == 3 else [0, .5, -.4, 0][k]), 1.2, laps=False)
        kh.soar((x - .1, 0, 1.15 + z), (-1, .3, .2 + .3 * sin(t * 4)), t, 1.1)
        for o, g, p, v, r in L:
            q = t - g; o.location = p + (V((0, 2.6 * (1 - smoothStep(-.7, -.1, q)), .05 * abs(sin(t * 9 + p.x)))) if q < 0 else v * q + V((0, 0, -9.5 * q * q))); w = math.atan2(p.x - x, -p.y) if q < 0 else 0; o.rotation_euler = (0, 0, math.atan2(-(x - p.x), -p.y) if False else (pi / 2 if p.x < x else -pi / 2) * .8) if q < 0 else V((0, 0, 0)) + r * q
        glowc2 = 0
        for i, (g, x_, _) in enumerate(NH): u = (t - g + .05) / (.26 if i < 3 else .40); CH[i].ground((x_, 0, 1.0 + (.0 if i < 3 else .2)), [(.35, .25, -.6), (-.45, .3, -.4), (.25, -.5, -.7), (0, 0, 0)][i], u, 1.15); u = (t - g) / .5; sg[i].hide_render = not 0 <= u <= 1; sg[i].location = (x_, 0, .25); sg[i].scale = [max(.1, 5.5 * (1 - (1 - pinch(u)) ** 3))] * 2 + [1 - pinch(u) + .01]; glowc2 += exp(-(t - g) * 10) if t >= g else 0
        dl.location = (x, -1, 1.6); dl.data.energy = 260 * glowc2; k = max(k, 0); g, x_, _ = NH[k]; q = max(0, t - g); nd([V((x_, 0, 1)) + V((h.x * 1.5, h.y * 1.5, h.z + .6)) * (7 * (1 - exp(-q * 4))) + V((0, 0, -3 * q * q)) for h, _, _ in H], [max(.01, 1 - q / .6) for _ in H] if t > NH[0][0] else [.01] * 240, [V((h.x, h.y, h.z)) * .8 * exp(-q * 5) for h, _, _ in H]); r = shake2(t0, .06 + .42 * glowc2)
        gaze(cam, V((x * .6 + mix_(-1.4, 1.6, t / 3.2), -6.4 + 1.0 * sin(t), 1.25)) + r, V((x * .75, 1, 1.55 + z * .4)) + r, 28, .05 * sin(t * 2.2)); spin_cloud(cam, t * .06, (60, 160, 90)); return dict(cam=cam, sources_=(20, 160, 50), beamFx=.1, flare2=.42, blank=1.1 + .12 * glowc2, ton="battle", motionBlur=.03 * glowc2, shake2=.1)
    return f
def milestone(t, L):
    if t <= L[0][0]: return L[0][1]
    for (a, x), (b, y) in zip(L, L[1:]):
        if t <= b: return mix_(x, y, smoothStep(a, b, t))
    return L[-1][1]
def c_jump():
    a, b = arena_floor(620, low_=(-14, -4, .8)); m = eyebrow("m", "#b9caf6", "#2e3a64", .85, .8); cloud_sea(eye2("sign", "#aab6d6", 1), 260, 130, 6, .05, -14, (0, 120)); TL = BigThunderGod(13); cloud_carpet(m, 90, (-190, 190, 90, 240), (22, 50), (-16, 30), 5, (.6, 1), .6); GA = cloud_carpet(m, 34, (-26, 26, 4, 50), (3, 8), (0, 60), 9, (.3, .7), .7); tiger2 = Role("tiger", "#cfe0ff", .9); kh = Scarf(eye2("scarf", "#b51d22", .8, outline="#ffb090", borderk=.5), 3.0, .40); st = [Set_(Buddha("set", "#cfe6ff", 14)) for _ in range(3)]; cam = camera_(); hq = Buddha("hao", "#ffb040", 0); g = Gop(); g.ball2((0, 0, 0), 1, hq, 24); bridge_ = object_("bridge", g.rush(), s=.01); sg = [wave_ring(Buddha("wavePh", "#fff0d0", 9), .012) for _ in range(3)]; vd = lamp("AREA", "#9cc6ff", 2.2e5, (0, 40, 100), (0, 120, 60)); vd.data.size = 80; dl = lamp("POINT", "#ffc070", 0, r=1); nx, nd = dust_(Buddha("beamFx", "#ffc06a", 12), 300, .07); H = flying_seed(300, 7); VA = 2.45
    def f(t):
        u = pinch(t / VA); e = 1 - (1 - u) ** 1.7; p = V((mix_(-3, 0, e), mix_(0, 62, e), mix_(2, 60, e))); wind = mix_(.75, 1.0, smoothStep(0, 1.2, t)) + 1.0 * smoothStep(1.55, VA + .1, t) ** 1.6; contact = t >= VA; q = t - VA
        TL.perform((0, 118, -4), t, min(wind, 1.62), 1.3, (.20 - .05 * t, 0), 0, .6 + .5 * abs(sin(t * 9))); tiger2.perform("jump" if t < 1.5 else "strike2", (t * 9) if t < 1.5 else 2 + (t - 1.5) * 4, p, pi, 2.0, (-.75, .25 * sin(t * 2)), laps=False); kh.d = 5; kh.w = .7; kh.soar(p + V((0, -.6, 1.6)), (-.25, -.7, -.65), t, 1.1)
        n = exp(-q * 5) if contact else 0; bridge_.hide_render = not 0 <= q < .10; k = 1 + 34 * (1 - exp(-max(0, q) * 3.5)); bridge_.location = p + V((0, 3, 3)); bridge_.scale = [k * .22] * 3; campaign(hq, 34 * n); dl.location = p + V((0, -3, 2)); dl.data.energy = 1.6e5 * n + 500
        for i, s in enumerate(sg): w = (q - i * .10) / .9; s.hide_render = not 0 < w < 1; s.location = p + V((0, 3, 3)); s.rotation_euler = (pi / 2 + .5 * (i - 1), .4 * (i - 1), 0); s.scale = [max(.1, 75 * (1 - (1 - pinch(w)) ** 3))] * 3
        for i, s in enumerate(st): (s.strike_(V((60 * sin(i * 2.1), 130, 150)), p + V((0, 3, 4)), i * 5 + int(t * 12), .55) if 1.7 < t < 2.9 else s.hideAll2())
        nd([p + V((0, 3, 3)) + h * (46 * (1 - exp(-max(0, q) * 2.2))) for h, _, _ in H], [1.4 if contact else .01] * 300, [h * 3 * exp(-max(0, q) * 2) for h, _, _ in H]); r = shake2(t, .15 + (2.0 * n))
        if not contact: c0 = p + V((mix_(4.6, 3.4, u), mix_(-9, -11.5, u), mix_(-2.4, -2.2, u)))
        else: c0 = p + V((3.4, -11.5 - 34 * (1 - exp(-q * 2.2)), -2.2 + 3 * q))
        gaze(cam, c0 + r, V((0, 100, mix_(46, 64, u))) * .35 + (p + V((0, 14, 7))) * .65 + r, mix_(24, 21, u), .10 * sin(t * 1.3)); spin_cloud(cam, t * .1, (0, 200, 120)); lamp_ = smoothStep(3.05, 3.45, t); return dict(cam=cam, sources_=tuple(p + V((0, 3, 3))), beamFx=.14 + .6 * n, flare2=.42, blank=1.08, ton="battle", blink_=(.95 * exp(-q * 7) if contact else 0) + lamp_ * 0, darkness=smoothStep(3.1, 3.5, t), motionBlur=.012 + .06 * n, shake2=.15 + .8 * n)
    return f

# ---------------------------------------------------------------- 7. the bell
def c_bell():
    sky("#3a4a66", "#0b1020", .55, .6); dew("#34435f", 5, 60, .92, .75); lamp("SUN", "#a8bde8", 1.3, (0, 0, 0), (.6, -.5, -.8)); do = eye2("halt_", "#6e6340", .40, .8, firefly=.75, h2="#2c5a50", co=1.6, say=.16, conoi=9, outline="#bcd4ff", borderk=.25); go = eye2("go", "#3b241b", .7, firefly=.7, h2="#160d0c", co=1.3, say=.6, conoi=5); g = Gop(); P = [(0, 2.62), (.55, 2.58), (.86, 2.40), (.98, 2.1), (1.02, 1.6), (1.06, 1.0), (1.12, .5), (1.22, .15), (1.30, 0), (1.30, -.10), (1.18, -.10), (1.10, .2)]; g.rotate_(P, do, 64)
    for z, r in ((2.22, .97), (1.62, 1.04), (1.52, 1.045), (.62, 1.12), (.50, 1.135), (.05, 1.31)): g.pipe([(cos(tau * i / 64) * r, sin(tau * i / 64) * r, z) for i in range(65)], .030, do, 6)
    for a in range(24):
        for j in range(3): b = tau * a / 24; g.ball2((cos(b) * 1.03, sin(b) * 1.03, 1.76 + j * .15), .045, do, 8) if a % 6 else None
    for a in range(4): b = tau * a / 4 + pi / 4; g.pipe([(cos(b) * 1.05, sin(b) * 1.05, 1.5), (cos(b) * 1.12, sin(b) * 1.12, .62)], .03, do, 6); g.ball2((cos(b - pi / 4) * 1.09, sin(b - pi / 4) * 1.09, .92), (.19, .19, .19), do, 14)
    g.pipe([(-.34, 0, 2.5), (-.40, 0, 2.95), (0, 0, 3.2), (.40, 0, 2.95), (.34, 0, 2.5)], [.12, .11, .13, .11, .12], do, 10); CG = object_("hangUp", None, None, (0, 0, 3.6)); wording = object_("bell", g.rush(), CG, (0, 0, -3.25)); outline_root(wording, .9)
    g = Gop(); [g.rotate_([(.22, -3), (.22, 4.4)], go, 16, (x, y, 0)) for x in (-2.6, 2.6) for y in (-1.8, 1.8)]; g.panelBox((0, 0, 3.72), (6.4, .42, .42), go); [g.panelBox((0, y, 4.2), (6.8, .3, .4), go) for y in (-1.8, 1.8)]; [g.panelBox((x, 0, 4.5), (.3, 5, .3), go) for x in (-2.6, 0, 2.6)]; ng = eye2("sit", "#4a3a3a", .8, say=.6, conoi=4); roof(g, (0, 0, 4.7), 10, 7.6, 2.6, ng, go, .4); [g.panelBox((0, y * .5, -.85), (7, .46, .16), go) for y in range(-5, 6)]; outline_root(object_("lau", g.rush()))
    g = Gop(); g.pipe([(-1.5, 0, 0), (1.5, 0, 0)], .17, go, 18); ch = object_("burn", g.rush(), None); thread = [Gop().pipe([(0, 0, 0), (0, 0, 2.6)], .02, go, 6) for _ in range(2)]; D = [object_("thread", q.rush()) for q in thread]; fa = lamp("AREA", "#9db8f0", 170, (-3.2, -4.2, 3.4), (0, 0, 1.2)); fa.data.size = 3; lamp("SPOT", "#ffb060", 620, (2.9, -3.4, 1.6), (0, 0, 1.2), .3); G = Gop(); G.ball2((0, 0, 0), (.13, .13, .17), Buddha("backdrop", "#ffb45a", 12), 14); object_("long", G.rush(), None, (2.35, -1.6, 2.2)); lamp("POINT", "#ffb060", 30, (2.3, -1.6, 2.2), r=.15)
    m = eyebrow("m", "#8fa4cc", "#2a3654", .7, .6); cloud_carpet(m, 46, (-26, 26, 4, 30), (4, 10), (-5, 2), 3, (.3, .8), .5); rd = random.Random(4); stone2 = eye2("mountain", "#39435e", .95); [setattr(stone_pillar(rd.uniform(3, 6), rd.uniform(12, 24), 60 + i, stone2, 30, 30, .7), "location", ((i - 4) * 7 + rd.uniform(-2, 2), rd.uniform(24, 46), -9)) for i in range(9)]; sg = [wave_ring(Buddha("wavePh", "#ffe2b0", .0), .0001) for _ in range(5)]; bu, bd = dust_(Buddha("dustPuff", "#cfdcff", .8), 120, .005); H = flying_seed(120, 3); cam = camera_(); G0 = 1.0
    def f(t):
        q = t - G0; d = -1.3 * (1 - ((t / G0) ** 3 if t < G0 else 1)) - (.55 * (1 - exp(-q * 1.6)) * (1 - .35 * exp(-q) * 0) if q > 0 else 0); ch.location = (-2.86 + d * 1.0, 0, .92 + .10 * d * d); [setattr(o, "location", (-3.5 + .0 + i * 1.3 + d, 0, .95 + .1 * d * d)) for i, o in enumerate(D)]; CG.rotation_euler = (0, -(.075 * exp(-q * .5) * sin(q * 3.1)) if q > 0 else 0, 0)
        for i, s in enumerate(sg): u = (q - i * .42) / 2.6; s.hide_render = True; s.location = (0, 0, .5); s.scale = [1.2 + 13 * max(0, u) ** .8] * 3
        bd([V((v.x * 2.6, v.y * 2.2 - .5, 1.6 + v.z * 1.8 - .25 * max(0, q) * h - .05 * t)) for v, h, _ in H]); r = shake2(t, .05 * exp(-max(0, q) * 3)) if q > 0 else V((0, 0, 0)); gaze(cam, V((mix_(1.9, 1.4, t / 4.1), -5.6 - .55 * max(0, t - 1) ** 1.1, mix_(.35, .75, t / 4.1))) + r, V((-.15, 0, 1.55)) + r, 32); spin_cloud(cam, t * .03, (20, 40, 20)); return dict(cam=cam, beamFx=0, flare2=.4, blank=1.7, ton="untouched", appear=smoothStep(0, .5, t), shake2=0)
    return f

# ---------------------------------------------------------------- 8. falling, shattering
def c_fall():
    sky("#27356a", "#050919", .8, .7); dew("#1d2a5a", 60, 700, .95, .9); lamp("SUN", "#a9c0ff", 1.4, (0, 0, 0), (.3, .6, -1)); m = eyebrow("m", "#ffcf9a", "#222c5c", .8, .8); rd = random.Random(4); L = [(cloud(m, (0, 0, 0), rd.uniform(7, 24), rd.uniform(.5, 1), .9), rd.uniform(0, tau), rd.uniform(15, 62), rd.uniform(0, 300)) for _ in range(120)]; s, sm, d = star_seed(1.9, 9, 5e4); shine = eyebrow("shadow_", "#1c1636", "#020207", .55, 1.0, .75, 1.5); T = [cloud(shine, (0, 0, 0), rd.uniform(3, 7), .9, .9) for _ in range(22)]; nx, nd = dust_(Buddha("beamFx", "#ffc870", 9), 260, .05); H = flying_seed(260, 5); cam = camera_()
    def f(t):
        v = 60 * t + 38 * t * t; s.location = (1.2 * sin(t * 2), 0, 0); s.rotation_euler = (t * 2.2, t * 3, t)
        for o, a, r, z in L: o.location = (cos(a) * r, sin(a) * r, ((z + v) % 300) - 230)
        for i, o in enumerate(T): u = i / 22; k = max(0, 1.0 - t * .9); o.location = (sin(i * 2.2) * (2.5 + 3 * u), cos(i * 1.7) * 3, 6 + 26 * u + 34 * t); o.color = (1, 1, 1, pinch(1.2 - .4 * t))
        nd([V((h.x * 1.6, h.y * 1.6, 34 * ((w + t * 1.6) % 1))) * 1.0 for h, w, _ in H], [max(.02, 1 - (w + t * 1.6) % 1) for _, w, _ in H], [V((0, 0, 1.6))] * 260); r = shake2(t, .15 + .3 * t); gaze(cam, V((5 - 1.5 * t, -9, mix_(15, 19, t / 2.4))) + r, V((0, 0, mix_(1, -5, t / 2.4))) + r, mix_(28, 23, t / 2.4), .5 * t); spin_cloud(cam, t * .1, s.location); return dict(cam=cam, sources_=tuple(s.location), beamFx=.32, flare2=.5, blank=1.15, ton="tally", motionBlur=.03, shake2=.1, appear=smoothStep(0, .25, t))
    return f
def star_shard(m, n=8):
    me = mesh_grid([(0, 0, .75), (.24, 0, 0), (0, .17, 0), (-.24, 0, 0), (0, -.17, 0), (0, 0, -.45)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], False); return [object_("shard", me, m=m) for _ in range(n)]
def c_shell():
    try: S.eevee.use_raytracing = True
    except Exception: pass
    night_wing(.8); dew("#24336a", 60, 520, .92, .9); T0 = V((-60, 600, 150)); setattr(lamp("SUN", "#a9c0ff", 1.8, (0, 0, 0), -T0).data, "specular_factor", .12); rd = random.Random(3); stone2 = eye2("mountain", "#2b3354", .95, firefly=.7, h2="#161c34", co=.05, say=.6, conoi=.3)
    for i in range(22): o = stone_pillar(rd.uniform(16, 30), rd.uniform(34, 90), i + 80, stone2, 34, 34, .75); a = -1.25 + i * .12; r = rd.uniform(190, 300); o.location = (sin(a) * r, cos(a) * r, -6)
    n = 150; R = 90; N1 = n + 1; X = np.linspace(-1, 1, N1); X = np.sign(X) * np.abs(X) ** 1.5 * R; GX, STICK = np.meshgrid(X, X); vs = np.c_[GX.reshape(-1), STICK.reshape(-1), np.zeros(N1 * N1)]; water = object_("lake", mesh_grid(vs, [(j * N1 + i, j * N1 + i + 1, (j + 1) * N1 + i + 1, (j + 1) * N1 + i) for j in range(n) for i in range(n)]), m=eye2("water", "#0b1a38", .05, .45, say=.12, conoi=1.2)); object_("ho2", mesh_grid([(-900, -900, -.35), (900, -900, -.35), (900, 900, -.35), (-900, 900, -.35)], [(0, 1, 2, 3)], False), m=_M["water"]); RR = np.hypot(GX, STICK).reshape(-1)
    g = Gop(); cs = [eye2("canh1", "#c94a78", .5, glow2=.05, outline="#ffd0e0", borderk=.4), eye2("scene2", "#e894b4", .5, glow2=.08, outline="#fff0f6", borderk=.4)]; FISH = []
    for layer_, (sl, sash_, w) in enumerate(((12, 3.0, .85), (12, 2.4, .68))):
        P = []; 
        for i in range(13):
            u = i / 12; q = w * sin(pi * min(1, u * .86 + .09)) ** .8 * (1 - u ** 5)
            for j in range(7): v = j / 3 - 1; P.append((v * q, u * sash_, (v * v * .24 * sin(pi * u) + .30 * u * u) * sash_ * .6))
        me = mesh_grid(P, [(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(12) for j in range(6)])
        for i in range(sl): t_ = object_("ct", None, None, (0, 0, .25), (0, 0, tau * (i + .5 * layer_) / sl)); FISH.append((object_("scene", me, t_, (0, .35, 0), m=cs[layer_]), layer_))
    leaf_ = eye2("lotusLeaf", "#1d5a48", .5, firefly=.5, h2="#123a38", co=.8)
    for i in range(70): a, r = rd.uniform(0, tau), rd.uniform(6, 60); w = rd.uniform(.6, 2.0); object_("la", mesh_grid([(0, 0, 0)] + [(cos(.2 + 5.9 * k / 20) * w, sin(.2 + 5.9 * k / 20) * w, .05) for k in range(21)], [(0, k + 1, k + 2) for k in range(20)]), None, (cos(a) * r, sin(a) * r, .06), (0, 0, a * 3), m=leaf_)
    vg = eye2("cake", "#e0a43a", .3, .9, glow2=.10, say=.4, conoi=3, outline="#fff0c0", borderk=.5); BX = []       # wheel of heaven: twelve segments
    for i in range(12):
        g = Gop(); a0, a1 = tau * i / 12 + .02, tau * (i + 1) / 12 - .02
        for r, w in ((17, .55), (14.2, .28), (18.6, .2)): g.pipe([(sin(mix_(a0, a1, k / 10)) * r, 0, cos(mix_(a0, a1, k / 10)) * r) for k in range(11)], w, vg, 8)
        a = (a0 + a1) / 2; g.pipe([(sin(a) * 4, 0, cos(a) * 4), (sin(a) * 14, 0, cos(a) * 14)], .22, vg, 8); g.ball2((sin(a) * 15.6, 0, cos(a) * 15.6), (1.0, .5, 1.0), vg, 14); g.pipe([(sin(a) * 18.6, 0, cos(a) * 18.6), (sin(a) * 21, 0, cos(a) * 21)], [.5, .02], vg, 8); BX.append((object_("segment", g.rush()), a, V((rd.uniform(-3, 3), rd.uniform(-9, 3), 0)), V([rd.uniform(-1.6, 1.6) for _ in range(3)])))
    m = eyebrow("m", "#ffe6c0", "#5a6aa8", 1.0, .8); FLAG_COLORS = [(cloud(m, (0, 0, 0), 1, .9, .95), rd.random(), rd.uniform(0, tau)) for _ in range(80)]; MN = star_shard(Buddha("shard", "#ffcf6a", 9)); WINDUP = [lamp("POINT", "#ffc266", 0, r=.3) for _ in range(8)]; s, sm, d = star_seed(1.5, 12, 6e4); sg = [wave_ring(Buddha("wavePh", "#fff0d0", 3), .005) for _ in range(3)]; G_, period = dust_(Buddha("drop_", "#ffe9b8", 5), 420, .05); H = flying_seed(420, 9); cam = camera_(); C0 = .75; bridge_ = object_("bridge", None); dl = lamp("POINT", "#ffd08a", 0, (0, 0, 4), r=2)
    def f(t0):
        t = t0 if t0 < C0 else C0 + (t0 - C0) * mix_(1.0, .55, smoothStep(C0 + .3, 2.2, t0)); q = max(0, t - C0); shell = t >= C0; s.location = (0, 0, mix_(46, 1.2, pinch(t / C0) ** 1.6)); [setattr(o, "hide_render", shell) for o in s.children]; d.data.energy = 0 if shell else 6e4; sm.rotation_euler = (0, t * 5, 0)
        h = np.zeros_like(RR) + .05 * np.sin(GX.reshape(-1) * .9 + t0 * 1.5) * np.sin(STICK.reshape(-1) * .7 - t0)
        if shell:
            for k in range(3): w = q - k * .28; h += 0 if w <= 0 else (2.7 - .7 * k) * np.exp(-((RR - 30 * w ** .8) / (1.6 + 2.2 * w)) ** 2) * math.exp(-w * .75) - (2.2 * np.exp(-(RR / 5) ** 2) * math.exp(-w * 2) if k == 0 else 0)
        vs[:, 2] = h; water.data.vertices.foreach_set("co", vs.astype(np.float32).reshape(-1)); water.data.update()
        for o, layer_ in FISH: faded = smoothStep(0, .7, t) * .35 + (1 - .35) * (1 - exp(-q * 5)); o.rotation_euler = (mix_(1.38 - .1 * layer_, .20 + .35 * layer_, faded), 0, 0); o.parent.location = V((0, 0, .25 + float(np.interp(0, [0], [0])) + .5 * sin(min(q, 1) * pi)))
        kb = smoothStep(0, .5, t0) * 1.0
        for o, a, v, r in BX: w = max(0, q - .55); canopy = 1 - exp(-w * 1.1); o.location = V((0, 26, 15)) + V((sin(a) * 15 * canopy * 1.5, v.y * canopy, cos(a) * 15 * canopy * 1.1 - 3.2 * w * w * .55)) + v * canopy + (shake2(t0 + a, .5) * smoothStep(C0, C0 + .5, t) * (1 - canopy)); o.rotation_euler = (r.x * canopy, r.y * canopy + .10 * t, r.z * canopy)
        for i, (o, dm) in enumerate(zip(MN, WINDUP)): a = tau * i / 8 + .2; w = 1 - exp(-q * 1.25); o.hide_render = not shell; o.location = (sin(a) * 15 * w, cos(a) * 11 * w - 2 * w, 1.4 + 8.5 * w + 2.4 * sin(i * 2.3) * w + .35 * sin(t0 * 2 + i)); o.rotation_euler = (t * 2 + i, t * 1.6, i); o.scale = [1.5] * 3; dm.location = o.location; dm.data.energy = 900 if shell else 0
        for o, u, a in FLAG_COLORS: w = max(0, q - .03 * u); z = pinch(w / 2.6); r = (2 + 26 * u) * (1 - exp(-w * 1.7)); o.hide_render = not shell; o.location = (cos(a) * r * (.35 + .65 * (u > .45)), sin(a) * r * (.35 + .65 * (u > .45)), (1 + (24 * (1 - 1.6 * u) * (1 - exp(-w * 2.6)) if u <= .45 else 1.8 * sin(z * pi)) - 1.5 * w * w * .3)); o.scale = [(1.0 + 5 * (1 - exp(-w * 2))) * ((.6 + .5 * u) if u > .45 else (.35 + .6 * u))] * 3; o.color = (1, 1, 1, (.8 * (1 - z) ** 1.3) if u > .45 else .55 * pinch(1 - w / 1.5) ** 1.4)
        for i, o in enumerate(sg): w = (q - i * .16) / 1.5; o.hide_render = not 0 < w < 1; o.location = (0, 0, 1 + i * .8); o.scale = [max(.1, 62 * (1 - (1 - pinch(w)) ** 2.4))] * 2 + [1]
        period([V((0, 0, .5)) + V((h_.x * 13, h_.y * 13, 6 + 15 * w)) * (1 - exp(-q * 1.5)) + V((0, 0, -5.5 * q * q)) if shell else V((0, 0, -9)) for h_, w, _ in H], [.4 + 1.4 * w for _, w, _ in H]); n_ = exp(-q * 3.2) if shell else 0; dl.data.energy = 7e4 * n_ + (2500 if shell else 0); r = shake2(t0, 1.3 * n_)
        gaze(cam, V((mix_(4, -2, t0 / 6), -15 - 13 * (1 - exp(-q * 1.1)) - .9 * t0, 2.2 + 5.2 * (1 - exp(-q * .9)))) + r, V((0, 4, mix_(5.5, 8.4, smoothStep(0, 2.2, t0)))) + r, 25); spin_cloud(cam, t * .1, (0, 0, 4)); return dict(cam=cam, sources_=(0, 0, 3) if shell else tuple(s.location), beamFx=.14 + .5 * n_, flare2=.5, blank=1.25, ton="tally", blink_=.9 * exp(-q * 6) if shell else 0, motionBlur=.07 * n_, darkness=smoothStep(5.5, 6.0, t0), shake2=.1)
    return f

# ---------------------------------------------------------------- 9. twelve streaks of fire fall to the mortal world
def c_bottom():
    night_wing(.85); dew("#26346c", 160, 1500, .94, .9); G = Gop(); G.ball2((0, 0, 0), 1, Buddha("moonPin", "#fff3e2", 1.2), 40); T0 = V((-260, 1500, 420)); object_("tr", G.rush(), None, T0, s=95); lamp("SUN", "#a9bcff", 2.4, (0, 0, 0), -T0); rd = random.Random(11); stone2 = eye2("mountain", "#333d60", .95, firefly=.8, h2="#1c2a36", co=.03, say=.6, conoi=.2); vs = []; n = 150
    for j in range(n + 1):
        for i in range(n + 1): x, y = (i / n * 2 - 1) * 760, -60 + j / n * 1150; p = V((x * .006, y * .006, 1.7)); d = math.hypot(x, y - 420); hm = 1 - exp(-(d / 210) ** 4); vs.append((x, y, (abs(noise.noise(p)) * 90 + abs(noise.noise(p * 2.7)) * 38 + noise.noise(p * 7) * 9) * hm * (.35 + .65 * smoothStep(200, 700, d)) - 6 * (1 - hm)))
    object_("earned2", mesh_grid(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=stone2); object_("lake", mesh_grid([(cos(tau * i / 60) * 190, 420 + sin(tau * i / 60) * 190, -3) for i in range(60)], [tuple(range(60))], False), m=eye2("water", "#15306a", .08, .5, say=.08, conoi=.1))
    m = eyebrow("m", "#9fb0ea", "#1c2756", .7, .6); cloud_carpet(m, 80, (-620, 620, 120, 1000), (40, 110), (30, 75), 6, (.25, .7), .4); g = Gop(); cs = Buddha("village_lamp", "#ffb45a", 8); [g.ball2((x, y, max(0, 0) + 10), 1.1, cs, 6) for x, y in [(rd.gauss(0, 24) + cx, rd.gauss(0, 14) + cy) for cx, cy in [(sin(tau * k / 12) * 265, 420 + cos(tau * k / 12) * 265) for k in range(12)] for _ in range(9)]]; object_("lang", g.rush()); lu = Buddha("fire2", "#ffc47a", 14); enough = Buddha("tail2", "#ff8a3c", 4); W = []
    for i in range(12): a = tau * i / 12; target_ = V((sin(a) * 270, 420 + cos(a) * 270, 8)); autoPlay = V((sin(a) * 60 + 30, 560, 660 + 40 * sin(i * 3))); g = Gop(); g.ball2((0, 0, 0), 4.6, lu, 14); h = object_("rooster2", g.rush()); D = [(0, 0, 0)] * 13; dd = object_("tail2", None); g = Gop(); g.pipe([(0, 0, k * .083) for k in range(13)], [3.8 * (1 - k / 13) for k in range(13)], enough, 10); dd = object_("tail2", g.rush()); W.append((autoPlay, target_, -.5 + .17 * ((i * 5) % 12), h, dd, lamp("POINT", "#ffa050", 0, r=4), cloud(m, target_ + V((0, 0, 8)), 1, 0, .8)))
    MB, md = dust_(Buddha("dustPuff", "#ffcf80", 14), 300, .5); H = flying_seed(300, 3); cam = camera_()
    def f(t):
        ch = 0
        for autoPlay, target_, g, h, dd, dl, k in W:
            u = (t - g) / 2.5; p = autoPlay.lerp(target_, pinch(u) ** 1.5); appear = 0 < u < 1; h.hide_render = dd.hide_render = not appear; h.location = p; w = (autoPlay - target_).normalized(); dd.location = p; dd.rotation_euler = w.to_track_quat("Z", "Y").to_euler(); dd.scale = (1, 1, 150 * pinch(u * 3)); q = t - g - 2.5; dl.location = (p.x, p.y, max(p.z, 26)); n_ = exp(-q * 2.6) if q >= 0 else 0; dl.data.energy = 2.4e6 * n_ + (3e5 if appear else 0) + (2e5 if q > 0 else 0); k.scale = [1 + 34 * (1 - exp(-max(0, q) * 3))] * 3; k.color = (1, 1, 1, .8 * exp(-max(0, q) * 1.0) if q > 0 else 0); ch += n_
        md([W[i % 12][0].lerp(W[i % 12][1], pinch((t - W[i % 12][2]) / 2.5 - w * .22) ** 1.5) + h * 9 for i, (h, w, _) in enumerate(H)], [2.0 * (1 - w) if 0 < (t - W[i % 12][2]) / 2.5 < 1.15 else .001 for i, (_, w, _) in enumerate(H)]); r = shake2(t, .5 * ch); gaze(cam, V((mix_(-50, 30, t / 5.5), mix_(-120, -40, t / 5.5), mix_(250, 205, t / 5.5))) + r, V((0, 430, mix_(150, 70, smoothStep(0, 4.5, t)))) + r, 25); spin_cloud(cam, t * .03, T0); return dict(cam=cam, sources_=(30, 600, 560), beamFx=.12 * (1 - smoothStep(2.5, 4.5, t)), flare2=.55, blank=1.3 + .12 * ch, ton="tally", appear=smoothStep(0, .5, t), darkness=smoothStep(5.0, 5.5, t))
    return f

# ---------------------------------------------------------------- 10. the Rat's night
def c_rat():
    night_wing(.9); dew("#22315f", 14, 170, .93, .9); G = Gop(); G.ball2((0, 0, 0), 1, Buddha("moonPin", "#fff3e2", 1.15), 48); T0 = V((26, 190, 66)); object_("tr", G.rush(), None, T0, s=27); lamp("SUN", "#b4c6ff", 2.6, (0, 0, 0), V((-.35, -1, -.75))); rd = random.Random(8); dt = eye2("earned2", "#2b2f3c", .95, firefly=.8, h2="#1c2a26", co=.7, say=.8, conoi=2.5); vs = []; n = 130
    for j in range(n + 1):
        for i in range(n + 1): x, y = (i / n * 2 - 1) * 60, -14 + j / n * 90; r = math.hypot(x, y); p = V((x * .12, y * .12, 0)); vs.append((x, y, noise.noise(p) * .8 * smoothStep(3, 12, r) + noise.noise(p * 6) * .10 + .22 * exp(-((r - 2.6) / .8) ** 2) - .30 * exp(-(r / 1.9) ** 4) + .02 * max(0, y - 12)))
    object_("earned2", mesh_grid(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=dt); go = eye2("tree_bark", "#3c3130", .9, firefly=.8, h2="#1d1a20", co=.5, say=1.0, conoi=1.6, outline="#8fb0ff", borderk=.2); leaf_ = eye2("la_da", "#1c3a34", .85, firefly=.7, h2="#0f2024", co=.5, say=.6, conoi=2, outline="#8fc0e0", borderk=.25); C = V((-6, 40, 0)); g = Gop()
    for i in range(26): a = tau * i / 26 + rd.uniform(-.1, .1); r = rd.uniform(3.5, 5.5); D = [C + V((cos(a + .25 * sin(k)) * (r * (1.0 if k < 3 else 1) * (2.9 * (1 - k / 7) ** 2.4 + .55)), sin(a + .25 * sin(k)) * (r * (2.9 * (1 - k / 7) ** 2.4 + .55)), -1 + k * 3.6)) for k in range(8)]; g.pipe(D, [.8, 1.0, 1.15, 1.2, 1.2, 1.2, 1.2, 1.1], go, 9)
    for i in range(15):
        a = tau * i / 15 + rd.uniform(-.15, .15); L = rd.uniform(12, 25); D = [C + V((cos(a) * L * u, sin(a) * L * u * .7, 21 + 13 * u ** .7 + rd.uniform(-1, 1))) for u in (0, .25, .5, .75, 1)]; g.pipe(D, [2.2, 1.5, 1.0, .6, .25], go, 8)
        for _ in range(5): u = rd.uniform(.25, .95); p = D[0].lerp(D[-1], u) + V((0, 0, 3)); z1 = rd.uniform(3, 16); g.pipe([p, p + V((rd.uniform(-.6, .6), 0, -(p.z - z1) * .5)), V((p.x, p.y, z1))], [.16, .10, .03], go, 5)
    object_("tree", g.rush()); g = Gop()
    for i in range(230): a = rd.uniform(0, tau); r = 27 * rd.random() ** .6; g.ball2(C + V((cos(a) * r, sin(a) * r * .75, 36 + 9 * (1 - (r / 27) ** 2) + rd.uniform(-4, 3))), (rd.uniform(2, 4.4), rd.uniform(2, 4.4), rd.uniform(1.2, 2.4)), leaf_, 9)
    object_("canopy", g.rush()); g = Gop(); cs = [Buddha("cua1", "#ffb45a", 9), Buddha("cua2", "#ff8a4a", 9)]
    for i in range(110): a = rd.uniform(pi * 1.02, pi * 1.98); z = rd.uniform(.4, 11) ; r = 4.0 * (2.9 * (1 - (z + 1) / 25) ** 2.4 + .55) + 1.3; p = C + V((cos(a) * r, sin(a) * r, z)); g.panelBox(p, (.34, .34, .46), rd.choice(cs), Matrix.Rotation(a, 3, "Z"))
    object_("crab", g.rush()); lamp("POINT", "#ff9a50", 3500, C + V((0, -17, 3)), r=3); m = eyebrow("m", "#8ea2de", "#1b2650", .7, .55); cloud_carpet(m, 34, (-40, 40, 12, 70), (5, 12), (-1, 2.5), 6, (.3, .75), .35); KH = [cloud(eyebrow("startFight", "#ffb07a", "#262a40", .6, .5), (0, 0, 0), 1, .5, .95) for _ in range(12)]; body_ = Buddha("torso", "#ff6a28", 5); g = Gop(); [g.ball2((cos(a) * r, sin(a) * r, .05 - .30 * exp(-(r / 1.9) ** 4) + .22 * exp(-((r - 2.6) / .8) ** 2)), rd.uniform(.012, .034), body_, 6) for a, r in [(rd.uniform(0, tau), rd.uniform(.9, 3.2)) for _ in range(90)]]; object_("torso", g.rush()); dt_ = lamp("POINT", "#ff7a3a", 60, (0, .4, .5), r=.5)
    rat3 = Role("rat", "#c6d8ff", .7); MN = star_shard(Buddha("shard", "#ffd070", 9), 1)[0]; dm = lamp("POINT", "#ffc266", 0, r=.2); bu, bd = dust_(Buddha("dustPuff", "#ff9a50", 6), 130, .009); H = flying_seed(130, 5); cam = camera_(); lamp("SPOT", "#a9c4ff", 420, (2.5, 5, 4.5), (0, 0, .6), .5)
    def f(t):
        thread = smoothStep(1.2, 2.7, t); g_ = mix_(1.25, 0, thread); rat3.perform("resting", 2 + t * 7, (0, .55 * (1 - thread), -.22 + .22 * (1 - thread)), pi - .35 + .5 * smoothStep(3.2, 4.2, t), 1.0, (g_ + .06 * sin(t * 18) * (1 - thread) * smoothStep(.8, 1.2, t), 0)); MN.location = (.85, .75, mix_(-.1, 1.75, smoothStep(2.6, 5.0, t)) + .06 * sin(t * 2)); MN.scale = [.30] * 3; MN.rotation_euler = (0, .2, t * 1.4); dm.location = MN.location; dm.data.energy = 60 * smoothStep(2.4, 3.6, t)
        for i, o in enumerate(KH): z = (t * .22 + i / 12) % 1; o.location = (sin(i * 4) * 1.6 + .6 * z, .8 + cos(i * 3) * 1.2, .1 + 3.6 * z); o.scale = [.5 + 1.5 * z] * 3; o.color = (1, 1, 1, .40 * sin(pi * z))
        bd([V((v.x * 3, v.y * 3 + .5, 3.6 * ((w + t * .18) % 1))) + V((.3 * sin(t + w * 20), 0, 0)) for v, w, _ in H], [1 - .7 * ((w + t * .18) % 1) for _, w, _ in H]); u = smoothStep(1.8, 7.0, t); gaze(cam, (mix_(1.9, .6, u), mix_(-3.2, -8.6, u), mix_(1.0, 1.5, u)), (mix_(0, -1.6, u), mix_(0, 20, u), mix_(.35, 6.6, u)), mix_(34, 21, u), 0, mix_(3.5, 8.8, u), mix_(.6, 4, u)); spin_cloud(cam, t * .03, T0); return dict(cam=cam, sources_=tuple(T0), beamFx=.10 * u, flare2=.5, blank=1.45, ton="tally", appear=smoothStep(0, .8, t), darkness=smoothStep(7.1, 7.5, t))
    return f

BUILT = dict(cloud=c_cloud, transition1=lambda: c_transition(True), transition2=lambda: c_transition(False), bubble=t_bubble, pants=c_pants, words=c_words, leg1=c_leg1, leg2=c_leg2, done=c_done, strike=c_strike, jump=c_jump, bell=c_bell, fall=c_fall, shell=c_shell, bottom=c_bottom, rat=c_rat)
if __name__ == "__main__":
    A = sys.argv[sys.argv.index("--") + 1:]; out_, name_ = os.path.abspath(A[0]), A[1]; t0, t1 = next((a, b) for n, a, b in SCENES if n == name_); N = round((t1 - t0) * FPS); a, b, step_ = (int(A[2]) if len(A) > 2 else 0), min(N, int(A[3]) if len(A) > 3 else N), int(A[4]) if len(A) > 4 else 1; W = int(A[5]) if len(A) > 5 else 1600
    os.makedirs(out_, exist_ok=True); random.seed(7); fresh(W, round(W * .42 / 2) * 2, 20 if W > 1000 else 12); epic2.S = bpy.context.scene; globals()["S"] = epic2.S; f = BUILT[name_](); D = {}; k0 = round(t0 * FPS)
    for i in range(a, b, step_):
        q = os.path.join(out_, f"{k0 + i:04d}.exr"); d = f(i / FPS); cam = d.pop("cam"); d["n"] = on_screen(cam, d.pop("sources_")) if "sources_" in d else None; d["t"] = i / FPS; json.dump(d, open(q[:-4] + ".json", "w"))
        if not os.path.exists(q): S.render.filepath = q; bpy.ops.render.render(write_still=True)
    print("DONE", name_)
