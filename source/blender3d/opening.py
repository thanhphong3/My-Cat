"""The story's opening film, made in Blender (EEVEE): the lotus pond, the twelve zodiac animals passing the star seed, the seed breaking.
   Run:  D:/Blender/blender.exe -b --factory-startup --python blender3d/opening.py -- <image dir> [frame,frame,... | dau cuoi]
   Timings (seconds) match the subtitles in web/opening.js: 0 star seed becomes a sun · 7 passing around · 16.5 full moon · 23 breaking · 29.5 banished to earth · 35.5 the Rat."""
import bpy, sys, os, math, random
from math import sin, cos, pi, tau
from mathutils import Vector, Matrix

FPS, DAI = 24, 39.0
argv = sys.argv[sys.argv.index("--") + 1:]
RA = os.path.abspath(argv[0]); os.makedirs(RA, exist_ok=True)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "BLENDER_EEVEE"
S.render.resolution_x, S.render.resolution_y = 1280, 720
S.render.image_settings.file_format = "PNG"
S.view_settings.view_transform = "Standard"
S.eevee.taa_render_samples = 24
try:
    S.eevee.use_raytracing = True
except Exception:
    pass

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

_M = {}
def mat(h, sang=0.0, nham=.6, kim=0.0, ten=None):
    k = ten or (h, sang, nham, kim)
    if k not in _M:
        m = bpy.data.materials.new(str(k)); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Roughness"].default_value = nham; b.inputs["Metallic"].default_value = kim
        b.inputs["Emission Color"].default_value = (*lin(h), 1); b.inputs["Emission Strength"].default_value = sang
        _M[k] = m
    return _M[k]

def vat(ten, me, cha=None, p=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), m=None):
    o = bpy.data.objects.new(ten, me); S.collection.objects.link(o)
    o.parent = cha; o.location = p; o.rotation_euler = r; o.scale = s
    if m is not None:
        if not me.materials: me.materials.append(m)
        o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    return o

def luoi(verts, faces, muot=True):
    me = bpy.data.meshes.new("l"); me.from_pydata(verts, [], faces); me.update()
    if muot:
        for f in me.polygons: f.use_smooth = True
    return me

def _cau(n=24, k=16):
    V = [(0, 0, 1)] + [(sin(pi * j / k) * cos(tau * i / n), sin(pi * j / k) * sin(tau * i / n), cos(pi * j / k)) for j in range(1, k) for i in range(n)] + [(0, 0, -1)]
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(k - 2):
        a, b = 1 + j * n, 1 + (j + 1) * n
        F += [(a + i, b + i, b + (i + 1) % n, a + (i + 1) % n) for i in range(n)]
    a, c = 1 + (k - 2) * n, len(V) - 1
    F += [(a + (i + 1) % n, a + i, c) for i in range(n)]
    return luoi(V, F)
CAU = None

def cau(cha, p, r, h, sang=.12, r_=(0, 0, 0), m=None):
    global CAU
    if CAU is None: CAU = _cau(); CAU.materials.append(mat("#ffffff"))
    s = r if isinstance(r, (tuple, list)) else (r, r, r)
    return vat("c", CAU, cha, p, r_, s, m or mat(h, sang))

def ong(cha, D, R, h, sang=.12, n=10, m=None):
    """tube along polyline D, radius R at each point, both ends rounded"""
    D = [Vector(d) for d in D]; V = []; F = []
    for i, d in enumerate(D):
        t = (D[min(i + 1, len(D) - 1)] - D[max(i - 1, 0)]).normalized()
        a = t.orthogonal().normalized() if i == 0 else (a - t * a.dot(t)).normalized()
        b = t.cross(a)
        for k in range(n):
            V.append(d + (a * cos(tau * k / n) + b * sin(tau * k / n)) * R[i])
        if i:
            o, q = (i - 1) * n, i * n
            F += [(o + k, o + (k + 1) % n, q + (k + 1) % n, q + k) for k in range(n)]
    F.append(tuple(range(n))[::-1]); F.append(tuple(range((len(D) - 1) * n, len(D) * n)))
    me = luoi(V, F); me.materials.append(m or mat(h, sang))
    o = vat("o", me, cha)
    for d, r in ((D[0], R[0]), (D[-1], R[-1])):
        if r > .02: cau(cha, d, r, h, sang, m=m)
    return o

def nhan(cha, p, R, r, h, sang=.1, r_=(0, 0, 0), phan=1.0):
    n = 40
    D = [(R * cos(tau * phan * i / n), R * sin(tau * phan * i / n), 0) for i in range(n + 1)]
    g = vat("g", None, cha, p, r_)
    ong(g, D, [r] * len(D), h, sang, 8)
    return g

def cung(a, b, c, n=8):
    a, b, c = Vector(a), Vector(b), Vector(c)
    return [a.lerp(b, i / n).lerp(b.lerp(c, i / n), i / n) for i in range(n + 1)]

# ---------------------------------------------------------------- twelve zodiac animals (facing -y, feet at z = 0)
MUC = "#1a1420"
def mat_mat(g, x, y, z, r=.075):
    for s in (-1, 1):
        cau(g, (s * x, y, z), (r, r * .6, r * 1.15), MUC, 0)
        cau(g, (s * x - .025, y - r * .6, z + .03), r * .3, "#ffffff", 1.2)

def khung(than, bung, dau=None, chan=None, tay=True):
    """shared body and head; returns (root, head)"""
    g = vat("con", None)
    cau(g, (0, 0, .52), (.46, .40, .50), than)
    cau(g, (0, -.25, .46), (.28, .19, .32), bung)
    for s in (-1, 1):
        cau(g, (s * .24, -.20, .10), (.17, .24, .11), chan or than)
        if tay: ong(g, [(s * .38, -.05, .72), (s * .46, -.24, .50)], [.11, .10], chan or than)
    d = vat("dau", None, g, (0, -.03, 1.24))
    cau(d, (0, 0, 0), (.48, .43, .42), dau or than)
    return g, d

def tai_nhon(d, x, z, h, trong, cao=.34):
    for s in (-1, 1):
        ong(d, [(s * x, .02, z), (s * (x + .08), .02, z + cao)], [.15, .012], h)
        ong(d, [(s * x, -.07, z + .03), (s * (x + .06), -.06, z + cao * .72)], [.085, .008], trong)

def chuot():
    g, d = khung("#b08a68", "#f3e3cd")
    for s in (-1, 1):
        cau(d, (s * .40, .05, .33), (.25, .07, .25), "#b08a68"); cau(d, (s * .40, -.01, .33), (.17, .04, .17), "#f4a9a8")
    cau(d, (0, -.36, -.10), (.22, .18, .16), "#f3e3cd"); cau(d, (0, -.54, -.07), .065, "#f08890", .3)
    mat_mat(d, .19, -.38, .06)
    ong(g, cung((0, .35, .30), (.95, .75, .05), (.75, -.20, .55), 12), [.06 - .004 * i for i in range(13)], "#f4a9a8")
    ong(g, [(-.40, -.12, .78), (.36, -.34, .42)], [.035, .035], "#d64545"); return g

def trau():
    g, d = khung("#6d5a57", "#b9a49b", chan="#554442")
    cau(d, (0, -.30, -.15), (.33, .24, .21), "#d9c3b4")
    for s in (-1, 1):
        cau(d, (s * .12, -.52, -.13), .045, MUC, 0)
        ong(d, cung((s * .30, 0, .27), (s * .85, 0, .35), (s * .62, 0, .72)), [.12, .11, .10, .09, .08, .065, .05, .03, .012], "#f1e4c3", .3)
        cau(d, (s * .52, .02, .05), (.20, .07, .10), "#6d5a57", r_=(0, s * .4, 0))
    mat_mat(d, .20, -.37, .09); nhan(g, (0, -.05, .84), .36, .035, "#ffcf6a", .5); cau(g, (0, -.42, .80), .09, "#ffcf6a", .7); return g

def cop():
    g, d = khung("#f09a3e", "#fff1d6")
    for s in (-1, 1):
        cau(d, (s * .34, 0, .32), (.16, .09, .16), "#f09a3e"); cau(d, (s * .34, -.06, .32), (.09, .05, .09), "#fff1d6")
        cau(d, (s * .12, -.34, -.14), (.17, .14, .12), "#fff1d6")
        for k in range(2):
            ong(d, [(s * .50, -.05 - .02 * k, .02 - .16 * k), (s * .36, -.29, .00 - .14 * k)], [.035, .006], MUC, 0)
        for z in (.72, .52, .32):
            ong(g, [(s * .455, .06, z + .06), (s * .41, -.17, z)], [.042, .008], MUC, 0)
    for x in (-.13, 0, .13):
        ong(d, [(x, -.33, .30), (x * .8, -.40, .17)], [.035, .006], MUC, 0)
    cau(d, (0, -.47, -.08), (.07, .05, .05), "#b05050"); mat_mat(d, .19, -.39, .05)
    ong(g, cung((0, .36, .35), (.85, .75, .20), (.70, .25, 1.05)), [.10, .095, .09, .09, .085, .085, .08, .08, .08], "#f09a3e"); return g

def meo():
    g, d = khung("#2b2540", "#3b3458")
    tai_nhon(d, .25, .26, "#2b2540", "#e254e8")
    mat_vang = "#8fffe4"
    for s in (-1, 1):
        cau(d, (s * .19, -.385, .04), (.105, .05, .12), mat_vang, 2.0); cau(d, (s * .19, -.43, .04), (.022, .02, .085), MUC, 0)
        for k in (-1, 1):
            ong(d, [(s * .16, -.43, -.13 + k * .02), (s * .62, -.36, -.10 + k * .09)], [.008, .004], "#e9e2ff", .5)
    cau(d, (0, -.44, -.09), (.05, .04, .035), "#ff9bb0", .3)
    ong(g, cung((0, .35, .25), (.90, .60, .45), (.55, .15, 1.20), 12), [.10] * 13, "#2b2540")
    for i in range(5):
        a = (i - 2) * .55
        cau(g, (sin(a) * .13, -.45, .80 + cos(a) * .09), (.055, .03, .12), "#ff86c8", .9, r_=(0, a, 0))
    return g

def rong():
    g, d = khung("#2fbf98", "#ffe7a0")
    cau(d, (0, -.33, -.10), (.30, .25, .18), "#49d3ac")
    for s in (-1, 1):
        cau(d, (s * .11, -.55, -.05), .045, MUC, 0)
        ong(d, [(s * .20, .05, .33), (s * .34, .10, .62), (s * .30, .14, .82)], [.07, .05, .012], "#ffd05a", .5)
        ong(d, [(s * .33, .10, .60), (s * .52, .10, .68)], [.04, .008], "#ffd05a", .5)
        ong(d, cung((s * .22, -.50, -.12), (s * .70, -.55, .05), (s * .76, -.25, .28)), [.02] * 8 + [.006], "#ffe7a0", .8)
        cau(d, (s * .46, .05, .04), (.14, .05, .20), "#ff8a5c", r_=(0, s * .7, 0))
    mat_mat(d, .19, -.37, .10)
    for i in range(4):
        cau(d, (0, .12 + i * .09, .44 - i * .11), (.05, .09, .09), "#ff8a5c", .2)
    ong(g, cung((0, .35, .30), (1.05, .70, .00), (.95, -.10, .65), 12), [.16 - .011 * i for i in range(13)], "#2fbf98")
    cau(g, (.95, -.11, .68), (.10, .06, .16), "#ff8a5c", .3); return g

def ran():
    g = vat("con", None)
    nhan(g, (0, 0, .15), .40, .165, "#7e57b8"); nhan(g, (0, .02, .40), .30, .15, "#8d66c6"); nhan(g, (0, .03, .62), .19, .13, "#7e57b8")
    ong(g, [(0, .16, .68), (0, .12, .95), (0, -.02, 1.12)], [.13, .13, .14], "#8d66c6")
    d = vat("dau", None, g, (0, -.05, 1.34))
    cau(d, (0, 0, 0), (.34, .36, .28), "#8d66c6"); cau(d, (0, -.14, -.10), (.26, .25, .14), "#d9c6f2")
    for s in (-1, 1):
        cau(d, (s * .15, -.30, .07), (.085, .04, .095), "#ffd05a", 1.2); cau(d, (s * .15, -.335, .07), (.018, .02, .07), MUC, 0)
    ong(d, [(0, -.36, -.11), (0, -.56, -.17)], [.022, .016], "#ff5d6c", .5)
    for s in (-1, 1):
        ong(d, [(0, -.55, -.17), (s * .06, -.66, -.19)], [.015, .005], "#ff5d6c", .5)
    nhan(g, (0, .05, 1.10), .16, .05, "#ff7a6b", .3, r_=(.25, 0, 0)); return g

def ngua():
    g, d = khung("#b5623a", "#f0c9a0", chan="#8a4728")
    cau(d, (0, -.30, -.16), (.25, .27, .24), "#f0c9a0")
    for s in (-1, 1):
        cau(d, (s * .09, -.555, -.14), .04, MUC, 0)
    tai_nhon(d, .22, .28, "#b5623a", "#f0c9a0", .30)
    for i in range(7):
        a = -.7 + i * .36
        cau(d, (0, sin(a) * .40 + .02, cos(a) * .42), (.13, .15, .15), "#3a2018", .05)
    mat_mat(d, .21, -.36, .09)
    ong(g, cung((0, .36, .60), (0, .95, .60), (.20, .70, .05)), [.09, .13, .15, .15, .14, .12, .09, .06, .03], "#3a2018"); return g

def de():
    g, d = khung("#f2ead8", "#fffaf0", chan="#bfae92")
    for i in range(26):
        u, v = random.uniform(0, tau), random.uniform(-.6, .9)
        c = math.sqrt(1 - v * v); y = sin(u) * c
        if y > -.35: cau(g, (cos(u) * c * .43, y * .37, .52 + v * .47), .13, "#f2ead8")
    cau(d, (0, -.32, -.14), (.22, .18, .17), "#e6d3b8"); cau(d, (0, -.49, -.09), (.06, .04, .04), "#b06a6a")
    ong(d, [(0, -.38, -.28), (0, -.40, -.55)], [.09, .01], "#fffaf0")
    for s in (-1, 1):
        ong(d, cung((s * .20, 0, .34), (s * .45, .55, .80), (s * .68, .15, .08), 10), [.13 - .011 * i for i in range(11)], "#c9a46a")
        cau(d, (s * .50, -.02, -.02), (.19, .07, .09), "#e6d3b8", r_=(0, s * .5, 0))
    mat_mat(d, .19, -.38, .07); return g

def khi():
    g, d = khung("#8a5a34", "#eec79a")
    for s in (-1, 1):
        cau(d, (s * .50, .02, .02), (.16, .08, .19), "#8a5a34"); cau(d, (s * .52, -.04, .02), (.10, .05, .12), "#eec79a")
        cau(d, (s * .15, -.31, .07), (.21, .15, .21), "#eec79a")
    cau(d, (0, -.30, -.14), (.30, .20, .18), "#eec79a"); cau(d, (0, -.50, -.06), (.05, .03, .03), "#6a3b26")
    mat_mat(d, .15, -.45, .08)
    ong(d, [(-.14, -.475, -.17), (0, -.50, -.20), (.14, -.475, -.17)], [.014, .018, .014], "#6a3b26")
    D = cung((0, .38, .30), (1.05, .65, .10), (.95, .30, .85), 14) + cung((.95, .30, .85), (.85, .10, 1.25), (.62, .20, .95), 8)[1:]
    ong(g, D, [.06] * len(D), "#8a5a34")
    ong(g, [(-.33, -.20, .82), (0, -.44, .70), (.33, -.20, .82)], [.04, .04, .04], "#ffcf6a", .5); return g

def ga():
    g = vat("con", None)
    cau(g, (0, .03, .58), (.46, .48, .46), "#f6efe0"); cau(g, (0, -.25, .62), (.34, .28, .36), "#ffb347")
    for s in (-1, 1):
        ong(g, [(s * .18, -.02, .25), (s * .19, -.05, .04)], [.055, .05], "#ffb02e")
        for k in (-1, 0, 1):
            ong(g, [(s * .19, -.05, .04), (s * .19 + k * .11, -.26, .03)], [.038, .015], "#ffb02e")
        cau(g, (s * .43, .06, .60), (.10, .30, .24), "#e9b36a", r_=(-.25, 0, 0))
    d = vat("dau", None, g, (0, -.16, 1.18))
    cau(d, (0, 0, 0), (.33, .32, .34), "#f6efe0")
    for y, z, r in ((-.10, .36, .10), (.05, .41, .12), (.19, .34, .09)):
        cau(d, (0, y, z), (.06, r, r), "#e8413f", .2)
    ong(d, [(0, -.27, -.01), (0, -.50, -.07)], [.10, .008], "#ffb02e")
    cau(d, (0, -.28, -.19), (.07, .06, .12), "#e8413f", .2); mat_mat(d, .16, -.27, .06, .06)
    for i, h in enumerate(("#d9482f", "#2f8f6f", "#27466e", "#e9a13a", "#2f8f6f")):
        x = (i - 2) * .16
        ong(g, cung((x * .5, .42, .65), (x * 1.6, 1.05, 1.55 - abs(x)), (x * 2.4, 1.15, .55), 10), [.09, .10, .10, .10, .09, .085, .075, .06, .045, .03, .012], h)
    return g

def cho():
    g, d = khung("#d9a25c", "#fff1d6", chan="#c48a46")
    cau(d, (0, -.31, -.13), (.25, .23, .18), "#fff1d6"); cau(d, (0, -.54, -.07), (.09, .06, .065), MUC, 0)
    cau(d, (0, -.42, -.27), (.07, .05, .10), "#ff7a8a", .3)
    for s in (-1, 1):
        cau(d, (s * .46, -.02, .04), (.13, .12, .31), "#9a6230", r_=(0, -s * .45, 0))
    mat_mat(d, .19, -.38, .07)
    nhan(g, (0, -.03, .86), .34, .045, "#3f7bd6", .3); cau(g, (0, -.42, .80), .08, "#ffcf6a", .7)
    ong(g, cung((0, .36, .40), (0, .80, .60), (.10, .55, 1.05)), [.12, .12, .11, .11, .10, .09, .08, .06, .04], "#d9a25c"); return g

def heo():
    g, d = khung("#f4a3ae", "#ffd5da", chan="#e0808f")
    cau(g, (0, .02, .50), (.53, .45, .50), "#f4a3ae")
    cau(d, (0, -.40, -.09), (.21, .12, .16), "#f07f93")
    for s in (-1, 1):
        cau(d, (s * .08, -.515, -.09), (.038, .02, .06), "#8a2f45", 0)
        ong(d, [(s * .28, 0, .28), (s * .46, -.12, .55), (s * .52, -.24, .42)], [.14, .07, .012], "#f07f93")
    mat_mat(d, .21, -.37, .10)
    D = [(sin(i * .7) * .09 * (1 if i < 16 else .5), .46 + i * .012, .45 + cos(i * .7) * .09 + i * .008) for i in range(19)]
    ong(g, D, [.034] * len(D), "#f07f93"); return g

LAM = [chuot, trau, cop, meo, rong, ran, ngua, de, khi, ga, cho, heo]
CON = [f() for f in LAM]
DAU = [next((c for c in g.children if c.name.startswith("dau")), None) for g in CON]
# angle on the ring, clockwise from north (far from the camera): the Rat is at north
GOC = [tau * i / 12 for i in range(12)]
def cho_dung(i, R): return Vector((sin(GOC[i]) * R, cos(GOC[i]) * R, 0))
def quay_vao(p, tam=Vector((0, 0, 0))):
    v = tam - p; return math.atan2(v.x, -v.y)

# ---------------------------------------------------------------- scene
def la_sen(cha, p, R, h):
    n = 36
    V = [(0, 0, .02)] + [(cos(.22 + (tau - .44) * i / n) * R, sin(.22 + (tau - .44) * i / n) * R, .06 + .02 * sin(i * 1.7)) for i in range(n + 1)]
    me = luoi(V, [(0, i + 1, i + 2) for i in range(n)]); me.materials.append(mat(h, .08, .5))
    return vat("la", me, cha, p, (0, 0, random.uniform(0, tau)))

BE = [la_sen(None, (0, 0, 0), .92, "#1f7a5c") for _ in range(12)]
LA_PHU = []
for i in range(46):
    a, r = random.uniform(0, tau), random.uniform(7.2, 17)
    LA_PHU.append(la_sen(None, (sin(a) * r, cos(a) * r, -.01), random.uniform(.3, .9), random.choice(("#17594d", "#1f6a52", "#144a44"))))

def canh_hoa(dai, rong_, h, sang):
    V, F = [], []; n, m = 10, 6
    for i in range(n + 1):
        u = i / n; w = rong_ * sin(pi * min(1, u * .92 + .06)) * (1 - u ** 4)
        for j in range(m + 1):
            v = j / m * 2 - 1
            V.append((v * w, u * dai, (u * u * .45 + v * v * .22 * sin(pi * u)) * dai * .5))
    for i in range(n):
        for j in range(m):
            a = i * (m + 1) + j; F.append((a, a + 1, a + m + 2, a + m + 1))
    me = luoi(V, F); me.materials.append(mat(h, sang, .45)); return me

NGOAI, TRONG = canh_hoa(1.55, .42, "#ff7aa8", .35), canh_hoa(1.15, .34, "#ffc2d6", .45)
SEN = vat("sen", None)
CANH = []
for i in range(12):
    t = vat("ct", None, SEN, (0, 0, .05), (0, 0, tau * i / 12))
    CANH.append((vat("cn", NGOAI, t, (0, .28, 0)), 0))
    t = vat("ct", None, SEN, (0, 0, .12), (0, 0, tau * (i + .5) / 12))
    CANH.append((vat("cn", TRONG, t, (0, .20, 0)), 1))
cau(SEN, (0, 0, .14), (.36, .36, .14), "#ffcf6a", .8)

def sao_luoi(R, r, day):
    n = 8; V = [(0, -day, 0), (0, day, 0)]
    for i in range(n * 2):
        a = pi * i / n; k = R if i % 2 == 0 else r
        V.append((sin(a) * k, 0, cos(a) * k))
    F = []
    for i in range(n * 2):
        a, b = 2 + i, 2 + (i + 1) % (n * 2); F += [(0, a, b), (1, b, a)]
    return luoi(V, F, False)

SAO = vat("sao", None)
me = sao_luoi(.46, .17, .14); me.materials.append(mat("#ffd86a", 6.0)); SAO_M = vat("saom", me, SAO)
cau(SAO, (0, 0, 0), .15, "#fff6d0", 12)

def den_diem(p, h, e, r=.3, cha=None):
    l = bpy.data.lights.new("p", "POINT"); l.color = lin(h); l.energy = e; l.shadow_soft_size = r
    o = bpy.data.objects.new("p", l); S.collection.objects.link(o); o.location = p; o.parent = cha; return o
DEN_SAO = den_diem((0, -.3, 0), "#ffcf6a", 140, .4, SAO)

def den_mat(h, e, rx, rz):
    l = bpy.data.lights.new("s", "SUN"); l.color = lin(h); l.energy = e; l.angle = .2
    o = bpy.data.objects.new("s", l); S.collection.objects.link(o); o.rotation_euler = (rx, 0, rz); return o
CHINH = den_mat("#b9c8ff", 1.6, .85, -.5)
PHU = den_mat("#ff8ad0", .7, 1.2, 2.3)

# sky and water
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
tc = nt.nodes.new("ShaderNodeTexCoord"); tach = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"], tach.inputs[0])
dai = nt.nodes.new("ShaderNodeValToRGB"); dai.color_ramp.elements[0].position = 0.0; dai.color_ramp.elements[1].position = .38
nt.links.new(tach.outputs["Z"], dai.inputs[0])
bg = nt.nodes.new("ShaderNodeBackground"); nt.links.new(dai.outputs[0], bg.inputs[0])
ra = nt.nodes.new("ShaderNodeOutputWorld"); nt.links.new(bg.outputs[0], ra.inputs[0])

NUOC = bpy.data.materials.new("nuoc"); NUOC.use_nodes = True
nt2 = NUOC.node_tree; pb = nt2.nodes["Principled BSDF"]
pb.inputs["Base Color"].default_value = (*lin("#0d2742"), 1); pb.inputs["Roughness"].default_value = .07; pb.inputs["Metallic"].default_value = .55
toa = nt2.nodes.new("ShaderNodeTexCoord"); xa = nt2.nodes.new("ShaderNodeMapping"); nt2.links.new(toa.outputs["Object"], xa.inputs[0])
nz = nt2.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.1; nz.inputs["Detail"].default_value = 2; nt2.links.new(xa.outputs[0], nz.inputs["Vector"])
bump = nt2.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = .16; bump.inputs["Distance"].default_value = .6
nt2.links.new(nz.outputs["Fac"], bump.inputs["Height"]); nt2.links.new(bump.outputs[0], pb.inputs["Normal"])
me = luoi([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)], False); me.materials.append(NUOC); vat("ho", me, None, (0, 0, -.04))

# distant mountains, moon, stars, lanterns
for i in range(26):
    a = -1.9 + i * .152 + random.uniform(-.05, .05); r = random.uniform(52, 66); c = random.uniform(5, 13)
    V = [(cos(tau * k / 14) * c * 1.5, sin(tau * k / 14) * c * 1.5, 0) for k in range(14)] + [(random.uniform(-1, 1), 0, c)]
    me = luoi(V, [(k, (k + 1) % 14, 14) for k in range(14)]); me.materials.append(mat("#101a3a", .35, 1, ten="nui"))
    vat("nui", me, None, (sin(a) * r, cos(a) * r, -.5))
TRANG_M = mat("#fff0c0", 2.6, ten="trang")
TRANG = cau(None, (7.5, 40, 12), 3.2, "#fff0c0", m=TRANG_M)
SAO_TROI = []
SM = mat("#dfe8ff", 3.0, ten="saotroi")
for i in range(230):
    a, z = random.uniform(-2.2, 2.2), random.uniform(3, 34); r = 70
    SAO_TROI.append(cau(None, (sin(a) * r, cos(a) * r, z), random.uniform(.05, .13), "#dfe8ff", m=SM))
LONG = []
LM = [mat(h, 3.0) for h in ("#ff7a4a", "#ffb04a", "#ff6a7a")]
for i in range(70):
    a, r = random.uniform(-2.4, 2.4), random.uniform(9, 30)
    o = cau(None, (sin(a) * r, cos(a) * r, -3), (.16, .16, .21), "#ff7a4a", m=random.choice(LM))
    LONG.append((o, sin(a) * r, cos(a) * r, random.uniform(0, 1), random.uniform(.5, 1.1)))
DOM = []
DM = mat("#9dffd9", 1.6, ten="dom")
for i in range(60):
    o = cau(None, (0, 0, -3), .016, "#9dffd9", m=DM)
    DOM.append((o, random.uniform(0, tau), random.uniform(1.5, 8), random.uniform(.2, 2.4), random.uniform(0, 9)))

# shards, shock rings, dust rays
MANH = []
me = luoi([(0, 0, .42), (.17, 0, 0), (0, .12, 0), (-.17, 0, 0), (0, -.12, 0), (0, 0, -.30)],
          [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], False)
me.materials.append(mat("#ffd86a", 7.0))
for i in range(12):
    o = vat("manh", me); MANH.append(o); den_diem((0, 0, 0), "#ffcf6a", 25, .2, o)
SONG = []
SGM = mat("#bfefff", .9, ten="song")
for i in range(4):
    g = nhan(None, (0, 0, .03), 1.0, .012, "#bfefff", 2.0); SONG.append(g)
BUI = []
BM = mat("#fff0b0", 9.0, ten="bui")
for i in range(220):
    o = cau(None, (0, 0, -3), .035, "#fff0b0", m=BM)
    v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(.05, 1))).normalized() * random.uniform(2, 9)
    BUI.append((o, v))

cam = bpy.data.cameras.new("m"); MAY = bpy.data.objects.new("m", cam); S.collection.objects.link(MAY); S.camera = MAY

# ---------------------------------------------------------------- animation
def kep(x): return max(0.0, min(1.0, x))
def muot(a, b, t):
    u = kep((t - a) / (b - a)); return u * u * (3 - 2 * u)
def tron(a, b, u): return a + (b - a) * u
def tron_v(a, b, u): return Vector(a).lerp(Vector(b), u)
def moc(t, L):
    """smooth interpolation over keys [(second, values...)]"""
    if t <= L[0][0]: return L[0][1:]
    for p, q in zip(L, L[1:]):
        if t <= q[0]:
            u = muot(p[0], q[0], t); return tuple(tron_v(a, b, u) if isinstance(a, tuple) else tron(a, b, u) for a, b in zip(p[1:], q[1:]))
    return L[-1][1:]

def troi(t):
    dem1, dem2 = "#10173a", "#04081c"
    T = [(0, "#3a3566", "#0b1234"), (2.2, "#8a5a7a", "#1a2456"), (5.0, "#ffb26a", "#4a6ab0"), (6.9, "#ffc98a", "#6a9ad8"),
         (7.0, "#2a2f66", "#070c26"), (22.9, "#2a2f66", "#070c26"), (23.0, "#ffffff", "#ffe2a0"), (23.9, "#6a1c3a", "#12061c"),
         (29.4, "#4a1a3c", "#0a061a"), (29.6, dem1, dem2), (39, dem1, dem2)]
    for p, q in zip(T, T[1:]):
        if t <= q[0]:
            u = kep((t - p[0]) / (q[0] - p[0])); break
    else:
        p = q = T[-1]; u = 0
    for k, e in ((1, dai.color_ramp.elements[0]), (2, dai.color_ramp.elements[1])):
        a, b = lin(p[k]), lin(q[k]); e.color = (*[tron(x, y, u) for x, y in zip(a, b)], 1)

def dat_may(p, nhin, ong_kinh):
    p, nhin = Vector(p), Vector(nhin)
    MAY.location = p; MAY.rotation_euler = (nhin - p).to_track_quat("-Z", "Y").to_euler(); cam.lens = ong_kinh

R1, R2 = 4.6, 8.2
CHUYEN = [(8.0 + .62 * k, (k + 1) % 12) for k in range(12)]   # when the star seed reaches each animal, starting with the Rat next door

def tay(i): return cho_dung(i, R1 - .62) + Vector((0, 0, 1.05))

def dien(t):
    troi(t)
    day = t >= 29.5
    # central lotus: opens at the start, closes at night, scatters when the seed breaks
    mo = moc(t, [(0, .05), (1.2, .12), (4.0, 1.0), (7.0, 1.0), (7.01, .55), (23, .55), (24.2, 1.0), (39, 1.0)])[0]
    for o, lop in CANH:
        goc = tron(1.42, .30 + .42 * lop, mo)
        o.rotation_euler = (goc, 0, 0)
    SEN.scale = (1, 1, 1)
    # star seed (before breaking)
    p, s, sang = Vector((0, 0, .6)), 1.0, 140
    if t < 7:
        u = muot(2.2, 6.8, t); p = Vector((0, 0, .65 + 3.9 * u)); s = .7 + 2.1 * u; sang = 140 + 1500 * u
    elif t < 16.4:
        truoc, nguon = 7.0, 0
        p = tay(0)
        for k, (gio, i) in enumerate(CHUYEN):
            if t >= gio - .50:
                u = muot(gio - .50, gio, t); a = tay((i - 1) % 12); b = tay(i)
                p = a.lerp(b, u) + Vector((0, 0, 1.1 * sin(pi * u)))
        s = .72; sang = 110
    elif t < 23:
        p = Vector(moc(t, [(16.4, tuple(tay(0))), (18.2, (0, .5, 3.6)), (20.6, (0, 0, 3.9)), (21.4, (.12, 0, 3.8)), (23.0, (0, 0, .15))])[0])
        if t > 21.4: u = kep((t - 21.4) / 1.6); p = Vector((0, 0, tron(3.8, .15, u * u)))
        s = tron(.72, 1.25, muot(16.4, 19, t)); sang = 260
    SAO.location = p + Vector((0, 0, sin(t * 2.6) * .06)); SAO.rotation_euler = (0, t * 1.4, 0)
    SAO.scale = (s, s, s); DEN_SAO.data.energy = sang
    an = t >= 23
    for o in [SAO_M, DEN_SAO] + [c for c in SAO.children]: o.hide_render = an
    # twelve zodiac animals
    for i, g in enumerate(CON):
        d = DAU[i]
        hien = t >= 7
        for o in [g] + list(g.children_recursive): o.hide_render = not hien
        BE[i].hide_render = not hien
        if not day:
            q = cho_dung(i, R1); xoay = quay_vao(q); nhay = 0.0; cui = 0.0
            for gio, j in CHUYEN:
                if j == i and 0 <= t - gio < .42: nhay = .42 * sin(pi * (t - gio) / .42)
            if i == 0 and 7.3 <= t < 7.7: nhay = .3 * sin(pi * (t - 7.3) / .4)
            z = .09 + nhay + .025 * sin(t * 2.3 + i)
            nhin = muot(17.0, 18.0, t) * (1 - muot(22.0, 22.6, t))
            cui = -.34 * nhin          # looking up at the star seed
            if t >= 23:
                u = kep((t - 23 - .12) / 2.6); q = cho_dung(i, tron(R1, 7.4, 1 - (1 - u) ** 2)); z = .09 + 2.6 * sin(pi * min(1, u * 1.15)) * (1 - u * .3); xoay += u * tau * (1 if i % 2 else -1)
                if u >= .87: z = .09
                cui = .3 * sin(u * pi)
        else:
            q = cho_dung(i, R2); xoay = quay_vao(q) + (.55 if i % 2 else -.55) * (1 - (muot(36.0, 37.2, t) if i == 0 else 0))
            z = .09 + .012 * sin(t * 1.4 + i)
            cui = .42 if i else tron(.42, -.12, muot(36.2, 37.4, t))
        g.location = (q.x, q.y, z); g.rotation_euler = (0, 0, xoay); g.scale = (.92, .92, .92)
        if d: d.rotation_euler = (cui, 0, 0 if day else .12 * sin(t * 1.3 + i * 2))
        BE[i].location = (q.x, q.y, 0)
    # shards
    for i, o in enumerate(MANH):
        hien = t >= 23
        o.hide_render = not hien
        for c in o.children: c.hide_render = not hien
        if not day:
            u = kep((t - 23) / 3.2); v = 1 - (1 - u) ** 3
            o.location = cho_dung(i, .2 + 5.6 * v) * 1 + Vector((0, 0, .4 + 3.3 * sin(pi * min(1, v * .9)) + (i % 3) * .25))
        else:
            o.location = cho_dung(i, R2) + Vector((0, 0, 2.15 + .12 * sin(t * 2 + i)))
            if i == 0: o.location.z = tron(2.15, 1.95, muot(36.0, 38, t))
        o.rotation_euler = (.4 * sin(t * 1.7 + i), .3 * sin(t + i * 2), t * 1.5 + i)
        o.scale = (.8, .8, .8)
    for k, g in enumerate(SONG):
        a = (t - 23 - k * .35) / 2.4
        hien = 0 <= a <= 1
        for o in g.children_recursive: o.hide_render = not hien
        r = .3 + 11 * a ** .7 if hien else 1
        g.scale = (r, r, max(.05, 1 - a) if hien else 1)
    for o, v in BUI:
        a = t - 23
        hien = 0 <= a <= 2.6
        o.hide_render = not hien
        if hien:
            o.location = Vector((0, 0, .3)) + v * (1 - math.exp(-a * 1.6)) / 1.0 + Vector((0, 0, -1.1 * a * a))
            k = max(.05, 1 - a / 2.6); o.scale = (.035 * k, .035 * k, .035 * k)
    # night sky
    dem = t >= 7
    for o in SAO_TROI: o.hide_render = t < 7 or 23 <= t < 23.6
    TRANG.hide_render = not (7 <= t < 23)
    k = moc(t, [(7, .65), (16.4, .65), (20.0, 1.25), (23, 1.25)])[0]
    TRANG.scale = (3.2 * k, 3.2 * k, 3.2 * k)
    for o, x, y, pha, v in LONG:
        a = t - 15.5 - pha * 4
        o.hide_render = not (0 < a and t < 23)
        o.location = (x + sin(t + pha * 9) * .3, y, .3 + max(0, a) * v)
    for o, a, r, z, pha in DOM:
        o.hide_render = not dem
        o.location = (sin(a + t * .06) * r + sin(t * .9 + pha) * .3, cos(a + t * .06) * r, z + sin(t * 1.1 + pha) * .25)
    CHINH.data.energy = moc(t, [(0, .9), (5, 2.6), (6.99, 2.8), (7, 1.5), (22.9, 1.5), (23, 3.5), (24.5, 1.2), (29.5, .9), (39, .9)])[0]
    CHINH.data.color = lin("#ffd9a8" if t < 7 else "#b9c8ff")
    PHU.data.color = lin("#ff5a6a" if 23 <= t < 29.5 else "#ff8ad0")
    # camera
    if t < 7:
        p, n, o = moc(t, [(0, (0, -4.6, 3.6), (0, 0, .4), 42), (2.4, (0, -5.6, 3.0), (0, 0, .7), 40), (6.99, (0, -11.5, 2.2), (0, 0, 3.6), 32)])
    elif t < 16.4:
        a = tron(-.42, .42, muot(7, 16.4, t)); r = tron(13.6, 12.4, muot(7, 16.4, t))
        p, n, o = (sin(a) * r, -cos(a) * r, 6.6), (0, -.3, .7), 36
    elif t < 23:
        p, n, o = moc(t, [(16.4, (0, -13.5, 2.0), (0, 0, 2.2), 34), (20.8, (0, -11.0, 1.5), (0, 2, 3.9), 33), (23, (0, -8.0, 2.6), (0, 0, .9), 36)])
    elif t < 29.5:
        rung = math.exp(-(t - 23) * 1.8) * .35
        p, n, o = moc(t, [(23, (0, -9.0, 4.2), (0, 0, .8), 30), (26.0, (0, -13.5, 9.5), (0, 0, .5), 30), (29.5, (0, -15.0, 11.5), (0, 0, .3), 32)])
        p = Vector(p) + Vector((sin(t * 71) * rung, 0, cos(t * 57) * rung))
    else:
        q = cho_dung(0, R2)
        p, n, o = moc(t, [(29.5, (0, -16.5, 17.5), (0, -.4, 0), 36), (33.8, (0, -14.0, 15.0), (0, .4, 0), 36),
                          (37.4, (q.x, q.y - 6.2, 2.5), (q.x, q.y, 1.15), 48), (39, (q.x, q.y - 5.6, 2.3), (q.x, q.y, 1.15), 50)])
    dat_may(p, n, o)

def chup(i):
    dien(i / FPS); S.render.filepath = os.path.join(RA, f"k{i:04d}.png"); bpy.ops.render.render(write_still=True)

N = int(DAI * FPS)
if len(argv) > 1 and "," in argv[1] or len(argv) == 2:
    for x in argv[1].split(","):
        chup(int(x))
else:
    a, b = (int(argv[1]), int(argv[2])) if len(argv) > 2 else (0, N)
    for i in range(a, b):
        if not os.path.exists(os.path.join(RA, f"k{i:04d}.png")): chup(i)
print("XONG")
