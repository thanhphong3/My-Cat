"""blender -b battle.blend --python game_camera.py -- plan | stills 0,20,40 DIR PERCENT | list 0,20,40 DIR (no blur, full sharpness) | frames A B DIR
plan: precompute the camera path (saved to game_cam.json). The other modes read that file."""
import bpy, json, math, os, random, sys, time
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "game_timeline.py"), encoding="utf-8").read().split("if __name__")[0])
mode, *a = sys.argv[sys.argv.index("--") + 1:]
sc = bpy.context.scene
G = bpy.data.objects
sc.timeline_markers.clear()
for n in ("Hills0", "Hills1", "Hills2", "StarrySky", "Reeds"):          # sky and mountains surround all 4 sides so the camera can rotate freely
    for k in (1, 2, 3):
        o = G[n].copy(); o.rotation_euler = (0, 0, k * math.pi / 2)
        if n == "Reeds": o.location = (3, 4, 0); o.scale = (1.9, 1.9, 1.1)
        sc.collection.objects.link(o)
camDef = bpy.data.cameras.new("GameCamera"); cam = bpy.data.objects.new("GameCamera", camDef); sc.collection.objects.link(cam); sc.camera = cam
camDef.clip_end, camDef.clip_start = 400, .05
cam.rotation_mode = "QUATERNION"
Z = lambda x, y, z: Vector((x, y, z))
# (scene start frame, center, angle around z (0 = looking from the front of the screen), radius, height, look-at, look offset start/end, focal length, roll)
SH = [
 (1, "cat", (70, 30), (4.2, 3.6), (.0, .1), "cat", Z(0, 0, .25), Z(0, 0, .25), (30, 32), (0, 0)),
 (12, "cat", (-70, -48), (5.6, 4.6), (.5, .1), "cat", Z(2.2, 1.6, .9), Z(3.4, 2.4, 1.9), (22, 21), (0, -3)),
 (28, "foe", (-75, -40), (15, 12.5), (.7, .9), "foe", Z(0, 0, 4.5), Z(-1, 0, 5.4), (20, 19), (7, 3)),
 (43, "fix", Z(10, -10, 1.0), Z(3.5, -9.0, .8), None, "pt", Z(2.4, 3.0, 3.2), Z(-.6, 1.6, 2.9), (24, 23), (-5, 1)),
 (55, "cat", (88, 52), (2.9, 2.35), (.35, .45), "cat", Z(0, 0, .42), Z(0, 0, .45), (36, 38), (0, 2)),
 (66, "cat", (34, -46), (3.9, 3.0), (-.35, -.25), "cat", Z(0, 0, .35), Z(0, 0, .45), (26, 24), (-6, 4)),
 (75, "cat", (20, 62), (2.5, 2.15), (.35, .5), "cat", Z(0, 0, .45), Z(0, 0, .5), (31, 33), (5, -3)),
 (85, "cat", (-42, -58), (3.4, 3.0), (.35, .15), "cat", Z(1.6, 1.0, .9), Z(1.8, 1.1, 1.5), (20, 19), (0, 4)),
 (90, "cat", (-18, 16), (8.4, 6.6), (.3, .0), "cat", Z(1.6, .8, 2.9), Z(1.0, .5, 2.6), (21, 23), (-6, 5)),
 (94, "cat", (14, 48), (6.0, 6.8), (-.2, 1.0), "cat", Z(.6, .3, -.4), Z(.8, .4, -.9), (24, 21), (0, -7)),
 (106, "cat", (-74, -36), (5.8, 4.6), (2.3, 1.2), "cat", Z(1.6, 1.0, -.8), Z(1.8, 1.0, -.3), (22, 24), (6, 0)),
 (119, "cat", (-34, 12), (5.0, 4.0), (.9, .3), "cat", Z(1.2, .2, -.1), Z(.6, .2, 0), (22, 26), (-5, 3)),
 (125.3, "cat", (-26, -8), (7.0, 8.6), (.2, .7), "cat", Z(-1.2, .8, -.5), Z(-2.2, 1, -.6), (21, 22), (5, 0)),
 (131, "fix", Z(.2, -5.2, 6.2), Z(.7, -4.6, 5.0), None, "cat", Z(-.7, .2, .1), Z(-.5, .3, .1), (27, 32), (6, -2)),
 (134.4, "cat", (-52, -14), (4.3, 4.9), (.9, 1.5), "cat", Z(-.7, .5, .1), Z(-.6, .5, .1), (28, 26), (-4, 5)),
 (140, "fix", Z(4.8, -6.2, 6.6), Z(4.2, -5.6, 5.4), None, "cat", Z(.6, .1, .1), Z(.5, .3, .1), (24, 29), (-6, 4)),
 (143.6, "cat", (44, 74), (5.2, 6.2), (-.8, -1.4), "cat", Z(.2, .5, .0), Z(.3, .4, -.2), (25, 24), (7, -4)),
 (149, "cat", (-84, -60), (4.6, 3.9), (2.6, 2.9), "cat", Z(1.6, 1.0, -1.3), Z(1.8, 1.1, -1.6), (22, 25), (0, -6)),
 (153.2, "fix", Z(-2.6, -9.5, 2.0), Z(-1.0, -8.2, 1.6), None, "cat", Z(.3, .5, -1.2), Z(.6, .5, -1.4), (22, 24), (5, -3)),
 (161, "cat", (-66, -14), (6.4, 5.0), (.4, 1.1), "cat", Z(.8, .3, -.2), Z(.9, .4, -.1), (24, 25), (-6, 0)),
 (173, "cat", (46, 8), (4.9, 4.2), (.2, .6), "cat", Z(.7, 0, .1), Z(.6, 0, .15), (27, 30), (3, -2)),
 (183, "fix", Z(-2.6, -5.6, 1.4), Z(-1.4, -4.4, 1.9), None, "core", Z(.6, .2, .6), Z(.3, 0, .5), (22, 24), (-7, 6)),
 (193, "knot", (-34, 6), (14.5, 12.0), (1.6, .4), "knot", Z(0, 0, -.2), Z(0, 0, -.1), (23, 24), (4, 0)),
 (201, "cat", (34, 6), (4.6, 3.9), (.1, .4), "cat", Z(.5, 0, .1), Z(.4, 0, .1), (27, 30), (-4, 4)),
 (208, "cat", (-80, -58), (4.6, 3.9), (1.0, 1.4), "core", Z(-4.5, -1.6, .5), Z(-5.0, -1.8, .7), (20, 21), (5, -3)),
 (215, "foe", (-20, -6), (16, 14.5), (1.2, 2.4), "knot", Z(1, 0, .2), Z(1, 0, .2), (21, 22), (-6, 0)),
 (220.5, "cat", (24, -8), (3.7, 3.1), (-.5, .1), "cat", Z(.25, 0, .2), Z(.25, 0, .3), (27, 28), (5, -5)),
 (226, "knot", (-46, -4), (10.5, 9.5), (2.2, .7), "knot", Z(0, 0, 0), Z(.4, 0, 0), (22, 21), (-5, 4)),
 (239, "fix", Z(-2.4, -6.8, 5.6), Z(-1.2, -5.2, 4.8), None, "core", Z(.6, .3, .6), Z(.2, .1, .3), (21, 27), (8, -4)),
 (242.6, "fix", Z(-3.4, -15, 3.0), Z(-6.0, -23, 7.0), None, "pt", Z(3.2, 3, 5.0), Z(2.6, 3, 5.2), (22, 21), (-4, 0)),
 (254, "cat", (-88, -50), (5.4, 4.6), (.2, .9), "cat", Z(1.4, .8, -.3), Z(1.2, .8, -.3), (23, 24), (6, -2)),
 (264, "cat", (-52, -14), (12.5, 9.5), (-1.0, 1.4), "cat", Z(0, 0, -1.6), Z(0, 0, -.4), (26, 27), (0, 0)),
 (279, "cat", (-18, 40), (6.2, 4.4), (1.2, .45), "cat", Z(0, 0, .1), Z(0, 0, .3), (28, 31), (-3, 2)),
 (301, "cat", (36, -10), (4.2, 3.7), (.3, .5), "cat", Z(0, 0, .42), Z(0, 0, .55), (31, 31), (2, 0)),
]
SHK = {13: (.10, 16), 20: (.08, 14), 38: (.16, 22), 100: (.42, 18), 126: (.20, 9), 135: (.20, 9), 144: (.24, 9), 154: (.40, 13), 193: (.22, 10), 243: (.70, 26), 276: (.10, 9)}
HITS = {126: (1.6, 1.0, 5.8), 135: (4.2, .5, 5.0), 144: (2.0, .4, 6.2), 154: (2.6, .6, 7.2), 243: (6.5, 3.5, 5.5)}
PLAN = os.path.join(HERE, "game_cam.json")


def goto(t):
    sc.frame_set(int(t), subframe=t - int(t))


def apply(p):
    cam.location, cam.rotation_quaternion, camDef.lens = p["loc"], p["rot"], p["lens"]


if mode == "plan":
    rnd = random.Random(4)
    cuts = [next(i for i, t in enumerate(T) if t >= s[0] - 1e-6) for s in SH] + [OUTN]
    sh_i = [(next(i for i, t in enumerate(T) if t >= f), v) for f, v in SHK.items()]
    plan, prev, sm, kk = [], -1, {}, 0
    for i, t in enumerate(T):
        goto(t)
        while kk + 1 < len(SH) and i >= cuts[kk + 1]:
            kk += 1
        s = SH[kk]
        u = (i - cuts[kk]) / max(1, cuts[kk + 1] - 1 - cuts[kk])
        e = .35 * u + .65 * (1 - (1 - u) ** 2.2)                    # come in fast then drift slowly, never fully stopping
        foe = G["CrabArmor_Base"]
        P0 = {"cat": G["CatSpin"].matrix_world.translation + Z(0, 0, .14), "foe": Z(*foe.matrix_world.translation), "core": G["AngerCore"].matrix_world.translation.copy(),
              "knot": G["TouchPoint"].matrix_world.translation.copy(), "pt": Z(0, 0, 0)}
        P0["foe"].z = 0
        if kk != prev:
            sm, prev = {k: v.copy() for k, v in P0.items()}, kk
        for k in P0:
            sm[k] = sm[k].lerp(P0[k], .42 if speed_at(t) > .5 else .30)
        mix = lambda x, y: x + (y - x) * e
        if s[1] == "fix":
            loc = s[2].lerp(s[3], e)
        else:
            az, rr = math.radians(mix(*s[2])), mix(*s[3])
            loc = sm[s[1]] + Z(rr * math.sin(az), -rr * math.cos(az), mix(*s[4]))
        aim = sm[s[5]] + s[6].lerp(s[7], e)
        w = i / FPS                                                  # handheld + shake
        loc += Z(math.sin(w * 2.3) + .5 * math.sin(w * 5.1), 0, math.sin(w * 2.9 + 1) + .4 * math.sin(w * 6.3)) * .028
        kick = 0
        for j, (amp, n) in sh_i:
            if j <= i < j + n:
                q = amp * (1 - (i - j) / n) ** 1.6
                aim += Z(rnd.uniform(-q, q), rnd.uniform(-q, q) * .3, rnd.uniform(-q, q)); kick = max(kick, q)
        loc.z = max(.32, loc.z)
        d = (aim - loc)
        q = d.to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), math.radians(mix(*s[9])))
        lens = mix(*s[8]) * (1 - .28 * min(1, kick * 1.6))
        plan.append(dict(t=t, loc=list(loc), rot=list(q), lens=lens, shot=kk))
    hits = {}
    for f, p in HITS.items():
        i = next(i for i, t in enumerate(T) if t >= f)
        lst = []
        for j in range(i, min(OUTN, i + 26)):
            apply(plan[j]); bpy.context.view_layer.update()
            v = world_to_camera_view(sc, cam, Vector(p)); lst.append([(v.x - .5) * 1280, (v.y - .5) * 720])
        hits[f] = lst
    json.dump(dict(plan=plan, hits=hits, cuts=cuts), open(PLAN, "w"))
    print("PLAN", OUTN, "TOTAL", TOTAL, round(TOTAL / FPS, 1), "s; shots", len(SH), "mash", len(MASH), "cuts", cuts)
else:
    plan = json.load(open(PLAN))["plan"]
    r = sc.render
    sc.eevee.taa_render_samples = 20
    idx = list(map(int, a[0].split(","))) if mode in ("stills", "list") else range(int(a[0]), int(a[1]))
    dr = a[1] if mode in ("stills", "list") else a[2]
    r.resolution_percentage = int(a[2]) if mode == "stills" else 100
    t0 = time.time()
    for i in idx:
        goto(plan[i]["t"]); apply(plan[i])
        r.use_motion_blur = mode == "frames" and speed_at(plan[i]["t"]) >= .7
        r.filepath = os.path.join(dr, f"f_{i+1:04d}.png")
        bpy.ops.render.render(write_still=True)
    print("DONE", len(idx), "frame", round(time.time() - t0, 1), "s")
