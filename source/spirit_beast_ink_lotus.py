# Familiar "Mac Lien": original black cat, lotus-petal collar, constellation on the forehead, lotus-bud tail tip.
# Loaded by build_star_seed.py and shares the helper functions there.
PET_SCALE = 1.2
PET = obj("InkLotus_Root", None, C_PET)
BODY = obj("InkLotus_Body", None, C_PET, PET)
M_FUR = pbr("InkFur", (.006, .006, .014), .46, emit=(.13, .15, .36), power=.05)
ft = M_FUR.node_tree                                  # soft rim light so the black fur stands out from the night background
lw, lightPow, ad = (ft.nodes.new(n) for n in ("ShaderNodeLayerWeight", "ShaderNodeMath", "ShaderNodeMath"))
lightPow.operation, ad.operation, lightPow.inputs[1].default_value, ad.inputs[1].default_value = "POWER", "ADD", 3.4, .015
lw.inputs["Blend"].default_value = .5
ft.links.new(lw.outputs["Facing"], lightPow.inputs[0])
ft.links.new(lightPow.outputs[0], ad.inputs[0])
ft.links.new(ad.outputs[0], ft.nodes["Principled BSDF"].inputs["Emission Strength"])
M_SOFT = pbr("SmokeFur", (.045, .042, .075), .6, emit=(.2, .2, .4), power=.03)
M_CORAL = pbr("PaleCoral", (.85, .26, .26), .5, emit=(.9, .25, .2), power=.12)
M_IRIS = pbr("Pupil", (.10, .80, .62), .12, coat=1, emit=(.10, .95, .70), power=.75)
M_PUPIL = pbr("Pupil", (.004, .004, .012), .1, coat=1)
M_SHINE = glow("EyeSpots", (1, 1, 1), 1.8)
M_STAR = glow("Constellation", (.60, 1.0, .88), 5)
M_WHISK = glow("Whiskers", (.62, .85, 1.0), .8)
M_PET1 = pbr("LotusCollarPink", (.85, .16, .15), .35, coat=.5, emit=(1, .3, .22), power=.25)
M_PET2 = pbr("LotusCollarGold", (.95, .70, .36), .35, coat=.5, emit=(1, .72, .25), power=.35)
M_BUD = pbr("TailBud", (1, .72, .34), .35, emit=(1, .66, .25), power=2.4)


def lathe(name, prof, eye2, parent, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), seg=32, mats=None, split=None):
    """prof = list of (radius, height)."""
    v, f, noodle = [], [], []
    for rr, z in prof:
        v += [(rr * math.cos(2 * math.pi * j / seg), rr * math.sin(2 * math.pi * j / seg), z) for j in range(seg)]
    for i in range(len(prof) - 1):
        for j in range(seg):
            k = (j + 1) % seg
            f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
            noodle.append(1 if split and i >= split else 0)
    return obj(name, mesh(name, v, f, mats or [eye2], mat_idx=noodle), C_PET, parent, loc, rot, scale)


# sitting torso, thighs, legs
N = 22
lathe("Body", [(max(.002, (.35 - .17 * (i / N)) * math.sin(math.pi * min(1, .10 + .90 * i / N)) ** .45 if 0 < i < N else .002),
                .03 + .74 * i / N) for i in range(N + 1)], M_FUR, BODY, loc=(0, .08, 0), rot=(.10, 0, 0))
ball("ChestFur", .17, M_SOFT, C_PET, BODY, loc=(0, -.10, .46), scale=(.85, .75, 1.2))
for s in (-1, 1):
    ball(f"Thigh{s}", .21, M_FUR, C_PET, BODY, loc=(s * .25, .06, .20), scale=(.78, 1.2, 1.0))
    ball(f"HindLeg{s}", .10, M_SOFT, C_PET, BODY, loc=(s * .30, -.20, .055), scale=(.85, 1.35, .60))
    ball(f"ForeLeg{s}", .085, M_FUR, C_PET, BODY, loc=(s * .115, -.21, .25), scale=(1, 1, 2.9), rot=(-.10, 0, 0))
    ball(f"Paw{s}", .095, M_SOFT, C_PET, BODY, loc=(s * .12, -.27, .06), scale=(.95, 1.2, .66))

# lotus-petal collar
for i in range(11):
    a = 2 * math.pi * i / 11 - math.pi / 2
    v, f = [], []
    for k in range(9):
        t = k / 8
        w = .085 * math.sin(math.pi * (.16 + .84 * t)) ** .8 if k < 8 else .001
        v += [(.02 + .17 * math.sin(t * 1.5), u * w, -.02 - .19 * t * t + .015 * (1 - abs(u))) for u in (-1, 0, 1)]
        if k:
            f += [(3 * k - 3 + j, 3 * k - 2 + j, 3 * k + 1 + j, 3 * k + j) for j in (0, 1)]
    p = obj(f"CoSen{i}", mesh(f"CoSen{i}", v, f, [M_PET1 if i % 2 else M_PET2]), C_PET, BODY,
            loc=(.19 * math.cos(a), .17 * math.sin(a) - .02, .665), rot=(0, 0, a))
    p.modifiers.new("Thickness", "SOLIDIFY").thickness = .018

# head
HEAD = obj("Head", None, C_PET, BODY, loc=(0, -.06, .70))
HC, HR = Vector((0, 0, .23)), Vector((.445, .375, .345))


def on_head(x, z, out=0.0):
    y = -math.sqrt(max(0, 1 - (x / HR.x) ** 2 - ((z - HC.z) / HR.z) ** 2)) * HR.y
    return (x, y - out, z)


ball("RoundHead", 1, M_FUR, C_PET, HEAD, loc=HC, scale=HR, seg=48, rings=28)
for s in (-1, 1):
    ball(f"Muzzle{s}", .075, M_SOFT, C_PET, HEAD, loc=(s * .055, -.355, .115), scale=(1.1, .72, .82))
    eye = ball(f"Eye{s}", .105, M_IRIS, C_PET, HEAD, loc=on_head(s * .185, .245, -.028), scale=(1.0, .55, 1.08), rot=(0, s * .16, s * .42))
    ball(f"Pupil{s}", .050, M_PUPIL, C_PET, eye, loc=(0, -.078, 0), scale=(.85, .75, 1.62), seg=20, rings=12)
    ball(f"EyeSpots{s}", .024, M_SHINE, C_PET, eye, loc=(-.030, -.118, .044), scale=(1, .5, 1), seg=12, rings=8)
    ball(f"SmallEyeSpots{s}", .012, M_SHINE, C_PET, eye, loc=(.028, -.112, -.040), scale=(1, .5, 1), seg=10, rings=6)
    key(eye, "scale", {fr + d: (1.0, .55, z) for fr in (178, 216) for d, z in ((0, 1.08), (2, .07), (5, 1.08))})
    for i in range(3):
        ball(f"Whiskers{s}{i}", .0065, M_WHISK, C_PET, HEAD, loc=(s * .265, -.335, .125 - .035 * (i - 1)), scale=(23, .8, .8),
             rot=(0, s * (.16 * (i - 1)), s * .30), seg=8, rings=8)
    # big ears, curving outward
    ear = obj(f"Ear{s}", None, C_PET, HEAD, loc=(s * .245, .02, .455), rot=(-.06, s * .36, 0))
    cone = [(.185 * (1 - (i / 12) ** 1.35) + .004, -.05 + .43 * i / 12) for i in range(13)]
    lathe(f"OuterEar{s}", cone, M_FUR, ear, scale=(1, .48, 1))
    lathe(f"InnerEar{s}", [(radial_ * .68, .02 + z * .72) for radial_, z in cone], M_CORAL, ear, loc=(0, -.042, 0), scale=(1, .40, 1))
    key(ear, "rotation_euler", {POP: s * .95, POP + 10: s * .15, POP + 20: s * .60, POP + 28: s * .30, 184: s * .36, 192: s * .36,
                                195: s * .52, 199: s * .30, 212: s * .42, 224: s * .36, 227: s * .55, 231: s * .36, END: s * .36}, index=1)
ball("Nose", .030, M_CORAL, C_PET, HEAD, loc=(0, -.413, .158), scale=(1.25, .7, .8), seg=16, rings=10)
# own constellation on the forehead: five stars and thin connecting lines
stars = [(-.115, .400, .013), (-.045, .455, .018), (.012, .392, .023), (.080, .445, .014), (.135, .395, .011)]
pts = [Vector(on_head(x, z, .004)) for x, z, _ in stars]
for i, (p_, st) in enumerate(zip(pts, stars)):
    ball(f"Star{i}", st[2], M_STAR, C_PET, HEAD, loc=p_, seg=12, rings=8)
    if i:
        d = p_ - pts[i - 1]
        o = ball(f"StarSpine{i}", .5, M_STAR, C_PET, HEAD, loc=(p_ + pts[i - 1]) / 2 + Vector((0, -.004, 0)),
                 scale=(.007, .007, d.length), seg=8, rings=8)
        o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
key(HEAD, "rotation_euler", {LAND_AT: 0.0, 182: 0.0, 190: .20, 197: 0.0, 212: 0.0, 224: -.24, 234: -.20, END: -.18}, index=1)

# S-curved tail, tipped with a glowing lotus bud
tail = obj("Tail", None, C_PET, BODY, loc=(.06, .34, .14))
N_LEAF, UPGRADES = 30, 14
cs = [Vector((.62 * math.sin(t * 2.5) * t ** .5 + .05 * t, .12 * math.sin(math.pi * t), 1.02 * t - .10 * math.sin(math.pi * 2 * t)))
      for t in (i / N_LEAF for i in range(N_LEAF + 1))]
v, f = [], []
for i, c in enumerate(cs):
    d = (cs[min(i + 1, N_LEAF)] - cs[max(i - 1, 0)]).normalized()
    side = d.cross(Vector((0, 1, 0))).normalized()
    up = side.cross(d)
    w = .072 - .030 * i / N_LEAF
    v += [c + (side * math.cos(2 * math.pi * j / UPGRADES) + up * math.sin(2 * math.pi * j / UPGRADES)) * w for j in range(UPGRADES)]
    if i:
        f += [((i - 1) * UPGRADES + j, (i - 1) * UPGRADES + (j + 1) % UPGRADES, i * UPGRADES + (j + 1) % UPGRADES, i * UPGRADES + j) for j in range(UPGRADES)]
obj("TailTube", mesh("TailTube", v, f, [M_FUR]), C_PET, tail)
bud = obj("LotusBud", None, C_PET, tail, loc=cs[-1], rot=(cs[-1] - cs[-3]).to_track_quat("Z", "Y").to_euler())
lathe("CoreBud", [(max(.002, .16 * profile(i / 14)), .30 * i / 14 - .02) for i in range(15)], M_BUD, bud, scale=(.8, .8, 1))
for i in range(5):
    a = 2 * math.pi * i / 5
    v, f = [], []
    for k in range(9):
        t = k / 8
        w = .055 * math.sin(math.pi * (.14 + .86 * t)) if k < 8 else .001
        v += [(.045 + .075 * math.sin(math.pi * t * .8), u * w, -.03 + .24 * t) for u in (-1, 0, 1)]
        if k:
            f += [(3 * k - 3 + j, 3 * k - 2 + j, 3 * k + 1 + j, 3 * k + j) for j in (0, 1)]
    p = obj(f"BupCanh{i}", mesh(f"BupCanh{i}", v, f, [M_PET1]), C_PET, bud, rot=(0, 0, a))
    p.modifiers.new("Thickness", "SOLIDIFY").thickness = .012
key(tail, "rotation_euler", {fr: (.62 if i % 2 else .30) for i, fr in enumerate(range(POP + 14, END + 14, 13))}, index=1)
