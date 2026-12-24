/* Luật trận đấu di chuyển tự do (không đụng tới màn hình, chạy thử được bằng node).
   Toạ độ giống Blender: x, y là mặt hồ, z hướng lên; góc a = 0 nhìn về -y. Thời gian tính bằng giây. */
(function (root) {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot;
  const wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y);
  const turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const RA = 21, CS = 1.15, NSEG = 11, SEGD = 1.0;
  // dmg: quái đánh đau cỡ nào; nhip: thời gian báo trước; mau: máu quái; nghi: quãng nghỉ giữa hai đòn
  const MUC = { de: { ten: "Dễ", dmg: .55, nhip: 1.3, mau: .8, nghi: 1.45 }, thuong: { ten: "Thường", dmg: 1, nhip: 1, mau: 1, nghi: 1 }, kho: { ten: "Khó", dmg: 1.5, nhip: .82, mau: 1.2, nghi: .62 } };
  const QUAI = { cua: { ten: "Giáp Uyên", hp: 5200 }, rong: { ten: "Đăng Long", hp: 3300 } }, MOC = [0, .68, .44], KIET = .2;      // MOC: máu còn bao nhiêu thì sang giai đoạn 2, 3
  const CAO = [{ d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .48, h: .18, dmg: 27, the: 5.5, nang: true }, { d: .44, h: .13, dmg: 66, the: 14, nang: true }];      // đòn thứ tư: trảm nguyệt, chỉ có sau khi né chuẩn
  const PHAN = { dam: 1, quet: 1, lao: 1 }, TPHAN = .19;      // đòn cận chiến có thể phản, và cửa sổ phản đòn (giây) tính từ lúc vung nhát đầu
  const TUYET = { T: 3.6, h0: 1.05, n: 9, buoc: .125, no: 2.8, dmg: .008, cuoi: .05 };      // tuyệt chiêu: tụ lực, 9 nhát chém, sen sao nổ
  const KET = [   // đòn kết liễu Đăng Long
    { type: "tap", key: "L", label: "NÉ!", lead: 1.25, x: 250, y: -40 }, { type: "tap", key: "J", label: "CÀO!", lead: 1.0, x: -260, y: 0 }, { type: "tap", key: "K", label: "BỔ XUỐNG!", lead: .95, x: 250, y: 60 },
    { type: "hold", key: "K", label: "", lead: 0, x: 0, y: -40 }, { type: "mash", key: "L", label: "", lead: 0, x: 0, y: -60 }];
  const DIEN = [.9, .75, .8, 1.0, 1.5];          // thời gian diễn sau mỗi bước

  /** Chuỗi bấm nút kết liễu; tên biến trùng với Sim để dùng chung phần vẽ nút. */
  class Ket {
    constructor(L, emit, hurt) { this.L = L; this.emit = emit; this.hurt = hurt; this.i = 0; this.mode = "dien"; this.t = 1.6; this.T = 1.6; this.pos = .5; this.u = 0; this.taps0 = 0; this.taps = 0; this.grades = []; this.clear(); }
    clear() { this.age = 0; this.wait = 0; this.held = false; this.push = false; this.u = 0; this.pos = .42; this.taps0 = 0; }
    get Q() { return this.mode === "qte" ? KET[this.i] : null; } get key() { return this.mode === "qte" ? KET[this.i].key : null; } get lead() { const q = KET[this.i]; return q.lead / Math.min(1.15, this.L.slow); }
    get toBeat() { return this.wait > 0 ? -this.wait : this.lead - this.age; }
    step(dt) {
      if (this.mode === "xong") return;
      if (this.mode === "dien" || this.mode === "truot") { this.t -= dt; if (this.t <= 0) { if (this.i >= KET.length) { this.mode = "xong"; this.emit("ketxong"); return; } this.mode = "qte"; this.clear(); this.emit("prompt", { q: this.Q, i: this.i }); } return; }
      const q = this.Q; this.age += dt;
      if (q.type === "tap") { if (this.age > this.lead && (this.wait += dt) > this.L.grace) this.miss("CHẬM MẤT RỒI!"); }
      else if (q.type === "hold") { this.u = clamp(this.u + dt * (this.held ? 1 / 1.9 : -1 / 1.4)); if (this.u >= 1) this.hit("perfect", "ĐẦY SEN LỰC!"); else if (this.age > this.L.holdTime) this.miss("RỒNG PHUN LỬA TRƯỚC!"); }
      else {
        if (!this.push) { this.pos -= .55 * dt; if (this.age > .5) { this.push = true; this.pos = .24 + Math.min(.16, this.taps0 * .012); this.emit("danger"); } return; }
        this.pos -= this.L.drain * dt; if (this.pos >= .98) this.hit("perfect", "BỨT PHÁ!"); else if (this.pos <= .03) this.miss("BỊ ĐẨY LÙI!");
      }
    }
    press(k) {
      if (this.mode !== "qte") return; const q = this.Q, good = k === "*" || k === q.key;
      if (q.type === "mash") { if (!good) return; this.taps++; this.taps0++; if (this.push) this.pos = Math.min(1, this.pos + this.L.tap * (1 + .08 * Math.max(0, this.age - 6))); this.emit("tap", this.pos); return; }
      if (!good) { if (this.age > .4) this.miss("SAI NÚT!"); return; }
      if (q.type === "hold") { this.held = true; return; }
      const e = this.toBeat, a = Math.abs(e); if (a <= this.L.perfect) this.hit("perfect"); else if (a <= this.L.great) this.hit("great"); else if (e < 0 || e <= this.L.early) this.hit("good"); else if (this.age > .22) this.miss("SỚM QUÁ!");
    }
    release(k) { if (this.held && (k === "*" || k === "K")) this.held = false; }
    hit(g, text) { const q = this.Q, i = this.i; this.grades.push(g); this.i++; this.mode = "dien"; this.t = this.T = DIEN[i]; this.held = false; this.emit("kethit", { q, i, grade: g, text: text || { perfect: "HOÀN HẢO!", great: "TUYỆT!", good: "ĐƯỢC!" }[g] }); }
    miss(why) { const q = this.Q; this.held = false; this.mode = "truot"; this.t = this.T = 1.0; this.emit("ketmiss", { q, why }); this.hurt(); }
  }

  /** Chế độ tự chạy: mèo tự di chuyển, người chơi chỉ bấm đúng nhịp. Tên biến trùng với Sim/Ket để dùng chung phần vẽ nút.
      Ở chế độ này va chạm hình học không gây sát thương; trúng hay né do nhịp bấm quyết định. */
  const DIEM = { perfect: [1000, 1.25], great: [700, 1], good: [400, .8] };
  class Tu {
    constructor(A) { this.A = A; this.L = A.QL; this.count = { perfect: 0, great: 0, good: 0, miss: 0 }; this.streak = 0; this.n = 0; this.ben = 1; this.dong(); }
    dong() { this.mode = "nghi"; this.q = null; this.k = null; this.hen = null; this.viec = []; this.mua = 0; this.nem = 0; this.cho = .5; this.st = ""; this.clear(); }
    clear() { this.age = 0; this.wait = 0; this.held = false; this.push = false; this.u = 0; this.pos = .5; this.taps0 = 0; this.lead = 1; }
    get Q() { return this.mode === "qte" ? this.q : null; } get key() { return this.mode === "qte" ? this.k : null; } get toBeat() { return this.wait > 0 ? -this.wait : this.lead - this.age; }
    get giuQuai() { const s = this.A.b.st; return (s === "met" || s === "choang" || (s === "nghi" && (this.den().length > 0 || this.viec.length > 0 || this.mode === "qte"))) && (this.viec.length > 0 || this.mua > 0 || (this.mode === "qte" && this.q.viec !== "ne") || s === "nghi" || this.A.p.some(p => p.k === "sen")); }
    den() { return this.A.p.filter(p => p.k === "den" && !p.phan); }
    mo(viec, type, key, label, lead, o = {}) { this.ben = -this.ben; this.n++; this.clear(); this.lead = lead; this.q = { viec, type, key, label, x: type === "hold" ? 0 : 250 * this.ben, y: type === "hold" ? -40 : -20, ...o }; this.k = this.L.shuffle && type === "tap" ? "JKL"[Math.floor(this.A.rnd() * 3)] : key; this.mode = "qte"; this.A.emit("prompt", { q: this.q, i: this.n }); }
    press(k) {
      if (this.mode !== "qte") return; const good = k === "*" || k === this.k; if (!good) { if (this.age > .4) this.miss("SAI NÚT!"); return; } if (this.q.type === "hold") { this.held = true; return; }
      const e = this.toBeat, a = Math.abs(e); if (a <= this.L.perfect) this.hit("perfect"); else if (a <= this.L.great) this.hit("great"); else if (e < 0 || e <= this.L.early) this.hit("good"); else if (this.age > .22) this.miss("SỚM QUÁ!");
    }
    release(k) { if (this.held && (k === "*" || k === "K")) this.held = false; }
    hit(g, text) {
      const A = this.A, m = A.m, q = this.q; this.mode = "nghi"; this.held = false; m.nap = false; this.count[g]++; this.streak++; A.score += Math.round(DIEM[g][0] * (1 + .1 * Math.min(10, this.streak - 1))); A.heSo = DIEM[g][1] * 1.5; this.cho = .3;
      A.emit("tuhit", { q, key: this.k, grade: g, text: text || { perfect: "HOÀN HẢO!", great: "TUYỆT!", good: "ĐƯỢC!" }[g] });
      if (q.viec === "ne") { this.hen = { h: q.h, st: A.b.st, ok: true, g }; return; }
      if (q.viec === "den") { const e = q.den[0], l = hyp(e.x - m.x, e.y - m.y) || 1, go = Math.max(0, l - 1.2) / .11; m.a = ang(e.x - m.x, e.y - m.y); m.vx = (e.x - m.x) / l * go; m.vy = (e.y - m.y) / l * go; m.vz = 0; m.combo = (m.combo + 1) % 2; m.st = "cao"; m.t = 0; m.d = CAO[0].d; m.daCao = true; A.emit("vung", m.combo); for (const p of q.den) { p.phan = true; p.t = 0; A.dem.phan++; A.score += 200; A.emit("phan", p); } return; }
      if (q.ra === "nem") { this.nem = 3; m.cdBan = 0; } else if (q.ra === "cao") { this.mua = 3; m.khong = 0; m.combo = -1; m.comboT = 0; } else { m.sen = 100; m.cdBan = 0; if (q.type === "hold") A.heSo = 2.6; A.buf = { k: "K2", t: .4 }; }
    }
    miss(why) {
      const A = this.A, q = this.q; this.mode = "nghi"; this.held = false; A.m.nap = false; this.count.miss++; this.streak = 0; this.viec = []; this.cho = .45; A.emit("tumiss", { q, why });
      if (q.viec === "ne") this.hen = { h: q.h, st: A.b.st, ok: false }; if (q.viec === "den") { const e = q.den[0]; for (const p of q.den) p.fuse = .02; A.hurtCat(13, e.x, e.y, "den", true); }
    }
    /** chạy mỗi bước khi đang đánh; trả về hướng chạy của mèo */
    step(dt, bd) {
      const A = this.A, m = A.m, b = A.b, S = Math.min(1.15, this.L.slow); m.sen = 100; this.cho -= dt;
      if (b.st !== this.st) { this.st = b.st; if (b.st === "met") this.viec = ["cao", "ban"]; else if (b.st === "choang") this.viec = ["cao", "cao", "giu"]; else if (b.st === "nghi" && !this.den().length && A.rnd() < .7) this.viec = ["nem"]; else this.viec = []; this.cho = Math.max(this.cho, .25); if (this.mode === "qte" && this.q.viec === "cong") { this.mode = "nghi"; m.nap = false; } }
      if (this.mode === "qte") {
        const q = this.q; this.age += q.viec === "ne" ? bd : dt;
        if (q.viec === "ne" && b.mk !== q.h) this.mode = "nghi";                                        // quái đổi ý (bị choáng): bỏ nhịp này
        else if (q.type === "hold") { this.u = clamp(this.u + dt * (this.held ? 1 / 1.6 : -1 / 1.4)); m.nap = this.held; if (this.u >= 1) this.hit("perfect", "ĐẦY SEN LỰC!"); else if (this.age > this.L.holdTime) this.miss("CHẬM MẤT RỒI!"); }
        else if (this.age > this.lead) { this.wait += dt; if (this.wait > (q.viec === "ne" ? q.tre : this.L.grace)) this.miss("CHẬM MẤT RỒI!"); }
      }
      // ---- mở nhịp mới
      const h = b.mk; if (h && !h.hoi && !this.hen && ["lao", "lua", "vong"].includes(b.st)) { const con = h.T - h.t, som = { lao: 0, lua: .2, vong: .42 }[b.st]; if (h.t > .1 && con <= 1.3 / S + som) { h.hoi = true; if (this.mode !== "qte") this.mo("ne", "tap", "L", b.st === "vong" ? "NHẢY!" : "NÉ!", con - som, { h, tre: b.st === "lao" ? .2 : som - .02 - (b.st === "vong" ? .24 : 0) }); } }
      if (this.mode !== "qte" && this.cho <= 0 && !this.mua && !this.hen && (m.st === "di" || m.st === "ban") && m.z <= .05) {
        if (this.viec.length) { const v = this.viec.shift(); if (v === "nem") this.mo("cong", "tap", "K", "NÉM SEN!", .95 / S, { ra: "nem" }); else if (v === "giu") this.mo("cong", "hold", "K", "", 0, { ra: "ban" }); else this.mo("cong", "tap", v === "cao" ? "J" : "K", v === "cao" ? "CÀO!" : "CHƯỞNG!", 1 / S, { ra: v }); }
        else if (b.st === "den" || b.st === "nghi") { const L = this.den().filter(p => p.t > .7).sort((p, q) => hyp(p.x - m.x, p.y - m.y) - hyp(q.x - m.x, q.y - m.y)); if (L.length && (L.length > 1 || b.st === "nghi")) this.mo("den", "tap", "J", "ĐÁNH TRẢ!", .95 / S, { den: L.slice(0, 2) }); }
      }
      // ---- đòn đã bấm xong, chờ đúng lúc thì diễn
      let ix = 0, iy = 0; const dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy) || 1, go = (x, y) => { const l = hyp(x, y) || 1; ix = x / l; iy = y / l; }, e = this.hen;
      if (e) {
        const roi = b.fired || e.h.no || e.h.t >= e.h.T, con = e.h.T - e.h.t; if (b.st !== e.st && !roi) this.hen = null;
        else if (e.ok) { if (roi || con < (e.st === "vong" ? .27 : .06)) { this.hen = null; if (e.st === "vong") { m.vz = 15.5; m.z = Math.max(m.z, .01); m.nhay = 2; m.st = "di"; m.iv = .6; A.emit("nhay", 2); } else { const [x, y] = dir(e.h.a), s = (m.x * y - m.y * x) > 0 ? -1 : 1; go(y * s, -x * s); this.chay = s; m.cdNe = 0; m.st = "di"; A.buf = { k: "L", t: .3 }; } if (e.g === "perfect") { A.slow = .8; A.dem.nechuan++; A.emit("nechuan"); } } }
        else if (roi) { e.t = (e.t || 0) + bd; if (e.st !== "lao" || D < 2.6 || e.t > .5) { this.hen = null; A.hurtCat(e.h.dmg || 18, b.x, b.y, e.st, true); } }
      }
      if (this.nem > 0 && !A.buf && m.cdBan <= 0 && m.st === "di") { this.nem--; A.buf = { k: "K", t: .2 }; }
      if (this.mua > 0 && !A.buf && (m.st === "di" || (m.st === "cao" && m.t > CAO[m.combo].h + .07))) { this.mua--; m.khong = 0; A.buf = { k: "J", t: .2 }; }
      if (!ix && !iy) {                                                                                    // tự chạy
        const cong = this.viec.length || (this.mode === "qte" && this.q.viec === "cong"), s = this.chay || 1; if (b.st === "lua" && b.fired) go(-dy * s, dx * s); else if (this.mode === "qte" && this.q.viec === "den") { const p = this.q.den[0], l = hyp(p.x - m.x, p.y - m.y); if (l > 3.2) go(p.x - m.x, p.y - m.y); else if (l < 2.2) go(m.x - p.x, m.y - p.y); }
        else if (cong) { if (D > 4) go(-dx, -dy); } else if (D > 9) go(-dx - dy * .4 * s, -dy + dx * .4 * s); else if (D < 4.5) go(dx, dy); else if (this.mode !== "qte") { go(-dy * s, dx * s); ix *= .55; iy *= .55; } if (hyp(m.x, m.y) > 17 && ix * m.x + iy * m.y > 0) go(-m.x, -m.y); }
      return { x: ix, y: iy };
    }
    get rank() { const c = this.count, n = c.perfect + c.great + c.good; if (this.A.dem.hoisinh) return "C"; return c.miss === 0 && c.perfect >= .6 * n ? "S" : c.miss <= 2 ? "A" : c.miss <= 5 ? "B" : "C"; }
  }

  class Arena {
    constructor(quai, level, qteLevel, emit = () => {}, rnd = Math.random, auto = false, nc = {}) { this.nc = { mau: 0, vuot: 0, chuong: 0, no: 0, ne: 0, loc: 0, ...nc }; this.emit = emit; this.rnd = rnd; this.heSo = 1; this.start(quai, level, qteLevel); this.tu = auto ? new Tu(this) : null; }
    start(quai, level, qteLevel) {
      this.quai = quai; this.levelId = level; this.L = MUC[level]; this.QL = qteLevel; this.t = 0; this.mode = "vao"; this.mt = 0; this.score = 0; this.chuoi = 0; this.chuoiT = 0; this.best = 0; this.stop = 0; this.slow = 0; this.h = []; this.p = []; this.hoa = []; this.buf = null; this.ket = null; this.tc = null;
      this.dem = { bidanh: 0, nechuan: 0, don: 0, phan: 0, choang: 0, hoisinh: 0, phandon: 0, tuyet: 0 }; this.id = 0; const mau = 100 + 12 * this.nc.mau;
      this.m = { x: 0, y: -12, z: 0, vx: 0, vy: 0, vz: 0, a: Math.PI, st: "di", t: 0, d: 0, combo: -1, comboT: 0, nhay: 0, iv: 0, hp: mau, max: mau, no: 0, phanNe: 0, sach: false, sen: 30, giu: 0, nap: false, cdBan: 0, cdNe: 0, spd: 0, tgt: null, daCao: false, khong: 0 };
      const hp = Math.round(QUAI[quai].hp * this.L.mau);
      this.b = { x: 0, y: quai === "cua" ? 5 : 11, z: quai === "cua" ? -7 : 9, a: 0, st: "vao", t: 0, T: 0, hp, max: hp, the: 0, pha: 1, cd: 0, last: "", s: 1, ha: 0, hz: 0, open: 0, n: 0, tx: 0, ty: 0, vong: 1, th: Math.PI / 2, wf: 0 };
      this.seg = Array.from({ length: NSEG + 1 }, (_, i) => ({ x: 0, y: 11 + (i + 1) * SEGD, z: 9 }));
    }
    get bossHp() { return this.b.hp / this.b.max; }
    get song() { return this.mode === "danh"; }

    /* ---- điều khiển */
    press(k) {
      if (this.mode === "ket") { if (k !== "N") this.ket.press(k); return; } if (this.mode !== "danh") return; if (k === "U") { this.tuyetChieu(); return; } if (this.tu) { this.tu.press(k); return; }
      if (k === "K") { this.m.nap = true; this.m.giu = 0; return; } this.buf = { k, t: .2 };
    }
    release(k) { if (this.mode === "ket") { this.ket.release(k); return; } if (this.tu) { this.tu.release(k); return; } if (k === "K" && this.m.nap) { this.m.nap = false; if (this.mode === "danh") this.buf = { k: this.m.giu >= .55 && this.m.sen >= 35 ? "K2" : "K", t: .2 }; this.m.giu = 0; } }

    /* ---- mục tiêu có thể đánh */
    parts() {
      const b = this.b;
      if (this.quai === "cua") {
        const [fx, fy] = dir(b.a), P = [{ x: b.x, y: b.y, z: b.z + 2.5 * CS, r: 3.1 * CS, m: 1, k: "than" }, { x: b.x + fx * 2.9 * CS, y: b.y + fy * 2.9 * CS, z: b.z + 1.95 * CS, r: .85 * CS, m: b.st === "choang" ? 1.7 : 1.25, k: "loi" }];
        if (b.ket) P.push({ x: b.tx, y: b.ty, z: .7, r: 1.5, m: 1.35, k: "cang" }); return P;
      }
      const lo = b.st === "choang" ? 1.6 : b.st === "met" ? 1.4 : 1.2;
      return [{ x: b.x, y: b.y, z: b.z, r: 1.35, m: lo, k: "dau" }, ...this.seg.slice(0, NSEG).map((s, i) => ({ x: s.x, y: s.y, z: s.z, r: .85, m: .8, k: "than", i }))];
    }
    near(max) { let best = null, bd = max; const m = this.m; for (const q of this.parts()) { const d = hyp(q.x - m.x, q.y - m.y, q.z - m.z - .6) - q.r - (q.m > 1.1 ? .8 : 0); if (d < bd) { bd = d; best = q; } } return best && { ...best, d: hyp(best.x - m.x, best.y - m.y, best.z - m.z - .6) - best.r }; }
    get focus() { const b = this.b; return this.quai === "cua" ? { x: b.x, y: b.y, z: Math.max(0, b.z) + 2.6 } : { x: b.x, y: b.y, z: b.z }; }

    /* ---- sát thương */
    hurtBoss(dmg, the, x, y, z, o = {}) {
      const b = this.b; if ((this.mode !== "danh" && !o.tuyet) || b.st === "vao") return; const F = b.max * KIET; if (this.tu && !o.tuyet) dmg *= this.heSo; dmg = Math.round(dmg * (.92 + .16 * this.rnd())); b.hp = Math.max(F, b.hp - dmg); this.chuoi++; this.chuoiT = 2.4; this.best = Math.max(this.best, this.chuoi); this.dem.don++;
      this.score += Math.round(dmg * 10 * (1 + Math.min(1, this.chuoi / 30))); this.m.sen = Math.min(100, this.m.sen + (o.sen || 0)); if (b.st !== "choang") b.the += the * (b.st === "met" || b.ket ? 1.3 : 1); if (!o.tuyet) this.themNo(dmg * .062);
      this.emit("trung", { x, y, z, dmg, nang: !!o.nang, chi: !!o.chi, k: o.k });
      if (!o.tuyet) this.kiemTra();
    }
    themNo(v) { const m = this.m, c = m.no; m.no = Math.min(100, m.no + v * (1 + .12 * this.nc.no)); if (c < 100 && m.no >= 100) this.emit("noday"); }
    /** sau mỗi đòn: kiệt sức, choáng hay chuyển giai đoạn */
    kiemTra() {
      const b = this.b; if (b.hp <= b.max * KIET) { this.finish(); return; }
      if (b.the >= 100 && b.st !== "choang" && b.st !== "bay") { b.the = 0; this.dem.choang++; this.set("choang", 3.6); b.ket = false; this.h = this.h.filter(h => h.k === "vong" && !h.by); this.emit("choang"); if (this.dem.choang % 2) this.moHoa(); }
      else if (b.pha < 3 && b.hp < b.max * MOC[b.pha] && b.st !== "choang" && b.st !== "bay") { b.pha++; b.ket = false; this.h = this.h.filter(h => !h.by); this.set("gam", b.pha === 3 ? 1.9 : 1.3); this.emit("pha", b.pha); this.moHoa(); }
    }
    hurtCat(dmg, x, y, src, ep) {
      const m = this.m; if (this.mode !== "danh" || (this.tu && !ep)) return false; if (ep) m.iv = 0;
      if (!ep && PHAN[src] && this.dangPhan) { this.phanDon(x, y, src); return true; }
      if (m.iv > 0) { if (m.st === "ne" && m.t < .24 && !m.chuan) { m.chuan = true; this.slow = 1.0; this.dem.nechuan++; m.phanNe = 1.4; m.sen = Math.min(100, m.sen + 22); this.themNo(12); this.score += 500; this.emit("nechuan"); } return false; }
      dmg = Math.round(dmg * this.L.dmg); m.hp = Math.max(0, m.hp - dmg); this.dem.bidanh++; this.chuoi = 0; const d = hyp(m.x - x, m.y - y) || 1; m.vx = (m.x - x) / d * 11; m.vy = (m.y - y) / d * 11; m.vz = 6; m.z = Math.max(m.z, .02); m.st = "dau"; m.t = 0; m.d = .5; m.iv = 1.15; m.nap = false; m.giu = 0; m.phanNe = 0; this.themNo(5); this.stop = .08; this.emit("dau", { dmg, src });
      if (m.hp <= 0) { this.mode = "over"; this.mt = 0; this.emit("over"); } return true;
    }
    /** nhát cào đầu tiên của một chuỗi, vừa vung ra: đang có thể phản đòn. Bấm loạn thì các nhát sau không phản được. */
    get dangPhan() { const m = this.m; return m.st === "cao" && m.sach && m.t < TPHAN; }
    phanDon(x, y, src) {
      const m = this.m, b = this.b; m.sach = false; m.iv = .7; this.slow = .75; this.stop = .11; this.dem.phandon++; this.score += 800; m.sen = Math.min(100, m.sen + 18); this.themNo(16); this.emit("phandon", { x: lerp(m.x, x, .3), y: lerp(m.y, y, .3), z: m.z + 1.1, src });
      if (src === "lao") b.len = 0; const f = this.focus; this.hurtBoss(38 * (1 + .06 * this.nc.vuot), 42, f.x, f.y, f.z, { nang: true, k: "phandon", sen: 0 });
    }
    /** sen hồi máu nở trên mặt hồ, chỉ có ở chế độ tự di chuyển */
    moHoa() { if (this.tu || this.hoa.length > 1) return; const a = this.rnd() * TAU, r = 5 + this.rnd() * 9, h = { id: ++this.id, x: Math.cos(a) * r, y: Math.sin(a) * r, t: 0, L: 15 }; this.hoa.push(h); this.emit("hoano", h); }
    stepHoa(dt) { const m = this.m; for (const h of this.hoa) { h.t += dt; if (h.t > .5 && m.z < 2 && hyp(m.x - h.x, m.y - h.y) < 1.5) { h.L = 0; const v = 20 + 6 * this.nc.loc; m.hp = Math.min(m.max, m.hp + v); this.emit("hoimau", { x: h.x, y: h.y, v }); } } this.hoa = this.hoa.filter(h => h.t < h.L); }

    /* ---- tuyệt chiêu: thời gian ngừng lại, mèo chém chín nhát rồi sen sao nổ */
    tuyetChieu() {
      const m = this.m, b = this.b; if (this.mode !== "danh" || m.no < 100 || m.hp <= 0) return; if (this.tu) this.tu.dong(); m.no = 0; m.nap = false; m.giu = 0; m.vx = m.vy = m.vz = 0; m.z = 0; m.nhay = 0; m.st = "tuyet"; m.t = 0; m.d = TUYET.h0; m.iv = 9; this.buf = null; this.h = []; this.p = []; this.slow = this.stop = 0;
      if (this.quai === "cua") b.z = 0; b.ket = false; b.mk = null; b.the = 0; this.set("choang", 99); this.mode = "tuyet"; this.mt = 0; this.dem.tuyet++; const f = this.focus; m.a = ang(f.x - m.x, f.y - m.y); this.tc = { n: 0, no: false, a: Math.atan2(m.y - f.y, m.x - f.x) }; this.emit("tuyet");
    }
    stepTuyet(dt) {
      const m = this.m, b = this.b, k = this.tc, C = TUYET, cua = this.quai === "cua"; m.t += dt; m.iv = 9; if (cua) this.stepCua(dt); else this.stepRong(dt); const f = this.focus;
      while (k.n < C.n && this.mt >= C.h0 + C.buoc * k.n) {
        const a = k.a + k.n * 2.4, R = cua ? 4.4 : 2.4, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R, l = Math.max(1, hyp(x, y) / RA); m.x = x / l; m.y = y / l; m.z = Math.max(0, f.z - 1.4 + 1.1 * (k.n % 3)); m.a = ang(f.x - m.x, f.y - m.y); m.st = "cao"; m.t = 0; m.combo = k.n % 3; m.d = .3; k.n++;
        this.hurtBoss(b.max * C.dmg, 0, f.x + (this.rnd() - .5) * 2, f.y + (this.rnd() - .5) * 2, f.z + (this.rnd() - .5) * 1.6, { tuyet: true, k: "tuyet" });
      }
      if (k.n >= C.n && !k.xa && this.mt > C.h0 + C.buoc * C.n + .1) { k.xa = true; const R = cua ? 8.5 : 6.5, x = f.x + Math.cos(k.a) * R, y = f.y + Math.sin(k.a) * R, l = Math.max(1, hyp(x, y) / (RA - .5)); m.x = x / l; m.y = y / l; m.z = 0; m.a = ang(m.x - f.x, m.y - f.y); m.st = "di"; m.t = 0; m.spd = m.vx = m.vy = m.vz = 0; this.emit("tuyetxa"); }
      if (!k.no && this.mt >= C.no) { k.no = true; this.emit("tuyetno", f); this.hurtBoss(b.max * C.cuoi, 0, f.x, f.y, f.z + 1, { tuyet: true, nang: true, chi: true, k: "tuyet" }); }
      if (this.mt >= C.T) { this.mode = "danh"; this.tc = null; m.st = "di"; m.t = 0; m.iv = 1; m.combo = -1; m.a = ang(f.x - m.x, f.y - m.y); this.set("choang", 1.5); this.emit("tuyetxong"); const c = b.st; b.st = "nghi"; this.kiemTra(); if (b.st === "nghi") b.st = c; }
    }
    revive() { const m = this.m; m.hp = 60; m.iv = 2.5; m.st = "di"; m.t = 0; this.h = []; this.p = this.p.filter(p => p.k === "sen"); this.mode = "danh"; this.score = Math.floor(this.score / 2); this.dem.hoisinh++; this.hoa = []; this.b.ket = false; if (this.quai === "cua") this.b.z = 0; this.set("nghi", 1.6); this.buf = null; if (this.tu) this.tu.dong(); }
    finish() {
      if (this.tu) this.tu.dong();
      this.h = []; this.p = []; this.hoa = []; this.b.ket = false; this.slow = 0; this.m.nap = false; this.buf = null; this.emit("kiet");
      this.mode = "kiet"; this.mt = 0; this.set("choang", 99);
    }
    set(st, T = 0) { const b = this.b; b.st = st; b.t = 0; b.T = T; b.s = 1; b.n = 0; b.fired = false; this.emit("quai", st); }

    step(dt, inp = { x: 0, y: 0 }) {
      if (this.mode === "over" || this.mode === "win" || this.mode === "phim") return; this.t += dt; this.mt += dt;
      if (this.mode === "ket") { this.ket.step(dt); return; } if (this.mode === "tuyet") { this.stepTuyet(dt); return; }
      if (this.stop > 0) { this.stop -= dt; dt *= .06; }
      let bd = dt; if (this.slow > 0) { this.slow -= dt; bd = dt * .22; }
      if ((this.chuoiT -= dt) <= 0) this.chuoi = 0;
      if (this.mode === "vao") { if (this.mt > 3.2) { this.mode = "danh"; this.b.z = this.quai === "cua" ? 0 : this.b.z; this.set("nghi", .9); this.emit("vaotran"); } inp = { x: 0, y: 0 }; }
      if (this.mode === "kiet") { inp = { x: 0, y: 0 }; if (this.mt > 1.5) { if (this.quai === "cua") { this.mode = "phim"; this.emit("phim"); } else { this.mode = "ket"; this.ket = new Ket(this.QL, (n, d) => { this.emit(n, d); if (n === "ketxong") { this.b.hp = 0; this.mode = "win"; this.emit("win"); } if (this.tu && (n === "kethit" || n === "ketmiss")) this.tu.count[n === "kethit" ? d.grade : "miss"]++; if (n === "kethit") { this.b.hp = this.b.max * [.17, .13, .08, .08, 0][d.i]; this.score += { perfect: 1500, great: 1000, good: 600 }[d.grade]; } }, () => { this.m.hp = Math.max(1, this.m.hp - Math.round(8 * this.L.dmg)); }); this.emit("ket"); } return; } }
      if (this.tu && this.mode === "danh") inp = this.tu.step(dt, bd); this.stepCat(dt, inp); if (this.quai === "cua") this.stepCua(bd); else this.stepRong(bd); this.stepHaz(bd); this.stepShots(dt, bd); if (this.mode === "danh") this.stepHoa(dt);
    }

    /* ---- mèo */
    stepCat(dt, inp) {
      const m = this.m; m.t += dt; m.iv -= dt; m.cdBan -= dt; m.cdNe -= dt; m.phanNe -= dt; if ((m.comboT -= dt) < 0 && m.st !== "cao") m.combo = -1; if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null;
      const il = Math.min(1, hyp(inp.x, inp.y)), ground = m.z <= 0 && m.vz <= 0; if (m.nap) { m.giu += dt; if (m.giu >= .55 && !m.day && m.sen >= 35) { m.day = true; this.emit("day"); } } else m.day = false;
      const k = this.buf && this.buf.k, free = m.st === "di" || (m.st === "cao" && m.t > CAO[m.combo].h + .07) || (m.st === "ban" && m.t > .14);
      if (k === "L" && m.cdNe <= 0 && m.st !== "ne" && (free || m.st === "cao")) {
        this.buf = null; const f = this.focus, a = il > .2 ? ang(inp.x, inp.y) : ang(m.x - f.x, m.y - f.y), [x, y] = dir(a); m.a = a; m.vx = x * 24; m.vy = y * 24; m.vz = 0; m.st = "ne"; m.t = 0; m.d = .26; m.iv = .30; m.cdNe = .5 * (1 - .12 * this.nc.ne); m.chuan = false; this.emit("ne");
      } else if (k === "N" && free && m.nhay < 2) { this.buf = null; m.vz = m.nhay ? 10.5 : 12; m.z = Math.max(m.z, .01); m.nhay++; m.st = "di"; this.emit("nhay", m.nhay); }
      else if (k === "J" && free && (m.z <= .3 || m.khong < 3)) {
        this.buf = null; m.khong = m.z > .3 ? m.khong + 1 : 0; const tram = m.phanNe > 0; m.sach = !tram && m.comboT <= 0 && m.st !== "cao"; m.combo = tram ? 3 : m.comboT > 0 || m.st === "cao" ? (m.combo + 1) % 3 : 0; if (tram) { m.phanNe = 0; m.iv = Math.max(m.iv, .35); this.emit("tram"); } m.st = "cao"; m.t = 0; m.d = CAO[m.combo].d; m.daCao = false; const T = m.tgt = this.near(this.tu ? 40 : tram ? 13 : 6.2), h = CAO[m.combo].h;
        if (T) { const d = hyp(T.x - m.x, T.y - m.y) || 1, go = Math.max(0, T.d - .55), dz = T.z - .6 - m.z, l = hyp(d, dz); m.a = ang(T.x - m.x, T.y - m.y); m.vx = (T.x - m.x) / l * go / h; m.vy = (T.y - m.y) / l * go / h; m.vz = T.z > 2 || m.z > .3 ? dz / l * go / h : 0; } else { const a = il > .2 ? ang(inp.x, inp.y) : m.a, [x, y] = dir(a); m.a = a; m.vx = x * 11; m.vy = y * 11; m.vz = m.z > 0 ? 1 : 0; }
        this.emit("vung", m.combo);
      } else if ((k === "K" || k === "K2") && free && m.cdBan <= 0) {
        this.buf = null; const big = k === "K2", f = this.focus; m.st = "ban"; m.t = 0; m.d = big ? .42 : .24; m.cdBan = big ? .5 : .26; m.a = ang(f.x - m.x, f.y - m.y); if (big) m.sen -= 35; const [x, y] = dir(m.a), dx = f.x - m.x, dy = f.y - m.y, dz = f.z - m.z - .9, l = hyp(dx, dy, dz) || 1, v = big ? 30 : 26;
        this.p.push({ id: ++this.id, k: "sen", big, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, t: 0, L: 1.6 }); this.emit("ban", big);
      }
      if (m.st === "ne") { const s = 1 - .45 * m.t / m.d; m.x += m.vx * dt * s; m.y += m.vy * dt * s; if (m.t >= m.d) { m.st = "di"; m.t = 0; m.vx *= .35; m.vy *= .35; } }
      else if (m.st === "cao") {
        const C = CAO[m.combo]; if (m.t < C.h) { m.x += m.vx * dt; m.y += m.vy * dt; m.z = clamp(m.z + m.vz * dt, 0, 9); }
        else if (!m.daCao) { m.daCao = true; m.vx *= .08; m.vy *= .08; m.vz = m.z > .3 ? 2.6 : 0; this.strike(C); } else if (m.z > 0) { m.vz -= 13 * dt; m.z += m.vz * dt; if (m.z <= 0) { m.z = 0; m.vz = 0; m.nhay = 0; } }
        if (m.t >= C.d) { m.st = "di"; m.t = 0; m.comboT = .55; }
      } else {
        if (m.st === "dau" || m.st === "ban") { const f = Math.exp(-dt * (m.st === "ban" ? 9 : 2.5)); m.vx *= f; m.vy *= f; if (m.t >= m.d) { m.st = "di"; m.t = 0; } }
        else { const v = (m.nap ? 5 : 9.6) * il, a = il > .05 ? ang(inp.x, inp.y) : m.a, k_ = 1 - Math.exp(-dt * (ground ? 16 : 7)), [x, y] = dir(a); m.vx += (x * v - m.vx) * k_; m.vy += (y * v - m.vy) * k_; if (il > .05) m.a = turn(m.a, a, 15 * dt); }
        m.x += m.vx * dt; m.y += m.vy * dt; if (!ground || m.vz > 0) { m.vz -= 31 * dt; m.z = Math.min(11.5, m.z + m.vz * dt); if (m.z <= 0) { if (m.vz < -4) this.emit("dap"); m.z = 0; m.vz = 0; m.nhay = 0; } }
      }
      m.spd = hyp(m.vx, m.vy); if (m.z <= 0 && m.st === "di") { m.buoc = (m.buoc || 0) + m.spd * dt; if (m.buoc > 2.3) { m.buoc = 0; this.emit("buoc"); } }
      const r = hyp(m.x, m.y); if (r > RA) { m.x *= RA / r; m.y *= RA / r; }
      if (this.quai === "cua" && this.b.z < 2.5 && this.b.z > -3) { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, R = (m.z > 3.6 ? 2.2 : 3.35) * CS; if (d < R && m.z < 5) { m.x = b.x + dx / d * R; m.y = b.y + dy / d * R; } }
    }
    strike(C) {
      const m = this.m; let hit = 0; for (const p of this.p) if (p.k === "den" && !p.phan && hyp(p.x - m.x, p.y - m.y, p.z - m.z - .6) < 2.4) { p.phan = true; p.t = 0; this.dem.phan++; this.score += 200; hit = 1; this.emit("phan", p); }
      const T = this.near(1.6); if (T) { const [x, y] = dir(m.a), l = hyp(T.x - m.x, T.y - m.y, T.z - m.z - .6) || 1, u = Math.max(0, l - T.r * .9) / l; this.stop = C.nang ? .085 : .04; this.hurtBoss(C.dmg * T.m * (1 + .06 * this.nc.vuot), C.the, lerp(m.x, T.x, u), lerp(m.y, T.y, u), lerp(m.z + .6, T.z, u), { nang: C.nang, sen: 5, chi: T.m > 1.3 }); } else if (!hit) this.emit("hut");
    }

    /* ---- vùng nguy hiểm */
    stepHaz(dt) {
      const m = this.m;
      for (const h of this.h) {
        h.t += dt; const d = hyp(m.x - h.x, m.y - h.y);
        if (h.k === "tron") { if (h.t >= h.T && !h.no) { h.no = true; h.L = h.t + .5; this.emit("no", h); if (d < h.r + (PHAN[h.src] && this.dangPhan ? 1.6 : .3) && m.z < (h.cao || 2.2) && !h.hit) { h.hit = true; this.hurtCat(h.dmg, h.x, h.y, h.src); } if (h.vong) this.wave(h.x, h.y, h.vong); } }
        else if (h.k === "vong") { h.r += h.v * dt; if (!h.hit && Math.abs(d - h.r) < .55 && m.z < .7) { if (this.hurtCat(h.dmg, h.x, h.y, "song") || m.iv > 0) h.hit = true; } if (h.r > h.R) h.L = 0; }
        else if (h.k === "tia") { if (h.on && m.z < (h.cao || 3.2)) { const [x, y] = dir(h.a), rx = m.x - h.x, ry = m.y - h.y, f = rx * x + ry * y; if (f > 0 && Math.abs(rx * y - ry * x) < h.w + .35) this.hurtCat(h.dmg, h.x, h.y, "tia"); } }
        else if (h.k === "quat") { if (h.on && !(h.once && h.hit) && m.z < h.cao && d < h.r && Math.abs(wrap(ang(m.x - h.x, m.y - h.y) - h.a)) < h.g) { if (this.hurtCat(h.dmg, h.x, h.y, h.src)) h.hit = true; } }
        else if (h.k === "loc") { const l = d || 1, v = 3.7 * clamp((h.t - h.T) / .8); h.vx += ((m.x - h.x) / l * v - h.vx) * 1.1 * dt; h.vy += ((m.y - h.y) / l * v - h.vy) * 1.1 * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.t > h.T && h.t < h.L - .5 && d < h.r + .25 && m.z < 3.6) this.hurtCat(h.dmg, h.x, h.y, "loc"); }
      }
      this.h = this.h.filter(h => h.L == null || h.t < h.L);
    }
    wave(x, y, dmg, R = 15) { this.h.push({ id: ++this.id, k: "vong", x, y, r: .8, v: 12.5, R, t: 0, dmg }); this.emit("song", { x, y }); }
    stepShots(dt, bd) {
      const m = this.m, b = this.b;
      for (const p of this.p) {
        if (p.k === "sen") {
          p.t += dt; const f = this.focus, l = hyp(f.x - p.x, f.y - p.y, f.z - p.z) || 1, v = hyp(p.vx, p.vy, p.vz), q = 5 * dt; p.vx += ((f.x - p.x) / l * v - p.vx) * q; p.vy += ((f.y - p.y) / l * v - p.vy) * q; p.vz += ((f.z - p.z) / l * v - p.vz) * q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          for (const e of this.p) if (e.k === "den" && !e.phan && hyp(e.x - p.x, e.y - p.y, e.z - p.z) < 1.2) { e.phan = true; e.t = 0; this.dem.phan++; this.score += 200; this.emit("phan", e); if (!p.big) p.L = 0; }
          if (p.L) for (const q of this.parts()) if (hyp(q.x - p.x, q.y - p.y, q.z - p.z) < q.r + (p.big ? .7 : .35)) { p.L = 0; this.hurtBoss((p.big ? 82 : 7) * (1 + .1 * this.nc.chuong) * (q.k === "than" ? 1 : 1.1), p.big ? 13 : .8, p.x, p.y, p.z, { nang: p.big, k: "sen", sen: p.big ? 0 : 1.5 }); break; }
        } else if (p.k === "den") {
          p.t += bd; if (p.phan) { const l = hyp(b.x - p.x, b.y - p.y, b.z - p.z) || 1, v = 27 * dt; p.x += (b.x - p.x) / l * v; p.y += (b.y - p.y) / l * v; p.z += (b.z - p.z) / l * v; if (l < 1.7) { p.L = 0; this.emit("denno", p); this.hurtBoss(34, 17, p.x, p.y, p.z, { nang: true, k: "phan", sen: 6 }); } continue; }
          const l = hyp(m.x - p.x, m.y - p.y) || 1, v = 4.3 * Math.min(1, p.t / 1.2); p.vx += ((m.x - p.x) / l * v - p.vx) * 2.2 * bd; p.vy += ((m.y - p.y) / l * v - p.vy) * 2.2 * bd; p.x += p.vx * bd; p.y += p.vy * bd; p.z += (1.0 + .15 * Math.sin(p.t * 4 + p.id) - p.z) * 1.6 * bd;
          for (const e of this.p) if (e !== p && e.k === "den" && !e.phan) { const dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy) || 1; if (d < 2) { p.x += dx / d * 2 * bd; p.y += dy / d * 2 * bd; } }
          if (!this.tu && p.fuse == null && (l < 1.9 && p.z < 2.4 || p.t > 7)) { p.fuse = .55 * this.L.nhip; this.h.push({ id: ++this.id, k: "tron", x: p.x, y: p.y, r: 2.1, t: 0, T: p.fuse, dmg: 13, src: "den", nho: true, den: p.id }); } if (p.fuse != null) { p.vx *= .8; p.vy *= .8; if ((p.fuse -= bd) <= 0) { p.L = 0; this.emit("denno", p); } }
        }
      }
      for (const p of this.p) if (p.phan) this.h = this.h.filter(h => h.den !== p.id || h.no); this.p = this.p.filter(p => p.L === undefined || p.t < p.L);
    }
    pick(list) { let s = 0; const L = list.filter(([n, w]) => w > 0 && (n !== this.b.last || list.length < 2)); for (const [, w] of L) s += w; let r = this.rnd() * s; for (const [n, w] of L) if ((r -= w) <= 0) return this.b.last = n; return this.b.last = L[0][0]; }

    /* ---- Giáp Uyên */
    stepCua(dt) {
      const b = this.b, m = this.m, N = this.L.nhip * (b.pha > 1 ? .88 : 1), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy), to = ang(dx, dy); b.t += dt; b.the = Math.max(0, b.the - dt * 1.6); const u = b.t;
      if (b.st === "vao") { b.z = lerp(-7, 0, clamp(this.mt / 1.7) ** .5); return; }
      if (b.st === "nghi") {
        b.a = turn(b.a, to, 1.7 * dt); if (D > 7.5) { const [x, y] = dir(b.a), v = b.pha > 1 ? 4 : 3; b.x += x * v * dt; b.y += y * v * dt; b.wf += v * dt; } else b.wf += dt * .8;
        if (u > b.T) { const near = D < 8.5; this.set(this.pick([["dam", near ? 4 : 1], ["quet", D < 7.8 ? 3.5 : 0], ["tia", near ? 1 : 3], ["gai", near ? 1.2 : 2], ["nhay", b.pha > 1 ? near ? 1.5 : 3 : D > 12 ? 1 : 0], ["xoay", b.pha === 3 ? 3.5 : 0], ["mua", b.pha === 3 ? 3 : 0]])); }
      } else if (b.st === "gam" || b.st === "choang") { if (b.st === "choang" && this.mode === "kiet") b.a = turn(b.a, to, dt); if (u > b.T) this.set("nghi", .35 * this.L.nghi); }
      else if (b.st === "dam") {
        const T = .95 * N; b.k = u / T;
        if (b.n === 0 || (b.n === 1 && b.lai)) { if (!b.mk) { b.mk = this.warn(0, 0, 2.8, T, 17, "dam", 10); b.s = b.n ? -b.s : wrap(to - b.a) > 0 ? 1 : -1; } if (u < T * .72) { b.a = turn(b.a, to, 1.9 * dt); const d = clamp(D, 4.6, 9.5), [x, y] = dir(to); b.tx = b.mk.x = b.x + x * d; b.ty = b.mk.y = b.y + y * d; } if (u >= T) { b.mk = null; b.ket = true; b.t = 0; b.n++; b.lai = b.pha > 1 && b.n === 1; b.st = "damnghi"; } }
      } else if (b.st === "damnghi") { if (u > (b.lai ? .45 : 1.15)) { b.ket = false; if (b.lai) { b.st = "dam"; b.t = .15; } else this.set("nghi", .7 * this.L.nghi); } }
      else if (b.st === "quet") {
        const T = .8 * N; b.k = u / T; if (!b.mk) { b.s = this.rnd() < .5 ? 1 : -1; b.mk = { id: ++this.id, k: "quat", x: b.x, y: b.y, a: b.a, g: 1.35, r: 8.6, t: 0, T, dmg: 19, cao: 1.15, src: "quet", once: true, by: true }; this.h.push(b.mk); }
        if (u < T * .7) { b.a = turn(b.a, to, 2.2 * dt); b.mk.a = b.a; } if (u >= T && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .22; this.emit("quet"); } if (u > T + 1.05) { b.mk = null; this.set("nghi", .6 * this.L.nghi); }
      } else if (b.st === "tia") {
        const T = 1.25 * N, S = 1.7; b.k = u / T; const [x, y] = dir(b.a); if (!b.mk) { b.mk = { id: ++this.id, k: "tia", x: 0, y: 0, a: b.a, w: .85, r: 34, t: 0, T, dmg: 16, by: true }; this.h.push(b.mk); }
        b.a = turn(b.a, to, (u < T * .8 ? 1.5 : u < T ? 0 : b.pha > 1 ? .62 : .48) * dt); b.mk.x = b.x + x * 3.2 * CS; b.mk.y = b.y + y * 3.2 * CS; b.mk.a = b.a; if (u >= T && !b.fired) { b.fired = true; b.mk.on = true; this.emit("tia"); } if (u > T + S && b.mk.on) { b.mk.on = false; b.mk.L = 0; } if (u > T + S + .9) { b.mk = null; this.set("nghi", .6 * this.L.nghi); }
      } else if (b.st === "gai") {
        const T = .7 * N, n = b.pha > 1 ? 9 : 6; b.k = u / T; b.a = turn(b.a, to, 1.2 * dt); if (u > T + b.n * .17 && b.n < n) { const c = b.n % 3 === 0, a = this.rnd() * TAU, r = c ? 0 : 1.6 + this.rnd() * 3.4; this.warn(m.x + m.vx * .3 * (c ? 1 : 0) + Math.cos(a) * r, m.y + m.vy * .3 * (c ? 1 : 0) + Math.sin(a) * r, 1.55, .85 * N, 13, "gai", 0, 3); b.n++; } if (u > T + n * .17 + 1.0) this.set("nghi", .5 * this.L.nghi);
      } else if (b.st === "xoay") {                       // hai tia thấp quay tròn quanh thân: nhảy qua hoặc né xuyên
        const T = 1.2 * N, S = 3.8; b.k = u / T; if (!b.tia2) { b.s = this.rnd() < .5 ? 1 : -1; b.tia2 = [0, 1].map(i => { const h = { id: ++this.id, k: "tia", x: b.x, y: b.y, a: b.a + i * Math.PI, w: .5, r: 30, t: 0, T, dmg: 14, cao: 1.0, thap: true, by: true }; this.h.push(h); return h; }); this.emit("xoayven"); }
        const on = u >= T && u < T + S; if (u >= T && !b.fired) { b.fired = true; this.emit("tia"); } if (on) b.a = wrap(b.a + b.s * 1.25 * clamp((u - T) / .7) * dt); b.tia2.forEach((h, i) => { h.a = b.a + i * Math.PI; h.x = b.x; h.y = b.y; h.on = on; if (u >= T + S) h.L = 0; }); if (u > T + S + 1.1) this.set("nghi", .9 * this.L.nghi);
      } else if (b.st === "mua") {                         // mưa thiên thạch pha lê
        const T = .8 * N, n = 15; b.k = u / T; b.a = turn(b.a, to, .8 * dt); if (u > T + b.n * .16 && b.n < n) { const c = b.n % 3 === 0, a = this.rnd() * TAU, r = c ? 0 : 3 + this.rnd() * 8; let x = m.x + (c ? m.vx * .45 : 0) + Math.cos(a) * r, y = m.y + (c ? m.vy * .45 : 0) + Math.sin(a) * r; const l = Math.max(1, hyp(x, y) / RA); this.warn(x / l, y / l, 2.1, 1.15 * N, 15, "sao", 0, 3); b.n++; } if (u > T + n * .16 + 1.3) this.set("nghi", .6 * this.L.nghi);
      } else if (b.st === "nhay") { b.k = u / (.6 * N); if (u >= .6 * N) { b.st = "bay"; b.t = 0; this.emit("nhaylen"); b.mk = this.warn(b.x, b.y, 4.4, 1.35, 24, "dap", 12); b.mk.by = false; } }
      else if (b.st === "bay") {
        const T = 1.35, w = clamp(u / T); b.z = 13 * 4 * w * (1 - w) * (w < .5 ? 1 : .98); if (w < .68) { const k = 1 - Math.exp(-dt * 5), r = hyp(m.x, m.y), s = r > 17 ? 17 / r : 1; b.mk.x += (m.x * s - b.mk.x) * k; b.mk.y += (m.y * s - b.mk.y) * k; } b.x += (b.mk.x - b.x) * (1 - Math.exp(-dt * 7)); b.y += (b.mk.y - b.y) * (1 - Math.exp(-dt * 7)); b.a = turn(b.a, to, 2 * dt);
        if (w >= 1) { b.z = 0; b.x = b.mk.x; b.y = b.mk.y; b.mk = null; this.set("damnghi"); b.lai = false; b.tx = b.x; b.ty = b.y; }
      }
      if (b.st !== "dam" && b.st !== "quet" && b.st !== "tia" && b.st !== "bay") b.mk = null; if (b.st !== "xoay") b.tia2 = null; const r = hyp(b.x, b.y); if (r > 16) { b.x *= 16 / r; b.y *= 16 / r; }
    }
    warn(x, y, r, T, dmg, src, vong = 0, cao = 2.2) { const h = { id: ++this.id, k: "tron", x, y, r, t: 0, T, dmg, src, vong, cao, by: true }; this.h.push(h); return h; }

    /* ---- Đăng Long */
    fly(x, y, z, v, rate, dt) { const b = this.b; b.ha = turn(b.ha, ang(x - b.x, y - b.y), rate * dt); const [ux, uy] = dir(b.ha); b.x += ux * v * dt; b.y += uy * v * dt; b.z += clamp(z - b.z, -9 * dt, 9 * dt); b.a = b.ha; }
    stepRong(dt) {
      const b = this.b, m = this.m, N = this.L.nhip * (b.pha > 1 ? .88 : 1), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy), to = ang(dx, dy); if (!(this.tu && this.tu.giuQuai)) b.t += dt; b.the = Math.max(0, b.the - dt * 1.6); const u = b.t;
      const orbit = (v, R = 12, z = 3) => { b.th += b.vong * v / R * dt; this.fly(Math.cos(b.th + b.vong * .35) * R, Math.sin(b.th + b.vong * .35) * R, z + 1.1 * Math.sin(this.t * 1.7), v, 3.4, dt); };
      if (b.st === "vao") { const w = clamp(this.mt / 3); b.th = Math.PI / 2 + w * 3.4; const r = 14 - 3 * w; const x = Math.cos(b.th) * r, y = Math.sin(b.th) * r; b.ha = ang(x - b.x, y - b.y) || b.ha; b.x = x; b.y = y; b.z = lerp(10, 3.4, w); b.a = b.ha; }
      else if (b.st === "nghi") {
        if (u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.vong = wrap(b.ha - ang(-b.y, b.x)) ** 2 < 2.4 ? 1 : -1; } orbit(10.5);
        if (u > (this.tu ? b.T * .5 + .5 : b.T + .8)) { this.set(this.pick([["lao", 4], ["den", this.p.filter(p => p.k === "den").length > 3 ? 0 : 3], ["lua", 3], ["vong", b.pha > 1 ? 3 : 0], ["loc", b.pha === 3 && !this.tu && !this.h.some(h => h.k === "loc") ? 4 : 0], ["mua", b.pha === 3 && !this.tu ? 3.5 : 0]])); }
      } else if (b.st === "gam") { b.ha = b.a = turn(b.ha, to, 3 * dt); b.z += (4.2 - b.z) * 2 * dt; if (u > b.T) this.set("nghi", .2); }
      else if (b.st === "choang") { b.z += ((this.mode === "kiet" || this.mode === "tuyet" ? 2.6 : 1.0) - b.z) * 3 * dt; b.ha = b.a = turn(b.ha, to, .8 * dt); if (u > b.T) this.set("nghi", .3 * this.L.nghi); }
      else if (b.st === "lao") {
        const T = (b.n ? this.tu ? .95 : .6 : 1.05) * N; b.k = u / T;
        if (!b.mk) { b.mk = { id: ++this.id, k: "duong", x: b.x, y: b.y, a: b.ha, w: 1.55, r: 24, t: 0, T, by: true }; this.h.push(b.mk); this.emit("laoven"); }
        if (u < T) { if (u < T * .78) { b.ha = b.a = turn(b.ha, to, 6 * dt); } const [x, y] = dir(b.ha); b.x -= x * 3.2 * dt; b.y -= y * 3.2 * dt; b.z += (1.15 - b.z) * 3.2 * dt; Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: clamp(D + 8, 14, 27) }); }
        else { if (!b.fired) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.hitOnce = false; this.emit("lao"); } const [x, y] = dir(b.ha), v = 29; b.x += x * v * dt; b.y += y * v * dt; b.z += (1.1 - b.z) * 8 * dt; if (!b.hitOnce && hyp(m.x - b.x, m.y - b.y, m.z + .6 - b.z) < 1.95) { if (this.hurtCat(18, b.x - x, b.y - y, "lao")) b.hitOnce = true; if (b.st !== "lao") { this.follow(); return; } } if ((b.len -= v * dt) <= 0) { b.mk = null; if (b.pha > 1 && b.n < b.pha - 1 && this.mode === "danh") { b.n++; b.t = 0; b.fired = false; } else this.set("met", 1.75); } }
      } else if (b.st === "met") { b.z += (.95 - b.z) * 4 * dt; b.ha = b.a = turn(b.ha, to, .9 * dt); if (u > b.T) this.set("nghi", .6 * this.L.nghi); }
      else if (b.st === "den") {
        orbit(8, 11, 3.6); const n = b.pha > 1 ? 7 : 5; if (u > .5 * N + b.n * .22 && b.n < n) { const s = this.seg[(b.n * 2 + 1) % NSEG]; this.p.push({ id: ++this.id, k: "den", x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, t: 0, L: 12 }); b.n++; this.emit("thaden1"); } if (u > .5 * N + n * .22 + .8) this.set("nghi", .7 * this.L.nghi);
      } else if (b.st === "lua") {
        const T = 1.05 * N, S = 1.8; b.k = u / T; const [x, y] = dir(b.ha); if (!b.mk) { b.mk = { id: ++this.id, k: "quat", x: 0, y: 0, a: b.ha, g: .40, r: 13, t: 0, T, dmg: 14, cao: 3.2, src: "lua", by: true }; this.h.push(b.mk); this.emit("luaven"); }
        b.ha = b.a = turn(b.ha, to, (u < T * .8 ? 5.5 : u < T ? 0 : b.pha > 1 ? .85 : .65) * dt); const v = u < T ? (D - 8.5) * 1.6 : 0; b.x += x * v * dt; b.y += y * v * dt; b.z += ((u < T + S ? 2.7 : 1.2) - b.z) * 3 * dt; b.mk.x = b.x + x * 1.3; b.mk.y = b.y + y * 1.3; b.mk.a = b.ha;
        if (u >= T && !b.fired) { b.fired = true; b.mk.on = true; this.emit("lua"); } if (u > T + S && b.mk && b.mk.on) { b.mk.on = false; b.mk.L = 0; } if (u > T + S + .1) { b.mk = null; this.set("met", 1.3); }
      } else if (b.st === "loc") {                         // ba cột lốc lửa đuổi theo mèo
        orbit(7, 13, 5); b.k = u / (.9 * N); if (!b.fired && u > .5 * N) { b.fired = true; for (let i = 0; i < 3; i++) { const a = Math.atan2(m.y, m.x) + (i + .5) * TAU / 3; this.h.push({ id: ++this.id, k: "loc", x: Math.cos(a) * 13, y: Math.sin(a) * 13, vx: 0, vy: 0, r: 1.25, t: 0, T: .9 * N, L: 8.5, dmg: 13 }); } this.emit("loc"); } if (u > 1.3 * N) this.set("nghi", 1.2 * this.L.nghi);
      } else if (b.st === "mua") {                         // bay vút lên, thả đèn trời rơi thành hình hoa quanh mèo
        orbit(11, 12, 8.5); const T = .7 * N, n = 4; b.k = u / T; if (u > T + b.n * .95 * N && b.n < n) { for (let i = 0; i < 5; i++) { const a = i * Math.PI / 2 + b.n * Math.PI / 4, r = i < 4 ? 4.7 : 0, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (hyp(x, y) < RA + 1) this.warn(x, y, 2.3, 1.2 * N, 15, "muaden", 0, 3); } b.n++; } if (u > T + n * .95 * N + 1.2) this.set("nghi", .5 * this.L.nghi);
      } else if (b.st === "vong") {
        const T = 2.3 * N; b.k = u / T; if (!b.mk) { b.tx = m.x; b.ty = m.y; b.mk = this.warn(m.x, m.y, 5.4, T, 24, "vong"); b.th = Math.atan2(b.y - b.ty, b.x - b.tx); this.emit("vong"); } b.th += 3.7 * dt; const R = lerp(Math.max(6.4, hyp(b.x - b.tx, b.y - b.ty)), 6.4, clamp(u * 2)), x = b.tx + Math.cos(b.th) * R, y = b.ty + Math.sin(b.th) * R, k = 1 - Math.exp(-dt * 9), px = b.x, py = b.y; b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (1.3 - b.z) * 5 * dt; if (hyp(b.x - px, b.y - py) > 1e-4) b.ha = b.a = turn(b.ha, ang(b.x - px, b.y - py), 9 * dt);
        if (u > T + .15) { b.mk = null; this.set("met", 1.5); }
      }
      if (!["lao", "lua", "vong"].includes(b.st)) b.mk = null; const r = hyp(b.x, b.y); if (r > 24) { b.x *= 24 / r; b.y *= 24 / r; } this.follow();
    }
    follow() { let q = this.b, d = 1.45; const [x, y] = dir(this.b.ha); q = { x: q.x - x * .3, y: q.y - y * .3, z: q.z }; for (let i = 0; i < this.seg.length; i++) { const s = this.seg[i]; let ex = s.x - q.x, ey = s.y - q.y, ez = s.z - q.z; ez += .012 * Math.sin(this.t * 3 - i * .8); const l = hyp(ex, ey, ez) || 1; s.x = q.x + ex / l * d; s.y = q.y + ey / l * d; s.z = Math.max(.55, q.z + ez / l * d); q = s; d = SEGD * (1 - .025 * i); } }

    get rank() { if (this.tu) return this.tu.rank; const d = this.dem, n = d.bidanh; if (d.hoisinh) return "C"; return n <= 2 ? "S" : n <= 5 ? "A" : n <= 9 ? "B" : "C"; }
  }
  const api = { Arena, Ket, Tu, MUC, QUAI, MOC, KIET, TUYET, TPHAN, KET, DIEN, RA, CS, NSEG, SEGD, dir, ang, wrap, turn, clamp, lerp };
  if (typeof module !== "undefined") module.exports = api; else root.HTudo = api;
})(typeof self !== "undefined" ? self : this);
