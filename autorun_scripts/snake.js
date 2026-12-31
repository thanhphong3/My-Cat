/* Cinematic script for the Snake (Tỵ) chapter (as the Snake: slithers along the ground, no jumping, dodges by flattening and shedding). How to write: autorun_scripts/README.md. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, HOLD, rain, CK, CHARGE2, ATTACKS } = R;
  const DODGE_ = (label, enter, lead = 1.0, T = 1.3) => L(label, enter, lead, T, { contact: [[.05, .55, .4]], missCost: .06 });
  /** one snap that blocks something flying in */
  const CATCH = (label, enter) => J(label, enter, .9, .75, [[.3, 1.5, 1]], { missCost: .1 });

  /** shared kit for the chapter, built from S */
  const onSound = S => {
    const { catAt, clamp, missed } = S;
    /** slither (walk), flatten (squash2), throw charms (ban), shed (slipBait), wind up (dodge) */
    const snake2 = (x, y, a, st = "walk", spd = 0, z = 0) => catAt(x, y, z, a, { st, spd });
    /** snap: u 0..1 is the snap progress, c 0 1 turns the head to either side */
    const tap = (x, y, a, u, c = 0, z = 0) => { const m = S.m; m.combo = c; m.d = .4; m.t = .39 * clamp(u); catAt(x, y, z, a, { st: "high_" }); };
    const beat = o => () => { const s = S.s; if (s.slot_) o.slot_(s.cast ? clamp(s.t / s.beat.enter) : 1, s.q); else if (s.fail2) missed(() => o.fail2(s.t), o.x ?? -6); else o.out_(s.t); };
    /** the coat being worn, the tail peeking out, the decoy skin, the sunlit patch mid-market: reset every frame */
    const mirage = () => { const A = S.A; A.layer = A.solve ? 3 : 0; A.gust = 0; A.fresh = null; A.plane_ = false; A.shelterT = 0; A.shakeAmt = 0; };
    /** the shed skin left at (x, y) */
    const skin = (x, y, a, layer) => { const A = S.A; A.fresh = { x, y, a, t: .3, L: 99, layer: layer ?? A.layer }; };
    /** the snake's projectiles: talisman, den, quatg, noc */
    const spit = (style_, x, y, z, vx = 1, vy = 0, i = 0) => S.A.p.push({ id: 900 + i, k: "lotusPower", style_, x, y, z, vx, vy, vz: 0, t: S.t % 3 + 1 });
    return { snake2, tap, beat, mirage, skin, spit };
  };

  /* ============================================================ Bamboo Snake
     bites cloth → throws confetti → firecrackers → charges through the market → dances a circle around you. Takedown: lie still hiding the tail, lure it into the market edge so its frame gets tangled, snap the strings, then tie up the broken slat and dance together. */
  R.addFoe("bambooSnake", {
    timer: { R: 1.3, H: 1.8, Z: 0, X: 3.0, M: 2.2, far_: 6.2, aura: 2.8, nz: 1.7, cast: "paper" },
    hoi: [
      { id: "bambooSnake_chomp", phase: 1, color_: .17, beat2: [DODGE_("TRƯỜN NGANG!", 1.6), J("TÁP LIÊN HỒI!", .6, .9, 2.4, [...rain(.4, 6, .13), [1.25, 4, 2]], { contact: [[1.25, 1.4, .35]], missCost: .3 })] },
      { id: "bambooSnake_paper", phase: 1, color_: .17, beat2: [CATCH("TÁP GIẤY!", 1.5), CATCH("TÁP NỮA!", .1), K("NÉM BÙA!", .4, .95, 2.3, [[.5, 5, 2]], { missCost: .2 })] },
      { id: "bambooSnake_firework", phase: 2, color_: .17, beat2: [DODGE_("LƯỢN LÁCH!", 1.7), DODGE_("ÉP SÁT!", .2, .85), J("TÁP CHÂN MÚA!", .4, .9, 2.0, [[.3, 2, 1], [1.0, 5, 2]], { missCost: .2 })] },
      { id: "bambooSnake_glide", phase: 2, color_: .17, beat2: [HOLD(1.8), DODGE_("LÁCH VÀO TRONG!", .15, .85), J("TÁP KHI RỐI!", .7, .9, 2.0, [...rain(.35, 4, .15), [1.15, 4, 2]], { missCost: .2 })] },
      { id: "bambooSnake_dress", phase: 3, color_: .19, beat2: [DODGE_("CHUI RA!", 2.3), K("BỎ DA LẠI!", .5, .95, 2.2, [[.8, 3, 1]], { missCost: .2 }), J("TÁP ĐẦU LÂN!", .5, .95, 2.2, [[.4, 6, 2]], { contact: [[0, .3, .5]], missCost: .2 })] },
    ],
    finale: [CHARGE2(2.8, .9), CK("L", "NHỬ VÀO MÉP CHỢ!", .9, 1.1, 2.0, [[1.0, 2, 2]], { contact: [[.1, .5, .5]] }), CK("J", "TÁP ĐỨT DÂY!", .6, .95, 1.8, [[.35, 3, 2]], { contact: [[0, .3, .45]] }), CK("J", "CỘT LẠI NAN!", .9, 1.1, 9.8, [[.8, 1, 1], [1.8, 1, 1]])],
    en: { "TRƯỜN NGANG!": "SLITHER ASIDE!", "TÁP LIÊN HỒI!": "STRIKE FLURRY!", "TÁP GIẤY!": "SNAP THE PAPER!", "TÁP NỮA!": "SNAP AGAIN!", "NÉM BÙA!": "TOSS CHARMS!", "LƯỢN LÁCH!": "ZIGZAG!", "ÉP SÁT!": "LIE FLAT!", "TÁP CHÂN MÚA!": "NIP THE DANCERS' HEELS!", "LÁCH VÀO TRONG!": "CUT INSIDE!", "TÁP KHI RỐI!": "STRIKE THE TANGLE!", "CHUI RA!": "SLIP OUT!", "BỎ DA LẠI!": "LEAVE A SKIN!", "TÁP ĐẦU LÂN!": "STRIKE THE HEAD!", "NHỬ VÀO MÉP CHỢ!": "BAIT IT TO THE EDGE!", "TÁP ĐỨT DÂY!": "BITE THE STRINGS!", "CỘT LẠI NAN!": "TIE THE RIBS BACK!" },

    scene: S => {
      const { slam, emitFx, cry, cast, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, hoop, past, windup, ghost, finisher, lotusBurst,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const { snake2, tap, beat, mirage, skin, spit } = onSound(S);
      const rt = (x, o = {}) => { slam(x, { ...o, b: { puppet: o.puppet || 0, lightLamps: o.lightLamps || 0 } }); mirage(); };
      const PAPER_COLORS = [[.98, .36, .34], [.98, .8, .28], [.36, .78, .62], [.52, .46, .9]], paper = (x, y, z, n = 1, v = 1) => { for (let i = 0; i < n; i++) particles(x + rnd(v), y + rnd(v), z + rnd(v), rnd(3 * v), rnd(3 * v), rnd(2), PAPER_COLORS[floor(random() * 4)], .2, 1.2, -3); };
      /** the crowd running across the yard along direction a, u 0..1 */
      const standSpot = (x, y, a, u, i = 0) => S.A.h.push({ k: "routeOf", src: "slot_", id: 60 + i, x, y, a, r: 30, w: 1.2, T: .3, t: .75 * u });
      const firework = (x, y, w, i = 0) => S.A.h.push({ k: "mixHash", src: "firework", id: 70 + i, x, y, r: 1.6, t: w, T: 1, rage: false });
      const rage = (x, y) => { burst(x, y, .6, 26, C.gold, { v: 9, s: .26, l: .6 }); burst(x, y, .6, 14, C.coral, { v: 7, s: .24, l: .6 }); quad(1, x, y, .15, .5, 4, .3, C.gold, .9, true); ORANGE.sh = max(ORANGE.sh, .3); sound("lanternPop", .7, 1.3 + rnd(.1)); };

      return {
        out_: w => { const u = ease(w / 1.6), g = 2.4 * (1 - u); rt(4.6 + 4 * sin(g), { y: 5 * (1 - u), a: -PH + .9 * sin(w * 4) * (1 - u), st: w > 1.7 ? "gam" : "resting", spd: 6 * (1 - u), walk: 2 }); if (w < 1.7 && random() < .6) paper(4.6, 5 * (1 - u), 3, 2, 1.6); for (const x of [2.4, 2.75, 3.1]) if (past(x)) sound("indoors", .7, 1.3); if (past(3.55)) { cry(.8); paper(4.6, 0, 2.6, 30); rage(2.4, -2); rage(6.4, 2); } },

        hoi: {
          bambooSnake_chomp: [
            // the lion head lunges with open mouth: slither around to the flank
            beat({ x: -7,
              slot_: (u, q) => { rt(lerp(5.4, -1.4, q ** 1.5), { st: "chomp", kind_: "fan", k: max(u, q), fired: q > .75 }); if (past(.3)) emitFx("announce", { kind_: "fan" }); snake2(-4, 0, PH); cam2("a", [-7.0, -2.6 + .6 * q, .7], [1.0, 0, 1.9], 62, { lia: .3, sharpness: .08, tiltAngle: -.08 * q }); },
              out_: t => { rt(-1.4 - 3.4 * out(t * 2), { st: "chomp", kind_: "fan", k: 1, fired: true }); const w = out(t / .8); snake2(-4 + 2.2 * w, -2.6 * sin(PI * .5 * w), PH + .9 * sin(PI * w), "walk", 12); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("dodge", 1, .9); sound("stomp", .9, 1.2); slash(-4.2, 0, 1.4, 2.4, PH, C.coral); paper(-4, 0, 1.4, 16); } streak2(0, S.m.x, S.m.y, .5, .4, auraColor()); cam2("b", [-4.8 + w, -6.4, 3.4], [-2.8, -.8, .8], 56, { lia: .15, tiltAngle: .06 * (1 - w) }); },
              fail2: () => rt(-3, { st: "chomp", kind_: "fan", k: 1, fired: true }) }),
            // zigzag under the lion's chin, snapping up at the jaw one bite at a time
            beat({ x: -7,
              slot_: (u, q) => { rt(2.8, { st: "tired" }); snake2(lerp(-3.6, -.9, ease(u)), -1.2, PH + .2, u < 1 ? "walk" : "dodge", 8 * (1 - u)); aura(S.m.x, -1.2, 0, 1.2, auraColor(), .3 + .4 * q); windup(); cam2("c", [-3.4 + .3 * q, -4.4, .5], [1.6, 0, 1.6], 58 - 4 * q, { lia: .35, sharpness: .1, tiltAngle: .06 * q }); },
              out_: t => { if (t < 1.2) { const i = floor(t / .2), y = i % 2 ? .9 : -.9; rt(2.8 + .2 * t + rnd(.04), { st: "dazed", puppet: .06 * i }); tap(.2 + .12 * t + .2 * sin(t * 15), y, PH - y * .7, (t % .2) / .2, i % 2, .15 + .12 * i); if (S.s.attack_ === 0) { prev2(1.6, y * .3, 1.4 + .12 * i, C.cream, .75); paper(1.8, 0, 1.6, 6, .6); } orbitCam("d", [1.6, 0, 1.4], -1.3 + .9 * t, 4.8, .8 + .9 * t, 60, { lia: .15, sharpness: .12, tiltAngle: .07 * sin(t * 6) }); return; }
                const v = out((t - 1.25) / .9); if (S.s.attack_ === 2) { finisher(1.8, -.6, 2.2, 1.0); paper(2.2, 0, 2.2, 30); } rt(3.0 + 2.6 * v, { st: "stun", z: 1.2 * sin(PI * v), flipOver: -.6 * sin(PI * v), puppet: .35 * sin(PI * v) }); snake2(.4 - 1.8 * v, -.3, PH, "walk", 6 * (1 - v)); cam2("e", [-4.2, -5.4, 1.6], [2.6 + v, 0, 1.5], 58, { lia: .25 }); },
              fail2: () => rt(2.8, { st: "gam" }) })],

          bambooSnake_paper: [0, 1].map(i => beat({ x: -7,
              // two handfuls of confetti swirl in, each torn apart with one snap
              slot_: (u, q) => { const sg = i ? -1 : 1; rt(4.6, { st: "paper", kind_: "cast", k: max(u, q), y: .5 * sg }); if (past(.15)) emitFx("announce", { kind_: "cast" }); for (let j = 0; j < 3; j++) { const w = q * (1 - .06 * j); cast(lerp(2.8, -3.0, w), sg * (2.2 - 1.2 * j * (1 - w)) * sin(PI * w), 1.6 - .9 * w + .3 * j * (1 - w), -PH, false, 1); } snake2(-4, 0, PH); cam2("a" + i, [-7.0, -3.4 * sg, 1.4 + i * .8], [.2, 0, 1.3], 58, { lia: .25, sharpness: .08, tiltAngle: .06 * sg }); },
              out_: t => { const sg = i ? -1 : 1; rt(4.6, { st: "paper", kind_: "cast", k: 1, fired: true, y: .5 * sg }); tap(-3.9 + .6 * out(t * 5), 0, PH, t / .3, i, .1); if (past(0)) emitFx("out_", { kind_: "cast" }); if (S.s.attack_ === 1) { prev2(-2.8, 0, 1.0, C.gold, 1.2); paper(-2.8, 0, 1.2, 40, .5); slash(-2.8, -.5, 1.0, 1.6, i ? -.7 : .7, C.cream); sound("sweep", .9, 1.4); } orbitCam("b" + i, [-3.2, 0, .9], -.5 * sg, 4.2, 1.2, 52, { lia: .12, sharpness: .2 }); },
              fail2: () => rt(4.6, { st: "paper", kind_: "cast", k: 1, fired: true }) }))
            .concat(beat({ x: -7,
              slot_: (u, q) => { rt(4.4, { st: "tired" }); snake2(-4, 0, PH, "fire"); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + S.t * 4; if (i / 9 < .2 + q) spit("talisman", -3.4 + cos(a) * .2, sin(a) * 1.4, 1.2 + cos(a) * .8, 1, 0, i); } glow(-3.2, 0, 1.0, .6 + 2 * q, C.gold, .8); windup(); cam2("c", [-6.6, -2.6 + .4 * q, 1.0], [2.0, 0, 1.6], 56 - 4 * q, { lia: .35, sharpness: .1 }); },
              out_: t => { snake2(-4 - .5 * sin(PI * clamp(t / .4)), 0, PH, t < .7 ? "fire" : "walk"); for (let i = 0; i < 9; i++) { const w = t * 2.6 - i * .07; if (w > 0 && w < 1) spit("talisman", lerp(-3.4, 3.0, w), sin(i * 2.4) * 2.2 * sin(PI * w), 1.0 + .8 * w + cos(i * 2.4) * sin(PI * w), 1, 0, i); } if (past(.1)) sound("fire", 1, .9); const v = out((t - .5) / 1.2); if (S.s.attack_ === 2) { heavyHit(3.0, -.6, 1.9, C.gold, 1.2); paper(3.4, 0, 2, 40); emitFx("wall"); } rt(4.4 + 2.0 * v, { st: t < .5 ? "tired" : "stun", z: .9 * sin(PI * v), flipOver: -.5 * sin(PI * v), puppet: .5 * sin(PI * v) }); cam2("d", [-5.0, -5.8, 2.2], [3.4 + v, 0, 1.4], 56, { lia: .3, sharpness: .08 }); },
              fail2: () => rt(4.4, { st: "paper", kind_: "cast", k: 1, fired: true }) })),

          bambooSnake_firework: [
            // firecrackers fall in rows: weave between the blasts
            beat({ x: -8,
              slot_: (u, q) => { rt(4.8, { st: "firework", kind_: "rain", k: u }); if (past(.2)) emitFx("announce", { kind_: "rain" }); for (let i = 0; i < 4; i++) firework(-3.6 + 2.0 * i, i % 2 ? 1.3 : -1.3, .1 + (.85 - .06 * i) * q, i); snake2(-5.8, 0, PH); cam2("a", [-10.0, -3.0, 4.6 - q], [-1.2, 0, .6], 56, { lia: .35, sharpness: .05, tiltAngle: .05 }); },
              out_: t => { rt(4.8, { st: "firework", kind_: "rain", k: 1, fired: true }); const w = clamp(t / 1.1); snake2(-5.8 + 6.4 * w, -1.5 * sin(w * TAU * 1.5), PH - .7 * cos(w * TAU * 1.5), "walk", 13); for (let i = 0; i < 4; i++) if (past(.05 + .22 * i)) rage(-3.6 + 2.0 * i, i % 2 ? 1.3 : -1.3); streak2(0, S.m.x, S.m.y, .5, .4, auraColor()); cam2("b", [S.m.x - 3.8, -3.2, 1.8], [S.m.x + 2.4, 0, .6], 66, { lia: .12, sharpness: .03, tiltAngle: .08 * sin(t * 8) }); },
              fail2: () => rt(4.8, { st: "firework", kind_: "rain", k: 1, fired: true }) }),
            // the whole string of crackers swings at head height: flatten and let it pass over
            beat({ x: -8,
              slot_: (u, q) => { rt(4.6, { st: "firework", kind_: "rain", k: 1 }); snake2(.6, 0, PH); for (let i = 0; i < 7; i++) firework(3.6 - 5.4 * q + .5 * i, -2.4 + .8 * i, .72, i + 4); beam(3.6 - 5.4 * q, -2.6, 1.3, 3.6 - 5.4 * q + 3.2, 2.6, 1.3, .06, C.coral); cam2("c", [2.6 - .4 * q, -3.6, .5], [.4, 0, .7], 62, { lia: .2, sharpness: .1, tiltAngle: -.06 }); },
              out_: t => { rt(4.6, { st: "resting" }); snake2(.6 + .5 * out(t), 0, PH, t < .8 ? "squash2" : "walk", 4); for (let i = 0; i < 7; i++) if (past(.04 + .06 * i)) rage(-1.8 - 1.6 * out(t) + .4 * i, -2.4 + .8 * i); if (t < .5) for (let i = 0; i < 4; i++) particles(.6 - 8 * t + rnd(.4), rnd(2), 1.3 + rnd(.2), -9, 0, 0, C.gold, .25, .3, 0); if (past(0)) sound("missed", 1, 1.3); cam2("d", [-1.8 - .5 * t, -3.4, .45], [1.0, 0, .7], 58, { lia: .15, sharpness: .2 }); },
              fail2: () => rt(4.6, { st: "firework", kind_: "rain", k: 1, fired: true }) }),
            // slip between the dancers' legs and snap: the lion loses footing and buckles
            beat({ x: -8,
              slot_: (u, q) => { rt(2.6, { st: "resting" }); snake2(lerp(-.2, .2, u), -2.2 + .9 * q, PH + .5, "dodge"); aura(S.m.x, S.m.y, 0, 1.1, auraColor(), .4 + .5 * q); windup(); cam2("e", [-3.2, -4.0, .45], [1.8, 0, .6], 52 - 6 * q, { lia: .4, sharpness: .25, tiltAngle: .05 * q }); },
              out_: t => { if (t < .9) { const w = t / .9; rt(2.6 + rnd(.06), { st: "dazed", puppet: .3 * w }); tap(lerp(.2, 5.4, w), -.4 + .8 * sin(w * 14), PH + .7 * cos(w * 14), (t % .22) / .22, floor(t / .22) % 2); if (S.s.attack_ === 1) prev2(2.2, -.5, .5, C.cream, 1.1); streak2(0, S.m.x, S.m.y, .4, .6, auraColor()); cam2("f", [S.m.x - 2.8, -3.0, .5], [S.m.x + 1.8, 0, .7], 68, { lia: .1, sharpness: .05 }); return; }
                const v = out((t - .95) / .9); if (S.s.attack_ === 2) { finisher(3.2, -.6, .8, 1.1); paper(3, 0, 1.2, 30); sound("stun", .9, 1.1); } rt(2.6 + 1.2 * v, { st: "dazed", lightLamps: min(1, sin(PI * clamp(v * .75)) * 1.2), puppet: .5 * (1 - v * .6), bowHead: .3 }); snake2(5.4 + .6 * v, .2 + 1.2 * v, PH - 2.8 * v, "walk", 8 * (1 - v)); cam2("g", [-1.6, -5.8, 2.2], [3.2, 0, 1.0], 54, { lia: .25 }); },
              fail2: () => rt(2.6, { st: "gam" }) })],

          bambooSnake_glide: [
            // hold K and lie still mid-yard while it winds up to charge; the market starts to scatter
            beat({ x: -8,
              slot_: (u, q) => { rt(8.6, { st: "glide", kind_: "charge", k: max(u, q) }); if (past(.2)) { emitFx("announce", { kind_: "charge" }); cry(); } quad(1, 0, 0, .1, 14, 1.6, .04, C.coral, .25 + .6 * q, true); snake2(-4.2, 0, PH, q > 0 ? "squash2" : "walk"); for (let i = 0; i < 2; i++) standSpot(i ? 6 : 1, i ? -14 : 14, i ? 0 : PI, clamp(u * .5 + .4 * q), i); if (!S.s.cast) { aura(-4.2, 0, 0, 1 + q, auraColor(), .3 + .5 * q); ORANGE.sh = max(ORANGE.sh, .1 * q); } if (S.s.cast && u < .6) needEye(u / .6); else cam2("a", [-8.0 + 1.2 * q, -.3, .8 - .3 * q], [6, 0, 1.6], 56 - 12 * q, { lia: .5, sharpness: .1 }); },
              out_: t => { const w = easeIn(t / 1.4); rt(lerp(8.6, -1.0, w), { st: "glide", kind_: "charge", k: 1, fired: true, spd: 20, walk: 4 }); snake2(-4.2, 0, PH, "squash2"); paper(S.b.x + 2, 0, 1.6, 2); if (past(0)) { sound("high_2", .8, .7); sound("stomp", .9, 1); } ORANGE.sh = max(ORANGE.sh, .25); cam2("a2", [-6.8, -.6, .45], [2, 0, 1.6], 52 + 16 * w, { lia: .1 }); },
              fail2: () => rt(-3.4, { st: "glide", kind_: "charge", k: 1, fired: true }) }),
            beat({ x: -8,
              slot_: (u, q) => { rt(lerp(-1.0, -3.4, q), { st: "glide", kind_: "charge", k: 1, fired: true, spd: 20, walk: 4 }); snake2(-4.2, 0, PH, "squash2"); cam2("b", [-6.4, -4.4 + .5 * q, 1.2], [-2.6, 0, 1.2], 58, { lia: .15, sharpness: .15, tiltAngle: -.08 * q }); },
              out_: t => { const v = clamp(t / .9), x = -3.4 - 13 * out(t / 1.0); rt(x, { st: t < .95 ? "glide" : "dazed", kind_: "charge", k: 1, fired: true, puppet: .7 * span_(t, .95, 1.2), walk: 3 }); const w = out(t / .6); snake2(-4.2 + 2.4 * w, 2.4 * sin(PI * .5 * w), PH + .8 * sin(PI * w), "walk", 14); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("dodge", 1, .9); } if (past(.95)) { emitFx("wall"); sound("shockwave", .9, 1.2); rage(-16.4, 0); paper(-16, 0, 2, 40, 2); } streak2(0, S.m.x, S.m.y, .5, .4, auraColor()); if (v < 1) cam2("c", [-1.6, -5.2, 2.6], [-5.2 - 3 * v, 0, .8], 60, { lia: .15 }); else cam2("c2", [-12.2, -4.4, 2.0], [-16, 0, 1.4], 56, { sharpness: .1, tiltAngle: .06 }); },
              fail2: () => rt(-5, { st: "glide", kind_: "charge", k: 1, fired: true }) }),
            // it's still stuck at the market edge: slither after it, snapping along the slats
            beat({ x: -18,
              slot_: (u, q) => { rt(-14, { st: "dazed", puppet: .7, a: PH }); snake2(lerp(-4, -6.6, ease(u)), 1.0 - q, -PH, "walk", 8 * (1 - u)); aura(S.m.x, S.m.y, 0, 1.3, auraColor(), .4 + .4 * q); windup(); cam2("d", [-4.0, -3.6, 1.0], [-11, 0, 1.2], 58 - 4 * q, { lia: .4, sharpness: .1 }); },
              out_: t => { if (t < 1.1) { const w = t / 1.1, x = lerp(-6.6, -12.6, w), y = .9 * sin(w * 12); rt(-14 + rnd(.06), { st: "dazed", puppet: .7 + .3 * w, a: PH }); tap(x, y, -PH + .6 * cos(w * 12), (t % .15) / .15 + .1, floor(t / .15) % 2, .1); if (S.s.attack_ === 0) { prev2(x - 1.2, -y, .9 + rnd(.4), C.cream, .8); paper(x - 1.2, 0, 1.2, 8, .5); } cam2("e", [x + 3.0, -3.0, .7], [x - 2.4, 0, 1.0], 64, { lia: .1 }); return; }
                const v = out((t - 1.1) / .8); if (S.s.attack_ === 2) { finisher(-13.6, -.6, 1.6, 1.2); paper(-14, 0, 2, 40, 1.6); } rt(-14 - .8 * v, { st: "stun", a: PH, puppet: 1 - .7 * ease(span_(t, 1.5, 2)), z: 1.0 * sin(PI * v), flipOver: -.6 * sin(PI * v) }); snake2(-12.6 + 3 * v, .4, -PH, "walk", 6 * (1 - v)); cam2("f", [-9.0, -5.8, 2.0], [-13.4, 0, 1.2], 54, { lia: .25 }); },
              fail2: () => rt(-14, { st: "gam", a: PH }) })],

          bambooSnake_dress: [
            // the lion circles, dropping its cloth into a closing ring: find the gap and slip through
            beat({ x: -8,
              slot_: (u, q) => { const g = u * 4.6 + q * 1.4 - 1.2; rt(5.4 * sin(g), { y: -5.4 * cos(g), a: g + PH, st: "dress", kind_: "dress", k: u, spd: 9, walk: 3 }); if (past(.2)) { emitFx("announce", { kind_: "dress" }); sound("indoors", .9, 1.2); } const n = floor(min(9, 10 * (u * .6 + .4 * q))); for (let i = 0; i < n; i++) { const a = -1.2 + i * .66; firework(5.4 * sin(a), -5.4 * cos(a), .25 + .7 * q, i); } snake2(0, 0, PH + S.t * 2.6 * (1 - q), "walk", 2); cam2("a", [-3.0 + q, -8.6 + 2 * q, 9.6 - 3.4 * q], [0, 0, .5], 58, { lia: .45, sharpness: .06, tiltAngle: .09 * q }); },
              out_: t => { const w = out(t / .8); rt(5.4 * sin(4.6 + t), { y: -5.4 * cos(4.6 + t), a: 4.6 + t + PH, st: "dress", kind_: "dress", k: 1, fired: true }); snake2(-9.0 * w, -.6 * sin(PI * w), -PH + .3 * sin(t * 14) * (1 - w), "walk", 16); if (past(0)) { sound("dodge", 1, 1.2); ghost(auraColor(), .5); } if (past(.62)) { for (let i = 0; i < 9; i++) { const a = -1.2 + i * .66; rage(5.4 * sin(a), -5.4 * cos(a)); } quad(3, 0, 0, 1, 1, 13, .6, C.gold, .9); sound("shockwave", .8, 1.3); ORANGE.sh = 1; blink_(.3); } streak2(0, S.m.x, S.m.y, .5, .5, auraColor()); cam2("b", [-12.4, -4.8, 1.4], [-4, 0, 1.0], 62, { lia: .2 }); },
              fail2: () => rt(3, { st: "dress", kind_: "dress", k: 1, fired: true }) }),
            // leave behind Aunt Sáu's coat; the lion falls for it and lunges to bite the empty skin
            beat({ x: -9,
              slot_: (u, q) => { rt(4.0, { st: "gam" }); snake2(-2.6, 0, PH, q > 0 ? "slipBait" : "walk"); aura(-2.6, 0, 0, 1 + q, auraColor(), .3 + .6 * q); windup(); cam2("c", [-6.0 + .8 * q, -3.8, 1.2], [.6, 0, 1.2], 54 - 4 * q, { lia: .5, sharpness: .18 }); },
              out_: t => { const v = out(t / .5), w = easeIn((t - .35) / .5); rt(lerp(4.0, -.8, w), { st: t < 1.0 ? "chomp" : "dazed", kind_: "fan", k: 1, fired: t > .7, puppet: .3 * span_(t, .9, 1.3), bowHead: .25 * span_(t, .9, 1.3) }); skin(-2.6, 0, PH); snake2(-2.6 - 2.6 * v, -2.4 * ease(span_(t, .1, 1.0)), PH + .4, "walk", 10 * (1 - v)); if (past(.02)) { sound("high_2", .8, .6); burst(-2.6, 0, .8, 20, C.cream, { v: 5, s: .2, l: .6 }); } if (S.s.attack_ === 1) { emitFx("bait", { x: -2.6, y: 0 }); paper(-2.6, 0, 1, 30); } cam2("d", [-6.4, -5.8, 2.0], [-1.4, -.6, 1.0], 56, { lia: .25 }); },
              fail2: () => rt(1, { st: "chomp", kind_: "fan", k: 1, fired: true }) }),
            // slither up the dance pole and spring head-first into the lion's forehead
            beat({ x: -9,
              slot_: (u, q) => { rt(2.8, { st: "tired", bowHead: .2 }); snake2(lerp(-5, -3.4, u), -.5, PH, "dodge"); aura(S.m.x, -.5, 0, 1.5, auraColor(), .5 + .5 * q); windup(); cam2("e", [-7.0 + q, -2.6, .45], [1.8, 0, 2.2], 58 - 6 * q, { lia: .4, sharpness: .12, tiltAngle: -.07 * q }); },
              out_: t => { if (t < .4) { const w = easeIn(t / .4); rt(2.8, { st: "tired" }); tap(lerp(-3.4, 1.4, w), -.4, PH, .2 + .8 * w, 0, 2.5 * w); streak2(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.0, auraColor()); slashLine(1, 1); cam2("f", [-4.6, -3.6, .7], [1.8, 0, 2.2], 72, { sharpness: 0, tiltAngle: .09 }); return; }
                const v = out((t - .4) / 1.4); if (S.s.attack_ === 2) { finisher(2.0, -.7, 2.5, 1.6, C.gold); slash(2.0, -1.2, 2.5, 3.0, -.6, C.cream); paper(2.4, 0, 2.6, 60, 1.4); } rt(2.8 + 3.2 * v, { st: "stun", z: 2.0 * sin(PI * v), flipOver: -1.0 * sin(PI * v), vat: .7 * sin(PI * v), puppet: .9 * sin(PI * clamp(v * .8)) }); tap(1.4 - 3.2 * v, -.4, PH, span_(t, .4, .7) * (1 - v) + v, 0, 2.5 * (1 - out((t - .4) / .6))); cam2("g", [-3.8, -6.6, 1.0], [3.2 + v, 0, 2.0 - .7 * v], 56, { lia: .25, sharpness: .08 }); },
              fail2: () => rt(2.8, { st: "gam" }) })],
        },

        finale: [
          // 1. the tail peeks out, the drums pause a beat: keep yourself still, don't thrash
          beat({ x: -7,
            slot_: (u, q) => { const g = u * 2.2 + q * 1.0; rt(3.2 + 2.6 * cos(g), { y: 2.6 + 2.4 * sin(g), a: ang(-3.2 - 2.6 * cos(g), -2.6 - 2.4 * sin(g)), st: "resting", spd: 4, walk: 2 }); snake2(-1.0, -1.0, PH - .5, q > 0 ? "squash2" : "walk"); S.A.gust = .95 * (1 - q) * ease(u * 2); if (S.s.cast && past(.6)) { sound("warning", .6, 1.3); cry(.5); } if (!S.s.cast) { aura(-1, -1, 0, 1.3 - .6 * q, auraColor(), .6 * (1 - q)); } if (S.s.cast && u < .4) cam2("k0", [-3.2, -4.8, 1.0], [-2.0, -1.0, .4], 46, { sharpness: .35 }); else orbitCam("k1", [-.4, .2, .8], -.3 - .9 * q, 7.2 - 2.0 * q, 3.6 - 2.6 * q, 54 - 4 * q, { lia: .8, sharpness: .2 }); },
            out_: t => { rt(3.4, { y: 2.4, a: -PH - .9 + 1.6 * sin(t * 6), st: "resting" }); snake2(-1.0, -1.0, PH - .5, "squash2"); if (past(.1)) { sound("indoors", .7, 1.1); emitFx("pinned", { x: -1, y: -1 }); } cam2("k1b", [-3.6, -4.6, .45], [1.2, .6, 1.2], 58, { lia: .2, sharpness: .2 }); },
            fail2: () => rt(2.0, { y: .6, st: "gam" }) }),
          // 2. rear up at the market edge so it sees you, wait for its charge then slip out
          beat({ x: -18,
            slot_: (u, q) => { rt(lerp(3, -6.6, q), { st: "glide", kind_: "charge", k: max(u, q), fired: q > .2, a: -PH, walk: 3 }); snake2(lerp(-1, -12.4, ease(u)), 0, u < 1 ? -PH : PH, "walk", 14 * (1 - u)); if (u > .9) S.A.gust = .9; if (past(.3)) { emitFx("announce", { kind_: "charge" }); cry(); } if (u < .8) cam2("k2", [S.m.x + 4.6, -3.4, 1.6], [S.m.x - 2, 0, .8], 60, { lia: .2 }); else cam2("k2b", [-16.6, -1.8 + .5 * q, .8], [-7, 0, 1.6], 54 - 6 * q, { lia: .5, sharpness: .1, tiltAngle: .07 * q }); },
            out_: t => { const x = lerp(-6.6, -16.6, easeIn(t / 1.0)), r = span_(t, 1.0, 1.3); rt(x, { st: t < 1.0 ? "glide" : "dazed", kind_: "charge", k: 1, fired: true, puppet: .55 * r, bowHead: .3 * r, walk: 3 }); const w = out(t / .5); snake2(-12.4 + .8 * w, 2.7 * w, PH - .7 * w, "walk", 8 * (1 - w)); if (past(0)) { sound("dodge", 1, 1); emitFx("out_", { kind_: "charge" }); } if (S.s.attack_ === 2) { emitFx("wall"); sound("shockwave", 1, 1.1); rage(-18.2, .6); rage(-18.0, -1.4); paper(-17, 0, 2, 60, 2); ORANGE.sh = 1.2; } cam2("k2c", [-10.4, -5.6, 2.4], [-15.2, .4, 1.2], 58, { lia: .25, tiltAngle: -.05 * r }); },
            fail2: () => rt(-11, { st: "glide", kind_: "charge", k: 1, fired: true }) }),
          // 3. snap the binding strings: the slat rings spring apart
          beat({ x: -18,
            slot_: (u, q) => { rt(-16.6, { st: "dazed", puppet: .55, bowHead: .25 }); snake2(lerp(-11.6, -13.4, u), 2.7 - 2.7 * ease(u), -PH, q > 0 ? "dodge" : "walk", 6 * (1 - u)); aura(S.m.x, S.m.y, 0, 1.3, auraColor(), .4 + .5 * q); windup(); cam2("k3", [-10.8 - q, -2.6, .6], [-16.2, 0, 1.4], 56 - 6 * q, { lia: .4, sharpness: .12, tiltAngle: -.06 * q }); },
            out_: t => { if (t < .35) { const w = easeIn(t / .35); rt(-16.6, { st: "dazed", puppet: .55 }); tap(lerp(-13.4, -15.2, w), -.2, -PH, w, 0, .9 * w); streak2(0, S.m.x, S.m.y, S.m.z + .3, .9, auraColor()); slashLine(1, 1); cam2("k3b", [-12.4, -3.4, 1.0], [-16.4, 0, 1.6], 70, { sharpness: 0 }); return; }
              const v = out((t - .35) / 1.0); if (S.s.attack_ === 2) { finisher(-15.8, -.6, 1.8, 1.4); slash(-15.8, -1.2, 1.8, 2.6, .5, C.cream); slash(-15.8, -1.2, 1.6, 2.6, -.8, C.gem, -1); sound("high_2", 1, 1.6); paper(-16.6, 0, 2.2, 60, 1.6); } rt(-16.6, { st: "dazed", puppet: .55 + .45 * ease(v), lightLamps: .7 * ease(v) }); tap(-15.2 + 2.2 * v, -.2, -PH, 1 - v, 0, .9 * (1 - v)); cam2("k3c", [-11.8 + v, -5.8, 2.2], [-16.2, 0, 1.0], 54, { lia: .25 }); },
            fail2: () => rt(-16.6, { st: "gam" }) }),
          // 4. the bamboo snake rolls over laughing; Tỵ ties up the broken slat, then the two dance together mid-market
          beat({ x: -8,
            slot_: (u, q) => { rt(2.4, { st: "dazed", puppet: 1, lightLamps: .6, bowHead: .2 }); snake2(lerp(-3.4, -1.0, ease(u)), 0, PH, "walk", 6 * (1 - u)); glow(1.8, -.4, 1.0, .6 + 1.6 * q, C.gold, .7); cam2("k4", [-2.8 + q, -5.0 + q, 1.6], [1.6, 0, 1.1], 50 - 6 * q, { lia: .7, sharpness: .35 }); },
            out_: t => {
              if (t < 2.8) { const g = t * 3.6 - PH, r = 2.6 - .5 * ease(t / 2), k = ease(span_(t, .6, 2.4)); rt(2.4, { st: t < 2.3 ? "dazed" : "still", puppet: 1 - k, lightLamps: .6 * (1 - k) }); snake2(2.4 + r * sin(g), -r * cos(g), g + PH, "walk", 9); if (random() < .7) particles(2.4 + 1.5 * sin(g - .5), -1.5 * cos(g - .5), 1.2 + rnd(.6), 0, 0, .5, C.gold, .2, .8, 0, 0); if (past(.8) || past(1.8)) { sound("appear", .7, 1.3); quad(3, 2.4, -.5, 1.6, .4, 3.4, .5, C.gold, .8); } orbitCam("k4b", [2.2, 0, 1.2], -.7 + .3 * t, 6.6 - .5 * t, 2.8, 52, { lia: .7, sharpness: .2 }); return; }
              if (t < 5.2) { rt(2.4, { st: "still", bowHead: -.1 + .12 * sin(t * 9), a: -PH - .2 }); snake2(-.8, -1.2, PH - .5, "walk"); if (random() < .1) paper(2.4, -.8, 3, 1, .4); if (past(3.0)) cry(.7); cam2("k4c", [-2.6 + .2 * (t - 2.8), -4.6, 1.3], [1.2, -.4, 1.4], 46, { lia: .8, sharpness: .45 }); return; }
              const v = t - 5.2, g = v * 2.2, k = ease(v / 1.0); rt(lerp(2.4, 2.2 * cos(g), k), { y: 2.2 * sin(g) * k, a: -PH + 1.1 * sin(v * 4) * k, st: "still", spd: 5 * k, walk: 2.5 }); snake2(lerp(-.8, -2.2 * cos(g), k), lerp(-1.2, -2.2 * sin(g), k), ang(sin(g), -cos(g)), "walk", 8 * k); if (random() < .5) paper(0, 0, 5, 1, 5); for (const x of [6.0, 6.5, 7.0, 7.8]) if (past(x)) sound("indoors", .7, x > 7.5 ? .9 : 1.25); if (past(7.8)) { rage(-6, 4); rage(6, 4); lotusBurst(0, 0, 1.4, .5); } orbitCam("k4d", [0, 0, 1.1], -.6 + .2 * v, 7.6 + .6 * v, 3.0 + .5 * v, 52, { lia: 1.1, sharpness: .12 }); },
            fail2: () => rt(2.4, { st: "dazed", puppet: 1 }) }),
        ],
      };
    },
  });

  /* ============================================================ Ogre Python
     identical snap → throw charms back → tail whip → temple tiles fall and try shedding → drag in and squeeze. Takedown: shed in time so it bites the shell, it copies the shedding and gets its head stuck, coil and squeeze, then it crawls out the temple door to sunbathe. */
  R.addFoe("ogreSnake", {
    timer: { R: 1.7, H: 2.3, Z: 0, X: 3.2, M: 3.3, far_: 7.0, aura: 3.2, nz: 2.2, cast: "talisman2" },
    hoi: [
      { id: "ogreSnake_intro2", phase: 1, color_: .17, beat2: [DODGE_("LỘT KỊP!", 1.6), J("TÁP SAU LƯNG!", .6, .9, 2.3, [...rain(.35, 5, .14), [1.2, 4, 2]], { contact: [[1.2, 1.35, .35]], missCost: .3 })] },
      { id: "ogreSnake_fan", phase: 1, color_: .17, beat2: [DODGE_("ÉP MÌNH!", 1.7), J("TÁP NGƯỢC!", .15, .85, 1.5, [[.25, 4, 2]], { contact: [[0, .2, .5]], missCost: .2 }), K("BÙA NỔ!", .5, .95, 2.3, [[.9, 4, 2]], { missCost: .2 })] },
      { id: "ogreSnake_talisman", phase: 2, color_: .17, beat2: [CATCH("ĐỚP BÙA!", 1.5), CATCH("ĐỚP TIẾP!", .1), CATCH("ĐỚP NỮA!", .1), K("TRẢ CHO NÓ!", .4, .95, 2.3, [[.55, 5, 2]], { missCost: .2 })] },
      { id: "ogreSnake_sit", phase: 2, color_: .17, beat2: [DODGE_("LUỒN NGÓI!", 1.8), DODGE_("LUỒN TIẾP!", .2, .85), J("TÁP NÓ ĐANG KẸT!", .9, 1.0, 2.0, [...rain(.3, 5, .12), [1.1, 4, 2]], { missCost: .2 })] },
      { id: "ogreSnake_squeeze", phase: 3, color_: .19, beat2: [HOLD(1.8), K("TUỘT KHỎI DA!", .4, .9, 2.0, [[.9, 3, 1]], { missCost: .2 }), J("TÁP HẾT SỨC!", .5, .95, 2.4, [[.45, 7, 2]], { contact: [[0, .32, .5]], missCost: .2 })] },
    ],
    finale: [CK("L", "LỘT KỊP!", 2.4, 1.0, 1.8, [], { contact: [[.1, .5, .5]] }), CK("J", "BỎ THÊM LỚP NỮA!", .7, 1.0, 2.2, [[.5, 1, 1]]), ATTACKS("J", "SIẾT CHẶT!", .8, 1.2, [[.15, 2, 2]]), CK("K", "TÁP DỨT ĐIỂM!", .9, 1.1, 9.6, [[.35, 3, 2], [2.0, 1, 1]], { contact: [[0, .3, .5]] })],
    en: { "LỘT KỊP!": "SHED IN TIME!", "TÁP SAU LƯNG!": "STRIKE FROM BEHIND!", "ÉP MÌNH!": "FLATTEN!", "TÁP NGƯỢC!": "STRIKE UPWARD!", "BÙA NỔ!": "BURSTING CHARMS!", "ĐỚP BÙA!": "SNAP THE CHARM!", "ĐỚP TIẾP!": "SNAP ANOTHER!", "ĐỚP NỮA!": "AND ANOTHER!", "TRẢ CHO NÓ!": "SEND THEM BACK!", "LUỒN NGÓI!": "WEAVE THE TILES!", "LUỒN TIẾP!": "KEEP WEAVING!", "TÁP NÓ ĐANG KẸT!": "STRIKE WHILE IT'S STUCK!", "TUỘT KHỎI DA!": "SLIP OUT OF YOUR SKIN!", "TÁP HẾT SỨC!": "STRIKE WITH EVERYTHING!", "BỎ THÊM LỚP NỮA!": "DROP ANOTHER SKIN!", "SIẾT CHẶT!": "SQUEEZE TIGHT!", "TÁP DỨT ĐIỂM!": "FINISHING STRIKE!" },

    scene: S => {
      const { slam, emitFx, cry, cast, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, hoop, past, windup, ghost, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const { snake2, tap, beat, mirage, skin, spit } = onSound(S);
      const ct = (x, o = {}) => { slam(x, { ...o, b: { slipThrough: o.slipThrough, lightLamps: o.lightLamps || 0 } }); mirage(); };
      const DRAGON = [.93, .9, .72], dustPuff = (x, y, z, n = 10) => { for (let i = 0; i < n; i++) particles(x + rnd(1), y + rnd(1), z + rnd(.4), rnd(3), rnd(3), 1 + 2 * random(), [.62, .54, .4], .5, .8, -5); };
      const sit = (x, y, w, i = 0) => S.A.h.push({ k: "mixHash", src: "sit", id: 80 + i, x, y, r: 1.6, t: w, T: 1, rage: false });
      const shatter = (x, y) => { burst(x, y, .4, 22, C.coral, { v: 7, s: .28, l: .7, g: -12 }); dustPuff(x, y, .4, 8); ORANGE.sh = max(ORANGE.sh, .45); sound("stomp", .9, .8 + rnd(.1)); };
      const talismanQ = (i, c) => beat({ x: -7,
        slot_: (u, q) => { ct(5.0, { st: "throwTalisman", kind_: "cast", k: max(u, q) }); if (past(.2)) { emitFx("announce", { kind_: "cast" }); if (!i) emitFx("chew"); } const w = q * q, y0 = [1.6, -1.8, 0][i]; cast(lerp(3.2, -2.8, w), y0 * sin(PI * w), lerp(3.2, .9, w), -PH, false, 1.2); beam(lerp(3.2, -2.8, w), y0 * sin(PI * w), lerp(3.2, .9, w), 3.4, 0, 3.2, .01, C.purple); snake2(-3.8, 0, PH, "dodge"); cam2("a" + i, c[0], c[1], 56, { lia: .25, sharpness: .08, tiltAngle: c[2] }); },
        out_: t => { ct(5.0, { st: "throwTalisman", kind_: "cast", k: 1, fired: true }); tap(-3.8 + .9 * sin(PI * clamp(t / .6)), 0, PH, t / .3, i % 2, .2); if (past(0)) emitFx("out_", { kind_: "cast" }); if (S.s.attack_ === 1) { prev2(-2.6, 0, 1.1, C.purple, 1.2); burst(-2.6, 0, 1.1, 24, C.gold, { v: 7, s: .2, l: .6 }); sound("blink_", .8, 1 + .2 * i); } cam2("b" + i, [-5.8, [-3.0, 3.0, -3.6][i], [.7, 1.8, .45][i]], [-1.8, 0, 1.2], 60, { lia: .1, sharpness: .12 }); },
        fail2: () => ct(5.0, { st: "throwTalisman", kind_: "cast", k: 1, fired: true }) });

      return {
        out_: w => { const u = ease(w / 1.8); ct(5.0, { st: w > 1.8 ? "gam" : "resting", lightLamps: 1 - ease((w - .6) / 1.0), y: 4 * (1 - u) }); if (w < 1.6 && random() < .5) dustPuff(5 + rnd(1), 4 * (1 - u), .2, 1); if (past(2.4)) sound("missed", 1, .45); if (past(3.6)) { cry(.6); sound("shockwave", .5, .6); ORANGE.sh = .7; } },

        hoi: {
          ogreSnake_intro2: [
            // it rears up in the exact same pose as the snake and snaps: shed just as the jaws close
            beat({ x: -8,
              slot_: (u, q) => { ct(lerp(5.6, -1.2, q ** 1.8), { st: "intro2", kind_: "charge", k: max(u, q), fired: q > .7 }); if (past(.3)) { emitFx("announce", { kind_: "charge" }); emitFx("chew"); } snake2(-3.8, 0, PH, q > 0 ? "dodge" : "walk"); if (S.s.cast && u < .7) cam2("a0", [-3.4, -3.6, .6], [-3.0, 0, .6], 48, { sharpness: .35 }); else cam2("a", [-7.2 + .8 * q, -1.2, .7], [3.0, 0, 2.2 - .8 * q], 56, { lia: .4, sharpness: .1, tiltAngle: -.05 * q }); },
              out_: t => { const v = out(t / .6); ct(-1.2 - 1.6 * out(t * 3), { st: "intro2", kind_: "charge", k: 1, fired: true }); skin(-3.8, 0, PH); snake2(-3.8 - 1.0 * v, -2.8 * v, PH + .3 * v, "walk", 12 * (1 - v)); if (past(0)) { emitFx("out_", { kind_: "charge" }); emitFx("bait", { x: -3.8, y: 0 }); sound("dodge", 1, .9); sound("heavyImpact", .6, .8); dustPuff(-3.8, 0, .6, 20); } orbitCam("b", [-3.2, -.6, 1.2], -.3 + .5 * ease(t / 1.2), 5.8, 1.6, 56, { lia: .12, sharpness: .1 }); },
              fail2: () => ct(-2.6, { st: "intro2", kind_: "charge", k: 1, fired: true }) }),
            // it's still chewing the shell: circle behind and snap along its spine
            beat({ x: -8,
              slot_: (u, q) => { ct(0, { st: "dazed", bowHead: .5 }); skin(-2.0, 0, PH); const g = -PH * .2 - (1 - ease(u)) * 2.4; snake2(4.4 * cos(g) * .9, 3.2 * sin(g), -PH, "walk", 12 * (1 - u)); aura(S.m.x, S.m.y, 0, 1.3, auraColor(), .4 + .4 * q); windup(); cam2("c", [7.6 - .6 * q, -3.2, 1.4], [0, 0, 1.8], 56 - 4 * q, { lia: .5, sharpness: .1, tiltAngle: .05 * q }); },
              out_: t => { if (t < 1.15) { const i = floor(t / .19); ct(rnd(.05), { st: "dazed", bowHead: .2 }); tap(3.0 - 1.1 * sin(PI * ((t % .19) / .19)), (i % 2 ? 1 : -1) * .7, -PH + (i % 2 ? -.4 : .4), (t % .19) / .19, i % 2, .2 + .3 * i); if (S.s.attack_ === 0) { prev2(1.2, -.5, 1.0 + .35 * i, C.cream, .75); slash(1.2, -.8, 1.0 + .35 * i, 1.3, i % 2 ? -.8 : .8, C.gem, i % 2 ? -1 : 1); } cam2("d", [6.4, -3.4 + 1.2 * t, .9 + t], [.6, 0, 1.8], 58, { lia: .15, sharpness: .12 }); return; }
                const v = out((t - 1.2) / .9); if (S.s.attack_ === 2) finisher(1.0, -.6, 2.6, 1.1); ct(-3.0 * v, { st: "stun", z: 1.0 * sin(PI * v), flipOver: -.5 * sin(PI * v) }); snake2(3.0 + 1.4 * v, -1.6 * v, -PH, "walk", 6 * (1 - v)); cam2("e", [2.4, -7.4, 1.6], [-.6 - v, 0, 1.8], 56, { lia: .25 }); },
              fail2: () => ct(0, { st: "gam", a: PH }) })],

          ogreSnake_fan: [
            // the python's tail sweeps half the yard at back height
            beat({ x: -8,
              slot_: (u, q) => { ct(3.0, { st: "pyTail", kind_: "fan", k: max(u, q), s: 1 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); const g = lerp(3.9, .35, q ** 1.3); for (let i = 1; i < 9; i++) { const r = i * .85; glow(-2.2 + r * sin(g), r * cos(g) - .2, .75, .9 - .05 * i, [.56, .52, .26], .9); } snake2(-2.6, 0, PH); cam2("a", [-7.0, -4.6 + q, 1.9 - 1.2 * q], [-1.0, 0, 1.0], 60, { lia: .35, sharpness: .06, tiltAngle: .08 * q }); },
              out_: t => { ct(3.0, { st: "pyTail", kind_: "fan", k: 1, fired: true, s: 1 }); snake2(-2.6 + .6 * out(t), 0, PH, t < .9 ? "squash2" : "walk"); const g = .35 - t * 7; if (t < .5) for (let i = 1; i < 9; i++) { const r = i * .85; glow(-2.2 + r * sin(g), r * cos(g) - .2, .9, .9 - .05 * i, [.56, .52, .26], .9); } if (past(0)) { emitFx("out_", { kind_: "fan" }); emitFx("pinned", { x: -2.6, y: 0 }); sound("sweep", 1, .5); slash(-2.4, -.6, .9, 3.4, .06, C.cream); dustPuff(-2.4, 0, .3, 24); } cam2("b", [-4.6 - t, -2.8, .4], [-1.6, 0, .9], 66, { lia: .12, tiltAngle: -.08 * (1 - clamp(t)) }); },
              fail2: () => ct(3.0, { st: "pyTail", kind_: "fan", k: 1, fired: true }) }),
            beat({ x: -8,
              slot_: (u, q) => { ct(3.0, { st: "pyTail", kind_: "fan", k: 1, fired: true }); snake2(-2.0, 0, PH, "squash2"); aura(-2, 0, 0, 1.2, auraColor(), .4 + .5 * q); cam2("c", [-3.6, -2.4 + .4 * q, .4], [.8, 0, 1.8], 64 - 8 * q, { lia: .15, sharpness: .12 }); },
              out_: t => { const w = easeIn(t / .25), v = out((t - .25) / .8); ct(3.0 + 1.4 * v, { st: t < .25 ? "resting" : "dazed", bowHead: -.6 * sin(PI * clamp(v * 1.5)), flipOver: -.3 * sin(PI * v) }); tap(-2.0 + 3.4 * w - 1.6 * v, -.3, PH, .2 + .8 * w, 0, 2.6 * w * (1 - out((t - .5) / .7))); if (S.s.attack_ === 2) { heavyHit(1.9, -.7, 2.8, C.gold, 1.1); slash(1.9, -1.2, 2.8, 2.2, PH, C.cream); sound("stun", .9, 1.2); } streak2(0, S.m.x, S.m.y, S.m.z + .3, .8, auraColor()); cam2("d", [-3.6, -4.6, .9], [2.0, 0, 2.3], 58, { lia: .2, tiltAngle: .07 * (1 - v) }); },
              fail2: () => ct(3.0, { st: "gam" }) }),
            // scatter charms around the coil and set them all off at once
            beat({ x: -8,
              slot_: (u, q) => { ct(3.6, { st: "tired" }); const g = lerp(-PH, -PH + TAU * .8, u * .6 + .4 * q); snake2(3.6 + 3.4 * sin(g), -3.4 * cos(g), g + PH, q > .5 ? "fire" : "walk", 9 * (1 - q)); const n = floor(min(10, 11 * (u * .6 + .4 * q))); for (let i = 0; i < n; i++) { const a = -PH + i * TAU / 10; spit("talisman", 3.6 + 2.5 * sin(a), -2.5 * cos(a), .7 + .12 * sin(S.t * 6 + i), -sin(a), cos(a), i); } windup(); cam2("e", [-1.4 + q, -6.8 + q, 6.4 - 1.4 * q], [3.4, 0, 1.0], 56, { lia: .45, sharpness: .08 }); },
              out_: t => { const g = -PH + TAU * .8 + .5 * out(t * 2); snake2(3.6 + 3.4 * sin(g), -3.4 * cos(g), g + PH, t < .6 ? "fire" : "walk"); if (t < .9) { const r = 2.5 * (1 - .75 * ease(span_(t, .5, .9))); for (let i = 0; i < 10; i++) { const a = -PH + i * TAU / 10 + 2 * ease(span_(t, .3, .9)); spit("talisman", 3.6 + r * sin(a), -r * cos(a), .7 + 1.4 * span_(t, .3, .9), -sin(a), cos(a), i); } ct(3.6, { st: "tired" }); cam2("f", [-1.0, -5.6, 4.2], [3.6, 0, 1.4], 54, { lia: .2 }); return; }
                const v = out((t - .9) / .9); if (S.s.attack_ === 2) { heavyHit(3.6, -.6, 2.0, C.gold, 1.4); hoop(3.6, 0, 1, 9, 1.6, .7, C.gold); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; burst(3.6 + 2 * sin(a), -2 * cos(a), 1.4, 8, C.purple, { v: 8, s: .24, l: .7 }); } sound("lanternPop", 1, .9); blink_(.5); } ct(3.6 + 1.6 * v, { st: "stun", z: 1.4 * sin(PI * v), flipOver: -.6 * sin(PI * v), vat: .4 * sin(PI * v) }); cam2("g", [-4.6, -6.6, 1.2], [4.2 + v, 0, 2.0], 58, { lia: .2 }); },
              fail2: () => ct(3.6, { st: "gam" }) })],

          ogreSnake_talisman: [talismanQ(0, [[-7.0, -3.0, 1.0], [1.0, 0, 1.8], .05]), talismanQ(1, [[-6.4, 3.6, 2.6], [.6, 0, 1.6], -.06]), talismanQ(2, [[-8.2, -.8, .5], [2.0, 0, 2.2], .03]),
            // gather the fallen charms off the ground and throw back a volley
            beat({ x: -7,
              slot_: (u, q) => { ct(4.6, { st: "tired", bowHead: .2 }); snake2(-3.8, 0, PH, "fire"); for (let i = 0; i < 12; i++) { const a = i * 2.4 + S.t * (1 + 3 * q), r = lerp(4.0, .9, q), z = lerp(.1, 1.6 + sin(i) * .8, ease(u * .5 + q * .5)); spit("talisman", -3.2 + cos(a) * r, sin(a) * r, z, cos(a), sin(a), i); } glow(-3.2, 0, 1.6, .6 + 2.4 * q, C.purple, .8); windup(); orbitCam("c", [-3.2, 0, 1.4], -.3 - .9 * q, 5.6, 2.2 - .8 * q, 54, { lia: .4, sharpness: .12 }); },
              out_: t => { snake2(-3.8 - .6 * sin(PI * clamp(t / .4)), 0, PH, t < .8 ? "fire" : "walk"); for (let i = 0; i < 12; i++) { const w = t * 2.4 - i * .045; if (w > 0 && w < 1) spit("talisman", lerp(-3.2, 3.2, w), sin(i * 2.4) * (1 - w) * 2.4, 1.4 + cos(i * 2.4) * (1 - w) + 1.2 * w, 1, 0, i); } if (past(.08)) sound("fire", 1, .8); const v = out((t - .55) / 1.1); if (S.s.attack_ === 2) { heavyHit(3.0, -.6, 2.7, C.purple, 1.3); burst(3.2, 0, 2.8, 50, C.gold, { v: 11, s: .26, l: .9 }); } ct(4.6 + 1.8 * v, { st: t < .55 ? "tired" : "stun", z: 1.0 * sin(PI * v), flipOver: -.6 * sin(PI * v) }); cam2("d", [-5.4, -5.2, 1.4], [3.0 + v, 0, 2.4], 58, { lia: .3 }); },
              fail2: () => ct(4.6, { st: "throwTalisman", kind_: "cast", k: 1, fired: true }) })],

          ogreSnake_sit: [
            // it slams its head into the temple roof, tiles come down
            beat({ x: -9,
              slot_: (u, q) => { ct(5.4, { st: "sit", kind_: "rain", k: u }); if (past(.2)) { emitFx("announce", { kind_: "rain" }); ORANGE.sh = .8; dustPuff(5.4, 0, 4, 30); sound("shockwave", .7, .6); } for (let i = 0; i < 3; i++) sit(-5 + 2.4 * i, i % 2 ? -1.1 : 1.1, .1 + (.86 - .1 * i) * q, i); snake2(-5.6, 0, PH); cam2("a", [-8.0, -5.8 + q, .5], [-1.6, 0, 3.2 - 2 * q], 66, { lia: .35, sharpness: .04, tiltAngle: -.07 }); },
              out_: t => { ct(5.4, { st: "sit", kind_: "rain", k: 1, fired: true }); const w = clamp(t / 1.0); snake2(-5.6 + 5.8 * w, 1.4 * sin(w * PI * 2.5), PH + .7 * cos(w * PI * 2.5), "walk", 13); for (let i = 0; i < 3; i++) if (past(.04 + .26 * i)) shatter(-5 + 2.4 * i, i % 2 ? -1.1 : 1.1); streak2(0, S.m.x, S.m.y, .5, .4, auraColor()); cam2("b", [S.m.x - 3.4, -3.6, .8], [S.m.x + 2.0, 0, 1.0], 68, { lia: .12, tiltAngle: .07 * sin(t * 7) }); },
              fail2: () => ct(5.4, { st: "sit", kind_: "rain", k: 1, fired: true }) }),
            beat({ x: -9,
              slot_: (u, q) => { ct(5.4, { st: "sit", kind_: "rain", k: 1 }); for (let i = 0; i < 4; i++) sit(.2 + 1.9 * i * (i % 2 ? .4 : 1) - 1.4, -2.4 + 1.5 * i, .1 + .85 * q, i + 3); snake2(-.2, -.4, PH); cam2("c", [-1.0, -2.0 - q, 7.6], [.8, .2, .2], 60, { lia: .25, sharpness: .05, tiltAngle: .09 }); },
              out_: t => { ct(5.4, { st: "resting" }); const w = out(t / .7); snake2(-.2 + 2.6 * w, -.4 - 2.6 * sin(PI * w) + .4 * w, PH + .8 * sin(PI * w), "walk", 12); for (let i = 0; i < 4; i++) if (past(.03 + .09 * i)) shatter(.2 + 1.9 * i * (i % 2 ? .4 : 1) - 1.4, -2.4 + 1.5 * i); streak2(0, S.m.x, S.m.y, .5, .4, auraColor()); cam2("d", [-3.6, -5.0, 2.4], [1.4, -.6, .7], 58, { lia: .15 }); },
              fail2: () => ct(5.4, { st: "sit", kind_: "rain", k: 1, fired: true }) }),
            // it copies the shedding without ever learning how: head stuck, shaking wildly
            beat({ x: -9,
              slot_: (u, q) => { ct(4.0, { st: "tryShed", k: ease(u), slipThrough: ease(u * 1.3) }); if (past(.2)) emitFx("announce", { kind_: "slipThrough" }); if (past(.75)) { emitFx("headStuck"); cry(); } snake2(lerp(-.5, -1.2, u), -2.2 + .8 * q, PH + .4, "walk"); if (random() < .3) particles(3 + rnd(1.2), rnd(1.2), 3.4 + rnd(.6), rnd(2), rnd(2), -1, DRAGON, .22, .7, -4); windup(); cam2("e", [-2.0 + q, -5.4 + q, 1.4], [3.4, 0, 2.8], 52 - 4 * q, { lia: .4, sharpness: .2 }); },
              out_: t => { if (t < 1.05) { const w = t / 1.05, g = -PH - .6 + 2.2 * w; ct(4.0 + rnd(.05), { st: "dazed", slipThrough: 1 }); tap(4.0 + 3.0 * sin(g), -3.0 * cos(g), g + PH, (t % .21) / .21, floor(t / .21) % 2, .3 + 1.6 * w); if (S.s.attack_ === 0) { prev2(4.0 + 1.3 * sin(g), -1.3 * cos(g), 1.2 + 1.6 * w, C.cream, .75); burst(4, -.6, 3.2, 8, DRAGON, { v: 5, s: .22, l: .5 }); } cam2("f", [-.6, -6.4, 2.6], [4.0, 0, 2.2], 56, { lia: .15, sharpness: .1 }); return; }
                const v = out((t - 1.1) / .8); if (S.s.attack_ === 2) { finisher(3.0, -.8, 3.0, 1.2); burst(3.4, 0, 3.4, 30, DRAGON, { v: 9, s: .3, l: .8, g: -6 }); } ct(4.0 + 1.6 * v, { st: "stun", slipThrough: 1 - .7 * v, z: 1.0 * sin(PI * v), flipOver: -.6 * sin(PI * v) }); snake2(5.2 - 5 * v, -2.0, PH, "walk", 7 * (1 - v)); cam2("g", [-2.6, -7.0, 1.2], [4.4 + v, 0, 2.2], 54, { lia: .25 }); },
              fail2: () => ct(4.0, { st: "gam" }) })],

          ogreSnake_squeeze: [
            // it sucks the whole yard toward itself to squeeze: press your belly to the stone
            beat({ x: -8,
              slot_: (u, q) => { ct(4.4, { st: "squeeze", kind_: "wind", k: u, fired: u > .5 }); if (past(.2)) { emitFx("announce", { kind_: "wind" }); sound("dodge", 1, .4); } for (let i = 0; i < 4; i++) if (u > .3) particles(-6 - rnd(3), rnd(3), .2 + rnd(.2), 16 * (.6 + .4 * q), 0, .3, i % 2 ? C.cream : [.62, .54, .4], .2, .5, 0, .1); const x = lerp(-4.2, -1.0, ease(span_(u, .4, 1))) - .9 * q; snake2(x + (S.s.k && S.s.k.held ? rnd(.05) : 0), 0, PH, q > 0 ? "squash2" : "walk"); if (!S.s.cast) aura(x, 0, 0, 1.2 + q, auraColor(), .4 + .6 * q); if (S.s.cast && u < .5) needEye(u * 2); else orbitCam("a", [.8, 0, 1.6], -1.3 + .4 * q, 8.6 - 2.0 * q, 2.2 - 1.5 * q, 58 + 4 * q, { lia: .5, sharpness: .05, tiltAngle: .08 * q }); },
              out_: t => { const v = out(t / .5); ct(4.4, { st: "squeeze", kind_: "wind", k: 1, fired: true }); snake2(-1.9 - 2.4 * v, -1.2 * v, PH, "walk", 12 * (1 - v)); if (past(0)) { emitFx("out_", { kind_: "wind" }); sound("missed", 1, .8); } streak2(0, S.m.x, S.m.y, .5, .5, auraColor()); cam2("b", [-7.4, -4.2, .9], [.4, 0, 1.6], 60, { lia: .2 }); },
              fail2: () => ct(1.0, { st: "squeeze", kind_: "wind", k: 1, fired: true }) }),
            // leave the skin inside the coil: it squeezes an empty shell
            beat({ x: -9,
              slot_: (u, q) => { ct(1.6, { st: "squeeze", kind_: "wind", k: 1, fired: true }); snake2(-1.6, 0, PH, q > 0 ? "slipBait" : "squash2"); windup(); cam2("c", [-4.4 + .4 * q, -3.6, 1.6], [.2, 0, 1.2], 50 - 4 * q, { lia: .35, sharpness: .2 }); },
              out_: t => { const v = out(t / .6), w = ease(span_(t, .4, 1.0)); ct(1.6 - 2.2 * w, { st: "dazed", bowHead: .5 * w + .1 * sin(t * 20) * w }); skin(-1.6, 0, PH); snake2(-1.6 - 2.6 * v, -3.0 * v, PH + .5, "walk", 10 * (1 - v)); if (past(.02)) { sound("high_2", .8, .6); burst(-1.6, 0, .8, 20, DRAGON, { v: 5, s: .2, l: .6 }); } if (S.s.attack_ === 1) { emitFx("bait", { x: -1.6, y: 0 }); sound("stomp", 1, .6); ORANGE.sh = .8; } cam2("d", [-6.0, -5.6, 3.4], [-.8, -.6, .9], 56, { lia: .25 }); },
              fail2: () => ct(-.4, { st: "squeeze", kind_: "wind", k: 1, fired: true }) }),
            beat({ x: -9,
              slot_: (u, q) => { ct(-.6, { st: "dazed", bowHead: .6 }); skin(-1.6, 0, PH); snake2(lerp(-5.6, -6.4, u), -2.0 + 1.4 * ease(u), PH, "dodge"); aura(S.m.x, S.m.y, 0, 1.6 + q, auraColor(), .5 + .5 * q); windup(); cam2("e", [-10.0 + 1.2 * q, -2.2, .5], [0, 0, 1.8], 56 - 6 * q, { lia: .4, sharpness: .12, tiltAngle: -.07 * q }); },
              out_: t => { if (t < .45) { const w = easeIn(t / .45); ct(-.6, { st: "dazed" }); tap(lerp(-6.4, -1.9, w), lerp(-.6, -.3, w), PH, .2 + .8 * w, 0, 2.4 * w); streak2(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.1, auraColor()); slashLine(1, 1); cam2("f", [-7.0, -3.4, 1.2], [0, 0, 2.2], 72, { sharpness: 0, tiltAngle: .09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.attack_ === 2) { finisher(-1.2, -.7, 2.6, 1.6, C.gold); slash(-1.2, -1.2, 2.6, 3.2, -.5, C.cream); } ct(-.6 + 5.0 * v, { st: "stun", z: 1.8 * sin(PI * v), flipOver: -1.0 * sin(PI * v), vat: .6 * sin(PI * v) }); tap(-1.9 - 2.6 * v, -.3, PH, (1 - v), 0, 2.4 * (1 - out((t - .45) / .6))); if (past(1.6)) { dustPuff(4.4, 0, .4, 30); ORANGE.sh = .9; sound("shockwave", .9, .8); } cam2("g", [-5.2, -7.0, 1.2], [1.8 + 1.6 * v, 0, 1.8], 58, { lia: .25 }); },
              fail2: () => ct(-.6, { st: "gam" }) })],
        },

        finale: [
          // 1. "It's just us two sisters" — then it opens its mouth to snap. Shed, let it hold the shell
          beat({ x: -8,
            slot_: (u, q) => { ct(lerp(4.6, -.4, q ** 1.6), { st: q > .05 ? "intro2" : "still", kind_: "charge", k: q, fired: q > .7, bowHead: q > .05 ? 0 : .2 }); if (S.s.cast && past(1.5)) { cry(.6); sound("missed", .8, .5); } snake2(-3.0, 0, PH, q > 0 ? "dodge" : "walk"); if (S.s.cast && u < .65) cam2("k0", [-.4 - 1.2 * u, -4.4, 2.2], [3.6, 0, 3.0], 46, { sharpness: .3 }); else cam2("k1", [-5.8 + .6 * q, -2.6 + .8 * q, .6], [1.2, 0, 2.0 - .6 * q], 54 - 4 * q, { lia: .7, sharpness: .12, tiltAngle: -.06 * q }); },
            out_: t => { const v = out(t / .7); ct(-.4 - 1.8 * out(t * 3), { st: t < 1 ? "intro2" : "dazed", kind_: "charge", k: 1, fired: true, bowHead: .4 * span_(t, .4, .8) }); skin(-3.0, 0, PH); snake2(-3.0 - .6 * v, -3.2 * v, PH + .4 * v, "walk", 12 * (1 - v)); if (past(0)) { emitFx("out_", { kind_: "charge" }); emitFx("bait", { x: -3, y: 0 }); sound("dodge", 1, .8); dustPuff(-3, 0, .6, 24); } orbitCam("k1b", [-2.2, -1.0, 1.0], .1 + .5 * ease(t / 1.6), 6.6, 2.0, 54, { lia: .12, sharpness: .1 }); },
            fail2: () => ct(-1.6, { st: "intro2", kind_: "charge", k: 1, fired: true }) }),
          // 2. shed another layer right before its eyes; in a huff it copies, and jams its head
          beat({ x: -8,
            slot_: (u, q) => { ct(1.4, { st: "gam" }); snake2(-3.0, -.4 * u, PH, q > 0 ? "slipBait" : "walk"); aura(S.m.x, S.m.y, 0, 1 + q, auraColor(), .3 + .6 * q); windup(); cam2("k2", [-6.2 + q, -3.0 + .4 * q, 1.2], [.6, 0, 1.9], 52 - 4 * q, { lia: .5, sharpness: .2 }); },
            out_: t => { const v = out(t / .5); snake2(-3.0 - 1.4 * v, -1.6 * v, PH + .2, "walk", 8 * (1 - v)); if (t < .9) { ct(1.4, { st: "gam" }); skin(-3.0, -.4, PH); cam2("k2b", [-6.6, -4.4, 1.6], [-.8, -.4, 1.4], 56, { lia: .2 }); if (past(.05)) burst(-3, 0, .8, 20, DRAGON, { v: 5, s: .2, l: .6 }); return; }
              const k = ease(span_(t, .9, 1.5)); ct(1.4 + rnd(.06) * k, { st: "dazed", slipThrough: k, bowHead: .2 * sin(t * 13) }); if (past(.92)) emitFx("tryShed"); if (past(1.45)) { emitFx("headStuck"); cry(); sound("stomp", 1, .6); } if (random() < .5) particles(.6 + rnd(1), rnd(1), 3.2 + rnd(.6), rnd(2), rnd(2), -1, DRAGON, .24, .7, -4); cam2("k2c", [-3.0 + .4 * (t - .9), -4.6, 2.0], [1.2, 0, 2.7], 50, { lia: .2, sharpness: .2 }); },
            fail2: () => ct(1.4, { st: "gam" }) }),
          // 3. mash the button: slither around it, each lap tightening one more notch
          () => { const s = S.s, p = s.cast ? .15 : s.slot_ ? s.k.pos : s.fail2 ? 0 : 1; if (s.fail2) { missed(() => ct(1.4, { st: "gam" }), -8); return; }
            const n = s.slot_ ? (s.k.taps0 || 0) : 12, g = s.cast ? -PH * (2 - ease(s.t / .8)) : -PH + S.t * (6 + 7 * p), r = s.cast ? 3.4 : 3.1 - 1.3 * p, z = s.cast ? 0 : 1.4 * p + .3 * sin(g * .5) * p;
            ct(1.4 + rnd(.02 + .07 * p), { st: "dazed", slipThrough: 1, lightLamps: .2 * p, bowHead: -.3 * p + .12 * sin(S.t * 16) * p }); snake2(1.4 + r * sin(g), -r * cos(g), g + PH, "walk", 16, z); for (let i = 1; i < 14; i++) { const h = g - i * .42; glow(1.4 + r * sin(h), -r * cos(h), max(.3, z - .05 * i + .5 * p * sin(i)), .55, C.gem, .25 + .5 * p); }
            if (s.slot_ && !s.cast) { streak2(0, S.m.x, S.m.y, S.m.z + .3, .7, auraColor()); if (random() < p) particles(1.4 + rnd(1), rnd(1), 1 + rnd(1.5), rnd(3), rnd(3), 1, DRAGON, .24, .5, -5); ORANGE.sh = max(ORANGE.sh, .2 * p); if (n % 2 && random() < .1) sound("missed", .4, .7 + p); }
            if (s.attack_ === 2) { heavyHit(1.4, -.8, 2.2, auraColor(), 1.2); hoop(1.4, 0, 1.4, 7, 1.5, .6, C.gem); sound("stun", 1, .6); cry(); }
            orbitCam("k3", [1.4, 0, 1.8], -.4 - .5 * p, 8.4 - 2.6 * p, 4.6 - 2.4 * p, 54, { lia: .5, sharpness: .1, tiltAngle: .06 * sin(S.t * 3) * p }); },
          // 4. one last snap; the Ogre Python lets go, crawls out the temple door to sunbathe and hits the sore spot
          beat({ x: -8,
            slot_: (u, q) => { ct(1.4, { st: "dazed", slipThrough: 1, bowHead: -.2 }); snake2(lerp(-2.0, -3.4, ease(u)), 0, PH, "dodge"); aura(S.m.x, 0, 0, 1.4 + q, auraColor(), .5 + .5 * q); windup(); cam2("k4", [-7.0 + 1.4 * q, -1.6, .5], [1.4, 0, 2.6], 54 - 8 * q, { lia: .6, sharpness: .2 }); },
            out_: t => {
              if (t < 1.8) { const w = easeIn(t / .35), v = out((t - .35) / 1.2); if (S.s.attack_ === 2) { finisher(.4, -.7, 3.0, 1.6, C.gold); slash(.4, -1.2, 3.0, 3.2, PH, C.cream); burst(1, 0, 3.2, 40, DRAGON, { v: 10, s: .3, l: 1, g: -5 }); } ct(1.4 + 2.2 * v, { st: "stun", slipThrough: 1 - v, lightLamps: .8 * ease(span_(t, .8, 1.8)), flipOver: -.7 * sin(PI * v), z: .8 * sin(PI * v) }); tap(lerp(-3.4, -.2, w) - 1.8 * v, -.2, PH, .2 + .8 * w, 0, 2.8 * w * (1 - out((t - .5) / .7))); if (past(1.4)) { dustPuff(3.6, 0, .4, 30); ORANGE.sh = .8; sound("shockwave", .8, .7); } cam2("k4b", [-3.6, -5.4, 1.0], [2.0 + v, 0, 2.2 - v], 60, { lia: .12, tiltAngle: .06 }); return; }
              if (t < 4.6) { const v = ease((t - 1.8) / 2.6); ct(lerp(3.6, 2.0, v), { y: 6.0 * v, st: "still", lightLamps: .8, a: -PH + .5 * v, spd: 2, walk: .6 }); snake2(-2.6, -.2, PH + .2 * v); if (past(2.2) || past(3.2)) sound("missed", .7, .45); cam2("k4c", [-5.6, -3.4 + v, 2.6], [2.4, 4.0 * v, 1.2], 56, { lia: .9, sharpness: .1 }); return; }
              if (t < 7.2) { ct(2.0, { y: 6.0, st: "still", lightLamps: 1, a: -PH + .5, bowHead: -.15 + .06 * sin(t * 8) }); snake2(-.6, 2.6, ang(2.6, 3.4)); if (random() < .2) particles(2 + rnd(2), 6 + rnd(1), 2.5 + rnd(1), 0, 0, -.3, [1, .9, .6], .12, 2, 0, 0); if (past(4.8)) cry(.5); cam2("k4d", [-1.8 + .2 * (t - 4.6), 1.0, 1.8], [2.0, 5.8, 1.3], 46, { lia: .9, sharpness: .45 }); return; }
              const v = t - 7.2; ct(2.0, { y: 6.0, st: "still", lightLamps: 1, a: -PH + .5 }); snake2(-.6, 2.6, ang(2.6, 3.4)); if (past(8.4)) sound("appear", .4, .5); cam2("k4e", [1.5 - .15 * v, 4.9 + .1 * v, .8], [-.6, 2.6, .6], 34 - 2 * v, { lia: .8, sharpness: .7 }); },
            fail2: () => ct(1.4, { st: "gam" }) }),
        ],
      };
    },
  });

  /* ============================================================ The Old Skins
     sleeve sweep → chasing masks → standing behind you → taut cloth band → layers closing. Takedown: drop Aunt Sáu, drop the lamp seller, drop the mask, then go stand mid-market with your real face. */
  R.addFoe("skinLayer", {
    timer: { R: 1.2, H: 1.9, Z: 0, X: 2.4, M: 2.7, far_: 6.0, aura: 2.6, nz: 1.9, cast: "mask_2" },
    hoi: [
      { id: "skinLayer_sleeveSweep", phase: 1, color_: .17, beat2: [DODGE_("ÉP DƯỚI TAY ÁO!", 1.7), K("BỎ LỚP ÁO!", .4, .95, 2.2, [[.9, 3, 1]], { missCost: .2 }), J("TÁP VẠT ÁO!", .5, .9, 2.0, [...rain(.3, 4, .15), [1.1, 4, 2]], { missCost: .2 })] },
      { id: "skinLayer_mask_2", phase: 1, color_: .17, beat2: [DODGE_("TRƯỜN VÒNG!", 1.7), CATCH("TÁP MẶT NẠ!", .2), CATCH("CÁI NỮA!", .1), K("NÉM BÙA TRẤN!", .5, .95, 2.3, [[.55, 5, 2]], { missCost: .2 })] },
      { id: "skinLayer_depth_", phase: 2, color_: .17, beat2: [DODGE_("QUAY PHẮT LẠI!", 2.0), J("TÁP KẺ SAU LƯNG!", .5, .9, 2.2, [...rain(.3, 5, .13), [1.15, 4, 2]], { contact: [[1.15, 1.3, .35]], missCost: .25 })] },
      { id: "skinLayer_role_", phase: 2, color_: .17, beat2: [DODGE_("ÉP XUỐNG!", 1.8), DODGE_("TRƯỜN TIẾP!", .2, .85), K("BẬT THẲNG!", .5, .95, 2.4, [[.45, 6, 2]], { contact: [[0, .3, .5]], missCost: .2 })] },
      { id: "skinLayer_closing", phase: 3, color_: .19, beat2: [DODGE_("LÁCH KHE!", 2.4), HOLD(1.4), J("TÁP VÀO LÕI!", .5, .95, 2.4, [[.45, 7, 2]], { contact: [[0, .3, .5]], missCost: .2 })] },
    ],
    finale: [CHARGE2(2.6, 1.3, [[.3, 2, 2]]), CK("J", "BỎ BÀ BÁN ĐÈN!", .8, 1.0, 1.6, [[.25, 2, 2]]), CK("K", "BỎ CẢ MẶT NẠ!", .7, 1.0, 1.7, [[.25, 2, 2]]), CK("K", "RA GIỮA CHỢ!", 1.0, 1.3, 9.8, [[3.2, 3, 2]])],
    en: { "ÉP DƯỚI TAY ÁO!": "DUCK UNDER THE SLEEVE!", "BỎ LỚP ÁO!": "DROP A DISGUISE!", "TÁP VẠT ÁO!": "STRIKE THE HEM!", "TRƯỜN VÒNG!": "CIRCLE AWAY!", "TÁP MẶT NẠ!": "SNAP THE MASK!", "CÁI NỮA!": "ONE MORE!", "NÉM BÙA TRẤN!": "SEALING CHARMS!", "QUAY PHẮT LẠI!": "WHIP AROUND!", "TÁP KẺ SAU LƯNG!": "STRIKE THE ONE BEHIND!", "ÉP XUỐNG!": "GET LOW!", "TRƯỜN TIẾP!": "KEEP SLIDING!", "BẬT THẲNG!": "SPRING UP!", "LÁCH KHE!": "SLIP THROUGH THE GAP!", "TÁP VÀO LÕI!": "STRIKE THE HOLLOW CORE!", "BỎ BÀ BÁN ĐÈN!": "SHED THE LANTERN SELLER!", "BỎ CẢ MẶT NẠ!": "SHED THE MASK TOO!", "RA GIỮA CHỢ!": "STAND IN THE MARKET!" },

    scene: S => {
      const { slam, emitFx, cry, cast, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, hoop, past, windup, ghost, finisher, lotusBurst,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const { snake2, tap, beat, mirage, skin, spit } = onSound(S);
      /** place the pile of old skins; layer: the coat the snake wears; mat: the face turned forward; dropped_: the robes trailing along */
      const ld = (x, o = {}, layer) => { slam(x, { ...o, b: { mat: o.mat, dropped_: o.dropped_ || 0, one: !!o.one, hide: o.hide || 0 } }); mirage(); if (layer !== undefined) S.A.layer = layer; };
      const ROLES_ = [[.56, .26, .66], [.64, .44, .26], [.86, .18, .14], [1, .64, .34], [.93, .9, .72]], shards2 = (x, y, z, n = 16, c = -1) => { for (let i = 0; i < n; i++) particles(x + rnd(.6), y + rnd(.6), z + rnd(.6), rnd(5), rnd(5), 1 + 3 * random(), ROLES_[c < 0 ? floor(random() * 5) : c], .28, .9, -5, .3); };
      /** the cloth band stretched across the yard */
      const role_ = (x, w, on, i = 0, a = 0) => S.A.h.push({ k: "routeOf", src: "role_", id: 60 + i, x, y: -9, a, r: 18, w: .9, t: w, T: 1, on });
      const closing = (x, y, r, w) => S.A.h.push({ k: "sealed", x, y, r, t: w, T: 1, tangled: true });
      const molt = (x, y, layer) => { emitFx(layer === 3 ? "shed3" : "shed2", { x, y }); shards2(x, y, 1, 20, layer - 1); sound("high_2", .8, .7); };
      const sideBeam = (i, sg) => beat({ x: -7,
        slot_: (u, q) => { ld(5.0, { st: "mask_2", kind_: "cast", k: 1, fired: true, mat: i + 1 }); const w = q * q; cast(lerp(2.6, -2.6, w), sg * 3.2 * sin(PI * w), 1.6 - .5 * w, -PH, false, 1.25); cast(3.0 + rnd(.05), -sg * 2.6, 2.4, -PH, false, 1); snake2(-3.6, 0, PH - .2 * sg * (1 - q), "dodge"); cam2("m" + i, [-6.6, sg * 2.8, 1.6], [-.4, 0, 1.3], 56, { lia: .3, sharpness: .1, tiltAngle: -.06 * sg }); },
        out_: t => { ld(5.0, { st: "resting", mat: i + 1 }); tap(-3.6 + .8 * sin(PI * clamp(t / .5)), sg * .3, PH + .25 * sg, t / .3, i, .3); if (S.s.attack_ === 1) { prev2(-2.4, 0, 1.2, C.coral, 1.2); burst(-2.4, 0, 1.2, 26, [.99, .66, .46], { v: 8, s: .24, l: .6 }); slash(-2.4, -.5, 1.2, 1.7, i ? -.9 : .9, C.cream); sound("blink_", .9, .9 + .3 * i); } cam2("n" + i, [-4.8, -sg * 3.6, .7], [-2.6, 0, 1.0], 54, { lia: .12, sharpness: .2 }); },
        fail2: () => ld(5.0, { st: "mask_2", kind_: "cast", k: 1, fired: true }) });

      return {
        out_: w => { const u = ease(w / 1.7); ld(4.6, { st: w > 1.8 ? "gam" : "resting", z: -2.6 * (1 - u), mat: w < 1.8 ? floor(w * 3) % 3 : 0, a: -PH + 7 * (1 - u) }); if (w < 1.7) { shards2(4.6 + rnd(2 * (1 - u)), rnd(2 * (1 - u)), rnd(1) + 1.5 * u, 2); } if (past(2.3)) sound("missed", .9, .5); if (past(3.6)) { cry(.7); shards2(4.6, 0, 2.4, 40); sound("appear", .8, .5); } },

        hoi: {
          skinLayer_sleeveSweep: [
            // long sleeve sweeps across: lie flat under the cloth edge
            beat({ x: -7,
              slot_: (u, q) => { ld(lerp(4.6, -.4, q ** 1.6), { st: "sleeveSweep", kind_: "fan", k: max(u, q), s: 1 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); beam(lerp(4, .2, q), 4 - 3.4 * q, 1.6, lerp(3, -2.8, q), 3 - 4 * q, 1.0, .05 + .12 * q, C.purple); snake2(-3.0, 0, PH); cam2("a", [-6.4, -3.8 + q, 1.6 - 1.0 * q], [.2, 0, 1.4], 60, { lia: .3, sharpness: .08, tiltAngle: .07 * q }); },
              out_: t => { ld(-.4 - .8 * out(t * 2), { st: "sleeveSweep", kind_: "fan", k: 1, fired: true, s: 1 }); snake2(-3.0 + .9 * out(t), 0, PH, t < .8 ? "squash2" : "walk", 6); if (past(0)) { emitFx("out_", { kind_: "fan" }); emitFx("pinned", { x: -3, y: 0 }); sound("sweep", 1, .9); slash(-2.6, -.6, 1.1, 3.0, -.08, C.purple); shards2(-2.6, 0, 1.2, 20); } cam2("b", [-4.8 - .6 * t, -1.8, .35], [-.8, 0, 1.3], 68, { lia: .12, tiltAngle: -.08 * (1 - clamp(t)) }); },
              fail2: () => ld(-1.4, { st: "sleeveSweep", kind_: "fan", k: 1, fired: true }) }),
            // leave Aunt Sáu's coat for it to hug; back away bare
            beat({ x: -8,
              slot_: (u, q) => { ld(1.0, { st: "sleeveSweep", kind_: "fan", k: q * .5, mat: 0 }, 0); snake2(-2.4, 0, PH, q > 0 ? "slipBait" : "walk"); aura(-2.4, 0, 0, 1 + q, auraColor(), .3 + .5 * q); windup(); cam2("c", [-5.4 + .6 * q, -3.4, 1.0], [.0, 0, 1.2], 52 - 4 * q, { lia: .4, sharpness: .18 }); },
              out_: t => { const v = out(t / .6), w = ease(span_(t, .4, .9)); ld(1.0 - 2.0 * w, { st: "sleeveSweep", kind_: "fan", k: 1, fired: t > .8, mat: 0 }, 1); skin(-2.4, 0, PH, 0); snake2(-2.4 - 1.8 * v, -2.6 * v, PH + .5 * v, "walk", 9 * (1 - v)); if (past(.02)) molt(-2.4, 0, 1); if (S.s.attack_ === 1) { prev2(-2.0, -.4, 1.2, C.purple, 1.3); shards2(-2.4, 0, 1.2, 30, 0); } cam2("d", [-5.8, -5.6, 2.2], [-1.4, -.8, .9], 56, { lia: .25 }); },
              fail2: () => ld(-1, { st: "sleeveSweep", kind_: "fan", k: 1, fired: true }, 0) }),
            // slip under the hem, yanking off patches one by one
            beat({ x: -8,
              slot_: (u, q) => { ld(-1.0, { st: "tired" }, 1); snake2(lerp(-4.2, -3.2, u), -2.6 + 1.4 * ease(u), PH + .5, "dodge"); aura(S.m.x, S.m.y, 0, 1.3, auraColor(), .4 + .4 * q); windup(); cam2("e", [-4.6, -3.4 + .4 * q, .4], [-.4, 0, 1.0], 56 - 4 * q, { lia: .35, sharpness: .2 }); },
              out_: t => { if (t < 1.05) { const g = -PH + t * 7, i = floor(t / .2); ld(-1.0 + rnd(.05), { st: "dazed" }, 1); tap(-1.0 + 2.2 * sin(g), -2.2 * cos(g), g + PH, (t % .2) / .2, i % 2); if (S.s.attack_ === 0) { prev2(-1.0 + 1.0 * sin(g), -1.0 * cos(g), .5 + .25 * i, C.cream, .75); shards2(-1.0 + sin(g), -cos(g), .7, 8); } cam2("f", [-3.0, -5.0, 1.0 + t], [-.8, 0, .9], 58, { lia: .12, sharpness: .1, tiltAngle: .06 * sin(t * 7) }); return; }
                const v = out((t - 1.1) / .8); if (S.s.attack_ === 2) { finisher(-1.2, -.7, 1.8, 1.1); shards2(-1, 0, 2, 50); } ld(-1.0 + 4.0 * v, { st: "stun", z: 1.4 * sin(PI * v), flipOver: -.7 * sin(PI * v), a: -PH + 5 * v }, 1); snake2(-3.2 - .8 * v, -.6, PH, "walk", 6 * (1 - v)); cam2("g", [-6.0, -5.4, 1.2], [1.0 + v, 0, 1.8], 56, { lia: .25 }); },
              fail2: () => ld(-1, { st: "gam" }, 0) })],

          skinLayer_mask_2: [
            // a ring of flying masks chases from behind
            beat({ x: -9,
              slot_: (u, q) => { ld(4.6, { st: "mask_2", kind_: "cast", k: u, fired: u > .7, a: -PH + 3 * u }); if (past(.2)) emitFx("announce", { kind_: "cast" }); const r = lerp(6.0, 2.0, q), n = floor(min(6, 8 * u)); for (let i = 0; i < n; i++) { const a = i * TAU / 6 + S.t * 1.6; cast(-2 + cos(a) * r, sin(a) * r, 1.0 + .3 * sin(a * 2), a + PI, false, 1.1); } snake2(-2, 0, PH + S.t * 3 * (1 - q), "walk", 3); cam2("a", [-7.4 + q, -5.6 + q, 6.4 - 2.4 * q], [-1.6, 0, .6], 58, { lia: .4, sharpness: .06, tiltAngle: .08 * q }); },
              out_: t => { ld(4.6, { st: "resting" }); const w = out(t / .9), g = -PH + w * 4.4; snake2(-2 + 3.4 * sin(g) * w + -.0 * w, -3.4 * cos(g) * w, g + PH, "walk", 15); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 2 + t * 3, r = 2.0 * (1 - ease(span_(t, 0, .45))); if (t < .5) cast(-2 + cos(a) * r, sin(a) * r, 1.0, a + PI, false, 1.1); } if (past(0)) { emitFx("out_", { kind_: "cast" }); sound("dodge", 1, 1.1); } if (past(.46)) { burst(-2, 0, 1, 40, [.99, .66, .46], { v: 10, s: .24, l: .8 }); quad(3, -2, 0, 1, .5, 5, .4, C.coral, .9); sound("shockwave", .6, 1.5); ORANGE.sh = .7; } streak2(0, S.m.x, S.m.y, .5, .5, auraColor()); cam2("b", [-6.6, -5.4, 1.8], [-.6, -1.0, .8], 62, { lia: .15, tiltAngle: -.07 }); },
              fail2: () => ld(4.6, { st: "mask_2", kind_: "cast", k: 1, fired: true }) }),
            sideBeam(0, 1), sideBeam(1, -1),
            // throw a warding charm straight into the hollow neck between the three faces
            beat({ x: -8,
              slot_: (u, q) => { ld(4.2, { st: "tired", mat: floor(S.t * 4) % 3 }); snake2(-3.4, 0, PH, "fire"); for (let i = 0; i < 7; i++) if (i / 7 < .2 + q) spit("talisman", -2.8, (i - 3) * .42 * (1 - .5 * q), 1.3 + .5 * sin(i * .9 + S.t * 5), 1, 0, i); glow(-2.8, 0, 1.4, .6 + 2.2 * q, C.gold, .8); windup(); cam2("c", [-6.4 + q, -2.0, 1.4], [2.6, 0, 2.4], 54 - 6 * q, { lia: .35, sharpness: .1 }); },
              out_: t => { snake2(-3.4 - .6 * sin(PI * clamp(t / .4)), 0, PH, t < .7 ? "fire" : "walk"); for (let i = 0; i < 7; i++) { const w = t * 2.4 - i * .06; if (w > 0 && w < 1) spit("talisman", lerp(-2.8, 3.8, w), (i - 3) * .3 * (1 - w), lerp(1.3, 2.9, w), 1, 0, i); } if (past(.08)) sound("fire", 1, .9); const v = out((t - .55) / 1.1); if (S.s.attack_ === 2) { heavyHit(3.4, -.6, 2.6, C.gold, 1.3); hoop(4.2, 0, 2.4, 8, 1.5, .6, C.gold); shards2(4.2, 0, 2.6, 40); } ld(4.2 + 1.8 * v, { st: t < .55 ? "tired" : "stun", z: 1.0 * sin(PI * v), flipOver: -.6 * sin(PI * v), mat: floor(t * 9) % 3 }); cam2("d", [-4.6, -5.6, 1.0], [3.4 + v, 0, 2.2], 56, { lia: .3 }); },
              fail2: () => ld(4.2, { st: "mask_2", kind_: "cast", k: 1, fired: true }) })],

          skinLayer_depth_: [
            // the pile of skins vanishes, the wind stills, then a shadow rises right behind your neck
            beat({ x: -8,
              slot_: (u, q) => { const tan = ease(span_(u, .1, .5)), appear = ease(span_(u, .75, 1)); if (u < .6) { ld(3.0, { st: "behindBack", k: u, hide: tan }); if (past(.2)) { emitFx("announce", { kind_: "hide" }); sound("missed", 1, .4); shards2(3, 0, 1.6, 24); } } else ld(-3.8, { st: "behindBack", k: max(appear, q), hide: 1 - appear, a: PH, fired: q > .7 }); snake2(-.8, 0, PH); if (u < .6) cam2("a0", [-4.6, -3.4, 1.2], [1.6, 0, 1.6], 54, { sharpness: .2 }); else cam2("a", [3.0 - .8 * q, -2.0, .8], [-2.4, 0, 1.6], 52 - 6 * q, { lia: .25, sharpness: .3, tiltAngle: -.07 * q }); },
              out_: t => { ld(-3.8 + 1.0 * out(t * 4), { st: "behindBack", k: 1, fired: true, a: PH }); const v = out(t / .6); snake2(-.8 + 1.4 * v, -1.8 * sin(PI * .5 * v), PH - 3.6 * ease(span_(t, .1, .7)), "walk", 8 * (1 - v)); if (past(0)) { emitFx("out_", { kind_: "hide" }); sound("dodge", 1, .8); sound("high_2", .9, .6); slash(-1, -.4, 1.4, 2.8, .9, C.purple); shards2(-1, 0, 1.4, 20); } cam2("b", [2.0 + v, -5.6, 1.4], [-1.4, -.4, 1.3], 58, { lia: .12, tiltAngle: .08 * (1 - v) }); },
              fail2: () => ld(-2, { st: "behindBack", k: 1, fired: true, a: PH }) }),
            beat({ x: 4,
              slot_: (u, q) => { ld(-2.8, { st: "tired", a: PH }); snake2(lerp(.6, .2, u), -1.4, -PH, "dodge"); aura(S.m.x, -1.4, 0, 1.3, auraColor(), .4 + .5 * q); windup(); cam2("c", [2.8 - .4 * q, -3.4, .6], [-2.4, 0, 1.8], 56 - 4 * q, { lia: .4, sharpness: .12, tiltAngle: .06 * q }); },
              out_: t => { if (t < 1.1) { const i = floor(t / .2), y = i % 2 ? .8 : -.8; ld(-2.8 - .2 * t, { st: "dazed", a: PH }); tap(-1.1 - .2 * t + .3 * sin(t * 16), y, -PH + y * .5, (t % .2) / .2, i % 2, .1 + .28 * i); if (S.s.attack_ === 0) { prev2(-2.4, y * .3, .8 + .28 * i, C.cream, .75); shards2(-2.6, 0, 1 + .28 * i, 7); } cam2("d", [.8, -4.6 + t, 1.0 + 1.2 * t], [-2.4, 0, 1.4], 58, { lia: .15, sharpness: .15 }); return; }
                const v = out((t - 1.15) / .9); if (S.s.attack_ === 2) { finisher(-2.4, -.7, 2.2, 1.2); shards2(-2.8, 0, 2.2, 50); } ld(-3.0 - 2.4 * v, { st: "stun", a: PH, z: 1.2 * sin(PI * v), flipOver: -.7 * sin(PI * v) }); snake2(-1.3 + 1.6 * v, 0, -PH, "walk", 6 * (1 - v)); cam2("e", [2.2, -6.0, 1.6], [-3.4 - v, 0, 1.7], 56, { lia: .25 }); },
              fail2: () => ld(-2.8, { st: "gam", a: PH }) })],

          skinLayer_role_: [
            // the cloth band stretches from end to end of the market, lashing down row by row
            beat({ x: -8,
              slot_: (u, q) => { ld(5.2, { st: "role_", kind_: "sharpness", k: u }); if (past(.2)) emitFx("announce", { kind_: "sharpness" }); for (let i = 0; i < 3; i++) if (u > .25 * i) role_(2.0 - 2.6 * i, .1 + .9 * clamp(q * 1.2 - .1 * i), q > .85, i); snake2(-4.4, 0, PH); cam2("a", [-9.0, -4.4 + .8 * q, 3.6 - 2.4 * q], [-1.0, 0, 1.0], 60, { lia: .35, sharpness: .05, tiltAngle: .06 }); },
              out_: t => { ld(5.2, { st: "role_", kind_: "sharpness", k: 1, fired: true }); for (let i = 0; i < 3; i++) if (t < .9) role_(2.0 - 2.6 * i, 1, true, i); const w = clamp(t / 1.0); snake2(-4.4 + 4.0 * w, 0, PH, "squash2"); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); emitFx("pinned", { x: -4.4, y: 0 }); sound("sweep", 1, 1.2); ORANGE.sh = .8; } streak2(0, S.m.x, S.m.y, .3, .4, auraColor()); cam2("b", [S.m.x - 2.8, -2.6, .3], [S.m.x + 2.4, 0, .7], 70, { lia: .1, sharpness: .04 }); },
              fail2: () => ld(5.2, { st: "role_", kind_: "sharpness", k: 1, fired: true }) }),
            beat({ x: -8,
              slot_: (u, q) => { ld(5.2, { st: "role_", kind_: "sharpness", k: 1 }); for (let i = 0; i < 3; i++) role_(-2.4 + 2.4 * i, .1 + .9 * clamp(q * 1.2 - .1 * i), q > .85, i + 3, (i - 1) * .22); snake2(-.4, 0, PH); cam2("c", [-.4, -3.0 - q, 8.4], [.6, .4, 0], 58, { lia: .25, sharpness: .05, tiltAngle: .08 }); },
              out_: t => { ld(5.2, { st: "resting" }); const w = out(t / .8); snake2(-.4 + 2.6 * w, 1.3 * sin(w * TAU), PH + .8 * cos(w * TAU), "walk", 12); for (let i = 0; i < 3; i++) if (t < .5) role_(-2.4 + 2.4 * i, 1, true, i + 3, (i - 1) * .22); if (past(0)) { sound("sweep", 1, 1.4); ORANGE.sh = .8; shards2(.6, 0, .6, 20, 0); } streak2(0, S.m.x, S.m.y, .3, .4, auraColor()); cam2("d", [-4.6, -4.0, 2.6], [1.4, 0, .5], 58, { lia: .15 }); },
              fail2: () => ld(5.2, { st: "role_", kind_: "sharpness", k: 1, fired: true }) }),
            // coil like a spring then launch straight at the pile's face
            beat({ x: -9,
              slot_: (u, q) => { ld(3.6, { st: "tired" }); const g = S.t * (3 + 7 * q), r = .8 * (1 - .5 * q); snake2(-.6 + r * sin(g), -r * cos(g), q > .9 ? PH : g + PH, "walk", 6); aura(-.6, 0, 0, 1.4 + q, auraColor(), .5 + .5 * q); windup(); cam2("e", [-4.4 + q, -3.0, .4], [2.4, 0, 2.2], 60 - 6 * q, { lia: .35, sharpness: .12, tiltAngle: -.07 * q }); },
              out_: t => { if (t < .45) { const w = easeIn(t / .45); ld(3.6, { st: "tired" }); tap(lerp(-.6, 2.4, w), -.3, PH, .2 + .8 * w, 0, 2.7 * w); streak2(0, S.m.x - .2, S.m.y, S.m.z + .2, 1.1, auraColor()); slashLine(1, 1); cam2("f", [-2.6, -3.4, .5], [2.8, 0, 2.4], 74, { sharpness: 0, tiltAngle: .09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.attack_ === 2) { finisher(2.9, -.7, 2.8, 1.5, C.gold); slash(2.9, -1.2, 2.8, 2.8, PH, C.cream); shards2(3.6, 0, 2.6, 60); } ld(3.6 + 3.0 * v, { st: "stun", z: 2.2 * sin(PI * v), flipOver: -1.1 * sin(PI * v), a: -PH + 6 * v }); tap(2.4 - 3.0 * v, -.3, PH, 1 - v, 0, 2.7 * (1 - out((t - .45) / .6))); cam2("g", [-3.4, -6.6, .8], [3.8 + v, 0, 2.2 - .8 * v], 58, { lia: .25 }); },
              fail2: () => ld(3.6, { st: "gam" }) })],

          skinLayer_closing: [
            // the cloth layers close in around the snake, leaving just one gap
            beat({ x: -9,
              slot_: (u, q) => { ld(5.4, { st: "closing", kind_: "sealed", k: max(u, q), mat: floor(S.t * 3) % 3 }); if (past(.2)) { emitFx("announce", { kind_: "sealed" }); cry(); } const r = 3.6 - 2.3 * q; closing(-1, 0, r, q); for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + S.t; if (i !== 3) particles(-1 + r * cos(a), r * sin(a), .4 + 1.6 * random(), -sin(a) * 3, cos(a) * 3, .6, ROLES_[i % 4], .55, .2, 0); } snake2(-1, 0, PH + 2.4 * (1 - q), "dodge"); orbitCam("a", [-1, 0, .6], -.4 - .7 * q, 7.6 - 2.0 * q, 6.4 - 2.6 * q, 56, { lia: .45, sharpness: .1, tiltAngle: .08 * q }); },
              out_: t => { ld(5.4, { st: "closing", kind_: "sealed", k: 1, fired: true }); const w = ease(t / .6); snake2(-1 - 4.6 * w, 0, -PH, "walk", 16); if (past(0)) { emitFx("out_", { kind_: "sealed" }); sound("dodge", 1, 1); } if (past(.5)) { shards2(-1, 0, 1, 60); quad(3, -1, 0, 1, 1, 6, .4, C.purple, 1); hoop(-1, 0, 1, 8, 1.4, .6, C.purple); sound("shockwave", .8, 1.1); ORANGE.sh = 1; blink_(.3); } streak2(0, S.m.x, 0, .5, .7, auraColor()); cam2("b", [-9.4, -3.6, 1.2], [-2.4, 0, .9], 64, { lia: .12 }); },
              fail2: () => ld(5.4, { st: "closing", kind_: "sealed", k: 1, fired: true }) }),
            // hold K to hold your breath while the cloth wraps over once more
            beat({ x: -9,
              slot_: (u, q) => { ld(3.6, { st: "closing", kind_: "sealed", k: 1 }); const r = lerp(4.0, 1.6, ease(u)) - .4 * q; closing(-3, 0, r, .3 + .7 * q); for (let i = 0; i < 18; i++) { const a = i * TAU / 18 - S.t * 2; particles(-3 + r * cos(a), r * sin(a), .3 + 2.2 * random(), sin(a) * 2, -cos(a) * 2, .4, ROLES_[i % 4], .6, .2, 0); } snake2(-3 + (S.s.k && S.s.k.held ? rnd(.04) : 0), 0, PH, "slipBait"); aura(-3, 0, 0, 1 + 1.4 * q, auraColor(), .4 + .6 * q); glow(-3, 0, .8, 1 + 3 * q, C.gem, .4 * q); if (S.s.k && S.s.k.held) ORANGE.sh = max(ORANGE.sh, .2 * q); cam2("c", [-5.2 + 1.0 * q, -2.6 + .6 * q, 1.0], [-2.6, 0, .9], 62 - 8 * q, { lia: .5, sharpness: .15, tiltAngle: -.07 * q }); },
              out_: t => { const v = out(t / .5); ld(3.6, { st: "dazed" }); snake2(-3 + 1.2 * v, 0, PH, t < .5 ? "dodge" : "walk"); if (past(.05)) { shards2(-3, 0, 1, 80); quad(1, -3, 0, .3, 1, 12, .5, C.gem, .9, true); hoop(-3, 0, 1, 10, 1.8, .7, C.gem); sound("shockwave", 1, .9); ORANGE.sh = 1.1; } cam2("d", [-7.6 - .6 * t, -4.8, 2.6], [-1.6, 0, 1.0], 62, { lia: .15, sharpness: .05 }); },
              fail2: () => ld(3.6, { st: "closing", kind_: "sealed", k: 1, fired: true }) }),
            beat({ x: -9,
              slot_: (u, q) => { ld(3.6, { st: "dazed", mat: 2 }); snake2(lerp(-1.8, -3.2, ease(u)), -1.4 * sin(PI * u), PH, "dodge"); aura(S.m.x, S.m.y, 0, 1.6 + q, auraColor(), .5 + .5 * q); windup(); cam2("e", [-6.6 + 1.6 * q, -1.2, .7], [3.6, 0, 2.4], 52 - 10 * q, { lia: .4, sharpness: .25 }); },
              out_: t => { if (t < .45) { const w = easeIn(t / .45); ld(3.6, { st: "dazed", mat: 2 }); tap(lerp(-3.2, 2.6, w), -.2, PH, .2 + .8 * w, 1, 2.2 * w); streak2(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.2, C.gold); slashLine(1, 1); KK.shutter = .1; cam2("f", [S.m.x - 3.4, -2.8, S.m.z + .4], [4.0, 0, 2.4], 74, { sharpness: 0, tiltAngle: -.09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.attack_ === 2) { finisher(3.2, -.7, 2.4, 1.7, C.gold); hoop(3.6, 0, 2.2, 12, 2, .8, C.gold); for (let i = 0; i < 5; i++) shards2(3.6, 0, 2.4, 16, i); sound("shockwave", 1, .7); } ld(3.6 + 2.6 * v, { st: "stun", z: 2.0 * sin(PI * v), flipOver: -1.2 * sin(PI * v), vat: .8 * sin(PI * v), mat: floor(t * 12) % 3 }); tap(2.6 + 3.6 * out((t - .45) / .7), -.2 - 1.8 * v, PH - 2.6 * v, 1 - v, 1, 2.2 * (1 - out((t - .45) / .5))); cam2("g", [-1.8, -7.6, 1.6], [4.2 + v, 0, 2.0], 56, { lia: .25 }); },
              fail2: () => ld(3.6, { st: "gam" }) })],
        },

        finale: [
          // 1. hitting any layer hurts yourself: stop hitting, hold to take off Aunt Sáu's coat
          beat({ x: -7,
            slot_: (u, q) => { ld(3.4, { st: "still", mat: 0 }, 0); snake2(-2.4, 0, PH, q > 0 ? "slipBait" : "walk"); if (S.s.cast && past(.8)) cry(.6); if (!S.s.cast) { aura(-2.4, 0, 0, 1 + q, auraColor(), .3 + .7 * q); if (random() < q) particles(-2.4 + rnd(.6), rnd(.6), .4 + rnd(.3), rnd(1), rnd(1), 2, ROLES_[0], .25, .7, -3); } if (S.s.cast && u < .6) cam2("k0", [-4.4, -2.6, 1.3], [-2.4, 0, .9], 40, { sharpness: .4 }); else orbitCam("k1", [-.6, 0, 1.1], -.2 - 1.0 * q, 7.6 - 2.6 * q, 2.6 - 1.3 * q, 54 - 4 * q, { lia: .8, sharpness: .15 }); },
            out_: t => { const v = out(t / .5); ld(3.4, { st: "dazed", mat: 0 }, 1); skin(-2.4, 0, PH, 0); snake2(-2.4 + 1.0 * v, -.9 * v, PH + .1, "walk", 6 * (1 - v)); if (S.s.attack_ === 2) molt(-2.4, 0, 1); cam2("k1b", [-5.0, -3.6, .8], [-1.0, -.4, 1.0], 52, { lia: .15, sharpness: .2 }); },
            fail2: () => ld(3.4, { st: "gam" }, 0) }),
          // 2. the pile closes in to reclaim it: slip out of the lamp seller's coat
          beat({ x: -8,
            slot_: (u, q) => { ld(lerp(4.0, -.2, q), { st: "sleeveSweep", kind_: "fan", k: max(u, q), fired: q > .75, mat: 1 }, 1); skin(-2.4, 0, PH, 0); snake2(-1.4, -.9, PH + .1, q > 0 ? "dodge" : "walk"); closing(-1.4, -.9, 3.2 - 1.6 * q, q); cam2("k2", [-5.6 + .6 * q, -4.2, 1.6], [.2, -.4, 1.3], 56, { lia: .4, sharpness: .12, tiltAngle: .06 * q }); },
            out_: t => { const v = out(t / .5); ld(-.2 - .8 * out(t * 3), { st: "sleeveSweep", kind_: "fan", k: 1, fired: true, mat: 1 }, 2); skin(-1.4, -.9, PH + .1, 1); snake2(-1.4 - 1.4 * v, -.9 + 2.4 * v, PH - .6 * sin(PI * v), "walk", 12 * (1 - v)); if (S.s.attack_ === 2) { molt(-1.4, -.9, 2); sound("dodge", 1, .9); } streak2(0, S.m.x, S.m.y, .5, .5, auraColor()); cam2("k2b", [-6.2, -2.2, 3.4], [-1.2, 0, .7], 58, { lia: .15 }); },
            fail2: () => ld(-1, { st: "sleeveSweep", kind_: "fan", k: 1, fired: true }, 1) }),
          // 3. now the mask: duck so the faces fly over, and leave the last layer there
          beat({ x: -8,
            slot_: (u, q) => { ld(4.2, { st: "mask_2", kind_: "cast", k: max(u, q), fired: q > .05, mat: 2 }, 2); for (let i = 0; i < 5; i++) { const w = clamp(q * 1.15 - .05 * i); cast(lerp(2.6, -2.2, w), (i - 2) * lerp(1.6, .4, w), 1.0 + .25 * sin(i * 2 + S.t * 5), -PH, false, 1.15); } snake2(-2.8, 1.4, PH - .2, q > .6 ? "squash2" : "walk"); cam2("k3", [-5.8, 3.8 - .6 * q, 1.0], [-.6, .8, 1.2], 56, { lia: .45, sharpness: .12, tiltAngle: -.07 * q }); },
            out_: t => { const v = out(t / .6); ld(4.2, { st: "resting", mat: 2 }, 3); skin(-2.8, 1.4, PH - .2, 2); snake2(-2.8 + 1.6 * v, 1.4 - 2.6 * v, PH + .4 * sin(PI * v), "walk", 10 * (1 - v)); for (let i = 0; i < 5; i++) if (t < .5) cast(-2.2 - 12 * t, (i - 2) * .4, 1.0, -PH, false, 1.15); if (S.s.attack_ === 2) { molt(-2.8, 1.4, 3); quad(3, -2.6, 1, 1, .5, 5, .5, C.gem, .9); sound("appear", 1, .9); } cam2("k3b", [-4.6 + .4 * t, -4.6, .6], [-1.4, 0, .8], 54, { lia: .15, sharpness: .2 }); },
            fail2: () => ld(4.2, { st: "mask_2", kind_: "cast", k: 1, fired: true }, 2) }),
          // 4. stand mid-market with your real face: the skins slump; "I'm telling Heaven"; then reopen the charm stall
          beat({ x: -8,
            slot_: (u, q) => { ld(4.2, { st: "still", mat: 0 }, 3); const x = lerp(-1.2, -.5, q); snake2(x, -1.2 + .9 * q, PH - .4, "walk", 1); S.A.plane_ = true; S.A.shelterT = .1; if (S.s.cast && past(.5)) sound("warning", .3, .7); cam2("k4", [x - 3.4 + q, -5.0 + q, 3.8 - 1.4 * q], [.4, 0, .6], 54 - 6 * q, { lia: .9, sharpness: .2 }); },
            out_: t => {
              if (t < 3.2) { const w = ease(t / 2.2), rise_ = ease(span_(t, 1.8, 2.6)); ld(4.2 - 1.2 * ease(span_(t, 2.0, 3.0)), { st: t < 2.0 ? "still" : "behindBack", k: span_(t, 2.0, 3.0), mat: floor(t) % 3 }, 3); snake2(lerp(-.5, 0, w), lerp(-.3, 0, w), PH - .4 - .9 * rise_, "walk", 2 * (1 - w)); S.A.plane_ = true; S.A.shelterT = .7 * span_(t, .8, 3.0); if (past(1.0)) sound("appear", .7, .8); if (past(2.0)) cry(.8); orbitCam("k4b", [0, 0, .9 + .4 * w], -.5 + .2 * t, 5.6, 2.0 - .5 * w, 50, { lia: .5, sharpness: .2 }); return; }
              if (past(3.22)) { emitFx("eyeFound", { x: 0, y: 0 }); lotusBurst(0, 0, 1.2, .9); sound("shockwave", .8, 1.2); }
              if (t < 5.6) { const v = out((t - 3.2) / 1.4), tan = ease(span_(t, 4.2, 5.4)); ld(3.0 + 1.4 * v, { st: tan > 0 ? "tired" : "stun", z: 1.0 * sin(PI * v), flipOver: -.8 * sin(PI * v) * (1 - tan), hide: .97 * tan, one: tan > 0, mat: 0 }, 3); snake2(0, 0, PH - .4); S.A.plane_ = true; S.A.shelterT = .7; if (t > 4.2 && random() < .5) shards2(3.6 + rnd(1.4), rnd(1), 2.4 - 2 * tan, 2); glow(0, 0, 1.2, 4, C.gold, .25); cam2("k4c", [-4.2 - 1.6 * v, -5.2 - v, 1.4], [1.6, 0, 1.4], 56, { lia: .3, sharpness: .08 }); return; }
              ld(4.4, { st: "still", hide: 1, one: true }, 3); S.A.plane_ = true; S.A.shelterT = 0;
              if (t < 7.6) { snake2(0, 0, PH - 1.3 + .12 * sin(t * 2)); if (random() < .25) particles(rnd(2), rnd(2), 3 + rnd(1), 0, 0, -.5, [1, .9, .6], .12, 2, 0, 0); if (past(6.4)) sound("indoors", .25, 1.8); cam2("k4d", [-2.8 + .2 * (t - 5.6), -3.6, .8], [.2, 0, .7], 40, { lia: .9, sharpness: .55 }); return; }
              const v = t - 7.6, k = ease(v / 1.2); snake2(lerp(0, -1.0, k), lerp(0, 1.4, k), PH - 1.3 - .9 * k, "walk", 3 * (1 - k)); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .3; spit("talisman", -1.0 + 1.5 * cos(a) * k, 1.4 + 1.1 * sin(a) * k, .12, cos(a), sin(a), i); } if (past(8.2)) { sound("lotusBurst3", .7, 1); emitFx("pinned", { x: -1, y: 1.4 }); } orbitCam("k4e", [-.8, .9, .8], -.4 + .12 * v, 5.0 + 1.1 * v, 2.2 + .7 * v, 52, { lia: 1.0, sharpness: .2 }); },
            fail2: () => ld(4.2, { st: "gam" }, 3) }),
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
