/* Each zodiac animal's own ultimate: three levels each, every level a completely different scene (composition, camera, finisher).
   Ink Lotus keeps three scenes in ultimates3d.js; the rat keeps levels 1 and 2 in rat3d.js, only level 3 is here.
   Timing comes from the rules (free_roam.js: ULTIMATE): [0, h0) wind-up, [h0, no) attack, no is the finisher, [no, T] aftermath.
   Each scene receives s (see assemble below). Coordinates (fwd, side) follow the direction from standing spot k to opponent f: s.K is around the spot, s.F around the opponent.
   each animal's o (set in zodiac/<id>3d.js): prop drawing functions. */
(function (root) {
  /** names of each animal's three moves, with English versions */
  const NAMES = {
    ox: [["THIẾT NGƯU CÀY ĐẤT", "IRON PLOW"], ["VẠN NGƯU TRẬN", "RING OF THE HERD"], ["THIÊN NGƯU GIÁNG ĐỊA", "OX FROM HEAVEN"]],
    tiger: [["MÃNH HỔ VỒ MỒI", "TIGER POUNCE"], ["NGŨ HỔ VÂY SƠN", "FIVE TIGER SIEGE"], ["SƠN QUÂN NỘ HỐNG", "MOUNTAIN KING'S ROAR"]],
    dragon: [["LONG THỦY TRỤ", "DRAGON JET"], ["CỬU LÔI VÂN TRẬN", "NINE THUNDER CLOUDS"], ["THĂNG LONG PHÁ LÃNG", "RISING DRAGON TIDE"]],
    snake: [["LINH XÀ TIÊN", "SERPENT WHIP"], ["SONG XÀ TRIỀN THÂN", "TWIN COILS"], ["BÁCH XÀ LAO", "HUNDRED SNAKE CAGE"]],
    horse: [["HỎA VÓ XUNG PHONG", "BLAZING CHARGE"], ["NGŨ TINH LIÊN VÓ", "FIVE STAR HOOVES"], ["THIÊN MÃ LƯU TINH", "SKY HORSE METEOR"]],
    goat: [["SONG DƯƠNG HÚC NGUYỆT", "TWIN HORNS"], ["THIÊN LA CHỨC VÕNG", "HEAVEN'S LOOM"], ["NGUYỆT KIỂN HOA KHAI", "MOON COCOON"]],
    monkey: [["NHƯ Ý ĐẠI BỔNG", "GIANT STAFF"], ["KIM CÔ TỎA HỒN", "BINDING HOOPS"], ["THIÊN CUNG BỔNG VŨ", "PALACE OF STAVES"]],
    rooster: [["KÊ MINH PHÁ HIỂU", "DAWN CROW"], ["VẠN VŨ TIỄN", "THOUSAND FEATHERS"], ["HỎA PHƯỢNG TRIỂN SÍ", "PHOENIX WINGS"]],
    dog: [["TAM KHUYỂN TRUY HỒN", "THREE HOUNDS"], ["NGUYỆT HẠ CUỒNG TRU", "MOONLIT HOWL"], ["THIÊN CẨU THỰC NGUYỆT", "HOUND EATS THE MOON"]],
    pig: [["TRƯ CẦU LĂN ĐỊA", "ROLLING BOAR"], ["ĐÀN TRƯ PHÁ TRẬN", "PIGLET STAMPEDE"], ["THẦN TRƯ HỎA LÒ", "KILN GOD"]],
    rat2: [["ĐÀN CHUỘT TRÀN", "RAT FLOOD"], ["THỬ TRIỀU", "RAT WAVE"], ["THỬ VƯƠNG LỐC", "RAT KING CYCLONE"]],
  };

  root.HUltimates = function (G) {
    const { C, uT, mg, catPose, setCam, jolt, quad, burst, splash, ripple, glow, particles, beam, slash, block2, blink_, flash, hoop, aspect_, K, KK, T } = G, { clamp, lerp, dir, ang } = T, { sin, cos, PI, random, abs, min, max, floor, hypot } = Math, TAU = PI * 2;
    const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a, arch = u => sin(PI * clamp(u));
    const WHITE = [1, 1, 1], GOLD2 = [1, .78, .30], EARTH = [.62, .46, .30], FIRE = [1, .46, .14], BLUE = [.55, .88, 1], LIME = [.72, .95, .35], PURPLE_C = [.70, .46, 1], PINK = [1, .50, .72], TIERS = [.82, .88, 1];

    function assemble(dt, A, cut, o) {
      const m = A.m, f = A.focus, u = A.time_, k = A.tc, X = T.ULTIMATE[k.cap], dx = f.x - k.x, dy = f.y - k.y, D = hypot(dx, dy) || 1, fx = dx / D, fy = dy / D, a = ang(fx, fy), big = A.D && A.D.co === 2;
      if (k.r === undefined) k.r = {};
      const s = { dt, A, u, f, k, D, a, fx, fy, o, t: uT.value, R: big ? 2.8 : 1.9, h0: X.h0, rage: X.rage, T: X.T, w1: clamp(u / X.h0), w2: clamp((u - X.h0) / (X.rage - X.h0)), w3: clamp((u - X.rage) / (X.T - X.rage)), after: u - X.rage,
        K: (p, q = 0) => [k.x + fx * p - fy * q, k.y + fy * p + fx * q], F: (p, q = 0) => [f.x + fx * p - fy * q, f.y + fy * p + fx * q], fz: f.z,
        /** exactly once per key */
        once: key => !k.r[key] && (k.r[key] = true),
        /** camera: position [x, y] and height, look-at [x, y] and height */
        cam(key, p, pz, l, lz, fov = 56, roll = 0) { const h = aspect_() < 1 ? 1.3 : 1; cut(key, () => { const x = l[0] + (p[0] - l[0]) * h, y = l[1] + (p[1] - l[1]) * h; setCam(x, y, pz, l[0], l[1], lz, fov, dt, 0); jolt(hypot(x - l[0], y - l[1]), .35); K.roll = roll; }); },
        /** place the player: [x, y], height, heading, pose */
        me(p, z = 0, face = a, pose = {}, st = "walk", more = {}) { catPose({ ...m, x: p[0], y: p[1], z, a: face, st, spd: 0, vz: 0, iv: 0, ...more }, dt, { st, p: pose }); },
        hoa(p, z, color_, n = 1, v = 1) { for (let i = 0; i < n; i++) particles(p[0] + rnd(.5), p[1] + rnd(.5), z + rnd(.3), rnd(2 * v), rnd(2 * v), rnd(2 * v), color_, .2, .5, -3); },
        /** finisher: main color, secondary color, size */
        finale(color_, extras = WHITE, co = 1) { if (!this.once("finale")) return; const z = f.z; quad(2, f.x, f.y, z, .8, 5 * co, .22, WHITE, .8, false, 3); quad(1, f.x, f.y, .3, 1, 11 * co, .6, color_, .7, true); burst(f.x, f.y, z, floor(40 * co), color_, { v: 12 * co, s: .24, l: 1.1 }); burst(f.x, f.y, z, floor(22 * co), extras, { v: 9, s: .26, l: 1.5, g: 1 }); splash(f.x, f.y, 3); hoop(f.x, f.y, 1, 9 * co, 2.6, .8, color_); block2(f.x, f.y, z, .09, .8, 1.2); K.sh = 1.2 + .6 * co; flash.a = .08 + .05 * co; },
      };
      return s;
    }

    /* ---- per animal: three scenes */
    const SCENES = {};

    /* Ox: earth, mud, weight */
    SCENES.ox = [
      s => { const { u, o, a, D } = s; // a giant buffalo plows one furrow from behind straight to the opponent
        const p = u < s.h0 ? -6 + 1.5 * s.w1 : lerp(-4.5, D + 3, s.w2 ** 1.6), q = s.K(p);
        if (u < s.rage + .3) o.animal(0, q[0], q[1], .15 * abs(sin(u * 14)), a, 3, 1, .06);
        s.me(s.K(0, 2.6), 0, a, { nod: -.3, mouth: s.w1 > .5 ? 1 : 0 });
        if (u >= s.h0 && u < s.rage) { for (const q2 of [1.2, -1.2]) s.hoa(s.K(p - 1.5, q2), .5, EARTH, 4, 5); beam(...s.K(-3), .12, ...s.K(p), .12, .5, EARTH); K.sh = max(K.sh, .4); }
        if (u < s.h0) s.cam("su1a", s.K(3.5, 5), .7, s.K(-4), 1.8, 54); else if (u < s.rage) s.cam("su1b", s.K(p + 7, 3.5), .55, s.K(p), 1.6, 62, .05); else { s.finale(EARTH, GOLD2, 1); s.cam("su1c", s.F(-8, 7), 2.6, s.F(0), s.fz, 56); } },
      s => { const { u, o, f } = s; // a herd of buffalo circles the opponent, tightens and rams in together
        const w = clamp(u / s.rage), r = u < s.h0 ? 9 : lerp(8, s.R, s.w2 ** 2.2), th = u * 4.2;
        for (let i = 0; i < 16; i++) { const t = th + i * TAU / 16, x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (u < s.rage) { o.animal(i, x, y, .1 * abs(sin(u * 12 + i)), t + PI * (.5 + .45 * s.w2 ** 3), 1.5 * min(1, w * 4), 1, .08); if (random() < .2) s.hoa([x, y], .2, EARTH, 1, 3); } }
        s.me(s.K(0), 0, s.a, { pitch: .7, nod: -.5, brow: 1 });
        if (u >= s.h0 && u < s.rage) { quad(1, f.x, f.y, .15, r, r * 1.05, .12, GOLD2, .35, true); K.sh = max(K.sh, .5 * s.w2); }
        if (u < s.h0) s.cam("su2a", s.K(-4, 2), 2.4, s.F(0), 1, 60); else if (u < s.rage) s.cam("su2b", s.F(.2, .2), 17 - 5 * s.w2, s.F(0), 0, 58, s.w2 * .5); else { s.finale(EARTH, GOLD2, 1.3); s.cam("su2c", s.F(-10, -5), 1.4, s.F(0), s.fz + 1, 60); } },
      s => { const { u, o, f, a } = s; // a sky buffalo falls, the ground cracks apart
        const puppet = clamp((u - s.h0) / (s.rage - s.h0)), z = lerp(34, 0, puppet ** 2.6);
        s.me(s.K(0), u < .9 ? 0 : 1.6 * arch((u - .9) / .8), a, u < .9 ? { sq: .75, nod: .2 } : { nod: -.8, mouth: 1 });
        if (u < s.h0) { glow(f.x, f.y, 14, 6 + 10 * s.w1, GOLD2, s.w1 * .7, 3, s.t); beam(f.x, f.y, 0, f.x, f.y, 30, .15 + .6 * s.w1, GOLD2); if (u > .9 && s.once("stomp")) { splash(...s.K(0), 3); K.sh = 1; } s.cam(u < .9 ? "su3a" : "su3b", u < .9 ? s.K(3, -2) : s.K(-6, 2), u < .9 ? .6 : 1, u < .9 ? s.K(0) : s.F(0), u < .9 ? 1 : 6 + 4 * s.w1, 64); }
        else { o.animal(0, f.x, f.y, z, a + PI, 5.5, 0, u < s.rage ? .35 * (1 - puppet) : 0);
          if (u < s.rage) { for (let i = 0; i < 6; i++) particles(f.x + rnd(3), f.y + rnd(3), z + 6 + rnd(2), 0, 0, 14, GOLD2, .4, .4, 0); quad(1, f.x, f.y, .1, 3 + 6 * puppet, 3 + 6 * puppet, .1, EARTH, .5, true); s.cam("su3c", s.F(-19, 13), 1.5, s.F(0), z * .55 + 2, 70); }
          else { s.finale(EARTH, GOLD2, 1.8); if (s.once("crack")) for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + rnd(.2); for (let j = 1; j < 8; j++) burst(f.x + cos(t) * j * 1.5, f.y + sin(t) * j * 1.5, .2, 6, j % 2 ? EARTH : FIRE, { v: 4, up: 2.4, s: .34, l: 1.3 }); } if (s.after < .8) for (let i = 0; i < 9; i++) { const t = i * TAU / 9; beam(f.x, f.y, .1, f.x + cos(t) * 12 * out(s.after * 3), f.y + sin(t) * 12 * out(s.after * 3), .1, .35 * (1 - s.after / .8), FIRE); } s.cam("gloss3d", s.F(-13, -9), 7 + 2 * s.w3, s.F(0), 1.5, 58); } } },
    ];

    /* Tiger: claws, stalking and roaring */
    SCENES.tiger = [
      s => { const { u, o, a, f } = s; // three pounces back and forth, three claw trails
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, B = [s.K(0), s.F(-1, 4.8), s.F(-1, -4.8), s.F(-3.4)], p = [lerp(B[n][0], B[n + 1][0], e), lerp(B[n][1], B[n + 1][1], e)], h = ang(B[n + 1][0] - B[n][0], B[n + 1][1] - B[n][1]);
        if (u < s.h0) { s.me(s.K(0), 0, a, { sq: .7, nod: -.2, brow: 1, eye: 1.15, bx: .04 * sin(u * 30) }); s.cam("da1a", s.K(2.6, 1), .45, s.K(0), .8, 44); }
        else if (u < s.rage) { s.me(p, 2.2 * arch(e), h, { pitch: .9, f1: -2.4, f2: -2.2, e: 1, fly: 1, mouth: 1 }); if (s.once("v" + n)) { for (const d of [-.5, 0, .5]) slash(f.x, f.y, s.fz + d, 7, (n % 2 ? .8 : -.8) + d * .1, GOLD2, n % 2 ? -1 : 1, 1.3); burst(f.x, f.y, s.fz, 25, FIRE, { v: 12 }); K.sh = .9; } s.cam("da1b", s.F(-11, 2), 6.5, s.F(0), 1, 58, n % 2 ? .12 : -.12); }
        else { s.finale(FIRE, GOLD2, 1); s.me(s.F(-3.6), 0, a + PI * .1, { nod: .2 }); if (s.after < .5) for (const d of [-1, 0, 1]) slash(f.x, f.y, s.fz + d * .7, 9, .8, WHITE, 1, 1); s.cam("da1c", s.F(-8, 3), .8, s.F(0), 1.6, 50); } },
      s => { const { u, o, f, a } = s; // five tigers at five corners roar in turn then charge across together
        const charge = clamp((u - s.h0 - .9) / (s.rage - s.h0 - .9));
        for (let i = 0; i < 5; i++) { const t = a + PI + i * TAU / 5, appear = clamp((u - i * .16) * 5), r = lerp(7.5, -7.5, ease(charge)), x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (appear <= 0 || u > s.rage + .25) continue; o.animal(i, x, y, 2.5 * arch(charge), t + PI, 1.9 * appear, 1, -.5 * sin(TAU * charge));
          if (u < s.h0 + .9 && s.once("g" + i)) { quad(1, x, y, 1.5, .4, 5, .4, GOLD2, .8); burst(x, y, .4, 14, FIRE, { v: 6 }); K.sh = .45; } if (charge > 0 && charge < 1) beam(f.x + cos(t) * 7.5, f.y + sin(t) * 7.5, 1, x, y, 1 + 2.5 * arch(charge), .12, FIRE); }
        s.me(s.K(-1), 0, a, { nod: -.5, mouth: 1 });
        if (u < s.h0 + .9) s.cam("da2a", s.F(.3 - 2 * s.w1, 14), 7, s.F(0), 0, 56, .1 * s.w1); else if (u < s.rage) s.cam("da2b", s.F(.1, .1), 16, s.F(0), 0, 60, charge); else { s.finale(GOLD2, FIRE, 1.3); s.cam("da2c", s.F(-10, 6), 2, s.F(0), s.fz + 1, 58); } },
      s => { const { u, o, f, a, D } = s; // a giant king of the forest appears behind, roars the sky apart and swallows it
        const appear = ease((u - .5) / 1.2), shatter = clamp((u - (s.rage - .7)) / .7), p = lerp(-7, D + 4, shatter ** 2), q = s.K(p);
        if (u > .5 && u < s.rage + .15) { o.animal(0, q[0], q[1], 4 * arch(shatter), a, 6 * appear, 0, .5 * cos(PI * shatter) * (shatter > 0 ? 1 : 0)); glow(...s.K(p - 1), 6, 12, FIRE, .35 * appear, 3, s.t); }
        KK.dimD = u < s.rage ? .75 : 0; s.me(s.K(0, 0), 0, a, u < s.h0 ? { nod: .1, eye: .05 } : { nod: -.4, mouth: 1.2, brow: 1 });
        if (u >= s.h0 && shatter === 0) { const i = floor((u - s.h0) / .3); if (s.once("r" + i)) { hoop(...s.K(-3), 1, 20, 4, 1, i % 2 ? GOLD2 : FIRE); quad(1, ...s.K(0), 5, 1, 24, .7, GOLD2, .6); block2(...s.K(-3), 4, .08, .7, 1.4); K.sh = 1.3; } }
        if (u < .5) s.cam("da3a", s.K(2.4), 1.1, s.K(0), 1.1, 40); else if (u < s.h0) s.cam("da3b", s.K(6, -2), .5, s.K(-5), 4 + 2 * appear, 68); else if (shatter === 0) s.cam("da3c", s.K(9, 4), 2, s.K(-4), 4.5, 66, .03 * sin(u * 40)); else if (u < s.rage) s.cam("skin3d", s.F(-3, 14), 3, s.F(0), 4, 66); else { s.finale(FIRE, GOLD2, 1.8); s.cam("da3e", s.F(-12, -5), 3.5, s.F(0), 2, 60); } },
    ];

    /* Dragon: water, clouds, thunder */
    SCENES.dragon = [
      s => { const { u, o, f, a, D } = s; // a twisting water jet from the dragon's mouth
        const rooster2 = s.K(1.1), z = .9;
        s.me(s.K(0), .4 * arch(s.w1), a, u < s.h0 ? { pitch: -.3, nod: -.5, mouth: .2, sq: 1.1 } : { pitch: .4, nod: .1, mouth: 1.2, hk: 1 });
        if (u < s.h0) { for (let i = 0; i < 3; i++) { const t = s.t * 9 + i * 2.1, r = 1.8 * (1 - s.w1) + .2; o.drop_(rooster2[0] + cos(t) * r, rooster2[1] + sin(t) * r, z + .5 * sin(t * 2), t, 1); } glow(...rooster2, z, 3 * s.w1, BLUE, .9); s.cam("th1a", s.K(3.4, -1.6), 1, s.K(0), 1.1, 46); }
        else if (u < s.rage + .2) { const overreach = min(1, (u - s.h0) * 3); beam(...rooster2, z, f.x, f.y, s.fz, .35 * overreach, BLUE); for (let i = 0; i < 60; i++) { const e = ((i / 60 + s.t * 1.8) % 1) * overreach, t = e * 22 - s.t * 14 + (i % 2) * PI, r = .5 + .7 * e, q = s.K(1.1 + (D - 1.1) * e, cos(t) * r); o.drop_(q[0], q[1], lerp(z, s.fz, e) + sin(t) * r, a, 1.3); } s.hoa(s.F(0), s.fz, BLUE, 5, 5); K.sh = max(K.sh, .35); s.cam("th1b", s.K(D * .4, 8), 1.6, s.K(D * .55), 1.4, 56); }
        if (u >= s.rage) { s.finale(BLUE, WHITE, 1); s.cam("th1c", s.F(-8, -6), 2.4, s.F(0), s.fz, 56); } },
      s => { const { u, o, f, a } = s; // black clouds gather overhead, nine bolts strike around then one huge one
        const high_ = 7.5; KK.dimD = .8 * min(1, u * 2) * (u < s.rage + .4 ? 1 : 0);
        for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + s.t * .5, r = lerp(12, 4.2, ease(s.w1)); if (s.w3 < .5) o.cam2(f.x + cos(t) * r, f.y + sin(t) * r, high_ + .5 * sin(i + s.t * 2), 2.6); }
        s.me(s.K(0), .9, a, { pitch: -.2, nod: -.75, mouth: 1, brow: 1 });
        if (u >= s.h0 && u < s.rage) { const i = floor(s.w2 * 9); if (s.once("s" + i)) { const t = i * TAU / 9 * 4, x = f.x + cos(t) * 4.2, y = f.y + sin(t) * 4.2; k_ray(s, x, y, high_); quad(1, x, y, .2, .5, 6, .4, BLUE, .9, true); burst(x, y, .3, 18, BLUE, { v: 9, up: 1.8 }); blink_(.45); K.sh = .7; } }
        for (const q of s.k.r.beamFx || []) if (u - q.u < .16) { beam(q.x, q.y, q.z, q.x + .8, q.y - .5, q.z * .5, .2, WHITE); beam(q.x + .8, q.y - .5, q.z * .5, q.x, q.y, .1, .2, BLUE); }
        if (u < s.h0) s.cam("th2a", s.K(-5, 2), .6, s.F(0), 5, 66); else if (u < s.rage) s.cam("th2b", s.F(-12, -8), 2.2, s.F(0), 3.8, 62); else { s.finale(BLUE, PURPLE_C, 1.3); if (s.once("to")) blink_(1); if (s.after < .45) { beam(f.x, f.y, .1, f.x, f.y, high_ + 6, 2 * (1 - s.after / .45), BLUE); beam(f.x, f.y, .1, f.x, f.y, high_ + 6, .8 * (1 - s.after / .45), WHITE); } s.cam("th2c", s.F(-9, 5), .6, s.F(0), 3, 64); } },
      s => { const { u, o, f, a } = s; // a giant dragon body rises from the waves, spirals skyward then crashes down
        const len = clamp((u - .8) / (s.rage - 1.7)), charge = clamp((u - (s.rage - .9)) / .9);
        const points_ = w => { if (w <= 1) { const t = w * TAU * 2.2 + a, r = 6 - 2 * w; return [f.x + cos(t) * r, f.y + sin(t) * r, -1 + 16 * w]; } const e = w - 1, t = TAU * 2.2 + a, r = 4 * (1 - e); return [f.x + cos(t) * r, f.y + sin(t) * r, lerp(15, s.fz, e * e)]; };
        const rooster2 = len + charge; if (u > .8 && u < s.rage + .1) for (let i = 0; i < 42; i++) { const w = rooster2 - i * .022; if (w < 0) break; const p = points_(w), q = points_(w + .02); o.torso(p[0], p[1], p[2], ang(q[0] - p[0], q[1] - p[1]), Math.atan2(q[2] - p[2], hypot(q[0] - p[0], q[1] - p[1])), i === 0 ? 1.7 : 1.25 * (1 - i / 60), i === 41); }
        for (let i = 0; i < 12; i++) { const t = i * TAU / 12, r = ((u * 5 + i % 3 * 3) % 9) + 2; if (u > s.h0 - .8 && u < s.rage) o.wavePh(f.x + cos(t) * r, f.y + sin(t) * r, 0, t, 1.6); }
        s.me(s.K(0), 1.2 + .3 * sin(u * 3), a, { nod: -.6, mouth: 1, brow: 1 });
        if (u < s.h0) s.cam("th3a", s.F(-10, 3), .5, s.F(0), 2 + 3 * s.w1, 66); else if (charge === 0) { const t = a - 1.6 + u * .5; s.cam("th3b", [f.x + cos(t) * 17, f.y + sin(t) * 17], 3 + 9 * len, s.F(0), 2 + 11 * len, 62); } else if (u < s.rage) s.cam("th3c", s.F(-14, 8), 4, s.F(0), lerp(11, 3, charge), 64); else { s.finale(BLUE, GOLD2, 1.8); if (s.once("loe")) for (let i = 0; i < 8; i++) splash(f.x + rnd(7), f.y + rnd(7), 3); if (s.after < .8) hoop(f.x, f.y, 2, 16, 3, .1, BLUE); s.cam("th3d", s.F(-13, -8), 4 + 3 * s.w3, s.F(0), 2, 60); } },
    ];
    function k_ray(s, x, y, z) { (s.k.r.beamFx ||= []).push({ x, y, z, u: s.u }); }

    /* Snake */
    SCENES.snake = [
      s => { const { u, o, f, a, D } = s; // the snake as a whip, three lashes
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, sideSign = n % 2 ? -1 : 1;
        s.me(s.K(0), 0, a + (u >= s.h0 && u < s.rage ? sideSign * (.6 - 1.2 * e) : 0), { nod: -.1, mouth: .6, brow: 1 });
        if (u < s.rage + .2) for (let i = 0; i < 34; i++) { const v = i / 33, overreach = u < s.h0 ? .25 * s.w1 : min(1, e * 2.2), p = .6 + (D - .6) * v * overreach, q = u < s.h0 ? sin(v * 12 + s.t * 8) * .8 : sideSign * sin(v * PI) * (1 - e) * 7 + sin(v * 14 - u * 20) * .35, w = s.K(p, q), w2 = s.K(p + .3, q); o.segment(w[0], w[1], .6 + v * (s.fz - .6) * overreach + (u < s.h0 ? 2 * v : 0), ang(w2[0] - w[0], w2[1] - w[1]), .5 + .25 * v, i === 33); }
        if (u >= s.h0 && u < s.rage && e > .45 && s.once("q" + n)) { quad(2, f.x, f.y, s.fz, 1, 8, .2, WHITE, 1); slash(f.x, f.y, s.fz, 6, sideSign * 1.3, LIME, sideSign, 1.2); burst(f.x, f.y, s.fz, 24, LIME, { v: 11 }); K.sh = .8; }
        if (u < s.h0) s.cam("ti1a", s.K(3.2, 2), .9, s.K(0), 1.2, 50); else if (u < s.rage) s.cam("ti1b", s.K(-4.5, -sideSign * 2), 3, s.F(0), s.fz, 60, sideSign * .1); else { s.finale(LIME, GOLD2, 1); s.cam("ti1c", s.F(-7, 6), 1.5, s.F(0), s.fz, 52); } },
      s => { const { u, o, f, a } = s; // two snakes spiral in opposite directions from feet to head then squeeze
        const squeeze = u < s.rage ? lerp(3.2, .4, ease((s.w2 - .45) / .55)) * s.R / 1.9 : .4 + 9 * out(s.after), high_ = s.fz * 2 + 1.5;
        for (const d of [1, -1]) for (let i = 0; i < 26; i++) { const v = s.w1 * .1 + s.w2 * 1.15 - i * .033; if (v < 0 || s.after > .6) continue; const h = min(1, v), t = d * (h * TAU * 2 + u * 3) + (d > 0 ? 0 : PI), r = squeeze + .5; o.segment(f.x + cos(t) * r, f.y + sin(t) * r, .3 + high_ * h, t + d * PI / 2, .8 * (1 - i / 40), i === 0); }
        s.me(s.K(0), 0, a, { pitch: -.1, nod: -.15, eye: 1.2, mouth: .3 });
        if (u >= s.h0 && u < s.rage) { glow(f.x, f.y, s.fz, 4 + 2 * sin(u * 20), PURPLE_C, .35); if (s.w2 > .6) K.sh = max(K.sh, .5); }
        if (u < s.h0) s.cam("ti2a", s.K(2.8, -1), .7, s.K(0), 1.1, 46); else if (u < s.rage) { const t = a + 2.4 + u * 1.4; s.cam("ti2b", [f.x + cos(t) * 9, f.y + sin(t) * 9], 1 + 3 * s.w2, s.F(0), s.fz, 56); } else { s.finale(PURPLE_C, LIME, 1.3); s.cam("ti2c", s.F(-10, -4), 2.6, s.F(0), s.fz, 58); } },
      s => { const { u, o, f, a } = s; // a hundred snakes stand up into a cage around the opponent, close in and explode
        const milestone = clamp((u - .7) / (s.h0 - .4)), cluster = ease((u - s.h0 - .5) / (s.rage - s.h0 - .5));
        if (u > .7 && s.after < .2) for (let j = 0; j < 8; j++) { const t = j * TAU / 8, n = floor(7 * clamp(milestone * 1.6 - j * .08)); for (let i = 0; i < n; i++) { const v = i / 6, r = 6 * (1 - cluster * v * v * .97) + .25 * sin(i + u * 7 + j), z = v * 9 * (1 - .15 * cluster); o.segment(f.x + cos(t + v * .5 * sin(u * 3)) * r, f.y + sin(t + v * .5 * sin(u * 3)) * r, z, t + PI, .85 - .25 * v, false, -1.2); if (i === n - 1) { glow(f.x + cos(t) * r, f.y + sin(t) * r, z + .4, .9, LIME, .9); } } }
        KK.dimD = u < s.rage ? .7 : 0; s.me(s.K(0), 0, a, u < .7 ? { eye: .05, nod: .15 } : { eye: 1.3, nod: -.3, mouth: 1 });
        if (u > .7 && u < s.h0) { if (random() < .5) { const t = random() * TAU; splash(f.x + cos(t) * 6, f.y + sin(t) * 6, 1); } } if (cluster > 0 && u < s.rage) glow(f.x, f.y, 7, 3 + 6 * cluster, PURPLE_C, cluster, 3, s.t * 4);
        if (u < .7) s.cam("ti3a", s.K(1.9, .3), 1.05, s.K(0), 1.05, 34); else if (u < s.h0) s.cam("ti3b", s.F(-13, 5), 1, s.F(0), 4, 64); else if (u < s.h0 + .9) s.cam("ti3c", s.F(.2, .2), 1 + 0, s.F(0), 9, 88, u); else if (u < s.rage) s.cam("ti3d", s.F(-12, -9), 8, s.F(0), 4, 58); else { s.finale(LIME, PURPLE_C, 1.8); s.cam("ti3e", s.F(-12, -6), 3 + 3 * s.w3, s.F(0), 3, 60); } },
    ];

    /* Horse: speed, hoof fire */
    SCENES.horse = [
      s => { const { u, f, a, D } = s; // gallops straight through, leaving a fire trail
        const p = u < s.h0 ? -1.5 * s.w1 : lerp(-1.5, D + 7, s.w2 ** 2), q = s.K(p);
        if (u < s.h0) { s.me(s.K(-1.5 * s.w1), .5 * arch(s.w1), a, { pitch: -.7, f1: -2 - sin(u * 25) * .5, f2: -2, nod: -.2, mouth: 1 }); if (random() < .7) s.hoa(s.K(-2), .2, FIRE, 2, 3); s.cam("ng1a", s.K(3, -2.4), .5, s.K(0), 1.3, 48); }
        else { s.me(q, .3 * abs(sin(u * 30)), a, u < s.rage ? { pitch: 1.1, f1: -2.3, f2: -2.1, e: 1, fly: 1, mouth: .8, hk: .8 } : {}, "walk", { spd: 14 }); for (let i = 0; i < 22; i++) { const b = p - i * .8; if (b < -1.5) break; if (random() < .5) particles(...s.K(b, rnd(.5)), .2 + rnd(.2), 0, 0, 2 + rnd(1), i % 2 ? FIRE : GOLD2, .45 - i * .012, .4, 0); } if (u < s.rage) { beam(...s.K(p - 6), .7, ...q, .9, .28, FIRE); if (p > D - 1 && s.once("xuyen")) { quad(2, f.x, f.y, s.fz, 1, 10, .25, WHITE, 1); K.sh = 1.2; } s.cam("ng1b", s.K(p + .5, 6), 1, s.K(p + .5), 1, 62, -.06); } else { s.finale(FIRE, GOLD2, 1); s.cam("ng1c", s.K(D + 12, 2), 1.1, s.F(0), 1.5, 52); } } },
      s => { const { u, f, a } = s; // draws a five-pointed star around the opponent; it lights up and explodes
        const P = i => { const t = a + PI + i * TAU * 2 / 5; return [f.x + cos(t) * 7, f.y + sin(t) * 7]; }, v = s.w2 * 5.01, n = min(4, floor(v)), e = v - n, A0 = P(n), A1 = P(n + 1), q = [lerp(A0[0], A1[0], e), lerp(A0[1], A1[1], e)];
        if (u < s.h0) { s.me(P(0), 0, a, { pitch: .3, sq: .85, brow: 1 }); s.cam("ng2a", [P(0)[0] + s.fx * 3, P(0)[1] + s.fy * 3], .6, P(0), .9, 46); }
        else { for (let i = 0; i <= n; i++) { const B = P(i), E = i < n ? P(i + 1) : q; if (u < s.rage + .3) beam(B[0], B[1], .25, E[0], E[1], .25, u < s.rage ? .16 : .5 * (1 - s.after / .3), i % 2 ? GOLD2 : FIRE); if (s.once("g" + i) && i) { quad(2, ...B, .5, .5, 5, .25, GOLD2, 1); burst(...B, .5, 16, FIRE, { v: 7 }); K.sh = .6; slash(f.x, f.y, s.fz, 6, i * 1.3, GOLD2, 1, 1.1); } }
          if (u < s.rage) { s.me(q, .4, ang(A1[0] - A0[0], A1[1] - A0[1]), { pitch: 1.1, f1: -2.3, f2: -2.1, e: 1, fly: 1, mouth: .8 }, "walk", { spd: 14 }); s.cam("ng2b", s.F(-2.5, .1), 15, s.F(0), 0, 62, s.w2 * .6); } else { s.me(s.F(-6), 0, a, { nod: .1 }); s.finale(GOLD2, FIRE, 1.3); if (s.after < .5) beam(f.x, f.y, 0, f.x, f.y, 25, 1.4 * (1 - s.after * 2), GOLD2); s.cam("ng2c", s.F(-11, 3), 1.5, s.F(0), 2.5, 60); } } },
      s => { const { u, f, a, D } = s; // a pegasus spirals up to the sun then dives
        const len = clamp((u - .8) / (s.h0 + .6 - .8)), charge = clamp((u - (s.rage - .8)) / .8), time_ = [...s.F(3), 19];
        const points_ = w => { const t = a + PI + w * TAU * 1.6, r = D * (1 - .4 * w); return [f.x + cos(t) * r, f.y + sin(t) * r, 14 * w ** 1.3]; };
        glow(...time_, 4 + 12 * ease(u / s.rage), GOLD2, .75, 3, s.t * .5); glow(...time_, 3 + 5 * ease(u / s.rage), WHITE, .8);
        if (u < .8) { s.me(s.K(0), 0, a, { pitch: -.8, f1: -2.2, f2: -1.6, nod: -.4, mouth: 1 }); s.cam("ng3a", s.K(3, 2), .4, s.K(0), 1.6, 50); }
        else if (charge === 0) { const p = points_(len), q = points_(len + .02), soar = [p[0], p[1], p[2] + (len >= 1 ? .4 * sin(u * 4) : 0)]; s.me([soar[0], soar[1]], soar[2], len < 1 ? ang(q[0] - p[0], q[1] - p[1]) : a, { pitch: len < 1 ? .5 : -.5, f1: -2.4, f2: -2, e: 1, fly: 1, mouth: 1 }, "walk", { spd: 12 }); for (let i = 1; i < 20; i++) { const w = len - i * .02; if (w > 0) glow(...points_(w), 1.6 - i * .07, i % 2 ? GOLD2 : FIRE, .7); }
          if (len < 1) s.cam("ng3b", s.F(-18, 0), 6, s.F(0), 6, 60); else s.cam("ng3c", [soar[0] - s.fx * 5, soar[1] - s.fy * 5], soar[2] - 1.5, [time_[0], time_[1]], 17, 58); }
        else if (u < s.rage) { const autoPlay = points_(1), q = [lerp(autoPlay[0], f.x, charge * charge), lerp(autoPlay[1], f.y, charge * charge)], z = lerp(autoPlay[2], s.fz, charge * charge); s.me(q, z, ang(f.x - autoPlay[0], f.y - autoPlay[1]), { pitch: 2, f1: -2.6, f2: -2.6, e: 1, fly: 1, mouth: 1 }, "walk", { spd: 14 }); glow(q[0], q[1], z, 5, FIRE, .8, 2, s.t * 10); beam(q[0], q[1], z, ...[lerp(autoPlay[0], f.x, max(0, charge - .35) ** 2), lerp(autoPlay[1], f.y, max(0, charge - .35) ** 2)], lerp(autoPlay[2], s.fz, max(0, charge - .35) ** 2), 1.1, GOLD2); s.cam("ng3d", s.F(-10, 9), 1, [q[0], q[1]], z, 68, .2 * charge); }
        else { s.finale(GOLD2, FIRE, 1.9); if (s.after < .9) beam(f.x, f.y, 0, f.x, f.y, 40, 2.4 * (1 - s.after / .9), GOLD2); s.me(s.F(-5), 0, a, {}); s.cam("ng3e", s.F(-13, -6), 2, s.F(0), 4, 62); } },
    ];

    /* Goat: twin rams, silk, moon */
    SCENES.goat = [
      s => { const { u, o, f, a, D } = s; // two goats ram into the middle from both sides
        const charge = clamp((u - s.h0) / (s.rage - s.h0)) ** 2, r = lerp(8.5, s.R, charge), P = s.F(0, r), Q = s.F(0, -r), stomp = { pitch: charge > 0 ? .9 : .4, nod: -.5, brow: 1, f1: -1.4 - .6 * sin(u * 24), f2: -1 };
        if (u < s.rage) { s.me(P, 0, a - PI / 2, stomp, "walk", { spd: charge > 0 ? 14 : 0 }); o.other(s.dt, Q[0], Q[1], 0, a + PI / 2, charge > 0); for (const q of [P, Q]) if (random() < .6) s.hoa(q, .2, EARTH, 2, 3); if (charge > 0) { beam(...s.F(0, r + 4), .8, ...P, .8, .2, TIERS); beam(...s.F(0, -r - 4), .8, ...Q, .8, .2, GOLD2); } }
        else { const b = s.R + 2.5 * out(s.after * 2); s.me(s.F(0, b), 0, a - PI / 2, { nod: .2 }); o.other(s.dt, ...s.F(0, -b), 0, a + PI / 2, false); s.finale(TIERS, GOLD2, 1); if (s.once("x")) { slash(f.x, f.y, s.fz, 9, .8, WHITE, 1, 1.3); slash(f.x, f.y, s.fz, 9, -.8, GOLD2, -1, 1.3); } }
        if (u < s.h0) s.cam(u < s.h0 / 2 ? "mu1a" : "mu1b", u < s.h0 / 2 ? [P[0] - s.fx * 2.5, P[1] - s.fy * 2.5] : [Q[0] - s.fx * 2.5, Q[1] - s.fy * 2.5], .6, u < s.h0 / 2 ? P : Q, .9, 46); else s.cam("mu1c", s.F(-13, 0), 1.6, s.F(0), 1.2, 58); },
      s => { const { u, o, f, a } = s; // weaves a silk net around the opponent, thread by thread, then pulls it taut
        const n = floor(clamp(s.w2 / .8) * 22), shrink = u < s.rage ? 1 - .45 * ease((s.w2 - .8) / .2) : .55;
        const P = i => { const t = i * 2.51, z = (i % 4) * 1.4 + .2; return [f.x + cos(t) * 7 * shrink, f.y + sin(t) * 7 * shrink, z]; };
        if (u >= s.h0 && s.after < .25) for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1); beam(...p, ...q, u < s.rage ? .1 : .3, i % 3 ? TIERS : PINK); o.gold(p[0], p[1], p[2], s.t * 4 + i, 1.2); }
        for (let i = 0; i < n; i += 1) if (s.once("t" + i)) { burst(...P(i + 1), 6, TIERS, { v: 4, s: .18 }); K.sh = max(K.sh, .25); }
        s.me(s.K(0), 0, a + .25 * sin(u * 8) * (u < s.rage ? 1 : 0), { nod: -.2, f1: -1.5 - sin(u * 16) * .6, f2: -1.5 + sin(u * 16) * .6, brow: .6 }, "walk");
        if (u < s.h0) { o.shuttle(...s.K(1, 1.2), 1.6, u * 8, 1.6); o.shuttle(...s.K(1, -1.2), 1.6, -u * 8, 1.6); s.cam("mu2a", s.K(3.4, 0), 1.1, s.K(0), 1.2, 46); }
        else if (u < s.rage) { o.shuttle(...P(n), 1.8, s.t * 12, 1.8); s.cam("mu2b", s.F(-10, 8), 7 - 4 * s.w2, s.F(0), 2, 58, .15 * sin(u)); }
        else { s.finale(TIERS, PINK, 1.3); if (s.once("cat")) for (let i = 0; i < 22; i++) burst(...P(i), 8, i % 2 ? TIERS : PINK, { v: 9, s: .24, l: .9 }); s.cam("mu2c", s.F(-9, -6), 3, s.F(0), s.fz, 56); } },
      s => { const { u, o, f, a } = s; // leaps before the moon, wraps a silk cocoon that blooms into a flower
        const high_ = 8 * ease((u - .8) / 1), moonPin = [...s.F(8), 11], thread = ease((u - s.h0) / (s.rage - s.h0 - .4));
        KK.dimD = u < s.rage ? .8 : 0; glow(...moonPin, 9, TIERS, .85); glow(...moonPin, 15, PURPLE_C, .35, 3, s.t * .3);
        s.me(s.K(2), high_ + .25 * sin(u * 3), a, { nod: u < s.h0 ? -.6 : .3, f1: -2.4 - .4 * sin(u * 10), f2: -2.4 + .4 * sin(u * 10), e: 1, fly: .7, eye: u > s.h0 && u < s.h0 + .8 ? .05 : 1 });
        if (u >= s.h0 && s.after < .15) { const n = floor(24 * thread); for (let i = 0; i < n; i++) { const v = i / 23, z = s.fz - 2.6 + 5.6 * v, r = (.5 + 2.8 * arch(v)) * (1 - .18 * ease((s.w2 - .75) * 4)); o.hoop(f.x, f.y, max(.1, z), .2 * sin(i * 2 + s.t * 3), .2 * cos(i + s.t * 4), s.t * (i % 2 ? 4 : -4), r); } for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + s.t * 5, x = f.x + cos(t) * 4.4, y = f.y + sin(t) * 4.4, z = s.fz + 2 * sin(t * 1.7 + i); o.shuttle(x, y, z, t, 1.5); if (u < s.rage) beam(...s.K(2), high_ + .9, x, y, z, .025, TIERS); } glow(f.x, f.y, s.fz, 5 * thread, TIERS, .45 + .3 * sin(u * 30) * s.w2); }
        if (u < .8) s.cam("mu3a", s.K(3, 1.5), .7, s.K(0), 1.1, 46); else if (u < s.h0) s.cam("mu3b", s.K(-4, -1), high_ * .5 + .5, s.F(4), 9, 60); else if (u < s.rage - .6) s.cam("mu3c", s.F(-9, 8), 3.5, s.F(0), s.fz + 1, 56); else if (u < s.rage) s.cam("mu3d", s.F(-7, -4), s.fz + 1, s.F(0), s.fz, 48); else { s.finale(TIERS, PINK, 1.8); if (s.once("hoa")) for (let i = 0; i < 16; i++) { const t = i * TAU / 16; burst(f.x + cos(t) * 2, f.y + sin(t) * 2, s.fz, 9, i % 2 ? PINK : TIERS, { v: 10, g: -1, s: .3, l: 1.6 }); } for (let i = 0; i < 12 && s.after < 1; i++) { const t = i * TAU / 12; o.gold(f.x + cos(t) * 12 * out(s.after), f.y + sin(t) * 12 * out(s.after), s.fz, t, 1.2); } s.cam("mu3e", s.F(-12, 4), 2, s.F(0), 4, 62); } },
    ];

    /* Monkey: staff, rings, peaches */
    SCENES.monkey = [
      s => { const { u, o, f, a, D } = s; // the wish-granting staff grows to prop up the sky then chops down
        const overreach = lerp(2.5, D + 4, ease((u - .4) / (s.h0 + .4))), g = u < s.rage - .3 ? lerp(PI / 2, PI * .38, ease(s.w2)) : PI * .38 * (1 - clamp((u - s.rage + .3) / .3) ** 2), rootNode = s.K(.6), nose = [...s.K(.6 + cos(g) * overreach), max(.3, 1 + sin(g) * overreach)];
        if (s.after < .5) { beam(...rootNode, 1, ...nose, .9, [1, .30, .16]); beam(...rootNode, 1, ...nose, .4, GOLD2); for (const e of [0, .08, .92, 1]) glow(lerp(rootNode[0], nose[0], e), lerp(rootNode[1], nose[1], e), lerp(1, nose[2], e), 3, GOLD2, .9); for (let i = 1; i < 8; i++) o.hoop(lerp(rootNode[0], nose[0], i / 8), lerp(rootNode[1], nose[1], i / 8), lerp(1, nose[2], i / 8), 0, PI / 2 - g, a, 1.15); }
        s.me(s.K(0), u > s.rage - .5 && u < s.rage ? 2 * arch((u - s.rage + .5) / .5) : 0, a, u < s.rage - .3 ? { pitch: -.5, f1: -2.8, f2: -2.8, nod: -.3 } : { pitch: .8, f1: -.6, f2: -.6, mouth: 1 });
        if (u < s.h0) s.cam("tn1a", s.K(3.5, -3), .6, s.K(.6), 2 + 3 * s.w1, 56); else if (u < s.rage) s.cam("tn1b", s.K(D * .45, 18), 3, s.K(D * .45), 5.5, 62); else { s.finale(GOLD2, FIRE, 1); if (s.once("streak2")) for (let i = 2; i < 14; i++) burst(...s.K(i * D / 11), .3, 9, EARTH, { v: 5, up: 2.2, s: .3 }); s.cam("tn1c", s.F(5, 8), 1.4, s.F(-1), 1.5, 56); } },
      s => { const { u, o, f, a } = s; // golden headbands drop one by one then tighten
        const n = 7;
        for (let i = 0; i < n; i++) { const w = clamp((u - s.h0 - i * .17 + .25) / .3); if (w <= 0 || s.after > .2) continue; const z = lerp(16, max(.3, s.fz * 2 * (1 - i / n)), w * w), squeeze = u < s.rage - .35 ? 1 : lerp(1, .45, ease((u - s.rage + .35) / .3)); o.hoop(f.x, f.y, z, .15 * sin(u * 9 + i), .15 * cos(u * 8 + i), u * 6 * (i % 2 ? 1 : -1), (s.R + 1.3) * squeeze); if (w >= 1 && s.once("v" + i)) { quad(1, f.x, f.y, z, 1, 7, .25, GOLD2, .7, true); K.sh = .55; } }
        s.me(s.K(0), 0, a, { nod: -.1, f1: -1.9, f2: -1.9, p1: 1.2, p2: 1.2, eye: u < s.rage - .35 ? .1 : 1.3, mouth: u > s.rage - .35 ? 1 : .2 });
        if (u < s.rage) glow(...s.K(.6), 1.4, 1 + 1.5 * sin(u * 20) * .3, GOLD2, .9);
        if (u < s.h0) s.cam("tn2a", s.K(2.6, .8), 1, s.K(0), 1, 40); else if (u < s.rage - .35) s.cam("tn2b", s.F(-8, 3), .5, s.F(0), 3.5, 66); else if (u < s.rage) s.cam("tn2c", s.F(-4.5, -3), s.fz + 1, s.F(0), s.fz, 48); else { s.finale(GOLD2, BLUE, 1.3); s.cam("tn2d", s.F(-10, -5), 3, s.F(0), s.fz, 58); } },
      s => { const { u, o, f, a } = s; // a rain of golden staffs builds a palace, immortal peaches fall, the last staff pierces the sky
        const cam = clamp((u - .9) / (s.rage - 1.6));
        KK.dimD = u < s.rage ? .6 : 0; if (u > .9) for (let i = 0; i < 24; i++) { const w = clamp((cam - i / 30) * 8), t = i * TAU * 5 / 24, r = i % 2 ? 6 : 8.5, x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (w <= 0 || s.after > .5) continue; const z = 22 * (1 - w * w); beam(x, y, z, x, y, z + 7, .24, i % 3 ? GOLD2 : [1, .30, .16]); o.hoop(x, y, z + .2, 0, 0, s.t * 3, .5); if (w >= 1 && s.once("c" + i)) { burst(x, y, .3, 10, GOLD2, { v: 6, up: 2 }); splash(x, y, 1); K.sh = max(K.sh, .45); } }
        if (u < s.rage) for (let i = 0; i < 16; i++) { const z = 11 - ((s.t * 3 + i * 1.7) % 11); o.knife(f.x + cos(i * 2.4) * (2 + i % 5), f.y + sin(i * 2.4) * (2 + i % 5), z, s.t * 3 + i, 2.2); }
        s.me(s.K(0), u < .9 ? 0 : 3.5 * ease(u - .9) + .2 * sin(u * 4), a, { nod: -.45, f1: -2.6, f2: -.8, mouth: .8, brow: 1 });
        const finisher = clamp((u - s.rage + .7) / .7); if (finisher > 0 && s.after < .9) { const z = 30 * (1 - finisher ** 3); beam(f.x, f.y, z, f.x, f.y, z + 26, 1.3, GOLD2); for (let i = 0; i < 5; i++) o.hoop(f.x, f.y, z + i * 3, 0, 0, s.t * 6, 1.8); }
        if (u < .9) s.cam("tn3a", s.K(2.4, -1.2), .5, s.K(0), 1.4, 46); else if (u < s.h0) s.cam("tn3b", s.F(-17, 0), 2, s.F(0), 6, 64); else if (u < s.rage - .7) { const t = a + u * .8; s.cam("tn3c", [f.x + cos(t) * 5, f.y + sin(t) * 5], 1.2, s.F(0), 4, 76); } else if (u < s.rage) s.cam("tn3d", s.F(-15, 9), 5, s.F(0), lerp(14, 3, finisher), 64); else { s.finale(GOLD2, FIRE, 1.8); s.cam("tn3e", s.F(-13, -7), 6, s.F(0), 3, 58); } },
    ];

    /* Rooster: crowing, feathers, phoenix */
    SCENES.rooster = [
      s => { const { u, o, f, a } = s; // the sun rises behind, the crow becomes rings of waves
        const time_ = [...s.K(-8), 1 + 6 * ease(u / s.rage)];
        glow(...time_, 6 + 7 * s.w2, GOLD2, .8, 3, s.t * .4); glow(...time_, 4, [1, .55, .25], .9);
        s.me(s.K(0), 0, a, u < s.h0 ? { nod: .3, sq: .85 } : { pitch: -.3, nod: -.85, mouth: 1.2, sq: 1.12 });
        if (u >= s.h0 && u < s.rage) { const i = floor((u - s.h0) / .17); if (s.once("g" + i)) { hoop(...s.K(.8), .5, 14, 1.6, .7, i % 2 ? GOLD2 : WHITE); quad(1, ...s.K(.8), 1.6, .3, 9, .45, GOLD2, .7); block2(...s.K(.8), 1.6, .05, .5, 1); K.sh = .5; } for (let j = -3; j <= 3; j++) beam(...time_, ...s.F(3, j * 2.6), .3, .05 + .12 * s.w2, GOLD2); if (random() < .5) o.long(...s.F(rnd(3), rnd(3)), s.fz + rnd(2), 0, s.t * 6, 1); }
        if (u < s.h0) s.cam("du1a", s.K(3, 1), .5, s.K(-1), 1.6, 50); else if (u < s.rage) s.cam("du1b", s.F(4, 7), 2, s.K(0), 2, 60); else { s.finale(GOLD2, WHITE, 1); s.cam("du1c", s.F(8, -2), 1.8, s.K(0), 2.5, 58); } },
      s => { const { u, o, f, a, D } = s; // feathers fan out behind then shoot like arrows
        const spread2 = ease(s.w1);
        s.me(s.K(0), 0, a, u < s.h0 ? { sq: .9, g1: 1.2, g2: 1.2, brow: 1 } : { pitch: .3, mouth: 1, g1: 1, g2: 1 });
        for (let i = 0; i < 44; i++) { const g = (i / 43 - .5) * 2.6, r = 2 + (i % 3) * .9, P = s.K(-.8, sin(g) * r * spread2), z = .6 + cos(g) * r * spread2, walk = clamp((u - s.h0 - (i % 11) * .11) / .5);
          if (u < .15) continue; if (walk <= 0) { o.long(P[0], P[1], z, 0, a, 3, PI / 2 - g); continue; } if (walk >= 1) { if (s.after < 0) { const t = i * 2.4; o.long(f.x + cos(t) * s.R * 1.2, f.y + sin(t) * s.R * 1.2, s.fz + sin(i) * 1.5, .2, ang(-cos(t), -sin(t)), 2.6); } if (s.once("tr" + i)) { burst(f.x, f.y, s.fz, 4, FIRE, { v: 8 }); K.sh = max(K.sh, .4); } continue; }
          const x = lerp(P[0], f.x, walk), y = lerp(P[1], f.y, walk), h = lerp(z, s.fz, walk) + 2 * arch(walk) * (i % 2); o.long(x, y, h, 0, ang(f.x - P[0], f.y - P[1]), 3.2); beam(lerp(P[0], f.x, max(0, walk - .2)), lerp(P[1], f.y, max(0, walk - .2)), h, x, y, h, .12, FIRE); }
        if (u < s.h0) s.cam("du2a", s.K(5, 0), 1.3, s.K(0), 2, 52); else if (u < s.rage) s.cam("du2b", s.K(-5, -4), 3.5, s.F(-1), s.fz, 60); else { s.finale(FIRE, GOLD2, 1.3); if (s.once("lv")) for (let i = 0; i < 6; i++) burst(f.x + rnd(3), f.y + rnd(3), s.fz + rnd(2), 14, [1, .3, .15], { v: 6, g: -2, l: 1.6 }); s.cam("du2c", s.F(-8, 7), 2, s.F(0), s.fz, 54); } },
      s => { const { u, o, f, a, D } = s; // a fire phoenix of feathers: spreads wings, beats, dives
        const milestone = ease((u - .8) / 1.4), charge = clamp((u - s.rage + .9) / .9), p = lerp(-4, D, charge * charge), plane_ = s.K(p), z = lerp(3 + 6 * milestone, s.fz + .5, charge * charge), shatter = sin(u * 7) * (1 - charge);
        KK.dimD = u < s.rage ? .7 : 0;
        if (u > .8 && s.after < 0) { for (const d of [1, -1]) for (let i = 0; i < 18; i++) { const v = i / 17, q = s.K(p - v * v * 2 - (i % 2), d * (1 + 7 * v) * milestone), h = z + sin(v * PI * .8) * 2 + v * shatter * 2.4; o.long(q[0], q[1], h, .3, a - d * (.6 + v), 5 - 2 * v); if (i % 3 === 0) { glow(q[0], q[1], h, 3, FIRE, .45); particles(q[0], q[1], h - .3, rnd(1), rnd(1), -2, i % 2 ? FIRE : GOLD2, .4, .7, 0); } }
          glow(...plane_, z + .6, 5 * milestone, GOLD2, .7, 2, s.t * 4); glow(...s.K(p + 1.4), z + 2, 2, WHITE, .9); for (let i = 0; i < 9; i++) o.long(...s.K(p - 1.5 - i * .45, sin(u * 6 + i) * .4), z - .3 * i, -.5, a + PI, 3.5); }
        s.me(s.K(0), 0, a, { pitch: -.2, nod: -.7, mouth: 1, g1: 1.3, g2: 1.3 });
        if (u < .8) s.cam("du3a", s.K(2.4, .5), .8, s.K(0), 1.1, 40); else if (u < s.h0) s.cam("du3b", s.K(10, 3), 1, s.K(-4), 3 + 6 * milestone, 66); else if (charge === 0) s.cam("du3c", s.K(6, -10), 8, s.K(-3), 8, 62); else if (u < s.rage) s.cam("enough3d", s.F(9, 5), 1.5, plane_, z, 66, -.15); else { s.finale(FIRE, GOLD2, 1.9); if (s.after < 1) { beam(f.x, f.y, 0, f.x, f.y, 24, 2.2 * (1 - s.after), FIRE); for (let i = 0; i < 6; i++) particles(f.x + rnd(5), f.y + rnd(5), .2, 0, 0, 7 + rnd(3), i % 2 ? FIRE : GOLD2, .5, .8, 0); } s.cam("du3e", s.F(-12, 6), 2.5, s.F(0), 4, 62); } },
    ];

    /* Dog: the pack, howling, moon */
    SCENES.dog = [
      s => { const { u, o, f, a } = s; // three hounds bite in turn from three sides
        for (let i = 0; i < 3; i++) { const t = a + PI + i * TAU / 3, w = clamp((u - s.h0 - i * .3 + .25) / .42), r = lerp(9, -5, w); if (w >= 1) continue; const x = f.x + cos(t) * r, y = f.y + sin(t) * r; o.slot_(i, x, y, 2 * arch(w), t + PI, w > 0 ? 3 : 2.4, -.6 * cos(PI * w) * (w > 0 ? 1 : 0)); if (w > .4 && s.once("c" + i)) { slash(f.x, f.y, s.fz + .6, 5, .3, FIRE, 1, 1.2); slash(f.x, f.y, s.fz - .6, 5, PI - .3, FIRE, -1, 1.2); burst(f.x, f.y, s.fz, 22, GOLD2, { v: 10 }); K.sh = .9; } }
        s.me(s.K(0), 0, a, u < s.h0 ? { nod: -.7, mouth: 1 } : { pitch: .5, nod: .2, brow: 1 });
        if (u < s.h0) s.cam("tu1a", s.K(2.8, -1.4), .7, s.K(0), 1, 46); else if (u < s.rage) { const i = min(2, floor((u - s.h0 + .05) / .3)), t = a + PI + i * TAU / 3 + .5; s.cam("tu1b" + i, [f.x + cos(t) * 10, f.y + sin(t) * 10], 1, s.F(0), s.fz, 52, (i - 1) * .1); } else { s.finale(FIRE, GOLD2, 1); s.cam("tu1c", s.F(-8, 4), 2, s.F(0), s.fz, 54); } },
      s => { const { u, o, f, a } = s; // dogs sit in a circle howling under the moon, the sound waves focus on the middle
        const tr_ = [...s.F(10), 12]; KK.dimD = u < s.rage ? .75 : 0; glow(...tr_, 8, TIERS, .9); glow(...tr_, 13, BLUE, .3, 3, s.t * .2);
        for (let i = 0; i < 10; i++) { const t = i * TAU / 10 + .2, x = f.x + cos(t) * 6.5, y = f.y + sin(t) * 6.5, appear = clamp((u - i * .07) * 4); if (appear <= 0) continue; o.slot_(i, x, y, 0, t + PI, 2 * appear, s.after < 0 ? -.55 * ease((u - s.h0 + .3) * 3) : 0);
          if (u >= s.h0 && u < s.rage && s.once("h" + i + "_" + floor((u - s.h0) / .45))) hoop(x, y, .2, 4, 2, .6, BLUE);
          if (u >= s.h0 && u < s.rage) beam(x, y, 2, f.x, f.y, s.fz, .03 + .1 * s.w2 * abs(sin(u * 14 + i)), i % 2 ? BLUE : TIERS); }
        s.me(s.K(-2), 0, a, { pitch: -.3, nod: -.85, mouth: 1.2 });
        if (u >= s.h0 && u < s.rage) { quad(1, f.x, f.y, .2, lerp(9, 1, (u * 2.4) % 1), 1, .12, BLUE, .5, true); K.sh = max(K.sh, .45 * s.w2); }
        if (u < s.h0) s.cam("tu2a", s.K(-6, 1), .8, s.F(5), 5, 62); else if (u < s.rage) s.cam("tu2b", s.F(-6, -12 + 4 * s.w2), 6, s.F(0), 1.5, 58); else { s.finale(BLUE, TIERS, 1.3); if (s.after < .9) hoop(f.x, f.y, 1, 18, 3, .12, TIERS); s.cam("tu2c", s.F(-12, 0), 2.5, s.F(0), 3.5, 62); } },
      s => { const { u, o, f, a, D } = s; // a giant celestial dog leaps to bite the moon then slams down
        const moonPin = [...s.F(3), 15], hide = u > s.h0 + .5, w = clamp((u - s.h0 + .5) / 1), xg = clamp((u - s.rage + .9) / .9);
        KK.dimD = u < s.rage ? (hide ? .95 : .6) : 0; if (!hide) { glow(...moonPin, 8, TIERS, .95); glow(...moonPin, 13, BLUE, .35, 3, s.t * .2); }
        let p, z, portrait; if (xg > 0) { p = s.K(lerp(D * .5, D, xg)); z = lerp(13, 0, xg * xg); portrait = .9 * xg; } else { p = s.K(lerp(-6, D * .5, ease(w))); z = lerp(0, 13, ease(w)); portrait = -.8 * arch(w * .5) * (w < 1 ? 1 : 0); }
        if (u > 1 && s.after < 0) { o.slot_(0, p[0], p[1], z, a, 7.5 * ease((u - 1) * 2), portrait); for (let i = 0; i < 4; i++) particles(p[0] + rnd(2), p[1] + rnd(2), z + rnd(3), 0, 0, 2, i % 2 ? PURPLE_C : FIRE, .6, .5, 0); }
        if (hide && s.once("chomp")) { flash.a = .25; burst(...moonPin, 90, TIERS, { v: 11, g: -3, s: .4, l: 1.4 }); block2(...moonPin, .1, .8, 1.5); K.sh = 1; }
        if (hide && u < s.rage) { glow(p[0], p[1], z + 3, 5 + 1.5 * sin(u * 18), TIERS, .75); }
        s.me(s.K(0), 0, a, { nod: -.75, mouth: 1 });
        if (u < 1) s.cam("tu3a", s.K(2, .3), 1.1, s.K(0), 1.2, 36); else if (u < s.h0 - .4) s.cam("tu3b", s.K(5, -4), .6, s.K(-6), 4, 66); else if (xg === 0) s.cam("tu3c", s.K(-9, 6), 3, s.F(2), 13, 60); else if (u < s.rage) s.cam("autoPlay3d", s.F(-12, -8), 2, [p[0], p[1]], z + 2, 66, .12); else { s.finale(TIERS, PURPLE_C, 1.9); if (s.after < .8) beam(f.x, f.y, 0, f.x, f.y, 30, 2 * (1 - s.after / .8), TIERS); s.cam("tu3e", s.F(-13, 6), 3, s.F(0), 3, 60); } },
    ];

    /* Pig: roundness, herd, kiln fire */
    SCENES.pig = [
      s => { const { u, f, a, D } = s; // curls up and rolls like a ball, rams with three bounces
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, far_ = s.K(0), near_ = s.F(-s.R), p = n === 0 ? [lerp(far_[0], near_[0], e * e), lerp(far_[1], near_[1], e * e)] : s.F(-s.R - (4 + 2 * n) * arch(e)), z = n === 0 ? 0 : (2 + 2 * n) * arch(e);
        if (u < s.h0) { s.me(far_, .6 * abs(sin(u * 10)), a + u * u * 9, { sq: .7, mouth: .6 }); s.hoa(far_, .2, EARTH, 2, 3); s.cam("ho1a", s.K(3.2, 1.4), .6, s.K(0), .9, 46); }
        else if (u < s.rage) { s.me(p, z, a + u * 6, { pitch: (u * 22) % TAU, sq: .72, nod: .4 }, "slam"); hoop(p[0], p[1], .4, 1.4, .5, .15, GOLD2); beam(...s.K(0), .2, p[0], p[1], .2, .2, EARTH); if (e > .9 && s.once("n" + n)) { quad(2, f.x, f.y, s.fz, 1, 7 + 2 * n, .25, WHITE, 1); burst(f.x, f.y, s.fz, 24, PINK, { v: 10 }); splash(...s.F(-s.R), 2); K.sh = .7 + .2 * n; } s.cam("ho1b", s.K(D * .45, 10), 2, s.K(D * .65), 1.8, 58); }
        else { s.finale(PINK, GOLD2, 1); s.me(s.F(-5 - 2 * out(s.after * 2)), 3 * arch(s.after / .6), a, { eye: .1, mouth: .8 }); s.cam("ho1c", s.F(-10, -4), 1.4, s.F(0), 1.5, 54); } },
      s => { const { u, o, f, a, D } = s; // a row of earthen piglets sweeps across like a wave
        for (let i = 0; i < 36; i++) { const row = floor(i / 9), L = (i % 9 - 4) * 1.5 + (row % 2) * .7, p = -9 - row * 3 + 14 * max(0, u - .35), q = s.K(p, L); if (p > D + 16 || u < .35) continue; o.animal(i, q[0], q[1], .9 * abs(sin(u * 11 + i * .9)), a, 1.8, 1, .15 * cos(u * 11 + i)); if (random() < .1) s.hoa(q, .2, EARTH, 1, 3); }
        const isEnding = clamp((u - .8) / .6); s.me(s.K(lerp(0, D - s.R - 2, ease((u - s.h0) / (s.rage - s.h0)))), 1.6 * isEnding * (s.after < 0 ? 1 : 0), a, { nod: -.3, mouth: 1, brow: 1 }, "walk", { spd: 9 });
        if (u >= s.h0 && u < s.rage) K.sh = max(K.sh, .45);
        if (u < s.h0) s.cam("ho2a", s.K(5, 0), 1.2, s.K(-6), 1.6, 62); else if (u < s.rage) s.cam("ho2b", s.F(9, 7), 3.5, s.F(-4), 1, 62, -.08); else { s.finale(GOLD2, PINK, 1.3); s.cam("ho2c", s.F(-9, 8), 3, s.F(0), 1.5, 58); } },
      s => { const { u, o, f, a, D } = s; // a giant divine pig appears amid the kiln's ring of fire and stomps into an explosion
        const milestone = ease((u - .9) / 1.2), jump = clamp((u - s.h0) / (s.rage - s.h0)), far_ = s.K(-4), p = [lerp(far_[0], f.x, ease(jump)), lerp(far_[1], f.y, ease(jump))], z = lerp(-4 + 4 * milestone, 0, jump) + 15 * arch(jump);
        KK.dimD = u < s.rage ? .65 : 0;
        if (u > .9 && s.after < .9) o.animal(0, p[0], p[1], s.after < 0 ? z : -5 * s.after, a, 6, 0, jump > 0 && jump < 1 ? lerp(-.3, .4, jump) : 0);
        for (let i = 0; i < 14 && u > 1.2; i++) { const t = i * TAU / 14 + s.t * .6, x = f.x + cos(t) * 6.5, y = f.y + sin(t) * 6.5, h = (2.5 + 1.5 * sin(u * 13 + i * 2)) * clamp((u - 1.2) * 2) * (1 - s.w3); beam(x, y, 0, x, y, h, .28, FIRE); if (random() < .25) particles(x, y, h, rnd(1), rnd(1), 3 + rnd(2), i % 2 ? FIRE : GOLD2, .4, .8, 0); }
        s.me(s.K(0, 3), 0, a, { nod: -.6, mouth: 1 });
        if (u < .9) s.cam("ho3a", s.K(2.4, 4), .8, s.K(0, 3), 1.1, 42); else if (u < s.h0) s.cam("ho3b", s.K(6, 2), .5, s.K(-4), 2 + 3 * milestone, 66); else if (u < s.rage) s.cam("ho3c", s.F(-4, 16), 3, [p[0], p[1]], z * .8 + 2, 66); else { s.finale(FIRE, GOLD2, 1.9); if (s.once("earned2")) for (let i = 0; i < 20; i++) { const t = i * TAU / 20; burst(f.x + cos(t) * 5, f.y + sin(t) * 5, .3, 8, i % 2 ? EARTH : FIRE, { v: 7, up: 2.2, s: .4, l: 1.3 }); } s.cam("lake3d", s.F(-14, -8), 6 + 2 * s.w3, s.F(0), 2, 60); } },
    ];

    /* Rat level 3 (levels 1, 2 in rat3d.js): the rat swarm coils into a whirlwind, packs into a giant ball and slams down */
    SCENES.rat2 = [null, null,
      s => { const { u, o, f, a } = s;
        const whirl = ease((u - .6) / 1.4), cluster = ease((u - s.h0 - .4) / .7), puppet = clamp((u - s.rage + .45) / .45), plane_ = lerp(11, s.fz, puppet * puppet);
        KK.dimD = u < s.rage ? .5 : 0;
        for (let i = 0; i < 180; i++) { const v = i / 180, t = i * 2.4 + s.t * (5 - 2 * v), r = (1.6 + 5.5 * v) * whirl + 9 * (1 - whirl), z = v * 11 * whirl; if (u < .6) break;
          const e = (i * .618 % 1) * 2 - 1, rc = Math.sqrt(1 - e * e) * 3.3, qx = f.x + cos(t) * rc, qy = f.y + sin(t) * rc, qz = plane_ + e * 3.3;
          if (s.after < 0) o.animal(i, lerp(f.x + cos(t) * r, qx, cluster), lerp(f.y + sin(t) * r, qy, cluster), max(0, lerp(z, qz, cluster)), t + PI / 2, 1.05, 1, -.2);
          else { const d = 3 + out(s.after) * (6 + i % 7); o.animal(i, f.x + cos(t) * d, f.y + sin(t) * d, max(0, s.fz + e * 3 + 6 * s.after - 9 * s.after * s.after), ang(cos(t), sin(t)), clamp((1.3 - s.after) * 2), 1, -.4); } }
        if (u > s.h0 && s.after < 0) glow(f.x, f.y, plane_, 9 * cluster, GOLD2, .35, 3, s.t * 3);
        s.me(s.K(0), 0, a, { nod: -.6, mouth: 1, h1: .6, h2: .6 }, "sit");
        if (u < .6) s.cam("ch3a", s.K(2.2, .6), .7, s.K(0), .9, 40); else if (u < s.h0) s.cam("ch3b", s.F(-13, 6), 1.2, s.F(0), 4, 66); else if (u < s.h0 + .5) s.cam("ch3c", s.F(.2, .2), .8, s.F(0), 8, 84, u); else if (u < s.rage) s.cam("ch3d", s.F(-12, -10), 3, s.F(0), plane_ * .7, 62); else { s.finale(GOLD2, PINK, 1.8); s.cam("ch3e", s.F(-13, 5), 6, s.F(0), 2, 60); } },
    ];

    return function (id, dt, A, cut, o) { const s = assemble(dt, A, cut, o), color_ = COLORS_[id]; A.tc.color_ = color_; SCENES[id][A.tc.cap - 1](s); };
  };
  /** two colors per animal: hits and bursts share them (ultimates3d.js) */
  const COLORS_ = { ox: [[.80, .58, .34], [1, .82, .50]], tiger: [[1, .55, .16], [1, .82, .40]], dragon: [[.55, .88, 1], [.90, .97, 1]], snake: [[.72, .95, .35], [.70, .46, 1]], horse: [[1, .50, .16], [1, .84, .36]], goat: [[.82, .88, 1], [1, .60, .80]], monkey: [[1, .82, .34], [.60, .95, .86]], rooster: [[1, .42, .14], [1, .80, .32]], dog: [[.62, .80, 1], [1, .66, .30]], pig: [[1, .52, .64], [1, .66, .26]], rat2: [[1, .78, .30], [1, .60, .70]] };
  root.HUltimates.NAMES = NAMES;
})(typeof self !== "undefined" ? self : this);
