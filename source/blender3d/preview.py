"""quick snapshots of meshes with Workbench: watch_(list of (mesh, position), image file, view angles)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
def watch_(L, file_, rootNode=((25, 15), (-50, 10), (155, 15)), high_=None, w=560, h=560):
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    gust, hi = np.full(3, 9e9), np.full(3, -9e9)
    for i, (m, p) in enumerate(L): into_blender(m, f"x{i}", p); gust = np.minimum(gust, m["v"].min(0) + np.array(p)); hi = np.maximum(hi, m["v"].max(0) + np.array(p))
    s = bpy.context.scene; s.render.engine = "BLENDER_WORKBENCH"; sh = s.display.shading; sh.light = "STUDIO"; sh.color_type = "VERTEX"; sh.show_cavity = True; sh.show_specular_highlight = True; s.view_settings.view_transform = "Standard"; s.render.resolution_x, s.render.resolution_y = w, h; s.render.image_settings.file_format = "PNG"; s.world = s.world or bpy.data.worlds.new("w"); s.world.color = (.10, .16, .20); c = (gust + hi) / 2; R = float(np.linalg.norm(hi - gust)) if not high_ else high_
    camDef = bpy.data.cameras.new("c"); camDef.lens = 70; co = bpy.data.objects.new("c", camDef); s.collection.objects.link(co); s.camera = co; from mathutils import Vector; out_ = []
    for i, (a, e) in enumerate(rootNode): a, e = math.radians(a), math.radians(e); d = Vector((sin(a) * cos(e), -cos(a) * cos(e), sin(e))); co.location = Vector(c.tolist()) + d * R * 2.05; co.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); s.render.filepath = f"{file_}_{i}.png"; bpy.ops.render.render(write_still=True); out_.append(s.render.filepath)
    n = len(out_); hushed = [bpy.data.images.load(p) for p in out_]; o = bpy.data.images.new("g", w * n, h); AP = np.concatenate([np.array(q.pixels[:], F).reshape(h, w, 4) for q in hushed], 1); o.pixels.foreach_set(AP.ravel()); o.filepath_raw = file_ + ".png"; o.file_format = "PNG"; o.save(); [os.remove(p) for p in out_]
