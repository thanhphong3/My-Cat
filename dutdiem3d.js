/* Cảnh dứt điểm của mười hai con giáp (trận tự do): cạn máu đối thủ, bấm trúng nhịp cuối của hồi kết thì con giáp hoá thần tướng, thần thú hiện ra sau lưng, cả hai lao vào đối thủ theo lối riêng của mình,
   rồi mới tới đoạn kết riêng của từng đối thủ (kichban/, dienket.js). Thời lượng do luật giữ (DUT trong kich.js): chưa nạp xong mô hình thì con thú thường đóng thay, trận không bao giờ khựng. */
(function (root) {
"use strict";
root.HDutDiem = function (G) {
  const { TG, THU: Q, HIEU: H, C, K, KK, uT, mg, setCam, lay, quad, burst, glow, hat, chan, chop, flash, vong, slash, anQuai, tieng, tiLe, T } = G, { clamp, lerp, dir, ang } = T, { sin, cos, PI, random, max, min, hypot, floor } = Math, TAU = PI * 2, M = root.HKich.DUT;
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, vom = u => sin(PI * clamp(u)), khuc = (u, a, b) => clamp((u - a) / (b - a)), rnd = (a = 1) => (random() - .5) * 2 * a;
  let r = {}, truoc = 9, shot = "", P = null, u = 0;
  const once = k => !r[k] && (r[k] = true);
  /** điểm trên đường đòn: d dọc theo hướng đánh tính từ đối thủ (âm là phía người chơi), n lệch ngang */
  const pt = (d, n = 0) => [P.x + P.fx * d - P.fy * n, P.y + P.fy * d + P.fx * n];
  const thu = (d, n, z, a, s, o) => TG.thu(P.i, ...pt(d, n), z, a, s, { vien: P.c.mau, sang: 1.1, hien: 1, ...o });
  /** vệt sáng nối các điểm f(v) với v trong [a, b] */
  const vet = (f, a, b, w, k = 0, c = P.c.sang, d = P.c.mau, al = .9) => { if (b - a < .02) return; const L = []; for (let i = 0; i <= 12; i++) L.push(f(lerp(a, b, i / 12))); H.dai(L, w, c, d, al, 1, k); };

  /* ------------------------------------------------------------ mười hai lối lao vào. q 0..1 là lúc bay tới, sau khi trúng q = 1 và s là số giây đã trôi qua; w là độ hiện còn lại */
  const LAO = {
    /** Tý: đàn chuột tràn tới từ ba phía, chuột chúa chồm qua đầu */
    ty(q, s, w) { for (let j = 0; j < 22; j++) { const g = (j % 11 - 5) * .24 + (j > 10 ? .1 : 0), v = clamp(q * 1.25 - (j % 4) * .06), R = lerp(12, P.R * .7, v) + 3.2 * out(s * 1.4), a = P.a + g; if (R > 17) continue; const [x, y] = [P.x - sin(a) * R, P.y + cos(a) * R]; Q.ve("chuot", x, y, .5 * vom(v * 5 % 1) + 1.6 * out(s * 2) * (j % 3), s > 0 ? a + PI : a, .75 + .25 * (j % 3), { clip: "chay", u: v * 4 + j * .3, hien: w, vien: P.c.mau, sang: 1.5 }); } if (s <= 0) thu(lerp(-10, -.4, q), 0, 5 * vom(q * .9), P.a, 2.5, { clip: "vo", u: .1 + .7 * q, hien: w }); },
    /** Sửu: trâu thần húc thẳng, đá trồi theo từng bước chân */
    suu(q, s, w) { thu(lerp(-11, P.R * .4, q ** 1.4) + 5 * out(s), 0, .2 * vom(q * 6 % 1), P.a, 2.6, { clip: s > 0 ? "vo" : "chay", u: s > 0 ? .5 : q * 3.4, hien: w }); for (let j = 0; j < 10; j++) { const d = -9 + j * 1.1, h = khuc(q, .1 + j * .08, .22 + j * .08); if (h > 0) for (const n of [-1.9, 1.9]) TG.gai("suu", ...pt(d, n * (1 + .12 * sin(j * 5))), 1.1 + .12 * j, h * (1 - khuc(s, .5, 1)), j + n, n * .16); } },
    /** Dần: hổ chúa vồ từ trên cao, bốn vệt vuốt xé ngang trời */
    dan(q, s, w) { const f = v => [...pt(lerp(-11, .2, v)), .2 + 6.5 * vom(v * .94)]; const p = f(q); TG.thu("dan", ...p, P.a, 2.8, { clip: "vo", u: .1 + .75 * q, hien: w, vien: P.c.mau, sang: 1.3, rx: .5 * (.5 - q) }); for (const n of [-.8, 0, .8]) vet(v => { const p = f(v); return [p[0] - P.fy * n, p[1] + P.fx * n, p[2] + 1.6]; }, max(0, q - .5), q, .5, n * 7, P.c.sang, P.c.phu, .9 * w); },
    /** Mão: mèo thần từ mặt trăng nhảy xuống giữa đoá sen đang nở */
    mao(q, s, w) { H.troi(1, ...pt(11), 9, 5, P.c.sang, P.c.phu, { a: .8 * w }); thu(lerp(-3, 0, q), 0, 13 * (1 - q) ** 1.3 + P.H * .4, P.a, 2.5, { clip: "vo", u: .15 + .6 * q, hien: w }); H.hoa(P.x, P.y, .2, 2.6 + 1.4 * out(s), .15 + .75 * q, [.30, .92, .76], [.05, .16, .26], .5 * w, q); for (let j = 0; j < 5; j++) { const g = j * TAU / 5 + q * 2.4; vet(v => [P.x + cos(g + v * 2.6) * 4.6 * (1 - v * .8), P.y + sin(g + v * 2.6) * 4.6 * (1 - v * .8), .5 + 7 * v], max(0, q - .55), q, .32, j, P.c.sang, P.c.mau, .8 * w); } },
    /** Thìn: rồng xanh lao từ tầng mây xuống, sét bổ quanh đối thủ */
    thin(q, s, w) { thu(lerp(-12, 1, q) + 9 * out(s * .8), 0, lerp(14, .6, ease(q)) + 11 * out(s * .8), P.a, 1.7, { clip: "vo", hien: w }); const n = s > 0 ? 3 : 2; for (let j = 0; j < n; j++) { const g = floor(uT.value * 14) * 2.4 + j * 2.1, R = s > 0 ? 2.2 : 5; H.set(P.x + rnd(2), P.y + rnd(2), 15, P.x + cos(g) * R, P.y + sin(g) * R, .1, .34, P.c.sang, .9 * w, floor(uT.value * 30) + j); } },
    /** Tỵ: rắn chúa cuộn quanh đối thủ rồi siết */
    ti(q, s, w) { const L = 2.9, R = (P.R + lerp(3.2, .7, ease(q))) * (1 - .22 * vom(s * 2)), g0 = P.a - PI / 2 + PI + q * 3.4; const f = v => { const g = g0 - (1 - v) * TAU * L * .62, k = ease((v - .82) / .18); return [P.x + cos(g) * R * (1 - .35 * k), P.y + sin(g) * R * (1 - .35 * k), .5 + (P.H + 1.6) * v * ease(q * 1.6) + 1.6 * k]; }; Q.than("ran", f, v => .62 * (.12 + .88 * ease(v * 2.6)) * (1 - .25 * khuc(v, .8, 1)), { clip: q < 1 ? "bay" : "gam", u: uT.value * .9, s: 1.7, vien: P.c.mau, sang: .9, hien: w }); if (random() < .5) H.bui(P.x + rnd(3), P.y + rnd(3), .4, 1, [.34, .56, .12], { v: 2, s: 2, l: .9 }); },
    /** Ngọ: ngựa lửa phi xuyên qua, để lại đường lửa */
    ngo(q, s, w) { const d = v => lerp(-13, 0, v); thu(d(q) + 13 * s, 0, .3 * vom(q * 5 % 1), P.a, 2.5, { clip: "chay", u: q * 3.6 + s * 3, hien: w * (1 - khuc(s, .2, .6)) }); for (let j = 0; j < 16; j++) { const v = j / 15; if (v > q) break; for (const n of [-.7, .7]) H.lua(...pt(d(v), n), 0, 1.1, 1.8 + 1.5 * sin(j * 3) ** 2, j % 2 ? P.c.mau : P.c.phu, w, j + n); } vet(v => [...pt(d(v)), 1.9], max(0, q - .5), q, 1.0, 3, P.c.sang, P.c.phu, .8 * w); },
    /** Mùi: hai dê thần húc từ hai đầu, chạm nhau ngay chỗ đối thủ */
    mui(q, s, w) { for (const k of [-1, 1]) { const D = lerp(11, P.R + .9, q ** 1.5) + 2.5 * out(s * 2), [x, y] = pt(0, D * k); Q.ve("de", x, y, 1.4 * vom(q * 3 % 1) * (1 - q), ang(P.x - x, P.y - y), 2.7, { clip: s > 0 || q > .75 ? "vo" : "chay", u: s > 0 ? .5 : q > .75 ? (q - .75) * 2 : q * 3, hien: w, vien: k > 0 ? P.c.mau : P.c.phu, sang: 1.1 }); vet(v => [...pt(0, k * lerp(11, P.R + .9, v ** 1.5)), 1.6], max(0, q - .5), q, .6, k, P.c.sang, P.c.phu, .8 * w); } if (s > 0) H.hoa(P.x, P.y, .3, 3.4 * out(s * 2), .4 + .5 * out(s), [1, .82, .92], P.c.phu, .5 * w, s); },
    /** Thân: phân thân nhảy bổ từ tám hướng, gậy thần nện xuống giữa */
    than(q, s, w) { for (let j = 0; j < 7; j++) { const g = P.a + (j - 3) * .62 + PI, v = clamp(q * 1.2 - .03 * (j % 3)), R = lerp(10, P.R + 1.1, v) + 3 * out(s * 2), x = P.x + sin(g) * R, y = P.y - cos(g) * R; TG.phan("than", x, y, 4.4 * vom(v) * (1 - .2 * v), ang(P.x - x, P.y - y), 1.25, { clip: "cao2", u: .06 + .4 * v, hien: .92 * w, vien: P.c.mau, sang: 1.3 }, 0); } Q.ve("gay", P.x, P.y, lerp(24, P.H + 2.5, q ** 2.2), q * 9, [1.7, 1.7, 1.1], { vien: P.c.mau, sang: 1.6, hien: w }); },
    /** Dậu: phượng hoàng từ mặt trời sà xuống, lông vũ lửa rẽ hai bên */
    dau(q, s, w) { H.troi(0, ...pt(-13), 9, 5.5, P.c.sang, P.c.mau, { a: .9 * w * (s > 0 ? 0 : 1) }); const f = v => [...pt(lerp(-13, .5, v)), lerp(11, 1.2, ease(v)) + 1]; const p = s > 0 ? [...pt(.5 + 12 * s), 2.2 + 12 * s] : f(q); TG.thu("dau", ...p, P.a, 1.05, { clip: "vo", u: .2 + .6 * q, hien: w, vien: P.c.mau, sang: 1.2 }); for (const n of [-2.6, -1.3, 0, 1.3, 2.6]) vet(v => { const p = f(v); return [p[0] - P.fy * n * v, p[1] + P.fx * n * v, p[2] + .5]; }, max(0, q - .45), q, .5, n, P.c.sang, P.c.phu, .9 * w); },
    /** Tuất: ba chó thần ập vào từ ba hướng, cùng ngoạm một lúc */
    tuat(q, s, w) { for (let j = 0; j < 3; j++) { const g = P.a + PI + (j - 1) * 1.15, v = clamp(q * 1.12 - .06 * (j !== 1)), R = lerp(12, P.R + .8, v), x = P.x + sin(g) * R, y = P.y - cos(g) * R; Q.ve("cho", x, y, v > .6 ? 2.4 * vom((v - .6) / .4) : 0, ang(P.x - x, P.y - y), j === 1 ? 2.7 : 2.2, { clip: v > .6 ? "vo" : "chay", u: v > .6 ? .1 + .7 * khuc(v, .6, 1) : v * 4, hien: w, vien: P.c.mau, sang: 1.2 }); vet(k => { const R = lerp(12, P.R + .8, k); return [P.x + sin(g) * R, P.y - cos(g) * R, 1.3]; }, max(0, v - .45), v, .6, j, P.c.sang, P.c.phu, .8 * w); } },
    /** Hợi: cả đàn heo rừng giẫm qua, heo chúa đi đầu */
    hoi(q, s, w) { const go = 9 * s; for (let j = 0; j < 12; j++) { const n = (j % 6 - 2.5) * 1.9, d = lerp(-13, 0, q ** 1.2) - 2.4 - floor(j / 6) * 2.6 - (j % 2) * .8 + go; Q.ve("heo", ...pt(d, n), .25 * vom((q * 7 + j * .37) % 1), P.a, 1.35, { clip: "chay", u: q * 4 + s * 3 + j * .21, hien: w, vien: P.c.mau, sang: .8 }); } thu(lerp(-12, 0, q ** 1.2) + go * .8, 0, 0, P.a, 2.8, { clip: s > 0 ? "vo" : "chay", u: s > 0 ? .5 : q * 3.4, hien: w }); if (random() < .7) H.bui(...pt(lerp(-12, 0, q) - 2, rnd(4)), .3, 2, [.42, .34, .28], { v: 4, s: 2.6, l: 1.1 }); },
  };
  /* góc máy lúc lao vào: [g góc quanh đối thủ tính từ phía người chơi, xa, cao, nhìn cao, fov, lượn] */
  const MAY = { ty: [.62, 11, 4.6, .9, 58, .25], suu: [1.15, 11, 1.3, 1.6, 60, -.3], dan: [1.3, 11.5, 1.0, 3.0, 62, -.25], mao: [.75, 11, 1.2, 3.8, 64, .35], thin: [1.2, 14, 1.0, 4.4, 66, -.3], ti: [.8, 9.5, 3.6, 1.8, 58, .6], ngo: [1.25, 12, .9, 1.7, 60, -.45], mui: [.12, 13.5, 2.6, 1.5, 58, .2], than: [.7, 12, 1.0, 4.0, 64, .4], dau: [2.45, 9.5, .9, 3.6, 66, -.2], tuat: [.45, 12.5, 5.2, .8, 58, .3], hoi: [2.5, 11, 1.3, 1.6, 64, -.2] };

  /** t giây kể từ lúc bấm trúng; boss(): dựng đối thủ như lúc đang chờ bấm */
  function ve(dt, A, t, boss) {
    if (t < truoc) { r = {}; shot = ""; P = null; } truoc = t; u = t; const m = A.m, i = TG.id(A), c = TG.mau(i); if (!c) { boss(); return; } const nguoi = TG.co(A), hep = tiLe() < 1 ? 1.3 : 1;
    const mo = t < M.lao; if (!mo) boss(); if (!P) { const f = A.focus, b = A.b, a = ang(b.x - m.x, b.y - m.y), [fx, fy] = dir(a), kb = root.HKich.KB[A.quai], R = kb ? min(3, kb.kt.R) : A.quai === "cua" ? 3.6 : A.quai === "rong" ? 2.4 : 1.6; P = { i, c, x: b.x, y: b.y, a, fx, fy, R, H: clamp(f.z, 1, 4), L: clamp(hypot(b.x - m.x, b.y - m.y), R + 5.5, 9) }; }
    const cam = (key, x, y, z, lx, ly, lz, fov, roll = 0) => { if (shot !== key) { shot = key; K.cut = true; } const R = hypot(x, y); if (R > 20.3) { x *= 20.3 / R; y *= 20.3 / R; } setCam(x, y, z, lx, ly, lz, fov, dt, 0); K.roll = roll; lay(max(1.2, hypot(x - lx, y - ly)), .3); };
    const [hx, hy] = pt(-P.L), anh = (x, y, z, a, clip, uu, mon) => { if (nguoi) { mg.visible = false; TG.mac(i, x, y, z, a, 1.3, { clip, u: uu, vien: c.mau, sang: .55 }, mon); } else { mg.visible = true; mg.position.set(x, y, z); mg.rotation.z = a; } };
    KK.toiD = max(KK.toiD, t < M.no ? .6 : .6 * (1 - khuc(t, M.no + .3, M.T)));
    if (mo) { anQuai(); H.an(hx, hy, 2 + 1.8 * ease(t / M.lao), ease(t / .5), c.mau, c.phu, .8, t < M.thu ? 2 : 3); }

    if (t < M.thu) {      // 1. giáp bay về, mắt loé
      const w = t / M.thu, mon = {}; root.HHoaThan.MON.concat("choang").forEach((k, j) => { const g = khuc(w, .10 + j * .07, .46 + j * .07); if (g > 0) mon[k] = { o: (1 - g) ** 2, hien: min(1, g * 4) }; }); anh(hx, hy, 0, P.a, w > .8 ? "oai" : "nap", w > .8 ? w - .8 : t * 1.2, mon);
      if (once("mo")) { tieng("tuongtia", .9, .8); tieng("hien", .9, .6); flash.c = "#fff"; flash.a = .5; quad(1, hx, hy, 1, 8, .4, .6, c.mau, .9); K.punch = .8; }
      for (let j = 0; j < 7; j++) { const e = P.a + j * .62 - 1.86 + PI / 2; H.lua(hx + cos(e) * 2.1, hy + sin(e) * 2.1, 0, .8, 1.2 + 1.8 * w, c.mau, .8 * w, j); } for (let j = 0; j < 5; j++) { const e = random() * TAU, q = 2.6; hat(hx + cos(e) * q, hy + sin(e) * q, .3 + 2.6 * random(), -cos(e) * 6, -sin(e) * 6, 0, j % 2 ? c.mau : c.sang, .16, .4, 0, 0); }
      if (w > .82 && once("mat")) { tieng("nechuan", .9, 1.2); tieng("songda", .7, .9); quad(2, hx + P.fx * .7, hy + P.fy * .7, 2.35, .3, 5, .25, C.trang, 1, false, 4); vong(hx, hy, .6, 9, 1.6, .7, c.mau); K.sh = .7; }
      const g = .5 - .75 * ease(w), d = (4.4 - 1.1 * w) * hep; cam("d1", hx + P.fx * cos(g) * d - P.fy * sin(g) * d, hy + P.fy * cos(g) * d + P.fx * sin(g) * d, .9 + .7 * w, hx, hy, 1.35 + .35 * w, 46, .06 * (1 - w)); return;
    }
    if (mo) {      // 2. thần thú khổng lồ hiện ra sau lưng, gầm
      const v = khuc(t, M.thu, M.lao), lui = (d, n = 0) => pt(-P.L - d, n); anh(hx, hy, 0, P.a, "gam", .12 + .7 * v); TG.thu(i, ...lui(6.6, .9), c.canh ? 2.6 : .1, P.a, c.co * (c.ong ? 1.25 : c.canh ? 1.35 : 1.6) * (.9 + .12 * out(v * 2)), { clip: "gam", u: .1 + .75 * v, hien: min(.96, ease(v * 3.4)), vien: c.mau, sang: 2.2 - 1.2 * v }); H.troi(c.cot === 1 ? 0 : 1, ...lui(12.5, 1), 6.6, 7.2, c.sang, c.phu, { a: .8 * ease(v * 3) });
      for (let j = 0; j < 9; j++) { const n = (j - 4) * 1.1; H.lua(...lui(7.6, n * 1.5), 0, 2, 2.8 + 1.6 * sin(j * 2.3) ** 2, c.phu, .85 * ease(v * 3), j); } if (once("thu")) { tieng("songda", .8, .7); chop(.7); K.sh = .7; } if (v > .22 && once("gam")) { tieng(c.keu || "gamrong", 1, 1.05 * c.gam); tieng("trungnang", .8, .5); K.sh = 1.5; K.punch = 1; const [x, y] = lui(-.5); chan(x, y, 2.6, .08, .9, 1.3); for (let j = 0; j < 3; j++) quad(1, x, y, 3, 1 + j, 11 + 5 * j, .5 + .12 * j, j ? c.mau : C.trang, .7 - .15 * j); H.bui(hx, hy, .1, 14, [.42, .34, .28], { v: 9, s: 2.2, l: 1.1 }); }
      const g = .62 - .30 * v, d = (7.4 - .8 * v) * hep; cam("d2", hx + P.fx * cos(g) * d - P.fy * sin(g) * d, hy + P.fy * cos(g) * d + P.fx * sin(g) * d, .55 + .2 * v, ...lui(1.6, .5), 2.9, 62, -.05 + .07 * v); return;
    }
    const q = khuc(t, M.lao, M.no), s = max(0, t - M.no), w = min(1, q * 6) * (1 - khuc(s, .55, 1.0)), sau = s > .42; if (w > 0) LAO[i](q, s, w);
    if (s <= 0) {      // 3. lao vào
      if (once("lao")) { tieng("laotoi", 1, .7); tieng("nhay", 1, .6); K.punch = 1; } KK.quaD = max(KK.quaD, .06); K.sh = max(K.sh, .25 + .4 * q); const e = q ** 1.6; anh(...pt(lerp(-P.L, -P.R - 1.2, e), i === "mui" || i === "hoi" || i === "ngo" ? 1.6 * (1 - e) : 0), 3.2 * vom(q), P.a, "vo", .15 + .6 * q);
    } else {
      if (once("no")) { tieng("songda", 1, .5); tieng("trungnang", 1, .5); tieng("thaden", 1, .6); flash.c = "#fff"; flash.a = .6; if (!KK.giam) KK.man = 1; K.sh = 2; K.punch = 1.4; chop(1); chan(P.x, P.y, P.H, .10, 1, 1.5); vong(P.x, P.y, 1, 20, 3, 1.1, c.mau); vong(P.x, P.y, .5, 13, 1.8, .8, c.sang); quad(1, P.x, P.y, .15, 2, 30, .8, c.mau, 1, true); quad(2, P.x, P.y, P.H, 1, 9, .25, C.trang, .9, false, 2); burst(P.x, P.y, P.H, 80, c.mau, { v: 15, s: .26, l: 1.2 }); burst(P.x, P.y, P.H, 50, c.phu, { v: 10, s: .3, l: 1.6, g: -2 }); H.bui(P.x, P.y, .2, 18, [.42, .34, .28], { v: 11, s: 3.2, l: 1.5 }); for (let j = 0; j < 3; j++) slash(P.x, P.y, P.H, 4 + P.R, j * 1.05 + .4, j ? c.mau : c.sang, j % 2 ? 1 : -1, .7); }
      const g = 1 - khuc(s, .7, 1.25); H.nut(P.x, P.y, 8, out(s * 3), c.mau, 1.2 * g, 5); H.cot(P.x, P.y, 0, 1.4 + 2.2 * out(s * 2), 17, c.sang, c.phu, .75 * g, c.cot); for (let j = 0; j < 12; j++) { const e = j * TAU / 12, R = P.R + 1.4 + 3.4 * out(s * 2); H.lua(P.x + cos(e) * R, P.y + sin(e) * R, 0, 1.2, 2.4, j % 2 ? c.mau : c.phu, g, j); }
      const D = P.R + 4.6; if (sau) anh(...pt(D), 0, P.a, "oai", (s - .42) * .5); else anh(...pt(lerp(-P.R - 1.2, D, out(s * 3))), .6 * (1 - s * 2), P.a, "cao1", .3 + .6 * s);
      if (sau) { const v = khuc(s, .42, M.T - M.no), [x, y] = pt(D + (5.2 - .5 * v) * hep, -1.5 + .5 * v), [lx, ly] = pt(D - 1.6, .7); cam("d4", x, y, .7 + .12 * v, lx, ly, 2.0, 56, -.05); return; }
    }
    const [g0, xa, z, lz, fov, lu] = MAY[i], g = P.a + PI + g0 + lu * (q + s * .6), R = xa * hep * (1 - .12 * q) * (1 + .22 * max(0, P.R - 1.8)); cam("d3", P.x + sin(g) * R, P.y - cos(g) * R, z, ...pt(-1.6 * (1 - q)), lerp(lz, P.H, q), fov, .05 * (q - .5));
  }
  return { ve, xoa() { truoc = 9; } };
};
})(typeof self !== "undefined" ? self : this);
