/* Free-movement match rules (never touches the screen, can be tested with node).
   Coordinates as in Blender: x, y is the lake surface, z points up; angle a = 0 faces -y. Time is in seconds. */
(function (root) {
  const { Script, finaleCrab, WINDUP2 } = typeof module !== "undefined" ? require("./autorun.js") : root.HAutorun, ANCHORS = typeof module !== "undefined" ? require("./moonshade.js") : root.HMoonshade, ACTS = typeof module !== "undefined" ? require("./spirits.js") : root.HSpirits, { ROLES } = typeof module !== "undefined" ? require("./characters.js") : root.HCharacters;
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot;
  const wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y);
  const turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const ARENA_R = 21, CS = 1.15, NSEG = 11, SEG_GAP = 1.0;
  // dmg: how hard the monster hits; beat2: warning time; color_: monster HP; resting: rest between two attacks
  const INK = { goat2: { name_: "Dễ", dmg: .55, beat2: 1.3, color_: .8, resting: 1.45 }, regular: { name_: "Thường", dmg: 1, beat2: 1, color_: 1, resting: 1 }, hard: { name_: "Khó", dmg: 1.5, beat2: .82, color_: 1.2, resting: .62 } };
  const FOES = { crab: { name_: "Giáp Uyên", hp: 5200 }, lanternDragon: { name_: "Đăng Long", hp: 3300 }, moonshade: { name_: "Nguyệt Ảnh", hp: 4200, rooster2: { goat2: 1.2, regular: 1.45, hard: .85 }, sideSign: 1.15 }, ...ACTS.DS }, THRESHOLDS = [0, .68, .44], EXHAUSTED = .2;      // THRESHOLDS: HP fraction at which phases 2 and 3 start; rooster2, haste, sideSign: each one's own damage multiplier by difficulty, rest and toughness
  const CLAW = ROLES.cat2.high_;      // fourth move: moon slash, only after a perfect dodge; fifth: dash claw, press claw right after dodging. Other characters have their own table in characters.js
  // chained dodges: from the third on you're winded, only slip through for an instant and wait long for the next. Stop dodging for chain2 seconds, or land a perfect dodge, to recover
  const DODGE_REGEN = { chain2: .9, autoPlay: 2, iv: .12, slot_: .35 }, REVIVE = { hard: 1 }, LI = .25, MOVES = 1;      // REVIVE: number of revives in one match; unlisted means unlimited
  const CRAWL = { slot_: .12, v: 38, dmg: 20, earned2: 28, r: 3.4 };      // dive: the fourth claw in mid-air, plunging down and raising a water ring
  // style: the more varied the attacks the higher the rank; repeating one move earns almost nothing
  const ROW = ["D", "C", "B", "A", "S", "SS", "SSS"], STYLE_POINTS = { high_: .12, high_3: .26, airTime: .22, dash2: .42, dive: .80, slam: .22, takeOff: .42, lotusPower: .05, bell: .48, reflect_: .38, counterHit2: .95, perfectDodge: .60, snow: 1.2, returnShot1: .45, returnShot2: .60, returnShot3: .75, returnShot4: .90 }, REPEAT_SCALE = [1, .55, .28, .10];
  const PURPLE = { bash: 1, sweep: 1, charge: 1, swipe: 1 }, PARRY_WINDOW = .19, COUNTER_WINDOW = 2.6;      // melee attacks that can be countered, and the counter window (seconds) from the start of the first swing
  /* Three-level ultimate, one level per full rage bar: 1 lotus palm, 2 ten thousand slashes, 3 the star seed falling from the sky.
     T: length of the whole scene; h0: when the first hit lands; n, hooks: number of hits and spacing; no: when it bursts; dmg, isEnding: HP fraction per hit and for the finisher; slot_: boss stun afterwards.
     Higher levels pay more than stacked lower ones (8%, 17%, 29% HP) to reward saving up. Level 3: jump, slam are when it leaps into the sky and when it dives */
  const DIVE_HEIGHT = 100, ULTIMATE = [null, { T: 2.9, h0: .95, n: 10, hooks: .09, rage: 2.0, dmg: .0045, isEnding: .035, slot_: 1 }, { T: 3.6, h0: 1.05, n: 9, hooks: .125, rage: 2.8, dmg: .01, isEnding: .08, slot_: 1.5 }, { T: 6.7, h0: 2.75, n: 12, hooks: .09, rage: 4.55, dmg: .01, isEnding: .17, slot_: 2.4, jump: 1.05, slam: 4 }];
  /* Ranking on three counts, each 0 to 3 points (C B A S). STANDARD: [boss HP knocked off per second that counts as moderately fast, average style that counts as good], measured per boss since each leaves openings differently */
  const STANDARD = { moonshade: [110, 2.3], moth: [130, 2.6], toad: [118, 2.6], crab: [160, 3.2], ly: [97, 2], puppet: [105, 2], lanternDragon: [96, 2.7], turtle: [135, 2.2], shard: [24, 1], pants: [110, 2.4], ledger: [125, 3.1] }, RANK_TEMPO = { goat2: .9, regular: 1, hard: 1.12 };
  const DODGE_TIER = [1, 3, 6], TIER_FAST = [1.18, .92, .68], PEACE_STEPS = [1, .62, .36], TONE = [8, 5, 3], RANK_LETTERS = "SABC";
  { const ZODIAC_FOES = ACTS.ZODIAC.FOES; for (const q in ZODIAC_FOES) STANDARD[q] = ZODIAC_FOES[q].precise || [115, 2.2]; }
  class Arena {
    constructor(foe, level, qteLevel, emit = () => {}, rnd = Math.random, auto = false, upg = {}, tally = null, o = {}) { /* o.tap: Practice Room { don, phase, speed_ }, cat can't go down, boss never exhausts; o.lock_: moves not yet unlocked in Journey; o.cap: highest ultimate level; o.armor: blocks the first hit; o.so: { color_, dmg } boss multipliers; o.ko: knockout ends it, no finale; o.talisman: equipped charm (talismans.js); o.role_: which character the player plays (characters.js) */
      this.o = o; this.role_ = o.role_ || (ACTS.DS[foe] || {}).role_ || "cat2"; this.V = ROLES[this.role_]; this.solve = !!o.solve; /* chapter cleared: that zodiac animal's curse no longer applies */ this.tap = o.tap || null; this.talisman = new Set(auto ? [] : o.talisman || []); this.lock_ = new Set(o.lock_ || []); this.maxLevel = o.cap ?? 3; this.endless = tally; this.ph = tally ? tally.blessing : {}; this.D = ACTS.DS[foe] || null; /* the five bosses' own rules in spirits.js */ this.drained = tally && !tally.bossFight || this.tap || o.ko ? 0 : EXHAUSTED; this.upg = { color_: 0, swipe: 0, bell: 0, rage: 0, dodge: 0, whirl: 0, ...upg }; this.emit = emit; this.rnd = rnd; this.start(foe, level, qteLevel); this.autoPlay = auto ? new Script(this) : null; }
    start(foe, level, qteLevel) {
      this.foe = foe; this.levelId = level; this.L = INK[level]; if (this.endless) { const L = this.L, s = this.endless.ledger; this.L = { ...L, dmg: L.dmg * s.dmg, beat2: L.beat2 * s.beat2, color_: L.color_ * s.color_, resting: L.resting * s.resting }; } if (this.o.ledger) this.L = { ...this.L, dmg: this.L.dmg * (this.o.ledger.dmg || 1), color_: this.L.color_ * (this.o.ledger.color_ || 1) }; this.rooster2 = (FOES[foe].rooster2 || {})[level] || 1; if (FOES[foe].haste) this.L = { ...this.L, resting: this.L.resting * FOES[foe].haste }; this.qteCfg = qteLevel; this.t = 0; this.mode = "enter"; this.time_ = 0; this.score = 0; this.chain = 0; this.comboStreakT = 0; this.best = 0; this.stop = 0; this.slow = 0; this.h = []; this.p = []; this.hoa = []; this.buf = null; this.tc = null; this.freeMode2 = false; this.hideAll2 = false; this.element_ = 1; this.pd = 0; this.blessT = 0; this.near_ = []; this.timers = []; this.hitCount2 = 0; this.starT = 3;
      this.tally = { timesHit: 0, perfectDodge: 0, attack_: 0, reflect_: 0, stun: 0, revived2: 0, counterHit2: 0, snow: 0, snow3: 0, dash2: 0, slam: 0, pd: 0, tg: 0, freeMode: 0, formSum: 0, precise: 0 }; /* for ranking (see rankRows). tg: fighting seconds on the boss's clock; precise: how many seconds it should have taken; formSum / freeMode: average style relative to that boss's standard */ this.id = 0; const color_ = 100 + 12 * this.upg.color_ - (this.talisman.has("branch") ? 20 : 0);
      this.m = { x: 0, y: -12, z: 0, vx: 0, vy: 0, vz: 0, a: Math.PI, st: "walk", t: 0, d: 0, combo: -1, comboT: 0, jump: 0, iv: 0, hp: color_, max: color_, rage: 0, counterDodge: 0, flawless: false, lotusPower: 30, hold2: 0, charging: false, cdShot: 0, cdDodge: 0, spd: 0, tgt: null, kickedUp: false, airTime: 0, dodgeTime: 9, dodgeFlash: 0, cdDash: 0, parryT: 0, gam: 0, armor: !!this.ph.armor, armorT: 0, armorBuff: !!this.o.armor, shieldLeft: 0 }; if (this.endless && this.endless.tier2 > 1) this.time_ = 1.1;
      const hp = Math.round(FOES[foe].hp * this.L.color_); this.baseHp = FOES[foe].hp; const ch = STANDARD[foe], light = 1 - .06 * this.lock_.size - .07 * (3 - this.maxLevel); this.cStyle = ch[1] * light; this.tally.precise = hp * (1 - this.drained) / (ch[0] * light * (RANK_TEMPO[level] || 1)); /* light: grade more gently while Journey still lacks moves */
      this.b = { x: 0, y: foe === "crab" ? 5 : 11, z: foe === "crab" ? -7 : 9, a: 0, st: "enter", t: 0, T: 0, hp, max: hp, poise: 0, stunCount: 0, phase: 1, camDef: 0, last: "", s: 1, aimLow: 0, hz: 0, open: 0, n: 0, tx: 0, rat3: 0, hoop: 1, th: Math.PI / 2, wf: 0, burn: 0, runT: 0, ice: 0 };
      this.seg = Array.from({ length: NSEG + 1 }, (_, i) => ({ x: 0, y: 11 + (i + 1) * SEG_GAP, z: 9 })); this.shadow_ = []; if (foe === "moonshade") ANCHORS.rooster2(this); if (this.D) ACTS.rooster2(this); if (this.V.rooster2) this.V.rooster2(this, this.m);
    }
    get bossHp() { return this.b.hp / this.b.max; }
    get wavePh() { return this.mode === "strike_"; }

    /* ---- controls */
    press(k) {
      if (this.autoPlay && this.mode === "enter" && this.time_ > .8) { this.time_ = Math.max(this.time_, WINDUP2 - .7); return; } if (this.mode === "enter" && !this.autoPlay && this.time_ > .9) { this.time_ = 3.21; return; } if (this.mode !== "strike_") return; if (this.autoPlay) { if (k === "U") this.autoPlay.rage(); else this.autoPlay.press(k); return; } if (k === "U") { if (!(this.V.u && this.V.u(this, this.m))) this.ultimate2(); return; }
      if (k === "K" && this.talisman.has("chainShot")) { this.buf = { k, t: .2 }; return; } if (k === "K") { this.m.charging = true; this.m.hold2 = 0; return; } this.buf = { k, t: .2 };
    }
    release(k) { if (this.autoPlay) { this.autoPlay.release(k); return; } if (k === "K" && this.m.charging) { this.m.charging = false; if (this.mode === "strike_") this.buf = { k: this.m.hold2 >= this.fullHold && this.m.lotusPower >= this.lotusCost ? "K2" : "K", t: .2 }; this.m.prevHold = this.m.hold2; this.m.hold2 = 0; } }

    /* ---- targets that can be hit */
    parts() {
      const b = this.b; if (this.D) return this.D.parts(this);
      if (this.foe === "crab") {
        const [fx, fy] = dir(b.a), P = [{ x: b.x, y: b.y, z: b.z + 2.5 * CS, r: 3.1 * CS, m: 1, k: "torso" }, { x: b.x + fx * 2.9 * CS, y: b.y + fy * 2.9 * CS, z: b.z + 1.95 * CS, r: .85 * CS, m: b.st === "stun" ? 1.7 : 1.25, k: "lines" }];
        if (b.finale) P.push({ x: b.tx, y: b.rat3, z: .7, r: 1.5, m: 1.35, k: "pincer" }); return P;
      }
      if (this.foe === "moonshade") return b.hide ? [] : [{ x: b.x, y: b.y, z: b.z + ANCHORS.CHARCOAL, r: 1.0, m: b.st === "stun" ? 1.6 : b.st === "tired" || b.st === "dazed" ? 1.35 : 1, k: "cat2" }];
      const gust = b.st === "stun" ? 1.6 : b.st === "tired" ? 1.4 : 1.2;
      const P = [{ x: b.x, y: b.y, z: b.z, r: 1.35, m: gust, k: "rooster2" }, ...this.seg.slice(0, NSEG).map((s, i) => ({ x: s.x, y: s.y, z: s.z, r: .85, m: .8, k: "torso", i }))]; return b.st === "bind_" ? P.filter(q => q.z > -.5) : P;      // submerged segments can't be hit
    }
    near(max) { let best = null, bd = max; const m = this.m; for (const q of this.parts()) { const d = hyp(q.x - m.x, q.y - m.y, q.z - m.z - .6) - q.r - (q.m > 1.1 ? .8 : 0); if (d < bd) { bd = d; best = q; } } return best && { ...best, d: hyp(best.x - m.x, best.y - m.y, best.z - m.z - .6) - best.r }; }
    get focus() { const b = this.b; if (this.D) return this.D.focus(this); return this.foe === "crab" ? { x: b.x, y: b.y, z: Math.max(0, b.z) + 2.6 } : { x: b.x, y: b.y, z: Math.max(.3, b.z + (this.foe === "moonshade" ? ANCHORS.CHARCOAL : 0)) }; }

    /* ---- lotus boons (Endless Night only) */
    blessing(id) { const n = this.ph[id]; return n ? this.endless.ledger_(id, n) : 0; }
    get lotusCost() { return [35, 30, 27, 24][this.ph.bell || 0]; }
    /** how long to hold K for the palm strike */
    get fullHold() { return this.talisman.has("lotusPower") ? .75 : .55; }
    get counterWin() { return PARRY_WINDOW + (this.ph.mirror ? .07 : 0) + (this.talisman.has("mirror") ? .05 : 0); }
    /** multiplier for every attack: all-in, long tail, frozen boss */
    get dmgMul() { const m = this.m, n = this.talisman.has("backdrop") && !this.autoPlay ? 1.5 : 1; return this.endless ? n * (1 + (m.hp < .4 * m.max ? this.blessing("reckless") / 100 : 0)) * (1 + Math.min(5, Math.floor(this.chain / 10)) * this.blessing("tail2") / 100) * (this.b.ice > 0 ? 1.25 : 1) : n; }
    /** side damage (fire, lightning, shadow cat, lotus seeds): adds no combo, triggers no other boons */
    bonus(dmg, k, x, y, z, o = {}) {
      const b = this.b; if (this.mode !== "strike_" || this.autoPlay || b.st === "enter") return; dmg = Math.round(dmg * this.dmgMul * (.92 + .16 * this.rnd())); b.hp = Math.max(b.max * this.drained, b.hp - dmg); this.score += Math.round(dmg * 6 * this.accept_); if (o.poise && b.st !== "stun") b.poise += o.poise;
      this.emit("bonus", { k, dmg, x, y, z, rage: !!o.rage }); this.checkBoss();
    }
    /** burning or frozen boss, timed attacks, regrowing shield, the curse's star rain */
    stepBlessing(dt, bd) {
      const m = this.m, b = this.b; if (this.timers.length) { const H = this.timers; this.timers = []; for (const h of H) if ((h.t -= dt) > 0) this.timers.push(h); else if (this.mode === "strike_") h.f(); if (this.mode !== "strike_") return; }
      if (b.burn > 0) { b.burn -= dt; if ((b.runT -= dt) <= 0) { b.runT = .5; const f = this.focus; this.bonus(this.blessing("fire2") * .5, "fire2", f.x, f.y, f.z); if (this.mode !== "strike_") return; } }
      if (this.ph.armor && !m.armor && (m.armorT -= dt) <= 0) { m.armor = true; this.emit("armorBack"); }
      if (this.vow("star2") && (this.starT -= bd) <= 0) { this.starT = 2.4; const n = 2; for (let i = 0; i < n; i++) { const a = this.rnd() * TAU, r = i ? 2 + this.rnd() * 6 : 0, x = m.x + m.vx * .4 + Math.cos(a) * r, y = m.y + m.vy * .4 + Math.sin(a) * r, l = Math.max(1, hyp(x, y) / ARENA_R); this.warn(x / l, y / l, 1.9, 1.3, 10, "star2", 0, 3); } }
    }
    vow(id) { return !!this.endless && this.endless.vow.some(x => x.id === id); }
    zap(x, y, z) { let d = this.blessing("set"); const rage = this.ph.firestorm && this.b.burn > 0; if (rage) d *= 2; this.bonus(d, "set", x, y, z, { rage, poise: 3 }); }

    /* ---- style */
    get styleIdx() { return Math.min(6, Math.floor(this.pd)); } get accept_() { return 1 + .25 * this.styleIdx; }
    momentum_(k) {
      if (this.autoPlay) return; const g = this.near_, n = g.filter(x => x === k).length, c = this.styleIdx; g.push(k); if (g.length > 6) g.shift(); this.pd = Math.min(7, this.pd + STYLE_POINTS[k] * REPEAT_SCALE[Math.min(3, n)]); this.blessT = 1.6; const i = this.styleIdx; this.tally.pd = Math.max(this.tally.pd, i); if (i > c) this.emit("momentum_2", i);
    }

    /* ---- damage */
    hurtBoss(dmg, poise, x, y, z, o = {}) {
      const b = this.b; if ((this.mode !== "strike_" && !o.snow) || b.st === "enter") return; if (this.foe === "moonshade" || (this.D && this.D.isHit && !o.snow)) { dmg = this.D ? this.D.isHit(this, dmg, o, x, y) : ANCHORS.isHit(this, dmg, o); if (dmg === false) return; } const F = b.max * this.drained, cm = !o.snow && this.ph.mat && this.rnd() * 100 < this.blessing("mat"); if (!o.snow) dmg *= this.dmgMul * (cm ? 2 : 1); dmg = Math.round(dmg * (.92 + .16 * this.rnd())); b.hp = Math.max(F, b.hp - dmg); this.chain++; this.comboStreakT = 2.4; this.best = Math.max(this.best, this.chain); this.tally.attack_++;
      this.score += Math.round(dmg * 10 * (1 + Math.min(1, this.chain / 30)) * this.accept_); this.m.lotusPower = Math.min(100, this.m.lotusPower + (o.lotusPower || 0)); if (b.st !== "stun") b.poise += poise * (b.st === "tired" || b.finale ? 1.3 : 1); if (!o.snow) this.addRage(dmg * .062);
      this.emit("isHit", { x, y, z, dmg, upgrade_: !!o.upgrade_, branch: !!o.branch || !!cm, cm: !!cm, k: o.k });
      if (o.snow) return; this.momentum_(o.kind_ || o.k || "high_");
      if (this.endless && !this.autoPlay) {      // boons that proc on each hit
        const m = this.m, n = ++this.hitCount2, kh = this.blessing("thirst"); if (kh && n % kh === 0 && m.hp < m.max) { m.hp++; this.emit("thirst"); } if (cm && this.ph.awakened) this.addRage(this.blessing("awakened")); if (o.swipe && this.ph.fire2) { if (b.burn <= 0) b.runT = .5; b.burn = 4; }
        if (this.ph.set && n % 5 === 0) this.timers.push({ t: .06, f: () => { const f = this.focus; this.zap(f.x, f.y, f.z); } });
      }
      if (this.D && this.D.sync) this.D.sync(this); this.checkBoss();
    }
    addRage(v) { const m = this.m, c = m.rage; m.rage = Math.min(this.maxLevel * DIVE_HEIGHT, m.rage + v * (this.autoPlay ? 2.3 : 1.8) * (1 + .12 * this.upg.rage) * (1 + this.blessing("surge") / 100) * (this.pd >= 4 ? 1.25 : 1)); const n = this.rageTier; if (n > Math.floor(c / DIVE_HEIGHT)) this.emit("fullRage2", n); }
    /** usable ultimate level: number of full rage bars, 0 to 3 */
    get rageTier() { return Math.min(3, Math.floor(this.m.rage / DIVE_HEIGHT + 1e-9)); }
    /** how full the stun bar must get: the boss toughens after each stun, so button mashing can't lock it all match */
    get staggerMax() { return 100 * (FOES[this.foe].sideSign || 1) * (1 + LI * this.b.stunCount); }
    /** after each hit: exhaustion, stun or phase change */
    checkBoss() {
      const b = this.b; if (this.autoPlay) return; if (this.tap) b.hp = Math.max(b.hp, b.max * .3); else if (b.hp <= b.max * this.drained) { this.finish(); return; }
      if (b.poise >= this.staggerMax && b.st !== "stun" && b.st !== "soar") { b.poise = 0; b.stunCount++; this.tally.stun++; this.set("stun", 3.6); b.finale = false; this.h = this.h.filter(h => h.k === "hoop" && !h.by); this.emit("stun"); if (this.tally.stun % 2) this.bloom2(); }
      else if (!this.tap && b.phase < 3 && b.hp < b.max * THRESHOLDS[b.phase] && b.st !== "stun" && b.st !== "soar") { b.phase++; b.finale = false; this.h = this.h.filter(h => !h.by); this.set("gam", b.phase === 3 ? 1.9 : 1.6); this.m.iv = Math.max(this.m.iv, 1.5); this.emit("phase", b.phase); this.bloom2(); }
    }
    hurtCat(dmg, x, y, src) {
      const m = this.m; if (this.mode !== "strike_") return false;
      if (PURPLE[src] && this.isParrying) { this.counterHit(x, y, src); return true; }
      if (m.iv > 0) { if (m.dodgeTime < this.V.dodge.iv * .8 && !m.precise) { m.precise = true; m.dodgeFlash = -1; this.slow = this.talisman.has("mirror") ? 0 : 1.0; this.tally.perfectDodge++; m.counterDodge = this.lock_.has("dive") ? 0 : 1.4; m.shieldLeft = this.talisman.has("moonPin") ? 1 : 0; m.lotusPower = Math.min(100, m.lotusPower + 22); this.addRage(12); this.score += 500; this.momentum_("perfectDodge"); const bg = this.blessing("ice"); if (bg) { this.b.ice = bg; this.emit("ice", bg); } this.emit("perfectDodge"); } return false; }
      if (this.V.takeHit) { const r = this.V.takeHit(this, dmg, x, y, src); if (typeof r === "boolean") return r; if (r >= 0) dmg = r; }
      if (m.armorBuff) { m.armorBuff = false; m.iv = .9; this.stop = .08; this.emit("armorBreak", 1); return true; }
      if (m.armor && this.ph.armor) { m.armor = false; m.armorT = this.blessing("armor"); m.iv = .9; this.stop = .08; this.emit("armorBreak"); return true; }
      dmg = Math.round(dmg * this.L.dmg * this.rooster2 * (this.talisman.has("backdrop") && !this.autoPlay ? 1.5 : 1)); m.hp = Math.max(this.tap ? 1 : 0, m.hp - dmg); this.tally.timesHit++; this.chain = 0; this.pd = Math.max(0, this.pd - 1.6); this.near_ = []; const d = hyp(m.x - x, m.y - y) || 1; m.vx = (m.x - x) / d * 11; m.vy = (m.y - y) / d * 11; m.vz = 6; m.z = Math.max(m.z, .02); m.st = "rooster2"; m.t = 0; m.d = .5; m.iv = 1.15; m.charging = false; m.hold2 = 0; m.counterDodge = 0; this.addRage(5); this.stop = .08; this.emit("rooster2", { dmg, src });
      if (m.hp <= 0) { this.timers = []; this.pd = 0; this.mode = "over"; this.time_ = 0; this.emit("over"); } return true;
    }
    /** first claw of a chain, just swung: a counter is possible. When mashing, later swings can't counter. */
    get isParrying() { const m = this.m; return m.st === "high_" && m.flawless && m.t < this.counterWin && !this.lock_.has("counterHit2"); }
    counterHit(x, y, src) {
      const m = this.m, b = this.b; m.flawless = false; m.iv = .7; this.slow = .75; this.stop = .11; this.tally.counterHit2++; this.score += 800; m.lotusPower = Math.min(100, m.lotusPower + 18); this.addRage(16); this.emit("counterHit2", { x: lerp(m.x, x, .3), y: lerp(m.y, y, .3), z: m.z + 1.1, src });
      if (src === "charge") b.len = 0; if (this.foe === "lanternDragon" && src === "sweep") { b.make = null; this.set("tired", 1.7); } const f = this.focus; if (this.foe === "moonshade") ANCHORS.countered(this); else if (this.D) ACTS.countered(this); this.hurtBoss(38 * (this.talisman.has("mirror") ? 2 : 1) * (1 + .06 * this.upg.swipe) * (1 + this.blessing("mirror") / 100), 42, f.x, f.y, f.z, { upgrade_: true, k: "counterHit2", lotusPower: 0 });
    }
    /** healing lotuses bloom on the lake, free-movement mode only */
    bloom2() { if (this.hoa.length > 1 || this.vow("drought") || this.talisman.has("branch")) return; const a = this.rnd() * TAU, r = 5 + this.rnd() * 9, h = { id: ++this.id, x: Math.cos(a) * r, y: Math.sin(a) * r, t: 0, L: 15 }; this.hoa.push(h); this.emit("bloom", h); }
    stepHoa(dt) { const m = this.m; for (const h of this.hoa) { h.t += dt; if (h.t > .5 && m.z < 2 && hyp(m.x - h.x, m.y - h.y) < 1.5) { h.L = 0; const v = 20 + 6 * this.upg.whirl; m.hp = Math.min(m.max, m.hp + v); this.emit("heal", { x: h.x, y: h.y, v }); } } this.hoa = this.hoa.filter(h => h.t < h.L); }

    /* ---- ultimate: time stops, the cat slashes nine times and the star lotus bursts */
    ultimate2() {
      const m = this.m, b = this.b, cap = this.rageTier; if (this.mode !== "strike_" || !cap || m.hp <= 0) return; if (this.autoPlay) this.autoPlay.halt_(); m.rage -= cap * DIVE_HEIGHT; m.charging = false; m.hold2 = 0; m.vx = m.vy = m.vz = 0; m.z = 0; m.jump = 0; m.st = "snow"; m.t = 0; m.d = ULTIMATE[cap].h0; m.iv = 9; this.buf = null; this.h = []; this.p = []; this.slow = this.stop = 0;
      if (this.foe === "crab" || (this.D && !this.D.soar)) b.z = 0; b.vx = b.vy = b.vz = 0; b.finale = false; b.make = null; b.poise = 0; this.set("stun", 99); this.mode = "snow"; this.time_ = 0; this.tally.snow++; if (cap === 3) this.tally.snow3++; this.momentum_("snow"); this.timers = []; b.ice = 0; const f = this.focus, R = this.D ? this.D.R : this.foe === "crab" ? 8.6 : this.foe === "moonshade" ? 5.4 : 6.6, g = Math.atan2(m.y - f.y, m.x - f.x);
      if (hyp(m.x - f.x, m.y - f.y) < R) for (let i = 0; i < 24; i++) { const a = g + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R; if (hyp(x, y) < ARENA_R - 1) { m.x = x; m.y = y; break; } }      // step back a bit so the boss doesn't block the close-up camera on the cat's face
      m.a = ang(f.x - m.x, f.y - m.y); if (this.foe !== "lanternDragon") b.a = b.aimLow = m.a + Math.PI; if (this.foe === "moonshade") { b.vx = b.vy = b.vz = 0; b.backdrop = false; b.hide = 0; this.shadow_ = []; } this.tc = { cap, n: 0, rage: false, a: Math.atan2(m.y - f.y, m.x - f.x), x: m.x, y: m.y }; this.emit("snow", cap);
    }
    stepTuyet(dt) {
      const m = this.m, b = this.b, k = this.tc, C = ULTIMATE[k.cap], crab = this.foe === "crab" || (this.D && this.D.co === 2); m.t += dt; m.iv = 9; this.stepBoss(dt); const f = this.focus;
      while (k.n < C.n && this.time_ >= C.h0 + C.hooks * k.n) {
        k.n++; if (k.cap === 2 && this.role_ === "cat2") this.slashAround(k, f, crab);
        this.hurtBoss(b.max * C.dmg, 0, f.x + (this.rnd() - .5) * 2, f.y + (this.rnd() - .5) * 2, f.z + (this.rnd() - .5) * 1.6, { snow: true, k: "snow" });
      }
      if (k.cap === 3 && !k.rage) {      // leap into the sky, hang there, then dive straight onto the boss's head
        const u = this.time_, w = clamp((u - C.slam) / (C.rage - C.slam)); m.z = u < C.slam ? 11 * (1 - (1 - clamp((u - C.jump) / .55)) ** 2) : lerp(11, f.z + .6, w * w); const l = Math.max(1, hyp(f.x, f.y) / (ARENA_R - .5)); m.x = lerp(k.x, f.x / l, w); m.y = lerp(k.y, f.y / l, w);
      }
      if (k.cap === 2 ? k.n >= C.n && !k.far_ && this.time_ > C.h0 + C.hooks * C.n + .1 : k.cap === 3 && !k.far_ && this.time_ > C.rage + .5) { k.far_ = true; const R = crab ? 8.5 : 6.5, x = f.x + Math.cos(k.a) * R, y = f.y + Math.sin(k.a) * R, l = Math.max(1, hyp(x, y) / (ARENA_R - .5)); m.x = x / l; m.y = y / l; m.z = 0; m.a = ang(m.x - f.x, m.y - f.y); m.st = "walk"; m.t = 0; m.spd = m.vx = m.vy = m.vz = 0; this.emit("ultFar"); }
      if (!k.rage && this.time_ >= C.rage) { k.rage = true; this.emit("ultBurst", f); this.hurtBoss(b.max * C.isEnding, 0, f.x, f.y, f.z + 1, { snow: true, upgrade_: true, branch: true, k: "snow" }); }
      if (this.time_ >= C.T) { this.mode = "strike_"; this.tc = null; m.st = "walk"; m.t = 0; m.iv = 1; m.combo = -1; m.a = ang(f.x - m.x, f.y - m.y); this.set("stun", C.slot_); this.emit("ultimateDone"); const c = b.st; b.st = "resting"; this.checkBoss(); if (b.st === "resting") b.st = c; }
    }
    /** level 2: on each slash the cat appears on a different side of the boss */
    slashAround(k, f, crab) { const m = this.m, i = k.n - 1, a = k.a + i * 2.4, R = crab ? 4.4 : 2.4, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R, l = Math.max(1, hyp(x, y) / ARENA_R); m.x = x / l; m.y = y / l; m.z = Math.max(0, f.z - 1.4 + 1.1 * (i % 3)); m.a = ang(f.x - m.x, f.y - m.y); m.st = "high_"; m.t = 0; m.combo = i % 3; m.d = .3; }
    /** revives remaining: on Hard only once per match */
    get revivesLeft() { const n = REVIVE[this.levelId]; return n == null ? Infinity : Math.max(0, n - this.tally.revived2); }
    revive() { const m = this.m; m.hp = 60; m.iv = 2.5; m.st = "walk"; m.t = 0; this.h = []; this.p = this.p.filter(p => p.k === "lotusPower"); this.mode = "strike_"; this.score = Math.floor(this.score / 2); this.tally.revived2++; this.hoa = []; this.b.finale = false; if (this.foe === "crab" || (this.D && !this.D.soar)) this.b.z = 0; this.set("resting", 1.6); this.buf = null; if (this.autoPlay) this.autoPlay.halt_(); }
    finish() {
      this.h = []; this.p = []; this.hoa = []; this.b.finale = false; this.slow = 0; this.m.charging = false; this.buf = null; this.timers = []; this.b.burn = this.b.ice = 0; this.hideAll2 = this.drained === 0; this.emit("drained");
      this.mode = "drained"; this.time_ = 0; this.set("stun", 99);
    }
    /** Boss Rush: enter the next match with the previous one's HP, rage, score and stats; rest to recover some HP. he: how many normal matches the run equals, for ranking; hoi: HP fraction restored */
    say(prev2, element_ = 1.8, hoi = .4) { const m = this.m, o = prev2.m; m.hp = Math.min(m.max, Math.round(Math.max(0, o.hp) + hoi * m.max)); m.rage = o.rage; m.lotusPower = Math.max(30, o.lotusPower); this.score = prev2.score; this.best = prev2.best; this.t = prev2.t; this.tally = { ...prev2.tally, precise: prev2.tally.precise + this.tally.precise }; this.element_ = element_; if (this.autoPlay && prev2.autoPlay) this.autoPlay.count = { ...prev2.autoPlay.count }; }
    /** Endless Night: go to the next floor, keeping HP, rage, score and style; hoi: HP fraction restored */
    chainNight(prev2, hoi) { const m = this.m, o = prev2.m; m.hp = Math.min(m.max, Math.round(Math.max(1, o.hp) + hoi * m.max)); m.rage = o.rage; m.lotusPower = Math.max(30, o.lotusPower); this.score = prev2.score; this.best = prev2.best; this.t = prev2.t; this.tally = { ...prev2.tally }; this.pd = prev2.pd * .6; this.hitCount2 = prev2.hitCount2; }
    /** free match: when the boss is exhausted, switch to the scripted finale (autorun.js, cinematics.js), like auto mode */
    finaleAct() { const m = this.m; this.freeMode2 = true; this.autoPlay = new Script(this); this.mode = "strike_"; this.time_ = 0; Object.assign(m, { st: "walk", t: 0, vx: 0, vy: 0, vz: 0, z: 0, iv: 0, tgt: null }); this.shadow_ = []; if (this.D) ACTS.clear_(this); this.autoPlay.enter(finaleCrab(this.foe)); this.emit("finale"); }
    set(st, T = 0) { const b = this.b; b.st = st; b.t = 0; b.T = T; b.s = 1; b.n = 0; b.fired = false; if (this.D) ACTS.dual2(this, st); this.emit("foe", st); }

    /** Practice Room: HP, lotus and rage refill, the boss stays in the chosen phase and attack */
    stepPractice(dt) { const m = this.m, b = this.b; b.phase = this.tap.phase || 1; if (m.iv <= 0) m.hp = Math.min(m.max, m.hp + 14 * dt); m.lotusPower = Math.min(100, m.lotusPower + 16 * dt); if (m.rage < 300) this.addRage(14 * dt); if (this.comboStreakT <= 0) b.hp = Math.min(b.max, b.hp + b.max * .4 * dt); if (this.tap.attack_ === "still" && b.st === "resting") b.t = 0; }
    step(dt, inp = { x: 0, y: 0 }) {
      if (this.mode === "over" || this.mode === "win" || this.mode === "slot_") return; if (this.tap) { dt *= this.tap.speed_ || 1; if (this.mode === "strike_") this.stepPractice(dt); } this.t += dt; this.time_ += dt;
      if (this.mode === "snow") { this.stepTuyet(dt); return; }
      if (this.autoPlay) { if (this.mode === "enter") { if (this.time_ > WINDUP2) { this.mode = "strike_"; this.emit("enterFight"); } } else { this.autoPlay.step(dt); if (this.m.otherGoat2 && this.V.depth_) this.V.depth_(this, this.m, dt); if ((this.comboStreakT -= dt) <= 0) this.chain = 0; } return; }
      if (this.stop > 0) { this.stop -= dt; dt *= .06; }
      let bd = dt; if (this.slow > 0) { this.slow -= dt; bd = dt * .22; } if (this.b.ice > 0 && this.slow <= 0) { this.b.ice -= dt; bd = 0; }
      if (this.mode === "strike_") { const d = this.tally; d.tg += bd; d.freeMode += dt; d.formSum += this.pd / this.cStyle * dt; }
      if (this.pd > 0 && this.mode === "strike_") this.pd = Math.max(0, this.pd - dt * (.09 + .10 * this.pd) * ((this.blessT -= dt) > 0 ? 1 : 2.6));
      if ((this.comboStreakT -= dt) <= 0) this.chain = 0;
      if (this.mode === "enter") { if (this.time_ > 3.2) { this.mode = "strike_"; this.b.z = this.foe === "crab" || (this.D && !this.D.soar) ? 0 : this.b.z; this.set("resting", .9); if (this.vow("fury")) this.b.phase = 2; this.emit("enterFight"); } inp = { x: 0, y: 0 }; }
      if (this.mode === "drained") { inp = { x: 0, y: 0 }; if (this.hideAll2) { bd = dt * .3; if (this.time_ > COUNTER_WINDOW) { this.mode = "win"; this.emit("win"); return; } } else if (this.time_ > 1.5) { this.finaleAct(); return; } }
      this.stepCat(dt, inp); this.stepBoss(bd); this.stepHaz(bd); this.stepShots(dt, bd); if (this.mode === "strike_") this.stepHoa(dt); if (this.endless && this.mode === "strike_") this.stepBlessing(dt, bd);
    }

    stepBoss(dt) { if (this.foe === "crab") this.stepCrab(dt); else if (this.foe === "moonshade") ANCHORS.hooks(this, dt); else if (this.D) ACTS.hooks(this, dt); else this.stepRong(dt); }

    /* ---- the cat */
    stepCat(dt, inp) {      /* zodiac characters (zodiac/) hook in through V: previous changes input direction (curse), movie takes over a button, st is the step for custom states, depth_ runs at the end of the step, takeHit and strike_ change damage taken and dealt */
      const m = this.m, V = this.V, wavePh = this.mode === "strike_" && m.hp > 0; if (V.previous && wavePh) inp = V.previous(this, m, inp, dt) || inp; if (m.jolt > 0) m.jolt -= dt; if (m.pinned2 > 0) m.pinned2 -= dt; m.t += dt; m.iv -= dt; m.cdShot -= dt; m.cdDodge -= dt; m.counterDodge -= dt; m.parryT -= dt; m.dodgeTime += dt; m.cdDash -= dt; if ((m.comboT -= dt) < 0 && m.st !== "high_") m.combo = -1; if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null;
      const inputLen = Math.min(1, hyp(inp.x, inp.y)), ground = m.z <= 0 && m.vz <= 0; if (m.charging) { m.hold2 += dt; if (m.hold2 >= this.fullHold && !m.thread && m.lotusPower >= this.lotusCost) { m.thread = true; this.emit("thread"); } } else m.thread = false;
      const k = this.buf && this.buf.k, free = m.st === "walk" || (m.st === "high_" && m.t > this.V.high_[m.combo].h + .07) || (m.st === "fire" && m.t > .14);
      if (k && V.movie && wavePh && V.movie(this, m, k, free, inp, inputLen)) this.buf = null;
      else if (k === "L" && m.cdDodge <= 0 && m.st !== "dodge" && (free || m.st === "high_")) {
        this.buf = null; const f = this.focus, a = inputLen > .2 ? ang(inp.x, inp.y) : ang(m.x - f.x, m.y - f.y), [x, y] = dir(a); m.a = a; m.vx = x * this.V.dodge.v; m.vy = y * this.V.dodge.v; m.vz = 0; m.st = "dodge"; m.dodgeFlash = m.dodgeTime < DODGE_REGEN.chain2 ? m.dodgeFlash + 1 : 0; const missCost = m.dodgeFlash >= DODGE_REGEN.autoPlay; m.t = m.dodgeTime = 0; m.d = this.V.dodge.d; m.iv = missCost ? DODGE_REGEN.iv : this.talisman.has("moonPin") ? .22 : this.V.dodge.iv; m.cdDodge = this.V.dodge.slot_ * (1 - .12 * this.upg.dodge) + (missCost ? DODGE_REGEN.slot_ : 0); m.precise = false; this.emit("dodge", missCost);
      } else if (k === "N" && free && m.jump < (this.talisman.has("dragonfly") ? 3 : 2)) { this.buf = null; m.vz = this.V.jump[m.jump ? 1 : 0]; m.z = Math.max(m.z, .01); m.jump++; m.st = "walk"; this.emit("jump", m.jump); }
      else if (k === "J" && free && m.z > .3 && m.airTime >= 3 && m.counterDodge <= 0 && !this.lock_.has("slam")) {      // dive
        this.buf = null; const T = this.near(6.5), o = T || { x: m.x + m.vx * .3, y: m.y + m.vy * .3, r: 0 }, dx = m.x - o.x, dy = m.y - o.y, d = hyp(dx, dy) || .01, R = T ? Math.min(d, T.r + .5) : 0; m.bx = o.x + dx / d * R; m.by = o.y + dy / d * R; if (T) m.a = ang(-dx, -dy); m.st = "slam"; m.t = 0; m.d = 1.5; m.contact = false; m.vx = m.vy = 0; m.airTime = 9; m.iv = Math.max(m.iv, .15); this.tally.slam++; this.emit("slam");
      } else if (k === "J" && (free || (m.st === "dodge" && m.t > .14)) && (m.z <= .3 || m.airTime < 3 || m.counterDodge > 0)) {
        this.buf = null; m.airTime = m.z > .3 ? m.airTime + 1 : 0; const dive = m.counterDodge > 0, dash2 = !dive && m.dodgeTime < .46 && m.cdDash <= 0 && !this.lock_.has("dash2"); m.flawless = !dive && !dash2 && (m.parryT > 0 || m.comboT <= 0 && m.st !== "high_");      /* parryT: just after returning a crescent blade the next one can still be returned, and the cat stands to meet it instead of lunging */  const attack_ = dive || dash2 || m.z > .6 ? null : this.p.find(p => (p.k === "knife" || (p.k === "cast" && p.returnShot)) && !p.reflect_ && !p.contact && p.vx * (m.x - p.x) + p.vy * (m.y - p.y) > 0 && hyp(p.x - m.x, p.y - m.y) < (p.past ? 9 : 4.4) && Math.abs(p.vx * (m.y - p.y) - p.vy * (m.x - p.x)) < 1.6 * hyp(p.vx, p.vy)); m.combo = dive ? 3 : dash2 ? 4 : attack_ ? m.combo === 0 ? 1 : 0 : m.comboT > 0 || m.st === "high_" ? (m.combo + 1) % 3 : 0; if (dive) { m.counterDodge = m.shieldLeft-- > 0 ? 1.1 : 0; m.iv = Math.max(m.iv, .35); this.emit("dive"); } if (dash2) { m.cdDash = this.talisman.has("wind") ? .3 : 1; m.iv = Math.max(m.iv, .17); this.tally.dash2++; this.emit("dash2"); } m.st = "high_"; m.t = 0; m.d = this.V.high_[m.combo].d; m.kickedUp = false; const T = m.tgt = attack_ ? null : this.near(dive ? 13 : dash2 ? 9 : 6.2), h = this.V.high_[m.combo].h;
        if (attack_) { m.a = ang(attack_.x - m.x, attack_.y - m.y); m.vx = m.vy = 0; } else if (T) { const d = hyp(T.x - m.x, T.y - m.y) || 1, go = Math.max(0, T.d - .55), dz = T.z - .6 - m.z, l = hyp(d, dz); m.a = ang(T.x - m.x, T.y - m.y); m.vx = (T.x - m.x) / l * go / h; m.vy = (T.y - m.y) / l * go / h; m.vz = T.z > 2 || m.z > .3 ? dz / l * go / h : 0; } else { const a = inputLen > .2 ? ang(inp.x, inp.y) : m.a, [x, y] = dir(a); m.a = a; m.vx = x * 11; m.vy = y * 11; m.vz = m.z > 0 ? 1 : 0; }
        this.emit("swing", m.combo);
      } else if ((k === "K" || k === "K2") && free && m.cdShot <= 0) {
        this.buf = null; const big = k === "K2", f = this.focus; m.st = "fire"; m.t = 0; m.d = big ? .42 : .24; m.cdShot = big ? .5 : .26; m.a = ang(f.x - m.x, f.y - m.y); if (big) m.lotusPower -= this.lotusCost; const [x, y] = dir(m.a), dx = f.x - m.x, dy = f.y - m.y, dz = f.z - m.z - .9, l = hyp(dx, dy, dz) || 1, v = big ? 30 : 26;
        this.p.push({ id: ++this.id, k: "lotusPower", big, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, t: 0, L: 1.6 }); for (let i = 0; i < this.blessing("lotusPower"); i++) { const s = (i % 2 ? -1 : 1) * (.55 + .4 * (i >> 1)), c = Math.cos(s), n = Math.sin(s); this.p.push({ id: ++this.id, k: "lotusPower", animal: true, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: (dx * c - dy * n) / l * 22, vy: (dx * n + dy * c) / l * 22, vz: dz / l * 22 + 5, t: 0, L: 1.8 }); } if (!big && this.talisman.has("chainShot") && m.lotusPower >= 5) { m.lotusPower -= 5; m.cdShot = .34; for (const s of [-.32, .32]) { const c = Math.cos(s), n = Math.sin(s); this.p.push({ id: ++this.id, k: "lotusPower", subPetal: true, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: (dx * c - dy * n) / l * v, vy: (dx * n + dy * c) / l * v, vz: dz / l * v, t: 0, L: 1.6 }); } } this.emit("fire", big);
      }
      if (V.st && V.st[m.st]) V.st[m.st](this, m, dt, inp, inputLen);
      else if (m.st === "dodge") { const s = 1 - .45 * m.t / m.d; m.x += m.vx * dt * s; m.y += m.vy * dt * s; if (m.t >= m.d) { m.st = "walk"; m.t = 0; m.vx *= .35; m.vy *= .35; } }
      else if (m.st === "slam") {
        const k = 1 - Math.exp(-dt * 14); m.x += (m.bx - m.x) * k; m.y += (m.by - m.y) * k; if (m.t < CRAWL.slot_) m.z = Math.min(11.5, m.z + 5 * dt); else m.z -= CRAWL.v * dt;
        if (!m.contact && m.t > CRAWL.slot_) { const T = this.near(.7); if (T) { m.contact = true; this.stop = .05; this.hurtBoss(CRAWL.dmg * T.m * (1 + .06 * this.upg.swipe) * (1 + this.blessing("bind_") / 100), 5, lerp(m.x, T.x, .4), lerp(m.y, T.y, .4), m.z + .5, { k: "slam", lotusPower: 5, swipe: true }); } }
        if (m.z <= 0) this.leaveGround();
      } else if (m.st === "high_") {
        const C = this.V.high_[m.combo]; if (m.t < C.h) { m.x += m.vx * dt; m.y += m.vy * dt; m.z = clamp(m.z + m.vz * dt, 0, 9); }
        else if (!m.kickedUp) { m.kickedUp = true; m.vx *= .08; m.vy *= .08; m.vz = m.z > .3 ? 2.6 : 0; this.strike(C); } else if (m.z > 0) { m.vz -= 13 * dt; m.z += m.vz * dt; if (m.z <= 0) { m.z = 0; m.vz = 0; m.jump = 0; } }
        if (m.t >= C.d) { m.st = "walk"; m.t = 0; m.comboT = .55; }
      } else {
        if (m.st === "rooster2" || m.st === "fire") { const f = Math.exp(-dt * (m.st === "fire" ? 9 : 2.5)); m.vx *= f; m.vy *= f; if (m.t >= m.d) { m.st = "walk"; m.t = 0; } }
        else { const v = (m.charging ? 5 : this.V.v) * (m.jolt > 0 ? .55 : 1) * (1 + this.blessing("wind") / 100) * inputLen, a = inputLen > .05 ? ang(inp.x, inp.y) : m.a, k_ = 1 - Math.exp(-dt * (ground ? 16 : 7)), [x, y] = dir(a); m.vx += (x * v - m.vx) * k_; m.vy += (y * v - m.vy) * k_; if (inputLen > .05) m.a = turn(m.a, a, 15 * dt); }
        m.x += m.vx * dt; m.y += m.vy * dt; if (!ground || m.vz > 0) { m.vz -= 31 * dt; m.z = Math.min(11.5, m.z + m.vz * dt); if (m.z <= 0) { if (m.vz < -4) this.emit("stomp"); m.z = 0; m.vz = 0; m.jump = 0; } }
      }
      m.spd = hyp(m.vx, m.vy); if (m.z <= 0 && m.st === "walk") { m.hooks = (m.hooks || 0) + m.spd * dt; if (m.hooks > 2.3) { m.hooks = 0; this.emit("hooks"); } }
      if (this.foe === "lanternDragon" && !this.autoPlay && m.st !== "dodge" && this.b.st !== "charge") {      // the dragon's body pushes the cat out so it can't stand inside; dodging still passes through
        let px = 0, py = 0; const thread = (s, R) => { const dx = m.x - s.x, dy = m.y - s.y, d = hyp(dx, dy) || .01, e = R - d; if (e > 0 && Math.abs(s.z - m.z - .7) < 1.2) { px += dx / d * e; py += dy / d * e; } }; thread(this.b, 1.7); for (let i = 0; i < NSEG; i++) thread(this.seg[i], 1.3);
        const l = hyp(px, py); if (l > .001) { const k = Math.min(l, 13 * dt) / l; m.x += px * k; m.y += py * k; }
      }
      if (this.foe === "moonshade" && !this.b.hide && m.st !== "dodge" && this.mode === "strike_") { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, e = 1.25 - d; if (e > 0 && Math.abs(b.z - m.z) < 1.4) { const k = Math.min(e, 13 * dt) / d; m.x += dx * k; m.y += dy * k; } }
      if (this.D && this.D.thread && m.st !== "dodge" && this.b.z > -1 && this.mode === "strike_" && !(this.b.fired && /^(dash2|tumble)$/.test(this.b.st))) { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, e = this.D.thread - d; if (e > 0 && b.z - m.z < 1.4 && m.z - b.z < this.D.torso * 1.7) { const k = Math.min(e, 13 * dt) / d; m.x += dx * k; m.y += dy * k; } }
      if (V.depth_ && wavePh) V.depth_(this, m, dt, inp);
      const r = hyp(m.x, m.y); if (r > ARENA_R) { m.x *= ARENA_R / r; m.y *= ARENA_R / r; }
      if (this.foe === "crab" && this.b.z < 2.5 && this.b.z > -3) { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, R = (m.z > 3.6 ? 2.2 : 3.35) * CS; if (d < R && m.z < 5) { m.x = b.x + dx / d * R; m.y = b.y + dy / d * R; } }
    }
    /** dive hits the water: shockwave around the landing spot, knocks fire lanterns back */
    leaveGround() {
      const m = this.m; m.z = 0; m.vx = m.vy = m.vz = 0; m.jump = 0; m.airTime = 0; m.st = "walk"; m.t = 0; m.comboT = 0; m.iv = Math.max(m.iv, .22); for (const h of this.h) if (h.k === "dustPuff" && hyp(h.x - m.x, h.y - m.y) < 4.5 + h.r * .5) { h.L = Math.min(h.L, h.t + .3); this.emit("hoi", { k: "scatterDust", x: h.x, y: h.y, z: .5, r: h.r }); } for (const p of this.p) if ((p.k === "lamp" || p.k === "knife" || (p.k === "cast" && p.returnShot)) && !p.reflect_ && hyp(p.x - m.x, p.y - m.y) < 4.5) { p.reflect_ = true; p.t = 0; this.tally.reflect_++; this.score += 200; this.emit("reflect_", p); }
      this.emit("takeOff", { x: m.x, y: m.y }); let T = null, bd = CRAWL.r; for (const q of this.parts()) { const d = hyp(q.x - m.x, q.y - m.y) - q.r; if (d < bd && q.z - q.r < 2.6) { bd = d; T = q; } }
      if (T) { this.stop = .09; const v = CRAWL.earned2 * (1 + .06 * this.upg.swipe) * (1 + this.blessing("bind_") / 100); this.hurtBoss(v, 11, lerp(m.x, T.x, .6), lerp(m.y, T.y, .6), .9, { upgrade_: true, k: "takeOff", lotusPower: 6 }); this.shadowStrike(v, false); }
    }
    /** the shadow cat repeats the last heavy hit */
    shadowStrike(v, wavePh) { const k = this.blessing("shadow_"); if (!k || (wavePh && !this.ph.wavePh)) return; this.timers.push({ t: .2, f: () => { const f = this.focus; this.bonus(v * k / 100, "shadow_", f.x, f.y, f.z, { poise: 2 }); } }); }
    strike(C) {
      const m = this.m; let hit = 0; for (const p of this.p) if ((p.k === "lamp" || p.k === "knife" || (p.k === "cast" && p.returnShot)) && !p.reflect_ && hyp(p.x - m.x, p.y - m.y, p.z - m.z - .6) < (p.k === "knife" ? 3.1 : 2.4)) { p.reflect_ = true; p.t = 0; this.tally.reflect_++; this.score += 200; this.momentum_("reflect_"); hit = 1; this.emit("reflect_", p); }
      const T = this.near(1.6); if (T) { const [x, y] = dir(m.a), l = hyp(T.x - m.x, T.y - m.y, T.z - m.z - .6) || 1, u = Math.max(0, l - T.r * .9) / l; this.stop = C.upgrade_ ? .085 : .04; const i = m.combo, tr = m.z > .3 && i < 3, v = C.dmg * T.m * (1 + .06 * this.upg.swipe) * (tr ? 1 + this.blessing("bind_") / 100 : 1) * (i === 4 && this.ph.wind ? 1.5 : 1) * this.heightCoef(i, tr) * (this.V.strike_ ? this.V.strike_(this, T, i) : 1); if (i === 2 && this.talisman.has("branch") && m.hp < m.max) { m.hp = Math.min(m.max, m.hp + MOVES); this.emit("thirst"); } if (C.upgrade_) this.shadowStrike(v, i > 2); this.hurtBoss(v, C.poise, lerp(m.x, T.x, u), lerp(m.y, T.y, u), lerp(m.z + .6, T.z, u), { upgrade_: C.upgrade_, lotusPower: 5, branch: T.m > 1.3, swipe: true, kind_: i === 4 ? "dash2" : i === 3 ? "dive" : tr ? "airTime" : i === 2 ? "high_3" : "high_" }); if (this.V.gam && ++m.gam >= this.V.gam && this.mode === "strike_") { m.gam = 0; const e = this.V.me; this.emit("me", { x: T.x, y: T.y, z: T.z }); this.tally.me = (this.tally.me || 0) + 1; this.hurtBoss(e.dmg * T.m, e.poise, lerp(m.x, T.x, u), lerp(m.y, T.y, u), T.z, { upgrade_: true, branch: true, k: "me", kind_: "high_3" }); } } else if (!hit) this.emit("missCost");
    }

    /** charms change claw power: i is the claw type in CLAW, tr: airborne */
    heightCoef(i, tr) { const B = this.talisman; return (B.has("wind") ? i === 4 ? 1.35 : i < 3 ? .85 : 1 : 1) * (B.has("dragonfly") ? tr ? 1.25 : i < 3 ? .85 : 1 : 1); }

    /* ---- danger zones */
    stepHaz(dt) {
      const m = this.m;
      for (const h of this.h) {
        h.t += dt; const d = hyp(m.x - h.x, m.y - h.y);
        if (h.k === "mixHash") { if (h.t >= h.T && !h.rage) { h.rage = true; h.L = h.t + .5; this.emit("rage", h); if (d < h.r + (PURPLE[h.src] && this.isParrying ? 1.6 : .3) && m.z < (h.high_ || 2.2) && !h.hit) { h.hit = true; this.hurtCat(h.dmg, h.x, h.y, h.src); } if (h.hoop) this.wave(h.x, h.y, h.hoop); } }
        else if (h.k === "hoop") { h.r += h.v * dt; if (!h.hit && Math.abs(d - h.r) < .55 && m.z < .7) { if (this.hurtCat(h.dmg, h.x, h.y, "wavePh") || m.iv > 0) h.hit = true; } if (h.r > h.R) h.L = 0; }
        else if (h.k === "beamFx") { if (h.on && m.z < (h.high_ || 3.2)) { const [x, y] = dir(h.a), rx = m.x - h.x, ry = m.y - h.y, f = rx * x + ry * y; if (f > 0 && Math.abs(rx * y - ry * x) < h.w + .35) this.hurtCat(h.dmg, h.x, h.y, "beamFx"); } }
        else if (h.k === "fan") { if (h.on && !(h.once && h.hit) && m.z < h.high_ && d < h.r && Math.abs(wrap(ang(m.x - h.x, m.y - h.y) - h.a)) < h.g) { if (this.hurtCat(h.dmg, h.x, h.y, h.src)) h.hit = true; } }
        else if (h.k === "routeOf" && h.dmg) { if (h.t >= h.T && !h.on) { h.on = true; h.L = h.t + .15; this.emit(this.D ? "hoi" : "moonshade", { k: "check_", h }); } if (h.on && !h.hit && m.z < 2) { const [x, y] = dir(h.a), rx = m.x - h.x, ry = m.y - h.y, f = rx * x + ry * y; if (f > -.4 && f < h.r && Math.abs(rx * y - ry * x) < h.w + .25 && (this.hurtCat(h.dmg, m.x - x, m.y - y, h.src) || m.iv > 0)) h.hit = true; } }
        else if (h.k === "dustPuff") { if (h.t > h.T && h.t < h.L - .5 && d < h.r && m.z < 1.8) this.hurtCat(h.dmg, h.x, h.y, "dustPuff"); }
        else if (h.k === "whirl") { const l = d || 1, v = 3.7 * clamp((h.t - h.T) / .8); h.vx += ((m.x - h.x) / l * v - h.vx) * 1.1 * dt; h.vy += ((m.y - h.y) / l * v - h.vy) * 1.1 * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.t > h.T && h.t < h.L - .5 && d < h.r + .25 && m.z < 3.6) this.hurtCat(h.dmg, h.x, h.y, "whirl"); }
      }
      this.h = this.h.filter(h => h.L == null || h.t < h.L);
    }
    wave(x, y, dmg, R = 15) { this.h.push({ id: ++this.id, k: "hoop", x, y, r: .8, v: 12.5, R, t: 0, dmg }); this.emit("wavePh", { x, y }); }
    stepShots(dt, bd) {
      const m = this.m, b = this.b;
      for (const p of this.p) {
        if (p.k === "lotusPower") {
          p.t += dt; const f = this.focus, l = hyp(f.x - p.x, f.y - p.y, f.z - p.z) || 1, v = hyp(p.vx, p.vy, p.vz), q = p.win2 ? 0 : 5 * dt; p.vx += ((f.x - p.x) / l * v - p.vx) * q; p.vy += ((f.y - p.y) / l * v - p.vy) * q; p.vz += ((f.z - p.z) / l * v - p.vz) * q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          for (const e of this.p) if ((e.k === "lamp" || (e.k === "cast" && e.returnShot)) && !e.reflect_ && hyp(e.x - p.x, e.y - p.y, e.z - p.z) < 1.2) { e.reflect_ = true; e.t = 0; this.tally.reflect_++; this.score += 200; this.momentum_("reflect_"); this.emit("reflect_", e); if (!p.big) p.L = 0; }
          if (p.L) for (const q of this.parts()) if (hyp(q.x - p.x, q.y - p.y, q.z - p.z) < q.r + (p.big ? .7 : .35)) {
            p.L = 0; if (p.isHit) p.isHit(this, p); const v = (p.dmg != null ? p.dmg : p.big ? 82 * (this.talisman.has("lotusPower") ? 1.7 : 1) * (1 + this.blessing("bell") / 100) : p.subPetal ? 5 : 7) * (1 + .1 * this.upg.bell) * (q.k === "torso" ? 1 : 1.1); if (p.animal) { this.bonus(4 * (1 + .1 * this.upg.bell), "lotusPower", p.x, p.y, p.z); break; }
            this.hurtBoss(v, p.poise != null ? p.poise : p.big ? this.talisman.has("lotusPower") ? 21 : 13 : .8, p.x, p.y, p.z, { upgrade_: p.big, k: "lotusPower", kind_: p.big ? "bell" : "lotusPower", lotusPower: p.big || p.subPetal ? 0 : 1.5 }); if (p.big && this.ph.iceBreak && b.ice > 0) { b.ice = 0; this.bonus(this.blessing("iceBreak"), "ice", p.x, p.y, p.z, { rage: true, poise: 10 }); } break;
          }
        } else if (p.k === "knife" || p.k === "cast") { if ((p.k === "cast" ? ACTS.cast : ANCHORS.mesh)(this, p, bd) === "reflect_") { m.flawless = false; m.parryT = 2; this.tally.reflect_++; this.score += 300; this.momentum_(p.past ? "returnShot" + Math.min(4, p.past) : "reflect_"); this.emit("reflect_", p); } }
        else if (p.k === "lamp") {
          p.t += bd; if (p.reflect_) { const l = hyp(b.x - p.x, b.y - p.y, b.z - p.z) || 1, v = 27 * dt; p.x += (b.x - p.x) / l * v; p.y += (b.y - p.y) / l * v; p.z += (b.z - p.z) / l * v; if (l < 1.7) { p.L = 0; this.emit("lanternPop", p); this.hurtBoss(34, 17, p.x, p.y, p.z, { upgrade_: true, k: "reflect_", lotusPower: 6 }); } continue; }
          const l = hyp(m.x - p.x, m.y - p.y) || 1, v = 4.3 * Math.min(1, p.t / 1.2); p.vx += ((m.x - p.x) / l * v - p.vx) * 2.2 * bd; p.vy += ((m.y - p.y) / l * v - p.vy) * 2.2 * bd; p.x += p.vx * bd; p.y += p.vy * bd; p.z += (1.0 + .15 * Math.sin(p.t * 4 + p.id) - p.z) * 1.6 * bd;
          for (const e of this.p) if (e !== p && e.k === "lamp" && !e.reflect_) { const dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy) || 1; if (d < 2) { p.x += dx / d * 2 * bd; p.y += dy / d * 2 * bd; } }
          if (p.fuse == null && (l < 1.9 && p.z < 2.4 || p.t > 7)) { p.fuse = .55 * this.L.beat2; this.h.push({ id: ++this.id, k: "mixHash", x: p.x, y: p.y, r: 2.1, t: 0, T: p.fuse, dmg: 13, src: "lamp", small_: true, lamp: p.id }); } if (p.fuse != null) { p.vx *= .8; p.vy *= .8; if ((p.fuse -= bd) <= 0) { p.L = 0; this.emit("lanternPop", p); } }
        }
      }
      for (const p of this.p) if (p.reflect_) this.h = this.h.filter(h => h.lamp !== p.id || h.rage); this.p = this.p.filter(p => p.L === undefined || p.t < p.L);
    }
    pick(list) { const t = this.tap; if (t && t.attack_ && t.attack_ !== "still") return this.b.last = t.attack_; let s = 0; const L = list.filter(([n, w]) => w > 0 && (n !== this.b.last || list.length < 2)); for (const [, w] of L) s += w; let r = this.rnd() * s; for (const [n, w] of L) if ((r -= w) <= 0) return this.b.last = n; return this.b.last = L[0][0]; }

    /* ---- Abyss Shell */
    stepCrab(dt) {
      const b = this.b, m = this.m, N = this.L.beat2 * (b.phase > 1 ? .88 : 1), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy), to = ang(dx, dy); b.t += dt; b.poise = Math.max(0, b.poise - dt * 1.6); const u = b.t;
      if (b.st === "enter") { b.z = lerp(-7, 0, clamp(this.time_ / 1.7) ** .5); return; }
      if (b.st === "resting") {
        b.a = turn(b.a, to, 1.7 * dt); if (D > 7.5) { const [x, y] = dir(b.a), v = b.phase > 1 ? 4 : 3; b.x += x * v * dt; b.y += y * v * dt; b.wf += v * dt; } else b.wf += dt * .8;
        if (u > b.T) { const near = D < 8.5; this.set(this.pick([["bash", near ? 4 : 1], ["sweep", D < 7.8 ? 3.5 : 0], ["beamFx", near ? 1 : 3], ["thorn", near ? 1.2 : 2], ["jump", b.phase > 1 ? near ? 1.5 : 3 : D > 12 ? 1 : 0], ["rotate_", b.phase === 3 ? 3.5 : 0], ["rain", b.phase === 3 ? 3 : 0]])); }
      } else if (b.st === "gam" || b.st === "stun") { if (b.st === "stun" && this.mode === "drained") b.a = turn(b.a, to, dt); if (u > b.T) this.set("resting", .35 * this.L.resting); }
      else if (b.st === "bash") {
        const T = .95 * N; b.k = u / T;
        if (b.n === 0 || (b.n === 1 && b.repeatable)) { if (!b.make) { b.make = this.warn(0, 0, 2.8, T, 17, "bash", 10); b.s = b.n ? -b.s : wrap(to - b.a) > 0 ? 1 : -1; } if (u < T * .72) { b.a = turn(b.a, to, 1.9 * dt); const d = clamp(D, 4.6, 9.5), [x, y] = dir(to); b.tx = b.make.x = b.x + x * d; b.rat3 = b.make.y = b.y + y * d; } if (u >= T) { b.make = null; b.finale = true; b.t = 0; b.n++; b.repeatable = b.phase > 1 && b.n === 1; b.st = "feintRest"; } }
      } else if (b.st === "feintRest") { if (u > (b.repeatable ? .45 : 1.15)) { b.finale = false; if (b.repeatable) { b.st = "bash"; b.t = .15; } else this.set("resting", .7 * this.L.resting); } }
      else if (b.st === "sweep") {
        const T = .8 * N; b.k = u / T; if (!b.make) { b.s = this.rnd() < .5 ? 1 : -1; b.make = { id: ++this.id, k: "fan", x: b.x, y: b.y, a: b.a, g: 1.35, r: 8.6, t: 0, T, dmg: 19, high_: 1.15, src: "sweep", once: true, by: true }; this.h.push(b.make); }
        if (u < T * .7) { b.a = turn(b.a, to, 2.2 * dt); b.make.a = b.a; } if (u >= T && !b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .22; this.emit("sweep"); } if (u > T + 1.05) { b.make = null; this.set("resting", .6 * this.L.resting); }
      } else if (b.st === "beamFx") {
        const T = 1.25 * N, S = 1.7; b.k = u / T; const [x, y] = dir(b.a); if (!b.make) { b.make = { id: ++this.id, k: "beamFx", x: 0, y: 0, a: b.a, w: .85, r: 34, t: 0, T, dmg: 16, by: true }; this.h.push(b.make); }
        b.a = turn(b.a, to, (u < T * .8 ? 1.5 : u < T ? 0 : b.phase > 1 ? .62 : .48) * dt); b.make.x = b.x + x * 3.2 * CS; b.make.y = b.y + y * 3.2 * CS; b.make.a = b.a; if (u >= T && !b.fired) { b.fired = true; b.make.on = true; this.emit("beamFx"); } if (u > T + S && b.make.on) { b.make.on = false; b.make.L = 0; } if (u > T + S + .9) { b.make = null; this.set("resting", .6 * this.L.resting); }
      } else if (b.st === "thorn") {
        const T = .7 * N, n = b.phase > 1 ? 9 : 6; b.k = u / T; b.a = turn(b.a, to, 1.2 * dt); if (u > T + b.n * .17 && b.n < n) { const c = b.n % 3 === 0, a = this.rnd() * TAU, r = c ? 0 : 1.6 + this.rnd() * 3.4; this.warn(m.x + m.vx * .3 * (c ? 1 : 0) + Math.cos(a) * r, m.y + m.vy * .3 * (c ? 1 : 0) + Math.sin(a) * r, 1.55, .85 * N, 13, "thorn", 0, 3); b.n++; } if (u > T + n * .17 + 1.0) this.set("resting", .5 * this.L.resting);
      } else if (b.st === "rotate_") {                       // two low beams circle the body: jump over or dodge through
        const T = 1.2 * N, S = 3.8; b.k = u / T; if (!b.beamFx2) { b.s = this.rnd() < .5 ? 1 : -1; b.beamFx2 = [0, 1].map(i => { const h = { id: ++this.id, k: "beamFx", x: b.x, y: b.y, a: b.a + i * Math.PI, w: .5, r: 30, t: 0, T, dmg: 14, high_: 1.0, low_: true, by: true }; this.h.push(h); return h; }); this.emit("spinSweep"); }
        const on = u >= T && u < T + S; if (u >= T && !b.fired) { b.fired = true; this.emit("beamFx"); } if (on) b.a = wrap(b.a + b.s * 1.25 * clamp((u - T) / .7) * dt); b.beamFx2.forEach((h, i) => { h.a = b.a + i * Math.PI; h.x = b.x; h.y = b.y; h.on = on; if (u >= T + S) h.L = 0; }); if (u > T + S + 1.1) this.set("resting", .9 * this.L.resting);
      } else if (b.st === "rain") {                         // crystal meteor rain
        const T = .8 * N, n = 15; b.k = u / T; b.a = turn(b.a, to, .8 * dt); if (u > T + b.n * .16 && b.n < n) { const c = b.n % 3 === 0, a = this.rnd() * TAU, r = c ? 0 : 3 + this.rnd() * 8; let x = m.x + (c ? m.vx * .45 : 0) + Math.cos(a) * r, y = m.y + (c ? m.vy * .45 : 0) + Math.sin(a) * r; const l = Math.max(1, hyp(x, y) / ARENA_R); this.warn(x / l, y / l, 2.1, 1.15 * N, 15, "star2", 0, 3); b.n++; } if (u > T + n * .16 + 1.3) this.set("resting", .6 * this.L.resting);
      } else if (b.st === "jump") { b.k = u / (.6 * N); if (u >= .6 * N) { b.st = "soar"; b.t = 0; this.emit("leapUp"); b.make = this.warn(b.x, b.y, 4.4, 1.35, 24, "stomp", 12); b.make.by = false; } }
      else if (b.st === "soar") {
        const T = 1.35, w = clamp(u / T); b.z = 13 * 4 * w * (1 - w) * (w < .5 ? 1 : .98); if (w < .68) { const k = 1 - Math.exp(-dt * 5), r = hyp(m.x, m.y), s = r > 17 ? 17 / r : 1; b.make.x += (m.x * s - b.make.x) * k; b.make.y += (m.y * s - b.make.y) * k; } b.x += (b.make.x - b.x) * (1 - Math.exp(-dt * 7)); b.y += (b.make.y - b.y) * (1 - Math.exp(-dt * 7)); b.a = turn(b.a, to, 2 * dt);
        if (w >= 1) { b.z = 0; b.x = b.make.x; b.y = b.make.y; b.make = null; this.set("feintRest"); b.repeatable = false; b.tx = b.x; b.rat3 = b.y; }
      }
      if (b.st !== "bash" && b.st !== "sweep" && b.st !== "beamFx" && b.st !== "soar") b.make = null; if (b.st !== "rotate_") b.beamFx2 = null; const r = hyp(b.x, b.y); if (r > 16) { b.x *= 16 / r; b.y *= 16 / r; }
    }
    warn(x, y, r, T, dmg, src, hoop = 0, high_ = 2.2) { const h = { id: ++this.id, k: "mixHash", x, y, r, t: 0, T, dmg, src, hoop, high_, by: true }; this.h.push(h); return h; }

    /* ---- Lantern Dragon */
    fly(x, y, z, v, rate, dt) { const b = this.b; b.aimLow = turn(b.aimLow, ang(x - b.x, y - b.y), rate * dt); const [ux, uy] = dir(b.aimLow); b.x += ux * v * dt; b.y += uy * v * dt; b.z += clamp(z - b.z, -9 * dt, 9 * dt); b.a = b.aimLow; }
    stepRong(dt) {
      const b = this.b, m = this.m, N = this.L.beat2 * (b.phase > 1 ? .88 : 1), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy), to = ang(dx, dy); b.t += dt; b.poise = Math.max(0, b.poise - dt * 1.6); const u = b.t;
      const orbit = (v, R = 12, z = 3) => { b.th += b.hoop * v / R * dt; this.fly(Math.cos(b.th + b.hoop * .35) * R, Math.sin(b.th + b.hoop * .35) * R, z + 1.1 * Math.sin(this.t * 1.7), v, 3.4, dt); };
      if (b.st === "enter") { const w = clamp(this.time_ / 3); b.th = Math.PI / 2 + w * 3.4; const r = 14 - 3 * w; const x = Math.cos(b.th) * r, y = Math.sin(b.th) * r; b.aimLow = ang(x - b.x, y - b.y) || b.aimLow; b.x = x; b.y = y; b.z = lerp(10, 3.4, w); b.a = b.aimLow; }
      else if (b.st === "resting") {
        if (u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.hoop = wrap(b.aimLow - ang(-b.y, b.x)) ** 2 < 2.4 ? 1 : -1; } orbit(10.5);
        if (u > b.T + .2) { this.set(this.pick([["charge", D > 7 ? 4 : 2.5], ["tail2", D < 10 ? 4 : 1.5], ["bind_", b.phase > 1 ? 3.5 : 0], ["lamp", this.p.filter(p => p.k === "lamp").length > 3 ? 0 : 3], ["fire2", 3], ["hoop", b.phase > 1 ? 2.5 : 0], ["whirl", b.phase === 3 && !this.h.some(h => h.k === "whirl") ? 4 : 0], ["rain", b.phase === 3 ? 3.5 : 0]])); }
      } else if (b.st === "gam") { b.aimLow = b.a = turn(b.aimLow, to, 3 * dt); b.z += (4.2 - b.z) * 2 * dt; if (u > b.T) this.set("resting", .2); }
      else if (b.st === "stun") { b.z += ((this.mode === "drained" || this.mode === "snow" ? 2.6 : 1.0) - b.z) * 3 * dt; b.aimLow = b.a = turn(b.aimLow, to, .8 * dt); if (u > b.T) this.set("resting", .3 * this.L.resting); }
      else if (b.st === "charge") {
        const T = (b.n ? .6 : 1.05) * N; b.k = u / T;
        if (!b.make) { b.make = { id: ++this.id, k: "routeOf", x: b.x, y: b.y, a: b.aimLow, w: 1.55, r: 24, t: 0, T, by: true }; this.h.push(b.make); this.emit("edgeCharge"); }
        if (u < T) { if (u < T * .78) { b.aimLow = b.a = turn(b.aimLow, to, 6 * dt); } const [x, y] = dir(b.aimLow); b.x -= x * 3.2 * dt; b.y -= y * 3.2 * dt; b.z += (1.15 - b.z) * 3.2 * dt; Object.assign(b.make, { x: b.x, y: b.y, a: b.aimLow, r: clamp(D + 8, 14, 27) }); }
        else { if (!b.fired) { b.fired = true; b.len = b.make.r; b.make.L = 0; b.hitOnce = false; this.emit("charge"); } const [x, y] = dir(b.aimLow), v = 29; b.x += x * v * dt; b.y += y * v * dt; b.z += (1.1 - b.z) * 8 * dt; if (!b.hitOnce && hyp(m.x - b.x, m.y - b.y, m.z + .6 - b.z) < 1.95) { if (this.hurtCat(18, b.x - x, b.y - y, "charge")) b.hitOnce = true; if (b.st !== "charge") { this.follow(); return; } } if ((b.len -= v * dt) <= 0) { b.make = null; if (b.phase > 1 && b.n < b.phase - 1 && this.mode === "strike_") { b.n++; b.t = 0; b.fired = false; } else this.set("tired", 1.5); } }
      } else if (b.st === "tired") { b.z += (.95 - b.z) * 4 * dt; b.aimLow = b.a = turn(b.aimLow, to, .9 * dt); if (u > b.T) this.set("resting", .6 * this.L.resting); }
      else if (b.st === "lamp") {
        orbit(8, 11, 3.6); const n = b.phase > 1 ? 7 : 5; if (u > .5 * N + b.n * .22 && b.n < n) { const s = this.seg[(b.n * 2 + 1) % NSEG]; this.p.push({ id: ++this.id, k: "lamp", x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, t: 0, L: 12 }); b.n++; this.emit("blackDrop1"); } if (u > .5 * N + n * .22 + .25) this.set("resting", b.phase > 1 ? 0 : .3 * this.L.resting);      // from phase 2, attack right after releasing the lanterns
      } else if (b.st === "fire2") {
        const T = 1.05 * N, S = 1.8; b.k = u / T; const [x, y] = dir(b.aimLow); if (!b.make) { b.make = { id: ++this.id, k: "fan", x: 0, y: 0, a: b.aimLow, g: .40, r: 13, t: 0, T, dmg: 14, high_: 3.2, src: "fire2", by: true }; this.h.push(b.make); this.emit("edgeFire"); }
        b.aimLow = b.a = turn(b.aimLow, to, (u < T * .8 ? 5.5 : u < T ? 0 : b.phase > 1 ? .85 : .65) * dt); const v = u < T ? (D - 8.5) * 1.6 : 0; b.x += x * v * dt; b.y += y * v * dt; b.z += ((u < T + S ? 2.7 : 1.2) - b.z) * 3 * dt; b.make.x = b.x + x * 1.3; b.make.y = b.y + y * 1.3; b.make.a = b.aimLow;
        if (u >= T && !b.fired) { b.fired = true; b.make.on = true; this.emit("fire2"); } if (u > T + S && b.make && b.make.on) { b.make.on = false; b.make.L = 0; } if (u > T + S + .1) { b.make = null; this.set("tired", 1.15); }
      } else if (b.st === "tail2") {                        // turns away and whips its whole body in an arc just above the water; from phase 2 whips back once more
        const T = (b.n ? .62 : .95) * N, V = .30; b.k = clamp(u / T); if (!b.make) { b.s = b.n ? -b.s : this.rnd() < .5 ? 1 : -1; b.make = { id: ++this.id, k: "fan", x: b.x, y: b.y, a: to, g: 1.3, r: 10, t: 0, T, dmg: 18, high_: 1.15, src: "sweep", once: true, by: true }; this.h.push(b.make); this.emit("edgeTail"); }
        if (u < T * .72) { b.make.a = turn(b.make.a, to, 5 * dt); const [x, y] = dir(to), v = (D - 6) * 1.8; b.x += x * v * dt; b.y += y * v * dt; } b.make.x = b.x; b.make.y = b.y; b.z += (1.25 - b.z) * 5 * dt;
        if (u >= T && !b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + V * .8; this.emit("tail2", b.make); }
        const w = clamp((u - T + .17) / V), q = b.make.a - b.s * 1.75 + b.s * 3.5 * (w * w * (3 - 2 * w)), swoop2 = w > 0, k = 1 - Math.exp(-dt * (swoop2 ? 34 : 7)); b.aimLow = b.a = turn(b.aimLow, q + Math.PI, (swoop2 ? 26 : 9) * dt); this.puppet(q, swoop2 ? .06 : .04, k);      // start the whip slightly early so mid-body crosses the cat right when the attack takes effect
        if (u > T + V + (b.n || b.phase < 2 ? .25 : .1)) { b.make = null; if (b.phase > 1 && !b.n) { b.n = 1; b.t = 0; b.fired = false; } else this.set("tired", 1.2); } this.pinch(); return;
      } else if (b.st === "bind_") {                        // dives into the lake, a shadow follows the cat, then bursts straight up, arcs like a rainbow to the other side and dives again
        const S = 2.6, n = b.phase; if (b.fired === false) { b.fired = 0; b.v0 = b.z; this.emit("edgeBind"); }
        if (b.fired === 0) { const T = .62 * N, w = clamp(u / T); b.k = w; this.fly(b.x + dir(b.aimLow)[0] * 5, b.y + dir(b.aimLow)[1] * 5, b.z, 8, 3, dt); b.z = lerp(b.v0, -S, w * w); if (b.z < 0 && !b.wet) { b.wet = true; this.emit("diveDown", { x: b.x, y: b.y }); } if (w >= 1) { b.fired = 1; b.t = 0; } }
        else if (b.fired === 1) { const T = (b.n ? .85 : 1.05) * N; b.k = clamp(u / T); b.z = -S; if (!b.make) b.make = this.warn(m.x, m.y, 2.7, T, 18, "bind_", b.n === n - 1 ? 10 : 0, 3); if (u < T * .66) { const l = Math.max(1, hyp(m.x, m.y) / 17), k = 1 - Math.exp(-dt * 6); b.make.x += (m.x / l - b.make.x) * k; b.make.y += (m.y / l - b.make.y) * k; } const k = 1 - Math.exp(-dt * 5), px = b.x, py = b.y; b.x += (b.make.x - b.x) * k; b.y += (b.make.y - b.y) * k; if (hyp(b.x - px, b.y - py) > .02) b.aimLow = b.a = turn(b.aimLow, ang(b.x - px, b.y - py), 8 * dt);
          if (u >= T) { b.x = b.make.x; b.y = b.make.y; b.make = null; const [x, y] = dir(b.aimLow); if (hyp(b.x + x * 8, b.y + y * 8) > 15) b.aimLow = b.a = ang(-b.x, -b.y); b.fired = 2; b.t = 0; b.n++; this.emit("surface", { x: b.x, y: b.y }); } }
        else { const expire = b.n >= n, T = 1.0, w = clamp(u / T), [x, y] = dir(b.aimLow); b.x += x * 8.5 * dt; b.y += y * 8.5 * dt; b.z = -S + (expire ? S + 3.2 : 0) * w + 4 * (expire ? 5 : 8.6) * w * (1 - w); b.k = 1; if (w > .5 && !expire && b.z < 0 && !b.wet) { b.wet = true; this.emit("diveDown", { x: b.x, y: b.y }); } if (b.z > .5) b.wet = false; if (w >= 1) { b.t = 0; if (expire) { b.wet = false; this.set("tired", 1.5); } else b.fired = 1; } }
      } else if (b.st === "whirl") {                         // three fire whirlwinds chase the cat
        orbit(7, 13, 5); b.k = u / (.9 * N); if (!b.fired && u > .5 * N) { b.fired = true; for (let i = 0; i < 3; i++) { const a = Math.atan2(m.y, m.x) + (i + .5) * TAU / 3; this.h.push({ id: ++this.id, k: "whirl", x: Math.cos(a) * 13, y: Math.sin(a) * 13, vx: 0, vy: 0, r: 1.25, t: 0, T: .9 * N, L: 8.5, dmg: 13 }); } this.emit("whirl"); } if (u > 1.3 * N) this.set("resting", .5 * this.L.resting);
      } else if (b.st === "rain") {                         // soars up and drops sky lanterns in a flower pattern around the cat
        orbit(11, 12, 8.5); const T = .7 * N, n = 4; b.k = u / T; if (u > T + b.n * .95 * N && b.n < n) { for (let i = 0; i < 5; i++) { const a = i * Math.PI / 2 + b.n * Math.PI / 4, r = i < 4 ? 4.7 : 0, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (hyp(x, y) < ARENA_R + 1) this.warn(x, y, 2.3, 1.2 * N, 15, "blackRain", 0, 3); } b.n++; } if (u > T + n * .95 * N + 1.2) this.set("resting", .5 * this.L.resting);
      } else if (b.st === "hoop") {
        const T = 2.3 * N; b.k = u / T; if (!b.make) { b.tx = m.x; b.rat3 = m.y; b.make = this.warn(m.x, m.y, 5.4, T, 24, "hoop"); b.th = Math.atan2(b.y - b.rat3, b.x - b.tx); this.emit("hoop"); } b.th += 3.7 * dt; const R = lerp(Math.max(6.4, hyp(b.x - b.tx, b.y - b.rat3)), 6.4, clamp(u * 2)), x = b.tx + Math.cos(b.th) * R, y = b.rat3 + Math.sin(b.th) * R, k = 1 - Math.exp(-dt * 9), px = b.x, py = b.y; b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (1.3 - b.z) * 5 * dt; if (hyp(b.x - px, b.y - py) > 1e-4) b.aimLow = b.a = turn(b.aimLow, ang(b.x - px, b.y - py), 9 * dt);
        if (u > T + .15) { b.make = null; this.set("tired", 1.35); }
      }
      if (!["charge", "fire2", "hoop", "tail2", "bind_"].includes(b.st)) b.make = null; if (b.st !== "bind_") b.wet = false; b.groundZ = b.st === "bind_" ? -3.4 : Math.min(.55, (b.groundZ ?? .55) + 7 * dt); this.pinch(); this.follow();
    }
    pinch() { const b = this.b, r = hyp(b.x, b.y); if (r > 24) { b.x *= 24 / r; b.y *= 24 / r; } }
    /** the dragon body stretches into a whip along heading q, lagging more toward the tail; k: how tightly it follows */
    puppet(q, delay_, k) { const b = this.b; this.seg.forEach((s, i) => { const [x, y] = dir(q - b.s * delay_ * i), R = 1.4 + i * .98; s.x += (b.x + x * R - s.x) * k; s.y += (b.y + y * R - s.y) * k; s.z += (Math.max(.6, 1.15 - .05 * i) - s.z) * k; }); }
    follow() { let q = this.b, d = 1.45; const [x, y] = dir(this.b.aimLow); q = { x: q.x - x * .3, y: q.y - y * .3, z: q.z }; for (let i = 0; i < this.seg.length; i++) { const s = this.seg[i]; let ex = s.x - q.x, ey = s.y - q.y, ez = s.z - q.z; ez += .012 * Math.sin(this.t * 3 - i * .8); const l = hyp(ex, ey, ez) || 1; s.x = q.x + ex / l * d; s.y = q.y + ey / l * d; s.z = Math.max(this.b.groundZ ?? .55, q.z + ez / l * d); q = s; d = SEG_GAP * (1 - .025 * i); } }

    /** the three ranking counts: dodging, speed, style. h: rank 0 (S) to 3 (C); them: how much more is needed for the next rank */
    get rankRows() {
      const d = this.tally, check_ = (v, B) => { const i = B.findIndex(x => v >= x); return i < 0 ? 3 : i; }, dodge = d.timesHit / this.element_, hn = [...DODGE_TIER, 1 / 0].findIndex(x => dodge <= x), beat = d.tg ? d.precise / d.tg : 0, speedRank = check_(beat, TIER_FAST), keyGroup = d.freeMode ? d.formSum / d.freeMode : 0, styleRank = check_(keyGroup, PEACE_STEPS);
      return { dodge: { h: hn, addFoe: hn ? Math.max(1, d.timesHit - Math.floor(DODGE_TIER[hn - 1] * this.element_)) : 0 }, fast: { h: speedRank, addFoe: speedRank ? Math.max(1, Math.ceil(d.tg - d.precise / TIER_FAST[speedRank - 1])) : 0 }, detail_: { h: styleRank, addFoe: styleRank ? PEACE_STEPS[styleRank - 1] - keyGroup : 0 } };
    }
    get rank() { if (this.autoPlay && !this.freeMode2) return this.autoPlay.rank; if (this.tally.revived2) return "C"; const b = this.rankRows, t = 9 - b.dodge.h - b.fast.h - b.detail_.h, i = TONE.findIndex(x => t >= x); return RANK_LETTERS[i < 0 ? 3 : i]; }
  }
  const api = { Arena, Script, WINDUP2, ROW, COUNTER_WINDOW, CRAWL, INK, FOES, THRESHOLDS, EXHAUSTED, ULTIMATE, DIVE_HEIGHT, PARRY_WINDOW, DODGE_REGEN, REVIVE, ARENA_R, CS, NSEG, SEG_GAP, dir, ang, wrap, turn, clamp, lerp };
  if (typeof module !== "undefined") module.exports = api; else root.HFreeRoam = api;
})(typeof self !== "undefined" ? self : this);
