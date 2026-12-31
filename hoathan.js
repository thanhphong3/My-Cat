/* Hoá thần tướng: thân người đầu thú, mặc giáp riêng của từng con giáp. Luật, không đụng tới màn hình; hình ở thantuong3d.js.
   Đánh, né chuẩn, phản đòn, làm choáng thì đầy thanh thần khí. Đầy rồi bấm F để hoá, mỗi trận một lần, được T giây. tudo.js gọi các hàm ở đây. */
(function (root) {
  const EN = {}, _ = (vi, en) => (EN[vi] = en, vi), hyp = Math.hypot;
  /* T: giây ở dạng thần tướng; dmg, the: hệ số sát thương và thanh choáng của đòn thường (tuyệt chiêu giữ nguyên vì đã tính theo phần máu của boss); nhan: phần sát thương phải chịu.
     Còn lại là thần khí được thêm: kd mỗi điểm sát thương gây ra, ne né chuẩn, phan phản đòn, choang và pha khi boss choáng hoặc sang giai đoạn, dau khi bị đánh */
  const SO = { T: 12, dmg: 1.4, the: 1.5, nhan: .5, kd: .022, ne: 8, phan: 12, choang: 15, pha: 15, dau: 2, DAY: 100 };
  /* Cảnh biến hình, tính bằng giây: hien thần thú hiện ra sau lưng, nhap nhập vào người, than người đứng dậy trong cột lửa, giap từng món giáp bay vào cách nhau buoc giây, choang áo choàng, nhay bật lên, giang đấm xuống đất, oai đứng dậy gầm.
     Bấm nút bất kỳ sau bo giây thì nhảy thẳng tới lúc giáng xuống */
  const CANH = { bo: .9, hien: .75, nhap: 1.85, than: 2.55, giap: 3.55, buoc: .36, choang: 5.71, nhay: 6.15, giang: 6.55, oai: 6.95, T: 8.3 }, MON = ["chan", "hong", "nguc", "tay", "vai", "mu"];

  /* Mỗi vai một bản: id tệp hình, ten hiện lên màn hình, dau(A, m) lúc vừa hoá xong, buoc(A, m, dt) mỗi bước, su(A, n, d) nghe sự kiện của trận */
  const VAI = {
    cop: { id: "dan", ten: _("SƠN QUÂN GIÁNG THẾ", "LORD OF THE MOUNTAIN"), phu: _("Gầm làm đối thủ khựng lại", "Your roar makes foes freeze"), khung: .65, cho: 2.2,
      su(A, n, d) { if (n === "vaichieu" && d === "gamra" && A.tuong.cd <= 0 && A.near(9)) { A.tuong.cd = this.cho; A.khungT = this.khung; const f = A.focus; A.emit("thanchieu", { k: "khung", x: f.x, y: f.y, z: f.z }); } } },
  };

  const cua = A => A.tu ? null : VAI[A.vai] || null;
  function them(A, v) { const m = A.m; if (!cua(A) || A.tuong || A.thanXong || A.mode !== "danh" || m.tk >= SO.DAY) return; m.tk = Math.min(SO.DAY, m.tk + v); if (m.tk >= SO.DAY) A.emit("thanday"); }
  const san = A => !!cua(A) && !A.tuong && !A.thanXong && A.mode === "danh" && A.m.hp > 0 && A.m.tk >= SO.DAY;
  /** bấm F: ngừng trận, dọn đòn đang bay, giãn khoảng cách với đối thủ rồi chạy cảnh biến hình */
  function hoa(A, K) {
    if (!san(A)) return false; const m = A.m, b = A.b, f = A.focus; m.tk = 0; A.thanXong = true; A.dem.than = 1; Object.assign(m, { nap: false, giu: 0, vx: 0, vy: 0, vz: 0, z: 0, nhay: 0, khong: 0, st: "bien", t: 0, d: CANH.T, iv: 9 }); A.buf = null; A.h = []; A.p = A.p.filter(p => p.k === "sen"); A.slow = A.stop = 0; A.hen = [];
    if (A.quai === "cua" || (A.D && !A.D.bay)) b.z = 0; b.vx = b.vy = b.vz = 0; b.ket = false; b.mk = null; if (A.quai === "anh") { b.nen = false; b.an = 0; A.bong = []; }
    const R = Math.max(7.5, A.D ? A.D.R + 1 : A.quai === "cua" ? 9.5 : 7.5), g = Math.atan2(m.y - f.y, m.x - f.x); if (hyp(m.x - f.x, m.y - f.y) < R) for (let i = 0; i < 24; i++) { const a = g + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R; if (hyp(x, y) < K.RA - 4) { m.x = x; m.y = y; break; } }
    m.a = K.ang(f.x - m.x, f.y - m.y); A.set("choang", 99); A.mode = "bien"; A.mt = 0; A.tuong = { t: SO.T, T: SO.T, cd: 0, V: VAI[A.vai], giang: false }; A.emit("bien"); return true;
  }
  function boCanh(A) { if (A.mode === "bien" && A.mt > CANH.bo && A.mt < CANH.nhay) { A.mt = CANH.nhay; A.emit("bienbo"); } }
  function buocCanh(A, dt, K) {
    const m = A.m, k = A.tuong; m.t += dt; m.iv = 9; if (!k.giang && A.mt >= CANH.giang) { k.giang = true; A.emit("biengiang"); }
    if (A.mt >= CANH.T) { const f = A.focus; A.mode = "danh"; m.st = "di"; m.t = 0; m.iv = 1; m.combo = -1; m.a = K.ang(f.x - m.x, f.y - m.y); A.set("choang", 1); if (k.V.dau) k.V.dau(A, m); A.emit("bienxong"); }
  }
  /** hết giờ, gục, hoặc boss kiệt sức: trở lại dạng thú */
  function het(A) { if (!A.tuong) return; A.tuong = null; A.khungT = 0; A.emit("thanhet"); }
  function buoc(A, dt) { const k = A.tuong; if (!k || A.mode !== "danh") return; k.cd -= dt; if (k.V.buoc) k.V.buoc(A, A.m, dt); if (!A.tap || k.t > .05) k.t -= dt; if (k.t <= 0) het(A); }

  const api = { EN, SO, CANH, MON, VAI, cua, co: v => !!VAI[v], them, san, hoa, boCanh, buocCanh, het, buoc };
  if (typeof module !== "undefined") { module.exports = api; Object.assign(require("./chu.js").EN, EN); } else { root.HHoaThan = api; Object.assign(root.HChu.EN, EN); }
})(typeof self !== "undefined" ? self : this);
