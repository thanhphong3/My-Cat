"""blender -b --factory-startup --python compose_film.py -- INTRO_FRAMES FIGHT_FRAMES OUT_DIR : join the two image sequences with a 10-frame crossfade."""
import bpy, numpy as np, os, shutil, sys
a, b, out = sys.argv[sys.argv.index("--") + 1:]; X = 10; os.makedirs(out, exist_ok=True)
A, B_ = (sorted(f for f in os.listdir(d) if f.startswith("f_")) for d in (a, b)); n = len(A)
def px(p):
    i = bpy.data.images.load(p); v = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(v); s = tuple(i.size); bpy.data.images.remove(i); return v, s
for i in range(n - X): shutil.copyfile(f"{a}/{A[i]}", f"{out}/f_{i+1:04d}.png")
for i in range(X, len(B_)): shutil.copyfile(f"{b}/{B_[i]}", f"{out}/f_{n-X+i+1:04d}.png")
for k in range(X):
    (p, s), (q, _) = px(f"{a}/{A[n-X+k]}"), px(f"{b}/{B_[k]}"); t = (k + 1) / (X + 1); t = t * t * (3 - 2 * t)
    hushed = bpy.data.images.new("m", *s); hushed.pixels.foreach_set(p * (1 - t) + q * t); hushed.filepath_raw = f"{out}/f_{n-X+k+1:04d}.png"; hushed.file_format = "PNG"; hushed.save()
print("EDIT", len(os.listdir(out)))
