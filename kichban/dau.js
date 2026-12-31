/* Cinematic script for the Rooster (Dậu) chapter (as the Rooster: fights to the street's beat, spreads wings to block, pecks, shoots feathers, and a held-in crow). How to write: kichban/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, NE, NHAY, LIEN, TRA, CHUONG, NEN, CK, TICH, DON } = R;
  const ne_ = (label, vao, T = 1.3) => L(label, vao, 1.0, T, { hut: .08 });

  /* ============================================================ Revolving Lantern
     rolling lantern → running shadows → tassel whip → lantern goes dark → four on-beat pecks jam the axle. Takedown: peck along the spinning lantern, jam the axle, pierce the paper, then the lantern turns slowly so every shadow gets its turn. */
  R.them("denkeo", {
    kt: { R: 1.3, H: 1.45, Z: 0, X: 2.2, M: 1.5, xa: 5.6, khi: 2.6, nz: 1.8, dan: "tanlua" },
    hoi: [
      { id: "denkeo_lan", pha: 1, mau: .16, nhip: [NE(1.6, "XOÈ CÁNH!"), LIEN("MỔ LIÊN HỒI!")] },
      { id: "denkeo_bong", pha: 1, mau: .17, nhip: [NHAY(1.7), NHAY(.3), CHUONG("PHÓNG LÔNG!")] },
      { id: "denkeo_tua", pha: 2, mau: .17, nhip: [ne_("XOÈ CÁNH!", 1.6, .8), ne_("XOÈ CÁNH!", .1, .8), J("MỔ TRẢ!", .3, .85, 1.9, [[.2, 2, 1], [.55, 4, 2]])] },
      { id: "denkeo_tat", pha: 2, mau: .16, nhip: [ne_("VÀO VÒNG SÁNG!", 2.0, 1.5), TRA(.6), CHUONG("PHÓNG LÔNG!")] },
      { id: "denkeo_nhip", pha: 3, mau: .19, nhip: [J("TÍCH!", 1.8, .95, .5, [[.1, 1, 1]]), J("TẮC!", .12, .6, .5, [[.1, 1, 1]]), J("TÍCH!", .12, .6, .5, [[.1, 1, 1]]), J("TẮC!", .12, .6, 1.2, [[.1, 2, 2]]), K("HẤT ĐỔ!", .4, .95, 2.6, [[.55, 6, 2]])] },
    ],
    ket: [DON("J", "MỔ THEO ĐÈN!", 2.2, .9, [[.1, 1, 1]]), CK("J", "ĐÚNG NHỊP!", .7, 1.0, 1.4, [[.15, 2, 2]]), CK("K", "XUYÊN GIẤY!", .7, 1.0, 1.6, [[.4, 3, 2]], { cham: [[0, .3, .5]] }), CK("L", "THẢ BÓNG ĐI!", .8, 1.1, 9.4, [[.5, 1, 1]])],
    en: { "XOÈ CÁNH!": "WING GUARD!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "MỔ TRẢ!": "PECK BACK!", "VÀO VÒNG SÁNG!": "INTO THE LIGHT!", "TÍCH!": "TICK!", "TẮC!": "TOCK!", "HẤT ĐỔ!": "TIP IT OVER!", "MỔ THEO ĐÈN!": "PECK WITH THE LANTERN!", "ĐÚNG NHỊP!": "ON THE BEAT!", "XUYÊN GIẤY!": "THROUGH THE PAPER!", "THẢ BÓNG ĐI!": "LET THE SHADOWS WALK!" },

    canh: S => {
      const { bo, ke, keu, dan, ne, lien, tra, chuong, truot, may, xoayM, meoO, meoLan, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot,
        C, K: CAM, KK, quad, burst, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const LUA = [1, .60, .22], MUC = [.45, .14, .12];
      /** place the lantern; v: spin speed of the shadows on the paper */
      const den = (x, o = {}) => bo(x, { ...o, b: { quayV: o.v ?? 2.5, quayPhim: o.v ?? 2.5, an: 0, cuiDau: 0 } });
      /** the beat ring under the rooster's feet, closing by q */
      const nhip = (x, y, q) => { quad(1, x, y, .1, 2.6 - 1.6 * q, 2.6 - 1.6 * q, .05, C.kim, .8, true); quad(1, x, y, .1, 1, 1, .05, C.kem, .6, true); };
      /** a black shadow running on the ground along a ray from the lantern's foot */
      const bong = (x, a, r0, r1, k = 1) => { beam(x + cos(a) * r0, sin(a) * r0, .08, x + cos(a) * r1, sin(a) * r1, .08, .22 * k, MUC); glow(x + cos(a) * r1, sin(a) * r1, .4, 1.2 * k, LUA, .6); };
      const sang = (x, y, r = 1.8) => { S.A.h.push({ k: "kin", x, y, r, t: 1, T: 1, that: true }); glow(x, y, 2.6, 3.2, C.ngoc, .35); beam(x, y, 6, x, y, 0, .06, C.ngoc); };
      const long = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) hat(x + rnd(.4), y + rnd(.4), z + rnd(.4), rnd(2.5), rnd(2.5), 1.4, i % 2 ? [1, .66, .26] : [.80, .36, .16], .2, .9, -3); };

      const lan = { dan: u => { den(4.8, { st: "lan", loai: "lao", k: u, v: 2 + 12 * u }); if (qua(.2)) ke("bao", { loai: "lao" }); if (u > .5) CAM.sh = max(CAM.sh, .1); }, toi: q => { const x = lerp(4.8, -2.4, q ** 1.3); den(x, { st: "lan", loai: "lao", k: 1, fired: q > .03, v: 14 }); for (let i = 0; i < 3; i++) hat(x + 1.2, rnd(.9), .2, 4 + rnd(2), rnd(2), 2, LUA, .18, .5, -8); }, qua: T => { den(-2.4 - 15 * T, { st: "lan", loai: "lao", k: 1, fired: true, v: 14, y: .7 * T }); vet(1, -2.4 - 15 * T, 0, 1, .8, LUA); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", 1, .7); long(-4, 0, 1, 10); } } };

      /** jump over the shadows: first time they fan out in six rays, next time the rays turn diagonally */
      const nhayBong = k => ne("nhay", { dan: u => { den(3.6, { st: "bong", loai: "net", k: u, v: 3 + 7 * u }); if (qua(.2)) ke("bao", { loai: "net" }); for (let i = 0; i < 6; i++) bong(3.6, i * TAU / 6 + k * .5, 1.4, 1.4 + 1.8 * u, .5); },
        toi: q => { den(3.6, { st: "bong", loai: "net", k: 1, v: 10 }); for (let i = 0; i < 6; i++) bong(3.6, i * TAU / 6 + k * (.5 + .8 * (1 - q)), 1.4, lerp(3, 9, q)); },
        qua: T => { den(3.6, { st: "bong", loai: "net", k: 1, fired: true, v: 10 }); for (let i = 0; i < 6; i++) bong(3.6, i * TAU / 6 + k * .5 + k * T * 2, 1.4 + 12 * T, 9 + 12 * T); if (qua(0)) { ke("ra", { loai: "net" }); tieng("quet", .9, 1.2 + .3 * k); } } });

      /** tassel whip: the tassels sweep round, i = 0 from the right, i = 1 from the left; the rooster spreads wings and takes it */
      const tua = i => () => {
        const s = S.s, x = 1.8, xm = -1.2, side = i ? -1 : 1;
        const day = a => { for (let j = 0; j < 3; j++) { const g = a - side * j * .16, ex = x + cos(g) * 3.4, ey = sin(g) * 3.4; beam(x, 0, 2.3, ex, ey, 1.0, .07 - .015 * j, C.do); glow(ex, ey, 1.0, .9, C.kim, .8); } };
        const boss = o => den(x, { st: "tua", loai: "quat", k: 1, v: 12, ...o });
        const cam = () => may("t" + i, [xm - 2.6, side * 4.0, i ? 2.6 : 1.0], [.6, 0, 1.3], 58, { lia: .3, net: .08, nghieng: side * .07 });
        if (s.cho) { const q = s.dan ? 0 : s.q; boss({ s: side, k: s.dan ? s.t / s.nh.vao : 1 }); if (!i && qua(.2)) ke("bao", { loai: "quat" }); day(PI + side * (2.6 - 2.3 * q)); meoO(xm, 0, 0, PH, { p: S.TU.thu(q) }); nhip(xm, 0, q); cam(); return; }
        if (s.hong) { truot(() => { boss({ fired: true }); day(PI); }, -7); return; }
        boss({ fired: true, s: side }); day(PI + side * (.3 - .5 * sin(PI * clamp(s.t / .5)) + max(0, s.t - .3) * 6)); meoO(xm - .5 * out(s.t * 5), 0, 0, PH, { p: S.TU.che });
        if (qua(0)) { cu(xm + .6, 0, 1, C.kim, 1.1); long(xm, 0, 1.2, 8); tieng("ne", 1, 1.2); vong(xm, 0, 1, 4, 1, .5, C.kim); } cam();
      };

      /** four tick-tock beats: the rooster pecks around the lantern, the fourth peck jams the axle */
      const tich = i => () => {
        const s = S.s, x = 3.0, g = [-.5, .6, -1.1, 1.2][i], truoc = [-1.0, -.5, .6, -1.1][i], P = a => [x - cos(a) * 2.1, sin(a) * 2.1];
        const boss = () => den(x, { st: "nghi", v: 9 - 2 * i, a: -PH + .1 * i });
        const cam = () => xoayM("q" + i, [x - .8, 0, 1.5], [-1.2, -.4, -1.5, .1][i], 7.0 - .5 * i, [.9, 2.4, .6, 1.4][i], 56, { lia: .14, net: .08, nghieng: (i % 2 ? -1 : 1) * .06 });
        const p = P(g), p0 = P(truoc);
        if (s.cho) { boss(); const u = s.dan ? ease(s.t / min(.5, s.nh.vao)) : 1; meoO(lerp(p0[0], p[0], u), lerp(p0[1], p[1], u), .8 * sin(PI * u), PH - g, { p: S.TU.thu(1.2 * s.q) }); nhip(p[0], p[1], s.dan ? 0 : s.q); cam(); return; }
        if (s.hong) { truot(boss, -7); return; }
        const u = sin(PI * clamp(s.t / .3)); meoO(lerp(p[0], x - 1.2, u * .6), lerp(p[1], 0, u * .6), .4 * u, PH - g, { p: { ...S.TU.dap, pitch: .66 + .6 * u, nod: .4 * u } });
        if (s.don === 1) { cu(x - cos(g) * 1.2, sin(g) * 1.2, 1.3, C.kim, 1); tieng("dap", 1, i % 2 ? 1.5 : 2); }
        if (s.don === 2) { cuNang(x - cos(g) * 1.2, sin(g) * 1.2, 1.3, C.kim, 1.2); tieng("choang", 1, .9); burst(x, 0, 2.9, 40, C.kim, { v: 7, s: .2, l: .9 }); }
        if (i === 3) den(x, { st: "choang", v: 0, vat: .12 * sin(s.t * 40) * max(0, 1 - s.t) }); else boss(); cam();
      };

      return {
        ra: w => { const u = vaoN(w / .9); den(4.2, { st: w > 1.5 ? "gam" : "nghi", z: 9 * (1 - u), v: w < 1.5 ? 1 + 3 * w : 12 }); if (w < .9) beam(4.2, 0, 14, 4.2, 0, 3 + 9 * (1 - u), .03, C.kim); if (qua(2.6)) { vong(4.2, 0, 1, 11, 2, .8, LUA); tieng("damda", 1, 1.1); } if (qua(3.0)) tieng("quet", .6, .8); if (qua(3.3)) tieng("quet", .7, 1.2); if (qua(3.55)) { tieng("quet", .8, 1.6); keu(.8); } if (w > 1.5) for (let i = 0; i < 5; i++) bong(4.2, i * TAU / 5 + w * 3, 1.4, 4, .5); },

        hoi: {
          denkeo_lan: [ne("ngang", lan), lien({ x: 3.2, cho: () => den(3.2, { st: "choang", v: .6, z: 0, vat: .25 }) })],
          denkeo_bong: [nhayBong(1), nhayBong(-1), chuong({ cho: x => den(x, { st: "loang", v: 1 }), no: H => { for (let i = 0; i < 9; i++) long(H[0], H[1], H[2], 4); } })],
          denkeo_tua: [tua(0), tua(1), () => {
            const s = S.s, x = 1.8; if (s.cho) { den(x, { st: "met", v: .8 }); meoO(-1.7, 0, 0, PH, { p: S.TU.thu(1.2 * s.q) }); nhip(-1.7, 0, s.dan ? 0 : s.q); chuanBi(); may("m", [-4.6, -2.0, .5], [1.0, 0, 1.6], 56, { lia: .3, net: .14 }); return; }
            if (s.hong) { truot(() => den(x, { st: "gam", v: 12 }), -7); return; }
            const u = doan(s.t, 0, .2), d = s.t - .55; if (d < 0) { meoO(lerp(-1.7, x - 1.5, ease(u)), -.1, 1.7 * ease(u) + .15 * sin(s.t * 40), PH, { p: { ...S.TU.vung, pitch: .7, nod: .5 * abs(sin(s.t * 18)) } }); den(x, { st: "loang", v: 1 }); }
            else { den(x + 3 * out(d), { st: "choang", v: 3, lat: -.8 * sin(PI * clamp(d / 1.1)), z: 1.2 * sin(PI * clamp(d / .8)) }); meoO(x - 1.5 - 2.5 * out(d), -.1, 1.7 * (1 - doan(d, 0, .6)), PH, d < .6 ? { p: S.TU.da, spin: -TAU * ease(d / .6) } : { p: S.TU.dap }); }
            if (s.don === 1) { cu(x - 1, -.6, 2, C.kim, 1); long(x - 1.4, -.4, 2); } if (s.don === 2) { cuNang(x - .8, -.6, 1.8, LUA, 1.3); tieng("trungnang", 1, 1.1); } may("m2", [-3.6 - s.u, -4.4, 1.4], [1.6 + out(d), 0, 1.6], 58, { lia: .12, net: .06, nghieng: .05 });
          }],
          denkeo_tat: [() => {
            const s = S.s, boss = () => den(4.4, { st: "tat", loai: "kin", k: 1, v: .3 });
            if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1, q = s.dan ? 0 : s.q; den(4.4, { st: "tat", loai: "kin", k: u, v: 3 * (1 - u) }); if (qua(.3)) { ke("bao", { loai: "kin" }); tieng("hien", .8, .6); } KK.toiD = max(KK.toiD, .5 * u + .2 * q); if (u > .4) sang(-2.4, -2.6); meoO(-4, .8, 0, PH + .8 * q, { p: s.dan ? S.TU.khoe : S.TU.thu(q) }); may("l", [-8.6, -.4 - 3 * u, 4.4 - q], [-1.4, -1, .8], 58, { lia: .4, net: .05, nghieng: .07 * q }); return; }
            if (s.hong) { truot(() => { boss(); KK.toiD = max(KK.toiD, .6); }, -8); return; }
            boss(); KK.toiD = max(KK.toiD, .75 * (1 - doan(s.t, .8, 1.4))); sang(-2.4, -2.6); const u = doan(s.t, 0, .45); meoO(lerp(-4, -2.4, out(u)), lerp(.8, -2.6, out(u)), 1.8 * sin(PI * u), PH + .8, u < 1 ? { p: S.TU.bay } : { p: S.TU.che });
            if (qua(.6)) { for (let i = 0; i < 40; i++) { const x = rnd(8), y = rnd(7); if (abs(x + 2.4) + abs(y + 2.6) > 3) hat(x, y, 6, 0, 0, -16, LUA, .3, .45, 0); } tieng("phunlua", 1, .7); CAM.sh = max(CAM.sh, .8); }
            may("l2", [-7.0 + s.t, -6.4, 2.6], [-1.6, -1.8, 1.0], 58, { lia: .15, net: .05 });
          }, tra(1, { dau: (x, u) => { den(x, { st: "lua", loai: "dan", k: u, v: 4 + 6 * u }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + S.t * 5; glow(x + cos(a) * 2 * (1.3 - u), sin(a) * 2 * (1.3 - u), 1.6, .8, LUA, .9); } }, nem: x => den(x, { st: "lua", loai: "dan", k: 1, fired: true, v: 10 }), no: () => ke("ra", { loai: "dan" }) }),
            chuong({ cho: x => den(x, { st: "loang", v: .5 }), no: H => { for (let i = 0; i < 8; i++) slash(H[0], H[1], H[2], 1.7, i * .8, C.kim, 1, 1.1); tieng("nosen", .6, 1.4); } })],
          denkeo_nhip: [tich(0), tich(1), tich(2), tich(3), () => {
            const s = S.s, x = 3.0; if (s.cho) { den(x, { st: "choang", v: 0, vat: .06 * sin(S.t * 30) }); meoO(-3, 0, 0, PH, { p: S.TU.thu(1.4 * s.q) }); chuanBi(); may("n", [-6.0, -2.6, .5], [1.6, 0, 2.0], 58, { lia: .4, net: .12, nghieng: -.07 * s.q }); return; }
            if (s.hong) { truot(() => den(x, { st: "gam", v: 12 }), -7); return; }
            const u = doan(s.t, .1, .55), d = s.t - .55; meoO(lerp(-3, x - 1.4, ease(u)), -.1, 1.0 * sin(PI * u) + .3, PH, u < 1 ? { p: S.TU.bay } : { p: d < .4 ? S.TU.vung : S.TU.dap });
            den(x + 1.6 * out(d), { st: "choang", v: d > 0 ? 6 * max(0, 1 - d) : 0, z: max(0, 6.5 * sin(PI * clamp(d / 1.5))), lat: d > 0 ? -TAU * ease(d / 1.6) : 0 }); if (s.don === 2) { cuNang(x - .9, -.6, 1.2, LUA, 1.45, true); tieng("songda", .9, 1.2); } if (qua(2.0)) { vong(x + 1.6, 0, 1, 10, 2, .8, LUA); burst(x + 1.6, 0, .5, 50, C.kim, { v: 10, s: .24, l: 1 }); tieng("damda", 1, .9); }
            may("n2", [-4.8, -5.4 - s.u, .7], [x, 0, 1.6 + 2.6 * sin(PI * clamp(d / 1.5))], 62, { lia: .15, net: .04, nghieng: .06 * (1 - s.u) });
          }],
        },

        ket: [
          // 1. the lantern spins fast, the street beat quickens: peck nonstop to keep up
          () => { const s = S.s, x = 2.4, p = s.hong ? 0 : s.dan ? .2 : clamp(s.k.pos), boss = () => den(x, { st: "tua", loai: "quat", k: 1, v: 6 + 12 * (1 - p), y: .15 * sin(S.t * 18) }); if (s.hong) { truot(boss, -7); return; } boss();
            const u = s.dan ? ease(s.t / 1.5) : 1, nh = abs(sin(S.t * 10)); meoO(lerp(-5, x - 2.2, u), 0, s.dan ? 0 : .5 * nh, PH, u < 1 ? { st: "di", spd: 7 } : { p: { ...S.TU.dap, pitch: .5 + .7 * nh, nod: .5 * nh } }); if (!s.dan) { if (random() < .3) { cu(x - 1.2, -.6 + rnd(.5), 1.3 + rnd(.6), C.kim, .5); tieng("dap", .5, 1.4 + p); } long(x - 1.6, -.2, 1.2, 1); }
            for (let i = 0; i < 6; i++) bong(x, i * TAU / 6 + S.t * (3 - 2 * p), 1.5, 3 + 4 * (1 - p), .6); xoayM("k1", [x - .8, 0, 1.5], -1.2 + .7 * p, 7.6 - 2 * p, 1.4, 58, { lia: .5, net: .06, nghieng: .09 * sin(S.t * 3) * (1 - p) }); },
          // 2. one on-beat peck: the axle jams, the whole street freezes
          () => { const s = S.s, x = 2.4; if (s.cho) { den(x, { st: "tua", loai: "quat", k: 1, v: 16 }); const u = s.dan ? 0 : s.q; meoO(x - 2.6, 0, .4 * u, PH, { p: S.TU.thu(1.2 * u) }); nhip(x - 2.6, 0, u); KK.toiD = max(KK.toiD, .15 * u); may("k2", [x - 5.0, -2.2 + .6 * u, 1.2], [x, 0, 1.5], 50 - 8 * u, { lia: .4, net: .2 }); return; }
            if (s.hong) { truot(() => den(x, { st: "tua", loai: "quat", k: 1, fired: true, v: 16 }), -7); return; }
            const u = doan(s.t, 0, .15); meoO(lerp(x - 2.6, x - 1.4, ease(u)), -.1, .4 + .9 * u, PH, { p: { ...S.TU.vung, pitch: .9, nod: .6 } }); den(x, { st: "choang", v: s.t < .15 ? 16 : 0, vat: .15 * sin(s.t * 45) * max(0, 1 - s.t) }); if (s.don === 2) { chot(x - 1.1, -.6, 1.9, 1.3, C.kim); tieng("choang", 1, .7); for (let i = 1; i < 4; i++) quad(1, x, 0, 1.5, .5, 4 * i, .3 + .2 * i, C.kim, .8); }
            may("k3", [x - 4.2 - s.t, -3.8, 2.2], [x - .2, 0, 1.6], 52, { net: .15, nghieng: -.06 }); },
          // 3. curl up and pierce through the paper
          () => { const s = S.s, x = 2.4; if (s.cho) { den(x, { st: "loang", v: 0 }); meoO(x - 4.4, 0, 0, PH, { p: S.TU.thu(1.4 * s.q) }); chuanBi(); may("k4", [x - 7.4, -1.6 - s.q, .7], [x, 0, 1.6], 52, { lia: .4, net: .14 }); return; }
            if (s.hong) { truot(() => den(x, { st: "loang", v: 2 }), -7); return; }
            const u = doan(s.t, 0, .8), px = lerp(x - 4.4, x + 3.6, u), z = .9 + 1.0 * sin(PI * u); den(x + .4 * sin(PI * clamp((s.t - .4) * 2)), { st: "choang", v: 1.5 * doan(s.t, .4, 1), vat: .3 * sin(PI * clamp((s.t - .4) / .6)) });
            meoO(px, 0, u < 1 ? z : 0, PH, u < 1 ? { p: S.TU.khoan } : { p: S.TU.quy }); if (u < 1) { meoLan(s.t * 30); vet(0, px - .4, 0, z + .5, .7, C.kim); } if (s.don === 2) { cuNang(x, -.5, 1.5, LUA, 1.4, true); tieng("trungnang", 1, .9); } if (qua(.4)) for (let i = 0; i < 40; i++) hat(x + rnd(1), rnd(1), 1.5 + rnd(1), rnd(5), rnd(5), 3 * random(), i % 3 ? [1, .84, .56] : MUC, .28, 1.4, -5);
            may("k5", [x - .4, -6.2, 1.2], [x + .4, 0, 1.6], 58, { lia: .1, net: .06, nghieng: .06 * sin(PI * u) }); },
          // 4. the lantern turns slowly, every shadow gets a turn; asked to crow once, the rooster stretches its neck then apologises
          () => { const s = S.s, x = 2.4, boss = o => den(x, { st: "loang", v: .2, ...o }); if (s.cho) { boss(); meoO(-1.2, 0, 0, PH, { p: S.TU.khoe }); nhip(-1.2, 0, s.q); for (let i = 0; i < 5; i++) glow(x + cos(i * 1.26 + S.t * .4) * 1.5, sin(i * 1.26 + S.t * .4) * 1.5, 1.5, .9, MUC, .8); may("k6", [-4.6 + .6 * s.q, -4.0, 1.6], [1.0, 0, 1.5], 52, { lia: .5, net: .2 }); return; }
            if (s.hong) { truot(boss, -7); return; }
            const u = s.t, v = max(.6, 6 - 4 * u); den(x, { st: "yen", v: u < .5 ? 5 : v }); if (qua(.5)) { tieng("quet", .5, .6); vong(x, 0, 1, 7, 1.4, .8, C.kim); }
            // the shadows step out of the paper and stroll once around the lantern
            const ra = ease(doan(u, .8, 2.2)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + u * .55, r = 1.1 + 2.4 * ra; glow(x + cos(a) * r, sin(a) * r, .7 + .12 * abs(sin(u * 4 + i)), .8, LUA, .7 * ra); if (ra > .1) quad(1, x + cos(a) * r, sin(a) * r, .1, .5, .5, .05, MUC, .7, true); }
            const hit = ease(doan(u, 5.2, 6.2)), ngam = ease(doan(u, 6.6, 6.9)), cui = ease(doan(u, 7.4, 8.2));
            meoO(-1.2, -1.4, 0, PH + .3, { p: { pitch: .28 - .34 * hit * (1 - ngam), sq: 1 + .18 * hit * (1 - ngam), nod: -.6 * hit * (1 - ngam) + .35 * cui, mouth: .9 * hit * (1 - ngam), eye: 1 - .4 * hit - .3 * cui, p1: .15 + .5 * hit * (1 - ngam), p2: .15 + .5 * hit * (1 - ngam), f1: .06, f2: .06, ear: -.3 * cui } });
            if (qua(6.65)) tieng("dap", .3, 1.7); if (u > 5.4 && u < 6.6 && random() < .3) hatNguoc(-1.0, -1.4, 1.4, C.kim, 1, 1.4); if (qua(8.8)) { noSen(.3, -2.6, .1, .4); tieng("nosen", .6, 1); } if (random() < .25) hat(rnd(9), rnd(7), 4 + rnd(1), 0, 0, .3, [1, .66, .30], .16, 3, 0);
            if (u < 2.2) may("k7", [x - 4.4, -5.0, 2.4], [x, 0, 1.4], 54, { lia: .5, net: .15 }); else if (u < 5) xoayM("k8", [x, 0, 1.3], -.9 + .18 * (u - 2.2), 7.4, 2.8, 52, { lia: .6, net: .12 }); else may("kl", [1.4 - .1 * u, -5.2, 1.3], [-.9, -1.2, 1.35], 42, { lia: .6, net: .45 }); },
        ],
      };
    },
  });

  /* ============================================================ Fish Spirit
     lunge → silver scales → fake crow → tail thrash, body slam → slips into the dark. Takedown: peck off the crest string, knock off the beak, shake out all the white feathers, relight the lanterns row by row. */
  R.them("ngutinh", {
    kt: { R: 1.0, H: 1.35, Z: 0, X: 2.0, M: 2.15, xa: 5.2, khi: 2.4, nz: 1.75, dan: "vaybac" },
    hoi: [
      { id: "ngutinh_phong", pha: 1, mau: .16, nhip: [NE(1.6, "XOÈ CÁNH!"), LIEN("MỔ LIÊN HỒI!")] },
      { id: "ngutinh_vay", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("PHÓNG LÔNG!")] },
      { id: "ngutinh_gay", pha: 2, mau: .17, nhip: [NHAY(1.9), J("MỔ CHO NGHẸN!", .7, 1.0, 2.2, [[.25, 3, 1], [.7, 5, 2]])] },
      { id: "ngutinh_duoi", pha: 2, mau: .16, nhip: [ne_("NHẢY ĐUÔI!", 1.6, 1.1), ne_("BẬT LÊN!", .2, 1.3), NEN] },
      { id: "ngutinh_an", pha: 3, mau: .19, nhip: [ne_("XOÈ CÁNH!", 2.2, 1.0), J("MỔ!", .2, .8, .9, [[.2, 2, 1]]), K("THẮP ĐÈN!", .6, .95, 2.8, [[.5, 6, 2]])] },
    ],
    ket: [CK("J", "MỔ ĐỨT DÂY MÀO!", 2.4, 1.0, 1.4, [[.3, 2, 2]]), CK("L", "GẠT CÁI MỎ!", .6, .9, 1.2, [[.25, 2, 1]]), DON("J", "GIŨ SẠCH LÔNG!", .7, .9, [[.1, 2, 2]]), CK("K", "HẤT XUỐNG PHỐ!", .8, 1.0, 9.6, [[.4, 3, 2], [1.2, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "XOÈ CÁNH!": "WING GUARD!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "MỔ CHO NGHẸN!": "PECK THE CROW SHUT!", "NHẢY ĐUÔI!": "JUMP THE TAIL!", "MỔ!": "PECK!", "THẮP ĐÈN!": "LIGHT THE LAMPS!", "MỔ ĐỨT DÂY MÀO!": "SNIP THE COMB STRING!", "GẠT CÁI MỎ!": "KNOCK OFF THE BEAK!", "GIŨ SẠCH LÔNG!": "SHAKE OFF THE FEATHERS!", "HẤT XUỐNG PHỐ!": "TOSS IT TO THE STREET!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, truot, may, xoayM, meoO, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const BAC = [.74, .90, 1], TRG = [.96, .95, .92], DO = [.90, .12, .10], MO = [.98, .70, .22];
      /** place the fish; tat: how many lantern rows are out, trut: whether the rooster feathers have been shed */
      const ca = (x, o = {}) => { S.A.tatDen = o.tat || 0; bo(x, { ...o, b: { trut: !!o.trut, an: o.an || 0 } }); };
      const long = (x, y, z, n, c = TRG, v = 3) => { for (let i = 0; i < n; i++) hat(x + rnd(.6), y + rnd(.6), z + rnd(.5), rnd(v), rnd(v), 2 * random(), c, .26, 1.8, -2.4, 1.2); };
      /** the fake crow: silver rings rising from the beak to the sky */
      const tieng_ = (x, q) => { for (let i = 0; i < 3; i++) { const w = q - i * .18; if (w > 0 && w < 1) quad(1, x - .8, 0, 2.4 + 1.6 * w, 4 * w, 4.4 * w + .3, .1, BAC, 1 - w); } };

      return {
        ra: w => { const u = doan(w, .5, 1.3), tat = w > 2.0 ? 2 : w > 1.6 ? 1 : 0; ca(lerp(7, 4, ease(u)), { st: w < 1.6 ? "nghi" : "gay", loai: w > 1.6 ? "gay" : "", k: doan(w, 1.6, 2.1), fired: w > 2.1, z: u < 1 ? lerp(5, 0, u) + 2.6 * sin(PI * u) : 0, tat }); if (w > 2.0) tieng_(4, (w - 2.0) * 2); if (qua(2.95)) { splash(4, 0, 2.2); tieng("damda", 1, .9); long(4, 0, 1, 16); } if (qua(3.45)) tieng("cao2", 1, .45); if (qua(3.75)) tieng("truot", .7, .7); },

        hoi: {
          ngutinh_phong: [ne("ngang", { dan: u => { ca(4.6 + .8 * u, { st: "phong", loai: "lao", k: u }); if (qua(.2)) ke("bao", { loai: "lao" }); if (random() < .4) splash(5.6 + rnd(.6), rnd(.8), .7); }, toi: q => { const x = lerp(5.4, -2.6, q ** 1.3); ca(x, { st: "phong", loai: "lao", k: 1, fired: q > .03, z: .5 * sin(PI * q) }); splash(x + 1, rnd(.6), .6); }, qua: T => { ca(-2.6 - 16 * T, { st: "phong", loai: "lao", k: 1, fired: true, y: .6 * T }); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", .9, 1.1); long(-4, 0, 1, 12); } } }),
            lien({ x: 3, cho: () => { ca(3, { st: "met" }); long(3, 0, 1.4, random() < .2 ? 1 : 0); } })],
          ngutinh_vay: [0, 1, 2].map(i => tra(i, { dau: (x, u) => { ca(x, { st: "vay", loai: "dan", k: u }); if (random() < .7) hat(x + rnd(.8), rnd(.8), 1 + random(), 0, 0, 2, BAC, .2, .4, 0); }, nem: x => ca(x, { st: "vay", loai: "dan", k: 1, fired: true, y: [0, .8, -.8][i], a: -PH + [0, .25, -.25][i] }), no: () => ke("ra", { loai: "dan" }) }))
            .concat(chuong({ cho: x => ca(x, { st: "loang" }), no: H => { long(H[0], H[1], H[2], 30, BAC, 6); tieng("truot", .7, 1.5); } })),
          ngutinh_gay: [
            ne("nhay", { may: u => may("a", [-6.6 - u, -5.0, .6], [3.4, 0, 2.6 + u], 60, { net: .06, nghieng: .07 }), dan: u => { ca(4.2, { st: "gay", loai: "gay", k: u }); if (qua(.3)) { ke("bao", { loai: "gay" }); tieng("canhbao", .6, 1.5); } hatNguoc(3.4, 0, 2.6, BAC, 1, 1.8); }, toi: q => { ca(4.2, { st: "gay", loai: "gay", k: 1, fired: true }); tieng_(4.2, q * 1.3); song(4.2, 0, lerp(1, 8.2, q)); }, qua: T => { ca(4.2, { st: "gay", loai: "gay", k: 1, fired: true, tat: T > .5 ? 2 : 1 }); tieng_(4.2, 1.3 + T); song(4.2, 0, 8.2 + 9 * T); if (qua(0)) { ke("ra", { loai: "gay" }); tieng("cao2", 1, .45); tieng("truot", .8, .6); } } }),
            () => { const s = S.s, x = 3.2; if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1; ca(x, { st: "gay", loai: "gay", k: .6 * u + .4 * (s.dan ? 0 : s.q), tat: 2 }); meoO(-2.8, 0, 0, PH, { p: S.TU.thu(1.3 * s.q) }); quad(1, -2.8, 0, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.kim, s.dan ? 0 : .9, true); hatNguoc(x - .8, 0, 2.6, BAC, 1, 1.6); may("b", [x - 4.6, -2.8 + 1.0 * s.q, 1.4 + s.q], [x - .2, 0, 2.3], 48 - 8 * s.q, { lia: .4, net: .2 }); return; }
              if (s.hong) { truot(() => { ca(x, { st: "gay", loai: "gay", k: 1, fired: true, tat: 3 }); tieng_(x, .6); }, -7); return; }
              const u = doan(s.t, 0, .25), d = s.t - .7; meoO(lerp(-2.8, x - 1.4, ease(u)) - 2.4 * out(d), -.1, (s.t < .7 ? 2.0 * ease(u) : 2.0 * (1 - doan(d, 0, .5))), PH, d < 0 ? { p: { ...S.TU.vung, pitch: .9, nod: .5 * abs(sin(s.t * 16)) } } : { p: S.TU.da, spin: -TAU * ease(d / .7) }); vet(0, S.m.x, 0, S.m.z + .5, .4, mauKhi());
              ca(x + 1.6 * out(d), { st: d > 0 ? "choang" : "loang", tat: d > .3 ? 0 : 2, lat: d > 0 ? -.4 * sin(PI * clamp(d)) : 0 }); if (s.don === 1) { cu(x - .9, -.6, 2.2, C.kim, 1); tieng("dap", 1, .8); } if (s.don === 2) { cuNang(x - .8, -.6, 2.2, C.kim, 1.25); tieng("choang", 1, 1.3); long(x, 0, 2, 20); } may("b2", [x - 4.0, -4.8, 1.0], [x, 0, 1.9], 58, { lia: .12, net: .08, nghieng: .06 }); }],
          ngutinh_duoi: [
            ne("nhay", { may: u => may("a", [-7.6, 3.6, 1.0], [.4, 0, 1.0], 58, { net: .08, nghieng: -.07 }), dan: u => { ca(1.6 + 2 * (1 - u), { st: "duoi", loai: "quat", k: u, a: -PH + 1.0 * ease(u) }); if (qua(.2)) ke("bao", { loai: "quat" }); }, toi: q => { ca(1.6, { st: "duoi", loai: "quat", k: 1, a: -PH + 1.0 + 4.6 * q ** 1.4 }); const a = 2.6 - 3.0 * q; slash(1.6 - cos(a) * 3, sin(a) * 3, .6, 2.2, a, BAC, 1, q); }, qua: T => { ca(1.6, { st: "duoi", loai: "quat", k: 1, fired: true, a: -PH + 5.6 + 2 * out(T * 3) }); if (T < .4) vong(1.6, 0, 1, 6, 2, .4, BAC); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .7); splash(-2, 0, 2); } } }),
            ne("len", { nz: 3.2, toi: q => { ca(lerp(3.4, -4, q), { st: "dap", loai: "dam", k: 1, z: 6.8 * sin(PI * q * .88) }); quad(1, -4, 0, .12, 3.2, 3.2, .06, C.sanho, .4 + .5 * q, true); }, qua: T => { ca(-3.8, { st: "met", z: max(0, 2.4 * (1 - T * 9)) }); if (qua(.1)) { ke("ra", { loai: "dam" }); vong(-4, 0, 1, 12, 3, .9, BAC); splash(-4, 0, 3); long(-4, 0, 1, 26, TRG, 6); tieng("songda", 1, .9); CAM.sh = 1.1; } } }),
            () => S.nen()],
          ngutinh_an: [
            () => { const s = S.s; // the whole street is dark, only the two silver eyes glide in the gloom
              const mat = (x, y) => { for (const e of [-.3, .3]) glow(x, y + e, 2.1, .7, BAC, 1); };
              if (s.cho) { const u = s.dan ? clamp(s.t / s.nh.vao) : 1, q = s.dan ? 0 : s.q; KK.toiD = max(KK.toiD, .6 * ease(u * 1.6)); ca(4, { st: "an", loai: "kin", k: u, an: ease(doan(u, .1, .5)), tat: u > .65 ? 3 : u > .4 ? 2 : u > .15 ? 1 : 0 }); if (qua(.3)) { ke("bao", { loai: "kin" }); tieng("truot", .8, .6); } const a = s.dan ? u * 6 : 6 + q * 1.2, r = lerp(5.5, 2.2, q); mat(-3 + cos(a) * r, sin(a) * r); meoO(-3, 0, 0, PH + .7 * sin(S.t * 3) * (1 - q), { p: S.TU.thu(q) }); may("n", [-6.6, -4.2 + 1.4 * q, 2.6 - q], [-2, 0, 1.2], 56, { lia: .5, net: .1, nghieng: .08 * q }); return; }
              if (s.hong) { truot(() => ca(1, { st: "phong", loai: "lao", k: 1, fired: true, tat: 3 }), -8); return; }
              KK.toiD = max(KK.toiD, .5); ca(lerp(1, -7, out(s.t * 1.8)), { st: "phong", loai: "lao", k: 1, fired: true, tat: 3, y: -1.6 * s.u, z: .6 }); if (qua(0)) { tieng("laotoi", .9, 1.3); cu(-2.4, 0, 1, BAC, 1); long(-3, 0, 1.2, 10); } meoO(-3 + .6 * out(s.t * 4), 1.6 * out(s.t * 4), 1.4 * sin(PI * doan(s.t, 0, .7)), PH - .5, { p: s.t < .7 ? S.TU.che : S.TU.dap }); may("n2", [-6.6, -3.6, 2.0], [-2.6, 0, 1.2], 60, { lia: .12, net: .06 }); },
            () => { const s = S.s; KK.toiD = max(KK.toiD, .45); const boss = o => ca(1.6, { st: "nghi", y: -2.2, a: -PH - .6, tat: 3, ...o });
              if (s.cho) { const u = s.dan ? ease(s.t / .2) : 1; boss({ an: .7 * (1 - u * .5) }); meoO(-2.2, 1.4, 0, PH + .7, { p: S.TU.thu(1.3 * s.q) }); quad(1, -2.2, 1.4, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.kim, .9, true); may("m", [-5.0, 4.2, 1.6], [0, -.8, 1.4], 54, { lia: .25, net: .14 }); return; }
              if (s.hong) { truot(() => boss({ st: "gam" }), -8); return; }
              boss({ st: "loang" }); const u = doan(s.t, 0, .2); meoO(lerp(-2.2, .7, ease(u)), lerp(1.4, -1.7, ease(u)), 1.6 * sin(PI * doan(s.t, 0, .5)), PH + .7, { p: S.TU.vung }); if (s.don === 1) { cu(1.1, -1.9, 2, C.kim, 1.2); long(1.4, -2, 1.8, 16); tieng("dap", 1, 1.1); } may("m", [-5.0, 4.2, 1.6], [0, -.8, 1.4], 54, { net: .12 }); },
            () => { const s = S.s, x = 3.0; if (s.cho) { ca(x, { st: "loang", tat: 3 }); KK.toiD = max(KK.toiD, .4); meoO(-3.2, 0, 0, PH, { p: S.TU.tu(s.q) }); chuanBi(); glow(-2.6, -1.2, 1.1, .5 + 1.8 * s.q, C.kim, 1); may("o", [-6.4, -2.0, .8], [1.4, 0, 1.9], 56, { lia: .4, net: .12 }); return; }
              if (s.hong) { truot(() => ca(x, { st: "gay", loai: "gay", k: 1, fired: true, tat: 3 }), -8); return; }
              const d = s.t - .5, tat = d < .1 ? 3 : d < .5 ? 2 : d < .9 ? 1 : 0; KK.toiD = max(KK.toiD, .13 * tat); meoO(-3.2, 0, 0, PH, { p: S.TU.chuong }); const u = doan(s.t, .1, .5); if (u > 0 && u < 1) { const px = lerp(-2.4, x - .8, u); glow(px, 0, 1.6, 2.6, C.kim, 1); for (let i = 0; i < 3; i++) hat(px - rnd(.5), rnd(.5), 1.6 + rnd(.5), -6, 0, 0, [1, .66, .26], .3, .4, 0); vet(1, px, 0, 1.6, 1.0, C.kim); }
              ca(x + 2.6 * out(d), { st: d > 0 ? "choang" : "loang", tat, z: 1.6 * sin(PI * clamp(d / .9)), lat: d > 0 ? -.9 * sin(PI * clamp(d / 1.4)) : 0 }); if (s.don === 2) { cuNang(x - .7, -.5, 1.7, C.kim, 1.45, true); noSen(x - .7, -.5, 1.6, .6); long(x, 0, 1.6, 40, TRG, 7); } if (qua(.95) || qua(1.35)) tieng("hoanhao", .5, qua(1.35) ? 1.5 : 1.2);
              may("o2", [-6.4 - s.t * .5, -5.0, 1.0 + s.t * .3], [1.8, 0, 2.0], 62, { lia: .15, net: .04 }); }],
        },

        ket: [
          // 1. peck the string tying the crest: the fake crest springs off
          () => { const s = S.s, x = 2.4, boss = o => ca(x, { st: "gay", loai: "gay", k: .8, tat: 3, ...o }); if (s.cho) { const u = s.dan ? ease(s.t / 1.6) : 1; boss({ k: .8 * u }); meoO(lerp(-5.5, -1.2, u), -.2, 0, PH, u < 1 ? { st: "di", spd: 8 } : { p: S.TU.thu(1.3 * s.q) }); beam(x - .5, -.5, 2.8, x - .5, .5, 2.8, .02 + .02 * s.q, MO); may("k1", [-3.8 + u, -3.0, .7], [x - .4, 0, 2.6], 56 - 8 * s.q, { lia: .5, net: .16, nghieng: -.07 }); return; }
            if (s.hong) { truot(() => boss({ k: 1, fired: true }), -7); return; }
            const u = doan(s.t, 0, .3), d = s.t - .3; meoO(lerp(-1.2, x - .9, ease(u)) + 1.6 * out(d), -.2 - .8 * out(d), 2.9 * ease(u) * (1 - doan(d, .2, .8)), PH, d < .2 ? { p: { ...S.TU.vung, pitch: .9, nod: .5 } } : { p: S.TU.dap }); boss({ st: d > 0 ? "met" : "gay", tat: d > .4 ? 2 : 3 }); if (s.don === 2) { cuNang(x - .6, -.5, 3.0, C.kim, 1); tieng("cao2", 1, 1.9); } if (d > 0 && d < 1) { glow(x + 1.4 * d, -.4 - d, 3.0 + 2 * d - 4 * d * d, 1.1, DO, .9); long(x, -.4, 3, 2, DO, 2); }
            may("k2", [-2.6, -4.6, 1.6], [x, -.4, 2.4], 56, { lia: .12, net: .08 }); },
          // 2. swat away the crooked strap-on beak
          () => { const s = S.s, x = 2.4, boss = o => ca(x, { st: "duoi", loai: "quat", k: 1, tat: 2, ...o }); if (s.cho) { boss({ a: -PH + .8 * s.q }); meoO(x - 2.4, -.1, 0, PH, { p: S.TU.thu(s.q) }); glow(x - .9, -.1, 1.9, 1.0, MO, .9); may("k3", [x - 4.0, 2.8, 1.2], [x - .4, 0, 1.6], 52, { lia: .4, net: .18, nghieng: .08 * s.q }); return; }
            if (s.hong) { truot(() => boss({ fired: true }), -7); return; }
            const u = doan(s.t, 0, .25), d = max(0, s.t - .25); boss({ fired: true, st: "loang", tat: s.t > .6 ? 1 : 2, a: -PH + .8 + 3.4 * ease(doan(s.t, 0, .5)) }); meoO(lerp(x - 2.4, x - 1.3, u), -.1, 1.5 * sin(PI * doan(s.t, 0, .7)), PH + TAU * ease(doan(s.t, 0, .6)), { p: s.t < .7 ? S.TU.da : S.TU.dap }); if (s.don === 1) { cu(x - 1, -.4, 1.9, C.kim, 1.2); tieng("trungnang", .8, 1.5); } if (d > 0) { const w = min(1, d); quad(2, x - 1 - 3 * w, -.4 - 2 * w, max(.15, 1.9 + 3 * w - 5 * w * w), .2, .5, .14, MO, 1); glow(x - 1 - 3 * w, -.4 - 2 * w, max(.15, 1.9 + 3 * w - 5 * w * w), .8, MO, .8); }
            may("k4", [x - 3.6, 4.2 - 1.2 * s.u, 1.0], [x - .6, 0, 1.6], 56, { net: .1 }); },
          // 3. cling to its back and shake until all the white feathers fall
          () => { const s = S.s, x = 2.4, p = s.hong ? 0 : s.dan ? .2 : clamp(s.k.pos), rung = sin(S.t * 24) * (.1 + .25 * p), boss = () => ca(x, { st: "loang", tat: 1, vat: rung * .6, y: rung, trut: p > .97 }); if (s.hong) { truot(boss, -7); return; } boss();
            const u = s.dan ? ease(s.t / .5) : 1; meoO(lerp(x - 2.4, x - .5, u), rung - .2, lerp(0, 2.3, u) + .3 * abs(sin(S.t * 12)), PH + rung, { p: { ...S.TU.dap, pitch: .7 + .5 * abs(sin(S.t * 12)), nod: .5 * abs(sin(S.t * 12)) } }); if (!s.dan) { long(x, 0, 1.4, random() < .4 + p ? 2 : 0, TRG, 4); if (random() < .12) tieng("truot", .25, 1.8); }
            xoayM("k5", [x, 0, 1.7], -1.3 + 2.2 * p, 6.4 - p, 2.0 - .6 * p, 54, { lia: .4, net: .1, nghieng: .06 * sin(S.t * 8) * p }); },
          // 4. flip the fish onto the street; lights return, the fish pants and asks why someone with a real voice leaves it unused
          () => { const s = S.s, x = 2.4; if (s.cho) { ca(x, { st: "loang", tat: 1 }); meoO(-1.6, 0, 0, PH, { p: S.TU.thu(1.5 * s.q) }); chuanBi(); may("k6", [-4.8, -2.4, .5], [x - .4, 0, 1.8], 58 - 8 * s.q, { lia: .4, net: .12, nghieng: -.08 * s.q }); return; }
            if (s.hong) { truot(() => ca(x, { st: "gam", tat: 1 }), -7); return; }
            const u = s.t; if (u < 2.4) { const w = doan(u, 0, .4), d = u - .4; meoO(lerp(-1.6, x - 1.2, ease(w)), -.1, 1.2 * sin(PI * doan(u, 0, .9)), PH, u < .9 ? { p: S.TU.vung } : { p: S.TU.dap }); const roi = doan(u, .4, 1.2), z = 6 * sin(PI * roi); ca(x + 1.4 * roi, { st: "choang", trut: true, z, lat: -TAU * ease(roi), tat: 1 }); if (s.don === 2) { if (qua(.4)) { chot(x - .6, -.5, 1.6, 1.4, C.kim); long(x, 0, 1.6, 70, TRG, 7); } } if (qua(1.2)) { cuNang(x + 1.4, -.3, .5, BAC, 1.2); vong(x + 1.4, 0, 1, 11, 2.4, .9, BAC); tieng("damda", 1, .8); CAM.sh = 1; }
              if (d > 0) long(x + .7, 0, 3, random() < .5 ? 1 : 0, TRG, 3); may("k7", [-3.6, -5.6, .9], [x + .4, 0, 1.6 + z * .6], 60, { lia: .1, net: .05 }); return; }
            const tat = u < 3.4 ? 1 : 0; if (qua(3.4)) tieng("hoanhao", .6, 1.3); const tho = sin(u * 5) * .05, noi = u > 4.2 && u < 6.4;
            ca(x + 1.2, { st: "yen", trut: true, tat, a: -PH - .2, cuiDau: .1 + tho, z: max(0, tho) * .4 }); if (noi && random() < .3) hat(x + .4, -.6, 2.2, -1, -.4, .5, BAC, .18, .6, 0);
            meoO(-.8, -.6, 0, PH + (u > 7.6 ? -.9 * ease(doan(u, 7.6, 8.4)) : .2), { p: { pitch: .28, sq: 1, nod: -.1 + .4 * ease(doan(u, 6.8, 7.6)), eye: u > 6.8 ? .45 : 1, mouth: u > 8.4 && u < 9 ? .4 : 0, f1: .06, f2: .06, p1: .15, p2: .15, ear: u > 6.8 ? -.3 : .2 } });
            if (random() < .3) long(x + rnd(3), rnd(3), 4, 1, TRG, .8); if (qua(9.0)) { noSen(.4, -2.0, .1, .4); tieng("nosen", .6, .9); }
            if (u < 4.2) may("k8", [-4.4 + .3 * u, -5.6, 2.6], [1.8, 0, 1.3], 54, { lia: .5, net: .15 }); else if (u < 6.6) may("k9", [-.6, -3.4, 1.6], [x + 1.0, 0, 1.6], 42, { net: .45 }); else xoayM("kl", [-.8, -.6, 1.2], .5 + .06 * (u - 6.6), 4.6 + .4 * max(0, u - 8.4), 1.2, 44, { lia: .5, net: .4 }); },
        ],
      };
    },
  });

  /* ============================================================ The Silent Clock
     slashing hand → gears → pendulum → clock rain, smash → striking the hour. No ticking: count one, two, three in your head and the hand reaches the Mão hour. Takedown: count three, breathe in, give one small crow. */
  R.them("dongho", {
    kt: { R: 1.3, H: 2.2, Z: 0, X: 2.4, M: 3.6, xa: 7.2, khi: 3.4, nz: 2.6, dan: "rang" },
    hoi: [
      { id: "dongho_kim", pha: 1, mau: .16, nhip: [ne_("CHUI DƯỚI KIM!", 1.7, .9), ne_("NHẢY QUA KIM!", .2, 1.1), LIEN("MỔ LIÊN HỒI!")] },
      { id: "dongho_banh", pha: 1, mau: .17, nhip: [TRA(1.6), TRA(.5), CHUONG("PHÓNG LÔNG!")] },
      { id: "dongho_lac", pha: 2, mau: .17, nhip: [ne_("LÁCH QUẢ LẮC!", 1.8, .9), ne_("LÁCH NỮA!", .15, .9), J("MỔ DÂY LẮC!", .5, .95, 2.2, [[.35, 2, 1], [.9, 5, 2]])] },
      { id: "dongho_roi", pha: 2, mau: .16, nhip: [NE(1.8, "LÙI LẠI!"), NHAY(.5), NEN] },
      { id: "dongho_diem", pha: 3, mau: .19, nhip: [J("MỘT", 2.2, .9, .6, [[.1, 1, 1]]), J("HAI", .2, .7, .6, [[.1, 1, 1]]), J("BA", .2, .7, .6, [[.1, 2, 1]]), K("GIỜ MÃO!", .3, .9, 3.0, [[.6, 6, 2]])] },
    ],
    ket: [CK("J", "MỘT", 2.6, 1.0, .8, [[.1, 1, 1]]), CK("J", "HAI", .2, .9, .8, [[.1, 1, 1]]), CK("J", "BA", .2, .9, .8, [[.1, 1, 1]]), TICH(.9, .9), CK("K", "Ò... O.", .8, 1.2, 11.0, [[1.2, 2, 1], [2.4, 3, 2]], { cham: [[0, .4, .6]] })],
    en: { "CHUI DƯỚI KIM!": "DUCK THE HAND!", "NHẢY QUA KIM!": "HOP THE HAND!", "MỔ LIÊN HỒI!": "PECK PECK PECK!", "PHÓNG LÔNG!": "THROW FEATHERS!", "LÁCH QUẢ LẮC!": "SLIP THE PENDULUM!", "LÁCH NỮA!": "SLIP AGAIN!", "MỔ DÂY LẮC!": "PECK THE ROD!", "LÙI LẠI!": "BACK OFF!", "MỘT": "ONE", "HAI": "TWO", "BA": "THREE", "GIỜ MÃO!": "THE DAWN HOUR!", "Ò... O.": "COCK... A-DOO." },

    canh: S => {
      const { bo, ke, keu, dan, ne, lien, tra, chuong, truot, may, xoayM, meoO, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot,
        C, K: CAM, KK, quad, burst, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const THEP = [.62, .62, .78], DONG = [1, .80, .42], SON = [.90, .18, .12];
      /** place the clock cabinet; gio: which watch the hour hand points to (3 is Mão) */
      const dh = (x, o = {}) => bo(x, { ...o, b: { gioPhim: o.gio, tay: o.tay, cuiDau: o.cuiDau, ngoi: o.ngoi, nam: o.nam, cua: false, an: 0 } });
      /** clock face on the ground, centre (x, 0): n watches lit, hand points to g. The 3 (Mão) faces the rooster */
      const matDat = (x, g, n = 0, r = 4.6) => { for (let i = 0; i < 12; i++) { const a = (i - 3) / 12 * TAU - PH, px = x + sin(a) * r, py = -cos(a) * r, mao = i === 3, on = i < n || mao; glow(px, py, .2, mao ? 2.2 : on ? 1.1 : .6, mao ? C.ngoc : on ? C.kim : DONG, on ? 1 : .6); quad(1, px, py, .08, .3, mao ? 1 : .5, .06, mao ? C.ngoc : DONG, .8, true); } const a = (g - 3) / 12 * TAU - PH; beam(x, 0, .15, x + sin(a) * r * .9, -cos(a) * r * .9, .15, .12, SON); };
      /** pendulum: cord hung high, bob at swing position u (−1..1) at x */
      const lac = (x, u, z = 1.1) => { const y = 5 * u, pz = z + 2.2 * u * u; beam(x, 0, 9.5, x, y, pz, .05, DONG); quad(2, x, y, pz, .2, 1.0, .3, DONG, 1); glow(x, y, pz, 2.4, DONG, .7); };
      const roi = (x, y, w, i) => S.A.h.push({ id: 11 + i, k: "tron", src: "dongho", x, y, r: 1.8, t: w, T: 1, no: false });
      const vo = (x, y) => { burst(x, y, .4, 22, DONG, { v: 8, up: 1.6, s: .22, l: .7, g: -10 }); vong(x, y, .5, 4, 1, .5, DONG); CAM.sh = max(CAM.sh, .5); tieng("dap", .6, 1.6); };

      /** the pendulum sweeps across the rooster's path: twice, two directions */
      const neLac = i => () => {
        const s = S.s, x = -2.2, side = i ? -1 : 1, boss = () => dh(4.8, { st: "lac", loai: "net", k: 1, gio: 6 + 2 * side * sin(S.t * 3), tay: [2.4, .3] });
        const cam = () => may("p" + i, i ? [x + 5.4, -2.2, 1.0] : [x - 5.0, -2.8, 2.2], [x, 0, 1.6 + i], 60, { lia: .3, net: .08, nghieng: side * .06 });
        if (s.cho) { boss(); if (!i && qua(.2)) ke("bao", { loai: "net" }); const q = s.dan ? 0 : s.q; lac(x, -side * (1 - q * q)); quad(1, x, 0, .1, 2, 2, .06, C.sanho, .3 + .5 * q, true); meoO(x, 0, 0, PH, { p: S.TU.thu(q) }); cam(); return; }
        if (s.hong) { truot(() => { boss(); lac(x, .1 * side); }, -7); return; }
        boss(); lac(x, side * sin(PH * clamp(s.t / .6))); if (qua(0)) { tieng("quet", .9, .6 + .2 * i); }
        const u = doan(s.t, 0, .7); meoO(x + side * 1.6 * out(u), 0, i ? 0 : 1.8 * sin(PI * u), PH, i ? { p: { ...S.TU.thu(1), pitch: .95, sq: .6, nod: -.4 } } : u < 1 ? { p: S.TU.bay } : { p: S.TU.dap }); cam();
      };
      /** counting in your head: the street falls silent, each beat one cut and one more watch lit on the clock face */
      const dem = i => () => {
        const s = S.s, x = 3.4, p = [[-1.6, -1.6], [-1.6, 1.6], [-2.6, 0]][i], boss = () => dh(x, { st: "diem", loai: "diem", k: 1, gio: i, tay: [1.0 + .5 * i, 1.0 + .5 * i] });
        const cam = () => may("d" + i, [p[0] - [3.6, 3.2, 2.6][i], p[1] - [3.4, -3.4, 2.0][i], [3.4, 2.2, 1.0][i]], [1.4, 0, 1.2 + .5 * i], 56 - 4 * i, { lia: .3, net: .15 });
        KK.toiD = max(KK.toiD, .22);
        if (s.cho) { boss(); matDat(x, i, i); meoO(p[0], p[1], 0, PH, { p: { ...S.TU.thu(.6 * s.q), eye: .15 } }); quad(1, p[0], p[1], .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.kem, s.dan ? 0 : .7, true); cam(); return; }
        if (s.hong) { truot(() => { boss(); matDat(x, 6, 0); }, -8); return; }
        boss(); matDat(x, i + ease(s.t / .2), i + 1); const u = sin(PI * clamp(s.t / .45)); meoO(lerp(p[0], x - 1.6, u * .7), p[1] * (1 - u * .7), 1.4 * u, PH, { p: { ...S.TU.dap, pitch: .66 + .5 * u, nod: .4 * u } }); if (s.don === 1) cu(x - 1.2, p[1] * .2, 1.6, C.kim, .9); cam();
      };

      return {
        ra: w => { const u = ease(w / 1.5); dh(4.4, { st: w > 1.8 ? "gam" : "nghi", z: -5 * (1 - u), gio: w * 4, tay: w > 1.8 ? [2.2, 2.2] : [.3, .3] }); for (let i = 0; i < 9; i++) { const a = i * 2.4 + w * 2, r = 3.2 * (1 - u); if (u < .95) { glow(4.4 + sin(a) * r, cos(a) * r, .5 + i % 4, 1.2, DONG, .7); quad(2, 4.4 + sin(a) * r, cos(a) * r, .5 + i % 4, .2, .45, .14, DONG, .9); } } if (w < 1.6) CAM.sh = max(CAM.sh, .18); if (w > 1.8) matDat(4.4, (w - 1.8) * 6, 0, 3.4); if (qua(3.0)) vo(3.0, -1.6); },

        hoi: {
          dongho_kim: [
            ne("lach", { may: u => may("a", [-7.0, -3.6, .7], [2.2, 0, 2.6], 60, { net: .08, nghieng: .06 }), dan: u => { dh(3.6 + u, { st: "kim", loai: "quat", k: u, gio: 9 * u, tay: [.3, 2.9 * u] }); if (qua(.2)) ke("bao", { loai: "quat" }); beam(3.6 + u, 0, 3, 3.6 + u + 3 * u, -4 * u, 4.6, .12, THEP); }, toi: q => { dh(3.4, { st: "kim", loai: "quat", k: 1, gio: 9 - 6 * q, tay: [.3, 2.9] }); const a = lerp(2.4, -.2, q); beam(3.4, 0, 2.4, 3.4 - cos(a) * 9, sin(a) * 9, 1.7, .14, THEP); }, qua: T => { dh(3.4, { st: "kim", loai: "quat", k: 1, fired: true, gio: 3, tay: [2.9, .3] }); if (T < .4) { const a = -.2 - 6 * T; beam(3.4, 0, 2.4, 3.4 - cos(a) * 9, sin(a) * 9, 1.7, .14 * (1 - T * 2), THEP); } if (qua(0)) { ke("ra", { loai: "quat" }); slash(-3.6, 0, 1.8, 4, .1, THEP, 1, 1); tieng("cao2", 1, .6); } } }),
            ne("nhay", { toi: q => { dh(3.2, { st: "kim", loai: "quat", k: 1, gio: 3 + 9 * q, tay: [2.9, .3] }); const a = lerp(-2.6, 0, q); beam(3.2, 0, .5, 3.2 - cos(a) * 9, sin(a) * 9, .4, .16, SON); }, qua: T => { dh(3.2, { st: "kim", loai: "quat", k: 1, fired: true, gio: 12, tay: [.3, 2.9] }); if (T < .4) { const a = 6 * T; beam(3.2, 0, .5, 3.2 - cos(a) * 9, sin(a) * 9, .4, .16 * (1 - T * 2), SON); } if (qua(0)) { ke("ra", { loai: "quat" }); tieng("cao2", .9, .8); } } }),
            lien({ x: 3.4, cho: () => dh(3.4, { st: "met", gio: 6, tay: [-.3, -.3] }) })],
          dongho_banh: [
            tra(0, { dau: (x, u) => { dh(x, { st: "banh", loai: "dan", k: u, gio: 4 * u, tay: [2.2 * u, 2.2 * u] }); for (let i = 0; i < 4; i++) { const a = S.t * 7 + i * TAU / 4; dan(x - 1.4 + cos(a) * .9, sin(a) * .9, 2.4 + sin(a * 2) * .4, a, false, .7 * u); } }, nem: x => dh(x, { st: "banh", loai: "dan", k: 1, fired: true, gio: 4, tay: [2.6, .4] }), no: () => ke("ra", { loai: "dan" }) }),
            tra(1, { dau: (x, u) => dh(x, { st: "banh", loai: "dan", k: u, gio: 8, tay: [.4, 2.6 * u] }), nem: x => { dh(x, { st: "banh", loai: "dan", k: 1, fired: true, gio: 8, tay: [.4, 2.6] }); for (const e of [-1, 1]) dan(x - 1.5, e * 2.2, 2.4, -PH + e * .4, false, .8); }, no: () => ke("ra", { loai: "dan" }) }),
            chuong({ cho: x => dh(x, { st: "loang", gio: S.t * 9, tay: [1.6, 1.6] }), no: H => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; dan(H[0] + cos(a) * 2, H[1] + sin(a) * 2, H[2] + .5 * sin(i), a, true, .6); } burst(...H, 50, DONG, { v: 11, s: .24, l: 1, g: -6 }); } })],
          dongho_lac: [neLac(0), neLac(1), () => {
            const s = S.s, x = 3.6, px = .4; if (s.cho) { const u = s.dan ? ease(s.t / .5) : 1; dh(x, { st: "lac", loai: "net", k: 1, gio: 6, tay: [2.6, 2.6] }); lac(px, .35 * sin(S.t * 3), 2.2); meoO(lerp(-2.6, -2.0, u), 0, 0, PH, { p: S.TU.thu(1.3 * s.q) }); chuanBi(); may("r", [-5.6, -3.4, .6], [1.0, 0, 3.0], 60, { lia: .4, net: .1, nghieng: -.06 * s.q }); return; }
            if (s.hong) { truot(() => { dh(x, { st: "gam", gio: 6 }); lac(px, 0, 1.1); }, -7); return; }
            const u = doan(s.t, 0, .35), d = s.t - .9; meoO(lerp(-2.0, px - .5, ease(u)) - 2 * out(d), 0, d < 0 ? 4.6 * ease(u) : 4.6 * (1 - doan(d, 0, .7)), PH, d < 0 ? { p: { ...S.TU.vung, pitch: .9, nod: .4 * abs(sin(s.t * 18)) } } : { p: d < .7 ? S.TU.da : S.TU.dap });
            if (d < 0) { dh(x, { st: "lac", loai: "net", k: 1, gio: 6, tay: [2.6, 2.6] }); lac(px, .08 * sin(s.t * 30), 2.2); } else { const roi_ = d * d * 9; lac(px + 3 * clamp(d * 2), 0, max(.4, 2.2 - roi_)); dh(x + 2 * out(d - .2), { st: "choang", gio: S.t * 12, z: 1.0 * sin(PI * clamp((d - .2) / .7)), lat: -.45 * sin(PI * clamp((d - .2) / 1.2)) }); }
            if (s.don === 1) { cu(px, -.4, 5.0, C.kim, 1); tieng("dap", .9, 2); } if (s.don === 2) { cuNang(px, -.4, 4.8, C.kim, 1.2); tieng("cao2", 1, 1.6); } if (qua(1.15)) vo(x - .6, 0);
            may("r2", [-4.4, -6.2, 2.4 - 1.2 * s.u], [1.4, 0, 3.0 - 1.0 * s.u], 60, { lia: .15, net: .06 });
          }],
          dongho_roi: [
            ne("lui", { xm: -3.2, xa: 3.6, nz: 2.6, may: u => may("a", [-9.0, -5.4, 2.0], [-1.6, 0, 2.4 - u], 64, { net: .03, nghieng: .07 }), dan: u => { dh(4.6, { st: "roi", loai: "mua", k: u, gio: 10 * u, tay: [3.0 * u, 3.0 * u] }); if (qua(.2)) ke("bao", { loai: "mua" }); for (let i = 0; i < 4; i++) roi(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i], .1 + .3 * u, i); },
              toi: q => { dh(4.6, { st: "roi", loai: "mua", k: 1, gio: 10, tay: [3, 3] }); for (let i = 0; i < 4; i++) roi(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i], .4 + .6 * q, i); },
              qua: T => { dh(4.6, { st: "roi", loai: "mua", k: 1, fired: true, gio: 10, tay: [3, 3] }); for (let i = 0; i < 4; i++) if (qua(.02 + .1 * i)) vo(-3.2 + [0, 1.6, -.8, 2.6][i], [0, 1.6, -1.8, -1][i]); } }),
            ne("nhay", { dan: u => dh(3.8, { st: "dam", loai: "dam", k: u, gio: 6, tay: [3.1 * u, 3.1 * u] }), toi: q => { dh(3.8 - 1.4 * q, { st: "dam", loai: "dam", k: 1, z: 4.6 * sin(PI * q * .8), gio: 6, tay: [3.1, 3.1] }); quad(1, -.6, 0, .12, 5, 5, .06, C.sanho, .3 + .5 * q, true); }, qua: T => { dh(1.6, { st: "met", gio: 6, z: max(0, 3 * (1 - T * 9)), tay: [-.6, -.6] }); if (qua(.1)) { ke("ra", { loai: "dam" }); vong(.4, 0, 1, 12, 2.6, .9, DONG); burst(.4, 0, .4, 46, DONG, { v: 11, up: 1.6, s: .26, l: .9, g: -10 }); tieng("songda", 1, .7); CAM.sh = 1.2; } } }),
            () => S.nen()],
          dongho_diem: [dem(0), dem(1), dem(2), () => {
            const s = S.s, x = 3.4; if (s.cho) { const g = s.dan ? 2 : 2 + s.q; dh(x, { st: "diem", loai: "diem", k: 1, gio: g, tay: [2.5, 2.5] }); matDat(x, g, 3); meoO(-1.2, 0, 0, PH, { p: S.TU.thu(1.4 * s.q) }); chuanBi(); may("g", [-4.0 - 2 * s.q, -1.4, .7], [x, 0, 2.6 + s.q], 54, { lia: .4, net: .12 }); return; }
            if (s.hong) { truot(() => { dh(x, { st: "gam", gio: 8 }); matDat(x, 8, 0); }, -8); return; }
            const u = doan(s.t, .1, .6), d = s.t - .6; matDat(x, 3, 12, 4.6 + 3 * out(d)); meoO(lerp(-1.2, x - 1.3, ease(u)) - 1.6 * out(d), -.1, d < 0 ? 3.0 * ease(u) : 3.0 * (1 - doan(d, 0, .7)), PH, d < 0 ? { p: S.TU.khoan } : { p: d < .7 ? S.TU.da : S.TU.dap }); if (d < 0) vet(0, S.m.x - .4, 0, S.m.z + .5, .7, C.ngoc);
            dh(x + 2.8 * out(d), { st: d > 0 ? "choang" : "diem", gio: d > 0 ? 3 + d * 14 * (1 - s.u) : 3, z: 1.8 * sin(PI * clamp(d / .9)), lat: d > 0 ? -.8 * sin(PI * clamp(d / 1.5)) : 0 }); if (s.don === 2) { cuNang(x - .9, -.6, 3.2, C.ngoc, 1.45, true); quad(3, x - .9, -.6, 3.2, 1, 11, .8, C.ngoc, 1, false, 1); noSen(x - .9, -.6, 3.0, .6); } if (qua(1.5)) vo(x + 2.8, 0);
            may("g2", [-5.6 - s.t * .4, -5.8, 1.6 + s.t * .5], [x * .6, 0, 2.2], 62, { lia: .15, net: .04, nghieng: .07 * (1 - s.u) });
          }],
        },

        ket: [
          // 1. "One." Not a tick on the whole street, the rooster counts for itself
          () => demKet(0),
          // 2. "Two."
          () => demKet(1),
          // 3. "Three." The hand creeps to the Mão hour
          () => demKet(2),
          // 4. the hand points to Mão: draw a deep breath, the throat held shut since that night
          () => { const s = S.s, x = 3.2, q = s.hong ? 0 : s.dan ? 0 : s.q, boss = () => dh(x, { st: "diem", loai: "diem", k: 1, gio: 3 + .03 * sin(S.t * 40) * q, tay: [2.6, 2.6], cuiDau: .15 }); if (s.hong) { truot(boss, -8); return; } boss(); matDat(x, 3, 3); KK.toiD = max(KK.toiD, .22 + .2 * q);
            meoO(-1.4, 0, 0, PH, { p: { pitch: .28 - .3 * q, sq: 1 + .2 * q, nod: -.5 * q, eye: 1 - .7 * q, p1: .15 + .45 * q, p2: .15 + .45 * q, f1: .06 - .5 * q, f2: .06 - .5 * q, tilt: .03 * sin(S.t * 40) * q, mouth: .1 * q } });
            if (s.k.held) { hatNguoc(-1.0, 0, 1.5, C.kim, 3, 3); for (let i = 0; i < 2; i++) { const w = 1 - (S.t * 1.3 + i / 2) % 1; quad(1, -1.0, 0, 1.4, 3 * w, 3 * w + .15, .05, C.kim, .6 * q); } } glow(-.9, -.2, 1.4, .4 + 2 * q, C.kim, .8); may("k4", [-4.2 + 3.0 * q, -4.4 + 2.0 * q, .8 + .3 * q], [-1.2 + .8 * (1 - q), 0, 1.5], 50 - 10 * q, { lia: .5, net: .25 + .3 * q }); },
          // 5. give one small crow; the clock falls apart; the rooster cries; the temple lamp across the pond flickers
          () => { const s = S.s, x = 3.2; if (s.cho) { dh(x, { st: "diem", loai: "diem", k: 1, gio: 3, tay: [2.6, 2.6] }); matDat(x, 3, 3); KK.toiD = max(KK.toiD, .4); meoO(-1.4, 0, 0, PH, { p: { pitch: -.02, sq: 1.2, nod: -.5, eye: .3 + .1 * s.q, p1: .6, p2: .6, mouth: .15 } }); glow(-.9, -.2, 1.6, 2.4, C.kim, .8); may("k5", [1.0, -3.0 + .6 * s.q, 1.4], [-1.4, 0, 1.5], 38, { lia: .5, net: .55 }); return; }
            if (s.hong) { truot(() => dh(x, { st: "gam", gio: 8 }), -8); return; }
            const u = s.t;
            if (u < 2.4) { const gay = (u > .4 && u < .9) || (u > 1.2 && u < 2.0); KK.toiD = max(KK.toiD, .4 * (1 - doan(u, .4, 1.6)));
              meoO(-1.4, 0, 0, PH, { p: { pitch: -.08, sq: 1.18, nod: -.62, mouth: gay ? .9 : .1, eye: .3, p1: .65, p2: .65, f1: -.45, f2: -.45 } }); if (qua(.4)) tieng("hoanhao", .5, 1.7); if (qua(1.2)) { tieng("hoanhao", .7, 1.9); tieng("nosen", .5, 1.6); }
              if (gay) for (let i = 0; i < 2; i++) { const w = (u * 1.5 + i / 2) % 1; quad(1, -.8 + 2.4 * w, 0, 1.9 + .5 * w, .2 + 1.2 * w, .4 + 1.3 * w, .05, C.kim, 1 - w); }
              dh(x, { st: u > 1.2 ? "choang" : "diem", gio: 3, vat: u > 1.2 ? .1 * sin(u * 34) : 0, tay: [1.2, 1.2] }); matDat(x, 3, 12); if (s.don === 1) cu(x - 1, -.5, 3.6, C.kim, .8);
              may("k6", [-3.4 - .5 * u, -4.0, 1.2], [.6, 0, 1.9 + .4 * doan(u, 1, 2)], 52, { lia: .4, net: .25 }); return; }
            if (u < 4.8) { const w = u - 2.4; if (qua(2.4)) { for (let i = 0; i < 5; i++) vo(x + rnd(1.6), rnd(1.6)); tieng("songda", .8, 1.2); burst(x, 0, 2.6, 80, DONG, { v: 10, s: .28, l: 1.6, g: -9 }); }
              dh(x + 1.5, { st: "yen", z: -6 * ease(doan(w, 0, 1.4)), gio: 3, cuiDau: .5 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, t = clamp(w * (1.1 + .1 * (i % 3))), r = 1 + 2.8 * t, z = max(.2, 1 + (i % 4) * .9 + 2 * t - 6 * t * t); quad(2, x + cos(a) * r, sin(a) * r, z, .2, .5, .14, DONG, .9); glow(x + cos(a) * r, sin(a) * r, z, .8, DONG, .5); }
              if (s.don === 2) chot(x - .5, -.5, 2.4, 1.2, C.kim); meoO(-1.4, 0, 0, PH, { p: { pitch: .28, sq: 1, nod: -.1, eye: 1, f1: .06, f2: .06, p1: .15, p2: .15 } }); may("k7", [-4.6, -5.4, 1.6], [2.0, 0, 1.8], 56, { lia: .3, net: .1 }); return; }
            S.giau();
            if (u < 7.6) { const k = doan(u, 4.8, 5.8); meoO(-1.4, 0, 0, PH - .25, { p: { pitch: .28, sq: .92, nod: .1 + .3 * k, eye: .2, mouth: u > 5.6 ? .5 + .2 * sin(u * 16) : 0, p1: .08, p2: .08, f1: .06, f2: .06, tilt: .05 * sin(u * 9), ear: -.4 } });
              if (u > 5.4 && random() < .35) { const e = random() < .5 ? 1 : -1; hat(-1.1, e * .24, 1.3, .3, e * .3, .2, [.7, .9, 1], .12, .9, -4); } if (qua(5.8)) tieng("keu", .35, 1.3);
              may("k8", [1.6 - .15 * (u - 4.8), -2.8, 1.25], [-1.3, 0, 1.25], 40, { lia: .6, net: .55 }); return; }
            // across the pond, the lamp on the temple flickers
            const den = [12, 0, 3.2], lay = ease(doan(u, 8.2, 8.6)) * Math.exp(-max(0, u - 8.6) * .8), dy = .9 * lay * sin(u * 5);
            beam(12, 0, 4.6, den[0], dy, den[2], .03, DONG); glow(den[0], dy, den[2], 2.6 + 2 * lay, [1, .72, .34], 1); quad(1, den[0], dy, den[2], .3, .9, .1, C.kem, .9); for (let i = -2; i <= 2; i++) glow(12.8, i * 1.5, 1.4 + (2 - abs(i)) * .9, 1.0, SON, .45); if (qua(8.2)) tieng("hoanhao", .4, .4);
            const quay = ease(doan(u, 8.4, 9.0)); meoO(-1.4, 0, 0, PH - .25 + .25 * quay, { p: { pitch: .28, sq: 1, nod: .3 - .5 * quay, eye: .2 + .8 * quay, mouth: u > 9.6 && u < 10.2 ? .35 : 0, p1: .15, p2: .15, f1: .06, f2: .06 } });
            if (qua(10.0)) { noSen(-.2, -1.6, .1, .45); tieng("nosen", .7, .9); }
            may("kl", [-6.2 - .2 * (u - 7.6), -1.8, 1.7 + .12 * (u - 7.6)], [3, 0, 2.2], 48, { lia: 1.0, net: .2 }); },
        ],
      };
      /** the finale's three counting beats: the camera closes in, one watch lights per count */
      function demKet(i) {
        const s = S.s, x = 3.2, boss = () => dh(x, { st: "diem", loai: "diem", k: 1, gio: i, tay: [2.6, 2.6] });
        const cam = () => { const u = i + (s.cho ? 0 : ease(s.t / .6)); may("e", [-5.4 + .7 * u, -4.8 + .7 * u, 3.0 - .45 * u], [.4 - .4 * u, 0, 1.6], 54 - 3 * u, { lia: .6, net: .12 + .08 * u }); };
        KK.toiD = max(KK.toiD, .22);
        if (s.cho) { const u = s.dan && !i ? ease(s.t / 1.8) : 1; boss(); matDat(x, i, i); meoO(lerp(-5.5, -1.4, u), 0, 0, PH, u < 1 ? { st: "di", spd: 3 } : { p: { pitch: .28, sq: 1 - .08 * s.q, nod: .1, eye: .15, f1: .06, f2: .06, p1: .15, p2: .15 } }); quad(1, -1.4, 0, .1, 2.6 - 1.6 * s.q, 2.6 - 1.6 * s.q, .05, C.kem, s.dan ? 0 : .7, true); cam(); return; }
        if (s.hong) { truot(() => { boss(); matDat(x, 6, 0); }, -8); return; }
        boss(); matDat(x, i + ease(s.t / .2), i + 1); const nhun = Math.exp(-s.t * 7); meoO(-1.4, 0, 0, PH, { p: { pitch: .28, sq: 1 - .12 * nhun, nod: .5 * nhun, eye: .15, f1: .06, f2: .06, p1: .15, p2: .15 } }); if (s.don === 1) { quad(1, -1.4, 0, .1, .4, 4 + i, .12, C.kim, .9, true); glow(-1.4, 0, 2.2, 1.4, C.kim, .7); } cam();
      }
    },
  });
})(typeof self !== "undefined" ? self : this);
