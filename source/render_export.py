"""Use with star_seed.blend:
  blender -b star_seed.blend --python render_export.py -- stills 1,40,90 OUT_DIR [percent]
  blender -b star_seed.blend --python render_export.py -- frames 1 80 OUT_DIR
  blender -b star_seed.blend --python render_export.py -- export
  blender -b --factory-startup --python render_export.py -- video FRAME_DIR AUDIO.wav OUT.mp4
"""
import bpy, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
mode, *a = sys.argv[sys.argv.index("--") + 1:]
sc = bpy.context.scene
r = sc.render
if mode == "stills":
    r.resolution_percentage = int(a[2]) if len(a) > 2 else 60
    for f in map(int, a[0].split(",")):
        sc.frame_set(f)
        r.filepath = os.path.join(a[1], f"still_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
elif mode == "frames":
    sc.frame_start, sc.frame_end = int(a[0]), int(a[1])
    r.filepath = os.path.join(a[2], "f_")
    bpy.ops.render.render(animation=True)
elif mode == "export":
    sc.frame_set(sc.frame_end)
    pairs = [("star_seed_evolved", "StarSeed"), ("spirit_beast_" + sc.get("spirit_beast", "leaf_spot"), "SpiritBeast")]
    if a:                                   # export FILE_NAME COLLECTION_NAME [frame]
        pairs = [(a[0], a[1])]
        sc.frame_set(int(a[2]) if len(a) > 2 else sc.frame_end)
    for nm, cn in pairs:
        names = {o.name for o in bpy.data.collections[cn].objects}
        for o in sc.objects:
            o.select_set(o.name in names)
        base = os.path.join(HERE, nm)
        bpy.ops.export_scene.gltf(filepath=base + ".glb", use_selection=True, export_apply=True,
                                  export_animations=True, export_animation_mode="SCENE",
                                  export_anim_scene_split_object=False)   # merge into one clip
        bpy.ops.export_scene.fbx(filepath=base + ".fbx", use_selection=True, use_mesh_modifiers=True, bake_anim=True,
                                 bake_anim_use_all_actions=False, bake_anim_use_nla_strips=False)
    print("EXPORTED")
elif mode == "video":
    fr = sorted(f for f in os.listdir(a[0]) if f.startswith("f_") and f.endswith(".png"))
    se = sc.sequence_editor_create()
    st = se.strips.new_image("Film", os.path.join(a[0], fr[0]), 1, 1)
    for f in fr[1:]:
        st.elements.append(f)
    se.strips.new_sound("Audio", a[1], 2, 1)
    sc.frame_start, sc.frame_end = 1, len(fr)
    r.fps, r.resolution_x, r.resolution_y, r.resolution_percentage = 24, 1280, 720, 100
    sc.view_settings.view_transform = "Standard"      # color already baked into the PNG
    hushed = r.image_settings
    hushed.media_type, hushed.file_format = "VIDEO", "FFMPEG"
    ff = r.ffmpeg
    ff.format, ff.codec, ff.constant_rate_factor, ff.audio_codec, ff.audio_bitrate = "MPEG4", "H264", "HIGH", "AAC", 192
    r.filepath = a[2]
    bpy.ops.render.render(animation=True)
    print("VIDEO", len(fr))
