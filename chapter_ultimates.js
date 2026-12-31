/* Each zodiac animal's own ultimate: three levels each, every level a completely different scene (composition, camera, finisher).
   Ink Lotus keeps three scenes in ultimates3d.js; the rat keeps levels 1 and 2 in rat3d.js, only level 3 is here.
   Timing comes from the rules (free_roam.js: TUYET): [0, h0) wind-up, [h0, no) attack, no is the finisher, [no, T] aftermath.
   Each scene receives s (see dung below). Coordinates (fwd, side) follow the direction from standing spot k to opponent f: s.K is around the spot, s.F around the opponent.
   each animal's o (set in giap/<id>3d.js): prop drawing functions. */
(function (root) {
  /** names of each animal's three moves, with English versions */
  const TEN = {
    suu: [["THIẾT NGƯU CÀY ĐẤT", "IRON PLOW"], ["VẠN NGƯU TRẬN", "RING OF THE HERD"], ["THIÊN NGƯU GIÁNG ĐỊA", "OX FROM HEAVEN"]],
    dan: [["MÃNH HỔ VỒ MỒI", "TIGER POUNCE"], ["NGŨ HỔ VÂY SƠN", "FIVE TIGER SIEGE"], ["SƠN QUÂN NỘ HỐNG", "MOUNTAIN KING'S ROAR"]],
    thin: [["LONG THỦY TRỤ", "DRAGON JET"], ["CỬU LÔI VÂN TRẬN", "NINE THUNDER CLOUDS"], ["THĂNG LONG PHÁ LÃNG", "RISING DRAGON TIDE"]],
    ti: [["LINH XÀ TIÊN", "SERPENT WHIP"], ["SONG XÀ TRIỀN THÂN", "TWIN COILS"], ["BÁCH XÀ LAO", "HUNDRED SNAKE CAGE"]],
    ngo: [["HỎA VÓ XUNG PHONG", "BLAZING CHARGE"], ["NGŨ TINH LIÊN VÓ", "FIVE STAR HOOVES"], ["THIÊN MÃ LƯU TINH", "SKY HORSE METEOR"]],
    mui: [["SONG DƯƠNG HÚC NGUYỆT", "TWIN HORNS"], ["THIÊN LA CHỨC VÕNG", "HEAVEN'S LOOM"], ["NGUYỆT KIỂN HOA KHAI", "MOON COCOON"]],
    than: [["NHƯ Ý ĐẠI BỔNG", "GIANT STAFF"], ["KIM CÔ TỎA HỒN", "BINDING HOOPS"], ["THIÊN CUNG BỔNG VŨ", "PALACE OF STAVES"]],
    dau: [["KÊ MINH PHÁ HIỂU", "DAWN CROW"], ["VẠN VŨ TIỄN", "THOUSAND FEATHERS"], ["HỎA PHƯỢNG TRIỂN SÍ", "PHOENIX WINGS"]],
    tuat: [["TAM KHUYỂN TRUY HỒN", "THREE HOUNDS"], ["NGUYỆT HẠ CUỒNG TRU", "MOONLIT HOWL"], ["THIÊN CẨU THỰC NGUYỆT", "HOUND EATS THE MOON"]],
    hoi: [["TRƯ CẦU LĂN ĐỊA", "ROLLING BOAR"], ["ĐÀN TRƯ PHÁ TRẬN", "PIGLET STAMPEDE"], ["THẦN TRƯ HỎA LÒ", "KILN GOD"]],
    chuot: [["ĐÀN CHUỘT TRÀN", "RAT FLOOD"], ["THỬ TRIỀU", "RAT WAVE"], ["THỬ VƯƠNG LỐC", "RAT KING CYCLONE"]],
  };

  root.HTuyetRieng = function (G) {
    const { C, uT, mg, catPose, setCam, lay, quad, burst, splash, ripple, glow, hat, beam, slash, chan, chop, flash, vong, tiLe, K, KK, T } = G, { clamp, lerp, dir, ang } = T, { sin, cos, PI, random, abs, min, max, floor, hypot } = Math, TAU = PI * 2;
    const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, out = u => 1 - (1 - clamp(u)) ** 3, rnd = (a = 1) => (random() - .5) * 2 * a, vom = u => sin(PI * clamp(u));
    const TRANG = [1, 1, 1], VANG = [1, .78, .30], DAT = [.62, .46, .30], LUA = [1, .46, .14], XANH = [.55, .88, 1], LUC = [.72, .95, .35], TIM = [.70, .46, 1], HONG = [1, .50, .72], BAC = [.82, .88, 1];

    function dung(dt, A, cut, o) {
      const m = A.m, f = A.focus, u = A.mt, k = A.tc, X = T.TUYET[k.cap], dx = f.x - k.x, dy = f.y - k.y, D = hypot(dx, dy) || 1, fx = dx / D, fy = dy / D, a = ang(fx, fy), big = A.D && A.D.co === 2;
      if (k.r === undefined) k.r = {};
      const s = { dt, A, u, f, k, D, a, fx, fy, o, t: uT.value, R: big ? 2.8 : 1.9, h0: X.h0, no: X.no, T: X.T, w1: clamp(u / X.h0), w2: clamp((u - X.h0) / (X.no - X.h0)), w3: clamp((u - X.no) / (X.T - X.no)), after: u - X.no,
        K: (p, q = 0) => [k.x + fx * p - fy * q, k.y + fy * p + fx * q], F: (p, q = 0) => [f.x + fx * p - fy * q, f.y + fy * p + fx * q], fz: f.z,
        /** exactly once per key */
        once: key => !k.r[key] && (k.r[key] = true),
        /** camera: position [x, y] and height, look-at [x, y] and height */
        cam(key, p, pz, l, lz, fov = 56, roll = 0) { const h = tiLe() < 1 ? 1.3 : 1; cut(key, () => { const x = l[0] + (p[0] - l[0]) * h, y = l[1] + (p[1] - l[1]) * h; setCam(x, y, pz, l[0], l[1], lz, fov, dt, 0); lay(hypot(x - l[0], y - l[1]), .35); K.roll = roll; }); },
        /** place the player: [x, y], height, heading, pose */
        me(p, z = 0, face = a, pose = {}, st = "di", more = {}) { catPose({ ...m, x: p[0], y: p[1], z, a: face, st, spd: 0, vz: 0, iv: 0, ...more }, dt, { st, p: pose }); },
        hoa(p, z, mau, n = 1, v = 1) { for (let i = 0; i < n; i++) hat(p[0] + rnd(.5), p[1] + rnd(.5), z + rnd(.3), rnd(2 * v), rnd(2 * v), rnd(2 * v), mau, .2, .5, -3); },
        /** finisher: main color, secondary color, size */
        ket(mau, phu = TRANG, co = 1) { if (!this.once("ket")) return; const z = f.z; quad(2, f.x, f.y, z, .8, 5 * co, .22, TRANG, .8, false, 3); quad(1, f.x, f.y, .3, 1, 11 * co, .6, mau, .7, true); burst(f.x, f.y, z, floor(40 * co), mau, { v: 12 * co, s: .24, l: 1.1 }); burst(f.x, f.y, z, floor(22 * co), phu, { v: 9, s: .26, l: 1.5, g: 1 }); splash(f.x, f.y, 3); vong(f.x, f.y, 1, 9 * co, 2.6, .8, mau); chan(f.x, f.y, z, .09, .8, 1.2); K.sh = 1.2 + .6 * co; flash.a = .08 + .05 * co; },
      };
      return s;
    }

    /* ---- per animal: three scenes */
    const CANH = {};

    /* Ox: earth, mud, weight */
    CANH.suu = [
      s => { const { u, o, a, D } = s; // a giant buffalo plows one furrow from behind straight to the opponent
        const p = u < s.h0 ? -6 + 1.5 * s.w1 : lerp(-4.5, D + 3, s.w2 ** 1.6), q = s.K(p);
        if (u < s.no + .3) o.con(0, q[0], q[1], .15 * abs(sin(u * 14)), a, 3, 1, .06);
        s.me(s.K(0, 2.6), 0, a, { nod: -.3, mouth: s.w1 > .5 ? 1 : 0 });
        if (u >= s.h0 && u < s.no) { for (const q2 of [1.2, -1.2]) s.hoa(s.K(p - 1.5, q2), .5, DAT, 4, 5); beam(...s.K(-3), .12, ...s.K(p), .12, .5, DAT); K.sh = max(K.sh, .4); }
        if (u < s.h0) s.cam("su1a", s.K(3.5, 5), .7, s.K(-4), 1.8, 54); else if (u < s.no) s.cam("su1b", s.K(p + 7, 3.5), .55, s.K(p), 1.6, 62, .05); else { s.ket(DAT, VANG, 1); s.cam("su1c", s.F(-8, 7), 2.6, s.F(0), s.fz, 56); } },
      s => { const { u, o, f } = s; // a herd of buffalo circles the opponent, tightens and rams in together
        const w = clamp(u / s.no), r = u < s.h0 ? 9 : lerp(8, s.R, s.w2 ** 2.2), th = u * 4.2;
        for (let i = 0; i < 16; i++) { const t = th + i * TAU / 16, x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (u < s.no) { o.con(i, x, y, .1 * abs(sin(u * 12 + i)), t + PI * (.5 + .45 * s.w2 ** 3), 1.5 * min(1, w * 4), 1, .08); if (random() < .2) s.hoa([x, y], .2, DAT, 1, 3); } }
        s.me(s.K(0), 0, s.a, { pitch: .7, nod: -.5, brow: 1 });
        if (u >= s.h0 && u < s.no) { quad(1, f.x, f.y, .15, r, r * 1.05, .12, VANG, .35, true); K.sh = max(K.sh, .5 * s.w2); }
        if (u < s.h0) s.cam("su2a", s.K(-4, 2), 2.4, s.F(0), 1, 60); else if (u < s.no) s.cam("su2b", s.F(.2, .2), 17 - 5 * s.w2, s.F(0), 0, 58, s.w2 * .5); else { s.ket(DAT, VANG, 1.3); s.cam("su2c", s.F(-10, -5), 1.4, s.F(0), s.fz + 1, 60); } },
      s => { const { u, o, f, a } = s; // a sky buffalo falls, the ground cracks apart
        const roi = clamp((u - s.h0) / (s.no - s.h0)), z = lerp(34, 0, roi ** 2.6);
        s.me(s.K(0), u < .9 ? 0 : 1.6 * vom((u - .9) / .8), a, u < .9 ? { sq: .75, nod: .2 } : { nod: -.8, mouth: 1 });
        if (u < s.h0) { glow(f.x, f.y, 14, 6 + 10 * s.w1, VANG, s.w1 * .7, 3, s.t); beam(f.x, f.y, 0, f.x, f.y, 30, .15 + .6 * s.w1, VANG); if (u > .9 && s.once("dap")) { splash(...s.K(0), 3); K.sh = 1; } s.cam(u < .9 ? "su3a" : "su3b", u < .9 ? s.K(3, -2) : s.K(-6, 2), u < .9 ? .6 : 1, u < .9 ? s.K(0) : s.F(0), u < .9 ? 1 : 6 + 4 * s.w1, 64); }
        else { o.con(0, f.x, f.y, z, a + PI, 5.5, 0, u < s.no ? .35 * (1 - roi) : 0);
          if (u < s.no) { for (let i = 0; i < 6; i++) hat(f.x + rnd(3), f.y + rnd(3), z + 6 + rnd(2), 0, 0, 14, VANG, .4, .4, 0); quad(1, f.x, f.y, .1, 3 + 6 * roi, 3 + 6 * roi, .1, DAT, .5, true); s.cam("su3c", s.F(-19, 13), 1.5, s.F(0), z * .55 + 2, 70); }
          else { s.ket(DAT, VANG, 1.8); if (s.once("nut")) for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + rnd(.2); for (let j = 1; j < 8; j++) burst(f.x + cos(t) * j * 1.5, f.y + sin(t) * j * 1.5, .2, 6, j % 2 ? DAT : LUA, { v: 4, up: 2.4, s: .34, l: 1.3 }); } if (s.after < .8) for (let i = 0; i < 9; i++) { const t = i * TAU / 9; beam(f.x, f.y, .1, f.x + cos(t) * 12 * out(s.after * 3), f.y + sin(t) * 12 * out(s.after * 3), .1, .35 * (1 - s.after / .8), LUA); } s.cam("su3d", s.F(-13, -9), 7 + 2 * s.w3, s.F(0), 1.5, 58); } } },
    ];

    /* Tiger: claws, stalking and roaring */
    CANH.dan = [
      s => { const { u, o, a, f } = s; // three pounces back and forth, three claw trails
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, B = [s.K(0), s.F(-1, 4.8), s.F(-1, -4.8), s.F(-3.4)], p = [lerp(B[n][0], B[n + 1][0], e), lerp(B[n][1], B[n + 1][1], e)], h = ang(B[n + 1][0] - B[n][0], B[n + 1][1] - B[n][1]);
        if (u < s.h0) { s.me(s.K(0), 0, a, { sq: .7, nod: -.2, brow: 1, eye: 1.15, bx: .04 * sin(u * 30) }); s.cam("da1a", s.K(2.6, 1), .45, s.K(0), .8, 44); }
        else if (u < s.no) { s.me(p, 2.2 * vom(e), h, { pitch: .9, f1: -2.4, f2: -2.2, e: 1, fly: 1, mouth: 1 }); if (s.once("v" + n)) { for (const d of [-.5, 0, .5]) slash(f.x, f.y, s.fz + d, 7, (n % 2 ? .8 : -.8) + d * .1, VANG, n % 2 ? -1 : 1, 1.3); burst(f.x, f.y, s.fz, 25, LUA, { v: 12 }); K.sh = .9; } s.cam("da1b", s.F(-11, 2), 6.5, s.F(0), 1, 58, n % 2 ? .12 : -.12); }
        else { s.ket(LUA, VANG, 1); s.me(s.F(-3.6), 0, a + PI * .1, { nod: .2 }); if (s.after < .5) for (const d of [-1, 0, 1]) slash(f.x, f.y, s.fz + d * .7, 9, .8, TRANG, 1, 1); s.cam("da1c", s.F(-8, 3), .8, s.F(0), 1.6, 50); } },
      s => { const { u, o, f, a } = s; // five tigers at five corners roar in turn then charge across together
        const lao = clamp((u - s.h0 - .9) / (s.no - s.h0 - .9));
        for (let i = 0; i < 5; i++) { const t = a + PI + i * TAU / 5, hien = clamp((u - i * .16) * 5), r = lerp(7.5, -7.5, ease(lao)), x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (hien <= 0 || u > s.no + .25) continue; o.con(i, x, y, 2.5 * vom(lao), t + PI, 1.9 * hien, 1, -.5 * sin(TAU * lao));
          if (u < s.h0 + .9 && s.once("g" + i)) { quad(1, x, y, 1.5, .4, 5, .4, VANG, .8); burst(x, y, .4, 14, LUA, { v: 6 }); K.sh = .45; } if (lao > 0 && lao < 1) beam(f.x + cos(t) * 7.5, f.y + sin(t) * 7.5, 1, x, y, 1 + 2.5 * vom(lao), .12, LUA); }
        s.me(s.K(-1), 0, a, { nod: -.5, mouth: 1 });
        if (u < s.h0 + .9) s.cam("da2a", s.F(.3 - 2 * s.w1, 14), 7, s.F(0), 0, 56, .1 * s.w1); else if (u < s.no) s.cam("da2b", s.F(.1, .1), 16, s.F(0), 0, 60, lao); else { s.ket(VANG, LUA, 1.3); s.cam("da2c", s.F(-10, 6), 2, s.F(0), s.fz + 1, 58); } },
      s => { const { u, o, f, a, D } = s; // a giant king of the forest appears behind, roars the sky apart and swallows it
        const hien = ease((u - .5) / 1.2), vo = clamp((u - (s.no - .7)) / .7), p = lerp(-7, D + 4, vo ** 2), q = s.K(p);
        if (u > .5 && u < s.no + .15) { o.con(0, q[0], q[1], 4 * vom(vo), a, 6 * hien, 0, .5 * cos(PI * vo) * (vo > 0 ? 1 : 0)); glow(...s.K(p - 1), 6, 12, LUA, .35 * hien, 3, s.t); }
        KK.toiD = u < s.no ? .75 : 0; s.me(s.K(0, 0), 0, a, u < s.h0 ? { nod: .1, eye: .05 } : { nod: -.4, mouth: 1.2, brow: 1 });
        if (u >= s.h0 && vo === 0) { const i = floor((u - s.h0) / .3); if (s.once("r" + i)) { vong(...s.K(-3), 1, 20, 4, 1, i % 2 ? VANG : LUA); quad(1, ...s.K(0), 5, 1, 24, .7, VANG, .6); chan(...s.K(-3), 4, .08, .7, 1.4); K.sh = 1.3; } }
        if (u < .5) s.cam("da3a", s.K(2.4), 1.1, s.K(0), 1.1, 40); else if (u < s.h0) s.cam("da3b", s.K(6, -2), .5, s.K(-5), 4 + 2 * hien, 68); else if (vo === 0) s.cam("da3c", s.K(9, 4), 2, s.K(-4), 4.5, 66, .03 * sin(u * 40)); else if (u < s.no) s.cam("da3d", s.F(-3, 14), 3, s.F(0), 4, 66); else { s.ket(LUA, VANG, 1.8); s.cam("da3e", s.F(-12, -5), 3.5, s.F(0), 2, 60); } },
    ];

    /* Dragon: water, clouds, thunder */
    CANH.thin = [
      s => { const { u, o, f, a, D } = s; // a twisting water jet from the dragon's mouth
        const dau = s.K(1.1), z = .9;
        s.me(s.K(0), .4 * vom(s.w1), a, u < s.h0 ? { pitch: -.3, nod: -.5, mouth: .2, sq: 1.1 } : { pitch: .4, nod: .1, mouth: 1.2, hk: 1 });
        if (u < s.h0) { for (let i = 0; i < 3; i++) { const t = s.t * 9 + i * 2.1, r = 1.8 * (1 - s.w1) + .2; o.giot(dau[0] + cos(t) * r, dau[1] + sin(t) * r, z + .5 * sin(t * 2), t, 1); } glow(...dau, z, 3 * s.w1, XANH, .9); s.cam("th1a", s.K(3.4, -1.6), 1, s.K(0), 1.1, 46); }
        else if (u < s.no + .2) { const dai = min(1, (u - s.h0) * 3); beam(...dau, z, f.x, f.y, s.fz, .35 * dai, XANH); for (let i = 0; i < 60; i++) { const e = ((i / 60 + s.t * 1.8) % 1) * dai, t = e * 22 - s.t * 14 + (i % 2) * PI, r = .5 + .7 * e, q = s.K(1.1 + (D - 1.1) * e, cos(t) * r); o.giot(q[0], q[1], lerp(z, s.fz, e) + sin(t) * r, a, 1.3); } s.hoa(s.F(0), s.fz, XANH, 5, 5); K.sh = max(K.sh, .35); s.cam("th1b", s.K(D * .4, 8), 1.6, s.K(D * .55), 1.4, 56); }
        if (u >= s.no) { s.ket(XANH, TRANG, 1); s.cam("th1c", s.F(-8, -6), 2.4, s.F(0), s.fz, 56); } },
      s => { const { u, o, f, a } = s; // black clouds gather overhead, nine bolts strike around then one huge one
        const cao = 7.5; KK.toiD = .8 * min(1, u * 2) * (u < s.no + .4 ? 1 : 0);
        for (let i = 0; i < 9; i++) { const t = i * TAU / 9 + s.t * .5, r = lerp(12, 4.2, ease(s.w1)); if (s.w3 < .5) o.may(f.x + cos(t) * r, f.y + sin(t) * r, cao + .5 * sin(i + s.t * 2), 2.6); }
        s.me(s.K(0), .9, a, { pitch: -.2, nod: -.75, mouth: 1, brow: 1 });
        if (u >= s.h0 && u < s.no) { const i = floor(s.w2 * 9); if (s.once("s" + i)) { const t = i * TAU / 9 * 4, x = f.x + cos(t) * 4.2, y = f.y + sin(t) * 4.2; k_tia(s, x, y, cao); quad(1, x, y, .2, .5, 6, .4, XANH, .9, true); burst(x, y, .3, 18, XANH, { v: 9, up: 1.8 }); chop(.45); K.sh = .7; } }
        for (const q of s.k.r.tia || []) if (u - q.u < .16) { beam(q.x, q.y, q.z, q.x + .8, q.y - .5, q.z * .5, .2, TRANG); beam(q.x + .8, q.y - .5, q.z * .5, q.x, q.y, .1, .2, XANH); }
        if (u < s.h0) s.cam("th2a", s.K(-5, 2), .6, s.F(0), 5, 66); else if (u < s.no) s.cam("th2b", s.F(-12, -8), 2.2, s.F(0), 3.8, 62); else { s.ket(XANH, TIM, 1.3); if (s.once("to")) chop(1); if (s.after < .45) { beam(f.x, f.y, .1, f.x, f.y, cao + 6, 2 * (1 - s.after / .45), XANH); beam(f.x, f.y, .1, f.x, f.y, cao + 6, .8 * (1 - s.after / .45), TRANG); } s.cam("th2c", s.F(-9, 5), .6, s.F(0), 3, 64); } },
      s => { const { u, o, f, a } = s; // a giant dragon body rises from the waves, spirals skyward then crashes down
        const len = clamp((u - .8) / (s.no - 1.7)), lao = clamp((u - (s.no - .9)) / .9);
        const diem = w => { if (w <= 1) { const t = w * TAU * 2.2 + a, r = 6 - 2 * w; return [f.x + cos(t) * r, f.y + sin(t) * r, -1 + 16 * w]; } const e = w - 1, t = TAU * 2.2 + a, r = 4 * (1 - e); return [f.x + cos(t) * r, f.y + sin(t) * r, lerp(15, s.fz, e * e)]; };
        const dau = len + lao; if (u > .8 && u < s.no + .1) for (let i = 0; i < 42; i++) { const w = dau - i * .022; if (w < 0) break; const p = diem(w), q = diem(w + .02); o.than(p[0], p[1], p[2], ang(q[0] - p[0], q[1] - p[1]), Math.atan2(q[2] - p[2], hypot(q[0] - p[0], q[1] - p[1])), i === 0 ? 1.7 : 1.25 * (1 - i / 60), i === 41); }
        for (let i = 0; i < 12; i++) { const t = i * TAU / 12, r = ((u * 5 + i % 3 * 3) % 9) + 2; if (u > s.h0 - .8 && u < s.no) o.song(f.x + cos(t) * r, f.y + sin(t) * r, 0, t, 1.6); }
        s.me(s.K(0), 1.2 + .3 * sin(u * 3), a, { nod: -.6, mouth: 1, brow: 1 });
        if (u < s.h0) s.cam("th3a", s.F(-10, 3), .5, s.F(0), 2 + 3 * s.w1, 66); else if (lao === 0) { const t = a - 1.6 + u * .5; s.cam("th3b", [f.x + cos(t) * 17, f.y + sin(t) * 17], 3 + 9 * len, s.F(0), 2 + 11 * len, 62); } else if (u < s.no) s.cam("th3c", s.F(-14, 8), 4, s.F(0), lerp(11, 3, lao), 64); else { s.ket(XANH, VANG, 1.8); if (s.once("loe")) for (let i = 0; i < 8; i++) splash(f.x + rnd(7), f.y + rnd(7), 3); if (s.after < .8) vong(f.x, f.y, 2, 16, 3, .1, XANH); s.cam("th3d", s.F(-13, -8), 4 + 3 * s.w3, s.F(0), 2, 60); } },
    ];
    function k_tia(s, x, y, z) { (s.k.r.tia ||= []).push({ x, y, z, u: s.u }); }

    /* Snake */
    CANH.ti = [
      s => { const { u, o, f, a, D } = s; // the snake as a whip, three lashes
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, ben = n % 2 ? -1 : 1;
        s.me(s.K(0), 0, a + (u >= s.h0 && u < s.no ? ben * (.6 - 1.2 * e) : 0), { nod: -.1, mouth: .6, brow: 1 });
        if (u < s.no + .2) for (let i = 0; i < 34; i++) { const v = i / 33, dai = u < s.h0 ? .25 * s.w1 : min(1, e * 2.2), p = .6 + (D - .6) * v * dai, q = u < s.h0 ? sin(v * 12 + s.t * 8) * .8 : ben * sin(v * PI) * (1 - e) * 7 + sin(v * 14 - u * 20) * .35, w = s.K(p, q), w2 = s.K(p + .3, q); o.khuc(w[0], w[1], .6 + v * (s.fz - .6) * dai + (u < s.h0 ? 2 * v : 0), ang(w2[0] - w[0], w2[1] - w[1]), .5 + .25 * v, i === 33); }
        if (u >= s.h0 && u < s.no && e > .45 && s.once("q" + n)) { quad(2, f.x, f.y, s.fz, 1, 8, .2, TRANG, 1); slash(f.x, f.y, s.fz, 6, ben * 1.3, LUC, ben, 1.2); burst(f.x, f.y, s.fz, 24, LUC, { v: 11 }); K.sh = .8; }
        if (u < s.h0) s.cam("ti1a", s.K(3.2, 2), .9, s.K(0), 1.2, 50); else if (u < s.no) s.cam("ti1b", s.K(-4.5, -ben * 2), 3, s.F(0), s.fz, 60, ben * .1); else { s.ket(LUC, VANG, 1); s.cam("ti1c", s.F(-7, 6), 1.5, s.F(0), s.fz, 52); } },
      s => { const { u, o, f, a } = s; // two snakes spiral in opposite directions from feet to head then squeeze
        const siet = u < s.no ? lerp(3.2, .4, ease((s.w2 - .45) / .55)) * s.R / 1.9 : .4 + 9 * out(s.after), cao = s.fz * 2 + 1.5;
        for (const d of [1, -1]) for (let i = 0; i < 26; i++) { const v = s.w1 * .1 + s.w2 * 1.15 - i * .033; if (v < 0 || s.after > .6) continue; const h = min(1, v), t = d * (h * TAU * 2 + u * 3) + (d > 0 ? 0 : PI), r = siet + .5; o.khuc(f.x + cos(t) * r, f.y + sin(t) * r, .3 + cao * h, t + d * PI / 2, .8 * (1 - i / 40), i === 0); }
        s.me(s.K(0), 0, a, { pitch: -.1, nod: -.15, eye: 1.2, mouth: .3 });
        if (u >= s.h0 && u < s.no) { glow(f.x, f.y, s.fz, 4 + 2 * sin(u * 20), TIM, .35); if (s.w2 > .6) K.sh = max(K.sh, .5); }
        if (u < s.h0) s.cam("ti2a", s.K(2.8, -1), .7, s.K(0), 1.1, 46); else if (u < s.no) { const t = a + 2.4 + u * 1.4; s.cam("ti2b", [f.x + cos(t) * 9, f.y + sin(t) * 9], 1 + 3 * s.w2, s.F(0), s.fz, 56); } else { s.ket(TIM, LUC, 1.3); s.cam("ti2c", s.F(-10, -4), 2.6, s.F(0), s.fz, 58); } },
      s => { const { u, o, f, a } = s; // a hundred snakes stand up into a cage around the opponent, close in and explode
        const moc = clamp((u - .7) / (s.h0 - .4)), chum = ease((u - s.h0 - .5) / (s.no - s.h0 - .5));
        if (u > .7 && s.after < .2) for (let j = 0; j < 8; j++) { const t = j * TAU / 8, n = floor(7 * clamp(moc * 1.6 - j * .08)); for (let i = 0; i < n; i++) { const v = i / 6, r = 6 * (1 - chum * v * v * .97) + .25 * sin(i + u * 7 + j), z = v * 9 * (1 - .15 * chum); o.khuc(f.x + cos(t + v * .5 * sin(u * 3)) * r, f.y + sin(t + v * .5 * sin(u * 3)) * r, z, t + PI, .85 - .25 * v, false, -1.2); if (i === n - 1) { glow(f.x + cos(t) * r, f.y + sin(t) * r, z + .4, .9, LUC, .9); } } }
        KK.toiD = u < s.no ? .7 : 0; s.me(s.K(0), 0, a, u < .7 ? { eye: .05, nod: .15 } : { eye: 1.3, nod: -.3, mouth: 1 });
        if (u > .7 && u < s.h0) { if (random() < .5) { const t = random() * TAU; splash(f.x + cos(t) * 6, f.y + sin(t) * 6, 1); } } if (chum > 0 && u < s.no) glow(f.x, f.y, 7, 3 + 6 * chum, TIM, chum, 3, s.t * 4);
        if (u < .7) s.cam("ti3a", s.K(1.9, .3), 1.05, s.K(0), 1.05, 34); else if (u < s.h0) s.cam("ti3b", s.F(-13, 5), 1, s.F(0), 4, 64); else if (u < s.h0 + .9) s.cam("ti3c", s.F(.2, .2), 1 + 0, s.F(0), 9, 88, u); else if (u < s.no) s.cam("ti3d", s.F(-12, -9), 8, s.F(0), 4, 58); else { s.ket(LUC, TIM, 1.8); s.cam("ti3e", s.F(-12, -6), 3 + 3 * s.w3, s.F(0), 3, 60); } },
    ];

    /* Horse: speed, hoof fire */
    CANH.ngo = [
      s => { const { u, f, a, D } = s; // gallops straight through, leaving a fire trail
        const p = u < s.h0 ? -1.5 * s.w1 : lerp(-1.5, D + 7, s.w2 ** 2), q = s.K(p);
        if (u < s.h0) { s.me(s.K(-1.5 * s.w1), .5 * vom(s.w1), a, { pitch: -.7, f1: -2 - sin(u * 25) * .5, f2: -2, nod: -.2, mouth: 1 }); if (random() < .7) s.hoa(s.K(-2), .2, LUA, 2, 3); s.cam("ng1a", s.K(3, -2.4), .5, s.K(0), 1.3, 48); }
        else { s.me(q, .3 * abs(sin(u * 30)), a, u < s.no ? { pitch: 1.1, f1: -2.3, f2: -2.1, e: 1, fly: 1, mouth: .8, hk: .8 } : {}, "di", { spd: 14 }); for (let i = 0; i < 22; i++) { const b = p - i * .8; if (b < -1.5) break; if (random() < .5) hat(...s.K(b, rnd(.5)), .2 + rnd(.2), 0, 0, 2 + rnd(1), i % 2 ? LUA : VANG, .45 - i * .012, .4, 0); } if (u < s.no) { beam(...s.K(p - 6), .7, ...q, .9, .28, LUA); if (p > D - 1 && s.once("xuyen")) { quad(2, f.x, f.y, s.fz, 1, 10, .25, TRANG, 1); K.sh = 1.2; } s.cam("ng1b", s.K(p + .5, 6), 1, s.K(p + .5), 1, 62, -.06); } else { s.ket(LUA, VANG, 1); s.cam("ng1c", s.K(D + 12, 2), 1.1, s.F(0), 1.5, 52); } } },
      s => { const { u, f, a } = s; // draws a five-pointed star around the opponent; it lights up and explodes
        const P = i => { const t = a + PI + i * TAU * 2 / 5; return [f.x + cos(t) * 7, f.y + sin(t) * 7]; }, v = s.w2 * 5.01, n = min(4, floor(v)), e = v - n, A0 = P(n), A1 = P(n + 1), q = [lerp(A0[0], A1[0], e), lerp(A0[1], A1[1], e)];
        if (u < s.h0) { s.me(P(0), 0, a, { pitch: .3, sq: .85, brow: 1 }); s.cam("ng2a", [P(0)[0] + s.fx * 3, P(0)[1] + s.fy * 3], .6, P(0), .9, 46); }
        else { for (let i = 0; i <= n; i++) { const B = P(i), E = i < n ? P(i + 1) : q; if (u < s.no + .3) beam(B[0], B[1], .25, E[0], E[1], .25, u < s.no ? .16 : .5 * (1 - s.after / .3), i % 2 ? VANG : LUA); if (s.once("g" + i) && i) { quad(2, ...B, .5, .5, 5, .25, VANG, 1); burst(...B, .5, 16, LUA, { v: 7 }); K.sh = .6; slash(f.x, f.y, s.fz, 6, i * 1.3, VANG, 1, 1.1); } }
          if (u < s.no) { s.me(q, .4, ang(A1[0] - A0[0], A1[1] - A0[1]), { pitch: 1.1, f1: -2.3, f2: -2.1, e: 1, fly: 1, mouth: .8 }, "di", { spd: 14 }); s.cam("ng2b", s.F(-2.5, .1), 15, s.F(0), 0, 62, s.w2 * .6); } else { s.me(s.F(-6), 0, a, { nod: .1 }); s.ket(VANG, LUA, 1.3); if (s.after < .5) beam(f.x, f.y, 0, f.x, f.y, 25, 1.4 * (1 - s.after * 2), VANG); s.cam("ng2c", s.F(-11, 3), 1.5, s.F(0), 2.5, 60); } } },
      s => { const { u, f, a, D } = s; // a pegasus spirals up to the sun then dives
        const len = clamp((u - .8) / (s.h0 + .6 - .8)), lao = clamp((u - (s.no - .8)) / .8), mt = [...s.F(3), 19];
        const diem = w => { const t = a + PI + w * TAU * 1.6, r = D * (1 - .4 * w); return [f.x + cos(t) * r, f.y + sin(t) * r, 14 * w ** 1.3]; };
        glow(...mt, 4 + 12 * ease(u / s.no), VANG, .75, 3, s.t * .5); glow(...mt, 3 + 5 * ease(u / s.no), TRANG, .8);
        if (u < .8) { s.me(s.K(0), 0, a, { pitch: -.8, f1: -2.2, f2: -1.6, nod: -.4, mouth: 1 }); s.cam("ng3a", s.K(3, 2), .4, s.K(0), 1.6, 50); }
        else if (lao === 0) { const p = diem(len), q = diem(len + .02), bay = [p[0], p[1], p[2] + (len >= 1 ? .4 * sin(u * 4) : 0)]; s.me([bay[0], bay[1]], bay[2], len < 1 ? ang(q[0] - p[0], q[1] - p[1]) : a, { pitch: len < 1 ? .5 : -.5, f1: -2.4, f2: -2, e: 1, fly: 1, mouth: 1 }, "di", { spd: 12 }); for (let i = 1; i < 20; i++) { const w = len - i * .02; if (w > 0) glow(...diem(w), 1.6 - i * .07, i % 2 ? VANG : LUA, .7); }
          if (len < 1) s.cam("ng3b", s.F(-18, 0), 6, s.F(0), 6, 60); else s.cam("ng3c", [bay[0] - s.fx * 5, bay[1] - s.fy * 5], bay[2] - 1.5, [mt[0], mt[1]], 17, 58); }
        else if (u < s.no) { const tu = diem(1), q = [lerp(tu[0], f.x, lao * lao), lerp(tu[1], f.y, lao * lao)], z = lerp(tu[2], s.fz, lao * lao); s.me(q, z, ang(f.x - tu[0], f.y - tu[1]), { pitch: 2, f1: -2.6, f2: -2.6, e: 1, fly: 1, mouth: 1 }, "di", { spd: 14 }); glow(q[0], q[1], z, 5, LUA, .8, 2, s.t * 10); beam(q[0], q[1], z, ...[lerp(tu[0], f.x, max(0, lao - .35) ** 2), lerp(tu[1], f.y, max(0, lao - .35) ** 2)], lerp(tu[2], s.fz, max(0, lao - .35) ** 2), 1.1, VANG); s.cam("ng3d", s.F(-10, 9), 1, [q[0], q[1]], z, 68, .2 * lao); }
        else { s.ket(VANG, LUA, 1.9); if (s.after < .9) beam(f.x, f.y, 0, f.x, f.y, 40, 2.4 * (1 - s.after / .9), VANG); s.me(s.F(-5), 0, a, {}); s.cam("ng3e", s.F(-13, -6), 2, s.F(0), 4, 62); } },
    ];

    /* Goat: twin rams, silk, moon */
    CANH.mui = [
      s => { const { u, o, f, a, D } = s; // two goats ram into the middle from both sides
        const lao = clamp((u - s.h0) / (s.no - s.h0)) ** 2, r = lerp(8.5, s.R, lao), P = s.F(0, r), Q = s.F(0, -r), dap = { pitch: lao > 0 ? .9 : .4, nod: -.5, brow: 1, f1: -1.4 - .6 * sin(u * 24), f2: -1 };
        if (u < s.no) { s.me(P, 0, a - PI / 2, dap, "di", { spd: lao > 0 ? 14 : 0 }); o.kia(s.dt, Q[0], Q[1], 0, a + PI / 2, lao > 0); for (const q of [P, Q]) if (random() < .6) s.hoa(q, .2, DAT, 2, 3); if (lao > 0) { beam(...s.F(0, r + 4), .8, ...P, .8, .2, BAC); beam(...s.F(0, -r - 4), .8, ...Q, .8, .2, VANG); } }
        else { const b = s.R + 2.5 * out(s.after * 2); s.me(s.F(0, b), 0, a - PI / 2, { nod: .2 }); o.kia(s.dt, ...s.F(0, -b), 0, a + PI / 2, false); s.ket(BAC, VANG, 1); if (s.once("x")) { slash(f.x, f.y, s.fz, 9, .8, TRANG, 1, 1.3); slash(f.x, f.y, s.fz, 9, -.8, VANG, -1, 1.3); } }
        if (u < s.h0) s.cam(u < s.h0 / 2 ? "mu1a" : "mu1b", u < s.h0 / 2 ? [P[0] - s.fx * 2.5, P[1] - s.fy * 2.5] : [Q[0] - s.fx * 2.5, Q[1] - s.fy * 2.5], .6, u < s.h0 / 2 ? P : Q, .9, 46); else s.cam("mu1c", s.F(-13, 0), 1.6, s.F(0), 1.2, 58); },
      s => { const { u, o, f, a } = s; // weaves a silk net around the opponent, thread by thread, then pulls it taut
        const n = floor(clamp(s.w2 / .8) * 22), rut = u < s.no ? 1 - .45 * ease((s.w2 - .8) / .2) : .55;
        const P = i => { const t = i * 2.51, z = (i % 4) * 1.4 + .2; return [f.x + cos(t) * 7 * rut, f.y + sin(t) * 7 * rut, z]; };
        if (u >= s.h0 && s.after < .25) for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1); beam(...p, ...q, u < s.no ? .1 : .3, i % 3 ? BAC : HONG); o.kim(p[0], p[1], p[2], s.t * 4 + i, 1.2); }
        for (let i = 0; i < n; i += 1) if (s.once("t" + i)) { burst(...P(i + 1), 6, BAC, { v: 4, s: .18 }); K.sh = max(K.sh, .25); }
        s.me(s.K(0), 0, a + .25 * sin(u * 8) * (u < s.no ? 1 : 0), { nod: -.2, f1: -1.5 - sin(u * 16) * .6, f2: -1.5 + sin(u * 16) * .6, brow: .6 }, "di");
        if (u < s.h0) { o.thoi(...s.K(1, 1.2), 1.6, u * 8, 1.6); o.thoi(...s.K(1, -1.2), 1.6, -u * 8, 1.6); s.cam("mu2a", s.K(3.4, 0), 1.1, s.K(0), 1.2, 46); }
        else if (u < s.no) { o.thoi(...P(n), 1.8, s.t * 12, 1.8); s.cam("mu2b", s.F(-10, 8), 7 - 4 * s.w2, s.F(0), 2, 58, .15 * sin(u)); }
        else { s.ket(BAC, HONG, 1.3); if (s.once("cat")) for (let i = 0; i < 22; i++) burst(...P(i), 8, i % 2 ? BAC : HONG, { v: 9, s: .24, l: .9 }); s.cam("mu2c", s.F(-9, -6), 3, s.F(0), s.fz, 56); } },
      s => { const { u, o, f, a } = s; // leaps before the moon, wraps a silk cocoon that blooms into a flower
        const cao = 8 * ease((u - .8) / 1), trang = [...s.F(8), 11], day = ease((u - s.h0) / (s.no - s.h0 - .4));
        KK.toiD = u < s.no ? .8 : 0; glow(...trang, 9, BAC, .85); glow(...trang, 15, TIM, .35, 3, s.t * .3);
        s.me(s.K(2), cao + .25 * sin(u * 3), a, { nod: u < s.h0 ? -.6 : .3, f1: -2.4 - .4 * sin(u * 10), f2: -2.4 + .4 * sin(u * 10), e: 1, fly: .7, eye: u > s.h0 && u < s.h0 + .8 ? .05 : 1 });
        if (u >= s.h0 && s.after < .15) { const n = floor(24 * day); for (let i = 0; i < n; i++) { const v = i / 23, z = s.fz - 2.6 + 5.6 * v, r = (.5 + 2.8 * vom(v)) * (1 - .18 * ease((s.w2 - .75) * 4)); o.vong(f.x, f.y, max(.1, z), .2 * sin(i * 2 + s.t * 3), .2 * cos(i + s.t * 4), s.t * (i % 2 ? 4 : -4), r); } for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + s.t * 5, x = f.x + cos(t) * 4.4, y = f.y + sin(t) * 4.4, z = s.fz + 2 * sin(t * 1.7 + i); o.thoi(x, y, z, t, 1.5); if (u < s.no) beam(...s.K(2), cao + .9, x, y, z, .025, BAC); } glow(f.x, f.y, s.fz, 5 * day, BAC, .45 + .3 * sin(u * 30) * s.w2); }
        if (u < .8) s.cam("mu3a", s.K(3, 1.5), .7, s.K(0), 1.1, 46); else if (u < s.h0) s.cam("mu3b", s.K(-4, -1), cao * .5 + .5, s.F(4), 9, 60); else if (u < s.no - .6) s.cam("mu3c", s.F(-9, 8), 3.5, s.F(0), s.fz + 1, 56); else if (u < s.no) s.cam("mu3d", s.F(-7, -4), s.fz + 1, s.F(0), s.fz, 48); else { s.ket(BAC, HONG, 1.8); if (s.once("hoa")) for (let i = 0; i < 16; i++) { const t = i * TAU / 16; burst(f.x + cos(t) * 2, f.y + sin(t) * 2, s.fz, 9, i % 2 ? HONG : BAC, { v: 10, g: -1, s: .3, l: 1.6 }); } for (let i = 0; i < 12 && s.after < 1; i++) { const t = i * TAU / 12; o.kim(f.x + cos(t) * 12 * out(s.after), f.y + sin(t) * 12 * out(s.after), s.fz, t, 1.2); } s.cam("mu3e", s.F(-12, 4), 2, s.F(0), 4, 62); } },
    ];

    /* Monkey: staff, rings, peaches */
    CANH.than = [
      s => { const { u, o, f, a, D } = s; // the wish-granting staff grows to prop up the sky then chops down
        const dai = lerp(2.5, D + 4, ease((u - .4) / (s.h0 + .4))), g = u < s.no - .3 ? lerp(PI / 2, PI * .38, ease(s.w2)) : PI * .38 * (1 - clamp((u - s.no + .3) / .3) ** 2), goc = s.K(.6), mui = [...s.K(.6 + cos(g) * dai), max(.3, 1 + sin(g) * dai)];
        if (s.after < .5) { beam(...goc, 1, ...mui, .9, [1, .30, .16]); beam(...goc, 1, ...mui, .4, VANG); for (const e of [0, .08, .92, 1]) glow(lerp(goc[0], mui[0], e), lerp(goc[1], mui[1], e), lerp(1, mui[2], e), 3, VANG, .9); for (let i = 1; i < 8; i++) o.vong(lerp(goc[0], mui[0], i / 8), lerp(goc[1], mui[1], i / 8), lerp(1, mui[2], i / 8), 0, PI / 2 - g, a, 1.15); }
        s.me(s.K(0), u > s.no - .5 && u < s.no ? 2 * vom((u - s.no + .5) / .5) : 0, a, u < s.no - .3 ? { pitch: -.5, f1: -2.8, f2: -2.8, nod: -.3 } : { pitch: .8, f1: -.6, f2: -.6, mouth: 1 });
        if (u < s.h0) s.cam("tn1a", s.K(3.5, -3), .6, s.K(.6), 2 + 3 * s.w1, 56); else if (u < s.no) s.cam("tn1b", s.K(D * .45, 18), 3, s.K(D * .45), 5.5, 62); else { s.ket(VANG, LUA, 1); if (s.once("vet")) for (let i = 2; i < 14; i++) burst(...s.K(i * D / 11), .3, 9, DAT, { v: 5, up: 2.2, s: .3 }); s.cam("tn1c", s.F(5, 8), 1.4, s.F(-1), 1.5, 56); } },
      s => { const { u, o, f, a } = s; // golden headbands drop one by one then tighten
        const n = 7;
        for (let i = 0; i < n; i++) { const w = clamp((u - s.h0 - i * .17 + .25) / .3); if (w <= 0 || s.after > .2) continue; const z = lerp(16, max(.3, s.fz * 2 * (1 - i / n)), w * w), siet = u < s.no - .35 ? 1 : lerp(1, .45, ease((u - s.no + .35) / .3)); o.vong(f.x, f.y, z, .15 * sin(u * 9 + i), .15 * cos(u * 8 + i), u * 6 * (i % 2 ? 1 : -1), (s.R + 1.3) * siet); if (w >= 1 && s.once("v" + i)) { quad(1, f.x, f.y, z, 1, 7, .25, VANG, .7, true); K.sh = .55; } }
        s.me(s.K(0), 0, a, { nod: -.1, f1: -1.9, f2: -1.9, p1: 1.2, p2: 1.2, eye: u < s.no - .35 ? .1 : 1.3, mouth: u > s.no - .35 ? 1 : .2 });
        if (u < s.no) glow(...s.K(.6), 1.4, 1 + 1.5 * sin(u * 20) * .3, VANG, .9);
        if (u < s.h0) s.cam("tn2a", s.K(2.6, .8), 1, s.K(0), 1, 40); else if (u < s.no - .35) s.cam("tn2b", s.F(-8, 3), .5, s.F(0), 3.5, 66); else if (u < s.no) s.cam("tn2c", s.F(-4.5, -3), s.fz + 1, s.F(0), s.fz, 48); else { s.ket(VANG, XANH, 1.3); s.cam("tn2d", s.F(-10, -5), 3, s.F(0), s.fz, 58); } },
      s => { const { u, o, f, a } = s; // a rain of golden staffs builds a palace, immortal peaches fall, the last staff pierces the sky
        const cam = clamp((u - .9) / (s.no - 1.6));
        KK.toiD = u < s.no ? .6 : 0; if (u > .9) for (let i = 0; i < 24; i++) { const w = clamp((cam - i / 30) * 8), t = i * TAU * 5 / 24, r = i % 2 ? 6 : 8.5, x = f.x + cos(t) * r, y = f.y + sin(t) * r; if (w <= 0 || s.after > .5) continue; const z = 22 * (1 - w * w); beam(x, y, z, x, y, z + 7, .24, i % 3 ? VANG : [1, .30, .16]); o.vong(x, y, z + .2, 0, 0, s.t * 3, .5); if (w >= 1 && s.once("c" + i)) { burst(x, y, .3, 10, VANG, { v: 6, up: 2 }); splash(x, y, 1); K.sh = max(K.sh, .45); } }
        if (u < s.no) for (let i = 0; i < 16; i++) { const z = 11 - ((s.t * 3 + i * 1.7) % 11); o.dao(f.x + cos(i * 2.4) * (2 + i % 5), f.y + sin(i * 2.4) * (2 + i % 5), z, s.t * 3 + i, 2.2); }
        s.me(s.K(0), u < .9 ? 0 : 3.5 * ease(u - .9) + .2 * sin(u * 4), a, { nod: -.45, f1: -2.6, f2: -.8, mouth: .8, brow: 1 });
        const chot = clamp((u - s.no + .7) / .7); if (chot > 0 && s.after < .9) { const z = 30 * (1 - chot ** 3); beam(f.x, f.y, z, f.x, f.y, z + 26, 1.3, VANG); for (let i = 0; i < 5; i++) o.vong(f.x, f.y, z + i * 3, 0, 0, s.t * 6, 1.8); }
        if (u < .9) s.cam("tn3a", s.K(2.4, -1.2), .5, s.K(0), 1.4, 46); else if (u < s.h0) s.cam("tn3b", s.F(-17, 0), 2, s.F(0), 6, 64); else if (u < s.no - .7) { const t = a + u * .8; s.cam("tn3c", [f.x + cos(t) * 5, f.y + sin(t) * 5], 1.2, s.F(0), 4, 76); } else if (u < s.no) s.cam("tn3d", s.F(-15, 9), 5, s.F(0), lerp(14, 3, chot), 64); else { s.ket(VANG, LUA, 1.8); s.cam("tn3e", s.F(-13, -7), 6, s.F(0), 3, 58); } },
    ];

    /* Rooster: crowing, feathers, phoenix */
    CANH.dau = [
      s => { const { u, o, f, a } = s; // the sun rises behind, the crow becomes rings of waves
        const mt = [...s.K(-8), 1 + 6 * ease(u / s.no)];
        glow(...mt, 6 + 7 * s.w2, VANG, .8, 3, s.t * .4); glow(...mt, 4, [1, .55, .25], .9);
        s.me(s.K(0), 0, a, u < s.h0 ? { nod: .3, sq: .85 } : { pitch: -.3, nod: -.85, mouth: 1.2, sq: 1.12 });
        if (u >= s.h0 && u < s.no) { const i = floor((u - s.h0) / .17); if (s.once("g" + i)) { vong(...s.K(.8), .5, 14, 1.6, .7, i % 2 ? VANG : TRANG); quad(1, ...s.K(.8), 1.6, .3, 9, .45, VANG, .7); chan(...s.K(.8), 1.6, .05, .5, 1); K.sh = .5; } for (let j = -3; j <= 3; j++) beam(...mt, ...s.F(3, j * 2.6), .3, .05 + .12 * s.w2, VANG); if (random() < .5) o.long(...s.F(rnd(3), rnd(3)), s.fz + rnd(2), 0, s.t * 6, 1); }
        if (u < s.h0) s.cam("du1a", s.K(3, 1), .5, s.K(-1), 1.6, 50); else if (u < s.no) s.cam("du1b", s.F(4, 7), 2, s.K(0), 2, 60); else { s.ket(VANG, TRANG, 1); s.cam("du1c", s.F(8, -2), 1.8, s.K(0), 2.5, 58); } },
      s => { const { u, o, f, a, D } = s; // feathers fan out behind then shoot like arrows
        const xoe = ease(s.w1);
        s.me(s.K(0), 0, a, u < s.h0 ? { sq: .9, g1: 1.2, g2: 1.2, brow: 1 } : { pitch: .3, mouth: 1, g1: 1, g2: 1 });
        for (let i = 0; i < 44; i++) { const g = (i / 43 - .5) * 2.6, r = 2 + (i % 3) * .9, P = s.K(-.8, sin(g) * r * xoe), z = .6 + cos(g) * r * xoe, di = clamp((u - s.h0 - (i % 11) * .11) / .5);
          if (u < .15) continue; if (di <= 0) { o.long(P[0], P[1], z, 0, a, 3, PI / 2 - g); continue; } if (di >= 1) { if (s.after < 0) { const t = i * 2.4; o.long(f.x + cos(t) * s.R * 1.2, f.y + sin(t) * s.R * 1.2, s.fz + sin(i) * 1.5, .2, ang(-cos(t), -sin(t)), 2.6); } if (s.once("tr" + i)) { burst(f.x, f.y, s.fz, 4, LUA, { v: 8 }); K.sh = max(K.sh, .4); } continue; }
          const x = lerp(P[0], f.x, di), y = lerp(P[1], f.y, di), h = lerp(z, s.fz, di) + 2 * vom(di) * (i % 2); o.long(x, y, h, 0, ang(f.x - P[0], f.y - P[1]), 3.2); beam(lerp(P[0], f.x, max(0, di - .2)), lerp(P[1], f.y, max(0, di - .2)), h, x, y, h, .12, LUA); }
        if (u < s.h0) s.cam("du2a", s.K(5, 0), 1.3, s.K(0), 2, 52); else if (u < s.no) s.cam("du2b", s.K(-5, -4), 3.5, s.F(-1), s.fz, 60); else { s.ket(LUA, VANG, 1.3); if (s.once("lv")) for (let i = 0; i < 6; i++) burst(f.x + rnd(3), f.y + rnd(3), s.fz + rnd(2), 14, [1, .3, .15], { v: 6, g: -2, l: 1.6 }); s.cam("du2c", s.F(-8, 7), 2, s.F(0), s.fz, 54); } },
      s => { const { u, o, f, a, D } = s; // a fire phoenix of feathers: spreads wings, beats, dives
        const moc = ease((u - .8) / 1.4), lao = clamp((u - s.no + .9) / .9), p = lerp(-4, D, lao * lao), tam = s.K(p), z = lerp(3 + 6 * moc, s.fz + .5, lao * lao), vo = sin(u * 7) * (1 - lao);
        KK.toiD = u < s.no ? .7 : 0;
        if (u > .8 && s.after < 0) { for (const d of [1, -1]) for (let i = 0; i < 18; i++) { const v = i / 17, q = s.K(p - v * v * 2 - (i % 2), d * (1 + 7 * v) * moc), h = z + sin(v * PI * .8) * 2 + v * vo * 2.4; o.long(q[0], q[1], h, .3, a - d * (.6 + v), 5 - 2 * v); if (i % 3 === 0) { glow(q[0], q[1], h, 3, LUA, .45); hat(q[0], q[1], h - .3, rnd(1), rnd(1), -2, i % 2 ? LUA : VANG, .4, .7, 0); } }
          glow(...tam, z + .6, 5 * moc, VANG, .7, 2, s.t * 4); glow(...s.K(p + 1.4), z + 2, 2, TRANG, .9); for (let i = 0; i < 9; i++) o.long(...s.K(p - 1.5 - i * .45, sin(u * 6 + i) * .4), z - .3 * i, -.5, a + PI, 3.5); }
        s.me(s.K(0), 0, a, { pitch: -.2, nod: -.7, mouth: 1, g1: 1.3, g2: 1.3 });
        if (u < .8) s.cam("du3a", s.K(2.4, .5), .8, s.K(0), 1.1, 40); else if (u < s.h0) s.cam("du3b", s.K(10, 3), 1, s.K(-4), 3 + 6 * moc, 66); else if (lao === 0) s.cam("du3c", s.K(6, -10), 8, s.K(-3), 8, 62); else if (u < s.no) s.cam("du3d", s.F(9, 5), 1.5, tam, z, 66, -.15); else { s.ket(LUA, VANG, 1.9); if (s.after < 1) { beam(f.x, f.y, 0, f.x, f.y, 24, 2.2 * (1 - s.after), LUA); for (let i = 0; i < 6; i++) hat(f.x + rnd(5), f.y + rnd(5), .2, 0, 0, 7 + rnd(3), i % 2 ? LUA : VANG, .5, .8, 0); } s.cam("du3e", s.F(-12, 6), 2.5, s.F(0), 4, 62); } },
    ];

    /* Dog: the pack, howling, moon */
    CANH.tuat = [
      s => { const { u, o, f, a } = s; // three hounds bite in turn from three sides
        for (let i = 0; i < 3; i++) { const t = a + PI + i * TAU / 3, w = clamp((u - s.h0 - i * .3 + .25) / .42), r = lerp(9, -5, w); if (w >= 1) continue; const x = f.x + cos(t) * r, y = f.y + sin(t) * r; o.cho(i, x, y, 2 * vom(w), t + PI, w > 0 ? 3 : 2.4, -.6 * cos(PI * w) * (w > 0 ? 1 : 0)); if (w > .4 && s.once("c" + i)) { slash(f.x, f.y, s.fz + .6, 5, .3, LUA, 1, 1.2); slash(f.x, f.y, s.fz - .6, 5, PI - .3, LUA, -1, 1.2); burst(f.x, f.y, s.fz, 22, VANG, { v: 10 }); K.sh = .9; } }
        s.me(s.K(0), 0, a, u < s.h0 ? { nod: -.7, mouth: 1 } : { pitch: .5, nod: .2, brow: 1 });
        if (u < s.h0) s.cam("tu1a", s.K(2.8, -1.4), .7, s.K(0), 1, 46); else if (u < s.no) { const i = min(2, floor((u - s.h0 + .05) / .3)), t = a + PI + i * TAU / 3 + .5; s.cam("tu1b" + i, [f.x + cos(t) * 10, f.y + sin(t) * 10], 1, s.F(0), s.fz, 52, (i - 1) * .1); } else { s.ket(LUA, VANG, 1); s.cam("tu1c", s.F(-8, 4), 2, s.F(0), s.fz, 54); } },
      s => { const { u, o, f, a } = s; // dogs sit in a circle howling under the moon, the sound waves focus on the middle
        const tr_ = [...s.F(10), 12]; KK.toiD = u < s.no ? .75 : 0; glow(...tr_, 8, BAC, .9); glow(...tr_, 13, XANH, .3, 3, s.t * .2);
        for (let i = 0; i < 10; i++) { const t = i * TAU / 10 + .2, x = f.x + cos(t) * 6.5, y = f.y + sin(t) * 6.5, hien = clamp((u - i * .07) * 4); if (hien <= 0) continue; o.cho(i, x, y, 0, t + PI, 2 * hien, s.after < 0 ? -.55 * ease((u - s.h0 + .3) * 3) : 0);
          if (u >= s.h0 && u < s.no && s.once("h" + i + "_" + floor((u - s.h0) / .45))) vong(x, y, .2, 4, 2, .6, XANH);
          if (u >= s.h0 && u < s.no) beam(x, y, 2, f.x, f.y, s.fz, .03 + .1 * s.w2 * abs(sin(u * 14 + i)), i % 2 ? XANH : BAC); }
        s.me(s.K(-2), 0, a, { pitch: -.3, nod: -.85, mouth: 1.2 });
        if (u >= s.h0 && u < s.no) { quad(1, f.x, f.y, .2, lerp(9, 1, (u * 2.4) % 1), 1, .12, XANH, .5, true); K.sh = max(K.sh, .45 * s.w2); }
        if (u < s.h0) s.cam("tu2a", s.K(-6, 1), .8, s.F(5), 5, 62); else if (u < s.no) s.cam("tu2b", s.F(-6, -12 + 4 * s.w2), 6, s.F(0), 1.5, 58); else { s.ket(XANH, BAC, 1.3); if (s.after < .9) vong(f.x, f.y, 1, 18, 3, .12, BAC); s.cam("tu2c", s.F(-12, 0), 2.5, s.F(0), 3.5, 62); } },
      s => { const { u, o, f, a, D } = s; // a giant celestial dog leaps to bite the moon then slams down
        const trang = [...s.F(3), 15], an = u > s.h0 + .5, w = clamp((u - s.h0 + .5) / 1), xg = clamp((u - s.no + .9) / .9);
        KK.toiD = u < s.no ? (an ? .95 : .6) : 0; if (!an) { glow(...trang, 8, BAC, .95); glow(...trang, 13, XANH, .35, 3, s.t * .2); }
        let p, z, doc; if (xg > 0) { p = s.K(lerp(D * .5, D, xg)); z = lerp(13, 0, xg * xg); doc = .9 * xg; } else { p = s.K(lerp(-6, D * .5, ease(w))); z = lerp(0, 13, ease(w)); doc = -.8 * vom(w * .5) * (w < 1 ? 1 : 0); }
        if (u > 1 && s.after < 0) { o.cho(0, p[0], p[1], z, a, 7.5 * ease((u - 1) * 2), doc); for (let i = 0; i < 4; i++) hat(p[0] + rnd(2), p[1] + rnd(2), z + rnd(3), 0, 0, 2, i % 2 ? TIM : LUA, .6, .5, 0); }
        if (an && s.once("ngoam")) { flash.a = .25; burst(...trang, 90, BAC, { v: 11, g: -3, s: .4, l: 1.4 }); chan(...trang, .1, .8, 1.5); K.sh = 1; }
        if (an && u < s.no) { glow(p[0], p[1], z + 3, 5 + 1.5 * sin(u * 18), BAC, .75); }
        s.me(s.K(0), 0, a, { nod: -.75, mouth: 1 });
        if (u < 1) s.cam("tu3a", s.K(2, .3), 1.1, s.K(0), 1.2, 36); else if (u < s.h0 - .4) s.cam("tu3b", s.K(5, -4), .6, s.K(-6), 4, 66); else if (xg === 0) s.cam("tu3c", s.K(-9, 6), 3, s.F(2), 13, 60); else if (u < s.no) s.cam("tu3d", s.F(-12, -8), 2, [p[0], p[1]], z + 2, 66, .12); else { s.ket(BAC, TIM, 1.9); if (s.after < .8) beam(f.x, f.y, 0, f.x, f.y, 30, 2 * (1 - s.after / .8), BAC); s.cam("tu3e", s.F(-13, 6), 3, s.F(0), 3, 60); } },
    ];

    /* Pig: roundness, herd, kiln fire */
    CANH.hoi = [
      s => { const { u, f, a, D } = s; // curls up and rolls like a ball, rams with three bounces
        const n = min(2, floor(s.w2 * 3)), e = s.w2 * 3 - n, xa = s.K(0), gan = s.F(-s.R), p = n === 0 ? [lerp(xa[0], gan[0], e * e), lerp(xa[1], gan[1], e * e)] : s.F(-s.R - (4 + 2 * n) * vom(e)), z = n === 0 ? 0 : (2 + 2 * n) * vom(e);
        if (u < s.h0) { s.me(xa, .6 * abs(sin(u * 10)), a + u * u * 9, { sq: .7, mouth: .6 }); s.hoa(xa, .2, DAT, 2, 3); s.cam("ho1a", s.K(3.2, 1.4), .6, s.K(0), .9, 46); }
        else if (u < s.no) { s.me(p, z, a + u * 6, { pitch: (u * 22) % TAU, sq: .72, nod: .4 }, "bo"); vong(p[0], p[1], .4, 1.4, .5, .15, VANG); beam(...s.K(0), .2, p[0], p[1], .2, .2, DAT); if (e > .9 && s.once("n" + n)) { quad(2, f.x, f.y, s.fz, 1, 7 + 2 * n, .25, TRANG, 1); burst(f.x, f.y, s.fz, 24, HONG, { v: 10 }); splash(...s.F(-s.R), 2); K.sh = .7 + .2 * n; } s.cam("ho1b", s.K(D * .45, 10), 2, s.K(D * .65), 1.8, 58); }
        else { s.ket(HONG, VANG, 1); s.me(s.F(-5 - 2 * out(s.after * 2)), 3 * vom(s.after / .6), a, { eye: .1, mouth: .8 }); s.cam("ho1c", s.F(-10, -4), 1.4, s.F(0), 1.5, 54); } },
      s => { const { u, o, f, a, D } = s; // a row of earthen piglets sweeps across like a wave
        for (let i = 0; i < 36; i++) { const hang = floor(i / 9), L = (i % 9 - 4) * 1.5 + (hang % 2) * .7, p = -9 - hang * 3 + 14 * max(0, u - .35), q = s.K(p, L); if (p > D + 16 || u < .35) continue; o.con(i, q[0], q[1], .9 * abs(sin(u * 11 + i * .9)), a, 1.8, 1, .15 * cos(u * 11 + i)); if (random() < .1) s.hoa(q, .2, DAT, 1, 3); }
        const cuoi = clamp((u - .8) / .6); s.me(s.K(lerp(0, D - s.R - 2, ease((u - s.h0) / (s.no - s.h0)))), 1.6 * cuoi * (s.after < 0 ? 1 : 0), a, { nod: -.3, mouth: 1, brow: 1 }, "di", { spd: 9 });
        if (u >= s.h0 && u < s.no) K.sh = max(K.sh, .45);
        if (u < s.h0) s.cam("ho2a", s.K(5, 0), 1.2, s.K(-6), 1.6, 62); else if (u < s.no) s.cam("ho2b", s.F(9, 7), 3.5, s.F(-4), 1, 62, -.08); else { s.ket(VANG, HONG, 1.3); s.cam("ho2c", s.F(-9, 8), 3, s.F(0), 1.5, 58); } },
      s => { const { u, o, f, a, D } = s; // a giant divine pig appears amid the kiln's ring of fire and stomps into an explosion
        const moc = ease((u - .9) / 1.2), nhay = clamp((u - s.h0) / (s.no - s.h0)), xa = s.K(-4), p = [lerp(xa[0], f.x, ease(nhay)), lerp(xa[1], f.y, ease(nhay))], z = lerp(-4 + 4 * moc, 0, nhay) + 15 * vom(nhay);
        KK.toiD = u < s.no ? .65 : 0;
        if (u > .9 && s.after < .9) o.con(0, p[0], p[1], s.after < 0 ? z : -5 * s.after, a, 6, 0, nhay > 0 && nhay < 1 ? lerp(-.3, .4, nhay) : 0);
        for (let i = 0; i < 14 && u > 1.2; i++) { const t = i * TAU / 14 + s.t * .6, x = f.x + cos(t) * 6.5, y = f.y + sin(t) * 6.5, h = (2.5 + 1.5 * sin(u * 13 + i * 2)) * clamp((u - 1.2) * 2) * (1 - s.w3); beam(x, y, 0, x, y, h, .28, LUA); if (random() < .25) hat(x, y, h, rnd(1), rnd(1), 3 + rnd(2), i % 2 ? LUA : VANG, .4, .8, 0); }
        s.me(s.K(0, 3), 0, a, { nod: -.6, mouth: 1 });
        if (u < .9) s.cam("ho3a", s.K(2.4, 4), .8, s.K(0, 3), 1.1, 42); else if (u < s.h0) s.cam("ho3b", s.K(6, 2), .5, s.K(-4), 2 + 3 * moc, 66); else if (u < s.no) s.cam("ho3c", s.F(-4, 16), 3, [p[0], p[1]], z * .8 + 2, 66); else { s.ket(LUA, VANG, 1.9); if (s.once("dat")) for (let i = 0; i < 20; i++) { const t = i * TAU / 20; burst(f.x + cos(t) * 5, f.y + sin(t) * 5, .3, 8, i % 2 ? DAT : LUA, { v: 7, up: 2.2, s: .4, l: 1.3 }); } s.cam("ho3d", s.F(-14, -8), 6 + 2 * s.w3, s.F(0), 2, 60); } },
    ];

    /* Rat level 3 (levels 1, 2 in rat3d.js): the rat swarm coils into a whirlwind, packs into a giant ball and slams down */
    CANH.chuot = [null, null,
      s => { const { u, o, f, a } = s;
        const loc = ease((u - .6) / 1.4), chum = ease((u - s.h0 - .4) / .7), roi = clamp((u - s.no + .45) / .45), tam = lerp(11, s.fz, roi * roi);
        KK.toiD = u < s.no ? .5 : 0;
        for (let i = 0; i < 180; i++) { const v = i / 180, t = i * 2.4 + s.t * (5 - 2 * v), r = (1.6 + 5.5 * v) * loc + 9 * (1 - loc), z = v * 11 * loc; if (u < .6) break;
          const e = (i * .618 % 1) * 2 - 1, rc = Math.sqrt(1 - e * e) * 3.3, qx = f.x + cos(t) * rc, qy = f.y + sin(t) * rc, qz = tam + e * 3.3;
          if (s.after < 0) o.con(i, lerp(f.x + cos(t) * r, qx, chum), lerp(f.y + sin(t) * r, qy, chum), max(0, lerp(z, qz, chum)), t + PI / 2, 1.05, 1, -.2);
          else { const d = 3 + out(s.after) * (6 + i % 7); o.con(i, f.x + cos(t) * d, f.y + sin(t) * d, max(0, s.fz + e * 3 + 6 * s.after - 9 * s.after * s.after), ang(cos(t), sin(t)), clamp((1.3 - s.after) * 2), 1, -.4); } }
        if (u > s.h0 && s.after < 0) glow(f.x, f.y, tam, 9 * chum, VANG, .35, 3, s.t * 3);
        s.me(s.K(0), 0, a, { nod: -.6, mouth: 1, h1: .6, h2: .6 }, "ngoi");
        if (u < .6) s.cam("ch3a", s.K(2.2, .6), .7, s.K(0), .9, 40); else if (u < s.h0) s.cam("ch3b", s.F(-13, 6), 1.2, s.F(0), 4, 66); else if (u < s.h0 + .5) s.cam("ch3c", s.F(.2, .2), .8, s.F(0), 8, 84, u); else if (u < s.no) s.cam("ch3d", s.F(-12, -10), 3, s.F(0), tam * .7, 62); else { s.ket(VANG, HONG, 1.8); s.cam("ch3e", s.F(-13, 5), 6, s.F(0), 2, 60); } },
    ];

    return function (id, dt, A, cut, o) { const s = dung(dt, A, cut, o), mau = MAU_[id]; A.tc.mau = mau; CANH[id][A.tc.cap - 1](s); };
  };
  /** two colors per animal: hits and bursts share them (ultimates3d.js) */
  const MAU_ = { suu: [[.80, .58, .34], [1, .82, .50]], dan: [[1, .55, .16], [1, .82, .40]], thin: [[.55, .88, 1], [.90, .97, 1]], ti: [[.72, .95, .35], [.70, .46, 1]], ngo: [[1, .50, .16], [1, .84, .36]], mui: [[.82, .88, 1], [1, .60, .80]], than: [[1, .82, .34], [.60, .95, .86]], dau: [[1, .42, .14], [1, .80, .32]], tuat: [[.62, .80, 1], [1, .66, .30]], hoi: [[1, .52, .64], [1, .66, .26]], chuot: [[1, .78, .30], [1, .60, .70]] };
  root.HTuyetRieng.TEN = TEN;
})(typeof self !== "undefined" ? self : this);
