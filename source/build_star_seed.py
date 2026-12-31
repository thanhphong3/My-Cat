"""Hat Sao - original opening scene (Blender 5.3).

Run:
  blender --background --factory-startup --python build_star_seed.py
Creates star_seed.blend next to the script. To render and export files: see render_export.py.
"""
import bpy, math, os, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS, END = 24, 240
# Timeline marks (frames)
HIT, OPEN1, OPEN2, OPEN3, POP = 36, 76, 106, 138, 146
SPIRIT_BEAST = "ink_lotus"          # "mac_lien" (black cat) or "dom_la"
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, END
scene.render.fps = FPS


# ---------------------------------------------------------------- utilities
def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


C_ENV, C_SEED, C_PET, C_FX = (collection(n) for n in ("SceneSet", "StarSeed", "SpiritBeast", "Effects"))


def obj(name, data, col, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new(name, data)
    col.objects.link(o)
    o.parent, o.location, o.rotation_euler, o.scale = parent, loc, rot, scale
    return o


def mesh(name, verts, faces, mats=(), smooth=True, mat_idx=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    if mat_idx:
        me.polygons.foreach_set("material_index", mat_idx)
    me.polygons.foreach_set("use_smooth", [smooth] * len(me.polygons))
    me.update()
    return me


def pbr(name, color, rough=0.5, emit=None, power=0.0, coat=0.0, sss=0.0):
    m = bpy.data.materials.new(name)
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Scale"].default_value = 0.15
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = power
    m.diffuse_color = (*color, 1)
    return m


def glow(name, color, power, fade=False):
    """Emissive material; fade=True takes transparency from the object color's alpha."""
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = power
    if fade:
        info, tr, mix = (nt.nodes.new(n) for n in
                         ("ShaderNodeObjectInfo", "ShaderNodeBsdfTransparent", "ShaderNodeMixShader"))
        nt.links.new(info.outputs["Alpha"], mix.inputs[0])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs[0])
        m.surface_render_method = "BLENDED"
    else:
        nt.links.new(em.outputs[0], out.inputs[0])
    return m


def key(o, path, frames, index=-1, interp="BEZIER", ease="AUTO", back=1.4):
    """frames = {frame: value}; sets the interpolation for the keys just added."""
    for f, v in frames.items():
        if index >= 0:
            getattr(o, path)[index] = v
        else:
            setattr(o, path, v)
        o.keyframe_insert(path, index=index, frame=f)
    idblock = o.id_data
    for layer in idblock.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    if fc.data_path.split(".")[-1] != path or (index >= 0 and fc.array_index != index):
                        continue
                    for k in fc.keyframe_points:
                        if round(k.co.x) in frames:
                            k.interpolation, k.easing, k.back = interp, ease, back


def soften(m, power):
    """Fades the edges of a glow(fade=True) material by view angle."""
    nt = m.node_tree
    lw, inv, lightPow, mu = (nt.nodes.new(n) for n in ("ShaderNodeLayerWeight", "ShaderNodeMath", "ShaderNodeMath", "ShaderNodeMath"))
    inv.operation, lightPow.operation, mu.operation = "SUBTRACT", "POWER", "MULTIPLY"
    inv.inputs[0].default_value, lightPow.inputs[1].default_value, lw.inputs["Blend"].default_value = 1.0, power, .5
    nt.links.new(lw.outputs["Facing"], inv.inputs[1])
    nt.links.new(inv.outputs[0], lightPow.inputs[0])
    nt.links.new(lightPow.outputs[0], mu.inputs[0])
    nt.links.new(next(n for n in nt.nodes if n.type == "OBJECT_INFO").outputs["Alpha"], mu.inputs[1])
    nt.links.new(mu.outputs[0], next(n for n in nt.nodes if n.type == "MIX_SHADER").inputs[0])
    return m


def show_between(o, a, b):
    key(o, "hide_render", {1: True, a: False, b: True} if a > 1 else {1: False, b: True}, interp="CONSTANT")


def ball(name, r, eye2, col, parent=None, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), seg=32, rings=18):
    v, f = [], []
    for i in range(1, rings):
        t = math.pi * i / rings
        for j in range(seg):
            a = 2 * math.pi * j / seg
            v.append((r * math.sin(t) * math.cos(a), r * math.sin(t) * math.sin(a), r * math.cos(t)))
    top, bot = len(v), len(v) + 1
    v += [(0, 0, r), (0, 0, -r)]
    for i in range(rings - 2):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, a + seg, b + seg, b))
    for j in range(seg):
        f.append((top, j, (j + 1) % seg))
        f.append((bot, (rings - 2) * seg + (j + 1) % seg, (rings - 2) * seg + j))
    return obj(name, mesh(name, v, f, [eye2]), col, parent, loc, rot, scale)


# ---------------------------------------------------------------- setting: night lake
world = bpy.data.worlds.new("NightSky")
scene.world = world
wn = world.node_tree
bg = wn.nodes.get("Background") or wn.nodes.new("ShaderNodeBackground")
wo = next((n for n in wn.nodes if n.type == "OUTPUT_WORLD"), None) or wn.nodes.new("ShaderNodeOutputWorld")
wn.links.new(bg.outputs[0], wo.inputs[0])
tc, sep, ramp = (wn.nodes.new(n) for n in ("ShaderNodeTexCoord", "ShaderNodeSeparateXYZ", "ShaderNodeValToRGB"))
wn.links.new(tc.outputs["Generated"], sep.inputs[0])
wn.links.new(sep.outputs["Z"], ramp.inputs[0])
wn.links.new(ramp.outputs[0], bg.inputs[0])
el = ramp.color_ramp.elements
el[0].position, el[0].color = 0.0, (0.10, 0.30, 0.36, 1)
el[1].position, el[1].color = 0.75, (0.006, 0.012, 0.05, 1)
e = el.new(0.22); e.color = (0.03, 0.09, 0.19, 1)
bg.inputs[1].default_value = 1.0

M_WATER = pbr("LakeWater", (0.004, 0.03, 0.05), 0.07)
wt = M_WATER.node_tree
nz, bump, mp, co = (wt.nodes.new(n) for n in
                    ("ShaderNodeTexNoise", "ShaderNodeBump", "ShaderNodeMapping", "ShaderNodeTexCoord"))
nz.inputs["Scale"].default_value = 1.6
nz.inputs["Detail"].default_value = 3
bump.inputs["Strength"].default_value = 0.10
wt.links.new(co.outputs["Object"], mp.inputs[0])
wt.links.new(mp.outputs[0], nz.inputs["Vector"])
wt.links.new(nz.outputs[0], bump.inputs["Height"])
wt.links.new(bump.outputs[0], wt.nodes["Principled BSDF"].inputs["Normal"])
loc_in = mp.inputs["Location"]
for f, v in ((1, (0, 0, 0)), (END, (1.2, 0.5, 1.6))):
    loc_in.default_value = v
    loc_in.keyframe_insert("default_value", frame=f)
S = 90
obj("LakeSurface", mesh("LakeSurface", [(-S, -S, 0), (S, -S, 0), (S, S, 0), (-S, S, 0)], [(0, 1, 2, 3)], [M_WATER]), C_ENV)

# distant hills, several layers
for n, (y, h, colr) in enumerate([(62, 9, (0.035, 0.11, 0.17)), (48, 6, (0.02, 0.07, 0.12)), (36, 3.4, (0.01, 0.04, 0.075))]):
    v, f = [], []
    N = 160
    for i in range(N + 1):
        x = -80 + 160 * i / N
        speedRank = h * (0.55 + 0.25 * math.sin(x * 0.09 + n * 2) + 0.16 * math.sin(x * 0.23 + n * 5) + 0.05 * math.sin(x * 0.9 + n))
        v += [(x, y, -1), (x, y, speedRank)]
        if i:
            f.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    obj(f"Hills{n}", mesh(f"Hills{n}", v, f, [glow(f"HillMaterial{n}", colr, 1.0)], smooth=False), C_ENV)

# stars in the sky (a single mesh)
v, f = [], []
for _ in range(420):
    a, b = random.uniform(0.15, math.pi - 0.15), random.uniform(0.08, 1.25)
    p = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))) * 85
    r, k = random.choice((0.07, 0.09, 0.13, 0.2)), len(v)
    v += [p + Vector(d) * r for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
    f += [(k + i, k + j, k + t) for t in (4, 5) for i, j in ((0, 2), (2, 1), (1, 3), (3, 0))]
obj("StarrySky", mesh("StarrySky", v, f, [glow("StarLight", (0.75, 0.92, 1), 2.2)], smooth=False), C_ENV)
ball("Moon", 4.2, glow("Moonlight", (1.0, 0.93, 0.74), 1.15), C_ENV, loc=(-19, 72, 23))

# lotus leaves on the lake
M_PAD = pbr("FloatingLeaf", (0.02, 0.17, 0.13), 0.45)


def lily(name, r):
    pts = [(0, 0, 0.03)]
    N = 40
    for i in range(N + 1):
        a = 0.22 + (2 * math.pi - 0.44) * i / N
        pts.append((r * math.cos(a), r * math.sin(a), 0.03 + 0.04 * r * (0.6 + 0.4 * math.sin(6 * a))))
    return mesh(name, pts, [(0, i, i + 1) for i in range(1, N + 1)], [M_PAD])


for i, (x, y, r) in enumerate([(-3.6, 1.6, .8), (-4.7, .4, .5), (3.9, 2.7, .95), (5.1, 1.3, .55), (-2.6, 4.6, .6),
                               (2.3, 5.6, .5), (-6.6, 4, 1), (7.2, 5, .9), (-3.1, -2.3, .42), (3.3, -1.7, .38)]):
    p = obj(f"FloatingLeaf{i}", lily(f"FloatingLeaf{i}", r), C_ENV, loc=(x, y, 0), rot=(0, 0, random.uniform(0, 6)))
    key(p, "location", {1: 0.0, HIT + 8 + int(math.hypot(x, y) * 2): 0.0, HIT + 14 + int(math.hypot(x, y) * 2): 0.09,
                        HIT + 24 + int(math.hypot(x, y) * 2): 0.0}, index=2)

# reed clumps on both sides
M_REED = pbr("Reeds", (0.015, 0.09, 0.08), 0.7)
v, f = [], []
for cx, cy, n in ((-7.5, 3.5, 26), (8.2, 4.5, 28), (-10.5, 8, 30), (11, 10, 26), (-5.2, 9.5, 14)):
    for _ in range(n):
        x, y = cx + random.gauss(0, .7), cy + random.gauss(0, .5)
        h, lean, w = random.uniform(1.2, 3.1), random.uniform(-.5, .5), random.uniform(.03, .06)
        k = len(v)
        for s in range(6):
            t = s / 5
            v += [(x + lean * t * t - w * (1 - t), y, h * t - .1), (x + lean * t * t + w * (1 - t) + .002, y, h * t - .1)]
        f += [(k + 2 * s, k + 2 * s + 1, k + 2 * s + 3, k + 2 * s + 2) for s in range(5)]
obj("Reeds", mesh("Reeds", v, f, [M_REED]), C_ENV)

# slow fireflies
M_FLY = glow("Fireflies", (0.75, 1.0, 0.45), 7)
for i in range(26):
    x, y, z = random.uniform(-7, 7), random.uniform(0.5, 9), random.uniform(.4, 3.4)
    p = ball(f"Fireflies{i}", random.uniform(.018, .035), M_FLY, C_ENV, loc=(x, y, z), seg=8, rings=6)
    key(p, "location", {fr: (x + random.uniform(-.5, .5), y + random.uniform(-.4, .4), z + random.uniform(-.35, .35))
                        for fr in (1, 60, 120, 180, END)})

# ---------------------------------------------------------------- Hat Sao: three petal layers
ROOT = obj("StarSeed_Root", None, C_SEED)
ROOT.rotation_mode = "XYZ"
H = 2.0


def profile(t):
    """Seed shell radius by height: bulging below, tapering to a point above."""
    return 0.80 * math.sin(math.pi * t ** 0.72) ** 0.85 if 0 < t < 1 else 0.0


def petal_mesh(name, n, k, mats, jag):
    """One shell piece. Its two jagged edges fit the neighboring pieces, the rim glows."""
    TRAIL_LEN, NU, half = 28, 12, math.pi / n
    us = [-1, -.93] + [-.93 + 1.86 * i / (NU - 2) for i in range(1, NU - 2)] + [.93, 1]
    v, f, noodle = [], [], []
    for i in range(TRAIL_LEN + 1):
        t = 0.015 + 0.985 * i / TRAIL_LEN
        r, z = profile(min(t, .9995)) * k, H * k * t
        off = jag * (abs((i * 0.5) % 2 - 1) - .5) * math.sin(math.pi * t)
        for u in us:
            a = u * half + off
            rr = r * (1 + 0.035 * math.cos(u * math.pi / 2))          # slightly raised petal midrib
            v.append((rr * math.cos(a), rr * math.sin(a), z))
    w = len(us)
    for i in range(TRAIL_LEN):
        for j in range(w - 1):
            f.append((i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j))
            noodle.append(1 if j in (0, w - 2) else 0)
    return mesh(name, v, f, mats, mat_idx=noodle)


LAYERS = [  # name, petal count, scale, petal color, light color, opening angle, opening frame
    ("Jade", 7, 1.00, (0.02, 0.36, 0.33), (0.15, 1.0, 0.80), 84, OPEN1),
    ("Coral", 6, 0.86, (0.85, 0.16, 0.15), (1.0, 0.30, 0.22), 72, OPEN2),
    ("Gold", 5, 0.72, (0.95, 0.70, 0.36), (1.0, 0.72, 0.25), 61, OPEN3),
]
for li, (nm, n, k, colr, lit, ang, fr) in enumerate(LAYERS):
    mats = [pbr(f"Petal_{nm}", colr, 0.28, coat=0.6, emit=lit, power=0.05), pbr(f"Rim_{nm}", lit, 0.4, emit=lit, power=5.0)]
    me = petal_mesh(f"Petal_{nm}", n, k, mats, 0.16 if li == 0 else 0.07)
    for i in range(n):
        az = 2 * math.pi * i / n + li * 0.45
        p = obj(f"Petal_{nm}_{i}", me, C_SEED, ROOT, rot=(0, 0, az))
        ledger = p.modifiers.new("Thickness", "SOLIDIFY")
        ledger.thickness, ledger.offset, ledger.use_rim = 0.035 * k, -1, True
        d = i % 3
        key(p, "rotation_euler", {fr - 8 + d: 0.0, fr - 3 + d: math.radians(-1.5), fr + 13 + d: math.radians(ang)},
            index=1, interp="BACK", ease="EASE_OUT", back=.8)

M_CORE = glow("CoreGlow", (1.0, 0.86, 0.5), 9)
core = ball("CoreSeed", 0.24, M_CORE, C_SEED, ROOT, loc=(0, 0, 0.62))
key(core, "scale", {1: (1, 1, 1), OPEN3: (1, 1, 1), POP: (2.0,) * 3, POP + 7: (.001,) * 3})
# stamens
M_STAM = pbr("Stamen", (1.0, .72, .3), .4, emit=(1, .6, .2), power=1.6)
for i in range(14):
    a, r = i * 2.39996, 0.10 + 0.013 * i
    s = obj(f"StamenRod{i}", None, C_SEED, ROOT, loc=(r * math.cos(a), r * math.sin(a), .10))
    ball(f"StamenTip{i}", .035, M_STAM, C_SEED, s, loc=(0, 0, .26), seg=10, rings=8)
    ball(f"StamenStalk{i}", .012, M_STAM, C_SEED, s, loc=(0, 0, .13), scale=(1, 1, 10), seg=8, rings=6)
    key(s, "scale", {OPEN3: (.001,) * 3, OPEN3 + 14: (1, 1, 1)}, interp="BACK", ease="EASE_OUT")

# motion of the whole flower
key(ROOT, "location", {1: 15.0, HIT: -0.1}, index=2, interp="QUAD", ease="EASE_IN")
key(ROOT, "location", {HIT + 5: -0.75, HIT + 14: 0.22, HIT + 24: -0.08, HIT + 33: 0.05, OPEN1 - 5: 0.0, OPEN1 + 4: 0.86, OPEN1 + 16: 0.60,
                       OPEN2: 0.52, OPEN2 + 12: 0.64, OPEN3 - 2: 0.54, OPEN3 + 10: 0.66, POP + 40: 0.56, END: 0.62}, index=2)
key(ROOT, "rotation_euler", {1: -7.5, HIT: 0.0, END: 1.1}, index=2, interp="LINEAR")
key(ROOT, "rotation_euler", {1: .35, HIT: .22, HIT + 14: -.14, HIT + 26: .07, OPEN1 - 4: 0.0}, index=0)
# slight tremble before each opening
for fr in (OPEN1, OPEN2, OPEN3):
    key(ROOT, "scale", {fr - 14: (1, 1, 1), fr - 4: (1.07, 1.07, .90), fr + 3: (.96, .96, 1.08), fr + 12: (1, 1, 1)})

# ---------------------------------------------------------------- spirit animal (chosen by the SPIRIT_BEAST variable at the top)
LAND_AT = POP + 24
exec(compile(open(os.path.join(HERE, f"spirit_beast_{SPIRIT_BEAST}.py"), encoding="utf-8").read(), SPIRIT_BEAST, "exec"))
scene["spirit_beast"] = SPIRIT_BEAST

# pops out of the flower, does one flip, then lands
LAND = POP + 24
key(PET, "location", {1: .75, POP: .75}, index=2, interp="CONSTANT")
key(PET, "location", {POP: .75, POP + 12: 3.05}, index=2, interp="QUAD", ease="EASE_OUT")
key(PET, "location", {POP + 12: 3.05, LAND: 1.0}, index=2, interp="QUAD", ease="EASE_IN")
key(PET, "location", {LAND + 1: 1.0, 197: 1.0, 203: 1.46, 209: 1.0, END: 1.02}, index=2)
key(PET, "scale", {1: (.001,) * 3, POP: (.001,) * 3, POP + 9: (globals().get("PET_SCALE", 1),) * 3}, interp="BACK", ease="EASE_OUT")
key(PET, "rotation_euler", {POP: -6.4, LAND: 0.0}, index=2, interp="SINE", ease="EASE_OUT")
key(PET, "rotation_euler", {LAND + 14: 0.0, 200: .22, END: .34}, index=2)
key(BODY, "scale", {POP: (.85, .85, 1.25), POP + 12: (1, 1, 1), LAND: (.92, .92, 1.12), LAND + 3: (1.22, 1.22, .72),
                    LAND + 8: (.93, .93, 1.10), LAND + 13: (1, 1, 1), 193: (1, 1, 1), 197: (1.12, 1.12, .86),
                    202: (.94, .94, 1.09), 209: (1.13, 1.13, .84), 215: (1, 1, 1), 228: (1.02, 1.02, .975), END: (1, 1, 1)})
key(PET, "hide_render", {1: True, POP: False}, interp="CONSTANT")
for o in C_PET.objects:
    if o.type == "MESH":
        key(o, "hide_render", {1: True, POP: False}, interp="CONSTANT")

# ---------------------------------------------------------------- effects
def ring(name, eye2, fr, r1, life, z=.03, width=.05):
    N, v, f = 96, [], []
    for i in range(N):
        a = 2 * math.pi * i / N
        v += [(math.cos(a), math.sin(a), 0), ((1 - width) * math.cos(a), (1 - width) * math.sin(a), 0)]
        k = (i + 1) % N
        f.append((2 * i, 2 * k, 2 * k + 1, 2 * i + 1))
    o = obj(name, mesh(name, v, f, [eye2]), C_FX, loc=(0, 0, z))
    key(o, "scale", {fr: (.2, .2, 1), fr + life: (r1, r1, 1)}, interp="QUAD", ease="EASE_OUT")
    key(o, "color", {fr: (1, 1, 1, .55), fr + life: (1, 1, 1, 0)}, interp="LINEAR")
    show_between(o, fr, fr + life)


def burst(name, eye2, fr, n, z0, speed, g, life, size):
    """Golden seeds on parabolic paths, each seed an object with preset keys."""
    for i in range(n):
        a, up = random.uniform(0, 2 * math.pi), random.uniform(.25, 1)
        sp = speed * random.uniform(.5, 1)
        vel = Vector((math.cos(a) * sp * (1.15 - up * .75), math.sin(a) * sp * (1.15 - up * .75), sp * up))
        L = int(life * random.uniform(.6, 1))
        o = ball(f"{name}{i}", size * random.uniform(.5, 1.2), eye2, C_FX, seg=8, rings=6)
        for s in range(0, L + 1, 3):
            t = s / FPS
            o.location = Vector((0, 0, z0)) + vel * t + Vector((0, 0, -.5 * g * t * t))
            o.keyframe_insert("location", frame=fr + s)
        key(o, "scale", {fr: (1, 1, 1), fr + L: (.01,) * 3}, interp="QUAD", ease="EASE_IN")
        show_between(o, fr, fr + L)


M_FOAM = glow("Foam", (.55, .95, 1.0), 1.5, True)
for i in range(4):
    ring(f"Ripples{i}", M_FOAM, HIT + i * 6, 6.5 - i, 44, .02 + .004 * i, .035)
burst("WaterDrop", glow("WaterDrop", (.6, .93, 1), 1.6), HIT, 46, 0, 6.2, 11, 26, .055)
trail = ball("UnderLight", 1, soften(glow("UnderLight", (.35, 1.0, .85), 2.6, True), 2.2), C_FX, ROOT, loc=(0, 0, 3.6), scale=(.30, .30, 3.4))
trail.color = (1, 1, 1, .8)
show_between(trail, 1, HIT)
for nm, fr, r in (("Jade", OPEN1, 5), ("Coral", OPEN2, 6), ("Gold", OPEN3, 8)):
    lit = next(l[4] for l in LAYERS if l[0] == nm)
    ring(f"LightWave{nm}", glow(f"LightWave{nm}", lit, 3.5, True), fr, r, 26, .06, .09)
    burst(f"Sparks{nm}", glow(f"Sparks{nm}", lit, 8), fr, 34 if nm != "Gold" else 80, .9, 5.0 if nm != "Gold" else 6.8, 3.2, 40, .045)
M_FLASH = soften(glow("Halo", (1, .90, .66), 3, True), 6.5)
flash = ball("Halo", 1, M_FLASH, C_FX, loc=(0, 0, 1.2))
key(flash, "scale", {OPEN3 + 3: (.1,) * 3, POP + 6: (5.2,) * 3}, interp="QUAD", ease="EASE_OUT")
key(flash, "color", {OPEN3 + 3: (1, 1, 1, .85), POP + 1: (1, 1, 1, .8), POP + 8: (1, 1, 1, 0)}, interp="LINEAR")
show_between(flash, OPEN3 + 3, POP + 8)


# ---------------------------------------------------------------- lights
def light(name, kind, loc, color, power, size=1.0, target=None, spec=1.0):
    d = bpy.data.lights.new(name, kind)
    d.color, d.energy = color, power
    d.specular_factor = spec
    if kind == "AREA":
        d.size = size
    else:
        d.shadow_soft_size = size
    o = obj(name, d, C_ENV, loc=loc)
    if target:
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


light("MoonLamp", "AREA", (-7, 6, 9), (.62, .82, 1), 1100, 5, (0, 0, 1), 0)
light("KeyLamp", "AREA", (4.5, -7, 6), (1, .86, .74), 430, 4, (0, 0, 1.2))
light("PurpleRimLamp", "AREA", (6, 5, 3), (.72, .45, 1), 420, 3, (0, 0, 1.2), 0)
inner = light("CoreLamp", "POINT", (0, 0, .75), (1, 1, 1), 0, .3)
inner.parent = ROOT
key(inner.data, "energy", {1: 60, HIT: 90, OPEN1 - 6: 60, OPEN1 + 4: 520, OPEN2 - 6: 130, OPEN2 + 4: 620, OPEN3 - 6: 150,
                           OPEN3 + 7: 2200, POP + 16: 110, END: 90})
teal, coral, gold = (.2, 1, .82), (1, .36, .26), (1, .76, .38)
key(inner.data, "color", {1: teal, OPEN2 - 8: teal, OPEN2 + 2: coral, OPEN3 - 8: coral, OPEN3 + 2: gold, END: gold})

# ---------------------------------------------------------------- camera
aim = obj("LookTarget", None, C_ENV)
camDef = bpy.data.cameras.new("Camera")
cam = obj("Camera", camDef, C_ENV)
scene.camera = cam
camDef.lens, camDef.clip_end = 38, 300
camDef.dof.use_dof, camDef.dof.focus_object, camDef.dof.aperture_fstop = True, aim, 1.6
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = aim, "TRACK_NEGATIVE_Z", "UP_Y"
key(aim, "location", {1: (0, 0, 13.6), 10: (0, 0, 13.2), 19: (0, 0, 10.4), 28: (0, 0, 5.6), HIT + 1: (0, 0, 1.1), OPEN1 - 6: (0, 0, .95), OPEN2: (0, 0, 1.05),
                      OPEN3: (0, 0, 1.15), POP + 10: (0, 0, 2.2), LAND + 5: (0, 0, 1.62), 203: (0, 0, 1.95), END: (0, 0, 1.72)})
key(cam, "location", {1: (-1.2, -11.5, 1.1), HIT: (-.8, -10.4, 1.5), OPEN1 - 4: (.3, -7.0, 1.9), OPEN1 + 8: (.8, -8.3, 2.7),
                      OPEN2 - 4: (1.4, -7.1, 2.6), OPEN2 + 8: (1.9, -8.0, 3.0), OPEN3 - 4: (2.3, -6.5, 2.7),
                      POP + 6: (2.0, -9.2, 2.5), LAND + 6: (1.1, -7.4, 2.35), END: (-.5, -6.0, 2.05)})
for base, amp in ((HIT, .5), (OPEN1, .3), (OPEN2, .35), (OPEN3 + 3, .7)):
    key(cam, "rotation_euler", {base: 0.0}, index=2)
    key(camDef, "shift_y", {base: 0.0, base + 1: .035 * amp, base + 3: -.028 * amp, base + 5: .018 * amp, base + 7: -.008 * amp, base + 9: 0.0})

# ---------------------------------------------------------------- render
r = scene.render
r.engine = "BLENDER_EEVEE"
r.resolution_x, r.resolution_y = 1280, 720
ee = scene.eevee
ee.taa_render_samples, ee.use_raytracing = 32, True
r.use_motion_blur, r.motion_blur_shutter = True, .35
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = .35

ng = bpy.data.node_groups.new("PostFx", "CompositorNodeTree")
ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
rollZ, gl, go = (ng.nodes.new(n) for n in ("CompositorNodeRLayers", "CompositorNodeGlare", "NodeGroupOutput"))
gl.inputs["Type"].default_value = "Bloom"
gl.inputs["Threshold"].default_value = 1.1
gl.inputs["Strength"].default_value = .55
gl.inputs["Size"].default_value = .55
ng.links.new(rollZ.outputs["Image"], gl.inputs["Image"])
ng.links.new(gl.outputs["Image"], go.inputs[0])
scene.compositing_node_group = ng

for nm, fr in (("Fall", 1), ("WaterTouch", HIT), ("Burst1_Jade", OPEN1), ("Burst2_Coral", OPEN2), ("Burst3_Gold", OPEN3), ("SpiritBeast", POP), ("Slam", LAND)):
    scene.timeline_markers.new(nm, frame=fr)

scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "star_seed.blend" if SPIRIT_BEAST == "leaf_spot" else f"star_seed_{SPIRIT_BEAST}.blend"), compress=True)
print("SAVED", len(bpy.data.objects), "objects")
