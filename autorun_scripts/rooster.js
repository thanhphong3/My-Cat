/* Cinematic script for the Rooster (Dậu) chapter (as the Rooster: fights to the street's beat, spreads wings to block, pecks, shoots feathers, and a held-in crow). How to write: autorun_scripts/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, DODGE, JUMP, COMBO, COUNTER, CHAPTERS, SLAM2, CK, CHARGE2, ATTACKS } = R;
  const dodge_ = (label, enter, T = 1.3) => L(label, enter, 1.0, T, { missCost: .08 });

  /* ============================================================ Revolving Lantern
     rolling lantern → running shadows → tassel whip → lantern goes dark → four on-beat pecks jam the axle. Takedown: peck along the spinning lantern, jam the axle, pierce the paper, then the lantern turns slowly so every shadow gets its turn. */
  R.addFoe("spinningLantern", {
    timer: { R: 1.3, H: 1.45, Z: 0, X: 2.2, M: 1.5, far_: 5.6, aura: 2.6, nz: 1.8, cast: "ember" },
    hoi: [
      { id: "spinningLantern_tumble", phase: 1, color_: .16, beat2: [DODGE(1.6, "XOÈ CÁNH!"), COMBO("MỔ LIÊN HỒI!")] },
      { id: "spinningLantern_shadow_", phase: 1, color_: .17, beat2: [JUMP(1.7), JUMP(.3), CHAPTERS("PHÓNG LÔNG!")] },
      { id: "spinningLantern_tassel", phase: 2, color_: .17, beat2: [dodge_("XOÈ CÁNH!", 1.6, .8), dodge_("XOÈ CÁNH!", .1, .8), J("MỔ TRẢ!", .3, .85, 1.9, [[.2, 2, 1], [.55, 4, 2]])] },
      { id: "spinningLantern_hideAll2", phase: 2, color_: .16, beat2: [dodge_("VÀO VÒNG SÁNG!", 2.0, 1.5), COUNTER(.6), CHAPTERS("PHÓNG LÔNG!")] },
      { id: "spinningLantern_beat2", phase: 3, color_: .19, beat2: [J("TÍCH!", 1.8, .95, .5, [[.1, 1, 1]]), J("TẮC!", .12, .6, .5, [[.1, 1, 1]]), J("TÍCH!", .12, .6, .5, [[.1, 1, 1]]), J("TẮC!", .12, .6, 1.2, [[.1, 2, 2]]), K("HẤT ĐỔ!", .4, .95, 2.6, [[.55, 6, 2]])] },
    ],
    finale: [ATTACKS("J", "MỔ THEO ĐÈN!", 2.2, .9, [[.1, 1, 1]]), CK("J", "ĐÚNG NHỊP!", .7, 1.0, 1.4, [[.15, 2, 2]]), CK("K", "XUYÊN GIẤY!", .7, 1.0, 1.6, [[.4, 3, 2]], { contact: [[0, .3, .5]] }), CK("L", "THẢ BÓNG ĐI!", .8, 1.1, 9.4, [[.5, 1, 1]])],
    en: { "XOÈ CÁNH!": "WING GUARD!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "MỔ TRẢ!": "PECK BACK!", "VÀO VÒNG SÁNG!": "INTO THE LIGHT!", "TÍCH!": "TICK!", "TẮC!": "TOCK!", "HẤT ĐỔ!": "TIP IT OVER!", "MỔ THEO ĐÈN!": "PECK WITH THE LANTERN!", "ĐÚNG NHỊP!": "ON THE BEAT!", "XUYÊN GIẤY!": "THROUGH THE PAPER!", "THẢ BÓNG ĐI!": "LET THE SHADOWS WALK!" },

    scene: S => {
      const { slam, emitFx, cry, cast, dodge, chain2, returnShot, bell, missed, cam2, orbitCam, catAt, catRoll, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher,
        C, K: ORANGE, KK, quad, burst, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const FIRE = [1, .60, .22], INK = [.45, .14, .12];
      /** place the lantern; v: spin speed of the shadows on the paper */
      const lamp = (x, o = {}) => slam(x, { ...o, b: { spinSpeed: o.v ?? 2.5, spinRate: o.v ?? 2.5, hide: 0, bowHead: 0 } });
      /** the beat ring under the rooster's feet, closing by q */
      const beat2 = (x, y, q) => { quad(1, x, y, .1, 2.6 - 1.6 * q, 2.6 - 1.6 * q, .05, C.gold, .8, true); quad(1, x, y, .1, 1, 1, .05, C.cream, .6, true); };
      /** a black shadow running on the ground along a ray from the lantern's foot */
      const shadow_ = (x, a, r0, r1, k = 1) => { beam(x + cos(a) * r0, sin(a) * r0, .08, x + cos(a) * r1, sin(a) * r1, .08, .22 * k, INK); glow(x + cos(a) * r1, sin(a) * r1, .4, 1.2 * k, FIRE, .6); };
      const setPhase = (x, y, r = 1.8) => { S.A.h.push({ k: "sealed", x, y, r, t: 1, T: 1, tangled: true }); glow(x, y, 2.6, 3.2, C.gem, .35); beam(x, y, 6, x, y, 0, .06, C.gem); };
      const long = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) particles(x + rnd(.4), y + rnd(.4), z + rnd(.4), rnd(2.5), rnd(2.5), 1.4, i % 2 ? [1, .66, .26] : [.80, .36, .16], .2, .9, -3); };

      const tumble = { cast: u => { lamp(4.8, { st: "tumble", kind_: "charge", k: u, v: 2 + 12 * u }); if (past(.2)) emitFx("announce", { kind_: "charge" }); if (u > .5) ORANGE.sh = max(ORANGE.sh, .1); }, darkness: q => { const x = lerp(4.8, -2.4, q ** 1.3); lamp(x, { st: "tumble", kind_: "charge", k: 1, fired: q > .03, v: 14 }); for (let i = 0; i < 3; i++) particles(x + 1.2, rnd(.9), .2, 4 + rnd(2), rnd(2), 2, FIRE, .18, .5, -8); }, past: T => { lamp(-2.4 - 15 * T, { st: "tumble", kind_: "charge", k: 1, fired: true, v: 14, y: .7 * T }); streak2(1, -2.4 - 15 * T, 0, 1, .8, FIRE); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", 1, .7); long(-4, 0, 1, 10); } } };

      /** jump over the shadows: first time they fan out in six rays, next time the rays turn diagonally */
      const jumpShadow = k => dodge("jump", { cast: u => { lamp(3.6, { st: "shadow_", kind_: "sharpness", k: u, v: 3 + 7 * u }); if (past(.2)) emitFx("announce", { kind_: "sharpness" }); for (let i = 0; i < 6; i++) shadow_(3.6, i * TAU / 6 + k * .5, 1.4, 1.4 + 1.8 * u, .5); },
        darkness: q => { lamp(3.6, { st: "shadow_", kind_: "sharpness", k: 1, v: 10 }); for (let i = 0; i < 6; i++) shadow_(3.6, i * TAU / 6 + k * (.5 + .8 * (1 - q)), 1.4, lerp(3, 9, q)); },
        past: T => { lamp(3.6, { st: "shadow_", kind_: "sharpness", k: 1, fired: true, v: 10 }); for (let i = 0; i < 6; i++) shadow_(3.6, i * TAU / 6 + k * .5 + k * T * 2, 1.4 + 12 * T, 9 + 12 * T); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); sound("sweep", .9, 1.2 + .3 * k); } } });

      /** tassel whip: the tassels sweep round, i = 0 from the right, i = 1 from the left; the rooster spreads wings and takes it */
      const tassel = i => () => {
        const s = S.s, x = 1.8, xm = -1.2, side = i ? -1 : 1;
        const thread = a => { for (let j = 0; j < 3; j++) { const g = a - side * j * .16, ex = x + cos(g) * 3.4, ey = sin(g) * 3.4; beam(x, 0, 2.3, ex, ey, 1.0, .07 - .015 * j, C.do); glow(ex, ey, 1.0, .9, C.gold, .8); } };
        const boss = o => lamp(x, { st: "tassel", kind_: "fan", k: 1, v: 12, ...o });
        const cam = () => cam2("t" + i, [xm - 2.6, side * 4.0, i ? 2.6 : 1.0], [.6, 0, 1.3], 58, { lia: .3, sharpness: .08, tiltAngle: side * .07 });
        if (s.slot_) { const q = s.cast ? 0 : s.q; boss({ s: side, k: s.cast ? s.t / s.beat.enter : 1 }); if (!i && past(.2)) emitFx("announce", { kind_: "fan" }); thread(PI + side * (2.6 - 2.3 * q)); catAt(xm, 0, 0, PH, { p: S.POSE.test_(q) }); beat2(xm, 0, q); cam(); return; }
        if (s.fail2) { missed(() => { boss({ fired: true }); thread(PI); }, -7); return; }
        boss({ fired: true, s: side }); thread(PI + side * (.3 - .5 * sin(PI * clamp(s.t / .5)) + max(0, s.t - .3) * 6)); catAt(xm - .5 * out(s.t * 5), 0, 0, PH, { p: S.POSE.guard2 });
        if (past(0)) { prev2(xm + .6, 0, 1, C.gold, 1.1); long(xm, 0, 1.2, 8); sound("dodge", 1, 1.2); hoop(xm, 0, 1, 4, 1, .5, C.gold); } cam();
      };

      /** four tick-tock beats: the rooster pecks around the lantern, the fourth peck jams the axle */
      const charge_ = i => () => {
        const s = S.s, x = 3.0, g = [-.5, .6, -1.1, 1.2][i], previous = [-1.0, -.5, .6, -1.1][i], P = a => [x - cos(a) * 2.1, sin(a) * 2.1];
        const boss = () => lamp(x, { st: "resting", v: 9 - 2 * i, a: -PH + .1 * i });
        const cam = () => orbitCam("q" + i, [x - .8, 0, 1.5], [-1.2, -.4, -1.5, .1][i], 7.0 - .5 * i, [.9, 2.4, .6, 1.4][i], 56, { lia: .14, sharpness: .08, tiltAngle: (i % 2 ? -1 : 1) * .06 });
        const p = P(g), p0 = P(previous);
        if (s.slot_) { boss(); const u = s.cast ? ease(s.t / min(.5, s.beat.enter)) : 1; catAt(lerp(p0[0], p[0], u), lerp(p0[1], p[1], u), .8 * sin(PI * u), PH - g, { p: S.POSE.test_(1.2 * s.q) }); beat2(p[0], p[1], s.cast ? 0 : s.q); cam(); return; }
        if (s.fail2) { missed(boss, -7); return; }
        const u = sin(PI * clamp(s.t / .3)); catAt(lerp(p[0], x - 1.2, u * .6), lerp(p[1], 0, u * .6), .4 * u, PH - g, { p: { ...S.POSE.stomp, pitch: .66 + .6 * u, nod: .4 * u } });
        if (s.attack_ === 1) { prev2(x - cos(g) * 1.2, sin(g) * 1.2, 1.3, C.gold, 1); sound("stomp", 1, i % 2 ? 1.5 : 2); }
        if (s.attack_ === 2) { heavyHit(x - cos(g) * 1.2, sin(g) * 1.2, 1.3, C.gold, 1.2); sound("stun", 1, .9); burst(x, 0, 2.9, 40, C.gold, { v: 7, s: .2, l: .9 }); }
        if (i === 3) lamp(x, { st: "stun", v: 0, vat: .12 * sin(s.t * 40) * max(0, 1 - s.t) }); else boss(); cam();
      };

      return {
        out_: w => { const u = easeIn(w / .9); lamp(4.2, { st: w > 1.5 ? "gam" : "resting", z: 9 * (1 - u), v: w < 1.5 ? 1 + 3 * w : 12 }); if (w < .9) beam(4.2, 0, 14, 4.2, 0, 3 + 9 * (1 - u), .03, C.gold); if (past(2.6)) { hoop(4.2, 0, 1, 11, 2, .8, FIRE); sound("stoneImpact", 1, 1.1); } if (past(3.0)) sound("sweep", .6, .8); if (past(3.3)) sound("sweep", .7, 1.2); if (past(3.55)) { sound("sweep", .8, 1.6); cry(.8); } if (w > 1.5) for (let i = 0; i < 5; i++) shadow_(4.2, i * TAU / 5 + w * 3, 1.4, 4, .5); },

        hoi: {
          spinningLantern_tumble: [dodge("landscape", tumble), chain2({ x: 3.2, slot_: () => lamp(3.2, { st: "stun", v: .6, z: 0, vat: .25 }) })],
          spinningLantern_shadow_: [jumpShadow(1), jumpShadow(-1), bell({ slot_: x => lamp(x, { st: "dazed", v: 1 }), rage: H => { for (let i = 0; i < 9; i++) long(H[0], H[1], H[2], 4); } })],
          spinningLantern_tassel: [tassel(0), tassel(1), () => {
            const s = S.s, x = 1.8; if (s.slot_) { lamp(x, { st: "tired", v: .8 }); catAt(-1.7, 0, 0, PH, { p: S.POSE.test_(1.2 * s.q) }); beat2(-1.7, 0, s.cast ? 0 : s.q); windup(); cam2("m", [-4.6, -2.0, .5], [1.0, 0, 1.6], 56, { lia: .3, sharpness: .14 }); return; }
            if (s.fail2) { missed(() => lamp(x, { st: "gam", v: 12 }), -7); return; }
            const u = span_(s.t, 0, .2), d = s.t - .55; if (d < 0) { catAt(lerp(-1.7, x - 1.5, ease(u)), -.1, 1.7 * ease(u) + .15 * sin(s.t * 40), PH, { p: { ...S.POSE.swing, pitch: .7, nod: .5 * abs(sin(s.t * 18)) } }); lamp(x, { st: "dazed", v: 1 }); }
            else { lamp(x + 3 * out(d), { st: "stun", v: 3, flipOver: -.8 * sin(PI * clamp(d / 1.1)), z: 1.2 * sin(PI * clamp(d / .8)) }); catAt(x - 1.5 - 2.5 * out(d), -.1, 1.7 * (1 - span_(d, 0, .6)), PH, d < .6 ? { p: S.POSE.skin, spin: -TAU * ease(d / .6) } : { p: S.POSE.stomp }); }
            if (s.attack_ === 1) { prev2(x - 1, -.6, 2, C.gold, 1); long(x - 1.4, -.4, 2); } if (s.attack_ === 2) { heavyHit(x - .8, -.6, 1.8, FIRE, 1.3); sound("heavyImpact", 1, 1.1); } cam2("m2", [-3.6 - s.u, -4.4, 1.4], [1.6 + out(d), 0, 1.6], 58, { lia: .12, sharpness: .06, tiltAngle: .05 });
          }],
          spinningLantern_hideAll2: [() => {
            const s = S.s, boss = () => lamp(4.4, { st: "hideAll2", kind_: "sealed", k: 1, v: .3 });
            if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1, q = s.cast ? 0 : s.q; lamp(4.4, { st: "hideAll2", kind_: "sealed", k: u, v: 3 * (1 - u) }); if (past(.3)) { emitFx("announce", { kind_: "sealed" }); sound("appear", .8, .6); } KK.dimD = max(KK.dimD, .5 * u + .2 * q); if (u > .4) setPhase(-2.4, -2.6); catAt(-4, .8, 0, PH + .8 * q, { p: s.cast ? S.POSE.flaunt : S.POSE.test_(q) }); cam2("l", [-8.6, -.4 - 3 * u, 4.4 - q], [-1.4, -1, .8], 58, { lia: .4, sharpness: .05, tiltAngle: .07 * q }); return; }
            if (s.fail2) { missed(() => { boss(); KK.dimD = max(KK.dimD, .6); }, -8); return; }
            boss(); KK.dimD = max(KK.dimD, .75 * (1 - span_(s.t, .8, 1.4))); setPhase(-2.4, -2.6); const u = span_(s.t, 0, .45); catAt(lerp(-4, -2.4, out(u)), lerp(.8, -2.6, out(u)), 1.8 * sin(PI * u), PH + .8, u < 1 ? { p: S.POSE.soar } : { p: S.POSE.guard2 });
            if (past(.6)) { for (let i = 0; i < 40; i++) { const x = rnd(8), y = rnd(7); if (abs(x + 2.4) + abs(y + 2.6) > 3) particles(x, y, 6, 0, 0, -16, FIRE, .3, .45, 0); } sound("spitFire", 1, .7); ORANGE.sh = max(ORANGE.sh, .8); }
            cam2("l2", [-7.0 + s.t, -6.4, 2.6], [-1.6, -1.8, 1.0], 58, { lia: .15, sharpness: .05 });
          }, returnShot(1, { rooster2: (x, u) => { lamp(x, { st: "fire2", kind_: "cast", k: u, v: 4 + 6 * u }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + S.t * 5; glow(x + cos(a) * 2 * (1.3 - u), sin(a) * 2 * (1.3 - u), 1.6, .8, FIRE, .9); } }, throwAttack: x => lamp(x, { st: "fire2", kind_: "cast", k: 1, fired: true, v: 10 }), rage: () => emitFx("out_", { kind_: "cast" }) }),
            bell({ slot_: x => lamp(x, { st: "dazed", v: .5 }), rage: H => { for (let i = 0; i < 8; i++) slash(H[0], H[1], H[2], 1.7, i * .8, C.gold, 1, 1.1); sound("lotusBurst3", .6, 1.4); } })],
          spinningLantern_beat2: [charge_(0), charge_(1), charge_(2), charge_(3), () => {
            const s = S.s, x = 3.0; if (s.slot_) { lamp(x, { st: "stun", v: 0, vat: .06 * sin(S.t * 30) }); catAt(-3, 0, 0, PH, { p: S.POSE.test_(1.4 * s.q) }); windup(); cam2("n", [-6.0, -2.6, .5], [1.6, 0, 2.0], 58, { lia: .4, sharpness: .12, tiltAngle: -.07 * s.q }); return; }
            if (s.fail2) { missed(() => lamp(x, { st: "gam", v: 12 }), -7); return; }
            const u = span_(s.t, .1, .55), d = s.t - .55; catAt(lerp(-3, x - 1.4, ease(u)), -.1, 1.0 * sin(PI * u) + .3, PH, u < 1 ? { p: S.POSE.soar } : { p: d < .4 ? S.POSE.swing : S.POSE.stomp });
            lamp(x + 1.6 * out(d), { st: "stun", v: d > 0 ? 6 * max(0, 1 - d) : 0, z: max(0, 6.5 * sin(PI * clamp(d / 1.5))), flipOver: d > 0 ? -TAU * ease(d / 1.6) : 0 }); if (s.attack_ === 2) { heavyHit(x - .9, -.6, 1.2, FIRE, 1.45, true); sound("shockwave", .9, 1.2); } if (past(2.0)) { hoop(x + 1.6, 0, 1, 10, 2, .8, FIRE); burst(x + 1.6, 0, .5, 50, C.gold, { v: 10, s: .24, l: 1 }); sound("stoneImpact", 1, .9); }
            cam2("n2", [-4.8, -5.4 - s.u, .7], [x, 0, 1.6 + 2.6 * sin(PI * clamp(d / 1.5))], 62, { lia: .15, sharpness: .04, tiltAngle: .06 * (1 - s.u) });
          }],
        },

        finale: [
          // 1. the lantern spins fast, the street beat quickens: peck nonstop to keep up
          () => { const s = S.s, x = 2.4, p = s.fail2 ? 0 : s.cast ? .2 : clamp(s.k.pos), boss = () => lamp(x, { st: "tassel", kind_: "fan", k: 1, v: 6 + 12 * (1 - p), y: .15 * sin(S.t * 18) }); if (s.fail2) { missed(boss, -7); return; } boss();
            const u = s.cast ? ease(s.t / 1.5) : 1, beat = abs(sin(S.t * 10)); catAt(lerp(-5, x - 2.2, u), 0, s.cast ? 0 : .5 * beat, PH, u < 1 ? { st: "walk", spd: 7 } : { p: { ...S.POSE.stomp, pitch: .5 + .7 * beat, nod: .5 * beat } }); if (!s.cast) { if (random() < .3) { prev2(x - 1.2, -.6 + rnd(.5), 1.3 + rnd(.6), C.gold, .5); sound("stomp", .5, 1.4 + p); } long(x - 1.6, -.2, 1.2, 1); }
            for (let i = 0; i < 6; i++) shadow_(x, i * TAU / 6 + S.t * (3 - 2 * p), 1.5, 3 + 4 * (1 - p), .6); orbitCam("k1", [x - .8, 0, 1.5], -1.2 + .7 * p, 7.6 - 2 * p, 1.4, 58, { lia: .5, sharpness: .06, tiltAngle: .09 * sin(S.t * 3) * (1 - p) }); },
          // 2. one on-beat peck: the axle jams, the whole street freezes
          () => { const s = S.s, x = 2.4; if (s.slot_) { lamp(x, { st: "tassel", kind_: "fan", k: 1, v: 16 }); const u = s.cast ? 0 : s.q; catAt(x - 2.6, 0, .4 * u, PH, { p: S.POSE.test_(1.2 * u) }); beat2(x - 2.6, 0, u); KK.dimD = max(KK.dimD, .15 * u); cam2("k2", [x - 5.0, -2.2 + .6 * u, 1.2], [x, 0, 1.5], 50 - 8 * u, { lia: .4, sharpness: .2 }); return; }
            if (s.fail2) { missed(() => lamp(x, { st: "tassel", kind_: "fan", k: 1, fired: true, v: 16 }), -7); return; }
            const u = span_(s.t, 0, .15); catAt(lerp(x - 2.6, x - 1.4, ease(u)), -.1, .4 + .9 * u, PH, { p: { ...S.POSE.swing, pitch: .9, nod: .6 } }); lamp(x, { st: "stun", v: s.t < .15 ? 16 : 0, vat: .15 * sin(s.t * 45) * max(0, 1 - s.t) }); if (s.attack_ === 2) { finisher(x - 1.1, -.6, 1.9, 1.3, C.gold); sound("stun", 1, .7); for (let i = 1; i < 4; i++) quad(1, x, 0, 1.5, .5, 4 * i, .3 + .2 * i, C.gold, .8); }
            cam2("k3", [x - 4.2 - s.t, -3.8, 2.2], [x - .2, 0, 1.6], 52, { sharpness: .15, tiltAngle: -.06 }); },
          // 3. curl up and pierce through the paper
          () => { const s = S.s, x = 2.4; if (s.slot_) { lamp(x, { st: "dazed", v: 0 }); catAt(x - 4.4, 0, 0, PH, { p: S.POSE.test_(1.4 * s.q) }); windup(); cam2("k4", [x - 7.4, -1.6 - s.q, .7], [x, 0, 1.6], 52, { lia: .4, sharpness: .14 }); return; }
            if (s.fail2) { missed(() => lamp(x, { st: "dazed", v: 2 }), -7); return; }
            const u = span_(s.t, 0, .8), px = lerp(x - 4.4, x + 3.6, u), z = .9 + 1.0 * sin(PI * u); lamp(x + .4 * sin(PI * clamp((s.t - .4) * 2)), { st: "stun", v: 1.5 * span_(s.t, .4, 1), vat: .3 * sin(PI * clamp((s.t - .4) / .6)) });
            catAt(px, 0, u < 1 ? z : 0, PH, u < 1 ? { p: S.POSE.drill3 } : { p: S.POSE.kneel }); if (u < 1) { catRoll(s.t * 30); streak2(0, px - .4, 0, z + .5, .7, C.gold); } if (s.attack_ === 2) { heavyHit(x, -.5, 1.5, FIRE, 1.4, true); sound("heavyImpact", 1, .9); } if (past(.4)) for (let i = 0; i < 40; i++) particles(x + rnd(1), rnd(1), 1.5 + rnd(1), rnd(5), rnd(5), 3 * random(), i % 3 ? [1, .84, .56] : INK, .28, 1.4, -5);
            cam2("k5", [x - .4, -6.2, 1.2], [x + .4, 0, 1.6], 58, { lia: .1, sharpness: .06, tiltAngle: .06 * sin(PI * u) }); },
          // 4. the lantern turns slowly, every shadow gets a turn; asked to crow once, the rooster stretches its neck then apologises
          () => { const s = S.s, x = 2.4, boss = o => lamp(x, { st: "dazed", v: .2, ...o }); if (s.slot_) { boss(); catAt(-1.2, 0, 0, PH, { p: S.POSE.flaunt }); beat2(-1.2, 0, s.q); for (let i = 0; i < 5; i++) glow(x + cos(i * 1.26 + S.t * .4) * 1.5, sin(i * 1.26 + S.t * .4) * 1.5, 1.5, .9, INK, .8); cam2("k6", [-4.6 + .6 * s.q, -4.0, 1.6], [1.0, 0, 1.5], 52, { lia: .5, sharpness: .2 }); return; }
            if (s.fail2) { missed(boss, -7); return; }
            const u = s.t, v = max(.6, 6 - 4 * u); lamp(x, { st: "still", v: u < .5 ? 5 : v }); if (past(.5)) { sound("sweep", .5, .6); hoop(x, 0, 1, 7, 1.4, .8, C.gold); }
            // the shadows step out of the paper and stroll once around the lantern
            const out_ = ease(span_(u, .8, 2.2)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + u * .55, r = 1.1 + 2.4 * out_; glow(x + cos(a) * r, sin(a) * r, .7 + .12 * abs(sin(u * 4 + i)), .8, FIRE, .7 * out_); if (out_ > .1) quad(1, x + cos(a) * r, sin(a) * r, .1, .5, .5, .05, INK, .7, true); }
            const hit = ease(span_(u, 5.2, 6.2)), aim = ease(span_(u, 6.6, 6.9)), bow = ease(span_(u, 7.4, 8.2));
            catAt(-1.2, -1.4, 0, PH + .3, { p: { pitch: .28 - .34 * hit * (1 - aim), sq: 1 + .18 * hit * (1 - aim), nod: -.6 * hit * (1 - aim) + .35 * bow, mouth: .9 * hit * (1 - aim), eye: 1 - .4 * hit - .3 * bow, p1: .15 + .5 * hit * (1 - aim), p2: .15 + .5 * hit * (1 - aim), f1: .06, f2: .06, ear: -.3 * bow } });
            if (past(6.65)) sound("stomp", .3, 1.7); if (u > 5.4 && u < 6.6 && random() < .3) risingBits(-1.0, -1.4, 1.4, C.gold, 1, 1.4); if (past(8.8)) { lotusBurst(.3, -2.6, .1, .4); sound("lotusBurst3", .6, 1); } if (random() < .25) particles(rnd(9), rnd(7), 4 + rnd(1), 0, 0, .3, [1, .66, .30], .16, 3, 0);
            if (u < 2.2) cam2("k7", [x - 4.4, -5.0, 2.4], [x, 0, 1.4], 54, { lia: .5, sharpness: .15 }); else if (u < 5) orbitCam("k8", [x, 0, 1.3], -.9 + .18 * (u - 2.2), 7.4, 2.8, 52, { lia: .6, sharpness: .12 }); else cam2("kl", [1.4 - .1 * u, -5.2, 1.3], [-.9, -1.2, 1.35], 42, { lia: .6, sharpness: .45 }); },
        ],
      };
    },
  });

  /* ============================================================ Fish Spirit
     lunge → silver scales → fake crow → tail thrash, body slam → slips into the dark. Takedown: peck off the crest string, knock off the beak, shake out all the white feathers, relight the lanterns row by row. */
  R.addFoe("fishDemon", {
    timer: { R: 1.0, H: 1.35, Z: 0, X: 2.0, M: 2.15, far_: 5.2, aura: 2.4, nz: 1.75, cast: "silverScale" },
    hoi: [
      { id: "fishDemon_room", phase: 1, color_: .16, beat2: [DODGE(1.6, "XOÈ CÁNH!"), COMBO("MỔ LIÊN HỒI!")] },
      { id: "fishDemon_dress", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS("PHÓNG LÔNG!")] },
      { id: "fishDemon_snap2", phase: 2, color_: .17, beat2: [JUMP(1.9), J("MỔ CHO NGHẸN!", .7, 1.0, 2.2, [[.25, 3, 1], [.7, 5, 2]])] },
      { id: "fishDemon_tail2", phase: 2, color_: .16, beat2: [dodge_("NHẢY ĐUÔI!", 1.6, 1.1), dodge_("BẬT LÊN!", .2, 1.3), SLAM2] },
      { id: "fishDemon_hide", phase: 3, color_: .19, beat2: [dodge_("XOÈ CÁNH!", 2.2, 1.0), J("MỔ!", .2, .8, .9, [[.2, 2, 1]]), K("THẮP ĐÈN!", .6, .95, 2.8, [[.5, 6, 2]])] },
    ],
    finale: [CK("J", "MỔ ĐỨT DÂY MÀO!", 2.4, 1.0, 1.4, [[.3, 2, 2]]), CK("L", "GẠT CÁI MỎ!", .6, .9, 1.2, [[.25, 2, 1]]), ATTACKS("J", "GIŨ SẠCH LÔNG!", .7, .9, [[.1, 2, 2]]), CK("K", "HẤT XUỐNG PHỐ!", .8, 1.0, 9.6, [[.4, 3, 2], [1.2, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "XOÈ CÁNH!": "WING GUARD!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "MỔ CHO NGHẸN!": "PECK THE CROW SHUT!", "NHẢY ĐUÔI!": "JUMP THE TAIL!", "MỔ!": "PECK!", "THẮP ĐÈN!": "LIGHT THE LAMPS!", "MỔ ĐỨT DÂY MÀO!": "SNIP THE COMB STRING!", "GẠT CÁI MỎ!": "KNOCK OFF THE BEAK!", "GIŨ SẠCH LÔNG!": "SHAKE OFF THE FEATHERS!", "HẤT XUỐNG PHỐ!": "TOSS IT TO THE STREET!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, missed, cam2, orbitCam, catAt, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const TIERS = [.74, .90, 1], WHITE_C = [.96, .95, .92], RED_ = [.90, .12, .10], INTRO = [.98, .70, .22];
      /** place the fish; tat: how many lantern rows are out, shed4: whether the rooster feathers have been shed */
      const ca = (x, o = {}) => { S.A.lightsOff = o.hideAll2 || 0; slam(x, { ...o, b: { shed4: !!o.shed4, hide: o.hide || 0 } }); };
      const long = (x, y, z, n, c = WHITE_C, v = 3) => { for (let i = 0; i < n; i++) particles(x + rnd(.6), y + rnd(.6), z + rnd(.5), rnd(v), rnd(v), 2 * random(), c, .26, 1.8, -2.4, 1.2); };
      /** the fake crow: silver rings rising from the beak to the sky */
      const caw_ = (x, q) => { for (let i = 0; i < 3; i++) { const w = q - i * .18; if (w > 0 && w < 1) quad(1, x - .8, 0, 2.4 + 1.6 * w, 4 * w, 4.4 * w + .3, .1, TIERS, 1 - w); } };

      return {
        out_: w => { const u = span_(w, .5, 1.3), hideAll2 = w > 2.0 ? 2 : w > 1.6 ? 1 : 0; ca(lerp(7, 4, ease(u)), { st: w < 1.6 ? "resting" : "snap2", kind_: w > 1.6 ? "snap2" : "", k: span_(w, 1.6, 2.1), fired: w > 2.1, z: u < 1 ? lerp(5, 0, u) + 2.6 * sin(PI * u) : 0, hideAll2 }); if (w > 2.0) caw_(4, (w - 2.0) * 2); if (past(2.95)) { splash(4, 0, 2.2); sound("stoneImpact", 1, .9); long(4, 0, 1, 16); } if (past(3.45)) sound("high_2", 1, .45); if (past(3.75)) sound("missed", .7, .7); },

        hoi: {
          fishDemon_room: [dodge("landscape", { cast: u => { ca(4.6 + .8 * u, { st: "room", kind_: "charge", k: u }); if (past(.2)) emitFx("announce", { kind_: "charge" }); if (random() < .4) splash(5.6 + rnd(.6), rnd(.8), .7); }, darkness: q => { const x = lerp(5.4, -2.6, q ** 1.3); ca(x, { st: "room", kind_: "charge", k: 1, fired: q > .03, z: .5 * sin(PI * q) }); splash(x + 1, rnd(.6), .6); }, past: T => { ca(-2.6 - 16 * T, { st: "room", kind_: "charge", k: 1, fired: true, y: .6 * T }); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", .9, 1.1); long(-4, 0, 1, 12); } } }),
            chain2({ x: 3, slot_: () => { ca(3, { st: "tired" }); long(3, 0, 1.4, random() < .2 ? 1 : 0); } })],
          fishDemon_dress: [0, 1, 2].map(i => returnShot(i, { rooster2: (x, u) => { ca(x, { st: "dress", kind_: "cast", k: u }); if (random() < .7) particles(x + rnd(.8), rnd(.8), 1 + random(), 0, 0, 2, TIERS, .2, .4, 0); }, throwAttack: x => ca(x, { st: "dress", kind_: "cast", k: 1, fired: true, y: [0, .8, -.8][i], a: -PH + [0, .25, -.25][i] }), rage: () => emitFx("out_", { kind_: "cast" }) }))
            .concat(bell({ slot_: x => ca(x, { st: "dazed" }), rage: H => { long(H[0], H[1], H[2], 30, TIERS, 6); sound("missed", .7, 1.5); } })),
          fishDemon_snap2: [
            dodge("jump", { cam2: u => cam2("a", [-6.6 - u, -5.0, .6], [3.4, 0, 2.6 + u], 60, { sharpness: .06, tiltAngle: .07 }), cast: u => { ca(4.2, { st: "snap2", kind_: "snap2", k: u }); if (past(.3)) { emitFx("announce", { kind_: "snap2" }); sound("warning", .6, 1.5); } risingBits(3.4, 0, 2.6, TIERS, 1, 1.8); }, darkness: q => { ca(4.2, { st: "snap2", kind_: "snap2", k: 1, fired: true }); caw_(4.2, q * 1.3); wavePh(4.2, 0, lerp(1, 8.2, q)); }, past: T => { ca(4.2, { st: "snap2", kind_: "snap2", k: 1, fired: true, hideAll2: T > .5 ? 2 : 1 }); caw_(4.2, 1.3 + T); wavePh(4.2, 0, 8.2 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "snap2" }); sound("high_2", 1, .45); sound("missed", .8, .6); } } }),
            () => { const s = S.s, x = 3.2; if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1; ca(x, { st: "snap2", kind_: "snap2", k: .6 * u + .4 * (s.cast ? 0 : s.q), hideAll2: 2 }); catAt(-2.8, 0, 0, PH, { p: S.POSE.test_(1.3 * s.q) }); quad(1, -2.8, 0, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.gold, s.cast ? 0 : .9, true); risingBits(x - .8, 0, 2.6, TIERS, 1, 1.6); cam2("b", [x - 4.6, -2.8 + 1.0 * s.q, 1.4 + s.q], [x - .2, 0, 2.3], 48 - 8 * s.q, { lia: .4, sharpness: .2 }); return; }
              if (s.fail2) { missed(() => { ca(x, { st: "snap2", kind_: "snap2", k: 1, fired: true, hideAll2: 3 }); caw_(x, .6); }, -7); return; }
              const u = span_(s.t, 0, .25), d = s.t - .7; catAt(lerp(-2.8, x - 1.4, ease(u)) - 2.4 * out(d), -.1, (s.t < .7 ? 2.0 * ease(u) : 2.0 * (1 - span_(d, 0, .5))), PH, d < 0 ? { p: { ...S.POSE.swing, pitch: .9, nod: .5 * abs(sin(s.t * 16)) } } : { p: S.POSE.skin, spin: -TAU * ease(d / .7) }); streak2(0, S.m.x, 0, S.m.z + .5, .4, auraColor());
              ca(x + 1.6 * out(d), { st: d > 0 ? "stun" : "dazed", hideAll2: d > .3 ? 0 : 2, flipOver: d > 0 ? -.4 * sin(PI * clamp(d)) : 0 }); if (s.attack_ === 1) { prev2(x - .9, -.6, 2.2, C.gold, 1); sound("stomp", 1, .8); } if (s.attack_ === 2) { heavyHit(x - .8, -.6, 2.2, C.gold, 1.25); sound("stun", 1, 1.3); long(x, 0, 2, 20); } cam2("b2", [x - 4.0, -4.8, 1.0], [x, 0, 1.9], 58, { lia: .12, sharpness: .08, tiltAngle: .06 }); }],
          fishDemon_tail2: [
            dodge("jump", { cam2: u => cam2("a", [-7.6, 3.6, 1.0], [.4, 0, 1.0], 58, { sharpness: .08, tiltAngle: -.07 }), cast: u => { ca(1.6 + 2 * (1 - u), { st: "tail2", kind_: "fan", k: u, a: -PH + 1.0 * ease(u) }); if (past(.2)) emitFx("announce", { kind_: "fan" }); }, darkness: q => { ca(1.6, { st: "tail2", kind_: "fan", k: 1, a: -PH + 1.0 + 4.6 * q ** 1.4 }); const a = 2.6 - 3.0 * q; slash(1.6 - cos(a) * 3, sin(a) * 3, .6, 2.2, a, TIERS, 1, q); }, past: T => { ca(1.6, { st: "tail2", kind_: "fan", k: 1, fired: true, a: -PH + 5.6 + 2 * out(T * 3) }); if (T < .4) hoop(1.6, 0, 1, 6, 2, .4, TIERS); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .7); splash(-2, 0, 2); } } }),
            dodge("len", { nz: 3.2, darkness: q => { ca(lerp(3.4, -4, q), { st: "stomp", kind_: "bash", k: 1, z: 6.8 * sin(PI * q * .88) }); quad(1, -4, 0, .12, 3.2, 3.2, .06, C.coral, .4 + .5 * q, true); }, past: T => { ca(-3.8, { st: "tired", z: max(0, 2.4 * (1 - T * 9)) }); if (past(.1)) { emitFx("out_", { kind_: "bash" }); hoop(-4, 0, 1, 12, 3, .9, TIERS); splash(-4, 0, 3); long(-4, 0, 1, 26, WHITE_C, 6); sound("shockwave", 1, .9); ORANGE.sh = 1.1; } } }),
            () => S.backdrop()],
          fishDemon_hide: [
            () => { const s = S.s; // the whole street is dark, only the two silver eyes glide in the gloom
              const mat = (x, y) => { for (const e of [-.3, .3]) glow(x, y + e, 2.1, .7, TIERS, 1); };
              if (s.slot_) { const u = s.cast ? clamp(s.t / s.beat.enter) : 1, q = s.cast ? 0 : s.q; KK.dimD = max(KK.dimD, .6 * ease(u * 1.6)); ca(4, { st: "hide", kind_: "sealed", k: u, hide: ease(span_(u, .1, .5)), hideAll2: u > .65 ? 3 : u > .4 ? 2 : u > .15 ? 1 : 0 }); if (past(.3)) { emitFx("announce", { kind_: "sealed" }); sound("missed", .8, .6); } const a = s.cast ? u * 6 : 6 + q * 1.2, r = lerp(5.5, 2.2, q); mat(-3 + cos(a) * r, sin(a) * r); catAt(-3, 0, 0, PH + .7 * sin(S.t * 3) * (1 - q), { p: S.POSE.test_(q) }); cam2("n", [-6.6, -4.2 + 1.4 * q, 2.6 - q], [-2, 0, 1.2], 56, { lia: .5, sharpness: .1, tiltAngle: .08 * q }); return; }
              if (s.fail2) { missed(() => ca(1, { st: "room", kind_: "charge", k: 1, fired: true, hideAll2: 3 }), -8); return; }
              KK.dimD = max(KK.dimD, .5); ca(lerp(1, -7, out(s.t * 1.8)), { st: "room", kind_: "charge", k: 1, fired: true, hideAll2: 3, y: -1.6 * s.u, z: .6 }); if (past(0)) { sound("chargeRush", .9, 1.3); prev2(-2.4, 0, 1, TIERS, 1); long(-3, 0, 1.2, 10); } catAt(-3 + .6 * out(s.t * 4), 1.6 * out(s.t * 4), 1.4 * sin(PI * span_(s.t, 0, .7)), PH - .5, { p: s.t < .7 ? S.POSE.guard2 : S.POSE.stomp }); cam2("n2", [-6.6, -3.6, 2.0], [-2.6, 0, 1.2], 60, { lia: .12, sharpness: .06 }); },
            () => { const s = S.s; KK.dimD = max(KK.dimD, .45); const boss = o => ca(1.6, { st: "resting", y: -2.2, a: -PH - .6, hideAll2: 3, ...o });
              if (s.slot_) { const u = s.cast ? ease(s.t / .2) : 1; boss({ hide: .7 * (1 - u * .5) }); catAt(-2.2, 1.4, 0, PH + .7, { p: S.POSE.test_(1.3 * s.q) }); quad(1, -2.2, 1.4, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.gold, .9, true); cam2("m", [-5.0, 4.2, 1.6], [0, -.8, 1.4], 54, { lia: .25, sharpness: .14 }); return; }
              if (s.fail2) { missed(() => boss({ st: "gam" }), -8); return; }
              boss({ st: "dazed" }); const u = span_(s.t, 0, .2); catAt(lerp(-2.2, .7, ease(u)), lerp(1.4, -1.7, ease(u)), 1.6 * sin(PI * span_(s.t, 0, .5)), PH + .7, { p: S.POSE.swing }); if (s.attack_ === 1) { prev2(1.1, -1.9, 2, C.gold, 1.2); long(1.4, -2, 1.8, 16); sound("stomp", 1, 1.1); } cam2("m", [-5.0, 4.2, 1.6], [0, -.8, 1.4], 54, { sharpness: .12 }); },
            () => { const s = S.s, x = 3.0; if (s.slot_) { ca(x, { st: "dazed", hideAll2: 3 }); KK.dimD = max(KK.dimD, .4); catAt(-3.2, 0, 0, PH, { p: S.POSE.autoPlay(s.q) }); windup(); glow(-2.6, -1.2, 1.1, .5 + 1.8 * s.q, C.gold, 1); cam2("o", [-6.4, -2.0, .8], [1.4, 0, 1.9], 56, { lia: .4, sharpness: .12 }); return; }
              if (s.fail2) { missed(() => ca(x, { st: "snap2", kind_: "snap2", k: 1, fired: true, hideAll2: 3 }), -8); return; }
              const d = s.t - .5, hideAll2 = d < .1 ? 3 : d < .5 ? 2 : d < .9 ? 1 : 0; KK.dimD = max(KK.dimD, .13 * hideAll2); catAt(-3.2, 0, 0, PH, { p: S.POSE.bell }); const u = span_(s.t, .1, .5); if (u > 0 && u < 1) { const px = lerp(-2.4, x - .8, u); glow(px, 0, 1.6, 2.6, C.gold, 1); for (let i = 0; i < 3; i++) particles(px - rnd(.5), rnd(.5), 1.6 + rnd(.5), -6, 0, 0, [1, .66, .26], .3, .4, 0); streak2(1, px, 0, 1.6, 1.0, C.gold); }
              ca(x + 2.6 * out(d), { st: d > 0 ? "stun" : "dazed", hideAll2, z: 1.6 * sin(PI * clamp(d / .9)), flipOver: d > 0 ? -.9 * sin(PI * clamp(d / 1.4)) : 0 }); if (s.attack_ === 2) { heavyHit(x - .7, -.5, 1.7, C.gold, 1.45, true); lotusBurst(x - .7, -.5, 1.6, .6); long(x, 0, 1.6, 40, WHITE_C, 7); } if (past(.95) || past(1.35)) sound("perfect2", .5, past(1.35) ? 1.5 : 1.2);
              cam2("o2", [-6.4 - s.t * .5, -5.0, 1.0 + s.t * .3], [1.8, 0, 2.0], 62, { lia: .15, sharpness: .04 }); }],
        },

        finale: [
          // 1. peck the string tying the crest: the fake crest springs off
          () => { const s = S.s, x = 2.4, boss = o => ca(x, { st: "snap2", kind_: "snap2", k: .8, hideAll2: 3, ...o }); if (s.slot_) { const u = s.cast ? ease(s.t / 1.6) : 1; boss({ k: .8 * u }); catAt(lerp(-5.5, -1.2, u), -.2, 0, PH, u < 1 ? { st: "walk", spd: 8 } : { p: S.POSE.test_(1.3 * s.q) }); beam(x - .5, -.5, 2.8, x - .5, .5, 2.8, .02 + .02 * s.q, INTRO); cam2("k1", [-3.8 + u, -3.0, .7], [x - .4, 0, 2.6], 56 - 8 * s.q, { lia: .5, sharpness: .16, tiltAngle: -.07 }); return; }
            if (s.fail2) { missed(() => boss({ k: 1, fired: true }), -7); return; }
            const u = span_(s.t, 0, .3), d = s.t - .3; catAt(lerp(-1.2, x - .9, ease(u)) + 1.6 * out(d), -.2 - .8 * out(d), 2.9 * ease(u) * (1 - span_(d, .2, .8)), PH, d < .2 ? { p: { ...S.POSE.swing, pitch: .9, nod: .5 } } : { p: S.POSE.stomp }); boss({ st: d > 0 ? "tired" : "snap2", hideAll2: d > .4 ? 2 : 3 }); if (s.attack_ === 2) { heavyHit(x - .6, -.5, 3.0, C.gold, 1); sound("high_2", 1, 1.9); } if (d > 0 && d < 1) { glow(x + 1.4 * d, -.4 - d, 3.0 + 2 * d - 4 * d * d, 1.1, RED_, .9); long(x, -.4, 3, 2, RED_, 2); }
            cam2("k2", [-2.6, -4.6, 1.6], [x, -.4, 2.4], 56, { lia: .12, sharpness: .08 }); },
          // 2. swat away the crooked strap-on beak
          () => { const s = S.s, x = 2.4, boss = o => ca(x, { st: "tail2", kind_: "fan", k: 1, hideAll2: 2, ...o }); if (s.slot_) { boss({ a: -PH + .8 * s.q }); catAt(x - 2.4, -.1, 0, PH, { p: S.POSE.test_(s.q) }); glow(x - .9, -.1, 1.9, 1.0, INTRO, .9); cam2("k3", [x - 4.0, 2.8, 1.2], [x - .4, 0, 1.6], 52, { lia: .4, sharpness: .18, tiltAngle: .08 * s.q }); return; }
            if (s.fail2) { missed(() => boss({ fired: true }), -7); return; }
            const u = span_(s.t, 0, .25), d = max(0, s.t - .25); boss({ fired: true, st: "dazed", hideAll2: s.t > .6 ? 1 : 2, a: -PH + .8 + 3.4 * ease(span_(s.t, 0, .5)) }); catAt(lerp(x - 2.4, x - 1.3, u), -.1, 1.5 * sin(PI * span_(s.t, 0, .7)), PH + TAU * ease(span_(s.t, 0, .6)), { p: s.t < .7 ? S.POSE.skin : S.POSE.stomp }); if (s.attack_ === 1) { prev2(x - 1, -.4, 1.9, C.gold, 1.2); sound("heavyImpact", .8, 1.5); } if (d > 0) { const w = min(1, d); quad(2, x - 1 - 3 * w, -.4 - 2 * w, max(.15, 1.9 + 3 * w - 5 * w * w), .2, .5, .14, INTRO, 1); glow(x - 1 - 3 * w, -.4 - 2 * w, max(.15, 1.9 + 3 * w - 5 * w * w), .8, INTRO, .8); }
            cam2("k4", [x - 3.6, 4.2 - 1.2 * s.u, 1.0], [x - .6, 0, 1.6], 56, { sharpness: .1 }); },
          // 3. cling to its back and shake until all the white feathers fall
          () => { const s = S.s, x = 2.4, p = s.fail2 ? 0 : s.cast ? .2 : clamp(s.k.pos), shake2 = sin(S.t * 24) * (.1 + .25 * p), boss = () => ca(x, { st: "dazed", hideAll2: 1, vat: shake2 * .6, y: shake2, shed4: p > .97 }); if (s.fail2) { missed(boss, -7); return; } boss();
            const u = s.cast ? ease(s.t / .5) : 1; catAt(lerp(x - 2.4, x - .5, u), shake2 - .2, lerp(0, 2.3, u) + .3 * abs(sin(S.t * 12)), PH + shake2, { p: { ...S.POSE.stomp, pitch: .7 + .5 * abs(sin(S.t * 12)), nod: .5 * abs(sin(S.t * 12)) } }); if (!s.cast) { long(x, 0, 1.4, random() < .4 + p ? 2 : 0, WHITE_C, 4); if (random() < .12) sound("missed", .25, 1.8); }
            orbitCam("k5", [x, 0, 1.7], -1.3 + 2.2 * p, 6.4 - p, 2.0 - .6 * p, 54, { lia: .4, sharpness: .1, tiltAngle: .06 * sin(S.t * 8) * p }); },
          // 4. flip the fish onto the street; lights return, the fish pants and asks why someone with a real voice leaves it unused
          () => { const s = S.s, x = 2.4; if (s.slot_) { ca(x, { st: "dazed", hideAll2: 1 }); catAt(-1.6, 0, 0, PH, { p: S.POSE.test_(1.5 * s.q) }); windup(); cam2("k6", [-4.8, -2.4, .5], [x - .4, 0, 1.8], 58 - 8 * s.q, { lia: .4, sharpness: .12, tiltAngle: -.08 * s.q }); return; }
            if (s.fail2) { missed(() => ca(x, { st: "gam", hideAll2: 1 }), -7); return; }
            const u = s.t; if (u < 2.4) { const w = span_(u, 0, .4), d = u - .4; catAt(lerp(-1.6, x - 1.2, ease(w)), -.1, 1.2 * sin(PI * span_(u, 0, .9)), PH, u < .9 ? { p: S.POSE.swing } : { p: S.POSE.stomp }); const puppet = span_(u, .4, 1.2), z = 6 * sin(PI * puppet); ca(x + 1.4 * puppet, { st: "stun", shed4: true, z, flipOver: -TAU * ease(puppet), hideAll2: 1 }); if (s.attack_ === 2) { if (past(.4)) { finisher(x - .6, -.5, 1.6, 1.4, C.gold); long(x, 0, 1.6, 70, WHITE_C, 7); } } if (past(1.2)) { heavyHit(x + 1.4, -.3, .5, TIERS, 1.2); hoop(x + 1.4, 0, 1, 11, 2.4, .9, TIERS); sound("stoneImpact", 1, .8); ORANGE.sh = 1; }
              if (d > 0) long(x + .7, 0, 3, random() < .5 ? 1 : 0, WHITE_C, 3); cam2("k7", [-3.6, -5.6, .9], [x + .4, 0, 1.6 + z * .6], 60, { lia: .1, sharpness: .05 }); return; }
            const hideAll2 = u < 3.4 ? 1 : 0; if (past(3.4)) sound("perfect2", .6, 1.3); const breath = sin(u * 5) * .05, say = u > 4.2 && u < 6.4;
            ca(x + 1.2, { st: "still", shed4: true, hideAll2, a: -PH - .2, bowHead: .1 + breath, z: max(0, breath) * .4 }); if (say && random() < .3) particles(x + .4, -.6, 2.2, -1, -.4, .5, TIERS, .18, .6, 0);
            catAt(-.8, -.6, 0, PH + (u > 7.6 ? -.9 * ease(span_(u, 7.6, 8.4)) : .2), { p: { pitch: .28, sq: 1, nod: -.1 + .4 * ease(span_(u, 6.8, 7.6)), eye: u > 6.8 ? .45 : 1, mouth: u > 8.4 && u < 9 ? .4 : 0, f1: .06, f2: .06, p1: .15, p2: .15, ear: u > 6.8 ? -.3 : .2 } });
            if (random() < .3) long(x + rnd(3), rnd(3), 4, 1, WHITE_C, .8); if (past(9.0)) { lotusBurst(.4, -2.0, .1, .4); sound("lotusBurst3", .6, .9); }
            if (u < 4.2) cam2("k8", [-4.4 + .3 * u, -5.6, 2.6], [1.8, 0, 1.3], 54, { lia: .5, sharpness: .15 }); else if (u < 6.6) cam2("k9", [-.6, -3.4, 1.6], [x + 1.0, 0, 1.6], 42, { sharpness: .45 }); else orbitCam("kl", [-.8, -.6, 1.2], .5 + .06 * (u - 6.6), 4.6 + .4 * max(0, u - 8.4), 1.2, 44, { lia: .5, sharpness: .4 }); },
        ],
      };
    },
  });

  /* ============================================================ The Silent Clock
     slashing hand → gears → pendulum → clock rain, smash → striking the hour. No ticking: count one, two, three in your head and the hand reaches the Mão hour. Takedown: count three, breathe in, give one small crow. */
  R.addFoe("clock", {
    timer: { R: 1.3, H: 2.2, Z: 0, X: 2.4, M: 3.6, far_: 7.2, aura: 3.4, nz: 2.6, cast: "gear" },
    hoi: [
      { id: "clock_gold", phase: 1, color_: .16, beat2: [dodge_("CHUI DƯỚI KIM!", 1.7, .9), dodge_("NHẢY QUA KIM!", .2, 1.1), COMBO("MỔ LIÊN HỒI!")] },
      { id: "clock_cake", phase: 1, color_: .17, beat2: [COUNTER(1.6), COUNTER(.5), CHAPTERS("PHÓNG LÔNG!")] },
      { id: "clock_shakeAmt", phase: 2, color_: .17, beat2: [dodge_("LÁCH QUẢ LẮC!", 1.8, .9), dodge_("LÁCH NỮA!", .15, .9), J("MỔ DÂY LẮC!", .5, .95, 2.2, [[.35, 2, 1], [.9, 5, 2]])] },
      { id: "clock_puppet", phase: 2, color_: .16, beat2: [DODGE(1.8, "LÙI LẠI!"), JUMP(.5), SLAM2] },
      { id: "clock_points_", phase: 3, color_: .19, beat2: [J("MỘT", 2.2, .9, .6, [[.1, 1, 1]]), J("HAI", .2, .7, .6, [[.1, 1, 1]]), J("BASE", .2, .7, .6, [[.1, 2, 1]]), K("GIỜ MÃO!", .3, .9, 3.0, [[.6, 6, 2]])] },
    ],
    finale: [CK("J", "MỘT", 2.6, 1.0, .8, [[.1, 1, 1]]), CK("J", "HAI", .2, .9, .8, [[.1, 1, 1]]), CK("J", "BASE", .2, .9, .8, [[.1, 1, 1]]), CHARGE2(.9, .9), CK("K", "Ò... O.", .8, 1.2, 11.0, [[1.2, 2, 1], [2.4, 3, 2]], { contact: [[0, .4, .6]] })],
    en: { "CHUI DƯỚI KIM!": "DUCK THE HAND!", "NHẢY QUA KIM!": "HOP THE HAND!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "LÁCH QUẢ LẮC!": "SLIP THE PENDULUM!", "LÁCH NỮA!": "SLIP AGAIN!", "MỔ DÂY LẮC!": "PECK THE ROD!", "LÙI LẠI!": "BACK OFF!", "MỘT": "ONE", "HAI": "TWO", "BASE": "THREE", "GIỜ MÃO!": "THE DAWN HOUR!", "Ò... O.": "COCK... A-DOO." },

    scene: S => {
      const { slam, emitFx, cry, cast, dodge, chain2, returnShot, bell, missed, cam2, orbitCam, catAt, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher,
        C, K: ORANGE, KK, quad, burst, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const STEEL = [.62, .62, .78], BRONZE = [1, .80, .42], LACQUER2 = [.90, .18, .12];
      /** place the clock cabinet; wind: which watch the hour hand points to (3 is Mão) */
      const dh = (x, o = {}) => slam(x, { ...o, b: { filmTime: o.wind, arm: o.arm, bowHead: o.bowHead, sit: o.sit, lightLamps: o.lightLamps, crab: false, hide: 0 } });
      /** clock face on the ground, centre (x, 0): n watches lit, hand points to g. The 3 (Mão) faces the rooster */
      const floorFx = (x, g, n = 0, r = 4.6) => { for (let i = 0; i < 12; i++) { const a = (i - 3) / 12 * TAU - PH, px = x + sin(a) * r, py = -cos(a) * r, feline = i === 3, on = i < n || feline; glow(px, py, .2, feline ? 2.2 : on ? 1.1 : .6, feline ? C.gem : on ? C.gold : BRONZE, on ? 1 : .6); quad(1, px, py, .08, .3, feline ? 1 : .5, .06, feline ? C.gem : BRONZE, .8, true); } const a = (g - 3) / 12 * TAU - PH; beam(x, 0, .15, x + sin(a) * r * .9, -cos(a) * r * .9, .15, .12, LACQUER2); };
      /** pendulum: cord hung high, bob at swing position u (−1..1) at x */
      const shakeAmt = (x, u, z = 1.1) => { const y = 5 * u, pz = z + 2.2 * u * u; beam(x, 0, 9.5, x, y, pz, .05, BRONZE); quad(2, x, y, pz, .2, 1.0, .3, BRONZE, 1); glow(x, y, pz, 2.4, BRONZE, .7); };
      const puppet = (x, y, w, i) => S.A.h.push({ id: 11 + i, k: "mixHash", src: "clock", x, y, r: 1.8, t: w, T: 1, rage: false });
      const shatter = (x, y) => { burst(x, y, .4, 22, BRONZE, { v: 8, up: 1.6, s: .22, l: .7, g: -10 }); hoop(x, y, .5, 4, 1, .5, BRONZE); ORANGE.sh = max(ORANGE.sh, .5); sound("stomp", .6, 1.6); };

      /** the pendulum sweeps across the rooster's path: twice, two directions */
      const dodgeShake = i => () => {
        const s = S.s, x = -2.2, side = i ? -1 : 1, boss = () => dh(4.8, { st: "shakeAmt", kind_: "sharpness", k: 1, wind: 6 + 2 * side * sin(S.t * 3), arm: [2.4, .3] });
        const cam = () => cam2("p" + i, i ? [x + 5.4, -2.2, 1.0] : [x - 5.0, -2.8, 2.2], [x, 0, 1.6 + i], 60, { lia: .3, sharpness: .08, tiltAngle: side * .06 });
        if (s.slot_) { boss(); if (!i && past(.2)) emitFx("announce", { kind_: "sharpness" }); const q = s.cast ? 0 : s.q; shakeAmt(x, -side * (1 - q * q)); quad(1, x, 0, .1, 2, 2, .06, C.coral, .3 + .5 * q, true); catAt(x, 0, 0, PH, { p: S.POSE.test_(q) }); cam(); return; }
        if (s.fail2) { missed(() => { boss(); shakeAmt(x, .1 * side); }, -7); return; }
        boss(); shakeAmt(x, side * sin(PH * clamp(s.t / .6))); if (past(0)) { sound("sweep", .9, .6 + .2 * i); }
        const u = span_(s.t, 0, .7); catAt(x + side * 1.6 * out(u), 0, i ? 0 : 1.8 * sin(PI * u), PH, i ? { p: { ...S.POSE.test_(1), pitch: .95, sq: .6, nod: -.4 } } : u < 1 ? { p: S.POSE.soar } : { p: S.POSE.stomp }); cam();
      };
      /** counting in your head: the street falls silent, each beat one cut and one more watch lit on the clock face */
      const tally = i => () => {
        const s = S.s, x = 3.4, p = [[-1.6, -1.6], [-1.6, 1.6], [-2.6, 0]][i], boss = () => dh(x, { st: "points_", kind_: "points_", k: 1, wind: i, arm: [1.0 + .5 * i, 1.0 + .5 * i] });
        const cam = () => cam2("d" + i, [p[0] - [3.6, 3.2, 2.6][i], p[1] - [3.4, -3.4, 2.0][i], [3.4, 2.2, 1.0][i]], [1.4, 0, 1.2 + .5 * i], 56 - 4 * i, { lia: .3, sharpness: .15 });
        KK.dimD = max(KK.dimD, .22);
        if (s.slot_) { boss(); floorFx(x, i, i); catAt(p[0], p[1], 0, PH, { p: { ...S.POSE.test_(.6 * s.q), eye: .15 } }); quad(1, p[0], p[1], .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.cream, s.cast ? 0 : .7, true); cam(); return; }
        if (s.fail2) { missed(() => { boss(); floorFx(x, 6, 0); }, -8); return; }
        boss(); floorFx(x, i + ease(s.t / .2), i + 1); const u = sin(PI * clamp(s.t / .45)); catAt(lerp(p[0], x - 1.6, u * .7), p[1] * (1 - u * .7), 1.4 * u, PH, { p: { ...S.POSE.stomp, pitch: .66 + .5 * u, nod: .4 * u } }); if (s.attack_ === 1) prev2(x - 1.2, p[1] * .2, 1.6, C.gold, .9); cam();
      };

      return {
        out_: w => { const u = ease(w / 1.5); dh(4.4, { st: w > 1.8 ? "gam" : "resting", z: -5 * (1 - u), wind: w * 4, arm: w > 1.8 ? [2.2, 2.2] : [.3, .3] }); for (let i = 0; i < 9; i++) { const a = i * 2.4 + w * 2, r = 3.2 * (1 - u); if (u < .95) { glow(4.4 + sin(a) * r, cos(a) * r, .5 + i % 4, 1.2, BRONZE, .7); quad(2, 4.4 + sin(a) * r, cos(a) * r, .5 + i % 4, .2, .45, .14, BRONZE, .9); } } if (w < 1.6) ORANGE.sh = max(ORANGE.sh, .18); if (w > 1.8) floorFx(4.4, (w - 1.8) * 6, 0, 3.4); if (past(3.0)) shatter(3.0, -1.6); },

        hoi: {
          clock_gold: [
            dodge("dodgeThrough", { cam2: u => cam2("a", [-7.0, -3.6, .7], [2.2, 0, 2.6], 60, { sharpness: .08, tiltAngle: .06 }), cast: u => { dh(3.6 + u, { st: "gold", kind_: "fan", k: u, wind: 9 * u, arm: [.3, 2.9 * u] }); if (past(.2)) emitFx("announce", { kind_: "fan" }); beam(3.6 + u, 0, 3, 3.6 + u + 3 * u, -4 * u, 4.6, .12, STEEL); }, darkness: q => { dh(3.4, { st: "gold", kind_: "fan", k: 1, wind: 9 - 6 * q, arm: [.3, 2.9] }); const a = lerp(2.4, -.2, q); beam(3.4, 0, 2.4, 3.4 - cos(a) * 9, sin(a) * 9, 1.7, .14, STEEL); }, past: T => { dh(3.4, { st: "gold", kind_: "fan", k: 1, fired: true, wind: 3, arm: [2.9, .3] }); if (T < .4) { const a = -.2 - 6 * T; beam(3.4, 0, 2.4, 3.4 - cos(a) * 9, sin(a) * 9, 1.7, .14 * (1 - T * 2), STEEL); } if (past(0)) { emitFx("out_", { kind_: "fan" }); slash(-3.6, 0, 1.8, 4, .1, STEEL, 1, 1); sound("high_2", 1, .6); } } }),
            dodge("jump", { darkness: q => { dh(3.2, { st: "gold", kind_: "fan", k: 1, wind: 3 + 9 * q, arm: [2.9, .3] }); const a = lerp(-2.6, 0, q); beam(3.2, 0, .5, 3.2 - cos(a) * 9, sin(a) * 9, .4, .16, LACQUER2); }, past: T => { dh(3.2, { st: "gold", kind_: "fan", k: 1, fired: true, wind: 12, arm: [.3, 2.9] }); if (T < .4) { const a = 6 * T; beam(3.2, 0, .5, 3.2 - cos(a) * 9, sin(a) * 9, .4, .16 * (1 - T * 2), LACQUER2); } if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("high_2", .9, .8); } } }),
            chain2({ x: 3.4, slot_: () => dh(3.4, { st: "tired", wind: 6, arm: [-.3, -.3] }) })],
          clock_cake: [
            returnShot(0, { rooster2: (x, u) => { dh(x, { st: "cake", kind_: "cast", k: u, wind: 4 * u, arm: [2.2 * u, 2.2 * u] }); for (let i = 0; i < 4; i++) { const a = S.t * 7 + i * TAU / 4; cast(x - 1.4 + cos(a) * .9, sin(a) * .9, 2.4 + sin(a * 2) * .4, a, false, .7 * u); } }, throwAttack: x => dh(x, { st: "cake", kind_: "cast", k: 1, fired: true, wind: 4, arm: [2.6, .4] }), rage: () => emitFx("out_", { kind_: "cast" }) }),
            returnShot(1, { rooster2: (x, u) => dh(x, { st: "cake", kind_: "cast", k: u, wind: 8, arm: [.4, 2.6 * u] }), throwAttack: x => { dh(x, { st: "cake", kind_: "cast", k: 1, fired: true, wind: 8, arm: [.4, 2.6] }); for (const e of [-1, 1]) cast(x - 1.5, e * 2.2, 2.4, -PH + e * .4, false, .8); }, rage: () => emitFx("out_", { kind_: "cast" }) }),
            bell({ slot_: x => dh(x, { st: "dazed", wind: S.t * 9, arm: [1.6, 1.6] }), rage: H => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; cast(H[0] + cos(a) * 2, H[1] + sin(a) * 2, H[2] + .5 * sin(i), a, true, .6); } burst(...H, 50, BRONZE, { v: 11, s: .24, l: 1, g: -6 }); } })],
          clock_shakeAmt: [dodgeShake(0), dodgeShake(1), () => {
            const s = S.s, x = 3.6, px = .4; if (s.slot_) { const u = s.cast ? ease(s.t / .5) : 1; dh(x, { st: "shakeAmt", kind_: "sharpness", k: 1, wind: 6, arm: [2.6, 2.6] }); shakeAmt(px, .35 * sin(S.t * 3), 2.2); catAt(lerp(-2.6, -2.0, u), 0, 0, PH, { p: S.POSE.test_(1.3 * s.q) }); windup(); cam2("r", [-5.6, -3.4, .6], [1.0, 0, 3.0], 60, { lia: .4, sharpness: .1, tiltAngle: -.06 * s.q }); return; }
            if (s.fail2) { missed(() => { dh(x, { st: "gam", wind: 6 }); shakeAmt(px, 0, 1.1); }, -7); return; }
            const u = span_(s.t, 0, .35), d = s.t - .9; catAt(lerp(-2.0, px - .5, ease(u)) - 2 * out(d), 0, d < 0 ? 4.6 * ease(u) : 4.6 * (1 - span_(d, 0, .7)), PH, d < 0 ? { p: { ...S.POSE.swing, pitch: .9, nod: .4 * abs(sin(s.t * 18)) } } : { p: d < .7 ? S.POSE.skin : S.POSE.stomp });
            if (d < 0) { dh(x, { st: "shakeAmt", kind_: "sharpness", k: 1, wind: 6, arm: [2.6, 2.6] }); shakeAmt(px, .08 * sin(s.t * 30), 2.2); } else { const puppet_ = d * d * 9; shakeAmt(px + 3 * clamp(d * 2), 0, max(.4, 2.2 - puppet_)); dh(x + 2 * out(d - .2), { st: "stun", wind: S.t * 12, z: 1.0 * sin(PI * clamp((d - .2) / .7)), flipOver: -.45 * sin(PI * clamp((d - .2) / 1.2)) }); }
            if (s.attack_ === 1) { prev2(px, -.4, 5.0, C.gold, 1); sound("stomp", .9, 2); } if (s.attack_ === 2) { heavyHit(px, -.4, 4.8, C.gold, 1.2); sound("high_2", 1, 1.6); } if (past(1.15)) shatter(x - .6, 0);
            cam2("r2", [-4.4, -6.2, 2.4 - 1.2 * s.u], [1.4, 0, 3.0 - 1.0 * s.u], 60, { lia: .15, sharpness: .06 });
          }],
          clock_puppet: [
            dodge("pullBack", { xm: -3.2, far_: 3.6, nz: 2.6, cam2: u => cam2("a", [-9.0, -5.4, 2.0], [-1.6, 0, 2.4 - u], 64, { sharpness: .03, tiltAngle: .07 }), cast: u => { dh(4.6, { st: "puppet", kind_: "rain", k: u, wind: 10 * u, arm: [3.0 * u, 3.0 * u] }); if (past(.2)) emitFx("announce", { kind_: "rain" }); for (let i = 0; i < 4; i++) puppet(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i], .1 + .3 * u, i); },
              darkness: q => { dh(4.6, { st: "puppet", kind_: "rain", k: 1, wind: 10, arm: [3, 3] }); for (let i = 0; i < 4; i++) puppet(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i], .4 + .6 * q, i); },
              past: T => { dh(4.6, { st: "puppet", kind_: "rain", k: 1, fired: true, wind: 10, arm: [3, 3] }); for (let i = 0; i < 4; i++) if (past(.02 + .1 * i)) shatter(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i]); } }),
            dodge("jump", { cast: u => dh(3.8, { st: "bash", kind_: "bash", k: u, wind: 6, arm: [3.1 * u, 3.1 * u] }), darkness: q => { dh(3.8 - 1.4 * q, { st: "bash", kind_: "bash", k: 1, z: 4.6 * sin(PI * q * .8), wind: 6, arm: [3.1, 3.1] }); quad(1, -.6, 0, .12, 5, 5, .06, C.coral, .3 + .5 * q, true); }, past: T => { dh(1.6, { st: "tired", wind: 6, z: max(0, 3 * (1 - T * 9)), arm: [-.6, -.6] }); if (past(.1)) { emitFx("out_", { kind_: "bash" }); hoop(.4, 0, 1, 12, 2.6, .9, BRONZE); burst(.4, 0, .4, 46, BRONZE, { v: 11, up: 1.6, s: .26, l: .9, g: -10 }); sound("shockwave", 1, .7); ORANGE.sh = 1.2; } } }),
            () => S.backdrop()],
          clock_points_: [tally(0), tally(1), tally(2), () => {
            const s = S.s, x = 3.4; if (s.slot_) { const g = s.cast ? 2 : 2 + s.q; dh(x, { st: "points_", kind_: "points_", k: 1, wind: g, arm: [2.5, 2.5] }); floorFx(x, g, 3); catAt(-1.2, 0, 0, PH, { p: S.POSE.test_(1.4 * s.q) }); windup(); cam2("g", [-4.0 - 2 * s.q, -1.4, .7], [x, 0, 2.6 + s.q], 54, { lia: .4, sharpness: .12 }); return; }
            if (s.fail2) { missed(() => { dh(x, { st: "gam", wind: 8 }); floorFx(x, 8, 0); }, -8); return; }
            const u = span_(s.t, .1, .6), d = s.t - .6; floorFx(x, 3, 12, 4.6 + 3 * out(d)); catAt(lerp(-1.2, x - 1.3, ease(u)) - 1.6 * out(d), -.1, d < 0 ? 3.0 * ease(u) : 3.0 * (1 - span_(d, 0, .7)), PH, d < 0 ? { p: S.POSE.drill3 } : { p: d < .7 ? S.POSE.skin : S.POSE.stomp }); if (d < 0) streak2(0, S.m.x - .4, 0, S.m.z + .5, .7, C.gem);
            dh(x + 2.8 * out(d), { st: d > 0 ? "stun" : "points_", wind: d > 0 ? 3 + d * 14 * (1 - s.u) : 3, z: 1.8 * sin(PI * clamp(d / .9)), flipOver: d > 0 ? -.8 * sin(PI * clamp(d / 1.5)) : 0 }); if (s.attack_ === 2) { heavyHit(x - .9, -.6, 3.2, C.gem, 1.45, true); quad(3, x - .9, -.6, 3.2, 1, 11, .8, C.gem, 1, false, 1); lotusBurst(x - .9, -.6, 3.0, .6); } if (past(1.5)) shatter(x + 2.8, 0);
            cam2("g2", [-5.6 - s.t * .4, -5.8, 1.6 + s.t * .5], [x * .6, 0, 2.2], 62, { lia: .15, sharpness: .04, tiltAngle: .07 * (1 - s.u) });
          }],
        },

        finale: [
          // 1. "One." Not a tick on the whole street, the rooster counts for itself
          () => finalCount(0),
          // 2. "Two."
          () => finalCount(1),
          // 3. "Three." The hand creeps to the Mão hour
          () => finalCount(2),
          // 4. the hand points to Mão: draw a deep breath, the throat held shut since that night
          () => { const s = S.s, x = 3.2, q = s.fail2 ? 0 : s.cast ? 0 : s.q, boss = () => dh(x, { st: "points_", kind_: "points_", k: 1, wind: 3 + .03 * sin(S.t * 40) * q, arm: [2.6, 2.6], bowHead: .15 }); if (s.fail2) { missed(boss, -8); return; } boss(); floorFx(x, 3, 3); KK.dimD = max(KK.dimD, .22 + .2 * q);
            catAt(-1.4, 0, 0, PH, { p: { pitch: .28 - .3 * q, sq: 1 + .2 * q, nod: -.5 * q, eye: 1 - .7 * q, p1: .15 + .45 * q, p2: .15 + .45 * q, f1: .06 - .5 * q, f2: .06 - .5 * q, tilt: .03 * sin(S.t * 40) * q, mouth: .1 * q } });
            if (s.k.held) { risingBits(-1.0, 0, 1.5, C.gold, 3, 3); for (let i = 0; i < 2; i++) { const w = 1 - (S.t * 1.3 + i / 2) % 1; quad(1, -1.0, 0, 1.4, 3 * w, 3 * w + .15, .05, C.gold, .6 * q); } } glow(-.9, -.2, 1.4, .4 + 2 * q, C.gold, .8); cam2("k4", [-4.2 + 3.0 * q, -4.4 + 2.0 * q, .8 + .3 * q], [-1.2 + .8 * (1 - q), 0, 1.5], 50 - 10 * q, { lia: .5, sharpness: .25 + .3 * q }); },
          // 5. give one small crow; the clock falls apart; the rooster cries; the temple lamp across the pond flickers
          () => { const s = S.s, x = 3.2; if (s.slot_) { dh(x, { st: "points_", kind_: "points_", k: 1, wind: 3, arm: [2.6, 2.6] }); floorFx(x, 3, 3); KK.dimD = max(KK.dimD, .4); catAt(-1.4, 0, 0, PH, { p: { pitch: -.02, sq: 1.2, nod: -.5, eye: .3 + .1 * s.q, p1: .6, p2: .6, mouth: .15 } }); glow(-.9, -.2, 1.6, 2.4, C.gold, .8); cam2("k5", [1.0, -3.0 + .6 * s.q, 1.4], [-1.4, 0, 1.5], 38, { lia: .5, sharpness: .55 }); return; }
            if (s.fail2) { missed(() => dh(x, { st: "gam", wind: 8 }), -8); return; }
            const u = s.t;
            if (u < 2.4) { const snap2 = (u > .4 && u < .9) || (u > 1.2 && u < 2.0); KK.dimD = max(KK.dimD, .4 * (1 - span_(u, .4, 1.6)));
              catAt(-1.4, 0, 0, PH, { p: { pitch: -.08, sq: 1.18, nod: -.62, mouth: snap2 ? .9 : .1, eye: .3, p1: .65, p2: .65, f1: -.45, f2: -.45 } }); if (past(.4)) sound("perfect2", .5, 1.7); if (past(1.2)) { sound("perfect2", .7, 1.9); sound("lotusBurst3", .5, 1.6); }
              if (snap2) for (let i = 0; i < 2; i++) { const w = (u * 1.5 + i / 2) % 1; quad(1, -.8 + 2.4 * w, 0, 1.9 + .5 * w, .2 + 1.2 * w, .4 + 1.3 * w, .05, C.gold, 1 - w); }
              dh(x, { st: u > 1.2 ? "stun" : "points_", wind: 3, vat: u > 1.2 ? .1 * sin(u * 34) : 0, arm: [1.2, 1.2] }); floorFx(x, 3, 12); if (s.attack_ === 1) prev2(x - 1, -.5, 3.6, C.gold, .8);
              cam2("k6", [-3.4 - .5 * u, -4.0, 1.2], [.6, 0, 1.9 + .4 * span_(u, 1, 2)], 52, { lia: .4, sharpness: .25 }); return; }
            if (u < 4.8) { const w = u - 2.4; if (past(2.4)) { for (let i = 0; i < 5; i++) shatter(x + rnd(1.6), rnd(1.6)); sound("shockwave", .8, 1.2); burst(x, 0, 2.6, 80, BRONZE, { v: 10, s: .28, l: 1.6, g: -9 }); }
              dh(x + 1.5, { st: "still", z: -6 * ease(span_(w, 0, 1.4)), wind: 3, bowHead: .5 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, t = clamp(w * (1.1 + .1 * (i % 3))), r = 1 + 2.8 * t, z = max(.2, 1 + (i % 4) * .9 + 2 * t - 6 * t * t); quad(2, x + cos(a) * r, sin(a) * r, z, .2, .5, .14, BRONZE, .9); glow(x + cos(a) * r, sin(a) * r, z, .8, BRONZE, .5); }
              if (s.attack_ === 2) finisher(x - .5, -.5, 2.4, 1.2, C.gold); catAt(-1.4, 0, 0, PH, { p: { pitch: .28, sq: 1, nod: -.1, eye: 1, f1: .06, f2: .06, p1: .15, p2: .15 } }); cam2("k7", [-4.6, -5.4, 1.6], [2.0, 0, 1.8], 56, { lia: .3, sharpness: .1 }); return; }
            S.hideAll();
            if (u < 7.6) { const k = span_(u, 4.8, 5.8); catAt(-1.4, 0, 0, PH - .25, { p: { pitch: .28, sq: .92, nod: .1 + .3 * k, eye: .2, mouth: u > 5.6 ? .5 + .2 * sin(u * 16) : 0, p1: .08, p2: .08, f1: .06, f2: .06, tilt: .05 * sin(u * 9), ear: -.4 } });
              if (u > 5.4 && random() < .35) { const e = random() < .5 ? 1 : -1; particles(-1.1, e * .24, 1.3, .3, e * .3, .2, [.7, .9, 1], .12, .9, -4); } if (past(5.8)) sound("cry", .35, 1.3);
              cam2("k8", [1.6 - .15 * (u - 4.8), -2.8, 1.25], [-1.3, 0, 1.25], 40, { lia: .6, sharpness: .55 }); return; }
            // across the pond, the lamp on the temple flickers
            const lamp = [12, 0, 3.2], jolt = ease(span_(u, 8.2, 8.6)) * Math.exp(-max(0, u - 8.6) * .8), dy = .9 * jolt * sin(u * 5);
            beam(12, 0, 4.6, lamp[0], dy, lamp[2], .03, BRONZE); glow(lamp[0], dy, lamp[2], 2.6 + 2 * jolt, [1, .72, .34], 1); quad(1, lamp[0], dy, lamp[2], .3, .9, .1, C.cream, .9); for (let i = -2; i <= 2; i++) glow(12.8, i * 1.5, 1.4 + (2 - abs(i)) * .9, 1.0, LACQUER2, .45); if (past(8.2)) sound("perfect2", .4, .4);
            const spin2 = ease(span_(u, 8.4, 9.0)); catAt(-1.4, 0, 0, PH - .25 + .25 * spin2, { p: { pitch: .28, sq: 1, nod: .3 - .5 * spin2, eye: .2 + .8 * spin2, mouth: u > 9.6 && u < 10.2 ? .35 : 0, p1: .15, p2: .15, f1: .06, f2: .06 } });
            if (past(10.0)) { lotusBurst(-.2, -1.6, .1, .45); sound("lotusBurst3", .7, .9); }
            cam2("kl", [-6.2 - .2 * (u - 7.6), -1.8, 1.7 + .12 * (u - 7.6)], [3, 0, 2.2], 48, { lia: 1.0, sharpness: .2 }); },
        ],
      };
      /** the finale's three counting beats: the camera closes in, one watch lights per count */
      function finalCount(i) {
        const s = S.s, x = 3.2, boss = () => dh(x, { st: "points_", kind_: "points_", k: 1, wind: i, arm: [2.6, 2.6] });
        const cam = () => { const u = i + (s.slot_ ? 0 : ease(s.t / .6)); cam2("e", [-5.4 + .7 * u, -4.8 + .7 * u, 3.0 - .45 * u], [.4 - .4 * u, 0, 1.6], 54 - 3 * u, { lia: .6, sharpness: .12 + .08 * u }); };
        KK.dimD = max(KK.dimD, .22);
        if (s.slot_) { const u = s.cast && !i ? ease(s.t / 1.8) : 1; boss(); floorFx(x, i, i); catAt(lerp(-5.5, -1.4, u), 0, 0, PH, u < 1 ? { st: "walk", spd: 3 } : { p: { pitch: .28, sq: 1 - .08 * s.q, nod: .1, eye: .15, f1: .06, f2: .06, p1: .15, p2: .15 } }); quad(1, -1.4, 0, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.cream, s.cast ? 0 : .7, true); cam(); return; }
        if (s.fail2) { missed(() => { boss(); floorFx(x, 6, 0); }, -8); return; }
        boss(); floorFx(x, i + ease(s.t / .2), i + 1); const squashNode = Math.exp(-s.t * 7); catAt(-1.4, 0, 0, PH, { p: { pitch: .28, sq: 1 - .12 * squashNode, nod: .5 * squashNode, eye: .15, f1: .06, f2: .06, p1: .15, p2: .15 } }); if (s.attack_ === 1) { quad(1, -1.4, 0, .1, .4, 4 + i, .12, C.gold, .9, true); glow(-1.4, 0, 2.2, 1.4, C.gold, .7); } cam();
      }
    },
  });
})(typeof self !== "undefined" ? self : this);
