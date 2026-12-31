/* Cinematic script for the Mùi (Goat) chapter, where you play the goat. How to write: autorun_scripts/README.md.
   The player leads one goat; the other is at S.m.otherGoat2 (goat3d.js draws it): in the script, place it with fire(); st "ram2" means charging, "assemble" means standing. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, DODGE, JUMP, SPRING, COMBO, KNOCK_UP, COUNTER, PARRY, HOLD, CHAPTERS, CHARGE, SLAM2, CK, CHARGE2, ATTACKS, rain } = R;

  /* ============================================================ Lady Bân's Loom
     shuttle throw → beater slam → needle rain → cold wind → binding thread. Trick: run circles around the loom, the other goat circles too, and the threads tangle.
     Finisher: jump the thread, run circles to wrap the loom, both pull it taut, butt from both sides; she sits untangling the thread and brushing the goats' coats. */
  R.addFoe("loom", {
    timer: { R: 1.7, H: 1.5, Z: 0, X: 2.7, M: 2.3, far_: 5.8, aura: 2.8, nz: 1.9, cast: "shuttle" },
    hoi: [
      { id: "loom_shuttle", phase: 1, color_: .16, beat2: [COUNTER(1.5), COUNTER(.1), K("GỌI CON KIA!", .3, .95, 2.2, [[.55, 2, 1], [1.1, 5, 2]], { missCost: .2 })] },
      { id: "loom_beater", phase: 1, color_: .17, beat2: [DODGE(1.7, "NHẢY VÁCH!"), DODGE(.25, "NHẢY NỮA!"), COMBO("HÚC TỚI!")] },
      { id: "loom_gold", phase: 2, color_: .17, beat2: [L("NHẢY VÁCH!", 1.6, 1.0, 1.0, { contact: [[.1, .5, .5]], missCost: .12 }), L("NHẢY NỮA!", .12, .85, 1.0, { missCost: .12 }), K("GỌI DÊ!", .3, .9, 2.0, [[.5, 5, 2]], { missCost: .2 })] },
      { id: "loom_frost", phase: 2, color_: .16, beat2: [HOLD(1.7), J("HÚC KẸP!", .4, .95, 2.2, [[.2, 2, 1], [.7, 5, 2]], { contact: [[0, .18, .5]], missCost: .2 })] },
      { id: "loom_branch", phase: 3, color_: .19, beat2: [J("CHẠY VÒNG!", 2.1, 1.0, 1.9, [[.3, 1, 0], [.8, 1, 0], [1.3, 2, 1]], { missCost: .2 }), K("HÚC CHO RỐI!", .4, .95, 2.8, [[.3, 2, 1], [.75, 6, 2]], { contact: [[0, .25, .5]], missCost: .2 })] },
    ],
    finale: [CK("L", "NHẢY QUA CHỈ!", 2.4, 1.0, 1.3, [], { contact: [[.1, .5, .5]] }), ATTACKS("J", "QUẤN KHUNG!", .9, 1.1, [[.1, 1, 1]]), CHARGE2(1.2, 1.0, [[.15, 1, 1]]), CK("K", "HÚC HAI ĐẦU!", .7, 1.0, 9.6, [[.34, 3, 2], [1.3, 2, 2]], { contact: [[0, .3, .5]] })],
    en: { "GỌI CON KIA!": "CALL THE TWIN!", "NHẢY VÁCH!": "CLIFF HOP!", "NHẢY NỮA!": "HOP AGAIN!", "HÚC TỚI!": "CHARGE IN!", "GỌI DÊ!": "CALL THE GOAT!", "HÚC KẸP!": "PINCER BUTT!", "CHẠY VÒNG!": "RUN RINGS!", "HÚC CHO RỐI!": "BUTT THEM INTO KNOTS!", "NHẢY QUA CHỈ!": "LEAP THE THREAD!", "QUẤN KHUNG!": "WIND UP THE LOOM!", "HÚC HAI ĐẦU!": "BUTT FROM BOTH ENDS!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, hold2, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher, flowerRain,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const MOVES = [.62, .82, 1], CLOUD = [1, .92, .84], FUR = [.97, .94, .87], LAMPS = [.24, .22, .28];
      /** place the other goat */
      const fire = (x, y, z = 0, a = -PH, st = "assemble") => { const d = S.m.otherGoat2; if (d) Object.assign(d, { x, y, z, a, st }); };
      /** loom; branch: { w: how far the thread reaches 0..1, g: angle wound so far }, puppet: tangled thread clump 0..1. k2: where the other one stands; if omitted it stands behind the loom (sandwiching) */
      const bow = (x, o = {}, k2) => { slam(x, { ...o, b: { branch: o.branch || null, puppet: o.puppet || 0 } }); if (k2 === undefined) fire(x + 3.6, 1.2, 0, -PH); else if (k2) fire(...k2); };
      const frost = k => { for (let i = 0; i < 5; i++) particles(3 + rnd(3), rnd(5), .3 + 2.6 * random(), -17 * k, rnd(1), .2, i % 2 ? C.moonPin : MOVES, .15, .55, 0, 0); };
      const gold = (i, x, y, w) => S.A.h.push({ id: 80 + i, k: "mixHash", src: "gold", x, y, r: 1.4, t: w, T: 1, rage: false });
      const needleBurst = (x, y) => { quad(1, x, y, .15, .3, 3, .3, MOVES, .8, true); burst(x, y, .3, 14, MOVES, { v: 7, up: 1.6, s: .16, l: .5, g: -9 }); sound("high_1", .5, 1.7); };

      const shuttle = { rooster2: (x, u) => { bow(x, { st: "shuttle", kind_: "cast", k: u }); glow(x - 1.6, -1, 1.8, .6 + 1.8 * u, MOVES, .7); }, throwAttack: x => bow(x, { st: "shuttle", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("sweep", .7, 1.8); } };

      const beater = (tumble) => dodge(tumble ? "pullBack" : "landscape", {
        far_: tumble ? 2.4 : 2.6,
        cam2: u => cam2("p" + tumble, tumble ? [-8.2, 1.6, 1.0] : [-3.8 - u, -8.0, 4.6 - u], [1.6, 0, 1.6], tumble ? 58 : 54, { sharpness: .06, tiltAngle: tumble ? .08 : -.06 }),
        cast: u => { bow(3.6, { st: "beater", kind_: "fan", k: u }); if (past(.15)) { emitFx("announce", { kind_: "fan" }); sound("stoneImpact", .6, 1.6); } },
        darkness: q => { const x = lerp(3.6, -.6, q ** 1.4); bow(x, { st: "beater", kind_: "fan", k: 1, fired: q > .5, z: (tumble ? 1.6 : 1) * sin(PI * min(1, q * 1.15)) }); },
        past: T => { bow(-.6 - 2 * T, { st: "beater", kind_: "fan", k: 1, fired: true }); if (past(0)) { emitFx("out_", { kind_: "fan", s: tumble ? -1 : 1, r: 6 }); sound("shockwave", .9, tumble ? 1.1 : .9); splash(-1.6, 0, 2.2); ORANGE.sh = max(ORANGE.sh, .7); } },
      });

      return {
        out_: w => { const u = easeIn(w / .9), z = 9 * (1 - u); bow(4.6, { st: w > 1.4 ? "shuttle" : "resting", kind_: w > 1.4 ? "cast" : "", k: clamp((w - 1.4) / .5), z }, [9, 3, 0, -PH]); if (random() < .7) particles(4.6 + rnd(2), rnd(2), z + 3 * random(), rnd(.5), rnd(.5), -.8, MOVES, .14, 1.4, 0, 0); if (w > 1) frost(.4); if (past(3.0)) { emitFx("backdrop"); sound("stoneImpact", 1, 1.1); } for (const e of [3.35, 3.55, 3.75, 3.95]) if (past(e)) sound("stomp", .5, 1.8); },

        hoi: {
          loom_shuttle: [
            returnShot(0, shuttle), returnShot(1, shuttle),
            /* the other goat catches the shuttle from the far end: the two butt it back and forth across the loom */
            () => {
              const bx = 3.4, k = [bx + 4.4, 0, 0, -PH];
              if (S.s.slot_) { const q = S.s.q; bow(bx, { st: "shuttle", kind_: "cast", k: 1, fired: true }, k); catAt(-4, -.4, 0, PH, { p: S.POSE.test_(1.2 * q) }); const x = lerp(1.4, -2.4, q), z = 1.4 + 2.4 * sin(PI * q); cast(x, -2.2 * sin(PI * q), z, -PH, false, 1.6); beam(bx - 1.6, 0, 1.4, x, -2.2 * sin(PI * q), z, .03, MOVES); windup(); cam2("t", [-2.6, -9.4 + 1.4 * q, 3.2], [1.6, 0, 1.6], 54, { lia: .4, sharpness: .08 }); return; }
              if (S.s.fail2) { bow(bx, { st: "gam" }, k); gold2(-7.6, -.4); flyAtCam(-7.6, -.4); return; }
              const t = S.s.t;
              if (t < .55) { bow(bx, { st: "shuttle", kind_: "cast", k: 1 }, [k[0], 0, 1.4 * sin(PI * t / .55), -PH, "ram2"]); catAt(-3.6, -.4, 0, PH, { p: S.POSE.bash }); const u = t / .55, x = lerp(-2.4, bx + 3.4, u), y = -3 * sin(PI * u), z = 1.4 + 2 * sin(PI * u); cast(x, y, z, PH, true, 1.8); streak2(1, x, y, z, .5, MOVES); cam2("t", [-2.6, -9.4, 3.2], [1.8, 0, 1.6], 56, { lia: .2, sharpness: .05 }); return; }
              if (t < 1.1) { if (S.s.attack_ === 1) { prev2(bx + 3, 0, 1.6, MOVES, 1.1); sound("heavyImpact", .7, 1.5); } const u = span_(t, .55, 1.1), x = lerp(bx + 3.4, bx + .6, u); bow(bx, { st: "dazed" }, [k[0] - .6 * sin(PI * u), 0, 0, -PH, "ram2"]); catAt(lerp(-3.6, -1.6, u), -.4, 0, PH, { st: "walk", spd: 8 }); cast(x, 1.4 * (1 - u), lerp(1.4, 1.9, u), -PH, true, 1.8); cam2("t2", [bx + 7.4, -6.2, 2.4], [bx, 0, 1.5], 56, { lia: .15, sharpness: .05, tiltAngle: -.06 }); return; }
              if (S.s.attack_ === 2) { heavyHit(bx - 1, -.6, 1.7, MOVES, 1.3); quad(3, bx, 0, 1.8, 1, 10, .7, MOVES, 1); burst(bx, 0, 1.6, 50, MOVES, { v: 10, s: .2, l: .9, g: -6 }); sound("fire", 1, .6); }
              const w = out((t - 1.1) / .7); bow(bx + .8 * sin(PI * w), { st: "stun", a: -PH + .35 * sin(t * 14) * (1 - w) }, [lerp(k[0], bx + 5, w), 1.4 * w, 0, -PH]); catAt(-1.6 - 1.8 * w, -.4, 0, PH, { p: S.POSE.kneel }); cam2("t3", [-6.4, -5.8, 1.4], [bx, 0, 1.6], 58, { lia: .3, sharpness: .08 });
            },
          ],

          loom_beater: [beater(0), beater(1), chain2({ slot_: () => bow(3.7, { st: "tired" }) })],

          loom_gold: [
            ...[0, 1].map(i => () => {
              const P = i ? [[-.9, .2], [.6, -1.6], [.4, 1.7]] : [[-3.6, 0], [-4.8, 1.7], [-4.9, -1.6]], x0 = i ? -1.2 : -3.8, x1 = i ? -3.4 : -1.2, boss = () => bow(4.6, { st: "gold", kind_: "rain", k: 1, fired: !S.s.slot_ });
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1; boss(); P.forEach((p, j) => gold(j + 3 * i, ...p, clamp((i ? .45 : .15 + .5 * u) - .05 * j + .3 * S.s.q))); catAt(x0, 0, 0, PH, { p: S.POSE.test_(1.2 * S.s.q) }); if (!i && S.s.cast && past(.15)) { emitFx("announce", { kind_: "rain" }); sound("wallBeam", .6, 1.6); } cam2("k" + i, i ? [x0 - 1, -4.6, 6.4] : [x0 - 5.4, -3.4, .5], [i ? x0 : x0 + 3, 0, i ? .6 : 3.4 - S.s.q], i ? 56 : 64, { lia: i ? .25 : 0, sharpness: .06, tiltAngle: i ? -.07 : .06 }); return; }
              if (S.s.fail2) { boss(); if (past(.1)) P.forEach(p => needleBurst(...p)); gold2(x0 - 4, 0); flyAtCam(x0 - 4, 0); return; }
              boss(); const t = S.s.t, w = clamp(t / .7); P.forEach((p, j) => { if (t < .08 + .05 * j) gold(j + 3 * i, ...p, .95); else if (past(.08 + .05 * j)) needleBurst(...p); }); if (past(0)) sound("jump", .9, 1.2 + .2 * i); catAt(lerp(x0, x1, ease(w)), (i ? -1.2 : 1.2) * sin(PI * w), 2.8 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar, spin: (i ? -1 : 1) * TAU * ease(w) } : { p: S.POSE.stomp }); streak2(0, S.m.x, S.m.y, S.m.z + .5, .4, auraColor()); cam2("k" + i + "b", [x0 - 3.6, -6.4, 2.0], [(x0 + x1) / 2, 0, 1.4], 58, { lia: .2, sharpness: .06 });
            }),
            bell({ slot_: x => bow(x, { st: "dazed" }), rage: H => burst(H[0], H[1], H[2], 50, MOVES, { v: 9, s: .2, l: 1, g: -5 }) }),
          ],

          loom_frost: [
            hold2({ mx: -2.2, tx: .8, Rm: 8.8, boss: u => { bow(4.2, { st: "frost", kind_: "wind", k: min(1, u * 1.5), fired: u > .5 }, [lerp(8, 7.6, u), 1.2, 0, -PH]); if (past(.2)) { emitFx("announce", { kind_: "wind" }); sound("dodge", 1, .4); } if (u > .35) frost((u - .35) * 1.4); },
              squash2: q => { bow(4.2, { st: "frost", kind_: "wind", k: 1, fired: true }, [7.6, 1.2, 0, -PH]); frost(1.2 - .5 * q); for (let i = 0; i < 3; i++) particles(-2.2 + rnd(.6), rnd(.6), .2 + rnd(.1), -2, rnd(1), 1, C.moonPin, .22, .5, -2); glow(-2.2, 0, 1, 1.4 + 1.6 * q, [1, .86, .6], .4 * q); },
              shatter: u => { bow(4.2, { st: "dazed" }, [7.6 - 1.2 * u, 1.2 * (1 - u), 0, -PH, "ram2"]); if (past(.12)) { burst(-2, 0, 1, 70, MOVES, { v: 12, s: .24, l: 1, g: -1 }); sound("high_2", .9, 1.4); } } }),
            /* both butt the loom from two sides */
            () => {
              const bx = 3;
              if (S.s.slot_) { const q = S.s.q; bow(bx, { st: "tired" }, [bx + 6 + .5 * q, 0, 0, -PH]); catAt(bx - 6 - .5 * q, 0, 0, PH, { p: { ...S.POSE.test_(1.3 * q), nod: .35 } }); windup(); aura(bx + 6 + .5 * q, 0, -.1, 1.4 + .5 * q, MOVES, .2 + .5 * q); cam2("r", [bx, -13.5 + 2.5 * q, 3.4 - 1.4 * q], [bx, 0, 1.4], 54, { lia: .4, sharpness: .08 }); return; }
              if (S.s.fail2) { bow(bx, { st: "gam" }, [bx + 6.5, 0, 0, -PH]); gold2(-7, 0); flyAtCam(-7, 0); return; }
              const t = S.s.t, w = easeIn(t / .7); if (t < .7) { bow(bx, { st: t > .2 ? "dazed" : "tired" }, [lerp(bx + 6.5, bx + 2.3, t < .2 ? easeIn(t / .2) : 1), 0, 0, -PH, "ram2"]); catAt(lerp(bx - 6.5, bx - 2.3, w), 0, .5 * sin(PI * w), PH, { p: { ...S.POSE.bash, pitch: 1.1, nod: .6 } }); streak2(0, S.m.x, 0, 1, .7, auraColor()); if (S.s.attack_ === 1) { prev2(bx + 1.4, -.3, 1.5, MOVES, 1); sound("heavyImpact", .8, 1.3); } cam2("r", [bx - 3, -10, 1.6], [bx, 0, 1.4], 58, { lia: .2, sharpness: .03 }); slashLine(.6, 1); return; }
              if (S.s.attack_ === 2) { heavyHit(bx, -.8, 1.7, CLOUD, 1.5); quad(3, bx, 0, 1.6, 1, 13, .8, CLOUD, 1); sound("shockwave", 1, 1); burst(bx, 0, 1.6, 60, MOVES, { v: 11, s: .24, l: 1, g: -6 }); }
              const v = out((t - .7) / .8); bow(bx, { st: "stun", z: 2.2 * sin(PI * v), a: -PH + .5 * sin(PI * v) }, [bx + 2.3 + 2 * v, 0, 1.2 * sin(PI * v), -PH]); catAt(bx - 2.3 - 2 * v, 0, 1.2 * sin(PI * v), PH, v < 1 ? { p: S.POSE.soar } : { p: S.POSE.stomp }); cam2("r2", [bx - 1.6 * v, -9.6 - v, 1.0], [bx, 0, 1.8 + sin(PI * v)], 58, { lia: .15, sharpness: .04, tiltAngle: .07 * (1 - v) });
            },
          ],

          loom_branch: [
            /* thread ties the two goats' legs: run circles around the loom, the other follows on the opposite side */
            () => {
              const cx = .6, P = (a, r) => [cx + sin(a) * r, -cos(a) * r], h = a => ang(cos(a), sin(a)), bx = () => ({ st: "branch", kind_: "whirl", k: 1, fired: true });
              const hoop = (a, w, g, r = 5.6) => { const p = P(a, r), o = P(a + PI, r); bow(cx, { ...bx(), a: -PH + .4 * sin(a), branch: { w, g } }, [o[0], o[1], 0, h(a + PI), "ram2"]); return p; };
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / (S.s.beat.enter - .2)) : 1, a = -PH - .5 + .5 * S.s.q, p = hoop(a, u, 0); catAt(p[0], p[1], 0, h(a), { p: S.POSE.test_(1.2 * S.s.q) }); if (S.s.cast && past(.2)) { emitFx("announce", { kind_: "whirl" }); sound("fire", .7, 1.4); } if (!S.s.cast) windup(); cam2("c", [cx - 3, -12.6 + 1.2 * S.s.q, 7.2 - 1.4 * u], [cx, 0, 1.2], 54, { lia: .5, sharpness: .06 }); return; }
              if (S.s.fail2) { const a = -PH, o = P(a + PI, 5.6); bow(cx, { ...bx(), branch: { w: 1, g: 0 } }, [o[0], o[1], 0, h(a + PI)]); gold2(-9, 0, [cx - 5.6, 0, 0]); flyAtCam(-9, 0); return; }
              const t = S.s.t, a = -PH + 2.6 * t + 1.1 * t * t, p = hoop(a, 1, min(8, a + PH), lerp(5.6, 4.4, t / 1.9)); catAt(p[0], p[1], .15 * abs(sin(t * 14)), h(a), { st: "walk", spd: 14 }); streak2(0, p[0], p[1], .8, .8, auraColor()); if (S.s.attack_ === 0) { quad(1, p[0], p[1], .1, .3, 2.4, .4, MOVES, .9, true); sound("fire", .5, 1.6 + .1 * t); } if (S.s.attack_ === 1) { heavyHit(cx, -1.4, 1.8, MOVES, .9); sound("stun", .8, 1.3); } particles(p[0], p[1], .2, rnd(1), rnd(1), 1.4, CLOUD, .28, .5, -4);
              const n = P(a - 1.5, 10.4); cam2("c2", [n[0], n[1], 5.6 - 1.6 * t], [cx, 0, 1.2], 56, { lia: .5, sharpness: 0, tiltAngle: .1 });
            },
            /* the thread is tangled solid: the two butt in from both sides to burst the weave */
            () => {
              const bx = .6, g = 8;
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .35) : 1, q = S.s.q; bow(bx, { st: "dazed", branch: { w: 1, g }, puppet: .5 * u }, [bx + 6 + q, -.2, 0, -PH]); catAt(bx - 6 - q, -.2, 0, PH, { p: { ...S.POSE.test_(1.4 * q), nod: .4 } }); windup(); aura(bx - 6 - q, -.2, -.1, 1.5 + q, auraColor(), .3 + .5 * q); cam2("c3", [bx - 11.4 + q, -3.8, 2.2], [bx + 1, 0, 1.5], 52, { lia: .4, sharpness: .1 }); return; }
              if (S.s.fail2) { bow(bx, { st: "gam", puppet: .2 }, [bx + 7, -.2, 0, -PH]); gold2(-9, 0); flyAtCam(-9, 0); return; }
              const t = S.s.t; if (t < .75) { const w = easeIn(t / .75); bow(bx, { st: "dazed", branch: { w: 1, g }, puppet: .5 }, [lerp(bx + 7, bx + 2.2, w), -.2, sin(PI * w), -PH, "ram2"]); catAt(lerp(bx - 7, bx - 2.2, w), -.2, sin(PI * w), PH, { p: { ...S.POSE.bash, pitch: 1.15, nod: .6 } }); streak2(0, S.m.x, 0, S.m.z + 1, 1, auraColor()); if (S.s.attack_ === 1) prev2(bx - 1.6, -.4, 1.6, MOVES, .9); KK.shutter = .07; slashLine(.8, 1); cam2("c4", [S.m.x - 3.2, -3.4, 1.4], [bx + 1, 0, 1.5], 68, { sharpness: 0, tiltAngle: -.08 }); return; }
              if (S.s.attack_ === 2) { finisher(bx, -1, 1.8, 1.6, CLOUD); sound("shockwave", 1, .8); burst(bx, 0, 1.6, 100, MOVES, { v: 13, s: .24, l: 1.4, g: -5 }); quad(1, bx, 0, .15, 1, 15, .8, MOVES, .9, true); }
              const v = out((t - .75) / 1.4); bow(bx, { st: "dazed", puppet: .5 + .5 * v, a: -PH + 1.2 * sin(t * 10) * (1 - v), z: 1.4 * sin(PI * min(1, v * 1.6)) }, [bx + 2.2 + 3 * v, -.2, 0, -PH]); catAt(bx - 2.2 - 3 * v, -.2, 1.6 * sin(PI * v), PH, v < .9 ? { p: S.POSE.soar, spin: -TAU * ease(v / .9) } : { p: S.POSE.stomp }); if (random() < .5) particles(bx + rnd(3), rnd(3), 3 + rnd(1), rnd(1), rnd(1), -1.4, MOVES, .2, 1.6, -1); cam2("c5", [bx - 1 + 2 * v, -10.4, 2.4 + v], [bx, 0, 1.6], 56, { lia: .3, sharpness: .06 });
            },
          ],
        },

        finale: [
          // 1. the shuttle flings a thread sweeping along the ground: both jump over
          () => {
            const bx = 3, qt = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, sx = lerp(1, -4, qt);
            const boss = () => bow(bx, { st: "branch", kind_: "whirl", k: 1, fired: true, branch: { w: 1, g: 0 } }, false);
            if (S.s.fail2) { missed(() => bow(bx, { st: "gam" }, [bx + 5, 0, 0, -PH]), -8); return; }
            if (S.s.slot_) { boss(); fire(bx + 5.4, 0, 0, -PH); catAt(-4, 0, 0, PH, { p: S.POSE.test_(1.3 * S.s.q) }); beam(sx, -6, .45, sx, 6, .45, .05 + .03 * sin(S.t * 30), MOVES); beam(2 * bx - sx, -6, .45, 2 * bx - sx, 6, .45, .05, MOVES); cast(sx, lerp(6, 0, qt), .5, -PH, false, 1.6); if (S.s.cast && past(.3)) { cry(); sound("sweep", .8, .8); } cam2("a", [-8.2 + S.s.q, -5.6, 1.0 + .5 * (1 - qt)], [0, 0, 1.0], 60, { lia: .4, sharpness: .08, tiltAngle: -.06 * S.s.q }); return; }
            const t = S.s.t, w = clamp(t / 1.0); boss(); fire(bx + 5.4, 0, 2.4 * sin(PI * w), -PH, "ram2"); catAt(-4 + 1.4 * w, 0, 2.6 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar, spin: TAU * ease(w) } : { p: S.POSE.stomp }); beam(-4 - 9 * t, -6, .45, -4 - 9 * t, 6, .45, .08, MOVES); beam(2 * bx + 4 + 9 * t, -6, .45, 2 * bx + 4 + 9 * t, 6, .45, .08, MOVES); if (past(0)) { sound("jump", 1, 1.1); sound("high_2", .7, 1.5); } streak2(0, S.m.x, 0, S.m.z + .5, .6, auraColor()); cam2("a2", [-3.4 + 2 * w, -9.6, 1.0 + w], [bx - 1.4, 0, 1.6 + .6 * sin(PI * w)], 58, { lia: .15, sharpness: .05 });
          },
          // 2. run circles winding thread around the loom, one layer per lap
          () => {
            const p = S.s.cast ? .1 : S.s.slot_ ? S.s.k.pos : S.s.fail2 ? 0 : 1, cx = 1, a = 3.1 * S.t, r = 5.4 - 1.8 * p, P = q => [cx + sin(q) * r, -cos(q) * r], o = P(a), o2 = P(a + PI), h = q => ang(cos(q), sin(q));
            const boss = () => bow(cx, { st: "branch", kind_: "whirl", k: 1, fired: true, branch: { w: 1, g: 1 + 7 * p }, a: -PH + .5 * p * sin(S.t * 12), puppet: .3 * p }, [o2[0], o2[1], 0, h(a + PI), "ram2"]);
            if (S.s.fail2) { missed(() => bow(cx, { st: "gam" }, [cx + 6, 0, 0, -PH]), -8, -3); return; }
            boss(); catAt(o[0], o[1], .2 * abs(sin(S.t * 12)), h(a), { st: "walk", spd: 9 + 7 * p }); streak2(0, o[0], o[1], .8, .4 + .8 * p, auraColor()); if (random() < p) particles(cx + rnd(1.5), rnd(1.5), 3 * random(), rnd(1), rnd(1), 1, MOVES, .16, .9, 0); if (S.s.isHit && past(.02)) sound("fire", .9, 1.7);
            cam2("b", [cx, -11.6 + 2 * p, 9.6 - 3.6 * p], [cx, 0, 1.0], 50, { lia: .5, sharpness: 0, tiltAngle: .08 * p * sin(S.t * 2) });
          },
          // 3. both pull in opposite directions until the thread snaps taut and breaks
          () => {
            const cx = 1, q = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, u = S.s.cast ? ease(S.s.t / 1.2) : 1;
            if (S.s.fail2) { missed(() => bow(cx, { st: "gam" }, [cx + 6, 0, 0, -PH]), -8); return; }
            const thread = (x0, x1) => { for (const x of [x0, x1]) beam(cx, 0, 1.4, x, 0, .7, .04 + .1 * q + .02 * sin(S.t * 40) * q, q > .7 ? C.coral : MOVES); };
            if (S.s.slot_) { const far_ = lerp(3.6, 5.6, u) + .9 * q; bow(cx, { st: "dazed", branch: { w: 1, g: 8 }, puppet: .3 + .3 * q, a: -PH + .1 * sin(S.t * 24) * q }, [cx + far_, .05 * sin(S.t * 30) * q, 0, PH]); catAt(cx - far_, 0, 0, -PH, { p: { ...S.POSE.test_(1), pitch: .2 - .3 * q, puff: 1 + q } }); thread(cx - far_, cx + far_); aura(cx - far_, 0, -.1, 1.2 + q, auraColor(), .3 + .6 * q); if (S.s.k.held) { risingBits(cx - far_, 0, 1, auraColor(), 2); risingBits(cx + far_, 0, 1, MOVES, 2); ORANGE.sh = max(ORANGE.sh, .2 * q); } cam2("c", [cx - .4, -13.8 + 3 * q, 3.0 - 1.4 * q], [cx, 0, 1.4], 56 - 5 * q, { lia: .5, sharpness: 0, tiltAngle: .03 * sin(S.t * 26) * q }); return; }
            const t = S.s.t, w = out(t / .9), far_ = 6.5 + 1.6 * w; if (past(.02)) { sound("high_2", 1, 1.9); flash.a = max(flash.a, .14); burst(cx, 0, 1.4, 70, MOVES, { v: 12, s: .2, l: 1.1, g: -4 }); } bow(cx, { st: "stun", puppet: .6 + .4 * w, a: -PH + 6 * (1 - w) }, [cx + far_, 0, 1.2 * sin(PI * w), PH]); catAt(cx - far_, 0, 1.2 * sin(PI * w), -PH, w < 1 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); cam2("c2", [cx - 1.6, -12.4, 2.0], [cx, 0, 1.6], 58, { lia: .3, sharpness: .06 });
          },
          // 4. turn back and butt from both ends; the loom is stuck in the tangle, she sits untangling and then brushes both goats
          () => {
            const bx = 1.6;
            if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .6) : 1, q = S.s.q, far_ = lerp(8, 6, u) + 1.2 * q; bow(bx, { st: "dazed", puppet: 1 }, [bx + far_, 0, 0, -PH]); catAt(bx - far_, 0, 0, PH, { p: { ...S.POSE.test_(1.5 * q), nod: .45 } }); windup(); aura(bx - far_, 0, -.1, 1.5 + q, auraColor(), .4 + .5 * q); aura(bx + far_, 0, -.1, 1.5 + q, MOVES, .4 + .5 * q); cam2("d", [bx, -15 + 3 * q, 4.6 - 2.4 * q], [bx, 0, 1.3], 52 - 4 * q, { lia: .5, sharpness: .1 }); return; }
            if (S.s.fail2) { missed(() => bow(bx, { st: "gam" }, [bx + 7, 0, 0, -PH]), -9); return; }
            const t = S.s.t;
            if (t < .34) { const w = easeIn(t / .34); bow(bx, { st: "dazed", puppet: 1 }, [lerp(bx + 7.2, bx + 2.2, w), 0, .4 * sin(PI * w), -PH, "ram2"]); catAt(lerp(bx - 7.2, bx - 2.2, w), 0, .4 * sin(PI * w), PH, { p: { ...S.POSE.bash, pitch: 1.2, nod: .7 } }); streak2(0, S.m.x, 0, 1, 1.1, auraColor()); slashLine(1, 1); KK.shutter = .1; cam2("e", [bx - 1, -9, 1.2], [bx, 0, 1.3], 66, { sharpness: 0, tiltAngle: .06 }); return; }
            if (t < 2.4) { if (past(.36)) { finisher(bx, -1, 1.7, 1.8, CLOUD); sound("shockwave", 1, .7); burst(bx, 0, 1.8, 90, MOVES, { v: 12, s: .26, l: 1.6, g: -4 }); } const w = out((t - .34) / 1.6); bow(bx, { st: "stun", puppet: 1, z: 3 * sin(PI * span_(t, .34, 1.3)), a: -PH + TAU * ease(span_(t, .34, 1.6)) }, [bx + 2.2 + 2.2 * w, 0, sin(PI * min(1, w * 1.4)), -PH]); catAt(bx - 2.2 - 2.2 * w, 0, sin(PI * min(1, w * 1.4)), PH, w < .6 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); if (past(1.3)) { sound("stoneImpact", 1, .9); burst(bx, 0, .3, 40, CLOUD, { v: 8, s: .4, l: .9, g: -8 }); ORANGE.sh = max(ORANGE.sh, .8); } cam2("f", [bx - 3.4, -10, 1.4], [bx, 0, 1.6 + 2 * sin(PI * span_(t, .34, 1.3))], 58, { lia: .2, sharpness: .04, tiltAngle: -.07 * (1 - w) }); return; }
            const v = t - 2.4, darkness = ease(span_(v, .6, 2.4)), bristly = v > 3.2;
            const px = lerp(bx - 4.4, bx - 2.4, darkness), k2 = lerp(bx + 4.4, bx - 1.9, ease(span_(v, 1.0, 3.0))), k2y = -1.9 * sin(PI * .5 * span_(v, 1.0, 3.0));
            bow(bx, { st: "still", puppet: 1 - .7 * ease(span_(v, 1.2, 6.5)) }, [k2, k2y, 0, v < 3.0 ? -PH + .5 : -.3, v > 1.0 && v < 3.0 ? "ram2" : "assemble"]);
            S.b.arm = bristly ? [1.5 + .4 * sin(v * 5), 1.3] : null; S.b.bowHead = bristly ? .2 : 0;
            catAt(px, -.9, 0, v < 2.4 ? PH : lerp(PH, .35, ease(span_(v, 2.4, 3.2))), darkness > 0 && darkness < 1 ? { st: "walk", spd: 2.5 } : { p: { ...S.POSE.kneel, eye: bristly ? .4 : 1, nod: bristly ? .1 : -.1 } });
            if (bristly && random() < .5) { particles(px + rnd(.6), -.9 + rnd(.4), 1.2 + rnd(.3), rnd(.6) + .5, -.3, .2, FUR, .12, 2.4, -.5); particles(k2 + rnd(.6), k2y + rnd(.4), 1.0 + rnd(.3), rnd(.6) - .5, -.3, .2, LAMPS, .12, 2.4, -.5); }
            if (bristly && random() < .25) particles(bx - 2.2 + rnd(.6), -1.6 + rnd(.4), .15, 0, 0, 0, random() < .5 ? FUR : LAMPS, .14, 3, 0);
            for (const e of [6.0, 6.7, 7.4]) if (past(e)) sound("sweep", .2, 1.6); if (past(8.6)) { sound("lotusBurst3", .6, .8); burst(bx - 2.1, -1.2, .6, 24, CLOUD, { v: 3, s: .2, l: 1.6, g: -.5 }); }
            if (v < 2.6) cam2("g", [bx - 2.6, -10.4 + v, 2.6], [bx, 0, 1.4], 54, { lia: .7, sharpness: .12 }); else if (v < 5.6) cam2("h", [bx - 5.0 + .25 * v, -5.6, 1.9], [bx - 1.2, -.6, 1.5], 48, { lia: 1, sharpness: .35 }); else orbitCam("i", [bx - 2.1, -1.2, .9], .35 - .12 * (v - 5.6), 4.8 + .35 * (v - 5.6), 1.6 + .25 * (v - 5.6), 48, { lia: 1, sharpness: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ Heaven's Envoy
     stamp the seal → step correctly → unroll the decree → watch drum → demand to cross the bridge. He strikes evenly like counting beats. Trick: block one end of the bridge, the other goat blocks the other.
     Finisher: parry on the three counted beats, push him back to mid-bridge, one goat at each end; he folds the decree, asks one question, writes in his book. */
  R.addFoe("envoy", {
    timer: { R: .9, H: 1.55, Z: 0, X: 2.0, M: 2.5, far_: 4.6, aura: 2.2, nz: 1.9, cast: "shine" },
    hoi: [
      { id: "envoy_rooster2", phase: 1, color_: .16, beat2: [DODGE(1.6, "LÁCH DẤU!"), DODGE(.2, "LÁCH NỮA!"), J("HÚC TAY ẤN!", .4, .9, 2.0, [[.2, 1, 1], [.55, 1, 1], [1.0, 4, 2]], { missCost: .2 })] },
      { id: "envoy_hooks", phase: 1, color_: .17, beat2: [PARRY(1.5), PARRY(.3), PARRY(.3), CHAPTERS("GỌI DÊ!")] },
      { id: "envoy_decree", phase: 2, color_: .17, beat2: [JUMP(1.6), J("LAO DỌC TỜ LỆNH!", .5, .95, 2.4, [...rain(.35, 5, .2), [1.55, 5, 2]], { missCost: .25 })] },
      { id: "envoy_indoors", phase: 2, color_: .16, beat2: [JUMP(1.7), JUMP(.2), JUMP(.2), K("HÚC KẸP!", .3, .95, 2.2, [[.55, 5, 2]], { missCost: .2 })] },
      { id: "envoy_past", phase: 3, color_: .19, beat2: [J("CHẶN ĐẦU CẦU!", 2.2, 1.0, 1.7, [[.6, 2, 1]], { missCost: .2 }), COUNTER(.2), K("HÚC TRẢ LỆNH!", .4, .95, 2.8, [[.3, 2, 1], [.8, 6, 2]], { contact: [[0, .26, .5]], missCost: .2 })] },
    ],
    finale: [CK("J", "GẠT MỘT!", 2.2, .9, .55, [[.04, 1, 1]]), CK("J", "GẠT HAI!", .2, .75, .55, [[.04, 1, 1]]), CK("L", "NHẢY BA!", .2, .75, 1.0, [[.1, 1, 1]]), ATTACKS("J", "ĐẨY VỀ GIỮA CẦU!", .7, 1.0, [[.1, 1, 2]]), CK("K", "ĐỨNG HAI ĐẦU!", .7, 1.0, 9.8, [[.3, 3, 2]], { contact: [[0, .26, .5]] })],
    en: { "LÁCH DẤU!": "DODGE THE SEAL!", "LÁCH NỮA!": "DODGE AGAIN!", "HÚC TAY ẤN!": "BUTT THE SEAL HAND!", "GỌI DÊ!": "CALL THE GOAT!", "LAO DỌC TỜ LỆNH!": "CHARGE UP THE SCROLL!", "HÚC KẸP!": "PINCER BUTT!", "CHẶN ĐẦU CẦU!": "BLOCK THE BRIDGE!", "HÚC TRẢ LỆNH!": "BUTT THE ORDER BACK!", "GẠT MỘT!": "PARRY ONE!", "GẠT HAI!": "PARRY TWO!", "NHẢY BA!": "HOP THREE!", "ĐẨY VỀ GIỮA CẦU!": "PUSH HIM TO MID-BRIDGE!", "ĐỨNG HAI ĐẦU!": "ONE AT EACH END!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, parry, hold2, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const LACQUER2 = [1, .24, .18], PAPER = [.98, .92, .76], INK = [.22, .16, .18], GOLD2 = [1, .80, .44];
      const fire = (x, y, z = 0, a = -PH, st = "assemble") => { const d = S.m.otherGoat2; if (d) Object.assign(d, { x, y, z, a, st }); };
      /** the envoy; gap: fold the decree. k2: where the other goat stands; if omitted it stands behind him */
      const gloss = (x, o = {}, k2) => { slam(x, { ...o, b: { gap: o.gap || 0, arm: o.arm, bowHead: o.bowHead } }); if (k2 === undefined) fire(x + 3.2, .8, 0, -PH); else if (k2) fire(...k2); };
      /** red seal print pressed into the stone; w: how far the seal has fallen */
      const rooster2 = (x, y, w, skin = 0) => { const k = 2.6; quad(1, x, y, .1, k * (.3 + .7 * w), k * (.3 + .7 * w) + .5, .06, LACQUER2, .4 + .5 * w, true); if (skin) { quad(1, x, y, .1, k, k * 1.5, .5, LACQUER2, .8, true); return; } const z = 12 * (1 - w * w) + .6; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(x + i * .8, y + j * .8, z, x + i * .8, y + j * .8, z + 1.2, .2, LACQUER2); beam(x - .8, y - .8, z, x + .8, y - .8, z, .12, GOLD2); beam(x - .8, y + .8, z, x + .8, y + .8, z, .12, GOLD2); glow(x, y, z + .5, 2.2, LACQUER2, .5); };
      const popHead = (x, y) => { heavyHit(x, y, .8, LACQUER2, .9); burst(x, y, .3, 30, LACQUER2, { v: 9, up: 1.6, s: .26, l: .7, g: -10 }); sound("stoneImpact", 1, .9); };
      /** decree unrolled along the bridge from x0 to x1 */
      const to = (x0, x1, k = 1) => { for (const y of [-.7, .7]) beam(x0, y, .07, x1, y, .07, .07 * k, PAPER); beam(x0, 0, .05, x1, 0, .05, .5 * k, PAPER); for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, (i + .5) / 14); beam(x, -.45 + .2 * sin(i * 3), .1, x, .4 - .2 * sin(i * 5), .1, .05 * k, INK); } };
      /** two light pillars marking the bridge ends */
      const bridgeHead = (q, k, tangled) => S.A.h.push({ id: 90 + q, k: "sealed", x: 0, y: q * 11, r: 3.4, t: k, T: 1, tangled, ball2: true, by: true });

      const matte = { darkness: (x, u) => { gloss(x, { st: "hooks", kind_: "charge", k: u }); if (random() < .2) sound("stomp", .2, 1.4); }, firefly: (x, i, k, f) => gloss(x, { st: "hooks", kind_: i === 2 ? "bash" : "charge", k, fired: f, a: -PH + (i === 1 ? .2 : -.2) * (f ? 1 : 0) }), rage: i => { emitFx("out_", { kind_: "charge" }); sound("indoors", .9, 1 + .1 * i); splash(.4, 0, 1.2); } };

      const headRing = i => dodge(i ? "pullBack" : "landscape", {
        xm: -3.6, far_: 2.6,
        cam2: u => cam2("s" + i, i ? [-1.4, -9.2, 6.0 - u] : [-9.4 + u, -5.0, 2.0], [-1.6, 0, 1.6], 58, { sharpness: .05, tiltAngle: i ? -.05 : .06 }),
        cast: u => { gloss(3.4, { st: "rooster2", kind_: "bash", k: u }); rooster2(-3.6, 0, .5 * u); if (past(.1)) { if (!i) emitFx("announce", { kind_: "bash" }); sound("indoors", .7, i ? 1.3 : 1); } },
        darkness: q => { gloss(3.4, { st: "rooster2", kind_: "bash", k: 1, fired: q > .9 }); rooster2(-3.6, 0, .5 + .5 * q); },
        past: T => { gloss(3.4, { st: "rooster2", kind_: "bash", k: 1, fired: true }); if (T < .6) rooster2(-3.6, 0, 1, 1); if (past(0)) { emitFx("out_", { kind_: "bash" }); popHead(-3.6, 0); } },
      });

      return {
        out_: w => { const u = clamp(w / 1.8), x = lerp(9, 4.4, u), beat2 = Math.floor(w / .45); gloss(x, { st: w > 1.8 ? "gam" : "resting", z: u < 1 ? .25 * abs(sin(w * PI / .45)) : 0, arm: w > 1.9 ? [1.6, 1.4] : null }, [-9, 4, 0, PH]); to(x - .6, x - .6 - 4 * ease(span_(w, 1.7, 2.3)), ease(span_(w, 1.7, 1.9))); if (w < 1.8 && Math.floor((w - .017) / .45) !== beat2) { sound("indoors", .5, beat2 % 2 ? 1.2 : 1); splash(x, 0, .6); } if (past(4.0)) { sound("appear", .6, .7); burst(x - 1, 0, 2.4, 20, PAPER, { v: 4, s: .2, l: 1.2, g: -3 }); } },

        hoi: {
          envoy_rooster2: [
            headRing(0), headRing(1),
            /* slash the hand holding the seal: it flies off and stamps back onto him */
            () => {
              const bx = 2.6;
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .4) : 1; gloss(bx, { st: "tired", arm: [2.6, .2] }); catAt(lerp(-3.6, -1.4, u), 0, 0, PH, { p: { ...S.POSE.test_(1.2 * S.s.q), nod: .3 } }); windup(); glow(bx - .5, -.5, 2.8, .6 + 1.2 * S.s.q, LACQUER2, .7); cam2("s2", [-4.2 + .5 * S.s.q, -3.2, .6], [bx - .4, 0, 2.2], 56 - 6 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: .05 }); return; }
              if (S.s.fail2) { gloss(bx, { st: "gam" }); gold2(-6.6, 0); flyAtCam(-6.6, 0); return; }
              const t = S.s.t; if (t < 1.0) { const i = t < .4 ? 0 : 1; gloss(bx + .3 * i, { st: "dazed", arm: [2.4 - i, .3 + i] }); catAt(bx - 1.3 - .7 * abs(sin(t * 8)), (i ? .4 : -.4), .8 * abs(sin(t * 8)), PH, { p: { ...S.POSE.bash, pitch: .9, nod: .5 } }); if (S.s.attack_ === 1) { prev2(bx - .7, -.4, 1.8 + .6 * i, GOLD2, 1); sound("heavyImpact", .7, 1.2 + .2 * i); } cam2("s3", [bx - 3.4, -4.4, 1.8], [bx - .4, 0, 1.7], 52, { lia: .15, sharpness: .1, tiltAngle: i ? -.07 : .07 }); return; }
              if (S.s.attack_ === 2) { heavyHit(bx - .6, -.6, 2.2, LACQUER2, 1.3); sound("indoors", 1, .7); }
              const w = out((t - 1.0) / .8); gloss(bx + 2.4 * w, { st: "stun", z: 1.2 * sin(PI * w), arm: [3, 2.6] }); if (w < .95) rooster2(bx + 2.4 * w, 0, w); else if (past(1.77)) popHead(bx + 2.4, 0); catAt(bx - 1.6 - 1.8 * w, 0, 1.3 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); cam2("s4", [-4.8, -6.4, 1.2], [bx + 1, 0, 2.2], 62, { lia: .2, sharpness: .05 });
            },
          ],

          envoy_hooks: [parry(0, matte), parry(1, matte), parry(2, matte), bell({ slot_: x => gloss(x, { st: "dazed" }), rage: H => burst(H[0], H[1], H[2], 40, PAPER, { v: 8, s: .3, l: 1.2, g: -5 }) })],

          envoy_decree: [
            dodge("jump", {
              cam2: u => cam2("l", [-6.2, -.8, 6.8 - 1.8 * u], [1, 0, .8], 62, { sharpness: .04, tiltAngle: .04 }),
              cast: u => { gloss(4.4, { st: "decree", kind_: "sharpness", k: u, arm: [1.4, 1.4] }); to(3.4, lerp(3.4, -1, u), u); if (past(.15)) { emitFx("announce", { kind_: "sharpness" }); sound("sweep", .7, 1.3); } },
              darkness: q => { gloss(4.4, { st: "decree", kind_: "sharpness", k: 1, arm: [1.4, 1.4] }); to(3.4, lerp(-1, -6, q)); const x = lerp(3, -4, q); quad(1, x, 0, .2, 1, 2.6, .1, LACQUER2, .9, true); beam(x, -1, .2, x, 1, .2, .12, LACQUER2); },
              past: T => { gloss(4.4, { st: "decree", kind_: "sharpness", k: 1, fired: true }); to(3.4, -6 - 6 * T, max(0, 1 - T)); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); for (let i = 0; i < 7; i++) splash(2 - i * 1.3, rnd(.6), .9); sound("high_2", .9, 1.3); } } }),
            /* kick off the decree and charge back, letters scattering behind the hooves */
            () => {
              const bx = 3.8;
              if (S.s.slot_) { gloss(bx, { st: "decree", kind_: "sharpness", k: 1, fired: true, arm: [1.5, 1.3] }); to(bx - 1, -5.6); catAt(-6, 0, 0, PH, { p: { ...S.POSE.test_(1.3 * S.s.q), nod: .4 } }); windup(); cam2("l2", [-9.4 + .8 * S.s.q, -1.4, 1.2], [bx, 0, 1.6], 56 - 8 * S.s.q, { lia: .4, sharpness: .1 }); return; }
              if (S.s.fail2) { gloss(bx, { st: "gam" }); if (S.s.t < .4) to(bx - 1, -5.6, 1 - S.s.t * 2); gold2(-9, 0); flyAtCam(-9, 0); return; }
              const t = S.s.t; if (t < 1.55) { const x = lerp(-6, bx - 1.5, (t / 1.55) ** 1.5); gloss(bx, { st: "decree", kind_: "sharpness", k: 1, fired: true, arm: [1.5, 1.3] }); to(bx - 1, x); catAt(x, .25 * sin(t * 16), .25 * abs(sin(t * 12)), PH, { st: "walk", spd: 14 }); streak2(0, x, 0, .9, .8, auraColor()); if (S.s.attack_ === 0) { burst(x, 0, .3, 14, PAPER, { v: 8, up: 1.8, s: .34, l: .9, g: -8 }); sound("sweep", .5, 1.7); } slashLine(.5, 1); cam2("l3", [x - 3.4, -2.6 - t, 1.0 + .5 * t], [x + 3, 0, 1.2], 70, { lia: .12, sharpness: 0, tiltAngle: -.07 }); return; }
              if (S.s.attack_ === 2) { heavyHit(bx - .7, -.5, 1.6, GOLD2, 1.4); quad(3, bx, 0, 1.8, 1, 11, .7, GOLD2, 1); sound("shockwave", .9, 1.1); }
              const w = out((t - 1.55) / .8); gloss(bx + 2.8 * w, { st: "stun", z: 1.8 * sin(PI * w), arm: [2.8, 2.4] }); for (let i = 0; i < 3; i++) particles(bx + rnd(3), rnd(2), 2 + rnd(2), rnd(2), rnd(2), 1, PAPER, .3, 1.4, -3); catAt(bx - 1.5 - w, 0, 1.6 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar } : { p: S.POSE.stomp }); cam2("l4", [-1.4, -8.4, 1.4], [bx + .6, 0, 2.0], 60, { lia: .2, sharpness: .05 });
            },
          ],

          envoy_indoors: [
            ...[0, 1, 2].map(i => dodge("jump", {
              xm: -4.4 + 1.1 * i,
              cam2: u => orbitCam("g" + i, [.6, 0, 1.4], -1.2 + .55 * i, 9.4 - i, 3.0 - .8 * i, 56, { sharpness: .05, tiltAngle: (i - 1) * .06 }),
              cast: u => { gloss(3.6 - .4 * i, { st: "indoors", kind_: "wavePh", k: u, arm: [2.4, 2.4] }); if (past(.1)) sound("indoors", .8, 1.1 - .1 * i); },
              darkness: q => { const x = 3.6 - .4 * i; gloss(x, { st: "indoors", kind_: "wavePh", k: 1, arm: [1.0, 1.0] }); wavePh(x, 0, lerp(.6, x + 4.4 - 1.1 * i, q)); },
              past: T => { const x = 3.6 - .4 * i; gloss(x, { st: "indoors", kind_: "wavePh", k: 1, fired: true, arm: [2.4 * min(1, T * 2), 2.4 * min(1, T * 2)] }); wavePh(x, 0, x + 4.4 - 1.1 * i + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("indoors", 1, .85 + .15 * i); } },
            })),
            bell({ slot_: x => gloss(x, { st: "tired" }, [x + 4, 0, 0, -PH]), rage: H => { fire(H[0] + 1.4, 0, 0, -PH, "ram2"); sound("heavyImpact", 1, .8); } }),
          ],

          envoy_past: [
            /* he demands to cross: this goat dashes to block the south end, the other blocks the north */
            () => {
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / (S.s.beat.enter - .3)) : 1, q = S.s.q; gloss(0, { st: "past", kind_: "toward", k: 1, a: 0, y: lerp(3, -1.2, q), arm: [1.5, .4], z: .12 * abs(sin(S.t * 8)) }, [2.6, lerp(.5, 2, q), 0, 0]); catAt(-2.8, -2, 0, 0, { p: S.POSE.test_(1.2 * q) }); bridgeHead(-1, .4 * u + .5 * q, true); bridgeHead(1, .4 * u, false); if (S.s.cast && past(.3)) { emitFx("announce", { kind_: "toward" }); sound("warning", .6, .8); } cam2("q", [-13.5 + 2.5 * u, -14 + 2 * q, 8.6 - 1.6 * q], [0, -2, 1.0], 56, { lia: .6, sharpness: .06 }); return; }
              if (S.s.fail2) { gloss(0, { st: "gam", a: 0, y: -1.2 - 4 * min(1, S.s.t) }, [2.6, 2, 0, 0]); gold2(-7, -8); flyAtCam(-7, -8); return; }
              const t = S.s.t, w = out(t / .7); bridgeHead(-1, 1, true); bridgeHead(1, 1, true); gloss(0, { st: t > .8 ? "tired" : "past", kind_: "toward", k: 1, a: 0, y: -1.2 + 1.2 * ease(span_(t, .7, 1.4)), arm: [1.5, .4] }, [2.6 * (1 - w), lerp(2, 10.5, w), 1.2 * sin(PI * w), 0, "ram2"]); catAt(-2.8 * (1 - w), lerp(-2, -10.5, w), 1.2 * sin(PI * w), 0, w < 1 ? { p: S.POSE.soar } : { p: { ...S.POSE.kneel, eye: 1, nod: -.1 } }); streak2(0, S.m.x, S.m.y, S.m.z + .6, .8, auraColor()); if (S.s.attack_ === 1) { quad(1, 0, -10.5, .15, .5, 8, .7, C.gold, .9, true); column(0, -10.5, 1.8, 6, .8); sound("shockwave", .8, .9); } cam2("q2", [-15, -11.4, 6.0], [0, -1.4, 1.4], 58, { lia: .25, sharpness: .05 });
            },
            returnShot(1, { rooster2: (x, u) => gloss(x, { st: "decree", kind_: "sharpness", k: u, arm: [2.2, 1.0] }), throwAttack: x => gloss(x, { st: "decree", kind_: "sharpness", k: 1, fired: true, arm: [1.0, 1.0] }), rage: () => { emitFx("out_", { kind_: "sharpness" }); sound("sweep", .8, 1.5); } }),
            /* the two press from both ends, he is flung up mid-bridge */
            () => {
              const bx = .6;
              if (S.s.slot_) { const q = S.s.q; gloss(bx, { st: "dazed" }, [bx + 6 + q, 0, 0, -PH]); catAt(bx - 6 - q, 0, 0, PH, { p: { ...S.POSE.test_(1.4 * q), nod: .45 } }); windup(); cam2("q3", [bx + .5, -14 + 2 * q, 5.4 - 2.4 * q], [bx, 0, 1.6], 52, { lia: .5, sharpness: .1 }); return; }
              if (S.s.fail2) { gloss(bx, { st: "gam" }, [bx + 7, 0, 0, -PH]); gold2(-8, 0); flyAtCam(-8, 0); return; }
              const t = S.s.t; if (t < .8) { const w = easeIn(t / .8), x = lerp(7, 1.5, w); gloss(bx, { st: "dazed", arm: [1.8, 1.8] }, [bx + x, 0, sin(PI * w), -PH, "ram2"]); catAt(bx - x, 0, sin(PI * w), PH, { p: { ...S.POSE.bash, pitch: 1.15, nod: .65 } }); streak2(0, S.m.x, 0, S.m.z + 1, .9, auraColor()); if (S.s.attack_ === 1) prev2(bx + .9, -.3, 1.5, GOLD2, .9); slashLine(.8, 1); cam2("q4", [bx - 1.2, -10, 1.8 - w], [bx, 0, 1.6], 62, { sharpness: 0 }); return; }
              if (S.s.attack_ === 2) { finisher(bx, -.8, 1.8, 1.6, GOLD2); sound("shockwave", 1, .9); sound("indoors", 1, .6); }
              const v = out((t - .8) / 1.4); gloss(bx, { st: "stun", z: 5.6 * sin(PI * v), a: -PH + TAU * 2 * ease(v), arm: [3, 3], gap: 0 }, [bx + 1.5 + 2.6 * v, 0, 1.4 * sin(PI * min(1, v * 1.5)), -PH]); catAt(bx - 1.5 - 2.6 * v, 0, 1.4 * sin(PI * min(1, v * 1.5)), PH, v < .65 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); for (let i = 0; i < 3; i++) particles(bx + rnd(3), rnd(2), 3 + rnd(3), rnd(3), rnd(3), 0, PAPER, .3, 1.6, -4); cam2("q5", [bx - 4, -9.6, 1.0], [bx, 0, 1.8 + 3.6 * sin(PI * v)], 62, { lia: .2, sharpness: .03, tiltAngle: .09 * sin(PI * v) });
            },
          ],
        },

        finale: [
          // 1. 2. parry on two counted beats: seal from the left, then from the right
          ...[0, 1].map(i => () => {
            const c = i ? 1 : -1, bx = 1.6, boss = o => gloss(bx, { st: "hooks", kind_: "charge", ...o }, [9, 1, 0, -PH]);
            if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / S.s.beat.enter) : 1, q = S.s.q; boss({ k: u, arm: i ? [.6, 1 + 1.8 * u] : [1 + 1.8 * u, .6] }); catAt(-1.2, 0, 0, PH, { p: S.POSE.test_(.4 + .8 * q) }); if (S.s.cast && past(max(.05, S.s.beat.enter - .2))) sound("indoors", .8, 1 + .2 * i); if (!i && S.s.cast) { cam2("a", [-5.6 + 2 * u, -7.6, 3.4 - 1.6 * u], [.4, 0, 1.8], 54, { sharpness: .1 }); return; } cam2("a" + i, [-3.4, c * 4.2 - 1.6, 1.5 - .5 * i], [.6, 0, 1.7], 52, { lia: .2, sharpness: .1, tiltAngle: .07 * c }); return; }
            if (S.s.fail2) { missed(() => boss({ st: "gam" }), -6); return; }
            boss({ k: 1, fired: true, arm: i ? [.4, .3] : [.3, .4], a: -PH + .25 * c }); catAt(-.9, .3 * c, .4 * sin(PI * S.s.u), PH, { p: { ...S.POSE.swing, roll: .5 * c, pitch: -.2 } }); const e = [.2, -.4, 1.8]; if (S.s.attack_ === 1) { prev2(...e, C.cream, 1.3); slash(...e, 1.8, i ? .5 : PI - .5, GOLD2, -c); sound("heavyImpact", .8, 1.1 + .25 * i); burst(...e, 20, LACQUER2, { v: 9, s: .18, l: .5 }); } cam2("a" + i + "b", [-3.0, c * 4.2 - 1.6, 1.4 - .4 * i], [.6, 0, 1.7], 50, { lia: .12, sharpness: .08, tiltAngle: .1 * c });
          }),
          // 3. third beat: the seal slams straight down, jump over his head
          () => {
            const bx = 1.6;
            if (S.s.slot_) { gloss(bx, { st: "rooster2", kind_: "bash", k: 1 }, [9, 1, 0, -PH]); rooster2(-1.2, 0, .3 + .65 * S.s.q); catAt(-1.2, 0, 0, PH, { p: S.POSE.test_(1.3 * S.s.q) }); cam2("b", [-4.6, -4.4, .5], [-.4, 0, 2.6 - S.s.q], 62, { lia: .2, sharpness: .08, tiltAngle: -.06 }); return; }
            if (S.s.fail2) { missed(() => { gloss(bx, { st: "gam" }, [9, 1, 0, -PH]); }, -6); return; }
            const t = S.s.t, w = clamp(t / .9); gloss(bx, { st: "rooster2", kind_: "bash", k: 1, fired: true, a: lerp(-PH, PH, ease(span_(t, .4, 1))) }, [9, 1, 0, -PH]); if (t < .5) rooster2(-1.2, 0, 1, 1); if (past(.05)) popHead(-1.2, 0); catAt(lerp(-1.2, 4.8, w), 0, 4.2 * sin(PI * w), PH, w < 1 ? { p: S.POSE.soar, spin: TAU * ease(w) } : { p: S.POSE.stomp }); streak2(0, S.m.x, 0, S.m.z + .6, .5, auraColor()); cam2("b2", [1.6, -8.4, 1.2], [1.6, 0, 1.8 + 1.6 * sin(PI * w)], 60, { lia: .1, sharpness: .04 });
          },
          // 4. push him step by step back to mid-bridge while he resists
          () => {
            const p = S.s.cast ? .2 : S.s.slot_ ? S.s.k.pos : S.s.fail2 ? 0 : 1, x = lerp(3.4, -.4, p), shake2 = .06 * sin(S.t * 40);
            const boss = () => gloss(x, { st: "dazed", a: PH, arm: [1.7, 1.7] }, [-7, 1.6, 0, PH]);
            if (S.s.fail2) { missed(() => gloss(4, { st: "gam", a: PH }, [-7, 1.6, 0, PH]), 8, -1); return; }
            boss(); const mx = x + 1.5; catAt(mx + shake2, 0, 0, -PH, { st: "walk", spd: 2 + 8 * p, p: { ...S.POSE.test_(1), nod: .6, pitch: .9 } }); if (random() < .4 + p * .5) particles(mx + .6, rnd(.6), .1, 4 * p, rnd(1), 1 + random(), [.93, .80, .70], .34, .6, -4); if (S.s.slot_) { aura(mx, 0, -.1, 1.3 + p, auraColor(), .3 + .6 * p); if (random() < .3) sound("stomp", .15, 1.3); } if (S.s.isHit && past(.02)) { heavyHit(x + .7, -.4, 1.5, GOLD2, .9); sound("stoneImpact", .9, 1.1); }
            cam2("c", [x + 2.6 - p, -6.2 + 1.2 * p, 1.0 + p * .4], [x + .6, 0, 1.6], 56, { lia: .25, sharpness: .08, tiltAngle: .06 * p });
          },
          // 5. one goat per bridge end; he folds the decree, asks a question, hears the answer and writes it down
          () => {
            const K2 = (y, z, st) => [0, y, z, 0, st];
            if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / .5) : 1; gloss(0, { st: "dazed", a: 0, arm: [1.6, 1.4] }, K2(lerp(2.4, 3.2, S.s.q), 0, "assemble")); catAt(0, -lerp(2.4, 3.2, S.s.q) * u, 0, 0, { p: { ...S.POSE.test_(1.4 * S.s.q) } }); windup(); bridgeHead(-1, .3 * u + .5 * S.s.q, true); bridgeHead(1, .3 * u + .5 * S.s.q, true); cam2("d", [-8.6 + S.s.q, -5.2, 3.0], [0, 0, 1.6], 56, { lia: .4, sharpness: .1, tiltAngle: -.04 }); return; }
            if (S.s.fail2) { missed(() => gloss(0, { st: "gam", a: 0 }, K2(5, 0, "assemble")), -7, -3); return; }
            const t = S.s.t; bridgeHead(-1, max(0, 1 - span_(t, 3, 4)), true); bridgeHead(1, max(0, 1 - span_(t, 3, 4)), true);
            if (t < 1.5) { const w = out(t / 1.0), y = lerp(3.2, 11, w); gloss(0, { st: "stun", a: 0, arm: [2.6, 2.6], z: 1.4 * sin(PI * min(1, w * 1.4)) }, K2(y, 2.6 * sin(PI * w), "ram2")); catAt(0, -y, 2.6 * sin(PI * w), 0, w < 1 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); streak2(0, S.m.x, S.m.y, S.m.z + .6, .9, auraColor()); if (S.s.attack_ === 2) { heavyHit(0, -.6, 1.6, GOLD2, 1.3); quad(3, 0, 0, 1.6, 1, 14, .8, GOLD2, 1); sound("shockwave", 1, .8); } if (past(1.0)) { for (const q of [-1, 1]) { quad(1, 0, q * 11, .15, .5, 7, .6, C.gold, .9, true); column(0, q * 11, 1.6, 5, .8); } sound("indoors", 1, .8); } cam2("e", [-13, -8, 6.4 - 1.4 * w], [0, 0, 1.2], 56, { lia: .15, sharpness: .04 }); return; }
            const v = t - 1.5, gap = ease(span_(v, .8, 2.6)), hoi = v > 3.0, pinned2 = v > 6.2;
            gloss(0, { st: "still", a: pinned2 ? -.4 : 0, gap, arm: pinned2 ? [1.5, 1.2 + .25 * sin(v * 11) * (v < 7.6 ? 1 : 0)] : [1.3, gap < 1 ? 1.3 : .3], bowHead: pinned2 ? .35 : hoi ? .1 : 0 }, K2(9.8, 0, "assemble"));
            const drawCmd = ease(span_(v, 0, 1.2)); catAt(0, lerp(-11, -3.4, drawCmd), 0, 0, drawCmd > 0 && drawCmd < 1 ? { st: "walk", spd: 4 } : { p: { ...S.POSE.kneel, eye: 1, nod: v > 4.4 && v < 5.6 ? .18 : -.15 } });
            if (past(2.4)) sound("sweep", .5, .8); if (past(4.6)) sound("appear", .5, .9); if (past(6.1)) sound("appear", .3, .5); if (pinned2 && v < 7.6 && random() < .35) particles(-.4 + rnd(.3), -.6, 1.7 + rnd(.2), rnd(.3), rnd(.3), -.3, INK, .1, .8, 0); if (past(9.3)) { sound("indoors", .7, .55); quad(2, -.3, -.6, 1.6, .2, 2.4, .5, LACQUER2, 1); }
            if (v < 1.4) cam2("f", [-11.4, -10.6, 4.8], [0, -1.4, 1.2], 52, { lia: .9, sharpness: .12 }); else if (v < 3.2) cam2("g", [-2.6, -3.6, 2.2], [0, 0, 2.0], 48, { lia: .8, sharpness: .35 }); else if (v < 6.2) cam2("h", [-4.2 + .15 * v, -7.4, 2.2], [0, -1.2, 1.7], 46, { lia: 1, sharpness: .4 }); else orbitCam("i", [0, -.4, 1.7], -.5 + .12 * (v - 6.2), 4.2 + .9 * (v - 6.2), 2.2 + .35 * (v - 6.2), 50, { lia: 1, sharpness: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ Black Goat and White Goat
     head-on butt → kick pebbles → horn toss → cliff leap → staring. Trick: when it stares, don't butt; back three steps so it loses momentum.
     Finisher: stare at each other, back one, back two, back three; the other falls right where you stood, leaving one spotted goat standing and waiting for an answer. */
  R.addFoe("hungrygoat", {
    timer: { R: 1.0, H: .9, Z: 0, X: 1.9, M: 1.25, far_: 4.0, aura: 1.8, nz: 1.45, cast: "shine" },
    hoi: [
      { id: "hungrygoat_charge", phase: 1, color_: .16, beat2: [J("HÚC THẲNG!", 1.7, 1.0, 1.3, [[.12, 3, 2]], { contact: [[.12, .5, .45]], missCost: .2 }), HOLD(.2), CHAPTERS("HÚC TRẢ!")] },
      { id: "hungrygoat_skin", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), COMBO("HÚC TỚI!")] },
      { id: "hungrygoat_particles", phase: 2, color_: .17, beat2: [PARRY(1.5), PARRY(.15), K("MÓC SỪNG!", .3, .95, 2.4, [[.14, 2, 1], [1.15, 5, 2]], { contact: [[0, .12, .5]], missCost: .2 })] },
      { id: "hungrygoat_slam", phase: 2, color_: .16, beat2: [DODGE(1.8, "NHẢY VÁCH!"), SPRING(.4), SLAM2] },
      { id: "hungrygoat_gaze", phase: 3, color_: .19, beat2: [L("LÙI MỘT BƯỚC!", 1.9, 1.0, .8, { missCost: .15 }), L("LÙI HAI BƯỚC!", .5, 1.0, .8, { missCost: .15 }), L("LÙI BA BƯỚC!", .5, 1.0, 1.2, { missCost: .15 }), K("HÚC LÚC NÓ HỤT!", .2, .9, 2.4, [[.3, 6, 2]], { contact: [[0, .26, .5]], missCost: .2 })] },
    ],
    finale: [CHARGE2(2.6, .9, [[.2, 1, 0]]), CK("L", "LÙI MỘT!", .8, 1.1, 1.1, [[.1, 1, 0]]), CK("L", "LÙI HAI!", .8, 1.1, 1.1, [[.1, 1, 0]]), CK("L", "LÙI BA!", .9, 1.2, 11.0, [[.2, 1, 1], [1.2, 3, 2]], { contact: [[0, .2, .5]] })],
    en: { "HÚC THẲNG!": "HEAD ON!", "HÚC TRẢ!": "BUTT BACK!", "HÚC TỚI!": "CHARGE IN!", "MÓC SỪNG!": "HOOK THE HORNS!", "NHẢY VÁCH!": "CLIFF HOP!", "LÙI MỘT BƯỚC!": "ONE STEP BACK!", "LÙI HAI BƯỚC!": "TWO STEPS BACK!", "LÙI BA BƯỚC!": "THREE STEPS BACK!", "HÚC LÚC NÓ HỤT!": "BUTT AS IT STUMBLES!", "LÙI MỘT!": "BACK ONE!", "LÙI HAI!": "BACK TWO!", "LÙI BA!": "BACK THREE!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, parry, hold2, dashX, catAt, burn, cam2, orbitCam, gold2, flyAtCam, prev2, heavyHit, column, streak2, aura, past, auraColor, risingBits, slashLine, windup, missed, finisher,
        C, K: ORANGE, KK, quad, burst, splash, glow, particles, beam, slash, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const LAMPS = [.30, .24, .36], PURPLE_C = [.86, .80, 1], CLOUD = [1, .92, .84], CINE = [.60, .46, .41];
      /** the other goat; long: 1 black, 2 spotted */
      const goat2 = (x, o = {}) => slam(x, { ...o, b: { long: o.long ?? 1 } });
      const bow = { pitch: 1.2, sq: .92, f1: -1.2, f2: -1.2, h1: -.6, h2: .2, e: .9, nod: .7, brow: 1, ear: 1 };
      const crack = (x, y, k) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; beam(x, y, .04, x + cos(a) * 2 * k, y + sin(a) * 2 * k, .04, .05, LAMPS); } };
      const skin = (x, y, n = 20) => burst(x, y, .3, n, CINE, { v: 8, up: 2, s: .2, l: .8, g: -14 });

      const shine = { rooster2: (x, u) => { goat2(x, { st: "skin", kind_: "cast", k: u, z: .3 * abs(sin(u * 16)) }); if (random() < .5) skin(x - .8, rnd(.5), 2); }, throwAttack: x => goat2(x, { st: "skin", kind_: "cast", k: 1, fired: true, a: PH * .35 }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("stomp", .9, 1.3); } };
      const tossHorn = { darkness: (x, u) => { goat2(x, { st: "particles", kind_: "fan", k: u, s: 1 }); }, firefly: (x, i, k, f) => goat2(x, { st: "particles", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1, b: {}, bowHead: f ? -.5 : .35 * k }), rage: i => { emitFx("out_", { kind_: "fan", s: i % 2 ? -1 : 1, r: 4.5 }); sound("high_" + (i % 3), .9, .9); skin(.2, 0, 12); } };

      return {
        out_: w => { const u = ease(w / 1.6), x = lerp(8, 3.6, u); goat2(x, { st: w > 1.9 ? "gam" : "resting", z: u < 1 ? .35 * abs(sin(w * 7)) : 0 }); if (w > 1.0 && w < 1.9) { S.b.z = 0; if (random() < .4) skin(x - 1, rnd(.3), 3); } if (past(3.2)) sound("stomp", .9, .7); if (past(3.5)) sound("stomp", 1, .6); if (past(3.9)) { cry(1); skin(x - 1, 0, 30); sound("stoneImpact", .9, .7); ORANGE.sh = max(ORANGE.sh, .6); } },

        hoi: {
          hungrygoat_charge: [
            /* horn duel: both take a run-up and charge straight at each other mid-bridge */
            () => {
              if (S.s.slot_) { const u = S.s.cast ? ease(S.s.t / (S.s.beat.enter - .3)) : 1, q = S.s.q, far_ = lerp(2.4, 6, u) - 3.6 * q * q; goat2(far_, { st: "charge", kind_: "charge", k: u, fired: q > .1, bowHead: .5 * u }); catAt(-far_, 0, 0, PH, q > .1 ? { st: "walk", spd: 13 } : { p: { ...S.POSE.test_(u), nod: .5 } }); if (S.s.cast && past(.2)) { emitFx("announce", { kind_: "charge" }); sound("stomp", .8, .7); } if (S.s.cast && u > .4) { skin(far_, rnd(.3), 1); skin(-far_, rnd(.3), 1); } cam2("h", [0, -13 + 3 * q, 2.6 - 1.4 * q], [0, 0, 1.0], 52 - 6 * q, { lia: .4, sharpness: .06 }); return; }
              if (S.s.fail2) { goat2(2.4 - 6 * min(.6, S.s.t), { st: "charge", kind_: "charge", k: 1, fired: true }); gold2(-7, 0, [-2.4, 0, 0]); flyAtCam(-7, 0); return; }
              const t = S.s.t, u = easeIn(t / .12), flipAnim = out(span_(t, .12, .8)), x = lerp(2.4, 1.0, u) + 2.2 * flipAnim; goat2(x, { st: "dazed", bowHead: .3, z: .9 * sin(PI * flipAnim) }); catAt(-x, 0, .9 * sin(PI * flipAnim), PH, t < .5 ? { p: bow } : { p: S.POSE.stomp }); if (S.s.attack_ === 2) { heavyHit(0, -.3, 1.0, CLOUD, 1.4); quad(1, 0, 0, .15, .5, 12, .7, CLOUD, .9, true); skin(0, 0, 50); crack(0, 0, 1); sound("shockwave", 1, .9); sound("heavyImpact", 1, .7); } if (t < .5) crack(0, 0, 1); cam2("h2", [.4, -8.4 - flipAnim, .7], [0, 0, 1.2], 54, { lia: .1, sharpness: .1 });
            },
            hold2({ mx: -1.3, tx: 0, Rm: 7.4, p: { ...bow, pitch: .9 }, boss: u => { goat2(lerp(4.2, 1.3, u), { st: "charge", kind_: "charge", k: 1, fired: true, bowHead: .5 }); },
              squash2: q => { goat2(1.3 - .5 * q + .06 * sin(S.t * 34), { st: "charge", kind_: "charge", k: 1, fired: true, bowHead: .55 }); for (let i = 0; i < 2; i++) particles(-.2 + rnd(.4), rnd(.4), 1 + rnd(.3), rnd(7), rnd(7), 4 * random(), i ? CLOUD : PURPLE_C, .18, .35, -6); if (random() < .2) skin(rnd(2), rnd(1), 3); crack(0, 0, .6 + q); },
              shatter: u => { goat2(1 + 2.6 * u, { st: "dazed", z: 1.2 * sin(PI * u), bowHead: -.3 }); if (past(.12)) { skin(0, 0, 40); sound("stoneImpact", 1, .9); } } }),
            bell({ slot_: x => goat2(x, { st: "dazed" }), rage: H => skin(H[0], H[1], 30) }),
          ],

          hungrygoat_skin: [returnShot(0, shine), returnShot(1, shine), returnShot(2, shine), chain2({ slot_: () => goat2(2.9, { st: "tired", bowHead: .25 }) })],

          hungrygoat_particles: [
            parry(0, tossHorn), parry(1, tossHorn),
            /* duck your head underneath, hook horns to toss it high, then catch it as it falls */
            () => {
              const bx = 1.6;
              if (S.s.slot_) { goat2(bx, { st: "particles", kind_: "fan", k: 1, s: 1, bowHead: .5 }); catAt(-1.6, 0, 0, PH, { p: { ...S.POSE.test_(1.3 * S.s.q), nod: .8, pitch: 1.0 } }); windup(); crack(0, 0, .5 * S.s.q); cam2("m", [-1.0, -5.4 + .8 * S.s.q, .35], [0, 0, 1.0], 56 - 6 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: -.07 }); return; }
              if (S.s.fail2) { goat2(bx, { st: "gam" }); gold2(-6, 0, [-1, 0, .6]); flyAtCam(-6, 0); return; }
              const t = S.s.t; if (t < .14) { goat2(bx, { st: "particles", kind_: "fan", k: 1 }); catAt(lerp(-1.6, .4, easeIn(t / .14)), 0, 0, PH, { p: { ...bow, pitch: 1.35 } }); cam2("m", [-1, -4.6, .35], [.4, 0, 1.0], 58, { sharpness: .08 }); return; }
              const w = span_(t, .14, 1.15), z = 6.4 * sin(PI * .62 * w); if (t < 1.15) { if (S.s.attack_ === 1) { heavyHit(.7, -.3, 1.0, CLOUD, 1); sound("jump", 1, .8); skin(.6, 0, 30); } goat2(bx - 1.2 * w, { st: "stun", z, a: -PH + TAU * ease(w) }); catAt(.4 - .6 * w, 0, z * .8 * w, PH, { p: { ...S.POSE.swing, pitch: -.4 } }); cam2("m2", [-4.8, -6.6, .6], [.4, 0, 1.0 + z * .7], 62, { lia: .2, sharpness: .05, tiltAngle: .08 * w }); return; }
              if (S.s.attack_ === 2) { finisher(.6, -.5, 5.6, 1.4, CLOUD); sound("heavyImpact", 1, .8); }
              const v = easeIn((t - 1.15) / .45), o = 5.9 * (1 - v); goat2(.4 + 1.6 * out(span_(t, 1.6, 2.2)) + .2, { st: "stun", z: o, a: -PH + .6 }); catAt(-.2 - 2 * span_(t, 1.15, 2.1), 0, 4.8 * (1 - span_(t, 1.15, 2.1) ** 2), PH, t < 2.1 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); if (past(1.6)) { skin(.8, 0, 60); quad(1, .8, 0, .15, .5, 11, .6, CLOUD, .9, true); sound("shockwave", 1, 1); ORANGE.sh = max(ORANGE.sh, .9); } if (t > 1.6) crack(.8, 0, 1.3); cam2("m3", [-4.4, -7.4, 2.6], [.4, 0, 1.0 + o * .5], 58, { lia: .25, sharpness: .05 });
            },
          ],

          hungrygoat_slam: [
            dodge("pullBack", {
              xm: -2.4, far_: 3.2, nz: 3.0,
              cam2: u => cam2("n", [-7.4, -4.4, .5], [1.4, 0, 2.0 + 1.6 * u], 64, { sharpness: .05, tiltAngle: .08 }),
              cast: u => { goat2(3.6, { st: "slam", kind_: "bash", k: u, bowHead: .4 * u }); if (past(.15)) { emitFx("announce", { kind_: "bash" }); sound("stomp", .8, .9); } },
              darkness: q => { const w = lerp(0, 1, q), x = lerp(3.6, -2.4, w); goat2(x, { st: "slam", kind_: "bash", k: 1, z: 6.4 * sin(PI * w) }); quad(1, -2.4, 0, .1, 2.2 + q, 2.6 + q, .06, C.coral, .4 + .5 * q, true); },
              past: T => { goat2(-2.4, { st: "slam", kind_: "bash", k: 1, fired: true }); crack(-2.4, 0, min(1.4, .4 + 3 * T)); if (past(0)) { emitFx("out_", { kind_: "bash" }); skin(-2.4, 0, 50); sound("shockwave", 1, .9); } } }),
            dodge("len", { nz: 3.0, darkness: q => goat2(lerp(-2.4, -3.4, q), { st: "slam", kind_: "bash", k: q, fired: false, bowHead: .3 }), past: T => { goat2(-3.4 - 3 * T, { st: "charge", kind_: "charge", k: 1, fired: true }); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", .9, 1.2); } } }),
            () => { S.b.long = 1; S.backdrop(); },
          ],

          hungrygoat_gaze: [
            /* three steps back: it stands staring, and for each step you retreat it advances one */
            ...[0, 1, 2].map(i => () => {
              const x0 = -1.4 - 1.5 * i, x1 = x0 - 1.5, b0 = 1.8 - 1.2 * i, b1 = b0 - 1.2;
              const gaze = (x, o = {}) => goat2(x, { st: "gaze", kind_: "gaze", k: 1, fired: true, bowHead: .25 + .1 * i, ...o });
              const cam = w => { if (i === 0) cam2("z0", [-1.6 + .4 * w, -8.6, 1.3], [.2, 0, 1.1], 46, { sharpness: .15 }); else if (i === 1) cam2("z1", [b0 + 1.6, -2.4, 1.9], [x0, 0, .9], 44 - 3 * w, { sharpness: .2, tiltAngle: .05 }); else cam2("z2", [x0 - 3.2, -1.5, 1.8 - .5 * w], [b0, 0, 1.2], 42 - 6 * w, { sharpness: .2, tiltAngle: -.07 }); };
              if (S.s.slot_) { gaze(b0); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, eye: 1, nod: -.05 } }); if (!i && S.s.cast) { if (past(.2)) { emitFx("announce", { kind_: "gaze" }); sound("chargeRush", .5, .5); } } if (S.s.cast && past(.1)) sound("stomp", .4, .5 + .1 * i); glow(b0 - .9, -.2, 1.3, .4 + 1.2 * S.s.q, C.coral, .5); cam(S.s.q); return; }
              if (S.s.fail2) { gaze(b0 - 2.6 * min(1, S.s.t * 2), { st: "charge", kind_: "charge" }); gold2(x0 - 4, 0); flyAtCam(x0 - 4, 0); return; }
              const w = out(S.s.t / .5), v = out(span_(S.s.t, .2, .7)); if (past(0)) { sound("stomp", .8, 1 + .1 * i); quad(1, x1, 0, .15, .3, 2.4 + .7 * i, .4, C.gem, .9, true); skin(x1 + .4, 0, 8); } gaze(lerp(b0, b1, v), { z: .15 * sin(PI * v) }); catAt(lerp(x0, x1, w), 0, .35 * sin(PI * w), PH, { p: { ...S.POSE.kneel, eye: 1, nod: -.1 } }); if (i === 2 && S.s.t > .7) { const e = easeIn((S.s.t - .7) / .5); gaze(lerp(b1, x0 + .6, e), { st: "dazed", bowHead: .6 * e }); if (past(1.2)) { skin(x0 + .6, 0, 30); sound("stoneImpact", .9, .9); } } cam(1);
            }),
            () => {
              const x = -3.4, mx = -5.9;
              if (S.s.slot_) { goat2(x, { st: "dazed", bowHead: .5 }); catAt(mx, 0, 0, PH, { p: { ...S.POSE.test_(1.4 * S.s.q), nod: .5 } }); windup(); cam2("y", [mx - 2.6 + .4 * S.s.q, -3.4, .8], [x, 0, .9], 56 - 8 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: -.05 }); return; }
              if (S.s.fail2) { goat2(x, { st: "gam" }); gold2(-9.4, 0); flyAtCam(-9.4, 0); return; }
              const t = S.s.t; if (t < .3) { const w = easeIn(t / .3); goat2(x, { st: "dazed", bowHead: .5 }); catAt(lerp(mx, x - 1.3, w), 0, .2, PH, { p: bow }); streak2(0, S.m.x, 0, .8, .8, auraColor()); slashLine(1, 1); cam2("y2", [mx - 1, -4.4, .8], [x, 0, .9], 68, { sharpness: 0, tiltAngle: .06 }); return; }
              if (S.s.attack_ === 2) { finisher(x - .6, -.4, 1.0, 1.6, CLOUD); skin(x, 0, 60); sound("shockwave", 1, .8); }
              const v = out((t - .3) / 1.4); goat2(x + 8 * v, { st: "stun", z: 3.0 * sin(PI * v), a: -PH + TAU * ease(v) }); catAt(x - 1.3 + .5 * v, 0, 0, PH, { p: S.POSE.kneel }); if (t < 1.2) { crack(x, 0, 1.6); quad(1, x, 0, .15, .5, 4 + 14 * t, .2, CLOUD, .7, true); } cam2("y3", [x - 3.4 - v, -7.0, 1.4], [x + 2.4 + 2 * v, 0, 1.4], 60, { lia: .2, sharpness: .04 });
            },
          ],
        },

        finale: [
          // 1. hold K: stand still staring mid-bridge, no butting
          () => {
            const q = S.s.cast ? 0 : S.s.slot_ ? S.s.q : 1, u = S.s.cast ? ease(S.s.t / 1.8) : 1;
            if (S.s.fail2) { missed(() => goat2(.4, { st: "charge", kind_: "charge", k: 1, fired: true }), -6); return; }
            const bx = lerp(4, 1.6, u); goat2(bx, { st: u < 1 ? "resting" : "gaze", kind_: u < 1 ? "" : "gaze", k: 1, fired: true, bowHead: .2 + .3 * q }); catAt(-1.6, 0, 0, PH, { p: { ...S.POSE.kneel, eye: 1, nod: .1 * q, puff: 1 + .2 * q } }); crack(0, 0, .4 + 1.4 * q); if (S.s.cast && past(.4)) sound("chargeRush", .5, .4);
            if (random() < .3) particles(rnd(3), rnd(3), .1, 0, 0, .8 + q, CINE, .12, 1.4, 0); if (S.s.slot_ && S.s.k.held) { ORANGE.sh = max(ORANGE.sh, .12 * q); glow(0, 0, .2, 1 + 3 * q, PURPLE_C, .3 * q); }
            if (S.s.cast) cam2("a", [0, -13 + 4 * u, 6.0 - 4.4 * u], [0, 0, .9], 50, { sharpness: .2 }); else orbitCam("a2", [0, 0, 1.1], -.9 * q, 9 - 3.4 * q, 1.6 - .5 * q, 46 - 6 * q, { lia: .7, sharpness: 0 });
          },
          // 2. 3. back one, back two: a ring of stones lights up each step, the other presses forward
          ...[0, 1].map(i => () => {
            const x0 = -1.6 - 1.4 * i, x1 = x0 - 1.4, b0 = 1.6 - 1.3 * i, b1 = b0 - 1.3;
            const gaze = (x, o = {}) => goat2(x, { st: "gaze", kind_: "gaze", k: 1, fired: true, bowHead: .5 + .1 * i, ...o });
            const cam = w => i ? cam2("c", [b0 + 2.4 - .3 * w, -1.2, 2.4], [x0 - .4, 0, .6], 44, { sharpness: .25, tiltAngle: -.08 }) : cam2("b", [x0 - 2.0, -5.2, 2.6 - .5 * w], [.2, 0, .8], 48, { sharpness: .2, tiltAngle: .06 });
            for (let j = 0; j <= i; j++) quad(1, -1.6 - 1.4 * j, 0, .1, 2.2, 2.6, .05, C.gem, .5, true);
            if (S.s.fail2) { missed(() => gaze(b0, { st: "charge", kind_: "charge" }), x0 - 4); return; }
            if (S.s.slot_) { gaze(b0, { z: .08 * abs(sin(S.t * 6)) * S.s.q }); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, eye: 1 - .6 * S.s.q, nod: -.05 } }); crack(0, 0, 1.6); glow(b0 - .9, -.2, 1.3, .5 + S.s.q, C.coral, .5); cam(S.s.q); return; }
            const w = out(S.s.t / .45), v = out(span_(S.s.t, .2, .7)); if (past(0)) { sound("stomp", .9, .9 - .1 * i); quad(1, x1, 0, .15, .3, 3.4, .6, C.gem, 1, true); skin(x1 + .5, 0, 10); } catAt(lerp(x0, x1, w), 0, .4 * sin(PI * w), PH, { p: { ...S.POSE.kneel, eye: 1, nod: -.1 } }); gaze(lerp(b0, b1, v), { z: .2 * sin(PI * v) }); crack(0, 0, 1.6); cam(1);
          }),
          // 4. back three: it loses momentum and falls where you just stood; only one spotted goat remains, asks into the empty space and waits
          () => {
            const x0 = -4.4, x1 = -5.8, bx = -1.0;
            const gaze = (x, o = {}) => goat2(x, { st: "gaze", kind_: "gaze", k: 1, fired: true, bowHead: .65, ...o });
            if (S.s.fail2) { missed(() => gaze(bx, { st: "charge", kind_: "charge" }), x0 - 4); return; }
            if (S.s.slot_) { gaze(bx + .12 * sin(S.t * 30) * S.s.q); catAt(x0, 0, 0, PH, { p: { ...S.POSE.kneel, eye: 1 - .9 * S.s.q, nod: .05 } }); crack(0, 0, 2); for (let j = 0; j < 3; j++) quad(1, -1.6 - 1.4 * j, 0, .1, 2.2, 2.6, .05, C.gem, .5, true); cam2("d", [x0 - 3.0 + .5 * S.s.q, -4.4 + 1.0 * S.s.q, 1.3], [bx - .8, 0, 1.0], 46 - 8 * S.s.q, { lia: .7, sharpness: .25, tiltAngle: .06 * S.s.q }); return; }
            const t = S.s.t;
            if (t < 1.2) { const w = out(t / .45), v = easeIn(span_(t, .4, 1.2)); catAt(lerp(x0, x1, w), 0, .5 * sin(PI * w), PH, { p: { ...S.POSE.kneel, eye: 1 } }); gaze(lerp(bx, x0, v), { st: v > .05 ? "charge" : "gaze", kind_: v > .05 ? "charge" : "gaze", z: 1.2 * sin(PI * v), bowHead: .65 }); if (past(0)) { sound("stomp", 1, .7); quad(1, x1, 0, .15, .3, 4, .7, C.gem, 1, true); } if (v > .1) streak2(1, S.b.x, 0, S.b.z + .8, .5, PURPLE_C); cam2("e", [x0 - .6, -7.2, 1.2], [x0 + .6, 0, 1.0], 52, { lia: .2, sharpness: .05 }); return; }
            const v = t - 1.2, merge2 = ease(span_(v, 1.2, 2.6));
            if (S.s.attack_ === 2) { heavyHit(x0, -.3, .8, CLOUD, 1.4); skin(x0, 0, 70); quad(1, x0, 0, .15, .5, 14, .9, CLOUD, .9, true); sound("shockwave", 1, .7); }
            if (v < 2.6) {
              goat2(x0, { st: "dazed", bowHead: .6 * (1 - merge2) }); catAt(lerp(x1, x0, merge2), 0, .5 * sin(PI * merge2), PH, merge2 > 0 ? { st: "walk", spd: 2 } : { p: { ...S.POSE.kneel, eye: 1, nod: -.1 } }); if (v < 1.4) crack(x0, 0, 2 - v);
              if (v > 1.6) { glow(x0, 0, .9, 1 + 5 * span_(v, 1.6, 2.6), CLOUD, .9); for (let i = 0; i < 4; i++) { const a = S.t * 6 + i * TAU / 4; particles(x0 + cos(a) * 1.8, sin(a) * 1.8, .4 + 1.6 * random(), -cos(a) * 3, -sin(a) * 3, .4, i % 2 ? LAMPS : CLOUD, .34, .6, 0); } }
              cam2("f", [x0 - 2.4 + .4 * v, -6.0, 1.6], [x0, 0, .9], 48, { lia: .5, sharpness: .2 }); return;
            }
            // merged into one: the player leaves the frame, the spotted goat stands in the old spot
            catAt(-60, 30, 0, PH, { p: S.POSE.kneel });
            if (past(3.8)) { quad(3, x0, -.4, .9, 1, 9, .8, CLOUD, 1); burst(x0, 0, 1, 70, CLOUD, { v: 6, s: .24, l: 1.4, g: -1 }); sound("perfect2", .9, .6); flash.a = max(flash.a, .3); }
            const hoi = v > 4.6, dual2 = v > 6.8;
            goat2(x0, { st: "still", long: 2, a: PH * (hoi ? 1 : lerp(-1, 1, ease(span_(v, 3.2, 4.4)))), bowHead: hoi && !dual2 ? -.3 + .06 * sin(v * 9) : dual2 ? .1 : .35 });
            if (hoi && !dual2 && random() < .3) particles(x0 + 1.5 + rnd(.2), rnd(.2), 1.2 + rnd(.1), 1.4, rnd(.2), .2, CLOUD, .16, .9, 0);
            if (past(5.9)) sound("appear", .45, .8); if (past(9.4)) sound("lotusBurst3", .5, .6);
            if (random() < .12) particles(rnd(9), rnd(6), 1 + 3 * random(), -.7, .1, -.05, [1, .90, .70], .09, 3, 0, 0);
            if (v < 4.6) cam2("g", [x0 + 1.4, -4.8, 1.3], [x0 + .2, 0, 1.0], 46, { lia: .8, sharpness: .35 }); else if (v < 6.8) cam2("h", [x0 - 3.4, -3.0, 1.7], [x0 + 3, 0, 1.0], 48, { lia: 1.2, sharpness: .35 }); else cam2("i", [x0 - 1.0 - .2 * (v - 6.8), -7.4 - 1.4 * (v - 6.8), 1.6 + .5 * (v - 6.8)], [x0 + 2.4, 0, 1.0], 50, { lia: 1.4, sharpness: .2 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
