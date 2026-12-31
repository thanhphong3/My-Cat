/* Cinematic script for the Monkey (Thân) chapter (playing the Monkey): whatever the foe does, the monkey mimics that very move. How to write: kichban/README.md */
(function (root) {
  const R = typeof module !== "undefined" ? require("../autorun.js") : root.HKich;
  const { J, K, L, NE, NHAY, LIEN, TRA, GIU, CHUONG, NEN, CK, TICH } = R;
  const ne_ = (label, vao, T = 1.3) => L(label, vao, 1.0, T, { hut: .08 });

  /* ============================================================ The Masked Troupe
     spear dance → fan flare → war drums → vanish → call-and-response. Finisher: gather the three voices, steal the masks, swap roles, beat the drum to bring down the curtain. */
  R.them("ganhhat", {
    kt: { R: .9, H: 1.4, Z: 0, X: 1.9, M: 2.05, xa: 4.8, khi: 2.3, nz: 1.75, dan: "quatgiay" },
    hoi: [
      { id: "ganhhat_giao", pha: 1, mau: .16, nhip: [NE(1.6, "LÁCH!"), J("NHẠI MÚA GIÁO!", .6, .9, 1.8, [[.45, 2, 1], [.8, 4, 2]])] },
      { id: "ganhhat_quat", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), CHUONG("NHẠI QUẠT!")] },
      { id: "ganhhat_trong", pha: 2, mau: .17, nhip: [NHAY(1.7), NHAY(.3), K("NHẠI TRỐNG!", .6, .95, 2.0, [[.45, 3, 1], [.8, 4, 2]])] },
      { id: "ganhhat_bien", pha: 2, mau: .16, nhip: [ne_("BIẾN THEO!", 1.6, 1.2), LIEN("TÁT TỚI!", .5)] },
      { id: "ganhhat_hatdoi", pha: 3, mau: .19, nhip: [J("ĐÁP LẠI!", 2.0, 1.0, .9, [[.3, 1, 1]]), J("ĐÁP LẠI!", .5, 1.0, .9, [[.3, 1, 1]]), J("ĐÁP LẠI!", .5, 1.0, .9, [[.3, 2, 1]]), K("HÁT VANG!", .5, .95, 2.6, [[.7, 6, 2]])] },
    ],
    ket: [TICH(2.6, .8), CK("K", "CƯỚP MẶT NẠ!", .7, 1.0, 1.4, [[.3, 2, 2]]), CK("L", "ĐỔI VAI!", .6, .95, 1.3, [[.4, 2, 1]]), CK("J", "HẠ MÀN!", .7, 1.0, 9.2, [[.45, 3, 2], [.95, 1, 1], [1.45, 2, 2]], { cham: [[0, .3, .5]] })],
    en: { "NHẠI MÚA GIÁO!": "COPY THE SPEAR DANCE!", "NHẠI QUẠT!": "COPY THE FANS!", "NHẠI TRỐNG!": "COPY THE DRUM!", "BIẾN THEO!": "VANISH TOO!", "TÁT TỚI!": "SLAP AWAY!", "ĐÁP LẠI!": "SING BACK!", "HÁT VANG!": "SING IT LOUD!", "CƯỚP MẶT NẠ!": "SNATCH THE MASK!", "ĐỔI VAI!": "SWAP ROLES!", "HẠ MÀN!": "CURTAIN!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, tra, chuong, lien, truot, canMat, may, xoayM, meoO, chay, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot, hoaMua,
        C, K: CAM, KK, quad, burst, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const MAU_ = { J: [.16, .84, .70], K: [1, .76, .28], L: [1, .36, .34] }, PHIM = ["J", "K", "L"];
      /** place the troupe: na is the mask worn ("J" general, "K" maiden, "L" clown, "" bare face), bayNa: three masks orbiting */
      const gh = (x, o = {}) => bo(x, { ...o, b: { na: o.na, bayNa: o.bayNa || 0, cau: o.cau || null, bo: o.khan || 0, an: o.an || 0, tay: o.tay, cuiDau: o.cuiDau, ngoi: o.ngoi } });
      /** a falling or flying mask: color halo and rim */
      const matNa = (x, y, z, k, co = 1) => { glow(x, y, z, 1.6 * co, MAU_[k], .9); quad(2, x, y, z, .5 * co, .7 * co, .08, MAU_[k], .9); hat(x + rnd(.3), y + rnd(.3), z, 0, 0, -.4, MAU_[k], .14 * co, .5, 0); };
      /** red backdrop behind the stage; h: 0 fully lowered, 1 still raised */
      const man = h => { for (let i = -5; i <= 5; i++) beam(6.5 + .15 * sin(S.t + i), i * .9, 5.6, 6.5, i * .9, 5.6 - 5.4 * h, .2, C.do); beam(6.5, -4.8, 5.7, 6.5, 4.8, 5.7, .14, C.kim); };

      const giao = { dan: u => { gh(4, { st: "mua", loai: "quat", k: u, na: "J" }); if (qua(.2)) ke("bao", { loai: "quat" }); }, toi: q => { const x = lerp(4, -2.6, q ** 1.4); gh(x, { st: "mua", loai: "quat", k: 1, fired: q > .05, na: "J", a: -PH + TAU * q }); if (q > .05) slash(x - .8, -.4, 1.5, 2.6, q * 9, MAU_.J, 1, 1); }, qua: T => { gh(-2.6 - 9 * T, { st: "mua", loai: "quat", k: 1, fired: true, na: "J", a: -PH + TAU * (1 + 2 * T), y: .6 * T }); if (T < .4) slash(-3.4 - 9 * T, -.4, 1.5, 3, T * 14, MAU_.J, 1, 1); if (qua(0)) tieng("vuotlon", .9, .8); } };
      const quatR = { dau: (x, u) => { gh(x, { st: "quat", loai: "dan", k: u, na: "K" }); }, nem: x => gh(x, { st: "quat", loai: "dan", k: 1, fired: true, na: "K" }), no: () => ke("ra", { loai: "dan" }) };
      const trong = (x, f, k = 1) => gh(x, { st: "trong", loai: "song", k, fired: f, na: "L" });
      const trongNe = lan => ne("nhay", { dan: u => { trong(3.6, false, u); if (qua(.2)) { ke("bao", { loai: "song" }); tieng("trong", .9, .9); } }, toi: q => { trong(3.6, false); song(3.6, 0, lerp(1, 7.6, q)); if (lan) song(3.6, 0, max(.5, lerp(-2, 5.8, q))); }, qua: T => { trong(3.6, true); song(3.6, 0, 7.6 + 9 * T); if (qua(0)) { ke("ra", { loai: "song" }); tieng("trong", 1, lan ? 1.15 : .8); } } });

      /** one line of call-and-response: the mask lights in the awaited button's color; when the monkey answers, the sound flies back */
      const cauHat = i => () => {
        const s = S.s, k = (s.cho && !s.dan && s.k.k) || PHIM[i], x = [3.6, 3.2, 3.9][i], y = [0, 1.1, -1.1][i];
        if (s.cho) { const u = s.dan ? ease(s.t / s.nh.vao) : 1; CAU[i] = k; gh(x, { st: "hatdoi", loai: "goi", k: u, na: k, cau: s.dan ? null : k, bayNa: 1, y, tay: [2.4 * u, .4] });
          meoO(-2.6, 0, 0, PH, { p: { ...S.TU.thu(.4 * s.q), nod: -.15 } }); if (!s.dan) for (let j = 1; j < 4; j++) quad(1, x - 1 - 4 * s.q * j / 3, y * (1 - s.q), 2, .4, .7 + .3 * j, .06, MAU_[k], .8);
          may("hd" + i, [-5.6 + i * .5, [-3.0, 3.0, -2.2][i], [1.2, 1.5, .7][i]], [2.2, 0, 1.9], 56 - 3 * i, { lia: i ? .25 : .5, net: .1, nghieng: [.05, -.06, 0][i] }); return; }
        const m = CAU[i]; if (s.hong) { truot(() => gh(x, { st: "hatdoi", na: m, bayNa: 1, y, tay: [.4, 2.6] }), -7); return; }
        gh(x, { st: "hatdoi", na: m, bayNa: 1, y, cuiDau: .3 * sin(PI * s.u), khan: 0 });
        meoO(-2.6, 0, .5 * sin(PI * clamp(s.u * 1.6)), PH, { st: "ngoi", p: { nod: -.4, mouth: 1.2, brow: 1 } });
        const u = doan(s.t, 0, .32); for (let j = 0; j < 3; j++) { const w = clamp(u * 1.3 - j * .15); if (w > 0 && w < 1) quad(1, lerp(-2, x, w), y * w, 1.3 + .6 * w, .3, 1.2 + j * .4, .1, MAU_[m], .9); }
        if (s.don === 1) { cu(x - .6, y - .4, 2, MAU_[m], 1); tieng("hoanhao", .7, 1 + .2 * i); }
        may("hd" + i, [-5.6 + i * .5, [-3.0, 3.0, -2.2][i], [1.2, 1.5, .7][i]], [2.2, 0, 1.9], 52, { net: .1, nghieng: [.05, -.06, 0][i] });
      };
      const CAU = ["J", "K", "L"];

      return {
        ra: w => { man(clamp(2 - w)); const u = ease(w / 1.4), na = w < 1 ? "" : w < 1.35 ? "J" : w < 1.7 ? "K" : w < 2.05 ? "L" : "J"; gh(lerp(7, 4, u), { st: w > 2.05 ? "gam" : "nghi", na, bayNa: 1, tay: w < 1 ? [.3, .3] : [2.2, 1.2] }); if (qua(3.0)) tieng("trong", .9, 1); if (qua(3.35)) tieng("trong", .9, 1.2); if (qua(3.7)) tieng("damda", 1, .8); if (random() < .4) hoaMua(3, 0, 1, C.do); },

        hoi: {
          ganhhat_giao: [ne("ngang", giao), () => {
            const s = S.s, x = 3.2; if (s.cho) { const u = s.dan ? ease(s.t / .5) : 1; gh(x, { st: "met", na: "J", tay: [1.2, .3] }); meoO(lerp(-4, -1.6, u), 0, 0, PH, { p: S.TU.thu(1.2 * s.q) }); chuanBi(); may("g", [-4.6, -3.2 + .6 * s.q, 1.0], [1.2, 0, 1.6], 58, { lia: .4, net: .12 }); return; }
            if (s.hong) { truot(() => gh(x, { st: "mua", loai: "quat", k: 1, fired: true, na: "J" }), -7); return; }
            const w = doan(s.t, 0, .8), d = s.t - .8, mx = lerp(-1.6, x - 1.5, ease(w)); gh(x + 3 * out(d), { st: d > 0 ? "choang" : "loang", na: d > .15 ? "" : "J", z: d > 0 ? 1.4 * sin(PI * clamp(d / .7)) : 0, lat: d > 0 ? -.5 * sin(PI * clamp(d)) : 0 });
            if (d < 0) { meoO(mx, -.2, .9 + .3 * sin(s.t * 14), PH + TAU * 2.5 * ease(w), { p: S.TU.vung }); slash(mx + .5, -.4, 1.5, 2.4, s.t * 18, mauKhi(), 1, 1); slash(mx, -.4, 1.5, 2.0, -s.t * 14, C.kim, -1, .7); } else { meoO(x - 1.5, -.2, 0, PH, { p: S.TU.dap }); if (random() < .6) matNa(x + 2 * d, -1 - d, 3 - 3 * d * d, "J"); }
            if (s.don === 1) cu(x - .7, -.7, 1.7, C.kem, 1.1); if (s.don === 2) { cuNang(x - .5, -.7, 1.7, MAU_.J, 1.2); tieng("cao2", 1, .9); }
            xoayM("g2", [1.4 + max(0, d), 0, 1.5], -1.2 + 1.5 * ease(s.t / 1.5), 6.2, 1.1, 60, { lia: .15, net: .06, nghieng: .07 * sin(s.t * 3) });
          }],
          ganhhat_quat: [tra(0, quatR), tra(1, quatR), chuong({ cho: x => gh(x, { st: "loang", na: "K", tay: [2.2, 2.2] }), no: H => { for (let i = 0; i < 9; i++) slash(H[0], H[1], H[2], 1.6, i * .7, MAU_.K, 1, 1.2); } })],
          ganhhat_trong: [trongNe(false), trongNe(true), () => {
            const s = S.s, x = 3.2; if (s.cho) { gh(x, { st: "met", na: "L", tay: [1.8, 1.8] }); const nhay = s.dan ? 0 : s.q; meoO(-1.4, 0, 2.6 * nhay, PH, { p: { ...S.TU.vung, nod: -.2 } }); chuanBi(); may("t", [-6.2, -3.4, .6], [.6, 0, 1.8 + nhay], 60, { lia: .4, net: .08, nghieng: -.05 * nhay }); return; }
            if (s.hong) { truot(() => trong(x, true), -7); return; }
            const roi = doan(s.t, 0, .2), n = s.t - .2; meoO(-1.4, 0, 2.6 * (1 - roi * roi) + 1.2 * sin(PI * doan(s.t, .5, .8)), PH, n < 0 ? { p: S.TU.bo } : { p: S.TU.quy }); if (qua(.2)) { tieng("trong", 1, .85); CAM.sh = max(CAM.sh, .5); }
            for (let i = 0; i < 2; i++) { const r = (s.t - .2 - .35 * i) * 9; if (r > 0 && r < 9) song(-1.4, 0, r); }
            gh(x + 2.4 * out(s.t - .8), { st: n > .25 ? "choang" : "loang", na: "L", z: 1.6 * sin(PI * clamp((s.t - .8) / .7)), vat: .4 * sin(PI * clamp((s.t - .45) * 2)) }); if (s.don === 1) cu(x - .5, -.6, 1.2, MAU_.L, 1); if (s.don === 2) { cuNang(x, -.7, 1.6, MAU_.L, 1.2); vong(x, 0, 1, 10, 2, .8, C.kem); }
            may("t2", [-5.0 + .4 * s.t, -5.6, 3.6 - .8 * s.u], [1.4, 0, 1.0], 62, { lia: .12, net: .04 });
          }],
          ganhhat_bien: [() => {
            const s = S.s, sau = () => gh(-4.6, { st: "bien", loai: "kin", k: 1, fired: true, na: "L", a: PH, y: .3 });
            if (s.cho) { if (s.dan) { const u = clamp(s.t / s.nh.vao), an = ease(doan(u, .25, .75)); gh(3.6, { st: "bien", loai: "kin", k: u, na: "L", an }); if (qua(.3)) { ke("bao", { loai: "kin" }); tieng("hien", .7, .8); } if (an > .5 && random() < .7) matNa(rnd(3), rnd(2.5), 1.5 + rnd(1), "L", .6); meoO(-2, 0, 0, PH, { p: S.TU.khoe }); xoayM("b0", [1, 0, 1.5], -.9 + 1.2 * u, 7, 1.6, 58, { net: .08 }); return; }
              sau(); meoO(-2, 0, 0, PH, { p: { ...S.TU.thu(1.3 * s.q), turn: 1.2 * s.q } }); vet(1, -4.6 + 1.2 * s.q, .3, 1.6, .5, MAU_.L); may("b1", [1.6 - .6 * s.q, -2.6, 1.3], [-3.4, .2, 1.6], 56, { net: .12, nghieng: -.08 * s.q }); return; }
            if (s.hong) { truot(sau, -8); return; }
            const u = doan(s.t, .05, .3); gh(-3.4, { st: "met", na: "L", a: PH, tay: [2.6, 2.6] }); if (qua(.05)) { burst(-2, 0, 1, 26, C.kem, { v: 6, s: .25, l: .5 }); tieng("ne", 1, .7); } if (u >= 1) { meoO(-5.6, 0, 0, PH, { p: S.TU.thu(.6) }); if (qua(.32)) { burst(-5.6, 0, 1, 26, mauKhi(), { v: 6, s: .25, l: .5 }); tieng("hien", .9, 1.6); } } else meoO(-2, 0, 0, PH, { p: S.TU.thu(1) });
            may("b2", [-8.6 + .4 * s.t, -3.4, 2.0], [-2.6, 0, 1.4], 60, { net: .06 });
          }, lien({ x: 3, lia: true, cho: () => gh(3, { st: "met", na: "L", a: -PH + .5 }) })],
          ganhhat_hatdoi: [cauHat(0), cauHat(1), cauHat(2), () => {
            const s = S.s, x = 3.6; if (s.cho) { gh(x, { st: "loang", bayNa: 1, na: "" }); meoO(-2.6, 0, 0, PH, { st: "ngoi", p: { nod: .2 - .5 * s.q, mouth: .2, puff: 1 + .6 * s.q, brow: 1 } }); khi(-2.6, 0, -.1, 1.4 + s.q, mauKhi(), .4 + .5 * s.q); if (random() < .6) hatNguoc(-2.6, 0, 1.2, PHIM.map(k => MAU_[k])[(S.t * 6 | 0) % 3], 2, 2.4); may("h", [-.2, -4.4 + 1.2 * s.q, 1.0], [-2.4, 0, 1.3], 52 - 8 * s.q, { lia: .5, net: .2 }); return; }
            if (s.hong) { truot(() => gh(x, { st: "hatdoi", na: "K", bayNa: 1, tay: [2.6, 2.6] }), -7); return; }
            const d = s.t - .7; gh(x + 3 * out(d), { st: s.t > .5 ? "choang" : "loang", na: d > 0 ? "" : "J", bayNa: 1, z: 2 * sin(PI * clamp(d / .9)), lat: -.8 * sin(PI * clamp(d / 1.4)) });
            meoO(-2.6, 0, 0, PH, { st: "ngoi", p: { nod: -.45, mouth: 1.4, brow: 1 } }); for (let i = 0; i < 3; i++) { const w = (s.t * 1.5 + i / 3) % 1; if (s.t < 1.3) quad(1, lerp(-2, x, w), 0, 1.6, .5, 1 + 3 * w, .08, MAU_[PHIM[i]], .9); }
            if (qua(.05)) tieng("gam", .8, 1.6); if (s.don === 2) { noSen(x, -.6, 1.6, .7); cuNang(x, -.6, 1.8, C.kim, 1.3, true); } if (d > 0) for (let i = 0; i < 3; i++) matNa(x + (i - 1) * 2 * d, (i - 1) * 2.4 * d, max(.2, 2.6 + 4 * d - 6 * d * d), PHIM[i]);
            may("h2", [-6.8, -4.6 + s.t, .8 + .6 * s.u], [1.4, 0, 2], 62, { lia: .2, net: .05, nghieng: .06 * (1 - s.u) }); if (s.t < .8) vach(.6);
          }],
        },

        ket: [
          // 1. three masks orbit, the monkey holds K to learn all three voices
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q, boss = () => gh(3, { st: "hatdoi", na: "K", bayNa: 1, tay: [2.4, 1.2], k: 1 }); if (s.hong) { truot(boss, -7); return; } boss(); man(1);
            meoO(-2.8, 0, 0, PH, { st: "ngoi", p: { eye: .15, nod: -.1 - .2 * q, puff: 1 + q * .6 } }); PHIM.forEach((k, i) => { const co = clamp(q * 3 - i), a = S.t * 1.6 + i * TAU / 3, p = [lerp(1.4, -2.8 + cos(a) * 1.5, co), lerp((i - 1) * 2.2, sin(a) * 1.5, co), lerp(3, 1.3 + .3 * sin(a * 2), co)]; matNa(...p, k, .7); if (co > 0 && co < 1) beam(3, 0, 2.4, -2.8, 0, 1.2, .04, MAU_[k]); });
            khi(-2.8, 0, -.1, 1.2 + q, mauKhi(), .25 + .6 * q); xoayM("k1", [-2.8 + 1.4 * (1 - q), 0, 1.6], 1.3 - 1.9 * q, 7.6 - 2.4 * q, 1.5 - .5 * q, 56, { lia: .6, net: .1, nghieng: .05 * q }); },
          // 2. mimic the spear dance, charge in and snatch the general mask
          () => { const s = S.s; man(1); if (s.cho) { gh(3, { st: "mua", loai: "quat", k: 1, na: "J" }); meoO(-2.8, 0, 0, PH, { p: S.TU.thu(1.4 * s.q) }); chuanBi(); may("k2", [-5.4, -2.0, .6], [2, 0, 2.1], 50 - 5 * s.q, { lia: .4, net: .14, nghieng: -.07 * s.q }); return; }
            if (s.hong) { truot(() => gh(3, { st: "mua", loai: "quat", k: 1, fired: true, na: "J" }), -7); return; }
            const u = doan(s.t, 0, .3), d = max(0, s.t - .3), x = lerp(-2.8, 2.4, ease(u)) + 2.6 * out(d), z = 2.4 * sin(PI * clamp(s.t / 1.1)); meoO(x, -.6 * sin(PI * clamp(s.t)), z, PH, u < 1 ? { p: S.TU.bay } : { p: S.TU.da, spin: -TAU * ease(doan(d, .1, .8)) }); vet(0, x - .4, 0, z + .6, .5, mauKhi());
            gh(3, { st: "loang", na: s.t > .3 ? "" : "J", cuiDau: .3, tay: [1.6, 1.6] }); if (s.don === 2) { cuNang(2.6, -.8, 2.3, MAU_.J, 1.1); tieng("cao2", 1, 1.4); } if (d > 0) matNa(x + .4, -.8, z + 1, "J"); may("k3", [1.6, -6.0, 1.0 + .4 * s.u], [2.6, 0, 2.0], 56, { lia: .1, net: .05, nghieng: .05 }); },
          // 3. the monkey wears the maiden mask, then the clown: the troupe lose their roles and fumble
          () => { const s = S.s; man(1); const boss = () => gh(3, { st: "loang", na: "", cuiDau: .2, tay: [2.6, .2 + 2 * sin(S.t * 6)] }); if (s.cho) { boss(); meoO(.2, -1.2, 0, PH + .5, { p: S.TU.khoe }); matNa(.2, -1.6, 1.3 + .1 * sin(S.t * 5), "J", .7); may("k4", [-2.4 + s.q, -5.2, 1.3], [1.4, -.6, 1.6], 48, { lia: .5, net: .18 }); return; }
            if (s.hong) { truot(boss, -7); return; }
            const i = min(2, s.t / .4 | 0), a = TAU * ease(s.t / 1.2); boss(); meoO(.2 + 1.2 * sin(a), -1.2, 1.2 * sin(PI * s.u), PH + a * 2, { p: S.TU.vung }); matNa(.2 + 1.2 * sin(a), -1.6, 2.3, PHIM[i], 1); if (qua(.02) || qua(.42) || qua(.82)) { burst(.2, -1.2, 1.4, 20, MAU_[PHIM[i]], { v: 5, s: .22, l: .5 }); tieng("hoanhao", .5, 1 + .25 * i); } if (s.don === 1) cu(2.4, -.8, 1.8, MAU_.L, .9); xoayM("k5", [1.4, -.4, 1.7], -.7 + 1.2 * ease(s.u), 6, 1.5, 54, { net: .1, nghieng: -.05 }); },
          // 4. a drum roll brings down the curtain; the troupe take off masks, wipe sweat, ask to hear their real voices
          () => { const s = S.s, boss = () => gh(3, { st: "trong", na: "", loai: "song", k: 1 }); if (s.cho) { boss(); man(1); const q = s.q; meoO(-1.6, 0, 3.6 * q, PH, { p: { ...S.TU.vung, nod: -.2 } }); chuanBi(); may("k6", [-6.4, -3.6, .6], [.8, 0, 2 + 1.6 * q], 62, { lia: .4, net: .1, nghieng: -.08 * q }); return; }
            if (s.hong) { truot(boss, -7); return; }
            const u = s.t; man(1 - ease(doan(u, .45, 1.9)) + ease(doan(u, 2.2, 3.4)));
            if (u < 2.2) { const w = doan(u, 0, .45); meoO(-1.6 + 1.6 * w, 0, 3.6 * (1 - w * w) + 1.4 * sin(PI * doan(u, .6, 1.3)), PH, w < 1 ? { p: S.TU.dam } : { p: S.TU.quy }); if (qua(.45) || qua(.95) || qua(1.45)) { tieng("trong", 1, qua(1.45) ? .7 : 1); CAM.sh = max(CAM.sh, .6); vong(0, 0, 1, 12, 2.4, .7, C.kim); } if (s.don === 2) chot(2.2, -.7, 1.8, 1.2, C.kim); for (let i = 0; i < 2; i++) { const r = (u - .45 - .5 * i) * 10; if (r > 0 && r < 10) song(0, 0, r); }
              gh(3 + out(u - 1.45), { st: "choang", na: "", z: 1.5 * sin(PI * clamp((u - 1.45) / .7)), vat: .3 * sin(u * 8) * (u > .45) }); PHIM.forEach((k, i) => { const d = u - .5 - i * .4; if (d > 0) matNa(2.6 - 1.4 * d, (i - 1) * 1.6, max(.12, 3 - 3.2 * d * d), k); });
              may("k7", [-4.8, -6.2, 1.2 + u * .5], [1.2, 0, 1.6], 60, { lia: .1, net: .04, nghieng: .06 * sin(u * 4) * (u < 1.6) }); return; }
            PHIM.forEach((k, i) => matNa(.7 + .5 * i, (i - 1) * 1.5, .12, k, .7)); gh(2.6, { st: "yen", na: "", khan: 1, a: -PH, ngoi: 1, tay: u < 4.6 ? [1.6 + .5 * sin(u * 4), .3] : [.3, 1.2], cuiDau: u < 4.6 ? .1 : -.1 });
            const noi = (u > 5.8 && u < 6.5) || (u > 7.2 && u < 7.9); meoO(-.4, -.4, 0, PH, { st: "ngoi", p: { mouth: noi ? 1 : 0, nod: u > 8.2 ? .35 : -.1, eye: u > 8.2 ? .4 : 1, ear: u > 8.2 ? -.3 : .3 } });
            if (qua(8.7)) { noSen(1, -1.4, .2, .4); tieng("nosen", .6, .9); } if (random() < .3) hoaMua(1, 0, 1, C.kim);
            if (u < 4.6) may("k8", [-1.0 + .15 * u, -5.6, 1.4], [1.4, 0, 1.3], 50, { net: .3 }); else if (u < 5.6) may("k9", [-.2, -2.4, 1.7], [2.6, 0, 1.9], 38, { net: .5 }); else xoayM("kl", [-.4, -.4, 1.1], .35 + .05 * (u - 5.6), 4.4 + .45 * max(0, u - 8), 1.0 + .2 * max(0, u - 8), 44, { net: .45 }); },
        ],
      };
    },
  });

  /* ============================================================ The Old Tree
     branch whip → roots stab up → sharp leaves → uproot and stomp → show off voices. Finisher: put an ear to the bark, climb the crown, tap the wooden bell so the tree opens its mouth, each voice goes home; one meow doesn't know where to go. */
  R.them("moctinh", {
    kt: { R: 1.8, H: 1.8, Z: 0, X: 2.8, M: 2.2, xa: 7.0, khi: 3.3, nz: 2.2, dan: "la" },
    hoi: [
      { id: "moctinh_canh", pha: 1, mau: .16, nhip: [NHAY(1.8), J("CHẠY LÊN CÀNH!", .6, .9, 2.0, [[1.0, 4, 2]])] },
      { id: "moctinh_re", pha: 1, mau: .17, nhip: [ne_("NHẢY RỄ!", 1.6, 1.1), ne_("NHẢY TIẾP!", .2, 1.1), K("NHẠI GỌI RỄ!", .6, .95, 2.2, [[.5, 2, 1], [.85, 2, 1], [1.2, 4, 2]])] },
      { id: "moctinh_la", pha: 2, mau: .17, nhip: [GIU(1.8), CHUONG("NHẠI LÁ!")] },
      { id: "moctinh_dap", pha: 2, mau: .16, nhip: [ne_("BẬT LÊN!", 1.9, 1.3), NEN] },
      { id: "moctinh_tieng", pha: 3, mau: .19, nhip: [J("BẮT GIỌNG!", 2.0, 1.0, .8, [[.2, 1, 1]]), J("BẮT GIỌNG!", .3, .9, .8, [[.2, 1, 1]]), J("BẮT GIỌNG!", .3, .9, .8, [[.2, 2, 1]]), K("THẢ GIỌNG!", .6, .95, 2.8, [[.5, 6, 2]])] },
    ],
    ket: [TICH(2.8, .8), CK("L", "LEO LÊN TÁN!", .6, 1.0, 1.6, [[.9, 1, 1]]), CK("J", "GÕ MÕ!", .5, .9, 1.0, [[.15, 2, 2]]), CK("K", "MỞ MIỆNG RA!", .8, 1.0, 9.4, [[.5, 4, 2], [2.0, 1, 1]], { cham: [[0, .3, .5]] })],
    en: { "CHẠY LÊN CÀNH!": "RUN UP THE BRANCH!", "NHẢY RỄ!": "HOP THE ROOTS!", "NHẢY TIẾP!": "HOP AGAIN!", "NHẠI GỌI RỄ!": "COPY THE ROOT CALL!", "NHẠI LÁ!": "COPY THE LEAVES!", "BẮT GIỌNG!": "CATCH THE VOICE!", "THẢ GIỌNG!": "SET THEM FREE!", "LEO LÊN TÁN!": "CLIMB THE CROWN!", "GÕ MÕ!": "KNOCK THE BLOCK!", "MỞ MIỆNG RA!": "OPEN WIDE!" },

    canh: S => {
      const { bo, ke, keu, dan, ne, chuong, giu, truot, may, xoayM, meoO, chay, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot,
        C, K: CAM, KK, quad, burst, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const LA = [.56, .72, .30], GO = [.56, .40, .22], NANG = [1, .80, .44], VG = [.42, 1, .88];
      /** place the tree; tg: three floating voices [{x, y, bay}], ngu: asleep */
      const mc = (x, o = {}) => bo(x, { ...o, b: { tg: o.tg || null, ngu: o.ngu || 0, an: o.an || 0, tay: o.tay, cuiDau: o.cuiDau } });
      /** root stabbing up at (x, y): w < 1 still warning (only the tip shows) */
      const re = (x, y, w, r = 1.4) => S.A.h.push({ id: (x * 7 + y * 3) | 0, k: "tron", src: "re", x, y, r, t: w, T: 1, no: false });
      const troi = (x, y, q = 1) => { ke("roik", { x, y, z: 1 }); burst(x, y, .3, 16, GO, { v: 6, up: 1.8, s: .22, l: .6, g: -11 }); tieng("damda", .6 * q, 1.3); CAM.sh = max(CAM.sh, .3 * q); };
      const giong = (x, y, z, c = NANG, k = 1) => { glow(x, y, z, 1.4 * k, c, .8); if (random() < .5) hat(x + rnd(.2), y + rnd(.2), z, 0, 0, .5, c, .14 * k, .6, 0); quad(1, x, y, z, .2 * k, .5 * k, .05, c, .5); };
      const TG = (bay = []) => [[-1.6, 3.2], [-.6, -3.0], [-3.8, .4]].map(([x, y], i) => ({ x, y, i, bay: bay[i] || 0 }));

      /** two root-jumping beats: roots run in a line from the trunk, the monkey hops over */
      const nhayRe = lan => () => {
        const s = S.s, x0 = lan ? -5.2 : -3.4, x1 = lan ? -3.4 : -5.2, hang = w => { for (let i = 0; i < 4; i++) re(2 - 1.9 * i, (i % 2 ? .4 : -.4) * (lan ? -1 : 1), clamp(w * 1.6 - i * .2)); };
        const boss = () => mc(5, { st: "re", loai: "mua", k: 1, tay: [2.4, 2.4], cuiDau: .2 });
        if (s.cho) { boss(); const u = s.dan ? s.t / s.nh.vao : 1; if (!lan && qua(.2)) { ke("bao", { loai: "mua" }); keu(.6); } hang(s.dan ? u * .5 : .5 + .5 * s.q); meoO(x1, 0, 0, PH, { p: S.TU.thu(s.q) }); may("r" + lan, lan ? [-8.6, 3.8, 3.4] : [-8.0, -4.6, 2.8], [-1, 0, .9], 60, { lia: .4, net: .05, nghieng: lan ? -.07 : .07 }); return; }
        if (s.hong) { truot(() => { boss(); hang(1); troi(x1, 0, .5); }, -8); return; }
        boss(); if (qua(.02)) { troi(x1, 0); for (let i = 0; i < 4; i++) troi(2 - 1.9 * i, (i % 2 ? .4 : -.4), .4); }
        const u = doan(s.t, 0, .7); meoO(lerp(x1, x0, u), 0, 2.8 * sin(PI * u), PH, u < 1 ? { p: S.TU.bay, spin: (lan ? -1 : 1) * TAU * ease(u) } : { p: S.TU.dap }); vet(0, S.m.x, 0, S.m.z + .5, .35, mauKhi());
        may("r" + lan, lan ? [-8.6, 3.8, 3.4] : [-8.0, -4.6, 2.8], [-1.6, 0, 1.2], 62, { net: .05 });
      };
      /** catch a voice: the monkey leaps to where it flies, the voice escapes to the sky */
      const bat = i => () => {
        const s = S.s, g = TG(), p = g[i], tu = i ? [g[i - 1].x, g[i - 1].y] : [-5, 0], da = [0, 1, 2].map(j => j < i ? 3 : 0), boss = () => mc(3.8, { st: "tieng", loai: "goi", k: 1, tg: TG(da), tay: [2.0, 2.0] });
        const may_ = () => may("v" + i, [p.x - [5.0, 4.6, 3.6][i], p.y + [-3.2, -2.6, 4.2][i], [1.0, 2.6, 1.6][i]], [p.x + .8, p.y * .6, 1.5], 58, { lia: .35, net: .12, nghieng: [.06, -.07, .04][i] });
        if (s.cho) { boss(); const u = s.dan && !i ? ease(s.t / .8) : 1; meoO(lerp(tu[0], tu[0] - .4, s.q), tu[1], 0, Math.atan2(p.x - tu[0], tu[1] - p.y), { p: S.TU.thu(1.2 * s.q * u) }); may_(); return; }
        if (s.hong) { truot(boss, -8); return; }
        const u = doan(s.t, 0, .2), bay = [0, 1, 2].map(j => j < i ? 3 : j === i ? max(0, s.t - .2) : 0); mc(3.8, { st: "tieng", loai: "goi", k: 1, tg: TG(bay), tay: [2.0, 2.0] }); const x = lerp(tu[0], p.x, ease(u)), y = lerp(tu[1], p.y, ease(u)), z = 1.0 * sin(PI * doan(s.t, 0, .5)); meoO(x, y, z, Math.atan2(p.x - tu[0], tu[1] - p.y), u < 1 ? { p: S.TU.bay } : { p: S.TU.vung }); vet(0, x, y, z + .6, .4, mauKhi());
        if (s.don === 1) { cu(p.x, p.y - .3, 1.3, NANG, 1); tieng("hoanhao", .7, 1 + .2 * i); } may_();
      };

      return {
        ra: w => { const u = ease(w / 1.6), mo = w > 1.7; mc(4.8, { st: mo ? "gam" : "yen", ngu: 1 - doan(w, 1.1, 1.7), tay: [1.6 * u * (mo ? 1 : .4), 1.6 * u * (mo ? 1 : .4)] }); for (let i = 0; i < 3; i++) if (w < 1.6) re(3 + i, (i - 1) * 2.4, u, 1.2); if (w < 1.6) CAM.sh = max(CAM.sh, .2); if (random() < .5) hat(4.8 + rnd(3), rnd(3), 5.5, rnd(.6), rnd(.6), -2.5, LA, .2, 2, 0); if (qua(2.9)) troi(2.6, -1.5); if (qua(3.45)) { keu(.6); tieng("gam", .8, .6); } },

        hoi: {
          moctinh_canh: [ne("nhay", { dan: u => { mc(4.4, { st: "canh", loai: "quat", k: u, tay: [.3, 2.6 * u] }); if (qua(.2)) ke("bao", { loai: "quat" }); }, toi: q => { mc(4.4 - 1.2 * q, { st: "canh", loai: "quat", k: 1, tay: [.3, 2.6], vat: -.3 * q }); beam(3, -3, 2, lerp(4, -4.6, q), lerp(-5, -.6, q), .9, .2, GO); glow(lerp(4, -4.6, q), lerp(-5, -.6, q), .9, 2, LA, .7); }, qua: T => { mc(3.2, { st: "canh", loai: "quat", k: 1, fired: true, tay: [2.6, .3] }); if (T < .45) { const w = T / .45; beam(3, 0, 2, -4.6 - w, -.6 + 6 * w, .9, .2, GO); slash(-4, 0, 1, 4, 1 + 4 * w, LA, 1, 1); } if (qua(0)) { ke("ra", { loai: "quat" }); tieng("quet", 1, .6); } } }),
            () => { const s = S.s, x = 4.2; if (s.cho) { mc(x, { st: "met", tay: [-.6, -.6], cuiDau: .3 }); const u = s.dan ? ease(s.t / .5) : 1; meoO(lerp(-4, -1.6, u), 0, 0, PH, { p: S.TU.thu(1.2 * s.q) }); beam(x - .6, 0, 2.2, -1.2, 0, .1, .16, GO); chuanBi(); may("c", [-5.2, -3.0, .6], [1.6, 0, 2.0], 58, { lia: .4, net: .1, nghieng: -.06 * s.q }); return; }
              if (s.hong) { truot(() => mc(x, { st: "canh", loai: "quat", k: 1, fired: true }), -8); return; }
              const w = doan(s.t, 0, .95), d = s.t - 1.0; mc(x, { st: d > 0 ? "choang" : "met", tay: d > 0 ? [2.4, 2.4] : [-.6, -.6], vat: d > 0 ? .22 * sin(PI * clamp(d / .8)) : 0, lat: d > 0 ? -.25 * sin(PI * clamp(d)) : 0 });
              beam(x - .6, 0, 2.2, -1.2, 0, .1, .16, GO);
              if (d < 0) { const px = lerp(-1.6, x - 1.8, w), pz = 2.3 * w; meoO(px, -.1, pz + .2 * Math.abs(sin(s.t * 18)), PH, { st: "di", spd: 10, p: { pitch: .5 } }); vet(0, px - .5, 0, pz + .6, .4, mauKhi()); } else meoO(x - 1.8 - 3 * out(d), -.1, 2.3 * (1 - doan(d, 0, .7)) + 1.6 * sin(PI * doan(d, 0, .7)), PH, d < .7 ? { p: S.TU.da, spin: -TAU * ease(d / .7) } : { p: S.TU.dap });
              if (s.don === 2) { cuNang(x - 1.4, -.9, 2.8, mauKhi(), 1.2); tieng("trungnang", 1, .8); } may("c2", [-3.6 + 2 * w, -5.8, 1.0 + w * 1.4], [2.4, 0, 1.8 + w * .8], 58, { lia: .15, net: .06, nghieng: .05 }); }],
          moctinh_re: [nhayRe(0), nhayRe(1), () => {
            const s = S.s, x = 3.8; if (s.cho) { mc(x, { st: "met", tay: [-.6, -.6] }); meoO(-3, 0, 0, PH, { st: "ngoi", p: { nod: .3 * s.q, puff: 1 + s.q, brow: 1 } }); chuanBi(); for (let i = 0; i < 3; i++) re(-1 + 1.6 * i, 0, s.q * .5, 1); may("g", [-5.6, -2.8, 2.6 - 1.6 * s.q], [1.2, 0, 1.0], 54, { lia: .45, net: .14 }); return; }
            if (s.hong) { truot(() => mc(x, { st: "re", loai: "mua", k: 1, fired: true }), -8); return; }
            meoO(-3, 0, .9 * sin(PI * doan(s.t, .1, .45)), PH, { p: s.t < .45 ? S.TU.vung : S.TU.dap }); if (qua(.3)) tieng("damda", 1, .6);
            const d = s.t - 1.2; mc(x + 1.2 * out(d), { st: s.t > .5 ? "choang" : "met", z: max(0, 2.2 * sin(PI * clamp(d / .8))), lat: -.45 * ease(doan(s.t, .5, 1.4)), vat: .2 * sin(s.t * 9) * (s.t > .5 && s.t < 1.6) });
            if (qua(.5)) troi(1, -.5); if (qua(.85)) troi(2.2, .8); if (qua(1.2)) { troi(3.4, -.2); troi(x, -1.2); troi(x, 1.2); } if (s.don === 1) cu(x - 1.6, -.8, 1, mauKhi(), 1); if (s.don === 2) cuNang(x - 1, -1, 1.4, mauKhi(), 1.3, true);
            xoayM("g2", [1.4, 0, 1.6 + .6 * s.u], -1.1 + .9 * ease(s.t / 1.8), 8.6, .7 + s.t * .4, 58, { lia: .12, net: .03, nghieng: .06 * (1 - s.u) });
          }],
          moctinh_la: [
            giu({ mx: -1.8, tx: .9, Rm: 9, boss: u => { mc(4.4, { st: "la", loai: "dan", k: u, tay: [2.4 * u, 2.4 * u] }); if (qua(.3)) { ke("bao", { loai: "dan" }); tieng("ne", .9, .5); } if (u > .35) for (let i = 0; i < 5; i++) { const a = S.t * 5 + i * 1.26, r = 3 * (1 - u) + 1.4; dan(3.4 - 2 * u + cos(a) * r, sin(a) * r, 2.4 + .8 * sin(a * 2), a + PH, false, .8); } },
              ep: q => { mc(4.4, { st: "la", loai: "dan", k: 1, fired: true, tay: [2.4, 2.4] }); for (let i = 0; i < 9; i++) { const w = (S.t * 1.7 + i / 9) % 1; dan(lerp(3, -1.2, w), sin(i * 2.4) * 1.8 * (1 - w * .6), 1.2 + cos(i * 1.7) * 1 * (1 - w) + q * (w > .8 ? 1 : 0), -PH, false, .9); } },
              vo: u => { mc(4.4, { st: "loang", tay: [1.2, 1.2] }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + u; dan(-1.8 + cos(a) * 5 * u, sin(a) * 5 * u, 1.2 + 2 * u, a, true, .9); } if (qua(.12)) { burst(-1.8, 0, 1, 40, LA, { v: 11, s: .28, l: .8 }); tieng("ne", 1, .9); } } }),
            chuong({ cho: x => { mc(x, { st: "loang", tay: [-.4, -.4] }); for (let i = 0; i < 6; i++) { const w = (S.t + i / 6) % 1; dan(-4.2 + cos(i + S.t * 6) * 1.2, sin(i + S.t * 6) * 1.2, .5 + 2 * w, i, true, .7); } }, no: H => { for (let i = 0; i < 12; i++) slash(H[0], H[1], H[2], 1.8, i * .55, LA, 1, 1); } })],
          moctinh_dap: [ne("len", { nz: 3.6, may: u => may("a", [-8.8, -5.2, .7], [2, 0, 2.6 + 1.6 * u], 64, { net: .03, nghieng: .06 }), dan: u => { mc(4.6, { st: "dap", loai: "dam", k: u, z: 1.6 * ease(doan(u, .45, 1)), tay: [2.8 * u, 2.8 * u] }); if (qua(.2)) { ke("bao", { loai: "dam" }); keu(.6); } if (u < .45) CAM.sh = max(CAM.sh, .25 * u); }, toi: q => { const x = lerp(4.6, -4, q); mc(x, { st: "dap", loai: "dam", k: 1, z: 1.6 + 5.4 * sin(PI * q * .85), tay: [2.8, 2.8] }); quad(1, -4, 0, .12, 4, 4, .06, C.sanho, .4 + .5 * q, true); }, qua: T => { mc(-3.8, { st: "met", tay: [-.6, -.6], z: max(0, 2.8 * (1 - T * 9)) }); if (qua(.1)) { ke("ra", { loai: "dam" }); vong(-4, 0, 1, 14, 3, 1, GO); burst(-4, 0, .4, 60, GO, { v: 11, up: 1.8, s: .3, l: .9, g: -11 }); tieng("songda", 1, .7); CAM.sh = 1.2; for (let i = 0; i < 6; i++) ke("roik", { x: -4 + cos(i) * 3, y: sin(i) * 3, z: 1 }); } } }),
            () => S.nen()],
          moctinh_tieng: [bat(0), bat(1), bat(2), () => {
            const s = S.s, x = 3.8; if (s.cho) { mc(x, { st: "tieng", loai: "goi", k: 1, tg: TG([3, 3, 3]), tay: [2.6, 2.6], cuiDau: -.2 }); meoO(-3.8, .4, 0, PH, { p: S.TU.tu(s.q) }); chuanBi(); for (let i = 0; i < 8; i++) { const w = (S.t * 1.2 + i / 8) % 1; giong(lerp(-3.4, x - 2, w * s.q), sin(i * 2) * 2 * (1 - w), 1.2 + .8 * sin(i + S.t), i % 2 ? NANG : VG, .5); } may("z", [-7.4, -2.4, 1.2 + s.q * .4], [1.6, 0, 2.2], 56, { lia: .45, net: .1 }); return; }
            if (s.hong) { truot(() => mc(x, { st: "gam", tay: [2.4, 2.4] }), -8); return; }
            const d = s.t - .5; meoO(-3.8 + .5 * out(s.t * 4), .4, 0, PH, { p: S.TU.chuong }); const u = doan(s.t, .1, .5); if (u < 1 && u > 0) { const px = lerp(-3, x - 1.6, u); glow(px, 0, 1.7, 3, VG, .9); quad(1, px, 0, 1.7, .5, 2.4, .08, NANG, .9); vet(1, px, 0, 1.7, 1, VG); }
            mc(x + 1.6 * out(d), { st: d > 0 ? "choang" : "tieng", lat: -.3 * sin(PI * clamp(d / 1.6)), tay: [2.6, 2.6] }); if (s.don === 2) { cuNang(x - 1.6, -.8, 1.7, NANG, 1.4, true); noSen(x - 1.6, -.8, 1.7, .6); tieng("gam", .8, .5); }
            if (d > 0) for (let i = 0; i < 14; i++) { const w = clamp(d * .8 - i * .04), a = i * 2.4; if (w > 0 && w < 1) giong(x - 1 + cos(a) * w * 7, sin(a) * w * 7, 2 + w * 6, i % 2 ? NANG : VG, .8); }
            may("z2", [-6.4 - 1.4 * s.u, -5.4, .8], [2.6, 0, 2.2 + 1.6 * ease(doan(s.t, .6, 2.2))], 62, { lia: .2, net: .04 });
          }],
        },

        ket: [
          // 1. ear to the bark, hold to make out each voice inside
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q, boss = () => mc(3.4, { st: "met", tay: [-.3, -.3], cuiDau: .1 }); if (s.hong) { truot(boss, -8); return; } boss(); const u = s.dan ? ease(s.t / 1.8) : 1;
            meoO(lerp(-3.4, 1.55, u), -.3, 0, u < 1 ? PH : PH + .7 * ease(doan(s.t, 1.8, 2.6)), u < 1 ? { st: "di", spd: 3 } : { st: "ngoi", p: { eye: .1, tilt: .4, nod: -.1 } });
            if (!s.dan) for (let i = 0; i < 6; i++) if (q > i / 6) { const a = S.t * (1 + i * .12) + i * 1.05; giong(3.0 + cos(a) * 1.1, -.9 + .3 * sin(a), 1.7 + sin(a * 1.3 + i) * .9, i === 5 ? C.kem : i % 2 ? NANG : VG, .5); }
            if (s.k.held && random() < .15) tieng("keu", .15, 1.6 + rnd(.4)); may("k1", [-2.4 + 2.2 * q, -5.4 + 1.6 * q, 1.6], [2.2, -.6, 1.6], 50 - 8 * q, { lia: .6, net: .2 + .3 * q }); },
          // 2. climb to the crown by two branches
          () => { const s = S.s, boss = () => mc(3.4, { st: "canh", loai: "quat", k: .6, tay: [1.2, 1.8] }); if (s.cho) { boss(); meoO(.2, -1.4, 0, PH, { p: S.TU.thu(1.4 * s.q) }); chuanBi(); may("k2", [-1.8, -5.0, .5], [2.8, 0, 3.4], 62, { lia: .4, net: .08, nghieng: -.07 }); return; }
            if (s.hong) { truot(boss, -8); return; }
            boss(); const P = [[.2, -1.4, 0], [3.4, -2.4, 2.8], [2.0, -.8, 3.8], [3.4, -.4, 5.6]], w = min(2.999, s.t / .42), i = w | 0, f = w - i, p = P[i].map((v, j) => lerp(v, P[i + 1][j], f)); p[2] += 1.1 * sin(PI * f) * (s.t < 1.26); meoO(...p, PH + 1.2 * sin(s.t * 4), s.t < 1.26 ? { p: S.TU.bay } : { p: S.TU.quy }); vet(0, p[0], p[1], p[2] + .5, .4, mauKhi()); if (qua(.42) || qua(.84)) { tieng("nhay", .9, 1.2); burst(S.m.x, S.m.y, S.m.z, 18, LA, { v: 5, s: .24, l: .7, g: -6 }); } if (s.don === 1) cu(3.2, -1.2, 5, C.kem, .8);
            may("k3", [-2.8, -7.0, 1.0 + p[2] * .4], [2.8, -.4, 2.0 + p[2] * .5], 58, { lia: .2, net: .05, nghieng: .05 }); },
          // 3. tap the little wooden bell at the treetop
          () => { const s = S.s, boss = () => mc(3.4, { st: "met", tay: [.6 + .2 * sin(S.t * 7), .6], cuiDau: .15 }); if (s.cho) { boss(); meoO(3.0, -.9, 5.2, PH, { p: { ...S.TU.thu(.8 * s.q), f1: -2.8 * s.q } }); quad(2, 3.6, -1.0, 5.0, .4, .7, .08, C.kim, .6 + .4 * s.q); may("k4", [.2, -4.8, 6.2], [3.2, -.6, 4.6], 50, { lia: .4, net: .25, nghieng: .08 }); return; }
            if (s.hong) { truot(boss, -8); return; }
            mc(3.4, { st: "choang", tay: [2.6, 2.6], vat: .08 * sin(s.t * 30) * (1 - s.u) }); meoO(3.0, -.9, 5.2 + 1.2 * sin(PI * doan(s.t, .15, .9)), PH, s.t < .15 ? { p: S.TU.dap } : { p: S.TU.da, spin: -TAU * ease(doan(s.t, .15, .9)) }); if (s.don === 2) { cuNang(3.6, -1.0, 5.0, C.kim, 1); tieng("trong", 1, 1.8); for (let i = 1; i < 4; i++) quad(1, 3.6, -1, 4.6, .3, 2.4 * i, .4 + .15 * i, C.kim, .8); } may("k5", [-.8, -6.6, 4.0], [3.2, -.4, 3.8], 56, { lia: .15, net: .1 }); },
          // 4. the tree opens its mouth, each voice goes home; one meow still circles the trunk; the tree sleeps
          () => { const s = S.s, boss = () => mc(3.4, { st: "gam", tay: [1.6, 1.6], cuiDau: -.2 }); if (s.cho) { boss(); meoO(-1.8, 0, 0, PH, { p: S.TU.tu(s.q) }); chuanBi(); may("k6", [-5.8, -2.6, .8], [2.4, 0, 1.8], 56 - 8 * s.q, { lia: .5, net: .14 }); return; }
            if (s.hong) { truot(boss, -8); return; }
            const u = s.t; if (u < 1.2) { const w = doan(u, 0, .5); mc(3.4, { st: u > .5 ? "gam" : "met", tay: [2.6, 2.6], cuiDau: -.35 * ease(doan(u, .5, 1)) }); meoO(lerp(-1.8, 1.2, ease(w)), -.2, 1.0 * sin(PI * doan(u, 0, .9)), PH, { p: u < .9 ? S.TU.dam : S.TU.dap }); if (s.don === 2) chot(1.8, -.8, 1.6, 1.4, NANG); may("k7", [-3.6, -4.6, .8], [3.0, -.4, 1.7], 58, { net: .08, nghieng: .06 }); return; }
            if (u < 4.8) { const v = u - 1.2; if (qua(1.2)) { tieng("gam", 1, 1.3); tieng("hoanhao", .7, .6); } mc(3.4, { st: "gam", tay: [1.8, 1.8], cuiDau: -.25 }); meoO(-1.0, -.6, 0, PH, { st: "ngoi", p: { nod: -.45, ear: .8 } });
              for (let i = 0; i < 24; i++) { const w = v * .55 - i * .065; if (w < 0 || w > 1.3) continue; const a = i * 2.4; giong(3.2 + cos(a) * w * w * 8, -1 - w * 1.5 + sin(a) * w * 6, 1.6 + w * 5, i % 3 ? NANG : VG, .8); } if (qua(2.2) || qua(3.0)) tieng("keu", .3, 1.8);
              may("k8", [-7.2 - v * .4, -7.0, .9], [2.6, -.4, 2.6 + v * .5], 62, { lia: .4, net: .05 }); return; }
            const ng = ease(doan(u, 6.4, 7.6)), a = (u - 4.8) * 1.7, p = [3.4 + cos(a) * 3.0, sin(a) * 2.6, .9 + .35 * sin(a * 2.3)]; mc(3.4, { st: "yen", ngu: ng, tay: [.2, .2], cuiDau: .1 * ng });
            giong(...p, C.kem, .9); meoO(-.6, -1.0, 0, Math.atan2(p[0] + .6, -1 - p[1]), { st: "ngoi", p: { nod: u > 7.8 ? .25 : -.15, tilt: u > 7.8 ? .25 : 0, eye: u > 8.6 ? .3 : 1 } }); if (qua(5.4) || qua(7.4)) tieng("keu", .35, 2); if (qua(8.8)) { noSen(.6, -2.2, .1, .4); tieng("nosen", .6, 1); }
            if (u < 7.4) may("k9", [-3.6 + .2 * u, -7.0, 2.2], [2.2, -.2, 1.5], 52, { net: .25 }); else xoayM("kl", [-.6, -1.0, 1.1], -.5 + .12 * (u - 7.4), 4.6, 1.1, 44, { net: .4 }); },
        ],
      };
    },
  });

  /* ============================================================ The Echo
     dash → echoed attack → echoing shout → vanish → mimicry (J, K swap constantly). Finisher: hit so it copies, throw so it copies, then say a line it doesn't know. */
  R.them("tiengvong", {
    kt: { R: .65, H: 1.1, Z: 0, X: 1.6, M: 1.7, xa: 4.1, khi: 2.0, nz: 1.55, dan: "tieng" },
    hoi: [
      { id: "tiengvong_lao", pha: 1, mau: .16, nhip: [NE(1.6), ne_("NÉ TIẾNG VỌNG!", .2, 1.1), LIEN("TÁT TỚI!")] },
      { id: "tiengvong_vong", pha: 1, mau: .17, nhip: [J("ĐÁNH!", 1.3, .95, .9, [[.2, 3, 1]]), ne_("BƯỚC ĐI!", .2, 1.0), K("NÉM!", .4, .95, 2.0, [[.55, 5, 2]])] },
      { id: "tiengvong_het", pha: 2, mau: .17, nhip: [NHAY(1.7), TRA(.6), TRA(.1), CHUONG("NHẠI TIẾNG HÉT!")] },
      { id: "tiengvong_vut", pha: 2, mau: .16, nhip: [NE(1.9, "LÁCH!"), J("BẮT ĐƯỢC!", .5, .85, 1.9, [[.15, 2, 1], [.6, 4, 2]])] },
      { id: "tiengvong_theo", pha: 3, mau: .19, nhip: [J("GẦN!", 1.8, .95, .7, [[.15, 1, 1]]), K("XA!", .15, .85, .8, [[.25, 1, 1]]), J("GẦN!", .15, .8, .7, [[.15, 1, 1]]), K("XA!", .15, .8, 2.6, [[.55, 6, 2]])] },
    ],
    ket: [CK("J", "ĐÁNH!", 2.2, 1.0, 1.0, [[.2, 1, 1]]), CK("K", "NÉM!", .4, .95, 1.1, [[.35, 1, 1]]), TICH(.8, .8), CK("K", "TỚ XIN LỖI!", .9, 1.2, 10.0, [[1.0, 2, 1], [3.6, 3, 2]], { cham: [[0, .4, .6]] })],
    en: { "NÉ TIẾNG VỌNG!": "DODGE THE ECHO!", "TÁT TỚI!": "SLAP AWAY!", "ĐÁNH!": "HIT!", "BƯỚC ĐI!": "STEP AWAY!", "NÉM!": "THROW!", "NHẠI TIẾNG HÉT!": "COPY THE SHOUT!", "BẮT ĐƯỢC!": "GOTCHA!", "GẦN!": "NEAR!", "XA!": "FAR!", "TỚ XIN LỖI!": "I'M SORRY!" },

    canh: S => {
      const { bo, ke, keu, song, dan, ne, lien, tra, chuong, truot, may, xoayM, meoO, cu, cuNang, noSen, vet, khi, qua, mauKhi, vach, chuanBi, hatNguoc, chot,
        C, K: CAM, KK, quad, burst, glow, hat, beam, slash, vong, tieng, sin, cos, PI, PH, TAU, random, rnd, max, min, clamp, lerp, ease, out, vaoN, doan } = S;
      const VG = [.42, 1, .88], VG2 = [.20, .60, .66];
      /** place the echo; an: 1 is fully vanished, thuoc: the button it's mimicking */
      const tv = (x, o = {}) => bo(x, { ...o, b: { vg: 1, an: o.an || 0, mo_: o.mo_ || 0, thuoc: o.thuoc || "", tay: o.tay, cuiDau: o.cuiDau } });
      /** echo ring bursting in place; w: 0 just appeared → 1 about to explode */
      const vg = (x, y, w, r = 1.9) => S.A.h.push({ id: (x * 5) | 0, k: "tron", src: "vong", x, y, r, t: w, T: 1, no: false });
      const bung = (x, y) => { for (let i = 1; i < 4; i++) quad(1, x, y, .2 + .25 * i, .3, 4 * i * .8, .25 + .1 * i, VG, .9, true); slash(x, y, .9, 2.6, 1, VG, 1, .8); tieng("vuotlon", .9, .7); };
      /** the shadow of an old strike, repeated fainter */
      const du = (x, y, z, i) => { quad(2, x, y, z, .3, 1.6, .12, VG, .7 - .18 * i); slash(x, y, z, 1.4, i, VG, 1, .6); };

      /** four mimic beats: the two stand mirrored; when the monkey swaps buttons it falls a beat off */
      const guong = i => () => {
        const s = S.s, key = i % 2 ? "K" : "J", lech = [0, .5, 1.0, 1.5][i], x0 = -2.6, x1 = 2.6, side = i % 2 ? 1 : -1;
        const cam = () => may("m" + i, [-.2 + side * .5 * i, -7.6 + i * .5, [1.3, 1.8, .9, 2.2][i]], [0, 0, 1.25], 54, { lia: .25, net: .08, nghieng: side * .03 * i });
        const tay = k => k === "K" ? [1.6, 1.6] : [.3, 2.8];
        if (s.cho) { const q = s.q; tv(x1, { st: "theo", loai: "nhin", k: 1, thuoc: i ? (i % 2 ? "J" : "K") : "", tay: [.3 + 2 * q, .3 + 2 * q], y: -lech * .1 }); meoO(x0, 0, 0, PH, { p: key === "K" ? S.TU.tu(q) : S.TU.thu(q) }); chuanBi(); beam(0, -.1, 0, 0, .1, 4.2, .03 + .02 * sin(S.t * 20), VG2); cam(); return; }
        if (s.hong) { truot(() => tv(x1, { st: "theo", thuoc: key, tay: tay(key) }), -7); return; }
        const u = doan(s.t, 0, .25); if (key === "J") { meoO(lerp(x0, x1 - 1.2, ease(u)) - lerp(0, x1 - 1.2 - x0, ease(doan(s.t, .4, .7))), 0, .7 * sin(PI * u), PH, { p: S.TU.vung }); if (s.don === 1) { cu(x1 - .6, -.5, 1.5, mauKhi(), 1); tieng("cao1", .8, 1.2); } }
        else { meoO(x0, 0, 0, PH, { p: S.TU.chuong }); const w = doan(s.t, .05, .25); if (w < 1) { const px = lerp(x0 + 1, x1, w); glow(px, 0, 1.3, 1.6, mauKhi(), 1); vet(1, px, 0, 1.3, .6, mauKhi()); } if (s.don === 1) cu(x1 - .3, -.3, 1.3, mauKhi(), 1.1); }
        if (s.don === 2) { cuNang(x1 - .3, -.4, 1.4, mauKhi(), 1.3, true); noSen(x1, -.4, 1.3, .5); tieng("choang", 1, 1.2); }
        const d = max(0, s.t - .55); tv(x1 + (i === 3 ? 4 * out(d) : .5 * sin(PI * doan(s.t, .15, .6))), { st: i === 3 && d > 0 ? "choang" : "loang", thuoc: "", tay: tay(key === "J" ? "K" : "J"), lat: i === 3 ? -.9 * sin(PI * clamp(d / 1.2)) : -.2 * sin(PI * s.u), z: i === 3 ? 1.8 * sin(PI * clamp(d / .9)) : 0 }); cam();
      };

      return {
        ra: w => { const u = ease(w / 1.5); tv(4, { st: w > 1.7 ? "gam" : "nghi", an: 1 - u, mo_: 1 - u, tay: [3 * u * (w < 1.7), .4] }); for (let i = 0; i < 5; i++) { const r = 6 * (1 - ((w * .8 + i / 5) % 1)); if (w < 1.7) quad(1, 4, 0, 1.2, r, r + .1, .06, VG, .5); } if (qua(2.3)) tieng("hien", .9, .6); if (qua(3.0)) keu(.7); if (qua(3.35)) keu(.45); if (qua(3.6)) keu(.25); },

        hoi: {
          tiengvong_lao: [ne("ngang", { dan: u => { tv(4.4, { st: "lao", loai: "lao", k: u }); if (qua(.2)) ke("bao", { loai: "lao" }); }, toi: q => { const x = lerp(4.4, -2.8, q ** 1.3); tv(x, { st: "lao", loai: "lao", k: 1, fired: q > .03 }); vet(1, x, 0, 1.2, .7, VG); }, qua: T => { tv(-2.8 - 15 * T, { st: "lao", loai: "lao", k: 1, fired: true }); vet(1, -2.8 - 15 * T, 0, 1.2, .7, VG); if (qua(0)) { ke("ra", { loai: "lao" }); tieng("laotoi", .9, 1.2); } } }),
            () => { const s = S.s; // the dash trail echoes once more, this time with nobody, only sound
              const hinh = q => { for (let i = 0; i < 4; i++) { const x = lerp(5, -4, clamp(q - i * .1)) ; quad(1, x, 0, 1.1, .4, 1.3 - .2 * i, .08, VG, .9 - .2 * i); } vet(1, lerp(5, -4, q), 0, 1.1, .9, VG); };
              if (s.cho) { tv(4.6, { st: "nghi", tay: [2.6, .4] }); const q = s.dan ? 0 : s.q; if (!s.dan) hinh(q); meoO(-4, 0, 0, PH, { p: { ...S.TU.thu(q), turn: s.dan ? .8 : 0 } }); may("v", [-7.6, 2.8, 1.8], [-.6, 0, 1.1], 60, { lia: .4, net: .06, nghieng: -.07 * q }); return; }
              if (s.hong) { truot(() => { tv(4.6, { st: "nghi" }); hinh(1); }, -8); return; }
              tv(4.6, { st: "nghi", tay: [.3, .3] }); hinh(1 + s.t * 2); if (qua(0)) tieng("laotoi", .5, 1.8); const u = doan(s.t, 0, .8); meoO(-4, -2.4 * sin(PI * u), 1.6 * sin(PI * u), PH, u < 1 ? { p: S.TU.da, spin: TAU * ease(u) } : { p: S.TU.dap }); may("v", [-7.6, 2.8, 1.8], [-.6, 0, 1.1], 60, { net: .06 }); },
            lien({ x: 3, lia: true, cho: () => tv(3, { st: "met" }) })],
          tiengvong_vong: [
            () => { const s = S.s, x = 2.4; if (s.cho) { tv(x, { st: "nghi" }); const u = s.dan ? ease(s.t / s.nh.vao) : 1; meoO(lerp(-5, -1.2, u), 0, 0, PH, u < 1 ? { st: "di", spd: 9 } : { p: S.TU.thu(1.2 * s.q) }); may("d", [-4.6, -3.6, 1.4], [1.2, 0, 1.3], 54, { lia: .4, net: .12 }); return; }
              if (s.hong) { truot(() => tv(x, { st: "gam" }), -7); return; }
              tv(x + .7 * out(s.t * 3), { st: "loang" }); const u = doan(s.t, 0, .2); meoO(lerp(-1.2, x - 1.1, ease(u)), -.2, .8 * sin(PI * u), PH, { p: S.TU.vung }); if (s.don === 1) { cu(x - .5, -.6, 1.3, mauKhi(), 1.2); tieng("cao1", .9, 1); } if (s.t > .35) vg(x - 1.1, -.2, .3 * doan(s.t, .35, .9)); may("d", [-4.6, -3.6, 1.4], [1.2, 0, 1.3], 54, { net: .1 }); },
            () => { const s = S.s, x = 2.8, boss = () => tv(x, { st: "nghi", tay: [.3, 2.6] });
              if (s.cho) { boss(); const q = s.dan ? 0 : s.q; vg(1.3, -.2, .3 + .7 * q); meoO(1.3, -.2, 0, PH, { p: S.TU.thu(q) }); may("e", [1.0, -4.6, 4.8 - .8 * q], [1.4, 0, .6], 52, { lia: .3, net: .08, nghieng: .08 * q }); return; }
              if (s.hong) { truot(() => { boss(); bung(1.3, -.2); }, -7); return; }
              boss(); if (qua(.02)) bung(1.3, -.2); const u = doan(s.t, 0, .6); meoO(lerp(1.3, -3.6, out(u)), -.2, 2.2 * sin(PI * u), PH, u < 1 ? { p: S.TU.da, spin: -TAU * ease(u) } : { p: S.TU.dap }); may("e", [-.6 - 2 * u, -6.2, 3.0 - u], [-.6, 0, 1.0], 56, { lia: .15, net: .05 }); },
            () => { const s = S.s, x = 2.8; if (s.cho) { tv(x, { st: "nghi", tay: [.3, .3] }); meoO(-3.6, -.2, 0, PH, { p: S.TU.tu(s.q) }); chuanBi(); glow(-3, -1.2, 1.1, .5 + 1.4 * s.q, mauKhi(), 1); may("f", [-6.6, -2.4, 1.0], [1.4, 0, 1.3], 56, { lia: .35, net: .1 }); return; }
              if (s.hong) { truot(() => tv(x, { st: "gam" }), -7); return; }
              const u = doan(s.t, .15, .55), d = s.t - .55; meoO(-3.6, -.2, 0, PH, { p: S.TU.dam }); if (u > 0 && u < 1) { const px = lerp(-2.6, x - .4, u); glow(px, -.2, 1.3, 2.2, mauKhi(), 1); vet(1, px, -.2, 1.3, .8, mauKhi()); } tv(x + 2.6 * out(d), { st: d > 0 ? "choang" : "nghi", z: 1.6 * sin(PI * clamp(d / .8)), lat: -.8 * sin(PI * clamp(d)) }); if (s.don === 2) cuNang(x - .4, -.4, 1.3, mauKhi(), 1.2); may("f", [-6.6 + s.u, -3.4 - s.u, 1.0], [1.8, 0, 1.3], 58, { lia: .2, net: .06 }); }],
          tiengvong_het: [ne("nhay", { dan: u => { tv(4, { st: "het", loai: "dan", k: u, tay: [1.4 * u, 1.4 * u], cuiDau: .4 * u }); if (qua(.2)) { ke("bao", { loai: "dan" }); tieng("gam", .6, 1.7); } }, toi: q => { tv(4, { st: "het", loai: "dan", k: 1, tay: [2.2, 2.2], cuiDau: -.3, mo_: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = lerp(.5, 7.6, q); dan(4 + cos(a) * r, sin(a) * r, 1, a, false, 1); } song(4, 0, max(.5, lerp(-1, 6, q))); }, qua: T => { tv(4, { st: "het", loai: "dan", k: 1, fired: true, cuiDau: -.3, mo_: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = 7.6 + 11 * T; dan(4 + cos(a) * r, sin(a) * r, 1, a, false, 1); } if (qua(0)) { ke("ra", { loai: "dan" }); tieng("gam", .9, 1.3); } } }),
            tra(0, { dau: (x, u) => tv(x, { st: "het", loai: "dan", k: u, cuiDau: .4 * u }), nem: x => tv(x, { st: "het", loai: "dan", k: 1, fired: true, cuiDau: -.3, mo_: 1 }), no: () => tieng("gam", .5, 2) }),
            tra(1, { dau: (x, u) => tv(x, { st: "het", loai: "dan", k: u }), nem: x => tv(x, { st: "het", loai: "dan", k: 1, fired: true, y: .6, cuiDau: -.3, mo_: 1 }), no: () => tieng("gam", .5, 2.2) }),
            chuong({ cho: x => tv(x, { st: "loang", cuiDau: .3 }), no: H => { for (let i = 1; i < 5; i++) quad(1, H[0], H[1], H[2], .5, 3 * i, .2 + .1 * i, VG, .9); tieng("gam", 1, 1.2); } })],
          tiengvong_vut: [ne("lach", { may: u => may("a", [-9.0 + u, -5.4, 3.6], [-2, 0, 1.0], 58, { net: .05, nghieng: .08 }), dan: u => { const an = ease(doan(u, .2, .7)); tv(3.6, { st: "vut", loai: "kin", k: u, an }); if (qua(.2)) { ke("bao", { loai: "kin" }); tieng("hien", .8, .5); } if (an > .3 && random() < .8) { const a = S.t * 4; hat(-4 + cos(a) * 3, sin(a) * 3, 1 + rnd(1), -sin(a) * 6, cos(a) * 6, 0, VG, .18, .5, 0); } }, toi: q => { const a = q * 7; tv(-4 + cos(a) * lerp(3.4, .9, q), { st: "vut", loai: "kin", k: 1, y: sin(a) * lerp(3.4, .9, q), an: .75 - .7 * doan(q, .7, 1), a: PH - a }); }, qua: T => { tv(-2.6 + 3 * out(T), { st: "vut", loai: "kin", k: 1, fired: true, y: .5 * out(T * 2), tay: [2.8, .3] }); slash(-3.6, 0, 1.6, 3, 1.4 + T * 9, VG, 1, max(0, 1 - T * 2)); if (qua(0)) { ke("ra", { loai: "kin" }); tieng("vuotlon", 1, 1.1); } } }),
            () => { const s = S.s; if (s.cho) { const an = s.dan ? ease(s.t / .4) : 1; tv(1.2, { st: "nghi", y: 1.5, an: an * .9 * (1 - .4 * s.q) }); meoO(-2.6, 0, 0, PH, { p: { ...S.TU.thu(s.q), turn: .9 * sin(S.t * 5) * (1 - s.q) } }); for (let i = 0; i < 3; i++) { const a = S.t * 2 + i * 2.1; quad(1, cos(a) * 3, sin(a) * 2.4, 1.2, .2, .6, .06, VG, .5); } may("h", [-6.2, -3.4 + s.q, 2.2], [-.4, .4, 1.2], 56, { lia: .4, net: .12 }); return; }
              if (s.hong) { truot(() => tv(1.2, { st: "gam", y: 1.5, a: -PH - .4 }), -7); return; }
              const u = doan(s.t, 0, .15), d = s.t - .6; meoO(lerp(-2.6, .2, ease(u)) - .4 * doan(s.t, .3, .5), lerp(0, 1.3, ease(u)), 0, PH, { p: s.t < .5 ? S.TU.dap : S.TU.da }); tv(1.2 + 3.4 * out(d), { st: d > 0 ? "choang" : "loang", y: 1.5, z: 1.6 * sin(PI * clamp(d / .8)), lat: -.9 * sin(PI * clamp(d)) }); if (s.don === 1) { cu(1.0, 1.1, 1.2, C.kem, 1.2); tieng("dap", 1, 1.3); } if (s.don === 2) cuNang(1.2, 1.0, 1.3, mauKhi(), 1.3);
              may("h2", [-3.8, -3.4, .7], [1.6 + out(d), 1.2, 1.3], 60, { lia: .2, net: .08, nghieng: -.06 }); }],
          tiengvong_theo: [guong(0), guong(1), guong(2), guong(3)],
        },

        ket: [
          // 1. strike once, it strikes exactly the same
          () => { const s = S.s, x0 = -1.8, x1 = 1.8; if (s.cho) { const u = s.dan ? ease(s.t / 1.4) : 1; tv(lerp(5, x1, u), { st: "theo", tay: [.3, .3] }); meoO(lerp(-5, x0, u), 0, 0, PH, u < 1 ? { st: "di", spd: 4 } : { p: S.TU.thu(s.q) }); may("k1", [0, -6.8 + .8 * s.q, 1.4], [0, 0, 1.2], 50, { lia: .6, net: .15 }); return; }
            if (s.hong) { truot(() => tv(x1, { st: "gam" }), -7); return; }
            const u = sin(PI * doan(s.t, 0, .5)), v = sin(PI * doan(s.t, .4, .9)); meoO(x0 + 1.4 * u, 0, .6 * u, PH, { p: u > .1 ? S.TU.vung : S.TU.thu(.3) }); tv(x1 - 1.4 * v, { st: "cao", loai: "quat", k: 1, fired: true, z: .6 * v, tay: [3 * v, .3] }); if (s.don === 1) cu(x1 - .6, -.4, 1.4, mauKhi(), 1); if (qua(.65)) { cu(x0 + .6, -.4, 1.4, VG, 1); tieng("cao1", .5, .7); } du(x0 + .6, -.4, 1.4, doan(s.t, .65, 1.0) * 3); may("k1", [0, -6, 1.4], [0, 0, 1.2], 50, { net: .12 }); },
          // 2. throw once, it throws exactly the same, the two meet mid-court
          () => { const s = S.s, x0 = -3.2, x1 = 3.2; if (s.cho) { tv(x1, { st: "theo", tay: [1.6 * s.q, 1.6 * s.q], thuoc: "J" }); meoO(x0, 0, 0, PH, { p: S.TU.tu(s.q) }); chuanBi(); may("k2", [-6.4, -2.6, 1.0], [.6, 0, 1.3], 54, { lia: .4, net: .12 }); return; }
            if (s.hong) { truot(() => tv(x1, { st: "gam" }), -7); return; }
            const u = doan(s.t, .05, .35); meoO(x0, 0, 0, PH, { p: S.TU.chuong }); tv(x1, { st: "het", loai: "dan", k: 1, fired: true, tay: [1.7, 1.7] }); if (u < 1) { glow(lerp(x0 + 1, 0, u), 0, 1.3, 2, mauKhi(), 1); glow(lerp(x1 - 1, 0, u), 0, 1.3, 2, VG, 1); } if (qua(.35)) { cuNang(0, 0, 1.3, C.kem, 1.1); vong(0, 0, 1, 9, 2, .7, VG); tieng("trungnang", 1, 1.2); } may("k3", [0, -8.0 - s.t, 2.0], [0, 0, 1.3], 54, { lia: .15, net: .06 }); },
          // 3. hold K to find your own voice: the forest darkens, only the throat glows
          () => { const s = S.s, q = s.hong ? 1 : s.dan ? 0 : s.q, boss = () => tv(2.2, { st: "theo", thuoc: q > .5 ? "K" : "J", tay: [.3 + sin(S.t * 9) * q, .3 - sin(S.t * 9) * q] }); if (s.hong) { truot(boss, -7); return; } boss(); KK.toiD = max(KK.toiD, .25 * q);
            meoO(-2.0, 0, 0, PH, { st: "ngoi", p: { eye: 1 - q * .9, nod: .25 - .45 * q, mouth: .15 * q, puff: 1 + .5 * q, tilt: .05 * sin(S.t * 40) * q } }); glow(-1.4, -.3, 1.0, .4 + 1.8 * q, C.kim, .9); if (s.k.held) { hatNguoc(-1.5, 0, 1.0, C.kim, 2, 2.0); if (random() < .1) tieng("keu", .12 + .2 * q, 1.2); } may("k4", [1.4 - .6 * q, -3.6 + 1.2 * q, 1.1], [-1.8, 0, 1.1], 46 - 10 * q, { lia: .6, net: .3 + .3 * q }); },
          // 4. a line never said before: the echo can't copy it, laughs and slips into the monkey's throat
          () => { const s = S.s; if (s.cho) { tv(2.2, { st: "theo", tay: [.3, .3], thuoc: "K" }); KK.toiD = max(KK.toiD, .25); meoO(-2.0, 0, 0, PH, { st: "ngoi", p: { nod: -.1, puff: 1.5, mouth: .2 * s.q } }); glow(-1.4, -.3, 1.0, 2.2 + .6 * s.q, C.kim, .9); may("k5", [.2, -2.6 - .6 * s.q, 1.1], [-1.9, 0, 1.15], 38, { lia: .5, net: .5 }); return; }
            if (s.hong) { truot(() => tv(2.2, { st: "gam" }), -7); return; }
            const u = s.t; if (u < 3.6) { const noi = (u > .5 && u < 1.6) || (u > 2.1 && u < 2.8); meoO(-2.0, 0, 0, PH, { st: "ngoi", p: { nod: -.15, mouth: noi ? .7 + .3 * sin(u * 22) : 0, eye: .8, ear: -.2 } });
              if (noi) for (let i = 0; i < 2; i++) { const w = (u * 1.4 + i / 2) % 1; quad(1, lerp(-1.4, 2, w), 0, 1.1, .2 + w, .5 + 1.4 * w, .06, C.kim, 1 - w); } if (qua(.5)) tieng("keu", .8, .8); if (qua(2.1)) tieng("keu", .6, .85); if (s.don === 1) burst(2.2, 0, 1.6, 30, C.kim, { v: 4, s: .2, l: 1, g: 0 });
              const thu = u > 2.6; tv(2.2 + .2 * sin(u * 40) * (thu && u < 3.2), { st: "loang", tay: thu ? [2.6, 2.6] : [.4, .4], cuiDau: thu ? .15 + .15 * sin(u * 12) : 0, mo_: thu ? .5 : 0 });
              if (u < 1.9) may("k6", [-4.6, -3.0, 1.3], [.8, 0, 1.3], 46, { net: .25 }); else may("k7", [-.4 - .2 * (u - 1.9), -2.6, 1.7], [2.2, 0, 1.55], 40, { net: .45 }); return; }
            if (u < 6.6) { const w = doan(u, 4.4, 6.2), x = lerp(2.2, -1.6, ease(w)); tv(x, { st: "yen", an: w * .95, mo_: w, tay: [.4, .4], cuiDau: u < 4.4 ? -.15 : 0, z: .7 * sin(PI * w), a: -PH }); meoO(-2.0, 0, 0, PH, { st: "ngoi", p: { eye: w > .8 ? .1 : 1, nod: .1 * w, turn: .3 } }); if (w > .05 && w < 1) for (let i = 0; i < 4; i++) hat(x + rnd(.4), rnd(.4), .5 + 1.4 * random(), -2.5, 0, .3, VG, .18, .6, 0); if (qua(6.2)) { quad(3, -2.0, -.2, 1, .6, 6, .7, VG, 1); tieng("hoanhao", .7, 1.1); burst(-2.0, 0, 1.1, 30, VG, { v: 5, s: .2, l: .8 }); }
              may("k8", [-1.0 - .2 * (u - 3.6), -6.4, 1.3], [.1, 0, 1.2], 48, { lia: .4, net: .3 }); return; }
            meoO(-2.0, 0, 0, PH - .6 * ease(doan(u, 6.6, 7.4)), { st: "ngoi", p: { eye: u > 7.6 && u < 8.4 ? .1 : 1, nod: -.1, mouth: u > 8.4 && u < 9.2 ? .7 : 0 } }); S.giau(); if (qua(8.4)) tieng("keu", .5, 1); if (qua(7.4)) { noSen(-1.2, -1.8, .08, .45); tieng("nosen", .7, .9); } if (random() < .2) hat(-2 + rnd(6), rnd(5), 5, rnd(.2), 0, -.6, [1, .80, .44], .12, 4, 0);
            xoayM("kl", [-1.8, -.4, 1.2 + .1 * (u - 6.6)], -.4 + .08 * (u - 6.6), 4.6 + .8 * (u - 6.6), 1.2 + .3 * (u - 6.6), 48, { lia: .8, net: .3 }); },
        ],
      };
    },
  });
})(typeof self !== "undefined" ? self : this);
