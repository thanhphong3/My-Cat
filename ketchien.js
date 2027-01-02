/* Hai trận lớn của hồi kết, ket.js ghép vào danh sách chặng.
     canhtu   : Trận Canh Tư. Mười một người bạn lần lượt đứng chắn cổng Trời, ai cũng hoá thần ngay được, và ai cũng ngủ sau bốn tiếng mõ. Trận này phải thua, mà không hiện chữ thua.
     rangdong : Trận Rạng Đông, năm hồi.
                1 mười một người bạn mộng du đánh mèo, chỉ né được thôi        2 lại thật gần, bấm K gọi tên từng người
                3 ba mũi trên Thiên Đình, mỗi mũi một tướng, bấm U để đổi vai   4 Gấu Ăn Trời: chịu đòn, hoá thần, mười hai tuyệt chiêu nối nhau
                5 chạy theo tiếng gọi trong bóng tối, rồi gõ tiếng mõ thứ năm
   Máy trạng thái của Rạng Đông nằm trong A.rd: h là hồi, b là đoạn đang chạy, t là giây của đoạn đó. Phần hình (ketchien3d.js) và người lái (tulai.js) chỉ đọc A.ct, A.rd, A.linh.
   Không đụng tới màn hình nên chạy thử được bằng node (thu_ketchien.js). */
(function (root) {
  const V_ = typeof module !== "undefined" ? require("./vai.js") : root.HVai, THAN = () => typeof module !== "undefined" ? require("./hoathan.js") : root.HHoaThan;
  const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, RA = 21;
  const VAI = { ty: "chuot", suu: "trau", dan: "cop", thin: "rongcon", ti: "ran", ngo: "ngua", mui: "de", than: "khi", dau: "ga", hoi: "heo", tuat: "cho", mao: "meo" }, VONG = ["ty", "suu", "dan", "mao", "thin", "ti", "ngo", "mui", "than", "dau", "tuat", "hoi"], BAN = VONG.filter(x => x !== "mao");

  /* ================================================================ lời thoại */
  /** thứ tự ngã ở Trận Canh Tư và câu cuối của từng con trước khi ngủ. Câu của Tuất nằm ở phim sau trận, lúc mèo về tới */
  const NGA = [
    { id: "ty", loi: "Nó sắp... Trống trơn. Tao không thấy gì hết. Chạy đi!" },
    { id: "ngo", loi: "Tui dừng lại được rồi mà. Dừng ở đây, không lùi nữa." },
    { id: "thin", loi: "Vì sao ông làm vậy? ... Ông cũng không nhớ hả?" },
    { id: "than", loi: "Nó đứng sững lại kìa... Vậy là ông cũng có người để nhớ." },
    { id: "mui", loi: "Già nhường ai cũng được. Trừ ông." },
    { id: "hoi", loi: "Em thức nè. Em không ngủ. Em không..." },
    { id: "dau", loi: "Chưa. Phải để dành cho bạn." },
    { id: "ti", loi: "Ta nhận ra ông từ lúc bắt tay. Ta không nói. Lại là ta không nói." },
    { id: "suu", loi: "Tui ngủ đứng quen rồi. Ông đi vòng đi." },
    { id: "dan", loi: "Đứng sau lưng tao." },
    { id: "tuat", loi: "Chưa. Cậu ấy chưa về." }];
  const CT = { vao: ["Ngủ đi. Để ta gác cho.", "Mệt thì nằm xuống con.", "Giữ làm gì cho mỏi tay.", "Ta chỉ tìm người đã nhốt ta.", "Con đứng đó lâu rồi. Nghỉ đi."], giong: "Ông ơi, sáng chưa?", tuat: "Tớ hứa rồi. Tớ chưa ngủ được." };
  /** lúc mèo gọi tên: gọi, rồi trả lại câu nói người đó đã mang mười năm */
  const GOI = {
    ty: ["Tý!", "Không phải tại cậu gặm sổ. Tại tớ. Cậu chỉ giấu tên tớ thôi."], suu: ["Sửu!", "Tớ cầm dây mũi cậu đi vòng. Cậu biết đường mà."], dan: ["Dần!", "Hôm đó tớ lùi một bước. Tớ xin lỗi. Tớ không sợ cậu đâu."], thin: ["Thìn!", "Cậu hỏi sao tớ khóc. Giờ tớ kể nè."], ti: ["Tỵ!", "Cậu nói đúng. Tớ biết từ lúc đó rồi."], ngo: ["Ngọ!", "Thôi. Một quãng là đủ rồi."],
    mui: ["Mùi!", "Có. Có hại. Tớ biết mà tớ im."], than: ["Thân!", "Bữa nay khỏi điểm danh giùm. Tớ tới rồi."], dau: ["Dậu!", "Chút nữa cậu gáy nha. Gáy thật to."], tuat: ["Tuất!", "Tớ về rồi. Cậu khỏi đợi nữa."], hoi: ["Hợi!", "Cậu thấy hết phải không. Cảm ơn cậu đã thức."] };
  /* Các đoạn không đánh: dai là độ dài, loi: [giây, câu, 1 nếu là lời nhân vật, hiện mấy giây], sau: đoạn kế tiếp */
  const DOAN = {
    "1hoi": { dai: 14, sau: "2day", loi: [[.4, "Ông nói cứu bà. Vậy còn ông, ông giữ vì ai?", 1, 3.2], [6, "Ta cần gì bà già đó.", 1, 2.6], [9.4, "Hắn giật hạt sao, nuốt vào bụng. Trăng tắt. Ngọn đèn trên chùa tắt.", 0, 4]] },
    "2day": { dai: 15.5, sau: "2goi", loi: [[2.4, "Lại là con hả.", 1, 1.8], [4.5, "Lần trước ta không kịp hỏi: trời sáng chưa?", 1, 3], [8.1, "Chưa. Có người xúi con. Mà tay giữ là tay con.", 1, 3.4], [12.2, "Tại tớ.", 1, 2.4]] },
    "2du": { dai: 10, sau: "3len", loi: [[.6, "Còn người thứ tư đâu?", 1, 2.2], [3.2, "Mặc Liên!", 1, 2.2], [6, "Có mặt.", 1, 2.6]] },
    "3len": { dai: 18, sau: "3san", loi: [[.6, "Ai nghe thấy thì dậy đi! Lên giữ Trời!", 1, 3], [4.2, "Kim Quy rẽ nước lần nữa. Cái hồ dựng lên thành một con đường.", 0, 4], [8.8, "Mười hai đoàn người, mười hai màu đèn, chạy ngược lên trời.", 0, 3.6], [13, "Ra là mi. Chuyện đó tính sau.", 1, 3]] },
    "4gau": { dai: 12, sau: "4chiu", loi: [[.6, "Vô Canh cởi áo tơi.", 0, 2.4], [4.4, "Ngủ đi. Để ta gác cho.", 1, 2.8], [8, "Không có bóng thì không có thân. Đòn nào cũng lọt qua.", 0, 3.4]] },
    "4dang": { dai: 12, sau: "4ten", loi: [[.6, "Lần này ta ở lại. Mọi người đi đi.", 1, 3], [5, "Đăng Long châm lửa cháy hết mọi chiếc đèn trên mình.", 0, 3.4], [8.8, "Sau lưng con gấu hiện ra một cái bóng.", 0, 2.8]] },
    "4ten": { dai: 21, sau: "4cho", loi: [[.5, "Tý!", 1, 1.4], [2.2, "Cả phố chuột cùng gọi. Mỗi tiếng gọi, một món giáp.", 0, 3.2], [5.8, "Sửu! Dần! Thìn!", 1, 1.9], [8, "Tỵ! Ngọ! Mùi!", 1, 1.9], [10.2, "Thân! Dậu! Tuất! Hợi!", 1, 2.2], [13.2, "Mười một người quay lại. Còn một chỗ trống trên vòng kim đồng hồ.", 0, 3.6], [17.4, "Mặc Liên!", 1, 3]] },
    "4nut": { dai: 13, sau: "5nha", loi: [[.6, "Vầng trăng trên ngực gấu nứt ra một khe nhỏ xíu. Thần tướng không chui lọt.", 0, 4], [5.4, "Mèo cởi kiếm. Cởi mũ. Cởi vai. Cởi ngực.", 0, 3], [9.4, "Đi được rồi.", 1, 1.8]] },
    "5nha": { dai: 9, sau: "5ten", loi: [[1.2, "Trong bụng con gấu là một căn nhà nhỏ. Chiếu còn trải, cơm còn nóng.", 0, 3.6], [5.4, "Bé gái quay lại. Nó không có mặt.", 0, 2.8]] },
    "5ten": { dai: 15, sau: "5duoi", loi: [[.8, "Em ấy tên gì?", 1, 2.4], [6.2, "Vậy thì đừng ai nhớ ai nữa.", 1, 3], [10.4, "Căn nhà sập tối. Ngoài kia có tiếng ai gọi. Đi theo tiếng đó.", 0, 3.8]] },
    "5hat": { dai: 8, sau: "5bon", loi: [[1, "Bé gái chìa hạt sao ra. Tay kia đưa cái mõ.", 0, 3.7], [5, "Còn thiếu một tiếng.", 1, 2.2]] },
    "5bon": { dai: 5.6, sau: "5cho", loi: [] },
    "5nam": { dai: 9, sau: "xong", loi: [[1, "Bánh Xe Ngày Đêm nhích một nấc.", 0, 2.8], [5.2, "Rồi con cũng giữ thôi. Ta đợi được.", 1, 3.2]] },
  };
  const LOI1 = [[1.4, "Cậu về trễ quá. Ngủ đi.", 1, 2.4], [5, "Họ không biết là con đâu. Con đánh, họ đau đó.", 1, 3], [13, "Thêm một chút nữa thôi. Đưa đây, ta gắn nó vào bánh xe.", 1, 3.4], [22, "Rồi bà con ngồi đó hoài, trà không nguội. Con muốn vậy mà.", 1, 3.6]];
  const LOI4 = [[2, "Hắn vặn bánh xe về phía đêm. Ngôi chùa bị hút lên trước tiên.", 0, 3.4], [7.5, "Ta nằm một chỗ mấy trăm năm rồi. Đứng một lúc có sao đâu.", 1, 3.6], [15, "Dưới đó sao rồi?", 1, 1.8], [17.2, "Còn đứng! Trên đó sao?", 1, 2], [19.6, "Cũng vậy!", 1, 1.6]];
  const TIENG = [["ty", "Bẫy sập"], ["suu", "Tiếng mẹ gọi"], ["dan", "Chiêng"], ["thin", "Sấm"], ["ti", "Nhịp tim"], ["ngo", "Lục lạc"], ["mui", "Mõ"], ["than", "Tiếng khỉ trả lời"], ["dau", "Tiếng gáy nghẹn"], ["tuat", "Đuôi chó đập"], ["hoi", "Gõ máng"]];

  /* ================================================================ lính nhà Tối: lũ bóng không mặt, quạ đêm, đốm ma
     A.linh: [{ id, kieu, x, y, z, a, hp, st, t }]. st: len (trồi lên), toi (đi tới), bao (sắp đánh), met, chet */
  const KIEU = { bong: { hp: 34, v: 3.6, r: .75, z: .9, dmg: 7, tam: 1.9 }, qua: { hp: 16, v: 6.4, r: .6, z: 1.7, dmg: 6, tam: 1.6 }, dom: { hp: 22, v: 4.6, r: .6, z: 1.1, dmg: 7, tam: 1.7 } };
  let K = null, noi, ke; const LINH_MAX = 9;
  const sinh = (A, kieu, x, y, n = 1) => { for (let i = 0; i < n && A.linh.length < LINH_MAX; i++) { const a = A.rnd() * TAU, q = K.giu({ x: x + Math.cos(a) * 1.6 * (n > 1 ? 1 : 0), y: y + Math.sin(a) * 1.6 * (n > 1 ? 1 : 0) }, RA - 1); A.linh.push({ id: ++A.id, kieu, x: q.x, y: q.y, z: 0, a: 0, hp: KIEU[kieu].hp, st: "len", t: 0, s: A.rnd() * 9 }); ke(A, "linhlen", { x: q.x, y: q.y, kieu }); } };
  const quanhMep = (A, kieu, n) => { for (let i = 0; i < n; i++) { const a = A.rnd() * TAU, r = 11 + A.rnd() * 6; sinh(A, kieu, A.m.x * .4 + Math.cos(a) * r, A.m.y * .4 + Math.sin(a) * r); } };
  function buocLinh(A, dt) {
    const m = A.m; let danh = A.linh.filter(l => l.st === "bao").length;
    for (const l of A.linh) {
      const k = KIEU[l.kieu], dx = m.x - l.x, dy = m.y - l.y, d = hyp(dx, dy) || .01; l.t += dt; if (l.hp <= 0 && l.st !== "chet") { l.st = "chet"; l.t = 0; } if (l.st === "chet") continue; if (l.choang > 0) { l.choang -= dt; continue; }
      l.a = K.turn(l.a, K.ang(dx, dy), 6 * dt); if (l.st === "len") { if (l.t > .7) { l.st = "toi"; l.t = 0; } }
      else if (l.st === "toi") { if (d > k.tam) { l.x += dx / d * k.v * dt; l.y += dy / d * k.v * dt; } else if (danh < 2 && l.t > .6) { danh++; l.st = "bao"; l.t = 0; l.h = A.warn(m.x * .6 + l.x * .4, m.y * .6 + l.y * .4, 1.5, .72 * A.L.nhip, k.dmg, "linh", 0, 2); } for (const e of A.linh) if (e !== l && e.st !== "chet") { const ex = l.x - e.x, ey = l.y - e.y, q = hyp(ex, ey) || .01; if (q < 1.5) { l.x += ex / q * 2.4 * dt; l.y += ey / q * 2.4 * dt; } } K.giu(l, RA - .5); }
      else if (l.st === "bao") { if (l.t > .72 * A.L.nhip + .15) { l.st = "met"; l.t = 0; } } else if (l.t > 1.1) { l.st = "toi"; l.t = 0; }
    }
    A.linh = A.linh.filter(l => l.st !== "chet" || l.t < .5);
  }
  const phanLinh = A => A.linh.filter(l => l.st !== "chet").map(l => ({ x: l.x, y: l.y, z: KIEU[l.kieu].z, r: KIEU[l.kieu].r, m: 1, k: "linh", l }));
  function danhLinh(A, l, dmg, o, x, y) { const k = KIEU[l.kieu]; l.hp -= dmg; const d = hyp(l.x - A.m.x, l.y - A.m.y) || 1; l.x += (l.x - A.m.x) / d * .5; l.y += (l.y - A.m.y) / d * .5; if (l.st === "bao" && l.h && !l.h.no) { l.h.L = 0; l.st = "met"; l.t = 0; } A.emit("trung", { x: l.x, y: l.y, z: k.z, dmg: Math.round(dmg), nang: !!o.nang, k: o.k }); if (l.hp <= 0) { l.st = "chet"; l.t = 0; A.haLinh = (A.haLinh || 0) + 1; ke(A, "linhchet", { x: l.x, y: l.y, z: k.z, kieu: l.kieu }); } }
  /** đòn rơi vào lính thì trả về true. Đòn nặng và đòn lan của thần tướng quét trúng cả đám đứng gần */
  function trungLinh(A, dmg, o, x, y, cachBoss) {
    let T = null, d0 = Math.min(3, cachBoss); for (const l of A.linh) { if (l.st === "chet") continue; const d = hyp(l.x - x, l.y - y) - KIEU[l.kieu].r; if (d < d0) { d0 = d; T = l; } } const lan = o.nang || o.k === "than" ? 2.6 : 0; let n = 0; for (const l of A.linh) if (l.st !== "chet" && (l === T || lan && hyp(l.x - x, l.y - y) < lan)) { danhLinh(A, l, dmg * (A.tuong ? 1.15 : 1), o, x, y); n++; }
    if (n) { A.chuoi++; A.chuoiT = 2.4; A.best = Math.max(A.best, A.chuoi); A.dem.don++; A.m.sen = Math.min(100, A.m.sen + (o.sen || 0)); A.themNo(dmg * .05); THAN().them(A, dmg * .02); A.phongDo(o.loai || (o.k in { cao: 1, sen: 1 } ? o.k : "cao")); A.score += Math.round(dmg * 6); } return !!T;
  }
  const quetLinh = (A, r = 99, x = 0, y = 0) => { for (const l of A.linh) if (l.st !== "chet" && hyp(l.x - x, l.y - y) < r) { l.st = "chet"; l.t = 0; l.hp = 0; ke(A, "linhchet", { x: l.x, y: l.y, z: 1, kieu: l.kieu }); } };

  /* ================================================================ đồ dùng chung cho hai trận */
  function vaoVai(A, id, x, y, a = Math.PI) {
    const m = A.m; if (A.tuong) THAN().het(A); A.vai = VAI[id]; A.V = V_.VAI[A.vai]; A.idVai = id; Object.assign(m, { vx: 0, vy: 0, vz: 0, z: 0, a, st: "di", t: 0, d: 0, combo: -1, comboT: 0, nhay: 0, khong: 0, nap: false, giu: 0, spd: 0, lay: 0, ghi: 0, phanNe: 0, iv: Math.max(m.iv, .6) }); A.buf = null; A.p = A.p.filter(p => p.k !== "sen"); if (A.V.dau) A.V.dau(A, m); m.x = x; m.y = y; m.a = a; ke(A, "doivai", { id, x, y });
  }
  /** khoá tay người chơi trong những đoạn không đánh. phim(k): chặn một nút, trả về true là đã dùng */
  function mac(A, phim) {
    const p = A.press.bind(A), r = A.release.bind(A), s = A.step.bind(A); A.giuTay = false; A.linh = []; A.press = k => { if (A.mode === "danh" && phim(k)) return; if (A.giuTay && A.mode === "danh") return; p(k); }; A.release = k => { if (k === "K") A.m.giuK = 0; r(k); }; A.step = (dt, inp) => s(dt, A.giuTay ? { x: 0, y: 0 } : inp);
    const no = A.emit; A.emit = (n, d) => { if (n === "tuyetno") quetLinh(A, 12, A.focus.x, A.focus.y); no(n, d); };
  }
  /** hoá thần tướng mà bỏ qua phần dạo đầu: nhảy thẳng tới lúc đấm xuống đất */
  const hoaNhanh = A => { const H = THAN(); if (!H.san(A)) return false; H.hoa(A, { RA, ang: K.ang }); if (A.mode === "bien") A.mt = H.CANH.nhay; return true; };
  const dungYen = A => { const m = A.m; m.vx = m.vy = 0; m.nap = false; m.spd = 0; A.buf = null; };

  /* ================================================================ Trận Canh Tư */
  const CHIA = i => 11 - .45 * i, GO = .66, NGU = 2.9, CONG = -14.5;
  const ctBuoc = A => NGA[A.ct.i];
  function ctVao(A, i) {
    const b = A.b, c = A.ct; if (i >= NGA.length) { A.h = []; A.p = []; A.mode = "win"; A.emit("win"); return; } Object.assign(c, { i, id: NGA[i].id, t: 0, T: CHIA(i), go: 0, tat: 0, ngu: 0, b: "danh" }); A.giuTay = false; A.h = []; A.p = []; A.thanXong = false; vaoVai(A, c.id, (i % 2 ? 1 : -1) * 2.2, -10.5); Object.assign(A.m, { hp: A.m.max, no: 100, tk: 100, sen: 60, iv: 1.2 }); A.emit("thanday");
    b.y = Math.max(b.y, 9); K.giu(b, 15); A.set("nghi", .8); noi(A, CT.vao[i % CT.vao.length], 1, 2.4); ke(A, "ctvai", { id: c.id, i });
  }
  /** hết giờ, hết máu, hoặc hắn đã tới cổng: bốn tiếng mõ */
  const ctGo = A => { const c = A.ct; if (c.b !== "danh") return; c.b = "go"; c.t = 0; A.h = []; A.p = []; A.linh.forEach(l => l.choang = 9); A.set("go", 99); };
  const ctNgu = A => { const c = A.ct, m = A.m; c.b = "ngu"; c.t = 0; if (A.tuong) THAN().het(A); A.giuTay = true; dungYen(A); m.z = 0; m.vz = 0; m.st = "di"; c.nga.push({ id: c.id, x: m.x, y: m.y, a: m.a, dung: c.id === "suu" }); noi(A, NGA[c.i].loi, 1, NGU - .2); ke(A, "nga", { id: c.id, i: c.i, x: m.x, y: m.y }); };
  const canhtu = (M) => ({
    hp: 9000, than: 1.7, r: 1, day: 1.5, R: 7.5, co: 1, vaoKieu: "di", vai: "chuot",
    khoi(A) {
      A.ct = { i: -1, nga: [], b: "danh", t: 0, T: 1 }; mac(A, k => { if (k === "F" && A.ct.b === "danh") { hoaNhanh(A); return true; } return A.ct.b !== "danh" && k !== "L" && k !== "N" && k !== "J" && k !== "K"; }); A.finish = () => {}; A.kiemTra = () => {}; A.moHoa = () => {};
      const h = A.hurtCat.bind(A); A.hurtCat = (d, ...r) => { const m = A.m, c = m.hp; if (A.ct.b !== "danh") return false; m.hp = c + 999; const k = h(d, ...r); m.hp = Math.min(m.hp - 999, m.max); if (m.hp <= 1) { m.hp = 1; ctGo(A); } return k; };
      ctVao(A, 0);
    },
    vao(A) { const b = A.b, w = clamp(A.mt / 2.8); b.x = 0; b.y = lerp(18.5, 12, w); b.z = 0; b.a = b.ha = 0; b.toc = w < 1 ? .5 : 0; },
    moi(A, dt) {
      const c = A.ct, b = A.b, m = A.m; A.stepNoi(A, dt); b.hp = b.max; b.the = 0; b.pha = Math.min(3, 1 + Math.floor(c.i / 4)); if (A.mode === "tuyet") { c.tuyet = 1; return; } if (A.mode !== "danh" || b.st === "vao") return;
      if (c.tuyet) { c.tuyet = 0; b.y = Math.min(13, b.y + 5); if (b.st === "choang") b.T = Math.min(b.T, 1); } buocLinh(A, dt); c.t += dt;
      if (c.b === "danh") { if (b.st === "go") A.set("nghi", .4); if (c.t > c.T || b.y < CONG + 2) ctGo(A); else if ((c.lt = (c.lt ?? 2) - dt) <= 0) { c.lt = 3.4 - .12 * c.i; quanhMep(A, A.rnd() < .7 ? "bong" : "qua", 1 + (c.i > 4 ? 1 : 0)); } }
      else if (c.b === "go" || c.b === "go2") { m.lay = .3; m.iv = Math.max(m.iv, .2); const n = Math.min(4, Math.floor(c.t / GO)); if (n > c.go) { c.go = n; c.tat = n; ke(A, "go", { n }); if (c.id === "than" && n === 3 && !c.sung) { c.sung = 1; c.b = "sung"; c.t = 0; A.set("sung", 99); noi(A, CT.giong, 1, 2.2); ke(A, "giongbe"); return; } } if (c.t > GO * 4 + .35) { if (c.id === "tuat" && c.b === "go") { c.b = "go2"; c.t = -1.6; c.go = 0; noi(A, CT.tuat, 1, 2.4); } else ctNgu(A); } }
      else if (c.b === "sung") { if (c.t > GO * 4.2) { c.b = "go"; c.t = GO * 3; A.set("go", 99); } }
      else if (c.b === "ngu" && c.t > NGU) { c.sung = 0; ctVao(A, c.i + 1); }
    },
    trung(A, dmg, o, x, y) { const b = A.b, c = A.ct, d = hyp(b.x - x, b.y - y) - 1; if (trungLinh(A, dmg, o, x, y, d)) return false; if (c.b !== "danh" && c.b !== "sung") return false; const m = A.m, l = hyp(b.x - m.x, b.y - m.y) || 1, v = clamp(dmg * .016, .12, 1.3) * (c.b === "sung" ? 2 : 1); b.x += (b.x - m.x) / l * v * .4; b.y = Math.min(13.5, b.y + Math.max(.25, (b.y - m.y) / l) * v); c.day = (c.day || 0) + v; A.chuoi++; A.chuoiT = 2.4; A.best = Math.max(A.best, A.chuoi); A.dem.don++; A.themNo(dmg * .03); A.emit("trung", { x, y, z: 1.7, dmg: Math.round(dmg), nang: !!o.nang, k: o.k }); return false; },
    parts(A) { const b = A.b; return [{ x: b.x, y: b.y, z: b.z + 1.6, r: 1, m: 1, k: "than" }, ...phanLinh(A)]; }, xoa() {},
    chon: (A, D) => [["mo", 2], ["phu", 2], ["tat", D < 7 ? 3 : .6], ["den", 1.6]],
    don: {
      /** đi lên từng bậc, không vội. Đánh trúng thì hắn lùi, không thì hắn cứ tới */
      nghi(A, dt, c) { const b = A.b, v = 1.5 + .11 * A.ct.i; b.ha = b.a = K.turn(b.a, c.to, 2.2 * dt); b.y -= v * dt; b.x += (0 - b.x) * .5 * dt; b.toc = .5; b.z = 0; }, go(A, dt, c) { const b = A.b; b.ha = b.a = K.turn(b.a, c.to, 3 * dt); b.k = (A.ct.t / GO) % 1; b.toc = 0; }, sung(A) { A.b.toc = 0; A.b.k = 0; },
      mo: M.song({ T: .8, n: p => p, dmg: 9, R: 15, met: .5 }), phu: M.mua({ T: .4, n: p => 3 + 2 * p, r: 1.9, rai: 6, Tb: 1.15, dmg: 10, src: "suong", met: 0 }), tat: M.quat({ T: .8, r: 5.6, go: 1.2, dmg: 13, n: p => Math.min(2, p), met: .5, di: 3 }), den: M.dan({ kieu: "dom", T: .55, dot: p => p, q: 5, goc: .3, v: 9, dmg: 9, met: 0 }),
    },
  });

  /* ================================================================ Trận Rạng Đông */
  /** lúc còn ngủ, mỗi người bạn chỉ biết một đòn: đúng đòn người chơi đã quen tay suốt chương của nó */
  const DON_BAN = { ty: ["duong", 7, .75, .72], suu: ["duong", 15, 1.35, 1.05], dan: ["quat", 4.8, 1.2, .85], thin: ["mua", 1.7, 4, 1.05], ti: ["duong", 13, .7, .8], ngo: ["duong", 18, 1.15, .95], mui: ["quat", 4.2, .8, .75], than: ["dam", 2.5, 1, .9], dau: ["mua", 1.5, 3, .9], tuat: ["song", 9, 0, .8], hoi: ["duong", 11, 1.3, .95] };
  const banDau = () => BAN.map((id, i) => { const g = (i + .5) / BAN.length * Math.PI * 1.25 - Math.PI * .125; return { id, x: Math.cos(g) * 9.5, y: Math.sin(g) * 8.5, a: 0, v: 0, st: "nghi", t: 0, tinh: false, g, dau: 0, s: i * 1.7 }; });
  function banDanh(A, q, L) {
    const [loai, r, w, T0] = DON_BAN[q.id], m = A.m, T = T0 * A.L.nhip * 1.15, to = K.ang(m.x - q.x, m.y - q.y); q.st = "bao"; q.t = 0; q.T = T; q.loai = loai; q.a = to; q.mk = null;
    if (loai === "duong") q.mk = K.duong(A, q.x, q.y, to, r, w, T, 11, { src: "lao", by: false }); else if (loai === "quat") q.mk = K.quat(A, T, r, w, 11, { x: q.x, y: q.y, a: to, by: false }); else if (loai === "dam") q.mk = A.warn(m.x, m.y, r, T, 11, "dam", 0, 2.4); else if (loai === "mua") for (let i = 0; i < w; i++) { const p = i ? K.tam(A, 5) : [m.x + m.vx * .3, m.y + m.vy * .3]; A.warn(p[0], p[1], r, T + i * .12, 10, q.id === "thin" ? "set" : "longlua", 0, 3); } ke(A, "banbao", { id: q.id, x: q.x, y: q.y });
  }
  function buocBan(A, dt) {
    const rd = A.rd, m = A.m, ngu = rd.ban.filter(q => !q.tinh), ban = ngu.filter(q => q.st === "bao" || q.st === "ra").length; rd.cho = (rd.cho ?? 1.6) - dt; const song = rd.h === 1 ? 1 + Math.floor(rd.t / 14) : Math.min(2, Math.ceil(ngu.length / 4)), nhip = (rd.h === 1 ? 1.5 - .02 * rd.t : 1.35) * A.L.nghi ** .5;
    if (rd.cho <= 0 && ban < song && ngu.length && !rd.dang) { const Q = ngu.filter(q => q.st === "nghi" && q.t > .8 && hyp(q.x - m.x, q.y - m.y) < 16); if (Q.length) { banDanh(A, Q[Math.floor(A.rnd() * Q.length)]); rd.cho = nhip * (.8 + .5 * A.rnd()); } }
    let it = 0; const TN = rd.ban.filter(q => q.tinh).length; for (const q of rd.ban) {
      q.t += dt; q.dau = Math.max(0, q.dau - dt * 2); const dx = m.x - q.x, dy = m.y - q.y, d = hyp(dx, dy) || .01; let gx = q.x, gy = q.y, v = 3.4;
      if (q.tinh) { const g = it++ / Math.max(1, TN) * TAU + A.t * .12, R = 2.7 + .12 * TN; gx = m.x + Math.cos(g) * R; gy = m.y + Math.sin(g) * R; v = 9; q.ax = Math.cos(g); q.ay = Math.sin(g); }
      else if (q.st === "nghi") { const g = q.g + .22 * Math.sin(A.t * .4 + q.s); gx = Math.cos(g) * 9.5 + m.x * .35; gy = Math.sin(g) * 8.5 + m.y * .35 + (rd.h === 1 ? 2 : 0); q.a = K.turn(q.a, K.ang(dx, dy), 3 * dt); }
      else if (q.st === "bao") { if (q.t >= q.T) { q.st = "ra"; q.t = 0; if (q.loai === "quat" && q.mk) { q.mk.on = true; q.mk.L = q.mk.t + .15; } if (q.loai === "song") A.wave(q.x, q.y, 9, 11); if (q.loai === "duong") { const [x, y] = K.dir(q.a), L = DON_BAN[q.id][1] * .8; q.lx = x * L / .32; q.ly = y * L / .32; } else if (q.loai === "dam") { q.lx = (q.mk.x - q.x) * .8 / .32; q.ly = (q.mk.y - q.y) * .8 / .32; } else q.lx = q.ly = 0; ke(A, "banra", { id: q.id, x: q.x, y: q.y }); } continue; }
      else if (q.st === "ra") { if (q.t < .32) { q.x += q.lx * dt; q.y += q.ly * dt; K.giu(q, RA - 1); } if (q.t > .7) { q.st = "nghi"; q.t = 0; } continue; }
      const ex = gx - q.x, ey = gy - q.y, e = hyp(ex, ey), s = Math.min(e, v * dt * clamp(e)); q.v = s / dt; if (e > .05) { q.x += ex / e * s; q.y += ey / e * s; } if (q.tinh) q.a = K.turn(q.a, e > 1.2 ? K.ang(ex, ey) : K.ang(q.ax, q.ay), 8 * dt); K.giu(q, RA - 1);
    }
  }
  /* ---- ba mũi của hồi 3. can: bí quyết phải dùng lúc tướng đang trốn: [vai, câu nhắc] */
  const MUI = [
    { k: "mada", ten: "Ma Da", phu: "Sông Ngân Hà", vai: ["ty", "suu", "thin"], x: -12, y: 6, hp: 3300, mau: "#5fd0e0", noi: "Xuống đây với ta. Dưới này không ai phải dậy sớm.", ngo: "Cho ta lên một lúc thôi.", chet: "Sông sao cạn một khúc. Nó hết chỗ trốn.", can: ["thin", "Nó trốn dưới sông sao. Bấm U đổi sang Thìn, bấm K hút cạn khúc sông."] },
    { k: "matroi", ten: "Ma Trơi", phu: "Vườn Sao", vai: ["ngo", "than", "dau", "hoi"], x: 0, y: 12, hp: 3500, mau: "#9fe86a", noi: "Đi lối này. Lối này sáng hơn.", ngo: "Sao nào chẳng là sao.", chet: "Dạ Điệp uống cạn đám sao giả. Khu vườn chỉ còn sao thật.", can: ["ngo", "Sao giả lẫn sao thật. Bấm U đổi sang Ngọ, bấm K kéo nắng ra soi."] },
    { k: "quynhap", ten: "Quỷ Nhập Tràng", phu: "Sân Chầu", vai: ["dan", "ti", "mui", "tuat"], x: 12, y: 6, hp: 3700, mau: "#d8a0ff", noi: "Dì đây con. Dì nào cũng là dì.", ngo: "Mặc gì thì là cái đó.", chet: "Lớp da rơi xuống sân, không có ai bên trong.", can: null }];
  /** mỗi vai nhảy vào là một nhát, kèm một món quà riêng */
  const QUA = { ty: "Chỗ này sắp thò lên! Né đi!", suu: "Tui ghì được mà.", thin: "Để tớ hút cạn cho.", ngo: "Nắng tới nè!", than: "Ai lạc thì nghe tớ!", dau: "Theo nhịp tôi.", hoi: "Để em chắn cho!", dan: "Đứng sau lưng ta.", ti: "Nhìn cái bóng ấy.", mui: "Nhường một bước thôi nha.", tuat: "Chỗ này có tớ giữ." };
  function doiVai(A) {
    const rd = A.rd, u = rd.mui, m = A.m; if (!u || rd.b !== "3danh" || u.cd > 0 || A.mode !== "danh") return; u.i = (u.i + 1) % u.vai.length; u.cd = 1.1; const id = u.vai[u.i]; vaoVai(A, id, m.x, m.y, m.a); m.hp = Math.min(m.max, m.hp + 9); m.iv = Math.max(m.iv, 1); noi(A, QUA[id], 1, 1.7); const f = A.focus, d = hyp(f.x - m.x, f.y - m.y);
    if (id === "ty") for (const h of A.h) { if (h.T && h.t < h.T) h.T += .55; } else if (id === "suu" && A.b.st === "mdkeo") { A.set("loang", 3); noi(A, "Kéo hả. Coi ai kéo ai.", 1, 2); } else if (id === "dau" || id === "than") A.linh.forEach(l => l.choang = 2.6); else if (id === "hoi" || id === "tuat") m.giapH = true; else if (id === "mui") A.h = A.h.filter(h => h.by); else if (id === "dan") { quetLinh(A, 7, m.x, m.y); }
    ke(A, "vaotran2", { id, x: m.x, y: m.y }); if (d < 9 && !rd.tron) A.hurtBoss(46, 8, f.x, f.y, f.z, { nang: true, k: "cao", loai: "cao3" });
  }
  /** phá được lúc tướng đang trốn */
  const phaTron = A => { const rd = A.rd; rd.tron = 0; rd.sao = null; A.h = []; ke(A, "phatron", { mui: rd.mui.k }); A.set("loang", 3.6); noi(A, rd.mui.ngo, 1, 2.2); };
  function vaoMui(A, j) {
    const rd = A.rd, u = MUI[j], b = A.b; rd.mui = { ...u, j, i: 0, cd: 0 }; doan(A, "3danh"); A.linh = []; A.h = []; b.max = b.hp = Math.round(u.hp * A.L.mau); b.pha = 1; b.the = 0; b.soCh = 0; b.an = 0; b.x = 0; b.y = 9; b.z = 0; b.a = b.ha = 0; rd.tron = 0; rd.tronN = 0; rd.sao = null; rd.di = u.k === "quynhap" ? { x: 5, y: 8, a: 0 } : null; rd.hoaBa = 0; vaoVai(A, u.vai[0], 0, -6); A.m.hp = Math.min(A.m.max, A.m.hp + 25); A.set("nghi", 1.6); noi(A, u.noi, 1, 3); ke(A, "vaomui", { mui: u.k, j });
  }
  function xongMui(A) { const rd = A.rd, u = rd.mui; if (!u || rd.b !== "3danh") return; rd.xong[u.j] = 1; rd.tron = 0; rd.sao = null; A.h = []; A.p = []; quetLinh(A); A.linh = []; A.slow = .8; if (A.tuong) THAN().het(A); ke(A, "hatuong", { mui: u.k, x: A.b.x, y: A.b.y }); noi(A, u.chet, 0, 3.2); doan(A, "3ha"); A.set("yen", 99); }
  /** trận trên trời: k là cảnh đang diễn, t giây của cảnh đó. Chỉ bắt đầu ở quãng nghỉ giữa hai đợt đánh */
  const TROI = ["thienloi", "nganha", "nguasat", "diều", "nangban", "hinhnhan"].map(x => x === "diều" ? "dieu" : x), TDAI = 6.5;
  function buocTroi(A, dt) {
    const rd = A.rd, t = rd.troi, b = A.b, xongN = rd.xong.filter(Boolean).length; t.cop = rd.h === 4 ? 4 : 1 + xongN; if (t.k) { t.t += dt; if (t.t > TDAI) { t.cu = t.k; t.k = ""; t.cho = 5 + A.rnd() * 5; } } else if ((t.cho -= dt) <= 0 && /^(nghi|met|loang|yen|choang)$/.test(b.st)) { const L = TROI.filter(x => x !== t.cu && !(x === "nganha" && A.idVai === "thin") && !(x === "nguasat" && A.idVai === "ngo") && !(x === "hinhnhan" && A.idVai === "hoi")); t.k = L[Math.floor(A.rnd() * L.length)]; t.t = 0; ke(A, "troi", { canh: t.k }); }
    if (rd.b === "3danh" || rd.b === "4chiu") { if ((t.roi -= dt) <= 0) { t.roi = 5 + A.rnd() * 4; if (/^(nghi|met|loang)$/.test(b.st)) { const p = K.tam(A, 6); A.warn(p[0], p[1], 2, 1.5 * A.L.nhip, 9, "manhtroi", 0, 3); } } }
    if (rd.b === "3danh") { if (t.giup > 0) t.giup -= dt; else if ((t.choG -= dt) <= 0) { t.choG = 24; t.giup = 6; ke(A, "xingiup"); } if (t.dap > 0 && (t.dap -= dt) <= 0) { const f = A.focus; ke(A, "dapgiup", { x: f.x, y: f.y }); quetLinh(A); if (!rd.tron) { A.b.hp = Math.max(1, A.b.hp - A.b.max * .07); A.hurtBoss(30, 10, f.x, f.y, f.z, { nang: true, k: "cao", loai: "cao3" }); } } }
  }
  /* ---- chuyển đoạn */
  function doan(A, s) {
    const rd = A.rd, h = +s[0] || rd.h; rd.b = s; rd.t = 0; rd.i = 0; if (h !== rd.h) { rd.h = h; ke(A, "hoird", { h }); } const c = DOAN[s]; A.giuTay = !!c || s === "3ha"; if (A.giuTay) { dungYen(A); A.h = []; A.p = []; } VAO[s] && VAO[s](A, rd); ke(A, "doan", { s });
  }
  const VAO = {
    "1vay"(A, rd) { rd.ban = banDau(); vaoVai(A, "mao", 0, -6); A.b.x = 0; A.b.y = 16; }, "1hoi"(A, rd) { rd.ban.forEach(q => { q.st = "nghi"; q.mk = null; }); },
    "2day"(A, rd) { rd.ban = banDau(); A.b.y = 19; A.linh = []; A.m.hp = Math.max(A.m.hp, 70); }, "2goi"(A, rd) { rd.ban = banDau(); rd.cho = 2.2; vaoVai(A, "mao", 0, -7); A.m.iv = 1.5; noi(A, "Lại thật gần từng người, bấm K để gọi tên.", 0, 4); }, "2du"(A, rd) { rd.ban.forEach(q => { q.st = "nghi"; }); },
    "3len"(A, rd) { rd.ban = []; A.b.y = 19; A.linh = []; }, "3san"(A, rd) { rd.mui = null; vaoVai(A, "mao", 0, -5); A.b.x = 0; A.b.y = 19; A.set("yen", 99); if (!rd.xong.some(Boolean)) noi(A, "Ba mũi cùng gọi. Bước vào vòng sáng của mũi nào thì tới giữ mũi đó.", 0, 4.4); },
    "4gau"(A, rd) { rd.mui = null; vaoVai(A, "mao", 0, -4); A.linh = []; }, "4chiu"(A, rd) { const b = A.b; b.x = 0; b.y = 17; b.pha = 2; A.set("nghi", 1.4); A.m.hp = Math.max(A.m.hp, 60); }, "4dang"(A) { A.linh = []; A.set("yen", 99); }, "4cho"(A) { A.m.tk = 100; A.thanXong = false; A.giuTay = true; dungYen(A); A.emit("thanday"); ke(A, "chof"); },
    "4u"(A, rd) { rd.u = 0; rd.nghi = 0; A.b.hp = A.b.max; A.giuTay = false; }, "4nut"(A) { if (A.tuong) THAN().het(A); vaoVai(A, "mao", 0, 4); A.giuTay = true; dungYen(A); A.set("yen", 99); ke(A, "nut"); },
    "5nha"(A, rd) { vaoVai(A, "mao", 0, -5); A.giuTay = true; A.set("yen", 99); A.linh = []; }, "5duoi"(A, rd) { rd.w = 0; rd.duong = duongToi(A); rd.vc = { x: 0, y: -13, nghi: 1.6 }; vaoVai(A, "mao", 0, -6); A.m.hp = A.m.max; ke(A, "tieng", { id: TIENG[0][0], ...rd.duong[0] }); }, "5hat"(A) { A.h = []; }, "5cho"(A) { A.giuTay = true; dungYen(A); ke(A, "chou"); }, "5nam"(A) { ke(A, "namtieng"); } };
  const duongToi = A => { const P = []; let x = 0, y = -6; for (let i = 0; i < TIENG.length; i++) { let q, n = 0; do { const a = A.rnd() * TAU, d = 9 + A.rnd() * 4; q = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; } while (hyp(q.x, q.y) > 17 && ++n < 60); if (hyp(q.x, q.y) > 17) q = { x: -x * .5, y: -y * .5 }; P.push(q); x = q.x; y = q.y; } return P; };
  const rdBuoc = {
    "1vay"(A, dt, rd) { buocBan(A, dt); while (rd.i < LOI1.length && LOI1[rd.i][0] <= rd.t) { const q = LOI1[rd.i++]; noi(A, q[1], q[2], q[3]); } if (rd.t > 29 && !rd.ban.some(q => q.st === "bao" || q.st === "ra")) doan(A, "1hoi"); else if (rd.t > 28) rd.cho = 9; },
    "2goi"(A, dt, rd) {
      buocBan(A, dt); if (rd.dang && (rd.dang.t += dt) > 1.1 && !rd.dang.n) { rd.dang.n = 1; const q = rd.dang.q; q.tinh = true; q.st = "nghi"; noi(A, GOI[q.id][1], 1, 3); ke(A, "tinh", { id: q.id, x: q.x, y: q.y, n: rd.ban.filter(x => x.tinh).length }); A.m.hp = Math.min(A.m.max, A.m.hp + 6); } if (rd.dang && rd.dang.t > 2.6) rd.dang = null;
      if (rd.goi) { rd.goi = false; if (!rd.dang) { let T = null, d0 = 3.1; for (const q of rd.ban) { const d = hyp(q.x - A.m.x, q.y - A.m.y); if (!q.tinh && d < d0) { d0 = d; T = q; } } if (T) { rd.dang = { q: T, t: 0 }; T.st = "nghi"; T.t = -2; if (T.mk) T.mk.L = 0; T.mk = null; A.h = []; A.m.iv = Math.max(A.m.iv, 1.6); noi(A, GOI[T.id][0], 1, 1.2); ke(A, "goiten", { id: T.id, x: T.x, y: T.y }); } else ke(A, "goihut"); } }
      if (!rd.dang && rd.ban.every(q => q.tinh)) doan(A, "2du");
    },
    "3san"(A, dt, rd) { const m = A.m; rd.chon = -1; MUI.forEach((u, j) => { if (!rd.xong[j] && hyp(m.x - u.x, m.y - u.y) < 2.3) rd.chon = j; }); rd.cT = rd.chon >= 0 ? (rd.cT || 0) + dt : 0; if (rd.cT > .55) { rd.cT = 0; vaoMui(A, rd.chon); } },
    "3danh"(A, dt, rd) {
      const u = rd.mui, b = A.b, m = A.m; u.cd -= dt; buocLinh(A, dt); if ((rd.lt = (rd.lt ?? 4) - dt) <= 0 && b.st !== "loang") { rd.lt = 6.5; quanhMep(A, u.k === "matroi" ? "dom" : A.rnd() < .4 ? "qua" : "bong", 2); }
      if (u.k === "quynhap") { const q = rd.di; if (q && b.st === "nghi" && b.t < dt * 1.5) { rd.doi = (rd.doi || 0) + 1; if (rd.doi % 3 === 0) { [b.x, q.x] = [q.x, b.x]; [b.y, q.y] = [q.y, b.y]; ke(A, "trao", { x: b.x, y: b.y, x2: q.x, y2: q.y }); } } if (q) { const d = hyp(q.x - b.x, q.y - b.y) || 1, gx = q.x - b.x, gy = q.y - b.y; if (d < 4) { q.x += gx / d * 3 * dt; q.y += gy / d * 3 * dt; } const h = hyp(q.x - m.x, q.y - m.y) || 1; if (h > 8) { q.x += (m.x - q.x) / h * 2.6 * dt; q.y += (m.y - q.y) / h * 2.6 * dt; } q.a = K.turn(q.a, K.ang(m.x - q.x, m.y - q.y), 4 * dt); K.giu(q, 16); }
        if (!rd.hoaBa && b.hp < b.max * .5 && /^(nghi|met|loang|gam|choang)$/.test(b.st)) { rd.hoaBa = 1; A.set("giabasen", 99); noi(A, "Mặc Liên ơi, giữ bà lại đi con.", 1, 3); noi(A, "Vậy là giữ, không phải là thương.", 1, 3, 3.6); } }
    },
    "3ha"(A, dt, rd) { if (rd.t > 3.4) doan(A, rd.xong.every(Boolean) ? "4gau" : "3san"); },
    "4chiu"(A, dt, rd) { buocLinh(A, dt); while (rd.i < LOI4.length && LOI4[rd.i][0] <= rd.t) { const q = LOI4[rd.i++]; noi(A, q[1], q[2], q[3]); } if ((rd.lt = (rd.lt ?? 2) - dt) <= 0) { rd.lt = 4.6; quanhMep(A, A.rnd() < .5 ? "qua" : "bong", 2); } if (rd.t > 33) doan(A, "4dang"); },
    "4cho"(A) { if (A.tuong && A.mode === "danh") doan(A, "4u"); },
    "4u"(A, dt, rd) { const b = A.b; if (A.tuong) A.tuong.t = 99; if (rd.u > 0 && !rd.nghi) { rd.nghi = 1; b.hp = b.max * (1 - rd.u / 12); } if (rd.u >= 12) { doan(A, "4nut"); return; } A.m.hp = A.m.max; if (A.linh.length < 4 && A.rnd() < dt * .6) quanhMep(A, "bong", 1); buocLinh(A, dt); },
    "5duoi"(A, dt, rd) {
      const m = A.m, v = rd.vc, q = rd.duong[rd.w], dx = m.x - v.x, dy = m.y - v.y, d = hyp(dx, dy) || .01; if (v.nghi > 0) v.nghi -= dt; else { const s = (4.6 + .16 * rd.w + clamp((d - 8) / 8) * 3) * (1.12 - .06 * A.L.nhip) * dt; v.x += dx / d * s; v.y += dy / d * s; } v.a = K.ang(dx, dy); if (d < 1.3 && v.nghi <= 0) { if (A.hurtCat(12, v.x, v.y, "om")) { v.nghi = 1.5; ke(A, "omhut", { x: v.x, y: v.y }); noi(A, ["Ngồi xuống con.", "Đừng đi.", "Ở lại đây thôi."][rd.w % 3], 1, 1.6); } }
      if (A.mode === "danh" && hyp(m.x - q.x, m.y - q.y) < 1.9) { ke(A, "theotieng", { id: TIENG[rd.w][0], x: q.x, y: q.y, n: rd.w }); if (++rd.w >= TIENG.length) { rd.w = TIENG.length - 1; rd.toi = 1; doan(A, "5hat"); } else ke(A, "tieng", { id: TIENG[rd.w][0], ...rd.duong[rd.w] }); }
    },
    "5bon"(A, dt, rd) { const n = Math.min(4, Math.floor((rd.t - .3) / 1.05) + (rd.t > .3 ? 1 : 0)); if (n > (rd.go || 0)) { rd.go = n; ke(A, "gotroi", { n }); } },
  };
  /** mười hai tuyệt chiêu nối nhau: mỗi lần bấm U là một con giáp bước vào đúng chỗ của mình trên vòng đồng hồ */
  function u12(A) {
    const rd = A.rd; if (A.mode !== "danh" || rd.u >= 12 || rd.u > 0 && !rd.nghi) return; const H = THAN(), id = VONG[rd.u], m = A.m, g = -Math.PI / 2 + (rd.u - 3) * .28, x = Math.cos(g) * 6, y = 6 + Math.sin(g) * 6; A.tuong = null; vaoVai(A, id, x * .9, y - 3); A.tuong = { t: 99, T: 99, cd: 0, V: H.VAI[A.vai], giang: true }; if (A.tuong.V.dau) A.tuong.V.dau(A, m); m.no = 100; rd.u++; rd.nghi = 0; ke(A, "noichieu", { id, n: rd.u }); A.tuyetChieu();
  }
  const rangdong = (M, H_) => ({
    hp: 9000, than: 1.7, r: 1.1, day: 0, R: 7.5, co: 1, vaoKieu: "di", vai: "meo",
    khoi(A) {
      A.D = Object.create(A.D); A.rd = { h: 0, b: "", t: 0, i: 0, ban: [], xong: [0, 0, 0], troi: { k: "", t: 0, cho: 4, roi: 6, choG: 14, giup: 0, dap: 0, cop: 0, cu: "" } }; const kt = A.kiemTra.bind(A);
      mac(A, k => { const rd = A.rd, s = rd.b; if (k === "F") { if (s === "4cho") { if (hoaNhanh(A)) ke(A, "kiemton"); } return s !== "1vay" && s !== "2goi" || true; } if (k === "U") { if (s === "3danh") { if (rd.troi.giup > 0) { rd.troi.giup = 0; rd.troi.dap = 2.2; A.dem.giuptroi = (A.dem.giuptroi || 0) + 1; ke(A, "giuptroi"); noi(A, "Trên đó đỡ rồi! Xuống liền!", 1, 1.8); } else doiVai(A); } else if (s === "4u") u12(A); else if (s === "5cho") doan(A, "5nam"); return true; }
        if (k === "K") { if (s === "2goi") { rd.goi = true; return true; } if (s[0] === "1" || s[0] === "5" || s === "3san" || s === "2du") return true; if (s === "3danh" && rd.tron > 0 && rd.mui.can && rd.mui.can[0] === A.idVai) { phaTron(A); return true; } } return false; });
      A.finish = () => xongMui(A); A.kiemTra = () => { if (A.rd.b === "3danh" && A.mode === "danh") kt(); }; A.moHoa = ((f) => () => { if (A.rd.b === "3danh" || A.rd.b === "4chiu") f(); })(A.moHoa.bind(A));
      const h0 = clamp(A.o.doan || 1, 1, 5); A.rd.h = h0; if (h0 > 3) A.rd.xong = [1, 1, 1]; A.b.y = 16; doan(A, { 1: "1vay", 2: "2day", 3: "3len", 4: "4gau", 5: "5nha" }[h0]); if (h0 === 5) { A.mode = "danh"; A.b.st = "yen"; }
    },
    vao(A) { const b = A.b; b.x = 0; b.z = 0; b.y = 16; b.a = b.ha = 0; A.rd.t = 0; A.rd.i = 0; },
    moi(A, dt) {
      const rd = A.rd, b = A.b; A.stepNoi(A, dt); if (A.mode !== "danh" || b.st === "vao") return; rd.t += dt; const c = DOAN[rd.b]; if (c) { A.m.iv = Math.max(A.m.iv, .2); while (rd.i < c.loi.length && c.loi[rd.i][0] <= rd.t) { const q = c.loi[rd.i++]; noi(A, q[1], q[2], q[3]); } }
      if (rdBuoc[rd.b]) rdBuoc[rd.b](A, dt, rd); if (rd.h === 3 && rd.b !== "3len" || rd.b === "4chiu") buocTroi(A, dt); if (c && rd.t >= c.dai && DOAN[rd.b] === c) { if (c.sau === "xong") { A.h = []; A.mode = "win"; A.emit("win"); return; } if (rd.b === "5nha" && A.o.phim) { A.mode = "cho"; ke(A, "phim", { id: "vocanh" }); } doan(A, c.sau); }
      if (!/^(3danh|4chiu)$/.test(rd.b) && b.st !== "yen" && A.mode === "danh") A.set("yen", 99);
    },
    trung(A, dmg, o, x, y) {
      const rd = A.rd, b = A.b; if (rd.h < 3) { let T = null, d0 = 2.4; for (const q of rd.ban) { const d = hyp(q.x - x, q.y - y); if (!q.tinh && d < d0) { d0 = d; T = q; } } if (T && T.dau <= 0) { T.dau = 1; if (rd.h === 1 && rd.t < 26 && (rd.phat || 0) < 12) { rd.phat = (rd.phat || 0) + .8; rd.t -= .8; } noi(A, ["Đau...", "Đừng mà...", "Ui..."][Math.floor(A.rnd() * 3)], 1, 1.1); ke(A, "bandau", { id: T.id, x: T.x, y: T.y }); } return false; }
      const f = A.focus, d = hyp(f.x - x, f.y - y) - 1.1; if (trungLinh(A, dmg, o, x, y, rd.b === "3danh" && !rd.tron ? d : 9)) return false; if (rd.b !== "3danh") { if (rd.b === "4chiu" || rd.b === "4u") ke(A, "lotqua", { x, y }); return false; }
      if (rd.tron > 0) { if (rd.sao) { let q = null, e0 = 2.4; for (const s of rd.sao) { const e = hyp(s.x - x, s.y - y); if (e < e0) { e0 = e; q = s; } } if (q && !q.that) { rd.sao = rd.sao.filter(s => s !== q); A.warn(A.m.x, A.m.y, 2.1, .6, 9, "den", 0, 3); ke(A, "saogia", { x: q.x, y: q.y }); } else if (q) { phaTron(A); return dmg; } } else ke(A, "lotqua", { x, y }); return false; } if (b.st === "giabasen" && b.t < 6.6) { ke(A, "lotqua", { x, y }); return false; }
      if (rd.di && hyp(rd.di.x - x, rd.di.y - y) < Math.min(2, hyp(b.x - x, b.y - y))) { ke(A, "dithat", { x: rd.di.x, y: rd.di.y }); noi(A, "Dì này có bóng. Người kia kìa.", 1, 1.8); return false; } return dmg * 1.1;
    },
    parts(A) {
      const rd = A.rd, b = A.b; if (rd.h < 3) return rd.ban.filter(q => !q.tinh).map(q => ({ x: q.x, y: q.y, z: .9, r: .7, m: 1, k: "ban" })); const L = phanLinh(A); if (rd.b !== "3danh") return L; if (rd.sao) return [...rd.sao.map(s => ({ x: s.x, y: s.y, z: 1.3, r: .8, m: 1, k: "sao" })), ...L]; if (rd.tron > 0) return L;
      const P = [{ x: b.x, y: b.y, z: b.z + 1.6, r: 1.1, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.4 : 1, k: "than" }]; if (rd.di) P.push({ x: rd.di.x, y: rd.di.y, z: 1.4, r: .7, m: 1, k: "di" }); return [...P, ...L];
    },
    focus(A) {
      const rd = A.rd, b = A.b, m = A.m; if (rd.h === 4 || rd.b === "4u") return { x: 0, y: 17, z: 6.4 }; if (rd.h === 1) return { x: 0, y: 13, z: 1.6 }; if (rd.h === 2) { let T = rd.ng; if (!T || T.tinh || !rd.ban.includes(T)) { let d0 = 99; T = null; for (const q of rd.ban) { const d = hyp(q.x - m.x, q.y - m.y); if (!q.tinh && d < d0) { d0 = d; T = q; } } rd.ng = T; } return T ? { x: T.x, y: T.y, z: 1 } : { x: 0, y: 12, z: 1.5 }; }
      if (rd.b === "5duoi") { const q = rd.duong[rd.w]; return { x: q.x, y: q.y, z: 1.2 }; } if (rd.b === "3danh") return rd.sao ? { x: 0, y: 8, z: 1.4 } : { x: b.x, y: b.y, z: b.z + 1.6 }; return { x: 0, y: 16, z: 2 };
    },
    chon(A, D, p) {
      const rd = A.rd; if (rd.b === "4chiu") return [["gtay", 3], ["gvuot", 2], ["ghut", 2], ["ggo", rd.t > 8 ? 2 : 0]]; if (rd.b !== "3danh") return [["yen", 1]];
      const u = rd.mui.k, an = A.b.hp < A.b.max * (.85 - .3 * rd.tronN) && rd.tronN < 3; if (u === "mada") return an ? [["mdtron", 1]] : [["mdtay", 3], ["mdkeo", 2], ["mdvot", 3], ["mdsong", p > 1 ? 2 : .6]]; if (u === "matroi") return an ? [["mttron", 1]] : [["mtdom", 3], ["mtsao", 2.4], ["mtnet", 2], ["mtan", p > 1 ? 2.4 : 1]]; return [["qnvai", 3], ["qnkim", 2.2], ["qnlao", 2.2], ["qnan", p > 1 ? 2.6 : 1.2]];
    },
    don: {
      yen(A) { const b = A.b; b.t = 0; b.toc = 0; b.k = 0; },
      nghi: (f => (A, dt, c) => { if (A.rd.b === "3danh") { if (A.b.t > A.b.T - .1 && A.tap) A.b.t = 0; f(A, dt, c); } })(M.rinh({ giu: 6, v: 5.6, ngang: 2.2 })),
      mdtay: M.mua({ T: .5, n: p => 4 + 2 * p, r: 1.7, rai: 6, Tb: 1.15, dmg: 11, src: "tayma", met: .8 }), mdkeo: M.gio({ T: .8, S: 2.6, F: p => 4.6 + .5 * p, r: 15, go: .6, dmg: 14, met: 1.3 }), mdvot: M.dam({ T0: .55, T: .95, r: 2.9, h: 5, dmg: 14, n: p => Math.min(2, p), met: 1.3, song: 9 }), mdsong: M.song({ n: p => 1 + p, dmg: 10, met: 1 }),
      /** trốn xuống sông sao: không đánh tới, chỉ có tay thò lên. Thìn hút cạn (K) thì nó lộ ra */
      mdtron(A, dt, c) { const b = A.b, rd = A.rd; if (!rd.tron) { rd.tron = 9; rd.tronN++; b.an = 1; ke(A, "tron", { mui: "mada" }); noi(A, rd.mui.can[1], 0, 4.4); } rd.tron -= dt; b.x += (0 - b.x) * dt; b.y += (6 - b.y) * dt; if ((b.goi = (b.goi || .8) - dt) <= 0) { b.goi = .95; const p = K.tam(A, 4); A.warn(p[0], p[1], 1.7, 1.1 * A.L.nhip * (A.idVai === "ty" ? 1.35 : 1), 9, "tayma", 0, 2.4); } if (rd.tron <= 0) { rd.tron = 0; b.an = 0; K.nghi(A, .5); } },
      mtdom: M.dan({ kieu: "dom", dot: p => 1 + p, q: 5, goc: .28, v: 10.5, dmg: 9, met: .8 }), mtsao: M.mua({ n: p => 5 + 2 * p, r: 1.7, dmg: 10, src: "saodem", met: .9 }), mtnet: M.net({ n: p => 2 + p, w: .8, dmg: 11, src: "vetdem", met: 1 }), mtan: M.an({ dmg: 12, n: p => Math.min(2, p), met: 1.3 }),
      /** tắt đèn, chia ra thành năm ngôi sao, chỉ một ngôi là nó. Ngọ soi nắng (K), hoặc tự tìm ra ngôi có bóng */
      mttron(A, dt, c) { const b = A.b, rd = A.rd; if (!rd.tron) { rd.tron = 11; rd.tronN++; const g = A.rnd() * TAU, t = Math.floor(A.rnd() * 5); rd.sao = Array.from({ length: 5 }, (_, i) => ({ x: Math.cos(g + i * TAU / 5) * 7.5, y: 3 + Math.sin(g + i * TAU / 5) * 7.5, that: i === t, g: g + i * TAU / 5 })); ke(A, "tron", { mui: "matroi" }); noi(A, rd.mui.can[1], 0, 4.4); } rd.tron -= dt; rd.sao && rd.sao.forEach(s => { s.g += .3 * dt; s.x = Math.cos(s.g) * 7.5; s.y = 3 + Math.sin(s.g) * 7.5; if (s.that) { b.x = s.x; b.y = s.y; } }); if ((b.goi = (b.goi || 1) - dt) <= 0) { b.goi = 1.5; const q = rd.sao[Math.floor(A.rnd() * rd.sao.length)]; K.ban(A, "dom", q.x, q.y, 1.1, K.ang(A.m.x - q.x, A.m.y - q.y), 9, { dmg: 8 }); } if (rd.tron <= 0) { rd.tron = 0; rd.sao = null; K.nghi(A, .5); } },
      qnvai: M.quat({ T: .85, r: 6, go: 1.15, dmg: 13, n: p => p, met: 1.2 }), qnkim: M.net({ kieu: "qua", n: p => 3 + p, w: .7, dmg: 11, src: "kim", met: .9 }), qnlao: M.lao({ T: .85, v: 22, dmg: 13, n: p => Math.min(2, p), met: 1.3 }), qnan: M.an({ dmg: 13, n: p => Math.min(2, p), met: 1.3 }),
      /** mặc dáng bà Sen mà gọi. Mèo trả lời xong thì nó đứng sững */
      giabasen(A, dt, c) { const b = A.b; b.ha = b.a = K.turn(b.a, c.to, 2 * dt); b.toc = 0; A.h = []; if (c.u > 6.8 && !b.fired) { b.fired = true; ke(A, "lomat", { x: b.x, y: b.y }); } if (c.u > 7) A.set("loang", 4); },
      gtay: M.mua({ T: .7, n: p => p, r: 4.3, rai: 5, nhip: .9, Tb: 1.55, dmg: 15, src: "taygau", cao: 4, dung: 2, song: 8, met: .8 }), gvuot: M.net({ kieu: "hang", T: .7, n: 5, nhip: .22, w: 1.05, Tb: 1.1, dmg: 12, src: "vuotgau", met: .9 }),
      /** há miệng hút cả chiến trường lên */
      ghut(A, dt, c) { const b = A.b, m = A.m, T = .9 * c.N, S = 3; b.k = clamp(c.u / T); if (!b.moB) { b.moB = 1; ke(A, "bao", { don: "ghut", loai: "gio" }); } if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "ghut"); } if (c.u < T + S) { if (m.st !== "ne") { const f = 5.2 * clamp((c.u - T) / .6) * dt; m.x -= m.x / (hyp(m.x, m.y - 19) || 1) * f; m.y += (19 - m.y) / (hyp(m.x, m.y - 19) || 1) * f; K.giu(m, RA); } if (m.y > 13.5 && A.hurtCat(14, 0, 17, "nuot")) { m.y = 4; m.vy = -9; } if ((b.goi = (b.goi || .3) - dt) <= 0) { b.goi = .6; const p = K.tam(A, 6); A.warn(p[0], p[1], 1.6, 1 * A.L.nhip, 9, "manhtroi", 0, 3); } return; } K.met(A, 1); },
      /** bốn tiếng mõ: tiếng thứ tư thì mí mắt ai cũng sụp, chân nặng đi một lúc */
      ggo(A, dt, c) { const b = A.b, n = Math.min(4, Math.floor(c.u / .7)); if (n > b.n) { b.n = n; ke(A, "go", { n, trung: n === 4 }); if (n === 4) { A.m.lay = 2.4; A.wave(0, 15, 9, 34); } } if (c.u > 3.6) K.met(A, 1); },
    },
  });

  const boss = (K_, M, H, o) => { K = K_; ({ noi, ke } = o); const B = { canhtu: canhtu(M), rangdong: rangdong(M, H) }; for (const q in B) { const k = B[q].khoi; B[q].khoi = A => { A.stepNoi = o.stepNoi; A.linh = []; k(A); }; } return B; };

  /* ================================================================ phần kể: tên, lời, phim mở và phim sau trận */
  const quai = {
    canhtu: { dat: "thien", ten: "Trận Canh Tư", phu: "Mười một người đứng chắn cổng", ta: "Ai vào trận cũng đầy thần khí, bấm F là hoá thần ngay. Đánh trúng thì Vô Canh lùi một bước. Bốn tiếng mõ vang lên là người đó ngủ.", kq: "Cổng giữ được tới lúc mèo về", mau: "#8fa0d8", don: [["mo", "Tiếng mõ"], ["phu", "Sương ngủ"], ["tat", "Phất áo tơi", 1], ["den", "Đèn không lửa"]] },
    rangdong: { dat: "thien", ten: "Trận Rạng Đông", phu: "Năm hồi, mười hai người", ta: "Gọi từng người bạn dậy, lên giữ Trời, rồi gõ cho đủ năm tiếng mõ.", kq: "Bánh Xe Ngày Đêm quay lại được", mau: "#ffb86a", don: [["mdtay", "Tay thò lên"], ["mdkeo", "Kéo xuống nước"], ["mdvot", "Vọt lên"], ["mtdom", "Đốm ma"], ["mtsao", "Mưa sao giả"], ["mtan", "Tắt đèn"], ["qnvai", "Vung vạt áo", 1], ["qnkim", "Chỉ đen"], ["qnlao", "Nhào tới", 1], ["gtay", "Bàn tay gấu"], ["gvuot", "Vuốt ngang trời"], ["ghut", "Nuốt trời"], ["ggo", "Bốn tiếng mõ"]] },
  };
  const chuong = {
    canhtu: { quai: "canhtu", mo: { ten: "Mười một người giữ cổng", ta: "Không ai thắng được trận này. Ai cũng giữ tới lúc ngủ." }, so: { mau: 1, dmg: .9 },
      truoc: ["Mèo còn ở trên cung trăng. Dưới kia mặt hồ đen sôi lên, và cái đen đó đang leo lên trời.", "Lần này cả mười một người đều biết rõ mình đang giữ cái gì."],
      sau: ["Mười một người bạn đứng dậy, mắt nhắm, chân không có bóng, và đi theo Vô Canh. Cổng Trời đổ.", "Bánh Xe Ngày Đêm còn thiếu cái trục: hạt sao. Mèo chạy về hồ một mình."] },
    rangdong: { quai: "rangdong", mo: { ten: "Tiếng thứ năm", ta: "Mười hai người gõ cho đủ năm tiếng mõ." }, so: { mau: 1, dmg: .9 },
      truoc: ["Mèo khép cửa chùa thật khẽ, không cài then, rồi quay lưng lại.", "Trên cầu là mười một người bạn. Sau lưng họ, Vô Canh xách cái đèn không có lửa."],
      sau: ["Bánh xe chạy lại được, chỉ thiếu cái trục. Không ai reo. Cả đoàn theo mèo xuống lại bờ hồ.", "Không ai bảo mèo phải làm gì. Tuất nói: cậu vào đi, bọn tớ đợi."] },
  };
  const mo_ = {
    canhtu: { moc: [0, 5.4, 10.8, 15.6, 20.4], loi: [[.6, 4.9, "Phong ấn đã vỡ. Cái đen dưới hồ sôi lên, và đang leo lên trời."], [6, 10.2, "Đèn đuốc nhà Trời tắt từng dãy. Lính gác gục xuống ngủ."], [11.2, 15.2, "Mười một người, mỗi người giúp ta một chút. Ta không giận đâu.", 1], [16.2, 19.6, "Ta chỉ tới tìm người đã nhốt ta.", 1]] },
    rangdong: { moc: [0, 7, 13.5, 19, 24, 28.5], loi: [] },
  };
  const hau_ = {
    canhtu: { moc: [0, 5.4, 11, 17, 23], loi: [[.6, 4.6, "Mèo chạy ra tới nơi. Còn đúng một người mở mắt."], [5.9, 9.6, "Cậu về rồi. Vậy là tớ giữ được.", 1], [11.6, 16.4, "Con làm tốt lắm. Không có con thì ta còn nằm dưới đó.", 1], [17.6, 22.2, "Hắn gõ mõ. Mười một người đứng dậy, đi theo hắn."]] },
    rangdong: { moc: [0, 6, 11.6, 17, 22], loi: [[.6, 5.2, "Gấu vỡ ra thành hàng vạn cái bóng, cái nào bay về chân người nấy."], [6.6, 8.6, "Trời sáng chưa?", 1], [9, 11, "Sắp rồi, cụ.", 1], [12.2, 16.4, "Đăng Long còn lại đúng một chiếc đèn. Chiếc bà Sen vẽ mèo mực."], [17.6, 20.8, "Cậu vào đi. Bọn tớ đợi.", 1]] },
  };
  const en = {
    "Trận Canh Tư": "The Fourth Watch", "Mười một người đứng chắn cổng": "Eleven stand before the gate", "Ai vào trận cũng đầy thần khí, bấm F là hoá thần ngay. Đánh trúng thì Vô Canh lùi một bước. Bốn tiếng mõ vang lên là người đó ngủ.": "Everyone enters with divine power full: press F to transform at once. Each hit drives Hourless back a step. Four knocks, and that friend falls asleep.", "Cổng giữ được tới lúc mèo về": "The gate held until the cat came back", "Tiếng mõ": "Knocking", "Sương ngủ": "Sleeping mist", "Phất áo tơi": "Cloak sweep", "Đèn không lửa": "Flameless lantern",
    "Trận Rạng Đông": "The Battle of Daybreak", "Năm hồi, mười hai người": "Five acts, twelve friends", "Gọi từng người bạn dậy, lên giữ Trời, rồi gõ cho đủ năm tiếng mõ.": "Wake your friends one by one, hold Heaven, then knock until there are five.", "Bánh Xe Ngày Đêm quay lại được": "The Wheel of Day and Night can turn again", "Tay thò lên": "Reaching hands", "Kéo xuống nước": "Drag under", "Vọt lên": "Leap out", "Đốm ma": "Ghost lights", "Mưa sao giả": "False star rain", "Tắt đèn": "Lights out", "Vung vạt áo": "Coat swing", "Chỉ đen": "Black thread", "Nhào tới": "Lunge", "Bàn tay gấu": "The bear's hand", "Vuốt ngang trời": "Claws across the sky", "Nuốt trời": "Swallow the sky", "Bốn tiếng mõ": "Four knocks",
    "Mười một người giữ cổng": "Eleven at the gate", "Không ai thắng được trận này. Ai cũng giữ tới lúc ngủ.": "No one could win this. Everyone held until they slept.", "Mèo còn ở trên cung trăng. Dưới kia mặt hồ đen sôi lên, và cái đen đó đang leo lên trời.": "The cat is still in the moon palace. Below, the black lake boils, and the blackness is climbing into the sky.", "Lần này cả mười một người đều biết rõ mình đang giữ cái gì.": "This time all eleven know exactly what they are guarding.", "Mười một người bạn đứng dậy, mắt nhắm, chân không có bóng, và đi theo Vô Canh. Cổng Trời đổ.": "The eleven friends rise, eyes shut, casting no shadow, and follow Hourless. Heaven's gate falls.", "Bánh Xe Ngày Đêm còn thiếu cái trục: hạt sao. Mèo chạy về hồ một mình.": "The Wheel of Day and Night still lacks its axle, the star seed. The cat runs back to the lake alone.",
    "Tiếng thứ năm": "The fifth knock", "Mười hai người gõ cho đủ năm tiếng mõ.": "Twelve friends knock until there are five.", "Mèo khép cửa chùa thật khẽ, không cài then, rồi quay lưng lại.": "The cat closes the temple door very softly, leaves it unlatched, and turns around.", "Trên cầu là mười một người bạn. Sau lưng họ, Vô Canh xách cái đèn không có lửa.": "On the bridge stand eleven friends. Behind them, Hourless carries a lantern with no flame.", "Bánh xe chạy lại được, chỉ thiếu cái trục. Không ai reo. Cả đoàn theo mèo xuống lại bờ hồ.": "The wheel can turn again, but it has no axle. No one cheers. They all follow the cat back down to the lake.", "Không ai bảo mèo phải làm gì. Tuất nói: cậu vào đi, bọn tớ đợi.": "No one tells the cat what to do. The dog says: go on in, we'll wait.",
    "Phong ấn đã vỡ. Cái đen dưới hồ sôi lên, và đang leo lên trời.": "The seal is broken. The black in the lake boils over and climbs the sky.", "Đèn đuốc nhà Trời tắt từng dãy. Lính gác gục xuống ngủ.": "Heaven's lamps go out row by row. The guards slump down asleep.", "Mười một người, mỗi người giúp ta một chút. Ta không giận đâu.": "Eleven of you, each helped me a little. I am not angry.", "Ta chỉ tới tìm người đã nhốt ta.": "I only came for the one who locked me away.", "Mèo chạy ra tới nơi. Còn đúng một người mở mắt.": "The cat comes running. Only one friend's eyes are still open.", "Cậu về rồi. Vậy là tớ giữ được.": "You're back. So I did hold it.", "Con làm tốt lắm. Không có con thì ta còn nằm dưới đó.": "You did well, child. Without you I would still be lying down there.", "Hắn gõ mõ. Mười một người đứng dậy, đi theo hắn.": "He knocks. The eleven get up and follow him.",
    "Gấu vỡ ra thành hàng vạn cái bóng, cái nào bay về chân người nấy.": "The bear breaks into countless shadows, each flying home to someone's feet.", "Trời sáng chưa?": "Is it morning yet?", "Sắp rồi, cụ.": "Almost, old one.", "Đăng Long còn lại đúng một chiếc đèn. Chiếc bà Sen vẽ mèo mực.": "Lantern Dragon has one lantern left, the one where Granny Lotus painted an ink cat.", "Cậu vào đi. Bọn tớ đợi.": "Go on in. We'll wait.",
    "Nó sắp... Trống trơn. Tao không thấy gì hết. Chạy đi!": "It's about to... Nothing. I can't hear a thing. Run!", "Tui dừng lại được rồi mà. Dừng ở đây, không lùi nữa.": "I learned to stop, see? I stop right here. Not one step back.", "Vì sao ông làm vậy? ... Ông cũng không nhớ hả?": "Why are you doing this? ... You don't remember either?", "Nó đứng sững lại kìa... Vậy là ông cũng có người để nhớ.": "He froze... So you have someone to miss, too.", "Già nhường ai cũng được. Trừ ông.": "This old goat gives way to anyone. Not to you.", "Em thức nè. Em không ngủ. Em không...": "I'm awake. I'm not sleeping. I'm not...", "Chưa. Phải để dành cho bạn.": "Not yet. I have to save it for my friend.", "Ta nhận ra ông từ lúc bắt tay. Ta không nói. Lại là ta không nói.": "I knew you the moment we shook hands. I said nothing. Once again, I said nothing.", "Tui ngủ đứng quen rồi. Ông đi vòng đi.": "I'm used to sleeping on my feet. Go around.", "Đứng sau lưng tao.": "Get behind me.", "Chưa. Cậu ấy chưa về.": "Not yet. He isn't back yet.",
    "Ngủ đi. Để ta gác cho.": "Sleep. I'll keep watch.", "Mệt thì nằm xuống con.": "If you're tired, lie down, child.", "Giữ làm gì cho mỏi tay.": "Why hold on until your hands ache?", "Ta chỉ tìm người đã nhốt ta.": "I only want the one who locked me away.", "Con đứng đó lâu rồi. Nghỉ đi.": "You've stood there so long. Rest now.", "Ông ơi, sáng chưa?": "Grandpa, is it morning yet?", "Tớ hứa rồi. Tớ chưa ngủ được.": "I promised. I can't sleep yet.",
    "Tý!": "Ty!", "Không phải tại cậu gặm sổ. Tại tớ. Cậu chỉ giấu tên tớ thôi.": "It wasn't because you chewed the Ledger. It was me. You were only hiding my name.", "Sửu!": "Suu!", "Tớ cầm dây mũi cậu đi vòng. Cậu biết đường mà.": "I held your rope and led you in circles. You always knew the way.", "Dần!": "Dan!", "Hôm đó tớ lùi một bước. Tớ xin lỗi. Tớ không sợ cậu đâu.": "That day I took a step back. I'm sorry. I'm not afraid of you.", "Thìn!": "Thin!", "Cậu hỏi sao tớ khóc. Giờ tớ kể nè.": "You asked why I was crying. Let me tell you now.", "Tỵ!": "Snake!", "Cậu nói đúng. Tớ biết từ lúc đó rồi.": "You were right. I knew it even then.", "Ngọ!": "Ngo!", "Thôi. Một quãng là đủ rồi.": "Stop. One stretch is enough.", "Mùi!": "Mui!", "Có. Có hại. Tớ biết mà tớ im.": "Yes. It did hurt someone. I knew and kept quiet.", "Thân!": "Than!", "Bữa nay khỏi điểm danh giùm. Tớ tới rồi.": "No need to answer for me today. I'm here.", "Dậu!": "Dau!", "Chút nữa cậu gáy nha. Gáy thật to.": "Crow in a little while, okay? Really loud.", "Tuất!": "Tuat!", "Tớ về rồi. Cậu khỏi đợi nữa.": "I'm back. You don't have to wait anymore.", "Hợi!": "Hoi!", "Cậu thấy hết phải không. Cảm ơn cậu đã thức.": "You saw it all, didn't you? Thank you for staying awake.",
    "Ông nói cứu bà. Vậy còn ông, ông giữ vì ai?": "You say it's to save Granny. And you? Who are you holding on for?", "Ta cần gì bà già đó.": "What do I care about that old woman.", "Hắn giật hạt sao, nuốt vào bụng. Trăng tắt. Ngọn đèn trên chùa tắt.": "He snatches the star seed and swallows it. The moon goes dark. The temple lamp goes out.", "Lại là con hả.": "You again?", "Lần trước ta không kịp hỏi: trời sáng chưa?": "Last time I never got to ask: is it morning yet?", "Chưa. Có người xúi con. Mà tay giữ là tay con.": "No. Someone talked me into it. But the hands that held on were mine.", "Tại tớ.": "It was me.", "Còn người thứ tư đâu?": "Where's number four?", "Mặc Liên!": "Mac Lien!", "Có mặt.": "Here.",
    "Ai nghe thấy thì dậy đi! Lên giữ Trời!": "If you can hear us, wake up! Come and hold Heaven!", "Kim Quy rẽ nước lần nữa. Cái hồ dựng lên thành một con đường.": "Golden Turtle parts the water again. The lake stands up and becomes a road.", "Mười hai đoàn người, mười hai màu đèn, chạy ngược lên trời.": "Twelve columns of people, twelve colors of lanterns, run up into the sky.", "Ra là mi. Chuyện đó tính sau.": "So it was you. We'll settle that later.", "Vô Canh cởi áo tơi.": "Hourless takes off his cloak.", "Không có bóng thì không có thân. Đòn nào cũng lọt qua.": "No shadow, no body. Every blow goes straight through.", "Lần này ta ở lại. Mọi người đi đi.": "This time I'll be the one who stays. Go on, all of you.", "Đăng Long châm lửa cháy hết mọi chiếc đèn trên mình.": "Lantern Dragon sets every lantern on its body alight.", "Sau lưng con gấu hiện ra một cái bóng.": "Behind the bear, a shadow appears.",
    "Cả phố chuột cùng gọi. Mỗi tiếng gọi, một món giáp.": "All of Rat Town calls out. With every call, a piece of armor.", "Sửu! Dần! Thìn!": "Suu! Dan! Thin!", "Tỵ! Ngọ! Mùi!": "Snake! Ngo! Mui!", "Thân! Dậu! Tuất! Hợi!": "Than! Dau! Tuat! Hoi!", "Mười một người quay lại. Còn một chỗ trống trên vòng kim đồng hồ.": "Eleven turn around. One place on the clock face is still empty.", "Vầng trăng trên ngực gấu nứt ra một khe nhỏ xíu. Thần tướng không chui lọt.": "The moon on the bear's chest splits, a tiny crack. No divine general could fit through.", "Mèo cởi kiếm. Cởi mũ. Cởi vai. Cởi ngực.": "The cat sets down the sword. The helm. The shoulders. The breastplate.", "Đi được rồi.": "I can go now.",
    "Trong bụng con gấu là một căn nhà nhỏ. Chiếu còn trải, cơm còn nóng.": "Inside the bear is a small house. The mat is laid out, the rice still hot.", "Bé gái quay lại. Nó không có mặt.": "The little girl turns around. She has no face.", "Em ấy tên gì?": "What is her name?", "Vậy thì đừng ai nhớ ai nữa.": "Then let no one remember anyone.", "Căn nhà sập tối. Ngoài kia có tiếng ai gọi. Đi theo tiếng đó.": "The house goes dark. Out there, someone is calling. Follow that sound.", "Bé gái chìa hạt sao ra. Tay kia đưa cái mõ.": "The little girl holds out the star seed. In her other hand, the wooden block.", "Còn thiếu một tiếng.": "One more knock.", "Bánh Xe Ngày Đêm nhích một nấc.": "The Wheel of Day and Night moves one notch.", "Rồi con cũng giữ thôi. Ta đợi được.": "You'll hold on too, in the end. I can wait.",
    "Cậu về trễ quá. Ngủ đi.": "You're so late. Go to sleep.", "Họ không biết là con đâu. Con đánh, họ đau đó.": "They don't know it's you. If you hit them, it hurts.", "Thêm một chút nữa thôi. Đưa đây, ta gắn nó vào bánh xe.": "Just a little longer. Hand it here, I'll set it in the wheel.", "Rồi bà con ngồi đó hoài, trà không nguội. Con muốn vậy mà.": "Then your granny sits there forever and the tea never cools. It's what you want.", "Hắn vặn bánh xe về phía đêm. Ngôi chùa bị hút lên trước tiên.": "He wrenches the wheel toward night. The temple is pulled up first.", "Ta nằm một chỗ mấy trăm năm rồi. Đứng một lúc có sao đâu.": "I've lain in one spot for centuries. Standing a while won't hurt.", "Dưới đó sao rồi?": "How is it down there?", "Còn đứng! Trên đó sao?": "Still standing! How about up there?", "Cũng vậy!": "Same here!",
    "Bẫy sập": "Trap snapping", "Tiếng mẹ gọi": "A mother's call", "Chiêng": "Gong", "Sấm": "Thunder", "Nhịp tim": "Heartbeat", "Lục lạc": "Horse bells", "Mõ": "Wooden fish", "Tiếng khỉ trả lời": "A monkey answering", "Tiếng gáy nghẹn": "A stifled crow", "Đuôi chó đập": "A dog's tail thumping", "Gõ máng": "Knocking on the trough",
    "Lại thật gần từng người, bấm K để gọi tên.": "Get very close to each friend and press K to call their name.", "Ba mũi cùng gọi. Bước vào vòng sáng của mũi nào thì tới giữ mũi đó.": "Three fronts are calling. Step into a circle of light to go and hold that one.", "Ma Da": "The Drowner", "Sông Ngân Hà": "The Milky Way", "Ma Trơi": "False Lantern", "Vườn Sao": "The Star Garden", "Quỷ Nhập Tràng": "Borrowed Shape", "Sân Chầu": "The Court Yard", "Xuống đây với ta. Dưới này không ai phải dậy sớm.": "Come down here with me. No one has to wake early down here.", "Cho ta lên một lúc thôi.": "Let me up, just for a while.", "Sông sao cạn một khúc. Nó hết chỗ trốn.": "A stretch of the star river runs dry. There is nowhere left to hide.", "Nó trốn dưới sông sao. Bấm U đổi sang Thìn, bấm K hút cạn khúc sông.": "It hides under the star river. Press U to switch to Thin, then K to drink the river dry.",
    "Đi lối này. Lối này sáng hơn.": "This way. It's brighter this way.", "Sao nào chẳng là sao.": "A star is a star.", "Dạ Điệp uống cạn đám sao giả. Khu vườn chỉ còn sao thật.": "Night Moth drinks up the false stars. Only real ones are left in the garden.", "Sao giả lẫn sao thật. Bấm U đổi sang Ngọ, bấm K kéo nắng ra soi.": "False stars among the real. Press U to switch to Ngo, then K to pull out the sunlight.", "Dì đây con. Dì nào cũng là dì.": "I'm right here, child. Every auntie is your auntie.", "Mặc gì thì là cái đó.": "You are whatever you wear.", "Lớp da rơi xuống sân, không có ai bên trong.": "The skin drops to the ground. There is no one inside.",
    "Chỗ này sắp thò lên! Né đi!": "Something's coming up here! Move!", "Tui ghì được mà.": "I can hold it.", "Để tớ hút cạn cho.": "I'll drink it dry.", "Nắng tới nè!": "Here comes the sun!", "Ai lạc thì nghe tớ!": "If you're lost, listen to me!", "Theo nhịp tôi.": "Follow my beat.", "Để em chắn cho!": "I'll block it!", "Nhìn cái bóng ấy.": "Look at the shadow.", "Nhường một bước thôi nha.": "I'll give way, just one step.", "Chỗ này có tớ giữ.": "I've got this spot.", "Kéo hả. Coi ai kéo ai.": "Pulling? Let's see who pulls who.", "Mặc Liên ơi, giữ bà lại đi con.": "Mac Lien, hold on to me, child.", "Vậy là giữ, không phải là thương.": "That is holding on. That is not love.", "Trên đó đỡ rồi! Xuống liền!": "We're fine up here now! Coming down!",
    "Đau...": "That hurts...", "Đừng mà...": "Please don't...", "Ui...": "Ow...", "Dì này có bóng. Người kia kìa.": "This one has a shadow. It's the other one.", "Ngồi xuống con.": "Sit down, child.", "Đừng đi.": "Don't go.", "Ở lại đây thôi.": "Just stay here.",
  };
  const api = { boss, quai, chuong, mo_, hau_, en, NGA, CT, GOI, DOAN, LOI1, LOI4, TIENG, MUI, QUA, VONG, BAN, VAI, KIEU, TDAI, GO, CONG, DON_BAN };
  if (typeof module !== "undefined") module.exports = api; else root.HKetChien = api;
})(typeof self !== "undefined" ? self : this);
