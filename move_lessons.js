/* Move practice in the first stage of each chapter: a staged segment like Auto. The opponent stands still, you are placed correctly, time slows while waiting for input,
   try every move of your current animal in turn, then both sides reset and fight for real. Doesn't touch the screen, so it can be tested in node (test_lessons.js).
   "Practice attacks" (for perfect dodge and counter) are launched by the lesson right after the press, so any press time lands on beat. */
(function (root) {
  const hyp = Math.hypot, CHAM = .25;      // CHAM: world speed while waiting for input
  /* id: move name in moves.js ("nhay" and "tuyet1..3" are special); phim: buttons to press in order; xa: distance from the opponent; don: after which press the opponent attacks, and how */
  const BUOC = [
    { id: "cao", phim: ["J", "J", "J"], xa: 2.2 },
    { id: "nem", phim: ["K"], xa: 7, ten: "Ném sen", ta: "Bấm nhanh một cái để đánh từ xa." },
    { id: "chuong", phim: ["K"], xa: 7, giu: true },
    { id: "nhay", phim: ["N", "N"], xa: 5, ten: "Nhảy", ta: "Bấm một lần để nhảy, lần nữa giữa không để nhảy tiếp." },
    { id: "bo", phim: ["N", "J", "J", "J", "J"], xa: 2.6, lien: true },
    { id: "ne", phim: ["L"], xa: 3, don: { 1: "tia" } },
    { id: "tram", phim: ["L", "J"], xa: 2.6, don: { 1: "tia" }, lien: true },
    { id: "luot", phim: ["L", "J"], xa: 5, toi: true, lien: true },
    { id: "phandon", phim: ["J"], xa: 2.2, don: { 1: "dam" } },
    { id: "tuyet1", phim: ["U"], xa: 6, no: 1 },
    { id: "tuyet2", phim: ["U"], xa: 6, no: 2 },
    { id: "tuyet3", phim: ["U"], xa: 6, no: 3 }];

  class Lop {
    constructor(A) { this.A = A; this.i = -1; this.n = 0; this.xong = false; this.cho = 0; this.lang = 0; this.hen = []; this.tu = null; this.t = 0; this.giai = A.giai; A.giai = true; A.tap = { don: "yen", pha: 1, toc: 1 }; }      // giai: during the lesson, lift the zodiac curse, so legs don't petrify or drift midway
    get buoc() { return this.i >= 0 && !this.xong ? BUOC[this.i] : null; }
    get tong() { return BUOC.length; }
    /** the button to press now, null while watching the move play out */
    get can() { const b = this.buoc; const m = this.A.m, duoc = m.st === "di" || this.n > 0 && /^(cao|ban|ne)$/.test(m.st);      // presses while busy don't register, so only prompt when a move can be made
      return b && !this.tu && this.n < b.phim.length && !m.nap && !this.A.buf && duoc ? b.phim[this.n] : null; }
    sang() {
      const A = this.A; this.i++; this.n = 0; this.hong = 0; this.cho = 0; this.lang = 0; this.hen = []; if (this.i >= BUOC.length) { this.het(); return; }
      A.emit("daybuoc", this.i); this.dua();
    }
    /** move you to this step's position and fill the needed meters */
    dua() {
      const A = this.A, m = A.m, b = BUOC[this.i], f = A.focus, r = (A.D && A.D.r) || 1.6, dx = m.x - f.x, dy = m.y - f.y, l = hyp(dx, dy) || 1, d = b.xa + r, ux = l > .5 ? dx / l : 0, uy = l > .5 ? dy / l : -1;
      let x = f.x + ux * d, y = f.y + uy * d; const R = hyp(x, y) / 18; if (R > 1) { x = f.x - ux * d; y = f.y - uy * d; const k = Math.max(1, hyp(x, y) / 18); x /= k; y /= k; }      // near the edge of the lake, stand on the other side
      this.tu = { x0: m.x, y0: m.y, x, y, t: 0 }; A.h = []; m.hp = m.max; m.sen = 100; m.cdBan = m.cdNe = m.cdLuot = 0; m.combo = -1; m.comboT = 0; A.buf = null; m.no = (b.no || 0) * 100;
    }
    nhan(k) {
      const A = this.A; if (A.mode !== "danh" || k !== this.can) return false; const b = this.buoc;
      A.press(k); this.lang = 0; if (b.giu) return true;      // hold moves: counted on release
      this.n++; if (b.don && b.don[this.n]) this.hen.push({ t: .05, src: b.don[this.n] }); return true;
    }
    tha(k) { const A = this.A, b = this.buoc; if (b && b.giu && k === "K" && A.m.nap) { if (A.m.giu >= A.tuGiu) this.n++; this.lang = 0; } A.release(k); }
    /** dt: real seconds; inp: controls, unused since the lesson decides */
    step(dt) {
      const A = this.A, m = A.m; if (this.xong) return; if (A.mode === "vao") { A.step(dt); return; }
      if (this.i < 0) this.sang(); if (this.xong) return; const b = BUOC[this.i], ranh = A.mode === "danh" && m.st === "di" && !A.buf;
      if (this.tu) { const s = this.tu; s.t += dt; const u = Math.min(1, s.t / .45), e = u * u * (3 - 2 * u); m.x = s.x0 + (s.x - s.x0) * e; m.y = s.y0 + (s.y - s.y0) * e; m.z = 0; m.vx = m.vy = m.vz = 0; m.nhay = 0; m.a = Math.atan2(A.focus.x - m.x, m.y - A.focus.y); A.step(dt * CHAM, { x: 0, y: 0 }); if (u >= 1) this.tu = null; return; }
      const dang = !ranh || m.nap || this.hen.length || this.n >= b.phim.length, k = dang ? 1 : CHAM, d = dt * k; let inp = { x: 0, y: 0 };
      if (b.toi && this.n === 1) { const f = A.focus, l = hyp(f.x - m.x, f.y - m.y) || 1; inp = { x: (f.x - m.x) / l, y: (f.y - m.y) / l }; }
      // pressed while unable to attack and the wait is about to expire: treat as not pressed
      if (A.buf && A.buf.t <= d && this.n > 0) { this.n--; this.hen = []; }
      A.step(d, inp); if (A.mode === "danh") A.h = [];
      for (const h of this.hen) if ((h.t -= d) <= 0) { if (h.src === "dam") m.iv = 0; A.hurtCat(8, A.b.x, A.b.y, h.src); } this.hen = this.hen.filter(h => h.t > 0);
      const yen = A.mode === "danh" && m.st === "di" && m.z <= .35 && !A.buf && !m.nap && !this.hen.length;
      if (this.n >= b.phim.length) { if ((this.cho += yen ? dt : 0) > .7) this.sang(); return; }
      // chain broken midway (landed, window closed): restart the step; after three breaks skip it to avoid getting stuck
      if (b.lien && this.n > 0 && yen) { if ((this.lang += d) > .9) { this.n = 0; this.lang = 0; if (++this.hong >= 3) this.sang(); else this.dua(); } } else this.lang = 0;
    }
    het() {
      const A = this.A, m = A.m, b = A.b; this.xong = true; A.tap = null; A.giai = this.giai; if (!this.giai) A.lop = undefined; m.nang = 0; A.h = []; A.p = []; A.hoa = []; A.buf = null; A.hen = [];
      b.hp = b.max; b.pha = 1; b.the = 0; A.set("nghi", 1.6); m.hp = m.max; m.no = 0; m.sen = 30; m.nap = false; m.giu = 0; m.iv = 1.5;
      A.score = 0; A.chuoi = 0; A.best = 0; A.t = 0; A.pd = 0; A.gan = []; for (const k in A.dem) if (typeof A.dem[k] === "number" && k !== "chuan") A.dem[k] = 0; A.emit("dayxong");
    }
  }
  const api = { BUOC, Lop }; if (typeof module !== "undefined") module.exports = api; else root.HDay = api;
})(typeof self !== "undefined" ? self : this);
