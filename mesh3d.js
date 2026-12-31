/* Loads the meshes sculpted in Blender (blender3d folder, packed into data/models.js) and skins them to bones.
   18 bytes per vertex: position 3 x 16-bit, normal, color, emission, gloss and rim, occlusion. Shared by scene3d.js, cat_rig.js, spirits3d.js. */
(function (root) {
  const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, small_ = new Map();
  const slam = D => { let b = small_.get(D); if (!b) small_.set(D, b = b64(D.buf)); return b; };
  /** D: model set with buf; m: [vertex, vertex count, index, index count, [origin], [step], weights] */
  function solve(THREE, setG, D, m, halt_) {
    const b = slam(D), unit_ = new DataView(b.buffer), [shatter, n, io, k, gust, sc] = m, BU = D.f === 3 ? 20 : 18, lp = D.f === 3 ? new Uint8Array(n * 2) : null, p = new Float32Array(n * 3), rage = halt_ ? new Float32Array(n * 3) : new Int8Array(n * 3), c = new Uint8Array(n * 3), e = new Uint8Array(n * 3), g = new Uint8Array(n * 2), o = new Uint8Array(n);
    for (let i = 0, q = shatter; i < n; i++, q += BU) { for (let j = 0; j < 3; j++) { const a = i * 3 + j; p[a] = gust[j] + sc[j] * unit_.getUint16(q + j * 2, true); rage[a] = halt_ ? unit_.getInt8(q + 6 + j) / 127 : unit_.getInt8(q + 6 + j); c[a] = b[q + 9 + j]; e[a] = b[q + 12 + j]; } g[i * 2] = b[q + 15]; g[i * 2 + 1] = b[q + 16]; o[i] = b[q + 17]; if (lp) { lp[i * 2] = b[q + 18]; lp[i * 2 + 1] = b[q + 19]; } }
    const B = (a, s) => new THREE.BufferAttribute(a, s, true), geo = setG(new THREE.BufferGeometry(), p, halt_ ? new THREE.BufferAttribute(rage, 3) : B(rage, 3), B(c, 3), [B(e, 3), B(g, 2)], new Uint16Array(b.buffer.slice(io, io + k * 2))); geo.setAttribute("aT", B(o, 1)); if (lp) geo.setAttribute("aL", new THREE.BufferAttribute(lp, 2)); if (halt_) { geo.attributes.position.setUsage(THREE.DynamicDrawUsage); geo.attributes.normal.setUsage(THREE.DynamicDrawUsage); } return geo;
  }
  /** skinning: every vertex has a torso share (bent along the spine, computed in cat_rig.js) and at most two limb bones. goc: { name: [position, 3x3 matrix] } in the rest pose */
  function skin(THREE, setG, D, m, XUONG, rootNode) {
    const g = solve(THREE, setG, D, m, true), b = slam(D), n = m[1], p0 = g.attributes.position.array.slice(), n0 = g.attributes.normal.array.slice(), wt = new Float32Array(n), X = new Uint8Array(n * 2), W = new Float32Array(n * 2), L = new Float32Array(n * 12);
    for (let i = 0; i < n; i++) { const q = m[6] + i * 8, A = []; for (let j = 0; j < 4; j++) { const w = b[q + 4 + j] / 255; if (!w) continue; if (b[q + j] === 0) wt[i] += w; else A.push([b[q + j], w]); } A.sort((x, y) => y[1] - x[1]); A.length = Math.min(2, A.length); const s = wt[i] + A.reduce((x, y) => x + y[1], 0); wt[i] /= s;
      A.forEach(([x, w], j) => { X[i * 2 + j] = x; W[i * 2 + j] = w / s; const [P, R] = rootNode[XUONG[x]]; for (let k = 0; k < 3; k++) { let u = 0, v = 0; for (let r = 0; r < 3; r++) { u += R[r * 3 + k] * (p0[i * 3 + r] - P[r]); v += R[r * 3 + k] * n0[i * 3 + r]; } L[i * 12 + j * 6 + k] = u; L[i * 12 + j * 6 + 3 + k] = v; } }); }
    if (D.f === 3) g.setAttribute("aR", new THREE.BufferAttribute(p0, 3)); return g.userData.skin = { g, n, p0, n0, wt, X, W, L, pa: g.attributes.position.array, na: g.attributes.normal.array }, g;
  }
  /** M: column matrix (three.js) per bone; P, N: vertices and normals of the already-bent torso, stored in da.pa and da.na */
  function wrapUp(d, M) {
    const { n, wt, X, W, L, pa, na } = d; for (let i = 0; i < n; i++) { const w0 = wt[i]; if (w0 > .996) continue; const a = i * 3; let x = pa[a] * w0, y = pa[a + 1] * w0, z = pa[a + 2] * w0, u = na[a] * w0, v = na[a + 1] * w0, t = na[a + 2] * w0;
      for (let j = 0; j < 2; j++) { const w = W[i * 2 + j]; if (w < .002) continue; const e = M[X[i * 2 + j]], q = i * 12 + j * 6, lx = L[q], ly = L[q + 1], lz = L[q + 2], mx = L[q + 3], my = L[q + 4], mouthZ = L[q + 5]; x += w * (e[0] * lx + e[4] * ly + e[8] * lz + e[12]); y += w * (e[1] * lx + e[5] * ly + e[9] * lz + e[13]); z += w * (e[2] * lx + e[6] * ly + e[10] * lz + e[14]); u += w * (e[0] * mx + e[4] * my + e[8] * mouthZ); v += w * (e[1] * mx + e[5] * my + e[9] * mouthZ); t += w * (e[2] * mx + e[6] * my + e[10] * mouthZ); }
      pa[a] = x; pa[a + 1] = y; pa[a + 2] = z; na[a] = u; na[a + 1] = v; na[a + 2] = t; }
  }
  /** meshes replacing code-built primitives: key "name.index", with the original's vertex count to confirm it is still the same primitive */
  function swap(THREE, setG, name_, ledger) { const D = (root.HS_MODELS || {}).extras, q = D && D.L[name_]; return q && q[0] === ledger ? solve(THREE, setG, D, q[1], true) : null; }
  /* Each chapter's detailed meshes (source/blender3d/detail, packed into data/dep_<chapter>.js). Every shape is first built in code, then swapped in place when the file arrives, so nobody waits and the game still plays without the file. */
  const MODELS2 = new Map(), PENDING = new Map(), LOADING_ = new Map(); let BASE = null;
  function swapGeo(g, D, r, skin) { const m = skin ? root.HMesh2.skin(BASE[0], BASE[1], D, r, D.bones_, D.rootNode) : solve(BASE[0], BASE[1], D, r, true); for (const t in g.attributes) if (!m.attributes[t]) g.deleteAttribute(t); for (const t in m.attributes) g.setAttribute(t, m.attributes[t]); g.setIndex(m.index); const kn = g.userData.onLoad_; g.userData = { ...m.userData, onLoad_: kn }; if (g.boundingSphere) g.computeBoundingSphere(); if (kn) for (const f of kn) f(g); }
  /** g: code-built geometry; k: key in the file. Returns g itself */
  function accept_(k, g, skin) { const c = MODELS2.get(k); if (c) swapGeo(g, c[0], c[1], skin); else { if (!PENDING.has(k)) PENDING.set(k, []); PENDING.get(k).push([g, skin]); } return g; }
  function charging(id, ver = "") { if (LOADING_.has(id)) return LOADING_.get(id); const p = new Promise(ok => { const s = document.createElement("script"); s.src = `data/detail_${id}.js${ver}`; s.onload = () => { const D = (root.HS_SCULPT || {})[id]; if (D) for (const k in D.L) { const c = [D, D.L[k]]; MODELS2.set(k, c); const L = PENDING.get(k); if (L) { PENDING.delete(k); for (const [g, skin] of L) swapGeo(g, c[0], c[1], skin); } } ok(!!D); }; s.onerror = () => ok(false); document.head.append(s); }); LOADING_.set(id, p); return p; }
  /** shapes that skip the sculptor (cat, lotus pond): name them to receive detailed meshes */
  const name_ = (k, g) => { const a = g.attributes, n = a.position.count; if (root.HS_SLAT) { const L = b => { const r = []; for (let i = 0; i < n; i++) for (let j = 0; j < b.itemSize; j++) r.push(b["get" + "XYZ"[j]](i)); return r; }; root.HS_SLAT.push({ k, P: L(a.position), N: L(a.normal), C: L(a.aC), E: L(a.aE), G: L(a.aG), I: g.index ? [...g.index.array] : [...Array(n).keys()], M: [0] }); } return accept_(k + "#" + n, g); };
  const openSculpt = (THREE, setG) => { BASE = [THREE, setG]; charging("feline"); };
  /** animations built in Blender (blender3d/animations.py -> data/animations.js): write the pose at time u (0..1) into P. hoop: looping */
  const AN = root.HS_ANIM || {};
  function color_(name_, u, P = {}, hoop) { const C = AN[name_]; if (!C) return P; u = hoop ? u - Math.floor(u) : Math.max(0, Math.min(1, u)); for (const k in C) { const L = C[k], x = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); P[k] = L[i] + (L[i + 1] - L[i]) * (x - i); } return P; }
  /** boss: steady breathing, squash then burst on stance change, jerk when hit. S holds state; returns [height, width] to multiply into body size */
  function beat2(S, st, rooster2, dt, wording = 2.6) { if (S.st !== st) { S.st = st; S.v = 0; } if (rooster2 > .85 && !(S.d < .12)) S.d = 0; S.t = (S.t || 0) + dt / wording; S.v = (S.v ?? 9) + dt / .46; S.d = (S.d ?? 9) + dt / .34; const a = color_("boss_breath", S.t, {}, true), b = color_("boss_enter", S.v), c = color_("boss_rooster2", S.d); return [a.sz * b.sz * c.sz, a.sn * b.sn * c.sn]; }
  root.HMesh2 = { accept_, name_, charging, openSculpt, color_, beat2, solve, skin, wrapUp, swap };
})(typeof self !== "undefined" ? self : this);
