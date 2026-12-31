"""Toolkit for the epic-style opening film (blender3d/opening2.py): characters taken straight from the game, heaven troops, rocky peaks, clouds, lightning, distance fog.
   Characters: _tam/xuat/<id>.json, recorded from the running game with _tam/xuat_vai2.js (geometry and per-frame matrices, 24 frames/second)."""
import bpy, os, json, math, random
import numpy as np
from math import sin, cos, pi, tau, exp
from mathutils import Vector, Matrix, Euler, noise

GOC_DIA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XUAT = os.path.join(GOC_DIA, "_tam", "xuat")
V = Vector
S = None

def kep(x, a=0.0, b=1.0): return max(a, min(b, x))
def muot(a, b, t):
    u = kep((t - a) / (b - a)); return u * u * (3 - 2 * u)
def tron(a, b, u): return a + (b - a) * u
def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def fbm(p, o=4):
    return noise.fractal(p, 1.0, 2.0, o)

def moi(rong=1600, cao=672, mau=20):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = "BLENDER_EEVEE"; S.render.resolution_x, S.render.resolution_y = rong, cao
    S.render.image_settings.file_format = "OPEN_EXR"; S.render.image_settings.color_depth = "16"; S.render.image_settings.exr_codec = "DWAA"
    S.view_settings.view_transform = "Standard"; S.eevee.taa_render_samples = mau
    for k, v in (("use_raytracing", False), ("use_shadows", True), ("shadow_ray_count", 1), ("shadow_step_count", 4)):
        try: setattr(S.eevee, k, v)
        except Exception: pass
    _M.clear(); _VAI.clear(); PUFF.clear(); _suong()
    return S

# ---------------------------------------------------------------- distance fog, shared by all materials
SUONG = {}
def _suong():
    g = bpy.data.node_groups.new("Suong", "ShaderNodeTree")
    g.interface.new_socket("S", in_out="INPUT", socket_type="NodeSocketShader"); g.interface.new_socket("S", in_out="OUTPUT", socket_type="NodeSocketShader")
    N, L = g.nodes, g.links; i, o = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    cd = N.new("ShaderNodeCameraData"); mr = N.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; L.new(cd.outputs["View Distance"], mr.inputs[0])
    geo = N.new("ShaderNodeNewGeometry"); xyz = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], xyz.inputs[0])
    mz = N.new("ShaderNodeMapRange"); mz.interpolation_type = "SMOOTHSTEP"; L.new(xyz.outputs["Z"], mz.inputs[0])
    mx = N.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; L.new(mr.outputs[0], mx.inputs[0]); L.new(mz.outputs[0], mx.inputs[1])
    e = N.new("ShaderNodeEmission"); mix = N.new("ShaderNodeMixShader")
    L.new(mx.outputs[0], mix.inputs[0]); L.new(i.outputs[0], mix.inputs[1]); L.new(e.outputs[0], mix.inputs[2]); L.new(mix.outputs[0], o.inputs[0])
    SUONG.update(g=g, d=mr, z=mz, e=e)
    suong("#101830", 1e5, 2e5)
def suong(h, gan, xa, muc=1.0, sang=1.0, thap=None):
    """h color; gan..xa: fade distance up to amount muc; thap=(bottom z, top z, amount): low-lying fog"""
    SUONG["e"].inputs[0].default_value = (*(lin(h) if isinstance(h, str) else h), 1); SUONG["e"].inputs[1].default_value = sang
    d = SUONG["d"].inputs; d[1].default_value, d[2].default_value, d[3].default_value, d[4].default_value = gan, xa, 0, muc
    z = SUONG["z"].inputs; a = thap or (-1e6, -1e6 + 1, 0); z[1].default_value, z[2].default_value, z[3].default_value, z[4].default_value = a[0], a[1], a[2], 0

_M = {}
def mat(ten, h="#888888", nham=.7, kim=0.0, sang=0.0, dom=0.0, h2=None, co=1.0, noi=0.0, conoi=6.0, mau=False, vien=None, vienk=0.0, co_suong=True):
    """dom: blend toward color h2 by noise of size co; noi: bumpiness; mau: color from an attribute; vien: rim light"""
    if ten in _M: return _M[ten]
    m = bpy.data.materials.new(ten); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = N["Principled BSDF"]; out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    b.inputs["Roughness"].default_value = nham; b.inputs["Metallic"].default_value = kim
    col = None
    tc = N.new("ShaderNodeTexCoord")
    if mau:
        a = N.new("ShaderNodeAttribute"); a.attribute_name = "mau"; col = a.outputs["Color"]
        e = N.new("ShaderNodeAttribute"); e.attribute_name = "sang"; L.new(e.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 5.0
    else:
        b.inputs["Base Color"].default_value = (*lin(h), 1); b.inputs["Emission Color"].default_value = (*lin(h), 1); b.inputs["Emission Strength"].default_value = sang
    if dom:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = co; n.inputs["Detail"].default_value = 6; L.new(tc.outputs["Object"], n.inputs["Vector"])
        r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[4].default_value = .38, .62, dom; L.new(n.outputs[0], r.inputs[0])
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(r.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*lin(h), 1); mx.inputs[7].default_value = (*lin(h2 or "#000000"), 1)
        if col: L.new(col, mx.inputs[6])
        col = mx.outputs[2]
    if col: L.new(col, b.inputs["Base Color"])
    if noi:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = conoi; n.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = noi; bp.inputs["Distance"].default_value = .5 / conoi * 2; L.new(n.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    s = b.outputs[0]
    if vien:
        lw = N.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .5; p = N.new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = 4.5; L.new(lw.outputs["Facing"], p.inputs[0]); ge = N.new("ShaderNodeNewGeometry"); sz = N.new("ShaderNodeSeparateXYZ"); L.new(ge.outputs["Normal"], sz.inputs[0]); hz = N.new("ShaderNodeMapRange"); hz.inputs[1].default_value, hz.inputs[2].default_value = -.35, .8; L.new(sz.outputs["Z"], hz.inputs[0]); q0 = N.new("ShaderNodeMath"); q0.operation = "MULTIPLY"; L.new(p.outputs[0], q0.inputs[0]); L.new(hz.outputs[0], q0.inputs[1]); p = q0
        e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*lin(vien), 1); mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = vienk * .55; L.new(p.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], e.inputs[1])
        ad = N.new("ShaderNodeAddShader"); L.new(s, ad.inputs[0]); L.new(e.outputs[0], ad.inputs[1]); s = ad.outputs[0]
    if co_suong:
        g = N.new("ShaderNodeGroup"); g.node_tree = SUONG["g"]; L.new(s, g.inputs[0]); s = g.outputs[0]
    L.new(s, out.inputs[0]); _M[ten] = m; return m

def phat(ten, h, k):
    """pure emissive material"""
    if ten in _M: return _M[ten]
    m = bpy.data.materials.new(ten); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); e = T.nodes.new("ShaderNodeEmission"); o = T.nodes.new("ShaderNodeOutputMaterial")
    e.inputs[0].default_value = (*lin(h), 1); e.inputs[1].default_value = k; T.links.new(e.outputs[0], o.inputs[0]); _M[ten] = m; m["e"] = 1; return m
def chinh_phat(m, k): next(n for n in m.node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = k

def vat(ten, me=None, cha=None, p=(0, 0, 0), r=(0, 0, 0), s=1.0, m=None):
    o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); o.parent = cha; o.location = p; o.rotation_euler = r; o.scale = (s, s, s) if isinstance(s, (int, float)) else s
    if m is not None and me is not None:
        if not me.materials: me.materials.append(m)
        elif me.materials[0] != m: o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m
    return o

def luoi(vs, fs, muot_=True, ten="l"):
    me = bpy.data.meshes.new(ten); me.from_pydata([tuple(v) for v in vs], [], fs); me.update()
    if muot_: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me

class Gop:
    """merge many parts into one mesh, one material per part"""
    def __init__(g): g.v, g.f, g.k, g.m = [], [], [], []
    def them(g, vs, fs, m):
        if m not in g.m: g.m.append(m)
        o = len(g.v); g.v += [tuple(v) for v in vs]; g.f += [tuple(i + o for i in f) for f in fs]; g.k += [g.m.index(m)] * len(fs); return g
    def xoay(g, D, m, n=16, p=(0, 0, 0), M=None):
        """surface of revolution from [(radius, height)]"""
        vs = [V((r * cos(tau * i / n), r * sin(tau * i / n), z)) for r, z in D for i in range(n)]
        if M: vs = [M @ v for v in vs]
        vs = [v + V(p) for v in vs]; fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(D) - 1) for i in range(n)]
        fs += [tuple(range(n))[::-1], tuple(range((len(D) - 1) * n, len(D) * n))]; return g.them(vs, fs, m)
    def cau(g, p, r, m, n=14, M=None):
        r = r if isinstance(r, (tuple, list)) else (r,) * 3; k = max(6, n // 2)
        D = [(sin(pi * j / k), cos(pi * j / k)) for j in range(k + 1)]
        vs = [V((max(a, .001) * cos(tau * i / n) * r[0], max(a, .001) * sin(tau * i / n) * r[1], z * r[2])) for a, z in D for i in range(n)]
        if M: vs = [M @ v for v in vs]
        return g.them([v + V(p) for v in vs], [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(k) for i in range(n)] + [tuple(range(n)), tuple(range(k * n, k * n + n))[::-1]], m)
    def ong(g, D, R, m, n=8):
        D = [V(d) for d in D]; vs = []; a = None
        for i, d in enumerate(D):
            t = (D[min(i + 1, len(D) - 1)] - D[max(i - 1, 0)]).normalized(); a = t.orthogonal().normalized() if a is None else (a - t * a.dot(t)).normalized(); b = t.cross(a); r = R[i] if isinstance(R, (list, tuple)) else R
            vs += [d + (a * cos(tau * k / n) + b * sin(tau * k / n)) * r for k in range(n)]
        fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(D) - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((len(D) - 1) * n, len(D) * n))]
        return g.them(vs, fs, m)
    def hop(g, p, s, m, M=None):
        vs = [V((x * s[0] / 2, y * s[1] / 2, z * s[2] / 2)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        if M: vs = [M @ v for v in vs]
        return g.them([v + V(p) for v in vs], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    def xong(g, ten="gop", muot_=True):
        me = luoi(g.v, g.f, muot_, ten)
        for m in g.m: me.materials.append(m)
        me.polygons.foreach_set("material_index", g.k); me.update(); return me
def goc_net(o, goc=.7):
    """keep sharp edges sharp, smooth the rest"""
    me = o.data; me.set_sharp_from_angle(angle=goc); return o

# ---------------------------------------------------------------- characters taken from the game
_VAI = {}
XOAY = Matrix.Rotation(pi / 2, 4, "X")          # game: y is up; Blender: z is up
class Vai:
    def __init__(g, ten, vien="#9fc4ff", vienk=.8, nham=.62):
        if ten not in _VAI:
            d = json.load(open(os.path.join(XUAT, ten + ".json"), encoding="utf8")); d["x"] = json.loads(d["x"]) if isinstance(d["x"], str) else d["x"]; L = []
            for j, q in enumerate(d["x"]["g"]):
                P = np.array(q["p"]).reshape(-1, 3); I = np.array(q["i"] if q["i"] else range(len(P))).reshape(-1, 3)
                K = {}; doi = np.zeros(len(P), int); VS = []
                for a, p in enumerate(P):
                    k = tuple(np.round(p, 3));
                    if k not in K: K[k] = len(VS); VS.append(p)
                    doi[a] = K[k]
                F = []; G = []
                for t in I:
                    w = doi[t]
                    if len({*w}) == 3: F.append(tuple(int(x) for x in w)); G.append(t)
                me = luoi(VS, F, True, f"{ten}{j}"); G = np.array(G, int).reshape(-1)
                for ten_, src, mu in (("mau", q["c"], 1.0), ("sang", q["e"], 1.0)):
                    A = np.array(src if src else [0] * len(P) * 3, float).reshape(-1, 3); A = (A / 255 if len(A) and A.max() > 4 else A)[G] ** 2 * mu; at = me.color_attributes.new(ten_, "FLOAT_COLOR", "CORNER"); at.data.foreach_set("color", np.c_[A, np.ones(len(A))].astype(np.float32).reshape(-1))
                me.set_sharp_from_angle(angle=1.0); L.append(me)
            _VAI[ten] = (d["d"], d["x"]["k"], L)
        g.doan, g.khung, LM = _VAI[ten]
        g.m = mat("vai_" + ten + vien, mau=True, nham=nham, noi=.12, conoi=26, vien=vien, vienk=vienk)
        g.goc = vat("vai_" + ten); g.o = {}
        g.LM = LM; g.co = {L[0] for L in g.khung[g.doan['nghi' if 'nghi' in g.doan else 'loi0'][0]]['L']}      # keep only its own meshes, drop any opponent that slipped in
    def _lay(g, i, n):
        k = (i, n)
        if k not in g.o: g.o[k] = vat("m", g.LM[i], g.goc, m=g.m)
        return g.o[k]
    def dien(g, doan, k, p, huong=0.0, co=1.0, nghieng=(0, 0), lap=True, dat_z=True):
        """place a character at p, facing huong (0: toward -y), pose at frame k (fractional frames blend) of the recording"""
        a, n = g.doan[doan]; k = k % n if lap else kep(k, 0, n - 1.001); i0 = int(k); u = k - i0; f0, f1 = g.khung[a + i0], g.khung[a + (min(i0 + 1, n - 1) if not lap else (i0 + 1) % n)]
        dem = {}; hien = set()
        def ma(f, L):
            M = Matrix([L[1 + r::4][:4] for r in range(4)]); return Matrix.Rotation(-f["m"][3], 4, "Z") @ Matrix.Translation((-f["m"][0], -f["m"][1], 0 if not dat_z else -f["m"][2])) @ XOAY @ M
        L1 = {}
        for L in f1["L"]: L1.setdefault(L[0], []).append(L)
        for L in f0["L"]:
            if L[0] not in g.co: continue
            n_ = dem.get(L[0], 0); dem[L[0]] = n_ + 1; o = g._lay(L[0], n_); hien.add((L[0], n_)); M = ma(f0, L); K = L1.get(L[0], [])
            if u > .01 and n_ < len(K):
                N = ma(f1, K[n_]); q0, q1 = M.to_quaternion(), N.to_quaternion(); s0, s1 = M.to_scale(), N.to_scale(); det = M.determinant()
                if det > 0 and N.determinant() > 0: M = Matrix.LocRotScale(M.translation.lerp(N.translation, u), q0.slerp(q1, u), s0.lerp(s1, u))
            o.matrix_local = M
        for k_, o in g.o.items(): o.hide_render = k_ not in hien
        g.goc.matrix_local = Matrix.Translation(V(p)) @ Matrix.Rotation(huong, 4, "Z") @ Matrix.Rotation(nghieng[0], 4, "X") @ Matrix.Rotation(nghieng[1], 4, "Y") @ Matrix.Scale(co, 4)
    def an(g, a=True):
        for o in g.o.values(): o.hide_render = a

# ---------------------------------------------------------------- clouds: soft camera-facing cards, lit toward the light
PUFF = []
def mat_may(ten, sang, toi, k=1.0, day=1.0, rach=.9, co=1.6):
    """sang, toi: colors on the lit and shadowed sides"""
    if ten in _M: return _M[ten]
    m = bpy.data.materials.new(ten); m.use_nodes = True; m.surface_render_method = "BLENDED"; T = m.node_tree; N, L = T.nodes, T.links; N.clear()
    def n(t, **kw):
        q = N.new(t); [setattr(q, a, b) for a, b in kw.items()]; return q
    def tinh(op, a, b=None):
        q = n("ShaderNodeMath", operation=op); L.new(a, q.inputs[0]) if hasattr(a, "links") else setattr(q.inputs[0], "default_value", a)
        if b is not None: L.new(b, q.inputs[1]) if hasattr(b, "links") else setattr(q.inputs[1], "default_value", b)
        return q.outputs[0]
    tc = n("ShaderNodeTexCoord"); oi = n("ShaderNodeObjectInfo"); ln = n("ShaderNodeVectorMath", operation="LENGTH"); L.new(tc.outputs["Object"], ln.inputs[0])
    ad = n("ShaderNodeVectorMath", operation="ADD"); L.new(tc.outputs["Object"], ad.inputs[0]); cb = n("ShaderNodeCombineXYZ"); L.new(tinh("MULTIPLY", oi.outputs["Random"], 50.0), cb.inputs[0]); troi_ = n("ShaderNodeValue"); troi_.name = "troi"; L.new(troi_.outputs[0], cb.inputs[2]); L.new(cb.outputs[0], ad.inputs[1])
    nz = n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = co; nz.inputs["Detail"].default_value = 7; nz.inputs["Roughness"].default_value = .58; L.new(ad.outputs[0], nz.inputs["Vector"])
    al = tinh("SUBTRACT", 1.0, ln.outputs["Value"]); al = tinh("ADD", al, tinh("MULTIPLY", tinh("SUBTRACT", nz.outputs[0], .55), rach * 2))
    mr = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[4].default_value = .05, .75, day; L.new(al, mr.inputs[0])
    ria = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); ria.inputs[1].default_value, ria.inputs[2].default_value, ria.inputs[3].default_value, ria.inputs[4].default_value = .55, .98, 1, 0; L.new(ln.outputs["Value"], ria.inputs[0]); a_ = tinh("MULTIPLY", mr.outputs[0], ria.outputs[0]); a_ = tinh("MULTIPLY", a_, oi.outputs["Alpha"])
    hu = n("ShaderNodeVectorMath", operation="DOT_PRODUCT"); hu.name = "huong"; hu.inputs[1].default_value = (0, 1, 0); L.new(tc.outputs["Object"], hu.inputs[0])
    sg = tinh("ADD", tinh("MULTIPLY", hu.outputs["Value"], .55), tinh("MULTIPLY", tinh("SUBTRACT", nz.outputs[0], .5), 2.4)); m2 = n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); m2.inputs[1].default_value, m2.inputs[2].default_value = -.45, .75; L.new(sg, m2.inputs[0])
    mx = n("ShaderNodeMix", data_type="RGBA"); L.new(m2.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*lin(toi), 1); mx.inputs[7].default_value = (*lin(sang), 1)
    e = n("ShaderNodeEmission"); e.inputs[1].default_value = k; L.new(mx.outputs[2], e.inputs[0]); g = n("ShaderNodeGroup"); g.node_tree = SUONG["g"]; L.new(e.outputs[0], g.inputs[0]); tr = n("ShaderNodeBsdfTransparent"); ms = n("ShaderNodeMixShader"); L.new(a_, ms.inputs[0]); L.new(tr.outputs[0], ms.inputs[1]); L.new(g.outputs[0], ms.inputs[2]); o = n("ShaderNodeOutputMaterial"); L.new(ms.outputs[0], o.inputs[0])
    _M[ten] = m; return m
_TAM = [None]
def may(m, p, r, a=1.0, det=1.0):
    if "tam" not in bpy.data.meshes: me = luoi([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], False, "tam")
    else: me = bpy.data.meshes["tam"]
    o = vat("may", me, None, p, s=(r, r * det, r), m=m)
    if not me.materials: me.materials.append(m)
    o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m; o.color = (1, 1, 1, a); o.visible_shadow = False; o["q"] = random.uniform(-.5, .5) if det > .85 else random.uniform(-.08, .08); PUFF.append(o); return o
def xoay_may(may_quay, troi_=0.0, den=None):
    """turn all cloud cards to the camera; den: light position, so clouds are lit from the right side"""
    R = may_quay.rotation_euler.to_quaternion(); I = R.inverted()
    for o in PUFF:
        if not o.hide_render: o.rotation_euler = (R @ Euler((0, 0, o["q"])).to_quaternion()).to_euler()
    for m in _M.values():
        if m.node_tree.nodes.get("troi"):
            m.node_tree.nodes["troi"].outputs[0].default_value = troi_
            if den is not None:
                d = I @ (V(den) - may_quay.location); m.node_tree.nodes["huong"].inputs[1].default_value = V((d.x, d.y, 0)).normalized()

def bien_may(m, R=260, n=170, cao=5.0, co=.035, z=0.0, tam=(0, 0)):
    """bumpy cloud sea under the soft cards"""
    vs = [];
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = tam[0] + (i / n * 2 - 1) * R, tam[1] + (j / n * 2 - 1) * R; p = V((x * co, y * co, 3.3)); h = noise.noise(p) * .6 + abs(noise.noise(p * 2.3)) * .45 + abs(noise.noise(p * 5.1)) * .2 + abs(noise.noise(p * 11)) * .08; vs.append((x, y, z + h * cao))
    o = vat("bien", luoi(vs, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]), m=m); o.visible_shadow = False; return o

# ---------------------------------------------------------------- rocky peaks, stairs, heaven gate, heaven troops
def cot_da(R, H, hat, m, n=56, k=64, dinh=.55, phang=False, ro=1.0):
    """a sheer limestone peak"""
    vs = []; q = V((hat * 7.3, hat * 3.1, hat))
    for j in range(k + 1):
        u = j / k
        for i in range(n):
            a = tau * i / n; d = V((cos(a), sin(a), 0)); p = d * 1.4 + V((0, 0, u * H / R * .55)) + q
            r = R * (1.25 - .45 * u ** .8) * (1 - (u ** (7 if phang else 4)) * (0 if phang else dinh)); s = noise.noise(p * .8) * .5 + abs(noise.noise(p * 2.0)) * -.42 + abs(noise.noise(V((p.x * 3.4, p.y * 3.4, p.z * .8)))) * -.32 + noise.noise(p * 6) * .09
            r *= 1 + s * ro * (1 if not phang else 1 - .55 * muot(.86, 1, u)); vs.append((d.x * r, d.y * r, u * H + noise.noise(p * 2.5) * R * .10 * (0 if phang and u > .97 else 1)))
    vs.append((0, 0, H * (1.0 if phang else 1.04))); fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(k) for i in range(n)] + [(k * n + i, k * n + (i + 1) % n, len(vs) - 1) for i in range(n)]
    o = vat("da", luoi(vs, fs), m=m); goc_net(o, .75); return o

def thong(g, p, h, la, than_, hat=0):
    """windswept pine clinging to the cliff"""
    rd = random.Random(hat); D = [V(p)]; d = V((rd.uniform(-.4, .4), rd.uniform(-.4, .4), 1))
    for i in range(5): D.append(D[-1] + d * h / 5 + V((rd.uniform(-.1, .1) * h, rd.uniform(-.1, .1) * h, 0)))
    g.ong(D, [h * .045 * (1 - i / 7) for i in range(6)], than_, 6)
    for i in range(2, 6):
        for _ in range(3):
            a = rd.uniform(0, tau); r = h * rd.uniform(.16, .34) * (1.3 - i * .12); c = D[i] + V((cos(a) * r, sin(a) * r, 0)); [g.cau(c + V((rd.gauss(0, 1), rd.gauss(0, 1), rd.gauss(0, .22))) * h * .10, (h * rd.uniform(.07, .13), h * rd.uniform(.07, .13), h * rd.uniform(.03, .05)), la, 8) for _ in range(6)]

def mai(g, p, w, d, h, ngoi, vien_, cong=.35):
    """curved roof with upturned corners"""
    n = 14; p = V(p); vs = []
    for s in (0, 1):
        for j in range(n + 1):
            for i in range(n + 1):
                x, y = i / n * 2 - 1, j / n * 2 - 1; e = max(abs(x), abs(y)); z = h * (1 - e) ** 1.25 + cong * h * (abs(x * y) ** 2.4) - s * h * .10; k = 1 + .10 * abs(x * y) ** 3; vs.append(p + V((x * w / 2 * k, y * d / 2 * k, z)))
    N = n + 1; q = N * N; fs = [(j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i) for j in range(n) for i in range(n)] + [(q + (j + 1) * N + i, q + (j + 1) * N + i + 1, q + j * N + i + 1, q + j * N + i) for j in range(n) for i in range(n)]
    B = [i for i in range(n)]; fs += [(q + i, q + i + 1, i + 1, i) for i in B] + [(n * N + i, n * N + i + 1, q + n * N + i + 1, q + n * N + i) for i in B] + [(j * N, (j + 1) * N, q + (j + 1) * N, q + j * N) for j in B] + [(q + j * N + n, q + (j + 1) * N + n, (j + 1) * N + n, j * N + n) for j in B]
    g.them(vs, fs, ngoi)
    for sx in (-1, 1):
        for sy in (-1, 1): g.ong([p + V((sx * w / 2 * u * (1 + .10 * u ** 6), sy * d / 2 * u * (1 + .10 * u ** 6), h * (1 - u) ** 1.25 + cong * h * u ** 4.8 + h * .03)) for u in [i / 10 for i in range(11)]] + [p + V((sx * w * .575, sy * d * .575, h * (cong + .22)))], [h * .045] * 11 + [h * .01], vien_, 6)

def cong_troi(cao=60):
    """Southern Heaven Gate: three bays, three roof tiers"""
    g = Gop(); da = mat("cong_da", "#7b7f96", .8, dom=.7, h2="#4a4d63", co=.25, noi=.4, conoi=1.2); do = mat("cong_do", "#8f1f22", .45, dom=.5, h2="#4d0f14", co=.4); ng = mat("cong_ngoi", "#c98a2c", .35, .6, noi=.5, conoi=3); vg = mat("cong_vang", "#ffc24d", .25, .9, sang=.15)
    k = cao / 60
    for x in (-30, -11, 11, 30):
        g.xoay([(3.0, 0), (3.2, 2), (2.3, 3), (2.2, 34), (2.6, 36)], do, 20, (x, 0, 0)); g.xoay([(3.6, -8), (3.6, 1.6), (3.0, 2.2)], da, 20, (x, 0, 0))
        for i in range(26): a = i * .7; g.cau((x + cos(a) * 2.35, sin(a) * 2.35, 5 + i * 1.05), .55, vg, 8)
    for z, w in ((34, 68), (28, 26)): g.hop((0, 0, z), (w, 2.4, 3), do); g.hop((0, 0, z + 1.6), (w + 1, 3, .5), vg); g.hop((0, 0, z - 1.6), (w + 1, 3, .5), vg)
    g.hop((0, -1.6, 32.5), (15, .7, 5.5), vg); g.hop((0, -1.9, 32.5), (13.6, .6, 4.2), mat("bien_ten", "#1c2c5c", .4))
    for i in range(18): g.hop((-31 + i * 3.65, 0, 37.2), (1.2, 7, 1.6), vg if i % 2 else do)
    mai(g, (0, 0, 38), 46, 15, 11, ng, vg); mai(g, (-29, 0, 37), 24, 12, 8, ng, vg); mai(g, (29, 0, 37), 24, 12, 8, ng, vg); g.hop((0, 0, 46.5), (22, 6, 6), do); mai(g, (0, 0, 49), 34, 13, 11, ng, vg)
    o = vat("cong", g.xong(), s=k); goc_net(o); return o

def linh_troi():
    """heaven soldier: scale armor, pointed helmet, long spear"""
    g = Gop(); gi = mat("giap", "#8d6b3a", .34, .85, dom=.6, h2="#3c2c1c", co=5, noi=.3, conoi=14, vien="#a8c4ff", vienk=.25); vai_ = mat("vai_do", "#7c1a1f", .8, dom=.5, h2="#3a0c12", co=3); den = mat("den", "#15131c", .8); th = mat("thep", "#c9d4e8", .2, .95, vien="#cfe0ff", vienk=.25); mt = phat("mat_linh", "#8fd0ff", 7); go = mat("go", "#3a2418", .7)
    g.xoay([(.44, 0), (.42, .25), (.33, .7), (.27, .92)], vai_, 14); g.xoay([(.36, .62), (.35, .7), (.30, .95), (.36, 1.25), (.33, 1.46), (.16, 1.55)], gi, 16)
    for i in range(8): a = tau * i / 8; g.hop((cos(a) * .37, sin(a) * .37, .62), (.05, .22, .42), gi, Matrix.Rotation(a, 3, "Z"))
    for s in (-1, 1):
        g.cau((s * .42, 0, 1.42), (.22, .21, .09), gi, 12, Matrix.Rotation(s * .5, 3, "Y")); g.cau((s * .46, 0, 1.33), (.21, .20, .08), gi, 12, Matrix.Rotation(s * .6, 3, "Y")); g.ong([(s * .45, 0, 1.3), (s * .50, -.10, 1.05), (s * .44, -.30, .98)], [.095, .08, .07], vai_, 8); g.cau((s * .44, -.32, .98), .085, gi, 8)
    g.cau((0, -.01, 1.72), (.19, .20, .22), den, 14); g.xoay([(.26, 1.72), (.25, 1.80), (.20, 1.95), (.07, 2.06), (.025, 2.22)], gi, 14); g.xoay([(.30, 1.74), (.31, 1.77), (.24, 1.80)], th, 14); g.ong([(0, 0, 2.2), (0, .08, 2.36), (0, .30, 2.36), (0, .46, 2.12)], [.03, .07, .07, .01], vai_, 7)
    for s in (-1, 1): g.cau((s * .075, -.185, 1.70), (.035, .02, .014), mt, 6)
    g.ong([(.44, -.33, 0), (.44, -.33, 2.75)], .022, go, 6); g.them([(.44, -.33, 3.25), (.51, -.33, 2.88), (.44, -.30, 2.75), (.37, -.33, 2.88), (.44, -.36, 2.86)], [(0, 1, 2), (0, 2, 3), (0, 4, 1), (0, 3, 4), (4, 3, 2), (4, 2, 1)], th); g.xoay([(.02, 2.55), (.075, 2.62), (.03, 2.74)], vai_, 8, (.44, -.33, 0))
    me = g.xong("linh"); me.set_sharp_from_angle(angle=.8); return me

class Co:
    """pennants fluttering in the wind, a few phases shared by the whole flag forest"""
    def __init__(g, n=4, w=2.2, h=3.4, mau_="#9c1d22"):
        g.n, g.w, g.h = n, w, h; g.m = mat("co" + mau_, mau_, .75, dom=.4, h2="#3e0a10", co=1.2, vien="#ff9a70", vienk=.25); g.vg = mat("co_vien", "#e8b04a", .4, .6); g.can = mat("co_can", "#2b1c16", .7); g.me = []
        for q in range(n):
            vs, fs, k = g._tinh(0, q); me = luoi(vs, fs); me.materials.append(g.m); me.materials.append(g.vg); me.materials.append(g.can); me.polygons.foreach_set("material_index", k); g.me.append(me)
    def _tinh(g, t, q):
        A, B = 14, 8; vs = []; k = []
        for j in range(B + 1):
            for i in range(A + 1):
                u, v_ = i / A, j / B; L = 1 - .45 * abs(v_ - .5) * 2 if False else 1; x = u * g.w * (1 - .25 * (abs(v_ - .5) < .2) * u); w = .26 * u * sin(6.5 * u - 6 * t + q * 1.7 + v_ * 1.6) + .10 * u * sin(13 * u - 9.5 * t + q); vs.append((x, w, 5.0 + (v_ - .5) * g.h - .22 * u * u))
        fs = [(j * (A + 1) + i, j * (A + 1) + i + 1, (j + 1) * (A + 1) + i + 1, (j + 1) * (A + 1) + i) for j in range(B) for i in range(A)]; k = [1 if j in (0, B - 1) or i == A - 1 else 0 for j in range(B) for i in range(A)]
        o = len(vs)
        for z in (0, 7.4): vs += [(.05 * cos(tau * i / 6), .05 * sin(tau * i / 6), z) for i in range(6)]
        fs += [(o + i, o + (i + 1) % 6, o + 6 + (i + 1) % 6, o + 6 + i) for i in range(6)]; k += [2] * 6; vs.append((0, 0, 8.0)); fs += [(o + 6 + i, o + 6 + (i + 1) % 6, len(vs) - 1) for i in range(6)]; k += [1] * 6
        return vs, fs, k
    def phat(g, t):
        for q, me in enumerate(g.me): me.vertices.foreach_set("co", np.array(g._tinh(t, q)[0], np.float32).reshape(-1)); me.update()

class Khan:
    """scarf trailing behind the shoulders, computed from the path"""
    def __init__(g, m, dai_=2.6, rong=.34, n=22): g.n, g.d, g.w = n, dai_, rong; g.o = vat("khan", luoi([(0, 0, 0)] * (n + 1) * 3, [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(n) for j in range(2)]), m=m)
    def bay(g, goc_, huong, t, manh=1.0, pha=0.0, ro=.10):
        """goc_: tie point; huong: wind direction"""
        p = V(goc_); h = V(huong).normalized(); ben = h.cross(V((0, 0, 1))).normalized(); tr = ben.cross(h); vs = []
        for i in range(g.n + 1):
            u = i / g.n; q = p + h * u * g.d + tr * (sin(u * 7 - t * 9 + pha) * .24 * u * manh - .5 * u * u * (1.2 - manh)) + ben * (sin(u * 5 - t * 6.3 + pha * 2) * .26 * u); w = g.w * (1 - .45 * u) * (.5 + .5 * muot(0, .15, u)); x = (tr * cos(sin(u * 4 - t * 5 + pha) * .9) + ben * sin(sin(u * 4 - t * 5 + pha) * .9))
            for k in (-1, 0, 1): vs.append(q + x * k * w / 2 + ben * ro * .3 * (k == 0))
        g.o.data.vertices.foreach_set("co", np.array([tuple(v) for v in vs], np.float32).reshape(-1)); g.o.data.update()

class Set_:
    """forked lightning, shape varies with the seed"""
    def __init__(g, m, so=1): g.o = vat("set", luoi([(0, 0, 0)] * 3, [(0, 1, 2)]), m=m); g.m = m
    def danh(g, a, b, hat, r=.25, gay=.16, nhanh=4):
        rd = random.Random(hat); G = Gop()
        def ve(a, b, r, sau):
            D = [V(a), V(b)]; L = (D[1] - D[0]).length
            for k in range(5):
                N = [D[0]]
                for p, q in zip(D, D[1:]): c = (p + q) / 2 + V([rd.uniform(-1, 1) for _ in range(3)]) * L * gay * .55 ** k; N += [c, q]
                D = N
            G.ong(D, [r * (1 - .7 * i / len(D)) for i in range(len(D))], g.m, 5)
            if sau:
                for _ in range(nhanh): i = rd.randrange(4, len(D) - 6); d = (D[-1] - D[0]).normalized(); ve(D[i], D[i] + (d + V([rd.uniform(-.8, .8) for _ in range(3)])) * L * rd.uniform(.12, .34), r * .45, sau - 1)
        ve(a, b, r, 1); cu = g.o.data; g.o.data = G.xong("set"); g.o.hide_render = False; bpy.data.meshes.remove(cu)
    def tat(g): g.o.hide_render = True

# ---------------------------------------------------------------- sky, lights, camera
def troi(chan, dinh, k=1.0, giua=.32, duoi=None):
    w = S.world or bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; T = w.node_tree; T.nodes.clear(); n = T.nodes.new; tc = n("ShaderNodeTexCoord"); x = n("ShaderNodeSeparateXYZ"); T.links.new(tc.outputs["Generated"], x.inputs[0]); r = n("ShaderNodeValToRGB"); T.links.new(x.outputs["Z"], r.inputs[0]); r.color_ramp.interpolation = "EASE"
    e = r.color_ramp.elements; e[0].position, e[1].position = 0, giua; e[0].color = (*lin(chan), 1); e[1].color = (*lin(dinh), 1); b = n("ShaderNodeBackground"); b.name = "nen"; b.inputs[1].default_value = k; T.links.new(r.outputs[0], b.inputs[0]); o = n("ShaderNodeOutputWorld"); T.links.new(b.outputs[0], o.inputs[0]); return b
def sao_troi(n=500, R=900, tren=.02, k=3.0):
    vs, fs = [], []
    for i in range(n):
        a, z = random.uniform(0, tau), random.uniform(tren, 1) ** 1.3; d = V((cos(a) * math.sqrt(1 - z * z), sin(a) * math.sqrt(1 - z * z), z)); u = d.orthogonal().normalized(); w = d.cross(u); r = R * random.uniform(.0006, .0017) * (1.9 if random.random() < .05 else 1); o = len(vs); vs += [d * R + u * r, d * R + w * r, d * R - u * r, d * R - w * r]; fs.append((o, o + 1, o + 2, o + 3))
    return vat("saotroi", luoi(vs, fs, False), m=phat("saotroi", "#dfe8ff", k))
def den(loai, h, e, p=(0, 0, 0), nhin=None, r=.3, goc_=.02):
    l = bpy.data.lights.new("d", loai); l.color = lin(h); l.energy = e
    if loai == "SUN": l.angle = goc_
    else: l.shadow_soft_size = r
    o = bpy.data.objects.new("d", l); S.collection.objects.link(o); o.location = p
    if nhin is not None: o.rotation_euler = (V(nhin) - V(p)).to_track_quat("-Z", "Y").to_euler()
    return o
def may_quay():
    c = bpy.data.cameras.new("m"); c.clip_end = 4000; c.clip_start = .05; o = bpy.data.objects.new("m", c); S.collection.objects.link(o); S.camera = o; return o
def nhin(o, p, q, ong_=35, lat=0.0, net=None, khau=None):
    p, q = V(p), V(q); o.location = p; o.rotation_euler = ((q - p).to_track_quat("-Z", "Y") @ Euler((0, 0, lat)).to_quaternion()).to_euler(); o.data.lens = ong_; o.data.dof.use_dof = net is not None
    if net is not None: o.data.dof.focus_distance = net; o.data.dof.aperture_fstop = khau or 1.4
def rung(t, k): return V((noise.noise(V((t * 9, 0, 1))), noise.noise(V((t * 9, 5, 2))), noise.noise(V((t * 9, 9, 3))))) * k
def len_hinh(o, p):
    """screen coordinates 0..1 (top-left origin), and whether it is in front of the camera"""
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); a = w(S, o, V(p)); return [a.x, 1 - a.y, a.z]
def hat_bay(n, hat=1):
    rd = random.Random(hat); return [(V((rd.uniform(-1, 1), rd.uniform(-1, 1), rd.uniform(-1, 1))), rd.random(), rd.random()) for _ in range(n)]
def bui(m, n, r):
    """a cluster of glowing particles in one mesh; returns a function to set positions"""
    vs = [(0, 0, 0)] * n * 6; fs = [tuple(i * 6 + j for j in f) for i in range(n) for f in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]; o = vat("bui", luoi(vs, fs, False), m=m); o.visible_shadow = False
    T = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], np.float32)
    def dat(P, R=None, K=None):
        P = np.array(P, np.float32).reshape(n, 1, 3); R = np.full((n, 1, 1), r, np.float32) if R is None else np.array(R, np.float32).reshape(n, 1, 1) * r; Q = P + T[None] * R
        if K is not None: Q += (np.array([0, 0, 0, 0, .5, -.5], np.float32)[None, :, None]) * np.array(K, np.float32).reshape(n, 1, 3)
        o.data.vertices.foreach_set("co", Q.reshape(-1)); o.data.update()
    return o, dat
