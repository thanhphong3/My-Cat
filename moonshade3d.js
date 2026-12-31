/* Visuals for Nguyệt Ảnh: poses per move, crescent blades, long slash streaks, guard stance, four clones, entrance, and the knockout where the two cats dash past each other.
   scene3d.js calls: rooster2() at the start of each frame, pose_() to set the pose, eachFrame() for effects, on() when the rules (moonshade.js) emit an event; enter(), takedown(), camBreak(), moonCloud() when the camera belongs to that scene. */
(function (root) {
root.HMoon3d = function (G) {
  const { THREE, C, K, KK, uT, uDo, SEATED, scFx, rootNode, up3, cam, AM, catPose, setCam, jolt, quad, burst, splash, ripple, glow, particles, slash, block2, ghost, blink_, flash, hoop, points_, sound, aspect_, CINE } = G, T = root.HFreeRoam, { clamp, lerp, ang, dir, wrap } = T;
  const { sin, cos, PI, hypot, random, abs, min, max, floor } = Math, TAU = PI * 2, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a, RED_ = C.do, SMOKE = [.34, .05, .16], CROWD = [.36 / Math.hypot(.36, .8607), .8607 / Math.hypot(.36, .8607)], MOON_Z = .36;      // CROWD: direction of the moon over the lake
  const SM = (u, vs, fs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT, ...u }, vertexShader: vs, fragmentShader: fs }), VU = "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", _v = new THREE.Vector3(), color_ = () => ({ value: new THREE.Vector3() });
  const addFoe = (g, m) => { const e = new THREE.Mesh(g, m); e.visible = false; e.frustumCulled = false; e.rotation.order = "ZYX"; gfx.add(e); return e; }, gfx = new THREE.Group(); gfx.rotation.x = -PI / 2; scFx.add(gfx);

  /* ------------------------------------------------------------ crescent blade: flying crescent moon, back facing forward */
  const G_MESH = (() => { const P = [], U = [], I = [], n = 24; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, a = u * 1.95, w = .46 * (1 - u * u) ** .7, x = sin(a), y = -cos(a); P.push(x, y, 0, x * (1 - w), y * (1 - w) + .10 * w, 0); U.push(i / n, 1, i / n, 0); if (i) { const b = (i - 1) * 2; I.push(b, b + 1, b + 3, b, b + 3, b + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })();
  const BLADE = Array.from({ length: 16 }, () => addFoe(G_MESH, SM({ uC: color_() }, VU, "uniform vec3 uC;varying vec2 vU;void main(){float e=smoothstep(.45,1.,vU.y),d=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);gl_FragColor=vec4((uC*(.55+1.1*vU.y)+vec3(1.,.9,.85)*e*e*.9)*(.35+.65*d),1.);}"))); let lI = 0;
  function knife(p) {
    const e = BLADE[lI++]; if (!e) return; const c = p.reflect_ ? G.swipe() : RED_, s = (.78 + .10 * p.past) * min(1, .4 + p.t * 6) * (p.co || 1), t = uT.value; e.visible = true; e.position.set(p.x, p.y, p.z); e.rotation.set(0, .55 * sin(p.id * 2.1) + (p.past ? .5 * sin(t * 30) : 0), p.a); e.scale.setScalar(s); e.material.uniforms.uC.value.set(...c); glow(p.x, p.y, p.z, 1.7 * s, c, .38);
    const [x, y] = dir(p.a); for (const q of [-1, 1]) particles(p.x - y * q * .7 * s - x * .3, p.y + x * q * .7 * s - y * .3, p.z + rnd(.05), -x * 2, -y * 2, 0, c, .16 + .05 * p.past, .3 + .06 * p.past, 0, 1); if (random() < .18) ripple(p.x, p.y, .3); if (p.past > 1) particles(p.x, p.y, p.z, rnd(3), rnd(3), rnd(3), C.gold, .16, .35, 0);
  }

  /* ------------------------------------------------------------ long slash: two crossed planes along the cut line, flashing then thinning */
  const G_STREAK = (() => { const P = [], U = [], I = []; for (const [k, a] of [[0, 1], [1, 0]]) { const s = P.length / 3; for (const [w, l] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(w * a, -l, w * k); U.push(w * .5 + .5, l); } I.push(s, s + 1, s + 3, s, s + 3, s + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; })();
  const TRAILS = Array.from({ length: 14 }, () => ({ t: 9, l: 1, e: addFoe(G_STREAK, SM({ uC: color_(), uP: { value: 0 }, uS: { value: 0 } }, VU, "uniform float uP,uS;uniform vec3 uC;varying vec2 vU;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){float x=abs(vU.x*2.-1.),d=smoothstep(uP*3.2+.02,uP*3.2-.12,vU.y)*sin(3.1416*clamp(vU.y,0.02,.98)),w=(1.-uP)*(.55+.45*h(floor(vU.y*40.)+uS));float a=smoothstep(w,0.,x),b=smoothstep(w*.28,0.,x);gl_FragColor=vec4((uC*a*a*.95+vec3(1.,.92,.88)*b*1.2)*pow(max(d,0.),.35)*(1.-uP*uP),1.);}")) })); let vI = 0;
  function longTrail(x, y, a, r, w = 1, z = .95, c = RED_, l = .34) { const v = TRAILS[vI++ % TRAILS.length], e = v.e; v.t = 0; v.l = l; e.visible = true; e.position.set(x, y, z); e.rotation.set(0, rnd(.25), a); e.scale.set(w, r, w); e.material.uniforms.uC.value.set(...c); e.material.uniforms.uP.value = 0; e.material.uniforms.uS.value = random() * 99; }

  /* ------------------------------------------------------------ guard: a blood-moon disc raised in front */
  const SHIELD = addFoe(new THREE.PlaneGeometry(2, 2).rotateX(PI / 2), SM({ uA: { value: 0 }, uV: { value: 0 } }, VU, "uniform float uT,uA,uV;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float f=smoothstep(.05,0.,abs(r-.92))*1.1+smoothstep(.025,0.,abs(r-.80))*step(.35,fract(a*1.2732+uT*.5))*.8+smoothstep(.03,0.,abs(r-.52))*step(.5,fract(a*1.9099-uT*.7))*.7;float m=smoothstep(.70,.66,r)*smoothstep(.56,.62,length(p-vec2(.24,.10)));f+=m*.75+smoothstep(.95,.2,r)*.10*step(r,.92);f+=uV*smoothstep(1.,.0,r)*1.2;gl_FragColor=vec4(vec3(1.,.15,.22)*f*uA+vec3(1.,.8,.7)*f*f*.12*uA,1.);}")); let kA = 0, kV = 0;

  /* ------------------------------------------------------------ four clones: snapshot Nguyệt Ảnh's pose into each copy */
  const W1 = new THREE.Matrix4().makeRotationX(PI / 2), PM = new Map(), PARTS = AM.mesh.map(s => { if (!PM.has(s.material)) { const m = s.material.clone(); m.uniforms = s.material.uniforms; PM.set(s.material, m); } const e = new THREE.InstancedMesh(s.geometry, PM.get(s.material), 4); e.frustumCulled = e.visible = false; rootNode.add(e); return e; }), _pt = new THREE.Matrix4(); let ptN = 0;      // four clones drawn in one pass per body part
  const swoop = () => { AM.mg.updateWorldMatrix(true, true); const k = ptN++; PARTS.forEach((e, i) => { e.setMatrixAt(k, _pt.multiplyMatrices(W1, AM.mesh[i].matrixWorld)); e.count = ptN; e.visible = true; e.instanceMatrix.needsUpdate = true; }); };

  /* ------------------------------------------------------------ poses */
  const M = { st: "walk", t: 9, d: 0, combo: 0, spd: 0, vz: 0, jump: 0, iv: 0, charging: false, hold2: 0 }, S = { x: 0, y: 0, z: 0, st: "", w: 0, drawCmd: 9, fl: 0, centerZ: 0, time_: 0 };
  const POSES = {
    stalk: { pitch: .62, z: -.02, sq: .80, f1: -.85, p1: .42, f2: -2.55, p2: .95, e: .95, h1: -.55, h2: .45, brow: 1, eye: .9, ear: .9, mouth: .3, fly: .4, amp: .28, hk: .95, swipe: 1 },
    test_: { pitch: -.06, sq: .92, f1: -1.72, p1: -.72, f2: -1.72, p2: -.72, e: .4, h1: .28, h2: .28, brow: 1, eye: .7, ear: .6, nod: .10, amp: .08 },
    throwAttack: { swipe: 1, pitch: -.16, sq: 1.14, f1: -2.9, p1: .85, f2: -2.7, p2: .85, e: .7, h1: .3, h2: -.2, brow: 1, eye: .9, ear: .9, mouth: .5, fly: .5 },
    gam: { swipe: 1, pitch: -.22, sq: 1.16, f1: -.7, p1: 1.15, f2: -.7, p2: 1.15, e: .7, h1: .3, h2: .3, brow: 1, eye: 1.12, ear: 1, mouth: 1, puff: 1.9, fly: .4, amp: .3 },
    soar: { swipe: 1, pitch: .18, sq: 1.10, f1: -1.35, p1: 1.25, f2: -1.35, p2: 1.25, e: 1, h1: -.15, h2: .2, brow: 1, eye: 1.05, ear: .9, mouth: .4, fly: .85, puff: 1.6, amp: .34 },
    charge: { pitch: .42, roll: 0, nod: .5, eye: .35, ear: 1, mouth: .5, sq: .9, e: .5, f1: -.35, p1: .2, f2: -.3, p2: .2, amp: .3 },
    tired: { pitch: .50, nod: .28, eye: .6, ear: .85, mouth: .7, brow: .6, e: .4, f1: -.55, p1: .22, f2: -.5, p2: .22, sq: .9 },
    kneel: { pitch: .5, sq: .86, f1: -.62, p1: .12, f2: -1.6, p2: .9, e: .8, h1: -.9, h2: .7, eye: .08, brow: .8, ear: .5, nod: -.2 },
    assemble: { pitch: -.34, sq: 1.14, bx: -.42, f1: -3.0, p1: .42, q1: .20, r1: 1.05, f2: -3.0, p2: .42, q2: .20, r2: 1.05, e: 1, h1: .10, h2: -.22, g1: 1.04, g2: 1, z: .06, brow: 1, eye: 1.12, ear: 1, mouth: .9, fly: .25, puff: 1.7, amp: .28, swipe: 1 },
    calm2: { eye: 1, brow: .3, nod: .02, pitch: .1 } };
  let rain_2 = false; const earned2 = (dt, m, o) => { Object.assign(M, { st: "walk", t: 9, d: 0, combo: 0, spd: 0, vz: 0 }, m); AM.pose_(M, dt, rain_2 ? { ...o, snapNow2: true } : o); };
  /** slash: crouch low to stalk, twist and raise the claws, hold until the move fires, then sweep very fast. A heavy slash rears up fully on the hind legs, raises both claws high and chops down with the whole body */
  const slashHit = (b, dt, k, upgrade_, arm, slashed) => {
    const o = { x: b.x, y: b.y, z: b.z, a: b.a }, r = .03 * sin(uT.value * 60) * ease((k - .6) / .3); if (slashed) return earned2(dt, { ...o, st: "high_", combo: upgrade_ ? 2 : arm, d: 1, t: upgrade_ ? .27 + min(.62, slashed * 2.6) : .27 + min(.36, slashed * 3.4) + .5 * clamp((slashed - .12) / .5) });
    if (k < (upgrade_ ? .22 : .16)) return earned2(dt, o, { p: { ...POSES.stalk, pitch: .72, sq: .74, bx: .25, swipe: 1 }, k: 24 }); if (upgrade_) return earned2(dt, o, { p: { ...POSES.assemble, roll: r, f1: -3.0 + r, f2: -3.0 - r, bz: r }, k: 17 }); earned2(dt, { ...o, st: "high_", combo: arm, d: 1, t: .20 }, { p: { bx: -.30, pitch: .16, sq: 1.06, mouth: .5, roll: (arm ? -.24 : .24) + r }, k: 22 });
  };
  function pose_(dt, A) {
    const b = A.b, t = uT.value, k = clamp(b.k || 0), vz = dt > 1e-5 ? (b.z - S.z) / dt : 0, vx = dt > 1e-5 ? (b.x - S.x) / dt : 0, vy = dt > 1e-5 ? (b.y - S.y) / dt : 0, o = { x: b.x, y: b.y, z: b.z, a: b.a, spd: min(9.6, b.spd || 0), vz }; if (b.st !== S.st) { S.st = b.st; S.w = 0; } S.w += dt; S.x = b.x; S.y = b.y; S.z = b.z; S.drawCmd += dt; if (b.waveT > 0) b.waveT -= dt; const st = b.st;
    if (st === "resting" || st === "still") { if (b.waveT > 0) slashHit(b, dt, 1, false, 1, .3 - b.waveT + .01); else { const l = hypot(vx, vy); if (l > 1.2 && dt > 1e-5) { const q = clamp(wrap(ang(vx, vy) - b.a), -1.05, 1.05); earned2(dt, { ...o, a: b.a + q, spd: min(7, l) }, { p: { turn: -q * .75, brow: 1, eye: .9, ear: .5 } }); } else earned2(dt, { ...o, spd: 0 }, { p: { ...POSES.stalk, pitch: .36, sq: .9 + .02 * sin(t * 3), f2: -1.1, p2: .5 } }); } }
    else if (st === "shatter" && !b.n) b.fired ? earned2(dt, { ...o, st: "dodge" }) : earned2(dt, o, { p: POSES.stalk, k: 22 });
    else if (st === "shatter" || st === "counterStrike") slashHit(b, dt, k, b.upgrade_, (b.n || 0) % 2, b.fired ? max(.001, b.t - (S.rage ?? b.t)) : 0);
    else if (st === "knife") b.n && b.t < .45 ? earned2(dt, { ...o, st: "fire", d: .3, t: min(.3, b.t) }) : b.n ? earned2(dt, { ...o, spd: 0 }, { p: POSES.stalk }) : earned2(dt, o, { p: POSES.throwAttack, k: 20 });
    else if (st === "tumble2") b.z > .2 ? earned2(dt, vz > -1 ? { ...o, vz: 6 } : { ...o, st: "slam", t: 1 }, vz > -1 ? { spin: ease(clamp(b.z / 6)) * TAU } : {}) : earned2(dt, o, { p: { ...POSES.stalk, sq: .70, f2: -.85, p2: .42 }, k: 26 });
    else if (st === "test_") earned2(dt, o, { p: POSES.test_, k: 26 });
    else if (st === "gam") { const g = ease(b.t / .3); earned2(dt, o, { p: g < .5 ? { ...POSES.stalk, f2: -.9, p2: .3 } : POSES.gam, k: 20 }); }
    else if (st === "moon2") earned2(dt, { ...o, vz: 0, z: b.z + .12 * sin(t * 2.4) }, { st: "sit", p: S.drawCmd < .5 ? { ...POSES.soar, f1: lerp(-3, -.5, out(S.drawCmd / .22)), p1: lerp(1, -.6, out(S.drawCmd / .22)), roll: lerp(.4, -.4, out(S.drawCmd / .22)), mouth: 1 } : POSES.soar, k: 18 });
    else if (st === "stun" && b.z > .35) earned2(dt, { ...o, st: "rooster2", t: 1 }, { spin: (TAU - (t * 6.5) % TAU), p: { pitch: -.5, puff: 1.6 } });
    else if (st === "stun") earned2(dt, { ...o, spd: 0 }, { p: { ...POSES.charge, roll: .16 * sin(t * 3.1), tilt: .3 * sin(t * 2.6), turn: .2 * sin(t * 2.1) }, k: 12 });
    else if (st === "dazed") earned2(dt, { ...o, st: "rooster2", t: b.t < .08 ? .05 : 1 }, b.t < .4 ? {} : { p: { ...POSES.charge, pitch: .2, e: .7 }, k: 10 });
    else if (st === "tired") earned2(dt, { ...o, spd: 0 }, { p: { ...POSES.tired, sq: .9 + .05 * sin(t * 11) }, k: 12 });
    else if (st === "enter") b.z > .2 ? earned2(dt, { ...o, vz: -9 }, { p: { ...POSES.stalk, f1: -2.6, p1: .9, f2: -2.6, p2: .9, pitch: .3, fly: 1 } }) : earned2(dt, o, { p: { ...POSES.stalk, sq: .66 + .24 * ease((A.time_ - 1.7) / .5), eye: A.time_ < 1.95 ? .07 : 1, f2: -.85, p2: .45, pitch: .62 - .3 * ease((A.time_ - 1.7) / .6) }, k: 24 });
    else earned2(dt, o, {});
    setPhase(dt, b); if (b.hide) AM.mg.visible = false;
  }
  /** flash white when hit, eye color */
  function setPhase(dt, b) {
    if (S.fl > 0) S.fl = max(0, S.fl - dt * 8); const u = AM.mat.uniforms; if (b.ice <= 0 || !b.ice) u.uFa.value = max(u.uFa.value * .3, S.fl * .42); uDo.value.w = 1;
  }
  /** for staged scenes (spirit_cinematics.js): any pose, and reset the pose instantly when the camera cuts */
  const placeScene = (dt, m, o, b) => { earned2(dt, m, o); setPhase(dt, b); Object.assign(S, { x: b.x, y: b.y, z: b.z, st: b.st }); }, snapNow2 = A => { rain_2 = true; pose_(0, A); rain_2 = false; };
  let softened = false; const softenFace = w => { const v = G.swipe(); softened = true; uDo.value.set(lerp(1, v[0], w), lerp(.10, v[1], w), lerp(.14, v[2], w), 1 - .25 * w); };

  /* ------------------------------------------------------------ events */
  /** glint in the eyes: an attack is coming */
  const loe = (A, s = 1) => { const b = A.b, [x, y] = dir(b.a); quad(2, b.x + x * .55, b.y + y * .55, b.z + 1.35, .3, 2.3 * s * clamp(hypot(K.x - b.x, K.y - b.y) / 7, .3, 1), .24, [1, .5, .42], 1, false, .6); };
  const startFight = (x, y, z, n = 26) => { burst(x, y, z, n, SMOKE, { v: 4.5, g: 1, s: .5, l: .7 }); burst(x, y, z, n * .5, RED_, { v: 7, g: 0, s: .2, l: .45 }); };
  const shadow_ = (l = .4, c = RED_) => ghost(c, l, null, AM.mesh);
  function on(d, A) {
    const m = A.m, b = A.b, k = d.k, [x, y] = dir(d.a ?? b.a), z = d.z ?? 1;
    if (k === "aimLow") { splash(d.x, d.y, 3); hoop(d.x, d.y, .8, 13, 2.4, .9, RED_); quad(1, d.x, d.y, .2, 1, 22, .8, RED_, 1, true); quad(2, d.x, d.y, 1, 1, 9, .25, C.moonPin, .8); burst(d.x, d.y, .4, 60, RED_, { v: 12, up: 1.6, s: .26, l: 1 }); block2(d.x, d.y, .6, .08, .8, 1); K.sh = 1.4; flash.a = .12; }
    else if (k === "aim") loe(A); else if (k === "dash2") { shadow_(.5); S.vx = b.x; S.vy = b.y; quad(1, d.x, d.y, z, .5, 5, .3, RED_, .9); splash(d.x, d.y, 1.3); K.sh = max(K.sh, .4); }
    else if (k === "swing") { S.rage = b.t; const h = d.upgrade_, g = clamp(hypot(K.x - d.x - x * 2, K.y - d.y - y * 2, K.z - z) / 8, .45, 1); slash(d.x + x * 1.5, d.y + y * 1.5, z + .05, (h ? 4.2 : 3.0) * g, h ? rnd(.3) + 1.2 : d.n % 2 ? .55 : -.55, RED_, d.n % 2 ? -1 : 1, 1); slash(d.x + x * 1.7, d.y + y * 1.7, z + .05, (h ? 3.4 : 2.3) * g, h ? 1.4 : d.n % 2 ? .7 : -.4, [1, .72, .62], d.n % 2 ? -1 : 1, .55); if (h) { quad(1, d.x + x * 1.6, d.y + y * 1.6, .15, .5, 8, .35, RED_, .9, true); splash(d.x + x * 2.6, d.y + y * 2.6, 1.8); shadow_(.35); K.sh = max(K.sh, .5); } else splash(d.x + x * 2, d.y + y * 2, .6); }
    else if (k === "throwAttack") { quad(2, d.x + x, d.y + y, z, .5, 4.4, .2, RED_, 1); slash(d.x + x * 1.2, d.y + y * 1.2, z, 3.4, .1, RED_, 1, .9); shadow_(.3); K.sh = max(K.sh, .25); }
    else if (k === "jump") { splash(d.x, d.y, 1.6); quad(1, d.x, d.y, .15, .5, 6, .35, RED_, .8, true); loe(A); } else if (k === "backdrop") { splash(d.x, d.y, 2.6); hoop(d.x, d.y, .6, 6.5, 2, .55, RED_); quad(1, d.x, d.y, .15, .6, 9, .45, RED_, .7, true); quad(2, d.x, d.y, .8, .6, 3.6, .16, C.moonPin, .5); burst(d.x, d.y, .3, 40, RED_, { v: 11, up: 2, s: .24, l: .7 }); block2(d.x, d.y, .4, .05, .5); K.sh = max(K.sh, 1); }
    else if (k === "test_") { kA = .01; quad(1, d.x + x * .8, d.y + y * .8, z, 4.5, 1.4, .3, RED_, 1); loe(A, 1.2); } else if (k === "block2") { kV = 1; const h = b.st === "counterStrike"; quad(2, d.x + x, d.y + y, z, .5, h ? 5.5 : 3, .2, C.moonPin, .9, false, .5); quad(1, d.x + x, d.y + y, z, .6, h ? 7 : 3.5, .3, RED_, 1); burst(d.x + x, d.y + y, z, h ? 34 : 14, [1, .6, .45], { v: 10, s: .18, l: .5 }); K.sh = max(K.sh, h ? .9 : .35); }
    else if (k === "breakGuard") { kA = 0; quad(2, d.x + x, d.y + y, z, 1, 11, .3, C.moonPin, 1, false, 1.5); quad(1, d.x, d.y, z, 1, 14, .5, RED_, 1); burst(d.x + x, d.y + y, z, 90, RED_, { v: 13, s: .3, l: 1.1, g: -9 }); burst(d.x + x, d.y + y, z, 40, G.swipe(), { v: 9, s: .24, l: .9 }); block2(d.x, d.y, z, .08, .7, 1); K.sh = 1.3; K.punch = 1.3; flash.a = .2; }
    else if (k === "morph") { startFight(d.x, d.y, z); if (AM.mg.visible) shadow_(.55); } else if (k === "appear") { startFight(d.x, d.y, z, 16); quad(1, d.x, d.y, z, 2.6, .5, .22, RED_, .9); if (b.st === "counterStrike") { loe(A, 1.5); KK.xT = 0; } }
    else if (k === "shadow_") { for (const B of A.shadow_) { startFight(B.x, B.y, 1, 16); quad(1, B.x, B.y, .15, .4, 4, .4, RED_, .8, true); } K.sh = max(K.sh, .4); }
    else if (k === "slashHit") { longTrail(d.x, d.y, d.a, d.r + 1, .85, .95, RED_, .36); for (let i = 1; i < 5; i++) splash(d.x + x * i * 3.4, d.y + y * i * 3.4, .7); K.sh = max(K.sh, .5); }
    else if (k === "moon2") { S.drawCmd = 9; quad(1, d.x, d.y, .2, 1, 24, .8, RED_, 1, true); splash(d.x, d.y, 2); K.sh = max(K.sh, .6); flash.a = .08; loe(A, 1.6); points_("moon2"); }
    else if (k === "drawCmd") { S.drawCmd = 0; slash(d.x + x, d.y + y, z, 4.6, rnd(1.4), RED_, random() < .5 ? 1 : -1, 1); quad(2, d.x, d.y, z, .6, 5, .22, RED_, .9); }
    else if (k === "check_") { const h = d.h; if (!h.overreach) return; const [p, q] = dir(h.a), g = (m.x - h.x) * p + (m.y - h.y) * q; longTrail(h.x, h.y, h.a, h.r, 1.25, 1.1, RED_, .42); for (const e of [-6, -2, 2, 6]) splash(h.x + p * (g + e + rnd(1)), h.y + q * (g + e + rnd(1)), 1); K.sh = max(K.sh, .8); block2(m.x, m.y, .5, .02, .35, .5); }
    else if (k === "toss2") { splash(d.x, d.y, 2); quad(1, d.x, d.y, .2, .6, 9, .45, C.gold, .9, true); hoop(d.x, d.y, .5, 4.5, 3, .55, C.water); for (let i = 0; i < 24; i++) particles(d.x + rnd(.6), d.y + rnd(.6), .3, rnd(1.5), rnd(1.5), 7 + 9 * random(), i % 2 ? C.gold : C.water, .2, .7, -10, .4); K.punch = max(K.punch, 1); K.sh = max(K.sh, .8); }
    else if (k === "slamDown") { splash(d.x, d.y, 3); hoop(d.x, d.y, .8, 9, 2.8, .7, C.water); quad(1, d.x, d.y, .15, .8, 14, .5, C.gold, 1, true); quad(2, d.x, d.y, .8, 1, 8, .2, C.moonPin, .9); burst(d.x, d.y, .3, 50, C.water, { v: 13, up: 2.4, s: .26, l: .9, g: -14 }); block2(d.x, d.y, .5, .09, .7, 1); K.sh = 1.4; K.punch = 1; }
    else if (k === "puppet") splash(d.x, d.y, 1);
    else if (k === "returnShot") { const c = d.past > 2 ? C.gold : RED_; quad(1, d.x + x, d.y + y, z, .5, 4 + d.past, .28, c, 1); quad(2, d.x + x, d.y + y, z, .4, 2.6 + d.past * .6, .16, C.moonPin, .8); slash(d.x + x, d.y + y, z, 3, rnd(1), RED_, 1, 1); burst(d.x + x, d.y + y, z, 12 + 6 * d.past, c, { v: 8, s: .18, l: .4 }); K.sh = max(K.sh, .25 + .12 * d.past); K.punch = max(K.punch, .3 + .15 * d.past); }
    else if (k === "winCounter") { quad(2, d.x, d.y, z, 1, 6 + 2 * d.past, .3, C.gold, 1, false, 1); quad(3, d.x, d.y, z, 1, 8, .6, G.swipe(), .9); burst(d.x, d.y, z, 50, C.gold, { v: 13, s: .26, l: .9 }); block2(d.x, d.y, z, .07, .6); K.sh = 1.1; K.punch = 1.1; flash.a = .14; }
  }

  /* ------------------------------------------------------------ every frame */
  function rooster2(dt, A, co) { lI = 0; for (const e of BLADE) e.visible = false; for (const e of PARTS) e.visible = false; ptN = 0; AM.mg.visible = co; }
  const lost_ = (s, v) => { AM.J["Eye" + s].getWorldPosition(v); return [v.x, -v.z, v.y]; }; let mx = 0;
  function eachFrame(dt, A, mode) {
    const b = A.b, t = uT.value, strike_ = mode === "" && A.mode === "strike_";
    for (const v of TRAILS) if (v.e.visible) { v.t += dt; const u = v.t / v.l; v.e.visible = u < 1; v.e.material.uniforms.uP.value = clamp(u); }
    // moon shield
    const co = strike_ && b.st === "test_" && !b.rage; kA = co ? min(1, kA + dt * 6) : max(0, kA - dt * 9); kV = max(0, kV - dt * 5); SHIELD.visible = kA > .01; if (SHIELD.visible) { const [x, y] = dir(b.a), s = 1.25 * out(kA) * (1 + .05 * sin(t * 9)) * (1 + .12 * kV); SHIELD.position.set(b.x + x * .75, b.y + y * .75, b.z + 1.05); SHIELD.rotation.set(0, 0, b.a); SHIELD.scale.setScalar(s); SHIELD.material.uniforms.uA.value = kA * (.95 + .2 * sin(t * 12)); SHIELD.material.uniforms.uV.value = kV; }
    // clones: stalk, then dash through one by one
    if (strike_ && A.shadow_.length) { const w = AM.mg.visible; A.shadow_.forEach((B, i) => { if (B.rush) { if (!B.tan) { B.tan = true; startFight(B.x, B.y, 1, 20); } return; } const la = B.t > B.T; if (ptN >= 4) return; earned2(0, { x: B.x, y: B.y, z: 0, a: B.a, st: la ? "dodge" : "walk" }, { snapNow2: true, p: la ? {} : { ...POSES.stalk, sq: .78 + .02 * sin(t * 40 + i) } }); swoop(); glow(B.x, B.y, 1, 2.2, RED_, .16 + .3 * clamp((B.t - B.T + .4) / .4)); if (la) { particles(B.x, B.y, .9 + rnd(.4), 0, 0, 0, RED_, .4, .35, 0); if (random() < .5) shadow_(.3); } else if (random() < .4) particles(B.x + rnd(.4), B.y + rnd(.4), .3 + random(), 0, 0, 1.6, SMOKE, .4, .6, 0); }); AM.mg.visible = w; }
    if (!AM.mg.visible) return;
    // red eyes leave light streaks
    for (const s of [1, -1]) { const [x, y, z] = lost_(s, _v), fast = b.spd > 12 || b.st === "shatter" || b.st === "tumble2" || b.st === "counterStrike"; glow(x, y, z, .34 + (b.phase > 1 ? .08 : 0), uDo.value.x > .6 ? RED_ : G.swipe(), .85); if (strike_ && fast) particles(x, y, z, 0, 0, 0, RED_, .13, .28, 0); }
    if (strike_) {
      const q = b.phase + (b.st === "gam" || b.st === "moon2" ? 1 : 0); if (q > 1 && b.st !== "stun") { CINE.aura(b.x, b.y, b.z - .1, 1.0 + .16 * q, RED_, .16 + .12 * q); if (random() < .14 * q) particles(b.x + rnd(.6), b.y + rnd(.6), b.z + .2, rnd(.3), rnd(.3), 2 + 2 * random(), random() < .5 ? RED_ : SMOKE, .2, .7, 0, .2); }
      if (b.st === "shatter" && !b.n && b.fired) { CINE.streak2(1, b.x, b.y, b.z + .6, .7, RED_); if ((mx -= dt) < 0) { mx = .035; shadow_(.32); } KK.shutter = max(KK.shutter, .05); } else if (b.st === "tumble2" && b.z > .3) CINE.streak2(1, b.x, b.y, b.z + .6, .5, RED_);
      if (b.st === "stun" && b.z > .4) CINE.streak2(1, b.x, b.y, b.z + .6, .35, C.gold);
      if (b.st === "moon2") { glow(b.x, b.y, b.z + 1, 5.5 + sin(t * 7) * .3, RED_, .28); for (let i = 0; i < 2; i++) { const a = random() * TAU, r = 3 + 2 * random(); particles(b.x + cos(a) * r, b.y + sin(a) * r, b.z + 1 + rnd(2), -cos(a) * 6 - sin(a) * 3, -sin(a) * 6 + cos(a) * 3, 0, RED_, .16, .5, 0, 0); } }
      if (b.st === "knife" && !b.n) { const [x, y] = dir(b.a); glow(b.x + x * .2, b.y + y * .2, b.z + 1.9, .6 + 1.6 * clamp(b.k), RED_, .9, 2, t * 6); }
    }
  }
  function hideAll2() { SHIELD.visible = false; if (TRAILS.some(v => v.e.visible)) for (const v of TRAILS) v.e.visible = false; }

  /* ------------------------------------------------------------ dedicated camera */
  /** line up with the moon so the cat's silhouette sits in the blood moon; R: distance to the cat */
  const moonFruit = (x, y, z, R) => { const h = (z - .7) / MOON_Z, r = min(R, max(3.2, h)); return [x - CROWD[0] * r * .933, y - CROWD[1] * r * .933, max(.6, z - MOON_Z * r)]; };
  function moonCloud(u, A) { const b = A.b, z = b.z + 1.1, R = (8.6 - 1.4 * u) / min(1, aspect_() / 1.5) ** .3, [x, y, h] = moonFruit(b.x, b.y, z, R); jolt(R, .25); return [x, y, h, b.x, b.y, z + .1, 40]; }
  function camBreak(u, A, s) { const b = A.b, a = b.a + s * (.75 - .65 * u), R = (3.5 - .7 * u) / min(1, aspect_() / 1.5) ** .5, [x, y] = dir(a); jolt(R, .7); return [b.x + x * R, b.y + y * R, .55 + .25 * u, b.x, b.y, 1.05 + b.z, 48]; }
  /** entrance: a black shape drops across the blood moon, opens its eyes, then the two cats stand face to face */
  function enter(dt, A, cut, lock_) {
    const b = A.b, m = A.m, u = A.time_, narrow = min(1, aspect_() / 1.5); if (u < .05) { S.rage = 0; S.lia = false; }
    if (u < 1.72) cut("v0", () => { const z = 4.2, [x, y, h] = moonFruit(0, 6, z, 10.4); setCam(x + .3 * u, y, h, 0, 6, z - .3 - .9 * ease((u - 1.2) / .4), 46 / narrow ** .1, dt, 0); jolt(10, .15); });
    else if (u < 2.42) { const w = u - 1.72; cut("v1", () => { const a = b.a + .5 - .45 * w, R = (2.9 - .5 * w) / narrow ** .45, [x, y] = dir(a); setCam(b.x + x * R, b.y + y * R, .5 + .1 * w, b.x, b.y, .95, 42, dt, 0); jolt(R, .8); K.roll = .06; }); if (u - dt < 1.96 && u >= 1.96) { loe(A, 1.2); KK.near_ = 0; } }
    else { if (!S.lia) { S.lia = true; K.yaw = ang(m.x - b.x, m.y - b.y); KK.shutter = .1; sound("dodge", .6, .7); } lock_(); }      // camera flies back from Nguyệt Ảnh's face to behind Mặc Liên, no cut
    if (random() < .5) particles(b.x + rnd(7), b.y + rnd(7), 4 * random(), rnd(.4), rnd(.4), .5, random() < .5 ? RED_ : C.fail2, .13, 1.6, 0, 0);
  }

  /* ------------------------------------------------------------ knockout: both cats charge, pass each other, a silence, then Nguyệt Ảnh dissolves into lotus petals */
  let hg = null; const TOUCH_ = .46, VILLAGE = .62, BLOOM_TIME = 1.42;
  const wisp = (f, v) => { for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const a = v + s * i * PI / 12, [x, y] = dir(a); if (hypot(f.x + x * 5.4, f.y + y * 5.4) < T.ARENA_R - 1.5 && hypot(f.x - x * 5.4, f.y - y * 5.4) < T.ARENA_R - 1.5) return a; } return ang(-f.x, -f.y); };
  function takedown(dt, A, cut, be) {
    const m = A.m, b = A.b; if (hg && hg.hold2 > 0 && A.time_ >= hg.u) { hg.hold2 -= dt; A.time_ = hg.u; } const u = A.time_, far_ = 1 / min(1, aspect_() / 1.5) ** .6; if (!hg || u < hg.u) { const r = hypot(b.x, b.y), q = r > 13 ? 13 / r : 1, f = { x: b.x * q, y: b.y * q }, v = wisp(f, ang(m.x - f.x, m.y - f.y)); hg = { u: 0, ...f, v, s: be < 0 ? -1 : 1 }; const [nx, ny] = dir(v); if (hypot(f.x - ny * hg.s * 8, f.y + nx * hg.s * 8) > T.ARENA_R && hypot(f.x + ny * hg.s * 8, f.y - nx * hg.s * 8) < hypot(f.x - ny * hg.s * 8, f.y + nx * hg.s * 8)) hg.s *= -1; }
    const [nx, ny] = dir(hg.v), sx = -ny * hg.s, sy = nx * hg.s, milestone = x => hg.u < x && u >= x, f = hg, am = hg.v + PI, ab = hg.v, DI = 5.0, contact = u < TOUCH_ - .10 ? 0 : ease((u - TOUCH_ + .10) / .16), pm = lerp(DI, -4.2, contact), pb = -pm, tan = u > BLOOM_TIME, le = .55;
    const Mx = f.x + nx * pm + sx * le, My = f.y + ny * pm + sy * le, Bx = f.x + nx * pb - sx * le, By = f.y + ny * pb - sy * le, dt_ = min(dt, .02), depth_ = u - VILLAGE; KK.dimD = u < TOUCH_ ? .25 : u < BLOOM_TIME ? .55 : 0;
    // the player's cat
    if (u < TOUCH_ - .10) catPose({ ...m, x: Mx, y: My, z: 0, a: am, st: "walk", spd: 0, iv: 0, vz: 0, charging: false, t: 9 }, dt, { snapNow2: u < dt * 2, p: POSES.stalk }); else if (u < VILLAGE) catPose({ ...m, x: Mx, y: My, z: .25 * sin(PI * contact), a: am, st: "high_", combo: 4, d: .5, t: .03 + .4 * contact, iv: 0, vz: 0, spd: 0, charging: false }, dt, { k: 60 }); else catPose({ ...m, x: Mx, y: My, z: 0, a: am, st: "walk", spd: 0, iv: 0, vz: 0, charging: false, t: 9 }, dt, { p: tan ? POSES.calm2 : POSES.kneel, k: 20 });
    // Nguyệt Ảnh
    b.x = Bx; b.y = By; b.z = 0; b.a = ab; AM.mg.visible = !tan; if (!tan) { if (u < TOUCH_ - .10) earned2(dt, { x: Bx, y: By, z: 0, a: ab }, { snapNow2: u < dt * 2, p: POSES.stalk }); else if (u < VILLAGE) earned2(dt, { x: Bx, y: By, z: .25 * sin(PI * contact), a: ab, st: "high_", combo: 4, d: .5, t: .03 + .4 * contact }, { k: 60 }); else earned2(dt, { x: Bx, y: By, z: 0, a: ab }, { p: { ...POSES.kneel, nod: .1 + .35 * ease((depth_ - .45) / .4), pitch: .45 + .25 * ease((depth_ - .45) / .4), eye: 1 - .9 * ease((depth_ - .4) / .4) }, k: 14 }); const w = ease((u - BLOOM_TIME + .32) / .32); AM.mat.uniforms.uFa.value = .85 * w * w; }
    if (contact > 0 && contact < 1) { CINE.streak2(0, Mx, My, .8, .34, G.swipe()); CINE.streak2(1, Bx, By, .8, .34, RED_); shadow_(.4); ghost(G.swipe(), .4); KK.shutter = .1; KK.slashD = .5; }
    if (milestone(TOUCH_ - .10)) { for (const [x, y] of [[Mx, My], [Bx, By]]) splash(x, y, 2); sound("dodge", 1, .8); sound("dodge", .8, 1.2); }
    if (milestone(TOUCH_ - 0.05)) { if (!KK.reduceMotion) { KK.screen_ = 1.3; hg.hold2 = .075; } sound("dodge", .9, .6); }      // ink frame: the two cats hang midair for a beat before touching
    if (milestone(TOUCH_)) { const z = 1.05; quad(2, f.x, f.y, z, .5, 4, .2, C.moonPin, .8, false, .8); quad(1, f.x, f.y, z, 1, 16, .5, C.gold, .7); slash(f.x, f.y, z, 2.8, .5, G.swipe(), 1, .4); slash(f.x, f.y, z, 2.8, -.7, RED_, -1, .45); longTrail(f.x + nx * 6, f.y + ny * 6, am, 12, .4, 1.1, G.swipe(), .6); longTrail(f.x - nx * 6, f.y - ny * 6, ab, 12, .3, .9, RED_, .6); burst(f.x, f.y, z, 80, C.gold, { v: 14, s: .24, l: .8 }); ripple(f.x, f.y, 2); block2(f.x, f.y, z, .09, .8, 1.2); K.sh = 1.5; K.punch = 1.3; flash.a = .08; sound("heavyImpact", 1, .75); sound("heavyImpact", .6, 1.3); }
    if (depth_ > .1 && !tan) { for (let i = 0; i < 5; i++) { const q = clamp((depth_ - .12 - i * .09) / .3); if (q > 0) { const a = i * 2.1; glow(Bx + cos(a) * .35, By + sin(a) * .35, .7 + .22 * i, .4 + 1.3 * q, i % 2 ? C.cream : RED_, q, 2, i + uT.value); } } if (milestone(BLOOM_TIME - .36)) { quad(2, Bx, By, 1.1, .4, 4, .3, C.moonPin, 1, false, .8); longTrail(Bx - sx * 1.6, By - sy * 1.6, ang(sx, sy), 3.2, .22, 1.05, C.cream, .5); sound("perfect2", .8, 1.3); } }
    if (milestone(BLOOM_TIME)) { const c = G.swipe(); quad(3, Bx, By, 1.1, 1, 14, 1.2, C.fail2, .9); quad(0, Bx, By, 1.1, 3, 14, .6, RED_, .8); quad(2, Bx, By, 1.1, 2, 12, .3, C.moonPin, .9, false, 1); quad(1, Bx, By, .2, 1, 26, .9, C.cream, 1, true); burst(Bx, By, 1.1, 120, RED_, { v: 12, s: .32, l: 1.5, g: -2 }); burst(Bx, By, 1.1, 110, C.fail2, { v: 7, s: .3, l: 2.2, g: -.5 }); burst(Bx, By, 1.2, 40, c, { v: 9, s: .24, l: 1.6, g: .5 }); hoop(Bx, By, .8, 14, 2.6, 1.1, RED_); CINE.column(Bx, By, 1.6, 7, 1.5, RED_); ripple(Bx, By, 2.4); block2(Bx, By, 1, .05, .8, 1.2); K.sh = 1.3; K.punch = .7; flash.a = .2; sound("shockwave", 1, .8); sound("blackDrop", .7, 1.2); }
    if (tan) for (let i = 0; i < 2; i++) particles(f.x + rnd(8), f.y + rnd(8), 3 + 4 * random(), rnd(.8), rnd(.8), -1.1, random() < .7 ? C.fail2 : RED_, .2, 2, 0, 0);
    if (u < TOUCH_ - .10) cut("hg0", () => { const w = u / (TOUCH_ - .10), R = (3.7 - .5 * w) * far_ ** .6; setCam(Mx + nx * R + sx * 1.55, My + ny * R + sy * 1.55, .62, f.x - nx * 2, f.y - ny * 2, 1.25, 50 - 5 * w, dt, 0); jolt(R + 3, .25); K.roll = .05 * hg.s; });
    else if (u < VILLAGE) cut("hg1", () => { const R = 5.6 * far_; setCam(f.x + sx * R + nx * .8, f.y + sy * R + ny * .8, .7, f.x, f.y, 1.15, 58, dt, 0); K.roll = -.10 * hg.s; jolt(R, .15); });
    else cut("hg2", () => { const w = u - VILLAGE, P = aspect_() < 1, k = (P ? 4.3 : 2.75 * far_) - .25 * w, g = P ? 2.7 : 1.5 / far_, [cx, cy] = [Mx - nx * k + sx * g, My - ny * k + sy * g]; setCam(cx, cy, .58 + .14 * w, lerp(Mx, Bx, .35) + sx * .35, lerp(My, By, .35) + sy * .35, 1.25 + (tan ? .25 * ease((u - BLOOM_TIME) / .8) : 0), 54, dt, 0); K.roll = -.04 * hg.s; jolt(k + (u > BLOOM_TIME - .45 && u < BLOOM_TIME + .5 ? 7.5 : 0), .35); });
    hg.u = u;
  }

  /* ------------------------------------------------------------ menu background, portrait and victory scene */
  function menu(dt, A, mode, o, menuCam) {
    const m = A.m, b = A.b, t = uT.value; uDo.value.set(1, .10, .14, 1); if (mode === "block2") { m.x = 0; m.y = -30; b.x = b.y = b.z = 0; b.a = -.35; b.st = "still"; earned2(dt, { x: 0, y: 0, z: 0, a: -.35 }, { p: { ...POSES.stalk, pitch: .22, sq: .98, f1: -.5, f2: -.5, p2: .4, mouth: .5, eye: 1, ear: .55, nod: .06 } }); K.cut = true; setCam(.55, -3.0, .9, .02, 0, 1.12, 38, dt, 0); jolt(3, .2); return; }
    Object.assign(m, { x: 0, y: 0, z: 0, a: .35, spd: 0, iv: 0 }); const P = aspect_() < 1, s = sin(t * .33), x = (P ? -1.5 : -3.2) + (P ? 1.2 : .9) * s, y = (P ? 4.4 : 4.0) + .4 * cos(t * .5), v = cos(t * .33) * .55; b.z = 0; b.st = "still"; const q = clamp(v / .5, -1, 1), a0 = ang(m.x - x, m.y - y), a = a0 + 1.05 * q; earned2(dt, { x, y, z: 0, a, spd: 3.1 * abs(q) }, { p: { turn: -.7 * q, brow: 1, ear: .5, nod: .08 } }); b.x = x; b.y = y; b.a = b.aimLow = a0; catPose(m, dt, { st: "sit" }); if (random() < .4) particles(x + rnd(.6), y + rnd(.6), .2 + random(), 0, 0, 1.2, random() < .5 ? RED_ : SMOKE, .22, .9, 0, .2); glow(x, y, .7, 3.2, RED_, .16); menuCam(P, dt, t, o);
  }
  /** victory: the shadow returns to its owner, they sit side by side, the red eyes soften to jade */
  function win2(dt, A, s) { const m = A.m, w = softened ? 1 : ease((s - .5) / 1.6), v = G.swipe(), prev2 = softened; softenFace(w); softened = prev2; AM.mg.visible = true; earned2(dt, { x: m.x + 1.25, y: m.y + .55, z: 0, a: m.a - .28 }, { st: "sit", snapNow2: s < dt * 2, p: { turn: .35 * sin(s * .5), tilt: .12 * sin(s * .9 + 1) } }); if (random() < .15) particles(m.x + 1.25 + rnd(.5), m.y + .55 + rnd(.5), .3 + random(), 0, 0, 1, v, .14, 1.2, 0, .1); }
  function clear_() { softened = false; hg = null; kA = kV = 0; S.st = ""; S.fl = 0; S.drawCmd = 9; uDo.value.set(1, .10, .14, 1); for (const v of TRAILS) v.e.visible = false; SHIELD.visible = false; AM.mg.visible = false; }
  return { POSES, earned2: placeScene, snapNow2, softenFace, longTrail, rooster2, pose_, on, knife, eachFrame, hideAll2, enter, takedown, moonCloud, camBreak, menu, win2, clear_, set fl(v) { S.fl = v; }, get fl() { return S.fl; } };
};
})(typeof self !== "undefined" ? self : this);
