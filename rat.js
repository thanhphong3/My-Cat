/* The Rat (Tý) chapter: rules for its three stages, the player is the Rat (characters.js). Doesn't touch the screen, can be tested with node.
   manh  Gathering words  : twelve scraps of Heaven's register fall across the underground city, the Cat Official's wooden hand reaches down to snatch them. It holds the last scrap: lure it into slamming so the hand gets stuck, then gnaw.
   quan  Cat Official   : a red-lacquered, gilded wooden cat, hollow inside, that lives on the offerings of rats. When it opens its belly to eat, call the whole pack to dive in.
   so    Heaven's Register    : the gnawed book comes alive to reclaim its words. It even writes lies: where it says death is where life is.
   spirits.js calls this function with its kit and merges the result into the DS table. moi: runs at the start of each step; khoi: when the fight is set up; dongBo: fixes health after each hit. */
(function (root) {
  const TAU = Math.PI * 2, hyp = Math.hypot;
  const lam = ({ clamp, lerp, wrap, dir, ang, turn, giu, di, nghi, met, ke, ban, dam, tam, duong, quat, RA, vong4 }) => {
    const ho = A => /^(met|loang|choang)$/.test(A.b.st);

    /* ================================================================ Stage 1: gathering words */
    // [scrap type, health, hitbox radius, angle]: giay floats on water, hom is stored in a lacquer chest that must be gnawed open, bay circles in the air, chan is held in the wooden hand
    const BAY = [["giay", 26, 6, .3], ["giay", 26, 9, 1.9], ["hom", 130, 11, 5.6], ["bay", 26, 8, 3.4], ["giay", 26, 14, 4.4], ["hom", 130, 13, 2.6], ["bay", 26, 12, .9], ["giay", 26, 16, 3.1], ["giay", 26, 15, 5.1], ["hom", 130, 15.5, 1.2], ["bay", 26, 14, 5.9], ["chan", 180, 0, 0]];
    const manh = {
      ten: "Mười hai mảnh sổ", hp: BAY.reduce((s, b) => s + b[1], 0), ben: 1e6, than: 0, R: 8, co: 1, tay: true, hang: true, vai: "chuot", nghe: true, dem: BAY.length, than0: { x: 0, y: 0, z: 0 },
      khoi(A) { const k = A.b.max / this.hp; A.b.y = 0; A.b.z = 22; A.manh = BAY.map(([kieu, hp, R, a], i) => ({ i, kieu, hp: hp * k, max: hp * k, x: 0, y: 0, z: 0, tx: Math.sin(a) * R, ty: -Math.cos(a) * R, vx: 0, vy: 0, a: i * 1.7, r: kieu === "hom" ? .95 : .6, rung: 0, het: false })); A.fo = { x: 0, y: 0, z: 1, s: null }; },
      parts(A) { const P = []; for (const s of A.manh) if (!s.het && (s.kieu !== "chan" || ho(A))) P.push({ x: s.x, y: s.y, z: s.z + .5, r: s.kieu === "chan" ? 1.5 : s.r, m: s.kieu === "chan" ? 1.3 : 1, k: s.kieu, i: s.i }); return P; },
      focus: A => A.fo,
      moi(A, dt) {
        const m = A.m, b = A.b, F = A.fo; let g = null, gd = 1e9, con = 0;
        for (const s of A.manh) {
          s.rung = Math.max(0, s.rung - dt); if (s.het && A.tap && (s.cho = (s.cho || 0) + dt) > 3) { s.het = false; s.cho = 0; s.hp = s.max; } /* Practice room: a picked-up scrap falls again after a while */ if (s.het) continue; con++; if (s.kieu === "chan") { s.x = b.x; s.y = b.y; s.z = b.z; if (!ho(A)) continue; }
          else if (A.mode !== "vao") { const q = Math.exp(-dt * 1.6); s.vx *= q; s.vy *= q; s.x += s.vx * dt; s.y += s.vy * dt; s.a += (s.kieu === "hom" ? 0 : .3) * dt; if (s.kieu === "bay") { const r = hyp(s.x, s.y) || 1; s.x += -s.y / r * 2.2 * dt; s.y += s.x / r * 2.2 * dt; s.z = 1.5 + .7 * Math.sin(A.t * 1.3 + s.i); } else { s.x += .25 * Math.sin(A.t * .5 + s.i * 2) * dt; s.y += .25 * Math.cos(A.t * .43 + s.i) * dt; s.z = 0; } giu(s, RA - 1.6); }
          const d = hyp(s.x - m.x, s.y - m.y) - (F.s === s ? 3 : 0) - (s.kieu === "chan" ? 4 : 0); if (d < gd) { gd = d; g = s; }
        }
        if (!g && con) { g = { x: b.x, y: b.y, z: 0 }; } if (g) { F.s = g; const k = 1 - Math.exp(-dt * 5); F.x += (g.x - F.x) * k; F.y += (g.y - F.y) * k; F.z += (g.z + .5 - F.z) * k; }
      },
      trung(A, dmg, o, x, y) {
        if (o.k === "phandon") return false; let s = null, bd = 6; for (const q of A.manh) { if (q.het || (q.kieu === "chan" && !ho(A))) continue; const d = hyp(q.x - x, q.y - y) - (q.kieu === "chan" ? 1 : 0); if (d < bd) { bd = d; s = q; } } if (!s) return false;
        s.hp -= dmg * A.heSo; s.rung = .22; if (s.kieu === "bay" || s.kieu === "giay") { const l = hyp(s.x - A.m.x, s.y - A.m.y) || 1; s.vx += (s.x - A.m.x) / l * 2.5; s.vy += (s.y - A.m.y) / l * 2.5; }
        if (s.hp <= 0) { s.hp = 0; s.het = true; A.score += 600; A.m.sen = Math.min(100, A.m.sen + 14); const n = A.manh.filter(q => q.het).length; ke(A, "nhat", { x: s.x, y: s.y, z: s.z + .5, n, i: s.i, kieu: s.kieu }); } return dmg;
      },
      dongBo(A) { A.b.hp = A.manh.reduce((s, q) => s + q.hp, 0); },
      biPhan(A) { A.set("loang", 2.6); ke(A, "taymac"); return true; },
      vao(A) { const b = A.b, w = clamp((A.mt - .55) / 1.1), e = 1 - (1 - w) ** 3; for (const s of A.manh) if (s.kieu !== "chan") { s.x = s.tx * e; s.y = s.ty * e; s.z = 5 * vong4(w) + (s.kieu === "bay" ? 1.5 * w : 0); s.a += .1; } b.z = lerp(22, 10.5, clamp((A.mt - 1.7) / 1.1) ** .6); if (A.mt > .55 && !b.n) { b.n = 1; ke(A, "vai"); } if (A.mt > 1.9 && !b.fired) { b.fired = true; ke(A, "tayxuong"); } },
      chon: (A, D, p) => [["dap", 4], ["vet", p > 1 ? 2.6 : 1.4], ["denroi", p > 1 ? 2.4 : 1.2], ["chup", p > 1 ? 2.6 : 0]],
      don: {
        nghi(A, dt, c) { const b = A.b, m = A.m, k = 1 - Math.exp(-dt * 1.7); b.x += (m.x * .8 - b.x) * k; b.y += (m.y * .8 + 1.5 - b.y) * k; b.z += (10.5 - b.z) * (1 - Math.exp(-dt * 5)); b.a = turn(b.a, 0, dt); },
        dap(A, dt, c) {      // one slam; on a miss the hand sticks in the mud, that's when the scrap it holds can be gnawed
          const b = A.b, m = A.m, T = (b.n ? .85 : 1.1) * c.N; b.k = c.u / T; if (!b.mk) { b.mk = dam(A, m.x, m.y, 2.9, T, 16, "dam", b.n + 1 >= b.pha ? 8 : 0, 4.2); ke(A, "ngam"); } const w = clamp(c.u / T); if (w < .7) { const k = 1 - Math.exp(-dt * 7), g = giu({ x: m.x + m.vx * .12, y: m.y + m.vy * .12 }, RA - 2); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; }
          const k2 = 1 - Math.exp(-dt * 12); b.x += (b.mk.x - b.x) * k2; b.y += (b.mk.y - b.y) * k2; b.z = w < .82 ? b.z + (12 - b.z) * k2 : 12 * (1 - (w - .82) / .18) ** 1.5; if (w >= 1) { b.x = b.mk.x; b.y = b.mk.y; b.z = 0; b.mk = null; ke(A, "tayxuong2"); this.xo(A, b.x, b.y, 5, 9); if (++b.n < b.pha) { b.t = 0; } else { met(A, b.pha === 1 ? 2.6 : 2.3); ke(A, "taymac"); } }
        },
        xo(A, x, y, R, v) { for (const s of A.manh) if (!s.het && s.kieu !== "chan" && s.kieu !== "hom") { const d = hyp(s.x - x, s.y - y) || .1; if (d < R) { s.vx += (s.x - x) / d * v * (1 - d / R); s.vy += (s.y - y) / d * v * (1 - d / R); } } },
        vet(A, dt, c) {      // sets the hand down on one side of the pond then sweeps across where the rat stands
          const b = A.b, m = A.m, T = 1.15 * c.N, v = 30; b.k = c.u / T; if (!b.mk) { b.vong = b.vong > 0 ? -1 : 1; b.go = A.rnd() * .8 - .4 + (b.vong > 0 ? Math.PI / 2 : -Math.PI / 2); b.mk = duong(A, 0, 0, b.go, 40, 2.1, T, 0, { ma: true }); b.trungM = false; ke(A, "ngam"); }
          const [x, y] = dir(b.go); if (c.u < T) { if (c.u < T * .7) { const d = m.x * y - m.y * x, X = m.x - x * 0, Y = m.y - y * 0, s = X * x + Y * y; b.x0 = X - x * (s + 19); b.y0 = Y - y * (s + 19); } const k = 1 - Math.exp(-dt * 9); b.x += (b.x0 - b.x) * k; b.y += (b.y0 - b.y) * k; b.z += ((c.u > T * .6 ? 0 : 6) - b.z) * k; Object.assign(b.mk, { x: b.x0, y: b.y0, a: b.go, r: 38 }); return; }
          if (!b.fired) { b.fired = true; b.mk.L = 0; b.x = b.x0; b.y = b.y0; b.z = 0; ke(A, "quettay"); } di(b, b.go, v * dt); this.xo(A, b.x, b.y, 3, 2.5); if (!b.trungM && hyp(m.x - b.x, m.y - b.y) < 2.5 && m.z < 2 && A.hurtCat(16, b.x - x, b.y - y, "vuot")) { b.trungM = true; if (b.st !== "vet") return; } if ((c.u - T) * v > 36) { b.mk = null; nghi(A, 1.0); }
        },
        denroi(A, dt, c) { const b = A.b, n = 5 + 3 * b.pha; b.k = clamp(c.u / .5); b.z += (13 - b.z) * 4 * dt; if (c.u < .35) b.rung = 1; if (c.u > .45 + b.n * .15 && b.n < n) { const [x, y] = b.n % 3 ? tam(A, 7) : [A.m.x + A.m.vx * .4, A.m.y + A.m.vy * .4]; dam(A, x, y, 1.75, 1.15 * c.N, 12, "denroi", 0, 3); b.n++; } if (c.u > .45 + n * .15 + .9) nghi(A, .7); },
        chup(A, dt, c) {      // three or four quick small grabs, the last one gets the hand stuck
          const b = A.b, m = A.m, n = 2 + b.pha, T = (b.n ? .52 : .9) * c.N; b.k = c.u / T; if (!b.mk) { const g = giu({ x: m.x + m.vx * .22, y: m.y + m.vy * .22 }, RA - 2); b.mk = dam(A, g.x, g.y, 2.1, T, 13, "dam", 0, 4.2); ke(A, "ngam"); } const w = clamp(c.u / T), k2 = 1 - Math.exp(-dt * 14); b.x += (b.mk.x - b.x) * k2; b.y += (b.mk.y - b.y) * k2; b.z = w < .6 ? b.z + (4.6 - b.z) * k2 : 4.6 * (1 - (w - .6) / .4); if (w >= 1) { b.z = 0; b.mk = null; ke(A, "tayxuong2"); this.xo(A, b.x, b.y, 3.6, 6); if (++b.n < n) b.t = 0; else { met(A, 2.1); ke(A, "taymac"); } }
        },
      }
    };

    /* ================================================================ Stage 2: the Cat Official */
    const quan = {
      ten: "Quan Mèo", hp: 4300, dau: { de: 1, thuong: .7 }, than: 2.3, day: 2.6, R: 9, co: 2, hang: true, vai: "chuot", nghe: true, than0: { x: 0, y: 8, z: 14 },
      parts(A) { const b = A.b, [x, y] = dir(b.a), an = b.st === "an" && b.fired, P = [{ x: b.x, y: b.y, z: b.z + 1.9, r: 2.1, m: b.st === "choang" ? 1.6 : ho(A) ? 1.35 : 1, k: "than" }]; if (an || b.st === "choang" || b.st === "loang") P.push({ x: b.x + x * 1.9, y: b.y + y * 1.9, z: b.z + 1.3, r: .95, m: 1.7, k: "bung" }); return P; },
      trung(A, dmg, o) { const b = A.b; if (b.st === "an" && b.fired && o.loai === "chuong") { b.the += 55; A.dem.nghen = (A.dem.nghen || 0) + 1; A.score += 800; ke(A, "dayruot"); A.set("loang", 2.8); return dmg * 1.9; } return dmg; },
      vao(A) { const b = A.b, w = clamp((A.mt - .5) / 1.3); b.y = lerp(25, 7, w); b.z = 0; b.a = 0; b.wf = A.mt * 2; if (A.mt > .5 + .43 * (b.n + 1) && b.n < 3) { b.n++; ke(A, "buocgo"); } if (A.mt > 2.0 && !b.fired) { b.fired = true; ke(A, "meogo"); } },
      chon: (A, D, p) => [["tat", D < 8.5 ? 3.6 : .6], ["vo", 3], ["kieu", D > 8 ? 3 : 1.6], ["trong", p > 1 ? 2.2 : 1], ["an", D < 14 ? 2.6 : 1.4], ["phao", p > 1 ? 2.8 : 0]],
      don: {
        nghi(A, dt, c) { const b = A.b; b.z = 0; b.nh = ((b.nh || 0) + dt / .46); if (b.nh >= 1) { b.nh -= 1; if (c.D > 6) ke(A, "buocgo"); } b.a = turn(b.a, c.to, 2.6 * dt); if (c.D > 5.5) { b.toc = 1; di(b, b.a, (b.nh < .55 ? 7.4 : .4) * dt); } },      // moves in jerks like a puppet
        tat(A, dt, c) {      // side slap; from phase 2 adds a backhand
          const b = A.b, T = (b.n ? .5 : .82) * c.N; b.k = c.u / T; if (!b.mk) { b.s = b.n ? -b.s : A.rnd() < .5 ? 1 : -1; b.mk = quat(A, T, 7.0, 1.25, 17, { src: "quet", cao: 1.7 }); ke(A, "ngam"); } if (c.u < T * .74) { b.a = turn(b.a, c.to, 4.2 * dt); if (c.D > 5) di(b, b.a, 6 * dt); } Object.assign(b.mk, { x: b.x, y: b.y, a: b.a });
          if (c.u >= T && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .16; ke(A, "tat", { s: b.s }); } if (c.u > T + .34) { b.mk = null; if (++b.n < Math.min(b.pha + (b.pha > 2 ? 0 : 0), 3)) { b.t = 0; b.fired = false; } else met(A, .95); }
        },
        vo(A, dt, c) {      // crouches then pounces, the heavy wooden body lands raising a ring of water
          const b = A.b, m = A.m, T0 = (b.n ? .3 : .5) * c.N, T = .84 * c.N; b.k = c.u / T0; if (c.u < T0) { b.a = turn(b.a, c.to, 6 * dt); b.z = 0; return; } if (!b.mk) { b.x0 = b.x; b.y0 = b.y; b.mk = dam(A, m.x, m.y, 3.5, T, 19, "dam", 11); ke(A, "vogo"); } const w = clamp((c.u - T0) / T); if (w < .5) { const k = 1 - Math.exp(-dt * 6), g = giu({ x: m.x, y: m.y }, 18); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; }
          b.x = lerp(b.x0, b.mk.x, w); b.y = lerp(b.y0, b.mk.y, w); b.z = 5.2 * vong4(w); if (w < .8) b.a = turn(b.a, c.to, 4 * dt); if (w >= 1) { b.z = 0; b.mk = null; ke(A, "dapgo"); if (++b.n < (b.pha > 1 ? 2 : 1)) b.t = 0; else met(A, 1.25); }
        },
        kieu(A, dt, c) {      // climbs onto the procession palanquin, wooden wheels rumbling across the pond
          const b = A.b, m = A.m, T = (b.n ? .7 : 1.05) * c.N, v = 25; b.k = c.u / T; if (!b.fired) { if (!b.mk) { b.mk = duong(A, b.x, b.y, b.a, 24, 2.3, T, 0, { ma: true }); ke(A, "kieu0"); } if (c.u < T * .76) b.ha = b.a = turn(b.a, c.to, 7 * dt); di(b, b.ha, -2.2 * dt); giu(b, RA - 2); Object.assign(b.mk, { x: b.x, y: b.y, a: b.ha, r: clamp(c.D + 8, 13, 26) }); if (c.u >= T) { b.fired = true; b.len = b.mk.r; b.mk.L = 0; b.trungM = false; ke(A, "kieu"); } return; }
          b.toc = 2; di(b, b.ha, v * dt); b.len -= v * dt; if (!b.trungM && hyp(m.x - b.x, m.y - b.y) < 2.7 && m.z < 3 && A.hurtCat(18, b.x - Math.sin(b.ha), b.y + Math.cos(b.ha), "lao")) { b.trungM = true; if (b.st !== "kieu") return; } if (b.len <= 0 || hyp(b.x, b.y) > RA - 2.2) { b.mk = null; ke(A, "dapgo"); if (++b.n < b.pha) { b.t = 0; b.fired = false; } else met(A, 1.8); }
        },
        trong(A, dt, c) {      // drums on its belly: each beat a ring of water, the last one rapid-fire
          const b = A.b, T = .7 * c.N, n = 3 + b.pha; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 2 * dt); const luc = i => T + i * .62 * c.N - (i === n - 1 ? .24 * c.N : 0); if (b.n < n && c.u > luc(b.n)) { A.wave(b.x, b.y, 12, 17); ke(A, "trong", { n: b.n, cuoi: b.n === n - 1 }); b.n++; } if (c.u > luc(n - 1) + .7) met(A, .9);
        },
        an(A, dt, c) {      // opens its belly and sucks in all offerings. Throw the whole pack in and it gets a bellyful; leave it and it spits out joss money
          const b = A.b, m = A.m, T = .85 * c.N, S = 3.0; b.k = clamp(c.u / T); if (!b.mk && !b.fired) { b.mk = A.h[A.h.push({ id: ++A.id, k: "vung", x: b.x, y: b.y, r: 3.2, t: 0, T, by: true }) - 1]; ke(A, "an0"); } if (c.u < T) { b.a = turn(b.a, c.to, 3.6 * dt); return; } if (!b.fired) { b.fired = true; if (b.mk) b.mk.L = 0; b.mk = null; ke(A, "an"); }
          b.a = turn(b.a, c.to, .8 * dt); if (c.u < T + S) { const F = (c.D < 13 ? 5.2 : 2) * clamp((c.u - T) * 2); if (m.st !== "ne" && m.z < 3) { m.x -= c.tx * F * dt; m.y -= c.ty * F * dt; } if (c.D < 3.3 && m.z < 2.4 && A.hurtCat(20, b.x, b.y, "nuot")) { if (b.st === "an") nghi(A, .6); return; } return; }
          if (b.n < 2 + b.pha) { if (c.u > T + S + b.n * .34) { const k = b.n % 2, q = 9 + 2 * b.pha; for (let i = 0; i < q; i++) ban(A, "dong", b.x, b.y, 1.0, b.a + (i + k * .5) * TAU / q, 11, { r: .45, L: 2.6, dmg: 10 }); b.n++; ke(A, "phun"); } return; } if (c.u > T + S + b.n * .34 + .5) nghi(A, .8);
        },
        phao(A, dt, c) {      // two or three wedding firecracker strings wriggle after the rat
          const b = A.b, m = A.m, T = .6 * c.N, n = 13; b.k = clamp(c.u / T); b.a = turn(b.a, c.to, 2.4 * dt); if (!b.day) { b.day = Array.from({ length: b.pha }, (_, i) => ({ x: b.x, y: b.y, a: c.to + (i - (b.pha - 1) / 2) * 1.3 })); ke(A, "phao0"); } if (b.n < n && c.u > T + b.n * .13) { for (const d of b.day) { d.a = turn(d.a, ang(m.x - d.x, m.y - d.y), .55); d.x += Math.sin(d.a) * 1.75; d.y -= Math.cos(d.a) * 1.75; if (hyp(d.x, d.y) < RA) dam(A, d.x, d.y, 1.35, .62 * c.N, 11, "phao", 0, 2.4); } b.n++; } if (c.u > T + n * .13 + .5) { b.day = null; nghi(A, .6); }
        },
      }, xoa(A) { A.b.day = null; }
    };

    /* ================================================================ Stage 3: Heaven's Register */
    const so = {
      ten: "Sổ Trời", hp: 4400, dau: { de: 1, thuong: 1.1 }, than: .2, R: 7.4, co: 1, bay: 2.3, hang: true, vai: "chuot", nghe: true, than0: { x: 0, y: 6, z: 12 },
      parts(A) { const b = A.b; return [{ x: b.x, y: b.y, z: b.z + .2, r: 1.55, m: b.st === "choang" ? 1.6 : ho(A) ? 1.45 : 1, k: "than" }]; },
      vao(A) { const b = A.b, w = clamp((A.mt - .4) / 1.7), e = 1 - (1 - w) ** 2; b.x = 6 * Math.sin(e * 5) * (1 - e); b.y = lerp(12, 7, e); b.z = lerp(-3, 2.6, e); b.a = (1 - e) * 9; if (A.mt > 2.0 && !b.fired) { b.fired = true; ke(A, "mosach"); } },
      chon: (A, D, p) => [["trang", 3], ["an", 3], ["muc", 2.8], ["gap", D < 9 ? 3 : 1], ["doi", p > 1 ? 3.6 : .9], ["loctrang", p === 3 && !A.h.some(h => h.k === "loc") ? 3 : 0]],
      don: {
        nghi(A, dt, c) { const b = A.b; if (c.u < dt * 1.5) { b.th = Math.atan2(b.y, b.x); b.vong = A.rnd() < .5 ? 1 : -1; } b.th += b.vong * .55 * dt; const R = 7.5 + 2 * Math.sin(A.t * .9), k = 1 - Math.exp(-dt * 1.8); b.x += (Math.cos(b.th) * R - b.x) * k; b.y += (Math.sin(b.th) * R - b.y) * k; b.z += (2.3 + .4 * Math.sin(A.t * 1.9) - b.z) * 3 * dt; b.ha = b.a = turn(b.a, c.to, 4 * dt); },
        trang(A, dt, c) {      // fans out layers of knife-sharp paper pages, can be bitten back
          const b = A.b, T = .75 * c.N, n = 2 + b.pha; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 5 * dt); b.z += (1.7 - b.z) * 4 * dt; if (c.u > T + b.n * .5 * c.N && b.n < n) { const q = 5 + (b.n % 2) + (b.pha > 2 ? 2 : 0); for (let i = 0; i < q; i++) ban(A, "trang", b.x, b.y, 1.05, b.a + (i - (q - 1) / 2) * .24, 14, { r: .5, L: 2.4, dmg: 10 }); b.n++; ke(A, "trang"); } if (c.u > T + n * .5 * c.N + .3) nghi(A, .8);
        },
        an(A, dt, c) {      // folds into a seal and stamps the pond
          const b = A.b, m = A.m, T = (b.n ? .78 : 1.1) * c.N; b.k = c.u / T; if (!b.mk) { b.mk = dam(A, m.x, m.y, 3.3, T, 18, "dam", b.n + 1 >= b.pha ? 11 : 0, 4.2); ke(A, "ngam"); } const w = clamp(c.u / T), k2 = 1 - Math.exp(-dt * 10); if (w < .72) { const k = 1 - Math.exp(-dt * 7), g = giu({ x: m.x, y: m.y }, RA - 2); b.mk.x += (g.x - b.mk.x) * k; b.mk.y += (g.y - b.mk.y) * k; } b.x += (b.mk.x - b.x) * k2; b.y += (b.mk.y - b.y) * k2; b.z = w < .8 ? b.z + (7.5 - b.z) * k2 : lerp(7.5, .7, ((w - .8) / .2) ** 1.6);
          if (w >= 1) { b.x = b.mk.x; b.y = b.mk.y; b.z = .7; b.mk = null; ke(A, "dongan"); if (++b.n < b.pha) b.t = 0; else met(A, 1.8); }
        },
        muc(A, dt, c) {      // writes long ink strokes across the pond, each passing through where the rat is
          const b = A.b, m = A.m, n = 3 + 2 * b.pha, T = .55 * c.N; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 3 * dt); b.z += (3.4 - b.z) * 3 * dt; if (c.u > T + b.n * .34 && b.n < n) { const a = b.goc === undefined ? (b.goc = A.rnd() * TAU) : (b.goc += 1.25 + A.rnd() * .7), [x, y] = dir(a), o = b.n % 3 === 2 ? 2.6 * (A.rnd() - .5) * 2 : 0; duong(A, m.x + m.vx * .3 - x * 17 - y * o, m.y + m.vy * .3 - y * 17 + x * o, a, 34, .8, 1.0 * c.N, 13, { src: "muc" }); b.n++; ke(A, "muc"); } if (c.u > T + n * .34 + .9) nghi(A, .6);
        },
        gap(A, dt, c) {      // spreads both covers wide then slams them shut
          const b = A.b, T = (b.n ? .6 : .88) * c.N; b.k = c.u / T; if (!b.mk) { b.mk = quat(A, T, 6.4, .95, 18, { src: "vuot", cao: 2.6 }); ke(A, "ngam"); } b.z += (1.2 - b.z) * 6 * dt; if (c.u < T * .76) { b.ha = b.a = turn(b.a, c.to, 5 * dt); if (c.D > 3.6) di(b, b.a, 11 * dt); } Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u >= T && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + .15; ke(A, "gap"); } if (c.u > T + .3) { b.mk = null; if (++b.n < (b.pha > 1 ? 2 : 1)) { b.t = 0; b.fired = false; } else met(A, 1.35); }
        },
        doi(A, dt, c) {      // the lie: the book circles a red ring saying standing there means death. In truth the whole pond is the deadly part; phase 3 has two rings, the little rats only run into the true one
          const b = A.b, m = A.m, T = 2.5 * c.N; b.k = c.u / T; b.ha = b.a = turn(b.a, c.to, 3 * dt); b.x += (0 - b.x) * 2 * dt; b.y += (0 - b.y) * 2 * dt; b.z += (4.6 - b.z) * 3 * dt; if (!b.vong2) { const n = b.pha > 2 ? 2 : 1, a0 = A.rnd() * TAU; b.vong2 = Array.from({ length: n }, (_, i) => { const g = giu(n > 1 ? { x: m.x * .3 + Math.cos(a0 + i * Math.PI) * 7, y: m.y * .3 + Math.sin(a0 + i * Math.PI) * 7 } : { x: m.x * .4 + Math.cos(a0) * 6.5, y: m.y * .4 + Math.sin(a0) * 6.5 }, 15), h = { id: ++A.id, k: "kin", x: g.x, y: g.y, r: 3.3, t: 0, T, that: i === 0, by: true }; A.h.push(h); return h; }); ke(A, "doi", { vong: b.vong2 }); }
          if (c.u >= T && !b.fired) { b.fired = true; const g = b.vong2.find(h => h.that), trong = hyp(m.x - g.x, m.y - g.y) < g.r + .3; ke(A, "doino", { x: g.x, y: g.y, r: g.r, trong }); for (const h of b.vong2) h.L = h.t + .5; if (trong) { A.score += 700; A.themNo(14); A.dem.that = (A.dem.that || 0) + 1; met(A, 2.0); return; } A.hurtCat(22, b.x, b.y, "doi"); if (b.st !== "doi") return; } if (c.u > T + .6) nghi(A, .6);
        },
        loctrang(A, dt, c) { const b = A.b; b.k = clamp(c.u / .8); b.ha = b.a = b.a + 9 * dt * clamp(c.u * 2) * clamp(3 - c.u * 2); b.z += (3 - b.z) * 3 * dt; if (c.u > .7 && !b.fired) { b.fired = true; for (const s of [1, -1]) { const g = giu({ x: b.x + s * 4, y: b.y }, 17); A.h.push({ id: ++A.id, k: "loc", kieu: "trang", x: g.x, y: g.y, r: 1.5, vx: 0, vy: 0, t: 0, T: .9, L: 8.5, dmg: 12 }); } ke(A, "loctrang"); } if (c.u > 1.5) nghi(A, .5); },
      }, xoa(A) { A.b.vong2 = null; }
    };
    return { manh, quan, so };
  };
  if (typeof module !== "undefined") module.exports = lam; else root.HChuot = lam;
})(typeof self !== "undefined" ? self : this);
