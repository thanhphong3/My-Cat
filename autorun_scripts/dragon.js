/* Cinematic script for the Dragon (Thìn) chapter (playing the Dragon: a wisp of mist, floating low). How to write: autorun_scripts/README.md. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, PARRY, COUNTER, KNOCK_UP, HOLD, rain, CK, CHARGE2, ATTACKS } = R;
  /** the dragon's own dodge: custom label, the world slows as the attack arrives */
  const DODGE_ = (label, enter, lead = 1.0, T = 1.3) => L(label, enter, lead, T, { contact: [[.05, .55, .4]], missCost: .06 });

  /** the chapter's shared kit, built from S */
  const onSound = S => {
    const { catAt, clamp, missed } = S;
    /** lash: c 0 lash right, 1 lash left, 2 raise high; u 0..1 is lash progress */
    const fan = (x, y, z, a, u, c = 0) => { const m = S.m; m.combo = c; m.d = .4; m.t = .39 * clamp(u); catAt(x, y, z, a, { st: "high_" }); };
    /** flying dragon: st walk ban may slam dodge rooster2 */
    const soar = (x, y, z, a, st = "walk", spd = 0) => catAt(x, y, z, a, { st, spd });
    /** frame for one beat: slot_(u lead-in 0..1, q closing circle), out_(t seconds after the hit), fail2: boss on a miss */
    const beat = o => () => { const s = S.s; if (s.slot_) o.slot_(s.cast ? clamp(s.t / s.beat.enter) : 1, s.q); else if (s.fail2) missed(() => o.fail2(s.t), o.x ?? -6); else o.out_(s.t); };
    /** dragon projectiles: da (rock), rain (raindrop), song (wave) */
    const spit = (style_, x, y, z, vx = 1, vy = 0, i = 0) => S.A.p.push({ id: 900 + i, k: "lotusPower", style_, x, y, z, vx, vy, vz: 0, t: S.t % 3 + 1 });
    /** pull clouds over the bay, k 0..1 */
    const pullClouds = k => { S.A.guard2 = k <= 0 ? 0 : 2.9 - .34 * clamp(k); };
    return { fan, soar, beat, spit, pullClouds };
  };

  /* ============================================================ Thuồng Luồng
     snap → water spout → dive then lunge → eat the offerings (throw rocks) → tail splash. Finisher: wrap a rock in mist, throw it to loosen the fake horns, lash them into the water, then the dragon puts on the real whiskers and horns and sneezes. */
  R.addFoe("watersnake", {
    timer: { R: 1.8, H: 2.3, Z: 0, X: 3.0, M: 3.1, far_: 7.0, aura: 3.4, nz: 2.3, cast: "water" },
    hoi: [
      { id: "watersnake_snap", phase: 1, color_: .17, beat2: [DODGE_("LƯỢN NGANG!", 1.6), J("QUẤT TỚI TẤP!", .6, .9, 2.5, [...rain(.42, 6, .13), [1.25, 4, 2]], { contact: [[1.25, 1.4, .35]], missCost: .3 })] },
      { id: "watersnake_spit", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), K("NHẢ MƯA!", .4, .95, 2.4, [[.6, 5, 2]], { missCost: .2 })] },
      { id: "watersnake_tumble", phase: 2, color_: .17, beat2: [DODGE_("VỌT LÊN!", 2.1), K("QUẤT XUỐNG!", .6, .95, 2.8, [[.45, 6, 2]], { contact: [[0, .3, .5]], missCost: .2 })] },
      { id: "watersnake_arcPoint", phase: 2, color_: .17, beat2: [HOLD(1.8), K("NÉM ĐÁ!", .4, .95, 2.3, [[.45, 5, 2]], { missCost: .2 })] },
      { id: "watersnake_spin2", phase: 3, color_: .19, beat2: [DODGE_("VỌT QUA SÓNG!", 1.9), DODGE_("TAN SƯƠNG!", .25, .85), J("CUỘN MÌNH!", .4, .9, 2.4, [...rain(.2, 6, .11), [1.25, 5, 2]], { missCost: .2 })] },
    ],
    finale: [CHARGE2(2.6, .8), CK("K", "NÉM ĐÁ!", .6, 1.0, 1.7, [[.45, 2, 2]], { contact: [[.2, .45, .5]] }), CK("J", "QUẤT VĂNG SỪNG!", .6, .95, 1.8, [[.3, 3, 2]], { contact: [[.1, .35, .45]] }), CK("K", "ĐỘI SỪNG THẬT!", .7, 1.0, 9.4, [[.3, 1, 1], [7.6, 1, 2]])],
    en: { "LƯỢN NGANG!": "SWERVE ASIDE!", "QUẤT TỚI TẤP!": "WHIP FLURRY!", "NHẢ MƯA!": "SPIT RAIN!", "VỌT LÊN!": "SOAR UP!", "QUẤT XUỐNG!": "WHIP IT DOWN!", "NÉM ĐÁ!": "THROW THE ROCK!", "VỌT QUA SÓNG!": "LEAP THE WAVE!", "TAN SƯƠNG!": "TURN TO MIST!", "CUỘN MÌNH!": "COIL AROUND!", "QUẤT VĂNG SỪNG!": "WHIP THE HORNS OFF!", "ĐỘI SỪNG THẬT!": "WEAR THE REAL HORNS!" },

    scene: S => {
      const { slam, emitFx, cry, cast, returnShot, wavePh, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, waterBreak, hoop, column, past, windup, ghost, blink_, finisher,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const { fan, soar, beat, spit, pullClouds } = onSound(S);
      const CINE0 = [[-6.5, 3.8], [6.8, -4.6]];
      /** place Thuồng Luồng; da: the rocks floating on the water */
      const viewAspect = (x, o = {}, skin = CINE0) => { slam(x, { ...o, b: { horns: o.horns ?? 3, offset_: o.offset_ || 0 } }); const A = S.A; A.torso = 8; A.segment = []; pullClouds(0); A.skin = skin.map(([X, Y, n], i) => ({ i, x: X, y: Y, slot_: 0, t: n ?? 9 })); };
      /** offering stands: sticky rice cakes and bananas floating around the raft before its mouth */
      const arcPoint = (x, y, puppet = 0) => { for (let i = 0; i < 5; i++) { const px = x - 2.4 + .4 * i + rnd(.02) - 2 * puppet * sin(i * 2), py = y - .8 + .3 * sin(i * 2) + 2 * puppet * cos(i * 3), z = .25 + 2.6 * sin(PI * clamp(puppet)); glow(px, py, z, .55, i % 2 ? C.gold : C.coral, .9); } };
      const spitPose = { rooster2: (x, u) => { viewAspect(x, { st: "spit", kind_: "cast", k: u }); for (let i = 0; i < 3; i++) particles(x - 2 + rnd(.6), rnd(.6), 2.6 + rnd(.6), 3 * u, 0, -1, C.water, .2, .3, 0, 0); if (past(.15)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => viewAspect(x, { st: "spit", kind_: "cast", k: 1, fired: true }), rage: () => emitFx("out_", { kind_: "cast" }) };

      return {
        out_: w => { const u = ease(w / 1.5); viewAspect(6.2 - 1.2 * u, { st: w > 1.6 ? "gam" : "resting", z: -3.4 * (1 - u), bowHead: .25 * (1 - u) }); if (w < 1.5) { if (random() < .7) splash(5 + rnd(2.5), rnd(2.5), 1.1); ripple(5 + rnd(1), rnd(1), 1.6); arcPoint(4.6, -.4); ORANGE.sh = max(ORANGE.sh, .2); } if (past(2.3)) { waterBreak(5.2, 0, .5); sound("shockwave", .7, .8); } if (past(3.55)) cry(.7); },

        hoi: {
          watersnake_snap: [
            // the eel head draws back then strikes, the dragon glides aside and turns to mist as the jaws close
            beat({ x: -7,
              slot_: (u, q) => { const x = lerp(5.8 + 1.2 * u, -2.0, q ** 1.6); viewAspect(x, { st: "snap", kind_: "fan", k: max(u * .9, q), fired: q > .7 }); soar(-4, 0, .2, PH); if (past(.3)) emitFx("announce", { kind_: "fan" }); if (q > .1) { nuocXe(x + 1.6); beam(x + 3, 0, .3, x - 1, 0, 1.8, .04 + .06 * q, C.water); } windup(); cam2("a", [-7.4 + 1.2 * q, -5.8 + .6 * q, .8], [lerp(2.5, -1.6, q), .2, 2.3], 60, { lia: .3, sharpness: .08, tiltAngle: -.07 * q }); },
              out_: t => { const v = out(t / .5), x = -2.0 - 1.4 * out(t * 3); viewAspect(x, { st: "snap", kind_: "fan", k: 1, fired: true }); soar(-4 + 1.6 * v, -2.8 * v, .2 + 1.1 * sin(PI * clamp(t / 1.1)), PH + .5 * v, t < .4 ? "dodge" : "walk", 6); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("dodge", 1, .9); sound("heavyImpact", .5, .6); splash(-4, 0, 2.6); prev2(-4, 0, 1.2, C.water, 1.2); ghost(auraColor(), .5); } orbitCam("b", [-2.4, -.8, 1.7], -.55 + .5 * ease(t / 1.2), 7.2, 1.4, 58, { sharpness: .1, tiltAngle: .07 * (1 - clamp(t)) }); },
              fail2: () => viewAspect(-3, { st: "snap", kind_: "fan", k: 1, fired: true }) }),
            // the dragon coils once around the long neck, lashing beat by beat from both sides
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(2.6, { st: "tired" }); soar(lerp(-4.4, -.9, ease(u)), -1.1, .5 + .4 * q, PH); aura(S.m.x, S.m.y, .4, 1.4, auraColor(), .3 + .4 * q); windup(); orbitCam("c", [1.2, 0, 2.2], -.9 + .25 * q, 7.6 - .8 * q, 1.3, 58, { lia: .35, tiltAngle: -.04 * q }); },
              out_: t => { if (t < 1.22) { const g = -PH + t * 5.6, x = 2.6 + 2.4 * sin(g), y = -2.4 * cos(g), z = .6 + 1.7 * t, i = S.floor(t / .2); viewAspect(2.6 + rnd(.05), { st: "dazed", bowHead: .15 * sin(t * 16) }); fan(x, y, z, ang(2.6 - x, -y), (t % .2) / .2, i % 2); if (S.s.attack_ === 0) { prev2(2.6 - .6 * sin(g), .6 * cos(g), 2.0 + .25 * i, C.cream, .8); slash(2.6, -.8, 2.2 + .2 * i, 1.5, i % 2 ? -.7 : .7, i % 2 ? C.gem : C.gold, i % 2 ? -1 : 1); } streak2(0, x, y, z + .4, .6, auraColor()); slashLine(.3); orbitCam("d", [2.6, 0, 2.6], -.7 + .7 * t, 8.4, 1.2 + 1.2 * t, 60, { lia: .2, tiltAngle: .06 * sin(t * 5) }); return; }
                const v = out((t - 1.25) / 1); if (S.s.attack_ === 2) { finisher(1.7, -.6, 3.0, 1.1); slash(1.7, -1, 3.0, 2.6, PH, C.cream); } viewAspect(2.6 + 2.4 * v, { st: "stun", z: -1.4 * v, bowHead: -.5 * sin(PI * v) }); soar(-1.6 - 2 * v, -.8, 2.2 * (1 - v) + .2, PH); if (past(1.7)) { waterBreak(5, 0, .6); } cam2("e", [-5.8, -5.6 - v, 1.0], [2.4, 0, 2.2 - .8 * v], 60, { lia: .3, sharpness: .08 }); },
              fail2: () => viewAspect(2.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }) })],

          watersnake_spit: [returnShot(0, spitPose), returnShot(1, spitPose),
            // spits rain: drops form a ring before the snout then pour down
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(4.4, { st: "tired" }); soar(-4, 0, .8 + .5 * q, PH, q > .05 ? "cam2" : "walk"); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + S.t * 3, r = 1.7 - .9 * q; if (i / 12 < .2 + q) spit("rain", -2.4, sin(a) * r, 1.4 + cos(a) * r, 1, 0, i); } glow(-2.4, 0, 1.4, .8 + 2.4 * q, C.water, .8); windup(); cam2("a", [-7.6, -3.2 + .6 * q, 2.0], [1.4, 0, 1.9], 58 - 6 * q, { lia: .4, sharpness: .1, tiltAngle: .06 * q }); },
              out_: t => { const v = out((t - .6) / 1.2); soar(-4 - .7 * sin(PI * clamp(t / .5)), 0, 1.2, PH, t < .9 ? "fire" : "walk"); if (t < .9) for (let i = 0; i < 24; i++) { const w = (t * 2.2 - i * .055); if (w > 0 && w < 1) spit("rain", lerp(-2.4, 2.8, w), sin(i * 2.4) * (1 - w) * 1.8 + rnd(.1), 1.4 + cos(i * 2.4) * (1 - w) * 1.4 + w, 1, 0, i); } if (past(.3)) sound("fire", 1, .7); if (t < .6) { viewAspect(4.4, { st: "tired" }); cam2("b", [-5.2, -4.6, 1.5], [1.2, 0, 2.0], 66, { lia: .15 }); return; } if (S.s.attack_ === 2) { heavyHit(2.8, -.4, 2.4, C.water, 1.2); splash(3, 0, 2.6); } viewAspect(4.4 + 2.2 * v, { st: "stun", z: -.9 * v, bowHead: -.6 * sin(PI * v) }); for (let i = 0; i < 4; i++) particles(b_().x - 2 + rnd(2), rnd(2), 3.5 + rnd(1), rnd(2), rnd(2), -6, C.water, .18, .5, -9); cam2("c", [-3.0, -6.4, .9], [3.4 + v, 0, 2.0], 56, { lia: .3, tiltAngle: -.05 * (1 - v) }); },
              fail2: () => viewAspect(4.4, { st: "spit", kind_: "cast", k: 1, fired: true }) })],

          watersnake_tumble: [
            // it dives, a dark shadow tracks under the dragon then bursts straight up
            beat({ x: -7,
              slot_: (u, q) => { const sx = lerp(5, -2.6, u < .35 ? 0 : (u - .35) / .65 * .55 + .45 * q), sy = 2.6 * sin(u * 5.5) * (1 - u) * (1 - q); viewAspect(sx, { y: sy, st: "tumble", kind_: "tumble", k: u, z: u < .35 ? -3.4 * ease(u / .35) : -3.4 }); if (past(.05)) { emitFx("announce", { kind_: "tumble" }); sound("stomp", 1, .6); } if (u > .35) { S.A.h.push({ k: "mixHash", src: "bind_", x: sx, y: sy, r: 2.6 + .8 * q, t: .35 + .65 * q, T: 1, rage: false }); quad(1, sx, sy, .1, 4.6 - 1.4 * q, 4.6 - 1.4 * q, .05, C.coral, .3 + .6 * q, true); } soar(-2.6, 0, .3 + .25 * q, PH); cam2("a", [-7.0, -6.6 + q, 4.8 - 1.6 * q], [-1.2, 0, .3], 56 + 6 * q, { lia: .35, sharpness: .05, tiltAngle: .05 }); },
              out_: t => { const v = out(t / .45), r = out(t / .9); viewAspect(-2.6, { st: "tumble", kind_: "tumble", k: 1, fired: true, z: -3.4 + 4.6 * v - 1.2 * ease(span_(t, .6, 1.2)) }); soar(-2.6 - 1.2 * r, 0, .5 + 6.4 * r, PH, "slam"); if (past(0)) { emitFx("out_", { kind_: "tumble" }); waterBreak(-2.6, 0, .75); sound("shockwave", 1, .7); } streak2(0, S.m.x, 0, S.m.z + .5, .7, auraColor()); slashLine(.4); cam2("b", [-8.4, -5.8, 1.0], [-2.6, 0, 1.8 + 3.2 * r], 66, { lia: .15, tiltAngle: -.08 * (1 - r) }); },
              fail2: () => viewAspect(-3, { st: "tumble", kind_: "tumble", k: 1, fired: true, z: .6 }) }),
            // from above, curls and plunges to lash the top of its head
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(-.6, { st: "tired" }); soar(lerp(-3.8, -3.2, u), 0, 6.9 + .5 * q, PH, q > .02 ? "cam2" : "walk"); aura(S.m.x, 0, S.m.z - .2, 1.6, auraColor(), .4 + .5 * q); windup(); cam2("c", [-7.2 + .5 * q, -3.4, 8.4 - .4 * q], [-.6, 0, 2.6], 56, { lia: .4, sharpness: .1, tiltAngle: .08 * q }); },
              out_: t => { if (t < .45) { const w = easeIn(t / .45); viewAspect(-.6, { st: "tired", bowHead: -.2 }); soar(lerp(-3.2, -1.6, w), 0, lerp(7.4, 3.0, w), PH, "slam"); streak2(0, S.m.x - .4, 0, S.m.z + .6, 1.0, auraColor()); slashLine(1, 1); cam2("d", [-5.0, -6.2, 3.0], [-.8, 0, 3.6], 68, { sharpness: 0, tiltAngle: .09 }); return; }
                const v = out((t - .45) / 1.1); if (S.s.attack_ === 2) { finisher(-.8, -.6, 3.0, 1.4, C.gem); slash(-.8, -1.2, 3.0, 3.2, .1, C.cream); waterBreak(-.6, 0, .9); } viewAspect(-.6 + 4.2 * v, { st: "stun", z: -2.2 * sin(PI * clamp(v * .8)), bowHead: .5 * (1 - v) }); fan(-1.8 - 2 * v, -.4, 2.6 * (1 - v) + .2, PH, span_(t, .45, .8), 2); if (past(1.3)) splash(1.6, 0, 3); cam2("e", [-6.4 - v, -6.0, 2.2 - v], [.6 + 1.6 * v, 0, 1.6], 62, { lia: .25, sharpness: .06 }); },
              fail2: () => viewAspect(-.6, { st: "gam" }) })],

          watersnake_arcPoint: [
            // it climbs up to chew the cakes; the dragon holds K, mist slips under and lifts the rock
            beat({ x: -8,
              slot_: (u, q) => { const skin = q > .02 ? [CINE0[1]] : [[-2.6, -1.6], CINE0[1]]; viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: u, fired: u > .5 }, skin); arcPoint(5.6, 0); if (S.s.cast && (past(.9) || past(1.3) || past(1.7))) emitFx("chewOffering", { x: 4.4, y: -.6, z: 2.4 }); soar(-4.6, -.6, .4, PH); if (q > 0 || S.s.k && S.s.k.held) { const m = S.m; m.stone2 = { x: -2.6, y: -1.6, i: 0 }; m.thrown = false; catPose_("borrowing", .2 * q); aura(-2.6, -1.6, .2 + 1.5 * q, 1.4, auraColor(), .4 + .6 * q); if (S.s.k.held) { ripple(-2.6, -1.6, .8 + q); ORANGE.sh = max(ORANGE.sh, .15 * q); } } S.s.cast && u < .6 ? needEye(u / .6) : orbitCam("a", [-.4, -.4, 2.0], -.85 + .3 * q, 9.6 - 2.2 * q, 1.5, 58, { lia: .5, sharpness: .06, tiltAngle: -.05 * q }); },
              out_: t => { const w = out(t / .6); viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: 1, fired: true }, [CINE0[1]]); arcPoint(5.6, 0); const m = S.m; m.stone2 = { x: -2.6, y: -1.6, i: 0 }; m.thrown = false; catPose_("borrowing", .2); spit("skin", lerp(-2.6, -3.4, w), lerp(-1.6, -1.0, w), 1.7 + 1.6 * w, 1, 0); if (past(0)) sound("missed", .8, .8); cam2("b", [-8.0, -4.4, 1.0], [.4, -.6, 2.6 + w], 62, { lia: .2 }); },
              fail2: () => viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: 1, fired: true }) }),
            beat({ x: -8,
              slot_: (u, q) => { viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: 1, fired: true }, [CINE0[1]]); arcPoint(5.6, 0); soar(-4.6, -.6, .4, PH, "cam2"); spit("skin", -3.4 - .5 * q, -1.0, 3.3 + .2 * sin(S.t * 6), 1, 0); glow(-3.4 - .5 * q, -1.0, 3.3, 1.2 + 2 * q, auraColor(), .6); windup(); cam2("c", [-9.2 + q, -3.4, 3.2], [1.6, -.4, 2.6], 56 - 6 * q, { lia: .35, sharpness: .1 }); },
              out_: t => { soar(-4.6 + 1.4 * out(t * 3), -.6, .5, PH, t < .5 ? "fire" : "walk"); if (t < .45) { const w = t / .45, x = lerp(-3.6, 3.6, w); viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: 1, fired: true }, [CINE0[1]]); spit("skin", x, lerp(-1, -.2, w), 3.3 + 1.0 * sin(PI * w), 1, 0); streak2(1, x, -.6, 3.3 + 1.0 * sin(PI * w), .8, auraColor()); cam2("d", [x - 3.6, -3.8, 3.4], [x + 1.6, 0, 3.0], 58, { sharpness: .04 }); return; }
                const v = out((t - .45) / 1); if (S.s.attack_ === 2) { heavyHit(3.6, -.4, 3.4, C.gold, 1.2); emitFx("dropFig", { x: 3.8, y: 0 }); emitFx("choke"); } viewAspect(5.6 + 1.2 * v, { st: "dazed", horns: 2, bowHead: -.4 * sin(PI * clamp(v * 1.4)) + .25 * sin(t * 18) * (1 - v) }, [CINE0[1]]); arcPoint(5.6, 0, span_(t, .45, 1.4)); if (past(1.3)) splash(4, -1, 2); cam2("e", [1.2, -6.8, 2.0], [4.6, 0, 2.6 - .5 * v], 52, { lia: .2, sharpness: .15, tiltAngle: -.04 }); },
              fail2: () => viewAspect(5.6, { st: "arcPoint", kind_: "hide", k: 1, fired: true }) })],

          watersnake_spin2: [
            // tail slaps the water, three rings spread: leap over the top
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: max(u, q), bowHead: .2 }); if (past(.2)) emitFx("announce", { kind_: "wavePh" }); if (q > .02) wavePh(3.6, 0, lerp(1, 7, q)); splash(6.5 + rnd(1), rnd(2), .6 + u); soar(-4, 0, .2, PH); cam2("a", [-10 + u, -5.6, 5.0 - u], [-.4, 0, .8], 58, { lia: .3, sharpness: .05, tiltAngle: .07 }); },
              out_: t => { viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }); wavePh(3.6, 0, 7 + 9 * t); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("shockwave", .8, 1.2); sound("jump", 1, .9); } const w = clamp(t / 1.2); soar(-4 + .8 * w, 0, .2 + 4.2 * sin(PI * w), PH, "slam"); streak2(0, S.m.x, 0, S.m.z + .5, .5, auraColor()); orbitCam("b", [-3, 0, 2.0], -.9 + .7 * ease(w), 8.2, .9, 62, { lia: .15, tiltAngle: -.06 }); },
              fail2: () => viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }) }),
            // the second wave is higher than the head: turn to mist and let it pass through
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1 }); if (past(.1)) emitFx("announce", { kind_: "wavePh" }); for (let i = 0; i < 3; i++) spit("wavePh", lerp(2, -2.8, q), (i - 1) * 1.7, 1.0 + .4 * u + .8 * q, -1, 0, i); soar(-4, 0, .4, PH); dragonCheek(q); },
              out_: t => { viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }); for (let i = 0; i < 3; i++) spit("wavePh", -2.8 - 12 * t, (i - 1) * 1.7, 1.8, -1, 0, i); soar(-4 + .6 * out(t), 0, .5, PH, t < .55 ? "dodge" : "walk"); if (past(0)) { sound("dodge", 1, .7); splash(-4, 0, 2.8); ghost(C.gem, .7); } if (past(.55)) { quad(3, -3.4, 0, 1.2, .4, 3.6, .4, auraColor(), 1); sound("appear", .9, 1.3); } cam2("c", [-6.8 + t, -4.2, 1.5], [-3.6, 0, 1.3], 52, { lia: .15, sharpness: .2 }); },
              fail2: () => viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }) }),
            // coil around the neck, hoist it off the bay and slam it down
            beat({ x: -7,
              slot_: (u, q) => { viewAspect(3.6, { st: "tired" }); soar(lerp(-4, .4, ease(u)), -.8, .8, PH); aura(S.m.x, -.8, .6, 1.6, auraColor(), .4 + .5 * q); windup(); cam2("d", [-4.4 + q, -6.8, .9], [2.6, 0, 2.6], 60 - 4 * q, { lia: .35, sharpness: .08, tiltAngle: -.06 * q }); },
              out_: t => { if (t < 1.25) { const g = t * 9, upgrade_ = ease(span_(t, .3, 1.25)) * 3.2, x = 3.6 + 1.9 * sin(g - PH), y = -1.9 * cos(g - PH), z = .5 + 2.2 * (t % .7) / .7 + upgrade_; viewAspect(3.6, { st: "dazed", z: upgrade_, bowHead: .2 * sin(t * 20) }); soar(x, y, z, g, "walk", 12); if (S.s.attack_ === 0) { prev2(3.6 + rnd(1), -.9, 1.6 + upgrade_ + rnd(1), auraColor(), .65); hoop(3.6, 0, upgrade_ * .5, 3, .8, .3, C.water); } streak2(0, x, y, z + .4, .8, auraColor()); particles(3.6 + rnd(1), rnd(1), upgrade_, rnd(1), rnd(1), -3, C.water, .2, .5, -9); cam2("e", [-2.6, -9.2, 1.4], [3.4, 0, 2.4 + upgrade_ * .8], 58, { lia: .2, sharpness: .04, tiltAngle: .05 * sin(t * 4) }); return; }
                const v = span_(t, 1.25, 1.55), z = 3.2 * (1 - easeIn(v)); if (S.s.attack_ === 2) finisher(3.2, -.8, 4.6, 1.3); viewAspect(3.6, { st: "stun", z: z - 1.2 * span_(t, 1.5, 2), bowHead: .5 }); if (past(1.55)) { waterBreak(3.6, 0, 1.1); sound("shockwave", 1, .6); } fan(.2 - 2 * out((t - 1.25)), -.8, 3.4 * (1 - span_(t, 1.4, 2.3)) + .3, PH, span_(t, 1.25, 1.6), 2); cam2("f", [-5.6, -8.0, 2.4], [2.6, 0, 1.8], 60, { lia: .3, tiltAngle: -.04 }); },
              fail2: () => viewAspect(3.6, { st: "spin2", kind_: "wavePh", k: 1, fired: true }) })],
        },

        finale: [
          // 1. it slithers onto the stand to chew the cakes; mist wraps the big rock and slowly lifts it out of the water
          beat({ x: -8,
            slot_: (u, q) => { viewAspect(5.8, { st: "arcPoint", kind_: "hide", k: u, fired: u > .4 }, []); arcPoint(5.8, 0); if (S.s.cast && past(1.2)) emitFx("chewOffering", { x: 4.4, y: -.6, z: 2.4 }); const m = S.m; m.stone2 = { x: -2.4, y: -1.2, i: 2 }; m.thrown = false; if (q > 0 || S.s.k && S.s.k.held) { soar(-5, -.4, .4, PH); catPose_("borrowing", .2 * q); aura(-2.4, -1.2, .3 + 1.7 * q, 1.8, auraColor(), .3 + .7 * q); ripple(-2.4, -1.2, .6 + 1.4 * q); if (S.s.k.held) ORANGE.sh = max(ORANGE.sh, .25 * q); } else { soar(-5, -.4, .4, PH); ROCKS(-2.4, -1.2); } if (S.s.cast && u < .55) needEye(u / .55); else orbitCam("k1", [-1.8, -.6, 1.6], -1.4 + .9 * q, 7.8 - 1.4 * q, .8 + .5 * q, 60, { lia: .5, sharpness: .05, tiltAngle: .07 * q }); },
            out_: t => { const w = out(t / .7); viewAspect(5.8, { st: "arcPoint", kind_: "hide", k: 1, fired: true }, []); arcPoint(5.8, 0); soar(-5, -.4, .4 + .8 * w, PH, "cam2"); spit("skin", -2.6, -1.0, 1.7 + 2.6 * w, 1, 0); aura(-2.6, -1, 1.7 + 2.6 * w, 1.4, auraColor(), .7); if (past(0)) { waterBreak(-2.4, -1.2, .45); sound("appear", .8, .8); } for (let i = 0; i < 3; i++) particles(-2.6 + rnd(.5), -1 + rnd(.5), 1.4 + 2.6 * w, 0, 0, -3, C.water, .16, .5, -9); cam2("k1b", [-7.8, -3.6, .6], [-1.6, -.8, 2.6 + 1.2 * w], 58, { lia: .25 }); },
            fail2: () => viewAspect(5.8, { st: "arcPoint", kind_: "hide", k: 1, fired: true }) }),
          // 2. fling the rock right at the tie: the horns slip askew
          beat({ x: -8,
            slot_: (u, q) => { viewAspect(5.8, { st: "arcPoint", kind_: "hide", k: 1, fired: true }, []); arcPoint(5.8, 0); soar(-5, -.4, 1.2, PH, "cam2"); spit("skin", -2.6 - 1.2 * q, -1.0, 4.3 + .3 * q, 1, 0); glow(-2.6 - 1.2 * q, -1, 4.3, 1 + 3 * q, auraColor(), .7); windup(); cam2("k2", [-9.4 + 1.6 * q, -2.6, 4.6 - .6 * q], [3.8, -.2, 2.8], 54 - 8 * q, { lia: .45, sharpness: .12, tiltAngle: -.06 * q }); },
            out_: t => { soar(-5 + 2 * out(t * 3), -.4, 1.2 - .6 * out(t), PH, t < .5 ? "fire" : "walk"); if (t < .45) { const w = t / .45, x = lerp(-3.8, 3.9, w), z = lerp(4.6, 3.6, w) + 1.2 * sin(PI * w); viewAspect(5.8, { st: "gam" }, []); spit("skin", x, lerp(-1, -.3, w), z, 1, 0); streak2(1, x, -.5, z, 1.1, auraColor()); slashLine(.7); cam2("k2b", [x - 3.2, -3.4, z + .3], [x + 2, -.2, z - .3], 60, { sharpness: 0 }); return; }
              const v = out((t - .45) / 1.1); if (S.s.attack_ === 2) { finisher(3.9, -.5, 3.8, 1.2, C.gold); burst(3.9, -.5, 3.8, 30, C.gold, { v: 9, s: .2, l: .9, g: -10 }); emitFx("rummage"); sound("stun", 1, 1.2); } viewAspect(5.8 + 1.4 * v, { st: "dazed", horns: 1, bowHead: -.6 * sin(PI * clamp(v * 1.3)) + .15 * sin(t * 14) }, []); arcPoint(5.8, 0, span_(t, .45, 1.5)); spit("skin", 3.9 - 1.6 * v, -.3 - 2 * v, max(.1, 3.8 - 4.2 * v * v + 1.4 * sin(PI * v)), -1, -1); if (past(1.5)) splash(2.3, -2.3, 2); cam2("k2c", [.4, -6.2, 3.0], [5.0, 0, 3.2 - .7 * v], 50, { lia: .2, sharpness: .18, tiltAngle: .06 }); },
            fail2: () => viewAspect(5.8, { st: "arcPoint", kind_: "hide", k: 1, fired: true }) }),
          // 3. circle just above the water then slam the whole body into the dangling horns
          beat({ x: -8,
            slot_: (u, q) => { viewAspect(4.4, { st: "stun", horns: 1 }, []); const g = -PH - 1.6 * (1 - u) ; soar(lerp(-4.4, -1.4, u), -2.6 * sin(PI * u), .5 + 1.6 * q, PH, "walk", 8); aura(S.m.x, S.m.y, S.m.z, 1.7, auraColor(), .4 + .6 * q); windup(); cam2("k3", [-5.2 + .5 * q, -5.8, .55], [2.8, 0, 3.0], 62 - 6 * q, { lia: .35, sharpness: .08, tiltAngle: -.08 * q }); },
            out_: t => { if (t < .3) { const w = easeIn(t / .3); viewAspect(4.4, { st: "stun", horns: 1 }, []); fan(lerp(-1.4, 1.6, w), -1.0, lerp(2.1, 3.3, w), PH, .25 + .75 * w, 2); streak2(0, S.m.x, S.m.y, S.m.z + .4, 1.2, auraColor()); slashLine(1, 1); KK.shutter = .08; cam2("k3b", [-3.4, -5.6, 2.4], [3.0, 0, 3.2], 70, { sharpness: 0, tiltAngle: .08 }); return; }
              const v = out((t - .3) / 1.3); if (S.s.attack_ === 2) { finisher(2.6, -.8, 3.5, 1.5); slash(2.6, -1.4, 3.6, 3.4, -.5, C.cream); emitFx("dropFig", { x: 2.8, y: 0 }); sound("shockwave", .9, 1.2); } viewAspect(4.4 + 2.0 * v, { st: "stun", horns: 0, z: -1.6 * ease(span_(t, .5, 1.4)), bowHead: -.7 * sin(PI * v) }, []); fan(1.6 - 3.4 * v, -1.0, 3.3 * (1 - v) + .5 + 1.4 * sin(PI * v), PH, clamp((t - .3) * 4 + .9), 2);
              const hx = 2.6 + 4.2 * v, hz = max(.1, 3.6 + 5 * sin(PI * v * .9) - 3.6 * v); glow(hx, -1.2 - 2 * v, hz, 1.3, C.gold, .8); particles(hx, -1.2 - 2 * v, hz, rnd(1), rnd(1), 0, C.gold, .28, .5, -5); if (past(1.4)) { waterBreak(6.8, -3.2, .5); sound("jump", .9, .7); } cam2("k3c", [-3.8, -8.2, 1.4], [3.8, -.8, 3.0 - .8 * v], 60, { lia: .2, sharpness: .05, tiltAngle: -.05 * (1 - v) }); },
            fail2: () => viewAspect(4.4, { st: "gam", horns: 1 }, []) }),
          // 4. the horns plop into the water, it's embarrassed; the dragon disperses to peek at the stone stand, puts on the real whiskers and horns and sneezes
          beat({ x: -8,
            slot_: (u, q) => { viewAspect(4.0, { st: "stun", horns: 0, z: -1.2 }, []); soar(-3.2, -.6, .8 + .3 * q, PH); glow(-1.2, 1.2, .2, 1 + 2 * q, C.gold, .5 + .4 * q); ripple(-1.2, 1.2, .5 + q); cam2("k4", [-6.6 + q, -5.0, 2.2], [.4, .4, 1.1], 52, { lia: .5, sharpness: .14 }); },
            out_: t => {
              if (t < 2.4) { const v = ease(t / 2); viewAspect(4.0, { st: "still", horns: 0, z: -1.2 - .5 * v, bowHead: .2 + .35 * v }, []); arcPoint(4.0, 0, span_(t, .3, 1.6)); soar(-2.4, -1.0, .5, PH + .2); if (past(.3)) { splash(5.6, -2.6, 2.4); ripple(5.6, -2.6, 2.6); sound("jump", .8, .6); } glow(5.6, -2.6, .1, 2 * (1 - v), C.gold, .8); cam2("k4b", [-.6 + .5 * v, -5.2, 2.0 - .3 * v], [4.0, 0, 1.4], 48, { sharpness: .3 }); return; }
              if (t < 4.6) { const v = (t - 2.4) / 2.2; viewAspect(4.0, { st: "still", horns: 0, z: -1.9, bowHead: .5 + .08 * sin(t * 3) }, []); S.A.torso = 0; soar(lerp(-2.4, -1.2, v), lerp(-1.0, .8, v), .9 - .6 * ease(v), PH - .5 * v); glow(-1.2, 1.4, .1, 2.2 + sin(t * 5) * .3, C.gold, .7); if (random() < .5) particles(-1.2 + rnd(.6), 1.4 + rnd(.4), .2, 0, 0, 1.6, C.gold, .14, 1, 0, 0); orbitCam("k4c", [-1.3, .8, .8], -.55 + .4 * v, 5.4, 1.9, 50, { lia: .8, sharpness: .25 }); return; }
              const v = t - 4.6, dual2 = v > 1.0; if (past(5.6)) { quad(3, -1.2, .8, 1.2, .4, 5, .7, C.gold, 1); burst(-1.2, .8, 1.4, 36, C.gold, { v: 5, s: .18, l: 1, g: -2 }); sound("appear", 1, 1.1); sound("lotusBurst3", .7, 1.1); }
              viewAspect(4.0, { st: v > 3.2 ? "gam" : "still", horns: 0, z: -1.9 + 1.0 * ease(span_(v, 3.0, 3.6)), bowHead: .45 - .6 * ease(span_(v, 3.0, 3.6)) }, []); S.A.torso = dual2 ? 3 : 0;
              const speedRank = span_(v, 2.0, 2.8), xi = v > 2.8 && v < 3.3; soar(-1.2 - (xi ? .5 * sin(PI * (v - 2.8) / .5) : 0), .8, .5 + .5 * ease(span_(v, 1, 1.8)) + .25 * ease(speedRank) * (xi ? 0 : 1) + (speedRank > 0 && speedRank < 1 ? rnd(.03) : 0), PH - .55, speedRank > 0 && speedRank < 1 ? "cam2" : xi ? "fire" : "walk");
              if (past(7.45)) { sound("stomp", .8, 1.7); ORANGE.sh = .5; for (let i = 0; i < 26; i++) particles(-.4, .4, 1.2, 4 + rnd(3), -2 + rnd(2), rnd(1.5), C.cream, .5, .7, 0, .2); hoop(-.4, .4, .4, 5, 1.2, .5, C.water); }
              if (v < 3.4) orbitCam("k4d", [-1.1, .6, 1.3 + .2 * ease(span_(v, 1, 2))], -.25 + .06 * v, 4.4 - .25 * ease(v / 3), 1.6, 46, { lia: .5, sharpness: .45 }); else orbitCam("k4e", [1.2, .4, 1.3], -.1 + .1 * (v - 3.4), 7.4 + .5 * (v - 3.4), 2.0 + .4 * (v - 3.4), 50, { lia: 1.0, sharpness: .25 }); },
            fail2: () => viewAspect(4.0, { st: "stun", horns: 0, z: -1.2 }, []) }),
        ],
      };
      /* ---- Thuồng Luồng's own extras */
      function nuocXe(x) { if (random() < .7) splash(x + .8, rnd(.8), .9); particles(x + 1.2, rnd(.8), .4 + random(), 5, rnd(1), 1.5, C.water, .2, .5, -6); }
      /** catAt resets m.t, so set the rock lift afterwards */
      function catPose_(st, k) { const m = S.m; S.catAt(m.x, m.y, m.z, PH, { st }); m.t = k; }
      function b_() { return S.b; }
      function dragonCheek(q) { orbitCam("m", [-4, 0, 1.2], -PH + .75 - .2 * q, 4.8 - .6 * q, 1.0, 58, { lia: .25, sharpness: .15, tiltAngle: .06 }); }
      function ROCKS(x, y) { S.A.skin = [{ i: 2, x, y, slot_: 0, t: 9 }]; }
    },
  });

  /* ============================================================ The Headless God
     fan flick → wind blows the body apart → fan chop → whirlwind → kite snaps its string. Finisher: gather yourself, weave through the last gust, wrap the fan, then tell him his child is laughing out in the fields. */
  R.addFoe("beheaded", {
    timer: { R: 1.2, H: 2.1, Z: 0, X: 2.6, M: 2.9, far_: 6.0, aura: 2.8, nz: 2.0, cast: "kite" },
    hoi: [
      { id: "beheaded_fanSwipe", phase: 1, color_: .17, beat2: [PARRY(1.5), DODGE_("TAN DƯỚI QUẠT!", .15, .85, .9), J("QUẤT LIỀN TAY!", .5, .9, 2.3, [...rain(.3, 5, .14), [1.2, 4, 2]], { contact: [[1.2, 1.34, .35]], missCost: .25 })] },
      { id: "beheaded_shuttle", phase: 1, color_: .17, beat2: [HOLD(1.8), J("NHẶT KHÚC!", .4, .9, 2.0, [[1.25, 3, 2]], { missCost: .2 })] },
      { id: "beheaded_slam", phase: 2, color_: .17, beat2: [DODGE_("TRÁNH QUẠT!", 1.9), KNOCK_UP, K("QUẤT XUỐNG!", .4, .95, 2.6, [[.4, 6, 2]], { contact: [[0, .28, .5]], missCost: .2 })] },
      { id: "beheaded_whirl", phase: 2, color_: .17, beat2: [DODGE_("LUỒN TRÁI!", 1.6), DODGE_("LUỒN PHẢI!", .2, .85), J("XOÁY NGƯỢC!", .4, .9, 2.4, [...rain(.2, 6, .11), [1.2, 5, 2]], { missCost: .2 })] },
      { id: "beheaded_kite", phase: 3, color_: .19, beat2: [COUNTER(1.6), COUNTER(.1), K("BỔ NHÀO!", .5, .95, 3.0, [[.55, 7, 2]], { contact: [[0, .4, .55]], missCost: .2 })] },
    ],
    finale: [ATTACKS("J", "GOM KHÚC!", .9, 1.0, [[.1, 1, 1]]), CK("L", "LUỒN QUA GIÓ!", .8, 1.0, 1.6, [], { contact: [[.1, .5, .5]] }), CK("K", "QUẤN LẤY QUẠT!", .6, .95, 2.0, [[.55, 3, 2]], { contact: [[.3, .55, .5]] }), CK("J", "KỂ CHUYỆN CON!", .9, 1.1, 9.6, [[.6, 1, 1], [2.4, 1, 1]])],
    en: { "TAN DƯỚI QUẠT!": "MELT UNDER THE FAN!", "QUẤT LIỀN TAY!": "KEEP WHIPPING!", "NHẶT KHÚC!": "PICK UP THE PIECES!", "TRÁNH QUẠT!": "DODGE THE FAN!", "QUẤT XUỐNG!": "WHIP IT DOWN!", "LUỒN TRÁI!": "SLIP LEFT!", "LUỒN PHẢI!": "SLIP RIGHT!", "XOÁY NGƯỢC!": "SPIN AGAINST IT!", "BỔ NHÀO!": "PLUNGE!", "GOM KHÚC!": "GATHER YOURSELF!", "LUỒN QUA GIÓ!": "THREAD THE GALE!", "QUẤN LẤY QUẠT!": "COIL THE FAN!", "KỂ CHUYỆN CON!": "TELL HIM ABOUT HIS SON!" },

    scene: S => {
      const { slam, emitFx, cry, cast, returnShot, parry, particle_, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, waterBreak, hoop, column, past, windup, ghost, finisher,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, easeIn, span_ } = S;
      const { fan, soar, beat, spit, pullClouds } = onSound(S);
      /** loose body segments drifting: ds = [[x, y, z, a]] */
      const segment = ds => { S.A.segment = ds.map(([x, y, z, a = 0], i) => ({ id: 60 + i, x, y, z, a: a + i, t: 0, L: 9 })); S.A.torso = max(1, 8 - ds.length); };
      const torso = (x, o = {}) => { slam(x, { ...o, b: { lang: o.lang || 0 } }); const A = S.A; A.torso = 8; A.segment = []; A.skin = []; pullClouds(0); };
      /** wind stream from the fan toward the dragon */
      const wind = (k, x = 3) => { for (let i = 0; i < 6; i++) particles(x - rnd(1.5), rnd(2.8), .3 + 3 * random(), -20 * k, rnd(1.5), rnd(.4), i % 2 ? C.cream : C.water, .2, .5, 0, .1); if (random() < .4 * k) splash(rnd(5), rnd(3), .7); };
      const whirl = (x, y, r = 1.5, i = 0) => S.A.h.push({ k: "whirl", style_: "whirl", id: 70 + i, x, y, r, t: 2, T: 1, L: 9 });
      const fanSweep = { darkness: x => torso(x, { st: "fanSwipe", kind_: "fan", k: 1 }), firefly: (x, i, k, f) => torso(x, { st: "fanSwipe", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1 }), rage: () => { emitFx("out_", { kind_: "fan" }); sound("sweep", .9, .8); } };
      const kiteFan = { rooster2: (x, u) => { torso(x, { st: "kite", kind_: "cast", k: u }); for (let i = 0; i < 3; i++) if (u > .2 * i) cast(x - 1 + i * .9, -1.4 - .5 * i, 3.2 + .6 * sin(S.t * 3 + i), -PH, false, 1); if (past(.15)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => torso(x, { st: "kite", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("dodge", .8, 1.3); } };

      return {
        out_: w => { const u = easeIn(w / 1.0); torso(4.8, { st: w > 1.6 ? "gam" : "fanSwipe", kind_: w > 1.6 ? "" : "fan", k: w < 1.6 ? .5 + .5 * sin(w * 9) : 0, z: 11 * (1 - u) }); if (w > .9 && w < 1.8) wind(1.2, 4); if (past(3.0)) { waterBreak(4.8, 0, .55); emitFx("out_", { kind_: "fan" }); sound("shockwave", .8, 1); } if (past(3.6)) { cry(.8); sound("sweep", 1, .7); } },

        hoi: {
          beheaded_fanSwipe: [parry(0, fanSweep),
            // fan sweeps at head height: turn into patches of mist drifting under the ribs
            beat({
              slot_: (u, q) => { torso(1.9, { st: "fanSwipe", kind_: "fan", k: max(u, q), s: -1 }); soar(-1.6, 0, .3, PH); beam(.6, 3 - 2 * q, 2.0, -2.4, -3 * q, 1.4, .03 + .08 * q, C.coral); cam2("a", [-2.2 - q, -5.0 + q, .5], [0, 0, 1.6], 60, { lia: .25, sharpness: .1, tiltAngle: .08 * q }); },
              out_: t => { torso(1.9, { st: "fanSwipe", kind_: "fan", k: 1, fired: true, s: -1 }); soar(-1.6 + 1.2 * out(t * 2), 0, .15, PH, t < .5 ? "dodge" : "walk"); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .7); sound("dodge", .9, 1); slash(-.8, -.8, 1.8, 3, .15, C.cream); } wind(max(0, 1 - t)); cam2("b", [-4.4, -3.4, .7], [.4, 0, 1.5], 62, { lia: .2, tiltAngle: -.06 }); },
              fail2: () => torso(1.9, { st: "fanSwipe", kind_: "fan", k: 1, fired: true }) }),
            // shoot up to the neck and lash repeatedly into the tuft of wind where the head should be
            beat({
              slot_: (u, q) => { torso(2.6, { st: "tired" }); soar(lerp(-1, .2, u), 0, .3 + 2.2 * ease(u), PH); aura(S.m.x, 0, S.m.z, 1.4, auraColor(), .3 + .4 * q); windup(); cam2("c", [-3.8 + .4 * q, -4.6, 2.4], [2.0, 0, 2.8], 56, { lia: .35, sharpness: .1, tiltAngle: -.05 * q }); },
              out_: t => { if (t < 1.2) { const i = floor(t / .2), y = i % 2 ? .9 : -.9; torso(2.6 + .2 * t + rnd(.05), { st: "dazed", bowHead: .2 }); fan(.9 + .15 * t, y * .7, 2.5 + .25 * sin(i * 2), PH - y * .5, (t % .2) / .2, i % 2); if (S.s.attack_ === 0) { prev2(2.4, -.4 * y, 3.0, C.cream, .8); burst(2.6, 0, 3.3, 10, C.water, { v: 6, s: .25, l: .5, g: 0 }); } orbitCam("d", [2.0, 0, 2.9], -1.0 + .8 * t, 5.6, 2.4, 56, { lia: .15, sharpness: .15, tiltAngle: .06 * sin(t * 6) }); return; }
                const v = out((t - 1.2) / .9); if (S.s.attack_ === 2) finisher(2.2, -.6, 3.0, 1.1); torso(2.8 + 2.6 * v, { st: "stun", z: 1.4 * sin(PI * v), flipOver: -.7 * sin(PI * v) }); fan(.9 - 1.8 * v, 0, 2.5 * (1 - v) + .3, PH, span_(t, 1.2, 1.6), 2); if (past(2.0)) splash(5.4, 0, 2.6); cam2("e", [-3.4, -6.2, .9], [3.0 + v, 0, 2.0], 58, { lia: .25 }); },
              fail2: () => torso(2.6, { st: "fanSwipe", kind_: "fan", k: 1, fired: true }) })],

          beheaded_shuttle: [
            // brace against the wind; segments get torn off and drift back
            beat({ x: -8,
              slot_: (u, q) => { torso(4.6, { st: "shuttle", kind_: "wind", k: u, fired: u > .5 }); if (past(.15)) { emitFx("announce", { kind_: "wind" }); sound("dodge", 1, .45); } if (u > .4) wind(.6 + .6 * q); const n = q > 0 ? 3 : u > .75 ? 2 : u > .55 ? 1 : 0, ds = []; for (let i = 0; i < n; i++) ds.push([-4.6 - 1.3 * i - q, (i % 2 ? 1.6 : -1.4) + .2 * sin(S.t * 4 + i), .9 + .5 * i + .2 * sin(S.t * 5 + i), S.t * 3]); segment(ds); soar(-2.4 - .6 * u + .4 * q + (S.s.k && S.s.k.held ? rnd(.04) : 0), 0, .5, PH); if (!S.s.cast) aura(S.m.x, 0, .5, 1.3 + q, auraColor(), .4 + .6 * q); if (S.s.cast && u < .5) needEye(u * 2); else orbitCam("a", [-1.6, 0, 1.6], -1.25 + .35 * q, 8.4 - 1.8 * q, 1.5 - .5 * q, 60 + 5 * q, { lia: .5, sharpness: .03, tiltAngle: .09 * q }); },
              out_: t => { torso(4.6, { st: "shuttle", kind_: "wind", k: 1, fired: true }); wind(max(0, 1 - 1.4 * t)); segment([0, 1, 2].map(i => [-5.6 - 1.3 * i, (i % 2 ? 1.6 : -1.4), .9 + .5 * i, S.t * 2])); soar(-2 + 1.4 * out(t), 0, .5, PH, "walk", 9); if (past(0)) sound("high_2", .8, .8); cam2("b", [-8.8, -5.6, 1.8], [-2.4, 0, 1.3], 58, { lia: .3 }); },
              fail2: () => torso(4.6, { st: "shuttle", kind_: "wind", k: 1, fired: true }) }),
            // swing back to pick up each segment, then charge straight in once whole
            beat({ x: -8,
              slot_: (u, q) => { torso(4.6, { st: "tired" }); segment([0, 1, 2].map(i => [-5.0 - .9 * i, (i % 2 ? 1.8 : -1.8), 1.0 + .3 * i + .2 * sin(S.t * 3 + i), S.t])); soar(-1.6 - .8 * q, 0, .8, PH - 3.0 * q); windup(); cam2("c", [1.0, -5.6, 2.4], [-4.2, 0, 1.1], 58, { lia: .45, sharpness: .12 }); },
              out_: t => { if (t < .7) { const i = min(2, floor(t / .23)), w = clamp((t - i * .23) / .23), P = [[-1.6, 0, .8], [-5.0, -1.8, 1.0], [-5.9, 1.8, 1.3], [-6.8, -1.8, 1.6]], x = lerp(P[i][0], P[i + 1][0], w), y = lerp(P[i][1], P[i + 1][1], w), z = lerp(P[i][2], P[i + 1][2], w); torso(4.6, { st: "tired" }); segment([0, 1, 2].filter(j => j > i - (w > .9 ? 0 : 1)).map(j => [...P[j + 1], S.t])); soar(x, y, z, ang(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), "walk", 14); if (past(.22) || past(.45) || past(.68)) { emitFx("pickSegment", { x, y }); sound("appear", .6, 1.4); } streak2(0, x, y, z + .5, .5, auraColor()); cam2("d", [-2.0, -7.2, 3.6], [-4.8, 0, .8], 62, { lia: .1 }); return; }
                if (past(.72)) { quad(3, -6.8, -1.8, 1.6, .4, 5, .5, C.gold, 1); sound("lotusBurst3", .8, 1.2); }
                if (t < 1.25) { const w = easeIn((t - .7) / .55); torso(4.6, { st: "gam" }); fan(lerp(-6.8, 2.0, w), lerp(-1.8, -.5, w), lerp(1.6, 2.3, w), PH, .2 + .8 * w, 2); streak2(0, S.m.x, S.m.y, S.m.z + .4, 1.0, C.gold); slashLine(1, 1); cam2("e", [-6.6, -5.0, 1.8], [1.0, 0, 2.2], 70, { lia: .1, tiltAngle: .08 }); return; }
                const v = out((t - 1.25) / .75); if (S.s.attack_ === 2) { finisher(3.6, -.6, 2.4, 1.3, C.gold); slash(3.6, -1.2, 2.4, 2.8, .7, C.cream); } torso(4.6 + 2.6 * v, { st: "stun", z: 1.6 * sin(PI * v), flipOver: -.9 * sin(PI * v) }); soar(2.0 - 3 * v, -.5, 2.3 * (1 - v) + .4, PH); if (past(1.9)) splash(7, 0, 2.6); cam2("f", [-2.0, -6.8, 1.0], [4.4 + v, 0, 2.0], 56, { lia: .25 }); },
              fail2: () => torso(4.6, { st: "shuttle", kind_: "wind", k: 1, fired: true }) })],

          beheaded_slam: [
            // it leaps into the sky and chops its fan down on the shadow
            beat({ x: -8,
              slot_: (u, q) => { const x = lerp(5, -2.6, q), z = 5.4 * ease(u) * (1 - q ** 3); torso(x, { st: "slam", kind_: "bash", k: max(u * .8, q), z, fired: q > .6 }); if (past(.2)) emitFx("announce", { kind_: "bash" }); soar(-3, 0, .3, PH); quad(1, -2.8, 0, .1, 4.2 - 1.4 * q, 4.2 - 1.4 * q, .05, C.coral, .3 + .6 * q, true); cam2("a", [-7.6 + .6 * q, -4.6, .5], [-.8, 0, 3.4 - 1.6 * q], 66, { lia: .3, sharpness: .05, tiltAngle: -.08 }); },
              out_: t => { torso(-2.6, { st: "slam", kind_: "bash", k: 1, fired: true, bowHead: .3 }); const w = clamp(t / .9); soar(-3 - .6 * w, -3.0 * out(t * 2.4), .3 + 1.8 * sin(PI * w), PH + .6 * w); if (past(0)) { emitFx("out_", { kind_: "bash" }); waterBreak(-2.8, 0, .7); sound("stoneImpact", 1, .8); ORANGE.sh = 1; } cam2("b", [-6.8, -6.6, 2.2], [-2.8, -.8, 1.0], 58, { lia: .12, tiltAngle: .07 * (1 - w) }); },
              fail2: () => torso(-2.8, { st: "slam", kind_: "bash", k: 1, fired: true }) }),
            particle_({ x: -2.4 }),
            beat({ x: -8,
              slot_: (u, q) => { torso(-2.4 + 1.6 * u, { st: "stun", z: 7.4, flipOver: -1.2 - .3 * sin(S.t * 3), vat: .3 * sin(S.t * 2) }); soar(-2.4, -.2, 11.4 + .4 * q, PH, q > .02 ? "cam2" : "walk"); aura(S.m.x, 0, S.m.z, 1.8, auraColor(), .4 + .6 * q); windup(); cam2("c", [-5.4, -4.4, 13.0 - .5 * q], [-.6, 0, 8.6], 58, { lia: .4, sharpness: .1, tiltAngle: .07 * q }); },
              out_: t => { if (t < .4) { const w = easeIn(t / .4); torso(-.8, { st: "stun", z: 7.4, flipOver: -1.4 }); soar(lerp(-2.4, -1.4, w), 0, lerp(11.8, 9.4, w), PH, "slam"); streak2(0, S.m.x, 0, S.m.z + .5, 1.0, auraColor()); slashLine(1, 1); cam2("d", [-5.4, -5.6, 8.2], [-.8, 0, 9.2], 66, { sharpness: 0 }); return; }
                const v = easeIn((t - .4) / .7), z = 7.4 * (1 - v); if (S.s.attack_ === 2) { finisher(-.8, -.6, 9.4, 1.4); slash(-.8, -1.2, 9.4, 3.2, PH, C.gold); } torso(-.8 + 1.4 * v, { st: "stun", z, flipOver: -1.4 - 2.4 * v, vat: v }); soar(-1.6 - 1.2 * out(t - .4), -.4, max(.5, 9.4 - 5 * (t - .4)), PH); if (past(1.12)) { waterBreak(.6, 0, 1.0); sound("shockwave", 1, .8); } cam2("e", [-7.8, -8.4, 2.0], [0, 0, max(1.2, z * .8)], 58, { lia: .3, sharpness: .04 }); },
              fail2: () => torso(-.8, { st: "gam" }) })],

          beheaded_whirl: [
            // two whirlwinds close from both sides: weave left then right
            beat({ x: -7,
              slot_: (u, q) => { torso(5.4, { st: "whirl", kind_: "whirl", k: max(u, q) }); if (past(.2)) emitFx("announce", { kind_: "whirl" }); whirl(lerp(3.5, -2.4, q), lerp(1.8, .5, q), 1.3 + .4 * u, 0); whirl(5, -2.8, 1.2, 1); soar(-4, 0, .5, PH); cam2("a", [-9.0, -3.2 + .5 * q, 2.6], [0, 0, 1.6], 58, { lia: .35, sharpness: .06, tiltAngle: .05 }); },
              out_: t => { torso(5.4, { st: "whirl", kind_: "whirl", k: 1, fired: true }); whirl(-2.4 - 7 * t, .5, 1.7, 0); whirl(5 - 2 * t, -2.8, 1.2, 1); const w = out(t / .7); soar(-4 + 2 * w, 2.4 * sin(PI * .5 * w), .5 + .7 * sin(PI * w), PH - .6 * sin(PI * w), "walk", 10); if (past(0)) { emitFx("out_", { kind_: "whirl" }); sound("dodge", 1, 1.1); } streak2(0, S.m.x, S.m.y, 1, .4, auraColor()); cam2("b", [-7.2, -4.4, 1.4], [-1.6, .8, 1.3], 62, { lia: .2, tiltAngle: -.08 }); },
              fail2: () => torso(5.4, { st: "whirl", kind_: "whirl", k: 1, fired: true }) }),
            beat({ x: -7,
              slot_: (u, q) => { torso(5.4, { st: "whirl", kind_: "whirl", k: 1, fired: true }); const x = lerp(3.4, -1.0, q); whirl(x, lerp(-.5, 2.2, q), 1.8, 2); soar(-2, 2.4, .5, PH); cam2("c", [-5.8, 5.8 - q, 1.8], [.6, 1.2, 1.6], 60, { lia: .2, sharpness: .1, tiltAngle: -.07 }); },
              out_: t => { torso(5.4, { st: "resting" }); whirl(-1.0 - 7 * t, 2.2, 1.8, 2); const w = out(t / .7); soar(-2 + 2.2 * w, 2.4 - 3.8 * w, .5 + .9 * sin(PI * w), PH + .9 * sin(PI * w), "walk", 10); if (past(0)) { sound("dodge", 1, 1.3); ghost(auraColor(), .4); } streak2(0, S.m.x, S.m.y, 1, .4, auraColor()); cam2("d", [-4.8, -5.6, 1.2], [.8, 0, 1.6], 62, { lia: .2, tiltAngle: .08 }); },
              fail2: () => torso(5.4, { st: "whirl", kind_: "whirl", k: 1, fired: true }) }),
            // dive into the whirlwind, spin the opposite way to burst it, then ride the momentum in
            beat({ x: -7,
              slot_: (u, q) => { torso(4.4, { st: "whirl", kind_: "whirl", k: q }); whirl(1.2, 0, 1.8 + .4 * q, 3); soar(lerp(.2, -.8, u), -1.4 + .4 * q, .5, PH); aura(S.m.x, S.m.y, .5, 1.5, auraColor(), .4 + .5 * q); windup(); cam2("e", [-4.8 + q, -5.6, 1.1], [1.6, 0, 2.2], 60, { lia: .3, sharpness: .08, tiltAngle: .06 * q }); },
              out_: t => { if (t < 1.2) { const g = -t * 11, r = 1.9 - .5 * t, x = 1.2 + cos(g) * r, y = sin(g) * r, z = .5 + 3.0 * t / 1.2; torso(4.4, { st: "tired" }); whirl(1.2, 0, 2.2 * (1 - t / 1.4), 3); soar(x, y, z, ang(sin(g), -cos(g)), "walk", 14); if (S.s.attack_ === 0) { prev2(1.2 + rnd(1.2), rnd(.8), .8 + 3 * random(), C.cream, .6); } streak2(0, x, y, z + .4, .7, auraColor()); cam2("f", [-3.6, -7.2, 2.6], [1.2, 0, 1.8 + t], 58, { lia: .2, tiltAngle: .08 * sin(t * 5) }); return; }
                if (past(1.2)) { hoop(1.2, 0, 1, 14, 2.6, .8, C.water); burst(1.2, 0, 2.4, 60, C.water, { v: 14, s: .3, l: .8, g: -3 }); sound("high_2", 1, .7); }
                const v = out((t - 1.2) / .9); if (S.s.attack_ === 2) finisher(3.4, -.6, 2.8, 1.3); torso(4.4 + 2.4 * v, { st: "stun", z: 1.8 * sin(PI * v), flipOver: -1.0 * sin(PI * v), a: -PH + 6 * v }); fan(2.0 - 2.6 * v, -.4, 3.4 * (1 - v) + .4, PH, span_(t, 1.2, 1.55), 2); if (past(2.05)) splash(6.8, 0, 2.6); cam2("g", [-3.2, -6.0, 1.0], [3.8 + v, 0, 2.2], 58, { lia: .2 }); },
              fail2: () => torso(4.4, { st: "whirl", kind_: "whirl", k: 1, fired: true }) })],

          beheaded_kite: [returnShot(0, kiteFan), returnShot(1, kiteFan),
            // follow the loose kite high up, then dive from in front of the moon
            beat({ x: -8,
              slot_: (u, q) => { torso(3.4, { st: "kite", kind_: "cast", k: u }); const z = lerp(1, 9.6, ease(u)); soar(-3.6 + .6 * u, 0, z + .5 * q, PH, q > .02 ? "cam2" : "slam"); for (let i = 0; i < 4; i++) { const a = S.t * 2 + i * TAU / 4; cast(S.m.x + cos(a) * 2.2, sin(a) * 1.6, z + sin(a * 1.3) * .8, a + PH, false, 1); } aura(S.m.x, 0, z, 1.6, auraColor(), .5 + .5 * q); windup(); S.frontOfPage("a", -3, 0, z + .4, 11 - 1.6 * q, { tiltAngle: .06 * q, lia: 0 }); },
              out_: t => { if (t < .55) { const w = easeIn(t / .55); torso(3.4, { st: "gam" }); soar(lerp(-3, 2.2, w), -.3 * w, lerp(10.1, 3.2, w), PH, "slam"); streak2(0, S.m.x - .3, S.m.y, S.m.z + .5, 1.2, auraColor()); slashLine(1, 1); KK.shutter = .1; if (past(.02)) sound("high_2", 1, .6); cam2("b", [-7.2, -6.4, 4.8], [.6, 0, lerp(8, 3, w)], 66, { sharpness: 0, tiltAngle: .1 }); return; }
                const v = out((t - .55) / 1.3); if (S.s.attack_ === 2) { finisher(3.0, -.6, 3.2, 1.7, C.gold); slash(3.0, -1.4, 3.2, 4, .9, C.cream); waterBreak(3.4, 0, 1.0); for (let i = 0; i < 40; i++) particles(3.4, 0, 3, rnd(9), rnd(9), rnd(7), i % 2 ? C.coral : C.gold, .24, 1.2, -6, .2); } torso(3.4 + 3.6 * v, { st: "stun", z: 2.6 * sin(PI * v), flipOver: -1.2 * sin(PI * v), vat: .6 * sin(PI * v) }); fan(2.2 - 4.4 * v, -.3, 3.2 * (1 - v) + .4, PH, span_(t, .55, .9), 2); cast(4 + 5 * v, 1 + 2 * v, 4 + 4 * v + sin(S.t * 8) * .4, PH, false, 1); if (past(1.7)) splash(7, 0, 2.8); cam2("c", [-5.6 - v, -8.6, 2.0], [3.0 + v, 0, 2.6 - v], 60, { lia: .3, sharpness: .04 }); },
              fail2: () => torso(3.4, { st: "kite", kind_: "cast", k: 1, fired: true }) })],
        },

        finale: [
          // 1. body scattered across the bay: tap repeatedly to fly each segment back
          () => { const s = S.s, p = s.cast ? .15 : s.slot_ ? s.k.pos : s.fail2 ? 0 : 1; const boss = () => torso(5.0, { st: "shuttle", kind_: "wind", k: 1, fired: true }); if (s.fail2) { missed(boss, -8); return; } boss(); wind(s.slot_ ? .8 - .5 * p : .2); const n = s.slot_ ? max(0, 7 - floor(8 * p)) : 0, ds = []; for (let i = 0; i < 7; i++) if (i >= 7 - n) { const a = i * 2.4 + S.t * .5, r = 2.2 + 5 * (1 - p) + .5 * sin(i); ds.push([-3 + cos(a) * r, sin(a) * r * .8, 1 + .5 * sin(S.t * 3 + i) + .2 * i, a]); beam(-3, 0, 1.2, ...ds[ds.length - 1].slice(0, 3), .015 + .03 * p, auraColor()); } segment(ds); soar(-3, 0, .5 + .8 * p, PH, p > .7 ? "cam2" : "walk"); aura(-3, 0, .8, 1.2 + 1.4 * p, auraColor(), .4 + .6 * p); if (s.isHit && past(.05)) { emitFx("enoughCoal", { x: -3, y: 0 }); sound("lotusBurst3", 1, 1.1); quad(3, -3, 0, 1.4, 1, 8, .7, C.gold, 1); } orbitCam("k1", [-2.4, 0, 1.5], -.55 - .6 * p, 10.4 - 2.8 * p, 4.2 - 2.4 * p, 58, { lia: .4, sharpness: .06 }); },
          // 2. the last gust: zigzag between two whirlwinds to close in
          beat({ x: -8,
            slot_: (u, q) => { torso(5.0, { st: "shuttle", kind_: "wind", k: max(u, q), fired: u > .5 }); if (past(.2)) { emitFx("announce", { kind_: "wind" }); cry(); } wind(.7 + .6 * q); whirl(.4, 1.9 - .5 * q, 1.5, 0); whirl(1.8, -2.0 + .5 * q, 1.5, 1); soar(-4, 0, .6, PH); windup(); cam2("k2", [-7.6 + .8 * q, -.6, 1.9], [3.4, 0, 2.2], 62 - 6 * q, { lia: .35, sharpness: .05, tiltAngle: .06 * q }); },
            out_: t => { const w = ease(t / 1.4), x = lerp(-4, 2.0, w), y = 1.6 * sin(w * TAU), z = .6 + 1.8 * w; torso(5.0, { st: "shuttle", kind_: "wind", k: 1, fired: true }); wind(1); whirl(.4, 1.4, 1.5, 0); whirl(1.8, -1.5, 1.5, 1); soar(x, y, z, ang(6, 1.6 * TAU * cos(w * TAU)), "walk", 14); if (past(0)) sound("dodge", 1, 1); if (past(.7)) sound("dodge", 1, 1.25); streak2(0, x, y, z + .4, .8, auraColor()); slashLine(.5); cam2("k2b", [x - 4.0, -1.0 + y * .3, z + 1.0], [x + 3, y * .5, z], 72, { lia: .1, sharpness: 0, tiltAngle: -.1 * cos(w * TAU) }); },
            fail2: () => torso(5.0, { st: "shuttle", kind_: "wind", k: 1, fired: true }) }),
          // 3. coil around the fan arm, squeeze until the fan stops midway
          beat({ x: -8,
            slot_: (u, q) => { torso(4.0, { st: "fanSwipe", kind_: "fan", k: max(u, q) }); soar(lerp(2.0, 1.2, u), -1.2, 2.4 - .4 * q, PH); aura(S.m.x, -1.2, S.m.z, 1.5, auraColor(), .4 + .6 * q); windup(); cam2("k3", [-.8 - q, -5.6 + q, 1.0], [3.4, 0, 2.6], 56 - 4 * q, { lia: .35, sharpness: .12, tiltAngle: -.07 * q }); },
            out_: t => { if (t < .55) { const g = t * 13, x = 3.4 + cos(g + PI) * 1.4, y = -.6 + sin(g + PI) * 1.4, z = 2.0 + t; torso(4.0, { st: "fanSwipe", kind_: "fan", k: 1 }); soar(x, y, z, ang(-sin(g + PI), cos(g + PI)), "walk", 14); streak2(0, x, y, z + .4, .9, auraColor()); cam2("k3b", [-.4, -5.4, 2.6], [3.6, 0, 2.6], 58, { sharpness: .1 }); return; }
              const v = out((t - .55) / 1.3); if (S.s.attack_ === 2) { finisher(3.2, -.8, 2.8, 1.4, C.gem); emitFx("out_", { kind_: "fan" }); hoop(3.4, 0, 2.4, 10, 1.8, .7, C.cream); sound("stun", 1, .7); } torso(4.0 + 1.2 * v, { st: "dazed", arm: [lerp(2.4, .5, v), .3], flipOver: -.45 * sin(PI * v), bowHead: .2 }); const g = 7 + 3 * v, x = 4.0 + 1.2 * v + cos(g) * 1.6, y = sin(g) * 1.6; soar(x, y, 2.4 - 1.2 * v, ang(-sin(g), cos(g)), "walk", 8 * (1 - v)); wind((1 - v) * .5); cam2("k3c", [-1.6 - v, -6.2, 1.4], [4.6, 0, 2.4], 54, { lia: .25, sharpness: .12 }); },
            fail2: () => torso(4.0, { st: "fanSwipe", kind_: "fan", k: 1, fired: true }) }),
          // 4. tell of the child riding a buffalo: the fan slows, he sits, the kite lands in his lap; then he tells of the heavy cloud that night
          beat({ x: -8,
            slot_: (u, q) => { torso(4.4, { st: "dazed", arm: [1.6 + .4 * sin(S.t * 8), .3] }); wind(.25 * (1 - q)); soar(lerp(1.0, 1.6, q), -1.2, 2.4 + .3 * sin(S.t * 2), PH - .3); cam2("k4", [-.6 + .8 * q, -6.0 + q, 2.2], [3.4, -.4, 2.6], 48 - 4 * q, { lia: .6, sharpness: .3 }); },
            out_: t => {
              if (t < 3.2) { const k = ease(span_(t, .5, 3.0)), arm = lerp(1.6, .25, k) + .5 * sin(t * (8 - 6 * k)) * (1 - k); torso(4.4, { st: "still", lang: k, arm: [arm, .3], bowHead: -.15 * k }); wind(.2 * (1 - k)); soar(1.7, -1.1, 2.5 - .2 * k + .1 * sin(t * 3), PH - .3, qMieng(t) ? "fire" : "walk"); if (random() < .35) particles(2.4 + rnd(.4), -.8, 3.0 + rnd(.3), 1.2, .3, .3, C.gold, .2, 1, 0, 0); if (past(3.0)) sound("appear", .6, .6); cam2("k4b", [.4 + .25 * t, -5.2, 2.6], [3.6, -.4, 2.8], 42, { sharpness: .45 }); return; }
              if (t < 6.2) { const v = ease((t - 3.2) / 2.6); torso(4.4, { st: "still", lang: 1, sit: ease(span_(t, 3.2, 4.2)), arm: [lerp(.25, 1.1, v), lerp(.3, 1.1, v)], bowHead: .25 }); soar(2.0, -1.4, 1.2 - .6 * v, PH - .2); const kx = lerp(7, 3.5, v) + .6 * sin(t * 2) * (1 - v), kz = lerp(7.4, 1.3, v); cast(kx, lerp(1.6, -.9, v), kz, -PH + .4 * sin(t * 1.6) * (1 - v), false, 1.2); if (random() < .2) particles(kx, -.5, kz, 0, 0, .4, C.gold, .2, 1, 0, 0); if (past(5.8)) sound("lotusBurst3", .6, .8); orbitCam("k4c", [3.6, -.2, 2.4 - .8 * v], -.45 + .2 * v, 7.0, 3.0 - .8 * v, 48, { lia: .9, sharpness: .25 }); return; }
              const v = t - 6.2; torso(4.4, { st: "still", lang: 1, sit: 1, arm: [1.1, 1.1], bowHead: .25 - .5 * ease(span_(v, .2, 1.0)) }); cast(3.5, -.9, 1.3, -PH, false, 1.2); pullClouds(.75 * ease(v / 2)); soar(2.0 - .4 * ease(v), -1.5, .55, PH - .2 - .5 * ease(span_(v, 1.4, 2.4))); orbitCam("k4d", [3.0, -.6, 1.8 + .5 * v], -.35 - .14 * v, 6.6 + 1.1 * v, 1.6 + .2 * v, 54, { lia: 1.1, sharpness: .15 }); },
            fail2: () => torso(4.4, { st: "dazed" }) }),
        ],
      };
      function qMieng(t) { return (t % .9) < .25 && t < 2.6; }
    },
  });

  /* ============================================================ The Cloud Curtain
     cloud flap sweep → downpour → lightning slash → cloudlets → sky closes. Attacking makes it thicken; fly up to its face and ask why and it opens. Finisher: ask down to the last layer, rain pours and doesn't stop. */
  R.addFoe("clogCloud", {
    timer: { R: 2.6, H: 2.6, Z: .6, X: 3.8, M: 3.1, far_: 9.0, aura: 4.0, nz: 2.6, cast: "cam2" },
    hoi: [
      { id: "clogCloud_swing", phase: 1, color_: .17, beat2: [DODGE_("LƯỢN DƯỚI VẠT!", 1.7), K("NHẢ MƯA!", .4, .95, 2.6, [[.55, 4, 2]], { missCost: .2 }), J("VÌ SAO?", .5, 1.0, 2.0, [[.5, 3, 1]], { missCost: .2 })] },
      { id: "clogCloud_rain", phase: 1, color_: .17, beat2: [DODGE_("NÉ GIỌT!", 1.5), DODGE_("LƯỢN TIẾP!", .2, .85), J("HỎI NÓ VÌ SAO!", .5, 1.0, 2.2, [[.9, 4, 2]], { missCost: .2 })] },
      { id: "clogCloud_set", phase: 2, color_: .17, beat2: [DODGE_("LÁCH SÉT!", 1.8), DODGE_("LÁCH NỮA!", .2, .85), HOLD(1.0)] },
      { id: "clogCloud_coil", phase: 2, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), J("VÌ SAO?", .8, 1.0, 2.0, [[.5, 3, 2]], { missCost: .2 })] },
      { id: "clogCloud_bossFight", phase: 3, color_: .19, beat2: [DODGE_("VỌT QUA KHE!", 2.4), K("KÉO MÂY!", .5, .95, 3.0, [[.5, 2, 1], [1.4, 5, 2]], { missCost: .2 })] },
    ],
    finale: [CHARGE2(2.6, 1.4, [[.3, 2, 2]]), CK("L", "ĐỪNG QUẤT!", 1.3, 1.0, 1.7, [], { contact: [[.1, .5, .45]] }), CK("K", "HỎI LẦN NỮA!", .7, 1.0, 2.0, [[.45, 2, 2]]), CK("K", "SAO HÔM ĐÓ KHÓC?", .9, 1.2, 9.8, [[.6, 2, 2], [2.0, 1, 1]])],
    en: { "LƯỢN DƯỚI VẠT!": "SKIM UNDER THE HEM!", "NHẢ MƯA!": "SPIT RAIN!", "VÌ SAO?": "WHY?", "NÉ GIỌT!": "DODGE THE DROPS!", "LƯỢN TIẾP!": "KEEP WEAVING!", "HỎI NÓ VÌ SAO!": "ASK IT WHY!", "LÁCH SÉT!": "SLIP THE LIGHTNING!", "LÁCH NỮA!": "SLIP AGAIN!", "VỌT QUA KHE!": "SHOOT THE GAP!", "KÉO MÂY!": "CLOUDS IN!", "ĐỪNG QUẤT!": "DON'T STRIKE!", "HỎI LẦN NỮA!": "ASK AGAIN!", "SAO HÔM ĐÓ KHÓC?": "WHY THE TEARS THAT DAY?" },

    scene: S => {
      const { slam, emitFx, cry, cast, returnShot, missed, cam2, orbitCam, needEye, aura, auraColor, streak2, slashLine, prev2, heavyHit, waterBreak, hoop, past, windup, ghost, finisher, lotusBurst,
        C, K: ORANGE, KK, quad, burst, splash, ripple, glow, particles, beam, slash, flash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, dir, ease, out, easeIn, span_ } = S;
      const { fan, soar, beat, spit, pullClouds } = onSound(S);
      /** place the curtain: day thickness, layer layers opened, wake eyes open, hoi the ring of "why" around the dragon */
      const screen_ = (x, o = {}) => { slam(x, { ...o, b: { layerAmount: o.thread ?? .3, layer: o.layer || 0, intro_: o.layer >= 5 ? 5 : undefined, wake: !!o.wake, breathing: !!o.hoi, inLayer: false, hoi: o.hoi || 0, hide: o.hide || 0 } }); const A = S.A; A.torso = 8; A.segment = []; A.skin = []; pullClouds(o.guard2 || 0); };
      /** one cloud layer parts */
      const cloudGap = (x, z = 3.4) => { emitFx("openLayer", { x, y: 0, layer: 1 }); quad(3, x - 1.6, -1, z, 1, 8, .7, C.water, 1); sound("stun", .8, 1.2); sound("lotusBurst3", .8, .9); };
      /** the dragon flies up face to face, not attacking, just asking: used for the "why" beats */
      const hoi = (x, layer, key, side) => beat({ x: -7,
        slot_: (u, q) => { screen_(x, { st: "resting", layer, thread: .3 }); soar(lerp(-4.4, -1.6, ease(u)), side * .9 * (1 - q), lerp(.6, 2.8, ease(u)) + .12 * sin(S.t * 3), PH); aura(S.m.x, S.m.y, S.m.z, 1.2, auraColor(), .25 + .3 * q); if (random() < .3) particles(S.m.x + .8, -.2, S.m.z + 1.2, rnd(.2), 0, .8, C.cream, .22, 1, 0, 0); cam2(key, [-5.6 + q, -5.0 + 2 * side * .6, 3.2 - .3 * q], [1.4, 0, 3.2], 50 - 6 * q, { lia: .5, sharpness: .15, tiltAngle: .04 * side * q }); },
        out_: t => { const w = clamp(t / (S.s.beat.attack_[0][0])), intro2 = t >= S.s.beat.attack_[0][0]; screen_(x + (intro2 ? .6 * out(t - .5) : 0), { st: intro2 ? "dazed" : "resting", layer: layer + (intro2 ? 1 : 0), thread: intro2 ? 0 : .3, wake: true, hoi: intro2 ? 0 : .85 * w }); soar(-1.6, 0, 2.8, PH, t < .4 ? "fire" : "walk"); if (past(.02)) { emitFx("hoi"); sound("appear", .7, 1.1); } if (S.s.attack_ >= 0) cloudGap(x); cam2(key + "r", [-4.4, -6.2 - t * .5, 2.6], [1.8, 0, 3.0], 52 + 8 * out(t - .5), { lia: .3, sharpness: .12 }); },
        fail2: () => screen_(x, { st: "swing", kind_: "fan", k: 1, fired: true, layer }) });
      const snakeQ = { rooster2: (x, u) => { screen_(x, { st: "coil", kind_: "cast", k: u, layer: 1 }); for (let i = 0; i < 3; i++) if (u > .25 * i) cast(x - 2.6, -2 + 2 * i, 1.6 + 2 * sin(PI * u * .6), -PH, false, u); if (past(.15)) emitFx("announce", { kind_: "cast" }); }, throwAttack: x => screen_(x, { st: "coil", kind_: "cast", k: 1, fired: true, layer: 1 }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("dodge", .8, 1.2); } };
      const set = (x, y, a = -PH, r = 3) => { emitFx("check_", { h: { src: "lightningShot", x, y, a, r } }); flash.a = max(flash.a, .1); sound("thunder", .7); };
      const drop_ = (x, y, w, i = 0) => S.A.h.push({ k: "mixHash", src: "rain", id: 80 + i, x, y, r: 1.6, t: w, T: 1, rage: false });
      /** rain pours over the whole bay */
      const rain_ = (x, y, k) => { for (let i = 0; i < 5; i++) if (random() < k) particles(x + rnd(7), y + rnd(5), 5 + rnd(2), 0, 0, -13, C.water, .12, .5, 0, 0); if (random() < .5 * k) ripple(x + rnd(6), y + rnd(4), .6); };

      return {
        out_: w => { const u = ease(w / 1.7); screen_(lerp(9, 5, u), { st: w > 1.7 ? "gam" : "resting", z: .6 + 6 * (1 - u), thread: 1 - .7 * u, guard2: .5 * (1 - u) }); if (w < 1.7 && random() < .5) particles(5 + rnd(5), rnd(2), .4 + rnd(.3), rnd(1), rnd(1), .3, C.cream, 2.2, 1.6, 0, 0); if (past(3.4)) { cry(.7); sound("shockwave", .5, .5); } },

        hoi: {
          clogCloud_swing: [
            // a cloud flap sweeps just above the water from the right
            beat({ x: -7,
              slot_: (u, q) => { screen_(3.8, { st: "swing", kind_: "fan", k: max(u, q), s: 1 }); if (past(.2)) emitFx("announce", { kind_: "fan" }); for (let i = 0; i < 6; i++) particles(lerp(3, -3.6, q) + rnd(1), lerp(5, 0, q) + rnd(1), .5 + rnd(.3), -1, -2, 0, C.cream, 1.2, .4, 0, 0); soar(-3.6, 0, .6, PH); cam2("a", [-9.0, -4.6 + q, 2.4 - q], [0, .6, 1.8], 60, { lia: .3, sharpness: .06, tiltAngle: .06 }); },
              out_: t => { screen_(3.8, { st: "swing", kind_: "fan", k: 1, fired: true, s: 1 }); const w = clamp(t / 1.1); for (let i = 0; i < 6; i++) particles(-3.6 + rnd(1.5), -6 * t + rnd(1), .9 + rnd(.4), 0, -8, 0, C.cream, 1.3, .4, 0, 0); soar(-3.6 + 2.2 * ease(w), 0, max(.05, .6 - 1.6 * sin(PI * w)), PH, "walk", 11); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .55); sound("dodge", 1, .9); } ripple(S.m.x, 0, .9); cam2("b", [-6.2 + 1.4 * w, -4.4, .55], [-1.4, 0, 1.4], 68, { lia: .2, tiltAngle: -.07 }); },
              fail2: () => screen_(3.8, { st: "swing", kind_: "fan", k: 1, fired: true }) }),
            // spit rain straight in: it hits, but the cloud swallows it all and doubles in thickness
            beat({ x: -7,
              slot_: (u, q) => { screen_(3.8, { st: "tired" }); soar(-3.4, 0, 1.4, PH, q > .02 ? "cam2" : "walk"); glow(-2.2, 0, 2.2, .6 + 2 * q, C.water, .8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + S.t * 4; spit("rain", -2.2 + cos(a) * .3, sin(a) * (1.3 - .9 * q), 2.2 + cos(a) * (1.3 - .9 * q), 1, 0, i); } windup(); cam2("c", [-6.8, -3.6, 2.0], [2.4, 0, 2.8], 56 - 4 * q, { lia: .35, sharpness: .1 }); },
              out_: t => { soar(-3.4 - .6 * sin(PI * clamp(t / .5)), 0, 1.5, PH, t < .8 ? "fire" : "walk"); if (t < .7) for (let i = 0; i < 16; i++) { const w = t * 2.4 - i * .06; if (w > 0 && w < 1) spit("rain", lerp(-2.2, 2.6, w), sin(i * 2.4) * w * 1.4, 2.0 + cos(i * 2.4) * w * 1.4, 1, 0, i); } const thread = ease(span_(t, .7, 1.5)); screen_(3.8, { st: t < .55 ? "tired" : "resting", thread: .3 + .7 * thread, wake: false }); if (past(.3)) sound("fire", 1, .7); if (S.s.attack_ === 2) { prev2(2.4, -.8, 2.8, C.water, 1.4); splash(2.6, 0, 2); } if (past(.75)) { emitFx("thickened"); sound("shockwave", .8, .45); } cam2("d", [-6.0 - 2 * thread, -5.6 - 2 * thread, 2.0], [3.4, 0, 3.0], 56 + 6 * thread, { lia: .2 }); },
              fail2: () => screen_(3.8, { st: "swing", kind_: "fan", k: 1, fired: true }) }),
            hoi(3.6, 0, "e", -1)],

          clogCloud_rain: [
            beat({ x: -8,
              slot_: (u, q) => { screen_(5, { st: "rain", kind_: "rain", k: u, z: .6 + .5 * u }); if (past(.2)) { emitFx("announce", { kind_: "rain" }); sound("shockwave", .5, .6); } for (let i = 0; i < 3; i++) if (u > .3) drop_(-4 + [0, 1.9, -1.7][i], [0, 1.4, -1.5][i], .1 + .85 * q, i); soar(-4, 0, .4, PH); cam2("a", [-9.6, -5.2, 5.6 - q], [-2.2, 0, .9], 58, { lia: .35, sharpness: .05, tiltAngle: .06 }); },
              out_: t => { screen_(5, { st: "rain", kind_: "rain", k: 1, fired: true, z: 1.1 }); const w = out(t / .6); soar(-4 + 1.9 * w, -2.2 * sin(PI * w * .5), .4 + .8 * sin(PI * clamp(t / .9)), PH - .5 * sin(PI * w), "walk", 12); for (let i = 0; i < 3; i++) if (past(.04 + .14 * i)) { const X = -4 + [0, 1.9, -1.7][i], Y = [0, 1.4, -1.5][i]; splash(X, Y, 2.4); ripple(X, Y, 1.8); prev2(X, Y, .4, C.water, .9); sound("jump", .7, 1.3); } cam2("b", [-7.4, -6.0, 1.2], [-2.6, 0, 1.2], 62, { lia: .15, tiltAngle: -.07 }); },
              fail2: () => screen_(5, { st: "rain", kind_: "rain", k: 1, fired: true }) }),
            beat({ x: -8,
              slot_: (u, q) => { screen_(5, { st: "rain", kind_: "rain", k: 1, z: 1.1 }); for (let i = 0; i < 4; i++) drop_(-2.1 + [0, 1.5, -1.2, 2.6][i], -2.2 + [0, 1.6, -.4, .2][i], .1 + .85 * q, i + 4); soar(-2.1, -2.2, .5, PH); scene2(q); },
              out_: t => { screen_(5, { st: "resting", z: .9 }); const w = out(t / .7); soar(-2.1 + 1.4 * w, -2.2 + 3.6 * w, .5 + 1.4 * sin(PI * w), PH + .7 * sin(PI * w), "walk", 12); for (let i = 0; i < 4; i++) if (past(.03 + .1 * i)) { const X = -2.1 + [0, 1.5, -1.2, 2.6][i], Y = -2.2 + [0, 1.6, -.4, .2][i]; splash(X, Y, 2.2); ripple(X, Y, 1.6); sound("jump", .6, 1.5); } streak2(0, S.m.x, S.m.y, S.m.z + .4, .4, auraColor()); cam2("d", [-6.8, -3.6, 2.8], [0, -.4, 1.4], 60, { lia: .25 }); },
              fail2: () => screen_(5, { st: "rain", kind_: "rain", k: 1, fired: true }) }),
            hoi(3.8, 1, "e", 1)],

          clogCloud_set: [
            beat({ x: -8,
              slot_: (u, q) => { screen_(4.8, { st: "set", kind_: "sharpness", k: u, layer: 1 }); if (past(.2)) emitFx("announce", { kind_: "sharpness" }); quad(1, -3.6, 0, .1, 1.1, 8 - 2 * q, .04, C.coral, .3 + .6 * q, true); beam(3.2, -.5, 4.6, 1 - 4 * q, .4 * sin(S.t * 30), 3.6 + rnd(.4), .03 + .05 * u, C.cream); soar(-3.6, 0, .6, PH); cam2("a", [-8.6, -4.8, .7], [-.6, 0, 2.6], 64, { lia: .35, sharpness: .05, tiltAngle: -.07 }); },
              out_: t => { screen_(4.8, { st: "set", kind_: "sharpness", k: 1, fired: true, layer: 1 }); const w = out(t / .5); soar(-3.6 - .4 * w, -2.3 * w, .6 + .5 * sin(PI * w), PH + .4 * w, "walk", 12); if (past(0)) { set(1.2, 0, -PH, 5.4); sound("dodge", 1, 1.2); ORANGE.sh = 1; } if (past(.1)) set(-3.6, .6, -PH, 3); cam2("b", [-7.4, -5.4, 2.0], [-2.6, -.6, 1.4], 58, { lia: .1, tiltAngle: .09 * (1 - w) }); },
              fail2: () => screen_(4.8, { st: "set", kind_: "sharpness", k: 1, fired: true, layer: 1 }) }),
            beat({ x: -8,
              slot_: (u, q) => { screen_(4.8, { st: "set", kind_: "sharpness", k: 1, layer: 1 }); quad(1, -4, -2.3, .1, 1.1, 7, .04, C.coral, .3 + .6 * q, true); quad(1, -4, -2.3, .12, 6, 1.1, .04, C.coral, .3 + .6 * q, true); soar(-4, -2.3, .7, PH); cam2("c", [-7.8, -6.0 + .6 * q, 4.4], [-2.8, -1.4, .8], 56, { lia: .2, sharpness: .08, tiltAngle: .06 }); },
              out_: t => { screen_(4.8, { st: "resting", layer: 1 }); const w = out(t / .6); soar(-4 + 2.6 * w, -2.3 + 2.3 * w, .7 + 2.2 * sin(PI * w * .8), PH - .5 * sin(PI * w), "slam"); if (past(0)) { for (let i = 0; i < 4; i++) set(-4, -2.3, i * PH, 3.4); sound("dodge", 1, 1.4); ORANGE.sh = 1; blink_(.3); } streak2(0, S.m.x, S.m.y, S.m.z + .4, .5, auraColor()); cam2("d", [-6.4, -6.2, 1.0], [-2, -.8, 2.0], 66, { lia: .2, tiltAngle: -.08 }); },
              fail2: () => screen_(4.8, { st: "set", kind_: "sharpness", k: 1, fired: true, layer: 1 }) }),
            // hover right before its face despite the lightning all around, not attacking but asking (hold K)
            beat({ x: -7,
              slot_: (u, q) => { screen_(3.6, { st: "resting", layer: 1, wake: q > .5, hoi: .85 * q }); soar(lerp(-1.4, -1.6, u), 0, lerp(2.0, 2.9, ease(u)) + .08 * sin(S.t * 3), PH); if (random() < .04) set(rnd(4), rnd(3), rnd(PI), 2.6); if (S.s.k && S.s.k.held) { aura(S.m.x, 0, S.m.z, 1.4, auraColor(), .4 + .4 * q); } orbitCam("e", [1.2, 0, 3.0], -1.15 + .7 * q, 8.0 - 2.4 * q, 3.0, 52, { lia: .5, sharpness: .15, tiltAngle: .04 * sin(S.t) }); },
              out_: t => { const v = out(t / 1); screen_(3.6 + .8 * v, { st: "dazed", layer: 2, wake: true, thread: 0 }); soar(-1.6, 0, 2.9, PH); if (S.s.attack_ === 2) { cloudGap(3.6); finisher(1.8, -1, 3.2, 1.0, C.gem); } cam2("f", [-4.6, -7.4, 2.2], [2.4, 0, 3.0], 56, { lia: .25 }); },
              fail2: () => screen_(3.6, { st: "set", kind_: "sharpness", k: 1, fired: true, layer: 1 }) })],

          clogCloud_coil: [returnShot(0, snakeQ), returnShot(1, snakeQ), returnShot(2, snakeQ), hoi(3.8, 2, "e", 1)],

          clogCloud_bossFight: [
            // the whole sky closes down, leaving only a slit of light in the middle
            beat({ x: -8,
              slot_: (u, q) => { screen_(5, { st: "bossFight", kind_: "sealed", k: max(u, q), layer: 2, guard2: .9 * u, thread: .8 * u }); if (past(.2)) { emitFx("announce", { kind_: "sealed" }); cry(); sound("shockwave", .7, .4); } S.A.h.push({ k: "sealed", x: .6, y: 0, r: 3.6 - 2.2 * q, t: q, T: 1, tangled: true }); soar(-5, 0, .5, PH); cam2("a", [-10.4, -3.8, 1.4 + q], [-.6, 0, 3.0 - 1.4 * q], 62, { lia: .4, sharpness: .04, tiltAngle: .07 * q }); },
              out_: t => { screen_(5, { st: "bossFight", kind_: "sealed", k: 1, fired: true, layer: 2, guard2: .9, thread: .8 }); S.A.h.push({ k: "sealed", x: .6, y: 0, r: 1.4, t: 1, T: 1, tangled: true }); const w = ease(t / .9); soar(lerp(-5, .6, w), 0, .5 + 1.2 * sin(PI * w), PH, "walk", 16); if (past(0)) { emitFx("out_", { kind_: "sealed" }); sound("dodge", 1, .8); } if (past(.5)) { ORANGE.sh = .9; blink_(.4); sound("thunder", .8); } streak2(0, S.m.x, 0, S.m.z + .4, .8, auraColor()); slashLine(.6); cam2("b", [S.m.x - 4.2, -2.4, 1.8], [S.m.x + 3, 0, 1.8], 72, { lia: .1, sharpness: 0, tiltAngle: -.08 }); },
              fail2: () => screen_(5, { st: "bossFight", kind_: "sealed", k: 1, fired: true, layer: 2, guard2: 1 }) }),
            // drag up your own cloud to counter it, the rain tearing the curtain apart
            beat({ x: -8,
              slot_: (u, q) => { screen_(4.6, { st: "tired", layer: 2, thread: .8, guard2: .5 * (1 - u) }); soar(.6 - 2.6 * ease(u), 0, .6 + .8 * q, PH, q > .02 || u > .7 ? "cam2" : "walk"); glow(S.m.x, 0, 3.4, 1 + 3 * q, C.water, .5); aura(S.m.x, 0, S.m.z, 1.8, auraColor(), .4 + .6 * q); for (let i = 0; i < 4; i++) particles(S.m.x + rnd(3), rnd(3), 4 + rnd(1), -rnd(1), 0, .4, C.cream, 1.4, .5, 0, 0); windup(); cam2("c", [-7.2 + q, -5.4, 1.0], [.8, 0, 3.4], 62 - 4 * q, { lia: .4, sharpness: .08, tiltAngle: -.07 * q }); },
              out_: t => { soar(-2, 0, 1.4 + .3 * sin(PI * clamp(t / 1.4)), PH, t < 1.5 ? "cam2" : "walk"); const guard2 = ease(t / .5), v = out((t - 1.4) / 1); screen_(4.6 + 1.4 * v, { st: t < 1.4 ? "resting" : "dazed", layer: t < 1.4 ? 2 : 3, thread: .8 * (1 - span_(t, .5, 1.4)), guard2: guard2 * (1 - .7 * span_(t, 2.0, 2.8)), wake: t > 1.4 }); if (past(0)) { emitFx("out_", { kind_: "wind" }); sound("shockwave", .9, .6); } if (S.s.attack_ === 1) { set(3, 0, -PH, 3); prev2(2.6, -1, 3.2, C.water, 1.3); blink_(.35); } if (S.s.attack_ === 2) { cloudGap(4.2); finisher(2.4, -1.2, 3.4, 1.5, C.gem); waterBreak(3, 0, .8); } rain_(2, 0, guard2); cam2("d", [-5.4 - 2 * out(t), -7.8, 1.6], [2.4, 0, 3.4 - .5 * v], 62, { lia: .3, sharpness: .04 }); },
              fail2: () => screen_(4.6, { st: "bossFight", kind_: "sealed", k: 1, fired: true, layer: 2, guard2: 1 }) })],
        },

        finale: [
          // 1. rise before its face, don't attack: hold until the question's circle closes
          beat({ x: -7,
            slot_: (u, q) => { screen_(4.0, { st: "resting", layer: 2, wake: q > .6, hoi: .85 * q }); soar(lerp(-4.6, -1.4, ease(u)), 0, lerp(.4, 3.0, ease(u)) + .1 * sin(S.t * 2.6), PH); if (random() < .2 + q) particles(S.m.x + .8 + rnd(1), rnd(1), S.m.z + 1 + rnd(1), rnd(.3), 0, .5, C.cream, .2, 1.2, 0, 0); if (S.s.cast && u < .5) needEye(u * 2); else orbitCam("k1", [1.0, 0, 3.0], -1.35 + .5 * q, 8.6 - 3 * q, 3.2 - .3 * q, 54 - 6 * q, { lia: .7, sharpness: .2 }); },
            out_: t => { const intro2 = t >= .3, v = out((t - .3) / 1.1); screen_(4.0 + .5 * v, { st: "resting", layer: intro2 ? 3 : 2, wake: true, thread: 0 }); soar(-1.4, 0, 3.0, PH); if (S.s.attack_ === 2) cloudGap(4.0); cam2("k1b", [-3.2 - 1.4 * v, -5.8 - v, 3.0], [3.2, 0, 3.0], 52, { lia: .3, sharpness: .12 }); },
            fail2: () => screen_(4.0, { st: "swing", kind_: "fan", k: 1, fired: true, layer: 2 }) }),
          // 2. it sweeps a whole flap: just disperse to let it pass, don't lash back
          beat({ x: -7,
            slot_: (u, q) => { screen_(4.2, { st: "swing", kind_: "fan", k: max(u, q), layer: 3, s: -1 }); if (past(.3)) emitFx("announce", { kind_: "fan" }); soar(-1.4, 0, 3.0, PH); for (let i = 0; i < 8; i++) particles(lerp(3, -.6, q) + rnd(.8), lerp(-6, -1.4, q) + rnd(.8), 2.8 + rnd(1.2), -1, 3, 0, C.cream, 1.3, .35, 0, 0); cam2("k2", [-5.0, -3.4 + .8 * q, 3.6 - .4 * q], [.4, -.4, 3.0], 58, { lia: .45, sharpness: .18, tiltAngle: .09 * q }); },
            out_: t => { screen_(4.2, { st: "swing", kind_: "fan", k: 1, fired: true, layer: 3, s: -1, wake: t > .7 }); soar(-1.4, 0, 3.0 + .2 * sin(PI * clamp(t)), PH, t < .8 ? "dodge" : "walk"); if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", .9, .6); sound("dodge", 1, .7); } if (t < .7) for (let i = 0; i < 10; i++) particles(-1.4 + rnd(1.4), -1.4 + 8 * t + rnd(1), 3 + rnd(1.4), 0, 9, 0, C.cream, 1.4, .3, 0, 0); if (past(.8)) { quad(3, -.8, 0, 3.6, .4, 3.4, .4, auraColor(), .9); sound("appear", .7, 1.3); } cam2("k2b", [-3.8 + .4 * t, -4.8, 3.0], [.6, 0, 3.2], 50, { lia: .2, sharpness: .3 }); },
            fail2: () => screen_(4.2, { st: "swing", kind_: "fan", k: 1, fired: true, layer: 3 }) }),
          // 3. ask once more: the fourth layer parts, showing a patch of sky
          beat({ x: -7,
            slot_: (u, q) => { screen_(4.2, { st: "resting", layer: 3, wake: true, hoi: .6 * q }); soar(lerp(-1.4, -.8, u), 0, 3.0, PH); cam2("k3", [-2.6 + 1.2 * q, -4.4 + q, 3.3], [3.0, -.4, 3.2], 46 - 6 * q, { lia: .5, sharpness: .35 }); },
            out_: t => { const intro2 = t >= .45, v = out((t - .45) / 1.2); screen_(4.2 + .4 * v, { st: intro2 ? "dazed" : "resting", layer: intro2 ? 4 : 3, wake: true, hoi: intro2 ? 0 : .85 * clamp(t / .45), thread: 0 }); soar(-.8, 0, 3.0, PH, t < .35 ? "fire" : "walk"); if (past(.02)) { emitFx("hoi"); sound("appear", .8, 1); } if (S.s.attack_ === 2) { cloudGap(4.2); lotusBurst(2.4, -.6, 3.2, .5); } cam2("k3b", [-4.0 - 2 * v, -7.0 - v, 2.0], [3.2, 0, 3.2], 54, { lia: .35, sharpness: .1 }); },
            fail2: () => screen_(4.2, { st: "resting", layer: 3 }) }),
          // 4. the last question: the curtain opens fully, rain pours without stopping, the dragon lies in it with all whiskers, scales and tail
          beat({ x: -7,
            slot_: (u, q) => { screen_(4.6, { st: "dazed", layer: 4, wake: true, hoi: .85 * q, thread: 0 }); soar(lerp(-.8, -.2, q), 0, 2.9 - .1 * q, PH); if (random() < .3) particles(3 + rnd(1.5), -1.2, 3 + rnd(1), 0, 0, -4, C.water, .2, .6, -4); cam2("k4", [-3.4 + 1.6 * q, -3.6 + .6 * q, 3.0], [2.4, -.2, 3.1], 46 - 8 * q, { lia: .7, sharpness: .45 }); },
            out_: t => {
              if (t < 2.6) { const intro2 = t >= .6, v = ease(span_(t, .6, 2.4)); screen_(4.6, { st: "still", layer: intro2 ? 5 : 4, wake: t < 1.9, thread: 0, guard2: .5 * span_(t, 1.4, 2.6) }); soar(-.2, 0, 2.8, PH); if (S.s.attack_ === 2) { cloudGap(4.6); finisher(3.0, -1, 3.2, .9, C.gem); sound("lotusBurst3", 1, .8); } glow(4.6, .8, 3.2, 2 + 5 * v, C.water, .35); rain_(1, 0, span_(t, 1.6, 2.6)); cam2("k4b", [-.6 - 4 * v, -5.4 - 3.4 * v, 2.6 - .8 * v], [3.4, 0, 3.2], 56, { lia: .5, sharpness: .1 }); return; }
              const v = t - 2.6, tan = ease(span_(v, .6, 4.0)); screen_(5.4 + 2 * tan, { st: "still", layer: 5, thread: 0, hide: .9 * tan, guard2: .5 + .5 * ease(v / 1.5) - .55 * span_(v, 4.6, 6.6), z: .6 + 4 * tan }); rain_(-.4, 0, 1); if (past(2.9)) sound("shockwave", .5, .5);
              if (v < 3.6) { const h = ease(v / 2.6); soar(lerp(-.2, -1.6, h), 0, lerp(2.8, 0, h), PH + 1.0 * h, "walk", 3 * (1 - h)); if (past(5.2)) { splash(-1.6, 0, 1.6); ripple(-1.6, 0, 2); sound("jump", .5, .7); } orbitCam("k4c", [-1.2, .2, 1.4 - .6 * h], -.9 + .28 * v, 6.6 - .5 * v, 2.6 - .8 * h, 52, { lia: .9, sharpness: .3 }); }
              else { const w = v - 3.6; soar(-1.6, 0, 0, PH + 1.0 - .3 * ease(w)); const n = span_(w, .5, 2.0), fx = lerp(3.2, 7.2, n), fz = 4.6 * sin(PI * n); if (n > 0 && n < 1) { streak2(1, fx, 3.4, fz + .3, .9, C.gold); glow(fx, 3.4, fz + .3, 1.6, C.gold, 1); } if (past(6.72)) { splash(3.2, 3.4, 1.8); sound("jump", .8, 1.1); } if (past(8.2)) { splash(7.2, 3.4, 2.4); ripple(7.2, 3.4, 2); quad(3, 7.2, 3.4, 1, .5, 4, .6, C.gold, 1); sound("lotusBurst3", .9, 1.1); } orbitCam("k4d", [.6, 1.2, 1.2 + .2 * w], -.28 - .05 * w, 7.4 + .7 * w, 1.5 + .35 * w, 56, { lia: 1.1, sharpness: .12 }); } },
            fail2: () => screen_(4.6, { st: "dazed", layer: 4, wake: true }) }),
        ],
      };
      function scene2(q) { cam2("c", [-7.6, -7.0 + .8 * q, 3.4], [-.6, -1.4, 1.0], 58, { lia: .25, sharpness: .06, tiltAngle: -.05 }); }
    },
  });
})(typeof self !== "undefined" ? self : this);
