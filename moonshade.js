/* Moonshade: Ink Lotus's shadow under the blood moon, a small opponent as fast as the cat itself. Game rules only, nothing touching the screen.
   free_roam.js calls: hooks() every frame, isHit() when about to be hit (returning false blocks the hit), countered() when countered, mesh() for the moon blades.
   Attacks: shatter (lunge with a slash combo), knife (throws a moon blade, can be clawed back), tumble2 (diving pounce), test_ (guard stance: don't claw, use a palm strike),
   clone_ (four shadows dash past in turn), moon2 (blood moon: long slashes across the whole pond). */
(function (root) {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, hyp = Math.hypot, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y), turn = (a, b, m) => a + clamp(wrap(b - a), -m, m);
  const ARENA_R = 21, G = 26, CHARCOAL = 1.15;      // THAN: how high the body center is above the feet
  const FREE_STATES = { resting: 1, tired: 1, dazed: 1, stun: 1, gam: 1, test_: 1, shatter: 1, knife: 1, counterStrike: 1 };      // when standing on the water, subject to gravity and knockback
  const FLINCHES = { resting: 1, tired: 1, dazed: 1, stun: 1 };      // when hit, it flinches
  const emitFx = (A, k, d = {}) => A.emit("moonshade", { k, x: A.b.x, y: A.b.y, z: A.b.z + CHARCOAL, a: A.b.a, ...d });
  const beat2 = A => A.L.beat2 * (A.b.phase > 1 ? .9 : 1);
  /** fan-shaped area in front of a slash */
  const fan = (A, T, r, g, dmg, o = {}) => { const b = A.b, h = { id: ++A.id, k: "fan", x: b.x, y: b.y, a: b.a, g, r, t: 0, T, dmg, high_: 2, src: "swipe", once: true, by: true, ...o }; A.h.push(h); return h; };
  /** straight-line slash: telegraphed T seconds ahead, then cuts in a blink */
  const routeOf = (A, x, y, a, r, w, T, dmg, o = {}) => { const h = { id: ++A.id, k: "routeOf", x, y, a, r, w, t: 0, T, dmg, src: "swipe", by: true, ...o }; A.h.push(h); return h; };
  const hold2 = b => { const r = hyp(b.x, b.y); if (r > ARENA_R - 1) { b.x *= (ARENA_R - 1) / r; b.y *= (ARENA_R - 1) / r; } };
  /** if the cat claws repeatedly without changing moves, the boss reads it. Returns true when it's time to react; afterwards it must wait slot_ seconds before reading again */
  function portrait(A, ledger = READ_CFG.ledger, slot_ = READ_CFG.slot_) { const b = A.b; b.readCount = A.t - (b.readTime || -9) < 1.5 ? (b.readCount || 0) + 1 : 1; b.readTime = A.t; if (b.readCount < ledger || A.t < (b.readCooldown || 0)) return false; b.readCount = 0; b.readCooldown = A.t + slot_; return true; }
  const READ_CFG = { ledger: 3, slot_: 9, lake: .45 };      // so: how many hits in a row get read; slot_: how long before reading again; ho: a freshly raised guard only blocks and doesn't counter yet, so a stray claw isn't punished unfairly
  const clearShadows = A => { A.shadow_ = []; A.b.hide = 0; };

  function rooster2(A) { A.m.y = -4.2; Object.assign(A.b, { x: 0, y: 6, z: 14, a: 0, aimLow: 0, vx: 0, vy: 0, vz: 0, hide: 0, spd: 0, jerk: 0, hoop: 1, attack_: 0, footT: 0 }); A.shadow_ = []; }
  function isHit(A, dmg, o) {
    const b = A.b, m = A.m; if (o.snow) return dmg;
    if (b.st === "test_" && !b.rage) {
      if (o.kind_ === "bell" || o.k === "counterHit2") { b.rage = true; A.tally.test_ = (A.tally.test_ || 0) + 1; A.score += 800; A.addRage(10); b.poise += 55; emitFx(A, "breakGuard"); A.set("dazed", 1.6); return dmg * 1.6; }
      emitFx(A, "block2", { d: o.k }); if (o.k === "lotusPower" || o.k === "reflect_" || b.t < b.lake) return false; b.rage = true; b.t = 0; b.st = "counterStrike"; b.fired = false; b.make = null; A.emit("foe", "counterStrike"); return false;
    }
    if (b.hide) return false; if (b.st === "resting" && o.swipe && portrait(A)) { b.rage = false; A.set("test_"); b.lake = READ_CFG.lake; emitFx(A, "block2", { d: "portrait" }); return dmg * .5; }      // gets read when clawed repeatedly: raise guard at once
    b.jerk = .16; const l = hyp(b.x - m.x, b.y - m.y) || 1, upgrade_ = o.upgrade_, v = upgrade_ ? 9 : 2.6;
    if (FLINCHES[b.st]) { b.vx = (b.x - m.x) / l * v; b.vy = (b.y - m.y) / l * v; }
    if (b.st === "stun" && A.mode === "strike_") {      // while stunned: heavy hits launch it, light hits keep it airborne, a dive slams it into the water
      if (o.k === "slam" || o.k === "takeOff") { if (b.z > .4) { b.vz = -34; b.backdrop = true; } } else if (upgrade_ && b.z < .7) { b.vz = 13; b.vx *= .25; b.vy *= .25; emitFx(A, "toss2"); } else if (b.z > .3) { b.vz = Math.max(b.vz, 4.6); b.vx *= .4; b.vy *= .4; }
    }
    return dmg;
  }
  function countered(A) { const b = A.b, m = A.m, l = hyp(b.x - m.x, b.y - m.y) || 1; for (const h of A.h) if (h.by) h.L = 0; if (A.shadow_.length) { b.x = m.x + dir(m.a)[0] * 2.4; b.y = m.y + dir(m.a)[1] * 2.4; hold2(b); } clearShadows(A); b.make = null; b.z = Math.min(b.z, .5); if (b.st !== "stun") A.set("dazed", 1.15); b.vx = (b.x - m.x) / l * 12; b.vy = (b.y - m.y) / l * 12; }

  function hooks(A, dt) {
    const b = A.b, m = A.m, N = beat2(A), dx = m.x - b.x, dy = m.y - b.y, D = hyp(dx, dy) || .01, to = ang(dx, dy), [tx, rat3] = [dx / D, dy / D]; b.t += dt; b.jerk -= dt; b.footT -= dt; b.poise = Math.max(0, b.poise - dt * 2); const u = b.t, f = A.focus; let walk = 0;
    if (b.st !== "clone_" && b.st !== "counterStrike" && b.hide) clearShadows(A); if ((b.st === "stun" || b.st === "dazed") && u < .06) for (const h of A.h) if (h.by && !h.on) h.L = 0;      // while stunned, slashes not yet landed vanish
    const charge = (v, x, y) => { b.x += x * v * dt; b.y += y * v * dt; walk = v; };
    if (b.st === "enter") { const w = clamp((A.time_ - 1.05) / .5); b.z = 14 * (1 - w * w); if (w >= 1 && !b.fired) { b.fired = true; emitFx(A, "aimLow"); } b.a = b.aimLow = 0; return; }
    if (b.st === "resting") {      // circle the cat, keeping a comfortable distance
      b.a = turn(b.a, to, 9 * dt); if ((b.attack_ -= dt) <= 0) { b.attack_ = .7 + A.rnd() * .9; b.hoop = A.rnd() < .5 ? 1 : -1; } const far_ = 5.6, k = clamp((D - far_) / 2, -1, 1), v = D > 9 ? 9 : 5.2; charge(v, tx * k - rat3 * b.hoop * .8, rat3 * k + tx * b.hoop * .8);
      if (u > b.T) A.set(A.pick([["shatter", 4], ["knife", D > 5 ? 3 : 1.4], ["tumble2", 2.4], ["test_", b.phase > 1 ? 2 : 0], ["clone_", b.phase > 1 ? 2.6 : 0], ["moon2", b.phase === 3 ? 3.2 : 0]]));
    } else if (b.st === "gam" || b.st === "stun" || b.st === "dazed" || b.st === "tired") {
      if (b.st === "gam") { b.a = turn(b.a, to, 6 * dt); b.vx = b.vy = 0; } else if (b.st === "stun" && b.z > .3 && A.mode === "strike_" && (b.hangUp = (b.hangUp || 0) + dt) < 3.2) b.t -= dt * .7; if (b.st === "tired") b.a = turn(b.a, to, 2 * dt); if (b.t > b.T && b.z < .2) A.set("resting", (b.st === "tired" ? .5 : .3) * A.L.resting);
    } else if (b.st === "shatter") {
      const n = Math.min(4, 1 + b.phase), T = (b.repeatable ? .46 : .78) * N;
      if (!b.n) {      // aim then dash straight in
        b.k = u / T; if (!b.make) { b.make = routeOf(A, b.x, b.y, b.a, 10, 1, T, 0, { vertMap: true }); emitFx(A, "aim"); }
        if (!b.fired) { b.a = turn(b.a, to, (u < T * .8 ? 10 : 0) * dt); const [x, y] = dir(b.a); Object.assign(b.make, { x: b.x, y: b.y, a: b.a, r: clamp(D + 1, 5, 17) }); if (u < T * .5) charge(2, -x, -y); if (u >= T) { b.fired = true; b.len = Math.min(17, Math.max(3, D - 1.5)); b.make.L = 0; emitFx(A, "dash2"); } }
        else { const [x, y] = dir(b.a), v = 34; charge(v, x, y); b.len -= v * dt; if (b.len <= 0 || (D < 2.4 && x * dx + y * dy > 0)) { b.make = null; if (D > 6.5) A.set("tired", .85); else { b.missCost = Math.abs(x * dy - y * dx) > 1.7;      /* the cat has dodged out of the dash path: the first slash slows, enough to dodge again or counter */  b.n = 1; b.t = 0; b.fired = false; } } }
      } else {      // slash by slash, the last one heavier with a longer telegraph
        const isEnding = b.n === n, T1 = (isEnding && b.phase > 1 ? .64 : b.n === 1 ? b.missCost ? .56 : .34 : .47) * N; b.k = u / T1; if (!b.make) { b.make = fan(A, T1, isEnding ? 4.4 : 3.7, isEnding ? 1.25 : 1.0, isEnding ? 16 : 11); b.upgrade_ = isEnding; }
        if (u < T1) { if (u < T1 * .7) b.a = turn(b.a, to, 9 * dt); const [x, y] = dir(b.a); if (D > 1.9) charge(isEnding ? 5 : 7.5, x, y); Object.assign(b.make, { x: b.x, y: b.y, a: b.a }); }
        else if (!b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .13; emitFx(A, "swing", { n: b.n, upgrade_: isEnding }); } else if (u > T1 + (isEnding ? .3 : .17)) { b.make = null; b.fired = false; b.t = 0; if (++b.n > n) { A.set("tired", 1.25); } }
      }
    } else if (b.st === "knife") {
      const T = .55 * N, dot = b.phase > 2 ? 2 : 1, shine = b.phase > 1 ? 5 : 3; b.k = u / T; b.a = turn(b.a, to, 8 * dt); if (u < .3 && !b.n && D < 9) charge(13 * (1 - u / .3), -tx, -rat3);
      if (u > T && b.n < dot) { b.n++; b.t = .12; for (let i = 0; i < shine; i++) throwAttack(A, b.a + (i - (shine - 1) / 2) * .30, 14 + b.phase); emitFx(A, "throwAttack"); } if (b.n >= dot && u > .75) A.set("resting", .8 * A.L.resting);
    } else if (b.st === "tumble2") {
      const T0 = .42 * N, T = .95 * N; b.k = u / T0; if (u < T0) b.a = turn(b.a, to, 9 * dt); else { if (!b.make) { b.make = A.warn(m.x, m.y, 3.1, T, 17, "tumble2", b.phase > 1 ? 10 : 0); b.x0 = b.x; b.y0 = b.y; emitFx(A, "jump"); }
        const w = clamp((u - T0) / T); if (w < .6) { const k = 1 - Math.exp(-dt * 7), r = hyp(m.x, m.y), s = r > ARENA_R - 1.5 ? (ARENA_R - 1.5) / r : 1; b.make.x += (m.x * s - b.make.x) * k; b.make.y += (m.y * s - b.make.y) * k; } const e = w * w * (3 - 2 * w); b.x = lerp(b.x0, b.make.x, e); b.y = lerp(b.y0, b.make.y, e); b.z = 6.2 * 4 * w * (1 - w); b.a = turn(b.a, ang(b.make.x - b.x, b.make.y - b.y), 8 * dt);
        if (w >= 1) { b.z = 0; b.vz = 0; b.make = null; emitFx(A, "backdrop"); if (b.phase > 2 && !b.n) { b.n = 1; b.t = T0 * .55; } else A.set("tired", 1.05); } }
    } else if (b.st === "test_") { b.k = u / 1.7; b.a = turn(b.a, to, 12 * dt); if (!b.fired) { b.fired = true; emitFx(A, "test_"); } if (D > 4.5) charge(2.4, tx, rat3); if (u > 1.7) { A.set("shatter"); b.repeatable = true; return; } }
    else if (b.st === "counterStrike") {      // clawed into the guard: vanish and reappear behind the cat
      const T = .55 * N, w = .22; b.k = (u - w) / T; if (u < w) { if (!b.hide) { b.hide = 1; emitFx(A, "morph"); } } else {
        if (b.hide) { const [x, y] = dir(m.a); b.x = m.x - x * 2.7; b.y = m.y - y * 2.7; hold2(b); b.a = b.aimLow = ang(m.x - b.x, m.y - b.y); b.hide = 0; emitFx(A, "appear"); b.make = fan(A, T, 4.4, 1.2, 16); b.upgrade_ = true; } if (u < w + T) { if (u < w + T * .6) { b.a = turn(b.a, to, 5 * dt); b.make.a = b.a; } } else if (!b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .13; emitFx(A, "swing", { n: 1, upgrade_: true }); } if (u > w + T + .3) { b.make = null; A.set("tired", 1.2); } }
    } else if (b.st === "clone_") {      // four shadows surround and dash past in turn; the last one is real
      const n = 4, T = .95 * N, spacing_ = .52 * N;
      if (!A.shadow_.length) { b.hide = 1; b.z = 0; emitFx(A, "morph"); const a0 = A.rnd() * TAU, r = hyp(m.x, m.y), s = r > 12 ? 12 / r : 1; for (let i = 0; i < n; i++) { const a = a0 + (i * 2.4), x = m.x * s + Math.cos(a) * 7.6, y = m.y * s + Math.sin(a) * 7.6, B = { x, y, a: ang(m.x - x, m.y - y), t: 0, T: T + i * spacing_, tangled: i === n - 1, x0: x, y0: y }; B.h = routeOf(A, x, y, B.a, 15.5, 1, B.T, 12, { delay_: i * spacing_ }); A.shadow_.push(B); } emitFx(A, "shadow_"); }
      let animal = 0; for (const B of A.shadow_) { B.t += dt; if (B.t < B.T - .24) { B.a = turn(B.a, ang(m.x - B.x, m.y - B.y), 7 * dt); B.h.a = B.a; } else if (B.t > B.T) { const w = clamp((B.t - B.T) / .2), [x, y] = dir(B.a); B.x = B.x0 + x * 15.5 * w; B.y = B.y0 + y * 15.5 * w; if (!B.rage) { B.rage = true; emitFx(A, "slashHit", { x: B.x0, y: B.y0, z: CHARCOAL, a: B.a, r: 15.5 }); } B.rush = B.t > B.T + .2; } if (!B.rush) animal++; if (B.tangled) { b.x = B.x; b.y = B.y; b.a = b.aimLow = B.a; hold2(b); } }
      if (!animal) { clearShadows(A); A.set("tired", 1.35); emitFx(A, "appear"); }
    } else if (b.st === "moon2") {      // rise into the blood moon, three volleys of long slashes across the pond
      const T = 1.0 * N, T1 = 1.05 * N, spacing_ = .95 * N, dot = 3; b.k = u / T; const k = 1 - Math.exp(-dt * 4); b.x += (0 - b.x) * k; b.y += (5 - b.y) * k; b.z += (6 - b.z) * k; b.a = turn(b.a, to, 5 * dt); if (!b.fired) { b.fired = true; b.rootNode = A.rnd() * Math.PI; for (const p of A.p) if (p.k === "knife" && !p.reflect_) p.L = 0; emitFx(A, "moon2"); }
      if (b.n < dot && u > T + b.n * spacing_) { const a = b.rootNode + b.n * 1.05, [x, y] = dir(a); if (b.n < 2) for (let i = -2; i <= 2; i++) { const cx = m.x - y * i * 5.4, cy = m.y + x * i * 5.4; routeOf(A, cx - x * 26, cy - y * 26, a, 52, 1.05, T1, 14, { overreach: true }); } else for (let i = 0; i < 4; i++) { const e = a + i * Math.PI / 4, [p, q] = dir(e); routeOf(A, m.x - p * 26, m.y - q * 26, e, 52, .95, T1 * 1.15, 14, { overreach: true }); } b.n++; emitFx(A, "drawCmd", { n: b.n }); }
      if (u > T + (dot - 1) * spacing_ + T1 * 1.15 + .35) { b.vz = -14; A.set("tired", 1.9); }
    }
    if (!["shatter", "tumble2", "counterStrike"].includes(b.st)) b.make = null; if (b.st !== "shatter") b.repeatable = false; if (b.st !== "test_") b.lake = 0; if (b.st !== "stun") b.hangUp = 0;      /* hangUp: keeping it airborne only extends the stun for a while */
    if (FREE_STATES[b.st]) {      // gravity, knockback momentum
      if (b.z > 0 || b.vz > 0) { b.vz -= (b.st === "stun" && b.vz > -20 ? 17 : G) * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; if (b.backdrop) { b.backdrop = false; b.vz = 5.5; emitFx(A, "slamDown"); } else { if (b.vz < -5) emitFx(A, "puppet"); b.vz = 0; } } } const q = Math.exp(-dt * (b.z > .2 ? 1.2 : 6)); b.vx *= q; b.vy *= q; b.x += b.vx * dt; b.y += b.vy * dt;
    } else { b.vx = b.vy = 0; if (b.st !== "moon2") b.vz = 0; }
    b.spd = walk; b.aimLow = b.a; b.wf += walk * dt; hold2(b);
  }

  /* ---- moon blades: fly straight; jump over or claw back. When returned, Moonshade may volley it again, each rally faster and more painful */
  function throwAttack(A, a, v) { const b = A.b, [x, y] = dir(a); A.p.push({ id: ++A.id, k: "knife", x: b.x + x * 1.2, y: b.y + y * 1.2, z: 1.05, vx: x * v, vy: y * v, vz: 0, a, t: 0, L: 2.8, past: 0, dmg: 11 }); }
  function mesh(A, p, bd) {
    const b = A.b, m = A.m; p.t += bd;
    if (p.reflect_) {
      const v = 25 + 4 * p.past, z = b.z + CHARCOAL, l = hyp(b.x - p.x, b.y - p.y, z - p.z) || 1; if (b.hide) { p.L = 0; return; } p.x += (b.x - p.x) / l * v * bd; p.y += (b.y - p.y) / l * v * bd; p.z += (z - p.z) / l * v * bd; p.a = ang(b.x - p.x, b.y - p.y);
      if (l < 1.5) {
        const hangUp = A.p.some(q => q !== p && q.k === "knife" && q.past > 0 && !q.FROM0), parryOdds = [.92, .82, .66, .45][p.past] || 0;
        if ((b.st === "resting" || b.st === "knife") && !hangUp && p.past < 4 && hyp(m.x - b.x, m.y - b.y) > 3 && (b.footT <= 0 || p.past) && A.rnd() < parryOdds) { p.reflect_ = p.bind_ = p.contact = false; p.past++; p.t = 0; p.L = 3; p.dmg = 11 + 3 * p.past; const d = hyp(m.x - p.x, m.y - p.y) || 1, w = 15 + 4.5 * p.past; p.vx = (m.x - p.x) / d * w; p.vy = (m.y - p.y) / d * w; p.z = 1.05; b.a = ang(m.x - b.x, m.y - b.y); b.waveT = .3; if (b.st === "resting") b.t = Math.min(b.t, b.T - .9); emitFx(A, "returnShot", { past: p.past }); }
        else { p.L = 0; b.footT = .35; const q = p.past; A.tally.returnShot = Math.max(A.tally.returnShot || 0, q); if (q > 1) { A.score += 600 * q; A.momentum_("counterHit2"); emitFx(A, "winCounter", { past: q }); } A.hurtBoss(30 * (1 + .45 * q), 13 + 14 * q, p.x, p.y, p.z, { upgrade_: true, k: "reflect_", lotusPower: 6 }); }
      } return;
    }
    if (p.past && !p.bind_) { const l = hyp(m.x - p.x, m.y - p.y) || 1, v = hyp(p.vx, p.vy), k = 2.4 * bd; if (p.vx * (m.x - p.x) + p.vy * (m.y - p.y) < 0) p.bind_ = true;      /* once past the cat, keep going straight without circling back */  p.vx += ((m.x - p.x) / l * v - p.vx) * k; p.vy += ((m.y - p.y) / l * v - p.vy) * k; }
    p.x += p.vx * bd; p.y += p.vy * bd; p.a = ang(p.vx, p.vy); if (hyp(p.x, p.y) > ARENA_R + 8) p.L = 0;
    if (hyp(m.x - p.x, m.y - p.y) < .95 && Math.abs(m.z + .6 - p.z) < 1.0 && !p.contact) { if (A.isParrying) { p.reflect_ = true; p.t = 0; return "reflect_"; } p.contact = true; if (A.hurtCat(p.dmg, p.x - p.vx, p.y - p.vy, "knife")) p.L = 0; }
  }
  const api = { rooster2, hooks, isHit, countered, mesh, fan, routeOf, portrait, READ_CFG, CHARCOAL };
  if (typeof module !== "undefined") module.exports = api; else root.HMoonshade = api;
})(typeof self !== "undefined" ? self : this);
