/* Cinematic script for the Dần chapter (playing the Tiger). How to write: kichban/README.md.
   Villagers (A.lang) aren't cleared between frames, so every boss placement also resets the villager list. */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, NE, NHAY, BAT, LACH, LIEN, HAT, TRA, GAT, GIU, DAM, CHUONG, XOAY, LAO, NEN, CK, TICH, DON } = R;

  /* ============================================================ Tiger Trap
     falling screen → rolling logs → cast net → bamboo spikes → gong. Finish: slip through the ropes without touching anyone, sit still with claws sheathed until they let go, cut the gong, pounce the machine over, then step back three paces. */
  R.them("baycop", {
    kt: { R: 1.9, H: 2.1, Z: 0, X: 2.8, M: 2.7, xa: 7.4, khi: 3.4, nz: 2.2, dan: "luoi" },
    hoi: [
      { id: "baycop_sap", pha: 1, mau: .16, nhip: [NE(1.6, "LÁCH!"), NE(.2, "LÁCH!"), LIEN("TÁT VÀO KHUNG!")] },
      { id: "baycop_go", pha: 1, mau: .17, nhip: [NHAY(1.7), NHAY(.25), K("VỒ TỚI!", .4, .95, 2.2, [[.3, 5, 2]], { cham: [[0, .28, .5]], hut: .2 })] },
      { id: "baycop_luoi", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), K("GẦM!", .5, .95, 2.0, [[.16, 4, 2]], { cham: [[.1, .4, .5]], hut: .2 })] },
      { id: "baycop_chong", pha: 2, mau: .16, nhip: [BAT(1.9), LAO] },
      { id: "baycop_chieng", pha: 3, mau: .19, nhip: [NHAY(1.8), GIU(.3), HAT, NEN] },
    ],
    ket: [CK("L", "LUỒN QUA DÂY!", 2.4, 1.0, 1.4), TICH(.9, .5), CK("J", "CẮT DÂY CHIÊNG!", .6, 1.0, 1.6, [[.2, 2, 2]]), CK("K", "VỒ ĐỔ BẪY!", .8, 1.0, 9.6, [[.45, 3, 2], [1.4, 1, 2]], { cham: [[0, .4, .5]] })],
    en: { "TÁT VÀO KHUNG!": "CLAW THE FRAME!", "VỒ TỚI!": "POUNCE!", "GẦM!": "ROAR!", "LUỒN QUA DÂY!": "SLIP PAST THE ROPES!", "CẮT DÂY CHIÊNG!": "CUT THE GONG CORD!", "VỒ ĐỔ BẪY!": "BRING IT DOWN!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, hat_, tra, lien, giu, laoX, may, xoayM, meoO, chay, cu, cuNang, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, vang, ngaM, truot, ngoi, chot,
        C, K: CAM, quad, burst, splash, ripple, glow, hat, beam, slash, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, doan } = S;
      const TRE = [.74, .66, .34], DAT = [.66, .54, .42], THUNG = [.80, .66, .42];
      const nga = (x = -8, y = 0) => { vang(x, y); ngaM(x, y); };
      /** place the machine and rope pullers (lang: villager list, none by default) */
      const may_ = (x, o = {}) => { bo(x, { ...o, b: { xep: o.xep, khongDay: !!o.khongDay } }); S.A.lang = o.lang || []; };
      /** three people around the machine; st[i]: keo | ngoi | chay */
      const phe = (x, st = ["keo", "keo", "keo"], o = {}) => [[x + 1.6, -4.4], [x + .2, 5.4], [x + 4.6, 2.6]].map(([px, py], i) => ({ i, x: px, y: py, a: ang(x - px, -py), st: st[i], so: o.so || 0 }));
      const vo = (x, y, n = 30) => { burst(x, y, 1.6, n, TRE, { v: 10, up: 1.4, s: .26, l: .9, g: -12 }); burst(x, y, .6, n >> 1, DAT, { v: 6, s: .35, l: .7, g: -6 }); };
      /** log rolling along row y, q: 0 at the machine, 1 at the tiger */
      const go = (i, y, q, x0 = 5) => S.A.h.push({ id: 30 + i, k: "duong", src: "go", x: x0, y, a: -PH, r: 14, w: 1, t: .45 + .55 * q, T: 1, on: false });
      /** spike cluster: q 0..1 the ground cracks, past 1 they stab up */
      const chong = (i, x, y, q) => S.A.h.push({ id: 50 + i, k: "tron", src: "chong", x, y, r: 1.6, t: q, T: 1, no: q > 1 });
      const phanLuoi = { dau: (x, u) => { may_(x, { st: "luoi", loai: "dan", k: u, lang: phe(x) }); }, nem: x => may_(x, { st: "luoi", loai: "dan", k: 1, fired: true, lang: phe(x) }), no: () => { ke("ra", { loai: "dan" }); tieng("laotoi", .7, 1.3); } };

      return {
        /* entrance: the collapsed machine is hauled upright by ropes, the gong rings */
        ra: w => { const u = ease(w / 1.3); may_(4.4, { st: w > 1.7 ? "chieng" : "nghi", loai: w > 1.7 ? "song" : "", k: 1, xep: 1.3 * (1 - u) + .15 * sin(w * 16) * (1 - u), lang: phe(4.4) }); if (w < 1.3 && random() < .5) hat(4.4 + rnd(2), rnd(2), .2, rnd(1), rnd(1), 2, DAT, .35, .7, -5); for (const s of [.3, .7, 1.1]) if (qua(s)) { tieng("songda", .6, 1.6); CAM.sh = .3; } if (qua(3.35)) { tieng("damda", 1, .5); song(4.4, 0, 1); keu(.6); } },

        hoi: {
          baycop_sap: [
            // sharp bamboo screen slams down right where you stand, twice: sidestep both ways
            ne("ngang", { xa: 2.6, may: u => may("a", [-9 + u, -4.6, 1.4 + u], [0, 0, 2.4], 62, { net: .05 }), dan: u => { may_(3.4, { st: "sap", loai: "dam", k: u, z: 3.6 * ease(u), lang: phe(3.4) }); if (qua(.2)) { ke("bao", { loai: "dam" }); tieng("damda", .7, .8); } }, toi: q => { const w = ease(min(1, q * 1.4)); may_(lerp(3.4, -4, w), { st: "sap", loai: "dam", k: 1, fired: q > .8, z: q < .7 ? 3.8 : 3.8 * (1 - (q - .7) / .3), lang: phe(3.4) }); quad(1, -4, 0, .1, 3, 3.2, .06, C.sanho, .4 + .5 * q, true); }, qua: T => { may_(-4, { st: "met", xep: .5, lang: phe(3.4) }); if (qua(0)) { ke("ra", { loai: "dam" }); vo(-4, 0); tieng("songda", 1, .8); CAM.sh = .8; } } }),
            ne("lui", { xm: -2.8, xa: 2.8, dan: u => may_(0, { st: "sap", loai: "dam", k: u, z: 3 * ease(u), lang: phe(3.4) }), toi: q => { may_(lerp(0, -2.8, ease(q)), { st: "sap", loai: "dam", k: 1, z: 4.2 * (1 - q ** 3), lang: phe(3.4) }); quad(1, -2.8, 0, .1, 3, 3.2, .06, C.sanho, .5 + .4 * q, true); }, qua: T => { may_(-2.8, { st: "met", xep: .7, lang: phe(3.4) }); if (qua(0)) { ke("ra", { loai: "dam" }); vo(-2.8, 0, 40); tieng("songda", 1, .7); CAM.sh = 1; } } }),
            lien({ x: 2.6, lia: true, cho: () => may_(2.6, { st: "met", xep: .6, lang: phe(3.4) }) })],

          baycop_go: [
            // rolling logs: row after row
            ne("nhay", { dan: u => { may_(6, { st: "go", loai: "net", k: u, lang: phe(6) }); for (let i = 0; i < 3; i++) if (u > .25 * i) go(i, -2.4 + 2.4 * i, 0); if (qua(.2)) { ke("bao", { loai: "net" }); tieng("truot", .9, .6); } }, toi: q => { may_(6, { st: "go", loai: "net", k: 1, fired: true, lang: phe(6) }); go(1, 0, .02 + .98 * Math.sqrt(q * 9 / 14), 5); go(0, -2.4, q * .8); }, qua: T => { may_(6, { st: "go", loai: "net", k: 1, fired: true, lang: phe(6) }); go(1, 0, min(1, .8 + T * .5)); go(0, -2.4, min(1, .8 + T * .5)); if (qua(0)) { ke("ra", { loai: "net" }); tieng("songda", .7, 1.2); } } }),
            ne("nhay", { may: u => may("a", [-7.4, -8.6 + u, 5.2], [-.6, 0, .6], 58, { net: 0 }), toi: q => { may_(6, { st: "go", loai: "net", k: 1, fired: true, lang: phe(6) }); for (let i = 0; i < 3; i++) go(i, -1.8 + 1.8 * i, clamp((.02 + .98 * Math.sqrt(q * 9 / 14)) * (i === 1 ? 1 : .9))); }, qua: T => { may_(6, { st: "met", lang: phe(6) }); for (let i = 0; i < 3; i++) go(i, -1.8 + 1.8 * i, min(1, .8 + T * .5)); } }),
            // one long pounce over the log pile to the frame
            () => { const x = 3.6; if (S.s.cho) { may_(x, { st: "met", xep: .4, lang: phe(x) }); go(0, -2.6, 1); go(1, 2.4, 1); meoO(-5.2, 0, 0, PH, { p: { ...S.TU.thu(1.5 * S.s.q), sq: .82 - .1 * S.s.q } }); chuanBi(); may("v", [-8.8 + S.s.q, -2.2, .7], [x, 0, 1.6], 56 - 8 * S.s.q, { lia: .4, net: .1 }); return; }
              if (S.s.hong) { may_(x, { st: "chieng", loai: "song", k: 1, lang: phe(x) }); nga(-9, 0); return; }
              const u = doan(S.s.t, 0, .3), w = out(doan(S.s.t, .3, 1.5)); if (qua(.3)) { cuNang(x - 1.6, -.4, 2.0, mauKhi(), 1.2); slash(x - 1.8, -1, 2.2, 2.2, .7, C.kim); vo(x - 1.4, 0, 44); tieng("trungnang", .9, .8); } may_(x + 1.2 * w, { st: "loang", xep: .4 + .4 * sin(PI * w), lang: phe(x) }); if (S.s.t < .3) { meoO(lerp(-5.2, x - 2.2, u), -.2, 3.4 * sin(PI * u) * (1 - .4 * u), PH, { p: S.TU.bay }); vet(0, lerp(-5.2, x - 2.2, u), -.2, 2, .7, mauKhi()); vach(1, 1); } else meoO(x - 2.2 - 2.4 * w, -.6, 1.4 * sin(PI * w), PH, w < 1 ? { p: S.TU.da, spin: -TAU * ease(w) } : { p: S.TU.dap }); may("w", [-3.6 + 1.6 * u, -7.4, 1.4], [lerp(-1, x - 1, u), 0, 2], 60, { lia: .14, net: .03, nghieng: .07 * (1 - w) }); },
          ],

          baycop_luoi: [tra(0, phanLuoi), tra(1, phanLuoi),
            // three nets cast at once, roar to blow them back
            () => { const x = 4.4, L = (e, z) => { for (let i = -1; i <= 1; i++) dan(e, i * (.9 + .25 * e), z + .2 * i, -PH, false, 1.4); }; if (S.s.cho) { const q = S.s.dan ? 0 : S.s.q; may_(x, { st: "luoi", loai: "dan", k: 1, fired: q > .05, lang: phe(x) }); L(lerp(x - 2, -2.4, q), 2.6 - 1.2 * q); meoO(-4.6, 0, 0, PH, { p: { ...S.TU.thu(1.2 * S.s.q), nod: .25 } }); chuanBi(); may("g", [-8.4, -3.2, 1.0 + .4 * q], [0, 0, 1.6], 60 - 4 * q, { lia: .35, net: .08 }); return; }
              if (S.s.hong) { may_(x, { st: "luoi", loai: "dan", k: 1, fired: true, lang: phe(x) }); L(lerp(-2.4, -6, doan(S.s.t, 0, .3)), 1.3); nga(-8.4, 0); return; }
              const u = out(doan(S.s.t, .1, .7)); if (qua(.1)) { tieng("gamrong", 1, 1.3); CAM.sh = .8; } if (S.s.t > .1 && S.s.t < 1) { for (let i = 0; i < 3; i++) song(-4, 0, 1 + 12 * max(0, S.s.t - .1 - .14 * i)); } meoO(-4.6, 0, 0, PH, { p: { ...S.TU.quy, nod: -.45, puff: 1.6 } });
              if (u < 1) L(lerp(-2.4, x - .5, u), 1.4 + 1.6 * u); if (qua(.7)) { cuNang(x - 1, 0, 2.4, C.kim, 1.1); vo(x, 0, 30); tieng("trungnang", .8, 1.1); } may_(x + 1.6 * out(doan(S.s.t, .7, 1.6)), { st: S.s.t > .7 ? "loang" : "luoi", loai: "dan", k: 1, lang: phe(x, S.s.t > .7 ? ["keo", "ngoi", "keo"] : undefined) }); may("h", [-6.8 - u, -6.0, 1.6 + .6 * u], [lerp(-2.6, 1.4, u), 0, 1.6], 64, { lia: .14, net: .03 }); }],

          baycop_chong: [
            // spikes erupt in clusters underfoot, spring high into the air
            ne("len", { nz: 2.4, dan: u => { may_(5.4, { st: "chong", loai: "mua", k: u, lang: phe(5.4) }); for (let i = 0; i < 5; i++) if (u > .16 * i) chong(i, 2.4 - 1.6 * i, .5 * sin(i * 2), .45 * u); if (qua(.2)) { ke("bao", { loai: "mua" }); tieng("damda", .7, 1.2); } }, toi: q => { may_(5.4, { st: "chong", loai: "mua", k: 1, fired: true, lang: phe(5.4) }); for (let i = 0; i < 5; i++) chong(i, 2.4 - 1.6 * i, .5 * sin(i * 2), .5 + .5 * q + (i < 4 && q > .3 + .2 * i ? .2 : 0)); quad(1, -4, 0, .1, 3, 3.2, .06, C.sanho, .4 + .5 * q, true); }, qua: T => { may_(5.4, { st: "met", lang: phe(5.4) }); for (let i = 0; i < 7; i++) chong(i, i < 5 ? 2.4 - 1.6 * i : -4 + (i - 5.5) * 2, i < 5 ? .5 * sin(i * 2) : 1.6, 1.05 + min(.14, T * .2)); if (qua(0)) { ke("ra", { loai: "mua" }); vo(-4, 0); tieng("songda", .9, 1.4); } } }),
            laoX()],

          baycop_chieng: [
            // the gong strikes once, a wave sweeps along the ground
            ne("nhay", { may: u => may("a", [-6.4, -5.6 - u, .9], [2.6, 0, 3.0 + u], 66, { net: .05, nghieng: -.07 }), dan: u => { may_(4.6, { st: "chieng", loai: "song", k: u, lang: phe(4.6) }); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("hien", .9, .4); } glow(4.6, -.2, 5.2, 1 + 2.4 * u, C.kim, u); }, toi: q => { may_(4.6, { st: "chieng", loai: "song", k: 1, fired: true, lang: phe(4.6) }); song(4.6, 0, lerp(1, 8.6, q)); }, qua: T => { may_(4.6, { st: "chieng", loai: "song", k: 1, fired: true, lang: phe(4.6) }); song(4.6, 0, 8.6 + 10 * T); if (qua(0)) { ke("ra", { loai: "song", r: 9 }); tieng("damda", 1, .5); CAM.sh = .6; } } }),
            // stalk low through the pounding gongs, getting closer with every beat you stay up
            giu({ mx: -3, tx: .6, Rm: 9.4, boss: u => { may_(4.6, { st: "chieng", loai: "song", k: 1, fired: u > .3, lang: phe(4.6) }); for (let i = 0; i < 3; i++) if (u > .25 * i) song(4.6, 0, 1 + 12 * ((u - .25 * i) % .75)); if (qua(.4)) tieng("damda", .9, .5); }, ep: q => { may_(4.6, { st: "chieng", loai: "song", k: 1, fired: true, lang: phe(4.6) }); for (let i = 0; i < 4; i++) song(4.6, 0, 1 + ((S.t * 7 + i * 2.6) % 10.4)); CAM.sh = max(CAM.sh, .1 + .2 * q); quad(1, -3, 0, .1, 1, 1 + 2 * q, .05, mauKhi(), q, true); }, vo: u => { may_(4.6 + u, { st: "loang", xep: .5 * u, lang: phe(4.6) }); if (qua(.15)) { tieng("gamrong", 1, 1.2); song(-3, 0, 2); vo(4.6, 0, 26); } } }),
            hat_({ x: 3.6, cho: () => may_(3.6, { st: "met", xep: .4, lang: phe(4.6) }) }), () => S.nen()],
        },

        ket: [
          // 1. three rope pullers run across in front: slip through without touching anyone
          () => { const bx = 5, P = (w = 0) => [0, 1, 2].map(i => { const x = -2 + 2 * i, y = (i % 2 ? -1 : 1) * (3.4 - .6 * sin(w * 3 + i)); return { i, x, y, a: ang(bx - x, -y), st: "keo" }; }); const boss = o => may_(bx, { st: "sap", loai: "dam", k: 1, z: 1.4, lang: P(S.t), ...o });
            if (S.s.cho) { boss(); for (let i = 0; i < 3; i++) beam(-2 + 2 * i, (i % 2 ? -1 : 1) * 3.2, 1, bx, 0, 3.4, .03, THUNG); meoO(-6 - (S.s.dan ? 1 - ease(S.s.t / 1.4) : 0), 0, 0, PH, { p: { ...S.TU.thu(1.2 * S.s.q), pitch: .9, sq: .72 } }); chuanBi(); may("a", [-10 + 2 * S.s.q, -1.6 + .5 * sin(S.t * .6), 2.6 - 1.4 * S.s.q], [1, 0, 1.6], 58, { lia: .4, net: .04 }); return; }
            if (S.s.hong) { truot(() => boss(), -9); return; }
            const u = doan(S.s.t, 0, 1.1); boss({ st: "met", z: 0 }); const x = lerp(-6, .8, ease(u)), y = 1.1 * sin(u * PI * 3) * (1 - u * .4); meoO(x, y, 0, PH + .6 * cos(u * PI * 3) * (1 - u), u < 1 ? { st: "di", spd: 11, p: { pitch: 1.1, sq: .7 } } : { p: S.TU.quy }); if (u < 1) vet(0, x - .5, y, .7, .4, mauKhi()); if (qua(.1)) tieng("ne", 1, .9); if (qua(.6)) tieng("ne", .8, 1.2); may("b", [x - 4.6, -5.6, 2.2 - u], [x + 1.2, 0, 1.2], 62, { lia: .2, net: .05, nghieng: .06 * sin(u * PI * 3) }); },
          // 2. sit still in the clearing, claws sheathed: one by one they let go and the machine slackens
          () => { const q = S.s.hong ? 1 : S.s.dan ? 0 : S.s.q, x = 4.6, st = [0, 1, 2].map(i => !S.s.cho && !S.s.hong || q > .3 * (i + 1) ? "ngoi" : "keo"); const boss = () => may_(x, { st: "yen", xep: S.s.cho ? .8 * q : .85, lang: phe(x, st, { so: q < .9 ? 1 : 0 }) });
            if (S.s.hong) { truot(() => may_(x, { st: "chieng", loai: "song", k: 1, lang: phe(x, ["chay", "chay", "chay"]) }), -6); return; }
            boss(); meoO(.4, -1.4, 0, PH + .5, { st: "ngoi", p: { eye: 1 - .9 * q, nod: .1 + .1 * q, ear: .2 } }); if (S.s.k.held) for (let i = 0; i < 3; i++) if (random() < .06) hat(.4 + rnd(4), -1.4 + rnd(3), .5 + random() * 1.6, rnd(.3), rnd(.3), .2, [.75, 1, .45], .14, 2.2, 0, 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + S.t * .6, r = 5 - 3.8 * q; glow(.4 + cos(a) * r, -1.4 + sin(a) * r, 1 + .4 * sin(S.t * 2 + i), .5 + .3 * q, [.8, 1, .4], .8); }
            if (!S.s.cho) for (let i = 0; i < 3; i++) if (qua(.1 + .15 * i)) tieng("hien", .5, 1.2 + .15 * i);
            may("c", [-2.2 + 1.4 * q, -8.6 + 1.6 * q, 3.6 - 2 * q], [1.8, .2, 1.2], 54 - 4 * q, { lia: .7, net: .1 }); },
          // 3. one claw swipe cuts the gong cord: the gong drops to the ground
          () => { const x = 4.6, lg = phe(x, ["ngoi", "ngoi", "ngoi"]); const boss = o => may_(x, { st: "yen", xep: .85, lang: lg, khongDay: true, ...o });
            if (S.s.cho) { boss(); glow(x, -.2, 4.6, 1 + 1.6 * S.s.q, C.kim, .8); meoO(.4, -1, 0, PH + .15, { p: S.TU.thu(1.3 * S.s.q) }); chuanBi(); may("d", [-3.2, -5.2, .7], [x, 0, 3.0], 58, { lia: .45, net: .08, nghieng: .06 }); return; }
            if (S.s.hong) { truot(() => boss({ st: "chieng", loai: "song", k: 1 }), -5); return; }
            const u = doan(S.s.t, 0, .2), w = doan(S.s.t, .2, 1.0); boss({ st: "loang", xep: .85 + .15 * w }); if (qua(.2)) { slash(x, -1, 4.4, 2.4, -.5, C.kim); cu(x, -.6, 4.4, C.kim, 1.2); tieng("cao2", 1, 1.4); } if (qua(1.0)) { tieng("damda", 1, .45); song(x - 2.4, -1.6, 1); vo(x - 2.4, -1.6, 16); CAM.sh = .7; } if (S.s.t > 1) song(x - 2.4, -1.6, 1 + 9 * (S.s.t - 1));
            const gz = w < 1 ? max(.3, 4.4 * (1 - w * w)) : .3; glow(x - 2.4 * w, -1.6 * w, gz, 2.2, C.kim, .9); meoO(lerp(.4, x - 1.4, ease(u)) - 2.6 * out(doan(S.s.t, .3, 1.1)), -1, 4.2 * sin(PI * doan(S.s.t, 0, .9)), PH, S.s.t < .2 ? { p: S.TU.vung } : S.s.t < .9 ? { p: S.TU.da, spin: -TAU * ease(doan(S.s.t, .25, .85)) } : { p: S.TU.dap }); may("e", [-3.6, -6.6, 1.0], [x - 1.6, 0, lerp(4, 1.2, ease(w))], 62, { lia: .2, net: .05 }); },
          // 4. pounce from high up and topple the machine, then step back three paces and sit facing away; the five-tiger painting in the shrine turns to look
          () => { const x = 4.6, lg = phe(x, ["ngoi", "ngoi", "ngoi"], { so: 1 }); const boss = o => may_(x, { st: "yen", xep: .9, lang: lg, khongDay: true, ...o });
            if (S.s.cho) { boss({ st: "loang" }); meoO(-2.2, 0, 0, PH, { p: { ...S.TU.thu(1.6 * S.s.q), sq: .8 - .12 * S.s.q, nod: -.25 } }); chuanBi(); may("f", [-6 + .8 * S.s.q, -3.0, .6], [x, 0, 2.6], 58 - 6 * S.s.q, { lia: .45, net: .1, nghieng: -.06 * S.s.q }); return; }
            if (S.s.hong) { truot(() => boss({ st: "chieng", loai: "song", k: 1 }), -7); return; }
            const u = S.s.t;
            if (u < .45) { const w = u / .45; boss(); meoO(lerp(-2.2, x, w), 0, 5.6 * sin(PI * w * .8), PH, { p: S.TU.bo }); vet(0, lerp(-2.4, x - .3, w), 0, 5.4 * sin(PI * w * .8) + .3, .9, mauKhi()); vach(1, 1); may("g", [-2, -8.2, 1.4], [2.4, 0, 3], 66, { net: 0, nghieng: .07 }); return; }
            const v = u - 1.4, lui = ease(doan(u, 2.6, 4.6)), xc = x - 2.4 - 4.2 * lui; if (qua(.45)) { chot(x, -.3, 2, 1.5); vo(x, 0, 70); tieng("songda", 1, .6); CAM.sh = 1; }
            may_(x, { st: "yen", xep: .9 + .75 * out(doan(u, .45, 1.1)), khongDay: true, lang: phe(x, ["ngoi", "ngoi", "ngoi"], { so: u < 5.2 ? 1 : 0 }) });
            if (u < 2.6) { meoO(x - 2.4 * out(doan(u, .5, 1.2)), 0, 2.4 * (1 - out(doan(u, .45, 1.0))), PH, { p: u < 1.0 ? S.TU.dap : S.TU.quy }); may("h", [x - 4.4 - v * .3, -7.4, 2.4], [x, .4, 1.2], 56, { lia: .2, net: .1 }); return; }
            if (u < 4.8) { meoO(xc, 0, 0, PH, { st: "di", spd: -2.2 }); for (let i = 0; i < 3; i++) if (qua(2.8 + .6 * i)) tieng("dap", .5, .8); may("i", [xc - 1, -7.6, 1.8], [xc + 3.2, .6, 1.1], 52, { lia: .6, net: .2 }); return; }
            ngoi(xc, 0, 0, lerp(PH, -.35, ease(doan(u, 4.9, 5.7))), u - 4.8, 0);
            for (let i = 0; i < 6; i++) { const e = ease(doan(u, 5.4 + .2 * i, 6.6 + .2 * i)), a = i * TAU / 6 + u * .5; glow(xc + cos(a) * lerp(6, 1.1, e), sin(a) * lerp(6, 1.1, e), 1 + .5 * sin(u * 1.6 + i), .7, [.8, 1, .4], .85 * e); }
            const tr = ease(doan(u, 7.1, 7.9)); if (qua(7.1)) tieng("gamrong", .4, 1.7); if (tr > 0) for (let i = 0; i < 5; i++) glow(-19.5 + .7 * (i - 2), 14.4, 1.5 + (i % 2) * .5, 2.2 * tr, [[1, .8, .3], [1, 1, 1], [.4, .65, 1], [1, .35, .25], [1, .8, .4]][i], .85);
            if (u < 6.9) may("j", [xc + 1.6, -6.4, 1.3], [xc + 1.2, .2, 1.0], 48, { lia: .8, net: .25 }); else xoayM("l", [xc - 3.4, 3.6, 1.2], -.05 + .1 * (u - 6.9), 13 + (u - 6.9), 3.2 + .7 * (u - 6.9), 54, { lia: 1.1, net: .05 });
          },
        ],
      };
    },
  });

  /* ============================================================ Ma Trành
     sleeve → ghost lantern → standing behind you → leading people to the cliff → borrowed faces. Finish: stand still and check shadows, pounce the one without a shadow, dodge the lantern storm, swat the lamp down; the faces return and the soul remembers its name. */
  R.them("matranh", {
    kt: { R: .8, H: 1.6, Z: .35, X: 1.9, M: 2.45, xa: 5.2, khi: 2.4, nz: 2.0, dan: "denma" },
    hoi: [
      { id: "matranh_vuot", pha: 1, mau: .16, nhip: [GAT(1.4), LACH(.12), LIEN("TÁT LIỀN!")] },
      { id: "matranh_den", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("TÁT TRẢ ĐÈN!")] },
      { id: "matranh_an", pha: 2, mau: .16, nhip: [NE(2.1, "QUAY PHẮT LẠI!"), XOAY] },
      { id: "matranh_dan", pha: 2, mau: .17, nhip: [K("NHẢY CHẶN ĐẦU!", 1.9, .95, 1.7, [[.4, 1.5, 1]], { cham: [[0, .3, .5]], hut: .2 }), GIU(.3), K("VỒ NGỌN ĐÈN!", .4, .95, 2.3, [[.24, 5, 2]], { cham: [[0, .22, .5]], hut: .2 })] },
      { id: "matranh_muon", pha: 3, mau: .19, nhip: [J("KẺ KHÔNG CÓ BÓNG!", 2.4, 1.0, 1.8, [[.34, 3, 2]], { cham: [[0, .3, .5]], hut: .2 }), HAT, NEN] },
    ],
    ket: [TICH(2.6, .5), CK("J", "VỒ KẺ MƯỢN MẶT!", .6, 1.0, 1.5, [[.3, 2, 2]]), CK("L", "LÁCH BÃO ĐÈN!", .5, .95, 1.5), CK("K", "TÁT RƠI ĐÈN!", .7, 1.0, 9.6, [[.26, 3, 2], [1.3, 1, 2]], { cham: [[0, .22, .5]] })],
    en: { "TÁT LIỀN!": "CLAW AWAY!", "TÁT TRẢ ĐÈN!": "SWAT THE LANTERN BACK!", "QUAY PHẮT LẠI!": "WHIP AROUND!", "NHẢY CHẶN ĐẦU!": "LEAP IN THE WAY!", "VỒ NGỌN ĐÈN!": "POUNCE THE LANTERN!", "KẺ KHÔNG CÓ BÓNG!": "THE ONE WITH NO SHADOW!", "VỒ KẺ MƯỢN MẶT!": "POUNCE THE FACE THIEF!", "LÁCH BÃO ĐÈN!": "WEAVE THE LANTERNS!", "TÁT RƠI ĐÈN!": "KNOCK THE LANTERN DOWN!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, hat_, tra, lien, chuong, gat, giu, xoay, canMat, may, xoayM, meoO, chay, cu, cuNang, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, vang, ngaM, truot, ngoi, chot,
        C, K: CAM, quad, burst, splash, ripple, glow, hat, beam, slash, tieng, flash, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, doan } = S;
      const MA = [.55, .86, 1], AM = [1, .85, .6];
      const nga = (x = -8, y = 0) => { vang(x, y); ngaM(x, y); };
      /** place the ghost; o.lang: villagers, o.an: fade into darkness 0..1, o.mat: wearing a human face */
      const ma = (x, o = {}) => { bo(x, { ...o, b: { an: o.an || 0, mat: !!o.mat, khongLang: false, cuiDau: o.cuiDau, tay: o.tay } }); S.A.lang = o.lang || []; };
      const nguoi = (i, x, y, a, st = "theo", o = {}) => ({ i, x, y, a, st, ...o });
      const den = (x, y, z, a = -PH, k = 1.1) => dan(x, y, z, a, false, k);
      const toe = (x, y, z, n = 26) => { burst(x, y, z, n, MA, { v: 7, s: .22, l: .8, g: -3 }); quad(1, x, y, z, .4, 4, .35, MA, .8); };
      const tayAo = { toi: (x, u) => ma(x, { st: "vuot", loai: "quat", k: u }), dom: (x, i, k, f) => ma(x, { st: "vuot", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1, z: .35 + .3 * (i % 2) }), no: i => { ke("ra", { loai: "quat", s: i % 2 ? -1 : 1, r: 5 }); tieng("ne", .9, .7); } };
      const nemDen = { dau: (x, u) => { ma(x, { st: "den", loai: "dan", k: u }); for (let i = 0; i < 3; i++) if (u > .2 * i) den(x - 1.4, -2 + 2 * i, 2 + .3 * i + .2 * sin(S.t * 4 + i)); }, nem: x => ma(x, { st: "den", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("hien", .7, 1.3); } };

      return {
        /* entrance: a lamp moves in the dark, a white robe appears around it, then it turns its face */
        ra: w => { const u = ease(w / 1.4), x = lerp(9, 4.4, u); ma(x, { st: w > 1.6 ? "gam" : "yen", an: .96 * (1 - ease(doan(w, .5, 1.4))), a: lerp(0, -PH, ease(doan(w, 1.0, 1.6))) }); if (w < 1.3) den(x - .5, -.4, 1.6 + .25 * sin(w * 7), -PH, 1.3); if (qua(.4)) tieng("hien", .6, .5); if (qua(2.4)) tieng("dap", .5, 1.6); if (qua(2.75)) tieng("dap", .5, 1.6); if (qua(3.35)) keu(.6); },

        hoi: {
          matranh_vuot: [gat(0, tayAo), gat(1, tayAo), lien({ cho: () => ma(2.9, { st: "met" }) })],

          matranh_den: [tra(0, nemDen), tra(1, nemDen), tra(2, nemDen), chuong({ cho: x => ma(x, { st: "loang" }), no: H => toe(...H, 50) })],

          matranh_an: [
            // the lamp goes out; it reappears right behind you
            () => { const h = S.s.dan ? S.s.t / S.s.nh.vao : 1; if (S.s.cho) { if (S.s.dan && h < .5) { ma(3, { st: "an", loai: "kin", k: h * 2, an: ease(h * 2) * .97 }); meoO(-1, 0, 0, PH, { p: S.TU.khoe }); if (qua(.2)) { ke("bao", { loai: "kin" }); tieng("hien", .9, .45); } may("a", [-6.2, -5.4, 1.6], [1, 0, 1.8], 58, { net: .1 }); return; } const q = S.s.dan ? 0 : S.s.q; ma(-3.8, { st: "an", loai: "quat", k: q, a: PH, an: .97 * (1 - doan(h, .5, 1)) }); meoO(-1, 0, 0, PH - .35 * q, { p: { ...S.TU.thu(1.2 * q), nod: -.15 } }); den(-3.2, -.7, 2.6, PH, 1 + .6 * q); khi(-1, 0, -.1, 1.5, mauKhi(), .3 + .5 * q); may("b", [1.8 - .9 * q, -2.4, 1.3 + .2 * q], [-3.2, 0, 2.2], 54 - 8 * q, { lia: .6, net: .16, nghieng: .09 * q }); return; }
              if (S.s.hong) { ma(-3, { st: "an", loai: "quat", k: 1, fired: true, a: PH }); nga(6, 0); return; }
              const u = out(S.s.t / .5); if (qua(0)) { tieng("gamrong", .8, 1.6); cu(-2.4, -.3, 2, C.kem, 1.1); tieng("trungnang", .7, 1.3); CAM.sh = .5; } ma(lerp(-3.4, 3, ease(doan(S.s.t, .1, 1.0))), { st: "loang", a: PH - PI * ease(doan(S.s.t, .1, 1.0)), z: .35 + 1.6 * sin(PI * doan(S.s.t, .1, 1.0)) }); meoO(-1 - .2 * u, 0, 0, lerp(PH - .35, -PH, u) + PI * ease(doan(S.s.t, .7, 1.1)), { p: S.TU.vung }); slash(-2, -.8, 1.8, 1.6 * (1 - u), .4, C.kim); may("c", [-3.6 - u, -5.4, 1.4], [-.6, 0, 1.6], 62, { lia: .2, net: .05, nghieng: -.07 * (1 - u) }); },
            xoay],

          matranh_dan: [
            // three people follow the lamp to the cliff edge: leap over and land in front of them
            () => { const x = 8.2, P = (tien, st = "theo") => [0, 1, 2].map(i => nguoi(i, tien - .9 * (i % 2), -1.8 + 1.8 * i, st === "chay" ? -PH : PH, st)); if (S.s.cho) { const d = S.s.dan ? S.s.t : S.s.nh.vao + S.s.q, tien = min(4.6, -1 + 1.9 * d); ma(x, { st: "dan", loai: "goi", k: 1, fired: true, a: -PH, lang: P(tien) }); meoO(-6, -3, 0, PH + .3, { p: { ...S.TU.thu(1.4 * S.s.q), sq: .84 } }); chuanBi(); if (qua(.3)) { ke("bao", { loai: "goi" }); tieng("hien", .8, .7); } may("a", [-10, -7.4, 3.8 - S.s.q], [2.6, 0, 1.0], 58, { lia: .5, net: .04 }); return; }
              if (S.s.hong) { ma(x + 2 * S.s.t, { st: "dan", loai: "goi", k: 1, fired: true, lang: P(4.6 + 2.2 * S.s.t) }); nga(-9, -3); return; }
              const u = doan(S.s.t, 0, .4); ma(x, { st: S.s.t > .4 ? "loang" : "dan", loai: "goi", k: 1, lang: P(4.6 - 1.2 * ease(doan(S.s.t, .5, 1.6)), S.s.t > .5 ? "chay" : "theo") }); meoO(lerp(-6, 5.9, ease(u)), lerp(-3, 0, u), 4.2 * sin(PI * u), lerp(PH, -PH, ease(doan(S.s.t, .2, .5))), u < 1 ? { p: S.TU.bay } : { p: S.TU.dap }); if (u < 1) vet(0, lerp(-6, 5.6, ease(u)), lerp(-3, 0, u), 4.2 * sin(PI * u) + .5, .6, mauKhi()); if (qua(.4)) { tieng("damda", 1, .9); cuNang(5.9, 0, .5, mauKhi(), .8); song(5.9, 0, 1); } may("b", [1.6, -8.6, 2.2], [4.6, 0, 1.4], 62, { lia: .25, net: .04 }); },
            // stand still before them: they see a real tiger and run home
            giu({ mx: 1.4, tx: 1.4, Rm: 9, p: { pitch: .1, sq: 1.06, nod: -.2, f1: -.2, f2: .2 }, boss: u => { ma(7.6, { st: "dan", loai: "goi", k: 1, fired: true, lang: [0, 1, 2].map(i => nguoi(i, -5 + 4 * u - .8 * (i % 2), -2 + 2 * i, PH)) }); if (qua(.3)) tieng("hien", .8, .9); }, ep: q => { ma(7.6, { st: "dan", loai: "goi", k: 1, fired: true, lang: [0, 1, 2].map(i => q > .28 * (i + 1) ? nguoi(i, -1 - 1.2 * q, -2.4 + 2.4 * i, -PH) : nguoi(i, -1.2 - .8 * (i % 2), -2 + 2 * i, PH, "theo", { so: 1 })) }); for (let i = 0; i < 3; i++) if (random() < .3) hat(7 - 8 * random(), rnd(1), 2.6, -5, rnd(1), 0, AM, .14, .6, 0, 0); }, vo: u => { ma(7.6 + u, { st: "loang", lang: [0, 1, 2].map(i => nguoi(i, -2.2 - 9 * u, -2.4 + 2.4 * i, -PH, "chay")) }); if (qua(.12)) { tieng("nhay", .9, 1.3); quad(3, 1.4, 0, 1.3, .5, 5, .6, C.ngoc, .8); } } }),
            // the ghost loses its people and raises the lamp high: pounce up to grab it
            () => { const x = 4.4, z = 2.6; if (S.s.cho) { ma(x, { st: "den", loai: "dan", k: 1, z, a: -PH }); den(x - 1.4, -.5, z + 2.6 + .2 * sin(S.t * 5), -PH, 1.8); meoO(-3.4, 0, 0, PH, { p: S.TU.thu(1.4 * S.s.q) }); chuanBi(); may("c", [-6.4, -3.4, .6], [x - 1, 0, 3.6], 60 - 6 * S.s.q, { lia: .4, net: .08, nghieng: -.07 }); return; }
              if (S.s.hong) { ma(x, { st: "den", loai: "dan", k: 1, fired: true, z }); den(lerp(x - 1.4, -7, doan(S.s.t, 0, .35)), 0, lerp(z + 2.6, .8, doan(S.s.t, 0, .35)), -PH, 1.8); nga(-8, 0); return; }
              const u = doan(S.s.t, 0, .24), w = out(doan(S.s.t, .24, 1.3)); if (qua(.24)) { cuNang(x - 1.4, -.5, z + 2.4, C.kim, 1.3); toe(x - 1.4, -.5, z + 2.4, 46); tieng("trungnang", 1, 1); } ma(x + 1.4 * w, { st: "choang", z: z * (1 - w) + .1, a: -PH, lat: -.6 * sin(PI * w) }); meoO(lerp(-3.4, x - 2.2, u) - 1.6 * w, -.5, lerp(0, z + 1.8, u) * (1 - w * w), PH, w > .95 ? { p: S.TU.dap } : { p: S.TU.vung }); if (S.s.t < .24) vach(1, 1); may("d", [-3.8, -6.6, 1.6], [x - 1.2, 0, lerp(3.8, 1.8, w)], 60, { lia: .14, net: .04, nghieng: .08 * (1 - w) }); },
          ],

          matranh_muon: [
            // five identical people circle the tiger: look at the ground, one has no shadow
            () => { const ke_ = 3, goc = i => i * TAU / 5 + .35, vong = (quay, o = {}) => [0, 1, 2, 3, 4].map(i => { const a = goc(i) + quay, x = -.6 + cos(a) * 4.2, y = sin(a) * 4.2; return nguoi(i, x, y, ang(-.6 - x, -y), "dung", { ma: i === ke_, ...o[i] }); }); const quayT = S.s.cho ? (S.s.dan ? -1.6 * (1 - ease(S.s.t / S.s.nh.vao)) : 0) : 0, a3 = goc(ke_), gx = -.6 + cos(a3) * 4.2, gy = sin(a3) * 4.2;
              if (S.s.cho) { ma(gx, { st: "muon", loai: "goi", k: 1, fired: true, lang: vong(quayT) }); const q = S.s.dan ? 0 : S.s.q; meoO(-.6, 0, 0, lerp(PH, ang(gx + .6, gy), q) + .7 * sin(S.t * 2) * (1 - q), { p: S.TU.thu(1.3 * q) }); chuanBi(); if (qua(.3)) { ke("bao", { loai: "goi" }); tieng("hien", .9, .6); } may("a", [-.6 - 1.4, -6.4 - 2 * (1 - q), 8 - 4 * q], [-.6, 0, .5], 56, { lia: .6, net: 0 }); return; }
              if (S.s.hong) { ma(gx, { st: "muon", loai: "goi", k: 1, lang: vong(0, { 0: { st: "chay" }, 1: { st: "chay" }, 2: { st: "chay" } }) }); nga(-9, 1); return; }
              const u = doan(S.s.t, 0, .34), w = out(doan(S.s.t, .34, 1.5)), hx = 3.4; if (S.s.t < .34) { ma(gx, { st: "muon", loai: "goi", k: 1, lang: vong(0) }); meoO(lerp(-.6, gx, u), lerp(0, gy, u), 2 * sin(PI * u), ang(gx + .6, gy), { p: S.TU.bay }); vet(0, lerp(-.6, gx, u), gy * u, 1, .6, mauKhi()); }
              else { if (qua(.34)) { cuNang(gx, gy, 1.5, MA, 1.2); toe(gx, gy, 1.6, 44); ke("lomat"); tieng("trungnang", 1, 1.1); } ma(lerp(gx, hx, w), { st: "choang", y: lerp(gy, 0, w), z: 1.8 * sin(PI * w) + .3, lat: -.8 * sin(PI * w), lang: [0, 1, 2, 4].map(i => { const a = goc(i), r = 4.2 + 5 * w; return nguoi(i, -.6 + cos(a) * r, sin(a) * r, ang(cos(a), sin(a)), "chay"); }) }); meoO(lerp(gx, .2, w), lerp(gy, 0, w), 1.4 * sin(PI * w), PH, w < 1 ? { p: S.TU.da, spin: -TAU * ease(w) } : { p: S.TU.dap }); }
              may("b", [-3.6, -8.2, 3.4 - 1.6 * w], [lerp(gx * .6, 2, w), gy * .4 * (1 - w), 1.3], 60, { lia: .3, net: .04, nghieng: .05 * (1 - w) }); },
            hat_({ x: 3.4, cho: () => ma(3.4, { st: "met" }) }), () => S.nen()],
        },

        ket: [
          // 1. stand still among the five, look down: the shadows light up one by one, exactly one is missing
          () => { const q = S.s.hong ? 1 : S.s.dan ? 0 : S.s.q, k = 2, G = i => { const a = -1.1 + i * .55; return [1 + cos(a) * 4.6, sin(a) * 5]; }; const lg = () => [0, 1, 2, 3, 4].map(i => { const [x, y] = G(i); return nguoi(i, x, y, ang(-2 - x, -y), "dung", { ma: i === k }); }); const boss = () => ma(G(k)[0], { st: "muon", loai: "goi", k: 1, fired: true, lang: lg() });
            if (S.s.hong) { truot(boss, -7); return; } boss(); meoO(-2.4, 0, 0, PH, { st: "ngoi", p: { nod: .3 - .3 * q, eye: .4 + .6 * q, turn: .7 * sin(q * PI * 2) } }); for (let i = 0; i < 5; i++) { const [x, y] = G(i), e = clamp(q * 6 - i); if (i !== k) { if (e > 0) quad(1, x, y, .05, .9, 1 + .3 * e, .05, AM, .7 * e, true); } else if (e > .5) glow(x, y, 2.9, 1.2 + .4 * sin(S.t * 9), C.sanho, .7); }
            may("a", [-8.6 + 2.6 * q, -3.4 + 1.4 * sin(q * PI), 6.4 - 3 * q], [1.6, 0, .6], 56, { lia: .7, net: .04 }); },
          // 2. pounce that one: the human mask shatters
          () => { const x = 4; const boss = o => ma(x, { st: "nghi", mat: true, tay: [.7, .3], ...o }); if (S.s.cho) { boss(); meoO(-2.4, 0, 0, PH, { p: S.TU.thu(1.5 * S.s.q) }); chuanBi(); canMat(S.s.q, "b"); return; }
            if (S.s.hong) { truot(() => boss({ st: "vuot", loai: "quat", k: 1, fired: true }), -6); return; }
            const u = doan(S.s.t, 0, .3), w = out(doan(S.s.t, .3, 1.4)); if (qua(.3)) { cuNang(x - .7, -.3, 2.7, AM, 1.1); burst(x - .7, -.3, 2.7, 40, AM, { v: 8, s: .3, l: 1.1, g: -8 }); tieng("cao2", 1, 1.1); } ma(x + 1.6 * w, { st: "choang", mat: S.s.t < .3, z: .35 + .8 * sin(PI * w), lat: -.7 * sin(PI * w), cuiDau: .3 * w }); meoO(lerp(-2.4, x - 1.3, u) - 2 * w, 0, (S.s.t < .3 ? 1.8 * sin(PI * u * .7) : 1.45 * (1 - w)), PH, S.s.t < .3 ? { p: S.TU.bay } : w < 1 ? { p: S.TU.da, spin: -TAU * ease(w) } : { p: S.TU.dap }); may("c", [-1.6 - 2.4 * w, -5.2, 2.0], [x - .6 + w, 0, 2.3 - .6 * w], 56, { lia: .14, net: .08, nghieng: -.07 * (1 - w) }); },
          // 3. it calls down a swarm of lanterns: dodge each one
          () => { const x = 5.4; const boss = o => ma(x, { st: "den", loai: "dan", k: 1, z: 1.4, ...o }); const bay = p => { for (let i = 0; i < 9; i++) { const e = clamp(p * 1.3 - i * .035), a = i * 2.4; den(lerp(x - 1 + 1.6 * cos(a), -6 - (i % 3), e), lerp(2.8 * sin(a), 1.3 * sin(a * 1.7), e), lerp(4.4 + 1.2 * cos(a * 1.3), .9, e ** 1.6), -PH, 1); } };
            if (S.s.cho) { const q = S.s.dan ? 0 : S.s.q; boss({ fired: q > .05 }); bay(.55 * q + (S.s.dan ? 0 : .02)); meoO(-3, 0, 0, PH, { p: S.TU.thu(1.1 * S.s.q) }); chuanBi(); may("d", [-7.8, -3.4, 1.0], [x - 2, 0, 3.2 - q], 66, { lia: .4, net: .02, nghieng: .06 }); return; }
            if (S.s.hong) { truot(() => { boss({ fired: true }); bay(.55 + S.s.t * 1.2); }, -7); return; }
            const u = doan(S.s.t, 0, 1.2); boss({ st: "met", z: .6 }); bay(.55 + .6 * u); const y = 1.8 * sin(u * PI * 3) * (1 - .5 * u), px = lerp(-3, 1.2, u); meoO(px, y, .9 * abs(sin(u * PI * 3)), PH - .5 * cos(u * PI * 3) * (1 - u), u < 1 ? { p: { ...S.TU.thu(1), roll: .7 * sin(u * PI * 3), pitch: .9 } } : { p: S.TU.quy }); if (u < 1) vet(0, px - .4, y, .9, .4, mauKhi()); for (let i = 0; i < 4; i++) if (qua(.1 + .28 * i)) { toe(px - 1.2, -y, .4, 14); tieng("ne", .7, 1 + .15 * i); } may("e", [px - 4.2, -4.8, 2.0], [px + 2, 0, 1.3], 66, { lia: .15, net: .03, nghieng: .08 * sin(u * PI * 3) }); },
          // 4. swat the lamp down: the faces fly back to their people, the soul asks its name, remembers and fades; behind the tiger a small shadow trembles, hugging a speck of light
          () => { const x = 3.6; const boss = o => ma(x, { st: "yen", tay: [1.2, .5], ...o }); if (S.s.cho) { boss({ st: "den", loai: "dan", k: 1 }); den(x - 1.3, -.5, 2.4 + .15 * sin(S.t * 6), -PH, 2); meoO(-.8, 0, 0, PH, { p: S.TU.thu(1.5 * S.s.q) }); chuanBi(); may("f", [-4.2 + .6 * S.s.q, -3.4, 1.2], [x - 1, 0, 2.3], 56 - 8 * S.s.q, { lia: .45, net: .12 }); return; }
            if (S.s.hong) { truot(() => boss({ st: "den", loai: "dan", k: 1, fired: true }), -5); return; }
            const u = S.s.t;
            if (u < .26) { const w = u / .26; boss(); den(x - 1.3, -.5, 2.4, -PH, 2); meoO(lerp(-.8, x - 2, w), -.3, 1.8 * w, PH, { p: S.TU.vung }); vach(1, 1); may("g", [-1.6, -4.6, 1.4], [x - 1, 0, 2.2], 68, { net: 0 }); return; }
            const mat = [[7.6, -2.6], [-4.4, 3.0], [6.8, 3.4]], lg = mat.map(([a, b], i) => nguoi(i, a, b, ang(x - a, -b), "dung", { so: u < 3 ? 1 : 0 }));
            if (qua(.26)) { chot(x - 1.3, -.5, 2.3, 1.4); toe(x - 1.3, -.5, 2.4, 60); tieng("songda", .9, 1.3); } if (qua(1.0)) { tieng("dap", .7, 1.2); toe(x - 2, -1.4, .2, 20); }
            if (u < 1.3) { const w = doan(u, .26, 1.0); boss({ st: "loang", lang: lg }); den(x - 1.3 - .9 * w, -.5 - .9 * w, max(.35, 2.4 * (1 - w * w)), -PH, 2); meoO(x - 2 - 1.2 * out(w), -.3, 1.8 * (1 - w), PH, { p: S.TU.dap }); may("h", [-2.4, -5.6, 1.2], [x - 1.4, 0, 1.4], 58, { lia: .2, net: .08 }); return; }
            for (let i = 0; i < 3; i++) { const w = doan(u, 1.4 + .5 * i, 2.8 + .5 * i), [a, b] = mat[i]; if (w > 0 && w < 1) { const z = 2.6 - 1.4 * w + 1.4 * sin(PI * w); glow(lerp(x, a, w), lerp(0, b, w), z, 1.4, AM, .9); hat(lerp(x, a, w), lerp(0, b, w), z, 0, 0, 0, AM, .25, .7, 0); } if (qua(2.8 + .5 * i)) tieng("hien", .5, 1.2 + .15 * i); }
            const tan = doan(u, 6.0, 7.6), cui = .2 + .2 * ease(doan(u, 3.6, 4.4)) - .55 * ease(doan(u, 5.0, 5.6));
            boss({ lang: u < 4.6 ? lg : [], cuiDau: cui, an: .96 * ease(tan), z: .35 + 1.6 * ease(tan), tay: [1.0, .3] }); den(x - 2.2, -1.4, .35, -PH, 1.6 * (1 - tan) + .2);
            if (tan > 0) for (let i = 0; i < 3; i++) hat(x + rnd(.7), rnd(.7), .8 + 2.4 * random(), rnd(.4), rnd(.4), 1.2, i ? C.kim : MA, .2, 1.6, 0, .1);
            if (qua(5.1)) { tieng("chuong", .5, 1.6); quad(1, x, 0, 3, .4, 4, .8, C.kim, .6); } if (qua(6.1)) tieng("hoanhao", .5, .6);
            if (u < 7.0) meoO(.4, -.2, 0, PH, { st: "ngoi", p: { nod: -.12 - .1 * sin(PI * doan(u, 3.4, 4.2)), tilt: .12 * ease(doan(u, 4.0, 4.6)), eye: 1 } }); else meoO(.4, -.2, 0, lerp(PH, -PH, ease(doan(u, 7.0, 7.8))), { st: "ngoi", p: { eye: 1, nod: .05 } });
            const bong = ease(doan(u, 7.4, 8.4)); if (bong > 0) { const bx = -2.6 + .03 * sin(u * 37), by = .2; glow(bx, by, .9, 1.4 * bong, C.kim, .95); glow(bx, by, .9, .6 * bong, C.trang, 1); quad(1, bx, by, .05, .5, .8, .05, [.3, .3, .55], .7 * bong, true); }
            if (u < 3.6) may("i", [-2.6 - .4 * u, -8.8, 3.4], [2, 0, 1.3], 58, { lia: .7, net: .08 }); else if (u < 7.0) may("j", [-.4, -4.8, 1.8], [2.4, 0, 1.9 + 1.0 * ease(tan)], 50, { lia: .7, net: .25 }); else may("l", [3.6 + .2 * (u - 7), -4.4 - .5 * (u - 7), 1.9], [-1.4, 0, 1.0], 50, { lia: 1.1, net: .2 });
          },
        ],
      };
    },
  });

  /* ============================================================ Thiên Lôi
     axe chop → axe sweep → lightning strike → war drum → riding lightning and the question again. Finish: stand in the middle with claws sheathed and take it, swat the axe away from the roof, roar against the thunder, stand still while the last bolt hits your back; the axe stops. */
  R.them("thienloi", {
    kt: { R: 1.2, H: 2.2, Z: 0, X: 2.4, M: 2.9, xa: 6.6, khi: 3.0, nz: 2.3, dan: "set" },
    hoi: [
      { id: "thienloi_bua", pha: 1, mau: .16, nhip: [NHAY(1.7), LIEN("TÁT LIỀN!")] },
      { id: "thienloi_quet", pha: 1, mau: .17, nhip: [GAT(1.5), LACH(.14), GAT(.14), DAM] },
      { id: "thienloi_set", pha: 2, mau: .17, nhip: [NE(1.7, "LÁCH SÉT!"), NE(.2, "LÁCH SÉT!"), BAT(.3), LAO] },
      { id: "thienloi_trong", pha: 2, mau: .16, nhip: [NHAY(1.7), NHAY(.12), NHAY(.12), K("GẦM ÁT TRỐNG!", .5, .95, 2.2, [[.2, 5, 2]], { cham: [[0, .18, .5]], hut: .2 })] },
      { id: "thienloi_cuoi", pha: 3, mau: .19, nhip: [NE(2.2, "LÁCH!"), GIU(.3), HAT, NEN] },
    ],
    ket: [TICH(2.8, .4), CK("J", "TÁT LỆCH BÚA!", .6, 1.0, 1.6, [[.24, 2, 2]]), DON("K", "GẦM GIỮ LÀNG!", .7, .9, [[.2, 2, 2]]), CK("K", "ĐỨNG SAU LƯNG TAO!", .8, 1.1, 9.6, [[.5, 3, 2], [4.2, 1, 2]], { cham: [[0, .4, .5]] })],
    en: { "LÁCH SÉT!": "DODGE THE BOLT!", "GẦM ÁT TRỐNG!": "OUTROAR THE DRUMS!", "TÁT LỆCH BÚA!": "KNOCK THE AXE ASIDE!", "GẦM GIỮ LÀNG!": "ROAR FOR THE VILLAGE!", "ĐỨNG SAU LƯNG TAO!": "STAND BEHIND ME!" },

    canh: S => {
      const { bo, ke, keu, song, ne, hat_, lien, gat, dam, giu, laoX, canMat, may, xoayM, meoO, chay, cu, cuNang, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, vang, ngaM, truot, ngoi, chot,
        C, K: CAM, quad, burst, splash, ripple, glow, hat, beam, slash, chop, tieng, sin, cos, PI, PH, TAU, random, rnd, abs, min, max, clamp, lerp, ease, out, ang, doan } = S;
      const XANH = [.62, .78, 1], DA = [.66, .54, .42];
      const nga = (x = -8, y = 0) => { vang(x, y); ngaM(x, y); };
      /** place Thiên Lôi; o.hung: aggression 0..1, o.lang: villagers */
      const loi = (x, o = {}) => { bo(x, { ...o, b: { hung: o.hung || 0, khongLang: false, cuiDau: o.cuiDau, tay: o.tay } }); S.A.lang = o.lang || []; };
      const lang = (x = -8, so = 0) => [0, 1, 2].map(i => ({ i, x: x - .5 * (i % 2), y: -1.8 + 1.8 * i, a: PH, st: "nup", so }));
      /** a forked bolt from the sky (or from x0, y0, z0) down */
      const set = (x, y, w = .22, x0 = x + 1, y0 = y, z0 = 14, z = .1) => { let p = [x0, y0, z0]; for (let i = 1; i <= 3; i++) { const u = i / 3, j = i < 3 ? .9 : 0, q = [lerp(x0, x, u) + rnd(j), lerp(y0, y, u) + rnd(j * .6), lerp(z0, z, u) + rnd(j * .4)]; beam(...p, ...q, w, XANH); p = q; } glow(x, y, z + .3, 2.4, XANH, .9); };
      const no = (x, y) => { quad(1, x, y, .2, .5, 5, .38, XANH, .9, true); quad(2, x, y, .7, 1, 5, .2, C.trang, 1); burst(x, y, .3, 24, XANH, { v: 10, up: 1.6, s: .22, l: .6 }); burst(x, y, .2, 10, DA, { v: 5, s: .35, l: .7, g: -9 }); tieng("sam", .6); CAM.sh = .6; chop(.3); };
      const canh_ = (x, y, q) => { quad(1, x, y, .1, 2.4, 2.6, .06, C.sanho, .3 + .6 * q, true); if (random() < q) hat(x + rnd(1), y + rnd(1), .1, 0, 0, 5, XANH, .15, .4, 0); };
      const bua = { toi: (x, u) => loi(x, { st: "quet", loai: "quat", k: u }), dom: (x, i, k, f) => loi(x, { st: "quet", loai: "quat", k, fired: f, s: i % 2 ? -1 : 1 }), no: i => { ke("ra", { loai: "quat", s: i % 2 ? -1 : 1, r: 6 }); tieng("cao1", 1, .6); } };

      return {
        /* entrance: a bolt strikes, he stands up and beats the drum */
        ra: w => { const u = ease(w / .5); if (w < .2) set(4.4, 0, .6); if (qua(2.35)) no(4.4, 0); loi(4.4, { st: w > 1.4 ? "trong" : w < .9 ? "bua" : "nghi", loai: w > 1.4 ? "song" : w < .9 ? "dam" : "", k: w > 1.4 ? .5 + .5 * sin(w * 12) : 1, z: 9 * (1 - u), hung: .5 * doan(w, 1.4, 2.4) }); for (const s of [3.6, 3.85, 4.1]) if (qua(s)) { tieng("trong", 1, .7); song(4.4, 0, 1.4); } if (qua(3.35)) keu(.8); },

        hoi: {
          thienloi_bua: [
            // leap high and chop down on your spot: jump as the ground cracks into waves
            ne("nhay", { may: u => may("a", [-9.4, -4.8, 1.2], [.6, 0, 2.2 + 2.4 * u], 66, { net: .03, nghieng: .06 }), dan: u => { loi(4.4, { st: "bua", loai: "dam", k: u, z: 5 * ease(u) }); if (qua(.2)) { ke("bao", { loai: "dam" }); keu(.9); } }, toi: q => { if (q < .45) loi(lerp(4.4, -1.4, q / .45), { st: "bua", loai: "dam", k: 1, z: 5 * (1 - (q / .45) ** 2) }); else { loi(-1.4, { st: "bua", loai: "dam", k: 1, fired: true }); song(-1.4, 0, lerp(.6, 2.6, (q - .45) / .55)); } if (qua(.02)) tieng("laotoi", .8, .8); }, qua: T => { loi(-1.4, { st: "met" }); song(-1.4, 0, 2.6 + 11 * T); if (qua(0)) { ke("ra", { loai: "dam" }); burst(-1.4, 0, .3, 40, DA, { v: 9, up: 1.5, s: .35, l: .8, g: -12 }); tieng("damda", 1, .7); CAM.sh = .9; } } }),
            lien({ x: 2.6, lia: true, cho: () => loi(2.6, { st: "met" }) })],

          thienloi_quet: [gat(0, bua), gat(1, bua), gat(2, bua), dam],

          thienloi_set: [
            // lightning strikes in a line, advancing
            () => { const P = i => [1.4 - 1.8 * i, .4 * sin(i * 2)]; const q = S.s.cho ? (S.s.dan ? 0 : S.s.q) : 1, v = S.s.nh.vao; loi(5, { st: "set", loai: "mua", k: S.s.cho && S.s.dan ? S.s.t / v : 1, fired: !S.s.cho || q > .1, hung: .3 }); if (S.s.cho) { if (qua(.3)) { ke("bao", { loai: "mua" }); tieng("hien", .9, .5); } for (let i = 0; i < 4; i++) { const [x, y] = P(i); if (q > .24 * (i + 1) && i < 3) { set(x, y, .12 * (1 - doan(q, .24 * (i + 1), .24 * (i + 1) + .2))); } else canh_(x, y, q); } meoO(-4, 0, 0, PH, { p: S.TU.thu(.8 * q) }); chuanBi(); may("a", [-9.6, -5.2, 3.2 - q], [-1, 0, 2.2], 60, { lia: .4, net: .02 }); return; }
              if (qua(.01)) { set(-4, 0, .5); no(-4, 0); } if (S.s.t < .22) set(-4, 0, .4 * (1 - S.s.t / .22)); if (S.s.hong) { nga(-8, 0); return; }
              const u = out(S.s.t / .45); if (qua(0)) tieng("ne", 1, .8); meoO(-4 + .3 * u, -2.6 * u, .9 * sin(PI * min(1, u)), PH, { p: { ...S.TU.thu(.6), roll: -.8 * sin(PI * u) } }); may("b", [-8.8 + u, -5.6, 1.2], [-2.6, -.4, 1.6], 62, { lia: .12, net: .05, nghieng: -.08 }); },
            // lightning rings you, the middle bolt strikes: backflip out of the ring
            ne("lui", { xm: -4, xa: 3.2, dan: u => { loi(5, { st: "set", loai: "mua", k: u, hung: .5 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; canh_(-4 + cos(a) * 2.6, sin(a) * 2.6, u * .4); } }, toi: q => { loi(5, { st: "set", loai: "mua", k: 1, fired: true, hung: .5 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + q; if (q > .15 * i) set(-4 + cos(a) * 2.8, sin(a) * 2.8, .08); } canh_(-4, 0, q); }, qua: T => { loi(5, { st: "met", hung: .5 }); if (T < .25) set(-4, 0, .7 * (1 - T * 4)); if (qua(0)) { no(-4, 0); ke("ra", { loai: "mua" }); } } }),
            ne("len", { nz: 3.6, dan: u => loi(4.4, { st: "set", loai: "mua", k: u }), toi: q => { loi(4.4, { st: "set", loai: "mua", k: 1, fired: true, tay: [2.9, 2.9] }); for (let i = -2; i <= 2; i++) canh_(-4 + 1.6 * i, 0, q); }, qua: T => { loi(4.4, { st: "met" }); if (T < .3) for (let i = -2; i <= 2; i++) set(-4 + 1.6 * i, .3 * i, .3 * (1 - T * 3)); if (qua(0)) for (let i = -2; i <= 2; i++) no(-4 + 1.6 * i, .3 * i); } }),
            laoX()],

          thienloi_trong: [
            // three drum beats, three wave rings, each tighter
            ne("nhay", { dan: u => { loi(3.6, { st: "trong", loai: "song", k: .5 + .5 * sin(u * 14) }); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("trong", 1, .7); } if (qua(.8)) tieng("trong", 1, .7); }, toi: q => { loi(3.6, { st: "trong", loai: "song", k: 1, fired: true }); song(3.6, 0, lerp(.8, 7.6, q)); if (qua(.02)) tieng("trong", 1, .8); }, qua: T => { loi(3.6, { st: "trong", loai: "song", k: 1 - T % .3 }); song(3.6, 0, 7.6 + 10 * T); if (qua(0)) { ke("ra", { loai: "song", r: 8 }); tieng("damda", .8, .8); } } }),
            ne("nhay", { may: u => may("a", [-7.4, -7, 6.2], [-.6, 0, .4], 56, { net: 0 }), toi: q => { loi(3.6, { st: "trong", loai: "song", k: q, fired: q > .1, a: -PH + .3 }); song(3.6, 0, lerp(.8, 7.6, q)); song(3.6, 0, max(.4, lerp(-2.4, 4.4, q))); }, qua: T => { loi(3.6, { st: "trong", loai: "song", k: 1, fired: true }); song(3.6, 0, 7.6 + 10 * T); song(3.6, 0, 4.4 + 10 * T); if (qua(0)) { ke("ra", { loai: "song", r: 8 }); tieng("trong", 1, .9); } } }),
            ne("nhay", { nz: 2.8, toi: q => { loi(3.6, { st: "trong", loai: "song", k: 1 - q, fired: true, a: -PH - .3, hung: .6 }); for (let i = 0; i < 3; i++) song(3.6, 0, max(.4, lerp(.8 - 2.2 * i, 7.6 - .4 * i, q))); }, qua: T => { loi(3.6, { st: "met", hung: .6 }); for (let i = 0; i < 3; i++) song(3.6, 0, 7.6 - .4 * i + 10 * T); if (qua(0)) { ke("ra", { loai: "song", r: 8 }); tieng("trong", 1, 1); tieng("sam", .5); } } }),
            () => { const x = 3.6; if (S.s.cho) { loi(x, { st: "trong", loai: "song", k: .5 + .5 * sin(S.t * 14), hung: .7 }); for (let i = 0; i < 3; i++) song(x, 0, .8 + (S.t * 5 + i * 2.4) % 7.2); meoO(-3.4, 0, 0, PH, { p: { ...S.TU.thu(1.3 * S.s.q), nod: .3 } }); chuanBi(); may("r", [-6.6 + S.s.q, -2.8, .7], [x, 0, 2.4], 58 - 8 * S.s.q, { lia: .4, net: .1, nghieng: -.05 }); return; }
              if (S.s.hong) { loi(x, { st: "trong", loai: "song", k: 1, fired: true, hung: .9 }); song(x, 0, 1 + 16 * S.s.t); nga(-9, 0); return; }
              const u = out(doan(S.s.t, .1, .8)); if (qua(.1)) { tieng("gamrong", 1, 1.1); CAM.sh = 1; } for (let i = 0; i < 4; i++) if (S.s.t > .1 + .1 * i) song(-2.6, 0, 1 + 11 * (S.s.t - .1 - .1 * i)); meoO(-3.4 + .8 * out(S.s.t * 5), 0, 0, PH, { p: { ...S.TU.quy, nod: -.5, puff: 2 } }); if (qua(.45)) { cuNang(x - 1, 0, 2.6, C.kim, 1.2); tieng("trungnang", 1, .8); } loi(x + 3 * u, { st: u > .1 ? "choang" : "trong", loai: "song", k: 1, z: 1.6 * sin(PI * u), lat: -.7 * sin(PI * u) }); may("s", [-6.2 - u, -5.6 - u, 1.4 + u], [lerp(-1, 2.4, u), 0, 2], 64, { lia: .15, net: .03 }); }],

          thienloi_cuoi: [
            // he rides lightning across the arena
            ne("ngang", { xa: 2.8, dan: u => { loi(6, { st: "cuoi", loai: "lao", k: u, z: 1.2 * ease(u), hung: .5 }); if (random() < u) set(6 + rnd(1.5), rnd(1.5), .05); if (qua(.2)) { ke("bao", { loai: "lao" }); tieng("hien", .9, .45); } }, toi: q => { const x = lerp(6, -2.6, q ** 1.6); loi(x, { st: "cuoi", loai: "lao", k: 1, fired: q > .02, z: 1.2 * (1 - q) + .3, hung: .7 }); for (let i = 0; i < 3; i++) set(x + 1 + 1.4 * i, rnd(.5), .08, x + 2.4 + 1.4 * i, rnd(.5), 1.4 + rnd(.6), 1.2 + rnd(.6)); }, qua: T => { const x = -2.6 - 16 * T; loi(x, { st: "cuoi", loai: "lao", k: 1, fired: true, z: .3, hung: .7 }); if (T < .5) for (let i = 0; i < 4; i++) set(x + 1.6 * i, rnd(.6), .14 * (1 - 2 * T), x + 1.6 * i + 1.6, rnd(.6), 1.6 + rnd(.8), .8 + rnd(.8)); if (qua(0)) { ke("ra", { loai: "lao" }); no(-4, 0); } } }),
            // he turns and points the axe at the village: sheathe claws, stand in the middle and take it
            giu({ mx: -1, tx: -1.4, Rm: 9.6, p: { pitch: .05, sq: 1.08, nod: -.25, f1: -.2, f2: .1 }, may: u => may("a", [5.8, -3.6 - u, 3.4], [-4.4, 0, 1.4], 62, { net: .06 }), boss: u => { loi(5.6, { st: "hoi", loai: "hoi", k: u, z: 1.4 * ease(u), hung: .8, lang: lang(-8, u) }); if (qua(.3)) { ke("bao", { loai: "hoi" }); tieng("laotoi", .9, .6); } beam(4.6, 0, 4.4, -8, 0, .2, .03 + .08 * u, C.sanho); }, ep: q => { loi(5.6, { st: "hoi", loai: "hoi", k: 1, z: 1.4, hung: .8 * (1 - q), lang: lang(-8, 1 - q) }); beam(4.4, 0, 4.6, -1, 0, 1.6, .08 + .1 * rnd(1), XANH); set(-1 + rnd(.4), rnd(.4), .06 + .08 * q, 4.4, 0, 4.6, 1.4); if (random() < .3 * q + .1) hat(-1 + rnd(.8), rnd(.8), .2 + random() * 1.6, rnd(3), rnd(3), 2, C.kim, .18, .5, -4); CAM.sh = max(CAM.sh, .15); }, vo: u => { loi(5.6 + 1.2 * u, { st: "loang", z: 1.4 * (1 - u), lang: lang(-8, 0) }); if (qua(.12)) { quad(3, -1, 0, 1.2, .6, 7, .7, C.kim, .9); tieng("songda", .8, 1.2); } } }),
            hat_({ x: 3.4, cho: () => loi(3.4, { st: "met", lang: lang(-10) }) }), () => S.nen()],
        },

        ket: [
          // 1. first question: axe pointed at the village, the tiger sheathes its claws and stands in between, takes the lightning without moving
          () => { const q = S.s.hong ? 1 : S.s.dan ? 0 : S.s.q, x = 5; const boss = () => loi(x, { st: "hoi", loai: "hoi", k: 1, fired: q > .9, hung: 1 - q, lang: lang(-7.4, 1 - q) }); if (S.s.hong) { truot(() => loi(x, { st: "hoi", loai: "hoi", k: 1, fired: true, hung: 1, lang: lang(-7.4, 2) }), -5); return; } boss(); meoO(-1.6, 0, 0, PH, { p: { pitch: .08, sq: 1.06, nod: -.25 + .05 * sin(S.t * 30) * q, eye: 1 - .8 * q, f1: -.2, f2: .1, ear: .2 } }); beam(x - 1.4, 0, 4.4, -7.4, 0, .3, .05, C.sanho); if (S.s.k.held) { set(-1.6 + rnd(.3), rnd(.3), .05 + .1 * q, x - 1.2, 0, 5, 1.6); CAM.sh = max(CAM.sh, .25 * q); if (random() < .12) { no(-1.6 + rnd(1.6), rnd(1.6)); } khi(-1.6, 0, -.1, 1.6, C.kim, .3 + .6 * q); }
            xoayM("a", [0, 0, 2 + .3 * q], -.5 + .3 * q, 11 - 2.4 * q, 2.6 - .8 * q, 58, { lia: .8, net: .04 }); },
          // 2. the axe chops toward a roof: leap up and swat the blade aside, the lightning veers into the mountain
          () => { const x = 4.4; const boss = o => loi(x, { st: "bua", loai: "dam", k: 1, z: 2.4, hung: .6, lang: lang(-7.4, 1), ...o }); if (S.s.cho) { boss({ fired: false }); glow(x - 1.3, -.6, 5.4, 1.4 + 2 * S.s.q, XANH, .9); meoO(-.4, -.4, 0, PH, { p: S.TU.thu(1.5 * S.s.q) }); chuanBi(); may("b", [-3.6, -4.4, .6], [x - 1, 0, 3.8], 62, { lia: .45, net: .06, nghieng: .07 }); return; }
            if (S.s.hong) { truot(() => boss({ fired: true, z: 0 }), -5); return; }
            const u = doan(S.s.t, 0, .24), w = out(doan(S.s.t, .24, 1.4)); if (qua(.24)) { cuNang(x - 1.3, -.6, 5, C.kim, 1.4, true); slash(x - 1.3, -1.2, 5, 2.4, .9, C.kem); tieng("trungnang", 1, .7); } if (qua(.6)) { no(10, 12); tieng("songda", .8, .7); } if (S.s.t > .24 && S.s.t < .6) set(10, 12, .5, x - 1.3, -.6, 5, 3);
            boss({ st: S.s.t > .24 ? "loang" : "bua", z: 2.4 * (1 - w), a: -PH + 1.2 * sin(PI * w), lat: -.3 * sin(PI * w) }); meoO(lerp(-.4, x - 1.6, u) - 2.2 * w, -.5, lerp(0, 4.6, u) * (1 - w * w), PH, S.s.t < .24 ? { p: S.TU.vung } : w < 1 ? { p: S.TU.da, spin: -TAU * ease(w) } : { p: S.TU.dap }); may("c", [-3.4 - 1.4 * w, -7.2, 1.6], [x - 1.4 + 1.4 * w, .6 * w, 4.4 - 2.4 * w], 62, { lia: .15, net: .02, nghieng: -.08 * (1 - w) }); },
          // 3. thunder pours down, the tiger roars back: the lightning column is pushed up piece by piece
          () => { const x = 5, P = S.s.cho && !S.s.dan ? S.s.k.pos : S.s.cho ? .42 : 1, w = S.s.cho ? clamp((P - .15) / .85) : 1, mx = lerp(-1.6, x - 2, w); const boss = () => loi(x, { st: "hoi", loai: "hoi", k: 1, fired: true, hung: 1 - w, tay: [2.6, .5], lang: lang(-7.4, 1 - w) });
            if (S.s.cho) { boss(); meoO(-2.6, 0, 0, PH, { p: { ...S.TU.quy, nod: -.45, puff: 1 + w + (S.s.k.held ? .4 : 0) } }); set(mx, 0, .12 + .08 * rnd(1), x - 1.3, 0, 5.2, 1.5); glow(mx, 0, 1.5, 2.2 + .6 * sin(S.t * 30), C.kim, .9); for (let i = 0; i < 3; i++) song(-2.6, 0, max(.5, (mx + 2.6) * ((S.t * 2 + i / 3) % 1))); if (S.s.k.held) { hatNguoc(-2.6, 0, 1.2, mauKhi(), 2, 2.4); CAM.sh = max(CAM.sh, .22); } may("d", [-6.6 + 1.6 * w, -6.6, 2.2], [.6 + w, 0, 2.2], 58, { lia: .5, net: .04, nghieng: .06 * sin(S.t * 3) }); return; }
            if (S.s.hong) { truot(boss, -8); return; }
            const v = out(S.s.t / .9); if (qua(.05)) tieng("gamrong", 1, 1); if (qua(.2)) { cuNang(x - 1.3, 0, 4.6, C.kim, 1.5, true); no(x, 0); tieng("songda", 1, .9); } meoO(-2.6, 0, 0, PH, { p: { ...S.TU.quy, nod: -.5, puff: 2 } }); if (S.s.t < .5) song(-2.6, 0, 1 + 14 * S.s.t); loi(x + 2.6 * v, { st: "choang", z: 2 * sin(PI * v), lat: -.8 * sin(PI * v), lang: lang(-7.4) }); may("e", [-6.2, -7.2 - v, 1.4], [2 + v, 0, 2.4], 64, { lia: .15, net: .02 }); },
          // 4. the last bolt aims at the roof: the tiger jumps in to block with its back and stays still; the axe stops midair, the thunder dies, villagers step out to stand behind
          () => { const x = 5; const boss = o => loi(x, { st: "hoi", loai: "hoi", k: 1, tay: [2.7, .5], lang: lang(-7.4, 1), ...o }); if (S.s.cho) { boss({ z: 1.6, hung: .8 }); beam(x - 1.3, 0, 5.6, -7.4, 0, .3, .05 + .15 * S.s.q, C.sanho); glow(x - 1.3, 0, 6, 1.6 + 2.6 * S.s.q, XANH, .9); meoO(2.4, -3.2, 0, -PH + .5, { p: S.TU.thu(1.5 * S.s.q) }); chuanBi(); may("f", [6.2, -7.8, 1.4], [-1, 0, 2.4], 62, { lia: .5, net: .04 }); return; }
            if (S.s.hong) { truot(() => boss({ z: 1.6, fired: true }), -5); return; }
            const u = S.s.t;
            if (u < .5) { const w = ease(u / .5); boss({ z: 1.6, hung: .8, fired: true }); meoO(lerp(2.4, -1.6, w), lerp(-3.2, 0, w), 2.6 * sin(PI * w), lerp(-PH + .5, -PH, w), { p: S.TU.bay }); vet(0, lerp(2.4, -1.6, w), lerp(-3.2, 0, w), 2.6 * sin(PI * w) + .5, .7, mauKhi()); may("g", [1, -7.6, 1.2], [-1, 0, 2.2], 66, { net: 0, nghieng: .06 }); return; }
            const lui = ease(doan(u, 2.4, 3.4)), ha = ease(doan(u, 3.0, 4.6)), ra_ = ease(doan(u, 4.8, 6.6));
            if (qua(.5)) { ke("ra", { loai: "hoi", x: -1.6, y: 0, z: 1.2, giua: true }); chot(-1.6, -.3, 1.4, 1.4); tieng("songda", 1, .6); } if (u > .5 && u < 2.2) { set(-1.6, 0, .35 * (1 - doan(u, .5, 2.2)), x - 1.3, 0, 6, 1.4); if (random() < .2) no(-1.6 + rnd(1.2), rnd(1.2)); khi(-1.6, 0, -.1, 2, C.kim, .8); }
            loi(x, { st: "hoi", loai: u < 3.0 ? "hoi" : "", k: 1, z: 1.6 * (1 - ha), hung: .8 * (1 - lui), tay: [lerp(2.7, .2, ha), .3], cuiDau: .3 * ha, lang: [0, 1, 2].map(i => ({ i, x: lerp(-7.4 - .5 * (i % 2), -3.4 - .7 * (i % 2), ra_), y: -1.8 + 1.8 * i, a: PH, st: u < 4.8 ? "nup" : ra_ < 1 ? "theo" : "dung", so: u < 3.4 ? 1.5 : 0 })) });
            meoO(-1.6, 0, 0, lerp(-PH, PH, ease(doan(u, 1.6, 2.6))), { p: { pitch: .05, sq: 1.06, nod: -.2 + .1 * ha, eye: u < 2.4 ? .1 : 1, f1: -.2, f2: .1, turn: .9 * ease(doan(u, 7.4, 8.2)) * (1 - ease(doan(u, 8.8, 9.3))) } });
            if (qua(3.0)) tieng("chuong", .6, .7); if (qua(4.2)) { tieng("damda", .9, .45); quad(1, x, 0, .2, .5, 6, .9, C.kim, .5, true); } if (qua(6.8)) tieng("hoanhao", .5, .55);
            if (u > 5.4 && random() < .4) hat(-2.4 + rnd(3), rnd(3), .4 + rnd(.3) + .5, rnd(.3), rnd(.3), .35, C.kim, .11, 2.2, 0, 0);
            if (u < 2.4) may("h", [-4.4, -4.8, 1.0], [-1.2, 0, 2.0], 54, { lia: .3, net: .1 }); else if (u < 4.8) may("i", [-6.8, -4.2, 2.4], [x - 1.4, 0, 2.8 - ha], 50, { lia: .8, net: .15 }); else xoayM("j", [-1.6, 0, 1.4], .55 - .14 * (u - 4.8), 8.4 - .2 * (u - 4.8), 1.4 + .1 * (u - 4.8), 50, { lia: 1.1, net: .2 });
          },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
