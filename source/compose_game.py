"""blender -b --factory-startup --python compose_game.py -- PHIM_DIR HUD_DIR AM_THANH.wav RA.mp4 : overlay the UI on the film, export MP4."""
import bpy, os, sys
film, hud, wav, out = sys.argv[sys.argv.index("--") + 1:]
L = lambda d: sorted(f for f in os.listdir(d) if f.startswith("f_") and f.endswith(".png"))
A, B_ = L(film), L(hud)
assert A == B_ and len(A) == 722, (len(A), len(B_))
sc = bpy.context.scene; r = sc.render; se = sc.sequence_editor_create()
for k, (n, d) in enumerate((("Phim", film), ("GiaoDien", hud))):
    st = se.strips.new_image(n, os.path.join(d, A[0]), 1 + k, 1)
    for f in A[1:]: st.elements.append(f)
    st.blend_type = "ALPHA_OVER" if k else "REPLACE"
se.strips.new_sound("AmThanh", wav, 3, 1)
sc.frame_start, sc.frame_end = 1, len(A)
r.fps, r.resolution_x, r.resolution_y, r.resolution_percentage = 24, 1280, 720, 100
sc.view_settings.view_transform = "Standard"
im = r.image_settings; im.media_type, im.file_format = "VIDEO", "FFMPEG"
ff = r.ffmpeg; ff.format, ff.codec, ff.constant_rate_factor, ff.audio_codec, ff.audio_bitrate = "MPEG4", "H264", "HIGH", "AAC", 192
r.filepath = out; bpy.ops.render.render(animation=True); print("VIDEO", len(A))
