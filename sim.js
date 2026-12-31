/* Game rules (never touches screen or sound, so it can be tested automatically in node).
   Film time is measured by "g" = frame number (24 frames per second). */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerpk = (g, pts) => {
    if (g <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [a, x] = pts[i - 1], [b, y] = pts[i];
      if (g <= b) return x + (y - x) * (g - a) / Math.max(1e-6, b - a);
    }
    return pts[pts.length - 1][1];
  };
  // slow: film speed while waiting for input; early: how many seconds early a press may be; grace: how late it may be; drain: how hard the monster pushes
  const LEVELS = {
    goat2:     { name_: "Dễ",     slow: .72, early: 9,   perfect: .16, great: .34, grace: .50, dmg: 12, tap: .056, drain: .060, holdTime: 9 },
    regular: { name_: "Thường", slow: 1,   early: .62, perfect: .12, great: .26, grace: .34, dmg: 20, tap: .046, drain: .110, holdTime: 6.5 },
    hard:    { name_: "Khó",    slow: 1.3, early: .40, perfect: .09, great: .19, grace: .22, dmg: 34, tap: .042, drain: .150, holdTime: 4.5, shuffle: true }
  };
  const GRADE = { perfect: ["HOÀN HẢO!", 1000, 1.25], great: ["TUYỆT!", 700, 1], good: ["ĐƯỢC!", 400, .8] };

  class Sim {
    constructor(data, level = "regular", emit = () => {}, rnd = Math.random) {
      this.D = data; this.emit = emit; this.rnd = rnd; this.setLevel(level); this.reset();
    }
    setLevel(l) { this.levelId = l; this.L = LEVELS[l]; }
    reset(fromIntro = true) {
      this.g = fromIntro ? 0 : 236; this.q = -1; this.mode = "play"; this.hp = 100; this.score = 0; this.streak = 0; this.best = 0;
      this.taps0 = 0; this.revived = 0; this.count = { perfect: 0, great: 0, good: 0, miss: 0, wrong: 0 }; this.taps = 0; this.retries = 0; this.next = 0; this.bossG = 0; this.t = 0; this.over = 0;
      while (!fromIntro && this.D.qte[this.next].p < this.g) this.next++;
      this.keys = this.D.qte.map(q => this.L.shuffle && q.type === "tap" && !q.free ? "JKL"[Math.floor(this.rnd() * 3)] : q.key);
      this.power = 1; this.clearQ();
    }
    clearQ() { this.wait = 0; this.age = 0; this.u = 0; this.pos = .5; this.push = false; this.held = false; this.stall = 0; }
    get Q() { return this.q >= 0 ? this.D.qte[this.q] : null; }
    get key() { return this.q >= 0 ? this.keys[this.q] : null; }
    get checkpoint() { return this.next; }
    /** seconds left to the beat (negative = late) */
    get toBeat() { const q = this.Q; return this.wait > 0 ? -this.wait : (q.p - this.g) / (this.D.fps * q.rate * this.L.slow); }

    get lead() { const q = this.Q; return (q.p - q.a) / (this.D.fps * q.rate * this.L.slow); }
    advance(d) { const a = this.g; this.g = Math.min(this.D.total - 1, this.g + d); this.bossG = Math.max(this.bossG, this.g); this.emit("cross", a, this.g); }
    step(dt) {
      if (this.mode === "pause" || this.mode === "over" || this.mode === "win") return;
      this.t += dt;
      const F = this.D.fps;
      if (this.mode === "miss") { this.wait += dt; if (this.wait > .75) { if (this.hp <= 0) { this.mode = "over"; this.emit("over"); } else this.startRewind(); } return; }
      if (this.mode === "rewind") {
        this.g = Math.max(this.back, this.g - dt * 72);
        if (this.g <= this.back) { this.mode = "play"; this.clearQ(); this.emit("resume"); }
        return;
      }
      if (this.mode === "dash") {                       // hit before the beat: the film speeds ahead to the impact point
        const p = this.dashTo, left = p - this.g; this.dashT -= dt;
        if (this.dashT <= 0 || left <= 0) { this.advance(Math.max(0, left)); this.mode = "play"; } else this.advance(left * Math.min(1, dt / this.dashT));
        return;
      }
      if (this.mode === "play") {
        const q = this.D.qte[this.next];
        let d = F * dt;
        if (q && this.g + d >= q.a) { this.advance(q.a - this.g); this.q = this.next; this.clearQ(); this.mode = "qte"; this.emit("prompt", q); return; }
        this.advance(d);
        if (this.g >= this.D.total - 1.01) { this.mode = "win"; this.emit("win"); }
        return;
      }
      // ---- waiting for the player
      const q = this.Q; this.age += dt;
      if (q.type === "tap") {
        const left = q.p - this.g;
        if (left > 1e-6) this.advance(Math.min(left, F * dt * q.rate * this.L.slow));
        else if ((this.wait += dt) > this.L.grace + (q.free ? 1.2 : 0)) this.miss("CHẬM MẤT RỒI!");
      } else if (q.type === "hold") {
        this.u = clamp(this.u + dt * (this.held ? 1 / 2.1 : -1 / 1.4)); this.g = q.a + (q.p - q.a) * this.u;
        if (this.u >= 1) { this.g = q.p; this.hit("perfect", "ĐẦY SEN LỰC!"); } else if (this.age > this.L.holdTime) this.miss("GIÁP UYÊN BẮN TRƯỚC!");
      } else this.stepMash(dt, q);
    }
    stepMash(dt, q) {
      const C = this.D.clash;
      if (!this.push) {                                 // the monster has the upper hand at first; an early press adds momentum
        this.advance(Math.min(q.low - this.g, this.D.fps * dt)); this.pos = lerpk(this.g, C);
        if (this.g >= q.low - 1e-3) { this.push = true; this.pos += Math.min(.16, this.taps0 * .012); this.emit("danger"); }
        return;
      }
      this.pos -= this.L.drain * dt;
      if (this.pos >= .98) { this.advance(q.p - this.g); this.hit("perfect", "BỨT PHÁ!"); return; }
      if (this.pos <= .04) { this.miss("BỊ ĐẨY LÙI!"); return; }
      // the film follows the palm blast's position: mash fast to advance, let go to fall back
      const up = C.filter(c => c[0] >= q.low - .01), inv = up.map(c => [c[1], c[0]]), target = lerpk(this.pos, inv), gap = target - this.g;
      if (gap > 0) this.advance(Math.min(gap, 70 * dt)); else if (gap < -5) this.g = Math.max(q.low, this.g - 16 * dt);
    }
    press(k) {
      if (this.mode !== "qte") return;
      const q = this.Q, good = k === "*" || k === this.key;
      if (q.type === "mash") {
        if (!good) return;
        this.taps++; this.taps0 = (this.taps0 || 0) + 1; this.score += 50; if (this.push) this.pos = Math.min(1, this.pos + this.L.tap * (1 + .08 * Math.max(0, this.age - 7))); this.emit("tap", this.pos); return;
      }
      if (!good) { if (this.age > .5) { this.count.wrong++; this.miss("SAI NÚT!"); } return; }
      if (q.type === "hold") { this.held = true; this.emit("holdStart"); return; }
      const e = this.toBeat, a = Math.abs(e);
      if (a <= this.L.perfect) this.hit("perfect"); else if (a <= this.L.great) this.hit("great");
      else if (e < 0 || e <= this.L.early || q.free) this.hit("good"); else if (this.age > .22) this.miss("SỚM QUÁ!");
    }
    release(k) { if (this.mode === "qte" && this.Q.type === "hold" && this.held && (k === "*" || k === this.key)) { this.held = false; this.emit("holdEnd"); } }
    hit(grade, text) {
      const q = this.Q; this.count[grade]++; this.streak++; this.best = Math.max(this.best, this.streak);
      this.score += Math.round(GRADE[grade][1] * (1 + .1 * Math.min(10, this.streak - 1))); this.power = GRADE[grade][2];
      const i = this.q; this.next = this.q + 1; this.q = -1; this.taps0 = 0;
      this.dashTo = q.p; this.dashT = .07; this.mode = this.g < q.p - .01 ? "dash" : "play";
      this.emit("hit", { q, i, grade, text: text || GRADE[grade][0] });
    }
    miss(why) {
      const q = this.Q; this.count.miss++; this.streak = 0; this.taps0 = 0;
      if (!q.free) this.hp = Math.max(0, this.hp - this.L.dmg);
      this.back = this.q; this.mode = "miss"; this.wait = 0; this.emit("miss", { q, why });
    }
    startRewind() {
      const i = this.next, prev = i ? this.D.qte[i - 1].p : 0; this.q = -1; this.retries++;
      this.back = Math.max(prev + .01, this.D.qte[i].a - 14); this.mode = "rewind"; this.emit("rewind");
    }
    /** resume from where you lost */
    revive() { this.hp = 60; this.score = Math.floor(this.score / 2); this.revived = (this.revived || 0) + 1; this.startRewind(); }
    get bossHp() { return lerpk(this.bossG, this.D.bhp); }
    get rank() {
      const c = this.count, n = c.perfect + c.great + c.good;
      if (this.revived) return "C";
      return c.miss === 0 && c.perfect >= .75 * n ? "S" : c.miss <= 1 ? "A" : c.miss <= 4 ? "B" : "C";
    }
  }
  const api = { Sim, LEVELS, lerpk, clamp };
  if (typeof module !== "undefined") module.exports = api; else root.HSim = api;
})(typeof self !== "undefined" ? self : this);
