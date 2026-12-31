"""The story's opening film, made in Blender (EEVEE): the lotus pond, the twelve zodiac animals passing the star seed, the seed breaking.
   Run:  D:/Blender/blender.exe -b --factory-startup --python blender3d/opening.py -- <image dir> [frame,frame,... | first last]
   Timings (seconds) match the subtitles in web/opening.js: 0 star seed becomes a sun · 7 passing around · 16.5 full moon · 23 breaking · 29.5 banished to earth · 35.5 the Rat."""
import bpy, sys, os, math, random
from math import sin, cos, pi, tau
from mathutils import Vector, Matrix

FPS, LENGTHS = 24, 39.0
argv = sys.argv[sys.argv.index("--") + 1:]
ARENA_R = os.path.abspath(argv[0]); os.makedirs(ARENA_R, exist_ok=True)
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
def eye2(h, glow2=0.0, eyesShut=.6, gold2=0.0, name_=None):
    k = name_ or (h, glow2, eyesShut, gold2)
    if k not in _M:
        m = bpy.data.materials.new(str(k)); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Roughness"].default_value = eyesShut; b.inputs["Metallic"].default_value = gold2
        b.inputs["Emission Color"].default_value = (*lin(h), 1); b.inputs["Emission Strength"].default_value = glow2
        _M[k] = m
    return _M[k]

def object_(name_, me, parent_=None, p=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), m=None):
    o = bpy.data.objects.new(name_, me); S.collection.objects.link(o)
    o.parent = parent_; o.location = p; o.rotation_euler = r; o.scale = s
    if m is not None:
        if not me.materials: me.materials.append(m)
        o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    return o

def mesh_grid(verts, faces, smoothStep=True):
    me = bpy.data.meshes.new("l"); me.from_pydata(verts, [], faces); me.update()
    if smoothStep:
        for f in me.polygons: f.use_smooth = True
    return me

def _bridge(n=24, k=16):
    V = [(0, 0, 1)] + [(sin(pi * j / k) * cos(tau * i / n), sin(pi * j / k) * sin(tau * i / n), cos(pi * j / k)) for j in range(1, k) for i in range(n)] + [(0, 0, -1)]
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(k - 2):
        a, b = 1 + j * n, 1 + (j + 1) * n
        F += [(a + i, b + i, b + (i + 1) % n, a + (i + 1) % n) for i in range(n)]
    a, c = 1 + (k - 2) * n, len(V) - 1
    F += [(a + (i + 1) % n, a + i, c) for i in range(n)]
    return mesh_grid(V, F)
BRIDGE = None

def ball2(parent_, p, r, h, glow2=.12, radial_=(0, 0, 0), m=None):
    global BRIDGE
    if BRIDGE is None: BRIDGE = _bridge(); BRIDGE.materials.append(eye2("#ffffff"))
    s = r if isinstance(r, (tuple, list)) else (r, r, r)
    return object_("c", BRIDGE, parent_, p, radial_, s, m or eye2(h, glow2))

def pipe(parent_, D, R, h, glow2=.12, n=10, m=None):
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
    me = mesh_grid(V, F); me.materials.append(m or eye2(h, glow2))
    o = object_("o", me, parent_)
    for d, r in ((D[0], R[0]), (D[-1], R[-1])):
        if r > .02: ball2(parent_, d, r, h, glow2, m=m)
    return o

def accept_(parent_, p, R, r, h, glow2=.1, radial_=(0, 0, 0), reflect_=1.0):
    n = 40
    D = [(R * cos(tau * reflect_ * i / n), R * sin(tau * reflect_ * i / n), 0) for i in range(n + 1)]
    g = object_("g", None, parent_, p, radial_)
    pipe(g, D, [r] * len(D), h, glow2, 8)
    return g

def arcPoint(a, b, c, n=8):
    a, b, c = Vector(a), Vector(b), Vector(c)
    return [a.lerp(b, i / n).lerp(b.lerp(c, i / n), i / n) for i in range(n + 1)]

# ---------------------------------------------------------------- twelve zodiac animals (facing -y, feet at z = 0)
INK = "#1a1420"
def cool_face(g, x, y, z, r=.075):
    for s in (-1, 1):
        ball2(g, (s * x, y, z), (r, r * .6, r * 1.15), INK, 0)
        ball2(g, (s * x - .025, y - r * .6, z + .03), r * .3, "#ffffff", 1.2)

def camFrame(body2, flare, head2=None, leg=None, arm2=True):
    """shared body and head; returns (root, head)"""
    g = object_("animal", None)
    ball2(g, (0, 0, .52), (.46, .40, .50), body2)
    ball2(g, (0, -.25, .46), (.28, .19, .32), flare)
    for s in (-1, 1):
        ball2(g, (s * .24, -.20, .10), (.17, .24, .11), leg or body2)
        if arm2: pipe(g, [(s * .38, -.05, .72), (s * .46, -.24, .50)], [.11, .10], leg or body2)
    d = object_("rooster2", None, g, (0, -.03, 1.24))
    ball2(d, (0, 0, 0), (.48, .43, .42), head2 or body2)
    return g, d

def pointed_ear(d, x, z, h, indoors, high_=.34):
    for s in (-1, 1):
        pipe(d, [(s * x, .02, z), (s * (x + .08), .02, z + high_)], [.15, .012], h)
        pipe(d, [(s * x, -.07, z + .03), (s * (x + .06), -.06, z + high_ * .72)], [.085, .008], indoors)

def rat2():
    g, d = camFrame("#b08a68", "#f3e3cd")
    for s in (-1, 1):
        ball2(d, (s * .40, .05, .33), (.25, .07, .25), "#b08a68"); ball2(d, (s * .40, -.01, .33), (.17, .04, .17), "#f4a9a8")
    ball2(d, (0, -.36, -.10), (.22, .18, .16), "#f3e3cd"); ball2(d, (0, -.54, -.07), .065, "#f08890", .3)
    cool_face(d, .19, -.38, .06)
    pipe(g, arcPoint((0, .35, .30), (.95, .75, .05), (.75, -.20, .55), 12), [.06 - .004 * i for i in range(13)], "#f4a9a8")
    pipe(g, [(-.40, -.12, .78), (.36, -.34, .42)], [.035, .035], "#d64545"); return g

def buffalo():
    g, d = camFrame("#6d5a57", "#b9a49b", leg="#554442")
    ball2(d, (0, -.30, -.15), (.33, .24, .21), "#d9c3b4")
    for s in (-1, 1):
        ball2(d, (s * .12, -.52, -.13), .045, INK, 0)
        pipe(d, arcPoint((s * .30, 0, .27), (s * .85, 0, .35), (s * .62, 0, .72)), [.12, .11, .10, .09, .08, .065, .05, .03, .012], "#f1e4c3", .3)
        ball2(d, (s * .52, .02, .05), (.20, .07, .10), "#6d5a57", radial_=(0, s * .4, 0))
    cool_face(d, .20, -.37, .09); accept_(g, (0, -.05, .84), .36, .035, "#ffcf6a", .5); ball2(g, (0, -.42, .80), .09, "#ffcf6a", .7); return g

def tiger2():
    g, d = camFrame("#f09a3e", "#fff1d6")
    for s in (-1, 1):
        ball2(d, (s * .34, 0, .32), (.16, .09, .16), "#f09a3e"); ball2(d, (s * .34, -.06, .32), (.09, .05, .09), "#fff1d6")
        ball2(d, (s * .12, -.34, -.14), (.17, .14, .12), "#fff1d6")
        for k in range(2):
            pipe(d, [(s * .50, -.05 - .02 * k, .02 - .16 * k), (s * .36, -.29, .00 - .14 * k)], [.035, .006], INK, 0)
        for z in (.72, .52, .32):
            pipe(g, [(s * .455, .06, z + .06), (s * .41, -.17, z)], [.042, .008], INK, 0)
    for x in (-.13, 0, .13):
        pipe(d, [(x, -.33, .30), (x * .8, -.40, .17)], [.035, .006], INK, 0)
    ball2(d, (0, -.47, -.08), (.07, .05, .05), "#b05050"); cool_face(d, .19, -.39, .05)
    pipe(g, arcPoint((0, .36, .35), (.85, .75, .20), (.70, .25, 1.05)), [.10, .095, .09, .09, .085, .085, .08, .08, .08], "#f09a3e"); return g

def cat2():
    g, d = camFrame("#2b2540", "#3b3458")
    pointed_ear(d, .25, .26, "#2b2540", "#e254e8")
    gold_eye = "#8fffe4"
    for s in (-1, 1):
        ball2(d, (s * .19, -.385, .04), (.105, .05, .12), gold_eye, 2.0); ball2(d, (s * .19, -.43, .04), (.022, .02, .085), INK, 0)
        for k in (-1, 1):
            pipe(d, [(s * .16, -.43, -.13 + k * .02), (s * .62, -.36, -.10 + k * .09)], [.008, .004], "#e9e2ff", .5)
    ball2(d, (0, -.44, -.09), (.05, .04, .035), "#ff9bb0", .3)
    pipe(g, arcPoint((0, .35, .25), (.90, .60, .45), (.55, .15, 1.20), 12), [.10] * 13, "#2b2540")
    for i in range(5):
        a = (i - 2) * .55
        ball2(g, (sin(a) * .13, -.45, .80 + cos(a) * .09), (.055, .03, .12), "#ff86c8", .9, radial_=(0, a, 0))
    return g

def dragon_():
    g, d = camFrame("#2fbf98", "#ffe7a0")
    ball2(d, (0, -.33, -.10), (.30, .25, .18), "#49d3ac")
    for s in (-1, 1):
        ball2(d, (s * .11, -.55, -.05), .045, INK, 0)
        pipe(d, [(s * .20, .05, .33), (s * .34, .10, .62), (s * .30, .14, .82)], [.07, .05, .012], "#ffd05a", .5)
        pipe(d, [(s * .33, .10, .60), (s * .52, .10, .68)], [.04, .008], "#ffd05a", .5)
        pipe(d, arcPoint((s * .22, -.50, -.12), (s * .70, -.55, .05), (s * .76, -.25, .28)), [.02] * 8 + [.006], "#ffe7a0", .8)
        ball2(d, (s * .46, .05, .04), (.14, .05, .20), "#ff8a5c", radial_=(0, s * .7, 0))
    cool_face(d, .19, -.37, .10)
    for i in range(4):
        ball2(d, (0, .12 + i * .09, .44 - i * .11), (.05, .09, .09), "#ff8a5c", .2)
    pipe(g, arcPoint((0, .35, .30), (1.05, .70, .00), (.95, -.10, .65), 12), [.16 - .011 * i for i in range(13)], "#2fbf98")
    ball2(g, (.95, -.11, .68), (.10, .06, .16), "#ff8a5c", .3); return g

def snake2():
    g = object_("animal", None)
    accept_(g, (0, 0, .15), .40, .165, "#7e57b8"); accept_(g, (0, .02, .40), .30, .15, "#8d66c6"); accept_(g, (0, .03, .62), .19, .13, "#7e57b8")
    pipe(g, [(0, .16, .68), (0, .12, .95), (0, -.02, 1.12)], [.13, .13, .14], "#8d66c6")
    d = object_("rooster2", None, g, (0, -.05, 1.34))
    ball2(d, (0, 0, 0), (.34, .36, .28), "#8d66c6"); ball2(d, (0, -.14, -.10), (.26, .25, .14), "#d9c6f2")
    for s in (-1, 1):
        ball2(d, (s * .15, -.30, .07), (.085, .04, .095), "#ffd05a", 1.2); ball2(d, (s * .15, -.335, .07), (.018, .02, .07), INK, 0)
    pipe(d, [(0, -.36, -.11), (0, -.56, -.17)], [.022, .016], "#ff5d6c", .5)
    for s in (-1, 1):
        pipe(d, [(0, -.55, -.17), (s * .06, -.66, -.19)], [.015, .005], "#ff5d6c", .5)
    accept_(g, (0, .05, 1.10), .16, .05, "#ff7a6b", .3, radial_=(.25, 0, 0)); return g

def supine():
    g, d = camFrame("#b5623a", "#f0c9a0", leg="#8a4728")
    ball2(d, (0, -.30, -.16), (.25, .27, .24), "#f0c9a0")
    for s in (-1, 1):
        ball2(d, (s * .09, -.555, -.14), .04, INK, 0)
    pointed_ear(d, .22, .28, "#b5623a", "#f0c9a0", .30)
    for i in range(7):
        a = -.7 + i * .36
        ball2(d, (0, sin(a) * .40 + .02, cos(a) * .42), (.13, .15, .15), "#3a2018", .05)
    cool_face(d, .21, -.36, .09)
    pipe(g, arcPoint((0, .36, .60), (0, .95, .60), (.20, .70, .05)), [.09, .13, .15, .15, .14, .12, .09, .06, .03], "#3a2018"); return g

def goat2():
    g, d = camFrame("#f2ead8", "#fffaf0", leg="#bfae92")
    for i in range(26):
        u, v = random.uniform(0, tau), random.uniform(-.6, .9)
        c = math.sqrt(1 - v * v); y = sin(u) * c
        if y > -.35: ball2(g, (cos(u) * c * .43, y * .37, .52 + v * .47), .13, "#f2ead8")
    ball2(d, (0, -.32, -.14), (.22, .18, .17), "#e6d3b8"); ball2(d, (0, -.49, -.09), (.06, .04, .04), "#b06a6a")
    pipe(d, [(0, -.38, -.28), (0, -.40, -.55)], [.09, .01], "#fffaf0")
    for s in (-1, 1):
        pipe(d, arcPoint((s * .20, 0, .34), (s * .45, .55, .80), (s * .68, .15, .08), 10), [.13 - .011 * i for i in range(11)], "#c9a46a")
        ball2(d, (s * .50, -.02, -.02), (.19, .07, .09), "#e6d3b8", radial_=(0, s * .5, 0))
    cool_face(d, .19, -.38, .07); return g

def aura():
    g, d = camFrame("#8a5a34", "#eec79a")
    for s in (-1, 1):
        ball2(d, (s * .50, .02, .02), (.16, .08, .19), "#8a5a34"); ball2(d, (s * .52, -.04, .02), (.10, .05, .12), "#eec79a")
        ball2(d, (s * .15, -.31, .07), (.21, .15, .21), "#eec79a")
    ball2(d, (0, -.30, -.14), (.30, .20, .18), "#eec79a"); ball2(d, (0, -.50, -.06), (.05, .03, .03), "#6a3b26")
    cool_face(d, .15, -.45, .08)
    pipe(d, [(-.14, -.475, -.17), (0, -.50, -.20), (.14, -.475, -.17)], [.014, .018, .014], "#6a3b26")
    D = arcPoint((0, .38, .30), (1.05, .65, .10), (.95, .30, .85), 14) + arcPoint((.95, .30, .85), (.85, .10, 1.25), (.62, .20, .95), 8)[1:]
    pipe(g, D, [.06] * len(D), "#8a5a34")
    pipe(g, [(-.33, -.20, .82), (0, -.44, .70), (.33, -.20, .82)], [.04, .04, .04], "#ffcf6a", .5); return g

def chicken():
    g = object_("animal", None)
    ball2(g, (0, .03, .58), (.46, .48, .46), "#f6efe0"); ball2(g, (0, -.25, .62), (.34, .28, .36), "#ffb347")
    for s in (-1, 1):
        pipe(g, [(s * .18, -.02, .25), (s * .19, -.05, .04)], [.055, .05], "#ffb02e")
        for k in (-1, 0, 1):
            pipe(g, [(s * .19, -.05, .04), (s * .19 + k * .11, -.26, .03)], [.038, .015], "#ffb02e")
        ball2(g, (s * .43, .06, .60), (.10, .30, .24), "#e9b36a", radial_=(-.25, 0, 0))
    d = object_("rooster2", None, g, (0, -.16, 1.18))
    ball2(d, (0, 0, 0), (.33, .32, .34), "#f6efe0")
    for y, z, r in ((-.10, .36, .10), (.05, .41, .12), (.19, .34, .09)):
        ball2(d, (0, y, z), (.06, r, r), "#e8413f", .2)
    pipe(d, [(0, -.27, -.01), (0, -.50, -.07)], [.10, .008], "#ffb02e")
    ball2(d, (0, -.28, -.19), (.07, .06, .12), "#e8413f", .2); cool_face(d, .16, -.27, .06, .06)
    for i, h in enumerate(("#d9482f", "#2f8f6f", "#27466e", "#e9a13a", "#2f8f6f")):
        x = (i - 2) * .16
        pipe(g, arcPoint((x * .5, .42, .65), (x * 1.6, 1.05, 1.55 - abs(x)), (x * 2.4, 1.15, .55), 10), [.09, .10, .10, .10, .09, .085, .075, .06, .045, .03, .012], h)
    return g

def slot_():
    g, d = camFrame("#d9a25c", "#fff1d6", leg="#c48a46")
    ball2(d, (0, -.31, -.13), (.25, .23, .18), "#fff1d6"); ball2(d, (0, -.54, -.07), (.09, .06, .065), INK, 0)
    ball2(d, (0, -.42, -.27), (.07, .05, .10), "#ff7a8a", .3)
    for s in (-1, 1):
        ball2(d, (s * .46, -.02, .04), (.13, .12, .31), "#9a6230", radial_=(0, -s * .45, 0))
    cool_face(d, .19, -.38, .07)
    accept_(g, (0, -.03, .86), .34, .045, "#3f7bd6", .3); ball2(g, (0, -.42, .80), .08, "#ffcf6a", .7)
    pipe(g, arcPoint((0, .36, .40), (0, .80, .60), (.10, .55, 1.05)), [.12, .12, .11, .11, .10, .09, .08, .06, .04], "#d9a25c"); return g

def pig2():
    g, d = camFrame("#f4a3ae", "#ffd5da", leg="#e0808f")
    ball2(g, (0, .02, .50), (.53, .45, .50), "#f4a3ae")
    ball2(d, (0, -.40, -.09), (.21, .12, .16), "#f07f93")
    for s in (-1, 1):
        ball2(d, (s * .08, -.515, -.09), (.038, .02, .06), "#8a2f45", 0)
        pipe(d, [(s * .28, 0, .28), (s * .46, -.12, .55), (s * .52, -.24, .42)], [.14, .07, .012], "#f07f93")
    cool_face(d, .21, -.37, .10)
    D = [(sin(i * .7) * .09 * (1 if i < 16 else .5), .46 + i * .012, .45 + cos(i * .7) * .09 + i * .008) for i in range(19)]
    pipe(g, D, [.034] * len(D), "#f07f93"); return g

BLUE_MAKERS = [rat2, buffalo, tiger2, cat2, dragon_, snake2, supine, goat2, aura, chicken, slot_, pig2]
ZODIAC_IDS = [f() for f in BLUE_MAKERS]
HEAD2 = [next((c for c in g.children if c.name.startswith("rooster2")), None) for g in ZODIAC_IDS]
# angle on the ring, clockwise from north (far from the camera): the Rat is at north
BLOCKS = [tau * i / 12 for i in range(12)]
def standing_spot(i, R): return Vector((sin(BLOCKS[i]) * R, cos(BLOCKS[i]) * R, 0))
def turn_inward(p, faces_=Vector((0, 0, 0))):
    v = faces_ - p; return math.atan2(v.x, -v.y)

# ---------------------------------------------------------------- scene
def lotus_leaf(parent_, p, R, h):
    n = 36
    V = [(0, 0, .02)] + [(cos(.22 + (tau - .44) * i / n) * R, sin(.22 + (tau - .44) * i / n) * R, .06 + .02 * sin(i * 1.7)) for i in range(n + 1)]
    me = mesh_grid(V, [(0, i + 1, i + 2) for i in range(n)]); me.materials.append(eye2(h, .08, .5))
    return object_("leaf", me, parent_, p, (0, 0, random.uniform(0, tau)))

BE = [lotus_leaf(None, (0, 0, 0), .92, "#1f7a5c") for _ in range(12)]
LEAF_COVER = []
for i in range(46):
    a, r = random.uniform(0, tau), random.uniform(7.2, 17)
    LEAF_COVER.append(lotus_leaf(None, (sin(a) * r, cos(a) * r, -.01), random.uniform(.3, .9), random.choice(("#17594d", "#1f6a52", "#144a44"))))

def flower_petal(overreach, rong_, h, glow2):
    V, F = [], []; n, m = 10, 6
    for i in range(n + 1):
        u = i / n; w = rong_ * sin(pi * min(1, u * .92 + .06)) * (1 - u ** 4)
        for j in range(m + 1):
            v = j / m * 2 - 1
            V.append((v * w, u * overreach, (u * u * .45 + v * v * .22 * sin(pi * u)) * overreach * .5))
    for i in range(n):
        for j in range(m):
            a = i * (m + 1) + j; F.append((a, a + 1, a + m + 2, a + m + 1))
    me = mesh_grid(V, F); me.materials.append(eye2(h, glow2, .45)); return me

OUTER, CLEAR = flower_petal(1.55, .42, "#ff7aa8", .35), flower_petal(1.15, .34, "#ffc2d6", .45)
LOTUS = object_("lotus", None)
SCENES = []
for i in range(12):
    t = object_("ct", None, LOTUS, (0, 0, .05), (0, 0, tau * i / 12))
    SCENES.append((object_("cn", OUTER, t, (0, .28, 0)), 0))
    t = object_("ct", None, LOTUS, (0, 0, .12), (0, 0, tau * (i + .5) / 12))
    SCENES.append((object_("cn", CLEAR, t, (0, .20, 0)), 1))
ball2(LOTUS, (0, 0, .14), (.36, .36, .14), "#ffcf6a", .8)

def star_mesh(R, r, thread):
    n = 8; V = [(0, -thread, 0), (0, thread, 0)]
    for i in range(n * 2):
        a = pi * i / n; k = R if i % 2 == 0 else r
        V.append((sin(a) * k, 0, cos(a) * k))
    F = []
    for i in range(n * 2):
        a, b = 2 + i, 2 + (i + 1) % (n * 2); F += [(0, a, b), (1, b, a)]
    return mesh_grid(V, F, False)

STAR = object_("star2", None)
me = star_mesh(.46, .17, .14); me.materials.append(eye2("#ffd86a", 6.0)); STAR_M = object_("starm", me, STAR)
ball2(STAR, (0, 0, 0), .15, "#fff6d0", 12)

def lamp_spot(p, h, e, r=.3, parent_=None):
    l = bpy.data.lights.new("p", "POINT"); l.color = lin(h); l.energy = e; l.shadow_soft_size = r
    o = bpy.data.objects.new("p", l); S.collection.objects.link(o); o.location = p; o.parent = parent_; return o
BLACK_STAR = lamp_spot((0, -.3, 0), "#ffcf6a", 140, .4, STAR)

def eye_lamp(h, e, rx, rz):
    l = bpy.data.lights.new("s", "SUN"); l.color = lin(h); l.energy = e; l.angle = .2
    o = bpy.data.objects.new("s", l); S.collection.objects.link(o); o.rotation_euler = (rx, 0, rz); return o
MAIN = eye_lamp("#b9c8ff", 1.6, .85, -.5)
PROPS = eye_lamp("#ff8ad0", .7, 1.2, 2.3)

# sky and water
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
tc = nt.nodes.new("ShaderNodeTexCoord"); splitGeo = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Generated"], splitGeo.inputs[0])
overreach = nt.nodes.new("ShaderNodeValToRGB"); overreach.color_ramp.elements[0].position = 0.0; overreach.color_ramp.elements[1].position = .38
nt.links.new(splitGeo.outputs["Z"], overreach.inputs[0])
bg = nt.nodes.new("ShaderNodeBackground"); nt.links.new(overreach.outputs[0], bg.inputs[0])
out_ = nt.nodes.new("ShaderNodeOutputWorld"); nt.links.new(bg.outputs[0], out_.inputs[0])

WATER = bpy.data.materials.new("water"); WATER.use_nodes = True
nt2 = WATER.node_tree; pb = nt2.nodes["Principled BSDF"]
pb.inputs["Base Color"].default_value = (*lin("#0d2742"), 1); pb.inputs["Roughness"].default_value = .07; pb.inputs["Metallic"].default_value = .55
radiate = nt2.nodes.new("ShaderNodeTexCoord"); far_ = nt2.nodes.new("ShaderNodeMapping"); nt2.links.new(radiate.outputs["Object"], far_.inputs[0])
nz = nt2.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.1; nz.inputs["Detail"].default_value = 2; nt2.links.new(far_.outputs[0], nz.inputs["Vector"])
bump = nt2.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = .16; bump.inputs["Distance"].default_value = .6
nt2.links.new(nz.outputs["Fac"], bump.inputs["Height"]); nt2.links.new(bump.outputs[0], pb.inputs["Normal"])
me = mesh_grid([(-90, -90, 0), (90, -90, 0), (90, 90, 0), (-90, 90, 0)], [(0, 1, 2, 3)], False); me.materials.append(WATER); object_("lake", me, None, (0, 0, -.04))

# distant mountains, moon, stars, lanterns
for i in range(26):
    a = -1.9 + i * .152 + random.uniform(-.05, .05); r = random.uniform(52, 66); c = random.uniform(5, 13)
    V = [(cos(tau * k / 14) * c * 1.5, sin(tau * k / 14) * c * 1.5, 0) for k in range(14)] + [(random.uniform(-1, 1), 0, c)]
    me = mesh_grid(V, [(k, (k + 1) % 14, 14) for k in range(14)]); me.materials.append(eye2("#101a3a", .35, 1, name_="mountain"))
    object_("mountain", me, None, (sin(a) * r, cos(a) * r, -.5))
WHITE_M = eye2("#fff0c0", 2.6, name_="moonPin")
WHITE = ball2(None, (7.5, 40, 12), 3.2, "#fff0c0", m=WHITE_M)
SKY_STAR = []
SM = eye2("#dfe8ff", 3.0, name_="sky_star")
for i in range(230):
    a, z = random.uniform(-2.2, 2.2), random.uniform(3, 34); r = 70
    SKY_STAR.append(ball2(None, (sin(a) * r, cos(a) * r, z), random.uniform(.05, .13), "#dfe8ff", m=SM))
FUR = []
pendingLean = [eye2(h, 3.0) for h in ("#ff7a4a", "#ffb04a", "#ff6a7a")]
for i in range(70):
    a, r = random.uniform(-2.4, 2.4), random.uniform(9, 30)
    o = ball2(None, (sin(a) * r, cos(a) * r, -3), (.16, .16, .21), "#ff7a4a", m=random.choice(pendingLean))
    FUR.append((o, sin(a) * r, cos(a) * r, random.uniform(0, 1), random.uniform(.5, 1.1)))
FIREFLIES = []
WINDUP = eye2("#9dffd9", 1.6, name_="firefly")
for i in range(60):
    o = ball2(None, (0, 0, -3), .016, "#9dffd9", m=WINDUP)
    FIREFLIES.append((o, random.uniform(0, tau), random.uniform(1.5, 8), random.uniform(.2, 2.4), random.uniform(0, 9)))

# shards, shock rings, dust rays
SHARDS = []
me = mesh_grid([(0, 0, .42), (.17, 0, 0), (0, .12, 0), (-.17, 0, 0), (0, -.12, 0), (0, 0, -.30)],
          [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], False)
me.materials.append(eye2("#ffd86a", 7.0))
for i in range(12):
    o = object_("shard", me); SHARDS.append(o); lamp_spot((0, 0, 0), "#ffcf6a", 25, .2, o)
WAVE = []
SGM = eye2("#bfefff", .9, name_="wavePh")
for i in range(4):
    g = accept_(None, (0, 0, .03), 1.0, .012, "#bfefff", 2.0); WAVE.append(g)
DUST = []
BM = eye2("#fff0b0", 9.0, name_="dustPuff")
for i in range(220):
    o = ball2(None, (0, 0, -3), .035, "#fff0b0", m=BM)
    v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(.05, 1))).normalized() * random.uniform(2, 9)
    DUST.append((o, v))

cam = bpy.data.cameras.new("m"); CLOUD = bpy.data.objects.new("m", cam); S.collection.objects.link(CLOUD); S.camera = CLOUD

# ---------------------------------------------------------------- animation
def pinch(x): return max(0.0, min(1.0, x))
def smoothStep(a, b, t):
    u = pinch((t - a) / (b - a)); return u * u * (3 - 2 * u)
def mix_(a, b, u): return a + (b - a) * u
def round_v(a, b, u): return Vector(a).lerp(Vector(b), u)
def milestone(t, L):
    """smooth interpolation over keys [(second, values...)]"""
    if t <= L[0][0]: return L[0][1:]
    for p, q in zip(L, L[1:]):
        if t <= q[0]:
            u = smoothStep(p[0], q[0], t); return tuple(round_v(a, b, u) if isinstance(a, tuple) else mix_(a, b, u) for a, b in zip(p[1:], q[1:]))
    return L[-1][1:]

def sky(t):
    count1, count2 = "#10173a", "#04081c"
    T = [(0, "#3a3566", "#0b1234"), (2.2, "#8a5a7a", "#1a2456"), (5.0, "#ffb26a", "#4a6ab0"), (6.9, "#ffc98a", "#6a9ad8"),
         (7.0, "#2a2f66", "#070c26"), (22.9, "#2a2f66", "#070c26"), (23.0, "#ffffff", "#ffe2a0"), (23.9, "#6a1c3a", "#12061c"),
         (29.4, "#4a1a3c", "#0a061a"), (29.6, count1, count2), (39, count1, count2)]
    for p, q in zip(T, T[1:]):
        if t <= q[0]:
            u = pinch((t - p[0]) / (q[0] - p[0])); break
    else:
        p = q = T[-1]; u = 0
    for k, e in ((1, overreach.color_ramp.elements[0]), (2, overreach.color_ramp.elements[1])):
        a, b = lin(p[k]), lin(q[k]); e.color = (*[mix_(x, y, u) for x, y in zip(a, b)], 1)

def cloud_ground(p, gaze, camera_lens):
    p, gaze = Vector(p), Vector(gaze)
    CLOUD.location = p; CLOUD.rotation_euler = (gaze - p).to_track_quat("-Z", "Y").to_euler(); cam.lens = camera_lens

R1, R2 = 4.6, 8.2
TRANSITIONS = [(8.0 + .62 * k, (k + 1) % 12) for k in range(12)]   # when the star seed reaches each animal, starting with the Rat next door

def arm2(i): return standing_spot(i, R1 - .62) + Vector((0, 0, 1.05))

def perform(t):
    sky(t)
    thread = t >= 29.5
    # central lotus: opens at the start, closes at night, scatters when the seed breaks
    faded = milestone(t, [(0, .05), (1.2, .12), (4.0, 1.0), (7.0, 1.0), (7.01, .55), (23, .55), (24.2, 1.0), (39, 1.0)])[0]
    for o, layer_ in SCENES:
        rootNode = mix_(1.42, .30 + .42 * layer_, faded)
        o.rotation_euler = (rootNode, 0, 0)
    LOTUS.scale = (1, 1, 1)
    # star seed (before breaking)
    p, s, glow2 = Vector((0, 0, .6)), 1.0, 140
    if t < 7:
        u = smoothStep(2.2, 6.8, t); p = Vector((0, 0, .65 + 3.9 * u)); s = .7 + 2.1 * u; glow2 = 140 + 1500 * u
    elif t < 16.4:
        previous, sources_ = 7.0, 0
        p = arm2(0)
        for k, (wind, i) in enumerate(TRANSITIONS):
            if t >= wind - .50:
                u = smoothStep(wind - .50, wind, t); a = arm2((i - 1) % 12); b = arm2(i)
                p = a.lerp(b, u) + Vector((0, 0, 1.1 * sin(pi * u)))
        s = .72; glow2 = 110
    elif t < 23:
        p = Vector(milestone(t, [(16.4, tuple(arm2(0))), (18.2, (0, .5, 3.6)), (20.6, (0, 0, 3.9)), (21.4, (.12, 0, 3.8)), (23.0, (0, 0, .15))])[0])
        if t > 21.4: u = pinch((t - 21.4) / 1.6); p = Vector((0, 0, mix_(3.8, .15, u * u)))
        s = mix_(.72, 1.25, smoothStep(16.4, 19, t)); glow2 = 260
    STAR.location = p + Vector((0, 0, sin(t * 2.6) * .06)); STAR.rotation_euler = (0, t * 1.4, 0)
    STAR.scale = (s, s, s); BLACK_STAR.data.energy = glow2
    hide = t >= 23
    for o in [STAR_M, BLACK_STAR] + [c for c in STAR.children]: o.hide_render = hide
    # twelve zodiac animals
    for i, g in enumerate(ZODIAC_IDS):
        d = HEAD2[i]
        appear = t >= 7
        for o in [g] + list(g.children_recursive): o.hide_render = not appear
        BE[i].hide_render = not appear
        if not thread:
            q = standing_spot(i, R1); rotate_ = turn_inward(q); jump = 0.0; bow2 = 0.0
            for wind, j in TRANSITIONS:
                if j == i and 0 <= t - wind < .42: jump = .42 * sin(pi * (t - wind) / .42)
            if i == 0 and 7.3 <= t < 7.7: jump = .3 * sin(pi * (t - 7.3) / .4)
            z = .09 + jump + .025 * sin(t * 2.3 + i)
            gaze = smoothStep(17.0, 18.0, t) * (1 - smoothStep(22.0, 22.6, t))
            bow2 = -.34 * gaze          # looking up at the star seed
            if t >= 23:
                u = pinch((t - 23 - .12) / 2.6); q = standing_spot(i, mix_(R1, 7.4, 1 - (1 - u) ** 2)); z = .09 + 2.6 * sin(pi * min(1, u * 1.15)) * (1 - u * .3); rotate_ += u * tau * (1 if i % 2 else -1)
                if u >= .87: z = .09
                bow2 = .3 * sin(u * pi)
        else:
            q = standing_spot(i, R2); rotate_ = turn_inward(q) + (.55 if i % 2 else -.55) * (1 - (smoothStep(36.0, 37.2, t) if i == 0 else 0))
            z = .09 + .012 * sin(t * 1.4 + i)
            bow2 = .42 if i else mix_(.42, -.12, smoothStep(36.2, 37.4, t))
        g.location = (q.x, q.y, z); g.rotation_euler = (0, 0, rotate_); g.scale = (.92, .92, .92)
        if d: d.rotation_euler = (bow2, 0, 0 if thread else .12 * sin(t * 1.3 + i * 2))
        BE[i].location = (q.x, q.y, 0)
    # shards
    for i, o in enumerate(SHARDS):
        appear = t >= 23
        o.hide_render = not appear
        for c in o.children: c.hide_render = not appear
        if not thread:
            u = pinch((t - 23) / 3.2); v = 1 - (1 - u) ** 3
            o.location = standing_spot(i, .2 + 5.6 * v) * 1 + Vector((0, 0, .4 + 3.3 * sin(pi * min(1, v * .9)) + (i % 3) * .25))
        else:
            o.location = standing_spot(i, R2) + Vector((0, 0, 2.15 + .12 * sin(t * 2 + i)))
            if i == 0: o.location.z = mix_(2.15, 1.95, smoothStep(36.0, 38, t))
        o.rotation_euler = (.4 * sin(t * 1.7 + i), .3 * sin(t + i * 2), t * 1.5 + i)
        o.scale = (.8, .8, .8)
    for k, g in enumerate(WAVE):
        a = (t - 23 - k * .35) / 2.4
        appear = 0 <= a <= 1
        for o in g.children_recursive: o.hide_render = not appear
        r = .3 + 11 * a ** .7 if appear else 1
        g.scale = (r, r, max(.05, 1 - a) if appear else 1)
    for o, v in DUST:
        a = t - 23
        appear = 0 <= a <= 2.6
        o.hide_render = not appear
        if appear:
            o.location = Vector((0, 0, .3)) + v * (1 - math.exp(-a * 1.6)) / 1.0 + Vector((0, 0, -1.1 * a * a))
            k = max(.05, 1 - a / 2.6); o.scale = (.035 * k, .035 * k, .035 * k)
    # night sky
    tally = t >= 7
    for o in SKY_STAR: o.hide_render = t < 7 or 23 <= t < 23.6
    WHITE.hide_render = not (7 <= t < 23)
    k = milestone(t, [(7, .65), (16.4, .65), (20.0, 1.25), (23, 1.25)])[0]
    WHITE.scale = (3.2 * k, 3.2 * k, 3.2 * k)
    for o, x, y, phase, v in FUR:
        a = t - 15.5 - phase * 4
        o.hide_render = not (0 < a and t < 23)
        o.location = (x + sin(t + phase * 9) * .3, y, .3 + max(0, a) * v)
    for o, a, r, z, phase in FIREFLIES:
        o.hide_render = not tally
        o.location = (sin(a + t * .06) * r + sin(t * .9 + phase) * .3, cos(a + t * .06) * r, z + sin(t * 1.1 + phase) * .25)
    MAIN.data.energy = milestone(t, [(0, .9), (5, 2.6), (6.99, 2.8), (7, 1.5), (22.9, 1.5), (23, 3.5), (24.5, 1.2), (29.5, .9), (39, .9)])[0]
    MAIN.data.color = lin("#ffd9a8" if t < 7 else "#b9c8ff")
    PROPS.data.color = lin("#ff5a6a" if 23 <= t < 29.5 else "#ff8ad0")
    # camera
    if t < 7:
        p, n, o = milestone(t, [(0, (0, -4.6, 3.6), (0, 0, .4), 42), (2.4, (0, -5.6, 3.0), (0, 0, .7), 40), (6.99, (0, -11.5, 2.2), (0, 0, 3.6), 32)])
    elif t < 16.4:
        a = mix_(-.42, .42, smoothStep(7, 16.4, t)); r = mix_(13.6, 12.4, smoothStep(7, 16.4, t))
        p, n, o = (sin(a) * r, -cos(a) * r, 6.6), (0, -.3, .7), 36
    elif t < 23:
        p, n, o = milestone(t, [(16.4, (0, -13.5, 2.0), (0, 0, 2.2), 34), (20.8, (0, -11.0, 1.5), (0, 2, 3.9), 33), (23, (0, -8.0, 2.6), (0, 0, .9), 36)])
    elif t < 29.5:
        shake2 = math.exp(-(t - 23) * 1.8) * .35
        p, n, o = milestone(t, [(23, (0, -9.0, 4.2), (0, 0, .8), 30), (26.0, (0, -13.5, 9.5), (0, 0, .5), 30), (29.5, (0, -15.0, 11.5), (0, 0, .3), 32)])
        p = Vector(p) + Vector((sin(t * 71) * shake2, 0, cos(t * 57) * shake2))
    else:
        q = standing_spot(0, R2)
        p, n, o = milestone(t, [(29.5, (0, -16.5, 17.5), (0, -.4, 0), 36), (33.8, (0, -14.0, 15.0), (0, .4, 0), 36),
                          (37.4, (q.x, q.y - 6.2, 2.5), (q.x, q.y, 1.15), 48), (39, (q.x, q.y - 5.6, 2.3), (q.x, q.y, 1.15), 50)])
    cloud_ground(p, n, o)

def swoop(i):
    perform(i / FPS); S.render.filepath = os.path.join(ARENA_R, f"k{i:04d}.png"); bpy.ops.render.render(write_still=True)

N = int(LENGTHS * FPS)
if len(argv) > 1 and "," in argv[1] or len(argv) == 2:
    for x in argv[1].split(","):
        swoop(int(x))
else:
    a, b = (int(argv[1]), int(argv[2])) if len(argv) > 2 else (0, N)
    for i in range(a, b):
        if not os.path.exists(os.path.join(ARENA_R, f"k{i:04d}.png")): swoop(i)
print("DONE")
