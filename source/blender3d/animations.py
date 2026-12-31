"""Motion of the cat (shared with the rat and Nguyệt Ảnh) and the boss's breathing and wind-up. Keys are set in Blender: each move is an Action on a control object, each pose channel a curve.
blender -b --python animations.py          build keys, save animations.blend, export web/data/animations.js
blender -b animations.blend --python animations.py -- export      after hand-editing in the Graph Editor, re-export without rebuilding
Run, walk: place the paws' path on the water then solve for angle and reach, so a paw touching water stays planted."""
import bpy, json, os, sys
from math import *
H_ = os.path.dirname(os.path.abspath(__file__)); N = 48      # frame count of one move
def lerp(a, b, u): return a + (b - a) * u
def em(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)

# ------------------------------------------------ four legs: shoulder and hip computed from the body's tilt, see cat_rig.js
def leg(p, z, bx, d, high_, previous):
    """angle and reach that put the paw a distance d ahead of the leg root, high_ above the water"""
    if previous: q = p + bx; h = .45 + z - .185 * sin(q) + .05 * cos(q) + .06 * (cos(p) - cos(q)); L = .455
    else: q = p; h = .45 + z + .085 * sin(q) - .225 * cos(q); L = .45
    h = max(.10, h - .055 - high_); return atan2(-d, h) - q, min(1.10, hypot(d, h) / L)
def gallop(duty, S, hint_2, freeMode, body2, between=0.):
    """td: touchdown time of front right, front left, back right, back left (fraction of the cycle); S: distance the paw slides back while pushing; body2(u): body at time u"""
    R = {}
    for i in range(N + 1):
        u = i / N; P = body2(u)
        for k, (a, r, t, fr) in enumerate((("f1", "r1", freeMode[0], 1), ("f2", "r2", freeMode[1], 1), ("h1", "g1", freeMode[2], 0), ("h2", "g2", freeMode[3], 0))):
            v = (u - t) % 1; g = between if fr else -between
            if v < duty: d, c = S * (.5 - v / duty), 0
            else: w = (v - duty) / (1 - duty); d = S * (-.5 + em(w) + .10 * sin(2 * pi * w) * -1); c = hint_2 * sin(pi * min(1, w * 1.06)) ** 1.3 * (1.15 if w < .5 else 1)
            f, l = leg(P["pitch"], P["z"], P["bx"], d + g, c, fr); R.setdefault(a, []).append(f); R.setdefault(r, []).append(max(.52, l))
        for q, x in P.items(): R.setdefault(q, []).append(x)
    return R
S1 = lambda u, a=0: sin(2 * pi * (u + a)); S2 = lambda u, a=0: sin(4 * pi * (u + a))
# gallop: hind legs push (0 - .30), extended flight, front legs brace (.42 - .74), gathered flight
def horse_body(u): b = S1(u, .60); return dict(pitch=.96 - .15 * b, bx=-.06 + .40 * b, z=.115 + .075 * max(0, S2(u, .40)) - .03 * max(0, -S2(u, .40)), sq=1 - .075 * b, nod=.02 + .13 * S1(u, .42), roll=.035 * S1(u, .1), bz=.05 * S1(u, .32), ear=.60 + .12 * S1(u, .5))
def sedan_body(u): return dict(pitch=.74 + .025 * S2(u, .1), bx=.02 + .035 * S2(u, .3), z=.085 + .024 * S2(u, .35), sq=1 + .012 * S2(u, .2), nod=.045 * S2(u, .55), roll=.055 * S1(u, .05), bz=.13 * S1(u, .25), ear=.32 + .04 * S2(u))

# ------------------------------------------------ attacks: [time, pose, type]; B: soft, X: snap out then brake, K: overshoot then settle
B, X, K_ = "B", "X", "K"
ATTACKS = {
 # side claw: pull the shoulder and twist the hip to wind up, whip the arm, claws follow through before returning
 "high_": [(0, dict(pitch=.34, yaw=.30, roll=.08, bx=-.06, bz=.30, sq=1.0, f1=-1.9, p1=.35, q1=.75, r1=.78, f2=-.78, p2=.30, q2=0, r2=.95, h1=.10, h2=-.62, g1=.96, g2=.9, z=-.03, nod=.02, turn=-.25, tilt=.05), B),
         (.17, dict(pitch=.24, yaw=.66, roll=.24, bx=-.20, bz=.60, sq=1.07, f1=-2.95, p1=.30, q1=.85, r1=.92, f2=-.62, p2=.42, r2=.90, h1=-.05, h2=-.40, g1=.86, g2=.95, z=-.055, nod=-.05, turn=-.62, tilt=.16), B),
         (.38, dict(pitch=.60, yaw=-.46, roll=-.18, bx=.08, bz=-.56, sq=1.0, f1=-2.20, p1=.02, q1=-.50, r1=1.10, f2=-1.12, p2=.55, r2=.97, h1=.52, h2=-1.02, g1=1.0, g2=.82, z=-.02, nod=.02, turn=.50, tilt=-.14), X),
         (.50, dict(yaw=-.64, bz=-.70, roll=-.20, f1=-1.80, q1=-.98, r1=1.02, turn=.60), B), (.72, dict(pitch=.55, yaw=-.40, bz=-.40, roll=-.10, bx=.05, f1=-1.05, q1=-.55, r1=.86, f2=-.90, p2=.36, h1=.32, h2=-.80, nod=.03, turn=.34, tilt=-.05), B),
         (1, dict(pitch=.44, yaw=-.10, bz=-.10, roll=-.03, bx=0, sq=1, f1=-.88, p1=.1, q1=-.12, r1=.94, f2=-.70, p2=.3, r2=.95, h1=.15, h2=-.66, g1=.96, g2=.88, z=-.03, nod=0, turn=.08, tilt=0), B)],
 # slam: crouch, somersault (the game rotates), arch fully, chop down, sink then bounce
 "backdrop": [(0, dict(pitch=-.06, sq=.88, bx=.38, f1=-1.5, p1=.3, f2=-1.5, p2=.3, r1=.64, r2=.64, h1=-.42, h2=-.42, g1=.62, g2=.62, z=-.04, nod=.14), B), (.13, dict(sq=1.02, bx=.12, f1=-2.3, f2=-2.3, r1=.78, r2=.78, z=.02), B),
         (.27, dict(pitch=-.30, sq=1.17, bx=-.52, f1=-3.08, p1=.36, f2=-3.08, p2=.36, r1=1.03, r2=1.03, h1=-.05, h2=.16, g1=.74, g2=.74, z=.06, nod=-.16), B),
         (.40, dict(pitch=.94, sq=.92, bx=.36, f1=-2.0, p1=-.06, f2=-1.96, p2=-.06, r1=1.08, r2=1.08, h1=.16, h2=-.80, g1=.94, g2=.78, z=-.02, nod=-.04), X),
         (.54, dict(pitch=.92, sq=.86, bx=.40, f1=-1.72, f2=-1.72, r1=.94, r2=.94, z=-.055, nod=-.10), B), (.74, dict(pitch=.80, sq=1.04, bx=.12, f1=-1.35, p1=.2, f2=-1.35, p2=.2, z=-.02, nod=-.02, g1=.98, g2=.92), B),
         (1, dict(pitch=.55, sq=.99, bx=.04, f1=-.95, p1=.3, f2=-.95, p2=.3, r1=.95, r2=.95, h1=-.1, h2=-.55, z=-.02, nod=0), B)],
 # slash: coil like a spring then burst into a full spin, land sliding sideways
 "dive": [(0, dict(pitch=.62, yaw=.70, bz=.45, sq=.88, bx=.2, roll=.05, f1=-1.6, p1=.1, q1=.9, r1=.70, f2=-1.5, p2=.1, q2=.4, r2=.70, h1=-.2, h2=-.8, g1=.74, g2=.74, z=-.09, nod=.05, turn=-.4), B), (.10, dict(yaw=.86, bz=.60, sq=.80, bx=.30, f1=-1.35, r1=.62, r2=.62, g1=.66, g2=.66, z=-.13, turn=-.6), B),
          (.27, dict(pitch=.32, yaw=0, bz=-.30, sq=1.12, bx=-.18, roll=-.10, f1=-1.9, p1=.05, q1=1.38, r1=1.10, f2=-1.9, p2=.05, q2=1.38, r2=1.10, h1=.55, h2=-.35, g1=1.02, g2=.80, z=.13, nod=-.06, turn=.25), X),
          (.44, dict(pitch=.36, yaw=-.16, bz=-.42, sq=1.05, q1=1.05, q2=1.46, h1=.70, h2=-.70, z=.06), B), (.60, dict(pitch=.52, yaw=-.34, bz=-.55, roll=.14, sq=.90, bx=.12, f1=-1.85, q1=.20, r1=.98, f2=-1.6, q2=1.45, h1=.75, h2=-.98, g2=.80, z=-.09, nod=.05, turn=.45), B),
          (1, dict(pitch=.5, yaw=-.1, bz=-.1, bx=0, roll=0, sq=1, f1=-1.0, p1=.1, q1=0, r1=.95, f2=-.9, p2=.1, q2=.2, r2=.95, h1=.2, h2=-.5, g1=.95, g2=.88, z=0, nod=0, turn=.08), B)],
 # dash: dip, shoot like a drill, fling the arms to brake
 "dash2": [(0, dict(pitch=1.10, sq=.98, bx=.12, f1=-2.5, p1=.10, q1=.16, f2=-2.5, p2=.10, q2=.16, r1=.84, r2=.84, h1=-.25, h2=-.05, g1=.84, g2=.84, z=.04, nod=.05), B), (.12, dict(pitch=1.24, sq=1.20, bx=-.30, f1=-2.95, q1=.05, f2=-2.95, q2=.05, r1=1.10, r2=1.10, h1=.42, h2=.52, g1=1.08, g2=1.08, z=.13, nod=-.12), X),
          (.42, dict(pitch=1.28, sq=1.17, bx=-.26, h1=.30, h2=.44, z=.17), B), (.60, dict(pitch=.92, sq=.97, bx=.10, f1=-2.25, p1=.3, q1=.9, f2=-2.25, p2=.3, q2=.9, r1=1.02, r2=1.02, h1=-.35, h2=.05, g1=.88, g2=.88, z=.01, nod=.10), B), (.78, dict(pitch=.62, sq=.86, bx=.16, f1=-1.35, q1=.5, f2=-1.15, q2=.5, h1=-.55, h2=-.75, g1=.80, g2=.80, z=-.09), B),
          (1, dict(pitch=.58, sq=.98, bx=0, f1=-1.0, p1=.4, q1=.2, f2=-.8, p2=.4, q2=.2, r1=.95, r2=.95, h1=-.2, h2=-.6, g1=.92, g2=.88, z=-.03, nod=0), B)],
 # dodge: load the hind legs, leap fully stretched, gather the legs to meet the water
 "dodge": [(0, dict(pitch=.80, sq=.84, bx=.30, f1=-1.85, f2=-1.85, p1=.1, p2=.1, r1=.80, r2=.80, h1=-.1, h2=.1, g1=.74, g2=.74, z=-.04, nod=.12), B), (.20, dict(pitch=1.25, sq=1.24, bx=-.34, f1=-2.90, f2=-2.74, r1=1.09, r2=1.09, h1=.44, h2=.64, g1=1.09, g2=1.09, z=.11, nod=-.16), X), (.46, dict(pitch=1.20, sq=1.15, bx=-.18, f1=-2.72, f2=-2.50, h1=.62, h2=.86, g1=1.0, g2=1.0, z=.13), B),
        (.72, dict(pitch=1.05, sq=1.02, bx=.14, f1=-2.30, f2=-2.05, r1=1.04, r2=1.04, h1=-.15, h2=.25, g1=.82, g2=.82, z=.06, nod=.02), B), (1, dict(pitch=.78, sq=.90, bx=.22, f1=-1.62, f2=-1.38, p1=.16, p2=.16, r1=.94, r2=.94, h1=-.82, h2=-.52, g1=.80, g2=.80, z=-.02, nod=.08), B)],
 # shoot: gather energy at the chest, push with both hands, body recoils
 "fire": [(0, dict(pitch=.10, sq=.95, bx=-.10, f1=-1.35, f2=-1.35, p1=-.05, p2=-.05, r1=.56, r2=.56, h1=.12, h2=-.4, g1=.96, g2=.92, z=0, nod=0), B), (.15, dict(pitch=-.04, sq=.88, bx=.22, f1=-1.12, f2=-1.12, r1=.48, r2=.48, g1=.86, g2=.84, z=-.05, nod=.10), B), (.30, dict(pitch=.50, sq=1.09, bx=.14, f1=-2.04, f2=-2.04, p1=-.10, p2=-.10, r1=1.12, r2=1.12, h1=.50, h2=-.78, g1=1.0, g2=.86, z=.01, nod=-.06), X),
         (.42, dict(pitch=.16, sq=1.02, bx=-.14, f1=-1.92, f2=-1.92, r1=.98, r2=.98, z=-.01, nod=-.10), K_), (.68, dict(pitch=.30, bx=.02, sq=1, r1=.94, r2=.94, nod=0), B), (1, dict(pitch=.22, r1=.85, r2=.85, f1=-1.4, f2=-1.4, h1=.2, h2=-.5, z=0), B)],
}
# which channel leads and which lags (fraction of the move): hips go first, arms follow, head and tail last
BAMBOO = dict(yaw=-.025, roll=-.02, bz=-.012, turn=.02, tilt=.035, nod=.025, h1=.012, h2=.02, g1=.012, g2=.02)
# standing breath, sitting still: long loops with a few small gestures mixed in
REST_HEAL = dict(pitch=[(0, .15), (.25, .175), (.5, .14), (.75, .175), (1, .15)], sq=[(0, .975), (.125, 1.0), (.25, .975), (.375, 1.0), (.5, .975), (.625, 1.0), (.75, .975), (.875, 1.0), (1, .975)], f1=[(0, -.38), (.30, -.36), (.38, -.62), (.46, -.40), (1, -.38)], r1=[(0, 1), (.30, 1), (.38, .84), (.46, 1), (1, 1)], f2=[(0, -.30), (.70, -.30), (.77, -.52), (.84, -.32), (1, -.30)], r2=[(0, 1), (.70, 1), (.77, .86), (.84, 1), (1, 1)],
    roll=[(0, 0), (.20, .055), (.52, .045), (.66, -.055), (.92, -.03), (1, 0)], bz=[(0, 0), (.22, .09), (.55, .05), (.70, -.09), (1, 0)], turn=[(0, 0), (.12, .24), (.34, .22), (.44, -.06), (.60, -.28), (.84, -.22), (1, 0)], tilt=[(0, 0), (.16, .08), (.36, .05), (.62, -.10), (.86, -.04), (1, 0)], nod=[(0, 0), (.18, -.05), (.40, .04), (.58, -.03), (.80, .05), (1, 0)], ear=[(0, .2), (.28, .2), (.295, .85), (.33, .2), (.35, .6), (.38, .2), (.81, .2), (.825, .75), (.86, .2), (1, .2)])
SIT = dict(sq=[(0, .99), (.17, 1.014), (.33, .99), (.5, 1.014), (.67, .99), (.83, 1.014), (1, .99)], nod=[(0, -.12), (.20, -.17), (.42, -.06), (.55, -.10), (.75, -.20), (1, -.12)], tilt=[(0, 0), (.18, .15), (.40, .13), (.52, -.04), (.72, -.14), (.92, -.02), (1, 0)], turn=[(0, 0), (.24, .12), (.44, .08), (.60, -.16), (.80, -.12), (1, 0)], bz=[(0, 0), (.25, .06), (.65, -.06), (1, 0)], roll=[(0, 0), (.30, .03), (.70, -.03), (1, 0)], ear=[(0, 0), (.30, 0), (.312, .55), (.34, 0), (.355, .4), (.38, 0), (.88, 0), (.893, .5), (.92, 0), (1, 0)])
# boss: breathing (height, width), the squash and spring on each stance change, the jolt when hit; multiplied into body size
BOSS = {"breath": dict(sz=[(0, 1), (.42, 1.022), (.55, 1.020), (1, 1)], sn=[(0, 1), (.42, .993), (.55, .993), (1, 1)]), "enter": dict(sz=[(0, 1), (.20, .925), (.48, 1.055), (.74, .985), (1, 1)], sn=[(0, 1), (.20, 1.042), (.48, .975), (.74, 1.008), (1, 1)]), "rooster2": dict(sz=[(0, 1), (.14, .90), (.42, 1.045), (.70, .99), (1, 1)], sn=[(0, 1), (.14, 1.055), (.42, .98), (.70, 1.005), (1, 1)])}

def kenh(ob):      # curves of the attached Action (Blender 5 organises them by layer)
    a = ob.animation_data.action; return a.layers[0].strips[0].channelbag(ob.animation_data.action_slot).fcurves
def make2(ob, name_, C):
    """C: {channel: [(u, value, type)]}"""
    a = bpy.data.actions.new(name_); a.use_fake_user = True; ob.animation_data_create(); ob.animation_data.action = a
    for k, L in C.items():
        for u, v, *_ in L: ob[k] = float(v); ob.keyframe_insert(f'["{k}"]', frame=u * N)
    for fc in kenh(ob):
        k = fc.data_path[2:-2]; L = C[k]
        for i, p in enumerate(fc.keyframe_points):
            p.handle_left_type = p.handle_right_type = "AUTO_CLAMPED"; style_ = L[i + 1][2] if i + 1 < len(L) and len(L[i + 1]) > 2 else "B"      # the type is recorded on the destination keyframe
            if style_ == "X": p.interpolation, p.easing = "QUART", "EASE_OUT"
            elif style_ == "K": p.interpolation, p.easing, p.back = "BACK", "EASE_OUT", 1.6
        fc.update()
def assemble():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.frame_end = N; s.render.fps = 60; ob = bpy.data.objects.new("Control", None); s.collection.objects.link(ob)
    isFlat = lambda R: {k: [(i / N, v) for i, v in enumerate(L)] for k, L in R.items()}
    make2(ob, "phi", isFlat(gallop(.30, .66, .17, (.46, .38, .98, .90), horse_body, .02))); make2(ob, "style_", isFlat(gallop(.52, .46, .11, (0, .5, .56, .06), sedan_body)))
    for t, L in ATTACKS.items():
        C = {}
        for u, P, style_ in L:
            for k, v in P.items(): d = BAMBOO.get(k, 0) if 0 < u < 1 else 0; C.setdefault(k, []).append((min(.98, u + d) if 0 < u < 1 else u, v, style_))
        make2(ob, t, C)
    for t, C in (("resting", REST_HEAL), ("sit", SIT)): make2(ob, t, C)
    for t, C in BOSS.items(): make2(ob, "boss_" + t, C)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(H_, "animations.blend"))
def export_():
    ob = bpy.data.objects["Control"]; out_ = {}
    for a in bpy.data.actions: ob.animation_data.action = a; ob.animation_data.action_slot = a.slots[0]; out_[a.name] = {fc.data_path[2:-2]: [round(fc.evaluate(i), 4) for i in range(N + 1)] for fc in kenh(ob)}
    s = "/* generated by blender3d/animations.py: each move is %d evenly spaced samples on every pose channel */\nwindow.HS_ANIM=" % (N + 1) + json.dumps(out_, separators=(",", ":")) + ";\n"; open(os.path.join(H_, "..", "web", "data", "animations.js"), "w", encoding="utf8", newline="").write(s); print("ANIM", {k: len(v) for k, v in out_.items()}, len(s))
if __name__ == "__main__":
    if "export" not in sys.argv: assemble()
    export_()
