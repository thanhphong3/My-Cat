/* Cinematic script for the Pig (Hợi) chapter (playing the sleepy Piglet). How to write: kichban/README.md. Unrelated to web/spirits.js. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, mua, NE, NHAY, BAT, LIEN, HAT, TRA, GIU, CHUONG, LAO, NEN, CK, TICH, DON } = R;
  const LAN = vao => L("LĂN!", vao, 1.0, 1.3, { cham: [[.05, .55, .4]], hut: .06 }), TINH = (label, vao) => J(label, vao, 1.0, 1.1, [[.2, 1, 0]], { hut: .2 });

  /* ------------------------------------------------------------ the chapter's shared kit */
  const chung = S => {
    const { meoO, TU, ease, PH, TAU } = S;
    /** splits one beat into three shots: waiting for input (u: lead-in 0→1, q: circle), pressed (t), missed (t) */
    const nhip_ = (cho, trung, hong) => () => { const s = S.s; if (s.cho) cho(s.dan ? ease(s.t / s.nh.vao) : 1, s.dan ? 0 : s.q); else if (s.hong) hong(s.t); else trung(s.t); };
    /** pig roll: curls up and spins around itself */
    const lan = (x, y, v, z = 0) => meoO(x, y, z, PH, v > 0 && v < 1 ? { p: { ...TU.quy, pitch: .95, sq: .8, eye: .3 }, spin: TAU * 2 * v } : { p: TU.thu(.4) });
    /** pig ram: head down, charging snout first */
    const ui = (x, y = 0, z = 0) => meoO(x, y, z, PH, { p: { ...TU.bo, nod: .4, pitch: 1.15 } });
    /** how far the eyelids droop (0 open, 1.4 shut); call after meoO */
    const mi = v => { S.m.mT = v; };
    /** the pig lies asleep */
    const ngu = (x, y, o = {}) => meoO(x, y, 0, o.a ?? PH, { p: { pitch: 1.34, roll: .3, z: -.13, sq: .98 + .03 * Math.sin(S.t * 2.2), f1: -2.75, f2: -2.55, e: 1, eye: .03, ear: 0, nod: .16, tilt: .5, amp: .04, fly: 1.1, mouth: .25 + .25 * Math.sin(S.t * 2.2) } });
    /** wraps every scene so eyelids, bricks and clay figures don't leak from the previous one */
    const sach = f => (...a) => { S.m.mT = 0; S.m.tinh = 0; S.A.gach = []; S.A.hinhN = []; S.b.vo = 0; f(...a); };
    const boc = c => { for (const k in c.hoi) c.hoi[k] = c.hoi[k].map(sach); c.ket = c.ket.map(sach); c.ra = sach(c.ra); return c; };
    return { nhip_, lan, ui, mi, ngu, boc };
  };

  /* ============================================================ The Kiln
     breathes fire (throw clay into bricks, hide until it chokes) → flying coals → fireball (ram it back) → stomp when sleepy → smoke column, kiln door.
     Finisher: hide through the last blast, plug the mouth with clay, slam the door, ram the chimney lid shut; the kiln burps a round smoke puff and the pottery is fired. */
  R.them("lonung", {
    kt: { R: 1.5, H: 1.5, Z: 0, X: 2.6, M: 1.7, xa: 6.2, khi: 3.0, nz: 1.9, dan: "lua" },
    hoi: [
      { id: "lonung_tho", pha: 1, mau: .17, nhip: [K("NÉM ĐẤT!", 1.7, 1.0, 1.2, [[.5, 1, 0]], { hut: .2 }), GIU(.5), LIEN("ỦI LÚC NÓ NGHẸN!")] },
      { id: "lonung_than", pha: 1, mau: .17, nhip: [LAN(1.7), CHUONG("NẶN CỤC TO!")] },
      { id: "lonung_cuc", pha: 2, mau: .16, nhip: [TRA(1.5), TRA(.1), HAT, NEN] },
      { id: "lonung_dam", pha: 2, mau: .17, nhip: [NHAY(1.8), TINH("MỞ MẮT!", .5), K("HÚC THẲNG!", .4, .95, 2.3, [[.16, 6, 2]], { cham: [[0, .14, .5]], hut: .2 })] },
      { id: "lonung_khoi", pha: 3, mau: .19, nhip: [LAN(1.9), J("GẠT CỬA!", .4, .9, .8, [[.05, 2, 1]], { hut: .12 }), LAO] },
    ],
    ket: [TICH(2.8, .6), CK("K", "NÉM VÀO MIỆNG LÒ!", .7, 1.0, 1.6, [[.45, 2, 2]]), CK("J", "SẬP CỬA LÒ!", .5, .9, 1.4, [[.25, 2, 2]]), CK("J", "ỦI NẮP ỐNG KHÓI!", .9, 1.1, 10.5, [[.45, 3, 2], [2.0, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "NÉM ĐẤT!": "THROW CLAY!", "ỦI LÚC NÓ NGHẸN!": "RAM WHILE IT CHOKES!", "LĂN!": "ROLL!", "NẶN CỤC TO!": "MAKE A BIG LUMP!", "MỞ MẮT!": "EYES OPEN!", "HÚC THẲNG!": "HEAD-BUTT!", "GẠT CỬA!": "KNOCK THE DOOR ASIDE!", "NÉM VÀO MIỆNG LÒ!": "CLOG ITS MOUTH!", "SẬP CỬA LÒ!": "SLAM THE KILN DOOR!", "ỦI NẮP ỐNG KHÓI!": "CAP THE CHIMNEY!" },

    canh: S => {
      const { bo, ke, song, ne, lien, hat_, tra, chuong, giu, gat, laoX, may, xoayM, vaiM, meoO, chay, cu, cuNang, cot, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, hoaMua,
        C, K: CAM, quad, burst, splash, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, dan, TU } = S;
      const { nhip_, lan, ui, mi, ngu, boc } = chung(S);
      const LUA = [1, .56, .18], DAT = [.70, .40, .28], KHOI = [.55, .48, .48];
      const lo = (x, o = {}) => bo(x, o);
      /** the kiln's fire stream toward the pig; chan: fire stops where the brick stands */
      const lua = (x, k = 1, chan) => { const x0 = x - 1.8; for (let i = 0; i < 9 * k; i++) { const v = 13 + 6 * random(), q = chan === undefined ? .7 : max(.08, (x0 - chan) / v); hat(x0 + rnd(.3), rnd(.3), 1.0 + rnd(.3), -v, rnd(3.4), 1 + rnd(1.6), i % 3 ? LUA : [1, .86, .46], .55 + .6 * random(), q, .4, .1); } glow(x0, 0, 1.1, 3 * k, LUA, .7); if (chan !== undefined) for (let i = 0; i < 2; i++) hat(chan + .4, rnd(1), 1.4 + rnd(.5), rnd(2), rnd(6), 3 * random(), LUA, .34, .45, -2); };
      const gach = (x, y = 0, do_ = false) => S.A.gach.push({ x, y, t: .5, do: do_ ? 1 : 0 });
      const cucDat = (p, k = 1) => { glow(...p, 1.6 * k, DAT, .9); quad(2, ...p, .3 * k, .9 * k, .06, DAT, .9); hat(p[0], p[1], p[2], rnd(1), rnd(1), 0, DAT, .35 * k, .3, -5); };
      const khoi = (x, y, z, n = 1, s = .8) => { for (let i = 0; i < n; i++) hat(x + rnd(.4), y + rnd(.4), z, rnd(.5), rnd(.5), 1.4 + random(), KHOI, s, 1.8, .2, 0); };

      return boc({
        ra: w => { const u = ease(w / 1.0), z = 9 * (1 - u * u); lo(4.4, { z, st: w > 1.4 ? "gam" : "nghi", k: 1 }); if (qua(2.95)) { ke("nen", { to: true }); tieng("damda", 1, .5); CAM.sh = max(CAM.sh, 1); burst(4.4, 0, .3, 70, DAT, { v: 9, s: .3, l: .9, g: -8 }); } if (qua(3.5)) { tieng("phunlua", .8, .8); quad(1, 3, 0, 1, .5, 8, .7, LUA, .9); } },

        hoi: {
          lonung_tho: [
            // throw clay ahead, it bakes hard into a wall
            nhip_((u, q) => { lo(3.6, { st: "tho", loai: "gio", k: u }); if (qua(.3)) { ke("bao", { loai: "gio" }); tieng("ne", 1, .45); } for (let i = 0; i < 3; i++) if (u > .3) hat(3.6 - 4 * random(), rnd(3), .5 + 2 * random(), 6, rnd(1), rnd(1), [.9, .7, .5], .16, .35, 0, 0); meoO(-4, 0, 0, PH, { p: TU.tu(q) }); chuanBi(); may("a", [-5.8 + .4 * q, -3.0, 1.1], [1.0, 0, 1.7], 58, { lia: .4, net: .08, nghieng: -.05 * q }); },
              t => { lo(3.6, { st: "tho", loai: "gio", k: 1 }); const u = clamp(t / .4); meoO(-4 + .4 * out(t * 4), 0, 0, PH, { p: TU.dam }); if (u < 1) cucDat([lerp(-3.4, -1.4, u), 0, 1.0 + 1.4 * sin(PI * u)], 1.4); else { gach(-1.4); if (qua(.42)) { ke("nung"); tieng("damda", .8, 1); burst(-1.4, 0, .5, 24, DAT, { v: 5, s: .22, l: .6, g: -8 }); } } may("b", [-4.6, -4.8, 1.2], [-.8, 0, 1.1], 56, { lia: .2, net: .1 }); },
              t => { lo(3.6, { st: "tho", loai: "gio", k: 1, fired: true }); lua(3.6, 1.4); vang(-7, -.4); ngaM(-7, -.4); }),
            giu({ mx: -2.8, tx: -.6, Rm: 8.2, p: { ...TU.quy, pitch: .9 }, boss: u => { lo(3.6, { st: "tho", loai: "gio", k: 1, fired: u > .4 }); gach(-1.4, 0, u > .4); if (u > .4) lua(3.6, 1, -1.4); if (qua(.3)) { ke("ra", { loai: "gio" }); tieng("phunlua", 1, .9); } },
              ep: q => { lo(3.6, { st: "tho", loai: "gio", k: 1, fired: true }); gach(-1.4, 0, true); lua(3.6, 1.3 - .4 * q, -1.4); if (random() < .3 * q) khoi(1.8, 0, 1.2); },
              vo: u => { lo(3.6 + .3 * rnd(1) * (1 - u), { st: "choang" }); gach(-1.4); if (qua(.1)) { ke("nghen", { x: 3.6, y: 0 }); tieng("choang", 1, .8); } khoi(2.0, 0, 1.2, 1, 1.2 * (1 - u * .5)); } }),
            lien({ cho: () => { lo(3.6, { st: "loang" }); khoi(3.6, 0, 3.8); } })],

          lonung_than: [
            nhip_((u, q) => { lo(3.8, { st: "than", loai: "mua", k: u }); if (qua(.2)) ke("bao", { loai: "mua" }); meoO(-3.6, 0, 0, PH, { p: TU.thu(1.3 * q) }); for (let i = 0; i < 4; i++) S.A.h.push({ id: 700 + i, k: "tron", src: "than", x: [-3.6, -4.8, -2.3, -3.3][i], y: [0, .8, .4, -1.2][i], r: 1.3, t: clamp(.15 + .35 * u + .45 * q * q - .04 * i, .02, .97), T: 1 }); may("a", [-7.2 + .8 * q, -3.6, 4.4 - 2.6 * q], [-2.8, 0, .9], 58, { lia: .4, net: .05, nghieng: .06 }); },
              t => { lo(3.8, { st: "met" }); const v = clamp(t / .7); lan(lerp(-3.6, -.6, out(v)), -.4 * sin(PI * v), v); if (qua(0)) { ke("ra", { loai: "mua" }); tieng("ne", 1, .8); } if (qua(.12)) { for (const [x, y] of [[-3.6, 0], [-4.8, .8], [-2.3, .4], [-3.3, -1.2]]) { cot(x, y, .6, 2.4, .8, LUA); burst(x, y, .3, 18, LUA, { v: 6, s: .22, l: .7, g: -9 }); } cuNang(-3.6, 0, .6, LUA, .7); tieng("damda", .9, .9); } if (random() < .7 && v < 1) burst(S.m.x - .4, S.m.y, .1, 3, [.66, .52, .40], { v: 2, s: .26, l: .5 }); may("b", [-3.2 + 1.6 * ease(t / .9), -4.8, .7], [-2.0 + 1.2 * ease(t / .9), 0, .9], 58, { lia: .1, net: .08 }); },
              t => { lo(3.8, { st: "gam" }); if (qua(.3)) cot(-3.6, 0, 1, 3, .9, LUA); vang(-6, -.6); ngaM(-6, -.6); }),
            chuong({ cho: (x, q) => { lo(x, { st: "loang" }); if (q < 1) cucDat([-4.0, -1.45, 1.6], .5 + 2.2 * q); } })],

          lonung_cuc: [
            tra(0, { dau: (x, u) => { lo(x, { st: "cuc", loai: "dan", k: u }); if (qua(.2)) ke("bao", { loai: "dan" }); }, nem: x => lo(x, { st: "cuc", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("phunlua", .7, 1.4); } }),
            tra(1, { dau: (x, u) => lo(x, { st: "cuc", loai: "dan", k: u }), nem: x => lo(x, { st: "cuc", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("phunlua", .7, 1.6); } }),
            hat_({ x: 3.6, cho: () => { lo(3.6, { st: "met" }); khoi(3.6, 0, 3.8); } }), () => S.nen(true)],

          lonung_dam: [
            // the kiln stomps, the pig jumps the wave
            ne("nhay", { may: u => may("a", [-3.0 - 1.6 * u, -6.0, .5], [2.4, 0, 3.0 - .8 * u], 62, { net: .06, nghieng: .06 }), dan: u => { lo(3.6, { st: "nhay", loai: "dam", k: u, z: 2.8 * sin(PI * .5 * u) }); if (qua(.2)) ke("bao", { loai: "dam" }); S.A.h.push({ id: 710, k: "tron", src: "lo", x: 3.6, y: 0, r: 3.4, t: u, T: 1 }); }, toi: q => { lo(3.6, { st: "nhay", loai: "dam", k: 1, fired: true, z: 2.8 * max(0, 1 - 2.4 * q) }); if (q > .42) song(3.6, 0, lerp(1, 7.4, (q - .42) / .58)); if (qua(.6)) { tieng("damda", 1, .5); CAM.sh = max(CAM.sh, .9); } }, qua: T => { lo(3.6, { st: "nhay", loai: "dam", k: 1, fired: true }); song(3.6, 0, 7.4 + 10 * T); if (qua(0)) { ke("ra", { loai: "dam" }); burst(3.6, 0, .3, 50, DAT, { v: 9, s: .3, l: .8, g: -8 }); } } }),
            // fighting on gets you sleepy: wake before the eyelids close
            nhip_((u, q) => { lo(3.6, { st: "cua", loai: "quat", k: .3 * u + .7 * q }); meoO(-2.6, 0, 0, PH, { p: { ...TU.quy, pitch: .4, nod: .15 + .3 * u, eye: 1 - .8 * u, ear: -.3 } }); mi(.35 * u + .9 * q); may("b", [-5.0, -2.0, 1.3], [1.0, 0, 1.5], 54, { lia: .5, net: .2, nghieng: .09 * sin(S.t * 1.6) }); },
              t => { lo(3.6, { st: "met" }); meoO(-2.6, 0, .5 * sin(PI * clamp(t / .4)), PH, { p: { ...TU.da, pitch: -.3, eye: 1.2 } }); mi(.9 * max(0, 1 - t * 5)); if (qua(.2)) { ke("tinh"); tieng("hoanhao", 1, 1.2); } may("b", [-4.6, -2.2, 1.1], [-2.0, 0, 1.3], 44, { lia: .12, net: .25 }); },
              t => { lo(3.6, { st: "cua", loai: "quat", k: 1, fired: t > .25 }); if (t < .3) { meoO(-2.6, 0, 0, PH, { st: "di", p: { pitch: 1.42, nod: .45, eye: .05, f1: -2.5, f2: -2.3, e: 1 } }); mi(1.4); } else { vang(-6.6, -.4, [-2.6, 0, .4]); } if (qua(.3)) { ke("vapnga"); tieng("truot", 1, .8); } if (t >= .3) ngaM(-6.6, -.4); else may("b", [-5.0, -2.0, 1.0], [-1.0, 0, 1.0], 54, {}); }),
            () => S.dam()],

          lonung_khoi: [
            nhip_((u, q) => { lo(4.0, { st: "khoi", loai: "loc", k: u }); if (qua(.2)) ke("bao", { loai: "loc" }); meoO(-3.6, 0, 0, PH, { p: TU.thu(1.2 * q) }); const g = .4 * u + .6 * q; for (let i = 0; i < 3; i++) { const x = [-3.6, -1.4, -5.4][i], y = [0, .9, -.6][i]; S.A.h.push({ id: 720 + i, k: "loc", kieu: "khoi", x, y, r: 1.3, t: .9 * g, T: .9, L: 6 }); } may("a", [-8.0, -3.8, 3.0 - q], [-1.6, 0, 1.8], 60, { lia: .4, net: .05 }); },
              t => { lo(4.0, { st: "khoi", loai: "loc", k: 1, fired: true }); const v = clamp(t / .65); lan(lerp(-3.6, -.8, out(v)), -1.1 * sin(PI * v), v); if (qua(0)) { ke("ra", { loai: "loc" }); tieng("phunlua", .8, .7); } for (let i = 0; i < 3; i++) { const x = [-3.6, -1.4, -5.4][i], y = [0, .9, -.6][i]; S.A.h.push({ id: 720 + i, k: "loc", kieu: "khoi", x, y, r: 1.3, t: .9 + t, T: .9, L: 6 }); khoi(x, y, .5 + 3 * random(), 1, 1.0); } xoayM("b", [-2.0, 0, 1.4], -.7 + .5 * t, 6.4, 1.4, 60, { lia: .15, net: .08, nghieng: .07 }); },
              t => { lo(4.0, { st: "khoi", loai: "loc", k: 1, fired: true }); khoi(-3.6, 0, 1, 3, 1.4); vang(-6.6, .4); ngaM(-6.6, .4); }),
            gat(0, { toi: (x, u) => lo(x, { st: "nghi", spd: 4, di: 4 }), dom: (x, i, k, fired) => { lo(x, { st: "cua", loai: "quat", k, fired, s: 1 }); if (!fired) glow(x - 1.4, -.9, 1.1, 1.8 + k, LUA, .7); }, no: () => { ke("ra", { loai: "quat" }); tieng("damda", .9, 1.2); } }),
            laoX()],
        },

        ket: [
          // 1. the last and longest blast: hide behind a three-brick wall and endure
          () => { const s = S.s, q = s.hong ? 0 : s.dan ? 0 : s.q; const boss = () => lo(3.4, { st: "tho", loai: "gio", k: 1, fired: true }); if (s.hong) { truot(() => { boss(); lua(3.4, 1.5); }, -6.5); return; }
            boss(); gach(-1.2, 0, true); if (q > .35) gach(-1.5, 1.2, true); if (q > .65) gach(-1.5, -1.2, true); lua(3.4, s.dan ? ease(s.t / 1.2) * 1.3 : 1.4 - .9 * q, -1.2); meoO(-2.8, 0, 0, PH, { p: { ...TU.quy, pitch: .9, eye: .3, roll: .05 * sin(S.t * 21) } }); if (s.k.held) { CAM.sh = max(CAM.sh, .2); khi(-2.8, 0, -.1, 1.2 + q, mauKhi(), .3 + .4 * q); } if (q > .6) khoi(1.6, 0, 1.2, 1, q);
            xoayM("a", [-.4, 0, 1.4], -1.25 + 1.0 * q, 6.8 - .6 * q, 1.0 + 1.0 * q, 60, { lia: .5, net: .05 }); },
          // 2. the kiln chokes and gasps: throw a huge lump of clay in
          () => { const s = S.s, boss = () => lo(3.4, { st: "met" }); if (s.cho) { boss(); khoi(3.4, 0, 3.8); gach(-1.2); meoO(-2.8, -.2, 0, PH, { p: TU.tu(s.q) }); cucDat([-2.8, -1.4, 1.6], .5 + 2.6 * s.q); chuanBi(); may("b", [-5.2, -3.0, .6], [1.2, 0, 1.6], 56 - 6 * s.q, { lia: .4, net: .12, nghieng: -.07 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const u = clamp(s.t / .45); meoO(-2.8, -.2, 0, PH, { p: TU.dam }); gach(-1.2); if (u < 1) { lo(3.4, { st: "met" }); const p = [lerp(-2.4, 1.9, u), lerp(-.8, 0, u), 1.2 + 2.2 * sin(PI * u)]; cucDat(p, 2.6); may("c", [p[0] - 3.2, p[1] - 2.6, p[2]], [p[0] + 1.6, 0, p[2] - .2], 60, { lia: .1, net: 0 }); return; }
            lo(3.4 + rnd(.08), { st: "choang" }); if (qua(.45)) { chot(1.8, -.3, 1.1, 1.3, C.kem); tieng("damda", 1, .7); burst(1.8, 0, 1.0, 50, DAT, { v: 9, s: .3, l: .9, g: -9 }); } khoi(3.4, 0, 3.8, 3, 1.1); glow(3.4, 0, 3.8, 2.6, LUA, .5); may("d", [.2, -4.8, 1.4], [2.6, 0, 1.9], 56, { lia: .15, net: .1 }); },
          // 3. ram the iron door so it slams shut
          () => { const s = S.s, boss = () => lo(3.4, { st: "cua", loai: "quat", k: 1, s: -1 }); if (s.cho) { lo(3.4, { st: "cua", loai: "quat", k: s.dan ? ease(s.t / .5) : 1, s: -1 }); ui(-2.2 - .5 * s.q, -1.0); chuanBi(); may("e", [-4.0, -3.8, .5], [2.0, -.8, 1.1], 58, { lia: .35, net: .1, nghieng: .06 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const g = out(s.t / .25); ui(lerp(-2.7, 1.4, g) - 1.2 * out((s.t - .35) / .6), -1.0, .5 * sin(PI * clamp((s.t - .35) / .6))); vet(0, S.m.x - .6, -1.0, .7, .7, mauKhi()); lo(3.4, { st: "cua", loai: "quat", k: max(0, 1 - s.t * 5), fired: true, s: -1 }); if (qua(.25)) { chot(2.0, -1.3, 1.0, 1.2, C.kim); tieng("choang", 1, .5); burst(2.0, -1.4, 1.0, 34, LUA, { v: 10, s: .22, l: .6, g: -8 }); } if (s.t > .3) khoi(3.4, 0, 3.8, 4, 1.3); may("f", [-.6, -5.4, .9], [2.4, -.4, 1.6], 54, { lia: .15, net: .1, nghieng: -.08 }); },
          // 4. jump and ram the chimney lid; the kiln burps a round puff, pottery is fired, clay figures smile; the pig yawns but keeps its eyes open
          () => { const s = S.s, boss = () => lo(3.4, { st: "choang", z: 0 }); if (s.cho) { boss(); khoi(3.4, 0, 4, 3, 1.2); meoO(-1.0, 0, 0, PH, { p: TU.thu(1.6 * s.q) }); khi(-1.0, 0, -.1, 1.4 + 1.4 * s.q, mauKhi(), .4 + .6 * s.q); chuanBi(); may("g", [-3.6 + .6 * s.q, -4.0, .45], [2.4, 0, 2.6 + 1.2 * s.q], 60, { lia: .4, net: .1, nghieng: -.09 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < .45) { const w = t / .45; boss(); ui(lerp(-1.0, 3.4, w), -.2, lerp(0, 4.6, w) + 1.2 * sin(PI * w)); vet(0, S.m.x - .5, 0, S.m.z + .3, .8, mauKhi()); vach(1, 1); may("h", [-2.0, -5.2, 1.4], [2.2, 0, 3.2], 68, { net: 0, nghieng: .08 }); return; }
            if (t < 2.0) { const v = t - .45; lo(3.4, { st: "choang", z: 0 }); meoO(lerp(3.4, 0, out(v / 1.2)), -.6, 4.6 * max(0, 1 - (v / 1.2) ** 2), PH, { p: v < 1.2 ? TU.da : TU.dap, spin: v < 1.2 ? -TAU * ease(v / 1.2) : 0 }); if (qua(.46)) { chot(3.4, -.3, 4.0, 1.5, C.kem); tieng("damda", 1, .45); } khoi(3.4 + rnd(.6), 0, 1.0, 2, .9); may("i", [-2.6 - v, -6.6, 2.4], [2.4, 0, 2.4], 60, { lia: .2, net: .04 }); return; }
            const v = t - 2.0;
            if (v < 2.6) { lo(3.4, { st: "yen" }); if (qua(2.6)) { tieng("phunlua", .5, .5); } const r = .6 + 1.2 * v, z = 4.2 + 1.5 * v; if (v > .6) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; hat(3.4 + r * cos(a), r * sin(a) * .6, z, 0, 0, .5, [.82, .76, .74], .5, .25, 0, 0); } meoO(-.2, -.4, 0, PH, { p: { ...TU.khoe, nod: -.35 } }); may("j", [-3.2, -5.0, 1.0], [2.0, 0, 3.0 + .7 * v], 56, { lia: .5, net: .1 }); return; }
            lo(3.4, { st: "yen" }); glow(2.0, 0, .9, 3.2 + .2 * sin(S.t * 5), LUA, .5); if (random() < .25) hoaMua(3.0, 0, 1, C.kim);
            for (let i = 0; i < 4; i++) S.A.hinhN.push({ x: [.6, 1.4, 4.8, 5.6][i], y: [-1.6, -2.3, -1.8, -.9][i], t: 1 }); if (qua(4.8)) tieng("nosen", .7, .8);
            meoO(-1.2, -.6, 0, v < 6 ? PH : PH - .5 * ease(v - 6), v < 4 ? { st: "di", p: { ...TU.khoe, nod: -.1 } } : { st: "ngoi", p: { mouth: v > 4.4 && v < 5.6 ? sin(PI * (v - 4.4) / 1.2) : 0, eye: v > 4.4 && v < 5.6 ? .1 : 1, nod: v > 4.4 && v < 5.6 ? -.3 : .02, ear: -.3 } });
            if (v < 5.6) may("k", [-3.6 + .3 * (v - 2.6), -5.6, 1.7], [1.4, -.8, 1.1], 50, { net: .2 }); else xoayM("l", [-1.0, -.5, 1.0], -PH + .3 - .1 * (v - 5.6), 4.8 + .7 * (v - 5.6), 1.4 + .4 * (v - 5.6), 52, { lia: 1.4, net: .2 });
          },
        ],
      });
    },
  });

  /* ============================================================ The Three Hearth Uncles
     tongs → three stones rolling → flying paper → tossed ash (sleepy, then drop all three brushes) → full ledger read aloud.
     Finisher: pretend to sleep so the three lean in, spring up and knock each brush away; they sit panting in the ash and ask why the dark circles. */
  R.them("daurau", {
    kt: { R: 2.1, H: 1.0, Z: 0, X: 3.0, M: 1.4, xa: 6.4, khi: 2.8, nz: 1.6, dan: "giay" },
    hoi: [
      { id: "daurau_kep", pha: 1, mau: .17, nhip: [LAN(1.7), J("ỦI ÔNG CẦM KẸP!", .4, .9, 2.0, [[.25, 4, 2]], { hut: .2 })] },
      { id: "daurau_lan", pha: 1, mau: .17, nhip: [NHAY(1.8), NHAY(.2), HAT, NEN] },
      { id: "daurau_giay", pha: 2, mau: .16, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("LẤP SỔ!")] },
      { id: "daurau_but", pha: 2, mau: .17, nhip: [TINH("TỈNH NÀO!", 1.8), J("RƠI BÚT MỘT!", .4, .85, .8, [[.14, 2, 1]]), J("RƠI BÚT HAI!", .1, .8, .8, [[.14, 2, 1]]), K("RƠI BÚT BA!", .1, .85, 2.2, [[.14, 4, 2]])] },
      { id: "daurau_doc", pha: 3, mau: .19, nhip: [NHAY(1.9), BAT(.4), LAO] },
    ],
    ket: [TICH(3.0, .5), CK("K", "BẬT DẬY!", .3, .9, 1.5, [[.3, 1, 2]]), CK("L", "LĂN QUA ÔNG NỮA!", .4, .9, 1.5, [[.35, 2, 2]]), CK("K", "CÂY BÚT CUỐI!", .8, 1.1, 10.5, [[.4, 3, 2], [1.6, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "LĂN!": "ROLL!", "ỦI ÔNG CẦM KẸP!": "RAM THE ONE WITH TONGS!", "LẤP SỔ!": "BURY THE BOOKS!", "TỈNH NÀO!": "WAKE UP!", "RƠI BÚT MỘT!": "PEN ONE DOWN!", "RƠI BÚT HAI!": "PEN TWO DOWN!", "RƠI BÚT BA!": "PEN THREE DOWN!", "BẬT DẬY!": "SPRING UP!", "LĂN QUA ÔNG NỮA!": "ROLL INTO THE NEXT!", "CÂY BÚT CUỐI!": "THE LAST PEN!" },

    canh: S => {
      const { bo, ke, song, ne, lien, hat_, tra, chuong, laoX, may, xoayM, vaiM, meoO, chay, cu, cuNang, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, hoaMua,
        C, K: CAM, quad, burst, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, TU } = S;
      const { nhip_, lan, ui, mi, ngu, boc } = chung(S);
      const TRO = [.66, .62, .60], LUA = [1, .56, .18];
      /** place the three uncles. quay: standing circle angle (PI: uncle 0 faces front); but: who has dropped a brush; so: pages written */
      const ong = (x, o = {}) => bo(x, { ...o, b: { quay: o.quay ?? PI, but: o.but || [0, 0, 0], so: o.so || [0, 0, 0], rotBut: !!o.rot, ngoiB: !!o.ngoi, quayPhim: undefined } });
      /** where uncle i stands */
      const cho_ = (x, i, q = PI) => [x + cos(q + i * TAU / 3) * 1.55, sin(q + i * TAU / 3) * 1.55];
      const tro = (x, y, n = 20) => burst(x, y, 1.4, n, TRO, { v: 5, s: .4, l: 1.1, g: -2 });

      return boc({
        ra: w => { const u = vaoN(w / 1.0); ong(4.4, { z: 12 * (1 - u), st: w > 1.5 ? "gam" : "nghi", quay: PI + 5 * (1 - ease(w / 1.6)) }); if (qua(2.95)) { tieng("songda", .9, .9); tro(4.4, 0, 60); CAM.sh = max(CAM.sh, .9); } for (const x of [3.4, 3.65, 3.9]) if (qua(x)) tieng("dap", .5, 1.8); },

        hoi: {
          daurau_kep: [
            nhip_((u, q) => { const x = lerp(5.5, 3.2, u); ong(x, { st: "kep", loai: "quat", k: .4 * u + .6 * q, s: 1 }); if (qua(.2)) ke("bao", { loai: "quat" }); meoO(-.8, 0, 0, PH, { p: TU.thu(q) }); for (const e of [1, -1]) beam(cho_(x, 0)[0], e * .2, 1.1, .2 + .6 * q, e * (2.6 - 1.2 * q), 1.0, .08, [.32, .28, .30]); may("a", [-3.4 + .4 * q, -3.4, 1.6], [1.4, 0, 1.0], 54, { lia: .4, net: .1, nghieng: -.05 }); },
              t => { ong(3.2, { st: "kep", loai: "quat", k: 1, fired: true, s: 1 }); const v = clamp(t / .6); lan(lerp(-.8, -2.6, out(v)), -1.6 * sin(PI * v), v); for (const e of [1, -1]) beam(cho_(3.2, 0)[0], e * .2, 1.1, -.4, e * max(.04, 1.4 - 9 * t), 1.0, .08, [.32, .28, .30]); if (qua(.15)) { ke("ra", { loai: "quat" }); quad(2, -.8, 0, 1.1, .4, 3.2, .2, LUA, 1); burst(-.8, 0, 1.1, 24, LUA, { v: 8, s: .18, l: .6, g: -8 }); tieng("trungnang", .8, 1.8); } may("b", [-4.8, -4.2, 1.0], [-.4, -.4, .9], 56, { lia: .15, net: .1 }); },
              t => { ong(3.2, { st: "kep", loai: "quat", k: 1, fired: true, s: 1 }); vang(-6, -.4); ngaM(-6, -.4); }),
            nhip_((u, q) => { ong(3.2, { st: "met" }); ui(-2.4 - .6 * q, 0); chuanBi(); may("c", [-4.6, -2.0, .5], [1.6, 0, 1.2], 58 - 8 * q, { lia: .35, net: .14, nghieng: .06 * q }); },
              t => { const g = out(t / .25); ui(lerp(-3.0, .7, g) - 1.4 * out((t - .3) / .5), 0, .8 * sin(PI * clamp((t - .3) / .6))); vet(0, S.m.x - .5, 0, .8, .8, mauKhi()); const v = out((t - .25) / 1.0); ong(3.2 + 1.8 * v, { st: t > .25 ? "loang" : "met", but: t > .25 ? [1, 0, 0] : [0, 0, 0], quay: PI + 2.6 * v }); if (qua(.25)) { ke("roibut", { j: 0 }); tieng("trungnang", .8, 1.4); cuNang(1.3, -.3, 1.2, mauKhi(), 1.2); tro(1.6, 0); } xoayM("d", [1.4 + v, 0, 1.2], -.9 + .5 * t, 5.6, 1.4, 58, { lia: .15, net: .1 }); },
              t => { ong(3.2, { st: "gam" }); vang(-6.4, 0); ngaM(-6.4, 0); })],

          daurau_lan: [
            // three stones roll in single file, jump over the first
            ne("nhay", { may: u => may("a", [-6.6, -1.0 - u, .5], [2.4, 0, 1.4], 56, { net: .06, nghieng: .06 }), dan: u => { ong(4.6, { st: "lan", loai: "lao", k: u, quay: PI + 4 * u * u }); if (qua(.2)) ke("bao", { loai: "lao" }); for (let i = 0; i < 3; i++) if (random() < u) hat(4.6 + rnd(2), rnd(2), .2, rnd(3), rnd(3), 2 * random(), TRO, .36, .5, -3); }, toi: q => { const x = lerp(4.6, -2.6, q ** 1.4); ong(x, { st: "lan", loai: "lao", k: 1, fired: true }); vet(1, x + 1, 0, .6, 1.2, LUA); }, qua: T => { ong(-2.6 - 12 * T, { st: "lan", loai: "lao", k: 1, fired: true }); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("damda", 1, .9); tro(-4, 0); } } }),
            // then a stone comes back, this time from behind
            ne("nhay", { may: u => may("a2", [2.4, -3.2, 1.4 - .6 * u], [-4.6, 0, 1.2], 62, { net: .04, nghieng: -.08 }), dan: u => { ong(lerp(-13, -10, u), { st: "lan", loai: "lao", k: 1, fired: true, a: PH, quay: 0 }); if (qua(.05)) tieng("damda", .6, 1.3); }, toi: q => { const x = lerp(-10, -3.0, q ** 1.3); ong(x, { st: "lan", loai: "lao", k: 1, fired: true, a: PH, quay: 0 }); vet(1, x - 1, 0, .6, 1.2, LUA); }, qua: T => { ong(min(4.6, -3 + 13 * T), { st: T > .55 ? "loang" : "lan", loai: "lao", k: 1, fired: T <= .55, a: T > .55 ? -PH : PH, quay: T > .55 ? PI : 0 }); if (qua(.55)) { ke("tuong"); tieng("choang", .8, 1.1); tro(4.6, 0, 30); } } }),
            hat_({ x: 4.0, cho: () => ong(4.0, { st: "met", quay: PI + .6 }) }), () => S.nen()],

          daurau_giay: [
            tra(0, { dau: (x, u) => { ong(x, { st: "giay", loai: "dan", k: u, so: [2, 2, 2] }); if (qua(.2)) ke("bao", { loai: "dan" }); }, nem: x => ong(x, { st: "giay", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .7, 2); } }),
            tra(1, { dau: (x, u) => ong(x, { st: "giay", loai: "dan", k: u }), nem: x => ong(x, { st: "giay", loai: "dan", k: 1, fired: true, quay: PI + 2.1 }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .7, 2.2); } }),
            tra(2, { dau: (x, u) => ong(x, { st: "giay", loai: "dan", k: u }), nem: x => ong(x, { st: "giay", loai: "dan", k: 1, fired: true, quay: PI + 4.2 }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .7, 2.4); } }),
            chuong({ cho: (x, q) => { ong(x, { st: "loang", so: [5, 5, 5] }); if (random() < .4) hat(x + rnd(2), rnd(2), 2.5 + rnd(1), rnd(1), rnd(1), -1, C.kem, .2, 1, -1); } })],

          daurau_but: [
            // ash stings the eyes, eyelids slowly droop
            nhip_((u, q) => { ong(3.2, { st: "tro", loai: "mua", k: u }); if (qua(.2)) ke("bao", { loai: "mua" }); meoO(-2.4, 0, 0, PH, { p: { ...TU.quy, pitch: .4, nod: .2 + .2 * q, eye: 1 - .85 * u, ear: -.3 } }); mi(.4 * u + .85 * q); for (let i = 0; i < 3; i++) { S.A.h.push({ id: 730 + i, k: "tron", src: "tro", x: [-2.4, -.8, -4][i], y: [0, 1, -.6][i], r: 1.3, t: clamp(.1 + .4 * u + .4 * q - .05 * i, .02, .95), T: 1 }); } may("a", [-4.6, -2.4, 1.2], [-.4, 0, 1.4], 56, { lia: .5, net: .18, nghieng: .09 * sin(S.t * 1.5) }); },
              t => { ong(3.2, { st: "met" }); const v = clamp(t / .5); lan(lerp(-2.4, -.6, out(v)), -.8 * sin(PI * v), v); mi(.9 * max(0, 1 - t * 5)); if (qua(.2)) { ke("tinh"); tieng("hoanhao", 1, 1.2); for (const [x, y] of [[-2.4, 0], [-.8, 1], [-4, -.6]]) tro(x, y, 16); tieng("damda", .7, 1.3); } may("b", [-4.4, -3.4, 1.0], [-1.0, 0, 1.0], 52, { lia: .12, net: .2 }); },
              t => { ong(3.2, { st: "gam" }); if (t < .3) { meoO(-2.4, 0, 0, PH, { st: "di", p: { pitch: 1.42, nod: .45, eye: .05, f1: -2.5, f2: -2.3, e: 1 } }); mi(1.4); may("b", [-4.4, -3.0, .8], [-1.6, 0, .9], 54, {}); } else { vang(-6.4, -.4, [-2.4, 0, .4]); ngaM(-6.4, -.4); } if (qua(.3)) { ke("vapnga"); tro(-2.4, 0, 30); } }),
            ...[0, 1, 2].map(i => nhip_((u, q) => { const [px, py] = cho_(3.2, i); ong(3.2, { st: "loang", but: [i > 0 ? 1 : 0, i > 1 ? 1 : 0, 0] }); ui(px - 2.6 - .4 * q, py - .2); glow(px - .6, py - .6, 1.0, .9 + .4 * sin(S.t * 12), C.kim, .8); chuanBi(); may("c" + i, [px - 4.2, py - [2.0, 3.6, 3.0][i], [.6, 1.8, .7][i]], [px, py, 1.0], 54 - 6 * q, { lia: .25, net: .16, nghieng: [.06, -.08, .09][i] }); },
              t => { const [px, py] = cho_(3.2, i), g = out(t / .14); ong(3.2, { st: "loang", but: [1, i > 0 ? 1 : 0, i > 1 ? 1 : 0], y: i < 2 ? rnd(.05) : 0 }); ui(lerp(px - 2.6, px - .8, g) - (i === 2 ? 2.0 * out((t - .3) / .6) : 0), py - .2, i === 2 ? .9 * sin(PI * clamp((t - .3) / .7)) : 0); if (qua(.14)) { ke("roibut", { j: i }); cu(px - .5, py - .5, 1.1, C.kem, 1.3); tro(px, py, 14); tieng("trungnang", .7, 1.3 + .2 * i); } const w = clamp(t / .7); if (w < 1) beam(px - .4, py - .6, 1.1 + 2.4 * sin(PI * w), px - .4 - .5 * cos(t * 17), py - .6, 1.1 + 2.4 * sin(PI * w) + .5 * sin(t * 17), .05, [.80, .58, .34]);
                if (i < 2) { may("c" + i, [px - 4.0, py - [2.0, 3.6][i], [.6, 1.8][i]], [px, py, 1.0], 50, { lia: .1, net: .16 }); return; } const v = out((t - .3) / 1.0); if (qua(.3)) { ke("hetbut", { x: 3.2, y: 0 }); tieng("choang", 1, 1); } if (t > .3) ong(3.2 + 1.2 * v, { st: "choang", but: [1, 1, 1], lat: -.5 * sin(PI * v), quay: PI + 1.5 * v }); xoayM("f", [2.4, 0, 1.2], -.5 - .4 * t, 7.6, 2.2, 56, { lia: .25, net: .05 }); },
              t => { ong(3.2, { st: "gam", but: [i > 0 ? 1 : 0, i > 1 ? 1 : 0, 0] }); vang(-6.4, -1); ngaM(-6.4, -1); }))],

          daurau_doc: [
            ne("nhay", { may: u => may("a", [-2.0 + 1.6 * u, -5.4 + u, .6], [3.6, 0, 2.6], 58, { net: .12 }), dan: u => { ong(3.8, { st: "doc", loai: "song", k: u, so: [7, 7, 7] }); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("canhbao", .7, .9); } if (random() < .5) hat(3.8 + rnd(2), rnd(2), 3 + rnd(.5), rnd(1), rnd(1), .4, C.kem, .24, .8, 0); }, toi: q => { ong(3.8, { st: "doc", loai: "song", k: 1, so: [7, 7, 7] }); song(3.8, 0, lerp(1, 7.8, q)); }, qua: T => { ong(3.8, { st: "doc", loai: "song", k: 1, fired: true }); song(3.8, 0, 7.8 + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("keu", .8, .7); } } }),
            ne("len", { nz: 2.6, toi: q => { ong(3.8, { st: "doc", loai: "song", k: 1, fired: true, so: [7, 7, 7] }); for (let i = 0; i < 3; i++) song(3.8, 0, max(.4, lerp(-3 + 1.8 * i, 8.4, q))); }, qua: T => { ong(3.8, { st: "doc", loai: "song", k: 1, fired: true }); for (let i = 0; i < 3; i++) song(3.8, 0, 8.4 + 3 * i + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("keu", 1, .9); } } }),
            laoX({ no: () => { ke("hetbut", { x: 4.6, y: 0 }); tro(4.6, 0, 50); } })],
        },

        ket: [
          // 1. "I was just sleeping, sir": lie down, the three crowd in to write, try not to actually sleep
          () => { const s = S.s, q = s.hong ? 0 : s.dan ? 0 : s.q, u = s.dan ? ease(s.t / 2.4) : 1; const boss = () => ong(lerp(4.6, .9, u), { st: "nghi", spd: u < 1 ? 3 : 0, di: u < 1 ? 4 : 0, so: [1 + (3 * q | 0), 1 + (2 * q | 0), 1 + (3 * q | 0)] }); if (s.hong) { truot(() => ong(.9, { st: "gam" }), -6); return; } boss(); ngu(-2.4, -.2); mi(.3 + .5 * u - .5 * q); if (s.k.held) glow(-2.4, -.2, .7, .8 + 2 * q, mauKhi(), .5 * q); if (random() < .2) hat(-2.0, -.3, 1.0, .2, 0, .9, C.kem, .2, 1.4, 0, 0);
            if (s.dan && s.t < 2.0) may("a0", [-4.6, -3.6, 2.6], [-.2, 0, 1.0], 52, { net: .15 }); else may("a", [-4.0 + .4 * q, -2.6, 1.0 - .2 * q], [-.6, 0, 1.0], 50 - 6 * q, { lia: .6, net: .2 }); },
          // 2. spring up and knock the first brush away
          () => { const s = S.s, boss = () => ong(.9, { st: "nghi", so: [4, 3, 4] }); if (s.cho) { boss(); ngu(-2.4, -.2); mi(0); may("b", [-3.6, -1.6, .45], [-1.0, 0, 1.0 + .3 * s.q], 52, { lia: .4, net: .2, nghieng: -.06 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const g = out(s.t / .3); ui(lerp(-2.4, -1.5, g), -.1, 1.6 * sin(PI * clamp(s.t / .8))); ong(.9 + 1.6 * out((s.t - .3) / .6), { st: s.t > .3 ? "loang" : "nghi", but: s.t > .3 ? [1, 0, 0] : [0, 0, 0] }); if (qua(.3)) { ke("roibut", { j: 0 }); chot(-.8, -.4, 1.2, 1.1, C.kem); tro(-.4, 0); } may("c", [-4.2, -3.4, .5], [.2, 0, 1.3], 62, { lia: .1, net: .08, nghieng: .09 }); },
          // 3. roll and knock down the second brush
          () => { const s = S.s, boss = () => ong(2.5, { st: "loang", but: [1, 0, 0], quay: PI - 2.1 }); if (s.cho) { boss(); meoO(-1.8, -.4, 0, PH, { p: { ...TU.quy, pitch: .95, sq: .8 }, spin: s.dan ? 0 : TAU * s.q * s.q }); chuanBi(); may("d", [-1.2, -5.2 + .6 * s.q, 2.6], [.6, -.2, .7], 52, { lia: .35, net: .12 }); return; } if (s.hong) { truot(boss, -6); return; }
            const g = clamp(s.t / .35), v = clamp((s.t - .35) / .7); lan(lerp(-1.8, 1.2, g) - 2.2 * out(v), -.4 - 1.2 * out(v), s.t < .9 ? (s.t / .9) : 1); vet(0, S.m.x - .3, S.m.y, .5, .6, mauKhi()); ong(2.5 + 1.2 * out(v), { st: "choang", but: s.t > .35 ? [1, 1, 0] : [1, 0, 0], quay: PI - 2.1 + 2.0 * out(v), lat: -.4 * sin(PI * v) }); if (qua(.35)) { ke("roibut", { j: 1 }); chot(1.3, -.8, 1.0, 1.2, C.kim); tro(1.6, -.4, 30); tieng("damda", .9, 1); } xoayM("e", [1.0, -.4, .9], -.7 + .6 * s.t, 5.4, 1.2, 56, { lia: .15, net: .1 }); },
          // 4. the last brush; the uncles plop into the ash, the middle one asks softly, the pig looks away
          () => { const s = S.s, boss = () => ong(3.0, { st: "met", but: [1, 1, 0], so: [0, 0, 6] }); if (s.cho) { boss(); meoO(-2.2, 0, 0, PH, { p: TU.thu(1.5 * s.q) }); khi(-2.2, 0, -.1, 1.4 + 1.4 * s.q, mauKhi(), .4 + .6 * s.q); chuanBi(); may("f", [-4.6 + .8 * s.q, -2.6, .6], [2.4, 0, 1.2 + .4 * s.q], 56 - 10 * s.q, { lia: .4, net: .14, nghieng: .08 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < 2.4) { const g = out(t / .4), v = out((t - .4) / 1.4); ui(lerp(-2.2, 2.6, g) - 3.6 * v, 0, 1.4 * sin(PI * clamp((t - .4) / 1.2))); vet(0, S.m.x - .4, 0, .8, .8, mauKhi()); ong(3.0 + 1.6 * v, { st: "choang", rot: t > .4, but: [1, 1, 1], z: 2.2 * sin(PI * v), lat: -1.0 * sin(PI * v) }); if (qua(.4)) { ke("hetbut", { x: 3.0, y: 0 }); chot(2.4, -.4, 1.2, 1.5, C.kim); tieng("songda", 1, .8); } if (t > .4 && random() < .8) hat(3 + rnd(2), rnd(2), 2 + rnd(1), rnd(5), rnd(5), 3 * random(), random() < .5 ? C.kem : TRO, .3, 1.4, -6); xoayM("g", [1.6 + v, 0, 1.3], -.45 - .35 * v, 6.8 + v, 1.2 + v, 60, { lia: .12, net: .04 }); return; }
            const v = t - 2.4; if (qua(2.45)) tieng("songda", .5, 1.3); ong(3.0, { st: "yen", rot: true, ngoi: true, but: [1, 1, 1], quay: PI + .3 }); if (random() < .5 - .05 * v) hat(3 + rnd(3), rnd(3), 2 + rnd(1), rnd(.3), rnd(.3), -.5, TRO, .3, 2.6, 0, 0); glow(3.0, 0, .5, 2.2, LUA, .3);
            const ne_ = v > 4.6 ? ease((v - 4.6) / .8) : 0; meoO(-1.2, -.2, 0, PH - 1.1 * ne_, v < 1.6 ? { st: "di", p: TU.khoe } : { st: "ngoi", p: { eye: v > 3.4 && v < 4.6 ? 1.2 : v > 6 ? .7 : 1, nod: v > 4.6 ? .2 : -.08, ear: v > 3.4 ? -.5 : .2, turn: -.3 * ne_ } });
            if (v < 2.8) may("h", [-2.6 - .2 * v, -5.4, 2.2], [1.2, 0, .9], 52, { net: .18 }); else if (v < 4.6) may("i", [-.6, -1.9, 1.6], [2.0, -.1, 1.4], 42, { net: .5 }); else if (v < 6.6) may("j", [1.2, -2.6, 1.1], [-1.2, -.2, 1.0], 38, { net: .55 }); else xoayM("l", [.6, 0, 1.0], -.5 + .12 * (v - 6.6), 6.4 + 1.0 * (v - 6.6), 1.8 + .7 * (v - 6.6), 52, { lia: 1.2, net: .12 });
          },
        ],
      });
      function vaoN(u) { return clamp(u) ** 2.4; }
    },
  });

  /* ============================================================ The Clay Trial
     ten clay figures step up in turn, each round changing a few faces: Rat, Ox → Tiger, Dragon → Snake, Horse → Goat, Monkey, Rooster → Dog, then yourself snoring.
     Finisher: keep eyes open through the snoring, slap yourself awake, speak up instead of ramming; the figure cracks, the two lie down to sleep. */
  R.them("phienxu", {
    kt: { R: .9, H: 1.3, Z: 0, X: 2.0, M: 2.0, xa: 5.0, khi: 2.4, nz: 1.8, dan: "matna" },
    hoi: [
      { id: "phienxu_hang", pha: 1, mau: .17, nhip: [L("LÁCH!", 1.8, 1.0, 1.3, { hut: .08 }), LAN(.5), LIEN("ỦI TỚI!")] },
      { id: "phienxu_may", pha: 1, mau: .17, nhip: [NHAY(1.7), LAN(.5), HAT, NEN] },
      { id: "phienxu_xe", pha: 2, mau: .16, nhip: [NHAY(1.7), K("CHẶN XE!", .5, 1.0, 2.3, [[.3, 3, 2], [.8, 3, 2]], { cham: [[0, .26, .5]], hut: .2 })] },
      { id: "phienxu_ba", pha: 2, mau: .17, nhip: [TRA(1.6), NHAY(.35), J("GẠT CÁNH!", .35, .9, .8, [[.05, 2, 1]], { hut: .12 }), CHUONG("NÉM ĐẤT!")] },
      { id: "phienxu_ngay", pha: 3, mau: .19, nhip: [LAN(1.8), GIU(.6), LAO] },
    ],
    ket: [TICH(3.0, .5), DON("J", "MỞ MẮT!", .8, 1.0, [[.1, 1, 1]]), CK("L", "LẠI GẦN NÓ!", .6, 1.0, 1.6, [[.4, 1, 1]]), CK("K", "NÓI HẾT RA!", 1.0, 1.3, 11.0, [[.4, 3, 2], [2.2, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "LÁCH!": "DODGE!", "LĂN!": "ROLL!", "ỦI TỚI!": "RAM IN!", "CHẶN XE!": "STOP THE CART!", "GẠT CÁNH!": "KNOCK THE WING ASIDE!", "NÉM ĐẤT!": "THROW CLAY!", "MỞ MẮT!": "EYES OPEN!", "LẠI GẦN NÓ!": "WALK UP TO IT!", "NÓI HẾT RA!": "SAY IT ALL!" },

    canh: S => {
      const { bo, ke, song, ne, lien, hat_, tra, chuong, giu, gat, laoX, may, xoayM, vaiM, meoO, chay, cu, cuNang, cot, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, hoaMua, dan,
        C, K: CAM, quad, burst, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, TU } = S;
      const { nhip_, lan, ui, mi, ngu, boc } = chung(S);
      const DAT = [.70, .40, .28], DAT3 = [.84, .54, .38], KIM = [1, .78, .48];
      /** place the standing clay figure. hinh: 0 Rat … 9 Dog, 10 Pig; vo: crumbles into a pile of earth */
      const nan_ = (x, hinh, o = {}) => bo(x, { ...o, b: { hinh, hinhPhim: undefined, vo: o.vo || 0 } });
      /** the old figure crumbles, the new one pushes up: k 0→1 */
      const doi = (x, cu_, moi, k) => { nan_(x, k < .5 ? cu_ : moi, { st: "nghi", vo: k < .5 ? k * 2 : 2 - k * 2 }); };
      /** its own projectiles: each figure throws its own thing */
      const nem = (kieu, ...a) => { const d = S.Ka(), c = d.dan; d.dan = kieu; dan(...a); d.dan = c; };
      /** ring of snoring, flying Z's */
      const zz = (x, y, z) => { if (random() < .25) hat(x + rnd(.3), y, z, -1.2, rnd(.3), 1.0, C.kem, .3, 1.4, 0, 0); };

      return boc({
        ra: w => { const u = ease(w / 2.0); nan_(4.2, 0, { st: w > 2.1 ? "gam" : "nghi", vo: 1 - u }); if (random() < .5 && w < 2) burst(4.2 + rnd(1), rnd(1), .2, 4, DAT, { v: 3, s: .24, l: .6, g: -7 }); if (qua(3.0)) { ke("len1", { i: 0 }); tieng("damda", .9, .9); } },

        hoi: {
          phienxu_hang: [
            // the Rat figure burrows underground and pops up behind
            nhip_((u, q) => { if (qua(.2)) ke("bao", { loai: "kin" }); const chui = clamp(u * 1.6); nan_(lerp(3.6, -5.2, u > .65 ? 1 : 0), 0, { st: "daohang", an: u > .65 ? 1 - q : chui, loai: "quat", k: q, a: u > .65 ? PH : -PH }); if (u > .3 && u < .9) { const x = lerp(3.6, -5.2, (u - .3) / .6); burst(x, 1.4 * sin(PI * (u - .3) / .6), .1, 4, DAT, { v: 3, s: .3, l: .5, g: -8 }); } meoO(-2.6, 0, 0, PH, { p: { ...TU.thu(.4 + .6 * q), turn: .5 * sin(u * 7) * (1 - q) } }); may("a", [1.4 - q, -4.4 + q, 2.6 - 1.4 * q], [-2.8, 0, .9], 56, { lia: .4, net: .1, nghieng: -.06 * q }); },
              t => { const v = out(t / .3); meoO(-2.6 + .4 * v, -1.7 * v, .6 * sin(PI * clamp(t / .6)), PH, { p: { ...TU.thu(.6), roll: -.6 * sin(PI * clamp(t / .6)) } }); nan_(lerp(-5.2, -1.6, out(t / .5)), 0, { st: "daohang", loai: "quat", k: 1, fired: true, a: PH, y: 0 }); if (qua(.05)) { ke("ra", { loai: "quat" }); tieng("ne", 1, .8); burst(-4.8, 0, .2, 30, DAT, { v: 7, s: .28, l: .7, g: -9 }); } may("b", [-.4, -4.8, 1.2], [-3.0, -.4, 1.0], 58, { lia: .15, net: .1 }); },
              t => { nan_(-5.2, 0, { st: "daohang", loai: "quat", k: 1, fired: true, a: PH }); vang(1.0, -.4); ngaM(1.0, -.4); }),
            // switches to the Ox figure charging straight, the pig curls and rolls diagonally
            nhip_((u, q) => { if (u < .7) doi(4.4, 0, 1, u / .7); else nan_(4.4, 1, { st: "huc", loai: "lao", k: (u - .7) / .3 * .5 + .5 * q }); if (qua(.2)) ke("len1", { i: 1, x: 4.4, y: 0 }); meoO(-2.6, 0, 0, PH, { p: TU.thu(q) }); for (let i = 0; i < 6; i++) glow(3.4 - i * 1.2, 0, .1, 1.0, [1, .4, .26], .25 * q); may("c", [-5.6, -1.8, .7], [2.0, 0, 1.4], 54 - 6 * q, { lia: .4, net: .12 }); },
              t => { const x = lerp(4.4, -8, clamp(t / .7)); nan_(x, 1, { st: "huc", loai: "lao", k: 1, fired: true }); vet(1, x + .6, 0, .9, 1.0, DAT3); const v = clamp(t / .6); lan(lerp(-2.6, -.4, out(v)), -1.9 * sin(PI * v), v); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("damda", 1, 1.1); } if (random() < .6 && x > -7) burst(x + 1, rnd(.6), .1, 3, DAT, { v: 3, s: .24, l: .5 }); may("d", [-3.4, -5.4, .9], [-1.2, -.6, 1.1], 60, { lia: .12, net: .06 }); },
              t => { nan_(lerp(4.4, -1.6, out(t / .3)), 1, { st: "huc", loai: "lao", k: 1, fired: true }); vang(-7, -.4); ngaM(-7, -.4); }),
            lien({ cho: () => nan_(3.0, 1, { st: "loang" }) })],

          phienxu_may: [
            // the Tiger figure slams the ground
            ne("nhay", { may: u => may("a", [-4.0, -4.8 + u, .5], [3.0, 0, 2.2], 60, { net: .08, nghieng: .07 }), dan: u => { if (u < .6) doi(3.6, 1, 2, u / .6); else nan_(3.6, 2, { st: "dapdat", loai: "dam", k: (u - .6) / .4 }); if (qua(.2)) ke("len2", { i: 2, x: 3.6, y: 0 }); }, toi: q => { nan_(3.6, 2, { st: "dapdat", loai: "dam", k: 1, fired: q > .4, z: 2.4 * sin(PI * clamp(q / .45)) }); if (q > .45) song(3.6, 0, lerp(1, 7.4, (q - .45) / .55)); if (qua(.6)) { tieng("damda", 1, .6); CAM.sh = max(CAM.sh, .9); burst(3.6, 0, .3, 40, DAT, { v: 8, s: .3, l: .8, g: -9 }); } }, qua: T => { nan_(3.6, 2, { st: "dapdat", loai: "dam", k: 1, fired: true }); song(3.6, 0, 7.4 + 10 * T); if (qua(0)) ke("ra", { loai: "dam" }); } }),
            // the Dragon figure pulls clouds, rain drops fall
            nhip_((u, q) => { if (u < .6) doi(3.8, 2, 3, u / .6); else nan_(3.8, 3, { st: "keomay", loai: "mua", k: (u - .6) / .4 }); if (qua(.2)) ke("len3", { i: 3, x: 3.8, y: 0 }); meoO(-2.8, 0, 0, PH, { p: TU.thu(q) }); for (let i = 0; i < 14; i++) if (u > .4) hat(-2.8 + rnd(3), rnd(2.4), 6 + rnd(.8), 0, 0, 0, [.34, .34, .46], 1.1, .2, 0, 0); for (let i = 0; i < 4; i++) S.A.h.push({ id: 750 + i, k: "tron", src: "mua", x: [-2.8, -1.2, -4.4, -3][i], y: [0, .7, .4, -1.2][i], r: 1.3, t: clamp(.1 + .3 * u + .55 * q * q - .05 * i, .02, .96), T: 1 }); may("b", [-6.6, -4.4, 1.0 + .6 * q], [-1.8, 0, 2.8 - 1.4 * q], 62, { lia: .4, net: .05 }); },
              t => { nan_(3.8, 3, { st: "met" }); const v = clamp(t / .6); lan(lerp(-2.8, -.2, out(v)), -.5 * sin(PI * v), v); if (qua(.1)) { ke("ra", { loai: "mua" }); tieng("songda", .7, 1.4); for (const [x, y] of [[-2.8, 0], [-1.2, .7], [-4.4, .4], [-3, -1.2]]) { cot(x, y, .7, 2.6, .8, C.nuoc); burst(x, y, .2, 16, [.6, .8, 1], { v: 6, s: .18, l: .6, g: -10 }); } } may("c", [-3.0 + t, -4.6, .8], [-1.2, 0, .9], 56, { lia: .12, net: .1 }); },
              t => { nan_(3.8, 3, { st: "gam" }); if (qua(.3)) cot(-2.8, 0, 1, 3, .9, C.nuoc); vang(-6.4, 0); ngaM(-6.4, 0); }),
            hat_({ x: 3.6, cho: () => nan_(3.6, 3, { st: "met" }) }), () => S.nen()],

          phienxu_xe: [
            // the Snake figure spits venom in a line
            ne("nhay", { may: u => may("a", [-7.0 + u, -5.0, 5.2 - u], [-.8, 0, .4], 58, { net: .04, nghieng: -.05 }), dan: u => { if (u < .6) doi(4.0, 3, 4, u / .6); else nan_(4.0, 4, { st: "phundoc", loai: "dan", k: (u - .6) / .4 }); if (qua(.2)) ke("len4", { i: 4, x: 4.0, y: 0 }); for (let i = 0; i < 5; i++) if (u > .5 + .08 * i) S.A.h.push({ id: 760 + i, k: "duong", src: "doc", x: 3.2, y: 0, a: -PH + (i - 2) * .34, r: 13, w: .65, t: u, T: 1 }); }, toi: q => { nan_(4.0, 4, { st: "phundoc", loai: "dan", k: 1 }); for (let i = 0; i < 5; i++) { const a = -PH + (i - 2) * .34, x = 3.2 + sin(a) * 9 * q * q, y = -cos(a) * 9 * q * q; beam(3.2, 0, .3, x, y, .3, .14, [.55, .9, .3]); } }, qua: T => { nan_(4.0, 4, { st: "phundoc", loai: "dan", k: 1, fired: true }); if (T < .4) for (let i = 0; i < 5; i++) { const a = -PH + (i - 2) * .34; beam(3.2, 0, .3, 3.2 + sin(a) * 13, -cos(a) * 13, .3, .2 * (1 - T / .4), [.55, .9, .3]); } if (qua(0)) { ke("ra", { loai: "dan" }); tieng("phunlua", .7, 1.6); } } }),
            // the Horse figure backs its cart: charges rear first, stand still to meet it and ram back
            nhip_((u, q) => { if (u < .5) doi(3.6, 4, 5, u / .5); else { const g = (u - .5) * 2; nan_(3.6 + 2.0 * g + .1 * q, 5, { st: "luixe", loai: "lao", k: g, a: PH, spd: 3 }); } if (qua(.2)) ke("len5", { i: 5, x: 3.6, y: 0 }); if (random() < q) burst(6, rnd(.8), .1, 4, DAT, { v: 4, s: .28, l: .5 }); ui(-2.6 - .5 * q, 0); khi(-2.6, 0, -.1, 1.4 + q, mauKhi(), .3 + .6 * q); chuanBi(); may("b", [-4.8 + .6 * q, -2.4, .5], [2.2, 0, 1.5], 58 - 8 * q, { lia: .35, net: .12, nghieng: .06 * q }); },
              t => { const x = lerp(5.7, 1.2, clamp(t / .3) ** 2), bat = t > .8, v = out((t - .8) / 1.0); nan_(bat ? 1.6 + 3.4 * v : max(x, 1.6 - .5 * clamp((t - .3) / .5)), 5, { st: bat ? "choang" : "luixe", loai: "lao", k: 1, fired: true, a: bat ? PH - 4 * v : PH, z: bat ? 2 * sin(PI * v) : 0 }); ui(t < .3 ? lerp(-3.1, .2, (t / .3) ** 2) : bat ? .2 + .8 * out((t - .8) * 5) - 1.2 * v : .2 + rnd(.04) - .5 * clamp((t - .3) / .5), 0); if (S.s.don === 2) { cuNang(.9, -.4, 1.1, mauKhi(), 1.2); tieng("damda", 1, .8); } if (t > .3 && t < .8 && random() < .8) burst(.8, rnd(.4), .2, 4, KIM, { v: 6, s: .16, l: .3, g: -8 }); if (qua(.8)) { tieng("songda", .9, 1); burst(1.4, 0, 1.0, 36, DAT3, { v: 9, s: .26, l: .8, g: -9 }); } xoayM("c", [1.4 + v, 0, 1.2], -.55 - .3 * t, 6.0, 1.0, 58, { lia: .15, net: .08 }); },
              t => { nan_(lerp(5.7, -1.0, out(t / .4)), 5, { st: "luixe", loai: "lao", k: 1, fired: true, a: PH }); vang(-7, 0); ngaM(-7, 0); })],

          phienxu_ba: [
            // the Monkey figure throws masks
            tra(0, { dau: (x, u) => { if (u < .6) doi(x, 5, 7, u / .6); else nan_(x, 7, { st: "neomat", loai: "dan", k: (u - .6) / .4 }); if (qua(.2)) ke("len7", { i: 7, x, y: 0 }); }, nem: x => nan_(x, 7, { st: "neomat", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .8, 1.6); } }),
            // the Goat figure blocks the bridge: ring wave
            ne("nhay", { may: u => may("m", [-1.0 - 2 * u, -5.8, 1.0], [3.0, 0, 1.4], 60, { net: .08 }), dan: u => { if (u < .6) doi(3.6, 7, 6, u / .6); else nan_(3.6, 6, { st: "chancau", loai: "song", k: (u - .6) / .4 }); if (qua(.2)) ke("len6", { i: 6, x: 3.6, y: 0 }); }, toi: q => { nan_(3.6, 6, { st: "chancau", loai: "song", k: 1 }); song(3.6, 0, lerp(1, 7.4, q)); }, qua: T => { nan_(3.6, 6, { st: "chancau", loai: "song", k: 1, fired: true }); song(3.6, 0, 7.4 + 10 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("hoanhao", .8, .6); } } }),
            // the Rooster figure fans its wings
            gat(0, { toi: (x, u) => { nan_(x, u < .5 ? 6 : 8, { st: "nghi", vo: u < .5 ? u * 2 : 2 - u * 2, spd: 3 }); if (qua(.05)) ke("len8", { i: 8, x, y: 0 }); }, dom: (x, i, k, fired) => nan_(x, 8, { st: "vungcanh", loai: "quat", k, fired, s: 1, z: .5 * k }), no: () => { ke("ra", { loai: "quat" }); tieng("quet", 1, .9); burst(1, -.5, 1.2, 24, DAT3, { v: 9, s: .2, l: .6, g: -6 }); } }),
            chuong({ cho: (x, q) => { nan_(x, 8, { st: "loang" }); if (q < 1) { glow(-4.0, -1.45, 1.5, .8 + 2 * q, DAT, .9); quad(2, -4.0, -1.45, 1.5, .3, .6 + 1.6 * q, .06, DAT3, .9); } } })],

          phienxu_ngay: [
            // the Dog figure barks: the sound becomes rings of earth flying over
            nhip_((u, q) => { if (u < .6) doi(3.8, 8, 9, u / .6); else nan_(3.8, 9, { st: "sua", loai: "dan", k: (u - .6) / .4 }); if (qua(.2)) ke("len9", { i: 9, x: 3.8, y: 0 }); meoO(-3.0, 0, 0, PH, { p: { ...TU.thu(q), ear: -.4 } }); for (let i = 0; i < 3; i++) if (!S.s.dan) nem("tieng", lerp(2.6, -1.4 - i * .2, q) + i * 1.0, (i - 1) * 1.1 * q, 1.2, -PH, false, 1.4); may("a", [-5.6, -1.6 - q, .8], [2.0, 0, 1.6], 56, { lia: .4, net: .1 }); },
              t => { nan_(3.8, 9, { st: "sua", loai: "dan", k: 1, fired: true }); const v = clamp(t / .65); lan(lerp(-3.0, -.6, out(v)), -1.5 * sin(PI * v), v); for (let i = 0; i < 3; i++) if (t < .8) nem("tieng", -1.4 - i * .2 + i - 14 * t, (i - 1) * 1.1, 1.2, -PH, false, 1.4); if (qua(0)) { ke("ra", { loai: "dan" }); tieng("keu", .9, 1.2); } may("b", [-4.8, -5.2, 1.0], [-1.2, -.3, 1.1], 58, { lia: .12, net: .08 }); },
              t => { nan_(3.8, 9, { st: "sua", loai: "dan", k: 1, fired: true }); nem("tieng", -3.0 - 8 * max(0, t - .3), 0, 1.2, -PH, false, 2); vang(-6.6, 0); ngaM(-6.6, 0); }),
            // the last figure is yourself, snoring loud: cling to the ground and stay awake
            giu({ mx: -2.6, tx: 0, Rm: 8.8, p: { ...TU.quy, eye: .4 }, boss: u => { if (u < .5) doi(3.4, 9, 10, u * 2); else { nan_(3.4, 10, { st: "ngay", loai: "gio", k: (u - .5) * 2 }); zz(3.0, -.4, 3.4); } if (qua(.2)) { ke("len10", { i: 10, x: 3.4, y: 0 }); tieng("hien", .6, .5); } },
              ep: q => { nan_(3.4, 10, { st: "ngay", loai: "gio", k: 1, fired: true }); zz(3.0, -.4, 3.4); for (let i = 0; i < 3; i++) hat(2 - 7 * random(), rnd(2), .3 + 2.6 * random(), -11, rnd(1), rnd(.6), DAT3, .2, .35, 0, 0); mi(1.0 - .8 * q); },
              vo: u => { nan_(3.4, 10, { st: "choang", lat: -.5 * sin(PI * u) }); if (qua(.12)) { ke("tinh"); tieng("hoanhao", 1, 1); } } }),
            laoX()],
        },

        ket: [
          // 1. the Pig figure's snoring drags the eyelids down: force them open
          () => { const s = S.s, q = s.hong ? 0 : s.dan ? 0 : s.q; const boss = () => nan_(2.6, 10, { st: "ngay", loai: "gio", k: 1, fired: true }); if (s.hong) { truot(boss, -6); return; } boss(); zz(2.2, -.4, 3.2); if (random() < .5) hat(1 - 4 * random(), rnd(1.6), .3 + 2 * random(), -5, rnd(.6), rnd(.3), DAT3, .18, .5, 0, 0);
            meoO(-2.0, 0, 0, PH, { p: { ...TU.quy, pitch: .5, eye: .25 + .8 * q, nod: .35 - .45 * q, ear: -.4 + .6 * q } }); mi(min(1.15, (s.dan ? ease(s.t / 2) : 1) * 1.15) - .7 * q); if (s.k.held) glow(-1.6, -.2, 1.1, .8 + 1.6 * q, mauKhi(), .4 * q);
            may("a", [-4.6 + .6 * q, -2.0, 1.3], [1.4, 0, 1.7], 52, { lia: .5, net: .18, nghieng: .08 * sin(S.t * 1.3) * (1 - q) }); },
          // 2. slap your own face, shake your head hard
          () => { const s = S.s, p = s.dan ? 0 : s.cho ? s.k.pos : 1; const boss = () => nan_(2.6, 10, { st: "nghi" }); if (s.hong) { truot(boss, -6); return; } boss(); zz(2.2, -.4, 3.2); meoO(-2.0, 0, .25 * max(0, sin(S.t * 14)) * (s.cho && !s.dan ? 1 : 0), PH, { p: { ...TU.quy, pitch: .3, eye: .3 + p, nod: -.1, roll: .35 * sin(S.t * 26) * (s.trung ? 0 : 1) * (s.dan ? 0 : 1), turn: .4 * sin(S.t * 26) * (1 - p) } }); mi(s.trung ? max(0, .4 - s.t * 2) : 1.1 - .7 * p); if (s.cho && !s.dan && random() < .4) burst(-1.4, -.3, 1.4, 3, C.kem, { v: 4, s: .12, l: .3 }); if (s.trung && qua(.1)) { ke("tinh"); tieng("hoanhao", 1, 1.3); }
            may("b", [.6 - .8 * p, -3.0 + .4 * p, 1.4], [-2.0, 0, 1.1], 46 - 6 * p, { lia: .3, net: .4 }); },
          // 3. no more ramming: walk step by step up to your own figure
          () => { const s = S.s, boss = () => nan_(2.6, 10, { st: "met" }); if (s.cho) { boss(); meoO(-2.0, 0, 0, PH, { p: TU.khoe }); may("c", [-4.8, -1.4, 1.0], [2.0, 0, 1.6], 52, { lia: .5, net: .15 }); return; } if (s.hong) { truot(boss, -6); return; }
            const g = ease(s.t / 1.3); boss(); meoO(lerp(-2.0, .4, g), 0, 0, PH, { st: "di", spd: s.t < 1.3 ? 1.6 : 0 }); if (qua(.4)) tieng("dap", .3, 1.4); if (qua(.8)) tieng("dap", .3, 1.4); may("d", [lerp(-4.4, -2.4, g), -3.4, .7], [1.6, 0, 1.4], 50, { lia: .4, net: .2 }); },
          // 4. say it all: two walk through the gate; the earthen figure crumbles, the pig lies beside the pile and truly sleeps
          () => { const s = S.s, boss = () => nan_(2.6, 10, { st: "nghi" }); if (s.cho) { boss(); meoO(.4, 0, 0, PH, { st: "ngoi", p: { nod: -.1 * s.q, eye: .4 + .6 * s.q, mouth: .3 * s.q, ear: .2 } }); khi(.4, 0, -.1, .8 + .8 * s.q, mauKhi(), .5 * s.q); glow(1.4, 0, 1.6, 1 + 2 * s.q, KIM, .5 * s.q); may("e", [1.6 - .4 * s.q, -3.0, 1.2], [1.2, 0, 1.4 + .2 * s.q], 46 - 6 * s.q, { lia: .6, net: .45 }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < 2.2) { const run = t > .4; nan_(2.6 + (run ? rnd(.05) * min(1, t - .4) : 0), 10, { st: "nghi", cuiDau: .3 }); meoO(.4, 0, 0, PH, { st: "ngoi", p: { nod: -.2, eye: 1.15, mouth: .25 + .25 * sin(S.t * 13), ear: .5 } }); if (qua(.4)) { chot(1.4, 0, 1.6, .9, KIM); tieng("damda", .8, .6); } for (let i = 0; i < 2; i++) { const v = clamp((t - .5 - .35 * i) / 1.4); if (v > 0 && v < 1) glow(1.0 + 2.6 * i + 1.2 * v, 1.6 + 3 * v, 2.6 + .4 * sin(v * 9), 1.4 * sin(PI * v), i ? [.62, .42, .50] : [.60, .76, 1], .85); } xoayM("f", [1.5, 0, 1.6], -.55 + .25 * t, 5.0, 1.3, 50, { lia: .3, net: .2 }); return; }
            const v = t - 2.2, ra_ = clamp((v - .4) / 2.2);
            if (v < 3.4) { nan_(2.6, 10, { st: "yen", vo: ra_ * .92 }); if (qua(2.6)) { tieng("damda", .9, .5); } if (ra_ > 0 && ra_ < 1 && random() < .8) burst(2.6 + rnd(.8), rnd(.8), 2.2 * (1 - ra_) + .3, 4, DAT, { v: 3, s: .26, l: .8, g: -8 }); meoO(.4, 0, 0, PH, { st: "ngoi", p: { nod: .04, eye: 1 - .4 * ease(v / 3), ear: -.2 } }); may("g", [-1.4 - .2 * v, -4.6, 1.5], [1.8, 0, 1.2], 50, { net: .25 }); return; }
            const w = v - 3.4; nan_(2.6, 10, { st: "yen", vo: .92 }); glow(2.6, 0, .4, 3.2, KIM, .3 + .05 * sin(S.t * 3)); S.A.hinhN.push({ x: 4.6, y: -1.4, t: 1 }, { x: 5.4, y: .2, t: 1 });
            if (w < 1.4) meoO(lerp(.4, 1.0, ease(w)), -.2, 0, PH, { st: "ngoi", p: { nod: .5 * ease(w / 1.4), eye: .5 - .45 * ease(w / 1.4), mouth: sin(PI * clamp(w / 1.2)), ear: -.4 } }); else ngu(1.0, -.2);
            if (w > 1.4) { mi(0); zz(1.4, -.4, 1.2); } if (qua(2.2 + 3.4 + 1.5)) tieng("truot", .3, .4); if (w > 3 && random() < .2) hoaMua(1.4, -.2, 1, C.kim);
            if (w < 2.6) may("h", [-1.8, -3.4, 1.1], [1.6, -.1, .8], 44, { net: .4 }); else xoayM("l", [1.6, -.1, .7], -.6 - .1 * (w - 2.6), 4.4 + .8 * (w - 2.6), 1.5 + .8 * (w - 2.6), 52, { lia: 1.5, net: .18 });
          },
        ],
      });
    },
  });
})(typeof self !== "undefined" ? self : this);
