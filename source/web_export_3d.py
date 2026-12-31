"""Export rigged models for the web: blender -b X.blend --python web_export_3d.py -- meo|cua|rong RA.json (Blender coords: z up, face toward -y)"""
import bpy, base64, json, math, struct, sys
kind, out = sys.argv[sys.argv.index("--") + 1:]
sc = bpy.context.scene; sc.frame_set(1); G = bpy.data.objects
CF = {"meo": (["MeoXoay"], ["MeoXoay", "MacLien_Than", "Dau", "MiengGoc", "Duoi", "BupSen"] + [f"{n}{s}" for s in (-1, 1) for n in ("Tai", "Mat", "MiMat", "ChanTruoc", "BanChan", "Dui", "ChanSau")] + [f"DuoiKhop{i}" for i in range(11)], ()),
      "cua": (["GiapUyen_Goc"], ["GiapUyen_Goc", "LoiGian"] + [f"TayCua{s}" for s in (-1, 1)] + [f"Kep{s}{u}" for s in (-1, 1) for u in (-1, 1)] + [f"ChanCua{s}{i}" for s in (-1, 1) for i in range(3)], ("NutNgoc", "LoiTinh")),
      "rong": (["Dau", "Dot", "Duoi"], ["Dau", "Ham", "Rau-1", "Rau1", "Dot", "Duoi"], ())}[kind]
roots, joints, skip = CF; joints = set(joints); nodes, buf = [], bytearray(); dg = bpy.context.evaluated_depsgraph_get(); tris = 0
def mat(m):
    b = next((n for n in m.node_tree.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")), None)
    if b.type == "EMISSION": c, r, e, p = (0, 0, 0), .5, b.inputs["Color"].default_value, b.inputs["Strength"].default_value
    else: c, r, e, p = b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value
    q = lambda x: int(255 * max(0, min(1, x)) ** .5 + .5)
    return bytes([q(c[0]), q(c[1]), q(c[2]), int(255 * (1 - r)), q(e[0] * p / 8), q(e[1] * p / 8), q(e[2] * p / 8), 255 if m.name.startswith("Long") else 110 if m.name.startswith("Da") else 60])
MATS = {}
def collect(o, M, acc, skipself=False):
    if o.name.startswith(skip) and skip: return
    if o.type == "MESH" and not o.name.startswith("DemCanh"):
        ev = o.evaluated_get(dg); me = ev.data; me.calc_loop_triangles(); N = M.to_3x3().inverted().transposed(); flip = M.determinant() < 0
        mm = [MATS.setdefault(m.name, mat(m)) for m in me.materials]; cn = me.corner_normals; vs = me.vertices
        for t in me.loop_triangles:
            idx = []
            for li in (reversed(t.loops) if flip else t.loops):
                p = M @ vs[me.loops[li].vertex_index].co; n = (N @ cn[li].vector).normalized()
                k = struct.pack("<3f4b", *p, *(int(max(-127, min(127, x * 127))) for x in n), 0) + mm[t.material_index]
                i = acc["map"].get(k)
                if i is None: i = acc["map"][k] = len(acc["map"]); acc["v"] += k
                idx.append(i)
            if len(set(idx)) == 3: acc["i"] += idx
    for c in sorted(o.children, key=lambda c: c.name):
        if c.name in joints: acc["kids"].append((c, M @ c.matrix_local))
        else: collect(c, M @ c.matrix_local, acc)
def add(o, L, parent):
    global tris
    acc = dict(map={}, v=bytearray(), i=[], kids=[]); from mathutils import Matrix; collect(o, Matrix.Identity(4), acc)
    # position of the crab leg pivots: rename to match the joints
    t, q, s = L.decompose(); piv = None
    if o.name.startswith("ChanCua"):
        i = int(o.name[-1]); sg = -1 if "-1" in o.name[:-1] else 1; piv = (sg * 2.4, (-1.2, .3, 1.7)[i], 1.9); b = acc["v"]
        for k in range(0, len(b), 24): x = struct.unpack_from("<3f", b, k); struct.pack_into("<3f", b, k, *(a - c for a, c in zip(x, piv)))
        t = piv
    e = q.to_euler("XYZ"); n = dict(n=o.name, p=parent, t=[round(x, 4) for x in t], r=[round(x, 4) for x in e], s=[round(x, 4) for x in s])
    if acc["i"]:
        while len(buf) % 4: buf.append(0)
        n["m"] = [len(buf), len(acc["map"]), len(buf) + len(acc["v"]), len(acc["i"])]; buf.extend(acc["v"]); assert len(acc["map"]) < 65536; buf.extend(struct.pack(f"<{len(acc['i'])}H", *acc["i"])); tris += len(acc["i"]) // 3
    nodes.append(n); me_ = len(nodes) - 1
    for c, M in acc["kids"]: add(c, M, me_)
from mathutils import Matrix
for r_ in roots: add(G[r_], Matrix.Identity(4), -1)
json.dump(dict(nodes=nodes, buf=base64.b64encode(bytes(buf)).decode()), open(out, "w")); print("XUAT", kind, len(nodes), "khop", tris, "tam giac", round(len(buf) / 1e6, 2), "MB")
