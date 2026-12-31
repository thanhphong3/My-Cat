/* Cinematic script for the Ox chapter (playing the Ox). How to write: kichban/README.md. This file is the template for other chapters. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, NE, NHAY, BAT, LACH, LIEN, HAT, TRA, GAT, GIU, DAM, CHUONG, LAO, NEN, CK, TICH, DON, mua } = R;

  /* ============================================================ The Kite Boy
     kite chop → kite strings strung out → leaf rain → kite wind (brace) → kite flute (shock rings). Finisher: brace until the string is taut, snap it, toss the kite, butt the boy high and lie down for him to climb onto your back. */
  R.them("dieu", {
    kt: { R: .6, H: 1.35, Z: 0, X: 1.9, M: 1.55, xa: 4.4, khi: 2.0, nz: 1.6, dan: "la" },
    hoi: [
      { id: "dieu_bo", pha: 1, mau: .16, nhip: [NE(1.6), LIEN("HÚC TỚI!")] },
      { id: "dieu_day", pha: 1, mau: .17, nhip: [NHAY(1.7), HAT, NEN] },
      { id: "dieu_la", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), CHUONG("HẤT BÙN!")] },
      { id: "dieu_gio", pha: 2, mau: .16, nhip: [GIU(1.7), CHUONG("HÚC TRẢ!")] },
      { id: "dieu_sao", pha: 3, mau: .19, nhip: [NHAY(1.9), BAT(.4), LAO] },
    ],
    ket: [TICH(2.6, .8), CK("J", "GIẬT DÂY!", .6, 1.0, 1.5, [[.2, 2, 2]]), CK("J", "HẤT DIỀU!", .6, .95, 1.4, [[.14, 2, 2]]), CK("K", "HÚC BỔNG!", .7, 1.0, 9, [[.3, 3, 2], [2.6, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "HÚC TỚI!": "CHARGE IN!", "HẤT BÙN!": "FLING MUD!", "GIẬT DÂY!": "YANK THE STRING!", "HẤT DIỀU!": "TOSS THE KITE!", "HÚC BỔNG!": "BUTT HIM SKY-HIGH!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, hat_, tra, chuong, giu, laoX, xe, nuocXe, canMat, may, xoayM, meoO, chay, cu, cuNang, nuocVo, noSen, cot, vet, khi, qua, mauKhi, hatNguoc, vach, truot, ngoi, chot, hoaMua,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, vong, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, vaoN, doan } = S;
      /** place the boy; by default the kite flies behind his left shoulder. k: [x, y, z] kite position */
      const cau = (x, o = {}) => { const t = S.t, k = o.k3 || [x + 1.3 + .4 * sin(t * .7), 1.6, (o.z || 0) + 3.6 + .25 * sin(t * 1.1)]; bo(x, { ...o, b: { kx: k[0], ky: k[1], kz: k[2], cang: o.cang || 0, dut: o.dut, dap: o.dap, ...o.b } }); };
      /** stretched strings: bright streaks across the field */
      const day = (i, x, z, a) => beam(x, -7, z, x + a, 7, z, .05 + .03 * sin(S.t * 30 + i), C.kem);
      const gioThoi = k => { for (let i = 0; i < 4; i++) hat(3 + rnd(3), rnd(4), .3 + 2.4 * random(), -18 * k, rnd(1), .4, i % 2 ? C.nuoc : S.mau(), .17, .5, 0, 0); if (random() < .4) splash(rnd(5), rnd(3), .5); };

      const boDieu = { dan: u => { cau(4.6, { st: "bo", loai: "dam", k: u, k3: [3.6 - u, 1, 4 + 2.4 * u] }); if (qua(.15)) ke("bao", { loai: "dam" }); }, toi: q => { const x = xe(4.6, -2.6, q), k = [x - 1.1, .2, lerp(6.4, 1.2, q)]; cau(x, { st: "bo", loai: "dam", k: 1, fired: q > .05, z: 1.2 * sin(PI * q), k3: k }); vet(1, ...k, .5, S.mau()); nuocXe(x); }, qua: T => { cau(-2.6 - 10 * T, { st: "bo", loai: "dam", k: 1, fired: true, z: .6 + 2 * T, k3: [-3.7 - 12 * T, .2, 1.2 + 4 * T] }); if (qua(0)) { ke("ra", { loai: "dam" }); tieng("cao2", .9, .8); nuocVo(-4, 0, .4); } } };

      const laDieu = { dau: (x, u) => { cau(x, { st: "la", loai: "quat", k: u, k3: [x - .6, .4, 3.4] }); for (let i = 0; i < 2; i++) hat(x + rnd(1.5), rnd(1.5), 1 + rnd(1), rnd(5), rnd(5), 2, [.8, .95, .5], .2, .5, -3); }, nem: x => cau(x, { st: "la", loai: "quat", k: 1, fired: true, k3: [x - .6, .4, 3.4] }), no: () => { ke("ra", { loai: "quat", s: 1, r: 5 }); tieng("ne", .8, 1.4); } };

      return {
        ra: w => { const u = ease(w / 1.2), x = lerp(11, 4.4, u); cau(x, { st: w > 1.4 ? "gam" : "nghi", z: 3.2 * (1 - u), k3: [x + 1.4 - 3 * sin(w * 2), 1.4, 7 - 3 * u] }); if (w < 1.2) { if (random() < .5) hat(x + rnd(1), rnd(1), 3, rnd(1), rnd(1), -2, C.kem, .15, 1, 0); } if (qua(2.2)) tieng("hoanhao", .5, .6); if (qua(3.35)) keu(.9); },

        hoi: {
          dieu_bo: [ne("ngang", boDieu), lien({ cho: () => cau(3, { st: "met", dap: true, k3: [4.2, 1.4, .5] }) })],

          dieu_day: [
            ne("nhay", { may: u => may("a", [-9 + .6 * u, -7.5, 3.6 - .8 * u], [0, .2, 1.4], 58, { net: .05, nghieng: .07 }), dan: u => { cau(4.6, { st: "day", loai: "net", k: u }); if (qua(.2)) ke("bao", { loai: "net" }); for (let i = 0; i < 3; i++) if (u > .25 * i) day(i, 1.5 - 2 * i, .7, i - 1); },
              toi: q => { cau(4.6, { st: "day", loai: "net", k: 1 }); for (let i = 0; i < 3; i++) day(i, xe(3 + 2 * i, -4 + 1.2 * i, q, 1.6), .75, i - 1); }, qua: T => { cau(4.6, { st: "day", loai: "net", k: 1, fired: true }); for (let i = 0; i < 3; i++) day(i, -4 + 1.2 * i - 14 * T, .75, i - 1); if (qua(0)) { ke("ra", { loai: "net" }); tieng("cao1", .9, 1.5); } } }),
            hat_({ x: 3 }), () => S.nen()],

          dieu_la: [tra(0, laDieu), tra(1, laDieu), chuong({ cho: x => cau(x, { st: "loang", k3: [x + .6, 1.2, 2.2] }) })],

          dieu_gio: [
            giu({ mx: -2, tx: .8, Rm: 8.6, boss: u => { cau(4.2, { st: "gio", loai: "dan", k: u, z: .4 * ease(u), k3: [1.8, .6, 3.2 + .4 * sin(S.t * 8)] }); if (qua(.3)) { ke("bao", { loai: "gio" }); tieng("ne", 1, .45); } if (u > .4) gioThoi((u - .4) * 1.6); },
              ep: q => { cau(4.2, { st: "gio", loai: "dan", k: 1, fired: true, z: .4 + .3 * q, cang: q, k3: [1.6 - 1.2 * q, .5, 3 + rnd(.1) * q] }); gioThoi(1 - .5 * q); beam(3.9, 0, 2.0, 1.6 - 1.2 * q, .5, 3, .03 + .1 * q, q > .7 ? C.sanho : C.kem); },
              vo: u => { cau(4.2 + 2 * u, { st: "loang", dap: true, z: 0, lat: -.5 * sin(PI * u), k3: [3 + 2 * u, 1, max(.5, 3 - 6 * u)] }); if (qua(.15)) { tieng("cao2", 1, 1.6); quad(1, 3, 0, 2, 1, 9, .4, C.kem, .9); } } }),
            chuong({ cho: x => cau(x, { st: "loang", dap: true, k3: [x + 1.6, 1.2, .5] }) })],

          dieu_sao: [
            ne("nhay", { dan: u => { cau(3.4, { st: "sao", loai: "song", k: u, z: 1.2 * ease(u) }); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("hoanhao", .9, .5); } if (random() < .3) hat(3.4 + rnd(2), rnd(2), 2.6, rnd(.5), rnd(.5), .8, C.kim, .25, 1.2, 0, 0); }, toi: q => { cau(3.4, { st: "sao", loai: "song", k: 1, z: 1.2 }); song(3.4, 0, lerp(1, 7, q)); }, qua: T => { cau(3.4, { st: "sao", loai: "song", k: 1, fired: true, z: 1.2 }); song(3.4, 0, 7 + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("hoanhao", 1, .7); } } }),
            ne("len", { nz: 3, toi: q => { cau(3.4, { st: "sao", loai: "song", k: 1, z: 1.2 + 2 * q }); for (let i = 0; i < 3; i++) song(3.4, 0, max(.4, lerp(-2 + 1.6 * i, 7.6, q))); }, qua: T => { cau(3.4, { st: "sao", loai: "song", k: 1, fired: true, z: 3.2 + 3 * T }); for (let i = 0; i < 3; i++) song(3.4, 0, 7.6 + 3 * i + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("hoanhao", 1, .9); } } }),
            laoX()],
        },

        ket: [
          // 1. brace in the wind, the kite string slowly tightens
          () => { const q = S.s.hong ? 1 : S.s.dan ? 0 : S.s.q, x0 = -3.4; const boss = () => cau(3.8, { st: "gio", loai: "dan", k: 1, fired: true, z: .6 + .5 * q, cang: q, k3: [-.4 - q, .6, 3.4 + rnd(.12) * q] }); if (S.s.hong) { truot(boss, x0 - 4); return; } boss(); gioThoi(1.2 - .5 * q);
            meoO(x0 - .8 * (1 - q) * (S.s.dan ? ease(S.s.t / 1.2) : 1), 0, 0, PH, { p: { ...S.TU.quy, puff: 1 + q } }); beam(3.6, 0, 2.6, -.4 - q, .6, 3.4, .03 + .12 * q, q > .7 ? C.sanho : C.kem); khi(S.m.x, 0, -.1, 1.3 + q, mauKhi(), .3 + .7 * q); if (S.s.k.held) { hatNguoc(S.m.x, 0, 1, mauKhi(), 3, 2.4); CAM.sh = max(CAM.sh, .2 * q); }
            xoayM("a", [0, 0, 1.6 + .4 * q], -1.35 + .5 * q, 8.6 - 2.4 * q, 1.4 - .6 * q, 58 + 6 * q, { lia: .5, net: .02, nghieng: .08 * q }); },
          // 2. snap the string, the boy loses balance and stumbles toward the ox
          () => { const x0 = -3.4; if (S.s.cho) { cau(3.8, { st: "gio", loai: "dan", k: 1, fired: true, z: 1.1, cang: 1, k3: [-1.4, .6, 3.4 + rnd(.12)] }); gioThoi(.7); meoO(x0, 0, 0, PH, { p: S.TU.thu(1.3 * S.s.q) }); beam(3.6, 0, 2.6, -1.4, .6, 3.4, .15, C.sanho); may("b", [x0 - 3.4 + .4 * S.s.q, -3.2, 1.0], [1.2, .2, 2.4], 60 - 6 * S.s.q, { lia: .4, net: .1, nghieng: -.07 }); return; }
            if (S.s.hong) { truot(() => cau(3.8, { st: "gio", loai: "dan", k: 1, fired: true, z: 1.1, k3: [-1.4, .6, 3.4] }), x0 - 4); return; }
            const u = out(S.s.t / 1.1); cau(lerp(3.8, .6, u), { st: "loang", z: 1.1 + 1.4 * sin(PI * u) - 1.1 * u, lat: -.9 * sin(PI * u), k3: [lerp(-1.4, 2.5, u), .8, 3.4 + 2.4 * u], dut: S.s.t > .7 });
            meoO(x0 - 1.1 * out(S.s.t * 3), 0, 0, PH, { p: { ...S.TU.da, pitch: -.45 } }); if (S.s.don === 2) { cuNang(-1.4, .6, 3.4, C.sanho, .7); tieng("cao2", 1, 1.8); } if (S.s.t < .8) vach(.6); may("c", [-6.8 + u, -5.2, 1.0 + u], [lerp(.6, 0, u), .2, 2.2], 62, { lia: .2, net: .06, nghieng: .08 * (1 - u) }); },
          // 3. toss the wobbling kite up into the sky
          () => { const bx = 2.6, boss = o => cau(bx, { st: "met", z: 0, dap: true, ...o }); if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .5) : 1; boss({ k3: [-.3, -.2, lerp(3.4, 1.1, u) + .15 * sin(S.t * 9)] }); meoO(-2.2, -.2, 0, PH, { p: S.TU.thu(1.2 * S.s.q) }); S.chuanBi(); may("d", [-5.6, -3.0 + .5 * S.s.q, .5], [.4, 0, 1.6], 62, { lia: .35, net: .08, nghieng: .06 }); return; }
            if (S.s.hong) { truot(() => boss({ k3: [-.3, -.2, 1.1] }), -6); return; }
            const u = out(doan(S.s.t, .1, 1.2)), k = [-.3 + 2 * u, -.2 + u, 1.1 + 15 * u]; cau(bx, { st: "loang", cuiDau: -.6 * u, k3: k }); meoO(lerp(-2.2, -.9, out(S.s.t * 6)), -.2, 2.2 * sin(PI * clamp(S.s.t / .8)), PH, S.s.t < .8 ? { p: S.TU.vung } : { p: S.TU.dap });
            if (S.s.don === 2) { cuNang(-.3, -.2, 1.3, mauKhi(), 1); cot(-.5, 0, 1.6, 6, 1.1); tieng("nhay", 1, .8); } vet(1, ...k, .7, S.mau()); may("e", [-4.6, -4.4, .5], [bx * .4, 0, lerp(1.6, 7, ease(u))], 66, { lia: .18, net: 0, nghieng: -.09 * u }); },
          // 4. butt the boy up past the moon, then lie down for him to climb onto your back
          () => { const bx = 2.8; const boss = () => cau(bx, { st: "loang", cuiDau: .3, dut: true }); if (S.s.cho) { boss(); meoO(-4, 0, 0, PH, { st: "di", p: { ...S.TU.thu(1.4 * S.s.q), nod: .25 } }); S.chuanBi(); if (random() < .5) splash(-4.6, rnd(.5), .5 + S.s.q); may("f", [-7.4 + .8 * S.s.q, -2.6, .7], [bx, 0, 1.4], 58 - 8 * S.s.q, { lia: .45, net: .12, nghieng: -.05 * S.s.q }); return; }
            if (S.s.hong) { truot(boss, -6); return; }
            const u = S.s.t;
            if (u < .3) { const w = vaoN(u / .3), x = lerp(-4, bx - 1.2, w); boss(); chay(x, 0, PH, 1.6); vet(0, x - .5, 0, .8, .9, mauKhi()); vach(1, 1); KK.quaD = .1; may("g", [x - 3.2, -2.4, .7], [x + 3, 0, 1.4], 74, { net: 0, nghieng: .06 }); return; }
            if (u < 2.6) { const w = out((u - .3) / 2.3), z = 11 * sin(PI * .5 * w); if (S.s.don === 2 && qua(.34)) chot(bx - .5, -.3, 1.4, 1.3); cau(bx + 4 * w, { st: "choang", z, lat: -1.4 - 3 * w, vat: 1.2 * w, dut: true }); meoO(bx - .9, 0, 0, PH, { p: { ...S.TU.vung, pitch: -.5 } }); may("h", [-4.6 - w, -6 - 2 * w, .5 + w], [bx + 2 * w, 0, 1.6 + z * .7], 60, { lia: .2, net: 0, nghieng: .1 * (1 - w) }); return; }
            if (u < 4.6) { const w = (u - 2.6) / 2, z = 11 * (1 - w * w); cau(lerp(bx + 4, 1.4, w), { st: "choang", z, lat: -5.6 * (1 - w), vat: 1.2 * (1 - w), dut: true }); meoO(lerp(1.9, .6, ease(w)), 0, 0, PH, { st: "di", spd: 3 }); may("i", [-5.6 + w, -6.4, 1.2], [1.4, 0, max(1, z)], 56, { lia: .4, net: .1 }); return; }
            if (qua(4.62)) { nuocVo(1.4, 0, .45); tieng("songda", .7, 1.2); }
            const v = u - 4.6, leo = ease(doan(v, 1.2, 2.6)), di = .5 * max(0, v - 2.8), xt = -.2 + di;
            meoO(xt, -.3, 0, v < 2.8 ? PH - .35 * ease(v) : PH, v < 2.8 ? { p: { ...S.TU.quy, eye: 1, nod: -.1 } } : { st: "di", spd: 2.5 });
            if (leo < 1) cau(lerp(1.4, xt, leo), { st: "yen", z: 1.05 * leo + .9 * sin(PI * leo), y: lerp(0, -.3, leo), ngoi: v < 1.2 ? 1 : 1 + leo, dut: true, b: { ngoi: v < 1.2 ? 1 : 1 + leo } }); else cau(xt, { st: "yen", y: -.3, z: 1.05, dut: true, b: { ngoi: 2, tay: [.4, v > 3.4 ? 2.6 : .4] } });
            if (v > 1 && random() < .5) hoaMua(xt, -.3, 1, C.kim); if (qua(7.4)) { noSen(xt + 2.6, .8, .2, .5); tieng("nosen", .9, .9); }
            if (v < 2.8) may("j", [xt + 3.6 - .2 * v, -5.0, 1.3], [xt + .6, -.2, 1.1], 46, { net: .4 }); else xoayM("l", [xt, -.3, 1.4], .5 - .18 * (v - 2.8), 6.2 + .5 * (v - 2.8), 1.2 + .5 * (v - 2.8), 52, { lia: .9, net: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Fox Spirit
     tail lash → foxfire → circle behind → mimic voices (false tails form a ring) → nine tails. Finisher: close your eyes and brace amid nine voices, butt the tail with the unlit tip, take the cornered pounce, butt the fox down into half the pond, then both lie down together. */
  R.them("hotinh", {
    kt: { R: 1.25, H: 1.2, Z: 0, X: 2.4, M: 1.7, xa: 5.6, khi: 2.4, nz: 1.7, dan: "luacao" },
    hoi: [
      { id: "hotinh_duoi", pha: 1, mau: .16, nhip: [GAT(1.5), GAT(.14), DAM] },
      { id: "hotinh_lua", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("HẤT BÙN!")] },
      { id: "hotinh_an", pha: 2, mau: .17, nhip: [NE(2.0, "GHÌ SAU LƯNG!"), HAT, NEN] },
      { id: "hotinh_goi", pha: 2, mau: .17, nhip: [GIU(1.8), J("HÚC CÁO THẬT!", .7, .95, 2.4, [[.3, 5, 2]], { cham: [[.1, .32, .45]], hut: .25 })] },
      { id: "hotinh_chin", pha: 3, mau: .19, nhip: [NE(1.8, "GHÌ CHÂN!"), NHAY(.3), LIEN("HÚC TỚI!")] },
    ],
    ket: [TICH(2.6, .6), CK("J", "ĐUÔI KHÔNG SÁNG!", .6, 1.0, 1.6, [[.34, 2, 2]]), CK("L", "GHÌ CHÂN!", .4, .9, 1.4, [[.12, 1, 2]]), CK("J", "HÚC XUỐNG HỒ!", .7, 1.0, 9.4, [[.28, 3, 2], [1.35, 1, 2]], { cham: [[0, .24, .5]] })],
    en: { "GHÌ SAU LƯNG!": "BRACE BEHIND!", "HÚC CÁO THẬT!": "BUTT THE REAL FOX!", "GHÌ CHÂN!": "BRACE!", "ĐUÔI KHÔNG SÁNG!": "THE UNLIT TAIL!", "HÚC XUỐNG HỒ!": "INTO THE LAKE!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, hat_, tra, chuong, lien, gat, dam, giu, canMat, may, xoayM, meoO, chay, cu, cuNang, nuocVo, noSen, cot, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, vang, ngaM, truot, ngoi, chot,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, doan } = S;
      const LUA = [.45, .8, 1], HO = [1, .72, .38];
      const cao = (x, o = {}) => bo(x, o);
      /** a false tail standing at (x, y); false tail tips have a glowing dot */
      const gia = (g, x, y, t = 2) => { if (S.A.ao) S.A.ao.push({ x, y, g, t, het: false }); };
      const tan = (x, y) => { quad(1, x, y, 1.4, .4, 4, .35, HO, .9); burst(x, y, 1.4, 30, HO, { v: 6, s: .24, l: .8, g: -2 }); tieng("truot", .6, 1.2); };
      const lua = (i, x, y, z, a = -PH) => dan(x, y, z, a, false, 1.1);
      const nga = (x = -7.5, y = 0) => { vang(x, y); ngaM(x, y); };

      /* tail lash: spin and whip the tail, left side then right */
      const duoi = { toi: (x, u) => cao(x, { st: "duoi", loai: "quat", k: u, a: -PH + .5 * u }), dom: (x, i, k, f) => cao(x, { st: "duoi", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1, a: -PH + (i % 2 ? -1 : 1) * (f ? -1.2 : .9 * k), t: f ? S.s.t : 0 }), no: i => { ke("ra", { loai: "quat", s: i % 2 ? -1 : 1, r: 6 }); tieng("cao1", .8, .9); } };
      const nemLua = { dau: (x, u) => { cao(x, { st: "lua", loai: "dan", k: u }); for (let i = 0; i < 3; i++) { const e = ease(u * 1.6 - i * .25); if (e > 0) glow(x - .8 + .4 * i, -1.6 + 1.6 * i, 1.4 + 1.8 * e, 1.6 * e, LUA, .8); } }, nem: x => cao(x, { st: "lua", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("phunlua", .6, 1.6); } };

      return {
        /* entrance: blue flames gather into a fox, false tails rise on both sides one by one */
        ra: w => { const u = ease(w / 1.3); cao(4.4, { st: w > 1.5 ? "gam" : "yen", b: { an: 1 - max(.02, u), nam: 0 } }); for (let i = 0; i < 7; i++) { const a = w * 5 * (1 - u) + i * TAU / 7, r = 4 * (1 - u) + .5; if (w < 1.3) glow(4.4 + cos(a) * r, sin(a) * r, 1 + .4 * sin(i + w * 6), 1.3, LUA, .85); } for (let i = 0; i < 4; i++) if (w > 1.0 + .2 * i) gia(i, 5.6 + (i % 2), (i < 2 ? -1 : 1) * (2.4 + .9 * (i % 2)), w - 1 - .2 * i); if (qua(2.3)) tieng("hien", .8, .7); if (qua(3.35)) keu(.9); },

        hoi: {
          hotinh_duoi: [gat(0, duoi), gat(1, duoi), dam],
          hotinh_lua: [tra(0, nemLua), tra(1, nemLua), tra(2, nemLua), chuong({ cho: x => cao(x, { st: "loang" }) })],

          hotinh_an: [
            // the fox melts into mist, the ox stands braced; two eyes appear behind
            () => { const v = S.s.nh.vao; if (S.s.cho) { const u = S.s.dan ? S.s.t / v : 1, q = S.s.dan ? 0 : S.s.q; if (u < .55) { cao(3.4, { st: "an", loai: "kin", k: u / .55, b: { an: ease(u / .55) * .97 } }); meoO(-1, 0, 0, PH, { p: S.TU.khoe }); if (qua(.2)) { ke("bao", { loai: "kin" }); tieng("hien", .8, .6); } for (let i = 0; i < 2; i++) hat(3.4 + rnd(1.5), rnd(1.5), .5 + rnd(1) + 1, rnd(1), rnd(1), 2, LUA, .25, .6, 0); may("a", [-6.5 + u, -5.2, 1.6], [1.4, 0, 1.4], 58, { net: .1 }); }
                else { const w = doan(u, .55, 1); cao(-5.2 + .8 * q, { st: "an", loai: "lao", k: .3 + .7 * q, a: PH, b: { an: max(0, 1 - w * 1.4 - q) } }); meoO(-1, 0, 0, PH - .4 * q, { p: S.TU.thu(1.3 * q) }); khi(-1, 0, -.1, 1.5, mauKhi(), .4 + .5 * q); glow(-4.6, -.2, 2.0, .5 + q, HO, w); may("b", [2.4 - .5 * q, -3.2, 1.5], [-3.6, 0, 1.4], 56 - 6 * q, { lia: .5, net: .12, nghieng: .06 * q }); } return; }
              if (S.s.hong) { cao(-3 + 6 * out(S.s.t), { st: "an", loai: "lao", k: 1, fired: true, a: PH }); nga(7, 0); return; }
              const u = out(S.s.t / .7); if (qua(0)) { cu(-1.9, -.1, 1.3, C.kem, 1.2); tieng("trungnang", .8, 1.3); } cao(lerp(-2.6, 3.6, u), { st: "loang", z: 2.4 * sin(PI * u), a: PH - PI * u, y: .2 }); meoO(-1 + .5 * u, 0, 0, lerp(-PH, PH, ease(doan(S.s.t, .35, .8))), { p: { ...S.TU.dap } }); vet(1, -2.4 + 5 * u, .2, 1.4 + sin(PI * u), .4, HO); may("c", [-1 - 1.6 * u, -5.6, 1.2], [.4, 0, 1.5], 62, { lia: .2, net: .05 }); },
            hat_({ x: 3.2, cho: () => cao(3.2, { st: "met" }) }), () => S.nen()],

          hotinh_goi: [
            // brace inside the ring of false tails calling your name; each one pulls at you
            giu({ mx: -1, tx: .6, Rm: 9.4, boss: u => { cao(6.2, { st: "goi", loai: "goi", k: u, b: { an: 0 } }); for (let i = 0; i < 6; i++) { const a = .4 + i * TAU / 7, e = doan(u, .08 * i, .08 * i + .4); if (e > 0) gia(i, -1 + cos(a) * 6.4, sin(a) * 6.4, e); } if (qua(.4)) { ke("bao", { loai: "goi" }); tieng("hien", .9, .6); } },
              ep: q => { cao(6.2, { st: "goi", loai: "goi", k: 1, fired: true }); for (let i = 0; i < 6; i++) { const a = .4 + i * TAU / 7 + .3 * q, r = 6.4 - 2.6 * q; gia(i, -1 + cos(a) * r, sin(a) * r); ripple(-1 + cos(a) * r, sin(a) * r, .5); if (random() < .12) hat(-1 + cos(a) * r, sin(a) * r, 2.6, -cos(a) * 5, -sin(a) * 5, 0, HO, .2, .7, 0); } },
              vo: u => { cao(6.2, { st: "loang" }); for (let i = 0; i < 6; i++) { const a = .7 + i * TAU / 7, r = 3.8 + 3 * u; if (qua(.1 + .08 * i)) tan(-1 + cos(a) * r, sin(a) * r); if (S.s.t < .1 + .08 * i) gia(i, -1 + cos(a) * r, sin(a) * r); } } }),
            // the real fox stands between two false tails: false tips blaze, where the fox is stays dark
            () => { const x = 4.6, Y = [-3.4, 3.4]; if (S.s.cho) { const q = S.s.dan ? 0 : S.s.q; cao(x, { st: "nghi", y: .2 }); gia(0, x, Y[0]); gia(1, x, Y[1]); for (const y of Y) glow(x + .5, y, 2.6, 1.6 + .3 * sin(S.t * 8 + y), [1, .85, .5], .9); meoO(-3.6, 0, 0, PH, { p: S.TU.thu(1.4 * S.s.q) }); chuanBi(); may("a", [-9 + 1.6 * q, -1.2 + 2.4 * sin(S.t * .5) * (1 - q), 2.6 - .8 * q], [3, 0, 1.6], 56 - 8 * q, { lia: .4, net: .06 }); return; }
              if (S.s.hong) { cao(x, { st: "gam", y: .2 }); gia(0, x, Y[0]); gia(1, x, Y[1]); nga(-7.5, 0); return; }
              const u = doan(S.s.t, 0, .3), w = out(doan(S.s.t, .3, 1.6)); if (qua(.3)) { cuNang(x - 1.2, 0, 1.3, HO, 1.2); tan(x, Y[0]); tan(x, Y[1]); tieng("cao2", 1, .9); ke("lodien"); } cao(x + 3.2 * w, { st: "choang", z: 2.4 * sin(PI * w), lat: -1.1 * sin(PI * w), y: .2 }); if (S.s.t < .3) { chay(lerp(-3.6, x - 1.7, u * u), 0, PH, 1.6); vet(0, lerp(-4.1, x - 2.2, u * u), 0, .8, .9, mauKhi()); vach(1, 1); } else meoO(x - 1.7 + .5 * w, 0, 0, PH, { p: { ...S.TU.vung, pitch: -.45 } }); may("b", [x - 4.6 - w, -5.2, 1.0 + .4 * w], [x + 1.2 * w, 0, 1.6], 62, { lia: .18, net: .05, nghieng: .06 * (1 - w) }); },
          ],

          hotinh_chin: [
            // nine tails fan out, nine flames crash down: brace and take them
            ne("len", { nz: 3, dan: u => { cao(4.2, { st: "gam", z: 1.6 * ease(u) }); for (let i = 0; i < 9; i++) { const a = PI * (i / 8 - .5), e = ease(u * 2 - i * .1); if (e > 0) glow(4.6, 3.4 * sin(a) * e, 2.4 + 2.8 * cos(a) * e, 1.5, LUA, .9); } if (qua(.2)) { ke("bao", { loai: "song" }); keu(.8); } }, toi: q => { cao(4.2, { st: "lua", loai: "dan", k: 1, z: 1.6 }); for (let i = 0; i < 9; i++) { const e = clamp(q * 1.25 - i * .02); lua(i, lerp(4.6, -4, e), 2.6 * (i / 8 - .5) * (1 + 2 * sin(PI * e)), lerp(3 + 2.6 * cos(PI * (i / 8 - .5)), .9, e)); } }, qua: T => { cao(4.2, { st: "lua", loai: "dan", k: 1, fired: true, z: 1.6 }); for (let i = 0; i < 9; i++) if (qua(.02 * i)) { burst(-4 + rnd(1.6), rnd(1.8), .4, 16, LUA, { v: 7, s: .25, l: .6 }); if (i % 3 === 0) tieng("denno", .5, 1.3 + .1 * i); } } }),
            ne("nhay", { toi: q => { cao(3.6, { st: "duoi", loai: "quat", k: q, a: -PH + 6 * q * q }); song(3.6, 0, lerp(1, 7.6, q)); }, qua: T => { cao(3.6, { st: "duoi", loai: "quat", k: 1, fired: true, a: -PH + 6 + 4 * T }); song(3.6, 0, 7.6 + 9 * T); if (qua(0)) { ke("ra", { loai: "quat", r: 8 }); tieng("cao2", .8, .7); } } }),
            lien({ cho: () => cao(3.4, { st: "met", y: .2 }) })],
        },

        ket: [
          // 1. stand braced, eyes closed amid nine voices: false tails circle around
          () => { const q = S.s.hong ? 1 : S.s.dan ? 0 : S.s.q, x0 = -1.4; const vong = () => { cao(x0 + cos(1.0) * 5.8, { st: "goi", loai: "goi", k: 1, fired: true, y: sin(1.0) * 5.8, a: -2.2 }); for (let i = 0; i < 8; i++) { const a = 1.0 + (i + 1) * TAU / 9 + S.t * .25 * (1 - q), r = 5.8 - .6 * sin(PI * q); gia(i, x0 + cos(a) * r, sin(a) * r); if (random() < .05) ripple(x0 + cos(a) * r, sin(a) * r, .9); } }; if (S.s.hong) { truot(vong, x0 - 6); return; } vong(); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, eye: .05, puff: 1 + q, nod: .2 } }); khi(x0, 0, -.1, 1.3 + q, mauKhi(), .3 + .7 * q); if (S.s.k.held) { hatNguoc(x0, 0, 1, mauKhi(), 3, 2.6); if (random() < .2) ripple(x0, 0, 1.6); }
            xoayM("a", [x0, 0, 1.4], -.6 + .45 * sin(S.t * .35), 10.5 - 3 * q, 5.2 - 2.6 * q, 56, { lia: .8, net: .05, nghieng: .05 * sin(S.t * .7) }); },
          // 2. eight tail tips blaze, one spot is dark: butt straight into the dark
          () => { const x0 = -1.4, T = [3.8, 2.6]; const boc = o => cao(T[0], { st: "nghi", y: T[1], a: -2.1, ...o }); const day = (tu = 0) => { for (let i = 0; i < 5; i++) { const x = 4.6 - .3 * i, y = -4.4 + 1.5 * i; if (S.s.t < tu + i * .1 || S.s.cho) { gia(i, x, y); glow(x + .3, y, 2.7, 2.0 + .3 * sin(S.t * 9 + i), [1, .85, .45], .95); } else if (qua(tu + i * .1)) tan(x, y); } };
            if (S.s.cho) { boc(); day(); meoO(x0, 0, 0, lerp(PH, PH + .5, S.s.q), { p: S.TU.thu(1.3 * S.s.q) }); chuanBi(); may("b", [-6.6 + 1.8 * S.s.q, -3.4 + 1.6 * sin(S.s.q * PI), 2.2 - .6 * S.s.q], [3.4, .2 + 2 * S.s.q, 1.7], 60 - 12 * S.s.q, { lia: .5, net: .1 }); return; }
            if (S.s.hong) { day(9); truot(() => boc({ st: "gam" }), x0 - 5); return; }
            const u = doan(S.s.t, 0, .34), w = out(doan(S.s.t, .34, 1.4)); day(.45); if (qua(.34)) { cuNang(T[0] - 1, T[1] - .7, 1.4, HO, 1.2); ke("lodien"); tieng("trungnang", 1, .9); } cao(T[0] + 1.6 * w, { st: "choang", y: T[1] + 1.2 * w, z: 1.6 * sin(PI * w), lat: -.8 * sin(PI * w), a: -2.1 }); meoO(lerp(x0, T[0] - 1.6, u * u), lerp(0, T[1] - 1.1, u * u), 0, PH - .45, S.s.t < .34 ? { st: "di", spd: 14 } : { p: S.TU.vung }); if (S.s.t < .5) vach(1, 1); may("c", [-3.6 + 1.4 * u, -5.4, 1.4], [lerp(x0, T[0], u), lerp(0, T[1], u), 1.5], 62, { lia: .15, net: .03, nghieng: .08 * (1 - w) }); },
          // 3. the cornered fox pounces straight down: don't dodge, brace your head and take it
          () => { const x0 = -1.4; if (S.s.cho) { const q = S.s.q, d = S.s.dan ? ease(S.s.t / .4) : 1; cao(lerp(6.6, x0 + 3.2, q * q), { st: "vo", loai: "lao", k: d, fired: q > .2, z: 3.8 * sin(PI * .5 * q) }); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, nod: .25 - .5 * q, puff: 1 + q } }); chuanBi(); may("d", [x0 - 3.2, -2.6, .6], [x0 + 3, 0, 2 + 1.2 * q], 66, { lia: .3, net: .04, nghieng: -.07 * q }); return; }
            if (S.s.hong) { truot(() => cao(x0 + 2, { st: "vo", loai: "lao", k: 1, fired: true }), x0 - 5); return; }
            const u = S.s.t, w = out(doan(u, .12, 1.3)); if (qua(.12)) { cuNang(x0 + 1.4, 0, 1.3, mauKhi(), 1.3, true); song(x0 + 1.4, 0, 1.2); tieng("damda", 1, .8); } if (u > .12 && u < .8) song(x0 + 1.4, 0, 1.5 + 9 * (u - .12));
            cao(x0 + 2.8 + 2 * w, { st: "choang", z: max(0, 2.2 * (1 - w) + 4.2 * sin(PI * w)), lat: -2.2 * sin(PI * w), a: -PH + 3 * w }); meoO(x0 - .9 * out(u * 3), 0, 0, PH, { p: { ...S.TU.vung, pitch: -.35, nod: -.3 } }); may("e", [x0 - 1.4 + .6 * w, -6.4, .9], [x0 + 2.6 + w, 0, 1.6 + 1.4 * sin(PI * w)], 58, { lia: .2, net: .08 }); },
          // 4. butt the fox down into half the pond; it surfaces laughing, a bright line splits the water, each lies in one half
          () => { const x0 = -1.4; const boss = () => cao(4, { st: "met" }); if (S.s.cho) { boss(); meoO(x0 - 1.4, 0, 0, PH, { st: "di", p: { ...S.TU.thu(1.4 * S.s.q), nod: .25 } }); chuanBi(); may("f", [x0 - 5 + S.s.q, -3.4, .8], [3, 0, 1.3], 56 - 8 * S.s.q, { lia: .45, net: .12 }); return; }
            if (S.s.hong) { truot(boss, -7); return; }
            const u = S.s.t;
            if (u < .28) { const w = (u / .28) ** 2; boss(); chay(lerp(x0 - 1.4, 2.6, w), 0, PH, 1.8); vet(0, lerp(x0 - 1.9, 2.1, w), 0, .8, .9, mauKhi()); vach(1, 1); may("g", [-1, -3.4, .8], [4, 0, 1.3], 70, { net: 0 }); return; }
            if (u < 1.35) { const w = (u - .28) / 1.07; if (qua(.28)) chot(3, -.3, 1.3, 1.3); cao(lerp(4, 9, w), { st: "choang", z: 5.2 * sin(PI * w), lat: -1.5 - 4 * w, vat: w }); meoO(2.6, 0, 0, PH, { p: { ...S.TU.vung, pitch: -.5 } }); may("h", [1.4, -9.4, 1.6], [5.6, 0, 2.2], 62, { lia: .2, net: 0, nghieng: .09 * (1 - w) }); return; }
            if (u < 3.4) { const w = doan(u, 2.2, 3.2); if (qua(1.36)) { nuocVo(9, 0, .9); tieng("songda", 1, .8); } cao(9, { st: "nghi", z: -3 * (1 - ease(w)) - .2, b: { an: 0 } }); ripple(9, 0, 1.6); meoO(2.6 - .8 * ease(doan(u, 1.6, 2.6)), 0, 0, PH, { p: S.TU.dap }); may("i", [4.2 - .8 * w, -7.2, 1.6], [7.6, 0, 1.0 + .6 * w], 54, { lia: .5, net: .1 }); return; }
            const v = u - 3.4, l = ease(doan(v, 1.4, 3.0)), mo = ease(doan(v, .8, 2.6));
            if (qua(3.9)) { keu(.6); tieng("hoanhao", .5, .7); }
            cao(lerp(9, 3.6, ease(doan(v, 0, 1.6))), { st: "yen", y: 1.6 * ease(doan(v, .2, 1.6)), a: -PH - .25, b: { nam: .9 * l, cuiDau: -.25 * sin(PI * doan(v, .3, 1.4)) } });
            if (v > .2 && v < 2 && random() < .25) hat(3.2 + rnd(.4), 1 + rnd(.4), 2.4, rnd(.4), rnd(.4), 1, HO, .14, .7, 0);   // the fox laughs
            for (let i = 0; i < 15; i++) { const y = -7 + i; if (i / 15 < mo) { glow(1.3, y, .12, .8 + .2 * sin(S.t * 3 + i), C.kim, .6); if (random() < .02) hat(1.3, y, .1, 0, 0, 1, C.kim, .12, 1.4, 0); } }
            if (v > 3.0) ngoi(-1.5, .2, 0, PH - .5, v - 3, 0); else meoO(lerp(1.8, -1.5, ease(doan(v, 0, 1.6))), .2, 0, v < 1.6 ? -PH : PH - .5, v < 1.6 ? { st: "di", spd: 3 } : { p: { ...S.TU.quy, eye: 1 } });
            if (v > 2.4 && random() < .5) hat(rnd(7), rnd(6), .2 + rnd(.2) + .4, rnd(.3), rnd(.3), .5, C.kim, .12, 2.2, 0, 0); if (qua(8.4)) noSen(1.3, -1.6, .15, .55);
            if (v < 2.6) may("j", [-.4 - .4 * v, -6.4, 1.5], [1.6, .6, 1.2], 50, { net: .25 }); else xoayM("l", [1.2, .4, 1.1], -.05 + .06 * (v - 2.6), 7.4 + .8 * (v - 2.6), 2.2 + .55 * (v - 2.6), 52, { lia: 1.0, net: .12 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Mud Ox
     straight charge → horn toss → mud fling → stomp → circling. Finisher: stand firm without chasing, plow a straight line across the ring, break the ring, and walk right through the mud ox on the way home. */
  R.them("traubun", {
    kt: { R: 2.0, H: 1.8, Z: 0, X: 3.0, M: 2.2, xa: 7.2, khi: 3.4, nz: 2.1, dan: "bun" },
    hoi: [
      { id: "traubun_huc", pha: 1, mau: .16, nhip: [GIU(1.8), K("HÚC THẲNG!", .3, .95, 2.3, [[.16, 6, 2]], { cham: [[0, .14, .5]], hut: .2 })] },
      { id: "traubun_sung", pha: 1, mau: .17, nhip: [GAT(1.5), LACH(.14), GAT(.14), HAT] },
      { id: "traubun_bun", pha: 2, mau: .17, nhip: [NE(1.8, "LÁCH BÙN!"), TRA(.5), TRA(.1), CHUONG("HẤT TRẢ!")] },
      { id: "traubun_giam", pha: 2, mau: .16, nhip: [NHAY(1.7), NHAY(.2), NEN] },
      { id: "traubun_vong", pha: 3, mau: .19, nhip: [J("CẮT ĐƯỜNG THẲNG!", 2.4, .95, 1.6, [[.24, 3, 2]], { cham: [[0, .22, .45]], hut: .15 }), LIEN("HÚC TỚI!"), LAO] },
    ],
    ket: [CK("L", "GHÌ CHÂN!", 2.4, 1.0, 1.4, [[.14, 1, 2]]), DON("K", "CÀY THẲNG!", .7, .9, [[.1, 2, 2]]), CK("J", "HÚC ĐỨT VÒNG!", .6, 1.0, 1.6, [[.2, 2, 2]]), CK("K", "ĐI THẲNG VỀ!", .8, 1.1, 9.6, [[.6, 3, 2], [2.8, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "HÚC THẲNG!": "STRAIGHT CHARGE!", "LÁCH BÙN!": "DUCK THE MUD!", "HẤT TRẢ!": "FLING IT BACK!", "CẮT ĐƯỜNG THẲNG!": "CUT STRAIGHT ACROSS!", "HÚC TỚI!": "CHARGE IN!", "GHÌ CHÂN!": "BRACE!", "CÀY THẲNG!": "PLOW STRAIGHT!", "HÚC ĐỨT VÒNG!": "BREAK THE CIRCLE!", "ĐI THẲNG VỀ!": "STRAIGHT HOME!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, hat_, tra, chuong, lien, gat, dam, giu, laoX, canMat, may, xoayM, meoO, chay, cu, cuNang, nuocVo, noSen, cot, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, vang, ngaM, truot, ngoi, chot,
        C, K: CAM, quad, burst, splash, ripple, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, dir, doan } = S;
      const BUN = [.56, .41, .27], LUA = [.62, .80, .36];
      const trau = (x, o = {}) => bo(x, o);
      const vang_ = (x, y, n = 14, v = 6) => burst(x, y, .4, n, BUN, { v, up: 1.5, s: .3, l: .8, g: -12 });
      const bui = (x, y, n = 2) => { for (let i = 0; i < n; i++) hat(x + rnd(.9), y + rnd(.9), .15 + random() * .5, rnd(2), rnd(2), 2 + 2 * random(), i % 2 ? BUN : C.nuoc, .3, .6, -8); };
      /** a mud clod falling from the sky, q: 0 high up, 1 hits the ground */
      const roiBun = (i, x, y, q) => S.A.h.push({ id: 60 + i, k: "tron", src: "bun", x, y, r: 1.6, t: q, T: 1, no: false });
      /** plow furrow: two earth banks running from x0 to x1 */
      const luong = (x0, x1, y = 0) => { if (x1 - x0 < .2) return; for (const s of [-.45, .45]) beam(x0, y + s, .1, x1, y + s, .1, .16, BUN); beam(x0, y, .06, x1, y, .06, .12, C.nuoc); };
      /** glowing plow ring around center (cx, 0); ho: angle where it's broken */
      const vongCay = (cx, r, l = 1, ho = 0) => { for (let i = 0; i < 26; i++) { const a = i * TAU / 26, b = a + TAU / 26; if (i < ho) continue; beam(cx + cos(a) * r, sin(a) * r, .1, cx + cos(b) * r, sin(b) * r, .1, .12 * l, BUN); } };
      /** mud ox running on the ring around (cx, 0), angle th */
      const chayVong = (cx, r, th, o = {}) => { const x = cx + cos(th) * r, y = sin(th) * r; trau(x, { st: "vong", loai: "vong", k: 1, fired: true, y, a: ang(-sin(th), cos(th)), di: 3, spd: 14, ...o }); bui(x, y, 2); };
      const nemBun = { dau: (x, u) => { trau(x, { st: "bun", loai: "mua", k: u }); if (random() < .7) bui(x - 2, rnd(.8), 2); }, nem: x => trau(x, { st: "bun", loai: "mua", k: 1, fired: true }), no: () => { ke("ra", { loai: "mua" }); vang_(2.4, 0, 20); tieng("songda", .6, 1.4); } };
      const sung = { toi: (x, u) => { trau(x, { st: "sung", loai: "quat", k: u }); bui(x - 1, 0, 1); }, dom: (x, i, k, f) => trau(x, { st: "sung", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1, t: f ? S.s.t : 0 }), no: i => { ke("ra", { loai: "quat", s: i % 2 ? -1 : 1, r: 5 }); vang_(0, 0, 12); tieng("damda", .8, 1.1); } };
      const dapDat = (x, T) => { song(x, 0, 2 + 10 * T); if (qua(0)) { ke("ra", { loai: "song", r: 6 }); vang_(x, 0, 30, 9); tieng("damda", 1, .7); CAM.sh = .7; } };

      return {
        /* entrance: mud under the plow ring rises into a back and horns */
        ra: w => { const u = ease(w / 1.4); vongCay(0, 4.4, 1); trau(4.4, { st: w > 1.55 ? "gam" : "nghi", z: -3.6 * (1 - u) }); if (w < 1.4) { bui(4.4, 0, 5); CAM.sh = max(CAM.sh, .2); for (let i = 0; i < 3; i++) { const a = w * 6 + i * TAU / 3; hat(4.4 + cos(a) * 2.4, sin(a) * 2.4, .2, -sin(a) * 4, cos(a) * 4, 3, BUN, .4, .6, -5); } } if (qua(2.2)) tieng("songda", .9, .6); if (qua(3.35)) keu(.7); },

        hoi: {
          traubun_huc: [
            giu({ mx: -2, tx: .6, Rm: 9, boss: u => { trau(6 - .6 * u, { st: "huc", loai: "lao", k: u }); bui(6.6, rnd(1), 1); if (qua(.3)) { ke("bao", { loai: "lao" }); keu(.8); } },
              ep: q => { trau(lerp(5.4, .9, ease(min(1, q * 2.2))), { st: "huc", loai: "lao", k: 1, fired: q > .05 }); bui(1, rnd(1.2), 2); if (q > .45) { glow(-1.1, 0, 1.3, 1.4 + q + .4 * sin(S.t * 40), C.kim, .8); CAM.sh = max(CAM.sh, .2 * q); } },
              vo: u => { trau(.9 + 4.2 * u, { st: "loang", lat: -.5 * sin(PI * u) }); if (qua(.12)) { vang_(.2, 0, 30, 9); tieng("damda", 1, .9); } bui(-2, 0, 1); } }),
            dam],

          traubun_sung: [gat(0, sung), gat(1, sung), gat(2, sung), hat_({ x: 3.6, lia: true, cho: () => trau(3.6, { st: "met" }) })],

          traubun_bun: [
            // fling whole slabs of mud skyward: watch the shadows to dodge
            () => { const P = i => [-4 + 2.3 * cos(i * 2.4) * (i ? 1 : 0), 2.0 * sin(i * 2.4)]; if (S.s.cho) { if (S.s.dan) { const u = S.s.t / S.s.nh.vao; trau(5, { st: "bun", loai: "mua", k: u }); bui(3, rnd(1), 3); if (qua(.3)) { ke("bao", { loai: "mua" }); keu(.7); } meoO(-4, 0, 0, PH, { p: S.TU.khoe }); canMat(u); return; }
                const q = S.s.q; trau(5, { st: "bun", loai: "mua", k: 1, fired: true }); for (let i = 0; i < 6; i++) roiBun(i, ...P(i), clamp(.1 + .82 * q - .02 * i)); meoO(-4, 0, 0, PH, { p: S.TU.thu(.6 * q) }); chuanBi(); may("a", [-9.4, -3.8, 4.6 - 1.6 * q], [-2.6, 0, 2.6 - 1.4 * q], 62, { lia: .4, net: .03, nghieng: .06 }); return; }
              trau(5, { st: "met" }); for (let i = 0; i < 6; i++) if (qua(.03 * i)) { const [x, y] = P(i); vang_(x, y, 20, 8); splash(x, y, 1.6); if (i % 2 === 0) tieng("songda", .6, 1.3); }
              if (S.s.hong) { vang(-8, 0); ngaM(-8, 0); return; }
              const u = out(S.s.t / .5); if (qua(0)) { tieng("ne", 1, .8); if (S.s.g === "perfect") tieng("nechuan", .9); } meoO(-4 + .6 * u, -2.8 * u, 0, PH, { p: { ...S.TU.thu(1), pitch: .95, sq: .6, roll: -.6 * sin(PI * u) } }); may("b", [-8.6 + u, -5.8, 1.1], [-3, -.6, 1.2], 62, { lia: .12, net: .06, nghieng: -.07 }); },
            tra(0, nemBun), tra(1, nemBun), chuong({ cho: x => trau(x, { st: "loang" }) })],

          traubun_giam: [
            ne("nhay", { may: u => may("a", [-8.6 + u, -6.8, 1.2], [1.6, 0, 1.8 + .8 * u], 62, { net: .05, nghieng: .07 }), dan: u => { trau(4.2, { st: "giam", loai: "dam", k: u, z: 2.2 * ease(u) }); if (qua(.2)) { ke("bao", { loai: "dam" }); keu(); } }, toi: q => { if (q < .35) trau(4.2, { st: "giam", loai: "dam", k: 1, z: 2.2 * (1 - q / .35) }); else { trau(4.2, { st: "giam", loai: "dam", k: 1, fired: true }); song(4.2, 0, lerp(1.4, 8.2, (q - .35) / .65)); } if (qua(.01)) bui(4.2, 0, 12); }, qua: T => { trau(4.2, { st: "giam", loai: "dam", k: 1, fired: true }); dapDat(4.2, T); } }),
            ne("nhay", { toi: q => { trau(3.4, { st: "giam", loai: "dam", k: q < .4 ? q / .4 : 1, fired: q > .4, z: q < .4 ? 2.6 * sin(PI * q / .4) : 0 }); if (q > .4) for (const d of [0, 1.8]) song(3.4, 0, max(.5, lerp(1 - d, 7.4 - d, (q - .4) / .6))); }, qua: T => { trau(3.4, { st: "giam", loai: "dam", k: 1, fired: true }); dapDat(3.4, T); song(3.4, 0, 5.6 + 10 * T); } }),
            () => S.nen()],

          traubun_vong: [
            // the mud ox circles; don't chase, wait for it to reach the far side and charge straight through the center
            () => { const R0 = 6.2; if (S.s.cho) { const q = S.s.dan ? 0 : S.s.a; vongCay(0, R0, .6 + q); chayVong(0, R0, S.s.dan ? 2.6 * S.s.t : TAU * (1 + q)); meoO(-R0 + .4, 0, 0, PH, { p: S.TU.thu(1.3 * q) }); chuanBi(); if (S.s.dan && qua(.4)) { ke("bao", { loai: "vong" }); tieng("damda", .7, .6); } if (q > .3) beam(-R0 + 1, 0, .12, -R0 + 1 + 2 * R0 * doan(q, .3, 1), 0, .12, .09, C.kim); may("a", [-10 + 2.4 * q, -7.6 + 3.4 * q, 8.2 - 5.4 * q], [0, 0, .6 + q], 56, { lia: .5, net: 0 }); return; }
              vongCay(0, R0); if (S.s.hong) { chayVong(0, R0, S.s.t * 2.6); vang(-10, 0); ngaM(-10, 0); return; }
              const u = doan(S.s.t, 0, .24), w = out(doan(S.s.t, .24, 1.2)); luong(-R0 + .4, lerp(-R0 + .4, R0 - 2, u * u)); if (qua(.24)) { cuNang(R0 - .8, 0, 1.6, mauKhi(), 1.3, true); vang_(R0, 0, 40, 10); tieng("songda", 1, .9); }
              if (S.s.t < .24) { chayVong(0, R0, TAU); chay(lerp(-R0 + .4, R0 - 2.4, u * u), 0, PH, 1.8); vach(1, 1); } else { trau(R0 + 2.4 * w, { st: "choang", z: 2.6 * sin(PI * w), lat: -.9 * sin(PI * w), vat: .5 * w, a: -PH }); meoO(R0 - 2.4 + .6 * w, 0, 0, PH, { p: { ...S.TU.vung, pitch: -.45 } }); }
              may("b", [-1.6 + 2 * u, -8.2, 1.4 + w], [lerp(-1, R0, u), 0, 1.4], 62, { lia: .12, net: .03, nghieng: .08 * (1 - w) }); },
            lien({ x: 4.4, cho: () => trau(4.4, { st: "met" }) }), laoX()],
        },

        ket: [
          // 1. stand in the middle of the ring without chasing: it brushes past, brace and wait for it to stumble
          () => { const x0 = -1; if (S.s.cho) { const q = S.s.dan ? 0 : S.s.q, d = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1; vongCay(x0, 5.4); chayVong(x0, 5.4, S.t * 2.4 * (1 - .5 * q), {}); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, puff: 1 + q, eye: .3 } }); chuanBi(); may("a", [x0 - 1.6 * (1 - d), -9 + 2 * q, 8.4 - 4.6 * d], [x0, 0, .8], 56, { lia: .6, net: .02 }); return; }
            const boss = () => { vongCay(x0, 5.4); chayVong(x0, 5.4, S.s.t * 2.4); }; if (S.s.hong) { truot(boss, x0 - 6); return; }
            const u = S.s.t, w = out(doan(u, .14, 1.2)); if (qua(.14)) { cuNang(x0 + 1.6, -.2, 1.5, mauKhi(), 1.1); tieng("damda", 1, .8); } vongCay(x0, 5.4); trau(x0 + 2.6 + 2.6 * w, { st: "choang", y: -.6 * w, z: 1.2 * sin(PI * w), lat: -.6 * sin(PI * w), a: -PH + 1.5 * (1 - w) }); bui(x0 + 2.6 + 2.6 * w, 0, 2); meoO(x0 - .8 * out(u * 3), 0, 0, PH, { p: { ...S.TU.vung, pitch: -.3 } }); may("b", [x0 - 4, -5.4, 1.2], [x0 + 2, 0, 1.4], 62, { lia: .15, net: .06, nghieng: .07 }); },
          // 2. head to head, push it back step by step: a straight furrow forms behind
          () => { const P = S.s.cho && !S.s.dan ? S.s.k.pos : S.s.cho ? .42 : 1, w = S.s.cho ? clamp((P - .15) / .85) : 1; const mx = lerp(-4.6, -.2, w), boss = () => trau(mx + 3.4, { st: "huc", loai: "lao", k: 1, fired: true }); vongCay(-1, 5.4, 1); luong(-6.4, mx - .6);
            if (S.s.cho) { boss(); const d = S.s.dan ? ease(S.s.t / .6) : 1; chay(mx - (1 - d), 0, PH, .5 + .6 * w); glow(mx + 1.2, 0, 1.3, 1.6 + 1.2 * w + .4 * sin(S.t * 30), C.kim, .85); bui(mx + 3.8, rnd(1), S.s.k.held ? 3 : 1); if (S.s.k.held) { hatNguoc(mx + 1.2, 0, 1.3, mauKhi(), 2, 2); CAM.sh = max(CAM.sh, .18); } khi(mx, 0, -.1, 1.3 + w, mauKhi(), .3 + .5 * w); may("c", [mx - 3.6, -6.4 + w, 1.6], [mx + 1.6, 0, 1.2], 56, { lia: .5, net: .08, nghieng: .06 * sin(S.t * 2) }); return; }
            if (S.s.hong) { truot(boss, -8); return; }
            const v = out(S.s.t / .9); if (qua(.1)) { cuNang(1.2, -.2, 1.4, mauKhi(), 1.2); vang_(2, 0, 34, 9); tieng("trungnang", 1, .9); } trau(3.2 + 2.4 * v, { st: "loang", lat: -.4 * sin(PI * v) }); meoO(-.2 + .6 * v, 0, 0, PH, { p: S.TU.vung }); may("d", [-4.4 - v, -5.8, 1.2], [1.8, 0, 1.3], 60, { lia: .15, net: .06 }); },
          // 3. the plow ring glows under your feet: drive your horn into the joint
          () => { const boss = () => trau(5.6, { st: "met" }); vongCay(-1, 5.4, 1 + .6 * (S.s.cho ? S.s.q : 0), !S.s.cho && !S.s.hong && S.s.t > .2 ? 3 : 0); luong(-6.4, -.8);
            if (S.s.cho) { boss(); meoO(2.6, 0, 0, PH - .2, { p: S.TU.thu(1.4 * S.s.q) }); chuanBi(); glow(4.4, 0, .15, 1 + 2.4 * S.s.q, C.kim, .9); may("e", [-.6 + S.s.q, -5.8, 3.2 - 1.6 * S.s.q], [3.8, 0, .4], 54, { lia: .4, net: .14 }); return; }
            if (S.s.hong) { truot(boss, -4); return; }
            const u = S.s.t, w = out(doan(u, .2, 1.4)); if (qua(.2)) { cuNang(4.4, 0, .4, C.kim, 1.4, true); cot(4.4, 0, 1.4, 5, 1); vang_(4.4, 0, 46, 11); ke("ngaq"); }
            boss(); trau(5.6 + 1.2 * w, { st: "choang", z: 1.4 * sin(PI * w), lat: -.6 * sin(PI * w) }); meoO(2.6 + .8 * min(1, u / .2), 0, 0, PH, { p: u < .2 ? { ...S.TU.dap, nod: .4 } : S.TU.dam }); if (u > .2) for (let i = 0; i < 3; i++) { const a = random() * TAU; hat(-1 + cos(a) * 5.4, sin(a) * 5.4, .2, 0, 0, 3 + 3 * random(), C.kim, .18, .8, -4); } may("f", [4.4 - 2.4 - 3 * w, -5 - 2 * w, 1.1 + 2.4 * w], [3.4 - 2 * w, 0, .8], 62, { lia: .15, net: 0, nghieng: .08 * (1 - w) }); },
          // 4. walk right through the mud ox; it crumbles into farmland, rice grows along the straight line, a temple bell and one lamp
          () => { const boss = (o = {}) => trau(3.6, { st: "gam", ...o }); if (S.s.cho) { boss({ st: "nghi" }); vongCay(-1, 5.4, 1, 3); luong(-8, -4); meoO(-4.6, 0, 0, PH, { st: "di", p: { ...S.TU.thu(1.4 * S.s.q), nod: .3 } }); chuanBi(); may("g", [-8.6 + .8 * S.s.q, -2.2, 1.0], [3, 0, 1.5], 52 - 8 * S.s.q, { lia: .45, net: .12 }); return; }
            if (S.s.hong) { truot(boss, -9); return; }
            const u = S.s.t;
            if (u < .6) { const w = (u / .6) ** 2; boss(); chay(lerp(-4.6, 2.2, w), 0, PH, 1.8); luong(-8, lerp(-4.6, 1.6, w)); vet(0, lerp(-5, 1.8, w), 0, .9, 1, mauKhi()); vach(1, 1); may("h", [-7 + 4 * w, -3.6, 1.0], [2 + 2 * w, 0, 1.4], 68, { net: 0 }); return; }
            const x = 2.2 + 9 * out(doan(u, .6, 2.6)) + .9 * max(0, u - 2.6), tanRa = ease(doan(u, .8, 2.8)); if (qua(.6)) { chot(3.2, -.3, 1.6, 1.5); tieng("songda", 1, .7); } if (qua(1.4)) { cot(3.6, 0, 2.2, 3.4, 1.2); vang_(3.6, 0, 60, 9); }
            if (tanRa < 1) { trau(3.6, { st: "loang", z: -3.8 * tanRa }); if (random() < .8) bui(3.6, 0, 3); }
            luong(-8, min(x - .6, 16));
            const mocLua = max(0, u - 3.2); for (let i = 0; i < 22; i++) { const gx = -7 + i; if (i * .14 < mocLua) for (const s of [-1.0, 1.0]) { const h = .7 * ease((mocLua - i * .14) / .8); beam(gx, s, 0, gx + .12, s * 1.05, h, .05, LUA); beam(gx + .1, s, 0, gx - .14, s * .95, h * .8, .04, LUA); } }
            if (u < 4.4) { meoO(min(x, 12), 0, 0, PH, { st: "di", spd: u < 2.6 ? 8 : 3 }); may("i", [min(x, 12) - 5.4, -6.2, 2.0], [min(x, 12) - 1, 0, 1.0], 56, { lia: .5, net: .1 }); return; }
            const v = u - 4.4, den = ease(doan(v, 1.6, 2.4)), di = 8 + .9 * v;
            if (qua(5.2)) { tieng("chuong", .9, 1); quad(1, 15, 9, 3, .6, 14, 1.8, C.kim, .4); }
            if (qua(6.1)) tieng("hoanhao", .45, .5);
            glow(15, 9, 2.6, 1 + 3.6 * den, [1, .72, .34], .3 + .6 * den); glow(15, 9, .06, 4 * den, [1, .72, .34], .35 * den);
            if (v < 3.4) meoO(di, 0, 0, PH, { st: "di", spd: 2.4 }); else ngoi(di, 0, 0, PH - .9 * ease(doan(v, 3.4, 4.2)), v - 3.4, 0);
            if (v > 2 && random() < .4) hat(di + rnd(6), rnd(5), .4 + rnd(.3) + .4, rnd(.3), rnd(.3), .4, C.kim, .11, 2.4, 0, 0);
            may("j", [di - 4.4 - .5 * v, -5.0 - .4 * v, 1.6 + .5 * v], [di + 1 + .5 * v, 1 + .5 * v, 1.2], 52, { lia: 1.0, net: .16 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
