/* Khung chung cho mười chương con giáp (Sửu, Dần, Thìn, Tỵ, Ngọ, Mùi, Thân, Dậu, Tuất, Hợi). Mỗi chương là hai tệp trong thư mục giap/:
     <id>.js   : luật, vai người chơi, ba đối thủ, truyện, lời phim, bản tiếng Anh. Không đụng tới màn hình, chạy được bằng node.
     <id>3d.js : hình của vai, của ba đối thủ, cảnh vật và các cảnh phim (giap3d.js gọi).
   Tệp này lo: sổ đăng ký chương, kho đòn mẫu cho đối thủ (M) và vài hàm giúp cho chiêu của người chơi (H).
   hoi.js, vai.js, tudo.js, hanhtrinh.js, chu.js, chieu.js, nhac.js, game.js đọc chương từ đây nên thêm chương không phải sửa chúng. */
(function (root) {
  const V_ = typeof module !== "undefined" ? require("./vai.js") : root.HVai, CHU = typeof module !== "undefined" ? require("./chu.js") : root.HChu;
  const TAU = Math.PI * 2, hyp = Math.hypot, CHUONG = {}, QUAI = {}, IDS = ["suu", "dan", "thin", "ti", "ngo", "mui", "than", "dau", "tuat", "hoi"];
  let K = null;      // đồ nghề của hoi.js: clamp, lerp, wrap, dir, ang, turn, giu, di, nghi, met, ke, ban, dam, tam, duong, quat, RA, vong4

  /* ================================================================ kho đòn mẫu
     Mỗi hàm nhận một bảng tham số rồi trả về một bước của đòn (A, dt, c), dùng thẳng trong bảng "don" của đối thủ. Tham số nào cũng viết được thành hàm theo giai đoạn: n: p => p + 1.
     T: quãng báo trước lần đầu; T2: các lần sau trong cùng một đòn; n: số lần; dmg: sát thương; met: sau đòn thì thở dốc mấy giây (0: chỉ nghỉ thường).
     b.k chạy 0..1 trong lúc báo, b.fired bật khi ra đòn, b.n đếm số lần đã ra: phần hình đọc ba số này. Sự kiện: "bao" lúc bắt đầu báo, "ra" lúc ra đòn, kèm don và loai. */
  const g = (v, A) => typeof v === "function" ? v(A.b.pha, A) : v, xongDon = (A, s, k = .7) => s ? K.met(A, s) : K.nghi(A, k), bao = (A, loai, d) => K.ke(A, "bao", { don: A.b.st, loai, ...d }), ra = (A, loai, d) => K.ke(A, "ra", { don: A.b.st, loai, n: A.b.n, ...d });
  const M = {
    /** đứng rình: đi tới khi còn cách giu, nhay > 0 thì đi bằng những bước nhảy; ngang: vừa rình vừa đi vòng */
    rinh: ({ giu = 5.2, v = 7, quay = 4, nhay = 0, nhip = .55, ngang = 0 } = {}) => (A, dt, c) => {
      const b = A.b; if (c.u < dt * 1.5) b.vong = A.rnd() < .5 ? 1 : -1; b.ha = b.a = K.turn(b.a, c.to, quay * dt); b.toc = 0; const q = g(giu, A), tien = c.D > q ? 1 : c.D < q * .55 ? -.5 : 0;
      if (nhay) { b.nh = ((b.nh || 0) + dt / nhip) % 1; const w = K.clamp(b.nh / .62); if ((tien || ngang) && w < 1) { K.di(b, b.a, v * tien * dt); if (ngang) K.di(b, b.a + b.vong * Math.PI / 2, ngang * dt); b.z = nhay * K.vong4(w); b.toc = 1; b.dn = 1; } else { b.z = 0; if (b.dn) { b.dn = 0; K.ke(A, "buocq"); } } }
      else { if (tien) { K.di(b, b.a, v * tien * dt); b.toc = 1; } if (ngang) { K.di(b, b.a + b.vong * Math.PI / 2, ngang * dt); b.toc = 1; } if (!A.D.bay) b.z += (0 - b.z) * Math.min(1, 10 * dt); if (b.toc && (b.bc = (b.bc || 0) + dt * v) > 3.2) { b.bc = 0; K.ke(A, "buocq"); } }
    },
    /** bay lượn quanh một vòng tròn */
    luon: ({ R = 7.5, w = .55, z, lac = .4 } = {}) => (A, dt, c) => { const b = A.b; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.vong = A.rnd() < .5 ? 1 : -1; } b.th += b.vong * w * dt; const r = g(R, A) + 1.6 * Math.sin(A.t * .9), k = 1 - Math.exp(-dt * 1.9), Z = g(z, A) ?? A.D.bay; b.x += (Math.cos(b.th) * r - b.x) * k; b.y += (Math.sin(b.th) * r - b.y) * k; b.z += (Z + lac * Math.sin(A.t * 1.9) - b.z) * 3 * dt; b.ha = b.a = K.turn(b.a, c.to, 4 * dt); },
    /** vung một vòng cung trước mặt, phản đòn được */
    quat: ({ T = .85, T2 = .55, r = 6.5, go = 1.1, dmg = 16, src = "quet", cao = 2, n = 1, met = 1, theo = 4.5, di = 6, gan = 4, z, song = 0 } = {}) => (A, dt, c) => {
      const b = A.b, t = (b.n ? T2 : T) * c.N, R = g(r, A); b.k = c.u / t; if (!b.mk) { b.s = b.n ? -(b.s || 1) : A.rnd() < .5 ? 1 : -1; b.mk = K.quat(A, t, R, g(go, A), g(dmg, A), { src, cao }); bao(A, "quat"); } if (z !== undefined) b.z += (z - b.z) * 6 * dt;
      if (c.u < t * .74) { b.ha = b.a = K.turn(b.a, c.to, theo * dt); if (c.D > gan) K.di(b, b.a, di * dt); } Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u >= t && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .16; ra(A, "quat", { s: b.s, r: R }); if (song && b.n + 1 >= g(n, A)) A.wave(b.x, b.y, song); }
      if (c.u > t + .32) { b.mk = null; if (++b.n < g(n, A)) { b.t = 0; b.fired = false; } else xongDon(A, g(met, A)); }
    },
    /** nhảy (hoặc bay) lên rồi giáng xuống chỗ người chơi; song: lần cuối tạo vòng sóng */
    dam: ({ T0 = .45, T = .88, r = 3.3, dmg = 17, h = 5.6, n = p => p, met = 1.15, song = 10, theo = .52, src = "dam", ra: lech = 0 } = {}) => (A, dt, c) => {
      const b = A.b, m = A.m, t0 = (b.n ? T0 * .55 : T0) * c.N, t = T * c.N, so = g(n, A); b.k = c.u / t0; if (c.u < t0) { b.ha = b.a = K.turn(b.a, c.to, 6 * dt); if (!A.D.bay) b.z = 0; return; }
      if (!b.mk) { b.x0 = b.x; b.y0 = b.y; b.z0 = b.z; const [px, py] = lech ? K.tam(A, lech) : [m.x, m.y]; b.mk = K.dam(A, px, py, r, t, g(dmg, A), src, b.n >= so - 1 ? g(song, A) : 0, 2.6); bao(A, "dam"); } const w = K.clamp((c.u - t0) / t); if (w < theo && !lech) { const k = 1 - Math.exp(-dt * 6), q = K.giu({ x: m.x, y: m.y }, 18); b.mk.x += (q.x - b.mk.x) * k; b.mk.y += (q.y - b.mk.y) * k; }
      b.x = K.lerp(b.x0, b.mk.x, w); b.y = K.lerp(b.y0, b.mk.y, w); b.z = b.z0 * (1 - w) + h * K.vong4(w); b.bayW = w; if (w < .8) b.ha = b.a = K.turn(b.a, c.to, 5 * dt); if (w >= 1) { b.z = 0; b.bayW = 0; b.mk = null; ra(A, "dam", { to: b.n >= so - 1 }); if (++b.n < so) b.t = 0; else xongDon(A, g(met, A)); }
    },
    /** lao thẳng một đường, phản đòn được. them: chạy quá người chơi bao xa; tuong: đâm vào mép sân thì choáng váng thêm bấy nhiêu giây */
    lao: ({ T = .95, T2 = .62, v = 25, w = 1.6, dmg = 17, n = p => p, met = 1.4, them = 8, cao = 2.4, tuong = 0, lui = 2, z, dai = 26 } = {}) => (A, dt, c) => {
      const b = A.b, m = A.m, t = (b.n ? T2 : T) * c.N; b.k = c.u / t; if (z !== undefined) b.z += (z - b.z) * 7 * dt;
      if (!b.fired) { if (!b.mk) { b.mk = K.duong(A, b.x, b.y, b.a, 20, w, t, 0, { ma: true }); bao(A, "lao"); } if (c.u < t * .76) b.ha = b.a = K.turn(b.a, c.to, 7 * dt); K.di(b, b.ha, -lui * dt); K.giu(b, K.RA - 2); Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: K.clamp(c.D + them, 12, dai) }); if (c.u >= t) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.trungM = false; ra(A, "lao"); } return; }
      b.toc = 2; K.di(b, b.ha, v * dt); b.len -= v * dt; if (!b.trungM && hyp(m.x - b.x, m.y - b.y) < w + .7 && Math.abs(m.z - (A.D.bay ? 0 : b.z)) < cao) { const st = b.st; if (A.hurtCat(g(dmg, A), b.x - Math.sin(b.ha), b.y + Math.cos(b.ha), "lao")) b.trungM = true; if (b.st !== st) return; }
      const mep = hyp(b.x, b.y) > K.RA - 2.2; if (b.len <= 0 || mep) { b.mk = null; if (mep && tuong) { K.ke(A, "tuong"); A.set("loang", tuong); return; } if (++b.n < g(n, A)) { b.t = 0; b.fired = false; } else xongDon(A, g(met, A)); }
    },
    /** bắn từng đợt đạn xoè hình quạt. goc: khoảng cách giữa hai viên; tron: bắn đều cả vòng */
    dan: ({ kieu = "dom", T = .65, dot = p => 1 + p, q = 5, goc = .24, tron = false, v = 12.5, nhip = .5, z = 1.05, tra = true, duoi = 0, cham, dmg = 10, r = .48, L = 2.6, met = 0, cao, xoe = 1.2, lech = 0 } = {}) => (A, dt, c) => {
      const b = A.b, t = T * c.N, so = g(dot, A); b.k = K.clamp(c.u / t); if (!b.moB) { b.moB = 1; bao(A, "dan"); } b.ha = b.a = K.turn(b.a, c.to, 5 * dt); if (cao !== undefined) b.z += (cao - b.z) * 4 * dt; if (c.u > t + b.n * nhip * c.N && b.n < so) { b.fired = true; const Q = g(q, A), [x, y] = K.dir(b.a); for (let i = 0; i < Q; i++) { const a = tron ? b.a + (i + (b.n % 2) * .5) * TAU / Q : b.a + (i - (Q - 1) / 2) * g(goc, A) + (A.rnd() - .5) * lech; K.ban(A, kieu, b.x + x * (tron ? 0 : xoe), b.y + y * (tron ? 0 : xoe), z, a, g(v, A), { r, L, dmg: g(dmg, A), tra, duoi, ...(duoi ? { cham: cham || g(v, A) } : {}) }); } ra(A, "dan"); b.n++; } if (c.u > t + so * nhip * c.N + .35) xongDon(A, g(met, A));
    },
    /** nhiều vùng tròn rơi quanh người chơi. src quyết định thứ rơi xuống trông ra sao; dung: cứ mấy cái thì có một cái nhắm thẳng */
    mua: ({ T = .5, n = p => 5 + 3 * p, r = 1.8, rai = 7, nhip = .15, Tb = 1.15, dmg = 12, src = "roi", cao = 3, dung = 3, song = 0, met = 0, z } = {}) => (A, dt, c) => { const b = A.b, t = T * c.N, so = g(n, A); b.k = K.clamp(c.u / t); if (!b.moB) { b.moB = 1; bao(A, "mua"); } b.ha = b.a = K.turn(b.a, c.to, 3 * dt); if (z !== undefined) b.z += (z - b.z) * 4 * dt; if (c.u > t + b.n * nhip && b.n < so) { b.fired = true; const [x, y] = b.n % dung ? K.tam(A, rai) : [A.m.x + A.m.vx * .4, A.m.y + A.m.vy * .4]; K.dam(A, x, y, r, Tb * c.N, g(dmg, A), src, song, cao); if (b.n % 3 === 0) ra(A, "mua"); b.n++; } if (c.u > t + so * nhip + Tb * .8) xongDon(A, g(met, A)); },
    /** những vòng sóng phải nhảy qua */
    song: ({ T = .7, n = p => 2 + p, nhip = .62, dmg = 12, R = 17, met = .9, don = .24, z } = {}) => (A, dt, c) => { const b = A.b, t = T * c.N, so = g(n, A), luc = i => t + i * nhip * c.N - (i === so - 1 ? don * c.N : 0); b.k = K.clamp(c.u / t); if (!b.moB) { b.moB = 1; bao(A, "song"); } b.ha = b.a = K.turn(b.a, c.to, 2 * dt); if (z !== undefined) b.z += (z - b.z) * 6 * dt; if (b.n < so && c.u > luc(b.n)) { b.fired = true; A.wave(b.x, b.y, g(dmg, A), R); ra(A, "song", { cuoi: b.n === so - 1 }); b.n++; } if (c.u > luc(so - 1) + .7) xongDon(A, g(met, A)); },
    /** những nét dài cắt ngang sân. kieu "qua": nét nào cũng đi qua chỗ người chơi; "toa": toả ra từ đối thủ; "hang": một hàng song song quét dần */
    net: ({ T = .55, n = p => 3 + 2 * p, nhip = .34, w = .8, Tb = 1, dmg = 13, src = "net", kieu = "qua", dai = 34, met = 0, z } = {}) => (A, dt, c) => {
      const b = A.b, m = A.m, t = T * c.N, so = g(n, A); b.k = K.clamp(c.u / t); if (!b.moB) { b.moB = 1; bao(A, "net"); b.goc = A.rnd() * TAU; } b.ha = b.a = K.turn(b.a, c.to, 3 * dt); if (z !== undefined) b.z += (z - b.z) * 4 * dt; const them = (x, y, a, L) => K.duong(A, x, y, a, L, w, Tb * c.N, g(dmg, A), { src });
      if (c.u > t + b.n * nhip && b.n < so) { b.fired = true; if (kieu === "toa") for (let i = 0; i < 5 + b.pha; i++) them(b.x, b.y, c.to + i * TAU / (5 + b.pha) + b.n * .35, 24); else if (kieu === "hang") { const a = b.goc, [x, y] = K.dir(a), s = (b.n - (so - 1) / 2) * (30 / so); them(-x * 21 - y * s, -y * 21 + x * s, a, 42); } else { b.goc += 1.25 + A.rnd() * .7; const [x, y] = K.dir(b.goc), o = b.n % 3 === 2 ? 2.6 * (A.rnd() - .5) * 2 : 0; them(m.x + m.vx * .3 - x * 17 - y * o, m.y + m.vy * .3 - y * 17 + x * o, b.goc, dai); } ra(A, "net"); b.n++; } if (c.u > t + so * nhip + Tb * .9) xongDon(A, g(met, A));
    },
    /** cột lốc đuổi theo người chơi */
    loc: ({ T = .8, n = 2, kieu = "gio", r = 1.4, L = 8, dmg = 12, met = 0 } = {}) => (A, dt, c) => { const b = A.b; b.k = K.clamp(c.u / (T * c.N)); if (!b.moB) { b.moB = 1; bao(A, "loc"); } b.ha = b.a = K.turn(b.a, c.to, 3 * dt); if (c.u > T * c.N && !b.fired) { b.fired = true; const so = g(n, A); for (let i = 0; i < so; i++) { const a = b.a + (i - (so - 1) / 2) * 1.4 + .6, [x, y] = K.dir(a), q = K.giu({ x: b.x + x * 4, y: b.y + y * 4 }, 17); A.h.push({ id: ++A.id, k: "loc", kieu, x: q.x, y: q.y, r, vx: 0, vy: 0, t: 0, T: .9, L, dmg }); } ra(A, "loc"); } if (c.u > T * c.N + .7) xongDon(A, g(met, A)); },
    /** luồng gió. F > 0 hút vào, F < 0 thổi ra; cham: chạm vào miệng thì mất chừng ấy máu; đứng vững được nếu m.ghi > 0 */
    gio: ({ T = .75, S = 2.4, F = 5, r = 13, go = .55, dmg = 16, theo = .6, met = 0, giat = 0 } = {}) => (A, dt, c) => { const b = A.b, m = A.m, t = T * c.N, s = g(S, A); b.k = K.clamp(c.u / t); if (!b.mk && !b.fired) { b.mk = K.quat(A, t, r, go, 0, { ma: true, once: false }); bao(A, "gio"); } b.ha = b.a = K.turn(b.a, c.to, (c.u < t ? 3.4 : theo) * dt); if (b.mk) Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u < t) return; if (!b.fired) { b.fired = true; b.mk.L = b.mk.t + s; ra(A, "gio"); }
      if (c.u < t + s) { const vao = c.D < r && Math.abs(K.wrap(c.to - b.a)) < go + .1; b.trongGio = vao; if (vao && m.st !== "ne" && !(m.ghi > 0)) { const f = g(F, A) * (giat ? .5 + .9 * Math.max(0, Math.sin(c.u * giat)) : 1) * dt; m.x -= c.tx * f; m.y -= c.ty * f; const xa = hyp(m.x, m.y); K.giu(m, K.RA); if (F < 0 && xa > K.RA - .8 && A.hurtCat(g(dmg, A), m.x * 1.1, m.y * 1.1, "gio")) { if (b.st !== "choang") K.nghi(A, .6); return; } } if (F > 0 && c.D < 2.8 && m.z < 2.4 && A.hurtCat(g(dmg, A), b.x, b.y, "nuot")) { K.nghi(A, .6); return; } return; } b.mk = null; b.trongGio = false; xongDon(A, g(met, A)); },
    /** cả sân thành chỗ chết, chỉ trong vòng tròn là yên. n vòng, một vòng thật. ten: tên sự kiện khi nổ */
    kin: ({ T = 2.5, r = 3.3, dmg = 22, n = 1, met = 2, xa = 6.5, z } = {}) => (A, dt, c) => { const b = A.b, m = A.m, t = T * c.N, so = g(n, A); b.k = c.u / t; b.ha = b.a = K.turn(b.a, c.to, 3 * dt); b.x -= b.x * 2 * dt; b.y -= b.y * 2 * dt; if (z !== undefined) b.z += (z - b.z) * 3 * dt; if (!b.vk) { const a0 = A.rnd() * TAU; b.vk = Array.from({ length: so }, (_, i) => { const a = a0 + i * TAU / so, q = K.giu({ x: m.x * .35 + Math.cos(a) * xa, y: m.y * .35 + Math.sin(a) * xa }, 15), h = { id: ++A.id, k: "kin", x: q.x, y: q.y, r, t: 0, T: t, that: i === 0, by: true }; A.h.push(h); return h; }); bao(A, "kin", { vong: b.vk }); }
      if (c.u >= t && !b.fired) { b.fired = true; const q = b.vk.find(h => h.that), trong = hyp(m.x - q.x, m.y - q.y) < q.r + .3; ra(A, "kin", { x: q.x, y: q.y, r: q.r, trong }); for (const h of b.vk) h.L = h.t + .5; if (trong) { A.score += 700; A.themNo(14); A.dem.that = (A.dem.that || 0) + 1; xongDon(A, g(met, A)); return; } A.hurtCat(g(dmg, A), b.x, b.y, "doi"); if (b.st !== (b.stK || b.st)) return; } if (c.u > t + .6) K.nghi(A, .6); },
    /** biến mất, hiện ra sau lưng rồi vung một nhát */
    an: ({ T0 = .4, T = .62, r = 4.6, go = 1.3, dmg = 15, n = p => p, met = 1.1, xa = 3.2, cao = 2.2 } = {}) => (A, dt, c) => { const b = A.b, m = A.m, t0 = T0 * c.N, t = T * c.N; if (c.u < t0) { b.an = K.clamp(c.u / t0 * 1.3); b.k = 0; if (!b.moB) { b.moB = 1; K.ke(A, "bien"); } return; } if (!b.mk) { const a = m.a + Math.PI + (A.rnd() - .5) * 1.4, [x, y] = K.dir(a), q = K.giu({ x: m.x + x * xa, y: m.y + y * xa }, K.RA - 2); b.x = q.x; b.y = q.y; b.ha = b.a = K.ang(m.x - q.x, m.y - q.y); b.mk = K.quat(A, t, r, go, g(dmg, A), { src: "vuot", cao }); K.ke(A, "hien2"); } const u = c.u - t0; b.an = Math.max(0, 1 - u * 6); b.k = u / t; if (u < t * .5) b.ha = b.a = K.turn(b.a, c.to, 4 * dt); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (u >= t && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .15; b.s = -(b.s || 1); ra(A, "quat", { s: b.s, r }); } if (u > t + .28) { b.mk = null; b.moB = 0; if (++b.n < g(n, A)) { b.t = 0; b.fired = false; } else { b.an = 0; xongDon(A, g(met, A)); } } },
  };

  /* ================================================================ giúp cho chiêu của người chơi */
  const H = {
    /** ném một viên về phía đối thủ, tính như đòn K. o: { kieu, big, dmg, the, v, lech, thang (không tự bám), z } */
    nem(A, o = {}) { const m = A.m, f = A.focus, big = !!o.big, [x, y] = K.dir(K.ang(f.x - m.x, f.y - m.y) + (o.lech || 0)), dz = f.z - m.z - .9, d = hyp(f.x - m.x, f.y - m.y) || 1, l = hyp(d, dz), v = o.v || (big ? 28 : 25), p = { id: ++A.id, k: "sen", x: m.x + x * .9, y: m.y + y * .9, z: m.z + (o.z || .9), vx: x * v * d / l, vy: y * v * d / l, vz: dz / l * v, t: 0, L: 1.6, ...o, big }; A.p.push(p); return p; },
    /** vào thế ném: xoay về đối thủ, trừ thanh sen nếu là đòn lớn */
    theNem(A, big, d = big ? .42 : .24) { const m = A.m, f = A.focus; m.st = "ban"; m.t = 0; m.d = d; m.cdBan = d + .06; m.a = K.ang(f.x - m.x, f.y - m.y); if (big) m.sen -= A.giaSen; A.emit("ban", big); },
    /** đánh trúng nếu đối thủ ở trong tầm r quanh người chơi. Trả về true khi trúng */
    quanh(A, r, dmg, the, o = {}) { const m = A.m, T = A.near(r); if (!T) return false; A.stop = o.nang ? .08 : .04; A.hurtBoss(dmg * T.m * (1 + .06 * A.nc.vuot) * (1 + (A.phuc("troi") ? 0 : 0)), the, K.lerp(m.x, T.x, .6), K.lerp(m.y, T.y, .6), T.z, { nang: true, vuot: true, ...o }); return true; },
    /** mở đầu một trạng thái riêng của vai */
    vao(A, st, d, o = {}) { Object.assign(A.m, { st, t: 0, d, daCao: false }, o); A.emit("vaichieu", st); },
    xong(A) { const m = A.m; m.st = "di"; m.t = 0; },
    /** né tại chỗ: vẫn ăn né chuẩn như cú né của mèo */
    ne(A, st, d, iv, cho, o = {}) { const m = A.m; m.neL = m.neT < .9 ? m.neL + 1 : 0; const hut = m.neL >= 2; Object.assign(m, { st, t: 0, neT: 0, d, iv: hut ? .12 : iv, cdNe: cho * (1 - .12 * A.nc.ne) + (hut ? .35 : 0), chuan: false }, o); A.emit("ne", hut); },
    xoay: (inp, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: inp.x * c - inp.y * s, y: inp.x * s + inp.y * c }; },
  };

  /* ================================================================ sổ đăng ký */
  /** c: { id, vai, V, quai: { id: { ten, phu, ta, kq, mau, don, chuan, nghe, gam } }, boss(K, M, H), chuong, ten, mo, hau, phim, nhac, en }. Xem giap/suu.js làm mẫu */
  function them(c) {
    CHUONG[c.id] = c; c.V.giap = c.id; V_.VAI[c.vai] = c.V; const G = V_.GIAP.find(x => x.id === c.id); G.vai = c.vai; for (const q in c.quai) QUAI[q] = { ...c.quai[q], id: q, giap: c.id }; Object.assign(CHU.EN, c.en || {});
  }
  /** hồi kết (ket.js): không phải một con giáp nên đứng ngoài IDS và CHUONG. Mỗi đối thủ có vùng đất riêng (dat) thay cho giap */
  function themKet(c) { api.KET = c; for (const q in c.quai) QUAI[q] = { ...c.quai[q], id: q, giap: c.quai[q].dat, ket: true }; Object.assign(CHU.EN, c.en || {}); }
  /** hoi.js gọi một lần với đồ nghề của nó, nhận về luật của mọi đối thủ */
  function dung(kit) {
    K = kit; api.K = kit; const DS = {}; for (const id of [...IDS, "ket"]) { const c = CHUONG[id] || id === "ket" && api.KET; if (!c) continue; const B = c.boss(kit, M, H); for (const q in B) { const D = B[q]; DS[q] = { ten: c.quai[q].ten, hp: 4200, than: 1.6, r: 1.7, day: 2.2, R: 8, co: 1, than0: { x: 0, y: 7, z: 8 }, dau: { de: 1, thuong: 1.1 }, hang: true, giap: c.quai[q].dat || id, vai: c.vai, ...D };
      const E = DS[q]; if (!E.parts) E.parts = A => { const b = A.b; return b.an > .6 ? [] : [{ x: b.x, y: b.y, z: b.z + E.than, r: E.r, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.35 : 1, k: "than" }]; };
      if (!E.vao) E.vao = A => { const b = A.b, w = K.clamp((A.mt - .4) / 1.5), e = 1 - (1 - w) ** 2; b.a = b.ha = 0; if (E.vaoKieu === "roi") { b.y = 7; b.z = K.lerp(18, E.bay || 0, w ** 2.4); } else if (E.vaoKieu === "troi") { b.y = 7; b.z = K.lerp(-5, E.bay || 0, e); } else { b.y = K.lerp(24, 7, e); b.z = E.bay || 0; b.toc = w < 1 ? 1 : 0; } if (w >= 1 && !b.n) { b.n = 1; K.ke(A, "dap2"); } if (A.mt > 2.05 && !b.fired) { b.fired = true; K.ke(A, "gamq"); } };
      const xoa = E.xoa; E.xoa = A => { const b = A.b; b.moB = 0; b.vk = null; b.an = 0; b.trongGio = false; b.bayW = 0; if (xoa) xoa(A); }; } } return DS;
  }
  const api = { CHUONG, QUAI, IDS, M, H, them, themKet, KET: null, dung, K: null, ve: {}, /** chương của một đối thủ */ cua: q => QUAI[q] && CHUONG[QUAI[q].giap], theoVai: v => Object.values(CHUONG).find(c => c.vai === v) || null, co: () => IDS.filter(i => CHUONG[i]) };
  if (typeof module !== "undefined") { module.exports = api; const fs = require("fs"), path = require("path"); for (const i of IDS) if (fs.existsSync(path.join(__dirname, "giap", i + ".js"))) require("./giap/" + i + ".js"); require("./ket.js"); } else root.HGiap = api;
})(typeof self !== "undefined" ? self : this);
