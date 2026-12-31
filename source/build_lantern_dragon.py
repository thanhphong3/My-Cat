"""Dang Long: an original lantern dragon (mask head, body a chain of glowing paper lanterns). Builds lantern_dragon.blend, .glb, .fbx and preview images."""
import ast, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "build_star_seed.py"), encoding="utf-8").read()
exec(compile(SRC[:SRC.index("def soften")], "chung", "exec"))
for src, names in ((SRC, ("ball",)), (open(os.path.join(HERE, "build_battle.py"), encoding="utf-8").read(), ("tube",))):
    for n in ast.parse(src).body:
        if isinstance(n, ast.FunctionDef) and n.name in names: exec(ast.get_source_segment(src, n))
C = collection("DangLong"); V = Vector
_tube = tube
def tube(name, pts, radii, *k, **kw):
    """bent tube curve (Catmull-Rom) for horns, whiskers, eyebrows"""
    if len(pts) > 6 or not name.startswith(("Sung", "NhanhSung", "RauOng", "LongMay")): return _tube(name, pts, radii, *k, **kw)
    P = [V(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; q, r = [], []
    for i in range(1, len(P) - 2):
        for j in range(5): t = j / 5; a, b, c, d = P[i - 1:i + 3]; q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)); r.append(radii[i - 1] + (radii[i] - radii[i - 1]) * t)
    return _tube(name, q + [P[-2]], r + [radii[-1]], *k, **kw)
DO = pbr("GiayDo", (.70, .035, .03), .55, emit=(1, .10, .03), power=.55)
CAM_ = pbr("GiayCam", (.95, .22, .05), .5, emit=(1, .30, .06), power=1.5)
VANG = pbr("VangKim", (.95, .58, .14), .28, emit=(1, .55, .12), power=.28)
HONG = pbr("LuaHong", (.95, .16, .12), .5, emit=(1, .14, .08), power=.8)
CHAM = pbr("Cham", (.02, .03, .10), .5)
LAM = pbr("LucLam", (.02, .36, .36), .35, emit=(.1, .9, .8), power=.45)
KEMM = pbr("NgaVoi", (.95, .88, .70), .35, emit=(1, .9, .6), power=.15)
MAT_ = glow("MatRong", (1, .78, .22), 4.5); NGOC_ = glow("NgocTran", (.25, 1, .8), 5.5); HONGLUA = glow("HongLua", (1, .42, .08), 5)


def blade(name, L, w, bend, mat, parent, loc=(0, 0, 0), rot=(0, 0, 0), n=7, cup=.18):
    """Flame / scale blade: grows along +Z, curves toward +Y."""
    v, f = [], []
    for i in range(n + 1):
        t = i / n; r = w * math.sin(math.pi * min(.985, .12 + .88 * t)) ** .8 * (1 - .25 * t); y = bend * L * t * t
        v += [(-r, y - cup * r, L * t), (0, y, L * t), (r, y - cup * r, L * t)]
        if i: a = 3 * (i - 1); f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    o = obj(name, mesh(name, v, f, [mat]), C, parent, loc, rot); return o


def cone(name, p, d, r, mat, parent, seg=8):
    p, d = V(p), V(d); return tube(name, [p, p + d * .5, p + d], [r, r * .7, .004], mat, C, parent, seg)


# ------------------------------------------------------------------ head
R = obj("Dau", None, C)
ball("SoRong", 1, DO, C, R, (0, .10, .12), (.98, 1.05, .86), seg=28, rings=16)
ball("MomTren", 1, DO, C, R, (0, -.98, -.02), (.66, .74, .40), seg=26, rings=14)
ball("ChopMui", 1, VANG, C, R, (0, -1.52, .22), (.40, .30, .24), seg=20, rings=12)
for s in (-1, 1):
    ball(f"CanhMui{s}", .16, VANG, C, R, (s * .30, -1.52, .13), (1, 1.1, .9), seg=14, rings=9); ball(f"LoMui{s}", .075, CHAM, C, R, (s * .26, -1.70, .20), seg=10, rings=7)
    ball(f"HocMat{s}", .40, CHAM, C, R, (s * .50, -.66, .52), (1, .7, .95), rot=(0, 0, s * .42), seg=20, rings=12)
    ball(f"MatRong{s}", .30, MAT_, C, R, (s * .55, -.80, .54), (1, .6, 1), rot=(0, 0, s * .42), seg=20, rings=12)
    ball(f"NguoiRong{s}", .13, CHAM, C, R, (s * .58, -.985, .53), (.55, .35, 1.25), rot=(0, 0, s * .42), seg=12, rings=8)
    tube(f"LongMay{s}", [(s * .12, -.98, .78), (s * .45, -1.0, .98), (s * .85, -.72, 1.02), (s * 1.18, -.30, 1.28)], [.09, .15, .12, .01], VANG, C, R, 8)
    tube(f"Sung{s}", [(s * .42, .02, .80), (s * .62, .30, 1.45), (s * .70, .85, 1.95), (s * .98, 1.45, 2.15)], [.17, .14, .10, .01], VANG, C, R, 9)
    tube(f"NhanhSung{s}", [(s * .65, .48, 1.62), (s * 1.02, .42, 1.95), (s * 1.12, .60, 2.35)], [.10, .07, .01], VANG, C, R, 7)
    ball(f"MaTron{s}", .27, LAM, C, R, (s * .90, -.42, .02), (.55, .9, .9), seg=16, rings=10); ball(f"MaVang{s}", .15, VANG, C, R, (s * 1.02, -.48, .02), (.5, .9, .9), seg=12, rings=8)
    for i in range(4): cone(f"RangTren{s}{i}", (s * (.52 - .05 * i), -.78 - .22 * i, -.26), (0, -.02, -.24 + .02 * i), .065, KEMM, R)
    rau = obj(f"Rau{s}", None, C, R, (s * .46, -1.42, .02))
    tube(f"RauOng{s}", [(0, 0, 0), (s * .55, -.22, .12), (s * 1.15, .15, -.12), (s * 1.6, .85, .10), (s * 1.75, 1.6, -.06)], [.065, .06, .05, .035, .006], VANG, C, rau, 7)
    for i in range(6):                                              # flame manes on both sides
        a = -.55 + i * .42; blade(f"Bom{s}{i}", 1.25 - .07 * i, .24, .45, (CAM_, HONG, VANG)[i % 3], R, (s * (.80 - .03 * i), .35 + .05 * i, .78 - .30 * i), (-1.05, s * (a * .55 + .55), s * -.25))
for i in range(5): blade(f"BomGiua{i}", 1.25 - .10 * i, .25, .5, (HONG, CAM_, VANG)[i % 3], R, (0, .05 + .26 * i, .92 - .04 * i), (-.75 - .10 * i, 0, 0))
ball("NgocTran", .20, NGOC_, C, R, (0, -.80, .92), seg=18, rings=12); tube("VienNgoc", [(.25 * math.cos(t), -.80 + .02, .92 + .25 * math.sin(t)) for t in (k * math.pi / 8 for k in range(17))], [.05] * 17, VANG, C, R, 6)
ball("HongLua", .30, HONGLUA, C, R, (0, -.62, -.32), (1.25, 1.5, .55), seg=16, rings=10)
J = obj("Ham", None, C, R, (0, -.10, -.36))
ball("HamDuoi", 1, DO, C, J, (0, -.78, -.12), (.58, .82, .22), seg=24, rings=12); ball("Luoi", 1, HONG, C, J, (0, -.82, .07), (.26, .55, .07), seg=14, rings=8)
for s in (-1, 1):
    for i in range(4): cone(f"RangDuoi{s}{i}", (s * (.46 - .06 * i), -.72 - .22 * i, .02), (0, -.02, .20 - .02 * i), .055, KEMM, J)
for i in range(5): blade(f"RauCam{i}", .75 - .10 * abs(i - 2), .15, -.2, (VANG, CAM_)[i % 2], J, ((i - 2) * .20, -1.05 + .10 * abs(i - 2), -.24), (2.75, (i - 2) * .16, 0))

# ------------------------------------------------------------------ one body segment: paper lantern
D = obj("Dot", None, C, None, (4, 0, 0)); NR, SG, L = 14, 56, 1.02
v, f, mi = [], [], []
prof = [(.34, -.5), (.56, -.40), (.70, -.22), (.755, 0), (.70, .22), (.56, .40), (.34, .5)]
for r0, y in prof:
    for j in range(SG): a = 2 * math.pi * j / SG; r = r0 * (1 + .075 * math.cos(NR * a) * (r0 / .755)); v.append((r * math.cos(a), y * L, r * math.sin(a)))
for i in range(len(prof) - 1):
    for j in range(SG): f.append((i * SG + j, i * SG + (j + 1) % SG, (i + 1) * SG + (j + 1) % SG, (i + 1) * SG + j)); mi.append(1 if (j // 2) % 2 == 0 and i in (1, 2, 3, 4) else 0)
obj("DenLong", mesh("DenLong", v, f, [DO, CAM_], True, mi), C, D)
for y in (-.5, .5): tube(f"NepVang{y}", [(0, y * L - .07, 0), (0, y * L - .05, 0), (0, y * L + .05, 0), (0, y * L + .07, 0)], [.30, .40, .40, .30], VANG, C, D, 20, False)
for i, y in enumerate((-.30, 0, .30)): blade(f"Vay{i}", .62 - .08 * abs(i - 1), .20, .55, (VANG, HONG, VANG)[i], D, (0, y, .66), (-.35, 0, 0))
ball("NutTua", .085, VANG, C, D, (0, 0, -.80), seg=12, rings=8)
for i in range(5): a = 2 * math.pi * i / 5; tube(f"Tua{i}", [(0, 0, -.84), (.05 * math.cos(a), .05 * math.sin(a), -1.05), (.08 * math.cos(a), .08 * math.sin(a), -1.36)], [.022, .026, .012], HONG, C, D, 5)
# ------------------------------------------------------------------ tail
E = obj("Duoi", None, C, None, (7, 0, 0))
ball("CuoiThan", .36, DO, C, E, (0, 0, 0), (1, 1.3, 1), seg=18, rings=10); tube("NepDuoi", [(0, .30, 0), (0, .34, 0), (0, .42, 0), (0, .46, 0)], [.22, .30, .30, .22], VANG, C, E, 16, False)
for i in range(9): a = 2 * math.pi * i / 9; blade(f"LuaDuoi{i}", 1.9 - .5 * (i % 2), .30, .25, (HONG, CAM_, VANG)[i % 3], E, (.12 * math.cos(a), .42, .12 * math.sin(a)), (-1.57 + .42 * math.sin(a), 0, .42 * -math.cos(a)))
ball("NgocDuoi", .16, NGOC_, C, E, (0, .95, 0), seg=14, rings=9)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "lantern_dragon.blend"))

# ------------------------------------------------------------------ assemble the whole dragon for preview and GLB/FBX export
def pt(t): return V((3.6 * math.sin(t * .62), t * 1.0, 3.2 + 1.35 * math.sin(t * .75 + .4)))
def put(src, t, sc, nm):
    p, d = pt(t), (pt(t + .05) - pt(t - .05)).normalized(); q = d.to_track_quat("Y", "Z")
    root = obj(nm, None, C, None, p, scale=(sc,) * 3); root.rotation_mode = "QUATERNION"; root.rotation_quaternion = q
    for o in src.children: k = o.copy(); C.objects.link(k); k.parent = root
R.location = pt(0); d = (pt(.05) - pt(-.05)).normalized(); R.rotation_mode = "QUATERNION"; R.rotation_quaternion = d.to_track_quat("Y", "Z"); R.scale = (1.15,) * 3; J.rotation_euler.x = .42
t = 1.35
for i in range(13): s = 1.12 - .045 * i; put(D, t, s, f"Than{i}"); t += .98 * s
put(E, t - .1, .85, "DuoiCuoi")
for root in (D, E):
    for o in list(root.children): bpy.data.objects.remove(o)
    bpy.data.objects.remove(root)
for o in scene.objects: o.select_set(o.name in {x.name for x in C.objects})
bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, "lantern_dragon.glb"), use_selection=True, export_apply=True, export_animations=False)
bpy.ops.export_scene.fbx(filepath=os.path.join(HERE, "lantern_dragon.fbx"), use_selection=True, use_mesh_modifiers=True, bake_anim=False)
w = bpy.data.worlds.new("w"); scene.world = w; w.node_tree.nodes["Background"].inputs[0].default_value = (.012, .05, .10, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 1.3
for loc, e_, c_ in (((-7, -9, 9), 1500, (1, .95, .85)), ((8, 4, 6), 900, (.3, .7, 1))):
    ld = bpy.data.lights.new("l", "AREA"); ld.energy, ld.size, ld.color = e_, 5, c_; lo = obj("l", ld, C, None, loc); lo.rotation_mode = "QUATERNION"; lo.rotation_quaternion = (V((0, 3, 3)) - V(loc)).to_track_quat("-Z", "Y")
cd = bpy.data.cameras.new("c"); cm = obj("c", cd, C); scene.camera = cm; cm.rotation_mode = "QUATERNION"; r = scene.render; r.engine = "BLENDER_EEVEE"; scene.eevee.taa_render_samples = 24; r.resolution_x, r.resolution_y = 960, 540
for i, (loc, tgt, ln) in enumerate((((-9.5, -7.5, 5.2), (1.2, 4.2, 3.0), 34), ((-2.6, -4.6, 4.2), (0.1, .2, 3.7), 42))):
    cm.location = loc; cm.rotation_quaternion = (V(tgt) - V(loc)).to_track_quat("-Z", "Y"); cd.lens = ln; r.filepath = os.path.join(HERE, "_tam", "3d", f"rong{i}.png"); bpy.ops.render.render(write_still=True)
print("DANGLONG xong", len(C.objects))
