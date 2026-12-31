/* Move practice in the first stage of each chapter: a staged segment like Auto. The opponent stands still, you are placed correctly, time slows while waiting for input,
   try every move of your current animal in turn, then both sides reset and fight for real. Doesn't touch the screen, so it can be tested in node (test_lessons.js).
   "Practice attacks" (for perfect dodge and counter) are launched by the lesson right after the press, so any press time lands on beat. */
(function (root) {
  const hyp = Math.hypot, TOUCH_ = .25;      // TOUCH_: world speed while waiting for input
  /* id: move name in moves.js ("jump" and "snow1..3" are special); movie: buttons to press in order; xa: distance from the opponent; don: after which press the opponent attacks, and how */
  const STEPS = [
    { id: "high_", movie: ["J", "J", "J"], far_: 2.2 },
    { id: "throwAttack", movie: ["K"], far_: 7, name_: "Ném sen", desc: "Bấm nhanh một cái để đánh từ xa." },
    { id: "bell", movie: ["K"], far_: 7, hold2: true },
    { id: "jump", movie: ["N", "N"], far_: 5, name_: "Nhảy", desc: "Bấm một lần để nhảy, lần nữa giữa không để nhảy tiếp." },
    { id: "slam", movie: ["N", "J", "J", "J", "J"], far_: 2.6, chain2: true },
    { id: "dodge", movie: ["L"], far_: 3, attack_: { 1: "beamFx" } },
    { id: "dive", movie: ["L", "J"], far_: 2.6, attack_: { 1: "beamFx" }, chain2: true },
    { id: "dash2", movie: ["L", "J"], far_: 5, darkness: true, chain2: true },
    { id: "counterHit2", movie: ["J"], far_: 2.2, attack_: { 1: "bash" } },
    { id: "snow1", movie: ["U"], far_: 6, rage: 1 },
    { id: "snow2", movie: ["U"], far_: 6, rage: 2 },
    { id: "snow3", movie: ["U"], far_: 6, rage: 3 }];

  class Lesson {
    constructor(A) { this.A = A; this.i = -1; this.n = 0; this.rush = false; this.slot_ = 0; this.lang = 0; this.timers = []; this.autoPlay = null; this.t = 0; this.solve = A.solve; A.solve = true; A.tap = { attack_: "still", phase: 1, speed_: 1 }; }      // solve: during the lesson, lift the zodiac curse, so legs don't petrify or drift midway
    get hooks() { return this.i >= 0 && !this.rush ? STEPS[this.i] : null; }
    get comboTotal() { return STEPS.length; }
    /** the button to press now, null while watching the move play out */
    get drought() { const b = this.hooks; const m = this.A.m, gain_ = m.st === "walk" || this.n > 0 && /^(high_|fire|dodge)$/.test(m.st);      // presses while busy don't register, so only prompt when a move can be made
      return b && !this.autoPlay && this.n < b.movie.length && !m.charging && !this.A.buf && gain_ ? b.movie[this.n] : null; }
    setPhase() {
      const A = this.A; this.i++; this.n = 0; this.fail2 = 0; this.slot_ = 0; this.lang = 0; this.timers = []; if (this.i >= STEPS.length) { this.expire(); return; }
      A.emit("ropeTie", this.i); this.race_();
    }
    /** move you to this step's position and fill the needed meters */
    race_() {
      const A = this.A, m = A.m, b = STEPS[this.i], f = A.focus, r = (A.D && A.D.r) || 1.6, dx = m.x - f.x, dy = m.y - f.y, l = hyp(dx, dy) || 1, d = b.far_ + r, ux = l > .5 ? dx / l : 0, uy = l > .5 ? dy / l : -1;
      let x = f.x + ux * d, y = f.y + uy * d; const R = hyp(x, y) / 18; if (R > 1) { x = f.x - ux * d; y = f.y - uy * d; const k = Math.max(1, hyp(x, y) / 18); x /= k; y /= k; }      // near the edge of the lake, stand on the other side
      this.autoPlay = { x0: m.x, y0: m.y, x, y, t: 0 }; A.h = []; m.hp = m.max; m.lotusPower = 100; m.cdShot = m.cdDodge = m.cdDash = 0; m.combo = -1; m.comboT = 0; A.buf = null; m.rage = (b.rage || 0) * 100;
    }
    accept_(k) {
      const A = this.A; if (A.mode !== "strike_" || k !== this.drought) return false; const b = this.hooks;
      A.press(k); this.lang = 0; if (b.hold2) return true;      // hold moves: counted on release
      this.n++; if (b.attack_ && b.attack_[this.n]) this.timers.push({ t: .05, src: b.attack_[this.n] }); return true;
    }
    letGo(k) { const A = this.A, b = this.hooks; if (b && b.hold2 && k === "K" && A.m.charging) { if (A.m.hold2 >= A.fullHold) this.n++; this.lang = 0; } A.release(k); }
    /** dt: real seconds; inp: controls, unused since the lesson decides */
    step(dt) {
      const A = this.A, m = A.m; if (this.rush) return; if (A.mode === "enter") { A.step(dt); return; }
      if (this.i < 0) this.setPhase(); if (this.rush) return; const b = STEPS[this.i], isFree = A.mode === "strike_" && m.st === "walk" && !A.buf;
      if (this.autoPlay) { const s = this.autoPlay; s.t += dt; const u = Math.min(1, s.t / .45), e = u * u * (3 - 2 * u); m.x = s.x0 + (s.x - s.x0) * e; m.y = s.y0 + (s.y - s.y0) * e; m.z = 0; m.vx = m.vy = m.vz = 0; m.jump = 0; m.a = Math.atan2(A.focus.x - m.x, m.y - A.focus.y); A.step(dt * TOUCH_, { x: 0, y: 0 }); if (u >= 1) this.autoPlay = null; return; }
      const pose_ = !isFree || m.charging || this.timers.length || this.n >= b.movie.length, k = pose_ ? 1 : TOUCH_, d = dt * k; let inp = { x: 0, y: 0 };
      if (b.darkness && this.n === 1) { const f = A.focus, l = hyp(f.x - m.x, f.y - m.y) || 1; inp = { x: (f.x - m.x) / l, y: (f.y - m.y) / l }; }
      // pressed while unable to attack and the wait is about to expire: treat as not pressed
      if (A.buf && A.buf.t <= d && this.n > 0) { this.n--; this.timers = []; }
      A.step(d, inp); if (A.mode === "strike_") A.h = [];
      for (const h of this.timers) if ((h.t -= d) <= 0) { if (h.src === "bash") m.iv = 0; A.hurtCat(8, A.b.x, A.b.y, h.src); } this.timers = this.timers.filter(h => h.t > 0);
      const still = A.mode === "strike_" && m.st === "walk" && m.z <= .35 && !A.buf && !m.charging && !this.timers.length;
      if (this.n >= b.movie.length) { if ((this.slot_ += still ? dt : 0) > .7) this.setPhase(); return; }
      // chain broken midway (landed, window closed): restart the step; after three breaks skip it to avoid getting stuck
      if (b.chain2 && this.n > 0 && still) { if ((this.lang += d) > .9) { this.n = 0; this.lang = 0; if (++this.fail2 >= 3) this.setPhase(); else this.race_(); } } else this.lang = 0;
    }
    expire() {
      const A = this.A, m = A.m, b = A.b; this.rush = true; A.tap = null; A.solve = this.solve; if (!this.solve) A.layer = undefined; m.upgrade_ = 0; A.h = []; A.p = []; A.hoa = []; A.buf = null; A.timers = [];
      b.hp = b.max; b.phase = 1; b.poise = 0; A.set("resting", 1.6); m.hp = m.max; m.rage = 0; m.lotusPower = 30; m.charging = false; m.hold2 = 0; m.iv = 1.5;
      A.score = 0; A.chain = 0; A.best = 0; A.t = 0; A.pd = 0; A.near_ = []; for (const k in A.tally) if (typeof A.tally[k] === "number" && k !== "precise") A.tally[k] = 0; A.emit("ropeDone");
    }
  }
  const api = { STEPS, Lesson }; if (typeof module !== "undefined") module.exports = api; else root.HLesson = api;
})(typeof self !== "undefined" ? self : this);
