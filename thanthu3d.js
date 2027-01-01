/* Thần thú của tuyệt chiêu: lưới và động tác làm trong Blender (nguon/blender3d/dep/tuyet.py -> data/tuyet_<chương>.js).
   Xương chạy trên card đồ hoạ: mỗi khung hình của mỗi động tác là một hàng trong texture tX, nên cả đàn mỗi con một nhịp mà vẫn chỉ một lượt vẽ.
   canh3d.js tạo một bộ dùng chung; tuyet_rieng.js gọi ve(), than(), da() mỗi khung hình. Toạ độ của game: z hướng lên, con vật quay mặt về -y. */
(function (root) {
const RONG = 96, CAO = 2048;      // texture xương: ba điểm ảnh một xương (nhiều nhất 32 xương), mỗi hàng một khung hình
/** đoạn shader uốn da theo xương; mBong ở canh3d.js dùng chung để bóng đổ cũng cử động */
const DA = `attribute vec4 iA;attribute vec3 aX;uniform sampler2D tX;
  mat4 xuong(float i,float h){int x=int(i+.5)*3,y=int(h+.5);vec4 a=texelFetch(tX,ivec2(x,y),0),b=texelFetch(tX,ivec2(x+1,y),0),c=texelFetch(tX,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 da(){vec3 i=floor(aX),w=fract(aX)*1.0625;mat4 A=w.x*xuong(i.x,iA.x)+w.y*xuong(i.y,iA.x)+w.z*xuong(i.z,iA.x),B=w.x*xuong(i.x,iA.y)+w.y*xuong(i.y,iA.y)+w.z*xuong(i.z,iA.y);return A*(1.-iA.z)+B*iA.z;}`;
root.HThanThu = function (G) {
  const { THREE, goc, setG, mat, uTX } = G, { clamp, lerp } = root.HTudo, { sin, cos, PI, hypot, random, min, max, floor, abs } = Math, TAU = PI * 2;
  const MAXC = { trau: 20, heo: 48, cho: 14, chuot: 26, ngua: 10, de: 12, meothan: 12, vong: 40, gay: 26, ran: 10, rantim: 10, ho0: 9, ho1: 12, ho2: 12, ho3: 12, ho4: 12 }, KHO = {}, NAP = new Map(); let hangCuoi = 0;
  const buf = new Float32Array(RONG * CAO * 4), tex = new THREE.DataTexture(buf, RONG, CAO, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true; uTX.value = tex;

  /** vật liệu của game thêm: xương, viền thần quang (iB) và hiện dần như tàn lửa (iA.w) */
  function vatLieu(xuong, ong) {
    const m = mat({ defines: { CHE: "0." } }), kieu = ong ? "uniform" : "attribute"; m.uniforms.tX = uTX; if (ong) { m.uniforms.iA = { value: new THREE.Vector4(0, 0, 0, 1) }; m.uniforms.iB = { value: new THREE.Vector4() }; }
    m.vertexShader = (xuong ? DA : kieu + " vec4 iA;") + kieu + " vec4 iB;varying vec4 vVi;varying float vHi;" + m.vertexShader.replace("vec3 po=position;", xuong ? "mat4 mx=da();vec3 po=(mx*vec4(position,1.)).xyz;vVi=iB;vHi=iA.w;" : "vec3 po=position;vVi=iB;vHi=iA.w;").replace("vec3 no=normal;", xuong ? "vec3 no=mat3(mx)*normal;" : "vec3 no=normal;");
    m.fragmentShader = m.fragmentShader.replace("void main(){", "varying vec4 vVi;varying float vHi;void main(){ float tan=1.;if(vHi<.999){float q=n3(vO*4.2)*.75+n3(vO*13.)*.25;tan=vHi*1.12-.06-q;if(tan<0.)discard;}").replace("vec3 em=eP*8.*(lp==9?1.:uE);", "float sg0=max(c.r,max(c.g,c.b));if(lp!=9)c*=1./(1.+max(sg0-.28,0.)*1.5);"/* màn ban ngày nắng gắt: ghìm chỗ quá sáng để lông và giáp còn nét */+"vec3 em=eP*8.*(lp==9?1.:uE);if(uMir<.5)em+=vVi.rgb*(1.-.55*clamp(sg0*1.2,0.,1.))*(pow(1.-nv,2.2)*vVi.w+smoothstep(.10,0.,tan)*2.2);");
    return m;
  }
  function taoKho(ten, g, xuong) {
    const n = MAXC[ten] || (/_(nguoi|nguc|vai|tay|hong|chan|mu|choang)$/.test(ten) ? 9 : 6), e = new THREE.InstancedMesh(g, vatLieu(xuong), n), iA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), iB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    for (const a of [iA, iB, e.instanceMatrix]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute("iA", iA); g.setAttribute("iB", iB); e.frustumCulled = false; e.visible = false; e.count = 0; goc.add(e); return { e, iA, iB, n: 0, max: n, clip: null };
  }
  /** chép động tác vào texture xương, trả về { tên: [hàng đầu, số khung, có lặp] } */
  function napXuong(X) {
    const b = atob(X.buf), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const F = new Float32Array(u.buffer), clip = {}; for (const c in X.clip) clip[c] = [X.clip[c][0] + hangCuoi, X.clip[c][1], X.clip[c][2]];
    for (let h = 0; h < X.n; h++) buf.set(F.subarray(h * X.x * 12, (h + 1) * X.x * 12), (hangCuoi + h) * RONG * 4); hangCuoi += X.n; tex.needsUpdate = true; return clip;
  }
  function lapRap(D) {
    for (const ten in D.X) if (!D.L[ten]) KHO[ten] = { clip: napXuong(D.X[ten]), n: 0, max: 0, e: { count: 0, visible: false } };      // bộ động tác dùng chung, không có lưới
    for (const ten in D.L) {
      const r = D.L[ten], g = root.HLuoi.giai(THREE, setG, D, r, true), X = D.X[ten]; let clip = null;
      if (X) {
        const s = atob(D.buf.slice(floor(r[6] / 3) * 4, floor((r[6] + r[1] * 8) / 3) * 4 + 4)), d = r[6] % 3, n = r[1], aX = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 3; j++) w += s.charCodeAt(d + i * 8 + 4 + j); for (let j = 0; j < 3; j++) aX[i * 3 + j] = s.charCodeAt(d + i * 8 + j) + s.charCodeAt(d + i * 8 + 4 + j) / w / 1.0625; }      // ba xương nặng nhất: phần nguyên là số xương, phần lẻ là sức kéo
        g.setAttribute("aX", new THREE.BufferAttribute(aX, 3));
        if (X.chung) clip = KHO[X.chung].clip; else {      // giáp chạy chung động tác với người mặc
        clip = napXuong(X); }
      }
      KHO[ten] = taoKho(ten, g, !!X); KHO[ten].clip = clip;
    }
  }
  /** nạp bộ của một chương; chưa về tới thì ve() bỏ qua, trận vẫn chạy */
  function nap(id) {
    if (NAP.has(id)) return NAP.get(id);      // bộ của chương mượn động tác trong bộ "chung", nên phải đợi bộ đó về trước
    const p = Promise.resolve(id === "chung" ? 0 : nap(id.startsWith("tuong_") ? "tuong" : "chung")).then(() => new Promise(ok => { const s = document.createElement("script"); s.src = `data/tuyet_${id}.js`; s.onload = () => { const D = (root.HS_TUYET || {})[id]; if (D) { lapRap(D); delete root.HS_TUYET[id]; } ok(!!D); }; s.onerror = () => { NAP.delete(id); ok(false); }; document.head.append(s); })); NAP.set(id, p); return p;
  }

  const O = new THREE.Object3D(); O.rotation.order = "ZYX"; const co = t => !!KHO[t], TRONG = {};
  /** ma: ma trận đặt sẵn. o: { clip, u: pha 0..1, hien: 0 tan biến, 1 hiện đủ, vien: màu thần quang, sang: độ sáng viền } */
  function veM(ten, ma, o = TRONG) {
    const k = KHO[ten]; if (!k || k.n >= k.max || (o.hien ?? 1) < .02) return; const i = k.n++, A = k.iA.array, B = k.iB.array, c = k.clip && (k.clip[o.clip] || k.clip[Object.keys(k.clip)[0]]); let a = 0, b = 0, w = 0;
    if (c) { const [h, n, lap] = c, u = lap ? ((o.u || 0) % 1 + 1) % 1 * n : clamp(o.u || 0) * (n - 1), j = min(n - 1, floor(u)); a = h + j; b = h + (lap ? (j + 1) % n : min(n - 1, j + 1)); w = u - j; }
    if (o.hang >= 0 && o.tron < 1) { a = o.hang; b = w > .5 ? b : hangO(c, o); w = o.tron; } /* đang chuyển từ tư thế cũ sang động tác mới */ A[i * 4] = a; A[i * 4 + 1] = b; A[i * 4 + 2] = w; A[i * 4 + 3] = o.hien ?? 1; const v = o.vien; B[i * 4] = v ? v[0] : 0; B[i * 4 + 1] = v ? v[1] : 0; B[i * 4 + 2] = v ? v[2] : 0; B[i * 4 + 3] = v ? o.sang ?? .8 : 0;
    k.e.setMatrixAt(i, ma); k.e.count = k.n; k.e.visible = true; k.e.instanceMatrix.needsUpdate = k.iA.needsUpdate = k.iB.needsUpdate = true;
  }
  /** hàng gần nhất trong texture của một động tác, để chuyển mềm: ghi lại vào o.hang của động tác sau */
  const hangO = (c, o) => { const [h, n, lap] = c, u = lap ? ((o.u || 0) % 1 + 1) % 1 * n : clamp(o.u || 0) * (n - 1); return h + min(n - 1, floor(u)); }, hang = (ten, o) => { const k = KHO[ten]; return k && k.clip && k.clip[o.clip] ? hangO(k.clip[o.clip], o) : -1; };
  /** x, y, z, hướng, cỡ; o thêm: rx cúi, ry nghiêng */
  function ve(ten, x, y, z, a, s, o = TRONG) { O.position.set(x, y, z); O.rotation.set(o.rx || 0, o.ry || 0, a); Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); veM(ten, O.matrix, o); }

  /* ------------------------------------------------------------ thân rồng, thân rắn: một ống liền da cuốn theo đường cong, có vảy, bụng và vây lưng */
  const tron = (a, b, u) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u);
  const VO = {
    rong: { n: 1, nR: 110, nW: 16, vay: .85, lop: .25, mau: (w, i) => { const c = cos(w); return c < -.62 ? (i % 3 ? [1, .90, .66] : [.86, .66, .40]) : tron([.10, .52, .66], [.05, .28, .48], clamp(.5 + .7 * c)); }, vayMau: [[.22, .72, .86], [.86, .98, 1]], vaySang: [.10, .30, .38], cao: i => i % 2 ? .95 : .30 },
    ran: { n: 9, nR: 52, nW: 12, vay: 0, lop: .35, mau: (w, i) => { const c = cos(w); return c < -.55 ? (i % 2 ? [1, .92, .58] : [.90, .74, .36]) : tron([.45, .72, .12], [.18, .42, .08], (i % 6 < 2 && c > -.1 ? 1 : 0) * .9 + .1); } },
    rantim: { n: 5, nR: 52, nW: 12, vay: 0, lop: .35, mau: (w, i) => { const c = cos(w); return c < -.55 ? (i % 2 ? [1, .84, .90] : [.86, .58, .74]) : tron([.50, .22, .72], [.24, .08, .42], (i % 6 < 2 && c > -.1 ? 1 : 0) * .9 + .1); } },
  }, ONG = {};
  function taoOng(v) {
    const { nR, nW, vay } = v, vong = nR * (nW + 1), n = vong + (vay ? nR * 4 : 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), E = new Float32Array(n * 3), Q = new Float32Array(n * 2), L = new Uint8Array(n * 2), R = new Float32Array(n * 3), T = new Float32Array(n), I = [];
    for (let i = 0; i < nR; i++) for (let j = 0; j <= nW; j++) { const k = i * (nW + 1) + j, w = j / nW * TAU; C.set(v.mau(w, i), k * 3); Q[k * 2] = .8; Q[k * 2 + 1] = 1; L[k * 2] = 11; L[k * 2 + 1] = v.lop * 255; R.set([sin(w) * .5, i * .17, cos(w) * .5 + 1.5], k * 3); T[k] = .12 + .30 * clamp(-cos(w)); if (i && j < nW) { const a = k - nW - 1; I.push(a, a + 1, k + 1, a, k + 1, k); } }
    if (vay) for (let i = 0; i < nR; i++) for (let j = 0; j < 4; j++) { const k = vong + i * 4 + j, tren = j % 2; C.set(v.vayMau[tren], k * 3); if (tren) E.set(v.vaySang, k * 3); Q[k * 2] = .5; Q[k * 2 + 1] = 1; if (i && j < 3 && j !== 1) { const a = k - 4; I.push(a, a + 1, k + 1, a, k + 1, k); } }
    const F = (a, s) => new THREE.BufferAttribute(a, s), g = setG(new THREE.BufferGeometry(), P, F(N, 3), F(C, 3), [F(E, 3), F(Q, 2)], new Uint16Array(I)); g.setAttribute("aT", F(T, 1)); g.setAttribute("aL", F(L, 2)); g.setAttribute("aR", F(R, 3)); g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    const m = vatLieu(false, true), e = new THREE.Mesh(g, m); e.frustumCulled = false; e.visible = false; goc.add(e); return { e, P, N, g };
  }
  const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _s = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _m = new THREE.Matrix4();
  /** vo: rong | ran | rantim. f(u) -> [x, y, z], u từ 0 (đuôi) tới 1 (cổ); r(u): bán kính; dau: { clip, u, s, vien } để gắn đầu. Trả về { x, y, z } của đầu */
  function than(vo, f, r, dau) {
    const v = VO[vo], K = ONG[vo] ||= { n: 0, L: [] }; if (!co(vo) || K.n >= v.n) return null; const o = K.L[K.n++] ||= taoOng(v), { P, N } = o, { nR, nW, vay } = v, vong = nR * (nW + 1); let p = f(0), q = f(1 / (nR - 1)); _u.set(0, 0, 1);
    for (let i = 0; i < nR; i++) {
      const u = i / (nR - 1), nx = i < nR - 1 ? f((i + 1) / (nR - 1)) : null, truoc = i ? q : p; if (nx) { _t.set(nx[0] - truoc[0], nx[1] - truoc[1], nx[2] - truoc[2]); if (_t.lengthSq() > 1e-9) _t.normalize(); else _t.set(0, 1, 0); }
      _u.lerp(_z, .10 * (1 - abs(_t.z))).addScaledVector(_t, -_u.dot(_t)); if (_u.lengthSq() < 1e-6) _u.set(1, 0, 0).addScaledVector(_t, -_t.x); _u.normalize(); _s.crossVectors(_t, _u); const R_ = r(u), c = truoc;
      for (let j = 0; j <= nW; j++) { const w = j / nW * TAU, a = sin(w), b = cos(w), k = (i * (nW + 1) + j) * 3, x = _s.x * a + _u.x * b, y = _s.y * a + _u.y * b, z = _s.z * a + _u.z * b, be = b < 0 ? .88 : 1; P[k] = c[0] + x * R_ * be; P[k + 1] = c[1] + y * R_ * be; P[k + 2] = c[2] + z * R_ * be; N[k] = x; N[k + 1] = y; N[k + 2] = z; }
      if (vay) { const h = v.cao(i) * R_ * vay * (1 + .15 * sin(i * .8 + G.uT.value * 5)) + (u < .10 ? R_ * 2.6 * sin(PI * u / .10) : 0); for (let j = 0; j < 4; j++) { const k = (vong + i * 4 + j) * 3, l = j % 2 ? R_ * .9 + h : R_ * .85, lui = j % 2 ? -h * .7 : 0, d = j < 2 ? 1 : -1; P[k] = c[0] + _u.x * l + _t.x * lui + _s.x * d * .02; P[k + 1] = c[1] + _u.y * l + _t.y * lui + _s.y * d * .02; P[k + 2] = c[2] + _u.z * l + _t.z * lui + _s.z * d * .02; N[k] = _s.x * d * .7 + _u.x * .5; N[k + 1] = _s.y * d * .7 + _u.y * .5; N[k + 2] = _s.z * d * .7 + _u.z * .5; } }
      if (nx && i) { p = q; q = nx; } else if (nx) q = nx;
    }
    { const U = o.e.material.uniforms, v = dau.vien; U.iA.value.w = dau.hien ?? 1; v ? U.iB.value.set(v[0], v[1], v[2], (dau.sang ?? .8) * .6) : U.iB.value.set(0, 0, 0, 0); }
    o.g.attributes.position.needsUpdate = o.g.attributes.normal.needsUpdate = true; o.e.visible = (dau.hien ?? 1) > .02; const d = f(1), s = dau.s; _s.crossVectors(_t, _u);
    /* đầu quay về -y nên trục y của nó là ngược hướng đi */ _m.makeBasis(_s.clone().multiplyScalar(-s), _t.clone().multiplyScalar(-s), _u.clone().multiplyScalar(s)); const l = (vo === "rong" ? .52 : .85) * s; _m.setPosition(d[0] + _t.x * l, d[1] + _t.y * l, d[2] + _t.z * l); veM(vo, _m, dau); return { x: d[0] + _t.x * l * 2.4, y: d[1] + _t.y * l * 2.4, z: d[2] + _t.z * l * 2.4, tx: _t.x, ty: _t.y, tz: _t.z };
  }

  /* ------------------------------------------------------------ đá vỡ văng lên, nảy rồi lún mất */
  const DAV = Array.from({ length: 64 }, () => ({ l: 0 })); let dI = 0; MAXC.da0 = MAXC.da1 = MAXC.da2 = 40;
  function da(x, y, z, n, { v = 7, s = .4, len = 1, ban = .5, l = 1.6, vien = null } = {}) { for (let i = 0; i < n; i++) { const e = DAV[dI++ % 64], a = random() * TAU, k = v * (.4 + .6 * random()); Object.assign(e, { x: x + cos(a) * ban, y: y + sin(a) * ban, z: z + .1, vx: cos(a) * k * .7, vy: sin(a) * k * .7, vz: k * len * (.7 + .6 * random()), s: s * (.35 + random() ** 2 * 1.1), a: random() * 6, b: random() * 6, wa: (random() - .5) * 12, wb: (random() - .5) * 12, l: l * (.7 + .6 * random()), vien }); } }
  function dauKhung(dt) {
    for (const t in KHO) { const k = KHO[t]; k.n = 0; k.e.count = 0; k.e.visible = false; } for (const t in ONG) { ONG[t].n = 0; for (const o of ONG[t].L) o.e.visible = false; }
    for (let i = 0; i < 64; i++) { const e = DAV[i]; if (e.l <= 0) continue; e.l -= dt; e.vz -= 20 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.a += e.wa * dt; e.b += e.wb * dt; const m = e.s * .35; if (e.z < m && e.vz < 0) { e.z = m; e.vz *= -.32; e.vx *= .55; e.vy *= .55; e.wa *= .4; e.wb *= .4; } ve("da" + i % 3, e.x, e.y, e.z - max(0, .3 - e.l) * e.s * 2, e.a, e.s * min(1, e.l * 5), { rx: e.b, vien: e.vien, sang: 1.4 * clamp(e.l) }); }
  }
  return { nap, co, ve, veM, hang, than, da, dau: dauKhung, xoa() { for (const e of DAV) e.l = 0; } };
};
root.HThanThu.DA = DA;
})(typeof self !== "undefined" ? self : this);
