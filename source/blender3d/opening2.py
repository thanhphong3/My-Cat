"""Epic-style opening film, rendered in Blender (EEVEE). Story: the star seed, the twelve zodiac animals, a shadow as big as a mountain, the Thunder God and heaven's army, the tiger holding the stairs, the bell, the star seed breaking into eight, the exile, the Rat's night.
   Run:  D:/Blender/blender.exe -b --factory-startup --python blender3d/opening2.py -- <dir> <shot name> [from frame] [to frame] [step] [width]
   Outputs EXR frames plus <shot name>.json (light source positions, flash intensity...) for blender3d/opening2_post.py to grade. Timestamps match the subtitles in web/opening.js."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from epic import *
import epic as su_thi
from epic import _M, _suong

FPS = 24
#        name    from    to
CANH = [("may", 0.0, 6.5), ("chuyen1", 6.5, 9.6), ("chuyen2", 9.6, 14.0), ("bong", 14.0, 20.0), ("quan", 20.0, 24.0), ("loi", 24.0, 29.0), ("chan1", 29.0, 33.0), ("chan2", 33.0, 35.6),
        ("xong", 35.6, 37.8), ("danh", 37.8, 41.0), ("nhay", 41.0, 44.5), ("chuong", 44.5, 48.6), ("roi", 48.6, 51.0), ("vo", 51.0, 57.0), ("day", 57.0, 62.5), ("ty", 62.5, 70.0)]
DEM = "#0d1530"
HON = ["rat", "ox", "tiger", None, "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"]

# ---------------------------------------------------------------- shared helpers
def hat_sao(r=1.0, k=30, e=0, vien=True):
    g = vat("sao"); c = Gop(); c.cau((0, 0, 0), .52, phat("sao_long", "#fff1c4", k), 20); vat("l", c.xong(), g, s=r)
    vs = [(0, -.22, 0), (0, .22, 0)]; n = 8
    for i in range(n * 2): a = pi * i / n; q = (1.0 if i % 4 == 0 else .78) if i % 2 == 0 else .40; vs.append((sin(a) * q, 0, cos(a) * q))
    q = vat("c", luoi(vs, [f for i in range(n * 2) for f in ((0, 2 + i, 2 + (i + 1) % (n * 2)), (1, 2 + (i + 1) % (n * 2), 2 + i))], False), g, s=r, m=phat("sao_canh", "#ffbe4a", k * .45))
    d = den("POINT", "#ffc266", e, r=r * .5) if e else None
    if d: d.parent = g
    return g, q, d

def tham_may(m, n, vung, r, z, hat=3, a=(.5, .95), det=.62):
    rd = random.Random(hat); L = []
    for _ in range(n): L.append(may(m, (rd.uniform(vung[0], vung[1]), rd.uniform(vung[2], vung[3]), rd.uniform(*z)), rd.uniform(*r), rd.uniform(*a), det))
    return L

class ThienLoiLon:
    """giant Thunder God, sculpted from the waist up: blue skin, fiery beard and hair, a ring of eight drums, stone hammer"""
    def __init__(g, co=10.0):
        da = mat("tl_da", "#1b2c58", .55, dom=.7, h2="#0a1128", co=.9, noi=.35, conoi=3.5, vien="#9cc4ff", vienk=.8); vg = mat("tl_vang", "#d99a35", .28, .95, noi=.35, conoi=5, vien="#ffe0a0", vienk=.5); gt = mat("tl_giap", "#4a1216", .38, .5, dom=.75, h2="#15060a", co=2.2, noi=.7, conoi=7, vien="#ffb27a", vienk=.7); do = mat("tl_do", "#7e1519", .6, dom=.6, h2="#2e060c", co=1.2, noi=.3); toc = mat("tl_toc", "#e2581c", .6, sang=.16, dom=.8, h2="#5c1208", co=1.1, vien="#ffb060", vienk=.7); da2 = mat("tl_bua", "#59627c", .75, dom=.7, h2="#2a3046", co=1.4, noi=.9, conoi=2.4, vien="#a9cfff", vienk=.8)
        g.mat_ = phat("tl_mat", "#bfe6ff", 0.0); g.trong_ = mat("tl_trong", "#c8a878", .7, sang=0.0, dom=.5, h2="#7a4a30", co=2); g.goc = vat("tl", s=co)
        def nan(ten, L, cha, p=(0, 0, 0), vx=.085, m=da):
            q = Gop(); [q.cau(a, r, m, 18, Matrix.Rotation(k[0], 3, "Y") if k else None) for a, r, *k in L]
            if ten in ("bap", "cang"):
                for (a, r), (b, w) in list(zip(L, L[1:]))[:3]: [q.cau(V(a).lerp(V(b), u), tuple(tron(x, y, u) for x, y in zip(r, w)), m, 18) for u in (.25, .5, .75)]
            o = vat(ten, q.xong(ten), cha, p); r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = vx; r.use_smooth_shade = True; s = o.modifiers.new("s", "SMOOTH"); s.factor = .6; s.iterations = 5; return o
        T = g.than = vat("than", None, g.goc)
        nan("nguc", [((0, 0, .2), (1.35, .95, 1.2)), ((0, -.1, 1.2), (1.25, .85, .9))] + [((s * .72, -.55, 2.35), (.95, .55, .66)) for s in (-1, 1)] + [((s * .85, .2, 2.3), (1.0, .8, 1.0)) for s in (-1, 1)] + [((s * .32, -.82, z), (.33, .22, .27)) for s in (-1, 1) for z in (1.55, 1.05, .55)] + [((s * .9, .1, 3.05), (.95, .55, .45)) for s in (-1, 1)] + [((0, .05, 3.3), (.62, .58, .7))], T, m=gt)
        q = Gop()
        for s in (-1, 1): q.cau((s * 1.95, 0, 3.1), (.80, .82, .62), vg, 20); q.cau((s * 2.2, -.05, 2.72), (.72, .76, .42), vg, 20); q.cau((s * 1.95, -.72, 3.0), (.24, .2, .24), do, 12); q.ong([(s * 1.1, -.92, 2.95), (s * .45, -1.15, 1.9), (0, -1.12, 1.3)], .13, vg, 10)
        q.cau((0, -1.12, 1.35), (.42, .22, .42), vg, 18); q.cau((0, -1.30, 1.35), (.22, .12, .22), do, 14); q.xoay([(1.45, .0), (1.5, .15), (1.5, .42), (1.42, .55)], vg, 30); q.xoay([(1.9, -2.6), (1.65, -1), (1.42, .05)], do, 30); vat("giap", q.xong(), T)
        D = g.dau = vat("dau", None, T, (0, -.18, 4.05))
        nan("so", [((0, .05, .35), (.72, .76, .82)), ((0, -.30, .02), (.60, .52, .50)), ((0, -.62, .56), (.62, .20, .15)), ((0, -.80, .22), (.17, .26, .20)), ((0, -.70, .40), (.10, .18, .22))] + [((s * .42, -.52, .14), (.24, .24, .20)) for s in (-1, 1)] + [((s * .75, .05, .25), (.10, .20, .28)) for s in (-1, 1)] + [((s * .34, -.70, .62), (.30, .15, .11), s * .38) for s in (-1, 1)], D, vx=.045)
        q = Gop(); rd = random.Random(4)
        for s in (-1, 1): q.cau((s * .27, -.715, .39), (.135, .07, .062), g.mat_, 14, Matrix.Rotation(s * .28, 3, "Y")); q.ong([(s * .12, -.86, .70), (s * .42, -.84, .80), (s * .72, -.66, 1.06), (s * .80, -.6, 1.3)], [.10, .13, .08, .01], toc, 8); q.ong([(s * .06, -1.0, .03), (s * .36, -.98, -.08), (s * .72, -.80, -.02), (s * 1.0, -.72, .28)], [.10, .13, .09, .01], toc, 8); q.ong([(s * .2, -.86, -.16), (s * .24, -.98, -.04), (s * .26, -1.0, .14)], [.065, .05, .01], mat("nga", "#f3e6c8", .3), 7)
        for i in range(70):
            a = rd.uniform(-1.5, 1.5); x, y = sin(a) * .62, -cos(a) * .62 - .02; L = rd.uniform(.9, 2.3) * (1 - .30 * abs(a)); z = -.12 - .10 * rd.random() + .22 * abs(a); q.ong([(x, y, z), (x * 1.22 + rd.uniform(-.1, .1), y * 1.28, z - L * .35), (x * 1.1 + rd.uniform(-.2, .2), y * 1.22, z - L * .72), (x * .8 + rd.uniform(-.35, .35), y * 1.1 - .12, z - L)], [.13, .15, .09, .01], toc, 7)
        for i in range(95):
            a = rd.uniform(-pi, pi); c = rd.uniform(.35, 1); x, y = sin(a) * .66 * c, .1 + cos(a) * .66 * c; L = rd.uniform(.8, 2.0) * (1.25 - .45 * c); z = .85 + .35 * (1 - c)
            if y < -.42: L *= .55
            q.ong([(x, y, z), (x * 1.5, y * 1.35 + .1, z + L * .4), (x * 1.6 + rd.uniform(-.2, .2), y * 1.4 + .3, z + L * .75), (x * 1.3 + rd.uniform(-.4, .4), y * 1.3 + .55, z + L)], [.16, .17, .10, .01], toc, 7)
        q.ong([(sin(a) * .80, -cos(a) * .82 + .04, .92 + .06 * cos(a * 6)) for a in [tau * i / 40 for i in range(41)]], .085, vg, 8); q.cau((0, -.84, 1.05), (.20, .12, .28), vg, 14); q.cau((0, -.95, 1.05), (.09, .06, .13), g.mat_, 12); vat("rau", q.xong(), D)
        R = g.vanh = vat("vanh", None, T, (0, 1.5, 3.0)); q = Gop(); n = 8
        q.ong([(sin(tau * i / 80) * 3.9, 0, cos(tau * i / 80) * 3.9) for i in range(81)], .16, vg, 10); q.ong([(sin(tau * i / 80) * 3.25, .05, cos(tau * i / 80) * 3.25) for i in range(81)], .07, vg, 8)
        for i in range(n):
            a = tau * (i + .5) / n; c = V((sin(a) * 3.9, -.1, cos(a) * 3.9)); M = Matrix.Rotation(pi / 2, 3, "X"); q.xoay([(.74, -.5), (.92, -.25), (.95, 0), (.92, .25), (.74, .5)], do, 26, c, M); q.xoay([(.70, .50), (.70, .54)], g.trong_, 26, c, M); q.ong([c + V((sin(b) * .77, -.5, cos(b) * .77)) for b in [tau * j / 26 for j in range(27)]], .06, vg, 7)
            for j in range(12): b = tau * j / 12; q.cau(c + V((sin(b) * .90, -.33, cos(b) * .90)), .06, vg, 6)
            q.ong([(sin(a + .39) * 3.9, 0, cos(a + .39) * 3.9), (sin(a + .39) * 4.5, .1, cos(a + .39) * 4.5), (sin(a + .47) * 4.95, .1, cos(a + .47) * 4.95)], [.14, .10, .01], vg, 7)
        vat("vt", q.xong(), R)
        g.tay = {}
        for s in (-1, 1):
            A = vat("vai", None, T, (s * 2.05, 0, 2.75)); nan("bap", [((0, 0, -.35), (.58, .60, .75)), ((0, -.12, -.85), (.52, .56, .68)), ((0, .05, -1.45), (.40, .42, .5))], A, vx=.07); K = vat("khuyu", None, A, (0, 0, -1.7)); nan("cang", [((0, 0, -.2), (.42, .44, .5)), ((0, 0, -.7), (.44, .46, .62)), ((0, 0, -1.35), (.30, .30, .5)), ((0, -.02, -1.9), (.42, .40, .38))] + [((-.24 + .16 * i, -.34, -1.98), (.10, .16, .19)) for i in range(4)], K, vx=.06)
            q = Gop(); q.xoay([(.50, -1.55), (.56, -1.2), (.52, -.75), (.47, -.6)], vg, 22); q.xoay([(.62, -.66), (.64, -.6), (.60, -.54)], vg, 22, (0, 0, -.55)); vat("vong", q.xong(), K); g.tay[s] = (A, K)
        B = g.bua = vat("bua", None, g.tay[1][1], (0, -.12, -1.95)); q = Gop(); q.ong([(0, 2.4, 0), (0, -3.6, 0)], .15, mat("tl_can", "#4a2c1c", .7, dom=.6, h2="#1c0f0b", co=2), 12); [q.ong([(0, y, 0), (0, y - .18, 0)], .20, vg, 12) for y in (2.4, 1.4, -1.2, -2.5)]
        rd = random.Random(9); vs = []; H = [(-1.6, .10, .05), (-1.35, .95, .12), (-.8, .85, .32), (-.2, .58, .46), (.35, .55, .48), (.95, .62, .42), (1.3, .5, .30)]
        for z, w, d in H:
            for k in range(14): a = tau * k / 14; c = 1 + rd.uniform(-.07, .07); vs.append((d * sin(a) * c, -3.3 + w * cos(a) * c * 1.05, z * 1.1))
        q.them(vs, [(j * 14 + i, j * 14 + (i + 1) % 14, (j + 1) * 14 + (i + 1) % 14, (j + 1) * 14 + i) for j in range(6) for i in range(14)] + [tuple(range(14))[::-1], tuple(range(84, 98))], da2); q.cau((0, -3.3, 0), (.52, .72, .34), vg, 18); vat("luoi", q.xong(), B, r=(0, -pi / 2, 0))
        g.den = den("POINT", "#9fd0ff", 0, r=3); g.den.parent = T; g.den.location = (0, -2.6, 4.0)
    def dien(g, p, t, gio=0.0, sang=1.0, dau=(0, 0), huong=0.0, trong=0.0):
        """gio: 0 hammer at the side, 1 raised straight overhead, 2 struck down"""
        g.goc.location = p; g.goc.rotation_euler = (0, 0, huong); th = .02 * sin(t * 1.2); g.vanh.rotation_euler = (0, t * .22, 0); g.dau.rotation_euler = (dau[0] + th, 0, dau[1]); chinh_phat(g.mat_, 11 * sang); g.den.data.energy = 1.6e4 * sang
        a = tron(-.5, -2.75, kep(gio)) if gio <= 1 else tron(-2.75, -.95, gio - 1); k = tron(-1.25, -.75, kep(gio)) if gio <= 1 else tron(-.75, -.15, gio - 1); g.tay[1][0].rotation_euler = (a, tron(.46, .30, kep(gio)), 0); g.tay[1][1].rotation_euler = (k, 0, 0); g.bua.rotation_euler = (tron(.35, -.2, kep(gio)), 0, 0); g.tay[-1][0].rotation_euler = (-.35 - .3 * kep(gio), .42, 0); g.tay[-1][1].rotation_euler = (-1.15, 0, -.4); g.than.rotation_euler = ((-.10 * gio if gio <= 1 else tron(-.10, .42, gio - 1)) + th * .5, 0, 0)
        b = next(n for n in g.trong_.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value = (*lin("#8fc8ff"), 1); b.inputs["Emission Strength"].default_value = 1.5 * trong

def doi_quan(hang, cot, cach=1.7, sau=2.1, goc_=(0, 0, 0), bo=lambda x, y: False, co=1.0, hat=1):
    me = bpy.data.meshes.get("linh") or linh_troi(); rd = random.Random(hat); L = []
    for j in range(hang):
        for i in range(cot):
            x, y = (i - (cot - 1) / 2) * cach + rd.uniform(-.12, .12), j * sau + rd.uniform(-.15, .15)
            if bo(x, y): continue
            L.append(vat("linh", me, None, (goc_[0] + x, goc_[1] + y, goc_[2]), (0, 0, rd.uniform(-.08, .08)), co * rd.uniform(.94, 1.06)))
    return L
def rung_co(c, L, co=1.0):
    return [vat("co", c.me[i % c.n], None, p, (0, 0, h), co) for i, (p, h) in enumerate(L)]
def bac_thang(rong=9, n=40, m=None, cao=.32, sau=.62):
    """stone stairs descending toward +y, top step at z = 0"""
    g = Gop(); vi = mat("lan_can", "#8b90a6", .8, dom=.7, h2="#4c5068", co=.8, noi=.5, conoi=3)
    for i in range(n): g.hop((0, i * sau, -i * cao - .5), (rong, sau, 1.0), m)
    for s in (-1, 1):
        g.them([(s * (rong / 2 + a), y, z) for a in (0, .7) for y, z in ((-1, .9), (n * sau, .9 - n * cao), (n * sau, -4 - n * cao), (-1, -4))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4)], vi)
        for i in range(0, n, 5): g.hop((s * (rong / 2 + .35), i * sau, 1.0 - i * cao), (.62, .62, 1.5), vi); g.cau((s * (rong / 2 + .35), i * sau, 1.95 - i * cao), .33, vi, 12)
    return goc_net(vat("thang", g.xong()))

class LuoiChem:
    """curved claw streak, bright, fades fast"""
    def __init__(g, m, ban=1.7, rong=.34, tu=-1.3, toi=1.5):
        n = 26; vs = []
        for i in range(n + 1): u = i / n; a = tron(tu, toi, u); w = rong * sin(pi * u) ** .7 * (.35 + .65 * u); vs += [(sin(a) * (ban + w), cos(a) * (ban + w), 0), (sin(a) * (ban - w * .3), cos(a) * (ban - w * .3), .0)]
        g.n = n; g.goc = vat("chem"); g.o = [vat("v", luoi(vs, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n)], False), g.goc, (0, 0, (k - 1) * .24), s=1 - .07 * abs(k - 1), m=m) for k in range(3)]
    def dat(g, p, r, u, co=1.0):
        an = not 0 <= u <= 1
        for o in g.o: o.hide_render = an
        if not an: g.goc.location = p; g.goc.rotation_euler = (r[0], r[1], r[2] + 1.1 * (1 - (1 - u) ** 3)); k = co * (.85 + .3 * u); g.goc.scale = (k, k, k * (1 - u) + .001)

def vong_song(m, r=.03, n=96):
    g = Gop(); g.ong([(cos(tau * i / n), sin(tau * i / n), 0) for i in range(n + 1)], r, m, 6); return vat("song", g.xong())

# ---------------------------------------------------------------- 1. sea of clouds, the star seed rises
def c_may():
    troi("#ff9a4e", "#14306e", 1.0, .42); suong("#ff9d5c", 60, 620, .93, .95); P0 = V((14, 760, 34)); d = den("SUN", "#ffb468", 5.0, (0, 0, 0), -(P0 - V((0, 0, -60)))); d.data.angle = .03; den("SUN", "#5f86d8", .8, (0, 0, 0), (.4, 1, -1.5))
    da = mat("da", "#4a4656", .9, dom=.85, h2="#2c4038", co=.10, noi=.8, conoi=.9); mn = mat("bien", "#f2ddd6", 1.0, sang=.05); bien_may(mn, 330, 210, 9, .030, -9, (0, 250)); m = mat_may("m", "#ffd2a0", "#5a5f96", 1.05, .8)
    rd = random.Random(5); g = Gop(); la, th = mat("la", "#1f3a33", .9), mat("than", "#2c2024", .9)
    for i, (x, y, R, H) in enumerate([(-22, 46, 7, 52), (25, 64, 8, 44), (-46, 105, 13, 74), (52, 120, 14, 88), (-20, 165, 10, 50), (34, 190, 11, 62), (-80, 210, 20, 110), (92, 240, 22, 104), (-44, 290, 17, 84), (66, 330, 18, 92), (-118, 340, 28, 130), (128, 400, 30, 140), (-70, 430, 22, 96)]):
        cot_da(R, H, i + 1, da).location = (x, y, -16)
        for _ in range(7): a = rd.uniform(0, tau); z = rd.uniform(.5, .92) * H - 16; thong(g, (x + cos(a) * R * .55, y + sin(a) * R * .55, z), R * .55, la, th, rd.random())
    vat("thong", g.xong()); L = tham_may(m, 210, (-190, 190), 0, (9, 30), (-8, 0)) if False else tham_may(m, 230, (-190, 190, 20, 480), (9, 30), (-8, 1))
    s, sm, _ = hat_sao(46, 9); s.location = P0
    chim = Gop(); mc = mat("chim", "#241c2c", .9); C = [vat("chim", luoi([(0, -.6, 0), (0, .8, 0), (-1.9, .2, .3), (1.9, .2, .3), (-.8, .1, .1), (.8, .1, .1)], [(0, 4, 1), (4, 0, 2), (4, 2, 1), (0, 1, 5), (5, 3, 0), (5, 1, 3)], False), m=mc) for _ in range(9)]; cam = may_quay()
    def f(t):
        u = t / 6.5; s.location.z = 6 + 46 * muot(0, 6.5, t); sm.rotation_euler = (0, t * .10, 0); e = u * u * .35 + u * .65; p = (tron(-5, 3, u) + 1.2 * sin(t * .7), -6 + 74 * e, 8.5 - 3.2 * muot(0, 3, t) + 9 * muot(3.2, 6.5, t)); nhin(cam, p, (tron(0, 10, u), p[1] + 100, tron(5, 21, muot(1, 6, t))), 26, .10 * sin(t * .9 + .5))
        for i, o in enumerate(C): k = i - 4; o.location = (tron(-30, 16, u) + k * 2.6, 70 + 40 * u + abs(k) * 2.4, 15 + 6 * u + .5 * sin(t * 2 + i)); o.rotation_euler = (0, 0, -.9); w = sin(t * 7 + i * .8); me = o.data; me.vertices[2].co.z = me.vertices[3].co.z = .2 + .9 * w; me.update()
        xoay_may(cam, t * .03, s.location); return dict(cam=cam, nguon=tuple(s.location), tia=.85, loe=.75, phoi=.92, hien=muot(0, 1.4, t), ton="am")
    return f

# ---------------------------------------------------------------- 2. the twelve zodiac animals pass it along
def bo_cot(da, R, r, cao, co):
    la, th, co_ = mat("la", "#1f3a33", .9), mat("than", "#2c2024", .9), mat("co_dat", "#33533f", 1, dom=.7, h2="#22332f", co=.6); g = Gop(); D = []
    for i in range(12):
        a = tau * i / 12; z = 2.6 * sin(i * 2.4); c = V((sin(a) * R, cos(a) * R, z)); o = cot_da(r, cao, i + 20, da, 44, 50, phang=True); o.location = (c.x, c.y, z - cao); D.append(c); g.cau((c.x, c.y, z - .28), (r * .93, r * .93, .42), co_, 22)
        if i % 3 != 1: thong(g, (c.x + sin(a) * r * .7, c.y + cos(a) * r * .7, z), r * .9, la, th, i)
    vat("cay", g.xong()); return D
def canh_dem(k=1.0):
    troi("#33456e", "#050813", .8 * k, .5); sao_troi(700, 1500, .02, 2.2); suong("#24345c", 40, 420, .9, 1.0)
def c_chuyen(gan):
    canh_dem(); da = mat("da", "#4b5068", .9, dom=.8, h2="#2b3a40", co=.25, noi=.8, conoi=1.4, vien="#7fa4ff", vienk=.25); R = 21; D = bo_cot(da, R, 3.5, 46, 1); tr = vat("trang", None); G = Gop(); G.cau((0, 0, 0), 1, phat("trang", "#e9eeff", 1.7), 40); T0 = V((90, 760, 170)); vat("tr", G.xong(), None, T0, s=62); (setattr(den("AREA", "#ffcf9a", 260, (3, -9, 5), (0, 0, 0)), "location", D[0] + V((4, -7, 4))) if gan else None); den("SUN", "#b9cbff", 5.0, (0, 0, 0), -T0); den("SUN", "#7088d8", 1.0, (0, 0, 0), (-.3, 1, -.8))
    m = mat_may("m", "#aebcf0", "#1a2452", .85, .75); bien_may(mat("bien", "#8896c8", 1.0), 300, 150, 9, .03, -26, (0, 120)); tham_may(m, 170, (-150, 150, -20, 330), (9, 28), (-26, -14)); che = [may(m, D[3] + V((rd_ * 2.0, -2, 1.2 + k)), 4.4, 1, .8) for k, rd_ in enumerate((-1, 0, 1))]
    s, sm, dl = hat_sao(.95 if not gan else .52, 14 if not gan else 3.2, 26000 if not gan else 330); V_ = {i: Vai(q, "#9fb8ff", .5) for i, q in enumerate(HON) if q}; co = 1.75; bu, bd = bui(phat("bui", "#ffd98a", 7), 160, .022 if gan else .05); H = hat_bay(160); cam = may_quay(); khan = Khan(mat("khan", "#a81f24", .8, vien="#ffb090", vienk=.3), 1.7, .26)
    def cho(i): c = D[i % 12]; v = -V((c.x, c.y, 0)).normalized(); return c + v * 1.55 * (co / 1.75) + V((0, 0, 1.75))
    def f(t):
        if gan:                                        # close-up of the Rat holding the star seed, then pushing it on
            c = D[0]; day = muot(1.9, 2.5, t); a = cho(0); V_[0].dien("nghi", t * 8, c, 0, co); s.location = a + V((0, -.15 - .0 * t, .06 * sin(t * 2.5) - .35)) if t < 1.9 else a.lerp(cho(1), day) + V((0, 0, 3.2 * sin(pi * day) - .35 * (1 - day)))
            for i, v in V_.items():
                if i: v.dien("nghi", t * 8 + i * 3, D[i], -tau * i / 12, co)
            p = c + V((tron(2.9, 1.7, t / 3.1), -6.2 + .35 * t, 1.5)); nhin(cam, p, c + V((.15 + .9 * muot(2.0, 3.0, t), 0, 1.55 + .6 * muot(2.0, 2.9, t))), 38, 0, (c - p).length - .8, .22)
        else:
            nh = .52; k = t / nh + .35; i0 = int(k); u = kep((k - i0 - .25) / .75); u = u * u * (3 - 2 * u); a, b = cho(i0 + 1), cho(i0 + 2); s.location = a.lerp(b, u) + V((0, 0, 4.2 * sin(pi * u)))
            for i, v in V_.items(): n = i0 + 1; bat = 1 if i == (n % 12) and k - i0 < .25 else 0; v.dien("nghi", t * 8 + i * 3, D[i] + V((0, 0, .5 * sin(pi * min(1, (k - i0) / .25)) * bat)), -tau * i / 12, co)
            g_ = tron(-.62, -.05, t / 4.4); r = tron(39, 33, t / 4.4); nhin(cam, (sin(g_) * r, -cos(g_) * r, tron(9, 14, t / 4.4)), (0, 0, tron(1.2, -.6, t / 4.4)), 27)
        bd([s.location + q * (.4 + 3.2 * ((h + t * .5) % 1)) * (.4 if gan else 1.2) + V((0, 0, -.7 * ((h + t * .5) % 1))) for q, h, _ in H], [max(.02, 1 - (h + t * .5) % 1) for _, h, _ in H]); sm.rotation_euler = (0, t * 1.2, 0); xoay_may(cam, t * .04, T0); return dict(cam=cam, nguon=tuple(s.location), tia=.30 if not gan else .16, loe=.6 if not gan else .45, phoi=1.9 if not gan else 1.35, ton="dem")
    return f

# ---------------------------------------------------------------- 3. a shadow as big as a mountain holds the sky back
def c_bong():
    canh_dem(.8); suong("#2a3a78", 120, 1400, .85, .9); T0 = V((0, 1250, 330)); G = Gop(); G.cau((0, 0, 0), 1, phat("trang", "#fff3e2", 1.15), 48); vat("tr", G.xong(), None, T0, s=265); den("SUN", "#cfd6ff", 2.2, (0, 0, 0), -T0 + V((300, 0, 0)))
    da = mat("nui", "#262c48", .95, dom=.8, h2="#141a30", co=.02, noi=.6, conoi=.2); rd = random.Random(3)
    for i in range(26): x = (i - 12.5) * 62 + rd.uniform(-20, 20); y = rd.uniform(330, 520) if i % 2 else rd.uniform(560, 700); o = cot_da(rd.uniform(38, 62), rd.uniform(70, 150) * (1.35 if abs(x) > 260 else .8), i + 40, da, 40, 40, .8, ro=.8); o.location = (x, y, -14)
    nuoc = mat("nuoc", "#0a1430", .06, .4, noi=.10, conoi=.35); vat("ho", luoi([(-1500, -200, 0), (1500, -200, 0), (1500, 1500, 0), (-1500, 1500, 0)], [(0, 1, 2, 3)], False), m=nuoc)
    g = Gop(); go, ng, cs = mat("nha", "#2b1c1c", .9), mat("ngoi", "#33262c", .8), phat("cua", "#ffb45a", 9); g.hop((-13, 46, .7), (13, 10, 1.6), mat("bo", "#1f2a2a", 1)); g.hop((-13, 46, 3.2), (6, 4.6, 3.6), go); mai(g, (-13, 46, 5), 9.5, 7.6, 2.8, ng, ng); [g.hop((x, 43.6, 3.1), (1.0, .1, 1.7), cs) for x in (-14.4, -11.6)]; la, th = mat("la", "#16261f", .9), mat("than", "#1c1418", .9); [thong(g, (x, y, 1), h, la, th, x) for x, y, h in ((-19, 48, 13), (-6, 51, 8), (-24, 52, 9))]; vat("nha", g.xong()); den("POINT", "#ffb45a", 900, (-13, 42, 3), r=.5)
    bo = mat_may("bong", "#262148", "#020207", .55, 1.0, .55, 1.5); L = []; [L.append((V((rd.uniform(-34, 34), rd.uniform(-14, 14), 226 + rd.uniform(-26, 30))), rd.uniform(24, 36), 0, rd.random())) for _ in range(26)]; TR = V((0, 0, 118))
    for i in range(230):                               # body
        u = rd.random(); a = rd.uniform(0, tau); w = 190 * (1 - u) ** .55 + 36; L.append((V((cos(a) * w * rd.random() ** .5, rd.uniform(-20, 20), -40 + 262 * u)), rd.uniform(34, 62) * (1.15 - .4 * u), 0, rd.random()))
    for sg in (-1, 1):                                 # two arms curl around to embrace the star seed
        for i in range(40): u = i / 39; a = -.4 + 2.5 * u; L.append((V((sg * (122 * cos(a - .35) * (1 - .10 * u) + 6), -46 - 40 * u, 118 + 66 * sin(a + 2.6) + 10 * rd.uniform(-1, 1))), 34 - 12 * u, 1, rd.random()))
    O = [(may(bo, (0, 0, 0), r, 1, .95), p, tay, q) for p, r, tay, q in L]; m = mat_may("m", "#8fa0dc", "#1b2450", .7, .55); SM = tham_may(m, 60, (-600, 600, 260, 600), (50, 110), (-10, 30), 6, (.35, .8), .42); s, sm, d = hat_sao(26, 5); mt = phat("mat_bong", "#ffd9a0", 0); GM = Gop(); [GM.cau((x, 0, 0), (13, 3, 2.6), mt, 14, Matrix.Rotation(-.16 * (1 if x > 0 else -1), 3, "Y")) for x in (-22, 22)]; ME = vat("mb", GM.xong()); cam = may_quay(); dl = den("POINT", "#ffb45a", 4e6, r=20)
    def f(t):
        len_ = muot(.3, 4.6, t); om = muot(2.6, 5.2, t); goc_ = V((0, 640, -250 + 292 * len_)); s.location = (0, 560, tron(60, 150, muot(0, 4.5, t))); dl.location = s.location + V((0, -60, 0)); dl.data.energy = 4e6 * (1 - .8 * om); sm.rotation_euler = (0, t * .2, 0); k = 1 - .28 * om; s.scale = (k, k, k)
        for o, p, tay, q in O:
            v = V(p)
            if tay: v.x *= tron(2.1, 1.0, om); v.z += 60 * (1 - om) * -1
            o.location = goc_ + v + V((9 * sin(t * .8 + q * 20), 0, 7 * sin(t * 1.1 + q * 33)))
        ME.location = goc_ + V((3 * sin(t * .8), -90, 176)); ME.scale = (1, 1, .05 + .95 * muot(4.5, 5.1, t)); chinh_phat(mt, 7 * muot(4.45, 4.9, t))
        nhin(cam, (tron(8, 0, t / 6), -6 + 3 * t, 5.2), (0, 300, tron(38, 74, muot(0, 5.5, t))), tron(27, 31, t / 6)); xoay_may(cam, t * .05, s.location); return dict(cam=cam, nguon=tuple(s.location), tia=.35 * (1 - .75 * om), loe=.6, phoi=1.15 * (1 - .28 * om), ton="dem")
    return f

# ---------------------------------------------------------------- 4. heaven's army, the Thunder God
def nen_chien(xa=700, k=1.0, thap=(-3.2, 1.0, .85)):
    troi("#51658f", "#0c1226", .75 * k, .6); suong("#43547c", 30, xa, .9, .7, thap); a = den("SUN", "#bcd2ff", 3.2, (0, 0, 0), (.55, -1, -.75)); b = den("SUN", "#ffb070", .9, (0, 0, 0), (-1, .45, -.35)); return a, b
def chop_theo(t, L): return sum(exp(-(t - x) * 7) * k * (1 if int((t - x) * 24) % 3 != 1 else .4) for x, k in L if 0 <= t - x < 1)
def c_quan():
    a, b = nen_chien(190); m = mat_may("m", "#c3d0f2", "#3a466e", .8, .8); bien_may(mat("bien", "#aab6d6", 1), 160, 150, 3.2, .09, -2.7, (0, 60)); L = doi_quan(24, 34, 1.75, 2.3, (0, 4, 0), hat=2); c = Co(5); rd = random.Random(8); CO_ = rung_co(c, [((rd.uniform(-32, 32), 5 + j * 4.5 + rd.uniform(-1, 1), 0), rd.uniform(-.3, .3)) for j in range(11) for _ in range(5)]); g = cong_troi(70); g.location = (0, 150, 6)
    tham_may(m, 60, (-45, 45, -4, 66), (2.4, 6), (-1.6, .1), 4, (.4, .9), .45); tham_may(m, 70, (-190, 190, 90, 220), (18, 46), (-8, 24), 5, (.5, 1), .6); st = Set_(phat("set", "#cfe6ff", 40)); cam = may_quay(); LO = [(.55, 1.2), (2.3, 1.6), (3.35, 1.0)]
    def f(t):
        c.phat(t); u = t / 4; x = tron(-17, 9, u); nhin(cam, (x, -1.6 - 1.2 * u, tron(1.15, 3.6, muot(1.0, 4, t))), (x + tron(9, 2, u), 14, tron(1.9, 6.5, muot(1.2, 4, t))), 27, -.03); k = chop_theo(t, LO); a.data.energy = 3.2 + 14 * k
        for i, o in enumerate(L): o.location.z = .045 * abs(sin(t * 5.2 + (i % 34) * .05)) ; 
        h = next((i for i, (q, _) in enumerate(LO) if 0 <= t - q < .22), None); st.tat() if h is None else st.danh(((-46, 60, 20)[h], 175, 140), ((-30, 44, 34)[h], 170, 4), h * 9 + int((t - LO[h][0]) * 12), .7)
        xoay_may(cam, t * .06, (60, 160, 90)); return dict(cam=cam, nguon=(10, 400, 130), tia=.16, loe=.35, phoi=1.10 + .45 * k, ton="chien", rung=.10)
    return f
def c_loi():
    a, b = nen_chien(620); m = mat_may("m", "#b9caf6", "#2e3a64", .85, .85); m2 = mat_may("m_gan", "#8fa2d2", "#222c50", .8, .8); bien_may(mat("bien", "#aab6d6", 1), 300, 150, 6, .05, -5, (0, 170)); L = doi_quan(16, 40, 1.9, 2.6, (0, 6, 0), hat=5); c = Co(5); rd = random.Random(2); rung_co(c, [((rd.uniform(-36, 36), 8 + j * 5 + rd.uniform(-1, 1), 0), rd.uniform(-.3, .3)) for j in range(8) for _ in range(6)])
    TL = ThienLoiLon(15); tham_may(m, 90, (-210, 210, 90, 260), (22, 52), (-14, 26), 5, (.6, 1), .6); CH = [(may(m2, (0, 0, 0), rd.uniform(28, 46), 1, .7), rd.uniform(-1, 1), rd.uniform(22, 118)) for _ in range(42)]; st = [Set_(phat("set", "#cfe6ff", 40)) for _ in range(2)]; cam = may_quay(); LO = [(1.35, 2.2), (2.1, 1.2), (3.6, 1.8)]; den("SUN", "#7fb0ff", 1.6, (0, 0, 0), (0, -1, -.15)); vd = den("AREA", "#9cc6ff", 0, (0, 60, 150), (0, 170, 60)); vd.data.size = 90
    def f(t):
        c.phat(t); k = chop_theo(t, LO); a.data.energy = 3.0 + 9 * k; vd.data.energy = 3.4e5 * (.5 + 2 * k) * muot(1.2, 1.8, t); mo = muot(.5, 2.4, t); TL.dien((0, 175, tron(-12, 4, muot(0, 3.4, t))), t, tron(0, .55, muot(2.6, 4.8, t)), muot(1.3, 1.5, t) * (.8 + .4 * k), (.16 - .05 * t, .10 * sin(t * .6)), 0, muot(1.3, 1.6, t) * (.35 + k))
        for o, x, z in CH: s = 1 if x > 0 else -1; o.location = (x * 60 + s * 120 * mo, 128 + 14 * x, z); o.color = (1, 1, 1, 1 - .75 * mo)
        nhin(cam, (tron(-5, 2, t / 5), -13 - 1.2 * t, tron(3.2, 2.2, t / 5)), (0, 100, tron(7, 47, muot(.3, 3.0, t))), tron(25, 29, muot(.8, 5, t)))
        for q in range(2):
            h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st[q].tat() if h is None else st[q].danh(((-1) ** q * 40, 190, 175), ((-1) ** (q + h) * (75 + 20 * h), 180, 18), h * 7 + q * 3 + int((t - LO[h][0]) * 12), .9)
        xoay_may(cam, t * .06, (0, 260, 150)); return dict(cam=cam, nguon=(0, 260, 86), tia=.22, loe=.4, phoi=1.12 + .45 * k, ton="chien", rung=.10 + .5 * k)
    return f

# ---------------------------------------------------------------- 5. the tiger holds the stairs
def san_da():
    m = mat("bac", "#6f748c", .85, dom=.8, h2="#3a3f55", co=.6, noi=.7, conoi=2.2, vien="#9fc0ff", vienk=.15); o = bac_thang(10, 44, m); g = Gop(); [g.hop((x * 2.2 + (y % 2) * 1.1, -1.4 - y * 1.6, -.5 + .03 * ((x * 7 + y * 3) % 3)), (2.12, 1.54, 1), m) for x in range(-6, 7) for y in range(12)]; goc_net(vat("san", g.xong())); return m
def c_chan1():
    a, b = nen_chien(800, thap=(-20, -10, .8)); san_da(); m = mat_may("m", "#b9caf6", "#2e3a64", .85, .85); bien_may(mat("bien", "#aab6d6", 1), 300, 150, 6, .05, -19, (0, 190)); c = Co(5); rd = random.Random(2)
    me = linh_troi(); [vat("linh", me, None, (x + rd.uniform(-.2, .2), 34 + j * 3.0 + rd.uniform(-.3, .3), -13.2), (0, 0, 0), 1.25) for j in range(24) for x in [(i - 27.5) * 2.4 for i in range(56)]]; rung_co(c, [((rd.uniform(-62, 62), 36 + j * 6, -13.2), rd.uniform(-.3, .3)) for j in range(11) for _ in range(7)], 1.35); TL = ThienLoiLon(17); tham_may(m, 110, (-260, 260, 120, 300), (22, 56), (-24, 30), 5, (.6, 1), .6); tham_may(m, 26, (-70, 70, 28, 100), (4, 9), (-15, -12), 6, (.4, .8), .42)
    cop = Vai("tiger", "#cfe0ff", .9); kh = Khan(mat("khan", "#b51d22", .8, vien="#ffb090", vienk=.5), 3.0, .40); kh2 = Khan(_M["khan"], 2.3, .30); st = Set_(phat("set", "#cfe6ff", 40)); cam = may_quay(); LO = [(1.0, 1.6), (2.9, 2.0)]; vd = den("AREA", "#9cc6ff", 6e5, (0, 90, 190), (0, 215, 80)); vd.data.size = 120; kd = den("SPOT", "#bfd8ff", 700, (3, 9, 8), (0, 0, .8), 1); bu, bd = bui(phat("bui", "#ffb066", 6), 130, .013); H = hat_bay(130, 4)
    def f(t):
        c.phat(t); k = chop_theo(t, LO); a.data.energy = 3 + 9 * k; TL.dien((0, 235, -12), t + 4, .55 + .1 * muot(0, 4, t), 1 + .4 * k, (.10, 0), 0, .4 + k); cop.dien("nghi", t * 9, (0, 0, 0), pi, 1.0); q = V((0, -.18, .92)); kh.bay(q + V((.08, 0, 0)), (-1, -.55, .22), t, 1.05); kh2.bay(q, (-1, -.35, .05), t, .95, 1.4)
        u = muot(0, 4, t); nhin(cam, (tron(.9, 0, u), tron(-3.4, -9.0, u), tron(1.0, 1.75, u)), (0, 40, tron(5.0, 7.6, u)), tron(30, 23, u)); h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st.tat() if h is None else st.danh(((-90, 80)[h], 260, 220), ((-120, 118)[h], 250, 10), h * 5 + int((t - LO[h][0]) * 12), 1.1)
        bd([V((v.x * 6 - ((w + t * .22) % 1 - .5) * 8, v.y * 5, 1.6 + v.z * 2.2 + .3 * sin(t * 2 + w * 9))) for v, w, _ in H]); xoay_may(cam, t * .06, (0, 330, 190)); return dict(cam=cam, nguon=(0, 300, 100), tia=.22, loe=.4, phoi=1.12 + .45 * k, ton="chien", rung=.06 + .4 * k)
    return f
def c_chan2():
    a, b = nen_chien(240); a.rotation_euler = V((-.7, -.55, -.5)).to_track_quat("-Z", "Y").to_euler(); san_da(); m = mat_may("m", "#7f92c6", "#1c2546", .8, .85); tham_may(m, 60, (-60, 60, -80, -26), (9, 22), (-4, 22), 5, (.6, 1), .7); cop = Vai("tiger", "#cfe4ff", .8); kh = Khan(mat("khan", "#b51d22", .8, vien="#ffb090", vienk=.5), 3.0, .40); st = Set_(phat("set", "#cfe6ff", 40)); cam = may_quay(); LO = [(.75, 2.0), (1.9, 1.4)]; rim = den("SPOT", "#a9ccff", 260, (-2.6, -4, 3.0), (0, 0, 1), .4); fr = den("AREA", "#ffb878", 9, (1.8, 3.4, .6), (0, 0, .9)); fr.data.size = 1.5; bu, bd = bui(phat("bui", "#ffb066", 6), 110, .008); H = hat_bay(110, 4)
    def f(t):
        k = chop_theo(t, LO); rim.data.energy = 260 + 900 * k; gam = muot(1.0, 1.35, t); cop.dien("giu", 10 + t * 6, (0, 0, .015 * sin(t * 40) * gam), pi - .12, 1.0, lap=False); kh.bay((0, -.16, .90), (-1, -.8, .28), t, 1.1); u = t / 2.6; nhin(cam, (tron(.95, .5, u), tron(3.3, 2.35, muot(0, 2.6, t)), tron(.42, .62, u)), (0, 0, tron(.80, 1.02, u)), 40, .05, tron(2.9, 2.0, muot(0, 2.6, t)), .5)
        h = next((i for i, (w, _) in enumerate(LO) if 0 <= t - w < .25), None); st.tat() if h is None else st.danh((-24, -75, 48), (-14 + 30 * h, -70, 0), h * 5 + 2 + int((t - LO[h][0]) * 12), .35)
        bd([V((v.x * 2.4 - ((w + t * .35) % 1 - .5) * 4, v.y * 2, .9 + v.z * 1.1)) for v, w, _ in H]); xoay_may(cam, t * .06, (-20, -90, 50)); return dict(cam=cam, tia=0, loe=.4, phoi=1.0 + .25 * k, ton="chien", rung=.03 + .25 * gam)
    return f

# ---------------------------------------------------------------- 6. charge into battle
def bay_linh(n, hat, x0, x1):
    """knocked-away soldiers: returns [(time, position, velocity, spin)]"""
    rd = random.Random(hat); return [(rd.uniform(x0, x1), rd.uniform(-1, 1), V((rd.uniform(-5, 5), rd.uniform(3, 12), rd.uniform(6, 13))), V([rd.uniform(-7, 7) for _ in range(3)])) for _ in range(n)]
def c_xong():
    a, b = nen_chien(260); m = mat_may("m", "#c3d0f2", "#3a466e", .8, .75); bien_may(mat("bien", "#aab6d6", 1), 170, 170, 2.4, .10, -2.0, (0, 70)); me = linh_troi(); rd = random.Random(3); c = Co(4); rung_co(c, [((rd.uniform(-26, 26), 26 + j * 5, 0), rd.uniform(-.3, .3)) for j in range(9) for _ in range(5)])
    L = [(vat("linh", me, None, ((i - 13.5) * 1.8 + rd.uniform(-.3, .3), 17 + j * 2.4 + rd.uniform(-.4, .4), 0)), rd.random()) for j in range(17) for i in range(28)]; P0 = [o.location.copy() for o, _ in L]; Q = [(V((rd.uniform(-3, 3), rd.uniform(4, 11), rd.uniform(6, 12))), V([rd.uniform(-6, 6) for _ in range(3)])) for _ in L]; cop = Vai("tiger", "#cfe0ff", 1.3); kh = Khan(mat("khan", "#b51d22", .8, vien="#ffb090", vienk=.5), 2.8, .36); tham_may(m, 50, (-30, 30, -6, 60), (2, 5), (-1.8, -.6), 4, (.2, .5), .4); tham_may(m, 60, (-160, 160, 90, 200), (18, 42), (-8, 30), 5, (.5, 1), .6); BU = [may(m, (0, 0, 0), 1, .8, .9) for _ in range(26)]; cam = may_quay(); nx, nd = bui(phat("tia", "#ffc06a", 5), 200, .012); H = hat_bay(200, 7); sg = vong_song(phat("song", "#ffe0a8", 4), .012)
    def f(t):
        c.phat(t); v = 15.0; y = -9 + v * t + 2 * t * t; x = .8 * sin(t * 1.4); cop.dien("chay", t * 30, (x, y, .12 + .45 * abs(sin(t * 11))), pi, 1.15, (.12, .10 * sin(t * 5))); kh.bay((x, y - .2, 1.15), (.1 * sin(t * 3), -1, .16), t, 1.0)
        for (o, q), p, (w, r) in zip(L, P0, Q):
            d = abs(p.x - x); tg = (p.y - 1.4 + 9 + d * .55) / (v + 2 * t); z = t - tg
            if d < 3.4 + q * 1.5 and z > 0: o.location = p + V((w.x + (1.8 if p.x > x else -1.8) * 2.6, w.y * .8, w.z)) * z + V((0, 0, -9 * z * z)); o.rotation_euler = r * z
            else: lao = max(0, t - .1) * 2.6; o.location = p + V((0, -lao, .10 * abs(sin(t * 12 + q * 6)))); o.rotation_euler = (.16, 0, .1 * sin(q * 30))
        for i, o in enumerate(BU): z = (t * 2.2 + i / 26) % 1; o.location = (x + sin(i * 5) * 1.2 * (1 + z), y - 1 - 7 * z, .3 + 1.2 * z); o.scale = [(.6 + 2.2 * z)] * 3; o.color = (1, 1, 1, .22 * (1 - z) * kep(z * 4))
        nd([V((x, y + 1.4, 1)) + V((q.x * 5, 1.5 - 9 * ((h + t * 2) % 1), q.z * 2.4 + 1)) for q, h, _ in H], None, [V((0, 1.4, 0))] * 200); sg.location = (x, y + 1, 1); z = (t * 2.4) % 1; sg.rotation_euler = (pi / 2, 0, 0); sg.scale = [.4 + 3.5 * z] * 3; sg.hide_render = t < 1.45; r = rung(t, .16)
        nhin(cam, V((x + 1.5 - .6 * t, y - 4.6 - .3 * t, .95 + .25 * t)) + r, V((x * .5, y + 9, 1.9)) + r, 23, .06 * sin(t * 3)); xoay_may(cam, t * .1, (60, 260, 90)); return dict(cam=cam, nguon=(0, 260, 40), tia=.12, loe=.42, phoi=1.45, ton="chien", nhoe=.022, rung=.2)
    return f
def c_danh():
    a, b = nen_chien(170); m = mat_may("m", "#c3d0f2", "#3a466e", .8, .75); bien_may(mat("bien", "#aab6d6", 1), 120, 150, 2.0, .10, -1.7, (0, 30)); me = linh_troi(); rd = random.Random(6); c = Co(4); rung_co(c, [((rd.uniform(-24, 24), 9 + j * 5, 0), rd.uniform(-.3, .3)) for j in range(7) for _ in range(5)])
    tham_may(m, 46, (-26, 26, 3, 40), (2, 5), (-1.3, .2), 4, (.4, .9), .45); tham_may(m, 50, (-120, 120, 60, 130), (14, 32), (-8, 26), 5, (.5, 1), .6); [vat("linh", me, None, ((i - 11.5) * 2.0 + rd.uniform(-.4, .4), 7.5 + j * 2.4 + rd.uniform(-.4, .4), 0), (0, 0, rd.uniform(-.2, .2))) for j in range(11) for i in range(24)]
    NH = [(.35, -1.6, "danh0"), (1.05, .4, "danh1"), (1.75, 2.0, "danh2"), (2.5, .4, "danh3")]; L = []; mc = phat("chem", "#ffcf70", 9)
    for k, (g, x, _) in enumerate(NH):
        for i in range(5 if k < 3 else 9): an = rd.uniform(-1.1, 1.1) if k < 3 else -1.7 + 3.4 * i / 8; L.append((vat("linh", me), g + .02 * i, V((x + sin(an) * 1.9, cos(an) * (1.7 if k < 3 else 2.1), 0)), V((sin(an) * rd.uniform(4, 9), cos(an) * rd.uniform(2, 7) + (1 if k < 3 else -1.5), rd.uniform(5, 10))), V([rd.uniform(-8, 8) for _ in range(3)])))
    CH = [LuoiChem(mc, 1.6 + .3 * (k == 3), .5) for k in range(4)]; cop = Vai("tiger", "#cfe0ff", 1.3); kh = Khan(mat("khan", "#b51d22", .8, vien="#ffb090", vienk=.5), 2.4, .34); sg = [vong_song(phat("song", "#ffe0a8", 10), .02) for _ in NH]; nx, nd = bui(phat("tia", "#ffc06a", 9), 240, .018); H = hat_bay(240, 7); dl = den("POINT", "#ffb45a", 0, r=.4); cam = may_quay()
    def f(t0):
        t = t0                                         # half-beat freeze on every hit
        for g, _, _ in NH: t -= .5 * max(0, min(.12, t0 - g))
        c.phat(t); x = moc(t, [(0, -4.5), (.35, -1.6), (.8, -1.4), (1.05, .4), (1.5, .6), (1.75, 2.0), (2.15, 1.9), (2.5, .4), (3.2, .2)]); k = max([i for i, (g, _, _) in enumerate(NH) if t >= g - .16] + [-1]); z = 1.5 * max(0, sin(pi * kep((t - 2.05) / .5)))
        if k < 0: cop.dien("chay", t * 30, (x, 0, .1), pi / 2, 1.2)
        else: g, _, d = NH[k]; cop.dien(d, (t - g + .16) * 17, (x, 0, z), pi / 2 + (tau * muot(2.3, 2.8, t) if k == 3 else [0, .5, -.4, 0][k]), 1.2, lap=False)
        kh.bay((x - .1, 0, 1.15 + z), (-1, .3, .2 + .3 * sin(t * 4)), t, 1.1)
        for o, g, p, v, r in L:
            q = t - g; o.location = p + (V((0, 2.6 * (1 - muot(-.7, -.1, q)), .05 * abs(sin(t * 9 + p.x)))) if q < 0 else v * q + V((0, 0, -9.5 * q * q))); w = math.atan2(p.x - x, -p.y) if q < 0 else 0; o.rotation_euler = (0, 0, math.atan2(-(x - p.x), -p.y) if False else (pi / 2 if p.x < x else -pi / 2) * .8) if q < 0 else V((0, 0, 0)) + r * q
        sangc = 0
        for i, (g, x_, _) in enumerate(NH): u = (t - g + .05) / (.26 if i < 3 else .40); CH[i].dat((x_, 0, 1.0 + (.0 if i < 3 else .2)), [(.35, .25, -.6), (-.45, .3, -.4), (.25, -.5, -.7), (0, 0, 0)][i], u, 1.15); u = (t - g) / .5; sg[i].hide_render = not 0 <= u <= 1; sg[i].location = (x_, 0, .25); sg[i].scale = [max(.1, 5.5 * (1 - (1 - kep(u)) ** 3))] * 2 + [1 - kep(u) + .01]; sangc += exp(-(t - g) * 10) if t >= g else 0
        dl.location = (x, -1, 1.6); dl.data.energy = 260 * sangc; k = max(k, 0); g, x_, _ = NH[k]; q = max(0, t - g); nd([V((x_, 0, 1)) + V((h.x * 1.5, h.y * 1.5, h.z + .6)) * (7 * (1 - exp(-q * 4))) + V((0, 0, -3 * q * q)) for h, _, _ in H], [max(.01, 1 - q / .6) for _ in H] if t > NH[0][0] else [.01] * 240, [V((h.x, h.y, h.z)) * .8 * exp(-q * 5) for h, _, _ in H]); r = rung(t0, .06 + .42 * sangc)
        nhin(cam, V((x * .6 + tron(-1.4, 1.6, t / 3.2), -6.4 + 1.0 * sin(t), 1.25)) + r, V((x * .75, 1, 1.55 + z * .4)) + r, 28, .05 * sin(t * 2.2)); xoay_may(cam, t * .06, (60, 160, 90)); return dict(cam=cam, nguon=(20, 160, 50), tia=.1, loe=.42, phoi=1.1 + .12 * sangc, ton="chien", nhoe=.03 * sangc, rung=.1)
    return f
def moc(t, L):
    if t <= L[0][0]: return L[0][1]
    for (a, x), (b, y) in zip(L, L[1:]):
        if t <= b: return tron(x, y, muot(a, b, t))
    return L[-1][1]
def c_nhay():
    a, b = nen_chien(620, thap=(-14, -4, .8)); m = mat_may("m", "#b9caf6", "#2e3a64", .85, .8); bien_may(mat("bien", "#aab6d6", 1), 260, 130, 6, .05, -14, (0, 120)); TL = ThienLoiLon(13); tham_may(m, 90, (-190, 190, 90, 240), (22, 50), (-16, 30), 5, (.6, 1), .6); GA = tham_may(m, 34, (-26, 26, 4, 50), (3, 8), (0, 60), 9, (.3, .7), .7); cop = Vai("tiger", "#cfe0ff", .9); kh = Khan(mat("khan", "#b51d22", .8, vien="#ffb090", vienk=.5), 3.0, .40); st = [Set_(phat("set", "#cfe6ff", 14)) for _ in range(3)]; cam = may_quay(); hq = phat("hao", "#ffb040", 0); g = Gop(); g.cau((0, 0, 0), 1, hq, 24); cau_ = vat("cau", g.xong(), s=.01); sg = [vong_song(phat("song", "#fff0d0", 9), .012) for _ in range(3)]; vd = den("AREA", "#9cc6ff", 2.2e5, (0, 40, 100), (0, 120, 60)); vd.data.size = 80; dl = den("POINT", "#ffc070", 0, r=1); nx, nd = bui(phat("tia", "#ffc06a", 12), 300, .07); H = hat_bay(300, 7); VA = 2.45
    def f(t):
        u = kep(t / VA); e = 1 - (1 - u) ** 1.7; p = V((tron(-3, 0, e), tron(0, 62, e), tron(2, 60, e))); gio = tron(.75, 1.0, muot(0, 1.2, t)) + 1.0 * muot(1.55, VA + .1, t) ** 1.6; cham = t >= VA; q = t - VA
        TL.dien((0, 118, -4), t, min(gio, 1.62), 1.3, (.20 - .05 * t, 0), 0, .6 + .5 * abs(sin(t * 9))); cop.dien("nhay" if t < 1.5 else "danh2", (t * 9) if t < 1.5 else 2 + (t - 1.5) * 4, p, pi, 2.0, (-.75, .25 * sin(t * 2)), lap=False); kh.d = 5; kh.w = .7; kh.bay(p + V((0, -.6, 1.6)), (-.25, -.7, -.65), t, 1.1)
        n = exp(-q * 5) if cham else 0; cau_.hide_render = not 0 <= q < .10; k = 1 + 34 * (1 - exp(-max(0, q) * 3.5)); cau_.location = p + V((0, 3, 3)); cau_.scale = [k * .22] * 3; chinh_phat(hq, 34 * n); dl.location = p + V((0, -3, 2)); dl.data.energy = 1.6e5 * n + 500
        for i, s in enumerate(sg): w = (q - i * .10) / .9; s.hide_render = not 0 < w < 1; s.location = p + V((0, 3, 3)); s.rotation_euler = (pi / 2 + .5 * (i - 1), .4 * (i - 1), 0); s.scale = [max(.1, 75 * (1 - (1 - kep(w)) ** 3))] * 3
        for i, s in enumerate(st): (s.danh(V((60 * sin(i * 2.1), 130, 150)), p + V((0, 3, 4)), i * 5 + int(t * 12), .55) if 1.7 < t < 2.9 else s.tat())
        nd([p + V((0, 3, 3)) + h * (46 * (1 - exp(-max(0, q) * 2.2))) for h, _, _ in H], [1.4 if cham else .01] * 300, [h * 3 * exp(-max(0, q) * 2) for h, _, _ in H]); r = rung(t, .15 + (2.0 * n))
        if not cham: c0 = p + V((tron(4.6, 3.4, u), tron(-9, -11.5, u), tron(-2.4, -2.2, u)))
        else: c0 = p + V((3.4, -11.5 - 34 * (1 - exp(-q * 2.2)), -2.2 + 3 * q))
        nhin(cam, c0 + r, V((0, 100, tron(46, 64, u))) * .35 + (p + V((0, 14, 7))) * .65 + r, tron(24, 21, u), .10 * sin(t * 1.3)); xoay_may(cam, t * .1, (0, 200, 120)); den_ = muot(3.05, 3.45, t); return dict(cam=cam, nguon=tuple(p + V((0, 3, 3))), tia=.14 + .6 * n, loe=.42, phoi=1.08, ton="chien", chop=(.95 * exp(-q * 7) if cham else 0) + den_ * 0, toi=muot(3.1, 3.5, t), nhoe=.012 + .06 * n, rung=.15 + .8 * n)
    return f

# ---------------------------------------------------------------- 7. the bell
def c_chuong():
    troi("#3a4a66", "#0b1020", .55, .6); suong("#34435f", 5, 60, .92, .75); den("SUN", "#a8bde8", 1.3, (0, 0, 0), (.6, -.5, -.8)); do = mat("dong", "#6e6340", .40, .8, dom=.75, h2="#2c5a50", co=1.6, noi=.16, conoi=9, vien="#bcd4ff", vienk=.25); go = mat("go", "#3b241b", .7, dom=.7, h2="#160d0c", co=1.3, noi=.6, conoi=5); g = Gop(); P = [(0, 2.62), (.55, 2.58), (.86, 2.40), (.98, 2.1), (1.02, 1.6), (1.06, 1.0), (1.12, .5), (1.22, .15), (1.30, 0), (1.30, -.10), (1.18, -.10), (1.10, .2)]; g.xoay(P, do, 64)
    for z, r in ((2.22, .97), (1.62, 1.04), (1.52, 1.045), (.62, 1.12), (.50, 1.135), (.05, 1.31)): g.ong([(cos(tau * i / 64) * r, sin(tau * i / 64) * r, z) for i in range(65)], .030, do, 6)
    for a in range(24):
        for j in range(3): b = tau * a / 24; g.cau((cos(b) * 1.03, sin(b) * 1.03, 1.76 + j * .15), .045, do, 8) if a % 6 else None
    for a in range(4): b = tau * a / 4 + pi / 4; g.ong([(cos(b) * 1.05, sin(b) * 1.05, 1.5), (cos(b) * 1.12, sin(b) * 1.12, .62)], .03, do, 6); g.cau((cos(b - pi / 4) * 1.09, sin(b - pi / 4) * 1.09, .92), (.19, .19, .19), do, 14)
    g.ong([(-.34, 0, 2.5), (-.40, 0, 2.95), (0, 0, 3.2), (.40, 0, 2.95), (.34, 0, 2.5)], [.12, .11, .13, .11, .12], do, 10); CG = vat("treo", None, None, (0, 0, 3.6)); chu = vat("chuong", g.xong(), CG, (0, 0, -3.25)); goc_net(chu, .9)
    g = Gop(); [g.xoay([(.22, -3), (.22, 4.4)], go, 16, (x, y, 0)) for x in (-2.6, 2.6) for y in (-1.8, 1.8)]; g.hop((0, 0, 3.72), (6.4, .42, .42), go); [g.hop((0, y, 4.2), (6.8, .3, .4), go) for y in (-1.8, 1.8)]; [g.hop((x, 0, 4.5), (.3, 5, .3), go) for x in (-2.6, 0, 2.6)]; ng = mat("ngoi", "#4a3a3a", .8, noi=.6, conoi=4); mai(g, (0, 0, 4.7), 10, 7.6, 2.6, ng, go, .4); [g.hop((0, y * .5, -.85), (7, .46, .16), go) for y in range(-5, 6)]; goc_net(vat("lau", g.xong()))
    g = Gop(); g.ong([(-1.5, 0, 0), (1.5, 0, 0)], .17, go, 18); ch = vat("chay", g.xong(), None); day = [Gop().ong([(0, 0, 0), (0, 0, 2.6)], .02, go, 6) for _ in range(2)]; D = [vat("day", q.xong()) for q in day]; fa = den("AREA", "#9db8f0", 170, (-3.2, -4.2, 3.4), (0, 0, 1.2)); fa.data.size = 3; den("SPOT", "#ffb060", 620, (2.9, -3.4, 1.6), (0, 0, 1.2), .3); G = Gop(); G.cau((0, 0, 0), (.13, .13, .17), phat("nen", "#ffb45a", 12), 14); vat("long", G.xong(), None, (2.35, -1.6, 2.2)); den("POINT", "#ffb060", 30, (2.3, -1.6, 2.2), r=.15)
    m = mat_may("m", "#8fa4cc", "#2a3654", .7, .6); tham_may(m, 46, (-26, 26, 4, 30), (4, 10), (-5, 2), 3, (.3, .8), .5); rd = random.Random(4); da = mat("nui", "#39435e", .95); [setattr(cot_da(rd.uniform(3, 6), rd.uniform(12, 24), 60 + i, da, 30, 30, .7), "location", ((i - 4) * 7 + rd.uniform(-2, 2), rd.uniform(24, 46), -9)) for i in range(9)]; sg = [vong_song(phat("song", "#ffe2b0", .0), .0001) for _ in range(5)]; bu, bd = bui(phat("bui", "#cfdcff", .8), 120, .005); H = hat_bay(120, 3); cam = may_quay(); G0 = 1.0
    def f(t):
        q = t - G0; d = -1.3 * (1 - ((t / G0) ** 3 if t < G0 else 1)) - (.55 * (1 - exp(-q * 1.6)) * (1 - .35 * exp(-q) * 0) if q > 0 else 0); ch.location = (-2.86 + d * 1.0, 0, .92 + .10 * d * d); [setattr(o, "location", (-3.5 + .0 + i * 1.3 + d, 0, .95 + .1 * d * d)) for i, o in enumerate(D)]; CG.rotation_euler = (0, -(.075 * exp(-q * .5) * sin(q * 3.1)) if q > 0 else 0, 0)
        for i, s in enumerate(sg): u = (q - i * .42) / 2.6; s.hide_render = True; s.location = (0, 0, .5); s.scale = [1.2 + 13 * max(0, u) ** .8] * 3
        bd([V((v.x * 2.6, v.y * 2.2 - .5, 1.6 + v.z * 1.8 - .25 * max(0, q) * h - .05 * t)) for v, h, _ in H]); r = rung(t, .05 * exp(-max(0, q) * 3)) if q > 0 else V((0, 0, 0)); nhin(cam, V((tron(1.9, 1.4, t / 4.1), -5.6 - .55 * max(0, t - 1) ** 1.1, tron(.35, .75, t / 4.1))) + r, V((-.15, 0, 1.55)) + r, 32); xoay_may(cam, t * .03, (20, 40, 20)); return dict(cam=cam, tia=0, loe=.4, phoi=1.7, ton="lanh", hien=muot(0, .5, t), rung=0)
    return f

# ---------------------------------------------------------------- 8. falling, shattering
def c_roi():
    troi("#27356a", "#050919", .8, .7); suong("#1d2a5a", 60, 700, .95, .9); den("SUN", "#a9c0ff", 1.4, (0, 0, 0), (.3, .6, -1)); m = mat_may("m", "#ffcf9a", "#222c5c", .8, .8); rd = random.Random(4); L = [(may(m, (0, 0, 0), rd.uniform(7, 24), rd.uniform(.5, 1), .9), rd.uniform(0, tau), rd.uniform(15, 62), rd.uniform(0, 300)) for _ in range(120)]; s, sm, d = hat_sao(1.9, 9, 5e4); bong = mat_may("bong", "#1c1636", "#020207", .55, 1.0, .75, 1.5); T = [may(bong, (0, 0, 0), rd.uniform(3, 7), .9, .9) for _ in range(22)]; nx, nd = bui(phat("tia", "#ffc870", 9), 260, .05); H = hat_bay(260, 5); cam = may_quay()
    def f(t):
        v = 60 * t + 38 * t * t; s.location = (1.2 * sin(t * 2), 0, 0); s.rotation_euler = (t * 2.2, t * 3, t)
        for o, a, r, z in L: o.location = (cos(a) * r, sin(a) * r, ((z + v) % 300) - 230)
        for i, o in enumerate(T): u = i / 22; k = max(0, 1.0 - t * .9); o.location = (sin(i * 2.2) * (2.5 + 3 * u), cos(i * 1.7) * 3, 6 + 26 * u + 34 * t); o.color = (1, 1, 1, kep(1.2 - .4 * t))
        nd([V((h.x * 1.6, h.y * 1.6, 34 * ((w + t * 1.6) % 1))) * 1.0 for h, w, _ in H], [max(.02, 1 - (w + t * 1.6) % 1) for _, w, _ in H], [V((0, 0, 1.6))] * 260); r = rung(t, .15 + .3 * t); nhin(cam, V((5 - 1.5 * t, -9, tron(15, 19, t / 2.4))) + r, V((0, 0, tron(1, -5, t / 2.4))) + r, tron(28, 23, t / 2.4), .5 * t); xoay_may(cam, t * .1, s.location); return dict(cam=cam, nguon=tuple(s.location), tia=.32, loe=.5, phoi=1.15, ton="dem", nhoe=.03, rung=.1, hien=muot(0, .25, t))
    return f
def manh_sao(m, n=8):
    me = luoi([(0, 0, .75), (.24, 0, 0), (0, .17, 0), (-.24, 0, 0), (0, -.17, 0), (0, 0, -.45)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], False); return [vat("manh", me, m=m) for _ in range(n)]
def c_vo():
    try: S.eevee.use_raytracing = True
    except Exception: pass
    canh_dem(.8); suong("#24336a", 60, 520, .92, .9); T0 = V((-60, 600, 150)); setattr(den("SUN", "#a9c0ff", 1.8, (0, 0, 0), -T0).data, "specular_factor", .12); rd = random.Random(3); da = mat("nui", "#2b3354", .95, dom=.7, h2="#161c34", co=.05, noi=.6, conoi=.3)
    for i in range(22): o = cot_da(rd.uniform(16, 30), rd.uniform(34, 90), i + 80, da, 34, 34, .75); a = -1.25 + i * .12; r = rd.uniform(190, 300); o.location = (sin(a) * r, cos(a) * r, -6)
    n = 150; R = 90; N1 = n + 1; X = np.linspace(-1, 1, N1); X = np.sign(X) * np.abs(X) ** 1.5 * R; GX, GY = np.meshgrid(X, X); vs = np.c_[GX.reshape(-1), GY.reshape(-1), np.zeros(N1 * N1)]; nuoc = vat("ho", luoi(vs, [(j * N1 + i, j * N1 + i + 1, (j + 1) * N1 + i + 1, (j + 1) * N1 + i) for j in range(n) for i in range(n)]), m=mat("nuoc", "#0b1a38", .05, .45, noi=.12, conoi=1.2)); vat("ho2", luoi([(-900, -900, -.35), (900, -900, -.35), (900, 900, -.35), (-900, 900, -.35)], [(0, 1, 2, 3)], False), m=_M["nuoc"]); RR = np.hypot(GX, GY).reshape(-1)
    g = Gop(); cs = [mat("canh1", "#c94a78", .5, sang=.05, vien="#ffd0e0", vienk=.4), mat("canh2", "#e894b4", .5, sang=.08, vien="#fff0f6", vienk=.4)]; CA = []
    for lop, (sl, dai_, w) in enumerate(((12, 3.0, .85), (12, 2.4, .68))):
        P = []; 
        for i in range(13):
            u = i / 12; q = w * sin(pi * min(1, u * .86 + .09)) ** .8 * (1 - u ** 5)
            for j in range(7): v = j / 3 - 1; P.append((v * q, u * dai_, (v * v * .24 * sin(pi * u) + .30 * u * u) * dai_ * .6))
        me = luoi(P, [(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(12) for j in range(6)])
        for i in range(sl): t_ = vat("ct", None, None, (0, 0, .25), (0, 0, tau * (i + .5 * lop) / sl)); CA.append((vat("canh", me, t_, (0, .35, 0), m=cs[lop]), lop))
    la = mat("lasen", "#1d5a48", .5, dom=.5, h2="#123a38", co=.8)
    for i in range(70): a, r = rd.uniform(0, tau), rd.uniform(6, 60); w = rd.uniform(.6, 2.0); vat("la", luoi([(0, 0, 0)] + [(cos(.2 + 5.9 * k / 20) * w, sin(.2 + 5.9 * k / 20) * w, .05) for k in range(21)], [(0, k + 1, k + 2) for k in range(20)]), None, (cos(a) * r, sin(a) * r, .06), (0, 0, a * 3), m=la)
    vg = mat("banh", "#e0a43a", .3, .9, sang=.10, noi=.4, conoi=3, vien="#fff0c0", vienk=.5); BX = []       # wheel of heaven: twelve segments
    for i in range(12):
        g = Gop(); a0, a1 = tau * i / 12 + .02, tau * (i + 1) / 12 - .02
        for r, w in ((17, .55), (14.2, .28), (18.6, .2)): g.ong([(sin(tron(a0, a1, k / 10)) * r, 0, cos(tron(a0, a1, k / 10)) * r) for k in range(11)], w, vg, 8)
        a = (a0 + a1) / 2; g.ong([(sin(a) * 4, 0, cos(a) * 4), (sin(a) * 14, 0, cos(a) * 14)], .22, vg, 8); g.cau((sin(a) * 15.6, 0, cos(a) * 15.6), (1.0, .5, 1.0), vg, 14); g.ong([(sin(a) * 18.6, 0, cos(a) * 18.6), (sin(a) * 21, 0, cos(a) * 21)], [.5, .02], vg, 8); BX.append((vat("khuc", g.xong()), a, V((rd.uniform(-3, 3), rd.uniform(-9, 3), 0)), V([rd.uniform(-1.6, 1.6) for _ in range(3)])))
    m = mat_may("m", "#ffe6c0", "#5a6aa8", 1.0, .8); CO_ = [(may(m, (0, 0, 0), 1, .9, .95), rd.random(), rd.uniform(0, tau)) for _ in range(80)]; MN = manh_sao(phat("manh", "#ffcf6a", 9)); DM = [den("POINT", "#ffc266", 0, r=.3) for _ in range(8)]; s, sm, d = hat_sao(1.5, 12, 6e4); sg = [vong_song(phat("song", "#fff0d0", 3), .005) for _ in range(3)]; G_, gd = bui(phat("giot", "#ffe9b8", 5), 420, .05); H = hat_bay(420, 9); cam = may_quay(); C0 = .75; cau_ = vat("cau", None); dl = den("POINT", "#ffd08a", 0, (0, 0, 4), r=2)
    def f(t0):
        t = t0 if t0 < C0 else C0 + (t0 - C0) * tron(1.0, .55, muot(C0 + .3, 2.2, t0)); q = max(0, t - C0); vo = t >= C0; s.location = (0, 0, tron(46, 1.2, kep(t / C0) ** 1.6)); [setattr(o, "hide_render", vo) for o in s.children]; d.data.energy = 0 if vo else 6e4; sm.rotation_euler = (0, t * 5, 0)
        h = np.zeros_like(RR) + .05 * np.sin(GX.reshape(-1) * .9 + t0 * 1.5) * np.sin(GY.reshape(-1) * .7 - t0)
        if vo:
            for k in range(3): w = q - k * .28; h += 0 if w <= 0 else (2.7 - .7 * k) * np.exp(-((RR - 30 * w ** .8) / (1.6 + 2.2 * w)) ** 2) * math.exp(-w * .75) - (2.2 * np.exp(-(RR / 5) ** 2) * math.exp(-w * 2) if k == 0 else 0)
        vs[:, 2] = h; nuoc.data.vertices.foreach_set("co", vs.astype(np.float32).reshape(-1)); nuoc.data.update()
        for o, lop in CA: mo = muot(0, .7, t) * .35 + (1 - .35) * (1 - exp(-q * 5)); o.rotation_euler = (tron(1.38 - .1 * lop, .20 + .35 * lop, mo), 0, 0); o.parent.location = V((0, 0, .25 + float(np.interp(0, [0], [0])) + .5 * sin(min(q, 1) * pi)))
        kb = muot(0, .5, t0) * 1.0
        for o, a, v, r in BX: w = max(0, q - .55); tan = 1 - exp(-w * 1.1); o.location = V((0, 26, 15)) + V((sin(a) * 15 * tan * 1.5, v.y * tan, cos(a) * 15 * tan * 1.1 - 3.2 * w * w * .55)) + v * tan + (rung(t0 + a, .5) * muot(C0, C0 + .5, t) * (1 - tan)); o.rotation_euler = (r.x * tan, r.y * tan + .10 * t, r.z * tan)
        for i, (o, dm) in enumerate(zip(MN, DM)): a = tau * i / 8 + .2; w = 1 - exp(-q * 1.25); o.hide_render = not vo; o.location = (sin(a) * 15 * w, cos(a) * 11 * w - 2 * w, 1.4 + 8.5 * w + 2.4 * sin(i * 2.3) * w + .35 * sin(t0 * 2 + i)); o.rotation_euler = (t * 2 + i, t * 1.6, i); o.scale = [1.5] * 3; dm.location = o.location; dm.data.energy = 900 if vo else 0
        for o, u, a in CO_: w = max(0, q - .03 * u); z = kep(w / 2.6); r = (2 + 26 * u) * (1 - exp(-w * 1.7)); o.hide_render = not vo; o.location = (cos(a) * r * (.35 + .65 * (u > .45)), sin(a) * r * (.35 + .65 * (u > .45)), (1 + (24 * (1 - 1.6 * u) * (1 - exp(-w * 2.6)) if u <= .45 else 1.8 * sin(z * pi)) - 1.5 * w * w * .3)); o.scale = [(1.0 + 5 * (1 - exp(-w * 2))) * ((.6 + .5 * u) if u > .45 else (.35 + .6 * u))] * 3; o.color = (1, 1, 1, (.8 * (1 - z) ** 1.3) if u > .45 else .55 * kep(1 - w / 1.5) ** 1.4)
        for i, o in enumerate(sg): w = (q - i * .16) / 1.5; o.hide_render = not 0 < w < 1; o.location = (0, 0, 1 + i * .8); o.scale = [max(.1, 62 * (1 - (1 - kep(w)) ** 2.4))] * 2 + [1]
        gd([V((0, 0, .5)) + V((h_.x * 13, h_.y * 13, 6 + 15 * w)) * (1 - exp(-q * 1.5)) + V((0, 0, -5.5 * q * q)) if vo else V((0, 0, -9)) for h_, w, _ in H], [.4 + 1.4 * w for _, w, _ in H]); n_ = exp(-q * 3.2) if vo else 0; dl.data.energy = 7e4 * n_ + (2500 if vo else 0); r = rung(t0, 1.3 * n_)
        nhin(cam, V((tron(4, -2, t0 / 6), -15 - 13 * (1 - exp(-q * 1.1)) - .9 * t0, 2.2 + 5.2 * (1 - exp(-q * .9)))) + r, V((0, 4, tron(5.5, 8.4, muot(0, 2.2, t0)))) + r, 25); xoay_may(cam, t * .1, (0, 0, 4)); return dict(cam=cam, nguon=(0, 0, 3) if vo else tuple(s.location), tia=.14 + .5 * n_, loe=.5, phoi=1.25, ton="dem", chop=.9 * exp(-q * 6) if vo else 0, nhoe=.07 * n_, toi=muot(5.5, 6.0, t0), rung=.1)
    return f

# ---------------------------------------------------------------- 9. twelve streaks of fire fall to the mortal world
def c_day():
    canh_dem(.85); suong("#26346c", 160, 1500, .94, .9); G = Gop(); G.cau((0, 0, 0), 1, phat("trang", "#fff3e2", 1.2), 40); T0 = V((-260, 1500, 420)); vat("tr", G.xong(), None, T0, s=95); den("SUN", "#a9bcff", 2.4, (0, 0, 0), -T0); rd = random.Random(11); da = mat("nui", "#333d60", .95, dom=.8, h2="#1c2a36", co=.03, noi=.6, conoi=.2); vs = []; n = 150
    for j in range(n + 1):
        for i in range(n + 1): x, y = (i / n * 2 - 1) * 760, -60 + j / n * 1150; p = V((x * .006, y * .006, 1.7)); d = math.hypot(x, y - 420); hm = 1 - exp(-(d / 210) ** 4); vs.append((x, y, (abs(noise.noise(p)) * 90 + abs(noise.noise(p * 2.7)) * 38 + noise.noise(p * 7) * 9) * hm * (.35 + .65 * muot(200, 700, d)) - 6 * (1 - hm)))
    vat("dat", luoi(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=da); vat("ho", luoi([(cos(tau * i / 60) * 190, 420 + sin(tau * i / 60) * 190, -3) for i in range(60)], [tuple(range(60))], False), m=mat("nuoc", "#15306a", .08, .5, noi=.08, conoi=.1))
    m = mat_may("m", "#9fb0ea", "#1c2756", .7, .6); tham_may(m, 80, (-620, 620, 120, 1000), (40, 110), (30, 75), 6, (.25, .7), .4); g = Gop(); cs = phat("den_lang", "#ffb45a", 8); [g.cau((x, y, max(0, 0) + 10), 1.1, cs, 6) for x, y in [(rd.gauss(0, 24) + cx, rd.gauss(0, 14) + cy) for cx, cy in [(sin(tau * k / 12) * 265, 420 + cos(tau * k / 12) * 265) for k in range(12)] for _ in range(9)]]; vat("lang", g.xong()); lu = phat("lua", "#ffc47a", 14); du = phat("duoi", "#ff8a3c", 4); W = []
    for i in range(12): a = tau * i / 12; dich = V((sin(a) * 270, 420 + cos(a) * 270, 8)); tu = V((sin(a) * 60 + 30, 560, 660 + 40 * sin(i * 3))); g = Gop(); g.cau((0, 0, 0), 4.6, lu, 14); h = vat("dau", g.xong()); D = [(0, 0, 0)] * 13; dd = vat("duoi", None); g = Gop(); g.ong([(0, 0, k * .083) for k in range(13)], [3.8 * (1 - k / 13) for k in range(13)], du, 10); dd = vat("duoi", g.xong()); W.append((tu, dich, -.5 + .17 * ((i * 5) % 12), h, dd, den("POINT", "#ffa050", 0, r=4), may(m, dich + V((0, 0, 8)), 1, 0, .8)))
    MB, md = bui(phat("bui", "#ffcf80", 14), 300, .5); H = hat_bay(300, 3); cam = may_quay()
    def f(t):
        ch = 0
        for tu, dich, g, h, dd, dl, k in W:
            u = (t - g) / 2.5; p = tu.lerp(dich, kep(u) ** 1.5); hien = 0 < u < 1; h.hide_render = dd.hide_render = not hien; h.location = p; w = (tu - dich).normalized(); dd.location = p; dd.rotation_euler = w.to_track_quat("Z", "Y").to_euler(); dd.scale = (1, 1, 150 * kep(u * 3)); q = t - g - 2.5; dl.location = (p.x, p.y, max(p.z, 26)); n_ = exp(-q * 2.6) if q >= 0 else 0; dl.data.energy = 2.4e6 * n_ + (3e5 if hien else 0) + (2e5 if q > 0 else 0); k.scale = [1 + 34 * (1 - exp(-max(0, q) * 3))] * 3; k.color = (1, 1, 1, .8 * exp(-max(0, q) * 1.0) if q > 0 else 0); ch += n_
        md([W[i % 12][0].lerp(W[i % 12][1], kep((t - W[i % 12][2]) / 2.5 - w * .22) ** 1.5) + h * 9 for i, (h, w, _) in enumerate(H)], [2.0 * (1 - w) if 0 < (t - W[i % 12][2]) / 2.5 < 1.15 else .001 for i, (_, w, _) in enumerate(H)]); r = rung(t, .5 * ch); nhin(cam, V((tron(-50, 30, t / 5.5), tron(-120, -40, t / 5.5), tron(250, 205, t / 5.5))) + r, V((0, 430, tron(150, 70, muot(0, 4.5, t)))) + r, 25); xoay_may(cam, t * .03, T0); return dict(cam=cam, nguon=(30, 600, 560), tia=.12 * (1 - muot(2.5, 4.5, t)), loe=.55, phoi=1.3 + .12 * ch, ton="dem", hien=muot(0, .5, t), toi=muot(5.0, 5.5, t))
    return f

# ---------------------------------------------------------------- 10. the Rat's night
def c_ty():
    canh_dem(.9); suong("#22315f", 14, 170, .93, .9); G = Gop(); G.cau((0, 0, 0), 1, phat("trang", "#fff3e2", 1.15), 48); T0 = V((26, 190, 66)); vat("tr", G.xong(), None, T0, s=27); den("SUN", "#b4c6ff", 2.6, (0, 0, 0), V((-.35, -1, -.75))); rd = random.Random(8); dt = mat("dat", "#2b2f3c", .95, dom=.8, h2="#1c2a26", co=.7, noi=.8, conoi=2.5); vs = []; n = 130
    for j in range(n + 1):
        for i in range(n + 1): x, y = (i / n * 2 - 1) * 60, -14 + j / n * 90; r = math.hypot(x, y); p = V((x * .12, y * .12, 0)); vs.append((x, y, noise.noise(p) * .8 * muot(3, 12, r) + noise.noise(p * 6) * .10 + .22 * exp(-((r - 2.6) / .8) ** 2) - .30 * exp(-(r / 1.9) ** 4) + .02 * max(0, y - 12)))
    vat("dat", luoi(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=dt); go = mat("da_cay", "#3c3130", .9, dom=.8, h2="#1d1a20", co=.5, noi=1.0, conoi=1.6, vien="#8fb0ff", vienk=.2); la = mat("la_da", "#1c3a34", .85, dom=.7, h2="#0f2024", co=.5, noi=.6, conoi=2, vien="#8fc0e0", vienk=.25); C = V((-6, 40, 0)); g = Gop()
    for i in range(26): a = tau * i / 26 + rd.uniform(-.1, .1); r = rd.uniform(3.5, 5.5); D = [C + V((cos(a + .25 * sin(k)) * (r * (1.0 if k < 3 else 1) * (2.9 * (1 - k / 7) ** 2.4 + .55)), sin(a + .25 * sin(k)) * (r * (2.9 * (1 - k / 7) ** 2.4 + .55)), -1 + k * 3.6)) for k in range(8)]; g.ong(D, [.8, 1.0, 1.15, 1.2, 1.2, 1.2, 1.2, 1.1], go, 9)
    for i in range(15):
        a = tau * i / 15 + rd.uniform(-.15, .15); L = rd.uniform(12, 25); D = [C + V((cos(a) * L * u, sin(a) * L * u * .7, 21 + 13 * u ** .7 + rd.uniform(-1, 1))) for u in (0, .25, .5, .75, 1)]; g.ong(D, [2.2, 1.5, 1.0, .6, .25], go, 8)
        for _ in range(5): u = rd.uniform(.25, .95); p = D[0].lerp(D[-1], u) + V((0, 0, 3)); z1 = rd.uniform(3, 16); g.ong([p, p + V((rd.uniform(-.6, .6), 0, -(p.z - z1) * .5)), V((p.x, p.y, z1))], [.16, .10, .03], go, 5)
    vat("cay", g.xong()); g = Gop()
    for i in range(230): a = rd.uniform(0, tau); r = 27 * rd.random() ** .6; g.cau(C + V((cos(a) * r, sin(a) * r * .75, 36 + 9 * (1 - (r / 27) ** 2) + rd.uniform(-4, 3))), (rd.uniform(2, 4.4), rd.uniform(2, 4.4), rd.uniform(1.2, 2.4)), la, 9)
    vat("tan", g.xong()); g = Gop(); cs = [phat("cua1", "#ffb45a", 9), phat("cua2", "#ff8a4a", 9)]
    for i in range(110): a = rd.uniform(pi * 1.02, pi * 1.98); z = rd.uniform(.4, 11) ; r = 4.0 * (2.9 * (1 - (z + 1) / 25) ** 2.4 + .55) + 1.3; p = C + V((cos(a) * r, sin(a) * r, z)); g.hop(p, (.34, .34, .46), rd.choice(cs), Matrix.Rotation(a, 3, "Z"))
    vat("cua", g.xong()); den("POINT", "#ff9a50", 3500, C + V((0, -17, 3)), r=3); m = mat_may("m", "#8ea2de", "#1b2650", .7, .55); tham_may(m, 34, (-40, 40, 12, 70), (5, 12), (-1, 2.5), 6, (.3, .75), .35); KH = [may(mat_may("khoi", "#ffb07a", "#262a40", .6, .5), (0, 0, 0), 1, .5, .95) for _ in range(12)]; than_ = phat("than", "#ff6a28", 5); g = Gop(); [g.cau((cos(a) * r, sin(a) * r, .05 - .30 * exp(-(r / 1.9) ** 4) + .22 * exp(-((r - 2.6) / .8) ** 2)), rd.uniform(.012, .034), than_, 6) for a, r in [(rd.uniform(0, tau), rd.uniform(.9, 3.2)) for _ in range(90)]]; vat("than", g.xong()); dt_ = den("POINT", "#ff7a3a", 60, (0, .4, .5), r=.5)
    ty = Vai("rat", "#c6d8ff", .7); MN = manh_sao(phat("manh", "#ffd070", 9), 1)[0]; dm = den("POINT", "#ffc266", 0, r=.2); bu, bd = bui(phat("bui", "#ff9a50", 6), 130, .009); H = hat_bay(130, 5); cam = may_quay(); den("SPOT", "#a9c4ff", 420, (2.5, 5, 4.5), (0, 0, .6), .5)
    def f(t):
        day = muot(1.2, 2.7, t); g_ = tron(1.25, 0, day); ty.dien("nghi", 2 + t * 7, (0, .55 * (1 - day), -.22 + .22 * (1 - day)), pi - .35 + .5 * muot(3.2, 4.2, t), 1.0, (g_ + .06 * sin(t * 18) * (1 - day) * muot(.8, 1.2, t), 0)); MN.location = (.85, .75, tron(-.1, 1.75, muot(2.6, 5.0, t)) + .06 * sin(t * 2)); MN.scale = [.30] * 3; MN.rotation_euler = (0, .2, t * 1.4); dm.location = MN.location; dm.data.energy = 60 * muot(2.4, 3.6, t)
        for i, o in enumerate(KH): z = (t * .22 + i / 12) % 1; o.location = (sin(i * 4) * 1.6 + .6 * z, .8 + cos(i * 3) * 1.2, .1 + 3.6 * z); o.scale = [.5 + 1.5 * z] * 3; o.color = (1, 1, 1, .40 * sin(pi * z))
        bd([V((v.x * 3, v.y * 3 + .5, 3.6 * ((w + t * .18) % 1))) + V((.3 * sin(t + w * 20), 0, 0)) for v, w, _ in H], [1 - .7 * ((w + t * .18) % 1) for _, w, _ in H]); u = muot(1.8, 7.0, t); nhin(cam, (tron(1.9, .6, u), tron(-3.2, -8.6, u), tron(1.0, 1.5, u)), (tron(0, -1.6, u), tron(0, 20, u), tron(.35, 6.6, u)), tron(34, 21, u), 0, tron(3.5, 8.8, u), tron(.6, 4, u)); xoay_may(cam, t * .03, T0); return dict(cam=cam, nguon=tuple(T0), tia=.10 * u, loe=.5, phoi=1.45, ton="dem", hien=muot(0, .8, t), toi=muot(7.1, 7.5, t))
    return f

DUNG = dict(may=c_may, chuyen1=lambda: c_chuyen(True), chuyen2=lambda: c_chuyen(False), bong=c_bong, quan=c_quan, loi=c_loi, chan1=c_chan1, chan2=c_chan2, xong=c_xong, danh=c_danh, nhay=c_nhay, chuong=c_chuong, roi=c_roi, vo=c_vo, day=c_day, ty=c_ty)
if __name__ == "__main__":
    A = sys.argv[sys.argv.index("--") + 1:]; ra, ten = os.path.abspath(A[0]), A[1]; t0, t1 = next((a, b) for n, a, b in CANH if n == ten); N = round((t1 - t0) * FPS); a, b, buoc = (int(A[2]) if len(A) > 2 else 0), min(N, int(A[3]) if len(A) > 3 else N), int(A[4]) if len(A) > 4 else 1; W = int(A[5]) if len(A) > 5 else 1600
    os.makedirs(ra, exist_ok=True); random.seed(7); moi(W, round(W * .42 / 2) * 2, 20 if W > 1000 else 12); su_thi.S = bpy.context.scene; globals()["S"] = su_thi.S; f = DUNG[ten](); D = {}; k0 = round(t0 * FPS)
    for i in range(a, b, buoc):
        q = os.path.join(ra, f"{k0 + i:04d}.exr"); d = f(i / FPS); cam = d.pop("cam"); d["n"] = len_hinh(cam, d.pop("nguon")) if "nguon" in d else None; d["t"] = i / FPS; json.dump(d, open(q[:-4] + ".json", "w"))
        if not os.path.exists(q): S.render.filepath = q; bpy.ops.render.render(write_still=True)
    print("XONG", ten)
