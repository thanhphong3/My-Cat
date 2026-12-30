"""Bản chạy thử: phi nảy hơn bản gốc. Đặt khoá trong Blender rồi xuất data/chay_thu.js; game chỉ dùng khi địa chỉ có ?chaythu.
python chay_thu.py   (cần bpy)"""
import bpy, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chuyendong import *

def than(u):
    b = S1(u, .60); n = max(0, S2(u, .40))
    return dict(pitch=.98 - .28 * b, bx=-.06 + .40 * b, z=.13 + .17 * n, sq=1 - .14 * b, nod=.02 + .24 * S1(u, .42), roll=.04 * S1(u, .1), bz=.06 * S1(u, .32), ear=.60 + .30 * S1(u, .5))

bpy.ops.wm.read_factory_settings(use_empty=True)
ob = bpy.data.objects.new("DieuKhien", None); bpy.context.scene.collection.objects.link(ob)
R = phi_nuoc(.30, .66, .28, (.46, .38, .98, .90), than, .02)      # S, duty như bản gốc để bàn chân không trượt
tao(ob, "phi", {k: [(i / N, v) for i, v in enumerate(L)] for k, L in R.items()})
ra = {fc.data_path[2:-2]: [round(fc.evaluate(i), 4) for i in range(N + 1)] for fc in kenh(ob)}
s = "/* sinh ra từ nguon/blender3d/chay_thu.py */\nif (location.search.includes(\"chaythu\")) window.HS_ANIM.phi=%s;\n" % json.dumps(ra, separators=(",", ":"))
open(os.path.join(H_, "..", "..", "data", "chay_thu.js"), "w", encoding="utf8", newline="").write(s); print("OK", len(ra), "kênh", len(s), "byte")
