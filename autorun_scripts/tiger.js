/* Cinematic script for the Dần chapter (playing the Tiger). How to write: autorun_scripts/README.md.
   Villagers (A.lang) aren't cleared between frames, so every boss placement also resets the villager list. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, DODGE, JUMP, SPRING, DODGE_THROUGH, COMBO, KNOCK_UP, COUNTER, PARRY, HOLD, PUNCH, CHAPTERS, SPIN, CHARGE, SLAM2, CK, CHARGE2, ATTACKS } = R;

  /* ============================================================ Tiger Trap
     falling screen → rolling logs → cast net → bamboo spikes → gong. Finish: slip through the ropes without touching anyone, sit still with claws sheathed until they let go, cut the gong, pounce the machine over, then step back three paces. */
  R.addFoe("tigertrap", {
    timer: { R: 1.9, H: 2.1, Z: 0, X: 2.8, M: 2.7, far_: 7.4, aura: 3.4, nz: 2.2, cast: "mesh" },
    hoi: [
      { id: "tigertrap_collapse_", phase: 1, color_: .16, beat2: [DODGE(1.6, "LÁCH!"), DODGE(.2, "LÁCH!"), COMBO("TÁT VÀO KHUNG!")] },
      { id: "tigertrap_go", phase: 1, color_: .17, beat2: [JUMP(1.7), JUMP(.25), K("VỒ TỚI!", .4, .95, 2.2, [[.3, 5, 2]], { contact: [[0, .28, .5]], missCost: .2 })] },
      { id: "tigertrap_mesh", phase: 2, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), K("GẦM!", .5, .95, 2.0, [[.16, 4, 2]], { contact: [[.1, .4, .5]], missCost: .2 })] },
      { id: "tigertrap_spikes", phase: 2, color_: .16, beat2: [SPRING(1.9), CHARGE] },
      { id: "tigertrap_gong", phase: 3, color_: .19, beat2: [JUMP(1.8), HOLD(.3), KNOCK_UP, SLAM2] },
    ],
    finale: [CK("L", "LUỒN QUA DÂY!", 2.4, 1.0, 1.4), CHARGE2(.9, .5), CK("J", "CẮT DÂY CHIÊNG!", .6, 1.0, 1.6, [[.2, 2, 2]]), CK("K", "VỒ ĐỔ BẪY!", .8, 1.0, 9.6, [[.45, 3, 2], [1.4, 1, 2]], { contact: [[0, .4, .5]] })],
    en: { "TÁT VÀO KHUNG!": "CLAW THE FRAME!", "VỒ TỚI!": "POUNCE!", "GẦM!": "ROAR!", "LUỒN QUA DÂY!": "SLIP PAST THE ROPES!", "CẮT DÂY CHIÊNG!": "CUT THE GONG CORD!", "VỒ ĐỔ BẪY!": "BRING IT DOWN!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, particle_, returnShot, chain2, hold2, dashX, cam2, orbitCam, catAt, burn, prev2, heavyHit, streak2, aura, past, auraColor, slashLine, windup, risingBits, gold2, flyAtCam, missed, sit, finisher,
        C, K: ORANGE, quad, burst, splash, ripple, glow, particles, beam, slash, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, span_ } = S;
      const BAMBOO = [.74, .66, .34], EARTH = [.66, .54, .42], CRATE = [.80, .66, .42];
      const topple = (x = -8, y = 0) => { gold2(x, y); flyAtCam(x, y); };
      /** place the machine and rope pullers (lang: villager list, none by default) */
      const camMode = (x, o = {}) => { slam(x, { ...o, b: { wrapLines2: o.wrapLines2, noRope: !!o.noRope } }); S.A.lang = o.lang || []; };
      /** three people around the machine; st[i]: rope | sit | burn */
      const faction = (x, st = ["rope", "rope", "rope"], o = {}) => [[x + 1.6, -4.4], [x + .2, 5.4], [x + 4.6, 2.6]].map(([px, py], i) => ({ i, x: px, y: py, a: ang(x - px, -py), st: st[i], ledger: o.ledger || 0 }));
      const shatter = (x, y, n = 30) => { burst(x, y, 1.6, n, BAMBOO, { v: 10, up: 1.4, s: .26, l: .9, g: -12 }); burst(x, y, .6, n >> 1, EARTH, { v: 6, s: .35, l: .7, g: -6 }); };
      /** log rolling along row y, q: 0 at the machine, 1 at the tiger */
      const go = (i, y, q, x0 = 5) => S.A.h.push({ id: 30 + i, k: "routeOf", src: "go", x: x0, y, a: -PH, r: 14, w: 1, t: .45 + .55 * q, T: 1, on: false });
      /** spike cluster: q 0..1 the ground cracks, past 1 they stab up */
      const spikes = (i, x, y, q) => S.A.h.push({ id: 50 + i, k: "mixHash", src: "spikes", x, y, r: 1.6, t: q, T: 1, rage: q > 1 });
      const netShare = { rooster2: (x, u) => { camMode(x, { st: "mesh", kind_: "cast", k: u, lang: faction(x) }); }, throwAttack: x => camMode(x, { st: "mesh", kind_: "cast", k: 1, fired: true, lang: faction(x) }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("chargeRush", .7, 1.3); } };

      return {
        /* entrance: the collapsed machine is hauled upright by ropes, the gong rings */
        out_: w => { const u = ease(w / 1.3); camMode(4.4, { st: w > 1.7 ? "gong" : "resting", kind_: w > 1.7 ? "wavePh" : "", k: 1, wrapLines2: 1.3 * (1 - u) + .15 * sin(w * 16) * (1 - u), lang: faction(4.4) }); if (w < 1.3 && random() < .5) particles(4.4 + rnd(2), rnd(2), .2, rnd(1), rnd(1), 2, EARTH, .35, .7, -5); for (const s of [.3, .7, 1.1]) if (past(s)) { sound("shockwave", .6, 1.6); ORANGE.sh = .3; } if (past(3.35)) { sound("stoneImpact", 1, .5); wavePh(4.4, 0, 1); cry(.6); } },

        hoi: {
          tigertrap_collapse_: [
            // sharp bamboo screen slams down right where you stand, twice: sidestep both ways
            dodge("landscape", { far_: 2.6, cam2: u => cam2("a", [-9 + u, -4.6, 1.4 + u], [0, 0, 2.4], 62, { sharpness: .05 }), cast: u => { camMode(3.4, { st: "collapse_", kind_: "bash", k: u, z: 3.6 * ease(u), lang: faction(3.4) }); if (past(.2)) { emitFx("announce", { kind_: "bash" }); sound("stoneImpact", .7, .8); } }, darkness: q => { const w = ease(min(1, q * 1.4)); camMode(lerp(3.4, -4, w), { st: "collapse_", kind_: "bash", k: 1, fired: q > .8, z: q < .7 ? 3.8 : 3.8 * (1 - (q - .7) / .3), lang: faction(3.4) }); quad(1, -4, 0, .1, 3, 3.2, .06, C.coral, .4 + .5 * q, true); }, past: T => { camMode(-4, { st: "tired", wrapLines2: .5, lang: faction(3.4) }); if (past(0)) { emitFx("out_", { kind_: "bash" }); shatter(-4, 0); sound("shockwave", 1, .8); ORANGE.sh = .8; } } }),
            dodge("pullBack", { xm: -2.8, far_: 2.8, cast: u => camMode(0, { st: "collapse_", kind_: "bash", k: u, z: 3 * ease(u), lang: faction(3.4) }), darkness: q => { camMode(lerp(0, -2.8, ease(q)), { st: "collapse_", kind_: "bash", k: 1, z: 4.2 * (1 - q ** 3), lang: faction(3.4) }); quad(1, -2.8, 0, .1, 3, 3.2, .06, C.coral, .5 + .4 * q, true); }, past: T => { camMode(-2.8, { st: "tired", wrapLines2: .7, lang: faction(3.4) }); if (past(0)) { emitFx("out_", { kind_: "bash" }); shatter(-2.8, 0, 40); sound("shockwave", 1, .7); ORANGE.sh = 1; } } }),
            chain2({ x: 2.6, lia: true, slot_: () => camMode(2.6, { st: "tired", wrapLines2: .6, lang: faction(3.4) }) })],

          tigertrap_go: [
            // rolling logs: row after row
            dodge("jump", { cast: u => { camMode(6, { st: "go", kind_: "sharpness", k: u, lang: faction(6) }); for (let i = 0; i < 3; i++) if (u > .25 * i) go(i, -2.4 + 2.4 * i, 0); if (past(.2)) { emitFx("announce", { kind_: "sharpness" }); sound("missed", .9, .6); } }, darkness: q => { camMode(6, { st: "go", kind_: "sharpness", k: 1, fired: true, lang: faction(6) }); go(1, 0, .02 + .98 * Math.sqrt(q * 9 / 14), 5); go(0, -2.4, q * .8); }, past: T => { camMode(6, { st: "go", kind_: "sharpness", k: 1, fired: true, lang: faction(6) }); go(1, 0, min(1, .8 + T * .5)); go(0, -2.4, min(1, .8 + T * .5)); if (past(0)) { emitFx("out_", { kind_: "sharpness" }); sound("shockwave", .7, 1.2); } } }),
            dodge("jump", { cam2: u => cam2("a", [-7.4, -8.6 + u, 5.2], [-.6, 0, .6], 58, { sharpness: 0 }), darkness: q => { camMode(6, { st: "go", kind_: "sharpness", k: 1, fired: true, lang: faction(6) }); for (let i = 0; i < 3; i++) go(i, -1.8 + 1.8 * i, clamp((.02 + .98 * Math.sqrt(q * 9 / 14)) * (i === 1 ? 1 : .9))); }, past: T => { camMode(6, { st: "tired", lang: faction(6) }); for (let i = 0; i < 3; i++) go(i, -1.8 + 1.8 * i, min(1, .8 + T * .5)); } }),
            // one long pounce over the log pile to the frame
            () => { const x = 3.6; if (S.s.slot_) { camMode(x, { st: "tired", wrapLines2: .4, lang: faction(x) }); go(0, -2.6, 1); go(1, 2.4, 1); catAt(-5.2, 0, 0, PH, { p: { ...S.POSE.test_(1.5 * S.s.q), sq: .82 - .1 * S.s.q } }); windup(); cam2("v", [-8.8 + S.s.q, -2.2, .7], [x, 0, 1.6], 56 - 8 * S.s.q, { lia: .4, sharpness: .1 }); return; }
              if (S.s.fail2) { camMode(x, { st: "gong", kind_: "wavePh", k: 1, lang: faction(x) }); topple(-9, 0); return; }
              const u = span_(S.s.t, 0, .3), w = out(span_(S.s.t, .3, 1.5)); if (past(.3)) { heavyHit(x - 1.6, -.4, 2.0, auraColor(), 1.2); slash(x - 1.8, -1, 2.2, 2.2, .7, C.gold); shatter(x - 1.4, 0, 44); sound("heavyImpact", .9, .8); } camMode(x + 1.2 * w, { st: "dazed", wrapLines2: .4 + .4 * sin(PI * w), lang: faction(x) }); if (S.s.t < .3) { catAt(lerp(-5.2, x - 2.2, u), -.2, 3.4 * sin(PI * u) * (1 - .4 * u), PH, { p: S.POSE.soar }); streak2(0, lerp(-5.2, x - 2.2, u), -.2, 2, .7, auraColor()); slashLine(1, 1); } else catAt(x - 2.2 - 2.4 * w, -.6, 1.4 * sin(PI * w), PH, w < 1 ? { p: S.POSE.skin, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); cam2("w", [-3.6 + 1.6 * u, -7.4, 1.4], [lerp(-1, x - 1, u), 0, 2], 60, { lia: .14, sharpness: .03, tiltAngle: .07 * (1 - w) }); },
          ],

          tigertrap_mesh: [returnShot(0, netShare), returnShot(1, netShare),
            // three nets cast at once, roar to blow them back
            () => { const x = 4.4, L = (e, z) => { for (let i = -1; i <= 1; i++) cast(e, i * (.9 + .25 * e), z + .2 * i, -PH, false, 1.4); }; if (S.s.slot_) { const q = S.s.cast ? 0 : S.s.q; camMode(x, { st: "mesh", kind_: "cast", k: 1, fired: q > .05, lang: faction(x) }); L(lerp(x - 2, -2.4, q), 2.6 - 1.2 * q); catAt(-4.6, 0, 0, PH, { p: { ...S.POSE.test_(1.2 * S.s.q), nod: .25 } }); windup(); cam2("g", [-8.4, -3.2, 1.0 + .4 * q], [0, 0, 1.6], 60 - 4 * q, { lia: .35, sharpness: .08 }); return; }
              if (S.s.fail2) { camMode(x, { st: "mesh", kind_: "cast", k: 1, fired: true, lang: faction(x) }); L(lerp(-2.4, -6, span_(S.s.t, 0, .3)), 1.3); topple(-8.4, 0); return; }
              const u = out(span_(S.s.t, .1, .7)); if (past(.1)) { sound("dragonRoar", 1, 1.3); ORANGE.sh = .8; } if (S.s.t > .1 && S.s.t < 1) { for (let i = 0; i < 3; i++) wavePh(-4, 0, 1 + 12 * max(0, S.s.t - .1 - .14 * i)); } catAt(-4.6, 0, 0, PH, { p: { ...S.POSE.kneel, nod: -.45, puff: 1.6 } });
              if (u < 1) L(lerp(-2.4, x - .5, u), 1.4 + 1.6 * u); if (past(.7)) { heavyHit(x - 1, 0, 2.4, C.gold, 1.1); shatter(x, 0, 30); sound("heavyImpact", .8, 1.1); } camMode(x + 1.6 * out(span_(S.s.t, .7, 1.6)), { st: S.s.t > .7 ? "dazed" : "mesh", kind_: "cast", k: 1, lang: faction(x, S.s.t > .7 ? ["rope", "sit", "rope"] : undefined) }); cam2("h", [-6.8 - u, -6.0, 1.6 + .6 * u], [lerp(-2.6, 1.4, u), 0, 1.6], 64, { lia: .14, sharpness: .03 }); }],

          tigertrap_spikes: [
            // spikes erupt in clusters underfoot, spring high into the air
            dodge("len", { nz: 2.4, cast: u => { camMode(5.4, { st: "spikes", kind_: "rain", k: u, lang: faction(5.4) }); for (let i = 0; i < 5; i++) if (u > .16 * i) spikes(i, 2.4 - 1.6 * i, .5 * sin(i * 2), .45 * u); if (past(.2)) { emitFx("announce", { kind_: "rain" }); sound("stoneImpact", .7, 1.2); } }, darkness: q => { camMode(5.4, { st: "spikes", kind_: "rain", k: 1, fired: true, lang: faction(5.4) }); for (let i = 0; i < 5; i++) spikes(i, 2.4 - 1.6 * i, .5 * sin(i * 2), .5 + .5 * q + (i < 4 && q > .3 + .2 * i ? .2 : 0)); quad(1, -4, 0, .1, 3, 3.2, .06, C.coral, .4 + .5 * q, true); }, past: T => { camMode(5.4, { st: "tired", lang: faction(5.4) }); for (let i = 0; i < 7; i++) spikes(i, i < 5 ? 2.4 - 1.6 * i : -4 + (i - 5.5) * 2, i < 5 ? .5 * sin(i * 2) : 1.6, 1.05 + min(.14, T * .2)); if (past(0)) { emitFx("out_", { kind_: "rain" }); shatter(-4, 0); sound("shockwave", .9, 1.4); } } }),
            dashX()],

          tigertrap_gong: [
            // the gong strikes once, a wave sweeps along the ground
            dodge("jump", { cam2: u => cam2("a", [-6.4, -5.6 - u, .9], [2.6, 0, 3.0 + u], 66, { sharpness: .05, tiltAngle: -.07 }), cast: u => { camMode(4.6, { st: "gong", kind_: "wavePh", k: u, lang: faction(4.6) }); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("appear", .9, .4); } glow(4.6, -.2, 5.2, 1 + 2.4 * u, C.gold, u); }, darkness: q => { camMode(4.6, { st: "gong", kind_: "wavePh", k: 1, fired: true, lang: faction(4.6) }); wavePh(4.6, 0, lerp(1, 8.6, q)); }, past: T => { camMode(4.6, { st: "gong", kind_: "wavePh", k: 1, fired: true, lang: faction(4.6) }); wavePh(4.6, 0, 8.6 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh", r: 9 }); sound("stoneImpact", 1, .5); ORANGE.sh = .6; } } }),
            // stalk low through the pounding gongs, getting closer with every beat you stay up
            hold2({ mx: -3, tx: .6, Rm: 9.4, boss: u => { camMode(4.6, { st: "gong", kind_: "wavePh", k: 1, fired: u > .3, lang: faction(4.6) }); for (let i = 0; i < 3; i++) if (u > .25 * i) wavePh(4.6, 0, 1 + 12 * ((u - .25 * i) % .75)); if (past(.4)) sound("stoneImpact", .9, .5); }, squash2: q => { camMode(4.6, { st: "gong", kind_: "wavePh", k: 1, fired: true, lang: faction(4.6) }); for (let i = 0; i < 4; i++) wavePh(4.6, 0, 1 + ((S.t * 7 + i * 2.6) % 10.4)); ORANGE.sh = max(ORANGE.sh, .1 + .2 * q); quad(1, -3, 0, .1, 1, 1 + 2 * q, .05, auraColor(), q, true); }, shatter: u => { camMode(4.6 + u, { st: "dazed", wrapLines2: .5 * u, lang: faction(4.6) }); if (past(.15)) { sound("dragonRoar", 1, 1.2); wavePh(-3, 0, 2); shatter(4.6, 0, 26); } } }),
            particle_({ x: 3.6, slot_: () => camMode(3.6, { st: "tired", wrapLines2: .4, lang: faction(4.6) }) }), () => S.backdrop()],
        },

        finale: [
          // 1. three rope pullers run across in front: slip through without touching anyone
          () => { const bx = 5, P = (w = 0) => [0, 1, 2].map(i => { const x = -2 + 2 * i, y = (i % 2 ? -1 : 1) * (3.4 - .6 * sin(w * 3 + i)); return { i, x, y, a: ang(bx - x, -y), st: "rope" }; }); const boss = o => camMode(bx, { st: "collapse_", kind_: "bash", k: 1, z: 1.4, lang: P(S.t), ...o });
            if (S.s.slot_) { boss(); for (let i = 0; i < 3; i++) beam(-2 + 2 * i, (i % 2 ? -1 : 1) * 3.2, 1, bx, 0, 3.4, .03, CRATE); catAt(-6 - (S.s.cast ? 1 - ease(S.s.t / 1.4) : 0), 0, 0, PH, { p: { ...S.POSE.test_(1.2 * S.s.q), pitch: .9, sq: .72 } }); windup(); cam2("a", [-10 + 2 * S.s.q, -1.6 + .5 * sin(S.t * .6), 2.6 - 1.4 * S.s.q], [1, 0, 1.6], 58, { lia: .4, sharpness: .04 }); return; }
            if (S.s.fail2) { missed(() => boss(), -9); return; }
            const u = span_(S.s.t, 0, 1.1); boss({ st: "tired", z: 0 }); const x = lerp(-6, .8, ease(u)), y = 1.1 * sin(u * PI * 3) * (1 - u * .4); catAt(x, y, 0, PH + .6 * cos(u * PI * 3) * (1 - u), u < 1 ? { st: "walk", spd: 11, p: { pitch: 1.1, sq: .7 } } : { p: S.POSE.kneel }); if (u < 1) streak2(0, x - .5, y, .7, .4, auraColor()); if (past(.1)) sound("dodge", 1, .9); if (past(.6)) sound("dodge", .8, 1.2); cam2("b", [x - 4.6, -5.6, 2.2 - u], [x + 1.2, 0, 1.2], 62, { lia: .2, sharpness: .05, tiltAngle: .06 * sin(u * PI * 3) }); },
          // 2. sit still in the clearing, claws sheathed: one by one they let go and the machine slackens
          () => { const q = S.s.fail2 ? 1 : S.s.cast ? 0 : S.s.q, x = 4.6, st = [0, 1, 2].map(i => !S.s.slot_ && !S.s.fail2 || q > .3 * (i + 1) ? "sit" : "rope"); const boss = () => camMode(x, { st: "still", wrapLines2: S.s.slot_ ? .8 * q : .85, lang: faction(x, st, { ledger: q < .9 ? 1 : 0 }) });
            if (S.s.fail2) { missed(() => camMode(x, { st: "gong", kind_: "wavePh", k: 1, lang: faction(x, ["burn", "burn", "burn"]) }), -6); return; }
            boss(); catAt(.4, -1.4, 0, PH + .5, { st: "sit", p: { eye: 1 - .9 * q, nod: .1 + .1 * q, ear: .2 } }); if (S.s.k.held) for (let i = 0; i < 3; i++) if (random() < .06) particles(.4 + rnd(4), -1.4 + rnd(3), .5 + random() * 1.6, rnd(.3), rnd(.3), .2, [.75, 1, .45], .14, 2.2, 0, 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + S.t * .6, r = 5 - 3.8 * q; glow(.4 + cos(a) * r, -1.4 + sin(a) * r, 1 + .4 * sin(S.t * 2 + i), .5 + .3 * q, [.8, 1, .4], .8); }
            if (!S.s.slot_) for (let i = 0; i < 3; i++) if (past(.1 + .15 * i)) sound("appear", .5, 1.2 + .15 * i);
            cam2("c", [-2.2 + 1.4 * q, -8.6 + 1.6 * q, 3.6 - 2 * q], [1.8, .2, 1.2], 54 - 4 * q, { lia: .7, sharpness: .1 }); },
          // 3. one claw swipe cuts the gong cord: the gong drops to the ground
          () => { const x = 4.6, village = faction(x, ["sit", "sit", "sit"]); const boss = o => camMode(x, { st: "still", wrapLines2: .85, lang: village, noRope: true, ...o });
            if (S.s.slot_) { boss(); glow(x, -.2, 4.6, 1 + 1.6 * S.s.q, C.gold, .8); catAt(.4, -1, 0, PH + .15, { p: S.POSE.test_(1.3 * S.s.q) }); windup(); cam2("d", [-3.2, -5.2, .7], [x, 0, 3.0], 58, { lia: .45, sharpness: .08, tiltAngle: .06 }); return; }
            if (S.s.fail2) { missed(() => boss({ st: "gong", kind_: "wavePh", k: 1 }), -5); return; }
            const u = span_(S.s.t, 0, .2), w = span_(S.s.t, .2, 1.0); boss({ st: "dazed", wrapLines2: .85 + .15 * w }); if (past(.2)) { slash(x, -1, 4.4, 2.4, -.5, C.gold); prev2(x, -.6, 4.4, C.gold, 1.2); sound("high_2", 1, 1.4); } if (past(1.0)) { sound("stoneImpact", 1, .45); wavePh(x - 2.4, -1.6, 1); shatter(x - 2.4, -1.6, 16); ORANGE.sh = .7; } if (S.s.t > 1) wavePh(x - 2.4, -1.6, 1 + 9 * (S.s.t - 1));
            const gz = w < 1 ? max(.3, 4.4 * (1 - w * w)) : .3; glow(x - 2.4 * w, -1.6 * w, gz, 2.2, C.gold, .9); catAt(lerp(.4, x - 1.4, ease(u)) - 2.6 * out(span_(S.s.t, .3, 1.1)), -1, 4.2 * sin(PI * span_(S.s.t, 0, .9)), PH, S.s.t < .2 ? { p: S.POSE.swing } : S.s.t < .9 ? { p: S.POSE.skin, spin: -TAU * ease(span_(S.s.t, .25, .85)) } : { p: S.POSE.stomp }); cam2("e", [-3.6, -6.6, 1.0], [x - 1.6, 0, lerp(4, 1.2, ease(w))], 62, { lia: .2, sharpness: .05 }); },
          // 4. pounce from high up and topple the machine, then step back three paces and sit facing away; the five-tiger painting in the shrine turns to look
          () => { const x = 4.6, village = faction(x, ["sit", "sit", "sit"], { ledger: 1 }); const boss = o => camMode(x, { st: "still", wrapLines2: .9, lang: village, noRope: true, ...o });
            if (S.s.slot_) { boss({ st: "dazed" }); catAt(-2.2, 0, 0, PH, { p: { ...S.POSE.test_(1.6 * S.s.q), sq: .8 - .12 * S.s.q, nod: -.25 } }); windup(); cam2("f", [-6 + .8 * S.s.q, -3.0, .6], [x, 0, 2.6], 58 - 6 * S.s.q, { lia: .45, sharpness: .1, tiltAngle: -.06 * S.s.q }); return; }
            if (S.s.fail2) { missed(() => boss({ st: "gong", kind_: "wavePh", k: 1 }), -7); return; }
            const u = S.s.t;
            if (u < .45) { const w = u / .45; boss(); catAt(lerp(-2.2, x, w), 0, 5.6 * sin(PI * w * .8), PH, { p: S.POSE.slam }); streak2(0, lerp(-2.4, x - .3, w), 0, 5.4 * sin(PI * w * .8) + .3, .9, auraColor()); slashLine(1, 1); cam2("g", [-2, -8.2, 1.4], [2.4, 0, 3], 66, { sharpness: 0, tiltAngle: .07 }); return; }
            const v = u - 1.4, pullBack = ease(span_(u, 2.6, 4.6)), xc = x - 2.4 - 4.2 * pullBack; if (past(.45)) { finisher(x, -.3, 2, 1.5); shatter(x, 0, 70); sound("shockwave", 1, .6); ORANGE.sh = 1; }
            camMode(x, { st: "still", wrapLines2: .9 + .75 * out(span_(u, .45, 1.1)), noRope: true, lang: faction(x, ["sit", "sit", "sit"], { ledger: u < 5.2 ? 1 : 0 }) });
            if (u < 2.6) { catAt(x - 2.4 * out(span_(u, .5, 1.2)), 0, 2.4 * (1 - out(span_(u, .45, 1.0))), PH, { p: u < 1.0 ? S.POSE.stomp : S.POSE.kneel }); cam2("h", [x - 4.4 - v * .3, -7.4, 2.4], [x, .4, 1.2], 56, { lia: .2, sharpness: .1 }); return; }
            if (u < 4.8) { catAt(xc, 0, 0, PH, { st: "walk", spd: -2.2 }); for (let i = 0; i < 3; i++) if (past(2.8 + .6 * i)) sound("stomp", .5, .8); cam2("i", [xc - 1, -7.6, 1.8], [xc + 3.2, .6, 1.1], 52, { lia: .6, sharpness: .2 }); return; }
            sit(xc, 0, 0, lerp(PH, -.35, ease(span_(u, 4.9, 5.7))), u - 4.8, 0);
            for (let i = 0; i < 6; i++) { const e = ease(span_(u, 5.4 + .2 * i, 6.6 + .2 * i)), a = i * TAU / 6 + u * .5; glow(xc + cos(a) * lerp(6, 1.1, e), sin(a) * lerp(6, 1.1, e), 1 + .5 * sin(u * 1.6 + i), .7, [.8, 1, .4], .85 * e); }
            const tr = ease(span_(u, 7.1, 7.9)); if (past(7.1)) sound("dragonRoar", .4, 1.7); if (tr > 0) for (let i = 0; i < 5; i++) glow(-19.5 + .7 * (i - 2), 14.4, 1.5 + (i % 2) * .5, 2.2 * tr, [[1, .8, .3], [1, 1, 1], [.4, .65, 1], [1, .35, .25], [1, .8, .4]][i], .85);
            if (u < 6.9) cam2("j", [xc + 1.6, -6.4, 1.3], [xc + 1.2, .2, 1.0], 48, { lia: .8, sharpness: .25 }); else orbitCam("l", [xc - 3.4, 3.6, 1.2], -.05 + .1 * (u - 6.9), 13 + (u - 6.9), 3.2 + .7 * (u - 6.9), 54, { lia: 1.1, sharpness: .05 });
          },
        ],
      };
    },
  });

  /* ============================================================ Ma Trành
     sleeve → ghost lantern → standing behind you → leading people to the cliff → borrowed faces. Finish: stand still and check shadows, pounce the one without a shadow, dodge the lantern storm, swat the lamp down; the faces return and the soul remembers its name. */
  R.addFoe("tigerGhost", {
    timer: { R: .8, H: 1.6, Z: .35, X: 1.9, M: 2.45, far_: 5.2, aura: 2.4, nz: 2.0, cast: "ghostLamp" },
    hoi: [
      { id: "tigerGhost_swipe", phase: 1, color_: .16, beat2: [PARRY(1.4), DODGE_THROUGH(.12), COMBO("TÁT LIỀN!")] },
      { id: "tigerGhost_lamp", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS("TÁT TRẢ ĐÈN!")] },
      { id: "tigerGhost_hide", phase: 2, color_: .16, beat2: [DODGE(2.1, "QUAY PHẮT LẠI!"), SPIN] },
      { id: "tigerGhost_cast", phase: 2, color_: .17, beat2: [K("NHẢY CHẶN ĐẦU!", 1.9, .95, 1.7, [[.4, 1.5, 1]], { contact: [[0, .3, .5]], missCost: .2 }), HOLD(.3), K("VỒ NGỌN ĐÈN!", .4, .95, 2.3, [[.24, 5, 2]], { contact: [[0, .22, .5]], missCost: .2 })] },
      { id: "tigerGhost_borrowing", phase: 3, color_: .19, beat2: [J("KẺ KHÔNG CÓ BÓNG!", 2.4, 1.0, 1.8, [[.34, 3, 2]], { contact: [[0, .3, .5]], missCost: .2 }), KNOCK_UP, SLAM2] },
    ],
    finale: [CHARGE2(2.6, .5), CK("J", "VỒ KẺ MƯỢN MẶT!", .6, 1.0, 1.5, [[.3, 2, 2]]), CK("L", "LÁCH BÃO ĐÈN!", .5, .95, 1.5), CK("K", "TÁT RƠI ĐÈN!", .7, 1.0, 9.6, [[.26, 3, 2], [1.3, 1, 2]], { contact: [[0, .22, .5]] })],
    en: { "TÁT LIỀN!": "CLAW AWAY!", "TÁT TRẢ ĐÈN!": "SWAT THE LANTERN BACK!", "QUAY PHẮT LẠI!": "WHIP AROUND!", "NHẢY CHẶN ĐẦU!": "LEAP IN THE WAY!", "VỒ NGỌN ĐÈN!": "POUNCE THE LANTERN!", "KẺ KHÔNG CÓ BÓNG!": "THE ONE WITH NO SHADOW!", "VỒ KẺ MƯỢN MẶT!": "POUNCE THE FACE THIEF!", "LÁCH BÃO ĐÈN!": "WEAVE THE LANTERNS!", "TÁT RƠI ĐÈN!": "KNOCK THE LANTERN DOWN!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, particle_, returnShot, chain2, bell, parry, hold2, rotate_, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, streak2, aura, past, auraColor, slashLine, windup, risingBits, gold2, flyAtCam, missed, sit, finisher,
        C, K: ORANGE, quad, burst, splash, ripple, glow, particles, beam, slash, sound, flash, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, span_ } = S;
      const MA = [.55, .86, 1], AM = [1, .85, .6];
      const topple = (x = -8, y = 0) => { gold2(x, y); flyAtCam(x, y); };
      /** place the ghost; o.lang: villagers, o.an: fade into darkness 0..1, o.mat: wearing a human face */
      const vertMap = (x, o = {}) => { slam(x, { ...o, b: { hide: o.hide || 0, mat: !!o.mat, noLunge: false, bowHead: o.bowHead, arm: o.arm } }); S.A.lang = o.lang || []; };
      const person = (i, x, y, a, st = "byId", o = {}) => ({ i, x, y, a, st, ...o });
      const lamp = (x, y, z, a = -PH, k = 1.1) => cast(x, y, z, a, false, k);
      const sparks = (x, y, z, n = 26) => { burst(x, y, z, n, MA, { v: 7, s: .22, l: .8, g: -3 }); quad(1, x, y, z, .4, 4, .35, MA, .8); };
      const sleeve = { darkness: (x, u) => vertMap(x, { st: "swipe", kind_: "fan", k: u }), firefly: (x, i, k, f) => vertMap(x, { st: "swipe", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1, z: .35 + .3 * (i % 2) }), rage: i => { emitFx("out_", { kind_: "fan", s: i % 2 ? -1 : 1, r: 5 }); sound("dodge", .9, .7); } };
      const throwLamp = { rooster2: (x, u) => { vertMap(x, { st: "lamp", kind_: "cast", k: u }); for (let i = 0; i < 3; i++) if (u > .2 * i) lamp(x - 1.4, -2 + 2 * i, 2 + .3 * i + .2 * sin(S.t * 4 + i)); }, throwAttack: x => vertMap(x, { st: "lamp", kind_: "cast", k: 1, fired: true }), rage: () => { emitFx("out_", { kind_: "cast" }); sound("appear", .7, 1.3); } };

      return {
        /* entrance: a lamp moves in the dark, a white robe appears around it, then it turns its face */
        out_: w => { const u = ease(w / 1.4), x = lerp(9, 4.4, u); vertMap(x, { st: w > 1.6 ? "gam" : "still", hide: .96 * (1 - ease(span_(w, .5, 1.4))), a: lerp(0, -PH, ease(span_(w, 1.0, 1.6))) }); if (w < 1.3) lamp(x - .5, -.4, 1.6 + .25 * sin(w * 7), -PH, 1.3); if (past(.4)) sound("appear", .6, .5); if (past(2.4)) sound("stomp", .5, 1.6); if (past(2.75)) sound("stomp", .5, 1.6); if (past(3.35)) cry(.6); },

        hoi: {
          tigerGhost_swipe: [parry(0, sleeve), parry(1, sleeve), chain2({ slot_: () => vertMap(2.9, { st: "tired" }) })],

          tigerGhost_lamp: [returnShot(0, throwLamp), returnShot(1, throwLamp), returnShot(2, throwLamp), bell({ slot_: x => vertMap(x, { st: "dazed" }), rage: H => sparks(...H, 50) })],

          tigerGhost_hide: [
            // the lamp goes out; it reappears right behind you
            () => { const h = S.s.cast ? S.s.t / S.s.beat.enter : 1; if (S.s.slot_) { if (S.s.cast && h < .5) { vertMap(3, { st: "hide", kind_: "sealed", k: h * 2, hide: ease(h * 2) * .97 }); catAt(-1, 0, 0, PH, { p: S.POSE.flaunt }); if (past(.2)) { emitFx("announce", { kind_: "sealed" }); sound("appear", .9, .45); } cam2("a", [-6.2, -5.4, 1.6], [1, 0, 1.8], 58, { sharpness: .1 }); return; } const q = S.s.cast ? 0 : S.s.q; vertMap(-3.8, { st: "hide", kind_: "fan", k: q, a: PH, hide: .97 * (1 - span_(h, .5, 1)) }); catAt(-1, 0, 0, PH - .35 * q, { p: { ...S.POSE.test_(1.2 * q), nod: -.15 } }); lamp(-3.2, -.7, 2.6, PH, 1 + .6 * q); aura(-1, 0, -.1, 1.5, auraColor(), .3 + .5 * q); cam2("b", [1.8 - .9 * q, -2.4, 1.3 + .2 * q], [-3.2, 0, 2.2], 54 - 8 * q, { lia: .6, sharpness: .16, tiltAngle: .09 * q }); return; }
              if (S.s.fail2) { vertMap(-3, { st: "hide", kind_: "fan", k: 1, fired: true, a: PH }); topple(6, 0); return; }
              const u = out(S.s.t / .5); if (past(0)) { sound("dragonRoar", .8, 1.6); prev2(-2.4, -.3, 2, C.cream, 1.1); sound("heavyImpact", .7, 1.3); ORANGE.sh = .5; } vertMap(lerp(-3.4, 3, ease(span_(S.s.t, .1, 1.0))), { st: "dazed", a: PH - PI * ease(span_(S.s.t, .1, 1.0)), z: .35 + 1.6 * sin(PI * span_(S.s.t, .1, 1.0)) }); catAt(-1 - .2 * u, 0, 0, lerp(PH - .35, -PH, u) + PI * ease(span_(S.s.t, .7, 1.1)), { p: S.POSE.swing }); slash(-2, -.8, 1.8, 1.6 * (1 - u), .4, C.gold); cam2("c", [-3.6 - u, -5.4, 1.4], [-.6, 0, 1.6], 62, { lia: .2, sharpness: .05, tiltAngle: -.07 * (1 - u) }); },
            rotate_],

          tigerGhost_cast: [
            // three people follow the lamp to the cliff edge: leap over and land in front of them
            () => { const x = 8.2, P = (money, st = "byId") => [0, 1, 2].map(i => person(i, money - .9 * (i % 2), -1.8 + 1.8 * i, st === "burn" ? -PH : PH, st)); if (S.s.slot_) { const d = S.s.cast ? S.s.t : S.s.beat.enter + S.s.q, money = min(4.6, -1 + 1.9 * d); vertMap(x, { st: "cast", kind_: "toward", k: 1, fired: true, a: -PH, lang: P(money) }); catAt(-6, -3, 0, PH + .3, { p: { ...S.POSE.test_(1.4 * S.s.q), sq: .84 } }); windup(); if (past(.3)) { emitFx("announce", { kind_: "toward" }); sound("appear", .8, .7); } cam2("a", [-10, -7.4, 3.8 - S.s.q], [2.6, 0, 1.0], 58, { lia: .5, sharpness: .04 }); return; }
              if (S.s.fail2) { vertMap(x + 2 * S.s.t, { st: "cast", kind_: "toward", k: 1, fired: true, lang: P(4.6 + 2.2 * S.s.t) }); topple(-9, -3); return; }
              const u = span_(S.s.t, 0, .4); vertMap(x, { st: S.s.t > .4 ? "dazed" : "cast", kind_: "toward", k: 1, lang: P(4.6 - 1.2 * ease(span_(S.s.t, .5, 1.6)), S.s.t > .5 ? "burn" : "byId") }); catAt(lerp(-6, 5.9, ease(u)), lerp(-3, 0, u), 4.2 * sin(PI * u), lerp(PH, -PH, ease(span_(S.s.t, .2, .5))), u < 1 ? { p: S.POSE.soar } : { p: S.POSE.stomp }); if (u < 1) streak2(0, lerp(-6, 5.6, ease(u)), lerp(-3, 0, u), 4.2 * sin(PI * u) + .5, .6, auraColor()); if (past(.4)) { sound("stoneImpact", 1, .9); heavyHit(5.9, 0, .5, auraColor(), .8); wavePh(5.9, 0, 1); } cam2("b", [1.6, -8.6, 2.2], [4.6, 0, 1.4], 62, { lia: .25, sharpness: .04 }); },
            // stand still before them: they see a real tiger and run home
            hold2({ mx: 1.4, tx: 1.4, Rm: 9, p: { pitch: .1, sq: 1.06, nod: -.2, f1: -.2, f2: .2 }, boss: u => { vertMap(7.6, { st: "cast", kind_: "toward", k: 1, fired: true, lang: [0, 1, 2].map(i => person(i, -5 + 4 * u - .8 * (i % 2), -2 + 2 * i, PH)) }); if (past(.3)) sound("appear", .8, .9); }, squash2: q => { vertMap(7.6, { st: "cast", kind_: "toward", k: 1, fired: true, lang: [0, 1, 2].map(i => q > .28 * (i + 1) ? person(i, -1 - 1.2 * q, -2.4 + 2.4 * i, -PH) : person(i, -1.2 - .8 * (i % 2), -2 + 2 * i, PH, "byId", { ledger: 1 })) }); for (let i = 0; i < 3; i++) if (random() < .3) particles(7 - 8 * random(), rnd(1), 2.6, -5, rnd(1), 0, AM, .14, .6, 0, 0); }, shatter: u => { vertMap(7.6 + u, { st: "dazed", lang: [0, 1, 2].map(i => person(i, -2.2 - 9 * u, -2.4 + 2.4 * i, -PH, "burn")) }); if (past(.12)) { sound("jump", .9, 1.3); quad(3, 1.4, 0, 1.3, .5, 5, .6, C.gem, .8); } } }),
            // the ghost loses its people and raises the lamp high: pounce up to grab it
            () => { const x = 4.4, z = 2.6; if (S.s.slot_) { vertMap(x, { st: "lamp", kind_: "cast", k: 1, z, a: -PH }); lamp(x - 1.4, -.5, z + 2.6 + .2 * sin(S.t * 5), -PH, 1.8); catAt(-3.4, 0, 0, PH, { p: S.POSE.test_(1.4 * S.s.q) }); windup(); cam2("c", [-6.4, -3.4, .6], [x - 1, 0, 3.6], 60 - 6 * S.s.q, { lia: .4, sharpness: .08, tiltAngle: -.07 }); return; }
              if (S.s.fail2) { vertMap(x, { st: "lamp", kind_: "cast", k: 1, fired: true, z }); lamp(lerp(x - 1.4, -7, span_(S.s.t, 0, .35)), 0, lerp(z + 2.6, .8, span_(S.s.t, 0, .35)), -PH, 1.8); topple(-8, 0); return; }
              const u = span_(S.s.t, 0, .24), w = out(span_(S.s.t, .24, 1.3)); if (past(.24)) { heavyHit(x - 1.4, -.5, z + 2.4, C.gold, 1.3); sparks(x - 1.4, -.5, z + 2.4, 46); sound("heavyImpact", 1, 1); } vertMap(x + 1.4 * w, { st: "stun", z: z * (1 - w) + .1, a: -PH, flipOver: -.6 * sin(PI * w) }); catAt(lerp(-3.4, x - 2.2, u) - 1.6 * w, -.5, lerp(0, z + 1.8, u) * (1 - w * w), PH, w > .95 ? { p: S.POSE.stomp } : { p: S.POSE.swing }); if (S.s.t < .24) slashLine(1, 1); cam2("d", [-3.8, -6.6, 1.6], [x - 1.2, 0, lerp(3.8, 1.8, w)], 60, { lia: .14, sharpness: .04, tiltAngle: .08 * (1 - w) }); },
          ],

          tigerGhost_borrowing: [
            // five identical people circle the tiger: look at the ground, one has no shadow
            () => { const count_ = 3, rootNode = i => i * TAU / 5 + .35, hoop = (spin2, o = {}) => [0, 1, 2, 3, 4].map(i => { const a = rootNode(i) + spin2, x = -.6 + cos(a) * 4.2, y = sin(a) * 4.2; return person(i, x, y, ang(-.6 - x, -y), "assemble", { vertMap: i === count_, ...o[i] }); }); const turnT = S.s.slot_ ? (S.s.cast ? -1.6 * (1 - ease(S.s.t / S.s.beat.enter)) : 0) : 0, a3 = rootNode(count_), gx = -.6 + cos(a3) * 4.2, gy = sin(a3) * 4.2;
              if (S.s.slot_) { vertMap(gx, { st: "borrowing", kind_: "toward", k: 1, fired: true, lang: hoop(turnT) }); const q = S.s.cast ? 0 : S.s.q; catAt(-.6, 0, 0, lerp(PH, ang(gx + .6, gy), q) + .7 * sin(S.t * 2) * (1 - q), { p: S.POSE.test_(1.3 * q) }); windup(); if (past(.3)) { emitFx("announce", { kind_: "toward" }); sound("appear", .9, .6); } cam2("a", [-.6 - 1.4, -6.4 - 2 * (1 - q), 8 - 4 * q], [-.6, 0, .5], 56, { lia: .6, sharpness: 0 }); return; }
              if (S.s.fail2) { vertMap(gx, { st: "borrowing", kind_: "toward", k: 1, lang: hoop(0, { 0: { st: "burn" }, 1: { st: "burn" }, 2: { st: "burn" } }) }); topple(-9, 1); return; }
              const u = span_(S.s.t, 0, .34), w = out(span_(S.s.t, .34, 1.5)), hx = 3.4; if (S.s.t < .34) { vertMap(gx, { st: "borrowing", kind_: "toward", k: 1, lang: hoop(0) }); catAt(lerp(-.6, gx, u), lerp(0, gy, u), 2 * sin(PI * u), ang(gx + .6, gy), { p: S.POSE.soar }); streak2(0, lerp(-.6, gx, u), gy * u, 1, .6, auraColor()); }
              else { if (past(.34)) { heavyHit(gx, gy, 1.5, MA, 1.2); sparks(gx, gy, 1.6, 44); emitFx("revealFace"); sound("heavyImpact", 1, 1.1); } vertMap(lerp(gx, hx, w), { st: "stun", y: lerp(gy, 0, w), z: 1.8 * sin(PI * w) + .3, flipOver: -.8 * sin(PI * w), lang: [0, 1, 2, 4].map(i => { const a = rootNode(i), r = 4.2 + 5 * w; return person(i, -.6 + cos(a) * r, sin(a) * r, ang(cos(a), sin(a)), "burn"); }) }); catAt(lerp(gx, .2, w), lerp(gy, 0, w), 1.4 * sin(PI * w), PH, w < 1 ? { p: S.POSE.skin, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); }
              cam2("b", [-3.6, -8.2, 3.4 - 1.6 * w], [lerp(gx * .6, 2, w), gy * .4 * (1 - w), 1.3], 60, { lia: .3, sharpness: .04, tiltAngle: .05 * (1 - w) }); },
            particle_({ x: 3.4, slot_: () => vertMap(3.4, { st: "tired" }) }), () => S.backdrop()],
        },

        finale: [
          // 1. stand still among the five, look down: the shadows light up one by one, exactly one is missing
          () => { const q = S.s.fail2 ? 1 : S.s.cast ? 0 : S.s.q, k = 2, G = i => { const a = -1.1 + i * .55; return [1 + cos(a) * 4.6, sin(a) * 5]; }; const village = () => [0, 1, 2, 3, 4].map(i => { const [x, y] = G(i); return person(i, x, y, ang(-2 - x, -y), "assemble", { vertMap: i === k }); }); const boss = () => vertMap(G(k)[0], { st: "borrowing", kind_: "toward", k: 1, fired: true, lang: village() });
            if (S.s.fail2) { missed(boss, -7); return; } boss(); catAt(-2.4, 0, 0, PH, { st: "sit", p: { nod: .3 - .3 * q, eye: .4 + .6 * q, turn: .7 * sin(q * PI * 2) } }); for (let i = 0; i < 5; i++) { const [x, y] = G(i), e = clamp(q * 6 - i); if (i !== k) { if (e > 0) quad(1, x, y, .05, .9, 1 + .3 * e, .05, AM, .7 * e, true); } else if (e > .5) glow(x, y, 2.9, 1.2 + .4 * sin(S.t * 9), C.coral, .7); }
            cam2("a", [-8.6 + 2.6 * q, -3.4 + 1.4 * sin(q * PI), 6.4 - 3 * q], [1.6, 0, .6], 56, { lia: .7, sharpness: .04 }); },
          // 2. pounce that one: the human mask shatters
          () => { const x = 4; const boss = o => vertMap(x, { st: "resting", mat: true, arm: [.7, .3], ...o }); if (S.s.slot_) { boss(); catAt(-2.4, 0, 0, PH, { p: S.POSE.test_(1.5 * S.s.q) }); windup(); needEye(S.s.q, "b"); return; }
            if (S.s.fail2) { missed(() => boss({ st: "swipe", kind_: "fan", k: 1, fired: true }), -6); return; }
            const u = span_(S.s.t, 0, .3), w = out(span_(S.s.t, .3, 1.4)); if (past(.3)) { heavyHit(x - .7, -.3, 2.7, AM, 1.1); burst(x - .7, -.3, 2.7, 40, AM, { v: 8, s: .3, l: 1.1, g: -8 }); sound("high_2", 1, 1.1); } vertMap(x + 1.6 * w, { st: "stun", mat: S.s.t < .3, z: .35 + .8 * sin(PI * w), flipOver: -.7 * sin(PI * w), bowHead: .3 * w }); catAt(lerp(-2.4, x - 1.3, u) - 2 * w, 0, (S.s.t < .3 ? 1.8 * sin(PI * u * .7) : 1.45 * (1 - w)), PH, S.s.t < .3 ? { p: S.POSE.soar } : w < 1 ? { p: S.POSE.skin, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); cam2("c", [-1.6 - 2.4 * w, -5.2, 2.0], [x - .6 + w, 0, 2.3 - .6 * w], 56, { lia: .14, sharpness: .08, tiltAngle: -.07 * (1 - w) }); },
          // 3. it calls down a swarm of lanterns: dodge each one
          () => { const x = 5.4; const boss = o => vertMap(x, { st: "lamp", kind_: "cast", k: 1, z: 1.4, ...o }); const soar = p => { for (let i = 0; i < 9; i++) { const e = clamp(p * 1.3 - i * .035), a = i * 2.4; lamp(lerp(x - 1 + 1.6 * cos(a), -6 - (i % 3), e), lerp(2.8 * sin(a), 1.3 * sin(a * 1.7), e), lerp(4.4 + 1.2 * cos(a * 1.3), .9, e ** 1.6), -PH, 1); } };
            if (S.s.slot_) { const q = S.s.cast ? 0 : S.s.q; boss({ fired: q > .05 }); soar(.55 * q + (S.s.cast ? 0 : .02)); catAt(-3, 0, 0, PH, { p: S.POSE.test_(1.1 * S.s.q) }); windup(); cam2("d", [-7.8, -3.4, 1.0], [x - 2, 0, 3.2 - q], 66, { lia: .4, sharpness: .02, tiltAngle: .06 }); return; }
            if (S.s.fail2) { missed(() => { boss({ fired: true }); soar(.55 + S.s.t * 1.2); }, -7); return; }
            const u = span_(S.s.t, 0, 1.2); boss({ st: "tired", z: .6 }); soar(.55 + .6 * u); const y = 1.8 * sin(u * PI * 3) * (1 - .5 * u), px = lerp(-3, 1.2, u); catAt(px, y, .9 * abs(sin(u * PI * 3)), PH - .5 * cos(u * PI * 3) * (1 - u), u < 1 ? { p: { ...S.POSE.test_(1), roll: .7 * sin(u * PI * 3), pitch: .9 } } : { p: S.POSE.kneel }); if (u < 1) streak2(0, px - .4, y, .9, .4, auraColor()); for (let i = 0; i < 4; i++) if (past(.1 + .28 * i)) { sparks(px - 1.2, -y, .4, 14); sound("dodge", .7, 1 + .15 * i); } cam2("e", [px - 4.2, -4.8, 2.0], [px + 2, 0, 1.3], 66, { lia: .15, sharpness: .03, tiltAngle: .08 * sin(u * PI * 3) }); },
          // 4. swat the lamp down: the faces fly back to their people, the soul asks its name, remembers and fades; behind the tiger a small shadow trembles, hugging a speck of light
          () => { const x = 3.6; const boss = o => vertMap(x, { st: "still", arm: [1.2, .5], ...o }); if (S.s.slot_) { boss({ st: "lamp", kind_: "cast", k: 1 }); lamp(x - 1.3, -.5, 2.4 + .15 * sin(S.t * 6), -PH, 2); catAt(-.8, 0, 0, PH, { p: S.POSE.test_(1.5 * S.s.q) }); windup(); cam2("f", [-4.2 + .6 * S.s.q, -3.4, 1.2], [x - 1, 0, 2.3], 56 - 8 * S.s.q, { lia: .45, sharpness: .12 }); return; }
            if (S.s.fail2) { missed(() => boss({ st: "lamp", kind_: "cast", k: 1, fired: true }), -5); return; }
            const u = S.s.t;
            if (u < .26) { const w = u / .26; boss(); lamp(x - 1.3, -.5, 2.4, -PH, 2); catAt(lerp(-.8, x - 2, w), -.3, 1.8 * w, PH, { p: S.POSE.swing }); slashLine(1, 1); cam2("g", [-1.6, -4.6, 1.4], [x - 1, 0, 2.2], 68, { sharpness: 0 }); return; }
            const mat = [[7.6, -2.6], [-4.4, 3.0], [6.8, 3.4]], village = mat.map(([a, b], i) => person(i, a, b, ang(x - a, -b), "assemble", { ledger: u < 3 ? 1 : 0 }));
            if (past(.26)) { finisher(x - 1.3, -.5, 2.3, 1.4); sparks(x - 1.3, -.5, 2.4, 60); sound("shockwave", .9, 1.3); } if (past(1.0)) { sound("stomp", .7, 1.2); sparks(x - 2, -1.4, .2, 20); }
            if (u < 1.3) { const w = span_(u, .26, 1.0); boss({ st: "dazed", lang: village }); lamp(x - 1.3 - .9 * w, -.5 - .9 * w, max(.35, 2.4 * (1 - w * w)), -PH, 2); catAt(x - 2 - 1.2 * out(w), -.3, 1.8 * (1 - w), PH, { p: S.POSE.stomp }); cam2("h", [-2.4, -5.6, 1.2], [x - 1.4, 0, 1.4], 58, { lia: .2, sharpness: .08 }); return; }
            for (let i = 0; i < 3; i++) { const w = span_(u, 1.4 + .5 * i, 2.8 + .5 * i), [a, b] = mat[i]; if (w > 0 && w < 1) { const z = 2.6 - 1.4 * w + 1.4 * sin(PI * w); glow(lerp(x, a, w), lerp(0, b, w), z, 1.4, AM, .9); particles(lerp(x, a, w), lerp(0, b, w), z, 0, 0, 0, AM, .25, .7, 0); } if (past(2.8 + .5 * i)) sound("appear", .5, 1.2 + .15 * i); }
            const tan = span_(u, 6.0, 7.6), bow = .2 + .2 * ease(span_(u, 3.6, 4.4)) - .55 * ease(span_(u, 5.0, 5.6));
            boss({ lang: u < 4.6 ? village : [], bowHead: bow, hide: .96 * ease(tan), z: .35 + 1.6 * ease(tan), arm: [1.0, .3] }); lamp(x - 2.2, -1.4, .35, -PH, 1.6 * (1 - tan) + .2);
            if (tan > 0) for (let i = 0; i < 3; i++) particles(x + rnd(.7), rnd(.7), .8 + 2.4 * random(), rnd(.4), rnd(.4), 1.2, i ? C.gold : MA, .2, 1.6, 0, .1);
            if (past(5.1)) { sound("bell", .5, 1.6); quad(1, x, 0, 3, .4, 4, .8, C.gold, .6); } if (past(6.1)) sound("perfect2", .5, .6);
            if (u < 7.0) catAt(.4, -.2, 0, PH, { st: "sit", p: { nod: -.12 - .1 * sin(PI * span_(u, 3.4, 4.2)), tilt: .12 * ease(span_(u, 4.0, 4.6)), eye: 1 } }); else catAt(.4, -.2, 0, lerp(PH, -PH, ease(span_(u, 7.0, 7.8))), { st: "sit", p: { eye: 1, nod: .05 } });
            const shadow_ = ease(span_(u, 7.4, 8.4)); if (shadow_ > 0) { const bx = -2.6 + .03 * sin(u * 37), by = .2; glow(bx, by, .9, 1.4 * shadow_, C.gold, .95); glow(bx, by, .9, .6 * shadow_, C.moonPin, 1); quad(1, bx, by, .05, .5, .8, .05, [.3, .3, .55], .7 * shadow_, true); }
            if (u < 3.6) cam2("i", [-2.6 - .4 * u, -8.8, 3.4], [2, 0, 1.3], 58, { lia: .7, sharpness: .08 }); else if (u < 7.0) cam2("j", [-.4, -4.8, 1.8], [2.4, 0, 1.9 + 1.0 * ease(tan)], 50, { lia: .7, sharpness: .25 }); else cam2("l", [3.6 + .2 * (u - 7), -4.4 - .5 * (u - 7), 1.9], [-1.4, 0, 1.0], 50, { lia: 1.1, sharpness: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ Thiên Lôi
     axe chop → axe sweep → lightning strike → war drum → riding lightning and the question again. Finish: stand in the middle with claws sheathed and take it, swat the axe away from the roof, roar against the thunder, stand still while the last bolt hits your back; the axe stops. */
  R.addFoe("thunderGod", {
    timer: { R: 1.2, H: 2.2, Z: 0, X: 2.4, M: 2.9, far_: 6.6, aura: 3.0, nz: 2.3, cast: "set" },
    hoi: [
      { id: "thunderGod_talisman", phase: 1, color_: .16, beat2: [JUMP(1.7), COMBO("TÁT LIỀN!")] },
      { id: "thunderGod_sweep", phase: 1, color_: .17, beat2: [PARRY(1.5), DODGE_THROUGH(.14), PARRY(.14), PUNCH] },
      { id: "thunderGod_set", phase: 2, color_: .17, beat2: [DODGE(1.7, "LÁCH SÉT!"), DODGE(.2, "LÁCH SÉT!"), SPRING(.3), CHARGE] },
      { id: "thunderGod_indoors", phase: 2, color_: .16, beat2: [JUMP(1.7), JUMP(.12), JUMP(.12), K("GẦM ÁT TRỐNG!", .5, .95, 2.2, [[.2, 5, 2]], { contact: [[0, .18, .5]], missCost: .2 })] },
      { id: "thunderGod_isEnding", phase: 3, color_: .19, beat2: [DODGE(2.2, "LÁCH!"), HOLD(.3), KNOCK_UP, SLAM2] },
    ],
    finale: [CHARGE2(2.8, .4), CK("J", "TÁT LỆCH BÚA!", .6, 1.0, 1.6, [[.24, 2, 2]]), ATTACKS("K", "GẦM GIỮ LÀNG!", .7, .9, [[.2, 2, 2]]), CK("K", "ĐỨNG SAU LƯNG TAO!", .8, 1.1, 9.6, [[.5, 3, 2], [4.2, 1, 2]], { contact: [[0, .4, .5]] })],
    en: { "LÁCH SÉT!": "DODGE THE BOLT!", "GẦM ÁT TRỐNG!": "OUTROAR THE DRUMS!", "TÁT LỆCH BÚA!": "KNOCK THE AXE ASIDE!", "GẦM GIỮ LÀNG!": "ROAR FOR THE VILLAGE!", "ĐỨNG SAU LƯNG TAO!": "STAND BEHIND ME!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, dodge, particle_, chain2, parry, bash, hold2, dashX, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, streak2, aura, past, auraColor, slashLine, windup, risingBits, gold2, flyAtCam, missed, sit, finisher,
        C, K: ORANGE, quad, burst, splash, ripple, glow, particles, beam, slash, blink_, sound, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, span_ } = S;
      const BLUE = [.62, .78, 1], CINE = [.66, .54, .42];
      const topple = (x = -8, y = 0) => { gold2(x, y); flyAtCam(x, y); };
      /** place Thiên Lôi; o.fury2: aggression 0..1, o.lang: villagers */
      const lines = (x, o = {}) => { slam(x, { ...o, b: { fury2: o.fury2 || 0, noLunge: false, bowHead: o.bowHead, arm: o.arm } }); S.A.lang = o.lang || []; };
      const lang = (x = -8, ledger = 0) => [0, 1, 2].map(i => ({ i, x: x - .5 * (i % 2), y: -1.8 + 1.8 * i, a: PH, st: "hiding", ledger }));
      /** a forked bolt from the sky (or from x0, y0, z0) down */
      const set = (x, y, w = .22, x0 = x + 1, y0 = y, z0 = 14, z = .1) => { let p = [x0, y0, z0]; for (let i = 1; i <= 3; i++) { const u = i / 3, j = i < 3 ? .9 : 0, q = [lerp(x0, x, u) + rnd(j), lerp(y0, y, u) + rnd(j * .6), lerp(z0, z, u) + rnd(j * .4)]; beam(...p, ...q, w, BLUE); p = q; } glow(x, y, z + .3, 2.4, BLUE, .9); };
      const rage = (x, y) => { quad(1, x, y, .2, .5, 5, .38, BLUE, .9, true); quad(2, x, y, .7, 1, 5, .2, C.moonPin, 1); burst(x, y, .3, 24, BLUE, { v: 10, up: 1.6, s: .22, l: .6 }); burst(x, y, .2, 10, CINE, { v: 5, s: .35, l: .7, g: -9 }); sound("thunder", .6); ORANGE.sh = .6; blink_(.3); };
      const scene_ = (x, y, q) => { quad(1, x, y, .1, 2.4, 2.6, .06, C.coral, .3 + .6 * q, true); if (random() < q) particles(x + rnd(1), y + rnd(1), .1, 0, 0, 5, BLUE, .15, .4, 0); };
      const talisman = { darkness: (x, u) => lines(x, { st: "sweep", kind_: "fan", k: u }), firefly: (x, i, k, f) => lines(x, { st: "sweep", kind_: "fan", k, fired: f, s: i % 2 ? -1 : 1 }), rage: i => { emitFx("out_", { kind_: "fan", s: i % 2 ? -1 : 1, r: 6 }); sound("high_1", 1, .6); } };

      return {
        /* entrance: a bolt strikes, he stands up and beats the drum */
        out_: w => { const u = ease(w / .5); if (w < .2) set(4.4, 0, .6); if (past(2.35)) rage(4.4, 0); lines(4.4, { st: w > 1.4 ? "indoors" : w < .9 ? "talisman" : "resting", kind_: w > 1.4 ? "wavePh" : w < .9 ? "bash" : "", k: w > 1.4 ? .5 + .5 * sin(w * 12) : 1, z: 9 * (1 - u), fury2: .5 * span_(w, 1.4, 2.4) }); for (const s of [3.6, 3.85, 4.1]) if (past(s)) { sound("indoors", 1, .7); wavePh(4.4, 0, 1.4); } if (past(3.35)) cry(.8); },

        hoi: {
          thunderGod_talisman: [
            // leap high and chop down on your spot: jump as the ground cracks into waves
            dodge("jump", { cam2: u => cam2("a", [-9.4, -4.8, 1.2], [.6, 0, 2.2 + 2.4 * u], 66, { sharpness: .03, tiltAngle: .06 }), cast: u => { lines(4.4, { st: "talisman", kind_: "bash", k: u, z: 5 * ease(u) }); if (past(.2)) { emitFx("announce", { kind_: "bash" }); cry(.9); } }, darkness: q => { if (q < .45) lines(lerp(4.4, -1.4, q / .45), { st: "talisman", kind_: "bash", k: 1, z: 5 * (1 - (q / .45) ** 2) }); else { lines(-1.4, { st: "talisman", kind_: "bash", k: 1, fired: true }); wavePh(-1.4, 0, lerp(.6, 2.6, (q - .45) / .55)); } if (past(.02)) sound("chargeRush", .8, .8); }, past: T => { lines(-1.4, { st: "tired" }); wavePh(-1.4, 0, 2.6 + 11 * T); if (past(0)) { emitFx("out_", { kind_: "bash" }); burst(-1.4, 0, .3, 40, CINE, { v: 9, up: 1.5, s: .35, l: .8, g: -12 }); sound("stoneImpact", 1, .7); ORANGE.sh = .9; } } }),
            chain2({ x: 2.6, lia: true, slot_: () => lines(2.6, { st: "tired" }) })],

          thunderGod_sweep: [parry(0, talisman), parry(1, talisman), parry(2, talisman), bash],

          thunderGod_set: [
            // lightning strikes in a line, advancing
            () => { const P = i => [1.4 - 1.8 * i, .4 * sin(i * 2)]; const q = S.s.slot_ ? (S.s.cast ? 0 : S.s.q) : 1, v = S.s.beat.enter; lines(5, { st: "set", kind_: "rain", k: S.s.slot_ && S.s.cast ? S.s.t / v : 1, fired: !S.s.slot_ || q > .1, fury2: .3 }); if (S.s.slot_) { if (past(.3)) { emitFx("announce", { kind_: "rain" }); sound("appear", .9, .5); } for (let i = 0; i < 4; i++) { const [x, y] = P(i); if (q > .24 * (i + 1) && i < 3) { set(x, y, .12 * (1 - span_(q, .24 * (i + 1), .24 * (i + 1) + .2))); } else scene_(x, y, q); } catAt(-4, 0, 0, PH, { p: S.POSE.test_(.8 * q) }); windup(); cam2("a", [-9.6, -5.2, 3.2 - q], [-1, 0, 2.2], 60, { lia: .4, sharpness: .02 }); return; }
              if (past(.01)) { set(-4, 0, .5); rage(-4, 0); } if (S.s.t < .22) set(-4, 0, .4 * (1 - S.s.t / .22)); if (S.s.fail2) { topple(-8, 0); return; }
              const u = out(S.s.t / .45); if (past(0)) sound("dodge", 1, .8); catAt(-4 + .3 * u, -2.6 * u, .9 * sin(PI * min(1, u)), PH, { p: { ...S.POSE.test_(.6), roll: -.8 * sin(PI * u) } }); cam2("b", [-8.8 + u, -5.6, 1.2], [-2.6, -.4, 1.6], 62, { lia: .12, sharpness: .05, tiltAngle: -.08 }); },
            // lightning rings you, the middle bolt strikes: backflip out of the ring
            dodge("pullBack", { xm: -4, far_: 3.2, cast: u => { lines(5, { st: "set", kind_: "rain", k: u, fury2: .5 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; scene_(-4 + cos(a) * 2.6, sin(a) * 2.6, u * .4); } }, darkness: q => { lines(5, { st: "set", kind_: "rain", k: 1, fired: true, fury2: .5 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + q; if (q > .15 * i) set(-4 + cos(a) * 2.8, sin(a) * 2.8, .08); } scene_(-4, 0, q); }, past: T => { lines(5, { st: "tired", fury2: .5 }); if (T < .25) set(-4, 0, .7 * (1 - T * 4)); if (past(0)) { rage(-4, 0); emitFx("out_", { kind_: "rain" }); } } }),
            dodge("len", { nz: 3.6, cast: u => lines(4.4, { st: "set", kind_: "rain", k: u }), darkness: q => { lines(4.4, { st: "set", kind_: "rain", k: 1, fired: true, arm: [2.9, 2.9] }); for (let i = -2; i <= 2; i++) scene_(-4 + 1.6 * i, 0, q); }, past: T => { lines(4.4, { st: "tired" }); if (T < .3) for (let i = -2; i <= 2; i++) set(-4 + 1.6 * i, .3 * i, .3 * (1 - T * 3)); if (past(0)) for (let i = -2; i <= 2; i++) rage(-4 + 1.6 * i, .3 * i); } }),
            dashX()],

          thunderGod_indoors: [
            // three drum beats, three wave rings, each tighter
            dodge("jump", { cast: u => { lines(3.6, { st: "indoors", kind_: "wavePh", k: .5 + .5 * sin(u * 14) }); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("indoors", 1, .7); } if (past(.8)) sound("indoors", 1, .7); }, darkness: q => { lines(3.6, { st: "indoors", kind_: "wavePh", k: 1, fired: true }); wavePh(3.6, 0, lerp(.8, 7.6, q)); if (past(.02)) sound("indoors", 1, .8); }, past: T => { lines(3.6, { st: "indoors", kind_: "wavePh", k: 1 - T % .3 }); wavePh(3.6, 0, 7.6 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh", r: 8 }); sound("stoneImpact", .8, .8); } } }),
            dodge("jump", { cam2: u => cam2("a", [-7.4, -7, 6.2], [-.6, 0, .4], 56, { sharpness: 0 }), darkness: q => { lines(3.6, { st: "indoors", kind_: "wavePh", k: q, fired: q > .1, a: -PH + .3 }); wavePh(3.6, 0, lerp(.8, 7.6, q)); wavePh(3.6, 0, max(.4, lerp(-2.4, 4.4, q))); }, past: T => { lines(3.6, { st: "indoors", kind_: "wavePh", k: 1, fired: true }); wavePh(3.6, 0, 7.6 + 10 * T); wavePh(3.6, 0, 4.4 + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh", r: 8 }); sound("indoors", 1, .9); } } }),
            dodge("jump", { nz: 2.8, darkness: q => { lines(3.6, { st: "indoors", kind_: "wavePh", k: 1 - q, fired: true, a: -PH - .3, fury2: .6 }); for (let i = 0; i < 3; i++) wavePh(3.6, 0, max(.4, lerp(.8 - 2.2 * i, 7.6 - .4 * i, q))); }, past: T => { lines(3.6, { st: "tired", fury2: .6 }); for (let i = 0; i < 3; i++) wavePh(3.6, 0, 7.6 - .4 * i + 10 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh", r: 8 }); sound("indoors", 1, 1); sound("thunder", .5); } } }),
            () => { const x = 3.6; if (S.s.slot_) { lines(x, { st: "indoors", kind_: "wavePh", k: .5 + .5 * sin(S.t * 14), fury2: .7 }); for (let i = 0; i < 3; i++) wavePh(x, 0, .8 + (S.t * 5 + i * 2.4) % 7.2); catAt(-3.4, 0, 0, PH, { p: { ...S.POSE.test_(1.3 * S.s.q), nod: .3 } }); windup(); cam2("r", [-6.6 + S.s.q, -2.8, .7], [x, 0, 2.4], 58 - 8 * S.s.q, { lia: .4, sharpness: .1, tiltAngle: -.05 }); return; }
              if (S.s.fail2) { lines(x, { st: "indoors", kind_: "wavePh", k: 1, fired: true, fury2: .9 }); wavePh(x, 0, 1 + 16 * S.s.t); topple(-9, 0); return; }
              const u = out(span_(S.s.t, .1, .8)); if (past(.1)) { sound("dragonRoar", 1, 1.1); ORANGE.sh = 1; } for (let i = 0; i < 4; i++) if (S.s.t > .1 + .1 * i) wavePh(-2.6, 0, 1 + 11 * (S.s.t - .1 - .1 * i)); catAt(-3.4 + .8 * out(S.s.t * 5), 0, 0, PH, { p: { ...S.POSE.kneel, nod: -.5, puff: 2 } }); if (past(.45)) { heavyHit(x - 1, 0, 2.6, C.gold, 1.2); sound("heavyImpact", 1, .8); } lines(x + 3 * u, { st: u > .1 ? "stun" : "indoors", kind_: "wavePh", k: 1, z: 1.6 * sin(PI * u), flipOver: -.7 * sin(PI * u) }); cam2("s", [-6.2 - u, -5.6 - u, 1.4 + u], [lerp(-1, 2.4, u), 0, 2], 64, { lia: .15, sharpness: .03 }); }],

          thunderGod_isEnding: [
            // he rides lightning across the arena
            dodge("landscape", { far_: 2.8, cast: u => { lines(6, { st: "isEnding", kind_: "charge", k: u, z: 1.2 * ease(u), fury2: .5 }); if (random() < u) set(6 + rnd(1.5), rnd(1.5), .05); if (past(.2)) { emitFx("announce", { kind_: "charge" }); sound("appear", .9, .45); } }, darkness: q => { const x = lerp(6, -2.6, q ** 1.6); lines(x, { st: "isEnding", kind_: "charge", k: 1, fired: q > .02, z: 1.2 * (1 - q) + .3, fury2: .7 }); for (let i = 0; i < 3; i++) set(x + 1 + 1.4 * i, rnd(.5), .08, x + 2.4 + 1.4 * i, rnd(.5), 1.4 + rnd(.6), 1.2 + rnd(.6)); }, past: T => { const x = -2.6 - 16 * T; lines(x, { st: "isEnding", kind_: "charge", k: 1, fired: true, z: .3, fury2: .7 }); if (T < .5) for (let i = 0; i < 4; i++) set(x + 1.6 * i, rnd(.6), .14 * (1 - 2 * T), x + 1.6 * i + 1.6, rnd(.6), 1.6 + rnd(.8), .8 + rnd(.8)); if (past(0)) { emitFx("out_", { kind_: "charge" }); rage(-4, 0); } } }),
            // he turns and points the axe at the village: sheathe claws, stand in the middle and take it
            hold2({ mx: -1, tx: -1.4, Rm: 9.6, p: { pitch: .05, sq: 1.08, nod: -.25, f1: -.2, f2: .1 }, cam2: u => cam2("a", [5.8, -3.6 - u, 3.4], [-4.4, 0, 1.4], 62, { sharpness: .06 }), boss: u => { lines(5.6, { st: "hoi", kind_: "hoi", k: u, z: 1.4 * ease(u), fury2: .8, lang: lang(-8, u) }); if (past(.3)) { emitFx("announce", { kind_: "hoi" }); sound("chargeRush", .9, .6); } beam(4.6, 0, 4.4, -8, 0, .2, .03 + .08 * u, C.coral); }, squash2: q => { lines(5.6, { st: "hoi", kind_: "hoi", k: 1, z: 1.4, fury2: .8 * (1 - q), lang: lang(-8, 1 - q) }); beam(4.4, 0, 4.6, -1, 0, 1.6, .08 + .1 * rnd(1), BLUE); set(-1 + rnd(.4), rnd(.4), .06 + .08 * q, 4.4, 0, 4.6, 1.4); if (random() < .3 * q + .1) particles(-1 + rnd(.8), rnd(.8), .2 + random() * 1.6, rnd(3), rnd(3), 2, C.gold, .18, .5, -4); ORANGE.sh = max(ORANGE.sh, .15); }, shatter: u => { lines(5.6 + 1.2 * u, { st: "dazed", z: 1.4 * (1 - u), lang: lang(-8, 0) }); if (past(.12)) { quad(3, -1, 0, 1.2, .6, 7, .7, C.gold, .9); sound("shockwave", .8, 1.2); } } }),
            particle_({ x: 3.4, slot_: () => lines(3.4, { st: "tired", lang: lang(-10) }) }), () => S.backdrop()],
        },

        finale: [
          // 1. first question: axe pointed at the village, the tiger sheathes its claws and stands in between, takes the lightning without moving
          () => { const q = S.s.fail2 ? 1 : S.s.cast ? 0 : S.s.q, x = 5; const boss = () => lines(x, { st: "hoi", kind_: "hoi", k: 1, fired: q > .9, fury2: 1 - q, lang: lang(-7.4, 1 - q) }); if (S.s.fail2) { missed(() => lines(x, { st: "hoi", kind_: "hoi", k: 1, fired: true, fury2: 1, lang: lang(-7.4, 2) }), -5); return; } boss(); catAt(-1.6, 0, 0, PH, { p: { pitch: .08, sq: 1.06, nod: -.25 + .05 * sin(S.t * 30) * q, eye: 1 - .8 * q, f1: -.2, f2: .1, ear: .2 } }); beam(x - 1.4, 0, 4.4, -7.4, 0, .3, .05, C.coral); if (S.s.k.held) { set(-1.6 + rnd(.3), rnd(.3), .05 + .1 * q, x - 1.2, 0, 5, 1.6); ORANGE.sh = max(ORANGE.sh, .25 * q); if (random() < .12) { rage(-1.6 + rnd(1.6), rnd(1.6)); } aura(-1.6, 0, -.1, 1.6, C.gold, .3 + .6 * q); }
            orbitCam("a", [0, 0, 2 + .3 * q], -.5 + .3 * q, 11 - 2.4 * q, 2.6 - .8 * q, 58, { lia: .8, sharpness: .04 }); },
          // 2. the axe chops toward a roof: leap up and swat the blade aside, the lightning veers into the mountain
          () => { const x = 4.4; const boss = o => lines(x, { st: "talisman", kind_: "bash", k: 1, z: 2.4, fury2: .6, lang: lang(-7.4, 1), ...o }); if (S.s.slot_) { boss({ fired: false }); glow(x - 1.3, -.6, 5.4, 1.4 + 2 * S.s.q, BLUE, .9); catAt(-.4, -.4, 0, PH, { p: S.POSE.test_(1.5 * S.s.q) }); windup(); cam2("b", [-3.6, -4.4, .6], [x - 1, 0, 3.8], 62, { lia: .45, sharpness: .06, tiltAngle: .07 }); return; }
            if (S.s.fail2) { missed(() => boss({ fired: true, z: 0 }), -5); return; }
            const u = span_(S.s.t, 0, .24), w = out(span_(S.s.t, .24, 1.4)); if (past(.24)) { heavyHit(x - 1.3, -.6, 5, C.gold, 1.4, true); slash(x - 1.3, -1.2, 5, 2.4, .9, C.cream); sound("heavyImpact", 1, .7); } if (past(.6)) { rage(10, 12); sound("shockwave", .8, .7); } if (S.s.t > .24 && S.s.t < .6) set(10, 12, .5, x - 1.3, -.6, 5, 3);
            boss({ st: S.s.t > .24 ? "dazed" : "talisman", z: 2.4 * (1 - w), a: -PH + 1.2 * sin(PI * w), flipOver: -.3 * sin(PI * w) }); catAt(lerp(-.4, x - 1.6, u) - 2.2 * w, -.5, lerp(0, 4.6, u) * (1 - w * w), PH, S.s.t < .24 ? { p: S.POSE.swing } : w < 1 ? { p: S.POSE.skin, spin: -TAU * ease(w) } : { p: S.POSE.stomp }); cam2("c", [-3.4 - 1.4 * w, -7.2, 1.6], [x - 1.4 + 1.4 * w, .6 * w, 4.4 - 2.4 * w], 62, { lia: .15, sharpness: .02, tiltAngle: -.08 * (1 - w) }); },
          // 3. thunder pours down, the tiger roars back: the lightning column is pushed up piece by piece
          () => { const x = 5, P = S.s.slot_ && !S.s.cast ? S.s.k.pos : S.s.slot_ ? .42 : 1, w = S.s.slot_ ? clamp((P - .15) / .85) : 1, mx = lerp(-1.6, x - 2, w); const boss = () => lines(x, { st: "hoi", kind_: "hoi", k: 1, fired: true, fury2: 1 - w, arm: [2.6, .5], lang: lang(-7.4, 1 - w) });
            if (S.s.slot_) { boss(); catAt(-2.6, 0, 0, PH, { p: { ...S.POSE.kneel, nod: -.45, puff: 1 + w + (S.s.k.held ? .4 : 0) } }); set(mx, 0, .12 + .08 * rnd(1), x - 1.3, 0, 5.2, 1.5); glow(mx, 0, 1.5, 2.2 + .6 * sin(S.t * 30), C.gold, .9); for (let i = 0; i < 3; i++) wavePh(-2.6, 0, max(.5, (mx + 2.6) * ((S.t * 2 + i / 3) % 1))); if (S.s.k.held) { risingBits(-2.6, 0, 1.2, auraColor(), 2, 2.4); ORANGE.sh = max(ORANGE.sh, .22); } cam2("d", [-6.6 + 1.6 * w, -6.6, 2.2], [.6 + w, 0, 2.2], 58, { lia: .5, sharpness: .04, tiltAngle: .06 * sin(S.t * 3) }); return; }
            if (S.s.fail2) { missed(boss, -8); return; }
            const v = out(S.s.t / .9); if (past(.05)) sound("dragonRoar", 1, 1); if (past(.2)) { heavyHit(x - 1.3, 0, 4.6, C.gold, 1.5, true); rage(x, 0); sound("shockwave", 1, .9); } catAt(-2.6, 0, 0, PH, { p: { ...S.POSE.kneel, nod: -.5, puff: 2 } }); if (S.s.t < .5) wavePh(-2.6, 0, 1 + 14 * S.s.t); lines(x + 2.6 * v, { st: "stun", z: 2 * sin(PI * v), flipOver: -.8 * sin(PI * v), lang: lang(-7.4) }); cam2("e", [-6.2, -7.2 - v, 1.4], [2 + v, 0, 2.4], 64, { lia: .15, sharpness: .02 }); },
          // 4. the last bolt aims at the roof: the tiger jumps in to block with its back and stays still; the axe stops midair, the thunder dies, villagers step out to stand behind
          () => { const x = 5; const boss = o => lines(x, { st: "hoi", kind_: "hoi", k: 1, arm: [2.7, .5], lang: lang(-7.4, 1), ...o }); if (S.s.slot_) { boss({ z: 1.6, fury2: .8 }); beam(x - 1.3, 0, 5.6, -7.4, 0, .3, .05 + .15 * S.s.q, C.coral); glow(x - 1.3, 0, 6, 1.6 + 2.6 * S.s.q, BLUE, .9); catAt(2.4, -3.2, 0, -PH + .5, { p: S.POSE.test_(1.5 * S.s.q) }); windup(); cam2("f", [6.2, -7.8, 1.4], [-1, 0, 2.4], 62, { lia: .5, sharpness: .04 }); return; }
            if (S.s.fail2) { missed(() => boss({ z: 1.6, fired: true }), -5); return; }
            const u = S.s.t;
            if (u < .5) { const w = ease(u / .5); boss({ z: 1.6, fury2: .8, fired: true }); catAt(lerp(2.4, -1.6, w), lerp(-3.2, 0, w), 2.6 * sin(PI * w), lerp(-PH + .5, -PH, w), { p: S.POSE.soar }); streak2(0, lerp(2.4, -1.6, w), lerp(-3.2, 0, w), 2.6 * sin(PI * w) + .5, .7, auraColor()); cam2("g", [1, -7.6, 1.2], [-1, 0, 2.2], 66, { sharpness: 0, tiltAngle: .06 }); return; }
            const pullBack = ease(span_(u, 2.4, 3.4)), aimLow = ease(span_(u, 3.0, 4.6)), out_2 = ease(span_(u, 4.8, 6.6));
            if (past(.5)) { emitFx("out_", { kind_: "hoi", x: -1.6, y: 0, z: 1.2, between: true }); finisher(-1.6, -.3, 1.4, 1.4); sound("shockwave", 1, .6); } if (u > .5 && u < 2.2) { set(-1.6, 0, .35 * (1 - span_(u, .5, 2.2)), x - 1.3, 0, 6, 1.4); if (random() < .2) rage(-1.6 + rnd(1.2), rnd(1.2)); aura(-1.6, 0, -.1, 2, C.gold, .8); }
            lines(x, { st: "hoi", kind_: u < 3.0 ? "hoi" : "", k: 1, z: 1.6 * (1 - aimLow), fury2: .8 * (1 - pullBack), arm: [lerp(2.7, .2, aimLow), .3], bowHead: .3 * aimLow, lang: [0, 1, 2].map(i => ({ i, x: lerp(-7.4 - .5 * (i % 2), -3.4 - .7 * (i % 2), out_2), y: -1.8 + 1.8 * i, a: PH, st: u < 4.8 ? "hiding" : out_2 < 1 ? "byId" : "assemble", ledger: u < 3.4 ? 1.5 : 0 })) });
            catAt(-1.6, 0, 0, lerp(-PH, PH, ease(span_(u, 1.6, 2.6))), { p: { pitch: .05, sq: 1.06, nod: -.2 + .1 * aimLow, eye: u < 2.4 ? .1 : 1, f1: -.2, f2: .1, turn: .9 * ease(span_(u, 7.4, 8.2)) * (1 - ease(span_(u, 8.8, 9.3))) } });
            if (past(3.0)) sound("bell", .6, .7); if (past(4.2)) { sound("stoneImpact", .9, .45); quad(1, x, 0, .2, .5, 6, .9, C.gold, .5, true); } if (past(6.8)) sound("perfect2", .5, .55);
            if (u > 5.4 && random() < .4) particles(-2.4 + rnd(3), rnd(3), .4 + rnd(.3) + .5, rnd(.3), rnd(.3), .35, C.gold, .11, 2.2, 0, 0);
            if (u < 2.4) cam2("h", [-4.4, -4.8, 1.0], [-1.2, 0, 2.0], 54, { lia: .3, sharpness: .1 }); else if (u < 4.8) cam2("i", [-6.8, -4.2, 2.4], [x - 1.4, 0, 2.8 - aimLow], 50, { lia: .8, sharpness: .15 }); else orbitCam("j", [-1.6, 0, 1.4], .55 - .14 * (u - 4.8), 8.4 - .2 * (u - 4.8), 1.4 + .1 * (u - 4.8), 50, { lia: 1.1, sharpness: .2 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
