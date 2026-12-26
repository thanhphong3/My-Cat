/* Bộ khớp của mèo (Mặc Liên và Nguyệt Ảnh dùng chung). Mỗi chân có hai khớp thật (vai, khuỷu, bàn) giải bằng IK nên luôn dài đúng chừng đó, bàn chân gặp mặt nước thì bám lại.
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
  const LONG = [.078, .078, .118], TAT = [.150, .144, .205];
  /** ống thuôn hai đầu tròn, chạy từ gốc xuống -z một đoạn L; càng gần bàn chân lông càng nhạt */
  function ong(L, r0, r1, nhat = 0) {
    const P = [], N = [], K = [], E = [], G = [], I = [], n = 12, vong = []; for (let i = 0; i <= 4; i++) { const a = PI / 2 * (1 - i / 4); vong.push([r0 * sin(a), r0 * cos(a), sin(a), cos(a), 0]); } for (let i = 1; i < 5; i++) vong.push([-L * i / 5, lerp(r0, r1, i / 5), 0, 1, i / 5]); for (let i = 0; i <= 4; i++) { const a = PI / 2 * i / 4; vong.push([-L - r1 * sin(a), r1 * cos(a), -sin(a), cos(a), 1]); }
    vong.forEach(([z, r, nz, nr, u], i) => { for (let j = 0; j <= n; j++) { const a = j / n * PI * 2, x = cos(a), y = sin(a), q = nhat * ease((u - .35) / .6); P.push(x * r, y * r, z); N.push(x * nr, y * nr, nz); K.push(...LONG.map((c, k) => lerp(c, TAT[k], q))); E.push(.028, .031, .047); G.push(.54, 1); if (i && j) { const b = i * (n + 1) + j; I.push(b, b - n - 2, b - 1, b, b - n - 1, b - n - 2); } } });
    const F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k); return setG(new THREE.BufferGeometry(), new Float32Array(P), F(N, 3), F(K, 3), [F(E, 3), F(G, 2)], new Uint16Array(I));
  }
  /** ba móng vuốt cong, mũi chúi về trước theo hướng cánh tay */
  function mong() {
    const P = [], N = [], K = [], E = [], G = [], I = [], n = 6, m = 5; for (const [x0, a0] of [[-.052, -.22], [0, 0], [.052, .22]]) { const s = P.length / 3; for (let i = 0; i <= m; i++) { const u = i / m, r = .017 * (1 - u) ** .8 + .001, z = -.055 - .115 * u, y = -.02 + .055 * u * u, x = x0 + sin(a0) * .10 * u; for (let j = 0; j <= n; j++) { const a = j / n * PI * 2; P.push(x + cos(a) * r, y + sin(a) * r, z); N.push(cos(a), sin(a), 0); K.push(.98, .96, .90); E.push(.42 * u + .10, .44 * u + .10, .40 * u + .10); G.push(.9, .8); if (i && j) { const b = s + i * (n + 1) + j; I.push(b, b - n - 2, b - 1, b, b - n - 1, b - n - 2); } } } }
    const F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k); return setG(new THREE.BufferGeometry(), new Float32Array(P), F(N, 3), F(K, 3), [F(E, 3), F(G, 2)], new Uint16Array(I));
  }
  const G_CT = ong(LT, .086, .078), G_CD = ong(LT, .078, .066, 1), G_CS = ong(LS, .098, .070, 1), G_MONG = mong();

  function dung(meo, mg) {
    const J = meo.J, T = J.MacLien_Than, xoay = J.MeoXoay, luoi = (g, cha, ten) => { const o = new THREE.Object3D(), me = new THREE.Mesh(g, meo.mat); me.frustumCulled = false; me.name = ten; o.add(me); o.userData.me = me; cha.add(o); return o; };
    const nguc = J.Nguc = new THREE.Object3D(); nguc.rotation.order = "ZYX"; T.add(nguc); nguc.add(J.Dau); const co = J.Co = new THREE.Object3D(); nguc.add(co); const C = {};      // Co: chỗ đeo đồ ở cổ
    for (const s of [1, -1]) { const cu = J["ChanTruoc" + s]; cu.parent.remove(cu); nguc.add(J["BanChan" + s]); C[s] = { t: luoi(G_CT, nguc, "CanhTay"), d: luoi(G_CD, nguc, "CangTay"), c: luoi(G_CS, T, "CangSau"), m: luoi(G_MONG, nguc, "Mong") }; J["ChanTruoc" + s] = C[s].t; C[s].m.visible = false; }
    // lưới thân: nắn từng đỉnh theo cột sống
    const g = T.userData.me.geometry, pa = g.attributes.position.array, p0 = pa.slice(), na = Float32Array.from({ length: pa.length }, (_, i) => g.attributes.normal.array[i] / 127), n0 = na.slice(), w0 = Float32Array.from({ length: pa.length / 3 }, (_, i) => ease((p0[i * 3 + 2] - .10) / .46)), th0 = Float32Array.from(w0, (_, i) => ease((p0[i * 3 + 2] - .14) / .2) * ease((.62 - p0[i * 3 + 2]) / .14)); g.setAttribute("normal", new THREE.BufferAttribute(na, 3)); let cu = [9];
    const P0 = V(), Qx = Qn(), Qg = Qn(), Qi = Qn(), Qp = Qn(), Qa = Qn(), Qb = Qn(), e = new THREE.Euler(), M = new THREE.Matrix4(), S = V(), D = V(), K = V(), G = V(), H = V(), X = V(), Y = V(), Z = V(), W = V(), tru = V(); let tho = 0;
    function nanThan(bx, bz, sq) {
      const q = 1 / sqrt(sq); if (abs(bx - cu[0]) + abs(bz - cu[1]) + abs(sq - cu[2]) + abs(tho - cu[3]) < .0015) return; cu = [bx, bz, sq, tho]; const l = hypot(bx, bz) || 1e-6, kx = bx / l, kz = bz / l, ox = tru.x, oy = tru.y, oz = tru.z;
      for (let i = 0, j = 0; i < pa.length; i += 3, j++) { const a = l * w0[j], c = cos(a), s = sin(a), f = q * (1 + tho * th0[j]), x = p0[i] * f - ox, y = p0[i + 1] * f - oy, z = p0[i + 2] * sq - oz, d = (kx * x + kz * z) * (1 - c); pa[i] = ox + x * c - kz * y * s + kx * d; pa[i + 1] = oy + y * c + (kz * x - kx * z) * s; pa[i + 2] = oz + z * c + kx * y * s + kz * d; const u = n0[i], v = n0[i + 1], w = n0[i + 2], n = (kx * u + kz * w) * (1 - c); na[i] = u * c - kz * v * s + kx * n; na[i + 1] = v * c + (kz * u - kx * w) * s; na[i + 2] = w * c + kx * v * s + kz * n; }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
    /** quay sao cho trục -z của khớp chỉ theo d, mặt trước của khớp hướng về goi */
    const huong = (q, d, goi) => { Z.copy(d).negate(); Y.copy(goi).addScaledVector(Z, -goi.dot(Z)); if (Y.lengthSq() < 1e-5) Y.set(0, 1, .01).addScaledVector(Z, -Z.y - .01 * Z.z); Y.normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); return q.setFromRotationMatrix(M); };
    /** hai khúc xương từ A tới đích B, gối gập về phía goi; trả hướng của khúc dưới trong H */
    function haiKhuc(o1, o2, A, B, l1, l2, goi, co1 = 1, co2 = 1) {
      D.copy(B).sub(A); let d = max(.05, D.length()), k = 1; const L = (l1 + l2) * .996; D.divideScalar(d); if (d > L) { k = min(1.14, d / L); if (d > L * k) { d = L * k; B.copy(A).addScaledVector(D, d); } } l1 *= k; l2 *= k; const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), s = sqrt(1 - c * c);
      K.copy(goi).addScaledVector(D, -goi.dot(D)); if (K.lengthSq() < 1e-5) K.set(0, 1, 0); K.normalize(); G.copy(A).addScaledVector(D, l1 * c).addScaledVector(K, l1 * s); H.copy(G).sub(A).normalize(); o1.position.copy(A); huong(o1.quaternion, H, goi); H.copy(B).sub(G).normalize(); o2.position.copy(G); huong(o2.quaternion, H, goi); o1.scale.set(co1, co1, k); o2.scale.set(co2, co2, k); return G;
    }
    /** đưa điểm p (toạ độ trong khung có vị trí gốc go và hướng Q) lên khỏi mặt nước; trả độ bám 0..1 */
    const bam = (p, Q, Qn_, go, nuoc, r) => { W.copy(p).applyQuaternion(Q).add(go); const h = W.z - nuoc; if (h < r) { W.z = nuoc + r; p.copy(W).sub(go).applyQuaternion(Qn_); } return 1 - ease((h - r) / .10); };
    const goX = V(), goN = V(), X_ = V();
    /** áp tư thế p. d: { chop: mắt nhắm, tai: tai ngả theo gió, dn, dd: mảng lệch ngang và dọc của từng đốt đuôi, song: pha sóng đuôi } */
    function dat(p, d) {
      const sq = 1 + (p.sq - 1) * .62, nuoc = -mg.position.z / mg.scale.z, bx = p.bx, bz = p.bz; xoay.rotation.set(p.pitch + p.spin, p.roll + p.lan, p.yaw + p.quay); xoay.position.z = .45 + p.z + p.nhac; Qx.setFromEuler(xoay.rotation); T.scale.set(1, 1, 1);
      tru.set(CHAN.x, CHAN.y, CHAN.z * sq); { const l = hypot(bx, bz); if (l > 1e-5) Qg.setFromAxisAngle(X.set(bx / l, 0, bz / l), l); else Qg.identity(); } nguc.quaternion.copy(Qg); nguc.position.copy(tru).applyQuaternion(Qg).negate().add(tru); tho = d.tho || 0; nanThan(bx, bz, sq);
      goX.set(0, 0, -.45).applyQuaternion(Qx); goX.z += xoay.position.z; goN.copy(nguc.position).applyQuaternion(Qx).add(goX); Qp.copy(Qx).multiply(Qg); co.position.z = .64 * (sq - 1); J.Dau.position.set(0, -.06, .7 * sq); J.Dau.rotation.set(p.nod - p.hk * p.pitch - bx * .85, p.tilt, p.turn - bz * .5); const hs = 1 + (sq - 1) * .22; J.Dau.scale.set(1 / sqrt(hs), 1 / sqrt(hs), hs);
      for (const [s, phi, psi, q, h, r, gr] of [[1, p.f1, p.p1, p.q1, p.h1, p.r1, p.g1], [-1, p.f2, p.p2, p.q2, p.h2, p.r2, p.g2]]) {
        const c = C[s], ban = J["BanChan" + s], dui = J["Dui" + s], sau = J["ChanSau" + s], E = p.e;
        // chân trước, tính trong khung ngực
        e.set(phi, s * psi, s * q, "ZYX"); S.set(s * VAI[0], VAI[1], VAI[2] * sq); D.set(0, 0, -1).applyEuler(e); P0.copy(S).addScaledVector(D, .455 * r); Qi.copy(Qp).invert(); let b = bam(P0, Qp, Qi, goN, nuoc, .060); haiKhuc(c.t, c.d, S, P0, LT, LT, X_.set(s * .22, 1, 0).applyEuler(e)); ban.position.copy(P0); huong(Qa, H, X_); ban.quaternion.copy(Qa).slerp(Qi, b); ban.scale.set(.95, 1.2, .72);
        c.m.visible = p.vuot > .04 && b < .6; if (c.m.visible) { c.m.position.copy(P0); c.m.quaternion.copy(Qa); c.m.scale.setScalar(min(1.35, p.vuot * 1.35)); }
        // chân sau, tính trong khung thân
        S.set(s * lerp(.20, HONG[0], E), lerp(.10, HONG[1], E), lerp(.21, HONG[2], E) * sq); P0.set(s * lerp(.29, .20, E), lerp(-.20, .08 + sin(h) * .45 * gr, E), lerp(.055, .24 * sq - cos(h) * .45 * gr, E)); Qi.copy(Qx).invert(); b = bam(P0, Qx, Qi, goX, nuoc, .056); e.set(h * E, 0, 0, "ZYX"); X_.set(s * .30, -1, .05).applyEuler(e); const l1 = lerp(.16, LS, E), l2 = lerp(.20, LS, E), gt = haiKhuc(c.c, c.c, S, P0, l1, l2, X_, 1, lerp(.72, 1, E));      // khúc trên là đùi, đặt riêng ở dưới
        W.copy(gt).sub(S); const ld = W.length() || .01; W.divideScalar(ld); huong(Qa, W, X_); dui.quaternion.identity().slerp(Qa, E); dui.position.set(s * .25, .06, .20 * sq).lerp(D.copy(S).addScaledVector(W, ld * .46), E); dui.scale.set(lerp(.78, .60, E), lerp(1.2, .74, E), lerp(1, .98, E));
        sau.position.copy(P0); huong(Qa, H, X_).multiply(Qb.setFromAxisAngle(Z.set(1, 0, 0), .5)); sau.quaternion.copy(Qa).slerp(Qi, max(b, 1 - E)); sau.scale.set(.85, 1.35, .66);
        J["Tai" + s].rotation.set(-.06 - .95 * p.ear + (d.tai || 0), s * (.36 + .42 * p.ear) + (d.taiN || 0) * .5, 0); const ey = max(.07, p.eye * d.chop); J["Mat" + s].scale.set(1 + .06 * (p.eye - 1), .55, 1.08 * ey); const l = max(.001, p.brow); J["MiMat" + s].scale.set(.94 * l, .56 * l, .46 * l);
      }
      J.MiengGoc.scale.set(1, max(.02, p.mouth), max(.001, p.mouth));
      J.Duoi.position.set(.06, .34 / sqrt(sq), .14 * sq); const fl = min(1, p.fly); J.Duoi.rotation.x = -p.fly * (1.3 + .95 * clamp(p.pitch, -1, 2.4)); for (let i = 0; i < N_DUOI; i++) { const u = i / N_DUOI, lag = d.song - i * .62, j = J["DuoiKhop" + i], du = d.dn ? d.dn[i] : 0, dc = d.dd ? d.dd[i] : 0; j.rotation.set(p.amp * .45 * cos(lag * .8) * u + fl * .13 * sin(i * .52 - .3) + dc * (.35 + .65 * u), TB[i] * (1 - .86 * fl) + p.amp * (.35 + .65 * u) * sin(lag) + du * (.35 + .65 * u), 0); const pf = 1 + (p.puff - 1) * sin(PI * min(1, (i + 1.2) / 11)) ** .6, me = j.userData.me; if (me) me.scale.set(pf, pf, 1); }
    }
    // quán tính của đuôi, tai và cột sống
    const D_ = { chop: 1, tai: 0, taiN: 0, dn: new Float32Array(N_DUOI), dd: new Float32Array(N_DUOI), song: 0, tho: 0 }, V_ = { a: 0, pi: 0, z: 0, x: 0, y: 0, n: 0, vn: 0, d: 0, vd: 0, t: 0, vt: 0, co: false };
    /** o: { a: hướng, z, song: tốc độ sóng đuôi, chop } trả về dữ liệu cho dat() */
    function buoc(dt, p, o) {
      D_.song += dt * (o.song || 3); D_.chop = o.chop; D_.tho = .022 * sin(o.t * 2.4); if (dt < 1e-5) { V_.co = false; return D_; } const x = mg.position.x, y = mg.position.y, z = mg.position.z, pi = p.pitch + .6 * p.bx; if (!V_.co || hypot(x - V_.x, y - V_.y, z - V_.z) > 3) { Object.assign(V_, { a: o.a, pi, x, y, z, vz: 0, co: true }); return D_; }
      let da = (o.a + p.yaw - V_.a) % (PI * 2); if (da > PI) da -= PI * 2; if (da < -PI) da += PI * 2; const wa = clamp(da / dt, -16, 16), wp = clamp((pi - V_.pi) / dt, -16, 16), vz = clamp((z - V_.z) / dt, -22, 22); Object.assign(V_, { a: o.a + p.yaw, pi, x, y, z });
      const lx = (k, v, dich, w, zt) => { const O = { q: V_[k] }, U = { q: V_[v] }; loXo(O, U, "q", dich, w, dt, zt); V_[k] = O.q; V_[v] = U.q; }; lx("n", "vn", clamp(wa * .045, -.34, .34), 15, .42); lx("d", "vd", clamp(wp * .03 - vz * .020, -.26, .26), 14, .42); lx("t", "vt", clamp(vz * .035 - wp * .05, -.5, .45), 20, .38);
      D_.dn[0] = -V_.n; D_.dd[0] = V_.d; const e = 1 - exp(-dt * 30); for (let i = N_DUOI - 1; i > 0; i--) { D_.dn[i] += (D_.dn[i - 1] - D_.dn[i]) * e; D_.dd[i] += (D_.dd[i - 1] - D_.dd[i]) * e; } D_.tai = V_.t; D_.taiN = V_.n; return D_;
    }
    return { dat, buoc, du: D_ };
  }
  return { SIT, LOXO, loXo, dung };
};
})(typeof self !== "undefined" ? self : this);
