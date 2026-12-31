/* Auto mode: cinematic battle script. A fight is a chain of "acts", each made of several "beats"; each beat has one button to press.
   This file only keeps timing, buttons and damage (testable with node); positions, poses and camera angles live in cinematics.js, those of Moonshade and the pond gathering in spirit_cinematics.js.
   Each beat goes through: mo (lead-in) → qte (ring closes, world slows) → isHit (hit) or missed (miss). */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), WINDUP2 = 6.4, EXHAUSTED = .2, THRESHOLDS = [0, .68, .44];
  // don: [second, weight, 0 light | 1 heavy | 2 very heavy]; contact: [from, to, speed]; T, missed: play duration; hut: when the cat gets hit on a miss; cyl: HP lost
  const beat2 = (type, key, label, enter, lead, T, attack_, o = {}) => ({ type, key, label, enter, lead, T, attack_, missed: 1.7, missCost: .3, cyl: 12, x: 0, y: 0, ...o });
  const J = (...a) => beat2("tap", "J", ...a), K = (...a) => beat2("tap", "K", ...a), L = (label, enter, lead, T, o) => beat2("tap", "L", label, enter, lead, T, [], { cyl: 17, test_: true, ...o });
  const rain = (t0, n, d, w = 1) => Array.from({ length: n }, (_, i) => [+(t0 + i * d).toFixed(3), w, 0]);
  const SLAM2 = K("NỆN XUỐNG!", .8, .95, 3.0, [[.2, 2, 1], [.66, 5, 2]], { contact: [[0, .2, .5]] });
  // beats shared by Moonshade and the five pond-gathering foes; their visuals are in spirit_cinematics.js
  const DODGE = (enter, label = "NÉ!") => L(label, enter, 1.0, 1.3, { contact: [[.05, .55, .4]], missCost: .06 }), JUMP = enter => L("NÉ!", enter, 1.0, 1.3, { contact: [[.12, .7, .4]], missCost: .06 }), SPRING = enter => L("BẬT LÊN!", enter, 1.0, 1.3, { missCost: .1 }), DODGE_THROUGH = enter => L("LÁCH!", enter, .8, .6, { missCost: .12 });
  const COMBO = (label, enter = .6) => J(label, enter, .9, 2.5, [...rain(.42, 6, .13), [1.25, 4, 2]], { contact: [[1.25, 1.4, .35]], missCost: .3 }), KNOCK_UP = J("HẤT TUNG!", .6, .9, 1.4, [[.12, 3, 1]], { contact: [[.12, .45, .45]], missCost: .25 }), COUNTER = enter => J("ĐÁNH TRẢ!", enter, .9, .7, [[.5, 1.5, 1]], { missCost: .1 }), PARRY = enter => J("GẠT!", enter, .8, .6, [[.04, 1, 1]], { missCost: .12 });
  const CHAPTERS = (label = "CHƯỞNG!") => K(label, .4, .95, 2.4, [[.6, 5, 2]], { missCost: .2 }), SPIN = J("XOÁY!", .4, .9, 2.2, [...rain(.2, 6, .11), [1.15, 5, 2]], { missCost: .2 }), PUNCH = K("ĐẤM THẲNG!", .3, .95, 2.3, [[.16, 6, 2]], { contact: [[0, .14, .5]], missCost: .2 }), HOLD = enter => beat2("hold", "K", "", enter, 0, 1.4, [[.12, 3, 2]], { missCost: .15, cyl: 17 }), SLASH = J("CHÉM ĐÔI!", .4, .9, 1.35, [[.12, 2, 2]], { contact: [[.12, .5, .4]], missCost: .15 }), CHARGE = K("LAO XUỐNG!", .5, .95, 3.0, [[.2, 1, 1], [.66, 6, 2]], { contact: [[0, .2, .5]] });
  // color_: share of boss HP lost if the whole act lands; phase: earliest phase it can be used
  const ACTS = {
    crab: [
      { id: "rush", phase: 1, color_: .16, beat2: [J("XÔNG LÊN!", 1.5, 1.0, 2.2, [...rain(.44, 5, .14), [1.36, 3, 1]], { contact: [[1.36, 1.5, .35]], missCost: .42 }), J("HẤT TUNG!", .6, .9, 1.4, [[.12, 3, 1]], { contact: [[.12, .45, .45]], missCost: .25 }), SLAM2] },
      { id: "netCast", phase: 1, color_: .16, beat2: [L("NÉ!", 1.3, 1.0, 1.2, { contact: [[.05, .55, .35]], missCost: .06 }), J("PHẢN ĐÒN!", .8, .9, 2.7, [...rain(1.0, 4, .07), [1.4, 5, 2]], { missCost: .2 })] },
      { id: "beamFx", phase: 1, color_: .15, beat2: [L("NÉ!", 2.1, 1.0, 1.15, { contact: [[.1, .75, .4]], missCost: .05 }), K("NÉM SEN!", .3, .9, 2.4, [...rain(.42, 5, .12), [1.4, 5, 2]], { missCost: .2 })] },
      { id: "rooster2", phase: 2, color_: .17, beat2: [J("GẠT!", 1.1, .9, .55, [[.04, .8, 1]], { missCost: .12 }), L("LÁCH!", .12, .8, .55, { missCost: .12 }), J("GẠT!", .12, .75, .55, [[.04, .8, 1]], { missCost: .12 }), K("ĐẤM THẲNG!", .25, .95, 2.3, [[.16, 6, 2]], { contact: [[0, .14, .5]], missCost: .2 })] },
      { id: "thorn", phase: 2, color_: .16, beat2: [L("NÉ!", 1.5, .95, 1.5, { missCost: .1 }), J("CÀO!", .4, .85, 2.3, [...rain(.3, 6, .12), [1.3, 5, 2]], { missCost: .25 })] },
      { id: "star2", phase: 3, color_: .19, beat2: [L("BẬT LÊN!", 1.6, 1.0, 1.5, { missCost: .15 }), J("CHÉM ĐÔI!", .4, .9, 1.35, [[.12, 2, 2]], { contact: [[.12, .5, .4]], missCost: .15 }), K("NỆN XUỐNG!", .3, .9, 2.9, [[.72, 6, 2]], { missCost: .2 })] },
    ],
    lanternDragon: [
      { id: "charge", phase: 1, color_: .17, beat2: [L("NÉ!", 1.5, 1.0, 1.35, { contact: [[.05, .6, .4]], missCost: .06 }), J("CÀO!", .55, .9, 1.9, [...rain(.15, 6, .14), [1.25, 3, 1]], { missCost: .2 }), SLAM2] },
      { id: "lamp", phase: 1, color_: .16, beat2: [J("ĐÁNH TRẢ!", 1.7, .95, .7, [[.5, 1.5, 1]], { missCost: .1 }), J("ĐÁNH TRẢ!", .1, .85, .7, [[.5, 1.5, 1]], { missCost: .1 }), J("ĐÁNH TRẢ!", .1, .8, .7, [[.5, 1.5, 1]], { missCost: .1 }), K("CHƯỞNG!", .4, .95, 2.3, [[.6, 5, 2]], { missCost: .2 })] },
      { id: "fire2", phase: 1, color_: .15, beat2: [L("NÉ!", 2.1, 1.0, 1.15, { contact: [[.1, .75, .4]], missCost: .05 }), K("NÉM SEN!", .3, .9, 2.4, [...rain(.42, 5, .12), [1.4, 5, 2]], { missCost: .2 })] },
      { id: "bind_", phase: 2, color_: .18, beat2: [J("CÀO!", 1.4, .9, .62, [[.05, 1, 1]], { missCost: .1 }), L("LÁCH!", .1, .8, .62, { missCost: .1 }), J("CÀO!", .1, .75, .62, [[.05, 1, 1]], { missCost: .1 }), SLAM2] },
      { id: "squeeze", phase: 2, color_: .16, beat2: [beat2("hold", "K", "", 1.5, 0, 1.5, [[.12, 3, 2]], { missCost: .15, cyl: 17 }), J("XOÁY!", .35, .9, 2.2, [...rain(.2, 6, .11), [1.15, 5, 2]], { missCost: .2 })] },
      { id: "whirl", phase: 3, color_: .19, beat2: [L("BẬT LÊN!", 1.7, 1.0, 1.6, { missCost: .15 }), K("LAO XUỐNG!", .4, .95, 2.9, [[.34, 1, 1], [.72, 6, 2]], { contact: [[0, .2, .5]], missCost: .2 })] },
    ],
    moonshade: [
      { id: "a_shatter", phase: 1, color_: .16, beat2: [DODGE(1.6), COMBO("PHẢN ĐÒN!")] },
      { id: "a_knife", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS()] },
      { id: "a_dual2", phase: 2, color_: .17, beat2: [PARRY(1.3), DODGE_THROUGH(.12), PARRY(.12), PUNCH] },
      { id: "a_shadow_", phase: 2, color_: .17, beat2: [DODGE(1.9), JUMP(.3), COMBO("CÀO!")] },
      { id: "a_moon2", phase: 3, color_: .19, beat2: [SPRING(2.0), SLASH, SLAM2] },
    ],
    toad: [
      { id: "c_net", phase: 1, color_: .16, beat2: [DODGE(1.6, "LÁCH!"), COMBO("CÀO!", .8)] },
      { id: "c_jump", phase: 1, color_: .17, beat2: [DODGE(1.7), KNOCK_UP, SLAM2] },
      { id: "t_bubble", phase: 2, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), CHAPTERS()] },
      { id: "c_missCost", phase: 2, color_: .16, beat2: [HOLD(1.6), CHAPTERS("NÉM SEN!")] },
      { id: "c_lightning", phase: 3, color_: .19, beat2: [JUMP(1.9), SPRING(.4), CHARGE] },
    ],
    ly: [
      { id: "l_glide", phase: 1, color_: .16, beat2: [DODGE(1.6), COMBO("PHẢN ĐÒN!")] },
      { id: "l_dash", phase: 1, color_: .17, beat2: [DODGE(1.8), SPRING(.4), SLAM2] },
      { id: "l_scale", phase: 2, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS()] },
      { id: "l_spin", phase: 2, color_: .16, beat2: [JUMP(1.6), SPIN] },
      { id: "l_gate", phase: 3, color_: .19, beat2: [DODGE(2.4), SPRING(.4), CHARGE] },
    ],
    puppet: [
      { id: "t_stick", phase: 1, color_: .16, beat2: [PARRY(1.5), PARRY(.12), PARRY(.12), PUNCH] },
      { id: "t_fan", phase: 1, color_: .16, beat2: [COUNTER(1.5), DODGE(.3, "LÁCH!"), COMBO("CÀO!")] },
      { id: "t_spin", phase: 2, color_: .16, beat2: [JUMP(1.6), SPIN] },
      { id: "t_cannon", phase: 2, color_: .17, beat2: [DODGE(1.7), SPRING(.4), SLAM2] },
      { id: "t_drum", phase: 3, color_: .19, beat2: [JUMP(1.8), JUMP(.2), KNOCK_UP, SLAM2] },
    ],
    turtle: [
      { id: "r_slash", phase: 1, color_: .16, beat2: [DODGE(1.7), COMBO("CÀO!")] },
      { id: "r_sword", phase: 1, color_: .17, beat2: [COUNTER(1.6), COUNTER(.1), COUNTER(.1), CHAPTERS()] },
      { id: "r_sweep", phase: 2, color_: .16, beat2: [JUMP(1.6), SPIN] },
      { id: "r_roll", phase: 2, color_: .17, beat2: [HOLD(1.7), KNOCK_UP, SLAM2] },
      { id: "r_python", phase: 3, color_: .19, beat2: [SPRING(2.0), SLASH, CHARGE] },
    ],
    moth: [
      { id: "b_dive", phase: 1, color_: .16, beat2: [DODGE(1.6), COMBO("PHẢN ĐÒN!")] },
      { id: "b_wind", phase: 1, color_: .17, beat2: [COUNTER(1.5), COUNTER(.1), COUNTER(.1), CHAPTERS()] },
      { id: "b_scatter", phase: 2, color_: .16, beat2: [HOLD(1.7), SPIN] },
      { id: "b_shirt", phase: 2, color_: .17, beat2: [DODGE(2.1, "LÁCH!"), KNOCK_UP, SLAM2] },
      { id: "b_spiral", phase: 3, color_: .19, beat2: [JUMP(1.9), SPRING(.4), CHARGE] },
    ],
  };
  const PHASES = [null, null, { id: "phase2", beat2: [{ enter: 4.4 }] }, { id: "phase3", beat2: [{ enter: 3.6 }, beat2("hold", "K", "THỨC TỈNH", .9, 0, 2.6, [], { cyl: 0, resume_: true, missed: 1.4 })] }];
  /* epilogue: each opponent has its own finisher and button sequence; on a miss, redo that same beat. Abyss Shell's visuals are in cinematics.js, the other seven in finishers.js.
     The final beat lasts over eight seconds: the deciding blow, what happens to the boss, then the scene closes. */
  const CK = (key, label, enter, lead, T, attack_ = [], o = {}) => beat2("tap", key, label, enter, lead, T, attack_, { repeatable: true, cyl: 8, missed: 1.4, ...o }), CHARGE2 = (enter, T, attack_ = []) => beat2("hold", "K", "", enter, 0, T, attack_, { repeatable: true, cyl: 8, missed: 1.5 }), ATTACKS = (key, thread, enter, T, attack_) => beat2("mash", key, "", enter, 0, T, attack_, { repeatable: true, cyl: 10, missed: 1.5, thread }), TOUCH_ = { contact: [[0, .14, .5]] };
  const FINALE = {
    // palm-to-palm duel
    crab: [CHARGE2(2.8, .7), { ...ATTACKS("L", "ĐẨY LÙI!", .9, 1.0, [[.1, 1, 2]]), beamFx: true }, CK("J", "KẾT LIỄU!", .7, 1.1, 5.4, [[.3, 1, 2], [2.0, 1, 2]])],
    // dragon ride: leap onto its back, hang on tight, claw down the spine, slam its head into the pond
    lanternDragon: [CK("L", "NHẢY LÊN LƯNG!", 2.6, 1.0, 1.3), ATTACKS("J", "BÁM CHẮC!", .9, .8, [[.1, 1, 1]]), CK("J", "CÀO DỌC LƯNG!", .7, .9, 2.3, [...rain(.25, 7, .2, .4), [1.9, 2, 2]]), CK("K", "NỆN XUỐNG!", .9, 1.0, 8.4, [[.3, 2, 2], [1.25, 3, 2], [3.3, 1, 2]], TOUCH_)],
    // hand-to-hand duel: parry, slip, parry, then exactly one strike in silence
    moonshade: [CK("J", "GẠT!", 2.0, .85, .75, [[.04, 1, 1]]), CK("L", "LÁCH!", .25, .75, .75), CK("J", "GẠT!", .25, .75, .95, [[.04, 1, 2]]), CK("J", "NHẤT TRẢM!", 2.0, 1.5, 8.4, [[.16, 3, 2], [2.7, 1, 2]])],
    // throw lotuses into its mouth until it swells, punch the belly, kick it flying like a deflating balloon
    toad: [CHARGE2(2.4, .5), CK("K", "NÉM VÀO MIỆNG!", .5, .9, 1.7, [[.55, 1, 1], [1.1, 1, 1]]), ATTACKS("J", "PHỒNG NỮA!", .7, .8, [[.1, 2, 2]]), CK("J", "ĐÁ BAY!", .8, 1.0, 8.4, [[.12, 3, 2], [3.3, 1, 2]], TOUCH_)],
    // chase across the water, kick it skyward, bounce off the two gate posts, shoot it through the Dragon Gate
    ly: [CK("L", "NÉ!", 2.4, 1.0, 1.1, [], { contact: [[.1, .5, .5]] }), CK("J", "ĐÁ HẤT!", .5, .9, 1.3, [[.1, 2, 2]]), CK("L", "BẬT CỘT!", .5, .9, 1.3), CK("J", "SÚT!", .5, 1.0, 8.4, [[.16, 3, 2], [.75, 2, 2], [2.9, 1, 2]], TOUCH_)],
    // drum duel: five strikes in one exact rhythm, then one really loud one
    puppet: [CK("J", "TÙNG!", 2.2, .85, .42, [[.03, 1, 1]]), ...[["L", "CẮC!"], ["J", "TÙNG!"], ["L", "CẮC!"], ["J", "TÙNG!"]].map(([k, c]) => CK(k, c, .12, .64, .42, [[.03, 1, 1]])), CK("K", "HỒI TRỐNG CUỐI!", .4, 1.0, 8.4, [[.3, 3, 2], [3.5, 1, 2]], { contact: [[0, .26, .5]] })],
    // sword grab: leap onto the flying blade, catch it, gather light, split the pond in two
    turtle: [CK("L", "NHẢY LÊN GƯƠM!", 2.4, 1.0, 1.5, [], { contact: [[.05, .4, .5]] }), CK("J", "BẮT GƯƠM!", .3, .9, 1.2, [[.1, 1, 1]]), CHARGE2(.8, .6), CK("J", "CHÉM ĐÔI MẶT HỒ!", .7, 1.0, 8.6, [[.34, 4, 2], [3.6, 1, 2]], { contact: [[0, .3, .5]] })],
    // climb on lanterns, curl into a whirlwind, then drill down from the moon
    moth: [CK("L", "BẬT LÊN!", 2.3, 1.0, .9), CK("J", "ĐẠP ĐÈN!", .2, .8, .9, [[.45, 1, 1]]), CK("J", "ĐẠP ĐÈN!", .15, .75, .9, [[.45, 1, 1]]), ATTACKS("L", "CUỐN LÊN!", .7, .8, [[.1, 2, 2]]), CK("K", "XUYÊN TÂM!", .8, 1.0, 8.4, [[.3, 3, 2], [2.6, 1, 2]], TOUCH_)],
  };
  const ACT_FINALES = Object.fromEntries(Object.entries(FINALE).map(([q, n]) => [q, { id: "finale", beat2: n }])), finaleCrab = foe => ACT_FINALES[foe], UPGRADE = n => n.attack_.reduce((x, d) => x + d[1], 0);
  const SCORE = { perfect: [1000, 1.12], great: [700, 1], good: [400, .86] }, TEXTS = { perfect: "HOÀN HẢO!", great: "TUYỆT!", good: "ĐƯỢC!" };

  /** Variable names Q, key, mode, lead, age, wait, u, pos, push, held, taps0 match Sim so the button drawing can be shared. */
  class Script {
    constructor(A) { this.A = A; this.L = A.qteCfg; this.count = { perfect: 0, great: 0, good: 0, miss: 0 }; this.streak = 0; this.n = 0; this.hoi = null; this.j = 0; this.period = "resting"; this.t = 0; this.T = 0; this.fast = 1; this.assemble = 0; this.skin = []; this.previous = ""; this.vertMap = 0; this.awakened = false; this.comboTotal = 0; this.clear(); }
    clear() { this.age = 0; this.wait = 0; this.held = false; this.push = false; this.u = 0; this.pos = .5; this.taps0 = 0; this.lead = 1; this.k = null; }
    get beat() { return this.hoi && this.hoi.beat2[this.j]; } get mode() { return this.period === "qte" ? "qte" : "perform"; } get Q() { return this.period === "qte" ? this.beat : null; } get key() { return this.period === "qte" ? this.k : null; }
    /** in the last beat of the epilogue */
    get isEnding() { return !!this.hoi && this.hoi.id === "finale" && this.j === this.hoi.beat2.length - 1; }
    get toBeat() { return this.wait > 0 ? -this.wait : this.lead - this.age; }
    /** how far the ring has closed */
    get a() { return this.period !== "qte" ? 1 : this.beat.type === "tap" ? clamp(this.age / this.lead) : this.beat.type === "hold" ? this.u : clamp(this.pos); }
    setPhase(period, T) { this.period = period; this.t = 0; this.T = T; this.vertMap++; }

    /* ---- pick the next act */
    choose() {
      const b = this.A.b, f = b.hp / b.max; if (b.phase < 3 && f < THRESHOLDS[b.phase]) { b.phase++; this.A.emit("phase", b.phase); return PHASES[b.phase]; } if (f <= EXHAUSTED + .001) return finaleCrab(this.A.foe);
      const D = ACTS[this.A.foe].filter(h => h.phase <= b.phase); let C = D.filter(h => !this.skin.includes(h.id)); if (!C.length) { this.skin = []; C = D.filter(h => h.id !== this.previous); } const p = Math.max(...C.map(h => h.phase)); C = C.filter(h => h.phase === p); return C[Math.floor(this.A.rnd() * C.length)];
    }
    enter(h, j = 0) { this.hoi = h; this.j = j; this.previous = h.id; if (h.phase) this.skin.push(h.id); this.clear(); this.fast = 1; this.assemble = 0; this.A.emit("hoi", h.id); this.setPhase("intro2", h.beat2[j].enter); }
    resume_() { if (this.wantsRage) { this.wantsRage = false; if (this.A.rageTier && this.A.b.hp > this.A.b.max * EXHAUSTED + 1) { this.period = "resting"; this.wrapLines2(); this.A.ultimate2(); return; } } this.enter(this.choose()); }
    /** move cat and boss to opposite sides before unleashing an ultimate */
    wrapLines2() { const { m, b, seg, foe } = this.A; Object.assign(m, { x: -6, y: -1, z: 0, a: Math.PI / 2 }); Object.assign(b, { x: 4, y: 0, z: foe === "lanternDragon" ? 2.8 : foe === "moth" ? 2.2 : 0, a: -Math.PI / 2, aimLow: -Math.PI / 2, supine: 0, vat: 0, rotate_: 0 }); seg.forEach((s, i) => Object.assign(s, { x: 5.4 + i, y: .6 * Math.sin(i * .7), z: 2.8 })); }
    /** jump to a given act (used for testing) */
    earned2(id, j = 0) { const h = [...ACTS[this.A.foe], PHASES[2], PHASES[3], finaleCrab(this.A.foe)].find(x => x.id === id); this.enter(h, j); }
    /** U: unleash the ultimate now if no attack is under way, otherwise wait for this act to end */
    rage() { if (!this.A.rageTier || !this.hoi || !this.hoi.phase) return; this.wantsRage = true; if (this.period === "intro2" || this.period === "qte") this.resume_(); }

    press(k) {
      if (this.period !== "qte") return; const q = this.beat, good = k === "*" || k === this.k;
      if (q.type === "mash") { if (!good) return; this.taps0++; if (this.push) this.pos = Math.min(1, this.pos + this.L.tap * (1 + .08 * Math.max(0, this.age - 6))); this.A.emit("tap", this.pos); return; }
      if (!good) { if (this.age > .4) this.miss("SAI NÚT!"); return; } if (q.type === "hold") { this.held = true; return; }
      const e = this.toBeat, a = Math.abs(e); if (a <= this.L.perfect) this.hit("perfect"); else if (a <= this.L.great) this.hit("great"); else if (e < 0 || e <= this.L.early) this.hit("good"); else if (this.age > .22) this.miss("SỚM QUÁ!");
    }
    release(k) { if (this.held && (k === "*" || k === "K")) this.held = false; }
    hit(g, text) {
      const A = this.A, q = this.beat; this.held = false; this.grade = g; this.count[g]++; this.streak++; A.score += Math.round(SCORE[g][0] * (1 + .1 * Math.min(10, this.streak - 1))); A.addRage({ perfect: 13, great: 10, good: 7 }[g]); if (g === "perfect" && q.test_) A.tally.perfectDodge++;
      this.tg = q.attack_ ? q.attack_.reduce((s, d) => s + d[1], 0) : 0; this.setPhase("isHit", q.T); A.emit("autoHit", { q, key: this.k, grade: g, text: text || TEXTS[g] }); if (this.hoi.id === "phase3") { this.awakened = true; A.emit("awakening"); }
    }
    miss(why) { const q = this.beat; this.held = false; this.count.miss++; this.streak = 0; this.setPhase("missed", q.missed); this.A.emit("autoMiss", { q, why }); }
    /** one hit on the boss */
    strike_([, w, upgrade_]) {
      const A = this.A, b = A.b, h = this.hoi, q = this.beat, groundZ = b.max * (b.phase < 3 ? THRESHOLDS[b.phase] - .03 : EXHAUSTED);      // don't let HP drop by more than one phase
      if (h.id === "finale") { const S = h.beat2.reduce((x, n) => x + UPGRADE(n), 0), skin = h.beat2.slice(0, this.j).reduce((x, n) => x + UPGRADE(n), 0) + q.attack_.reduce((x, d) => x + (d[0] <= this.t ? d[1] : 0), 0); b.hp = this.isEnding && this.t >= q.attack_[q.attack_.length - 1][0] ? 0 : b.max * EXHAUSTED * Math.max(.08, 1 - skin / S); }
      else { const S = h.beat2.reduce((s, n) => s + n.attack_.reduce((x, d) => x + d[1], 0), 0), dm = Math.round(A.baseHp * h.color_ * w / S * SCORE[this.grade][1] * (1 + (q.key === "K" ? .1 * A.upg.bell : .06 * A.upg.swipe)) * (this.awakened ? 1.06 : 1)); b.hp = Math.max(groundZ, b.hp - dm); this.comboTotal += dm; A.score += dm * 4; }
      A.chain++; A.comboStreakT = 9; A.best = Math.max(A.best, A.chain); A.tally.attack_++; this.assemble = [0, .07, .12][upgrade_]; A.emit("attack_", { upgrade_, n: A.chain, comboTotal: this.comboTotal });
    }
    rooster2() {
      const A = this.A, m = A.m, q = this.beat; if (!q.cyl) return; const v = Math.round(q.cyl * A.L.dmg); m.hp = Math.max(A.freeMode2 ? 1 : 0, m.hp - v); if (!A.freeMode2) A.tally.timesHit++; A.chain = 0; this.comboTotal = 0; this.assemble = .08; A.addRage(4); A.emit("rooster2", { dmg: v, src: this.hoi.id }); if (m.hp <= 0) { A.mode = "over"; A.time_ = 0; A.emit("over"); }
    }

    step(dt) {
      if (this.period === "resting") { this.resume_(); return; } const q = this.beat, S = Math.min(1.15, this.L.slow);
      if (this.assemble > 0) { this.assemble -= dt; this.fast = .05; } else { let k = 1; if (this.period === "qte") k = q.type === "tap" ? .3 : 1; else if (this.period === "isHit" && q.contact) for (const [a, b, c] of q.contact) if (this.t >= a && this.t < b) k = c; this.fast = this.fast < .06 ? k : this.fast + (k - this.fast) * Math.min(1, dt * 16); }
      const d = dt * this.fast, t0 = this.t;
      if (this.period === "intro2") { this.t += d; if (this.t >= this.T) { if (!q.type) this.expire(); else { this.clear(); this.lead = q.lead / S; this.k = this.L.shuffle && q.type === "tap" ? "JKL"[Math.floor(this.A.rnd() * 3)] : q.key; if (q.type === "mash") this.pos = .42; this.setPhase("qte", this.lead); this.n++; this.A.emit("prompt", { q, i: this.n }); } } return; }
      if (this.period === "qte") {
        this.t += dt; this.age += dt;
        if (q.type === "tap") { if (this.age > this.lead && (this.wait += dt) > this.L.grace) this.miss("CHẬM MẤT RỒI!"); }
        else if (q.type === "hold") { this.u = clamp(this.u + dt * (this.held ? 1 / 1.7 : -1 / 1.4)); if (this.u >= 1) this.hit("perfect", "ĐẦY SEN LỰC!"); else if (this.age > this.L.holdTime) this.miss("CHẬM MẤT RỒI!"); }
        else if (!this.push) { this.pos -= .55 * dt; if (this.age > .5) { this.push = true; this.pos = .24 + Math.min(.16, this.taps0 * .012); this.A.emit("danger"); } }
        else { this.pos -= this.L.drain * dt; if (this.pos >= .98) this.hit("perfect", "BỨT PHÁ!"); else if (this.pos <= .03) this.miss("BỊ ĐẨY LÙI!"); } return;
      }
      this.t += d; if (this.period === "isHit") { for (const x of q.attack_ || []) if (t0 < x[0] && this.t >= x[0]) this.strike_(x); } else if (t0 < q.missCost && this.t >= q.missCost) { this.rooster2(); if (this.A.mode !== "strike_") return; }
      if (this.t >= this.T) this.expire();
    }
    /** beat over: go to the next beat, retry, or switch acts */
    expire() {
      const q = this.beat, fail2 = this.period === "missed"; if (fail2 && q.repeatable) { this.clear(); this.setPhase("intro2", Math.min(.5, q.enter)); return; }
      if ((!fail2 || q.resume_) && this.j + 1 < this.hoi.beat2.length) { this.j++; this.clear(); this.setPhase("intro2", this.beat.enter); return; }
      if (this.hoi.id === "finale") { this.A.b.hp = 0; this.A.mode = "win"; this.A.emit("win"); return; } this.comboTotal = 0; this.A.chain = 0; this.resume_();
    }
    /** the cat gets up after losing */
    halt_() { this.clear(); this.period = "resting"; this.fast = 1; this.assemble = 0; this.wantsRage = false; this.comboTotal = 0; if (this.hoi && this.hoi.id === "finale") this.skin = []; }
    get rank() { const c = this.count, n = c.perfect + c.great + c.good; const x = c.miss / this.A.element_; if (this.A.tally.revived2) return "C"; return x === 0 && c.perfect >= .6 * n ? "S" : x <= 2 ? "A" : x <= 5 ? "B" : "C"; }
  }
  /* ---- zodiac chapter bosses: each autorun_scripts/<chapter>.js calls addFoe() for each of its opponents. How to write: autorun_scripts/README.md */
  const SCRIPTS = {}, moveKit = { J, K, L, rain, beat2, DODGE, JUMP, SPRING, DODGE_THROUGH, COMBO, KNOCK_UP, COUNTER, PARRY, CHAPTERS, SPIN, PUNCH, HOLD, SLASH, CHARGE, SLAM2, CK, CHARGE2, ATTACKS, TOUCH_ };
  function addFoe(foe, c) { SCRIPTS[foe] = c; ACTS[foe] = c.hoi; ACT_FINALES[foe] = { id: "finale", beat2: c.finale }; if (c.en) Object.assign((typeof module !== "undefined" ? require("./i18n.js") : root.HText).EN, c.en); }
  const api = { Script, ACTS, PHASES, ACT_FINALES, finaleCrab, WINDUP2, SCRIPTS, addFoe, ...moveKit }; if (typeof module !== "undefined") { module.exports = api; const fs = require("fs"), path = require("path"), D = path.join(__dirname, "autorun_scripts"); if (fs.existsSync(D)) for (const f of fs.readdirSync(D)) if (f.endsWith(".js")) require(path.join(D, f)); } else root.HAutorun = api;
})(typeof self !== "undefined" ? self : this);
