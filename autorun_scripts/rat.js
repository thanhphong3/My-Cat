/* Cinematic script for the Rat chapter (playing the Rat). How to write: autorun_scripts/README.md.
   The three foes are drawn in rat_finale3d.js (outside the giap frame), so slam() doesn't take `b:`; custom fields (go, speed_…) are set straight on S.b after slam(). */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, DODGE, JUMP, SPRING, DODGE_THROUGH, COMBO, KNOCK_UP, COUNTER, PARRY, CHAPTERS, HOLD, SPIN, PUNCH, CHARGE, rain, CK, CHARGE2, ATTACKS, TOUCH_ } = R;
  const returnShot = (enter, label) => ({ ...COUNTER(enter), label });

  /* ============================================================ Twelve Ledger Pieces: the wooden hand
     slams down → sweeps across → lanterns fall → rapid grabs → snatches the rat. Finisher: lure the hand into the mud, gnaw the wrist pin, whistle the pack, yank the last piece; the hand recoils skyward and the ledger reassembles with exactly two tooth holes. */
  R.addFoe("shard", {
    timer: { R: 1.6, H: 1.0, Z: 0, X: 2.6, M: 1.5, far_: 6.2, aura: 2.6, nz: 1.8, cast: "moonPin" },
    hoi: [
      { id: "shard_stomp", phase: 1, color_: .16, beat2: [DODGE(1.7, "LẶN!"), COMBO("GẶM MẢNH!")] },
      { id: "shard_streak2", phase: 1, color_: .17, beat2: [JUMP(1.8), J("NGOẠM!", .5, .95, 1.8, [[.3, 2, 1]], { contact: [[0, .28, .45]], missCost: .2 }), CHAPTERS("SAI CHUỘT!")] },
      { id: "shard_lamp", phase: 2, color_: .17, beat2: [L("LUỒN!", 1.9, 1.0, 1.4, { missCost: .08 }), returnShot(.2, "ĐÁ ĐÈN!"), J("ĐÁ ĐÈN NỮA!", .15, .85, 1.7, [[.45, 3, 2]], { missCost: .1 })] },
      { id: "shard_swoop", phase: 2, color_: .16, beat2: [L("LÁCH TRÁI!", 1.3, .9, .6, { missCost: .1 }), L("LÁCH PHẢI!", .12, .8, .6, { missCost: .1 }), K("CẮN CỔ TAY!", .3, .95, 2.3, [...rain(.35, 5, .14), [1.2, 5, 2]], { missCost: .2 })] },
      { id: "shard_shrimp", phase: 3, color_: .19, beat2: [HOLD(1.7), SPRING(.4), { ...CHARGE, label: "CẮN BỔ XUỐNG!" }] },
    ],
    finale: [CK("L", "NHỬ NÓ!", 2.6, 1.0, 2.0, [[.75, 1, 2]], { contact: [[.1, .5, .5]] }), ATTACKS("J", "GẶM ĐỨT CHỐT!", .7, .9, [[.1, 2, 2]]), CK("K", "HUÝT GỌI ĐÀN!", .6, 1.0, 2.2, [[.5, 2, 2]]), CK("J", "GIẬT MẢNH CUỐI!", .6, 1.0, 9.2, [[.3, 3, 2], [2.4, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "LẶN!": "DIVE!", "GẶM MẢNH!": "GNAW THE PAGE!", "NGOẠM!": "SNATCH IT!", "SAI CHUỘT!": "SEND THE MICE!", "LUỒN!": "WEAVE THROUGH!", "ĐÁ ĐÈN!": "KICK THE LANTERN!", "ĐÁ ĐÈN NỮA!": "KICK ANOTHER!", "LÁCH TRÁI!": "DODGE LEFT!", "LÁCH PHẢI!": "DODGE RIGHT!", "CẮN CỔ TAY!": "BITE THE WRIST!", "CẮN BỔ XUỐNG!": "DIVE-BITE!", "NHỬ NÓ!": "BAIT IT!", "GẶM ĐỨT CHỐT!": "GNAW OUT THE PEG!", "HUÝT GỌI ĐÀN!": "WHISTLE FOR THE MICE!", "GIẬT MẢNH CUỐI!": "RIP OUT THE LAST PAGE!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, dodge, chain2, bell, hold2, dashX, missed, finisher, sit, nuocXe, cam2, orbitCam, shoulderCam, catAt, burn, prev2, heavyHit, waterBreak, column, streak2, aura, past, auraColor, slashLine, windup, risingBits, flowerRain,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, hoop, flash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, easeIn, span_, POSE } = S;
      /** place the hand; go: sweep direction when st = "vet" */
      const arm = (x, o = {}) => { S.b.go = o.go ?? -PH; slam(x, o); };      // these three are built right inside slam(): custom fields must be set first
      /** ledger pieces on the field: ds = [[index, x, y, z, angle]]; unlisted pieces are hidden. 2, 5, 9 are chests; 3, 6, 10 hover; 11 is held in the hand */
      const groundZ = ds => { const M = S.A.shard; if (!M) return; if (S.A.fo) S.A.fo.s = null; for (const q of M) q.expire = true; for (const [i, x, y, z = 0, a = i] of ds) Object.assign(M[i], { expire: false, x, y, z, a, shake2: 0 }); };
      const townSpots = () => [[0, -1, 3.4], [2, 6.5, 3], [3, 1.5, 4, 1.8], [4, -7, 4], [7, 8, -2]];
      const chest = (x, z = 0) => [11, x, 0, z];
      /** falling wooden lantern; u 0→1 is touchdown */
      const lamp = (i, x, y, u) => S.A.h.push({ k: "mixHash", src: "lanternFall", id: 20 + i, x, y, r: 1.6, t: u, T: 1, rage: false });
      const milestone = (n, x, y, z) => { for (let i = 0; i < n; i++) particles(x + rnd(1.2), y + rnd(1), z + rnd(.6), rnd(5), rnd(5), 3 + 3 * random(), i % 2 ? [.72, .46, .2] : [.6, .1, .06], .2, .7, -13); };

      return {
        out_: w => { const z = w < .9 ? 24 * (1 - out(w / .9)) + 6 : w < 1.5 ? 6 * (1 - easeIn((w - .9) / .6)) : 0; const stomp = w >= 1.5; groundZ([...[0, 1, 4, 7, 8].map((i, j) => { const u = out((w - .1 * j) / 1.2); return [i, lerp(4, -6 + 3.4 * j, u), lerp(0, (j % 2 ? 3 : -1.5), u), 4 * sin(PI * u)]; }), chest(4.6, z)]); arm(4.6, { st: stomp && w > 1.9 ? "gam" : "stomp", k: clamp(w / 1.5), z }); if (past(3.6)) { emitFx("handsDown2", { x: 4.6, y: 0 }); waterBreak(4.6, 0, .6); sound("stoneImpact", 1, .6); } if (past(2.1)) emitFx("role_"); if (past(4.0)) cry(.7); },

        hoi: {
          shard_stomp: [
            dodge("dodgeThrough", { cam2: u => cam2("a", [-7.6 + .8 * u, -6.2, .8 + .4 * u], [1.0, 0, 3.4 - u], 66, { sharpness: .06, tiltAngle: .08 }), cast: u => { groundZ([...townSpots(), chest(3.6, 8.5)]); arm(3.6, { st: "stomp", k: u * .5, z: 8.5 + 1.5 * u }); if (past(.2)) emitFx("aim"); },
              darkness: q => { const x = lerp(3.6, -3.6, ease(min(1, q * 1.4))), z = q < .65 ? 10 : 10 * (1 - ((q - .65) / .35) ** 1.6) + .6; groundZ([...townSpots(), chest(x, z)]); arm(x, { st: "stomp", k: .55 + .4 * q, z }); quad(1, -4, 0, .1, 3.4, 3.4, .05, C.coral, .35 + .4 * q, true); }, past: T => { groundZ([...townSpots(), chest(-4)]); arm(-4, { st: T < .5 ? "stomp" : "tired", k: 1, fired: true }); if (past(0)) { emitFx("handsDown2", { x: -4, y: 0 }); sound("stoneImpact", 1, .6); milestone(12, -4, 0, 1); } } }),
            chain2({ x: 3.4, lia: true, slot_: (q, u) => { const x = lerp(-4, 3.4, ease(u * 1.6)); groundZ([...townSpots(), chest(x)]); arm(x, { st: "tired" }); }, cat2: (q, u) => { if (u < 1) burn(lerp(-4.6, -1.4, ease(u)), -.6 * sin(PI * u), PH, .8); else catAt(-1.4, 0, 0, PH, { p: POSE.test_(q) }); } })],

          shard_streak2: [
            dodge("jump", { cam2: u => cam2("v", [-9.5, -4.5 + 2 * u, .7], [1.5, 0, 1.4], 64, { sharpness: .04, tiltAngle: -.1 }), cast: u => { groundZ([...townSpots(), chest(7, 5 * (1 - u))]); arm(7 + u, { st: "streak2", k: u, z: 5 * (1 - ease(u * 1.3)), go: -PH + .5 * (1 - u) }); if (past(.15)) emitFx("aim"); if (random() < u) splash(8 + rnd(1), rnd(2), .8); },
              darkness: q => { const x = lerp(8, -3.4, q ** 1.5); groundZ([...townSpots(), chest(x)]); arm(x, { st: "streak2", k: 1, fired: true }); nuocXe(x + 1, 1.4); }, past: T => { const x = -3.4 - 17 * T; groundZ([...townSpots(), chest(x), [6, -4 - 2 * T, .6, 1.5 + 9 * T]]); arm(x, { st: "streak2", k: 1, fired: true }); if (x > -14) nuocXe(x + 1, 1.2); if (past(0)) { emitFx("handSweep"); sound("high_2", 1, .6); } } }),
            // snatch the ledger piece just swept into the air
            () => { const s = S.s, p = [-1.2, -.4, 4.6], handQ = () => arm(6.5, { st: "tired" });
              if (s.slot_) { const u = s.cast ? out(s.t / s.beat.enter) : 1, z = lerp(8, 4.8, u) + .3 * s.q; groundZ([[0, -1, 3.4], [2, 6.5, 3], [6, p[0] + .9, p[1], z + .3 * sin(S.t * 5), S.t * 3], chest(6.5)]); handQ(); catAt(-3.8, -.4, 0, PH, { p: POSE.test_(1.3 * s.q) }); windup(); cam2("n", [-7.2 + .6 * s.q, -3.4, .6], [.2, 0, 3.0 + .4 * s.q], 60 - 6 * s.q, { lia: .4, sharpness: .1, tiltAngle: -.07 }); return; }
              if (s.fail2) { groundZ([chest(6.5)]); missed(handQ, -7); return; }
              const u = out(s.t / .3); handQ(); groundZ(s.t < .3 ? [[6, p[0] + .9, p[1], 4.8 + .3], chest(6.5)] : [chest(6.5)]); const d = span_(s.t, .45, 1.1);
              catAt(lerp(-3.8, p[0], u) + 1.6 * d, p[1], p[2] * u * (1 - d * d) + .1, PH, d < 1 ? { p: s.t < .3 ? POSE.slam : POSE.skin, spin: -TAU * ease(span_(s.t, .35, 1.0)) } : { p: POSE.stomp }); streak2(0, S.m.x - .3, S.m.y, S.m.z + .4, .4, auraColor());
              if (s.attack_ === 1) { emitFx("pickUp", { x: p[0] + .5, y: p[1], z: p[2] + .5, n: 6, i: 6, style_: "soar" }); prev2(p[0] + .5, p[1] - .3, p[2] + .4, C.gold, 1); sound("heavyImpact", .9, 1.5); } if (past(1.1)) splash(S.m.x, S.m.y, 1.2);
              orbitCam("n2", [-.8, -.2, lerp(3.8, 1.6, ease(d))], -.7 + .5 * ease(s.t / 1.6), 6.0, lerp(2.6, 1.0, ease(d)), 56, { lia: .15, sharpness: .08 }); },
            bell({ slot_: x => { groundZ([[2, 6.5, 3], chest(x)]); arm(x, { st: "tired" }); } })],

          shard_lamp: [
            // rain of lanterns: the rat weaves between the red circles
            () => { const s = S.s, fly_ = () => arm(5, { st: "lanternFall", k: 1, z: 11 }); const vt = [[-4, -.2], [-2, 1.4], [-6, -1.6], [-.5, -1.4], [-4.5, 2.2], [1.2, .6]];
              if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1; groundZ([...townSpots(), chest(5, 11)]); fly_(); if (s.cast && past(.3)) { cry(.6); emitFx("aim"); } vt.forEach(([x, y], i) => lamp(i, x, y, clamp(.15 + .55 * u - i * .05 + .12 * s.q))); catAt(-6, -.3, 0, PH, { p: POSE.test_(s.q) }); cam2("d1", [-10.5 + .8 * s.q, -4.6, 1.3], [-1.5, 0, 4.2 - 1.6 * s.q], 68, { lia: .45, sharpness: .05, tiltAngle: .09 }); return; }
              groundZ([chest(5, 11)]); fly_();
              if (s.fail2) { vt.forEach(([x, y], i) => lamp(i, x, y, min(.99, .7 + s.t * 2))); missed(fly_, -8); return; }
              const u = span_(s.t, 0, 1.0), k = u * 3, i = min(2, k | 0), f = ease(k - i), P = [[-6, -.3], [-3.2, -1.5], [-4.8, 1.3], [-3.4, .1]]; vt.forEach(([x, y], j) => { const t0 = .06 + .12 * j; if (s.t < t0) lamp(j, x, y, .75 + .24 * s.t / t0); if (past(t0)) { quad(1, x, y, .2, .4, 4.2, .3, C.fire2, .9, true); burst(x, y, .5, 18, [1, .5, .15], { v: 7, up: 1.4, s: .22, l: .6 }); splash(x, y, 1.1); ORANGE.sh = max(ORANGE.sh, .35); sound("stoneImpact", .5, 1.4); } });
              const X = lerp(P[i][0], P[i + 1][0], f), Y = lerp(P[i][1], P[i + 1][1], f); if (u < 1) { burn(X, Y, PH + .5 * (P[i + 1][1] - P[i][1] > 0 ? -1 : 1), 1.3); streak2(0, X - .4, Y, .6, .6, auraColor()); } else catAt(-3.4, .1, 0, PH, { p: POSE.test_(.4) });
              orbitCam("d2", [X + 1, Y, 1.1], -1.35 + .5 * u, 5.4, 1.5 + .8 * u, 66, { lia: .12, sharpness: .04, tiltAngle: .1 * sin(s.t * 8) }); slashLine(.4, 1); },
            // kick a lantern back up into the finger joints
            ...[0, 1].map(n => () => { const s = S.s, H = [3.6, 0, 3.4 + n], p0 = [-2.6, n ? 1 : -.6, 2.0 + n * .8], boss = () => arm(5, { st: n ? "tired" : "lanternFall", k: 1, z: n ? 2.2 : 4 });
              if (s.slot_) { const q = s.cast ? 0 : s.a, u = q ** 1.2; groundZ([chest(5, n ? 2.2 : 4)]); boss(); lamp(9, lerp(.5, p0[0], u), p0[1] * u, lerp(.45, .93, u)); catAt(-3.6, p0[1], n * .6 * s.q, PH, { p: n ? { ...POSE.guard2, puff: 1 + s.q * .5 } : POSE.test_(s.q) }); windup(); cam2("e" + n, [-7.0, -3.0 + 5.4 * n, .9 + n], [1.0, 0, 2.8], 60, { lia: .3, sharpness: .08, tiltAngle: n ? -.07 : .07 }); return; }
              groundZ([chest(5, n ? 2.2 : 4)]); if (s.fail2) { missed(boss, -8, p0[1]); return; }
              const at = n ? .45 : .5, u = span_(s.t, 0, at); if (s.t < at) { boss(); const x = lerp(p0[0], H[0], u), y = lerp(p0[1], 0, u), z = lerp(p0[2], H[2], u) + 1.4 * sin(PI * u); glow(x, y, z, 3.2, C.fire2, .8); glow(x, y, z, 1.2, C.gold, 1); streak2(1, x, y, z, .7, C.fire2); } else arm(5 + .5 * out((s.t - at) * 3), { st: "dazed", z: n ? 2.2 - 2.2 * out((s.t - at) * 1.6) : 4 });
              if (past(0)) { slash(p0[0] + .2, p0[1] - .2, p0[2], 1.5, n ? -.7 : .9, C.gold, n ? -1 : 1); prev2(p0[0] + .3, p0[1], p0[2], C.fire2, .9); sound("heavyImpact", .7, 1.6); } if (s.attack_ >= 0) { heavyHit(...H, C.fire2, n ? 1.2 : .8); milestone(n ? 22 : 10, ...H); if (n) { splash(5, 0, 2); sound("shockwave", .8, 1.1); } }
              catAt(-3.6 + .4 * out(s.t * 4), p0[1], (n ? 2.0 : 1.4) * sin(PI * span_(s.t, 0, .6)), PH, s.t < .6 ? { p: POSE.skin, spin: (n ? 1 : -1) * TAU * ease(span_(s.t, 0, .55)) } : { p: POSE.stomp });
              if (s.t < at) cam2("e" + n + "b", [-5.6, -4.2 + 5 * n, 1.6], [1.0 + 2 * u, 0, 3.0], 64, { lia: .14, sharpness: .04 }); else orbitCam("e" + n + "c", [3.6, 0, H[2] - .8], -.5 + .3 * ease(s.t / 1.5) - .5 * n, 7.2, 1.4, 58, { sharpness: .08, tiltAngle: -.04 }); })],

          shard_swoop: [
            ...[0, 1].map(n => () => { const s = S.s, x0 = -3.4, y0 = n ? -1.3 : 0, y1 = n ? 1.2 : -1.3, boss = (x, y, z, k, f) => arm(x, { st: "swoop", y, z, k, fired: f });
              if (s.slot_) { const q = s.cast ? 0 : s.a, z = s.cast ? lerp(9, 5.5, ease(s.t / s.beat.enter)) : lerp(5.5, 2.4, q ** 1.8), x = x0 + (n ? -.3 : .3); groundZ([...townSpots(), [11, x, y0, z]]); boss(x, y0, z, s.cast ? .2 : .4 + .35 * q); if (s.cast && past(.1)) emitFx("aim"); quad(1, x, y0, .1, 2.6, 2.6, .05, C.coral, .3 + .5 * q, true); catAt(x0, y0, 0, PH, { p: POSE.test_(s.q) });
                if (n) cam2("g1", [x0 + 4.4, -4.6, .9], [x0 - .4, -.4, 1.8], 60, { lia: .2, sharpness: .06, tiltAngle: -.08 }); else cam2("g0", [x0 - 3.6, -4.4, 2.8 - 1.4 * s.q], [x0 + .6, -.2, 1.8], 62, { lia: .4, sharpness: .06, tiltAngle: .07 }); return; }
              const x = x0 + (n ? -.3 : .3); if (s.fail2) { groundZ([[11, x0, y0, .2]]); boss(x0, y0, .2, 1, true); missed(() => boss(x0, y0, .2, 1, true), x0 - 4); return; }
              groundZ([...townSpots(), [11, x, y0, 0]]); boss(x, y0, max(0, 2.4 - s.t * 30), 1, true); if (past(.07)) { emitFx("handsDown2", { x, y: y0 }); sound("stoneImpact", 1, .9); }
              const u = out(s.t / .3); catAt(x0 + (n ? .6 : -.4) * u, lerp(y0, y1, u), 1.0 * sin(PI * min(1, u)), PH, { p: { ...POSE.test_(.6), roll: (n ? .9 : -.9) * sin(PI * u) } }); streak2(0, S.m.x, S.m.y, S.m.z + .4, .4, auraColor()); if (past(0)) sound("dodge", 1, 1.1 + .2 * n);
              if (n) cam2("g1b", [x0 + 3.8, -5.0, 1.4], [x0, .2, 1.3], 62, { sharpness: .04, tiltAngle: .06 }); else cam2("g0b", [x0 - 3.2, -5.0, 1.2], [x0 + .4, -.4, 1.2], 60, { sharpness: .04, tiltAngle: -.05 }); }),
            // hand stuck in mud: bite up along the wrist
            () => { const s = S.s, boss = o => arm(2.6, { st: "tired", ...o });
              if (s.slot_) { groundZ([chest(2.6)]); boss(); catAt(lerp(-3.4, -.4, ease(s.cast ? s.t / s.beat.enter : 1)), -.8, 0, PH, { p: POSE.test_(1.3 * s.q) }); windup(); cam2("h", [-4.2 + .8 * s.q, -4.0, .5], [2.6, 0, 3.2], 58, { lia: .45, sharpness: .1, tiltAngle: .06 }); return; }
              groundZ([chest(2.6)]); if (s.fail2) { missed(() => boss({ st: "gam" }), -7); return; }
              const tc = 1.2; if (s.t < tc) { boss({ x: rnd(.05) }); const u = span_(s.t, 0, .3), k = span_(s.t, .3, tc), a = k * 11, X = 2.6 + 1.9 * cos(a + PI), Y = 1.7 * sin(a + PI) - .2, Z = lerp(1.0, 7.4, k); if (u < 1) catAt(lerp(-.4, .7, u), lerp(-.8, -.2, u), u, PH, { p: POSE.soar }); else { catAt(X, Y, Z, PH - a, { p: POSE.bash }); streak2(0, X, Y, Z + .3, .5, auraColor()); }
                if (s.attack_ === 0) { prev2(S.m.x, S.m.y - .4, S.m.z + .4, C.gold, .8); milestone(6, S.m.x, S.m.y, S.m.z); sound("high_1", .6, 1.6); } orbitCam("h2", [2.6, 0, max(1.6, Z - .6)], -1.3 + 2.0 * k, 7.4, max(.8, Z - 1.4), 60, { lia: .2, sharpness: .06, tiltAngle: .08 * sin(a) }); return; }
              const d = s.t - tc; boss({ st: "dazed", z: 3 * sin(PI * clamp(d / .7)) }); if (s.attack_ === 2) { heavyHit(1.6, -1.2, 5.4, auraColor(), 1.2); milestone(26, 2.6, 0, 4); emitFx("pickUp", { x: 2.6, y: -1.2, z: 1.2, n: 8, i: 11, style_: "block2" }); }
              const r = span_(d, 0, .7); catAt(lerp(1.0, -3.0, r), -.4, 7 * (1 - r * r), PH, r < 1 ? { p: POSE.skin, spin: -TAU * 2 * ease(r) } : { p: POSE.stomp }); if (past(tc + .7)) splash(-3, -.4, 1.6); cam2("h3", [-7.2, -4.8, 1.0], [.6, 0, 2.6 - d], 62, { lia: .2, sharpness: .05 }); }],

          shard_shrimp: [
            // the hand comes down and traps the rat in its five fingers
            hold2({ mx: -2, tx: -2, Rm: 8.2, boss: u => { const z = u < .5 ? lerp(10, 6, u * 2) : 6 * (1 - easeIn((u - .5) * 2)) + 2.3; groundZ([...townSpots(), chest(-1.7, z)]); arm(-1.7, { st: "swoop", z, k: u, y: .2 }); if (past(.2)) emitFx("aim"); },
              squash2: q => { const z = 2.3 - .5 + 1.0 * q + rnd(.07 * (1 + q)); groundZ([chest(-1.7, z)]); arm(-1.7, { st: q > .75 ? "dazed" : "swoop", k: .95, z, y: .2 }); milestone(q > .5 ? 2 : 0, -2, -.6, z); if (random() < .2 + q) splash(-2 + rnd(2), rnd(2), .6); },
              shatter: u => { const z = 2.8 + 8 * u; groundZ([chest(-1.7 + 4 * u, z)]); arm(-1.7 + 4.5 * u, { st: "dazed", z, k: 1, vat: -.6 * sin(PI * u) }); if (past(.12)) { milestone(30, -2, -.2, 2.6); sound("shockwave", .9, 1.3); } } }),
            dodge("len", { nz: 5, darkness: q => { groundZ([chest(2.4, 7)]); arm(2.4, { st: "stomp", k: .4 + .3 * q, z: 7 + 3 * q }); }, past: T => { groundZ([chest(2.4, 10)]); arm(2.4, { st: "stomp", k: 1, z: 10 - 8 * min(1, T) }); if (past(0)) { sound("jump", 1, 1.2); waterBreak(-4, 0, .4); } } }),
            dashX({ rage: () => milestone(34, 4.6, -.3, 1.4) })],
        },

        finale: [
          // 1. stand on a ledger piece and taunt, the hand slams down; the rat dives, the hand sinks into the mud
          () => { const s = S.s, x0 = -2.4; const high_ = () => arm(3, { st: "stomp", k: .4, z: 9 });
            if (s.slot_) { const u = s.cast ? ease(s.t / 1.8) : 1, x = lerp(3, x0, ease(span_(u, .2, 1))), z = s.cast ? 9 + sin(S.t * 2) * .3 : lerp(9, 4.2, s.a ** 2); groundZ([[0, x0 - 1.4, .9], [1, x0 + 1.3, -.8], [4, x0 + .4, 1.6], [3, x0 - .6, -1.5, 1], [11, x, 0, z]]); arm(x, { st: "stomp", k: s.cast ? .3 : .3 + .45 * s.a, z }); if (s.cast && past(.9)) cry(.6); if (u < .55) burn(lerp(-6, x0, u / .55), -.1, PH); else catAt(x0, -.1, 0, PH, { p: { ...POSE.flaunt, mouth: .5 + .5 * sin(S.t * 14), tilt: .25, turn: .4 } }); quad(1, x0, 0, .1, 3.6, 3.6, .05, C.coral, .2 + .6 * s.q, true); cam2("k1", [x0 - 4.6 + 1.2 * s.q, -5.2, 2.6 - 1.8 * s.q], [x0 + .4, 0, 1.6 + 1.6 * s.q], 60, { lia: .45, sharpness: .08, tiltAngle: .09 * s.q }); return; }
            if (s.fail2) { groundZ([[11, x0, 0, .2]]); missed(high_, x0 - 4); return; }
            const z = max(0, 4.2 - s.t * 9); groundZ([[0, x0 - 1.4 - 5 * out(s.t), .9 + 2 * out(s.t), 4 * sin(PI * clamp(s.t))], [1, x0 + 1.3 + 4 * out(s.t), -.8 - 2 * out(s.t), 3.4 * sin(PI * clamp(s.t))], [11, x0, 0, z]]); arm(x0, { st: s.t < 1.0 ? "stomp" : "tired", k: 1, fired: true, z }); if (past(.46)) { emitFx("handsDown2", { x: x0, y: 0 }); waterBreak(x0, 0, .7); sound("stoneImpact", 1, .55); }
            const u = out(s.t / .55); if (s.t < .9) catAt(lerp(x0, -5.6, u), -.1 - 1.2 * u, .9 * sin(PI * min(1, u)) - .5 * span_(s.t, .45, .6), PH, { p: { ...POSE.soar, pitch: 1.5 } }); else catAt(-5.6, -1.3, -.5 * (1 - out(span_(s.t, .9, 1.3))) + .8 * sin(PI * span_(s.t, .9, 1.3)), PH, { p: s.t < 1.3 ? POSE.swing : POSE.test_(.5) }); if (s.attack_ === 2) finisher(x0 - .6, -1, 1.2, .9, C.gold); if (past(.5) || past(.92)) splash(-5.6, -1.3, 1.4);
            cam2("k1b", [x0 - 1.0 + .4 * s.t, -8.0, .55], [x0 - .8, 0, 1.6], 60, { lia: .15, sharpness: .03, tiltAngle: -.04 }); },
          // 2. climb the wrist and gnaw the joint pin
          () => { const s = S.s, x = -2.4, held = s.slot_ && !s.cast, p = held ? clamp(s.k.pos) : 0;
            if (s.slot_) { const u = s.cast ? ease(s.t / .7) : 1; groundZ([chest(x)]); arm(x + rnd(.03 + .1 * p), { st: "tired", vat: -.12 * p }); catAt(lerp(-5.6, x - .55, u), lerp(-1.3, -1.15, u), lerp(0, 2.3, u) + sin(PI * u) + (held ? .12 * sin(S.t * 34) : 0), PH - .5, { p: { ...POSE.bash, mouth: .5 + .5 * sin(S.t * 30) } }); if (held) { milestone(p > .4 ? 3 : 1, x - .4, -1.3, 2.6); glow(x - .3, -1.3, 2.7, 1 + 2.4 * p, C.gold, .5 * p + .2); if (random() < .2) { prev2(x - .3 + rnd(.3), -1.5, 2.6 + rnd(.3), C.cream, .4); sound("high_1", .35, 1.8 + rnd(.3)); } ORANGE.sh = max(ORANGE.sh, .2 * p); }
              orbitCam("k2", [x - .2, -.6, 2.5], -.95 + .7 * p, 6.2 - 2.4 * p, 2.9 - 1.0 * p, 58 - 6 * p, { lia: .5, sharpness: .12, tiltAngle: .09 * p * sin(S.t * 3) }); return; }
            if (s.fail2) { groundZ([chest(x)]); missed(() => arm(x, { st: "gam" }), -7); return; }
            groundZ([chest(x)]); arm(x, { st: "dazed", z: 1.6 * sin(PI * clamp(s.t / .6)) }); const u = out(s.t / .7); catAt(lerp(x - .55, -5.4, u), lerp(-1.15, -.6, u), 2.3 * (1 - u) + 1.8 * sin(PI * u), PH, u < 1 ? { p: POSE.skin, spin: -TAU * ease(u) } : { p: POSE.stomp }); if (s.attack_ === 2) { heavyHit(x - .3, -1.3, 2.6, auraColor(), 1.3, true); milestone(36, x, -.6, 2.4); sound("shockwave", .9, 1.4); } cam2("k2b", [x - 5.2, -5.0, 1.0], [x - .6, 0, 2.2], 60, { lia: .14, sharpness: .05 }); },
          // 3. one whistle and the whole pack pours out to pin the hand down
          () => { const s = S.s, x = -2.4, rat2 = -5.4; const boss = o => { groundZ([chest(x)]); arm(x, { st: "gam", ...o }); };
            if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1; groundZ([chest(x, 1.6 * u)]); arm(x, { st: "enter", z: 1.6 * u + rnd(.05), k: 1 }); catAt(rat2, -.6, 0, PH - .9, { p: { ...POSE.flaunt, pitch: -.3, nod: -.5 * s.q, mouth: .3 + .6 * s.q, puff: 1 + .5 * s.q } }); for (let i = 0; i < 3; i++) if (s.q > i * .28) hoop(rat2 + .3, -.8, .5, 1.2 + i * .7, .12, .25, C.gold); cam2("k3", [rat2 - 1.4, -4.2 + .8 * s.q, .5], [rat2 + 1.6, -.4, 1.5], 56 - 6 * s.q, { lia: .45, sharpness: .12, tiltAngle: -.07 }); return; }
            if (s.fail2) { missed(() => boss({ z: 1.6 }), rat2 - 3); return; }
            if (past(0)) { cry(1); sound("perfect2", 1, 1.8); emitFx("fullBelly"); } const d = max(0, s.t - .5), goat2 = 1.6 * (1 - out(d / .5)); groundZ([chest(x, goat2)]); arm(s.t < 1.3 ? x + rnd(.12) : x, { st: s.t < 1.3 ? "dazed" : "tired", z: goat2 }); if (s.attack_ === 2) { heavyHit(x, -1, 1.6, C.gold, 1.1); splash(x, 0, 2.6); } catAt(rat2 + .5 * out(s.t * 2), -.6, 0, PH - .3, { p: POSE.flaunt });
            if (s.t < 1.1) cam2("k3b", [x - 7.6, -6.8, 3.4], [x + .4, 0, 1.6], 64, { sharpness: 0, tiltAngle: .07 }); else cam2("k3c", [x + 1.2 - .5 * s.t, -7.4, .7], [x - 1.0, 0, 1.5], 56, { lia: .4, sharpness: .1 }); },
          // 4. yank the last piece; the hand recoils skyward, twelve pieces form a page with exactly two tooth holes
          () => { const s = S.s, x = -2.4; const boss = () => { groundZ([chest(x)]); arm(x, { st: "tired" }); };
            if (s.slot_) { boss(); catAt(x - 2.2 - .7 * s.q, -1.2, 0, PH - .25, { p: { ...POSE.autoPlay(.4), pitch: -.3 - .3 * s.q, puff: 1 + s.q } }); beam(x - 1.7 - .7 * s.q, -1.2, .5, x + .1, -1.2, .8, .05 + .06 * s.q, s.q > .7 ? C.coral : C.cream); windup(); if (random() < .4) splash(x - 2.6, -1.2, .6); cam2("k4", [x - 5.6 + 1.4 * s.q, -4.4, 1.0], [x - .6, -.6, .9], 56 - 8 * s.q, { lia: .45, sharpness: .14, tiltAngle: .06 * s.q }); return; }
            if (s.fail2) { missed(boss, x - 5); return; }
            const u = s.t;
            if (u < 2.4) { const w = easeIn(span_(u, .45, 2.2)), z = 34 * w; groundZ(u < .3 ? [chest(x)] : []); arm(x + 1.5 * w, { st: "dazed", z, k: 1, vat: .25 * sin(u * 9) * (1 - w) });
              if (s.attack_ === 2 && u < 1) { finisher(x, -1.1, 1.0, 1.4, C.gold); milestone(30, x, 0, 1); emitFx("pickUp", { x, y: -1.2, z: 1, n: 12, i: 11, style_: "block2" }); } const r = out(span_(u, .3, 1.0)); catAt(lerp(x - 2.9, -5.6, r), -1.2 + r, 2.4 * sin(PI * r), PH, r < 1 ? { p: POSE.skin, spin: -TAU * ease(r) } : { p: { ...POSE.flaunt, nod: -.6 } }); if (u > 1 && random() < .5) particles(x + rnd(2), rnd(2), z * .7, 0, 0, -3, C.cream, .14, 1.2, 0);
              if (u < 1) cam2("k4b", [x - 6.4, -5.4, 1.4], [x - .8, -.4, 1.6], 62, { sharpness: 0, tiltAngle: -.08 }); else cam2("k4c", [-7.5, -7.0, .5], [x + 1, 0, lerp(2, 15, ease(span_(u, 1, 2.2)))], 68, { lia: .3, sharpness: 0, tiltAngle: .05 }); return; }
            if (past(2.45)) { sound("lotusBurst3", .9, .8); groundZ([]); }
            arm(14, { st: "resting", y: 40, z: 40 }); const v = u - 2.4, gather = ease(span_(v, 1.4, 3.4)), M = [], cx = -3.4;
            // twelve pieces fall from above and arrange into a ring around the empty center of the field
            for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .5 * v * (1 - gather), r = lerp(4.2, 1.35, gather), z = lerp(8 + (i % 4), 0, out(span_(v, .1 * (i % 6), 1.6 + .1 * i))); M.push([i, cx + cos(a) * r, .4 + sin(a) * r * .8, z, gather > .9 ? a : i + v * (1 - gather)]); }
            groundZ(M); if (v > 3.2) { const k = ease(span_(v, 3.2, 4)); quad(1, cx, .4, .06, 1.1, 1.1, .05, C.gold, .5 * k, true); for (const dx of [-.22, .22]) glow(cx + dx, .4, .2, .55 * k, C.moonPin, .9); if (past(5.65)) { lotusBurst2(cx, .4); } } if (v > 2 && random() < .35) flowerRain(cx, 0, 1, C.gold);
            const lamp_ = ease(span_(v, 3.6, 5.0)); if (v < 3.6) catAt(-5.9, -.6, 0, PH - .2, { st: "sit", p: { nod: -.3 * (1 - span_(v, 2, 3)) } }); else if (lamp_ < 1) burn(lerp(-5.9, cx - .9, lamp_), lerp(-.6, .1, lamp_), PH - .2, .4); else catAt(cx - .9, .1, 0, PH + .25, { st: "sit", p: { nod: v > 5.6 && v < 6.4 ? .35 : -.05, turn: .5 * ease(span_(v, 6.4, 6.9)), eye: v > 7 ? .2 : 1, mouth: v > 7 ? .8 : 0 } });
            if (past(9.4)) { cry(1); emitFx("fullBelly"); }
            if (v < 3.4) cam2("k4d", [cx - 2.0 + .5 * v, -6.8, 3.6 - .5 * v], [cx, .4, lerp(3.4, .5, ease(v / 3))], 56, { sharpness: .1 }); else if (v < 6.4) cam2("k4e", [cx - 1.4 + .2 * (v - 3.4), -3.6, 2.6], [cx, .3, .2], 44, { lia: .7, sharpness: .35 }); else orbitCam("k4f", [cx - .5, .2, .9], -.3 + .1 * (v - 6.4), 5.6 + .5 * (v - 6.4), 1.4 + .35 * (v - 6.4), 52, { lia: .9, sharpness: .18 });
          },
        ],
      };
      /** golden light bursts from the hole */
      function lotusBurst2(x, y) { quad(3, x, y, .5, .3, 5, .9, C.gold, 1); burst(x, y, .2, 24, C.gold, { v: 4, up: 2.4, s: .18, l: 1.4, g: -2 }); sound("perfect2", .7, .8); }
    },
  });

  /* ============================================================ Lord Cat: a hollow wooden cat
     slaps both sides → pounce, belly booming hollow → palanquin charge → belly drumming and wedding firecrackers → belly opens to eat the offerings. Finisher: leap into the belly, gnaw the pins from inside, kick the door open so the offerings spill out, the lord topples over, "must be the wind". */
  R.addFoe("pants", {
    timer: { R: 2.1, H: 1.9, Z: 0, X: 3.2, M: 4.3, far_: 8.2, aura: 3.8, nz: 2.6, cast: "halt_" },
    hoi: [
      { id: "pants_hideAll2", phase: 1, color_: .16, beat2: [PARRY(1.5), DODGE_THROUGH(.15), { ...PUNCH, label: "CẮN NGẬP RĂNG!" }] },
      { id: "pants_shatter", phase: 1, color_: .17, beat2: [JUMP(1.8), J("TRÈO LÊN BỤNG!", .5, .95, 1.5, [[.5, 1, 1]], { missCost: .15 }), K("GÕ BỤNG!", .35, .95, 2.3, [...rain(.15, 3, .28, 2), [1.15, 4, 2]], { missCost: .2 })] },
      { id: "pants_style_", phase: 2, color_: .17, beat2: [JUMP(2.0), J("CẮN ĐỨT BÁNH!", .4, .9, 2.4, [[.14, 3, 2], [1.0, 2, 2]], { contact: [[0, .14, .45]], missCost: .2 }), CHAPTERS("SAI CHUỘT!")] },
      { id: "pants_indoors", phase: 2, color_: .16, beat2: [JUMP(1.7), JUMP(.15), L("LUỒN PHÁO!", .9, 1.0, 1.3, { missCost: .1 }), returnShot(.2, "ĐÁ TIỀN TRẢ!"), KNOCK_UP] },
      { id: "pants_hide", phase: 3, color_: .19, beat2: [HOLD(1.7), K("SAI CẢ ĐÀN!", .4, .95, 2.8, [[.55, 4, 2], [1.5, 3, 2]], { contact: [[.3, .55, .45]], missCost: .2 }), CHARGE] },
    ],
    finale: [CK("L", "CHUI VÀO BỤNG!", 2.6, 1.0, 1.5, [[.6, 1, 1]], { contact: [[.1, .5, .5]] }), ATTACKS("J", "GẶM CHỐT!", .7, .9, [[.1, 2, 2]]), CK("K", "ĐẠP CỬA BỤNG!", .6, .95, 2.0, [[.14, 3, 2]]), CK("K", "XÔ ĐỔ QUAN!", .7, 1.0, 9.4, [[.3, 3, 2], [1.7, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "CẮN NGẬP RĂNG!": "SINK YOUR TEETH!", "TRÈO LÊN BỤNG!": "CLIMB HIS BELLY!", "GÕ BỤNG!": "KNOCK ON IT!", "CẮN ĐỨT BÁNH!": "BITE OFF THE WHEEL!", "SAI CHUỘT!": "SEND THE MICE!", "LUỒN PHÁO!": "DUCK THE CRACKERS!", "ĐÁ TIỀN TRẢ!": "KICK THE COINS BACK!", "SAI CẢ ĐÀN!": "SEND THE WHOLE PACK!", "CHUI VÀO BỤNG!": "DIVE INTO HIS BELLY!", "GẶM CHỐT!": "GNAW THE PEG!", "ĐẠP CỬA BỤNG!": "KICK THE BELLY DOORS!", "XÔ ĐỔ QUAN!": "TOPPLE THE MAGISTRATE!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, dodge, particle_, returnShot: replyK, bell, parry, bash, hold2, dashX, missed, finisher, firework, wagon, nuocXe, cam2, orbitCam, catAt, catRoll, burn, prev2, heavyHit, waterBreak, column, streak2, aura, past, auraColor, slashLine, windup, flowerRain, needEye,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, hoop, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, easeIn, span_, POSE } = S;
      /** place Lord Cat; speed_: 1 moving jerkily; beat: step rhythm; s: which hand slaps; vat: leaning back */
      const catG = (x, o = {}) => { Object.assign(S.b, { speed_: o.speed_ || 0, beat: o.beat || 0, wf: o.wf || 0 }); slam(x, o); };
      const lanternDragon = x => { if (random() < .5) particles(x - 2 + rnd(.6), rnd(.6), 2.3 + rnd(.6), -2, rnd(.5), rnd(.5), [.55, .16, .06], .2, .6, 0); };
      const go = (k = 1) => { emitFx("indoors", { isEnding: k > 1 }); sound("indoors", .8, k > 1 ? .55 : .75); };
      const stringCracker = (i, x, y, u) => S.A.h.push({ k: "mixHash", src: "firework", id: 40 + i, x, y, r: 1.3, t: u, T: 1, rage: false });
      const le = (x, y, z, n, v = 9) => { burst(x, y, z, n, C.gold, { v, up: 1.6, s: .34, l: 1.6, g: -11 }); burst(x, y, z, n * .5, [1, .25, .2], { v: v * .7, up: 1.4, s: .3, l: 1.4, g: -9 }); };
      const wind_ = k => { for (let i = 0; i < 3; i++) particles(rnd(9) - 4, rnd(5), .3 + 4 * random(), 9 * k, rnd(1), rnd(.5), i % 2 ? C.cream : [1, .3, .25], .18, 1.0, 0); };

      return {
        out_: w => { const u = ease(w / 1.5), x = lerp(12, 4.6, u); catG(x, { st: w > 1.65 ? "gam" : "enter", speed_: w < 1.5 ? 1 : 0, wf: w * 2.6 }); if (w < 1.5) { if (random() < .5) particles(x + rnd(3), rnd(3), 5, rnd(.5), rnd(.5), -1, random() < .5 ? C.gold : [1, .3, .25], .18, 2, -.3); } for (const t of [2.45, 2.85, 3.25]) if (past(t)) { emitFx("woodStep"); sound("stoneImpact", .7, .7); } if (past(3.8)) { emitFx("woodCat"); cry(.7); } },

        hoi: {
          pants_hideAll2: [
            parry(0, { darkness: (x, u) => { catG(x, { st: "hideAll2", k: .2 * u, s: 1, speed_: 1, beat: (S.t * 2) % 1 }); }, firefly: (x, i, k, f) => catG(x, { st: "hideAll2", k, fired: f, s: 1 }), rage: () => { emitFx("hideAll2", { s: 1 }); sound("high_1", .9, .7); } }),
            dodge("dodgeThrough", { cam2: u => cam2("t", [-3.4, -5.0, 4.6 - 1.4 * u], [.4, 0, 2.2], 62, { sharpness: .06, tiltAngle: -.1 }), cast: u => { catG(2.6, { st: "hideAll2", k: u, s: -1 }); }, darkness: q => { catG(lerp(2.6, -.8, q ** 1.4), { st: "hideAll2", k: 1, s: -1 }); slash(-3.4, -.4, 2.2 + 1.2 * (1 - q), .4 + 1.6 * q, PI - .3, C.coral, -1, q * .8); }, past: T => { catG(-.8, { st: "hideAll2", k: 1, fired: true, s: -1 }); if (past(0)) { emitFx("hideAll2", { s: -1 }); sound("high_2", 1, .6); } } }),
            bash],

          pants_shatter: [
            dodge("jump", { xm: -3, nz: 4, cam2: u => cam2("v", [-10 + u, -6.4, 1.0], [1.4, 0, 3.0 + .8 * u], 62, { sharpness: .05, tiltAngle: .06 }), cast: u => { catG(4.6, { st: "shatter", k: u }); if (past(.2)) cry(.6); }, darkness: q => { const w = lerp(.1, 1, q); catG(lerp(4.6, -3, w), { st: "shatter", k: 1, fired: true, z: 7 * sin(PI * w) + .01 }); quad(1, -3, 0, .12, 4.4, 4.4, .06, C.coral, .4 + .4 * q, true); }, past: T => { catG(-3, { st: "tired" }); if (past(0)) { emitFx("woodStomp"); waterBreak(-3, 0, .8); sound("stoneImpact", 1, .5); wavePh(-3, 0, 1); } if (T < .7) wavePh(-3, 0, 2 + 10 * T); }, fail2: () => { catG(-3, { st: "gam" }); if (past(0)) { emitFx("woodStomp"); waterBreak(-3, 0, .8); } } }),
            // climb back up the wooden body, step by step
            () => { const s = S.s, x = 1.0, boss = o => catG(x, { st: "tired", ...o });
              if (s.slot_) { boss(); catAt(lerp(-4.6, -3.0, ease(s.cast ? s.t / s.beat.enter : 1)), -.4, 0, PH, { p: POSE.test_(1.2 * s.q) }); windup(); cam2("c", [-6.4 + .8 * s.q, -4.4, .5], [x - .4, 0, 3.0], 60, { lia: .5, sharpness: .08, tiltAngle: -.06 }); return; }
              if (s.fail2) { missed(() => boss({ st: "gam" }), -8); return; }
              boss(); const k = span_(s.t, 0, .9), P = [[-3, 0], [-1.6, 1.6], [-1.3, .9], [-1.5, 3.2]], i = min(2, k * 3 | 0), f = k * 3 - i; const X = lerp(P[i][0], P[i + 1][0], f), Z = lerp(P[i][1], P[i + 1][1], f) + .9 * sin(PI * f); if (k < 1) { catAt(X, -.8, Z, PH, { p: { ...POSE.soar, pitch: .6 } }); streak2(0, X - .3, -.8, Z + .3, .35, auraColor()); } else catAt(-1.5, -.9, 3.2 + .05 * sin(S.t * 9), PH, { p: POSE.bash });
              for (const t of [.3, .6]) if (past(t)) { prev2(P[t < .4 ? 1 : 2][0] + .4, -1, P[t < .4 ? 1 : 2][1], C.cream, .5); sound("stoneImpact", .5, 1.6); } if (s.attack_ === 1) { prev2(-.9, -1.2, 3.4, C.gold, 1); sound("heavyImpact", .7, 1.3); }
              orbitCam("c2", [-.6, -.4, lerp(1.6, 3.4, k)], -1.0 + .55 * k, 7.0, lerp(.8, 3.6, k), 58, { lia: .2, sharpness: .1 }); },
            // knock on the belly: it booms, completely hollow
            () => { const s = S.s, x = 1.0, boss = o => catG(x, { st: "tired", ...o });
              if (s.slot_) { boss(); catAt(-1.5, -.9, 3.2 + .08 * sin(S.t * 9), PH, { p: { ...POSE.autoPlay(s.q), pitch: .2 } }); glow(-.9, -1.4, 3.4, .5 + 1.6 * s.q, auraColor(), .9); cam2("o", [-4.6 + .5 * s.q, -3.8, 3.6], [-.4, -.8, 3.2], 50, { lia: .35, sharpness: .2, tiltAngle: .06 }); return; }
              if (s.fail2) { missed(() => boss({ st: "gam" }), -8); return; }
              const tc = 1.15; if (s.t < tc) { const i = (s.t - .15) / .28 | 0, f = (s.t - .15) / .28 - i; boss(); catAt(-1.5 + .5 * sin(PI * clamp(f * 2)), -.9, 3.2, PH, { p: POSE.bash }); if (s.attack_ === 2) { go(1); quad(1, -.9, -1.1, 3.3, .3, 5 + i, .4, C.gold, .9); prev2(-.9, -1.4, 3.3, C.gold, .8); lanternDragon(x); } orbitCam("o2", [-.6, -.6, 3.1], -.9 + .35 * s.t, 6.0, 3.4, 54, { lia: .15, sharpness: .15, tiltAngle: .04 * (i % 2 ? 1 : -1) }); return; }
              const d = s.t - tc, v = out(d / 1.0); catG(x + 2.4 * v, { st: "stun", z: 1.4 * abs(sin(PI * 2 * v)) * (1 - v), vat: .35 * sin(PI * v) }); if (s.attack_ === 2) { go(2); heavyHit(-.6, -1.2, 3.2, auraColor(), 1.3, true); le(-.4, -1, 3.2, 26); }
              const r = span_(d, 0, .7); catAt(lerp(-1.5, -4.4, r), -.6, 3.2 * (1 - r * r) + .9 * sin(PI * r), PH, r < 1 ? { p: POSE.skin, spin: -TAU * ease(r) } : { p: POSE.stomp }); if (past(tc + .7)) splash(-4.4, -.6, 1.3); cam2("o3", [-8.0, -5.4, 1.4], [1.2, 0, 2.8], 62, { lia: .2, sharpness: .04, tiltAngle: -.04 }); }],

          pants_style_: [
            dodge("jump", { cast: u => { catG(6, { st: "style_", k: u }); if (past(.2)) emitFx("style_0"); }, darkness: q => { const x = wagon(6, -2.6, q, 1.7); catG(x, { st: "style_", k: 1, fired: true }); nuocXe(x + 2, 1.6); }, past: T => { const x = -2.6 - 18 * T; catG(x, { st: "style_", k: 1, fired: true }); if (x > -16) nuocXe(x + 2, 1.4); if (past(0)) { emitFx("style_"); sound("chargeRush", 1, .6); } if (past(.1) || past(.3)) { splash(-4, 2.2, 2); splash(-4, -2.2, 2); } } }),
            // chase the turning palanquin and bite through the axle
            () => { const s = S.s;
              if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1, x = lerp(9, 3.4, u) - .6 * s.q; catG(x, { st: "style_", k: 1, fired: true }); nuocXe(x + 2, .8); catAt(x - 4.8 + .9 * s.q, -2.4, 0, PH, { p: POSE.test_(1.2 * s.q), st: "walk", spd: 9 }); windup(); cam2("w", [x - 8.6, -5.4, .5], [x - 1.6, -1.2, .9], 58, { lia: .4, sharpness: .08, tiltAngle: .09 }); return; }
              if (s.fail2) { const x = 2.8 - 14 * s.t; missed(() => catG(x, { st: "style_", k: 1, fired: true }), -6, -2.4); return; }
              const u = out(s.t / .14), d = span_(s.t, .14, 1.0); if (s.t < 1.0) catG(2.8 - .6 * d, { st: "style_", k: 1, fired: true, vat: -.2 * sin(PI * d), flipOver: .5 * ease(d) }); else catG(2.2 + 2.4 * out((s.t - 1) / .8), { st: "stun", z: 1.8 * sin(PI * span_(s.t, 1, 1.6)), vat: .5 * sin(PI * span_(s.t, 1, 1.7)) });
              catAt(lerp(-1.1, 1.2, u) - 3.8 * out(span_(s.t, .3, 1.0)), -2.4, 1.6 * sin(PI * span_(s.t, .3, 1.0)), PH, s.t < .3 ? { p: POSE.bash } : { p: POSE.skin, spin: -TAU * ease(span_(s.t, .3, 1.0)) });
              if (s.attack_ === 2) { if (s.t < .5) { finisher(.9, -2.2, .7, 1.1, C.gold); le(.9, -2.2, .8, 14, 7); sound("stoneImpact", 1, 1.3); } else { waterBreak(2.6, 0, .7); emitFx("woodStomp"); le(2.4, -.4, 2, 24); } }
              // the wheel flies off and rolls away
              if (s.t > .14 && s.t < 1.6) { const w = s.t - .14, bx = 1.0 - 5 * w, bz = .6 + abs(sin(w * 6)) * (1.4 - w * .8); hoop(bx, -2.8, bz, .7, .14, .05, C.gold); glow(bx, -2.8, bz, 1.4, C.gold, .5); }
              if (s.t < 1.0) cam2("w2", [-4.8, -6.6, .7], [1.2, -1.2, 1.2], 60, { sharpness: .04, tiltAngle: -.08 }); else cam2("w3", [-6.4, -7.6, 2.0], [3.0, 0, 2.2], 62, { lia: .3, sharpness: .05 }); },
            bell({ slot_: x => catG(x, { st: "dazed" }) })],

          pants_indoors: [
            dodge("jump", { cast: u => { catG(4, { st: "indoors", k: u }); if (past(.3)) go(1); }, darkness: q => { catG(4, { st: "indoors", k: 1 }); wavePh(4, 0, lerp(1.5, 8, q)); }, past: T => { catG(4, { st: "indoors", k: 1 }); wavePh(4, 0, 8 + 10 * T); if (past(0)) go(1); } }),
            dodge("jump", { cast: u => { catG(4, { st: "indoors", k: 1 }); }, darkness: q => { catG(4, { st: "indoors", k: 1 }); for (let i = 0; i < 2; i++) wavePh(4, 0, max(1, lerp(-1 + 2.6 * i, 8 + 1.4 * i, q))); }, past: T => { catG(4, { st: "indoors", k: 1 }); wavePh(4, 0, 9.4 + 10 * T); if (past(0)) go(2); } }),
            // a string of wedding firecrackers snakes after you
            () => { const s = S.s, boss = () => catG(5.4, { st: "firework", k: 1 }); const thread = (n, setPhase) => { for (let i = 0; i < n; i++) { const x = 3.4 - i * 1.15, y = 1.9 * sin(i * .85 + .6) - .2; stringCracker(i, x, y, setPhase); } };
              if (s.slot_) { const u = s.cast ? s.t / s.beat.enter : 1; boss(); if (s.cast && past(.2)) emitFx("firework0"); thread(s.cast ? min(7, 1 + u * 7 | 0) : 8, .3 + .3 * s.q); catAt(-5.6, -.4, 0, PH, { p: POSE.test_(s.q) }); cam2("p", [-8.6 + .8 * s.q, -3.0, 3.4 - .8 * s.q], [.2, .2, .6], 62, { lia: .45, sharpness: .06, tiltAngle: -.08 }); return; }
              if (s.fail2) { boss(); thread(8, .9); missed(boss, -9); return; }
              const u = span_(s.t, 0, .9), x = lerp(-5.6, -2.2, u), y = -.4 - 2.0 * sin(u * PI * 2); boss(); for (let i = 0; i < 8; i++) { const t0 = .1 + .11 * (7 - i), px = 3.4 - i * 1.15, py = 1.9 * sin(i * .85 + .6) - .2; if (s.t < t0) stringCracker(i, px, py, .9); if (past(t0)) { quad(2, px, py, .7, .6, 3.4, .18, C.gold, 1); burst(px, py, .6, 16, [1, .3, .2], { v: 8, up: 1.4, s: .22, l: .8, g: -4 }); splash(px, py, .8); ORANGE.sh = max(ORANGE.sh, .3); sound("lanternPop", .5, 1.5); } }
              if (u < 1) { burn(x, y, PH + .8 * cos(u * PI * 2), 1.3); streak2(0, x - .4, y, .6, .5, auraColor()); } else catAt(x, y, 0, PH, { p: POSE.test_(.4) }); cam2("p2", [x - 4.4, y - 3.8, 1.2], [x + 2.6, y * .4, 1.0], 68, { lia: .12, sharpness: .04, tiltAngle: .1 * sin(s.t * 7) }); slashLine(.4, 1); },
            replyK(1, { rooster2: (x, u) => { catG(x, { st: "hide", k: u }); }, throwAttack: x => catG(x, { st: "hide", k: 1, fired: true, n: 1 }), rage: () => { emitFx("spit"); } }),
            particle_({ x: 3.6 })],

          pants_hide: [
            hold2({ mx: -2.6, tx: .8, Rm: 9.6, boss: u => { catG(3.4, { st: "hide", k: u, fired: u > .45 }); if (past(.1)) emitFx("hide0"); if (past(.9)) { emitFx("hide"); sound("chargeRush", 1, .45); } },
              squash2: q => { catG(3.4, { st: "hide", k: 1, fired: true }); for (let i = 0; i < 3; i++) particles(-7 + rnd(2), rnd(3), .3 + 2.6 * random(), 15, rnd(.5), .6, i % 2 ? C.gold : C.water, .2, .6, 0); if (random() < .5) splash(-2.6 + rnd(1), rnd(1), .5); }, shatter: u => catG(3.4 + .5 * u, { st: "hide", k: 1, fired: true }) }),
            // the whole pack dives into the belly to stuff it
            () => { const s = S.s, x = 3.6, boss = o => catG(x, { st: "hide", k: 1, fired: true, ...o });
              if (s.slot_) { boss(); catAt(-4.4, -.3, 0, PH, { p: { ...POSE.flaunt, pitch: -.25, mouth: .4 + .5 * s.q, puff: 1 + .6 * s.q } }); windup(); for (let i = 0; i < 3; i++) if (s.q > i * .3) hoop(-4, -.5, .5, 1.3 + i * .8, .12, .25, C.gold); cam2("z", [-7.6 + .8 * s.q, -3.2, .7], [.6, 0, 2.2], 60, { lia: .45, sharpness: .1, tiltAngle: .06 }); return; }
              if (s.fail2) { missed(() => boss(), -8); return; }
              if (past(0)) { cry(1); sound("perfect2", 1, 1.8); }
              // a stream of rats running into the belly door
              if (s.t < .55) { boss(); for (let i = 0; i < 12; i++) { const u = clamp(s.t * 3 - i * .12), X = lerp(-6, x - 1.6, u), Y = 1.6 * sin(i * 2.1) * (1 - u); if (u > 0 && u < 1) { glow(X, Y, .4 + 1.6 * u * u, .9, C.cream, .8); streak2(1, X, Y, .4 + 1.6 * u * u, .25, C.cream); if (random() < .15) splash(X, Y, .5); } } catAt(-4.4, -.3, 0, PH, { p: POSE.flaunt }); cam2("z2", [-6.0, -5.2, 2.4], [x - 1.6, 0, 1.8], 58, { sharpness: .06 }); return; }
              const d = s.t - .55; catG(x + .9 * out(d) + (s.t < 1.5 ? rnd(.14) : 0), { st: s.t < 1.5 ? "dazed" : "stun", vat: .3 * sin(PI * clamp(d / 1.6)) }); if (past(.55)) emitFx("fullBelly"); if (s.attack_ === 2) { heavyHit(x - 1.8, -1, 2.4, C.gold, s.t < 1 ? 1.2 : 1.5, s.t > 1); le(x - 2, -.4, 2.4, 30); go(s.t > 1 ? 2 : 1); }
              catAt(-4.4, -.3, .8 * sin(PI * span_(s.t, .6, 1.1)), PH, { p: POSE.flaunt }); if (s.t < 1.5) cam2("z3", [x - 6.4, -6.6, 1.0], [x - 1.0, 0, 2.6], 60, { sharpness: 0, tiltAngle: -.08 }); else cam2("z4", [-8.8, -7.2, 3.6], [1.6, 0, 2.2], 58, { lia: .4, sharpness: .05 }); },
            dashX({ rage: () => { le(4.6, -.5, 2, 40, 12); go(2); } })],
        },

        finale: [
          // 1. the lord opens wide and inhales; the rat lets go and flies straight in, the belly door slams
          () => { const s = S.s, x = 3.0, intro2 = o => catG(x, { st: "hide", k: 1, fired: true, ...o });
            if (s.slot_) { const u = s.cast ? ease(s.t / 1.6) : 1; catG(x, { st: "hide", k: u, fired: u > .5 }); if (s.cast && past(.2)) emitFx("hide0"); if (s.cast && past(1.0)) { emitFx("hide"); cry(.6); } const xm = lerp(-6, -3.6, u) + .8 * s.q; catAt(xm, -.3, 0, PH, { p: { ...POSE.kneel, puff: 1 + .4 * s.q, roll: .06 * sin(S.t * 30) } }); for (let i = 0; i < 2; i++) particles(xm - 2 + rnd(1), rnd(2), .3 + 2 * random(), 14, 0, .8, i % 2 ? C.gold : C.cream, .16, .6, 0); cam2("a1", [xm - 3.4 + .8 * s.q, -3.4, .8], [x - 1.4, -.4, 2.2], 62 - 6 * s.q, { lia: .5, sharpness: .1, tiltAngle: .08 * s.q }); return; }
            if (s.fail2) { missed(() => intro2(), -8); return; }
            const u = easeIn(span_(s.t, 0, .6)), xm = lerp(-2.8, x - 1.2, u); intro2({ fired: s.t < .65, k: s.t < .65 ? 1 : 0, st: s.t < .65 ? "hide" : "dazed" }); if (s.t < .65) { catAt(xm, -.4 * (1 - u), lerp(0, 2.1, u), PH, { p: POSE.soar, spin: -TAU * ease(u) }); streak2(0, xm - .4, 0, lerp(.4, 2.5, u), .5, auraColor()); } else catAt(x, .6, 2.0, PH, { p: POSE.kneel });
            if (s.attack_ === 1) { quad(3, x - 1.8, -.4, 2.3, .5, 8, .5, C.fire2, 1); sound("stoneImpact", 1, .5); le(x - 2, -.4, 2.3, 12); flash.a = .15; } if (past(1.0)) { go(1); splash(x, 0, 2); }
            if (s.t < .7) cam2("a2", [-4.4 + 2.4 * u, -5.0 + 1.6 * u, 1.6], [x - 1.4, -.2, 2.0], 58 - 10 * u, { sharpness: .03 }); else cam2("a3", [-3.4, -8.6, 3.0], [x, 0, 2.6], 56, { sharpness: .12 }); },
          // 2. gnawing pins inside: from outside the lord staggers, joints pop, firelight flickers through the door gap
          () => { const s = S.s, x = 3.0, p = s.slot_ && !s.cast ? clamp(s.k.pos) : 0, chew = s.slot_ && !s.cast;
            const shakeAmt = () => catG(x + rnd(.03 + .12 * p), { st: p > .75 ? "stun" : "tired", vat: .12 * sin(S.t * (4 + 14 * p)) * p });
            const indoors = () => { glow(x - 1.7, -.6, 2.2, 2 + 3 * p, C.fire2, .5); if (chew && random() < .25 + p) { const a = rnd(1), z = 2.2 + rnd(1); particles(x - 1.8, -.6, z, -5 - 4 * random(), a * 3, rnd(3), [.72, .46, .2], .22, .7, -12); if (random() < .3) { prev2(x - 1.9 + rnd(.2), -1 + a, z, C.cream, .45); sound("stoneImpact", .4, 1.6 + rnd(.4)); } } };
            if (s.slot_) { shakeAmt(); indoors(); catAt(x, .8, 1.9, PH, { p: POSE.kneel }); if (p > .5 && random() < .06) le(x - 2, -.5, 2.6, 6, 5); if (chew) ORANGE.sh = max(ORANGE.sh, .28 * p); orbitCam("a4", [x - 1.0, -.2, 2.6], -.95 + .5 * p, 8.4 - 2.6 * p, 3.4 - 1.2 * p, 56 - 4 * p, { lia: .5, sharpness: .08, tiltAngle: .09 * p * sin(S.t * 5) }); return; }
            catAt(x, .8, 1.9, PH, { p: POSE.kneel }); if (s.fail2) { catG(x, { st: "gam" }); indoors(); cam2("a5", [x - 7.8, -5.6, 2.0], [x - 1, 0, 3.0], 58, { sharpness: .08 }); return; }
            catG(x + rnd(.2), { st: "dazed" }); indoors(); if (s.attack_ === 2) { heavyHit(x - 1.6, -1, 2.4, auraColor(), 1.2, true); go(2); le(x - 1.8, -.6, 2.4, 30); sound("shockwave", .8, 1.5); } cam2("a6", [x - 7.4, -6.2, 1.2], [x - .8, 0, 2.8], 60, { lia: .12, sharpness: .03, tiltAngle: -.07 }); },
          // 3. kick the belly door open, offerings from countless weddings pour out, the rat leaps out after them
          () => { const s = S.s, x = 3.0, boss = o => catG(x, { st: "tired", ...o });
            if (s.slot_) { catG(x + rnd(.06 + .1 * s.q), { st: "tired" }); catAt(x, .8, 1.9, PH, { p: POSE.kneel }); const r = .3 + .4 * s.q; glow(x - 1.9, -.6, 2.2, 1.6 + 3 * s.q, C.fire2, r + .3); glow(x - 2.0, -.7, 2.2, .6 + s.q, C.gold, .9); if (random() < s.q) burst(x - 2, -.7, 2.2, 3, C.gold, { v: 4, s: .18, l: .5 }); cam2("a7", [x - 6.2 + 1.0 * s.q, -3.0, 2.0], [x - 1.6, -.4, 2.2], 52 - 8 * s.q, { lia: .4, sharpness: .18, tiltAngle: .05 }); return; }
            if (s.fail2) { missed(() => boss({ st: "gam" }), -8); return; }
            const u = out(span_(s.t, .08, .8)); catG(x + 1.0 * u, { st: s.t < .9 ? "hide" : "dazed", k: 1, fired: true, n: 1, vat: .28 * sin(PI * clamp(s.t / 1.2)) }); if (s.attack_ === 2) { finisher(x - 1.9, -.7, 2.3, 1.4, C.gold); emitFx("fullBelly"); le(x - 2, -.6, 2.3, 60, 13); }
            if (random() < .6 && s.t > .2) le(x - 2.2, rnd(.8), 2.2, 3, 8); catAt(lerp(x - 1.6, -4.4, u), lerp(.2, -.6, u), 2.2 * (1 - u) + 2.0 * sin(PI * u), -PH, u < 1 ? { p: POSE.skin, spin: TAU * ease(u) } : { p: POSE.stomp }); if (past(.8)) splash(-4.4, -.6, 1.5); streak2(0, S.m.x, S.m.y, S.m.z + .3, .5, auraColor());
            if (s.t < .9) cam2("a8", [-7.0, -4.2, 1.2], [x - 2.2, -.3, 2.2], 62, { sharpness: .03, tiltAngle: -.08 }); else cam2("a9", [-9.0, -7.0, 2.8], [x - 1.4, 0, 2.0], 60, { lia: .35, sharpness: .06 }); },
          // 4. push him over: the lord falls flat on his back; the bride passes through town, the whole street blames the wind
          () => { const s = S.s, x = 4.0, boss = o => catG(x, { st: "stun", ...o });
            if (s.slot_) { boss({ vat: .14 * sin(S.t * 3) }); catAt(-4.4 - .8 * s.q, -.4, 0, PH, { st: "walk", spd: 2 + 8 * s.q, p: { ...POSE.test_(1.4 * s.q), nod: .2 } }); windup(); if (random() < .5) splash(-5.2, rnd(.5), .5 + s.q); cam2("b1", [-8.4 + .9 * s.q, -3.0, .5], [x - 1, 0, 2.6], 60 - 8 * s.q, { lia: .5, sharpness: .12, tiltAngle: -.06 * s.q }); return; }
            if (s.fail2) { missed(() => boss(), -9); return; }
            const u = s.t;
            if (u < .3) { const w = easeIn(u / .3); boss(); catAt(lerp(-5.2, x - 2.2, w), -.4, 3.4 * w, PH, { p: POSE.slam }); streak2(0, S.m.x - .5, 0, S.m.z + .4, .9, auraColor()); slashLine(1, 1); KK.shutter = .1; cam2("b2", [x - 8.0, -3.6, 1.6], [x, 0, 3.0], 72, { sharpness: 0, tiltAngle: .08 }); return; }
            if (u < 2.6) { const topple = easeIn(span_(u, .45, 1.7)); catG(x + 2.4 * topple, { st: "dazed", vat: 1.45 * topple, z: .2 * topple }); if (s.attack_ === 2 && u < 1) { finisher(x - 2, -.8, 3.4, 1.4, C.gold); sound("stoneImpact", 1, .6); } const r = out(span_(u, .3, 1.1)); catAt(lerp(x - 2.2, -3.4, r), -.6, 3.4 * (1 - r) + 1.6 * sin(PI * r), PH, r < 1 ? { p: POSE.skin, spin: -TAU * ease(r) } : { p: { ...POSE.flaunt, nod: -.4 } });
              if (past(1.72)) { waterBreak(x + 4, 0, 1); emitFx("woodStomp"); le(x + 2, -.5, 3, 80, 14); sound("shockwave", 1, .6); flash.a = .25; } cam2("b3", [-7.0 + .5 * u, -8.6, .8], [x + .6, 0, lerp(3.6, 2.0, topple)], 60, { lia: .2, sharpness: 0, tiltAngle: .09 * (1 - topple) }); return; }
            // the lord lies flat, baby rats fill the street, offerings glitter
            const v = u - 2.6; catG(x + 2.4, { st: "tired", vat: 1.45, z: .2 }); if (random() < .5) glow(x - 1 + rnd(3), rnd(3), .3 + rnd(.2), .5, C.gold, .9); if (random() < .4) flowerRain(-1, 0, 1, C.gold);
            if (past(3.0)) { cry(.8); S.A.h.length = 0; }
            // baby rats parade past, red lanterns bobbing
            for (let i = 0; i < 9; i++) { const X = -10 + 2.0 * v + i * .95 - 2, Y = 2.6 + .25 * sin(i * 2), h = .6 + .15 * abs(sin(S.t * 8 + i)); if (X > -9 && X < 8) { glow(X, Y, h, i === 4 ? 2.6 : .9, i === 4 ? [1, .22, .18] : C.gold, .7); if (i === 4) beam(X - .6, Y, .4, X + .6, Y, .4, .08, [1, .25, .2]); } }
            const bow = v > 1.6 && v < 2.8 ? .45 * sin(PI * (v - 1.6) / 1.2) : 0; const wind = span_(v, 4.6, 6.4); if (wind > 0) wind_(min(1, wind * 2) * (1 - span_(v, 6.8, 7.4)));
            catAt(-3.4, -.6, 0, PH - .7 * ease(span_(v, 2.8, 3.6)), { st: "sit", p: { nod: v < 2.8 ? bow : v > 5.4 && v < 6.2 ? -.45 : -.05, turn: .5 * ease(span_(v, 3.6, 4.2)) - .5 * ease(span_(v, 5.4, 6)), mouth: v > 3.9 && v < 4.5 ? abs(sin(S.t * 18)) : 0, eye: v > 6.6 ? .25 : 1, h1: .2 * sin(S.t * 3) } });
            if (past(6.5)) sound("cry", .5, 1.6);
            if (v < 2.8) cam2("b4", [-5.0 + .4 * v, -6.6, 2.0], [-1.0 + .8 * v, 1.4, 1.0], 56, { sharpness: .15 }); else if (v < 4.8) cam2("b5", [-3.0, -4.6 + .1 * v, 1.0], [-3.2, -.2, .9], 42, { lia: .6, sharpness: .4 }); else orbitCam("b6", [-1.0, .4, 1.4], -.35 + .12 * (v - 4.8), 7.0 + 1.1 * (v - 4.8), 1.3 + .7 * (v - 4.8), 54, { lia: .9, sharpness: .12 });
          },
        ],
      };
    },
  });

  /* ============================================================ Heaven's Ledger
     pages fanning → two stamps → ink flicks → cover slam → the red-circle lie and paper whirlwind. Finisher: clamp your mouth shut, crawl through the hole, gnaw the spine, slam the covers; the ledger lies closed with exactly one hole, and the rat keeps the friends' names secret. */
  R.addFoe("ledger", {
    timer: { R: 1.6, H: .2, Z: 2.3, X: 2.6, M: 0, far_: 5.6, aura: 2.4, nz: 2.0, cast: "moonPin" },
    hoi: [
      { id: "ledger_moonPin", phase: 1, color_: .16, beat2: [returnShot(1.5, "CẮN TRẢ!"), returnShot(.1, "CẮN TRẢ!"), J("XÉ TRANG!", .5, .9, 2.4, [...rain(.35, 6, .13), [1.35, 4, 2]], { missCost: .2 })] },
      { id: "ledger_hide", phase: 1, color_: .17, beat2: [DODGE(1.8, "LẶN!"), DODGE(.15, "LẶN NỮA!"), COMBO("GẶM BÌA!")] },
      { id: "ledger_difficulty", phase: 2, color_: .17, beat2: [L("LUỒN!", 1.9, 1.0, 1.4, { missCost: .1 }), SPRING(.3), J("CẮN ĐỨT NÉT MỰC!", .4, .9, 1.35, [[.12, 2, 2]], { contact: [[.12, .5, .4]], missCost: .15 })] },
      { id: "ledger_gap", phase: 2, color_: .16, beat2: [HOLD(1.7), { ...SPIN, label: "GẶM XUYÊN BÌA!" }] },
      { id: "ledger_dual2", phase: 3, color_: .19, beat2: [J("VÀO VÒNG ĐỎ!", 2.4, 1.1, 2.2, [], { missCost: .2, cyl: 17, test_: true }), SPRING(.4), CHARGE] },
    ],
    finale: [CHARGE2(2.8, .8), CK("L", "CHUI QUA LỖ GẶM!", .6, .95, 1.5, [[.3, 2, 2]]), ATTACKS("J", "GẶM ĐỨT GÁY!", .7, .9, [[.1, 2, 2]]), CK("K", "SẬP SỔ LẠI!", .7, 1.0, 10.0, [[.3, 3, 2], [1.6, 1, 2]], { contact: [[0, .26, .5]] })],
    en: { "CẮN TRẢ!": "BITE IT BACK!", "XÉ TRANG!": "SHRED THE PAGES!", "LẶN!": "DIVE!", "LẶN NỮA!": "DIVE AGAIN!", "GẶM BÌA!": "GNAW THE COVER!", "LUỒN!": "WEAVE THROUGH!", "CẮN ĐỨT NÉT MỰC!": "BITE THROUGH THE STROKE!", "GẶM XUYÊN BÌA!": "BORE THROUGH THE COVER!", "VÀO VÒNG ĐỎ!": "INTO THE RED RING!", "CHUI QUA LỖ GẶM!": "THROUGH THE GNAWED HOLE!", "GẶM ĐỨT GÁY!": "GNAW THE SPINE!", "SẬP SỔ LẠI!": "SLAM IT SHUT!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot: replyK, slashHit, hold2, rotate_, dashX, missed, finisher, sit, cam2, orbitCam, shoulderCam, catAt, catRoll, burn, prev2, heavyHit, waterBreak, column, streak2, aura, past, auraColor, slashLine, windup, risingBits, flowerRain,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, hoop, flash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, easeIn, span_, POSE } = S;
      /** place the ledger; vat: sideways tilt, flipOver: forward/back tilt */
      const ledger = (x, o = {}) => slam(x, o);
      const RED_ = [1, .22, .18], INK_ = [.22, .15, .46];
      /** red circles drawn by the ledger; that: the real circle, baby rats run into it */
      const ringCheck = (x, y, u, tangled) => S.A.h.push({ k: "sealed", x, y, r: 3.0, t: u, T: 1, tangled: !!tangled });
      const whirlG = (x, y, k = 1) => S.A.h.push({ k: "whirl", style_: "moonPin", x, y, r: 1.5 * k, t: 1, T: .9, L: 99 });
      const paper = (x, y, z, n, v = 7) => { for (let i = 0; i < n; i++) particles(x + rnd(.6), y + rnd(.6), z + rnd(.6), rnd(v), rnd(v), rnd(v * .7), i % 3 ? [.96, .9, .74] : INK_, .24, .9, -6); };
      /** a long ink stroke from a to b */
      const sharpness = (a, b, w) => { beam(...a, ...b, w, INK_); beam(...a, ...b, w * .4, [.55, .45, 1]); if (random() < .4) { const u = random(); particles(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), rnd(1), rnd(1), -2, INK_, .3, .7, -9); } };
      const inkRain = (x, n) => { for (let i = 0; i < n; i++) particles(x + rnd(8), rnd(4), 4 + rnd(2), 0, 0, -6, INK_, .22, .9, -8); };

      return {
        out_: w => { const u = ease(w / 1.6), g = 9 * (1 - u); ledger(4.4 + sin(g) * 3 * (1 - u), { st: w < 1.6 ? "moonPin" : "gam", y: cos(g) * 2 * (1 - u), z: lerp(-1.5, 2.3, u), a: -PH + g * 1.4 }); if (w < 1.4) { if (random() < .7) paper(4.4, 0, S.b.z, 2, 6); whirlG(4.4, 0, 1 - u); } if (past(2.3)) waterBreak(4.4, 0, .4); if (past(3.7)) { emitFx("flawlessOpen"); cry(.8); } },

        hoi: {
          ledger_moonPin: [
            ...[0, 1].map(i => replyK(i ? 2 : 0, { rooster2: (x, u) => { ledger(x, { st: "moonPin", k: u }); }, throwAttack: x => ledger(x, { st: "moonPin", k: 1, vat: .25 * sin(S.t * 9) }), rage: () => { emitFx("moonPin"); sound("high_1", .7, 1.6); } })),
            // dive between the covers and tear out page after page
            () => { const s = S.s, x = 2.8, boss = o => ledger(x, { st: "dazed", ...o });
              if (s.slot_) { boss({ st: "moonPin", k: 1, z: 2.3 }); whirlG(x, 0, .5 + .5 * s.q); catAt(lerp(-4.6, -2.6, ease(s.cast ? s.t / s.beat.enter : 1)), -.2, 0, PH, { p: POSE.test_(1.2 * s.q) }); windup(); cam2("t1", [-5.8 + .6 * s.q, -3.8, .6], [x, 0, 2.2], 60, { lia: .45, sharpness: .08, tiltAngle: -.06 }); return; }
              if (s.fail2) { missed(() => boss({ st: "gam" }), -7); return; }
              const tc = 1.35; if (s.t < tc) { const u = out(s.t / .3), i = s.t / .13 | 0; boss({ x: 0, vat: .2 * sin(s.t * 24) }); catAt(lerp(-2.6, x - .9, u) + .3 * sin(s.t * 17), -.7, lerp(0, 2.0, u) + .5 * sin(i * 2.1) * u, PH + .5 * sin(i * 1.7), { p: i % 2 ? POSE.bash : POSE.swing }); if (s.attack_ === 0) { slash(x - .8, -1, 2.3 + .7 * sin(i * 2.4), 1.4, i % 2 ? -.9 : .9, C.cream, i % 2 ? -1 : 1); paper(x - .6, -.8, 2.3, 6); sound("high_2", .5, 1.8); } orbitCam("t2", [x - .6, 0, 2.2], -1.2 + 1.5 * ease(s.t / tc), 5.8, 1.4 + .8 * s.t, 58, { lia: .18, sharpness: .08, tiltAngle: .09 * sin(s.t * 9) }); slashLine(.3); return; }
              const d = s.t - tc, v = out(d / .9); ledger(x + 3.2 * v, { st: "stun", z: lerp(2.3, 1.1, v), vat: 1.0 * sin(PI * v), flipOver: -.6 * sin(PI * v) }); if (s.attack_ === 2) { heavyHit(x - .5, -.9, 2.3, auraColor(), 1.2); paper(x, -.6, 2.3, 34, 11); slash(x - .6, -1, 2.3, 2.6, PH, C.gold); }
              const r = span_(d, 0, .6); catAt(lerp(x - .9, -2.8, r), -.5, 2.0 * (1 - r * r) + sin(PI * r), PH, r < 1 ? { p: POSE.skin, spin: -TAU * ease(r) } : { p: POSE.stomp }); cam2("t3", [-7.0, -4.6, 1.0], [2.4, 0, 2.0], 60, { lia: .3, sharpness: .05 }); }],

          ledger_hide: [
            ...[0, 1].map(n => dodge(n ? "landscape" : "pullBack", { cam2: u => cam2("s" + n, n ? [-8.2, 3.6, 1.2] : [-7.4 + u, -5.4, .7], [-2, 0, 2.6], 66, { sharpness: .05, tiltAngle: n ? -.08 : .08 }), cast: u => { ledger(3.2, { st: "hide", k: n ? .3 : .3 * u, z: n ? 3 : 2.3 + 1.6 * u }); if (!n && past(.2)) emitFx("aim"); },
              darkness: q => { const x = lerp(3.2, -4, ease(min(1, q * 1.3))), z = q < .75 ? 3.6 + 3.4 * ease(q / .5) : lerp(7, .7, ((q - .75) / .25) ** 1.6); ledger(x, { st: "hide", k: .2 + .6 * q, z }); quad(1, -4, 0, .1, 3.8, 3.8, .05, RED_, .35 + .5 * q, true); },
              past: T => { ledger(-4, { st: "hide", k: 1, fired: true, z: .7 }); if (past(0)) { emitFx("sameCase", { x: -4, y: 0 }); sound("stoneImpact", 1, .5); } } })),
            chain2({ x: 3.6, lia: true, slot_: (q, u) => { const k = ease(u * 1.4); ledger(lerp(-4, 3.6, k), { st: "tired", z: lerp(.7, 1.0, k) + .5 * sin(PI * k), flipOver: .3 * sin(PI * k) }); }, cat2: (q, u) => { if (u < 1) burn(lerp(-5.6, -.8, ease(u)), -.5 * sin(PI * u), PH, .9); else catAt(-.8, 0, 0, PH, { p: POSE.test_(q) }); } })],

          ledger_difficulty: [
            // ink strokes slash across the pond, the rat slips through each gap
            () => { const s = S.s, boss = () => ledger(5, { st: "difficulty", k: 1, z: 3.4 }); const L_ = [[-4.4, 1.2], [-2.2, -1.4], [0, 1.8], [-6, -.8]];
              const drawCmd = (n, w, z) => { for (let i = 0; i < n; i++) { const [x, g] = L_[i]; sharpness([x - g * 3, -7, z], [x + g * 3, 7, z], w); } };
              if (s.slot_) { const u = s.cast ? s.t / s.beat.enter : 1; boss(); if (s.cast && past(.3)) emitFx("difficulty"); drawCmd(s.cast ? min(4, u * 4.5 | 0) : 4, .05 + .06 * s.q, .25); inkRain(0, 1); catAt(-7, -.2, 0, PH, { p: POSE.test_(s.q) }); cam2("m1", [-9.6 + .8 * s.q, -4.8, 4.6 - 1.6 * s.q], [-2.0, 0, .8], 62, { lia: .45, sharpness: .04, tiltAngle: .08 }); return; }
              if (s.fail2) { boss(); drawCmd(4, .3, .5); missed(boss, -9); return; }
              const u = span_(s.t, 0, 1.0), x = lerp(-7, -2.8, u), f = (u * 3) % 1; boss(); drawCmd(4, .12 + .2 * max(0, 1 - s.t * 2), .25 + .1 * s.t); if (s.t > 1.0) inkRain(0, 2);
              if (u < 1) { catAt(x, -.2 + 1.2 * sin(u * PI * 3), 1.5 * sin(PI * f), PH, { p: POSE.soar, spin: -TAU * ease(f) }); streak2(0, x - .4, S.m.y, S.m.z + .4, .5, auraColor()); } else catAt(x, -.2, 0, PH, { p: POSE.test_(.4) }); for (const t of [.33, .66, 1.0]) if (past(t)) { splash(S.m.x, S.m.y, 1.0); sound("dodge", .7, 1.5); }
              orbitCam("m2", [x + 1.4, 0, 1.0], -1.3 + .9 * u, 5.6, 1.3, 66, { lia: .12, sharpness: .03, tiltAngle: -.1 * sin(s.t * 6) }); slashLine(.3, 1); },
            dodge("len", { nz: 4.5, darkness: q => { ledger(4, { st: "difficulty", k: 1, z: 3.4 }); for (const e of [-1, 1]) sharpness([-4 + e * lerp(9, .4, q), -4 * e, .3], [-4 - e * lerp(2, .1, q), 4 * e, .3 + 3 * q], .14); }, past: T => { ledger(4, { st: "difficulty", k: 1, z: 3.4 }); sharpness([-8, -3, .4], [0, 3, 2.4], .22 * max(0, 1 - T)); sharpness([-8, 3, 2.4], [0, -3, .4], .22 * max(0, 1 - T)); if (past(0)) { quad(0, -4, 0, 1, 2, 9, .5, INK_, 1); burst(-4, 0, 1, 40, INK_, { v: 11, s: .34, l: .9 }); sound("shockwave", .7, 1.3); } } }),
            slashHit({ boss: () => ledger(8, { st: "difficulty", k: 1, z: 13 }), drawCmd: (x, y, z, d) => { if (d < 0) { sharpness([x - .6, y - 3.4, z - 1.6], [x + .6, y + 3.4, z + 1.6], .42); glow(x, y, z, 6, [.45, .35, 1], .5); } else for (const e of [1, -1]) sharpness([x - .6 * d, y + e * (.3 + 4 * d), z + e * (.2 + 2 * d)], [x + .6, y + e * (3.4 + 5 * d), z + e * (1.6 + 4 * d)], .34 * max(.15, 1 - d * 1.2)); } })],

          ledger_gap: [
            // the covers close like two jaws, the rat braces in the middle
            hold2({ mx: -2.2, tx: -.6, Rm: 8, boss: u => { const x = lerp(3, -1.2, ease(u)); ledger(x, { st: u > .75 ? "dazed" : "gap", k: .7, z: lerp(2.3, 1.0, ease(u)) }); if (past(.3)) { emitFx("aim"); cry(.6); } if (u > .5) paper(x - 1, 0, 1, 1, 3); },
              squash2: q => { ledger(-1.2 + rnd(.06 + .08 * q), { st: "gap", k: 1, fired: q < .6, z: .9, vat: .1 * sin(S.t * 26) * q }); for (const e of [-1, 1]) glow(-2.2, e * (.9 + 1.2 * q), .9, 1.3, C.gold, .4 * q); if (random() < .5) paper(-2.2, 0, 1.2, 1, 4); },
              shatter: u => { ledger(-1.2 + 4.4 * out(u * 1.6), { st: "dazed", z: .9 + 1.6 * sin(PI * u) + .6 * u, vat: 1.2 * sin(PI * u) }); if (past(.12)) { paper(-2, 0, 1.4, 30, 11); sound("shockwave", .9, 1.3); } } }),
            rotate_],

          ledger_dual2: [
            // the ledger writes "stand in the red circle and die": the rat runs straight in, the whole pond outside explodes
            () => { const s = S.s, c = [-4.4, -.3], boss = o => ledger(3.6, { st: "dual2", k: 1, z: 4.6, ...o });
              if (s.slot_) { const u = s.cast ? s.t / s.beat.enter : 1; boss({ k: u }); if (s.cast && past(.3)) { emitFx("dual2", {}); cry(.7); } if (s.cast && u < .5) { ringCheck(c[0], c[1], .02, false); catAt(1.6, -.2, 0, PH, { p: POSE.flaunt }); orbitCam("l0", [3.2, 0, 3.8], -.9 + .4 * u, 6.4, 3.2, 52, { sharpness: .2, tiltAngle: .07 }); return; }
                const r = ease(span_(u, .5, 1)); ringCheck(c[0], c[1], .02 + .65 * (s.cast ? r : 1) + .3 * s.q, true); if (s.cast && r < 1) burn(lerp(1.6, c[0], r), lerp(-.2, c[1], r), -PH, 1.1); else catAt(c[0], c[1], 0, PH, { p: { ...POSE.flaunt, nod: -.2 - .3 * s.q, tilt: .2 } }); cam2("l1", [c[0] - 4.6, c[1] - 4.2 + s.q, 3.0 - 1.4 * s.q], [c[0] + 3.0, 0, 2.0], 62, { lia: .5, sharpness: .06, tiltAngle: -.07 * s.q }); return; }
              ringCheck(c[0], c[1], 1, true);
              if (s.fail2) { missed(() => boss({ st: "gam" }), -8); return; }
              boss({ fired: true }); if (past(0)) { emitFx("debtClaim", { x: c[0], y: c[1], r: 3.3, indoors: true }); sound("shockwave", 1, .7); } catAt(c[0], c[1], 0, PH, { p: s.t < 1.2 ? { ...POSE.flaunt, eye: .15, nod: .1 } : { ...POSE.flaunt, mouth: .6, nod: -.4 } }); if (s.t > .4 && random() < .3) flowerRain(c[0], c[1], 1, C.gem);
              orbitCam("l2", [c[0] + .6, c[1], 1.4], -.3 + .9 * ease(s.t / 2), 7.6 + 2 * s.t, 2.4 + .8 * s.t, 58, { lia: .3, sharpness: .05 }); },
            dodge("len", { nz: 4.6, darkness: q => { ledger(3.6, { st: "pageWhirl", k: q, z: 3 }); whirlG(lerp(1, -3.6, q), 1.8, .4 + q); whirlG(lerp(1, -3.6, q), -1.8, .4 + q); }, past: T => { ledger(3.6, { st: "pageWhirl", k: 1, z: 3, fired: true }); for (const e of [-1, 1]) whirlG(-3.6 - 3 * T, e * (1.8 + T), 1.4); if (past(0)) { emitFx("pageWhirl"); sound("chargeRush", 1, 1.2); } } }),
            dashX({ rage: () => paper(4.6, -.4, 2, 40, 12) })],
        },

        finale: [
          // 1. the ledger sucks to get the words back; the rat keeps its mouth shut, clinging to the water
          () => { const s = S.s, q = s.fail2 || !s.slot_ ? 1 : s.cast ? 0 : s.q, x0 = -3.6; const boss = () => ledger(2.8, { st: "dual2", k: 1, fired: true, z: 3.0 + .4 * sin(S.t * 2) });
            if (s.fail2) { missed(boss, x0 - 4); return; }
            // hold out to the end: the ledger runs out of breath and flips back
            if (!s.slot_) { const u = out(s.t / .5); ledger(2.8 + 2.2 * u, { st: "stun", z: 3.0 - .7 * u, vat: .8 * sin(PI * u) }); if (past(.02)) { heavyHit(1.4, -.3, 2.4, C.gold, 1); paper(2.8, 0, 3, 24, 9); sound("shockwave", .7, 1.4); } catAt(x0 + 1.0 - .6 * u, 0, .25 * (1 - u), PH, { p: { ...POSE.flaunt, mouth: .8 * u, nod: -.3 } }); orbitCam("a3", [x0 + 1.6, 0, 1.6], -1.0 + .3 * u, 6.4 + 1.6 * u, 1.2, 62, { lia: .2, sharpness: .05, tiltAngle: -.06 * (1 - u) }); return; }
            boss(); const lamp_ = s.cast ? ease(s.t / 2) : 1; catAt(x0 + 1.0 * q, 0, .25 * q, PH, { p: { ...POSE.kneel, puff: 1 + 1.2 * q, mouth: 0, eye: 1 - .8 * q, roll: .08 * sin(S.t * 34) * q } });
            // the swallowed words glow in the belly, the ledger draws them out strand by strand
            glow(x0 + 1.0 * q + .1, -.3, .7 + .25 * q, .6 + 1.4 * q, C.gold, .35 + .5 * q); if (lamp_ > .6) for (let i = 0; i < 3; i++) if (q > i * .3 || !s.cast) beam(x0 + 1.0 * q + .4, -.2, .8, 1.6, .2 * (i - 1), 3.0, .015 + .05 * q * (i + 1) / 3, q > .75 ? RED_ : [.55, .45, 1]);
            for (let i = 0; i < 2; i++) particles(x0 - 2 + rnd(2), rnd(2.4), .3 + 2 * random(), 8 + 6 * q, 0, 2.4, i ? INK_ : [.96, .9, .74], .18, .7, 0); if (s.k.held) { ORANGE.sh = max(ORANGE.sh, .22 * q); if (random() < .3) splash(x0 + q, rnd(.5), .7); }
            if (s.cast && past(.4)) { emitFx("dual2", {}); cry(.8); } if (s.cast && s.t < 1.4) cam2("a1", [1.6 - .5 * s.t, -4.4, 2.4], [2.6, 0, 3.0], 48, { sharpness: .2, tiltAngle: .08 }); else orbitCam("a2", [x0 + 1.4, 0, 1.5], -1.45 + .8 * q, 8.0 - 2.6 * q, 3.0 - 2.0 * q, 58 + 4 * q, { lia: .5, sharpness: .04, tiltAngle: -.09 * q }); },
          // 2. dive through the hole you gnawed yourself, out behind the ledger
          () => { const s = S.s, x = 2.8, gust = [x - .15, -.2, 2.0], boss = o => ledger(x, { st: "hide", k: .2, z: 2.3, ...o });
            if (s.slot_) { const u = s.cast ? ease(s.t / .6) : 1; ledger(x, { st: "gap", k: .2, z: 2.3 + .1 * sin(S.t * 3) }); catAt(lerp(-2.6, -1.6, u) - .4 * s.q, -.2, 0, PH, { p: POSE.test_(1.3 * s.q) }); glow(...gust, .9 + .5 * s.q + .15 * sin(S.t * 8), C.gold, .9); beam(-1.4, -.2, .6, ...gust, .02 + .03 * s.q, C.gold); windup(); cam2("b1", [-5.4 + 1.2 * s.q, -1.8, .7], [x, -.2, 2.0], 50 - 8 * s.q, { lia: .5, sharpness: .15, tiltAngle: .05 }); return; }
            if (s.fail2) { missed(() => boss({ st: "gap", k: 1, fired: true }), -6); return; }
            const u = span_(s.t, 0, .55), v = out(span_(s.t, .55, 1.1)); if (s.t < .55) { ledger(x, { st: "gap", k: u, z: 2.3 }); catAt(lerp(-2.0, gust[0], easeIn(u)), -.2, lerp(0, 1.6, out(u)), PH, { p: { ...POSE.soar, pitch: 1.5 } }); catRoll(u * 14); streak2(0, S.m.x - .3, -.2, S.m.z + .4, .45, C.gold); }
            else { ledger(x, { st: "dazed", z: 2.3, a: -PH - 2.2 * ease(v), vat: .5 * sin(PI * v) }); catAt(lerp(gust[0], x + 3.6, v), -.2 - 1.0 * v, 1.6 + 1.4 * sin(PI * v) - 1.6 * v * v, lerp(PH, -PH, ease(v)), v < 1 ? { p: POSE.skin, spin: -TAU * ease(v) } : { p: POSE.stomp }); }
            if (s.attack_ === 2) { finisher(...gust, 1.1, C.gold); paper(...gust, 30, 10); } if (s.t < .55) cam2("b2", [-1.0 + 1.6 * u, -4.4, 2.0], [gust[0], 0, gust[2]], 46, { sharpness: .08 }); else cam2("b3", [x + 6.6, -4.2, 1.2], [x + .6, -.3, 2.0], 62, { sharpness: .04, tiltAngle: -.08 }); },
          // 3. gnaw through the spine thread from behind, pages burst out
          () => { const s = S.s, x = 2.8, p = s.slot_ && !s.cast ? clamp(s.k.pos) : 0, chew = s.slot_ && !s.cast;
            if (s.slot_) { const u = s.cast ? ease(s.t / .7) : 1; ledger(x + rnd(.03 + .1 * p), { st: p > .7 ? "stun" : "tired", z: 2.3, a: PH, vat: .2 * sin(S.t * (5 + 15 * p)) * p }); catAt(lerp(x + 3.6, x + .9, u), -.5, lerp(0, 1.5, u) + sin(PI * u) + (chew ? .12 * sin(S.t * 34) : 0), -PH, { p: { ...POSE.bash, mouth: .5 + .5 * sin(S.t * 30) } });
              if (chew) { if (random() < .3 + p) paper(x + .3, -.5, 2.2, 2, 6); if (random() < .2) { prev2(x + .3, -.8, 2.2 + rnd(.8), C.cream, .45); sound("high_1", .35, 2 + rnd(.3)); } glow(x + .3, -.4, 2.2, 1 + 2.6 * p, C.gold, .3 + .4 * p); ORANGE.sh = max(ORANGE.sh, .24 * p); }
              if (p > .55) whirlG(x, 0, p * .8); orbitCam("c1", [x + .3, -.2, 2.2], 1.3 - .8 * p, 6.2 - 2.2 * p, 3.0 - .6 * p, 56 - 4 * p, { lia: .5, sharpness: .1, tiltAngle: -.09 * p * sin(S.t * 3) }); return; }
            if (s.fail2) { missed(() => ledger(x, { st: "gam", z: 2.3 }), -6); return; }
            const u = out(s.t / .9); ledger(lerp(x, x - .6, u), { st: "stun", z: 2.3 + 1.2 * sin(PI * u), a: PH + 5 * u, vat: sin(PI * u) }); catAt(lerp(x + .9, x + 4.4, u), -.6, 1.5 * (1 - u) + 1.8 * sin(PI * u), -PH, u < 1 ? { p: POSE.skin, spin: -TAU * ease(u) } : { p: POSE.stomp }); if (s.attack_ === 2) { heavyHit(x + .2, -.6, 2.3, auraColor(), 1.4, true); emitFx("pageWhirl"); paper(x, 0, 2.3, 50, 13); } whirlG(x, 0, 1 - u); cam2("c2", [x - 6.6, -6.0, 1.2], [x + .2, 0, 2.2], 60, { lia: .25, sharpness: .04 }); },
          // 4. kick the covers shut with a bang; the ledger lies closed with one hole left; the rat names no one
          () => { const s = S.s, x = 2.0, boss = () => ledger(x, { st: "stun", z: 2.0, a: -PH });
            if (s.slot_) { boss(); catAt(-3.4 - .5 * s.q, -.3, 0, PH, { st: "walk", spd: 2 + 8 * s.q, p: POSE.test_(1.4 * s.q) }); windup(); cam2("d1", [-6.6 + .8 * s.q, -3.0, .5], [x, 0, 2.2], 58 - 8 * s.q, { lia: .5, sharpness: .12, tiltAngle: -.06 * s.q }); return; }
            if (s.fail2) { missed(boss, -7); return; }
            const u = s.t;
            if (u < .3) { const w = easeIn(u / .3); boss(); catAt(lerp(-3.9, x - .3, w), -.4, lerp(0, 4.0, w), PH, { p: POSE.slam }); streak2(0, S.m.x - .4, 0, S.m.z + .3, .8, auraColor()); slashLine(1, 1); KK.shutter = .1; cam2("d2", [x - 5.4, -3.6, 2.2], [x, 0, 2.6], 70, { sharpness: 0, tiltAngle: .08 }); return; }
            if (u < 2.6) { const collapse_ = span_(u, .34, .5), puppet = easeIn(span_(u, .7, 1.55)), z = lerp(2.0, .5, puppet); ledger(u < 1 ? x + rnd(.08) : x, { st: collapse_ < 1 ? "gap" : "hide", k: 1, fired: true, z, a: -PH });
              catAt(x - .3 - 2.9 * out(span_(u, .55, 1.3)), -.4, max(0, (z + 1.6) * (1 - out(span_(u, .55, 1.3))) + 1.2 * sin(PI * span_(u, .55, 1.3))), PH, u < .55 ? { p: POSE.swing } : u < 1.3 ? { p: POSE.skin, spin: -TAU * ease(span_(u, .55, 1.3)) } : { p: POSE.stomp });
              if (s.attack_ === 2 && u < 1) { finisher(x - .3, -.9, 2.4, 1.5, C.gold); sound("stoneImpact", 1, .45); paper(x, 0, 2.2, 40, 12); emitFx("gap"); } if (past(1.58)) { emitFx("sameCase", { x, y: 0 }); waterBreak(x, 0, .5); sound("shockwave", .8, .8); } cam2("d3", [x - 5.6 + .6 * u, -6.2, 2.4 - .5 * u], [x - .2, 0, lerp(2.4, .9, puppet)], 58, { lia: .2, sharpness: 0, tiltAngle: -.07 * (1 - puppet) }); return; }
            const v = u - 2.6; ledger(x, { st: "hide", k: 1, fired: true, z: .45, a: -PH });
            // one glowing hole in the middle of the cover, scraps of paper drifting down
            const gust = ease(span_(v, .2, 1.4)); glow(x, -.3, 1.2, .9 * gust + .08 * sin(S.t * 3), C.gold, .85); if (random() < .25) particles(x, -.3, 1.2, rnd(.3), rnd(.3), 1.2, C.gold, .13, 1.6, 0); if (v < 2.5 && random() < .4) particles(x + rnd(4), rnd(3), 3 + rnd(1), rnd(.6), rnd(.6), -1.2, [.96, .9, .74], .2, 1.8, 0);
            const lamp_ = ease(span_(v, 1.0, 2.6)), X = lerp(x - 3.2, x - 1.7, lamp_); if (lamp_ > 0 && lamp_ < 1) burn(X, lerp(-.4, -.9, lamp_), PH, .35);
            else { const wording = v > 5.6, shakeAmt = v > 7.0 && v < 8.4 ? sin((v - 7.0) * 14) : 0; catAt(lamp_ < 1 ? x - 3.2 : x - 1.7, lamp_ < 1 ? -.4 : -.9, 0, PH - .5 * ease(span_(v, 3.0, 3.8)) + .5 * ease(span_(v, 5.6, 6.0)), { st: "sit", p: { nod: v < 3 ? .3 : wording && v < 7 ? .5 : -.1, turn: .55 * ease(span_(v, 3.4, 4.0)) * (1 - span_(v, 5.4, 5.8)) + .5 * shakeAmt, eye: v > 4.2 && v < 5.6 ? .12 : wording && v > 8.6 ? .25 : 1, mouth: v > 7.0 && v < 8.4 ? abs(sin(S.t * 20)) : 0, tilt: v > 8.6 ? .2 : 0 } }); }
            // the nicked lines at the end of the ledger appear on the water
            if (v > 5.4) { const k = ease(span_(v, 5.4, 6.4)); for (let i = 0; i < 5; i++) if (k > i * .2) glow(x - 1.0 + i * .5, -2.0, .12, .5, i === 2 ? RED_ : C.gold, .8); if (past(8.0)) sound("perfect2", .5, .7); }
            if (past(9.6)) sound("cry", .5, 1.6);
            if (v < 3.0) cam2("d4", [x - 4.4 + .4 * v, -4.8, 2.6 - .2 * v], [x - .4, -.2, .8], 48, { sharpness: .25 }); else if (v < 5.4) cam2("d5", [x - 1.6, -5.0 + .2 * (v - 3), 1.1], [x - 1.4, -.6, .9], 40, { lia: .6, sharpness: .4 }); else orbitCam("d6", [x - .7, -.8, .8], -.25 + .1 * (v - 5.4), 5.2 + .8 * (v - 5.4), 2.6 + .6 * (v - 5.4), 50, { lia: .9, sharpness: .15 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
