/* Cinematic script for the Horse chapter (playing the Horse). How to write: kichban/README.md. All three fights are chases, so in every beat the horse is running or trying to stop. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, NE, NHAY, BAT, LIEN, HAT, TRA, GIU, CHUONG, LAO, NEN, CK, TICH, DON, mua } = R;

  /* ============================================================ The Iron Horse
     hoof stomp → straight charge → coal rain → fire breath → race. Trick: run alongside so the wind cools it, then kick.
     Finisher: run abreast, press close until the iron is cold, kick back, drag a streak of sun across the field; it kneels and beads with dew, and the Horse runs one more lap so it feels less sad. */
  R.them("nguasat", {
    kt: { R: 1.6, H: 1.5, Z: 0, X: 2.5, M: 2.6, xa: 5.6, khi: 2.5, nz: 1.9, dan: "than" },
    hoi: [
      { id: "nguasat_giam", pha: 1, mau: .16, nhip: [NHAY(1.7), NHAY(.2), LIEN("ĐÁ HẬU LIÊN HOÀN!")] },
      { id: "nguasat_lao", pha: 1, mau: .17, nhip: [NE(1.6, "TẠT NGANG!"), J("CHẠY KÈM!", .5, .95, 2.2, [...mua(.3, 5, .16), [1.35, 4, 2]], { cham: [[1.35, 1.5, .35]], hut: .3 })] },
      { id: "nguasat_than", pha: 2, mau: .17, nhip: [L("LUỒN MƯA THAN!", 1.5, 1.0, 2.0, { cham: [[.1, .5, .5]], hut: .1 }), TRA(.4), CHUONG("HẤT CÁT!")] },
      { id: "nguasat_phun", pha: 2, mau: .16, nhip: [GIU(1.7), K("PHÓNG XUYÊN LỬA!", .4, .95, 2.4, [[.3, 2, 1], [.62, 5, 2]], { hut: .2 })] },
      { id: "nguasat_dua", pha: 3, mau: .19, nhip: [J("BÁM SÁT!", 1.9, 1.0, 1.8, [[.2, 1, 0], [.7, 2, 1], [1.2, 2, 1]], { hut: .2 }), BAT(.4), LAO] },
    ],
    ket: [DON("J", "PHI SONG SONG!", 2.2, 1.2, [[.1, 1, 1]]), TICH(2.4, .9), CK("J", "ĐÁ HẬU!", .6, 1.0, 1.7, [[.16, 2, 2]]), CK("K", "KÉO VỆT NẮNG!", .7, 1.0, 9.4, [[.25, 2, 2], [1.0, 3, 2]], { cham: [[0, .22, .5]] })],
    en: { "ĐÁ HẬU LIÊN HOÀN!": "TRIPLE BACK KICK!", "TẠT NGANG!": "SWERVE!", "CHẠY KÈM!": "RUN ALONGSIDE!", "LUỒN MƯA THAN!": "WEAVE THE EMBERS!", "HẤT CÁT!": "FLING SAND!", "PHÓNG XUYÊN LỬA!": "GALLOP THROUGH THE FIRE!", "BÁM SÁT!": "STAY ON ITS FLANK!", "PHI SONG SONG!": "GALLOP SIDE BY SIDE!", "ĐÁ HẬU!": "BACK KICK!", "KÉO VỆT NẮNG!": "PULL THE SUN TRAIL!" },

    canh: S => {
      const { bo, ke, keu, dan, ne, lien, tra, chuong, giu, laoX, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, nuocVo, noSen, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, chan, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const LUA = [1, .50, .16], NANG = [1, .84, .42], HOI_NUOC = [.92, .95, 1], KHOI = [.45, .42, .44];
      /** place the iron horse; nong: 1 red hot, 0 cold */
      const ngua = (x, o = {}) => bo(x, { ...o, b: { nong: o.nong ?? 1, ...o.b } });
      const da = { pitch: 1.55, sq: 1.05, h1: 1.5, h2: 1.35, f1: -.5, p1: .7, f2: -.45, p2: .7, e: .8, brow: 1, ear: 1, nod: .3, fly: .5 };
      /** dust billowing backward: both are galloping and the frame follows */
      const buiChay = (k, y = 0) => { for (let i = 0; i < 4; i++) hat(rnd(9) + 2, y + rnd(5), .1 + random() * .5, -14 * k, rnd(1), 1.5, i % 2 ? [.92, .80, .54] : NANG, .2, .5, -4); };
      const suong = (x, y, z, n = 2) => { for (let i = 0; i < n; i++) hat(x + rnd(1.6), y + rnd(1.6), z + rnd(.8), rnd(.5), rnd(.5), 1.2, HOI_NUOC, .45, 1.3, 0); };
      const lua = (x0, x1, y = 0) => { for (let i = 0; i < 9; i++) { const w = random(); hat(lerp(x0, x1, w), y + rnd(.3 + 1.6 * w), 2.4 - 1.4 * w + rnd(.4), -7 * random(), rnd(2), rnd(1), i % 3 ? LUA : [1, .82, .36], .4 + .5 * w, .4, 0); } };
      /** a falling coal; w: 0 in the sky, 1 hits the ground */
      const than = (i, x, y, w) => S.A.h.push({ id: 60 + i, k: "tron", src: "than", x, y, r: 1.6, t: w, T: 1, no: false });
      const noThan = (x, y) => { burst(x, y, .3, 18, LUA, { v: 8, up: 1.8, s: .3, l: .6, g: -6 }); quad(1, x, y, .2, .4, 4, .3, LUA, .7, true); tieng("dap", .7, .8); CAM.sh = max(CAM.sh, .35); };

      /* hoof stomp: rear high and slam down, a ring of fire spreads along the ground */
      const giam = lan => ne("nhay", {
        may: u => may("g" + lan, [-1.6 - 1.2 * u + lan, -6.6, .45], [3.2, 0, 2.2 + 1.2 * u], 62, { net: .05, nghieng: lan ? -.08 : .08 }),
        dan: u => { ngua(3.4, { st: "giam", loai: "dam", k: u, z: 1.4 * sin(PI * .5 * u), b: { cuiDau: -.3 * u } }); if (qua(.1)) { ke("bao", { loai: "dam" }); keu(.8); } },
        toi: q => { ngua(3.4, { st: "giam", loai: "dam", k: 1, fired: true, z: 1.4 * max(0, 1 - q * 5) }); S.song(3.4, 0, lerp(.6, 7.2, q)); quad(1, 3.4, 0, .12, 2 + 9 * q, 2.4 + 9 * q, .08, LUA, .7, true); },
        qua: T => { ngua(3.4, { st: "met" }); S.song(3.4, 0, 7.2 + 10 * T); if (qua(0)) { ke("ra", { loai: "dam" }); tieng("damda", 1, lan ? 1.1 : .9); splash(3.4, 0, 2.4); } },
      });

      const nem = { than: (x, u) => { ngua(x, { st: "than", loai: "mua", k: u, b: { cuiDau: -.4 * u } }); hat(x - 1 + rnd(.5), rnd(.5), 2.8, rnd(1), rnd(1), 3, LUA, .3, .6, -4); } };

      return {
        ra: w => { const u = ease(w / 1.5), x = lerp(12, 4.6, u); ngua(x, { st: w > 1.6 ? "gam" : u < 1 ? "dua" : "yen", nong: clamp(.15 + w * .5), z: 0 }); if (u < 1 && random() < .6) hat(x + 1.4, rnd(.6), .2, 3, rnd(1), 1.6, KHOI, .4, .8, 0); if (w > 1.1 && w < 1.6) suong(x - 1.8, 0, 2.4, 1); if (qua(3.5)) { ke("nen"); tieng("damda", .9, .8); } if (qua(3.75)) { keu(); tieng("phunlua", .7, .6); CAM.sh = max(CAM.sh, .4); } },

        hoi: {
          nguasat_giam: [giam(0), giam(1), lien({ cho: (q, u) => ngua(3.5, { st: "met", nong: .8 - .3 * q, b: { cuiDau: .25 } }) })],

          nguasat_lao: [
            ne("ngang", {
              xa: 3, may: u => may("l", [-8.6 + u, -3.2, 1.1], [3, 0, 1.8], 56, { net: .07, nghieng: -.06 }),
              dan: u => { ngua(6, { st: "lao", loai: "lao", k: u, b: { cuiDau: .35 * u } }); if (u > .3) hat(5.4 + rnd(.5), rnd(.8), .1, 3, rnd(1), 2 * random(), LUA, .24, .5, -5); if (qua(.1)) ke("bao", { loai: "lao" }); },
              toi: q => { const x = lerp(6, -2.6, q ** 1.4); ngua(x, { st: "lao", loai: "lao", k: 1, fired: true }); vet(1, x, 0, 1.6, 1.1, LUA); for (let i = 0; i < 2; i++) hat(x + 1.4, rnd(.7), .1, 0, 0, 1 + random(), LUA, .34, .7, 0); },
              qua: T => { ngua(-2.6 - 18 * T, { st: "lao", loai: "lao", k: 1, fired: true }); vet(1, -2.6 - 18 * T, 0, 1.6, 1.1, LUA); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", 1, .8); } },
            }),
            /* side run: the two gallop parallel across the field, the wind gradually cools the iron, then a kick to the flank */
            () => {
              const q = S.s.cho ? S.s.q : 1, u = S.s.dan ? ease(S.s.t / .5) : 1, lac = .15 * sin(S.t * 9), y = lerp(4.6, 2.6, u);
              if (S.s.cho) { ngua(1.2, { y: 1.2, a: PH, st: "dua", nong: 1 - .35 * q, z: lac }); chay(lerp(-4, .2, u), 1.2 - y - .4 * q, PH, 1.5); buiChay(1); if (q > .2) suong(1.2, 1.2, 2.2, 1); if (!S.s.dan) chuanBi(); may("p", [-1.8 + 1.6 * q, -7.6 + q, 1.5], [1.4, .4, 1.7], 56 - 5 * q, { lia: .3, net: .06, nghieng: .05 }); vach(.35, 1); return; }
              if (S.s.hong) { ngua(1.2 + 6 * S.s.t, { y: 1.2, a: PH, st: "dua" }); vang(-6, -1); ngaM(-6, -1); return; }
              const t = S.s.t; if (t < 1.35) { const i = Math.floor(t / .16); ngua(1.2, { y: 1.4 + .2 * sin(t * 20), a: PH, st: "loang", nong: .55 - .25 * t }); meoO(.3 + .2 * sin(t * 18), -.3, .5 + .4 * abs(sin(t * 12)), PH, { p: { ...S.TU.da, yaw: i % 2 ? .5 : -.3, pitch: .2 } }); if (S.s.don === 0) { cu(.9, .2, 1.4 + .5 * (i % 3), C.kem, .8); burst(.9, .4, 1.6, 8, LUA, { v: 7, s: .18, l: .4 }); tieng("trungnang", .5, 1.3); } buiChay(1); may("p2", [3.8 - t, -5.8, 2.3], [.8, .5, 1.5], 54, { lia: .2, net: .1, nghieng: -.07 }); return; }
              if (S.s.don === 2) { cuNang(1, .2, 1.6, mauKhi(), 1.1); suong(1.2, 1.6, 1.6, 26); tieng("phunlua", .5, .5); }
              const w = out((t - 1.35) / .8); ngua(1.2 + 1.2 * w, { y: 1.4 + 3.2 * w, a: PH - 1.4 * w, st: "choang", nong: .2, b: { cuiDau: .3 } }); meoO(.3 - 1.4 * w, -.5, 0, PH, { p: S.TU.dap }); may("p3", [-5.2, -5.4, .7], [1.2, 2.2, 1.5], 62, { lia: .3, net: .05 });
            },
          ],

          nguasat_than: [
            /* coal rain: zigzag between the falling coals */
            () => {
              const D = [[-2.6, 1.5], [-.6, -1.7], [1.4, 1.4], [-4.4, -1.6]], boss = () => ngua(5, { st: "than", loai: "mua", k: 1, fired: true, b: { cuiDau: -.35 } });
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1; boss(); for (let i = 0; i < 4; i++) than(i, ...D[i], clamp(.1 + .7 * u - .08 * i + .18 * S.s.q)); if (S.s.dan && qua(.15)) { ke("bao", { loai: "mua" }); tieng("phunlua", .8, .7); } chay(-6.4, 0, PH, 1.2); may("m", [-12.2 + 1.2 * u, -2.0, 5.4 - 1.2 * S.s.q], [1, 0, 1.4], 58, { net: .06, nghieng: .06 * sin(S.t * 2) }); return; }
              if (S.s.hong) { boss(); if (qua(.1)) noThan(-4.4, -1); vang(-9, 0); ngaM(-9, 0); return; }
              boss(); const t = S.s.t, w = doan(t, 0, 1.3), x = lerp(-6.4, .6, w), y = 1.3 * sin(w * PI * 3);
              for (let i = 0; i < 4; i++) { const h = .1 + .28 * i; if (t < h) than(i, ...D[i], clamp(.8 + t / h * .2)); else if (qua(h)) noThan(...D[i]); }
              meoO(x, y, 0, w < 1 ? PH - .55 * cos(w * PI * 3) : PH, w < 1 ? { st: "di", spd: 13 } : { p: S.TU.thu(.6) }); if (w < 1) { vet(0, x, y, .9, .7, mauKhi()); vach(.5, 1); }
              may("m2", [x - 4.6, -5.6 - y * .3, 2.4], [x + 2.2, 0, 1.3], 60, { lia: .14, net: .04, nghieng: .09 * sin(w * PI * 3) });
            },
            tra(0, { dau: (x, u) => nem.than(x, u), nem: x => ngua(x, { st: "than", loai: "mua", k: 1, fired: true }), no: () => { ke("ra", { loai: "mua" }); tieng("phunlua", .6, 1.3); } }),
            chuong({ cho: x => ngua(x, { st: "loang", nong: .7 }), no: H => { suong(H[0], H[1], H[2], 20); } }),
          ],

          nguasat_phun: [
            giu({ mx: -2.4, tx: .4, Rm: 8.8, boss: u => { const k = min(1, u * 2); ngua(4.6, { st: "phun", loai: "gio", k, fired: u > .5, mk: { on: u > .5 }, b: { cuiDau: .2 * k } }); if (qua(.2)) { ke("bao", { loai: "gio" }); keu(); } if (u > .55) lua(2.4, lerp(2.4, -1.8, (u - .55) / .45)); },
              ep: q => { ngua(4.6, { st: "phun", loai: "gio", k: 1, fired: true, mk: { on: true } }); lua(2.4, -1.6); for (let i = 0; i < 5; i++) hat(-1.7, rnd(.3), .9 + rnd(.5), -4 * random(), rnd(9), 6 * random(), i % 2 ? LUA : NANG, .3, .35, -6); glow(-1.6, 0, 1, 2 + q * 2 + sin(S.t * 30), NANG, .6); CAM.sh = max(CAM.sh, .1 + .2 * q); },
              vo: u => { ngua(4.6 + 1.4 * u, { st: "choang", nong: .7 - .4 * u }); if (qua(.12)) { burst(-1.5, 0, 1.2, 80, LUA, { v: 14, s: .34, l: 1, g: -2 }); tieng("phunlua", 1, 1.4); } suong(4.6, 0, 2, 1); } }),
            /* full gallop through the tongue of flame, then spin and brake hard behind it */
            () => {
              if (S.s.cho) { ngua(4.6, { st: "phun", loai: "gio", k: 1, fired: true, mk: { on: true } }); lua(2.4, -2.4); meoO(-6.2 - .5 * S.s.q, 0, 0, PH, { p: S.TU.thu(1.2 * S.s.q) }); chuanBi(); glow(-5.4, 0, 1, 1 + 2.4 * S.s.q, NANG, .6); may("n", [-9.6 + .6 * S.s.q, -1.6, 1.2], [3, 0, 1.9], 58 - 10 * S.s.q, { lia: .4, net: .08 }); return; }
              if (S.s.hong) { ngua(4.6, { st: "gam" }); if (S.s.t < .4) lua(2.4, -7); vang(-9, 0); ngaM(-9, 0); return; }
              const t = S.s.t; if (t < .62) { const x = lerp(-6.2, 8.4, vaoN(t / .62)); ngua(4.6, { y: t > .3 ? 2 * out((t - .3) * 3) : 0, st: t > .3 ? "choang" : "phun", loai: "gio", k: 1, fired: true, mk: { on: t < .3 }, nong: .6 }); if (t < .3) lua(2.4, x); meoO(x, -.2, .3, PH, { p: S.TU.bay }); vet(0, x - .5, 0, .8, 1.2, NANG); glow(x, 0, 1, 3, NANG, .7); KK.quaD = .1; vach(1, 1); may("n2", [x - 3.6, -3.0, 1.1], [x + 2.4, 0, 1.3], 76, { net: 0, nghieng: .08 }); return; }
              if (S.s.don === 2) { cuNang(3.6, -.6, 1.7, NANG, 1.3); beam(-6, 0, 1, 9, 0, 1, .8, NANG); tieng("cao2", 1, .9); }
              const w = out((t - .62) / 1.2); if (t < 1.0) beam(-6, 0, 1, 8.4, 0, 1, .5 * (1 - doan(t, .62, 1.0)), NANG); ngua(4.6, { y: 2 + 1.4 * w, st: "loang", a: -PH - .8 * w, nong: .35 }); suong(4.6, 3, 2, 1); meoO(8.4 + .8 * w, -.2, 0, lerp(PH, -PH + .5, ease(w * 1.4)), { p: S.TU.quy }); if (w < .7) burst(8.6, -.2, .2, 3, [.92, .80, .54], { v: 4, s: .3, l: .6 }); may("n3", [12.4 - w, -5.2, 1.0], [5.6, 1.2, 1.6], 58, { lia: .25, net: .08 });
            },
          ],

          nguasat_dua: [
            /* race around the field: it scatters fire behind, the horse hugs the outside */
            () => {
              const th = S.t * 1.25, r = 6.6, cx = 0, cy = 2, P = (a, rr) => [cx + sin(a) * rr, cy - cos(a) * rr], h = a => ang(cos(a), sin(a));
              const q = S.s.cho ? S.s.q : 1, t = S.s.cho ? 0 : S.s.t;
              const vongNgua = (nong, st = "dua") => { const p = P(th, r); ngua(p[0], { y: p[1], a: h(th), st, loai: "vong", k: 1, fired: true, nong }); for (let i = 1; i < 6; i++) { const e = P(th - .26 * i - .2, r); glow(e[0], e[1], .25, 1.5 - .18 * i, LUA, .55); if (random() < .25) hat(e[0], e[1], .2, 0, 0, 1.6, LUA, .22, .5, 0); } return p; };
              const o = vongNgua(S.s.hong ? 1 : 1 - .45 * q - .3 * doan(t, 0, 1.2));
              if (S.s.hong) { vang(-8, -5); ngaM(-8, -5); return; }
              const xa = S.s.cho ? lerp(1.0, .25, q) : lerp(.25, 0, out(t * 3)), p = P(th - xa, r + (S.s.cho ? 3.4 - 1.4 * q : 2 - .5 * out(t * 4)));
              meoO(p[0], p[1], 0, h(th - xa), { st: "di", spd: 13 }); vet(0, p[0], p[1], .9, .6, mauKhi()); if (q > .4) suong(o[0], o[1], 2.2, 1);
              if (S.s.don >= 0) { const m = [(o[0] + p[0]) / 2, (o[1] + p[1]) / 2]; if (S.s.don === 2 || S.s.don === 1) { cu(m[0], m[1], 1.4, C.kem, 1.1); burst(m[0], m[1], 1.4, 14, LUA, { v: 8, s: .2, l: .5 }); tieng("trungnang", .7, 1.2); } }
              const n = P(th + .75, r + 5.4 - 1.6 * q); may("d", [n[0], n[1], 2.6 - .9 * q], [(o[0] + p[0]) / 2, (o[1] + p[1]) / 2, 1.5], 58 - 6 * q, { lia: .25, net: 0, nghieng: -.08 }); vach(.4, 1);
            },
            ne("len", { nz: 3.2,
              toi: q => { const x = lerp(7.5, -2.4, q); ngua(x, { y: lerp(2.6, 0, q), st: "dua", loai: "vong", k: 1, fired: true, nong: .8, a: -PH - .3 * (1 - q) }); vet(1, x, 0, 1.6, 1, LUA); },
              qua: T => { ngua(-2.4 - 15 * T, { st: "dua", loai: "vong", k: 1, fired: true, nong: .8 }); if (qua(0)) { tieng("laotoi", 1, .9); ke("ra", { loai: "vong" }); } } }),
            () => { S.b.nong = .25; if (S.s.cho) suong(S.XT, 0, 2, 1); laoX({ no: () => suong(S.XT, 0, 1, 40) })(); },
          ],
        },

        ket: [
          // 1. gallop side by side around the field: keep tapping to keep up, the iron slowly cools
          () => {
            const th = .9 * S.t, r = 6, P = (a, rr) => [sin(a) * rr, 2 - cos(a) * rr], h = a => ang(cos(a), sin(a));
            const p = S.s.dan ? .15 : S.s.cho ? S.s.k.pos : S.s.hong ? 0 : 1;
            const o = P(th, r), m = P(th - .75 * (1 - p), r + 4.6 - 2.4 * p), boss = () => ngua(o[0], { y: o[1], a: h(th), st: "dua", loai: "vong", k: 1, fired: true, nong: 1 - .55 * p });
            if (S.s.hong) { truot(boss, -8, -6); return; }
            boss(); meoO(m[0], m[1], 0, h(th - .75 * (1 - p)), { st: "di", spd: 10 + 6 * p }); vet(0, m[0], m[1], .9, .4 + .5 * p, mauKhi()); if (random() < p) suong(o[0], o[1], 2.4, 1); if (random() < p) beam(m[0], m[1], 1.2, o[0], o[1], 1.8, .04 * p, HOI_NUOC);
            const n = P(th + 1.0, r + 7 - 2.6 * p); may("k1", [n[0], n[1], 3.4 - 1.6 * p], [(o[0] + m[0]) / 2, (o[1] + m[1]) / 2, 1.4], 60 - 6 * p, { lia: .3, net: 0, nghieng: -.07 * p }); vach(.3 + .3 * p, 1);
          },
          // 2. hold K and press close: wind streams between the two bodies, the fire in the iron dies
          () => {
            const q = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, u = S.s.dan ? ease(S.s.t / 1.2) : 1;
            const boss = () => ngua(1.4, { y: 1.4, a: PH, st: "dua", nong: .45 * (1 - q), z: .12 * abs(sin(S.t * 9)) });
            if (S.s.hong) { truot(boss, -6, -1.4); return; }
            if (S.s.cho) { boss(); const y = 1.4 - lerp(5, 3.6, u) + 2.0 * q; chay(lerp(-3, 1.2, u), y, PH, 1.6); buiChay(1.2, .5); for (let i = 0; i < 3; i++) beam(5 - (S.t * 14 + i * 4) % 10, y + .6 + i * .3, 1 + .6 * i, 7 - (S.t * 14 + i * 4) % 10, y + .6 + i * .3, 1 + .6 * i, .03 + .06 * q, HOI_NUOC); suong(1.4, 1.4, 2.2, q > .4 ? 2 : 0); khi(S.m.x, S.m.y, -.1, 1.3 + q, mauKhi(), .3 + .6 * q); xoayM("k2", [1.2, .5, 1.6], -1.55 + 1.2 * q, 7.6 - 2.4 * q, 1.0 + .6 * q, 56 - 6 * q, { lia: .5, net: 0, nghieng: .06 * q }); return; }
            const t = S.s.t, w = out(t / 1.1); if (qua(.05)) { suong(1.4, 1.4, 1.8, 50); tieng("phunlua", .8, .45); flash.a = max(flash.a, .12); }
            ngua(lerp(1.4, 2.8, w), { y: lerp(1.4, 0, w), a: lerp(PH, -PH + TAU, ease(w)), st: "loang", nong: 0 }); meoO(lerp(1.2, -2.6, w), lerp(-.2, -.4, w), 0, PH, { p: S.TU.quy }); suong(2.6, .4, 2, 1); may("k2b", [-4.8, -6.2, 2.0], [1.4, .2, 1.6], 56, { lia: .4, net: .1 });
          },
          // 3. turn around and kick both hind hooves into the cooled iron body
          () => {
            const boss = o => ngua(2.8, { nong: 0, ...o });
            if (S.s.cho) { boss({ st: "loang" }); const u = S.s.dan ? ease(S.s.t / .5) : 1; meoO(lerp(-2.6, -.1, u), -.2, 0, lerp(PH, -PH, ease(u)), { p: { ...S.TU.thu(1.3 * S.s.q), nod: .3 } }); chuanBi(); may("k3", [-2.4 - .4 * S.s.q, -5.0 + .8 * S.s.q, .5], [1.0, 0, 1.5], 56 - 6 * S.s.q, { lia: .4, net: .1, nghieng: .05 }); return; }
            if (S.s.hong) { truot(() => boss({ st: "gam" }), -6); return; }
            const t = S.s.t, w = out(doan(t, .16, 1.1)); if (t < .16) meoO(.3, -.2, .5 * t / .16, -PH, { p: da }); else meoO(.3 - 1.2 * out((t - .16) * 2), -.2, 1.1 * sin(PI * doan(t, .16, .9)), -PH, t < .8 ? { p: da } : { p: S.TU.dap });
            if (S.s.don === 2) { chot(1.2, -.3, 1.6, 1.2, NANG); tieng("trong", 1, .6); tieng("dap", 1, .6); burst(1.4, 0, 1.6, 50, [.66, .66, .70], { v: 11, s: .18, l: .9, g: -10 }); }
            boss({ st: "choang", b: { cuiDau: -.3 * (1 - w) } }); S.b.x = 2.8 + 3.2 * w; if (w > 0 && w < .95) splash(S.b.x - .8, rnd(.8), 1); if (w < .6) vach(.6);
            may("k3b", [2.2 + w, -5.6, .7], [2.6 + 1.6 * w, 0, 1.5], 60, { lia: .25, net: .04, nghieng: -.08 * (1 - w) });
          },
          // 4. drag a streak of sun across the field; it cools completely, kneels and beads with dew; the Horse runs one more lap so it feels less sad
          () => {
            const bx = 4;
            if (S.s.cho) { ngua(bx, { st: "loang", nong: 0 }); meoO(-7, -.2, 0, PH, { p: S.TU.thu(1.4 * S.s.q) }); chuanBi(); glow(-6.2, -.2, 1, 1 + 3 * S.s.q, NANG, .6); hatNguoc(-7, -.2, 1, NANG, 2); may("k4", [-10.6 + .8 * S.s.q, -3.4, 1.4], [bx, 0, 1.6], 56 - 8 * S.s.q, { lia: .45, net: .12, nghieng: -.05 * S.s.q }); return; }
            if (S.s.hong) { truot(() => ngua(bx, { st: "gam", nong: 0 }), -9); return; }
            const t = S.s.t;
            if (t < 1.4) { const w = vaoN(t / 1.0), x = lerp(-7, 11, w); ngua(bx, { st: t > 1.0 ? "choang" : "loang", nong: 0 }); meoO(x, -1.2, 0, PH, { st: "di", spd: 17 }); beam(-9, -.4, 1.5, lerp(-9, 13, doan(t, .1, 1.0)), -.4, 1.5, .45, NANG); vet(0, x, -1.2, 1, 1.4, NANG); if (S.s.don === 2 && t > .8) { cuNang(bx - .6, -.6, 1.6, NANG, 1.6, true); quad(3, bx, 0, 1.6, 1, 16, .8, NANG, 1, false, 1); tieng("songda", 1, .8); } vach(1, 1); may("k5", [-.5, -13.5, 2.2], [1.5, 0, 1.8], 60, { net: 0, nghieng: .05 }); return; }
            const v = t - 1.4; if (v < 1.2) beam(-9, -.4, 1.5, 13, -.4, 1.5, .45 * (1 - v / 1.2), NANG);
            const quy = ease(doan(v, .4, 2.0)), dung = ease(doan(v, 6.2, 7.0));
            if (qua(1.9)) tieng("phunlua", .5, .35); if (qua(3.3)) { ke("nen"); } if (v < 4) suong(bx, 0, 1.4, 1); if (random() < .3) hat(bx + rnd(1.4), rnd(1.2), 1.2 + rnd(.8), 0, 0, -.7, [.75, .92, 1], .1, .9, 0);
            const g = clamp((v - 3.6) / 3.2), th = -PI * .5 - TAU * ease(g);
            let px = -.4, py = -1.6, pa = PH - .3;
            if (g > 0) { px = bx + sin(th) * 4.4; py = -cos(th) * 3.6; pa = ang(-cos(th), -sin(th)); }
            if (v < 3.6) { px = lerp(-3, -.4, ease(doan(v, 1.0, 2.6))); py = -1; pa = PH; meoO(px, py, 0, pa, v > 1.0 && v < 2.6 ? { st: "di", spd: 2.4 } : { p: { ...S.TU.quy, eye: 1, nod: -.15 } }); }
            else meoO(px, py, 0, g < 1 ? pa : PH - .2, g < 1 ? { st: "di", spd: 8 } : { p: { ...S.TU.quy, eye: 1, nod: -.3 } });
            ngua(bx, { st: "yen", nong: 0, a: -PH + (g > 0 && g < 1 ? .9 * sin(th + PI * .5) : 0), b: { nam: quy * (1 - dung), cuiDau: .45 * ease(doan(v, 2.4, 3.2)) * (1 - ease(doan(v, 4.0, 5.0))) - .25 * ease(doan(v, 6.6, 7.4)) } });
            if (qua(4.2)) tieng("hoanhao", .6, .5); if (qua(8.3)) keu(.6);
            if (v < 1.6) may("k6", [bx - 7.4, -6.6, 2.0], [bx - .4, 0, 1.7], 56, { lia: .4, net: .1 }); else if (v < 3.6) may("k7", [-2.2 + .3 * v, -4.0, 1.7], [bx - .8, -.3, 2.0 - .6 * quy], 46, { net: .4 }); else xoayM("k8", [bx - .4, 0, 1.3], -.3 + .14 * (v - 3.6), 9.6 + .2 * (v - 3.6), 3.4 - .2 * (v - 3.6), 50, { lia: .9, net: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Young Bearers
     palanquin swipe → fruit throwing → spinning palanquin → sunbeam → line abreast. Trick: slip through the gap, the four lose momentum and pile up.
     Finisher: slip through the closing gap, run circles so the four spin after you, kick the carrying pole, the palanquin lands softly; Miss Sun lifts the curtain. */
  R.them("khiengkieu", {
    kt: { R: 1.5, H: 1.4, Z: 0, X: 2.6, M: 2.2, xa: 6.0, khi: 2.8, nz: 2.0, dan: "trai" },
    hoi: [
      { id: "khiengkieu_lao", pha: 1, mau: .16, nhip: [NE(1.6, "TẠT NGANG!"), NE(.3, "TẠT LẠI!"), LIEN("ĐÁ ĐÒN KIỆU!")] },
      { id: "khiengkieu_trai", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), J("HỨNG TRÁI CUỐI!", .3, .9, 2.0, [[.45, 1, 0], [1.15, 4, 2]], { hut: .15 })] },
      { id: "khiengkieu_xoay", pha: 2, mau: .17, nhip: [NHAY(1.7), K("CHẠY NGƯỢC VÒNG!", .4, .95, 2.6, [...mua(.5, 4, .28), [1.75, 5, 2]], { hut: .2 })] },
      { id: "khiengkieu_nang", pha: 2, mau: .16, nhip: [L("TẠT TRÁI!", 1.5, 1.0, .7, { hut: .15 }), L("TẠT PHẢI!", .12, .8, .7, { hut: .15 }), K("HẤT CÁT!", .25, .9, 2.0, [[.45, 5, 2]], { hut: .2 })] },
      { id: "khiengkieu_chan", pha: 3, mau: .19, nhip: [L("LỌT KHE!", 2.3, 1.0, 1.8, { cham: [[.1, .6, .45]], hut: .12 }), NEN] },
    ],
    ket: [CK("J", "CHUI KHE!", 2.4, 1.0, 1.4, [[.3, 1, 1]], { cham: [[.05, .5, .45]] }), DON("J", "CHẠY VÒNG!", 1.0, 1.1, [[.1, 1, 1]]), CK("J", "ĐÁ ĐÒN KHIÊNG!", .7, 1.0, 1.6, [[.14, 2, 2]]), CK("K", "ĐỠ KIỆU!", .8, 1.0, 9.4, [[.3, 2, 2], [1.4, 2, 2]])],
    en: { "TẠT NGANG!": "SWERVE!", "TẠT LẠI!": "SWERVE BACK!", "ĐÁ ĐÒN KIỆU!": "KICK THE POLE!", "HỨNG TRÁI CUỐI!": "CATCH THE LAST FRUIT!", "CHẠY NGƯỢC VÒNG!": "CIRCLE THE OTHER WAY!", "TẠT TRÁI!": "DODGE LEFT!", "TẠT PHẢI!": "DODGE RIGHT!", "HẤT CÁT!": "FLING SAND!", "LỌT KHE!": "THROUGH THE GAP!", "CHUI KHE!": "SQUEEZE THROUGH!", "CHẠY VÒNG!": "RUN RINGS!", "ĐÁ ĐÒN KHIÊNG!": "KICK THE CARRY POLE!", "ĐỠ KIỆU!": "CATCH THE PALANQUIN!" },

    canh: S => {
      const { bo, ke, keu, dan, ne, lien, tra, chuong, laoX, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot, hoaMua,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const NANG = [1, .84, .42], BUI = [.92, .80, .54], TRAI = [1, .72, .22];
      /** place the whole team; te: fallen in a heap (0..1), rao: human fence, lac: palanquin sway, ven: curtain lifted */
      const tot = (x, o = {}) => bo(x, { ...o, b: { rao: o.rao || null, te: o.te ?? (/^(loang|choang)$/.test(o.st) ? 1 : 0), lac: o.lac || 0, ven: o.ven || 0 } });
      /** the human fence faces the horse, fence line at x, gap at y = khe; also returns where the palanquin stands */
      const rao = (x, khe, w, o = {}) => { const k = -khe, O = k > 0 ? k - 5 : k + 5; tot(x, { y: -O, st: "chan", loai: "kin", k: w, rao: { a: -PH, x, y: 0, khe: k, w, rong: o.rong ?? 2 }, ...o }); };
      const bui = (x, y, n = 3) => { for (let i = 0; i < n; i++) hat(x + rnd(1.5), y + rnd(1.5), .1, rnd(2), rnd(2), 2.4 * random(), BUI, .4, .6, -5); };
      /** sunbeam from inside the palanquin onto one spot */
      const tia = (bx, by, x, y, k) => { beam(bx, by, 2.8, x, y, .05, .05 + .22 * k, NANG); glow(x, y, .15, 1 + 2 * k, NANG, .6); if (k > .7 && random() < .5) hat(x, y, .1, rnd(1), rnd(1), 3, NANG, .18, .5, 0); };

      const kieuTrai = { dau: (x, u) => { tot(x, { st: "trai", loai: "dan", k: u, lac: .2 * sin(u * 14) }); for (let i = 0; i < 2; i++) hat(x + rnd(1), rnd(1.5), 2 + rnd(.5), rnd(2), rnd(2), 4, TRAI, .22, .6, -9); }, nem: x => tot(x, { st: "trai", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("ne", .8, 1.6); } };
      const lac1 = (chieu) => ne("ngang", {
        xa: 2.6 * chieu,
        may: u => may("t" + chieu, [-9.4 + u, -4.6 * chieu - 2, 2.0], [2.4, 0, 1.8], 56, { net: .06, nghieng: .08 * chieu }),
        dan: u => { tot(5, { y: chieu * 1.8 * u, st: "lao", loai: "lao", k: u, lac: .4 * chieu * u }); if (qua(.1)) { ke("bao", { loai: "lao" }); tieng("truot", .5, .8); } },
        toi: q => { const x = lerp(5, -2.8, q ** 1.3); tot(x, { y: chieu * 1.8 * (1 - q), st: "lao", loai: "lao", k: 1, fired: true, lac: .45 * chieu * cos(q * 6) }); bui(x + 1.4, 0, 2); },
        qua: T => { tot(-2.8 - 15 * T, { st: "lao", loai: "lao", k: 1, fired: true, lac: .45 * chieu }); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", .9, chieu > 0 ? 1 : 1.2); } },
      });

      return {
        ra: w => { const u = ease(w / 1.6), x = lerp(10, 4.8, u), buoc = abs(sin(w * 8)) * (1 - u); tot(x, { y: 2.4 * sin(w * 4) * (1 - u), st: w > 1.7 ? "gam" : "nghi", lac: .3 * sin(w * 6) * (1 - .5 * u), z: .2 * buoc }); if (u < 1) bui(x + 1, 0, 1); for (const e of [2.5, 2.9, 3.3]) if (qua(e)) tieng("trong", .5, 1.6); if (qua(3.6)) { tieng("hien", .6, 1.1); burst(x, 0, 3.4, 30, TRAI, { v: 5, s: .22, l: 1.2, g: -5 }); } },

        hoi: {
          khiengkieu_lao: [lac1(1), lac1(-1), lien({ cho: (q, u) => tot(3.6, { st: "met", lac: .35 * sin(S.t * 5) * (1 - .5 * q) }) })],

          khiengkieu_trai: [
            tra(0, kieuTrai), tra(1, kieuTrai),
            /* last fruit lobbed high: the horse rears to take it on the head, then kicks the whole bunch back */
            () => {
              const boss = o => tot(4.6, o);
              if (S.s.cho) { const q = S.s.q, x = lerp(3.4, -2.6, q * q), z = lerp(3, 3.6, q) + 4 * sin(PI * q) ; boss({ st: "trai", loai: "dan", k: 1, fired: true }); meoO(-4, 0, 0, PH, { p: S.TU.thu(1.2 * q) }); dan(x, 0, z, -PH, false, 2.2); chuanBi(); may("q", [-7.4, -4.4, .5], [lerp(.5, -2.4, q), 0, lerp(2.8, 4, q)], 62, { lia: .3, net: .05, nghieng: -.06 * q }); return; }
              if (S.s.hong) { boss({ st: "gam" }); if (qua(.15)) { burst(-4, 0, 1.4, 40, TRAI, { v: 10, s: .3, l: .8, g: -12 }); tieng("trung", .9, 1.2); } vang(-7.6, 0); ngaM(-7.6, 0); return; }
              const t = S.s.t; if (t < .45) { boss({ st: "trai", loai: "dan", k: 1 }); const u = t / .45; meoO(lerp(-4, -2.8, u), 0, 2.4 * sin(PI * .5 * u), PH, { p: S.TU.bay, spin: 0 }); dan(-2.6, 0, lerp(3.6, 3.4, u), -PH, false, 2.2); may("q2", [-6.6, -4.0, 1.6], [-2, 0, 2.8], 56, { lia: .2, net: .05 }); return; }
              if (S.s.don === 0) { cu(-2.4, -.2, 3.3, TRAI, 1); tieng("trung", .8, 1.6); }
              const u = doan(t, .45, 1.15); meoO(-2.8, 0, 2.4 * (1 - doan(t, .45, .9) ** 2), PH, u < .5 ? { p: S.TU.da, spin: -TAU * ease(u * 2) } : { p: S.TU.dap });
              if (u < 1) { for (let i = 0; i < 3; i++) { const e = doan(u, i * .12, .76 + i * .12), x = lerp(-2.4, 3.6, e), y = (i - 1) * 1.6 * e, z = lerp(3.3, 1.6, e) + 1.8 * sin(PI * e); if (e > 0 && e < 1) { dan(x, y, z, PH, true, 1.3); vet(1, x, y, z, .3, mauKhi()); } } boss({ st: "nghi" }); }
              else { if (S.s.don === 2) { cuNang(3.6, -.4, 1.8, TRAI, 1.2); burst(4, 0, 2, 60, TRAI, { v: 10, s: .3, l: 1, g: -10 }); tieng("denno", .8, 1.3); } boss({ st: "loang", x: 0 }); S.b.x = 4.6 + 2 * out((t - 1.15) * 2); }
              may("q3", [-8.0, -5.2, 1.8], [1.6, 0, 1.8], 60, { lia: .25, net: .04 });
            },
          ],

          khiengkieu_xoay: [
            ne("nhay", {
              may: u => xoayM("x0", [3, 0, 1.8], -.9 - .5 * u, 7.2 - u, 3.4 - u, 56, { net: .04, nghieng: -.07 }),
              dan: u => { tot(3.6, { st: "xoay", loai: "quat", k: u, a: -PH + 5 * u * u }); if (qua(.15)) { ke("bao", { loai: "quat" }); tieng("quet", .6, .7); } },
              toi: q => { const x = lerp(3.6, -2.2, q); tot(x, { st: "xoay", loai: "quat", k: 1, fired: true, a: S.t * 13 }); slash(x, -.2, 1.4, 3.4, S.t * 13, C.kem, 1, .6); bui(x, 0, 2); },
              qua: T => { tot(-2.2 - 9 * T, { st: "xoay", loai: "quat", k: 1, fired: true, a: S.t * 13 }); if (qua(0)) { ke("ra", { loai: "quat", s: 1, r: 5 }); tieng("quet", 1, .9); } } }),
            /* circle against the palanquin's spin: the four turn after you and get dizzy */
            () => {
              const cx = 2, om = 4.2, P = (a, r) => [cx + sin(a) * r, -cos(a) * r], h = a => ang(cos(a), sin(a));
              if (S.s.cho) { const q = S.s.q; tot(cx, { st: "xoay", loai: "quat", k: 1, fired: true, a: S.t * 9 }); slash(cx, -.2, 1.4, 3.4, S.t * 9, C.kem, 1, .5); const p = P(-1.3 - .4 * q, 6.2); meoO(p[0], p[1], 0, h(-1.3 - .4 * q), { p: S.TU.thu(1.2 * q) }); chuanBi(); may("x1", [cx - 2, -12.4 + 1.4 * q, 6.4 - 1.2 * q], [cx, 0, 1.2], 54, { lia: .4, net: .08 }); return; }
              if (S.s.hong) { tot(cx, { st: "gam" }); vang(-7.6, -2); ngaM(-7.6, -2); return; }
              const t = S.s.t; if (t < 1.75) { const a = -1.7 - om * t - 1.2 * t * t, p = P(a, lerp(6.2, 4.6, t / 1.75)); tot(cx, { st: "xoay", loai: "quat", k: 1, fired: true, a: S.t * lerp(9, 3, t / 1.75), lac: .35 * sin(t * 9) }); meoO(p[0], p[1], 0, ang(-cos(a), -sin(a)), { st: "di", spd: 15 }); vet(0, p[0], p[1], .9, .9, mauKhi()); if (S.s.don === 0) cu(cx + sin(a) * 2.2, -cos(a) * 2.2, 1.4, C.kem, .7); bui(p[0], p[1], 2); vach(.4, 1); may("x2", [cx - 1, -11, 7.6 - 2 * t], [cx, 0, 1.0], 56, { lia: .3, net: 0, nghieng: .06 * t }); return; }
              if (S.s.don === 2) { cuNang(cx, -.6, 1.6, NANG, 1.3); tieng("choang", 1, .9); }
              const w = out((t - 1.75) / .7); tot(cx + 1.4 * w, { st: "choang", a: -PH + 7 * (1 - w) }); meoO(lerp(cx - 3, -3.6, w), -1, 0, PH, { p: S.TU.quy }); bui(cx, 0, 1); may("x3", [-5.8, -6.6, 1.6], [cx + .6, 0, 1.3], 56, { lia: .25, net: .06 });
            },
          ],

          khiengkieu_nang: [
            ...[1, -1].map((c, i) => () => {
              const bx = 5, by = 0, boss = () => tot(bx, { st: "nang", loai: "net", k: 1, fired: !S.s.cho, lac: .12 * sin(S.t * 4) }), y0 = i ? 1.9 : 0, y1 = i ? -.4 : 1.9;
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1, q = S.s.q; boss(); meoO(-3.4, i ? y0 : y0, 0, PH, { p: S.TU.thu(q) }); tia(bx, by, -3.4, i ? y0 : y0, i ? q : .6 * u + .4 * q); if (!i && S.s.dan) { if (qua(.15)) { ke("bao", { loai: "net" }); tieng("tuongtia", .7, 1.4); } tia(bx, by, lerp(2, -1, u), -3 + 6 * u, .5); } may("n" + i, [-7.4, -3.6 * c, 4.2 - .8 * q], [0, .6, 1.0], 56, { lia: i ? .25 : 0, net: .08, nghieng: .06 * c }); return; }
              if (S.s.hong) { boss(); tia(bx, by, -3.4, y0, 1); if (qua(.1)) cot(-3.4, y0, 1.4, 6, .8); vang(-7.4, y0); ngaM(-7.4, y0); return; }
              boss(); const w = out(S.s.t / .3); if (qua(0)) { tieng("ne", 1, 1.1 + .2 * i); cot(-3.4, y0, 1.2, 6, .7); } tia(bx, by, -3.4, y0, max(0, 1 - S.s.t * 1.6));
              meoO(-3.4, lerp(y0, y1, w), 1.1 * sin(PI * min(1, w)), PH, { p: { ...S.TU.thu(.5), roll: -.6 * c * sin(PI * min(1, w)) } }); vet(0, -3.4, S.m.y, .8, .5, mauKhi()); may("n" + i, [-7.4 + .8 * w, -3.6 * c, 3.4], [0, .6, 1.0], 56, { lia: .2, net: .08, nghieng: .06 * c });
            }),
            chuong({ cho: x => tot(x, { st: "nang", loai: "net", k: 1, fired: true }), no: H => burst(H[0], H[1], H[2], 50, NANG, { v: 9, s: .26, l: 1, g: -3 }) }),
          ],

          khiengkieu_chan: [
            /* the human fence sweeps across the field, leaving one gap: time it to slip through */
            () => {
              const khe = -1.4;
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / (S.s.nh.vao - .2)) : 1, x = lerp(lerp(6.5, 3.4, u), -1.6, S.s.q); rao(x, khe, min(1, u * 1.8)); chay(-4.4, lerp(1.6, khe, S.s.q), PH, .6 + .8 * S.s.q); if (S.s.dan && qua(.2)) { ke("bao", { loai: "kin" }); keu(); tieng("canhbao", .6, .8); } if (u > .9) bui(x, rnd(6), 2); may("r", [-9.4 + .8 * S.s.q, khe - .4, 2.0 - .6 * S.s.q], [x, khe * .5, 1.4], 62 - 6 * S.s.q, { lia: .5, net: .05 }); return; }
              if (S.s.hong) { rao(-1.6 - 9 * min(.3, S.s.t), khe + 3, 1); vang(-8.4, 0); ngaM(-8.4, 0); return; }
              const t = S.s.t, w = doan(t, 0, .7), x = lerp(-4.4, 3.4, ease(w));
              if (t < .8) { rao(-1.6 - 4.5 * t, khe, 1); meoO(x, khe, .2 * sin(PI * w), PH, { p: { ...S.TU.bay, sq: .9, roll: .5 * sin(PI * w) } }); vet(0, x, khe, .8, .6, mauKhi()); if (qua(.3)) { tieng("truot", .9, 1.3); flash.a = max(flash.a, .08); } vach(.8, 1); may("r2", [x - 3.4, khe - 1.6, 1.0], [x + 1.6, khe, 1.0], 72, { net: 0, nghieng: -.08 }); return; }
              const v = out((t - .8) / .7); if (qua(.85)) { tieng("choang", 1, .8); burst(-6, 2, .6, 40, BUI, { v: 8, s: .4, l: .9, g: -8 }); CAM.sh = max(CAM.sh, .6); }
              tot(-5 - v, { y: 2.6, st: "choang", a: -PH + 1.2 * v }); meoO(3.4 + 1.2 * v, khe, 0, lerp(PH, -PH, ease((t - 1) / .5)), { p: S.TU.quy }); may("r3", [6.6, -6.2, 2.2], [-1.4, 1, 1.0], 60, { lia: .3, net: .08 });
            },
            () => { S.b.rao = null; S.b.te = 1; S.nen(); },
          ],
        },

        ket: [
          // 1. the fence closes in, the gap just fits one horse
          () => {
            const khe = .4;
            if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1, x = lerp(lerp(7, 3.6, u), -1, S.s.q); rao(x, khe, min(1, u * 1.6), { rong: lerp(3.6, 1.1, u) - .2 * S.s.q }); chay(-5.6 + 1.2 * u, khe + 1.6 * sin(S.t * 2) * (1 - S.s.q), PH, 1.4); if (S.s.dan && qua(.3)) { keu(); tieng("canhbao", .7, .7); } may("a", [-11 + 2 * u, -6.4 + 4 * u, 3.6 - 2.2 * u], [1, khe, 1.3], 60, { lia: .4, net: .06, nghieng: .05 * S.s.q }); return; }
            if (S.s.hong) { truot(() => rao(-1, khe + 3.4, 1, { rong: 1.1 }), -8, 0); return; }
            const t = S.s.t, w = doan(t, 0, .9), x = lerp(-4.4, 5, ease(w)); rao(lerp(-1, -3.4, doan(t, 0, .9)), khe, 1, { rong: 1.1 + .6 * w }); meoO(x, khe, .5 * sin(PI * w), PH, w < 1 ? { p: { ...S.TU.bay, sq: .82, roll: PI * ease(doan(w, .2, .75)) * 2 } } : { p: S.TU.quy }); if (S.s.don === 1) { burst(-1.6, khe, 1.2, 30, NANG, { v: 12, s: .18, l: .5 }); tieng("truot", 1, 1.4); flash.a = max(flash.a, .15); } if (w < 1) { vet(0, x, khe, .9, .9, mauKhi()); vach(.9, 1); } may("a2", [x - 2.6, khe - 2.6, .6 + .8 * w], [x + 1, khe, 1.0], 70 - 8 * w, { lia: .1, net: 0, nghieng: .12 * sin(PI * w) });
          },
          // 2. run circles around the four; they spin after you till dizzy
          () => {
            const p = S.s.dan ? .1 : S.s.cho ? S.s.k.pos : S.s.hong ? 0 : 1, cx = 1.4, a = 2.6 * S.t, P = r => [cx + sin(a) * r, -cos(a) * r], o = P(5.6 - p), boss = () => tot(cx, { st: "nghi", a: -a * (.3 + .9 * p), lac: .5 * p * sin(S.t * 9) });
            if (S.s.hong) { truot(boss, -7, -3); return; }
            if (S.s.cho) { boss(); meoO(o[0], o[1], 0, ang(cos(a), sin(a)), { st: "di", spd: 9 + 7 * p }); vet(0, o[0], o[1], .9, .3 + .9 * p, mauKhi()); bui(o[0], o[1], 2); if (random() < p) hat(cx + rnd(1), rnd(1), 3.2 + rnd(.3), rnd(1), rnd(1), .4, C.kim, .25, .8, 0); may("b", [cx, -12 + 3 * p, 8.4 - 3.4 * p], [cx, 0, 1.0], 52, { lia: .5, net: 0, nghieng: .09 * p * sin(S.t * 3) }); return; }
            const t = S.s.t, w = out(t / .9); tot(cx, { st: "loang", te: 0, a: -PH + 6 * (1 - w), lac: .5 * sin(t * 12) * (1 - w) }); meoO(lerp(o[0], -2.8, w), lerp(o[1], -.4, w), 0, PH, { p: S.TU.quy }); if (qua(.1)) tieng("choang", .9, 1.1); for (let i = 0; i < 3; i++) { const g = S.t * 5 + i * TAU / 3; glow(cx + sin(g) * 1.6, cos(g) * 1.6, 3.6, .7, C.kim, .8); } may("b2", [-4.4, -7, 3.2], [cx, 0, 1.6], 54, { lia: .35, net: .06 });
          },
          // 3. kick the carrying pole, the palanquin flies off their shoulders
          () => {
            const bx = 2.4;
            if (S.s.cho) { tot(bx, { st: "loang", te: 0, lac: .4 * sin(S.t * 6) }); meoO(-1.4, -.2, 0, PH, { p: S.TU.thu(1.4 * S.s.q) }); chuanBi(); may("c", [-3.6 + .5 * S.s.q, -3.4, .4], [bx - .6, 0, 1.8], 62 - 8 * S.s.q, { lia: .4, net: .1, nghieng: .07 }); return; }
            if (S.s.hong) { truot(() => tot(bx, { st: "gam" }), -6); return; }
            const t = S.s.t, u = vaoN(t / .14), w = out(doan(t, .14, 1.2)); meoO(lerp(-1.4, .5, u) - 1.6 * doan(t, .4, 1), -.2, 1.1 * sin(PI * doan(t, 0, 1)), PH, t < .7 ? { p: { ...S.TU.da, pitch: -.6 } } : { p: S.TU.dap });
            if (S.s.don === 2) { chot(1, -.4, 1.5, 1.2, NANG); tieng("trong", 1, .7); burst(1.4, 0, 1.6, 40, TRAI, { v: 11, s: .22, l: 1, g: -12 }); }
            tot(bx + 1.8 * w, { st: "choang", te: ease(doan(t, .2, .9)), z: 2.6 * sin(PI * doan(t, .14, 1.2)), lac: -.6 * sin(PI * w) }); if (qua(1.2)) { bui(bx + 2, 0, 30); tieng("damda", .9, 1); CAM.sh = max(CAM.sh, .7); } may("c2", [-3.2, -6.2, .7], [bx + w, 0, 1.4 + 2 * sin(PI * w)], 62, { lia: .2, net: .04, nghieng: -.07 * (1 - w) });
          },
          // 4. catch the palanquin for a soft landing; the four roll laughing, Miss Sun lifts the curtain; the sound of wheels behind
          () => {
            const bx = 3;
            if (S.s.cho) { tot(bx, { st: "nghi", z: 4.2 + .2 * sin(S.t * 3), lac: .3 * sin(S.t * 2.4) }); meoO(lerp(-3.6, -2.6, S.s.q), -.2, 0, PH, { p: S.TU.thu(1.2 * S.s.q) }); chuanBi(); may("d", [-6.8 + S.s.q, -4.4, .5], [bx - .5, 0, 3.6], 62, { lia: .4, net: .1, nghieng: -.05 * S.s.q }); return; }
            if (S.s.hong) { truot(() => tot(bx, { st: "gam" }), -7); return; }
            const t = S.s.t;
            if (t < 2.2) { const z = 4.2 * (1 - ease(doan(t, .3, 1.4))); tot(bx, { st: t > 1.4 ? "yen" : "nghi", z, lac: .25 * sin(t * 7) * (1 - doan(t, .3, 2)) }); const x = lerp(-2.6, bx - .2, ease(doan(t, 0, .5))); meoO(x, -.2, 0, PH, { p: { ...S.TU.vung, pitch: -.35 * (1 - doan(t, 1.4, 2)), sq: t > 1.4 ? .8 : 1.1 } }); if (S.s.don === 2 && t < .6) cu(bx - .4, -.4, max(1, z), NANG, 1); if (qua(1.4)) { cuNang(bx, -.4, 1.2, NANG, .9); bui(bx, 0, 24); tieng("damda", .8, 1.2); } may("e", [-3.6, -6.8, 1.2], [bx - .4, 0, 1.4 + z * .6], 58, { lia: .2, net: .05 }); return; }
            const v = t - 2.2, ven = .9 * ease(doan(v, 1.8, 2.6)), te = ease(doan(v, 0, .8)); tot(bx, { st: "yen", te, ven, lac: 0 }); if (qua(2.35)) tieng("choang", .5, 1.5); for (const e of [2.6, 3.1, 3.5]) if (qua(e)) { tieng("dap", .35, 1.5); bui(bx + rnd(2), rnd(2), 6); }
            const di = ease(doan(v, .6, 1.8)), quay = ease(doan(v, 5.4, 6.4)); meoO(lerp(bx - .2, -.8, di), lerp(-.2, -1.6, di), 0, lerp(PH, -PH + .1, quay), di > 0 && di < 1 ? { st: "di", spd: 3 } : { p: { ...S.TU.quy, eye: 1, nod: quay ? -.05 : -.2 } });
            if (ven > .3) { glow(bx - .2, -.4, 2.2, 1.4 + 1.4 * ven, NANG, .5); if (random() < .2) hat(bx + rnd(.8), rnd(.8), 2.4 + rnd(.5), rnd(.3), rnd(.3), .6, NANG, .14, 1.4, 0); }
            if (qua(4.1)) tieng("hien", .5, 1.3); if (v > 5.6) for (const e of [7.8, 8.2, 8.55, 8.85]) if (qua(e)) tieng("damda", .25 + .1 * (e - 7.8), .6);
            if (v < 1.7) may("f", [-3.0, -7.4, 1.6], [bx - .2, 0, 1.0], 54, { lia: .35, net: .1 }); else if (v < 5.4) may("g", [bx - 4.4 + .12 * v, -3.4, 1.9], [bx, 0, 2.2], 46, { net: .4 }); else xoayM("h", [-.4, -1.2, 1.2], 1.15 + .08 * (v - 5.4), 6.6, 1.6, 52, { lia: 1, net: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ The Driverless Cart
     downhill rush → flaming wheels → sun spokes → reversing → pursuit. Trick: turn to face it and let go of the stick; stand still and it brakes hard.
     Finisher: run until it catches up, turn, brace all four legs, touch your nose to the shaft; for the first time since that night the Horse stands still and looks at the bright line behind the cart. */
  R.them("coxe", {
    kt: { R: 1.9, H: 1.8, Z: 0, X: 2.9, M: 2.6, xa: 6.8, khi: 3.0, nz: 2.2, dan: "banh" },
    hoi: [
      { id: "coxe_lao", pha: 1, mau: .16, nhip: [BAT(1.8), J("ĐÁ CÀNG XE!", .5, .95, 2.0, [[.15, 2, 1], [.55, 2, 1], [1.05, 5, 2]], { hut: .2 })] },
      { id: "coxe_banh", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("HẤT CÁT!")] },
      { id: "coxe_nang", pha: 2, mau: .16, nhip: [NHAY(1.6), NHAY(.2), NHAY(.2), LIEN("ĐÁ LIÊN HOÀN!")] },
      { id: "coxe_lui", pha: 2, mau: .17, nhip: [GIU(1.6), L("NHẢY QUA SÓNG!", .3, .9, 1.2, { cham: [[.1, .6, .45]], hut: .1 }), LAO] },
      { id: "coxe_duoi", pha: 3, mau: .19, nhip: [L("QUAY ĐẦU!", 2.4, 1.0, 1.0, { hut: .2 }), R.nhip("hold", "K", "", .15, 0, 1.6, [[.4, 4, 2]], { hut: .2, tru: 17 }), J("ĐÁ TRẢ!", .5, .9, 2.4, [[.14, 3, 2], [.9, 4, 2]], { hut: .15 })] },
    ],
    ket: [DON("J", "PHI NỮA!", 2.4, 1.1, [[.1, 1, 1]]), CK("L", "QUAY ĐẦU!", .6, 1.0, 1.3, [], { cham: [[.05, .5, .5]] }), TICH(2.2, 1.2, [[.2, 2, 2]]), CK("J", "CHẠM CÀNG XE!", 1.4, 1.2, 9.6, [[.3, 2, 2]])],
    en: { "ĐÁ CÀNG XE!": "KICK THE SHAFTS!", "HẤT CÁT!": "FLING SAND!", "ĐÁ LIÊN HOÀN!": "TRIPLE KICK!", "NHẢY QUA SÓNG!": "LEAP THE WAVE!", "QUAY ĐẦU!": "TURN AROUND!", "ĐÁ TRẢ!": "KICK BACK!", "PHI NỮA!": "FASTER!", "CHẠM CÀNG XE!": "TOUCH THE SHAFT!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, giu, laoX, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const NANG = [1, .84, .42], LUA = [1, .50, .16], BUI = [.92, .80, .54];
      const xe = (x, o = {}) => bo(x, o);
      /** wheels sweep fire and dust while rolling */
      const lan = (x, y = 0, k = 1) => { for (let i = 0; i < 3; i++) hat(x + rnd(1), y + (i % 2 ? 1.3 : -1.3), .15, rnd(2), rnd(1), 2.2 * random() * k, i ? BUI : NANG, .34, .5, -5); };
      /** scrolling ground: horse and cart stay in frame while the meadow runs back */
      const troi = k => { for (let i = 0; i < 4; i++) hat(rnd(10) + 3, rnd(7), .1 + random(), -18 * k, 0, .3, i % 2 ? BUI : [.86, .84, .42], .16, .5, -2); };
      /** sun spoke: a bright line from the sun in the cart sweeps down to the ground, across the field at x */
      const nan = (bx, x, k) => { beam(x, -6.5, .08, x, 6.5, .08, .04 + .16 * k, NANG); beam(bx, 0, 2.5, x, 0, .1, .02 + .06 * k, NANG); if (random() < k) hat(x, rnd(6), .1, 0, 0, 3 + 2 * random(), NANG, .2, .4, 0); };

      const banh = { dau: (x, u) => { xe(x, { st: "banh", loai: "dan", k: u }); glow(x - 1, 0, 2.4, 1 + 3 * u, LUA, .6); }, nem: x => xe(x, { st: "banh", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("phunlua", .5, 1.6); } };

      return {
        ra: w => { const u = ease(w / 1.7), x = lerp(13, 4.8, u); S.m.dung = 0; xe(x, { st: w > 1.7 ? "gam" : "duoi", loai: u < 1 ? "vong" : "", k: 1, fired: true }); if (u < 1) lan(x, 0, 1); for (const e of [2.3, 2.75, 3.15, 3.5]) if (qua(e)) tieng("damda", .4 + .1 * (e - 2.3), .6); if (qua(3.75)) { keu(); quad(1, x, 0, 2.4, .5, 12, .6, NANG, .8); CAM.sh = max(CAM.sh, .4); } },

        hoi: {
          coxe_lao: [
            ne("len", { nz: 3.2,
              may: u => may("l0", [-8.8, -2.6 - u, .5], [5, 0, 2.2], 64, { net: .1, nghieng: .09 }),
              dan: u => { S.m.dung = 0; xe(lerp(8, 7, u), { st: "lao", loai: "lao", k: u }); if (u > .4) lan(7.6, 0, .6); if (qua(.1)) { ke("bao", { loai: "lao" }); tieng("damda", .8, .5); } },
              toi: q => { const x = lerp(7, -2, q ** 1.5); xe(x, { st: "lao", loai: "lao", k: 1, fired: true }); lan(x); vet(1, x, 0, 2.4, 1.4, NANG); CAM.sh = max(CAM.sh, .3 * q); },
              qua: T => { xe(-2 - 17 * T, { st: "lao", loai: "lao", k: 1, fired: true }); lan(-2 - 17 * T); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", 1, .6); } } }),
            /* land on the two empty shafts: kick each shaft, then kick the sun frame */
            () => {
              const bx = 3.6, boss = o => xe(bx, { st: "met", ...o });
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .5) : 1; boss(); meoO(lerp(-4, -.4, u), -.6, 2.2 * sin(PI * u), PH, u < 1 ? { p: S.TU.bay } : { p: S.TU.thu(S.s.q) }); chuanBi(); may("l1", [-3.6 + .4 * S.s.q, -4.6, 2.6], [bx - 1, 0, 1.4], 58, { lia: .35, net: .08, nghieng: -.05 }); return; }
              if (S.s.hong) { boss({ st: "gam" }); vang(-6.6, -1); ngaM(-6.6, -1); return; }
              const t = S.s.t; if (t < 1.05) { const i = t < .4 ? 0 : 1, c = i ? 1 : -1; boss({ a: -PH + .14 * c * sin(t * 20) }); meoO(.1 + .5 * i, c * .7, .4 + .7 * abs(sin(t * 7)), PH, { p: { ...S.TU.da, roll: .5 * c, pitch: .3 } }); if (S.s.don === 1) { cu(1.2, c * .7, 1.0, C.kim, 1); tieng("trungnang", .7, 1 + .3 * i); } may("l2", [-1.8, c * -4.4 - 1, 3.2], [1.4, 0, 1.0], 54, { lia: .16, net: .08, nghieng: .09 * c }); return; }
              if (S.s.don === 2) { cuNang(1.8, -.5, 2.2, NANG, 1.3); quad(3, bx, 0, 2.4, 1, 12, .7, NANG, 1); tieng("songda", .9, 1.1); }
              const w = out((t - 1.05) / .8); xe(bx + 2.6 * w, { st: "choang", a: -PH + .5 * sin(PI * w) }); if (w < .9) lan(bx + 2.6 * w); meoO(lerp(.8, -2.6, w), -.4, 1.8 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay, spin: -TAU * ease(w) } : { p: S.TU.dap }); may("l3", [-5.4, -6.4, 1.0], [2.4, 0, 1.8], 60, { lia: .2, net: .04 });
            },
          ],

          coxe_banh: [tra(0, banh), tra(1, banh), tra(2, banh), chuong({ cho: x => xe(x, { st: "loang" }), no: H => burst(H[0], H[1], H[2], 60, LUA, { v: 10, s: .3, l: 1, g: -4 }) })],

          coxe_nang: [
            ...[0, 1, 2].map(i => () => {
              const bx = 5.2, boss = () => xe(bx, { st: "nang", loai: "net", k: 1, fired: !S.s.cho }), x0 = -5.2 + 1.7 * i, cam = [[-9.6, -7.4, 3.4], [-2.6, -8.6, 1.0], [-7.2, -1.6, 5.2]][i];
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / max(.2, S.s.nh.vao - .2)) : 1; S.m.dung = 0; boss(); chay(x0, 0, PH, .5 + .3 * i); nan(bx, lerp(2.4, x0 + 2.2, S.s.q), .35 * u + .5 * S.s.q); if (!i && S.s.dan) { nan(bx, lerp(bx, 0, u), .4); if (qua(.15)) { ke("bao", { loai: "net" }); tieng("tuongtia", .7, 1.1); } } may("n" + i, cam, [0, 0, 1.0], 58 - 3 * i, { lia: i ? .3 : 0, net: .06, nghieng: (i - 1) * .06 }); return; }
              if (S.s.hong) { boss(); nan(bx, x0, 1); if (qua(.1)) cot(x0, 0, 1.4, 6, .9); vang(x0 - 4, 0); ngaM(x0 - 4, 0); return; }
              boss(); const w = clamp(S.s.t / .9); nan(bx, lerp(x0 + 2.2, x0 - 5, w), 1 - w * .6); if (qua(0)) { tieng("nhay", .8, 1 + .15 * i); tieng("ne", .8, 1.2 + .15 * i); } meoO(x0 + 1.7 * w, 0, (1.9 + .5 * i) * sin(PI * w), PH, w < 1 ? { p: { ...S.TU.bay, pitch: .7 }, spin: i === 2 ? TAU * ease(w) : 0 } : { p: S.TU.dap }); vet(0, S.m.x, 0, S.m.z + .8, .4, mauKhi()); may("n" + i, cam, [0, 0, 1.0 + .5 * S.m.z], 58 - 3 * i, { lia: .2, net: .06, nghieng: (i - 1) * .06 });
            }),
            lien({ cho: () => xe(3.9, { st: "met" }) }),
          ],

          coxe_lui: [
            giu({ mx: -2.6, tx: .6, Rm: 9.4, boss: u => { S.m.dung = 0; const x = lerp(3.6, 6.4, ease(u)); xe(x, { st: "lui", loai: "song", k: u }); if (u < .9) lan(x, 0, .8); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("damda", .8, .45); } if (u > .5) song(x, 0, lerp(.5, 4, (u - .5) * 2)); },
              ep: q => { xe(6.4 + .2 * q, { st: "lui", loai: "song", k: 1, fired: true }); for (let i = 0; i < 3; i++) song(6.4, 0, 1.5 + ((S.t * 6 + i * 2.6) % 7.8)); for (let i = 0; i < 4; i++) hat(-5 + rnd(2), rnd(4), .2 + 2.4 * random(), 14, 0, .2, i % 2 ? BUI : NANG, .16, .6, 0); },
              vo: u => { xe(6.4, { st: "lui", loai: "song", k: 1, fired: true }); if (qua(.12)) { burst(-2.4, 0, 1.2, 70, NANG, { v: 13, s: .28, l: 1, g: 0 }); tieng("tuongtia", .8, .8); } } }),
            ne("nhay", { toi: q => { xe(6.4, { st: "lui", loai: "song", k: 1, fired: true }); song(6.4, 0, lerp(2, 10.4, q)); quad(1, 6.4, 0, .15, 2 * lerp(2, 10.4, q), 2 * lerp(2, 10.4, q) + .4, .05, NANG, .7, true); }, qua: T => { xe(6.4, { st: "met" }); song(6.4, 0, 10.4 + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("songda", .7, 1.3); } } }),
            laoX({ no: () => burst(S.XT, 0, 2, 80, NANG, { v: 14, s: .3, l: 1.2, g: -3 }) }),
          ],

          coxe_duoi: [
            /* run ahead, the cart rolling close behind: turn at the right moment */
            () => {
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1, x = lerp(-10, -4.2, u) + .8 * S.s.q; S.m.dung = 0; xe(x, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); lan(x); chay(lerp(-1, 2.6, u), 0, PH, 1.5); troi(1); if (S.s.dan && qua(.2)) { ke("bao", { loai: "vong" }); keu(); tieng("damda", .9, .6); } may("d0", [8.6 - 1.6 * S.s.q, -3.4, 1.5], [-1, 0, 2.0], 56, { lia: .25, net: .03, nghieng: .06 * sin(S.t * 4) }); vach(.4, 1); return; }
              if (S.s.hong) { xe(-3.4 + 8 * min(1, S.s.t), { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); vang(8, -3, [2.6, 0, 0]); ngaM(8, -3); return; }
              const w = out(S.s.t / .5); xe(lerp(-3.4, -2.6, w), { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); lan(-2.8); if (qua(0)) { tieng("truot", 1, .9); } meoO(2.6 + .8 * w, -.2, 0, lerp(PH, 3 * PH, ease(w)), { p: { ...S.TU.thu(1), roll: .5 * sin(PI * w), pitch: .2 } }); burst(2.8, 0, .2, 4, BUI, { v: 5, s: .4, l: .6 }); xoayM("d1", [1.4, 0, 1.4], -.2 + .6 * w, 7.4, 1.0, 58, { lia: .15, net: .08, nghieng: -.1 * sin(PI * w) });
            },
            /* hold K: let go of the stick and stand still in front of the oncoming cart */
            () => {
              const q = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, x = -2.6 + 2.6 * (S.s.dan ? ease(S.s.t / .6) : 1) * .5 + 1.2 * q;
              if (S.s.cho) { S.m.dung = q; xe(x, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); lan(x, 0, 1 - q); meoO(3.4, -.2, 0, -PH, { p: { ...S.TU.quy, puff: 1 + q, nod: -.1 * q } }); khi(3.4, -.2, -.1, 1.3 + q, mauKhi(), .3 + .6 * q); if (S.s.k.held) { hatNguoc(3.4, -.2, 1, NANG, 2); CAM.sh = max(CAM.sh, .2 * q); } xoayM("d2", [1.8, 0, 1.6], .4 - .9 * q, 7.6 - 2.6 * q, 1.0 + .5 * q, 58 - 8 * q, { lia: .5, net: 0, nghieng: .04 * sin(S.t * 20) * (1 - q) }); return; }
              S.m.dung = 0;
              if (S.s.hong) { xe(-1.4 + 9 * min(1, S.s.t), { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); vang(8.4, -2, [3.4, 0, 0]); ngaM(8.4, -2); return; }
              const w = out(S.s.t / .4); xe(x + (.6 - x) * w, { st: "met", a: PH }); meoO(3.4, -.2, 0, -PH, { p: { ...S.TU.quy, eye: 1 } }); if (S.s.don === 2) { quad(1, 2.6, 0, .15, .5, 12, .8, NANG, .9, true); cuNang(2.8, -.4, 1.6, NANG, .8); tieng("songda", 1, .8); } if (S.s.t < .8) burst(rnd(1.5), rnd(1.5), .2, 4, BUI, { v: 6, s: .5, l: .7 }); xoayM("d2", [1.8, 0, 1.6], -.5, 5.0, 1.5, 50, { lia: .2, net: .1 });
            },
            /* the cart has stalled: one kick back into the shaft, then a second blow */
            () => {
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .4) : 1; xe(.6, { st: "met", a: PH }); meoO(lerp(3.4, 5, u), -.2, 0, -PH, { p: S.TU.thu(1.3 * S.s.q) }); chuanBi(); may("d3", [8.4 - .6 * S.s.q, -4.6, .7], [1.6, 0, 1.6], 60 - 6 * S.s.q, { lia: .4, net: .1 }); return; }
              if (S.s.hong) { xe(.6, { st: "gam", a: PH }); vang(9, -2); ngaM(9, -2); return; }
              const t = S.s.t; if (t < .9) { const u = vaoN(t / .14); xe(.6 - 1.2 * out(doan(t, .14, .9)), { st: "choang", a: PH }); meoO(lerp(5, 3.2, u) + 1.4 * doan(t, .3, .9), -.2, 1.4 * sin(PI * doan(t, 0, .9)), -PH, { p: { ...S.TU.da, pitch: -.5 } }); if (S.s.don === 2) { cuNang(2.6, -.5, 1.4, mauKhi(), 1); tieng("trungnang", .9, 1); } may("d4", [5.4, -5.2, 1.4], [1.4, 0, 1.6], 58, { lia: .15, net: .08, nghieng: .07 }); return; }
              const w = out((t - .9) / 1.2), v = vaoN((t - .7) / .2); if (S.s.don === 2) { chot(.8, -.5, 2.2, 1.5, NANG); tieng("songda", 1, 1); } xe(-.6 - 3 * w, { st: "choang", a: PH + .7 * sin(PI * w) }); if (w < .9) lan(-.6 - 3 * w); meoO(lerp(4.6, 1.6, v) + 2.4 * w, -.2, 3.0 * sin(PI * doan(t, .7, 1.8)), -PH, t < 1.8 ? { p: S.TU.vung } : { p: S.TU.dap }); may("d5", [6.8, -7.4, 1.4], [0, 0, 1.8], 62, { lia: .25, net: .05, nghieng: -.05 * (1 - w) });
            },
          ],
        },

        ket: [
          // 1. gallop flat out, the cart pursues at exactly that speed
          () => {
            const p = S.s.dan ? .2 : S.s.cho ? S.s.k.pos : S.s.hong ? 0 : 1, a = .32 * sin(S.t * .7), hx = 3, cx = hx - lerp(8, 5.4, p) - .5 * sin(S.t * 3);
            S.m.dung = 0; const boss = () => xe(cx, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH });
            if (S.s.hong) { truot(boss, 8, -3); return; }
            boss(); lan(cx, 0, 1); troi(.6 + p); meoO(hx + 1.2 * p, a, 0, PH, { st: "di", spd: 9 + 8 * p }); vet(0, S.m.x, S.m.y, .9, .3 + .8 * p, mauKhi()); khi(S.m.x, S.m.y, -.1, 1.2 + p, mauKhi(), p * .7); vach(.4 + .5 * p, 1);
            if (S.s.dan) { if (qua(.3)) { keu(); tieng("damda", 1, .5); } may("a", [11 - 1.5 * S.s.t, -2.4, .8], [-2, 0, 2.2], 54, { net: .05 }); return; }
            xoayM("a2", [hx - 2.6, 0, 1.7], 1.25 - 1.5 * p, 10.5 - 2 * p, 2.6 - 1.4 * p, 56 + 8 * p, { lia: .5, net: 0, nghieng: .07 * p }); if (random() < p * .5) tieng("damda", .15, 1.6);
          },
          // 2. turn around: skid in an arc, hooves plowing the ground
          () => {
            const boss = (x) => xe(x, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH });
            if (S.s.cho) { S.m.dung = 0; const u = S.s.dan ? S.s.t / S.s.nh.vao : 1; boss(-1.4 - 1.2 * (1 - u) + .8 * S.s.q); lan(-1.4); troi(1); meoO(4.2, 0, 0, PH, { st: "di", spd: 14 }); may("b", [4.2 + 3.4 - .8 * S.s.q, -3.2, .8 + .4 * S.s.q], [1.6, 0, 1.8], 54 - 6 * S.s.q, { lia: .4, net: .1, nghieng: .08 * S.s.q }); return; }
            if (S.s.hong) { truot(() => boss(1.5), 9, -2); return; }
            const t = S.s.t, w = out(t / .9), a = lerp(PH, 3 * PH, ease(w)); boss(lerp(-.6, -3.6, w)); if (w < .9) lan(-2); meoO(4.2 + 2.6 * sin(PI * .5 * w), -1.4 * sin(PI * w), 0, a, { p: { ...S.TU.thu(1), roll: .7 * sin(PI * w), pitch: .1 } }); if (qua(0)) { tieng("truot", 1, .7); } if (w < .95) { burst(S.m.x, S.m.y, .15, 6, BUI, { v: 6, up: 1.4, s: .45, l: .8, g: -6 }); beam(4.2, 0, .1, S.m.x, S.m.y, .1, .12, NANG); } xoayM("b2", [2.4, 0, 1.3], -1.0 + 1.5 * ease(w), 8.0, .7 + .6 * w, 58, { lia: .2, net: .04, nghieng: -.12 * sin(PI * w) });
          },
          // 3. let go of the stick, brace all four legs: the cart plows the ground to a hard stop
          () => {
            const q = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1, x = lerp(-6.5, -4.4, u) + 3.6 * q;
            if (S.s.cho) { S.m.dung = q; const boss = () => xe(x, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }); boss(); lan(x, 0, 1 - q * .7); meoO(3.6, 0, 0, -PH, { p: { ...S.TU.quy, puff: 1 + .6 * q, nod: -.25 * q, sq: .9 } }); khi(3.6, 0, -.1, 1.2 + 1.6 * q, NANG, .2 + .7 * q); if (S.s.k.held) { hatNguoc(3.6, 0, 1, NANG, 3); CAM.sh = max(CAM.sh, .25 * q); } may("c", [8.6 - 2.6 * q, -1.8 - .6 * q, 1.5 - .4 * q], [-1.5 + 2 * q, 0, 2.0], 52 - 12 * q, { lia: .6, net: 0, nghieng: .05 * sin(S.t * 25) * q }); return; }
            S.m.dung = 0;
            if (S.s.hong) { truot(() => xe(-2, { st: "duoi", loai: "vong", k: 1, fired: true, a: PH }), 9, -2); return; }
            const t = S.s.t, w = out(t / .7); xe(lerp(-.8, 0, w), { st: "met", a: PH, z: .25 * sin(PI * min(1, w * 1.4)) }); meoO(3.6, 0, 0, -PH, { p: { ...S.TU.quy, eye: 1, nod: -.05 } });
            if (qua(0)) { tieng("truot", 1, .5); tieng("songda", 1, .7); CAM.sh = max(CAM.sh, 1); quad(1, 1.6, 0, .15, .5, 14, 1, NANG, .9, true); }
            if (t < .7) { burst(rnd(1), 1.4, .2, 5, BUI, { v: 7, s: .55, l: .9 }); burst(rnd(1), -1.4, .2, 5, BUI, { v: 7, s: .55, l: .9 }); }
            if (S.s.don === 2) burst(2.6, 0, 1.4, 40, NANG, { v: 6, s: .2, l: 1, g: -2 });
            may("c2", [4.4, -5.6, 1.4], [1.6, 0, 1.4], 48, { lia: .5, net: .15 });
          },
          // 4. touch nose to shaft; the cart lowers its shafts, both stand still; the Horse gazes at the bright line behind the cart a long while before turning back
          () => {
            S.m.dung = 0;
            if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1; xe(0, { st: "yen", a: PH }); meoO(3.6 - .25 * S.s.q * u, 0, 0, -PH, { p: { ...S.TU.quy, eye: 1, nod: .25 * S.s.q } }); glow(3.0, 0, 1.2, .4 + S.s.q, NANG, .5); may("d", [3.2 - .3 * S.s.q, -3.6 + .8 * S.s.q, 1.3], [2.8, 0, 1.2], 44 - 8 * S.s.q, { lia: .7, net: .4 }); return; }
            if (S.s.hong) { truot(() => xe(0, { st: "gam", a: PH }), 8, -2); return; }
            const t = S.s.t;
            const nghi = ease(doan(t, .6, 2.0)); xe(0, { st: t < 2.2 ? "met" : "yen", a: PH });
            if (S.s.don === 2) { sao(); tieng("hoanhao", 1, .6); quad(2, 3.0, -.2, 1.2, .2, 5, .5, C.trang, 1); quad(1, 3.0, 0, .15, .4, 9, 1.4, NANG, .7, true); }
            if (qua(2.4)) tieng("nosen", .7, .7); if (random() < .5 && t < 5) hat(rnd(3), rnd(3), .2 + 3 * random(), 0, 0, -.5, NANG, .12, 2, 0, 0);
            const di = ease(doan(t, 3.6, 5.6)), ngo = ease(doan(t, 5.6, 6.2)), ve = ease(doan(t, 8.2, 9.0));
            const px = lerp(3.3, -1.0, di), py = -2.9 * sin(PI * di) * (1 - di) - 3.2 * di * (1 - .25 * di) ;
            const xx = lerp(px, -3.4, ease(doan(t, 4.6, 5.8))), y = lerp(py, 1.6, ease(doan(t, 4.8, 5.8)));
            meoO(xx, y, 0, lerp(lerp(-PH, ang(-1.2, 1.7), ngo), ang(3, -2), ve), t > 3.6 && t < 5.8 ? { st: "di", spd: 2.2 } : { p: { ...S.TU.quy, eye: 1, nod: -.1 - .15 * ngo + .2 * ve } });
            const k = ease(doan(t, 3.0, 4.6)); beam(-4.6, 3.4, 0, -4.6, 3.4, 8, .02 + .09 * k, [1, .96, .82]); glow(-4.6, 3.3, 1.8, 4 * k + .2, [1, .94, .74], .5); if (k > .3 && random() < .5) hat(-4.6 + rnd(.3), 3.3, 3 * random(), rnd(.4), -1, .2, [1, .95, .75], .12, 1.4, 0, 0);
            if (qua(6.4)) tieng("hoanhao", .3, .4); if (qua(9.1)) tieng("hien", .4, .6);
            if (t < 2.4) may("e", [5.6 - .3 * t, -4.4, 1.2 + .2 * nghi], [2.0, 0, 1.4], 46, { net: .45 }); else if (t < 4.8) may("f", [7.4, -7.8, 2.2], [0, 0, 1.5], 50, { lia: 1.1, net: .2 }); else may("g", [-.4 - .25 * (t - 4.8), -3.6, 1.7], [-4.2, 2.4, 1.6], 46 - 1.2 * min(3, t - 4.8), { lia: 1.2, net: .35 });
          },
        ],
      };
      /** flash where the nose touches the shaft */
      function sao() { quad(2, 3.0, -.3, 1.25, .2, 2.6, .35, C.trang, 1, false, 1.2); }
    },
  });
})(typeof self !== "undefined" ? self : this);
