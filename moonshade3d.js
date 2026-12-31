/* Visuals for Nguyệt Ảnh: poses per move, crescent blades, long slash streaks, guard stance, four clones, entrance, and the knockout where the two cats dash past each other.
   scene3d.js calls: dau() at the start of each frame, dang() to set the pose, moiKhung() for effects, on() when the rules (moonshade.js) emit an event; vao(), haGuc(), mayPha(), mayNguyet() when the camera belongs to that scene. */
(function (root) {
root.HAnh3d = function (G) {
  const { THREE, C, K, KK, uT, uDo, SIT, scFx, goc, up3, cam, AM, catPose, setCam, lay, quad, burst, splash, ripple, glow, hat, slash, chan, bongMa, chop, flash, vong, diem, tieng, tiLe, DA } = G, T = root.HTudo, { clamp, lerp, ang, dir, wrap } = T;
  const { sin, cos, PI, hypot, random, abs, min, max, floor } = Math, TAU = PI * 2, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a, DO = C.do, KHOI = [.34, .05, .16], NG = [.36 / Math.hypot(.36, .8607), .8607 / Math.hypot(.36, .8607)], NGZ = .36;      // NG: direction of the moon over the lake
  const SM = (u, vs, fs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT, ...u }, vertexShader: vs, fragmentShader: fs }), VU = "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", _v = new THREE.Vector3(), mau = () => ({ value: new THREE.Vector3() });
  const them = (g, m) => { const e = new THREE.Mesh(g, m); e.visible = false; e.frustumCulled = false; e.rotation.order = "ZYX"; gfx.add(e); return e; }, gfx = new THREE.Group(); gfx.rotation.x = -PI / 2; scFx.add(gfx);

  /* ------------------------------------------------------------ crescent blade: flying crescent moon, back facing forward */
  const G_LUOI = (() => { const P = [], U = [], I = [], n = 24; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = u * 1.95, w = .46 * (1 - u * u) ** .7, x = sin(a), y = -cos(a); P.push(x, y, 0, x * (1 - w), y * (1 - w) + .10 * w, 0); U.push(i / n, 1, i / n, 0); if (i) { const b = (i - 1) * 2; I.push(b, b + 1, b + 3, b, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })();
  const LUOI = Array.from({ length: 16 }, () => them(G_LUOI, SM({ uC: mau() }, VU, "uniform vec3 uC;varying vec2 vU;void main(){float e=smoothstep(.45,1.,vU.y),d=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);gl_FragColor=vec4((uC*(.55+1.1*vU.y)+vec3(1.,.9,.85)*e*e*.9)*(.35+.65*d),1.);}"))); let lI = 0;
  function dao(p) {
    const e = LUOI[lI++]; if (!e) return; const c = p.phan ? G.vuot() : DO, s = (.78 + .10 * p.qua) * min(1, .4 + p.t * 6) * (p.co || 1), t = uT.value; e.visible = true; e.position.set(p.x, p.y, p.z); e.rotation.set(0, .55 * sin(p.id * 2.1) + (p.qua ? .5 * sin(t * 30) : 0), p.a); e.scale.setScalar(s); e.material.uniforms.uC.value.set(...c); glow(p.x, p.y, p.z, 1.7 * s, c, .38);
    const [x, y] = dir(p.a); for (const q of [-1, 1]) hat(p.x - y * q * .7 * s - x * .3, p.y + x * q * .7 * s - y * .3, p.z + rnd(.05), -x * 2, -y * 2, 0, c, .16 + .05 * p.qua, .3 + .06 * p.qua, 0, 1); if (random() < .18) ripple(p.x, p.y, .3); if (p.qua > 1) hat(p.x, p.y, p.z, rnd(3), rnd(3), rnd(3), C.kim, .16, .35, 0);
  }

  /* ------------------------------------------------------------ long slash: two crossed planes along the cut line, flashing then thinning */
  const G_VET = (() => { const P = [], U = [], I = []; for (const [k, a] of [[0, 1], [1, 0]]) { const s = P.length / 3; for (const [w, l] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(w * a, -l, w * k); U.push(w * .5 + .5, l); } I.push(s, s + 1, s + 3, s, s + 3, s + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })();
  const VET = Array.from({ length: 14 }, () => ({ t: 9, l: 1, e: them(G_VET, SM({ uC: mau(), uP: { value: 0 }, uS: { value: 0 } }, VU, "uniform float uP,uS;uniform vec3 uC;varying vec2 vU;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){float x=abs(vU.x*2.-1.),d=smoothstep(uP*3.2+.02,uP*3.2-.12,vU.y)*sin(3.1416*clamp(vU.y,0.02,.98)),w=(1.-uP)*(.55+.45*h(floor(vU.y*40.)+uS));float a=smoothstep(w,0.,x),b=smoothstep(w*.28,0.,x);gl_FragColor=vec4((uC*a*a*.95+vec3(1.,.92,.88)*b*1.2)*pow(max(d,0.),.35)*(1.-uP*uP),1.);}")) })); let vI = 0;
  function vetDai(x, y, a, r, w = 1, z = .95, c = DO, l = .34) { const v = VET[vI++ % VET.length], e = v.e; v.t = 0; v.l = l; e.visible = true; e.position.set(x, y, z); e.rotation.set(0, rnd(.25), a); e.scale.set(w, r, w); e.material.uniforms.uC.value.set(...c); e.material.uniforms.uP.value = 0; e.material.uniforms.uS.value = random() * 99; }

  /* ------------------------------------------------------------ guard: a blood-moon disc raised in front */
  const KHIEN = them(new THREE.PlaneGeometry(2, 2).rotateX(PI / 2), SM({ uA: { value: 0 }, uV: { value: 0 } }, VU, "uniform float uT,uA,uV;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float f=smoothstep(.05,0.,abs(r-.92))*1.1+smoothstep(.025,0.,abs(r-.80))*step(.35,fract(a*1.2732+uT*.5))*.8+smoothstep(.03,0.,abs(r-.52))*step(.5,fract(a*1.9099-uT*.7))*.7;float m=smoothstep(.70,.66,r)*smoothstep(.56,.62,length(p-vec2(.24,.10)));f+=m*.75+smoothstep(.95,.2,r)*.10*step(r,.92);f+=uV*smoothstep(1.,.0,r)*1.2;gl_FragColor=vec4(vec3(1.,.15,.22)*f*uA+vec3(1.,.8,.7)*f*f*.12*uA,1.);}")); let kA = 0, kV = 0;

  /* ------------------------------------------------------------ four clones: snapshot Nguyệt Ảnh's pose into each copy */
  const W1 = new THREE.Matrix4().makeRotationX(PI / 2), PM = new Map(), PT = AM.luoi.map(s => { if (!PM.has(s.material)) { const m = s.material.clone(); m.uniforms = s.material.uniforms; PM.set(s.material, m); } const e = new THREE.InstancedMesh(s.geometry, PM.get(s.material), 4); e.frustumCulled = e.visible = false; goc.add(e); return e; }), _pt = new THREE.Matrix4(); let ptN = 0;      // four clones drawn in one pass per body part
  const chup = () => { AM.mg.updateWorldMatrix(true, true); const k = ptN++; PT.forEach((e, i) => { e.setMatrixAt(k, _pt.multiplyMatrices(W1, AM.luoi[i].matrixWorld)); e.count = ptN; e.visible = true; e.instanceMatrix.needsUpdate = true; }); };

  /* ------------------------------------------------------------ poses */
  const M = { st: "di", t: 9, d: 0, combo: 0, spd: 0, vz: 0, nhay: 0, iv: 0, nap: false, giu: 0 }, S = { x: 0, y: 0, z: 0, st: "", w: 0, ve: 9, fl: 0, zc: 0, mt: 0 };
  const TH = {
    rinh: { pitch: .62, z: -.02, sq: .80, f1: -.85, p1: .42, f2: -2.55, p2: .95, e: .95, h1: -.55, h2: .45, brow: 1, eye: .9, ear: .9, mouth: .3, fly: .4, amp: .28, hk: .95, vuot: 1 },
    thu: { pitch: -.06, sq: .92, f1: -1.72, p1: -.72, f2: -1.72, p2: -.72, e: .4, h1: .28, h2: .28, brow: 1, eye: .7, ear: .6, nod: .10, amp: .08 },
    nem: { vuot: 1, pitch: -.16, sq: 1.14, f1: -2.9, p1: .85, f2: -2.7, p2: .85, e: .7, h1: .3, h2: -.2, brow: 1, eye: .9, ear: .9, mouth: .5, fly: .5 },
    gam: { vuot: 1, pitch: -.22, sq: 1.16, f1: -.7, p1: 1.15, f2: -.7, p2: 1.15, e: .7, h1: .3, h2: .3, brow: 1, eye: 1.12, ear: 1, mouth: 1, puff: 1.9, fly: .4, amp: .3 },
    bay: { vuot: 1, pitch: .18, sq: 1.10, f1: -1.35, p1: 1.25, f2: -1.35, p2: 1.25, e: 1, h1: -.15, h2: .2, brow: 1, eye: 1.05, ear: .9, mouth: .4, fly: .85, puff: 1.6, amp: .34 },
    lao: { pitch: .42, roll: 0, nod: .5, eye: .35, ear: 1, mouth: .5, sq: .9, e: .5, f1: -.35, p1: .2, f2: -.3, p2: .2, amp: .3 },
    met: { pitch: .50, nod: .28, eye: .6, ear: .85, mouth: .7, brow: .6, e: .4, f1: -.55, p1: .22, f2: -.5, p2: .22, sq: .9 },
    quy: { pitch: .5, sq: .86, f1: -.62, p1: .12, f2: -1.6, p2: .9, e: .8, h1: -.9, h2: .7, eye: .08, brow: .8, ear: .5, nod: -.2 },
    dung: { pitch: -.34, sq: 1.14, bx: -.42, f1: -3.0, p1: .42, q1: .20, r1: 1.05, f2: -3.0, p2: .42, q2: .20, r2: 1.05, e: 1, h1: .10, h2: -.22, g1: 1.04, g2: 1, z: .06, brow: 1, eye: 1.12, ear: 1, mouth: .9, fly: .25, puff: 1.7, amp: .28, vuot: 1 },
    diu: { eye: 1, brow: .3, nod: .02, pitch: .1 } };
  let ngay_ = false; const dat = (dt, m, o) => { Object.assign(M, { st: "di", t: 9, d: 0, combo: 0, spd: 0, vz: 0 }, m); AM.dang(M, dt, ngay_ ? { ...o, ngay: true } : o); };
  /** slash: crouch low to stalk, twist and raise the claws, hold until the move fires, then sweep very fast. A heavy slash rears up fully on the hind legs, raises both claws high and chops down with the whole body */
  const chem = (b, dt, k, nang, tay, daChem) => {
    const o = { x: b.x, y: b.y, z: b.z, a: b.a }, r = .03 * sin(uT.value * 60) * ease((k - .6) / .3); if (daChem) return dat(dt, { ...o, st: "cao", combo: nang ? 2 : tay, d: 1, t: nang ? .27 + min(.62, daChem * 2.6) : .27 + min(.36, daChem * 3.4) + .5 * clamp((daChem - .12) / .5) });
    if (k < (nang ? .22 : .16)) return dat(dt, o, { p: { ...TH.rinh, pitch: .72, sq: .74, bx: .25, vuot: 1 }, k: 24 }); if (nang) return dat(dt, o, { p: { ...TH.dung, roll: r, f1: -3.0 + r, f2: -3.0 - r, bz: r }, k: 17 }); dat(dt, { ...o, st: "cao", combo: tay, d: 1, t: .20 }, { p: { bx: -.30, pitch: .16, sq: 1.06, mouth: .5, roll: (tay ? -.24 : .24) + r }, k: 22 });
  };
  function dang(dt, A) {
    const b = A.b, t = uT.value, k = clamp(b.k || 0), vz = dt > 1e-5 ? (b.z - S.z) / dt : 0, vx = dt > 1e-5 ? (b.x - S.x) / dt : 0, vy = dt > 1e-5 ? (b.y - S.y) / dt : 0, o = { x: b.x, y: b.y, z: b.z, a: b.a, spd: min(9.6, b.spd || 0), vz }; if (b.st !== S.st) { S.st = b.st; S.w = 0; } S.w += dt; S.x = b.x; S.y = b.y; S.z = b.z; S.ve += dt; if (b.vungT > 0) b.vungT -= dt; const st = b.st;
    if (st === "nghi" || st === "yen") { if (b.vungT > 0) chem(b, dt, 1, false, 1, .3 - b.vungT + .01); else { const l = hypot(vx, vy); if (l > 1.2 && dt > 1e-5) { const q = clamp(wrap(ang(vx, vy) - b.a), -1.05, 1.05); dat(dt, { ...o, a: b.a + q, spd: min(7, l) }, { p: { turn: -q * .75, brow: 1, eye: .9, ear: .5 } }); } else dat(dt, { ...o, spd: 0 }, { p: { ...TH.rinh, pitch: .36, sq: .9 + .02 * sin(t * 3), f2: -1.1, p2: .5 } }); } }
    else if (st === "vo" && !b.n) b.fired ? dat(dt, { ...o, st: "ne" }) : dat(dt, o, { p: TH.rinh, k: 22 });
    else if (st === "vo" || st === "phankich") chem(b, dt, k, b.nang, (b.n || 0) % 2, b.fired ? max(.001, b.t - (S.no ?? b.t)) : 0);
    else if (st === "dao") b.n && b.t < .45 ? dat(dt, { ...o, st: "ban", d: .3, t: min(.3, b.t) }) : b.n ? dat(dt, { ...o, spd: 0 }, { p: TH.rinh }) : dat(dt, o, { p: TH.nem, k: 20 });
    else if (st === "nhao") b.z > .2 ? dat(dt, vz > -1 ? { ...o, vz: 6 } : { ...o, st: "bo", t: 1 }, vz > -1 ? { spin: ease(clamp(b.z / 6)) * TAU } : {}) : dat(dt, o, { p: { ...TH.rinh, sq: .70, f2: -.85, p2: .42 }, k: 26 });
    else if (st === "thu") dat(dt, o, { p: TH.thu, k: 26 });
    else if (st === "gam") { const g = ease(b.t / .3); dat(dt, o, { p: g < .5 ? { ...TH.rinh, f2: -.9, p2: .3 } : TH.gam, k: 20 }); }
    else if (st === "nguyet") dat(dt, { ...o, vz: 0, z: b.z + .12 * sin(t * 2.4) }, { st: "ngoi", p: S.ve < .5 ? { ...TH.bay, f1: lerp(-3, -.5, out(S.ve / .22)), p1: lerp(1, -.6, out(S.ve / .22)), roll: lerp(.4, -.4, out(S.ve / .22)), mouth: 1 } : TH.bay, k: 18 });
    else if (st === "choang" && b.z > .35) dat(dt, { ...o, st: "dau", t: 1 }, { spin: (TAU - (t * 6.5) % TAU), p: { pitch: -.5, puff: 1.6 } });
    else if (st === "choang") dat(dt, { ...o, spd: 0 }, { p: { ...TH.lao, roll: .16 * sin(t * 3.1), tilt: .3 * sin(t * 2.6), turn: .2 * sin(t * 2.1) }, k: 12 });
    else if (st === "loang") dat(dt, { ...o, st: "dau", t: b.t < .08 ? .05 : 1 }, b.t < .4 ? {} : { p: { ...TH.lao, pitch: .2, e: .7 }, k: 10 });
    else if (st === "met") dat(dt, { ...o, spd: 0 }, { p: { ...TH.met, sq: .9 + .05 * sin(t * 11) }, k: 12 });
    else if (st === "vao") b.z > .2 ? dat(dt, { ...o, vz: -9 }, { p: { ...TH.rinh, f1: -2.6, p1: .9, f2: -2.6, p2: .9, pitch: .3, fly: 1 } }) : dat(dt, o, { p: { ...TH.rinh, sq: .66 + .24 * ease((A.mt - 1.7) / .5), eye: A.mt < 1.95 ? .07 : 1, f2: -.85, p2: .45, pitch: .62 - .3 * ease((A.mt - 1.7) / .6) }, k: 24 });
    else dat(dt, o, {});
    sang(dt, b); if (b.an) AM.mg.visible = false;
  }
  /** flash white when hit, eye color */
  function sang(dt, b) {
    if (S.fl > 0) S.fl = max(0, S.fl - dt * 8); const u = AM.mat.uniforms; if (b.bang <= 0 || !b.bang) u.uFa.value = max(u.uFa.value * .3, S.fl * .42); uDo.value.w = 1;
  }
  /** for staged scenes (spirit_cinematics.js): any pose, and reset the pose instantly when the camera cuts */
  const datCanh = (dt, m, o, b) => { dat(dt, m, o); sang(dt, b); Object.assign(S, { x: b.x, y: b.y, z: b.z, st: b.st }); }, ngay = A => { ngay_ = true; dang(0, A); ngay_ = false; };
  let daDiu = false; const diuMat = w => { const v = G.vuot(); daDiu = true; uDo.value.set(lerp(1, v[0], w), lerp(.10, v[1], w), lerp(.14, v[2], w), 1 - .25 * w); };

  /* ------------------------------------------------------------ events */
  /** glint in the eyes: an attack is coming */
  const loe = (A, s = 1) => { const b = A.b, [x, y] = dir(b.a); quad(2, b.x + x * .55, b.y + y * .55, b.z + 1.35, .3, 2.3 * s * clamp(hypot(K.x - b.x, K.y - b.y) / 7, .3, 1), .24, [1, .5, .42], 1, false, .6); };
  const khoi = (x, y, z, n = 26) => { burst(x, y, z, n, KHOI, { v: 4.5, g: 1, s: .5, l: .7 }); burst(x, y, z, n * .5, DO, { v: 7, g: 0, s: .2, l: .45 }); };
  const bong = (l = .4, c = DO) => bongMa(c, l, null, AM.luoi);
  function on(d, A) {
    const m = A.m, b = A.b, k = d.k, [x, y] = dir(d.a ?? b.a), z = d.z ?? 1;
    if (k === "ha") { splash(d.x, d.y, 3); vong(d.x, d.y, .8, 13, 2.4, .9, DO); quad(1, d.x, d.y, .2, 1, 22, .8, DO, 1, true); quad(2, d.x, d.y, 1, 1, 9, .25, C.trang, .8); burst(d.x, d.y, .4, 60, DO, { v: 12, up: 1.6, s: .26, l: 1 }); chan(d.x, d.y, .6, .08, .8, 1); K.sh = 1.4; flash.a = .12; }
    else if (k === "ngam") loe(A); else if (k === "luot") { bong(.5); S.vx = b.x; S.vy = b.y; quad(1, d.x, d.y, z, .5, 5, .3, DO, .9); splash(d.x, d.y, 1.3); K.sh = max(K.sh, .4); }
    else if (k === "vung") { S.no = b.t; const h = d.nang, g = clamp(hypot(K.x - d.x - x * 2, K.y - d.y - y * 2, K.z - z) / 8, .45, 1); slash(d.x + x * 1.5, d.y + y * 1.5, z + .05, (h ? 4.2 : 3.0) * g, h ? rnd(.3) + 1.2 : d.n % 2 ? .55 : -.55, DO, d.n % 2 ? -1 : 1, 1); slash(d.x + x * 1.7, d.y + y * 1.7, z + .05, (h ? 3.4 : 2.3) * g, h ? 1.4 : d.n % 2 ? .7 : -.4, [1, .72, .62], d.n % 2 ? -1 : 1, .55); if (h) { quad(1, d.x + x * 1.6, d.y + y * 1.6, .15, .5, 8, .35, DO, .9, true); splash(d.x + x * 2.6, d.y + y * 2.6, 1.8); bong(.35); K.sh = max(K.sh, .5); } else splash(d.x + x * 2, d.y + y * 2, .6); }
    else if (k === "nem") { quad(2, d.x + x, d.y + y, z, .5, 4.4, .2, DO, 1); slash(d.x + x * 1.2, d.y + y * 1.2, z, 3.4, .1, DO, 1, .9); bong(.3); K.sh = max(K.sh, .25); }
    else if (k === "nhay") { splash(d.x, d.y, 1.6); quad(1, d.x, d.y, .15, .5, 6, .35, DO, .8, true); loe(A); } else if (k === "nen") { splash(d.x, d.y, 2.6); vong(d.x, d.y, .6, 6.5, 2, .55, DO); quad(1, d.x, d.y, .15, .6, 9, .45, DO, .7, true); quad(2, d.x, d.y, .8, .6, 3.6, .16, C.trang, .5); burst(d.x, d.y, .3, 40, DO, { v: 11, up: 2, s: .24, l: .7 }); chan(d.x, d.y, .4, .05, .5); K.sh = max(K.sh, 1); }
    else if (k === "thu") { kA = .01; quad(1, d.x + x * .8, d.y + y * .8, z, 4.5, 1.4, .3, DO, 1); loe(A, 1.2); } else if (k === "chan") { kV = 1; const h = b.st === "phankich"; quad(2, d.x + x, d.y + y, z, .5, h ? 5.5 : 3, .2, C.trang, .9, false, .5); quad(1, d.x + x, d.y + y, z, .6, h ? 7 : 3.5, .3, DO, 1); burst(d.x + x, d.y + y, z, h ? 34 : 14, [1, .6, .45], { v: 10, s: .18, l: .5 }); K.sh = max(K.sh, h ? .9 : .35); }
    else if (k === "vothu") { kA = 0; quad(2, d.x + x, d.y + y, z, 1, 11, .3, C.trang, 1, false, 1.5); quad(1, d.x, d.y, z, 1, 14, .5, DO, 1); burst(d.x + x, d.y + y, z, 90, DO, { v: 13, s: .3, l: 1.1, g: -9 }); burst(d.x + x, d.y + y, z, 40, G.vuot(), { v: 9, s: .24, l: .9 }); chan(d.x, d.y, z, .08, .7, 1); K.sh = 1.3; K.punch = 1.3; flash.a = .2; }
    else if (k === "bien") { khoi(d.x, d.y, z); if (AM.mg.visible) bong(.55); } else if (k === "hien") { khoi(d.x, d.y, z, 16); quad(1, d.x, d.y, z, 2.6, .5, .22, DO, .9); if (b.st === "phankich") { loe(A, 1.5); KK.xT = 0; } }
    else if (k === "bong") { for (const B of A.bong) { khoi(B.x, B.y, 1, 16); quad(1, B.x, B.y, .15, .4, 4, .4, DO, .8, true); } K.sh = max(K.sh, .4); }
    else if (k === "chem") { vetDai(d.x, d.y, d.a, d.r + 1, .85, .95, DO, .36); for (let i = 1; i < 5; i++) splash(d.x + x * i * 3.4, d.y + y * i * 3.4, .7); K.sh = max(K.sh, .5); }
    else if (k === "nguyet") { S.ve = 9; quad(1, d.x, d.y, .2, 1, 24, .8, DO, 1, true); splash(d.x, d.y, 2); K.sh = max(K.sh, .6); flash.a = .08; loe(A, 1.6); diem("nguyet"); }
    else if (k === "ve") { S.ve = 0; slash(d.x + x, d.y + y, z, 4.6, rnd(1.4), DO, random() < .5 ? 1 : -1, 1); quad(2, d.x, d.y, z, .6, 5, .22, DO, .9); }
    else if (k === "xet") { const h = d.h; if (!h.dai) return; const [p, q] = dir(h.a), g = (m.x - h.x) * p + (m.y - h.y) * q; vetDai(h.x, h.y, h.a, h.r, 1.25, 1.1, DO, .42); for (const e of [-6, -2, 2, 6]) splash(h.x + p * (g + e + rnd(1)), h.y + q * (g + e + rnd(1)), 1); K.sh = max(K.sh, .8); chan(m.x, m.y, .5, .02, .35, .5); }
    else if (k === "tung") { splash(d.x, d.y, 2); quad(1, d.x, d.y, .2, .6, 9, .45, C.kim, .9, true); vong(d.x, d.y, .5, 4.5, 3, .55, C.nuoc); for (let i = 0; i < 24; i++) hat(d.x + rnd(.6), d.y + rnd(.6), .3, rnd(1.5), rnd(1.5), 7 + 9 * random(), i % 2 ? C.kim : C.nuoc, .2, .7, -10, .4); K.punch = max(K.punch, 1); K.sh = max(K.sh, .8); }
    else if (k === "nenxuong") { splash(d.x, d.y, 3); vong(d.x, d.y, .8, 9, 2.8, .7, C.nuoc); quad(1, d.x, d.y, .15, .8, 14, .5, C.kim, 1, true); quad(2, d.x, d.y, .8, 1, 8, .2, C.trang, .9); burst(d.x, d.y, .3, 50, C.nuoc, { v: 13, up: 2.4, s: .26, l: .9, g: -14 }); chan(d.x, d.y, .5, .09, .7, 1); K.sh = 1.4; K.punch = 1; }
    else if (k === "roi") splash(d.x, d.y, 1);
    else if (k === "tra") { const c = d.qua > 2 ? C.kim : DO; quad(1, d.x + x, d.y + y, z, .5, 4 + d.qua, .28, c, 1); quad(2, d.x + x, d.y + y, z, .4, 2.6 + d.qua * .6, .16, C.trang, .8); slash(d.x + x, d.y + y, z, 3, rnd(1), DO, 1, 1); burst(d.x + x, d.y + y, z, 12 + 6 * d.qua, c, { v: 8, s: .18, l: .4 }); K.sh = max(K.sh, .25 + .12 * d.qua); K.punch = max(K.punch, .3 + .15 * d.qua); }
    else if (k === "thangtra") { quad(2, d.x, d.y, z, 1, 6 + 2 * d.qua, .3, C.kim, 1, false, 1); quad(3, d.x, d.y, z, 1, 8, .6, G.vuot(), .9); burst(d.x, d.y, z, 50, C.kim, { v: 13, s: .26, l: .9 }); chan(d.x, d.y, z, .07, .6); K.sh = 1.1; K.punch = 1.1; flash.a = .14; }
  }

  /* ------------------------------------------------------------ every frame */
  function dau(dt, A, co) { lI = 0; for (const e of LUOI) e.visible = false; for (const e of PT) e.visible = false; ptN = 0; AM.mg.visible = co; }
  const mat_ = (s, v) => { AM.J["Mat" + s].getWorldPosition(v); return [v.x, -v.z, v.y]; }; let mx = 0;
  function moiKhung(dt, A, mode) {
    const b = A.b, t = uT.value, danh = mode === "" && A.mode === "danh";
    for (const v of VET) if (v.e.visible) { v.t += dt; const u = v.t / v.l; v.e.visible = u < 1; v.e.material.uniforms.uP.value = clamp(u); }
    // moon shield
    const co = danh && b.st === "thu" && !b.no; kA = co ? min(1, kA + dt * 6) : max(0, kA - dt * 9); kV = max(0, kV - dt * 5); KHIEN.visible = kA > .01; if (KHIEN.visible) { const [x, y] = dir(b.a), s = 1.25 * out(kA) * (1 + .05 * sin(t * 9)) * (1 + .12 * kV); KHIEN.position.set(b.x + x * .75, b.y + y * .75, b.z + 1.05); KHIEN.rotation.set(0, 0, b.a); KHIEN.scale.setScalar(s); KHIEN.material.uniforms.uA.value = kA * (.95 + .2 * sin(t * 12)); KHIEN.material.uniforms.uV.value = kV; }
    // clones: stalk, then dash through one by one
    if (danh && A.bong.length) { const w = AM.mg.visible; A.bong.forEach((B, i) => { if (B.xong) { if (!B.tan) { B.tan = true; khoi(B.x, B.y, 1, 20); } return; } const la = B.t > B.T; if (ptN >= 4) return; dat(0, { x: B.x, y: B.y, z: 0, a: B.a, st: la ? "ne" : "di" }, { ngay: true, p: la ? {} : { ...TH.rinh, sq: .78 + .02 * sin(t * 40 + i) } }); chup(); glow(B.x, B.y, 1, 2.2, DO, .16 + .3 * clamp((B.t - B.T + .4) / .4)); if (la) { hat(B.x, B.y, .9 + rnd(.4), 0, 0, 0, DO, .4, .35, 0); if (random() < .5) bong(.3); } else if (random() < .4) hat(B.x + rnd(.4), B.y + rnd(.4), .3 + random(), 0, 0, 1.6, KHOI, .4, .6, 0); }); AM.mg.visible = w; }
    if (!AM.mg.visible) return;
    // red eyes leave light streaks
    for (const s of [1, -1]) { const [x, y, z] = mat_(s, _v), nhanh = b.spd > 12 || b.st === "vo" || b.st === "nhao" || b.st === "phankich"; glow(x, y, z, .34 + (b.pha > 1 ? .08 : 0), uDo.value.x > .6 ? DO : G.vuot(), .85); if (danh && nhanh) hat(x, y, z, 0, 0, 0, DO, .13, .28, 0); }
    if (danh) {
      const q = b.pha + (b.st === "gam" || b.st === "nguyet" ? 1 : 0); if (q > 1 && b.st !== "choang") { DA.khi(b.x, b.y, b.z - .1, 1.0 + .16 * q, DO, .16 + .12 * q); if (random() < .14 * q) hat(b.x + rnd(.6), b.y + rnd(.6), b.z + .2, rnd(.3), rnd(.3), 2 + 2 * random(), random() < .5 ? DO : KHOI, .2, .7, 0, .2); }
      if (b.st === "vo" && !b.n && b.fired) { DA.vet(1, b.x, b.y, b.z + .6, .7, DO); if ((mx -= dt) < 0) { mx = .035; bong(.32); } KK.quaD = max(KK.quaD, .05); } else if (b.st === "nhao" && b.z > .3) DA.vet(1, b.x, b.y, b.z + .6, .5, DO);
      if (b.st === "choang" && b.z > .4) DA.vet(1, b.x, b.y, b.z + .6, .35, C.kim);
      if (b.st === "nguyet") { glow(b.x, b.y, b.z + 1, 5.5 + sin(t * 7) * .3, DO, .28); for (let i = 0; i < 2; i++) { const a = random() * TAU, r = 3 + 2 * random(); hat(b.x + cos(a) * r, b.y + sin(a) * r, b.z + 1 + rnd(2), -cos(a) * 6 - sin(a) * 3, -sin(a) * 6 + cos(a) * 3, 0, DO, .16, .5, 0, 0); } }
      if (b.st === "dao" && !b.n) { const [x, y] = dir(b.a); glow(b.x + x * .2, b.y + y * .2, b.z + 1.9, .6 + 1.6 * clamp(b.k), DO, .9, 2, t * 6); }
    }
  }
  function tat() { KHIEN.visible = false; if (VET.some(v => v.e.visible)) for (const v of VET) v.e.visible = false; }

  /* ------------------------------------------------------------ dedicated camera */
  /** line up with the moon so the cat's silhouette sits in the blood moon; R: distance to the cat */
  const quaTrang = (x, y, z, R) => { const h = (z - .7) / NGZ, r = min(R, max(3.2, h)); return [x - NG[0] * r * .933, y - NG[1] * r * .933, max(.6, z - NGZ * r)]; };
  function mayNguyet(u, A) { const b = A.b, z = b.z + 1.1, R = (8.6 - 1.4 * u) / min(1, tiLe() / 1.5) ** .3, [x, y, h] = quaTrang(b.x, b.y, z, R); lay(R, .25); return [x, y, h, b.x, b.y, z + .1, 40]; }
  function mayPha(u, A, s) { const b = A.b, a = b.a + s * (.75 - .65 * u), R = (3.5 - .7 * u) / min(1, tiLe() / 1.5) ** .5, [x, y] = dir(a); lay(R, .7); return [b.x + x * R, b.y + y * R, .55 + .25 * u, b.x, b.y, 1.05 + b.z, 48]; }
  /** entrance: a black shape drops across the blood moon, opens its eyes, then the two cats stand face to face */
  function vao(dt, A, cut, khoa) {
    const b = A.b, m = A.m, u = A.mt, hep = min(1, tiLe() / 1.5); if (u < .05) { S.no = 0; S.lia = false; }
    if (u < 1.72) cut("v0", () => { const z = 4.2, [x, y, h] = quaTrang(0, 6, z, 10.4); setCam(x + .3 * u, y, h, 0, 6, z - .3 - .9 * ease((u - 1.2) / .4), 46 / hep ** .1, dt, 0); lay(10, .15); });
    else if (u < 2.42) { const w = u - 1.72; cut("v1", () => { const a = b.a + .5 - .45 * w, R = (2.9 - .5 * w) / hep ** .45, [x, y] = dir(a); setCam(b.x + x * R, b.y + y * R, .5 + .1 * w, b.x, b.y, .95, 42, dt, 0); lay(R, .8); K.roll = .06; }); if (u - dt < 1.96 && u >= 1.96) { loe(A, 1.2); KK.gan = 0; } }
    else { if (!S.lia) { S.lia = true; K.yaw = ang(m.x - b.x, m.y - b.y); KK.quaD = .1; tieng("ne", .6, .7); } khoa(); }      // camera flies back from Nguyệt Ảnh's face to behind Mặc Liên, no cut
    if (random() < .5) hat(b.x + rnd(7), b.y + rnd(7), 4 * random(), rnd(.4), rnd(.4), .5, random() < .5 ? DO : C.hong, .13, 1.6, 0, 0);
  }

  /* ------------------------------------------------------------ knockout: both cats charge, pass each other, a silence, then Nguyệt Ảnh dissolves into lotus petals */
  let hg = null; const CHAM = .46, LANG = .62, NO = 1.42;
  const thoang = (f, v) => { for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const a = v + s * i * PI / 12, [x, y] = dir(a); if (hypot(f.x + x * 5.4, f.y + y * 5.4) < T.RA - 1.5 && hypot(f.x - x * 5.4, f.y - y * 5.4) < T.RA - 1.5) return a; } return ang(-f.x, -f.y); };
  function haGuc(dt, A, cut, be) {
    const m = A.m, b = A.b; if (hg && hg.giu > 0 && A.mt >= hg.u) { hg.giu -= dt; A.mt = hg.u; } const u = A.mt, xa = 1 / min(1, tiLe() / 1.5) ** .6; if (!hg || u < hg.u) { const r = hypot(b.x, b.y), q = r > 13 ? 13 / r : 1, f = { x: b.x * q, y: b.y * q }, v = thoang(f, ang(m.x - f.x, m.y - f.y)); hg = { u: 0, ...f, v, s: be < 0 ? -1 : 1 }; const [nx, ny] = dir(v); if (hypot(f.x - ny * hg.s * 8, f.y + nx * hg.s * 8) > T.RA && hypot(f.x + ny * hg.s * 8, f.y - nx * hg.s * 8) < hypot(f.x - ny * hg.s * 8, f.y + nx * hg.s * 8)) hg.s *= -1; }
    const [nx, ny] = dir(hg.v), sx = -ny * hg.s, sy = nx * hg.s, moc = x => hg.u < x && u >= x, f = hg, am = hg.v + PI, ab = hg.v, DI = 5.0, cham = u < CHAM - .10 ? 0 : ease((u - CHAM + .10) / .16), pm = lerp(DI, -4.2, cham), pb = -pm, tan = u > NO, le = .55;
    const Mx = f.x + nx * pm + sx * le, My = f.y + ny * pm + sy * le, Bx = f.x + nx * pb - sx * le, By = f.y + ny * pb - sy * le, dt_ = min(dt, .02), sau = u - LANG; KK.toiD = u < CHAM ? .25 : u < NO ? .55 : 0;
    // the player's cat
    if (u < CHAM - .10) catPose({ ...m, x: Mx, y: My, z: 0, a: am, st: "di", spd: 0, iv: 0, vz: 0, nap: false, t: 9 }, dt, { ngay: u < dt * 2, p: TH.rinh }); else if (u < LANG) catPose({ ...m, x: Mx, y: My, z: .25 * sin(PI * cham), a: am, st: "cao", combo: 4, d: .5, t: .03 + .4 * cham, iv: 0, vz: 0, spd: 0, nap: false }, dt, { k: 60 }); else catPose({ ...m, x: Mx, y: My, z: 0, a: am, st: "di", spd: 0, iv: 0, vz: 0, nap: false, t: 9 }, dt, { p: tan ? TH.diu : TH.quy, k: 20 });
    // Nguyệt Ảnh
    b.x = Bx; b.y = By; b.z = 0; b.a = ab; AM.mg.visible = !tan; if (!tan) { if (u < CHAM - .10) dat(dt, { x: Bx, y: By, z: 0, a: ab }, { ngay: u < dt * 2, p: TH.rinh }); else if (u < LANG) dat(dt, { x: Bx, y: By, z: .25 * sin(PI * cham), a: ab, st: "cao", combo: 4, d: .5, t: .03 + .4 * cham }, { k: 60 }); else dat(dt, { x: Bx, y: By, z: 0, a: ab }, { p: { ...TH.quy, nod: .1 + .35 * ease((sau - .45) / .4), pitch: .45 + .25 * ease((sau - .45) / .4), eye: 1 - .9 * ease((sau - .4) / .4) }, k: 14 }); const w = ease((u - NO + .32) / .32); AM.mat.uniforms.uFa.value = .85 * w * w; }
    if (cham > 0 && cham < 1) { DA.vet(0, Mx, My, .8, .34, G.vuot()); DA.vet(1, Bx, By, .8, .34, DO); bong(.4); bongMa(G.vuot(), .4); KK.quaD = .1; KK.vachD = .5; }
    if (moc(CHAM - .10)) { for (const [x, y] of [[Mx, My], [Bx, By]]) splash(x, y, 2); tieng("ne", 1, .8); tieng("ne", .8, 1.2); }
    if (moc(CHAM - 0.05)) { if (!KK.giam) { KK.man = 1.3; hg.giu = .075; } tieng("ne", .9, .6); }      // ink frame: the two cats hang midair for a beat before touching
    if (moc(CHAM)) { const z = 1.05; quad(2, f.x, f.y, z, .5, 4, .2, C.trang, .8, false, .8); quad(1, f.x, f.y, z, 1, 16, .5, C.kim, .7); slash(f.x, f.y, z, 2.8, .5, G.vuot(), 1, .4); slash(f.x, f.y, z, 2.8, -.7, DO, -1, .45); vetDai(f.x + nx * 6, f.y + ny * 6, am, 12, .4, 1.1, G.vuot(), .6); vetDai(f.x - nx * 6, f.y - ny * 6, ab, 12, .3, .9, DO, .6); burst(f.x, f.y, z, 80, C.kim, { v: 14, s: .24, l: .8 }); ripple(f.x, f.y, 2); chan(f.x, f.y, z, .09, .8, 1.2); K.sh = 1.5; K.punch = 1.3; flash.a = .08; tieng("trungnang", 1, .75); tieng("trungnang", .6, 1.3); }
    if (sau > .1 && !tan) { for (let i = 0; i < 5; i++) { const q = clamp((sau - .12 - i * .09) / .3); if (q > 0) { const a = i * 2.1; glow(Bx + cos(a) * .35, By + sin(a) * .35, .7 + .22 * i, .4 + 1.3 * q, i % 2 ? C.kem : DO, q, 2, i + uT.value); } } if (moc(NO - .36)) { quad(2, Bx, By, 1.1, .4, 4, .3, C.trang, 1, false, .8); vetDai(Bx - sx * 1.6, By - sy * 1.6, ang(sx, sy), 3.2, .22, 1.05, C.kem, .5); tieng("hoanhao", .8, 1.3); } }
    if (moc(NO)) { const c = G.vuot(); quad(3, Bx, By, 1.1, 1, 14, 1.2, C.hong, .9); quad(0, Bx, By, 1.1, 3, 14, .6, DO, .8); quad(2, Bx, By, 1.1, 2, 12, .3, C.trang, .9, false, 1); quad(1, Bx, By, .2, 1, 26, .9, C.kem, 1, true); burst(Bx, By, 1.1, 120, DO, { v: 12, s: .32, l: 1.5, g: -2 }); burst(Bx, By, 1.1, 110, C.hong, { v: 7, s: .3, l: 2.2, g: -.5 }); burst(Bx, By, 1.2, 40, c, { v: 9, s: .24, l: 1.6, g: .5 }); vong(Bx, By, .8, 14, 2.6, 1.1, DO); DA.cot(Bx, By, 1.6, 7, 1.5, DO); ripple(Bx, By, 2.4); chan(Bx, By, 1, .05, .8, 1.2); K.sh = 1.3; K.punch = .7; flash.a = .2; tieng("songda", 1, .8); tieng("thaden", .7, 1.2); }
    if (tan) for (let i = 0; i < 2; i++) hat(f.x + rnd(8), f.y + rnd(8), 3 + 4 * random(), rnd(.8), rnd(.8), -1.1, random() < .7 ? C.hong : DO, .2, 2, 0, 0);
    if (u < CHAM - .10) cut("hg0", () => { const w = u / (CHAM - .10), R = (3.7 - .5 * w) * xa ** .6; setCam(Mx + nx * R + sx * 1.55, My + ny * R + sy * 1.55, .62, f.x - nx * 2, f.y - ny * 2, 1.25, 50 - 5 * w, dt, 0); lay(R + 3, .25); K.roll = .05 * hg.s; });
    else if (u < LANG) cut("hg1", () => { const R = 5.6 * xa; setCam(f.x + sx * R + nx * .8, f.y + sy * R + ny * .8, .7, f.x, f.y, 1.15, 58, dt, 0); K.roll = -.10 * hg.s; lay(R, .15); });
    else cut("hg2", () => { const w = u - LANG, P = tiLe() < 1, k = (P ? 4.3 : 2.75 * xa) - .25 * w, g = P ? 2.7 : 1.5 / xa, [cx, cy] = [Mx - nx * k + sx * g, My - ny * k + sy * g]; setCam(cx, cy, .58 + .14 * w, lerp(Mx, Bx, .35) + sx * .35, lerp(My, By, .35) + sy * .35, 1.25 + (tan ? .25 * ease((u - NO) / .8) : 0), 54, dt, 0); K.roll = -.04 * hg.s; lay(k + (u > NO - .45 && u < NO + .5 ? 7.5 : 0), .35); });
    hg.u = u;
  }

  /* ------------------------------------------------------------ menu background, portrait and victory scene */
  function menu(dt, A, mode, o, menuCam) {
    const m = A.m, b = A.b, t = uT.value; uDo.value.set(1, .10, .14, 1); if (mode === "chan") { m.x = 0; m.y = -30; b.x = b.y = b.z = 0; b.a = -.35; b.st = "yen"; dat(dt, { x: 0, y: 0, z: 0, a: -.35 }, { p: { ...TH.rinh, pitch: .22, sq: .98, f1: -.5, f2: -.5, p2: .4, mouth: .5, eye: 1, ear: .55, nod: .06 } }); K.cut = true; setCam(.55, -3.0, .9, .02, 0, 1.12, 38, dt, 0); lay(3, .2); return; }
    Object.assign(m, { x: 0, y: 0, z: 0, a: .35, spd: 0, iv: 0 }); const P = tiLe() < 1, s = sin(t * .33), x = (P ? -1.5 : -3.2) + (P ? 1.2 : .9) * s, y = (P ? 4.4 : 4.0) + .4 * cos(t * .5), v = cos(t * .33) * .55; b.z = 0; b.st = "yen"; const q = clamp(v / .5, -1, 1), a0 = ang(m.x - x, m.y - y), a = a0 + 1.05 * q; dat(dt, { x, y, z: 0, a, spd: 3.1 * abs(q) }, { p: { turn: -.7 * q, brow: 1, ear: .5, nod: .08 } }); b.x = x; b.y = y; b.a = b.ha = a0; catPose(m, dt, { st: "ngoi" }); if (random() < .4) hat(x + rnd(.6), y + rnd(.6), .2 + random(), 0, 0, 1.2, random() < .5 ? DO : KHOI, .22, .9, 0, .2); glow(x, y, .7, 3.2, DO, .16); menuCam(P, dt, t, o);
  }
  /** victory: the shadow returns to its owner, they sit side by side, the red eyes soften to jade */
  function thang(dt, A, s) { const m = A.m, w = daDiu ? 1 : ease((s - .5) / 1.6), v = G.vuot(), cu = daDiu; diuMat(w); daDiu = cu; AM.mg.visible = true; dat(dt, { x: m.x + 1.25, y: m.y + .55, z: 0, a: m.a - .28 }, { st: "ngoi", ngay: s < dt * 2, p: { turn: .35 * sin(s * .5), tilt: .12 * sin(s * .9 + 1) } }); if (random() < .15) hat(m.x + 1.25 + rnd(.5), m.y + .55 + rnd(.5), .3 + random(), 0, 0, 1, v, .14, 1.2, 0, .1); }
  function xoa() { daDiu = false; hg = null; kA = kV = 0; S.st = ""; S.fl = 0; S.ve = 9; uDo.value.set(1, .10, .14, 1); for (const v of VET) v.e.visible = false; KHIEN.visible = false; AM.mg.visible = false; }
  return { TH, dat: datCanh, ngay, diuMat, vetDai, dau, dang, on, dao, moiKhung, tat, vao, haGuc, mayNguyet, mayPha, menu, thang, xoa, set fl(v) { S.fl = v; }, get fl() { return S.fl; } };
};
})(typeof self !== "undefined" ? self : this);
