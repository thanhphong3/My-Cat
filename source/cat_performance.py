# Mac Lien's acting in the fight (loaded after the effects and shot() exist).
U = math.pi
# ---------------------------------------------------------------- A: startle, flick ears, ready stance
pose(1, loc=HOME, a=TO_FOE)
pose(6, turn=.45, sq=1.0)
pose(11, turn=-.35)
pose(13, turn=0, sq=.88, ear=.2, interp="QUAD", ease="EASE_OUT")
pose(17, loc=(-4.15, -1.1, .62), sq=1.18, e=.8, h1=.1, h2=.1, f1=(-.5, .5), f2=(-.5, .5), ear=0, eye=1.15, nod=-.1)        # hop up
pose(22, loc=(-4.35, -1.2, .06), sq=.74, e=.15, f1=(-.35, .22), f2=(-.35, .22), pitch=.12, ear=.5)
pose(27, sq=1.10, pitch=.16, e=.35, h1=.1, h2=.1, nod=-.22, ear=.75, brow=.6)                                            # arch back
pose(36, sq=1.12, nod=-.38, roll=.05)
pose(41, loc=(-4.55, -1.32, .06), sq=.86, nod=-.30, ear=1.0, pitch=.22, f1=(-.62, .2), f2=(-.62, .2))                       # roared backward
pose(54, sq=.90, nod=-.34, roll=-.04, interp="CONSTANT")
# ---------------------------------------------------------------- B: close-up - close eyes, gather strength, raise claws, growl
pose(55, **{**SIT, "loc": HOME, "a": 1.05, "ear": .2, "eye": .8})
pose(59, eye=.07, nod=.16, sq=.96)
pose(64, eye=.07, nod=.24, sq=1.03, ear=.35)
pose(67, eye=1.22, nod=-.06, sq=1.05, ear=0, interp="BACK", ease="EASE_OUT")
pose(71, eye=.95, brow=.95, nod=.10, tilt=.10, ear=.45)
pose(74, f1=(-2.15, .30), roll=-.08, tilt=.16, sq=.95)                                                                   # raise front paw
pose(76, mouth=.25)
pose(78, f1=(-2.30, .42), mouth=1.0, nod=-.10, ear=.95, sq=1.06, eye=.85)
pose(81, f1=(-1.10, .05), mouth=.85, nod=.10, roll=.10, sq=.93, interp="QUAD", ease="EASE_OUT")                          # one swipe
pose(84, f1=(-.75, .05), mouth=.4, interp="CONSTANT")
slash((-3.05, -2.1, 1.05), 79, S_TEAL, .62, .7, (.35, -1, 0))
# ---------------------------------------------------------------- C: wiggle hips to wind up, leap high, two flips
AC = TO_FOE - .3
pose(85, **{**SIT, "loc": HOME, "a": AC, "pitch": .42, "sq": .80, "f1": (-.95, .15), "f2": (-.95, .15), "ear": .5, "brow": .9, "nod": .05, "e": .1})
for i, f in enumerate((87, 89, 91)):
    pose(f, yaw=.13 * (1 if i % 2 else -1), roll=.09 * (1 if i % 2 else -1), sq=.76)
pose(94, yaw=0, roll=0, sq=.62, pitch=.30, f1=(-.7, .2), f2=(-.7, .2), interp="QUAD", ease="EASE_OUT")
pose(98, loc=(-5.0, -1.9, 3.4), sq=1.32, pitch=.10, f1=(-2.7, .15), f2=(-2.7, .15), e=1, h1=.15, h2=.0, ear=1, nod=-.2)     # stretch long
pose(103, loc=(-5.6, -2.3, 5.6), sq=.86, pitch=.5, f1=(-1.5, .1), f2=(-1.5, .1), e=.5, h1=-1.0, h2=-1.0, hk=.2, nod=.4, interp="LINEAR")
pose(108, turns=1, pitch=.3, loc=(-5.6, -2.3, 6.8), interp="LINEAR")
pose(113, turns=2, pitch=.2, loc=(-5.3, -2.1, 7.2), interp="QUAD", ease="EASE_OUT")
pose(118, pitch=.55, sq=1.08, f1=(-1.9, .7), f2=(-1.9, .7), e=1, h1=.5, h2=.9, hk=.78, nod=0, loc=(-5.0, -2.0, 7.0), eye=.8)
# ---------------------------------------------------------------- D1: dash across, running in the air
pose(119, a=1.55)
for i, f in enumerate((121, 123, 125, 127, 129)):                    # galloping leg cycle
    g_ = i % 2 == 0
    t = (f - 121) / 8
    pose(f, loc=Vector((-5, -2, 7)).lerp(Vector((7.4, -1.6, 5.4)), t * t * (3 - 2 * t)), a=1.6, pitch=1.25, sq=1.25 if g_ else .88,
         f1=(-2.7, .1) if g_ else (.3, 0), f2=(-2.5, .1) if g_ else (.5, 0), h1=.9 if g_ else -1.3, h2=1.1 if g_ else -1.1, e=1, ear=1, brow=1,
         interp="LINEAR" if f < 129 else "CONSTANT")
# ---------------------------------------------------------------- D2 (close): charge in, two claw swipes
A2 = -2.55
pose(131, loc=(8.4, -2.6, 5.4), a=A2, turns=2, pitch=1.0, sq=1.25, f1=(-2.7, .3), f2=(-1.2, .1), h1=.9, h2=.7, e=1, mouth=.6, eye=.8, interp="QUAD", ease="EASE_OUT")
pose(134, loc=(4.9, -1.15, 4.25), pitch=.30, sq=1.12, f1=(-2.9, .5), roll=.25, turn=.25, mouth=1)
pose(136, f1=(-.55, -.45), f2=(-2.8, .5), roll=-.30, yaw=-.35, sq=.92, turn=0)
pose(138, loc=(4.7, -1.0, 4.4), f2=(-.55, -.45), f1=(-1.4, .3), roll=.30, yaw=.35, sq=1.05)
pose(139, interp="CONSTANT")
# ---------------------------------------------------------------- D3 (close): curl and spin like a wheel, then kick off with both hind legs
A3 = 2.65
pose(140, loc=(-2.6, -3.0, 7.4), a=A3, turns=3, pitch=0, roll=0, yaw=0, sq=.80, f1=(-1.2, 0), f2=(-1.2, 0), h1=-1.2, h2=-1.2, e=.6, hk=.1, nod=.7, mouth=0, eye=.5, interp="LINEAR")
pose(144, loc=(1.5, -1.0, 5.6), turns=5, interp="QUAD", ease="EASE_OUT")
pose(146, loc=(1.3, -1.2, 5.8), turns=5, pitch=-.95, sq=.78, h1=-1.5, h2=-1.5, e=.9, hk=.78, nod=.1, f1=(-.6, .8), f2=(-.6, .8), eye=.9, mouth=.7)
pose(148, loc=(-.6, -2.4, 7.6), pitch=-1.15, sq=1.35, h1=-.5, h2=-.7, e=1, interp="CONSTANT")
# ---------------------------------------------------------------- D4: dive from high up, backflip back to the lotus pad
pose(149, loc=(-1.6, -2.2, 10.2), a=1.7, turns=5, pitch=-.3, sq=1.2, f1=(-3.0, .4), f2=(-3.0, .4), h1=.2, h2=.6, e=1, mouth=1, interp="QUAD", ease="EASE_IN")
pose(151, loc=(-1.3, -2.1, 10.5), pitch=.1, sq=.9, interp="QUAD", ease="EASE_IN")
pose(154, loc=(2.0, -.9, 7.4), pitch=1.35, sq=1.28, f1=(-1.3, .1), f2=(-1.3, .1), h1=.8, h2=1.0)
pose(156, sq=.75, pitch=1.1)
pose(158, loc=(-.6, -1.6, 9.0), pitch=.2, sq=1.15, f1=(-.9, .8), f2=(-.9, .8), h1=-.9, h2=-.9, mouth=.2, interp="LINEAR")
pose(162, loc=(-4.6, -1.5, 9.4), turns=4, pitch=.1, interp="LINEAR")
pose(166, loc=(-7.4, -1.1, 7.0), turns=3, pitch=.1, sq=1.1, a=1.5)
FEET = (-8.0, -1.0, 5.55)
pose(169, loc=FEET, sq=.70, e=.2, f1=(-.5, .3), f2=(-.5, .3), h1=0, h2=0, ear=.4)
pose(172, sq=1.04, pitch=.12, mouth=0)
# ---------------------------------------------------------------- E: crouch to charge, push the beam, get pushed back, strain hard, burst
AE = 1.32
pose(176, a=AE, sq=.95, pitch=.05, f1=(-1.0, .5), f2=(-1.0, .5), brow=1, eye=.9)
pose(182, f1=(-1.75, .75), f2=(-1.75, .75), nod=-.12, sq=1.06, pitch=-.10, eye=.6)                                      # hind legs apart
pose(188, f1=(-.75, -.12), f2=(-.75, -.12), sq=.76, pitch=.30, nod=.10, eye=.75, ear=.8, e=.4, h1=.2, h2=.2)              # hands pulled to chest
pose(192, f1=(-1.95, -.10), f2=(-1.95, -.10), sq=1.18, pitch=.34, e=.8, h1=.5, h2=.2, mouth=1, ear=1, interp="BACK", ease="EASE_OUT")
pose(198, loc=(-8.15, -1.05, 5.55), sq=1.0)
pose(205, loc=(-8.6, -1.2, 5.55), sq=.84, pitch=.16, eye=.32, mouth=.55, nod=.18, h1=.75, h2=.35)                          # pushed back
pose(212, loc=(-8.85, -1.25, 5.55), sq=.76, pitch=.08, eye=.12, mouth=.35, nod=.30, tilt=.10)
pose(219, sq=.72, eye=.10, mouth=.2, nod=.34)
pose(223, loc=(-8.5, -1.15, 5.60), sq=1.16, pitch=.42, eye=1.15, mouth=1.15, nod=-.12, tilt=0, interp="BACK", ease="EASE_OUT")  # eyes snap open, roar
pose(231, loc=(-7.9, -1.0, 5.75), sq=1.10, pitch=.55, e=1, h1=.9, h2=.4)
pose(239, loc=(-7.5, -.9, 5.95), sq=1.24, pitch=.70)
random.seed(21)
for f in range(194, 239, 2):                                         # trembling from the strain
    k = .012 + .020 * (199 <= f <= 221)
    SPIN.location = (random.uniform(-k, k), random.uniform(-k, k), .45 + random.uniform(-k, k))
    SPIN.keyframe_insert("location", frame=f)
key(SPIN, "location", {193: (0, 0, .45), 240: (0, 0, .45)})
# ---------------------------------------------------------------- F: blown upward by the shockwave, flips
pose(242, sq=.9, pitch=.3, eye=.1, mouth=0, f1=(-2.2, .1), f2=(-2.2, .1), nod=.3, interp="LINEAR")
pose(248, loc=(-9.2, -1.6, 7.4), turns=2, pitch=0, sq=.85, f1=(-1.2, .3), f2=(-1.2, .3), h1=-1, h2=-1, interp="LINEAR")
pose(254, loc=(-9.6, -1.8, 8.0), turns=1, pitch=0, interp="QUAD", ease="EASE_OUT")
pose(263, loc=(-9.2, -1.6, 7.0), sq=1.1, f1=(-1.4, .9), f2=(-1.4, .9), h1=.3, h2=.3, e=1, eye=1, brow=0, interp="CONSTANT")
# ---------------------------------------------------------------- G: land with paws spread, stomp, shake fur, meow, wash face, sit still
pose(G1, loc=(7.4, 5.6, 7.6), a=.1, turns=1, pitch=.35, roll=.1, yaw=0, sq=1.0, f1=(-1.3, 1.0), f2=(-1.3, 1.0), h1=.6, h2=.6, e=1,
     ear=.3, eye=1.1, brow=0, mouth=0, nod=0, tilt=0, turn=0, interp="QUAD", ease="EASE_IN")
pose(276, loc=TOP, pitch=.12, roll=0, sq=.62, f1=(-.5, .35), f2=(-.5, .35), e=.1, eye=.2)
pose(280, sq=1.14, pitch=0, f1=(-.08, 0), f2=(-.08, 0), e=0, eye=.8)
pose(283, sq=.97, ear=.5, eye=.07)
for i, f in enumerate(range(285, 296, 2)):                           # shake fur
    s_, k = (1 if i % 2 else -1), 1 - i / 8
    pose(f, roll=.20 * s_ * k, tilt=-.42 * s_ * k, yaw=.16 * s_ * k, sq=1.03, ear=.7)
pose(298, roll=0, tilt=0, yaw=0, ear=0, eye=1.1, sq=1.05, brow=0)
pose(303, nod=-.10, sq=.96, eye=1.0)
pose(307, nod=-.30, mouth=.95, eye=.45, sq=1.07)                     # meow
pose(313, nod=-.22, mouth=.6, eye=.6)
pose(316, nod=0, mouth=0, eye=.9, sq=1.0)
pose(319, f1=(-2.10, -.08), nod=.26, tilt=.12, eye=.3, roll=-.05)    # wash face
for i, f in enumerate((321, 323, 325, 327)):
    up = i % 2 == 0
    pose(f, f1=(-2.38, -.05) if up else (-1.92, -.16), nod=.34 if up else .20, tilt=.22 if up else .10, eye=.12)
pose(331, f1=(-.08, 0), nod=0, tilt=-.12, eye=1.05, roll=0)
pose(END, tilt=-.16, sq=1.01)
ear_flick(300, -1, 1)
ear_flick(332, 1, 1)

secondary(fly=[(1, 0), (13, 0), (17, .5), (22, 0), (93, 0), (98, .9), (118, .7), (121, 1), (139, .9), (148, 1), (166, .9), (171, .25), (192, .45), (223, .7), (240, .8), (254, .9), (264, .8), (275, .8), (282, 0), (336, 0)],
          amp=[(1, .10), (12, .14), (17, .30), (30, .07), (54, .07), (55, .10), (76, .24), (85, .30), (94, .30), (100, .28), (121, .20), (148, .26), (169, .30), (178, .16), (193, .12), (212, .18), (240, .28), (264, .22), (276, .34), (296, .22), (316, .14), (336, .12)],
          puff=[(1, 1), (15, 1), (18, 2.1), (54, 1.9), (55, 1.0), (74, 1.0), (79, 1.9), (94, 1.7), (118, 1.2), (192, 1.2), (205, 1.8), (239, 1.9), (264, 1.1), (282, 1.0), (285, 1.5), (296, 1.0), (336, 1.0)],
          speed=[(1, .10), (13, .14), (18, .40), (54, .32), (55, .14), (84, .34), (92, .55), (121, .55), (166, .50), (178, .22), (193, .45), (240, .5), (264, .35), (284, .55), (297, .16), (336, .14)])

# ---------------------------------------------------------------- effects that follow the motion
for i, f in enumerate((126, 135, 144, 154)):
    flash(HITS[i], S_WHITE, f, 1.0 if i in (1, 2) else 2.2, 4, .8)
    ring(HITS[i], F_GOLD if i % 2 else F_TEAL, f, (3.8, 1.9, 2.1, 4.2)[i], (4, 4, 4, 13)[i], .07, .8, (-.1, -1, .12))
    spray(HITS[i], P_GOLD if i % 2 else P_TEAL, f, 16, 9, 6, 18, .06, .5)
    spray(HITS[i], M_ROCK, f, 6, 7, 13, 24, .15, .8, True)
streak((-5, -2, 7), (7.2, -1.6, 5.6), 122, S_GOLD, .30, 8, -.7)
streak((-1.4, -2.1, 10.6), (2.3, -.6, 7.4), 151, S_TEAL, .42, 12, .5)
slash(HITS[0], 124, S_TEAL, 2.4, 1.2, life=6)
slash((4.0, -.5, 5.1), 135, S_GOLD, 1.0, .65, (-.75, -.65, .1), life=4)
slash((3.9, -.5, 5.2), 137, S_TEAL, 1.0, -.65, (-.75, -.65, .1), life=2)
for i, f in enumerate((140, 142, 144)):                              # light ring of the spin
    ring((-2.4 + 1.9 * i, -2.9 + .9 * i, 8.0 - .85 * i), F_TEAL if i % 2 else F_GOLD, f, .95, 4, .08, .7, (1, -.25, 0))
slash(HITS[3], 154, S_GOLD, 3.0, .3)
DEM = obj("DemSen", None, C_FX, PET, loc=(0, 0, -.03))               # lotus pad glows underfoot
key(DEM, "rotation_euler", {160: 0.0, 262: 3.0}, index=2, interp="LINEAR")
key(DEM, "scale", {164: (.01,) * 3, 170: (.95,) * 3, 239: (.95,) * 3, 246: (.01,) * 3}, interp="BACK", ease="EASE_OUT")
for i in range(9):
    h_ = obj(f"DemTruc{i}", None, C_FX, DEM, rot=(0, 0, 2 * U * i / 9))
    o = obj(f"DemCanh{i}", G["SenCanh00"].data, C_FX, h_, rot=(-1.5, 0, 0), scale=(.8,) * 3)
    show_between(o, 164, 246)

# ---------------------------------------------------------------- new camera
shot("C_BoCang", C1, 25, {C1: (-7.3, -5.6, .95), 93: (-7.6, -6.2, .9), 101: (-9.2, -12.4, 2.4), 118: (-7.4, -13.0, 4.6)},
     {C1: (-1.6, 1, 2.6), 93: (-1.8, 1, 2.9), 100: (-2.4, 0, 3.4), 118: (-2.6, 0, 5.6)}, ((100, .06, 14),))
shot("D1_PhongQua", D1, 27, {D1: (-3, -14.5, 5.0), 131: (0, -14.0, 4.6)}, {D1: (-.5, 1, 5.8), 131: (1.0, 1, 5.4)}, ((126, .03, 5),))
shot("D2_Cao", 131, 30, {131: (.2, -5.0, 5.6), 139: (.9, -4.4, 5.4)}, {131: (4.6, -.8, 5.0), 139: (4.4, -.7, 5.0)}, ((135, .035, 5),))
shot("D3_LanXoay", 140, 28, {140: (4.8, -6.2, 6.6), 148: (4.0, -6.6, 6.8)}, {140: (.2, -1.4, 6.6), 144: (1.0, -1, 6.1), 148: (.6, -1.2, 6.6)}, ((144, .045, 5),))
shot("D4_BoNhao", 149, 26, {149: (-1.0, -13.5, 5.2), 172: (-4.6, -14.4, 5.6)}, {149: (.8, 0, 6.9), 158: (.2, 0, 6.6), 172: (-2.6, 0, 5.8)}, ((154, .055, 9),))
shot("E1_GomLuc", E1, 34, {E1: (-5.4, -5.4, 6.0), 186: (-5.0, -4.7, 6.3)}, {E1: (-7.7, -1, 6.15), 186: (-7.5, -1, 6.2)}, ((183, .008, 4),))
shot("E2_PhatTia", 187, 27, {187: (-4.6, -13.2, 5.6), 199: (-3.0, -15.0, 5.0)}, {187: (-1.6, .5, 5.2), 199: (-.8, 1, 5.0)}, ((193, .035, 7),))
shot("E3_GongMinh", 199, 32, {199: (-5.6, -5.3, 5.9), 213: (-6.2, -4.9, 6.1)}, {199: (-7.8, -1, 6.15), 213: (-8.1, -1.1, 6.1)}, ((200, .014, 13),))
shot("E4_BungNo", 214, 27, {214: (-6.6, -9.0, 5.6), 224: (-5.4, -10.4, 5.2), 239: (.2, -15.2, 4.4)}, {214: (-5.4, 0, 5.8), 224: (-4.2, .4, 5.5), 239: (.6, 1, 4.9)}, ((221, .03, 18),))
shot("G_HoLang", G1, 32, {G1: (2.0, -13.5, 5.2), 282: (5.0, -6.0, 4.4), 300: (6.6, -1.2, 4.0), END: (7.5, -.6, 3.9)},
     {G1: (7.6, 4, 4.4), 278: (7.9, 5.6, 3.3), 300: (8, 6.2, 3.55), END: (8, 6.2, 3.6)}, ((276, .012, 8),), dof=5.6)
