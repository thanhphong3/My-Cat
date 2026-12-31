/* Mặc Liên's three ultimate scenes, one per rage segment (rules in free_roam.js: ULTIMATE, tuyetChieu, stepTuyet):
   level 1 Lotus Cannon: hold a jade lotus in the mouth and spit it out as a beam of light; level 2 Myriad Lotus Star Slash: nine purple cuts around the boss, turn away, lotuses burst;
   level 3 Star Seed Descends: leap up to the moon, call a rain of golden lotus, dive as a shooting star, a giant lotus blooms mid-pond.
   scene3d.js calls: assemble() every frame to place the cat, camera and effects; on() when the rules report an event; hide() outside the scene. */
(function (root) {
root.HUltimates3d = function (G) {
  const { THREE, C, K, KK, uT, rootNode, gfx, mg, cat2, mat, lotusGeo, catPose, setCam, jolt, quad, burst, splash, ripple, glow, particles, beam, slash, block2, ghost, flash, hoop, anQuai, camDist, sound, aspect_ } = G, T = root.HFreeRoam, { clamp, lerp, dir } = T;
  const { sin, cos, PI, hypot, random, min, max } = Math, TAU = PI * 2, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a;
  const GOLD2 = [1, .74, .26], UPGRADE = [1, .90, .62], PURPLE_C = [.70, .46, 1], PINK = [1, .50, .80], SLAM2 = [.45, 1, .86];
  /** light colour cast on the cat and water per level */
  const LAMPS = [null, [.3, 1.3, 1.05], [.95, .5, 1.7], [2.0, 1.35, .5]];

  /* a giant lotus blooms around the boss: petals of light, clear in the middle and bright at the edges so it doesn't hide the boss. Each petal curves up then leans out; uN is the bloom: 0 bud, 1 fully open */
  const gCanh = (() => {
    const P = [], I = [], nU = 6, nT = 14; for (const [n, L, w, intro2, off] of [[10, 1, .30, 1.0, 0], [10, .80, .27, .74, .5], [8, .58, .22, .42, 0]]) for (let i = 0; i < n; i++) { const s0 = P.length / 6; for (let t = 0; t <= nT; t++) for (let u = 0; u <= nU; u++) P.push(u / nU * 2 - 1, t / nT, TAU * (i + off) / n, L, w, intro2); for (let t = 0; t < nT; t++) for (let u = 0; u < nU; u++) { const a = s0 + t * (nU + 1) + u, b = a + nU + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } }
    const g = new THREE.BufferGeometry(), B = new THREE.InterleavedBuffer(new Float32Array(P), 6); g.setAttribute("position", new THREE.InterleavedBufferAttribute(B, 3, 0)); g.setAttribute("aL", new THREE.InterleavedBufferAttribute(B, 3, 3)); g.setIndex(I); return g;
  })();
  const BIG_LOTUS = [0, 1].map(() => { const o = new THREE.Mesh(gCanh, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT, uN: { value: 0 }, uA: { value: 1 }, uC: { value: new THREE.Vector3(...GOLD2) }, uD: { value: new THREE.Vector3(...PINK) } },
    vertexShader: "attribute vec3 aL;uniform float uN,uT;varying vec2 vU;varying float vL;void main(){float u=position.x,t=position.y,L=aL.x,w=aL.y*pow(sin(3.1416*min(.985,.08+.92*t)),.72)*mix(.55,1.,uN);float g=mix(.06,aL.z,uN)*(.55+.75*t)-.22*uN*t*t*t,r=.10+L*t*sin(g),z=L*t*cos(g)*mix(1.25,1.,uN)+.10*u*u*w;r-=.16*u*u*L*t*.6;float x=u*w*L*1.05,a=position.z;vU=vec2(u,t);vL=L;gl_Position=projectionMatrix*modelViewMatrix*vec4(x*cos(a)-r*sin(a),x*sin(a)+r*cos(a),z,1.);}",
    fragmentShader: "uniform float uT,uA;uniform vec3 uC,uD;varying vec2 vU;varying float vL;void main(){float u=abs(vU.x),t=vU.y;float e=smoothstep(.72,.97,u)*.95+smoothstep(.86,1.,t)*.7,v=pow(.5+.5*cos(vU.x*22.),6.)*.22*(1.-u)*smoothstep(0.,.3,t),b=.07+.10*smoothstep(.4,1.,t),s=.12*smoothstep(.08,0.,abs(fract(t-uT*.9+vL)-.5)-.02);vec3 c=mix(uC,uD,smoothstep(.35,1.,t)*.75);gl_FragColor=vec4((c*(b+v+e+s)+vec3(1.,.95,.8)*e*e*.45)*uA*smoothstep(.02,.55,t),1.);}" })); o.visible = o.frustumCulled = false; gfx.add(o); return o; });
  /** place a lotus of light: size s, bloom n, brightness a */
  const bigLotus = (o, x, y, z, s, n, a, rotate_) => { if (!(o.visible = a > .01)) return; o.position.set(x, y, z); o.rotation.z = rotate_; o.scale.setScalar(s); const U = o.material.uniforms; U.uN.value = n; U.uA.value = a; };
  const gSmall = lotusGeo([1, .78, .36], [.80, .50, .14], [1, .92, .66], [.85, .64, .28]), SMALLFOLK = Array.from({ length: 7 }, () => { const o = new THREE.Mesh(gSmall, mat()); o.visible = o.frustumCulled = false; rootNode.add(o); return o; }), hide = () => { for (const o of BIG_LOTUS) o.visible = false; for (const o of SMALLFOLK) o.visible = false; };
  let previous = 0; const past = (u, t) => previous < t && u >= t;      // exactly the frame that just passed time t
  const beamFx = (x, y, z, r, v, c, s = .15, l = .42) => { const a = random() * TAU, e = rnd(1), k = Math.sqrt(1 - e * e), h = max(-z + .1, e * r); particles(x + cos(a) * k * r, y + sin(a) * k * r, z + h, -cos(a) * k * r * v, -sin(a) * k * r * v, -h * v, c, s, l, 0, 0); };      // particles pulled toward one point

  /* ---------------------------------------------------------------- level 1: Lotus Cannon */
  function firework(dt, A, u, X, f, q, cut) {
    const m = A.m, { fx, fy, sx, sy, D } = q, portrait = aspect_() < 1, w = clamp(u / X.h0), fire = u >= X.h0 && u < X.rage, px = m.x + fx * .95, py = m.y + fy * .95, pz = m.z + 1.0;
    if (u < X.h0) {
      catPose(m, dt, { st: "charge2", u: w, p: { eye: 1.05, brow: .9, mouth: w > .6 ? .8 : 0, pitch: .06 } }); KK.dimD = .8 * w; for (let j = 0; j < 4; j++) beamFx(px, py, pz, 1.4 + 2 * random(), 2.6, j ? C.gem : C.cream); if (random() < .4) ripple(m.x, m.y, .9);
      glow(px, py, pz, .7 + 2.4 * w, C.gem, .9); glow(px, py, pz, .9 + 2.6 * w, SLAM2, w, 3, uT.value * 9); glow(px, py, pz, .4 + 1.1 * w, C.moonPin, w);
      if (u < .52) { anQuai(); cut("a0", () => { setCam(m.x + fx * (2.75 - u * .7) - sx * 1.1, m.y + fy * (2.75 - u * .7) - sy * 1.1, .62, m.x + sx * .12, m.y + sy * .12, m.z + .95, 44, dt, 0); jolt(2.6, 1); }); }
      else cut("a1", () => { const k = (u - .52) / (X.h0 - .52); setCam(m.x - fx * (3.3 + .5 * k) - sx * 1.7, m.y - fy * (3.3 + .5 * k) - sy * 1.7, .8, lerp(m.x, f.x, .4), lerp(m.y, f.y, .4), lerp(1.2, f.z, .4), 60 - 6 * k, dt, 0); KK.shutter = .05; });
    } else if (fire) {
      const k = (u - X.h0) / (X.rage - X.h0), r = (.36 + .34 * k) * min(1, (u - X.h0) * 14), ex = f.x + fx * .8, ey = f.y + fy * .8, ez = max(.7, f.z); catPose(m, dt, { st: "bell" }); mg.position.x -= fx * .5 * k; mg.position.y -= fy * .5 * k; KK.dimD = .5; if (past(u, X.h0)) { sound("fire", 1, .6); sound("spitFire", .7, .8); } K.sh = max(K.sh, .32);
      beam(px, py, pz, ex, ey, ez, r, C.gem); glow(px, py, pz, 3 * r + 1.8, C.moonPin, .8, 2, uT.value * 6); glow(ex, ey, ez, 4 + 3 * k, C.gem, .9, 3, uT.value * 5);
      for (let j = 0; j < 5; j++) { const g = random(), x = lerp(px, ex, g), y = lerp(py, ey, g), z = lerp(pz, ez, g), a = random() * TAU; if (j < 3) particles(x + sx * cos(a) * r * 1.5, y + sy * cos(a) * r * 1.5, z + sin(a) * r * 1.5, fx * 15 - sx * sin(a) * 5, fy * 15 - sy * sin(a) * 5, cos(a) * 5, j ? C.gem : C.fail2, .24, .4, 0, 0); else { const b = random() < .5 ? -1 : 1; particles(x + sx * b * .4, y + sy * b * .4, .1, sx * b * (3 + 4 * random()), sy * b * (3 + 4 * random()), 3 + 4 * random(), C.water, .17, .55, -14, .4); } }
      for (let j = 0; j < 3; j++) { const g = ((uT.value * 2.6 + j / 3) % 1), s = sin(g * PI); glow(lerp(px, ex, g), lerp(py, ey, g), lerp(pz, ez, g), (1.5 + 3.4 * r) * s, j % 2 ? C.fail2 : SLAM2, .8 * s, 3, uT.value * 8 + j); } if (random() < .6) { const g = random(); ripple(lerp(px, ex, g), lerp(py, ey, g), 1); }
      if (k < .36 || portrait) cut("a2", () => { KK.shutter = .06; KK.slashD = .5; const L = portrait ? 2.7 : 3.4, S = (portrait ? 3.6 : 2.6) + k; setCam(m.x - fx * S + sx * L, m.y - fy * S + sy * L, 1.7, lerp(m.x, f.x, .52), lerp(m.y, f.y, .52), lerp(1.1, f.z, .42), 64, dt, 0); });
      else cut("a3", () => { const g = (k - .36) / .64, L = D * .55 + (q.to ? 2.5 : 2.3) - .8 * g, c = (q.to ? .02 : .16) + .10 * g; setCam(lerp(m.x, f.x, c) - sx * L, lerp(m.y, f.y, c) - sy * L, .8 + .4 * g, lerp(m.x, f.x, (q.to ? .40 : .45) + .07 * g), lerp(m.y, f.y, (q.to ? .40 : .45) + .07 * g), lerp(1.2, f.z, .5) + .3, 66, dt, 0); K.roll = .05 - .09 * g; });
    } else {
      const k = u - X.rage; catPose(m, dt, { st: k < .32 ? "bell" : "walk", p: k < .32 ? { mouth: 1 } : {} }); KK.shutter = .10 * (1 - clamp(k / .4)); cut("a4", () => setCam(m.x - fx * (3.6 + k * 1.5) + sx * 1.5, m.y - fy * (3.6 + k * 1.5) + sy * 1.5, .55 + .5 * k, lerp(m.x, f.x, .6), lerp(m.y, f.y, .6), f.z * .5 + 1.3, 64, dt, 0)); if (random() < .6) particles(f.x + rnd(5), f.y + rnd(5), 4 * random(), rnd(.7), rnd(.7), -.6, C.fail2, .17, 1.4, 0, 0);
    }
  }

  /* ---------------------------------------------------------------- level 2: Myriad Lotus Star Slash */
  function dive(dt, A, u, X, f, q, cut) {
    const m = A.m, isEnding = X.h0 + X.hooks * X.n + .1, { fx, fy } = q;
    if (u < X.h0) {
      const w = clamp(u / X.h0); catPose(m, dt, { st: "charge2", u: w, p: { eye: 1.05, brow: .8, mouth: w > .75 ? .7 : 0, pitch: .1 } }); KK.dimD = .85; glow(m.x + fx * .5, m.y + fy * .5, m.z + 1, .8 + 3.2 * w, PURPLE_C, .8); glow(m.x + fx * .5, m.y + fy * .5, m.z + 1, 1.4 + 3 * w, PINK, w, 3, uT.value * 6);
      for (let j = 0; j < 3; j++) { const a = random() * TAU, r = 2 + 2.6 * random(), z = .2 + 2.8 * random(); particles(m.x + cos(a) * r, m.y + sin(a) * r, z, -cos(a) * r * 2.4 - sin(a) * 3, -sin(a) * r * 2.4 + cos(a) * 3, (1 - z) * 2.4, j ? PURPLE_C : PINK, .15, .42, 0, 0); } if (random() < .35) ripple(m.x, m.y, .9);
      if (u < .56) { anQuai(); cut("t0", () => { setCam(m.x + fx * (2.7 - u * .8) + fy * 1.0, m.y + fy * (2.7 - u * .8) - fx * 1.0, .75, m.x - fy * .15, m.y + fx * .15, m.z + .98, 46, dt, 0); jolt(2.6, 1); }); } else cut("t1", () => { setCam(m.x - fx * 4.4 - fy * 2.4, m.y - fy * 4.4 + fx * 2.4, .9 + (u - .56) * 1.4, lerp(m.x, f.x, .35), lerp(m.y, f.y, .35), 1.9, 62, dt, 0); KK.shutter = .06; });
    } else if (u < isEnding) {
      catPose(m, dt, {}); mg.position.z = m.z; KK.dimD = .7; KK.shutter = .05; const w = (u - X.h0) / (isEnding - X.h0), a = A.tc.a + .7 + w * 2.0, R = camDist(A); cut("t2", () => setCam(f.x + cos(a) * R, f.y + sin(a) * R, (q.small_ ? 1.0 : 1.6) + (q.small_ ? 1.7 : 2.6) * w, f.x, f.y, max(f.z, 1.1) - .2, 54 - 6 * w, dt, 0));
    } else {
      const w = clamp((u - isEnding) / (X.rage - isEnding)), rage = u >= X.rage; catPose(m, dt, { st: "sit", p: rage ? { eye: 1, brow: .3, nod: .02 } : { eye: .08, nod: -.02, amp: .08 } }); KK.dimD = rage ? 0 : .88; if (rage) KK.shutter = .10 * (1 - clamp((u - X.rage) / .5)); const L = 3.5 + (rage ? (u - X.rage) * 1.6 : -.35 * w);
      if (!rage) for (let i = 0; i < 9; i++) { const a = A.tc.a + i * 2.4, r = q.to ? 6.2 : 2.1; if (w * 11 > i) glow(f.x + cos(a) * r * .8, f.y + sin(a) * r * .8, max(.6, f.z - 1.2 + 1.2 * (i % 3)), (q.to ? 1.6 : 1) + .8 * w, i % 2 ? PINK : PURPLE_C, .95, 3, a + u * 5); }      // nine lotuses stamp where the cuts were, light up in turn then burst together
      cut("t3", () => { setCam(m.x + fx * L + fy * 1.7, m.y + fy * L - fx * 1.7, .62 + (rage ? (u - X.rage) * .7 : 0), lerp(m.x, f.x, .16) - fy * .2, lerp(m.y, f.y, .16) + fx * .2, rage ? 1.9 : 1.45, 58, dt, 0); if (!rage) jolt(L, .7); }); if (random() < .7) particles(m.x + rnd(6), m.y + rnd(6), 4 * random(), rnd(.6), rnd(.6), -.5, C.fail2, .16, 1.6, 0, 0);
    }
  }

  /* ---------------------------------------------------------------- level 3: Star Seed Descends */
  const TR = [.36, .86, .36];      // direction of the moon in the z-up coordinate system
  /** a small falling golden lotus: i is which hit, returns false when it isn't its turn yet */
  function fallingStars(o, i, u, X, f, q) {
    const w = (u - (X.h0 + X.hooks * i - .55)) / .55; if (w <= 0 || w >= 1) return false; const a = i * 2.4 + 1, r = q.to ? 2.6 : 1.3, k = 1 - w, x = f.x + cos(a) * r - (q.fx * 7 - q.sx * 5) * k, y = f.y + sin(a) * r - (q.fy * 7 - q.sy * 5) * k, z = max(.4, f.z) + 21 * k ** .9;
    o.visible = true; o.position.set(x, y, z); o.rotation.set(.4 * sin(i), .4, uT.value * 9 + i); o.scale.setScalar(1.5); o.material.uniforms.uE.value = 1.5; glow(x, y, z + .4, 4.4, GOLD2, .85); for (let j = 0; j < 4; j++) particles(x + rnd(.3), y + rnd(.3), z + .5, (q.sx * -5 + q.fx * 7) * -.6 + rnd(.6), (q.sy * -5 + q.fy * 7) * -.6 + rnd(.6), 9, j % 2 ? GOLD2 : UPGRADE, .75, .6, 0, 1); return true;
  }
  function starFall(dt, A, u, X, f, q, cut) {
    const m = A.m, t = uT.value, { fx, fy, sx, sy } = q, gold2 = k => { const U = cat2.mat.uniforms; U.uFa.value = max(U.uFa.value, k); U.uFc.value.set(1, .70, .22); }, narrow = min(1, aspect_() / 1.5) ** .4;
    if (u < X.jump) {      // open eyes, standing in a golden lotus blooming on the water
      const w = u / X.jump, intro2 = u < .34 ? .04 : 1.12; catPose(m, dt, { st: u < .8 ? "sit" : "charge2", u: 1, p: u < .8 ? { eye: intro2, brow: u < .34 ? 0 : .95, nod: u < .34 ? .16 : -.04, amp: .05, puff: 1 + w } : { sq: .80, bx: .42, pitch: .5, f1: -.9, f2: -.9, r1: .74, r2: .74, g1: .6, g2: .6, eye: 1.1, brow: 1, swipe: 1 }, k: u > .34 ? 30 : 0 }); gold2(.10 + .25 * ease((u - .3) / .3)); KK.dimD = .9; anQuai();
      if (past(u, .34)) { sound("perfect2", .9, .6); flash.a = .22; flash.c = "#ffe2a0"; quad(1, m.x, m.y, m.z + 1, .4, 7, .5, GOLD2, 1); K.punch = 1.1; block2(m.x, m.y, 1, .05, .5); } if (u > .34) { for (let j = 0; j < 4; j++) { const a = random() * TAU, r = .6 + 2.2 * random(); particles(m.x + cos(a) * r, m.y + sin(a) * r, .1, 0, 0, 3 + 5 * random(), j % 2 ? GOLD2 : UPGRADE, .15, .7, 0, 0); } if (random() < .4) ripple(m.x, m.y, 1.1); }
      { const g = ease((u - .56) / .42); if (u >= .62) bigLotus(BIG_LOTUS[0], m.x, m.y, .03, 2.9 + .5 * g, .35 + .75 * g, .6, t * .5); } if (u > .4) glow(m.x, m.y, .4, 5 * w, GOLD2, .5 * w);
      if (u < .62) cut("s0", () => { const L = 1.75 - .25 * w; setCam(m.x + fx * L + sx * .42, m.y + fy * L + sy * .42, m.z + 1.12, m.x + sx * .04, m.y + sy * .04, m.z + 1.12, 42, dt, 0); jolt(L - .3, 1); }); else cut("s1", () => { const L = 4.3 / narrow; setCam(m.x + fx * L - sx * 1.6, m.y + fy * L - sy * 1.6, .55, m.x, m.y, 1.25, 52, dt, 0); jolt(L, .6); });
    } else if (u < X.h0 - .55) {      // leap into the sky, stop before the moon, gather stars
      const w = (u - X.jump) / (X.h0 - .55 - X.jump), gust = u - X.jump < .34; anQuai(); if (past(u, X.jump)) { sound("jump", 1, .7); sound("chargeRush", 1, .8); splash(m.x, m.y, 2.6); hoop(m.x, m.y, .5, 9, 1.6, .7, GOLD2); quad(1, m.x, m.y, .2, .5, 13, .5, UPGRADE, 1, true); K.sh = 1; burst(m.x, m.y, .4, 50, GOLD2, { v: 11, up: 1.6, s: .24 }); }
      catPose(m, dt, gust ? { st: "walk", p: { pitch: .16, sq: 1.16, bx: -.36, f1: -3.0, p1: .10, r1: 1.08, f2: -2.8, p2: .12, r2: 1.05, e: 1, h1: .36, h2: .62, g1: 1.05, g2: .92, fly: 1, ear: 1, brow: 1, swipe: 1 }, k: 40 } : { st: "walk", p: { pitch: -.14, sq: 1.06 + .02 * sin(t * 3), bx: -.34, f1: -2.2, p1: .9, q1: .55, r1: 1.05, f2: -2.2, p2: .9, q2: .55, r2: 1.05, e: 1, h1: -.55 + .06 * sin(t * 2.6), h2: .12 + .06 * sin(t * 2.6 + 1), g1: .78, g2: 1, fly: .5, brow: .9, mouth: .7, ear: .5, amp: .25, swipe: 1 }, spin: gust ? 0 : undefined }); mg.position.z = m.z; if (!gust) mg.rotation.z = T.ang(-TR[0], -TR[1]) + .32 - .25 * w; gold2(gust ? .34 : .16); KK.dimD = gust ? .55 : .3;
      for (let j = 0; j < 3; j++) particles(m.x + rnd(.3), m.y + rnd(.3), m.z + rnd(.4), rnd(1), rnd(1), gust ? -9 : -1.5, j ? GOLD2 : UPGRADE, .36, .55, 0, .5);
      if (gust) cut("s2", () => { KK.shutter = .10; KK.slashD = .8; setCam(m.x + fx * 2.6 + sx * 1.3, m.y + fy * 2.6 + sy * 1.3, max(.45, m.z * .74 - 1.2), m.x, m.y, m.z + .5, 72, dt, 0); K.roll = .12; });
      else { if (past(u, X.jump + .4)) sound("appear", 1, .75); const g = ease((w - .3) / .6), L = 4.5 / narrow; glow(m.x + TR[0] * 1.6, m.y + TR[1] * 1.6, m.z + 1.1, 2.5 + 5.5 * g, GOLD2, .8 * g, 3, t * .7); glow(m.x + TR[0] * 1.9, m.y + TR[1] * 1.9, m.z + 1.1, 3 + 8 * g, PINK, .42 * g, 3, -t * .5); glow(m.x, m.y, m.z + .8, 4.4 * g, GOLD2, .30); for (let j = 0; j < 3; j++) beamFx(m.x, m.y, m.z + 1, 3 + 3 * random(), 2, j ? UPGRADE : PINK, .17, .5); cut("s3", () => { setCam(m.x - TR[0] * L + .5, m.y - TR[1] * L, m.z - TR[2] * L * .62 + .5 * w, m.x + .1, m.y, m.z + .95, 50 - 5 * w, dt, 0); }); }
    } else if (u < X.slam) {      // a rain of golden lotus pours onto the boss
      catPose(m, dt, { st: "walk", p: { pitch: -.16, bx: -.36, f1: -2.8, f2: -2.8, p1: .4, p2: .4, q1: .2, q2: .2, r1: 1.05, r2: 1.05, h1: .1, h2: .4, g2: .84, fly: .8, e: 1, brow: 1, mouth: .8, swipe: 1 } }); mg.position.z = m.z; gold2(.4); KK.dimD = .42; const w = (u - X.h0 + .55) / (X.slam - X.h0 + .55), R = camDist(A) * 1.12, a = A.tc.a + .55 - .5 * w; let n = 0; for (let i = 0; i < X.n && n < SMALLFOLK.length; i++) if (fallingStars(SMALLFOLK[n], i, u, X, f, q)) n++; glow(m.x, m.y, m.z + .8, 4, GOLD2, .8, 2, t * 2); glow(m.x, m.y, m.z + .8, 6, GOLD2, .5, 3, t);
      cut("s4", () => setCam(f.x + cos(a) * R, f.y + sin(a) * R, .7 + .5 * w, f.x, f.y, f.z + (q.small_ ? 1.7 : 2.9), 70 - 6 * w, dt, 0));
    } else if (u < X.rage) {      // dive down as a shooting star
      const w = (u - X.slam) / (X.rage - X.slam); if (past(u, X.slam)) { sound("chargeRush", 1, .55); sound("wallBeam", .8, .9); } catPose(m, dt, { st: "slam", p: { pitch: 2.1, eye: 1.1 }, k: 60, spin: w * TAU * 1.5 }); mg.position.z = m.z; gold2(.55); KK.dimD = .6; const hx = m.x - fx * .2, hy = m.y - fy * .2; glow(m.x, m.y, m.z + .5, 2.6 + 2.4 * w, GOLD2, .40); glow(hx, hy, m.z + .1, 1.6 + 3 * w, UPGRADE, .45, 2, t * 8); beam(m.x, m.y, m.z + 1, m.x - fx * 3, m.y - fy * 3, m.z + 13, .30 + .5 * w, GOLD2); for (let j = 0; j < 6; j++) { const c = random() * TAU; particles(m.x + cos(c) * .7, m.y + sin(c) * .7, m.z + .6, cos(c) * 3, sin(c) * 3, 14, j % 3 ? GOLD2 : PINK, .38, .45, 0, .6); }
      if (w < .58) cut("s5", () => { KK.shutter = .16; KK.slashD = 1.2; const L = 2.9 / narrow; setCam(m.x - fx * L + sx * 1.0, m.y - fy * L + sy * 1.0, m.z + 2.9, lerp(m.x, f.x, .7), lerp(m.y, f.y, .7), max(0, m.z - 4), 76, dt, 0); K.roll = -.10 + .2 * w; }); else cut("s6", () => { KK.shutter = .10; const L = camDist(A) * .92; setCam(f.x + fx * L * .5 + sx * L * .8, f.y + fy * L * .5 + sy * L * .8, .5, lerp(f.x, m.x, .4), lerp(f.y, m.y, .4), lerp(f.z, m.z, .5), 74, dt, 0); });
    } else {      // the giant lotus blooms, a beam pierces the sky; the cat lands before the lotus
      const k = u - X.rage, S = q.to ? 8.6 : q.small_ ? 4.6 : 6, tan = 1 - ease((u - X.T + .45) / .45); { const g = out((k - .02) / .8); bigLotus(BIG_LOTUS[0], f.x, f.y, .02, S * (.25 + .75 * g) * (1 + .04 * k), g, tan * (1.5 - .5 * clamp(k)), .4 * g + .08 * k); bigLotus(BIG_LOTUS[1], f.x, f.y, .02, S * (.3 + 1.5 * out((k - .18) / .9)), out((k - .18) / .9), tan * .30, -.3 * k); }
      const column = 1 - ease((k - .15) / 1.0); if (column > .01) { beam(f.x, f.y, 0, f.x, f.y, 46, (q.to ? 2.4 : 1.7) * column * min(1, k * 16 + .3), GOLD2); glow(f.x, f.y, f.z, 13 * column, GOLD2, .6); } for (let j = 0; j < 3; j++) { const a = random() * TAU, r = S * (.2 + .9 * random()); particles(f.x + cos(a) * r, f.y + sin(a) * r, .3 + 1.5 * random(), rnd(.6), rnd(.6), 1.2 + 3 * random(), j ? GOLD2 : PINK, .2, 1.4, 0, 0); }
      if (!A.tc.far_) { mg.visible = false; } else { catPose(m, dt, { st: "sit", p: { eye: k < 1.15 ? .06 : 1.08, brow: k < 1.15 ? 0 : .5, nod: k < 1.15 ? .10 : -.05, amp: .14 } }); gold2(.12 * tan); } KK.dimD = k < .12 ? 0 : .22 * tan; KK.shutter = .14 * (1 - clamp(k / .5));
      if (k < .85) cut("s7", () => { const R = camDist(A) * 1.38, a = A.tc.a + .85 + .22 * k; setCam(f.x + cos(a) * R, f.y + sin(a) * R, .9 + 2.6 * k, f.x, f.y, f.z + .8 + 1.2 * k, 66, dt, 0); });
      else cut("s8", () => { const g = k - .85, L = (3.5 + .55 * g) / narrow ** .5, [x, y] = dir(m.a); setCam(m.x + x * L - y * 1.35, m.y + y * L + x * 1.35, .55 + .16 * g, lerp(m.x, f.x, .16) + y * .25, lerp(m.y, f.y, .16) - x * .25, 1.65, 56, dt, 0); jolt(L, .35); });
      if (random() < .8) particles(m.x + rnd(7), m.y + rnd(7), 5 * random(), rnd(.5), rnd(.5), -.6, random() < .5 ? GOLD2 : C.fail2, .17, 1.7, 0, 0);
    }
  }

  const SCENES = [null, firework, dive, starFall];
  function assemble(dt, A, cut) {
    hide(); const m = A.m, f = A.focus, cap = A.tc.cap, dx = f.x - A.tc.x, dy = f.y - A.tc.y, D = hypot(dx, dy) || 1, d3 = cap === 3, [ax, ay] = dir(m.a), fx = d3 ? dx / D : ax, fy = d3 ? dy / D : ay; if (A.time_ < previous) previous = 0;
    SCENES[cap](dt, A, A.time_, T.ULTIMATE[cap], f, { fx, fy, sx: fy, sy: -fx, D, to: A.foe === "crab" || (A.D && A.D.co === 2) ? 1 : 0, small_: A.foe === "moonshade" || (A.D && !A.D.co) }, cut); previous = A.time_;
  }

  /* ---------------------------------------------------------------- events */
  const MA = [null, [C.gem, C.cream], [PURPLE_C, PINK], [GOLD2, UPGRADE]];
  /** one hit of the ultimate lands on the boss */
  function isHit(d, A) {
    const cap = A.tc.cap, [c, c2] = A.tc.color_ || MA[cap]; if (d.upgrade_) { quad(2, d.x, d.y, d.z, 1, 6 + cap * 2, .24, C.moonPin, 1, false, 2); K.sh = max(K.sh, 1); return; }
    quad(2, d.x, d.y, d.z, .6, cap === 1 ? 3 : 5, .16, c, .9, false, 2); quad(1, d.x, d.y, d.z, .4, 3, .26, c2, .7, false, 1); burst(d.x, d.y, d.z, cap === 1 ? 7 : 12, random() < .5 ? c : c2, { v: 8, s: .2, l: .5 }); K.sh = max(K.sh, cap === 1 ? .35 : .65); K.punch = max(K.punch, .35);
    if (cap === 2) { slash(d.x, d.y, d.z, 4.4, rnd(PI), A.tc.n % 3 ? PURPLE_C : PINK, random() < .5 ? 1 : -1, 1.15); block2(d.x, d.y, d.z, .035, .35, .6); KK.past = .12; ghost(A.tc.n % 2 ? PURPLE_C : PINK, .5); } else if (cap === 3) { splash(d.x, d.y, 1.2); if (!A.tc.color_) quad(3, d.x, d.y, d.z, .5, 5, .45, GOLD2, .9, false, 2); quad(1, d.x, d.y, .15, .4, 7, .4, A.tc.color_ ? c : GOLD2, .8, true); }
  }
  function on(n, d, A) {
    const m = A.m, cap = A.tc ? A.tc.cap : 1, [c, c2] = (A.tc && A.tc.color_) || MA[cap]; flash.c = "#fff";
    if (n === "snow") { previous = 0; if (cap < 3 && A.role_ === "cat2") quad(3, m.x, m.y, .12, 1, 10 + 6 * cap, 1.4, c, 1, true); block2(m.x, m.y, 1, .06, .8); K.punch = 1; }
    else if (n === "ultFar") { quad(1, m.x, m.y, .1, .6, 6, .5, c, .8, true); ripple(m.x, m.y, 1); if (cap === 3) splash(m.x, m.y, 1); }
    else if (n === "ultBurst") {
      const solo = A.tc && A.tc.color_, k = [0, .62, 1, 1.35][cap] * (solo ? .34 : 1); if (!solo) quad(3, d.x, d.y, d.z, 2, 26 * k, 1.1, c, 1.1, false, 4); quad(0, d.x, d.y, d.z, 6, 36 * k, .8, c, 1.1, false, 4); quad(2, d.x, d.y, d.z, 3, 24 * k, .4, C.moonPin, 1, false, 5); quad(1, d.x, d.y, .3, 2, 40 * k, 1, c2, 1, true); if (cap > 1 && !solo) quad(3, d.x, d.y, .15, 3, 34 * k, 1.3, c2, 1, true);
      burst(d.x, d.y, d.z, Math.round(150 * k), c, { v: 13 + 6 * k, s: .34, l: 1.5, g: -2 }); burst(d.x, d.y, d.z, Math.round(100 * k), c2, { v: 10, s: .3, l: 1.8, g: 1 }); ripple(d.x, d.y, 2.6); block2(d.x, d.y, d.z, .06 + .05 * cap, 1, 1.3); K.sh = [0, 1.4, 2.0, 2.8][cap]; K.punch = 1.2 + .2 * cap; flash.a = [0, .45, .7, .9][cap] * (solo ? .4 : 1); if (cap > 1 && !solo) KK.screen_ = cap === 3 ? 2.4 : 1.5;
      if (cap === 1) splash(d.x, d.y, 2.4); if (cap === 3 && !solo) { flash.c = "#fff3cf"; hoop(d.x, d.y, 1, 24, 5.5, 1.3, GOLD2); hoop(d.x, d.y, .5, 15, 8, .9, C.water); for (let i = 0; i < 4; i++) splash(d.x + rnd(5), d.y + rnd(5), 2.6); }
    }
  }
  return { assemble, on, isHit, hide, LAMPS };
};
})(typeof self !== "undefined" ? self : this);
