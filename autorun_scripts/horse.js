/* Cinematic script for the Horse chapter (playing the Horse). How to write: autorun_scripts/README.md. All three fights are chases, so in every beat the horse is running or trying to stop. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, DODGE, JUMP, SPRING, COMBO, KNOCK_UP, COUNTER, HOLD, CHAPTERS, CHARGE, SLAM2, CK, CHARGE2, ATTACKS, rain } = R;

  /* ============================================================ The Iron Horse
     hoof stomp → straight charge → coal rain → fire breath → race. Trick: run alongside so the wind cools it, then kick.
     Finisher: run abreast, press close until the iron is cold, kick back, drag a streak of sun across the field; it kneels and beads with dew, and the Horse runs one more lap so it feels less sad. */
  R.addFoe("ironHorse", {
    timer: { R: 1.6, H: 1.5, Z: 0, X: 2.5, M: 2.6, far_: 5.6, aura: 2.5, nz: 1.9, cast: "torso" },
    hoi: [
      { id: "ironHorse_reduceMotion", phase: 1, color_: .16, beat2: [JUMP(1.7), JUMP(.2), COMBO("ĐÁ HẬU LIÊN HOÀN!")] },
      { id: "ironHorse_charge", phase: 1, color_: .17, beat2: [DODGE(1.6, "TẠT NGANG!"), J("CHẠY KÈM!", .5, .95, 2.2, [...rain(.3, 5, .16), [1.35, 4, 2]], { contact: [[1.35, 1.5, .35]], missCost: .3 })] },
      { id: "ironHorse_torso", phase: 2, color_: .17, beat2: [L("LUỒN MƯA THAN!", 1.5, 1.0, 2.0, { contact: [[.1, .5, .5]], missCost: .1 }), COUNTER(.4), CHAPTERS("HẤT CÁT!")] },
      { id: "ironHorse_spit", phase: 2, color_: .16, beat2: [HOLD(1.7), K("PHÓNG XUYÊN LỬA!", .4, .95, 2.4, [[.3, 2, 1], [.62, 5, 2]], { missCost: .2 })] },
      { id: "ironHorse_race_", phase: 3, color_: .19, beat2: [J("BÁM SÁT!", 1.9, 1.0, 1.8, [[.2, 1, 0], [.7, 2, 1], [1.2, 2, 1]], { missCost: .2 }), SPRING(.4), CHARGE] },
    ],
    finale: [ATTACKS("J", "PHI SONG SONG!", 2.2, 1.2, [[.1, 1, 1]]), CHARGE2(2.4, .9), CK("J", "ĐÁ HẬU!", .6, 1.0, 1.7, [[.16, 2, 2]]), CK("K", "KÉO VỆT NẮNG!", .7, 1.0, 9.4, [[.25, 2, 2], [1.0, 3, 2]], { contact: [[0, .22, .5]] })],
    en: { "ĐÁ HẬU LIÊN HOÀN!": "TRIPLE BACK KICK!", "TẠT NGANG!": "SWERVE!", "CHẠY KÈM!": "RUN ALONGSIDE!", "LUỒN MƯA THAN!": "WEAVE THE EMBERS!", "HẤT CÁT!": "FLING SAND!", "PHÓNG XUYÊN LỬA!": "GALLOP THROUGH THE FIRE!", "BÁM SÁT!": "STAY ON ITS FLANK!", "PHI SONG SONG!": "GALLOP SIDE BY SIDE!", "ĐÁ HẬU!": "BACK KICK!", "KÉO VỆT NẮNG!": "PULL THE SUN TRAIL!" },

    scene: S => {
      const { slam, emitFx, cry, cast, dodge, chain2, returnShot, bell, hold2, dashX, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, waterBreak, lotusBurst, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, block2, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const FIRE = [1, .50, .16], UPGRADE = [1, .84, .42], STEAM = [.92, .95, 1], SMOKE = [.45, .42, .44];
      /** place the iron horse; heat: 1 red hot, 0 cold */
      const supine = (x, o = {}) => slam(x, { ...o, b: { heat: o.heat ?? 1, ...o.b } });
      const skin = { pitch: 1.55, sq: 1.05, h1: 1.5, h2: 1.35, f1: -.5, p1: .7, f2: -.45, p2: .7, e: .8, brow: 1, ear: 1, nod: .3, fly: .5 };
      /** dust billowing backward: both are galloping and the frame follows */
      const runDust = (k, y = 0) => { for (let i = 0; i < 4; i++) particles(rnd(9) + 2, y + rnd(5), .1 + random() * .5, -14 * k, rnd(1), 1.5, i % 2 ? [.92, .80, .54] : UPGRADE, .2, .5, -4); };
      const dew = (x, y, z, n = 2) => { for (let i = 0; i < n; i++) particles(x + rnd(1.6), y + rnd(1.6), z + rnd(.8), rnd(.5), rnd(.5), 1.2, STEAM, .45, 1.3, 0); };
      const fire2 = (x0, x1, y = 0) => { for (let i = 0; i < 9; i++) { const w = random(); particles(lerp(x0, x1, w), y + rnd(.3 + 1.6 * w), 2.4 - 1.4 * w + rnd(.4), -7 * random(), rnd(2), rnd(1), i % 3 ? FIRE : [1, .82, .36], .4 + .5 * w, .4, 0); } };
      /** a falling coal; w: 0 in the sky, 1 hits the ground */
      const torso = (i, x, y, w) => S.A.h.push({ id: 60 + i, k: "mixHash", src: "torso", x, y, r: 1.6, t: w, T: 1, rage: false });
      const coalBurst = (x, y) => { burst(x, y, .3, 18, FIRE, { v: 8, up: 1.8, s: .3, l: .6, g: -6 }); quad(1, x, y, .2, .4, 4, .3, FIRE, .7, true); sound("stomp", .7, .8); ORANGE.sh = max(ORANGE.sh, .35); };

      /* hoof stomp: rear high and slam down, a ring of fire spreads along the ground */
      const reduceMotion = tumble => dodge("jump", {
        cam2: u => cam2("g" + tumble, [-1.6 - 1.2 * u + tumble, -6.6, .45], [3.2, 0, 2.2 + 1.2 * u], 62, { sharpness: .05, tiltAngle: tumble ? -.08 : .08 }),
        cast: u => { supine(3.4, { st: "reduceMotion", kind_: "bash", k: u, z: 1.4 * sin(PI * .5 * u), b: { bowHead: -.3 * u } }); if (past(.1)) { emitFx("announce", { kind_: "bash" }); cry(.8); } },
        darkness: q => { supine(3.4, { st: "reduceMotion", kind_: "bash", k: 1, fired: true, z: 1.4 * max(0, 1 - q * 5) }); S.wavePh(3.4, 0, lerp(.6, 7.2, q)); quad(1, 3.4, 0, .12, 2 + 9 * q, 2.4 + 9 * q, .08, FIRE, .7, true); },
        past: T => { supine(3.4, { st: "tired" }); S.wavePh(3.4, 0, 7.2 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "bash" }); sound("stoneImpact", 1, tumble ? 1.1 : .9); splash(3.4, 0, 2.4); } },
      });

      const throwAttack = { torso: (x, u) => { supine(x, { st: "torso", kind_: "rain", k: u, b: { bowHead: -.4 * u } }); particles(x - 1 + rnd(.5), rnd(.5), 2.8, rnd(1), rnd(1), 3, FIRE, .3, .6, -4); } };

      return {
        out_: w => { const u = ease(w / 1.5), x = lerp(12, 4.6, u); supine(x, { st: w > 1.6 ? "gam" : u < 1 ? "race_" : "still", heat: clamp(.15 + w * .5), z: 0 }); if (u < 1 && random() < .6) particles(x + 1.4, rnd(.6), .2, 3, rnd(1), 1.6, SMOKE, .4, .8, 0); if (w > 1.1 && w < 1.6) dew(x - 1.8, 0, 2.4, 1); if (past(3.5)) { emitFx("backdrop"); sound("stoneImpact", .9, .8); } if (past(3.75)) { cry(); sound("spitFire", .7, .6); ORANGE.sh = max(ORANGE.sh, .4); } },

        hoi: {
          ironHorse_reduceMotion: [reduceMotion(0), reduceMotion(1), chain2({ slot_: (q, u) => supine(3.5, { st: "tired", heat: .8 - .3 * q, b: { bowHead: .25 } }) })],

          ironHorse_charge: [
            dodge("landscape", {
              far_: 3, cam2: u => cam2("l", [-8.6 + u, -3.2, 1.1], [3, 0, 1.8], 56, { sharpness: .07, tiltAngle: -.06 }),
              cast: u => { supine(6, { st: "charge", kind_: "charge", k: u, b: { bowHead: .35 * u } }); if (u > .3) particles(5.4 + rnd(.5), rnd(.8), .1, 3, rnd(1), 2 * random(), FIRE, .24, .5, -5); if (past(.1)) emitFx("announce", { kind_: "charge" }); },
              darkness: q => { const x = lerp(6, -2.6, q ** 1.4); supine(x, { st: "charge", kind_: "charge", k: 1, fired: true }); streak2(1, x, 0, 1.6, 1.1, FIRE); for (let i = 0; i < 2; i++) particles(x + 1.4, rnd(.7), .1, 0, 0, 1 + random(), FIRE, .34, .7, 0); },
              past: T => { supine(-2.6 - 18 * T, { st: "charge", kind_: "charge", k: 1, fired: true }); streak2(1, -2.6 - 18 * T, 0, 1.6, 1.1, FIRE); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", 1, .8); } },
            }),
            /* side run: the two gallop parallel across the field, the wind gradually cools the iron, then a kick to the flank */
            () => {
              const q = S.s.slot_ ? S.s.q : 1, u = S.s.cast ? ease(S.s.t / .5) : 1, shakeAmt = .15 * sin(S.t * 9), y = lerp(4.6, 2.6, u);
              if (S.s.slot_) { supine(1.2, { y: 1.2, a: PH, st: "race_", heat: 1 - .35 * q, z: shakeAmt }); burn(lerp(-4, .2, u), 1.2 - y - .4 * q, PH, 1.5); runDust(1); if (q > .2) dew(1.2, 1.2, 2.2, 1); if (!S.s.cast) windup(); cam2("p", [-1.8 + 1.6 * q, -7.6 + q, 1.5], [1.4, .4, 1.7], 56 - 5 * q, { lia: .3, sharpness: .06, tiltAngle: .05 }); slashLine(.35, 1); return; }
              if (S.s.fail2) { supine(1.2 + 6 * S.s.t, { y: 1.2, a: PH, st: "race_" }); gold2(-6, -1); flyAtCam(-6, -1); return; }
              const t = S.s.t; if (t < 1.35) { const i = Math.floor(t / .16); supine(1.2, { y: 1.4 + .2 * sin(t * 20), a: PH, st: "dazed", heat: .55 - .25 * t }); catAt(.3 + .2 * sin(t * 18), -.3, .5 + .4 * abs(sin(t * 12)), PH, { p: { ...S.POSE.skin, yaw: i % 2 ? .5 : -.3, pitch: .2 } }); if (S.s.attack_ === 0) { prev2(.9, .2, 1.4 + .5 * (i % 3), C.cream, .8); burst(.9, .4, 1.6, 8, FIRE, { v: 7, s: .18, l: .4 }); sound("heavyImpact", .5, 1.3); } runDust(1); cam2("p2", [3.8 - t, -5.8, 2.3], [.8, .5, 1.5], 54, { lia: .2, sharpness: .1, tiltAngle: -.07 }); return; }
              if (S.s.attack_ === 2) { heavyHit(1, .2, 1.6, auraColor(), 1.1); dew(1.2, 1.6, 1.6, 26); sound("spitFire", .5, .5); }
              const w = out((t - 1.35) / .8); supine(1.2 + 1.2 * w, { y: 1.4 + 3.2 * w, a: PH - 1.4 * w, st: "stun", heat: .2, b: { bowHead: .3 } }); catAt(.3 - 1.4 * w, -.5, 0, PH, { p: S.POSE.stomp }); cam2("p3", [-5.2, -5.4, .7], [1.2, 2.2, 1.5], 62, { lia: .3, sharpness: .05 });
            },
          ],

          ironHorse_torso: [
            /* coal rain: zigzag between the falling coals */
            () => {
              const D = [[-2.6, 1.5], [-.6, -1.7], [1.4, 1.4], [-4.4, -1.6]], boss = () => supine(5, { st: "torso", kind_: "rain", k: 1, fired: true, b: { bowHead: -.35 } });
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1; boss(); for (let i = 0; i < 4; i++) torso(i, ...D[i], clamp(.1 + .7 * u - .08 * i + .18 * S.s.q)); if (S.s.cast && past(.15)) { emitFx("announce", { kind_: "rain" }); sound("spitFire", .8, .7); } burn(-6.4, 0, PH, 1.2); cam2("m", [-12.2 + 1.2 * u, -2.0, 5.4 - 1.2 * S.s.q], [1, 0, 1.4], 58, { sharpness: .06, tiltAngle: .06 * sin(S.t * 2) }); return; }
              if (S.s.fail2) { boss(); if (past(.1)) coalBurst(-4.4, -1); gold2(-9, 0); flyAtCam(-9, 0); return; }
              boss(); const t = S.s.t, w = span_(t, 0, 1.3), x = lerp(-6.4, .6, w), y = 1.3 * sin(w * PI * 3);
              for (let i = 0; i < 4; i++) { const h = .1 + .28 * i; if (t < h) torso(i, ...D[i], clamp(.8 + t / h * .2)); else if (past(h)) coalBurst(...D[i]); }
              catAt(x, y, 0, w < 1 ? PH - .55 * cos(w * PI * 3) : PH, w < 1 ? { st: "walk", spd: 13 } : { p: S.POSE.test_(.6) }); if (w < 1) { streak2(0, x, y, .9, .7, auraColor()); slashLine(.5, 1); }
              cam2("m2", [x - 4.6, -5.6 - y * .3, 2.4], [x + 2.2, 0, 1.3], 60, { lia: .14, sharpness: .04, tiltAngle: .09 * sin(w * PI * 3) });
            },
            returnShot(0, { rooster2: (x, u) => throwAttack.torso(x, u), throwAttack: x => supine(x, { st: "torso", kind_: "rain", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "rain" }); sound("spitFire", .6, 1.3); } }),
            bell({ slot_: x => supine(x, { st: "dazed", heat: .7 }), rage: H => { dew(H[0], H[1], H[2], 20); } }),
          ],

          ironHorse_spit: [
            hold2({ mx: -2.4, tx: .4, Rm: 8.8, boss: u => { const k = min(1, u * 2); supine(4.6, { st: "spit", kind_: "wind", k, fired: u > .5, make: { on: u > .5 }, b: { bowHead: .2 * k } }); if (past(.2)) { emitFx("announce", { kind_: "wind" }); cry(); } if (u > .55) fire2(2.4, lerp(2.4, -1.8, (u - .55) / .45)); },
              squash2: q => { supine(4.6, { st: "spit", kind_: "wind", k: 1, fired: true, make: { on: true } }); fire2(2.4, -1.6); for (let i = 0; i < 5; i++) particles(-1.7, rnd(.3), .9 + rnd(.5), -4 * random(), rnd(9), 6 * random(), i % 2 ? FIRE : UPGRADE, .3, .35, -6); glow(-1.6, 0, 1, 2 + q * 2 + sin(S.t * 30), UPGRADE, .6); ORANGE.sh = max(ORANGE.sh, .1 + .2 * q); },
              shatter: u => { supine(4.6 + 1.4 * u, { st: "stun", heat: .7 - .4 * u }); if (past(.12)) { burst(-1.5, 0, 1.2, 80, FIRE, { v: 14, s: .34, l: 1, g: -2 }); sound("spitFire", 1, 1.4); } dew(4.6, 0, 2, 1); } }),
            /* full gallop through the tongue of flame, then spin and brake hard behind it */
            () => {
              if (S.s.slot_) { supine(4.6, { st: "spit", kind_: "wind", k: 1, fired: true, make: { on: true } }); fire2(2.4, -2.4); catAt(-6.2 - .5 * S.s.q, 0, 0, PH, { p: S.POSE.test_(1.2 * S.s.q) }); windup(); glow(-5.4, 0, 1, 1 + 2.4 * S.s.q, UPGRADE, .6); cam2("n", [-9.6 + .6 * S.s.q, -1.6, 1.2], [3, 0, 1.9], 58 - 10 * S.s.q, { lia: .4, sharpness: .08 }); return; }
              if (S.s.fail2) { supine(4.6, { st: "gam" }); if (S.s.t < .4) fire2(2.4, -7); gold2(-9, 0); flyAtCam(-9, 0); return; }
              const t = S.s.t; if (t < .62) { const x = lerp(-6.2, 8.4, easeIn(t / .62)); supine(4.6, { y: t > .3 ? 2 * out((t - .3) * 3) : 0, st: t > .3 ? "stun" : "spit", kind_: "wind", k: 1, fired: true, make: { on: t < .3 }, heat: .6 }); if (t < .3) fire2(2.4, x); catAt(x, -.2, .3, PH, { p: S.POSE.soar }); streak2(0, x - .5, 0, .8, 1.2, UPGRADE); glow(x, 0, 1, 3, UPGRADE, .7); KK.shutter = .1; slashLine(1, 1); cam2("n2", [x - 3.6, -3.0, 1.1], [x + 2.4, 0, 1.3], 76, { sharpness: 0, tiltAngle: .08 }); return; }
              if (S.s.attack_ === 2) { heavyHit(3.6, -.6, 1.7, UPGRADE, 1.3); beam(-6, 0, 1, 9, 0, 1, .8, UPGRADE); sound("high_2", 1, .9); }
              const w = out((t - .62) / 1.2); if (t < 1.0) beam(-6, 0, 1, 8.4, 0, 1, .5 * (1 - span_(t, .62, 1.0)), UPGRADE); supine(4.6, { y: 2 + 1.4 * w, st: "dazed", a: -PH - .8 * w, heat: .35 }); dew(4.6, 3, 2, 1); catAt(8.4 + .8 * w, -.2, 0, lerp(PH, -PH + .5, ease(w * 1.4)), { p: S.POSE.kneel }); if (w < .7) burst(8.6, -.2, .2, 3, [.92, .80, .54], { v: 4, s: .3, l: .6 }); cam2("n3", [12.4 - w, -5.2, 1.0], [5.6, 1.2, 1.6], 58, { lia: .25, sharpness: .08 });
            },
          ],

          ironHorse_race_: [
            /* race around the field: it scatters fire behind, the horse hugs the outside */
            () => {
              const th = S.t * 1.25, r = 6.6, cx = 0, cy = 2, P = (a, rr) => [cx + sin(a) * rr, cy - cos(a) * rr], h = a => ang(cos(a), sin(a));
              const q = S.s.slot_ ? S.s.q : 1, t = S.s.slot_ ? 0 : S.s.t;
              const horseLap = (heat, st = "race_") => { const p = P(th, r); supine(p[0], { y: p[1], a: h(th), st, kind_: "hoop", k: 1, fired: true, heat }); for (let i = 1; i < 6; i++) { const e = P(th - .26 * i - .2, r); glow(e[0], e[1], .25, 1.5 - .18 * i, FIRE, .55); if (random() < .25) particles(e[0], e[1], .2, 0, 0, 1.6, FIRE, .22, .5, 0); } return p; };
              const o = horseLap(S.s.fail2 ? 1 : 1 - .45 * q - .3 * span_(t, 0, 1.2));
              if (S.s.fail2) { gold2(-8, -5); flyAtCam(-8, -5); return; }
              const far_ = S.s.slot_ ? lerp(1.0, .25, q) : lerp(.25, 0, out(t * 3)), p = P(th - far_, r + (S.s.slot_ ? 3.4 - 1.4 * q : 2 - .5 * out(t * 4)));
              catAt(p[0], p[1], 0, h(th - far_), { st: "walk", spd: 13 }); streak2(0, p[0], p[1], .9, .6, auraColor()); if (q > .4) dew(o[0], o[1], 2.2, 1);
              if (S.s.attack_ >= 0) { const m = [(o[0] + p[0]) / 2, (o[1] + p[1]) / 2]; if (S.s.attack_ === 2 || S.s.attack_ === 1) { prev2(m[0], m[1], 1.4, C.cream, 1.1); burst(m[0], m[1], 1.4, 14, FIRE, { v: 8, s: .2, l: .5 }); sound("heavyImpact", .7, 1.2); } }
              const n = P(th + .75, r + 5.4 - 1.6 * q); cam2("d", [n[0], n[1], 2.6 - .9 * q], [(o[0] + p[0]) / 2, (o[1] + p[1]) / 2, 1.5], 58 - 6 * q, { lia: .25, sharpness: 0, tiltAngle: -.08 }); slashLine(.4, 1);
            },
            dodge("len", { nz: 3.2,
              darkness: q => { const x = lerp(7.5, -2.4, q); supine(x, { y: lerp(2.6, 0, q), st: "race_", kind_: "hoop", k: 1, fired: true, heat: .8, a: -PH - .3 * (1 - q) }); streak2(1, x, 0, 1.6, 1, FIRE); },
              past: T => { supine(-2.4 - 15 * T, { st: "race_", kind_: "hoop", k: 1, fired: true, heat: .8 }); if (past(0)) { sound("chargeRush", 1, .9); emitFx("out_", { kind_: "hoop" }); } } }),
            () => { S.b.heat = .25; if (S.s.slot_) dew(S.XT, 0, 2, 1); dashX({ rage: () => dew(S.XT, 0, 1, 40) })(); },
          ],
        },

        finale: [
          // 1. gallop side by side around the field: keep tapping to keep up, the iron slowly cools
          () => {
            const th = .9 * S.t, r = 6, P = (a, rr) => [sin(a) * rr, 2 - cos(a) * rr], h = a => ang(cos(a), sin(a));
            const p = S.s.cast ? .15 : S.s.slot_ ? S.s.k.pos : S.s.fail2 ? 0 : 1;
            const o = P(th, r), m = P(th - .75 * (1 - p), r + 4.6 - 2.4 * p), boss = () => supine(o[0], { y: o[1], a: h(th), st: "race_", kind_: "hoop", k: 1, fired: true, heat: 1 - .55 * p });
            if (S.s.fail2) { missed(boss, -8, -6); return; }
            boss(); catAt(m[0], m[1], 0, h(th - .75 * (1 - p)), { st: "walk", spd: 10 + 6 * p }); streak2(0, m[0], m[1], .9, .4 + .5 * p, auraColor()); if (random() < p) dew(o[0], o[1], 2.4, 1); if (random() < p) beam(m[0], m[1], 1.2, o[0], o[1], 1.8, .04 * p, STEAM);
            const n = P(th + 1.0, r + 7 - 2.6 * p); cam2("k1", [n[0], n[1], 3.4 - 1.6 * p], [(o[0] + m[0]) / 2, (o[1] + m[1]) / 2, 1.4], 60 - 6 * p, { lia: .3, sharpness: 0, tiltAngle: -.07 * p }); slashLine(.3 + .3 * p, 1);
          },
          // 2. hold K and press close: wind streams between the two bodies, the fire in the iron dies
          () => {
            const q = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, u = S.s.cast ? ease(S.s.t / 1.2) : 1;
            const boss = () => supine(1.4, { y: 1.4, a: PH, st: "race_", heat: .45 * (1 - q), z: .12 * abs(sin(S.t * 9)) });
            if (S.s.fail2) { missed(boss, -6, -1.4); return; }
            if (S.s.slot_) { boss(); const y = 1.4 - lerp(5, 3.6, u) + 2.0 * q; burn(lerp(-3, 1.2, u), y, PH, 1.6); runDust(1.2, .5); for (let i = 0; i < 3; i++) beam(5 - (S.t * 14 + i * 4) % 10, y + .6 + i * .3, 1 + .6 * i, 7 - (S.t * 14 + i * 4) % 10, y + .6 + i * .3, 1 + .6 * i, .03 + .06 * q, STEAM); dew(1.4, 1.4, 2.2, q > .4 ? 2 : 0); aura(S.m.x, S.m.y, -.1, 1.3 + q, auraColor(), .3 + .6 * q); orbitCam("k2", [1.2, .5, 1.6], -1.55 + 1.2 * q, 7.6 - 2.4 * q, 1.0 + .6 * q, 56 - 6 * q, { lia: .5, sharpness: 0, tiltAngle: .06 * q }); return; }
            const t = S.s.t, w = out(t / 1.1); if (past(.05)) { dew(1.4, 1.4, 1.8, 50); sound("spitFire", .8, .45); flash.a = max(flash.a, .12); }
            supine(lerp(1.4, 2.8, w), { y: lerp(1.4, 0, w), a: lerp(PH, -PH + TAU, ease(w)), st: "dazed", heat: 0 }); catAt(lerp(1.2, -2.6, w), lerp(-.2, -.4, w), 0, PH, { p: S.POSE.kneel }); dew(2.6, .4, 2, 1); cam2("k2b", [-4.8, -6.2, 2.0], [1.4, .2, 1.6], 56, { lia: .4, sharpness: .1 });
          },
          // 3. turn around and kick both hind hooves into the cooled iron body
          () => {
            const boss = o => supine(2.8, { heat: 0, ...o });
            if (S.s.slot_) { boss({ st: "dazed" }); const u = S.s.cast ? ease(S.s.t / .5) : 1; catAt(lerp(-2.6, -.1, u), -.2, 0, lerp(PH, -PH, ease(u)), { p: { ...S.POSE.test_(1.3 * S.s.q), nod: .3 } }); windup(); cam2("k3", [-2.4 - .4 * S.s.q, -5.0 + .8 * S.s.q, .5], [1.0, 0, 1.5], 56 - 6 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: .05 }); return; }
            if (S.s.fail2) { missed(() => boss({ st: "gam" }), -6); return; }
            const t = S.s.t, w = out(span_(t, .16, 1.1)); if (t < .16) catAt(.3, -.2, .5 * t / .16, -PH, { p: skin }); else catAt(.3 - 1.2 * out((t - .16) * 2), -.2, 1.1 * sin(PI * span_(t, .16, .9)), -PH, t < .8 ? { p: skin } : { p: S.POSE.stomp });
            if (S.s.attack_ === 2) { finisher(1.2, -.3, 1.6, 1.2, UPGRADE); sound("indoors", 1, .6); sound("stomp", 1, .6); burst(1.4, 0, 1.6, 50, [.66, .66, .70], { v: 11, s: .18, l: .9, g: -10 }); }
            boss({ st: "stun", b: { bowHead: -.3 * (1 - w) } }); S.b.x = 2.8 + 3.2 * w; if (w > 0 && w < .95) splash(S.b.x - .8, rnd(.8), 1); if (w < .6) slashLine(.6);
            cam2("k3b", [2.2 + w, -5.6, .7], [2.6 + 1.6 * w, 0, 1.5], 60, { lia: .25, sharpness: .04, tiltAngle: -.08 * (1 - w) });
          },
          // 4. drag a streak of sun across the field; it cools completely, kneels and beads with dew; the Horse runs one more lap so it feels less sad
          () => {
            const bx = 4;
            if (S.s.slot_) { supine(bx, { st: "dazed", heat: 0 }); catAt(-7, -.2, 0, PH, { p: S.POSE.test_(1.4 * S.s.q) }); windup(); glow(-6.2, -.2, 1, 1 + 3 * S.s.q, UPGRADE, .6); risingBits(-7, -.2, 1, UPGRADE, 2); cam2("k4", [-10.6 + .8 * S.s.q, -3.4, 1.4], [bx, 0, 1.6], 56 - 8 * S.s.q, { lia: .45, sharpness: .12, tiltAngle: -.05 * S.s.q }); return; }
            if (S.s.fail2) { missed(() => supine(bx, { st: "gam", heat: 0 }), -9); return; }
            const t = S.s.t;
            if (t < 1.4) { const w = easeIn(t / 1.0), x = lerp(-7, 11, w); supine(bx, { st: t > 1.0 ? "stun" : "dazed", heat: 0 }); catAt(x, -1.2, 0, PH, { st: "walk", spd: 17 }); beam(-9, -.4, 1.5, lerp(-9, 13, span_(t, .1, 1.0)), -.4, 1.5, .45, UPGRADE); streak2(0, x, -1.2, 1, 1.4, UPGRADE); if (S.s.attack_ === 2 && t > .8) { heavyHit(bx - .6, -.6, 1.6, UPGRADE, 1.6, true); quad(3, bx, 0, 1.6, 1, 16, .8, UPGRADE, 1, false, 1); sound("shockwave", 1, .8); } slashLine(1, 1); cam2("k5", [-.5, -13.5, 2.2], [1.5, 0, 1.8], 60, { sharpness: 0, tiltAngle: .05 }); return; }
            const v = t - 1.4; if (v < 1.2) beam(-9, -.4, 1.5, 13, -.4, 1.5, .45 * (1 - v / 1.2), UPGRADE);
            const kneel = ease(span_(v, .4, 2.0)), assemble = ease(span_(v, 6.2, 7.0));
            if (past(1.9)) sound("spitFire", .5, .35); if (past(3.3)) { emitFx("backdrop"); } if (v < 4) dew(bx, 0, 1.4, 1); if (random() < .3) particles(bx + rnd(1.4), rnd(1.2), 1.2 + rnd(.8), 0, 0, -.7, [.75, .92, 1], .1, .9, 0);
            const g = clamp((v - 3.6) / 3.2), th = -PI * .5 - TAU * ease(g);
            let px = -.4, py = -1.6, pa = PH - .3;
            if (g > 0) { px = bx + sin(th) * 4.4; py = -cos(th) * 3.6; pa = ang(-cos(th), -sin(th)); }
            if (v < 3.6) { px = lerp(-3, -.4, ease(span_(v, 1.0, 2.6))); py = -1; pa = PH; catAt(px, py, 0, pa, v > 1.0 && v < 2.6 ? { st: "walk", spd: 2.4 } : { p: { ...S.POSE.kneel, eye: 1, nod: -.15 } }); }
            else catAt(px, py, 0, g < 1 ? pa : PH - .2, g < 1 ? { st: "walk", spd: 8 } : { p: { ...S.POSE.kneel, eye: 1, nod: -.3 } });
            supine(bx, { st: "still", heat: 0, a: -PH + (g > 0 && g < 1 ? .9 * sin(th + PI * .5) : 0), b: { lightLamps: kneel * (1 - assemble), bowHead: .45 * ease(span_(v, 2.4, 3.2)) * (1 - ease(span_(v, 4.0, 5.0))) - .25 * ease(span_(v, 6.6, 7.4)) } });
            if (past(4.2)) sound("perfect2", .6, .5); if (past(8.3)) cry(.6);
            if (v < 1.6) cam2("k6", [bx - 7.4, -6.6, 2.0], [bx - .4, 0, 1.7], 56, { lia: .4, sharpness: .1 }); else if (v < 3.6) cam2("k7", [-2.2 + .3 * v, -4.0, 1.7], [bx - .8, -.3, 2.0 - .6 * kneel], 46, { sharpness: .4 }); else orbitCam("k8", [bx - .4, 0, 1.3], -.3 + .14 * (v - 3.6), 9.6 + .2 * (v - 3.6), 3.4 - .2 * (v - 3.6), 50, { lia: .9, sharpness: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Young Bearers
     palanquin swipe → fruit throwing → spinning palanquin → sunbeam → line abreast. Trick: slip through the gap, the four lose momentum and pile up.
     Finisher: slip through the closing gap, run circles so the four spin after you, kick the carrying pole, the palanquin lands softly; Miss Sun lifts the curtain. */
  R.addFoe("sedanbearers", {
    timer: { R: 1.5, H: 1.4, Z: 0, X: 2.6, M: 2.2, far_: 6.0, aura: 2.8, nz: 2.0, cast: "leftSide" },
    hoi: [
      { id: "sedanbearers_charge", phase: 1, color_: .16, beat2: [DODGE(1.6, "TẠT NGANG!"), DODGE(.3, "TẠT LẠI!"), COMBO("ĐÁ ĐÒN KIỆU!")] },
      { id: "sedanbearers_leftSide", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), J("HỨNG TRÁI CUỐI!", .3, .9, 2.0, [[.45, 1, 0], [1.15, 4, 2]], { missCost: .15 })] },
      { id: "sedanbearers_rotate_", phase: 2, color_: .17, beat2: [JUMP(1.7), K("CHẠY NGƯỢC VÒNG!", .4, .95, 2.6, [...rain(.5, 4, .28), [1.75, 5, 2]], { missCost: .2 })] },
      { id: "sedanbearers_upgrade_", phase: 2, color_: .16, beat2: [L("TẠT TRÁI!", 1.5, 1.0, .7, { missCost: .15 }), L("TẠT PHẢI!", .12, .8, .7, { missCost: .15 }), K("HẤT CÁT!", .25, .9, 2.0, [[.45, 5, 2]], { missCost: .2 })] },
      { id: "sedanbearers_block2", phase: 3, color_: .19, beat2: [L("LỌT KHE!", 2.3, 1.0, 1.8, { contact: [[.1, .6, .45]], missCost: .12 }), SLAM2] },
    ],
    finale: [CK("J", "CHUI KHE!", 2.4, 1.0, 1.4, [[.3, 1, 1]], { contact: [[.05, .5, .45]] }), ATTACKS("J", "CHẠY VÒNG!", 1.0, 1.1, [[.1, 1, 1]]), CK("J", "ĐÁ ĐÒN KHIÊNG!", .7, 1.0, 1.6, [[.14, 2, 2]]), CK("K", "ĐỠ KIỆU!", .8, 1.0, 9.4, [[.3, 2, 2], [1.4, 2, 2]])],
    en: { "TẠT NGANG!": "SWERVE!", "TẠT LẠI!": "SWERVE BACK!", "ĐÁ ĐÒN KIỆU!": "KICK THE POLE!", "HỨNG TRÁI CUỐI!": "CATCH THE LAST FRUIT!", "CHẠY NGƯỢC VÒNG!": "CIRCLE THE OTHER WAY!", "TẠT TRÁI!": "DODGE LEFT!", "TẠT PHẢI!": "DODGE RIGHT!", "HẤT CÁT!": "FLING SAND!", "LỌT KHE!": "THROUGH THE GAP!", "CHUI KHE!": "SQUEEZE THROUGH!", "CHẠY VÒNG!": "RUN RINGS!", "ĐÁ ĐÒN KHIÊNG!": "KICK THE CARRY POLE!", "ĐỠ KIỆU!": "CATCH THE PALANQUIN!" },

    scene: S => {
      const { slam, emitFx, cry, cast, dodge, chain2, returnShot, bell, dashX, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher, flowerRain,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const UPGRADE = [1, .84, .42], DUST = [.92, .80, .54], FRUIT2 = [1, .72, .22];
      /** place the whole team; fallen: fallen in a heap (0..1), fence_: human fence, shakeAmt: palanquin sway, lift: curtain lifted */
      const goal2 = (x, o = {}) => slam(x, { ...o, b: { fence_: o.fence_ || null, fallen: o.fallen ?? (/^(dazed|stun)$/.test(o.st) ? 1 : 0), shakeAmt: o.shakeAmt || 0, lift: o.lift || 0 } });
      /** the human fence faces the horse, fence line at x, gap at y = slit; also returns where the palanquin stands */
      const fence_ = (x, slit, w, o = {}) => { const k = -slit, O = k > 0 ? k - 5 : k + 5; goal2(x, { y: -O, st: "block2", kind_: "sealed", k: w, fence_: { a: -PH, x, y: 0, slit: k, w, lanternDragon: o.lanternDragon ?? 2 }, ...o }); };
      const dustPuff = (x, y, n = 3) => { for (let i = 0; i < n; i++) particles(x + rnd(1.5), y + rnd(1.5), .1, rnd(2), rnd(2), 2.4 * random(), DUST, .4, .6, -5); };
      /** sunbeam from inside the palanquin onto one spot */
      const beamFx = (bx, by, x, y, k) => { beam(bx, by, 2.8, x, y, .05, .05 + .22 * k, UPGRADE); glow(x, y, .15, 1 + 2 * k, UPGRADE, .6); if (k > .7 && random() < .5) particles(x, y, .1, rnd(1), rnd(1), 3, UPGRADE, .18, .5, 0); };

      const orchardStyle = { rooster2: (x, u) => { goal2(x, { st: "leftSide", kind_: "cast", k: u, shakeAmt: .2 * sin(u * 14) }); for (let i = 0; i < 2; i++) particles(x + rnd(1), rnd(1.5), 2 + rnd(.5), rnd(2), rnd(2), 4, FRUIT2, .22, .6, -9); }, throwAttack: x => goal2(x, { st: "leftSide", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("dodge", .8, 1.6); } };
      const shakeAmt1 = (move_) => dodge("landscape", {
        far_: 2.6 * move_,
        cam2: u => cam2("t" + move_, [-9.4 + u, -4.6 * move_ - 2, 2.0], [2.4, 0, 1.8], 56, { sharpness: .06, tiltAngle: .08 * move_ }),
        cast: u => { goal2(5, { y: move_ * 1.8 * u, st: "charge", kind_: "charge", k: u, shakeAmt: .4 * move_ * u }); if (past(.1)) { emitFx("announce", { kind_: "charge" }); sound("missed", .5, .8); } },
        darkness: q => { const x = lerp(5, -2.8, q ** 1.3); goal2(x, { y: move_ * 1.8 * (1 - q), st: "charge", kind_: "charge", k: 1, fired: true, shakeAmt: .45 * move_ * cos(q * 6) }); dustPuff(x + 1.4, 0, 2); },
        past: T => { goal2(-2.8 - 15 * T, { st: "charge", kind_: "charge", k: 1, fired: true, shakeAmt: .45 * move_ }); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", .9, move_ > 0 ? 1 : 1.2); } },
      });

      return {
        out_: w => { const u = ease(w / 1.6), x = lerp(10, 4.8, u), hooks = abs(sin(w * 8)) * (1 - u); goal2(x, { y: 2.4 * sin(w * 4) * (1 - u), st: w > 1.7 ? "gam" : "resting", shakeAmt: .3 * sin(w * 6) * (1 - .5 * u), z: .2 * hooks }); if (u < 1) dustPuff(x + 1, 0, 1); for (const e of [2.5, 2.9, 3.3]) if (past(e)) sound("indoors", .5, 1.6); if (past(3.6)) { sound("appear", .6, 1.1); burst(x, 0, 3.4, 30, FRUIT2, { v: 5, s: .22, l: 1.2, g: -5 }); } },

        hoi: {
          sedanbearers_charge: [shakeAmt1(1), shakeAmt1(-1), chain2({ slot_: (q, u) => goal2(3.6, { st: "tired", shakeAmt: .35 * sin(S.t * 5) * (1 - .5 * q) }) })],

          sedanbearers_leftSide: [
            returnShot(0, orchardStyle), returnShot(1, orchardStyle),
            /* last fruit lobbed high: the horse rears to take it on the head, then kicks the whole bunch back */
            () => {
              const boss = o => goal2(4.6, o);
              if (S.s.slot_) { const q = S.s.q, x = lerp(3.4, -2.6, q * q), z = lerp(3, 3.6, q) + 4 * sin(PI * q) ; boss({ st: "leftSide", kind_: "cast", k: 1, fired: true }); catAt(-4, 0, 0, PH, { p: S.POSE.test_(1.2 * q) }); cast(x, 0, z, -PH, false, 2.2); windup(); cam2("q", [-7.4, -4.4, .5], [lerp(.5, -2.4, q), 0, lerp(2.8, 4, q)], 62, { lia: .3, sharpness: .05, tiltAngle: -.06 * q }); return; }
              if (S.s.fail2) { boss({ st: "gam" }); if (past(.15)) { burst(-4, 0, 1.4, 40, FRUIT2, { v: 10, s: .3, l: .8, g: -12 }); sound("isHit", .9, 1.2); } gold2(-7.6, 0); flyAtCam(-7.6, 0); return; }
              const t = S.s.t; if (t < .45) { boss({ st: "leftSide", kind_: "cast", k: 1 }); const u = t / .45; catAt(lerp(-4, -2.8, u), 0, 2.4 * sin(PI * .5 * u), PH, { p: S.POSE.soar, spin: 0 }); cast(-2.6, 0, lerp(3.6, 3.4, u), -PH, false, 2.2); cam2("q2", [-6.6, -4.0, 1.6], [-2, 0, 2.8], 56, { lia: .2, sharpness: .05 }); return; }
              if (S.s.attack_ === 0) { prev2(-2.4, -.2, 3.3, FRUIT2, 1); sound("isHit", .8, 1.6); }
              const u = span_(t, .45, 1.15); catAt(-2.8, 0, 2.4 * (1 - span_(t, .45, .9) ** 2), PH, u < .5 ? { p: S.POSE.skin, spin: -TAU * ease(u * 2) } : { p: S.POSE.stomp });
              if (u < 1) { for (let i = 0; i < 3; i++) { const e = span_(u, i * .12, .76 + i * .12), x = lerp(-2.4, 3.6, e), y = (i - 1) * 1.6 * e, z = lerp(3.3, 1.6, e) + 1.8 * sin(PI * e); if (e > 0 && e < 1) { cast(x, y, z, PH, true, 1.3); streak2(1, x, y, z, .3, auraColor()); } } boss({ st: "resting" }); }
              else { if (S.s.attack_ === 2) { heavyHit(3.6, -.4, 1.8, FRUIT2, 1.2); burst(4, 0, 2, 60, FRUIT2, { v: 10, s: .3, l: 1, g: -10 }); sound("lanternPop", .8, 1.3); } boss({ st: "dazed", x: 0 }); S.b.x = 4.6 + 2 * out((t - 1.15) * 2); }
              cam2("q3", [-8.0, -5.2, 1.8], [1.6, 0, 1.8], 60, { lia: .25, sharpness: .04 });
            },
          ],

          sedanbearers_rotate_: [
            dodge("jump", {
              cam2: u => orbitCam("x0", [3, 0, 1.8], -.9 - .5 * u, 7.2 - u, 3.4 - u, 56, { sharpness: .04, tiltAngle: -.07 }),
              cast: u => { goal2(3.6, { st: "rotate_", kind_: "fan", k: u, a: -PH + 5 * u * u }); if (past(.15)) { emitFx("announce", { kind_: "fan" }); sound("sweep", .6, .7); } },
              darkness: q => { const x = lerp(3.6, -2.2, q); goal2(x, { st: "rotate_", kind_: "fan", k: 1, fired: true, a: S.t * 13 }); slash(x, -.2, 1.4, 3.4, S.t * 13, C.cream, 1, .6); dustPuff(x, 0, 2); },
              past: T => { goal2(-2.2 - 9 * T, { st: "rotate_", kind_: "fan", k: 1, fired: true, a: S.t * 13 }); if (past(0)) { emitFx("out_", { kind_: "fan", s: 1, r: 5 }); sound("sweep", 1, .9); } } }),
            /* circle against the palanquin's spin: the four turn after you and get dizzy */
            () => {
              const cx = 2, hug = 4.2, P = (a, r) => [cx + sin(a) * r, -cos(a) * r], h = a => ang(cos(a), sin(a));
              if (S.s.slot_) { const q = S.s.q; goal2(cx, { st: "rotate_", kind_: "fan", k: 1, fired: true, a: S.t * 9 }); slash(cx, -.2, 1.4, 3.4, S.t * 9, C.cream, 1, .5); const p = P(-1.3 - .4 * q, 6.2); catAt(p[0], p[1], 0, h(-1.3 - .4 * q), { p: S.POSE.test_(1.2 * q) }); windup(); cam2("x1", [cx - 2, -12.4 + 1.4 * q, 6.4 - 1.2 * q], [cx, 0, 1.2], 54, { lia: .4, sharpness: .08 }); return; }
              if (S.s.fail2) { goal2(cx, { st: "gam" }); gold2(-7.6, -2); flyAtCam(-7.6, -2); return; }
              const t = S.s.t; if (t < 1.75) { const a = -1.7 - hug * t - 1.2 * t * t, p = P(a, lerp(6.2, 4.6, t / 1.75)); goal2(cx, { st: "rotate_", kind_: "fan", k: 1, fired: true, a: S.t * lerp(9, 3, t / 1.75), shakeAmt: .35 * sin(t * 9) }); catAt(p[0], p[1], 0, ang(-cos(a), -sin(a)), { st: "walk", spd: 15 }); streak2(0, p[0], p[1], .9, .9, auraColor()); if (S.s.attack_ === 0) prev2(cx + sin(a) * 2.2, -cos(a) * 2.2, 1.4, C.cream, .7); dustPuff(p[0], p[1], 2); slashLine(.4, 1); cam2("x2", [cx - 1, -11, 7.6 - 2 * t], [cx, 0, 1.0], 56, { lia: .3, sharpness: 0, tiltAngle: .06 * t }); return; }
              if (S.s.attack_ === 2) { heavyHit(cx, -.6, 1.6, UPGRADE, 1.3); sound("stun", 1, .9); }
              const w = out((t - 1.75) / .7); goal2(cx + 1.4 * w, { st: "stun", a: -PH + 7 * (1 - w) }); catAt(lerp(cx - 3, -3.6, w), -1, 0, PH, { p: S.POSE.kneel }); dustPuff(cx, 0, 1); cam2("x3", [-5.8, -6.6, 1.6], [cx + .6, 0, 1.3], 56, { lia: .25, sharpness: .06 });
            },
          ],

          sedanbearers_upgrade_: [
            ...[1, -1].map((c, i) => () => {
              const bx = 5, by = 0, boss = () => goal2(bx, { st: "upgrade_", kind_: "sharpness", k: 1, fired: !S.s.slot_, shakeAmt: .12 * sin(S.t * 4) }), y0 = i ? 1.9 : 0, y1 = i ? -.4 : 1.9;
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1, q = S.s.q; boss(); catAt(-3.4, i ? y0 : y0, 0, PH, { p: S.POSE.test_(q) }); beamFx(bx, by, -3.4, i ? y0 : y0, i ? q : .6 * u + .4 * q); if (!i && S.s.cast) { if (past(.15)) { emitFx("announce", { kind_: "sharpness" }); sound("wallBeam", .7, 1.4); } beamFx(bx, by, lerp(2, -1, u), -3 + 6 * u, .5); } cam2("n" + i, [-7.4, -3.6 * c, 4.2 - .8 * q], [0, .6, 1.0], 56, { lia: i ? .25 : 0, sharpness: .08, tiltAngle: .06 * c }); return; }
              if (S.s.fail2) { boss(); beamFx(bx, by, -3.4, y0, 1); if (past(.1)) column(-3.4, y0, 1.4, 6, .8); gold2(-7.4, y0); flyAtCam(-7.4, y0); return; }
              boss(); const w = out(S.s.t / .3); if (past(0)) { sound("dodge", 1, 1.1 + .2 * i); column(-3.4, y0, 1.2, 6, .7); } beamFx(bx, by, -3.4, y0, max(0, 1 - S.s.t * 1.6));
              catAt(-3.4, lerp(y0, y1, w), 1.1 * sin(PI * min(1, w)), PH, { p: { ...S.POSE.test_(.5), roll: -.6 * c * sin(PI * min(1, w)) } }); streak2(0, -3.4, S.m.y, .8, .5, auraColor()); cam2("n" + i, [-7.4 + .8 * w, -3.6 * c, 3.4], [0, .6, 1.0], 56, { lia: .2, sharpness: .08, tiltAngle: .06 * c });
            }),
            bell({ slot_: x => goal2(x, { st: "upgrade_", kind_: "sharpness", k: 1, fired: true }), rage: H => burst(H[0], H[1], H[2], 50, UPGRADE, { v: 9, s: .26, l: 1, g: -3 }) }),
          ],

          sedanbearers_block2: [
            /* the human fence sweeps across the field, leaving one gap: time it to slip through */
            () => {
              const slit = -1.4;
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / (S.s.beat.enter - .2)) : 1, x = lerp(lerp(6.5, 3.4, u), -1.6, S.s.q); fence_(x, slit, min(1, u * 1.8)); burn(-4.4, lerp(1.6, slit, S.s.q), PH, .6 + .8 * S.s.q); if (S.s.cast && past(.2)) { emitFx("announce", { kind_: "sealed" }); cry(); sound("warning", .6, .8); } if (u > .9) dustPuff(x, rnd(6), 2); cam2("r", [-9.4 + .8 * S.s.q, slit - .4, 2.0 - .6 * S.s.q], [x, slit * .5, 1.4], 62 - 6 * S.s.q, { lia: .5, sharpness: .05 }); return; }
              if (S.s.fail2) { fence_(-1.6 - 9 * min(.3, S.s.t), slit + 3, 1); gold2(-8.4, 0); flyAtCam(-8.4, 0); return; }
              const t = S.s.t, w = span_(t, 0, .7), x = lerp(-4.4, 3.4, ease(w));
              if (t < .8) { fence_(-1.6 - 4.5 * t, slit, 1); catAt(x, slit, .2 * sin(PI * w), PH, { p: { ...S.POSE.soar, sq: .9, roll: .5 * sin(PI * w) } }); streak2(0, x, slit, .8, .6, auraColor()); if (past(.3)) { sound("missed", .9, 1.3); flash.a = max(flash.a, .08); } slashLine(.8, 1); cam2("r2", [x - 3.4, slit - 1.6, 1.0], [x + 1.6, slit, 1.0], 72, { sharpness: 0, tiltAngle: -.08 }); return; }
              const v = out((t - .8) / .7); if (past(.85)) { sound("stun", 1, .8); burst(-6, 2, .6, 40, DUST, { v: 8, s: .4, l: .9, g: -8 }); ORANGE.sh = max(ORANGE.sh, .6); }
              goal2(-5 - v, { y: 2.6, st: "stun", a: -PH + 1.2 * v }); catAt(3.4 + 1.2 * v, slit, 0, lerp(PH, -PH, ease((t - 1) / .5)), { p: S.POSE.kneel }); cam2("r3", [6.6, -6.2, 2.2], [-1.4, 1, 1.0], 60, { lia: .3, sharpness: .08 });
            },
            () => { S.b.fence_ = null; S.b.fallen = 1; S.backdrop(); },
          ],
        },

        finale: [
          // 1. the fence closes in, the gap just fits one horse
          () => {
            const slit = .4;
            if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1, x = lerp(lerp(7, 3.6, u), -1, S.s.q); fence_(x, slit, min(1, u * 1.6), { lanternDragon: lerp(3.6, 1.1, u) - .2 * S.s.q }); burn(-5.6 + 1.2 * u, slit + 1.6 * sin(S.t * 2) * (1 - S.s.q), PH, 1.4); if (S.s.cast && past(.3)) { cry(); sound("warning", .7, .7); } cam2("a", [-11 + 2 * u, -6.4 + 4 * u, 3.6 - 2.2 * u], [1, slit, 1.3], 60, { lia: .4, sharpness: .06, tiltAngle: .05 * S.s.q }); return; }
            if (S.s.fail2) { missed(() => fence_(-1, slit + 3.4, 1, { lanternDragon: 1.1 }), -8, 0); return; }
            const t = S.s.t, w = span_(t, 0, .9), x = lerp(-4.4, 5, ease(w)); fence_(lerp(-1, -3.4, span_(t, 0, .9)), slit, 1, { lanternDragon: 1.1 + .6 * w }); catAt(x, slit, .5 * sin(PI * w), PH, w < 1 ? { p: { ...S.POSE.soar, sq: .82, roll: PI * ease(span_(w, .2, .75)) * 2 } } : { p: S.POSE.kneel }); if (S.s.attack_ === 1) { burst(-1.6, slit, 1.2, 30, UPGRADE, { v: 12, s: .18, l: .5 }); sound("missed", 1, 1.4); flash.a = max(flash.a, .15); } if (w < 1) { streak2(0, x, slit, .9, .9, auraColor()); slashLine(.9, 1); } cam2("a2", [x - 2.6, slit - 2.6, .6 + .8 * w], [x + 1, slit, 1.0], 70 - 8 * w, { lia: .1, sharpness: 0, tiltAngle: .12 * sin(PI * w) });
          },
          // 2. run circles around the four; they spin after you till dizzy
          () => {
            const p = S.s.cast ? .1 : S.s.slot_ ? S.s.k.pos : S.s.fail2 ? 0 : 1, cx = 1.4, a = 2.6 * S.t, P = r => [cx + sin(a) * r, -cos(a) * r], o = P(5.6 - p), boss = () => goal2(cx, { st: "resting", a: -a * (.3 + .9 * p), shakeAmt: .5 * p * sin(S.t * 9) });
            if (S.s.fail2) { missed(boss, -7, -3); return; }
            if (S.s.slot_) { boss(); catAt(o[0], o[1], 0, ang(cos(a), sin(a)), { st: "walk", spd: 9 + 7 * p }); streak2(0, o[0], o[1], .9, .3 + .9 * p, auraColor()); dustPuff(o[0], o[1], 2); if (random() < p) particles(cx + rnd(1), rnd(1), 3.2 + rnd(.3), rnd(1), rnd(1), .4, C.gold, .25, .8, 0); cam2("b", [cx, -12 + 3 * p, 8.4 - 3.4 * p], [cx, 0, 1.0], 52, { lia: .5, sharpness: 0, tiltAngle: .09 * p * sin(S.t * 3) }); return; }
            const t = S.s.t, w = out(t / .9); goal2(cx, { st: "dazed", fallen: 0, a: -PH + 6 * (1 - w), shakeAmt: .5 * sin(t * 12) * (1 - w) }); catAt(lerp(o[0], -2.8, w), lerp(o[1], -.4, w), 0, PH, { p: S.POSE.kneel }); if (past(.1)) sound("stun", .9, 1.1); for (let i = 0; i < 3; i++) { const g = S.t * 5 + i * TAU / 3; glow(cx + sin(g) * 1.6, cos(g) * 1.6, 3.6, .7, C.gold, .8); } cam2("b2", [-4.4, -7, 3.2], [cx, 0, 1.6], 54, { lia: .35, sharpness: .06 });
          },
          // 3. kick the carrying pole, the palanquin flies off their shoulders
          () => {
            const bx = 2.4;
            if (S.s.slot_) { goal2(bx, { st: "dazed", fallen: 0, shakeAmt: .4 * sin(S.t * 6) }); catAt(-1.4, -.2, 0, PH, { p: S.POSE.test_(1.4 * S.s.q) }); windup(); cam2("c", [-3.6 + .5 * S.s.q, -3.4, .4], [bx - .6, 0, 1.8], 62 - 8 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: .07 }); return; }
            if (S.s.fail2) { missed(() => goal2(bx, { st: "gam" }), -6); return; }
            const t = S.s.t, u = easeIn(t / .14), w = out(span_(t, .14, 1.2)); catAt(lerp(-1.4, .5, u) - 1.6 * span_(t, .4, 1), -.2, 1.1 * sin(PI * span_(t, 0, 1)), PH, t < .7 ? { p: { ...S.POSE.skin, pitch: -.6 } } : { p: S.POSE.stomp });
            if (S.s.attack_ === 2) { finisher(1, -.4, 1.5, 1.2, UPGRADE); sound("indoors", 1, .7); burst(1.4, 0, 1.6, 40, FRUIT2, { v: 11, s: .22, l: 1, g: -12 }); }
            goal2(bx + 1.8 * w, { st: "stun", fallen: ease(span_(t, .2, .9)), z: 2.6 * sin(PI * span_(t, .14, 1.2)), shakeAmt: -.6 * sin(PI * w) }); if (past(1.2)) { dustPuff(bx + 2, 0, 30); sound("stoneImpact", .9, 1); ORANGE.sh = max(ORANGE.sh, .7); } cam2("c2", [-3.2, -6.2, .7], [bx + w, 0, 1.4 + 2 * sin(PI * w)], 62, { lia: .2, sharpness: .04, tiltAngle: -.07 * (1 - w) });
          },
          // 4. catch the palanquin for a soft landing; the four roll laughing, Miss Sun lifts the curtain; the sound of wheels behind
          () => {
            const bx = 3;
            if (S.s.slot_) { goal2(bx, { st: "resting", z: 4.2 + .2 * sin(S.t * 3), shakeAmt: .3 * sin(S.t * 2.4) }); catAt(lerp(-3.6, -2.6, S.s.q), -.2, 0, PH, { p: S.POSE.test_(1.2 * S.s.q) }); windup(); cam2("d", [-6.8 + S.s.q, -4.4, .5], [bx - .5, 0, 3.6], 62, { lia: .4, sharpness: .1, tiltAngle: -.05 * S.s.q }); return; }
            if (S.s.fail2) { missed(() => goal2(bx, { st: "gam" }), -7); return; }
            const t = S.s.t;
            if (t < 2.2) { const z = 4.2 * (1 - ease(span_(t, .3, 1.4))); goal2(bx, { st: t > 1.4 ? "still" : "resting", z, shakeAmt: .25 * sin(t * 7) * (1 - span_(t, .3, 2)) }); const x = lerp(-2.6, bx - .2, ease(span_(t, 0, .5))); catAt(x, -.2, 0, PH, { p: { ...S.POSE.swing, pitch: -.35 * (1 - span_(t, 1.4, 2)), sq: t > 1.4 ? .8 : 1.1 } }); if (S.s.attack_ === 2 && t < .6) prev2(bx - .4, -.4, max(1, z), UPGRADE, 1); if (past(1.4)) { heavyHit(bx, -.4, 1.2, UPGRADE, .9); dustPuff(bx, 0, 24); sound("stoneImpact", .8, 1.2); } cam2("e", [-3.6, -6.8, 1.2], [bx - .4, 0, 1.4 + z * .6], 58, { lia: .2, sharpness: .05 }); return; }
            const v = t - 2.2, lift = .9 * ease(span_(v, 1.8, 2.6)), fallen = ease(span_(v, 0, .8)); goal2(bx, { st: "still", fallen, lift, shakeAmt: 0 }); if (past(2.35)) sound("stun", .5, 1.5); for (const e of [2.6, 3.1, 3.5]) if (past(e)) { sound("stomp", .35, 1.5); dustPuff(bx + rnd(2), rnd(2), 6); }
            const walk = ease(span_(v, .6, 1.8)), spin2 = ease(span_(v, 5.4, 6.4)); catAt(lerp(bx - .2, -.8, walk), lerp(-.2, -1.6, walk), 0, lerp(PH, -PH + .1, spin2), walk > 0 && walk < 1 ? { st: "walk", spd: 3 } : { p: { ...S.POSE.kneel, eye: 1, nod: spin2 ? -.05 : -.2 } });
            if (lift > .3) { glow(bx - .2, -.4, 2.2, 1.4 + 1.4 * lift, UPGRADE, .5); if (random() < .2) particles(bx + rnd(.8), rnd(.8), 2.4 + rnd(.5), rnd(.3), rnd(.3), .6, UPGRADE, .14, 1.4, 0); }
            if (past(4.1)) sound("appear", .5, 1.3); if (v > 5.6) for (const e of [7.8, 8.2, 8.55, 8.85]) if (past(e)) sound("stoneImpact", .25 + .1 * (e - 7.8), .6);
            if (v < 1.7) cam2("f", [-3.0, -7.4, 1.6], [bx - .2, 0, 1.0], 54, { lia: .35, sharpness: .1 }); else if (v < 5.4) cam2("g", [bx - 4.4 + .12 * v, -3.4, 1.9], [bx, 0, 2.2], 46, { sharpness: .4 }); else orbitCam("h", [-.4, -1.2, 1.2], 1.15 + .08 * (v - 5.4), 6.6, 1.6, 52, { lia: 1, sharpness: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Driverless Cart
     downhill rush → flaming wheels → sun spokes → reversing → pursuit. Trick: turn to face it and let go of the stick; stand still and it brakes hard.
     Finisher: run until it catches up, turn, brace all four legs, touch your nose to the shaft; for the first time since that night the Horse stands still and looks at the bright line behind the cart. */
  R.addFoe("cart", {
    timer: { R: 1.9, H: 1.8, Z: 0, X: 2.9, M: 2.6, far_: 6.8, aura: 3.0, nz: 2.2, cast: "cake" },
    hoi: [
      { id: "cart_charge", phase: 1, color_: .16, beat2: [SPRING(1.8), J("ĐÁ CÀNG XE!", .5, .95, 2.0, [[.15, 2, 1], [.55, 2, 1], [1.05, 5, 2]], { missCost: .2 })] },
      { id: "cart_cake", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS("HẤT CÁT!")] },
      { id: "cart_upgrade_", phase: 2, color_: .16, beat2: [JUMP(1.6), JUMP(.2), JUMP(.2), COMBO("ĐÁ LIÊN HOÀN!")] },
      { id: "cart_pullBack", phase: 2, color_: .17, beat2: [HOLD(1.6), L("NHẢY QUA SÓNG!", .3, .9, 1.2, { contact: [[.1, .6, .45]], missCost: .1 }), CHARGE] },
      { id: "cart_tail2", phase: 3, color_: .19, beat2: [L("QUAY ĐẦU!", 2.4, 1.0, 1.0, { missCost: .2 }), R.beat2("hold", "K", "", .15, 0, 1.6, [[.4, 4, 2]], { missCost: .2, cyl: 17 }), J("ĐÁ TRẢ!", .5, .9, 2.4, [[.14, 3, 2], [.9, 4, 2]], { missCost: .15 })] },
    ],
    finale: [ATTACKS("J", "PHI NỮA!", 2.4, 1.1, [[.1, 1, 1]]), CK("L", "QUAY ĐẦU!", .6, 1.0, 1.3, [], { contact: [[.05, .5, .5]] }), CHARGE2(2.2, 1.2, [[.2, 2, 2]]), CK("J", "CHẠM CÀNG XE!", 1.4, 1.2, 9.6, [[.3, 2, 2]])],
    en: { "ĐÁ CÀNG XE!": "KICK THE SHAFTS!", "HẤT CÁT!": "FLING SAND!", "ĐÁ LIÊN HOÀN!": "TRIPLE KICK!", "NHẢY QUA SÓNG!": "LEAP THE WAVE!", "QUAY ĐẦU!": "TURN AROUND!", "ĐÁ TRẢ!": "KICK BACK!", "PHI NỮA!": "FASTER!", "CHẠM CÀNG XE!": "TOUCH THE SHAFT!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, hold2, dashX, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const UPGRADE = [1, .84, .42], FIRE = [1, .50, .16], DUST = [.92, .80, .54];
      const wagon = (x, o = {}) => slam(x, o);
      /** wheels sweep fire and dust while rolling */
      const tumble = (x, y = 0, k = 1) => { for (let i = 0; i < 3; i++) particles(x + rnd(1), y + (i % 2 ? 1.3 : -1.3), .15, rnd(2), rnd(1), 2.2 * random() * k, i ? DUST : UPGRADE, .34, .5, -5); };
      /** scrolling ground: horse and cart stay in frame while the meadow runs back */
      const bind_ = k => { for (let i = 0; i < 4; i++) particles(rnd(10) + 3, rnd(7), .1 + random(), -18 * k, 0, .3, i % 2 ? DUST : [.86, .84, .42], .16, .5, -2); };
      /** sun spoke: a bright line from the sun in the cart sweeps down to the ground, across the field at x */
      const sculpt = (bx, x, k) => { beam(x, -6.5, .08, x, 6.5, .08, .04 + .16 * k, UPGRADE); beam(bx, 0, 2.5, x, 0, .1, .02 + .06 * k, UPGRADE); if (random() < k) particles(x, rnd(6), .1, 0, 0, 3 + 2 * random(), UPGRADE, .2, .4, 0); };

      const cake = { rooster2: (x, u) => { wagon(x, { st: "cake", kind_: "cast", k: u }); glow(x - 1, 0, 2.4, 1 + 3 * u, FIRE, .6); }, throwAttack: x => wagon(x, { st: "cake", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("spitFire", .5, 1.6); } };

      return {
        out_: w => { const u = ease(w / 1.7), x = lerp(13, 4.8, u); S.m.assemble = 0; wagon(x, { st: w > 1.7 ? "gam" : "tail2", kind_: u < 1 ? "hoop" : "", k: 1, fired: true }); if (u < 1) tumble(x, 0, 1); for (const e of [2.3, 2.75, 3.15, 3.5]) if (past(e)) sound("stoneImpact", .4 + .1 * (e - 2.3), .6); if (past(3.75)) { cry(); quad(1, x, 0, 2.4, .5, 12, .6, UPGRADE, .8); ORANGE.sh = max(ORANGE.sh, .4); } },

        hoi: {
          cart_charge: [
            dodge("len", { nz: 3.2,
              cam2: u => cam2("l0", [-8.8, -2.6 - u, .5], [5, 0, 2.2], 64, { sharpness: .1, tiltAngle: .09 }),
              cast: u => { S.m.assemble = 0; wagon(lerp(8, 7, u), { st: "charge", kind_: "charge", k: u }); if (u > .4) tumble(7.6, 0, .6); if (past(.1)) { emitFx("announce", { kind_: "charge" }); sound("stoneImpact", .8, .5); } },
              darkness: q => { const x = lerp(7, -2, q ** 1.5); wagon(x, { st: "charge", kind_: "charge", k: 1, fired: true }); tumble(x); streak2(1, x, 0, 2.4, 1.4, UPGRADE); ORANGE.sh = max(ORANGE.sh, .3 * q); },
              past: T => { wagon(-2 - 17 * T, { st: "charge", kind_: "charge", k: 1, fired: true }); tumble(-2 - 17 * T); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", 1, .6); } } }),
            /* land on the two empty shafts: kick each shaft, then kick the sun frame */
            () => {
              const bx = 3.6, boss = o => wagon(bx, { st: "tired", ...o });
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .5) : 1; boss(); catAt(lerp(-4, -.4, u), -.6, 2.2 * sin(PI * u), PH, u < 1 ? { p: S.POSE.soar } : { p: S.POSE.test_(S.s.q) }); windup(); cam2("l1", [-3.6 + .4 * S.s.q, -4.6, 2.6], [bx - 1, 0, 1.4], 58, { lia: .35, sharpness: .08, tiltAngle: -.05 }); return; }
              if (S.s.fail2) { boss({ st: "gam" }); gold2(-6.6, -1); flyAtCam(-6.6, -1); return; }
              const t = S.s.t; if (t < 1.05) { const i = t < .4 ? 0 : 1, c = i ? 1 : -1; boss({ a: -PH + .14 * c * sin(t * 20) }); catAt(.1 + .5 * i, c * .7, .4 + .7 * abs(sin(t * 7)), PH, { p: { ...S.POSE.skin, roll: .5 * c, pitch: .3 } }); if (S.s.attack_ === 1) { prev2(1.2, c * .7, 1.0, C.gold, 1); sound("heavyImpact", .7, 1 + .3 * i); } cam2("l2", [-1.8, c * -4.4 - 1, 3.2], [1.4, 0, 1.0], 54, { lia: .16, sharpness: .08, tiltAngle: .09 * c }); return; }
              if (S.s.attack_ === 2) { heavyHit(1.8, -.5, 2.2, UPGRADE, 1.3); quad(3, bx, 0, 2.4, 1, 12, .7, UPGRADE, 1); sound("shockwave", .9, 1.1); }
              const w = out((t - 1.05) / .8); wagon(bx + 2.6 * w, { st: "stun", a: -PH + .5 * sin(PI * w) }); if (w < .9) tumble(bx + 2.6 * w); catAt(lerp(.8, -2.6, w), -.4, 1.8 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); cam2("l3", [-5.4, -6.4, 1.0], [2.4, 0, 1.8], 60, { lia: .2, sharpness: .04 });
            },
          ],

          cart_cake: [returnShot(0, cake), returnShot(1, cake), returnShot(2, cake), bell({ slot_: x => wagon(x, { st: "dazed" }), rage: H => burst(H[0], H[1], H[2], 60, FIRE, { v: 10, s: .3, l: 1, g: -4 }) })],

          cart_upgrade_: [
            ...[0, 1, 2].map(i => () => {
              const bx = 5.2, boss = () => wagon(bx, { st: "upgrade_", kind_: "sharpness", k: 1, fired: !S.s.slot_ }), x0 = -5.2 + 1.7 * i, cam = [[-9.6, -7.4, 3.4], [-2.6, -8.6, 1.0], [-7.2, -1.6, 5.2]][i];
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / max(.2, S.s.beat.enter - .2)) : 1; S.m.assemble = 0; boss(); burn(x0, 0, PH, .5 + .3 * i); sculpt(bx, lerp(2.4, x0 + 2.2, S.s.q), .35 * u + .5 * S.s.q); if (!i && S.s.cast) { sculpt(bx, lerp(bx, 0, u), .4); if (past(.15)) { emitFx("announce", { kind_: "sharpness" }); sound("wallBeam", .7, 1.1); } } cam2("n" + i, cam, [0, 0, 1.0], 58 - 3 * i, { lia: i ? .3 : 0, sharpness: .06, tiltAngle: (i - 1) * .06 }); return; }
              if (S.s.fail2) { boss(); sculpt(bx, x0, 1); if (past(.1)) column(x0, 0, 1.4, 6, .9); gold2(x0 - 4, 0); flyAtCam(x0 - 4, 0); return; }
              boss(); const w = clamp(S.s.t / .9); sculpt(bx, lerp(x0 + 2.2, x0 - 5, w), 1 - w * .6); if (past(0)) { sound("jump", .8, 1 + .15 * i); sound("dodge", .8, 1.2 + .15 * i); } catAt(x0 + 1.7 * w, 0, (1.9 + .5 * i) * sin(PI * w), PH, w < 1 ? { p: { ...S.POSE.soar, pitch: .7 }, spin: i === 2 ? TAU * ease(w) : 0 } : { p: S.POSE.stomp }); streak2(0, S.m.x, 0, S.m.z + .8, .4, auraColor()); cam2("n" + i, cam, [0, 0, 1.0 + .5 * S.m.z], 58 - 3 * i, { lia: .2, sharpness: .06, tiltAngle: (i - 1) * .06 });
            }),
            chain2({ slot_: () => wagon(3.9, { st: "tired" }) }),
          ],

          cart_pullBack: [
            hold2({ mx: -2.6, tx: .6, Rm: 9.4, boss: u => { S.m.assemble = 0; const x = lerp(3.6, 6.4, ease(u)); wagon(x, { st: "pullBack", kind_: "wavePh", k: u }); if (u < .9) tumble(x, 0, .8); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("stoneImpact", .8, .45); } if (u > .5) wavePh(x, 0, lerp(.5, 4, (u - .5) * 2)); },
              squash2: q => { wagon(6.4 + .2 * q, { st: "pullBack", kind_: "wavePh", k: 1, fired: true }); for (let i = 0; i < 3; i++) wavePh(6.4, 0, 1.5 + ((S.t * 6 + i * 2.6) % 7.8)); for (let i = 0; i < 4; i++) particles(-5 + rnd(2), rnd(4), .2 + 2.4 * random(), 14, 0, .2, i % 2 ? DUST : UPGRADE, .16, .6, 0); },
              shatter: u => { wagon(6.4, { st: "pullBack", kind_: "wavePh", k: 1, fired: true }); if (past(.12)) { burst(-2.4, 0, 1.2, 70, UPGRADE, { v: 13, s: .28, l: 1, g: 0 }); sound("wallBeam", .8, .8); } } }),
            dodge("jump", { darkness: q => { wagon(6.4, { st: "pullBack", kind_: "wavePh", k: 1, fired: true }); wavePh(6.4, 0, lerp(2, 10.4, q)); quad(1, 6.4, 0, .15, 2 * lerp(2, 10.4, q), 2 * lerp(2, 10.4, q) + .4, .05, UPGRADE, .7, true); }, past: T => { wagon(6.4, { st: "tired" }); wavePh(6.4, 0, 10.4 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("shockwave", .7, 1.3); } } }),
            dashX({ rage: () => burst(S.XT, 0, 2, 80, UPGRADE, { v: 14, s: .3, l: 1.2, g: -3 }) }),
          ],

          cart_tail2: [
            /* run ahead, the cart rolling close behind: turn at the right moment */
            () => {
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1, x = lerp(-10, -4.2, u) + .8 * S.s.q; S.m.assemble = 0; wagon(x, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); tumble(x); burn(lerp(-1, 2.6, u), 0, PH, 1.5); bind_(1); if (S.s.cast && past(.2)) { emitFx("announce", { kind_: "hoop" }); cry(); sound("stoneImpact", .9, .6); } cam2("d0", [8.6 - 1.6 * S.s.q, -3.4, 1.5], [-1, 0, 2.0], 56, { lia: .25, sharpness: .03, tiltAngle: .06 * sin(S.t * 4) }); slashLine(.4, 1); return; }
              if (S.s.fail2) { wagon(-3.4 + 8 * min(1, S.s.t), { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); gold2(8, -3, [2.6, 0, 0]); flyAtCam(8, -3); return; }
              const w = out(S.s.t / .5); wagon(lerp(-3.4, -2.6, w), { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); tumble(-2.8); if (past(0)) { sound("missed", 1, .9); } catAt(2.6 + .8 * w, -.2, 0, lerp(PH, 3 * PH, ease(w)), { p: { ...S.POSE.test_(1), roll: .5 * sin(PI * w), pitch: .2 } }); burst(2.8, 0, .2, 4, DUST, { v: 5, s: .4, l: .6 }); orbitCam("d1", [1.4, 0, 1.4], -.2 + .6 * w, 7.4, 1.0, 58, { lia: .15, sharpness: .08, tiltAngle: -.1 * sin(PI * w) });
            },
            /* hold K: let go of the stick and stand still in front of the oncoming cart */
            () => {
              const q = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, x = -2.6 + 2.6 * (S.s.cast ? ease(S.s.t / .6) : 1) * .5 + 1.2 * q;
              if (S.s.slot_) { S.m.assemble = q; wagon(x, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); tumble(x, 0, 1 - q); catAt(3.4, -.2, 0, -PH, { p: { ...S.POSE.kneel, puff: 1 + q, nod: -.1 * q } }); aura(3.4, -.2, -.1, 1.3 + q, auraColor(), .3 + .6 * q); if (S.s.k.held) { risingBits(3.4, -.2, 1, UPGRADE, 2); ORANGE.sh = max(ORANGE.sh, .2 * q); } orbitCam("d2", [1.8, 0, 1.6], .4 - .9 * q, 7.6 - 2.6 * q, 1.0 + .5 * q, 58 - 8 * q, { lia: .5, sharpness: 0, tiltAngle: .04 * sin(S.t * 20) * (1 - q) }); return; }
              S.m.assemble = 0;
              if (S.s.fail2) { wagon(-1.4 + 9 * min(1, S.s.t), { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); gold2(8.4, -2, [3.4, 0, 0]); flyAtCam(8.4, -2); return; }
              const w = out(S.s.t / .4); wagon(x + (.6 - x) * w, { st: "tired", a: PH }); catAt(3.4, -.2, 0, -PH, { p: { ...S.POSE.kneel, eye: 1 } }); if (S.s.attack_ === 2) { quad(1, 2.6, 0, .15, .5, 12, .8, UPGRADE, .9, true); heavyHit(2.8, -.4, 1.6, UPGRADE, .8); sound("shockwave", 1, .8); } if (S.s.t < .8) burst(rnd(1.5), rnd(1.5), .2, 4, DUST, { v: 6, s: .5, l: .7 }); orbitCam("d2", [1.8, 0, 1.6], -.5, 5.0, 1.5, 50, { lia: .2, sharpness: .1 });
            },
            /* the cart has stalled: one kick back into the shaft, then a second blow */
            () => {
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .4) : 1; wagon(.6, { st: "tired", a: PH }); catAt(lerp(3.4, 5, u), -.2, 0, -PH, { p: S.POSE.test_(1.3 * S.s.q) }); windup(); cam2("d3", [8.4 - .6 * S.s.q, -4.6, .7], [1.6, 0, 1.6], 60 - 6 * S.s.q, { lia: .4, sharpness: .1 }); return; }
              if (S.s.fail2) { wagon(.6, { st: "gam", a: PH }); gold2(9, -2); flyAtCam(9, -2); return; }
              const t = S.s.t; if (t < .9) { const u = easeIn(t / .14); wagon(.6 - 1.2 * out(span_(t, .14, .9)), { st: "stun", a: PH }); catAt(lerp(5, 3.2, u) + 1.4 * span_(t, .3, .9), -.2, 1.4 * sin(PI * span_(t, 0, .9)), -PH, { p: { ...S.POSE.skin, pitch: -.5 } }); if (S.s.attack_ === 2) { heavyHit(2.6, -.5, 1.4, auraColor(), 1); sound("heavyImpact", .9, 1); } cam2("d4", [5.4, -5.2, 1.4], [1.4, 0, 1.6], 58, { lia: .15, sharpness: .08, tiltAngle: .07 }); return; }
              const w = out((t - .9) / 1.2), v = easeIn((t - .7) / .2); if (S.s.attack_ === 2) { finisher(.8, -.5, 2.2, 1.5, UPGRADE); sound("shockwave", 1, 1); } wagon(-.6 - 3 * w, { st: "stun", a: PH + .7 * sin(PI * w) }); if (w < .9) tumble(-.6 - 3 * w); catAt(lerp(4.6, 1.6, v) + 2.4 * w, -.2, 3.0 * sin(PI * span_(t, .7, 1.8)), -PH, t < 1.8 ? { p: S.POSE.swing } : { p: S.POSE.stomp }); cam2("d5", [6.8, -7.4, 1.4], [0, 0, 1.8], 62, { lia: .25, sharpness: .05, tiltAngle: -.05 * (1 - w) });
            },
          ],
        },

        finale: [
          // 1. gallop flat out, the cart pursues at exactly that speed
          () => {
            const p = S.s.cast ? .2 : S.s.slot_ ? S.s.k.pos : S.s.fail2 ? 0 : 1, a = .32 * sin(S.t * .7), hx = 3, cx = hx - lerp(8, 5.4, p) - .5 * sin(S.t * 3);
            S.m.assemble = 0; const boss = () => wagon(cx, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH });
            if (S.s.fail2) { missed(boss, 8, -3); return; }
            boss(); tumble(cx, 0, 1); bind_(.6 + p); catAt(hx + 1.2 * p, a, 0, PH, { st: "walk", spd: 9 + 8 * p }); streak2(0, S.m.x, S.m.y, .9, .3 + .8 * p, auraColor()); aura(S.m.x, S.m.y, -.1, 1.2 + p, auraColor(), p * .7); slashLine(.4 + .5 * p, 1);
            if (S.s.cast) { if (past(.3)) { cry(); sound("stoneImpact", 1, .5); } cam2("a", [11 - 1.5 * S.s.t, -2.4, .8], [-2, 0, 2.2], 54, { sharpness: .05 }); return; }
            orbitCam("a2", [hx - 2.6, 0, 1.7], 1.25 - 1.5 * p, 10.5 - 2 * p, 2.6 - 1.4 * p, 56 + 8 * p, { lia: .5, sharpness: 0, tiltAngle: .07 * p }); if (random() < p * .5) sound("stoneImpact", .15, 1.6);
          },
          // 2. turn around: skid in an arc, hooves plowing the ground
          () => {
            const boss = (x) => wagon(x, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH });
            if (S.s.slot_) { S.m.assemble = 0; const u = S.s.cast ? S.s.t / S.s.beat.enter : 1; boss(-1.4 - 1.2 * (1 - u) + .8 * S.s.q); tumble(-1.4); bind_(1); catAt(4.2, 0, 0, PH, { st: "walk", spd: 14 }); cam2("b", [4.2 + 3.4 - .8 * S.s.q, -3.2, .8 + .4 * S.s.q], [1.6, 0, 1.8], 54 - 6 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: .08 * S.s.q }); return; }
            if (S.s.fail2) { missed(() => boss(1.5), 9, -2); return; }
            const t = S.s.t, w = out(t / .9), a = lerp(PH, 3 * PH, ease(w)); boss(lerp(-.6, -3.6, w)); if (w < .9) tumble(-2); catAt(4.2 + 2.6 * sin(PI * .5 * w), -1.4 * sin(PI * w), 0, a, { p: { ...S.POSE.test_(1), roll: .7 * sin(PI * w), pitch: .1 } }); if (past(0)) { sound("missed", 1, .7); } if (w < .95) { burst(S.m.x, S.m.y, .15, 6, DUST, { v: 6, up: 1.4, s: .45, l: .8, g: -6 }); beam(4.2, 0, .1, S.m.x, S.m.y, .1, .12, UPGRADE); } orbitCam("b2", [2.4, 0, 1.3], -1.0 + 1.5 * ease(w), 8.0, .7 + .6 * w, 58, { lia: .2, sharpness: .04, tiltAngle: -.12 * sin(PI * w) });
          },
          // 3. let go of the stick, brace all four legs: the cart plows the ground to a hard stop
          () => {
            const q = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1, x = lerp(-6.5, -4.4, u) + 3.6 * q;
            if (S.s.slot_) { S.m.assemble = q; const boss = () => wagon(x, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }); boss(); tumble(x, 0, 1 - q * .7); catAt(3.6, 0, 0, -PH, { p: { ...S.POSE.kneel, puff: 1 + .6 * q, nod: -.25 * q, sq: .9 } }); aura(3.6, 0, -.1, 1.2 + 1.6 * q, UPGRADE, .2 + .7 * q); if (S.s.k.held) { risingBits(3.6, 0, 1, UPGRADE, 3); ORANGE.sh = max(ORANGE.sh, .25 * q); } cam2("c", [8.6 - 2.6 * q, -1.8 - .6 * q, 1.5 - .4 * q], [-1.5 + 2 * q, 0, 2.0], 52 - 12 * q, { lia: .6, sharpness: 0, tiltAngle: .05 * sin(S.t * 25) * q }); return; }
            S.m.assemble = 0;
            if (S.s.fail2) { missed(() => wagon(-2, { st: "tail2", kind_: "hoop", k: 1, fired: true, a: PH }), 9, -2); return; }
            const t = S.s.t, w = out(t / .7); wagon(lerp(-.8, 0, w), { st: "tired", a: PH, z: .25 * sin(PI * min(1, w * 1.4)) }); catAt(3.6, 0, 0, -PH, { p: { ...S.POSE.kneel, eye: 1, nod: -.05 } });
            if (past(0)) { sound("missed", 1, .5); sound("shockwave", 1, .7); ORANGE.sh = max(ORANGE.sh, 1); quad(1, 1.6, 0, .15, .5, 14, 1, UPGRADE, .9, true); }
            if (t < .7) { burst(rnd(1), 1.4, .2, 5, DUST, { v: 7, s: .55, l: .9 }); burst(rnd(1), -1.4, .2, 5, DUST, { v: 7, s: .55, l: .9 }); }
            if (S.s.attack_ === 2) burst(2.6, 0, 1.4, 40, UPGRADE, { v: 6, s: .2, l: 1, g: -2 });
            cam2("c2", [4.4, -5.6, 1.4], [1.6, 0, 1.4], 48, { lia: .5, sharpness: .15 });
          },
          // 4. touch nose to shaft; the cart lowers its shafts, both stand still; the Horse gazes at the bright line behind the cart a long while before turning back
          () => {
            S.m.assemble = 0;
            if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1; wagon(0, { st: "still", a: PH }); catAt(3.6 - .25 * S.s.q * u, 0, 0, -PH, { p: { ...S.POSE.kneel, eye: 1, nod: .25 * S.s.q } }); glow(3.0, 0, 1.2, .4 + S.s.q, UPGRADE, .5); cam2("d", [3.2 - .3 * S.s.q, -3.6 + .8 * S.s.q, 1.3], [2.8, 0, 1.2], 44 - 8 * S.s.q, { lia: .7, sharpness: .4 }); return; }
            if (S.s.fail2) { missed(() => wagon(0, { st: "gam", a: PH }), 8, -2); return; }
            const t = S.s.t;
            const resting = ease(span_(t, .6, 2.0)); wagon(0, { st: t < 2.2 ? "tired" : "still", a: PH });
            if (S.s.attack_ === 2) { star2(); sound("perfect2", 1, .6); quad(2, 3.0, -.2, 1.2, .2, 5, .5, C.moonPin, 1); quad(1, 3.0, 0, .15, .4, 9, 1.4, UPGRADE, .7, true); }
            if (past(2.4)) sound("lotusBurst3", .7, .7); if (random() < .5 && t < 5) particles(rnd(3), rnd(3), .2 + 3 * random(), 0, 0, -.5, UPGRADE, .12, 2, 0, 0);
            const walk = ease(span_(t, 3.6, 5.6)), horse2 = ease(span_(t, 5.6, 6.2)), drawCmd = ease(span_(t, 8.2, 9.0));
            const px = lerp(3.3, -1.0, walk), py = -2.9 * sin(PI * walk) * (1 - walk) - 3.2 * walk * (1 - .25 * walk) ;
            const xx = lerp(px, -3.4, ease(span_(t, 4.6, 5.8))), y = lerp(py, 1.6, ease(span_(t, 4.8, 5.8)));
            catAt(xx, y, 0, lerp(lerp(-PH, ang(-1.2, 1.7), horse2), ang(3, -2), drawCmd), t > 3.6 && t < 5.8 ? { st: "walk", spd: 2.2 } : { p: { ...S.POSE.kneel, eye: 1, nod: -.1 - .15 * horse2 + .2 * drawCmd } });
            const k = ease(span_(t, 3.0, 4.6)); beam(-4.6, 3.4, 0, -4.6, 3.4, 8, .02 + .09 * k, [1, .96, .82]); glow(-4.6, 3.3, 1.8, 4 * k + .2, [1, .94, .74], .5); if (k > .3 && random() < .5) particles(-4.6 + rnd(.3), 3.3, 3 * random(), rnd(.4), -1, .2, [1, .95, .75], .12, 1.4, 0, 0);
            if (past(6.4)) sound("perfect2", .3, .4); if (past(9.1)) sound("appear", .4, .6);
            if (t < 2.4) cam2("e", [5.6 - .3 * t, -4.4, 1.2 + .2 * resting], [2.0, 0, 1.4], 46, { sharpness: .45 }); else if (t < 4.8) cam2("f", [7.4, -7.8, 2.2], [0, 0, 1.5], 50, { lia: 1.1, sharpness: .2 }); else cam2("g", [-.4 - .25 * (t - 4.8), -3.6, 1.7], [-4.2, 2.4, 1.6], 46 - 1.2 * min(3, t - 4.8), { lia: 1.2, sharpness: .35 });
          },
        ],
      };
      /** flash where the nose touches the shaft */
      function star2() { quad(2, 3.0, -.3, 1.25, .2, 2.6, .35, C.moonPin, 1, false, 1.2); }
    },
  });
})(typeof self !== "undefined" ? self : this);
