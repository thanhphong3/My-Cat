/* Cat accessories: one for the head, one for the neck, bought with star pieces, purely cosmetic with no power change.
   DS is the list (runs under node); assemble() builds meshes by computation and attaches them to the cat's head and body joints, no model files needed. */
(function (root) {
  const DS = [
    { id: "hat", slot_: "rooster2", name_: "Nón lá", desc: "Lá cọ khâu tay, chừa chỗ cho hai tai", price: 400, color_: ["#dcc387", "#a98a52"] },
    { id: "lotuscrown", slot_: "rooster2", name_: "Vòng sen", desc: "Bảy bông sen hồ kết thành vòng", price: 700, color_: ["#f2a5a0", "#5da58c"] },
    { id: "moonPin", slot_: "rooster2", name_: "Trâm trăng", desc: "Vầng trăng non lơ lửng giữa hai tai", price: 1200, color_: ["#ffe9a8", "#c99a3c"] },
    { id: "horns", slot_: "rooster2", name_: "Sừng rồng", desc: "Đăng Long tặng, đèn không kèm theo", price: 1800, color_: ["#ffd166", "#d9702c"] },
    { id: "scarf", slot_: "co", name_: "Khăn rằn", desc: "Ca rô đen trắng, chạy là bay phấp phới", price: 400, color_: ["#f4ead6", "#22253a"] },
    { id: "bell", slot_: "co", name_: "Chuông vàng", desc: "Leng keng mỗi khi nhảy và né", price: 600, color_: ["#ffd166", "#c43c3c"] },
    { id: "gem", slot_: "co", name_: "Chuỗi ngọc", desc: "Ngọc đáy hồ, tối tới đâu cũng sáng", price: 1000, color_: ["#9ff5df", "#2f9c86"] },
    { id: "stun", slot_: "co", name_: "Áo choàng đêm", desc: "Cắt từ một góc trời đầy sao", price: 2000, color_: ["#3b3f8f", "#ffd166"] }];
  const byId = id => DS.find(x => x.id === id) || null;
  /** equipped items, dropping anything not bought or placed in the wrong slot */
  const precise = (wear, co) => { const r = {}; for (const c of ["rooster2", "co"]) { const x = byId(wear && wear[c]); r[c] = x && x.slot_ === c && co.includes(x.id) ? x.id : ""; } return r; };

  /** o: { setG, mat, petals, ringP } borrowed from scene3d.js; J: the cat's joints; uni: flash uniform shared with the cat's body */
  function assemble(THREE, o, J, uni) {
    const { sin, cos, PI, max, min } = Math, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = (p, r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === "number" ? V(s, s, s) : V(...s));
    const m = o.mat({ defines: { COVER: "0." } }); m.uniforms.uFa = uni.uFa; m.uniforms.uFc = uni.uFc;
    /** merge several meshes into one: [mesh, position, color or color function by face center, glow, [shadow, outline]] */
    function merge(L) {
      const P = [], N = [], K = [], E = [], G = []; for (const [g0, time_, color_, setPhase = [0, 0, 0], slam = [.35, .5]] of L) {
        const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(time_), a = V(), b = V(), c = V(), t = V(), co = g.attributes.aC, e = g.attributes.aE, h = g.attributes.aG;
        for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); t.copy(a).add(b).add(c).divideScalar(3); const k = typeof color_ === "function" ? color_(t.x, t.y, t.z, i / 3) : color_, s = typeof setPhase === "function" ? setPhase(t.x, t.y, t.z, i / 3) : setPhase; [a, b, c].forEach((q, j) => { q.applyMatrix4(time_); P.push(q.x, q.y, q.z); t.fromBufferAttribute(n, i + j).applyMatrix3(nm).normalize(); N.push(t.x, t.y, t.z); if (co) { K.push(co.getX(i + j), co.getY(i + j), co.getZ(i + j)); E.push(e.getX(i + j), e.getY(i + j), e.getZ(i + j)); G.push(h.getX(i + j), h.getY(i + j)); } else { K.push(...k); E.push(...s); G.push(...slam); } }); }
      } return assemble2(P, N, K, E, G);
    }
    const assemble2 = (P, N, K, E, G, I) => { const F = (a, s) => new THREE.BufferAttribute(new Float32Array(a), s); return o.setG(new THREE.BufferGeometry(), new Float32Array(P), F(N, 3), F(K, 3), [F(E, 3), F(G, 2)], I ? new Uint16Array(I) : null); };
    /** tapered tube along a curve; r: radius by distance 0..1 */
    function ong(ds, r, n = 14, k = 8) { const c = new THREE.CatmullRomCurve3(ds.map(p => V(...p))), f = c.computeFrenetFrames(n), P = [], N = [], I = []; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), R = r(i / n); for (let j = 0; j <= k; j++) { const a = TAU * j / k, d = f.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(f.binormals[i], sin(a)); P.push(q.x + d.x * R, q.y + d.y * R, q.z + d.z * R); N.push(d.x, d.y, d.z); if (i && j) { const b = i * (k + 1) + j; I.push(b, b - 1, b - k - 2, b, b - k - 2, b - k - 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
    const ball2 = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), hoop = (R, r, a = 36, b = 8) => new THREE.TorusGeometry(R, r, b, a), I4 = new THREE.Matrix4();
    const plane_ = g => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; return e; }, group_ = (...L) => { const g = new THREE.Group(); L.forEach(e => g.add(e.isBufferGeometry ? plane_(e) : e)); return g; };
    let hooks = {};
    const BLUE_MAKERS = {
      hat() {
        const g = new THREE.ConeGeometry(.60, .38, 32, 9, true).rotateX(PI / 2), thread = ong([[-.40, -.02, .36], [-.43, -.07, .14], [-.25, -.14, -.13], [0, -.16, -.19], [.25, -.14, -.13], [.43, -.07, .14], [.40, -.02, .36]], () => .016, 26, 6);
        return group_(merge([[g, M4([0, .02, .60], [-.07, 0, 0]), (x, y, z) => { const v = (z + .19) / .38, h = Math.floor(v * 9) % 2, n = Math.floor((Math.atan2(y, x) + PI) / TAU * 32) % 2, q = .90 + .07 * h - .05 * n; return [.93 * q, .83 * q, .60 * q]; }, [.05, .04, .02], [.3, .5]], [hoop(.60, .014, 40, 6), M4([0, .034, .411], [-.07, 0, 0]), [.72, .55, .30]], [ball2(.022, 8, 6), M4([0, .006, .79]), [.78, .28, .26]], [thread, I4, [.90, .42, .46], [.05, .02, .02]]]));
      },
      lotuscrown() {
        const hoa = o.petals([...o.ringP(7, 1, .34, .20, 1.0, .10, [.97, .52, .52], [.16, .06, .07]), ...o.ringP(6, .72, .28, .06, .5, .06, [.99, .80, .68], [.16, .09, .06], .5)]), L = [[hoop(.385, .030, 40, 7), M4([0, .0, .40], [-.10, 0, 0]), (x, y) => Math.floor(Math.atan2(y, x) * 9) % 2 ? [.30, .62, .45] : [.24, .52, .40]]];
        for (let i = 0; i < 7; i++) { const a = -PI / 2 + TAU * i / 7, x = cos(a) * .40, y = sin(a) * .40; L.push([hoa, new THREE.Matrix4().makeTranslation(x, y, .425 - .10 * y * .4).multiply(new THREE.Matrix4().makeRotationZ(a + PI / 2)).multiply(new THREE.Matrix4().makeRotationX(.85)).multiply(new THREE.Matrix4().makeScale(i ? .125 : .17, i ? .125 : .17, i ? .125 : .17)), null]); if (i) L.push([ball2(1, 8, 6), new THREE.Matrix4().makeTranslation(cos(a + .42) * .40, sin(a + .42) * .40, .42).multiply(new THREE.Matrix4().makeRotationZ(a + .42)).scale(V(.022, .07, .035)), [.33, .68, .46]]); }
        return group_(merge(L));
      },
      moonPin() {
        const P = [], I = [], n = 26, K = 6; for (let i = 0; i <= n; i++) { const t = -2.15 + 4.3 * i / n, w = .068 * max(.02, 1 - (t / 2.15) ** 2) ** .75, R = .165 - .3 * w; for (let j = 0; j < K; j++) { const a = TAU * j / K, r = R + w * cos(a) * (cos(a) > 0 ? 1.15 : .75); P.push(sin(t) * r, w * .62 * sin(a), -cos(t) * r); if (i) { const b = i * K + j, c = i * K + (j + 1) % K; I.push(b, c, c - K, b, c - K, b - K); } } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
        const e = plane_(merge([[g, I4, [.99, .86, .52], [.42, .35, .20], [.7, .9]], [ball2(.026, 8, 6), M4([0, -.01, .02]), [.99, .95, .8], [.55, .50, .38]]])); e.position.set(0, -.04, .79); e.scale.setScalar(1.12); hooks.moonPin = (dt, t) => { e.position.z = .79 + .02 * sin(t * 2.1); e.rotation.set(-.12, .10 * sin(t * 1.3), .22 * sin(t * .9)); }; return group_(e);
      },
      horns() {
        const L = [], color_ = (x, y, z) => { const v = min(1, max(0, (z - .5) / .55)); return [.99, .62 + .26 * v, .30 + .28 * v]; }, setPhase = [.13, .08, .03];
        for (const s of [1, -1]) L.push([ong([[s * .11, -.02, .50], [s * .15, .03, .70], [s * .25, .10, .86], [s * .27, .08, 1.06]], u => .042 * (1 - u) ** .7 + .006), I4, color_, setPhase, [.6, .7]], [ong([[s * .17, .045, .74], [s * .12, .12, .86], [s * .11, .13, .98]], u => .028 * (1 - u) ** .7 + .004, 8), I4, color_, setPhase, [.6, .7]], [ong([[s * .245, .095, .85], [s * .35, .10, .91], [s * .41, .07, 1.01]], u => .024 * (1 - u) ** .7 + .004, 8), I4, color_, setPhase, [.6, .7]], [hoop(.048, .014, 14, 6), M4([s * .115, -.015, .545], [-.2, s * .2, 0]), [.86, .30, .26], [.05, .01, .01]]); return group_(merge(L));
      },
      scarf() {
        const checker2 = (a, b) => (a + b) % 2 ? [.95, .92, .86] : a % 2 && b % 2 ? [.13, .14, .20] : [.42, .43, .50], vg = hoop(.275, .088, 40, 8), L = [[vg, M4([0, -.01, .665], [.10, 0, 0], [1, 1, 1.05]), (x, y, z, i) => { const q = i >> 1; return checker2(q % 40, Math.floor(q / 40)); }], [ball2(.075, 10, 8), M4([.09, -.35, .60], [0, 0, 0], [1.1, .8, 1]), (x, y, z, i) => checker2(i >> 2, i >> 4)]], tail2 = [];
        for (const [x, r, d] of [[.05, .20, .34], [.15, -.22, .27]]) { const g = new THREE.BoxGeometry(.12, .022, d, 4, 1, 9).translate(0, 0, -d / 2), e = plane_(merge([[g, I4, (X, Y, Z) => checker2(Math.floor((X + .06) / .03), Math.floor(-Z / .032))]])); e.position.set(x, -.40, .575); e.rotation.y = r; tail2.push([e, r]); }
        hooks.scarf = (dt, t, p) => tail2.forEach(([e, r], i) => { const f = p.fly || 0; e.rotation.x = -.16 - 1.0 * f + (.05 + .22 * f) * sin(t * (4 + 9 * f) + i * 1.3); e.rotation.y = r * (1 + .8 * f) + .10 * sin(t * 3.1 + i * 2) * (.3 + f); }); return group_(merge(L), ...tail2.map(d => d[0]));
      },
      bell() {
        const e = plane_(merge([[ball2(.088, 16, 12), M4([0, 0, -.08], [0, 0, 0], [1, 1, .95]), (x, y, z) => Math.abs(z + .012) < .012 ? [.70, .46, .16] : z < -.03 && Math.abs(x) < .012 + .012 * (z < -.06) ? [.12, .08, .08] : [.99, .80, .34], [.12, .08, .02], [.9, .9]], [hoop(.024, .008, 12, 6), M4([0, 0, .012], [0, PI / 2, 0]), [.90, .70, .30], [0, 0, 0], [.9, .9]]])); e.position.set(0, -.405, .60); let v = 0, a = 0, prev2 = 0;
        hooks.bell = (dt, t, p) => { const d = max(.001, dt), g = (p.pitch + p.spin * .2 - prev2) / d; prev2 = p.pitch + p.spin * .2; v += (-a * 90 - v * 5 - max(-9, min(9, g)) * 3) * min(.05, dt); a = max(-.9, min(.9, a + v * min(.05, dt))); e.rotation.x = a; e.rotation.y = .10 * sin(t * 5) * (p.fly || 0); };
        return group_(merge([[hoop(.30, .034, 40, 8), M4([0, -.03, .655], [.22, 0, 0], [1, 1.12, 1.2]), (x, y, z, i) => (i >> 1) % 5 === 0 && ((i >> 1) / 40 | 0) % 8 < 3 ? [.98, .78, .36] : [.82, .22, .22], [.03, .005, .005], [.5, .6]]]), e);
      },
      gem() {
        const L = [], n = 17; for (let i = 0; i < n; i++) { const a = -PI / 2 + TAU * i / n, r = i ? .040 : .074; L.push([ball2(r, 10, 8), M4([cos(a) * .335, sin(a) * .37 - .02, .625 + .05 * sin(a) - (i ? 0 : .04)]), i ? i % 2 ? [.72, .98, .90] : [.95, .98, .94] : [.45, .95, .80], i ? [.17, .28, .25] : [.22, .50, .42], [.95, 1]]); } return group_(merge(L));
      },
      stun() {
        const nx = 20, ny = 16, N = (nx + 1) * (ny + 1), I = [], K = [], E = [], G = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, v = j / ny, trim_ = v > .95 || Math.abs(u) > .95, star2 = !trim_ && (i * 13 + j * 29) % 37 === 0; K.push(...(trim_ ? [.97, .76, .36] : [.15 + .08 * v, .15 + .03 * v, .40 + .10 * v])); E.push(...(star2 ? [.62, .60, .48] : trim_ ? [.10, .07, .02] : [.01, .01, .04])); G.push(.3, .35); if (i && j) { const b = j * (nx + 1) + i; I.push(b, b - 1, b - nx - 2, b, b - nx - 2, b - nx - 1); } }
        const g = assemble2(new Array(N * 3).fill(0), new Array(N * 3).fill(0), K, E, G, I), P = g.attributes.position, medium = f => { let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) f(i / nx * 2 - 1, j / ny, k++); P.needsUpdate = true; g.computeVertexNormals(); }; let soar = 0;
        hooks.stun = (dt, t, p) => { soar += ((p.fly || 0) - soar) * (1 - Math.exp(-dt * 7)); const f = soar; medium((u, v, k) => { const a = u * 1.45, w = sin(t * (2.2 + 8 * f) - v * 4.2 + u * 1.3) * v * (.018 + .055 * f), R = .275; P.setXYZ(k, sin(a) * R + u * v * (.20 + .06 * f), cos(a) * R * (1 - .25 * v) + .02 + v * (.19 + .30 * f) - .05 * u * u * v + w, .70 - v * (.60 - .02 * f) + .03 * (1 - v) * (1 - Math.abs(u))); }); }; hooks.stun(1, 0, {});
        return group_(g, merge([[ball2(.045, 10, 8), M4([0, -.315, .665], [0, 0, 0], [1, .7, 1]), [.99, .80, .36], [.20, .14, .05], [.9, .9]], [hoop(.292, .020, 36, 6), M4([0, -.01, .69], [.10, 0, 0]), [.97, .76, .36], [.06, .04, .01], [.7, .7]]]));
      },
    };
    const hard = {}, pose_ = { rooster2: "", co: "" };
    return {
      /** wear: { rooster2, co } are ids of worn items, empty means nothing worn */
      wear2(wear) { for (const c of ["rooster2", "co"]) { const id = (wear && wear[c]) || ""; if (pose_[c] === id) continue; if (pose_[c]) hard[pose_[c]].visible = false; pose_[c] = id; if (!id) continue; if (!hard[id]) { hard[id] = BLUE_MAKERS[id](); (c === "rooster2" ? J.Head : J.Neck || J.InkLotus_Body).add(hard[id]); } hard[id].visible = true; } },
      hooks(dt, t, p) { for (const c of ["rooster2", "co"]) { const f = hooks[pose_[c]]; if (f) f(dt, t, p); } }, get pose_() { return { ...pose_ }; }, m };
  }
  const api = { DS, byId, precise, assemble }; if (typeof module !== "undefined") module.exports = api; else root.HAccessories = api;
})(typeof self !== "undefined" ? self : this);
