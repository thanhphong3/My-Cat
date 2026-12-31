/* Cinematic script for the Tuất chapter (playing the Gate Dog). How to write: kichban/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, mua, NHAY, LIEN, TRA, GIU, CHUONG, LAO, CK, TICH, DON } = R;
  const HOA = vao => L("HOÁ ĐÁ!", vao, 1.0, 1.4, { cham: [[.05, .5, .4]], hut: .06 });

  /* ------------------------------------------------------------ shared tools for this chapter */
  const chung = S => {
    const { meoO, TU, ease, PH } = S;
    /** split a beat into three scenes: waiting for input (u: lead-in 0→1, q: ring), hit (t), miss (t) */
    const nhip_ = (cho, trung, hong) => () => { const s = S.s; if (s.cho) cho(s.dan ? ease(s.t / s.nh.vao) : 1, s.dan ? 0 : s.q); else if (s.hong) hong(s.t); else trung(s.t); };
    /** petrified dog: sits still like a statue, body turns stone-colored */
    const da = (x, y = 0, z = 0) => { meoO(x, y, z, PH, { st: "ngoi", p: { amp: 0, nod: -.04, ear: .1, eye: .9, brow: .6, mouth: 0 } }); S.m.st = "dada"; S.m.t = 1; };
    /** bite: lunge, open jaws and snap, shake the head */
    const can = (x, y, z, u) => meoO(x, y, z, PH, { p: { ...TU.dam, mouth: .5 + .5 * Math.sin(u * 40), nod: .25 * Math.sin(u * 23), brow: 1 } });
    /** bark: rump up, head up, jaws opening to the rhythm */
    const sua = (x, y, g = 1) => meoO(x, y, 0, PH, { p: { ...TU.tu(g), yaw: 0, bz: 0, nod: -.35 * g, mouth: Math.abs(Math.sin(S.t * 14)) * g } });
    /** wrap every scene so chapter-specific state doesn't leak into the next one */
    const sach = f => (...a) => { S.A.tre = 0; S.m.nang = 0; S.m.hoi = 0; f(...a); };
    const boc = c => { for (const k in c.hoi) c.hoi[k] = c.hoi[k].map(sach); c.ket = c.ket.map(sach); c.ra = sach(c.ra); return c; };
    return { nhip_, da, can, sua, boc };
  };

  /* ============================================================ Ông Ba Bị
     sucking sack mouth (brace, three bites yank off a sack) → swing sack → throw sack (petrify) → twelve eyes → hide in bamboo (sniff).
     Finish: hold like stone before the sack mouth, bite three times, three sacks deflate, the kids run out, the eye still open tells of the one who went to the gate. */
  R.them("babi", {
    kt: { R: .9, H: 1.3, Z: 0, X: 1.9, M: 2.0, xa: 4.9, khi: 2.3, nz: 1.8, dan: "la" },
    hoi: [
      { id: "babi_mieng", pha: 1, mau: .17, nhip: [GIU(1.7), J("GIẬT BỊ!", .5, .9, 2.4, [[.3, 1, 0], [.56, 1, 0], [.88, 4, 2]], { hut: .2 })] },
      { id: "babi_vung", pha: 1, mau: .17, nhip: [L("HỤP XUỐNG!", 1.7, 1.0, 1.3, { cham: [[.05, .55, .4]], hut: .06 }), LIEN("CẮN TỚI!")] },
      { id: "babi_nem", pha: 2, mau: .17, nhip: [HOA(1.8), CHUONG("SỦA TO!")] },
      { id: "babi_mat", pha: 2, mau: .16, nhip: [NHAY(1.8), K("SỦA CHÓI MẮT!", .4, .9, 2.0, [[.45, 4, 2]], { hut: .2 }), LIEN("CẮN CHÂN!")] },
      { id: "babi_rinh", pha: 3, mau: .19, nhip: [K("ĐÁNH HƠI!", 1.9, 1.1, 1.3, [[.5, 1, 0]], { hut: .2 }), HOA(.3), LAO] },
    ],
    ket: [TICH(2.6, .8), CK("J", "CẮN MỘT CÁI!", .5, .9, 1.1, [[.2, 1, 1]]), CK("J", "CẮN HAI CÁI!", .35, .85, 1.1, [[.2, 2, 1]]), CK("J", "GIẬT BỊ!", .7, 1.0, 10.5, [[.3, 3, 2], [1.8, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "GIẬT BỊ!": "SNATCH THE SACK!", "HỤP XUỐNG!": "DUCK!", "CẮN TỚI!": "LUNGE AND BITE!", "HOÁ ĐÁ!": "TURN TO STONE!", "SỦA TO!": "BARK LOUD!", "SỦA CHÓI MẮT!": "BARK THE EYES SHUT!", "CẮN CHÂN!": "BITE HIS ANKLES!", "ĐÁNH HƠI!": "SNIFF HIM OUT!", "CẮN MỘT CÁI!": "FIRST BITE!", "CẮN HAI CÁI!": "SECOND BITE!" },

    canh: S => {
      const { bo, ke, song, ne, lien, giu, laoX, canMat, may, xoayM, vaiM, meoO, chay, cu, cuNang, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, hoaMua,
        C, K: CAM, quad, burst, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, TU } = S;
      const { nhip_, da, can, sua, boc } = chung(S);
      /** place Ông Ba Bị. bi: sacks left; xep: sack deflated; an: ducked into the bush (0..1); tre: kids that have run out */
      const ba = (x, o = {}) => { S.A.tre = o.tre || 0; bo(x, { ...o, b: { bi: o.bi ?? 3, xep: !!o.xep, an: o.an || 0, ngoi: o.ngoi || 0, tay: o.tay, cuiDau: o.cuiDau || 0 } }); };
      /** leaves and dust sucked toward the sack mouth */
      const hut = (x, k) => { for (let i = 0; i < 4; i++) { const a = rnd(.9), r = 2 + 5 * random(), px = x - r, py = a * r * .5; hat(px, py, .3 + 2 * random(), r * 2 * k, -py * 2 * k, .4, i % 2 ? [.6, .7, .3] : [.62, .55, .42], .2, .4, 0, 0); } glow(x - 1.3, 0, 1.6, 2.6 * k, [.30, .22, .40], .8); };
      /** bamboo shakes where he hides */
      const bui = (x, y, k) => { for (let i = 0; i < 2; i++) if (random() < k) hat(x + rnd(.9), y + rnd(.9), .4 + 2.6 * random(), rnd(1), rnd(1), -1, [.45, .66, .30], .22, 1, -2); };

      return boc({
        ra: w => { const u = ease(w / 1.5), x = lerp(9, 4.2, u); ba(x, { st: w > 1.7 ? "gam" : "nghi", spd: w < 1.5 ? 3 : 0, di: w < 1.5 ? 3 : 0 }); if (w < 1.5 && random() < .3) burst(x, 0, .1, 3, [.6, .52, .4], { v: 2, s: .2, l: .5 }); if (qua(2.5)) tieng("dap", .7, .6); if (qua(3.3)) { tieng("hien", .6, .6); quad(1, x - .6, 0, 1.7, .4, 4, .5, [.5, .3, .6], .8); } },

        hoi: {
          babi_mieng: [
            giu({ mx: -2.8, tx: -.2, Rm: 8.6, boss: u => { ba(3.0, { st: "mobi", loai: "gio", k: u }); if (qua(.2)) { ke("bao", { loai: "gio" }); tieng("ne", .9, .4); } hut(3.0, max(0, u - .3)); },
              ep: q => { ba(3.0 - .5 * q, { st: "mobi", loai: "gio", k: 1, fired: true }); hut(2.5, 1.2); if (random() < .4) burst(-2.8, rnd(.4), .1, 3, [.6, .52, .4], { v: 3, s: .16, l: .4 }); },
              vo: u => { ba(2.5 + 2 * u, { st: "loang", lat: -.6 * sin(PI * u) }); if (qua(.15)) { tieng("cao2", 1, 1.4); quad(1, 1.4, 0, 1.6, .6, 7, .4, C.kem, .9); } } }),
            nhip_((u, q) => { ba(3.0, { st: "loang" }); meoO(lerp(-.2, -1.6, u), -.1, 0, PH, { p: TU.thu(q) }); chuanBi(); vaiM("g", 2.8 - .4 * q, 1.7, .5, 4.4, 1.5, 60, { lia: .3, net: .1, nghieng: -.05 * q }); },
              t => { const giat = t > .88, v = out((t - .88) / 1.1); ba(3.0 + 1.4 * v, { st: giat ? "choang" : "loang", bi: giat ? 2 : 3, tre: giat ? 1 : 0, lat: -.6 * sin(PI * v), y: giat ? 0 : rnd(.05) }); if (!giat) { can(1.55, -.35, .5 + .2 * sin(t * 24), t); if (S.s.don === 0) cu(2.1, -.7, 1.4, C.kem, .8); xoayM("h", [2.0, -.2, 1.5], -.9 + .6 * t, 4.2, 1.1, 56, { lia: .15, net: .1 }); return; }
                if (qua(.89)) { ke("giatbi", { x: 3.0, y: 0, n: 1 }); tieng("choang", 1, 1); cuNang(2.2, -.5, 1.6, C.kim, 1); }
                meoO(lerp(1.55, -2.4, v), -.35, 1.8 * sin(PI * v), PH, { p: TU.da }); glow(lerp(2.1, -1.6, v), -.4, 1.5 + 2 * sin(PI * v), 1.6, [1, .84, .5], .7); may("i", [-4.6, -4.2, 1.0 + v], [.8, 0, 1.5], 62, { lia: .2, net: .06, nghieng: .07 * (1 - v) }); },
              t => { ba(2.6, { st: "mobi", loai: "gio", k: 1, fired: true }); hut(2.6, 1.4); vang(-5.4, -1.2, [.2, 0, 1.0]); ngaM(-5.4, -1.2); })],

          babi_vung: [
            ne("lach", { dan: u => { ba(3.6, { st: "quat", loai: "quat", k: u, s: 1 }); if (qua(.2)) ke("bao", { loai: "quat" }); }, toi: q => ba(lerp(3.6, -2.4, q ** 1.5), { st: "quat", loai: "quat", k: 1, fired: q > .5, s: 1 }), qua: T => { ba(-2.4 - 7 * T, { st: "quat", loai: "quat", k: 1, fired: true, s: 1 }); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .7); quad(2, -3, 0, 1.6, 1, 6, .3, [.66, .52, .34], .8); } } }),
            lien({ cho: () => ba(2.9, { st: "met", cuiDau: .4 }) })],

          babi_nem: [
            nhip_((u, q) => { ba(3.8, { st: "nem", loai: "mua", k: u }); if (qua(.2)) ke("bao", { loai: "mua" }); da(-3.2); for (let i = 0; i < 4; i++) { const x = [-3.2, -1.7, -4.4, -.8][i], y = [0, .9, -.7, -.9][i]; S.A.h.push({ id: 400 + i, k: "tron", src: "bi", x, y, r: 1.3, t: min(.92, u * .55 + .37 * q * q) * 1.2, T: 1.2 }); } xoayM("a", [-2.2, 0, 1.6 + 1.2 * (1 - q)], -.9 + .4 * q, 7.2 - 1.4 * q, 1.2, 62, { lia: .4, net: .06, nghieng: .06 * q }); },
              t => { ba(3.8, { st: "loang" }); da(-3.2); if (qua(0)) { ke("ra", { loai: "mua" }); tieng("damda", 1, .7); cuNang(-3.2, 0, 1.5, C.kem, .9); burst(-3.2, 0, 1.6, 30, [.66, .52, .34], { v: 9, s: .24, l: .8, g: -9 }); for (const [x, y] of [[-1.7, .9], [-4.4, -.7], [-.8, -.9]]) burst(x, y, .2, 16, [.6, .52, .4], { v: 5, s: .28, l: .6 }); }
                const u = out(t / .8); glow(lerp(-3.2, -5.5, u), -1 * u, 1.6 + 3 * u - 2.6 * u * u, 1.8, [.66, .52, .34], .6); may("b", [-5.8, -3.2, .7], [-2.0, .1, 1.3], 58, { lia: .2, net: .1 }); },
              t => { ba(3.8, { st: "gam" }); if (qua(.3)) burst(-3.2, 0, 1, 30, [.66, .52, .34], { v: 8, s: .26, l: .7 }); vang(-6, -1); ngaM(-6, -1); }),
            nhip_((u, q) => { ba(3.6, { st: "loang" }); sua(-3.6, 0, q); chuanBi(); may("c", [-5.6 + .5 * q, -2.0, .55], [2.0, 0, 1.9], 62 - 6 * q, { lia: .35, net: .12, nghieng: -.07 * q }); },
              t => { const no = t > .6, v = out((t - .6) / 1.2); sua(-3.6 + .4 * out(t * 4), 0, 1); if (t < .65) for (let i = 0; i < 3; i++) if (t > i * .14) song(-2.6, 0, .6 + (t - i * .14) * 9); if (qua(.1) || qua(.26) || qua(.42)) { tieng("keu", .9, .8); K_sh(.5); }
                ba(3.6 + 3.6 * v, { st: no ? "choang" : "loang", z: no ? 2 * sin(PI * clamp((t - .6) / .8)) : 0, lat: -1.2 * sin(PI * v), bi: 3 }); if (S.s.don === 2) cuNang(2.8, -.3, 1.7, mauKhi(), 1.2); xoayM("d", [lerp(-1, 3, ease(t / .7)) + 1.5 * v, 0, 1.6], -.55 + .3 * t, 7.4, 1.0, 60, { lia: .2, net: .05 }); },
              t => { ba(3.6, { st: "gam" }); sua(-3.6, 0, .3); vang(-6.4, 0); ngaM(-6.4, 0); })],

          babi_mat: [
            ne("nhay", { may: u => may("a", [1.4 - .8 * u, -3.6, 2.3], [3.4, 0, 2.2], 50 - 8 * u, { net: .2, nghieng: .06 }), dan: u => { ba(3.8, { st: "mat", loai: "dan", k: u }); if (qua(.2)) { ke("bao", { loai: "dan" }); tieng("hien", .7, .5); } for (let i = 0; i < 12; i++) if (u > i / 14) { const a = i / 12 * TAU; glow(3.0, 1.5 * cos(a), 2.1 + 1.3 * sin(a), .55, [1, .86, .5], .9); } },
              toi: q => { ba(3.8, { st: "mat", loai: "dan", k: 1 }); for (let i = 0; i < 5; i++) beam(3.0, 0, 2.2, lerp(3, -6, q * q), (i - 2) * (.3 + 1.6 * q), lerp(2, .35, q), .09, [1, .80, .42]); },
              qua: T => { ba(3.8, { st: "mat", loai: "dan", k: 1, fired: true }); if (T < .3) for (let i = 0; i < 5; i++) beam(3.0, 0, 2.2, -12, (i - 2) * 2.2, .3, .14 * (1 - T / .3), [1, .80, .42]); if (qua(0)) { ke("ra", { loai: "dan" }); tieng("ban", .9, .6); } } }),
            nhip_((u, q) => { ba(3.4, { st: "mat", loai: "dan", k: .5 }); sua(-3.2, -.2, q); chuanBi(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + S.t; glow(2.7, 1.5 * cos(a), 2.1 + 1.3 * sin(a), .5, [1, .86, .5], .8); } may("b", [-5.4, -2.6 + .4 * q, .8], [2.4, 0, 2.1], 56 - 6 * q, { lia: .4, net: .1 }); },
              t => { sua(-3.0, -.2, 1); if (t < .5) song(-2.2, -.2, .5 + 11 * t); if (qua(.05)) tieng("keu", 1, .9); const trung = t > .45; ba(3.4 + out((t - .45) / .8), { st: trung ? "loang" : "mat", loai: "dan", k: .5, cuiDau: trung ? .6 : 0, y: trung ? .06 * sin(t * 30) : 0 }); if (qua(.46)) { cuNang(2.8, 0, 2.2, C.kim, 1); tieng("choang", .8, 1.3); } if (trung) for (let i = 0; i < 3; i++) glow(3.4 + .7 * cos(t * 6 + i * 2.1), .7 * sin(t * 6 + i * 2.1), 3.3, .5, C.kim, .9); xoayM("c", [2.2, 0, 1.8], -1.0 + .5 * t, 5.6, 1.2, 56, { lia: .2, net: .12 }); },
              t => { ba(3.4, { st: "mat", loai: "dan", k: 1, fired: true }); if (t < .4) beam(2.8, 0, 2.2, -3.2, -.2, .8, .2, [1, .80, .42]); vang(-6, -.2); ngaM(-6, -.2); }),
            lien({ cho: () => ba(2.9, { st: "loang", cuiDau: .5 }) })],

          babi_rinh: [
            nhip_((u, q) => { if (qua(.1)) ke("bao", { loai: "kin" }); ba(3.8, { st: "an", an: min(1, u * 1.6) }); bui(3.8, 0, 1); bui(-.5, 4, .5); meoO(-2.6, 0, 0, PH, { p: { ...TU.thu(.3), nod: .45 - .3 * q, ear: 1, mouth: .2 * Math.abs(sin(S.t * 9)) } }); if (!S.s.dan) hatNguoc(-2.0, 0, .7, [.55, 1, .7], 1, 2); may("a", [-4.6 + .5 * q, -1.6, .65], [-.6, .2, .9], 54 - 8 * q, { lia: .4, net: .25, nghieng: .05 }); },
              t => { const u = ease(t / .8); S.m.hoi = 1; meoO(-2.6, 0, 0, PH, { p: { ...TU.quy, nod: -.2, eye: 1, ear: 1 } }); S.m.hoi = 1; const x = lerp(3.8, -5.4, u), y = 3.2 * sin(PI * u); ba(x, { y, st: "an", an: 1 }); bui(x, y, 1); for (let i = 0; i < 6; i++) if (u > i / 7) { const v = i / 7; glow(lerp(3.8, -5.4, v), 3.2 * sin(PI * v), .1, .7, [.55, 1, .7], .8); } if (qua(.1)) tieng("ne", .8, .8); xoayM("b", [-2.0, .8, 1.0], -.5 + 1.1 * u, 7.0, 3.4, 58, { lia: .25, net: .05 }); },
              t => { ba(lerp(3.8, -.6, ease(t / .3)), { st: "an", an: t < .3 ? 1 : 0, loai: "quat", k: 1 }); vang(-7, 0); ngaM(-7, 0); }),
            nhip_((u, q) => { const h = ease(u); ba(-5.6 + .5 * q, { st: "quat", loai: "quat", k: q, a: PH, an: 1 - h, s: -1 }); bui(-5.6, 0, 1 - h); meoO(-2.6, 0, 0, PH, { p: TU.thu(1.2 * q) }); may("c", [.6 - .6 * q, -3.2, .9], [-3.8, 0, 1.5], 58, { lia: .35, net: .1, nghieng: -.08 * q }); },
              t => { da(-2.6); const v = out((t - .15) / .9); ba(-5.0 + .7 * min(1, t / .15) - 2.6 * v, { st: t > .15 ? "choang" : "quat", loai: "quat", k: 1, fired: true, a: PH, lat: -.8 * sin(PI * v) }); if (qua(.15)) { ke("ra", { loai: "quat" }); cuNang(-3.4, -.2, 1.3, C.kem, 1.1); tieng("damda", 1, .8); } may("d", [.8, -3.8, 1.3], [-4.0, 0, 1.3], 60, { lia: .2, net: .1 }); },
              t => { ba(-5.0, { st: "quat", loai: "quat", k: 1, fired: true, a: PH }); if (qua(.3)) burst(-2.6, 0, 1.2, 26, [.66, .52, .34], { v: 8, s: .24, l: .7 }); vang(1.6, -.4); ngaM(1.6, -.4); }),
            laoX()],
        },

        ket: [
          // 1. sack mouth opens wide; the dog petrifies at the gate, too heavy to suck in
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q; const boss = () => ba(2.8, { st: "mobi", loai: "gio", k: 1, fired: true, spd: 0 }); if (s.hong) { truot(boss, -6.5); return; } boss(); hut(2.8, 1.5);
            const x = -2.4 + .8 * (s.dan ? ease(s.t / 1.4) : 1) * (1 - q); if (q > .25) da(x); else meoO(x, 0, 0, PH, { p: { ...TU.quy, roll: .08 * sin(S.t * 13) } }); if (s.k.held) { CAM.sh = max(CAM.sh, .18 * q); if (random() < .5) burst(x, rnd(.5), .1, 3, [.6, .66, .68], { v: 3, s: .16, l: .5 }); } khi(x, 0, -.1, 1.2 + q, mauKhi(), .25 + .5 * q);
            xoayM("a", [.2, 0, 1.5], -.15 - .9 * q, 8.0 - 2.6 * q, 2.0 - 1.3 * q, 58, { lia: .5, net: .04, nghieng: -.06 * q }); },
          // 2. he runs out of breath, the dog lunges and bites off the first
          () => { const s = S.s, boss = () => ba(2.6, { st: "met" }); if (s.cho) { boss(); meoO(-2.0, -.3, 0, PH, { p: TU.thu(1.2 * s.q) }); chuanBi(); may("b", [-3.9, -2.4, .7], [2.0, 0, 1.5], 56 - 6 * s.q, { lia: .4, net: .12 }); return; } if (s.hong) { truot(boss, -6); return; }
            const u = out(s.t / .2); boss(); can(lerp(-2.0, 1.2, u), lerp(-.3, -.7, u), .7 * u, s.t); if (s.don === 1) { cu(1.9, -.9, 1.5, C.kem, 1.3); tieng("trungnang", .7, 1.4); } may("c", [-.2, -3.4, 1.2], [1.8, -.3, 1.4], 52, { lia: .12, net: .1, nghieng: .1 }); },
          // 3. bite the second, the sack straps fray
          () => { const s = S.s, boss = () => ba(2.6, { st: "loang", y: s.trung ? .12 * sin(s.t * 28) : 0, lat: -.25 }); if (s.cho) { boss(); can(1.2, -.7, .7 + .1 * sin(S.t * 8), .1); chuanBi(); may("d", [4.6, -3.0, 2.6], [1.6, -.4, 1.4], 52, { lia: .3, net: .14, nghieng: -.08 }); return; } if (s.hong) { truot(boss, -6); return; }
            boss(); can(1.3 - .5 * out(s.t * 2), -.8, .9 + .3 * sin(s.t * 26), s.t); if (s.don === 1) { cu(2.0, -.9, 1.7, C.kim, 1.4); burst(2.2, -.6, 1.7, 20, [.54, .40, .22], { v: 7, s: .16, l: .7, g: -8 }); tieng("trungnang", .8, 1.6); } xoayM("e", [1.8, -.4, 1.5], -.4 + .5 * s.t, 4.0, 1.0, 54, { lia: .15, net: .14 }); },
          // 4. yank the sack; three deflate, the kids run out around the gate, the open eye remembers who went to the gate that night
          () => { const s = S.s, boss = () => ba(2.6, { st: "loang", bi: 3 }); if (s.cho) { boss(); can(1.0, -.6, .8, 0); khi(1.0, -.6, .7, 1.6, mauKhi(), .4 + .6 * s.q); chuanBi(); may("f", [-2.8 + .6 * s.q, -4.0, .6], [1.6, 0, 1.6 + .3 * s.q], 60 - 10 * s.q, { lia: .4, net: .1, nghieng: .1 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < 2.4) { const v = out((t - .3) / 1.6), giat = t > .3; if (qua(.3)) { ke("giatbi", { x: 2.6, y: 0, n: 3 }); chot(2.0, -.4, 1.7, 1.4, C.kim); } ba(2.6 + 1.8 * v, { st: "choang", xep: giat, lat: -1.0 * sin(PI * v), z: 1.6 * sin(PI * v), tre: t > 1.1 ? 2 : 0 }); meoO(lerp(1.0, -2.6, v), -.6, 2.6 * sin(PI * clamp((t - .3) / 1.3)), PH, { p: TU.da, spin: -TAU * ease(doan(t, .4, 1.4)) }); if (giat && random() < .7) hat(2.4 + rnd(1.5), rnd(1.5), 2 + rnd(1), rnd(3), rnd(3), 2, [.80, .66, .38], .26, 1.2, -6); xoayM("g", [1.4 + v, 0, 1.6 + .6 * sin(PI * v)], -.5 - .3 * v, 6.8, 1.0, 62, { lia: .1, net: .04 }); return; }
            const v = t - 2.4, ngoi = 1; if (qua(3.0)) tieng("nhay", .5, 1.4); if (qua(3.6)) tieng("nhay", .5, 1.7);
            ba(1.4, { y: -13.8, a: -2.2, st: "yen", xep: true, ngoi, tre: 3, tay: v > 3.4 ? [.3, 1.6] : [.4, .4] });
            if (v < 2.6) { meoO(-1.0, -13.4, 0, lerp(PH, PH + .6, ease(v)), { st: "di", p: { ...TU.khoe, nod: -.1 } }); may("h", [-2.6, -6.2 - .3 * v, 2.6 - .2 * v], [0, -15, 1.1], 52, { net: .14 }); return; }
            meoO(-.6, -13.4, 0, PH - .5, { st: "ngoi", p: { nod: v > 5 ? -.04 : .06, eye: v > 6.4 ? .55 : 1, ear: .2, turn: .3 * ease(v - 5) } }); glow(1.25, -14.15, 2.35, .7 + .1 * sin(S.t * 4), [1, .9, .6], .8); if (v > 3 && random() < .2) hoaMua(.2, -13.6, 1, C.kim);
            if (v < 5.4) may("i", [1.3 - .1 * (v - 2.6), -9.6, 1.7], [.6, -13.9, 1.7], 40, { net: .45 }); else xoayM("l", [.1, -13.8, 1.2], PI + .5 - .2 * (v - 5.4), 6.4 + .5 * (v - 5.4), 2.0 + .4 * (v - 5.4), 52, { lia: 1.2, net: .12 });
          },
        ],
      });
      function K_sh(k) { CAM.sh = max(CAM.sh, k); }
    },
  });

  /* ============================================================ Torch of the Heaven Army
     three ropes (bite each) → noose (counter, yank back) → line formation (jump, domino shove) → thrown torches, swat torches → rush in (brace, howl for the village).
     Finish: brace until the rope is taut, bite through, petrify so the whole squad pulls and topples backward, bark once; the captain slumps in the road, then plants a torch again. */
  R.them("duoctroi", {
    kt: { R: .9, H: 1.25, Z: 0, X: 1.9, M: 1.9, xa: 5.0, khi: 2.3, nz: 1.75, dan: "thong" },
    hoi: [
      { id: "duoctroi_thung", pha: 1, mau: .17, nhip: [J("CẮN DÂY!", 1.8, 1.0, .9, [[.1, 2, 1]]), J("CẮN NỮA!", .1, .85, .9, [[.1, 2, 1]]), J("ĐỨT NỐT!", .1, .85, 2.0, [[.14, 4, 2]])] },
      { id: "duoctroi_thong", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), J("GIẬT NGƯỢC!", .5, .9, 2.0, [[.5, 4, 2]], { cham: [[.35, .55, .4]] })] },
      { id: "duoctroi_hang", pha: 2, mau: .16, nhip: [NHAY(1.9), K("XÔ NGÃ CẢ HÀNG!", .5, .95, 2.4, [[.3, 2, 1], [.55, 2, 1], [.8, 3, 2]], { hut: .2 })] },
      { id: "duoctroi_duoc", pha: 2, mau: .17, nhip: [HOA(1.7), J("CẮN ĐUỐC!", .9, .85, .9, [[.06, 2, 1]], { hut: .12 }), LIEN("CẮN TỚI!")] },
      { id: "duoctroi_xong", pha: 3, mau: .19, nhip: [GIU(1.7), CHUONG("TRU LÊN!"), LAO] },
    ],
    ket: [TICH(2.6, .6), DON("K", "CẮN THỪNG!", .8, .9, [[.1, 1, 1]]), CK("L", "HOÁ ĐÁ!", .7, 1.0, 1.8, [[.55, 2, 2]]), CK("K", "SỦA MỘT TIẾNG!", .8, 1.1, 10.5, [[.3, 3, 2], [1.2, 1, 2]], { cham: [[0, .26, .5]] })],
    en: { "CẮN DÂY!": "BITE THE ROPE!", "CẮN NỮA!": "BITE AGAIN!", "ĐỨT NỐT!": "SNAP THE LAST ONE!", "GIẬT NGƯỢC!": "YANK IT BACK!", "XÔ NGÃ CẢ HÀNG!": "TOPPLE THE LINE!", "HOÁ ĐÁ!": "TURN TO STONE!", "CẮN ĐUỐC!": "BITE THE TORCH!", "CẮN TỚI!": "LUNGE AND BITE!", "TRU LÊN!": "HOWL!", "CẮN THỪNG!": "CHEW THE ROPES!", "SỦA MỘT TIẾNG!": "ONE GREAT BARK!" },

    canh: S => {
      const { bo, ke, song, ne, lien, tra, gat, giu, laoX, may, xoayM, vaiM, meoO, chay, cu, cuNang, cot, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, dan,
        C, K: CAM, quad, burst, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, TU } = S;
      const { nhip_, da, can, sua, boc } = chung(S);
      /** place the captain. day: ropes left; anLinh: hide the six soldiers following */
      const doi = (x, o = {}) => bo(x, { ...o, b: { day: o.day || 0, anLinh: o.anLinh || 0, ngoi: o.ngoi || 0, tay: o.tay, cuiDau: o.cuiDau || 0 } });
      /** a column of soldiers marching along a road across the arena */
      const hang = (i, x, w) => S.A.h.push({ id: i, k: "duong", src: "linh", x, y: 7, a: 0, r: 14, w: 1, t: clamp(w, .03, .97), T: 1 });
      /** torch stuck in the ground */
      const duoc = (x, y, k = 1) => { beam(x, y, 0, x, y, 1.4, .09, [.55, .32, .18]); glow(x, y, 1.55, 2.6 * k, [1, .58, .20], .85); if (random() < .5) hat(x + rnd(.1), y + rnd(.1), 1.5, rnd(.3), rnd(.3), 1.6, [1, .62, .22], .22, .6, 1); };

      /** beat where the nth rope is bitten through (counting from 1) */
      const cat = n => nhip_((u, q) => { doi(3.4, { st: "keo", loai: "goi", k: 1, fired: true, day: 4 - n }); if (n === 1 && qua(.3)) { ke("ra", { loai: "goi" }); tieng("quet", 1, .7); } const x = -2.6 + .35 * (n - 1) + .4 * u; meoO(x, 0, 0, PH, { p: { ...TU.quy, roll: .12 * sin(S.t * 19), nod: -.2 - .2 * q } }); if (random() < .4) burst(x - .4, rnd(.3), .1, 2, [.6, .52, .4], { v: 2, s: .16, l: .4 }); may("c" + n, [x - [2.6, -1.2, 1.4][n - 1], -[2.6, 3.4, 4.6][n - 1], [.6, 1.5, .5][n - 1]], [x + 1.4, 0, 1.1], 56 - 6 * q, { lia: .25, net: .14, nghieng: [.07, -.08, .1][n - 1] }); },
        t => { const x = -2.6 + .35 * (n - 1) + .4; doi(3.4 + (n === 3 ? 2.4 * out(t / .7) : .2), { st: n === 3 ? "choang" : "keo", loai: "goi", k: 1, fired: true, day: 3 - n, lat: n === 3 ? -1.2 * sin(PI * clamp(t / 1.4)) : -.15 }); can(x + .3, 0, .5 * sin(PI * clamp(t / .6)), t); if (S.s.don >= 1) { quad(2, x + .8, -.2, .9, .4, 3, .16, C.trang, 1); burst(x + .8, -.2, .9, 16, [.80, .66, .38], { v: 7, s: .18, l: .5, g: -9 }); tieng("trungnang", .8, 1 + .2 * n); } if (n === 3) { if (S.s.don === 2) { ke("dutday", { x: 3.4, y: 0 }); tieng("songda", .9, 1); } may("z", [-5.0, -4.4, 1.6], [2.0, 0, 1.2], 62, { lia: .25, net: .06 }); } else may("c" + n, [x - [2.6, -1.2][n - 1], -[2.6, 3.4][n - 1], [.6, 1.5][n - 1]], [x + 1.4, 0, 1.1], 50, { lia: .15, net: .14 }); },
        t => { doi(3.4, { st: "keo", loai: "goi", k: 1, fired: true, day: 4 - n }); vang(-6, 0, [-.4, 0, .6]); ngaM(-6, 0); });

      return boc({
        ra: w => { const u = ease(w / 1.8), x = lerp(10, 4.4, u); doi(x, { st: w > 1.9 ? "gam" : "nghi", spd: w < 1.8 ? 3 : 0, di: w < 1.8 ? 3 : 0 }); if (qua(.3) || qua(.75) || qua(1.2) || qua(1.65)) { tieng("dap", .5, .6); CAM.sh = max(CAM.sh, .25); } if (qua(3.3)) { tieng("quet", .7, .7); quad(1, x, 0, 2, 1, 9, .6, [1, .6, .24], .8); } },

        hoi: {
          duoctroi_thung: [cat(1), cat(2), cat(3)],

          duoctroi_thong: [
            tra(0, { dau: (x, u) => { doi(x, { st: "thong", loai: "dan", k: u }); if (qua(.2)) ke("bao", { loai: "dan" }); }, nem: x => doi(x, { st: "thong", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .8, 1.2); } }),
            tra(1, { dau: (x, u) => doi(x, { st: "thong", loai: "dan", k: u }), nem: x => doi(x, { st: "thong", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("quet", .8, 1.4); } }),
            nhip_((u, q) => { doi(3.8, { st: "keo", loai: "goi", k: 1, fired: true, day: 1 }); meoO(-1.8 - .9 * q, 0, 0, PH, { p: { ...TU.quy, pitch: .8, mouth: 1, nod: -.1 } }); chuanBi(); may("d", [-.2, -5.8, .7], [.6, 0, 1.2], 58, { lia: .4, net: .06, nghieng: -.05 * q }); },
              t => { const g = out((t - .25) / .8); doi(lerp(3.8, -4.6, g), { st: t > .25 ? "choang" : "keo", loai: "goi", k: 1, fired: true, day: t < .5 ? 1 : 0, z: 3.6 * sin(PI * g), lat: -3 * g, y: 1.2 * g }); meoO(-2.7 + 1.2 * ease(t / .4), 0, 0, PH, { p: { ...TU.tu(1), nod: -.45, mouth: 1 } }); if (qua(.25)) { tieng("quet", 1, .6); vach(.6); } if (S.s.don === 2) { cuNang(1.0, 0, 3.4, C.kim, .9); tieng("songda", .8, 1.2); } may("e", [-2.4 - 1.0 * g, -6.6, .8 + .8 * g], [0, 0, 1.6 + 1.6 * sin(PI * g)], 64, { lia: .2, net: .04, nghieng: .08 * sin(PI * g) }); },
              t => { doi(3.8, { st: "keo", loai: "goi", k: 1, fired: true, day: 1 }); vang(2.0, -.6, [-.8, 0, .8]); ngaM(2.0, -.6); })],

          duoctroi_hang: [
            ne("nhay", { may: u => may("a", [-7.4 + u, -4.8, 5.6 - 1.4 * u], [-1.6, 1, .6], 60, { net: .04, nghieng: .06 }), dan: u => { doi(4.4, { st: "hang", loai: "net", k: u, anLinh: 1 }); if (qua(.2)) { ke("bao", { loai: "net" }); tieng("canhbao", .6, .6); } for (let i = 0; i < 3; i++) if (u > .2 * i) hang(500 + i, -5.5 + 1.8 * i, .12 * u); }, toi: q => { doi(4.4, { st: "hang", loai: "net", k: 1, anLinh: 1 }); for (let i = 0; i < 3; i++) hang(500 + i, -5.5 + 1.8 * i, lerp(.12, .5 - .05 * i, q)); }, qua: T => { doi(4.4, { st: "hang", loai: "net", k: 1, fired: true, anLinh: 1 }); for (let i = 0; i < 3; i++) hang(500 + i, -5.5 + 1.8 * i, .5 - .05 * i + .7 * T); if (qua(0)) { ke("ra", { loai: "net" }); tieng("dap", .8, .7); } } }),
            nhip_((u, q) => { doi(3.6, { st: "nghi", anLinh: 1 }); for (let i = 0; i < 3; i++) hang(510 + i, -.8 + 1.5 * i, .46 + .02 * sin(S.t * 6 + i)); meoO(-4.2, -.2, 0, PH, { p: TU.thu(1.3 * q) }); chuanBi(); may("b", [-6.4, -1.4 - 1.2 * u, .5], [1.0, .2, 1.2], 58 - 8 * q, { lia: .4, net: .12 }); },
              t => { const x = lerp(-4.2, 2.0, out(t / .85)); meoO(x, -.2, .5 * abs(sin(t * 12)), PH, { p: TU.bo }); vet(0, x - .5, -.2, .8, .8, mauKhi()); for (let i = 0; i < 3; i++) { const xi = -.8 + 1.5 * i, moc = [.3, .55, .8][i]; if (t < moc) hang(510 + i, xi, .46); else if (qua(moc)) { cu(xi, -.4, 1.0, C.kem, 1.2); tieng("damda", .8, .9 + .15 * i); } if (t >= moc) { const v = t - moc; burst_(xi + 4 * v, .2 * i, max(.2, 1 + 5 * v - 9 * v * v), v); } } doi(3.6 + 2.2 * out((t - .8) / .8), { st: t > .8 ? "choang" : "loang", anLinh: 1, lat: -1.2 * sin(PI * clamp((t - .8) / 1.2)) }); if (S.s.don === 2) cuNang(2.8, -.2, 1.2, mauKhi(), 1.1); xoayM("c", [x + .8, 0, 1.0], -.75 + .25 * t, 5.6 + t, 1.3, 62, { lia: .15, net: .05 }); },
              t => { doi(3.6, { st: "gam" }); for (let i = 0; i < 3; i++) hang(510 + i, -.8 + 1.5 * i, .46 + .3 * t); vang(-6.6, -.4); ngaM(-6.6, -.4); })],

          duoctroi_duoc: [
            nhip_((u, q) => { doi(4.4, { st: "mua", loai: "mua", k: u }); if (qua(.2)) ke("bao", { loai: "mua" }); da(-3.0); for (let i = 0; i < 5; i++) { const x = [-3.0, -1.4, -4.6, -2.0, -.4][i], y = [0, .8, .5, -1.3, -.3][i]; S.A.h.push({ id: 520 + i, k: "tron", src: "duoc", x, y, r: 1.2, t: (.2 + .25 * u + .45 * q * q) - .05 * (i && 1) * i / 2, T: 1 }); } may("a", [-3.0 + 2.2 * (1 - q), -5.4, .55], [-2.6, 0, 2.6 - 1.4 * q], 66, { lia: .35, net: .05, nghieng: -.06 }); },
              t => { doi(4.4, { st: "met" }); da(-3.0); if (qua(0)) { ke("ra", { loai: "mua" }); tieng("damda", 1, .8); cuNang(-3.0, 0, 1.4, [1, .6, .24], 1); for (const [x, y] of [[-1.4, .8], [-4.6, .5], [-2.0, -1.3], [-.4, -.3]]) { cot(x, y, .7, 2.6, .9, [1, .55, .2]); burst(x, y, .3, 20, [1, .6, .22], { v: 6, s: .2, l: .9, g: -8 }); } } const g = ease(t / 1.2); for (const [x, y] of [[-4.6, .5], [-.4, -.3]]) glow(x, y, .3, 2 * (1 - g), [1, .58, .2], .7); xoayM("b", [-2.8, 0, 1.1], -.2 - .7 * g, 4.6, .8, 56, { lia: .2, net: .14 }); },
              t => { doi(4.4, { st: "gam" }); if (qua(.3)) cot(-3.0, 0, 1, 3, .9, [1, .55, .2]); vang(-6, -.5); ngaM(-6, -.5); }),
            gat(0, { toi: (x, u) => doi(x, { st: "nghi", spd: 4, di: 4 }), dom: (x, i, k, fired) => { doi(x, { st: "quet", loai: "quat", k, fired, s: 1, anLinh: 1 }); if (!fired) glow(x - .4, -.9 + 1.8 * k, 2.0 - .4 * k, 2.2, [1, .58, .2], .8); }, no: () => { ke("ra", { loai: "quat" }); tieng("quet", 1, .8); } }),
            lien({ cho: () => doi(2.9, { st: "loang", anLinh: 1, cuiDau: .3 }) })],

          duoctroi_xong: [
            giu({ mx: -2.6, tx: -.4, Rm: 8.4, boss: u => { doi(lerp(7, 2.4, u * u), { st: "xong", loai: "lao", k: u, fired: u > .5, di: 6 }); if (qua(.2)) ke("bao", { loai: "lao" }); if (random() < .5) burst(S.b.x, rnd(1), .1, 3, [.6, .52, .4], { v: 3, s: .2, l: .5 }); },
              ep: q => { doi(.3 + .5 * q + rnd(.04), { st: "xong", loai: "lao", k: 1, fired: true }); glow(-1.2, 0, 1.2, 2 + 2 * q, [1, .66, .3], .6); for (let i = 0; i < 2; i++) hat(-1.2, rnd(.6), 1 + rnd(.6), rnd(6), rnd(6), 4 * random(), [1, .7, .3], .2, .4, -8); },
              vo: u => { doi(.8 + 3.4 * u, { st: "choang", lat: -1.0 * sin(PI * u) }); if (qua(.12)) { cuNang(-1.2, 0, 1.2, mauKhi(), 1); tieng("songda", 1, .9); } } }),
            nhip_((u, q) => { doi(3.8, { st: "loang" }); meoO(-3.4, 0, 0, PH, { st: "ngoi", p: { nod: -.2 - .5 * q, mouth: q, eye: 1 - .9 * q, ear: -.2 } }); chuanBi(); may("c", [-2.0, -3.6, .45], [-3.2, 0, 1.4 + 1.6 * q], 60, { lia: .35, net: .14, nghieng: .06 * q }); },
              t => { const no = t > .6, v = out((t - .6) / 1.2); meoO(-3.4, 0, 0, PH, { st: "ngoi", p: { nod: -.75, mouth: 1, eye: .1, ear: -.2 } }); if (t < .9) for (let i = 0; i < 3; i++) if (t > i * .18) song(-3.4, 0, .5 + (t - i * .18) * 9); if (qua(.05)) tieng("keu", 1, .55); for (let i = 0; i < 8; i++) if (t > .25 + .06 * i) duoc(-6.5 + 1.7 * i, 4.2 + .6 * (i % 2), .9); doi(3.8 + 3.2 * v, { st: no ? "choang" : "loang", lat: -1.0 * sin(PI * v) }); if (S.s.don === 2) cuNang(3.0, -.2, 1.3, C.kim, 1.2); may("d", [-6.4 - .4 * t, -5.8, 2.4 + t * .5], [-.6 + v, .8, 1.3], 62, { lia: .3, net: .03 }); },
              t => { doi(3.8, { st: "gam" }); vang(-6.6, 0); ngaM(-6.6, 0); }),
            laoX()],
        },

        ket: [
          // 1. three ropes loop on; brace front paws at the chalk line until the ropes are fully taut
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q; const boss = () => doi(4.0, { st: "keo", loai: "goi", k: 1, fired: true, day: 3 }); if (s.hong) { truot(boss, -5.5); return; } boss(); const x = -2.2 - .5 * q + .6 * (s.dan ? 1 - ease(s.t / 1.2) : 0); meoO(x, 0, 0, PH, { p: { ...TU.quy, roll: .06 * sin(S.t * 23) * (1 + q), puff: 1 + q } }); if (random() < .3 + q) burst(x + .2, rnd(.4), .1, 2, [.6, .52, .4], { v: 3, s: .16, l: .4 }); if (s.k.held) { CAM.sh = max(CAM.sh, .16 * q); hatNguoc(x, 0, 1, mauKhi(), 2, 2); }
            xoayM("a", [.7, 0, 1.0], -.05 + .25 * q, 7.6 - 2.0 * q, 2.4 - 1.8 * q, 58, { lia: .5, net: .05, nghieng: .06 * q }); },
          // 2. bite repeatedly, the ropes snap one by one
          () => { const s = S.s, con = !s.cho && !s.hong ? 1 : s.dan ? 3 : s.k.pos > .66 ? 2 : 3; const boss = () => doi(4.0, { st: "keo", loai: "goi", k: 1, fired: true, day: con }); if (s.hong) { truot(boss, -6); return; } boss(); const p = s.dan ? 0 : s.cho ? s.k.pos : 1; can(-2.7 + .5 * p, 0, .15 + .2 * Math.max(0, sin(S.t * 18)), S.t); if (s.cho && !s.dan && random() < .5) burst(-1.9, rnd(.3), .9, 3, [.80, .66, .38], { v: 5, s: .14, l: .4, g: -9 }); if (s.trung && qua(.15)) { tieng("trungnang", .9, 1.3); quad(2, -1.6, 0, 1, .4, 3.5, .18, C.trang, 1); } may("b", [-4.4 + .8 * p, -2.6 + .4 * p, .7], [-.4, 0, 1.1], 56 - 8 * p, { lia: .3, net: .14, nghieng: -.06 }); },
          // 3. petrify just as the squad heaves: the pull misses and they pitch forward
          () => { const s = S.s, boss = () => doi(4.0, { st: "keo", loai: "goi", k: 1, fired: true, day: 2 }); if (s.cho) { boss(); meoO(-2.2, 0, 0, PH, { p: { ...TU.quy, pitch: .9 } }); may("c", [-3.8, -3.4, .9], [1.0, 0, 1.2], 56, { lia: .4, net: .12, nghieng: .06 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t; da(-2.2); if (t < .55) { boss(); glow(-1.8, 0, .9, 2.6 * t, [.80, .84, .82], .7); if (random() < .6) burst(-2.2, 0, .1, 3, [.6, .66, .68], { v: 3, s: .2, l: .5 }); } else { const v = out((t - .55) / .9); doi(lerp(4.0, 6.4, v), { st: "choang", day: 0, lat: -1.6 * sin(PI * clamp(v)), z: 1.6 * sin(PI * v) }); if (qua(.55)) { ke("dutday", { x: 4.0, y: 0 }); tieng("songda", 1, .8); chot(-1.6, -.2, 1.0, 1.0, C.kem); } } xoayM("d", [.4, 0, 1.2], -.6 + .35 * t, 6.2, 1.1, 60, { lia: .2, net: .06 }); },
          // 4. one bark; the captain slumps and asks, Tuất says it is waiting for a friend, he plants a torch again
          () => { const s = S.s, boss = () => doi(3.4, { st: "met" }); if (s.cho) { boss(); sua(-2.6, 0, s.q); chuanBi(); may("e", [-1.0, -3.0 + .4 * s.q, .5], [-2.4, 0, 1.3 + .5 * s.q], 58 - 6 * s.q, { lia: .4, net: .14, nghieng: -.08 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < 2.6) { sua(-2.6, 0, t < 1 ? 1 : .2); if (t < 1.2) for (let i = 0; i < 3; i++) if (t > .15 + i * .2) song(-2.6, 0, .5 + (t - .15 - i * .2) * 10); if (qua(.3)) { tieng("keu", 1, .7); chot(-1.6, 0, 1.4, 1.2); } const v = out((t - .4) / 1.6); doi(3.4 + 4 * v, { st: "choang", lat: -1.4 * sin(PI * v), z: 2.4 * sin(PI * v) }); xoayM("f", [1.0 + 2 * v, 0, 1.4], -.45 - .4 * v, 8.0, 1.6, 62, { lia: .2, net: .04 }); return; }
            const v = t - 2.6, x = 2.2;
            if (v < 2.4) { doi(x, { y: .2, st: "yen", ngoi: 1, tay: [.5, .5] }); meoO(-1.4, -.2, 0, PH, { st: "di", p: TU.khoe }); may("g", [-4.2 + .2 * v, -4.6, 2.0], [.8, 0, 1.0], 52, { net: .2 }); }
            else if (v < 5) { doi(x, { y: .2, st: "yen", ngoi: 1, tay: [1.3, .4], cuiDau: .1 }); meoO(-.8, -.2, 0, PH, { st: "ngoi", p: { nod: -.06, ear: .2 } }); may("h", [-2.6, -3.4 + .2 * (v - 2.4), 1.2], [1.6, .1, 1.3], 42, { net: .45 }); }
            else if (v < 6.6) { doi(x, { y: .2, st: "yen", ngoi: 1, cuiDau: .5, tay: [.4, .4] }); meoO(-.8, -.2, 0, PH, { st: "ngoi", p: { nod: -.14, mouth: .4 * Math.abs(sin(S.t * 9)) * (v < 6 ? 1 : 0), eye: 1 } }); may("i", [1.4, -3.0, 1.0], [-.7, -.2, 1.1], 40, { net: .55 }); }
            else { const w = ease((v - 6.6) / 1.0); doi(lerp(x, 1.1, w), { y: .2, st: "yen", ngoi: 0, tay: [lerp(1.8, .4, w), .4], anLinh: 0 }); meoO(-.9, -.2, 0, PH, { st: "ngoi", p: { nod: -.1, eye: 1, turn: .3 * ease(v - 7.2) } }); if (qua(2.6 + 7.3)) { tieng("damda", .7, 1.1); burst(0, -.6, .2, 14, [.6, .52, .4], { v: 3, s: .2, l: .5 }); } if (v > 7.3) duoc(0, -.6, ease((v - 7.3) * 2)); xoayM("l", [-.1, -.3, 1.1], -.25 - .15 * (v - 6.6), 5.4 + .9 * (v - 6.6), 1.0 + .5 * (v - 6.6), 52, { lia: 1.0, net: .15 }); }
          },
        ],
      });
      function burst_(x, y, z, v) { if (v < .8) { glow(x, y, z, 1.6 * (1 - v), [.9, .4, .24], .9); hat(x, y, z, rnd(2), rnd(2), rnd(1), [.95, .74, .34], .3, .3, -8); } }
    },
  });

  /* ============================================================ The Gate
     night wind pushes the gate shut (brace then shoulder) → bar swings (duck, bite the bar) → falling tiles → flying leaves (bark them away) → gate slams (dash, petrify to block, shove it back).
     Finish: stay awake through the drowsiness, seize the bronze ring knocker, petrify to wedge the gate, shoulder it wide open, then lie right in the doorway and wait. */
  R.them("canhcong", {
    kt: { R: 1.9, H: 2.0, Z: 0, X: 3.2, M: 2.5, xa: 7.6, khi: 3.6, nz: 2.3, dan: "la" },
    hoi: [
      { id: "canhcong_gio", pha: 1, mau: .17, nhip: [GIU(1.8), K("HUÝCH VAI!", .4, .95, 2.4, [[.3, 2, 1], [.7, 5, 2]], { hut: .2 })] },
      { id: "canhcong_then", pha: 1, mau: .17, nhip: [L("CÚI ĐẦU!", 1.7, 1.0, 1.3, { cham: [[.05, .55, .4]], hut: .06 }), J("CẮN THEN!", .5, .9, 2.4, [...mua(.3, 5, .14), [1.2, 4, 2]], { hut: .25 })] },
      { id: "canhcong_ngoi", pha: 2, mau: .16, nhip: [HOA(1.7), L("LÁCH!", .25, .8, .9, { hut: .12 }), J("CẮN MỞ!", .4, .9, 2.0, [[.2, 2, 1], [.5, 4, 2]])] },
      { id: "canhcong_la", pha: 2, mau: .17, nhip: [TRA(1.6), TRA(.1), CHUONG("SỦA TAN LÁ!")] },
      { id: "canhcong_sap", pha: 3, mau: .19, nhip: [J("PHÓNG TỚI!", 1.8, 1.0, 1.0, [[.5, 1, 1]], { hut: .2 }), HOA(.3), K("BẬT TUNG CỔNG!", .5, 1.0, 3.0, [[.3, 3, 2], [.9, 4, 2]], { cham: [[0, .26, .5]], hut: .2 })] },
    ],
    ket: [TICH(2.8, .5), CK("L", "NGOẠM KHOEN!", .6, .95, 1.4, [[.2, 2, 1]]), CK("L", "CHÊM BẰNG ĐÁ!", .5, .95, 1.8, [[.5, 2, 2]]), CK("K", "ĐẨY MỞ TOANG!", .9, 1.1, 10.5, [[.4, 3, 2], [1.6, 1, 2]], { cham: [[0, .3, .5]] })],
    en: { "HUÝCH VAI!": "SHOULDER IT!", "CÚI ĐẦU!": "HEAD DOWN!", "CẮN THEN!": "BITE THE CROSSBAR!", "HOÁ ĐÁ!": "TURN TO STONE!", "CẮN MỞ!": "BITE IT OPEN!", "SỦA TAN LÁ!": "BARK THE LEAVES AWAY!", "PHÓNG TỚI!": "DASH IN!", "BẬT TUNG CỔNG!": "BURST THE GATE!", "NGOẠM KHOEN!": "SEIZE THE KNOCKER!", "CHÊM BẰNG ĐÁ!": "WEDGE IT IN STONE!", "ĐẨY MỞ TOANG!": "SHOVE IT WIDE!" },

    canh: S => {
      const { bo, ke, song, ne, tra, giu, may, xoayM, vaiM, meoO, chay, cu, cuNang, nuocVo, vet, khi, vach, qua, mauKhi, chuanBi, hatNguoc, vang, ngaM, truot, chot, hoaMua,
        C, K: CAM, quad, burst, glow, hat, beam, tieng, sin, cos, PI, PH, TAU, abs, random, rnd, max, min, clamp, lerp, ease, out, doan, TU } = S;
      const { nhip_, da, can, sua, boc } = chung(S);
      /** place the gate. dong: how far shut (0 wide open, 1 fully closed) */
      const cg = (x, o = {}) => bo(x, { ...o, b: { dong: o.dong ?? .35, dongPhim: undefined, hien: false } });
      const gio = k => { for (let i = 0; i < 5; i++) hat(-7 + rnd(2), rnd(4), .3 + 3.4 * random(), 17 * k, rnd(1), rnd(.5), i % 2 ? [.62, .82, .78] : [.45, .60, .28], .18, .8, 0, 0); };
      const ngoi = (i, x, y, w) => S.A.h.push({ id: 600 + i, k: "tron", src: "ngoi", x, y, r: 1.2, t: clamp(w, .02, .98), T: 1 });
      const den = (x, y, k = 1) => { glow(x, y, 2.9, 3.0 * k, [1, .62, .28], .7); };

      return boc({
        ra: w => { const k = .2 + .65 * ease(w / 2) - .3 * ease((w - 3) / .5); cg(3.6, { st: w > 3 ? "gam" : "nghi", dong: k }); gio(.5); if (qua(.3)) tieng("damda", .7, .45); if (qua(1.3)) tieng("damda", .6, .4); if (qua(3.0)) { tieng("songda", .8, .6); CAM.sh = max(CAM.sh, .5); } },

        hoi: {
          canhcong_gio: [
            giu({ mx: -2.4, tx: 0, Rm: 9.6, boss: u => { cg(3.4, { st: "gio", loai: "gio", k: u, dong: .3 + .4 * u }); if (qua(.3)) { ke("bao", { loai: "gio" }); tieng("ne", .9, .4); } gio(u); },
              ep: q => { cg(3.4, { st: "gio", loai: "gio", k: 1, fired: true, dong: .75 - .15 * q }); gio(1.4); if (random() < .3) burst(-2.6, rnd(.4), .1, 3, [.6, .52, .4], { v: 3, s: .16, l: .4 }); },
              vo: u => { cg(3.4, { st: "loang", dong: .6 - .25 * u }); gio(1 - u); if (qua(.15)) tieng("damda", .8, .9); } }),
            nhip_((u, q) => { cg(3.4, { st: "nghi", dong: .6 + .15 * u }); meoO(-3.4 - .6 * q, -.6, 0, PH - .2, { p: TU.thu(1.4 * q) }); chuanBi(); may("b", [-5.8, -3.2, .7], [2.0, 0, 2.0], 60 - 6 * q, { lia: .4, net: .1 }); },
              t => { const lan2 = t > .5, x = t < .3 ? lerp(-3.4, 1.4, (t / .3) ** 2) : lan2 ? lerp(.4, 1.6, ease((t - .5) / .2)) : lerp(1.4, .4, ease((t - .3) / .2)); meoO(x, -.6, .3 * sin(PI * clamp(t / .3)), PH - .2, { p: { ...TU.dam, roll: -.35 } }); vet(0, x - .5, -.6, .8, .7, mauKhi()); const mo = t < .3 ? .7 : t < .7 ? .7 - .3 * out((t - .3) * 5) : .4 - .38 * out((t - .7) * 4); cg(3.4 + .4 * sin(PI * clamp((t - .7) / .3)), { st: "loang", dong: mo }); if (S.s.don === 1) { cu(2.0, -.9, 1.5, C.kem, 1.5); tieng("damda", .9, .8); } if (S.s.don === 2) { cuNang(2.2, -.6, 1.6, C.kim, 1.2); tieng("songda", 1, .9); } xoayM("c", [1.8, -.3, 1.8], -1.0 + .5 * t, 6.6, 1.1, 58, { lia: .15, net: .08, nghieng: .06 * (1 - t / 2.4) }); },
              t => { cg(3.4, { st: "gio", loai: "gio", k: 1, fired: true, dong: .9 }); gio(1.6); vang(-7, -.6); ngaM(-7, -.6); })],

          canhcong_then: [
            ne("lach", { nz: 2.2, dan: u => { cg(4.6, { st: "then", loai: "quat", k: u, s: 1, dong: .4 }); if (qua(.2)) ke("bao", { loai: "quat" }); }, toi: q => cg(lerp(4.6, -1.6, q ** 1.6), { st: "then", loai: "quat", k: 1, fired: q > .55, s: 1, dong: .4 }), qua: T => { cg(-1.6 + 8 * out(T / .9), { st: "then", loai: "quat", k: 1, fired: true, s: 1, dong: .4 }); if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .5); quad(2, -3, 0, 1.4, 1, 8, .3, [.56, .40, .24], .9); } } }),
            nhip_((u, q) => { cg(3.4, { st: "then", loai: "quat", k: .4, s: 1, dong: .5 }); meoO(-2.0, -.8, 0, PH, { p: TU.thu(q) }); chuanBi(); may("b", [-3.6, -3.6, 1.0], [2.0, -.6, 1.8], 56, { lia: .35, net: .12, nghieng: -.06 * q }); },
              t => { const g = clamp(t / .2), no = t > 1.2, rg = no ? 0 : sin(t * 34) * .1; cg(3.4 + rg + .6 * out((t - 1.2) / .5), { st: no ? "choang" : "loang", dong: .5 - .25 * ease(t), y: rg }); can(lerp(-2.0, 1.2, g), -1.0, 1.6 * g + (no ? 0 : .15 * sin(t * 30)), t); if (S.s.don === 0) { cu(1.9, -1.4, 2.0, C.kem, .7); burst(1.9, -1.3, 2.0, 8, [.56, .40, .24], { v: 6, s: .16, l: .6, g: -9 }); } if (S.s.don === 2) { cuNang(1.9, -1.2, 2.0, mauKhi(), 1.2); tieng("songda", .9, 1.3); burst(1.9, -1.2, 2.0, 50, [.56, .40, .24], { v: 10, s: .24, l: 1, g: -9 }); } xoayM("c", [1.8, -.8, 1.9], -.7 + .5 * t / 1.2, 5.0, 1.4, 54, { lia: .15, net: .14 }); },
              t => { cg(3.4, { st: "then", loai: "quat", k: 1, fired: true, s: 1, dong: .6 }); vang(-7, .6); ngaM(-7, .6); })],

          canhcong_ngoi: [
            nhip_((u, q) => { cg(3.8, { st: "ngoi", loai: "mua", k: u, dong: .45 }); if (qua(.2)) ke("bao", { loai: "mua" }); da(-2.6); for (let i = 0; i < 5; i++) ngoi(i, [-2.6, -1.0, -4.2, -.2, -3.6][i], [0, .9, .7, -1.0, -1.4][i], .1 + .35 * u + .5 * q * q - .03 * i); may("a", [-6.4, -4.4 + q, 3.6 - 2.4 * q], [-1.8, 0, 1.6], 60, { lia: .4, net: .05, nghieng: .05 }); },
              t => { cg(3.8, { st: "met", dong: .45 }); da(-2.6); if (qua(0)) { ke("ra", { loai: "mua" }); tieng("damda", 1, 1.1); cuNang(-2.6, 0, 1.4, C.kem, .8); for (const [x, y] of [[-2.6, 0], [-1.0, .9], [-4.2, .7], [-.2, -1], [-3.6, -1.4]]) burst(x, y, .4, 18, [.62, .30, .20], { v: 6, s: .2, l: .8, g: -10 }); } xoayM("b", [-2.6, 0, 1.0], -.1 - .5 * t, 4.4, .7, 54, { lia: .2, net: .15 }); },
              t => { cg(3.8, { st: "gam", dong: .6 }); if (qua(.3)) burst(-2.6, 0, 1.2, 30, [.62, .30, .20], { v: 8, s: .2, l: .7, g: -9 }); vang(-6, -.4); ngaM(-6, -.4); }),
            nhip_((u, q) => { cg(3.8, { st: "ngoi", loai: "mua", k: 1, fired: true, dong: .55 }); meoO(-2.6, 0, 0, PH, { p: TU.thu(q) }); ngoi(9, -2.6, 0, .5 + .45 * q); may("c", [-4.8, -1.6, .5], [-2.0, 0, 2.2], 62, { lia: .2, net: .1, nghieng: -.08 }); },
              t => { cg(3.8, { st: "met", dong: .55 }); const u = out(t / .35); meoO(lerp(-2.6, -1.4, u), -1.6 * u, .4 * sin(PI * u), PH, { p: { ...TU.thu(.6), roll: -.6 * sin(PI * u) } }); if (qua(.08)) { burst(-2.6, 0, .3, 30, [.62, .30, .20], { v: 8, s: .24, l: .8, g: -10 }); tieng("damda", .8, 1.3); } may("d", [-5.0, -4.6, .9], [-1.8, -.4, 1.0], 56, { lia: .15, net: .1 }); },
              t => { cg(3.8, { st: "gam", dong: .65 }); vang(-6.4, .4); ngaM(-6.4, .4); }),
            nhip_((u, q) => { cg(3.4, { st: "met", dong: .65 }); meoO(-1.8, -.9, 0, PH, { p: TU.thu(1.3 * q) }); chuanBi(); may("e", [-3.4, -2.2, .7], [2.6, -.4, 1.9], 56 - 6 * q, { lia: .3, net: .12 }); },
              t => { const g = out(t / .2), keo = ease((t - .2) / .3); can(lerp(-1.8, 1.4, g) - 1.6 * keo, -.9, 1.3 * g - .5 * keo, t); cg(3.4, { st: "loang", dong: .65 - .55 * keo }); if (qua(.2)) { tieng("damda", .9, .9); cu(1.8, -1.2, 1.6, C.kem, 1.3); } if (S.s.don === 2) { cuNang(1.0, -1.0, 1.5, mauKhi(), 1.1); tieng("songda", .9, 1.1); } xoayM("f", [1.0, -.4, 1.7], -.5 - .4 * keo, 6.4, 1.2, 58, { lia: .2, net: .08 }); },
              t => { cg(3.4, { st: "gam", dong: .75 }); vang(-6.4, -.6); ngaM(-6.4, -.6); })],

          canhcong_la: [
            tra(0, { dau: (x, u) => { cg(x, { st: "la", loai: "dan", k: u }); if (qua(.2)) ke("bao", { loai: "dan" }); gio(.6); }, nem: x => cg(x, { st: "la", loai: "dan", k: 1, fired: true }), no: () => { ke("ra", { loai: "dan" }); tieng("ne", .8, 1.5); } }),
            tra(1, { dau: (x, u) => cg(x, { st: "la", loai: "dan", k: u }), nem: x => { cg(x, { st: "la", loai: "dan", k: 1, fired: true }); gio(.6); }, no: () => { ke("ra", { loai: "dan" }); tieng("ne", .8, 1.7); } }),
            nhip_((u, q) => { cg(3.8, { st: "la", loai: "dan", k: u, dong: .55 }); for (let i = 0; i < 40; i++) { const a = S.t * 3 + i * 2.4, r = 1 + (i % 7) * .35; glow(-.4 + r * cos(a) * .4, r * sin(a), 1.4 + r * sin(a * 1.3) * .5, .3, [.55, .70, .28], .7); } sua(-3.6, 0, q); chuanBi(); may("c", [-6.2, -2.0, 1.0], [.4, 0, 1.8], 60, { lia: .35, net: .06 }); },
              t => { sua(-3.6, 0, 1); if (t < .8) for (let i = 0; i < 2; i++) if (t > i * .2) song(-3.0, 0, .6 + (t - i * .2) * 11); if (qua(.08) || qua(.3)) tieng("keu", 1, .85); const v = out(t / .9); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 1 + (i % 7) * .35 + 9 * v; if (v < .95) hat(-.4 + r * cos(a), r * sin(a), 1.4 + r * sin(a * 1.3) * .3, cos(a) * 3, sin(a) * 3, 1, [.55, .70, .28], .2, .2, 0); } const tr = t > .6; cg(3.8 + 1.0 * out((t - .6) / .8), { st: tr ? "choang" : "loang", dong: .55 - .5 * out((t - .6) * 3) }); if (S.s.don === 2) cuNang(2.8, -.5, 1.8, C.kim, 1.2); xoayM("d", [.8, 0, 1.6], -.35 - .35 * t, 8.6, 2.0, 60, { lia: .25, net: .05 }); },
              t => { cg(3.8, { st: "gam", dong: .7 }); gio(1.5); vang(-7, 0); ngaM(-7, 0); })],

          canhcong_sap: [
            nhip_((u, q) => { cg(3.4, { st: "sap", loai: "sap", k: u * .6 + .4 * q, dong: .7 }); if (qua(.3)) { ke("sapdong"); ke("bao", { loai: "sap" }); tieng("canhbao", .7, .5); } meoO(-5.0, 0, 0, PH, { p: TU.thu(1.3 * q) }); den(3.4, -1); may("a", [-7.6 + q, -1.4, .55], [3.0, 0, 2.4], 54 - 8 * q, { lia: .4, net: .1, nghieng: .06 * q }); },
              t => { const u = clamp(t / .7); meoO(lerp(-5.0, 1.0, u * u), 0, .2 * abs(sin(t * 14)), PH, { p: TU.bo }); vet(0, S.m.x - .5, 0, .8, .9, mauKhi()); vach(.8, 1); cg(3.4, { st: "sap", loai: "sap", k: 1, dong: .7 }); may("b", [S.m.x - 3.0, -1.8, 1.0], [S.m.x + 3, 0, 1.8], 70, { lia: .1, net: 0 }); },
              t => { cg(3.4, { st: "sap", loai: "sap", k: 1, fired: true, dong: 1 }); vang(-7, 0, [-2.4, 0, .5]); ngaM(-7, 0); }),
            nhip_((u, q) => { cg(3.4, { st: "sap", loai: "sap", k: q, dong: .7 }); da(1.8); may("c", [-.4, -3.8 + .6 * q, .7], [2.6, 0, 1.8], 54 - 6 * q, { lia: .2, net: .14, nghieng: -.08 * q }); },
              t => { da(1.8); const sap = out(t / .12), nay = ease((t - .15) / .5); cg(3.4 + .3 * sin(PI * clamp(t / .6)), { st: "sap", loai: "sap", k: 1, fired: true, dong: .7 + .3 * sap - .5 * nay }); if (qua(.1)) { ke("chancong", { x: 1.8, y: 0 }); tieng("choang", 1, .8); cuNang(2.4, -.6, 1.4, C.kem, 1.3); CAM.sh = max(CAM.sh, 1); } may("d", [-.2, -4.2, 1.1], [2.4, 0, 1.6], 58, { lia: .2, net: .1 }); },
              t => { cg(3.4, { st: "sap", loai: "sap", k: 1, fired: true, dong: 1 }); if (qua(.25)) ke("ra", { don: "sap", loai: "sap" }); vang(-6, -.8); ngaM(-6, -.8); }),
            nhip_((u, q) => { cg(3.4, { st: "loang", dong: .7 }); meoO(1.4 - .5 * q, 0, 0, PH, { p: TU.thu(1.6 * q) }); khi(1.2, 0, -.1, 1.6 + 1.2 * q, mauKhi(), .4 + .6 * q); chuanBi(); may("e", [-2.0, -2.8 - .8 * q, .5], [3.0, 0, 2.6], 60, { lia: .3, net: .08, nghieng: .09 * q }); },
              t => { const g = out(t / .3); meoO(lerp(.9, 2.4, g), 0, .9 * sin(PI * clamp(t / 1.0)), PH, { p: { ...TU.vung, pitch: .2 } }); const mo = t < .3 ? .7 : .7 - .68 * out((t - .3) * 2), v = out((t - .9) / 1.0); cg(3.4 + 2.6 * v, { st: t > .9 ? "choang" : "loang", dong: mo, lat: -.35 * sin(PI * v) }); if (S.s.don === 2) { cuNang(2.6, -.5, 2.0, C.kim, 1.4); tieng("songda", 1, .7); CAM.sh = max(CAM.sh, 1.2); } if (qua(.9)) { burst(3.4, 0, 3, 80, C.kim, { v: 12, s: .28, l: 1.4, g: -4 }); quad(1, 3.4, 0, 2.6, 1, 18, .8, [1, .74, .40], .9); } den(S.b.x, -.6, 1.4); xoayM("f", [2.6 + v, 0, 2.2], -1.2 + .5 * t, 7.6 + 1.6 * v, 1.0 + .6 * v, 62, { lia: .15, net: .04, nghieng: -.07 * (1 - v) }); },
              t => { cg(3.4, { st: "gam", dong: .95 }); vang(-7, 0); ngaM(-7, 0); })],
        },

        ket: [
          // 1. the gate creeps shut and drowsiness sets in ("close it and you needn't wait any more"); keep the eyes from drooping
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q, k = .5 + .42 * (s.dan ? ease(s.t / 2) : 1) - .1 * q; const boss = () => cg(3.0, { st: "nghi", dong: s.hong ? 1 : k }); if (s.hong) { truot(boss, -6); return; } boss(); gio(.4); den(3.0, -1, 1 - .5 * k); const buon = 1 - q; meoO(-1.6, -.2, 0, PH, { st: "ngoi", p: { eye: 1 - .9 * buon, nod: .42 * buon - .12, ear: -.3 * buon } }); if (s.k.held) glow(-.9, -.2, 1.2, 1 + 2 * q, mauKhi(), .5 * q);
            if (s.dan && s.t < 1.4) may("a0", [1.0, -7.6, 2.4], [1.4, 0, 2.0], 56, { net: .1 }); else may("a", [1.2 - .4 * q, -3.0, 1.0], [-1.2, -.1, 1.0], 44 - 6 * q, { lia: .5, net: .35, nghieng: .05 * buon }); },
          // 2. seize the bronze ring in the jaws, pull and hold
          () => { const s = S.s, boss = () => cg(3.0, { st: "nghi", dong: .85 }); if (s.cho) { boss(); meoO(-2.0, -.6, 0, PH, { p: TU.thu(1.3 * s.q) }); chuanBi(); may("b", [-4.2, -3.0, .6], [2.0, -.6, 1.9], 58 - 8 * s.q, { lia: .4, net: .12 }); return; } if (s.hong) { truot(boss, -6); return; }
            const g = out(s.t / .25), keo = ease((s.t - .3) / .6); can(lerp(-2.0, 1.4, g) - 1.0 * keo, -.9, 1.7 * g - .8 * keo, s.t); cg(3.0, { st: "loang", dong: .85 - .3 * keo }); if (s.don === 1) { cu(1.9, -1.3, 2.2, C.kim, 1.3); tieng("damda", 1, 1.3); } may("c", [.2, -4.4, 1.4], [1.6, -.7, 1.7], 52, { lia: .15, net: .14, nghieng: .09 }); },
          // 3. the gate slams one last time; petrify to wedge it at the threshold
          () => { const s = S.s, boss = () => cg(3.0, { st: "sap", loai: "sap", k: 1, dong: .6 }); if (s.cho) { cg(3.0, { st: "sap", loai: "sap", k: s.dan ? ease(s.t / .7) : 1, dong: .6 }); meoO(1.3, 0, 0, PH, { p: TU.thu(s.q) }); if (qua(.2)) ke("bao", { loai: "sap" }); may("d", [-2.4, -2.6, .4], [2.8, 0, 2.6 - .6 * s.q], 62, { lia: .35, net: .08, nghieng: -.08 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const sap = out(s.t / .5); da(1.3 + .4 * sap); cg(3.0, { st: "sap", loai: "sap", k: 1, fired: true, dong: s.t < .5 ? .6 + .4 * sap : 1 - .35 * ease((s.t - .5) / .6) }); if (qua(.5)) { ke("chancong", { x: 1.7, y: 0 }); tieng("choang", 1, .7); chot(2.2, -.5, 1.4, 1.2, C.kem); } if (s.t > .5 && random() < .5) hat(1.8 + rnd(.6), rnd(.6), 1.4 + rnd(.5), rnd(2), rnd(2), 2, [.66, .68, .66], .2, .8, -7); xoayM("e", [2.0, 0, 1.6], -.9 + .5 * s.t, 5.4, .9, 58, { lia: .2, net: .1 }); },
          // 4. shoulder it wide open; then lie in the gateway, watching the road and waiting
          () => { const s = S.s, boss = () => cg(3.0, { st: "met", dong: .65 }); if (s.cho) { boss(); meoO(1.2 - .4 * s.q, -.3, 0, PH, { p: { ...TU.thu(1.6 * s.q), roll: -.2 } }); khi(1.0, -.3, -.1, 1.6 + 1.4 * s.q, mauKhi(), .4 + .6 * s.q); chuanBi(); may("f", [-3.0 + .6 * s.q, -4.2, .55], [2.8, 0, 2.2 + .4 * s.q], 60 - 8 * s.q, { lia: .4, net: .1, nghieng: .1 * s.q }); return; } if (s.hong) { truot(boss, -6); return; }
            const t = s.t;
            if (t < 3.2) { const g = ease(t / 1.6), mo = .65 - .65 * g; cg(3.0, { st: "loang", dong: mo }); meoO(lerp(.8, 2.4, g), -.3, 0, PH, { st: "di", spd: t < 1.8 ? 1.5 : 0, p: t < 1.8 ? { ...TU.dam, roll: -.3 } : TU.khoe }); if (qua(.4)) { chot(2.4, -.6, 1.6, 1.3, C.kim); tieng("songda", .8, .6); } if (qua(1.6)) { quad(1, 3.0, 0, 2.2, 1, 20, 1.2, [1, .74, .40], .8); tieng("hoanhao", .8, .6); } glow(3.6, 0, 2.0, 2 + 5 * g, [1, .72, .38], .5 * g); if (random() < .4) burst(3.0 + rnd(2), rnd(.5), .1, 2, [.6, .52, .4], { v: 2, s: .18, l: .6 }); xoayM("g", [2.6, 0, 2.0], -PH + .25 + .5 * g, 8.0 + .5 * t, 1.4 + .3 * t, 58, { lia: .2, net: .05 }); return; }
            const v = t - 3.2; cg(3.0, { st: "yen", dong: .03 }); glow(3.6, .2, 2.0, 5.5, [1, .72, .38], .35); if (qua(4.0)) tieng("ne", .25, .4); if (random() < .06) hat(rnd(3) - 1, rnd(2), 2.6, .5, rnd(.3), -.6, [.55, .66, .30], .2, 3, 0, 0);
            meoO(2.5, -.2, 0, -PH, v < 1.2 ? { st: "di", p: TU.khoe } : { st: "ngoi", p: { nod: .14 * ease((v - 3) / 2), eye: v > 5.6 ? .75 : 1, ear: .2 + .5 * ease(v - 5.8), turn: .25 * ease((v - 6.4) / .6) } });
            if (v < 2.4) may("h", [-.4 - .2 * v, -3.2, 1.2], [2.6, -.2, 1.2], 46, { net: .35 }); else if (v < 4.6) may("i", [5.4, -1.4, 1.6], [0, -.2, 1.0], 48, { net: .2 }); else xoayM("l", [2.6, -.2, 1.8], -PH - .1 * (v - 4.6), 7.4 + 1.1 * (v - 4.6), 1.4 + .7 * (v - 4.6), 52, { lia: 1.4, net: .12 });
          },
        ],
      });
    },
  });
})(typeof self !== "undefined" ? self : this);
