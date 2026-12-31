/* Cinematic script for the Rat chapter (playing the Rat). How to write: kichban/README.md.
   The three foes are drawn in rat_finale3d.js (outside the giap frame), so bo() doesn't take `b:`; custom fields (go, toc…) are set straight on S.b after bo(). */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, NE, NHAY, BAT, LACH, LIEN, HAT, TRA, GAT, CHUONG, GIU, XOAY, DAM, LAO, mua, CK, TICH, DON, CHAM } = R;
  const tra = (vao, label) => ({ ...TRA(vao), label });

  /* ============================================================ Twelve Ledger Pieces: the wooden hand
     slams down → sweeps across → lanterns fall → rapid grabs → snatches the rat. Finisher: lure the hand into the mud, gnaw the wrist pin, whistle the pack, yank the last piece; the hand recoils skyward and the ledger reassembles with exactly two tooth holes. */
  R.them("manh", {
    kt: { R: 1.6, H: 1.0, Z: 0, X: 2.6, M: 1.5, xa: 6.2, khi: 2.6, nz: 1.8, dan: "trang" },
    hoi: [
      { id: "manh_dap", pha: 1, mau: .16, nhip: [NE(1.7, "LẶN!"), LIEN("GẶM MẢNH!")] },
      { id: "manh_vet", pha: 1, mau: .17, nhip: [NHAY(1.8), J("NGOẠM!", .5, .95, 1.8, [[.3, 2, 1]], { cham: [[0, .28, .45]], hut: .2 }), CHUONG("SAI CHUỘT!")] },
      { id: "manh_den", pha: 2, mau: .17, nhip: [L("LUỒN!", 1.9, 1.0, 1.4, { hut: .08 }), tra(.2, "ĐÁ ĐÈN!"), J("ĐÁ ĐÈN NỮA!", .15, .85, 1.7, [[.45, 3, 2]], { hut: .1 })] },
      { id: "manh_chup", pha: 2, mau: .16, nhip: [L("LÁCH TRÁI!", 1.3, .9, .6, { hut: .1 }), L("LÁCH PHẢI!", .12, .8, .6, { hut: .1 }), K("CẮN CỔ TAY!", .3, .95, 2.3, [...mua(.35, 5, .14), [1.2, 5, 2]], { hut: .2 })] },
      { id: "manh_tom", pha: 3, mau: .19, nhip: [GIU(1.7), BAT(.4), { ...LAO, label: "CẮN BỔ XUỐNG!" }] },
    ],
    ket: [CK("L", "NHỬ NÓ!", 2.6, 1.0, 2.0, [[.75, 1, 2]], { cham: [[.1, .5, .5]] }), DON("J", "GẶM ĐỨT CHỐT!", .7, .9, [[.1, 2, 2]]), CK("K", "HUÝT GỌI ĐÀN!", .6, 1.0, 2.2, [[.5, 2, 2]]), CK("J", "GIẬT MẢNH CUỐI!", .6, 1.0, 9.2, [[.3, 3, 2], [2.4, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "LẶN!": "DIVE!", "GẶM MẢNH!": "GNAW THE PAGE!", "NGOẠM!": "SNATCH IT!", "SAI CHUỘT!": "SEND THE MICE!", "LUỒN!": "WEAVE THROUGH!", "ĐÁ ĐÈN!": "KICK THE LANTERN!", "ĐÁ ĐÈN NỮA!": "KICK ANOTHER!", "LÁCH TRÁI!": "DODGE LEFT!", "LÁCH PHẢI!": "DODGE RIGHT!", "CẮN CỔ TAY!": "BITE THE WRIST!", "CẮN BỔ XUỐNG!": "DIVE-BITE!", "NHỬ NÓ!": "BAIT IT!", "GẶM ĐỨT CHỐT!": "GNAW OUT THE PEG!", "HUÝT GỌI ĐÀN!": "WHISTLE FOR THE MICE!", "GIẬT MẢNH CUỐI!": "RIP OUT THE LAST PAGE!" },

    canh: S => {
      const { bo, ke, keu, song, ne, lien, chuong, giu, laoX, truot, chot, ngoi, nuocXe, may, xoayM, vaiM, meoO, chay, cu, cuNang, nuocVo, cot, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, hoaMua,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, vong, flash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, vaoN, doan, TU } = S;
      /** place the hand; go: sweep direction when st = "vet" */
      const tay = (x, o = {}) => { S.b.go = o.go ?? -PH; bo(x, o); };      // these three are built right inside bo(): custom fields must be set first
      /** ledger pieces on the field: ds = [[index, x, y, z, angle]]; unlisted pieces are hidden. 2, 5, 9 are chests; 3, 6, 10 hover; 11 is held in the hand */
      const san = ds => { const M = S.A.manh; if (!M) return; if (S.A.fo) S.A.fo.s = null; for (const q of M) q.het = true; for (const [i, x, y, z = 0, a = i] of ds) Object.assign(M[i], { het: false, x, y, z, a, rung: 0 }); };
      const pho = () => [[0, -1, 3.4], [2, 6.5, 3], [3, 1.5, 4, 1.8], [4, -7, 4], [7, 8, -2]];
      const nguc = (x, z = 0) => [11, x, 0, z];
      /** falling wooden lantern; u 0→1 is touchdown */
      const den = (i, x, y, u) => S.A.h.push({ k: "tron", src: "denroi", id: 20 + i, x, y, r: 1.6, t: u, T: 1, no: false });
      const moc = (n, x, y, z) => { for (let i = 0; i < n; i++) hat(x + rnd(1.2), y + rnd(1), z + rnd(.6), rnd(5), rnd(5), 3 + 3 * random(), i % 2 ? [.72, .46, .2] : [.6, .1, .06], .2, .7, -13); };

      return {
        ra: w => { const z = w < .9 ? 24 * (1 - out(w / .9)) + 6 : w < 1.5 ? 6 * (1 - vaoN((w - .9) / .6)) : 0; const dap = w >= 1.5; san([...[0, 1, 4, 7, 8].map((i, j) => { const u = out((w - .1 * j) / 1.2); return [i, lerp(4, -6 + 3.4 * j, u), lerp(0, (j % 2 ? 3 : -1.5), u), 4 * sin(PI * u)]; }), nguc(4.6, z)]); tay(4.6, { st: dap && w > 1.9 ? "gam" : "dap", k: clamp(w / 1.5), z }); if (qua(3.6)) { ke("tayxuong2", { x: 4.6, y: 0 }); nuocVo(4.6, 0, .6); tieng("damda", 1, .6); } if (qua(2.1)) ke("vai"); if (qua(4.0)) keu(.7); },

        hoi: {
          manh_dap: [
            ne("lach", { may: u => may("a", [-7.6 + .8 * u, -6.2, .8 + .4 * u], [1.0, 0, 3.4 - u], 66, { net: .06, nghieng: .08 }), dan: u => { san([...pho(), nguc(3.6, 8.5)]); tay(3.6, { st: "dap", k: u * .5, z: 8.5 + 1.5 * u }); if (qua(.2)) ke("ngam"); },
              toi: q => { const x = lerp(3.6, -3.6, ease(min(1, q * 1.4))), z = q < .65 ? 10 : 10 * (1 - ((q - .65) / .35) ** 1.6) + .6; san([...pho(), nguc(x, z)]); tay(x, { st: "dap", k: .55 + .4 * q, z }); quad(1, -4, 0, .1, 3.4, 3.4, .05, C.sanho, .35 + .4 * q, true); }, qua: T => { san([...pho(), nguc(-4)]); tay(-4, { st: T < .5 ? "dap" : "met", k: 1, fired: true }); if (qua(0)) { ke("tayxuong2", { x: -4, y: 0 }); tieng("damda", 1, .6); moc(12, -4, 0, 1); } } }),
            lien({ x: 3.4, lia: true, cho: (q, u) => { const x = lerp(-4, 3.4, ease(u * 1.6)); san([...pho(), nguc(x)]); tay(x, { st: "met" }); }, meo: (q, u) => { if (u < 1) chay(lerp(-4.6, -1.4, ease(u)), -.6 * sin(PI * u), PH, .8); else meoO(-1.4, 0, 0, PH, { p: TU.thu(q) }); } })],

          manh_vet: [
            ne("nhay", { may: u => may("v", [-9.5, -4.5 + 2 * u, .7], [1.5, 0, 1.4], 64, { net: .04, nghieng: -.1 }), dan: u => { san([...pho(), nguc(7, 5 * (1 - u))]); tay(7 + u, { st: "vet", k: u, z: 5 * (1 - ease(u * 1.3)), go: -PH + .5 * (1 - u) }); if (qua(.15)) ke("ngam"); if (random() < u) splash(8 + rnd(1), rnd(2), .8); },
              toi: q => { const x = lerp(8, -3.4, q ** 1.5); san([...pho(), nguc(x)]); tay(x, { st: "vet", k: 1, fired: true }); nuocXe(x + 1, 1.4); }, qua: T => { const x = -3.4 - 17 * T; san([...pho(), nguc(x), [6, -4 - 2 * T, .6, 1.5 + 9 * T]]); tay(x, { st: "vet", k: 1, fired: true }); if (x > -14) nuocXe(x + 1, 1.2); if (qua(0)) { ke("quettay"); tieng("cao2", 1, .6); } } }),
            // snatch the ledger piece just swept into the air
            () => { const s = S.s, p = [-1.2, -.4, 4.6], tayQ = () => tay(6.5, { st: "met" });
              if (s.cho) { const u = s.dan ? out(s.t / s.nh.vao) : 1, z = lerp(8, 4.8, u) + .3 * s.q; san([[0, -1, 3.4], [2, 6.5, 3], [6, p[0] + .9, p[1], z + .3 * sin(S.t * 5), S.t * 3], nguc(6.5)]); tayQ(); meoO(-3.8, -.4, 0, PH, { p: TU.thu(1.3 * s.q) }); chuanBi(); may("n", [-7.2 + .6 * s.q, -3.4, .6], [.2, 0, 3.0 + .4 * s.q], 60 - 6 * s.q, { lia: .4, net: .1, nghieng: -.07 }); return; }
              if (s.hong) { san([nguc(6.5)]); truot(tayQ, -7); return; }
              const u = out(s.t / .3); tayQ(); san(s.t < .3 ? [[6, p[0] + .9, p[1], 4.8 + .3], nguc(6.5)] : [nguc(6.5)]); const d = doan(s.t, .45, 1.1);
              meoO(lerp(-3.8, p[0], u) + 1.6 * d, p[1], p[2] * u * (1 - d * d) + .1, PH, d < 1 ? { p: s.t < .3 ? TU.bo : TU.da, spin: -TAU * ease(doan(s.t, .35, 1.0)) } : { p: TU.dap }); vet(0, S.m.x - .3, S.m.y, S.m.z + .4, .4, mauKhi());
              if (s.don === 1) { ke("nhat", { x: p[0] + .5, y: p[1], z: p[2] + .5, n: 6, i: 6, kieu: "bay" }); cu(p[0] + .5, p[1] - .3, p[2] + .4, C.kim, 1); tieng("trungnang", .9, 1.5); } if (qua(1.1)) splash(S.m.x, S.m.y, 1.2);
              xoayM("n2", [-.8, -.2, lerp(3.8, 1.6, ease(d))], -.7 + .5 * ease(s.t / 1.6), 6.0, lerp(2.6, 1.0, ease(d)), 56, { lia: .15, net: .08 }); },
            chuong({ cho: x => { san([[2, 6.5, 3], nguc(x)]); tay(x, { st: "met" }); } })],

          manh_den: [
            // rain of lanterns: the rat weaves between the red circles
            () => { const s = S.s, bay_ = () => tay(5, { st: "denroi", k: 1, z: 11 }); const vt = [[-4, -.2], [-2, 1.4], [-6, -1.6], [-.5, -1.4], [-4.5, 2.2], [1.2, .6]];
              if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1; san([...pho(), nguc(5, 11)]); bay_(); if (s.dan && qua(.3)) { keu(.6); ke("ngam"); } vt.forEach(([x, y], i) => den(i, x, y, clamp(.15 + .55 * u - i * .05 + .12 * s.q))); meoO(-6, -.3, 0, PH, { p: TU.thu(s.q) }); may("d1", [-10.5 + .8 * s.q, -4.6, 1.3], [-1.5, 0, 4.2 - 1.6 * s.q], 68, { lia: .45, net: .05, nghieng: .09 }); return; }
              san([nguc(5, 11)]); bay_();
              if (s.hong) { vt.forEach(([x, y], i) => den(i, x, y, min(.99, .7 + s.t * 2))); truot(bay_, -8); return; }
              const u = doan(s.t, 0, 1.0), k = u * 3, i = min(2, k | 0), f = ease(k - i), P = [[-6, -.3], [-3.2, -1.5], [-4.8, 1.3], [-3.4, .1]]; vt.forEach(([x, y], j) => { const t0 = .06 + .12 * j; if (s.t < t0) den(j, x, y, .75 + .24 * s.t / t0); if (qua(t0)) { quad(1, x, y, .2, .4, 4.2, .3, C.lua, .9, true); burst(x, y, .5, 18, [1, .5, .15], { v: 7, up: 1.4, s: .22, l: .6 }); splash(x, y, 1.1); CAM.sh = max(CAM.sh, .35); tieng("damda", .5, 1.4); } });
              const X = lerp(P[i][0], P[i + 1][0], f), Y = lerp(P[i][1], P[i + 1][1], f); if (u < 1) { chay(X, Y, PH + .5 * (P[i + 1][1] - P[i][1] > 0 ? -1 : 1), 1.3); vet(0, X - .4, Y, .6, .6, mauKhi()); } else meoO(-3.4, .1, 0, PH, { p: TU.thu(.4) });
              xoayM("d2", [X + 1, Y, 1.1], -1.35 + .5 * u, 5.4, 1.5 + .8 * u, 66, { lia: .12, net: .04, nghieng: .1 * sin(s.t * 8) }); vach(.4, 1); },
            // kick a lantern back up into the finger joints
            ...[0, 1].map(n => () => { const s = S.s, H = [3.6, 0, 3.4 + n], p0 = [-2.6, n ? 1 : -.6, 2.0 + n * .8], boss = () => tay(5, { st: n ? "met" : "denroi", k: 1, z: n ? 2.2 : 4 });
              if (s.cho) { const q = s.dan ? 0 : s.a, u = q ** 1.2; san([nguc(5, n ? 2.2 : 4)]); boss(); den(9, lerp(.5, p0[0], u), p0[1] * u, lerp(.45, .93, u)); meoO(-3.6, p0[1], n * .6 * s.q, PH, { p: n ? { ...TU.che, puff: 1 + s.q * .5 } : TU.thu(s.q) }); chuanBi(); may("e" + n, [-7.0, -3.0 + 5.4 * n, .9 + n], [1.0, 0, 2.8], 60, { lia: .3, net: .08, nghieng: n ? -.07 : .07 }); return; }
              san([nguc(5, n ? 2.2 : 4)]); if (s.hong) { truot(boss, -8, p0[1]); return; }
              const at = n ? .45 : .5, u = doan(s.t, 0, at); if (s.t < at) { boss(); const x = lerp(p0[0], H[0], u), y = lerp(p0[1], 0, u), z = lerp(p0[2], H[2], u) + 1.4 * sin(PI * u); glow(x, y, z, 3.2, C.lua, .8); glow(x, y, z, 1.2, C.kim, 1); vet(1, x, y, z, .7, C.lua); } else tay(5 + .5 * out((s.t - at) * 3), { st: "loang", z: n ? 2.2 - 2.2 * out((s.t - at) * 1.6) : 4 });
              if (qua(0)) { slash(p0[0] + .2, p0[1] - .2, p0[2], 1.5, n ? -.7 : .9, C.kim, n ? -1 : 1); cu(p0[0] + .3, p0[1], p0[2], C.lua, .9); tieng("trungnang", .7, 1.6); } if (s.don >= 0) { cuNang(...H, C.lua, n ? 1.2 : .8); moc(n ? 22 : 10, ...H); if (n) { splash(5, 0, 2); tieng("songda", .8, 1.1); } }
              meoO(-3.6 + .4 * out(s.t * 4), p0[1], (n ? 2.0 : 1.4) * sin(PI * doan(s.t, 0, .6)), PH, s.t < .6 ? { p: TU.da, spin: (n ? 1 : -1) * TAU * ease(doan(s.t, 0, .55)) } : { p: TU.dap });
              if (s.t < at) may("e" + n + "b", [-5.6, -4.2 + 5 * n, 1.6], [1.0 + 2 * u, 0, 3.0], 64, { lia: .14, net: .04 }); else xoayM("e" + n + "c", [3.6, 0, H[2] - .8], -.5 + .3 * ease(s.t / 1.5) - .5 * n, 7.2, 1.4, 58, { net: .08, nghieng: -.04 }); })],

          manh_chup: [
            ...[0, 1].map(n => () => { const s = S.s, x0 = -3.4, y0 = n ? -1.3 : 0, y1 = n ? 1.2 : -1.3, boss = (x, y, z, k, f) => tay(x, { st: "chup", y, z, k, fired: f });
              if (s.cho) { const q = s.dan ? 0 : s.a, z = s.dan ? lerp(9, 5.5, ease(s.t / s.nh.vao)) : lerp(5.5, 2.4, q ** 1.8), x = x0 + (n ? -.3 : .3); san([...pho(), [11, x, y0, z]]); boss(x, y0, z, s.dan ? .2 : .4 + .35 * q); if (s.dan && qua(.1)) ke("ngam"); quad(1, x, y0, .1, 2.6, 2.6, .05, C.sanho, .3 + .5 * q, true); meoO(x0, y0, 0, PH, { p: TU.thu(s.q) });
                if (n) may("g1", [x0 + 4.4, -4.6, .9], [x0 - .4, -.4, 1.8], 60, { lia: .2, net: .06, nghieng: -.08 }); else may("g0", [x0 - 3.6, -4.4, 2.8 - 1.4 * s.q], [x0 + .6, -.2, 1.8], 62, { lia: .4, net: .06, nghieng: .07 }); return; }
              const x = x0 + (n ? -.3 : .3); if (s.hong) { san([[11, x0, y0, .2]]); boss(x0, y0, .2, 1, true); truot(() => boss(x0, y0, .2, 1, true), x0 - 4); return; }
              san([...pho(), [11, x, y0, 0]]); boss(x, y0, max(0, 2.4 - s.t * 30), 1, true); if (qua(.07)) { ke("tayxuong2", { x, y: y0 }); tieng("damda", 1, .9); }
              const u = out(s.t / .3); meoO(x0 + (n ? .6 : -.4) * u, lerp(y0, y1, u), 1.0 * sin(PI * min(1, u)), PH, { p: { ...TU.thu(.6), roll: (n ? .9 : -.9) * sin(PI * u) } }); vet(0, S.m.x, S.m.y, S.m.z + .4, .4, mauKhi()); if (qua(0)) tieng("ne", 1, 1.1 + .2 * n);
              if (n) may("g1b", [x0 + 3.8, -5.0, 1.4], [x0, .2, 1.3], 62, { net: .04, nghieng: .06 }); else may("g0b", [x0 - 3.2, -5.0, 1.2], [x0 + .4, -.4, 1.2], 60, { net: .04, nghieng: -.05 }); }),
            // hand stuck in mud: bite up along the wrist
            () => { const s = S.s, boss = o => tay(2.6, { st: "met", ...o });
              if (s.cho) { san([nguc(2.6)]); boss(); meoO(lerp(-3.4, -.4, ease(s.dan ? s.t / s.nh.vao : 1)), -.8, 0, PH, { p: TU.thu(1.3 * s.q) }); chuanBi(); may("h", [-4.2 + .8 * s.q, -4.0, .5], [2.6, 0, 3.2], 58, { lia: .45, net: .1, nghieng: .06 }); return; }
              san([nguc(2.6)]); if (s.hong) { truot(() => boss({ st: "gam" }), -7); return; }
              const tc = 1.2; if (s.t < tc) { boss({ x: rnd(.05) }); const u = doan(s.t, 0, .3), k = doan(s.t, .3, tc), a = k * 11, X = 2.6 + 1.9 * cos(a + PI), Y = 1.7 * sin(a + PI) - .2, Z = lerp(1.0, 7.4, k); if (u < 1) meoO(lerp(-.4, .7, u), lerp(-.8, -.2, u), u, PH, { p: TU.bay }); else { meoO(X, Y, Z, PH - a, { p: TU.dam }); vet(0, X, Y, Z + .3, .5, mauKhi()); }
                if (s.don === 0) { cu(S.m.x, S.m.y - .4, S.m.z + .4, C.kim, .8); moc(6, S.m.x, S.m.y, S.m.z); tieng("cao1", .6, 1.6); } xoayM("h2", [2.6, 0, max(1.6, Z - .6)], -1.3 + 2.0 * k, 7.4, max(.8, Z - 1.4), 60, { lia: .2, net: .06, nghieng: .08 * sin(a) }); return; }
              const d = s.t - tc; boss({ st: "loang", z: 3 * sin(PI * clamp(d / .7)) }); if (s.don === 2) { cuNang(1.6, -1.2, 5.4, mauKhi(), 1.2); moc(26, 2.6, 0, 4); ke("nhat", { x: 2.6, y: -1.2, z: 1.2, n: 8, i: 11, kieu: "chan" }); }
              const r = doan(d, 0, .7); meoO(lerp(1.0, -3.0, r), -.4, 7 * (1 - r * r), PH, r < 1 ? { p: TU.da, spin: -TAU * 2 * ease(r) } : { p: TU.dap }); if (qua(tc + .7)) splash(-3, -.4, 1.6); may("h3", [-7.2, -4.8, 1.0], [.6, 0, 2.6 - d], 62, { lia: .2, net: .05 }); }],

          manh_tom: [
            // the hand comes down and traps the rat in its five fingers
            giu({ mx: -2, tx: -2, Rm: 8.2, boss: u => { const z = u < .5 ? lerp(10, 6, u * 2) : 6 * (1 - vaoN((u - .5) * 2)) + 2.3; san([...pho(), nguc(-1.7, z)]); tay(-1.7, { st: "chup", z, k: u, y: .2 }); if (qua(.2)) ke("ngam"); },
              ep: q => { const z = 2.3 - .5 + 1.0 * q + rnd(.07 * (1 + q)); san([nguc(-1.7, z)]); tay(-1.7, { st: q > .75 ? "loang" : "chup", k: .95, z, y: .2 }); moc(q > .5 ? 2 : 0, -2, -.6, z); if (random() < .2 + q) splash(-2 + rnd(2), rnd(2), .6); },
              vo: u => { const z = 2.8 + 8 * u; san([nguc(-1.7 + 4 * u, z)]); tay(-1.7 + 4.5 * u, { st: "loang", z, k: 1, vat: -.6 * sin(PI * u) }); if (qua(.12)) { moc(30, -2, -.2, 2.6); tieng("songda", .9, 1.3); } } }),
            ne("len", { nz: 5, toi: q => { san([nguc(2.4, 7)]); tay(2.4, { st: "dap", k: .4 + .3 * q, z: 7 + 3 * q }); }, qua: T => { san([nguc(2.4, 10)]); tay(2.4, { st: "dap", k: 1, z: 10 - 8 * min(1, T) }); if (qua(0)) { tieng("nhay", 1, 1.2); nuocVo(-4, 0, .4); } } }),
            laoX({ no: () => moc(34, 4.6, -.3, 1.4) })],
        },

        ket: [
          // 1. stand on a ledger piece and taunt, the hand slams down; the rat dives, the hand sinks into the mud
          () => { const s = S.s, x0 = -2.4; const cao = () => tay(3, { st: "dap", k: .4, z: 9 });
            if (s.cho) { const u = s.dan ? ease(s.t / 1.8) : 1, x = lerp(3, x0, ease(doan(u, .2, 1))), z = s.dan ? 9 + sin(S.t * 2) * .3 : lerp(9, 4.2, s.a ** 2); san([[0, x0 - 1.4, .9], [1, x0 + 1.3, -.8], [4, x0 + .4, 1.6], [3, x0 - .6, -1.5, 1], [11, x, 0, z]]); tay(x, { st: "dap", k: s.dan ? .3 : .3 + .45 * s.a, z }); if (s.dan && qua(.9)) keu(.6); if (u < .55) chay(lerp(-6, x0, u / .55), -.1, PH); else meoO(x0, -.1, 0, PH, { p: { ...TU.khoe, mouth: .5 + .5 * sin(S.t * 14), tilt: .25, turn: .4 } }); quad(1, x0, 0, .1, 3.6, 3.6, .05, C.sanho, .2 + .6 * s.q, true); may("k1", [x0 - 4.6 + 1.2 * s.q, -5.2, 2.6 - 1.8 * s.q], [x0 + .4, 0, 1.6 + 1.6 * s.q], 60, { lia: .45, net: .08, nghieng: .09 * s.q }); return; }
            if (s.hong) { san([[11, x0, 0, .2]]); truot(cao, x0 - 4); return; }
            const z = max(0, 4.2 - s.t * 9); san([[0, x0 - 1.4 - 5 * out(s.t), .9 + 2 * out(s.t), 4 * sin(PI * clamp(s.t))], [1, x0 + 1.3 + 4 * out(s.t), -.8 - 2 * out(s.t), 3.4 * sin(PI * clamp(s.t))], [11, x0, 0, z]]); tay(x0, { st: s.t < 1.0 ? "dap" : "met", k: 1, fired: true, z }); if (qua(.46)) { ke("tayxuong2", { x: x0, y: 0 }); nuocVo(x0, 0, .7); tieng("damda", 1, .55); }
            const u = out(s.t / .55); if (s.t < .9) meoO(lerp(x0, -5.6, u), -.1 - 1.2 * u, .9 * sin(PI * min(1, u)) - .5 * doan(s.t, .45, .6), PH, { p: { ...TU.bay, pitch: 1.5 } }); else meoO(-5.6, -1.3, -.5 * (1 - out(doan(s.t, .9, 1.3))) + .8 * sin(PI * doan(s.t, .9, 1.3)), PH, { p: s.t < 1.3 ? TU.vung : TU.thu(.5) }); if (s.don === 2) chot(x0 - .6, -1, 1.2, .9, C.kim); if (qua(.5) || qua(.92)) splash(-5.6, -1.3, 1.4);
            may("k1b", [x0 - 1.0 + .4 * s.t, -8.0, .55], [x0 - .8, 0, 1.6], 60, { lia: .15, net: .03, nghieng: -.04 }); },
          // 2. climb the wrist and gnaw the joint pin
          () => { const s = S.s, x = -2.4, held = s.cho && !s.dan, p = held ? clamp(s.k.pos) : 0;
            if (s.cho) { const u = s.dan ? ease(s.t / .7) : 1; san([nguc(x)]); tay(x + rnd(.03 + .1 * p), { st: "met", vat: -.12 * p }); meoO(lerp(-5.6, x - .55, u), lerp(-1.3, -1.15, u), lerp(0, 2.3, u) + sin(PI * u) + (held ? .12 * sin(S.t * 34) : 0), PH - .5, { p: { ...TU.dam, mouth: .5 + .5 * sin(S.t * 30) } }); if (held) { moc(p > .4 ? 3 : 1, x - .4, -1.3, 2.6); glow(x - .3, -1.3, 2.7, 1 + 2.4 * p, C.kim, .5 * p + .2); if (random() < .2) { cu(x - .3 + rnd(.3), -1.5, 2.6 + rnd(.3), C.kem, .4); tieng("cao1", .35, 1.8 + rnd(.3)); } CAM.sh = max(CAM.sh, .2 * p); }
              xoayM("k2", [x - .2, -.6, 2.5], -.95 + .7 * p, 6.2 - 2.4 * p, 2.9 - 1.0 * p, 58 - 6 * p, { lia: .5, net: .12, nghieng: .09 * p * sin(S.t * 3) }); return; }
            if (s.hong) { san([nguc(x)]); truot(() => tay(x, { st: "gam" }), -7); return; }
            san([nguc(x)]); tay(x, { st: "loang", z: 1.6 * sin(PI * clamp(s.t / .6)) }); const u = out(s.t / .7); meoO(lerp(x - .55, -5.4, u), lerp(-1.15, -.6, u), 2.3 * (1 - u) + 1.8 * sin(PI * u), PH, u < 1 ? { p: TU.da, spin: -TAU * ease(u) } : { p: TU.dap }); if (s.don === 2) { cuNang(x - .3, -1.3, 2.6, mauKhi(), 1.3, true); moc(36, x, -.6, 2.4); tieng("songda", .9, 1.4); } may("k2b", [x - 5.2, -5.0, 1.0], [x - .6, 0, 2.2], 60, { lia: .14, net: .05 }); },
          // 3. one whistle and the whole pack pours out to pin the hand down
          () => { const s = S.s, x = -2.4, chuot = -5.4; const boss = o => { san([nguc(x)]); tay(x, { st: "gam", ...o }); };
            if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1; san([nguc(x, 1.6 * u)]); tay(x, { st: "vao", z: 1.6 * u + rnd(.05), k: 1 }); meoO(chuot, -.6, 0, PH - .9, { p: { ...TU.khoe, pitch: -.3, nod: -.5 * s.q, mouth: .3 + .6 * s.q, puff: 1 + .5 * s.q } }); for (let i = 0; i < 3; i++) if (s.q > i * .28) vong(chuot + .3, -.8, .5, 1.2 + i * .7, .12, .25, C.kim); may("k3", [chuot - 1.4, -4.2 + .8 * s.q, .5], [chuot + 1.6, -.4, 1.5], 56 - 6 * s.q, { lia: .45, net: .12, nghieng: -.07 }); return; }
            if (s.hong) { truot(() => boss({ z: 1.6 }), chuot - 3); return; }
            if (qua(0)) { keu(1); tieng("hoanhao", 1, 1.8); ke("dayruot"); } const d = max(0, s.t - .5), de = 1.6 * (1 - out(d / .5)); san([nguc(x, de)]); tay(s.t < 1.3 ? x + rnd(.12) : x, { st: s.t < 1.3 ? "loang" : "met", z: de }); if (s.don === 2) { cuNang(x, -1, 1.6, C.kim, 1.1); splash(x, 0, 2.6); } meoO(chuot + .5 * out(s.t * 2), -.6, 0, PH - .3, { p: TU.khoe });
            if (s.t < 1.1) may("k3b", [x - 7.6, -6.8, 3.4], [x + .4, 0, 1.6], 64, { net: 0, nghieng: .07 }); else may("k3c", [x + 1.2 - .5 * s.t, -7.4, .7], [x - 1.0, 0, 1.5], 56, { lia: .4, net: .1 }); },
          // 4. yank the last piece; the hand recoils skyward, twelve pieces form a page with exactly two tooth holes
          () => { const s = S.s, x = -2.4; const boss = () => { san([nguc(x)]); tay(x, { st: "met" }); };
            if (s.cho) { boss(); meoO(x - 2.2 - .7 * s.q, -1.2, 0, PH - .25, { p: { ...TU.tu(.4), pitch: -.3 - .3 * s.q, puff: 1 + s.q } }); beam(x - 1.7 - .7 * s.q, -1.2, .5, x + .1, -1.2, .8, .05 + .06 * s.q, s.q > .7 ? C.sanho : C.kem); chuanBi(); if (random() < .4) splash(x - 2.6, -1.2, .6); may("k4", [x - 5.6 + 1.4 * s.q, -4.4, 1.0], [x - .6, -.6, .9], 56 - 8 * s.q, { lia: .45, net: .14, nghieng: .06 * s.q }); return; }
            if (s.hong) { truot(boss, x - 5); return; }
            const u = s.t;
            if (u < 2.4) { const w = vaoN(doan(u, .45, 2.2)), z = 34 * w; san(u < .3 ? [nguc(x)] : []); tay(x + 1.5 * w, { st: "loang", z, k: 1, vat: .25 * sin(u * 9) * (1 - w) });
              if (s.don === 2 && u < 1) { chot(x, -1.1, 1.0, 1.4, C.kim); moc(30, x, 0, 1); ke("nhat", { x, y: -1.2, z: 1, n: 12, i: 11, kieu: "chan" }); } const r = out(doan(u, .3, 1.0)); meoO(lerp(x - 2.9, -5.6, r), -1.2 + r, 2.4 * sin(PI * r), PH, r < 1 ? { p: TU.da, spin: -TAU * ease(r) } : { p: { ...TU.khoe, nod: -.6 } }); if (u > 1 && random() < .5) hat(x + rnd(2), rnd(2), z * .7, 0, 0, -3, C.kem, .14, 1.2, 0);
              if (u < 1) may("k4b", [x - 6.4, -5.4, 1.4], [x - .8, -.4, 1.6], 62, { net: 0, nghieng: -.08 }); else may("k4c", [-7.5, -7.0, .5], [x + 1, 0, lerp(2, 15, ease(doan(u, 1, 2.2)))], 68, { lia: .3, net: 0, nghieng: .05 }); return; }
            if (qua(2.45)) { tieng("nosen", .9, .8); san([]); }
            tay(14, { st: "nghi", y: 40, z: 40 }); const v = u - 2.4, gom = ease(doan(v, 1.4, 3.4)), M = [], cx = -3.4;
            // twelve pieces fall from above and arrange into a ring around the empty center of the field
            for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .5 * v * (1 - gom), r = lerp(4.2, 1.35, gom), z = lerp(8 + (i % 4), 0, out(doan(v, .1 * (i % 6), 1.6 + .1 * i))); M.push([i, cx + cos(a) * r, .4 + sin(a) * r * .8, z, gom > .9 ? a : i + v * (1 - gom)]); }
            san(M); if (v > 3.2) { const k = ease(doan(v, 3.2, 4)); quad(1, cx, .4, .06, 1.1, 1.1, .05, C.kim, .5 * k, true); for (const dx of [-.22, .22]) glow(cx + dx, .4, .2, .55 * k, C.trang, .9); if (qua(5.65)) { noSen2(cx, .4); } } if (v > 2 && random() < .35) hoaMua(cx, 0, 1, C.kim);
            const den_ = ease(doan(v, 3.6, 5.0)); if (v < 3.6) meoO(-5.9, -.6, 0, PH - .2, { st: "ngoi", p: { nod: -.3 * (1 - doan(v, 2, 3)) } }); else if (den_ < 1) chay(lerp(-5.9, cx - .9, den_), lerp(-.6, .1, den_), PH - .2, .4); else meoO(cx - .9, .1, 0, PH + .25, { st: "ngoi", p: { nod: v > 5.6 && v < 6.4 ? .35 : -.05, turn: .5 * ease(doan(v, 6.4, 6.9)), eye: v > 7 ? .2 : 1, mouth: v > 7 ? .8 : 0 } });
            if (qua(9.4)) { keu(1); ke("dayruot"); }
            if (v < 3.4) may("k4d", [cx - 2.0 + .5 * v, -6.8, 3.6 - .5 * v], [cx, .4, lerp(3.4, .5, ease(v / 3))], 56, { net: .1 }); else if (v < 6.4) may("k4e", [cx - 1.4 + .2 * (v - 3.4), -3.6, 2.6], [cx, .3, .2], 44, { lia: .7, net: .35 }); else xoayM("k4f", [cx - .5, .2, .9], -.3 + .1 * (v - 6.4), 5.6 + .5 * (v - 6.4), 1.4 + .35 * (v - 6.4), 52, { lia: .9, net: .18 });
          },
        ],
      };
      /** golden light bursts from the hole */
      function noSen2(x, y) { quad(3, x, y, .5, .3, 5, .9, C.kim, 1); burst(x, y, .2, 24, C.kim, { v: 4, up: 2.4, s: .18, l: 1.4, g: -2 }); tieng("hoanhao", .7, .8); }
    },
  });

  /* ============================================================ Lord Cat: a hollow wooden cat
     slaps both sides → pounce, belly booming hollow → palanquin charge → belly drumming and wedding firecrackers → belly opens to eat the offerings. Finisher: leap into the belly, gnaw the pins from inside, kick the door open so the offerings spill out, the lord topples over, "must be the wind". */
  R.them("quan", {
    kt: { R: 2.1, H: 1.9, Z: 0, X: 3.2, M: 4.3, xa: 8.2, khi: 3.8, nz: 2.6, dan: "dong" },
    hoi: [
      { id: "quan_tat", pha: 1, mau: .16, nhip: [GAT(1.5), LACH(.15), { ...DAM, label: "CẮN NGẬP RĂNG!" }] },
      { id: "quan_vo", pha: 1, mau: .17, nhip: [NHAY(1.8), J("TRÈO LÊN BỤNG!", .5, .95, 1.5, [[.5, 1, 1]], { hut: .15 }), K("GÕ BỤNG!", .35, .95, 2.3, [...mua(.15, 3, .28, 2), [1.15, 4, 2]], { hut: .2 })] },
      { id: "quan_kieu", pha: 2, mau: .17, nhip: [NHAY(2.0), J("CẮN ĐỨT BÁNH!", .4, .9, 2.4, [[.14, 3, 2], [1.0, 2, 2]], { cham: [[0, .14, .45]], hut: .2 }), CHUONG("SAI CHUỘT!")] },
      { id: "quan_trong", pha: 2, mau: .16, nhip: [NHAY(1.7), NHAY(.15), L("LUỒN PHÁO!", .9, 1.0, 1.3, { hut: .1 }), tra(.2, "ĐÁ TIỀN TRẢ!"), HAT] },
      { id: "quan_an", pha: 3, mau: .19, nhip: [GIU(1.7), K("SAI CẢ ĐÀN!", .4, .95, 2.8, [[.55, 4, 2], [1.5, 3, 2]], { cham: [[.3, .55, .45]], hut: .2 }), LAO] },
    ],
    ket: [CK("L", "CHUI VÀO BỤNG!", 2.6, 1.0, 1.5, [[.6, 1, 1]], { cham: [[.1, .5, .5]] }), DON("J", "GẶM CHỐT!", .7, .9, [[.1, 2, 2]]), CK("K", "ĐẠP CỬA BỤNG!", .6, .95, 2.0, [[.14, 3, 2]]), CK("K", "XÔ ĐỔ QUAN!", .7, 1.0, 9.4, [[.3, 3, 2], [1.7, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "CẮN NGẬP RĂNG!": "SINK YOUR TEETH!", "TRÈO LÊN BỤNG!": "CLIMB HIS BELLY!", "GÕ BỤNG!": "KNOCK ON IT!", "CẮN ĐỨT BÁNH!": "BITE OFF THE WHEEL!", "SAI CHUỘT!": "SEND THE MICE!", "LUỒN PHÁO!": "DUCK THE CRACKERS!", "ĐÁ TIỀN TRẢ!": "KICK THE COINS BACK!", "SAI CẢ ĐÀN!": "SEND THE WHOLE PACK!", "CHUI VÀO BỤNG!": "DIVE INTO HIS BELLY!", "GẶM CHỐT!": "GNAW THE PEG!", "ĐẠP CỬA BỤNG!": "KICK THE BELLY DOORS!", "XÔ ĐỔ QUAN!": "TOPPLE THE MAGISTRATE!" },

    canh: S => {
      const { bo, ke, keu, song, ne, hat_, tra: traK, chuong, gat, dam, giu, laoX, truot, chot, phao, xe, nuocXe, may, xoayM, meoO, meoLan, chay, cu, cuNang, nuocVo, cot, vet, khi, qua, mauKhi, vach, chuanBi, hoaMua, canMat,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, vong, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, vaoN, doan, TU } = S;
      /** place Lord Cat; toc: 1 moving jerkily; nh: step rhythm; s: which hand slaps; vat: leaning back */
      const meog = (x, o = {}) => { Object.assign(S.b, { toc: o.toc || 0, nh: o.nh || 0, wf: o.wf || 0 }); bo(x, o); };
      const rong = x => { if (random() < .5) hat(x - 2 + rnd(.6), rnd(.6), 2.3 + rnd(.6), -2, rnd(.5), rnd(.5), [.55, .16, .06], .2, .6, 0); };
      const go = (k = 1) => { ke("trong", { cuoi: k > 1 }); tieng("trong", .8, k > 1 ? .55 : .75); };
      const phaoDay = (i, x, y, u) => S.A.h.push({ k: "tron", src: "phao", id: 40 + i, x, y, r: 1.3, t: u, T: 1, no: false });
      const le = (x, y, z, n, v = 9) => { burst(x, y, z, n, C.kim, { v, up: 1.6, s: .34, l: 1.6, g: -11 }); burst(x, y, z, n * .5, [1, .25, .2], { v: v * .7, up: 1.4, s: .3, l: 1.4, g: -9 }); };
      const gio_ = k => { for (let i = 0; i < 3; i++) hat(rnd(9) - 4, rnd(5), .3 + 4 * random(), 9 * k, rnd(1), rnd(.5), i % 2 ? C.kem : [1, .3, .25], .18, 1.0, 0); };

      return {
        ra: w => { const u = ease(w / 1.5), x = lerp(12, 4.6, u); meog(x, { st: w > 1.65 ? "gam" : "vao", toc: w < 1.5 ? 1 : 0, wf: w * 2.6 }); if (w < 1.5) { if (random() < .5) hat(x + rnd(3), rnd(3), 5, rnd(.5), rnd(.5), -1, random() < .5 ? C.kim : [1, .3, .25], .18, 2, -.3); } for (const t of [2.45, 2.85, 3.25]) if (qua(t)) { ke("buocgo"); tieng("damda", .7, .7); } if (qua(3.8)) { ke("meogo"); keu(.7); } },

        hoi: {
          quan_tat: [
            gat(0, { toi: (x, u) => { meog(x, { st: "tat", k: .2 * u, s: 1, toc: 1, nh: (S.t * 2) % 1 }); }, dom: (x, i, k, f) => meog(x, { st: "tat", k, fired: f, s: 1 }), no: () => { ke("tat", { s: 1 }); tieng("cao1", .9, .7); } }),
            ne("lach", { may: u => may("t", [-3.4, -5.0, 4.6 - 1.4 * u], [.4, 0, 2.2], 62, { net: .06, nghieng: -.1 }), dan: u => { meog(2.6, { st: "tat", k: u, s: -1 }); }, toi: q => { meog(lerp(2.6, -.8, q ** 1.4), { st: "tat", k: 1, s: -1 }); slash(-3.4, -.4, 2.2 + 1.2 * (1 - q), .4 + 1.6 * q, PI - .3, C.sanho, -1, q * .8); }, qua: T => { meog(-.8, { st: "tat", k: 1, fired: true, s: -1 }); if (qua(0)) { ke("tat", { s: -1 }); tieng("cao2", 1, .6); } } }),
            dam],

          quan_vo: [
            ne("nhay", { xm: -3, nz: 4, may: u => may("v", [-10 + u, -6.4, 1.0], [1.4, 0, 3.0 + .8 * u], 62, { net: .05, nghieng: .06 }), dan: u => { meog(4.6, { st: "vo", k: u }); if (qua(.2)) keu(.6); }, toi: q => { const w = lerp(.1, 1, q); meog(lerp(4.6, -3, w), { st: "vo", k: 1, fired: true, z: 7 * sin(PI * w) + .01 }); quad(1, -3, 0, .12, 4.4, 4.4, .06, C.sanho, .4 + .4 * q, true); }, qua: T => { meog(-3, { st: "met" }); if (qua(0)) { ke("dapgo"); nuocVo(-3, 0, .8); tieng("damda", 1, .5); song(-3, 0, 1); } if (T < .7) song(-3, 0, 2 + 10 * T); }, hong: () => { meog(-3, { st: "gam" }); if (qua(0)) { ke("dapgo"); nuocVo(-3, 0, .8); } } }),
            // climb back up the wooden body, step by step
            () => { const s = S.s, x = 1.0, boss = o => meog(x, { st: "met", ...o });
              if (s.cho) { boss(); meoO(lerp(-4.6, -3.0, ease(s.dan ? s.t / s.nh.vao : 1)), -.4, 0, PH, { p: TU.thu(1.2 * s.q) }); chuanBi(); may("c", [-6.4 + .8 * s.q, -4.4, .5], [x - .4, 0, 3.0], 60, { lia: .5, net: .08, nghieng: -.06 }); return; }
              if (s.hong) { truot(() => boss({ st: "gam" }), -8); return; }
              boss(); const k = doan(s.t, 0, .9), P = [[-3, 0], [-1.6, 1.6], [-1.3, .9], [-1.5, 3.2]], i = min(2, k * 3 | 0), f = k * 3 - i; const X = lerp(P[i][0], P[i + 1][0], f), Z = lerp(P[i][1], P[i + 1][1], f) + .9 * sin(PI * f); if (k < 1) { meoO(X, -.8, Z, PH, { p: { ...TU.bay, pitch: .6 } }); vet(0, X - .3, -.8, Z + .3, .35, mauKhi()); } else meoO(-1.5, -.9, 3.2 + .05 * sin(S.t * 9), PH, { p: TU.dam });
              for (const t of [.3, .6]) if (qua(t)) { cu(P[t < .4 ? 1 : 2][0] + .4, -1, P[t < .4 ? 1 : 2][1], C.kem, .5); tieng("damda", .5, 1.6); } if (s.don === 1) { cu(-.9, -1.2, 3.4, C.kim, 1); tieng("trungnang", .7, 1.3); }
              xoayM("c2", [-.6, -.4, lerp(1.6, 3.4, k)], -1.0 + .55 * k, 7.0, lerp(.8, 3.6, k), 58, { lia: .2, net: .1 }); },
            // knock on the belly: it booms, completely hollow
            () => { const s = S.s, x = 1.0, boss = o => meog(x, { st: "met", ...o });
              if (s.cho) { boss(); meoO(-1.5, -.9, 3.2 + .08 * sin(S.t * 9), PH, { p: { ...TU.tu(s.q), pitch: .2 } }); glow(-.9, -1.4, 3.4, .5 + 1.6 * s.q, mauKhi(), .9); may("o", [-4.6 + .5 * s.q, -3.8, 3.6], [-.4, -.8, 3.2], 50, { lia: .35, net: .2, nghieng: .06 }); return; }
              if (s.hong) { truot(() => boss({ st: "gam" }), -8); return; }
              const tc = 1.15; if (s.t < tc) { const i = (s.t - .15) / .28 | 0, f = (s.t - .15) / .28 - i; boss(); meoO(-1.5 + .5 * sin(PI * clamp(f * 2)), -.9, 3.2, PH, { p: TU.dam }); if (s.don === 2) { go(1); quad(1, -.9, -1.1, 3.3, .3, 5 + i, .4, C.kim, .9); cu(-.9, -1.4, 3.3, C.kim, .8); rong(x); } xoayM("o2", [-.6, -.6, 3.1], -.9 + .35 * s.t, 6.0, 3.4, 54, { lia: .15, net: .15, nghieng: .04 * (i % 2 ? 1 : -1) }); return; }
              const d = s.t - tc, v = out(d / 1.0); meog(x + 2.4 * v, { st: "choang", z: 1.4 * abs(sin(PI * 2 * v)) * (1 - v), vat: .35 * sin(PI * v) }); if (s.don === 2) { go(2); cuNang(-.6, -1.2, 3.2, mauKhi(), 1.3, true); le(-.4, -1, 3.2, 26); }
              const r = doan(d, 0, .7); meoO(lerp(-1.5, -4.4, r), -.6, 3.2 * (1 - r * r) + .9 * sin(PI * r), PH, r < 1 ? { p: TU.da, spin: -TAU * ease(r) } : { p: TU.dap }); if (qua(tc + .7)) splash(-4.4, -.6, 1.3); may("o3", [-8.0, -5.4, 1.4], [1.2, 0, 2.8], 62, { lia: .2, net: .04, nghieng: -.04 }); }],

          quan_kieu: [
            ne("nhay", { dan: u => { meog(6, { st: "kieu", k: u }); if (qua(.2)) ke("kieu0"); }, toi: q => { const x = xe(6, -2.6, q, 1.7); meog(x, { st: "kieu", k: 1, fired: true }); nuocXe(x + 2, 1.6); }, qua: T => { const x = -2.6 - 18 * T; meog(x, { st: "kieu", k: 1, fired: true }); if (x > -16) nuocXe(x + 2, 1.4); if (qua(0)) { ke("kieu"); tieng("laotoi", 1, .6); } if (qua(.1) || qua(.3)) { splash(-4, 2.2, 2); splash(-4, -2.2, 2); } } }),
            // chase the turning palanquin and bite through the axle
            () => { const s = S.s;
              if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1, x = lerp(9, 3.4, u) - .6 * s.q; meog(x, { st: "kieu", k: 1, fired: true }); nuocXe(x + 2, .8); meoO(x - 4.8 + .9 * s.q, -2.4, 0, PH, { p: TU.thu(1.2 * s.q), st: "di", spd: 9 }); chuanBi(); may("w", [x - 8.6, -5.4, .5], [x - 1.6, -1.2, .9], 58, { lia: .4, net: .08, nghieng: .09 }); return; }
              if (s.hong) { const x = 2.8 - 14 * s.t; truot(() => meog(x, { st: "kieu", k: 1, fired: true }), -6, -2.4); return; }
              const u = out(s.t / .14), d = doan(s.t, .14, 1.0); if (s.t < 1.0) meog(2.8 - .6 * d, { st: "kieu", k: 1, fired: true, vat: -.2 * sin(PI * d), lat: .5 * ease(d) }); else meog(2.2 + 2.4 * out((s.t - 1) / .8), { st: "choang", z: 1.8 * sin(PI * doan(s.t, 1, 1.6)), vat: .5 * sin(PI * doan(s.t, 1, 1.7)) });
              meoO(lerp(-1.1, 1.2, u) - 3.8 * out(doan(s.t, .3, 1.0)), -2.4, 1.6 * sin(PI * doan(s.t, .3, 1.0)), PH, s.t < .3 ? { p: TU.dam } : { p: TU.da, spin: -TAU * ease(doan(s.t, .3, 1.0)) });
              if (s.don === 2) { if (s.t < .5) { chot(.9, -2.2, .7, 1.1, C.kim); le(.9, -2.2, .8, 14, 7); tieng("damda", 1, 1.3); } else { nuocVo(2.6, 0, .7); ke("dapgo"); le(2.4, -.4, 2, 24); } }
              // the wheel flies off and rolls away
              if (s.t > .14 && s.t < 1.6) { const w = s.t - .14, bx = 1.0 - 5 * w, bz = .6 + abs(sin(w * 6)) * (1.4 - w * .8); vong(bx, -2.8, bz, .7, .14, .05, C.kim); glow(bx, -2.8, bz, 1.4, C.kim, .5); }
              if (s.t < 1.0) may("w2", [-4.8, -6.6, .7], [1.2, -1.2, 1.2], 60, { net: .04, nghieng: -.08 }); else may("w3", [-6.4, -7.6, 2.0], [3.0, 0, 2.2], 62, { lia: .3, net: .05 }); },
            chuong({ cho: x => meog(x, { st: "loang" }) })],

          quan_trong: [
            ne("nhay", { dan: u => { meog(4, { st: "trong", k: u }); if (qua(.3)) go(1); }, toi: q => { meog(4, { st: "trong", k: 1 }); song(4, 0, lerp(1.5, 8, q)); }, qua: T => { meog(4, { st: "trong", k: 1 }); song(4, 0, 8 + 10 * T); if (qua(0)) go(1); } }),
            ne("nhay", { dan: u => { meog(4, { st: "trong", k: 1 }); }, toi: q => { meog(4, { st: "trong", k: 1 }); for (let i = 0; i < 2; i++) song(4, 0, max(1, lerp(-1 + 2.6 * i, 8 + 1.4 * i, q))); }, qua: T => { meog(4, { st: "trong", k: 1 }); song(4, 0, 9.4 + 10 * T); if (qua(0)) go(2); } }),
            // a string of wedding firecrackers snakes after you
            () => { const s = S.s, boss = () => meog(5.4, { st: "phao", k: 1 }); const day = (n, sang) => { for (let i = 0; i < n; i++) { const x = 3.4 - i * 1.15, y = 1.9 * sin(i * .85 + .6) - .2; phaoDay(i, x, y, sang); } };
              if (s.cho) { const u = s.dan ? s.t / s.nh.vao : 1; boss(); if (s.dan && qua(.2)) ke("phao0"); day(s.dan ? min(7, 1 + u * 7 | 0) : 8, .3 + .3 * s.q); meoO(-5.6, -.4, 0, PH, { p: TU.thu(s.q) }); may("p", [-8.6 + .8 * s.q, -3.0, 3.4 - .8 * s.q], [.2, .2, .6], 62, { lia: .45, net: .06, nghieng: -.08 }); return; }
              if (s.hong) { boss(); day(8, .9); truot(boss, -9); return; }
              const u = doan(s.t, 0, .9), x = lerp(-5.6, -2.2, u), y = -.4 - 2.0 * sin(u * PI * 2); boss(); for (let i = 0; i < 8; i++) { const t0 = .1 + .11 * (7 - i), px = 3.4 - i * 1.15, py = 1.9 * sin(i * .85 + .6) - .2; if (s.t < t0) phaoDay(i, px, py, .9); if (qua(t0)) { quad(2, px, py, .7, .6, 3.4, .18, C.kim, 1); burst(px, py, .6, 16, [1, .3, .2], { v: 8, up: 1.4, s: .22, l: .8, g: -4 }); splash(px, py, .8); CAM.sh = max(CAM.sh, .3); tieng("denno", .5, 1.5); } }
              if (u < 1) { chay(x, y, PH + .8 * cos(u * PI * 2), 1.3); vet(0, x - .4, y, .6, .5, mauKhi()); } else meoO(x, y, 0, PH, { p: TU.thu(.4) }); may("p2", [x - 4.4, y - 3.8, 1.2], [x + 2.6, y * .4, 1.0], 68, { lia: .12, net: .04, nghieng: .1 * sin(s.t * 7) }); vach(.4, 1); },
            traK(1, { dau: (x, u) => { meog(x, { st: "an", k: u }); }, nem: x => meog(x, { st: "an", k: 1, fired: true, n: 1 }), no: () => { ke("phun"); } }),
            hat_({ x: 3.6 })],

          quan_an: [
            giu({ mx: -2.6, tx: .8, Rm: 9.6, boss: u => { meog(3.4, { st: "an", k: u, fired: u > .45 }); if (qua(.1)) ke("an0"); if (qua(.9)) { ke("an"); tieng("laotoi", 1, .45); } },
              ep: q => { meog(3.4, { st: "an", k: 1, fired: true }); for (let i = 0; i < 3; i++) hat(-7 + rnd(2), rnd(3), .3 + 2.6 * random(), 15, rnd(.5), .6, i % 2 ? C.kim : C.nuoc, .2, .6, 0); if (random() < .5) splash(-2.6 + rnd(1), rnd(1), .5); }, vo: u => meog(3.4 + .5 * u, { st: "an", k: 1, fired: true }) }),
            // the whole pack dives into the belly to stuff it
            () => { const s = S.s, x = 3.6, boss = o => meog(x, { st: "an", k: 1, fired: true, ...o });
              if (s.cho) { boss(); meoO(-4.4, -.3, 0, PH, { p: { ...TU.khoe, pitch: -.25, mouth: .4 + .5 * s.q, puff: 1 + .6 * s.q } }); chuanBi(); for (let i = 0; i < 3; i++) if (s.q > i * .3) vong(-4, -.5, .5, 1.3 + i * .8, .12, .25, C.kim); may("z", [-7.6 + .8 * s.q, -3.2, .7], [.6, 0, 2.2], 60, { lia: .45, net: .1, nghieng: .06 }); return; }
              if (s.hong) { truot(() => boss(), -8); return; }
              if (qua(0)) { keu(1); tieng("hoanhao", 1, 1.8); }
              // a stream of rats running into the belly door
              if (s.t < .55) { boss(); for (let i = 0; i < 12; i++) { const u = clamp(s.t * 3 - i * .12), X = lerp(-6, x - 1.6, u), Y = 1.6 * sin(i * 2.1) * (1 - u); if (u > 0 && u < 1) { glow(X, Y, .4 + 1.6 * u * u, .9, C.kem, .8); vet(1, X, Y, .4 + 1.6 * u * u, .25, C.kem); if (random() < .15) splash(X, Y, .5); } } meoO(-4.4, -.3, 0, PH, { p: TU.khoe }); may("z2", [-6.0, -5.2, 2.4], [x - 1.6, 0, 1.8], 58, { net: .06 }); return; }
              const d = s.t - .55; meog(x + .9 * out(d) + (s.t < 1.5 ? rnd(.14) : 0), { st: s.t < 1.5 ? "loang" : "choang", vat: .3 * sin(PI * clamp(d / 1.6)) }); if (qua(.55)) ke("dayruot"); if (s.don === 2) { cuNang(x - 1.8, -1, 2.4, C.kim, s.t < 1 ? 1.2 : 1.5, s.t > 1); le(x - 2, -.4, 2.4, 30); go(s.t > 1 ? 2 : 1); }
              meoO(-4.4, -.3, .8 * sin(PI * doan(s.t, .6, 1.1)), PH, { p: TU.khoe }); if (s.t < 1.5) may("z3", [x - 6.4, -6.6, 1.0], [x - 1.0, 0, 2.6], 60, { net: 0, nghieng: -.08 }); else may("z4", [-8.8, -7.2, 3.6], [1.6, 0, 2.2], 58, { lia: .4, net: .05 }); },
            laoX({ no: () => { le(4.6, -.5, 2, 40, 12); go(2); } })],
        },

        ket: [
          // 1. the lord opens wide and inhales; the rat lets go and flies straight in, the belly door slams
          () => { const s = S.s, x = 3.0, mo = o => meog(x, { st: "an", k: 1, fired: true, ...o });
            if (s.cho) { const u = s.dan ? ease(s.t / 1.6) : 1; meog(x, { st: "an", k: u, fired: u > .5 }); if (s.dan && qua(.2)) ke("an0"); if (s.dan && qua(1.0)) { ke("an"); keu(.6); } const xm = lerp(-6, -3.6, u) + .8 * s.q; meoO(xm, -.3, 0, PH, { p: { ...TU.quy, puff: 1 + .4 * s.q, roll: .06 * sin(S.t * 30) } }); for (let i = 0; i < 2; i++) hat(xm - 2 + rnd(1), rnd(2), .3 + 2 * random(), 14, 0, .8, i % 2 ? C.kim : C.kem, .16, .6, 0); may("a1", [xm - 3.4 + .8 * s.q, -3.4, .8], [x - 1.4, -.4, 2.2], 62 - 6 * s.q, { lia: .5, net: .1, nghieng: .08 * s.q }); return; }
            if (s.hong) { truot(() => mo(), -8); return; }
            const u = vaoN(doan(s.t, 0, .6)), xm = lerp(-2.8, x - 1.2, u); mo({ fired: s.t < .65, k: s.t < .65 ? 1 : 0, st: s.t < .65 ? "an" : "loang" }); if (s.t < .65) { meoO(xm, -.4 * (1 - u), lerp(0, 2.1, u), PH, { p: TU.bay, spin: -TAU * ease(u) }); vet(0, xm - .4, 0, lerp(.4, 2.5, u), .5, mauKhi()); } else meoO(x, .6, 2.0, PH, { p: TU.quy });
            if (s.don === 1) { quad(3, x - 1.8, -.4, 2.3, .5, 8, .5, C.lua, 1); tieng("damda", 1, .5); le(x - 2, -.4, 2.3, 12); flash.a = .15; } if (qua(1.0)) { go(1); splash(x, 0, 2); }
            if (s.t < .7) may("a2", [-4.4 + 2.4 * u, -5.0 + 1.6 * u, 1.6], [x - 1.4, -.2, 2.0], 58 - 10 * u, { net: .03 }); else may("a3", [-3.4, -8.6, 3.0], [x, 0, 2.6], 56, { net: .12 }); },
          // 2. gnawing pins inside: from outside the lord staggers, joints pop, firelight flickers through the door gap
          () => { const s = S.s, x = 3.0, p = s.cho && !s.dan ? clamp(s.k.pos) : 0, nhai = s.cho && !s.dan;
            const lac = () => meog(x + rnd(.03 + .12 * p), { st: p > .75 ? "choang" : "met", vat: .12 * sin(S.t * (4 + 14 * p)) * p });
            const trong = () => { glow(x - 1.7, -.6, 2.2, 2 + 3 * p, C.lua, .5); if (nhai && random() < .25 + p) { const a = rnd(1), z = 2.2 + rnd(1); hat(x - 1.8, -.6, z, -5 - 4 * random(), a * 3, rnd(3), [.72, .46, .2], .22, .7, -12); if (random() < .3) { cu(x - 1.9 + rnd(.2), -1 + a, z, C.kem, .45); tieng("damda", .4, 1.6 + rnd(.4)); } } };
            if (s.cho) { lac(); trong(); meoO(x, .8, 1.9, PH, { p: TU.quy }); if (p > .5 && random() < .06) le(x - 2, -.5, 2.6, 6, 5); if (nhai) CAM.sh = max(CAM.sh, .28 * p); xoayM("a4", [x - 1.0, -.2, 2.6], -.95 + .5 * p, 8.4 - 2.6 * p, 3.4 - 1.2 * p, 56 - 4 * p, { lia: .5, net: .08, nghieng: .09 * p * sin(S.t * 5) }); return; }
            meoO(x, .8, 1.9, PH, { p: TU.quy }); if (s.hong) { meog(x, { st: "gam" }); trong(); may("a5", [x - 7.8, -5.6, 2.0], [x - 1, 0, 3.0], 58, { net: .08 }); return; }
            meog(x + rnd(.2), { st: "loang" }); trong(); if (s.don === 2) { cuNang(x - 1.6, -1, 2.4, mauKhi(), 1.2, true); go(2); le(x - 1.8, -.6, 2.4, 30); tieng("songda", .8, 1.5); } may("a6", [x - 7.4, -6.2, 1.2], [x - .8, 0, 2.8], 60, { lia: .12, net: .03, nghieng: -.07 }); },
          // 3. kick the belly door open, offerings from countless weddings pour out, the rat leaps out after them
          () => { const s = S.s, x = 3.0, boss = o => meog(x, { st: "met", ...o });
            if (s.cho) { meog(x + rnd(.06 + .1 * s.q), { st: "met" }); meoO(x, .8, 1.9, PH, { p: TU.quy }); const r = .3 + .4 * s.q; glow(x - 1.9, -.6, 2.2, 1.6 + 3 * s.q, C.lua, r + .3); glow(x - 2.0, -.7, 2.2, .6 + s.q, C.kim, .9); if (random() < s.q) burst(x - 2, -.7, 2.2, 3, C.kim, { v: 4, s: .18, l: .5 }); may("a7", [x - 6.2 + 1.0 * s.q, -3.0, 2.0], [x - 1.6, -.4, 2.2], 52 - 8 * s.q, { lia: .4, net: .18, nghieng: .05 }); return; }
            if (s.hong) { truot(() => boss({ st: "gam" }), -8); return; }
            const u = out(doan(s.t, .08, .8)); meog(x + 1.0 * u, { st: s.t < .9 ? "an" : "loang", k: 1, fired: true, n: 1, vat: .28 * sin(PI * clamp(s.t / 1.2)) }); if (s.don === 2) { chot(x - 1.9, -.7, 2.3, 1.4, C.kim); ke("dayruot"); le(x - 2, -.6, 2.3, 60, 13); }
            if (random() < .6 && s.t > .2) le(x - 2.2, rnd(.8), 2.2, 3, 8); meoO(lerp(x - 1.6, -4.4, u), lerp(.2, -.6, u), 2.2 * (1 - u) + 2.0 * sin(PI * u), -PH, u < 1 ? { p: TU.da, spin: TAU * ease(u) } : { p: TU.dap }); if (qua(.8)) splash(-4.4, -.6, 1.5); vet(0, S.m.x, S.m.y, S.m.z + .3, .5, mauKhi());
            if (s.t < .9) may("a8", [-7.0, -4.2, 1.2], [x - 2.2, -.3, 2.2], 62, { net: .03, nghieng: -.08 }); else may("a9", [-9.0, -7.0, 2.8], [x - 1.4, 0, 2.0], 60, { lia: .35, net: .06 }); },
          // 4. push him over: the lord falls flat on his back; the bride passes through town, the whole street blames the wind
          () => { const s = S.s, x = 4.0, boss = o => meog(x, { st: "choang", ...o });
            if (s.cho) { boss({ vat: .14 * sin(S.t * 3) }); meoO(-4.4 - .8 * s.q, -.4, 0, PH, { st: "di", spd: 2 + 8 * s.q, p: { ...TU.thu(1.4 * s.q), nod: .2 } }); chuanBi(); if (random() < .5) splash(-5.2, rnd(.5), .5 + s.q); may("b1", [-8.4 + .9 * s.q, -3.0, .5], [x - 1, 0, 2.6], 60 - 8 * s.q, { lia: .5, net: .12, nghieng: -.06 * s.q }); return; }
            if (s.hong) { truot(() => boss(), -9); return; }
            const u = s.t;
            if (u < .3) { const w = vaoN(u / .3); boss(); meoO(lerp(-5.2, x - 2.2, w), -.4, 3.4 * w, PH, { p: TU.bo }); vet(0, S.m.x - .5, 0, S.m.z + .4, .9, mauKhi()); vach(1, 1); KK.quaD = .1; may("b2", [x - 8.0, -3.6, 1.6], [x, 0, 3.0], 72, { net: 0, nghieng: .08 }); return; }
            if (u < 2.6) { const nga = vaoN(doan(u, .45, 1.7)); meog(x + 2.4 * nga, { st: "loang", vat: 1.45 * nga, z: .2 * nga }); if (s.don === 2 && u < 1) { chot(x - 2, -.8, 3.4, 1.4, C.kim); tieng("damda", 1, .6); } const r = out(doan(u, .3, 1.1)); meoO(lerp(x - 2.2, -3.4, r), -.6, 3.4 * (1 - r) + 1.6 * sin(PI * r), PH, r < 1 ? { p: TU.da, spin: -TAU * ease(r) } : { p: { ...TU.khoe, nod: -.4 } });
              if (qua(1.72)) { nuocVo(x + 4, 0, 1); ke("dapgo"); le(x + 2, -.5, 3, 80, 14); tieng("songda", 1, .6); flash.a = .25; } may("b3", [-7.0 + .5 * u, -8.6, .8], [x + .6, 0, lerp(3.6, 2.0, nga)], 60, { lia: .2, net: 0, nghieng: .09 * (1 - nga) }); return; }
            // the lord lies flat, baby rats fill the street, offerings glitter
            const v = u - 2.6; meog(x + 2.4, { st: "met", vat: 1.45, z: .2 }); if (random() < .5) glow(x - 1 + rnd(3), rnd(3), .3 + rnd(.2), .5, C.kim, .9); if (random() < .4) hoaMua(-1, 0, 1, C.kim);
            if (qua(3.0)) { keu(.8); S.A.h.length = 0; }
            // baby rats parade past, red lanterns bobbing
            for (let i = 0; i < 9; i++) { const X = -10 + 2.0 * v + i * .95 - 2, Y = 2.6 + .25 * sin(i * 2), h = .6 + .15 * abs(sin(S.t * 8 + i)); if (X > -9 && X < 8) { glow(X, Y, h, i === 4 ? 2.6 : .9, i === 4 ? [1, .22, .18] : C.kim, .7); if (i === 4) beam(X - .6, Y, .4, X + .6, Y, .4, .08, [1, .25, .2]); } }
            const cui = v > 1.6 && v < 2.8 ? .45 * sin(PI * (v - 1.6) / 1.2) : 0; const gio = doan(v, 4.6, 6.4); if (gio > 0) gio_(min(1, gio * 2) * (1 - doan(v, 6.8, 7.4)));
            meoO(-3.4, -.6, 0, PH - .7 * ease(doan(v, 2.8, 3.6)), { st: "ngoi", p: { nod: v < 2.8 ? cui : v > 5.4 && v < 6.2 ? -.45 : -.05, turn: .5 * ease(doan(v, 3.6, 4.2)) - .5 * ease(doan(v, 5.4, 6)), mouth: v > 3.9 && v < 4.5 ? abs(sin(S.t * 18)) : 0, eye: v > 6.6 ? .25 : 1, h1: .2 * sin(S.t * 3) } });
            if (qua(6.5)) tieng("keu", .5, 1.6);
            if (v < 2.8) may("b4", [-5.0 + .4 * v, -6.6, 2.0], [-1.0 + .8 * v, 1.4, 1.0], 56, { net: .15 }); else if (v < 4.8) may("b5", [-3.0, -4.6 + .1 * v, 1.0], [-3.2, -.2, .9], 42, { lia: .6, net: .4 }); else xoayM("b6", [-1.0, .4, 1.4], -.35 + .12 * (v - 4.8), 7.0 + 1.1 * (v - 4.8), 1.3 + .7 * (v - 4.8), 54, { lia: .9, net: .12 });
          },
        ],
      };
    },
  });

  /* ============================================================ Heaven's Ledger
     pages fanning → two stamps → ink flicks → cover slam → the red-circle lie and paper whirlwind. Finisher: clamp your mouth shut, crawl through the hole, gnaw the spine, slam the covers; the ledger lies closed with exactly one hole, and the rat keeps the friends' names secret. */
  R.them("so", {
    kt: { R: 1.6, H: .2, Z: 2.3, X: 2.6, M: 0, xa: 5.6, khi: 2.4, nz: 2.0, dan: "trang" },
    hoi: [
      { id: "so_trang", pha: 1, mau: .16, nhip: [tra(1.5, "CẮN TRẢ!"), tra(.1, "CẮN TRẢ!"), J("XÉ TRANG!", .5, .9, 2.4, [...mua(.35, 6, .13), [1.35, 4, 2]], { hut: .2 })] },
      { id: "so_an", pha: 1, mau: .17, nhip: [NE(1.8, "LẶN!"), NE(.15, "LẶN NỮA!"), LIEN("GẶM BÌA!")] },
      { id: "so_muc", pha: 2, mau: .17, nhip: [L("LUỒN!", 1.9, 1.0, 1.4, { hut: .1 }), BAT(.3), J("CẮN ĐỨT NÉT MỰC!", .4, .9, 1.35, [[.12, 2, 2]], { cham: [[.12, .5, .4]], hut: .15 })] },
      { id: "so_gap", pha: 2, mau: .16, nhip: [GIU(1.7), { ...XOAY, label: "GẶM XUYÊN BÌA!" }] },
      { id: "so_doi", pha: 3, mau: .19, nhip: [J("VÀO VÒNG ĐỎ!", 2.4, 1.1, 2.2, [], { hut: .2, tru: 17, thu: true }), BAT(.4), LAO] },
    ],
    ket: [TICH(2.8, .8), CK("L", "CHUI QUA LỖ GẶM!", .6, .95, 1.5, [[.3, 2, 2]]), DON("J", "GẶM ĐỨT GÁY!", .7, .9, [[.1, 2, 2]]), CK("K", "SẬP SỔ LẠI!", .7, 1.0, 10.0, [[.3, 3, 2], [1.6, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "CẮN TRẢ!": "BITE IT BACK!", "XÉ TRANG!": "SHRED THE PAGES!", "LẶN!": "DIVE!", "LẶN NỮA!": "DIVE AGAIN!", "GẶM BÌA!": "GNAW THE COVER!", "LUỒN!": "WEAVE THROUGH!", "CẮN ĐỨT NÉT MỰC!": "BITE THROUGH THE STROKE!", "GẶM XUYÊN BÌA!": "BORE THROUGH THE COVER!", "VÀO VÒNG ĐỎ!": "INTO THE RED RING!", "CHUI QUA LỖ GẶM!": "THROUGH THE GNAWED HOLE!", "GẶM ĐỨT GÁY!": "GNAW THE SPINE!", "SẬP SỔ LẠI!": "SLAM IT SHUT!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra: traK, chem, giu, xoay, laoX, truot, chot, ngoi, may, xoayM, vaiM, meoO, meoLan, chay, cu, cuNang, nuocVo, cot, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, hoaMua,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, vong, flash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, vaoN, doan, TU } = S;
      /** place the ledger; vat: sideways tilt, lat: forward/back tilt */
      const so = (x, o = {}) => bo(x, o);
      const DO = [1, .22, .18], MUC_ = [.22, .15, .46];
      /** red circles drawn by the ledger; that: the real circle, baby rats run into it */
      const vongDo = (x, y, u, that) => S.A.h.push({ k: "kin", x, y, r: 3.0, t: u, T: 1, that: !!that });
      const locG = (x, y, k = 1) => S.A.h.push({ k: "loc", kieu: "trang", x, y, r: 1.5 * k, t: 1, T: .9, L: 99 });
      const giay = (x, y, z, n, v = 7) => { for (let i = 0; i < n; i++) hat(x + rnd(.6), y + rnd(.6), z + rnd(.6), rnd(v), rnd(v), rnd(v * .7), i % 3 ? [.96, .9, .74] : MUC_, .24, .9, -6); };
      /** a long ink stroke from a to b */
      const net = (a, b, w) => { beam(...a, ...b, w, MUC_); beam(...a, ...b, w * .4, [.55, .45, 1]); if (random() < .4) { const u = random(); hat(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), rnd(1), rnd(1), -2, MUC_, .3, .7, -9); } };
      const mucMua = (x, n) => { for (let i = 0; i < n; i++) hat(x + rnd(8), rnd(4), 4 + rnd(2), 0, 0, -6, MUC_, .22, .9, -8); };

      return {
        ra: w => { const u = ease(w / 1.6), g = 9 * (1 - u); so(4.4 + sin(g) * 3 * (1 - u), { st: w < 1.6 ? "trang" : "gam", y: cos(g) * 2 * (1 - u), z: lerp(-1.5, 2.3, u), a: -PH + g * 1.4 }); if (w < 1.4) { if (random() < .7) giay(4.4, 0, S.b.z, 2, 6); locG(4.4, 0, 1 - u); } if (qua(2.3)) nuocVo(4.4, 0, .4); if (qua(3.7)) { ke("mosach"); keu(.8); } },

        hoi: {
          so_trang: [
            ...[0, 1].map(i => traK(i ? 2 : 0, { dau: (x, u) => { so(x, { st: "trang", k: u }); }, nem: x => so(x, { st: "trang", k: 1, vat: .25 * sin(S.t * 9) }), no: () => { ke("trang"); tieng("cao1", .7, 1.6); } })),
            // dive between the covers and tear out page after page
            () => { const s = S.s, x = 2.8, boss = o => so(x, { st: "loang", ...o });
              if (s.cho) { boss({ st: "trang", k: 1, z: 2.3 }); locG(x, 0, .5 + .5 * s.q); meoO(lerp(-4.6, -2.6, ease(s.dan ? s.t / s.nh.vao : 1)), -.2, 0, PH, { p: TU.thu(1.2 * s.q) }); chuanBi(); may("t1", [-5.8 + .6 * s.q, -3.8, .6], [x, 0, 2.2], 60, { lia: .45, net: .08, nghieng: -.06 }); return; }
              if (s.hong) { truot(() => boss({ st: "gam" }), -7); return; }
              const tc = 1.35; if (s.t < tc) { const u = out(s.t / .3), i = s.t / .13 | 0; boss({ x: 0, vat: .2 * sin(s.t * 24) }); meoO(lerp(-2.6, x - .9, u) + .3 * sin(s.t * 17), -.7, lerp(0, 2.0, u) + .5 * sin(i * 2.1) * u, PH + .5 * sin(i * 1.7), { p: i % 2 ? TU.dam : TU.vung }); if (s.don === 0) { slash(x - .8, -1, 2.3 + .7 * sin(i * 2.4), 1.4, i % 2 ? -.9 : .9, C.kem, i % 2 ? -1 : 1); giay(x - .6, -.8, 2.3, 6); tieng("cao2", .5, 1.8); } xoayM("t2", [x - .6, 0, 2.2], -1.2 + 1.5 * ease(s.t / tc), 5.8, 1.4 + .8 * s.t, 58, { lia: .18, net: .08, nghieng: .09 * sin(s.t * 9) }); vach(.3); return; }
              const d = s.t - tc, v = out(d / .9); so(x + 3.2 * v, { st: "choang", z: lerp(2.3, 1.1, v), vat: 1.0 * sin(PI * v), lat: -.6 * sin(PI * v) }); if (s.don === 2) { cuNang(x - .5, -.9, 2.3, mauKhi(), 1.2); giay(x, -.6, 2.3, 34, 11); slash(x - .6, -1, 2.3, 2.6, PH, C.kim); }
              const r = doan(d, 0, .6); meoO(lerp(x - .9, -2.8, r), -.5, 2.0 * (1 - r * r) + sin(PI * r), PH, r < 1 ? { p: TU.da, spin: -TAU * ease(r) } : { p: TU.dap }); may("t3", [-7.0, -4.6, 1.0], [2.4, 0, 2.0], 60, { lia: .3, net: .05 }); }],

          so_an: [
            ...[0, 1].map(n => ne(n ? "ngang" : "lui", { may: u => may("s" + n, n ? [-8.2, 3.6, 1.2] : [-7.4 + u, -5.4, .7], [-2, 0, 2.6], 66, { net: .05, nghieng: n ? -.08 : .08 }), dan: u => { so(3.2, { st: "an", k: n ? .3 : .3 * u, z: n ? 3 : 2.3 + 1.6 * u }); if (!n && qua(.2)) ke("ngam"); },
              toi: q => { const x = lerp(3.2, -4, ease(min(1, q * 1.3))), z = q < .75 ? 3.6 + 3.4 * ease(q / .5) : lerp(7, .7, ((q - .75) / .25) ** 1.6); so(x, { st: "an", k: .2 + .6 * q, z }); quad(1, -4, 0, .1, 3.8, 3.8, .05, DO, .35 + .5 * q, true); },
              qua: T => { so(-4, { st: "an", k: 1, fired: true, z: .7 }); if (qua(0)) { ke("dongan", { x: -4, y: 0 }); tieng("damda", 1, .5); } } })),
            lien({ x: 3.6, lia: true, cho: (q, u) => { const k = ease(u * 1.4); so(lerp(-4, 3.6, k), { st: "met", z: lerp(.7, 1.0, k) + .5 * sin(PI * k), lat: .3 * sin(PI * k) }); }, meo: (q, u) => { if (u < 1) chay(lerp(-5.6, -.8, ease(u)), -.5 * sin(PI * u), PH, .9); else meoO(-.8, 0, 0, PH, { p: TU.thu(q) }); } })],

          so_muc: [
            // ink strokes slash across the pond, the rat slips through each gap
            () => { const s = S.s, boss = () => so(5, { st: "muc", k: 1, z: 3.4 }); const L_ = [[-4.4, 1.2], [-2.2, -1.4], [0, 1.8], [-6, -.8]];
              const ve = (n, w, z) => { for (let i = 0; i < n; i++) { const [x, g] = L_[i]; net([x - g * 3, -7, z], [x + g * 3, 7, z], w); } };
              if (s.cho) { const u = s.dan ? s.t / s.nh.vao : 1; boss(); if (s.dan && qua(.3)) ke("muc"); ve(s.dan ? min(4, u * 4.5 | 0) : 4, .05 + .06 * s.q, .25); mucMua(0, 1); meoO(-7, -.2, 0, PH, { p: TU.thu(s.q) }); may("m1", [-9.6 + .8 * s.q, -4.8, 4.6 - 1.6 * s.q], [-2.0, 0, .8], 62, { lia: .45, net: .04, nghieng: .08 }); return; }
              if (s.hong) { boss(); ve(4, .3, .5); truot(boss, -9); return; }
              const u = doan(s.t, 0, 1.0), x = lerp(-7, -2.8, u), f = (u * 3) % 1; boss(); ve(4, .12 + .2 * max(0, 1 - s.t * 2), .25 + .1 * s.t); if (s.t > 1.0) mucMua(0, 2);
              if (u < 1) { meoO(x, -.2 + 1.2 * sin(u * PI * 3), 1.5 * sin(PI * f), PH, { p: TU.bay, spin: -TAU * ease(f) }); vet(0, x - .4, S.m.y, S.m.z + .4, .5, mauKhi()); } else meoO(x, -.2, 0, PH, { p: TU.thu(.4) }); for (const t of [.33, .66, 1.0]) if (qua(t)) { splash(S.m.x, S.m.y, 1.0); tieng("ne", .7, 1.5); }
              xoayM("m2", [x + 1.4, 0, 1.0], -1.3 + .9 * u, 5.6, 1.3, 66, { lia: .12, net: .03, nghieng: -.1 * sin(s.t * 6) }); vach(.3, 1); },
            ne("len", { nz: 4.5, toi: q => { so(4, { st: "muc", k: 1, z: 3.4 }); for (const e of [-1, 1]) net([-4 + e * lerp(9, .4, q), -4 * e, .3], [-4 - e * lerp(2, .1, q), 4 * e, .3 + 3 * q], .14); }, qua: T => { so(4, { st: "muc", k: 1, z: 3.4 }); net([-8, -3, .4], [0, 3, 2.4], .22 * max(0, 1 - T)); net([-8, 3, 2.4], [0, -3, .4], .22 * max(0, 1 - T)); if (qua(0)) { quad(0, -4, 0, 1, 2, 9, .5, MUC_, 1); burst(-4, 0, 1, 40, MUC_, { v: 11, s: .34, l: .9 }); tieng("songda", .7, 1.3); } } }),
            chem({ boss: () => so(8, { st: "muc", k: 1, z: 13 }), ve: (x, y, z, d) => { if (d < 0) { net([x - .6, y - 3.4, z - 1.6], [x + .6, y + 3.4, z + 1.6], .42); glow(x, y, z, 6, [.45, .35, 1], .5); } else for (const e of [1, -1]) net([x - .6 * d, y + e * (.3 + 4 * d), z + e * (.2 + 2 * d)], [x + .6, y + e * (3.4 + 5 * d), z + e * (1.6 + 4 * d)], .34 * max(.15, 1 - d * 1.2)); } })],

          so_gap: [
            // the covers close like two jaws, the rat braces in the middle
            giu({ mx: -2.2, tx: -.6, Rm: 8, boss: u => { const x = lerp(3, -1.2, ease(u)); so(x, { st: u > .75 ? "loang" : "gap", k: .7, z: lerp(2.3, 1.0, ease(u)) }); if (qua(.3)) { ke("ngam"); keu(.6); } if (u > .5) giay(x - 1, 0, 1, 1, 3); },
              ep: q => { so(-1.2 + rnd(.06 + .08 * q), { st: "gap", k: 1, fired: q < .6, z: .9, vat: .1 * sin(S.t * 26) * q }); for (const e of [-1, 1]) glow(-2.2, e * (.9 + 1.2 * q), .9, 1.3, C.kim, .4 * q); if (random() < .5) giay(-2.2, 0, 1.2, 1, 4); },
              vo: u => { so(-1.2 + 4.4 * out(u * 1.6), { st: "loang", z: .9 + 1.6 * sin(PI * u) + .6 * u, vat: 1.2 * sin(PI * u) }); if (qua(.12)) { giay(-2, 0, 1.4, 30, 11); tieng("songda", .9, 1.3); } } }),
            xoay],

          so_doi: [
            // the ledger writes "stand in the red circle and die": the rat runs straight in, the whole pond outside explodes
            () => { const s = S.s, c = [-4.4, -.3], boss = o => so(3.6, { st: "doi", k: 1, z: 4.6, ...o });
              if (s.cho) { const u = s.dan ? s.t / s.nh.vao : 1; boss({ k: u }); if (s.dan && qua(.3)) { ke("doi", {}); keu(.7); } if (s.dan && u < .5) { vongDo(c[0], c[1], .02, false); meoO(1.6, -.2, 0, PH, { p: TU.khoe }); xoayM("l0", [3.2, 0, 3.8], -.9 + .4 * u, 6.4, 3.2, 52, { net: .2, nghieng: .07 }); return; }
                const r = ease(doan(u, .5, 1)); vongDo(c[0], c[1], .02 + .65 * (s.dan ? r : 1) + .3 * s.q, true); if (s.dan && r < 1) chay(lerp(1.6, c[0], r), lerp(-.2, c[1], r), -PH, 1.1); else meoO(c[0], c[1], 0, PH, { p: { ...TU.khoe, nod: -.2 - .3 * s.q, tilt: .2 } }); may("l1", [c[0] - 4.6, c[1] - 4.2 + s.q, 3.0 - 1.4 * s.q], [c[0] + 3.0, 0, 2.0], 62, { lia: .5, net: .06, nghieng: -.07 * s.q }); return; }
              vongDo(c[0], c[1], 1, true);
              if (s.hong) { truot(() => boss({ st: "gam" }), -8); return; }
              boss({ fired: true }); if (qua(0)) { ke("doino", { x: c[0], y: c[1], r: 3.3, trong: true }); tieng("songda", 1, .7); } meoO(c[0], c[1], 0, PH, { p: s.t < 1.2 ? { ...TU.khoe, eye: .15, nod: .1 } : { ...TU.khoe, mouth: .6, nod: -.4 } }); if (s.t > .4 && random() < .3) hoaMua(c[0], c[1], 1, C.ngoc);
              xoayM("l2", [c[0] + .6, c[1], 1.4], -.3 + .9 * ease(s.t / 2), 7.6 + 2 * s.t, 2.4 + .8 * s.t, 58, { lia: .3, net: .05 }); },
            ne("len", { nz: 4.6, toi: q => { so(3.6, { st: "loctrang", k: q, z: 3 }); locG(lerp(1, -3.6, q), 1.8, .4 + q); locG(lerp(1, -3.6, q), -1.8, .4 + q); }, qua: T => { so(3.6, { st: "loctrang", k: 1, z: 3, fired: true }); for (const e of [-1, 1]) locG(-3.6 - 3 * T, e * (1.8 + T), 1.4); if (qua(0)) { ke("loctrang"); tieng("laotoi", 1, 1.2); } } }),
            laoX({ no: () => giay(4.6, -.4, 2, 40, 12) })],
        },

        ket: [
          // 1. the ledger sucks to get the words back; the rat keeps its mouth shut, clinging to the water
          () => { const s = S.s, q = s.hong || !s.cho ? 1 : s.dan ? 0 : s.q, x0 = -3.6; const boss = () => so(2.8, { st: "doi", k: 1, fired: true, z: 3.0 + .4 * sin(S.t * 2) });
            if (s.hong) { truot(boss, x0 - 4); return; }
            // hold out to the end: the ledger runs out of breath and flips back
            if (!s.cho) { const u = out(s.t / .5); so(2.8 + 2.2 * u, { st: "choang", z: 3.0 - .7 * u, vat: .8 * sin(PI * u) }); if (qua(.02)) { cuNang(1.4, -.3, 2.4, C.kim, 1); giay(2.8, 0, 3, 24, 9); tieng("songda", .7, 1.4); } meoO(x0 + 1.0 - .6 * u, 0, .25 * (1 - u), PH, { p: { ...TU.khoe, mouth: .8 * u, nod: -.3 } }); xoayM("a3", [x0 + 1.6, 0, 1.6], -1.0 + .3 * u, 6.4 + 1.6 * u, 1.2, 62, { lia: .2, net: .05, nghieng: -.06 * (1 - u) }); return; }
            boss(); const den_ = s.dan ? ease(s.t / 2) : 1; meoO(x0 + 1.0 * q, 0, .25 * q, PH, { p: { ...TU.quy, puff: 1 + 1.2 * q, mouth: 0, eye: 1 - .8 * q, roll: .08 * sin(S.t * 34) * q } });
            // the swallowed words glow in the belly, the ledger draws them out strand by strand
            glow(x0 + 1.0 * q + .1, -.3, .7 + .25 * q, .6 + 1.4 * q, C.kim, .35 + .5 * q); if (den_ > .6) for (let i = 0; i < 3; i++) if (q > i * .3 || !s.dan) beam(x0 + 1.0 * q + .4, -.2, .8, 1.6, .2 * (i - 1), 3.0, .015 + .05 * q * (i + 1) / 3, q > .75 ? DO : [.55, .45, 1]);
            for (let i = 0; i < 2; i++) hat(x0 - 2 + rnd(2), rnd(2.4), .3 + 2 * random(), 8 + 6 * q, 0, 2.4, i ? MUC_ : [.96, .9, .74], .18, .7, 0); if (s.k.held) { CAM.sh = max(CAM.sh, .22 * q); if (random() < .3) splash(x0 + q, rnd(.5), .7); }
            if (s.dan && qua(.4)) { ke("doi", {}); keu(.8); } if (s.dan && s.t < 1.4) may("a1", [1.6 - .5 * s.t, -4.4, 2.4], [2.6, 0, 3.0], 48, { net: .2, nghieng: .08 }); else xoayM("a2", [x0 + 1.4, 0, 1.5], -1.45 + .8 * q, 8.0 - 2.6 * q, 3.0 - 2.0 * q, 58 + 4 * q, { lia: .5, net: .04, nghieng: -.09 * q }); },
          // 2. dive through the hole you gnawed yourself, out behind the ledger
          () => { const s = S.s, x = 2.8, lo = [x - .15, -.2, 2.0], boss = o => so(x, { st: "an", k: .2, z: 2.3, ...o });
            if (s.cho) { const u = s.dan ? ease(s.t / .6) : 1; so(x, { st: "gap", k: .2, z: 2.3 + .1 * sin(S.t * 3) }); meoO(lerp(-2.6, -1.6, u) - .4 * s.q, -.2, 0, PH, { p: TU.thu(1.3 * s.q) }); glow(...lo, .9 + .5 * s.q + .15 * sin(S.t * 8), C.kim, .9); beam(-1.4, -.2, .6, ...lo, .02 + .03 * s.q, C.kim); chuanBi(); may("b1", [-5.4 + 1.2 * s.q, -1.8, .7], [x, -.2, 2.0], 50 - 8 * s.q, { lia: .5, net: .15, nghieng: .05 }); return; }
            if (s.hong) { truot(() => boss({ st: "gap", k: 1, fired: true }), -6); return; }
            const u = doan(s.t, 0, .55), v = out(doan(s.t, .55, 1.1)); if (s.t < .55) { so(x, { st: "gap", k: u, z: 2.3 }); meoO(lerp(-2.0, lo[0], vaoN(u)), -.2, lerp(0, 1.6, out(u)), PH, { p: { ...TU.bay, pitch: 1.5 } }); meoLan(u * 14); vet(0, S.m.x - .3, -.2, S.m.z + .4, .45, C.kim); }
            else { so(x, { st: "loang", z: 2.3, a: -PH - 2.2 * ease(v), vat: .5 * sin(PI * v) }); meoO(lerp(lo[0], x + 3.6, v), -.2 - 1.0 * v, 1.6 + 1.4 * sin(PI * v) - 1.6 * v * v, lerp(PH, -PH, ease(v)), v < 1 ? { p: TU.da, spin: -TAU * ease(v) } : { p: TU.dap }); }
            if (s.don === 2) { chot(...lo, 1.1, C.kim); giay(...lo, 30, 10); } if (s.t < .55) may("b2", [-1.0 + 1.6 * u, -4.4, 2.0], [lo[0], 0, lo[2]], 46, { net: .08 }); else may("b3", [x + 6.6, -4.2, 1.2], [x + .6, -.3, 2.0], 62, { net: .04, nghieng: -.08 }); },
          // 3. gnaw through the spine thread from behind, pages burst out
          () => { const s = S.s, x = 2.8, p = s.cho && !s.dan ? clamp(s.k.pos) : 0, nhai = s.cho && !s.dan;
            if (s.cho) { const u = s.dan ? ease(s.t / .7) : 1; so(x + rnd(.03 + .1 * p), { st: p > .7 ? "choang" : "met", z: 2.3, a: PH, vat: .2 * sin(S.t * (5 + 15 * p)) * p }); meoO(lerp(x + 3.6, x + .9, u), -.5, lerp(0, 1.5, u) + sin(PI * u) + (nhai ? .12 * sin(S.t * 34) : 0), -PH, { p: { ...TU.dam, mouth: .5 + .5 * sin(S.t * 30) } });
              if (nhai) { if (random() < .3 + p) giay(x + .3, -.5, 2.2, 2, 6); if (random() < .2) { cu(x + .3, -.8, 2.2 + rnd(.8), C.kem, .45); tieng("cao1", .35, 2 + rnd(.3)); } glow(x + .3, -.4, 2.2, 1 + 2.6 * p, C.kim, .3 + .4 * p); CAM.sh = max(CAM.sh, .24 * p); }
              if (p > .55) locG(x, 0, p * .8); xoayM("c1", [x + .3, -.2, 2.2], 1.3 - .8 * p, 6.2 - 2.2 * p, 3.0 - .6 * p, 56 - 4 * p, { lia: .5, net: .1, nghieng: -.09 * p * sin(S.t * 3) }); return; }
            if (s.hong) { truot(() => so(x, { st: "gam", z: 2.3 }), -6); return; }
            const u = out(s.t / .9); so(lerp(x, x - .6, u), { st: "choang", z: 2.3 + 1.2 * sin(PI * u), a: PH + 5 * u, vat: sin(PI * u) }); meoO(lerp(x + .9, x + 4.4, u), -.6, 1.5 * (1 - u) + 1.8 * sin(PI * u), -PH, u < 1 ? { p: TU.da, spin: -TAU * ease(u) } : { p: TU.dap }); if (s.don === 2) { cuNang(x + .2, -.6, 2.3, mauKhi(), 1.4, true); ke("loctrang"); giay(x, 0, 2.3, 50, 13); } locG(x, 0, 1 - u); may("c2", [x - 6.6, -6.0, 1.2], [x + .2, 0, 2.2], 60, { lia: .25, net: .04 }); },
          // 4. kick the covers shut with a bang; the ledger lies closed with one hole left; the rat names no one
          () => { const s = S.s, x = 2.0, boss = () => so(x, { st: "choang", z: 2.0, a: -PH });
            if (s.cho) { boss(); meoO(-3.4 - .5 * s.q, -.3, 0, PH, { st: "di", spd: 2 + 8 * s.q, p: TU.thu(1.4 * s.q) }); chuanBi(); may("d1", [-6.6 + .8 * s.q, -3.0, .5], [x, 0, 2.2], 58 - 8 * s.q, { lia: .5, net: .12, nghieng: -.06 * s.q }); return; }
            if (s.hong) { truot(boss, -7); return; }
            const u = s.t;
            if (u < .3) { const w = vaoN(u / .3); boss(); meoO(lerp(-3.9, x - .3, w), -.4, lerp(0, 4.0, w), PH, { p: TU.bo }); vet(0, S.m.x - .4, 0, S.m.z + .3, .8, mauKhi()); vach(1, 1); KK.quaD = .1; may("d2", [x - 5.4, -3.6, 2.2], [x, 0, 2.6], 70, { net: 0, nghieng: .08 }); return; }
            if (u < 2.6) { const sap = doan(u, .34, .5), roi = vaoN(doan(u, .7, 1.55)), z = lerp(2.0, .5, roi); so(u < 1 ? x + rnd(.08) : x, { st: sap < 1 ? "gap" : "an", k: 1, fired: true, z, a: -PH });
              meoO(x - .3 - 2.9 * out(doan(u, .55, 1.3)), -.4, max(0, (z + 1.6) * (1 - out(doan(u, .55, 1.3))) + 1.2 * sin(PI * doan(u, .55, 1.3))), PH, u < .55 ? { p: TU.vung } : u < 1.3 ? { p: TU.da, spin: -TAU * ease(doan(u, .55, 1.3)) } : { p: TU.dap });
              if (s.don === 2 && u < 1) { chot(x - .3, -.9, 2.4, 1.5, C.kim); tieng("damda", 1, .45); giay(x, 0, 2.2, 40, 12); ke("gap"); } if (qua(1.58)) { ke("dongan", { x, y: 0 }); nuocVo(x, 0, .5); tieng("songda", .8, .8); } may("d3", [x - 5.6 + .6 * u, -6.2, 2.4 - .5 * u], [x - .2, 0, lerp(2.4, .9, roi)], 58, { lia: .2, net: 0, nghieng: -.07 * (1 - roi) }); return; }
            const v = u - 2.6; so(x, { st: "an", k: 1, fired: true, z: .45, a: -PH });
            // one glowing hole in the middle of the cover, scraps of paper drifting down
            const lo = ease(doan(v, .2, 1.4)); glow(x, -.3, 1.2, .9 * lo + .08 * sin(S.t * 3), C.kim, .85); if (random() < .25) hat(x, -.3, 1.2, rnd(.3), rnd(.3), 1.2, C.kim, .13, 1.6, 0); if (v < 2.5 && random() < .4) hat(x + rnd(4), rnd(3), 3 + rnd(1), rnd(.6), rnd(.6), -1.2, [.96, .9, .74], .2, 1.8, 0);
            const den_ = ease(doan(v, 1.0, 2.6)), X = lerp(x - 3.2, x - 1.7, den_); if (den_ > 0 && den_ < 1) chay(X, lerp(-.4, -.9, den_), PH, .35);
            else { const chu = v > 5.6, lac = v > 7.0 && v < 8.4 ? sin((v - 7.0) * 14) : 0; meoO(den_ < 1 ? x - 3.2 : x - 1.7, den_ < 1 ? -.4 : -.9, 0, PH - .5 * ease(doan(v, 3.0, 3.8)) + .5 * ease(doan(v, 5.6, 6.0)), { st: "ngoi", p: { nod: v < 3 ? .3 : chu && v < 7 ? .5 : -.1, turn: .55 * ease(doan(v, 3.4, 4.0)) * (1 - doan(v, 5.4, 5.8)) + .5 * lac, eye: v > 4.2 && v < 5.6 ? .12 : chu && v > 8.6 ? .25 : 1, mouth: v > 7.0 && v < 8.4 ? abs(sin(S.t * 20)) : 0, tilt: v > 8.6 ? .2 : 0 } }); }
            // the nicked lines at the end of the ledger appear on the water
            if (v > 5.4) { const k = ease(doan(v, 5.4, 6.4)); for (let i = 0; i < 5; i++) if (k > i * .2) glow(x - 1.0 + i * .5, -2.0, .12, .5, i === 2 ? DO : C.kim, .8); if (qua(8.0)) tieng("hoanhao", .5, .7); }
            if (qua(9.6)) tieng("keu", .5, 1.6);
            if (v < 3.0) may("d4", [x - 4.4 + .4 * v, -4.8, 2.6 - .2 * v], [x - .4, -.2, .8], 48, { net: .25 }); else if (v < 5.4) may("d5", [x - 1.6, -5.0 + .2 * (v - 3), 1.1], [x - 1.4, -.6, .9], 40, { lia: .6, net: .4 }); else xoayM("d6", [x - .7, -.8, .8], -.25 + .1 * (v - 5.4), 5.2 + .8 * (v - 5.4), 2.6 + .6 * (v - 5.4), 50, { lia: .9, net: .15 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
