/* Luật trận đấu di chuyển tự do (không đụng tới màn hình, chạy thử được bằng node).
   Toạ độ giống Blender: x, y là mặt hồ, z hướng lên; góc a = 0 nhìn về -y. Thời gian tính bằng giây. */
(function (root) {
  const { Kich, ketCua, VAO } = typeof module !== "undefined" ? require("./kich.js") : root.HKich, ANH = typeof module !== "undefined" ? require("./anh.js") : root.HAnh, HOI = typeof module !== "undefined" ? require("./hoi.js") : root.HHoi, { VAI } = typeof module !== "undefined" ? require("./vai.js") : root.HVai, THAN = typeof module !== "undefined" ? require("./hoathan.js") : root.HHoaThan;
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot;
  const wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y);
  const turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const RA = 21, CS = 1.15, NSEG = 11, SEGD = 1.0;
  // dmg: quái đánh đau cỡ nào; nhip: thời gian báo trước; mau: máu quái; nghi: quãng nghỉ giữa hai đòn
  const MUC = { de: { ten: "Dễ", dmg: .55, nhip: 1.3, mau: .8, nghi: 1.45 }, thuong: { ten: "Thường", dmg: 1, nhip: 1, mau: 1, nghi: 1 }, kho: { ten: "Khó", dmg: 1.5, nhip: .82, mau: 1.2, nghi: .62 } };
  const QUAI = { cua: { ten: "Giáp Uyên", hp: 5200 }, rong: { ten: "Đăng Long", hp: 3300 }, anh: { ten: "Nguyệt Ảnh", hp: 4200, dau: { de: 1.2, thuong: 1.45, kho: .85 }, ben: 1.15 }, ...HOI.DS }, MOC = [0, .68, .44], KIET = .2;      // MOC: máu còn bao nhiêu thì sang giai đoạn 2, 3; dau, voi, ben: hệ số sát thương theo độ khó, quãng nghỉ và sức bền riêng của từng con
  const CAO = VAI.meo.cao;      // đòn thứ tư: trảm nguyệt, chỉ có sau khi né chuẩn; thứ năm: lướt cào, bấm cào ngay khi vừa né. Vai khác có bảng riêng trong vai.js
  // né liền tay: từ lần thứ ba trở đi thì hụt hơi, chỉ lách được một thoáng và lâu mới né tiếp được. Ngưng né đủ lien giây, hoặc né chuẩn được một đòn, là lại sức
  const HOI_NE = { lien: .9, tu: 2, iv: .12, cho: .35 }, HOISINH = { kho: 1 }, LI = .25, CHI = 1;      // HOISINH: số lần được hồi sinh trong một trận, không ghi là không giới hạn
  const BO = { cho: .12, v: 38, dmg: 20, dat: 28, r: 3.4 };      // bổ nhào: lần cào thứ tư trên không, lao xuống tạo vòng nước
  // phong độ: đánh càng đa dạng càng lên hạng; lặp lại một đòn thì gần như không được gì
  const HANG = ["D", "C", "B", "A", "S", "SS", "SSS"], PD = { cao: .12, cao3: .26, khong: .22, luot: .42, tram: .80, bo: .22, bodat: .42, sen: .05, chuong: .48, phan: .38, phandon: .95, nechuan: .60, tuyet: 1.2, tra1: .45, tra2: .60, tra3: .75, tra4: .90 }, LAP = [1, .55, .28, .10];
  const PHAN = { dam: 1, quet: 1, lao: 1, vuot: 1 }, TPHAN = .19, KO = 2.6;      // đòn cận chiến có thể phản, và cửa sổ phản đòn (giây) tính từ lúc vung nhát đầu
  /* Tuyệt chiêu ba cấp, mỗi vạch nộ đầy là một cấp: 1 chưởng sen, 2 vạn nhát chém, 3 hạt sao từ trời rơi xuống.
     T: cả cảnh dài bao lâu; h0: lúc trúng nhát đầu; n, buoc: số nhát và khoảng cách; no: lúc nổ; dmg, cuoi: phần máu mỗi nhát và phát cuối; cho: boss choáng sau đó.
     Cấp cao lời hơn cộng dồn cấp thấp (8%, 17%, 29% máu) để bõ công để dành. Cấp 3: nhay, bo là lúc bật lên trời và lúc lao xuống */
  const NAC = 100, TUYET = [null, { T: 2.9, h0: .95, n: 10, buoc: .09, no: 2.0, dmg: .0045, cuoi: .035, cho: 1 }, { T: 3.6, h0: 1.05, n: 9, buoc: .125, no: 2.8, dmg: .01, cuoi: .08, cho: 1.5 }, { T: 6.7, h0: 2.75, n: 12, buoc: .09, no: 4.55, dmg: .01, cuoi: .17, cho: 2.4, nhay: 1.05, bo: 4 }];
  /* Xếp hạng theo ba mặt, mỗi mặt được 0 tới 3 điểm (C B A S). CHUAN: [đánh mất bao nhiêu máu boss mỗi giây thì gọi là nhanh vừa, phong độ trung bình bao nhiêu thì gọi là đẹp], đo từng con một vì mỗi con hở sườn một kiểu */
  const CHUAN = { anh: [110, 2.3], buom: [130, 2.6], coc: [118, 2.6], cua: [160, 3.2], ly: [97, 2], roi: [105, 2], rong: [96, 2.7], rua: [135, 2.2], manh: [24, 1], quan: [110, 2.4], so: [125, 3.1] }, NHIPHANG = { de: .9, thuong: 1, kho: 1.12 };
  const BAC_NE = [1, 3, 6], BAC_NHANH = [1.18, .92, .68], BAC_DEP = [1, .62, .36], TONG = [8, 5, 3], CHUH = "SABC";
  { const GQ = HOI.GIAP.QUAI; for (const q in GQ) CHUAN[q] = GQ[q].chuan || [115, 2.2]; }
  class Arena {
    constructor(quai, level, qteLevel, emit = () => {}, rnd = Math.random, auto = false, nc = {}, dem = null, o = {}) { /* o.tap: Phòng tập { don, pha, toc }, mèo không gục, boss không kiệt sức; o.khoa: chiêu chưa mở trong Hành trình; o.cap: cấp tuyệt chiêu cao nhất; o.giap: chặn đòn đầu tiên; o.so: { mau, dmg } hệ số của boss; o.ko: hạ gục là xong, không có hồi kết; o.bua: bùa đang đeo (bua.js); o.vai: người chơi nhập vai con nào (vai.js) */
      this.o = o; this.vai = o.vai || (HOI.DS[quai] || {}).vai || "meo"; this.V = VAI[this.vai]; this.giai = !!o.giai; /* đã xong chương: lời nguyền của con giáp đó hết hiệu lực */ this.tap = o.tap || null; this.bua = new Set(auto ? [] : o.bua || []); this.khoa = new Set(o.khoa || []); this.capToi = o.cap ?? 3; this.dvt = dem; this.ph = dem ? dem.phuc : {}; this.tuong = null; this.thanXong = false; this.khungT = 0; /* hoá thần tướng, xem hoathan.js */ this.emit = (n, d) => { emit(n, d); const k = this.tuong; if (k && k.V.su) k.V.su(this, n, d); }; this.D = HOI.DS[quai] || null; /* luật riêng của năm con trong hoi.js */ this.coKet = !(dem && !dem.trum || this.tap || o.ko); /* hạ xong có hồi kết và cảnh dứt điểm */ this.kiet = this.coKet && auto ? KIET : 0; /* tự đánh thì phải cạn sạch máu mới vào hồi kết; chế độ chỉ bấm nhịp chừa một phần cho hồi kết */ this.ngan = this.coKet && !auto && !o.nho; /* đối thủ của mèo: máu bớt đi đúng phần hồi kết từng giữ, để trận dài như cũ */ this.nc = { mau: 0, vuot: 0, chuong: 0, no: 0, ne: 0, loc: 0, ...nc }; this.rnd = rnd; this.start(quai, level, qteLevel); this.tu = auto ? new Kich(this) : null; }
    start(quai, level, qteLevel) {
      this.quai = quai; this.levelId = level; this.L = MUC[level]; if (this.dvt) { const L = this.L, s = this.dvt.so; this.L = { ...L, dmg: L.dmg * s.dmg, nhip: L.nhip * s.nhip, mau: L.mau * s.mau, nghi: L.nghi * s.nghi }; } if (this.o.so) this.L = { ...this.L, dmg: this.L.dmg * (this.o.so.dmg || 1), mau: this.L.mau * (this.o.so.mau || 1) }; this.dau = (QUAI[quai].dau || {})[level] || 1; if (QUAI[quai].voi) this.L = { ...this.L, nghi: this.L.nghi * QUAI[quai].voi }; this.QL = qteLevel; this.t = 0; this.mode = "vao"; this.mt = 0; this.score = 0; this.chuoi = 0; this.chuoiT = 0; this.best = 0; this.stop = 0; this.slow = 0; this.h = []; this.p = []; this.hoa = []; this.buf = null; this.tc = null; this.tdo = false; this.tat = false; this.he = 1; this.pd = 0; this.pdT = 0; this.gan = []; this.hen = []; this.trungN = 0; this.saoT = 3;
      this.dem = { bidanh: 0, nechuan: 0, don: 0, phan: 0, choang: 0, hoisinh: 0, phandon: 0, tuyet: 0, tuyet3: 0, luot: 0, bo: 0, pd: 0, tg: 0, td: 0, pdS: 0, chuan: 0 }; /* để xếp hạng (xem hangBa). tg: giây đánh nhau theo đồng hồ của boss; chuan: đáng ra mất chừng ấy giây; pdS / td: phong độ trung bình so với mức chuẩn của boss đó */ this.id = 0; const mau = 100 + 12 * this.nc.mau - (this.bua.has("chi") ? 20 : 0);
      this.m = { x: 0, y: -12, z: 0, vx: 0, vy: 0, vz: 0, a: Math.PI, st: "di", t: 0, d: 0, combo: -1, comboT: 0, nhay: 0, iv: 0, hp: mau, max: mau, no: 0, tk: 0, phanNe: 0, sach: false, sen: 30, giu: 0, nap: false, cdBan: 0, cdNe: 0, spd: 0, tgt: null, daCao: false, khong: 0, neT: 9, neL: 0, cdLuot: 0, traT: 0, gam: 0, giap: !!this.ph.giap, giapT: 0, giapH: !!this.o.giap, tramL: 0 }; if (this.dvt && this.dvt.tang > 1) this.mt = 1.1;
      const hp = Math.round(QUAI[quai].hp * this.L.mau * (this.ngan ? 1 - KIET : 1)); this.mauGoc = QUAI[quai].hp; const ch = CHUAN[quai], nhe = 1 - .06 * this.khoa.size - .07 * (3 - this.capToi); this.cPd = ch[1] * nhe; this.dem.chuan = hp * (1 - this.kiet) / (ch[0] * nhe * (NHIPHANG[level] || 1)); /* nhe: Hành trình còn thiếu chiêu thì chấm nhẹ tay hơn */
      this.b = { x: 0, y: quai === "cua" ? 5 : 11, z: quai === "cua" ? -7 : 9, a: 0, st: "vao", t: 0, T: 0, hp, max: hp, the: 0, soCh: 0, pha: 1, cd: 0, last: "", s: 1, ha: 0, hz: 0, open: 0, n: 0, tx: 0, ty: 0, vong: 1, th: Math.PI / 2, wf: 0, chay: 0, chayT: 0, bang: 0 };
      this.seg = Array.from({ length: NSEG + 1 }, (_, i) => ({ x: 0, y: 11 + (i + 1) * SEGD, z: 9 })); this.bong = []; if (quai === "anh") ANH.dau(this); if (this.D) HOI.dau(this); if (this.V.dau) this.V.dau(this, this.m);
    }
    get bossHp() { return this.b.hp / this.b.max; }
    get song() { return this.mode === "danh"; }

    /* ---- điều khiển */
    press(k) {
      if (this.tu && this.mode === "vao" && this.mt > .8) { this.mt = Math.max(this.mt, VAO - .7); return; } if (this.mode === "vao" && !this.tu && this.mt > .9) { this.mt = 3.21; return; } if (this.mode === "bien") { THAN.boCanh(this); return; } if (this.mode !== "danh") return; if (k === "F") { THAN.hoa(this, { RA, ang }); return; } if (this.tu) { if (k === "U") this.tu.no(); else this.tu.press(k); return; } if (k === "U") { if (!(this.V.u && this.V.u(this, this.m))) this.tuyetChieu(); return; }
      if (k === "K" && this.bua.has("lienchau")) { this.buf = { k, t: .2 }; return; } if (k === "K") { this.m.nap = true; this.m.giu = 0; return; } this.buf = { k, t: .2 };
    }
    release(k) { if (this.tu) { this.tu.release(k); return; } if (k === "K" && this.m.nap) { this.m.nap = false; if (this.mode === "danh") this.buf = { k: this.m.giu >= this.tuGiu && this.m.sen >= this.giaSen ? "K2" : "K", t: .2 }; this.m.giuCu = this.m.giu; this.m.giu = 0; } }

    /* ---- mục tiêu có thể đánh */
    parts() {
      const b = this.b; if (this.D) return this.D.parts(this);
      if (this.quai === "cua") {
        const [fx, fy] = dir(b.a), P = [{ x: b.x, y: b.y, z: b.z + 2.5 * CS, r: 3.1 * CS, m: 1, k: "than" }, { x: b.x + fx * 2.9 * CS, y: b.y + fy * 2.9 * CS, z: b.z + 1.95 * CS, r: .85 * CS, m: b.st === "choang" ? 1.7 : 1.25, k: "loi" }];
        if (b.ket) P.push({ x: b.tx, y: b.ty, z: .7, r: 1.5, m: 1.35, k: "cang" }); return P;
      }
      if (this.quai === "anh") return b.an ? [] : [{ x: b.x, y: b.y, z: b.z + ANH.THAN, r: 1.0, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.35 : 1, k: "meo" }];
      const lo = b.st === "choang" ? 1.6 : b.st === "met" ? 1.4 : 1.2;
      const P = [{ x: b.x, y: b.y, z: b.z, r: 1.35, m: lo, k: "dau" }, ...this.seg.slice(0, NSEG).map((s, i) => ({ x: s.x, y: s.y, z: s.z, r: .85, m: .8, k: "than", i }))]; return b.st === "troi" ? P.filter(q => q.z > -.5) : P;      // khúc nào đang lặn thì không đánh tới
    }
    near(max) { let best = null, bd = max; const m = this.m; for (const q of this.parts()) { const d = hyp(q.x - m.x, q.y - m.y, q.z - m.z - .6) - q.r - (q.m > 1.1 ? .8 : 0); if (d < bd) { bd = d; best = q; } } return best && { ...best, d: hyp(best.x - m.x, best.y - m.y, best.z - m.z - .6) - best.r }; }
    get focus() { const b = this.b; if (this.D) return this.D.focus(this); return this.quai === "cua" ? { x: b.x, y: b.y, z: Math.max(0, b.z) + 2.6 } : { x: b.x, y: b.y, z: Math.max(.3, b.z + (this.quai === "anh" ? ANH.THAN : 0)) }; }

    /* ---- phúc sen (chỉ có trong Đêm Vô Tận) */
    phuc(id) { const n = this.ph[id]; return n ? this.dvt.so_(id, n) : 0; }
    get giaSen() { return [35, 30, 27, 24][this.ph.chuong || 0]; }
    /** giữ K bao lâu thì thành chưởng */
    get tuGiu() { return this.bua.has("sen") ? .75 : .55; }
    get tphan() { return TPHAN + (this.ph.guong ? .07 : 0) + (this.bua.has("guong") ? .05 : 0); }
    /** hệ số cho mọi đòn: liều mạng, đuôi dài, boss đang đóng băng */
    get heSo() { const m = this.m, n = this.bua.has("nen") && !this.tu ? 1.5 : 1; return this.dvt ? n * (1 + (m.hp < .4 * m.max ? this.phuc("lieu") / 100 : 0)) * (1 + Math.min(5, Math.floor(this.chuoi / 10)) * this.phuc("duoi") / 100) * (this.b.bang > 0 ? 1.25 : 1) : n; }
    /** sát thương phụ (lửa, sét, bóng mèo, sen con): không cộng liên hoàn, không kéo theo phúc khác */
    phu(dmg, k, x, y, z, o = {}) {
      const b = this.b; if (this.mode !== "danh" || this.tu || b.st === "vao") return; dmg = Math.round(dmg * this.heSo * (.92 + .16 * this.rnd())); b.hp = Math.max(b.max * this.kiet, b.hp - dmg); this.score += Math.round(dmg * 6 * this.nhan); if (o.the && b.st !== "choang") b.the += o.the;
      this.emit("phu", { k, dmg, x, y, z, no: !!o.no }); this.kiemTra();
    }
    /** boss đang cháy, đóng băng, các đòn hẹn giờ, khiên mọc lại, mưa sao của lời nguyền */
    stepPhuc(dt, bd) {
      const m = this.m, b = this.b; if (this.hen.length) { const H = this.hen; this.hen = []; for (const h of H) if ((h.t -= dt) > 0) this.hen.push(h); else if (this.mode === "danh") h.f(); if (this.mode !== "danh") return; }
      if (b.chay > 0) { b.chay -= dt; if ((b.chayT -= dt) <= 0) { b.chayT = .5; const f = this.focus; this.phu(this.phuc("lua") * .5, "lua", f.x, f.y, f.z); if (this.mode !== "danh") return; } }
      if (this.ph.giap && !m.giap && (m.giapT -= dt) <= 0) { m.giap = true; this.emit("giapmoc"); }
      if (this.nguyen("sao") && (this.saoT -= bd) <= 0) { this.saoT = 2.4; const n = 2; for (let i = 0; i < n; i++) { const a = this.rnd() * TAU, r = i ? 2 + this.rnd() * 6 : 0, x = m.x + m.vx * .4 + Math.cos(a) * r, y = m.y + m.vy * .4 + Math.sin(a) * r, l = Math.max(1, hyp(x, y) / RA); this.warn(x / l, y / l, 1.9, 1.3, 10, "sao", 0, 3); } }
    }
    nguyen(id) { return !!this.dvt && this.dvt.nguyen.some(x => x.id === id); }
    set_(x, y, z) { let d = this.phuc("set"); const no = this.ph.baolua && this.b.chay > 0; if (no) d *= 2; this.phu(d, "set", x, y, z, { no, the: 3 }); }

    /* ---- phong độ */
    get pdi() { return Math.min(6, Math.floor(this.pd)); } get nhan() { return 1 + .25 * this.pdi; }
    phongDo(k) {
      if (this.tu) return; const g = this.gan, n = g.filter(x => x === k).length, c = this.pdi; g.push(k); if (g.length > 6) g.shift(); this.pd = Math.min(7, this.pd + PD[k] * LAP[Math.min(3, n)]); this.pdT = 1.6; const i = this.pdi; this.dem.pd = Math.max(this.dem.pd, i); if (i > c) this.emit("phongdo", i);
    }

    /* ---- sát thương */
    hurtBoss(dmg, the, x, y, z, o = {}) {
      const b = this.b; if ((this.mode !== "danh" && !o.tuyet) || b.st === "vao") return; if (this.quai === "anh" || (this.D && this.D.trung && !o.tuyet)) { dmg = this.D ? this.D.trung(this, dmg, o, x, y) : ANH.trung(this, dmg, o); if (dmg === false) return; } const F = b.max * this.kiet, cm = !o.tuyet && this.ph.mat && this.rnd() * 100 < this.phuc("mat"); if (!o.tuyet) { dmg *= this.heSo * (cm ? 2 : 1); if (this.tuong) { dmg *= THAN.SO.dmg; the *= THAN.SO.the; } } dmg = Math.round(dmg * (.92 + .16 * this.rnd())); b.hp = Math.max(F, b.hp - dmg); this.chuoi++; this.chuoiT = 2.4; this.best = Math.max(this.best, this.chuoi); this.dem.don++;
      this.score += Math.round(dmg * 10 * (1 + Math.min(1, this.chuoi / 30)) * this.nhan); this.m.sen = Math.min(100, this.m.sen + (o.sen || 0)); if (b.st !== "choang") b.the += the * (b.st === "met" || b.ket ? 1.3 : 1); if (!o.tuyet) { this.themNo(dmg * .062); THAN.them(this, dmg * THAN.SO.kd); }
      this.emit("trung", { x, y, z, dmg, nang: !!o.nang, chi: !!o.chi || !!cm, cm: !!cm, k: o.k });
      if (o.tuyet) return; this.phongDo(o.loai || o.k || "cao");
      if (this.dvt && !this.tu) {      // phúc ăn theo từng đòn trúng
        const m = this.m, n = ++this.trungN, kh = this.phuc("khat"); if (kh && n % kh === 0 && m.hp < m.max) { m.hp++; this.emit("khat"); } if (cm && this.ph.thuc) this.themNo(this.phuc("thuc")); if (o.vuot && this.ph.lua) { if (b.chay <= 0) b.chayT = .5; b.chay = 4; }
        if (this.ph.set && n % 5 === 0) this.hen.push({ t: .06, f: () => { const f = this.focus; this.set_(f.x, f.y, f.z); } });
      }
      if (this.D && this.D.dongBo) this.D.dongBo(this); this.kiemTra();
    }
    themNo(v) { const m = this.m, c = m.no; m.no = Math.min(this.capToi * NAC, m.no + v * (this.tu ? 2.3 : 1.8) * (1 + .12 * this.nc.no) * (1 + this.phuc("trieu") / 100) * (this.pd >= 4 ? 1.25 : 1)); const n = this.capNo; if (n > Math.floor(c / NAC)) this.emit("noday", n); }
    /** cấp tuyệt chiêu đang dùng được: số vạch nộ đã đầy, 0 tới 3 */
    get capNo() { return Math.min(3, Math.floor(this.m.no / NAC + 1e-9)); }
    /** thanh choáng phải đầy tới đâu: mỗi lần choáng xong boss lì hơn, nên bấm loạn không khoá được nó cả trận */
    get nguongThe() { return 100 * (QUAI[this.quai].ben || 1) * (1 + LI * this.b.soCh); }
    /** sau mỗi đòn: kiệt sức, choáng hay chuyển giai đoạn */
    kiemTra() {
      const b = this.b; if (this.tu) return; if (this.tap) b.hp = Math.max(b.hp, b.max * .3); else if (b.hp <= b.max * this.kiet) { this.finish(); return; }
      if (b.the >= this.nguongThe && b.st !== "choang" && b.st !== "bay") { b.the = 0; b.soCh++; this.dem.choang++; THAN.them(this, THAN.SO.choang); this.set("choang", 3.6); b.ket = false; this.h = this.h.filter(h => h.k === "vong" && !h.by); this.emit("choang"); if (this.dem.choang % 2) this.moHoa(); }
      else if (!this.tap && b.pha < 3 && b.hp < b.max * MOC[b.pha] && b.st !== "choang" && b.st !== "bay") { b.pha++; THAN.them(this, THAN.SO.pha); b.ket = false; this.h = this.h.filter(h => !h.by); this.set("gam", b.pha === 3 ? 1.9 : 1.6); this.m.iv = Math.max(this.m.iv, 1.5); this.emit("pha", b.pha); this.moHoa(); }
    }
    hurtCat(dmg, x, y, src) {
      const m = this.m; if (this.mode !== "danh") return false;
      if (PHAN[src] && this.dangPhan) { this.phanDon(x, y, src); return true; }
      if (m.iv > 0) { if (m.neT < this.V.ne.iv * .8 && !m.chuan) { m.chuan = true; m.neL = -1; this.slow = this.bua.has("guong") ? 0 : 1.0; this.dem.nechuan++; m.phanNe = this.khoa.has("tram") ? 0 : 1.4; m.tramL = this.bua.has("trang") ? 1 : 0; m.sen = Math.min(100, m.sen + 22); this.themNo(12); THAN.them(this, THAN.SO.ne); this.score += 500; this.phongDo("nechuan"); const bg = this.phuc("bang"); if (bg) { this.b.bang = bg; this.emit("bang", bg); } this.emit("nechuan"); } return false; }
      if (this.V.chiu) { const r = this.V.chiu(this, dmg, x, y, src); if (typeof r === "boolean") return r; if (r >= 0) dmg = r; }
      if (m.giapH) { m.giapH = false; m.iv = .9; this.stop = .08; this.emit("giapvo", 1); return true; }
      if (m.giap && this.ph.giap) { m.giap = false; m.giapT = this.phuc("giap"); m.iv = .9; this.stop = .08; this.emit("giapvo"); return true; }
      dmg = Math.round(dmg * this.L.dmg * this.dau * (this.bua.has("nen") && !this.tu ? 1.5 : 1)); if (this.tuong) { dmg = Math.max(1, Math.round(dmg * THAN.SO.nhan)); if (dmg < m.hp) { m.hp -= dmg; m.iv = .8; this.dem.bidanh++; this.pd = Math.max(0, this.pd - .8); this.stop = .05; this.emit("thandau", { dmg, src }); return true; } }      /* thần tướng chịu nửa đòn, không khựng, không đứt chuỗi */ m.hp = Math.max(this.tap ? 1 : 0, m.hp - dmg); this.dem.bidanh++; this.chuoi = 0; this.pd = Math.max(0, this.pd - 1.6); this.gan = []; const d = hyp(m.x - x, m.y - y) || 1; m.vx = (m.x - x) / d * 11; m.vy = (m.y - y) / d * 11; m.vz = 6; m.z = Math.max(m.z, .02); m.st = "dau"; m.t = 0; m.d = .5; m.iv = 1.15; m.nap = false; m.giu = 0; m.phanNe = 0; this.themNo(5); THAN.them(this, THAN.SO.dau); this.stop = .08; this.emit("dau", { dmg, src });
      if (m.hp <= 0) { THAN.het(this); this.hen = []; this.pd = 0; this.mode = "over"; this.mt = 0; this.emit("over"); } return true;
    }
    /** nhát cào đầu tiên của một chuỗi, vừa vung ra: đang có thể phản đòn. Bấm loạn thì các nhát sau không phản được. */
    get dangPhan() { const m = this.m; return m.st === "cao" && m.sach && m.t < this.tphan && !this.khoa.has("phandon"); }
    phanDon(x, y, src) {
      const m = this.m, b = this.b; m.sach = false; m.iv = .7; this.slow = .75; this.stop = .11; this.dem.phandon++; this.score += 800; m.sen = Math.min(100, m.sen + 18); this.themNo(16); THAN.them(this, THAN.SO.phan); this.emit("phandon", { x: lerp(m.x, x, .3), y: lerp(m.y, y, .3), z: m.z + 1.1, src });
      if (src === "lao") b.len = 0; if (this.quai === "rong" && src === "quet") { b.mk = null; this.set("met", 1.7); } const f = this.focus; if (this.quai === "anh") ANH.biPhan(this); else if (this.D) HOI.biPhan(this); this.hurtBoss(38 * (this.bua.has("guong") ? 2 : 1) * (1 + .06 * this.nc.vuot) * (1 + this.phuc("guong") / 100), 42, f.x, f.y, f.z, { nang: true, k: "phandon", sen: 0 });
    }
    /** sen hồi máu nở trên mặt hồ, chỉ có ở chế độ tự di chuyển */
    moHoa() { if (this.hoa.length > 1 || this.nguyen("can") || this.bua.has("chi")) return; const a = this.rnd() * TAU, r = 5 + this.rnd() * 9, h = { id: ++this.id, x: Math.cos(a) * r, y: Math.sin(a) * r, t: 0, L: 15 }; this.hoa.push(h); this.emit("hoano", h); }
    stepHoa(dt) { const m = this.m; for (const h of this.hoa) { h.t += dt; if (h.t > .5 && m.z < 2 && hyp(m.x - h.x, m.y - h.y) < 1.5) { h.L = 0; const v = 20 + 6 * this.nc.loc; m.hp = Math.min(m.max, m.hp + v); this.emit("hoimau", { x: h.x, y: h.y, v }); } } this.hoa = this.hoa.filter(h => h.t < h.L); }

    /* ---- tuyệt chiêu: thời gian ngừng lại, mèo chém chín nhát rồi sen sao nổ */
    tuyetChieu() {
      const m = this.m, b = this.b, cap = this.capNo; if (this.mode !== "danh" || !cap || m.hp <= 0) return; if (this.tu) this.tu.dong(); m.no -= cap * NAC; m.nap = false; m.giu = 0; m.vx = m.vy = m.vz = 0; m.z = 0; m.nhay = 0; m.st = "tuyet"; m.t = 0; m.d = TUYET[cap].h0; m.iv = 9; this.buf = null; this.h = []; this.p = []; this.slow = this.stop = 0;
      if (this.quai === "cua" || (this.D && !this.D.bay)) b.z = 0; b.vx = b.vy = b.vz = 0; b.ket = false; b.mk = null; b.the = 0; this.set("choang", 99); this.mode = "tuyet"; this.mt = 0; this.dem.tuyet++; if (cap === 3) this.dem.tuyet3++; this.phongDo("tuyet"); this.hen = []; b.bang = 0; const f = this.focus, R = this.D ? this.D.R : this.quai === "cua" ? 8.6 : this.quai === "anh" ? 5.4 : 6.6, g = Math.atan2(m.y - f.y, m.x - f.x);
      if (hyp(m.x - f.x, m.y - f.y) < R) for (let i = 0; i < 24; i++) { const a = g + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R; if (hyp(x, y) < RA - 1) { m.x = x; m.y = y; break; } }      // lùi ra một quãng để máy quay cận mặt mèo không bị boss chắn
      m.a = ang(f.x - m.x, f.y - m.y); if (this.quai !== "rong") b.a = b.ha = m.a + Math.PI; if (this.quai === "anh") { b.vx = b.vy = b.vz = 0; b.nen = false; b.an = 0; this.bong = []; } this.tc = { cap, than: this.tuong ? THAN.SO.tuyet : 0, n: 0, no: false, a: Math.atan2(m.y - f.y, m.x - f.x), x: m.x, y: m.y }; this.emit("tuyet", cap);
    }
    stepTuyet(dt) {
      const m = this.m, b = this.b, k = this.tc, C = TUYET[k.cap], cua = this.quai === "cua" || (this.D && this.D.co === 2); m.t += dt; m.iv = 9; this.stepBoss(dt); const f = this.focus;
      while (k.n < C.n && this.mt >= C.h0 + C.buoc * k.n) {
        k.n++; if (k.cap === 2 && this.vai === "meo") this.chemQuanh(k, f, cua);
        this.hurtBoss(b.max * C.dmg * (k.than || 1), 0, f.x + (this.rnd() - .5) * 2, f.y + (this.rnd() - .5) * 2, f.z + (this.rnd() - .5) * 1.6, { tuyet: true, k: "tuyet" });
      }
      if (k.cap === 3 && !k.no) {      // bật lên trời, treo mình trên đó rồi lao thẳng xuống đầu boss
        const u = this.mt, w = clamp((u - C.bo) / (C.no - C.bo)); m.z = u < C.bo ? 11 * (1 - (1 - clamp((u - C.nhay) / .55)) ** 2) : lerp(11, f.z + .6, w * w); const l = Math.max(1, hyp(f.x, f.y) / (RA - .5)); m.x = lerp(k.x, f.x / l, w); m.y = lerp(k.y, f.y / l, w);
      }
      if (k.cap === 2 ? k.n >= C.n && !k.xa && this.mt > C.h0 + C.buoc * C.n + .1 : k.cap === 3 && !k.xa && this.mt > C.no + .5) { k.xa = true; const R = cua ? 8.5 : 6.5, x = f.x + Math.cos(k.a) * R, y = f.y + Math.sin(k.a) * R, l = Math.max(1, hyp(x, y) / (RA - .5)); m.x = x / l; m.y = y / l; m.z = 0; m.a = ang(m.x - f.x, m.y - f.y); m.st = "di"; m.t = 0; m.spd = m.vx = m.vy = m.vz = 0; this.emit("tuyetxa"); }
      if (!k.no && this.mt >= C.no) { k.no = true; this.emit("tuyetno", f); this.hurtBoss(b.max * C.cuoi * (k.than || 1), 0, f.x, f.y, f.z + 1, { tuyet: true, nang: true, chi: true, k: "tuyet" }); }
      if (this.mt >= C.T) { this.mode = "danh"; this.tc = null; m.st = "di"; m.t = 0; m.iv = 1; m.combo = -1; m.a = ang(f.x - m.x, f.y - m.y); this.set("choang", C.cho); this.emit("tuyetxong"); const c = b.st; b.st = "nghi"; this.kiemTra(); if (b.st === "nghi") b.st = c; if (k.than && k.cap === 3) THAN.het(this); }
    }
    /** cấp 2: mỗi nhát mèo hiện ra ở một phía khác quanh boss */
    chemQuanh(k, f, cua) { const m = this.m, i = k.n - 1, a = k.a + i * 2.4, R = cua ? 4.4 : 2.4, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R, l = Math.max(1, hyp(x, y) / RA); m.x = x / l; m.y = y / l; m.z = Math.max(0, f.z - 1.4 + 1.1 * (i % 3)); m.a = ang(f.x - m.x, f.y - m.y); m.st = "cao"; m.t = 0; m.combo = i % 3; m.d = .3; }
    /** còn được hồi sinh mấy lần: ở độ khó Khó chỉ một lần mỗi trận */
    get conHoiSinh() { const n = HOISINH[this.levelId]; return n == null ? Infinity : Math.max(0, n - this.dem.hoisinh); }
    revive() { const m = this.m; m.hp = 60; m.iv = 2.5; m.st = "di"; m.t = 0; this.h = []; this.p = this.p.filter(p => p.k === "sen"); this.mode = "danh"; this.score = Math.floor(this.score / 2); this.dem.hoisinh++; this.hoa = []; this.b.ket = false; if (this.quai === "cua" || (this.D && !this.D.bay)) this.b.z = 0; this.set("nghi", 1.6); this.buf = null; if (this.tu) this.tu.dong(); }
    finish() {
      this.ketThan = Kich.DUT.bat && this.coKet && !!this.tuong; /* gục lúc đang là thần tướng, kể cả bởi tuyệt chiêu chốt của thần tướng */ THAN.het(this); this.h = []; this.p = []; this.hoa = []; this.b.ket = false; this.slow = 0; this.m.nap = false; this.buf = null; this.hen = []; this.b.chay = this.b.bang = 0; this.tat = !this.coKet; this.emit("kiet");
      this.mode = "kiet"; this.mt = this.ketThan ? 1.5 : 0; this.set("choang", 99);
    }
    /** Liên chiến: vào trận sau với máu, nộ, điểm và số liệu của trận trước; được nghỉ lấy lại một phần máu. he: chuỗi này dài bằng mấy trận thường, dùng để xếp hạng; hoi: phần máu hồi lại */
    noi(cu, he = 1.8, hoi = .4) { const m = this.m, o = cu.m; m.hp = Math.min(m.max, Math.round(Math.max(0, o.hp) + hoi * m.max)); m.no = o.no; m.tk = o.tk || 0; m.sen = Math.max(30, o.sen); this.score = cu.score; this.best = cu.best; this.t = cu.t; this.dem = { ...cu.dem, chuan: cu.dem.chuan + this.dem.chuan }; this.he = he; if (this.tu && cu.tu) this.tu.count = { ...cu.tu.count }; }
    /** Đêm Vô Tận: sang tầng sau, mang theo máu, nộ, điểm và phong độ; hoi: phần máu được hồi */
    noiDem(cu, hoi) { const m = this.m, o = cu.m; m.hp = Math.min(m.max, Math.round(Math.max(1, o.hp) + hoi * m.max)); m.no = o.no; m.tk = o.tk || 0; m.sen = Math.max(30, o.sen); this.score = cu.score; this.best = cu.best; this.t = cu.t; this.dem = { ...cu.dem }; this.pd = cu.pd * .6; this.trungN = cu.trungN; }
    /** trận tự do: boss kiệt sức thì chuyển sang hồi kết dàn sẵn (kich.js, dienanh.js), giống chế độ tự chạy */
    hoiKet() { const m = this.m; this.tdo = true; this.tu = new Kich(this); this.mode = "danh"; this.mt = 0; Object.assign(m, { st: "di", t: 0, vx: 0, vy: 0, vz: 0, z: 0, iv: 0, tgt: null }); this.bong = []; if (this.D) HOI.xoa(this); if (this.ketThan) this.tu.dutDiem(ketCua(this.quai)); else this.tu.vao(ketCua(this.quai)); this.emit("ket"); }
    set(st, T = 0) { const b = this.b; b.st = st; b.t = 0; b.T = T; b.s = 1; b.n = 0; b.fired = false; if (this.D) HOI.doi(this, st); this.emit("quai", st); }

    /** Phòng tập: máu, sen và nộ tự đầy lại, boss giữ đúng giai đoạn và đòn đã chọn */
    stepTap(dt) { const m = this.m, b = this.b; b.pha = this.tap.pha || 1; if (m.iv <= 0) m.hp = Math.min(m.max, m.hp + 14 * dt); m.sen = Math.min(100, m.sen + 16 * dt); if (m.no < 300) this.themNo(14 * dt); if (!this.tuong) { this.thanXong = false; THAN.them(this, 9 * dt); } if (this.chuoiT <= 0) b.hp = Math.min(b.max, b.hp + b.max * .4 * dt); if (this.tap.don === "yen" && b.st === "nghi") b.t = 0; }
    step(dt, inp = { x: 0, y: 0 }) {
      if (this.mode === "over" || this.mode === "win" || this.mode === "cho") return; if (this.tap) { dt *= this.tap.toc || 1; if (this.mode === "danh") this.stepTap(dt); } this.t += dt; this.mt += dt;
      if (this.mode === "tuyet") { this.stepTuyet(dt); return; } if (this.mode === "bien") { THAN.buocCanh(this, dt, { ang }); return; }
      if (this.tu) { if (this.mode === "vao") { if (this.mt > VAO) { this.mode = "danh"; this.emit("vaotran"); } } else { this.tu.step(dt); if (this.m.dg && this.V.sau) this.V.sau(this, this.m, dt); if ((this.chuoiT -= dt) <= 0) this.chuoi = 0; } return; }
      if (this.stop > 0) { this.stop -= dt; dt *= .06; }
      let bd = dt; if (this.slow > 0) { this.slow -= dt; bd = dt * .22; } if (this.b.bang > 0 && this.slow <= 0) { this.b.bang -= dt; bd = 0; } if (this.khungT > 0) { this.khungT -= dt; bd = 0; }
      if (this.mode === "danh") { const d = this.dem; d.tg += bd; d.td += dt; d.pdS += this.pd / this.cPd * dt; }
      if (this.pd > 0 && this.mode === "danh") this.pd = Math.max(0, this.pd - dt * (.09 + .10 * this.pd) * ((this.pdT -= dt) > 0 ? 1 : 2.6));
      if ((this.chuoiT -= dt) <= 0) this.chuoi = 0;
      if (this.mode === "vao") { if (this.mt > 3.2) { this.mode = "danh"; this.b.z = this.quai === "cua" || (this.D && !this.D.bay) ? 0 : this.b.z; this.set("nghi", .9); if (this.nguyen("cuong")) this.b.pha = 2; this.emit("vaotran"); } inp = { x: 0, y: 0 }; }
      if (this.mode === "kiet") { inp = { x: 0, y: 0 }; if (this.tat) { bd = dt * .3; if (this.mt > KO) { this.mode = "win"; this.emit("win"); return; } } else if (this.mt > 1.5) { this.hoiKet(); return; } }
      THAN.buoc(this, dt); this.stepCat(dt, inp); this.stepBoss(bd); this.stepHaz(bd); this.stepShots(dt, bd); if (this.mode === "danh") this.stepHoa(dt); if (this.dvt && this.mode === "danh") this.stepPhuc(dt, bd);
    }

    stepBoss(dt) { if (this.quai === "cua") this.stepCua(dt); else if (this.quai === "anh") ANH.buoc(this, dt); else if (this.D) HOI.buoc(this, dt); else this.stepRong(dt); }

    /* ---- mèo */
    stepCat(dt, inp) {      /* vai con giáp (giap/) chen vào bằng các móc của V: truoc đổi hướng bấm (lời nguyền), phim giành một nút, st là bước của trạng thái riêng, sau chạy cuối bước, chiu và danh đổi sát thương nhận và gây */
      const m = this.m, V = this.V, song = this.mode === "danh" && m.hp > 0; if (V.truoc && song) inp = V.truoc(this, m, inp, dt) || inp; if (m.lay > 0) m.lay -= dt; if (m.ghi > 0) m.ghi -= dt; m.t += dt; m.iv -= dt; m.cdBan -= dt; m.cdNe -= dt; m.phanNe -= dt; m.traT -= dt; m.neT += dt; m.cdLuot -= dt; if ((m.comboT -= dt) < 0 && m.st !== "cao") m.combo = -1; if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null;
      const il = Math.min(1, hyp(inp.x, inp.y)), ground = m.z <= 0 && m.vz <= 0; if (m.nap) { m.giu += dt; if (m.giu >= this.tuGiu && !m.day && m.sen >= this.giaSen) { m.day = true; this.emit("day"); } } else m.day = false;
      const k = this.buf && this.buf.k, free = m.st === "di" || (m.st === "cao" && m.t > this.V.cao[m.combo].h + .07) || (m.st === "ban" && m.t > .14);
      if (k && V.phim && song && V.phim(this, m, k, free, inp, il)) this.buf = null;
      else if (k === "L" && m.cdNe <= 0 && m.st !== "ne" && (free || m.st === "cao")) {
        this.buf = null; const f = this.focus, a = il > .2 ? ang(inp.x, inp.y) : ang(m.x - f.x, m.y - f.y), [x, y] = dir(a); m.a = a; m.vx = x * this.V.ne.v; m.vy = y * this.V.ne.v; m.vz = 0; m.st = "ne"; m.neL = m.neT < HOI_NE.lien ? m.neL + 1 : 0; const hut = m.neL >= HOI_NE.tu; m.t = m.neT = 0; m.d = this.V.ne.d; m.iv = hut ? HOI_NE.iv : this.bua.has("trang") ? .22 : this.V.ne.iv; m.cdNe = this.V.ne.cho * (1 - .12 * this.nc.ne) + (hut ? HOI_NE.cho : 0); m.chuan = false; this.emit("ne", hut);
      } else if (k === "N" && free && m.nhay < (this.bua.has("chuon") ? 3 : 2)) { this.buf = null; m.vz = this.V.nhay[m.nhay ? 1 : 0]; m.z = Math.max(m.z, .01); m.nhay++; m.st = "di"; this.emit("nhay", m.nhay); }
      else if (k === "J" && free && m.z > .3 && m.khong >= 3 && m.phanNe <= 0 && !this.khoa.has("bo")) {      // bổ nhào
        this.buf = null; const T = this.near(6.5), o = T || { x: m.x + m.vx * .3, y: m.y + m.vy * .3, r: 0 }, dx = m.x - o.x, dy = m.y - o.y, d = hyp(dx, dy) || .01, R = T ? Math.min(d, T.r + .5) : 0; m.bx = o.x + dx / d * R; m.by = o.y + dy / d * R; if (T) m.a = ang(-dx, -dy); m.st = "bo"; m.t = 0; m.d = 1.5; m.cham = false; m.vx = m.vy = 0; m.khong = 9; m.iv = Math.max(m.iv, .15); this.dem.bo++; this.emit("bo");
      } else if (k === "J" && (free || (m.st === "ne" && m.t > .14)) && (m.z <= .3 || m.khong < 3 || m.phanNe > 0)) {
        this.buf = null; m.khong = m.z > .3 ? m.khong + 1 : 0; const tram = m.phanNe > 0, luot = !tram && m.neT < .46 && m.cdLuot <= 0 && !this.khoa.has("luot"); m.sach = !tram && !luot && (m.traT > 0 || m.comboT <= 0 && m.st !== "cao");      /* traT: vừa đánh trả lưỡi trăng thì nhát kế tiếp vẫn trả được, và mèo đứng lại đón chứ không lao tới */  const don = tram || luot || m.z > .6 ? null : this.p.find(p => (p.k === "dao" || (p.k === "dan" && p.tra)) && !p.phan && !p.cham && p.vx * (m.x - p.x) + p.vy * (m.y - p.y) > 0 && hyp(p.x - m.x, p.y - m.y) < (p.qua ? 9 : 4.4) && Math.abs(p.vx * (m.y - p.y) - p.vy * (m.x - p.x)) < 1.6 * hyp(p.vx, p.vy)); m.combo = tram ? 3 : luot ? 4 : don ? m.combo === 0 ? 1 : 0 : m.comboT > 0 || m.st === "cao" ? (m.combo + 1) % 3 : 0; if (tram) { m.phanNe = m.tramL-- > 0 ? 1.1 : 0; m.iv = Math.max(m.iv, .35); this.emit("tram"); } if (luot) { m.cdLuot = this.bua.has("gio") ? .3 : 1; m.iv = Math.max(m.iv, .17); this.dem.luot++; this.emit("luot"); } m.st = "cao"; m.t = 0; m.d = this.V.cao[m.combo].d; m.daCao = false; const T = m.tgt = don ? null : this.near(tram ? 13 : luot ? 9 : 6.2), h = this.V.cao[m.combo].h;
        if (don) { m.a = ang(don.x - m.x, don.y - m.y); m.vx = m.vy = 0; } else if (T) { const d = hyp(T.x - m.x, T.y - m.y) || 1, go = Math.max(0, T.d - .55), dz = T.z - .6 - m.z, l = hyp(d, dz); m.a = ang(T.x - m.x, T.y - m.y); m.vx = (T.x - m.x) / l * go / h; m.vy = (T.y - m.y) / l * go / h; m.vz = T.z > 2 || m.z > .3 ? dz / l * go / h : 0; } else { const a = il > .2 ? ang(inp.x, inp.y) : m.a, [x, y] = dir(a); m.a = a; m.vx = x * 11; m.vy = y * 11; m.vz = m.z > 0 ? 1 : 0; }
        this.emit("vung", m.combo);
      } else if ((k === "K" || k === "K2") && free && m.cdBan <= 0) {
        this.buf = null; const big = k === "K2", f = this.focus; m.st = "ban"; m.t = 0; m.d = big ? .42 : .24; m.cdBan = big ? .5 : .26; m.a = ang(f.x - m.x, f.y - m.y); if (big) m.sen -= this.giaSen; const [x, y] = dir(m.a), dx = f.x - m.x, dy = f.y - m.y, dz = f.z - m.z - .9, l = hyp(dx, dy, dz) || 1, v = big ? 30 : 26;
        this.p.push({ id: ++this.id, k: "sen", big, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, t: 0, L: 1.6 }); for (let i = 0; i < this.phuc("sen"); i++) { const s = (i % 2 ? -1 : 1) * (.55 + .4 * (i >> 1)), c = Math.cos(s), n = Math.sin(s); this.p.push({ id: ++this.id, k: "sen", con: true, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: (dx * c - dy * n) / l * 22, vy: (dx * n + dy * c) / l * 22, vz: dz / l * 22 + 5, t: 0, L: 1.8 }); } if (!big && this.bua.has("lienchau") && m.sen >= 5) { m.sen -= 5; m.cdBan = .34; for (const s of [-.32, .32]) { const c = Math.cos(s), n = Math.sin(s); this.p.push({ id: ++this.id, k: "sen", phuL: true, x: m.x + x * .9, y: m.y + y * .9, z: m.z + .9, vx: (dx * c - dy * n) / l * v, vy: (dx * n + dy * c) / l * v, vz: dz / l * v, t: 0, L: 1.6 }); } } this.emit("ban", big);
      }
      if (V.st && V.st[m.st]) V.st[m.st](this, m, dt, inp, il);
      else if (m.st === "ne") { const s = 1 - .45 * m.t / m.d; m.x += m.vx * dt * s; m.y += m.vy * dt * s; if (m.t >= m.d) { m.st = "di"; m.t = 0; m.vx *= .35; m.vy *= .35; } }
      else if (m.st === "bo") {
        const k = 1 - Math.exp(-dt * 14); m.x += (m.bx - m.x) * k; m.y += (m.by - m.y) * k; if (m.t < BO.cho) m.z = Math.min(11.5, m.z + 5 * dt); else m.z -= BO.v * dt;
        if (!m.cham && m.t > BO.cho) { const T = this.near(.7); if (T) { m.cham = true; this.stop = .05; this.hurtBoss(BO.dmg * T.m * (1 + .06 * this.nc.vuot) * (1 + this.phuc("troi") / 100), 5, lerp(m.x, T.x, .4), lerp(m.y, T.y, .4), m.z + .5, { k: "bo", sen: 5, vuot: true }); } }
        if (m.z <= 0) this.boDat();
      } else if (m.st === "cao") {
        const C = this.V.cao[m.combo]; if (m.t < C.h) { m.x += m.vx * dt; m.y += m.vy * dt; m.z = clamp(m.z + m.vz * dt, 0, 9); }
        else if (!m.daCao) { m.daCao = true; m.vx *= .08; m.vy *= .08; m.vz = m.z > .3 ? 2.6 : 0; this.strike(C); } else if (m.z > 0) { m.vz -= 13 * dt; m.z += m.vz * dt; if (m.z <= 0) { m.z = 0; m.vz = 0; m.nhay = 0; } }
        if (m.t >= C.d) { m.st = "di"; m.t = 0; m.comboT = .55; }
      } else {
        if (m.st === "dau" || m.st === "ban") { const f = Math.exp(-dt * (m.st === "ban" ? 9 : 2.5)); m.vx *= f; m.vy *= f; if (m.t >= m.d) { m.st = "di"; m.t = 0; } }
        else { const v = (m.nap ? 5 : this.V.v) * (m.lay > 0 ? .55 : 1) * (1 + this.phuc("gio") / 100) * il, a = il > .05 ? ang(inp.x, inp.y) : m.a, k_ = 1 - Math.exp(-dt * (ground ? 16 : 7)), [x, y] = dir(a); m.vx += (x * v - m.vx) * k_; m.vy += (y * v - m.vy) * k_; if (il > .05) m.a = turn(m.a, a, 15 * dt); }
        m.x += m.vx * dt; m.y += m.vy * dt; if (!ground || m.vz > 0) { m.vz -= 31 * dt; m.z = Math.min(11.5, m.z + m.vz * dt); if (m.z <= 0) { if (m.vz < -4) this.emit("dap"); m.z = 0; m.vz = 0; m.nhay = 0; } }
      }
      m.spd = hyp(m.vx, m.vy); if (m.z <= 0 && m.st === "di") { m.buoc = (m.buoc || 0) + m.spd * dt; if (m.buoc > 2.3) { m.buoc = 0; this.emit("buoc"); } }
      if (this.quai === "rong" && !this.tu && m.st !== "ne" && this.b.st !== "lao") {      // thân rồng đẩy mèo ra, không cho đứng lọt bên trong; đang né thì vẫn lướt qua được
        let px = 0, py = 0; const day = (s, R) => { const dx = m.x - s.x, dy = m.y - s.y, d = hyp(dx, dy) || .01, e = R - d; if (e > 0 && Math.abs(s.z - m.z - .7) < 1.2) { px += dx / d * e; py += dy / d * e; } }; day(this.b, 1.7); for (let i = 0; i < NSEG; i++) day(this.seg[i], 1.3);
        const l = hyp(px, py); if (l > .001) { const k = Math.min(l, 13 * dt) / l; m.x += px * k; m.y += py * k; }
      }
      if (this.quai === "anh" && !this.b.an && m.st !== "ne" && this.mode === "danh") { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, e = 1.25 - d; if (e > 0 && Math.abs(b.z - m.z) < 1.4) { const k = Math.min(e, 13 * dt) / d; m.x += dx * k; m.y += dy * k; } }
      if (this.D && this.D.day && m.st !== "ne" && this.b.z > -1 && this.mode === "danh" && !(this.b.fired && /^(luot|lan)$/.test(this.b.st))) { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, e = this.D.day - d; if (e > 0 && b.z - m.z < 1.4 && m.z - b.z < this.D.than * 1.7) { const k = Math.min(e, 13 * dt) / d; m.x += dx * k; m.y += dy * k; } }
      if (V.sau && song) V.sau(this, m, dt, inp);
      const r = hyp(m.x, m.y); if (r > RA) { m.x *= RA / r; m.y *= RA / r; }
      if (this.quai === "cua" && this.b.z < 2.5 && this.b.z > -3) { const b = this.b, dx = m.x - b.x, dy = m.y - b.y, d = hyp(dx, dy) || .01, R = (m.z > 3.6 ? 2.2 : 3.35) * CS; if (d < R && m.z < 5) { m.x = b.x + dx / d * R; m.y = b.y + dy / d * R; } }
    }
    /** bổ nhào chạm mặt nước: vòng xung kích quanh chỗ đáp, hất trả đèn lửa */
    boDat() {
      const m = this.m; m.z = 0; m.vx = m.vy = m.vz = 0; m.nhay = 0; m.khong = 0; m.st = "di"; m.t = 0; m.comboT = 0; m.iv = Math.max(m.iv, .22); for (const h of this.h) if (h.k === "bui" && hyp(h.x - m.x, h.y - m.y) < 4.5 + h.r * .5) { h.L = Math.min(h.L, h.t + .3); this.emit("hoi", { k: "tanbui", x: h.x, y: h.y, z: .5, r: h.r }); } for (const p of this.p) if ((p.k === "den" || p.k === "dao" || (p.k === "dan" && p.tra)) && !p.phan && hyp(p.x - m.x, p.y - m.y) < 4.5) { p.phan = true; p.t = 0; this.dem.phan++; this.score += 200; this.emit("phan", p); }
      this.emit("bodat", { x: m.x, y: m.y }); let T = null, bd = BO.r; for (const q of this.parts()) { const d = hyp(q.x - m.x, q.y - m.y) - q.r; if (d < bd && q.z - q.r < 2.6) { bd = d; T = q; } }
      if (T) { this.stop = .09; const v = BO.dat * (1 + .06 * this.nc.vuot) * (1 + this.phuc("troi") / 100); this.hurtBoss(v, 11, lerp(m.x, T.x, .6), lerp(m.y, T.y, .6), .9, { nang: true, k: "bodat", sen: 6 }); this.bongDanh(v, false); }
    }
    /** mèo bóng lặp lại nhát mạnh vừa rồi */
    bongDanh(v, song) { const k = this.phuc("bong"); if (!k || (song && !this.ph.song)) return; this.hen.push({ t: .2, f: () => { const f = this.focus; this.phu(v * k / 100, "bong", f.x, f.y, f.z, { the: 2 }); } }); }
    strike(C) {
      const m = this.m; let hit = 0; for (const p of this.p) if ((p.k === "den" || p.k === "dao" || (p.k === "dan" && p.tra)) && !p.phan && hyp(p.x - m.x, p.y - m.y, p.z - m.z - .6) < (p.k === "dao" ? 3.1 : 2.4)) { p.phan = true; p.t = 0; this.dem.phan++; this.score += 200; this.phongDo("phan"); hit = 1; this.emit("phan", p); }
      const T = this.near(1.6 + (this.tuong ? this.tuong.V.xa || 0 : 0)); if (T) { const [x, y] = dir(m.a), l = hyp(T.x - m.x, T.y - m.y, T.z - m.z - .6) || 1, u = Math.max(0, l - T.r * .9) / l; this.stop = C.nang ? .085 : .04; const i = m.combo, tr = m.z > .3 && i < 3, v = C.dmg * T.m * (1 + .06 * this.nc.vuot) * (tr ? 1 + this.phuc("troi") / 100 : 1) * (i === 4 && this.ph.gio ? 1.5 : 1) * this.heCao(i, tr) * (this.V.danh ? this.V.danh(this, T, i) : 1); if (i === 2 && this.bua.has("chi") && m.hp < m.max) { m.hp = Math.min(m.max, m.hp + CHI); this.emit("khat"); } if (C.nang) this.bongDanh(v, i > 2); this.hurtBoss(v, C.the, lerp(m.x, T.x, u), lerp(m.y, T.y, u), lerp(m.z + .6, T.z, u), { nang: C.nang, sen: 5, chi: T.m > 1.3, vuot: true, loai: i === 4 ? "luot" : i === 3 ? "tram" : tr ? "khong" : i === 2 ? "cao3" : "cao" }); if (this.V.gam && ++m.gam >= this.V.gam && this.mode === "danh") { m.gam = 0; const e = this.V.me; this.emit("me", { x: T.x, y: T.y, z: T.z }); this.dem.me = (this.dem.me || 0) + 1; this.hurtBoss(e.dmg * T.m, e.the, lerp(m.x, T.x, u), lerp(m.y, T.y, u), T.z, { nang: true, chi: true, k: "me", loai: "cao3" }); } } else if (!hit) this.emit("hut");
    }

    /** bùa đổi sức của nhát cào: i là loại nhát trong CAO, tr: đang ở trên không */
    heCao(i, tr) { const B = this.bua; return (B.has("gio") ? i === 4 ? 1.35 : i < 3 ? .85 : 1 : 1) * (B.has("chuon") ? tr ? 1.25 : i < 3 ? .85 : 1 : 1); }

    /* ---- vùng nguy hiểm */
    stepHaz(dt) {
      const m = this.m;
      for (const h of this.h) {
        h.t += dt; const d = hyp(m.x - h.x, m.y - h.y);
        if (h.k === "tron") { if (h.t >= h.T && !h.no) { h.no = true; h.L = h.t + .5; this.emit("no", h); if (d < h.r + (PHAN[h.src] && this.dangPhan ? 1.6 : .3) && m.z < (h.cao || 2.2) && !h.hit) { h.hit = true; this.hurtCat(h.dmg, h.x, h.y, h.src); } if (h.vong) this.wave(h.x, h.y, h.vong); } }
        else if (h.k === "vong") { h.r += h.v * dt; if (!h.hit && Math.abs(d - h.r) < .55 && m.z < .7) { if (this.hurtCat(h.dmg, h.x, h.y, "song") || m.iv > 0) h.hit = true; } if (h.r > h.R) h.L = 0; }
        else if (h.k === "tia") { if (h.on && m.z < (h.cao || 3.2)) { const [x, y] = dir(h.a), rx = m.x - h.x, ry = m.y - h.y, f = rx * x + ry * y; if (f > 0 && Math.abs(rx * y - ry * x) < h.w + .35) this.hurtCat(h.dmg, h.x, h.y, "tia"); } }
        else if (h.k === "quat") { if (h.on && !(h.once && h.hit) && m.z < h.cao && d < h.r && Math.abs(wrap(ang(m.x - h.x, m.y - h.y) - h.a)) < h.g) { if (this.hurtCat(h.dmg, h.x, h.y, h.src)) h.hit = true; } }
        else if (h.k === "duong" && h.dmg) { if (h.t >= h.T && !h.on) { h.on = true; h.L = h.t + .15; this.emit(this.D ? "hoi" : "anh", { k: "xet", h }); } if (h.on && !h.hit && m.z < 2) { const [x, y] = dir(h.a), rx = m.x - h.x, ry = m.y - h.y, f = rx * x + ry * y; if (f > -.4 && f < h.r && Math.abs(rx * y - ry * x) < h.w + .25 && (this.hurtCat(h.dmg, m.x - x, m.y - y, h.src) || m.iv > 0)) h.hit = true; } }
        else if (h.k === "bui") { if (h.t > h.T && h.t < h.L - .5 && d < h.r && m.z < 1.8) this.hurtCat(h.dmg, h.x, h.y, "bui"); }
        else if (h.k === "loc") { const l = d || 1, v = 3.7 * clamp((h.t - h.T) / .8); h.vx += ((m.x - h.x) / l * v - h.vx) * 1.1 * dt; h.vy += ((m.y - h.y) / l * v - h.vy) * 1.1 * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.t > h.T && h.t < h.L - .5 && d < h.r + .25 && m.z < 3.6) this.hurtCat(h.dmg, h.x, h.y, "loc"); }
      }
      this.h = this.h.filter(h => h.L == null || h.t < h.L);
    }
    wave(x, y, dmg, R = 15) { this.h.push({ id: ++this.id, k: "vong", x, y, r: .8, v: 12.5, R, t: 0, dmg }); this.emit("song", { x, y }); }
    stepShots(dt, bd) {
      const m = this.m, b = this.b;
      for (const p of this.p) {
        if (p.k === "sen") {
          p.t += dt; const f = this.focus, l = hyp(f.x - p.x, f.y - p.y, f.z - p.z) || 1, v = hyp(p.vx, p.vy, p.vz), q = p.thang ? 0 : 5 * dt; p.vx += ((f.x - p.x) / l * v - p.vx) * q; p.vy += ((f.y - p.y) / l * v - p.vy) * q; p.vz += ((f.z - p.z) / l * v - p.vz) * q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          for (const e of this.p) if ((e.k === "den" || (e.k === "dan" && e.tra)) && !e.phan && hyp(e.x - p.x, e.y - p.y, e.z - p.z) < 1.2) { e.phan = true; e.t = 0; this.dem.phan++; this.score += 200; this.phongDo("phan"); this.emit("phan", e); if (!p.big) p.L = 0; }
          if (p.L) for (const q of this.parts()) if (hyp(q.x - p.x, q.y - p.y, q.z - p.z) < q.r + (p.big ? .7 : .35)) {
            p.L = 0; if (p.trung) p.trung(this, p); const v = (p.dmg != null ? p.dmg : p.big ? 82 * (this.bua.has("sen") ? 1.7 : 1) * (1 + this.phuc("chuong") / 100) : p.phuL ? 5 : 7) * (1 + .1 * this.nc.chuong) * (q.k === "than" ? 1 : 1.1); if (p.con) { this.phu(4 * (1 + .1 * this.nc.chuong), "sen", p.x, p.y, p.z); break; }
            this.hurtBoss(v, p.the != null ? p.the : p.big ? this.bua.has("sen") ? 21 : 13 : .8, p.x, p.y, p.z, { nang: p.big, k: "sen", loai: p.big ? "chuong" : "sen", sen: p.big || p.phuL ? 0 : 1.5 }); if (p.big && this.ph.bangvo && b.bang > 0) { b.bang = 0; this.phu(this.phuc("bangvo"), "bang", p.x, p.y, p.z, { no: true, the: 10 }); } break;
          }
        } else if (p.k === "dao" || p.k === "dan") { if ((p.k === "dan" ? HOI.dan : ANH.luoi)(this, p, bd) === "phan") { m.sach = false; m.traT = 2; this.dem.phan++; this.score += 300; this.phongDo(p.qua ? "tra" + Math.min(4, p.qua) : "phan"); this.emit("phan", p); } }
        else if (p.k === "den") {
          p.t += bd; if (p.phan) { const l = hyp(b.x - p.x, b.y - p.y, b.z - p.z) || 1, v = 27 * dt; p.x += (b.x - p.x) / l * v; p.y += (b.y - p.y) / l * v; p.z += (b.z - p.z) / l * v; if (l < 1.7) { p.L = 0; this.emit("denno", p); this.hurtBoss(34, 17, p.x, p.y, p.z, { nang: true, k: "phan", sen: 6 }); } continue; }
          const l = hyp(m.x - p.x, m.y - p.y) || 1, v = 4.3 * Math.min(1, p.t / 1.2); p.vx += ((m.x - p.x) / l * v - p.vx) * 2.2 * bd; p.vy += ((m.y - p.y) / l * v - p.vy) * 2.2 * bd; p.x += p.vx * bd; p.y += p.vy * bd; p.z += (1.0 + .15 * Math.sin(p.t * 4 + p.id) - p.z) * 1.6 * bd;
          for (const e of this.p) if (e !== p && e.k === "den" && !e.phan) { const dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy) || 1; if (d < 2) { p.x += dx / d * 2 * bd; p.y += dy / d * 2 * bd; } }
          if (p.fuse == null && (l < 1.9 && p.z < 2.4 || p.t > 7)) { p.fuse = .55 * this.L.nhip; this.h.push({ id: ++this.id, k: "tron", x: p.x, y: p.y, r: 2.1, t: 0, T: p.fuse, dmg: 13, src: "den", nho: true, den: p.id }); } if (p.fuse != null) { p.vx *= .8; p.vy *= .8; if ((p.fuse -= bd) <= 0) { p.L = 0; this.emit("denno", p); } }
        }
      }
      for (const p of this.p) if (p.phan) this.h = this.h.filter(h => h.den !== p.id || h.no); this.p = this.p.filter(p => p.L === undefined || p.t < p.L);
    }
    pick(list) { const t = this.tap; if (t && t.don && t.don !== "yen") return this.b.last = t.don; let s = 0; const L = list.filter(([n, w]) => w > 0 && (n !== this.b.last || list.length < 2)); for (const [, w] of L) s += w; let r = this.rnd() * s; for (const [n, w] of L) if ((r -= w) <= 0) return this.b.last = n; return this.b.last = L[0][0]; }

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
      const b = this.b, m = this.m, N = this.L.nhip * (b.pha > 1 ? .88 : 1), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy), to = ang(dx, dy); b.t += dt; b.the = Math.max(0, b.the - dt * 1.6); const u = b.t;
      const orbit = (v, R = 12, z = 3) => { b.th += b.vong * v / R * dt; this.fly(Math.cos(b.th + b.vong * .35) * R, Math.sin(b.th + b.vong * .35) * R, z + 1.1 * Math.sin(this.t * 1.7), v, 3.4, dt); };
      if (b.st === "vao") { const w = clamp(this.mt / 3); b.th = Math.PI / 2 + w * 3.4; const r = 14 - 3 * w; const x = Math.cos(b.th) * r, y = Math.sin(b.th) * r; b.ha = ang(x - b.x, y - b.y) || b.ha; b.x = x; b.y = y; b.z = lerp(10, 3.4, w); b.a = b.ha; }
      else if (b.st === "nghi") {
        if (u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.vong = wrap(b.ha - ang(-b.y, b.x)) ** 2 < 2.4 ? 1 : -1; } orbit(10.5);
        if (u > b.T + .2) { this.set(this.pick([["lao", D > 7 ? 4 : 2.5], ["duoi", D < 10 ? 4 : 1.5], ["troi", b.pha > 1 ? 3.5 : 0], ["den", this.p.filter(p => p.k === "den").length > 3 ? 0 : 3], ["lua", 3], ["vong", b.pha > 1 ? 2.5 : 0], ["loc", b.pha === 3 && !this.h.some(h => h.k === "loc") ? 4 : 0], ["mua", b.pha === 3 ? 3.5 : 0]])); }
      } else if (b.st === "gam") { b.ha = b.a = turn(b.ha, to, 3 * dt); b.z += (4.2 - b.z) * 2 * dt; if (u > b.T) this.set("nghi", .2); }
      else if (b.st === "choang") { b.z += ((this.mode === "kiet" || this.mode === "tuyet" ? 2.6 : 1.0) - b.z) * 3 * dt; b.ha = b.a = turn(b.ha, to, .8 * dt); if (u > b.T) this.set("nghi", .3 * this.L.nghi); }
      else if (b.st === "lao") {
        const T = (b.n ? .6 : 1.05) * N; b.k = u / T;
        if (!b.mk) { b.mk = { id: ++this.id, k: "duong", x: b.x, y: b.y, a: b.ha, w: 1.55, r: 24, t: 0, T, by: true }; this.h.push(b.mk); this.emit("laoven"); }
        if (u < T) { if (u < T * .78) { b.ha = b.a = turn(b.ha, to, 6 * dt); } const [x, y] = dir(b.ha); b.x -= x * 3.2 * dt; b.y -= y * 3.2 * dt; b.z += (1.15 - b.z) * 3.2 * dt; Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: clamp(D + 8, 14, 27) }); }
        else { if (!b.fired) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.hitOnce = false; this.emit("lao"); } const [x, y] = dir(b.ha), v = 29; b.x += x * v * dt; b.y += y * v * dt; b.z += (1.1 - b.z) * 8 * dt; if (!b.hitOnce && hyp(m.x - b.x, m.y - b.y, m.z + .6 - b.z) < 1.95) { if (this.hurtCat(18, b.x - x, b.y - y, "lao")) b.hitOnce = true; if (b.st !== "lao") { this.follow(); return; } } if ((b.len -= v * dt) <= 0) { b.mk = null; if (b.pha > 1 && b.n < b.pha - 1 && this.mode === "danh") { b.n++; b.t = 0; b.fired = false; } else this.set("met", 1.5); } }
      } else if (b.st === "met") { b.z += (.95 - b.z) * 4 * dt; b.ha = b.a = turn(b.ha, to, .9 * dt); if (u > b.T) this.set("nghi", .6 * this.L.nghi); }
      else if (b.st === "den") {
        orbit(8, 11, 3.6); const n = b.pha > 1 ? 7 : 5; if (u > .5 * N + b.n * .22 && b.n < n) { const s = this.seg[(b.n * 2 + 1) % NSEG]; this.p.push({ id: ++this.id, k: "den", x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, t: 0, L: 12 }); b.n++; this.emit("thaden1"); } if (u > .5 * N + n * .22 + .25) this.set("nghi", b.pha > 1 ? 0 : .3 * this.L.nghi);      // từ giai đoạn 2, thả đèn xong là đánh tiếp ngay
      } else if (b.st === "lua") {
        const T = 1.05 * N, S = 1.8; b.k = u / T; const [x, y] = dir(b.ha); if (!b.mk) { b.mk = { id: ++this.id, k: "quat", x: 0, y: 0, a: b.ha, g: .40, r: 13, t: 0, T, dmg: 14, cao: 3.2, src: "lua", by: true }; this.h.push(b.mk); this.emit("luaven"); }
        b.ha = b.a = turn(b.ha, to, (u < T * .8 ? 5.5 : u < T ? 0 : b.pha > 1 ? .85 : .65) * dt); const v = u < T ? (D - 8.5) * 1.6 : 0; b.x += x * v * dt; b.y += y * v * dt; b.z += ((u < T + S ? 2.7 : 1.2) - b.z) * 3 * dt; b.mk.x = b.x + x * 1.3; b.mk.y = b.y + y * 1.3; b.mk.a = b.ha;
        if (u >= T && !b.fired) { b.fired = true; b.mk.on = true; this.emit("lua"); } if (u > T + S && b.mk && b.mk.on) { b.mk.on = false; b.mk.L = 0; } if (u > T + S + .1) { b.mk = null; this.set("met", 1.15); }
      } else if (b.st === "duoi") {                        // quay lưng, lấy cả thân làm roi quật một vòng cung sát mặt nước; từ giai đoạn 2 quật ngược lại một lần nữa
        const T = (b.n ? .62 : .95) * N, V = .30; b.k = clamp(u / T); if (!b.mk) { b.s = b.n ? -b.s : this.rnd() < .5 ? 1 : -1; b.mk = { id: ++this.id, k: "quat", x: b.x, y: b.y, a: to, g: 1.3, r: 10, t: 0, T, dmg: 18, cao: 1.15, src: "quet", once: true, by: true }; this.h.push(b.mk); this.emit("duoiven"); }
        if (u < T * .72) { b.mk.a = turn(b.mk.a, to, 5 * dt); const [x, y] = dir(to), v = (D - 6) * 1.8; b.x += x * v * dt; b.y += y * v * dt; } b.mk.x = b.x; b.mk.y = b.y; b.z += (1.25 - b.z) * 5 * dt;
        if (u >= T && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + V * .8; this.emit("duoi", b.mk); }
        const w = clamp((u - T + .17) / V), q = b.mk.a - b.s * 1.75 + b.s * 3.5 * (w * w * (3 - 2 * w)), vut = w > 0, k = 1 - Math.exp(-dt * (vut ? 34 : 7)); b.ha = b.a = turn(b.ha, q + Math.PI, (vut ? 26 : 9) * dt); this.roi(q, vut ? .06 : .04, k);      // roi vút sớm một chút để khúc giữa thân đi ngang mèo đúng lúc đòn có hiệu lực
        if (u > T + V + (b.n || b.pha < 2 ? .25 : .1)) { b.mk = null; if (b.pha > 1 && !b.n) { b.n = 1; b.t = 0; b.fired = false; } else this.set("met", 1.2); } this.kep(); return;
      } else if (b.st === "troi") {                        // lặn xuống hồ, bóng lướt theo mèo rồi trồi thẳng lên, vắt cầu vồng sang bên kia và lặn tiếp
        const S = 2.6, n = b.pha; if (b.fired === false) { b.fired = 0; b.v0 = b.z; this.emit("troiven"); }
        if (b.fired === 0) { const T = .62 * N, w = clamp(u / T); b.k = w; this.fly(b.x + dir(b.ha)[0] * 5, b.y + dir(b.ha)[1] * 5, b.z, 8, 3, dt); b.z = lerp(b.v0, -S, w * w); if (b.z < 0 && !b.uot) { b.uot = true; this.emit("lanxuong", { x: b.x, y: b.y }); } if (w >= 1) { b.fired = 1; b.t = 0; } }
        else if (b.fired === 1) { const T = (b.n ? .85 : 1.05) * N; b.k = clamp(u / T); b.z = -S; if (!b.mk) b.mk = this.warn(m.x, m.y, 2.7, T, 18, "troi", b.n === n - 1 ? 10 : 0, 3); if (u < T * .66) { const l = Math.max(1, hyp(m.x, m.y) / 17), k = 1 - Math.exp(-dt * 6); b.mk.x += (m.x / l - b.mk.x) * k; b.mk.y += (m.y / l - b.mk.y) * k; } const k = 1 - Math.exp(-dt * 5), px = b.x, py = b.y; b.x += (b.mk.x - b.x) * k; b.y += (b.mk.y - b.y) * k; if (hyp(b.x - px, b.y - py) > .02) b.ha = b.a = turn(b.ha, ang(b.x - px, b.y - py), 8 * dt);
          if (u >= T) { b.x = b.mk.x; b.y = b.mk.y; b.mk = null; const [x, y] = dir(b.ha); if (hyp(b.x + x * 8, b.y + y * 8) > 15) b.ha = b.a = ang(-b.x, -b.y); b.fired = 2; b.t = 0; b.n++; this.emit("troilen", { x: b.x, y: b.y }); } }
        else { const het = b.n >= n, T = 1.0, w = clamp(u / T), [x, y] = dir(b.ha); b.x += x * 8.5 * dt; b.y += y * 8.5 * dt; b.z = -S + (het ? S + 3.2 : 0) * w + 4 * (het ? 5 : 8.6) * w * (1 - w); b.k = 1; if (w > .5 && !het && b.z < 0 && !b.uot) { b.uot = true; this.emit("lanxuong", { x: b.x, y: b.y }); } if (b.z > .5) b.uot = false; if (w >= 1) { b.t = 0; if (het) { b.uot = false; this.set("met", 1.5); } else b.fired = 1; } }
      } else if (b.st === "loc") {                         // ba cột lốc lửa đuổi theo mèo
        orbit(7, 13, 5); b.k = u / (.9 * N); if (!b.fired && u > .5 * N) { b.fired = true; for (let i = 0; i < 3; i++) { const a = Math.atan2(m.y, m.x) + (i + .5) * TAU / 3; this.h.push({ id: ++this.id, k: "loc", x: Math.cos(a) * 13, y: Math.sin(a) * 13, vx: 0, vy: 0, r: 1.25, t: 0, T: .9 * N, L: 8.5, dmg: 13 }); } this.emit("loc"); } if (u > 1.3 * N) this.set("nghi", .5 * this.L.nghi);
      } else if (b.st === "mua") {                         // bay vút lên, thả đèn trời rơi thành hình hoa quanh mèo
        orbit(11, 12, 8.5); const T = .7 * N, n = 4; b.k = u / T; if (u > T + b.n * .95 * N && b.n < n) { for (let i = 0; i < 5; i++) { const a = i * Math.PI / 2 + b.n * Math.PI / 4, r = i < 4 ? 4.7 : 0, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (hyp(x, y) < RA + 1) this.warn(x, y, 2.3, 1.2 * N, 15, "muaden", 0, 3); } b.n++; } if (u > T + n * .95 * N + 1.2) this.set("nghi", .5 * this.L.nghi);
      } else if (b.st === "vong") {
        const T = 2.3 * N; b.k = u / T; if (!b.mk) { b.tx = m.x; b.ty = m.y; b.mk = this.warn(m.x, m.y, 5.4, T, 24, "vong"); b.th = Math.atan2(b.y - b.ty, b.x - b.tx); this.emit("vong"); } b.th += 3.7 * dt; const R = lerp(Math.max(6.4, hyp(b.x - b.tx, b.y - b.ty)), 6.4, clamp(u * 2)), x = b.tx + Math.cos(b.th) * R, y = b.ty + Math.sin(b.th) * R, k = 1 - Math.exp(-dt * 9), px = b.x, py = b.y; b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (1.3 - b.z) * 5 * dt; if (hyp(b.x - px, b.y - py) > 1e-4) b.ha = b.a = turn(b.ha, ang(b.x - px, b.y - py), 9 * dt);
        if (u > T + .15) { b.mk = null; this.set("met", 1.35); }
      }
      if (!["lao", "lua", "vong", "duoi", "troi"].includes(b.st)) b.mk = null; if (b.st !== "troi") b.uot = false; b.san = b.st === "troi" ? -3.4 : Math.min(.55, (b.san ?? .55) + 7 * dt); this.kep(); this.follow();
    }
    kep() { const b = this.b, r = hyp(b.x, b.y); if (r > 24) { b.x *= 24 / r; b.y *= 24 / r; } }
    /** thân rồng duỗi thẳng thành roi theo hướng q, càng ra đuôi càng trễ; k: bám nhanh hay chậm */
    roi(q, tre, k) { const b = this.b; this.seg.forEach((s, i) => { const [x, y] = dir(q - b.s * tre * i), R = 1.4 + i * .98; s.x += (b.x + x * R - s.x) * k; s.y += (b.y + y * R - s.y) * k; s.z += (Math.max(.6, 1.15 - .05 * i) - s.z) * k; }); }
    follow() { let q = this.b, d = 1.45; const [x, y] = dir(this.b.ha); q = { x: q.x - x * .3, y: q.y - y * .3, z: q.z }; for (let i = 0; i < this.seg.length; i++) { const s = this.seg[i]; let ex = s.x - q.x, ey = s.y - q.y, ez = s.z - q.z; ez += .012 * Math.sin(this.t * 3 - i * .8); const l = hyp(ex, ey, ez) || 1; s.x = q.x + ex / l * d; s.y = q.y + ey / l * d; s.z = Math.max(this.b.san ?? .55, q.z + ez / l * d); q = s; d = SEGD * (1 - .025 * i); } }

    /** ba mặt để xếp hạng: né đòn, tốc độ, phong độ. h: hạng 0 (S) tới 3 (C); them: còn thiếu bao nhiêu thì lên được hạng kế */
    get hangBa() {
      const d = this.dem, xet = (v, B) => { const i = B.findIndex(x => v >= x); return i < 0 ? 3 : i; }, ne = d.bidanh / this.he, hn = [...BAC_NE, 1 / 0].findIndex(x => ne <= x), nh = d.tg ? d.chuan / d.tg : 0, hh = xet(nh, BAC_NHANH), dp = d.td ? d.pdS / d.td : 0, hd = xet(dp, BAC_DEP);
      return { ne: { h: hn, them: hn ? Math.max(1, d.bidanh - Math.floor(BAC_NE[hn - 1] * this.he)) : 0 }, nhanh: { h: hh, them: hh ? Math.max(1, Math.ceil(d.tg - d.chuan / BAC_NHANH[hh - 1])) : 0 }, dep: { h: hd, them: hd ? BAC_DEP[hd - 1] - dp : 0 } };
    }
    get rank() { if (this.tu && !this.tdo) return this.tu.rank; if (this.lai) return this.lai.rank; if (this.dem.hoisinh) return "C"; const b = this.hangBa, t = 9 - b.ne.h - b.nhanh.h - b.dep.h, i = TONG.findIndex(x => t >= x); return CHUH[i < 0 ? 3 : i]; }
  }
  const api = { Arena, Kich, VAO, HANG, KO, BO, MUC, QUAI, MOC, KIET, TUYET, NAC, TPHAN, HOI_NE, HOISINH, RA, CS, NSEG, SEGD, /** thêm một đối thủ ngoài Hành trình (hình nhân của doikhang.js) */ themQuai(q, D) { QUAI[q] = D; CHUAN[q] = [115, 2.2]; }, dir, ang, wrap, turn, clamp, lerp };
  if (typeof module !== "undefined") module.exports = api; else root.HTudo = api;
})(typeof self !== "undefined" ? self : this);
