/* Cinematic script for the Pig (Hợi) chapter (playing the sleepy Piglet). How to write: autorun_scripts/README.md. Unrelated to web/spirits.js. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, rain, DODGE, JUMP, SPRING, COMBO, KNOCK_UP, COUNTER, HOLD, CHAPTERS, CHARGE, SLAM2, CK, CHARGE2, ATTACKS } = R;
  const ROLL = enter => L("LĂN!", enter, 1.0, 1.3, { contact: [[.05, .55, .4]], missCost: .06 }), AWAKEN = (label, enter) => J(label, enter, 1.0, 1.1, [[.2, 1, 0]], { missCost: .2 });

  /* ------------------------------------------------------------ the chapter's shared kit */
  const common = S => {
    const { catAt, POSE, ease, PH, TAU } = S;
    /** splits one beat into three shots: waiting for input (u: lead-in 0→1, q: circle), pressed (t), missed (t) */
    const beatStep = (slot_, isHit, fail2) => () => { const s = S.s; if (s.slot_) slot_(s.cast ? ease(s.t / s.beat.enter) : 1, s.cast ? 0 : s.q); else if (s.fail2) fail2(s.t); else isHit(s.t); };
    /** pig roll: curls up and spins around itself */
    const tumble = (x, y, v, z = 0) => catAt(x, y, z, PH, v > 0 && v < 1 ? { p: { ...POSE.kneel, pitch: .95, sq: .8, eye: .3 }, spin: TAU * 2 * v } : { p: POSE.test_(.4) });
    /** pig ram: head down, charging snout first */
    const ui = (x, y = 0, z = 0) => catAt(x, y, z, PH, { p: { ...POSE.slam, nod: .4, pitch: 1.15 } });
    /** how far the eyelids droop (0 open, 1.4 shut); call after catAt */
    const noodle = v => { S.m.moveT = v; };
    /** the pig lies asleep */
    const sleep = (x, y, o = {}) => catAt(x, y, 0, o.a ?? PH, { p: { pitch: 1.34, roll: .3, z: -.13, sq: .98 + .03 * Math.sin(S.t * 2.2), f1: -2.75, f2: -2.55, e: 1, eye: .03, ear: 0, nod: .16, tilt: .5, amp: .04, fly: 1.1, mouth: .25 + .25 * Math.sin(S.t * 2.2) } });
    /** wraps every scene so eyelids, bricks and clay figures don't leak from the previous one */
    const flawless = f => (...a) => { S.m.moveT = 0; S.m.wake = 0; S.A.brick = []; S.A.dummies = []; S.b.shatter = 0; f(...a); };
    const wrapUp = c => { for (const k in c.hoi) c.hoi[k] = c.hoi[k].map(flawless); c.finale = c.finale.map(flawless); c.out_ = flawless(c.out_); return c; };
    return { beatStep, tumble, ui, noodle, sleep, wrapUp };
  };

  /* ============================================================ The Kiln
     breathes fire (throw clay into bricks, hide until it chokes) → flying coals → fireball (ram it back) → stomp when sleepy → smoke column, kiln door.
     Finisher: hide through the last blast, plug the mouth with clay, slam the door, ram the chimney lid shut; the kiln burps a round smoke puff and the pottery is fired. */
  R.addFoe("kiln", {
    timer: { R: 1.5, H: 1.5, Z: 0, X: 2.6, M: 1.7, far_: 6.2, aura: 3.0, nz: 1.9, cast: "fire2" },
    hoi: [
      { id: "kiln_breath", phase: 1, color_: .17, beat2: [K("NÉM ĐẤT!", 1.7, 1.0, 1.2, [[.5, 1, 0]], { missCost: .2 }), HOLD(.5), COMBO("ỦI LÚC NÓ NGHẸN!")] },
      { id: "kiln_torso", phase: 1, color_: .17, beat2: [ROLL(1.7), CHAPTERS("NẶN CỤC TO!")] },
      { id: "kiln_elbow", phase: 2, color_: .16, beat2: [COUNTER(1.5), COUNTER(.1), KNOCK_UP, SLAM2] },
      { id: "kiln_bash", phase: 2, color_: .17, beat2: [JUMP(1.8), AWAKEN("MỞ MẮT!", .5), K("HÚC THẲNG!", .4, .95, 2.3, [[.16, 6, 2]], { contact: [[0, .14, .5]], missCost: .2 })] },
      { id: "kiln_startFight", phase: 3, color_: .19, beat2: [ROLL(1.9), J("GẠT CỬA!", .4, .9, .8, [[.05, 2, 1]], { missCost: .12 }), CHARGE] },
    ],
    finale: [CHARGE2(2.8, .6), CK("K", "NÉM VÀO MIỆNG LÒ!", .7, 1.0, 1.6, [[.45, 2, 2]]), CK("J", "SẬP CỬA LÒ!", .5, .9, 1.4, [[.25, 2, 2]]), CK("J", "ỦI NẮP ỐNG KHÓI!", .9, 1.1, 10.5, [[.45, 3, 2], [2.0, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "NÉM ĐẤT!": "THROW CLAY!", "ỦI LÚC NÓ NGHẸN!": "RAM WHILE IT CHOKES!", "LĂN!": "ROLL!", "NẶN CỤC TO!": "MAKE A BIG LUMP!", "MỞ MẮT!": "EYES OPEN!", "HÚC THẲNG!": "HEAD-BUTT!", "GẠT CỬA!": "KNOCK THE DOOR ASIDE!", "NÉM VÀO MIỆNG LÒ!": "CLOG ITS MOUTH!", "SẬP CỬA LÒ!": "SLAM THE KILN DOOR!", "ỦI NẮP ỐNG KHÓI!": "CAP THE CHIMNEY!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, chain2, particle_, returnShot, bell, hold2, parry, dashX, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, column, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, flowerRain,
        C, K: ORANGE, quad, burst, splash, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, cast, POSE } = S;
      const { beatStep, tumble, ui, noodle, sleep, wrapUp } = common(S);
      const FIRE = [1, .56, .18], EARTH = [.70, .40, .28], SMOKE = [.55, .48, .48];
      const gust = (x, o = {}) => slam(x, o);
      /** the kiln's fire stream toward the pig; block2: fire stops where the brick stands */
      const fire2 = (x, k = 1, block2) => { const x0 = x - 1.8; for (let i = 0; i < 9 * k; i++) { const v = 13 + 6 * random(), q = block2 === undefined ? .7 : max(.08, (x0 - block2) / v); particles(x0 + rnd(.3), rnd(.3), 1.0 + rnd(.3), -v, rnd(3.4), 1 + rnd(1.6), i % 3 ? FIRE : [1, .86, .46], .55 + .6 * random(), q, .4, .1); } glow(x0, 0, 1.1, 3 * k, FIRE, .7); if (block2 !== undefined) for (let i = 0; i < 2; i++) particles(block2 + .4, rnd(1), 1.4 + rnd(.5), rnd(2), rnd(6), 3 * random(), FIRE, .34, .45, -2); };
      const brick = (x, y = 0, moveKit = false) => S.A.brick.push({ x, y, t: .5, do: moveKit ? 1 : 0 });
      const dirtClod = (p, k = 1) => { glow(...p, 1.6 * k, EARTH, .9); quad(2, ...p, .3 * k, .9 * k, .06, EARTH, .9); particles(p[0], p[1], p[2], rnd(1), rnd(1), 0, EARTH, .35 * k, .3, -5); };
      const startFight = (x, y, z, n = 1, s = .8) => { for (let i = 0; i < n; i++) particles(x + rnd(.4), y + rnd(.4), z, rnd(.5), rnd(.5), 1.4 + random(), SMOKE, s, 1.8, .2, 0); };

      return wrapUp({
        out_: w => { const u = ease(w / 1.0), z = 9 * (1 - u * u); gust(4.4, { z, st: w > 1.4 ? "gam" : "resting", k: 1 }); if (past(2.95)) { emitFx("backdrop", { to: true }); sound("stoneImpact", 1, .5); ORANGE.sh = max(ORANGE.sh, 1); burst(4.4, 0, .3, 70, EARTH, { v: 9, s: .3, l: .9, g: -8 }); } if (past(3.5)) { sound("spitFire", .8, .8); quad(1, 3, 0, 1, .5, 8, .7, FIRE, .9); } },

        hoi: {
          kiln_breath: [
            // throw clay ahead, it bakes hard into a wall
            beatStep((u, q) => { gust(3.6, { st: "breath", kind_: "wind", k: u }); if (past(.3)) { emitFx("announce", { kind_: "wind" }); sound("dodge", 1, .45); } for (let i = 0; i < 3; i++) if (u > .3) particles(3.6 - 4 * random(), rnd(3), .5 + 2 * random(), 6, rnd(1), rnd(1), [.9, .7, .5], .16, .35, 0, 0); catAt(-4, 0, 0, PH, { p: POSE.autoPlay(q) }); windup(); cam2("a", [-5.8 + .4 * q, -3.0, 1.1], [1.0, 0, 1.7], 58, { lia: .4, sharpness: .08, tiltAngle: -.05 * q }); },
              t => { gust(3.6, { st: "breath", kind_: "wind", k: 1 }); const u = clamp(t / .4); catAt(-4 + .4 * out(t * 4), 0, 0, PH, { p: POSE.bash }); if (u < 1) dirtClod([lerp(-3.4, -1.4, u), 0, 1.0 + 1.4 * sin(PI * u)], 1.4); else { brick(-1.4); if (past(.42)) { emitFx("kilned"); sound("stoneImpact", .8, 1); burst(-1.4, 0, .5, 24, EARTH, { v: 5, s: .22, l: .6, g: -8 }); } } cam2("b", [-4.6, -4.8, 1.2], [-.8, 0, 1.1], 56, { lia: .2, sharpness: .1 }); },
              t => { gust(3.6, { st: "breath", kind_: "wind", k: 1, fired: true }); fire2(3.6, 1.4); gold2(-7, -.4); flyAtCam(-7, -.4); }),
            hold2({ mx: -2.8, tx: -.6, Rm: 8.2, p: { ...POSE.kneel, pitch: .9 }, boss: u => { gust(3.6, { st: "breath", kind_: "wind", k: 1, fired: u > .4 }); brick(-1.4, 0, u > .4); if (u > .4) fire2(3.6, 1, -1.4); if (past(.3)) { emitFx("out_", { kind_: "wind" }); sound("spitFire", 1, .9); } },
              squash2: q => { gust(3.6, { st: "breath", kind_: "wind", k: 1, fired: true }); brick(-1.4, 0, true); fire2(3.6, 1.3 - .4 * q, -1.4); if (random() < .3 * q) startFight(1.8, 0, 1.2); },
              shatter: u => { gust(3.6 + .3 * rnd(1) * (1 - u), { st: "stun" }); brick(-1.4); if (past(.1)) { emitFx("choked", { x: 3.6, y: 0 }); sound("stun", 1, .8); } startFight(2.0, 0, 1.2, 1, 1.2 * (1 - u * .5)); } }),
            chain2({ slot_: () => { gust(3.6, { st: "dazed" }); startFight(3.6, 0, 3.8); } })],

          kiln_torso: [
            beatStep((u, q) => { gust(3.8, { st: "torso", kind_: "rain", k: u }); if (past(.2)) emitFx("announce", { kind_: "rain" }); catAt(-3.6, 0, 0, PH, { p: POSE.test_(1.3 * q) }); for (let i = 0; i < 4; i++) S.A.h.push({ id: 700 + i, k: "mixHash", src: "torso", x: [-3.6, -4.8, -2.3, -3.3][i], y: [0, .8, .4, -1.2][i], r: 1.3, t: clamp(.15 + .35 * u + .45 * q * q - .04 * i, .02, .97), T: 1 }); cam2("a", [-7.2 + .8 * q, -3.6, 4.4 - 2.6 * q], [-2.8, 0, .9], 58, { lia: .4, sharpness: .05, tiltAngle: .06 }); },
              t => { gust(3.8, { st: "tired" }); const v = clamp(t / .7); tumble(lerp(-3.6, -.6, out(v)), -.4 * sin(PI * v), v); if (past(0)) { emitFx("out_", { kind_: "rain" }); sound("dodge", 1, .8); } if (past(.12)) { for (const [x, y] of [[-3.6, 0], [-4.8, .8], [-2.3, .4], [-3.3, -1.2]]) { column(x, y, .6, 2.4, .8, FIRE); burst(x, y, .3, 18, FIRE, { v: 6, s: .22, l: .7, g: -9 }); } heavyHit(-3.6, 0, .6, FIRE, .7); sound("stoneImpact", .9, .9); } if (random() < .7 && v < 1) burst(S.m.x - .4, S.m.y, .1, 3, [.66, .52, .40], { v: 2, s: .26, l: .5 }); cam2("b", [-3.2 + 1.6 * ease(t / .9), -4.8, .7], [-2.0 + 1.2 * ease(t / .9), 0, .9], 58, { lia: .1, sharpness: .08 }); },
              t => { gust(3.8, { st: "gam" }); if (past(.3)) column(-3.6, 0, 1, 3, .9, FIRE); gold2(-6, -.6); flyAtCam(-6, -.6); }),
            bell({ slot_: (x, q) => { gust(x, { st: "dazed" }); if (q < 1) dirtClod([-4.0, -1.45, 1.6], .5 + 2.2 * q); } })],

          kiln_elbow: [
            returnShot(0, { rooster2: (x, u) => { gust(x, { st: "elbow", kind_: "cast", k: u }); if (past(.2)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => gust(x, { st: "elbow", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("spitFire", .7, 1.4); } }),
            returnShot(1, { rooster2: (x, u) => gust(x, { st: "elbow", kind_: "cast", k: u }), throwAttack: x => gust(x, { st: "elbow", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("spitFire", .7, 1.6); } }),
            particle_({ x: 3.6, slot_: () => { gust(3.6, { st: "tired" }); startFight(3.6, 0, 3.8); } }), () => S.backdrop(true)],

          kiln_bash: [
            // the kiln stomps, the pig jumps the wave
            dodge("jump", { cam2: u => cam2("a", [-3.0 - 1.6 * u, -6.0, .5], [2.4, 0, 3.0 - .8 * u], 62, { sharpness: .06, tiltAngle: .06 }), cast: u => { gust(3.6, { st: "jump", kind_: "bash", k: u, z: 2.8 * sin(PI * .5 * u) }); if (past(.2)) emitFx("announce", { kind_: "bash" }); S.A.h.push({ id: 710, k: "mixHash", src: "gust", x: 3.6, y: 0, r: 3.4, t: u, T: 1 }); }, darkness: q => { gust(3.6, { st: "jump", kind_: "bash", k: 1, fired: true, z: 2.8 * max(0, 1 - 2.4 * q) }); if (q > .42) wavePh(3.6, 0, lerp(1, 7.4, (q - .42) / .58)); if (past(.6)) { sound("stoneImpact", 1, .5); ORANGE.sh = max(ORANGE.sh, .9); } }, past: T => { gust(3.6, { st: "jump", kind_: "bash", k: 1, fired: true }); wavePh(3.6, 0, 7.4 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "bash" }); burst(3.6, 0, .3, 50, EARTH, { v: 9, s: .3, l: .8, g: -8 }); } } }),
            // fighting on gets you sleepy: wake before the eyelids close
            beatStep((u, q) => { gust(3.6, { st: "crab", kind_: "fan", k: .3 * u + .7 * q }); catAt(-2.6, 0, 0, PH, { p: { ...POSE.kneel, pitch: .4, nod: .15 + .3 * u, eye: 1 - .8 * u, ear: -.3 } }); noodle(.35 * u + .9 * q); cam2("b", [-5.0, -2.0, 1.3], [1.0, 0, 1.5], 54, { lia: .5, sharpness: .2, tiltAngle: .09 * sin(S.t * 1.6) }); },
              t => { gust(3.6, { st: "tired" }); catAt(-2.6, 0, .5 * sin(PI * clamp(t / .4)), PH, { p: { ...POSE.skin, pitch: -.3, eye: 1.2 } }); noodle(.9 * max(0, 1 - t * 5)); if (past(.2)) { emitFx("wake"); sound("perfect2", 1, 1.2); } cam2("b", [-4.6, -2.2, 1.1], [-2.0, 0, 1.3], 44, { lia: .12, sharpness: .25 }); },
              t => { gust(3.6, { st: "crab", kind_: "fan", k: 1, fired: t > .25 }); if (t < .3) { catAt(-2.6, 0, 0, PH, { st: "walk", p: { pitch: 1.42, nod: .45, eye: .05, f1: -2.5, f2: -2.3, e: 1 } }); noodle(1.4); } else { gold2(-6.6, -.4, [-2.6, 0, .4]); } if (past(.3)) { emitFx("tripFall"); sound("missed", 1, .8); } if (t >= .3) flyAtCam(-6.6, -.4); else cam2("b", [-5.0, -2.0, 1.0], [-1.0, 0, 1.0], 54, {}); }),
            () => S.bash()],

          kiln_startFight: [
            beatStep((u, q) => { gust(4.0, { st: "startFight", kind_: "whirl", k: u }); if (past(.2)) emitFx("announce", { kind_: "whirl" }); catAt(-3.6, 0, 0, PH, { p: POSE.test_(1.2 * q) }); const g = .4 * u + .6 * q; for (let i = 0; i < 3; i++) { const x = [-3.6, -1.4, -5.4][i], y = [0, .9, -.6][i]; S.A.h.push({ id: 720 + i, k: "whirl", style_: "startFight", x, y, r: 1.3, t: .9 * g, T: .9, L: 6 }); } cam2("a", [-8.0, -3.8, 3.0 - q], [-1.6, 0, 1.8], 60, { lia: .4, sharpness: .05 }); },
              t => { gust(4.0, { st: "startFight", kind_: "whirl", k: 1, fired: true }); const v = clamp(t / .65); tumble(lerp(-3.6, -.8, out(v)), -1.1 * sin(PI * v), v); if (past(0)) { emitFx("out_", { kind_: "whirl" }); sound("spitFire", .8, .7); } for (let i = 0; i < 3; i++) { const x = [-3.6, -1.4, -5.4][i], y = [0, .9, -.6][i]; S.A.h.push({ id: 720 + i, k: "whirl", style_: "startFight", x, y, r: 1.3, t: .9 + t, T: .9, L: 6 }); startFight(x, y, .5 + 3 * random(), 1, 1.0); } orbitCam("b", [-2.0, 0, 1.4], -.7 + .5 * t, 6.4, 1.4, 60, { lia: .15, sharpness: .08, tiltAngle: .07 }); },
              t => { gust(4.0, { st: "startFight", kind_: "whirl", k: 1, fired: true }); startFight(-3.6, 0, 1, 3, 1.4); gold2(-6.6, .4); flyAtCam(-6.6, .4); }),
            parry(0, { darkness: (x, u) => gust(x, { st: "resting", spd: 4, walk: 4 }), firefly: (x, i, k, fired) => { gust(x, { st: "crab", kind_: "fan", k, fired, s: 1 }); if (!fired) glow(x - 1.4, -.9, 1.1, 1.8 + k, FIRE, .7); }, rage: () => { emitFx("out_", { kind_: "fan" }); sound("stoneImpact", .9, 1.2); } }),
            dashX()],
        },

        finale: [
          // 1. the last and longest blast: hide behind a three-brick wall and endure
          () => { const s = S.s, q = s.fail2 ? 0 : s.cast ? 0 : s.q; const boss = () => gust(3.4, { st: "breath", kind_: "wind", k: 1, fired: true }); if (s.fail2) { missed(() => { boss(); fire2(3.4, 1.5); }, -6.5); return; }
            boss(); brick(-1.2, 0, true); if (q > .35) brick(-1.5, 1.2, true); if (q > .65) brick(-1.5, -1.2, true); fire2(3.4, s.cast ? ease(s.t / 1.2) * 1.3 : 1.4 - .9 * q, -1.2); catAt(-2.8, 0, 0, PH, { p: { ...POSE.kneel, pitch: .9, eye: .3, roll: .05 * sin(S.t * 21) } }); if (s.k.held) { ORANGE.sh = max(ORANGE.sh, .2); aura(-2.8, 0, -.1, 1.2 + q, auraColor(), .3 + .4 * q); } if (q > .6) startFight(1.6, 0, 1.2, 1, q);
            orbitCam("a", [-.4, 0, 1.4], -1.25 + 1.0 * q, 6.8 - .6 * q, 1.0 + 1.0 * q, 60, { lia: .5, sharpness: .05 }); },
          // 2. the kiln chokes and gasps: throw a huge lump of clay in
          () => { const s = S.s, boss = () => gust(3.4, { st: "tired" }); if (s.slot_) { boss(); startFight(3.4, 0, 3.8); brick(-1.2); catAt(-2.8, -.2, 0, PH, { p: POSE.autoPlay(s.q) }); dirtClod([-2.8, -1.4, 1.6], .5 + 2.6 * s.q); windup(); cam2("b", [-5.2, -3.0, .6], [1.2, 0, 1.6], 56 - 6 * s.q, { lia: .4, sharpness: .12, tiltAngle: -.07 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const u = clamp(s.t / .45); catAt(-2.8, -.2, 0, PH, { p: POSE.bash }); brick(-1.2); if (u < 1) { gust(3.4, { st: "tired" }); const p = [lerp(-2.4, 1.9, u), lerp(-.8, 0, u), 1.2 + 2.2 * sin(PI * u)]; dirtClod(p, 2.6); cam2("c", [p[0] - 3.2, p[1] - 2.6, p[2]], [p[0] + 1.6, 0, p[2] - .2], 60, { lia: .1, sharpness: 0 }); return; }
            gust(3.4 + rnd(.08), { st: "stun" }); if (past(.45)) { finisher(1.8, -.3, 1.1, 1.3, C.cream); sound("stoneImpact", 1, .7); burst(1.8, 0, 1.0, 50, EARTH, { v: 9, s: .3, l: .9, g: -9 }); } startFight(3.4, 0, 3.8, 3, 1.1); glow(3.4, 0, 3.8, 2.6, FIRE, .5); cam2("d", [.2, -4.8, 1.4], [2.6, 0, 1.9], 56, { lia: .15, sharpness: .1 }); },
          // 3. ram the iron door so it slams shut
          () => { const s = S.s, boss = () => gust(3.4, { st: "crab", kind_: "fan", k: 1, s: -1 }); if (s.slot_) { gust(3.4, { st: "crab", kind_: "fan", k: s.cast ? ease(s.t / .5) : 1, s: -1 }); ui(-2.2 - .5 * s.q, -1.0); windup(); cam2("e", [-4.0, -3.8, .5], [2.0, -.8, 1.1], 58, { lia: .35, sharpness: .1, tiltAngle: .06 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const g = out(s.t / .25); ui(lerp(-2.7, 1.4, g) - 1.2 * out((s.t - .35) / .6), -1.0, .5 * sin(PI * clamp((s.t - .35) / .6))); streak2(0, S.m.x - .6, -1.0, .7, .7, auraColor()); gust(3.4, { st: "crab", kind_: "fan", k: max(0, 1 - s.t * 5), fired: true, s: -1 }); if (past(.25)) { finisher(2.0, -1.3, 1.0, 1.2, C.gold); sound("stun", 1, .5); burst(2.0, -1.4, 1.0, 34, FIRE, { v: 10, s: .22, l: .6, g: -8 }); } if (s.t > .3) startFight(3.4, 0, 3.8, 4, 1.3); cam2("f", [-.6, -5.4, .9], [2.4, -.4, 1.6], 54, { lia: .15, sharpness: .1, tiltAngle: -.08 }); },
          // 4. jump and ram the chimney lid; the kiln burps a round puff, pottery is fired, clay figures smile; the pig yawns but keeps its eyes open
          () => { const s = S.s, boss = () => gust(3.4, { st: "stun", z: 0 }); if (s.slot_) { boss(); startFight(3.4, 0, 4, 3, 1.2); catAt(-1.0, 0, 0, PH, { p: POSE.test_(1.6 * s.q) }); aura(-1.0, 0, -.1, 1.4 + 1.4 * s.q, auraColor(), .4 + .6 * s.q); windup(); cam2("g", [-3.6 + .6 * s.q, -4.0, .45], [2.4, 0, 2.6 + 1.2 * s.q], 60, { lia: .4, sharpness: .1, tiltAngle: -.09 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < .45) { const w = t / .45; boss(); ui(lerp(-1.0, 3.4, w), -.2, lerp(0, 4.6, w) + 1.2 * sin(PI * w)); streak2(0, S.m.x - .5, 0, S.m.z + .3, .8, auraColor()); slashLine(1, 1); cam2("h", [-2.0, -5.2, 1.4], [2.2, 0, 3.2], 68, { sharpness: 0, tiltAngle: .08 }); return; }
            if (t < 2.0) { const v = t - .45; gust(3.4, { st: "stun", z: 0 }); catAt(lerp(3.4, 0, out(v / 1.2)), -.6, 4.6 * max(0, 1 - (v / 1.2) ** 2), PH, { p: v < 1.2 ? POSE.skin : POSE.stomp, spin: v < 1.2 ? -TAU * ease(v / 1.2) : 0 }); if (past(.46)) { finisher(3.4, -.3, 4.0, 1.5, C.cream); sound("stoneImpact", 1, .45); } startFight(3.4 + rnd(.6), 0, 1.0, 2, .9); cam2("i", [-2.6 - v, -6.6, 2.4], [2.4, 0, 2.4], 60, { lia: .2, sharpness: .04 }); return; }
            const v = t - 2.0;
            if (v < 2.6) { gust(3.4, { st: "still" }); if (past(2.6)) { sound("spitFire", .5, .5); } const r = .6 + 1.2 * v, z = 4.2 + 1.5 * v; if (v > .6) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; particles(3.4 + r * cos(a), r * sin(a) * .6, z, 0, 0, .5, [.82, .76, .74], .5, .25, 0, 0); } catAt(-.2, -.4, 0, PH, { p: { ...POSE.flaunt, nod: -.35 } }); cam2("j", [-3.2, -5.0, 1.0], [2.0, 0, 3.0 + .7 * v], 56, { lia: .5, sharpness: .1 }); return; }
            gust(3.4, { st: "still" }); glow(2.0, 0, .9, 3.2 + .2 * sin(S.t * 5), FIRE, .5); if (random() < .25) flowerRain(3.0, 0, 1, C.gold);
            for (let i = 0; i < 4; i++) S.A.dummies.push({ x: [.6, 1.4, 4.8, 5.6][i], y: [-1.6, -2.3, -1.8, -.9][i], t: 1 }); if (past(4.8)) sound("lotusBurst3", .7, .8);
            catAt(-1.2, -.6, 0, v < 6 ? PH : PH - .5 * ease(v - 6), v < 4 ? { st: "walk", p: { ...POSE.flaunt, nod: -.1 } } : { st: "sit", p: { mouth: v > 4.4 && v < 5.6 ? sin(PI * (v - 4.4) / 1.2) : 0, eye: v > 4.4 && v < 5.6 ? .1 : 1, nod: v > 4.4 && v < 5.6 ? -.3 : .02, ear: -.3 } });
            if (v < 5.6) cam2("k", [-3.6 + .3 * (v - 2.6), -5.6, 1.7], [1.4, -.8, 1.1], 50, { sharpness: .2 }); else orbitCam("l", [-1.0, -.5, 1.0], -PH + .3 - .1 * (v - 5.6), 4.8 + .7 * (v - 5.6), 1.4 + .4 * (v - 5.6), 52, { lia: 1.4, sharpness: .2 });
          },
        ],
      });
    },
  });

  /* ============================================================ The Three Hearth Uncles
     tongs → three stones rolling → flying paper → tossed ash (sleepy, then drop all three brushes) → full ledger read aloud.
     Finisher: pretend to sleep so the three lean in, spring up and knock each brush away; they sit panting in the ash and ask why the dark circles. */
  R.addFoe("skull", {
    timer: { R: 2.1, H: 1.0, Z: 0, X: 3.0, M: 1.4, far_: 6.4, aura: 2.8, nz: 1.6, cast: "paper" },
    hoi: [
      { id: "skull_pinch", phase: 1, color_: .17, beat2: [ROLL(1.7), J("ỦI ÔNG CẦM KẸP!", .4, .9, 2.0, [[.25, 4, 2]], { missCost: .2 })] },
      { id: "skull_tumble", phase: 1, color_: .17, beat2: [JUMP(1.8), JUMP(.2), KNOCK_UP, SLAM2] },
      { id: "skull_paper", phase: 2, color_: .16, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS("LẤP SỔ!")] },
      { id: "skull_pen", phase: 2, color_: .17, beat2: [AWAKEN("TỈNH NÀO!", 1.8), J("RƠI BÚT MỘT!", .4, .85, .8, [[.14, 2, 1]]), J("RƠI BÚT HAI!", .1, .8, .8, [[.14, 2, 1]]), K("RƠI BÚT BA!", .1, .85, 2.2, [[.14, 4, 2]])] },
      { id: "skull_portrait", phase: 3, color_: .19, beat2: [JUMP(1.9), SPRING(.4), CHARGE] },
    ],
    finale: [CHARGE2(3.0, .5), CK("K", "BẬT DẬY!", .3, .9, 1.5, [[.3, 1, 2]]), CK("L", "LĂN QUA ÔNG NỮA!", .4, .9, 1.5, [[.35, 2, 2]]), CK("K", "CÂY BÚT CUỐI!", .8, 1.1, 10.5, [[.4, 3, 2], [1.6, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "LĂN!": "ROLL!", "ỦI ÔNG CẦM KẸP!": "RAM THE ONE WITH TONGS!", "LẤP SỔ!": "BURY THE BOOKS!", "TỈNH NÀO!": "WAKE UP!", "RƠI BÚT MỘT!": "PEN ONE DOWN!", "RƠI BÚT HAI!": "PEN TWO DOWN!", "RƠI BÚT BA!": "PEN THREE DOWN!", "BẬT DẬY!": "SPRING UP!", "LĂN QUA ÔNG NỮA!": "ROLL INTO THE NEXT!", "CÂY BÚT CUỐI!": "THE LAST PEN!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, chain2, particle_, returnShot, bell, dashX, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, flowerRain,
        C, K: ORANGE, quad, burst, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, POSE } = S;
      const { beatStep, tumble, ui, noodle, sleep, wrapUp } = common(S);
      const ASH = [.66, .62, .60], FIRE = [1, .56, .18];
      /** place the three uncles. spin2: standing circle angle (PI: uncle 0 faces front); but: who has dropped a brush; so: pages written */
      const ong = (x, o = {}) => slam(x, { ...o, b: { spin2: o.spin2 ?? PI, pen: o.pen || [0, 0, 0], ledger: o.ledger || [0, 0, 0], brushDropped: !!o.rot, sitFlag: !!o.sit, spinRate: undefined } });
      /** where uncle i stands */
      const standSpot = (x, i, q = PI) => [x + cos(q + i * TAU / 3) * 1.55, sin(q + i * TAU / 3) * 1.55];
      const kit_ = (x, y, n = 20) => burst(x, y, 1.4, n, ASH, { v: 5, s: .4, l: 1.1, g: -2 });

      return wrapUp({
        out_: w => { const u = easeIn(w / 1.0); ong(4.4, { z: 12 * (1 - u), st: w > 1.5 ? "gam" : "resting", spin2: PI + 5 * (1 - ease(w / 1.6)) }); if (past(2.95)) { sound("shockwave", .9, .9); kit_(4.4, 0, 60); ORANGE.sh = max(ORANGE.sh, .9); } for (const x of [3.4, 3.65, 3.9]) if (past(x)) sound("stomp", .5, 1.8); },

        hoi: {
          skull_pinch: [
            beatStep((u, q) => { const x = lerp(5.5, 3.2, u); ong(x, { st: "pinch", kind_: "fan", k: .4 * u + .6 * q, s: 1 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); catAt(-.8, 0, 0, PH, { p: POSE.test_(q) }); for (const e of [1, -1]) beam(standSpot(x, 0)[0], e * .2, 1.1, .2 + .6 * q, e * (2.6 - 1.2 * q), 1.0, .08, [.32, .28, .30]); cam2("a", [-3.4 + .4 * q, -3.4, 1.6], [1.4, 0, 1.0], 54, { lia: .4, sharpness: .1, tiltAngle: -.05 }); },
              t => { ong(3.2, { st: "pinch", kind_: "fan", k: 1, fired: true, s: 1 }); const v = clamp(t / .6); tumble(lerp(-.8, -2.6, out(v)), -1.6 * sin(PI * v), v); for (const e of [1, -1]) beam(standSpot(3.2, 0)[0], e * .2, 1.1, -.4, e * max(.04, 1.4 - 9 * t), 1.0, .08, [.32, .28, .30]); if (past(.15)) { emitFx("out_", { kind_: "fan" }); quad(2, -.8, 0, 1.1, .4, 3.2, .2, FIRE, 1); burst(-.8, 0, 1.1, 24, FIRE, { v: 8, s: .18, l: .6, g: -8 }); sound("heavyImpact", .8, 1.8); } cam2("b", [-4.8, -4.2, 1.0], [-.4, -.4, .9], 56, { lia: .15, sharpness: .1 }); },
              t => { ong(3.2, { st: "pinch", kind_: "fan", k: 1, fired: true, s: 1 }); gold2(-6, -.4); flyAtCam(-6, -.4); }),
            beatStep((u, q) => { ong(3.2, { st: "tired" }); ui(-2.4 - .6 * q, 0); windup(); cam2("c", [-4.6, -2.0, .5], [1.6, 0, 1.2], 58 - 8 * q, { lia: .35, sharpness: .14, tiltAngle: .06 * q }); },
              t => { const g = out(t / .25); ui(lerp(-3.0, .7, g) - 1.4 * out((t - .3) / .5), 0, .8 * sin(PI * clamp((t - .3) / .6))); streak2(0, S.m.x - .5, 0, .8, .8, auraColor()); const v = out((t - .25) / 1.0); ong(3.2 + 1.8 * v, { st: t > .25 ? "dazed" : "tired", pen: t > .25 ? [1, 0, 0] : [0, 0, 0], spin2: PI + 2.6 * v }); if (past(.25)) { emitFx("dropBrush", { j: 0 }); sound("heavyImpact", .8, 1.4); heavyHit(1.3, -.3, 1.2, auraColor(), 1.2); kit_(1.6, 0); } orbitCam("d", [1.4 + v, 0, 1.2], -.9 + .5 * t, 5.6, 1.4, 58, { lia: .15, sharpness: .1 }); },
              t => { ong(3.2, { st: "gam" }); gold2(-6.4, 0); flyAtCam(-6.4, 0); })],

          skull_tumble: [
            // three stones roll in single file, jump over the first
            dodge("jump", { cam2: u => cam2("a", [-6.6, -1.0 - u, .5], [2.4, 0, 1.4], 56, { sharpness: .06, tiltAngle: .06 }), cast: u => { ong(4.6, { st: "tumble", kind_: "charge", k: u, spin2: PI + 4 * u * u }); if (past(.2)) emitFx("announce", { kind_: "charge" }); for (let i = 0; i < 3; i++) if (random() < u) particles(4.6 + rnd(2), rnd(2), .2, rnd(3), rnd(3), 2 * random(), ASH, .36, .5, -3); }, darkness: q => { const x = lerp(4.6, -2.6, q ** 1.4); ong(x, { st: "tumble", kind_: "charge", k: 1, fired: true }); streak2(1, x + 1, 0, .6, 1.2, FIRE); }, past: T => { ong(-2.6 - 12 * T, { st: "tumble", kind_: "charge", k: 1, fired: true }); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("stoneImpact", 1, .9); kit_(-4, 0); } } }),
            // then a stone comes back, this time from behind
            dodge("jump", { cam2: u => cam2("a2", [2.4, -3.2, 1.4 - .6 * u], [-4.6, 0, 1.2], 62, { sharpness: .04, tiltAngle: -.08 }), cast: u => { ong(lerp(-13, -10, u), { st: "tumble", kind_: "charge", k: 1, fired: true, a: PH, spin2: 0 }); if (past(.05)) sound("stoneImpact", .6, 1.3); }, darkness: q => { const x = lerp(-10, -3.0, q ** 1.3); ong(x, { st: "tumble", kind_: "charge", k: 1, fired: true, a: PH, spin2: 0 }); streak2(1, x - 1, 0, .6, 1.2, FIRE); }, past: T => { ong(min(4.6, -3 + 13 * T), { st: T > .55 ? "dazed" : "tumble", kind_: "charge", k: 1, fired: T <= .55, a: T > .55 ? -PH : PH, spin2: T > .55 ? PI : 0 }); if (past(.55)) { emitFx("wall"); sound("stun", .8, 1.1); kit_(4.6, 0, 30); } } }),
            particle_({ x: 4.0, slot_: () => ong(4.0, { st: "tired", spin2: PI + .6 }) }), () => S.backdrop()],

          skull_paper: [
            returnShot(0, { rooster2: (x, u) => { ong(x, { st: "paper", kind_: "cast", k: u, ledger: [2, 2, 2] }); if (past(.2)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => ong(x, { st: "paper", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .7, 2); } }),
            returnShot(1, { rooster2: (x, u) => ong(x, { st: "paper", kind_: "cast", k: u }), throwAttack: x => ong(x, { st: "paper", kind_: "cast", k: 1, fired: true, spin2: PI + 2.1 }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .7, 2.2); } }),
            returnShot(2, { rooster2: (x, u) => ong(x, { st: "paper", kind_: "cast", k: u }), throwAttack: x => ong(x, { st: "paper", kind_: "cast", k: 1, fired: true, spin2: PI + 4.2 }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .7, 2.4); } }),
            bell({ slot_: (x, q) => { ong(x, { st: "dazed", ledger: [5, 5, 5] }); if (random() < .4) particles(x + rnd(2), rnd(2), 2.5 + rnd(1), rnd(1), rnd(1), -1, C.cream, .2, 1, -1); } })],

          skull_pen: [
            // ash stings the eyes, eyelids slowly droop
            beatStep((u, q) => { ong(3.2, { st: "kit_", kind_: "rain", k: u }); if (past(.2)) emitFx("announce", { kind_: "rain" }); catAt(-2.4, 0, 0, PH, { p: { ...POSE.kneel, pitch: .4, nod: .2 + .2 * q, eye: 1 - .85 * u, ear: -.3 } }); noodle(.4 * u + .85 * q); for (let i = 0; i < 3; i++) { S.A.h.push({ id: 730 + i, k: "mixHash", src: "kit_", x: [-2.4, -.8, -4][i], y: [0, 1, -.6][i], r: 1.3, t: clamp(.1 + .4 * u + .4 * q - .05 * i, .02, .95), T: 1 }); } cam2("a", [-4.6, -2.4, 1.2], [-.4, 0, 1.4], 56, { lia: .5, sharpness: .18, tiltAngle: .09 * sin(S.t * 1.5) }); },
              t => { ong(3.2, { st: "tired" }); const v = clamp(t / .5); tumble(lerp(-2.4, -.6, out(v)), -.8 * sin(PI * v), v); noodle(.9 * max(0, 1 - t * 5)); if (past(.2)) { emitFx("wake"); sound("perfect2", 1, 1.2); for (const [x, y] of [[-2.4, 0], [-.8, 1], [-4, -.6]]) kit_(x, y, 16); sound("stoneImpact", .7, 1.3); } cam2("b", [-4.4, -3.4, 1.0], [-1.0, 0, 1.0], 52, { lia: .12, sharpness: .2 }); },
              t => { ong(3.2, { st: "gam" }); if (t < .3) { catAt(-2.4, 0, 0, PH, { st: "walk", p: { pitch: 1.42, nod: .45, eye: .05, f1: -2.5, f2: -2.3, e: 1 } }); noodle(1.4); cam2("b", [-4.4, -3.0, .8], [-1.6, 0, .9], 54, {}); } else { gold2(-6.4, -.4, [-2.4, 0, .4]); flyAtCam(-6.4, -.4); } if (past(.3)) { emitFx("tripFall"); kit_(-2.4, 0, 30); } }),
            ...[0, 1, 2].map(i => beatStep((u, q) => { const [px, py] = standSpot(3.2, i); ong(3.2, { st: "dazed", pen: [i > 0 ? 1 : 0, i > 1 ? 1 : 0, 0] }); ui(px - 2.6 - .4 * q, py - .2); glow(px - .6, py - .6, 1.0, .9 + .4 * sin(S.t * 12), C.gold, .8); windup(); cam2("c" + i, [px - 4.2, py - [2.0, 3.6, 3.0][i], [.6, 1.8, .7][i]], [px, py, 1.0], 54 - 6 * q, { lia: .25, sharpness: .16, tiltAngle: [.06, -.08, .09][i] }); },
              t => { const [px, py] = standSpot(3.2, i), g = out(t / .14); ong(3.2, { st: "dazed", pen: [1, i > 0 ? 1 : 0, i > 1 ? 1 : 0], y: i < 2 ? rnd(.05) : 0 }); ui(lerp(px - 2.6, px - .8, g) - (i === 2 ? 2.0 * out((t - .3) / .6) : 0), py - .2, i === 2 ? .9 * sin(PI * clamp((t - .3) / .7)) : 0); if (past(.14)) { emitFx("dropBrush", { j: i }); prev2(px - .5, py - .5, 1.1, C.cream, 1.3); kit_(px, py, 14); sound("heavyImpact", .7, 1.3 + .2 * i); } const w = clamp(t / .7); if (w < 1) beam(px - .4, py - .6, 1.1 + 2.4 * sin(PI * w), px - .4 - .5 * cos(t * 17), py - .6, 1.1 + 2.4 * sin(PI * w) + .5 * sin(t * 17), .05, [.80, .58, .34]);
                if (i < 2) { cam2("c" + i, [px - 4.0, py - [2.0, 3.6][i], [.6, 1.8][i]], [px, py, 1.0], 50, { lia: .1, sharpness: .16 }); return; } const v = out((t - .3) / 1.0); if (past(.3)) { emitFx("outOfInk", { x: 3.2, y: 0 }); sound("stun", 1, 1); } if (t > .3) ong(3.2 + 1.2 * v, { st: "stun", pen: [1, 1, 1], flipOver: -.5 * sin(PI * v), spin2: PI + 1.5 * v }); orbitCam("f", [2.4, 0, 1.2], -.5 - .4 * t, 7.6, 2.2, 56, { lia: .25, sharpness: .05 }); },
              t => { ong(3.2, { st: "gam", pen: [i > 0 ? 1 : 0, i > 1 ? 1 : 0, 0] }); gold2(-6.4, -1); flyAtCam(-6.4, -1); }))],

          skull_portrait: [
            dodge("jump", { cam2: u => cam2("a", [-2.0 + 1.6 * u, -5.4 + u, .6], [3.6, 0, 2.6], 58, { sharpness: .12 }), cast: u => { ong(3.8, { st: "portrait", kind_: "wavePh", k: u, ledger: [7, 7, 7] }); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("warning", .7, .9); } if (random() < .5) particles(3.8 + rnd(2), rnd(2), 3 + rnd(.5), rnd(1), rnd(1), .4, C.cream, .24, .8, 0); }, darkness: q => { ong(3.8, { st: "portrait", kind_: "wavePh", k: 1, ledger: [7, 7, 7] }); wavePh(3.8, 0, lerp(1, 7.8, q)); }, past: T => { ong(3.8, { st: "portrait", kind_: "wavePh", k: 1, fired: true }); wavePh(3.8, 0, 7.8 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("cry", .8, .7); } } }),
            dodge("len", { nz: 2.6, darkness: q => { ong(3.8, { st: "portrait", kind_: "wavePh", k: 1, fired: true, ledger: [7, 7, 7] }); for (let i = 0; i < 3; i++) wavePh(3.8, 0, max(.4, lerp(-3 + 1.8 * i, 8.4, q))); }, past: T => { ong(3.8, { st: "portrait", kind_: "wavePh", k: 1, fired: true }); for (let i = 0; i < 3; i++) wavePh(3.8, 0, 8.4 + 3 * i + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("cry", 1, .9); } } }),
            dashX({ rage: () => { emitFx("outOfInk", { x: 4.6, y: 0 }); kit_(4.6, 0, 50); } })],
        },

        finale: [
          // 1. "I was just sleeping, sir": lie down, the three crowd in to write, try not to actually sleep
          () => { const s = S.s, q = s.fail2 ? 0 : s.cast ? 0 : s.q, u = s.cast ? ease(s.t / 2.4) : 1; const boss = () => ong(lerp(4.6, .9, u), { st: "resting", spd: u < 1 ? 3 : 0, walk: u < 1 ? 4 : 0, ledger: [1 + (3 * q | 0), 1 + (2 * q | 0), 1 + (3 * q | 0)] }); if (s.fail2) { missed(() => ong(.9, { st: "gam" }), -6); return; } boss(); sleep(-2.4, -.2); noodle(.3 + .5 * u - .5 * q); if (s.k.held) glow(-2.4, -.2, .7, .8 + 2 * q, auraColor(), .5 * q); if (random() < .2) particles(-2.0, -.3, 1.0, .2, 0, .9, C.cream, .2, 1.4, 0, 0);
            if (s.cast && s.t < 2.0) cam2("a0", [-4.6, -3.6, 2.6], [-.2, 0, 1.0], 52, { sharpness: .15 }); else cam2("a", [-4.0 + .4 * q, -2.6, 1.0 - .2 * q], [-.6, 0, 1.0], 50 - 6 * q, { lia: .6, sharpness: .2 }); },
          // 2. spring up and knock the first brush away
          () => { const s = S.s, boss = () => ong(.9, { st: "resting", ledger: [4, 3, 4] }); if (s.slot_) { boss(); sleep(-2.4, -.2); noodle(0); cam2("b", [-3.6, -1.6, .45], [-1.0, 0, 1.0 + .3 * s.q], 52, { lia: .4, sharpness: .2, tiltAngle: -.06 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const g = out(s.t / .3); ui(lerp(-2.4, -1.5, g), -.1, 1.6 * sin(PI * clamp(s.t / .8))); ong(.9 + 1.6 * out((s.t - .3) / .6), { st: s.t > .3 ? "dazed" : "resting", pen: s.t > .3 ? [1, 0, 0] : [0, 0, 0] }); if (past(.3)) { emitFx("dropBrush", { j: 0 }); finisher(-.8, -.4, 1.2, 1.1, C.cream); kit_(-.4, 0); } cam2("c", [-4.2, -3.4, .5], [.2, 0, 1.3], 62, { lia: .1, sharpness: .08, tiltAngle: .09 }); },
          // 3. roll and knock down the second brush
          () => { const s = S.s, boss = () => ong(2.5, { st: "dazed", pen: [1, 0, 0], spin2: PI - 2.1 }); if (s.slot_) { boss(); catAt(-1.8, -.4, 0, PH, { p: { ...POSE.kneel, pitch: .95, sq: .8 }, spin: s.cast ? 0 : TAU * s.q * s.q }); windup(); cam2("d", [-1.2, -5.2 + .6 * s.q, 2.6], [.6, -.2, .7], 52, { lia: .35, sharpness: .12 }); return; } if (s.fail2) { missed(boss, -6); return; }
            const g = clamp(s.t / .35), v = clamp((s.t - .35) / .7); tumble(lerp(-1.8, 1.2, g) - 2.2 * out(v), -.4 - 1.2 * out(v), s.t < .9 ? (s.t / .9) : 1); streak2(0, S.m.x - .3, S.m.y, .5, .6, auraColor()); ong(2.5 + 1.2 * out(v), { st: "stun", pen: s.t > .35 ? [1, 1, 0] : [1, 0, 0], spin2: PI - 2.1 + 2.0 * out(v), flipOver: -.4 * sin(PI * v) }); if (past(.35)) { emitFx("dropBrush", { j: 1 }); finisher(1.3, -.8, 1.0, 1.2, C.gold); kit_(1.6, -.4, 30); sound("stoneImpact", .9, 1); } orbitCam("e", [1.0, -.4, .9], -.7 + .6 * s.t, 5.4, 1.2, 56, { lia: .15, sharpness: .1 }); },
          // 4. the last brush; the uncles plop into the ash, the middle one asks softly, the pig looks away
          () => { const s = S.s, boss = () => ong(3.0, { st: "tired", pen: [1, 1, 0], ledger: [0, 0, 6] }); if (s.slot_) { boss(); catAt(-2.2, 0, 0, PH, { p: POSE.test_(1.5 * s.q) }); aura(-2.2, 0, -.1, 1.4 + 1.4 * s.q, auraColor(), .4 + .6 * s.q); windup(); cam2("f", [-4.6 + .8 * s.q, -2.6, .6], [2.4, 0, 1.2 + .4 * s.q], 56 - 10 * s.q, { lia: .4, sharpness: .14, tiltAngle: .08 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < 2.4) { const g = out(t / .4), v = out((t - .4) / 1.4); ui(lerp(-2.2, 2.6, g) - 3.6 * v, 0, 1.4 * sin(PI * clamp((t - .4) / 1.2))); streak2(0, S.m.x - .4, 0, .8, .8, auraColor()); ong(3.0 + 1.6 * v, { st: "stun", rot: t > .4, pen: [1, 1, 1], z: 2.2 * sin(PI * v), flipOver: -1.0 * sin(PI * v) }); if (past(.4)) { emitFx("outOfInk", { x: 3.0, y: 0 }); finisher(2.4, -.4, 1.2, 1.5, C.gold); sound("shockwave", 1, .8); } if (t > .4 && random() < .8) particles(3 + rnd(2), rnd(2), 2 + rnd(1), rnd(5), rnd(5), 3 * random(), random() < .5 ? C.cream : ASH, .3, 1.4, -6); orbitCam("g", [1.6 + v, 0, 1.3], -.45 - .35 * v, 6.8 + v, 1.2 + v, 60, { lia: .12, sharpness: .04 }); return; }
            const v = t - 2.4; if (past(2.45)) sound("shockwave", .5, 1.3); ong(3.0, { st: "still", rot: true, sit: true, pen: [1, 1, 1], spin2: PI + .3 }); if (random() < .5 - .05 * v) particles(3 + rnd(3), rnd(3), 2 + rnd(1), rnd(.3), rnd(.3), -.5, ASH, .3, 2.6, 0, 0); glow(3.0, 0, .5, 2.2, FIRE, .3);
            const dodge_ = v > 4.6 ? ease((v - 4.6) / .8) : 0; catAt(-1.2, -.2, 0, PH - 1.1 * dodge_, v < 1.6 ? { st: "walk", p: POSE.flaunt } : { st: "sit", p: { eye: v > 3.4 && v < 4.6 ? 1.2 : v > 6 ? .7 : 1, nod: v > 4.6 ? .2 : -.08, ear: v > 3.4 ? -.5 : .2, turn: -.3 * dodge_ } });
            if (v < 2.8) cam2("h", [-2.6 - .2 * v, -5.4, 2.2], [1.2, 0, .9], 52, { sharpness: .18 }); else if (v < 4.6) cam2("i", [-.6, -1.9, 1.6], [2.0, -.1, 1.4], 42, { sharpness: .5 }); else if (v < 6.6) cam2("j", [1.2, -2.6, 1.1], [-1.2, -.2, 1.0], 38, { sharpness: .55 }); else orbitCam("l", [.6, 0, 1.0], -.5 + .12 * (v - 6.6), 6.4 + 1.0 * (v - 6.6), 1.8 + .7 * (v - 6.6), 52, { lia: 1.2, sharpness: .12 });
          },
        ],
      });
      function easeIn(u) { return clamp(u) ** 2.4; }
    },
  });

  /* ============================================================ The Clay Trial
     ten clay figures step up in turn, each round changing a few faces: Rat, Ox → Tiger, Dragon → Snake, Horse → Goat, Monkey, Rooster → Dog, then yourself snoring.
     Finisher: keep eyes open through the snoring, slap yourself awake, speak up instead of ramming; the figure cracks, the two lie down to sleep. */
  R.addFoe("trial", {
    timer: { R: .9, H: 1.3, Z: 0, X: 2.0, M: 2.0, far_: 5.0, aura: 2.4, nz: 1.8, cast: "mask_2" },
    hoi: [
      { id: "trial_row", phase: 1, color_: .17, beat2: [L("LÁCH!", 1.8, 1.0, 1.3, { missCost: .08 }), ROLL(.5), COMBO("ỦI TỚI!")] },
      { id: "trial_cam2", phase: 1, color_: .17, beat2: [JUMP(1.7), ROLL(.5), KNOCK_UP, SLAM2] },
      { id: "trial_wagon", phase: 2, color_: .16, beat2: [JUMP(1.7), K("CHẶN XE!", .5, 1.0, 2.3, [[.3, 3, 2], [.8, 3, 2]], { contact: [[0, .26, .5]], missCost: .2 })] },
      { id: "trial_granny", phase: 2, color_: .17, beat2: [COUNTER(1.6), JUMP(.35), J("GẠT CÁNH!", .35, .9, .8, [[.05, 2, 1]], { missCost: .12 }), CHAPTERS("NÉM ĐẤT!")] },
      { id: "trial_snapNow2", phase: 3, color_: .19, beat2: [ROLL(1.8), HOLD(.6), CHARGE] },
    ],
    finale: [CHARGE2(3.0, .5), ATTACKS("J", "MỞ MẮT!", .8, 1.0, [[.1, 1, 1]]), CK("L", "LẠI GẦN NÓ!", .6, 1.0, 1.6, [[.4, 1, 1]]), CK("K", "NÓI HẾT RA!", 1.0, 1.3, 11.0, [[.4, 3, 2], [2.2, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "LÁCH!": "DODGE!", "LĂN!": "ROLL!", "ỦI TỚI!": "RAM IN!", "CHẶN XE!": "STOP THE CART!", "GẠT CÁNH!": "KNOCK THE WING ASIDE!", "NÉM ĐẤT!": "THROW CLAY!", "MỞ MẮT!": "EYES OPEN!", "LẠI GẦN NÓ!": "WALK UP TO IT!", "NÓI HẾT RA!": "SAY IT ALL!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, chain2, particle_, returnShot, bell, hold2, parry, dashX, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, column, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, flowerRain, cast,
        C, K: ORANGE, quad, burst, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, POSE } = S;
      const { beatStep, tumble, ui, noodle, sleep, wrapUp } = common(S);
      const EARTH = [.70, .40, .28], EARTH3 = [.84, .54, .38], GOLD = [1, .78, .48];
      /** place the standing clay figure. shape_: 0 Rat … 9 Dog, 10 Pig; shatter: crumbles into a pile of earth */
      const soil_ = (x, shape_, o = {}) => slam(x, { ...o, b: { shape_, filmShape: undefined, shatter: o.shatter || 0 } });
      /** the old figure crumbles, the new one pushes up: k 0→1 */
      const dual2 = (x, old_, fresh, k) => { soil_(x, k < .5 ? old_ : fresh, { st: "resting", shatter: k < .5 ? k * 2 : 2 - k * 2 }); };
      /** its own projectiles: each figure throws its own thing */
      const throwAttack = (style_, ...a) => { const d = S.Ka(), c = d.cast; d.cast = style_; cast(...a); d.cast = c; };
      /** ring of snoring, flying Z's */
      const zz = (x, y, z) => { if (random() < .25) particles(x + rnd(.3), y, z, -1.2, rnd(.3), 1.0, C.cream, .3, 1.4, 0, 0); };

      return wrapUp({
        out_: w => { const u = ease(w / 2.0); soil_(4.2, 0, { st: w > 2.1 ? "gam" : "resting", shatter: 1 - u }); if (random() < .5 && w < 2) burst(4.2 + rnd(1), rnd(1), .2, 4, EARTH, { v: 3, s: .24, l: .6, g: -7 }); if (past(3.0)) { emitFx("rise1", { i: 0 }); sound("stoneImpact", .9, .9); } },

        hoi: {
          trial_row: [
            // the Rat figure burrows underground and pops up behind
            beatStep((u, q) => { if (past(.2)) emitFx("announce", { kind_: "sealed" }); const burrow = clamp(u * 1.6); soil_(lerp(3.6, -5.2, u > .65 ? 1 : 0), 0, { st: "burrow2", hide: u > .65 ? 1 - q : burrow, kind_: "fan", k: q, a: u > .65 ? PH : -PH }); if (u > .3 && u < .9) { const x = lerp(3.6, -5.2, (u - .3) / .6); burst(x, 1.4 * sin(PI * (u - .3) / .6), .1, 4, EARTH, { v: 3, s: .3, l: .5, g: -8 }); } catAt(-2.6, 0, 0, PH, { p: { ...POSE.test_(.4 + .6 * q), turn: .5 * sin(u * 7) * (1 - q) } }); cam2("a", [1.4 - q, -4.4 + q, 2.6 - 1.4 * q], [-2.8, 0, .9], 56, { lia: .4, sharpness: .1, tiltAngle: -.06 * q }); },
              t => { const v = out(t / .3); catAt(-2.6 + .4 * v, -1.7 * v, .6 * sin(PI * clamp(t / .6)), PH, { p: { ...POSE.test_(.6), roll: -.6 * sin(PI * clamp(t / .6)) } }); soil_(lerp(-5.2, -1.6, out(t / .5)), 0, { st: "burrow2", kind_: "fan", k: 1, fired: true, a: PH, y: 0 }); if (past(.05)) { emitFx("out_", { kind_: "fan" }); sound("dodge", 1, .8); burst(-4.8, 0, .2, 30, EARTH, { v: 7, s: .28, l: .7, g: -9 }); } cam2("b", [-.4, -4.8, 1.2], [-3.0, -.4, 1.0], 58, { lia: .15, sharpness: .1 }); },
              t => { soil_(-5.2, 0, { st: "burrow2", kind_: "fan", k: 1, fired: true, a: PH }); gold2(1.0, -.4); flyAtCam(1.0, -.4); }),
            // switches to the Ox figure charging straight, the pig curls and rolls diagonally
            beatStep((u, q) => { if (u < .7) dual2(4.4, 0, 1, u / .7); else soil_(4.4, 1, { st: "ram2", kind_: "charge", k: (u - .7) / .3 * .5 + .5 * q }); if (past(.2)) emitFx("rise1", { i: 1, x: 4.4, y: 0 }); catAt(-2.6, 0, 0, PH, { p: POSE.test_(q) }); for (let i = 0; i < 6; i++) glow(3.4 - i * 1.2, 0, .1, 1.0, [1, .4, .26], .25 * q); cam2("c", [-5.6, -1.8, .7], [2.0, 0, 1.4], 54 - 6 * q, { lia: .4, sharpness: .12 }); },
              t => { const x = lerp(4.4, -8, clamp(t / .7)); soil_(x, 1, { st: "ram2", kind_: "charge", k: 1, fired: true }); streak2(1, x + .6, 0, .9, 1.0, EARTH3); const v = clamp(t / .6); tumble(lerp(-2.6, -.4, out(v)), -1.9 * sin(PI * v), v); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("stoneImpact", 1, 1.1); } if (random() < .6 && x > -7) burst(x + 1, rnd(.6), .1, 3, EARTH, { v: 3, s: .24, l: .5 }); cam2("d", [-3.4, -5.4, .9], [-1.2, -.6, 1.1], 60, { lia: .12, sharpness: .06 }); },
              t => { soil_(lerp(4.4, -1.6, out(t / .3)), 1, { st: "ram2", kind_: "charge", k: 1, fired: true }); gold2(-7, -.4); flyAtCam(-7, -.4); }),
            chain2({ slot_: () => soil_(3.0, 1, { st: "dazed" }) })],

          trial_cam2: [
            // the Tiger figure slams the ground
            dodge("jump", { cam2: u => cam2("a", [-4.0, -4.8 + u, .5], [3.0, 0, 2.2], 60, { sharpness: .08, tiltAngle: .07 }), cast: u => { if (u < .6) dual2(3.6, 1, 2, u / .6); else soil_(3.6, 2, { st: "groundSlam", kind_: "bash", k: (u - .6) / .4 }); if (past(.2)) emitFx("raise2", { i: 2, x: 3.6, y: 0 }); }, darkness: q => { soil_(3.6, 2, { st: "groundSlam", kind_: "bash", k: 1, fired: q > .4, z: 2.4 * sin(PI * clamp(q / .45)) }); if (q > .45) wavePh(3.6, 0, lerp(1, 7.4, (q - .45) / .55)); if (past(.6)) { sound("stoneImpact", 1, .6); ORANGE.sh = max(ORANGE.sh, .9); burst(3.6, 0, .3, 40, EARTH, { v: 8, s: .3, l: .8, g: -9 }); } }, past: T => { soil_(3.6, 2, { st: "groundSlam", kind_: "bash", k: 1, fired: true }); wavePh(3.6, 0, 7.4 + 10 * T); if (past(0)) emitFx("out_", { kind_: "bash" }); } }),
            // the Dragon figure pulls clouds, rain drops fall
            beatStep((u, q) => { if (u < .6) dual2(3.8, 2, 3, u / .6); else soil_(3.8, 3, { st: "pullCloud", kind_: "rain", k: (u - .6) / .4 }); if (past(.2)) emitFx("rung3", { i: 3, x: 3.8, y: 0 }); catAt(-2.8, 0, 0, PH, { p: POSE.test_(q) }); for (let i = 0; i < 14; i++) if (u > .4) particles(-2.8 + rnd(3), rnd(2.4), 6 + rnd(.8), 0, 0, 0, [.34, .34, .46], 1.1, .2, 0, 0); for (let i = 0; i < 4; i++) S.A.h.push({ id: 750 + i, k: "mixHash", src: "rain", x: [-2.8, -1.2, -4.4, -3][i], y: [0, .7, .4, -1.2][i], r: 1.3, t: clamp(.1 + .3 * u + .55 * q * q - .05 * i, .02, .96), T: 1 }); cam2("b", [-6.6, -4.4, 1.0 + .6 * q], [-1.8, 0, 2.8 - 1.4 * q], 62, { lia: .4, sharpness: .05 }); },
              t => { soil_(3.8, 3, { st: "tired" }); const v = clamp(t / .6); tumble(lerp(-2.8, -.2, out(v)), -.5 * sin(PI * v), v); if (past(.1)) { emitFx("out_", { kind_: "rain" }); sound("shockwave", .7, 1.4); for (const [x, y] of [[-2.8, 0], [-1.2, .7], [-4.4, .4], [-3, -1.2]]) { column(x, y, .7, 2.6, .8, C.water); burst(x, y, .2, 16, [.6, .8, 1], { v: 6, s: .18, l: .6, g: -10 }); } } cam2("c", [-3.0 + t, -4.6, .8], [-1.2, 0, .9], 56, { lia: .12, sharpness: .1 }); },
              t => { soil_(3.8, 3, { st: "gam" }); if (past(.3)) column(-2.8, 0, 1, 3, .9, C.water); gold2(-6.4, 0); flyAtCam(-6.4, 0); }),
            particle_({ x: 3.6, slot_: () => soil_(3.6, 3, { st: "tired" }) }), () => S.backdrop()],

          trial_wagon: [
            // the Snake figure spits venom in a line
            dodge("jump", { cam2: u => cam2("a", [-7.0 + u, -5.0, 5.2 - u], [-.8, 0, .4], 58, { sharpness: .04, tiltAngle: -.05 }), cast: u => { if (u < .6) dual2(4.0, 3, 4, u / .6); else soil_(4.0, 4, { st: "spitPoison", kind_: "cast", k: (u - .6) / .4 }); if (past(.2)) emitFx("line4", { i: 4, x: 4.0, y: 0 }); for (let i = 0; i < 5; i++) if (u > .5 + .08 * i) S.A.h.push({ id: 760 + i, k: "routeOf", src: "portrait", x: 3.2, y: 0, a: -PH + (i - 2) * .34, r: 13, w: .65, t: u, T: 1 }); }, darkness: q => { soil_(4.0, 4, { st: "spitPoison", kind_: "cast", k: 1 }); for (let i = 0; i < 5; i++) { const a = -PH + (i - 2) * .34, x = 3.2 + sin(a) * 9 * q * q, y = -cos(a) * 9 * q * q; beam(3.2, 0, .3, x, y, .3, .14, [.55, .9, .3]); } }, past: T => { soil_(4.0, 4, { st: "spitPoison", kind_: "cast", k: 1, fired: true }); if (T < .4) for (let i = 0; i < 5; i++) { const a = -PH + (i - 2) * .34; beam(3.2, 0, .3, 3.2 + sin(a) * 13, -cos(a) * 13, .3, .2 * (1 - T / .4), [.55, .9, .3]); } if (past(0)) { emitFx("out_", { kind_: "cast" }); sound("spitFire", .7, 1.6); } } }),
            // the Horse figure backs its cart: charges rear first, stand still to meet it and ram back
            beatStep((u, q) => { if (u < .5) dual2(3.6, 4, 5, u / .5); else { const g = (u - .5) * 2; soil_(3.6 + 2.0 * g + .1 * q, 5, { st: "backCart", kind_: "charge", k: g, a: PH, spd: 3 }); } if (past(.2)) emitFx("go5", { i: 5, x: 3.6, y: 0 }); if (random() < q) burst(6, rnd(.8), .1, 4, EARTH, { v: 4, s: .28, l: .5 }); ui(-2.6 - .5 * q, 0); aura(-2.6, 0, -.1, 1.4 + q, auraColor(), .3 + .6 * q); windup(); cam2("b", [-4.8 + .6 * q, -2.4, .5], [2.2, 0, 1.5], 58 - 8 * q, { lia: .35, sharpness: .12, tiltAngle: .06 * q }); },
              t => { const x = lerp(5.7, 1.2, clamp(t / .3) ** 2), flipAnim = t > .8, v = out((t - .8) / 1.0); soil_(flipAnim ? 1.6 + 3.4 * v : max(x, 1.6 - .5 * clamp((t - .3) / .5)), 5, { st: flipAnim ? "stun" : "backCart", kind_: "charge", k: 1, fired: true, a: flipAnim ? PH - 4 * v : PH, z: flipAnim ? 2 * sin(PI * v) : 0 }); ui(t < .3 ? lerp(-3.1, .2, (t / .3) ** 2) : flipAnim ? .2 + .8 * out((t - .8) * 5) - 1.2 * v : .2 + rnd(.04) - .5 * clamp((t - .3) / .5), 0); if (S.s.attack_ === 2) { heavyHit(.9, -.4, 1.1, auraColor(), 1.2); sound("stoneImpact", 1, .8); } if (t > .3 && t < .8 && random() < .8) burst(.8, rnd(.4), .2, 4, GOLD, { v: 6, s: .16, l: .3, g: -8 }); if (past(.8)) { sound("shockwave", .9, 1); burst(1.4, 0, 1.0, 36, EARTH3, { v: 9, s: .26, l: .8, g: -9 }); } orbitCam("c", [1.4 + v, 0, 1.2], -.55 - .3 * t, 6.0, 1.0, 58, { lia: .15, sharpness: .08 }); },
              t => { soil_(lerp(5.7, -1.0, out(t / .4)), 5, { st: "backCart", kind_: "charge", k: 1, fired: true, a: PH }); gold2(-7, 0); flyAtCam(-7, 0); })],

          trial_granny: [
            // the Monkey figure throws masks
            returnShot(0, { rooster2: (x, u) => { if (u < .6) dual2(x, 5, 7, u / .6); else soil_(x, 7, { st: "anchorFace", kind_: "cast", k: (u - .6) / .4 }); if (past(.2)) emitFx("rise7", { i: 7, x, y: 0 }); }, throwAttack: x => soil_(x, 7, { st: "anchorFace", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .8, 1.6); } }),
            // the Goat figure blocks the bridge: ring wave
            dodge("jump", { cam2: u => cam2("m", [-1.0 - 2 * u, -5.8, 1.0], [3.0, 0, 1.4], 60, { sharpness: .08 }), cast: u => { if (u < .6) dual2(3.6, 7, 6, u / .6); else soil_(3.6, 6, { st: "bridgeBlock", kind_: "wavePh", k: (u - .6) / .4 }); if (past(.2)) emitFx("rise6", { i: 6, x: 3.6, y: 0 }); }, darkness: q => { soil_(3.6, 6, { st: "bridgeBlock", kind_: "wavePh", k: 1 }); wavePh(3.6, 0, lerp(1, 7.4, q)); }, past: T => { soil_(3.6, 6, { st: "bridgeBlock", kind_: "wavePh", k: 1, fired: true }); wavePh(3.6, 0, 7.4 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("perfect2", .8, .6); } } }),
            // the Rooster figure fans its wings
            parry(0, { darkness: (x, u) => { soil_(x, u < .5 ? 6 : 8, { st: "resting", shatter: u < .5 ? u * 2 : 2 - u * 2, spd: 3 }); if (past(.05)) emitFx("raise8", { i: 8, x, y: 0 }); }, firefly: (x, i, k, fired) => soil_(x, 8, { st: "wingSweep", kind_: "fan", k, fired, s: 1, z: .5 * k }), rage: () => { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .9); burst(1, -.5, 1.2, 24, EARTH3, { v: 9, s: .2, l: .6, g: -6 }); } }),
            bell({ slot_: (x, q) => { soil_(x, 8, { st: "dazed" }); if (q < 1) { glow(-4.0, -1.45, 1.5, .8 + 2 * q, EARTH, .9); quad(2, -4.0, -1.45, 1.5, .3, .6 + 1.6 * q, .06, EARTH3, .9); } } })],

          trial_snapNow2: [
            // the Dog figure barks: the sound becomes rings of earth flying over
            beatStep((u, q) => { if (u < .6) dual2(3.8, 8, 9, u / .6); else soil_(3.8, 9, { st: "bark", kind_: "cast", k: (u - .6) / .4 }); if (past(.2)) emitFx("rung9", { i: 9, x: 3.8, y: 0 }); catAt(-3.0, 0, 0, PH, { p: { ...POSE.test_(q), ear: -.4 } }); for (let i = 0; i < 3; i++) if (!S.s.cast) throwAttack("sound", lerp(2.6, -1.4 - i * .2, q) + i * 1.0, (i - 1) * 1.1 * q, 1.2, -PH, false, 1.4); cam2("a", [-5.6, -1.6 - q, .8], [2.0, 0, 1.6], 56, { lia: .4, sharpness: .1 }); },
              t => { soil_(3.8, 9, { st: "bark", kind_: "cast", k: 1, fired: true }); const v = clamp(t / .65); tumble(lerp(-3.0, -.6, out(v)), -1.5 * sin(PI * v), v); for (let i = 0; i < 3; i++) if (t < .8) throwAttack("sound", -1.4 - i * .2 + i - 14 * t, (i - 1) * 1.1, 1.2, -PH, false, 1.4); if (past(0)) { emitFx("out_", { kind_: "cast" }); sound("cry", .9, 1.2); } cam2("b", [-4.8, -5.2, 1.0], [-1.2, -.3, 1.1], 58, { lia: .12, sharpness: .08 }); },
              t => { soil_(3.8, 9, { st: "bark", kind_: "cast", k: 1, fired: true }); throwAttack("sound", -3.0 - 8 * max(0, t - .3), 0, 1.2, -PH, false, 2); gold2(-6.6, 0); flyAtCam(-6.6, 0); }),
            // the last figure is yourself, snoring loud: cling to the ground and stay awake
            hold2({ mx: -2.6, tx: 0, Rm: 8.8, p: { ...POSE.kneel, eye: .4 }, boss: u => { if (u < .5) dual2(3.4, 9, 10, u * 2); else { soil_(3.4, 10, { st: "snapNow2", kind_: "wind", k: (u - .5) * 2 }); zz(3.0, -.4, 3.4); } if (past(.2)) { emitFx("rise10", { i: 10, x: 3.4, y: 0 }); sound("appear", .6, .5); } },
              squash2: q => { soil_(3.4, 10, { st: "snapNow2", kind_: "wind", k: 1, fired: true }); zz(3.0, -.4, 3.4); for (let i = 0; i < 3; i++) particles(2 - 7 * random(), rnd(2), .3 + 2.6 * random(), -11, rnd(1), rnd(.6), EARTH3, .2, .35, 0, 0); noodle(1.0 - .8 * q); },
              shatter: u => { soil_(3.4, 10, { st: "stun", flipOver: -.5 * sin(PI * u) }); if (past(.12)) { emitFx("wake"); sound("perfect2", 1, 1); } } }),
            dashX()],
        },

        finale: [
          // 1. the Pig figure's snoring drags the eyelids down: force them open
          () => { const s = S.s, q = s.fail2 ? 0 : s.cast ? 0 : s.q; const boss = () => soil_(2.6, 10, { st: "snapNow2", kind_: "wind", k: 1, fired: true }); if (s.fail2) { missed(boss, -6); return; } boss(); zz(2.2, -.4, 3.2); if (random() < .5) particles(1 - 4 * random(), rnd(1.6), .3 + 2 * random(), -5, rnd(.6), rnd(.3), EARTH3, .18, .5, 0, 0);
            catAt(-2.0, 0, 0, PH, { p: { ...POSE.kneel, pitch: .5, eye: .25 + .8 * q, nod: .35 - .45 * q, ear: -.4 + .6 * q } }); noodle(min(1.15, (s.cast ? ease(s.t / 2) : 1) * 1.15) - .7 * q); if (s.k.held) glow(-1.6, -.2, 1.1, .8 + 1.6 * q, auraColor(), .4 * q);
            cam2("a", [-4.6 + .6 * q, -2.0, 1.3], [1.4, 0, 1.7], 52, { lia: .5, sharpness: .18, tiltAngle: .08 * sin(S.t * 1.3) * (1 - q) }); },
          // 2. slap your own face, shake your head hard
          () => { const s = S.s, p = s.cast ? 0 : s.slot_ ? s.k.pos : 1; const boss = () => soil_(2.6, 10, { st: "resting" }); if (s.fail2) { missed(boss, -6); return; } boss(); zz(2.2, -.4, 3.2); catAt(-2.0, 0, .25 * max(0, sin(S.t * 14)) * (s.slot_ && !s.cast ? 1 : 0), PH, { p: { ...POSE.kneel, pitch: .3, eye: .3 + p, nod: -.1, roll: .35 * sin(S.t * 26) * (s.isHit ? 0 : 1) * (s.cast ? 0 : 1), turn: .4 * sin(S.t * 26) * (1 - p) } }); noodle(s.isHit ? max(0, .4 - s.t * 2) : 1.1 - .7 * p); if (s.slot_ && !s.cast && random() < .4) burst(-1.4, -.3, 1.4, 3, C.cream, { v: 4, s: .12, l: .3 }); if (s.isHit && past(.1)) { emitFx("wake"); sound("perfect2", 1, 1.3); }
            cam2("b", [.6 - .8 * p, -3.0 + .4 * p, 1.4], [-2.0, 0, 1.1], 46 - 6 * p, { lia: .3, sharpness: .4 }); },
          // 3. no more ramming: walk step by step up to your own figure
          () => { const s = S.s, boss = () => soil_(2.6, 10, { st: "tired" }); if (s.slot_) { boss(); catAt(-2.0, 0, 0, PH, { p: POSE.flaunt }); cam2("c", [-4.8, -1.4, 1.0], [2.0, 0, 1.6], 52, { lia: .5, sharpness: .15 }); return; } if (s.fail2) { missed(boss, -6); return; }
            const g = ease(s.t / 1.3); boss(); catAt(lerp(-2.0, .4, g), 0, 0, PH, { st: "walk", spd: s.t < 1.3 ? 1.6 : 0 }); if (past(.4)) sound("stomp", .3, 1.4); if (past(.8)) sound("stomp", .3, 1.4); cam2("d", [lerp(-4.4, -2.4, g), -3.4, .7], [1.6, 0, 1.4], 50, { lia: .4, sharpness: .2 }); },
          // 4. say it all: two walk through the gate; the earthen figure crumbles, the pig lies beside the pile and truly sleeps
          () => { const s = S.s, boss = () => soil_(2.6, 10, { st: "resting" }); if (s.slot_) { boss(); catAt(.4, 0, 0, PH, { st: "sit", p: { nod: -.1 * s.q, eye: .4 + .6 * s.q, mouth: .3 * s.q, ear: .2 } }); aura(.4, 0, -.1, .8 + .8 * s.q, auraColor(), .5 * s.q); glow(1.4, 0, 1.6, 1 + 2 * s.q, GOLD, .5 * s.q); cam2("e", [1.6 - .4 * s.q, -3.0, 1.2], [1.2, 0, 1.4 + .2 * s.q], 46 - 6 * s.q, { lia: .6, sharpness: .45 }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < 2.2) { const run = t > .4; soil_(2.6 + (run ? rnd(.05) * min(1, t - .4) : 0), 10, { st: "resting", bowHead: .3 }); catAt(.4, 0, 0, PH, { st: "sit", p: { nod: -.2, eye: 1.15, mouth: .25 + .25 * sin(S.t * 13), ear: .5 } }); if (past(.4)) { finisher(1.4, 0, 1.6, .9, GOLD); sound("stoneImpact", .8, .6); } for (let i = 0; i < 2; i++) { const v = clamp((t - .5 - .35 * i) / 1.4); if (v > 0 && v < 1) glow(1.0 + 2.6 * i + 1.2 * v, 1.6 + 3 * v, 2.6 + .4 * sin(v * 9), 1.4 * sin(PI * v), i ? [.62, .42, .50] : [.60, .76, 1], .85); } orbitCam("f", [1.5, 0, 1.6], -.55 + .25 * t, 5.0, 1.3, 50, { lia: .3, sharpness: .2 }); return; }
            const v = t - 2.2, out_2 = clamp((v - .4) / 2.2);
            if (v < 3.4) { soil_(2.6, 10, { st: "still", shatter: out_2 * .92 }); if (past(2.6)) { sound("stoneImpact", .9, .5); } if (out_2 > 0 && out_2 < 1 && random() < .8) burst(2.6 + rnd(.8), rnd(.8), 2.2 * (1 - out_2) + .3, 4, EARTH, { v: 3, s: .26, l: .8, g: -8 }); catAt(.4, 0, 0, PH, { st: "sit", p: { nod: .04, eye: 1 - .4 * ease(v / 3), ear: -.2 } }); cam2("g", [-1.4 - .2 * v, -4.6, 1.5], [1.8, 0, 1.2], 50, { sharpness: .25 }); return; }
            const w = v - 3.4; soil_(2.6, 10, { st: "still", shatter: .92 }); glow(2.6, 0, .4, 3.2, GOLD, .3 + .05 * sin(S.t * 3)); S.A.dummies.push({ x: 4.6, y: -1.4, t: 1 }, { x: 5.4, y: .2, t: 1 });
            if (w < 1.4) catAt(lerp(.4, 1.0, ease(w)), -.2, 0, PH, { st: "sit", p: { nod: .5 * ease(w / 1.4), eye: .5 - .45 * ease(w / 1.4), mouth: sin(PI * clamp(w / 1.2)), ear: -.4 } }); else sleep(1.0, -.2);
            if (w > 1.4) { noodle(0); zz(1.4, -.4, 1.2); } if (past(2.2 + 3.4 + 1.5)) sound("missed", .3, .4); if (w > 3 && random() < .2) flowerRain(1.4, -.2, 1, C.gold);
            if (w < 2.6) cam2("h", [-1.8, -3.4, 1.1], [1.6, -.1, .8], 44, { sharpness: .4 }); else orbitCam("l", [1.6, -.1, .7], -.6 - .1 * (w - 2.6), 4.4 + .8 * (w - 2.6), 1.5 + .8 * (w - 2.6), 52, { lia: 1.5, sharpness: .18 });
          },
        ],
      });
    },
  });
})(typeof self !== "undefined" ? self : this);
