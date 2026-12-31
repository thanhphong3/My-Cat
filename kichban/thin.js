/* Cinematic script for the Dragon (Thìn) chapter (playing the Dragon: a wisp of mist, floating low). How to write: kichban/README.md. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, GAT, TRA, HAT, GIU, mua, CK, TICH, DON } = R;
  /** the dragon's own dodge: custom label, the world slows as the attack arrives */
  const NE_ = (label, vao, lead = 1.0, T = 1.3) => L(label, vao, lead, T, { cham: [[.05, .55, .4]], hut: .06 });

  /** the chapter's shared kit, built from S */
  const nghe = S => {
    const { meoO, clamp, truot } = S;
    /** lash: c 0 lash right, 1 lash left, 2 raise high; u 0..1 is lash progress */
    const quat = (x, y, z, a, u, c = 0) => { const m = S.m; m.combo = c; m.d = .4; m.t = .39 * clamp(u); meoO(x, y, z, a, { st: "cao" }); };
    /** flying dragon: st di ban may bo ne dau */
    const bay = (x, y, z, a, st = "di", spd = 0) => meoO(x, y, z, a, { st, spd });
    /** frame for one beat: cho(u lead-in 0..1, q closing circle), ra(t seconds after the hit), hong: boss on a miss */
    const nh = o => () => { const s = S.s; if (s.cho) o.cho(s.dan ? clamp(s.t / s.nh.vao) : 1, s.q); else if (s.hong) truot(() => o.hong(s.t), o.x ?? -6); else o.ra(s.t); };
    /** dragon projectiles: da (rock), mua (raindrop), song (wave) */
    const phun = (kieu, x, y, z, vx = 1, vy = 0, i = 0) => S.A.p.push({ id: 900 + i, k: "sen", kieu, x, y, z, vx, vy, vz: 0, t: S.t % 3 + 1 });
    /** pull clouds over the bay, k 0..1 */
    const keoMay = k => { S.A.che = k <= 0 ? 0 : 2.9 - .34 * clamp(k); };
    return { quat, bay, nh, phun, keoMay };
  };

  /* ============================================================ Thuồng Luồng
     snap → water spout → dive then lunge → eat the offerings (throw rocks) → tail splash. Finisher: wrap a rock in mist, throw it to loosen the fake horns, lash them into the water, then the dragon puts on the real whiskers and horns and sneezes. */
  R.them("thuongluong", {
    kt: { R: 1.8, H: 2.3, Z: 0, X: 3.0, M: 3.1, xa: 7.0, khi: 3.4, nz: 2.3, dan: "nuoc" },
    hoi: [
      { id: "thuongluong_dop", pha: 1, mau: .17, nhip: [NE_("LƯỢN NGANG!", 1.6), J("QUẤT TỚI TẤP!", .6, .9, 2.5, [...mua(.42, 6, .13), [1.25, 4, 2]], { cham: [[1.25, 1.4, .35]], hut: .3 })] },
      { id: "thuongluong_phun", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), K("NHẢ MƯA!", .4, .95, 2.4, [[.6, 5, 2]], { hut: .2 })] },
      { id: "thuongluong_lan", pha: 2, mau: .17, nhip: [NE_("VỌT LÊN!", 2.1), K("QUẤT XUỐNG!", .6, .95, 2.8, [[.45, 6, 2]], { cham: [[0, .3, .5]], hut: .2 })] },
      { id: "thuongluong_cung", pha: 2, mau: .17, nhip: [GIU(1.8), K("NÉM ĐÁ!", .4, .95, 2.3, [[.45, 5, 2]], { hut: .2 })] },
      { id: "thuongluong_quay", pha: 3, mau: .19, nhip: [NE_("VỌT QUA SÓNG!", 1.9), NE_("TAN SƯƠNG!", .25, .85), J("CUỘN MÌNH!", .4, .9, 2.4, [...mua(.2, 6, .11), [1.25, 5, 2]], { hut: .2 })] },
    ],
    ket: [TICH(2.6, .8), CK("K", "NÉM ĐÁ!", .6, 1.0, 1.7, [[.45, 2, 2]], { cham: [[.2, .45, .5]] }), CK("J", "QUẤT VĂNG SỪNG!", .6, .95, 1.8, [[.3, 3, 2]], { cham: [[.1, .35, .45]] }), CK("K", "ĐỘI SỪNG THẬT!", .7, 1.0, 9.4, [[.3, 1, 1], [7.6, 1, 2]])],
    en: { "LƯỢN NGANG!": "SWERVE ASIDE!", "QUẤT TỚI TẤP!": "WHIP FLURRY!", "NHẢ MƯA!": "SPIT RAIN!", "VỌT LÊN!": "SOAR UP!", "QUẤT XUỐNG!": "WHIP IT DOWN!", "NÉM ĐÁ!": "THROW THE ROCK!", "VỌT QUA SÓNG!": "LEAP THE WAVE!", "TAN SƯƠNG!": "TURN TO MIST!", "CUỘN MÌNH!": "COIL AROUND!", "QUẤT VĂNG SỪNG!": "WHIP THE HORNS OFF!", "ĐỘI SỪNG THẬT!": "WEAR THE REAL HORNS!" },

    canh: S => {
      const { bo, ke, keu, dan, tra, song, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, nuocVo, vong, cot, qua, chuanBi, bongMa, chop, chot,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const { quat, bay, nh, phun, keoMay } = nghe(S);
      const DA0 = [[-6.5, 3.8], [6.8, -4.6]];
      /** place Thuồng Luồng; da: the rocks floating on the water */
      const tl = (x, o = {}, da = DA0) => { bo(x, { ...o, b: { sung: o.sung ?? 3, lech: o.lech || 0 } }); const A = S.A; A.than = 8; A.khuc = []; keoMay(0); A.da = da.map(([X, Y, n], i) => ({ i, x: X, y: Y, cho: 0, t: n ?? 9 })); };
      /** offering stands: sticky rice cakes and bananas floating around the raft before its mouth */
      const cung = (x, y, roi = 0) => { for (let i = 0; i < 5; i++) { const px = x - 2.4 + .4 * i + rnd(.02) - 2 * roi * sin(i * 2), py = y - .8 + .3 * sin(i * 2) + 2 * roi * cos(i * 3), z = .25 + 2.6 * sin(PI * clamp(roi)); glow(px, py, z, .55, i % 2 ? C.kim : C.sanho, .9); } };
      const phunTL = { dau: (x, u) => { tl(x, { st: "phun", loai: "dan", k: u }); for (let i = 0; i < 3; i++) hat(x - 2 + rnd(.6), rnd(.6), 2.6 + rnd(.6), 3 * u, 0, -1, C.nuoc, .2, .3, 0, 0); if (qua(.15)) ke("bao", { loai: "dan" }); }, nem: x => tl(x, { st: "phun", loai: "dan", k: 1, fired: true }), no: () => ke("ra", { loai: "dan" }) };

      return {
        ra: w => { const u = ease(w / 1.5); tl(6.2 - 1.2 * u, { st: w > 1.6 ? "gam" : "nghi", z: -3.4 * (1 - u), cuiDau: .25 * (1 - u) }); if (w < 1.5) { if (random() < .7) splash(5 + rnd(2.5), rnd(2.5), 1.1); ripple(5 + rnd(1), rnd(1), 1.6); cung(4.6, -.4); CAM.sh = max(CAM.sh, .2); } if (qua(2.3)) { nuocVo(5.2, 0, .5); tieng("songda", .7, .8); } if (qua(3.55)) keu(.7); },

        hoi: {
          thuongluong_dop: [
            // the eel head draws back then strikes, the dragon glides aside and turns to mist as the jaws close
            nh({ x: -7,
              cho: (u, q) => { const x = lerp(5.8 + 1.2 * u, -2.0, q ** 1.6); tl(x, { st: "dop", loai: "quat", k: max(u * .9, q), fired: q > .7 }); bay(-4, 0, .2, PH); if (qua(.3)) ke("bao", { loai: "quat" }); if (q > .1) { nuocXe(x + 1.6); beam(x + 3, 0, .3, x - 1, 0, 1.8, .04 + .06 * q, C.nuoc); } chuanBi(); may("a", [-7.4 + 1.2 * q, -5.8 + .6 * q, .8], [lerp(2.5, -1.6, q), .2, 2.3], 60, { lia: .3, net: .08, nghieng: -.07 * q }); },
              ra: t => { const v = out(t / .5), x = -2.0 - 1.4 * out(t * 3); tl(x, { st: "dop", loai: "quat", k: 1, fired: true }); bay(-4 + 1.6 * v, -2.8 * v, .2 + 1.1 * sin(PI * clamp(t / 1.1)), PH + .5 * v, t < .4 ? "ne" : "di", 6); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("ne", 1, .9); tieng("trungnang", .5, .6); splash(-4, 0, 2.6); cu(-4, 0, 1.2, C.nuoc, 1.2); bongMa(mauKhi(), .5); } xoayM("b", [-2.4, -.8, 1.7], -.55 + .5 * ease(t / 1.2), 7.2, 1.4, 58, { net: .1, nghieng: .07 * (1 - clamp(t)) }); },
              hong: () => tl(-3, { st: "dop", loai: "quat", k: 1, fired: true }) }),
            // the dragon coils once around the long neck, lashing beat by beat from both sides
            nh({ x: -7,
              cho: (u, q) => { tl(2.6, { st: "met" }); bay(lerp(-4.4, -.9, ease(u)), -1.1, .5 + .4 * q, PH); khi(S.m.x, S.m.y, .4, 1.4, mauKhi(), .3 + .4 * q); chuanBi(); xoayM("c", [1.2, 0, 2.2], -.9 + .25 * q, 7.6 - .8 * q, 1.3, 58, { lia: .35, nghieng: -.04 * q }); },
              ra: t => { if (t < 1.22) { const g = -PH + t * 5.6, x = 2.6 + 2.4 * sin(g), y = -2.4 * cos(g), z = .6 + 1.7 * t, i = S.floor(t / .2); tl(2.6 + rnd(.05), { st: "loang", cuiDau: .15 * sin(t * 16) }); quat(x, y, z, ang(2.6 - x, -y), (t % .2) / .2, i % 2); if (S.s.don === 0) { cu(2.6 - .6 * sin(g), .6 * cos(g), 2.0 + .25 * i, C.kem, .8); slash(2.6, -.8, 2.2 + .2 * i, 1.5, i % 2 ? -.7 : .7, i % 2 ? C.ngoc : C.kim, i % 2 ? -1 : 1); } vet(0, x, y, z + .4, .6, mauKhi()); vach(.3); xoayM("d", [2.6, 0, 2.6], -.7 + .7 * t, 8.4, 1.2 + 1.2 * t, 60, { lia: .2, nghieng: .06 * sin(t * 5) }); return; }
                const v = out((t - 1.25) / 1); if (S.s.don === 2) { chot(1.7, -.6, 3.0, 1.1); slash(1.7, -1, 3.0, 2.6, PH, C.kem); } tl(2.6 + 2.4 * v, { st: "choang", z: -1.4 * v, cuiDau: -.5 * sin(PI * v) }); bay(-1.6 - 2 * v, -.8, 2.2 * (1 - v) + .2, PH); if (qua(1.7)) { nuocVo(5, 0, .6); } may("e", [-5.8, -5.6 - v, 1.0], [2.4, 0, 2.2 - .8 * v], 60, { lia: .3, net: .08 }); },
              hong: () => tl(2.6, { st: "quay", loai: "song", k: 1, fired: true }) })],

          thuongluong_phun: [tra(0, phunTL), tra(1, phunTL),
            // spits rain: drops form a ring before the snout then pour down
            nh({ x: -7,
              cho: (u, q) => { tl(4.4, { st: "met" }); bay(-4, 0, .8 + .5 * q, PH, q > .05 ? "may" : "di"); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + S.t * 3, r = 1.7 - .9 * q; if (i / 12 < .2 + q) phun("mua", -2.4, sin(a) * r, 1.4 + cos(a) * r, 1, 0, i); } glow(-2.4, 0, 1.4, .8 + 2.4 * q, C.nuoc, .8); chuanBi(); may("a", [-7.6, -3.2 + .6 * q, 2.0], [1.4, 0, 1.9], 58 - 6 * q, { lia: .4, net: .1, nghieng: .06 * q }); },
              ra: t => { const v = out((t - .6) / 1.2); bay(-4 - .7 * sin(PI * clamp(t / .5)), 0, 1.2, PH, t < .9 ? "ban" : "di"); if (t < .9) for (let i = 0; i < 24; i++) { const w = (t * 2.2 - i * .055); if (w > 0 && w < 1) phun("mua", lerp(-2.4, 2.8, w), sin(i * 2.4) * (1 - w) * 1.8 + rnd(.1), 1.4 + cos(i * 2.4) * (1 - w) * 1.4 + w, 1, 0, i); } if (qua(.3)) tieng("ban", 1, .7); if (t < .6) { tl(4.4, { st: "met" }); may("b", [-5.2, -4.6, 1.5], [1.2, 0, 2.0], 66, { lia: .15 }); return; } if (S.s.don === 2) { cuNang(2.8, -.4, 2.4, C.nuoc, 1.2); splash(3, 0, 2.6); } tl(4.4 + 2.2 * v, { st: "choang", z: -.9 * v, cuiDau: -.6 * sin(PI * v) }); for (let i = 0; i < 4; i++) hat(b_().x - 2 + rnd(2), rnd(2), 3.5 + rnd(1), rnd(2), rnd(2), -6, C.nuoc, .18, .5, -9); may("c", [-3.0, -6.4, .9], [3.4 + v, 0, 2.0], 56, { lia: .3, nghieng: -.05 * (1 - v) }); },
              hong: () => tl(4.4, { st: "phun", loai: "dan", k: 1, fired: true }) })],

          thuongluong_lan: [
            // it dives, a dark shadow tracks under the dragon then bursts straight up
            nh({ x: -7,
              cho: (u, q) => { const sx = lerp(5, -2.6, u < .35 ? 0 : (u - .35) / .65 * .55 + .45 * q), sy = 2.6 * sin(u * 5.5) * (1 - u) * (1 - q); tl(sx, { y: sy, st: "lan", loai: "lan", k: u, z: u < .35 ? -3.4 * ease(u / .35) : -3.4 }); if (qua(.05)) { ke("bao", { loai: "lan" }); tieng("dap", 1, .6); } if (u > .35) { S.A.h.push({ k: "tron", src: "troi", x: sx, y: sy, r: 2.6 + .8 * q, t: .35 + .65 * q, T: 1, no: false }); quad(1, sx, sy, .1, 4.6 - 1.4 * q, 4.6 - 1.4 * q, .05, C.sanho, .3 + .6 * q, true); } bay(-2.6, 0, .3 + .25 * q, PH); may("a", [-7.0, -6.6 + q, 4.8 - 1.6 * q], [-1.2, 0, .3], 56 + 6 * q, { lia: .35, net: .05, nghieng: .05 }); },
              ra: t => { const v = out(t / .45), r = out(t / .9); tl(-2.6, { st: "lan", loai: "lan", k: 1, fired: true, z: -3.4 + 4.6 * v - 1.2 * ease(doan(t, .6, 1.2)) }); bay(-2.6 - 1.2 * r, 0, .5 + 6.4 * r, PH, "bo"); if (qua(0)) { ke("ra", { loai: "lan" }); nuocVo(-2.6, 0, .75); tieng("songda", 1, .7); } vet(0, S.m.x, 0, S.m.z + .5, .7, mauKhi()); vach(.4); may("b", [-8.4, -5.8, 1.0], [-2.6, 0, 1.8 + 3.2 * r], 66, { lia: .15, nghieng: -.08 * (1 - r) }); },
              hong: () => tl(-3, { st: "lan", loai: "lan", k: 1, fired: true, z: .6 }) }),
            // from above, curls and plunges to lash the top of its head
            nh({ x: -7,
              cho: (u, q) => { tl(-.6, { st: "met" }); bay(lerp(-3.8, -3.2, u), 0, 6.9 + .5 * q, PH, q > .02 ? "may" : "di"); khi(S.m.x, 0, S.m.z - .2, 1.6, mauKhi(), .4 + .5 * q); chuanBi(); may("c", [-7.2 + .5 * q, -3.4, 8.4 - .4 * q], [-.6, 0, 2.6], 56, { lia: .4, net: .1, nghieng: .08 * q }); },
              ra: t => { if (t < .45) { const w = vaoN(t / .45); tl(-.6, { st: "met", cuiDau: -.2 }); bay(lerp(-3.2, -1.6, w), 0, lerp(7.4, 3.0, w), PH, "bo"); vet(0, S.m.x - .4, 0, S.m.z + .6, 1.0, mauKhi()); vach(1, 1); may("d", [-5.0, -6.2, 3.0], [-.8, 0, 3.6], 68, { net: 0, nghieng: .09 }); return; }
                const v = out((t - .45) / 1.1); if (S.s.don === 2) { chot(-.8, -.6, 3.0, 1.4, C.ngoc); slash(-.8, -1.2, 3.0, 3.2, .1, C.kem); nuocVo(-.6, 0, .9); } tl(-.6 + 4.2 * v, { st: "choang", z: -2.2 * sin(PI * clamp(v * .8)), cuiDau: .5 * (1 - v) }); quat(-1.8 - 2 * v, -.4, 2.6 * (1 - v) + .2, PH, doan(t, .45, .8), 2); if (qua(1.3)) splash(1.6, 0, 3); may("e", [-6.4 - v, -6.0, 2.2 - v], [.6 + 1.6 * v, 0, 1.6], 62, { lia: .25, net: .06 }); },
              hong: () => tl(-.6, { st: "gam" }) })],

          thuongluong_cung: [
            // it climbs up to chew the cakes; the dragon holds K, mist slips under and lifts the rock
            nh({ x: -8,
              cho: (u, q) => { const da = q > .02 ? [DA0[1]] : [[-2.6, -1.6], DA0[1]]; tl(5.6, { st: "cung", loai: "an", k: u, fired: u > .5 }, da); cung(5.6, 0); if (S.s.dan && (qua(.9) || qua(1.3) || qua(1.7))) ke("nhaicung", { x: 4.4, y: -.6, z: 2.4 }); bay(-4.6, -.6, .4, PH); if (q > 0 || S.s.k && S.s.k.held) { const m = S.m; m.hon = { x: -2.6, y: -1.6, i: 0 }; m.daNem = false; meoO_("muon", .2 * q); khi(-2.6, -1.6, .2 + 1.5 * q, 1.4, mauKhi(), .4 + .6 * q); if (S.s.k.held) { ripple(-2.6, -1.6, .8 + q); CAM.sh = max(CAM.sh, .15 * q); } } S.s.dan && u < .6 ? canMat(u / .6) : xoayM("a", [-.4, -.4, 2.0], -.85 + .3 * q, 9.6 - 2.2 * q, 1.5, 58, { lia: .5, net: .06, nghieng: -.05 * q }); },
              ra: t => { const w = out(t / .6); tl(5.6, { st: "cung", loai: "an", k: 1, fired: true }, [DA0[1]]); cung(5.6, 0); const m = S.m; m.hon = { x: -2.6, y: -1.6, i: 0 }; m.daNem = false; meoO_("muon", .2); phun("da", lerp(-2.6, -3.4, w), lerp(-1.6, -1.0, w), 1.7 + 1.6 * w, 1, 0); if (qua(0)) tieng("truot", .8, .8); may("b", [-8.0, -4.4, 1.0], [.4, -.6, 2.6 + w], 62, { lia: .2 }); },
              hong: () => tl(5.6, { st: "cung", loai: "an", k: 1, fired: true }) }),
            nh({ x: -8,
              cho: (u, q) => { tl(5.6, { st: "cung", loai: "an", k: 1, fired: true }, [DA0[1]]); cung(5.6, 0); bay(-4.6, -.6, .4, PH, "may"); phun("da", -3.4 - .5 * q, -1.0, 3.3 + .2 * sin(S.t * 6), 1, 0); glow(-3.4 - .5 * q, -1.0, 3.3, 1.2 + 2 * q, mauKhi(), .6); chuanBi(); may("c", [-9.2 + q, -3.4, 3.2], [1.6, -.4, 2.6], 56 - 6 * q, { lia: .35, net: .1 }); },
              ra: t => { bay(-4.6 + 1.4 * out(t * 3), -.6, .5, PH, t < .5 ? "ban" : "di"); if (t < .45) { const w = t / .45, x = lerp(-3.6, 3.6, w); tl(5.6, { st: "cung", loai: "an", k: 1, fired: true }, [DA0[1]]); phun("da", x, lerp(-1, -.2, w), 3.3 + 1.0 * sin(PI * w), 1, 0); vet(1, x, -.6, 3.3 + 1.0 * sin(PI * w), .8, mauKhi()); may("d", [x - 3.6, -3.8, 3.4], [x + 1.6, 0, 3.0], 58, { net: .04 }); return; }
                const v = out((t - .45) / 1); if (S.s.don === 2) { cuNang(3.6, -.4, 3.4, C.kim, 1.2); ke("roisung", { x: 3.8, y: 0 }); ke("sac"); } tl(5.6 + 1.2 * v, { st: "loang", sung: 2, cuiDau: -.4 * sin(PI * clamp(v * 1.4)) + .25 * sin(t * 18) * (1 - v) }, [DA0[1]]); cung(5.6, 0, doan(t, .45, 1.4)); if (qua(1.3)) splash(4, -1, 2); may("e", [1.2, -6.8, 2.0], [4.6, 0, 2.6 - .5 * v], 52, { lia: .2, net: .15, nghieng: -.04 }); },
              hong: () => tl(5.6, { st: "cung", loai: "an", k: 1, fired: true }) })],

          thuongluong_quay: [
            // tail slaps the water, three rings spread: leap over the top
            nh({ x: -7,
              cho: (u, q) => { tl(3.6, { st: "quay", loai: "song", k: max(u, q), cuiDau: .2 }); if (qua(.2)) ke("bao", { loai: "song" }); if (q > .02) song(3.6, 0, lerp(1, 7, q)); splash(6.5 + rnd(1), rnd(2), .6 + u); bay(-4, 0, .2, PH); may("a", [-10 + u, -5.6, 5.0 - u], [-.4, 0, .8], 58, { lia: .3, net: .05, nghieng: .07 }); },
              ra: t => { tl(3.6, { st: "quay", loai: "song", k: 1, fired: true }); song(3.6, 0, 7 + 9 * t); if (qua(0)) { ke("ra", { loai: "song" }); tieng("songda", .8, 1.2); tieng("nhay", 1, .9); } const w = clamp(t / 1.2); bay(-4 + .8 * w, 0, .2 + 4.2 * sin(PI * w), PH, "bo"); vet(0, S.m.x, 0, S.m.z + .5, .5, mauKhi()); xoayM("b", [-3, 0, 2.0], -.9 + .7 * ease(w), 8.2, .9, 62, { lia: .15, nghieng: -.06 }); },
              hong: () => tl(3.6, { st: "quay", loai: "song", k: 1, fired: true }) }),
            // the second wave is higher than the head: turn to mist and let it pass through
            nh({ x: -7,
              cho: (u, q) => { tl(3.6, { st: "quay", loai: "song", k: 1 }); if (qua(.1)) ke("bao", { loai: "song" }); for (let i = 0; i < 3; i++) phun("song", lerp(2, -2.8, q), (i - 1) * 1.7, 1.0 + .4 * u + .8 * q, -1, 0, i); bay(-4, 0, .4, PH); canMatRong(q); },
              ra: t => { tl(3.6, { st: "quay", loai: "song", k: 1, fired: true }); for (let i = 0; i < 3; i++) phun("song", -2.8 - 12 * t, (i - 1) * 1.7, 1.8, -1, 0, i); bay(-4 + .6 * out(t), 0, .5, PH, t < .55 ? "ne" : "di"); if (qua(0)) { tieng("ne", 1, .7); splash(-4, 0, 2.8); bongMa(C.ngoc, .7); } if (qua(.55)) { quad(3, -3.4, 0, 1.2, .4, 3.6, .4, mauKhi(), 1); tieng("hien", .9, 1.3); } may("c", [-6.8 + t, -4.2, 1.5], [-3.6, 0, 1.3], 52, { lia: .15, net: .2 }); },
              hong: () => tl(3.6, { st: "quay", loai: "song", k: 1, fired: true }) }),
            // coil around the neck, hoist it off the bay and slam it down
            nh({ x: -7,
              cho: (u, q) => { tl(3.6, { st: "met" }); bay(lerp(-4, .4, ease(u)), -.8, .8, PH); khi(S.m.x, -.8, .6, 1.6, mauKhi(), .4 + .5 * q); chuanBi(); may("d", [-4.4 + q, -6.8, .9], [2.6, 0, 2.6], 60 - 4 * q, { lia: .35, net: .08, nghieng: -.06 * q }); },
              ra: t => { if (t < 1.25) { const g = t * 9, nang = ease(doan(t, .3, 1.25)) * 3.2, x = 3.6 + 1.9 * sin(g - PH), y = -1.9 * cos(g - PH), z = .5 + 2.2 * (t % .7) / .7 + nang; tl(3.6, { st: "loang", z: nang, cuiDau: .2 * sin(t * 20) }); bay(x, y, z, g, "di", 12); if (S.s.don === 0) { cu(3.6 + rnd(1), -.9, 1.6 + nang + rnd(1), mauKhi(), .65); vong(3.6, 0, nang * .5, 3, .8, .3, C.nuoc); } vet(0, x, y, z + .4, .8, mauKhi()); hat(3.6 + rnd(1), rnd(1), nang, rnd(1), rnd(1), -3, C.nuoc, .2, .5, -9); may("e", [-2.6, -9.2, 1.4], [3.4, 0, 2.4 + nang * .8], 58, { lia: .2, net: .04, nghieng: .05 * sin(t * 4) }); return; }
                const v = doan(t, 1.25, 1.55), z = 3.2 * (1 - vaoN(v)); if (S.s.don === 2) chot(3.2, -.8, 4.6, 1.3); tl(3.6, { st: "choang", z: z - 1.2 * doan(t, 1.5, 2), cuiDau: .5 }); if (qua(1.55)) { nuocVo(3.6, 0, 1.1); tieng("songda", 1, .6); } quat(.2 - 2 * out((t - 1.25)), -.8, 3.4 * (1 - doan(t, 1.4, 2.3)) + .3, PH, doan(t, 1.25, 1.6), 2); may("f", [-5.6, -8.0, 2.4], [2.6, 0, 1.8], 60, { lia: .3, nghieng: -.04 }); },
              hong: () => tl(3.6, { st: "quay", loai: "song", k: 1, fired: true }) })],
        },

        ket: [
          // 1. it slithers onto the stand to chew the cakes; mist wraps the big rock and slowly lifts it out of the water
          nh({ x: -8,
            cho: (u, q) => { tl(5.8, { st: "cung", loai: "an", k: u, fired: u > .4 }, []); cung(5.8, 0); if (S.s.dan && qua(1.2)) ke("nhaicung", { x: 4.4, y: -.6, z: 2.4 }); const m = S.m; m.hon = { x: -2.4, y: -1.2, i: 2 }; m.daNem = false; if (q > 0 || S.s.k && S.s.k.held) { bay(-5, -.4, .4, PH); meoO_("muon", .2 * q); khi(-2.4, -1.2, .3 + 1.7 * q, 1.8, mauKhi(), .3 + .7 * q); ripple(-2.4, -1.2, .6 + 1.4 * q); if (S.s.k.held) CAM.sh = max(CAM.sh, .25 * q); } else { bay(-5, -.4, .4, PH); DA_(-2.4, -1.2); } if (S.s.dan && u < .55) canMat(u / .55); else xoayM("k1", [-1.8, -.6, 1.6], -1.4 + .9 * q, 7.8 - 1.4 * q, .8 + .5 * q, 60, { lia: .5, net: .05, nghieng: .07 * q }); },
            ra: t => { const w = out(t / .7); tl(5.8, { st: "cung", loai: "an", k: 1, fired: true }, []); cung(5.8, 0); bay(-5, -.4, .4 + .8 * w, PH, "may"); phun("da", -2.6, -1.0, 1.7 + 2.6 * w, 1, 0); khi(-2.6, -1, 1.7 + 2.6 * w, 1.4, mauKhi(), .7); if (qua(0)) { nuocVo(-2.4, -1.2, .45); tieng("hien", .8, .8); } for (let i = 0; i < 3; i++) hat(-2.6 + rnd(.5), -1 + rnd(.5), 1.4 + 2.6 * w, 0, 0, -3, C.nuoc, .16, .5, -9); may("k1b", [-7.8, -3.6, .6], [-1.6, -.8, 2.6 + 1.2 * w], 58, { lia: .25 }); },
            hong: () => tl(5.8, { st: "cung", loai: "an", k: 1, fired: true }) }),
          // 2. fling the rock right at the tie: the horns slip askew
          nh({ x: -8,
            cho: (u, q) => { tl(5.8, { st: "cung", loai: "an", k: 1, fired: true }, []); cung(5.8, 0); bay(-5, -.4, 1.2, PH, "may"); phun("da", -2.6 - 1.2 * q, -1.0, 4.3 + .3 * q, 1, 0); glow(-2.6 - 1.2 * q, -1, 4.3, 1 + 3 * q, mauKhi(), .7); chuanBi(); may("k2", [-9.4 + 1.6 * q, -2.6, 4.6 - .6 * q], [3.8, -.2, 2.8], 54 - 8 * q, { lia: .45, net: .12, nghieng: -.06 * q }); },
            ra: t => { bay(-5 + 2 * out(t * 3), -.4, 1.2 - .6 * out(t), PH, t < .5 ? "ban" : "di"); if (t < .45) { const w = t / .45, x = lerp(-3.8, 3.9, w), z = lerp(4.6, 3.6, w) + 1.2 * sin(PI * w); tl(5.8, { st: "gam" }, []); phun("da", x, lerp(-1, -.3, w), z, 1, 0); vet(1, x, -.5, z, 1.1, mauKhi()); vach(.7); may("k2b", [x - 3.2, -3.4, z + .3], [x + 2, -.2, z - .3], 60, { net: 0 }); return; }
              const v = out((t - .45) / 1.1); if (S.s.don === 2) { chot(3.9, -.5, 3.8, 1.2, C.kim); burst(3.9, -.5, 3.8, 30, C.kim, { v: 9, s: .2, l: .9, g: -10 }); ke("lungsung"); tieng("choang", 1, 1.2); } tl(5.8 + 1.4 * v, { st: "loang", sung: 1, cuiDau: -.6 * sin(PI * clamp(v * 1.3)) + .15 * sin(t * 14) }, []); cung(5.8, 0, doan(t, .45, 1.5)); phun("da", 3.9 - 1.6 * v, -.3 - 2 * v, max(.1, 3.8 - 4.2 * v * v + 1.4 * sin(PI * v)), -1, -1); if (qua(1.5)) splash(2.3, -2.3, 2); may("k2c", [.4, -6.2, 3.0], [5.0, 0, 3.2 - .7 * v], 50, { lia: .2, net: .18, nghieng: .06 }); },
            hong: () => tl(5.8, { st: "cung", loai: "an", k: 1, fired: true }) }),
          // 3. circle just above the water then slam the whole body into the dangling horns
          nh({ x: -8,
            cho: (u, q) => { tl(4.4, { st: "choang", sung: 1 }, []); const g = -PH - 1.6 * (1 - u) ; bay(lerp(-4.4, -1.4, u), -2.6 * sin(PI * u), .5 + 1.6 * q, PH, "di", 8); khi(S.m.x, S.m.y, S.m.z, 1.7, mauKhi(), .4 + .6 * q); chuanBi(); may("k3", [-5.2 + .5 * q, -5.8, .55], [2.8, 0, 3.0], 62 - 6 * q, { lia: .35, net: .08, nghieng: -.08 * q }); },
            ra: t => { if (t < .3) { const w = vaoN(t / .3); tl(4.4, { st: "choang", sung: 1 }, []); quat(lerp(-1.4, 1.6, w), -1.0, lerp(2.1, 3.3, w), PH, .25 + .75 * w, 2); vet(0, S.m.x, S.m.y, S.m.z + .4, 1.2, mauKhi()); vach(1, 1); KK.quaD = .08; may("k3b", [-3.4, -5.6, 2.4], [3.0, 0, 3.2], 70, { net: 0, nghieng: .08 }); return; }
              const v = out((t - .3) / 1.3); if (S.s.don === 2) { chot(2.6, -.8, 3.5, 1.5); slash(2.6, -1.4, 3.6, 3.4, -.5, C.kem); ke("roisung", { x: 2.8, y: 0 }); tieng("songda", .9, 1.2); } tl(4.4 + 2.0 * v, { st: "choang", sung: 0, z: -1.6 * ease(doan(t, .5, 1.4)), cuiDau: -.7 * sin(PI * v) }, []); quat(1.6 - 3.4 * v, -1.0, 3.3 * (1 - v) + .5 + 1.4 * sin(PI * v), PH, clamp((t - .3) * 4 + .9), 2);
              const hx = 2.6 + 4.2 * v, hz = max(.1, 3.6 + 5 * sin(PI * v * .9) - 3.6 * v); glow(hx, -1.2 - 2 * v, hz, 1.3, C.kim, .8); hat(hx, -1.2 - 2 * v, hz, rnd(1), rnd(1), 0, C.kim, .28, .5, -5); if (qua(1.4)) { nuocVo(6.8, -3.2, .5); tieng("nhay", .9, .7); } may("k3c", [-3.8, -8.2, 1.4], [3.8, -.8, 3.0 - .8 * v], 60, { lia: .2, net: .05, nghieng: -.05 * (1 - v) }); },
            hong: () => tl(4.4, { st: "gam", sung: 1 }, []) }),
          // 4. the horns plop into the water, it's embarrassed; the dragon disperses to peek at the stone stand, puts on the real whiskers and horns and sneezes
          nh({ x: -8,
            cho: (u, q) => { tl(4.0, { st: "choang", sung: 0, z: -1.2 }, []); bay(-3.2, -.6, .8 + .3 * q, PH); glow(-1.2, 1.2, .2, 1 + 2 * q, C.kim, .5 + .4 * q); ripple(-1.2, 1.2, .5 + q); may("k4", [-6.6 + q, -5.0, 2.2], [.4, .4, 1.1], 52, { lia: .5, net: .14 }); },
            ra: t => {
              if (t < 2.4) { const v = ease(t / 2); tl(4.0, { st: "yen", sung: 0, z: -1.2 - .5 * v, cuiDau: .2 + .35 * v }, []); cung(4.0, 0, doan(t, .3, 1.6)); bay(-2.4, -1.0, .5, PH + .2); if (qua(.3)) { splash(5.6, -2.6, 2.4); ripple(5.6, -2.6, 2.6); tieng("nhay", .8, .6); } glow(5.6, -2.6, .1, 2 * (1 - v), C.kim, .8); may("k4b", [-.6 + .5 * v, -5.2, 2.0 - .3 * v], [4.0, 0, 1.4], 48, { net: .3 }); return; }
              if (t < 4.6) { const v = (t - 2.4) / 2.2; tl(4.0, { st: "yen", sung: 0, z: -1.9, cuiDau: .5 + .08 * sin(t * 3) }, []); S.A.than = 0; bay(lerp(-2.4, -1.2, v), lerp(-1.0, .8, v), .9 - .6 * ease(v), PH - .5 * v); glow(-1.2, 1.4, .1, 2.2 + sin(t * 5) * .3, C.kim, .7); if (random() < .5) hat(-1.2 + rnd(.6), 1.4 + rnd(.4), .2, 0, 0, 1.6, C.kim, .14, 1, 0, 0); xoayM("k4c", [-1.3, .8, .8], -.55 + .4 * v, 5.4, 1.9, 50, { lia: .8, net: .25 }); return; }
              const v = t - 4.6, doi = v > 1.0; if (qua(5.6)) { quad(3, -1.2, .8, 1.2, .4, 5, .7, C.kim, 1); burst(-1.2, .8, 1.4, 36, C.kim, { v: 5, s: .18, l: 1, g: -2 }); tieng("hien", 1, 1.1); tieng("nosen", .7, 1.1); }
              tl(4.0, { st: v > 3.2 ? "gam" : "yen", sung: 0, z: -1.9 + 1.0 * ease(doan(v, 3.0, 3.6)), cuiDau: .45 - .6 * ease(doan(v, 3.0, 3.6)) }, []); S.A.than = doi ? 3 : 0;
              const hh = doan(v, 2.0, 2.8), xi = v > 2.8 && v < 3.3; bay(-1.2 - (xi ? .5 * sin(PI * (v - 2.8) / .5) : 0), .8, .5 + .5 * ease(doan(v, 1, 1.8)) + .25 * ease(hh) * (xi ? 0 : 1) + (hh > 0 && hh < 1 ? rnd(.03) : 0), PH - .55, hh > 0 && hh < 1 ? "may" : xi ? "ban" : "di");
              if (qua(7.45)) { tieng("dap", .8, 1.7); CAM.sh = .5; for (let i = 0; i < 26; i++) hat(-.4, .4, 1.2, 4 + rnd(3), -2 + rnd(2), rnd(1.5), C.kem, .5, .7, 0, .2); vong(-.4, .4, .4, 5, 1.2, .5, C.nuoc); }
              if (v < 3.4) xoayM("k4d", [-1.1, .6, 1.3 + .2 * ease(doan(v, 1, 2))], -.25 + .06 * v, 4.4 - .25 * ease(v / 3), 1.6, 46, { lia: .5, net: .45 }); else xoayM("k4e", [1.2, .4, 1.3], -.1 + .1 * (v - 3.4), 7.4 + .5 * (v - 3.4), 2.0 + .4 * (v - 3.4), 50, { lia: 1.0, net: .25 }); },
            hong: () => tl(4.0, { st: "choang", sung: 0, z: -1.2 }, []) }),
        ],
      };
      /* ---- Thuồng Luồng's own extras */
      function nuocXe(x) { if (random() < .7) splash(x + .8, rnd(.8), .9); hat(x + 1.2, rnd(.8), .4 + random(), 5, rnd(1), 1.5, C.nuoc, .2, .5, -6); }
      /** meoO resets m.t, so set the rock lift afterwards */
      function meoO_(st, k) { const m = S.m; S.meoO(m.x, m.y, m.z, PH, { st }); m.t = k; }
      function b_() { return S.b; }
      function canMatRong(q) { xoayM("m", [-4, 0, 1.2], -PH + .75 - .2 * q, 4.8 - .6 * q, 1.0, 58, { lia: .25, net: .15, nghieng: .06 }); }
      function DA_(x, y) { S.A.da = [{ i: 2, x, y, cho: 0, t: 9 }]; }
    },
  });

  /* ============================================================ The Headless God
     fan flick → wind blows the body apart → fan chop → whirlwind → kite snaps its string. Finisher: gather yourself, weave through the last gust, wrap the fan, then tell him his child is laughing out in the fields. */
  R.them("cutdau", {
    kt: { R: 1.2, H: 2.1, Z: 0, X: 2.6, M: 2.9, xa: 6.0, khi: 2.8, nz: 2.0, dan: "dieu" },
    hoi: [
      { id: "cutdau_phay", pha: 1, mau: .17, nhip: [GAT(1.5), NE_("TAN DƯỚI QUẠT!", .15, .85, .9), J("QUẤT LIỀN TAY!", .5, .9, 2.3, [...mua(.3, 5, .14), [1.2, 4, 2]], { cham: [[1.2, 1.34, .35]], hut: .25 })] },
      { id: "cutdau_thoi", pha: 1, mau: .17, nhip: [GIU(1.8), J("NHẶT KHÚC!", .4, .9, 2.0, [[1.25, 3, 2]], { hut: .2 })] },
      { id: "cutdau_bo", pha: 2, mau: .17, nhip: [NE_("TRÁNH QUẠT!", 1.9), HAT, K("QUẤT XUỐNG!", .4, .95, 2.6, [[.4, 6, 2]], { cham: [[0, .28, .5]], hut: .2 })] },
      { id: "cutdau_loc", pha: 2, mau: .17, nhip: [NE_("LUỒN TRÁI!", 1.6), NE_("LUỒN PHẢI!", .2, .85), J("XOÁY NGƯỢC!", .4, .9, 2.4, [...mua(.2, 6, .11), [1.2, 5, 2]], { hut: .2 })] },
      { id: "cutdau_dieu", pha: 3, mau: .19, nhip: [TRA(1.6), TRA(.1), K("BỔ NHÀO!", .5, .95, 3.0, [[.55, 7, 2]], { cham: [[0, .4, .55]], hut: .2 })] },
    ],
    ket: [DON("J", "GOM KHÚC!", .9, 1.0, [[.1, 1, 1]]), CK("L", "LUỒN QUA GIÓ!", .8, 1.0, 1.6, [], { cham: [[.1, .5, .5]] }), CK("K", "QUẤN LẤY QUẠT!", .6, .95, 2.0, [[.55, 3, 2]], { cham: [[.3, .55, .5]] }), CK("J", "KỂ CHUYỆN CON!", .9, 1.1, 9.6, [[.6, 1, 1], [2.4, 1, 1]])],
    en: { "TAN DƯỚI QUẠT!": "MELT UNDER THE FAN!", "QUẤT LIỀN TAY!": "KEEP WHIPPING!", "NHẶT KHÚC!": "PICK UP THE PIECES!", "TRÁNH QUẠT!": "DODGE THE FAN!", "QUẤT XUỐNG!": "WHIP IT DOWN!", "LUỒN TRÁI!": "SLIP LEFT!", "LUỒN PHẢI!": "SLIP RIGHT!", "XOÁY NGƯỢC!": "SPIN AGAINST IT!", "BỔ NHÀO!": "PLUNGE!", "GOM KHÚC!": "GATHER YOURSELF!", "LUỒN QUA GIÓ!": "THREAD THE GALE!", "QUẤN LẤY QUẠT!": "COIL THE FAN!", "KỂ CHUYỆN CON!": "TELL HIM ABOUT HIS SON!" },

    canh: S => {
      const { bo, ke, keu, dan, tra, gat, hat_, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, nuocVo, vong, cot, qua, chuanBi, bongMa, chot,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const { quat, bay, nh, phun, keoMay } = nghe(S);
      /** loose body segments drifting: ds = [[x, y, z, a]] */
      const khuc = ds => { S.A.khuc = ds.map(([x, y, z, a = 0], i) => ({ id: 60 + i, x, y, z, a: a + i, t: 0, L: 9 })); S.A.than = max(1, 8 - ds.length); };
      const than = (x, o = {}) => { bo(x, { ...o, b: { lang: o.lang || 0 } }); const A = S.A; A.than = 8; A.khuc = []; A.da = []; keoMay(0); };
      /** wind stream from the fan toward the dragon */
      const gio = (k, x = 3) => { for (let i = 0; i < 6; i++) hat(x - rnd(1.5), rnd(2.8), .3 + 3 * random(), -20 * k, rnd(1.5), rnd(.4), i % 2 ? C.kem : C.nuoc, .2, .5, 0, .1); if (random() < .4 * k) splash(rnd(5), rnd(3), .7); };
      const loc = (x, y, r = 1.5, i = 0) => S.A.h.push({ k: "loc", kieu: "loc", id: 70 + i, x, y, r, t: 2, T: 1, L: 9 });
      const quatQ = { toi: x => than(x, { st: "phay", loai: "quat", k: 1 }), dom: (x, i, k, f) => than(x, { st: "phay", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1 }), no: () => { ke("ra", { loai: "quat" }); tieng("quet", .9, .8); } };
      const dieuQ = { dau: (x, u) => { than(x, { st: "dieu", loai: "dan", k: u }); for (let i = 0; i < 3; i++) if (u > .2 * i) dan(x - 1 + i * .9, -1.4 - .5 * i, 3.2 + .6 * sin(S.t * 3 + i), -PH, false, 1); if (qua(.15)) ke("bao", { loai: "dan" }); }, nem: x => than(x, { st: "dieu", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("ne", .8, 1.3); } };

      return {
        ra: w => { const u = vaoN(w / 1.0); than(4.8, { st: w > 1.6 ? "gam" : "phay", loai: w > 1.6 ? "" : "quat", k: w < 1.6 ? .5 + .5 * sin(w * 9) : 0, z: 11 * (1 - u) }); if (w > .9 && w < 1.8) gio(1.2, 4); if (qua(3.0)) { nuocVo(4.8, 0, .55); ke("ra", { loai: "quat" }); tieng("songda", .8, 1); } if (qua(3.6)) { keu(.8); tieng("quet", 1, .7); } },

        hoi: {
          cutdau_phay: [gat(0, quatQ),
            // fan sweeps at head height: turn into patches of mist drifting under the ribs
            nh({
              cho: (u, q) => { than(1.9, { st: "phay", loai: "quat", k: max(u, q), s: -1 }); bay(-1.6, 0, .3, PH); beam(.6, 3 - 2 * q, 2.0, -2.4, -3 * q, 1.4, .03 + .08 * q, C.sanho); may("a", [-2.2 - q, -5.0 + q, .5], [0, 0, 1.6], 60, { lia: .25, net: .1, nghieng: .08 * q }); },
              ra: t => { than(1.9, { st: "phay", loai: "quat", k: 1, fired: true, s: -1 }); bay(-1.6 + 1.2 * out(t * 2), 0, .15, PH, t < .5 ? "ne" : "di"); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .7); tieng("ne", .9, 1); slash(-.8, -.8, 1.8, 3, .15, C.kem); } gio(max(0, 1 - t)); may("b", [-4.4, -3.4, .7], [.4, 0, 1.5], 62, { lia: .2, nghieng: -.06 }); },
              hong: () => than(1.9, { st: "phay", loai: "quat", k: 1, fired: true }) }),
            // shoot up to the neck and lash repeatedly into the tuft of wind where the head should be
            nh({
              cho: (u, q) => { than(2.6, { st: "met" }); bay(lerp(-1, .2, u), 0, .3 + 2.2 * ease(u), PH); khi(S.m.x, 0, S.m.z, 1.4, mauKhi(), .3 + .4 * q); chuanBi(); may("c", [-3.8 + .4 * q, -4.6, 2.4], [2.0, 0, 2.8], 56, { lia: .35, net: .1, nghieng: -.05 * q }); },
              ra: t => { if (t < 1.2) { const i = floor(t / .2), y = i % 2 ? .9 : -.9; than(2.6 + .2 * t + rnd(.05), { st: "loang", cuiDau: .2 }); quat(.9 + .15 * t, y * .7, 2.5 + .25 * sin(i * 2), PH - y * .5, (t % .2) / .2, i % 2); if (S.s.don === 0) { cu(2.4, -.4 * y, 3.0, C.kem, .8); burst(2.6, 0, 3.3, 10, C.nuoc, { v: 6, s: .25, l: .5, g: 0 }); } xoayM("d", [2.0, 0, 2.9], -1.0 + .8 * t, 5.6, 2.4, 56, { lia: .15, net: .15, nghieng: .06 * sin(t * 6) }); return; }
                const v = out((t - 1.2) / .9); if (S.s.don === 2) chot(2.2, -.6, 3.0, 1.1); than(2.8 + 2.6 * v, { st: "choang", z: 1.4 * sin(PI * v), lat: -.7 * sin(PI * v) }); quat(.9 - 1.8 * v, 0, 2.5 * (1 - v) + .3, PH, doan(t, 1.2, 1.6), 2); if (qua(2.0)) splash(5.4, 0, 2.6); may("e", [-3.4, -6.2, .9], [3.0 + v, 0, 2.0], 58, { lia: .25 }); },
              hong: () => than(2.6, { st: "phay", loai: "quat", k: 1, fired: true }) })],

          cutdau_thoi: [
            // brace against the wind; segments get torn off and drift back
            nh({ x: -8,
              cho: (u, q) => { than(4.6, { st: "thoi", loai: "gio", k: u, fired: u > .5 }); if (qua(.15)) { ke("bao", { loai: "gio" }); tieng("ne", 1, .45); } if (u > .4) gio(.6 + .6 * q); const n = q > 0 ? 3 : u > .75 ? 2 : u > .55 ? 1 : 0, ds = []; for (let i = 0; i < n; i++) ds.push([-4.6 - 1.3 * i - q, (i % 2 ? 1.6 : -1.4) + .2 * sin(S.t * 4 + i), .9 + .5 * i + .2 * sin(S.t * 5 + i), S.t * 3]); khuc(ds); bay(-2.4 - .6 * u + .4 * q + (S.s.k && S.s.k.held ? rnd(.04) : 0), 0, .5, PH); if (!S.s.dan) khi(S.m.x, 0, .5, 1.3 + q, mauKhi(), .4 + .6 * q); if (S.s.dan && u < .5) canMat(u * 2); else xoayM("a", [-1.6, 0, 1.6], -1.25 + .35 * q, 8.4 - 1.8 * q, 1.5 - .5 * q, 60 + 5 * q, { lia: .5, net: .03, nghieng: .09 * q }); },
              ra: t => { than(4.6, { st: "thoi", loai: "gio", k: 1, fired: true }); gio(max(0, 1 - 1.4 * t)); khuc([0, 1, 2].map(i => [-5.6 - 1.3 * i, (i % 2 ? 1.6 : -1.4), .9 + .5 * i, S.t * 2])); bay(-2 + 1.4 * out(t), 0, .5, PH, "di", 9); if (qua(0)) tieng("cao2", .8, .8); may("b", [-8.8, -5.6, 1.8], [-2.4, 0, 1.3], 58, { lia: .3 }); },
              hong: () => than(4.6, { st: "thoi", loai: "gio", k: 1, fired: true }) }),
            // swing back to pick up each segment, then charge straight in once whole
            nh({ x: -8,
              cho: (u, q) => { than(4.6, { st: "met" }); khuc([0, 1, 2].map(i => [-5.0 - .9 * i, (i % 2 ? 1.8 : -1.8), 1.0 + .3 * i + .2 * sin(S.t * 3 + i), S.t])); bay(-1.6 - .8 * q, 0, .8, PH - 3.0 * q); chuanBi(); may("c", [1.0, -5.6, 2.4], [-4.2, 0, 1.1], 58, { lia: .45, net: .12 }); },
              ra: t => { if (t < .7) { const i = min(2, floor(t / .23)), w = clamp((t - i * .23) / .23), P = [[-1.6, 0, .8], [-5.0, -1.8, 1.0], [-5.9, 1.8, 1.3], [-6.8, -1.8, 1.6]], x = lerp(P[i][0], P[i + 1][0], w), y = lerp(P[i][1], P[i + 1][1], w), z = lerp(P[i][2], P[i + 1][2], w); than(4.6, { st: "met" }); khuc([0, 1, 2].filter(j => j > i - (w > .9 ? 0 : 1)).map(j => [...P[j + 1], S.t])); bay(x, y, z, ang(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), "di", 14); if (qua(.22) || qua(.45) || qua(.68)) { ke("nhatthan", { x, y }); tieng("hien", .6, 1.4); } vet(0, x, y, z + .5, .5, mauKhi()); may("d", [-2.0, -7.2, 3.6], [-4.8, 0, .8], 62, { lia: .1 }); return; }
                if (qua(.72)) { quad(3, -6.8, -1.8, 1.6, .4, 5, .5, C.kim, 1); tieng("nosen", .8, 1.2); }
                if (t < 1.25) { const w = vaoN((t - .7) / .55); than(4.6, { st: "gam" }); quat(lerp(-6.8, 2.0, w), lerp(-1.8, -.5, w), lerp(1.6, 2.3, w), PH, .2 + .8 * w, 2); vet(0, S.m.x, S.m.y, S.m.z + .4, 1.0, C.kim); vach(1, 1); may("e", [-6.6, -5.0, 1.8], [1.0, 0, 2.2], 70, { lia: .1, nghieng: .08 }); return; }
                const v = out((t - 1.25) / .75); if (S.s.don === 2) { chot(3.6, -.6, 2.4, 1.3, C.kim); slash(3.6, -1.2, 2.4, 2.8, .7, C.kem); } than(4.6 + 2.6 * v, { st: "choang", z: 1.6 * sin(PI * v), lat: -.9 * sin(PI * v) }); bay(2.0 - 3 * v, -.5, 2.3 * (1 - v) + .4, PH); if (qua(1.9)) splash(7, 0, 2.6); may("f", [-2.0, -6.8, 1.0], [4.4 + v, 0, 2.0], 56, { lia: .25 }); },
              hong: () => than(4.6, { st: "thoi", loai: "gio", k: 1, fired: true }) })],

          cutdau_bo: [
            // it leaps into the sky and chops its fan down on the shadow
            nh({ x: -8,
              cho: (u, q) => { const x = lerp(5, -2.6, q), z = 5.4 * ease(u) * (1 - q ** 3); than(x, { st: "bo", loai: "dam", k: max(u * .8, q), z, fired: q > .6 }); if (qua(.2)) ke("bao", { loai: "dam" }); bay(-3, 0, .3, PH); quad(1, -2.8, 0, .1, 4.2 - 1.4 * q, 4.2 - 1.4 * q, .05, C.sanho, .3 + .6 * q, true); may("a", [-7.6 + .6 * q, -4.6, .5], [-.8, 0, 3.4 - 1.6 * q], 66, { lia: .3, net: .05, nghieng: -.08 }); },
              ra: t => { than(-2.6, { st: "bo", loai: "dam", k: 1, fired: true, cuiDau: .3 }); const w = clamp(t / .9); bay(-3 - .6 * w, -3.0 * out(t * 2.4), .3 + 1.8 * sin(PI * w), PH + .6 * w); if (qua(0)) { ke("ra", { loai: "dam" }); nuocVo(-2.8, 0, .7); tieng("damda", 1, .8); CAM.sh = 1; } may("b", [-6.8, -6.6, 2.2], [-2.8, -.8, 1.0], 58, { lia: .12, nghieng: .07 * (1 - w) }); },
              hong: () => than(-2.8, { st: "bo", loai: "dam", k: 1, fired: true }) }),
            hat_({ x: -2.4 }),
            nh({ x: -8,
              cho: (u, q) => { than(-2.4 + 1.6 * u, { st: "choang", z: 7.4, lat: -1.2 - .3 * sin(S.t * 3), vat: .3 * sin(S.t * 2) }); bay(-2.4, -.2, 11.4 + .4 * q, PH, q > .02 ? "may" : "di"); khi(S.m.x, 0, S.m.z, 1.8, mauKhi(), .4 + .6 * q); chuanBi(); may("c", [-5.4, -4.4, 13.0 - .5 * q], [-.6, 0, 8.6], 58, { lia: .4, net: .1, nghieng: .07 * q }); },
              ra: t => { if (t < .4) { const w = vaoN(t / .4); than(-.8, { st: "choang", z: 7.4, lat: -1.4 }); bay(lerp(-2.4, -1.4, w), 0, lerp(11.8, 9.4, w), PH, "bo"); vet(0, S.m.x, 0, S.m.z + .5, 1.0, mauKhi()); vach(1, 1); may("d", [-5.4, -5.6, 8.2], [-.8, 0, 9.2], 66, { net: 0 }); return; }
                const v = vaoN((t - .4) / .7), z = 7.4 * (1 - v); if (S.s.don === 2) { chot(-.8, -.6, 9.4, 1.4); slash(-.8, -1.2, 9.4, 3.2, PH, C.kim); } than(-.8 + 1.4 * v, { st: "choang", z, lat: -1.4 - 2.4 * v, vat: v }); bay(-1.6 - 1.2 * out(t - .4), -.4, max(.5, 9.4 - 5 * (t - .4)), PH); if (qua(1.12)) { nuocVo(.6, 0, 1.0); tieng("songda", 1, .8); } may("e", [-7.8, -8.4, 2.0], [0, 0, max(1.2, z * .8)], 58, { lia: .3, net: .04 }); },
              hong: () => than(-.8, { st: "gam" }) })],

          cutdau_loc: [
            // two whirlwinds close from both sides: weave left then right
            nh({ x: -7,
              cho: (u, q) => { than(5.4, { st: "loc", loai: "loc", k: max(u, q) }); if (qua(.2)) ke("bao", { loai: "loc" }); loc(lerp(3.5, -2.4, q), lerp(1.8, .5, q), 1.3 + .4 * u, 0); loc(5, -2.8, 1.2, 1); bay(-4, 0, .5, PH); may("a", [-9.0, -3.2 + .5 * q, 2.6], [0, 0, 1.6], 58, { lia: .35, net: .06, nghieng: .05 }); },
              ra: t => { than(5.4, { st: "loc", loai: "loc", k: 1, fired: true }); loc(-2.4 - 7 * t, .5, 1.7, 0); loc(5 - 2 * t, -2.8, 1.2, 1); const w = out(t / .7); bay(-4 + 2 * w, 2.4 * sin(PI * .5 * w), .5 + .7 * sin(PI * w), PH - .6 * sin(PI * w), "di", 10); if (qua(0)) { ke("ra", { loai: "loc" }); tieng("ne", 1, 1.1); } vet(0, S.m.x, S.m.y, 1, .4, mauKhi()); may("b", [-7.2, -4.4, 1.4], [-1.6, .8, 1.3], 62, { lia: .2, nghieng: -.08 }); },
              hong: () => than(5.4, { st: "loc", loai: "loc", k: 1, fired: true }) }),
            nh({ x: -7,
              cho: (u, q) => { than(5.4, { st: "loc", loai: "loc", k: 1, fired: true }); const x = lerp(3.4, -1.0, q); loc(x, lerp(-.5, 2.2, q), 1.8, 2); bay(-2, 2.4, .5, PH); may("c", [-5.8, 5.8 - q, 1.8], [.6, 1.2, 1.6], 60, { lia: .2, net: .1, nghieng: -.07 }); },
              ra: t => { than(5.4, { st: "nghi" }); loc(-1.0 - 7 * t, 2.2, 1.8, 2); const w = out(t / .7); bay(-2 + 2.2 * w, 2.4 - 3.8 * w, .5 + .9 * sin(PI * w), PH + .9 * sin(PI * w), "di", 10); if (qua(0)) { tieng("ne", 1, 1.3); bongMa(mauKhi(), .4); } vet(0, S.m.x, S.m.y, 1, .4, mauKhi()); may("d", [-4.8, -5.6, 1.2], [.8, 0, 1.6], 62, { lia: .2, nghieng: .08 }); },
              hong: () => than(5.4, { st: "loc", loai: "loc", k: 1, fired: true }) }),
            // dive into the whirlwind, spin the opposite way to burst it, then ride the momentum in
            nh({ x: -7,
              cho: (u, q) => { than(4.4, { st: "loc", loai: "loc", k: q }); loc(1.2, 0, 1.8 + .4 * q, 3); bay(lerp(.2, -.8, u), -1.4 + .4 * q, .5, PH); khi(S.m.x, S.m.y, .5, 1.5, mauKhi(), .4 + .5 * q); chuanBi(); may("e", [-4.8 + q, -5.6, 1.1], [1.6, 0, 2.2], 60, { lia: .3, net: .08, nghieng: .06 * q }); },
              ra: t => { if (t < 1.2) { const g = -t * 11, r = 1.9 - .5 * t, x = 1.2 + cos(g) * r, y = sin(g) * r, z = .5 + 3.0 * t / 1.2; than(4.4, { st: "met" }); loc(1.2, 0, 2.2 * (1 - t / 1.4), 3); bay(x, y, z, ang(sin(g), -cos(g)), "di", 14); if (S.s.don === 0) { cu(1.2 + rnd(1.2), rnd(.8), .8 + 3 * random(), C.kem, .6); } vet(0, x, y, z + .4, .7, mauKhi()); may("f", [-3.6, -7.2, 2.6], [1.2, 0, 1.8 + t], 58, { lia: .2, nghieng: .08 * sin(t * 5) }); return; }
                if (qua(1.2)) { vong(1.2, 0, 1, 14, 2.6, .8, C.nuoc); burst(1.2, 0, 2.4, 60, C.nuoc, { v: 14, s: .3, l: .8, g: -3 }); tieng("cao2", 1, .7); }
                const v = out((t - 1.2) / .9); if (S.s.don === 2) chot(3.4, -.6, 2.8, 1.3); than(4.4 + 2.4 * v, { st: "choang", z: 1.8 * sin(PI * v), lat: -1.0 * sin(PI * v), a: -PH + 6 * v }); quat(2.0 - 2.6 * v, -.4, 3.4 * (1 - v) + .4, PH, doan(t, 1.2, 1.55), 2); if (qua(2.05)) splash(6.8, 0, 2.6); may("g", [-3.2, -6.0, 1.0], [3.8 + v, 0, 2.2], 58, { lia: .2 }); },
              hong: () => than(4.4, { st: "loc", loai: "loc", k: 1, fired: true }) })],

          cutdau_dieu: [tra(0, dieuQ), tra(1, dieuQ),
            // follow the loose kite high up, then dive from in front of the moon
            nh({ x: -8,
              cho: (u, q) => { than(3.4, { st: "dieu", loai: "dan", k: u }); const z = lerp(1, 9.6, ease(u)); bay(-3.6 + .6 * u, 0, z + .5 * q, PH, q > .02 ? "may" : "bo"); for (let i = 0; i < 4; i++) { const a = S.t * 2 + i * TAU / 4; dan(S.m.x + cos(a) * 2.2, sin(a) * 1.6, z + sin(a * 1.3) * .8, a + PH, false, 1); } khi(S.m.x, 0, z, 1.6, mauKhi(), .5 + .5 * q); chuanBi(); S.truocTrang("a", -3, 0, z + .4, 11 - 1.6 * q, { nghieng: .06 * q, lia: 0 }); },
              ra: t => { if (t < .55) { const w = vaoN(t / .55); than(3.4, { st: "gam" }); bay(lerp(-3, 2.2, w), -.3 * w, lerp(10.1, 3.2, w), PH, "bo"); vet(0, S.m.x - .3, S.m.y, S.m.z + .5, 1.2, mauKhi()); vach(1, 1); KK.quaD = .1; if (qua(.02)) tieng("cao2", 1, .6); may("b", [-7.2, -6.4, 4.8], [.6, 0, lerp(8, 3, w)], 66, { net: 0, nghieng: .1 }); return; }
                const v = out((t - .55) / 1.3); if (S.s.don === 2) { chot(3.0, -.6, 3.2, 1.7, C.kim); slash(3.0, -1.4, 3.2, 4, .9, C.kem); nuocVo(3.4, 0, 1.0); for (let i = 0; i < 40; i++) hat(3.4, 0, 3, rnd(9), rnd(9), rnd(7), i % 2 ? C.sanho : C.kim, .24, 1.2, -6, .2); } than(3.4 + 3.6 * v, { st: "choang", z: 2.6 * sin(PI * v), lat: -1.2 * sin(PI * v), vat: .6 * sin(PI * v) }); quat(2.2 - 4.4 * v, -.3, 3.2 * (1 - v) + .4, PH, doan(t, .55, .9), 2); dan(4 + 5 * v, 1 + 2 * v, 4 + 4 * v + sin(S.t * 8) * .4, PH, false, 1); if (qua(1.7)) splash(7, 0, 2.8); may("c", [-5.6 - v, -8.6, 2.0], [3.0 + v, 0, 2.6 - v], 60, { lia: .3, net: .04 }); },
              hong: () => than(3.4, { st: "dieu", loai: "dan", k: 1, fired: true }) })],
        },

        ket: [
          // 1. body scattered across the bay: tap repeatedly to fly each segment back
          () => { const s = S.s, p = s.dan ? .15 : s.cho ? s.k.pos : s.hong ? 0 : 1; const boss = () => than(5.0, { st: "thoi", loai: "gio", k: 1, fired: true }); if (s.hong) { truot(boss, -8); return; } boss(); gio(s.cho ? .8 - .5 * p : .2); const n = s.cho ? max(0, 7 - floor(8 * p)) : 0, ds = []; for (let i = 0; i < 7; i++) if (i >= 7 - n) { const a = i * 2.4 + S.t * .5, r = 2.2 + 5 * (1 - p) + .5 * sin(i); ds.push([-3 + cos(a) * r, sin(a) * r * .8, 1 + .5 * sin(S.t * 3 + i) + .2 * i, a]); beam(-3, 0, 1.2, ...ds[ds.length - 1].slice(0, 3), .015 + .03 * p, mauKhi()); } khuc(ds); bay(-3, 0, .5 + .8 * p, PH, p > .7 ? "may" : "di"); khi(-3, 0, .8, 1.2 + 1.4 * p, mauKhi(), .4 + .6 * p); if (s.trung && qua(.05)) { ke("duthan", { x: -3, y: 0 }); tieng("nosen", 1, 1.1); quad(3, -3, 0, 1.4, 1, 8, .7, C.kim, 1); } xoayM("k1", [-2.4, 0, 1.5], -.55 - .6 * p, 10.4 - 2.8 * p, 4.2 - 2.4 * p, 58, { lia: .4, net: .06 }); },
          // 2. the last gust: zigzag between two whirlwinds to close in
          nh({ x: -8,
            cho: (u, q) => { than(5.0, { st: "thoi", loai: "gio", k: max(u, q), fired: u > .5 }); if (qua(.2)) { ke("bao", { loai: "gio" }); keu(); } gio(.7 + .6 * q); loc(.4, 1.9 - .5 * q, 1.5, 0); loc(1.8, -2.0 + .5 * q, 1.5, 1); bay(-4, 0, .6, PH); chuanBi(); may("k2", [-7.6 + .8 * q, -.6, 1.9], [3.4, 0, 2.2], 62 - 6 * q, { lia: .35, net: .05, nghieng: .06 * q }); },
            ra: t => { const w = ease(t / 1.4), x = lerp(-4, 2.0, w), y = 1.6 * sin(w * TAU), z = .6 + 1.8 * w; than(5.0, { st: "thoi", loai: "gio", k: 1, fired: true }); gio(1); loc(.4, 1.4, 1.5, 0); loc(1.8, -1.5, 1.5, 1); bay(x, y, z, ang(6, 1.6 * TAU * cos(w * TAU)), "di", 14); if (qua(0)) tieng("ne", 1, 1); if (qua(.7)) tieng("ne", 1, 1.25); vet(0, x, y, z + .4, .8, mauKhi()); vach(.5); may("k2b", [x - 4.0, -1.0 + y * .3, z + 1.0], [x + 3, y * .5, z], 72, { lia: .1, net: 0, nghieng: -.1 * cos(w * TAU) }); },
            hong: () => than(5.0, { st: "thoi", loai: "gio", k: 1, fired: true }) }),
          // 3. coil around the fan arm, squeeze until the fan stops midway
          nh({ x: -8,
            cho: (u, q) => { than(4.0, { st: "phay", loai: "quat", k: max(u, q) }); bay(lerp(2.0, 1.2, u), -1.2, 2.4 - .4 * q, PH); khi(S.m.x, -1.2, S.m.z, 1.5, mauKhi(), .4 + .6 * q); chuanBi(); may("k3", [-.8 - q, -5.6 + q, 1.0], [3.4, 0, 2.6], 56 - 4 * q, { lia: .35, net: .12, nghieng: -.07 * q }); },
            ra: t => { if (t < .55) { const g = t * 13, x = 3.4 + cos(g + PI) * 1.4, y = -.6 + sin(g + PI) * 1.4, z = 2.0 + t; than(4.0, { st: "phay", loai: "quat", k: 1 }); bay(x, y, z, ang(-sin(g + PI), cos(g + PI)), "di", 14); vet(0, x, y, z + .4, .9, mauKhi()); may("k3b", [-.4, -5.4, 2.6], [3.6, 0, 2.6], 58, { net: .1 }); return; }
              const v = out((t - .55) / 1.3); if (S.s.don === 2) { chot(3.2, -.8, 2.8, 1.4, C.ngoc); ke("ra", { loai: "quat" }); vong(3.4, 0, 2.4, 10, 1.8, .7, C.kem); tieng("choang", 1, .7); } than(4.0 + 1.2 * v, { st: "loang", tay: [lerp(2.4, .5, v), .3], lat: -.45 * sin(PI * v), cuiDau: .2 }); const g = 7 + 3 * v, x = 4.0 + 1.2 * v + cos(g) * 1.6, y = sin(g) * 1.6; bay(x, y, 2.4 - 1.2 * v, ang(-sin(g), cos(g)), "di", 8 * (1 - v)); gio((1 - v) * .5); may("k3c", [-1.6 - v, -6.2, 1.4], [4.6, 0, 2.4], 54, { lia: .25, net: .12 }); },
            hong: () => than(4.0, { st: "phay", loai: "quat", k: 1, fired: true }) }),
          // 4. tell of the child riding a buffalo: the fan slows, he sits, the kite lands in his lap; then he tells of the heavy cloud that night
          nh({ x: -8,
            cho: (u, q) => { than(4.4, { st: "loang", tay: [1.6 + .4 * sin(S.t * 8), .3] }); gio(.25 * (1 - q)); bay(lerp(1.0, 1.6, q), -1.2, 2.4 + .3 * sin(S.t * 2), PH - .3); may("k4", [-.6 + .8 * q, -6.0 + q, 2.2], [3.4, -.4, 2.6], 48 - 4 * q, { lia: .6, net: .3 }); },
            ra: t => {
              if (t < 3.2) { const k = ease(doan(t, .5, 3.0)), tay = lerp(1.6, .25, k) + .5 * sin(t * (8 - 6 * k)) * (1 - k); than(4.4, { st: "yen", lang: k, tay: [tay, .3], cuiDau: -.15 * k }); gio(.2 * (1 - k)); bay(1.7, -1.1, 2.5 - .2 * k + .1 * sin(t * 3), PH - .3, qMieng(t) ? "ban" : "di"); if (random() < .35) hat(2.4 + rnd(.4), -.8, 3.0 + rnd(.3), 1.2, .3, .3, C.kim, .2, 1, 0, 0); if (qua(3.0)) tieng("hien", .6, .6); may("k4b", [.4 + .25 * t, -5.2, 2.6], [3.6, -.4, 2.8], 42, { net: .45 }); return; }
              if (t < 6.2) { const v = ease((t - 3.2) / 2.6); than(4.4, { st: "yen", lang: 1, ngoi: ease(doan(t, 3.2, 4.2)), tay: [lerp(.25, 1.1, v), lerp(.3, 1.1, v)], cuiDau: .25 }); bay(2.0, -1.4, 1.2 - .6 * v, PH - .2); const kx = lerp(7, 3.5, v) + .6 * sin(t * 2) * (1 - v), kz = lerp(7.4, 1.3, v); dan(kx, lerp(1.6, -.9, v), kz, -PH + .4 * sin(t * 1.6) * (1 - v), false, 1.2); if (random() < .2) hat(kx, -.5, kz, 0, 0, .4, C.kim, .2, 1, 0, 0); if (qua(5.8)) tieng("nosen", .6, .8); xoayM("k4c", [3.6, -.2, 2.4 - .8 * v], -.45 + .2 * v, 7.0, 3.0 - .8 * v, 48, { lia: .9, net: .25 }); return; }
              const v = t - 6.2; than(4.4, { st: "yen", lang: 1, ngoi: 1, tay: [1.1, 1.1], cuiDau: .25 - .5 * ease(doan(v, .2, 1.0)) }); dan(3.5, -.9, 1.3, -PH, false, 1.2); keoMay(.75 * ease(v / 2)); bay(2.0 - .4 * ease(v), -1.5, .55, PH - .2 - .5 * ease(doan(v, 1.4, 2.4))); xoayM("k4d", [3.0, -.6, 1.8 + .5 * v], -.35 - .14 * v, 6.6 + 1.1 * v, 1.6 + .2 * v, 54, { lia: 1.1, net: .15 }); },
            hong: () => than(4.4, { st: "loang" }) }),
        ],
      };
      function qMieng(t) { return (t % .9) < .25 && t < 2.6; }
    },
  });

  /* ============================================================ The Cloud Curtain
     cloud flap sweep → downpour → lightning slash → cloudlets → sky closes. Attacking makes it thicken; fly up to its face and ask why and it opens. Finisher: ask down to the last layer, rain pours and doesn't stop. */
  R.them("manmay", {
    kt: { R: 2.6, H: 2.6, Z: .6, X: 3.8, M: 3.1, xa: 9.0, khi: 4.0, nz: 2.6, dan: "may" },
    hoi: [
      { id: "manmay_vung", pha: 1, mau: .17, nhip: [NE_("LƯỢN DƯỚI VẠT!", 1.7), K("NHẢ MƯA!", .4, .95, 2.6, [[.55, 4, 2]], { hut: .2 }), J("VÌ SAO?", .5, 1.0, 2.0, [[.5, 3, 1]], { hut: .2 })] },
      { id: "manmay_mua", pha: 1, mau: .17, nhip: [NE_("NÉ GIỌT!", 1.5), NE_("LƯỢN TIẾP!", .2, .85), J("HỎI NÓ VÌ SAO!", .5, 1.0, 2.2, [[.9, 4, 2]], { hut: .2 })] },
      { id: "manmay_set", pha: 2, mau: .17, nhip: [NE_("LÁCH SÉT!", 1.8), NE_("LÁCH NỮA!", .2, .85), GIU(1.0)] },
      { id: "manmay_cuon", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), J("VÌ SAO?", .8, 1.0, 2.0, [[.5, 3, 2]], { hut: .2 })] },
      { id: "manmay_trum", pha: 3, mau: .19, nhip: [NE_("VỌT QUA KHE!", 2.4), K("KÉO MÂY!", .5, .95, 3.0, [[.5, 2, 1], [1.4, 5, 2]], { hut: .2 })] },
    ],
    ket: [TICH(2.6, 1.4, [[.3, 2, 2]]), CK("L", "ĐỪNG QUẤT!", 1.3, 1.0, 1.7, [], { cham: [[.1, .5, .45]] }), CK("K", "HỎI LẦN NỮA!", .7, 1.0, 2.0, [[.45, 2, 2]]), CK("K", "SAO HÔM ĐÓ KHÓC?", .9, 1.2, 9.8, [[.6, 2, 2], [2.0, 1, 1]])],
    en: { "LƯỢN DƯỚI VẠT!": "SKIM UNDER THE HEM!", "NHẢ MƯA!": "SPIT RAIN!", "VÌ SAO?": "WHY?", "NÉ GIỌT!": "DODGE THE DROPS!", "LƯỢN TIẾP!": "KEEP WEAVING!", "HỎI NÓ VÌ SAO!": "ASK IT WHY!", "LÁCH SÉT!": "SLIP THE LIGHTNING!", "LÁCH NỮA!": "SLIP AGAIN!", "VỌT QUA KHE!": "SHOOT THE GAP!", "KÉO MÂY!": "CLOUDS IN!", "ĐỪNG QUẤT!": "DON'T STRIKE!", "HỎI LẦN NỮA!": "ASK AGAIN!", "SAO HÔM ĐÓ KHÓC?": "WHY THE TEARS THAT DAY?" },

    canh: S => {
      const { bo, ke, keu, dan, tra, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, nuocVo, vong, qua, chuanBi, bongMa, chot, noSen,
        C, K: CAM, KK, quad, burst, splash, ripple, glow, hat, beam, slash, flash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, dir, ease, out, vaoN, doan } = S;
      const { quat, bay, nh, phun, keoMay } = nghe(S);
      /** place the curtain: day thickness, lop layers opened, tinh eyes open, hoi the ring of "why" around the dragon */
      const man = (x, o = {}) => { bo(x, { ...o, b: { lopM: o.day ?? .3, lop: o.lop || 0, mo_: o.lop >= 5 ? 5 : undefined, tinh: !!o.tinh, dangHoi: !!o.hoi, trongLop: false, hoi: o.hoi || 0, an: o.an || 0 } }); const A = S.A; A.than = 8; A.khuc = []; A.da = []; keoMay(o.che || 0); };
      /** one cloud layer parts */
      const moLop = (x, z = 3.4) => { ke("molop", { x, y: 0, lop: 1 }); quad(3, x - 1.6, -1, z, 1, 8, .7, C.nuoc, 1); tieng("choang", .8, 1.2); tieng("nosen", .8, .9); };
      /** the dragon flies up face to face, not attacking, just asking: used for the "why" beats */
      const hoi = (x, lop, key, side) => nh({ x: -7,
        cho: (u, q) => { man(x, { st: "nghi", lop, day: .3 }); bay(lerp(-4.4, -1.6, ease(u)), side * .9 * (1 - q), lerp(.6, 2.8, ease(u)) + .12 * sin(S.t * 3), PH); khi(S.m.x, S.m.y, S.m.z, 1.2, mauKhi(), .25 + .3 * q); if (random() < .3) hat(S.m.x + .8, -.2, S.m.z + 1.2, rnd(.2), 0, .8, C.kem, .22, 1, 0, 0); may(key, [-5.6 + q, -5.0 + 2 * side * .6, 3.2 - .3 * q], [1.4, 0, 3.2], 50 - 6 * q, { lia: .5, net: .15, nghieng: .04 * side * q }); },
        ra: t => { const w = clamp(t / (S.s.nh.don[0][0])), mo = t >= S.s.nh.don[0][0]; man(x + (mo ? .6 * out(t - .5) : 0), { st: mo ? "loang" : "nghi", lop: lop + (mo ? 1 : 0), day: mo ? 0 : .3, tinh: true, hoi: mo ? 0 : .85 * w }); bay(-1.6, 0, 2.8, PH, t < .4 ? "ban" : "di"); if (qua(.02)) { ke("hoi"); tieng("hien", .7, 1.1); } if (S.s.don >= 0) moLop(x); may(key + "r", [-4.4, -6.2 - t * .5, 2.6], [1.8, 0, 3.0], 52 + 8 * out(t - .5), { lia: .3, net: .12 }); },
        hong: () => man(x, { st: "vung", loai: "quat", k: 1, fired: true, lop }) });
      const conQ = { dau: (x, u) => { man(x, { st: "cuon", loai: "dan", k: u, lop: 1 }); for (let i = 0; i < 3; i++) if (u > .25 * i) dan(x - 2.6, -2 + 2 * i, 1.6 + 2 * sin(PI * u * .6), -PH, false, u); if (qua(.15)) ke("bao", { loai: "dan" }); }, nem: x => man(x, { st: "cuon", loai: "dan", k: 1, fired: true, lop: 1 }), no: () => { ke("ra", { loai: "dan" }); tieng("ne", .8, 1.2); } };
      const set = (x, y, a = -PH, r = 3) => { ke("xet", { h: { src: "setm", x, y, a, r } }); flash.a = max(flash.a, .1); tieng("sam", .7); };
      const giot = (x, y, w, i = 0) => S.A.h.push({ k: "tron", src: "mua", id: 80 + i, x, y, r: 1.6, t: w, T: 1, no: false });
      /** rain pours over the whole bay */
      const mua_ = (x, y, k) => { for (let i = 0; i < 5; i++) if (random() < k) hat(x + rnd(7), y + rnd(5), 5 + rnd(2), 0, 0, -13, C.nuoc, .12, .5, 0, 0); if (random() < .5 * k) ripple(x + rnd(6), y + rnd(4), .6); };

      return {
        ra: w => { const u = ease(w / 1.7); man(lerp(9, 5, u), { st: w > 1.7 ? "gam" : "nghi", z: .6 + 6 * (1 - u), day: 1 - .7 * u, che: .5 * (1 - u) }); if (w < 1.7 && random() < .5) hat(5 + rnd(5), rnd(2), .4 + rnd(.3), rnd(1), rnd(1), .3, C.kem, 2.2, 1.6, 0, 0); if (qua(3.4)) { keu(.7); tieng("songda", .5, .5); } },

        hoi: {
          manmay_vung: [
            // a cloud flap sweeps just above the water from the right
            nh({ x: -7,
              cho: (u, q) => { man(3.8, { st: "vung", loai: "quat", k: max(u, q), s: 1 }); if (qua(.2)) ke("bao", { loai: "quat" }); for (let i = 0; i < 6; i++) hat(lerp(3, -3.6, q) + rnd(1), lerp(5, 0, q) + rnd(1), .5 + rnd(.3), -1, -2, 0, C.kem, 1.2, .4, 0, 0); bay(-3.6, 0, .6, PH); may("a", [-9.0, -4.6 + q, 2.4 - q], [0, .6, 1.8], 60, { lia: .3, net: .06, nghieng: .06 }); },
              ra: t => { man(3.8, { st: "vung", loai: "quat", k: 1, fired: true, s: 1 }); const w = clamp(t / 1.1); for (let i = 0; i < 6; i++) hat(-3.6 + rnd(1.5), -6 * t + rnd(1), .9 + rnd(.4), 0, -8, 0, C.kem, 1.3, .4, 0, 0); bay(-3.6 + 2.2 * ease(w), 0, max(.05, .6 - 1.6 * sin(PI * w)), PH, "di", 11); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .55); tieng("ne", 1, .9); } ripple(S.m.x, 0, .9); may("b", [-6.2 + 1.4 * w, -4.4, .55], [-1.4, 0, 1.4], 68, { lia: .2, nghieng: -.07 }); },
              hong: () => man(3.8, { st: "vung", loai: "quat", k: 1, fired: true }) }),
            // spit rain straight in: it hits, but the cloud swallows it all and doubles in thickness
            nh({ x: -7,
              cho: (u, q) => { man(3.8, { st: "met" }); bay(-3.4, 0, 1.4, PH, q > .02 ? "may" : "di"); glow(-2.2, 0, 2.2, .6 + 2 * q, C.nuoc, .8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + S.t * 4; phun("mua", -2.2 + cos(a) * .3, sin(a) * (1.3 - .9 * q), 2.2 + cos(a) * (1.3 - .9 * q), 1, 0, i); } chuanBi(); may("c", [-6.8, -3.6, 2.0], [2.4, 0, 2.8], 56 - 4 * q, { lia: .35, net: .1 }); },
              ra: t => { bay(-3.4 - .6 * sin(PI * clamp(t / .5)), 0, 1.5, PH, t < .8 ? "ban" : "di"); if (t < .7) for (let i = 0; i < 16; i++) { const w = t * 2.4 - i * .06; if (w > 0 && w < 1) phun("mua", lerp(-2.2, 2.6, w), sin(i * 2.4) * w * 1.4, 2.0 + cos(i * 2.4) * w * 1.4, 1, 0, i); } const day = ease(doan(t, .7, 1.5)); man(3.8, { st: t < .55 ? "met" : "nghi", day: .3 + .7 * day, tinh: false }); if (qua(.3)) tieng("ban", 1, .7); if (S.s.don === 2) { cu(2.4, -.8, 2.8, C.nuoc, 1.4); splash(2.6, 0, 2); } if (qua(.75)) { ke("daythem"); tieng("songda", .8, .45); } may("d", [-6.0 - 2 * day, -5.6 - 2 * day, 2.0], [3.4, 0, 3.0], 56 + 6 * day, { lia: .2 }); },
              hong: () => man(3.8, { st: "vung", loai: "quat", k: 1, fired: true }) }),
            hoi(3.6, 0, "e", -1)],

          manmay_mua: [
            nh({ x: -8,
              cho: (u, q) => { man(5, { st: "mua", loai: "mua", k: u, z: .6 + .5 * u }); if (qua(.2)) { ke("bao", { loai: "mua" }); tieng("songda", .5, .6); } for (let i = 0; i < 3; i++) if (u > .3) giot(-4 + [0, 1.9, -1.7][i], [0, 1.4, -1.5][i], .1 + .85 * q, i); bay(-4, 0, .4, PH); may("a", [-9.6, -5.2, 5.6 - q], [-2.2, 0, .9], 58, { lia: .35, net: .05, nghieng: .06 }); },
              ra: t => { man(5, { st: "mua", loai: "mua", k: 1, fired: true, z: 1.1 }); const w = out(t / .6); bay(-4 + 1.9 * w, -2.2 * sin(PI * w * .5), .4 + .8 * sin(PI * clamp(t / .9)), PH - .5 * sin(PI * w), "di", 12); for (let i = 0; i < 3; i++) if (qua(.04 + .14 * i)) { const X = -4 + [0, 1.9, -1.7][i], Y = [0, 1.4, -1.5][i]; splash(X, Y, 2.4); ripple(X, Y, 1.8); cu(X, Y, .4, C.nuoc, .9); tieng("nhay", .7, 1.3); } may("b", [-7.4, -6.0, 1.2], [-2.6, 0, 1.2], 62, { lia: .15, nghieng: -.07 }); },
              hong: () => man(5, { st: "mua", loai: "mua", k: 1, fired: true }) }),
            nh({ x: -8,
              cho: (u, q) => { man(5, { st: "mua", loai: "mua", k: 1, z: 1.1 }); for (let i = 0; i < 4; i++) giot(-2.1 + [0, 1.5, -1.2, 2.6][i], -2.2 + [0, 1.6, -.4, .2][i], .1 + .85 * q, i + 4); bay(-2.1, -2.2, .5, PH); canh2(q); },
              ra: t => { man(5, { st: "nghi", z: .9 }); const w = out(t / .7); bay(-2.1 + 1.4 * w, -2.2 + 3.6 * w, .5 + 1.4 * sin(PI * w), PH + .7 * sin(PI * w), "di", 12); for (let i = 0; i < 4; i++) if (qua(.03 + .1 * i)) { const X = -2.1 + [0, 1.5, -1.2, 2.6][i], Y = -2.2 + [0, 1.6, -.4, .2][i]; splash(X, Y, 2.2); ripple(X, Y, 1.6); tieng("nhay", .6, 1.5); } vet(0, S.m.x, S.m.y, S.m.z + .4, .4, mauKhi()); may("d", [-6.8, -3.6, 2.8], [0, -.4, 1.4], 60, { lia: .25 }); },
              hong: () => man(5, { st: "mua", loai: "mua", k: 1, fired: true }) }),
            hoi(3.8, 1, "e", 1)],

          manmay_set: [
            nh({ x: -8,
              cho: (u, q) => { man(4.8, { st: "set", loai: "net", k: u, lop: 1 }); if (qua(.2)) ke("bao", { loai: "net" }); quad(1, -3.6, 0, .1, 1.1, 8 - 2 * q, .04, C.sanho, .3 + .6 * q, true); beam(3.2, -.5, 4.6, 1 - 4 * q, .4 * sin(S.t * 30), 3.6 + rnd(.4), .03 + .05 * u, C.kem); bay(-3.6, 0, .6, PH); may("a", [-8.6, -4.8, .7], [-.6, 0, 2.6], 64, { lia: .35, net: .05, nghieng: -.07 }); },
              ra: t => { man(4.8, { st: "set", loai: "net", k: 1, fired: true, lop: 1 }); const w = out(t / .5); bay(-3.6 - .4 * w, -2.3 * w, .6 + .5 * sin(PI * w), PH + .4 * w, "di", 12); if (qua(0)) { set(1.2, 0, -PH, 5.4); tieng("ne", 1, 1.2); CAM.sh = 1; } if (qua(.1)) set(-3.6, .6, -PH, 3); may("b", [-7.4, -5.4, 2.0], [-2.6, -.6, 1.4], 58, { lia: .1, nghieng: .09 * (1 - w) }); },
              hong: () => man(4.8, { st: "set", loai: "net", k: 1, fired: true, lop: 1 }) }),
            nh({ x: -8,
              cho: (u, q) => { man(4.8, { st: "set", loai: "net", k: 1, lop: 1 }); quad(1, -4, -2.3, .1, 1.1, 7, .04, C.sanho, .3 + .6 * q, true); quad(1, -4, -2.3, .12, 6, 1.1, .04, C.sanho, .3 + .6 * q, true); bay(-4, -2.3, .7, PH); may("c", [-7.8, -6.0 + .6 * q, 4.4], [-2.8, -1.4, .8], 56, { lia: .2, net: .08, nghieng: .06 }); },
              ra: t => { man(4.8, { st: "nghi", lop: 1 }); const w = out(t / .6); bay(-4 + 2.6 * w, -2.3 + 2.3 * w, .7 + 2.2 * sin(PI * w * .8), PH - .5 * sin(PI * w), "bo"); if (qua(0)) { for (let i = 0; i < 4; i++) set(-4, -2.3, i * PH, 3.4); tieng("ne", 1, 1.4); CAM.sh = 1; chop(.3); } vet(0, S.m.x, S.m.y, S.m.z + .4, .5, mauKhi()); may("d", [-6.4, -6.2, 1.0], [-2, -.8, 2.0], 66, { lia: .2, nghieng: -.08 }); },
              hong: () => man(4.8, { st: "set", loai: "net", k: 1, fired: true, lop: 1 }) }),
            // hover right before its face despite the lightning all around, not attacking but asking (hold K)
            nh({ x: -7,
              cho: (u, q) => { man(3.6, { st: "nghi", lop: 1, tinh: q > .5, hoi: .85 * q }); bay(lerp(-1.4, -1.6, u), 0, lerp(2.0, 2.9, ease(u)) + .08 * sin(S.t * 3), PH); if (random() < .04) set(rnd(4), rnd(3), rnd(PI), 2.6); if (S.s.k && S.s.k.held) { khi(S.m.x, 0, S.m.z, 1.4, mauKhi(), .4 + .4 * q); } xoayM("e", [1.2, 0, 3.0], -1.15 + .7 * q, 8.0 - 2.4 * q, 3.0, 52, { lia: .5, net: .15, nghieng: .04 * sin(S.t) }); },
              ra: t => { const v = out(t / 1); man(3.6 + .8 * v, { st: "loang", lop: 2, tinh: true, day: 0 }); bay(-1.6, 0, 2.9, PH); if (S.s.don === 2) { moLop(3.6); chot(1.8, -1, 3.2, 1.0, C.ngoc); } may("f", [-4.6, -7.4, 2.2], [2.4, 0, 3.0], 56, { lia: .25 }); },
              hong: () => man(3.6, { st: "set", loai: "net", k: 1, fired: true, lop: 1 }) })],

          manmay_cuon: [tra(0, conQ), tra(1, conQ), tra(2, conQ), hoi(3.8, 2, "e", 1)],

          manmay_trum: [
            // the whole sky closes down, leaving only a slit of light in the middle
            nh({ x: -8,
              cho: (u, q) => { man(5, { st: "trum", loai: "kin", k: max(u, q), lop: 2, che: .9 * u, day: .8 * u }); if (qua(.2)) { ke("bao", { loai: "kin" }); keu(); tieng("songda", .7, .4); } S.A.h.push({ k: "kin", x: .6, y: 0, r: 3.6 - 2.2 * q, t: q, T: 1, that: true }); bay(-5, 0, .5, PH); may("a", [-10.4, -3.8, 1.4 + q], [-.6, 0, 3.0 - 1.4 * q], 62, { lia: .4, net: .04, nghieng: .07 * q }); },
              ra: t => { man(5, { st: "trum", loai: "kin", k: 1, fired: true, lop: 2, che: .9, day: .8 }); S.A.h.push({ k: "kin", x: .6, y: 0, r: 1.4, t: 1, T: 1, that: true }); const w = ease(t / .9); bay(lerp(-5, .6, w), 0, .5 + 1.2 * sin(PI * w), PH, "di", 16); if (qua(0)) { ke("ra", { loai: "kin" }); tieng("ne", 1, .8); } if (qua(.5)) { CAM.sh = .9; chop(.4); tieng("sam", .8); } vet(0, S.m.x, 0, S.m.z + .4, .8, mauKhi()); vach(.6); may("b", [S.m.x - 4.2, -2.4, 1.8], [S.m.x + 3, 0, 1.8], 72, { lia: .1, net: 0, nghieng: -.08 }); },
              hong: () => man(5, { st: "trum", loai: "kin", k: 1, fired: true, lop: 2, che: 1 }) }),
            // drag up your own cloud to counter it, the rain tearing the curtain apart
            nh({ x: -8,
              cho: (u, q) => { man(4.6, { st: "met", lop: 2, day: .8, che: .5 * (1 - u) }); bay(.6 - 2.6 * ease(u), 0, .6 + .8 * q, PH, q > .02 || u > .7 ? "may" : "di"); glow(S.m.x, 0, 3.4, 1 + 3 * q, C.nuoc, .5); khi(S.m.x, 0, S.m.z, 1.8, mauKhi(), .4 + .6 * q); for (let i = 0; i < 4; i++) hat(S.m.x + rnd(3), rnd(3), 4 + rnd(1), -rnd(1), 0, .4, C.kem, 1.4, .5, 0, 0); chuanBi(); may("c", [-7.2 + q, -5.4, 1.0], [.8, 0, 3.4], 62 - 4 * q, { lia: .4, net: .08, nghieng: -.07 * q }); },
              ra: t => { bay(-2, 0, 1.4 + .3 * sin(PI * clamp(t / 1.4)), PH, t < 1.5 ? "may" : "di"); const che = ease(t / .5), v = out((t - 1.4) / 1); man(4.6 + 1.4 * v, { st: t < 1.4 ? "nghi" : "loang", lop: t < 1.4 ? 2 : 3, day: .8 * (1 - doan(t, .5, 1.4)), che: che * (1 - .7 * doan(t, 2.0, 2.8)), tinh: t > 1.4 }); if (qua(0)) { ke("ra", { loai: "gio" }); tieng("songda", .9, .6); } if (S.s.don === 1) { set(3, 0, -PH, 3); cu(2.6, -1, 3.2, C.nuoc, 1.3); chop(.35); } if (S.s.don === 2) { moLop(4.2); chot(2.4, -1.2, 3.4, 1.5, C.ngoc); nuocVo(3, 0, .8); } mua_(2, 0, che); may("d", [-5.4 - 2 * out(t), -7.8, 1.6], [2.4, 0, 3.4 - .5 * v], 62, { lia: .3, net: .04 }); },
              hong: () => man(4.6, { st: "trum", loai: "kin", k: 1, fired: true, lop: 2, che: 1 }) })],
        },

        ket: [
          // 1. rise before its face, don't attack: hold until the question's circle closes
          nh({ x: -7,
            cho: (u, q) => { man(4.0, { st: "nghi", lop: 2, tinh: q > .6, hoi: .85 * q }); bay(lerp(-4.6, -1.4, ease(u)), 0, lerp(.4, 3.0, ease(u)) + .1 * sin(S.t * 2.6), PH); if (random() < .2 + q) hat(S.m.x + .8 + rnd(1), rnd(1), S.m.z + 1 + rnd(1), rnd(.3), 0, .5, C.kem, .2, 1.2, 0, 0); if (S.s.dan && u < .5) canMat(u * 2); else xoayM("k1", [1.0, 0, 3.0], -1.35 + .5 * q, 8.6 - 3 * q, 3.2 - .3 * q, 54 - 6 * q, { lia: .7, net: .2 }); },
            ra: t => { const mo = t >= .3, v = out((t - .3) / 1.1); man(4.0 + .5 * v, { st: "nghi", lop: mo ? 3 : 2, tinh: true, day: 0 }); bay(-1.4, 0, 3.0, PH); if (S.s.don === 2) moLop(4.0); may("k1b", [-3.2 - 1.4 * v, -5.8 - v, 3.0], [3.2, 0, 3.0], 52, { lia: .3, net: .12 }); },
            hong: () => man(4.0, { st: "vung", loai: "quat", k: 1, fired: true, lop: 2 }) }),
          // 2. it sweeps a whole flap: just disperse to let it pass, don't lash back
          nh({ x: -7,
            cho: (u, q) => { man(4.2, { st: "vung", loai: "quat", k: max(u, q), lop: 3, s: -1 }); if (qua(.3)) ke("bao", { loai: "quat" }); bay(-1.4, 0, 3.0, PH); for (let i = 0; i < 8; i++) hat(lerp(3, -.6, q) + rnd(.8), lerp(-6, -1.4, q) + rnd(.8), 2.8 + rnd(1.2), -1, 3, 0, C.kem, 1.3, .35, 0, 0); may("k2", [-5.0, -3.4 + .8 * q, 3.6 - .4 * q], [.4, -.4, 3.0], 58, { lia: .45, net: .18, nghieng: .09 * q }); },
            ra: t => { man(4.2, { st: "vung", loai: "quat", k: 1, fired: true, lop: 3, s: -1, tinh: t > .7 }); bay(-1.4, 0, 3.0 + .2 * sin(PI * clamp(t)), PH, t < .8 ? "ne" : "di"); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", .9, .6); tieng("ne", 1, .7); } if (t < .7) for (let i = 0; i < 10; i++) hat(-1.4 + rnd(1.4), -1.4 + 8 * t + rnd(1), 3 + rnd(1.4), 0, 9, 0, C.kem, 1.4, .3, 0, 0); if (qua(.8)) { quad(3, -.8, 0, 3.6, .4, 3.4, .4, mauKhi(), .9); tieng("hien", .7, 1.3); } may("k2b", [-3.8 + .4 * t, -4.8, 3.0], [.6, 0, 3.2], 50, { lia: .2, net: .3 }); },
            hong: () => man(4.2, { st: "vung", loai: "quat", k: 1, fired: true, lop: 3 }) }),
          // 3. ask once more: the fourth layer parts, showing a patch of sky
          nh({ x: -7,
            cho: (u, q) => { man(4.2, { st: "nghi", lop: 3, tinh: true, hoi: .6 * q }); bay(lerp(-1.4, -.8, u), 0, 3.0, PH); may("k3", [-2.6 + 1.2 * q, -4.4 + q, 3.3], [3.0, -.4, 3.2], 46 - 6 * q, { lia: .5, net: .35 }); },
            ra: t => { const mo = t >= .45, v = out((t - .45) / 1.2); man(4.2 + .4 * v, { st: mo ? "loang" : "nghi", lop: mo ? 4 : 3, tinh: true, hoi: mo ? 0 : .85 * clamp(t / .45), day: 0 }); bay(-.8, 0, 3.0, PH, t < .35 ? "ban" : "di"); if (qua(.02)) { ke("hoi"); tieng("hien", .8, 1); } if (S.s.don === 2) { moLop(4.2); noSen(2.4, -.6, 3.2, .5); } may("k3b", [-4.0 - 2 * v, -7.0 - v, 2.0], [3.2, 0, 3.2], 54, { lia: .35, net: .1 }); },
            hong: () => man(4.2, { st: "nghi", lop: 3 }) }),
          // 4. the last question: the curtain opens fully, rain pours without stopping, the dragon lies in it with all whiskers, scales and tail
          nh({ x: -7,
            cho: (u, q) => { man(4.6, { st: "loang", lop: 4, tinh: true, hoi: .85 * q, day: 0 }); bay(lerp(-.8, -.2, q), 0, 2.9 - .1 * q, PH); if (random() < .3) hat(3 + rnd(1.5), -1.2, 3 + rnd(1), 0, 0, -4, C.nuoc, .2, .6, -4); may("k4", [-3.4 + 1.6 * q, -3.6 + .6 * q, 3.0], [2.4, -.2, 3.1], 46 - 8 * q, { lia: .7, net: .45 }); },
            ra: t => {
              if (t < 2.6) { const mo = t >= .6, v = ease(doan(t, .6, 2.4)); man(4.6, { st: "yen", lop: mo ? 5 : 4, tinh: t < 1.9, day: 0, che: .5 * doan(t, 1.4, 2.6) }); bay(-.2, 0, 2.8, PH); if (S.s.don === 2) { moLop(4.6); chot(3.0, -1, 3.2, .9, C.ngoc); tieng("nosen", 1, .8); } glow(4.6, .8, 3.2, 2 + 5 * v, C.nuoc, .35); mua_(1, 0, doan(t, 1.6, 2.6)); may("k4b", [-.6 - 4 * v, -5.4 - 3.4 * v, 2.6 - .8 * v], [3.4, 0, 3.2], 56, { lia: .5, net: .1 }); return; }
              const v = t - 2.6, tan = ease(doan(v, .6, 4.0)); man(5.4 + 2 * tan, { st: "yen", lop: 5, day: 0, an: .9 * tan, che: .5 + .5 * ease(v / 1.5) - .55 * doan(v, 4.6, 6.6), z: .6 + 4 * tan }); mua_(-.4, 0, 1); if (qua(2.9)) tieng("songda", .5, .5);
              if (v < 3.6) { const h = ease(v / 2.6); bay(lerp(-.2, -1.6, h), 0, lerp(2.8, 0, h), PH + 1.0 * h, "di", 3 * (1 - h)); if (qua(5.2)) { splash(-1.6, 0, 1.6); ripple(-1.6, 0, 2); tieng("nhay", .5, .7); } xoayM("k4c", [-1.2, .2, 1.4 - .6 * h], -.9 + .28 * v, 6.6 - .5 * v, 2.6 - .8 * h, 52, { lia: .9, net: .3 }); }
              else { const w = v - 3.6; bay(-1.6, 0, 0, PH + 1.0 - .3 * ease(w)); const n = doan(w, .5, 2.0), fx = lerp(3.2, 7.2, n), fz = 4.6 * sin(PI * n); if (n > 0 && n < 1) { vet(1, fx, 3.4, fz + .3, .9, C.kim); glow(fx, 3.4, fz + .3, 1.6, C.kim, 1); } if (qua(6.72)) { splash(3.2, 3.4, 1.8); tieng("nhay", .8, 1.1); } if (qua(8.2)) { splash(7.2, 3.4, 2.4); ripple(7.2, 3.4, 2); quad(3, 7.2, 3.4, 1, .5, 4, .6, C.kim, 1); tieng("nosen", .9, 1.1); } xoayM("k4d", [.6, 1.2, 1.2 + .2 * w], -.28 - .05 * w, 7.4 + .7 * w, 1.5 + .35 * w, 56, { lia: 1.1, net: .12 }); } },
            hong: () => man(4.6, { st: "loang", lop: 4, tinh: true }) }),
        ],
      };
      function canh2(q) { may("c", [-7.6, -7.0 + .8 * q, 3.4], [-.6, -1.4, 1.0], 58, { lia: .25, net: .06, nghieng: -.05 }); }
    },
  });
})(typeof self !== "undefined" ? self : this);
