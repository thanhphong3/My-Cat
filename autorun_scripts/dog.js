/* Cinematic script for the Tuất chapter (playing the Gate Dog). How to write: autorun_scripts/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, rain, JUMP, COMBO, COUNTER, HOLD, CHAPTERS, CHARGE, CK, CHARGE2, ATTACKS } = R;
  const LOTUS_SVG = enter => L("HOÁ ĐÁ!", enter, 1.0, 1.4, { contact: [[.05, .5, .4]], missCost: .06 });

  /* ------------------------------------------------------------ shared tools for this chapter */
  const common = S => {
    const { catAt, POSE, ease, PH } = S;
    /** split a beat into three scenes: waiting for input (u: lead-in 0→1, q: ring), hit (t), miss (t) */
    const beatStep = (slot_, isHit, fail2) => () => { const s = S.s; if (s.slot_) slot_(s.cast ? ease(s.t / s.beat.enter) : 1, s.cast ? 0 : s.q); else if (s.fail2) fail2(s.t); else isHit(s.t); };
    /** petrified dog: sits still like a statue, body turns stone-colored */
    const skin = (x, y = 0, z = 0) => { catAt(x, y, z, PH, { st: "sit", p: { amp: 0, nod: -.04, ear: .1, eye: .9, brow: .6, mouth: 0 } }); S.m.st = "rockslide"; S.m.t = 1; };
    /** bite: lunge, open jaws and snap, shake the head */
    const drought = (x, y, z, u) => catAt(x, y, z, PH, { p: { ...POSE.bash, mouth: .5 + .5 * Math.sin(u * 40), nod: .25 * Math.sin(u * 23), brow: 1 } });
    /** bark: rump up, head up, jaws opening to the rhythm */
    const bark = (x, y, g = 1) => catAt(x, y, 0, PH, { p: { ...POSE.autoPlay(g), yaw: 0, bz: 0, nod: -.35 * g, mouth: Math.abs(Math.sin(S.t * 14)) * g } });
    /** wrap every scene so chapter-specific state doesn't leak into the next one */
    const flawless = f => (...a) => { S.A.delay_ = 0; S.m.upgrade_ = 0; S.m.hoi = 0; f(...a); };
    const wrapUp = c => { for (const k in c.hoi) c.hoi[k] = c.hoi[k].map(flawless); c.finale = c.finale.map(flawless); c.out_ = flawless(c.out_); return c; };
    return { beatStep, skin, drought, bark, wrapUp };
  };

  /* ============================================================ Ông Ba Bị
     sucking sack mouth (brace, three bites yank off a sack) → swing sack → throw sack (petrify) → twelve eyes → hide in bamboo (sniff).
     Finish: hold like stone before the sack mouth, bite three times, three sacks deflate, the kids run out, the eye still open tells of the one who went to the gate. */
  R.addFoe("babi", {
    timer: { R: .9, H: 1.3, Z: 0, X: 1.9, M: 2.0, far_: 4.9, aura: 2.3, nz: 1.8, cast: "la" },
    hoi: [
      { id: "babi_mouthPos", phase: 1, color_: .17, beat2: [HOLD(1.7), J("GIẬT BỊ!", .5, .9, 2.4, [[.3, 1, 0], [.56, 1, 0], [.88, 4, 2]], { missCost: .2 })] },
      { id: "babi_swing", phase: 1, color_: .17, beat2: [L("HỤP XUỐNG!", 1.7, 1.0, 1.3, { contact: [[.05, .55, .4]], missCost: .06 }), COMBO("CẮN TỚI!")] },
      { id: "babi_throwAttack", phase: 2, color_: .17, beat2: [LOTUS_SVG(1.8), CHAPTERS("SỦA TO!")] },
      { id: "babi_mat", phase: 2, color_: .16, beat2: [JUMP(1.8), K("SỦA CHÓI MẮT!", .4, .9, 2.0, [[.45, 4, 2]], { missCost: .2 }), COMBO("CẮN CHÂN!")] },
      { id: "babi_stalk", phase: 3, color_: .19, beat2: [K("ĐÁNH HƠI!", 1.9, 1.1, 1.3, [[.5, 1, 0]], { missCost: .2 }), LOTUS_SVG(.3), CHARGE] },
    ],
    finale: [CHARGE2(2.6, .8), CK("J", "CẮN MỘT CÁI!", .5, .9, 1.1, [[.2, 1, 1]]), CK("J", "CẮN HAI CÁI!", .35, .85, 1.1, [[.2, 2, 1]]), CK("J", "GIẬT BỊ!", .7, 1.0, 10.5, [[.3, 3, 2], [1.8, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "GIẬT BỊ!": "SNATCH THE SACK!", "HỤP XUỐNG!": "DUCK!", "CẮN TỚI!": "LUNGE AND BITE!", "HOÁ ĐÁ!": "TURN TO STONE!", "SỦA TO!": "BARK LOUD!", "SỦA CHÓI MẮT!": "BARK THE EYES SHUT!", "CẮN CHÂN!": "BITE HIS ANKLES!", "ĐÁNH HƠI!": "SNIFF HIM OUT!", "CẮN MỘT CÁI!": "FIRST BITE!", "CẮN HAI CÁI!": "SECOND BITE!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, chain2, hold2, dashX, needEye, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, flowerRain,
        C, K: ORANGE, quad, burst, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, POSE } = S;
      const { beatStep, skin, drought, bark, wrapUp } = common(S);
      /** place Ông Ba Bị. ball: sacks left; wrapLines2: sack deflated; an: ducked into the bush (0..1); delay_: kids that have run out */
      const granny = (x, o = {}) => { S.A.delay_ = o.delay_ || 0; slam(x, { ...o, b: { ball: o.ball ?? 3, wrapLines2: !!o.wrapLines2, hide: o.hide || 0, sit: o.sit || 0, arm: o.arm, bowHead: o.bowHead || 0 } }); };
      /** leaves and dust sucked toward the sack mouth */
      const missCost = (x, k) => { for (let i = 0; i < 4; i++) { const a = rnd(.9), r = 2 + 5 * random(), px = x - r, py = a * r * .5; particles(px, py, .3 + 2 * random(), r * 2 * k, -py * 2 * k, .4, i % 2 ? [.6, .7, .3] : [.62, .55, .42], .2, .4, 0, 0); } glow(x - 1.3, 0, 1.6, 2.6 * k, [.30, .22, .40], .8); };
      /** bamboo shakes where he hides */
      const dustPuff = (x, y, k) => { for (let i = 0; i < 2; i++) if (random() < k) particles(x + rnd(.9), y + rnd(.9), .4 + 2.6 * random(), rnd(1), rnd(1), -1, [.45, .66, .30], .22, 1, -2); };

      return wrapUp({
        out_: w => { const u = ease(w / 1.5), x = lerp(9, 4.2, u); granny(x, { st: w > 1.7 ? "gam" : "resting", spd: w < 1.5 ? 3 : 0, walk: w < 1.5 ? 3 : 0 }); if (w < 1.5 && random() < .3) burst(x, 0, .1, 3, [.6, .52, .4], { v: 2, s: .2, l: .5 }); if (past(2.5)) sound("stomp", .7, .6); if (past(3.3)) { sound("appear", .6, .6); quad(1, x - .6, 0, 1.7, .4, 4, .5, [.5, .3, .6], .8); } },

        hoi: {
          babi_mouthPos: [
            hold2({ mx: -2.8, tx: -.2, Rm: 8.6, boss: u => { granny(3.0, { st: "bagOpen", kind_: "wind", k: u }); if (past(.2)) { emitFx("announce", { kind_: "wind" }); sound("dodge", .9, .4); } missCost(3.0, max(0, u - .3)); },
              squash2: q => { granny(3.0 - .5 * q, { st: "bagOpen", kind_: "wind", k: 1, fired: true }); missCost(2.5, 1.2); if (random() < .4) burst(-2.8, rnd(.4), .1, 3, [.6, .52, .4], { v: 3, s: .16, l: .4 }); },
              shatter: u => { granny(2.5 + 2 * u, { st: "dazed", flipOver: -.6 * sin(PI * u) }); if (past(.15)) { sound("high_2", 1, 1.4); quad(1, 1.4, 0, 1.6, .6, 7, .4, C.cream, .9); } } }),
            beatStep((u, q) => { granny(3.0, { st: "dazed" }); catAt(lerp(-.2, -1.6, u), -.1, 0, PH, { p: POSE.test_(q) }); windup(); shoulderCam("g", 2.8 - .4 * q, 1.7, .5, 4.4, 1.5, 60, { lia: .3, sharpness: .1, tiltAngle: -.05 * q }); },
              t => { const jerk = t > .88, v = out((t - .88) / 1.1); granny(3.0 + 1.4 * v, { st: jerk ? "stun" : "dazed", ball: jerk ? 2 : 3, delay_: jerk ? 1 : 0, flipOver: -.6 * sin(PI * v), y: jerk ? 0 : rnd(.05) }); if (!jerk) { drought(1.55, -.35, .5 + .2 * sin(t * 24), t); if (S.s.attack_ === 0) prev2(2.1, -.7, 1.4, C.cream, .8); orbitCam("h", [2.0, -.2, 1.5], -.9 + .6 * t, 4.2, 1.1, 56, { lia: .15, sharpness: .1 }); return; }
                if (past(.89)) { emitFx("bagSnatch", { x: 3.0, y: 0, n: 1 }); sound("stun", 1, 1); heavyHit(2.2, -.5, 1.6, C.gold, 1); }
                catAt(lerp(1.55, -2.4, v), -.35, 1.8 * sin(PI * v), PH, { p: POSE.skin }); glow(lerp(2.1, -1.6, v), -.4, 1.5 + 2 * sin(PI * v), 1.6, [1, .84, .5], .7); cam2("i", [-4.6, -4.2, 1.0 + v], [.8, 0, 1.5], 62, { lia: .2, sharpness: .06, tiltAngle: .07 * (1 - v) }); },
              t => { granny(2.6, { st: "bagOpen", kind_: "wind", k: 1, fired: true }); missCost(2.6, 1.4); gold2(-5.4, -1.2, [.2, 0, 1.0]); flyAtCam(-5.4, -1.2); })],

          babi_swing: [
            dodge("dodgeThrough", { cast: u => { granny(3.6, { st: "fan", kind_: "fan", k: u, s: 1 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); }, darkness: q => granny(lerp(3.6, -2.4, q ** 1.5), { st: "fan", kind_: "fan", k: 1, fired: q > .5, s: 1 }), past: T => { granny(-2.4 - 7 * T, { st: "fan", kind_: "fan", k: 1, fired: true, s: 1 }); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .7); quad(2, -3, 0, 1.6, 1, 6, .3, [.66, .52, .34], .8); } } }),
            chain2({ slot_: () => granny(2.9, { st: "tired", bowHead: .4 }) })],

          babi_throwAttack: [
            beatStep((u, q) => { granny(3.8, { st: "throwAttack", kind_: "rain", k: u }); if (past(.2)) emitFx("announce", { kind_: "rain" }); skin(-3.2); for (let i = 0; i < 4; i++) { const x = [-3.2, -1.7, -4.4, -.8][i], y = [0, .9, -.7, -.9][i]; S.A.h.push({ id: 400 + i, k: "mixHash", src: "ball", x, y, r: 1.3, t: min(.92, u * .55 + .37 * q * q) * 1.2, T: 1.2 }); } orbitCam("a", [-2.2, 0, 1.6 + 1.2 * (1 - q)], -.9 + .4 * q, 7.2 - 1.4 * q, 1.2, 62, { lia: .4, sharpness: .06, tiltAngle: .06 * q }); },
              t => { granny(3.8, { st: "dazed" }); skin(-3.2); if (past(0)) { emitFx("out_", { kind_: "rain" }); sound("stoneImpact", 1, .7); heavyHit(-3.2, 0, 1.5, C.cream, .9); burst(-3.2, 0, 1.6, 30, [.66, .52, .34], { v: 9, s: .24, l: .8, g: -9 }); for (const [x, y] of [[-1.7, .9], [-4.4, -.7], [-.8, -.9]]) burst(x, y, .2, 16, [.6, .52, .4], { v: 5, s: .28, l: .6 }); }
                const u = out(t / .8); glow(lerp(-3.2, -5.5, u), -1 * u, 1.6 + 3 * u - 2.6 * u * u, 1.8, [.66, .52, .34], .6); cam2("b", [-5.8, -3.2, .7], [-2.0, .1, 1.3], 58, { lia: .2, sharpness: .1 }); },
              t => { granny(3.8, { st: "gam" }); if (past(.3)) burst(-3.2, 0, 1, 30, [.66, .52, .34], { v: 8, s: .26, l: .7 }); gold2(-6, -1); flyAtCam(-6, -1); }),
            beatStep((u, q) => { granny(3.6, { st: "dazed" }); bark(-3.6, 0, q); windup(); cam2("c", [-5.6 + .5 * q, -2.0, .55], [2.0, 0, 1.9], 62 - 6 * q, { lia: .35, sharpness: .12, tiltAngle: -.07 * q }); },
              t => { const rage = t > .6, v = out((t - .6) / 1.2); bark(-3.6 + .4 * out(t * 4), 0, 1); if (t < .65) for (let i = 0; i < 3; i++) if (t > i * .14) wavePh(-2.6, 0, .6 + (t - i * .14) * 9); if (past(.1) || past(.26) || past(.42)) { sound("cry", .9, .8); K_sh(.5); }
                granny(3.6 + 3.6 * v, { st: rage ? "stun" : "dazed", z: rage ? 2 * sin(PI * clamp((t - .6) / .8)) : 0, flipOver: -1.2 * sin(PI * v), ball: 3 }); if (S.s.attack_ === 2) heavyHit(2.8, -.3, 1.7, auraColor(), 1.2); orbitCam("d", [lerp(-1, 3, ease(t / .7)) + 1.5 * v, 0, 1.6], -.55 + .3 * t, 7.4, 1.0, 60, { lia: .2, sharpness: .05 }); },
              t => { granny(3.6, { st: "gam" }); bark(-3.6, 0, .3); gold2(-6.4, 0); flyAtCam(-6.4, 0); })],

          babi_mat: [
            dodge("jump", { cam2: u => cam2("a", [1.4 - .8 * u, -3.6, 2.3], [3.4, 0, 2.2], 50 - 8 * u, { sharpness: .2, tiltAngle: .06 }), cast: u => { granny(3.8, { st: "mat", kind_: "cast", k: u }); if (past(.2)) { emitFx("announce", { kind_: "cast" }); sound("appear", .7, .5); } for (let i = 0; i < 12; i++) if (u > i / 14) { const a = i / 12 * TAU; glow(3.0, 1.5 * cos(a), 2.1 + 1.3 * sin(a), .55, [1, .86, .5], .9); } },
              darkness: q => { granny(3.8, { st: "mat", kind_: "cast", k: 1 }); for (let i = 0; i < 5; i++) beam(3.0, 0, 2.2, lerp(3, -6, q * q), (i - 2) * (.3 + 1.6 * q), lerp(2, .35, q), .09, [1, .80, .42]); },
              past: T => { granny(3.8, { st: "mat", kind_: "cast", k: 1, fired: true }); if (T < .3) for (let i = 0; i < 5; i++) beam(3.0, 0, 2.2, -12, (i - 2) * 2.2, .3, .14 * (1 - T / .3), [1, .80, .42]); if (past(0)) { emitFx("out_", { kind_: "cast" }); sound("fire", .9, .6); } } }),
            beatStep((u, q) => { granny(3.4, { st: "mat", kind_: "cast", k: .5 }); bark(-3.2, -.2, q); windup(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + S.t; glow(2.7, 1.5 * cos(a), 2.1 + 1.3 * sin(a), .5, [1, .86, .5], .8); } cam2("b", [-5.4, -2.6 + .4 * q, .8], [2.4, 0, 2.1], 56 - 6 * q, { lia: .4, sharpness: .1 }); },
              t => { bark(-3.0, -.2, 1); if (t < .5) wavePh(-2.2, -.2, .5 + 11 * t); if (past(.05)) sound("cry", 1, .9); const isHit = t > .45; granny(3.4 + out((t - .45) / .8), { st: isHit ? "dazed" : "mat", kind_: "cast", k: .5, bowHead: isHit ? .6 : 0, y: isHit ? .06 * sin(t * 30) : 0 }); if (past(.46)) { heavyHit(2.8, 0, 2.2, C.gold, 1); sound("stun", .8, 1.3); } if (isHit) for (let i = 0; i < 3; i++) glow(3.4 + .7 * cos(t * 6 + i * 2.1), .7 * sin(t * 6 + i * 2.1), 3.3, .5, C.gold, .9); orbitCam("c", [2.2, 0, 1.8], -1.0 + .5 * t, 5.6, 1.2, 56, { lia: .2, sharpness: .12 }); },
              t => { granny(3.4, { st: "mat", kind_: "cast", k: 1, fired: true }); if (t < .4) beam(2.8, 0, 2.2, -3.2, -.2, .8, .2, [1, .80, .42]); gold2(-6, -.2); flyAtCam(-6, -.2); }),
            chain2({ slot_: () => granny(2.9, { st: "dazed", bowHead: .5 }) })],

          babi_stalk: [
            beatStep((u, q) => { if (past(.1)) emitFx("announce", { kind_: "sealed" }); granny(3.8, { st: "hide", hide: min(1, u * 1.6) }); dustPuff(3.8, 0, 1); dustPuff(-.5, 4, .5); catAt(-2.6, 0, 0, PH, { p: { ...POSE.test_(.3), nod: .45 - .3 * q, ear: 1, mouth: .2 * Math.abs(sin(S.t * 9)) } }); if (!S.s.cast) risingBits(-2.0, 0, .7, [.55, 1, .7], 1, 2); cam2("a", [-4.6 + .5 * q, -1.6, .65], [-.6, .2, .9], 54 - 8 * q, { lia: .4, sharpness: .25, tiltAngle: .05 }); },
              t => { const u = ease(t / .8); S.m.hoi = 1; catAt(-2.6, 0, 0, PH, { p: { ...POSE.kneel, nod: -.2, eye: 1, ear: 1 } }); S.m.hoi = 1; const x = lerp(3.8, -5.4, u), y = 3.2 * sin(PI * u); granny(x, { y, st: "hide", hide: 1 }); dustPuff(x, y, 1); for (let i = 0; i < 6; i++) if (u > i / 7) { const v = i / 7; glow(lerp(3.8, -5.4, v), 3.2 * sin(PI * v), .1, .7, [.55, 1, .7], .8); } if (past(.1)) sound("dodge", .8, .8); orbitCam("b", [-2.0, .8, 1.0], -.5 + 1.1 * u, 7.0, 3.4, 58, { lia: .25, sharpness: .05 }); },
              t => { granny(lerp(3.8, -.6, ease(t / .3)), { st: "hide", hide: t < .3 ? 1 : 0, kind_: "fan", k: 1 }); gold2(-7, 0); flyAtCam(-7, 0); }),
            beatStep((u, q) => { const h = ease(u); granny(-5.6 + .5 * q, { st: "fan", kind_: "fan", k: q, a: PH, hide: 1 - h, s: -1 }); dustPuff(-5.6, 0, 1 - h); catAt(-2.6, 0, 0, PH, { p: POSE.test_(1.2 * q) }); cam2("c", [.6 - .6 * q, -3.2, .9], [-3.8, 0, 1.5], 58, { lia: .35, sharpness: .1, tiltAngle: -.08 * q }); },
              t => { skin(-2.6); const v = out((t - .15) / .9); granny(-5.0 + .7 * min(1, t / .15) - 2.6 * v, { st: t > .15 ? "stun" : "fan", kind_: "fan", k: 1, fired: true, a: PH, flipOver: -.8 * sin(PI * v) }); if (past(.15)) { emitFx("out_", { kind_: "fan" }); heavyHit(-3.4, -.2, 1.3, C.cream, 1.1); sound("stoneImpact", 1, .8); } cam2("d", [.8, -3.8, 1.3], [-4.0, 0, 1.3], 60, { lia: .2, sharpness: .1 }); },
              t => { granny(-5.0, { st: "fan", kind_: "fan", k: 1, fired: true, a: PH }); if (past(.3)) burst(-2.6, 0, 1.2, 26, [.66, .52, .34], { v: 8, s: .24, l: .7 }); gold2(1.6, -.4); flyAtCam(1.6, -.4); }),
            dashX()],
        },

        finale: [
          // 1. sack mouth opens wide; the dog petrifies at the gate, too heavy to suck in
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q; const boss = () => granny(2.8, { st: "bagOpen", kind_: "wind", k: 1, fired: true, spd: 0 }); if (s.fail2) { missed(boss, -6.5); return; } boss(); missCost(2.8, 1.5);
            const x = -2.4 + .8 * (s.cast ? ease(s.t / 1.4) : 1) * (1 - q); if (q > .25) skin(x); else catAt(x, 0, 0, PH, { p: { ...POSE.kneel, roll: .08 * sin(S.t * 13) } }); if (s.k.held) { ORANGE.sh = max(ORANGE.sh, .18 * q); if (random() < .5) burst(x, rnd(.5), .1, 3, [.6, .66, .68], { v: 3, s: .16, l: .5 }); } aura(x, 0, -.1, 1.2 + q, auraColor(), .25 + .5 * q);
            orbitCam("a", [.2, 0, 1.5], -.15 - .9 * q, 8.0 - 2.6 * q, 2.0 - 1.3 * q, 58, { lia: .5, sharpness: .04, tiltAngle: -.06 * q }); },
          // 2. he runs out of breath, the dog lunges and bites off the first
          () => { const s = S.s, boss = () => granny(2.6, { st: "tired" }); if (s.slot_) { boss(); catAt(-2.0, -.3, 0, PH, { p: POSE.test_(1.2 * s.q) }); windup(); cam2("b", [-3.9, -2.4, .7], [2.0, 0, 1.5], 56 - 6 * s.q, { lia: .4, sharpness: .12 }); return; } if (s.fail2) { missed(boss, -6); return; }
            const u = out(s.t / .2); boss(); drought(lerp(-2.0, 1.2, u), lerp(-.3, -.7, u), .7 * u, s.t); if (s.attack_ === 1) { prev2(1.9, -.9, 1.5, C.cream, 1.3); sound("heavyImpact", .7, 1.4); } cam2("c", [-.2, -3.4, 1.2], [1.8, -.3, 1.4], 52, { lia: .12, sharpness: .1, tiltAngle: .1 }); },
          // 3. bite the second, the sack straps fray
          () => { const s = S.s, boss = () => granny(2.6, { st: "dazed", y: s.isHit ? .12 * sin(s.t * 28) : 0, flipOver: -.25 }); if (s.slot_) { boss(); drought(1.2, -.7, .7 + .1 * sin(S.t * 8), .1); windup(); cam2("d", [4.6, -3.0, 2.6], [1.6, -.4, 1.4], 52, { lia: .3, sharpness: .14, tiltAngle: -.08 }); return; } if (s.fail2) { missed(boss, -6); return; }
            boss(); drought(1.3 - .5 * out(s.t * 2), -.8, .9 + .3 * sin(s.t * 26), s.t); if (s.attack_ === 1) { prev2(2.0, -.9, 1.7, C.gold, 1.4); burst(2.2, -.6, 1.7, 20, [.54, .40, .22], { v: 7, s: .16, l: .7, g: -8 }); sound("heavyImpact", .8, 1.6); } orbitCam("e", [1.8, -.4, 1.5], -.4 + .5 * s.t, 4.0, 1.0, 54, { lia: .15, sharpness: .14 }); },
          // 4. yank the sack; three deflate, the kids run out around the gate, the open eye remembers who went to the gate that night
          () => { const s = S.s, boss = () => granny(2.6, { st: "dazed", ball: 3 }); if (s.slot_) { boss(); drought(1.0, -.6, .8, 0); aura(1.0, -.6, .7, 1.6, auraColor(), .4 + .6 * s.q); windup(); cam2("f", [-2.8 + .6 * s.q, -4.0, .6], [1.6, 0, 1.6 + .3 * s.q], 60 - 10 * s.q, { lia: .4, sharpness: .1, tiltAngle: .1 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < 2.4) { const v = out((t - .3) / 1.6), jerk = t > .3; if (past(.3)) { emitFx("bagSnatch", { x: 2.6, y: 0, n: 3 }); finisher(2.0, -.4, 1.7, 1.4, C.gold); } granny(2.6 + 1.8 * v, { st: "stun", wrapLines2: jerk, flipOver: -1.0 * sin(PI * v), z: 1.6 * sin(PI * v), delay_: t > 1.1 ? 2 : 0 }); catAt(lerp(1.0, -2.6, v), -.6, 2.6 * sin(PI * clamp((t - .3) / 1.3)), PH, { p: POSE.skin, spin: -TAU * ease(span_(t, .4, 1.4)) }); if (jerk && random() < .7) particles(2.4 + rnd(1.5), rnd(1.5), 2 + rnd(1), rnd(3), rnd(3), 2, [.80, .66, .38], .26, 1.2, -6); orbitCam("g", [1.4 + v, 0, 1.6 + .6 * sin(PI * v)], -.5 - .3 * v, 6.8, 1.0, 62, { lia: .1, sharpness: .04 }); return; }
            const v = t - 2.4, sit = 1; if (past(3.0)) sound("jump", .5, 1.4); if (past(3.6)) sound("jump", .5, 1.7);
            granny(1.4, { y: -13.8, a: -2.2, st: "still", wrapLines2: true, sit, delay_: 3, arm: v > 3.4 ? [.3, 1.6] : [.4, .4] });
            if (v < 2.6) { catAt(-1.0, -13.4, 0, lerp(PH, PH + .6, ease(v)), { st: "walk", p: { ...POSE.flaunt, nod: -.1 } }); cam2("h", [-2.6, -6.2 - .3 * v, 2.6 - .2 * v], [0, -15, 1.1], 52, { sharpness: .14 }); return; }
            catAt(-.6, -13.4, 0, PH - .5, { st: "sit", p: { nod: v > 5 ? -.04 : .06, eye: v > 6.4 ? .55 : 1, ear: .2, turn: .3 * ease(v - 5) } }); glow(1.25, -14.15, 2.35, .7 + .1 * sin(S.t * 4), [1, .9, .6], .8); if (v > 3 && random() < .2) flowerRain(.2, -13.6, 1, C.gold);
            if (v < 5.4) cam2("i", [1.3 - .1 * (v - 2.6), -9.6, 1.7], [.6, -13.9, 1.7], 40, { sharpness: .45 }); else orbitCam("l", [.1, -13.8, 1.2], PI + .5 - .2 * (v - 5.4), 6.4 + .5 * (v - 5.4), 2.0 + .4 * (v - 5.4), 52, { lia: 1.2, sharpness: .12 });
          },
        ],
      });
      function K_sh(k) { ORANGE.sh = max(ORANGE.sh, k); }
    },
  });

  /* ============================================================ Torch of the Heaven Army
     three ropes (bite each) → noose (counter, yank back) → line formation (jump, domino shove) → thrown torches, swat torches → rush in (brace, howl for the village).
     Finish: brace until the rope is taut, bite through, petrify so the whole squad pulls and topples backward, bark once; the captain slumps in the road, then plants a torch again. */
  R.addFoe("heavenTorch", {
    timer: { R: .9, H: 1.25, Z: 0, X: 1.9, M: 1.9, far_: 5.0, aura: 2.3, nz: 1.75, cast: "noose" },
    hoi: [
      { id: "heavenTorch_rope2", phase: 1, color_: .17, beat2: [J("CẮN DÂY!", 1.8, 1.0, .9, [[.1, 2, 1]]), J("CẮN NỮA!", .1, .85, .9, [[.1, 2, 1]]), J("ĐỨT NỐT!", .1, .85, 2.0, [[.14, 4, 2]])] },
      { id: "heavenTorch_noose", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), J("GIẬT NGƯỢC!", .5, .9, 2.0, [[.5, 4, 2]], { contact: [[.35, .55, .4]] })] },
      { id: "heavenTorch_row", phase: 2, color_: .16, beat2: [JUMP(1.9), K("XÔ NGÃ CẢ HÀNG!", .5, .95, 2.4, [[.3, 2, 1], [.55, 2, 1], [.8, 3, 2]], { missCost: .2 })] },
      { id: "heavenTorch_gain_", phase: 2, color_: .17, beat2: [LOTUS_SVG(1.7), J("CẮN ĐUỐC!", .9, .85, .9, [[.06, 2, 1]], { missCost: .12 }), COMBO("CẮN TỚI!")] },
      { id: "heavenTorch_rush", phase: 3, color_: .19, beat2: [HOLD(1.7), CHAPTERS("TRU LÊN!"), CHARGE] },
    ],
    finale: [CHARGE2(2.6, .6), ATTACKS("K", "CẮN THỪNG!", .8, .9, [[.1, 1, 1]]), CK("L", "HOÁ ĐÁ!", .7, 1.0, 1.8, [[.55, 2, 2]]), CK("K", "SỦA MỘT TIẾNG!", .8, 1.1, 10.5, [[.3, 3, 2], [1.2, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "CẮN DÂY!": "BITE THE ROPE!", "CẮN NỮA!": "BITE AGAIN!", "ĐỨT NỐT!": "SNAP THE LAST ONE!", "GIẬT NGƯỢC!": "YANK IT BACK!", "XÔ NGÃ CẢ HÀNG!": "TOPPLE THE LINE!", "HOÁ ĐÁ!": "TURN TO STONE!", "CẮN ĐUỐC!": "BITE THE TORCH!", "CẮN TỚI!": "LUNGE AND BITE!", "TRU LÊN!": "HOWL!", "CẮN THỪNG!": "CHEW THE ROPES!", "SỦA MỘT TIẾNG!": "ONE GREAT BARK!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, chain2, returnShot, parry, hold2, dashX, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, column, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, cast,
        C, K: ORANGE, quad, burst, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, POSE } = S;
      const { beatStep, skin, drought, bark, wrapUp } = common(S);
      /** place the captain. day: ropes left; eatenSouls: hide the six soldiers following */
      const dual2 = (x, o = {}) => slam(x, { ...o, b: { thread: o.thread || 0, eatenSouls: o.eatenSouls || 0, sit: o.sit || 0, arm: o.arm, bowHead: o.bowHead || 0 } });
      /** a column of soldiers marching along a road across the arena */
      const row = (i, x, w) => S.A.h.push({ id: i, k: "routeOf", src: "bell2", x, y: 7, a: 0, r: 14, w: 1, t: clamp(w, .03, .97), T: 1 });
      /** torch stuck in the ground */
      const gain_ = (x, y, k = 1) => { beam(x, y, 0, x, y, 1.4, .09, [.55, .32, .18]); glow(x, y, 1.55, 2.6 * k, [1, .58, .20], .85); if (random() < .5) particles(x + rnd(.1), y + rnd(.1), 1.5, rnd(.3), rnd(.3), 1.6, [1, .62, .22], .22, .6, 1); };

      /** beat where the nth rope is bitten through (counting from 1) */
      const cat = n => beatStep((u, q) => { dual2(3.4, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 4 - n }); if (n === 1 && past(.3)) { emitFx("out_", { kind_: "toward" }); sound("sweep", 1, .7); } const x = -2.6 + .35 * (n - 1) + .4 * u; catAt(x, 0, 0, PH, { p: { ...POSE.kneel, roll: .12 * sin(S.t * 19), nod: -.2 - .2 * q } }); if (random() < .4) burst(x - .4, rnd(.3), .1, 2, [.6, .52, .4], { v: 2, s: .16, l: .4 }); cam2("c" + n, [x - [2.6, -1.2, 1.4][n - 1], -[2.6, 3.4, 4.6][n - 1], [.6, 1.5, .5][n - 1]], [x + 1.4, 0, 1.1], 56 - 6 * q, { lia: .25, sharpness: .14, tiltAngle: [.07, -.08, .1][n - 1] }); },
        t => { const x = -2.6 + .35 * (n - 1) + .4; dual2(3.4 + (n === 3 ? 2.4 * out(t / .7) : .2), { st: n === 3 ? "stun" : "rope", kind_: "toward", k: 1, fired: true, thread: 3 - n, flipOver: n === 3 ? -1.2 * sin(PI * clamp(t / 1.4)) : -.15 }); drought(x + .3, 0, .5 * sin(PI * clamp(t / .6)), t); if (S.s.attack_ >= 1) { quad(2, x + .8, -.2, .9, .4, 3, .16, C.moonPin, 1); burst(x + .8, -.2, .9, 16, [.80, .66, .38], { v: 7, s: .18, l: .5, g: -9 }); sound("heavyImpact", .8, 1 + .2 * n); } if (n === 3) { if (S.s.attack_ === 2) { emitFx("ropeSnap", { x: 3.4, y: 0 }); sound("shockwave", .9, 1); } cam2("z", [-5.0, -4.4, 1.6], [2.0, 0, 1.2], 62, { lia: .25, sharpness: .06 }); } else cam2("c" + n, [x - [2.6, -1.2][n - 1], -[2.6, 3.4][n - 1], [.6, 1.5][n - 1]], [x + 1.4, 0, 1.1], 50, { lia: .15, sharpness: .14 }); },
        t => { dual2(3.4, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 4 - n }); gold2(-6, 0, [-.4, 0, .6]); flyAtCam(-6, 0); });

      return wrapUp({
        out_: w => { const u = ease(w / 1.8), x = lerp(10, 4.4, u); dual2(x, { st: w > 1.9 ? "gam" : "resting", spd: w < 1.8 ? 3 : 0, walk: w < 1.8 ? 3 : 0 }); if (past(.3) || past(.75) || past(1.2) || past(1.65)) { sound("stomp", .5, .6); ORANGE.sh = max(ORANGE.sh, .25); } if (past(3.3)) { sound("sweep", .7, .7); quad(1, x, 0, 2, 1, 9, .6, [1, .6, .24], .8); } },

        hoi: {
          heavenTorch_rope2: [cat(1), cat(2), cat(3)],

          heavenTorch_noose: [
            returnShot(0, { rooster2: (x, u) => { dual2(x, { st: "noose", kind_: "cast", k: u }); if (past(.2)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => dual2(x, { st: "noose", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .8, 1.2); } }),
            returnShot(1, { rooster2: (x, u) => dual2(x, { st: "noose", kind_: "cast", k: u }), throwAttack: x => dual2(x, { st: "noose", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .8, 1.4); } }),
            beatStep((u, q) => { dual2(3.8, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 1 }); catAt(-1.8 - .9 * q, 0, 0, PH, { p: { ...POSE.kneel, pitch: .8, mouth: 1, nod: -.1 } }); windup(); cam2("d", [-.2, -5.8, .7], [.6, 0, 1.2], 58, { lia: .4, sharpness: .06, tiltAngle: -.05 * q }); },
              t => { const g = out((t - .25) / .8); dual2(lerp(3.8, -4.6, g), { st: t > .25 ? "stun" : "rope", kind_: "toward", k: 1, fired: true, thread: t < .5 ? 1 : 0, z: 3.6 * sin(PI * g), flipOver: -3 * g, y: 1.2 * g }); catAt(-2.7 + 1.2 * ease(t / .4), 0, 0, PH, { p: { ...POSE.autoPlay(1), nod: -.45, mouth: 1 } }); if (past(.25)) { sound("sweep", 1, .6); slashLine(.6); } if (S.s.attack_ === 2) { heavyHit(1.0, 0, 3.4, C.gold, .9); sound("shockwave", .8, 1.2); } cam2("e", [-2.4 - 1.0 * g, -6.6, .8 + .8 * g], [0, 0, 1.6 + 1.6 * sin(PI * g)], 64, { lia: .2, sharpness: .04, tiltAngle: .08 * sin(PI * g) }); },
              t => { dual2(3.8, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 1 }); gold2(2.0, -.6, [-.8, 0, .8]); flyAtCam(2.0, -.6); })],

          heavenTorch_row: [
            dodge("jump", { cam2: u => cam2("a", [-7.4 + u, -4.8, 5.6 - 1.4 * u], [-1.6, 1, .6], 60, { sharpness: .04, tiltAngle: .06 }), cast: u => { dual2(4.4, { st: "row", kind_: "sharpness", k: u, eatenSouls: 1 }); if (past(.2)) { emitFx("announce", { kind_: "sharpness" }); sound("warning", .6, .6); } for (let i = 0; i < 3; i++) if (u > .2 * i) row(500 + i, -5.5 + 1.8 * i, .12 * u); }, darkness: q => { dual2(4.4, { st: "row", kind_: "sharpness", k: 1, eatenSouls: 1 }); for (let i = 0; i < 3; i++) row(500 + i, -5.5 + 1.8 * i, lerp(.12, .5 - .05 * i, q)); }, past: T => { dual2(4.4, { st: "row", kind_: "sharpness", k: 1, fired: true, eatenSouls: 1 }); for (let i = 0; i < 3; i++) row(500 + i, -5.5 + 1.8 * i, .5 - .05 * i + .7 * T); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); sound("stomp", .8, .7); } } }),
            beatStep((u, q) => { dual2(3.6, { st: "resting", eatenSouls: 1 }); for (let i = 0; i < 3; i++) row(510 + i, -.8 + 1.5 * i, .46 + .02 * sin(S.t * 6 + i)); catAt(-4.2, -.2, 0, PH, { p: POSE.test_(1.3 * q) }); windup(); cam2("b", [-6.4, -1.4 - 1.2 * u, .5], [1.0, .2, 1.2], 58 - 8 * q, { lia: .4, sharpness: .12 }); },
              t => { const x = lerp(-4.2, 2.0, out(t / .85)); catAt(x, -.2, .5 * abs(sin(t * 12)), PH, { p: POSE.slam }); streak2(0, x - .5, -.2, .8, .8, auraColor()); for (let i = 0; i < 3; i++) { const xi = -.8 + 1.5 * i, milestone = [.3, .55, .8][i]; if (t < milestone) row(510 + i, xi, .46); else if (past(milestone)) { prev2(xi, -.4, 1.0, C.cream, 1.2); sound("stoneImpact", .8, .9 + .15 * i); } if (t >= milestone) { const v = t - milestone; burst_(xi + 4 * v, .2 * i, max(.2, 1 + 5 * v - 9 * v * v), v); } } dual2(3.6 + 2.2 * out((t - .8) / .8), { st: t > .8 ? "stun" : "dazed", eatenSouls: 1, flipOver: -1.2 * sin(PI * clamp((t - .8) / 1.2)) }); if (S.s.attack_ === 2) heavyHit(2.8, -.2, 1.2, auraColor(), 1.1); orbitCam("c", [x + .8, 0, 1.0], -.75 + .25 * t, 5.6 + t, 1.3, 62, { lia: .15, sharpness: .05 }); },
              t => { dual2(3.6, { st: "gam" }); for (let i = 0; i < 3; i++) row(510 + i, -.8 + 1.5 * i, .46 + .3 * t); gold2(-6.6, -.4); flyAtCam(-6.6, -.4); })],

          heavenTorch_gain_: [
            beatStep((u, q) => { dual2(4.4, { st: "rain", kind_: "rain", k: u }); if (past(.2)) emitFx("announce", { kind_: "rain" }); skin(-3.0); for (let i = 0; i < 5; i++) { const x = [-3.0, -1.4, -4.6, -2.0, -.4][i], y = [0, .8, .5, -1.3, -.3][i]; S.A.h.push({ id: 520 + i, k: "mixHash", src: "gain_", x, y, r: 1.2, t: (.2 + .25 * u + .45 * q * q) - .05 * (i && 1) * i / 2, T: 1 }); } cam2("a", [-3.0 + 2.2 * (1 - q), -5.4, .55], [-2.6, 0, 2.6 - 1.4 * q], 66, { lia: .35, sharpness: .05, tiltAngle: -.06 }); },
              t => { dual2(4.4, { st: "tired" }); skin(-3.0); if (past(0)) { emitFx("out_", { kind_: "rain" }); sound("stoneImpact", 1, .8); heavyHit(-3.0, 0, 1.4, [1, .6, .24], 1); for (const [x, y] of [[-1.4, .8], [-4.6, .5], [-2.0, -1.3], [-.4, -.3]]) { column(x, y, .7, 2.6, .9, [1, .55, .2]); burst(x, y, .3, 20, [1, .6, .22], { v: 6, s: .2, l: .9, g: -8 }); } } const g = ease(t / 1.2); for (const [x, y] of [[-4.6, .5], [-.4, -.3]]) glow(x, y, .3, 2 * (1 - g), [1, .58, .2], .7); orbitCam("b", [-2.8, 0, 1.1], -.2 - .7 * g, 4.6, .8, 56, { lia: .2, sharpness: .14 }); },
              t => { dual2(4.4, { st: "gam" }); if (past(.3)) column(-3.0, 0, 1, 3, .9, [1, .55, .2]); gold2(-6, -.5); flyAtCam(-6, -.5); }),
            parry(0, { darkness: (x, u) => dual2(x, { st: "resting", spd: 4, walk: 4 }), firefly: (x, i, k, fired) => { dual2(x, { st: "sweep", kind_: "fan", k, fired, s: 1, eatenSouls: 1 }); if (!fired) glow(x - .4, -.9 + 1.8 * k, 2.0 - .4 * k, 2.2, [1, .58, .2], .8); }, rage: () => { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .8); } }),
            chain2({ slot_: () => dual2(2.9, { st: "dazed", eatenSouls: 1, bowHead: .3 }) })],

          heavenTorch_rush: [
            hold2({ mx: -2.6, tx: -.4, Rm: 8.4, boss: u => { dual2(lerp(7, 2.4, u * u), { st: "rush", kind_: "charge", k: u, fired: u > .5, walk: 6 }); if (past(.2)) emitFx("announce", { kind_: "charge" }); if (random() < .5) burst(S.b.x, rnd(1), .1, 3, [.6, .52, .4], { v: 3, s: .2, l: .5 }); },
              squash2: q => { dual2(.3 + .5 * q + rnd(.04), { st: "rush", kind_: "charge", k: 1, fired: true }); glow(-1.2, 0, 1.2, 2 + 2 * q, [1, .66, .3], .6); for (let i = 0; i < 2; i++) particles(-1.2, rnd(.6), 1 + rnd(.6), rnd(6), rnd(6), 4 * random(), [1, .7, .3], .2, .4, -8); },
              shatter: u => { dual2(.8 + 3.4 * u, { st: "stun", flipOver: -1.0 * sin(PI * u) }); if (past(.12)) { heavyHit(-1.2, 0, 1.2, auraColor(), 1); sound("shockwave", 1, .9); } } }),
            beatStep((u, q) => { dual2(3.8, { st: "dazed" }); catAt(-3.4, 0, 0, PH, { st: "sit", p: { nod: -.2 - .5 * q, mouth: q, eye: 1 - .9 * q, ear: -.2 } }); windup(); cam2("c", [-2.0, -3.6, .45], [-3.2, 0, 1.4 + 1.6 * q], 60, { lia: .35, sharpness: .14, tiltAngle: .06 * q }); },
              t => { const rage = t > .6, v = out((t - .6) / 1.2); catAt(-3.4, 0, 0, PH, { st: "sit", p: { nod: -.75, mouth: 1, eye: .1, ear: -.2 } }); if (t < .9) for (let i = 0; i < 3; i++) if (t > i * .18) wavePh(-3.4, 0, .5 + (t - i * .18) * 9); if (past(.05)) sound("cry", 1, .55); for (let i = 0; i < 8; i++) if (t > .25 + .06 * i) gain_(-6.5 + 1.7 * i, 4.2 + .6 * (i % 2), .9); dual2(3.8 + 3.2 * v, { st: rage ? "stun" : "dazed", flipOver: -1.0 * sin(PI * v) }); if (S.s.attack_ === 2) heavyHit(3.0, -.2, 1.3, C.gold, 1.2); cam2("d", [-6.4 - .4 * t, -5.8, 2.4 + t * .5], [-.6 + v, .8, 1.3], 62, { lia: .3, sharpness: .03 }); },
              t => { dual2(3.8, { st: "gam" }); gold2(-6.6, 0); flyAtCam(-6.6, 0); }),
            dashX()],
        },

        finale: [
          // 1. three ropes loop on; brace front paws at the chalk line until the ropes are fully taut
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q; const boss = () => dual2(4.0, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 3 }); if (s.fail2) { missed(boss, -5.5); return; } boss(); const x = -2.2 - .5 * q + .6 * (s.cast ? 1 - ease(s.t / 1.2) : 0); catAt(x, 0, 0, PH, { p: { ...POSE.kneel, roll: .06 * sin(S.t * 23) * (1 + q), puff: 1 + q } }); if (random() < .3 + q) burst(x + .2, rnd(.4), .1, 2, [.6, .52, .4], { v: 3, s: .16, l: .4 }); if (s.k.held) { ORANGE.sh = max(ORANGE.sh, .16 * q); risingBits(x, 0, 1, auraColor(), 2, 2); }
            orbitCam("a", [.7, 0, 1.0], -.05 + .25 * q, 7.6 - 2.0 * q, 2.4 - 1.8 * q, 58, { lia: .5, sharpness: .05, tiltAngle: .06 * q }); },
          // 2. bite repeatedly, the ropes snap one by one
          () => { const s = S.s, animal = !s.slot_ && !s.fail2 ? 1 : s.cast ? 3 : s.k.pos > .66 ? 2 : 3; const boss = () => dual2(4.0, { st: "rope", kind_: "toward", k: 1, fired: true, thread: animal }); if (s.fail2) { missed(boss, -6); return; } boss(); const p = s.cast ? 0 : s.slot_ ? s.k.pos : 1; drought(-2.7 + .5 * p, 0, .15 + .2 * Math.max(0, sin(S.t * 18)), S.t); if (s.slot_ && !s.cast && random() < .5) burst(-1.9, rnd(.3), .9, 3, [.80, .66, .38], { v: 5, s: .14, l: .4, g: -9 }); if (s.isHit && past(.15)) { sound("heavyImpact", .9, 1.3); quad(2, -1.6, 0, 1, .4, 3.5, .18, C.moonPin, 1); } cam2("b", [-4.4 + .8 * p, -2.6 + .4 * p, .7], [-.4, 0, 1.1], 56 - 8 * p, { lia: .3, sharpness: .14, tiltAngle: -.06 }); },
          // 3. petrify just as the squad heaves: the pull misses and they pitch forward
          () => { const s = S.s, boss = () => dual2(4.0, { st: "rope", kind_: "toward", k: 1, fired: true, thread: 2 }); if (s.slot_) { boss(); catAt(-2.2, 0, 0, PH, { p: { ...POSE.kneel, pitch: .9 } }); cam2("c", [-3.8, -3.4, .9], [1.0, 0, 1.2], 56, { lia: .4, sharpness: .12, tiltAngle: .06 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t; skin(-2.2); if (t < .55) { boss(); glow(-1.8, 0, .9, 2.6 * t, [.80, .84, .82], .7); if (random() < .6) burst(-2.2, 0, .1, 3, [.6, .66, .68], { v: 3, s: .2, l: .5 }); } else { const v = out((t - .55) / .9); dual2(lerp(4.0, 6.4, v), { st: "stun", thread: 0, flipOver: -1.6 * sin(PI * clamp(v)), z: 1.6 * sin(PI * v) }); if (past(.55)) { emitFx("ropeSnap", { x: 4.0, y: 0 }); sound("shockwave", 1, .8); finisher(-1.6, -.2, 1.0, 1.0, C.cream); } } orbitCam("d", [.4, 0, 1.2], -.6 + .35 * t, 6.2, 1.1, 60, { lia: .2, sharpness: .06 }); },
          // 4. one bark; the captain slumps and asks, Tuất says it is waiting for a friend, he plants a torch again
          () => { const s = S.s, boss = () => dual2(3.4, { st: "tired" }); if (s.slot_) { boss(); bark(-2.6, 0, s.q); windup(); cam2("e", [-1.0, -3.0 + .4 * s.q, .5], [-2.4, 0, 1.3 + .5 * s.q], 58 - 6 * s.q, { lia: .4, sharpness: .14, tiltAngle: -.08 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < 2.6) { bark(-2.6, 0, t < 1 ? 1 : .2); if (t < 1.2) for (let i = 0; i < 3; i++) if (t > .15 + i * .2) wavePh(-2.6, 0, .5 + (t - .15 - i * .2) * 10); if (past(.3)) { sound("cry", 1, .7); finisher(-1.6, 0, 1.4, 1.2); } const v = out((t - .4) / 1.6); dual2(3.4 + 4 * v, { st: "stun", flipOver: -1.4 * sin(PI * v), z: 2.4 * sin(PI * v) }); orbitCam("f", [1.0 + 2 * v, 0, 1.4], -.45 - .4 * v, 8.0, 1.6, 62, { lia: .2, sharpness: .04 }); return; }
            const v = t - 2.6, x = 2.2;
            if (v < 2.4) { dual2(x, { y: .2, st: "still", sit: 1, arm: [.5, .5] }); catAt(-1.4, -.2, 0, PH, { st: "walk", p: POSE.flaunt }); cam2("g", [-4.2 + .2 * v, -4.6, 2.0], [.8, 0, 1.0], 52, { sharpness: .2 }); }
            else if (v < 5) { dual2(x, { y: .2, st: "still", sit: 1, arm: [1.3, .4], bowHead: .1 }); catAt(-.8, -.2, 0, PH, { st: "sit", p: { nod: -.06, ear: .2 } }); cam2("h", [-2.6, -3.4 + .2 * (v - 2.4), 1.2], [1.6, .1, 1.3], 42, { sharpness: .45 }); }
            else if (v < 6.6) { dual2(x, { y: .2, st: "still", sit: 1, bowHead: .5, arm: [.4, .4] }); catAt(-.8, -.2, 0, PH, { st: "sit", p: { nod: -.14, mouth: .4 * Math.abs(sin(S.t * 9)) * (v < 6 ? 1 : 0), eye: 1 } }); cam2("i", [1.4, -3.0, 1.0], [-.7, -.2, 1.1], 40, { sharpness: .55 }); }
            else { const w = ease((v - 6.6) / 1.0); dual2(lerp(x, 1.1, w), { y: .2, st: "still", sit: 0, arm: [lerp(1.8, .4, w), .4], eatenSouls: 0 }); catAt(-.9, -.2, 0, PH, { st: "sit", p: { nod: -.1, eye: 1, turn: .3 * ease(v - 7.2) } }); if (past(2.6 + 7.3)) { sound("stoneImpact", .7, 1.1); burst(0, -.6, .2, 14, [.6, .52, .4], { v: 3, s: .2, l: .5 }); } if (v > 7.3) gain_(0, -.6, ease((v - 7.3) * 2)); orbitCam("l", [-.1, -.3, 1.1], -.25 - .15 * (v - 6.6), 5.4 + .9 * (v - 6.6), 1.0 + .5 * (v - 6.6), 52, { lia: 1.0, sharpness: .15 }); }
          },
        ],
      });
      function burst_(x, y, z, v) { if (v < .8) { glow(x, y, z, 1.6 * (1 - v), [.9, .4, .24], .9); particles(x, y, z, rnd(2), rnd(2), rnd(1), [.95, .74, .34], .3, .3, -8); } }
    },
  });

  /* ============================================================ The Gate
     night wind pushes the gate shut (brace then shoulder) → bar swings (duck, bite the bar) → falling tiles → flying leaves (bark them away) → gate slams (dash, petrify to block, shove it back).
     Finish: stay awake through the drowsiness, seize the bronze ring knocker, petrify to wedge the gate, shoulder it wide open, then lie right in the doorway and wait. */
  R.addFoe("gate", {
    timer: { R: 1.9, H: 2.0, Z: 0, X: 3.2, M: 2.5, far_: 7.6, aura: 3.6, nz: 2.3, cast: "la" },
    hoi: [
      { id: "gate_wind", phase: 1, color_: .17, beat2: [HOLD(1.8), K("HUÝCH VAI!", .4, .95, 2.4, [[.3, 2, 1], [.7, 5, 2]], { missCost: .2 })] },
      { id: "gate_then", phase: 1, color_: .17, beat2: [L("CÚI ĐẦU!", 1.7, 1.0, 1.3, { contact: [[.05, .55, .4]], missCost: .06 }), J("CẮN THEN!", .5, .9, 2.4, [...rain(.3, 5, .14), [1.2, 4, 2]], { missCost: .25 })] },
      { id: "gate_sit", phase: 2, color_: .16, beat2: [LOTUS_SVG(1.7), L("LÁCH!", .25, .8, .9, { missCost: .12 }), J("CẮN MỞ!", .4, .9, 2.0, [[.2, 2, 1], [.5, 4, 2]])] },
      { id: "gate_la", phase: 2, color_: .17, beat2: [COUNTER(1.6), COUNTER(.1), CHAPTERS("SỦA TAN LÁ!")] },
      { id: "gate_collapse_", phase: 3, color_: .19, beat2: [J("PHÓNG TỚI!", 1.8, 1.0, 1.0, [[.5, 1, 1]], { missCost: .2 }), LOTUS_SVG(.3), K("BẬT TUNG CỔNG!", .5, 1.0, 3.0, [[.3, 3, 2], [.9, 4, 2]], { contact: [[0, .26, .5]], missCost: .2 })] },
    ],
    finale: [CHARGE2(2.8, .5), CK("L", "NGOẠM KHOEN!", .6, .95, 1.4, [[.2, 2, 1]]), CK("L", "CHÊM BẰNG ĐÁ!", .5, .95, 1.8, [[.5, 2, 2]]), CK("K", "ĐẨY MỞ TOANG!", .9, 1.1, 10.5, [[.4, 3, 2], [1.6, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "HUÝCH VAI!": "SHOULDER IT!", "CÚI ĐẦU!": "HEAD DOWN!", "CẮN THEN!": "BITE THE CROSSBAR!", "HOÁ ĐÁ!": "TURN TO STONE!", "CẮN MỞ!": "BITE IT OPEN!", "SỦA TAN LÁ!": "BARK THE LEAVES AWAY!", "PHÓNG TỚI!": "DASH IN!", "BẬT TUNG CỔNG!": "BURST THE GATE!", "NGOẠM KHOEN!": "SEIZE THE KNOCKER!", "CHÊM BẰNG ĐÁ!": "WEDGE IT IN STONE!", "ĐẨY MỞ TOANG!": "SHOVE IT WIDE!" },

    scene: S => {
      const { slam, emitFx, wavePh, dodge, returnShot, hold2, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, waterBreak, streak2, aura, slashLine, past, auraColor, windup, risingBits, gold2, flyAtCam, missed, finisher, flowerRain,
        C, K: ORANGE, quad, burst, glow, particles, beam, sound, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, span_, POSE } = S;
      const { beatStep, skin, drought, bark, wrapUp } = common(S);
      /** place the gate. halt_: how far shut (0 wide open, 1 fully closed) */
      const cg = (x, o = {}) => slam(x, { ...o, b: { halt_: o.halt_ ?? .35, filmClosed: undefined, appear: false } });
      const wind = k => { for (let i = 0; i < 5; i++) particles(-7 + rnd(2), rnd(4), .3 + 3.4 * random(), 17 * k, rnd(1), rnd(.5), i % 2 ? [.62, .82, .78] : [.45, .60, .28], .18, .8, 0, 0); };
      const sit = (i, x, y, w) => S.A.h.push({ id: 600 + i, k: "mixHash", src: "sit", x, y, r: 1.2, t: clamp(w, .02, .98), T: 1 });
      const lamp = (x, y, k = 1) => { glow(x, y, 2.9, 3.0 * k, [1, .62, .28], .7); };

      return wrapUp({
        out_: w => { const k = .2 + .65 * ease(w / 2) - .3 * ease((w - 3) / .5); cg(3.6, { st: w > 3 ? "gam" : "resting", halt_: k }); wind(.5); if (past(.3)) sound("stoneImpact", .7, .45); if (past(1.3)) sound("stoneImpact", .6, .4); if (past(3.0)) { sound("shockwave", .8, .6); ORANGE.sh = max(ORANGE.sh, .5); } },

        hoi: {
          gate_wind: [
            hold2({ mx: -2.4, tx: 0, Rm: 9.6, boss: u => { cg(3.4, { st: "wind", kind_: "wind", k: u, halt_: .3 + .4 * u }); if (past(.3)) { emitFx("announce", { kind_: "wind" }); sound("dodge", .9, .4); } wind(u); },
              squash2: q => { cg(3.4, { st: "wind", kind_: "wind", k: 1, fired: true, halt_: .75 - .15 * q }); wind(1.4); if (random() < .3) burst(-2.6, rnd(.4), .1, 3, [.6, .52, .4], { v: 3, s: .16, l: .4 }); },
              shatter: u => { cg(3.4, { st: "dazed", halt_: .6 - .25 * u }); wind(1 - u); if (past(.15)) sound("stoneImpact", .8, .9); } }),
            beatStep((u, q) => { cg(3.4, { st: "resting", halt_: .6 + .15 * u }); catAt(-3.4 - .6 * q, -.6, 0, PH - .2, { p: POSE.test_(1.4 * q) }); windup(); cam2("b", [-5.8, -3.2, .7], [2.0, 0, 2.0], 60 - 6 * q, { lia: .4, sharpness: .1 }); },
              t => { const tumble2 = t > .5, x = t < .3 ? lerp(-3.4, 1.4, (t / .3) ** 2) : tumble2 ? lerp(.4, 1.6, ease((t - .5) / .2)) : lerp(1.4, .4, ease((t - .3) / .2)); catAt(x, -.6, .3 * sin(PI * clamp(t / .3)), PH - .2, { p: { ...POSE.bash, roll: -.35 } }); streak2(0, x - .5, -.6, .8, .7, auraColor()); const intro2 = t < .3 ? .7 : t < .7 ? .7 - .3 * out((t - .3) * 5) : .4 - .38 * out((t - .7) * 4); cg(3.4 + .4 * sin(PI * clamp((t - .7) / .3)), { st: "dazed", halt_: intro2 }); if (S.s.attack_ === 1) { prev2(2.0, -.9, 1.5, C.cream, 1.5); sound("stoneImpact", .9, .8); } if (S.s.attack_ === 2) { heavyHit(2.2, -.6, 1.6, C.gold, 1.2); sound("shockwave", 1, .9); } orbitCam("c", [1.8, -.3, 1.8], -1.0 + .5 * t, 6.6, 1.1, 58, { lia: .15, sharpness: .08, tiltAngle: .06 * (1 - t / 2.4) }); },
              t => { cg(3.4, { st: "wind", kind_: "wind", k: 1, fired: true, halt_: .9 }); wind(1.6); gold2(-7, -.6); flyAtCam(-7, -.6); })],

          gate_then: [
            dodge("dodgeThrough", { nz: 2.2, cast: u => { cg(4.6, { st: "then", kind_: "fan", k: u, s: 1, halt_: .4 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); }, darkness: q => cg(lerp(4.6, -1.6, q ** 1.6), { st: "then", kind_: "fan", k: 1, fired: q > .55, s: 1, halt_: .4 }), past: T => { cg(-1.6 + 8 * out(T / .9), { st: "then", kind_: "fan", k: 1, fired: true, s: 1, halt_: .4 }); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .5); quad(2, -3, 0, 1.4, 1, 8, .3, [.56, .40, .24], .9); } } }),
            beatStep((u, q) => { cg(3.4, { st: "then", kind_: "fan", k: .4, s: 1, halt_: .5 }); catAt(-2.0, -.8, 0, PH, { p: POSE.test_(q) }); windup(); cam2("b", [-3.6, -3.6, 1.0], [2.0, -.6, 1.8], 56, { lia: .35, sharpness: .12, tiltAngle: -.06 * q }); },
              t => { const g = clamp(t / .2), rage = t > 1.2, rg = rage ? 0 : sin(t * 34) * .1; cg(3.4 + rg + .6 * out((t - 1.2) / .5), { st: rage ? "stun" : "dazed", halt_: .5 - .25 * ease(t), y: rg }); drought(lerp(-2.0, 1.2, g), -1.0, 1.6 * g + (rage ? 0 : .15 * sin(t * 30)), t); if (S.s.attack_ === 0) { prev2(1.9, -1.4, 2.0, C.cream, .7); burst(1.9, -1.3, 2.0, 8, [.56, .40, .24], { v: 6, s: .16, l: .6, g: -9 }); } if (S.s.attack_ === 2) { heavyHit(1.9, -1.2, 2.0, auraColor(), 1.2); sound("shockwave", .9, 1.3); burst(1.9, -1.2, 2.0, 50, [.56, .40, .24], { v: 10, s: .24, l: 1, g: -9 }); } orbitCam("c", [1.8, -.8, 1.9], -.7 + .5 * t / 1.2, 5.0, 1.4, 54, { lia: .15, sharpness: .14 }); },
              t => { cg(3.4, { st: "then", kind_: "fan", k: 1, fired: true, s: 1, halt_: .6 }); gold2(-7, .6); flyAtCam(-7, .6); })],

          gate_sit: [
            beatStep((u, q) => { cg(3.8, { st: "sit", kind_: "rain", k: u, halt_: .45 }); if (past(.2)) emitFx("announce", { kind_: "rain" }); skin(-2.6); for (let i = 0; i < 5; i++) sit(i, [-2.6, -1.0, -4.2, -.2, -3.6][i], [0, .9, .7, -1.0, -1.4][i], .1 + .35 * u + .5 * q * q - .03 * i); cam2("a", [-6.4, -4.4 + q, 3.6 - 2.4 * q], [-1.8, 0, 1.6], 60, { lia: .4, sharpness: .05, tiltAngle: .05 }); },
              t => { cg(3.8, { st: "tired", halt_: .45 }); skin(-2.6); if (past(0)) { emitFx("out_", { kind_: "rain" }); sound("stoneImpact", 1, 1.1); heavyHit(-2.6, 0, 1.4, C.cream, .8); for (const [x, y] of [[-2.6, 0], [-1.0, .9], [-4.2, .7], [-.2, -1], [-3.6, -1.4]]) burst(x, y, .4, 18, [.62, .30, .20], { v: 6, s: .2, l: .8, g: -10 }); } orbitCam("b", [-2.6, 0, 1.0], -.1 - .5 * t, 4.4, .7, 54, { lia: .2, sharpness: .15 }); },
              t => { cg(3.8, { st: "gam", halt_: .6 }); if (past(.3)) burst(-2.6, 0, 1.2, 30, [.62, .30, .20], { v: 8, s: .2, l: .7, g: -9 }); gold2(-6, -.4); flyAtCam(-6, -.4); }),
            beatStep((u, q) => { cg(3.8, { st: "sit", kind_: "rain", k: 1, fired: true, halt_: .55 }); catAt(-2.6, 0, 0, PH, { p: POSE.test_(q) }); sit(9, -2.6, 0, .5 + .45 * q); cam2("c", [-4.8, -1.6, .5], [-2.0, 0, 2.2], 62, { lia: .2, sharpness: .1, tiltAngle: -.08 }); },
              t => { cg(3.8, { st: "tired", halt_: .55 }); const u = out(t / .35); catAt(lerp(-2.6, -1.4, u), -1.6 * u, .4 * sin(PI * u), PH, { p: { ...POSE.test_(.6), roll: -.6 * sin(PI * u) } }); if (past(.08)) { burst(-2.6, 0, .3, 30, [.62, .30, .20], { v: 8, s: .24, l: .8, g: -10 }); sound("stoneImpact", .8, 1.3); } cam2("d", [-5.0, -4.6, .9], [-1.8, -.4, 1.0], 56, { lia: .15, sharpness: .1 }); },
              t => { cg(3.8, { st: "gam", halt_: .65 }); gold2(-6.4, .4); flyAtCam(-6.4, .4); }),
            beatStep((u, q) => { cg(3.4, { st: "tired", halt_: .65 }); catAt(-1.8, -.9, 0, PH, { p: POSE.test_(1.3 * q) }); windup(); cam2("e", [-3.4, -2.2, .7], [2.6, -.4, 1.9], 56 - 6 * q, { lia: .3, sharpness: .12 }); },
              t => { const g = out(t / .2), rope = ease((t - .2) / .3); drought(lerp(-1.8, 1.4, g) - 1.6 * rope, -.9, 1.3 * g - .5 * rope, t); cg(3.4, { st: "dazed", halt_: .65 - .55 * rope }); if (past(.2)) { sound("stoneImpact", .9, .9); prev2(1.8, -1.2, 1.6, C.cream, 1.3); } if (S.s.attack_ === 2) { heavyHit(1.0, -1.0, 1.5, auraColor(), 1.1); sound("shockwave", .9, 1.1); } orbitCam("f", [1.0, -.4, 1.7], -.5 - .4 * rope, 6.4, 1.2, 58, { lia: .2, sharpness: .08 }); },
              t => { cg(3.4, { st: "gam", halt_: .75 }); gold2(-6.4, -.6); flyAtCam(-6.4, -.6); })],

          gate_la: [
            returnShot(0, { rooster2: (x, u) => { cg(x, { st: "la", kind_: "cast", k: u }); if (past(.2)) emitFx("announce", { kind_: "cast" }); wind(.6); }, throwAttack: x => cg(x, { st: "la", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("dodge", .8, 1.5); } }),
            returnShot(1, { rooster2: (x, u) => cg(x, { st: "la", kind_: "cast", k: u }), throwAttack: x => { cg(x, { st: "la", kind_: "cast", k: 1, fired: true }); wind(.6); }, rage: () => { emitFx("out_", { kind_: "cast" }); sound("dodge", .8, 1.7); } }),
            beatStep((u, q) => { cg(3.8, { st: "la", kind_: "cast", k: u, halt_: .55 }); for (let i = 0; i < 40; i++) { const a = S.t * 3 + i * 2.4, r = 1 + (i % 7) * .35; glow(-.4 + r * cos(a) * .4, r * sin(a), 1.4 + r * sin(a * 1.3) * .5, .3, [.55, .70, .28], .7); } bark(-3.6, 0, q); windup(); cam2("c", [-6.2, -2.0, 1.0], [.4, 0, 1.8], 60, { lia: .35, sharpness: .06 }); },
              t => { bark(-3.6, 0, 1); if (t < .8) for (let i = 0; i < 2; i++) if (t > i * .2) wavePh(-3.0, 0, .6 + (t - i * .2) * 11); if (past(.08) || past(.3)) sound("cry", 1, .85); const v = out(t / .9); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 1 + (i % 7) * .35 + 9 * v; if (v < .95) particles(-.4 + r * cos(a), r * sin(a), 1.4 + r * sin(a * 1.3) * .3, cos(a) * 3, sin(a) * 3, 1, [.55, .70, .28], .2, .2, 0); } const tr = t > .6; cg(3.8 + 1.0 * out((t - .6) / .8), { st: tr ? "stun" : "dazed", halt_: .55 - .5 * out((t - .6) * 3) }); if (S.s.attack_ === 2) heavyHit(2.8, -.5, 1.8, C.gold, 1.2); orbitCam("d", [.8, 0, 1.6], -.35 - .35 * t, 8.6, 2.0, 60, { lia: .25, sharpness: .05 }); },
              t => { cg(3.8, { st: "gam", halt_: .7 }); wind(1.5); gold2(-7, 0); flyAtCam(-7, 0); })],

          gate_collapse_: [
            beatStep((u, q) => { cg(3.4, { st: "collapse_", kind_: "collapse_", k: u * .6 + .4 * q, halt_: .7 }); if (past(.3)) { emitFx("closingSoon"); emitFx("announce", { kind_: "collapse_" }); sound("warning", .7, .5); } catAt(-5.0, 0, 0, PH, { p: POSE.test_(1.3 * q) }); lamp(3.4, -1); cam2("a", [-7.6 + q, -1.4, .55], [3.0, 0, 2.4], 54 - 8 * q, { lia: .4, sharpness: .1, tiltAngle: .06 * q }); },
              t => { const u = clamp(t / .7); catAt(lerp(-5.0, 1.0, u * u), 0, .2 * abs(sin(t * 14)), PH, { p: POSE.slam }); streak2(0, S.m.x - .5, 0, .8, .9, auraColor()); slashLine(.8, 1); cg(3.4, { st: "collapse_", kind_: "collapse_", k: 1, halt_: .7 }); cam2("b", [S.m.x - 3.0, -1.8, 1.0], [S.m.x + 3, 0, 1.8], 70, { lia: .1, sharpness: 0 }); },
              t => { cg(3.4, { st: "collapse_", kind_: "collapse_", k: 1, fired: true, halt_: 1 }); gold2(-7, 0, [-2.4, 0, .5]); flyAtCam(-7, 0); }),
            beatStep((u, q) => { cg(3.4, { st: "collapse_", kind_: "collapse_", k: q, halt_: .7 }); skin(1.8); cam2("c", [-.4, -3.8 + .6 * q, .7], [2.6, 0, 1.8], 54 - 6 * q, { lia: .2, sharpness: .14, tiltAngle: -.08 * q }); },
              t => { skin(1.8); const collapse_ = out(t / .12), bounce = ease((t - .15) / .5); cg(3.4 + .3 * sin(PI * clamp(t / .6)), { st: "collapse_", kind_: "collapse_", k: 1, fired: true, halt_: .7 + .3 * collapse_ - .5 * bounce }); if (past(.1)) { emitFx("blockHit", { x: 1.8, y: 0 }); sound("stun", 1, .8); heavyHit(2.4, -.6, 1.4, C.cream, 1.3); ORANGE.sh = max(ORANGE.sh, 1); } cam2("d", [-.2, -4.2, 1.1], [2.4, 0, 1.6], 58, { lia: .2, sharpness: .1 }); },
              t => { cg(3.4, { st: "collapse_", kind_: "collapse_", k: 1, fired: true, halt_: 1 }); if (past(.25)) emitFx("out_", { attack_: "collapse_", kind_: "collapse_" }); gold2(-6, -.8); flyAtCam(-6, -.8); }),
            beatStep((u, q) => { cg(3.4, { st: "dazed", halt_: .7 }); catAt(1.4 - .5 * q, 0, 0, PH, { p: POSE.test_(1.6 * q) }); aura(1.2, 0, -.1, 1.6 + 1.2 * q, auraColor(), .4 + .6 * q); windup(); cam2("e", [-2.0, -2.8 - .8 * q, .5], [3.0, 0, 2.6], 60, { lia: .3, sharpness: .08, tiltAngle: .09 * q }); },
              t => { const g = out(t / .3); catAt(lerp(.9, 2.4, g), 0, .9 * sin(PI * clamp(t / 1.0)), PH, { p: { ...POSE.swing, pitch: .2 } }); const intro2 = t < .3 ? .7 : .7 - .68 * out((t - .3) * 2), v = out((t - .9) / 1.0); cg(3.4 + 2.6 * v, { st: t > .9 ? "stun" : "dazed", halt_: intro2, flipOver: -.35 * sin(PI * v) }); if (S.s.attack_ === 2) { heavyHit(2.6, -.5, 2.0, C.gold, 1.4); sound("shockwave", 1, .7); ORANGE.sh = max(ORANGE.sh, 1.2); } if (past(.9)) { burst(3.4, 0, 3, 80, C.gold, { v: 12, s: .28, l: 1.4, g: -4 }); quad(1, 3.4, 0, 2.6, 1, 18, .8, [1, .74, .40], .9); } lamp(S.b.x, -.6, 1.4); orbitCam("f", [2.6 + v, 0, 2.2], -1.2 + .5 * t, 7.6 + 1.6 * v, 1.0 + .6 * v, 62, { lia: .15, sharpness: .04, tiltAngle: -.07 * (1 - v) }); },
              t => { cg(3.4, { st: "gam", halt_: .95 }); gold2(-7, 0); flyAtCam(-7, 0); })],
        },

        finale: [
          // 1. the gate creeps shut and drowsiness sets in ("close it and you needn't wait any more"); keep the eyes from drooping
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q, k = .5 + .42 * (s.cast ? ease(s.t / 2) : 1) - .1 * q; const boss = () => cg(3.0, { st: "resting", halt_: s.fail2 ? 1 : k }); if (s.fail2) { missed(boss, -6); return; } boss(); wind(.4); lamp(3.0, -1, 1 - .5 * k); const sad = 1 - q; catAt(-1.6, -.2, 0, PH, { st: "sit", p: { eye: 1 - .9 * sad, nod: .42 * sad - .12, ear: -.3 * sad } }); if (s.k.held) glow(-.9, -.2, 1.2, 1 + 2 * q, auraColor(), .5 * q);
            if (s.cast && s.t < 1.4) cam2("a0", [1.0, -7.6, 2.4], [1.4, 0, 2.0], 56, { sharpness: .1 }); else cam2("a", [1.2 - .4 * q, -3.0, 1.0], [-1.2, -.1, 1.0], 44 - 6 * q, { lia: .5, sharpness: .35, tiltAngle: .05 * sad }); },
          // 2. seize the bronze ring in the jaws, pull and hold
          () => { const s = S.s, boss = () => cg(3.0, { st: "resting", halt_: .85 }); if (s.slot_) { boss(); catAt(-2.0, -.6, 0, PH, { p: POSE.test_(1.3 * s.q) }); windup(); cam2("b", [-4.2, -3.0, .6], [2.0, -.6, 1.9], 58 - 8 * s.q, { lia: .4, sharpness: .12 }); return; } if (s.fail2) { missed(boss, -6); return; }
            const g = out(s.t / .25), rope = ease((s.t - .3) / .6); drought(lerp(-2.0, 1.4, g) - 1.0 * rope, -.9, 1.7 * g - .8 * rope, s.t); cg(3.0, { st: "dazed", halt_: .85 - .3 * rope }); if (s.attack_ === 1) { prev2(1.9, -1.3, 2.2, C.gold, 1.3); sound("stoneImpact", 1, 1.3); } cam2("c", [.2, -4.4, 1.4], [1.6, -.7, 1.7], 52, { lia: .15, sharpness: .14, tiltAngle: .09 }); },
          // 3. the gate slams one last time; petrify to wedge it at the threshold
          () => { const s = S.s, boss = () => cg(3.0, { st: "collapse_", kind_: "collapse_", k: 1, halt_: .6 }); if (s.slot_) { cg(3.0, { st: "collapse_", kind_: "collapse_", k: s.cast ? ease(s.t / .7) : 1, halt_: .6 }); catAt(1.3, 0, 0, PH, { p: POSE.test_(s.q) }); if (past(.2)) emitFx("announce", { kind_: "collapse_" }); cam2("d", [-2.4, -2.6, .4], [2.8, 0, 2.6 - .6 * s.q], 62, { lia: .35, sharpness: .08, tiltAngle: -.08 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const collapse_ = out(s.t / .5); skin(1.3 + .4 * collapse_); cg(3.0, { st: "collapse_", kind_: "collapse_", k: 1, fired: true, halt_: s.t < .5 ? .6 + .4 * collapse_ : 1 - .35 * ease((s.t - .5) / .6) }); if (past(.5)) { emitFx("blockHit", { x: 1.7, y: 0 }); sound("stun", 1, .7); finisher(2.2, -.5, 1.4, 1.2, C.cream); } if (s.t > .5 && random() < .5) particles(1.8 + rnd(.6), rnd(.6), 1.4 + rnd(.5), rnd(2), rnd(2), 2, [.66, .68, .66], .2, .8, -7); orbitCam("e", [2.0, 0, 1.6], -.9 + .5 * s.t, 5.4, .9, 58, { lia: .2, sharpness: .1 }); },
          // 4. shoulder it wide open; then lie in the gateway, watching the road and waiting
          () => { const s = S.s, boss = () => cg(3.0, { st: "tired", halt_: .65 }); if (s.slot_) { boss(); catAt(1.2 - .4 * s.q, -.3, 0, PH, { p: { ...POSE.test_(1.6 * s.q), roll: -.2 } }); aura(1.0, -.3, -.1, 1.6 + 1.4 * s.q, auraColor(), .4 + .6 * s.q); windup(); cam2("f", [-3.0 + .6 * s.q, -4.2, .55], [2.8, 0, 2.2 + .4 * s.q], 60 - 8 * s.q, { lia: .4, sharpness: .1, tiltAngle: .1 * s.q }); return; } if (s.fail2) { missed(boss, -6); return; }
            const t = s.t;
            if (t < 3.2) { const g = ease(t / 1.6), intro2 = .65 - .65 * g; cg(3.0, { st: "dazed", halt_: intro2 }); catAt(lerp(.8, 2.4, g), -.3, 0, PH, { st: "walk", spd: t < 1.8 ? 1.5 : 0, p: t < 1.8 ? { ...POSE.bash, roll: -.3 } : POSE.flaunt }); if (past(.4)) { finisher(2.4, -.6, 1.6, 1.3, C.gold); sound("shockwave", .8, .6); } if (past(1.6)) { quad(1, 3.0, 0, 2.2, 1, 20, 1.2, [1, .74, .40], .8); sound("perfect2", .8, .6); } glow(3.6, 0, 2.0, 2 + 5 * g, [1, .72, .38], .5 * g); if (random() < .4) burst(3.0 + rnd(2), rnd(.5), .1, 2, [.6, .52, .4], { v: 2, s: .18, l: .6 }); orbitCam("g", [2.6, 0, 2.0], -PH + .25 + .5 * g, 8.0 + .5 * t, 1.4 + .3 * t, 58, { lia: .2, sharpness: .05 }); return; }
            const v = t - 3.2; cg(3.0, { st: "still", halt_: .03 }); glow(3.6, .2, 2.0, 5.5, [1, .72, .38], .35); if (past(4.0)) sound("dodge", .25, .4); if (random() < .06) particles(rnd(3) - 1, rnd(2), 2.6, .5, rnd(.3), -.6, [.55, .66, .30], .2, 3, 0, 0);
            catAt(2.5, -.2, 0, -PH, v < 1.2 ? { st: "walk", p: POSE.flaunt } : { st: "sit", p: { nod: .14 * ease((v - 3) / 2), eye: v > 5.6 ? .75 : 1, ear: .2 + .5 * ease(v - 5.8), turn: .25 * ease((v - 6.4) / .6) } });
            if (v < 2.4) cam2("h", [-.4 - .2 * v, -3.2, 1.2], [2.6, -.2, 1.2], 46, { sharpness: .35 }); else if (v < 4.6) cam2("i", [5.4, -1.4, 1.6], [0, -.2, 1.0], 48, { sharpness: .2 }); else orbitCam("l", [2.6, -.2, 1.8], -PH - .1 * (v - 4.6), 7.4 + 1.1 * (v - 4.6), 1.4 + .7 * (v - 4.6), 52, { lia: 1.4, sharpness: .12 });
          },
        ],
      });
    },
  });
})(typeof self !== "undefined" ? self : this);
