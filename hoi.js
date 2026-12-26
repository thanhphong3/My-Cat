/* Hội hồ sen: luật của sáu đối thủ trong trận Tự do và Đêm Vô Tận (tự chạy thì theo kịch bản trong kich.js, dienhoi.js). Không đụng tới màn hình, chạy thử được bằng node.
   coc  Cóc Tía   : nhảy dồn, thè lưỡi, gọi sét. Khi nó hút: tung chưởng vào miệng cho nghẹn.
   ly   Kim Lý    : lặn mất rồi vọt lên từ dưới chân. Đang bay trên không mà trúng chưởng hoặc bổ nhào thì rơi xuống.
   roi  Chú Tễu   : đánh theo nhịp trống. Khi chú quay lưng hát thì cứ đánh, khi chú ngoảnh lại thì đứng im.
   rua  Kim Quy   : gươm thần và mai cứng. Khi nó thu mình lăn đi thì phản đòn, tung chưởng hoặc bổ nhào để lật ngửa.
   buom Dạ Điệp   : rắc bụi phấn, bay theo hình xoắn ốc. Khi hoá thành bốn con thì chỉ con có đèn sáng là thật.
   ngua Ngựa     : không dừng chân được, phi tới đâu để lại vệt nắng tới đó. Chặn đầu lúc nó đang phi (phản đòn, tung chưởng, bổ nhào) thì nó mới đứng lại.
   tudo.js đọc bảng DS: mỗi con có dau, parts, focus, trung (trả về false là đòn không ăn), biPhan, don (một bước của từng đòn), xoa (dọn đòn dở). */
(function (root) {
  const { quat, duong, doc } = typeof module !== "undefined" ? require("./anh.js") : root.HAnh;
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y), turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const RA = 21, vong4 = w => 4 * w * (1 - w);
  const ke = (A, k, d = {}) => A.emit("hoi", { k, x: A.b.x, y: A.b.y, z: A.b.z + A.D.than, a: A.b.a, ...d });
  const giu = (o, R = RA - 1.5) => { const r = hyp(o.x, o.y); if (r > R) { o.x *= R / r; o.y *= R / r; } return o; };
  const di = (b, a, l) => { const [x, y] = dir(a); b.x += x * l; b.y += y * l; }, nghi = (A, k = .7) => A.set("nghi", k * A.L.nghi), met = (A, s) => A.set("met", s);
  /** một viên đạn: tra: cào trả được; duoi: độ bám theo mèo; ve: sau bấy nhiêu giây thì quay về tay người ném */
  const ban = (A, kieu, x, y, z, a, v, o = {}) => { const [p, q] = dir(a); A.p.push({ id: ++A.id, k: "dan", kieu, x, y, z, vx: p * v, vy: q * v, vz: 0, a, v, t: 0, L: 2.8, r: .5, dmg: 10, tra: true, duoi: 0, ...o }); };
  const dam = (A, x, y, r, T, dmg, src, song = 0, cao = 2.2) => { const h = giu({ x, y }, RA); return A.warn(h.x, h.y, r, T, dmg, src, song, cao); };
  /** vùng đi theo boss, chỉ để vẽ và để biết đường mà tránh; sát thương do chính đòn đó tính */
  const quanh = (A, r, T) => { const h = { id: ++A.id, k: "vung", x: A.b.x, y: A.b.y, r, t: 0, T, by: true }; A.h.push(h); return h; };
  const tam = (A, r, k = .3) => { const m = A.m, a = A.rnd() * TAU, d = A.rnd() * r; return [m.x + m.vx * k + Math.cos(a) * d, m.y + m.vy * k + Math.sin(a) * d]; };

  /* ================================================================ Cóc Tía */
  const coc = {
    ten: "Cóc Tía", hp: 4500, dau: { thuong: 1.25 }, than: 1.35, day: 2.1, R: 8, co: 2, than0: { x: 0, y: 7, z: 9 },
    parts(A) {
      const b = A.b, [x, y] = dir(b.a), hut = b.st === "hut", P = [{ x: b.x, y: b.y, z: b.z + 1.35, r: 1.75, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.3 : 1, k: "than" }];
      if (hut) P.push({ x: b.x + x * 1.6, y: b.y + y * 1.6, z: b.z + 1.1, r: .8, m: 1.3, k: "mieng" }); if (b.luoi) P.push({ x: b.x + x * (1.2 + b.luoi), y: b.y + y * (1.2 + b.luoi), z: .8, r: .75, m: 1.6, k: "luoi" }); return P;
    },
    trung(A, dmg, o) { const b = A.b; if (b.st === "hut" && b.fired && o.loai === "chuong") { b.the += 45; A.dem.nghen = (A.dem.nghen || 0) + 1; A.score += 800; ke(A, "nghen"); A.set("loang", 2.4); return dmg * 1.7; } return dmg; },
    vao(A) { const b = A.b, w = clamp((A.mt - .75) / .85); b.y = lerp(26, 6.5, w); b.z = w <= 0 ? -6 : 8 * vong4(w); if (w >= 1 && !b.fired) { b.fired = true; ke(A, "nen"); } if (A.mt > 1.9 && !b.n) { b.n = 1; ke(A, "keu"); } },
    chon: (A, D, p) => [["luoi", D < 14 ? 3.4 : 1], ["nhay", 3], ["bong", 2.2], ["hut", p > 1 && D < 13 ? 2.6 : 0], ["mua", p > 1 ? p === 3 ? 3 : 2.2 : 0]],
    don: {
      nghi(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 4 * dt); b.nh = ((b.nh || 0) + dt / .62) % 1; const w = clamp(b.nh / .6); if (c.D > 5.5 && w < 1) { di(b, b.a, 7.5 * dt); b.z = .9 * vong4(w); if (!b.dn) b.dn = 1; } else { b.z = 0; if (b.dn) { b.dn = 0; ke(A, "dap"); } } },
      luoi(A, dt, c) {      // thè lưỡi: thẳng, xa và nhanh; đầu lưỡi dính lại một lúc là chỗ mềm nhất
        const b = A.b, T = (b.n ? .5 : .9) * c.N; b.z = 0; b.k = c.u / T;
        if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 14, .75, T, 15, { src: "vuot" }); ke(A, "ngam"); } if (c.u < T * .74) b.a = turn(b.a, c.to, 5 * dt); const [x, y] = dir(b.a); Object.assign(b.mk, { x: b.x + x, y: b.y + y, a: b.a, r: clamp(c.D + 2, 7, 14) }); if (c.u >= T) { b.fired = true; b.dai = b.mk.r - 1.2; b.t = 0; ke(A, "luoi", { r: b.dai }); } }
        else { b.luoi = c.u < .08 ? b.dai * c.u / .08 : c.u < .85 ? b.dai : b.dai * clamp(1 - (c.u - .85) / .2); if (c.u > 1.05) { b.luoi = 0; b.mk = null; if (++b.n < A.b.pha) { b.fired = false; b.t = 0; } else met(A, .6); } }
      },
      nhay(A, dt, c) {      // nhảy dồn: mỗi giai đoạn thêm một lần, lần cuối tạo sóng
        const b = A.b, m = A.m, T0 = (b.n ? .22 : .42) * c.N, T = .88 * c.N; b.k = c.u / T0; if (c.u < T0) { b.a = turn(b.a, c.to, 6 * dt); b.z = 0; return; }
        if (!b.mk) { b.x0 = b.x; b.y0 = b.y; b.mk = dam(A, m.x, m.y, 3.3, T, 17, "dam", b.n === b.pha - 1 ? 10 : 0); ke(A, "nhay"); } const w = clamp((c.u - T0) / T); if (w < .55) { const k = 1 - Math.exp(-dt * 6), g = giu({ x: m.x, y: m.y }, 18); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; }
        b.x = lerp(b.x0, b.mk.x, w); b.y = lerp(b.y0, b.mk.y, w); b.z = 6.4 * vong4(w); b.a = turn(b.a, c.to, 5 * dt); if (w >= 1) { b.z = 0; b.mk = null; ke(A, "nen"); if (++b.n < b.pha) b.t = 0; else met(A, 1.15); }
      },
      bong(A, dt, c) { const b = A.b, T = .55 * c.N, n = 2 + b.pha; b.z = 0; b.k = c.u / T; b.a = turn(b.a, c.to, 4 * dt); if (c.u > T + b.n * .2 && b.n < n) { const [x, y] = dir(b.a); ban(A, "bong", b.x + x * 2, b.y + y * 2, 1.05, b.a + (b.n - (n - 1) / 2) * .42, 8.5, { L: 6, r: .75, duoi: .9, dmg: 12, cham: 5 }); b.n++; ke(A, "bong"); } if (c.u > T + n * .2 + .7) nghi(A); },
      hut(A, dt, c) {      // há miệng hút mèo vào; chạy ngang ra khỏi luồng gió, hoặc tung chưởng thẳng vào miệng
        const b = A.b, m = A.m, T = .75 * c.N, S = 2.5; b.z = 0; b.k = c.u / T; if (!b.mk) { b.mk = quat(A, T, 13, .52, 0, { ma: true, once: false }); ke(A, "hut0"); } b.a = turn(b.a, c.to, (c.u < T ? 3.4 : .55) * dt); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "hut"); }
        const trong = c.D < 13 && Math.abs(wrap(ang(m.x - b.x, m.y - b.y) - b.a)) < .62 && m.st !== "ne"; if (trong) { const v = 5.8 * clamp((c.u - T) / .5) * dt; m.x -= c.dx / c.D * v; m.y -= c.dy / c.D * v; } if (trong && c.D < 3 && c.u > T + .8 && m.iv <= 0) { b.mk.L = 0; A.hurtCat(20, b.x, b.y, "nuot"); ke(A, "nuot"); met(A, .9); return; } if (c.u > T + S) { b.mk.L = 0; met(A, 1.2); }
      },
      mua(A, dt, c) { const b = A.b, T = .85 * c.N, n = 5 + 3 * b.pha; b.z = 0; b.k = c.u / T; b.a = turn(b.a, c.to, 2 * dt); if (!b.fired) { b.fired = true; ke(A, "goi"); } if (c.u > T + b.n * .24 && b.n < n) { const [x, y] = b.n % 3 ? tam(A, 7) : tam(A, 0, .4); dam(A, x, y, 1.9, .95 * c.N, 14, "set", 0, 99); b.n++; } if (c.u > T + n * .24 + 1.1) nghi(A, .6); }
    }
  };

  /* ================================================================ Kim Lý */
  const ly = {
    ten: "Kim Lý", hp: 3900, than: .75, day: 1.5, R: 7, co: 1,
    parts(A) { const b = A.b; if (b.z < -1) return []; const [x, y] = dir(b.ha), m = b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.4 : 1; return [{ x: b.x + x * .7, y: b.y + y * .7, z: b.z + .75, r: 1.15, m, k: "dau" }, { x: b.x - x * 1.2, y: b.y - y * 1.2, z: b.z + .65, r: .9, m: m * .9, k: "than" }]; },
    trung(A, dmg, o) { const b = A.b; if ((b.st === "phong" || b.st === "mon") && b.z > .8 && (o.loai === "chuong" || o.k === "bo")) { b.the += 40; A.dem.rot = (A.dem.rot || 0) + 1; A.score += 800; for (const h of A.h) if (h.by && !h.no) h.L = 0; ke(A, "rot", { mon: b.st === "mon" }); A.set("loang", 2.3); b.vz = -16; return dmg * 1.5; } return dmg; },
    biPhan(A) { A.b.z = Math.max(A.b.z, 0); A.b.vz = 5; },
    vao(A) { const b = A.b, u = A.mt; if (u < 1) { const w = u * 3; b.ha = b.a = w; b.x = Math.sin(w) * 5; b.y = 7 - Math.cos(w) * 3; b.z = -.95; } else { const w = clamp((u - 1) / 1.05); b.x = lerp(5, 0, w) * (1 - w); b.y = lerp(12, 6.5, w); b.ha = b.a = lerp(-.7, 0, w); b.z = -.95 + 6.6 * vong4(w) + .95 * w; if (!b.fired) { b.fired = true; ke(A, "vot"); } if (w >= 1 && !b.n) { b.n = 1; ke(A, "nen"); } } },
    chon: (A, D, p) => [["phong", 3.6], ["luot", 3.2], ["vay", 2.4], ["quay", D < 9 ? 2 : .8], ["mon", p > 1 ? p === 3 ? 3.4 : 2 : 0]],
    don: {
      nghi(A, dt, c) { const b = A.b, R = 7.5; b.z += (0 - b.z) * 6 * dt; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y - A.m.y, b.x - A.m.x); b.vong = A.rnd() < .5 ? 1 : -1; } b.th += b.vong * 1.15 * dt; const g = giu({ x: A.m.x + Math.cos(b.th + b.vong * .5) * R, y: A.m.y + Math.sin(b.th + b.vong * .5) * R }, 18); b.ha = b.a = turn(b.ha, ang(g.x - b.x, g.y - b.y), 4.5 * dt); di(b, b.ha, 8.5 * dt); b.toc = 8.5; },
      phong(A, dt, c) {      // lặn xuống, bám theo bóng mèo rồi vọt thẳng lên
        const b = A.b, m = A.m, T0 = (b.n ? .3 : .55) * c.N, T = 1.2 * c.N, B = 1.0; b.k = clamp((c.u - T0) / T);
        if (c.u < T0) { b.z = lerp(b.z, -2.4, 1 - Math.exp(-dt * 7)); di(b, b.ha, 5 * dt); if (!b.lan) { b.lan = true; ke(A, "lan"); } return; }
        if (c.u < T0 + T) { b.z = -2.4; if (!b.mk) b.mk = dam(A, m.x, m.y, 2.7, T, 18, "dam"); if (b.k < .72) { const k = 1 - Math.exp(-dt * 5), g = giu({ x: m.x, y: m.y }, 19); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; } const k = 1 - Math.exp(-dt * 8); b.ha = b.a = turn(b.ha, c.to, 5 * dt); b.x += (b.mk.x - b.x) * k; b.y += (b.mk.y - b.y) * k; return; }
        if (!b.fired) { b.fired = true; b.lan = false; b.mk = null; ke(A, "vot"); } const w = clamp((c.u - T0 - T) / B); b.z = 5.2 * vong4(w) - .1; di(b, b.ha, 4.2 * dt); if (w >= 1) { b.z = 0; ke(A, "nen"); A.wave(b.x, b.y, 10, 11); b.fired = false; if (++b.n < Math.min(2, b.pha)) b.t = 0; else met(A, 1.35); }
      },
      luot(A, dt, c) {      // lướt xé mặt nước, mỗi giai đoạn thêm một lượt
        const b = A.b, m = A.m, T = (b.n ? .55 : .95) * c.N; b.z += (0 - b.z) * 8 * dt; b.k = c.u / T; if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.ha, 24, 1.35, T, 0, { ma: true }); ke(A, "ngam"); } if (c.u < T * .78) b.ha = b.a = turn(b.ha, c.to, 7 * dt); di(b, b.ha, -2.4 * dt); Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: clamp(c.D + 8, 13, 26) }); if (c.u >= T) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.trungM = false; ke(A, "luot"); } return; }
        const v = 29; b.toc = v; di(b, b.ha, v * dt); b.len -= v * dt; if (!b.trungM && hyp(m.x - b.x, m.y - b.y) < 1.85 && m.z < 1.5) { const [x, y] = dir(b.ha); if (A.hurtCat(17, b.x - x, b.y - y, "lao")) b.trungM = true; if (b.st !== "luot") return; } if (b.len <= 0 || hyp(b.x, b.y) > RA - 1.6) { b.mk = null; b.fired = false; if (++b.n < b.pha) b.t = 0; else met(A, 1.35); }
      },
      vay(A, dt, c) { const b = A.b, T = .55 * c.N, n = 3 + 2 * b.pha, dot = b.pha > 1 ? 2 : 1; b.k = c.u / T; b.ha = b.a = turn(b.ha, c.to, 6 * dt); b.z = .5 * Math.sin(Math.PI * clamp(c.u / T)); if (c.u > T && b.n < dot) { b.t = T * .35; for (let i = 0; i < n; i++) ban(A, "vay", b.x, b.y, 1, b.a + (i - (n - 1) / 2 + (b.n ? .5 : 0)) * .23, 13, { r: .42 }); b.n++; ke(A, "vay"); } if (b.n >= dot && c.u > T * .95) nghi(A, .8); },
      quay(A, dt, c) { const b = A.b, T = .6 * c.N, n = 1 + b.pha; b.z += (0 - b.z) * 8 * dt; b.k = clamp(c.u / T); b.ha = b.a = b.ha + (4 + 6 * b.k) * dt; if (c.u > T + b.n * .62 * c.N && b.n < n) { b.n++; A.wave(b.x, b.y, 11, 20); ke(A, "quay"); } if (c.u > T + n * .62 * c.N + .3) met(A, 1); },
      mon(A, dt, c) {      // vũ môn: dựng cổng giữa hồ, phóng qua cổng rồi giáng xuống chỗ mèo
        const b = A.b, m = A.m, T0 = (b.n ? .75 : 1.15) * c.N, B = 1.45 * c.N, n = b.pha; if (!b.cong) { const a = ang(m.x, m.y); b.cong = { x: 0, y: 0, a, t: 0 }; b.lan = true; ke(A, "cong"); }
        if (c.u < T0) { b.k = c.u / T0; b.z = lerp(b.z, -2.4, 1 - Math.exp(-dt * 8)); const a = ang(m.x - b.cong.x, m.y - b.cong.y), [x, y] = dir(a), k = 1 - Math.exp(-dt * 5); b.cong.a = turn(b.cong.a, a, 3 * dt); b.x += (-x * 9 - b.x) * k; b.y += (-y * 9 - b.y) * k; b.ha = b.a = a; return; }
        if (!b.mk) { b.x0 = b.x; b.y0 = b.y; b.mk = dam(A, m.x, m.y, 4.3, B, 21, "dap", 12); b.lan = false; ke(A, "vot"); } const w = clamp((c.u - T0) / B); if (w < .55) { const k = 1 - Math.exp(-dt * 4), g = giu({ x: m.x, y: m.y }, 18); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; }
        const px = b.x, py = b.y, q = w < .5 ? [lerp(b.x0, b.cong.x, w * 2), lerp(b.y0, b.cong.y, w * 2)] : [lerp(b.cong.x, b.mk.x, w * 2 - 1), lerp(b.cong.y, b.mk.y, w * 2 - 1)]; b.x = q[0]; b.y = q[1]; b.z = 6.8 * vong4(w); if (hyp(b.x - px, b.y - py) > 1e-3) b.ha = b.a = turn(b.ha, ang(b.x - px, b.y - py), 8 * dt); if (w >= 1) { b.z = 0; b.mk = null; ke(A, "nen", { to: true }); if (++b.n < n) { b.t = 0; b.lan = true; } else met(A, 1.7); }
      }
    }
  };

  /* ================================================================ Chú Tễu */
  const roi = {
    ten: "Chú Tễu", hp: 3800, than: 1.35, day: 1.35, R: 5.8, co: 0,
    parts(A) { const b = A.b; return [{ x: b.x, y: b.y, z: b.z + 1.35, r: 1.1, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.4 : b.st === "nhin" && !b.mo ? 1.35 : 1, k: "roi" }]; },
    trung(A, dmg, o) { const b = A.b; if (b.st === "nhin" && b.mo) { ke(A, "chan", { d: o.k }); return false; } if (b.st === "xoay" && b.fired && o.loai !== "chuong") return dmg * .5; return dmg; },
    vao(A) { const b = A.b, w = clamp((A.mt - .8) / .9); b.z = -4.2 * (1 - w * (2 - w)); if (A.mt > .5 && !b.n) { b.n = 1; ke(A, "nhu"); } if (w >= 1 && !b.fired) { b.fired = true; ke(A, "chao"); } },
    chon: (A, D, p) => [["gay", 4], ["quatb", D > 4 ? 3 : 1.6], ["xoay", 2.4], ["phao", p > 1 ? 2.6 : 0], ["nhin", p > 1 ? 2.8 : 0], ["trong", p === 3 ? 2.8 : 0]],
    don: {
      nghi(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 7 * dt); if ((b.doi -= dt) <= 0 || b.doi == null) { b.doi = .8 + A.rnd() * .8; b.vong = A.rnd() < .5 ? 1 : -1; } const k = clamp((c.D - 5) / 2, -1, 1), v = (c.D > 9 ? 8.5 : 4.6) * dt; b.x += (c.tx * k - c.ty * b.vong * .7) * v; b.y += (c.ty * k + c.tx * b.vong * .7) * v; },
      gay(A, dt, c) {      // đánh gậy theo nhịp trống: nhịp đều nhau, nghe được thì phản được
        const b = A.b, n = 2 + b.pha, T = .54 * c.N; if (!b.fired) { b.k = 0; b.a = turn(b.a, c.to, 9 * dt); if (c.D > 3) di(b, b.a, 13 * dt); if (c.u > .35 && (c.D < 3.4 || c.u > 1)) { b.fired = true; b.t = 0; } return; }
        const cuoi = b.n === n - 1, T1 = cuoi ? T * 1.45 : T; b.k = c.u / T1; if (!b.mk) { b.mk = cuoi ? dam(A, b.x + c.tx * 2.4, b.y + c.ty * 2.4, 3.2, T1, 17, "dam") : quat(A, T1, 4.3, 1.1, 12); b.nang = cuoi; } if (c.u < T1 * .7) { b.a = turn(b.a, c.to, 8 * dt); if (c.D > 2.6) di(b, b.a, 5.5 * dt); } const [x, y] = dir(b.a); if (cuoi) { if (c.u < T1 * .7) { b.mk.x = b.x + x * 2.4; b.mk.y = b.y + y * 2.4; } } else Object.assign(b.mk, { x: b.x, y: b.y, a: b.a });
        if (c.u >= T1) { if (!cuoi) { b.mk.on = true; b.mk.L = b.mk.t + .13; } ke(A, "gay", { n: b.n, nang: cuoi }); b.mk = null; b.t = 0; b.vung = A.t; if (++b.n >= n) met(A, 1.35); }
      },
      quatb(A, dt, c) { const b = A.b, T = .55 * c.N, n = 1 + b.pha; b.k = c.u / T; b.a = turn(b.a, c.to, 7 * dt); if (c.u >= T && !b.fired) { b.fired = true; for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * .55; ban(A, "quat", b.x, b.y, 1.05, b.a + s, 17, { L: 3, r: .7, ve: .62 + .05 * i, dmg: 11, lech: s }); } ke(A, "nem"); } if (c.u > T + 1.5 || (c.u > T + .5 && !A.p.some(p => p.kieu === "quat"))) nghi(A, .7); },
      xoay(A, dt, c) {      // xoay tít đuổi theo mèo: nhảy qua hoặc chạy; xoay xong thì chóng mặt
        const b = A.b, m = A.m, T = .7 * c.N, S = 2.6; b.k = c.u / T; if (!b.mk) { b.mk = quanh(A, 2.5, T); ke(A, "ngam"); } b.mk.x = b.x; b.mk.y = b.y; if (c.u < T) { b.a = turn(b.a, c.to, 6 * dt); return; } if (!b.fired) { b.fired = true; b.vx = c.tx * 6; b.vy = c.ty * 6; ke(A, "xoay"); } const v = 6.2 + .5 * b.pha, k = 2 * dt; b.vx += (c.tx * v - b.vx) * k; b.vy += (c.ty * v - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += 17 * dt; if (c.D < 2.4 && m.z < 1.8 && A.hurtCat(13, b.x, b.y, "xoay")) { b.vx = -c.tx * 11; b.vy = -c.ty * 11; } if (b.st !== "xoay") return; if (c.u > T + S) { b.mk.L = 0; ke(A, "chong"); met(A, 2.1); }
      },
      phao(A, dt, c) {      // ném dây pháo: nổ lần lượt thành vòng quanh mèo rồi nổ giữa, hoặc thành một đường rượt theo
        const b = A.b, m = A.m, T = .6 * c.N; b.k = c.u / T; b.a = turn(b.a, c.to, 6 * dt); if (c.u >= T && !b.fired) { b.fired = true; ke(A, "phao"); const a0 = A.rnd() * TAU, n = 9; if (b.pha < 3 || A.rnd() < .5) { for (let i = 0; i <= n; i++) { const a = a0 + i * TAU / n, r = i < n ? 4.4 : 0; dam(A, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, i < n ? 1.75 : 2.6, (i < n ? .85 + i * .08 : 1.75) * c.N, 12, "phao"); } } else for (let d = -.5; d < 1; d++) for (let i = 1; i < 8; i++) { const [x, y] = dir(b.a + d * .5); dam(A, b.x + x * i * 2.5, b.y + y * i * 2.5, 1.75, (.7 + i * .10) * c.N, 12, "phao"); } } if (c.u > T + 1.9) nghi(A, .7);
      },
      nhin(A, dt, c) {      // một hai ba, chú Tễu nhìn: quay lưng hát rồi ngoảnh lại; đang nhìn mà mèo còn cử động thì ăn đòn
        const b = A.b, m = A.m, n = b.pha, T = (1.75 - .28 * b.n) * Math.max(.85, c.N), G = .42, S = 1.0; if (!b.mo) { b.k = clamp(c.u / T); b.a = turn(b.a, c.to + Math.PI, 11 * dt); if (!b.fired) { b.fired = true; if (!b.n) b.loi = 0; ke(A, "hat", { n: b.n, T }); } if (c.u >= T) { b.mo = true; b.t = 0; b.batT = false; ke(A, "nhin"); } return; }
        b.a = turn(b.a, c.to, 22 * dt); if (c.u > G && c.u < G + S && !b.batT && m.iv <= 0 && m.st !== "dau" && (m.spd > 2.6 || m.z > .25 || m.st === "cao" || m.st === "ban" || m.st === "ne" || m.st === "bo")) { b.batT = true; b.loi++; ke(A, "bat", { mx: m.x, my: m.y }); A.hurtCat(15, b.x, b.y, "nhin"); if (A.mode !== "danh") return; }
        if (c.u > G + S) { b.mo = false; b.fired = false; b.t = 0; if (++b.n >= n) { if (!b.loi) { A.dem.im = (A.dem.im || 0) + 1; A.score += 1200; A.themNo(14); b.the += 30; ke(A, "khen"); A.set("loang", 2.6); } else met(A, .8); } }
      },
      trong(A, dt, c) { const b = A.b, NHIP = [0, .72, 1.44, 1.82, 2.55], T = .8 * c.N; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 4 * dt); if (!b.fired) { b.fired = true; ke(A, "trong0"); } if (b.n < NHIP.length && c.u > T + NHIP[b.n] * c.N) { A.wave(b.x, b.y, 11, 21); ke(A, "trong", { n: b.n }); b.vung = A.t; b.n++; } if (c.u > T + 3.1 * c.N) met(A, 1.3); }
    }
  };

  /* ================================================================ Kim Quy */
  const LAN = { lan: 1 };
  const rua = {
    ten: "Kim Quy", hp: 4600, than: 1.5, day: 2.5, R: 8.4, co: 2,
    parts(A) { const b = A.b, [x, y] = dir(b.a); if (b.st === "lat") return [{ x: b.x, y: b.y, z: 1.5, r: 2.0, m: 1.75, k: "bung" }]; const P = [{ x: b.x, y: b.y, z: b.z + 1.5, r: 2.15, m: b.st === "choang" ? 1.5 : .9, k: "mai" }]; if (!LAN[b.st]) P.push({ x: b.x + x * 2.7, y: b.y + y * 2.7, z: b.z + 1.35, r: .8, m: b.st === "choang" || b.st === "met" ? 1.7 : 1.3, k: "dau" }); return P; },
    trung(A, dmg, o) { const b = A.b; if (b.st !== "lan") return dmg; if (o.loai === "chuong" || o.k === "bo" || o.k === "bodat" || o.k === "phandon") { rua.lat(A); return dmg * 1.3; } ke(A, "chan", { d: o.k }); return false; },
    lat(A) { const b = A.b; for (const h of A.h) if (h.by) h.L = 0; b.mk = null; A.dem.lat = (A.dem.lat || 0) + 1; A.score += 800; A.themNo(10); A.set("lat", 4.2); ke(A, "lat"); },
    biPhan(A) { if (A.b.st === "lan") rua.lat(A); },
    vao(A) { const b = A.b, w = clamp((A.mt - .3) / 1.6); b.z = -6 * (1 - w) ** 1.6; b.y = 6.5; if (!b.n) { b.n = 1; ke(A, "nhu"); } if (A.mt > 2 && !b.fired) { b.fired = true; ke(A, "guom0"); } },
    chon: (A, D, p) => [["chem", 3.6], ["quet", D < 8.5 ? 3.2 : .6], ["giam", D < 7 ? 2.4 : 1], ["lan", 3], ["mua", p > 1 ? 2.8 : 0], ["tran", p === 3 ? 3.2 : 0]],
    don: {
      nghi(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 1.9 * dt); if (c.D > 5.5) { di(b, b.a, 3.6 * dt); b.wf += 3.6 * dt; } },
      chem(A, dt, c) { const b = A.b, T = (b.n ? .6 : 1.0) * c.N; b.k = c.u / T; if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 18, 1.05, T, 18, { src: "vuot" }); ke(A, "ngam"); } if (!b.fired) { if (c.u < T * .76) b.a = turn(b.a, c.to, 3.6 * dt); const [x, y] = dir(b.a); Object.assign(b.mk, { x: b.x + x * 2, y: b.y + y * 2, a: b.a }); if (c.u >= T) { b.fired = true; ke(A, "chem", { r: 18 }); } } else if (c.u > T + .32) { b.mk = null; b.fired = false; b.t = 0; if (++b.n >= b.pha) met(A, 1.25); } },
      quet(A, dt, c) { const b = A.b, T = (b.n ? .62 : .9) * c.N; b.k = c.u / T; if (!b.mk) { b.s = b.n ? -b.s : A.rnd() < .5 ? 1 : -1; b.mk = quat(A, T, 9, 1.35, 17, { cao: 1.2, src: "quet" }); } if (!b.fired) { if (c.u < T * .7) b.a = turn(b.a, c.to, 2.4 * dt); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u >= T) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .2; ke(A, "quet", { s: b.s }); } } else if (c.u > T + .45) { b.mk = null; b.fired = false; b.t = 0; if (++b.n >= Math.min(2, b.pha)) met(A, 1.1); } },
      giam(A, dt, c) { const b = A.b, T = (b.n ? .55 : .85) * c.N; b.k = c.u / T; if (!b.mk) b.mk = dam(A, b.x, b.y, 4.6, T, 15, "dam", 11); if (c.u < T * .6) b.a = turn(b.a, c.to, 1.6 * dt); if (c.u >= T) { b.mk = null; b.t = 0; ke(A, "giam"); if (++b.n >= b.pha) met(A, 1.1); } },
      lan(A, dt, c) {      // thu mình vào mai rồi lăn, dội lại ở bờ hồ
        const b = A.b, m = A.m, T = (b.n ? .48 : .95) * c.N, n = 2 + b.pha; b.k = c.u / T; if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.ha, 24, 2, T, 0, { ma: true }); ke(A, b.n ? "doi" : "thu"); } if (c.u < T * .8) b.ha = turn(b.ha, c.to, 9 * dt); const [x, y] = dir(b.ha); let r = 4; while (r < 40 && hyp(b.x + x * r, b.y + y * r) < 17.8) r += .5; Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r }); b.xoay = (b.xoay || 0) + (6 + 14 * b.k) * dt; if (c.u >= T) { b.fired = true; b.len = r; b.mk.L = 0; b.trungM = false; ke(A, "lan"); } return; }
        const v = 25; di(b, b.ha, v * dt); b.xoay += 22 * dt; b.len -= v * dt; if (!b.trungM && hyp(m.x - b.x, m.y - b.y) < 2.75 && m.z < 2.5) { if (A.hurtCat(16, b.x, b.y, "lao")) b.trungM = true; if (b.st !== "lan") return; } if (b.len <= 0) { b.mk = null; b.fired = false; b.t = 0; ke(A, "cham"); if (++b.n >= n) { b.a = b.ha; met(A, 1.2); } }
      },
      lat(A, dt, c) { const b = A.b; b.z = 0; if (c.u > b.T) { ke(A, "day"); nghi(A, .3); } },
      mua(A, dt, c) {      // gươm rơi cắm quanh mèo, rồi từng lưỡi bật lên lao tới
        const b = A.b, T = .7 * c.N, n = 3 + 2 * b.pha; b.k = c.u / T; b.a = turn(b.a, c.to, 1.6 * dt); if (!b.fired) { b.fired = true; ke(A, "goi"); } if (c.u > T + b.n * .15 && b.n < n) { const m = A.m, a = b.n * 2.4 + (b.goc ??= A.rnd() * TAU), h = dam(A, m.x + Math.cos(a) * 5.4, m.y + Math.sin(a) * 5.4, 1.5, .9 * c.N, 12, "guom", 0, 3); A.kiem.push({ x: h.x, y: h.y, a: 0, t: 0, roi: h.T, T: h.T + (n - b.n) * .15 + .5 + b.n * .26 * c.N, b: .7 * c.N }); b.n++; } if (c.u > T + n * .15 + .5 && !A.kiem.length) nghi(A, .8);
      },
      tran(A, dt, c) { const b = A.b, m = A.m, T = .6 * c.N, n = 8; b.k = c.u / T; b.a = turn(b.a, c.to, 1.6 * dt); if (c.u >= T && !b.fired) { b.fired = true; ke(A, "goi"); const g = giu({ x: m.x, y: m.y }, 12), a0 = A.rnd() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU * 3 / n; A.kiem.push({ x: g.x + Math.cos(a) * 8, y: g.y + Math.sin(a) * 8, a: 0, t: 0, roi: .35, T: 1.0 * c.N + i * .3 * c.N, b: .85 * c.N, bay: true }); } } if (c.u > T + 1 && !A.kiem.length) met(A, 1.4); }
    }
  };
  /** gươm của Kim Quy: rơi hoặc hiện ra, chờ tới lượt, ngắm mèo rồi lao đi. Chạy độc lập với đòn đang đánh. */
  function stepKiem(A, dt) {
    if (!A.kiem.length) return; const m = A.m; for (const g of A.kiem) { g.t += dt; if (g.t < g.roi) { g.a = ang(m.x - g.x, m.y - g.y); continue; } if (g.di) { const [x, y] = dir(g.a); g.x += x * 52 * dt; g.y += y * 52 * dt; continue; } if (g.t > g.T - g.b && !g.h) g.h = duong(A, g.x, g.y, g.a, 20, .6, g.b, 12, { src: "guom" }); if (g.t < g.T - .2) { g.a = turn(g.a, ang(m.x - g.x, m.y - g.y), 8 * dt); if (g.h) g.h.a = g.a; } if (g.t >= g.T) { g.di = true; g.t0 = g.t; } }
    A.kiem = A.kiem.filter(g => !g.di || g.t < g.t0 + .4);
  }

  /* ================================================================ Dạ Điệp */
  const buom = {
    ten: "Dạ Điệp", hp: 4100, dau: { de: 1.2, thuong: 1.6, kho: 1.2 }, voi: .85, ben: 1.4, than: 0, day: 0, R: 6.6, co: 1, bay: 2.9,
    parts(A) { const b = A.b; if (A.ao.length) return A.ao.map((o, i) => ({ x: o.x, y: o.y, z: o.z, r: 1.05, m: 1.2, k: "ao", i })); return [{ x: b.x, y: b.y, z: b.z, r: 1.25, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.45 : 1.1, k: "buom" }]; },
    focus(A) { const b = A.b; return A.ao.length && !b.lao ? { x: b.cx, y: b.cy, z: 1.8 } : { x: b.x, y: b.y, z: b.z }; },
    trung(A, dmg, o, x, y) {
      const b = A.b; if (!A.ao.length) { if (b.st === "nghi" && o.vuot && doc(A)) { A.set("rac"); } return dmg; }      // bị cào dồn: vụt lên cao, rắc phấn xuống đầu mèo
      let i = -1, d = 9; A.ao.forEach((q, j) => { const e = hyp(q.x - x, q.y - y); if (e < d) { d = e; i = j; } }); const q = A.ao[i]; if (!q) return false;
      if (q.that) { A.ao = []; for (const h of A.h) if (h.by) h.L = 0; Object.assign(b, { x: q.x, y: q.y, z: q.z }); b.the += 45; A.dem.that = (A.dem.that || 0) + 1; A.score += 1000; A.themNo(10); ke(A, "that"); A.set("loang", 2.6); return dmg * 1.6; }
      A.ao.splice(i, 1); if (q.h) q.h.L = 0; ke(A, "gia", { x: q.x, y: q.y, z: q.z }); buom.bui(A, q.x, q.y, 1.9, .75, 4); return false;
    },
    bui(A, x, y, r, T, L) { const g = giu({ x, y }, RA); A.h.push({ id: ++A.id, k: "bui", x: g.x, y: g.y, r, t: 0, T, L: T + L, dmg: 8 }); },
    vao(A) { const b = A.b, w = clamp(A.mt / 2.1), a = 1.2 + w * 4.4, r = lerp(13, 0, w); const x = Math.cos(a) * r, y = 6 + Math.sin(a) * r * .7; b.ha = b.a = w < .9 ? ang(x - b.x, y - b.y) || 0 : turn(b.a, 0, .12); b.x = x; b.y = y; b.z = lerp(9, 2.6, w); if (A.mt > 2 && !b.fired) { b.fired = true; ke(A, "xoe"); } },
    chon: (A, D, p) => [["lao", 3.6], ["rac", A.h.filter(h => h.k === "bui").length > 4 ? 0 : 2.6], ["gio", 2.8], ["ao", p > 1 ? 3 : 0], ["xoan", p === 3 ? 3.4 : 0]],
    don: {
      nghi(A, dt, c) { const b = A.b; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.vong = A.rnd() < .5 ? 1 : -1; } b.th += b.vong * .85 * dt; const R = 8.5 + 2.5 * Math.sin(A.t * 1.3); A.fly(Math.cos(b.th + b.vong * .4) * R, Math.sin(b.th + b.vong * .4) * R, 2.7 + .8 * Math.sin(A.t * 2.1), 7.5, 4, dt); if (c.D < 8) b.a = turn(b.a, c.to, 1); },
      lao(A, dt, c) {      // sà xuống theo đường thẳng, xong thì đậu lại thở
        const b = A.b, m = A.m, T = (b.n ? .6 : .95) * c.N; b.k = c.u / T; if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.ha, 22, 1.5, T, 0, { ma: true }); ke(A, "ngam"); } if (c.u < T * .78) b.ha = b.a = turn(b.ha, c.to, 8 * dt); di(b, b.ha, -2.6 * dt); b.z += (2.2 - b.z) * 4 * dt; Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: clamp(c.D + 7, 12, 24) }); if (c.u >= T) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.trungM = false; ke(A, "lao"); } return; }
        const v = 30; di(b, b.ha, v * dt); b.len -= v * dt; b.z += (1.05 - b.z) * 11 * dt; if (!b.trungM && hyp(m.x - b.x, m.y - b.y, m.z + .6 - b.z) < 1.8) { const [x, y] = dir(b.ha); if (A.hurtCat(16, b.x - x, b.y - y, "lao")) b.trungM = true; if (b.st !== "lao") return; } if (b.len <= 0 || hyp(b.x, b.y) > RA) { b.mk = null; b.fired = false; if (++b.n < b.pha) b.t = 0; else met(A, 1.9); }
      },
      rac(A, dt, c) { const b = A.b, n = 2 + b.pha; b.k = clamp(c.u / .5); const a = c.to; A.fly(A.m.x, A.m.y, 3.6, 9, 3.4, dt); if (c.u > .45 + b.n * .36 && b.n < n) { const [x, y] = b.n ? tam(A, 5) : [A.m.x, A.m.y]; buom.bui(A, x, y, 2.4, 1.05 * c.N, 6); ke(A, "rac", { tx: x, ty: y }); b.n++; } if (c.u > .45 + n * .36 + .5) nghi(A, .7); },
      gio(A, dt, c) {      // quạt gió đẩy mèo ra, kèm từng loạt lưỡi gió có khe hở
        const b = A.b, m = A.m, T = .65 * c.N, n = 2 + b.pha; b.k = c.u / T; b.ha = b.a = turn(b.a, c.to, 4 * dt); b.z += (2.2 - b.z) * 4 * dt; if (c.D > 9) di(b, c.to, 6 * dt); if (c.u < T) return; if (c.D < 14 && m.st !== "ne") { m.x += c.tx * 3.4 * dt; m.y += c.ty * 3.4 * dt; giu(m, RA); } if (c.u > T + b.n * .55 && b.n < n) { const le = b.n % 2; for (let i = 0; i < 5 + le; i++) ban(A, "gio", b.x, b.y, 1.05, b.a + (i - (4 + le) / 2) * .30, 13.5, { r: .5, L: 2.2, dmg: 9 }); b.n++; ke(A, "gio"); } if (c.u > T + n * .55 + .3) met(A, 1.3);
      },
      ao(A, dt, c) {      // bốn cái bóng bay vòng, chỉ một con có đèn; để lâu quá thì cả đàn lao vào
        const b = A.b, m = A.m, S = 4.6; if (!b.fired) { b.fired = true; const g = giu({ x: lerp(m.x, 0, .3) + c.tx * -5.5, y: lerp(m.y, 0, .3) + c.ty * -5.5 }, 13); b.cx = g.x; b.cy = g.y; const k = Math.floor(A.rnd() * 4); A.ao = Array.from({ length: 4 }, (_, i) => ({ x: b.x, y: b.y, z: b.z, a: b.a, i, that: i === k, th: i * TAU / 4 })); b.lao = false; ke(A, "ao"); }
        if (!A.ao.length) return; if (c.u < S) { for (const o of A.ao) { o.th += (1.0 + .5 * Math.sin(c.u * 1.7)) * dt; const R = 3.6 + .5 * Math.sin(c.u * 2 + o.i), x = b.cx + Math.cos(o.th) * R, y = b.cy + Math.sin(o.th) * R, k = 1 - Math.exp(-dt * 5); o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.z += (1.7 + .4 * Math.sin(c.u * 3 + o.i * 2) - o.z) * k; o.a = turn(o.a, ang(m.x - o.x, m.y - o.y), 5 * dt); } }
        else { if (!b.lao) { b.lao = true; let j = 0; for (const o of [...A.ao].sort((p, q) => p.that - q.that)) { o.T = S + (.85 + .42 * j++) * c.N; o.h = duong(A, o.x, o.y, o.a, 15, 1.05, o.T - c.u, 12, { src: "vuot" }); } ke(A, "aolao"); } for (const o of A.ao) { if (c.u < o.T) { o.z += (1.2 - o.z) * 5 * dt; if (c.u < o.T - .22) o.a = turn(o.a, ang(m.x - o.x, m.y - o.y), 7 * dt); Object.assign(o.h, { x: o.x, y: o.y, a: o.a }); } else { if (!o.di) { o.di = true; ke(A, "ao1", { x: o.x, y: o.y, a: o.a }); } di(o, o.a, 66 * dt); if (c.u > o.T + .23) o.xong = true; } } }
        const that = A.ao.find(o => o.that); if (that) { giu(that, RA); Object.assign(b, { x: that.x, y: that.y, z: that.z, a: that.a, ha: that.a }); } A.ao = A.ao.filter(o => !o.xong); if (!A.ao.length || !that) { A.ao = []; met(A, 1.6); }
      },
      xoan(A, dt, c) { const b = A.b, T = .9 * c.N, S = 3.8; b.k = c.u / T; const k = 1 - Math.exp(-dt * 3); b.x += (0 - b.x) * k; b.y += (0 - b.y) * k; b.z += (2.6 - b.z) * k; if (!b.fired) { b.fired = true; b.goc = A.rnd() * TAU; b.vong = A.rnd() < .5 ? 1 : -1; ke(A, "xoan0"); } if (c.u < T) { b.a = turn(b.a, c.to, 3 * dt); return; } b.a += b.vong * 2.2 * dt; if (c.u > T + b.n * .24 && c.u < T + S) { for (let i = 0; i < 3; i++) ban(A, "dom", b.x, b.y, 1, b.goc + b.vong * b.n * .33 + i * TAU / 3, 7.4, { r: .42, L: 2.9, dmg: 9 }); b.n++; ke(A, "xoan"); } if (c.u > T + S + .5) met(A, 2); }
    }
  };

  /* ================================================================ Ngựa canh giờ Ngọ */
  const PHI = { phi: 1, vong: 1, keo: 1 };      // những đòn đang phóng nước đại: chặn được đầu thì ngựa đứng lại
  /** vệt nắng trưa ngựa kéo lại sau lưng: giẫm vào thì bỏng; nhảy, né hoặc bổ nhào cho tắt đều qua được. dai: số giây còn nóng */
  const vetNang = (A, x, y, a, r, dai, w = .7, T = .35) => { const h = { id: ++A.id, k: "nang", x, y, a, r, w, t: 0, T, L: T + dai, dmg: 7 }; A.h.push(h); return h; };
  const ngua = {
    ten: "Ngựa", hp: 4300, dau: { thuong: 1.15 }, than: 1.55, day: 1.55, R: 8.2, co: 2,
    parts(A) { const b = A.b, [x, y] = dir(b.a), m = b.st === "ghim" ? 1.7 : b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.4 : 1; return [{ x: b.x - x * .3, y: b.y - y * .3, z: b.z + 1.45, r: 1.35, m, k: "than" }, { x: b.x + x * 1.6, y: b.y + y * 1.6, z: b.z + 2.0, r: .75, m: m * 1.1, k: "dau" }]; },
    /** ghìm được cương: chưởng, bổ nhào hoặc phản đòn đúng lúc nó đang phi. Ngựa khựng lại, mọi vệt nắng tắt, và đây là lúc duy nhất nó đứng yên */
    ghim(A) { const b = A.b; for (const h of A.h) if (h.by || h.k === "nang") h.L = Math.min(h.L ?? 1e9, h.k === "nang" ? h.t + .6 : 0); b.the += 25; A.dem.dung = (A.dem.dung || 0) + 1; A.score += 800; A.themNo(10); A.set("ghim", 3.4); b.z = 0; ke(A, "ghim"); },
    trung(A, dmg, o) { const b = A.b; if (PHI[b.st] && b.fired && (o.loai === "chuong" || o.k === "bo" || o.k === "bodat")) { ngua.ghim(A); return dmg * 1.4; } return dmg; },
    biPhan(A) { if (PHI[A.b.st]) ngua.ghim(A); },
    vao(A) { const b = A.b, w = clamp(A.mt / 1.95), a = lerp(3.0, -Math.PI / 2, w), r = lerp(14, 1.5, w ** 1.4), x = Math.cos(a) * r, y = 8 + Math.sin(a) * r * .8; if (w < 1) { b.ha = b.a = ang(x - b.x, y - b.y) || 0; } else b.ha = b.a = turn(b.a, 0, .16); b.x = x; b.y = y; b.z = 0; if (w >= 1 && !b.fired) { b.fired = true; ke(A, "hi"); } },
    chon: (A, D, p) => [["phi", 4], ["vong", 2.6], ["da", D < 6.5 ? 3.4 : .4], ["giam", 2.6], ["trua", p > 1 ? 2.6 : 0], ["keo", p === 3 ? 3.6 : 0]],
    don: {
      nghi(A, dt, c) {      // không dừng chân được: chạy nước kiệu vòng quanh mèo, lúc khép vào lúc giãn ra
        const b = A.b, m = A.m; b.z = 0; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y - m.y, b.x - m.x); b.vong = A.rnd() < .5 ? 1 : -1; } const R = 6.6 + 1.6 * Math.sin(A.t * 1.7), v = 11; b.th += b.vong * 1.25 * dt; const g = giu({ x: m.x + Math.cos(b.th + b.vong * .5) * R, y: m.y + Math.sin(b.th + b.vong * .5) * R }, 17.5); b.ha = b.a = turn(b.a, ang(g.x - b.x, g.y - b.y), 4.2 * dt); di(b, b.a, v * dt); b.toc = v;
      },
      phi(A, dt, c) {      // cào nước lấy đà rồi phi thẳng, để lại vệt nắng; mỗi giai đoạn thêm một lượt, lượt sau quay đầu nhanh hơn
        const b = A.b, m = A.m, T = (b.n ? .56 : 1.0) * c.N, n = 1 + b.pha; b.z = 0; b.k = c.u / T;
        if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 26, 1.25, T, 0, { ma: true }); ke(A, "ngam"); } if (c.u < T * .78) b.ha = b.a = turn(b.a, c.to, 7.5 * dt); if (b.k > .35) di(b, b.a, -1.6 * dt); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a, r: clamp(c.D + 9, 14, 28) }); if (c.u >= T) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.trungM = false; b.vet = vetNang(A, b.x, b.y, b.a, .1, 2.6 + .5 * b.pha); ke(A, "phi"); } return; }
        const v = 30; b.toc = v; di(b, b.a, v * dt); b.len -= v * dt; if (b.vet) { b.vet.r = hyp(b.x - b.vet.x, b.y - b.vet.y); b.vet.t = Math.min(b.vet.t, .1); } if (ngua.dung(A, c, 17)) return; if (b.len <= 0 || hyp(b.x, b.y) > RA - 2.4) { b.mk = b.vet = null; b.fired = false; b.t = 0; ke(A, "quay"); if (++b.n >= n) met(A, 1.35); }
      },
      vong(A, dt, c) {      // chạy một vòng vây mèo lại bằng nắng, rồi nhảy vào giữa vòng giậm xuống
        const b = A.b, m = A.m, T0 = .55 * c.N, S = 1.25 * c.N, T1 = .52 * c.N, R = 5.4; b.k = clamp(c.u / T0);
        if (!b.mk) { const g = giu({ x: m.x + m.vx * .25, y: m.y + m.vy * .25 }, 12.5); b.cx = g.x; b.cy = g.y; b.th = Math.atan2(b.y - g.y, b.x - g.x); b.vong = A.rnd() < .5 ? 1 : -1; b.mk = dam(A, g.x, g.y, 4.3, T0 + S + T1, 16, "dam", b.pha > 1 ? 9 : 0); ke(A, "ngam"); }
        if (c.u < T0) { const x = b.cx + Math.cos(b.th) * R, y = b.cy + Math.sin(b.th) * R, k = 1 - Math.exp(-dt * 7); if (hyp(x - b.x, y - b.y) > .4) b.ha = b.a = turn(b.a, ang(x - b.x, y - b.y), 12 * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; return; }
        if (c.u < T0 + S) { if (!b.fired) { b.fired = true; b.trungM = false; b.doan = 0; b.th0 = b.th; ke(A, "phi"); } const w = (c.u - T0) / S; b.th = b.th0 + b.vong * TAU * 1.02 * w; const x = b.cx + Math.cos(b.th) * R, y = b.cy + Math.sin(b.th) * R; b.ha = b.a = ang(-Math.sin(b.th) * b.vong, Math.cos(b.th) * b.vong); b.x = x; b.y = y; b.toc = 27; const n = 10; if (w * n >= b.doan && b.doan < n) { const p = b.th0 + b.vong * TAU * b.doan / n, q = p + b.vong * TAU / n, X = b.cx + Math.cos(p) * R, Y = b.cy + Math.sin(p) * R, U = b.cx + Math.cos(q) * R, V = b.cy + Math.sin(q) * R; vetNang(A, X, Y, ang(U - X, V - Y), hyp(U - X, V - Y), T1 + 1.3 + (1 - w) * S, .6, .16); b.doan++; } ngua.dung(A, c, 13); return; }
        const w = clamp((c.u - T0 - S) / T1); if (!b.nhay) { b.nhay = true; b.fired = false; b.x0 = b.x; b.y0 = b.y; ke(A, "nhay"); } b.x = lerp(b.x0, b.cx, w); b.y = lerp(b.y0, b.cy, w); b.ha = b.a = turn(b.a, ang(b.cx - b.x0, b.cy - b.y0), 14 * dt); b.z = 3.4 * vong4(w); if (w >= 1) { b.z = 0; b.mk = null; ke(A, "nen"); met(A, 1.3); }
      },
      da(A, dt, c) {      // quay mông lại rồi tung hai vó sau: đứng sau lưng ngựa là chỗ nguy hiểm nhất
        const b = A.b, T = (b.n ? .5 : .8) * c.N, n = Math.min(3, 1 + b.pha); b.z = 0; b.k = c.u / T;
        if (!b.fired) { const g = c.to + Math.PI; if (c.u < T * .72) { b.ha = b.a = turn(b.a, g, 9 * dt); if (c.D > 3.4) di(b, c.to, 9 * dt); } if (!b.mk) { b.mk = quat(A, T, 5.6, .85, 15, { src: "quet", cao: 1.9 }); ke(A, "ngam"); } Object.assign(b.mk, { x: b.x, y: b.y, a: b.a + Math.PI }); if (c.u >= T) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .16; ke(A, "da"); } }
        else if (c.u > T + .34) { b.mk = null; b.fired = false; b.t = 0; if (++b.n >= n) met(A, 1); }
      },
      giam(A, dt, c) {      // áp sát, chồm hai chân sau rồi giậm xuống; từ giai đoạn hai mặt nước nứt ra thành những đường nắng
        const b = A.b, m = A.m, T = (b.n ? .66 : .9) * c.N; if (!b.toi) { b.z = 0; b.k = 0; b.ha = b.a = turn(b.a, c.to, 9 * dt); if (c.D > 3.6) di(b, b.a, 15 * dt); if (c.D < 4 || c.u > .9) { b.toi = true; b.t = 0; } return; }
        b.k = c.u / T; if (!b.mk) { b.mk = dam(A, b.x + c.tx * 2.3, b.y + c.ty * 2.3, 3.5, T, 16, "dam", 10); ke(A, "chom"); } if (c.u < T * .62) { b.ha = b.a = turn(b.a, c.to, 6 * dt); if (c.D > 3) di(b, b.a, 5 * dt); const [x, y] = dir(b.a), g = giu({ x: b.x + x * 2.3, y: b.y + y * 2.3 }, RA); b.mk.x = g.x; b.mk.y = g.y; }
        if (c.u >= T) { const x = b.mk.x, y = b.mk.y, a0 = b.a, s = b.pha > 1 ? 1 + 2 * (b.pha - 1) : 0; b.mk = null; b.t = 0; ke(A, "giam", { x, y }); for (let i = 0; i < s; i++) vetNang(A, x, y, a0 + (i - (s - 1) / 2) * .62, 9, 1.7, .55, .5); if (++b.n >= b.pha) met(A, 1.2); }
      },
      trua(A, dt, c) {      // chạy dọc bờ hồ, hí lên cho nắng đứng bóng rơi xuống từng cột
        const b = A.b, T = .7 * c.N, n = 5 + 2 * b.pha, R = 15.5; b.z = 0; b.k = clamp(c.u / T); if (!b.fired) { b.fired = true; b.th = Math.atan2(b.y, b.x); b.vong = A.rnd() < .5 ? 1 : -1; ke(A, "goi"); }
        const x = Math.cos(b.th + b.vong * .3) * R, y = Math.sin(b.th + b.vong * .3) * R; b.th += b.vong * .85 * dt; b.ha = b.a = turn(b.a, ang(x - b.x, y - b.y), 6 * dt); di(b, b.a, 14.5 * dt); b.toc = 14.5; if (c.u > T + b.n * .28 && b.n < n) { const [X, Y] = b.n % 3 ? tam(A, 6) : tam(A, 0, .5); dam(A, X, Y, 1.95, 1.0 * c.N, 13, "trua", 0, 99); b.n++; } if (c.u > T + n * .28 + 1) nghi(A, .5);
      },
      keo(A, dt, c) {      // giai đoạn ba: kéo luôn quả cầu nắng chạy xuyên hồ. Quả cầu lăn sau lưng ngựa, vệt nắng rộng gấp đôi
        const b = A.b, m = A.m, T = (b.n ? .8 : 1.3) * c.N, n = 3; b.z = 0; b.k = c.u / T;
        if (!b.fired) { const G = giu({ x: b.x, y: b.y }, 15); if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 34, 2.3, T, 0, { ma: true }); ke(A, b.n ? "ngam" : "keo"); if (!b.mat) b.mat = { x: b.x, y: b.y, s: 0 }; } if (c.u < T * .8) b.ha = b.a = turn(b.a, c.to, 6 * dt); b.x = G.x; b.y = G.y; b.mat.s = Math.min(1, b.mat.s + dt / .8); const [x, y] = dir(b.a), k = 1 - Math.exp(-dt * 7); b.mat.x += (b.x - x * 3.4 - b.mat.x) * k; b.mat.y += (b.y - y * 3.4 - b.mat.y) * k; let r = 6; while (r < 42 && hyp(b.x + x * r, b.y + y * r) < RA - 3) r += .5; Object.assign(b.mk, { x: b.x, y: b.y, a: b.a, r }); if (c.u >= T) { b.fired = true; b.len = r; b.mk.L = 0; b.trungM = false; b.vet = vetNang(A, b.mat.x, b.mat.y, b.a, .1, 3.2, 1.5); ke(A, "phi", { to: true }); } return; }
        const v = 25, [x, y] = dir(b.a); b.toc = v; di(b, b.a, v * dt); b.len -= v * dt; b.mat.x = b.x - x * 3.8; b.mat.y = b.y - y * 3.8; if (b.vet) { b.vet.r = Math.max(.1, hyp(b.mat.x - b.vet.x, b.mat.y - b.vet.y)); b.vet.t = Math.min(b.vet.t, .1); } if (ngua.dung(A, c, 17)) return; if (!b.trungM && hyp(m.x - b.mat.x, m.y - b.mat.y) < 2.3 && m.z < 3.4 && A.hurtCat(18, b.mat.x, b.mat.y, "mat")) b.trungM = true; if (A.mode !== "danh") return; if (b.len <= 0) { b.mk = b.vet = null; b.fired = false; b.t = 0; ke(A, "quay"); if (++b.n >= n) { ke(A, "tatnang", { x: b.mat.x, y: b.mat.y, z: 1.8 }); met(A, 1.9); } }
      },
      ghim(A, dt, c) { const b = A.b; b.z = 0; const q = Math.exp(-dt * 5); b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt; if (c.u > b.T) { ke(A, "chaylai"); nghi(A, .3); } }
    },
    /** ngựa đang phi có húc trúng mèo không; trả về true nếu bị phản đòn, đòn đang đánh coi như bỏ */
    dung(A, c, dmg) { const b = A.b, m = A.m, st = b.st; if (b.trungM || hyp(m.x - b.x, m.y - b.y) > 1.9 || m.z > 1.9) return false; const [x, y] = dir(b.a); if (A.hurtCat(dmg, b.x - x, b.y - y, "lao")) b.trungM = true; return b.st !== st; }
  };

  const DS = { coc, ly, roi, rua, buom, ngua };
  for (const id in DS) { const D = DS[id]; D.id = id; if (!D.focus) D.focus = A => ({ x: A.b.x, y: A.b.y, z: A.b.z + D.than }); }

  function dau(A) { const m = A.m, b = A.b; m.y = -5; Object.assign(b, { x: 0, y: 6.5, z: A.D.bay || 0, a: 0, ha: 0, vx: 0, vy: 0, vz: 0, doi: 0, vong: 1, toc: 0, xoay: 0 }); A.kiem = []; A.ao = []; }
  /** dọn những gì đòn đang dở để lại, khi choáng, bị phản đòn, dính tuyệt chiêu hoặc hết trận */
  function xoa(A) { const b = A.b; b.mk = null; b.luoi = 0; b.lan = false; b.cong = null; b.mo = false; b.lao = false; b.xoay = 0; b.fired = false; b.n = 0; b.goc = undefined; b.mat = b.vet = null; b.nhay = b.toi = false; A.kiem = []; A.ao = []; if (A.D.bay) b.ha = b.a; }
  /** gọi mỗi lần boss đổi trạng thái */
  function doi(A, st) { xoa(A); const b = A.b; if (st === "nghi" || st === "choang" || st === "loang" || st === "gam" || st === "lat" || st === "ghim") b.vx = b.vy = 0; if (st === "lan" || st === "luot" || st === "phong") b.ha = b.a; if ((st === "choang" || st === "loang" || st === "gam") && A.quai === "ly") b.z = Math.max(b.z, -.4); }
  function biPhan(A) { const b = A.b, m = A.m, l = hyp(b.x - m.x, b.y - m.y) || 1; for (const h of A.h) if (h.by) h.L = 0; if (A.D.biPhan) A.D.biPhan(A); if (b.st !== "choang" && b.st !== "lat" && b.st !== "ghim") A.set("loang", 1.3); b.vx = (b.x - m.x) / l * 7; b.vy = (b.y - m.y) / l * 7; }

  function buoc(A, dt) {
    const b = A.b, m = A.m, D_ = A.D, dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy) || .01; b.t += dt; b.the = Math.max(0, b.the - dt * 1.7); b.toc = 0; stepKiem(A, dt); if (b.st === "vao") { D_.vao(A); return; }
    const c = { u: b.t, N: A.L.nhip * (b.pha > 1 ? .9 : 1), dx, dy, D, tx: dx / D, ty: dy / D, to: ang(dx, dy) }, st = b.st;
    if (st === "gam" || st === "choang" || st === "met" || st === "loang") {      // những lúc hở: rơi xuống nước, trôi theo đà bị đánh
      const nen = D_.bay ? st === "gam" ? 3.2 : A.mode === "kiet" || A.mode === "tuyet" ? 1.9 : 1.0 : 0; if (st !== "choang") b.ha = b.a = turn(b.a, c.to, (st === "gam" ? 5 : 1.4) * dt); if (D_.bay) b.z += (nen - b.z) * 4 * dt; else if (b.z > 0 || b.vz > 0) { b.vz -= 26 * dt; b.z += b.vz * dt; if (b.z <= 0) { if (b.vz < -5) ke(A, "roi"); b.z = b.vz = 0; } } else b.z += (0 - b.z) * Math.min(1, 8 * dt);
      const q = Math.exp(-dt * 5); b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > b.T && b.z < nen + .3) nghi(A, st === "met" ? .55 : .3);
    } else { b.vz = 0; if (st === "nghi" && b.t > b.T) A.set(A.pick(D_.chon(A, D, b.pha))); else D_.don[st](A, dt, c); }
    b.wf += dt * 1.5; giu(b, D_.bay ? RA + 1 : RA - 2);
  }

  /** đạn bay: bóng nước, vảy, quạt giấy, lưỡi gió, đốm sáng. Trả về "phan" khi mèo phản đúng lúc đạn chạm người */
  function dan(A, p, bd) {
    const b = A.b, m = A.m; p.t += bd;
    if (p.phan) { const f = A.D ? A.D.focus(A) : b, l = hyp(f.x - p.x, f.y - p.y, f.z - p.z) || 1, v = 27 * bd; p.x += (f.x - p.x) / l * v; p.y += (f.y - p.y) / l * v; p.z += (f.z - p.z) / l * v; if (p.t > 1.6 || b.z < -1) p.L = 0; else if (l < 1.6) { p.L = 0; const h = p.kieu === "bong" ? 30 : 17; A.hurtBoss(h, h * .5, p.x, p.y, p.z, { nang: p.kieu === "bong", k: "phan", sen: 4 }); } return; }
    if (p.ve && p.t > p.ve) { const l = hyp(b.x - p.x, b.y - p.y) || 1, k = 5 * bd, v = p.v * 1.05; p.vx += ((b.x - p.x) / l * v - p.vx) * k; p.vy += ((b.y - p.y) / l * v - p.vy) * k; if (l < 1.2) p.L = 0; } else if (p.duoi) { const l = hyp(m.x - p.x, m.y - p.y) || 1, v = p.cham, k = p.duoi * bd; p.vx += ((m.x - p.x) / l * v - p.vx) * k; p.vy += ((m.y - p.y) / l * v - p.vy) * k; }
    p.x += p.vx * bd; p.y += p.vy * bd; p.a = ang(p.vx, p.vy); if (hyp(p.x, p.y) > RA + 6) p.L = 0;
    if (hyp(m.x - p.x, m.y - p.y) < p.r + .4 && Math.abs(m.z + .6 - p.z) < .95) { if (A.dangPhan) { p.phan = true; p.t = 0; return "phan"; } if (!p.trungM && (A.hurtCat(p.dmg, p.x - p.vx, p.y - p.vy, p.kieu) || m.iv > 0)) { p.trungM = true; if (!p.ve) p.L = 0; } }
  }
  const api = { DS, dau, buoc, doi, xoa, biPhan, dan, ke };
  if (typeof module !== "undefined") module.exports = api; else root.HHoi = api;
})(typeof self !== "undefined" ? self : this);
