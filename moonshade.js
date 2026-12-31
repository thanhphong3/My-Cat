/* Moonshade: Ink Lotus's shadow under the blood moon, a small opponent as fast as the cat itself. Game rules only, nothing touching the screen.
   free_roam.js calls: buoc() every frame, trung() when about to be hit (returning false blocks the hit), biPhan() when countered, luoi() for the moon blades.
   Attacks: vo (lunge with a slash combo), dao (throws a moon blade, can be clawed back), nhao (diving pounce), thu (guard stance: don't claw, use a palm strike),
   phanthan (four shadows dash past in turn), nguyet (blood moon: long slashes across the whole pond). */
(function (root) {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y), turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const RA = 21, G = 26, THAN = 1.15;      // THAN: how high the body center is above the feet
  const TUDO = { nghi: 1, met: 1, loang: 1, choang: 1, gam: 1, thu: 1, vo: 1, dao: 1, phankich: 1 };      // when standing on the water, subject to gravity and knockback
  const MEM = { nghi: 1, met: 1, loang: 1, choang: 1 };      // when hit, it flinches
  const ke = (A, k, d = {}) => A.emit("anh", { k, x: A.b.x, y: A.b.y, z: A.b.z + THAN, a: A.b.a, ...d });
  const nhip = A => A.L.nhip * (A.b.pha > 1 ? .9 : 1);
  /** fan-shaped area in front of a slash */
  const quat = (A, T, r, g, dmg, o = {}) => { const b = A.b, h = { id: ++A.id, k: "quat", x: b.x, y: b.y, a: b.a, g, r, t: 0, T, dmg, cao: 2, src: "vuot", once: true, by: true, ...o }; A.h.push(h); return h; };
  /** straight-line slash: telegraphed T seconds ahead, then cuts in a blink */
  const duong = (A, x, y, a, r, w, T, dmg, o = {}) => { const h = { id: ++A.id, k: "duong", x, y, a, r, w, t: 0, T, dmg, src: "vuot", by: true, ...o }; A.h.push(h); return h; };
  const giu = b => { const r = hyp(b.x, b.y); if (r > RA - 1) { b.x *= (RA - 1) / r; b.y *= (RA - 1) / r; } };
  /** if the cat claws repeatedly without changing moves, the boss reads it. Returns true when it's time to react; afterwards it must wait cho seconds before reading again */
  function doc(A, so = DOC.so, cho = DOC.cho) { const b = A.b; b.docN = A.t - (b.docT || -9) < 1.5 ? (b.docN || 0) + 1 : 1; b.docT = A.t; if (b.docN < so || A.t < (b.docC || 0)) return false; b.docN = 0; b.docC = A.t + cho; return true; }
  const DOC = { so: 3, cho: 9, ho: .45 };      // so: how many hits in a row get read; cho: how long before reading again; ho: a freshly raised guard only blocks and doesn't counter yet, so a stray claw isn't punished unfairly
  const xoaBong = A => { A.bong = []; A.b.an = 0; };

  function dau(A) { A.m.y = -4.2; Object.assign(A.b, { x: 0, y: 6, z: 14, a: 0, ha: 0, vx: 0, vy: 0, vz: 0, an: 0, spd: 0, giat: 0, vong: 1, don: 0, chanT: 0 }); A.bong = []; }
  function trung(A, dmg, o) {
    const b = A.b, m = A.m; if (o.tuyet) return dmg;
    if (b.st === "thu" && !b.no) {
      if (o.loai === "chuong" || o.k === "phandon") { b.no = true; A.dem.thu = (A.dem.thu || 0) + 1; A.score += 800; A.themNo(10); b.the += 55; ke(A, "vothu"); A.set("loang", 1.6); return dmg * 1.6; }
      ke(A, "chan", { d: o.k }); if (o.k === "sen" || o.k === "phan" || b.t < b.ho) return false; b.no = true; b.t = 0; b.st = "phankich"; b.fired = false; b.mk = null; A.emit("quai", "phankich"); return false;
    }
    if (b.an) return false; if (b.st === "nghi" && o.vuot && doc(A)) { b.no = false; A.set("thu"); b.ho = DOC.ho; ke(A, "chan", { d: "doc" }); return dmg * .5; }      // gets read when clawed repeatedly: raise guard at once
    b.giat = .16; const l = hyp(b.x - m.x, b.y - m.y) || 1, nang = o.nang, v = nang ? 9 : 2.6;
    if (MEM[b.st]) { b.vx = (b.x - m.x) / l * v; b.vy = (b.y - m.y) / l * v; }
    if (b.st === "choang" && A.mode === "danh") {      // while stunned: heavy hits launch it, light hits keep it airborne, a dive slams it into the water
      if (o.k === "bo" || o.k === "bodat") { if (b.z > .4) { b.vz = -34; b.nen = true; } } else if (nang && b.z < .7) { b.vz = 13; b.vx *= .25; b.vy *= .25; ke(A, "tung"); } else if (b.z > .3) { b.vz = Math.max(b.vz, 4.6); b.vx *= .4; b.vy *= .4; }
    }
    return dmg;
  }
  function biPhan(A) { const b = A.b, m = A.m, l = hyp(b.x - m.x, b.y - m.y) || 1; for (const h of A.h) if (h.by) h.L = 0; if (A.bong.length) { b.x = m.x + dir(m.a)[0] * 2.4; b.y = m.y + dir(m.a)[1] * 2.4; giu(b); } xoaBong(A); b.mk = null; b.z = Math.min(b.z, .5); if (b.st !== "choang") A.set("loang", 1.15); b.vx = (b.x - m.x) / l * 12; b.vy = (b.y - m.y) / l * 12; }

  function buoc(A, dt) {
    const b = A.b, m = A.m, N = nhip(A), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy) || .01, to = ang(dx, dy), [tx, ty] = [dx / D, dy / D]; b.t += dt; b.giat -= dt; b.chanT -= dt; b.the = Math.max(0, b.the - dt * 2); const u = b.t, f = A.focus; let di = 0;
    if (b.st !== "phanthan" && b.st !== "phankich" && b.an) xoaBong(A); if ((b.st === "choang" || b.st === "loang") && u < .06) for (const h of A.h) if (h.by && !h.on) h.L = 0;      // while stunned, slashes not yet landed vanish
    const lao = (v, x, y) => { b.x += x * v * dt; b.y += y * v * dt; di = v; };
    if (b.st === "vao") { const w = clamp((A.mt - 1.05) / .5); b.z = 14 * (1 - w * w); if (w >= 1 && !b.fired) { b.fired = true; ke(A, "ha"); } b.a = b.ha = 0; return; }
    if (b.st === "nghi") {      // circle the cat, keeping a comfortable distance
      b.a = turn(b.a, to, 9 * dt); if ((b.don -= dt) <= 0) { b.don = .7 + A.rnd() * .9; b.vong = A.rnd() < .5 ? 1 : -1; } const xa = 5.6, k = clamp((D - xa) / 2, -1, 1), v = D > 9 ? 9 : 5.2; lao(v, tx * k - ty * b.vong * .8, ty * k + tx * b.vong * .8);
      if (u > b.T) A.set(A.pick([["vo", 4], ["dao", D > 5 ? 3 : 1.4], ["nhao", 2.4], ["thu", b.pha > 1 ? 2 : 0], ["phanthan", b.pha > 1 ? 2.6 : 0], ["nguyet", b.pha === 3 ? 3.2 : 0]]));
    } else if (b.st === "gam" || b.st === "choang" || b.st === "loang" || b.st === "met") {
      if (b.st === "gam") { b.a = turn(b.a, to, 6 * dt); b.vx = b.vy = 0; } else if (b.st === "choang" && b.z > .3 && A.mode === "danh" && (b.treo = (b.treo || 0) + dt) < 3.2) b.t -= dt * .7; if (b.st === "met") b.a = turn(b.a, to, 2 * dt); if (b.t > b.T && b.z < .2) A.set("nghi", (b.st === "met" ? .5 : .3) * A.L.nghi);
    } else if (b.st === "vo") {
      const n = Math.min(4, 1 + b.pha), T = (b.lai ? .46 : .78) * N;
      if (!b.n) {      // aim then dash straight in
        b.k = u / T; if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 10, 1, T, 0, { ma: true }); ke(A, "ngam"); }
        if (!b.fired) { b.a = turn(b.a, to, (u < T * .8 ? 10 : 0) * dt); const [x, y] = dir(b.a); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a, r: clamp(D + 1, 5, 17) }); if (u < T * .5) lao(2, -x, -y); if (u >= T) { b.fired = true; b.len = Math.min(17, Math.max(3, D - 1.5)); b.mk.L = 0; ke(A, "luot"); } }
        else { const [x, y] = dir(b.a), v = 34; lao(v, x, y); b.len -= v * dt; if (b.len <= 0 || (D < 2.4 && x * dx + y * dy > 0)) { b.mk = null; if (D > 6.5) A.set("met", .85); else { b.hut = Math.abs(x * dy - y * dx) > 1.7;      /* the cat has dodged out of the dash path: the first slash slows, enough to dodge again or counter */  b.n = 1; b.t = 0; b.fired = false; } } }
      } else {      // slash by slash, the last one heavier with a longer telegraph
        const cuoi = b.n === n, T1 = (cuoi && b.pha > 1 ? .64 : b.n === 1 ? b.hut ? .56 : .34 : .47) * N; b.k = u / T1; if (!b.mk) { b.mk = quat(A, T1, cuoi ? 4.4 : 3.7, cuoi ? 1.25 : 1.0, cuoi ? 16 : 11); b.nang = cuoi; }
        if (u < T1) { if (u < T1 * .7) b.a = turn(b.a, to, 9 * dt); const [x, y] = dir(b.a); if (D > 1.9) lao(cuoi ? 5 : 7.5, x, y); Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); }
        else if (!b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .13; ke(A, "vung", { n: b.n, nang: cuoi }); } else if (u > T1 + (cuoi ? .3 : .17)) { b.mk = null; b.fired = false; b.t = 0; if (++b.n > n) { A.set("met", 1.25); } }
      }
    } else if (b.st === "dao") {
      const T = .55 * N, dot = b.pha > 2 ? 2 : 1, soi = b.pha > 1 ? 5 : 3; b.k = u / T; b.a = turn(b.a, to, 8 * dt); if (u < .3 && !b.n && D < 9) lao(13 * (1 - u / .3), -tx, -ty);
      if (u > T && b.n < dot) { b.n++; b.t = .12; for (let i = 0; i < soi; i++) nem(A, b.a + (i - (soi - 1) / 2) * .30, 14 + b.pha); ke(A, "nem"); } if (b.n >= dot && u > .75) A.set("nghi", .8 * A.L.nghi);
    } else if (b.st === "nhao") {
      const T0 = .42 * N, T = .95 * N; b.k = u / T0; if (u < T0) b.a = turn(b.a, to, 9 * dt); else { if (!b.mk) { b.mk = A.warn(m.x, m.y, 3.1, T, 17, "nhao", b.pha > 1 ? 10 : 0); b.x0 = b.x; b.y0 = b.y; ke(A, "nhay"); }
        const w = clamp((u - T0) / T); if (w < .6) { const k = 1 - Math.exp(-dt * 7), r = hyp(m.x, m.y), s = r > RA - 1.5 ? (RA - 1.5) / r : 1; b.mk.x += (m.x * s - b.mk.x) * k; b.mk.y += (m.y * s - b.mk.y) * k; } const e = w * w * (3 - 2 * w); b.x = lerp(b.x0, b.mk.x, e); b.y = lerp(b.y0, b.mk.y, e); b.z = 6.2 * 4 * w * (1 - w); b.a = turn(b.a, ang(b.mk.x - b.x, b.mk.y - b.y), 8 * dt);
        if (w >= 1) { b.z = 0; b.vz = 0; b.mk = null; ke(A, "nen"); if (b.pha > 2 && !b.n) { b.n = 1; b.t = T0 * .55; } else A.set("met", 1.05); } }
    } else if (b.st === "thu") { b.k = u / 1.7; b.a = turn(b.a, to, 12 * dt); if (!b.fired) { b.fired = true; ke(A, "thu"); } if (D > 4.5) lao(2.4, tx, ty); if (u > 1.7) { A.set("vo"); b.lai = true; return; } }
    else if (b.st === "phankich") {      // clawed into the guard: vanish and reappear behind the cat
      const T = .55 * N, w = .22; b.k = (u - w) / T; if (u < w) { if (!b.an) { b.an = 1; ke(A, "bien"); } } else {
        if (b.an) { const [x, y] = dir(m.a); b.x = m.x - x * 2.7; b.y = m.y - y * 2.7; giu(b); b.a = b.ha = ang(m.x - b.x, m.y - b.y); b.an = 0; ke(A, "hien"); b.mk = quat(A, T, 4.4, 1.2, 16); b.nang = true; } if (u < w + T) { if (u < w + T * .6) { b.a = turn(b.a, to, 5 * dt); b.mk.a = b.a; } } else if (!b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .13; ke(A, "vung", { n: 1, nang: true }); } if (u > w + T + .3) { b.mk = null; A.set("met", 1.2); } }
    } else if (b.st === "phanthan") {      // four shadows surround and dash past in turn; the last one is real
      const n = 4, T = .95 * N, cach = .52 * N;
      if (!A.bong.length) { b.an = 1; b.z = 0; ke(A, "bien"); const a0 = A.rnd() * TAU, r = hyp(m.x, m.y), s = r > 12 ? 12 / r : 1; for (let i = 0; i < n; i++) { const a = a0 + (i * 2.4), x = m.x * s + Math.cos(a) * 7.6, y = m.y * s + Math.sin(a) * 7.6, B = { x, y, a: ang(m.x - x, m.y - y), t: 0, T: T + i * cach, that: i === n - 1, x0: x, y0: y }; B.h = duong(A, x, y, B.a, 15.5, 1, B.T, 12, { tre: i * cach }); A.bong.push(B); } ke(A, "bong"); }
      let con = 0; for (const B of A.bong) { B.t += dt; if (B.t < B.T - .24) { B.a = turn(B.a, ang(m.x - B.x, m.y - B.y), 7 * dt); B.h.a = B.a; } else if (B.t > B.T) { const w = clamp((B.t - B.T) / .2), [x, y] = dir(B.a); B.x = B.x0 + x * 15.5 * w; B.y = B.y0 + y * 15.5 * w; if (!B.no) { B.no = true; ke(A, "chem", { x: B.x0, y: B.y0, z: THAN, a: B.a, r: 15.5 }); } B.xong = B.t > B.T + .2; } if (!B.xong) con++; if (B.that) { b.x = B.x; b.y = B.y; b.a = b.ha = B.a; giu(b); } }
      if (!con) { xoaBong(A); A.set("met", 1.35); ke(A, "hien"); }
    } else if (b.st === "nguyet") {      // rise into the blood moon, three volleys of long slashes across the pond
      const T = 1.0 * N, T1 = 1.05 * N, cach = .95 * N, dot = 3; b.k = u / T; const k = 1 - Math.exp(-dt * 4); b.x += (0 - b.x) * k; b.y += (5 - b.y) * k; b.z += (6 - b.z) * k; b.a = turn(b.a, to, 5 * dt); if (!b.fired) { b.fired = true; b.goc = A.rnd() * Math.PI; for (const p of A.p) if (p.k === "dao" && !p.phan) p.L = 0; ke(A, "nguyet"); }
      if (b.n < dot && u > T + b.n * cach) { const a = b.goc + b.n * 1.05, [x, y] = dir(a); if (b.n < 2) for (let i = -2; i <= 2; i++) { const cx = m.x - y * i * 5.4, cy = m.y + x * i * 5.4; duong(A, cx - x * 26, cy - y * 26, a, 52, 1.05, T1, 14, { dai: true }); } else for (let i = 0; i < 4; i++) { const e = a + i * Math.PI / 4, [p, q] = dir(e); duong(A, m.x - p * 26, m.y - q * 26, e, 52, .95, T1 * 1.15, 14, { dai: true }); } b.n++; ke(A, "ve", { n: b.n }); }
      if (u > T + (dot - 1) * cach + T1 * 1.15 + .35) { b.vz = -14; A.set("met", 1.9); }
    }
    if (!["vo", "nhao", "phankich"].includes(b.st)) b.mk = null; if (b.st !== "vo") b.lai = false; if (b.st !== "thu") b.ho = 0; if (b.st !== "choang") b.treo = 0;      /* treo: keeping it airborne only extends the stun for a while */
    if (TUDO[b.st]) {      // gravity, knockback momentum
      if (b.z > 0 || b.vz > 0) { b.vz -= (b.st === "choang" && b.vz > -20 ? 17 : G) * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; if (b.nen) { b.nen = false; b.vz = 5.5; ke(A, "nenxuong"); } else { if (b.vz < -5) ke(A, "roi"); b.vz = 0; } } } const q = Math.exp(-dt * (b.z > .2 ? 1.2 : 6)); b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt;
    } else { b.vx = b.vy = 0; if (b.st !== "nguyet") b.vz = 0; }
    b.spd = di; b.ha = b.a; b.wf += di * dt; giu(b);
  }

  /* ---- moon blades: fly straight; jump over or claw back. When returned, Moonshade may volley it again, each rally faster and more painful */
  function nem(A, a, v) { const b = A.b, [x, y] = dir(a); A.p.push({ id: ++A.id, k: "dao", x: b.x + x * 1.2, y: b.y + y * 1.2, z: 1.05, vx: x * v, vy: y * v, vz: 0, a, t: 0, L: 2.8, qua: 0, dmg: 11 }); }
  function luoi(A, p, bd) {
    const b = A.b, m = A.m; p.t += bd;
    if (p.phan) {
      const v = 25 + 4 * p.qua, z = b.z + THAN, l = hyp(b.x - p.x, b.y - p.y, z - p.z) || 1; if (b.an) { p.L = 0; return; } p.x += (b.x - p.x) / l * v * bd; p.y += (b.y - p.y) / l * v * bd; p.z += (z - p.z) / l * v * bd; p.a = ang(b.x - p.x, b.y - p.y);
      if (l < 1.5) {
        const treo = A.p.some(q => q !== p && q.k === "dao" && q.qua > 0 && !q.L0), kha = [.92, .82, .66, .45][p.qua] || 0;
        if ((b.st === "nghi" || b.st === "dao") && !treo && p.qua < 4 && hyp(m.x - b.x, m.y - b.y) > 3 && (b.chanT <= 0 || p.qua) && A.rnd() < kha) { p.phan = p.troi = p.cham = false; p.qua++; p.t = 0; p.L = 3; p.dmg = 11 + 3 * p.qua; const d = hyp(m.x - p.x, m.y - p.y) || 1, w = 15 + 4.5 * p.qua; p.vx = (m.x - p.x) / d * w; p.vy = (m.y - p.y) / d * w; p.z = 1.05; b.a = ang(m.x - b.x, m.y - b.y); b.vungT = .3; if (b.st === "nghi") b.t = Math.min(b.t, b.T - .9); ke(A, "tra", { qua: p.qua }); }
        else { p.L = 0; b.chanT = .35; const q = p.qua; A.dem.tra = Math.max(A.dem.tra || 0, q); if (q > 1) { A.score += 600 * q; A.phongDo("phandon"); ke(A, "thangtra", { qua: q }); } A.hurtBoss(30 * (1 + .45 * q), 13 + 14 * q, p.x, p.y, p.z, { nang: true, k: "phan", sen: 6 }); }
      } return;
    }
    if (p.qua && !p.troi) { const l = hyp(m.x - p.x, m.y - p.y) || 1, v = hyp(p.vx, p.vy), k = 2.4 * bd; if (p.vx * (m.x - p.x) + p.vy * (m.y - p.y) < 0) p.troi = true;      /* once past the cat, keep going straight without circling back */  p.vx += ((m.x - p.x) / l * v - p.vx) * k; p.vy += ((m.y - p.y) / l * v - p.vy) * k; }
    p.x += p.vx * bd; p.y += p.vy * bd; p.a = ang(p.vx, p.vy); if (hyp(p.x, p.y) > RA + 8) p.L = 0;
    if (hyp(m.x - p.x, m.y - p.y) < .95 && Math.abs(m.z + .6 - p.z) < 1.0 && !p.cham) { if (A.dangPhan) { p.phan = true; p.t = 0; return "phan"; } p.cham = true; if (A.hurtCat(p.dmg, p.x - p.vx, p.y - p.vy, "dao")) p.L = 0; }
  }
  const api = { dau, buoc, trung, biPhan, luoi, quat, duong, doc, DOC, THAN };
  if (typeof module !== "undefined") module.exports = api; else root.HAnh = api;
})(typeof self !== "undefined" ? self : this);
