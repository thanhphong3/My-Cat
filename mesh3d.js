/* Loads the meshes sculpted in Blender (blender3d folder, packed into data/models.js) and skins them to bones.
   18 bytes per vertex: position 3 x 16-bit, normal, color, emission, gloss and rim, occlusion. Shared by scene3d.js, cat_rig.js, spirits3d.js. */
(function (root) {
  const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, nho = new Map();
  const bo = D => { let b = nho.get(D); if (!b) nho.set(D, b = b64(D.buf)); return b; };
  /** D: model set with buf; m: [vertex, vertex count, index, index count, [origin], [step], weights] */
  function giai(THREE, setG, D, m, dong) {
    const b = bo(D), dv = new DataView(b.buffer), [vo, n, io, k, lo, sc] = m, BU = D.f === 3 ? 20 : 18, lp = D.f === 3 ? new Uint8Array(n * 2) : null, p = new Float32Array(n * 3), no = dong ? new Float32Array(n * 3) : new Int8Array(n * 3), c = new Uint8Array(n * 3), e = new Uint8Array(n * 3), g = new Uint8Array(n * 2), o = new Uint8Array(n);
    for (let i = 0, q = vo; i < n; i++, q += BU) { for (let j = 0; j < 3; j++) { const a = i * 3 + j; p[a] = lo[j] + sc[j] * dv.getUint16(q + j * 2, true); no[a] = dong ? dv.getInt8(q + 6 + j) / 127 : dv.getInt8(q + 6 + j); c[a] = b[q + 9 + j]; e[a] = b[q + 12 + j]; } g[i * 2] = b[q + 15]; g[i * 2 + 1] = b[q + 16]; o[i] = b[q + 17]; if (lp) { lp[i * 2] = b[q + 18]; lp[i * 2 + 1] = b[q + 19]; } }
    const B = (a, s) => new THREE.BufferAttribute(a, s, true), geo = setG(new THREE.BufferGeometry(), p, dong ? new THREE.BufferAttribute(no, 3) : B(no, 3), B(c, 3), [B(e, 3), B(g, 2)], new Uint16Array(b.buffer.slice(io, io + k * 2))); geo.setAttribute("aT", B(o, 1)); if (lp) geo.setAttribute("aL", new THREE.BufferAttribute(lp, 2)); if (dong) { geo.attributes.position.setUsage(THREE.DynamicDrawUsage); geo.attributes.normal.setUsage(THREE.DynamicDrawUsage); } return geo;
  }
  /** skinning: every vertex has a torso share (bent along the spine, computed in cat_rig.js) and at most two limb bones. goc: { name: [position, 3x3 matrix] } in the rest pose */
  function da(THREE, setG, D, m, XUONG, goc) {
    const g = giai(THREE, setG, D, m, true), b = bo(D), n = m[1], p0 = g.attributes.position.array.slice(), n0 = g.attributes.normal.array.slice(), wt = new Float32Array(n), X = new Uint8Array(n * 2), W = new Float32Array(n * 2), L = new Float32Array(n * 12);
    for (let i = 0; i < n; i++) { const q = m[6] + i * 8, A = []; for (let j = 0; j < 4; j++) { const w = b[q + 4 + j] / 255; if (!w) continue; if (b[q + j] === 0) wt[i] += w; else A.push([b[q + j], w]); } A.sort((x, y) => y[1] - x[1]); A.length = Math.min(2, A.length); const s = wt[i] + A.reduce((x, y) => x + y[1], 0); wt[i] /= s;
      A.forEach(([x, w], j) => { X[i * 2 + j] = x; W[i * 2 + j] = w / s; const [P, R] = goc[XUONG[x]]; for (let k = 0; k < 3; k++) { let u = 0, v = 0; for (let r = 0; r < 3; r++) { u += R[r * 3 + k] * (p0[i * 3 + r] - P[r]); v += R[r * 3 + k] * n0[i * 3 + r]; } L[i * 12 + j * 6 + k] = u; L[i * 12 + j * 6 + 3 + k] = v; } }); }
    if (D.f === 3) g.setAttribute("aR", new THREE.BufferAttribute(p0, 3)); return g.userData.da = { g, n, p0, n0, wt, X, W, L, pa: g.attributes.position.array, na: g.attributes.normal.array }, g;
  }
  /** M: column matrix (three.js) per bone; P, N: vertices and normals of the already-bent torso, stored in da.pa and da.na */
  function boc(d, M) {
    const { n, wt, X, W, L, pa, na } = d; for (let i = 0; i < n; i++) { const w0 = wt[i]; if (w0 > .996) continue; const a = i * 3; let x = pa[a] * w0, y = pa[a + 1] * w0, z = pa[a + 2] * w0, u = na[a] * w0, v = na[a + 1] * w0, t = na[a + 2] * w0;
      for (let j = 0; j < 2; j++) { const w = W[i * 2 + j]; if (w < .002) continue; const e = M[X[i * 2 + j]], q = i * 12 + j * 6, lx = L[q], ly = L[q + 1], lz = L[q + 2], mx = L[q + 3], my = L[q + 4], mz = L[q + 5]; x += w * (e[0] * lx + e[4] * ly + e[8] * lz + e[12]); y += w * (e[1] * lx + e[5] * ly + e[9] * lz + e[13]); z += w * (e[2] * lx + e[6] * ly + e[10] * lz + e[14]); u += w * (e[0] * mx + e[4] * my + e[8] * mz); v += w * (e[1] * mx + e[5] * my + e[9] * mz); t += w * (e[2] * mx + e[6] * my + e[10] * mz); }
      pa[a] = x; pa[a + 1] = y; pa[a + 2] = z; na[a] = u; na[a + 1] = v; na[a + 2] = t; }
  }
  /** meshes replacing code-built primitives: key "name.index", with the original's vertex count to confirm it is still the same primitive */
  function thay(THREE, setG, ten, so) { const D = (root.HS_MODELS || {}).phu, q = D && D.L[ten]; return q && q[0] === so ? giai(THREE, setG, D, q[1], true) : null; }
  /* Each chapter's detailed meshes (source/blender3d/detail, packed into data/dep_<chapter>.js). Every shape is first built in code, then swapped in place when the file arrives, so nobody waits and the game still plays without the file. */
  const DEP = new Map(), CHO = new Map(), NAP = new Map(); let BA = null;
  function doRuot(g, D, r, da) { const m = da ? root.HLuoi.da(BA[0], BA[1], D, r, D.xuong, D.goc) : giai(BA[0], BA[1], D, r, true); for (const t in g.attributes) if (!m.attributes[t]) g.deleteAttribute(t); for (const t in m.attributes) g.setAttribute(t, m.attributes[t]); g.setIndex(m.index); const kn = g.userData.khiNap; g.userData = { ...m.userData, khiNap: kn }; if (g.boundingSphere) g.computeBoundingSphere(); if (kn) for (const f of kn) f(g); }
  /** g: code-built geometry; k: key in the file. Returns g itself */
  function nhan(k, g, da) { const c = DEP.get(k); if (c) doRuot(g, c[0], c[1], da); else { if (!CHO.has(k)) CHO.set(k, []); CHO.get(k).push([g, da]); } return g; }
  function nap(id, ver = "") { if (NAP.has(id)) return NAP.get(id); const p = new Promise(ok => { const s = document.createElement("script"); s.src = `data/dep_${id}.js${ver}`; s.onload = () => { const D = (root.HS_DEP || {})[id]; if (D) for (const k in D.L) { const c = [D, D.L[k]]; DEP.set(k, c); const L = CHO.get(k); if (L) { CHO.delete(k); for (const [g, da] of L) doRuot(g, c[0], c[1], da); } } ok(!!D); }; s.onerror = () => ok(false); document.head.append(s); }); NAP.set(id, p); return p; }
  /** shapes that skip the sculptor (cat, lotus pond): name them to receive detailed meshes */
  const ten = (k, g) => { const a = g.attributes, n = a.position.count; if (root.HS_NAN) { const L = b => { const r = []; for (let i = 0; i < n; i++) for (let j = 0; j < b.itemSize; j++) r.push(b["get" + "XYZ"[j]](i)); return r; }; root.HS_NAN.push({ k, P: L(a.position), N: L(a.normal), C: L(a.aC), E: L(a.aE), G: L(a.aG), I: g.index ? [...g.index.array] : [...Array(n).keys()], M: [0] }); } return nhan(k + "#" + n, g); };
  const moDep = (THREE, setG) => { BA = [THREE, setG]; nap("mao"); };
  /** animations built in Blender (blender3d/animations.py -> data/animations.js): write the pose at time u (0..1) into P. vong: looping */
  const AN = root.HS_ANIM || {};
  function mau(ten, u, P = {}, vong) { const C = AN[ten]; if (!C) return P; u = vong ? u - Math.floor(u) : Math.max(0, Math.min(1, u)); for (const k in C) { const L = C[k], x = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); P[k] = L[i] + (L[i + 1] - L[i]) * (x - i); } return P; }
  /** boss: steady breathing, squash then burst on stance change, jerk when hit. S holds state; returns [height, width] to multiply into body size */
  function nhip(S, st, dau, dt, chu = 2.6) { if (S.st !== st) { S.st = st; S.v = 0; } if (dau > .85 && !(S.d < .12)) S.d = 0; S.t = (S.t || 0) + dt / chu; S.v = (S.v ?? 9) + dt / .46; S.d = (S.d ?? 9) + dt / .34; const a = mau("boss_tho", S.t, {}, true), b = mau("boss_vao", S.v), c = mau("boss_dau", S.d); return [a.sz * b.sz * c.sz, a.sn * b.sn * c.sn]; }
  root.HLuoi = { nhan, ten, nap, moDep, mau, nhip, giai, da, boc, thay };
})(typeof self !== "undefined" ? self : this);
