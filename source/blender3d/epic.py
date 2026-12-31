"""Toolkit for the epic-style opening film (blender3d/opening2.py): characters taken straight from the game, heaven troops, rocky peaks, clouds, lightning, distance fog.
   Characters: _temp/export/<id>.json, recorded from the running game with _temp/export_roles.js (geometry and per-frame matrices, 24 frames/second)."""
import bpy, os, json, math, random
import numpy as np
from math import sin, cos, pi, tau, exp
from mathutils import Vector, Matrix, Euler, noise

DISC_ANGLE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = os.path.join(DISC_ANGLE, "_temp", "export")
V = Vector
S = None

def pinch(x, a=0.0, b=1.0): return max(a, min(b, x))
def smoothStep(a, b, t):
    u = pinch((t - a) / (b - a)); return u * u * (3 - 2 * u)
def mix_(a, b, u): return a + (b - a) * u
def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def fbm(p, o=4):
    return noise.fractal(p, 1.0, 2.0, o)

def fresh(dragon_=1600, high_=672, color2=20):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = "BLENDER_EEVEE"; S.render.resolution_x, S.render.resolution_y = dragon_, high_
    S.render.image_settings.file_format = "OPEN_EXR"; S.render.image_settings.color_depth = "16"; S.render.image_settings.exr_codec = "DWAA"
    S.view_settings.view_transform = "Standard"; S.eevee.taa_render_samples = color2
    for k, v in (("use_raytracing", False), ("use_shadows", True), ("shadow_ray_count", 1), ("shadow_step_count", 4)):
        try: setattr(S.eevee, k, v)
        except Exception: pass
    _M.clear(); _ROLE.clear(); PUFF.clear(); _mist()
    return S

# ---------------------------------------------------------------- distance fog, shared by all materials
MIST = {}
def _mist():
    g = bpy.data.node_groups.new("Mist", "ShaderNodeTree")
    g.interface.new_socket("S", in_out="INPUT", socket_type="NodeSocketShader"); g.interface.new_socket("S", in_out="OUTPUT", socket_type="NodeSocketShader")
    N, L = g.nodes, g.links; i, o = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    camDef = N.new("ShaderNodeCameraData"); mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; L.new(camDef.outputs["View Distance"], mr.inputs[0])
    geo = N.new("ShaderNodeNewGeometry"); xyz = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], xyz.inputs[0])
    mouthZ = N.new("ShaderNodeMapRange"); mouthZ.interpolation_type = "SMOOTHSTEP"; L.new(xyz.outputs["Z"], mouthZ.inputs[0])
    mx = N.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; L.new(mr.outputs[0], mx.inputs[0]); L.new(mouthZ.outputs[0], mx.inputs[1])
    e = N.new("ShaderNodeEmission"); mix = N.new("ShaderNodeMixShader")
    L.new(mx.outputs[0], mix.inputs[0]); L.new(i.outputs[0], mix.inputs[1]); L.new(e.outputs[0], mix.inputs[2]); L.new(mix.outputs[0], o.inputs[0])
    MIST.update(g=g, d=mr, z=mouthZ, e=e)
    dew("#101830", 1e5, 2e5)
def dew(h, near_, far_, difficulty=1.0, glow2=1.0, low_=None):
    """h color; near_..far_: fade distance up to amount difficulty; low_=(bottom z, top z, amount): low-lying fog"""
    MIST["e"].inputs[0].default_value = (*(lin(h) if isinstance(h, str) else h), 1); MIST["e"].inputs[1].default_value = glow2
    d = MIST["d"].inputs; d[1].default_value, d[2].default_value, d[3].default_value, d[4].default_value = near_, far_, 0, difficulty
    z = MIST["z"].inputs; a = low_ or (-1e6, -1e6 + 1, 0); z[1].default_value, z[2].default_value, z[3].default_value, z[4].default_value = a[0], a[1], a[2], 0

_M = {}
def eye2(name_, h="#888888", eyesShut=.7, gold2=0.0, glow2=0.0, firefly=0.0, h2=None, co=1.0, say=0.0, conoi=6.0, color2=False, outline=None, borderk=0.0, dew_grass=True):
    """fireflies: blend toward color h2 by noise of size co; say: bumpiness; color2: color from an attribute; outline: rim light"""
    if name_ in _M: return _M[name_]
    m = bpy.data.materials.new(name_); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = N["Principled BSDF"]; out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    b.inputs["Roughness"].default_value = eyesShut; b.inputs["Metallic"].default_value = gold2
    col = None
    tc = N.new("ShaderNodeTexCoord")
    if color2:
        a = N.new("ShaderNodeAttribute"); a.attribute_name = "color2"; col = a.outputs["Color"]
        e = N.new("ShaderNodeAttribute"); e.attribute_name = "glow2"; L.new(e.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 5.0
    else:
        b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Emission Color"].default_value = (*lin(h), 1); b.inputs["Emission Strength"].default_value = glow2
    if firefly:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = co; n.inputs["Detail"].default_value = 6; L.new(tc.outputs["Object"], n.inputs["Vector"])
        r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[4].default_value = .38, .62, firefly; L.new(n.outputs[0], r.inputs[0])
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(r.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*lin(h), 1); mx.inputs[7].default_value = (*lin(h2 or "#000000"), 1)
        if col: L.new(col, mx.inputs[6])
        col = mx.outputs[2]
    if col: L.new(col, b.inputs["Base Color"])
    if say:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = conoi; n.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = say; bp.inputs["Distance"].default_value = .5 / conoi * 2; L.new(n.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    s = b.outputs[0]
    if outline:
        lw = N.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .5; p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = 4.5; L.new(lw.outputs["Facing"], p.inputs[0]); ge = N.new("ShaderNodeNewGeometry"); sz = N.new("ShaderNodeSeparateXYZ"); L.new(ge.outputs["Normal"], sz.inputs[0]); hz = N.new("ShaderNodeMapRange"); hz.inputs[1].default_value, hz.inputs[2].default_value = -.35, .8; L.new(sz.outputs["Z"], hz.inputs[0]); q0 = N.new("ShaderNodeMath"); q0.operation = "MULTIPLY"; L.new(p.outputs[0], q0.inputs[0]); L.new(hz.outputs[0], q0.inputs[1]); p = q0
        e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*lin(outline), 1); mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = borderk * .55; L.new(p.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], e.inputs[1])
        ad = N.new("ShaderNodeAddShader"); L.new(s, ad.inputs[0]); L.new(e.outputs[0], ad.inputs[1]); s = ad.outputs[0]
    if dew_grass:
        g = N.new("ShaderNodeGroup"); g.node_tree = MIST["g"]; L.new(s, g.inputs[0]); s = g.outputs[0]
    L.new(s, out.inputs[0]); _M[name_] = m; return m

def Buddha(name_, h, k):
    """pure emissive material"""
    if name_ in _M: return _M[name_]
    m = bpy.data.materials.new(name_); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); e = T.nodes.new("ShaderNodeEmission"); o = T.nodes.new("ShaderNodeOutputMaterial")
    e.inputs[0].default_value = (*lin(h), 1); e.inputs[1].default_value = k; T.links.new(e.outputs[0], o.inputs[0]); _M[name_] = m; m["e"] = 1; return m
def campaign(m, k): next(n for n in m.node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = k

def object_(name_, me=None, parent_=None, p=(0, 0, 0), r=(0, 0, 0), s=1.0, m=None):
    o = bpy.data.objects.new(name_, me); S.collection.objects.link(o); o.parent = parent_; o.location = p; o.rotation_euler = r; o.scale = (s, s, s) if isinstance(s, (int, float)) else s
    if m is not None and me is not None:
        if not me.materials: me.materials.append(m)
        elif me.materials[0] != m: o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    return o

def mesh_grid(vs, fs, smooth_=True, name_="l"):
    me = bpy.data.meshes.new(name_); me.from_pydata([tuple(v) for v in vs], [], fs); me.update()
    if smooth_: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me

class Gop:
    """merge many parts into one mesh, one material per part"""
    def __init__(g): g.v, g.f, g.k, g.m = [], [], [], []
    def addFoe(g, vs, fs, m):
        if m not in g.m: g.m.append(m)
        o = len(g.v); g.v += [tuple(v) for v in vs]; g.f += [tuple(i + o for i in f) for f in fs]; g.k += [g.m.index(m)] * len(fs); return g
    def rotate_(g, D, m, n=16, p=(0, 0, 0), M=None):
        """surface of revolution from [(radius, height)]"""
        vs = [V((r * cos(tau * i / n), r * sin(tau * i / n), z)) for r, z in D for i in range(n)]
        if M: vs = [M @ v for v in vs]
        vs = [v + V(p) for v in vs]; fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(D) - 1) for i in range(n)]
        fs += [tuple(range(n))[::-1], tuple(range((len(D) - 1) * n, len(D) * n))]; return g.addFoe(vs, fs, m)
    def ball2(g, p, r, m, n=14, M=None):
        r = r if isinstance(r, (tuple, list)) else (r,) * 3; k = max(6, n // 2)
        D = [(sin(pi * j / k), cos(pi * j / k)) for j in range(k + 1)]
        vs = [V((max(a, .001) * cos(tau * i / n) * r[0], max(a, .001) * sin(tau * i / n) * r[1], z * r[2])) for a, z in D for i in range(n)]
        if M: vs = [M @ v for v in vs]
        return g.addFoe([v + V(p) for v in vs], [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(k) for i in range(n)] + [tuple(range(n)), tuple(range(k * n, k * n + n))[::-1]], m)
    def pipe(g, D, R, m, n=8):
        D = [V(d) for d in D]; vs = []; a = None
        for i, d in enumerate(D):
            t = (D[min(i + 1, len(D) - 1)] - D[max(i - 1, 0)]).normalized(); a = t.orthogonal().normalized() if a is None else (a - t * a.dot(t)).normalized(); b = t.cross(a); r = R[i] if isinstance(R, (list, tuple)) else R
            vs += [d + (a * cos(tau * k / n) + b * sin(tau * k / n)) * r for k in range(n)]
        fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(D) - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((len(D) - 1) * n, len(D) * n))]
        return g.addFoe(vs, fs, m)
    def panelBox(g, p, s, m, M=None):
        vs = [V((x * s[0] / 2, y * s[1] / 2, z * s[2] / 2)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        if M: vs = [M @ v for v in vs]
        return g.addFoe([v + V(p) for v in vs], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    def rush(g, name_="merge", smooth_=True):
        me = mesh_grid(g.v, g.f, smooth_, name_)
        for m in g.m: me.materials.append(m)
        me.polygons.foreach_set("material_index", g.k); me.update(); return me
def outline_root(o, rootNode=.7):
    """keep sharp edges sharp, smooth the rest"""
    me = o.data; me.set_sharp_from_angle(angle=rootNode); return o

# ---------------------------------------------------------------- characters taken from the game
_ROLE = {}
SPIN2 = Matrix.Rotation(pi / 2, 4, "X")          # game: y is up; Blender: z is up
class Role:
    def __init__(g, name_, outline="#9fc4ff", borderk=.8, eyesShut=.62):
        if name_ not in _ROLE:
            d = json.load(open(os.path.join(EXPORT, name_ + ".json"), encoding="utf8")); d["x"] = json.loads(d["x"]) if isinstance(d["x"], str) else d["x"]; L = []
            for j, q in enumerate(d["x"]["g"]):
                P = np.array(q["p"]).reshape(-1, 3); I = np.array(q["i"] if q["i"] else range(len(P))).reshape(-1, 3)
                K = {}; dual2 = np.zeros(len(P), int); VERT_SRC = []
                for a, p in enumerate(P):
                    k = tuple(np.round(p, 3));
                    if k not in K: K[k] = len(VERT_SRC); VERT_SRC.append(p)
                    dual2[a] = K[k]
                F = []; G = []
                for t in I:
                    w = dual2[t]
                    if len({*w}) == 3: F.append(tuple(int(x) for x in w)); G.append(t)
                me = mesh_grid(VERT_SRC, F, True, f"{name_}{j}"); G = np.array(G, int).reshape(-1)
                for name_2, src, mu in (("color2", q["c"], 1.0), ("glow2", q["e"], 1.0)):
                    A = np.array(src if src else [0] * len(P) * 3, float).reshape(-1, 3); A = (A / 255 if len(A) and A.max() > 4 else A)[G] ** 2 * mu; at = me.color_attributes.new(name_2, "FLOAT_COLOR", "CORNER"); at.data.foreach_set("color", np.c_[A, np.ones(len(A))].astype(np.float32).reshape(-1))
                me.set_sharp_from_angle(angle=1.0); L.append(me)
            _ROLE[name_] = (d["d"], d["x"]["k"], L)
        g.span_, g.camFrame, pendingLean = _ROLE[name_]
        g.m = eye2("shirt_" + name_ + outline, color2=True, eyesShut=eyesShut, say=.12, conoi=26, outline=outline, borderk=borderk)
        g.rootNode = object_("shirt_" + name_); g.o = {}
        g.pendingLean = pendingLean; g.co = {L[0] for L in g.camFrame[g.span_['resting' if 'resting' in g.span_ else 'loi0'][0]]['L']}      # keep only its own meshes, drop any opponent that slipped in
    def _take(g, i, n):
        k = (i, n)
        if k not in g.o: g.o[k] = object_("m", g.pendingLean[i], g.rootNode, m=g.m)
        return g.o[k]
    def perform(g, span_, k, p, orient=0.0, co=1.0, tiltAngle=(0, 0), laps=True, ground_z=True):
        """place a character at p, facing orient (0: toward -y), pose at frame k (fractional frames blend) of the recording"""
        a, n = g.span_[span_]; k = k % n if laps else pinch(k, 0, n - 1.001); i0 = int(k); u = k - i0; f0, f1 = g.camFrame[a + i0], g.camFrame[a + (min(i0 + 1, n - 1) if not laps else (i0 + 1) % n)]
        tally = {}; appear = set()
        def vertMap(f, L):
            M = Matrix([L[1 + r::4][:4] for r in range(4)]); return Matrix.Rotation(-f["m"][3], 4, "Z") @ Matrix.Translation((-f["m"][0], -f["m"][1], 0 if not ground_z else -f["m"][2])) @ SPIN2 @ M
        L1 = {}
        for L in f1["L"]: L1.setdefault(L[0], []).append(L)
        for L in f0["L"]:
            if L[0] not in g.co: continue
            n_ = tally.get(L[0], 0); tally[L[0]] = n_ + 1; o = g._take(L[0], n_); appear.add((L[0], n_)); M = vertMap(f0, L); K = L1.get(L[0], [])
            if u > .01 and n_ < len(K):
                N = vertMap(f1, K[n_]); q0, q1 = M.to_quaternion(), N.to_quaternion(); s0, s1 = M.to_scale(), N.to_scale(); det = M.determinant()
                if det > 0 and N.determinant() > 0: M = Matrix.LocRotScale(M.translation.lerp(N.translation, u), q0.slerp(q1, u), s0.lerp(s1, u))
            o.matrix_local = M
        for k_, o in g.o.items(): o.hide_render = k_ not in appear
        g.rootNode.matrix_local = Matrix.Translation(V(p)) @ Matrix.Rotation(orient, 4, "Z") @ Matrix.Rotation(tiltAngle[0], 4, "X") @ Matrix.Rotation(tiltAngle[1], 4, "Y") @ Matrix.Scale(co, 4)
    def hide(g, a=True):
        for o in g.o.values(): o.hide_render = a

# ---------------------------------------------------------------- clouds: soft camera-facing cards, lit toward the light
PUFF = []
def eyebrow(name_, glow2, darkness, k=1.0, thread=1.0, torn=.9, co=1.6):
    """glow2, darkness: colors on the lit and shadowed sides"""
    if name_ in _M: return _M[name_]
    m = bpy.data.materials.new(name_); m.use_nodes = True; m.surface_render_method = "BLENDED"; T = m.node_tree; N, L = T.nodes, T.links; N.clear()
    def n(t, **kw):
        q = N.new(t); [setattr(q, a, b) for a, b in kw.items()]; return q
    def wake(op, a, b=None):
        q = n("ShaderNodeMath", operation=op); L.new(a, q.inputs[0]) if hasattr(a, "links") else setattr(q.inputs[0], "default_value", a)
        if b is not None: L.new(b, q.inputs[1]) if hasattr(b, "links") else setattr(q.inputs[1], "default_value", b)
        return q.outputs[0]
    tc = n("ShaderNodeTexCoord"); oi = n("ShaderNodeObjectInfo"); isLink = n("ShaderNodeVectorMath", operation="LENGTH"); L.new(tc.outputs["Object"], isLink.inputs[0])
    ad = n("ShaderNodeVectorMath", operation="ADD"); L.new(tc.outputs["Object"], ad.inputs[0]); cb = n("ShaderNodeCombineXYZ"); L.new(wake("MULTIPLY", oi.outputs["Random"], 50.0), cb.inputs[0]); sky_ = n("ShaderNodeValue"); sky_.name = "bind_"; L.new(sky_.outputs[0], cb.inputs[2]); L.new(cb.outputs[0], ad.inputs[1])
    nz = n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = co; nz.inputs["Detail"].default_value = 7; nz.inputs["Roughness"].default_value = .58; L.new(ad.outputs[0], nz.inputs["Vector"])
    al = wake("SUBTRACT", 1.0, isLink.outputs["Value"]); al = wake("ADD", al, wake("MULTIPLY", wake("SUBTRACT", nz.outputs[0], .55), torn * 2))
    mr = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[4].default_value = .05, .75, thread; L.new(al, mr.inputs[0])
    rim_ = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); rim_.inputs[1].default_value, rim_.inputs[2].default_value, rim_.inputs[3].default_value, rim_.inputs[4].default_value = .55, .98, 1, 0; L.new(isLink.outputs["Value"], rim_.inputs[0]); a_ = wake("MULTIPLY", mr.outputs[0], rim_.outputs[0]); a_ = wake("MULTIPLY", a_, oi.outputs["Alpha"])
    hu = n("ShaderNodeVectorMath", operation="DOT_PRODUCT"); hu.name = "orient"; hu.inputs[1].default_value = (0, 1, 0); L.new(tc.outputs["Object"], hu.inputs[0])
    sg = wake("ADD", wake("MULTIPLY", hu.outputs["Value"], .55), wake("MULTIPLY", wake("SUBTRACT", nz.outputs[0], .5), 2.4)); m2 = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); m2.inputs[1].default_value, m2.inputs[2].default_value = -.45, .75; L.new(sg, m2.inputs[0])
    mx = n("ShaderNodeMix", data_type="RGBA"); L.new(m2.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*lin(darkness), 1); mx.inputs[7].default_value = (*lin(glow2), 1)
    e = n("ShaderNodeEmission"); e.inputs[1].default_value = k; L.new(mx.outputs[2], e.inputs[0]); g = n("ShaderNodeGroup"); g.node_tree = MIST["g"]; L.new(e.outputs[0], g.inputs[0]); tr = n("ShaderNodeBsdfTransparent"); ms = n("ShaderNodeMixShader"); L.new(a_, ms.inputs[0]); L.new(tr.outputs[0], ms.inputs[1]); L.new(g.outputs[0], ms.inputs[2]); o = n("ShaderNodeOutputMaterial"); L.new(ms.outputs[0], o.inputs[0])
    _M[name_] = m; return m
_TEMP = [None]
def cloud(m, p, r, a=1.0, det=1.0):
    if "faces_" not in bpy.data.meshes: me = mesh_grid([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], False, "faces_")
    else: me = bpy.data.meshes["faces_"]
    o = object_("cloud", me, None, p, s=(r, r * det, r), m=m)
    if not me.materials: me.materials.append(m)
    o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m; o.color = (1, 1, 1, a); o.visible_shadow = False; o["q"] = random.uniform(-.5, .5) if det > .85 else random.uniform(-.08, .08); PUFF.append(o); return o
def spin_cloud(camera_, sky_=0.0, lamp=None):
    """turn all cloud cards to the camera; den: light position, so clouds are lit from the right side"""
    R = camera_.rotation_euler.to_quaternion(); I = R.inverted()
    for o in PUFF:
        if not o.hide_render: o.rotation_euler = (R @ Euler((0, 0, o["q"])).to_quaternion()).to_euler()
    for m in _M.values():
        if m.node_tree.nodes.get("bind_"):
            m.node_tree.nodes["bind_"].outputs[0].default_value = sky_
            if lamp is not None:
                d = I @ (V(lamp) - camera_.location); m.node_tree.nodes["orient"].inputs[1].default_value = V((d.x, d.y, 0)).normalized()

def cloud_sea(m, R=260, n=170, high_=5.0, co=.035, z=0.0, faces_=(0, 0)):
    """bumpy cloud sea under the soft cards"""
    vs = [];
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = faces_[0] + (i / n * 2 - 1) * R, faces_[1] + (j / n * 2 - 1) * R; p = V((x * co, y * co, 3.3)); h = noise.noise(p) * .6 + abs(noise.noise(p * 2.3)) * .45 + abs(noise.noise(p * 5.1)) * .2 + abs(noise.noise(p * 11)) * .08; vs.append((x, y, z + h * high_))
    o = object_("sign", mesh_grid(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=m); o.visible_shadow = False; return o

# ---------------------------------------------------------------- rocky peaks, stairs, heaven gate, heaven troops
def stone_pillar(R, H, particles, m, n=56, k=64, peak2=.55, isFlat=False, roll_=1.0):
    """a sheer limestone peak"""
    vs = []; q = V((particles * 7.3, particles * 3.1, particles))
    for j in range(k + 1):
        u = j / k
        for i in range(n):
            a = tau * i / n; d = V((cos(a), sin(a), 0)); p = d * 1.4 + V((0, 0, u * H / R * .55)) + q
            r = R * (1.25 - .45 * u ** .8) * (1 - (u ** (7 if isFlat else 4)) * (0 if isFlat else peak2)); s = noise.noise(p * .8) * .5 + abs(noise.noise(p * 2.0)) * -.42 + abs(noise.noise(V((p.x * 3.4, p.y * 3.4, p.z * .8)))) * -.32 + noise.noise(p * 6) * .09
            r *= 1 + s * roll_ * (1 if not isFlat else 1 - .55 * smoothStep(.86, 1, u)); vs.append((d.x * r, d.y * r, u * H + noise.noise(p * 2.5) * R * .10 * (0 if isFlat and u > .97 else 1)))
    vs.append((0, 0, H * (1.0 if isFlat else 1.04))); fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)] + [(k * n + i, k * n + (i + 1) % n, len(vs) - 1) for i in range(n)]
    o = object_("skin", mesh_grid(vs, fs), m=m); outline_root(o, .75); return o

def noose(g, p, h, leaf_, body_, particles=0):
    """windswept pine clinging to the cliff"""
    rd = random.Random(particles); D = [V(p)]; d = V((rd.uniform(-.4, .4), rd.uniform(-.4, .4), 1))
    for i in range(5): D.append(D[-1] + d * h / 5 + V((rd.uniform(-.1, .1) * h, rd.uniform(-.1, .1) * h, 0)))
    g.pipe(D, [h * .045 * (1 - i / 7) for i in range(6)], body_, 6)
    for i in range(2, 6):
        for _ in range(3):
            a = rd.uniform(0, tau); r = h * rd.uniform(.16, .34) * (1.3 - i * .12); c = D[i] + V((cos(a) * r, sin(a) * r, 0)); [g.ball2(c + V((rd.gauss(0, 1), rd.gauss(0, 1), rd.gauss(0, .22))) * h * .10, (h * rd.uniform(.07, .13), h * rd.uniform(.07, .13), h * rd.uniform(.03, .05)), leaf_, 8) for _ in range(6)]

def roof(g, p, w, d, h, sit, border_, bend2=.35):
    """curved roof with upturned corners"""
    n = 14; p = V(p); vs = []
    for s in (0, 1):
        for j in range(n + 1):
            for i in range(n + 1):
                x, y = i / n * 2 - 1, j / n * 2 - 1; e = max(abs(x), abs(y)); z = h * (1 - e) ** 1.25 + bend2 * h * (abs(x * y) ** 2.4) - s * h * .10; k = 1 + .10 * abs(x * y) ** 3; vs.append(p + V((x * w / 2 * k, y * d / 2 * k, z)))
    N = n + 1; q = N * N; fs = [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(n) for i in range(n)] + [(q + (j + 1) * N + i, q + (j + 1) * N + i + 1, q + j * N + i + 1, q + j * N + i) for j in range(n) for i in range(n)]
    B = [i for i in range(n)]; fs += [(q + i, q + i + 1, i + 1, i) for i in B] + [(n * N + i, n * N + i + 1, q + n * N + i + 1, q + n * N + i) for i in B] + [(j * N, (j + 1) * N, q + (j + 1) * N, q + j * N) for j in B] + [(q + j * N + n, q + (j + 1) * N + n, (j + 1) * N + n, j * N + n) for j in B]
    g.addFoe(vs, fs, sit)
    for sx in (-1, 1):
        for sy in (-1, 1): g.pipe([p + V((sx * w / 2 * u * (1 + .10 * u ** 6), sy * d / 2 * u * (1 + .10 * u ** 6), h * (1 - u) ** 1.25 + bend2 * h * u ** 4.8 + h * .03)) for u in [i / 10 for i in range(11)]] + [p + V((sx * w * .575, sy * d * .575, h * (bend2 + .22)))], [h * .045] * 11 + [h * .01], border_, 6)

def sky_gate(high_=60):
    """Southern Heaven Gate: three bays, three roof tiers"""
    g = Gop(); stone2 = eye2("gate_stone", "#7b7f96", .8, firefly=.7, h2="#4a4d63", co=.25, say=.4, conoi=1.2); do = eye2("gate_red", "#8f1f22", .45, firefly=.5, h2="#4d0f14", co=.4); ng = eye2("gate_tile", "#c98a2c", .35, .6, say=.5, conoi=3); vg = eye2("gate_gold", "#ffc24d", .25, .9, glow2=.15)
    k = high_ / 60
    for x in (-30, -11, 11, 30):
        g.rotate_([(3.0, 0), (3.2, 2), (2.3, 3), (2.2, 34), (2.6, 36)], do, 20, (x, 0, 0)); g.rotate_([(3.6, -8), (3.6, 1.6), (3.0, 2.2)], stone2, 20, (x, 0, 0))
        for i in range(26): a = i * .7; g.ball2((x + cos(a) * 2.35, sin(a) * 2.35, 5 + i * 1.05), .55, vg, 8)
    for z, w in ((34, 68), (28, 26)): g.panelBox((0, 0, z), (w, 2.4, 3), do); g.panelBox((0, 0, z + 1.6), (w + 1, 3, .5), vg); g.panelBox((0, 0, z - 1.6), (w + 1, 3, .5), vg)
    g.panelBox((0, -1.6, 32.5), (15, .7, 5.5), vg); g.panelBox((0, -1.9, 32.5), (13.6, .6, 4.2), eye2("name_plaque", "#1c2c5c", .4))
    for i in range(18): g.panelBox((-31 + i * 3.65, 0, 37.2), (1.2, 7, 1.6), vg if i % 2 else do)
    roof(g, (0, 0, 38), 46, 15, 11, ng, vg); roof(g, (-29, 0, 37), 24, 12, 8, ng, vg); roof(g, (29, 0, 37), 24, 12, 8, ng, vg); g.panelBox((0, 0, 46.5), (22, 6, 6), do); roof(g, (0, 0, 49), 34, 13, 11, ng, vg)
    o = object_("gate", g.rush(), s=k); outline_root(o); return o

def sky_soldier():
    """heaven soldier: scale armor, pointed helmet, long spear"""
    g = Gop(); gi = eye2("armor", "#8d6b3a", .34, .85, firefly=.6, h2="#3c2c1c", co=5, say=.3, conoi=14, outline="#a8c4ff", borderk=.25); shirt_ = eye2("cloth_red", "#7c1a1f", .8, firefly=.5, h2="#3a0c12", co=3); lamp = eye2("lamp", "#15131c", .8); th = eye2("steel", "#c9d4e8", .2, .95, outline="#cfe0ff", borderk=.25); time_ = Buddha("soldier_eye", "#8fd0ff", 7); go = eye2("go", "#3a2418", .7)
    g.rotate_([(.44, 0), (.42, .25), (.33, .7), (.27, .92)], shirt_, 14); g.rotate_([(.36, .62), (.35, .7), (.30, .95), (.36, 1.25), (.33, 1.46), (.16, 1.55)], gi, 16)
    for i in range(8): a = tau * i / 8; g.panelBox((cos(a) * .37, sin(a) * .37, .62), (.05, .22, .42), gi, Matrix.Rotation(a, 3, "Z"))
    for s in (-1, 1):
        g.ball2((s * .42, 0, 1.42), (.22, .21, .09), gi, 12, Matrix.Rotation(s * .5, 3, "Y")); g.ball2((s * .46, 0, 1.33), (.21, .20, .08), gi, 12, Matrix.Rotation(s * .6, 3, "Y")); g.pipe([(s * .45, 0, 1.3), (s * .50, -.10, 1.05), (s * .44, -.30, .98)], [.095, .08, .07], shirt_, 8); g.ball2((s * .44, -.32, .98), .085, gi, 8)
    g.ball2((0, -.01, 1.72), (.19, .20, .22), lamp, 14); g.rotate_([(.26, 1.72), (.25, 1.80), (.20, 1.95), (.07, 2.06), (.025, 2.22)], gi, 14); g.rotate_([(.30, 1.74), (.31, 1.77), (.24, 1.80)], th, 14); g.pipe([(0, 0, 2.2), (0, .08, 2.36), (0, .30, 2.36), (0, .46, 2.12)], [.03, .07, .07, .01], shirt_, 7)
    for s in (-1, 1): g.ball2((s * .075, -.185, 1.70), (.035, .02, .014), time_, 6)
    g.pipe([(.44, -.33, 0), (.44, -.33, 2.75)], .022, go, 6); g.addFoe([(.44, -.33, 3.25), (.51, -.33, 2.88), (.44, -.30, 2.75), (.37, -.33, 2.88), (.44, -.36, 2.86)], [(0, 1, 2), (0, 2, 3), (0, 4, 1), (0, 3, 4), (4, 3, 2), (4, 2, 1)], th); g.rotate_([(.02, 2.55), (.075, 2.62), (.03, 2.74)], shirt_, 8, (.44, -.33, 0))
    me = g.rush("bell2"); me.set_sharp_from_angle(angle=.8); return me

class Neck:
    """pennants fluttering in the wind, a few phases shared by the whole flag forest"""
    def __init__(g, n=4, w=2.2, h=3.4, color_="#9c1d22"):
        g.n, g.w, g.h = n, w, h; g.m = eye2("neck" + color_, color_, .75, firefly=.4, h2="#3e0a10", co=1.2, outline="#ff9a70", borderk=.25); g.vg = eye2("neck_trim", "#e8b04a", .4, .6); g.drought = eye2("grass_stem", "#2b1c16", .7); g.me = []
        for q in range(n):
            vs, fs, k = g._static(0, q); me = mesh_grid(vs, fs); me.materials.append(g.m); me.materials.append(g.vg); me.materials.append(g.drought); me.polygons.foreach_set("material_index", k); g.me.append(me)
    def _static(g, t, q):
        A, B = 14, 8; vs = []; k = []
        for j in range(B + 1):
            for i in range(A + 1):
                u, v_ = i / A, j / B; L = 1 - .45 * abs(v_ - .5) * 2 if False else 1; x = u * g.w * (1 - .25 * (abs(v_ - .5) < .2) * u); w = .26 * u * sin(6.5 * u - 6 * t + q * 1.7 + v_ * 1.6) + .10 * u * sin(13 * u - 9.5 * t + q); vs.append((x, w, 5.0 + (v_ - .5) * g.h - .22 * u * u))
        fs = [(j * (A + 1) + i, j * (A + 1) + i + 1, (j + 1) * (A + 1) + i + 1, (j + 1) * (A + 1) + i) for j in range(B) for i in range(A)]; k = [1 if j in (0, B - 1) or i == A - 1 else 0 for j in range(B) for i in range(A)]
        o = len(vs)
        for z in (0, 7.4): vs += [(.05 * cos(tau * i / 6), .05 * sin(tau * i / 6), z) for i in range(6)]
        fs += [(o + i, o + (i + 1) % 6, o + 6 + (i + 1) % 6, o + 6 + i) for i in range(6)]; k += [2] * 6; vs.append((0, 0, 8.0)); fs += [(o + 6 + i, o + 6 + (i + 1) % 6, len(vs) - 1) for i in range(6)]; k += [1] * 6
        return vs, fs, k
    def Buddha(g, t):
        for q, me in enumerate(g.me): me.vertices.foreach_set("co", np.array(g._static(t, q)[0], np.float32).reshape(-1)); me.update()

class Scarf:
    """scarf trailing behind the shoulders, computed from the path"""
    def __init__(g, m, sash_=2.6, dragon_=.34, n=22): g.n, g.d, g.w = n, sash_, dragon_; g.o = object_("scarf", mesh_grid([(0, 0, 0)] * (n + 1) * 3, [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(n) for j in range(2)]), m=m)
    def soar(g, base_, orient, t, shard=1.0, phase=0.0, roll_=.10):
        """goc_: tie point; orient: wind direction"""
        p = V(base_); h = V(orient).normalized(); sideSign = h.cross(V((0, 0, 1))).normalized(); tr = sideSign.cross(h); vs = []
        for i in range(g.n + 1):
            u = i / g.n; q = p + h * u * g.d + tr * (sin(u * 7 - t * 9 + phase) * .24 * u * shard - .5 * u * u * (1.2 - shard)) + sideSign * (sin(u * 5 - t * 6.3 + phase * 2) * .26 * u); w = g.w * (1 - .45 * u) * (.5 + .5 * smoothStep(0, .15, u)); x = (tr * cos(sin(u * 4 - t * 5 + phase) * .9) + sideSign * sin(sin(u * 4 - t * 5 + phase) * .9))
            for k in (-1, 0, 1): vs.append(q + x * k * w / 2 + sideSign * roll_ * .3 * (k == 0))
        g.o.data.vertices.foreach_set("co", np.array([tuple(v) for v in vs], np.float32).reshape(-1)); g.o.data.update()

class Set_:
    """forked lightning, shape varies with the seed"""
    def __init__(g, m, ledger=1): g.o = object_("set", mesh_grid([(0, 0, 0)] * 3, [(0, 1, 2)]), m=m); g.m = m
    def strike_(g, a, b, particles, r=.25, snap2=.16, fast=4):
        rd = random.Random(particles); G = Gop()
        def drawCmd(a, b, r, depth_):
            D = [V(a), V(b)]; L = (D[1] - D[0]).length
            for k in range(5):
                N = [D[0]]
                for p, q in zip(D, D[1:]): c = (p + q) / 2 + V([rd.uniform(-1, 1) for _ in range(3)]) * L * snap2 * .55 ** k; N += [c, q]
                D = N
            G.pipe(D, [r * (1 - .7 * i / len(D)) for i in range(len(D))], g.m, 5)
            if depth_:
                for _ in range(fast): i = rd.randrange(4, len(D) - 6); d = (D[-1] - D[0]).normalized(); drawCmd(D[i], D[i] + (d + V([rd.uniform(-.8, .8) for _ in range(3)])) * L * rd.uniform(.12, .34), r * .45, depth_ - 1)
        drawCmd(a, b, r, 1); prev2 = g.o.data; g.o.data = G.rush("set"); g.o.hide_render = False; bpy.data.meshes.remove(prev2)
    def hideAll2(g): g.o.hide_render = True

# ---------------------------------------------------------------- sky, lights, camera
def sky(leg, peak2, k=1.0, between=.32, tail2=None):
    w = S.world or bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; T = w.node_tree; T.nodes.clear(); n = T.nodes.new; tc = n("ShaderNodeTexCoord"); x = n("ShaderNodeSeparateXYZ"); T.links.new(tc.outputs["Generated"], x.inputs[0]); r = n("ShaderNodeValToRGB"); T.links.new(x.outputs["Z"], r.inputs[0]); r.color_ramp.interpolation = "EASE"
    e = r.color_ramp.elements; e[0].position, e[1].position = 0, between; e[0].color = (*lin(leg), 1); e[1].color = (*lin(peak2), 1); b = n("ShaderNodeBackground"); b.name = "backdrop"; b.inputs[1].default_value = k; T.links.new(r.outputs[0], b.inputs[0]); o = n("ShaderNodeOutputWorld"); T.links.new(b.outputs[0], o.inputs[0]); return b
def sky_star(n=500, R=900, upper_=.02, k=3.0):
    vs, fs = [], []
    for i in range(n):
        a, z = random.uniform(0, tau), random.uniform(upper_, 1) ** 1.3; d = V((cos(a) * math.sqrt(1 - z * z), sin(a) * math.sqrt(1 - z * z), z)); u = d.orthogonal().normalized(); w = d.cross(u); r = R * random.uniform(.0006, .0017) * (1.9 if random.random() < .05 else 1); o = len(vs); vs += [d * R + u * r, d * R + w * r, d * R - u * r, d * R - w * r]; fs.append((o, o + 1, o + 2, o + 3))
    return object_("sky_star", mesh_grid(vs, fs, False), m=Buddha("sky_star", "#dfe8ff", k))
def lamp(kind_, h, e, p=(0, 0, 0), gaze=None, r=.3, base_=.02):
    l = bpy.data.lights.new("d", kind_); l.color = lin(h); l.energy = e
    if kind_ == "SUN": l.angle = base_
    else: l.shadow_soft_size = r
    o = bpy.data.objects.new("d", l); S.collection.objects.link(o); o.location = p
    if gaze is not None: o.rotation_euler = (V(gaze) - V(p)).to_track_quat("-Z", "Y").to_euler()
    return o
def camera_():
    c = bpy.data.cameras.new("m"); c.clip_end = 4000; c.clip_start = .05; o = bpy.data.objects.new("m", c); S.collection.objects.link(o); S.camera = o; return o
def gaze(o, p, q, pipe_=35, flipOver=0.0, sharpness=None, stitch=None):
    p, q = V(p), V(q); o.location = p; o.rotation_euler = ((q - p).to_track_quat("-Z", "Y") @ Euler((0, 0, flipOver)).to_quaternion()).to_euler(); o.data.lens = pipe_; o.data.dof.use_dof = sharpness is not None
    if sharpness is not None: o.data.dof.focus_distance = sharpness; o.data.dof.aperture_fstop = stitch or 1.4
def shake2(t, k): return V((noise.noise(V((t * 9, 0, 1))), noise.noise(V((t * 9, 5, 2))), noise.noise(V((t * 9, 9, 3))))) * k
def on_screen(o, p):
    """screen coordinates 0..1 (top-left origin), and whether it is in front of the camera"""
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); a = w(S, o, V(p)); return [a.x, 1 - a.y, a.z]
def flying_seed(n, particles=1):
    rd = random.Random(particles); return [(V((rd.uniform(-1, 1), rd.uniform(-1, 1), rd.uniform(-1, 1))), rd.random(), rd.random()) for _ in range(n)]
def dust_(m, n, r):
    """a cluster of glowing particles in one mesh; returns a function to set positions"""
    vs = [(0, 0, 0)] * n * 6; fs = [tuple(i * 6 + j for j in f) for i in range(n) for f in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]; o = object_("dustPuff", mesh_grid(vs, fs, False), m=m); o.visible_shadow = False
    T = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32)
    def ground(P, R=None, K=None):
        P = np.array(P, np.float32).reshape(n, 1, 3); R = np.full((n, 1, 1), r, np.float32) if R is None else np.array(R, np.float32).reshape(n, 1, 1) * r; Q = P + T[None] * R
        if K is not None: Q += (np.array([0, 0, 0, 0, .5, -.5], np.float32)[None, :, None]) * np.array(K, np.float32).reshape(n, 1, 3)
        o.data.vertices.foreach_set("co", Q.reshape(-1)); o.data.update()
    return o, ground
