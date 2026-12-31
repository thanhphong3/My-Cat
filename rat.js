/* The Rat (Tý) chapter: rules for its three stages, the player is the Rat (characters.js). Doesn't touch the screen, can be tested with node.
   shard  Gathering words  : twelve scraps of Heaven's register fall across the underground city, the Cat Official's wooden hand reaches down to snatch them. It holds the last scrap: lure it into slamming so the hand gets stuck, then gnaw.
   pants  Cat Official   : a red-lacquered, gilded wooden cat, hollow inside, that lives on the offerings of rats. When it opens its belly to eat, call the whole pack to dive in.
   so    Heaven's Register    : the gnawed book comes alive to reclaim its words. It even writes lies: where it says death is where life is.
   spirits.js calls this function with its kit and merges the result into the DS table. fresh: runs at the start of each step; startFight: when the fight is set up; sync: fixes health after each hit. */
(function (root) {
  const TAU = Math.PI * 2, hyp = Math.hypot;
  const assemble2 = ({ clamp, lerp, wrap, dir, ang, turn, hold2, walk, resting, tired, emitFx, fire, bash, plane_, routeOf, fan, ARENA_R, hoop4 }) => {
    const lake = A => /^(tired|dazed|stun)$/.test(A.b.st);

    /* ================================================================ Stage 1: gathering words */
    // [scrap type, health, hitbox radius, angle]: paper floats on water, crate is stored in a lacquer chest that must be gnawed open, bay circles in the air, block2 is held in the wooden hand
    const FLIGHTS = [["paper", 26, 6, .3], ["paper", 26, 9, 1.9], ["crate", 130, 11, 5.6], ["soar", 26, 8, 3.4], ["paper", 26, 14, 4.4], ["crate", 130, 13, 2.6], ["soar", 26, 12, .9], ["paper", 26, 16, 3.1], ["paper", 26, 15, 5.1], ["crate", 130, 15.5, 1.2], ["soar", 26, 14, 5.9], ["block2", 180, 0, 0]];
    const shard = {
      name_: "Mười hai mảnh sổ", hp: FLIGHTS.reduce((s, b) => s + b[1], 0), sideSign: 1e6, torso: 0, R: 8, co: 1, arm: true, row: true, role_: "rat2", onSound: true, tally: FLIGHTS.length, torso0: { x: 0, y: 0, z: 0 },
      startFight(A) { const k = A.b.max / this.hp; A.b.y = 0; A.b.z = 22; A.shard = FLIGHTS.map(([style_, hp, R, a], i) => ({ i, style_, hp: hp * k, max: hp * k, x: 0, y: 0, z: 0, tx: Math.sin(a) * R, rat3: -Math.cos(a) * R, vx: 0, vy: 0, a: i * 1.7, r: style_ === "crate" ? .95 : .6, shake2: 0, expire: false })); A.fo = { x: 0, y: 0, z: 1, s: null }; },
      parts(A) { const P = []; for (const s of A.shard) if (!s.expire && (s.style_ !== "block2" || lake(A))) P.push({ x: s.x, y: s.y, z: s.z + .5, r: s.style_ === "block2" ? 1.5 : s.r, m: s.style_ === "block2" ? 1.3 : 1, k: s.style_, i: s.i }); return P; },
      focus: A => A.fo,
      fresh(A, dt) {
        const m = A.m, b = A.b, F = A.fo; let g = null, period = 1e9, animal = 0;
        for (const s of A.shard) {
          s.shake2 = Math.max(0, s.shake2 - dt); if (s.expire && A.tap && (s.slot_ = (s.slot_ || 0) + dt) > 3) { s.expire = false; s.slot_ = 0; s.hp = s.max; } /* Practice room: a picked-up scrap falls again after a while */ if (s.expire) continue; animal++; if (s.style_ === "block2") { s.x = b.x; s.y = b.y; s.z = b.z; if (!lake(A)) continue; }
          else if (A.mode !== "enter") { const q = Math.exp(-dt * 1.6); s.vx *= q; s.vy *= q; s.x += s.vx * dt; s.y += s.vy * dt; s.a += (s.style_ === "crate" ? 0 : .3) * dt; if (s.style_ === "soar") { const r = hyp(s.x, s.y) || 1; s.x += -s.y / r * 2.2 * dt; s.y += s.x / r * 2.2 * dt; s.z = 1.5 + .7 * Math.sin(A.t * 1.3 + s.i); } else { s.x += .25 * Math.sin(A.t * .5 + s.i * 2) * dt; s.y += .25 * Math.cos(A.t * .43 + s.i) * dt; s.z = 0; } hold2(s, ARENA_R - 1.6); }
          const d = hyp(s.x - m.x, s.y - m.y) - (F.s === s ? 3 : 0) - (s.style_ === "block2" ? 4 : 0); if (d < period) { period = d; g = s; }
        }
        if (!g && animal) { g = { x: b.x, y: b.y, z: 0 }; } if (g) { F.s = g; const k = 1 - Math.exp(-dt * 5); F.x += (g.x - F.x) * k; F.y += (g.y - F.y) * k; F.z += (g.z + .5 - F.z) * k; }
      },
      isHit(A, dmg, o, x, y) {
        if (o.k === "counterHit2") return false; let s = null, bd = 6; for (const q of A.shard) { if (q.expire || (q.style_ === "block2" && !lake(A))) continue; const d = hyp(q.x - x, q.y - y) - (q.style_ === "block2" ? 1 : 0); if (d < bd) { bd = d; s = q; } } if (!s) return false;
        s.hp -= dmg * A.dmgMul; s.shake2 = .22; if (s.style_ === "soar" || s.style_ === "paper") { const l = hyp(s.x - A.m.x, s.y - A.m.y) || 1; s.vx += (s.x - A.m.x) / l * 2.5; s.vy += (s.y - A.m.y) / l * 2.5; }
        if (s.hp <= 0) { s.hp = 0; s.expire = true; A.score += 600; A.m.lotusPower = Math.min(100, A.m.lotusPower + 14); const n = A.shard.filter(q => q.expire).length; emitFx(A, "pickUp", { x: s.x, y: s.y, z: s.z + .5, n, i: s.i, style_: s.style_ }); } return dmg;
      },
      sync(A) { A.b.hp = A.shard.reduce((s, q) => s + q.hp, 0); },
      countered(A) { A.set("dazed", 2.6); emitFx(A, "handStuck"); return true; },
      enter(A) { const b = A.b, w = clamp((A.time_ - .55) / 1.1), e = 1 - (1 - w) ** 3; for (const s of A.shard) if (s.style_ !== "block2") { s.x = s.tx * e; s.y = s.rat3 * e; s.z = 5 * hoop4(w) + (s.style_ === "soar" ? 1.5 * w : 0); s.a += .1; } b.z = lerp(22, 10.5, clamp((A.time_ - 1.7) / 1.1) ** .6); if (A.time_ > .55 && !b.n) { b.n = 1; emitFx(A, "role_"); } if (A.time_ > 1.9 && !b.fired) { b.fired = true; emitFx(A, "handsDown"); } },
      choose: (A, D, p) => [["stomp", 4], ["streak2", p > 1 ? 2.6 : 1.4], ["lanternFall", p > 1 ? 2.4 : 1.2], ["swoop", p > 1 ? 2.6 : 0]],
      attack_: {
        resting(A, dt, c) { const b = A.b, m = A.m, k = 1 - Math.exp(-dt * 1.7); b.x += (m.x * .8 - b.x) * k; b.y += (m.y * .8 + 1.5 - b.y) * k; b.z += (10.5 - b.z) * (1 - Math.exp(-dt * 5)); b.a = turn(b.a, 0, dt); },
        stomp(A, dt, c) {      // one slam; on a miss the hand sticks in the mud, that's when the scrap it holds can be gnawed
          const b = A.b, m = A.m, T = (b.n ? .85 : 1.1) * c.N; b.k = c.u / T; if (!b.make) { b.make = bash(A, m.x, m.y, 2.9, T, 16, "bash", b.n + 1 >= b.phase ? 8 : 0, 4.2); emitFx(A, "aim"); } const w = clamp(c.u / T); if (w < .7) { const k = 1 - Math.exp(-dt * 7), g = hold2({ x: m.x + m.vx * .12, y: m.y + m.vy * .12 }, ARENA_R - 2); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; }
          const k2 = 1 - Math.exp(-dt * 12); b.x += (b.make.x - b.x) * k2; b.y += (b.make.y - b.y) * k2; b.z = w < .82 ? b.z + (12 - b.z) * k2 : 12 * (1 - (w - .82) / .18) ** 1.5; if (w >= 1) { b.x = b.make.x; b.y = b.make.y; b.z = 0; b.make = null; emitFx(A, "handsDown2"); this.sway(A, b.x, b.y, 5, 9); if (++b.n < b.phase) { b.t = 0; } else { tired(A, b.phase === 1 ? 2.6 : 2.3); emitFx(A, "handStuck"); } }
        },
        sway(A, x, y, R, v) { for (const s of A.shard) if (!s.expire && s.style_ !== "block2" && s.style_ !== "crate") { const d = hyp(s.x - x, s.y - y) || .1; if (d < R) { s.vx += (s.x - x) / d * v * (1 - d / R); s.vy += (s.y - y) / d * v * (1 - d / R); } } },
        streak2(A, dt, c) {      // sets the hand down on one side of the pond then sweeps across where the rat stands
          const b = A.b, m = A.m, T = 1.15 * c.N, v = 30; b.k = c.u / T; if (!b.make) { b.hoop = b.hoop > 0 ? -1 : 1; b.go = A.rnd() * .8 - .4 + (b.hoop > 0 ? Math.PI / 2 : -Math.PI / 2); b.make = routeOf(A, 0, 0, b.go, 40, 2.1, T, 0, { vertMap: true }); b.hitCat = false; emitFx(A, "aim"); }
          const [x, y] = dir(b.go); if (c.u < T) { if (c.u < T * .7) { const d = m.x * y - m.y * x, X = m.x - x * 0, Y = m.y - y * 0, s = X * x + Y * y; b.x0 = X - x * (s + 19); b.y0 = Y - y * (s + 19); } const k = 1 - Math.exp(-dt * 9); b.x += (b.x0 - b.x) * k; b.y += (b.y0 - b.y) * k; b.z += ((c.u > T * .6 ? 0 : 6) - b.z) * k; Object.assign(b.make, { x: b.x0, y: b.y0, a: b.go, r: 38 }); return; }
          if (!b.fired) { b.fired = true; b.make.L = 0; b.x = b.x0; b.y = b.y0; b.z = 0; emitFx(A, "handSweep"); } walk(b, b.go, v * dt); this.sway(A, b.x, b.y, 3, 2.5); if (!b.hitCat && hyp(m.x - b.x, m.y - b.y) < 2.5 && m.z < 2 && A.hurtCat(16, b.x - x, b.y - y, "swipe")) { b.hitCat = true; if (b.st !== "streak2") return; } if ((c.u - T) * v > 36) { b.make = null; resting(A, 1.0); }
        },
        lanternFall(A, dt, c) { const b = A.b, n = 5 + 3 * b.phase; b.k = clamp(c.u / .5); b.z += (13 - b.z) * 4 * dt; if (c.u < .35) b.shake2 = 1; if (c.u > .45 + b.n * .15 && b.n < n) { const [x, y] = b.n % 3 ? plane_(A, 7) : [A.m.x + A.m.vx * .4, A.m.y + A.m.vy * .4]; bash(A, x, y, 1.75, 1.15 * c.N, 12, "lanternFall", 0, 3); b.n++; } if (c.u > .45 + n * .15 + .9) resting(A, .7); },
        swoop(A, dt, c) {      // three or four quick small grabs, the last one gets the hand stuck
          const b = A.b, m = A.m, n = 2 + b.phase, T = (b.n ? .52 : .9) * c.N; b.k = c.u / T; if (!b.make) { const g = hold2({ x: m.x + m.vx * .22, y: m.y + m.vy * .22 }, ARENA_R - 2); b.make = bash(A, g.x, g.y, 2.1, T, 13, "bash", 0, 4.2); emitFx(A, "aim"); } const w = clamp(c.u / T), k2 = 1 - Math.exp(-dt * 14); b.x += (b.make.x - b.x) * k2; b.y += (b.make.y - b.y) * k2; b.z = w < .6 ? b.z + (4.6 - b.z) * k2 : 4.6 * (1 - (w - .6) / .4); if (w >= 1) { b.z = 0; b.make = null; emitFx(A, "handsDown2"); this.sway(A, b.x, b.y, 3.6, 6); if (++b.n < n) b.t = 0; else { tired(A, 2.1); emitFx(A, "handStuck"); } }
        },
      }
    };

    /* ================================================================ Stage 2: the Cat Official */
    const pants = {
      name_: "Quan Mèo", hp: 4300, rooster2: { goat2: 1, regular: .7 }, torso: 2.3, thread: 2.6, R: 9, co: 2, row: true, role_: "rat2", onSound: true, torso0: { x: 0, y: 8, z: 14 },
      parts(A) { const b = A.b, [x, y] = dir(b.a), hide = b.st === "hide" && b.fired, P = [{ x: b.x, y: b.y, z: b.z + 1.9, r: 2.1, m: b.st === "stun" ? 1.6 : lake(A) ? 1.35 : 1, k: "torso" }]; if (hide || b.st === "stun" || b.st === "dazed") P.push({ x: b.x + x * 1.9, y: b.y + y * 1.9, z: b.z + 1.3, r: .95, m: 1.7, k: "flare" }); return P; },
      isHit(A, dmg, o) { const b = A.b; if (b.st === "hide" && b.fired && o.kind_ === "bell") { b.poise += 55; A.tally.choked = (A.tally.choked || 0) + 1; A.score += 800; emitFx(A, "fullBelly"); A.set("dazed", 2.8); return dmg * 1.9; } return dmg; },
      enter(A) { const b = A.b, w = clamp((A.time_ - .5) / 1.3); b.y = lerp(25, 7, w); b.z = 0; b.a = 0; b.wf = A.time_ * 2; if (A.time_ > .5 + .43 * (b.n + 1) && b.n < 3) { b.n++; emitFx(A, "woodStep"); } if (A.time_ > 2.0 && !b.fired) { b.fired = true; emitFx(A, "woodCat"); } },
      choose: (A, D, p) => [["hideAll2", D < 8.5 ? 3.6 : .6], ["shatter", 3], ["style_", D > 8 ? 3 : 1.6], ["indoors", p > 1 ? 2.2 : 1], ["hide", D < 14 ? 2.6 : 1.4], ["firework", p > 1 ? 2.8 : 0]],
      attack_: {
        resting(A, dt, c) { const b = A.b; b.z = 0; b.beat = ((b.beat || 0) + dt / .46); if (b.beat >= 1) { b.beat -= 1; if (c.D > 6) emitFx(A, "woodStep"); } b.a = turn(b.a, c.to, 2.6 * dt); if (c.D > 5.5) { b.speed_ = 1; walk(b, b.a, (b.beat < .55 ? 7.4 : .4) * dt); } },      // moves in jerks like a puppet
        hideAll2(A, dt, c) {      // side slap; from phase 2 adds a backhand
          const b = A.b, T = (b.n ? .5 : .82) * c.N; b.k = c.u / T; if (!b.make) { b.s = b.n ? -b.s : A.rnd() < .5 ? 1 : -1; b.make = fan(A, T, 7.0, 1.25, 17, { src: "sweep", high_: 1.7 }); emitFx(A, "aim"); } if (c.u < T * .74) { b.a = turn(b.a, c.to, 4.2 * dt); if (c.D > 5) walk(b, b.a, 6 * dt); } Object.assign(b.make, { x: b.x, y: b.y, a: b.a });
          if (c.u >= T && !b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .16; emitFx(A, "hideAll2", { s: b.s }); } if (c.u > T + .34) { b.make = null; if (++b.n < Math.min(b.phase + (b.phase > 2 ? 0 : 0), 3)) { b.t = 0; b.fired = false; } else tired(A, .95); }
        },
        shatter(A, dt, c) {      // crouches then pounces, the heavy wooden body lands raising a ring of water
          const b = A.b, m = A.m, T0 = (b.n ? .3 : .5) * c.N, T = .84 * c.N; b.k = c.u / T0; if (c.u < T0) { b.a = turn(b.a, c.to, 6 * dt); b.z = 0; return; } if (!b.make) { b.x0 = b.x; b.y0 = b.y; b.make = bash(A, m.x, m.y, 3.5, T, 19, "bash", 11); emitFx(A, "woodBreak"); } const w = clamp((c.u - T0) / T); if (w < .5) { const k = 1 - Math.exp(-dt * 6), g = hold2({ x: m.x, y: m.y }, 18); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; }
          b.x = lerp(b.x0, b.make.x, w); b.y = lerp(b.y0, b.make.y, w); b.z = 5.2 * hoop4(w); if (w < .8) b.a = turn(b.a, c.to, 4 * dt); if (w >= 1) { b.z = 0; b.make = null; emitFx(A, "woodStomp"); if (++b.n < (b.phase > 1 ? 2 : 1)) b.t = 0; else tired(A, 1.25); }
        },
        style_(A, dt, c) {      // climbs onto the procession palanquin, wooden wheels rumbling across the pond
          const b = A.b, m = A.m, T = (b.n ? .7 : 1.05) * c.N, v = 25; b.k = c.u / T; if (!b.fired) { if (!b.make) { b.make = routeOf(A, b.x, b.y, b.a, 24, 2.3, T, 0, { vertMap: true }); emitFx(A, "style_0"); } if (c.u < T * .76) b.aimLow = b.a = turn(b.a, c.to, 7 * dt); walk(b, b.aimLow, -2.2 * dt); hold2(b, ARENA_R - 2); Object.assign(b.make, { x: b.x, y: b.y, a: b.aimLow, r: clamp(c.D + 8, 13, 26) }); if (c.u >= T) { b.fired = true; b.len = b.make.r; b.make.L = 0; b.hitCat = false; emitFx(A, "style_"); } return; }
          b.speed_ = 2; walk(b, b.aimLow, v * dt); b.len -= v * dt; if (!b.hitCat && hyp(m.x - b.x, m.y - b.y) < 2.7 && m.z < 3 && A.hurtCat(18, b.x - Math.sin(b.aimLow), b.y + Math.cos(b.aimLow), "charge")) { b.hitCat = true; if (b.st !== "style_") return; } if (b.len <= 0 || hyp(b.x, b.y) > ARENA_R - 2.2) { b.make = null; emitFx(A, "woodStomp"); if (++b.n < b.phase) { b.t = 0; b.fired = false; } else tired(A, 1.8); }
        },
        indoors(A, dt, c) {      // drums on its belly: each beat a ring of water, the last one rapid-fire
          const b = A.b, T = .7 * c.N, n = 3 + b.phase; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 2 * dt); const force_ = i => T + i * .62 * c.N - (i === n - 1 ? .24 * c.N : 0); if (b.n < n && c.u > force_(b.n)) { A.wave(b.x, b.y, 12, 17); emitFx(A, "indoors", { n: b.n, isEnding: b.n === n - 1 }); b.n++; } if (c.u > force_(n - 1) + .7) tired(A, .9);
        },
        hide(A, dt, c) {      // opens its belly and sucks in all offerings. Throw the whole pack in and it gets a bellyful; leave it and it spits out joss money
          const b = A.b, m = A.m, T = .85 * c.N, S = 3.0; b.k = clamp(c.u / T); if (!b.make && !b.fired) { b.make = A.h[A.h.push({ id: ++A.id, k: "swing", x: b.x, y: b.y, r: 3.2, t: 0, T, by: true }) - 1]; emitFx(A, "hide0"); } if (c.u < T) { b.a = turn(b.a, c.to, 3.6 * dt); return; } if (!b.fired) { b.fired = true; if (b.make) b.make.L = 0; b.make = null; emitFx(A, "hide"); }
          b.a = turn(b.a, c.to, .8 * dt); if (c.u < T + S) { const F = (c.D < 13 ? 5.2 : 2) * clamp((c.u - T) * 2); if (m.st !== "dodge" && m.z < 3) { m.x -= c.tx * F * dt; m.y -= c.rat3 * F * dt; } if (c.D < 3.3 && m.z < 2.4 && A.hurtCat(20, b.x, b.y, "swallow")) { if (b.st === "hide") resting(A, .6); return; } return; }
          if (b.n < 2 + b.phase) { if (c.u > T + S + b.n * .34) { const k = b.n % 2, q = 9 + 2 * b.phase; for (let i = 0; i < q; i++) fire(A, "halt_", b.x, b.y, 1.0, b.a + (i + k * .5) * TAU / q, 11, { r: .45, L: 2.6, dmg: 10 }); b.n++; emitFx(A, "spit"); } return; } if (c.u > T + S + b.n * .34 + .5) resting(A, .8);
        },
        firework(A, dt, c) {      // two or three wedding firecracker strings wriggle after the rat
          const b = A.b, m = A.m, T = .6 * c.N, n = 13; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 2.4 * dt); if (!b.thread) { b.thread = Array.from({ length: b.phase }, (_, i) => ({ x: b.x, y: b.y, a: c.to + (i - (b.phase - 1) / 2) * 1.3 })); emitFx(A, "firework0"); } if (b.n < n && c.u > T + b.n * .13) { for (const d of b.thread) { d.a = turn(d.a, ang(m.x - d.x, m.y - d.y), .55); d.x += Math.sin(d.a) * 1.75; d.y -= Math.cos(d.a) * 1.75; if (hyp(d.x, d.y) < ARENA_R) bash(A, d.x, d.y, 1.35, .62 * c.N, 11, "firework", 0, 2.4); } b.n++; } if (c.u > T + n * .13 + .5) { b.thread = null; resting(A, .6); }
        },
      }, clear_(A) { A.b.thread = null; }
    };

    /* ================================================================ Stage 3: Heaven's Register */
    const ledger = {
      name_: "Sổ Trời", hp: 4400, rooster2: { goat2: 1, regular: 1.1 }, torso: .2, R: 7.4, co: 1, soar: 2.3, row: true, role_: "rat2", onSound: true, torso0: { x: 0, y: 6, z: 12 },
      parts(A) { const b = A.b; return [{ x: b.x, y: b.y, z: b.z + .2, r: 1.55, m: b.st === "stun" ? 1.6 : lake(A) ? 1.45 : 1, k: "torso" }]; },
      enter(A) { const b = A.b, w = clamp((A.time_ - .4) / 1.7), e = 1 - (1 - w) ** 2; b.x = 6 * Math.sin(e * 5) * (1 - e); b.y = lerp(12, 7, e); b.z = lerp(-3, 2.6, e); b.a = (1 - e) * 9; if (A.time_ > 2.0 && !b.fired) { b.fired = true; emitFx(A, "flawlessOpen"); } },
      choose: (A, D, p) => [["moonPin", 3], ["hide", 3], ["difficulty", 2.8], ["gap", D < 9 ? 3 : 1], ["dual2", p > 1 ? 3.6 : .9], ["pageWhirl", p === 3 && !A.h.some(h => h.k === "whirl") ? 3 : 0]],
      attack_: {
        resting(A, dt, c) { const b = A.b; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.hoop = A.rnd() < .5 ? 1 : -1; } b.th += b.hoop * .55 * dt; const R = 7.5 + 2 * Math.sin(A.t * .9), k = 1 - Math.exp(-dt * 1.8); b.x += (Math.cos(b.th) * R - b.x) * k; b.y += (Math.sin(b.th) * R - b.y) * k; b.z += (2.3 + .4 * Math.sin(A.t * 1.9) - b.z) * 3 * dt; b.aimLow = b.a = turn(b.a, c.to, 4 * dt); },
        moonPin(A, dt, c) {      // fans out layers of knife-sharp paper pages, can be bitten back
          const b = A.b, T = .75 * c.N, n = 2 + b.phase; b.k = clamp(c.u / T); b.aimLow = b.a = turn(b.a, c.to, 5 * dt); b.z += (1.7 - b.z) * 4 * dt; if (c.u > T + b.n * .5 * c.N && b.n < n) { const q = 5 + (b.n % 2) + (b.phase > 2 ? 2 : 0); for (let i = 0; i < q; i++) fire(A, "moonPin", b.x, b.y, 1.05, b.a + (i - (q - 1) / 2) * .24, 14, { r: .5, L: 2.4, dmg: 10 }); b.n++; emitFx(A, "moonPin"); } if (c.u > T + n * .5 * c.N + .3) resting(A, .8);
        },
        hide(A, dt, c) {      // folds into a seal and stamps the pond
          const b = A.b, m = A.m, T = (b.n ? .78 : 1.1) * c.N; b.k = c.u / T; if (!b.make) { b.make = bash(A, m.x, m.y, 3.3, T, 18, "bash", b.n + 1 >= b.phase ? 11 : 0, 4.2); emitFx(A, "aim"); } const w = clamp(c.u / T), k2 = 1 - Math.exp(-dt * 10); if (w < .72) { const k = 1 - Math.exp(-dt * 7), g = hold2({ x: m.x, y: m.y }, ARENA_R - 2); b.make.x += (g.x - b.make.x) * k; b.make.y += (g.y - b.make.y) * k; } b.x += (b.make.x - b.x) * k2; b.y += (b.make.y - b.y) * k2; b.z = w < .8 ? b.z + (7.5 - b.z) * k2 : lerp(7.5, .7, ((w - .8) / .2) ** 1.6);
          if (w >= 1) { b.x = b.make.x; b.y = b.make.y; b.z = .7; b.make = null; emitFx(A, "sameCase"); if (++b.n < b.phase) b.t = 0; else tired(A, 1.8); }
        },
        difficulty(A, dt, c) {      // writes long ink strokes across the pond, each passing through where the rat is
          const b = A.b, m = A.m, n = 3 + 2 * b.phase, T = .55 * c.N; b.k = clamp(c.u / T); b.aimLow = b.a = turn(b.a, c.to, 3 * dt); b.z += (3.4 - b.z) * 3 * dt; if (c.u > T + b.n * .34 && b.n < n) { const a = b.rootNode === undefined ? (b.rootNode = A.rnd() * TAU) : (b.rootNode += 1.25 + A.rnd() * .7), [x, y] = dir(a), o = b.n % 3 === 2 ? 2.6 * (A.rnd() - .5) * 2 : 0; routeOf(A, m.x + m.vx * .3 - x * 17 - y * o, m.y + m.vy * .3 - y * 17 + x * o, a, 34, .8, 1.0 * c.N, 13, { src: "difficulty" }); b.n++; emitFx(A, "difficulty"); } if (c.u > T + n * .34 + .9) resting(A, .6);
        },
        gap(A, dt, c) {      // spreads both covers wide then slams them shut
          const b = A.b, T = (b.n ? .6 : .88) * c.N; b.k = c.u / T; if (!b.make) { b.make = fan(A, T, 6.4, .95, 18, { src: "swipe", high_: 2.6 }); emitFx(A, "aim"); } b.z += (1.2 - b.z) * 6 * dt; if (c.u < T * .76) { b.aimLow = b.a = turn(b.a, c.to, 5 * dt); if (c.D > 3.6) walk(b, b.a, 11 * dt); } Object.assign(b.make, { x: b.x, y: b.y, a: b.a }); if (c.u >= T && !b.fired) { b.fired = true; b.make.on = true; b.make.L = b.make.t + .15; emitFx(A, "gap"); } if (c.u > T + .3) { b.make = null; if (++b.n < (b.phase > 1 ? 2 : 1)) { b.t = 0; b.fired = false; } else tired(A, 1.35); }
        },
        dual2(A, dt, c) {      // the lie: the book circles a red ring saying standing there means death. In truth the whole pond is the deadly part; phase 3 has two rings, the little rats only run into the true one
          const b = A.b, m = A.m, T = 2.5 * c.N; b.k = c.u / T; b.aimLow = b.a = turn(b.a, c.to, 3 * dt); b.x += (0 - b.x) * 2 * dt; b.y += (0 - b.y) * 2 * dt; b.z += (4.6 - b.z) * 3 * dt; if (!b.hoop2) { const n = b.phase > 2 ? 2 : 1, a0 = A.rnd() * TAU; b.hoop2 = Array.from({ length: n }, (_, i) => { const g = hold2(n > 1 ? { x: m.x * .3 + Math.cos(a0 + i * Math.PI) * 7, y: m.y * .3 + Math.sin(a0 + i * Math.PI) * 7 } : { x: m.x * .4 + Math.cos(a0) * 6.5, y: m.y * .4 + Math.sin(a0) * 6.5 }, 15), h = { id: ++A.id, k: "sealed", x: g.x, y: g.y, r: 3.3, t: 0, T, tangled: i === 0, by: true }; A.h.push(h); return h; }); emitFx(A, "dual2", { hoop: b.hoop2 }); }
          if (c.u >= T && !b.fired) { b.fired = true; const g = b.hoop2.find(h => h.tangled), indoors = hyp(m.x - g.x, m.y - g.y) < g.r + .3; emitFx(A, "debtClaim", { x: g.x, y: g.y, r: g.r, indoors }); for (const h of b.hoop2) h.L = h.t + .5; if (indoors) { A.score += 700; A.addRage(14); A.tally.tangled = (A.tally.tangled || 0) + 1; tired(A, 2.0); return; } A.hurtCat(22, b.x, b.y, "dual2"); if (b.st !== "dual2") return; } if (c.u > T + .6) resting(A, .6);
        },
        pageWhirl(A, dt, c) { const b = A.b; b.k = clamp(c.u / .8); b.aimLow = b.a = b.a + 9 * dt * clamp(c.u * 2) * clamp(3 - c.u * 2); b.z += (3 - b.z) * 3 * dt; if (c.u > .7 && !b.fired) { b.fired = true; for (const s of [1, -1]) { const g = hold2({ x: b.x + s * 4, y: b.y }, 17); A.h.push({ id: ++A.id, k: "whirl", style_: "moonPin", x: g.x, y: g.y, r: 1.5, vx: 0, vy: 0, t: 0, T: .9, L: 8.5, dmg: 12 }); } emitFx(A, "pageWhirl"); } if (c.u > 1.5) resting(A, .5); },
      }, clear_(A) { A.b.hoop2 = null; }
    };
    return { shard, pants, ledger };
  };
  if (typeof module !== "undefined") module.exports = assemble2; else root.HRat = assemble2;
})(typeof self !== "undefined" ? self : this);
