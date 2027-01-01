/* Tập chiêu ở chặng đầu của mỗi chương: một đoạn dàn sẵn như Tự chạy. Đối thủ đứng yên, mình được đưa vào đúng chỗ, thời gian chậm lại chờ bấm,
   thử lần lượt những chiêu con đang nhập vai dùng được (chương mèo thì bỏ qua chiêu chưa học), rồi trả hai bên về như cũ và đánh thật. Không đụng tới màn hình nên chạy thử được bằng node (thu_day.js).
   Đòn "đánh thử" (để né chuẩn và phản đòn) do bài tự ra ngay sau khi bấm, nên bấm lúc nào cũng trúng nhịp. */
(function (root) {
  const hyp = Math.hypot, CHAM = .25;      // CHAM: tốc độ thế giới trong lúc chờ bấm
  /* id: tên chiêu trong chieu.js ("nhay" và "tuyet1..3" đặt riêng); phim: nút phải bấm lần lượt; xa: đứng cách đối thủ bao xa; don: sau lần bấm thứ mấy thì đối thủ đánh thử, bằng kiểu gì */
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
    constructor(A) { this.A = A; this.ds = BUOC.filter(b => !A.khoa.has(b.id) && !(b.no > A.capToi)); this.i = -1; this.n = 0; this.xong = false; this.cho = 0; this.lang = 0; this.hen = []; this.tu = null; this.t = 0; this.giai = A.giai; A.giai = true; A.tap = { don: "yen", pha: 1, toc: 1 }; }      // giai: trong bài thì tạm gỡ án của con giáp, khỏi chân hoá đá hay đi lệch giữa chừng
    get buoc() { return this.i >= 0 && !this.xong ? this.ds[this.i] : null; }
    get tong() { return this.ds.length; }
    /** nút đang cần bấm, null là đang xem đòn chạy */
    get can() { const b = this.buoc; const m = this.A.m, duoc = m.st === "di" || this.n > 0 && /^(cao|ban|ne)$/.test(m.st);      // bấm lúc mình còn bận thì không ăn, nên chỉ nhắc khi ra được đòn
      return b && !this.tu && this.n < b.phim.length && !m.nap && !this.A.buf && duoc ? b.phim[this.n] : null; }
    sang() {
      const A = this.A; this.i++; this.n = 0; this.hong = 0; this.cho = 0; this.lang = 0; this.hen = []; if (this.i >= this.ds.length) { this.het(); return; }
      A.emit("daybuoc", this.i); this.dua();
    }
    /** đưa mình tới đúng chỗ của bước này, đổ đầy những thanh cần dùng */
    dua() {
      const A = this.A, m = A.m, b = this.ds[this.i], f = A.focus, r = (A.D && A.D.r) || 1.6, dx = m.x - f.x, dy = m.y - f.y, l = hyp(dx, dy) || 1, d = b.xa + r, ux = l > .5 ? dx / l : 0, uy = l > .5 ? dy / l : -1;
      let x = f.x + ux * d, y = f.y + uy * d; const R = hyp(x, y) / 18; if (R > 1) { x = f.x - ux * d; y = f.y - uy * d; const k = Math.max(1, hyp(x, y) / 18); x /= k; y /= k; }      // sát mép hồ thì đứng sang phía bên kia
      this.tu = { x0: m.x, y0: m.y, x, y, t: 0 }; A.h = []; m.hp = m.max; m.sen = 100; m.cdBan = m.cdNe = m.cdLuot = 0; m.combo = -1; m.comboT = 0; A.buf = null; m.no = (b.no || 0) * 100;
    }
    nhan(k) {
      const A = this.A; if (A.mode !== "danh" || k !== this.can) return false; const b = this.buoc;
      A.press(k); this.lang = 0; if (b.giu) return true;      // chiêu giữ: tính lúc thả
      this.n++; if (b.don && b.don[this.n]) this.hen.push({ t: .05, src: b.don[this.n] }); return true;
    }
    tha(k) { const A = this.A, b = this.buoc; if (b && b.giu && k === "K" && A.m.nap) { if (A.m.giu >= A.tuGiu) this.n++; this.lang = 0; } A.release(k); }
    /** dt: giây thật; inp: cần điều khiển, bài tự quyết nên không dùng */
    step(dt) {
      const A = this.A, m = A.m; if (this.xong) return; if (A.mode === "vao") { A.step(dt); return; }
      if (this.i < 0) this.sang(); if (this.xong) return; const b = this.ds[this.i], ranh = A.mode === "danh" && m.st === "di" && !A.buf;
      if (this.tu) { const s = this.tu; s.t += dt; const u = Math.min(1, s.t / .45), e = u * u * (3 - 2 * u); m.x = s.x0 + (s.x - s.x0) * e; m.y = s.y0 + (s.y - s.y0) * e; m.z = 0; m.vx = m.vy = m.vz = 0; m.nhay = 0; m.a = Math.atan2(A.focus.x - m.x, m.y - A.focus.y); A.step(dt * CHAM, { x: 0, y: 0 }); if (u >= 1) this.tu = null; return; }
      const dang = !ranh || m.nap || this.hen.length || this.n >= b.phim.length, k = dang ? 1 : CHAM, d = dt * k; let inp = { x: 0, y: 0 };
      if (b.toi && this.n === 1) { const f = A.focus, l = hyp(f.x - m.x, f.y - m.y) || 1; inp = { x: (f.x - m.x) / l, y: (f.y - m.y) / l }; }
      // nút bấm lúc chưa ra đòn được thì sắp hết hạn chờ: coi như chưa bấm
      if (A.buf && A.buf.t <= d && this.n > 0) { this.n--; this.hen = []; }
      A.step(d, inp); if (A.mode === "danh") A.h = [];
      for (const h of this.hen) if ((h.t -= d) <= 0) { if (h.src === "dam") m.iv = 0; A.hurtCat(8, A.b.x, A.b.y, h.src); } this.hen = this.hen.filter(h => h.t > 0);
      const yen = A.mode === "danh" && m.st === "di" && m.z <= .35 && !A.buf && !m.nap && !this.hen.length;
      if (this.n >= b.phim.length) { if ((this.cho += yen ? dt : 0) > .7) this.sang(); return; }
      // chuỗi bị đứt giữa chừng (đã đáp đất, hết cửa sổ) thì làm lại từ đầu bước; đứt ba lần thì cho qua bước, không để kẹt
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
