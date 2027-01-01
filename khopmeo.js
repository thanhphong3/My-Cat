/* Bộ khớp của mèo (Mặc Liên và Nguyệt Ảnh dùng chung). Mỗi chân có hai khớp thật (vai, khuỷu, bàn) giải bằng IK nên luôn dài đúng chừng đó, bàn chân gặp mặt nước thì bám lại.
   Thân và bốn chân là một lưới da liền nặn trong Blender (blender3d/meo.py), bọc quanh các khớp đó (luoi3d.js).
   Cột sống uốn được: ngực, đầu và hai chân trước xoay theo khớp "Nguc". Co giãn chỉ áp lên lưới thân nên đầu, tai và chân không bao giờ bị xô nghiêng.
   Tai, đuôi trễ theo chuyển động của thân (buoc). canh3d.js gọi: dung() một lần, buoc() mỗi khung hình, dat() mỗi khi đổi tư thế. */
(function (root) {
root.HKhopMeo = function (THREE, { setG }) {
  const { sin, cos, PI, abs, min, max, sqrt, acos, exp, hypot } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion();
  /* Tư thế gốc. f, p, q: góc vung, góc dang và góc quét ngang của chân trước; h: góc chân sau; r, g: tầm với của chân trước và chân sau (1 là duỗi, nhỏ hơn là co gối);
     e: 0 ngồi xổm, 1 đứng hoặc bay; bx, bz: uốn và vặn cột sống; vuot: móng vuốt bật ra; fly: đuôi thả về sau;
     spin, lan, quay, nhac: lộn nhào, xoáy quanh thân, xoay quanh trục đứng, nhấc cả người lên (bốn số này đi thẳng, không qua lò xo) */
  const SIT = { z: 0, pitch: 0, roll: 0, yaw: 0, spin: 0, lan: 0, quay: 0, nhac: 0, sq: 1, f1: -.08, p1: 0, f2: -.08, p2: 0, q1: 0, q2: 0, h1: 0, h2: 0, r1: 1, r2: 1, g1: 1, g2: 1, bx: 0, bz: 0, e: 0, nod: 0, turn: 0, tilt: 0, hk: .78, ear: 0, eye: 1, brow: 0, mouth: 0, fly: 0, amp: .1, puff: 1, vuot: 0 };
  /** những khớp có quán tính: chạy theo lò xo nên có lấy đà và dư âm thay vì dừng khựng */
  const LOXO = new Set(["z", "pitch", "roll", "yaw", "sq", "f1", "p1", "f2", "p2", "q1", "q2", "h1", "h2", "r1", "r2", "g1", "g2", "bx", "bz", "nod", "turn", "tilt"]);
  /** một bước lò xo tắt dần, tính đúng công thức nên bước dài mấy cũng không vọt */
  const loXo = (o, v, k, dich, w, dt, z = .72) => { const y = o[k] - dich, u = v[k] || 0, wd = w * sqrt(1 - z * z), a = exp(-z * w * dt), c = cos(wd * dt), s = sin(wd * dt); o[k] = dich + a * (y * c + (u + z * w * y) / wd * s); v[k] = a * (u * c - (z * w * u + w * w * y) / wd * s); };

  const TB = [1.20, -.10, -.18, -.24, -.28, -.26, -.16, .02, .16, .24, .28], N_DUOI = 11, LT = .235, LS = .245, VAI = [.118, -.185, .5], HONG = [.175, .085, .225], CHAN = V(0, .06, .30);
  function dung(meo, mg) {
    const J = meo.J, T = J.MacLien_Than, xoay = J.MeoXoay, D0 = meo.D, HL = root.HLuoi, daMoi = k => HL.da(THREE, setG, D0, D0.da[k], D0.xuong, D0.goc), khop = () => new THREE.Object3D(), luoi = (g, cha, ten) => { const o = new THREE.Object3D(), me = new THREE.Mesh(g, meo.mat); me.frustumCulled = false; me.name = ten; o.add(me); o.userData.me = me; cha.add(o); return o; };
    const meT = luoi(HL.nhan("meo.da", daMoi("meo"), true), T, "Da").userData.me, G_VUOT = HL.giai(THREE, setG, D0, D0.da.vuot);
    const nguc = J.Nguc = new THREE.Object3D(); nguc.rotation.order = "ZYX"; T.add(nguc); nguc.add(J.Dau); const co = J.Co = new THREE.Object3D(); nguc.add(co); const C = {};      // Co: chỗ đeo đồ ở cổ
    for (const s of [1, -1]) { nguc.add(J["BanChan" + s]); C[s] = { t: khop(), d: khop(), u: khop(), c: khop(), m: luoi(G_VUOT, nguc, "Mong") }; C[s].m.visible = false; }
    // da liền: phần thân nắn theo cột sống, tay chân theo xương (HLuoi.boc). MX: ma trận mười hai xương, tính trong khung thân
    const MX = D0.xuong.map(() => new Float32Array(16)), XI = Object.fromEntries(D0.xuong.map((t, i) => [t, i])), VX = V(), QXu = Qn(), Mx = new THREE.Matrix4(), S1 = V(1, 1, 1), datX = (ten, p, q, k = 1, ng = false) => { VX.copy(p); QXu.copy(q); if (ng) { VX.applyQuaternion(nguc.quaternion).add(nguc.position); QXu.premultiply(nguc.quaternion); } S1.set(1, 1, k); Mx.compose(VX, QXu, S1).toArray(MX[XI[ten]]); };
    const phu = d => { if (d.w0) return d; const { p0, n } = d; d.w0 = Float32Array.from({ length: n }, (_, i) => ease((p0[i * 3 + 2] - .10) / .46)); d.th0 = Float32Array.from(d.w0, (_, i) => ease((p0[i * 3 + 2] - .14) / .2) * ease((.62 - p0[i * 3 + 2]) / .14)); return d; };
    const P0 = V(), Qx = Qn(), Qg = Qn(), Qi = Qn(), Qp = Qn(), Qa = Qn(), Qb = Qn(), e = new THREE.Euler(), M = new THREE.Matrix4(), S = V(), D = V(), K = V(), G = V(), H = V(), X = V(), Y = V(), Z = V(), W = V(), tru = V(); let tho = 0;
    function nanThan(bx, bz, sq) {
      const d = phu(meT.geometry.userData.da), { p0, n0, wt, w0, th0, pa, na, n } = d, q = 1 / sqrt(sq), l = hypot(bx, bz) || 1e-6, kx = bx / l, kz = bz / l, ox = tru.x, oy = tru.y, oz = tru.z;
      for (let j = 0, i = 0; j < n; i += 3, j++) { if (wt[j] < .004) continue; const a = l * w0[j], c = cos(a), s = sin(a), f = q * (1 + tho * th0[j]), x = p0[i] * f - ox, y = p0[i + 1] * f - oy, z = p0[i + 2] * sq - oz, d = (kx * x + kz * z) * (1 - c); pa[i] = ox + x * c - kz * y * s + kx * d; pa[i + 1] = oy + y * c + (kz * x - kx * z) * s; pa[i + 2] = oz + z * c + kx * y * s + kz * d; const u = n0[i], v = n0[i + 1], w = n0[i + 2], m = (kx * u + kz * w) * (1 - c); na[i] = u * c - kz * v * s + kx * m; na[i + 1] = v * c + (kz * u - kx * w) * s; na[i + 2] = w * c + kx * v * s + kz * m; }
      return d;
    }
    /** quay sao cho trục -z của khớp chỉ theo d, mặt trước của khớp hướng về goi */
    const huong = (q, d, goi) => { Z.copy(d).negate(); Y.copy(goi).addScaledVector(Z, -goi.dot(Z)); if (Y.lengthSq() < 1e-5) Y.set(0, 1, .01).addScaledVector(Z, -Z.y - .01 * Z.z); Y.normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); return q.setFromRotationMatrix(M); };
    /** hai khúc xương từ A tới đích B, gối gập về phía goi; trả hướng của khúc dưới trong H */
    function haiKhuc(o1, o2, A, B, l1, l2, goi, co1 = 1, co2 = 1) {
      D.copy(B).sub(A); let d = max(.05, D.length()), k = 1; const L = (l1 + l2) * .996; D.divideScalar(d); if (d > L) { k = min(1.14, d / L); if (d > L * k) { d = L * k; B.copy(A).addScaledVector(D, d); } } l1 *= k; l2 *= k; const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), s = sqrt(1 - c * c);
      K.copy(goi).addScaledVector(D, -goi.dot(D)); if (K.lengthSq() < 1e-5) K.set(0, 1, 0); K.normalize(); G.copy(A).addScaledVector(D, l1 * c).addScaledVector(K, l1 * s); H.copy(G).sub(A).normalize(); o1.position.copy(A); huong(o1.quaternion, H, K); H.copy(B).sub(G).normalize(); o2.position.copy(G); huong(o2.quaternion, H, K); o1.scale.set(co1, co1, k); o2.scale.set(co2, co2, k); return G;
    }
    /** đưa điểm p (toạ độ trong khung có vị trí gốc go và hướng Q) lên khỏi mặt nước; trả độ bám 0..1 */
    const bam = (p, Q, Qn_, go, nuoc, r) => { W.copy(p).applyQuaternion(Q).add(go); const h = W.z - nuoc; if (h < r) { W.z = nuoc + r; p.copy(W).sub(go).applyQuaternion(Qn_); } return 1 - ease((h - r) / .10); };
    /** độ bám đổi dần theo thời gian: chân rời hay chạm đất thì bàn chân xoay qua vài khung hình, không bẻ gập trong một khung */
    const BAM = {}, diuBam = (k, b) => { const c = BAM[k]; return BAM[k] = c === undefined || D_.ngay ? b : c + clamp(b - c, -D_.eb, D_.eb); };
    const goX = V(), goN = V(), X_ = V(), QLAT = Qn().setFromAxisAngle(V(0, 0, 1), PI);
    /** áp tư thế p. d: { chop: mắt nhắm, tai: tai ngả theo gió, dn, dd: mảng lệch ngang và dọc của từng đốt đuôi, song: pha sóng đuôi } */
    function dat(p, d) {
      const sq = 1 + (p.sq - 1) * .62, nuoc = -mg.position.z / mg.scale.z, bx = p.bx, bz = p.bz; xoay.rotation.set(p.pitch + p.spin, p.roll + p.lan, p.yaw + p.quay); xoay.position.z = .45 + p.z + p.nhac; Qx.setFromEuler(xoay.rotation); T.scale.set(1, 1, 1);
      tru.set(CHAN.x, CHAN.y, CHAN.z * sq); { const l = hypot(bx, bz); if (l > 1e-5) Qg.setFromAxisAngle(X.set(bx / l, 0, bz / l), l); else Qg.identity(); } nguc.quaternion.copy(Qg); nguc.position.copy(tru).applyQuaternion(Qg).negate().add(tru); tho = d.tho || 0; const DA = nanThan(bx, bz, sq);
      goX.set(0, 0, -.45).applyQuaternion(Qx); goX.z += xoay.position.z; goN.copy(nguc.position).applyQuaternion(Qx).add(goX); Qp.copy(Qx).multiply(Qg); co.position.z = .64 * (sq - 1); J.Dau.position.set(0, -.06, .7 * sq); J.Dau.rotation.set(p.nod - p.hk * p.pitch - bx * .85, p.tilt, p.turn - bz * .5); const hs = 1 + (sq - 1) * .22; J.Dau.scale.set(1 / sqrt(hs), 1 / sqrt(hs), hs);
      for (const [s, phi, psi, q, h, r, gr] of [[1, p.f1, p.p1, p.q1, p.h1, p.r1, p.g1], [-1, p.f2, p.p2, p.q2, p.h2, p.r2, p.g2]]) {
        const c = C[s], ban = J["BanChan" + s], E = p.e, d_ = s > 0 ? "+" : "-";
        // chân trước, tính trong khung ngực
        e.set(phi, s * psi, s * q, "ZYX"); S.set(s * VAI[0], VAI[1], VAI[2] * sq); D.set(0, 0, -1).applyEuler(e); P0.copy(S).addScaledVector(D, .455 * r); Qi.copy(Qp).invert(); let b = bam(P0, Qp, Qi, goN, nuoc, .060); X_.set(s * .22, 1, 0).applyEuler(e); haiKhuc(c.t, c.d, S, P0, LT, LT, X_); ban.position.copy(P0); huong(Qa, H, K); b = diuBam(s, b); ban.quaternion.copy(Qa).slerp(Qi, b);
        datX("tren" + d_, c.t.position, c.t.quaternion, c.t.scale.z, true); datX("duoi" + d_, c.d.position, c.d.quaternion, c.d.scale.z, true); datX("ban" + d_, P0, ban.quaternion, 1, true);
        c.m.visible = p.vuot > .04; if (c.m.visible) { c.m.position.copy(P0); c.m.quaternion.copy(ban.quaternion); c.m.scale.setScalar(max(.01, min(1.35, p.vuot * 1.35) * (1 - .75 * b))); }
        // chân sau, tính trong khung thân: ngồi thì gối gập lên, bàn chân đặt trước; đứng hoặc bay thì duỗi theo góc h
        S.set(s * HONG[0], HONG[1], HONG[2] * sq); P0.set(s * lerp(.275, .20, E), lerp(-.195, .08 + sin(h) * .45 * gr, E), lerp(.055, .24 * sq - cos(h) * .45 * gr, E)); Qi.copy(Qx).invert(); b = bam(P0, Qx, Qi, goX, nuoc, .056); e.set(h * E, 0, 0, "ZYX"); X_.set(s * .30, -1, .05).applyEuler(e); haiKhuc(c.u, c.c, S, P0, LS, LS, X_);
        huong(Qa, H, K).multiply(QLAT).multiply(Qb.setFromAxisAngle(Z.set(1, 0, 0), p.co ? p.co : .55)); Qa.slerp(Qi, max(diuBam(s * 2, b), 1 - E)); datX("dui" + d_, c.u.position, c.u.quaternion, c.u.scale.z); datX("cang" + d_, c.c.position, c.c.quaternion, c.c.scale.z); datX("chan" + d_, P0, Qa); J["ChanSau" + s].position.copy(P0); J["ChanSau" + s].quaternion.copy(Qa);
        J["Tai" + s].rotation.set(-.06 - .95 * p.ear + (d.tai || 0), s * (.36 + .42 * p.ear) + (d.taiN || 0) * .5, 0); const ey = max(.07, p.eye * d.chop); J["Mat" + s].scale.set(1 + .06 * (p.eye - 1), .55, 1.08 * ey); const l = max(.001, p.brow); J["MiMat" + s].scale.set(.94 * l, .56 * l, .46 * l);
      }
      HL.boc(DA, MX); DA.g.attributes.position.needsUpdate = DA.g.attributes.normal.needsUpdate = true;
      J.MiengGoc.scale.set(1, max(.02, p.mouth), max(.001, p.mouth));
      J.Duoi.position.set(.06, .34 / sqrt(sq), .14 * sq); const fl = min(1, p.fly); J.Duoi.rotation.x = -p.fly * (1.3 + .95 * clamp(p.pitch, -1, 2.4)); for (let i = 0; i < N_DUOI; i++) { const u = i / N_DUOI, lag = d.song - i * .62, j = J["DuoiKhop" + i], du = d.dn ? d.dn[i] : 0, dc = d.dd ? d.dd[i] : 0; j.rotation.set(p.amp * .45 * cos(lag * .8) * u + fl * .13 * sin(i * .52 - .3) + dc * (.35 + .65 * u), TB[i] * (1 - .86 * fl) + p.amp * (.35 + .65 * u) * sin(lag) + du * (.35 + .65 * u), 0); j.updateMatrix(); if (i) MD[i].multiplyMatrices(MD[i - 1], j.matrix); else MD[0].copy(j.matrix); }
      nanDuoi(p.puff);
    }
    // đuôi: một ống liền, mỗi đỉnh nằm giữa hai đốt gần nhất
    const meD = luoi(HL.nhan("meo.duoi", HL.giai(THREE, setG, D0, D0.da.duoi, true)), J.Duoi, "DuoiDa").userData.me, MD = Array.from({ length: N_DUOI }, () => new THREE.Matrix4()), DOT = .118;
    function nanDuoi(puff) {
      const g = meD.geometry, U = g.userData, pa = g.attributes.position.array, na = g.attributes.normal.array; U.p0 = U.p0 || pa.slice(); U.n0 = U.n0 || na.slice(); const { p0, n0 } = U;
      for (let i = 0; i < pa.length; i += 3) { const z = p0[i + 2], a = z / DOT - .5, k = clamp(Math.floor(a), 0, N_DUOI - 2), t = ease(clamp(a - k)), f = 1 + (puff - 1) * sin(PI * clamp((z / DOT + .4) / N_DUOI)) ** .6, A = MD[k].elements, B = MD[k + 1].elements, x = p0[i] * f, y = p0[i + 1] * f, zA = z - k * DOT, zB = zA - DOT, u = n0[i], v = n0[i + 1], w = n0[i + 2]; for (let e = 0; e < 3; e++) { pa[i + e] = (1 - t) * (A[e] * x + A[e + 4] * y + A[e + 8] * zA + A[e + 12]) + t * (B[e] * x + B[e + 4] * y + B[e + 8] * zB + B[e + 12]); na[i + e] = (1 - t) * (A[e] * u + A[e + 4] * v + A[e + 8] * w) + t * (B[e] * u + B[e + 4] * v + B[e + 8] * w); } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
    // quán tính của đuôi, tai và cột sống
    const D_ = { chop: 1, tai: 0, taiN: 0, dn: new Float32Array(N_DUOI), dd: new Float32Array(N_DUOI), song: 0, tho: 0, eb: 1, ngay: true }, V_ = { a: 0, pi: 0, z: 0, x: 0, y: 0, n: 0, vn: 0, d: 0, vd: 0, t: 0, vt: 0, co: false };
    /** o: { a: hướng, z, song: tốc độ sóng đuôi, chop } trả về dữ liệu cho dat() */
    function buoc(dt, p, o) {
      D_.song += dt * (o.song || 3); D_.chop = o.chop; D_.tho = .022 * sin(o.t * 2.4); D_.eb = dt * 12; D_.ngay = dt < 1e-5 || !V_.co; if (dt < 1e-5) { V_.co = false; return D_; } const x = mg.position.x, y = mg.position.y, z = mg.position.z, pi = p.pitch + .6 * p.bx; if (!V_.co || hypot(x - V_.x, y - V_.y, z - V_.z) > 3) { D_.ngay = true; Object.assign(V_, { a: o.a, pi, x, y, z, vz: 0, co: true }); return D_; }
      let da = (o.a + p.yaw - V_.a) % (PI * 2); if (da > PI) da -= PI * 2; if (da < -PI) da += PI * 2; const wa = clamp(da / dt, -16, 16), wp = clamp((pi - V_.pi) / dt, -16, 16), vz = clamp((z - V_.z) / dt, -22, 22); Object.assign(V_, { a: o.a + p.yaw, pi, x, y, z });
      const lx = (k, v, dich, w, zt) => { const O = { q: V_[k] }, U = { q: V_[v] }; loXo(O, U, "q", dich, w, dt, zt); V_[k] = O.q; V_[v] = U.q; }; lx("n", "vn", clamp(wa * .045, -.34, .34), 15, .42); lx("d", "vd", clamp(wp * .03 - vz * .020, -.26, .26), 14, .42); lx("t", "vt", clamp(vz * .035 - wp * .05, -.5, .45), 20, .38);
      D_.dn[0] = -V_.n; D_.dd[0] = V_.d; const e = 1 - exp(-dt * 30); for (let i = N_DUOI - 1; i > 0; i--) { D_.dn[i] += (D_.dn[i - 1] - D_.dn[i]) * e; D_.dd[i] += (D_.dd[i - 1] - D_.dd[i]) * e; } D_.tai = V_.t; D_.taiN = V_.n; return D_;
    }
    return { dat, buoc, du: D_, saoDa: k => ({ da: daMoi(k), duoi: HL.giai(THREE, setG, D0, D0.da.duoi, true), D0 }), chuot: () => ({ da: HL.nhan("ty.da", daMoi("chuot"), true), duoi: HL.nhan("ty.duoi", HL.giai(THREE, setG, D0, D0.da.duoichuot, true)) }) };
  }
  return { SIT, LOXO, loXo, dung };
};
})(typeof self !== "undefined" ? self : this);
