/* Cinematic script for the Mùi (Goat) chapter, where you play the goat. How to write: kichban/README.md.
   The player leads one goat; the other is at S.m.dg (mui3d.js draws it): in the script, place it with ban(); st "huc" means charging, "dung" means standing. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, NE, NHAY, BAT, LIEN, HAT, TRA, GAT, GIU, CHUONG, LAO, NEN, CK, TICH, DON, mua } = R;

  /* ============================================================ Lady Bân's Loom
     shuttle throw → beater slam → needle rain → cold wind → binding thread. Trick: run circles around the loom, the other goat circles too, and the threads tangle.
     Finisher: jump the thread, run circles to wrap the loom, both pull it taut, butt from both sides; she sits untangling the thread and brushing the goats' coats. */
  R.them("khungcui", {
    kt: { R: 1.7, H: 1.5, Z: 0, X: 2.7, M: 2.3, xa: 5.8, khi: 2.8, nz: 1.9, dan: "thoi" },
    hoi: [
      { id: "khungcui_thoi", pha: 1, mau: .16, nhip: [TRA(1.5), TRA(.1), K("GỌI CON KIA!", .3, .95, 2.2, [[.55, 2, 1], [1.1, 5, 2]], { hut: .2 })] },
      { id: "khungcui_phach", pha: 1, mau: .17, nhip: [NE(1.7, "NHẢY VÁCH!"), NE(.25, "NHẢY NỮA!"), LIEN("HÚC TỚI!")] },
      { id: "khungcui_kim", pha: 2, mau: .17, nhip: [L("NHẢY VÁCH!", 1.6, 1.0, 1.0, { cham: [[.1, .5, .5]], hut: .12 }), L("NHẢY NỮA!", .12, .85, 1.0, { hut: .12 }), K("GỌI DÊ!", .3, .9, 2.0, [[.5, 5, 2]], { hut: .2 })] },
      { id: "khungcui_ret", pha: 2, mau: .16, nhip: [GIU(1.7), J("HÚC KẸP!", .4, .95, 2.2, [[.2, 2, 1], [.7, 5, 2]], { cham: [[0, .18, .5]], hut: .2 })] },
      { id: "khungcui_chi", pha: 3, mau: .19, nhip: [J("CHẠY VÒNG!", 2.1, 1.0, 1.9, [[.3, 1, 0], [.8, 1, 0], [1.3, 2, 1]], { hut: .2 }), K("HÚC CHO RỐI!", .4, .95, 2.8, [[.3, 2, 1], [.75, 6, 2]], { cham: [[0, .25, .5]], hut: .2 })] },
    ],
    ket: [CK("L", "NHẢY QUA CHỈ!", 2.4, 1.0, 1.3, [], { cham: [[.1, .5, .5]] }), DON("J", "QUẤN KHUNG!", .9, 1.1, [[.1, 1, 1]]), TICH(1.2, 1.0, [[.15, 1, 1]]), CK("K", "HÚC HAI ĐẦU!", .7, 1.0, 9.6, [[.34, 3, 2], [1.3, 2, 2]], { cham: [[0, .3, .5]] })],
    en: { "GỌI CON KIA!": "CALL THE TWIN!", "NHẢY VÁCH!": "CLIFF HOP!", "NHẢY NỮA!": "HOP AGAIN!", "HÚC TỚI!": "CHARGE IN!", "GỌI DÊ!": "CALL THE GOAT!", "HÚC KẸP!": "PINCER BUTT!", "CHẠY VÒNG!": "RUN RINGS!", "HÚC CHO RỐI!": "BUTT THEM INTO KNOTS!", "NHẢY QUA CHỈ!": "LEAP THE THREAD!", "QUẤN KHUNG!": "WIND UP THE LOOM!", "HÚC HAI ĐẦU!": "BUTT FROM BOTH ENDS!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, giu, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot, hoaMua,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const CHI = [.62, .82, 1], MAY = [1, .92, .84], LONG = [.97, .94, .87], DEN = [.24, .22, .28];
      /** place the other goat */
      const ban = (x, y, z = 0, a = -PH, st = "dung") => { const d = S.m.dg; if (d) Object.assign(d, { x, y, z, a, st }); };
      /** loom; chi: { w: how far the thread reaches 0..1, g: angle wound so far }, roi: tangled thread clump 0..1. k2: where the other one stands; if omitted it stands behind the loom (sandwiching) */
      const cui = (x, o = {}, k2) => { bo(x, { ...o, b: { chi: o.chi || null, roi: o.roi || 0 } }); if (k2 === undefined) ban(x + 3.6, 1.2, 0, -PH); else if (k2) ban(...k2); };
      const ret = k => { for (let i = 0; i < 5; i++) hat(3 + rnd(3), rnd(5), .3 + 2.6 * random(), -17 * k, rnd(1), .2, i % 2 ? C.trang : CHI, .15, .55, 0, 0); };
      const kim = (i, x, y, w) => S.A.h.push({ id: 80 + i, k: "tron", src: "kim", x, y, r: 1.4, t: w, T: 1, no: false });
      const noKim = (x, y) => { quad(1, x, y, .15, .3, 3, .3, CHI, .8, true); burst(x, y, .3, 14, CHI, { v: 7, up: 1.6, s: .16, l: .5, g: -9 }); tieng("cao1", .5, 1.7); };

      const thoi = { dau: (x, u) => { cui(x, { st: "thoi", loai: "dan", k: u }); glow(x - 1.6, -1, 1.8, .6 + 1.8 * u, CHI, .7); }, nem: x => cui(x, { st: "thoi", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .7, 1.8); } };

      const phach = (lan) => ne(lan ? "lui" : "ngang", {
        xa: lan ? 2.4 : 2.6,
        may: u => may("p" + lan, lan ? [-8.2, 1.6, 1.0] : [-3.8 - u, -8.0, 4.6 - u], [1.6, 0, 1.6], lan ? 58 : 54, { net: .06, nghieng: lan ? .08 : -.06 }),
        dan: u => { cui(3.6, { st: "phach", loai: "quat", k: u }); if (qua(.15)) { ke("bao", { loai: "quat" }); tieng("damda", .6, 1.6); } },
        toi: q => { const x = lerp(3.6, -.6, q ** 1.4); cui(x, { st: "phach", loai: "quat", k: 1, fired: q > .5, z: (lan ? 1.6 : 1) * sin(PI * min(1, q * 1.15)) }); },
        qua: T => { cui(-.6 - 2 * T, { st: "phach", loai: "quat", k: 1, fired: true }); if (qua(0)) { ke("ra", { loai: "quat", s: lan ? -1 : 1, r: 6 }); tieng("songda", .9, lan ? 1.1 : .9); splash(-1.6, 0, 2.2); CAM.sh = max(CAM.sh, .7); } },
      });

      return {
        ra: w => { const u = vaoN(w / .9), z = 9 * (1 - u); cui(4.6, { st: w > 1.4 ? "thoi" : "nghi", loai: w > 1.4 ? "dan" : "", k: clamp((w - 1.4) / .5), z }, [9, 3, 0, -PH]); if (random() < .7) hat(4.6 + rnd(2), rnd(2), z + 3 * random(), rnd(.5), rnd(.5), -.8, CHI, .14, 1.4, 0, 0); if (w > 1) ret(.4); if (qua(3.0)) { ke("nen"); tieng("damda", 1, 1.1); } for (const e of [3.35, 3.55, 3.75, 3.95]) if (qua(e)) tieng("dap", .5, 1.8); },

        hoi: {
          khungcui_thoi: [
            tra(0, thoi), tra(1, thoi),
            /* the other goat catches the shuttle from the far end: the two butt it back and forth across the loom */
            () => {
              const bx = 3.4, k = [bx + 4.4, 0, 0, -PH];
              if (S.s.cho) { const q = S.s.q; cui(bx, { st: "thoi", loai: "dan", k: 1, fired: true }, k); meoO(-4, -.4, 0, PH, { p: S.TU.thu(1.2 * q) }); const x = lerp(1.4, -2.4, q), z = 1.4 + 2.4 * sin(PI * q); dan(x, -2.2 * sin(PI * q), z, -PH, false, 1.6); beam(bx - 1.6, 0, 1.4, x, -2.2 * sin(PI * q), z, .03, CHI); chuanBi(); may("t", [-2.6, -9.4 + 1.4 * q, 3.2], [1.6, 0, 1.6], 54, { lia: .4, net: .08 }); return; }
              if (S.s.hong) { cui(bx, { st: "gam" }, k); vang(-7.6, -.4); ngaM(-7.6, -.4); return; }
              const t = S.s.t;
              if (t < .55) { cui(bx, { st: "thoi", loai: "dan", k: 1 }, [k[0], 0, 1.4 * sin(PI * t / .55), -PH, "huc"]); meoO(-3.6, -.4, 0, PH, { p: S.TU.dam }); const u = t / .55, x = lerp(-2.4, bx + 3.4, u), y = -3 * sin(PI * u), z = 1.4 + 2 * sin(PI * u); dan(x, y, z, PH, true, 1.8); vet(1, x, y, z, .5, CHI); may("t", [-2.6, -9.4, 3.2], [1.8, 0, 1.6], 56, { lia: .2, net: .05 }); return; }
              if (t < 1.1) { if (S.s.don === 1) { cu(bx + 3, 0, 1.6, CHI, 1.1); tieng("trungnang", .7, 1.5); } const u = doan(t, .55, 1.1), x = lerp(bx + 3.4, bx + .6, u); cui(bx, { st: "loang" }, [k[0] - .6 * sin(PI * u), 0, 0, -PH, "huc"]); meoO(lerp(-3.6, -1.6, u), -.4, 0, PH, { st: "di", spd: 8 }); dan(x, 1.4 * (1 - u), lerp(1.4, 1.9, u), -PH, true, 1.8); may("t2", [bx + 7.4, -6.2, 2.4], [bx, 0, 1.5], 56, { lia: .15, net: .05, nghieng: -.06 }); return; }
              if (S.s.don === 2) { cuNang(bx - 1, -.6, 1.7, CHI, 1.3); quad(3, bx, 0, 1.8, 1, 10, .7, CHI, 1); burst(bx, 0, 1.6, 50, CHI, { v: 10, s: .2, l: .9, g: -6 }); tieng("ban", 1, .6); }
              const w = out((t - 1.1) / .7); cui(bx + .8 * sin(PI * w), { st: "choang", a: -PH + .35 * sin(t * 14) * (1 - w) }, [lerp(k[0], bx + 5, w), 1.4 * w, 0, -PH]); meoO(-1.6 - 1.8 * w, -.4, 0, PH, { p: S.TU.quy }); may("t3", [-6.4, -5.8, 1.4], [bx, 0, 1.6], 58, { lia: .3, net: .08 });
            },
          ],

          khungcui_phach: [phach(0), phach(1), lien({ cho: () => cui(3.7, { st: "met" }) })],

          khungcui_kim: [
            ...[0, 1].map(i => () => {
              const P = i ? [[-.9, .2], [.6, -1.6], [.4, 1.7]] : [[-3.6, 0], [-4.8, 1.7], [-4.9, -1.6]], x0 = i ? -1.2 : -3.8, x1 = i ? -3.4 : -1.2, boss = () => cui(4.6, { st: "kim", loai: "mua", k: 1, fired: !S.s.cho });
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1; boss(); P.forEach((p, j) => kim(j + 3 * i, ...p, clamp((i ? .45 : .15 + .5 * u) - .05 * j + .3 * S.s.q))); meoO(x0, 0, 0, PH, { p: S.TU.thu(1.2 * S.s.q) }); if (!i && S.s.dan && qua(.15)) { ke("bao", { loai: "mua" }); tieng("tuongtia", .6, 1.6); } may("k" + i, i ? [x0 - 1, -4.6, 6.4] : [x0 - 5.4, -3.4, .5], [i ? x0 : x0 + 3, 0, i ? .6 : 3.4 - S.s.q], i ? 56 : 64, { lia: i ? .25 : 0, net: .06, nghieng: i ? -.07 : .06 }); return; }
              if (S.s.hong) { boss(); if (qua(.1)) P.forEach(p => noKim(...p)); vang(x0 - 4, 0); ngaM(x0 - 4, 0); return; }
              boss(); const t = S.s.t, w = clamp(t / .7); P.forEach((p, j) => { if (t < .08 + .05 * j) kim(j + 3 * i, ...p, .95); else if (qua(.08 + .05 * j)) noKim(...p); }); if (qua(0)) tieng("nhay", .9, 1.2 + .2 * i); meoO(lerp(x0, x1, ease(w)), (i ? -1.2 : 1.2) * sin(PI * w), 2.8 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay, spin: (i ? -1 : 1) * TAU * ease(w) } : { p: S.TU.dap }); vet(0, S.m.x, S.m.y, S.m.z + .5, .4, mauKhi()); may("k" + i + "b", [x0 - 3.6, -6.4, 2.0], [(x0 + x1) / 2, 0, 1.4], 58, { lia: .2, net: .06 });
            }),
            chuong({ cho: x => cui(x, { st: "loang" }), no: H => burst(H[0], H[1], H[2], 50, CHI, { v: 9, s: .2, l: 1, g: -5 }) }),
          ],

          khungcui_ret: [
            giu({ mx: -2.2, tx: .8, Rm: 8.8, boss: u => { cui(4.2, { st: "ret", loai: "gio", k: min(1, u * 1.5), fired: u > .5 }, [lerp(8, 7.6, u), 1.2, 0, -PH]); if (qua(.2)) { ke("bao", { loai: "gio" }); tieng("ne", 1, .4); } if (u > .35) ret((u - .35) * 1.4); },
              ep: q => { cui(4.2, { st: "ret", loai: "gio", k: 1, fired: true }, [7.6, 1.2, 0, -PH]); ret(1.2 - .5 * q); for (let i = 0; i < 3; i++) hat(-2.2 + rnd(.6), rnd(.6), .2 + rnd(.1), -2, rnd(1), 1, C.trang, .22, .5, -2); glow(-2.2, 0, 1, 1.4 + 1.6 * q, [1, .86, .6], .4 * q); },
              vo: u => { cui(4.2, { st: "loang" }, [7.6 - 1.2 * u, 1.2 * (1 - u), 0, -PH, "huc"]); if (qua(.12)) { burst(-2, 0, 1, 70, CHI, { v: 12, s: .24, l: 1, g: -1 }); tieng("cao2", .9, 1.4); } } }),
            /* both butt the loom from two sides */
            () => {
              const bx = 3;
              if (S.s.cho) { const q = S.s.q; cui(bx, { st: "met" }, [bx + 6 + .5 * q, 0, 0, -PH]); meoO(bx - 6 - .5 * q, 0, 0, PH, { p: { ...S.TU.thu(1.3 * q), nod: .35 } }); chuanBi(); khi(bx + 6 + .5 * q, 0, -.1, 1.4 + .5 * q, CHI, .2 + .5 * q); may("r", [bx, -13.5 + 2.5 * q, 3.4 - 1.4 * q], [bx, 0, 1.4], 54, { lia: .4, net: .08 }); return; }
              if (S.s.hong) { cui(bx, { st: "gam" }, [bx + 6.5, 0, 0, -PH]); vang(-7, 0); ngaM(-7, 0); return; }
              const t = S.s.t, w = vaoN(t / .7); if (t < .7) { cui(bx, { st: t > .2 ? "loang" : "met" }, [lerp(bx + 6.5, bx + 2.3, t < .2 ? vaoN(t / .2) : 1), 0, 0, -PH, "huc"]); meoO(lerp(bx - 6.5, bx - 2.3, w), 0, .5 * sin(PI * w), PH, { p: { ...S.TU.dam, pitch: 1.1, nod: .6 } }); vet(0, S.m.x, 0, 1, .7, mauKhi()); if (S.s.don === 1) { cu(bx + 1.4, -.3, 1.5, CHI, 1); tieng("trungnang", .8, 1.3); } may("r", [bx - 3, -10, 1.6], [bx, 0, 1.4], 58, { lia: .2, net: .03 }); vach(.6, 1); return; }
              if (S.s.don === 2) { cuNang(bx, -.8, 1.7, MAY, 1.5); quad(3, bx, 0, 1.6, 1, 13, .8, MAY, 1); tieng("songda", 1, 1); burst(bx, 0, 1.6, 60, CHI, { v: 11, s: .24, l: 1, g: -6 }); }
              const v = out((t - .7) / .8); cui(bx, { st: "choang", z: 2.2 * sin(PI * v), a: -PH + .5 * sin(PI * v) }, [bx + 2.3 + 2 * v, 0, 1.2 * sin(PI * v), -PH]); meoO(bx - 2.3 - 2 * v, 0, 1.2 * sin(PI * v), PH, v < 1 ? { p: S.TU.bay } : { p: S.TU.dap }); may("r2", [bx - 1.6 * v, -9.6 - v, 1.0], [bx, 0, 1.8 + sin(PI * v)], 58, { lia: .15, net: .04, nghieng: .07 * (1 - v) });
            },
          ],

          khungcui_chi: [
            /* thread ties the two goats' legs: run circles around the loom, the other follows on the opposite side */
            () => {
              const cx = .6, P = (a, r) => [cx + sin(a) * r, -cos(a) * r], h = a => ang(cos(a), sin(a)), bx = () => ({ st: "chi", loai: "loc", k: 1, fired: true });
              const vong = (a, w, g, r = 5.6) => { const p = P(a, r), o = P(a + PI, r); cui(cx, { ...bx(), a: -PH + .4 * sin(a), chi: { w, g } }, [o[0], o[1], 0, h(a + PI), "huc"]); return p; };
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / (S.s.nh.vao - .2)) : 1, a = -PH - .5 + .5 * S.s.q, p = vong(a, u, 0); meoO(p[0], p[1], 0, h(a), { p: S.TU.thu(1.2 * S.s.q) }); if (S.s.dan && qua(.2)) { ke("bao", { loai: "loc" }); tieng("ban", .7, 1.4); } if (!S.s.dan) chuanBi(); may("c", [cx - 3, -12.6 + 1.2 * S.s.q, 7.2 - 1.4 * u], [cx, 0, 1.2], 54, { lia: .5, net: .06 }); return; }
              if (S.s.hong) { const a = -PH, o = P(a + PI, 5.6); cui(cx, { ...bx(), chi: { w: 1, g: 0 } }, [o[0], o[1], 0, h(a + PI)]); vang(-9, 0, [cx - 5.6, 0, 0]); ngaM(-9, 0); return; }
              const t = S.s.t, a = -PH + 2.6 * t + 1.1 * t * t, p = vong(a, 1, min(8, a + PH), lerp(5.6, 4.4, t / 1.9)); meoO(p[0], p[1], .15 * abs(sin(t * 14)), h(a), { st: "di", spd: 14 }); vet(0, p[0], p[1], .8, .8, mauKhi()); if (S.s.don === 0) { quad(1, p[0], p[1], .1, .3, 2.4, .4, CHI, .9, true); tieng("ban", .5, 1.6 + .1 * t); } if (S.s.don === 1) { cuNang(cx, -1.4, 1.8, CHI, .9); tieng("choang", .8, 1.3); } hat(p[0], p[1], .2, rnd(1), rnd(1), 1.4, MAY, .28, .5, -4);
              const n = P(a - 1.5, 10.4); may("c2", [n[0], n[1], 5.6 - 1.6 * t], [cx, 0, 1.2], 56, { lia: .5, net: 0, nghieng: .1 });
            },
            /* the thread is tangled solid: the two butt in from both sides to burst the weave */
            () => {
              const bx = .6, g = 8;
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .35) : 1, q = S.s.q; cui(bx, { st: "loang", chi: { w: 1, g }, roi: .5 * u }, [bx + 6 + q, -.2, 0, -PH]); meoO(bx - 6 - q, -.2, 0, PH, { p: { ...S.TU.thu(1.4 * q), nod: .4 } }); chuanBi(); khi(bx - 6 - q, -.2, -.1, 1.5 + q, mauKhi(), .3 + .5 * q); may("c3", [bx - 11.4 + q, -3.8, 2.2], [bx + 1, 0, 1.5], 52, { lia: .4, net: .1 }); return; }
              if (S.s.hong) { cui(bx, { st: "gam", roi: .2 }, [bx + 7, -.2, 0, -PH]); vang(-9, 0); ngaM(-9, 0); return; }
              const t = S.s.t; if (t < .75) { const w = vaoN(t / .75); cui(bx, { st: "loang", chi: { w: 1, g }, roi: .5 }, [lerp(bx + 7, bx + 2.2, w), -.2, sin(PI * w), -PH, "huc"]); meoO(lerp(bx - 7, bx - 2.2, w), -.2, sin(PI * w), PH, { p: { ...S.TU.dam, pitch: 1.15, nod: .6 } }); vet(0, S.m.x, 0, S.m.z + 1, 1, mauKhi()); if (S.s.don === 1) cu(bx - 1.6, -.4, 1.6, CHI, .9); KK.quaD = .07; vach(.8, 1); may("c4", [S.m.x - 3.2, -3.4, 1.4], [bx + 1, 0, 1.5], 68, { net: 0, nghieng: -.08 }); return; }
              if (S.s.don === 2) { chot(bx, -1, 1.8, 1.6, MAY); tieng("songda", 1, .8); burst(bx, 0, 1.6, 100, CHI, { v: 13, s: .24, l: 1.4, g: -5 }); quad(1, bx, 0, .15, 1, 15, .8, CHI, .9, true); }
              const v = out((t - .75) / 1.4); cui(bx, { st: "loang", roi: .5 + .5 * v, a: -PH + 1.2 * sin(t * 10) * (1 - v), z: 1.4 * sin(PI * min(1, v * 1.6)) }, [bx + 2.2 + 3 * v, -.2, 0, -PH]); meoO(bx - 2.2 - 3 * v, -.2, 1.6 * sin(PI * v), PH, v < .9 ? { p: S.TU.bay, spin: -TAU * ease(v / .9) } : { p: S.TU.dap }); if (random() < .5) hat(bx + rnd(3), rnd(3), 3 + rnd(1), rnd(1), rnd(1), -1.4, CHI, .2, 1.6, -1); may("c5", [bx - 1 + 2 * v, -10.4, 2.4 + v], [bx, 0, 1.6], 56, { lia: .3, net: .06 });
            },
          ],
        },

        ket: [
          // 1. the shuttle flings a thread sweeping along the ground: both jump over
          () => {
            const bx = 3, qt = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, sx = lerp(1, -4, qt);
            const boss = () => cui(bx, { st: "chi", loai: "loc", k: 1, fired: true, chi: { w: 1, g: 0 } }, false);
            if (S.s.hong) { truot(() => cui(bx, { st: "gam" }, [bx + 5, 0, 0, -PH]), -8); return; }
            if (S.s.cho) { boss(); ban(bx + 5.4, 0, 0, -PH); meoO(-4, 0, 0, PH, { p: S.TU.thu(1.3 * S.s.q) }); beam(sx, -6, .45, sx, 6, .45, .05 + .03 * sin(S.t * 30), CHI); beam(2 * bx - sx, -6, .45, 2 * bx - sx, 6, .45, .05, CHI); dan(sx, lerp(6, 0, qt), .5, -PH, false, 1.6); if (S.s.dan && qua(.3)) { keu(); tieng("quet", .8, .8); } may("a", [-8.2 + S.s.q, -5.6, 1.0 + .5 * (1 - qt)], [0, 0, 1.0], 60, { lia: .4, net: .08, nghieng: -.06 * S.s.q }); return; }
            const t = S.s.t, w = clamp(t / 1.0); boss(); ban(bx + 5.4, 0, 2.4 * sin(PI * w), -PH, "huc"); meoO(-4 + 1.4 * w, 0, 2.6 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay, spin: TAU * ease(w) } : { p: S.TU.dap }); beam(-4 - 9 * t, -6, .45, -4 - 9 * t, 6, .45, .08, CHI); beam(2 * bx + 4 + 9 * t, -6, .45, 2 * bx + 4 + 9 * t, 6, .45, .08, CHI); if (qua(0)) { tieng("nhay", 1, 1.1); tieng("cao2", .7, 1.5); } vet(0, S.m.x, 0, S.m.z + .5, .6, mauKhi()); may("a2", [-3.4 + 2 * w, -9.6, 1.0 + w], [bx - 1.4, 0, 1.6 + .6 * sin(PI * w)], 58, { lia: .15, net: .05 });
          },
          // 2. run circles winding thread around the loom, one layer per lap
          () => {
            const p = S.s.dan ? .1 : S.s.cho ? S.s.k.pos : S.s.hong ? 0 : 1, cx = 1, a = 3.1 * S.t, r = 5.4 - 1.8 * p, P = q => [cx + sin(q) * r, -cos(q) * r], o = P(a), o2 = P(a + PI), h = q => ang(cos(q), sin(q));
            const boss = () => cui(cx, { st: "chi", loai: "loc", k: 1, fired: true, chi: { w: 1, g: 1 + 7 * p }, a: -PH + .5 * p * sin(S.t * 12), roi: .3 * p }, [o2[0], o2[1], 0, h(a + PI), "huc"]);
            if (S.s.hong) { truot(() => cui(cx, { st: "gam" }, [cx + 6, 0, 0, -PH]), -8, -3); return; }
            boss(); meoO(o[0], o[1], .2 * abs(sin(S.t * 12)), h(a), { st: "di", spd: 9 + 7 * p }); vet(0, o[0], o[1], .8, .4 + .8 * p, mauKhi()); if (random() < p) hat(cx + rnd(1.5), rnd(1.5), 3 * random(), rnd(1), rnd(1), 1, CHI, .16, .9, 0); if (S.s.trung && qua(.02)) tieng("ban", .9, 1.7);
            may("b", [cx, -11.6 + 2 * p, 9.6 - 3.6 * p], [cx, 0, 1.0], 50, { lia: .5, net: 0, nghieng: .08 * p * sin(S.t * 2) });
          },
          // 3. both pull in opposite directions until the thread snaps taut and breaks
          () => {
            const cx = 1, q = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, u = S.s.dan ? ease(S.s.t / 1.2) : 1;
            if (S.s.hong) { truot(() => cui(cx, { st: "gam" }, [cx + 6, 0, 0, -PH]), -8); return; }
            const day = (x0, x1) => { for (const x of [x0, x1]) beam(cx, 0, 1.4, x, 0, .7, .04 + .1 * q + .02 * sin(S.t * 40) * q, q > .7 ? C.sanho : CHI); };
            if (S.s.cho) { const xa = lerp(3.6, 5.6, u) + .9 * q; cui(cx, { st: "loang", chi: { w: 1, g: 8 }, roi: .3 + .3 * q, a: -PH + .1 * sin(S.t * 24) * q }, [cx + xa, .05 * sin(S.t * 30) * q, 0, PH]); meoO(cx - xa, 0, 0, -PH, { p: { ...S.TU.thu(1), pitch: .2 - .3 * q, puff: 1 + q } }); day(cx - xa, cx + xa); khi(cx - xa, 0, -.1, 1.2 + q, mauKhi(), .3 + .6 * q); if (S.s.k.held) { hatNguoc(cx - xa, 0, 1, mauKhi(), 2); hatNguoc(cx + xa, 0, 1, CHI, 2); CAM.sh = max(CAM.sh, .2 * q); } may("c", [cx - .4, -13.8 + 3 * q, 3.0 - 1.4 * q], [cx, 0, 1.4], 56 - 5 * q, { lia: .5, net: 0, nghieng: .03 * sin(S.t * 26) * q }); return; }
            const t = S.s.t, w = out(t / .9), xa = 6.5 + 1.6 * w; if (qua(.02)) { tieng("cao2", 1, 1.9); flash.a = max(flash.a, .14); burst(cx, 0, 1.4, 70, CHI, { v: 12, s: .2, l: 1.1, g: -4 }); } cui(cx, { st: "choang", roi: .6 + .4 * w, a: -PH + 6 * (1 - w) }, [cx + xa, 0, 1.2 * sin(PI * w), PH]); meoO(cx - xa, 0, 1.2 * sin(PI * w), -PH, w < 1 ? { p: S.TU.bay } : { p: S.TU.quy }); may("c2", [cx - 1.6, -12.4, 2.0], [cx, 0, 1.6], 58, { lia: .3, net: .06 });
          },
          // 4. turn back and butt from both ends; the loom is stuck in the tangle, she sits untangling and then brushes both goats
          () => {
            const bx = 1.6;
            if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .6) : 1, q = S.s.q, xa = lerp(8, 6, u) + 1.2 * q; cui(bx, { st: "loang", roi: 1 }, [bx + xa, 0, 0, -PH]); meoO(bx - xa, 0, 0, PH, { p: { ...S.TU.thu(1.5 * q), nod: .45 } }); chuanBi(); khi(bx - xa, 0, -.1, 1.5 + q, mauKhi(), .4 + .5 * q); khi(bx + xa, 0, -.1, 1.5 + q, CHI, .4 + .5 * q); may("d", [bx, -15 + 3 * q, 4.6 - 2.4 * q], [bx, 0, 1.3], 52 - 4 * q, { lia: .5, net: .1 }); return; }
            if (S.s.hong) { truot(() => cui(bx, { st: "gam" }, [bx + 7, 0, 0, -PH]), -9); return; }
            const t = S.s.t;
            if (t < .34) { const w = vaoN(t / .34); cui(bx, { st: "loang", roi: 1 }, [lerp(bx + 7.2, bx + 2.2, w), 0, .4 * sin(PI * w), -PH, "huc"]); meoO(lerp(bx - 7.2, bx - 2.2, w), 0, .4 * sin(PI * w), PH, { p: { ...S.TU.dam, pitch: 1.2, nod: .7 } }); vet(0, S.m.x, 0, 1, 1.1, mauKhi()); vach(1, 1); KK.quaD = .1; may("e", [bx - 1, -9, 1.2], [bx, 0, 1.3], 66, { net: 0, nghieng: .06 }); return; }
            if (t < 2.4) { if (qua(.36)) { chot(bx, -1, 1.7, 1.8, MAY); tieng("songda", 1, .7); burst(bx, 0, 1.8, 90, CHI, { v: 12, s: .26, l: 1.6, g: -4 }); } const w = out((t - .34) / 1.6); cui(bx, { st: "choang", roi: 1, z: 3 * sin(PI * doan(t, .34, 1.3)), a: -PH + TAU * ease(doan(t, .34, 1.6)) }, [bx + 2.2 + 2.2 * w, 0, sin(PI * min(1, w * 1.4)), -PH]); meoO(bx - 2.2 - 2.2 * w, 0, sin(PI * min(1, w * 1.4)), PH, w < .6 ? { p: S.TU.bay } : { p: S.TU.quy }); if (qua(1.3)) { tieng("damda", 1, .9); burst(bx, 0, .3, 40, MAY, { v: 8, s: .4, l: .9, g: -8 }); CAM.sh = max(CAM.sh, .8); } may("f", [bx - 3.4, -10, 1.4], [bx, 0, 1.6 + 2 * sin(PI * doan(t, .34, 1.3))], 58, { lia: .2, net: .04, nghieng: -.07 * (1 - w) }); return; }
            const v = t - 2.4, toi = ease(doan(v, .6, 2.4)), chai = v > 3.2;
            const px = lerp(bx - 4.4, bx - 2.4, toi), k2 = lerp(bx + 4.4, bx - 1.9, ease(doan(v, 1.0, 3.0))), k2y = -1.9 * sin(PI * .5 * doan(v, 1.0, 3.0));
            cui(bx, { st: "yen", roi: 1 - .7 * ease(doan(v, 1.2, 6.5)) }, [k2, k2y, 0, v < 3.0 ? -PH + .5 : -.3, v > 1.0 && v < 3.0 ? "huc" : "dung"]);
            S.b.tay = chai ? [1.5 + .4 * sin(v * 5), 1.3] : null; S.b.cuiDau = chai ? .2 : 0;
            meoO(px, -.9, 0, v < 2.4 ? PH : lerp(PH, .35, ease(doan(v, 2.4, 3.2))), toi > 0 && toi < 1 ? { st: "di", spd: 2.5 } : { p: { ...S.TU.quy, eye: chai ? .4 : 1, nod: chai ? .1 : -.1 } });
            if (chai && random() < .5) { hat(px + rnd(.6), -.9 + rnd(.4), 1.2 + rnd(.3), rnd(.6) + .5, -.3, .2, LONG, .12, 2.4, -.5); hat(k2 + rnd(.6), k2y + rnd(.4), 1.0 + rnd(.3), rnd(.6) - .5, -.3, .2, DEN, .12, 2.4, -.5); }
            if (chai && random() < .25) hat(bx - 2.2 + rnd(.6), -1.6 + rnd(.4), .15, 0, 0, 0, random() < .5 ? LONG : DEN, .14, 3, 0);
            for (const e of [6.0, 6.7, 7.4]) if (qua(e)) tieng("quet", .2, 1.6); if (qua(8.6)) { tieng("nosen", .6, .8); burst(bx - 2.1, -1.2, .6, 24, MAY, { v: 3, s: .2, l: 1.6, g: -.5 }); }
            if (v < 2.6) may("g", [bx - 2.6, -10.4 + v, 2.6], [bx, 0, 1.4], 54, { lia: .7, net: .12 }); else if (v < 5.6) may("h", [bx - 5.0 + .25 * v, -5.6, 1.9], [bx - 1.2, -.6, 1.5], 48, { lia: 1, net: .35 }); else xoayM("i", [bx - 2.1, -1.2, .9], .35 - .12 * (v - 5.6), 4.8 + .35 * (v - 5.6), 1.6 + .25 * (v - 5.6), 48, { lia: 1, net: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ Heaven's Envoy
     stamp the seal → step correctly → unroll the decree → watch drum → demand to cross the bridge. He strikes evenly like counting beats. Trick: block one end of the bridge, the other goat blocks the other.
     Finisher: parry on the three counted beats, push him back to mid-bridge, one goat at each end; he folds the decree, asks one question, writes in his book. */
  R.them("sugia", {
    kt: { R: .9, H: 1.55, Z: 0, X: 2.0, M: 2.5, xa: 4.6, khi: 2.2, nz: 1.9, dan: "soi" },
    hoi: [
      { id: "sugia_dau", pha: 1, mau: .16, nhip: [NE(1.6, "LÁCH DẤU!"), NE(.2, "LÁCH NỮA!"), J("HÚC TAY ẤN!", .4, .9, 2.0, [[.2, 1, 1], [.55, 1, 1], [1.0, 4, 2]], { hut: .2 })] },
      { id: "sugia_buoc", pha: 1, mau: .17, nhip: [GAT(1.5), GAT(.3), GAT(.3), CHUONG("GỌI DÊ!")] },
      { id: "sugia_lenh", pha: 2, mau: .17, nhip: [NHAY(1.6), J("LAO DỌC TỜ LỆNH!", .5, .95, 2.4, [...mua(.35, 5, .2), [1.55, 5, 2]], { hut: .25 })] },
      { id: "sugia_trong", pha: 2, mau: .16, nhip: [NHAY(1.7), NHAY(.2), NHAY(.2), K("HÚC KẸP!", .3, .95, 2.2, [[.55, 5, 2]], { hut: .2 })] },
      { id: "sugia_qua", pha: 3, mau: .19, nhip: [J("CHẶN ĐẦU CẦU!", 2.2, 1.0, 1.7, [[.6, 2, 1]], { hut: .2 }), TRA(.2), K("HÚC TRẢ LỆNH!", .4, .95, 2.8, [[.3, 2, 1], [.8, 6, 2]], { cham: [[0, .26, .5]], hut: .2 })] },
    ],
    ket: [CK("J", "GẠT MỘT!", 2.2, .9, .55, [[.04, 1, 1]]), CK("J", "GẠT HAI!", .2, .75, .55, [[.04, 1, 1]]), CK("L", "NHẢY BA!", .2, .75, 1.0, [[.1, 1, 1]]), DON("J", "ĐẨY VỀ GIỮA CẦU!", .7, 1.0, [[.1, 1, 2]]), CK("K", "ĐỨNG HAI ĐẦU!", .7, 1.0, 9.8, [[.3, 3, 2]], { cham: [[0, .26, .5]] })],
    en: { "LÁCH DẤU!": "DODGE THE SEAL!", "LÁCH NỮA!": "DODGE AGAIN!", "HÚC TAY ẤN!": "BUTT THE SEAL HAND!", "GỌI DÊ!": "CALL THE GOAT!", "LAO DỌC TỜ LỆNH!": "CHARGE UP THE SCROLL!", "HÚC KẸP!": "PINCER BUTT!", "CHẶN ĐẦU CẦU!": "BLOCK THE BRIDGE!", "HÚC TRẢ LỆNH!": "BUTT THE ORDER BACK!", "GẠT MỘT!": "PARRY ONE!", "GẠT HAI!": "PARRY TWO!", "NHẢY BA!": "HOP THREE!", "ĐẨY VỀ GIỮA CẦU!": "PUSH HIM TO MID-BRIDGE!", "ĐỨNG HAI ĐẦU!": "ONE AT EACH END!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, gat, giu, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const SON = [1, .24, .18], GIAY = [.98, .92, .76], MUC = [.22, .16, .18], VANG = [1, .80, .44];
      const ban = (x, y, z = 0, a = -PH, st = "dung") => { const d = S.m.dg; if (d) Object.assign(d, { x, y, z, a, st }); };
      /** the envoy; gap: fold the decree. k2: where the other goat stands; if omitted it stands behind him */
      const su = (x, o = {}, k2) => { bo(x, { ...o, b: { gap: o.gap || 0, tay: o.tay, cuiDau: o.cuiDau } }); if (k2 === undefined) ban(x + 3.2, .8, 0, -PH); else if (k2) ban(...k2); };
      /** red seal print pressed into the stone; w: how far the seal has fallen */
      const dau = (x, y, w, da = 0) => { const k = 2.6; quad(1, x, y, .1, k * (.3 + .7 * w), k * (.3 + .7 * w) + .5, .06, SON, .4 + .5 * w, true); if (da) { quad(1, x, y, .1, k, k * 1.5, .5, SON, .8, true); return; } const z = 12 * (1 - w * w) + .6; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(x + i * .8, y + j * .8, z, x + i * .8, y + j * .8, z + 1.2, .2, SON); beam(x - .8, y - .8, z, x + .8, y - .8, z, .12, VANG); beam(x - .8, y + .8, z, x + .8, y + .8, z, .12, VANG); glow(x, y, z + .5, 2.2, SON, .5); };
      const noDau = (x, y) => { cuNang(x, y, .8, SON, .9); burst(x, y, .3, 30, SON, { v: 9, up: 1.6, s: .26, l: .7, g: -10 }); tieng("damda", 1, .9); };
      /** decree unrolled along the bridge from x0 to x1 */
      const to = (x0, x1, k = 1) => { for (const y of [-.7, .7]) beam(x0, y, .07, x1, y, .07, .07 * k, GIAY); beam(x0, 0, .05, x1, 0, .05, .5 * k, GIAY); for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, (i + .5) / 14); beam(x, -.45 + .2 * sin(i * 3), .1, x, .4 - .2 * sin(i * 5), .1, .05 * k, MUC); } };
      /** two light pillars marking the bridge ends */
      const dauCau = (q, k, that) => S.A.h.push({ id: 90 + q, k: "kin", x: 0, y: q * 11, r: 3.4, t: k, T: 1, that, cau: true, by: true });

      const chat = { toi: (x, u) => { su(x, { st: "buoc", loai: "lao", k: u }); if (random() < .2) tieng("dap", .2, 1.4); }, dom: (x, i, k, f) => su(x, { st: "buoc", loai: i === 2 ? "dam" : "lao", k, fired: f, a: -PH + (i === 1 ? .2 : -.2) * (f ? 1 : 0) }), no: i => { ke("ra", { loai: "lao" }); tieng("trong", .9, 1 + .1 * i); splash(.4, 0, 1.2); } };

      const vongDau = i => ne(i ? "lui" : "ngang", {
        xm: -3.6, xa: 2.6,
        may: u => may("s" + i, i ? [-1.4, -9.2, 6.0 - u] : [-9.4 + u, -5.0, 2.0], [-1.6, 0, 1.6], 58, { net: .05, nghieng: i ? -.05 : .06 }),
        dan: u => { su(3.4, { st: "dau", loai: "dam", k: u }); dau(-3.6, 0, .5 * u); if (qua(.1)) { if (!i) ke("bao", { loai: "dam" }); tieng("trong", .7, i ? 1.3 : 1); } },
        toi: q => { su(3.4, { st: "dau", loai: "dam", k: 1, fired: q > .9 }); dau(-3.6, 0, .5 + .5 * q); },
        qua: T => { su(3.4, { st: "dau", loai: "dam", k: 1, fired: true }); if (T < .6) dau(-3.6, 0, 1, 1); if (qua(0)) { ke("ra", { loai: "dam" }); noDau(-3.6, 0); } },
      });

      return {
        ra: w => { const u = clamp(w / 1.8), x = lerp(9, 4.4, u), nhip = Math.floor(w / .45); su(x, { st: w > 1.8 ? "gam" : "nghi", z: u < 1 ? .25 * abs(sin(w * PI / .45)) : 0, tay: w > 1.9 ? [1.6, 1.4] : null }, [-9, 4, 0, PH]); to(x - .6, x - .6 - 4 * ease(doan(w, 1.7, 2.3)), ease(doan(w, 1.7, 1.9))); if (w < 1.8 && Math.floor((w - .017) / .45) !== nhip) { tieng("trong", .5, nhip % 2 ? 1.2 : 1); splash(x, 0, .6); } if (qua(4.0)) { tieng("hien", .6, .7); burst(x - 1, 0, 2.4, 20, GIAY, { v: 4, s: .2, l: 1.2, g: -3 }); } },

        hoi: {
          sugia_dau: [
            vongDau(0), vongDau(1),
            /* slash the hand holding the seal: it flies off and stamps back onto him */
            () => {
              const bx = 2.6;
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .4) : 1; su(bx, { st: "met", tay: [2.6, .2] }); meoO(lerp(-3.6, -1.4, u), 0, 0, PH, { p: { ...S.TU.thu(1.2 * S.s.q), nod: .3 } }); chuanBi(); glow(bx - .5, -.5, 2.8, .6 + 1.2 * S.s.q, SON, .7); may("s2", [-4.2 + .5 * S.s.q, -3.2, .6], [bx - .4, 0, 2.2], 56 - 6 * S.s.q, { lia: .4, net: .1, nghieng: .05 }); return; }
              if (S.s.hong) { su(bx, { st: "gam" }); vang(-6.6, 0); ngaM(-6.6, 0); return; }
              const t = S.s.t; if (t < 1.0) { const i = t < .4 ? 0 : 1; su(bx + .3 * i, { st: "loang", tay: [2.4 - i, .3 + i] }); meoO(bx - 1.3 - .7 * abs(sin(t * 8)), (i ? .4 : -.4), .8 * abs(sin(t * 8)), PH, { p: { ...S.TU.dam, pitch: .9, nod: .5 } }); if (S.s.don === 1) { cu(bx - .7, -.4, 1.8 + .6 * i, VANG, 1); tieng("trungnang", .7, 1.2 + .2 * i); } may("s3", [bx - 3.4, -4.4, 1.8], [bx - .4, 0, 1.7], 52, { lia: .15, net: .1, nghieng: i ? -.07 : .07 }); return; }
              if (S.s.don === 2) { cuNang(bx - .6, -.6, 2.2, SON, 1.3); tieng("trong", 1, .7); }
              const w = out((t - 1.0) / .8); su(bx + 2.4 * w, { st: "choang", z: 1.2 * sin(PI * w), tay: [3, 2.6] }); if (w < .95) dau(bx + 2.4 * w, 0, w); else if (qua(1.77)) noDau(bx + 2.4, 0); meoO(bx - 1.6 - 1.8 * w, 0, 1.3 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay, spin: -TAU * ease(w) } : { p: S.TU.dap }); may("s4", [-4.8, -6.4, 1.2], [bx + 1, 0, 2.2], 62, { lia: .2, net: .05 });
            },
          ],

          sugia_buoc: [gat(0, chat), gat(1, chat), gat(2, chat), chuong({ cho: x => su(x, { st: "loang" }), no: H => burst(H[0], H[1], H[2], 40, GIAY, { v: 8, s: .3, l: 1.2, g: -5 }) })],

          sugia_lenh: [
            ne("nhay", {
              may: u => may("l", [-6.2, -.8, 6.8 - 1.8 * u], [1, 0, .8], 62, { net: .04, nghieng: .04 }),
              dan: u => { su(4.4, { st: "lenh", loai: "net", k: u, tay: [1.4, 1.4] }); to(3.4, lerp(3.4, -1, u), u); if (qua(.15)) { ke("bao", { loai: "net" }); tieng("quet", .7, 1.3); } },
              toi: q => { su(4.4, { st: "lenh", loai: "net", k: 1, tay: [1.4, 1.4] }); to(3.4, lerp(-1, -6, q)); const x = lerp(3, -4, q); quad(1, x, 0, .2, 1, 2.6, .1, SON, .9, true); beam(x, -1, .2, x, 1, .2, .12, SON); },
              qua: T => { su(4.4, { st: "lenh", loai: "net", k: 1, fired: true }); to(3.4, -6 - 6 * T, max(0, 1 - T)); if (qua(0)) { ke("ra", { loai: "net" }); for (let i = 0; i < 7; i++) splash(2 - i * 1.3, rnd(.6), .9); tieng("cao2", .9, 1.3); } } }),
            /* kick off the decree and charge back, letters scattering behind the hooves */
            () => {
              const bx = 3.8;
              if (S.s.cho) { su(bx, { st: "lenh", loai: "net", k: 1, fired: true, tay: [1.5, 1.3] }); to(bx - 1, -5.6); meoO(-6, 0, 0, PH, { p: { ...S.TU.thu(1.3 * S.s.q), nod: .4 } }); chuanBi(); may("l2", [-9.4 + .8 * S.s.q, -1.4, 1.2], [bx, 0, 1.6], 56 - 8 * S.s.q, { lia: .4, net: .1 }); return; }
              if (S.s.hong) { su(bx, { st: "gam" }); if (S.s.t < .4) to(bx - 1, -5.6, 1 - S.s.t * 2); vang(-9, 0); ngaM(-9, 0); return; }
              const t = S.s.t; if (t < 1.55) { const x = lerp(-6, bx - 1.5, (t / 1.55) ** 1.5); su(bx, { st: "lenh", loai: "net", k: 1, fired: true, tay: [1.5, 1.3] }); to(bx - 1, x); meoO(x, .25 * sin(t * 16), .25 * abs(sin(t * 12)), PH, { st: "di", spd: 14 }); vet(0, x, 0, .9, .8, mauKhi()); if (S.s.don === 0) { burst(x, 0, .3, 14, GIAY, { v: 8, up: 1.8, s: .34, l: .9, g: -8 }); tieng("quet", .5, 1.7); } vach(.5, 1); may("l3", [x - 3.4, -2.6 - t, 1.0 + .5 * t], [x + 3, 0, 1.2], 70, { lia: .12, net: 0, nghieng: -.07 }); return; }
              if (S.s.don === 2) { cuNang(bx - .7, -.5, 1.6, VANG, 1.4); quad(3, bx, 0, 1.8, 1, 11, .7, VANG, 1); tieng("songda", .9, 1.1); }
              const w = out((t - 1.55) / .8); su(bx + 2.8 * w, { st: "choang", z: 1.8 * sin(PI * w), tay: [2.8, 2.4] }); for (let i = 0; i < 3; i++) hat(bx + rnd(3), rnd(2), 2 + rnd(2), rnd(2), rnd(2), 1, GIAY, .3, 1.4, -3); meoO(bx - 1.5 - w, 0, 1.6 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay } : { p: S.TU.dap }); may("l4", [-1.4, -8.4, 1.4], [bx + .6, 0, 2.0], 60, { lia: .2, net: .05 });
            },
          ],

          sugia_trong: [
            ...[0, 1, 2].map(i => ne("nhay", {
              xm: -4.4 + 1.1 * i,
              may: u => xoayM("g" + i, [.6, 0, 1.4], -1.2 + .55 * i, 9.4 - i, 3.0 - .8 * i, 56, { net: .05, nghieng: (i - 1) * .06 }),
              dan: u => { su(3.6 - .4 * i, { st: "trong", loai: "song", k: u, tay: [2.4, 2.4] }); if (qua(.1)) tieng("trong", .8, 1.1 - .1 * i); },
              toi: q => { const x = 3.6 - .4 * i; su(x, { st: "trong", loai: "song", k: 1, tay: [1.0, 1.0] }); song(x, 0, lerp(.6, x + 4.4 - 1.1 * i, q)); },
              qua: T => { const x = 3.6 - .4 * i; su(x, { st: "trong", loai: "song", k: 1, fired: true, tay: [2.4 * min(1, T * 2), 2.4 * min(1, T * 2)] }); song(x, 0, x + 4.4 - 1.1 * i + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("trong", 1, .85 + .15 * i); } },
            })),
            chuong({ cho: x => su(x, { st: "met" }, [x + 4, 0, 0, -PH]), no: H => { ban(H[0] + 1.4, 0, 0, -PH, "huc"); tieng("trungnang", 1, .8); } }),
          ],

          sugia_qua: [
            /* he demands to cross: this goat dashes to block the south end, the other blocks the north */
            () => {
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / (S.s.nh.vao - .3)) : 1, q = S.s.q; su(0, { st: "qua", loai: "goi", k: 1, a: 0, y: lerp(3, -1.2, q), tay: [1.5, .4], z: .12 * abs(sin(S.t * 8)) }, [2.6, lerp(.5, 2, q), 0, 0]); meoO(-2.8, -2, 0, 0, { p: S.TU.thu(1.2 * q) }); dauCau(-1, .4 * u + .5 * q, true); dauCau(1, .4 * u, false); if (S.s.dan && qua(.3)) { ke("bao", { loai: "goi" }); tieng("canhbao", .6, .8); } may("q", [-13.5 + 2.5 * u, -14 + 2 * q, 8.6 - 1.6 * q], [0, -2, 1.0], 56, { lia: .6, net: .06 }); return; }
              if (S.s.hong) { su(0, { st: "gam", a: 0, y: -1.2 - 4 * min(1, S.s.t) }, [2.6, 2, 0, 0]); vang(-7, -8); ngaM(-7, -8); return; }
              const t = S.s.t, w = out(t / .7); dauCau(-1, 1, true); dauCau(1, 1, true); su(0, { st: t > .8 ? "met" : "qua", loai: "goi", k: 1, a: 0, y: -1.2 + 1.2 * ease(doan(t, .7, 1.4)), tay: [1.5, .4] }, [2.6 * (1 - w), lerp(2, 10.5, w), 1.2 * sin(PI * w), 0, "huc"]); meoO(-2.8 * (1 - w), lerp(-2, -10.5, w), 1.2 * sin(PI * w), 0, w < 1 ? { p: S.TU.bay } : { p: { ...S.TU.quy, eye: 1, nod: -.1 } }); vet(0, S.m.x, S.m.y, S.m.z + .6, .8, mauKhi()); if (S.s.don === 1) { quad(1, 0, -10.5, .15, .5, 8, .7, C.kim, .9, true); cot(0, -10.5, 1.8, 6, .8); tieng("songda", .8, .9); } may("q2", [-15, -11.4, 6.0], [0, -1.4, 1.4], 58, { lia: .25, net: .05 });
            },
            tra(1, { dau: (x, u) => su(x, { st: "lenh", loai: "net", k: u, tay: [2.2, 1.0] }), nem: x => su(x, { st: "lenh", loai: "net", k: 1, fired: true, tay: [1.0, 1.0] }), no: () => { ke("ra", { loai: "net" }); tieng("quet", .8, 1.5); } }),
            /* the two press from both ends, he is flung up mid-bridge */
            () => {
              const bx = .6;
              if (S.s.cho) { const q = S.s.q; su(bx, { st: "loang" }, [bx + 6 + q, 0, 0, -PH]); meoO(bx - 6 - q, 0, 0, PH, { p: { ...S.TU.thu(1.4 * q), nod: .45 } }); chuanBi(); may("q3", [bx + .5, -14 + 2 * q, 5.4 - 2.4 * q], [bx, 0, 1.6], 52, { lia: .5, net: .1 }); return; }
              if (S.s.hong) { su(bx, { st: "gam" }, [bx + 7, 0, 0, -PH]); vang(-8, 0); ngaM(-8, 0); return; }
              const t = S.s.t; if (t < .8) { const w = vaoN(t / .8), x = lerp(7, 1.5, w); su(bx, { st: "loang", tay: [1.8, 1.8] }, [bx + x, 0, sin(PI * w), -PH, "huc"]); meoO(bx - x, 0, sin(PI * w), PH, { p: { ...S.TU.dam, pitch: 1.15, nod: .65 } }); vet(0, S.m.x, 0, S.m.z + 1, .9, mauKhi()); if (S.s.don === 1) cu(bx + .9, -.3, 1.5, VANG, .9); vach(.8, 1); may("q4", [bx - 1.2, -10, 1.8 - w], [bx, 0, 1.6], 62, { net: 0 }); return; }
              if (S.s.don === 2) { chot(bx, -.8, 1.8, 1.6, VANG); tieng("songda", 1, .9); tieng("trong", 1, .6); }
              const v = out((t - .8) / 1.4); su(bx, { st: "choang", z: 5.6 * sin(PI * v), a: -PH + TAU * 2 * ease(v), tay: [3, 3], gap: 0 }, [bx + 1.5 + 2.6 * v, 0, 1.4 * sin(PI * min(1, v * 1.5)), -PH]); meoO(bx - 1.5 - 2.6 * v, 0, 1.4 * sin(PI * min(1, v * 1.5)), PH, v < .65 ? { p: S.TU.bay } : { p: S.TU.quy }); for (let i = 0; i < 3; i++) hat(bx + rnd(3), rnd(2), 3 + rnd(3), rnd(3), rnd(3), 0, GIAY, .3, 1.6, -4); may("q5", [bx - 4, -9.6, 1.0], [bx, 0, 1.8 + 3.6 * sin(PI * v)], 62, { lia: .2, net: .03, nghieng: .09 * sin(PI * v) });
            },
          ],
        },

        ket: [
          // 1. 2. parry on two counted beats: seal from the left, then from the right
          ...[0, 1].map(i => () => {
            const c = i ? 1 : -1, bx = 1.6, boss = o => su(bx, { st: "buoc", loai: "lao", ...o }, [9, 1, 0, -PH]);
            if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / S.s.nh.vao) : 1, q = S.s.q; boss({ k: u, tay: i ? [.6, 1 + 1.8 * u] : [1 + 1.8 * u, .6] }); meoO(-1.2, 0, 0, PH, { p: S.TU.thu(.4 + .8 * q) }); if (S.s.dan && qua(max(.05, S.s.nh.vao - .2))) tieng("trong", .8, 1 + .2 * i); if (!i && S.s.dan) { may("a", [-5.6 + 2 * u, -7.6, 3.4 - 1.6 * u], [.4, 0, 1.8], 54, { net: .1 }); return; } may("a" + i, [-3.4, c * 4.2 - 1.6, 1.5 - .5 * i], [.6, 0, 1.7], 52, { lia: .2, net: .1, nghieng: .07 * c }); return; }
            if (S.s.hong) { truot(() => boss({ st: "gam" }), -6); return; }
            boss({ k: 1, fired: true, tay: i ? [.4, .3] : [.3, .4], a: -PH + .25 * c }); meoO(-.9, .3 * c, .4 * sin(PI * S.s.u), PH, { p: { ...S.TU.vung, roll: .5 * c, pitch: -.2 } }); const e = [.2, -.4, 1.8]; if (S.s.don === 1) { cu(...e, C.kem, 1.3); slash(...e, 1.8, i ? .5 : PI - .5, VANG, -c); tieng("trungnang", .8, 1.1 + .25 * i); burst(...e, 20, SON, { v: 9, s: .18, l: .5 }); } may("a" + i + "b", [-3.0, c * 4.2 - 1.6, 1.4 - .4 * i], [.6, 0, 1.7], 50, { lia: .12, net: .08, nghieng: .1 * c });
          }),
          // 3. third beat: the seal slams straight down, jump over his head
          () => {
            const bx = 1.6;
            if (S.s.cho) { su(bx, { st: "dau", loai: "dam", k: 1 }, [9, 1, 0, -PH]); dau(-1.2, 0, .3 + .65 * S.s.q); meoO(-1.2, 0, 0, PH, { p: S.TU.thu(1.3 * S.s.q) }); may("b", [-4.6, -4.4, .5], [-.4, 0, 2.6 - S.s.q], 62, { lia: .2, net: .08, nghieng: -.06 }); return; }
            if (S.s.hong) { truot(() => { su(bx, { st: "gam" }, [9, 1, 0, -PH]); }, -6); return; }
            const t = S.s.t, w = clamp(t / .9); su(bx, { st: "dau", loai: "dam", k: 1, fired: true, a: lerp(-PH, PH, ease(doan(t, .4, 1))) }, [9, 1, 0, -PH]); if (t < .5) dau(-1.2, 0, 1, 1); if (qua(.05)) noDau(-1.2, 0); meoO(lerp(-1.2, 4.8, w), 0, 4.2 * sin(PI * w), PH, w < 1 ? { p: S.TU.bay, spin: TAU * ease(w) } : { p: S.TU.dap }); vet(0, S.m.x, 0, S.m.z + .6, .5, mauKhi()); may("b2", [1.6, -8.4, 1.2], [1.6, 0, 1.8 + 1.6 * sin(PI * w)], 60, { lia: .1, net: .04 });
          },
          // 4. push him step by step back to mid-bridge while he resists
          () => {
            const p = S.s.dan ? .2 : S.s.cho ? S.s.k.pos : S.s.hong ? 0 : 1, x = lerp(3.4, -.4, p), rung = .06 * sin(S.t * 40);
            const boss = () => su(x, { st: "loang", a: PH, tay: [1.7, 1.7] }, [-7, 1.6, 0, PH]);
            if (S.s.hong) { truot(() => su(4, { st: "gam", a: PH }, [-7, 1.6, 0, PH]), 8, -1); return; }
            boss(); const mx = x + 1.5; meoO(mx + rung, 0, 0, -PH, { st: "di", spd: 2 + 8 * p, p: { ...S.TU.thu(1), nod: .6, pitch: .9 } }); if (random() < .4 + p * .5) hat(mx + .6, rnd(.6), .1, 4 * p, rnd(1), 1 + random(), [.93, .80, .70], .34, .6, -4); if (S.s.cho) { khi(mx, 0, -.1, 1.3 + p, mauKhi(), .3 + .6 * p); if (random() < .3) tieng("dap", .15, 1.3); } if (S.s.trung && qua(.02)) { cuNang(x + .7, -.4, 1.5, VANG, .9); tieng("damda", .9, 1.1); }
            may("c", [x + 2.6 - p, -6.2 + 1.2 * p, 1.0 + p * .4], [x + .6, 0, 1.6], 56, { lia: .25, net: .08, nghieng: .06 * p });
          },
          // 5. one goat per bridge end; he folds the decree, asks a question, hears the answer and writes it down
          () => {
            const K2 = (y, z, st) => [0, y, z, 0, st];
            if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / .5) : 1; su(0, { st: "loang", a: 0, tay: [1.6, 1.4] }, K2(lerp(2.4, 3.2, S.s.q), 0, "dung")); meoO(0, -lerp(2.4, 3.2, S.s.q) * u, 0, 0, { p: { ...S.TU.thu(1.4 * S.s.q) } }); chuanBi(); dauCau(-1, .3 * u + .5 * S.s.q, true); dauCau(1, .3 * u + .5 * S.s.q, true); may("d", [-8.6 + S.s.q, -5.2, 3.0], [0, 0, 1.6], 56, { lia: .4, net: .1, nghieng: -.04 }); return; }
            if (S.s.hong) { truot(() => su(0, { st: "gam", a: 0 }, K2(5, 0, "dung")), -7, -3); return; }
            const t = S.s.t; dauCau(-1, max(0, 1 - doan(t, 3, 4)), true); dauCau(1, max(0, 1 - doan(t, 3, 4)), true);
            if (t < 1.5) { const w = out(t / 1.0), y = lerp(3.2, 11, w); su(0, { st: "choang", a: 0, tay: [2.6, 2.6], z: 1.4 * sin(PI * min(1, w * 1.4)) }, K2(y, 2.6 * sin(PI * w), "huc")); meoO(0, -y, 2.6 * sin(PI * w), 0, w < 1 ? { p: S.TU.bay } : { p: S.TU.quy }); vet(0, S.m.x, S.m.y, S.m.z + .6, .9, mauKhi()); if (S.s.don === 2) { cuNang(0, -.6, 1.6, VANG, 1.3); quad(3, 0, 0, 1.6, 1, 14, .8, VANG, 1); tieng("songda", 1, .8); } if (qua(1.0)) { for (const q of [-1, 1]) { quad(1, 0, q * 11, .15, .5, 7, .6, C.kim, .9, true); cot(0, q * 11, 1.6, 5, .8); } tieng("trong", 1, .8); } may("e", [-13, -8, 6.4 - 1.4 * w], [0, 0, 1.2], 56, { lia: .15, net: .04 }); return; }
            const v = t - 1.5, gap = ease(doan(v, .8, 2.6)), hoi = v > 3.0, ghi = v > 6.2;
            su(0, { st: "yen", a: ghi ? -.4 : 0, gap, tay: ghi ? [1.5, 1.2 + .25 * sin(v * 11) * (v < 7.6 ? 1 : 0)] : [1.3, gap < 1 ? 1.3 : .3], cuiDau: ghi ? .35 : hoi ? .1 : 0 }, K2(9.8, 0, "dung"));
            const ve = ease(doan(v, 0, 1.2)); meoO(0, lerp(-11, -3.4, ve), 0, 0, ve > 0 && ve < 1 ? { st: "di", spd: 4 } : { p: { ...S.TU.quy, eye: 1, nod: v > 4.4 && v < 5.6 ? .18 : -.15 } });
            if (qua(2.4)) tieng("quet", .5, .8); if (qua(4.6)) tieng("hien", .5, .9); if (qua(6.1)) tieng("hien", .3, .5); if (ghi && v < 7.6 && random() < .35) hat(-.4 + rnd(.3), -.6, 1.7 + rnd(.2), rnd(.3), rnd(.3), -.3, MUC, .1, .8, 0); if (qua(9.3)) { tieng("trong", .7, .55); quad(2, -.3, -.6, 1.6, .2, 2.4, .5, SON, 1); }
            if (v < 1.4) may("f", [-11.4, -10.6, 4.8], [0, -1.4, 1.2], 52, { lia: .9, net: .12 }); else if (v < 3.2) may("g", [-2.6, -3.6, 2.2], [0, 0, 2.0], 48, { lia: .8, net: .35 }); else if (v < 6.2) may("h", [-4.2 + .15 * v, -7.4, 2.2], [0, -1.2, 1.7], 46, { lia: 1, net: .4 }); else xoayM("i", [0, -.4, 1.7], -.5 + .12 * (v - 6.2), 4.2 + .9 * (v - 6.2), 2.2 + .35 * (v - 6.2), 50, { lia: 1, net: .25 });
          },
        ],
      };
    },
  });

  /* ============================================================ Black Goat and White Goat
     head-on butt → kick pebbles → horn toss → cliff leap → staring. Trick: when it stares, don't butt; back three steps so it loses momentum.
     Finisher: stare at each other, back one, back two, back three; the other falls right where you stood, leaving one spotted goat standing and waiting for an answer. */
  R.them("dedoi", {
    kt: { R: 1.0, H: .9, Z: 0, X: 1.9, M: 1.25, xa: 4.0, khi: 1.8, nz: 1.45, dan: "soi" },
    hoi: [
      { id: "dedoi_lao", pha: 1, mau: .16, nhip: [J("HÚC THẲNG!", 1.7, 1.0, 1.3, [[.12, 3, 2]], { cham: [[.12, .5, .45]], hut: .2 }), GIU(.2), CHUONG("HÚC TRẢ!")] },
      { id: "dedoi_da", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), LIEN("HÚC TỚI!")] },
      { id: "dedoi_hat", pha: 2, mau: .17, nhip: [GAT(1.5), GAT(.15), K("MÓC SỪNG!", .3, .95, 2.4, [[.14, 2, 1], [1.15, 5, 2]], { cham: [[0, .12, .5]], hut: .2 })] },
      { id: "dedoi_bo", pha: 2, mau: .16, nhip: [NE(1.8, "NHẢY VÁCH!"), BAT(.4), NEN] },
      { id: "dedoi_nhin", pha: 3, mau: .19, nhip: [L("LÙI MỘT BƯỚC!", 1.9, 1.0, .8, { hut: .15 }), L("LÙI HAI BƯỚC!", .5, 1.0, .8, { hut: .15 }), L("LÙI BA BƯỚC!", .5, 1.0, 1.2, { hut: .15 }), K("HÚC LÚC NÓ HỤT!", .2, .9, 2.4, [[.3, 6, 2]], { cham: [[0, .26, .5]], hut: .2 })] },
    ],
    ket: [TICH(2.6, .9, [[.2, 1, 0]]), CK("L", "LÙI MỘT!", .8, 1.1, 1.1, [[.1, 1, 0]]), CK("L", "LÙI HAI!", .8, 1.1, 1.1, [[.1, 1, 0]]), CK("L", "LÙI BA!", .9, 1.2, 11.0, [[.2, 1, 1], [1.2, 3, 2]], { cham: [[0, .2, .5]] })],
    en: { "HÚC THẲNG!": "HEAD ON!", "HÚC TRẢ!": "BUTT BACK!", "HÚC TỚI!": "CHARGE IN!", "MÓC SỪNG!": "HOOK THE HORNS!", "NHẢY VÁCH!": "CLIFF HOP!", "LÙI MỘT BƯỚC!": "ONE STEP BACK!", "LÙI HAI BƯỚC!": "TWO STEPS BACK!", "LÙI BA BƯỚC!": "THREE STEPS BACK!", "HÚC LÚC NÓ HỤT!": "BUTT AS IT STUMBLES!", "LÙI MỘT!": "BACK ONE!", "LÙI HAI!": "BACK TWO!", "LÙI BA!": "BACK THREE!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, gat, giu, laoX, meoO, chay, may, xoayM, vang, ngaM, cu, cuNang, cot, vet, khi, qua, mauKhi, hatNguoc, vach, chuanBi, truot, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const DEN = [.30, .24, .36], TIM = [.86, .80, 1], MAY = [1, .92, .84], DA = [.60, .46, .41];
      /** the other goat; long: 1 black, 2 spotted */
      const de = (x, o = {}) => bo(x, { ...o, b: { long: o.long ?? 1 } });
      const cui = { pitch: 1.2, sq: .92, f1: -1.2, f2: -1.2, h1: -.6, h2: .2, e: .9, nod: .7, brow: 1, ear: 1 };
      const nut = (x, y, k) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; beam(x, y, .04, x + cos(a) * 2 * k, y + sin(a) * 2 * k, .04, .05, DEN); } };
      const da = (x, y, n = 20) => burst(x, y, .3, n, DA, { v: 8, up: 2, s: .2, l: .8, g: -14 });

      const soi = { dau: (x, u) => { de(x, { st: "da", loai: "dan", k: u, z: .3 * abs(sin(u * 16)) }); if (random() < .5) da(x - .8, rnd(.5), 2); }, nem: x => de(x, { st: "da", loai: "dan", k: 1, fired: true, a: PH * .35 }), no: () => { ke("ra", { loai: "dan" }); tieng("dap", .9, 1.3); } };
      const hat_sung = { toi: (x, u) => { de(x, { st: "hat", loai: "quat", k: u, s: 1 }); }, dom: (x, i, k, f) => de(x, { st: "hat", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1, b: {}, cuiDau: f ? -.5 : .35 * k }), no: i => { ke("ra", { loai: "quat", s: i % 2 ? -1 : 1, r: 4.5 }); tieng("cao" + (i % 3), .9, .9); da(.2, 0, 12); } };

      return {
        ra: w => { const u = ease(w / 1.6), x = lerp(8, 3.6, u); de(x, { st: w > 1.9 ? "gam" : "nghi", z: u < 1 ? .35 * abs(sin(w * 7)) : 0 }); if (w > 1.0 && w < 1.9) { S.b.z = 0; if (random() < .4) da(x - 1, rnd(.3), 3); } if (qua(3.2)) tieng("dap", .9, .7); if (qua(3.5)) tieng("dap", 1, .6); if (qua(3.9)) { keu(1); da(x - 1, 0, 30); tieng("damda", .9, .7); CAM.sh = max(CAM.sh, .6); } },

        hoi: {
          dedoi_lao: [
            /* horn duel: both take a run-up and charge straight at each other mid-bridge */
            () => {
              if (S.s.cho) { const u = S.s.dan ? ease(S.s.t / (S.s.nh.vao - .3)) : 1, q = S.s.q, xa = lerp(2.4, 6, u) - 3.6 * q * q; de(xa, { st: "lao", loai: "lao", k: u, fired: q > .1, cuiDau: .5 * u }); meoO(-xa, 0, 0, PH, q > .1 ? { st: "di", spd: 13 } : { p: { ...S.TU.thu(u), nod: .5 } }); if (S.s.dan && qua(.2)) { ke("bao", { loai: "lao" }); tieng("dap", .8, .7); } if (S.s.dan && u > .4) { da(xa, rnd(.3), 1); da(-xa, rnd(.3), 1); } may("h", [0, -13 + 3 * q, 2.6 - 1.4 * q], [0, 0, 1.0], 52 - 6 * q, { lia: .4, net: .06 }); return; }
              if (S.s.hong) { de(2.4 - 6 * min(.6, S.s.t), { st: "lao", loai: "lao", k: 1, fired: true }); vang(-7, 0, [-2.4, 0, 0]); ngaM(-7, 0); return; }
              const t = S.s.t, u = vaoN(t / .12), bat = out(doan(t, .12, .8)), x = lerp(2.4, 1.0, u) + 2.2 * bat; de(x, { st: "loang", cuiDau: .3, z: .9 * sin(PI * bat) }); meoO(-x, 0, .9 * sin(PI * bat), PH, t < .5 ? { p: cui } : { p: S.TU.dap }); if (S.s.don === 2) { cuNang(0, -.3, 1.0, MAY, 1.4); quad(1, 0, 0, .15, .5, 12, .7, MAY, .9, true); da(0, 0, 50); nut(0, 0, 1); tieng("songda", 1, .9); tieng("trungnang", 1, .7); } if (t < .5) nut(0, 0, 1); may("h2", [.4, -8.4 - bat, .7], [0, 0, 1.2], 54, { lia: .1, net: .1 });
            },
            giu({ mx: -1.3, tx: 0, Rm: 7.4, p: { ...cui, pitch: .9 }, boss: u => { de(lerp(4.2, 1.3, u), { st: "lao", loai: "lao", k: 1, fired: true, cuiDau: .5 }); },
              ep: q => { de(1.3 - .5 * q + .06 * sin(S.t * 34), { st: "lao", loai: "lao", k: 1, fired: true, cuiDau: .55 }); for (let i = 0; i < 2; i++) hat(-.2 + rnd(.4), rnd(.4), 1 + rnd(.3), rnd(7), rnd(7), 4 * random(), i ? MAY : TIM, .18, .35, -6); if (random() < .2) da(rnd(2), rnd(1), 3); nut(0, 0, .6 + q); },
              vo: u => { de(1 + 2.6 * u, { st: "loang", z: 1.2 * sin(PI * u), cuiDau: -.3 }); if (qua(.12)) { da(0, 0, 40); tieng("damda", 1, .9); } } }),
            chuong({ cho: x => de(x, { st: "loang" }), no: H => da(H[0], H[1], 30) }),
          ],

          dedoi_da: [tra(0, soi), tra(1, soi), tra(2, soi), lien({ cho: () => de(2.9, { st: "met", cuiDau: .25 }) })],

          dedoi_hat: [
            gat(0, hat_sung), gat(1, hat_sung),
            /* duck your head underneath, hook horns to toss it high, then catch it as it falls */
            () => {
              const bx = 1.6;
              if (S.s.cho) { de(bx, { st: "hat", loai: "quat", k: 1, s: 1, cuiDau: .5 }); meoO(-1.6, 0, 0, PH, { p: { ...S.TU.thu(1.3 * S.s.q), nod: .8, pitch: 1.0 } }); chuanBi(); nut(0, 0, .5 * S.s.q); may("m", [-1.0, -5.4 + .8 * S.s.q, .35], [0, 0, 1.0], 56 - 6 * S.s.q, { lia: .4, net: .1, nghieng: -.07 }); return; }
              if (S.s.hong) { de(bx, { st: "gam" }); vang(-6, 0, [-1, 0, .6]); ngaM(-6, 0); return; }
              const t = S.s.t; if (t < .14) { de(bx, { st: "hat", loai: "quat", k: 1 }); meoO(lerp(-1.6, .4, vaoN(t / .14)), 0, 0, PH, { p: { ...cui, pitch: 1.35 } }); may("m", [-1, -4.6, .35], [.4, 0, 1.0], 58, { net: .08 }); return; }
              const w = doan(t, .14, 1.15), z = 6.4 * sin(PI * .62 * w); if (t < 1.15) { if (S.s.don === 1) { cuNang(.7, -.3, 1.0, MAY, 1); tieng("nhay", 1, .8); da(.6, 0, 30); } de(bx - 1.2 * w, { st: "choang", z, a: -PH + TAU * ease(w) }); meoO(.4 - .6 * w, 0, z * .8 * w, PH, { p: { ...S.TU.vung, pitch: -.4 } }); may("m2", [-4.8, -6.6, .6], [.4, 0, 1.0 + z * .7], 62, { lia: .2, net: .05, nghieng: .08 * w }); return; }
              if (S.s.don === 2) { chot(.6, -.5, 5.6, 1.4, MAY); tieng("trungnang", 1, .8); }
              const v = vaoN((t - 1.15) / .45), o = 5.9 * (1 - v); de(.4 + 1.6 * out(doan(t, 1.6, 2.2)) + .2, { st: "choang", z: o, a: -PH + .6 }); meoO(-.2 - 2 * doan(t, 1.15, 2.1), 0, 4.8 * (1 - doan(t, 1.15, 2.1) ** 2), PH, t < 2.1 ? { p: S.TU.bay } : { p: S.TU.quy }); if (qua(1.6)) { da(.8, 0, 60); quad(1, .8, 0, .15, .5, 11, .6, MAY, .9, true); tieng("songda", 1, 1); CAM.sh = max(CAM.sh, .9); } if (t > 1.6) nut(.8, 0, 1.3); may("m3", [-4.4, -7.4, 2.6], [.4, 0, 1.0 + o * .5], 58, { lia: .25, net: .05 });
            },
          ],

          dedoi_bo: [
            ne("lui", {
              xm: -2.4, xa: 3.2, nz: 3.0,
              may: u => may("n", [-7.4, -4.4, .5], [1.4, 0, 2.0 + 1.6 * u], 64, { net: .05, nghieng: .08 }),
              dan: u => { de(3.6, { st: "bo", loai: "dam", k: u, cuiDau: .4 * u }); if (qua(.15)) { ke("bao", { loai: "dam" }); tieng("dap", .8, .9); } },
              toi: q => { const w = lerp(0, 1, q), x = lerp(3.6, -2.4, w); de(x, { st: "bo", loai: "dam", k: 1, z: 6.4 * sin(PI * w) }); quad(1, -2.4, 0, .1, 2.2 + q, 2.6 + q, .06, C.sanho, .4 + .5 * q, true); },
              qua: T => { de(-2.4, { st: "bo", loai: "dam", k: 1, fired: true }); nut(-2.4, 0, min(1.4, .4 + 3 * T)); if (qua(0)) { ke("ra", { loai: "dam" }); da(-2.4, 0, 50); tieng("songda", 1, .9); } } }),
            ne("len", { nz: 3.0, toi: q => de(lerp(-2.4, -3.4, q), { st: "bo", loai: "dam", k: q, fired: false, cuiDau: .3 }), qua: T => { de(-3.4 - 3 * T, { st: "lao", loai: "lao", k: 1, fired: true }); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", .9, 1.2); } } }),
            () => { S.b.long = 1; S.nen(); },
          ],

          dedoi_nhin: [
            /* three steps back: it stands staring, and for each step you retreat it advances one */
            ...[0, 1, 2].map(i => () => {
              const x0 = -1.4 - 1.5 * i, x1 = x0 - 1.5, b0 = 1.8 - 1.2 * i, b1 = b0 - 1.2;
              const nhin = (x, o = {}) => de(x, { st: "nhin", loai: "nhin", k: 1, fired: true, cuiDau: .25 + .1 * i, ...o });
              const cam = w => { if (i === 0) may("z0", [-1.6 + .4 * w, -8.6, 1.3], [.2, 0, 1.1], 46, { net: .15 }); else if (i === 1) may("z1", [b0 + 1.6, -2.4, 1.9], [x0, 0, .9], 44 - 3 * w, { net: .2, nghieng: .05 }); else may("z2", [x0 - 3.2, -1.5, 1.8 - .5 * w], [b0, 0, 1.2], 42 - 6 * w, { net: .2, nghieng: -.07 }); };
              if (S.s.cho) { nhin(b0); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, eye: 1, nod: -.05 } }); if (!i && S.s.dan) { if (qua(.2)) { ke("bao", { loai: "nhin" }); tieng("laotoi", .5, .5); } } if (S.s.dan && qua(.1)) tieng("dap", .4, .5 + .1 * i); glow(b0 - .9, -.2, 1.3, .4 + 1.2 * S.s.q, C.sanho, .5); cam(S.s.q); return; }
              if (S.s.hong) { nhin(b0 - 2.6 * min(1, S.s.t * 2), { st: "lao", loai: "lao" }); vang(x0 - 4, 0); ngaM(x0 - 4, 0); return; }
              const w = out(S.s.t / .5), v = out(doan(S.s.t, .2, .7)); if (qua(0)) { tieng("dap", .8, 1 + .1 * i); quad(1, x1, 0, .15, .3, 2.4 + .7 * i, .4, C.ngoc, .9, true); da(x1 + .4, 0, 8); } nhin(lerp(b0, b1, v), { z: .15 * sin(PI * v) }); meoO(lerp(x0, x1, w), 0, .35 * sin(PI * w), PH, { p: { ...S.TU.quy, eye: 1, nod: -.1 } }); if (i === 2 && S.s.t > .7) { const e = vaoN((S.s.t - .7) / .5); nhin(lerp(b1, x0 + .6, e), { st: "loang", cuiDau: .6 * e }); if (qua(1.2)) { da(x0 + .6, 0, 30); tieng("damda", .9, .9); } } cam(1);
            }),
            () => {
              const x = -3.4, mx = -5.9;
              if (S.s.cho) { de(x, { st: "loang", cuiDau: .5 }); meoO(mx, 0, 0, PH, { p: { ...S.TU.thu(1.4 * S.s.q), nod: .5 } }); chuanBi(); may("y", [mx - 2.6 + .4 * S.s.q, -3.4, .8], [x, 0, .9], 56 - 8 * S.s.q, { lia: .4, net: .1, nghieng: -.05 }); return; }
              if (S.s.hong) { de(x, { st: "gam" }); vang(-9.4, 0); ngaM(-9.4, 0); return; }
              const t = S.s.t; if (t < .3) { const w = vaoN(t / .3); de(x, { st: "loang", cuiDau: .5 }); meoO(lerp(mx, x - 1.3, w), 0, .2, PH, { p: cui }); vet(0, S.m.x, 0, .8, .8, mauKhi()); vach(1, 1); may("y2", [mx - 1, -4.4, .8], [x, 0, .9], 68, { net: 0, nghieng: .06 }); return; }
              if (S.s.don === 2) { chot(x - .6, -.4, 1.0, 1.6, MAY); da(x, 0, 60); tieng("songda", 1, .8); }
              const v = out((t - .3) / 1.4); de(x + 8 * v, { st: "choang", z: 3.0 * sin(PI * v), a: -PH + TAU * ease(v) }); meoO(x - 1.3 + .5 * v, 0, 0, PH, { p: S.TU.quy }); if (t < 1.2) { nut(x, 0, 1.6); quad(1, x, 0, .15, .5, 4 + 14 * t, .2, MAY, .7, true); } may("y3", [x - 3.4 - v, -7.0, 1.4], [x + 2.4 + 2 * v, 0, 1.4], 60, { lia: .2, net: .04 });
            },
          ],
        },

        ket: [
          // 1. hold K: stand still staring mid-bridge, no butting
          () => {
            const q = S.s.dan ? 0 : S.s.cho ? S.s.q : 1, u = S.s.dan ? ease(S.s.t / 1.8) : 1;
            if (S.s.hong) { truot(() => de(.4, { st: "lao", loai: "lao", k: 1, fired: true }), -6); return; }
            const bx = lerp(4, 1.6, u); de(bx, { st: u < 1 ? "nghi" : "nhin", loai: u < 1 ? "" : "nhin", k: 1, fired: true, cuiDau: .2 + .3 * q }); meoO(-1.6, 0, 0, PH, { p: { ...S.TU.quy, eye: 1, nod: .1 * q, puff: 1 + .2 * q } }); nut(0, 0, .4 + 1.4 * q); if (S.s.dan && qua(.4)) tieng("laotoi", .5, .4);
            if (random() < .3) hat(rnd(3), rnd(3), .1, 0, 0, .8 + q, DA, .12, 1.4, 0); if (S.s.cho && S.s.k.held) { CAM.sh = max(CAM.sh, .12 * q); glow(0, 0, .2, 1 + 3 * q, TIM, .3 * q); }
            if (S.s.dan) may("a", [0, -13 + 4 * u, 6.0 - 4.4 * u], [0, 0, .9], 50, { net: .2 }); else xoayM("a2", [0, 0, 1.1], -.9 * q, 9 - 3.4 * q, 1.6 - .5 * q, 46 - 6 * q, { lia: .7, net: 0 });
          },
          // 2. 3. back one, back two: a ring of stones lights up each step, the other presses forward
          ...[0, 1].map(i => () => {
            const x0 = -1.6 - 1.4 * i, x1 = x0 - 1.4, b0 = 1.6 - 1.3 * i, b1 = b0 - 1.3;
            const nhin = (x, o = {}) => de(x, { st: "nhin", loai: "nhin", k: 1, fired: true, cuiDau: .5 + .1 * i, ...o });
            const cam = w => i ? may("c", [b0 + 2.4 - .3 * w, -1.2, 2.4], [x0 - .4, 0, .6], 44, { net: .25, nghieng: -.08 }) : may("b", [x0 - 2.0, -5.2, 2.6 - .5 * w], [.2, 0, .8], 48, { net: .2, nghieng: .06 });
            for (let j = 0; j <= i; j++) quad(1, -1.6 - 1.4 * j, 0, .1, 2.2, 2.6, .05, C.ngoc, .5, true);
            if (S.s.hong) { truot(() => nhin(b0, { st: "lao", loai: "lao" }), x0 - 4); return; }
            if (S.s.cho) { nhin(b0, { z: .08 * abs(sin(S.t * 6)) * S.s.q }); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, eye: 1 - .6 * S.s.q, nod: -.05 } }); nut(0, 0, 1.6); glow(b0 - .9, -.2, 1.3, .5 + S.s.q, C.sanho, .5); cam(S.s.q); return; }
            const w = out(S.s.t / .45), v = out(doan(S.s.t, .2, .7)); if (qua(0)) { tieng("dap", .9, .9 - .1 * i); quad(1, x1, 0, .15, .3, 3.4, .6, C.ngoc, 1, true); da(x1 + .5, 0, 10); } meoO(lerp(x0, x1, w), 0, .4 * sin(PI * w), PH, { p: { ...S.TU.quy, eye: 1, nod: -.1 } }); nhin(lerp(b0, b1, v), { z: .2 * sin(PI * v) }); nut(0, 0, 1.6); cam(1);
          }),
          // 4. back three: it loses momentum and falls where you just stood; only one spotted goat remains, asks into the empty space and waits
          () => {
            const x0 = -4.4, x1 = -5.8, bx = -1.0;
            const nhin = (x, o = {}) => de(x, { st: "nhin", loai: "nhin", k: 1, fired: true, cuiDau: .65, ...o });
            if (S.s.hong) { truot(() => nhin(bx, { st: "lao", loai: "lao" }), x0 - 4); return; }
            if (S.s.cho) { nhin(bx + .12 * sin(S.t * 30) * S.s.q); meoO(x0, 0, 0, PH, { p: { ...S.TU.quy, eye: 1 - .9 * S.s.q, nod: .05 } }); nut(0, 0, 2); for (let j = 0; j < 3; j++) quad(1, -1.6 - 1.4 * j, 0, .1, 2.2, 2.6, .05, C.ngoc, .5, true); may("d", [x0 - 3.0 + .5 * S.s.q, -4.4 + 1.0 * S.s.q, 1.3], [bx - .8, 0, 1.0], 46 - 8 * S.s.q, { lia: .7, net: .25, nghieng: .06 * S.s.q }); return; }
            const t = S.s.t;
            if (t < 1.2) { const w = out(t / .45), v = vaoN(doan(t, .4, 1.2)); meoO(lerp(x0, x1, w), 0, .5 * sin(PI * w), PH, { p: { ...S.TU.quy, eye: 1 } }); nhin(lerp(bx, x0, v), { st: v > .05 ? "lao" : "nhin", loai: v > .05 ? "lao" : "nhin", z: 1.2 * sin(PI * v), cuiDau: .65 }); if (qua(0)) { tieng("dap", 1, .7); quad(1, x1, 0, .15, .3, 4, .7, C.ngoc, 1, true); } if (v > .1) vet(1, S.b.x, 0, S.b.z + .8, .5, TIM); may("e", [x0 - .6, -7.2, 1.2], [x0 + .6, 0, 1.0], 52, { lia: .2, net: .05 }); return; }
            const v = t - 1.2, nhap = ease(doan(v, 1.2, 2.6));
            if (S.s.don === 2) { cuNang(x0, -.3, .8, MAY, 1.4); da(x0, 0, 70); quad(1, x0, 0, .15, .5, 14, .9, MAY, .9, true); tieng("songda", 1, .7); }
            if (v < 2.6) {
              de(x0, { st: "loang", cuiDau: .6 * (1 - nhap) }); meoO(lerp(x1, x0, nhap), 0, .5 * sin(PI * nhap), PH, nhap > 0 ? { st: "di", spd: 2 } : { p: { ...S.TU.quy, eye: 1, nod: -.1 } }); if (v < 1.4) nut(x0, 0, 2 - v);
              if (v > 1.6) { glow(x0, 0, .9, 1 + 5 * doan(v, 1.6, 2.6), MAY, .9); for (let i = 0; i < 4; i++) { const a = S.t * 6 + i * TAU / 4; hat(x0 + cos(a) * 1.8, sin(a) * 1.8, .4 + 1.6 * random(), -cos(a) * 3, -sin(a) * 3, .4, i % 2 ? DEN : MAY, .34, .6, 0); } }
              may("f", [x0 - 2.4 + .4 * v, -6.0, 1.6], [x0, 0, .9], 48, { lia: .5, net: .2 }); return;
            }
            // merged into one: the player leaves the frame, the spotted goat stands in the old spot
            meoO(-60, 30, 0, PH, { p: S.TU.quy });
            if (qua(3.8)) { quad(3, x0, -.4, .9, 1, 9, .8, MAY, 1); burst(x0, 0, 1, 70, MAY, { v: 6, s: .24, l: 1.4, g: -1 }); tieng("hoanhao", .9, .6); flash.a = max(flash.a, .3); }
            const hoi = v > 4.6, doi = v > 6.8;
            de(x0, { st: "yen", long: 2, a: PH * (hoi ? 1 : lerp(-1, 1, ease(doan(v, 3.2, 4.4)))), cuiDau: hoi && !doi ? -.3 + .06 * sin(v * 9) : doi ? .1 : .35 });
            if (hoi && !doi && random() < .3) hat(x0 + 1.5 + rnd(.2), rnd(.2), 1.2 + rnd(.1), 1.4, rnd(.2), .2, MAY, .16, .9, 0);
            if (qua(5.9)) tieng("hien", .45, .8); if (qua(9.4)) tieng("nosen", .5, .6);
            if (random() < .12) hat(rnd(9), rnd(6), 1 + 3 * random(), -.7, .1, -.05, [1, .90, .70], .09, 3, 0, 0);
            if (v < 4.6) may("g", [x0 + 1.4, -4.8, 1.3], [x0 + .2, 0, 1.0], 46, { lia: .8, net: .35 }); else if (v < 6.8) may("h", [x0 - 3.4, -3.0, 1.7], [x0 + 3, 0, 1.0], 48, { lia: 1.2, net: .35 }); else may("i", [x0 - 1.0 - .2 * (v - 6.8), -7.4 - 1.4 * (v - 6.8), 1.6 + .5 * (v - 6.8)], [x0 + 2.4, 0, 1.0], 50, { lia: 1.4, net: .2 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
