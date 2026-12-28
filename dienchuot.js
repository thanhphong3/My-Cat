/* Dàn cảnh tự chạy cho ba chặng chương Tý: bàn tay gỗ, Quan Mèo, Sổ Trời. Người chơi là chuột (cùng khung xương với mèo nên dùng được mọi thế của dienanh.js).
   Các nhịp dùng chung (né, cắn liên hồi, hất tung, đánh trả, gạt, giữ, đấm) mượn của dienhoi.js; ở đây chỉ có cách ra đòn của từng boss, đàn chuột con,
   cảnh ra mắt và hồi kết. Tên hồi và chuỗi nút nằm trong kich.js; tư thế boss nằm trong hoichuot3d.js.
   dienhoi.js gọi HDienChuot(G, D) sau khi đã dựng xong đồ nghề. */
(function (root) {
root.HDienChuot = function (G, D) {
  const { C, K, KK, uT, quad, burst, splash, ripple, glow, hat, slash, chan, bongMa, chop, flash, vong, tieng, HN, DA } = G, { bo, ke, keu, ne, lien, hat_, tra, chuong, gat, dam, giu, laoX, CANH, KET, Ka, nay } = D;
  const T = root.HTudo, { clamp, lerp, ang, dir } = T, X = DA.kit, { TU, may, gio, xoayM, vaiM, ngaM, meoO, lienCao, vang, cu, cuNang, nuocVo, noSen, cot, vet, khi, vach, chuanBi, hatNguoc, qua, mauKhi, nen } = X;
  const { sin, cos, PI, random, abs, min, max, floor } = Math, TAU = PI * 2, PH = PI / 2, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, vaoN = u => clamp(u) ** 2.4, doan = (t, a, b) => clamp((t - a) / (b - a)), rnd = (a = 1) => (random() - .5) * 2 * a;
  const MUC = [.20, .14, .42], DO = [1, .22, .18];
  const s_ = () => nay().s, A_ = () => nay().A;
  /** một chú chuột con, chân đạp đất */
  const con = (i, x, y, z = 0, a = PH, co = 1, chay = 1) => HN.chuot.con(i, x, y, z, a, co, chay);
  /** đàn chuột tụ quanh (x, y) */
  const vay = (x, y, n, r = 1.6) => { const t = uT.value; for (let i = 0; i < n; i++) { const a = i * 2.4 + t * .7, q = r * (.6 + (i * 37 % 10) / 14); con(i, x + cos(a) * q, y + sin(a) * q, 0, PH + sin(t * 2 + i) * .4, .95, .6); } };
  /** đàn chuột phóng từ p tới q theo đường vòng cung, con trước con sau; u từ 0 tới 1 */
  const xong = (p, q, u, n = 16, cao = 2.2) => { for (let i = 0; i < n; i++) { const w = clamp(u * 1.45 - (i / n) * .45); if (w <= 0) { con(i, p[0] + rnd(.04), p[1] + sin(i * 2.4) * 1.4, p[2]); continue; } const e = (1 - w), lech = sin(i * 2.4) * 2.2 * sin(PI * w);
    con(i, lerp(p[0], q[0], w) + cos(i * 5) * .5 * e, lerp(p[1], q[1], w) + lech + sin(i * 2.4) * .7, lerp(p[2], q[2], w) + cao * sin(PI * w) * (.6 + (i % 5) / 8), ang(q[0] - p[0], q[1] - p[1]), 1, 1); } };
  /** tung chưởng của mèo, với chuột là xua cả đàn */
  const sai = (c = {}) => { const base = chuong(c); return () => { base(); const s = s_(), k = Ka(); if (s.cho) vay(-4.6, 0, 4 + floor(12 * s.q)); else if (!s.hong) xong([-4.6, 0, 0], [k.X + 1.2, 0, max(.4, k.Z + k.H - .6)], doan(s.t, .08, .75), 18); }; };
  /** vật rơi xuống đầu: đèn lồng hoặc dây pháo cưới */
  const roi = (src, ds, w) => { const A = A_(); ds.forEach(([x, y], i) => A.h.push({ id: 40 + i, k: "tron", src, x, y, r: 1.75, t: w, T: 1, no: false })); };
  const no = (src, x, y) => { HN.no({ src, x, y, r: 1.75 }, A_()); tieng("denno", .75, 1.1 + random() * .5); };
  const KHU = [[-4, 0], [-2.2, 1.6], [-5.6, -1.4], [-3.1, -2.4], [-5.2, 1.8], [-1.6, -.6]];

  /* ============================================================ bàn tay gỗ */
  const tay = (x, o = {}) => bo(x, { st: "nghi", ...o });
  CANH.m_dap = [ne("lui", { xm: -3.4, xa: 3.2, nz: 2.6,
    dan: u => { tay(4, { st: "dap", k: .55 * u, z: .9 + 6 * ease(u) }); if (qua(.2)) ke("ngam"); },
    toi: q => tay(lerp(4, -3.4, ease(q * 1.3)), { st: "dap", k: .5 + .45 * q, z: q < .7 ? lerp(6.9, 8, q) : max(0, 8 * (1 - ((q - .7) / .3) ** 1.5)) }),
    qua: () => { tay(-3.4, { st: "met", z: 0 }); if (qua(0)) { ke("tayxuong2", { x: -3.4, y: 0 }); tieng("songda", .9, 1.1); } } }),
    lien({ lia: true, cho: (q, u) => tay(lerp(-1, 3.4, ease(u)), { st: "met", z: .2 }) })];
  const quet = (x, o = {}) => { const b = nay().b; b.go = PI; tay(x, { st: "vet", z: 0, ...o }); if (random() < .6) splash(x + rnd(1), rnd(1.4), .7); };
  CANH.m_vet = [ne("nhay", { dan: u => { quet(6); if (qua(.2)) ke("ngam"); }, toi: q => quet(lerp(6, -3, q ** 1.3), { fired: q > .02 }), qua: T_ => { quet(-3 - 17 * T_, { fired: true }); if (qua(0)) { ke("quettay"); tieng("quet", 1, .8); } } }), hat_(), () => nen()];
  const nemXu = { dau: (x, u) => { tay(x, { st: "denroi", k: u, z: 1 + 2.4 * u }); }, nem: x => tay(x, { st: "denroi", k: 1, z: 3 }), no: () => { ke("phun"); tieng("tuongtia", .7, 1.4); } };
  CANH.m_xu = [tra(0, nemXu), tra(1, nemXu), tra(2, nemXu), sai()];
  const chup = { toi: x => tay(x, { st: "chup", k: .2, z: 2 }), dom: (x, i, k, f) => tay(x, { st: "chup", n: i, k: f ? 1 : .2 + .55 * k, z: f ? .5 : .9 + 1.8 * k, fired: f, t: f ? s_().t : 0 }), no: () => { ke("ngam"); tieng("quet", .7, 1.2); } };
  CANH.m_chup = [gat(0, chup), gat(1, chup), gat(2, chup), dam];
  CANH.m_den = [ne("lui", { xm: -3.6, xa: 3.6, nz: 3.4,
    dan: u => { tay(4.4, { st: "denroi", k: u, z: 1 + 7 * ease(u) }); if (qua(.3)) { ke("ngam"); keu(); } },
    toi: q => { tay(4.4, { st: "denroi", k: 1, z: 8 }); roi("denroi", KHU, .15 + .84 * q); },
    qua: () => { tay(4.4, { st: "denroi", k: 1, z: 8 }); for (let i = 0; i < KHU.length; i++) if (qua(.02 + .05 * i)) no("denroi", ...KHU[i]); } }),
    ne("len", { nz: 3.2, toi: q => { tay(4.4, { st: "dap", k: q, z: lerp(6, 1, q) }); }, qua: T_ => { tay(4.4, { st: "met", z: max(0, 1 - 4 * T_) }); if (qua(.25)) ke("tayxuong2", { x: 4.4, y: 0 }); } }), laoX()];

  /* ============================================================ Quan Mèo */
  const quan = (x, o = {}) => bo(x, { st: "nghi", ...o });
  const tat = { toi: x => quan(x), dom: (x, i, k, f) => quan(x, { st: "tat", s: i === 1 ? -1 : 1, k: f ? 1 : k, fired: f, t: f ? s_().t : 0 }), no: i => { ke("tat", { s: i === 1 ? -1 : 1 }); tieng("quet", .8, .9); } };
  CANH.q_tat = [gat(0, tat), gat(1, tat), gat(2, tat), dam];
  const vo = w => quan(lerp(5.2, -2.6, w), { st: "vo", mk: {}, z: 7 * sin(PI * w) });
  CANH.q_vo = [ne("lui", { xm: -2.6, nz: 3.8, dan: u => { quan(5.2, { st: "vo", k: u }); if (qua(.2)) ke("vogo", { x: 5.2, y: 0 }); }, toi: q => vo(lerp(.12, 1, q)), qua: () => { quan(-2.6, { st: "vo" }); if (qua(0)) { ke("dapgo"); nuocVo(-2.6, 0, .55); tieng("damda", 1, .7); } } }), hat_({ lia: true }), () => nen()];
  const kieu = (x, fired = true) => { quan(x, { st: "kieu", fired, k: 1 }); if (fired && random() < .7) splash(x + 2 + rnd(.6), rnd(1.6), .9); };
  CANH.q_kieu = [ne("ngang", { xa: 3.6, nz: 2.6, dan: u => { quan(6.2 + .8 * u, { st: "kieu", k: u }); if (qua(.15)) ke("kieu0"); }, toi: q => kieu(lerp(7, -2.4, q), q > .02), qua: T_ => { kieu(-2.4 - 18 * T_); if (qua(0)) { ke("kieu"); tieng("laotoi", 1, .7); } } }), lien()];
  const anQ = (x, fired = true, k = 1) => quan(x, { st: "an", fired, k, n: 1, t: 1 });
  /** tiền giấy, lễ vật bị hút vào bụng */
  const hut = (x, n) => { for (let i = 0; i < n; i++) { const px = -7 + rnd(3), py = rnd(4), z = .3 + random() * 2.4; hat(px, py, z, (x - px) * 1.8, -py * 1.8, (2.2 - z) * 1.8, random() < .5 ? C.kim : C.kem, .24, .55, 0, 0); } };
  CANH.q_an = [giu({ mx: -2.2, tx: .9, Rm: 8.6, boss: u => { anQ(4.4, u > .45, clamp(u / .45)); if (qua(.3)) ke("an0"); if (qua(.75)) { ke("nuot"); tieng("laotoi", 1, .5); } if (u > .45) hut(4.4, 2); }, ep: q => { anQ(4.4); hut(4.4, 3); }, vo: u => { quan(4.4 + 1.6 * u, { st: "loang" }); vay(-2.2, 0, 8, 1.8 + 2 * u); } }),
    sai({ cho: x => anQ(x), no: () => { ke("dayruot"); tieng("songda", .9, 1.2); } })];
  const PHAO = [[-3.6, 0], [-1.8, .8], [-5.4, -.7], [-.2, 1.5], [-4.4, 1.7], [-2.6, -1.8]];
  CANH.q_phao = [ne("lui", { xm: -3.6, xa: 4, dan: u => { quan(4.4, { st: "phao", k: u }); if (qua(.4)) { ke("phao0"); tieng("phunlua", .5, 1.8); } }, toi: q => { quan(4.4, { st: "phao", k: 1 }); roi("phao", PHAO.slice(0, 1 + floor(q * 5.9)), q); }, qua: () => { quan(4.4, { st: "phao", k: 1 }); for (let i = 0; i < PHAO.length; i++) if (qua(.02 + .06 * i)) no("phao", ...PHAO[i]); } }),
    ne("len", { nz: 3.6, toi: q => { quan(4.4, { st: "vo", k: q }); }, qua: T_ => { quan(4.4, { st: T_ < .3 ? "vo" : "met", z: 3 * sin(PI * clamp(T_ / .7)) }); if (qua(.7)) ke("dapgo"); } }), laoX()];

  /* ============================================================ Sổ Trời */
  const so = (x, o = {}) => bo(x, { st: "nghi", ...o });
  const trang = { dau: (x, u) => { so(x, { st: "trang", k: u }); }, nem: x => so(x, { st: "trang", k: 1 }), no: () => { ke("trang"); tieng("ne", .9, .6); } };
  CANH.s_trang = [tra(0, trang), tra(1, trang), tra(2, trang), sai()];
  CANH.s_an = [ne("lui", { xm: -3.2, xa: 3.6, nz: 3.4,
    dan: u => { so(4.6, { st: "an", k: .5 * u, z: 2.2 + 3 * ease(u) }); if (qua(.2)) ke("ngam"); },
    toi: q => so(lerp(4.6, -3.2, ease(q * 1.3)), { st: "an", k: .5 + .5 * q, z: q < .7 ? lerp(5.2, 7, q) : .7 + 6.3 * max(0, 1 - ((q - .7) / .3) ** 1.5) }),
    qua: () => { so(-3.2, { st: "an", k: 1, z: .7 }); if (qua(0)) { ke("dongan"); nuocVo(-3.2, 0, .45); tieng("songda", .9, 1); } } }), lien()];
  /** một nét mực quét ngang mặt hồ */
  const net = (x, y) => { vet(1, x, y, .7, 1.5, MUC); glow(x, y, .7, 2.4, [.4, .3, .8], .6); for (let i = 0; i < 2; i++) hat(x + rnd(.4), y + rnd(1), .3, 2, rnd(2), 3 * random(), MUC, .3, .7, -9); };
  CANH.s_muc = [ne("ngang", { dan: u => { so(3.6, { st: "muc", k: u }); if (qua(.2)) ke("muc"); }, toi: q => { so(3.6, { st: "muc", k: 1 }); net(lerp(3, -4.2, q), 0); }, qua: T_ => { so(3.6, { st: "muc", k: 1 }); if (T_ < .5) net(-4.2 - 18 * T_, 0); } }),
    ne("nhay", { toi: q => { so(3.6, { st: "muc", k: 1 }); net(-4, lerp(6, 0, q)); if (qua(.02)) ke("muc"); }, qua: T_ => { so(3.6, { st: "muc", k: 1 }); if (T_ < .5) net(-4, -16 * T_); } }), hat_(), () => nen()];
  const gap = { toi: x => so(x, { st: "gap", k: 0, z: 1.3 }), dom: (x, i, k, f) => so(x, { st: "gap", n: i, k: f ? 1 : k, z: 1.3, fired: f, t: f ? s_().t : 0 }), no: () => { ke("gap"); tieng("quet", .8, 1.1); } };
  CANH.s_gap = [gat(0, gap), gat(1, gap), gat(2, gap), dam];
  /** lời dối: vòng đỏ sổ bảo là chết, thật ra là chỗ sống duy nhất */
  const VONG = [-4.4, -2.6, 2.2], vongDo = w => A_().h.push({ id: 7, k: "kin", x: VONG[0], y: VONG[1], r: VONG[2], t: w, T: 1, that: true });
  CANH.s_doi = [ne("ngang", { xa: 2.6, nz: 2.6, may: u => may("a", [-11 + .5 * u, -9.4, 5.6 - .6 * u], [-2.6, -1, .8], 56, { net: .05, nghieng: .06 }),
    dan: u => { so(3.4, { st: "doi", k: u, z: 2.2 + 2.4 * ease(u) }); vongDo(.2 * u); if (qua(.2)) { ke("ngam"); keu(); } },
    toi: q => { so(3.4, { st: "doi", k: 1, z: 4.6 }); vongDo(.2 + .8 * q); },
    qua: T_ => { so(3.4, { st: "doi", k: 1, z: 4.6, fired: true }); if (qua(0)) { ke("doino", { x: VONG[0], y: VONG[1], r: VONG[2], trong: true }); tieng("songda", 1, .7); flash.a = .2; K.sh = max(K.sh, .8); } if (T_ < .4) vongDo(1); } }),
    ne("len", { nz: 3.2, toi: q => { so(3.4, { st: "loctrang", k: q, z: 3, a: -PH + 9 * q * q }); }, qua: T_ => { so(3.4, { st: "loctrang", k: 1, z: 3, a: -PH + 9 + 12 * T_, fired: true }); if (qua(0)) ke("loctrang"); } }), laoX()];

  /* ============================================================ hồi kết: chuột và cả đàn */
  const XB = 3.4, XC = -3, nho = {};
  const dau = () => { const s = s_(); return s.dan && s.nh.vao === s.T; };
  /** trượt nhịp: chuột văng ra từ chỗ đang đứng rồi làm lại */
  const truot = boss => { const s = s_(), m = nay().m; boss(); if (nho.ma !== s.k.ma) { nho.ma = s.k.ma; nho.x = max(-9, m.x - 4); } vang(nho.x, 0); ngaM(nho.x, 0); };
  const chot = (x, y, z) => { cuNang(x, y, z, mauKhi(), 1.5, true); KK.man = 1; flash.a = max(flash.a, .35); K.sh = max(K.sh, 1.1); tieng("trungnang", 1, .65); };
  /** cảnh khép lại: chuột ngồi giữa cả phố */
  const yen = (v, x = -2.4, a = .5) => { meoO(x, -2, 0, a, { st: "ngoi", p: { eye: v < 1.1 ? .1 : 1, nod: -.1 } }); for (let i = 0; i < 12; i++) { const g = .2 + i * .52, r = 2.6 + (i % 3) * .5; con(i, x + cos(g) * r * 1.4, -1.4 + sin(g) * r * .8, abs(sin(uT.value * 5 + i * 1.7)) * .35, ang(-cos(g), -sin(g)), .95, .3); } xoayM("y", [x + .2, -1.8, 1.0], .35 - .1 * v, 6.6 - .2 * v, 1.3, 46, { net: .3 }); };
  const giay = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) hat(x + rnd(5), y + rnd(4), z + rnd(1.5), rnd(1.5), rnd(1.5), -1.2, random() < .5 ? C.kem : C.kim, .24, 2, -1, .1); };

  /* ---- bàn tay: giật mảnh sổ, lặn, gặm cổ tay, cả đàn kéo đổ */
  const mac = (o = {}) => tay(XB, { st: "met", z: .1, ...o });
  KET.manh = [() => {
    const s = s_(); if (s.hong) { truot(() => mac()); return; } const p = s.dan ? .3 : s.cho ? s.k.pos : 1; mac({ z: .1 + 1.8 * (1 - p) * (s.dan ? ease(s.u) : 1) });
    meoO(XB - 2.4 - 1.2 * p + rnd(.03), -.1, 0, PH, { p: TU.thu(1) }); vay(XB - 4.6 - p, 0, 10, 1.8); chuanBi(); if (s.don === 2) cu(XB - 1.2, -.8, 1.2, C.kim, 1.4);
    xoayM("a", [XB - 1.2, -.2, 1.4], -.9 + .25 * p, 6.6 - .8 * p, 1.1, 58, { lia: .4, net: .06, nghieng: .06 * sin(uT.value * 3) });
  }, () => {
    const s = s_(); if (s.cho) { const u = s.dan ? ease(s.t / .5) : 1; tay(XB, { st: "chup", k: .3 + .45 * s.q, z: lerp(.2, 4.6, u) }); meoO(XB - 3.6, -.1, 0, PH, { p: TU.thu(s.q) }); vay(XB - 6, 0, 8, 1.6); vaiM("b", 3.2, 2.2, 1.0, 4.6, 2.4, 62, { net: .08 }); return; }
    if (s.hong) { truot(() => tay(XB, { st: "chup", k: 1, z: 1 })); return; }
    const u = vaoN(s.t / .35); tay(XB - 3.6, { st: "chup", k: 1, z: max(0, 4.6 * (1 - u)) }); if (qua(.35)) ke("tayxuong2", { x: XB - 3.6, y: 0 }); meoO(XB - 3.6 - 1.4 * out(s.t * 3), -1.8 * out(s.t * 3), 0, PH, { p: TU.thu(1) }); if (qua(0)) { splash(XB - 3.6, 0, 1.6); tieng("ne", 1, .8); } may("c", [-6.2, -5.8, 2.2], [-.4, -.6, 1.2], 60, { lia: .14, net: .06, nghieng: -.05 });
  }, () => {
    const s = s_(), H = [XB - .4, -.7, 1.7]; if (s.hong) { truot(() => mac()); return; } mac({ z: .1 });
    if (s.cho) { const u = s.dan ? ease(s.t / .45) : 1; meoO(lerp(XB - 5, XB - 2, u), -.6, 0, PH, { p: TU.thu(s.q) }); chuanBi(); vaiM("d", 2.6, 1.8, .8, 4, 1.6, 60, { net: .1 }); return; }
    if (s.t < 1.5) { lienCao(XB - 1.6 + .2 * sin(s.t * 20), -.7, 1.0 + .5 * sin(s.t * 9), PH, s.t, .14); if (s.don === 0) { cu(H[0] - .3, -1, H[2] + .5 * sin(s.t * 23), C.kem, .8); slash(H[0], -1, H[2], 1.1, floor(s.t * 9) % 2 ? -.7 : .7, C.kim); } } else { if (s.don === 2) cuNang(...H, mauKhi(), 1.1); meoO(XB - 1.8 - 1.8 * out(doan(s.t, 1.5, 1.9)), -.7, .8 * (1 - doan(s.t, 1.5, 1.9)), PH, { p: TU.dap }); }
    xoayM("e", [XB - 1, -.5, 1.5], -1.0 + .5 * ease(s.t / 1.6), 5.4, .9, 58, { lia: .16, net: .1 });
  }, () => {
    const s = s_(); if (s.cho) { const u = s.dan ? ease(s.t / .7) : 1; mac(); meoO(XC - 1, -.2, 0, PH, { p: TU.tu(s.q) }); vay(XC - 1.4, 0, floor(8 + 14 * s.q * u), 2.4); chuanBi(); vaiM("f", 3.2, 2.2, .9, 5.4, 2, 60, { net: .08 }); return; }
    if (s.hong) { truot(() => mac()); return; } KK.khung = 1; const t = s.t;
    if (t < 1) { mac({ z: .1 }); xong([XC - 1.4, 0, 0], [XB, 0, 1.6], doan(t, 0, .9), 26, 3); meoO(lerp(XC - 1, XB - 1.6, vaoN(t / .35)), -.5, 1.4 * sin(PI * clamp(t / .6)), PH, { p: TU.dam }); if (s.don === 2) chot(XB - 1, -.6, 1.6); may("g", [-6 + 1.6 * t, -5.8, 1.2], [2.4, -.2, 2], 66, { net: 0, nghieng: .06 }); return; }
    if (t < 4.2) { const w = t - 1, len = ease((w - 1.0) / 1.6); tay(XB + rnd(.12) * (w < 1), { st: w < 1 ? "met" : "chup", k: .2, z: 16 * len ** 1.8 }); for (let i = 0; i < 20; i++) { const a = i * 2.4 + uT.value * 3, z = 16 * len ** 1.8 * (i < 7 ? max(0, 1 - len * (i / 3)) : 0); con(i, XB + cos(a) * (1.4 + (i % 4) * .5), sin(a) * (1.2 + (i % 3) * .4), i < 14 ? z + .4 : 0, a + PH, 1, 1); }
      if (qua(2.1)) { ke("tayxuong"); tieng("gamcua", .7, 1.6); } if (s.don === 2) { noSen(XB, 0, 3, 1); burst(XB, 0, 3, 90, C.kim, { v: 11, s: .28, l: 1.8, g: -5 }); } giay(XB - 1, 0, 6, 3); meoO(XC, -1.4, 0, PH - .2, { p: TU.dap }); may("h", [-7.6 + .5 * w, -9.6, 1.4], [1.8, 0, lerp(2.4, 6, len)], 66, { net: 0, nghieng: -.05 }); return; }
    tay(XB, { st: "nghi", z: 40 }); giay(-2, -1, 5, 2); yen(t - 4.2);
  }];

  /* ---- Quan Mèo: nhồi cả đàn vào bụng cho tới khi nứt ra */
  const ho = (o = {}) => quan(XB, { st: "an", fired: true, k: 1, n: 1, t: 1, ...o });
  KET.quan = [() => {
    const s = s_(); if (s.hong) { truot(() => ho()); return; } const q = s.dan ? 0 : s.q; if (dau() && s.t < 1.2) { quan(XB, { st: "gam" }); if (qua(.2)) { ke("meogo"); keu(); } meoO(XC - 1, 0, 0, PH, { p: TU.khoe }); xoayM("a0", [XB - .6, 0, 3.8], -1.0 + .2 * s.t, 8, 1.6, 56, { net: .1, nghieng: .06 }); return; }
    ho(); hut(XB, 2); meoO(XC - 1, 0, 0, PH, { st: "tuluc", u: q }); vay(XC - 1.4, 0, floor(6 + 16 * q), 2.2); khi(XC - 1, 0, -.1, 1.6 + q, mauKhi(), .4 + .5 * q); xoayM("a", [-.4, 0, 2], -.9 + .25 * q, 10 - 1.6 * q, 3 - 1.2 * q, 58, { lia: .5, net: 0 });
  }, () => {
    const s = s_(); if (s.cho) { ho(); meoO(XC - 1, 0, 0, PH, { p: TU.tu(s.q) }); vay(XC - 1.4, 0, 20, 2); chuanBi(); vaiM("b", 3, 2, .8, 6, 2.6, 60, { lia: .3, net: .1 }); return; }
    if (s.hong) { truot(() => quan(XB, { st: "gam" })); return; }
    ho(); const u = doan(s.t, .05, 1.2); xong([XC - 1.4, 0, 0], [XB - 1.6, 0, 1.8], u, 24, 2); meoO(XC - 1 + .5 * out(s.t * 3), 0, 0, PH, { p: TU.dam }); if (s.don === 1) { cu(XB - 2, -.3, 2, C.kim, 1.5); tieng("damda", .8, 1.3); } may("c", [XC - 3.6, -3.4, 1.2], [XB - 1, 0, 2.2], 60, { lia: .16, net: .05, nghieng: .05 });
  }, () => {
    const s = s_(); if (s.cho || s.hong) { if (s.hong) { truot(() => quan(XB, { st: "loang" })); return; } quan(XB + rnd(.1), { st: "loang" }); if (random() < .4) burst(XB - 1.6, rnd(1), 1.6 + rnd(.8), 6, C.kim, { v: 6, s: .2, l: .6 }); meoO(XB - 1.9, -.3, 1.0 + .1 * sin(uT.value * 9), -PH, { p: TU.thu(s.q) }); vaiM("d", -5, 2.6, .8, -3, 1.8, 62, { lia: .3, net: .08 }); return; }
    quan(XB, { st: "loang" }); const u = doan(s.t, 0, .7); if (qua(0)) { quad(2, XB - 1.6, 0, 1.6, .5, 6, .25, C.trang, 1); tieng("nhay", 1, 1.2); } meoO(lerp(XB - 1.9, XC, out(u)), -.4, 1.4 * sin(PI * u), PH, u < 1 ? { p: { ...TU.da, pitch: -.3 }, spin: -TAU * ease(u) } : { p: TU.dap }); xoayM("e", [.4, -.3, 1.8], -.7, 8.2, 1.2, 60, { lia: .16, net: .06 });
  }, () => {
    const s = s_(); if (s.cho) { quan(XB + rnd(.14 * s.q + .03), { st: "loang" }); if (random() < .3 + .5 * s.q) hat(XB - 1.4 + rnd(1), rnd(1.4), 1.4 + rnd(1.6), -4 * random(), rnd(3), rnd(3), C.kim, .22, .5, 0); meoO(XC, -.4, 0, PH, { p: TU.tu(s.q) }); chuanBi(); glow(XB - 1.2, -1.4, 2, 1 + 3 * s.q, C.kim, .7 * s.q); may("f", [XC - 3, -3.6, 1.3], [XB - .6, 0, 2.6], 60 - 4 * s.q, { lia: .4, net: .1, nghieng: .06 * s.q }); return; }
    if (s.hong) { truot(() => quan(XB, { st: "gam" })); return; } KK.khung = 1; const t = s.t;
    if (t < .5) { quan(XB, { st: "loang" }); meoO(lerp(XC, XB - 2, vaoN(t / .3)), -.6, 1.6 * clamp(t / .3), PH, { p: TU.dam }); if (s.don === 2) chot(XB - 1.8, -.6, 2.2); may("g", [XC - 2, -4.4, 1.2], [XB, 0, 2.4], 66, { net: 0, nghieng: .07 }); return; }
    if (t < 3.8) { const w = t - .5, v = out(w / 1.6); if (qua(.55)) { ke("dayruot"); nuocVo(XB, 0, .8); } if (s.don === 2) { noSen(XB, 0, 2.6, 1.1); burst(XB, 0, 3, 110, C.kim, { v: 13, s: .3, l: 2, g: -6 }); tieng("songda", 1, .8); } quan(XB + 3.4 * v, { st: "choang", z: 3.4 * sin(PI * clamp(w / 1.1)), lat: -1.35 * ease(w / 1.3) });
      for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 2 + (3 + (i % 5)) * out(w / 1.1); con(i, XB + cos(a) * r, sin(a) * r * .8, max(0, (3 + i % 4) * sin(PI * clamp(w / (.9 + (i % 3) * .2)))), ang(cos(a), sin(a)), 1, 1); } if (random() < .7) giay(XB, 0, 5, 1); meoO(XC, -.8, 0, PH, { p: TU.dap }); may("h", [-8 + .4 * w, -10.4, 1.6], [2.6, 0, 3 - ease(w / 2)], 66, { net: 0, nghieng: .06 * (1 - ease(w / 1.6)) }); return; }
    quan(XB + 3.4, { st: "choang", z: 0, lat: -1.35 }); yen(t - 3.8);
  }];

  /* ---- Sổ Trời: chạy vào vòng đỏ, trèo lên bìa, gặm gáy rồi đóng sổ */
  const mo = (o = {}) => so(XB, { st: "doi", k: 1, z: 2.2, ...o });
  KET.so = [() => {
    const s = s_(), R = [-1.6, -2.4]; if (s.hong) { truot(() => mo({ z: 4 })); return; }
    if (s.cho) { const u = s.dan ? ease(s.t / 1.2) : 1; mo({ z: 2.2 + 2.6 * u }); A_().h.push({ id: 7, k: "kin", x: R[0], y: R[1], r: 2.2, t: .3 * u + .65 * s.q, T: 1, that: true }); if (dau() && qua(.25)) { ke("mosach"); keu(); } meoO(-4.6, .6, 0, PH - .5, { p: TU.thu(s.q) }); may("a", [-10.4, -8.6, 4.4 - .5 * s.q], [-.6, -1, 1.8], 58, { lia: .4, net: .05, nghieng: .06 }); return; }
    mo({ z: 4.8, fired: true }); const u = doan(s.t, 0, .55); meoO(lerp(-4.6, R[0], out(u)), lerp(.6, R[1], out(u)), 1.2 * sin(PI * u), PH - .5, { p: u < 1 ? TU.bay : TU.dap }); if (qua(.6)) { ke("doino", { x: R[0], y: R[1], r: 2.2, trong: true }); tieng("songda", 1, .7); flash.a = .2; K.sh = max(K.sh, .8); } may("b", [-9.6 + s.t, -8.6, 3.6], [-.4, -1, 2], 62, { lia: .16, net: .03, nghieng: -.05 });
  }, () => {
    const s = s_(); if (s.cho) { mo({ st: "met", z: .9 }); meoO(-1.6, -1.6, 0, PH, { p: TU.thu(s.q) }); chuanBi(); vaiM("c", 3, 2.2, 1.0, 5, 1.8, 60, { lia: .4, net: .08 }); return; }
    if (s.hong) { truot(() => mo({ st: "gam" })); return; }
    mo({ st: "met", z: .9 }); const u = clamp(s.t / .6); if (qua(0)) { splash(-1.6, -1.6, 1.4); tieng("nhay", 1, 1.1); } meoO(lerp(-1.6, XB - .3, u), lerp(-1.6, -.2, u), lerp(0, 2.2, u) + 1.8 * sin(PI * u), PH, u < 1 ? { p: TU.bay, spin: TAU * ease(u) } : { p: TU.dap }); may("d", [-4.8, -5.4, 2], [XB - 1, -.4, 2], 60, { lia: .16, net: .06 });
  }, () => {
    const s = s_(), Z = 2.3; if (s.hong) { truot(() => mo({ st: "gam" })); return; } mo({ st: "met", z: .9 + rnd(.04) });
    if (s.cho) { meoO(XB - .3, -.3, Z, PH, { p: TU.thu(s.q) }); chuanBi(); xoayM("e", [XB - .2, -.2, Z + .3], -.85, 4.2, Z + .5, 56, { lia: .3, net: .15 }); return; }
    if (s.t < 1.6) { lienCao(XB - .3 + .3 * sin(s.t * 17), -.45, Z + .1 * sin(s.t * 23), PH, s.t, .14); m_z(Z); if (s.don === 0) { cu(XB + .2, -.9, Z + .2, C.kem, .7); giay(XB, -.6, Z + .6, 2); } } else { if (s.don === 2) cuNang(XB, -.6, Z, mauKhi(), 1.2); meoO(XB - .3 - 2.6 * out(doan(s.t, 1.6, 2)), -.4, Z * (1 - doan(s.t, 1.6, 2)), PH, { p: TU.da }); }
    xoayM("f", [XB - .3, -.3, Z], -1.1 + .8 * ease(s.t / 1.8), 5.0, Z - .4, 58, { lia: .16, net: .1, nghieng: .05 * sin(s.t * 4) });
  }, () => {
    const s = s_(); if (s.hong) { truot(() => mo({ st: "gam" })); return; } mo({ st: "gap", k: 0, z: 2.6 });
    meoO(XC, -.6, 0, PH, { st: "tuluc", u: s.cho ? s.q : 1 }); vay(XC - .6, -.2, floor(8 + 14 * (s.cho ? s.q : 1)), 2.6); chuanBi(); if (s.don === 2) cu(XC, -1, 1, C.kim, 1.2); xoayM("g", [.2, 0, 1.8], -.95 + .2 * s.q, 9.4 - 1.4 * s.q, 2.6 - 1.2 * s.q, 58, { lia: .5, net: 0, nghieng: .06 * s.q });
  }, () => {
    const s = s_(); if (s.cho) { const u = s.dan ? ease(s.t / .6) : 1; mo({ st: "gap", k: s.q, z: 2.6 + 2 * s.q }); meoO(XC, -.6, lerp(0, 1.2, s.q), PH, { p: { ...TU.vung, pitch: -.2 - .2 * s.q } }); vay(XC - .6, -.2, floor(20 * u), 2.4); chuanBi(); may("h", [XC - 3.4, -4, 1.0], [XB - .4, 0, 3.2], 62, { lia: .4, net: .06, nghieng: .07 * s.q }); return; }
    if (s.hong) { truot(() => mo({ st: "gam" })); return; } KK.khung = 1; const t = s.t;
    if (t < .6) { const u = vaoN(t / .34); mo({ st: "gap", k: 1, fired: true, z: 3.4, t }); xong([XC - .6, -.2, 0], [XB, 0, 3], clamp(t / .5), 22, 3); meoO(lerp(XC, XB - .8, u), -.6, lerp(1.2, 3.4, u), PH, { p: TU.dam }); vet(0, nay().m.x, nay().m.y, nay().m.z + .4, .8, C.kem); if (s.don === 2) chot(XB - .6, -.6, 3.2); may("i", [XC - 2.4, -4.8, 1.2], [XB - .4, 0, 3.2], 68, { net: 0, nghieng: .08 }); return; }
    if (t < 3.6) { const w = t - .6, roi_ = ease((w - .6) / 1.4); if (qua(.65)) { ke("gap"); tieng("songda", 1, .7); } if (s.don === 2) { noSen(XB, 0, 1.4, 1.1); cot(XB, 0, 4, 12, 2.4, C.kim); } so(XB, { st: "an", k: .3, z: lerp(3.4, .35, roi_), a: -PH + .4 * sin(w * 2) * (1 - roi_) }); if (qua(2.6)) { ke("dongan"); splash(XB, 0, 1.6); }
      for (let i = 0; i < 2; i++) giay(XB, 0, 6, 1); meoO(XC, -1, 0, PH, { p: TU.dap }); vay(XC - .4, .6, 14, 2.6); may("j", [-7.6 + .5 * w, -9.6, 1.6], [1.6, 0, lerp(3.6, 1.6, ease(w / 2.4))], 64, { net: 0, nghieng: .06 * (1 - ease(w / 1.6)) }); return; }
    so(XB, { st: "nghi", z: .35 }); giay(-1, 0, 5, 1); yen(t - 3.6);
  }];
  /** giữ chuột ở trên cao trong lúc đang cắn liên hồi */
  function m_z(z) { nay().m.z = z; X.meoZ(z); }

  /* ------------------------------------------------------------ ra mắt: w là số giây kể từ lúc cắt sang boss */
  const RA = {
    manh(w) { const u = vaoN(w / .85), z = 14 * (1 - u); tay(4.4, w < .85 ? { st: "dap", k: .9, z } : { st: w > 1.3 ? "dap" : "nghi", k: .2, z: .9 * ease(w - .85) }); if (qua(2.95)) { ke("tayxuong2", { x: 4.4, y: 0 }); nuocVo(4.4, 0, .6); } if (qua(3.6)) { ke("tayxuong"); keu(); } },
    quan(w) { const u = out(w / 1.4); quan(lerp(10, 4.4, u), w > 1.5 ? { st: "gam" } : { st: "nghi" }); nay().b.nh = (w * 2.2) % 1; for (const x of [2.35, 2.75, 3.15]) if (qua(x)) ke("buocgo"); if (qua(3.65)) { ke("meogo"); keu(); } if (w > 1.5) K.sh = max(K.sh, .25); },
    so(w) { const u = ease(w / 1.4); so(4.4, { st: w > 1.4 ? "gam" : "nghi", z: lerp(-3, 2.2, u), a: -PH + 9 * (1 - u) ** 2 }); if (w < 1.2 && random() < .5) splash(4.4 + rnd(2), rnd(2), 1.2); if (qua(3.45)) { ke("mosach"); keu(); } } };

  /** mỗi khung hình: mười hai mảnh sổ rời dần khỏi tay gỗ theo máu boss đã mất */
  function khung() {
    const { A, b } = nay(); if (A.quai !== "manh" || !A.manh) return; const N = A.manh.length, f = clamp(b.hp / b.max), n = A.mode === "win" || b.hp <= 0 ? N : min(N - 1, floor((1 - f) * N));
    A.manh.forEach((o, i) => { if (o.kieu === "chan") { o.x = b.x; o.y = b.y; o.z = b.z; } else { o.x = -12 + i * 2.3; o.y = 7 + (i % 3) * 2.2; o.z = o.kieu === "bay" ? 1.6 + .5 * sin(uT.value * 1.3 + i) : 0; }
      const het = i < n; if (het && !o.het && A.mode === "danh") ke("nhat", { x: o.x, y: o.y, z: o.z + .5, n: i + 1, i, kieu: o.kieu }); o.het = het; });
  }
  return { RA, khung };
};
})(typeof self !== "undefined" ? self : this);
