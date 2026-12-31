/* Thần tướng: vẽ người đầu thú mặc giáp trong trận và dàn cảnh biến hình. Luật ở hoathan.js, hình nặn trong Blender (nguon/blender3d/dep/thantuong.py -> data/tuyet_tuong_<id>.js).
   canh3d.js tạo sau thần thú và hiệu ứng, gọi ve() khi đang ở dạng thần tướng, canh() khi đang biến hình, het() lúc trở lại dạng thú. */
(function (root) {
root.HThanTuong = function (G) {
  const { THREE, THU: Q, HIEU: H, C, K, KK, uT, mg, catPose, setCam, lay, quad, burst, glow, hat, chan, chop, flash, vong, slash, anQuai, tieng, tiLe, T } = G, HO = root.HHoaThan, { CANH: M, MON } = HO, { clamp, lerp, dir, wrap } = T, { sin, cos, PI, random, max, min, hypot, floor, sqrt, abs } = Math, TAU = PI * 2;
  const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a, khuc = (u, a, b) => clamp((u - a) / (b - a)), S = 1.18;
  /* Mỗi con: hai màu thần quang, thần thú nhập vào người (mẫu, cỡ), tâm từng món giáp và hướng nó bay tới */
  const CON = {
    dan: { mau: [1, .62, .16], phu: [1, .28, .06], sang: [1, .88, .55], thu: "ho0", co: 2.5 },
  };
  const TAM = { chan: [0, 0, .32], hong: [0, 0, .90], nguc: [0, 0, 1.38], tay: [0, 0, .95], vai: [0, 0, 1.52], mu: [0, 0, 2.08], choang: [0, .3, 1.1] }, TU = { chan: [0, 0, -2.4, 3.2], hong: [-3.4, -.6, .6, -4], nguc: [0, -4.2, .8, 5], tay: [3.2, -1.2, .4, 4], vai: [0, 0, 3.6, -3], mu: [0, 2.2, 3.4, 6], choang: [0, 3, .8, 0] };
  const O = new THREE.Matrix4(), P = new THREE.Matrix4(), W = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, "ZYX"), qt = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  let ma = 0, nhip = 0, clip = "", cu = null, tron = 1, hangCu = -1, bong = [], bT = 0, r = {}, truoc = -1;
  const id = A => { const V = HO.VAI[A.vai]; return V && V.id; }, co = A => { const i = id(A); return !!i && Q.co(i + "_nguoi"); }, nap = i => { if (CON[i]) Q.nap("tuong_" + i); };

  /** ma trận của cả người: vị trí, hướng, cỡ */
  function dat(x, y, z, a, s = S, rx = 0) { E.set(rx, 0, a, "ZYX"); return O.compose(v1.set(x, y, z), qt.setFromEuler(E), v2.setScalar(s)); }
  /** vẽ người và giáp. mon: { tên món: { o độ xa còn phải bay (1 xa, 0 đã khớp), hien } }, không đưa thì mặc đủ */
  function mac(i, o, mon) {
    Q.veM(i + "_nguoi", O, o); for (const k of [...MON, "choang"]) { const e = mon ? mon[k] : null; if (mon && !e) continue; if (!e || !e.o) { Q.veM(i + "_" + k, O, e ? { ...o, ...e } : o); continue; }
      const t = TAM[k], u = TU[k], w = e.o; E.set(w * u[3] * .6, 0, w * u[3], "ZYX"); P.compose(v1.set(t[0] + u[0] * w, t[1] + u[1] * w, t[2] + u[2] * w), qt.setFromEuler(E), v2.setScalar(1 + w * .5)); P.multiply(W.makeTranslation(-t[0], -t[1], -t[2])); Q.veM(i + "_" + k, P.premultiply(O), { ...o, ...e }); }
  }
  /** chuyển mềm khi đổi động tác */
  function doi(i, c, u, dt, nhanh = .10) { const o = { clip: c, u }; if (c !== clip) { hangCu = cu ? Q.hang(i + "_nguoi", cu) : -1; tron = 0; clip = c; } tron = min(1, tron + dt / nhanh); cu = { clip: c, u }; o.hang = hangCu; o.tron = tron; return o; }
  const nua = (t, h, d, m) => t < h ? m * t / h : m + (1 - m) * clamp((t - h) / max(.01, d - h));      // m: lúc chạm trong động tác, h: lúc chạm trong luật

  /** chọn động tác theo trạng thái của luật */
  function dongTac(m, dt, V) {
    const st = m.st, h = st === "cao" ? V.cao[m.combo] : null; if (h && m.combo === 2 && m.z < .3 && V.giap === "dan") return ["dap", nua(m.t, h.h, h.d + .12, .2), .05]; if (h) return [["cao0", "cao1", "cao2", "cao2", "cao1"][m.combo], nua(m.t, h.h, h.d + .08, .38), .05]; if (st === "ne") return ["ne", clamp(m.t / m.d), .05]; if (st === "gam") return ["gam", m.t < .13 ? lerp(.12, .31, m.t / .13) : lerp(.31, 1, (m.t - .13) / .55), .05]; if (st === "vo") return ["vo", lerp(.2, .8, clamp(m.t / m.d)), .06]; if (st === "bo") return ["vo", m.t < .12 ? .45 : .7, .06]; if (st === "ban") return ["ban", nua(m.t, .05, m.d + .1, .36), .05];
    if (m.z > .15) return ["nhay", clamp(.5 - m.vz / 26), .10]; if (m.nap) return ["nap", uT.value * 1.6, .12]; if (m.spd > 1.2 || hypot(m.vx, m.vy) > 1.2) { nhip += dt * max(m.spd || 0, hypot(m.vx, m.vy)) / 4.2; return ["chay", nhip, .12]; } return ["dung", uT.value / 2.4, .16];
  }
  /** mỗi khung hình khi đang ở dạng thần tướng */
  function ve(dt, A) {
    const i = id(A), k = A.tuong, m = A.m; if (!k || !co(A)) return false; const c = CON[i], t = uT.value; mg.visible = false; ma += clamp(wrap(m.a - ma), -dt * 20, dt * 20); const [cl, u, nh] = dongTac(m, dt, A.V), sap = k.t < 3 ? .5 + .5 * sin(t * (k.t < 1.2 ? 26 : 13)) : 0, o = doi(i, cl, u, dt, nh); Object.assign(o, { vien: c.mau, sang: .42 + 1.1 * sap });
    const [fx, fy] = dir(ma), an = m.st === "ne" ? sin(PI * clamp(m.t / m.d)) : m.st === "vo" ? min(1, m.t * 9) : 0; o.hien = 1 - (m.st === "vo" ? .72 : .80) * an; o.sang += 2.4 * an; dat(m.x, m.y, m.z, ma); mac(i, o); chieu(dt, A, c, m, k, fx, fy);
    // ảnh sau lưng khi lách, vồ, chém
    if ((m.st === "ne" || m.st === "vo" || m.st === "bo") && (bT -= dt) < 0) { bT = .05; bong.push({ x: m.x, y: m.y, z: m.z, a: ma, clip: cl, u, t: 0 }); if (bong.length > 4) bong.shift(); }
    for (const b of bong) { b.t += dt; const w = 1 - b.t / .24; if (w > 0 && hypot(b.x - m.x, b.y - m.y, b.z - m.z) > 1.6) { dat(b.x, b.y, b.z, b.a); Q.veM(i + "_nguoi", O, { clip: b.clip, u: b.u, hien: .12 + .33 * w, vien: c.mau, sang: 3.2 * w }); } } bong = bong.filter(b => b.t < .24);
    // tàn lửa và hào quang quanh người
    if (random() < dt * 34) { const a = random() * TAU, q = .3 + .5 * random(); hat(m.x + cos(a) * q, m.y + sin(a) * q, m.z + random() * 1.6, rnd(.3), rnd(.3), 1.2 + 1.6 * random(), random() < .6 ? c.mau : c.phu, .12, .9, 0, .2); } glow(m.x, m.y, m.z + 1.4, 2.6 + .3 * sin(t * 5), c.phu, .13 + .12 * sap); if (m.z < .3) H.an(m.x, m.y, 1.5, 1, c.mau, c.phu, .20, 1);
    if (m.st === "cao") { const C_ = A.V.cao[m.combo]; if (m.t >= C_.h * .7 && !r.chem) { r.chem = true; for (const [z, s] of [[1.5, 0], [1.2, .16], [.95, .32]]) slash(m.x + fx * (1.5 + s), m.y + fy * (1.5 + s), m.z + z, 1.9, [.5, -.6, 1.4, 1.4, .1][m.combo] + s * .4, c.mau, m.combo % 2 ? -1 : 1, .30); } } if (m.st !== "cao" || m.t < .06) r.chem = false;
    return true;
  }
  /* hình của các chiêu được cường hoá: phần đang diễn thì vẽ theo trạng thái, phần đã tung ra thì nằm trong KEO, tự tắt */
  let KEO = []; const keo = (L, f) => { KEO.push({ t: 0, L, f }); if (KEO.length > 16) KEO.shift(); };
  function chieu(dt, A, c, m, k, fx, fy) {
    const t = uT.value;
    if (m.st === "cao") { const h = A.V.cao[m.combo], w = clamp((m.t - h.h * .55) / .16), tat = 1 - clamp((m.t - h.h - .06) / .16), ben = m.combo % 2 ? -1 : 1; if (w > 0 && tat > 0 && m.combo !== 2) for (let j = -1; j < 2; j++) { const P = []; for (let q = 0; q <= 14; q++) { const g = (-1.35 + 2.7 * w * q / 14) * ben, R_ = 2.7 + .1 * j, n = 1.35 + .42 * j + .5 * (q / 14 * w - .5) * (m.combo ? -1.4 : 1); P.push([m.x + (fx * cos(g) - fy * sin(g)) * R_, m.y + (fy * cos(g) + fx * sin(g)) * R_, max(.1, m.z + n)]); } H.dai(P, .42, c.sang, c.phu, .85 * tat, 1, j + m.combo * 3); H.dai(P, .15, c.sang, c.mau, .9 * tat, 0, j); } }
    if (m.st === "vo") { const u = clamp(m.t / m.d), [x, y] = [m.x, m.y]; Q.ve(c.thu, x, y, max(0, m.z - .2), ma, 1.4, { clip: "vo", u: .12 + .7 * u, hien: .85 * min(1, m.t * 9), vien: c.mau, sang: 2.6 }); for (let j = 0; j < 3; j++) H.lua(x - fx * j * .7, y - fy * j * .7, max(0, m.z - .2), 1.2, 2, c.mau, .9 - .25 * j, j); glow(x, y, m.z + 1, 4, c.phu, .4); }
    if (m.nap) { const g = clamp(m.giu / A.tuGiu); Q.ve(c.thu, m.x, m.y, 2.6, ma, 1.0, { clip: "dung", u: t * .5, hien: .5 * g, vien: c.mau, sang: 2.4 }); for (let j = 0; j < 7; j++) { const e = j * TAU / 7 + t * 2; H.lua(m.x + cos(e) * 1.3, m.y + sin(e) * 1.3, 0, .6, .7 + g, c.mau, .8 * g, j); } }
    if (k.lua) k.lua.forEach((l, j) => H.lua(l.x, l.y, 0, 1.0, 1.7, j % 2 ? c.mau : c.phu, .9 * min(1, l.t * 1.6), j * 1.3)); if (k.bong) for (const b of k.bong) { const w = 1 - b.t / .5; glow(b.x, b.y, 1.1, 1.4 + 1.6 * w, c.mau, .35 + .4 * w); H.lua(b.x, b.y, 0, 1.0, 2.2, c.mau, .9, b.x); H.an(b.x, b.y, 2.4 * w, 1, c.mau, c.phu, .5, 1); }
  }
  /** cho tuyệt chiêu của thần tướng (tuyet_than.js) mượn: đứng ở đâu, tư thế nào */
  function dung(A, dt, x, y, z, a, c_, u, o, s) { const i = id(A); if (!co(A)) return; const d = doi(i, c_, u, dt, .12); ma = a; dat(x, y, z, a, s); mac(i, Object.assign(d, o)); }
  /** tuyệt chiêu dàn cho con thú: thay bằng thần tướng đứng đúng chỗ đó */
  function trongTuyet(dt, A) { const i = id(A); if (!A.tuong || !co(A) || !mg.visible) return; const c = CON[i], z = mg.position.z; mg.visible = false; ma = mg.rotation.z; dat(mg.position.x, mg.position.y, z, ma); mac(i, Object.assign(doi(i, A.mt < .5 ? "gam" : z > .4 ? "nap" : "oai", A.mt < .5 ? A.mt * .9 : uT.value / 2, dt, .2), { vien: c.mau, sang: .7 })); }

  /* ------------------------------------------------------------ cảnh biến hình */
  function canh(dt, A, cut, boss) {
    const u = A.mt, m = A.m, i = id(A), c = CON[i]; if (truoc < 0 || u < truoc) { r = {}; clip = ""; cu = null; hangCu = -1; ma = m.a; } truoc = u; const t = uT.value, a = m.a, [fx, fy] = dir(a), once = k => !r[k] && (r[k] = true), qua = (x, k) => u >= x && u < x + .5 && once(k || "q" + x), hep = tiLe() < 1 ? 1.32 : 1, coN = co(A), vien = { vien: c.sang };
    /** máy quay quanh người: g góc tính từ chính diện, z cao, lz điểm nhìn */
    const may = (key, g, d, z, lz, fov, roll = 0, tam = 0) => cut(key, () => { d *= hep; let x = m.x + fx * (cos(g) * d + tam) - fy * sin(g) * d, y = m.y + fy * (cos(g) * d + tam) + fx * sin(g) * d; const R = hypot(x, y); if (R > 20.3) { x *= 20.3 / R; y *= 20.3 / R; } setCam(x, y, z, m.x + fx * tam, m.y + fy * tam, lz, fov, dt, 0); K.roll = roll; lay(max(1.2, hypot(x - m.x, y - m.y)), .35); });
    const tu = (R, z, n, c1 = c.mau) => { for (let j = 0; j < n; j++) { const e = random() * TAU, q = R * (.6 + .6 * random()), h = rnd(R * .6); hat(m.x + cos(e) * q, m.y + sin(e) * q, max(.1, z + h), -cos(e) * q * 2.4, -sin(e) * q * 2.4, -h * 2.4, j % 3 ? c1 : c.sang, .15, .42, 0, 0); } }, lui = (d, n = 0) => [m.x - fx * d - fy * n, m.y - fy * d + fx * n];
    const trong = u < M.giang; if (trong) anQuai(); else boss(); KK.toiD = max(KK.toiD, u < M.giang ? .62 : .62 * (1 - ease((u - M.giang) / .5))); for (const p of A.p) p.L = max(p.L, p.t + .1);
    // ấn trống đồng dưới chân suốt cảnh, mỗi chặng thêm một bậc
    { const n = u < M.hien ? 1 : u < M.than ? 2 : 3, w = 1 - ease((u - M.oai) / .8); H.an(m.x, m.y, 2.2 + 1.5 * ease(u / M.than), ease(u / .6), c.mau, c.phu, .8 * w, n); }

    if (u < M.than) {      // con thú: tụ khí, rồi thần thú nhập vào
      const w = ease(u / M.hien), nh = khuc(u, M.nhap, M.than - .12), tan = 1 - ease((u - M.than + .28) / .22); catPose(m, dt, { st: "tuluc", u: w }); mg.visible = u < M.than - .1; mg.position.z = .06 * w + .5 * ease(nh) + .02 * sin(t * 60) * w; if (!tan) mg.visible = false; tu(3.2, 1, 3 + floor(4 * w));
      if (once("mo")) { tieng("tuongtia", .9, .72); tieng("hien", .8, .55); quad(1, m.x, m.y, 1, 7, .4, .6, c.mau, .9); quad(3, m.x, m.y, .1, 1, 8, .8, c.phu, .8, true); chan(m.x, m.y, 1, .05, .7); K.punch = .8; }
      glow(m.x, m.y, 1, 1 + 2.2 * w, c.mau, .35 + .3 * w); for (let j = 0; j < 9; j++) { const e = j * TAU / 9 + t * .9, q = lerp(3.4, 1.7, w); if (u < M.hien && cos(e) * fx + sin(e) * fy > .1) continue; /* chừa trống phía ống kính */ H.lua(m.x + cos(e) * q, m.y + sin(e) * q, 0, .55, .7 + 1.3 * w, c.mau, .9 * w, j); }
      if (u < M.hien) { may("b0", .42 - .5 * w, 2.7 - .75 * w, .95, .98, 40, .05 * w); if (u > M.hien - .16 && once("mat")) { quad(2, m.x + fx * .7, m.y + fy * .7, 1.1, .3, 3.4, .2, C.trang, .9, false, 4); tieng("nechuan", .7, 1.3); } }
      else if (u < M.nhap) {      // thần thú khổng lồ hiện ra sau lưng, chồm lên gầm
        const v = khuc(u, M.hien, M.nhap), [x, y] = lui(4.8), sc = c.co * (.86 + .14 * out(v * 2)); Q.ve(c.thu, x, y, .15 * sin(t * 2), a, sc, { clip: "gam", u: .1 + .75 * v, hien: min(.94, ease(v / .4)), vien: c.mau, sang: 2.0 - .9 * v }); H.troi(1, ...lui(11), 4.6, 5.2, c.sang, c.phu, { a: .75 * ease(v * 3) }); glow(x, y, 3, 6, c.phu, .22);
        for (let j = 0; j < 8; j++) { const n = (j - 3.5) * 1.0; H.lua(...lui(5.6 + .3 * sin(j * 5), n), 0, 1.5, 2.8 + 1.4 * sin(j * 2.3) ** 2, c.phu, .85 * ease(v * 3), j * 1.7); } if (random() < .22) { const e = rnd(5); H.set(...lui(4 + rnd(2), e), 12, ...lui(3, e * .5), .1, .22, c.sang, .9, floor(t * 30)); }
        if (once("thu")) { tieng("songda", .8, .7); chop(.8); K.sh = .6; } if (v > .28 && once("gam")) { tieng("gamrong", 1, 1.05); tieng("trungnang", .8, .5); K.sh = 1.4; K.punch = 1; const [p, q] = lui(-.5); chan(p, q, 2.6, .08, .9, 1.3); for (let j = 0; j < 3; j++) quad(1, p, q, 3, 1 + j, 10 + 5 * j, .5 + .12 * j, j ? c.mau : C.trang, .7 - .15 * j); H.bui(m.x, m.y, .1, 14, [.42, .34, .28], { v: 9, s: 2.2, l: 1.1 }); } if (v > .28 && v < .85) K.sh = max(K.sh, .35);
        may("b1", -.42 + .40 * v, 8.2 - 1.0 * v, .55 + .25 * v, 2.35, 54, -.05 + .07 * v, -1.2);
      } else {      // chồm qua đầu, nhập vào người
        const v = khuc(u, M.nhap, M.than - .10), [x, y] = lui(lerp(4.8, .1, v ** 1.2)), sc = c.co * lerp(1, .42, v * v); if (v < 1) Q.ve(c.thu, x, y, 1.0 * sin(PI * v), a, sc, { clip: "vo", u: .15 + .6 * v, hien: 1 - .55 * v * v, vien: c.sang, sang: 1.4 + 5 * v * v }); tu(4.5, 1.1, 8, c.sang); glow(m.x, m.y, 1.2, 1 + 5 * v * v, c.sang, .8 * v);
        for (let j = 0; j < 5; j++) { const Pd = []; for (let k = 0; k <= 14; k++) { const s = k / 14, e = j * TAU / 5 + t * 7 - (1 - s) * 2.4, q = (3.6 * (1 - s) + .3) * (1 - .5 * v); Pd.push([m.x + cos(e) * q, m.y + sin(e) * q, .3 + 1.2 * s + .7 * (1 - s) * sin(j * 2)]); } H.dai(Pd, .15, c.sang, c.mau, .9 * v, 1, j); }
        if (once("nhap")) tieng("laotoi", .9, .8); may("b2", 1.15 - .2 * v, 8.6 - 3.6 * v, 1.1, 2.5 - 1.1 * v, 54, .06, -1.9 * (1 - v));
      }
      if (u > M.than - .16 && once("chop")) { flash.c = "#fff4d8"; flash.a = .85; tieng("songda", 1, .5); tieng("thaden", .9, .8); K.sh = 1.6; }
      return;
    }

    // ---- từ đây là thân người
    const bay = u < M.nhay ? .95 * ease((u - M.than) / .8) + .05 * sin(t * 2.6) : u < M.giang ? lerp(.95, 3.4, out(khuc(u, M.nhay, M.nhay + .24))) * (1 - khuc(u, M.nhay + .24, M.giang) ** 2) : 0; mg.visible = false;
    let cl = "bien", p = khuc(u, M.than, M.giap), mon = {}, nh = .12, sang = 1, hien = 1; if (u >= M.giap) { cl = "mac"; p = khuc(u, M.giap, M.nhay); } if (u >= M.nhay) { cl = "dap"; p = u < M.giang ? .16 * khuc(u, M.nhay, M.giang) : lerp(.2, 1, khuc(u, M.giang, M.oai + .15)); nh = .1; } if (u >= M.oai + .15) { cl = "gam"; p = lerp(.10, .92, khuc(u, M.oai + .15, M.oai + .95)); nh = .15; } if (u >= M.oai + .80) { cl = "oai"; p = (u - M.oai) / 1.6; nh = .22; }
    if (u < M.giap) { hien = lerp(.30, 1, ease(p * 1.7)); sang = lerp(6, 1.1, ease((p - .25) / .7)); } else sang = .8 + .3 * sin(t * 9);
    MON.forEach((k, j) => { const t0 = M.giap + j * M.buoc, w = khuc(u, t0 - .10, t0 + .17); if (w <= 0) return; const e = 1 - w ** 1.6, sau = u - t0 - .17; mon[k] = { o: e < .004 ? 0 : e, hien: min(1, w * 2.2), vien: sau < .3 ? c.sang : c.mau, sang: w < 1 ? 3 : .7 + 5 * Math.exp(-max(0, sau) * 9) };
      if (w < 1 && w > .1) { const n = TAM[k], q = TU[k], Pd = []; for (let s = 0; s <= 10; s++) { const l = e + (1 - s / 10) * .5, X = (n[0] + q[0] * l) * S, Y = (n[1] + q[1] * l) * S; Pd.push([m.x - fx * Y - fy * X, m.y - fy * Y + fx * X, max(.05, bay + (n[2] + q[2] * l) * S)]); } H.dai(Pd, .32, c.sang, c.mau, .9, 0, j); }
      if (sau >= 0 && once("khop" + k)) { const z = bay + TAM[k][2] * S; tieng("trungnang", .75, 1.25 + j * .09); tieng("hoanhao", .5, .7 + j * .12); quad(2, m.x + fx * .4, m.y + fy * .4, z, .4, 3.6, .18, C.trang, .85, false, 3); quad(1, m.x, m.y, z, .4, 3.2, .3, c.mau, .9); for (const n of k === "tay" || k === "vai" || k === "chan" ? [-.45, .45] : [0]) burst(m.x - fy * n + fx * .3, m.y + fx * n + fy * .3, z, 20, j % 2 ? c.sang : c.mau, { v: 7, s: .13, l: .55, g: -9 }); K.sh = .5; K.punch = .6; chan(m.x, m.y, z, .025, .35); } });
    if (u >= M.choang - .08) { const w = khuc(u, M.choang - .08, M.choang + .28); mon.choang = { o: 0, hien: w, vien: c.sang, sang: 1 + 3 * (1 - w) }; if (once("ao")) { tieng("ne", 1, .6); tieng("laotoi", .7, 1.3); H.bui(m.x, m.y, .4, 10, [.5, .4, .3], { v: 6, s: 1.6, l: .8 }); for (let j = 0; j < 40; j++) { const e = rnd(1.2); hat(m.x - fx * .5 - fy * e, m.y - fy * .5 + fx * e, bay + .3 + 1.6 * random(), -fx * 6 + rnd(2), -fy * 6 + rnd(2), 1 + rnd(1), j % 2 ? c.mau : c.phu, .16, .7, 0); } } }
    if (coN) { dat(m.x, m.y, bay, a); mac(i, Object.assign(doi(i, cl, p, dt, nh), { hien, vien: u < M.giap ? c.sang : c.mau, sang }), mon); } else { catPose(m, dt, { st: "tuluc", u: 1 }); mg.visible = true; mg.position.z = bay; }
    // cột lửa, dải lửa xoắn, tàn lửa bốc lên
    if (u < M.giang) { const w = min(1, (u - M.than + .1) * 5), yeu = u < M.giap ? 1 : .42; H.cot(m.x, m.y, 0, 1.35 + .1 * sin(t * 17), 15, c.mau, c.phu, .75 * w * yeu, 1); H.cot(m.x, m.y, 0, 2.2, 13, c.sang, c.phu, .30 * w * yeu, 0); for (let j = 0; j < 3; j++) { const Pd = []; for (let k = 0; k <= 22; k++) { const s = k / 22, e = j * TAU / 3 + t * 5 + s * 5.2, q = 1.5 + .5 * sin(s * 4 + j); Pd.push([m.x + cos(e) * q, m.y + sin(e) * q, .1 + 3.8 * s]); } H.dai(Pd, .22, c.sang, c.phu, .8 * yeu, 1, j + 3); } for (let j = 0; j < 3; j++) { const e = random() * TAU, q = 1.2 + random(); hat(m.x + cos(e) * q, m.y + sin(e) * q, random() * 2, -sin(e) * 3, cos(e) * 3, 3 + 4 * random(), j ? c.mau : c.phu, .15, .8, 0, .2); } glow(m.x, m.y, bay + 1.3, 3.6, c.phu, .22); }
    if (u < M.giap) may("b3", 1.0 - 1.35 * ease(p), 5.0 - 1.5 * p, .45 + .9 * p, 1.1 + .75 * p, 50, .05 * (1 - p));
    else if (u < M.choang - .08) { const j = min(5, floor((u - M.giap + .10) / M.buoc)), w = (u - M.giap + .10 - j * M.buoc) / M.buoc, B = [[.5, 2.5, .55, .55, 46], [-.75, 2.5, 1.25, 1.12, 46], [.25, 2.7, 1.7, 1.75, 46], [-.55, 3.1, 1.75, 1.55, 48], [.85, 2.7, 2.5, 2.05, 46], [-.15, 2.3, 2.45, 2.55, 44]][j]; may("m" + j, B[0] * (1 - .25 * w), B[1] - .18 * w, bay - .95 + B[2] + .55, bay - .95 + B[3] + .35 + .15 * (j > 0), B[4], (j % 2 ? -1 : 1) * .05); }
    else if (u < M.nhay) { const w = khuc(u, M.choang - .08, M.nhay); may("b5", 2.85 - .6 * w, 4.4, 1.7, 2.15, 54, -.06); }
    else if (u < M.giang) { if (once("bat")) { tieng("nhay", 1, .7); tieng("laotoi", .9, .7); H.bui(m.x, m.y, .1, 10, [.42, .34, .28], { v: 7, s: 1.8, l: .8 }); } may("b6", .35, 5.6, .5, 1.3 + bay * .72, 58, .05); }
    else {
      const s = u - M.giang; if (once("giang")) { tieng("songda", 1, .55); tieng("trungnang", 1, .5); tieng("thaden", 1, .6); flash.c = "#fff"; flash.a = .30; K.sh = 2; K.punch = 1.3; chan(m.x, m.y, .5, .10, 1, 1.5); vong(m.x, m.y, 1, 20, 2.6, 1.0, c.mau); vong(m.x, m.y, .5, 13, 1.6, .7, c.sang); quad(1, m.x, m.y, .12, 1, 30, .8, c.mau, 1, true); quad(3, m.x, m.y, 1, 1, 13, .6, c.sang, .8); burst(m.x, m.y, .4, 90, c.mau, { v: 15, s: .24, l: 1.2, up: 1.3 }); burst(m.x, m.y, .4, 50, c.phu, { v: 9, s: .3, l: 1.5, up: 1.6 }); H.bui(m.x, m.y, .1, 26, [.44, .36, .29], { v: 12, s: 2.8, l: 1.5 }); Q.da(m.x, m.y, .1, 22, { v: 9, s: .5, len: 1.1, ban: 1, vien: c.phu }); chop(.7); }
      H.nut(m.x, m.y, 5.6, out(s / .22), c.phu, (1 - ease((s - .9) / .8)) * .95, 2.3); H.cot(m.x, m.y, 0, 1.5 + 2 * s, 14, c.sang, c.phu, .9 * (1 - ease(s / .5)), 0); for (let j = 0; j < 14; j++) { const e = j * TAU / 14, q = 2.2 + 2.4 * out(s / .6); H.lua(m.x + cos(e) * q, m.y + sin(e) * q, 0, 1.0, 1.9, c.mau, .95 * (1 - ease((s - .7) / .8)), j); }
      if (u >= M.oai + .33 && once("rong")) { tieng("gamrong", 1, .95); tieng("hien", .8, .8); K.sh = 1.3; chan(m.x + fx, m.y + fy, 2.2, .08, .9, 1.3); for (let j = 0; j < 3; j++) quad(1, m.x + fx * .7, m.y + fy * .7, 2.2, .6 + j, 8 + 5 * j, .45 + .12 * j, j ? c.mau : C.trang, .7 - .16 * j); }
      if (u > M.oai + .33 && u < M.oai + .8) K.sh = max(K.sh, .28);
      if (u < M.oai) may("b7", .5, 6.2, .6, 1.2, 56, .07 * (1 - s)); else { const w = khuc(u, M.oai, M.T); may("b8", -.45 + .3 * w, 4.6 - 1.2 * ease(w), .6 + .75 * w, 1.6 + .08 * w, 50, -.04 * (1 - w)); }
    }
  }
  /** trở lại dạng thú: người tan thành tàn lửa */
  function het(A) { const i = id(A), c = i && CON[i], m = A.m; truoc = -1; bong = []; if (!c) return; if (co(A)) tan = { t: 0, x: m.x, y: m.y, z: m.z, a: ma, i, clip: clip || "dung", u: cu ? cu.u : 0 }; tieng("nosen", .8, .8); quad(3, m.x, m.y, m.z + 1, .6, 6, .6, c.mau, .9); burst(m.x, m.y, m.z + 1.2, 50, c.mau, { v: 5, g: 2, l: 1.3 }); clip = ""; cu = null; }
  let tan = null; function sau(dt) { for (const e of KEO) if ((e.t += dt) < e.L) e.f(e.t / e.L, e.t); KEO = KEO.filter(e => e.t < e.L); if (!tan) return; tan.t += dt; const w = 1 - tan.t / .7, c = CON[tan.i]; if (w <= 0) { tan = null; return; } dat(tan.x, tan.y, tan.z + .5 * (1 - w), tan.a); mac(tan.i, { clip: tan.clip, u: tan.u, hien: w * .9, vien: c.sang, sang: 2.4 }); }
  function on(n, d, A) {
    const i = id(A), c = i && CON[i], m = A.m; if (!c) return; if (n === "thanhet") het(A); else if (n === "bienxong") { K.cut = true; clip = ""; cu = null; truoc = -1; ma = m.a; flash.a = 0; }
    else if (n === "thanday") { quad(3, m.x, m.y, m.z + .9, .6, 6.5, .8, c.mau, 1); quad(1, m.x, m.y, .1, .5, 8, .7, c.phu, .9, true); burst(m.x, m.y, m.z + .8, 34, c.mau, { v: 6, g: 1, l: .9 }); }
    else if (n === "thandau") { quad(2, m.x, m.y, m.z + 1.3, .6, 3.6, .2, c.sang, .8); burst(m.x, m.y, m.z + 1.3, 18, c.sang, { v: 8, s: .14, l: .5, g: -9 }); K.sh = max(K.sh, .5); }
    else if (n === "thanchieu" && d.k !== "khung") { const { x, y, r: R } = d, nho = d.k === "dap" || d.k === "bong"; if (d.k === "tan") { burst(x, y, 1.1, 26, c.mau, { v: 4, s: .2, g: 3, l: .8 }); quad(3, x, y, 1.1, .4, 4, .35, c.mau, .7); return; } if (d.k === "nhay") { quad(1, x, y, .1, .4, 6, .4, c.mau, .9, true); quad(1, x, y, .5, .3, 4, .3, c.sang, .7, true); H.bui(x, y, .1, 5, [.42, .34, .28], { v: 4, s: 1.2, l: .6 }); for (let j = 0; j < 14; j++) hat(x + rnd(.4), y + rnd(.4), .1, rnd(2), rnd(2), 5 + 5 * random(), j % 2 ? c.mau : c.phu, .16, .6, -4); return; }      /* còn lại: đấm, đáp, bóng lửa nổ */
      const hat0 = random() * 9; vong(x, y, .4, R * (nho ? 1.2 : 1.6), nho ? .8 : 1.5, .5, c.mau); quad(1, x, y, .12, .6, R * 3, .45, c.mau, .9, true); quad(2, x, y, .7, .5, nho ? 4 : 6, .18, c.sang, .8, false, 2); burst(x, y, .3, nho ? 24 : 44, c.mau, { v: nho ? 8 : 12, s: .2, l: .8, up: 1.4 }); H.bui(x, y, .1, nho ? 6 : 12, [.42, .34, .28], { v: 7, s: 1.8, l: .9 }); Q.da(x, y, .1, nho ? 5 : 12, { v: 7, s: .35, len: 1.1, vien: c.phu }); K.sh = max(K.sh, nho ? .5 : 1.1); if (!nho) { K.punch = max(K.punch, .5); chan(x, y, .4, .05, .5); } keo(nho ? .7 : 1.1, (u, s) => { if (d.k !== "bong") H.nut(x, y, R, out(s / .16), c.phu, 1.1 * (1 - ease(u * 1.1)), hat0); if (!nho) for (let j = 0; j < 9; j++) { const e = j * TAU / 9 + hat0, q = R * .8 * out(s / .3); H.lua(x + cos(e) * q, y + sin(e) * q, 0, .8, 1.6, c.mau, 1 - u, j); } if (d.k === "bong") H.cot(x, y, 0, .8 + 1.2 * out(u * 2), 6, c.sang, c.phu, 1 - ease(u), 1); }); }
    else if (n === "thanchieu") { const [x, y] = dir(m.a), mx = m.x - x * 1.5, my = m.y - y * 1.5, ga = m.a, z0 = m.z + 2.7; keo(.75, u => { Q.ve(c.thu, mx + x * 1.9, my + y * 1.9, z0, ga, 1.25, { clip: "gam", u: .22 + .5 * u, hien: min(1, u * 8) * (1 - ease((u - .55) / .45)), vien: c.mau, sang: 2.2 }); for (let j = 0; j < 4; j++) { const w = clamp((u - j * .1) / .55); if (w > 0 && w < 1) H.vanh(mx + x * (2 + 7 * w), my + y * (2 + 7 * w), 4.2 - 2.6 * w, x, y, -.3, .5 + 2.8 * w, c.sang, c.phu, 1 - w, .14); } }); for (let j = 0; j < 4; j++) quad(1, m.x + x * (1 + j * 1.6), m.y + y * (1 + j * 1.6), 1.6, .8 + j * .6, 8 + 4 * j, .4 + .08 * j, j ? c.mau : C.trang, .8 - .15 * j); quad(3, d.x, d.y, d.z, 1, 7, .6, c.sang, .9); chan(m.x + x * 2, m.y + y * 2, 1.6, .06, .6); K.sh = max(K.sh, 1); }
  }
  return { nap, co, ve, dung, canh, sau, on, trongTuyet, CON, xoa() { tan = null; KEO = []; bong = []; truoc = -1; clip = ""; cu = null; } };
};
})(typeof self !== "undefined" ? self : this);
