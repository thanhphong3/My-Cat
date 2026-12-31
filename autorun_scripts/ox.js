/* Cinematic script for the Ox chapter (playing the Ox). How to write: autorun_scripts/README.md. This file is the template for other chapters. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, DODGE, JUMP, SPRING, DODGE_THROUGH, COMBO, KNOCK_UP, COUNTER, PARRY, HOLD, PUNCH, CHAPTERS, CHARGE, SLAM2, CK, CHARGE2, ATTACKS, rain } = R;

  /* ============================================================ The Kite Boy
     kite chop → kite strings strung out → leaf rain → kite wind (brace) → kite flute (shock rings). Finisher: brace until the string is taut, snap it, toss the kite, butt the boy high and lie down for him to climb onto your back. */
  R.addFoe("kite", {
    timer: { R: .6, H: 1.35, Z: 0, X: 1.9, M: 1.55, far_: 4.4, aura: 2.0, nz: 1.6, cast: "la" },
    hoi: [
      { id: "kite_slam", phase: 1, color_: .16, beat2: [DODGE(1.6), COMBO("HÚC TỚI!")] },
      { id: "kite_thread", phase: 1, color_: .17, beat2: [JUMP(1.7), KNOCK_UP, SLAM2] },
      { id: "kite_la", phase: 2, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), CHAPTERS("HẤT BÙN!")] },
      { id: "kite_wind", phase: 2, color_: .16, beat2: [HOLD(1.7), CHAPTERS("HÚC TRẢ!")] },
      { id: "kite_star2", phase: 3, color_: .19, beat2: [JUMP(1.9), SPRING(.4), CHARGE] },
    ],
    finale: [CHARGE2(2.6, .8), CK("J", "GIẬT DÂY!", .6, 1.0, 1.5, [[.2, 2, 2]]), CK("J", "HẤT DIỀU!", .6, .95, 1.4, [[.14, 2, 2]]), CK("K", "HÚC BỔNG!", .7, 1.0, 9, [[.3, 3, 2], [2.6, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "HÚC TỚI!": "CHARGE IN!", "HẤT BÙN!": "FLING MUD!", "GIẬT DÂY!": "YANK THE STRING!", "HẤT DIỀU!": "TOSS THE KITE!", "HÚC BỔNG!": "BUTT HIM SKY-HIGH!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, particle_, returnShot, bell, hold2, dashX, wagon, nuocXe, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, waterBreak, lotusBurst, column, streak2, aura, past, auraColor, risingBits, slashLine, missed, sit, finisher, flowerRain,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, hoop, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, easeIn, span_ } = S;
      /** place the boy; by default the kite flies behind his left shoulder. k: [x, y, z] kite position */
      const ball2 = (x, o = {}) => { const t = S.t, k = o.k3 || [x + 1.3 + .4 * sin(t * .7), 1.6, (o.z || 0) + 3.6 + .25 * sin(t * 1.1)]; slam(x, { ...o, b: { kx: k[0], signY: k[1], kz: k[2], pincer: o.pincer || 0, cut2: o.cut2, stomp: o.stomp, ...o.b } }); };
      /** stretched strings: bright streaks across the field */
      const thread = (i, x, z, a) => beam(x, -7, z, x + a, 7, z, .05 + .03 * sin(S.t * 30 + i), C.cream);
      const windBlow = k => { for (let i = 0; i < 4; i++) particles(3 + rnd(3), rnd(4), .3 + 2.4 * random(), -18 * k, rnd(1), .4, i % 2 ? C.water : S.color_(), .17, .5, 0, 0); if (random() < .4) splash(rnd(5), rnd(3), .5); };

      const kiteSet = { cast: u => { ball2(4.6, { st: "slam", kind_: "bash", k: u, k3: [3.6 - u, 1, 4 + 2.4 * u] }); if (past(.15)) emitFx("announce", { kind_: "bash" }); }, darkness: q => { const x = wagon(4.6, -2.6, q), k = [x - 1.1, .2, lerp(6.4, 1.2, q)]; ball2(x, { st: "slam", kind_: "bash", k: 1, fired: q > .05, z: 1.2 * sin(PI * q), k3: k }); streak2(1, ...k, .5, S.color_()); nuocXe(x); }, past: T => { ball2(-2.6 - 10 * T, { st: "slam", kind_: "bash", k: 1, fired: true, z: .6 + 2 * T, k3: [-3.7 - 12 * T, .2, 1.2 + 4 * T] }); if (past(0)) { emitFx("out_", { kind_: "bash" }); sound("high_2", .9, .8); waterBreak(-4, 0, .4); } } };

      const leafKite = { rooster2: (x, u) => { ball2(x, { st: "la", kind_: "fan", k: u, k3: [x - .6, .4, 3.4] }); for (let i = 0; i < 2; i++) particles(x + rnd(1.5), rnd(1.5), 1 + rnd(1), rnd(5), rnd(5), 2, [.8, .95, .5], .2, .5, -3); }, throwAttack: x => ball2(x, { st: "la", kind_: "fan", k: 1, fired: true, k3: [x - .6, .4, 3.4] }), rage: () => { emitFx("out_", { kind_: "fan", s: 1, r: 5 }); sound("dodge", .8, 1.4); } };

      return {
        out_: w => { const u = ease(w / 1.2), x = lerp(11, 4.4, u); ball2(x, { st: w > 1.4 ? "gam" : "resting", z: 3.2 * (1 - u), k3: [x + 1.4 - 3 * sin(w * 2), 1.4, 7 - 3 * u] }); if (w < 1.2) { if (random() < .5) particles(x + rnd(1), rnd(1), 3, rnd(1), rnd(1), -2, C.cream, .15, 1, 0); } if (past(2.2)) sound("perfect2", .5, .6); if (past(3.35)) cry(.9); },

        hoi: {
          kite_slam: [dodge("landscape", kiteSet), chain2({ slot_: () => ball2(3, { st: "tired", stomp: true, k3: [4.2, 1.4, .5] }) })],

          kite_thread: [
            dodge("jump", { cam2: u => cam2("a", [-9 + .6 * u, -7.5, 3.6 - .8 * u], [0, .2, 1.4], 58, { sharpness: .05, tiltAngle: .07 }), cast: u => { ball2(4.6, { st: "thread", kind_: "sharpness", k: u }); if (past(.2)) emitFx("announce", { kind_: "sharpness" }); for (let i = 0; i < 3; i++) if (u > .25 * i) thread(i, 1.5 - 2 * i, .7, i - 1); },
              darkness: q => { ball2(4.6, { st: "thread", kind_: "sharpness", k: 1 }); for (let i = 0; i < 3; i++) thread(i, wagon(3 + 2 * i, -4 + 1.2 * i, q, 1.6), .75, i - 1); }, past: T => { ball2(4.6, { st: "thread", kind_: "sharpness", k: 1, fired: true }); for (let i = 0; i < 3; i++) thread(i, -4 + 1.2 * i - 14 * T, .75, i - 1); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); sound("high_1", .9, 1.5); } } }),
            particle_({ x: 3 }), () => S.backdrop()],

          kite_la: [returnShot(0, leafKite), returnShot(1, leafKite), bell({ slot_: x => ball2(x, { st: "dazed", k3: [x + .6, 1.2, 2.2] }) })],

          kite_wind: [
            hold2({ mx: -2, tx: .8, Rm: 8.6, boss: u => { ball2(4.2, { st: "wind", kind_: "cast", k: u, z: .4 * ease(u), k3: [1.8, .6, 3.2 + .4 * sin(S.t * 8)] }); if (past(.3)) { emitFx("announce", { kind_: "wind" }); sound("dodge", 1, .45); } if (u > .4) windBlow((u - .4) * 1.6); },
              squash2: q => { ball2(4.2, { st: "wind", kind_: "cast", k: 1, fired: true, z: .4 + .3 * q, pincer: q, k3: [1.6 - 1.2 * q, .5, 3 + rnd(.1) * q] }); windBlow(1 - .5 * q); beam(3.9, 0, 2.0, 1.6 - 1.2 * q, .5, 3, .03 + .1 * q, q > .7 ? C.coral : C.cream); },
              shatter: u => { ball2(4.2 + 2 * u, { st: "dazed", stomp: true, z: 0, flipOver: -.5 * sin(PI * u), k3: [3 + 2 * u, 1, max(.5, 3 - 6 * u)] }); if (past(.15)) { sound("high_2", 1, 1.6); quad(1, 3, 0, 2, 1, 9, .4, C.cream, .9); } } }),
            bell({ slot_: x => ball2(x, { st: "dazed", stomp: true, k3: [x + 1.6, 1.2, .5] }) })],

          kite_star2: [
            dodge("jump", { cast: u => { ball2(3.4, { st: "star2", kind_: "wavePh", k: u, z: 1.2 * ease(u) }); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("perfect2", .9, .5); } if (random() < .3) particles(3.4 + rnd(2), rnd(2), 2.6, rnd(.5), rnd(.5), .8, C.gold, .25, 1.2, 0, 0); }, darkness: q => { ball2(3.4, { st: "star2", kind_: "wavePh", k: 1, z: 1.2 }); wavePh(3.4, 0, lerp(1, 7, q)); }, past: T => { ball2(3.4, { st: "star2", kind_: "wavePh", k: 1, fired: true, z: 1.2 }); wavePh(3.4, 0, 7 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("perfect2", 1, .7); } } }),
            dodge("len", { nz: 3, darkness: q => { ball2(3.4, { st: "star2", kind_: "wavePh", k: 1, z: 1.2 + 2 * q }); for (let i = 0; i < 3; i++) wavePh(3.4, 0, max(.4, lerp(-2 + 1.6 * i, 7.6, q))); }, past: T => { ball2(3.4, { st: "star2", kind_: "wavePh", k: 1, fired: true, z: 3.2 + 3 * T }); for (let i = 0; i < 3; i++) wavePh(3.4, 0, 7.6 + 3 * i + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("perfect2", 1, .9); } } }),
            dashX()],
        },

        finale: [
          // 1. brace in the wind, the kite string slowly tightens
          () => { const q = S.s.fail2 ? 1 : S.s.cast ? 0 : S.s.q, x0 = -3.4; const boss = () => ball2(3.8, { st: "wind", kind_: "cast", k: 1, fired: true, z: .6 + .5 * q, pincer: q, k3: [-.4 - q, .6, 3.4 + rnd(.12) * q] }); if (S.s.fail2) { missed(boss, x0 - 4); return; } boss(); windBlow(1.2 - .5 * q);
            catAt(x0 - .8 * (1 - q) * (S.s.cast ? ease(S.s.t / 1.2) : 1), 0, 0, PH, { p: { ...S.POSE.kneel, puff: 1 + q } }); beam(3.6, 0, 2.6, -.4 - q, .6, 3.4, .03 + .12 * q, q > .7 ? C.coral : C.cream); aura(S.m.x, 0, -.1, 1.3 + q, auraColor(), .3 + .7 * q); if (S.s.k.held) { risingBits(S.m.x, 0, 1, auraColor(), 3, 2.4); ORANGE.sh = max(ORANGE.sh, .2 * q); }
            orbitCam("a", [0, 0, 1.6 + .4 * q], -1.35 + .5 * q, 8.6 - 2.4 * q, 1.4 - .6 * q, 58 + 6 * q, { lia: .5, sharpness: .02, tiltAngle: .08 * q }); },
          // 2. snap the string, the boy loses balance and stumbles toward the ox
          () => { const x0 = -3.4; if (S.s.slot_) { ball2(3.8, { st: "wind", kind_: "cast", k: 1, fired: true, z: 1.1, pincer: 1, k3: [-1.4, .6, 3.4 + rnd(.12)] }); windBlow(.7); catAt(x0, 0, 0, PH, { p: S.POSE.test_(1.3 * S.s.q) }); beam(3.6, 0, 2.6, -1.4, .6, 3.4, .15, C.coral); cam2("b", [x0 - 3.4 + .4 * S.s.q, -3.2, 1.0], [1.2, .2, 2.4], 60 - 6 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: -.07 }); return; }
            if (S.s.fail2) { missed(() => ball2(3.8, { st: "wind", kind_: "cast", k: 1, fired: true, z: 1.1, k3: [-1.4, .6, 3.4] }), x0 - 4); return; }
            const u = out(S.s.t / 1.1); ball2(lerp(3.8, .6, u), { st: "dazed", z: 1.1 + 1.4 * sin(PI * u) - 1.1 * u, flipOver: -.9 * sin(PI * u), k3: [lerp(-1.4, 2.5, u), .8, 3.4 + 2.4 * u], cut2: S.s.t > .7 });
            catAt(x0 - 1.1 * out(S.s.t * 3), 0, 0, PH, { p: { ...S.POSE.skin, pitch: -.45 } }); if (S.s.attack_ === 2) { heavyHit(-1.4, .6, 3.4, C.coral, .7); sound("high_2", 1, 1.8); } if (S.s.t < .8) slashLine(.6); cam2("c", [-6.8 + u, -5.2, 1.0 + u], [lerp(.6, 0, u), .2, 2.2], 62, { lia: .2, sharpness: .06, tiltAngle: .08 * (1 - u) }); },
          // 3. toss the wobbling kite up into the sky
          () => { const bx = 2.6, boss = o => ball2(bx, { st: "tired", z: 0, stomp: true, ...o }); if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .5) : 1; boss({ k3: [-.3, -.2, lerp(3.4, 1.1, u) + .15 * sin(S.t * 9)] }); catAt(-2.2, -.2, 0, PH, { p: S.POSE.test_(1.2 * S.s.q) }); S.windup(); cam2("d", [-5.6, -3.0 + .5 * S.s.q, .5], [.4, 0, 1.6], 62, { lia: .35, sharpness: .08, tiltAngle: .06 }); return; }
            if (S.s.fail2) { missed(() => boss({ k3: [-.3, -.2, 1.1] }), -6); return; }
            const u = out(span_(S.s.t, .1, 1.2)), k = [-.3 + 2 * u, -.2 + u, 1.1 + 15 * u]; ball2(bx, { st: "dazed", bowHead: -.6 * u, k3: k }); catAt(lerp(-2.2, -.9, out(S.s.t * 6)), -.2, 2.2 * sin(PI * clamp(S.s.t / .8)), PH, S.s.t < .8 ? { p: S.POSE.swing } : { p: S.POSE.stomp });
            if (S.s.attack_ === 2) { heavyHit(-.3, -.2, 1.3, auraColor(), 1); column(-.5, 0, 1.6, 6, 1.1); sound("jump", 1, .8); } streak2(1, ...k, .7, S.color_()); cam2("e", [-4.6, -4.4, .5], [bx * .4, 0, lerp(1.6, 7, ease(u))], 66, { lia: .18, sharpness: 0, tiltAngle: -.09 * u }); },
          // 4. butt the boy up past the moon, then lie down for him to climb onto your back
          () => { const bx = 2.8; const boss = () => ball2(bx, { st: "dazed", bowHead: .3, cut2: true }); if (S.s.slot_) { boss(); catAt(-4, 0, 0, PH, { st: "walk", p: { ...S.POSE.test_(1.4 * S.s.q), nod: .25 } }); S.windup(); if (random() < .5) splash(-4.6, rnd(.5), .5 + S.s.q); cam2("f", [-7.4 + .8 * S.s.q, -2.6, .7], [bx, 0, 1.4], 58 - 8 * S.s.q, { lia: .45, sharpness: .12, tiltAngle: -.05 * S.s.q }); return; }
            if (S.s.fail2) { missed(boss, -6); return; }
            const u = S.s.t;
            if (u < .3) { const w = easeIn(u / .3), x = lerp(-4, bx - 1.2, w); boss(); burn(x, 0, PH, 1.6); streak2(0, x - .5, 0, .8, .9, auraColor()); slashLine(1, 1); KK.shutter = .1; cam2("g", [x - 3.2, -2.4, .7], [x + 3, 0, 1.4], 74, { sharpness: 0, tiltAngle: .06 }); return; }
            if (u < 2.6) { const w = out((u - .3) / 2.3), z = 11 * sin(PI * .5 * w); if (S.s.attack_ === 2 && past(.34)) finisher(bx - .5, -.3, 1.4, 1.3); ball2(bx + 4 * w, { st: "stun", z, flipOver: -1.4 - 3 * w, vat: 1.2 * w, cut2: true }); catAt(bx - .9, 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.5 } }); cam2("h", [-4.6 - w, -6 - 2 * w, .5 + w], [bx + 2 * w, 0, 1.6 + z * .7], 60, { lia: .2, sharpness: 0, tiltAngle: .1 * (1 - w) }); return; }
            if (u < 4.6) { const w = (u - 2.6) / 2, z = 11 * (1 - w * w); ball2(lerp(bx + 4, 1.4, w), { st: "stun", z, flipOver: -5.6 * (1 - w), vat: 1.2 * (1 - w), cut2: true }); catAt(lerp(1.9, .6, ease(w)), 0, 0, PH, { st: "walk", spd: 3 }); cam2("i", [-5.6 + w, -6.4, 1.2], [1.4, 0, max(1, z)], 56, { lia: .4, sharpness: .1 }); return; }
            if (past(4.62)) { waterBreak(1.4, 0, .45); sound("shockwave", .7, 1.2); }
            const v = u - 4.6, climb = ease(span_(v, 1.2, 2.6)), walk = .5 * max(0, v - 2.8), xt = -.2 + walk;
            catAt(xt, -.3, 0, v < 2.8 ? PH - .35 * ease(v) : PH, v < 2.8 ? { p: { ...S.POSE.kneel, eye: 1, nod: -.1 } } : { st: "walk", spd: 2.5 });
            if (climb < 1) ball2(lerp(1.4, xt, climb), { st: "still", z: 1.05 * climb + .9 * sin(PI * climb), y: lerp(0, -.3, climb), sit: v < 1.2 ? 1 : 1 + climb, cut2: true, b: { sit: v < 1.2 ? 1 : 1 + climb } }); else ball2(xt, { st: "still", y: -.3, z: 1.05, cut2: true, b: { sit: 2, arm: [.4, v > 3.4 ? 2.6 : .4] } });
            if (v > 1 && random() < .5) flowerRain(xt, -.3, 1, C.gold); if (past(7.4)) { lotusBurst(xt + 2.6, .8, .2, .5); sound("lotusBurst3", .9, .9); }
            if (v < 2.8) cam2("j", [xt + 3.6 - .2 * v, -5.0, 1.3], [xt + .6, -.2, 1.1], 46, { sharpness: .4 }); else orbitCam("l", [xt, -.3, 1.4], .5 - .18 * (v - 2.8), 6.2 + .5 * (v - 2.8), 1.2 + .5 * (v - 2.8), 52, { lia: .9, sharpness: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Fox Spirit
     tail lash → foxfire → circle behind → mimic voices (false tails form a ring) → nine tails. Finisher: close your eyes and brace amid nine voices, butt the tail with the unlit tip, take the cornered pounce, butt the fox down into half the pond, then both lie down together. */
  R.addFoe("foxSpirit", {
    timer: { R: 1.25, H: 1.2, Z: 0, X: 2.4, M: 1.7, far_: 5.6, aura: 2.4, nz: 1.7, cast: "foxFire" },
    hoi: [
      { id: "foxSpirit_tail2", phase: 1, color_: .16, beat2: [PARRY(1.5), PARRY(.14), PUNCH] },
      { id: "foxSpirit_fire2", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS("HẤT BÙN!")] },
      { id: "foxSpirit_hide", phase: 2, color_: .17, beat2: [DODGE(2.0, "GHÌ SAU LƯNG!"), KNOCK_UP, SLAM2] },
      { id: "foxSpirit_toward", phase: 2, color_: .17, beat2: [HOLD(1.8), J("HÚC CÁO THẬT!", .7, .95, 2.4, [[.3, 5, 2]], { contact: [[.1, .32, .45]], missCost: .25 })] },
      { id: "foxSpirit_ripe", phase: 3, color_: .19, beat2: [DODGE(1.8, "GHÌ CHÂN!"), JUMP(.3), COMBO("HÚC TỚI!")] },
    ],
    finale: [CHARGE2(2.6, .6), CK("J", "ĐUÔI KHÔNG SÁNG!", .6, 1.0, 1.6, [[.34, 2, 2]]), CK("L", "GHÌ CHÂN!", .4, .9, 1.4, [[.12, 1, 2]]), CK("J", "HÚC XUỐNG HỒ!", .7, 1.0, 9.4, [[.28, 3, 2], [1.35, 1, 2]], { contact: [[0, .24, .5]] })],
    en: { "GHÌ SAU LƯNG!": "BRACE BEHIND!", "HÚC CÁO THẬT!": "BUTT THE REAL FOX!", "GHÌ CHÂN!": "BRACE!", "ĐUÔI KHÔNG SÁNG!": "THE UNLIT TAIL!", "HÚC XUỐNG HỒ!": "INTO THE LAKE!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, particle_, returnShot, bell, chain2, parry, bash, hold2, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, waterBreak, lotusBurst, column, streak2, aura, past, auraColor, slashLine, windup, risingBits, gold2, flyAtCam, missed, sit, finisher,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, span_ } = S;
      const FIRE = [.45, .8, 1], PALETTES = [1, .72, .38];
      const high_ = (x, o = {}) => slam(x, o);
      /** a false tail standing at (x, y); false tail tips have a glowing dot */
      const price = (g, x, y, t = 2) => { if (S.A.mirage) S.A.mirage.push({ x, y, g, t, expire: false }); };
      const tan = (x, y) => { quad(1, x, y, 1.4, .4, 4, .35, PALETTES, .9); burst(x, y, 1.4, 30, PALETTES, { v: 6, s: .24, l: .8, g: -2 }); sound("missed", .6, 1.2); };
      const fire2 = (i, x, y, z, a = -PH) => cast(x, y, z, a, false, 1.1);
      const topple = (x = -7.5, y = 0) => { gold2(x, y); flyAtCam(x, y); };

      /* tail lash: spin and whip the tail, left side then right */
      const tail2 = { darkness: (x, u) => high_(x, { st: "tail2", kind_: "fan", k: u, a: -PH + .5 * u }), firefly: (x, i, k, f) => high_(x, { st: "tail2", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1, a: -PH + (i % 2 ? -1 : 1) * (f ? -1.2 : .9 * k), t: f ? S.s.t : 0 }), rage: i => { emitFx("out_", { kind_: "fan", s: i % 2 ? -1 : 1, r: 6 }); sound("high_1", .8, .9); } };
      const throwFire = { rooster2: (x, u) => { high_(x, { st: "fire2", kind_: "cast", k: u }); for (let i = 0; i < 3; i++) { const e = ease(u * 1.6 - i * .25); if (e > 0) glow(x - .8 + .4 * i, -1.6 + 1.6 * i, 1.4 + 1.8 * e, 1.6 * e, FIRE, .8); } }, throwAttack: x => high_(x, { st: "fire2", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("spitFire", .6, 1.6); } };

      return {
        /* entrance: blue flames gather into a fox, false tails rise on both sides one by one */
        out_: w => { const u = ease(w / 1.3); high_(4.4, { st: w > 1.5 ? "gam" : "still", b: { hide: 1 - max(.02, u), lightLamps: 0 } }); for (let i = 0; i < 7; i++) { const a = w * 5 * (1 - u) + i * TAU / 7, r = 4 * (1 - u) + .5; if (w < 1.3) glow(4.4 + cos(a) * r, sin(a) * r, 1 + .4 * sin(i + w * 6), 1.3, FIRE, .85); } for (let i = 0; i < 4; i++) if (w > 1.0 + .2 * i) price(i, 5.6 + (i % 2), (i < 2 ? -1 : 1) * (2.4 + .9 * (i % 2)), w - 1 - .2 * i); if (past(2.3)) sound("appear", .8, .7); if (past(3.35)) cry(.9); },

        hoi: {
          foxSpirit_tail2: [parry(0, tail2), parry(1, tail2), bash],
          foxSpirit_fire2: [returnShot(0, throwFire), returnShot(1, throwFire), returnShot(2, throwFire), bell({ slot_: x => high_(x, { st: "dazed" }) })],

          foxSpirit_hide: [
            // the fox melts into mist, the ox stands braced; two eyes appear behind
            () => { const v = S.s.beat.enter; if (S.s.slot_) { const u = S.s.cast ? S.s.t / v : 1, q = S.s.cast ? 0 : S.s.q; if (u < .55) { high_(3.4, { st: "hide", kind_: "sealed", k: u / .55, b: { hide: ease(u / .55) * .97 } }); catAt(-1, 0, 0, PH, { p: S.POSE.flaunt }); if (past(.2)) { emitFx("announce", { kind_: "sealed" }); sound("appear", .8, .6); } for (let i = 0; i < 2; i++) particles(3.4 + rnd(1.5), rnd(1.5), .5 + rnd(1) + 1, rnd(1), rnd(1), 2, FIRE, .25, .6, 0); cam2("a", [-6.5 + u, -5.2, 1.6], [1.4, 0, 1.4], 58, { sharpness: .1 }); }
                else { const w = span_(u, .55, 1); high_(-5.2 + .8 * q, { st: "hide", kind_: "charge", k: .3 + .7 * q, a: PH, b: { hide: max(0, 1 - w * 1.4 - q) } }); catAt(-1, 0, 0, PH - .4 * q, { p: S.POSE.test_(1.3 * q) }); aura(-1, 0, -.1, 1.5, auraColor(), .4 + .5 * q); glow(-4.6, -.2, 2.0, .5 + q, PALETTES, w); cam2("b", [2.4 - .5 * q, -3.2, 1.5], [-3.6, 0, 1.4], 56 - 6 * q, { lia: .5, sharpness: .12, tiltAngle: .06 * q }); } return; }
              if (S.s.fail2) { high_(-3 + 6 * out(S.s.t), { st: "hide", kind_: "charge", k: 1, fired: true, a: PH }); topple(7, 0); return; }
              const u = out(S.s.t / .7); if (past(0)) { prev2(-1.9, -.1, 1.3, C.cream, 1.2); sound("heavyImpact", .8, 1.3); } high_(lerp(-2.6, 3.6, u), { st: "dazed", z: 2.4 * sin(PI * u), a: PH - PI * u, y: .2 }); catAt(-1 + .5 * u, 0, 0, lerp(-PH, PH, ease(span_(S.s.t, .35, .8))), { p: { ...S.POSE.stomp } }); streak2(1, -2.4 + 5 * u, .2, 1.4 + sin(PI * u), .4, PALETTES); cam2("c", [-1 - 1.6 * u, -5.6, 1.2], [.4, 0, 1.5], 62, { lia: .2, sharpness: .05 }); },
            particle_({ x: 3.2, slot_: () => high_(3.2, { st: "tired" }) }), () => S.backdrop()],

          foxSpirit_toward: [
            // brace inside the ring of false tails calling your name; each one pulls at you
            hold2({ mx: -1, tx: .6, Rm: 9.4, boss: u => { high_(6.2, { st: "toward", kind_: "toward", k: u, b: { hide: 0 } }); for (let i = 0; i < 6; i++) { const a = .4 + i * TAU / 7, e = span_(u, .08 * i, .08 * i + .4); if (e > 0) price(i, -1 + cos(a) * 6.4, sin(a) * 6.4, e); } if (past(.4)) { emitFx("announce", { kind_: "toward" }); sound("appear", .9, .6); } },
              squash2: q => { high_(6.2, { st: "toward", kind_: "toward", k: 1, fired: true }); for (let i = 0; i < 6; i++) { const a = .4 + i * TAU / 7 + .3 * q, r = 6.4 - 2.6 * q; price(i, -1 + cos(a) * r, sin(a) * r); ripple(-1 + cos(a) * r, sin(a) * r, .5); if (random() < .12) particles(-1 + cos(a) * r, sin(a) * r, 2.6, -cos(a) * 5, -sin(a) * 5, 0, PALETTES, .2, .7, 0); } },
              shatter: u => { high_(6.2, { st: "dazed" }); for (let i = 0; i < 6; i++) { const a = .7 + i * TAU / 7, r = 3.8 + 3 * u; if (past(.1 + .08 * i)) tan(-1 + cos(a) * r, sin(a) * r); if (S.s.t < .1 + .08 * i) price(i, -1 + cos(a) * r, sin(a) * r); } } }),
            // the real fox stands between two false tails: false tips blaze, where the fox is stays dark
            () => { const x = 4.6, Y = [-3.4, 3.4]; if (S.s.slot_) { const q = S.s.cast ? 0 : S.s.q; high_(x, { st: "resting", y: .2 }); price(0, x, Y[0]); price(1, x, Y[1]); for (const y of Y) glow(x + .5, y, 2.6, 1.6 + .3 * sin(S.t * 8 + y), [1, .85, .5], .9); catAt(-3.6, 0, 0, PH, { p: S.POSE.test_(1.4 * S.s.q) }); windup(); cam2("a", [-9 + 1.6 * q, -1.2 + 2.4 * sin(S.t * .5) * (1 - q), 2.6 - .8 * q], [3, 0, 1.6], 56 - 8 * q, { lia: .4, sharpness: .06 }); return; }
              if (S.s.fail2) { high_(x, { st: "gam", y: .2 }); price(0, x, Y[0]); price(1, x, Y[1]); topple(-7.5, 0); return; }
              const u = span_(S.s.t, 0, .3), w = out(span_(S.s.t, .3, 1.6)); if (past(.3)) { heavyHit(x - 1.2, 0, 1.3, PALETTES, 1.2); tan(x, Y[0]); tan(x, Y[1]); sound("high_2", 1, .9); emitFx("exposed"); } high_(x + 3.2 * w, { st: "stun", z: 2.4 * sin(PI * w), flipOver: -1.1 * sin(PI * w), y: .2 }); if (S.s.t < .3) { burn(lerp(-3.6, x - 1.7, u * u), 0, PH, 1.6); streak2(0, lerp(-4.1, x - 2.2, u * u), 0, .8, .9, auraColor()); slashLine(1, 1); } else catAt(x - 1.7 + .5 * w, 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.45 } }); cam2("b", [x - 4.6 - w, -5.2, 1.0 + .4 * w], [x + 1.2 * w, 0, 1.6], 62, { lia: .18, sharpness: .05, tiltAngle: .06 * (1 - w) }); },
          ],

          foxSpirit_ripe: [
            // nine tails fan out, nine flames crash down: brace and take them
            dodge("len", { nz: 3, cast: u => { high_(4.2, { st: "gam", z: 1.6 * ease(u) }); for (let i = 0; i < 9; i++) { const a = PI * (i / 8 - .5), e = ease(u * 2 - i * .1); if (e > 0) glow(4.6, 3.4 * sin(a) * e, 2.4 + 2.8 * cos(a) * e, 1.5, FIRE, .9); } if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); cry(.8); } }, darkness: q => { high_(4.2, { st: "fire2", kind_: "cast", k: 1, z: 1.6 }); for (let i = 0; i < 9; i++) { const e = clamp(q * 1.25 - i * .02); fire2(i, lerp(4.6, -4, e), 2.6 * (i / 8 - .5) * (1 + 2 * sin(PI * e)), lerp(3 + 2.6 * cos(PI * (i / 8 - .5)), .9, e)); } }, past: T => { high_(4.2, { st: "fire2", kind_: "cast", k: 1, fired: true, z: 1.6 }); for (let i = 0; i < 9; i++) if (past(.02 * i)) { burst(-4 + rnd(1.6), rnd(1.8), .4, 16, FIRE, { v: 7, s: .25, l: .6 }); if (i % 3 === 0) sound("lanternPop", .5, 1.3 + .1 * i); } } }),
            dodge("jump", { darkness: q => { high_(3.6, { st: "tail2", kind_: "fan", k: q, a: -PH + 6 * q * q }); wavePh(3.6, 0, lerp(1, 7.6, q)); }, past: T => { high_(3.6, { st: "tail2", kind_: "fan", k: 1, fired: true, a: -PH + 6 + 4 * T }); wavePh(3.6, 0, 7.6 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "fan", r: 8 }); sound("high_2", .8, .7); } } }),
            chain2({ slot_: () => high_(3.4, { st: "tired", y: .2 }) })],
        },

        finale: [
          // 1. stand braced, eyes closed amid nine voices: false tails circle around
          () => { const q = S.s.fail2 ? 1 : S.s.cast ? 0 : S.s.q, x0 = -1.4; const hoop = () => { high_(x0 + cos(1.0) * 5.8, { st: "toward", kind_: "toward", k: 1, fired: true, y: sin(1.0) * 5.8, a: -2.2 }); for (let i = 0; i < 8; i++) { const a = 1.0 + (i + 1) * TAU / 9 + S.t * .25 * (1 - q), r = 5.8 - .6 * sin(PI * q); price(i, x0 + cos(a) * r, sin(a) * r); if (random() < .05) ripple(x0 + cos(a) * r, sin(a) * r, .9); } }; if (S.s.fail2) { missed(hoop, x0 - 6); return; } hoop(); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, eye: .05, puff: 1 + q, nod: .2 } }); aura(x0, 0, -.1, 1.3 + q, auraColor(), .3 + .7 * q); if (S.s.k.held) { risingBits(x0, 0, 1, auraColor(), 3, 2.6); if (random() < .2) ripple(x0, 0, 1.6); }
            orbitCam("a", [x0, 0, 1.4], -.6 + .45 * sin(S.t * .35), 10.5 - 3 * q, 5.2 - 2.6 * q, 56, { lia: .8, sharpness: .05, tiltAngle: .05 * sin(S.t * .7) }); },
          // 2. eight tail tips blaze, one spot is dark: butt straight into the dark
          () => { const x0 = -1.4, T = [3.8, 2.6]; const wrapUp = o => high_(T[0], { st: "resting", y: T[1], a: -2.1, ...o }); const thread = (autoPlay = 0) => { for (let i = 0; i < 5; i++) { const x = 4.6 - .3 * i, y = -4.4 + 1.5 * i; if (S.s.t < autoPlay + i * .1 || S.s.slot_) { price(i, x, y); glow(x + .3, y, 2.7, 2.0 + .3 * sin(S.t * 9 + i), [1, .85, .45], .95); } else if (past(autoPlay + i * .1)) tan(x, y); } };
            if (S.s.slot_) { wrapUp(); thread(); catAt(x0, 0, 0, lerp(PH, PH + .5, S.s.q), { p: S.POSE.test_(1.3 * S.s.q) }); windup(); cam2("b", [-6.6 + 1.8 * S.s.q, -3.4 + 1.6 * sin(S.s.q * PI), 2.2 - .6 * S.s.q], [3.4, .2 + 2 * S.s.q, 1.7], 60 - 12 * S.s.q, { lia: .5, sharpness: .1 }); return; }
            if (S.s.fail2) { thread(9); missed(() => wrapUp({ st: "gam" }), x0 - 5); return; }
            const u = span_(S.s.t, 0, .34), w = out(span_(S.s.t, .34, 1.4)); thread(.45); if (past(.34)) { heavyHit(T[0] - 1, T[1] - .7, 1.4, PALETTES, 1.2); emitFx("exposed"); sound("heavyImpact", 1, .9); } high_(T[0] + 1.6 * w, { st: "stun", y: T[1] + 1.2 * w, z: 1.6 * sin(PI * w), flipOver: -.8 * sin(PI * w), a: -2.1 }); catAt(lerp(x0, T[0] - 1.6, u * u), lerp(0, T[1] - 1.1, u * u), 0, PH - .45, S.s.t < .34 ? { st: "walk", spd: 14 } : { p: S.POSE.swing }); if (S.s.t < .5) slashLine(1, 1); cam2("c", [-3.6 + 1.4 * u, -5.4, 1.4], [lerp(x0, T[0], u), lerp(0, T[1], u), 1.5], 62, { lia: .15, sharpness: .03, tiltAngle: .08 * (1 - w) }); },
          // 3. the cornered fox pounces straight down: don't dodge, brace your head and take it
          () => { const x0 = -1.4; if (S.s.slot_) { const q = S.s.q, d = S.s.cast ? ease(S.s.t / .4) : 1; high_(lerp(6.6, x0 + 3.2, q * q), { st: "shatter", kind_: "charge", k: d, fired: q > .2, z: 3.8 * sin(PI * .5 * q) }); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, nod: .25 - .5 * q, puff: 1 + q } }); windup(); cam2("d", [x0 - 3.2, -2.6, .6], [x0 + 3, 0, 2 + 1.2 * q], 66, { lia: .3, sharpness: .04, tiltAngle: -.07 * q }); return; }
            if (S.s.fail2) { missed(() => high_(x0 + 2, { st: "shatter", kind_: "charge", k: 1, fired: true }), x0 - 5); return; }
            const u = S.s.t, w = out(span_(u, .12, 1.3)); if (past(.12)) { heavyHit(x0 + 1.4, 0, 1.3, auraColor(), 1.3, true); wavePh(x0 + 1.4, 0, 1.2); sound("stoneImpact", 1, .8); } if (u > .12 && u < .8) wavePh(x0 + 1.4, 0, 1.5 + 9 * (u - .12));
            high_(x0 + 2.8 + 2 * w, { st: "stun", z: max(0, 2.2 * (1 - w) + 4.2 * sin(PI * w)), flipOver: -2.2 * sin(PI * w), a: -PH + 3 * w }); catAt(x0 - .9 * out(u * 3), 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.35, nod: -.3 } }); cam2("e", [x0 - 1.4 + .6 * w, -6.4, .9], [x0 + 2.6 + w, 0, 1.6 + 1.4 * sin(PI * w)], 58, { lia: .2, sharpness: .08 }); },
          // 4. butt the fox down into half the pond; it surfaces laughing, a bright line splits the water, each lies in one half
          () => { const x0 = -1.4; const boss = () => high_(4, { st: "tired" }); if (S.s.slot_) { boss(); catAt(x0 - 1.4, 0, 0, PH, { st: "walk", p: { ...S.POSE.test_(1.4 * S.s.q), nod: .25 } }); windup(); cam2("f", [x0 - 5 + S.s.q, -3.4, .8], [3, 0, 1.3], 56 - 8 * S.s.q, { lia: .45, sharpness: .12 }); return; }
            if (S.s.fail2) { missed(boss, -7); return; }
            const u = S.s.t;
            if (u < .28) { const w = (u / .28) ** 2; boss(); burn(lerp(x0 - 1.4, 2.6, w), 0, PH, 1.8); streak2(0, lerp(x0 - 1.9, 2.1, w), 0, .8, .9, auraColor()); slashLine(1, 1); cam2("g", [-1, -3.4, .8], [4, 0, 1.3], 70, { sharpness: 0 }); return; }
            if (u < 1.35) { const w = (u - .28) / 1.07; if (past(.28)) finisher(3, -.3, 1.3, 1.3); high_(lerp(4, 9, w), { st: "stun", z: 5.2 * sin(PI * w), flipOver: -1.5 - 4 * w, vat: w }); catAt(2.6, 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.5 } }); cam2("h", [1.4, -9.4, 1.6], [5.6, 0, 2.2], 62, { lia: .2, sharpness: 0, tiltAngle: .09 * (1 - w) }); return; }
            if (u < 3.4) { const w = span_(u, 2.2, 3.2); if (past(1.36)) { waterBreak(9, 0, .9); sound("shockwave", 1, .8); } high_(9, { st: "resting", z: -3 * (1 - ease(w)) - .2, b: { hide: 0 } }); ripple(9, 0, 1.6); catAt(2.6 - .8 * ease(span_(u, 1.6, 2.6)), 0, 0, PH, { p: S.POSE.stomp }); cam2("i", [4.2 - .8 * w, -7.2, 1.6], [7.6, 0, 1.0 + .6 * w], 54, { lia: .5, sharpness: .1 }); return; }
            const v = u - 3.4, l = ease(span_(v, 1.4, 3.0)), intro2 = ease(span_(v, .8, 2.6));
            if (past(3.9)) { cry(.6); sound("perfect2", .5, .7); }
            high_(lerp(9, 3.6, ease(span_(v, 0, 1.6))), { st: "still", y: 1.6 * ease(span_(v, .2, 1.6)), a: -PH - .25, b: { lightLamps: .9 * l, bowHead: -.25 * sin(PI * span_(v, .3, 1.4)) } });
            if (v > .2 && v < 2 && random() < .25) particles(3.2 + rnd(.4), 1 + rnd(.4), 2.4, rnd(.4), rnd(.4), 1, PALETTES, .14, .7, 0);   // the fox laughs
            for (let i = 0; i < 15; i++) { const y = -7 + i; if (i / 15 < intro2) { glow(1.3, y, .12, .8 + .2 * sin(S.t * 3 + i), C.gold, .6); if (random() < .02) particles(1.3, y, .1, 0, 0, 1, C.gold, .12, 1.4, 0); } }
            if (v > 3.0) sit(-1.5, .2, 0, PH - .5, v - 3, 0); else catAt(lerp(1.8, -1.5, ease(span_(v, 0, 1.6))), .2, 0, v < 1.6 ? -PH : PH - .5, v < 1.6 ? { st: "walk", spd: 3 } : { p: { ...S.POSE.kneel, eye: 1 } });
            if (v > 2.4 && random() < .5) particles(rnd(7), rnd(6), .2 + rnd(.2) + .4, rnd(.3), rnd(.3), .5, C.gold, .12, 2.2, 0, 0); if (past(8.4)) lotusBurst(1.3, -1.6, .15, .55);
            if (v < 2.6) cam2("j", [-.4 - .4 * v, -6.4, 1.5], [1.6, .6, 1.2], 50, { sharpness: .25 }); else orbitCam("l", [1.2, .4, 1.1], -.05 + .06 * (v - 2.6), 7.4 + .8 * (v - 2.6), 2.2 + .55 * (v - 2.6), 52, { lia: 1.0, sharpness: .12 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Mud Ox
     straight charge → horn toss → mud fling → stomp → circling. Finisher: stand firm without chasing, plow a straight line across the ring, break the ring, and walk right through the mud ox on the way home. */
  R.addFoe("mudbuffalo", {
    timer: { R: 2.0, H: 1.8, Z: 0, X: 3.0, M: 2.2, far_: 7.2, aura: 3.4, nz: 2.1, cast: "mud" },
    hoi: [
      { id: "mudbuffalo_ram2", phase: 1, color_: .16, beat2: [HOLD(1.8), K("HÚC THẲNG!", .3, .95, 2.3, [[.16, 6, 2]], { contact: [[0, .14, .5]], missCost: .2 })] },
      { id: "mudbuffalo_horns", phase: 1, color_: .17, beat2: [PARRY(1.5), DODGE_THROUGH(.14), PARRY(.14), KNOCK_UP] },
      { id: "mudbuffalo_mud", phase: 2, color_: .17, beat2: [DODGE(1.8, "LÁCH BÙN!"), COUNTER(.5), COUNTER(.1), CHAPTERS("HẤT TRẢ!")] },
      { id: "mudbuffalo_reduceMotion", phase: 2, color_: .16, beat2: [JUMP(1.7), JUMP(.2), SLAM2] },
      { id: "mudbuffalo_hoop", phase: 3, color_: .19, beat2: [J("CẮT ĐƯỜNG THẲNG!", 2.4, .95, 1.6, [[.24, 3, 2]], { contact: [[0, .22, .45]], missCost: .15 }), COMBO("HÚC TỚI!"), CHARGE] },
    ],
    finale: [CK("L", "GHÌ CHÂN!", 2.4, 1.0, 1.4, [[.14, 1, 2]]), ATTACKS("K", "CÀY THẲNG!", .7, .9, [[.1, 2, 2]]), CK("J", "HÚC ĐỨT VÒNG!", .6, 1.0, 1.6, [[.2, 2, 2]]), CK("K", "ĐI THẲNG VỀ!", .8, 1.1, 9.6, [[.6, 3, 2], [2.8, 1, 2]], { contact: [[0, .3, .5]] })],
    en: { "HÚC THẲNG!": "STRAIGHT CHARGE!", "LÁCH BÙN!": "DUCK THE MUD!", "HẤT TRẢ!": "FLING IT BACK!", "CẮT ĐƯỜNG THẲNG!": "CUT STRAIGHT ACROSS!", "HÚC TỚI!": "CHARGE IN!", "GHÌ CHÂN!": "BRACE!", "CÀY THẲNG!": "PLOW STRAIGHT!", "HÚC ĐỨT VÒNG!": "BREAK THE CIRCLE!", "ĐI THẲNG VỀ!": "STRAIGHT HOME!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, particle_, returnShot, bell, chain2, parry, bash, hold2, dashX, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, waterBreak, lotusBurst, column, streak2, aura, past, auraColor, slashLine, windup, risingBits, gold2, flyAtCam, missed, sit, finisher,
        C, K: ORANGE, quad, burst, splash, ripple, glow, particles, beam, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, dir, span_ } = S;
      const MUD = [.56, .41, .27], FIRE = [.62, .80, .36];
      const buffalo = (x, o = {}) => slam(x, o);
      const gold_ = (x, y, n = 14, v = 6) => burst(x, y, .4, n, MUD, { v, up: 1.5, s: .3, l: .8, g: -12 });
      const dustPuff = (x, y, n = 2) => { for (let i = 0; i < n; i++) particles(x + rnd(.9), y + rnd(.9), .15 + random() * .5, rnd(2), rnd(2), 2 + 2 * random(), i % 2 ? MUD : C.water, .3, .6, -8); };
      /** a mud clod falling from the sky, q: 0 high up, 1 hits the ground */
      const mudDrop = (i, x, y, q) => S.A.h.push({ id: 60 + i, k: "mixHash", src: "mud", x, y, r: 1.6, t: q, T: 1, rage: false });
      /** plow furrow: two earth banks running from x0 to x1 */
      const furrow = (x0, x1, y = 0) => { if (x1 - x0 < .2) return; for (const s of [-.45, .45]) beam(x0, y + s, .1, x1, y + s, .1, .16, MUD); beam(x0, y, .06, x1, y, .06, .12, C.water); };
      /** glowing plow ring around center (cx, 0); ho: angle where it's broken */
      const treeRing = (cx, r, l = 1, lake = 0) => { for (let i = 0; i < 26; i++) { const a = i * TAU / 26, b = a + TAU / 26; if (i < lake) continue; beam(cx + cos(a) * r, sin(a) * r, .1, cx + cos(b) * r, sin(b) * r, .1, .12 * l, MUD); } };
      /** mud ox running on the ring around (cx, 0), angle th */
      const runCircle = (cx, r, th, o = {}) => { const x = cx + cos(th) * r, y = sin(th) * r; buffalo(x, { st: "hoop", kind_: "hoop", k: 1, fired: true, y, a: ang(-sin(th), cos(th)), walk: 3, spd: 14, ...o }); dustPuff(x, y, 2); };
      const throwMud = { rooster2: (x, u) => { buffalo(x, { st: "mud", kind_: "rain", k: u }); if (random() < .7) dustPuff(x - 2, rnd(.8), 2); }, throwAttack: x => buffalo(x, { st: "mud", kind_: "rain", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "rain" }); gold_(2.4, 0, 20); sound("shockwave", .6, 1.4); } };
      const horns = { darkness: (x, u) => { buffalo(x, { st: "horns", kind_: "fan", k: u }); dustPuff(x - 1, 0, 1); }, firefly: (x, i, k, f) => buffalo(x, { st: "horns", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1, t: f ? S.s.t : 0 }), rage: i => { emitFx("out_", { kind_: "fan", s: i % 2 ? -1 : 1, r: 5 }); gold_(0, 0, 12); sound("stoneImpact", .8, 1.1); } };
      const slamGround = (x, T) => { wavePh(x, 0, 2 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh", r: 6 }); gold_(x, 0, 30, 9); sound("stoneImpact", 1, .7); ORANGE.sh = .7; } };

      return {
        /* entrance: mud under the plow ring rises into a back and horns */
        out_: w => { const u = ease(w / 1.4); treeRing(0, 4.4, 1); buffalo(4.4, { st: w > 1.55 ? "gam" : "resting", z: -3.6 * (1 - u) }); if (w < 1.4) { dustPuff(4.4, 0, 5); ORANGE.sh = max(ORANGE.sh, .2); for (let i = 0; i < 3; i++) { const a = w * 6 + i * TAU / 3; particles(4.4 + cos(a) * 2.4, sin(a) * 2.4, .2, -sin(a) * 4, cos(a) * 4, 3, MUD, .4, .6, -5); } } if (past(2.2)) sound("shockwave", .9, .6); if (past(3.35)) cry(.7); },

        hoi: {
          mudbuffalo_ram2: [
            hold2({ mx: -2, tx: .6, Rm: 9, boss: u => { buffalo(6 - .6 * u, { st: "ram2", kind_: "charge", k: u }); dustPuff(6.6, rnd(1), 1); if (past(.3)) { emitFx("announce", { kind_: "charge" }); cry(.8); } },
              squash2: q => { buffalo(lerp(5.4, .9, ease(min(1, q * 2.2))), { st: "ram2", kind_: "charge", k: 1, fired: q > .05 }); dustPuff(1, rnd(1.2), 2); if (q > .45) { glow(-1.1, 0, 1.3, 1.4 + q + .4 * sin(S.t * 40), C.gold, .8); ORANGE.sh = max(ORANGE.sh, .2 * q); } },
              shatter: u => { buffalo(.9 + 4.2 * u, { st: "dazed", flipOver: -.5 * sin(PI * u) }); if (past(.12)) { gold_(.2, 0, 30, 9); sound("stoneImpact", 1, .9); } dustPuff(-2, 0, 1); } }),
            bash],

          mudbuffalo_horns: [parry(0, horns), parry(1, horns), parry(2, horns), particle_({ x: 3.6, lia: true, slot_: () => buffalo(3.6, { st: "tired" }) })],

          mudbuffalo_mud: [
            // fling whole slabs of mud skyward: watch the shadows to dodge
            () => { const P = i => [-4 + 2.3 * cos(i * 2.4) * (i ? 1 : 0), 2.0 * sin(i * 2.4)]; if (S.s.slot_) { if (S.s.cast) { const u = S.s.t / S.s.beat.enter; buffalo(5, { st: "mud", kind_: "rain", k: u }); dustPuff(3, rnd(1), 3); if (past(.3)) { emitFx("announce", { kind_: "rain" }); cry(.7); } catAt(-4, 0, 0, PH, { p: S.POSE.flaunt }); needEye(u); return; }
                const q = S.s.q; buffalo(5, { st: "mud", kind_: "rain", k: 1, fired: true }); for (let i = 0; i < 6; i++) mudDrop(i, ...P(i), clamp(.1 + .82 * q - .02 * i)); catAt(-4, 0, 0, PH, { p: S.POSE.test_(.6 * q) }); windup(); cam2("a", [-9.4, -3.8, 4.6 - 1.6 * q], [-2.6, 0, 2.6 - 1.4 * q], 62, { lia: .4, sharpness: .03, tiltAngle: .06 }); return; }
              buffalo(5, { st: "tired" }); for (let i = 0; i < 6; i++) if (past(.03 * i)) { const [x, y] = P(i); gold_(x, y, 20, 8); splash(x, y, 1.6); if (i % 2 === 0) sound("shockwave", .6, 1.3); }
              if (S.s.fail2) { gold2(-8, 0); flyAtCam(-8, 0); return; }
              const u = out(S.s.t / .5); if (past(0)) { sound("dodge", 1, .8); if (S.s.g === "perfect") sound("perfectDodge", .9); } catAt(-4 + .6 * u, -2.8 * u, 0, PH, { p: { ...S.POSE.test_(1), pitch: .95, sq: .6, roll: -.6 * sin(PI * u) } }); cam2("b", [-8.6 + u, -5.8, 1.1], [-3, -.6, 1.2], 62, { lia: .12, sharpness: .06, tiltAngle: -.07 }); },
            returnShot(0, throwMud), returnShot(1, throwMud), bell({ slot_: x => buffalo(x, { st: "dazed" }) })],

          mudbuffalo_reduceMotion: [
            dodge("jump", { cam2: u => cam2("a", [-8.6 + u, -6.8, 1.2], [1.6, 0, 1.8 + .8 * u], 62, { sharpness: .05, tiltAngle: .07 }), cast: u => { buffalo(4.2, { st: "reduceMotion", kind_: "bash", k: u, z: 2.2 * ease(u) }); if (past(.2)) { emitFx("announce", { kind_: "bash" }); cry(); } }, darkness: q => { if (q < .35) buffalo(4.2, { st: "reduceMotion", kind_: "bash", k: 1, z: 2.2 * (1 - q / .35) }); else { buffalo(4.2, { st: "reduceMotion", kind_: "bash", k: 1, fired: true }); wavePh(4.2, 0, lerp(1.4, 8.2, (q - .35) / .65)); } if (past(.01)) dustPuff(4.2, 0, 12); }, past: T => { buffalo(4.2, { st: "reduceMotion", kind_: "bash", k: 1, fired: true }); slamGround(4.2, T); } }),
            dodge("jump", { darkness: q => { buffalo(3.4, { st: "reduceMotion", kind_: "bash", k: q < .4 ? q / .4 : 1, fired: q > .4, z: q < .4 ? 2.6 * sin(PI * q / .4) : 0 }); if (q > .4) for (const d of [0, 1.8]) wavePh(3.4, 0, max(.5, lerp(1 - d, 7.4 - d, (q - .4) / .6))); }, past: T => { buffalo(3.4, { st: "reduceMotion", kind_: "bash", k: 1, fired: true }); slamGround(3.4, T); wavePh(3.4, 0, 5.6 + 10 * T); } }),
            () => S.backdrop()],

          mudbuffalo_hoop: [
            // the mud ox circles; don't chase, wait for it to reach the far side and charge straight through the center
            () => { const R0 = 6.2; if (S.s.slot_) { const q = S.s.cast ? 0 : S.s.a; treeRing(0, R0, .6 + q); runCircle(0, R0, S.s.cast ? 2.6 * S.s.t : TAU * (1 + q)); catAt(-R0 + .4, 0, 0, PH, { p: S.POSE.test_(1.3 * q) }); windup(); if (S.s.cast && past(.4)) { emitFx("announce", { kind_: "hoop" }); sound("stoneImpact", .7, .6); } if (q > .3) beam(-R0 + 1, 0, .12, -R0 + 1 + 2 * R0 * span_(q, .3, 1), 0, .12, .09, C.gold); cam2("a", [-10 + 2.4 * q, -7.6 + 3.4 * q, 8.2 - 5.4 * q], [0, 0, .6 + q], 56, { lia: .5, sharpness: 0 }); return; }
              treeRing(0, R0); if (S.s.fail2) { runCircle(0, R0, S.s.t * 2.6); gold2(-10, 0); flyAtCam(-10, 0); return; }
              const u = span_(S.s.t, 0, .24), w = out(span_(S.s.t, .24, 1.2)); furrow(-R0 + .4, lerp(-R0 + .4, R0 - 2, u * u)); if (past(.24)) { heavyHit(R0 - .8, 0, 1.6, auraColor(), 1.3, true); gold_(R0, 0, 40, 10); sound("shockwave", 1, .9); }
              if (S.s.t < .24) { runCircle(0, R0, TAU); burn(lerp(-R0 + .4, R0 - 2.4, u * u), 0, PH, 1.8); slashLine(1, 1); } else { buffalo(R0 + 2.4 * w, { st: "stun", z: 2.6 * sin(PI * w), flipOver: -.9 * sin(PI * w), vat: .5 * w, a: -PH }); catAt(R0 - 2.4 + .6 * w, 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.45 } }); }
              cam2("b", [-1.6 + 2 * u, -8.2, 1.4 + w], [lerp(-1, R0, u), 0, 1.4], 62, { lia: .12, sharpness: .03, tiltAngle: .08 * (1 - w) }); },
            chain2({ x: 4.4, slot_: () => buffalo(4.4, { st: "tired" }) }), dashX()],
        },

        finale: [
          // 1. stand in the middle of the ring without chasing: it brushes past, brace and wait for it to stumble
          () => { const x0 = -1; if (S.s.slot_) { const q = S.s.cast ? 0 : S.s.q, d = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1; treeRing(x0, 5.4); runCircle(x0, 5.4, S.t * 2.4 * (1 - .5 * q), {}); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, puff: 1 + q, eye: .3 } }); windup(); cam2("a", [x0 - 1.6 * (1 - d), -9 + 2 * q, 8.4 - 4.6 * d], [x0, 0, .8], 56, { lia: .6, sharpness: .02 }); return; }
            const boss = () => { treeRing(x0, 5.4); runCircle(x0, 5.4, S.s.t * 2.4); }; if (S.s.fail2) { missed(boss, x0 - 6); return; }
            const u = S.s.t, w = out(span_(u, .14, 1.2)); if (past(.14)) { heavyHit(x0 + 1.6, -.2, 1.5, auraColor(), 1.1); sound("stoneImpact", 1, .8); } treeRing(x0, 5.4); buffalo(x0 + 2.6 + 2.6 * w, { st: "stun", y: -.6 * w, z: 1.2 * sin(PI * w), flipOver: -.6 * sin(PI * w), a: -PH + 1.5 * (1 - w) }); dustPuff(x0 + 2.6 + 2.6 * w, 0, 2); catAt(x0 - .8 * out(u * 3), 0, 0, PH, { p: { ...S.POSE.swing, pitch: -.3 } }); cam2("b", [x0 - 4, -5.4, 1.2], [x0 + 2, 0, 1.4], 62, { lia: .15, sharpness: .06, tiltAngle: .07 }); },
          // 2. head to head, push it back step by step: a straight furrow forms behind
          () => { const P = S.s.slot_ && !S.s.cast ? S.s.k.pos : S.s.slot_ ? .42 : 1, w = S.s.slot_ ? clamp((P - .15) / .85) : 1; const mx = lerp(-4.6, -.2, w), boss = () => buffalo(mx + 3.4, { st: "ram2", kind_: "charge", k: 1, fired: true }); treeRing(-1, 5.4, 1); furrow(-6.4, mx - .6);
            if (S.s.slot_) { boss(); const d = S.s.cast ? ease(S.s.t / .6) : 1; burn(mx - (1 - d), 0, PH, .5 + .6 * w); glow(mx + 1.2, 0, 1.3, 1.6 + 1.2 * w + .4 * sin(S.t * 30), C.gold, .85); dustPuff(mx + 3.8, rnd(1), S.s.k.held ? 3 : 1); if (S.s.k.held) { risingBits(mx + 1.2, 0, 1.3, auraColor(), 2, 2); ORANGE.sh = max(ORANGE.sh, .18); } aura(mx, 0, -.1, 1.3 + w, auraColor(), .3 + .5 * w); cam2("c", [mx - 3.6, -6.4 + w, 1.6], [mx + 1.6, 0, 1.2], 56, { lia: .5, sharpness: .08, tiltAngle: .06 * sin(S.t * 2) }); return; }
            if (S.s.fail2) { missed(boss, -8); return; }
            const v = out(S.s.t / .9); if (past(.1)) { heavyHit(1.2, -.2, 1.4, auraColor(), 1.2); gold_(2, 0, 34, 9); sound("heavyImpact", 1, .9); } buffalo(3.2 + 2.4 * v, { st: "dazed", flipOver: -.4 * sin(PI * v) }); catAt(-.2 + .6 * v, 0, 0, PH, { p: S.POSE.swing }); cam2("d", [-4.4 - v, -5.8, 1.2], [1.8, 0, 1.3], 60, { lia: .15, sharpness: .06 }); },
          // 3. the plow ring glows under your feet: drive your horn into the joint
          () => { const boss = () => buffalo(5.6, { st: "tired" }); treeRing(-1, 5.4, 1 + .6 * (S.s.slot_ ? S.s.q : 0), !S.s.slot_ && !S.s.fail2 && S.s.t > .2 ? 3 : 0); furrow(-6.4, -.8);
            if (S.s.slot_) { boss(); catAt(2.6, 0, 0, PH - .2, { p: S.POSE.test_(1.4 * S.s.q) }); windup(); glow(4.4, 0, .15, 1 + 2.4 * S.s.q, C.gold, .9); cam2("e", [-.6 + S.s.q, -5.8, 3.2 - 1.6 * S.s.q], [3.8, 0, .4], 54, { lia: .4, sharpness: .14 }); return; }
            if (S.s.fail2) { missed(boss, -4); return; }
            const u = S.s.t, w = out(span_(u, .2, 1.4)); if (past(.2)) { heavyHit(4.4, 0, .4, C.gold, 1.4, true); column(4.4, 0, 1.4, 5, 1); gold_(4.4, 0, 46, 11); emitFx("fallBack"); }
            boss(); buffalo(5.6 + 1.2 * w, { st: "stun", z: 1.4 * sin(PI * w), flipOver: -.6 * sin(PI * w) }); catAt(2.6 + .8 * min(1, u / .2), 0, 0, PH, { p: u < .2 ? { ...S.POSE.stomp, nod: .4 } : S.POSE.bash }); if (u > .2) for (let i = 0; i < 3; i++) { const a = random() * TAU; particles(-1 + cos(a) * 5.4, sin(a) * 5.4, .2, 0, 0, 3 + 3 * random(), C.gold, .18, .8, -4); } cam2("f", [4.4 - 2.4 - 3 * w, -5 - 2 * w, 1.1 + 2.4 * w], [3.4 - 2 * w, 0, .8], 62, { lia: .15, sharpness: 0, tiltAngle: .08 * (1 - w) }); },
          // 4. walk right through the mud ox; it crumbles into farmland, rice grows along the straight line, a temple bell and one lamp
          () => { const boss = (o = {}) => buffalo(3.6, { st: "gam", ...o }); if (S.s.slot_) { boss({ st: "resting" }); treeRing(-1, 5.4, 1, 3); furrow(-8, -4); catAt(-4.6, 0, 0, PH, { st: "walk", p: { ...S.POSE.test_(1.4 * S.s.q), nod: .3 } }); windup(); cam2("g", [-8.6 + .8 * S.s.q, -2.2, 1.0], [3, 0, 1.5], 52 - 8 * S.s.q, { lia: .45, sharpness: .12 }); return; }
            if (S.s.fail2) { missed(boss, -9); return; }
            const u = S.s.t;
            if (u < .6) { const w = (u / .6) ** 2; boss(); burn(lerp(-4.6, 2.2, w), 0, PH, 1.8); furrow(-8, lerp(-4.6, 1.6, w)); streak2(0, lerp(-5, 1.8, w), 0, .9, 1, auraColor()); slashLine(1, 1); cam2("h", [-7 + 4 * w, -3.6, 1.0], [2 + 2 * w, 0, 1.4], 68, { sharpness: 0 }); return; }
            const x = 2.2 + 9 * out(span_(u, .6, 2.6)) + .9 * max(0, u - 2.6), scatter2 = ease(span_(u, .8, 2.8)); if (past(.6)) { finisher(3.2, -.3, 1.6, 1.5); sound("shockwave", 1, .7); } if (past(1.4)) { column(3.6, 0, 2.2, 3.4, 1.2); gold_(3.6, 0, 60, 9); }
            if (scatter2 < 1) { buffalo(3.6, { st: "dazed", z: -3.8 * scatter2 }); if (random() < .8) dustPuff(3.6, 0, 3); }
            furrow(-8, min(x - .6, 16));
            const fireMark = max(0, u - 3.2); for (let i = 0; i < 22; i++) { const gx = -7 + i; if (i * .14 < fireMark) for (const s of [-1.0, 1.0]) { const h = .7 * ease((fireMark - i * .14) / .8); beam(gx, s, 0, gx + .12, s * 1.05, h, .05, FIRE); beam(gx + .1, s, 0, gx - .14, s * .95, h * .8, .04, FIRE); } }
            if (u < 4.4) { catAt(min(x, 12), 0, 0, PH, { st: "walk", spd: u < 2.6 ? 8 : 3 }); cam2("i", [min(x, 12) - 5.4, -6.2, 2.0], [min(x, 12) - 1, 0, 1.0], 56, { lia: .5, sharpness: .1 }); return; }
            const v = u - 4.4, lamp = ease(span_(v, 1.6, 2.4)), walk = 8 + .9 * v;
            if (past(5.2)) { sound("bell", .9, 1); quad(1, 15, 9, 3, .6, 14, 1.8, C.gold, .4); }
            if (past(6.1)) sound("perfect2", .45, .5);
            glow(15, 9, 2.6, 1 + 3.6 * lamp, [1, .72, .34], .3 + .6 * lamp); glow(15, 9, .06, 4 * lamp, [1, .72, .34], .35 * lamp);
            if (v < 3.4) catAt(walk, 0, 0, PH, { st: "walk", spd: 2.4 }); else sit(walk, 0, 0, PH - .9 * ease(span_(v, 3.4, 4.2)), v - 3.4, 0);
            if (v > 2 && random() < .4) particles(walk + rnd(6), rnd(5), .4 + rnd(.3) + .4, rnd(.3), rnd(.3), .4, C.gold, .11, 2.4, 0, 0);
            cam2("j", [walk - 4.4 - .5 * v, -5.0 - .4 * v, 1.6 + .5 * v], [walk + 1 + .5 * v, 1 + .5 * v, 1.2], 52, { lia: 1.0, sharpness: .16 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
