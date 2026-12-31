"""quick snapshots of meshes with Workbench: xem(list of (mesh, position), image file, view angles)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
def xem(L, tep, goc=((25, 15), (-50, 10), (155, 15)), cao=None, w=560, h=560):
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    lo, hi = np.full(3, 9e9), np.full(3, -9e9)
    for i, (m, p) in enumerate(L): vao_blender(m, f"x{i}", p); lo = np.minimum(lo, m["v"].min(0) + np.array(p)); hi = np.maximum(hi, m["v"].max(0) + np.array(p))
    s = bpy.context.scene; s.render.engine = "BLENDER_WORKBENCH"; sh = s.display.shading; sh.light = "STUDIO"; sh.color_type = "VERTEX"; sh.show_cavity = True; sh.show_specular_highlight = True; s.view_settings.view_transform = "Standard"; s.render.resolution_x, s.render.resolution_y = w, h; s.render.image_settings.file_format = "PNG"; s.world = s.world or bpy.data.worlds.new("w"); s.world.color = (.10, .16, .20); c = (lo + hi) / 2; R = float(np.linalg.norm(hi - lo)) if not cao else cao
    cd = bpy.data.cameras.new("c"); cd.lens = 70; co = bpy.data.objects.new("c", cd); s.collection.objects.link(co); s.camera = co; from mathutils import Vector; ra = []
    for i, (a, e) in enumerate(goc): a, e = math.radians(a), math.radians(e); d = Vector((sin(a) * cos(e), -cos(a) * cos(e), sin(e))); co.location = Vector(c.tolist()) + d * R * 2.05; co.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); s.render.filepath = f"{tep}_{i}.png"; bpy.ops.render.render(write_still=True); ra.append(s.render.filepath)
    n = len(ra); im = [bpy.data.images.load(p) for p in ra]; o = bpy.data.images.new("g", w * n, h); A_ = np.concatenate([np.array(q.pixels[:], F).reshape(h, w, 4) for q in im], 1); o.pixels.foreach_set(A_.ravel()); o.filepath_raw = tep + ".png"; o.file_format = "PNG"; o.save(); [os.remove(p) for p in ra]
