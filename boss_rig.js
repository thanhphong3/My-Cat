/* Rigs for Giáp Uyên and Đăng Long. Crab: each claw has shoulder, arm, pincer and two fingers solved by IK; six legs planted in the water, the feet stay put however the body tilts, lifting to step only when too far.
   No joint is non-uniformly scaled so the stone doesn't distort. scene3d.js calls: cua(...) once at setup, then tay(), chan() every frame. */
(function (root) {
root.HKhopBoss = function (THREE, { loXo }) {
  const { sin, cos, PI, abs, min, max, sqrt, hypot, random } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  /** split a mesh into connected pieces, grouped by chon(piece centre) -> group number; groups share the vertex table */
  function tach(g, chon, n) {
    const P = g.attributes.position, I = g.index.array, ma = new Map(), id = [], cha = [], f = x => { while (cha[x] !== x) x = cha[x] = cha[cha[x]]; return x; }; for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + "," + P.getY(i).toFixed(4) + "," + P.getZ(i).toFixed(4); if (!ma.has(k)) { ma.set(k, cha.length); cha.push(cha.length); } id.push(ma.get(k)); }
    for (let i = 0; i < I.length; i += 3) { cha[f(id[I[i]])] = f(id[I[i + 1]]); cha[f(id[I[i + 1]])] = f(id[I[i + 2]]); } const tam = new Map(); for (let i = 0; i < P.count; i++) { const r = f(id[i]), o = tam.get(r) || [0, 0, 0, 0]; o[0] += P.getX(i); o[1] += P.getY(i); o[2] += P.getZ(i); o[3]++; tam.set(r, o); }
    const nh = Array.from({ length: n }, () => []); for (let i = 0; i < I.length; i += 3) { const o = tam.get(f(id[I[i]])); nh[chon(o[0] / o[3], o[1] / o[3], o[2] / o[3])].push(I[i], I[i + 1], I[i + 2]); }
    return nh.map(L => { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(new Uint16Array(L), 1)); return h; });
  }
  const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), D = V(), K = V(), G = V(), H = V(), A = V(), B = V();
  /** the joint's -y axis points along d, z axis toward len */
  const huong = (q, d, len) => { _y.copy(d).negate(); _z.copy(len).addScaledVector(_y, -_y.dot(len)); if (_z.lengthSq() < 1e-4) _z.set(0, 1, 0).addScaledVector(_y, -_y.y); _z.normalize(); _x.crossVectors(_y, _z); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
  /** the middle joint of two segments l1, l2 linking root A to target B, bending toward cuc */
  const khuyu = (A, B, l1, l2, cuc, ra) => { D.copy(B).sub(A); let d = D.length() || .01; D.divideScalar(d); d = clamp(d, abs(l1 - l2) + .02, (l1 + l2) * .9995); const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); K.copy(cuc).addScaledVector(D, -cuc.dot(D)); if (K.lengthSq() < 1e-5) K.set(0, 0, 1); K.normalize(); B.copy(A).addScaledVector(D, d); return ra.copy(A).addScaledVector(D, l1 * c).addScaledVector(K, l1 * sqrt(1 - c * c)); };

  /** CS: crab size; buoc(x, y, strength): reported each time a leg plants in the water */
  function cua(C, CS, buoc) {
    const J = C.J, goc = C.roots[0], than = goc.userData.me, L1 = 2.05, L2 = 3.35, TAY = {}, LEN = V(0, 0, 1), cuc = V(), vai = V();
    for (const s of [1, -1]) { const o = J["TayCua" + s], me = o.userData.me, [gv, gt, gc] = tach(me.geometry, (x, y) => y > -.5 ? 0 : y > -1.6 ? 1 : 2, 3), canh = new THREE.Object3D(), cang = new THREE.Object3D(), mk = (g, cha, y) => { const e = new THREE.Mesh(g, C.mat); e.frustumCulled = false; e.position.y = y; cha.add(e); return e; }; me.geometry = gv; const mt = mk(gt, canh, 0), mc = mk(gc, cang, L1); goc.add(canh, cang); for (const u of [-1, 1]) { const k = J[`Kep${s}${u}`]; k.position.y += L1; cang.add(k); } TAY[s] = { o, canh, cang, mt, mc, v: {}, p: { x: s * 4, y: -4, z: 1 }, vai0: o.position.clone() }; }
    /** put claw tip of side s at point (x, y, z) in the body frame; w: spring frequency, mo: opening; when reach is short the shoulder leans in first and only then the arm stretches */
    function tay(s, x, y, z, mo, w, dt) {
      const a = TAY[s]; if (w) { loXo(a.p, a.v, "x", x, w, dt, .68); loXo(a.p, a.v, "y", y, w, dt, .68); loXo(a.p, a.v, "z", z, w, dt, .68); } else { Object.assign(a.p, { x, y, z }); a.v = {}; } B.set(a.p.x, a.p.y, a.p.z); vai.copy(a.vai0); H.copy(B).sub(vai); const xa = H.length(); H.divideScalar(xa || 1); vai.addScaledVector(H, clamp((xa - 4.6) * .35, -.25, .75)); const con = B.distanceTo(vai), dai = max(0, con - (L1 + L2) * .985), l1 = L1 + dai;
      cuc.set(s * (1.0 - .25 * clamp((a.p.z - 3) / 4)), .35, .75 - 1.1 * clamp((a.p.z - 3.4) / 3.5)); khuyu(vai, B, l1, L2, cuc, G); a.o.position.copy(vai); H.copy(G).sub(vai).normalize(); huong(a.o.quaternion, H, LEN); a.canh.position.copy(vai); a.canh.quaternion.copy(a.o.quaternion); a.mt.scale.y = l1 / L1; H.copy(B).sub(G).normalize(); a.cang.position.copy(G); huong(a.cang.quaternion, H, LEN); for (const u of [-1, 1]) J[`Kep${s}${u}`].rotation.x = -u * mo;
    }
    // legs: four vertex rings (hip, knee, shin, tip); the foot tip remembers where it's planted on the pond
    const T1_ = V(), T2_ = V(), CH = []; for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const o = J["ChanCua" + s + i], g = o.userData.me.geometry, pa = g.attributes.position.array, p0 = pa.slice(), na = Float32Array.from(g.attributes.normal.array, v => v / 127), n0 = na.slice(), c = [[0, 0, 0], [s * 1.5, 0, 1.1], [s * 2.3, 0, -.5], [s * 2.7, 0, -3.5]], tb = c.map(() => [0, 0, 0, 0]), w = new Float32Array(pa.length / 3); g.setAttribute("normal", new THREE.BufferAttribute(na, 3)); for (let j = 0; j < w.length; j++) { let k = 0, m = 99; c.forEach((q, n) => { const d = hypot(p0[j * 3] - q[0], p0[j * 3 + 2] - q[2]); if (d < m) { m = d; k = n; } }); w[j] = [0, .5, 1, 1][k]; const q = tb[k]; q[0] += p0[j * 3]; q[1] += p0[j * 3 + 1]; q[2] += p0[j * 3 + 2]; q[3]++; } const goi = V(...tb[1].slice(0, 3)).divideScalar(tb[1][3]), mui = V(...tb[3].slice(0, 3)).divideScalar(tb[3][3]);
      if (C.D && C.D.f === 2) { goi.set(...c[1]); mui.set(...c[3]); T1_.set(...c[0]).sub(goi).normalize(); T2_.set(...c[2]).sub(goi).normalize(); T1_.subVectors(T2_, T1_).normalize(); for (let j = 0; j < w.length; j++) w[j] = ease(((p0[j * 3] - goi.x) * T1_.x + (p0[j * 3 + 2] - goi.z) * T1_.z) / .9 + .5); }      // legs modelled with dense vertices: skin around the knee blends from thigh to shin
      CH.push({ s, i, o, g, pa, p0, na, n0, w, goi, mui, l1: goi.length(), l2: mui.distanceTo(goi), hong: o.position.clone(), nha: [s * [4.9, 5.7, 5.0][i], [-3.1, .3, 3.5][i]], P: V(), T: V(), S: V(), t: 1, nhom: (i + (s > 0 ? 0 : 1)) % 2, R1: new THREE.Matrix4(), R2: new THREE.Matrix4(), rong: 0 }); }
    const _b0 = new THREE.Matrix4(), _b1 = new THREE.Matrix4(), inv = new THREE.Matrix4(), phap = V(), T1 = V(), T2 = V();
    /** rotation taking direction a (leg plane pa) to direction b (plane pb) */
    const xoay = (R, a, pa, b, pb) => { const co = (M, d, n) => { _y.copy(d).normalize(); _x.crossVectors(_y, n).normalize(); _z.crossVectors(_x, _y); return M.makeBasis(_x, _y, _z); }; return R.copy(co(_b1, b, pb)).multiply(co(_b0, a, pa).transpose()); };
    const VT = { x: 0, y: 0, vx: 0, vy: 0, co: false };
    /** o: { x, y, a, z: body position, dt, ngay, bay: 0 standing, 1 hovering, choai: how far legs splay, cuon: curled into the belly, sau: sunk under water } ; call after goc has been positioned */
    function chan(o) {
      const NEN = -.55 + (o.sau || 0); goc.updateMatrix(); inv.copy(goc.matrix).invert(); const dt = o.dt, c = cos(o.a), sn = sin(o.a), ca = VT.co && !o.ngay && hypot(o.x - VT.x, o.y - VT.y) < 4; if (ca && dt > 1e-5) { const e = 1 - Math.exp(-dt * 12); VT.vx += ((o.x - VT.x) / dt - VT.vx) * e; VT.vy += ((o.y - VT.y) / dt - VT.vy) * e; } else VT.vx = VT.vy = 0; VT.x = o.x; VT.y = o.y; VT.co = true; const di = [CH.some(q => q.t < .7 && q.nhom === 0), CH.some(q => q.t < .7 && q.nhom === 1)], toc = hypot(VT.vx, VT.vy);
      for (const q of CH) {
        const lx = q.nha[0] * (1 + .16 * (o.choai || 0)), ly = q.nha[1] * (1 + .10 * (o.choai || 0)), X = o.x + (lx * c - ly * sn) * CS, Y = o.y + (lx * sn + ly * c) * CS; if (!ca) { q.P.set(X, Y, NEN); q.t = 1; q.rong = o.bay || 0; }
        const d = hypot(q.P.x - X, q.P.y - Y); if (q.t >= 1 && (d > (toc > 1.5 ? 1.5 : .95) && !di[1 - q.nhom] || d > 2.9)) { q.t = 0; q.S.copy(q.P); di[q.nhom] = true; q.l = clamp(.30 - .012 * toc, .13, .3); } if (q.t < 1) { q.t = min(1, q.t + dt / q.l); const u = ease(q.t), con = q.l * (1 - q.t) + .06; q.P.set(lerp(q.S.x, X + VT.vx * con, u), lerp(q.S.y, Y + VT.vy * con, u), NEN + 1.9 * sin(PI * q.t)); if (q.t >= 1 && !(o.bay > .3)) buoc(q.P.x, q.P.y, .5); }
        if (q.t >= 1) q.P.z = NEN; T1.copy(q.P).applyMatrix4(inv); const ph = o.t * 9 + q.i * 2.1 + q.s; B.set(q.s * (4.0 + .35 * sin(ph * .7)), q.nha[1] * .95 + .5 * sin(ph * .8), -2.2 + .55 * sin(ph)); if (o.cuon) B.lerp(T2.set(q.s * (.7 + .25 * sin(ph)), q.nha[1] * .45, -1.0 + .3 * sin(ph * .7)), o.cuon);      // when flipped over, curl the legs into the belly
         q.rong = lerp(q.rong, o.bay || 0, o.ngay ? 1 : 1 - Math.exp(-dt * 14)); B.lerpVectors(T1, B, ease(q.rong)); A.copy(q.hong); cuc.set(q.s * .55, (q.i - 1) * .22, 1); khuyu(A, B, q.l1, q.l2, cuc, G); G.sub(A); B.sub(A); q.o.position.copy(A); q.o.rotation.set(0, 0, 0);
        D.copy(B).sub(G); phap.crossVectors(q.goi, H.copy(q.mui).sub(q.goi)).normalize(); K.crossVectors(G, D).normalize(); xoay(q.R1, q.goi, phap, G, K); xoay(q.R2, H.copy(q.mui).sub(q.goi), phap, D, K); const a = q.R1.elements, b = q.R2.elements, { p0, pa, n0, na, w, goi } = q;
        for (let j = 0, i = 0; j < w.length; j++, i += 3) { const x = p0[i], y = p0[i + 1], z = p0[i + 2], u = x - goi.x, v = y - goi.y, r = z - goi.z, k = w[j], h = 1 - k, nx = n0[i], ny = n0[i + 1], nz = n0[i + 2]; for (let e = 0; e < 3; e++) { pa[i + e] = h * (a[e] * x + a[e + 4] * y + a[e + 8] * z) + k * (G.getComponent(e) + b[e] * u + b[e + 4] * v + b[e + 8] * r); na[i + e] = h * (a[e] * nx + a[e + 4] * ny + a[e + 8] * nz) + k * (b[e] * nx + b[e + 4] * ny + b[e + 8] * nz); } } q.g.attributes.position.needsUpdate = q.g.attributes.normal.needsUpdate = true;
      }
    }
    /** scaling applies only to the shell, around the body centre */
    const bep = q => { const r = 1 / sqrt(q); than.scale.set(r, r, q); than.position.z = 1.9 * (1 - q); };
    return { tay, chan, bep, TAY, VT };
  }
  return { cua };
};
})(typeof self !== "undefined" ? self : this);
