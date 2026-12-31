/* Lotus pond festival: rules for the five opponents in Free fight and Endless Night (auto-run follows the scripts in autorun.js, spirit_cinematics.js). Doesn't touch the screen, can be tested with node.
   toad  Cóc Tía   : hops in bursts, lashes its tongue, calls lightning. While it sucks: strike into its mouth to choke it.
   ly   Kim Lý    : dives out of sight then bursts up from below. Hit by a palm strike or a dive while airborne, it falls.
   puppet  Chú Tễu   : attacks on the drumbeat. While he turns his back to sing, keep hitting; when he looks round, stand still.
   turtle  Kim Quy   : magic sword and hard shell. When it tucks in and rolls, counter with a palm strike or dive to flip it over.
   moth Dạ Điệp   : sprinkles powder, flies in spirals. When it splits into four, only the one with the lamp lit is real.
   free_roam.js reads the DS table: each has rooster2, parts, focus, isHit (return false means the hit doesn't land), countered, don (one step of each attack), clear_ (clean up an unfinished attack). */
(function (root) {
  const { fan, routeOf, portrait } = typeof module !== "undefined" ? require("./moonshade.js") : root.HMoonshade, RAT = typeof module !== "undefined" ? require("./rat.js") : root.HRat, ZODIAC = typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2;
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y), turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const ARENA_R = 21, hoop4 = w => 4 * w * (1 - w);
  const emitFx = (A, k, d = {}) => A.emit("hoi", { k, x: A.b.x, y: A.b.y, z: A.b.z + A.D.torso, a: A.b.a, ...d });
  const hold2 = (o, R = ARENA_R - 1.5) => { const r = hyp(o.x, o.y); if (r > R) { o.x *= R / r; o.y *= R / r; } return o; };
  const walk = (b, a, l) => { const [x, y] = dir(a); b.x += x * l; b.y += y * l; }, resting = (A, k = .7) => A.set("resting", k * A.L.resting), tired = (A, s) => A.set("tired", s);
  /** a projectile: returnShot: can be scratched back; tail2: how strongly it homes on the cat; drawCmd: after this many seconds it returns to the thrower */
  const fire = (A, style_, x, y, z, a, v, o = {}) => { const [p, q] = dir(a); A.p.push({ id: ++A.id, k: "cast", style_, x, y, z, vx: p * v, vy: q * v, vz: 0, a, v, t: 0, L: 2.8, r: .5, dmg: 10, returnShot: true, tail2: 0, ...o }); };
  const bash = (A, x, y, r, T, dmg, src, wavePh = 0, high_ = 2.2) => { const h = hold2({ x, y }, ARENA_R); return A.warn(h.x, h.y, r, T, dmg, src, wavePh, high_); };
  /** a zone that follows the boss, only for drawing and knowing where to avoid; damage is computed by the attack itself */
  const around = (A, r, T) => { const h = { id: ++A.id, k: "swing", x: A.b.x, y: A.b.y, r, t: 0, T, by: true }; A.h.push(h); return h; };
  const plane_ = (A, r, k = .3) => { const m = A.m, a = A.rnd() * TAU, d = A.rnd() * r; return [m.x + m.vx * k + Math.cos(a) * d, m.y + m.vy * k + Math.sin(a) * d]; };

  /* ================================================================ Cóc Tía */
  const toad = {
    name_: "Cóc Tía", hp: 4500, rooster2: { regular: 1.25 }, torso: 1.35, thread: 2.1, R: 8, co: 2, torso0: { x: 0, y: 7, z: 9 },
    parts(A) {
      const b = A.b, [x, y] = dir(b.a), missCost = b.st === "missCost", P = [{ x: b.x, y: b.y, z: b.z + 1.35, r: 1.75, m: b.st === "stun" ? 1.6 : b.st === "tired" || b.st === "dazed" ? 1.3 : 1, k: "torso" }];
      if (missCost) P.push({ x: b.x + x * 1.6, y: b.y + y * 1.6, z: b.z + 1.1, r: .8, m: 1.3, k: "mouthPos" }); if (b.mesh) P.push({ x: b.x + x * (1.2 + b.mesh), y: b.y + y * (1.2 + b.mesh), z: .8, r: .75, m: 1.6, k: "mesh" }); return P;
    },
    isHit(A, dmg, o) { const b = A.b; if (b.st === "missCost" && b.fired && o.kind_ === "bell") { b.poise += 45; A.tally.choked = (A.tally.choked || 0) + 1; A.score += 800; emitFx(A, "choked"); A.set("dazed", 2.4); return dmg * 1.7; } return dmg; },
    enter(A) { const b = A.b, w = clamp((A.time_ - .75) / .85); b.y = lerp(26, 6.5, w); b.z = w <= 0 ? -6 : 8 * hoop4(w); if (w >= 1 && !b.fired) { b.fired = true; emitFx(A, "backdrop"); } if (A.time_ > 1.9 && !b.n) { b.n = 1; emitFx(A, "cry"); } },
    choose: (A, D, p) => [["mesh", D < 14 ? 3.4 : 1], ["jump", 3], ["shadow_", 2.2], ["missCost", p > 1 && D < 13 ? 2.6 : 0], ["rain", p > 1 ? p === 3 ? 3 : 2.2 : 0]],
    attack_: {
      resting(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 4 * dt); b.beat = ((b.beat || 0) + dt / .62) % 1; const w = clamp(b.beat / .6); if (c.D > 5.5 && w < 1) { walk(b, b.a, 7.5 * dt); b.z = .9 * hoop4(w); if (!b.dn) b.dn = 1; } else { b.z = 0; if (b.dn) { b.dn = 0; emitFx(A, "stomp"); } } },
      mesh(A, dt, c) {      // tongue lash: straight, long and fast; the tongue tip sticking for a moment is the softest spot
        const b = A.b, T = (b.n ? .5 : .9) * c.N; b.z = 0; b.k = c.u / T;
        if (!b.fired) { if (!b.make) { b.make = routeOf(A, b.x, b.y, b.a, 14, .75, T, 15, { src: "swipe" }); emitFx(A, "aim"); } if (c.u < T * .74) b.a = turn(b.a, c.to, 5 * dt); const [x, y] = dir(b.a); Object.assign(b.make, { x: b.x + x, y: b.y + y, a: b.a, r: clamp(c.D + 2, 7, 14) }); if (c.u >= T) { b.fired = true; b.overreach = b.make.r - 1.2; b.t = 0; emitFx(A, "mesh", { r: b.overreach }); } }
        else { b.mesh = c.u < .08 ? b.overreach * c.u / .08 : c.u < .85 ? b.overreach : b.overreach * clamp(1 - (c.u - .85) / .2); if (c.u > 1.05) { b.mesh = 0; b.make = null; if (++b.n < A.b.phase) { b.fired = false; b.t = 0; } else tired(A, .6); } }
      },
      jump(A, dt, c) {      // hop barrage: one more hop per phase, the last one makes a wave
        const b = A.b, m = A.m, T0 = (b.n ? .22 : .42) * c.N, T = .88 * c.N; b.k = c.u / T0; if (c.u < T0) { b.a = turn(b.a, c.to, 6 * dt); b.z = 0; return; }
        if (!b.make) { b.x0 = b.x; b.y0 = b.y; b.make = bash(A, m.x, m.y, 3.3, T, 17, "bash", b.n === b.phase - 1 ? 10 : 0); emitFx(A, "jump"); } const w = clamp((c.u - T0) / T); if (w < .55) { const k = 1 - Math.exp(-dt * 6), g = hold2({ x: m.x, y: m.y }, 18); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; }
        b.x = lerp(b.x0, b.make.x, w); b.y = lerp(b.y0, b.make.y, w); b.z = 6.4 * hoop4(w); b.a = turn(b.a, c.to, 5 * dt); if (w >= 1) { b.z = 0; b.make = null; emitFx(A, "backdrop"); if (++b.n < b.phase) b.t = 0; else tired(A, 1.15); }
      },
      shadow_(A, dt, c) { const b = A.b, T = .55 * c.N, n = 2 + b.phase; b.z = 0; b.k = c.u / T; b.a = turn(b.a, c.to, 4 * dt); if (c.u > T + b.n * .2 && b.n < n) { const [x, y] = dir(b.a); fire(A, "shadow_", b.x + x * 2, b.y + y * 2, 1.05, b.a + (b.n - (n - 1) / 2) * .42, 8.5, { L: 6, r: .75, tail2: .9, dmg: 12, contact: 5 }); b.n++; emitFx(A, "shadow_"); } if (c.u > T + n * .2 + .7) resting(A); },
      missCost(A, dt, c) {      // opens wide and sucks the cat in; run sideways out of the wind, or strike straight into the mouth
        const b = A.b, m = A.m, T = .75 * c.N, S = 2.5; b.z = 0; b.k = c.u / T; if (!b.make) { b.make = fan(A, T, 13, .52, 0, { vertMap: true, once: false }); emitFx(A, "missCost0"); } b.a = turn(b.a, c.to, (c.u < T ? 3.4 : .55) * dt); Object.assign(b.make, { x: b.x, y: b.y, a: b.a }); if (c.u < T) return; if (!b.fired) { b.fired = true; emitFx(A, "missCost"); }
        const indoors = c.D < 13 && Math.abs(wrap(ang(m.x - b.x, m.y - b.y) - b.a)) < .62 && m.st !== "dodge"; if (indoors) { const v = 5.8 * clamp((c.u - T) / .5) * dt; m.x -= c.dx / c.D * v; m.y -= c.dy / c.D * v; } if (indoors && c.D < 3 && c.u > T + .8 && m.iv <= 0) { b.make.L = 0; A.hurtCat(20, b.x, b.y, "swallow"); emitFx(A, "swallow"); tired(A, .9); return; } if (c.u > T + S) { b.make.L = 0; tired(A, 1.2); }
      },
      rain(A, dt, c) { const b = A.b, T = .85 * c.N, n = 5 + 3 * b.phase; b.z = 0; b.k = c.u / T; b.a = turn(b.a, c.to, 2 * dt); if (!b.fired) { b.fired = true; emitFx(A, "toward"); } if (c.u > T + b.n * .24 && b.n < n) { const [x, y] = b.n % 3 ? plane_(A, 7) : plane_(A, 0, .4); bash(A, x, y, 1.9, .95 * c.N, 14, "set", 0, 99); b.n++; } if (c.u > T + n * .24 + 1.1) resting(A, .6); }
    }
  };

  /* ================================================================ Kim Lý */
  const ly = {
    name_: "Kim Lý", hp: 3900, torso: .75, thread: 1.5, R: 7, co: 1,
    parts(A) { const b = A.b; if (b.z < -1) return []; const [x, y] = dir(b.aimLow), m = b.st === "stun" ? 1.6 : b.st === "tired" || b.st === "dazed" ? 1.4 : 1; return [{ x: b.x + x * .7, y: b.y + y * .7, z: b.z + .75, r: 1.15, m, k: "rooster2" }, { x: b.x - x * 1.2, y: b.y - y * 1.2, z: b.z + .65, r: .9, m: m * .9, k: "torso" }]; },
    isHit(A, dmg, o) { const b = A.b; if ((b.st === "room" || b.st === "dragonGate") && b.z > .8 && (o.kind_ === "bell" || o.k === "slam")) { b.poise += 40; A.tally.rot = (A.tally.rot || 0) + 1; A.score += 800; for (const h of A.h) if (h.by && !h.rage) h.L = 0; emitFx(A, "rot", { dragonGate: b.st === "dragonGate" }); A.set("dazed", 2.3); b.vz = -16; return dmg * 1.5; } return dmg; },
    countered(A) { A.b.z = Math.max(A.b.z, 0); A.b.vz = 5; },
    enter(A) { const b = A.b, u = A.time_; if (u < 1) { const w = u * 3; b.aimLow = b.a = w; b.x = Math.sin(w) * 5; b.y = 7 - Math.cos(w) * 3; b.z = -.95; } else { const w = clamp((u - 1) / 1.05); b.x = lerp(5, 0, w) * (1 - w); b.y = lerp(12, 6.5, w); b.aimLow = b.a = lerp(-.7, 0, w); b.z = -.95 + 6.6 * hoop4(w) + .95 * w; if (!b.fired) { b.fired = true; emitFx(A, "scoop"); } if (w >= 1 && !b.n) { b.n = 1; emitFx(A, "backdrop"); } } },
    choose: (A, D, p) => [["room", 3.6], ["dash2", 3.2], ["dress", 2.4], ["spin2", D < 9 ? 2 : .8], ["dragonGate", p > 1 ? p === 3 ? 3.4 : 2 : 0]],
    attack_: {
      resting(A, dt, c) { const b = A.b, R = 7.5; b.z += (0 - b.z) * 6 * dt; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y - A.m.y, b.x - A.m.x); b.hoop = A.rnd() < .5 ? 1 : -1; } b.th += b.hoop * 1.15 * dt; const g = hold2({ x: A.m.x + Math.cos(b.th + b.hoop * .5) * R, y: A.m.y + Math.sin(b.th + b.hoop * .5) * R }, 18); b.aimLow = b.a = turn(b.aimLow, ang(g.x - b.x, g.y - b.y), 4.5 * dt); walk(b, b.aimLow, 8.5 * dt); b.speed_ = 8.5; },
      room(A, dt, c) {      // dives, tracks the cat's shadow then bursts straight up
        const b = A.b, m = A.m, T0 = (b.n ? .3 : .55) * c.N, T = 1.2 * c.N, B = 1.0; b.k = clamp((c.u - T0) / T);
        if (c.u < T0) { b.z = lerp(b.z, -2.4, 1 - Math.exp(-dt * 7)); walk(b, b.aimLow, 5 * dt); if (!b.tumble) { b.tumble = true; emitFx(A, "tumble"); } return; }
        if (c.u < T0 + T) { b.z = -2.4; if (!b.make) b.make = bash(A, m.x, m.y, 2.7, T, 18, "bash"); if (b.k < .72) { const k = 1 - Math.exp(-dt * 5), g = hold2({ x: m.x, y: m.y }, 19); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; } const k = 1 - Math.exp(-dt * 8); b.aimLow = b.a = turn(b.aimLow, c.to, 5 * dt); b.x += (b.make.x - b.x) * k; b.y += (b.make.y - b.y) * k; return; }
        if (!b.fired) { b.fired = true; b.tumble = false; b.make = null; emitFx(A, "scoop"); } const w = clamp((c.u - T0 - T) / B); b.z = 5.2 * hoop4(w) - .1; walk(b, b.aimLow, 4.2 * dt); if (w >= 1) { b.z = 0; emitFx(A, "backdrop"); A.wave(b.x, b.y, 10, 11); b.fired = false; if (++b.n < Math.min(2, b.phase)) b.t = 0; else tired(A, 1.35); }
      },
      dash2(A, dt, c) {      // skims slicing the water, one more pass per phase
        const b = A.b, m = A.m, T = (b.n ? .55 : .95) * c.N; b.z += (0 - b.z) * 8 * dt; b.k = c.u / T; if (!b.fired) { if (!b.make) { b.make = routeOf(A, b.x, b.y, b.aimLow, 24, 1.35, T, 0, { vertMap: true }); emitFx(A, "aim"); } if (c.u < T * .78) b.aimLow = b.a = turn(b.aimLow, c.to, 7 * dt); walk(b, b.aimLow, -2.4 * dt); Object.assign(b.make, { x: b.x, y: b.y, a: b.aimLow, r: clamp(c.D + 8, 13, 26) }); if (c.u >= T) { b.fired = true; b.len = b.make.r; b.make.L = 0; b.hitCat = false; emitFx(A, "dash2"); } return; }
        const v = 29; b.speed_ = v; walk(b, b.aimLow, v * dt); b.len -= v * dt; if (!b.hitCat && hyp(m.x - b.x, m.y - b.y) < 1.85 && m.z < 1.5) { const [x, y] = dir(b.aimLow); if (A.hurtCat(17, b.x - x, b.y - y, "charge")) b.hitCat = true; if (b.st !== "dash2") return; } if (b.len <= 0 || hyp(b.x, b.y) > ARENA_R - 1.6) { b.make = null; b.fired = false; if (++b.n < b.phase) b.t = 0; else tired(A, 1.35); }
      },
      dress(A, dt, c) { const b = A.b, T = .55 * c.N, n = 3 + 2 * b.phase, dot = b.phase > 1 ? 2 : 1; b.k = c.u / T; b.aimLow = b.a = turn(b.aimLow, c.to, 6 * dt); b.z = .5 * Math.sin(Math.PI * clamp(c.u / T)); if (c.u > T && b.n < dot) { b.t = T * .35; for (let i = 0; i < n; i++) fire(A, "dress", b.x, b.y, 1, b.a + (i - (n - 1) / 2 + (b.n ? .5 : 0)) * .23, 13, { r: .42 }); b.n++; emitFx(A, "dress"); } if (b.n >= dot && c.u > T * .95) resting(A, .8); },
      spin2(A, dt, c) { const b = A.b, T = .6 * c.N, n = 1 + b.phase; b.z += (0 - b.z) * 8 * dt; b.k = clamp(c.u / T); b.aimLow = b.a = b.aimLow + (4 + 6 * b.k) * dt; if (c.u > T + b.n * .62 * c.N && b.n < n) { b.n++; A.wave(b.x, b.y, 11, 20); emitFx(A, "spin2"); } if (c.u > T + n * .62 * c.N + .3) tired(A, 1); },
      dragonGate(A, dt, c) {      // Vũ Môn gate: raises a gate mid-pond, leaps through it then slams down where the cat is
        const b = A.b, m = A.m, T0 = (b.n ? .75 : 1.15) * c.N, B = 1.45 * c.N, n = b.phase; if (!b.bend2) { const a = ang(m.x, m.y); b.bend2 = { x: 0, y: 0, a, t: 0 }; b.tumble = true; emitFx(A, "bend2"); }
        if (c.u < T0) { b.k = c.u / T0; b.z = lerp(b.z, -2.4, 1 - Math.exp(-dt * 8)); const a = ang(m.x - b.bend2.x, m.y - b.bend2.y), [x, y] = dir(a), k = 1 - Math.exp(-dt * 5); b.bend2.a = turn(b.bend2.a, a, 3 * dt); b.x += (-x * 9 - b.x) * k; b.y += (-y * 9 - b.y) * k; b.aimLow = b.a = a; return; }
        if (!b.make) { b.x0 = b.x; b.y0 = b.y; b.make = bash(A, m.x, m.y, 4.3, B, 21, "stomp", 12); b.tumble = false; emitFx(A, "scoop"); } const w = clamp((c.u - T0) / B); if (w < .55) { const k = 1 - Math.exp(-dt * 4), g = hold2({ x: m.x, y: m.y }, 18); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; }
        const px = b.x, py = b.y, q = w < .5 ? [lerp(b.x0, b.bend2.x, w * 2), lerp(b.y0, b.bend2.y, w * 2)] : [lerp(b.bend2.x, b.make.x, w * 2 - 1), lerp(b.bend2.y, b.make.y, w * 2 - 1)]; b.x = q[0]; b.y = q[1]; b.z = 6.8 * hoop4(w); if (hyp(b.x - px, b.y - py) > 1e-3) b.aimLow = b.a = turn(b.aimLow, ang(b.x - px, b.y - py), 8 * dt); if (w >= 1) { b.z = 0; b.make = null; emitFx(A, "backdrop", { to: true }); if (++b.n < n) { b.t = 0; b.tumble = true; } else tired(A, 1.7); }
      }
    }
  };

  /* ================================================================ Chú Tễu */
  const puppet = {
    name_: "Chú Tễu", hp: 3800, torso: 1.35, thread: 1.35, R: 5.8, co: 0,
    parts(A) { const b = A.b; return [{ x: b.x, y: b.y, z: b.z + 1.35, r: 1.1, m: b.st === "stun" ? 1.6 : b.st === "tired" || b.st === "dazed" ? 1.4 : b.st === "gaze" && !b.intro2 ? 1.35 : 1, k: "puppet" }]; },
    isHit(A, dmg, o) { const b = A.b; if (b.st === "gaze" && b.intro2) { emitFx(A, "block2", { d: o.k }); return false; } if (b.st === "rotate_" && b.fired && o.kind_ !== "bell") return dmg * .5; return dmg; },
    enter(A) { const b = A.b, w = clamp((A.time_ - .8) / .9); b.z = -4.2 * (1 - w * (2 - w)); if (A.time_ > .5 && !b.n) { b.n = 1; emitFx(A, "soften"); } if (w >= 1 && !b.fired) { b.fired = true; emitFx(A, "pan_"); } },
    choose: (A, D, p) => [["snap2", 4], ["fanThrow", D > 4 ? 3 : 1.6], ["rotate_", 2.4], ["firework", p > 1 ? 2.6 : 0], ["gaze", p > 1 ? 2.8 : 0], ["indoors", p === 3 ? 2.8 : 0]],
    attack_: {
      resting(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 7 * dt); if ((b.dual2 -= dt) <= 0 || b.dual2 == null) { b.dual2 = .8 + A.rnd() * .8; b.hoop = A.rnd() < .5 ? 1 : -1; } const k = clamp((c.D - 5) / 2, -1, 1), v = (c.D > 9 ? 8.5 : 4.6) * dt; b.x += (c.tx * k - c.rat3 * b.hoop * .7) * v; b.y += (c.rat3 * k + c.tx * b.hoop * .7) * v; },
      snap2(A, dt, c) {      // stick strikes on the drumbeat: evenly spaced, hear it and you can counter
        const b = A.b, n = 2 + b.phase, T = .54 * c.N; if (!b.fired) { b.k = 0; b.a = turn(b.a, c.to, 9 * dt); if (c.D > 3) walk(b, b.a, 13 * dt); if (c.u > .35 && (c.D < 3.4 || c.u > 1)) { b.fired = true; b.t = 0; } return; }
        const isEnding = b.n === n - 1, T1 = isEnding ? T * 1.45 : T; b.k = c.u / T1; if (!b.make) { b.make = isEnding ? bash(A, b.x + c.tx * 2.4, b.y + c.rat3 * 2.4, 3.2, T1, 17, "bash") : fan(A, T1, 4.3, 1.1, 12); b.upgrade_ = isEnding; } if (c.u < T1 * .7) { b.a = turn(b.a, c.to, 8 * dt); if (c.D > 2.6) walk(b, b.a, 5.5 * dt); } const [x, y] = dir(b.a); if (isEnding) { if (c.u < T1 * .7) { b.make.x = b.x + x * 2.4; b.make.y = b.y + y * 2.4; } } else Object.assign(b.make, { x: b.x, y: b.y, a: b.a });
        if (c.u >= T1) { if (!isEnding) { b.make.on = true; b.make.L = b.make.t + .13; } emitFx(A, "snap2", { n: b.n, upgrade_: isEnding }); b.make = null; b.t = 0; b.swing = A.t; if (++b.n >= n) tired(A, 1.35); }
      },
      fanThrow(A, dt, c) { const b = A.b, T = .55 * c.N, n = 1 + b.phase; b.k = c.u / T; b.a = turn(b.a, c.to, 7 * dt); if (c.u >= T && !b.fired) { b.fired = true; for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * .55; fire(A, "fan", b.x, b.y, 1.05, b.a + s, 17, { L: 3, r: .7, drawCmd: .62 + .05 * i, dmg: 11, offset_: s }); } emitFx(A, "throwAttack"); } if (c.u > T + 1.5 || (c.u > T + .5 && !A.p.some(p => p.style_ === "fan"))) resting(A, .7); },
      rotate_(A, dt, c) {      // spins after the cat: jump over or run; dizzy after spinning
        const b = A.b, m = A.m, T = .7 * c.N, S = 2.6; b.k = c.u / T; if (!b.make) { b.make = around(A, 2.5, T); emitFx(A, "aim"); } b.make.x = b.x; b.make.y = b.y; if (c.u < T) { b.a = turn(b.a, c.to, 6 * dt); return; } if (!b.fired) { b.fired = true; b.vx = c.tx * 6; b.vy = c.rat3 * 6; emitFx(A, "rotate_"); } const v = 6.2 + .5 * b.phase, k = 2 * dt; b.vx += (c.tx * v - b.vx) * k; b.vy += (c.rat3 * v - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += 17 * dt; if (c.D < 2.4 && m.z < 1.8 && A.hurtCat(13, b.x, b.y, "rotate_")) { b.vx = -c.tx * 11; b.vy = -c.rat3 * 11; } if (b.st !== "rotate_") return; if (c.u > T + S) { b.make.L = 0; emitFx(A, "spikes"); tired(A, 2.1); }
      },
      firework(A, dt, c) {      // throws a string of firecrackers: they go off in turn in a ring around the cat then in the middle, or in a chasing line
        const b = A.b, m = A.m, T = .6 * c.N; b.k = c.u / T; b.a = turn(b.a, c.to, 6 * dt); if (c.u >= T && !b.fired) { b.fired = true; emitFx(A, "firework"); const a0 = A.rnd() * TAU, n = 9; if (b.phase < 3 || A.rnd() < .5) { for (let i = 0; i <= n; i++) { const a = a0 + i * TAU / n, r = i < n ? 4.4 : 0; bash(A, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, i < n ? 1.75 : 2.6, (i < n ? .85 + i * .08 : 1.75) * c.N, 12, "firework"); } } else for (let d = -.5; d < 1; d++) for (let i = 1; i < 8; i++) { const [x, y] = dir(b.a + d * .5); bash(A, b.x + x * i * 2.5, b.y + y * i * 2.5, 1.75, (.7 + i * .10) * c.N, 12, "firework"); } } if (c.u > T + 1.9) resting(A, .7);
      },
      gaze(A, dt, c) {      // one two three, Chú Tễu looks: sings with back turned then spins round; move while he's looking and you get hit
        const b = A.b, m = A.m, n = b.phase, T = (1.75 - .28 * b.n) * Math.max(.85, c.N), G = .42, S = 1.0; if (!b.intro2) { b.k = clamp(c.u / T); b.a = turn(b.a, c.to + Math.PI, 11 * dt); if (!b.fired) { b.fired = true; if (!b.n) b.lines = 0; emitFx(A, "particles", { n: b.n, T }); } if (c.u >= T) { b.intro2 = true; b.t = 0; b.caughtT = false; emitFx(A, "gaze"); } return; }
        b.a = turn(b.a, c.to, 22 * dt); if (c.u > G && c.u < G + S && !b.caughtT && m.iv <= 0 && m.st !== "rooster2" && (m.spd > 2.6 || m.z > .25 || m.st === "high_" || m.st === "fire" || m.st === "dodge" || m.st === "slam")) { b.caughtT = true; b.lines++; emitFx(A, "flipAnim", { mx: m.x, my: m.y }); A.hurtCat(15, b.x, b.y, "gaze"); if (A.mode !== "strike_") return; }
        if (c.u > G + S) { b.intro2 = false; b.fired = false; b.t = 0; if (++b.n >= n) { if (!b.lines) { A.tally.hushed = (A.tally.hushed || 0) + 1; A.score += 1200; A.addRage(14); b.poise += 30; emitFx(A, "praise"); A.set("dazed", 2.6); } else tired(A, .8); } }
      },
      indoors(A, dt, c) { const b = A.b, BEATS = [0, .72, 1.44, 1.82, 2.55], T = .8 * c.N; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 4 * dt); if (!b.fired) { b.fired = true; emitFx(A, "indoors0"); } if (b.n < BEATS.length && c.u > T + BEATS[b.n] * c.N) { A.wave(b.x, b.y, 11, 21); emitFx(A, "indoors", { n: b.n }); b.swing = A.t; b.n++; } if (c.u > T + 3.1 * c.N) tired(A, 1.3); }
    }
  };

  /* ================================================================ Kim Quy */
  const ROLL = { tumble: 1 };
  const turtle = {
    name_: "Kim Quy", hp: 4600, torso: 1.5, thread: 2.5, R: 8.4, co: 2,
    parts(A) { const b = A.b, [x, y] = dir(b.a); if (b.st === "flipOver") return [{ x: b.x, y: b.y, z: 1.5, r: 2.0, m: 1.75, k: "flare" }]; const P = [{ x: b.x, y: b.y, z: b.z + 1.5, r: 2.15, m: b.st === "stun" ? 1.5 : .9, k: "roof" }]; if (!ROLL[b.st]) P.push({ x: b.x + x * 2.7, y: b.y + y * 2.7, z: b.z + 1.35, r: .8, m: b.st === "stun" || b.st === "tired" ? 1.7 : 1.3, k: "rooster2" }); return P; },
    isHit(A, dmg, o) { const b = A.b; if (b.st !== "tumble") return dmg; if (o.kind_ === "bell" || o.k === "slam" || o.k === "takeOff" || o.k === "counterHit2") { turtle.flipOver(A); return dmg * 1.3; } emitFx(A, "block2", { d: o.k }); return false; },
    flipOver(A) { const b = A.b; for (const h of A.h) if (h.by) h.L = 0; b.make = null; A.tally.flipOver = (A.tally.flipOver || 0) + 1; A.score += 800; A.addRage(10); A.set("flipOver", 4.2); emitFx(A, "flipOver"); },
    countered(A) { if (A.b.st === "tumble") turtle.flipOver(A); },
    enter(A) { const b = A.b, w = clamp((A.time_ - .3) / 1.6); b.z = -6 * (1 - w) ** 1.6; b.y = 6.5; if (!b.n) { b.n = 1; emitFx(A, "soften"); } if (A.time_ > 2 && !b.fired) { b.fired = true; emitFx(A, "sword0"); } },
    choose: (A, D, p) => [["slashHit", 3.6], ["sweep", D < 8.5 ? 3.2 : .6], ["reduceMotion", D < 7 ? 2.4 : 1], ["tumble", 3], ["rain", p > 1 ? 2.8 : 0], ["fight2", p === 3 ? 3.2 : 0]],
    attack_: {
      resting(A, dt, c) { const b = A.b; b.a = turn(b.a, c.to, 1.9 * dt); if (c.D > 5.5) { walk(b, b.a, 3.6 * dt); b.wf += 3.6 * dt; } },
      slashHit(A, dt, c) { const b = A.b, T = (b.n ? .6 : 1.0) * c.N; b.k = c.u / T; if (!b.make) { b.make = routeOf(A, b.x, b.y, b.a, 18, 1.05, T, 18, { src: "swipe" }); emitFx(A, "aim"); } if (!b.fired) { if (c.u < T * .76) b.a = turn(b.a, c.to, 3.6 * dt); const [x, y] = dir(b.a); Object.assign(b.make, { x: b.x + x * 2, y: b.y + y * 2, a: b.a }); if (c.u >= T) { b.fired = true; emitFx(A, "slashHit", { r: 18 }); } } else if (c.u > T + .32) { b.make = null; b.fired = false; b.t = 0; if (++b.n >= b.phase) tired(A, 1.25); } },
      sweep(A, dt, c) { const b = A.b, T = (b.n ? .62 : .9) * c.N; b.k = c.u / T; if (!b.make) { b.s = b.n ? -b.s : A.rnd() < .5 ? 1 : -1; b.make = fan(A, T, 9, 1.35, 17, { high_: 1.2, src: "sweep" }); } if (!b.fired) { if (c.u < T * .7) b.a = turn(b.a, c.to, 2.4 * dt); Object.assign(b.make, { x: b.x, y: b.y, a: b.a }); if (c.u >= T) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .2; emitFx(A, "sweep", { s: b.s }); } } else if (c.u > T + .45) { b.make = null; b.fired = false; b.t = 0; if (++b.n >= Math.min(2, b.phase)) tired(A, 1.1); } },
      reduceMotion(A, dt, c) { const b = A.b, T = (b.n ? .55 : .85) * c.N; b.k = c.u / T; if (!b.make) b.make = bash(A, b.x, b.y, 4.6, T, 15, "bash", 11); if (c.u < T * .6) b.a = turn(b.a, c.to, 1.6 * dt); if (c.u >= T) { b.make = null; b.t = 0; emitFx(A, "reduceMotion"); if (++b.n >= b.phase) tired(A, 1.1); } },
      tumble(A, dt, c) {      // tucks into its shell and rolls, bouncing off the pond's edge
        const b = A.b, m = A.m, T = (b.n ? .48 : .95) * c.N, n = 2 + b.phase; b.k = c.u / T; if (!b.fired) { if (!b.make) { b.make = routeOf(A, b.x, b.y, b.aimLow, 24, 2, T, 0, { vertMap: true }); emitFx(A, b.n ? "dual2" : "test_"); } if (c.u < T * .8) b.aimLow = turn(b.aimLow, c.to, 9 * dt); const [x, y] = dir(b.aimLow); let r = 4; while (r < 40 && hyp(b.x + x * r, b.y + y * r) < 17.8) r += .5; Object.assign(b.make, { x: b.x, y: b.y, a: b.aimLow, r }); b.rotate_ = (b.rotate_ || 0) + (6 + 14 * b.k) * dt; if (c.u >= T) { b.fired = true; b.len = r; b.make.L = 0; b.hitCat = false; emitFx(A, "tumble"); } return; }
        const v = 25; walk(b, b.aimLow, v * dt); b.rotate_ += 22 * dt; b.len -= v * dt; if (!b.hitCat && hyp(m.x - b.x, m.y - b.y) < 2.75 && m.z < 2.5) { if (A.hurtCat(16, b.x, b.y, "charge")) b.hitCat = true; if (b.st !== "tumble") return; } if (b.len <= 0) { b.make = null; b.fired = false; b.t = 0; emitFx(A, "contact"); if (++b.n >= n) { b.a = b.aimLow; tired(A, 1.2); } }
      },
      flipOver(A, dt, c) { const b = A.b; b.z = 0; if (c.u > b.T) { emitFx(A, "thread"); resting(A, .3); } },
      rain(A, dt, c) {      // swords fall and stick around the cat, then each blade springs up and flies in
        const b = A.b, T = .7 * c.N, n = 3 + 2 * b.phase; b.k = c.u / T; b.a = turn(b.a, c.to, 1.6 * dt); if (!b.fired) { b.fired = true; emitFx(A, "toward"); } if (c.u > T + b.n * .15 && b.n < n) { const m = A.m, a = b.n * 2.4 + (b.rootNode ??= A.rnd() * TAU), h = bash(A, m.x + Math.cos(a) * 5.4, m.y + Math.sin(a) * 5.4, 1.5, .9 * c.N, 12, "sword", 0, 3); A.sword2.push({ x: h.x, y: h.y, a: 0, t: 0, puppet: h.T, T: h.T + (n - b.n) * .15 + .5 + b.n * .26 * c.N, b: .7 * c.N }); b.n++; } if (c.u > T + n * .15 + .5 && !A.sword2.length) resting(A, .8);
      },
      fight2(A, dt, c) { const b = A.b, m = A.m, T = .6 * c.N, n = 8; b.k = c.u / T; b.a = turn(b.a, c.to, 1.6 * dt); if (c.u >= T && !b.fired) { b.fired = true; emitFx(A, "toward"); const g = hold2({ x: m.x, y: m.y }, 12), a0 = A.rnd() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU * 3 / n; A.sword2.push({ x: g.x + Math.cos(a) * 8, y: g.y + Math.sin(a) * 8, a: 0, t: 0, puppet: .35, T: 1.0 * c.N + i * .3 * c.N, b: .85 * c.N, soar: true }); } } if (c.u > T + 1 && !A.sword2.length) tired(A, 1.4); }
    }
  };
  /** Kim Quy's swords: fall or appear, wait their turn, aim at the cat then dash. Run independently of the current attack. */
  function stepSwords(A, dt) {
    if (!A.sword2.length) return; const m = A.m; for (const g of A.sword2) { g.t += dt; if (g.t < g.puppet) { g.a = ang(m.x - g.x, m.y - g.y); continue; } if (g.walk) { const [x, y] = dir(g.a); g.x += x * 52 * dt; g.y += y * 52 * dt; continue; } if (g.t > g.T - g.b && !g.h) g.h = routeOf(A, g.x, g.y, g.a, 20, .6, g.b, 12, { src: "sword" }); if (g.t < g.T - .2) { g.a = turn(g.a, ang(m.x - g.x, m.y - g.y), 8 * dt); if (g.h) g.h.a = g.a; } if (g.t >= g.T) { g.walk = true; g.t0 = g.t; } }
    A.sword2 = A.sword2.filter(g => !g.walk || g.t < g.t0 + .4);
  }

  /* ================================================================ Dạ Điệp */
  const moth = {
    name_: "Dạ Điệp", hp: 4100, rooster2: { goat2: 1.2, regular: 1.6, hard: 1.2 }, haste: .85, sideSign: 1.4, torso: 0, thread: 0, R: 6.6, co: 1, soar: 2.9,
    parts(A) { const b = A.b; if (A.mirage.length) return A.mirage.map((o, i) => ({ x: o.x, y: o.y, z: o.z, r: 1.05, m: 1.2, k: "mirage", i })); return [{ x: b.x, y: b.y, z: b.z, r: 1.25, m: b.st === "stun" ? 1.6 : b.st === "tired" || b.st === "dazed" ? 1.45 : 1.1, k: "moth" }]; },
    focus(A) { const b = A.b; return A.mirage.length && !b.charge ? { x: b.cx, y: b.cy, z: 1.8 } : { x: b.x, y: b.y, z: b.z }; },
    isHit(A, dmg, o, x, y) {
      const b = A.b; if (!A.mirage.length) { if (b.st === "resting" && o.swipe && portrait(A)) { A.set("sprinkle"); } return dmg; }      // under a flurry of scratches: shoots up high and dusts powder on the cat's head
      let i = -1, d = 9; A.mirage.forEach((q, j) => { const e = hyp(q.x - x, q.y - y); if (e < d) { d = e; i = j; } }); const q = A.mirage[i]; if (!q) return false;
      if (q.tangled) { A.mirage = []; for (const h of A.h) if (h.by) h.L = 0; Object.assign(b, { x: q.x, y: q.y, z: q.z }); b.poise += 45; A.tally.tangled = (A.tally.tangled || 0) + 1; A.score += 1000; A.addRage(10); emitFx(A, "tangled"); A.set("dazed", 2.6); return dmg * 1.6; }
      A.mirage.splice(i, 1); if (q.h) q.h.L = 0; emitFx(A, "price", { x: q.x, y: q.y, z: q.z }); moth.dustPuff(A, q.x, q.y, 1.9, .75, 4); return false;
    },
    dustPuff(A, x, y, r, T, L) { const g = hold2({ x, y }, ARENA_R); A.h.push({ id: ++A.id, k: "dustPuff", x: g.x, y: g.y, r, t: 0, T, L: T + L, dmg: 8 }); },
    enter(A) { const b = A.b, w = clamp(A.time_ / 2.1), a = 1.2 + w * 4.4, r = lerp(13, 0, w); const x = Math.cos(a) * r, y = 6 + Math.sin(a) * r * .7; b.aimLow = b.a = w < .9 ? ang(x - b.x, y - b.y) || 0 : turn(b.a, 0, .12); b.x = x; b.y = y; b.z = lerp(9, 2.6, w); if (A.time_ > 2 && !b.fired) { b.fired = true; emitFx(A, "spread2"); } },
    choose: (A, D, p) => [["charge", 3.6], ["sprinkle", A.h.filter(h => h.k === "dustPuff").length > 4 ? 0 : 2.6], ["wind", 2.8], ["mirage", p > 1 ? 3 : 0], ["twist_", p === 3 ? 3.4 : 0]],
    attack_: {
      resting(A, dt, c) { const b = A.b; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.hoop = A.rnd() < .5 ? 1 : -1; } b.th += b.hoop * .85 * dt; const R = 8.5 + 2.5 * Math.sin(A.t * 1.3); A.fly(Math.cos(b.th + b.hoop * .4) * R, Math.sin(b.th + b.hoop * .4) * R, 2.7 + .8 * Math.sin(A.t * 2.1), 7.5, 4, dt); if (c.D < 8) b.a = turn(b.a, c.to, 1); },
      charge(A, dt, c) {      // swoops in a straight line, then perches to catch its breath
        const b = A.b, m = A.m, T = (b.n ? .6 : .95) * c.N; b.k = c.u / T; if (!b.fired) { if (!b.make) { b.make = routeOf(A, b.x, b.y, b.aimLow, 22, 1.5, T, 0, { vertMap: true }); emitFx(A, "aim"); } if (c.u < T * .78) b.aimLow = b.a = turn(b.aimLow, c.to, 8 * dt); walk(b, b.aimLow, -2.6 * dt); b.z += (2.2 - b.z) * 4 * dt; Object.assign(b.make, { x: b.x, y: b.y, a: b.aimLow, r: clamp(c.D + 7, 12, 24) }); if (c.u >= T) { b.fired = true; b.len = b.make.r; b.make.L = 0; b.hitCat = false; emitFx(A, "charge"); } return; }
        const v = 30; walk(b, b.aimLow, v * dt); b.len -= v * dt; b.z += (1.05 - b.z) * 11 * dt; if (!b.hitCat && hyp(m.x - b.x, m.y - b.y, m.z + .6 - b.z) < 1.8) { const [x, y] = dir(b.aimLow); if (A.hurtCat(16, b.x - x, b.y - y, "charge")) b.hitCat = true; if (b.st !== "charge") return; } if (b.len <= 0 || hyp(b.x, b.y) > ARENA_R) { b.make = null; b.fired = false; if (++b.n < b.phase) b.t = 0; else tired(A, 1.9); }
      },
      sprinkle(A, dt, c) { const b = A.b, n = 2 + b.phase; b.k = clamp(c.u / .5); const a = c.to; A.fly(A.m.x, A.m.y, 3.6, 9, 3.4, dt); if (c.u > .45 + b.n * .36 && b.n < n) { const [x, y] = b.n ? plane_(A, 5) : [A.m.x, A.m.y]; moth.dustPuff(A, x, y, 2.4, 1.05 * c.N, 6); emitFx(A, "sprinkle", { tx: x, rat3: y }); b.n++; } if (c.u > .45 + n * .36 + .5) resting(A, .7); },
      wind(A, dt, c) {      // fans a wind that pushes the cat away, with volleys of wind blades that have gaps
        const b = A.b, m = A.m, T = .65 * c.N, n = 2 + b.phase; b.k = c.u / T; b.aimLow = b.a = turn(b.a, c.to, 4 * dt); b.z += (2.2 - b.z) * 4 * dt; if (c.D > 9) walk(b, c.to, 6 * dt); if (c.u < T) return; if (c.D < 14 && m.st !== "dodge") { m.x += c.tx * 3.4 * dt; m.y += c.rat3 * 3.4 * dt; hold2(m, ARENA_R); } if (c.u > T + b.n * .55 && b.n < n) { const le = b.n % 2; for (let i = 0; i < 5 + le; i++) fire(A, "wind", b.x, b.y, 1.05, b.a + (i - (4 + le) / 2) * .30, 13.5, { r: .5, L: 2.2, dmg: 9 }); b.n++; emitFx(A, "wind"); } if (c.u > T + n * .55 + .3) tired(A, 1.3);
      },
      mirage(A, dt, c) {      // four shadows circle, only one has a lamp; wait too long and the whole swarm rushes in
        const b = A.b, m = A.m, S = 4.6; if (!b.fired) { b.fired = true; const g = hold2({ x: lerp(m.x, 0, .3) + c.tx * -5.5, y: lerp(m.y, 0, .3) + c.rat3 * -5.5 }, 13); b.cx = g.x; b.cy = g.y; const k = Math.floor(A.rnd() * 4); A.mirage = Array.from({ length: 4 }, (_, i) => ({ x: b.x, y: b.y, z: b.z, a: b.a, i, tangled: i === k, th: i * TAU / 4 })); b.charge = false; emitFx(A, "mirage"); }
        if (!A.mirage.length) return; if (c.u < S) { for (const o of A.mirage) { o.th += (1.0 + .5 * Math.sin(c.u * 1.7)) * dt; const R = 3.6 + .5 * Math.sin(c.u * 2 + o.i), x = b.cx + Math.cos(o.th) * R, y = b.cy + Math.sin(o.th) * R, k = 1 - Math.exp(-dt * 5); o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.z += (1.7 + .4 * Math.sin(c.u * 3 + o.i * 2) - o.z) * k; o.a = turn(o.a, ang(m.x - o.x, m.y - o.y), 5 * dt); } }
        else { if (!b.charge) { b.charge = true; let j = 0; for (const o of [...A.mirage].sort((p, q) => p.tangled - q.tangled)) { o.T = S + (.85 + .42 * j++) * c.N; o.h = routeOf(A, o.x, o.y, o.a, 15, 1.05, o.T - c.u, 12, { src: "swipe" }); } emitFx(A, "wrongShirt"); } for (const o of A.mirage) { if (c.u < o.T) { o.z += (1.2 - o.z) * 5 * dt; if (c.u < o.T - .22) o.a = turn(o.a, ang(m.x - o.x, m.y - o.y), 7 * dt); Object.assign(o.h, { x: o.x, y: o.y, a: o.a }); } else { if (!o.walk) { o.walk = true; emitFx(A, "mirage1", { x: o.x, y: o.y, a: o.a }); } walk(o, o.a, 66 * dt); if (c.u > o.T + .23) o.rush = true; } } }
        const tangled = A.mirage.find(o => o.tangled); if (tangled) { hold2(tangled, ARENA_R); Object.assign(b, { x: tangled.x, y: tangled.y, z: tangled.z, a: tangled.a, aimLow: tangled.a }); } A.mirage = A.mirage.filter(o => !o.rush); if (!A.mirage.length || !tangled) { A.mirage = []; tired(A, 1.6); }
      },
      twist_(A, dt, c) { const b = A.b, T = .9 * c.N, S = 3.8; b.k = c.u / T; const k = 1 - Math.exp(-dt * 3); b.x += (0 - b.x) * k; b.y += (0 - b.y) * k; b.z += (2.6 - b.z) * k; if (!b.fired) { b.fired = true; b.rootNode = A.rnd() * TAU; b.hoop = A.rnd() < .5 ? 1 : -1; emitFx(A, "twist_0"); } if (c.u < T) { b.a = turn(b.a, c.to, 3 * dt); return; } b.a += b.hoop * 2.2 * dt; if (c.u > T + b.n * .24 && c.u < T + S) { for (let i = 0; i < 3; i++) fire(A, "firefly", b.x, b.y, 1, b.rootNode + b.hoop * b.n * .33 + i * TAU / 3, 7.4, { r: .42, L: 2.9, dmg: 9 }); b.n++; emitFx(A, "twist_"); } if (c.u > T + S + .5) tired(A, 2); }
    }
  };

  const KIT = { clamp, lerp, wrap, dir, ang, turn, hold2, walk, resting, tired, emitFx, fire, bash, plane_, routeOf, fan, around, ARENA_R, hoop4 }, DS = { toad, ly, puppet, turtle, moth, ...RAT(KIT), ...ZODIAC.assemble(KIT) };
  for (const id in DS) { const D = DS[id]; D.id = id; if (!D.focus) D.focus = A => ({ x: A.b.x, y: A.b.y, z: A.b.z + D.torso }); }

  function rooster2(A) { const m = A.m, b = A.b; m.y = -5; Object.assign(b, { x: 0, y: 6.5, z: A.D.soar || 0, a: 0, aimLow: 0, vx: 0, vy: 0, vz: 0, dual2: 0, hoop: 1, speed_: 0, rotate_: 0 }); A.sword2 = []; A.mirage = []; if (A.D.startFight) A.D.startFight(A); }
  /** clean up what an unfinished attack leaves behind, on stun, counter, ultimate hit or end of fight */
  function clear_(A) { const b = A.b; b.make = null; b.mesh = 0; b.tumble = false; b.bend2 = null; b.intro2 = false; b.charge = false; b.rotate_ = 0; b.fired = false; b.n = 0; b.rootNode = undefined; b.emitFx = null; A.sword2 = []; A.mirage = []; if (A.D.clear_) A.D.clear_(A); if (A.D.soar) b.aimLow = b.a; }
  /** called whenever the boss changes state */
  function dual2(A, st) { clear_(A); const b = A.b; if (st === "resting" || st === "stun" || st === "dazed" || st === "gam" || st === "flipOver") b.vx = b.vy = 0; if (st === "tumble" || st === "dash2" || st === "room") b.aimLow = b.a; if ((st === "stun" || st === "dazed" || st === "gam") && A.foe === "ly") b.z = Math.max(b.z, -.4); }
  function countered(A) { const b = A.b, m = A.m, l = hyp(b.x - m.x, b.y - m.y) || 1; for (const h of A.h) if (h.by) h.L = 0; if (A.D.countered && A.D.countered(A) === true) return; if (b.st !== "stun" && b.st !== "flipOver") A.set("dazed", 1.3); b.vx = (b.x - m.x) / l * 7; b.vy = (b.y - m.y) / l * 7; }

  function hooks(A, dt) {
    const b = A.b, m = A.m, DEPTH_ = A.D, dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy) || .01; b.t += dt; b.poise = Math.max(0, b.poise - dt * 1.7); b.speed_ = 0; if (DEPTH_.fresh) DEPTH_.fresh(A, dt); stepSwords(A, dt); if (b.st === "enter") { DEPTH_.enter(A); return; }
    const c = { u: b.t, N: A.L.beat2 * (b.phase > 1 ? .9 : 1), dx, dy, D, tx: dx / D, rat3: dy / D, to: ang(dx, dy) }, st = b.st;
    if (st === "gam" || st === "stun" || st === "tired" || st === "dazed") {      // the openings: fallen into the water, carried by the momentum of a hit
      const backdrop = DEPTH_.arm ? A.mode === "drained" ? 24 : st === "gam" ? 10.5 : 0 : DEPTH_.soar ? st === "gam" ? 3.2 : A.mode === "drained" || A.mode === "snow" ? 1.9 : 1.0 : 0; if (st !== "stun") b.aimLow = b.a = turn(b.a, c.to, (st === "gam" ? 5 : 1.4) * dt); if (DEPTH_.soar || backdrop) b.z += (backdrop - b.z) * 4 * dt; else if (b.z > 0 || b.vz > 0) { b.vz -= 26 * dt; b.z += b.vz * dt; if (b.z <= 0) { if (b.vz < -5) emitFx(A, "puppet"); b.z = b.vz = 0; } } else b.z += (0 - b.z) * Math.min(1, 8 * dt);
      const q = Math.exp(-dt * 5); b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > b.T && b.z < backdrop + .3) resting(A, st === "tired" ? .55 : .3);
    } else { b.vz = 0; if (DEPTH_.onSound && st === "resting" && !b.emitFx && !(A.tap && A.tap.attack_ === "still") && b.t > b.T - .95) { b.emitFx = A.pick(DEPTH_.choose(A, D, b.phase)); b.T = Math.max(b.T, b.t + .7); emitFx(A, "onSound", { attack_: b.emitFx }); } /* the rat hears the next attack before it even comes */ if (st === "resting" && b.t > b.T) A.set(b.emitFx || A.pick(DEPTH_.choose(A, D, b.phase))); else DEPTH_.attack_[st](A, dt, c); }
    b.wf += dt * 1.5; hold2(b, DEPTH_.soar ? ARENA_R + 1 : ARENA_R - 2);
  }

  /** flying projectiles: water bubbles, scales, paper fans, wind blades, light orbs. Returns "reflect_" when the cat counters just as the projectile touches */
  function cast(A, p, bd) {
    const b = A.b, m = A.m; p.t += bd;
    if (p.reflect_) { const f = A.D ? A.D.focus(A) : b, l = hyp(f.x - p.x, f.y - p.y, f.z - p.z) || 1, v = 27 * bd; p.x += (f.x - p.x) / l * v; p.y += (f.y - p.y) / l * v; p.z += (f.z - p.z) / l * v; if (p.t > 1.6 || b.z < -1) p.L = 0; else if (l < 1.6) { p.L = 0; const h = p.style_ === "shadow_" ? 30 : 17; A.hurtBoss(h, h * .5, p.x, p.y, p.z, { upgrade_: p.style_ === "shadow_", k: "reflect_", lotusPower: 4 }); } return; }
    if (p.drawCmd && p.t > p.drawCmd) { const l = hyp(b.x - p.x, b.y - p.y) || 1, k = 5 * bd, v = p.v * 1.05; p.vx += ((b.x - p.x) / l * v - p.vx) * k; p.vy += ((b.y - p.y) / l * v - p.vy) * k; if (l < 1.2) p.L = 0; } else if (p.tail2) { const l = hyp(m.x - p.x, m.y - p.y) || 1, v = p.contact, k = p.tail2 * bd; p.vx += ((m.x - p.x) / l * v - p.vx) * k; p.vy += ((m.y - p.y) / l * v - p.vy) * k; }
    p.x += p.vx * bd; p.y += p.vy * bd; p.a = ang(p.vx, p.vy); if (hyp(p.x, p.y) > ARENA_R + 6) p.L = 0;
    if (hyp(m.x - p.x, m.y - p.y) < p.r + .4 && Math.abs(m.z + .6 - p.z) < .95) { if (A.isParrying) { p.reflect_ = true; p.t = 0; return "reflect_"; } if (!p.hitCat && (A.hurtCat(p.dmg, p.x - p.vx, p.y - p.vy, p.style_) || m.iv > 0)) { p.hitCat = true; if (!p.drawCmd) p.L = 0; } }
  }
  const api = { ZODIAC, DS, rooster2, hooks, dual2, clear_, countered, cast, emitFx };
  if (typeof module !== "undefined") module.exports = api; else root.HSpirits = api;
})(typeof self !== "undefined" ? self : this);
