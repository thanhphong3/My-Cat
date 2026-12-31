/* Cinematic script for the Snake (Tỵ) chapter (as the Snake: slithers along the ground, no jumping, dodges by flattening and shedding). How to write: kichban/README.md. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, GIU, mua, CK, TICH, DON } = R;
  const NE_ = (label, vao, lead = 1.0, T = 1.3) => L(label, vao, lead, T, { cham: [[.05, .55, .4]], hut: .06 });
  /** one snap that blocks something flying in */
  const TAP = (label, vao) => J(label, vao, .9, .75, [[.3, 1.5, 1]], { hut: .1 });

  /** shared kit for the chapter, built from S */
  const nghe = S => {
    const { meoO, clamp, truot } = S;
    /** slither (di), flatten (ep), throw charms (ban), shed (lotmoi), wind up (ne) */
    const ran = (x, y, a, st = "di", spd = 0, z = 0) => meoO(x, y, z, a, { st, spd });
    /** snap: u 0..1 is the snap progress, c 0 1 turns the head to either side */
    const tap = (x, y, a, u, c = 0, z = 0) => { const m = S.m; m.combo = c; m.d = .4; m.t = .39 * clamp(u); meoO(x, y, z, a, { st: "cao" }); };
    const nh = o => () => { const s = S.s; if (s.cho) o.cho(s.dan ? clamp(s.t / s.nh.vao) : 1, s.q); else if (s.hong) truot(() => o.hong(s.t), o.x ?? -6); else o.ra(s.t); };
    /** the coat being worn, the tail peeking out, the decoy skin, the sunlit patch mid-market: reset every frame */
    const ao = () => { const A = S.A; A.lop = A.giai ? 3 : 0; A.lo = 0; A.moi = null; A.tam = false; A.tamT = 0; A.lac = 0; };
    /** the shed skin left at (x, y) */
    const da = (x, y, a, lop) => { const A = S.A; A.moi = { x, y, a, t: .3, L: 99, lop: lop ?? A.lop }; };
    /** the snake's projectiles: bua, den, quatg, noc */
    const phun = (kieu, x, y, z, vx = 1, vy = 0, i = 0) => S.A.p.push({ id: 900 + i, k: "sen", kieu, x, y, z, vx, vy, vz: 0, t: S.t % 3 + 1 });
    return { ran, tap, nh, ao, da, phun };
  };

  /* ============================================================ Bamboo Snake
     bites cloth → throws confetti → firecrackers → charges through the market → dances a circle around you. Takedown: lie still hiding the tail, lure it into the market edge so its frame gets tangled, snap the strings, then tie up the broken slat and dance together. */
  R.them("rantre", {
    kt: { R: 1.3, H: 1.8, Z: 0, X: 3.0, M: 2.2, xa: 6.2, khi: 2.8, nz: 1.7, dan: "giay" },
    hoi: [
      { id: "rantre_ngoam", pha: 1, mau: .17, nhip: [NE_("TRƯỜN NGANG!", 1.6), J("TÁP LIÊN HỒI!", .6, .9, 2.4, [...mua(.4, 6, .13), [1.25, 4, 2]], { cham: [[1.25, 1.4, .35]], hut: .3 })] },
      { id: "rantre_giay", pha: 1, mau: .17, nhip: [TAP("TÁP GIẤY!", 1.5), TAP("TÁP NỮA!", .1), K("NÉM BÙA!", .4, .95, 2.3, [[.5, 5, 2]], { hut: .2 })] },
      { id: "rantre_phao", pha: 2, mau: .17, nhip: [NE_("LƯỢN LÁCH!", 1.7), NE_("ÉP SÁT!", .2, .85), J("TÁP CHÂN MÚA!", .4, .9, 2.0, [[.3, 2, 1], [1.0, 5, 2]], { hut: .2 })] },
      { id: "rantre_luon", pha: 2, mau: .17, nhip: [GIU(1.8), NE_("LÁCH VÀO TRONG!", .15, .85), J("TÁP KHI RỐI!", .7, .9, 2.0, [...mua(.35, 4, .15), [1.15, 4, 2]], { hut: .2 })] },
      { id: "rantre_vay", pha: 3, mau: .19, nhip: [NE_("CHUI RA!", 2.3), K("BỎ DA LẠI!", .5, .95, 2.2, [[.8, 3, 1]], { hut: .2 }), J("TÁP ĐẦU LÂN!", .5, .95, 2.2, [[.4, 6, 2]], { cham: [[0, .3, .5]], hut: .2 })] },
    ],
    ket: [TICH(2.8, .9), CK("L", "NHỬ VÀO MÉP CHỢ!", .9, 1.1, 2.0, [[1.0, 2, 2]], { cham: [[.1, .5, .5]] }), CK("J", "TÁP ĐỨT DÂY!", .6, .95, 1.8, [[.35, 3, 2]], { cham: [[0, .3, .45]] }), CK("J", "CỘT LẠI NAN!", .9, 1.1, 9.8, [[.8, 1, 1], [1.8, 1, 1]])],
    en: { "TRƯỜN NGANG!": "SLITHER ASIDE!", "TÁP LIÊN HỒI!": "STRIKE FLURRY!", "TÁP GIẤY!": "SNAP THE PAPER!", "TÁP NỮA!": "SNAP AGAIN!", "NÉM BÙA!": "TOSS CHARMS!", "LƯỢN LÁCH!": "ZIGZAG!", "ÉP SÁT!": "LIE FLAT!", "TÁP CHÂN MÚA!": "NIP THE DANCERS' HEELS!", "LÁCH VÀO TRONG!": "CUT INSIDE!", "TÁP KHI RỐI!": "STRIKE THE TANGLE!", "CHUI RA!": "SLIP OUT!", "BỎ DA LẠI!": "LEAVE A SKIN!", "TÁP ĐẦU LÂN!": "STRIKE THE HEAD!", "NHỬ VÀO MÉP CHỢ!": "BAIT IT TO THE EDGE!", "TÁP ĐỨT DÂY!": "BITE THE STRINGS!", "CỘT LẠI NAN!": "TIE THE RIBS BACK!" },

    canh: S => {
      const { bo, ke, keu, dan, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, vong, qua, chuanBi, bongMa, chot, noSen,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const { ran, tap, nh, ao, da, phun } = nghe(S);
      const rt = (x, o = {}) => { bo(x, { ...o, b: { roi: o.roi || 0, nam: o.nam || 0 } }); ao(); };
      const GIAYC = [[.98, .36, .34], [.98, .8, .28], [.36, .78, .62], [.52, .46, .9]], giay = (x, y, z, n = 1, v = 1) => { for (let i = 0; i < n; i++) hat(x + rnd(v), y + rnd(v), z + rnd(v), rnd(3 * v), rnd(3 * v), rnd(2), GIAYC[floor(random() * 4)], .2, 1.2, -3); };
      /** the crowd running across the yard along direction a, u 0..1 */
      const cho_ = (x, y, a, u, i = 0) => S.A.h.push({ k: "duong", src: "cho", id: 60 + i, x, y, a, r: 30, w: 1.2, T: .3, t: .75 * u });
      const phao = (x, y, w, i = 0) => S.A.h.push({ k: "tron", src: "phao", id: 70 + i, x, y, r: 1.6, t: w, T: 1, no: false });
      const no = (x, y) => { burst(x, y, .6, 26, C.kim, { v: 9, s: .26, l: .6 }); burst(x, y, .6, 14, C.sanho, { v: 7, s: .24, l: .6 }); quad(1, x, y, .15, .5, 4, .3, C.kim, .9, true); CAM.sh = max(CAM.sh, .3); tieng("denno", .7, 1.3 + rnd(.1)); };

      return {
        ra: w => { const u = ease(w / 1.6), g = 2.4 * (1 - u); rt(4.6 + 4 * sin(g), { y: 5 * (1 - u), a: -PH + .9 * sin(w * 4) * (1 - u), st: w > 1.7 ? "gam" : "nghi", spd: 6 * (1 - u), di: 2 }); if (w < 1.7 && random() < .6) giay(4.6, 5 * (1 - u), 3, 2, 1.6); for (const x of [2.4, 2.75, 3.1]) if (qua(x)) tieng("trong", .7, 1.3); if (qua(3.55)) { keu(.8); giay(4.6, 0, 2.6, 30); no(2.4, -2); no(6.4, 2); } },

        hoi: {
          rantre_ngoam: [
            // the lion head lunges with open mouth: slither around to the flank
            nh({ x: -7,
              cho: (u, q) => { rt(lerp(5.4, -1.4, q ** 1.5), { st: "ngoam", loai: "quat", k: max(u, q), fired: q > .75 }); if (qua(.3)) ke("bao", { loai: "quat" }); ran(-4, 0, PH); may("a", [-7.0, -2.6 + .6 * q, .7], [1.0, 0, 1.9], 62, { lia: .3, net: .08, nghieng: -.08 * q }); },
              ra: t => { rt(-1.4 - 3.4 * out(t * 2), { st: "ngoam", loai: "quat", k: 1, fired: true }); const w = out(t / .8); ran(-4 + 2.2 * w, -2.6 * sin(PI * .5 * w), PH + .9 * sin(PI * w), "di", 12); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("ne", 1, .9); tieng("dap", .9, 1.2); slash(-4.2, 0, 1.4, 2.4, PH, C.sanho); giay(-4, 0, 1.4, 16); } vet(0, S.m.x, S.m.y, .5, .4, mauKhi()); may("b", [-4.8 + w, -6.4, 3.4], [-2.8, -.8, .8], 56, { lia: .15, nghieng: .06 * (1 - w) }); },
              hong: () => rt(-3, { st: "ngoam", loai: "quat", k: 1, fired: true }) }),
            // zigzag under the lion's chin, snapping up at the jaw one bite at a time
            nh({ x: -7,
              cho: (u, q) => { rt(2.8, { st: "met" }); ran(lerp(-3.6, -.9, ease(u)), -1.2, PH + .2, u < 1 ? "di" : "ne", 8 * (1 - u)); khi(S.m.x, -1.2, 0, 1.2, mauKhi(), .3 + .4 * q); chuanBi(); may("c", [-3.4 + .3 * q, -4.4, .5], [1.6, 0, 1.6], 58 - 4 * q, { lia: .35, net: .1, nghieng: .06 * q }); },
              ra: t => { if (t < 1.2) { const i = floor(t / .2), y = i % 2 ? .9 : -.9; rt(2.8 + .2 * t + rnd(.04), { st: "loang", roi: .06 * i }); tap(.2 + .12 * t + .2 * sin(t * 15), y, PH - y * .7, (t % .2) / .2, i % 2, .15 + .12 * i); if (S.s.don === 0) { cu(1.6, y * .3, 1.4 + .12 * i, C.kem, .75); giay(1.8, 0, 1.6, 6, .6); } xoayM("d", [1.6, 0, 1.4], -1.3 + .9 * t, 4.8, .8 + .9 * t, 60, { lia: .15, net: .12, nghieng: .07 * sin(t * 6) }); return; }
                const v = out((t - 1.25) / .9); if (S.s.don === 2) { chot(1.8, -.6, 2.2, 1.0); giay(2.2, 0, 2.2, 30); } rt(3.0 + 2.6 * v, { st: "choang", z: 1.2 * sin(PI * v), lat: -.6 * sin(PI * v), roi: .35 * sin(PI * v) }); ran(.4 - 1.8 * v, -.3, PH, "di", 6 * (1 - v)); may("e", [-4.2, -5.4, 1.6], [2.6 + v, 0, 1.5], 58, { lia: .25 }); },
              hong: () => rt(2.8, { st: "gam" }) })],

          rantre_giay: [0, 1].map(i => nh({ x: -7,
              // two handfuls of confetti swirl in, each torn apart with one snap
              cho: (u, q) => { const sg = i ? -1 : 1; rt(4.6, { st: "giay", loai: "dan", k: max(u, q), y: .5 * sg }); if (qua(.15)) ke("bao", { loai: "dan" }); for (let j = 0; j < 3; j++) { const w = q * (1 - .06 * j); dan(lerp(2.8, -3.0, w), sg * (2.2 - 1.2 * j * (1 - w)) * sin(PI * w), 1.6 - .9 * w + .3 * j * (1 - w), -PH, false, 1); } ran(-4, 0, PH); may("a" + i, [-7.0, -3.4 * sg, 1.4 + i * .8], [.2, 0, 1.3], 58, { lia: .25, net: .08, nghieng: .06 * sg }); },
              ra: t => { const sg = i ? -1 : 1; rt(4.6, { st: "giay", loai: "dan", k: 1, fired: true, y: .5 * sg }); tap(-3.9 + .6 * out(t * 5), 0, PH, t / .3, i, .1); if (qua(0)) ke("ra", { loai: "dan" }); if (S.s.don === 1) { cu(-2.8, 0, 1.0, C.kim, 1.2); giay(-2.8, 0, 1.2, 40, .5); slash(-2.8, -.5, 1.0, 1.6, i ? -.7 : .7, C.kem); tieng("quet", .9, 1.4); } xoayM("b" + i, [-3.2, 0, .9], -.5 * sg, 4.2, 1.2, 52, { lia: .12, net: .2 }); },
              hong: () => rt(4.6, { st: "giay", loai: "dan", k: 1, fired: true }) }))
            .concat(nh({ x: -7,
              cho: (u, q) => { rt(4.4, { st: "met" }); ran(-4, 0, PH, "ban"); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + S.t * 4; if (i / 9 < .2 + q) phun("bua", -3.4 + cos(a) * .2, sin(a) * 1.4, 1.2 + cos(a) * .8, 1, 0, i); } glow(-3.2, 0, 1.0, .6 + 2 * q, C.kim, .8); chuanBi(); may("c", [-6.6, -2.6 + .4 * q, 1.0], [2.0, 0, 1.6], 56 - 4 * q, { lia: .35, net: .1 }); },
              ra: t => { ran(-4 - .5 * sin(PI * clamp(t / .4)), 0, PH, t < .7 ? "ban" : "di"); for (let i = 0; i < 9; i++) { const w = t * 2.6 - i * .07; if (w > 0 && w < 1) phun("bua", lerp(-3.4, 3.0, w), sin(i * 2.4) * 2.2 * sin(PI * w), 1.0 + .8 * w + cos(i * 2.4) * sin(PI * w), 1, 0, i); } if (qua(.1)) tieng("ban", 1, .9); const v = out((t - .5) / 1.2); if (S.s.don === 2) { cuNang(3.0, -.6, 1.9, C.kim, 1.2); giay(3.4, 0, 2, 40); ke("tuong"); } rt(4.4 + 2.0 * v, { st: t < .5 ? "met" : "choang", z: .9 * sin(PI * v), lat: -.5 * sin(PI * v), roi: .5 * sin(PI * v) }); may("d", [-5.0, -5.8, 2.2], [3.4 + v, 0, 1.4], 56, { lia: .3, net: .08 }); },
              hong: () => rt(4.4, { st: "giay", loai: "dan", k: 1, fired: true }) })),

          rantre_phao: [
            // firecrackers fall in rows: weave between the blasts
            nh({ x: -8,
              cho: (u, q) => { rt(4.8, { st: "phao", loai: "mua", k: u }); if (qua(.2)) ke("bao", { loai: "mua" }); for (let i = 0; i < 4; i++) phao(-3.6 + 2.0 * i, i % 2 ? 1.3 : -1.3, .1 + (.85 - .06 * i) * q, i); ran(-5.8, 0, PH); may("a", [-10.0, -3.0, 4.6 - q], [-1.2, 0, .6], 56, { lia: .35, net: .05, nghieng: .05 }); },
              ra: t => { rt(4.8, { st: "phao", loai: "mua", k: 1, fired: true }); const w = clamp(t / 1.1); ran(-5.8 + 6.4 * w, -1.5 * sin(w * TAU * 1.5), PH - .7 * cos(w * TAU * 1.5), "di", 13); for (let i = 0; i < 4; i++) if (qua(.05 + .22 * i)) no(-3.6 + 2.0 * i, i % 2 ? 1.3 : -1.3); vet(0, S.m.x, S.m.y, .5, .4, mauKhi()); may("b", [S.m.x - 3.8, -3.2, 1.8], [S.m.x + 2.4, 0, .6], 66, { lia: .12, net: .03, nghieng: .08 * sin(t * 8) }); },
              hong: () => rt(4.8, { st: "phao", loai: "mua", k: 1, fired: true }) }),
            // the whole string of crackers swings at head height: flatten and let it pass over
            nh({ x: -8,
              cho: (u, q) => { rt(4.6, { st: "phao", loai: "mua", k: 1 }); ran(.6, 0, PH); for (let i = 0; i < 7; i++) phao(3.6 - 5.4 * q + .5 * i, -2.4 + .8 * i, .72, i + 4); beam(3.6 - 5.4 * q, -2.6, 1.3, 3.6 - 5.4 * q + 3.2, 2.6, 1.3, .06, C.sanho); may("c", [2.6 - .4 * q, -3.6, .5], [.4, 0, .7], 62, { lia: .2, net: .1, nghieng: -.06 }); },
              ra: t => { rt(4.6, { st: "nghi" }); ran(.6 + .5 * out(t), 0, PH, t < .8 ? "ep" : "di", 4); for (let i = 0; i < 7; i++) if (qua(.04 + .06 * i)) no(-1.8 - 1.6 * out(t) + .4 * i, -2.4 + .8 * i); if (t < .5) for (let i = 0; i < 4; i++) hat(.6 - 8 * t + rnd(.4), rnd(2), 1.3 + rnd(.2), -9, 0, 0, C.kim, .25, .3, 0); if (qua(0)) tieng("truot", 1, 1.3); may("d", [-1.8 - .5 * t, -3.4, .45], [1.0, 0, .7], 58, { lia: .15, net: .2 }); },
              hong: () => rt(4.6, { st: "phao", loai: "mua", k: 1, fired: true }) }),
            // slip between the dancers' legs and snap: the lion loses footing and buckles
            nh({ x: -8,
              cho: (u, q) => { rt(2.6, { st: "nghi" }); ran(lerp(-.2, .2, u), -2.2 + .9 * q, PH + .5, "ne"); khi(S.m.x, S.m.y, 0, 1.1, mauKhi(), .4 + .5 * q); chuanBi(); may("e", [-3.2, -4.0, .45], [1.8, 0, .6], 52 - 6 * q, { lia: .4, net: .25, nghieng: .05 * q }); },
              ra: t => { if (t < .9) { const w = t / .9; rt(2.6 + rnd(.06), { st: "loang", roi: .3 * w }); tap(lerp(.2, 5.4, w), -.4 + .8 * sin(w * 14), PH + .7 * cos(w * 14), (t % .22) / .22, floor(t / .22) % 2); if (S.s.don === 1) cu(2.2, -.5, .5, C.kem, 1.1); vet(0, S.m.x, S.m.y, .4, .6, mauKhi()); may("f", [S.m.x - 2.8, -3.0, .5], [S.m.x + 1.8, 0, .7], 68, { lia: .1, net: .05 }); return; }
                const v = out((t - .95) / .9); if (S.s.don === 2) { chot(3.2, -.6, .8, 1.1); giay(3, 0, 1.2, 30); tieng("choang", .9, 1.1); } rt(2.6 + 1.2 * v, { st: "loang", nam: min(1, sin(PI * clamp(v * .75)) * 1.2), roi: .5 * (1 - v * .6), cuiDau: .3 }); ran(5.4 + .6 * v, .2 + 1.2 * v, PH - 2.8 * v, "di", 8 * (1 - v)); may("g", [-1.6, -5.8, 2.2], [3.2, 0, 1.0], 54, { lia: .25 }); },
              hong: () => rt(2.6, { st: "gam" }) })],

          rantre_luon: [
            // hold K and lie still mid-yard while it winds up to charge; the market starts to scatter
            nh({ x: -8,
              cho: (u, q) => { rt(8.6, { st: "luon", loai: "lao", k: max(u, q) }); if (qua(.2)) { ke("bao", { loai: "lao" }); keu(); } quad(1, 0, 0, .1, 14, 1.6, .04, C.sanho, .25 + .6 * q, true); ran(-4.2, 0, PH, q > 0 ? "ep" : "di"); for (let i = 0; i < 2; i++) cho_(i ? 6 : 1, i ? -14 : 14, i ? 0 : PI, clamp(u * .5 + .4 * q), i); if (!S.s.dan) { khi(-4.2, 0, 0, 1 + q, mauKhi(), .3 + .5 * q); CAM.sh = max(CAM.sh, .1 * q); } if (S.s.dan && u < .6) canMat(u / .6); else may("a", [-8.0 + 1.2 * q, -.3, .8 - .3 * q], [6, 0, 1.6], 56 - 12 * q, { lia: .5, net: .1 }); },
              ra: t => { const w = vaoN(t / 1.4); rt(lerp(8.6, -1.0, w), { st: "luon", loai: "lao", k: 1, fired: true, spd: 20, di: 4 }); ran(-4.2, 0, PH, "ep"); giay(S.b.x + 2, 0, 1.6, 2); if (qua(0)) { tieng("cao2", .8, .7); tieng("dap", .9, 1); } CAM.sh = max(CAM.sh, .25); may("a2", [-6.8, -.6, .45], [2, 0, 1.6], 52 + 16 * w, { lia: .1 }); },
              hong: () => rt(-3.4, { st: "luon", loai: "lao", k: 1, fired: true }) }),
            nh({ x: -8,
              cho: (u, q) => { rt(lerp(-1.0, -3.4, q), { st: "luon", loai: "lao", k: 1, fired: true, spd: 20, di: 4 }); ran(-4.2, 0, PH, "ep"); may("b", [-6.4, -4.4 + .5 * q, 1.2], [-2.6, 0, 1.2], 58, { lia: .15, net: .15, nghieng: -.08 * q }); },
              ra: t => { const v = clamp(t / .9), x = -3.4 - 13 * out(t / 1.0); rt(x, { st: t < .95 ? "luon" : "loang", loai: "lao", k: 1, fired: true, roi: .7 * doan(t, .95, 1.2), di: 3 }); const w = out(t / .6); ran(-4.2 + 2.4 * w, 2.4 * sin(PI * .5 * w), PH + .8 * sin(PI * w), "di", 14); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("ne", 1, .9); } if (qua(.95)) { ke("tuong"); tieng("songda", .9, 1.2); no(-16.4, 0); giay(-16, 0, 2, 40, 2); } vet(0, S.m.x, S.m.y, .5, .4, mauKhi()); if (v < 1) may("c", [-1.6, -5.2, 2.6], [-5.2 - 3 * v, 0, .8], 60, { lia: .15 }); else may("c2", [-12.2, -4.4, 2.0], [-16, 0, 1.4], 56, { net: .1, nghieng: .06 }); },
              hong: () => rt(-5, { st: "luon", loai: "lao", k: 1, fired: true }) }),
            // it's still stuck at the market edge: slither after it, snapping along the slats
            nh({ x: -18,
              cho: (u, q) => { rt(-14, { st: "loang", roi: .7, a: PH }); ran(lerp(-4, -6.6, ease(u)), 1.0 - q, -PH, "di", 8 * (1 - u)); khi(S.m.x, S.m.y, 0, 1.3, mauKhi(), .4 + .4 * q); chuanBi(); may("d", [-4.0, -3.6, 1.0], [-11, 0, 1.2], 58 - 4 * q, { lia: .4, net: .1 }); },
              ra: t => { if (t < 1.1) { const w = t / 1.1, x = lerp(-6.6, -12.6, w), y = .9 * sin(w * 12); rt(-14 + rnd(.06), { st: "loang", roi: .7 + .3 * w, a: PH }); tap(x, y, -PH + .6 * cos(w * 12), (t % .15) / .15 + .1, floor(t / .15) % 2, .1); if (S.s.don === 0) { cu(x - 1.2, -y, .9 + rnd(.4), C.kem, .8); giay(x - 1.2, 0, 1.2, 8, .5); } may("e", [x + 3.0, -3.0, .7], [x - 2.4, 0, 1.0], 64, { lia: .1 }); return; }
                const v = out((t - 1.1) / .8); if (S.s.don === 2) { chot(-13.6, -.6, 1.6, 1.2); giay(-14, 0, 2, 40, 1.6); } rt(-14 - .8 * v, { st: "choang", a: PH, roi: 1 - .7 * ease(doan(t, 1.5, 2)), z: 1.0 * sin(PI * v), lat: -.6 * sin(PI * v) }); ran(-12.6 + 3 * v, .4, -PH, "di", 6 * (1 - v)); may("f", [-9.0, -5.8, 2.0], [-13.4, 0, 1.2], 54, { lia: .25 }); },
              hong: () => rt(-14, { st: "gam", a: PH }) })],

          rantre_vay: [
            // the lion circles, dropping its cloth into a closing ring: find the gap and slip through
            nh({ x: -8,
              cho: (u, q) => { const g = u * 4.6 + q * 1.4 - 1.2; rt(5.4 * sin(g), { y: -5.4 * cos(g), a: g + PH, st: "vay", loai: "vay", k: u, spd: 9, di: 3 }); if (qua(.2)) { ke("bao", { loai: "vay" }); tieng("trong", .9, 1.2); } const n = floor(min(9, 10 * (u * .6 + .4 * q))); for (let i = 0; i < n; i++) { const a = -1.2 + i * .66; phao(5.4 * sin(a), -5.4 * cos(a), .25 + .7 * q, i); } ran(0, 0, PH + S.t * 2.6 * (1 - q), "di", 2); may("a", [-3.0 + q, -8.6 + 2 * q, 9.6 - 3.4 * q], [0, 0, .5], 58, { lia: .45, net: .06, nghieng: .09 * q }); },
              ra: t => { const w = out(t / .8); rt(5.4 * sin(4.6 + t), { y: -5.4 * cos(4.6 + t), a: 4.6 + t + PH, st: "vay", loai: "vay", k: 1, fired: true }); ran(-9.0 * w, -.6 * sin(PI * w), -PH + .3 * sin(t * 14) * (1 - w), "di", 16); if (qua(0)) { tieng("ne", 1, 1.2); bongMa(mauKhi(), .5); } if (qua(.62)) { for (let i = 0; i < 9; i++) { const a = -1.2 + i * .66; no(5.4 * sin(a), -5.4 * cos(a)); } quad(3, 0, 0, 1, 1, 13, .6, C.kim, .9); tieng("songda", .8, 1.3); CAM.sh = 1; chop(.3); } vet(0, S.m.x, S.m.y, .5, .5, mauKhi()); may("b", [-12.4, -4.8, 1.4], [-4, 0, 1.0], 62, { lia: .2 }); },
              hong: () => rt(3, { st: "vay", loai: "vay", k: 1, fired: true }) }),
            // leave behind Aunt Sáu's coat; the lion falls for it and lunges to bite the empty skin
            nh({ x: -9,
              cho: (u, q) => { rt(4.0, { st: "gam" }); ran(-2.6, 0, PH, q > 0 ? "lotmoi" : "di"); khi(-2.6, 0, 0, 1 + q, mauKhi(), .3 + .6 * q); chuanBi(); may("c", [-6.0 + .8 * q, -3.8, 1.2], [.6, 0, 1.2], 54 - 4 * q, { lia: .5, net: .18 }); },
              ra: t => { const v = out(t / .5), w = vaoN((t - .35) / .5); rt(lerp(4.0, -.8, w), { st: t < 1.0 ? "ngoam" : "loang", loai: "quat", k: 1, fired: t > .7, roi: .3 * doan(t, .9, 1.3), cuiDau: .25 * doan(t, .9, 1.3) }); da(-2.6, 0, PH); ran(-2.6 - 2.6 * v, -2.4 * ease(doan(t, .1, 1.0)), PH + .4, "di", 10 * (1 - v)); if (qua(.02)) { tieng("cao2", .8, .6); burst(-2.6, 0, .8, 20, C.kem, { v: 5, s: .2, l: .6 }); } if (S.s.don === 1) { ke("canmoi", { x: -2.6, y: 0 }); giay(-2.6, 0, 1, 30); } may("d", [-6.4, -5.8, 2.0], [-1.4, -.6, 1.0], 56, { lia: .25 }); },
              hong: () => rt(1, { st: "ngoam", loai: "quat", k: 1, fired: true }) }),
            // slither up the dance pole and spring head-first into the lion's forehead
            nh({ x: -9,
              cho: (u, q) => { rt(2.8, { st: "met", cuiDau: .2 }); ran(lerp(-5, -3.4, u), -.5, PH, "ne"); khi(S.m.x, -.5, 0, 1.5, mauKhi(), .5 + .5 * q); chuanBi(); may("e", [-7.0 + q, -2.6, .45], [1.8, 0, 2.2], 58 - 6 * q, { lia: .4, net: .12, nghieng: -.07 * q }); },
              ra: t => { if (t < .4) { const w = vaoN(t / .4); rt(2.8, { st: "met" }); tap(lerp(-3.4, 1.4, w), -.4, PH, .2 + .8 * w, 0, 2.5 * w); vet(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.0, mauKhi()); vach(1, 1); may("f", [-4.6, -3.6, .7], [1.8, 0, 2.2], 72, { net: 0, nghieng: .09 }); return; }
                const v = out((t - .4) / 1.4); if (S.s.don === 2) { chot(2.0, -.7, 2.5, 1.6, C.kim); slash(2.0, -1.2, 2.5, 3.0, -.6, C.kem); giay(2.4, 0, 2.6, 60, 1.4); } rt(2.8 + 3.2 * v, { st: "choang", z: 2.0 * sin(PI * v), lat: -1.0 * sin(PI * v), vat: .7 * sin(PI * v), roi: .9 * sin(PI * clamp(v * .8)) }); tap(1.4 - 3.2 * v, -.4, PH, doan(t, .4, .7) * (1 - v) + v, 0, 2.5 * (1 - out((t - .4) / .6))); may("g", [-3.8, -6.6, 1.0], [3.2 + v, 0, 2.0 - .7 * v], 56, { lia: .25, net: .08 }); },
              hong: () => rt(2.8, { st: "gam" }) })],
        },

        ket: [
          // 1. the tail peeks out, the drums pause a beat: keep yourself still, don't thrash
          nh({ x: -7,
            cho: (u, q) => { const g = u * 2.2 + q * 1.0; rt(3.2 + 2.6 * cos(g), { y: 2.6 + 2.4 * sin(g), a: ang(-3.2 - 2.6 * cos(g), -2.6 - 2.4 * sin(g)), st: "nghi", spd: 4, di: 2 }); ran(-1.0, -1.0, PH - .5, q > 0 ? "ep" : "di"); S.A.lo = .95 * (1 - q) * ease(u * 2); if (S.s.dan && qua(.6)) { tieng("canhbao", .6, 1.3); keu(.5); } if (!S.s.dan) { khi(-1, -1, 0, 1.3 - .6 * q, mauKhi(), .6 * (1 - q)); } if (S.s.dan && u < .4) may("k0", [-3.2, -4.8, 1.0], [-2.0, -1.0, .4], 46, { net: .35 }); else xoayM("k1", [-.4, .2, .8], -.3 - .9 * q, 7.2 - 2.0 * q, 3.6 - 2.6 * q, 54 - 4 * q, { lia: .8, net: .2 }); },
            ra: t => { rt(3.4, { y: 2.4, a: -PH - .9 + 1.6 * sin(t * 6), st: "nghi" }); ran(-1.0, -1.0, PH - .5, "ep"); if (qua(.1)) { tieng("trong", .7, 1.1); ke("epduoc", { x: -1, y: -1 }); } may("k1b", [-3.6, -4.6, .45], [1.2, .6, 1.2], 58, { lia: .2, net: .2 }); },
            hong: () => rt(2.0, { y: .6, st: "gam" }) }),
          // 2. rear up at the market edge so it sees you, wait for its charge then slip out
          nh({ x: -18,
            cho: (u, q) => { rt(lerp(3, -6.6, q), { st: "luon", loai: "lao", k: max(u, q), fired: q > .2, a: -PH, di: 3 }); ran(lerp(-1, -12.4, ease(u)), 0, u < 1 ? -PH : PH, "di", 14 * (1 - u)); if (u > .9) S.A.lo = .9; if (qua(.3)) { ke("bao", { loai: "lao" }); keu(); } if (u < .8) may("k2", [S.m.x + 4.6, -3.4, 1.6], [S.m.x - 2, 0, .8], 60, { lia: .2 }); else may("k2b", [-16.6, -1.8 + .5 * q, .8], [-7, 0, 1.6], 54 - 6 * q, { lia: .5, net: .1, nghieng: .07 * q }); },
            ra: t => { const x = lerp(-6.6, -16.6, vaoN(t / 1.0)), r = doan(t, 1.0, 1.3); rt(x, { st: t < 1.0 ? "luon" : "loang", loai: "lao", k: 1, fired: true, roi: .55 * r, cuiDau: .3 * r, di: 3 }); const w = out(t / .5); ran(-12.4 + .8 * w, 2.7 * w, PH - .7 * w, "di", 8 * (1 - w)); if (qua(0)) { tieng("ne", 1, 1); ke("ra", { loai: "lao" }); } if (S.s.don === 2) { ke("tuong"); tieng("songda", 1, 1.1); no(-18.2, .6); no(-18.0, -1.4); giay(-17, 0, 2, 60, 2); CAM.sh = 1.2; } may("k2c", [-10.4, -5.6, 2.4], [-15.2, .4, 1.2], 58, { lia: .25, nghieng: -.05 * r }); },
            hong: () => rt(-11, { st: "luon", loai: "lao", k: 1, fired: true }) }),
          // 3. snap the binding strings: the slat rings spring apart
          nh({ x: -18,
            cho: (u, q) => { rt(-16.6, { st: "loang", roi: .55, cuiDau: .25 }); ran(lerp(-11.6, -13.4, u), 2.7 - 2.7 * ease(u), -PH, q > 0 ? "ne" : "di", 6 * (1 - u)); khi(S.m.x, S.m.y, 0, 1.3, mauKhi(), .4 + .5 * q); chuanBi(); may("k3", [-10.8 - q, -2.6, .6], [-16.2, 0, 1.4], 56 - 6 * q, { lia: .4, net: .12, nghieng: -.06 * q }); },
            ra: t => { if (t < .35) { const w = vaoN(t / .35); rt(-16.6, { st: "loang", roi: .55 }); tap(lerp(-13.4, -15.2, w), -.2, -PH, w, 0, .9 * w); vet(0, S.m.x, S.m.y, S.m.z + .3, .9, mauKhi()); vach(1, 1); may("k3b", [-12.4, -3.4, 1.0], [-16.4, 0, 1.6], 70, { net: 0 }); return; }
              const v = out((t - .35) / 1.0); if (S.s.don === 2) { chot(-15.8, -.6, 1.8, 1.4); slash(-15.8, -1.2, 1.8, 2.6, .5, C.kem); slash(-15.8, -1.2, 1.6, 2.6, -.8, C.ngoc, -1); tieng("cao2", 1, 1.6); giay(-16.6, 0, 2.2, 60, 1.6); } rt(-16.6, { st: "loang", roi: .55 + .45 * ease(v), nam: .7 * ease(v) }); tap(-15.2 + 2.2 * v, -.2, -PH, 1 - v, 0, .9 * (1 - v)); may("k3c", [-11.8 + v, -5.8, 2.2], [-16.2, 0, 1.0], 54, { lia: .25 }); },
            hong: () => rt(-16.6, { st: "gam" }) }),
          // 4. the bamboo snake rolls over laughing; Tỵ ties up the broken slat, then the two dance together mid-market
          nh({ x: -8,
            cho: (u, q) => { rt(2.4, { st: "loang", roi: 1, nam: .6, cuiDau: .2 }); ran(lerp(-3.4, -1.0, ease(u)), 0, PH, "di", 6 * (1 - u)); glow(1.8, -.4, 1.0, .6 + 1.6 * q, C.kim, .7); may("k4", [-2.8 + q, -5.0 + q, 1.6], [1.6, 0, 1.1], 50 - 6 * q, { lia: .7, net: .35 }); },
            ra: t => {
              if (t < 2.8) { const g = t * 3.6 - PH, r = 2.6 - .5 * ease(t / 2), k = ease(doan(t, .6, 2.4)); rt(2.4, { st: t < 2.3 ? "loang" : "yen", roi: 1 - k, nam: .6 * (1 - k) }); ran(2.4 + r * sin(g), -r * cos(g), g + PH, "di", 9); if (random() < .7) hat(2.4 + 1.5 * sin(g - .5), -1.5 * cos(g - .5), 1.2 + rnd(.6), 0, 0, .5, C.kim, .2, .8, 0, 0); if (qua(.8) || qua(1.8)) { tieng("hien", .7, 1.3); quad(3, 2.4, -.5, 1.6, .4, 3.4, .5, C.kim, .8); } xoayM("k4b", [2.2, 0, 1.2], -.7 + .3 * t, 6.6 - .5 * t, 2.8, 52, { lia: .7, net: .2 }); return; }
              if (t < 5.2) { rt(2.4, { st: "yen", cuiDau: -.1 + .12 * sin(t * 9), a: -PH - .2 }); ran(-.8, -1.2, PH - .5, "di"); if (random() < .1) giay(2.4, -.8, 3, 1, .4); if (qua(3.0)) keu(.7); may("k4c", [-2.6 + .2 * (t - 2.8), -4.6, 1.3], [1.2, -.4, 1.4], 46, { lia: .8, net: .45 }); return; }
              const v = t - 5.2, g = v * 2.2, k = ease(v / 1.0); rt(lerp(2.4, 2.2 * cos(g), k), { y: 2.2 * sin(g) * k, a: -PH + 1.1 * sin(v * 4) * k, st: "yen", spd: 5 * k, di: 2.5 }); ran(lerp(-.8, -2.2 * cos(g), k), lerp(-1.2, -2.2 * sin(g), k), ang(sin(g), -cos(g)), "di", 8 * k); if (random() < .5) giay(0, 0, 5, 1, 5); for (const x of [6.0, 6.5, 7.0, 7.8]) if (qua(x)) tieng("trong", .7, x > 7.5 ? .9 : 1.25); if (qua(7.8)) { no(-6, 4); no(6, 4); noSen(0, 0, 1.4, .5); } xoayM("k4d", [0, 0, 1.1], -.6 + .2 * v, 7.6 + .6 * v, 3.0 + .5 * v, 52, { lia: 1.1, net: .12 }); },
            hong: () => rt(2.4, { st: "loang", roi: 1 }) }),
        ],
      };
    },
  });

  /* ============================================================ Ogre Python
     identical snap → throw charms back → tail whip → temple tiles fall and try shedding → drag in and squeeze. Takedown: shed in time so it bites the shell, it copies the shedding and gets its head stuck, coil and squeeze, then it crawls out the temple door to sunbathe. */
  R.them("chantinh", {
    kt: { R: 1.7, H: 2.3, Z: 0, X: 3.2, M: 3.3, xa: 7.0, khi: 3.2, nz: 2.2, dan: "bua2" },
    hoi: [
      { id: "chantinh_mo", pha: 1, mau: .17, nhip: [NE_("LỘT KỊP!", 1.6), J("TÁP SAU LƯNG!", .6, .9, 2.3, [...mua(.35, 5, .14), [1.2, 4, 2]], { cham: [[1.2, 1.35, .35]], hut: .3 })] },
      { id: "chantinh_quat", pha: 1, mau: .17, nhip: [NE_("ÉP MÌNH!", 1.7), J("TÁP NGƯỢC!", .15, .85, 1.5, [[.25, 4, 2]], { cham: [[0, .2, .5]], hut: .2 }), K("BÙA NỔ!", .5, .95, 2.3, [[.9, 4, 2]], { hut: .2 })] },
      { id: "chantinh_bua", pha: 2, mau: .17, nhip: [TAP("ĐỚP BÙA!", 1.5), TAP("ĐỚP TIẾP!", .1), TAP("ĐỚP NỮA!", .1), K("TRẢ CHO NÓ!", .4, .95, 2.3, [[.55, 5, 2]], { hut: .2 })] },
      { id: "chantinh_ngoi", pha: 2, mau: .17, nhip: [NE_("LUỒN NGÓI!", 1.8), NE_("LUỒN TIẾP!", .2, .85), J("TÁP NÓ ĐANG KẸT!", .9, 1.0, 2.0, [...mua(.3, 5, .12), [1.1, 4, 2]], { hut: .2 })] },
      { id: "chantinh_siet", pha: 3, mau: .19, nhip: [GIU(1.8), K("TUỘT KHỎI DA!", .4, .9, 2.0, [[.9, 3, 1]], { hut: .2 }), J("TÁP HẾT SỨC!", .5, .95, 2.4, [[.45, 7, 2]], { cham: [[0, .32, .5]], hut: .2 })] },
    ],
    ket: [CK("L", "LỘT KỊP!", 2.4, 1.0, 1.8, [], { cham: [[.1, .5, .5]] }), CK("J", "BỎ THÊM LỚP NỮA!", .7, 1.0, 2.2, [[.5, 1, 1]]), DON("J", "SIẾT CHẶT!", .8, 1.2, [[.15, 2, 2]]), CK("K", "TÁP DỨT ĐIỂM!", .9, 1.1, 9.6, [[.35, 3, 2], [2.0, 1, 1]], { cham: [[0, .3, .5]] })],
    en: { "LỘT KỊP!": "SHED IN TIME!", "TÁP SAU LƯNG!": "STRIKE FROM BEHIND!", "ÉP MÌNH!": "FLATTEN!", "TÁP NGƯỢC!": "STRIKE UPWARD!", "BÙA NỔ!": "BURSTING CHARMS!", "ĐỚP BÙA!": "SNAP THE CHARM!", "ĐỚP TIẾP!": "SNAP ANOTHER!", "ĐỚP NỮA!": "AND ANOTHER!", "TRẢ CHO NÓ!": "SEND THEM BACK!", "LUỒN NGÓI!": "WEAVE THE TILES!", "LUỒN TIẾP!": "KEEP WEAVING!", "TÁP NÓ ĐANG KẸT!": "STRIKE WHILE IT'S STUCK!", "TUỘT KHỎI DA!": "SLIP OUT OF YOUR SKIN!", "TÁP HẾT SỨC!": "STRIKE WITH EVERYTHING!", "BỎ THÊM LỚP NỮA!": "DROP ANOTHER SKIN!", "SIẾT CHẶT!": "SQUEEZE TIGHT!", "TÁP DỨT ĐIỂM!": "FINISHING STRIKE!" },

    canh: S => {
      const { bo, ke, keu, dan, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, vong, qua, chuanBi, bongMa, chot,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const { ran, tap, nh, ao, da, phun } = nghe(S);
      const ct = (x, o = {}) => { bo(x, { ...o, b: { lot: o.lot, nam: o.nam || 0 } }); ao(); };
      const RONG = [.93, .9, .72], bui = (x, y, z, n = 10) => { for (let i = 0; i < n; i++) hat(x + rnd(1), y + rnd(1), z + rnd(.4), rnd(3), rnd(3), 1 + 2 * random(), [.62, .54, .4], .5, .8, -5); };
      const ngoi = (x, y, w, i = 0) => S.A.h.push({ k: "tron", src: "ngoi", id: 80 + i, x, y, r: 1.6, t: w, T: 1, no: false });
      const vo = (x, y) => { burst(x, y, .4, 22, C.sanho, { v: 7, s: .28, l: .7, g: -12 }); bui(x, y, .4, 8); CAM.sh = max(CAM.sh, .45); tieng("dap", .9, .8 + rnd(.1)); };
      const buaQ = (i, c) => nh({ x: -7,
        cho: (u, q) => { ct(5.0, { st: "nembua", loai: "dan", k: max(u, q) }); if (qua(.2)) { ke("bao", { loai: "dan" }); if (!i) ke("nhai"); } const w = q * q, y0 = [1.6, -1.8, 0][i]; dan(lerp(3.2, -2.8, w), y0 * sin(PI * w), lerp(3.2, .9, w), -PH, false, 1.2); beam(lerp(3.2, -2.8, w), y0 * sin(PI * w), lerp(3.2, .9, w), 3.4, 0, 3.2, .01, C.tim); ran(-3.8, 0, PH, "ne"); may("a" + i, c[0], c[1], 56, { lia: .25, net: .08, nghieng: c[2] }); },
        ra: t => { ct(5.0, { st: "nembua", loai: "dan", k: 1, fired: true }); tap(-3.8 + .9 * sin(PI * clamp(t / .6)), 0, PH, t / .3, i % 2, .2); if (qua(0)) ke("ra", { loai: "dan" }); if (S.s.don === 1) { cu(-2.6, 0, 1.1, C.tim, 1.2); burst(-2.6, 0, 1.1, 24, C.kim, { v: 7, s: .2, l: .6 }); tieng("chop", .8, 1 + .2 * i); } may("b" + i, [-5.8, [-3.0, 3.0, -3.6][i], [.7, 1.8, .45][i]], [-1.8, 0, 1.2], 60, { lia: .1, net: .12 }); },
        hong: () => ct(5.0, { st: "nembua", loai: "dan", k: 1, fired: true }) });

      return {
        ra: w => { const u = ease(w / 1.8); ct(5.0, { st: w > 1.8 ? "gam" : "nghi", nam: 1 - ease((w - .6) / 1.0), y: 4 * (1 - u) }); if (w < 1.6 && random() < .5) bui(5 + rnd(1), 4 * (1 - u), .2, 1); if (qua(2.4)) tieng("truot", 1, .45); if (qua(3.6)) { keu(.6); tieng("songda", .5, .6); CAM.sh = .7; } },

        hoi: {
          chantinh_mo: [
            // it rears up in the exact same pose as the snake and snaps: shed just as the jaws close
            nh({ x: -8,
              cho: (u, q) => { ct(lerp(5.6, -1.2, q ** 1.8), { st: "mo", loai: "lao", k: max(u, q), fired: q > .7 }); if (qua(.3)) { ke("bao", { loai: "lao" }); ke("nhai"); } ran(-3.8, 0, PH, q > 0 ? "ne" : "di"); if (S.s.dan && u < .7) may("a0", [-3.4, -3.6, .6], [-3.0, 0, .6], 48, { net: .35 }); else may("a", [-7.2 + .8 * q, -1.2, .7], [3.0, 0, 2.2 - .8 * q], 56, { lia: .4, net: .1, nghieng: -.05 * q }); },
              ra: t => { const v = out(t / .6); ct(-1.2 - 1.6 * out(t * 3), { st: "mo", loai: "lao", k: 1, fired: true }); da(-3.8, 0, PH); ran(-3.8 - 1.0 * v, -2.8 * v, PH + .3 * v, "di", 12 * (1 - v)); if (qua(0)) { ke("ra", { loai: "lao" }); ke("canmoi", { x: -3.8, y: 0 }); tieng("ne", 1, .9); tieng("trungnang", .6, .8); bui(-3.8, 0, .6, 20); } xoayM("b", [-3.2, -.6, 1.2], -.3 + .5 * ease(t / 1.2), 5.8, 1.6, 56, { lia: .12, net: .1 }); },
              hong: () => ct(-2.6, { st: "mo", loai: "lao", k: 1, fired: true }) }),
            // it's still chewing the shell: circle behind and snap along its spine
            nh({ x: -8,
              cho: (u, q) => { ct(0, { st: "loang", cuiDau: .5 }); da(-2.0, 0, PH); const g = -PH * .2 - (1 - ease(u)) * 2.4; ran(4.4 * cos(g) * .9, 3.2 * sin(g), -PH, "di", 12 * (1 - u)); khi(S.m.x, S.m.y, 0, 1.3, mauKhi(), .4 + .4 * q); chuanBi(); may("c", [7.6 - .6 * q, -3.2, 1.4], [0, 0, 1.8], 56 - 4 * q, { lia: .5, net: .1, nghieng: .05 * q }); },
              ra: t => { if (t < 1.15) { const i = floor(t / .19); ct(rnd(.05), { st: "loang", cuiDau: .2 }); tap(3.0 - 1.1 * sin(PI * ((t % .19) / .19)), (i % 2 ? 1 : -1) * .7, -PH + (i % 2 ? -.4 : .4), (t % .19) / .19, i % 2, .2 + .3 * i); if (S.s.don === 0) { cu(1.2, -.5, 1.0 + .35 * i, C.kem, .75); slash(1.2, -.8, 1.0 + .35 * i, 1.3, i % 2 ? -.8 : .8, C.ngoc, i % 2 ? -1 : 1); } may("d", [6.4, -3.4 + 1.2 * t, .9 + t], [.6, 0, 1.8], 58, { lia: .15, net: .12 }); return; }
                const v = out((t - 1.2) / .9); if (S.s.don === 2) chot(1.0, -.6, 2.6, 1.1); ct(-3.0 * v, { st: "choang", z: 1.0 * sin(PI * v), lat: -.5 * sin(PI * v) }); ran(3.0 + 1.4 * v, -1.6 * v, -PH, "di", 6 * (1 - v)); may("e", [2.4, -7.4, 1.6], [-.6 - v, 0, 1.8], 56, { lia: .25 }); },
              hong: () => ct(0, { st: "gam", a: PH }) })],

          chantinh_quat: [
            // the python's tail sweeps half the yard at back height
            nh({ x: -8,
              cho: (u, q) => { ct(3.0, { st: "quatd", loai: "quat", k: max(u, q), s: 1 }); if (qua(.2)) ke("bao", { loai: "quat" }); const g = lerp(3.9, .35, q ** 1.3); for (let i = 1; i < 9; i++) { const r = i * .85; glow(-2.2 + r * sin(g), r * cos(g) - .2, .75, .9 - .05 * i, [.56, .52, .26], .9); } ran(-2.6, 0, PH); may("a", [-7.0, -4.6 + q, 1.9 - 1.2 * q], [-1.0, 0, 1.0], 60, { lia: .35, net: .06, nghieng: .08 * q }); },
              ra: t => { ct(3.0, { st: "quatd", loai: "quat", k: 1, fired: true, s: 1 }); ran(-2.6 + .6 * out(t), 0, PH, t < .9 ? "ep" : "di"); const g = .35 - t * 7; if (t < .5) for (let i = 1; i < 9; i++) { const r = i * .85; glow(-2.2 + r * sin(g), r * cos(g) - .2, .9, .9 - .05 * i, [.56, .52, .26], .9); } if (qua(0)) { ke("ra", { loai: "quat" }); ke("epduoc", { x: -2.6, y: 0 }); tieng("quet", 1, .5); slash(-2.4, -.6, .9, 3.4, .06, C.kem); bui(-2.4, 0, .3, 24); } may("b", [-4.6 - t, -2.8, .4], [-1.6, 0, .9], 66, { lia: .12, nghieng: -.08 * (1 - clamp(t)) }); },
              hong: () => ct(3.0, { st: "quatd", loai: "quat", k: 1, fired: true }) }),
            nh({ x: -8,
              cho: (u, q) => { ct(3.0, { st: "quatd", loai: "quat", k: 1, fired: true }); ran(-2.0, 0, PH, "ep"); khi(-2, 0, 0, 1.2, mauKhi(), .4 + .5 * q); may("c", [-3.6, -2.4 + .4 * q, .4], [.8, 0, 1.8], 64 - 8 * q, { lia: .15, net: .12 }); },
              ra: t => { const w = vaoN(t / .25), v = out((t - .25) / .8); ct(3.0 + 1.4 * v, { st: t < .25 ? "nghi" : "loang", cuiDau: -.6 * sin(PI * clamp(v * 1.5)), lat: -.3 * sin(PI * v) }); tap(-2.0 + 3.4 * w - 1.6 * v, -.3, PH, .2 + .8 * w, 0, 2.6 * w * (1 - out((t - .5) / .7))); if (S.s.don === 2) { cuNang(1.9, -.7, 2.8, C.kim, 1.1); slash(1.9, -1.2, 2.8, 2.2, PH, C.kem); tieng("choang", .9, 1.2); } vet(0, S.m.x, S.m.y, S.m.z + .3, .8, mauKhi()); may("d", [-3.6, -4.6, .9], [2.0, 0, 2.3], 58, { lia: .2, nghieng: .07 * (1 - v) }); },
              hong: () => ct(3.0, { st: "gam" }) }),
            // scatter charms around the coil and set them all off at once
            nh({ x: -8,
              cho: (u, q) => { ct(3.6, { st: "met" }); const g = lerp(-PH, -PH + TAU * .8, u * .6 + .4 * q); ran(3.6 + 3.4 * sin(g), -3.4 * cos(g), g + PH, q > .5 ? "ban" : "di", 9 * (1 - q)); const n = floor(min(10, 11 * (u * .6 + .4 * q))); for (let i = 0; i < n; i++) { const a = -PH + i * TAU / 10; phun("bua", 3.6 + 2.5 * sin(a), -2.5 * cos(a), .7 + .12 * sin(S.t * 6 + i), -sin(a), cos(a), i); } chuanBi(); may("e", [-1.4 + q, -6.8 + q, 6.4 - 1.4 * q], [3.4, 0, 1.0], 56, { lia: .45, net: .08 }); },
              ra: t => { const g = -PH + TAU * .8 + .5 * out(t * 2); ran(3.6 + 3.4 * sin(g), -3.4 * cos(g), g + PH, t < .6 ? "ban" : "di"); if (t < .9) { const r = 2.5 * (1 - .75 * ease(doan(t, .5, .9))); for (let i = 0; i < 10; i++) { const a = -PH + i * TAU / 10 + 2 * ease(doan(t, .3, .9)); phun("bua", 3.6 + r * sin(a), -r * cos(a), .7 + 1.4 * doan(t, .3, .9), -sin(a), cos(a), i); } ct(3.6, { st: "met" }); may("f", [-1.0, -5.6, 4.2], [3.6, 0, 1.4], 54, { lia: .2 }); return; }
                const v = out((t - .9) / .9); if (S.s.don === 2) { cuNang(3.6, -.6, 2.0, C.kim, 1.4); vong(3.6, 0, 1, 9, 1.6, .7, C.kim); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; burst(3.6 + 2 * sin(a), -2 * cos(a), 1.4, 8, C.tim, { v: 8, s: .24, l: .7 }); } tieng("denno", 1, .9); chop(.5); } ct(3.6 + 1.6 * v, { st: "choang", z: 1.4 * sin(PI * v), lat: -.6 * sin(PI * v), vat: .4 * sin(PI * v) }); may("g", [-4.6, -6.6, 1.2], [4.2 + v, 0, 2.0], 58, { lia: .2 }); },
              hong: () => ct(3.6, { st: "gam" }) })],

          chantinh_bua: [buaQ(0, [[-7.0, -3.0, 1.0], [1.0, 0, 1.8], .05]), buaQ(1, [[-6.4, 3.6, 2.6], [.6, 0, 1.6], -.06]), buaQ(2, [[-8.2, -.8, .5], [2.0, 0, 2.2], .03]),
            // gather the fallen charms off the ground and throw back a volley
            nh({ x: -7,
              cho: (u, q) => { ct(4.6, { st: "met", cuiDau: .2 }); ran(-3.8, 0, PH, "ban"); for (let i = 0; i < 12; i++) { const a = i * 2.4 + S.t * (1 + 3 * q), r = lerp(4.0, .9, q), z = lerp(.1, 1.6 + sin(i) * .8, ease(u * .5 + q * .5)); phun("bua", -3.2 + cos(a) * r, sin(a) * r, z, cos(a), sin(a), i); } glow(-3.2, 0, 1.6, .6 + 2.4 * q, C.tim, .8); chuanBi(); xoayM("c", [-3.2, 0, 1.4], -.3 - .9 * q, 5.6, 2.2 - .8 * q, 54, { lia: .4, net: .12 }); },
              ra: t => { ran(-3.8 - .6 * sin(PI * clamp(t / .4)), 0, PH, t < .8 ? "ban" : "di"); for (let i = 0; i < 12; i++) { const w = t * 2.4 - i * .045; if (w > 0 && w < 1) phun("bua", lerp(-3.2, 3.2, w), sin(i * 2.4) * (1 - w) * 2.4, 1.4 + cos(i * 2.4) * (1 - w) + 1.2 * w, 1, 0, i); } if (qua(.08)) tieng("ban", 1, .8); const v = out((t - .55) / 1.1); if (S.s.don === 2) { cuNang(3.0, -.6, 2.7, C.tim, 1.3); burst(3.2, 0, 2.8, 50, C.kim, { v: 11, s: .26, l: .9 }); } ct(4.6 + 1.8 * v, { st: t < .55 ? "met" : "choang", z: 1.0 * sin(PI * v), lat: -.6 * sin(PI * v) }); may("d", [-5.4, -5.2, 1.4], [3.0 + v, 0, 2.4], 58, { lia: .3 }); },
              hong: () => ct(4.6, { st: "nembua", loai: "dan", k: 1, fired: true }) })],

          chantinh_ngoi: [
            // it slams its head into the temple roof, tiles come down
            nh({ x: -9,
              cho: (u, q) => { ct(5.4, { st: "ngoi", loai: "mua", k: u }); if (qua(.2)) { ke("bao", { loai: "mua" }); CAM.sh = .8; bui(5.4, 0, 4, 30); tieng("songda", .7, .6); } for (let i = 0; i < 3; i++) ngoi(-5 + 2.4 * i, i % 2 ? -1.1 : 1.1, .1 + (.86 - .1 * i) * q, i); ran(-5.6, 0, PH); may("a", [-8.0, -5.8 + q, .5], [-1.6, 0, 3.2 - 2 * q], 66, { lia: .35, net: .04, nghieng: -.07 }); },
              ra: t => { ct(5.4, { st: "ngoi", loai: "mua", k: 1, fired: true }); const w = clamp(t / 1.0); ran(-5.6 + 5.8 * w, 1.4 * sin(w * PI * 2.5), PH + .7 * cos(w * PI * 2.5), "di", 13); for (let i = 0; i < 3; i++) if (qua(.04 + .26 * i)) vo(-5 + 2.4 * i, i % 2 ? -1.1 : 1.1); vet(0, S.m.x, S.m.y, .5, .4, mauKhi()); may("b", [S.m.x - 3.4, -3.6, .8], [S.m.x + 2.0, 0, 1.0], 68, { lia: .12, nghieng: .07 * sin(t * 7) }); },
              hong: () => ct(5.4, { st: "ngoi", loai: "mua", k: 1, fired: true }) }),
            nh({ x: -9,
              cho: (u, q) => { ct(5.4, { st: "ngoi", loai: "mua", k: 1 }); for (let i = 0; i < 4; i++) ngoi(.2 + 1.9 * i * (i % 2 ? .4 : 1) - 1.4, -2.4 + 1.5 * i, .1 + .85 * q, i + 3); ran(-.2, -.4, PH); may("c", [-1.0, -2.0 - q, 7.6], [.8, .2, .2], 60, { lia: .25, net: .05, nghieng: .09 }); },
              ra: t => { ct(5.4, { st: "nghi" }); const w = out(t / .7); ran(-.2 + 2.6 * w, -.4 - 2.6 * sin(PI * w) + .4 * w, PH + .8 * sin(PI * w), "di", 12); for (let i = 0; i < 4; i++) if (qua(.03 + .09 * i)) vo(.2 + 1.9 * i * (i % 2 ? .4 : 1) - 1.4, -2.4 + 1.5 * i); vet(0, S.m.x, S.m.y, .5, .4, mauKhi()); may("d", [-3.6, -5.0, 2.4], [1.4, -.6, .7], 58, { lia: .15 }); },
              hong: () => ct(5.4, { st: "ngoi", loai: "mua", k: 1, fired: true }) }),
            // it copies the shedding without ever learning how: head stuck, shaking wildly
            nh({ x: -9,
              cho: (u, q) => { ct(4.0, { st: "lotthu", k: ease(u), lot: ease(u * 1.3) }); if (qua(.2)) ke("bao", { loai: "lot" }); if (qua(.75)) { ke("ketdau"); keu(); } ran(lerp(-.5, -1.2, u), -2.2 + .8 * q, PH + .4, "di"); if (random() < .3) hat(3 + rnd(1.2), rnd(1.2), 3.4 + rnd(.6), rnd(2), rnd(2), -1, RONG, .22, .7, -4); chuanBi(); may("e", [-2.0 + q, -5.4 + q, 1.4], [3.4, 0, 2.8], 52 - 4 * q, { lia: .4, net: .2 }); },
              ra: t => { if (t < 1.05) { const w = t / 1.05, g = -PH - .6 + 2.2 * w; ct(4.0 + rnd(.05), { st: "loang", lot: 1 }); tap(4.0 + 3.0 * sin(g), -3.0 * cos(g), g + PH, (t % .21) / .21, floor(t / .21) % 2, .3 + 1.6 * w); if (S.s.don === 0) { cu(4.0 + 1.3 * sin(g), -1.3 * cos(g), 1.2 + 1.6 * w, C.kem, .75); burst(4, -.6, 3.2, 8, RONG, { v: 5, s: .22, l: .5 }); } may("f", [-.6, -6.4, 2.6], [4.0, 0, 2.2], 56, { lia: .15, net: .1 }); return; }
                const v = out((t - 1.1) / .8); if (S.s.don === 2) { chot(3.0, -.8, 3.0, 1.2); burst(3.4, 0, 3.4, 30, RONG, { v: 9, s: .3, l: .8, g: -6 }); } ct(4.0 + 1.6 * v, { st: "choang", lot: 1 - .7 * v, z: 1.0 * sin(PI * v), lat: -.6 * sin(PI * v) }); ran(5.2 - 5 * v, -2.0, PH, "di", 7 * (1 - v)); may("g", [-2.6, -7.0, 1.2], [4.4 + v, 0, 2.2], 54, { lia: .25 }); },
              hong: () => ct(4.0, { st: "gam" }) })],

          chantinh_siet: [
            // it sucks the whole yard toward itself to squeeze: press your belly to the stone
            nh({ x: -8,
              cho: (u, q) => { ct(4.4, { st: "siet", loai: "gio", k: u, fired: u > .5 }); if (qua(.2)) { ke("bao", { loai: "gio" }); tieng("ne", 1, .4); } for (let i = 0; i < 4; i++) if (u > .3) hat(-6 - rnd(3), rnd(3), .2 + rnd(.2), 16 * (.6 + .4 * q), 0, .3, i % 2 ? C.kem : [.62, .54, .4], .2, .5, 0, .1); const x = lerp(-4.2, -1.0, ease(doan(u, .4, 1))) - .9 * q; ran(x + (S.s.k && S.s.k.held ? rnd(.05) : 0), 0, PH, q > 0 ? "ep" : "di"); if (!S.s.dan) khi(x, 0, 0, 1.2 + q, mauKhi(), .4 + .6 * q); if (S.s.dan && u < .5) canMat(u * 2); else xoayM("a", [.8, 0, 1.6], -1.3 + .4 * q, 8.6 - 2.0 * q, 2.2 - 1.5 * q, 58 + 4 * q, { lia: .5, net: .05, nghieng: .08 * q }); },
              ra: t => { const v = out(t / .5); ct(4.4, { st: "siet", loai: "gio", k: 1, fired: true }); ran(-1.9 - 2.4 * v, -1.2 * v, PH, "di", 12 * (1 - v)); if (qua(0)) { ke("ra", { loai: "gio" }); tieng("truot", 1, .8); } vet(0, S.m.x, S.m.y, .5, .5, mauKhi()); may("b", [-7.4, -4.2, .9], [.4, 0, 1.6], 60, { lia: .2 }); },
              hong: () => ct(1.0, { st: "siet", loai: "gio", k: 1, fired: true }) }),
            // leave the skin inside the coil: it squeezes an empty shell
            nh({ x: -9,
              cho: (u, q) => { ct(1.6, { st: "siet", loai: "gio", k: 1, fired: true }); ran(-1.6, 0, PH, q > 0 ? "lotmoi" : "ep"); chuanBi(); may("c", [-4.4 + .4 * q, -3.6, 1.6], [.2, 0, 1.2], 50 - 4 * q, { lia: .35, net: .2 }); },
              ra: t => { const v = out(t / .6), w = ease(doan(t, .4, 1.0)); ct(1.6 - 2.2 * w, { st: "loang", cuiDau: .5 * w + .1 * sin(t * 20) * w }); da(-1.6, 0, PH); ran(-1.6 - 2.6 * v, -3.0 * v, PH + .5, "di", 10 * (1 - v)); if (qua(.02)) { tieng("cao2", .8, .6); burst(-1.6, 0, .8, 20, RONG, { v: 5, s: .2, l: .6 }); } if (S.s.don === 1) { ke("canmoi", { x: -1.6, y: 0 }); tieng("dap", 1, .6); CAM.sh = .8; } may("d", [-6.0, -5.6, 3.4], [-.8, -.6, .9], 56, { lia: .25 }); },
              hong: () => ct(-.4, { st: "siet", loai: "gio", k: 1, fired: true }) }),
            nh({ x: -9,
              cho: (u, q) => { ct(-.6, { st: "loang", cuiDau: .6 }); da(-1.6, 0, PH); ran(lerp(-5.6, -6.4, u), -2.0 + 1.4 * ease(u), PH, "ne"); khi(S.m.x, S.m.y, 0, 1.6 + q, mauKhi(), .5 + .5 * q); chuanBi(); may("e", [-10.0 + 1.2 * q, -2.2, .5], [0, 0, 1.8], 56 - 6 * q, { lia: .4, net: .12, nghieng: -.07 * q }); },
              ra: t => { if (t < .45) { const w = vaoN(t / .45); ct(-.6, { st: "loang" }); tap(lerp(-6.4, -1.9, w), lerp(-.6, -.3, w), PH, .2 + .8 * w, 0, 2.4 * w); vet(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.1, mauKhi()); vach(1, 1); may("f", [-7.0, -3.4, 1.2], [0, 0, 2.2], 72, { net: 0, nghieng: .09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.don === 2) { chot(-1.2, -.7, 2.6, 1.6, C.kim); slash(-1.2, -1.2, 2.6, 3.2, -.5, C.kem); } ct(-.6 + 5.0 * v, { st: "choang", z: 1.8 * sin(PI * v), lat: -1.0 * sin(PI * v), vat: .6 * sin(PI * v) }); tap(-1.9 - 2.6 * v, -.3, PH, (1 - v), 0, 2.4 * (1 - out((t - .45) / .6))); if (qua(1.6)) { bui(4.4, 0, .4, 30); CAM.sh = .9; tieng("songda", .9, .8); } may("g", [-5.2, -7.0, 1.2], [1.8 + 1.6 * v, 0, 1.8], 58, { lia: .25 }); },
              hong: () => ct(-.6, { st: "gam" }) })],
        },

        ket: [
          // 1. "It's just us two sisters" — then it opens its mouth to snap. Shed, let it hold the shell
          nh({ x: -8,
            cho: (u, q) => { ct(lerp(4.6, -.4, q ** 1.6), { st: q > .05 ? "mo" : "yen", loai: "lao", k: q, fired: q > .7, cuiDau: q > .05 ? 0 : .2 }); if (S.s.dan && qua(1.5)) { keu(.6); tieng("truot", .8, .5); } ran(-3.0, 0, PH, q > 0 ? "ne" : "di"); if (S.s.dan && u < .65) may("k0", [-.4 - 1.2 * u, -4.4, 2.2], [3.6, 0, 3.0], 46, { net: .3 }); else may("k1", [-5.8 + .6 * q, -2.6 + .8 * q, .6], [1.2, 0, 2.0 - .6 * q], 54 - 4 * q, { lia: .7, net: .12, nghieng: -.06 * q }); },
            ra: t => { const v = out(t / .7); ct(-.4 - 1.8 * out(t * 3), { st: t < 1 ? "mo" : "loang", loai: "lao", k: 1, fired: true, cuiDau: .4 * doan(t, .4, .8) }); da(-3.0, 0, PH); ran(-3.0 - .6 * v, -3.2 * v, PH + .4 * v, "di", 12 * (1 - v)); if (qua(0)) { ke("ra", { loai: "lao" }); ke("canmoi", { x: -3, y: 0 }); tieng("ne", 1, .8); bui(-3, 0, .6, 24); } xoayM("k1b", [-2.2, -1.0, 1.0], .1 + .5 * ease(t / 1.6), 6.6, 2.0, 54, { lia: .12, net: .1 }); },
            hong: () => ct(-1.6, { st: "mo", loai: "lao", k: 1, fired: true }) }),
          // 2. shed another layer right before its eyes; in a huff it copies, and jams its head
          nh({ x: -8,
            cho: (u, q) => { ct(1.4, { st: "gam" }); ran(-3.0, -.4 * u, PH, q > 0 ? "lotmoi" : "di"); khi(S.m.x, S.m.y, 0, 1 + q, mauKhi(), .3 + .6 * q); chuanBi(); may("k2", [-6.2 + q, -3.0 + .4 * q, 1.2], [.6, 0, 1.9], 52 - 4 * q, { lia: .5, net: .2 }); },
            ra: t => { const v = out(t / .5); ran(-3.0 - 1.4 * v, -1.6 * v, PH + .2, "di", 8 * (1 - v)); if (t < .9) { ct(1.4, { st: "gam" }); da(-3.0, -.4, PH); may("k2b", [-6.6, -4.4, 1.6], [-.8, -.4, 1.4], 56, { lia: .2 }); if (qua(.05)) burst(-3, 0, .8, 20, RONG, { v: 5, s: .2, l: .6 }); return; }
              const k = ease(doan(t, .9, 1.5)); ct(1.4 + rnd(.06) * k, { st: "loang", lot: k, cuiDau: .2 * sin(t * 13) }); if (qua(.92)) ke("lotthu"); if (qua(1.45)) { ke("ketdau"); keu(); tieng("dap", 1, .6); } if (random() < .5) hat(.6 + rnd(1), rnd(1), 3.2 + rnd(.6), rnd(2), rnd(2), -1, RONG, .24, .7, -4); may("k2c", [-3.0 + .4 * (t - .9), -4.6, 2.0], [1.2, 0, 2.7], 50, { lia: .2, net: .2 }); },
            hong: () => ct(1.4, { st: "gam" }) }),
          // 3. mash the button: slither around it, each lap tightening one more notch
          () => { const s = S.s, p = s.dan ? .15 : s.cho ? s.k.pos : s.hong ? 0 : 1; if (s.hong) { truot(() => ct(1.4, { st: "gam" }), -8); return; }
            const n = s.cho ? (s.k.taps0 || 0) : 12, g = s.dan ? -PH * (2 - ease(s.t / .8)) : -PH + S.t * (6 + 7 * p), r = s.dan ? 3.4 : 3.1 - 1.3 * p, z = s.dan ? 0 : 1.4 * p + .3 * sin(g * .5) * p;
            ct(1.4 + rnd(.02 + .07 * p), { st: "loang", lot: 1, nam: .2 * p, cuiDau: -.3 * p + .12 * sin(S.t * 16) * p }); ran(1.4 + r * sin(g), -r * cos(g), g + PH, "di", 16, z); for (let i = 1; i < 14; i++) { const h = g - i * .42; glow(1.4 + r * sin(h), -r * cos(h), max(.3, z - .05 * i + .5 * p * sin(i)), .55, C.ngoc, .25 + .5 * p); }
            if (s.cho && !s.dan) { vet(0, S.m.x, S.m.y, S.m.z + .3, .7, mauKhi()); if (random() < p) hat(1.4 + rnd(1), rnd(1), 1 + rnd(1.5), rnd(3), rnd(3), 1, RONG, .24, .5, -5); CAM.sh = max(CAM.sh, .2 * p); if (n % 2 && random() < .1) tieng("truot", .4, .7 + p); }
            if (s.don === 2) { cuNang(1.4, -.8, 2.2, mauKhi(), 1.2); vong(1.4, 0, 1.4, 7, 1.5, .6, C.ngoc); tieng("choang", 1, .6); keu(); }
            xoayM("k3", [1.4, 0, 1.8], -.4 - .5 * p, 8.4 - 2.6 * p, 4.6 - 2.4 * p, 54, { lia: .5, net: .1, nghieng: .06 * sin(S.t * 3) * p }); },
          // 4. one last snap; the Ogre Python lets go, crawls out the temple door to sunbathe and hits the sore spot
          nh({ x: -8,
            cho: (u, q) => { ct(1.4, { st: "loang", lot: 1, cuiDau: -.2 }); ran(lerp(-2.0, -3.4, ease(u)), 0, PH, "ne"); khi(S.m.x, 0, 0, 1.4 + q, mauKhi(), .5 + .5 * q); chuanBi(); may("k4", [-7.0 + 1.4 * q, -1.6, .5], [1.4, 0, 2.6], 54 - 8 * q, { lia: .6, net: .2 }); },
            ra: t => {
              if (t < 1.8) { const w = vaoN(t / .35), v = out((t - .35) / 1.2); if (S.s.don === 2) { chot(.4, -.7, 3.0, 1.6, C.kim); slash(.4, -1.2, 3.0, 3.2, PH, C.kem); burst(1, 0, 3.2, 40, RONG, { v: 10, s: .3, l: 1, g: -5 }); } ct(1.4 + 2.2 * v, { st: "choang", lot: 1 - v, nam: .8 * ease(doan(t, .8, 1.8)), lat: -.7 * sin(PI * v), z: .8 * sin(PI * v) }); tap(lerp(-3.4, -.2, w) - 1.8 * v, -.2, PH, .2 + .8 * w, 0, 2.8 * w * (1 - out((t - .5) / .7))); if (qua(1.4)) { bui(3.6, 0, .4, 30); CAM.sh = .8; tieng("songda", .8, .7); } may("k4b", [-3.6, -5.4, 1.0], [2.0 + v, 0, 2.2 - v], 60, { lia: .12, nghieng: .06 }); return; }
              if (t < 4.6) { const v = ease((t - 1.8) / 2.6); ct(lerp(3.6, 2.0, v), { y: 6.0 * v, st: "yen", nam: .8, a: -PH + .5 * v, spd: 2, di: .6 }); ran(-2.6, -.2, PH + .2 * v); if (qua(2.2) || qua(3.2)) tieng("truot", .7, .45); may("k4c", [-5.6, -3.4 + v, 2.6], [2.4, 4.0 * v, 1.2], 56, { lia: .9, net: .1 }); return; }
              if (t < 7.2) { ct(2.0, { y: 6.0, st: "yen", nam: 1, a: -PH + .5, cuiDau: -.15 + .06 * sin(t * 8) }); ran(-.6, 2.6, ang(2.6, 3.4)); if (random() < .2) hat(2 + rnd(2), 6 + rnd(1), 2.5 + rnd(1), 0, 0, -.3, [1, .9, .6], .12, 2, 0, 0); if (qua(4.8)) keu(.5); may("k4d", [-1.8 + .2 * (t - 4.6), 1.0, 1.8], [2.0, 5.8, 1.3], 46, { lia: .9, net: .45 }); return; }
              const v = t - 7.2; ct(2.0, { y: 6.0, st: "yen", nam: 1, a: -PH + .5 }); ran(-.6, 2.6, ang(2.6, 3.4)); if (qua(8.4)) tieng("hien", .4, .5); may("k4e", [1.5 - .15 * v, 4.9 + .1 * v, .8], [-.6, 2.6, .6], 34 - 2 * v, { lia: .8, net: .7 }); },
            hong: () => ct(1.4, { st: "gam" }) }),
        ],
      };
    },
  });

  /* ============================================================ The Old Skins
     sleeve sweep → chasing masks → standing behind you → taut cloth band → layers closing. Takedown: drop Aunt Sáu, drop the lamp seller, drop the mask, then go stand mid-market with your real face. */
  R.them("lopda", {
    kt: { R: 1.2, H: 1.9, Z: 0, X: 2.4, M: 2.7, xa: 6.0, khi: 2.6, nz: 1.9, dan: "matna" },
    hoi: [
      { id: "lopda_tayao", pha: 1, mau: .17, nhip: [NE_("ÉP DƯỚI TAY ÁO!", 1.7), K("BỎ LỚP ÁO!", .4, .95, 2.2, [[.9, 3, 1]], { hut: .2 }), J("TÁP VẠT ÁO!", .5, .9, 2.0, [...mua(.3, 4, .15), [1.1, 4, 2]], { hut: .2 })] },
      { id: "lopda_matna", pha: 1, mau: .17, nhip: [NE_("TRƯỜN VÒNG!", 1.7), TAP("TÁP MẶT NẠ!", .2), TAP("CÁI NỮA!", .1), K("NÉM BÙA TRẤN!", .5, .95, 2.3, [[.55, 5, 2]], { hut: .2 })] },
      { id: "lopda_sau", pha: 2, mau: .17, nhip: [NE_("QUAY PHẮT LẠI!", 2.0), J("TÁP KẺ SAU LƯNG!", .5, .9, 2.2, [...mua(.3, 5, .13), [1.15, 4, 2]], { cham: [[1.15, 1.3, .35]], hut: .25 })] },
      { id: "lopda_vai", pha: 2, mau: .17, nhip: [NE_("ÉP XUỐNG!", 1.8), NE_("TRƯỜN TIẾP!", .2, .85), K("BẬT THẲNG!", .5, .95, 2.4, [[.45, 6, 2]], { cham: [[0, .3, .5]], hut: .2 })] },
      { id: "lopda_khep", pha: 3, mau: .19, nhip: [NE_("LÁCH KHE!", 2.4), GIU(1.4), J("TÁP VÀO LÕI!", .5, .95, 2.4, [[.45, 7, 2]], { cham: [[0, .3, .5]], hut: .2 })] },
    ],
    ket: [TICH(2.6, 1.3, [[.3, 2, 2]]), CK("J", "BỎ BÀ BÁN ĐÈN!", .8, 1.0, 1.6, [[.25, 2, 2]]), CK("K", "BỎ CẢ MẶT NẠ!", .7, 1.0, 1.7, [[.25, 2, 2]]), CK("K", "RA GIỮA CHỢ!", 1.0, 1.3, 9.8, [[3.2, 3, 2]])],
    en: { "ÉP DƯỚI TAY ÁO!": "DUCK UNDER THE SLEEVE!", "BỎ LỚP ÁO!": "DROP A DISGUISE!", "TÁP VẠT ÁO!": "STRIKE THE HEM!", "TRƯỜN VÒNG!": "CIRCLE AWAY!", "TÁP MẶT NẠ!": "SNAP THE MASK!", "CÁI NỮA!": "ONE MORE!", "NÉM BÙA TRẤN!": "SEALING CHARMS!", "QUAY PHẮT LẠI!": "WHIP AROUND!", "TÁP KẺ SAU LƯNG!": "STRIKE THE ONE BEHIND!", "ÉP XUỐNG!": "GET LOW!", "TRƯỜN TIẾP!": "KEEP SLIDING!", "BẬT THẲNG!": "SPRING UP!", "LÁCH KHE!": "SLIP THROUGH THE GAP!", "TÁP VÀO LÕI!": "STRIKE THE HOLLOW CORE!", "BỎ BÀ BÁN ĐÈN!": "SHED THE LANTERN SELLER!", "BỎ CẢ MẶT NẠ!": "SHED THE MASK TOO!", "RA GIỮA CHỢ!": "STAND IN THE MARKET!" },

    canh: S => {
      const { bo, ke, keu, dan, truot, may, xoayM, canMat, khi, mauKhi, vet, vach, cu, cuNang, vong, qua, chuanBi, bongMa, chot, noSen,
        C, K: CAM, KK, quad, burst, splash, glow, hat, beam, slash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, floor, clamp, lerp, ang, ease, out, vaoN, doan } = S;
      const { ran, tap, nh, ao, da, phun } = nghe(S);
      /** place the pile of old skins; lop: the coat the snake wears; mat: the face turned forward; bo_: the robes trailing along */
      const ld = (x, o = {}, lop) => { bo(x, { ...o, b: { mat: o.mat, bo_: o.bo_ || 0, mot: !!o.mot, an: o.an || 0 } }); ao(); if (lop !== undefined) S.A.lop = lop; };
      const VAI_ = [[.56, .26, .66], [.64, .44, .26], [.86, .18, .14], [1, .64, .34], [.93, .9, .72]], vun = (x, y, z, n = 16, c = -1) => { for (let i = 0; i < n; i++) hat(x + rnd(.6), y + rnd(.6), z + rnd(.6), rnd(5), rnd(5), 1 + 3 * random(), VAI_[c < 0 ? floor(random() * 5) : c], .28, .9, -5, .3); };
      /** the cloth band stretched across the yard */
      const vai = (x, w, on, i = 0, a = 0) => S.A.h.push({ k: "duong", src: "vai", id: 60 + i, x, y: -9, a, r: 18, w: .9, t: w, T: 1, on });
      const khep = (x, y, r, w) => S.A.h.push({ k: "kin", x, y, r, t: w, T: 1, that: true });
      const lotDa = (x, y, lop) => { ke(lop === 3 ? "lotlop" : "dabo", { x, y }); vun(x, y, 1, 20, lop - 1); tieng("cao2", .8, .7); };
      const mnQ = (i, sg) => nh({ x: -7,
        cho: (u, q) => { ld(5.0, { st: "matna", loai: "dan", k: 1, fired: true, mat: i + 1 }); const w = q * q; dan(lerp(2.6, -2.6, w), sg * 3.2 * sin(PI * w), 1.6 - .5 * w, -PH, false, 1.25); dan(3.0 + rnd(.05), -sg * 2.6, 2.4, -PH, false, 1); ran(-3.6, 0, PH - .2 * sg * (1 - q), "ne"); may("m" + i, [-6.6, sg * 2.8, 1.6], [-.4, 0, 1.3], 56, { lia: .3, net: .1, nghieng: -.06 * sg }); },
        ra: t => { ld(5.0, { st: "nghi", mat: i + 1 }); tap(-3.6 + .8 * sin(PI * clamp(t / .5)), sg * .3, PH + .25 * sg, t / .3, i, .3); if (S.s.don === 1) { cu(-2.4, 0, 1.2, C.sanho, 1.2); burst(-2.4, 0, 1.2, 26, [.99, .66, .46], { v: 8, s: .24, l: .6 }); slash(-2.4, -.5, 1.2, 1.7, i ? -.9 : .9, C.kem); tieng("chop", .9, .9 + .3 * i); } may("n" + i, [-4.8, -sg * 3.6, .7], [-2.6, 0, 1.0], 54, { lia: .12, net: .2 }); },
        hong: () => ld(5.0, { st: "matna", loai: "dan", k: 1, fired: true }) });

      return {
        ra: w => { const u = ease(w / 1.7); ld(4.6, { st: w > 1.8 ? "gam" : "nghi", z: -2.6 * (1 - u), mat: w < 1.8 ? floor(w * 3) % 3 : 0, a: -PH + 7 * (1 - u) }); if (w < 1.7) { vun(4.6 + rnd(2 * (1 - u)), rnd(2 * (1 - u)), rnd(1) + 1.5 * u, 2); } if (qua(2.3)) tieng("truot", .9, .5); if (qua(3.6)) { keu(.7); vun(4.6, 0, 2.4, 40); tieng("hien", .8, .5); } },

        hoi: {
          lopda_tayao: [
            // long sleeve sweeps across: lie flat under the cloth edge
            nh({ x: -7,
              cho: (u, q) => { ld(lerp(4.6, -.4, q ** 1.6), { st: "tayao", loai: "quat", k: max(u, q), s: 1 }); if (qua(.2)) ke("bao", { loai: "quat" }); beam(lerp(4, .2, q), 4 - 3.4 * q, 1.6, lerp(3, -2.8, q), 3 - 4 * q, 1.0, .05 + .12 * q, C.tim); ran(-3.0, 0, PH); may("a", [-6.4, -3.8 + q, 1.6 - 1.0 * q], [.2, 0, 1.4], 60, { lia: .3, net: .08, nghieng: .07 * q }); },
              ra: t => { ld(-.4 - .8 * out(t * 2), { st: "tayao", loai: "quat", k: 1, fired: true, s: 1 }); ran(-3.0 + .9 * out(t), 0, PH, t < .8 ? "ep" : "di", 6); if (qua(0)) { ke("ra", { loai: "quat" }); ke("epduoc", { x: -3, y: 0 }); tieng("quet", 1, .9); slash(-2.6, -.6, 1.1, 3.0, -.08, C.tim); vun(-2.6, 0, 1.2, 20); } may("b", [-4.8 - .6 * t, -1.8, .35], [-.8, 0, 1.3], 68, { lia: .12, nghieng: -.08 * (1 - clamp(t)) }); },
              hong: () => ld(-1.4, { st: "tayao", loai: "quat", k: 1, fired: true }) }),
            // leave Aunt Sáu's coat for it to hug; back away bare
            nh({ x: -8,
              cho: (u, q) => { ld(1.0, { st: "tayao", loai: "quat", k: q * .5, mat: 0 }, 0); ran(-2.4, 0, PH, q > 0 ? "lotmoi" : "di"); khi(-2.4, 0, 0, 1 + q, mauKhi(), .3 + .5 * q); chuanBi(); may("c", [-5.4 + .6 * q, -3.4, 1.0], [.0, 0, 1.2], 52 - 4 * q, { lia: .4, net: .18 }); },
              ra: t => { const v = out(t / .6), w = ease(doan(t, .4, .9)); ld(1.0 - 2.0 * w, { st: "tayao", loai: "quat", k: 1, fired: t > .8, mat: 0 }, 1); da(-2.4, 0, PH, 0); ran(-2.4 - 1.8 * v, -2.6 * v, PH + .5 * v, "di", 9 * (1 - v)); if (qua(.02)) lotDa(-2.4, 0, 1); if (S.s.don === 1) { cu(-2.0, -.4, 1.2, C.tim, 1.3); vun(-2.4, 0, 1.2, 30, 0); } may("d", [-5.8, -5.6, 2.2], [-1.4, -.8, .9], 56, { lia: .25 }); },
              hong: () => ld(-1, { st: "tayao", loai: "quat", k: 1, fired: true }, 0) }),
            // slip under the hem, yanking off patches one by one
            nh({ x: -8,
              cho: (u, q) => { ld(-1.0, { st: "met" }, 1); ran(lerp(-4.2, -3.2, u), -2.6 + 1.4 * ease(u), PH + .5, "ne"); khi(S.m.x, S.m.y, 0, 1.3, mauKhi(), .4 + .4 * q); chuanBi(); may("e", [-4.6, -3.4 + .4 * q, .4], [-.4, 0, 1.0], 56 - 4 * q, { lia: .35, net: .2 }); },
              ra: t => { if (t < 1.05) { const g = -PH + t * 7, i = floor(t / .2); ld(-1.0 + rnd(.05), { st: "loang" }, 1); tap(-1.0 + 2.2 * sin(g), -2.2 * cos(g), g + PH, (t % .2) / .2, i % 2); if (S.s.don === 0) { cu(-1.0 + 1.0 * sin(g), -1.0 * cos(g), .5 + .25 * i, C.kem, .75); vun(-1.0 + sin(g), -cos(g), .7, 8); } may("f", [-3.0, -5.0, 1.0 + t], [-.8, 0, .9], 58, { lia: .12, net: .1, nghieng: .06 * sin(t * 7) }); return; }
                const v = out((t - 1.1) / .8); if (S.s.don === 2) { chot(-1.2, -.7, 1.8, 1.1); vun(-1, 0, 2, 50); } ld(-1.0 + 4.0 * v, { st: "choang", z: 1.4 * sin(PI * v), lat: -.7 * sin(PI * v), a: -PH + 5 * v }, 1); ran(-3.2 - .8 * v, -.6, PH, "di", 6 * (1 - v)); may("g", [-6.0, -5.4, 1.2], [1.0 + v, 0, 1.8], 56, { lia: .25 }); },
              hong: () => ld(-1, { st: "gam" }, 0) })],

          lopda_matna: [
            // a ring of flying masks chases from behind
            nh({ x: -9,
              cho: (u, q) => { ld(4.6, { st: "matna", loai: "dan", k: u, fired: u > .7, a: -PH + 3 * u }); if (qua(.2)) ke("bao", { loai: "dan" }); const r = lerp(6.0, 2.0, q), n = floor(min(6, 8 * u)); for (let i = 0; i < n; i++) { const a = i * TAU / 6 + S.t * 1.6; dan(-2 + cos(a) * r, sin(a) * r, 1.0 + .3 * sin(a * 2), a + PI, false, 1.1); } ran(-2, 0, PH + S.t * 3 * (1 - q), "di", 3); may("a", [-7.4 + q, -5.6 + q, 6.4 - 2.4 * q], [-1.6, 0, .6], 58, { lia: .4, net: .06, nghieng: .08 * q }); },
              ra: t => { ld(4.6, { st: "nghi" }); const w = out(t / .9), g = -PH + w * 4.4; ran(-2 + 3.4 * sin(g) * w + -.0 * w, -3.4 * cos(g) * w, g + PH, "di", 15); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 2 + t * 3, r = 2.0 * (1 - ease(doan(t, 0, .45))); if (t < .5) dan(-2 + cos(a) * r, sin(a) * r, 1.0, a + PI, false, 1.1); } if (qua(0)) { ke("ra", { loai: "dan" }); tieng("ne", 1, 1.1); } if (qua(.46)) { burst(-2, 0, 1, 40, [.99, .66, .46], { v: 10, s: .24, l: .8 }); quad(3, -2, 0, 1, .5, 5, .4, C.sanho, .9); tieng("songda", .6, 1.5); CAM.sh = .7; } vet(0, S.m.x, S.m.y, .5, .5, mauKhi()); may("b", [-6.6, -5.4, 1.8], [-.6, -1.0, .8], 62, { lia: .15, nghieng: -.07 }); },
              hong: () => ld(4.6, { st: "matna", loai: "dan", k: 1, fired: true }) }),
            mnQ(0, 1), mnQ(1, -1),
            // throw a warding charm straight into the hollow neck between the three faces
            nh({ x: -8,
              cho: (u, q) => { ld(4.2, { st: "met", mat: floor(S.t * 4) % 3 }); ran(-3.4, 0, PH, "ban"); for (let i = 0; i < 7; i++) if (i / 7 < .2 + q) phun("bua", -2.8, (i - 3) * .42 * (1 - .5 * q), 1.3 + .5 * sin(i * .9 + S.t * 5), 1, 0, i); glow(-2.8, 0, 1.4, .6 + 2.2 * q, C.kim, .8); chuanBi(); may("c", [-6.4 + q, -2.0, 1.4], [2.6, 0, 2.4], 54 - 6 * q, { lia: .35, net: .1 }); },
              ra: t => { ran(-3.4 - .6 * sin(PI * clamp(t / .4)), 0, PH, t < .7 ? "ban" : "di"); for (let i = 0; i < 7; i++) { const w = t * 2.4 - i * .06; if (w > 0 && w < 1) phun("bua", lerp(-2.8, 3.8, w), (i - 3) * .3 * (1 - w), lerp(1.3, 2.9, w), 1, 0, i); } if (qua(.08)) tieng("ban", 1, .9); const v = out((t - .55) / 1.1); if (S.s.don === 2) { cuNang(3.4, -.6, 2.6, C.kim, 1.3); vong(4.2, 0, 2.4, 8, 1.5, .6, C.kim); vun(4.2, 0, 2.6, 40); } ld(4.2 + 1.8 * v, { st: t < .55 ? "met" : "choang", z: 1.0 * sin(PI * v), lat: -.6 * sin(PI * v), mat: floor(t * 9) % 3 }); may("d", [-4.6, -5.6, 1.0], [3.4 + v, 0, 2.2], 56, { lia: .3 }); },
              hong: () => ld(4.2, { st: "matna", loai: "dan", k: 1, fired: true }) })],

          lopda_sau: [
            // the pile of skins vanishes, the wind stills, then a shadow rises right behind your neck
            nh({ x: -8,
              cho: (u, q) => { const tan = ease(doan(u, .1, .5)), hien = ease(doan(u, .75, 1)); if (u < .6) { ld(3.0, { st: "sautlung", k: u, an: tan }); if (qua(.2)) { ke("bao", { loai: "an" }); tieng("truot", 1, .4); vun(3, 0, 1.6, 24); } } else ld(-3.8, { st: "sautlung", k: max(hien, q), an: 1 - hien, a: PH, fired: q > .7 }); ran(-.8, 0, PH); if (u < .6) may("a0", [-4.6, -3.4, 1.2], [1.6, 0, 1.6], 54, { net: .2 }); else may("a", [3.0 - .8 * q, -2.0, .8], [-2.4, 0, 1.6], 52 - 6 * q, { lia: .25, net: .3, nghieng: -.07 * q }); },
              ra: t => { ld(-3.8 + 1.0 * out(t * 4), { st: "sautlung", k: 1, fired: true, a: PH }); const v = out(t / .6); ran(-.8 + 1.4 * v, -1.8 * sin(PI * .5 * v), PH - 3.6 * ease(doan(t, .1, .7)), "di", 8 * (1 - v)); if (qua(0)) { ke("ra", { loai: "an" }); tieng("ne", 1, .8); tieng("cao2", .9, .6); slash(-1, -.4, 1.4, 2.8, .9, C.tim); vun(-1, 0, 1.4, 20); } may("b", [2.0 + v, -5.6, 1.4], [-1.4, -.4, 1.3], 58, { lia: .12, nghieng: .08 * (1 - v) }); },
              hong: () => ld(-2, { st: "sautlung", k: 1, fired: true, a: PH }) }),
            nh({ x: 4,
              cho: (u, q) => { ld(-2.8, { st: "met", a: PH }); ran(lerp(.6, .2, u), -1.4, -PH, "ne"); khi(S.m.x, -1.4, 0, 1.3, mauKhi(), .4 + .5 * q); chuanBi(); may("c", [2.8 - .4 * q, -3.4, .6], [-2.4, 0, 1.8], 56 - 4 * q, { lia: .4, net: .12, nghieng: .06 * q }); },
              ra: t => { if (t < 1.1) { const i = floor(t / .2), y = i % 2 ? .8 : -.8; ld(-2.8 - .2 * t, { st: "loang", a: PH }); tap(-1.1 - .2 * t + .3 * sin(t * 16), y, -PH + y * .5, (t % .2) / .2, i % 2, .1 + .28 * i); if (S.s.don === 0) { cu(-2.4, y * .3, .8 + .28 * i, C.kem, .75); vun(-2.6, 0, 1 + .28 * i, 7); } may("d", [.8, -4.6 + t, 1.0 + 1.2 * t], [-2.4, 0, 1.4], 58, { lia: .15, net: .15 }); return; }
                const v = out((t - 1.15) / .9); if (S.s.don === 2) { chot(-2.4, -.7, 2.2, 1.2); vun(-2.8, 0, 2.2, 50); } ld(-3.0 - 2.4 * v, { st: "choang", a: PH, z: 1.2 * sin(PI * v), lat: -.7 * sin(PI * v) }); ran(-1.3 + 1.6 * v, 0, -PH, "di", 6 * (1 - v)); may("e", [2.2, -6.0, 1.6], [-3.4 - v, 0, 1.7], 56, { lia: .25 }); },
              hong: () => ld(-2.8, { st: "gam", a: PH }) })],

          lopda_vai: [
            // the cloth band stretches from end to end of the market, lashing down row by row
            nh({ x: -8,
              cho: (u, q) => { ld(5.2, { st: "vai", loai: "net", k: u }); if (qua(.2)) ke("bao", { loai: "net" }); for (let i = 0; i < 3; i++) if (u > .25 * i) vai(2.0 - 2.6 * i, .1 + .9 * clamp(q * 1.2 - .1 * i), q > .85, i); ran(-4.4, 0, PH); may("a", [-9.0, -4.4 + .8 * q, 3.6 - 2.4 * q], [-1.0, 0, 1.0], 60, { lia: .35, net: .05, nghieng: .06 }); },
              ra: t => { ld(5.2, { st: "vai", loai: "net", k: 1, fired: true }); for (let i = 0; i < 3; i++) if (t < .9) vai(2.0 - 2.6 * i, 1, true, i); const w = clamp(t / 1.0); ran(-4.4 + 4.0 * w, 0, PH, "ep"); if (qua(0)) { ke("ra", { loai: "net" }); ke("epduoc", { x: -4.4, y: 0 }); tieng("quet", 1, 1.2); CAM.sh = .8; } vet(0, S.m.x, S.m.y, .3, .4, mauKhi()); may("b", [S.m.x - 2.8, -2.6, .3], [S.m.x + 2.4, 0, .7], 70, { lia: .1, net: .04 }); },
              hong: () => ld(5.2, { st: "vai", loai: "net", k: 1, fired: true }) }),
            nh({ x: -8,
              cho: (u, q) => { ld(5.2, { st: "vai", loai: "net", k: 1 }); for (let i = 0; i < 3; i++) vai(-2.4 + 2.4 * i, .1 + .9 * clamp(q * 1.2 - .1 * i), q > .85, i + 3, (i - 1) * .22); ran(-.4, 0, PH); may("c", [-.4, -3.0 - q, 8.4], [.6, .4, 0], 58, { lia: .25, net: .05, nghieng: .08 }); },
              ra: t => { ld(5.2, { st: "nghi" }); const w = out(t / .8); ran(-.4 + 2.6 * w, 1.3 * sin(w * TAU), PH + .8 * cos(w * TAU), "di", 12); for (let i = 0; i < 3; i++) if (t < .5) vai(-2.4 + 2.4 * i, 1, true, i + 3, (i - 1) * .22); if (qua(0)) { tieng("quet", 1, 1.4); CAM.sh = .8; vun(.6, 0, .6, 20, 0); } vet(0, S.m.x, S.m.y, .3, .4, mauKhi()); may("d", [-4.6, -4.0, 2.6], [1.4, 0, .5], 58, { lia: .15 }); },
              hong: () => ld(5.2, { st: "vai", loai: "net", k: 1, fired: true }) }),
            // coil like a spring then launch straight at the pile's face
            nh({ x: -9,
              cho: (u, q) => { ld(3.6, { st: "met" }); const g = S.t * (3 + 7 * q), r = .8 * (1 - .5 * q); ran(-.6 + r * sin(g), -r * cos(g), q > .9 ? PH : g + PH, "di", 6); khi(-.6, 0, 0, 1.4 + q, mauKhi(), .5 + .5 * q); chuanBi(); may("e", [-4.4 + q, -3.0, .4], [2.4, 0, 2.2], 60 - 6 * q, { lia: .35, net: .12, nghieng: -.07 * q }); },
              ra: t => { if (t < .45) { const w = vaoN(t / .45); ld(3.6, { st: "met" }); tap(lerp(-.6, 2.4, w), -.3, PH, .2 + .8 * w, 0, 2.7 * w); vet(0, S.m.x - .2, S.m.y, S.m.z + .2, 1.1, mauKhi()); vach(1, 1); may("f", [-2.6, -3.4, .5], [2.8, 0, 2.4], 74, { net: 0, nghieng: .09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.don === 2) { chot(2.9, -.7, 2.8, 1.5, C.kim); slash(2.9, -1.2, 2.8, 2.8, PH, C.kem); vun(3.6, 0, 2.6, 60); } ld(3.6 + 3.0 * v, { st: "choang", z: 2.2 * sin(PI * v), lat: -1.1 * sin(PI * v), a: -PH + 6 * v }); tap(2.4 - 3.0 * v, -.3, PH, 1 - v, 0, 2.7 * (1 - out((t - .45) / .6))); may("g", [-3.4, -6.6, .8], [3.8 + v, 0, 2.2 - .8 * v], 58, { lia: .25 }); },
              hong: () => ld(3.6, { st: "gam" }) })],

          lopda_khep: [
            // the cloth layers close in around the snake, leaving just one gap
            nh({ x: -9,
              cho: (u, q) => { ld(5.4, { st: "khep", loai: "kin", k: max(u, q), mat: floor(S.t * 3) % 3 }); if (qua(.2)) { ke("bao", { loai: "kin" }); keu(); } const r = 3.6 - 2.3 * q; khep(-1, 0, r, q); for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + S.t; if (i !== 3) hat(-1 + r * cos(a), r * sin(a), .4 + 1.6 * random(), -sin(a) * 3, cos(a) * 3, .6, VAI_[i % 4], .55, .2, 0); } ran(-1, 0, PH + 2.4 * (1 - q), "ne"); xoayM("a", [-1, 0, .6], -.4 - .7 * q, 7.6 - 2.0 * q, 6.4 - 2.6 * q, 56, { lia: .45, net: .1, nghieng: .08 * q }); },
              ra: t => { ld(5.4, { st: "khep", loai: "kin", k: 1, fired: true }); const w = ease(t / .6); ran(-1 - 4.6 * w, 0, -PH, "di", 16); if (qua(0)) { ke("ra", { loai: "kin" }); tieng("ne", 1, 1); } if (qua(.5)) { vun(-1, 0, 1, 60); quad(3, -1, 0, 1, 1, 6, .4, C.tim, 1); vong(-1, 0, 1, 8, 1.4, .6, C.tim); tieng("songda", .8, 1.1); CAM.sh = 1; chop(.3); } vet(0, S.m.x, 0, .5, .7, mauKhi()); may("b", [-9.4, -3.6, 1.2], [-2.4, 0, .9], 64, { lia: .12 }); },
              hong: () => ld(5.4, { st: "khep", loai: "kin", k: 1, fired: true }) }),
            // hold K to hold your breath while the cloth wraps over once more
            nh({ x: -9,
              cho: (u, q) => { ld(3.6, { st: "khep", loai: "kin", k: 1 }); const r = lerp(4.0, 1.6, ease(u)) - .4 * q; khep(-3, 0, r, .3 + .7 * q); for (let i = 0; i < 18; i++) { const a = i * TAU / 18 - S.t * 2; hat(-3 + r * cos(a), r * sin(a), .3 + 2.2 * random(), sin(a) * 2, -cos(a) * 2, .4, VAI_[i % 4], .6, .2, 0); } ran(-3 + (S.s.k && S.s.k.held ? rnd(.04) : 0), 0, PH, "lotmoi"); khi(-3, 0, 0, 1 + 1.4 * q, mauKhi(), .4 + .6 * q); glow(-3, 0, .8, 1 + 3 * q, C.ngoc, .4 * q); if (S.s.k && S.s.k.held) CAM.sh = max(CAM.sh, .2 * q); may("c", [-5.2 + 1.0 * q, -2.6 + .6 * q, 1.0], [-2.6, 0, .9], 62 - 8 * q, { lia: .5, net: .15, nghieng: -.07 * q }); },
              ra: t => { const v = out(t / .5); ld(3.6, { st: "loang" }); ran(-3 + 1.2 * v, 0, PH, t < .5 ? "ne" : "di"); if (qua(.05)) { vun(-3, 0, 1, 80); quad(1, -3, 0, .3, 1, 12, .5, C.ngoc, .9, true); vong(-3, 0, 1, 10, 1.8, .7, C.ngoc); tieng("songda", 1, .9); CAM.sh = 1.1; } may("d", [-7.6 - .6 * t, -4.8, 2.6], [-1.6, 0, 1.0], 62, { lia: .15, net: .05 }); },
              hong: () => ld(3.6, { st: "khep", loai: "kin", k: 1, fired: true }) }),
            nh({ x: -9,
              cho: (u, q) => { ld(3.6, { st: "loang", mat: 2 }); ran(lerp(-1.8, -3.2, ease(u)), -1.4 * sin(PI * u), PH, "ne"); khi(S.m.x, S.m.y, 0, 1.6 + q, mauKhi(), .5 + .5 * q); chuanBi(); may("e", [-6.6 + 1.6 * q, -1.2, .7], [3.6, 0, 2.4], 52 - 10 * q, { lia: .4, net: .25 }); },
              ra: t => { if (t < .45) { const w = vaoN(t / .45); ld(3.6, { st: "loang", mat: 2 }); tap(lerp(-3.2, 2.6, w), -.2, PH, .2 + .8 * w, 1, 2.2 * w); vet(0, S.m.x - .3, S.m.y, S.m.z + .3, 1.2, C.kim); vach(1, 1); KK.quaD = .1; may("f", [S.m.x - 3.4, -2.8, S.m.z + .4], [4.0, 0, 2.4], 74, { net: 0, nghieng: -.09 }); return; }
                const v = out((t - .45) / 1.4); if (S.s.don === 2) { chot(3.2, -.7, 2.4, 1.7, C.kim); vong(3.6, 0, 2.2, 12, 2, .8, C.kim); for (let i = 0; i < 5; i++) vun(3.6, 0, 2.4, 16, i); tieng("songda", 1, .7); } ld(3.6 + 2.6 * v, { st: "choang", z: 2.0 * sin(PI * v), lat: -1.2 * sin(PI * v), vat: .8 * sin(PI * v), mat: floor(t * 12) % 3 }); tap(2.6 + 3.6 * out((t - .45) / .7), -.2 - 1.8 * v, PH - 2.6 * v, 1 - v, 1, 2.2 * (1 - out((t - .45) / .5))); may("g", [-1.8, -7.6, 1.6], [4.2 + v, 0, 2.0], 56, { lia: .25 }); },
              hong: () => ld(3.6, { st: "gam" }) })],
        },

        ket: [
          // 1. hitting any layer hurts yourself: stop hitting, hold to take off Aunt Sáu's coat
          nh({ x: -7,
            cho: (u, q) => { ld(3.4, { st: "yen", mat: 0 }, 0); ran(-2.4, 0, PH, q > 0 ? "lotmoi" : "di"); if (S.s.dan && qua(.8)) keu(.6); if (!S.s.dan) { khi(-2.4, 0, 0, 1 + q, mauKhi(), .3 + .7 * q); if (random() < q) hat(-2.4 + rnd(.6), rnd(.6), .4 + rnd(.3), rnd(1), rnd(1), 2, VAI_[0], .25, .7, -3); } if (S.s.dan && u < .6) may("k0", [-4.4, -2.6, 1.3], [-2.4, 0, .9], 40, { net: .4 }); else xoayM("k1", [-.6, 0, 1.1], -.2 - 1.0 * q, 7.6 - 2.6 * q, 2.6 - 1.3 * q, 54 - 4 * q, { lia: .8, net: .15 }); },
            ra: t => { const v = out(t / .5); ld(3.4, { st: "loang", mat: 0 }, 1); da(-2.4, 0, PH, 0); ran(-2.4 + 1.0 * v, -.9 * v, PH + .1, "di", 6 * (1 - v)); if (S.s.don === 2) lotDa(-2.4, 0, 1); may("k1b", [-5.0, -3.6, .8], [-1.0, -.4, 1.0], 52, { lia: .15, net: .2 }); },
            hong: () => ld(3.4, { st: "gam" }, 0) }),
          // 2. the pile closes in to reclaim it: slip out of the lamp seller's coat
          nh({ x: -8,
            cho: (u, q) => { ld(lerp(4.0, -.2, q), { st: "tayao", loai: "quat", k: max(u, q), fired: q > .75, mat: 1 }, 1); da(-2.4, 0, PH, 0); ran(-1.4, -.9, PH + .1, q > 0 ? "ne" : "di"); khep(-1.4, -.9, 3.2 - 1.6 * q, q); may("k2", [-5.6 + .6 * q, -4.2, 1.6], [.2, -.4, 1.3], 56, { lia: .4, net: .12, nghieng: .06 * q }); },
            ra: t => { const v = out(t / .5); ld(-.2 - .8 * out(t * 3), { st: "tayao", loai: "quat", k: 1, fired: true, mat: 1 }, 2); da(-1.4, -.9, PH + .1, 1); ran(-1.4 - 1.4 * v, -.9 + 2.4 * v, PH - .6 * sin(PI * v), "di", 12 * (1 - v)); if (S.s.don === 2) { lotDa(-1.4, -.9, 2); tieng("ne", 1, .9); } vet(0, S.m.x, S.m.y, .5, .5, mauKhi()); may("k2b", [-6.2, -2.2, 3.4], [-1.2, 0, .7], 58, { lia: .15 }); },
            hong: () => ld(-1, { st: "tayao", loai: "quat", k: 1, fired: true }, 1) }),
          // 3. now the mask: duck so the faces fly over, and leave the last layer there
          nh({ x: -8,
            cho: (u, q) => { ld(4.2, { st: "matna", loai: "dan", k: max(u, q), fired: q > .05, mat: 2 }, 2); for (let i = 0; i < 5; i++) { const w = clamp(q * 1.15 - .05 * i); dan(lerp(2.6, -2.2, w), (i - 2) * lerp(1.6, .4, w), 1.0 + .25 * sin(i * 2 + S.t * 5), -PH, false, 1.15); } ran(-2.8, 1.4, PH - .2, q > .6 ? "ep" : "di"); may("k3", [-5.8, 3.8 - .6 * q, 1.0], [-.6, .8, 1.2], 56, { lia: .45, net: .12, nghieng: -.07 * q }); },
            ra: t => { const v = out(t / .6); ld(4.2, { st: "nghi", mat: 2 }, 3); da(-2.8, 1.4, PH - .2, 2); ran(-2.8 + 1.6 * v, 1.4 - 2.6 * v, PH + .4 * sin(PI * v), "di", 10 * (1 - v)); for (let i = 0; i < 5; i++) if (t < .5) dan(-2.2 - 12 * t, (i - 2) * .4, 1.0, -PH, false, 1.15); if (S.s.don === 2) { lotDa(-2.8, 1.4, 3); quad(3, -2.6, 1, 1, .5, 5, .5, C.ngoc, .9); tieng("hien", 1, .9); } may("k3b", [-4.6 + .4 * t, -4.6, .6], [-1.4, 0, .8], 54, { lia: .15, net: .2 }); },
            hong: () => ld(4.2, { st: "matna", loai: "dan", k: 1, fired: true }, 2) }),
          // 4. stand mid-market with your real face: the skins slump; "I'm telling Heaven"; then reopen the charm stall
          nh({ x: -8,
            cho: (u, q) => { ld(4.2, { st: "yen", mat: 0 }, 3); const x = lerp(-1.2, -.5, q); ran(x, -1.2 + .9 * q, PH - .4, "di", 1); S.A.tam = true; S.A.tamT = .1; if (S.s.dan && qua(.5)) tieng("canhbao", .3, .7); may("k4", [x - 3.4 + q, -5.0 + q, 3.8 - 1.4 * q], [.4, 0, .6], 54 - 6 * q, { lia: .9, net: .2 }); },
            ra: t => {
              if (t < 3.2) { const w = ease(t / 2.2), dung_ = ease(doan(t, 1.8, 2.6)); ld(4.2 - 1.2 * ease(doan(t, 2.0, 3.0)), { st: t < 2.0 ? "yen" : "sautlung", k: doan(t, 2.0, 3.0), mat: floor(t) % 3 }, 3); ran(lerp(-.5, 0, w), lerp(-.3, 0, w), PH - .4 - .9 * dung_, "di", 2 * (1 - w)); S.A.tam = true; S.A.tamT = .7 * doan(t, .8, 3.0); if (qua(1.0)) tieng("hien", .7, .8); if (qua(2.0)) keu(.8); xoayM("k4b", [0, 0, .9 + .4 * w], -.5 + .2 * t, 5.6, 2.0 - .5 * w, 50, { lia: .5, net: .2 }); return; }
              if (qua(3.22)) { ke("matthat", { x: 0, y: 0 }); noSen(0, 0, 1.2, .9); tieng("songda", .8, 1.2); }
              if (t < 5.6) { const v = out((t - 3.2) / 1.4), tan = ease(doan(t, 4.2, 5.4)); ld(3.0 + 1.4 * v, { st: tan > 0 ? "met" : "choang", z: 1.0 * sin(PI * v), lat: -.8 * sin(PI * v) * (1 - tan), an: .97 * tan, mot: tan > 0, mat: 0 }, 3); ran(0, 0, PH - .4); S.A.tam = true; S.A.tamT = .7; if (t > 4.2 && random() < .5) vun(3.6 + rnd(1.4), rnd(1), 2.4 - 2 * tan, 2); glow(0, 0, 1.2, 4, C.kim, .25); may("k4c", [-4.2 - 1.6 * v, -5.2 - v, 1.4], [1.6, 0, 1.4], 56, { lia: .3, net: .08 }); return; }
              ld(4.4, { st: "yen", an: 1, mot: true }, 3); S.A.tam = true; S.A.tamT = 0;
              if (t < 7.6) { ran(0, 0, PH - 1.3 + .12 * sin(t * 2)); if (random() < .25) hat(rnd(2), rnd(2), 3 + rnd(1), 0, 0, -.5, [1, .9, .6], .12, 2, 0, 0); if (qua(6.4)) tieng("trong", .25, 1.8); may("k4d", [-2.8 + .2 * (t - 5.6), -3.6, .8], [.2, 0, .7], 40, { lia: .9, net: .55 }); return; }
              const v = t - 7.6, k = ease(v / 1.2); ran(lerp(0, -1.0, k), lerp(0, 1.4, k), PH - 1.3 - .9 * k, "di", 3 * (1 - k)); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .3; phun("bua", -1.0 + 1.5 * cos(a) * k, 1.4 + 1.1 * sin(a) * k, .12, cos(a), sin(a), i); } if (qua(8.2)) { tieng("nosen", .7, 1); ke("epduoc", { x: -1, y: 1.4 }); } xoayM("k4e", [-.8, .9, .8], -.4 + .12 * v, 5.0 + 1.1 * v, 2.2 + .7 * v, 52, { lia: 1.0, net: .2 }); },
            hong: () => ld(4.2, { st: "gam" }, 3) }),
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
