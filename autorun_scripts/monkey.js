/* Cinematic script for the Monkey (Thân) chapter (playing the Monkey): whatever the foe does, the monkey mimics that very move. How to write: autorun_scripts/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HAutorun;
  const { J, K, L, DODGE, JUMP, COMBO, COUNTER, HOLD, CHAPTERS, SLAM2, CK, CHARGE2 } = R;
  const dodge_ = (label, enter, T = 1.3) => L(label, enter, 1.0, T, { missCost: .08 });

  /* ============================================================ The Masked Troupe
     spear dance → fan flare → war drums → vanish → call-and-response. Finisher: gather the three voices, steal the masks, swap roles, beat the drum to bring down the curtain. */
  R.addFoe("troupe", {
    timer: { R: .9, H: 1.4, Z: 0, X: 1.9, M: 2.05, far_: 4.8, aura: 2.3, nz: 1.75, cast: "paperFan" },
    hoi: [
      { id: "troupe_toss", phase: 1, color_: .16, beat2: [DODGE(1.6, "LÁCH!"), J("NHẠI MÚA GIÁO!", .6, .9, 1.8, [[.45, 2, 1], [.8, 4, 2]])] },
      { id: "troupe_fan", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), CHAPTERS("NHẠI QUẠT!")] },
      { id: "troupe_indoors", phase: 2, color_: .17, beat2: [JUMP(1.7), JUMP(.3), K("NHẠI TRỐNG!", .6, .95, 2.0, [[.45, 3, 1], [.8, 4, 2]])] },
      { id: "troupe_morph", phase: 2, color_: .16, beat2: [dodge_("BIẾN THEO!", 1.6, 1.2), COMBO("TÁT TỚI!", .5)] },
      { id: "troupe_doubleSing", phase: 3, color_: .19, beat2: [J("ĐÁP LẠI!", 2.0, 1.0, .9, [[.3, 1, 1]]), J("ĐÁP LẠI!", .5, 1.0, .9, [[.3, 1, 1]]), J("ĐÁP LẠI!", .5, 1.0, .9, [[.3, 2, 1]]), K("HÁT VANG!", .5, .95, 2.6, [[.7, 6, 2]])] },
    ],
    finale: [CHARGE2(2.6, .8), CK("K", "CƯỚP MẶT NẠ!", .7, 1.0, 1.4, [[.3, 2, 2]]), CK("L", "ĐỔI VAI!", .6, .95, 1.3, [[.4, 2, 1]]), CK("J", "HẠ MÀN!", .7, 1.0, 9.2, [[.45, 3, 2], [.95, 1, 1], [1.45, 2, 2]], { contact: [[0, .3, .5]] })],
    en: { "NHẠI MÚA GIÁO!": "COPY THE SPEAR DANCE!", "NHẠI QUẠT!": "COPY THE FANS!", "NHẠI TRỐNG!": "COPY THE DRUM!", "BIẾN THEO!": "VANISH TOO!", "TÁT TỚI!": "SLAP AWAY!", "ĐÁP LẠI!": "SING BACK!", "HÁT VANG!": "SING IT LOUD!", "CƯỚP MẶT NẠ!": "SNATCH THE MASK!", "ĐỔI VAI!": "SWAP ROLES!", "HẠ MÀN!": "CURTAIN!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, returnShot, bell, chain2, missed, needEye, cam2, orbitCam, catAt, burn, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher, flowerRain,
        C, K: ORANGE, KK, quad, burst, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const COLORS_ = { J: [.16, .84, .70], K: [1, .76, .28], L: [1, .36, .34] }, PHIM = ["J", "K", "L"];
      /** place the troupe: na is the mask worn ("J" general, "K" maiden, "L" clown, "" bare face), flyingFruit: three masks orbiting */
      const gh = (x, o = {}) => slam(x, { ...o, b: { na: o.na, flyingFruit: o.flyingFruit || 0, ball2: o.ball2 || null, slam: o.scarf || 0, hide: o.hide || 0, arm: o.arm, bowHead: o.bowHead, sit: o.sit } });
      /** a falling or flying mask: color halo and rim */
      const mask_ = (x, y, z, k, co = 1) => { glow(x, y, z, 1.6 * co, COLORS_[k], .9); quad(2, x, y, z, .5 * co, .7 * co, .08, COLORS_[k], .9); particles(x + rnd(.3), y + rnd(.3), z, 0, 0, -.4, COLORS_[k], .14 * co, .5, 0); };
      /** red backdrop behind the stage; h: 0 fully lowered, 1 still raised */
      const screen_ = h => { for (let i = -5; i <= 5; i++) beam(6.5 + .15 * sin(S.t + i), i * .9, 5.6, 6.5, i * .9, 5.6 - 5.4 * h, .2, C.do); beam(6.5, -4.8, 5.7, 6.5, 4.8, 5.7, .14, C.gold); };

      const toss = { cast: u => { gh(4, { st: "rain", kind_: "fan", k: u, na: "J" }); if (past(.2)) emitFx("announce", { kind_: "fan" }); }, darkness: q => { const x = lerp(4, -2.6, q ** 1.4); gh(x, { st: "rain", kind_: "fan", k: 1, fired: q > .05, na: "J", a: -PH + TAU * q }); if (q > .05) slash(x - .8, -.4, 1.5, 2.6, q * 9, COLORS_.J, 1, 1); }, past: T => { gh(-2.6 - 9 * T, { st: "rain", kind_: "fan", k: 1, fired: true, na: "J", a: -PH + TAU * (1 + 2 * T), y: .6 * T }); if (T < .4) slash(-3.4 - 9 * T, -.4, 1.5, 3, T * 14, COLORS_.J, 1, 1); if (past(0)) sound("apeStroke", .9, .8); } };
      const fanR = { rooster2: (x, u) => { gh(x, { st: "fan", kind_: "cast", k: u, na: "K" }); }, throwAttack: x => gh(x, { st: "fan", kind_: "cast", k: 1, fired: true, na: "K" }), rage: () => emitFx("out_", { kind_: "cast" }) };
      const indoors = (x, f, k = 1) => gh(x, { st: "indoors", kind_: "wavePh", k, fired: f, na: "L" });
      const drumDodge = tumble => dodge("jump", { cast: u => { indoors(3.6, false, u); if (past(.2)) { emitFx("announce", { kind_: "wavePh" }); sound("indoors", .9, .9); } }, darkness: q => { indoors(3.6, false); wavePh(3.6, 0, lerp(1, 7.6, q)); if (tumble) wavePh(3.6, 0, max(.5, lerp(-2, 5.8, q))); }, past: T => { indoors(3.6, true); wavePh(3.6, 0, 7.6 + 9 * T); if (past(0)) { emitFx("out_", { kind_: "wavePh" }); sound("indoors", 1, tumble ? 1.15 : .8); } } });

      /** one line of call-and-response: the mask lights in the awaited button's color; when the monkey answers, the sound flies back */
      const lyric = i => () => {
        const s = S.s, k = (s.slot_ && !s.cast && s.k.k) || PHIM[i], x = [3.6, 3.2, 3.9][i], y = [0, 1.1, -1.1][i];
        if (s.slot_) { const u = s.cast ? ease(s.t / s.beat.enter) : 1; BRIDGE[i] = k; gh(x, { st: "doubleSing", kind_: "toward", k: u, na: k, ball2: s.cast ? null : k, flyingFruit: 1, y, arm: [2.4 * u, .4] });
          catAt(-2.6, 0, 0, PH, { p: { ...S.POSE.test_(.4 * s.q), nod: -.15 } }); if (!s.cast) for (let j = 1; j < 4; j++) quad(1, x - 1 - 4 * s.q * j / 3, y * (1 - s.q), 2, .4, .7 + .3 * j, .06, COLORS_[k], .8);
          cam2("styleRank" + i, [-5.6 + i * .5, [-3.0, 3.0, -2.2][i], [1.2, 1.5, .7][i]], [2.2, 0, 1.9], 56 - 3 * i, { lia: i ? .25 : .5, sharpness: .1, tiltAngle: [.05, -.06, 0][i] }); return; }
        const m = BRIDGE[i]; if (s.fail2) { missed(() => gh(x, { st: "doubleSing", na: m, flyingFruit: 1, y, arm: [.4, 2.6] }), -7); return; }
        gh(x, { st: "doubleSing", na: m, flyingFruit: 1, y, bowHead: .3 * sin(PI * s.u), scarf: 0 });
        catAt(-2.6, 0, .5 * sin(PI * clamp(s.u * 1.6)), PH, { st: "sit", p: { nod: -.4, mouth: 1.2, brow: 1 } });
        const u = span_(s.t, 0, .32); for (let j = 0; j < 3; j++) { const w = clamp(u * 1.3 - j * .15); if (w > 0 && w < 1) quad(1, lerp(-2, x, w), y * w, 1.3 + .6 * w, .3, 1.2 + j * .4, .1, COLORS_[m], .9); }
        if (s.attack_ === 1) { prev2(x - .6, y - .4, 2, COLORS_[m], 1); sound("perfect2", .7, 1 + .2 * i); }
        cam2("styleRank" + i, [-5.6 + i * .5, [-3.0, 3.0, -2.2][i], [1.2, 1.5, .7][i]], [2.2, 0, 1.9], 52, { sharpness: .1, tiltAngle: [.05, -.06, 0][i] });
      };
      const BRIDGE = ["J", "K", "L"];

      return {
        out_: w => { screen_(clamp(2 - w)); const u = ease(w / 1.4), na = w < 1 ? "" : w < 1.35 ? "J" : w < 1.7 ? "K" : w < 2.05 ? "L" : "J"; gh(lerp(7, 4, u), { st: w > 2.05 ? "gam" : "resting", na, flyingFruit: 1, arm: w < 1 ? [.3, .3] : [2.2, 1.2] }); if (past(3.0)) sound("indoors", .9, 1); if (past(3.35)) sound("indoors", .9, 1.2); if (past(3.7)) sound("stoneImpact", 1, .8); if (random() < .4) flowerRain(3, 0, 1, C.do); },

        hoi: {
          troupe_toss: [dodge("landscape", toss), () => {
            const s = S.s, x = 3.2; if (s.slot_) { const u = s.cast ? ease(s.t / .5) : 1; gh(x, { st: "tired", na: "J", arm: [1.2, .3] }); catAt(lerp(-4, -1.6, u), 0, 0, PH, { p: S.POSE.test_(1.2 * s.q) }); windup(); cam2("g", [-4.6, -3.2 + .6 * s.q, 1.0], [1.2, 0, 1.6], 58, { lia: .4, sharpness: .12 }); return; }
            if (s.fail2) { missed(() => gh(x, { st: "rain", kind_: "fan", k: 1, fired: true, na: "J" }), -7); return; }
            const w = span_(s.t, 0, .8), d = s.t - .8, mx = lerp(-1.6, x - 1.5, ease(w)); gh(x + 3 * out(d), { st: d > 0 ? "stun" : "dazed", na: d > .15 ? "" : "J", z: d > 0 ? 1.4 * sin(PI * clamp(d / .7)) : 0, flipOver: d > 0 ? -.5 * sin(PI * clamp(d)) : 0 });
            if (d < 0) { catAt(mx, -.2, .9 + .3 * sin(s.t * 14), PH + TAU * 2.5 * ease(w), { p: S.POSE.swing }); slash(mx + .5, -.4, 1.5, 2.4, s.t * 18, auraColor(), 1, 1); slash(mx, -.4, 1.5, 2.0, -s.t * 14, C.gold, -1, .7); } else { catAt(x - 1.5, -.2, 0, PH, { p: S.POSE.stomp }); if (random() < .6) mask_(x + 2 * d, -1 - d, 3 - 3 * d * d, "J"); }
            if (s.attack_ === 1) prev2(x - .7, -.7, 1.7, C.cream, 1.1); if (s.attack_ === 2) { heavyHit(x - .5, -.7, 1.7, COLORS_.J, 1.2); sound("high_2", 1, .9); }
            orbitCam("g2", [1.4 + max(0, d), 0, 1.5], -1.2 + 1.5 * ease(s.t / 1.5), 6.2, 1.1, 60, { lia: .15, sharpness: .06, tiltAngle: .07 * sin(s.t * 3) });
          }],
          troupe_fan: [returnShot(0, fanR), returnShot(1, fanR), bell({ slot_: x => gh(x, { st: "dazed", na: "K", arm: [2.2, 2.2] }), rage: H => { for (let i = 0; i < 9; i++) slash(H[0], H[1], H[2], 1.6, i * .7, COLORS_.K, 1, 1.2); } })],
          troupe_indoors: [drumDodge(false), drumDodge(true), () => {
            const s = S.s, x = 3.2; if (s.slot_) { gh(x, { st: "tired", na: "L", arm: [1.8, 1.8] }); const jump = s.cast ? 0 : s.q; catAt(-1.4, 0, 2.6 * jump, PH, { p: { ...S.POSE.swing, nod: -.2 } }); windup(); cam2("t", [-6.2, -3.4, .6], [.6, 0, 1.8 + jump], 60, { lia: .4, sharpness: .08, tiltAngle: -.05 * jump }); return; }
            if (s.fail2) { missed(() => indoors(x, true), -7); return; }
            const puppet = span_(s.t, 0, .2), n = s.t - .2; catAt(-1.4, 0, 2.6 * (1 - puppet * puppet) + 1.2 * sin(PI * span_(s.t, .5, .8)), PH, n < 0 ? { p: S.POSE.slam } : { p: S.POSE.kneel }); if (past(.2)) { sound("indoors", 1, .85); ORANGE.sh = max(ORANGE.sh, .5); }
            for (let i = 0; i < 2; i++) { const r = (s.t - .2 - .35 * i) * 9; if (r > 0 && r < 9) wavePh(-1.4, 0, r); }
            gh(x + 2.4 * out(s.t - .8), { st: n > .25 ? "stun" : "dazed", na: "L", z: 1.6 * sin(PI * clamp((s.t - .8) / .7)), vat: .4 * sin(PI * clamp((s.t - .45) * 2)) }); if (s.attack_ === 1) prev2(x - .5, -.6, 1.2, COLORS_.L, 1); if (s.attack_ === 2) { heavyHit(x, -.7, 1.6, COLORS_.L, 1.2); hoop(x, 0, 1, 10, 2, .8, C.cream); }
            cam2("t2", [-5.0 + .4 * s.t, -5.6, 3.6 - .8 * s.u], [1.4, 0, 1.0], 62, { lia: .12, sharpness: .04 });
          }],
          troupe_morph: [() => {
            const s = S.s, depth_ = () => gh(-4.6, { st: "morph", kind_: "sealed", k: 1, fired: true, na: "L", a: PH, y: .3 });
            if (s.slot_) { if (s.cast) { const u = clamp(s.t / s.beat.enter), hide = ease(span_(u, .25, .75)); gh(3.6, { st: "morph", kind_: "sealed", k: u, na: "L", hide }); if (past(.3)) { emitFx("announce", { kind_: "sealed" }); sound("appear", .7, .8); } if (hide > .5 && random() < .7) mask_(rnd(3), rnd(2.5), 1.5 + rnd(1), "L", .6); catAt(-2, 0, 0, PH, { p: S.POSE.flaunt }); orbitCam("b0", [1, 0, 1.5], -.9 + 1.2 * u, 7, 1.6, 58, { sharpness: .08 }); return; }
              depth_(); catAt(-2, 0, 0, PH, { p: { ...S.POSE.test_(1.3 * s.q), turn: 1.2 * s.q } }); streak2(1, -4.6 + 1.2 * s.q, .3, 1.6, .5, COLORS_.L); cam2("b1", [1.6 - .6 * s.q, -2.6, 1.3], [-3.4, .2, 1.6], 56, { sharpness: .12, tiltAngle: -.08 * s.q }); return; }
            if (s.fail2) { missed(depth_, -8); return; }
            const u = span_(s.t, .05, .3); gh(-3.4, { st: "tired", na: "L", a: PH, arm: [2.6, 2.6] }); if (past(.05)) { burst(-2, 0, 1, 26, C.cream, { v: 6, s: .25, l: .5 }); sound("dodge", 1, .7); } if (u >= 1) { catAt(-5.6, 0, 0, PH, { p: S.POSE.test_(.6) }); if (past(.32)) { burst(-5.6, 0, 1, 26, auraColor(), { v: 6, s: .25, l: .5 }); sound("appear", .9, 1.6); } } else catAt(-2, 0, 0, PH, { p: S.POSE.test_(1) });
            cam2("b2", [-8.6 + .4 * s.t, -3.4, 2.0], [-2.6, 0, 1.4], 60, { sharpness: .06 });
          }, chain2({ x: 3, lia: true, slot_: () => gh(3, { st: "tired", na: "L", a: -PH + .5 }) })],
          troupe_doubleSing: [lyric(0), lyric(1), lyric(2), () => {
            const s = S.s, x = 3.6; if (s.slot_) { gh(x, { st: "dazed", flyingFruit: 1, na: "" }); catAt(-2.6, 0, 0, PH, { st: "sit", p: { nod: .2 - .5 * s.q, mouth: .2, puff: 1 + .6 * s.q, brow: 1 } }); aura(-2.6, 0, -.1, 1.4 + s.q, auraColor(), .4 + .5 * s.q); if (random() < .6) risingBits(-2.6, 0, 1.2, PHIM.map(k => COLORS_[k])[(S.t * 6 | 0) % 3], 2, 2.4); cam2("h", [-.2, -4.4 + 1.2 * s.q, 1.0], [-2.4, 0, 1.3], 52 - 8 * s.q, { lia: .5, sharpness: .2 }); return; }
            if (s.fail2) { missed(() => gh(x, { st: "doubleSing", na: "K", flyingFruit: 1, arm: [2.6, 2.6] }), -7); return; }
            const d = s.t - .7; gh(x + 3 * out(d), { st: s.t > .5 ? "stun" : "dazed", na: d > 0 ? "" : "J", flyingFruit: 1, z: 2 * sin(PI * clamp(d / .9)), flipOver: -.8 * sin(PI * clamp(d / 1.4)) });
            catAt(-2.6, 0, 0, PH, { st: "sit", p: { nod: -.45, mouth: 1.4, brow: 1 } }); for (let i = 0; i < 3; i++) { const w = (s.t * 1.5 + i / 3) % 1; if (s.t < 1.3) quad(1, lerp(-2, x, w), 0, 1.6, .5, 1 + 3 * w, .08, COLORS_[PHIM[i]], .9); }
            if (past(.05)) sound("gam", .8, 1.6); if (s.attack_ === 2) { lotusBurst(x, -.6, 1.6, .7); heavyHit(x, -.6, 1.8, C.gold, 1.3, true); } if (d > 0) for (let i = 0; i < 3; i++) mask_(x + (i - 1) * 2 * d, (i - 1) * 2.4 * d, max(.2, 2.6 + 4 * d - 6 * d * d), PHIM[i]);
            cam2("h2", [-6.8, -4.6 + s.t, .8 + .6 * s.u], [1.4, 0, 2], 62, { lia: .2, sharpness: .05, tiltAngle: .06 * (1 - s.u) }); if (s.t < .8) slashLine(.6);
          }],
        },

        finale: [
          // 1. three masks orbit, the monkey holds K to learn all three voices
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q, boss = () => gh(3, { st: "doubleSing", na: "K", flyingFruit: 1, arm: [2.4, 1.2], k: 1 }); if (s.fail2) { missed(boss, -7); return; } boss(); screen_(1);
            catAt(-2.8, 0, 0, PH, { st: "sit", p: { eye: .15, nod: -.1 - .2 * q, puff: 1 + q * .6 } }); PHIM.forEach((k, i) => { const co = clamp(q * 3 - i), a = S.t * 1.6 + i * TAU / 3, p = [lerp(1.4, -2.8 + cos(a) * 1.5, co), lerp((i - 1) * 2.2, sin(a) * 1.5, co), lerp(3, 1.3 + .3 * sin(a * 2), co)]; mask_(...p, k, .7); if (co > 0 && co < 1) beam(3, 0, 2.4, -2.8, 0, 1.2, .04, COLORS_[k]); });
            aura(-2.8, 0, -.1, 1.2 + q, auraColor(), .25 + .6 * q); orbitCam("k1", [-2.8 + 1.4 * (1 - q), 0, 1.6], 1.3 - 1.9 * q, 7.6 - 2.4 * q, 1.5 - .5 * q, 56, { lia: .6, sharpness: .1, tiltAngle: .05 * q }); },
          // 2. mimic the spear dance, charge in and snatch the general mask
          () => { const s = S.s; screen_(1); if (s.slot_) { gh(3, { st: "rain", kind_: "fan", k: 1, na: "J" }); catAt(-2.8, 0, 0, PH, { p: S.POSE.test_(1.4 * s.q) }); windup(); cam2("k2", [-5.4, -2.0, .6], [2, 0, 2.1], 50 - 5 * s.q, { lia: .4, sharpness: .14, tiltAngle: -.07 * s.q }); return; }
            if (s.fail2) { missed(() => gh(3, { st: "rain", kind_: "fan", k: 1, fired: true, na: "J" }), -7); return; }
            const u = span_(s.t, 0, .3), d = max(0, s.t - .3), x = lerp(-2.8, 2.4, ease(u)) + 2.6 * out(d), z = 2.4 * sin(PI * clamp(s.t / 1.1)); catAt(x, -.6 * sin(PI * clamp(s.t)), z, PH, u < 1 ? { p: S.POSE.soar } : { p: S.POSE.skin, spin: -TAU * ease(span_(d, .1, .8)) }); streak2(0, x - .4, 0, z + .6, .5, auraColor());
            gh(3, { st: "dazed", na: s.t > .3 ? "" : "J", bowHead: .3, arm: [1.6, 1.6] }); if (s.attack_ === 2) { heavyHit(2.6, -.8, 2.3, COLORS_.J, 1.1); sound("high_2", 1, 1.4); } if (d > 0) mask_(x + .4, -.8, z + 1, "J"); cam2("k3", [1.6, -6.0, 1.0 + .4 * s.u], [2.6, 0, 2.0], 56, { lia: .1, sharpness: .05, tiltAngle: .05 }); },
          // 3. the monkey wears the maiden mask, then the clown: the troupe lose their roles and fumble
          () => { const s = S.s; screen_(1); const boss = () => gh(3, { st: "dazed", na: "", bowHead: .2, arm: [2.6, .2 + 2 * sin(S.t * 6)] }); if (s.slot_) { boss(); catAt(.2, -1.2, 0, PH + .5, { p: S.POSE.flaunt }); mask_(.2, -1.6, 1.3 + .1 * sin(S.t * 5), "J", .7); cam2("k4", [-2.4 + s.q, -5.2, 1.3], [1.4, -.6, 1.6], 48, { lia: .5, sharpness: .18 }); return; }
            if (s.fail2) { missed(boss, -7); return; }
            const i = min(2, s.t / .4 | 0), a = TAU * ease(s.t / 1.2); boss(); catAt(.2 + 1.2 * sin(a), -1.2, 1.2 * sin(PI * s.u), PH + a * 2, { p: S.POSE.swing }); mask_(.2 + 1.2 * sin(a), -1.6, 2.3, PHIM[i], 1); if (past(.02) || past(.42) || past(.82)) { burst(.2, -1.2, 1.4, 20, COLORS_[PHIM[i]], { v: 5, s: .22, l: .5 }); sound("perfect2", .5, 1 + .25 * i); } if (s.attack_ === 1) prev2(2.4, -.8, 1.8, COLORS_.L, .9); orbitCam("k5", [1.4, -.4, 1.7], -.7 + 1.2 * ease(s.u), 6, 1.5, 54, { sharpness: .1, tiltAngle: -.05 }); },
          // 4. a drum roll brings down the curtain; the troupe take off masks, wipe sweat, ask to hear their real voices
          () => { const s = S.s, boss = () => gh(3, { st: "indoors", na: "", kind_: "wavePh", k: 1 }); if (s.slot_) { boss(); screen_(1); const q = s.q; catAt(-1.6, 0, 3.6 * q, PH, { p: { ...S.POSE.swing, nod: -.2 } }); windup(); cam2("k6", [-6.4, -3.6, .6], [.8, 0, 2 + 1.6 * q], 62, { lia: .4, sharpness: .1, tiltAngle: -.08 * q }); return; }
            if (s.fail2) { missed(boss, -7); return; }
            const u = s.t; screen_(1 - ease(span_(u, .45, 1.9)) + ease(span_(u, 2.2, 3.4)));
            if (u < 2.2) { const w = span_(u, 0, .45); catAt(-1.6 + 1.6 * w, 0, 3.6 * (1 - w * w) + 1.4 * sin(PI * span_(u, .6, 1.3)), PH, w < 1 ? { p: S.POSE.bash } : { p: S.POSE.kneel }); if (past(.45) || past(.95) || past(1.45)) { sound("indoors", 1, past(1.45) ? .7 : 1); ORANGE.sh = max(ORANGE.sh, .6); hoop(0, 0, 1, 12, 2.4, .7, C.gold); } if (s.attack_ === 2) finisher(2.2, -.7, 1.8, 1.2, C.gold); for (let i = 0; i < 2; i++) { const r = (u - .45 - .5 * i) * 10; if (r > 0 && r < 10) wavePh(0, 0, r); }
              gh(3 + out(u - 1.45), { st: "stun", na: "", z: 1.5 * sin(PI * clamp((u - 1.45) / .7)), vat: .3 * sin(u * 8) * (u > .45) }); PHIM.forEach((k, i) => { const d = u - .5 - i * .4; if (d > 0) mask_(2.6 - 1.4 * d, (i - 1) * 1.6, max(.12, 3 - 3.2 * d * d), k); });
              cam2("k7", [-4.8, -6.2, 1.2 + u * .5], [1.2, 0, 1.6], 60, { lia: .1, sharpness: .04, tiltAngle: .06 * sin(u * 4) * (u < 1.6) }); return; }
            PHIM.forEach((k, i) => mask_(.7 + .5 * i, (i - 1) * 1.5, .12, k, .7)); gh(2.6, { st: "still", na: "", scarf: 1, a: -PH, sit: 1, arm: u < 4.6 ? [1.6 + .5 * sin(u * 4), .3] : [.3, 1.2], bowHead: u < 4.6 ? .1 : -.1 });
            const say = (u > 5.8 && u < 6.5) || (u > 7.2 && u < 7.9); catAt(-.4, -.4, 0, PH, { st: "sit", p: { mouth: say ? 1 : 0, nod: u > 8.2 ? .35 : -.1, eye: u > 8.2 ? .4 : 1, ear: u > 8.2 ? -.3 : .3 } });
            if (past(8.7)) { lotusBurst(1, -1.4, .2, .4); sound("lotusBurst3", .6, .9); } if (random() < .3) flowerRain(1, 0, 1, C.gold);
            if (u < 4.6) cam2("k8", [-1.0 + .15 * u, -5.6, 1.4], [1.4, 0, 1.3], 50, { sharpness: .3 }); else if (u < 5.6) cam2("k9", [-.2, -2.4, 1.7], [2.6, 0, 1.9], 38, { sharpness: .5 }); else orbitCam("kl", [-.4, -.4, 1.1], .35 + .05 * (u - 5.6), 4.4 + .45 * max(0, u - 8), 1.0 + .2 * max(0, u - 8), 44, { sharpness: .45 }); },
        ],
      };
    },
  });

  /* ============================================================ The Old Tree
     branch whip → roots stab up → sharp leaves → uproot and stomp → show off voices. Finisher: put an ear to the bark, climb the crown, tap the wooden bell so the tree opens its mouth, each voice goes home; one meow doesn't know where to go. */
  R.addFoe("treeDemon", {
    timer: { R: 1.8, H: 1.8, Z: 0, X: 2.8, M: 2.2, far_: 7.0, aura: 3.3, nz: 2.2, cast: "la" },
    hoi: [
      { id: "treeDemon_scene", phase: 1, color_: .16, beat2: [JUMP(1.8), J("CHẠY LÊN CÀNH!", .6, .9, 2.0, [[1.0, 4, 2]])] },
      { id: "treeDemon_rootList", phase: 1, color_: .17, beat2: [dodge_("NHẢY RỄ!", 1.6, 1.1), dodge_("NHẢY TIẾP!", .2, 1.1), K("NHẠI GỌI RỄ!", .6, .95, 2.2, [[.5, 2, 1], [.85, 2, 1], [1.2, 4, 2]])] },
      { id: "treeDemon_la", phase: 2, color_: .17, beat2: [HOLD(1.8), CHAPTERS("NHẠI LÁ!")] },
      { id: "treeDemon_stomp", phase: 2, color_: .16, beat2: [dodge_("BẬT LÊN!", 1.9, 1.3), SLAM2] },
      { id: "treeDemon_sound", phase: 3, color_: .19, beat2: [J("BẮT GIỌNG!", 2.0, 1.0, .8, [[.2, 1, 1]]), J("BẮT GIỌNG!", .3, .9, .8, [[.2, 1, 1]]), J("BẮT GIỌNG!", .3, .9, .8, [[.2, 2, 1]]), K("THẢ GIỌNG!", .6, .95, 2.8, [[.5, 6, 2]])] },
    ],
    finale: [CHARGE2(2.8, .8), CK("L", "LEO LÊN TÁN!", .6, 1.0, 1.6, [[.9, 1, 1]]), CK("J", "GÕ MÕ!", .5, .9, 1.0, [[.15, 2, 2]]), CK("K", "MỞ MIỆNG RA!", .8, 1.0, 9.4, [[.5, 4, 2], [2.0, 1, 1]], { contact: [[0, .3, .5]] })],
    en: { "CHẠY LÊN CÀNH!": "RUN UP THE BRANCH!", "NHẢY RỄ!": "HOP THE ROOTS!", "NHẢY TIẾP!": "HOP AGAIN!", "NHẠI GỌI RỄ!": "COPY THE ROOT CALL!", "NHẠI LÁ!": "COPY THE LEAVES!", "BẮT GIỌNG!": "CATCH THE VOICE!", "THẢ GIỌNG!": "SET THEM FREE!", "LEO LÊN TÁN!": "CLIMB THE CROWN!", "GÕ MÕ!": "KNOCK THE BLOCK!", "MỞ MIỆNG RA!": "OPEN WIDE!" },

    scene: S => {
      const { slam, emitFx, cry, cast, dodge, bell, hold2, missed, cam2, orbitCam, catAt, burn, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher,
        C, K: ORANGE, KK, quad, burst, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const LEAF = [.56, .72, .30], WOOD = [.56, .40, .22], UPGRADE = [1, .80, .44], JADE_GLOW = [.42, 1, .88];
      /** place the tree; tg: three floating voices [{x, y, bay}], sleep: asleep */
      const mc = (x, o = {}) => slam(x, { ...o, b: { tg: o.tg || null, sleep: o.sleep || 0, hide: o.hide || 0, arm: o.arm, bowHead: o.bowHead } });
      /** root stabbing up at (x, y): w < 1 still warning (only the tip shows) */
      const rootList = (x, y, w, r = 1.4) => S.A.h.push({ id: (x * 7 + y * 3) | 0, k: "mixHash", src: "rootList", x, y, r, t: w, T: 1, rage: false });
      const bind_ = (x, y, q = 1) => { emitFx("dropK", { x, y, z: 1 }); burst(x, y, .3, 16, WOOD, { v: 6, up: 1.8, s: .22, l: .6, g: -11 }); sound("stoneImpact", .6 * q, 1.3); ORANGE.sh = max(ORANGE.sh, .3 * q); };
      const voice_ = (x, y, z, c = UPGRADE, k = 1) => { glow(x, y, z, 1.4 * k, c, .8); if (random() < .5) particles(x + rnd(.2), y + rnd(.2), z, 0, 0, .5, c, .14 * k, .6, 0); quad(1, x, y, z, .2 * k, .5 * k, .05, c, .5); };
      const TRIO = (soar = []) => [[-1.6, 3.2], [-.6, -3.0], [-3.8, .4]].map(([x, y], i) => ({ x, y, i, soar: soar[i] || 0 }));

      /** two root-jumping beats: roots run in a line from the trunk, the monkey hops over */
      const hopSide = tumble => () => {
        const s = S.s, x0 = tumble ? -5.2 : -3.4, x1 = tumble ? -3.4 : -5.2, row = w => { for (let i = 0; i < 4; i++) rootList(2 - 1.9 * i, (i % 2 ? .4 : -.4) * (tumble ? -1 : 1), clamp(w * 1.6 - i * .2)); };
        const boss = () => mc(5, { st: "rootList", kind_: "rain", k: 1, arm: [2.4, 2.4], bowHead: .2 });
        if (s.slot_) { boss(); const u = s.cast ? s.t / s.beat.enter : 1; if (!tumble && past(.2)) { emitFx("announce", { kind_: "rain" }); cry(.6); } row(s.cast ? u * .5 : .5 + .5 * s.q); catAt(x1, 0, 0, PH, { p: S.POSE.test_(s.q) }); cam2("r" + tumble, tumble ? [-8.6, 3.8, 3.4] : [-8.0, -4.6, 2.8], [-1, 0, .9], 60, { lia: .4, sharpness: .05, tiltAngle: tumble ? -.07 : .07 }); return; }
        if (s.fail2) { missed(() => { boss(); row(1); bind_(x1, 0, .5); }, -8); return; }
        boss(); if (past(.02)) { bind_(x1, 0); for (let i = 0; i < 4; i++) bind_(2 - 1.9 * i, (i % 2 ? .4 : -.4), .4); }
        const u = span_(s.t, 0, .7); catAt(lerp(x1, x0, u), 0, 2.8 * sin(PI * u), PH, u < 1 ? { p: S.POSE.soar, spin: (tumble ? -1 : 1) * TAU * ease(u) } : { p: S.POSE.stomp }); streak2(0, S.m.x, 0, S.m.z + .5, .35, auraColor());
        cam2("r" + tumble, tumble ? [-8.6, 3.8, 3.4] : [-8.0, -4.6, 2.8], [-1.6, 0, 1.2], 62, { sharpness: .05 });
      };
      /** catch a voice: the monkey leaps to where it flies, the voice escapes to the sky */
      const flipAnim = i => () => {
        const s = S.s, g = TRIO(), p = g[i], autoPlay = i ? [g[i - 1].x, g[i - 1].y] : [-5, 0], skin = [0, 1, 2].map(j => j < i ? 3 : 0), boss = () => mc(3.8, { st: "sound", kind_: "toward", k: 1, tg: TRIO(skin), arm: [2.0, 2.0] });
        const camMode = () => cam2("v" + i, [p.x - [5.0, 4.6, 3.6][i], p.y + [-3.2, -2.6, 4.2][i], [1.0, 2.6, 1.6][i]], [p.x + .8, p.y * .6, 1.5], 58, { lia: .35, sharpness: .12, tiltAngle: [.06, -.07, .04][i] });
        if (s.slot_) { boss(); const u = s.cast && !i ? ease(s.t / .8) : 1; catAt(lerp(autoPlay[0], autoPlay[0] - .4, s.q), autoPlay[1], 0, Math.atan2(p.x - autoPlay[0], autoPlay[1] - p.y), { p: S.POSE.test_(1.2 * s.q * u) }); camMode(); return; }
        if (s.fail2) { missed(boss, -8); return; }
        const u = span_(s.t, 0, .2), soar = [0, 1, 2].map(j => j < i ? 3 : j === i ? max(0, s.t - .2) : 0); mc(3.8, { st: "sound", kind_: "toward", k: 1, tg: TRIO(soar), arm: [2.0, 2.0] }); const x = lerp(autoPlay[0], p.x, ease(u)), y = lerp(autoPlay[1], p.y, ease(u)), z = 1.0 * sin(PI * span_(s.t, 0, .5)); catAt(x, y, z, Math.atan2(p.x - autoPlay[0], autoPlay[1] - p.y), u < 1 ? { p: S.POSE.soar } : { p: S.POSE.swing }); streak2(0, x, y, z + .6, .4, auraColor());
        if (s.attack_ === 1) { prev2(p.x, p.y - .3, 1.3, UPGRADE, 1); sound("perfect2", .7, 1 + .2 * i); } camMode();
      };

      return {
        out_: w => { const u = ease(w / 1.6), intro2 = w > 1.7; mc(4.8, { st: intro2 ? "gam" : "still", sleep: 1 - span_(w, 1.1, 1.7), arm: [1.6 * u * (intro2 ? 1 : .4), 1.6 * u * (intro2 ? 1 : .4)] }); for (let i = 0; i < 3; i++) if (w < 1.6) rootList(3 + i, (i - 1) * 2.4, u, 1.2); if (w < 1.6) ORANGE.sh = max(ORANGE.sh, .2); if (random() < .5) particles(4.8 + rnd(3), rnd(3), 5.5, rnd(.6), rnd(.6), -2.5, LEAF, .2, 2, 0); if (past(2.9)) bind_(2.6, -1.5); if (past(3.45)) { cry(.6); sound("gam", .8, .6); } },

        hoi: {
          treeDemon_scene: [dodge("jump", { cast: u => { mc(4.4, { st: "scene", kind_: "fan", k: u, arm: [.3, 2.6 * u] }); if (past(.2)) emitFx("announce", { kind_: "fan" }); }, darkness: q => { mc(4.4 - 1.2 * q, { st: "scene", kind_: "fan", k: 1, arm: [.3, 2.6], vat: -.3 * q }); beam(3, -3, 2, lerp(4, -4.6, q), lerp(-5, -.6, q), .9, .2, WOOD); glow(lerp(4, -4.6, q), lerp(-5, -.6, q), .9, 2, LEAF, .7); }, past: T => { mc(3.2, { st: "scene", kind_: "fan", k: 1, fired: true, arm: [2.6, .3] }); if (T < .45) { const w = T / .45; beam(3, 0, 2, -4.6 - w, -.6 + 6 * w, .9, .2, WOOD); slash(-4, 0, 1, 4, 1 + 4 * w, LEAF, 1, 1); } if (past(0)) { emitFx("out_", { kind_: "fan" }); sound("sweep", 1, .6); } } }),
            () => { const s = S.s, x = 4.2; if (s.slot_) { mc(x, { st: "tired", arm: [-.6, -.6], bowHead: .3 }); const u = s.cast ? ease(s.t / .5) : 1; catAt(lerp(-4, -1.6, u), 0, 0, PH, { p: S.POSE.test_(1.2 * s.q) }); beam(x - .6, 0, 2.2, -1.2, 0, .1, .16, WOOD); windup(); cam2("c", [-5.2, -3.0, .6], [1.6, 0, 2.0], 58, { lia: .4, sharpness: .1, tiltAngle: -.06 * s.q }); return; }
              if (s.fail2) { missed(() => mc(x, { st: "scene", kind_: "fan", k: 1, fired: true }), -8); return; }
              const w = span_(s.t, 0, .95), d = s.t - 1.0; mc(x, { st: d > 0 ? "stun" : "tired", arm: d > 0 ? [2.4, 2.4] : [-.6, -.6], vat: d > 0 ? .22 * sin(PI * clamp(d / .8)) : 0, flipOver: d > 0 ? -.25 * sin(PI * clamp(d)) : 0 });
              beam(x - .6, 0, 2.2, -1.2, 0, .1, .16, WOOD);
              if (d < 0) { const px = lerp(-1.6, x - 1.8, w), pz = 2.3 * w; catAt(px, -.1, pz + .2 * Math.abs(sin(s.t * 18)), PH, { st: "walk", spd: 10, p: { pitch: .5 } }); streak2(0, px - .5, 0, pz + .6, .4, auraColor()); } else catAt(x - 1.8 - 3 * out(d), -.1, 2.3 * (1 - span_(d, 0, .7)) + 1.6 * sin(PI * span_(d, 0, .7)), PH, d < .7 ? { p: S.POSE.skin, spin: -TAU * ease(d / .7) } : { p: S.POSE.stomp });
              if (s.attack_ === 2) { heavyHit(x - 1.4, -.9, 2.8, auraColor(), 1.2); sound("heavyImpact", 1, .8); } cam2("c2", [-3.6 + 2 * w, -5.8, 1.0 + w * 1.4], [2.4, 0, 1.8 + w * .8], 58, { lia: .15, sharpness: .06, tiltAngle: .05 }); }],
          treeDemon_rootList: [hopSide(0), hopSide(1), () => {
            const s = S.s, x = 3.8; if (s.slot_) { mc(x, { st: "tired", arm: [-.6, -.6] }); catAt(-3, 0, 0, PH, { st: "sit", p: { nod: .3 * s.q, puff: 1 + s.q, brow: 1 } }); windup(); for (let i = 0; i < 3; i++) rootList(-1 + 1.6 * i, 0, s.q * .5, 1); cam2("g", [-5.6, -2.8, 2.6 - 1.6 * s.q], [1.2, 0, 1.0], 54, { lia: .45, sharpness: .14 }); return; }
            if (s.fail2) { missed(() => mc(x, { st: "rootList", kind_: "rain", k: 1, fired: true }), -8); return; }
            catAt(-3, 0, .9 * sin(PI * span_(s.t, .1, .45)), PH, { p: s.t < .45 ? S.POSE.swing : S.POSE.stomp }); if (past(.3)) sound("stoneImpact", 1, .6);
            const d = s.t - 1.2; mc(x + 1.2 * out(d), { st: s.t > .5 ? "stun" : "tired", z: max(0, 2.2 * sin(PI * clamp(d / .8))), flipOver: -.45 * ease(span_(s.t, .5, 1.4)), vat: .2 * sin(s.t * 9) * (s.t > .5 && s.t < 1.6) });
            if (past(.5)) bind_(1, -.5); if (past(.85)) bind_(2.2, .8); if (past(1.2)) { bind_(3.4, -.2); bind_(x, -1.2); bind_(x, 1.2); } if (s.attack_ === 1) prev2(x - 1.6, -.8, 1, auraColor(), 1); if (s.attack_ === 2) heavyHit(x - 1, -1, 1.4, auraColor(), 1.3, true);
            orbitCam("g2", [1.4, 0, 1.6 + .6 * s.u], -1.1 + .9 * ease(s.t / 1.8), 8.6, .7 + s.t * .4, 58, { lia: .12, sharpness: .03, tiltAngle: .06 * (1 - s.u) });
          }],
          treeDemon_la: [
            hold2({ mx: -1.8, tx: .9, Rm: 9, boss: u => { mc(4.4, { st: "la", kind_: "cast", k: u, arm: [2.4 * u, 2.4 * u] }); if (past(.3)) { emitFx("announce", { kind_: "cast" }); sound("dodge", .9, .5); } if (u > .35) for (let i = 0; i < 5; i++) { const a = S.t * 5 + i * 1.26, r = 3 * (1 - u) + 1.4; cast(3.4 - 2 * u + cos(a) * r, sin(a) * r, 2.4 + .8 * sin(a * 2), a + PH, false, .8); } },
              squash2: q => { mc(4.4, { st: "la", kind_: "cast", k: 1, fired: true, arm: [2.4, 2.4] }); for (let i = 0; i < 9; i++) { const w = (S.t * 1.7 + i / 9) % 1; cast(lerp(3, -1.2, w), sin(i * 2.4) * 1.8 * (1 - w * .6), 1.2 + cos(i * 1.7) * 1 * (1 - w) + q * (w > .8 ? 1 : 0), -PH, false, .9); } },
              shatter: u => { mc(4.4, { st: "dazed", arm: [1.2, 1.2] }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + u; cast(-1.8 + cos(a) * 5 * u, sin(a) * 5 * u, 1.2 + 2 * u, a, true, .9); } if (past(.12)) { burst(-1.8, 0, 1, 40, LEAF, { v: 11, s: .28, l: .8 }); sound("dodge", 1, .9); } } }),
            bell({ slot_: x => { mc(x, { st: "dazed", arm: [-.4, -.4] }); for (let i = 0; i < 6; i++) { const w = (S.t + i / 6) % 1; cast(-4.2 + cos(i + S.t * 6) * 1.2, sin(i + S.t * 6) * 1.2, .5 + 2 * w, i, true, .7); } }, rage: H => { for (let i = 0; i < 12; i++) slash(H[0], H[1], H[2], 1.8, i * .55, LEAF, 1, 1); } })],
          treeDemon_stomp: [dodge("len", { nz: 3.6, cam2: u => cam2("a", [-8.8, -5.2, .7], [2, 0, 2.6 + 1.6 * u], 64, { sharpness: .03, tiltAngle: .06 }), cast: u => { mc(4.6, { st: "stomp", kind_: "bash", k: u, z: 1.6 * ease(span_(u, .45, 1)), arm: [2.8 * u, 2.8 * u] }); if (past(.2)) { emitFx("announce", { kind_: "bash" }); cry(.6); } if (u < .45) ORANGE.sh = max(ORANGE.sh, .25 * u); }, darkness: q => { const x = lerp(4.6, -4, q); mc(x, { st: "stomp", kind_: "bash", k: 1, z: 1.6 + 5.4 * sin(PI * q * .85), arm: [2.8, 2.8] }); quad(1, -4, 0, .12, 4, 4, .06, C.coral, .4 + .5 * q, true); }, past: T => { mc(-3.8, { st: "tired", arm: [-.6, -.6], z: max(0, 2.8 * (1 - T * 9)) }); if (past(.1)) { emitFx("out_", { kind_: "bash" }); hoop(-4, 0, 1, 14, 3, 1, WOOD); burst(-4, 0, .4, 60, WOOD, { v: 11, up: 1.8, s: .3, l: .9, g: -11 }); sound("shockwave", 1, .7); ORANGE.sh = 1.2; for (let i = 0; i < 6; i++) emitFx("dropK", { x: -4 + cos(i) * 3, y: sin(i) * 3, z: 1 }); } } }),
            () => S.backdrop()],
          treeDemon_sound: [flipAnim(0), flipAnim(1), flipAnim(2), () => {
            const s = S.s, x = 3.8; if (s.slot_) { mc(x, { st: "sound", kind_: "toward", k: 1, tg: TRIO([3, 3, 3]), arm: [2.6, 2.6], bowHead: -.2 }); catAt(-3.8, .4, 0, PH, { p: S.POSE.autoPlay(s.q) }); windup(); for (let i = 0; i < 8; i++) { const w = (S.t * 1.2 + i / 8) % 1; voice_(lerp(-3.4, x - 2, w * s.q), sin(i * 2) * 2 * (1 - w), 1.2 + .8 * sin(i + S.t), i % 2 ? UPGRADE : JADE_GLOW, .5); } cam2("z", [-7.4, -2.4, 1.2 + s.q * .4], [1.6, 0, 2.2], 56, { lia: .45, sharpness: .1 }); return; }
            if (s.fail2) { missed(() => mc(x, { st: "gam", arm: [2.4, 2.4] }), -8); return; }
            const d = s.t - .5; catAt(-3.8 + .5 * out(s.t * 4), .4, 0, PH, { p: S.POSE.bell }); const u = span_(s.t, .1, .5); if (u < 1 && u > 0) { const px = lerp(-3, x - 1.6, u); glow(px, 0, 1.7, 3, JADE_GLOW, .9); quad(1, px, 0, 1.7, .5, 2.4, .08, UPGRADE, .9); streak2(1, px, 0, 1.7, 1, JADE_GLOW); }
            mc(x + 1.6 * out(d), { st: d > 0 ? "stun" : "sound", flipOver: -.3 * sin(PI * clamp(d / 1.6)), arm: [2.6, 2.6] }); if (s.attack_ === 2) { heavyHit(x - 1.6, -.8, 1.7, UPGRADE, 1.4, true); lotusBurst(x - 1.6, -.8, 1.7, .6); sound("gam", .8, .5); }
            if (d > 0) for (let i = 0; i < 14; i++) { const w = clamp(d * .8 - i * .04), a = i * 2.4; if (w > 0 && w < 1) voice_(x - 1 + cos(a) * w * 7, sin(a) * w * 7, 2 + w * 6, i % 2 ? UPGRADE : JADE_GLOW, .8); }
            cam2("z2", [-6.4 - 1.4 * s.u, -5.4, .8], [2.6, 0, 2.2 + 1.6 * ease(span_(s.t, .6, 2.2))], 62, { lia: .2, sharpness: .04 });
          }],
        },

        finale: [
          // 1. ear to the bark, hold to make out each voice inside
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q, boss = () => mc(3.4, { st: "tired", arm: [-.3, -.3], bowHead: .1 }); if (s.fail2) { missed(boss, -8); return; } boss(); const u = s.cast ? ease(s.t / 1.8) : 1;
            catAt(lerp(-3.4, 1.55, u), -.3, 0, u < 1 ? PH : PH + .7 * ease(span_(s.t, 1.8, 2.6)), u < 1 ? { st: "walk", spd: 3 } : { st: "sit", p: { eye: .1, tilt: .4, nod: -.1 } });
            if (!s.cast) for (let i = 0; i < 6; i++) if (q > i / 6) { const a = S.t * (1 + i * .12) + i * 1.05; voice_(3.0 + cos(a) * 1.1, -.9 + .3 * sin(a), 1.7 + sin(a * 1.3 + i) * .9, i === 5 ? C.cream : i % 2 ? UPGRADE : JADE_GLOW, .5); }
            if (s.k.held && random() < .15) sound("cry", .15, 1.6 + rnd(.4)); cam2("k1", [-2.4 + 2.2 * q, -5.4 + 1.6 * q, 1.6], [2.2, -.6, 1.6], 50 - 8 * q, { lia: .6, sharpness: .2 + .3 * q }); },
          // 2. climb to the crown by two branches
          () => { const s = S.s, boss = () => mc(3.4, { st: "scene", kind_: "fan", k: .6, arm: [1.2, 1.8] }); if (s.slot_) { boss(); catAt(.2, -1.4, 0, PH, { p: S.POSE.test_(1.4 * s.q) }); windup(); cam2("k2", [-1.8, -5.0, .5], [2.8, 0, 3.4], 62, { lia: .4, sharpness: .08, tiltAngle: -.07 }); return; }
            if (s.fail2) { missed(boss, -8); return; }
            boss(); const P = [[.2, -1.4, 0], [3.4, -2.4, 2.8], [2.0, -.8, 3.8], [3.4, -.4, 5.6]], w = min(2.999, s.t / .42), i = w | 0, f = w - i, p = P[i].map((v, j) => lerp(v, P[i + 1][j], f)); p[2] += 1.1 * sin(PI * f) * (s.t < 1.26); catAt(...p, PH + 1.2 * sin(s.t * 4), s.t < 1.26 ? { p: S.POSE.soar } : { p: S.POSE.kneel }); streak2(0, p[0], p[1], p[2] + .5, .4, auraColor()); if (past(.42) || past(.84)) { sound("jump", .9, 1.2); burst(S.m.x, S.m.y, S.m.z, 18, LEAF, { v: 5, s: .24, l: .7, g: -6 }); } if (s.attack_ === 1) prev2(3.2, -1.2, 5, C.cream, .8);
            cam2("k3", [-2.8, -7.0, 1.0 + p[2] * .4], [2.8, -.4, 2.0 + p[2] * .5], 58, { lia: .2, sharpness: .05, tiltAngle: .05 }); },
          // 3. tap the little wooden bell at the treetop
          () => { const s = S.s, boss = () => mc(3.4, { st: "tired", arm: [.6 + .2 * sin(S.t * 7), .6], bowHead: .15 }); if (s.slot_) { boss(); catAt(3.0, -.9, 5.2, PH, { p: { ...S.POSE.test_(.8 * s.q), f1: -2.8 * s.q } }); quad(2, 3.6, -1.0, 5.0, .4, .7, .08, C.gold, .6 + .4 * s.q); cam2("k4", [.2, -4.8, 6.2], [3.2, -.6, 4.6], 50, { lia: .4, sharpness: .25, tiltAngle: .08 }); return; }
            if (s.fail2) { missed(boss, -8); return; }
            mc(3.4, { st: "stun", arm: [2.6, 2.6], vat: .08 * sin(s.t * 30) * (1 - s.u) }); catAt(3.0, -.9, 5.2 + 1.2 * sin(PI * span_(s.t, .15, .9)), PH, s.t < .15 ? { p: S.POSE.stomp } : { p: S.POSE.skin, spin: -TAU * ease(span_(s.t, .15, .9)) }); if (s.attack_ === 2) { heavyHit(3.6, -1.0, 5.0, C.gold, 1); sound("indoors", 1, 1.8); for (let i = 1; i < 4; i++) quad(1, 3.6, -1, 4.6, .3, 2.4 * i, .4 + .15 * i, C.gold, .8); } cam2("k5", [-.8, -6.6, 4.0], [3.2, -.4, 3.8], 56, { lia: .15, sharpness: .1 }); },
          // 4. the tree opens its mouth, each voice goes home; one meow still circles the trunk; the tree sleeps
          () => { const s = S.s, boss = () => mc(3.4, { st: "gam", arm: [1.6, 1.6], bowHead: -.2 }); if (s.slot_) { boss(); catAt(-1.8, 0, 0, PH, { p: S.POSE.autoPlay(s.q) }); windup(); cam2("k6", [-5.8, -2.6, .8], [2.4, 0, 1.8], 56 - 8 * s.q, { lia: .5, sharpness: .14 }); return; }
            if (s.fail2) { missed(boss, -8); return; }
            const u = s.t; if (u < 1.2) { const w = span_(u, 0, .5); mc(3.4, { st: u > .5 ? "gam" : "tired", arm: [2.6, 2.6], bowHead: -.35 * ease(span_(u, .5, 1)) }); catAt(lerp(-1.8, 1.2, ease(w)), -.2, 1.0 * sin(PI * span_(u, 0, .9)), PH, { p: u < .9 ? S.POSE.bash : S.POSE.stomp }); if (s.attack_ === 2) finisher(1.8, -.8, 1.6, 1.4, UPGRADE); cam2("k7", [-3.6, -4.6, .8], [3.0, -.4, 1.7], 58, { sharpness: .08, tiltAngle: .06 }); return; }
            if (u < 4.8) { const v = u - 1.2; if (past(1.2)) { sound("gam", 1, 1.3); sound("perfect2", .7, .6); } mc(3.4, { st: "gam", arm: [1.8, 1.8], bowHead: -.25 }); catAt(-1.0, -.6, 0, PH, { st: "sit", p: { nod: -.45, ear: .8 } });
              for (let i = 0; i < 24; i++) { const w = v * .55 - i * .065; if (w < 0 || w > 1.3) continue; const a = i * 2.4; voice_(3.2 + cos(a) * w * w * 8, -1 - w * 1.5 + sin(a) * w * 6, 1.6 + w * 5, i % 3 ? UPGRADE : JADE_GLOW, .8); } if (past(2.2) || past(3.0)) sound("cry", .3, 1.8);
              cam2("k8", [-7.2 - v * .4, -7.0, .9], [2.6, -.4, 2.6 + v * .5], 62, { lia: .4, sharpness: .05 }); return; }
            const ng = ease(span_(u, 6.4, 7.6)), a = (u - 4.8) * 1.7, p = [3.4 + cos(a) * 3.0, sin(a) * 2.6, .9 + .35 * sin(a * 2.3)]; mc(3.4, { st: "still", sleep: ng, arm: [.2, .2], bowHead: .1 * ng });
            voice_(...p, C.cream, .9); catAt(-.6, -1.0, 0, Math.atan2(p[0] + .6, -1 - p[1]), { st: "sit", p: { nod: u > 7.8 ? .25 : -.15, tilt: u > 7.8 ? .25 : 0, eye: u > 8.6 ? .3 : 1 } }); if (past(5.4) || past(7.4)) sound("cry", .35, 2); if (past(8.8)) { lotusBurst(.6, -2.2, .1, .4); sound("lotusBurst3", .6, 1); }
            if (u < 7.4) cam2("k9", [-3.6 + .2 * u, -7.0, 2.2], [2.2, -.2, 1.5], 52, { sharpness: .25 }); else orbitCam("kl", [-.6, -1.0, 1.1], -.5 + .12 * (u - 7.4), 4.6, 1.1, 44, { sharpness: .4 }); },
        ],
      };
    },
  });

  /* ============================================================ The Echo
     dash → echoed attack → echoing shout → vanish → mimicry (J, K swap constantly). Finisher: hit so it copies, throw so it copies, then say a line it doesn't know. */
  R.addFoe("echo", {
    timer: { R: .65, H: 1.1, Z: 0, X: 1.6, M: 1.7, far_: 4.1, aura: 2.0, nz: 1.55, cast: "sound" },
    hoi: [
      { id: "echo_charge", phase: 1, color_: .16, beat2: [DODGE(1.6), dodge_("NÉ TIẾNG VỌNG!", .2, 1.1), COMBO("TÁT TỚI!")] },
      { id: "echo_hoop", phase: 1, color_: .17, beat2: [J("ĐÁNH!", 1.3, .95, .9, [[.2, 3, 1]]), dodge_("BƯỚC ĐI!", .2, 1.0), K("NÉM!", .4, .95, 2.0, [[.55, 5, 2]])] },
      { id: "echo_expire", phase: 2, color_: .17, beat2: [JUMP(1.7), COUNTER(.6), COUNTER(.1), CHAPTERS("NHẠI TIẾNG HÉT!")] },
      { id: "echo_swoop2", phase: 2, color_: .16, beat2: [DODGE(1.9, "LÁCH!"), J("BẮT ĐƯỢC!", .5, .85, 1.9, [[.15, 2, 1], [.6, 4, 2]])] },
      { id: "echo_byId", phase: 3, color_: .19, beat2: [J("GẦN!", 1.8, .95, .7, [[.15, 1, 1]]), K("XA!", .15, .85, .8, [[.25, 1, 1]]), J("GẦN!", .15, .8, .7, [[.15, 1, 1]]), K("XA!", .15, .8, 2.6, [[.55, 6, 2]])] },
    ],
    finale: [CK("J", "ĐÁNH!", 2.2, 1.0, 1.0, [[.2, 1, 1]]), CK("K", "NÉM!", .4, .95, 1.1, [[.35, 1, 1]]), CHARGE2(.8, .8), CK("K", "TỚ XIN LỖI!", .9, 1.2, 10.0, [[1.0, 2, 1], [3.6, 3, 2]], { contact: [[0, .4, .6]] })],
    en: { "NÉ TIẾNG VỌNG!": "DODGE THE ECHO!", "TÁT TỚI!": "SLAP AWAY!", "ĐÁNH!": "HIT!", "BƯỚC ĐI!": "STEP AWAY!", "NÉM!": "THROW!", "NHẠI TIẾNG HÉT!": "COPY THE SHOUT!", "BẮT ĐƯỢC!": "GOTCHA!", "GẦN!": "NEAR!", "XA!": "FAR!", "TỚ XIN LỖI!": "I'M SORRY!" },

    scene: S => {
      const { slam, emitFx, cry, wavePh, cast, dodge, chain2, returnShot, bell, missed, cam2, orbitCam, catAt, prev2, heavyHit, lotusBurst, streak2, aura, past, auraColor, slashLine, windup, risingBits, finisher,
        C, K: ORANGE, KK, quad, burst, glow, particles, beam, slash, hoop, sound, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, easeIn, span_ } = S;
      const JADE_GLOW = [.42, 1, .88], VG2 = [.20, .60, .66];
      /** place the echo; an: 1 is fully vanished, medicine: the button it's mimicking */
      const roleText = (x, o = {}) => slam(x, { ...o, b: { vg: 1, hide: o.hide || 0, intro_: o.intro_ || 0, medicine: o.medicine || "", arm: o.arm, bowHead: o.bowHead } });
      /** echo ring bursting in place; w: 0 just appeared → 1 about to explode */
      const vg = (x, y, w, r = 1.9) => S.A.h.push({ id: (x * 5) | 0, k: "mixHash", src: "hoop", x, y, r, t: w, T: 1, rage: false });
      const flare = (x, y) => { for (let i = 1; i < 4; i++) quad(1, x, y, .2 + .25 * i, .3, 4 * i * .8, .25 + .1 * i, JADE_GLOW, .9, true); slash(x, y, .9, 2.6, 1, JADE_GLOW, 1, .8); sound("apeStroke", .9, .7); };
      /** the shadow of an old strike, repeated fainter */
      const enough = (x, y, z, i) => { quad(2, x, y, z, .3, 1.6, .12, JADE_GLOW, .7 - .18 * i); slash(x, y, z, 1.4, i, JADE_GLOW, 1, .6); };

      /** four mimic beats: the two stand mirrored; when the monkey swaps buttons it falls a beat off */
      const mirror = i => () => {
        const s = S.s, key = i % 2 ? "K" : "J", offset_ = [0, .5, 1.0, 1.5][i], x0 = -2.6, x1 = 2.6, side = i % 2 ? 1 : -1;
        const cam = () => cam2("m" + i, [-.2 + side * .5 * i, -7.6 + i * .5, [1.3, 1.8, .9, 2.2][i]], [0, 0, 1.25], 54, { lia: .25, sharpness: .08, tiltAngle: side * .03 * i });
        const arm = k => k === "K" ? [1.6, 1.6] : [.3, 2.8];
        if (s.slot_) { const q = s.q; roleText(x1, { st: "byId", kind_: "gaze", k: 1, medicine: i ? (i % 2 ? "J" : "K") : "", arm: [.3 + 2 * q, .3 + 2 * q], y: -offset_ * .1 }); catAt(x0, 0, 0, PH, { p: key === "K" ? S.POSE.autoPlay(q) : S.POSE.test_(q) }); windup(); beam(0, -.1, 0, 0, .1, 4.2, .03 + .02 * sin(S.t * 20), VG2); cam(); return; }
        if (s.fail2) { missed(() => roleText(x1, { st: "byId", medicine: key, arm: arm(key) }), -7); return; }
        const u = span_(s.t, 0, .25); if (key === "J") { catAt(lerp(x0, x1 - 1.2, ease(u)) - lerp(0, x1 - 1.2 - x0, ease(span_(s.t, .4, .7))), 0, .7 * sin(PI * u), PH, { p: S.POSE.swing }); if (s.attack_ === 1) { prev2(x1 - .6, -.5, 1.5, auraColor(), 1); sound("high_1", .8, 1.2); } }
        else { catAt(x0, 0, 0, PH, { p: S.POSE.bell }); const w = span_(s.t, .05, .25); if (w < 1) { const px = lerp(x0 + 1, x1, w); glow(px, 0, 1.3, 1.6, auraColor(), 1); streak2(1, px, 0, 1.3, .6, auraColor()); } if (s.attack_ === 1) prev2(x1 - .3, -.3, 1.3, auraColor(), 1.1); }
        if (s.attack_ === 2) { heavyHit(x1 - .3, -.4, 1.4, auraColor(), 1.3, true); lotusBurst(x1, -.4, 1.3, .5); sound("stun", 1, 1.2); }
        const d = max(0, s.t - .55); roleText(x1 + (i === 3 ? 4 * out(d) : .5 * sin(PI * span_(s.t, .15, .6))), { st: i === 3 && d > 0 ? "stun" : "dazed", medicine: "", arm: arm(key === "J" ? "K" : "J"), flipOver: i === 3 ? -.9 * sin(PI * clamp(d / 1.2)) : -.2 * sin(PI * s.u), z: i === 3 ? 1.8 * sin(PI * clamp(d / .9)) : 0 }); cam();
      };

      return {
        out_: w => { const u = ease(w / 1.5); roleText(4, { st: w > 1.7 ? "gam" : "resting", hide: 1 - u, intro_: 1 - u, arm: [3 * u * (w < 1.7), .4] }); for (let i = 0; i < 5; i++) { const r = 6 * (1 - ((w * .8 + i / 5) % 1)); if (w < 1.7) quad(1, 4, 0, 1.2, r, r + .1, .06, JADE_GLOW, .5); } if (past(2.3)) sound("appear", .9, .6); if (past(3.0)) cry(.7); if (past(3.35)) cry(.45); if (past(3.6)) cry(.25); },

        hoi: {
          echo_charge: [dodge("landscape", { cast: u => { roleText(4.4, { st: "charge", kind_: "charge", k: u }); if (past(.2)) emitFx("announce", { kind_: "charge" }); }, darkness: q => { const x = lerp(4.4, -2.8, q ** 1.3); roleText(x, { st: "charge", kind_: "charge", k: 1, fired: q > .03 }); streak2(1, x, 0, 1.2, .7, JADE_GLOW); }, past: T => { roleText(-2.8 - 15 * T, { st: "charge", kind_: "charge", k: 1, fired: true }); streak2(1, -2.8 - 15 * T, 0, 1.2, .7, JADE_GLOW); if (past(0)) { emitFx("out_", { kind_: "charge" }); sound("chargeRush", .9, 1.2); } } }),
            () => { const s = S.s; // the dash trail echoes once more, this time with nobody, only sound
              const shape_ = q => { for (let i = 0; i < 4; i++) { const x = lerp(5, -4, clamp(q - i * .1)) ; quad(1, x, 0, 1.1, .4, 1.3 - .2 * i, .08, JADE_GLOW, .9 - .2 * i); } streak2(1, lerp(5, -4, q), 0, 1.1, .9, JADE_GLOW); };
              if (s.slot_) { roleText(4.6, { st: "resting", arm: [2.6, .4] }); const q = s.cast ? 0 : s.q; if (!s.cast) shape_(q); catAt(-4, 0, 0, PH, { p: { ...S.POSE.test_(q), turn: s.cast ? .8 : 0 } }); cam2("v", [-7.6, 2.8, 1.8], [-.6, 0, 1.1], 60, { lia: .4, sharpness: .06, tiltAngle: -.07 * q }); return; }
              if (s.fail2) { missed(() => { roleText(4.6, { st: "resting" }); shape_(1); }, -8); return; }
              roleText(4.6, { st: "resting", arm: [.3, .3] }); shape_(1 + s.t * 2); if (past(0)) sound("chargeRush", .5, 1.8); const u = span_(s.t, 0, .8); catAt(-4, -2.4 * sin(PI * u), 1.6 * sin(PI * u), PH, u < 1 ? { p: S.POSE.skin, spin: TAU * ease(u) } : { p: S.POSE.stomp }); cam2("v", [-7.6, 2.8, 1.8], [-.6, 0, 1.1], 60, { sharpness: .06 }); },
            chain2({ x: 3, lia: true, slot_: () => roleText(3, { st: "tired" }) })],
          echo_hoop: [
            () => { const s = S.s, x = 2.4; if (s.slot_) { roleText(x, { st: "resting" }); const u = s.cast ? ease(s.t / s.beat.enter) : 1; catAt(lerp(-5, -1.2, u), 0, 0, PH, u < 1 ? { st: "walk", spd: 9 } : { p: S.POSE.test_(1.2 * s.q) }); cam2("d", [-4.6, -3.6, 1.4], [1.2, 0, 1.3], 54, { lia: .4, sharpness: .12 }); return; }
              if (s.fail2) { missed(() => roleText(x, { st: "gam" }), -7); return; }
              roleText(x + .7 * out(s.t * 3), { st: "dazed" }); const u = span_(s.t, 0, .2); catAt(lerp(-1.2, x - 1.1, ease(u)), -.2, .8 * sin(PI * u), PH, { p: S.POSE.swing }); if (s.attack_ === 1) { prev2(x - .5, -.6, 1.3, auraColor(), 1.2); sound("high_1", .9, 1); } if (s.t > .35) vg(x - 1.1, -.2, .3 * span_(s.t, .35, .9)); cam2("d", [-4.6, -3.6, 1.4], [1.2, 0, 1.3], 54, { sharpness: .1 }); },
            () => { const s = S.s, x = 2.8, boss = () => roleText(x, { st: "resting", arm: [.3, 2.6] });
              if (s.slot_) { boss(); const q = s.cast ? 0 : s.q; vg(1.3, -.2, .3 + .7 * q); catAt(1.3, -.2, 0, PH, { p: S.POSE.test_(q) }); cam2("e", [1.0, -4.6, 4.8 - .8 * q], [1.4, 0, .6], 52, { lia: .3, sharpness: .08, tiltAngle: .08 * q }); return; }
              if (s.fail2) { missed(() => { boss(); flare(1.3, -.2); }, -7); return; }
              boss(); if (past(.02)) flare(1.3, -.2); const u = span_(s.t, 0, .6); catAt(lerp(1.3, -3.6, out(u)), -.2, 2.2 * sin(PI * u), PH, u < 1 ? { p: S.POSE.skin, spin: -TAU * ease(u) } : { p: S.POSE.stomp }); cam2("e", [-.6 - 2 * u, -6.2, 3.0 - u], [-.6, 0, 1.0], 56, { lia: .15, sharpness: .05 }); },
            () => { const s = S.s, x = 2.8; if (s.slot_) { roleText(x, { st: "resting", arm: [.3, .3] }); catAt(-3.6, -.2, 0, PH, { p: S.POSE.autoPlay(s.q) }); windup(); glow(-3, -1.2, 1.1, .5 + 1.4 * s.q, auraColor(), 1); cam2("f", [-6.6, -2.4, 1.0], [1.4, 0, 1.3], 56, { lia: .35, sharpness: .1 }); return; }
              if (s.fail2) { missed(() => roleText(x, { st: "gam" }), -7); return; }
              const u = span_(s.t, .15, .55), d = s.t - .55; catAt(-3.6, -.2, 0, PH, { p: S.POSE.bash }); if (u > 0 && u < 1) { const px = lerp(-2.6, x - .4, u); glow(px, -.2, 1.3, 2.2, auraColor(), 1); streak2(1, px, -.2, 1.3, .8, auraColor()); } roleText(x + 2.6 * out(d), { st: d > 0 ? "stun" : "resting", z: 1.6 * sin(PI * clamp(d / .8)), flipOver: -.8 * sin(PI * clamp(d)) }); if (s.attack_ === 2) heavyHit(x - .4, -.4, 1.3, auraColor(), 1.2); cam2("f", [-6.6 + s.u, -3.4 - s.u, 1.0], [1.8, 0, 1.3], 58, { lia: .2, sharpness: .06 }); }],
          echo_expire: [dodge("jump", { cast: u => { roleText(4, { st: "expire", kind_: "cast", k: u, arm: [1.4 * u, 1.4 * u], bowHead: .4 * u }); if (past(.2)) { emitFx("announce", { kind_: "cast" }); sound("gam", .6, 1.7); } }, darkness: q => { roleText(4, { st: "expire", kind_: "cast", k: 1, arm: [2.2, 2.2], bowHead: -.3, intro_: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = lerp(.5, 7.6, q); cast(4 + cos(a) * r, sin(a) * r, 1, a, false, 1); } wavePh(4, 0, max(.5, lerp(-1, 6, q))); }, past: T => { roleText(4, { st: "expire", kind_: "cast", k: 1, fired: true, bowHead: -.3, intro_: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = 7.6 + 11 * T; cast(4 + cos(a) * r, sin(a) * r, 1, a, false, 1); } if (past(0)) { emitFx("out_", { kind_: "cast" }); sound("gam", .9, 1.3); } } }),
            returnShot(0, { rooster2: (x, u) => roleText(x, { st: "expire", kind_: "cast", k: u, bowHead: .4 * u }), throwAttack: x => roleText(x, { st: "expire", kind_: "cast", k: 1, fired: true, bowHead: -.3, intro_: 1 }), rage: () => sound("gam", .5, 2) }),
            returnShot(1, { rooster2: (x, u) => roleText(x, { st: "expire", kind_: "cast", k: u }), throwAttack: x => roleText(x, { st: "expire", kind_: "cast", k: 1, fired: true, y: .6, bowHead: -.3, intro_: 1 }), rage: () => sound("gam", .5, 2.2) }),
            bell({ slot_: x => roleText(x, { st: "dazed", bowHead: .3 }), rage: H => { for (let i = 1; i < 5; i++) quad(1, H[0], H[1], H[2], .5, 3 * i, .2 + .1 * i, JADE_GLOW, .9); sound("gam", 1, 1.2); } })],
          echo_swoop2: [dodge("dodgeThrough", { cam2: u => cam2("a", [-9.0 + u, -5.4, 3.6], [-2, 0, 1.0], 58, { sharpness: .05, tiltAngle: .08 }), cast: u => { const hide = ease(span_(u, .2, .7)); roleText(3.6, { st: "swoop2", kind_: "sealed", k: u, hide }); if (past(.2)) { emitFx("announce", { kind_: "sealed" }); sound("appear", .8, .5); } if (hide > .3 && random() < .8) { const a = S.t * 4; particles(-4 + cos(a) * 3, sin(a) * 3, 1 + rnd(1), -sin(a) * 6, cos(a) * 6, 0, JADE_GLOW, .18, .5, 0); } }, darkness: q => { const a = q * 7; roleText(-4 + cos(a) * lerp(3.4, .9, q), { st: "swoop2", kind_: "sealed", k: 1, y: sin(a) * lerp(3.4, .9, q), hide: .75 - .7 * span_(q, .7, 1), a: PH - a }); }, past: T => { roleText(-2.6 + 3 * out(T), { st: "swoop2", kind_: "sealed", k: 1, fired: true, y: .5 * out(T * 2), arm: [2.8, .3] }); slash(-3.6, 0, 1.6, 3, 1.4 + T * 9, JADE_GLOW, 1, max(0, 1 - T * 2)); if (past(0)) { emitFx("out_", { kind_: "sealed" }); sound("apeStroke", 1, 1.1); } } }),
            () => { const s = S.s; if (s.slot_) { const hide = s.cast ? ease(s.t / .4) : 1; roleText(1.2, { st: "resting", y: 1.5, hide: hide * .9 * (1 - .4 * s.q) }); catAt(-2.6, 0, 0, PH, { p: { ...S.POSE.test_(s.q), turn: .9 * sin(S.t * 5) * (1 - s.q) } }); for (let i = 0; i < 3; i++) { const a = S.t * 2 + i * 2.1; quad(1, cos(a) * 3, sin(a) * 2.4, 1.2, .2, .6, .06, JADE_GLOW, .5); } cam2("h", [-6.2, -3.4 + s.q, 2.2], [-.4, .4, 1.2], 56, { lia: .4, sharpness: .12 }); return; }
              if (s.fail2) { missed(() => roleText(1.2, { st: "gam", y: 1.5, a: -PH - .4 }), -7); return; }
              const u = span_(s.t, 0, .15), d = s.t - .6; catAt(lerp(-2.6, .2, ease(u)) - .4 * span_(s.t, .3, .5), lerp(0, 1.3, ease(u)), 0, PH, { p: s.t < .5 ? S.POSE.stomp : S.POSE.skin }); roleText(1.2 + 3.4 * out(d), { st: d > 0 ? "stun" : "dazed", y: 1.5, z: 1.6 * sin(PI * clamp(d / .8)), flipOver: -.9 * sin(PI * clamp(d)) }); if (s.attack_ === 1) { prev2(1.0, 1.1, 1.2, C.cream, 1.2); sound("stomp", 1, 1.3); } if (s.attack_ === 2) heavyHit(1.2, 1.0, 1.3, auraColor(), 1.3);
              cam2("h2", [-3.8, -3.4, .7], [1.6 + out(d), 1.2, 1.3], 60, { lia: .2, sharpness: .08, tiltAngle: -.06 }); }],
          echo_byId: [mirror(0), mirror(1), mirror(2), mirror(3)],
        },

        finale: [
          // 1. strike once, it strikes exactly the same
          () => { const s = S.s, x0 = -1.8, x1 = 1.8; if (s.slot_) { const u = s.cast ? ease(s.t / 1.4) : 1; roleText(lerp(5, x1, u), { st: "byId", arm: [.3, .3] }); catAt(lerp(-5, x0, u), 0, 0, PH, u < 1 ? { st: "walk", spd: 4 } : { p: S.POSE.test_(s.q) }); cam2("k1", [0, -6.8 + .8 * s.q, 1.4], [0, 0, 1.2], 50, { lia: .6, sharpness: .15 }); return; }
            if (s.fail2) { missed(() => roleText(x1, { st: "gam" }), -7); return; }
            const u = sin(PI * span_(s.t, 0, .5)), v = sin(PI * span_(s.t, .4, .9)); catAt(x0 + 1.4 * u, 0, .6 * u, PH, { p: u > .1 ? S.POSE.swing : S.POSE.test_(.3) }); roleText(x1 - 1.4 * v, { st: "high_", kind_: "fan", k: 1, fired: true, z: .6 * v, arm: [3 * v, .3] }); if (s.attack_ === 1) prev2(x1 - .6, -.4, 1.4, auraColor(), 1); if (past(.65)) { prev2(x0 + .6, -.4, 1.4, JADE_GLOW, 1); sound("high_1", .5, .7); } enough(x0 + .6, -.4, 1.4, span_(s.t, .65, 1.0) * 3); cam2("k1", [0, -6, 1.4], [0, 0, 1.2], 50, { sharpness: .12 }); },
          // 2. throw once, it throws exactly the same, the two meet mid-court
          () => { const s = S.s, x0 = -3.2, x1 = 3.2; if (s.slot_) { roleText(x1, { st: "byId", arm: [1.6 * s.q, 1.6 * s.q], medicine: "J" }); catAt(x0, 0, 0, PH, { p: S.POSE.autoPlay(s.q) }); windup(); cam2("k2", [-6.4, -2.6, 1.0], [.6, 0, 1.3], 54, { lia: .4, sharpness: .12 }); return; }
            if (s.fail2) { missed(() => roleText(x1, { st: "gam" }), -7); return; }
            const u = span_(s.t, .05, .35); catAt(x0, 0, 0, PH, { p: S.POSE.bell }); roleText(x1, { st: "expire", kind_: "cast", k: 1, fired: true, arm: [1.7, 1.7] }); if (u < 1) { glow(lerp(x0 + 1, 0, u), 0, 1.3, 2, auraColor(), 1); glow(lerp(x1 - 1, 0, u), 0, 1.3, 2, JADE_GLOW, 1); } if (past(.35)) { heavyHit(0, 0, 1.3, C.cream, 1.1); hoop(0, 0, 1, 9, 2, .7, JADE_GLOW); sound("heavyImpact", 1, 1.2); } cam2("k3", [0, -8.0 - s.t, 2.0], [0, 0, 1.3], 54, { lia: .15, sharpness: .06 }); },
          // 3. hold K to find your own voice: the forest darkens, only the throat glows
          () => { const s = S.s, q = s.fail2 ? 1 : s.cast ? 0 : s.q, boss = () => roleText(2.2, { st: "byId", medicine: q > .5 ? "K" : "J", arm: [.3 + sin(S.t * 9) * q, .3 - sin(S.t * 9) * q] }); if (s.fail2) { missed(boss, -7); return; } boss(); KK.dimD = max(KK.dimD, .25 * q);
            catAt(-2.0, 0, 0, PH, { st: "sit", p: { eye: 1 - q * .9, nod: .25 - .45 * q, mouth: .15 * q, puff: 1 + .5 * q, tilt: .05 * sin(S.t * 40) * q } }); glow(-1.4, -.3, 1.0, .4 + 1.8 * q, C.gold, .9); if (s.k.held) { risingBits(-1.5, 0, 1.0, C.gold, 2, 2.0); if (random() < .1) sound("cry", .12 + .2 * q, 1.2); } cam2("k4", [1.4 - .6 * q, -3.6 + 1.2 * q, 1.1], [-1.8, 0, 1.1], 46 - 10 * q, { lia: .6, sharpness: .3 + .3 * q }); },
          // 4. a line never said before: the echo can't copy it, laughs and slips into the monkey's throat
          () => { const s = S.s; if (s.slot_) { roleText(2.2, { st: "byId", arm: [.3, .3], medicine: "K" }); KK.dimD = max(KK.dimD, .25); catAt(-2.0, 0, 0, PH, { st: "sit", p: { nod: -.1, puff: 1.5, mouth: .2 * s.q } }); glow(-1.4, -.3, 1.0, 2.2 + .6 * s.q, C.gold, .9); cam2("k5", [.2, -2.6 - .6 * s.q, 1.1], [-1.9, 0, 1.15], 38, { lia: .5, sharpness: .5 }); return; }
            if (s.fail2) { missed(() => roleText(2.2, { st: "gam" }), -7); return; }
            const u = s.t; if (u < 3.6) { const say = (u > .5 && u < 1.6) || (u > 2.1 && u < 2.8); catAt(-2.0, 0, 0, PH, { st: "sit", p: { nod: -.15, mouth: say ? .7 + .3 * sin(u * 22) : 0, eye: .8, ear: -.2 } });
              if (say) for (let i = 0; i < 2; i++) { const w = (u * 1.4 + i / 2) % 1; quad(1, lerp(-1.4, 2, w), 0, 1.1, .2 + w, .5 + 1.4 * w, .06, C.gold, 1 - w); } if (past(.5)) sound("cry", .8, .8); if (past(2.1)) sound("cry", .6, .85); if (s.attack_ === 1) burst(2.2, 0, 1.6, 30, C.gold, { v: 4, s: .2, l: 1, g: 0 });
              const test_ = u > 2.6; roleText(2.2 + .2 * sin(u * 40) * (test_ && u < 3.2), { st: "dazed", arm: test_ ? [2.6, 2.6] : [.4, .4], bowHead: test_ ? .15 + .15 * sin(u * 12) : 0, intro_: test_ ? .5 : 0 });
              if (u < 1.9) cam2("k6", [-4.6, -3.0, 1.3], [.8, 0, 1.3], 46, { sharpness: .25 }); else cam2("k7", [-.4 - .2 * (u - 1.9), -2.6, 1.7], [2.2, 0, 1.55], 40, { sharpness: .45 }); return; }
            if (u < 6.6) { const w = span_(u, 4.4, 6.2), x = lerp(2.2, -1.6, ease(w)); roleText(x, { st: "still", hide: w * .95, intro_: w, arm: [.4, .4], bowHead: u < 4.4 ? -.15 : 0, z: .7 * sin(PI * w), a: -PH }); catAt(-2.0, 0, 0, PH, { st: "sit", p: { eye: w > .8 ? .1 : 1, nod: .1 * w, turn: .3 } }); if (w > .05 && w < 1) for (let i = 0; i < 4; i++) particles(x + rnd(.4), rnd(.4), .5 + 1.4 * random(), -2.5, 0, .3, JADE_GLOW, .18, .6, 0); if (past(6.2)) { quad(3, -2.0, -.2, 1, .6, 6, .7, JADE_GLOW, 1); sound("perfect2", .7, 1.1); burst(-2.0, 0, 1.1, 30, JADE_GLOW, { v: 5, s: .2, l: .8 }); }
              cam2("k8", [-1.0 - .2 * (u - 3.6), -6.4, 1.3], [.1, 0, 1.2], 48, { lia: .4, sharpness: .3 }); return; }
            catAt(-2.0, 0, 0, PH - .6 * ease(span_(u, 6.6, 7.4)), { st: "sit", p: { eye: u > 7.6 && u < 8.4 ? .1 : 1, nod: -.1, mouth: u > 8.4 && u < 9.2 ? .7 : 0 } }); S.hideAll(); if (past(8.4)) sound("cry", .5, 1); if (past(7.4)) { lotusBurst(-1.2, -1.8, .08, .45); sound("lotusBurst3", .7, .9); } if (random() < .2) particles(-2 + rnd(6), rnd(5), 5, rnd(.2), 0, -.6, [1, .80, .44], .12, 4, 0);
            orbitCam("kl", [-1.8, -.4, 1.2 + .1 * (u - 6.6)], -.4 + .08 * (u - 6.6), 4.6 + .8 * (u - 6.6), 1.2 + .3 * (u - 6.6), 48, { lia: .8, sharpness: .3 }); },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
