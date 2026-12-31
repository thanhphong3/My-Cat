/* The cat's rig (shared by Mặc Liên and Nguyệt Ảnh). Each leg has two real joints (shoulder, elbow, paw) solved with IK so lengths stay exact, and paws grip when they meet the water.
   Body and legs are one seamless skin mesh sculpted in Blender (blender3d/cat.py), wrapped around those joints (mesh3d.js).
   The spine bends: chest, head and front legs rotate with the "Chest" joint. Squash and stretch apply only to the body mesh, so head, ears and legs never skew.
   Ears and tail lag behind body motion (hooks). scene3d.js calls: assemble() once, hooks() every frame, earned2() on every pose change. */
(function (root) {
root.HCatRig = function (THREE, { setG }) {
  const { sin, cos, PI, abs, min, max, sqrt, acos, exp, hypot } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion();
  /* Base pose. f, p, q: swing, splay and yaw angles of the front legs; h: hind leg angle; r, g: reach of front and hind legs (1 is extended, less bends the knee);
     e: 0 crouched, 1 standing or flying; bx, bz: spine bend and twist; swipe: claws out; fly: tail streams back;
     spin, tumble, spin2, hint_2: somersault, barrel roll, turn about the vertical axis, lift the whole body (these four apply directly, not through springs) */
  const SEATED = { z: 0, pitch: 0, roll: 0, yaw: 0, spin: 0, tumble: 0, spin2: 0, hint_2: 0, sq: 1, f1: -.08, p1: 0, f2: -.08, p2: 0, q1: 0, q2: 0, h1: 0, h2: 0, r1: 1, r2: 1, g1: 1, g2: 1, bx: 0, bz: 0, e: 0, nod: 0, turn: 0, tilt: 0, hk: .78, ear: 0, eye: 1, brow: 0, mouth: 0, fly: 0, amp: .1, puff: 1, swipe: 0 };
  /** joints with inertia: spring-driven, giving anticipation and follow-through instead of stopping abruptly */
  const SPRUNG = new Set(["z", "pitch", "roll", "yaw", "sq", "f1", "p1", "f2", "p2", "q1", "q2", "h1", "h2", "r1", "r2", "g1", "g2", "bx", "bz", "nod", "turn", "tilt"]);
  /** one damped-spring step, solved analytically so any step size never overshoots */
  const loXo = (o, v, k, target_, w, dt, z = .72) => { const y = o[k] - target_, u = v[k] || 0, wd = w * sqrt(1 - z * z), a = exp(-z * w * dt), c = cos(wd * dt), s = sin(wd * dt); o[k] = target_ + a * (y * c + (u + z * w * y) / wd * s); v[k] = a * (u * c - (z * w * u + w * w * y) / wd * s); };

  const TB = [1.20, -.10, -.18, -.24, -.28, -.26, -.16, .02, .16, .24, .28], N_TAIL = 11, LT = .235, LS = .245, ROLES = [.118, -.185, .5], PINK = [.175, .085, .225], LEG = V(0, .06, .30);
  function assemble(cat2, mg) {
    const J = cat2.J, T = J.InkLotus_Body, rotate_ = J.CatSpin, D0 = cat2.D, HMesh = root.HMesh2, skinNew = k => HMesh.skin(THREE, setG, D0, D0.skin[k], D0.bones_, D0.rootNode), joint = () => new THREE.Object3D(), mesh = (g, parent_, name_) => { const o = new THREE.Object3D(), me = new THREE.Mesh(g, cat2.mat); me.frustumCulled = false; me.name = name_; o.add(me); o.userData.me = me; parent_.add(o); return o; };
    const catMesh = mesh(HMesh.accept_("cat2.skin", skinNew("cat2"), true), T, "Skin").userData.me, G_CLAW = HMesh.solve(THREE, setG, D0, D0.skin.swipe);
    const chest = J.Chest = new THREE.Object3D(); chest.rotation.order = "ZYX"; T.add(chest); chest.add(J.Head); const co = J.Neck = new THREE.Object3D(); chest.add(co); const C = {};      // Neck: collar attachment at the neck
    for (const s of [1, -1]) { chest.add(J["Paw" + s]); C[s] = { t: joint(), d: joint(), u: joint(), c: joint(), m: mesh(G_CLAW, chest, "Rump") }; C[s].m.visible = false; }
    // seamless skin: torso deforms along the spine, limbs along bones (HMesh2.wrapUp). MX: matrices of the twelve bones, in the body frame
    const MX = D0.bones_.map(() => new Float32Array(16)), XI = Object.fromEntries(D0.bones_.map((t, i) => [t, i])), VX = V(), QXu = Qn(), Mx = new THREE.Matrix4(), S1 = V(1, 1, 1), placeBone = (name_, p, q, k = 1, ng = false) => { VX.copy(p); QXu.copy(q); if (ng) { VX.applyQuaternion(chest.quaternion).add(chest.position); QXu.premultiply(chest.quaternion); } S1.set(1, 1, k); Mx.compose(VX, QXu, S1).toArray(MX[XI[name_]]); };
    const sample = d => { if (d.w0) return d; const { p0, n } = d; d.w0 = Float32Array.from({ length: n }, (_, i) => ease((p0[i * 3 + 2] - .10) / .46)); d.th0 = Float32Array.from(d.w0, (_, i) => ease((p0[i * 3 + 2] - .14) / .2) * ease((.62 - p0[i * 3 + 2]) / .14)); return d; };
    const P0 = V(), Qx = Qn(), Qg = Qn(), Qi = Qn(), Qp = Qn(), Qa = Qn(), Qb = Qn(), e = new THREE.Euler(), M = new THREE.Matrix4(), S = V(), D = V(), K = V(), G = V(), H = V(), X = V(), Y = V(), Z = V(), W = V(), cyl = V(); let breath = 0;
    function shapeBody(bx, bz, sq) {
      const d = sample(catMesh.geometry.userData.skin), { p0, n0, wt, w0, th0, pa, na, n } = d, q = 1 / sqrt(sq), l = hypot(bx, bz) || 1e-6, kx = bx / l, kz = bz / l, ox = cyl.x, oy = cyl.y, oz = cyl.z;
      for (let j = 0, i = 0; j < n; i += 3, j++) { if (wt[j] < .004) continue; const a = l * w0[j], c = cos(a), s = sin(a), f = q * (1 + breath * th0[j]), x = p0[i] * f - ox, y = p0[i + 1] * f - oy, z = p0[i + 2] * sq - oz, d = (kx * x + kz * z) * (1 - c); pa[i] = ox + x * c - kz * y * s + kx * d; pa[i + 1] = oy + y * c + (kz * x - kx * z) * s; pa[i + 2] = oz + z * c + kx * y * s + kz * d; const u = n0[i], v = n0[i + 1], w = n0[i + 2], m = (kx * u + kz * w) * (1 - c); na[i] = u * c - kz * v * s + kx * m; na[i + 1] = v * c + (kz * u - kx * w) * s; na[i + 2] = w * c + kx * v * s + kz * m; }
      return d;
    }
    /** rotate so the joint's -z axis points along d, with the joint's front facing toward */
    const orient = (q, d, toward) => { Z.copy(d).negate(); Y.copy(toward).addScaledVector(Z, -toward.dot(Z)); if (Y.lengthSq() < 1e-5) Y.set(0, 1, .01).addScaledVector(Z, -Z.y - .01 * Z.z); Y.normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); return q.setFromRotationMatrix(M); };
    /** two bones from A to target B, knee bending toward toward; returns the lower bone's direction in H */
    function twoBone(o1, o2, A, B, l1, l2, toward, co1 = 1, scale2 = 1) {
      D.copy(B).sub(A); let d = max(.05, D.length()), k = 1; const L = (l1 + l2) * .996; D.divideScalar(d); if (d > L) { k = min(1.14, d / L); if (d > L * k) { d = L * k; B.copy(A).addScaledVector(D, d); } } l1 *= k; l2 *= k; const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), s = sqrt(1 - c * c);
      K.copy(toward).addScaledVector(D, -toward.dot(D)); if (K.lengthSq() < 1e-5) K.set(0, 1, 0); K.normalize(); G.copy(A).addScaledVector(D, l1 * c).addScaledVector(K, l1 * s); H.copy(G).sub(A).normalize(); o1.position.copy(A); orient(o1.quaternion, H, K); H.copy(B).sub(G).normalize(); o2.position.copy(G); orient(o2.quaternion, H, K); o1.scale.set(co1, co1, k); o2.scale.set(scale2, scale2, k); return G;
    }
    /** lift point p (coordinates in a frame with origin go and orientation Q) out of the water; returns grip 0..1 */
    const cling = (p, Q, Qn_, go, water, r) => { W.copy(p).applyQuaternion(Q).add(go); const h = W.z - water; if (h < r) { W.z = water + r; p.copy(W).sub(go).applyQuaternion(Qn_); } return 1 - ease((h - r) / .10); };
    const goX = V(), goN = V(), X_ = V(), QFLIP = Qn().setFromAxisAngle(V(0, 0, 1), PI);
    /** apply pose p. d: { chop: eyes closed, earAmt: ears swept by wind, dn, dd: lateral and vertical offsets per tail segment, song: tail wave phase } */
    function earned2(p, d) {
      const sq = 1 + (p.sq - 1) * .62, water = -mg.position.z / mg.scale.z, bx = p.bx, bz = p.bz; rotate_.rotation.set(p.pitch + p.spin, p.roll + p.tumble, p.yaw + p.spin2); rotate_.position.z = .45 + p.z + p.hint_2; Qx.setFromEuler(rotate_.rotation); T.scale.set(1, 1, 1);
      cyl.set(LEG.x, LEG.y, LEG.z * sq); { const l = hypot(bx, bz); if (l > 1e-5) Qg.setFromAxisAngle(X.set(bx / l, 0, bz / l), l); else Qg.identity(); } chest.quaternion.copy(Qg); chest.position.copy(cyl).applyQuaternion(Qg).negate().add(cyl); breath = d.breath || 0; const CINE = shapeBody(bx, bz, sq);
      goX.set(0, 0, -.45).applyQuaternion(Qx); goX.z += rotate_.position.z; goN.copy(chest.position).applyQuaternion(Qx).add(goX); Qp.copy(Qx).multiply(Qg); co.position.z = .64 * (sq - 1); J.Head.position.set(0, -.06, .7 * sq); J.Head.rotation.set(p.nod - p.hk * p.pitch - bx * .85, p.tilt, p.turn - bz * .5); const hs = 1 + (sq - 1) * .22; J.Head.scale.set(1 / sqrt(hs), 1 / sqrt(hs), hs);
      for (const [s, phi, psi, q, h, r, gr] of [[1, p.f1, p.p1, p.q1, p.h1, p.r1, p.g1], [-1, p.f2, p.p2, p.q2, p.h2, p.r2, p.g2]]) {
        const c = C[s], fire = J["Paw" + s], E = p.e, d_ = s > 0 ? "+" : "-";
        // front legs, computed in the chest frame
        e.set(phi, s * psi, s * q, "ZYX"); S.set(s * ROLES[0], ROLES[1], ROLES[2] * sq); D.set(0, 0, -1).applyEuler(e); P0.copy(S).addScaledVector(D, .455 * r); Qi.copy(Qp).invert(); let b = cling(P0, Qp, Qi, goN, water, .060); X_.set(s * .22, 1, 0).applyEuler(e); twoBone(c.t, c.d, S, P0, LT, LT, X_); fire.position.copy(P0); orient(Qa, H, K); fire.quaternion.copy(Qa).slerp(Qi, b);
        placeBone("upper_" + d_, c.t.position, c.t.quaternion, c.t.scale.z, true); placeBone("tail2" + d_, c.d.position, c.d.quaternion, c.d.scale.z, true); placeBone("fire" + d_, P0, fire.quaternion, 1, true);
        c.m.visible = p.swipe > .04; if (c.m.visible) { c.m.position.copy(P0); c.m.quaternion.copy(fire.quaternion); c.m.scale.setScalar(max(.01, min(1.35, p.swipe * 1.35) * (1 - .75 * b))); }
        // hind legs, computed in the body frame: sitting, knees fold up with paws in front; standing or flying, legs extend at angle h
        S.set(s * PINK[0], PINK[1], PINK[2] * sq); P0.set(s * lerp(.275, .20, E), lerp(-.195, .08 + sin(h) * .45 * gr, E), lerp(.055, .24 * sq - cos(h) * .45 * gr, E)); Qi.copy(Qx).invert(); b = cling(P0, Qx, Qi, goX, water, .056); e.set(h * E, 0, 0, "ZYX"); X_.set(s * .30, -1, .05).applyEuler(e); twoBone(c.u, c.c, S, P0, LS, LS, X_);
        orient(Qa, H, K).multiply(QFLIP).multiply(Qb.setFromAxisAngle(Z.set(1, 0, 0), p.co ? p.co : .55)); Qa.slerp(Qi, max(b, 1 - E)); placeBone("thigh" + d_, c.u.position, c.u.quaternion, c.u.scale.z); placeBone("pincer" + d_, c.c.position, c.c.quaternion, c.c.scale.z); placeBone("block2" + d_, P0, Qa); J["HindLeg" + s].position.copy(P0); J["HindLeg" + s].quaternion.copy(Qa);
        J["Ear" + s].rotation.set(-.06 - .95 * p.ear + (d.earAmt || 0), s * (.36 + .42 * p.ear) + (d.earN || 0) * .5, 0); const ey = max(.07, p.eye * d.blink_); J["Eye" + s].scale.set(1 + .06 * (p.eye - 1), .55, 1.08 * ey); const l = max(.001, p.brow); J["Lid" + s].scale.set(.94 * l, .56 * l, .46 * l);
      }
      HMesh.wrapUp(CINE, MX); CINE.g.attributes.position.needsUpdate = CINE.g.attributes.normal.needsUpdate = true;
      J.MouthBase.scale.set(1, max(.02, p.mouth), max(.001, p.mouth));
      J.Tail.position.set(.06, .34 / sqrt(sq), .14 * sq); const fl = min(1, p.fly); J.Tail.rotation.x = -p.fly * (1.3 + .95 * clamp(p.pitch, -1, 2.4)); for (let i = 0; i < N_TAIL; i++) { const u = i / N_TAIL, lag = d.wavePh - i * .62, j = J["TailJoint" + i], enough = d.dn ? d.dn[i] : 0, dc = d.dd ? d.dd[i] : 0; j.rotation.set(p.amp * .45 * cos(lag * .8) * u + fl * .13 * sin(i * .52 - .3) + dc * (.35 + .65 * u), TB[i] * (1 - .86 * fl) + p.amp * (.35 + .65 * u) * sin(lag) + enough * (.35 + .65 * u), 0); j.updateMatrix(); if (i) MD[i].multiplyMatrices(MD[i - 1], j.matrix); else MD[0].copy(j.matrix); }
      buildTail(p.puff);
    }
    // tail: one continuous tube, each vertex between its two nearest segments
    const tailMesh = mesh(HMesh.accept_("cat2.tail2", HMesh.solve(THREE, setG, D0, D0.skin.tail2, true)), J.Tail, "TailSkin").userData.me, MD = Array.from({ length: N_TAIL }, () => new THREE.Matrix4()), SEGMENT = .118;
    function buildTail(puff) {
      const g = tailMesh.geometry, U = g.userData, pa = g.attributes.position.array, na = g.attributes.normal.array; U.p0 = U.p0 || pa.slice(); U.n0 = U.n0 || na.slice(); const { p0, n0 } = U;
      for (let i = 0; i < pa.length; i += 3) { const z = p0[i + 2], a = z / SEGMENT - .5, k = clamp(Math.floor(a), 0, N_TAIL - 2), t = ease(clamp(a - k)), f = 1 + (puff - 1) * sin(PI * clamp((z / SEGMENT + .4) / N_TAIL)) ** .6, A = MD[k].elements, B = MD[k + 1].elements, x = p0[i] * f, y = p0[i + 1] * f, zA = z - k * SEGMENT, zB = zA - SEGMENT, u = n0[i], v = n0[i + 1], w = n0[i + 2]; for (let e = 0; e < 3; e++) { pa[i + e] = (1 - t) * (A[e] * x + A[e + 4] * y + A[e + 8] * zA + A[e + 12]) + t * (B[e] * x + B[e + 4] * y + B[e + 8] * zB + B[e + 12]); na[i + e] = (1 - t) * (A[e] * u + A[e + 4] * v + A[e + 8] * w) + t * (B[e] * u + B[e + 4] * v + B[e + 8] * w); } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
    // inertia of tail, ears and spine
    const DEPTH_ = { blink_: 1, earAmt: 0, earN: 0, dn: new Float32Array(N_TAIL), dd: new Float32Array(N_TAIL), wavePh: 0, breath: 0 }, SPRINGS = { a: 0, pi: 0, z: 0, x: 0, y: 0, n: 0, vn: 0, d: 0, vd: 0, t: 0, vt: 0, co: false };
    /** o: { a: heading, z, song: tail wave speed, chop } returns data for earned2() */
    function hooks(dt, p, o) {
      DEPTH_.wavePh += dt * (o.wavePh || 3); DEPTH_.blink_ = o.blink_; DEPTH_.breath = .022 * sin(o.t * 2.4); if (dt < 1e-5) { SPRINGS.co = false; return DEPTH_; } const x = mg.position.x, y = mg.position.y, z = mg.position.z, pi = p.pitch + .6 * p.bx; if (!SPRINGS.co || hypot(x - SPRINGS.x, y - SPRINGS.y, z - SPRINGS.z) > 3) { Object.assign(SPRINGS, { a: o.a, pi, x, y, z, vz: 0, co: true }); return DEPTH_; }
      let skin = (o.a + p.yaw - SPRINGS.a) % (PI * 2); if (skin > PI) skin -= PI * 2; if (skin < -PI) skin += PI * 2; const wa = clamp(skin / dt, -16, 16), wp = clamp((pi - SPRINGS.pi) / dt, -16, 16), vz = clamp((z - SPRINGS.z) / dt, -22, 22); Object.assign(SPRINGS, { a: o.a + p.yaw, pi, x, y, z });
      const lx = (k, v, target_, w, zt) => { const O = { q: SPRINGS[k] }, U = { q: SPRINGS[v] }; loXo(O, U, "q", target_, w, dt, zt); SPRINGS[k] = O.q; SPRINGS[v] = U.q; }; lx("n", "vn", clamp(wa * .045, -.34, .34), 15, .42); lx("d", "vd", clamp(wp * .03 - vz * .020, -.26, .26), 14, .42); lx("t", "vt", clamp(vz * .035 - wp * .05, -.5, .45), 20, .38);
      DEPTH_.dn[0] = -SPRINGS.n; DEPTH_.dd[0] = SPRINGS.d; const e = 1 - exp(-dt * 30); for (let i = N_TAIL - 1; i > 0; i--) { DEPTH_.dn[i] += (DEPTH_.dn[i - 1] - DEPTH_.dn[i]) * e; DEPTH_.dd[i] += (DEPTH_.dd[i - 1] - DEPTH_.dd[i]) * e; } DEPTH_.earAmt = SPRINGS.t; DEPTH_.earN = SPRINGS.n; return DEPTH_;
    }
    return { earned2, hooks, enough: DEPTH_, cloneSkin: k => ({ skin: skinNew(k), tail2: HMesh.solve(THREE, setG, D0, D0.skin.tail2, true), D0 }), rat2: () => ({ skin: HMesh.accept_("rat.skin", skinNew("rat2"), true), tail2: HMesh.accept_("rat.tail2", HMesh.solve(THREE, setG, D0, D0.skin.rattail, true)) }) };
  }
  return { SEATED, SPRUNG, loXo, assemble };
};
})(typeof self !== "undefined" ? self : this);
