/* Chapter 9, the Monkey: "Present!". The forest mimics every sound. The monkey speaks in everyone's voice except its own.
   Role: no moves of its own. Whatever attack the opponent just used, the monkey can mimic: close attacks go to J (third hit), ranged to K, movement to L.
   Curse: forgets everything after each fight, only others' moves. At chapter's end it remembers the learned moves, and holding K is its own voice. */
(function (root) {
  const G = typeof module !== "undefined" ? require("../zodiac.js") : root.HGiap, hyp = Math.hypot, { H } = G;
  /** what each opponent attack teaches the monkey: [button, move] */
  const BAI = { mua: [["J", "quat"]], quat: [["K", "dan"]], trong: [["K", "song"]], bien: [["L", "bien"]], canh: [["J", "quat"]], la: [["K", "dan"]], re: [["K", "mua"]], dap: [["J", "dam"], ["L", "nhay"]], lao: [["L", "luot"]], vut: [["L", "bien"]], cao: [["J", "quat"]], het: [["K", "dan"]], dam: [["J", "dam"]] };
  const trung = (A, dmg, the, o) => { const p = A.parts()[0], f = A.focus; if (p) A.hurtBoss(dmg * p.m, the, f.x, f.y, f.z, o); };
  G.them({
    id: "than", vai: "khi", ten: "Thân", mau: "#e8b04a",
    V: { ten: "Khỉ", con: "Thân", v: 9.7, nhay: [13.4, 11.6], ne: { v: 24, d: .27, iv: .28, cho: .4 }, gam: 0,
      cao: [{ d: .29, h: .11, dmg: 12, the: 2.4 }, { d: .29, h: .11, dmg: 12, the: 2.4 }, { d: .46, h: .18, dmg: 26, the: 6, nang: true }, { d: .46, h: .15, dmg: 64, the: 15, nang: true }, { d: .40, h: .12, dmg: 30, the: 7, nang: true }],
      dau(A, m) { m.hoc = { J: "quat", K: "dan", L: "bien" }; m.hocSt = ""; m.roi = []; m.vongT = -9; m.stC = ""; },
      phim(A, m, k, free, inp) {
        const { ang, dir, giu } = G.K, f = A.focus, b = A.b, h = m.hoc || {}, il = hyp(inp.x, inp.y), a0 = ang(f.x - m.x, f.y - m.y);
        if (A.quai === "ganhhat" && b.st === "hatdoi" && b.cau && !b.dap) { b.dap = k === "K2" ? "K" : k; m.a = a0; H.vao(A, "hat", .3); return true; }      // call-and-response: while being asked, every button is an answer
        if (k === "J" && free && h.J && m.z <= .3 && m.combo === 1 && m.comboT > 0 && !(m.phanNe > 0) && m.neT > .46) { m.a = a0; m.combo = 2; m.comboT = 0; if (h.J === "dam") H.vao(A, "jdam", .56, { x0: m.x, y0: m.y, iv: Math.max(m.iv, .2), vz: 0 }); else H.vao(A, "jquat", .44, { vz: 0 }); return true; }
        if (k === "K" && free && h.K && m.cdBan <= 0) {
          if (h.K === "dan") { H.theNem(A, false); m.cdBan = .42; for (const q of [-.2, 0, .2]) H.nem(A, { lech: q, dmg: 5.4 }); } else if (h.K === "mua") { H.theNem(A, false, .3); m.cdBan = .8; for (let i = 0; i < 4; i++) m.roi.push({ t: .32 + i * .13 }); } else { m.a = a0; H.vao(A, "ksong", .36, { cdBan: .8, vz: 0 }); } return true;
        }
        if (k === "L" && h.L) {
          if (m.cdNe > 0 || !(free || m.st === "cao")) return false; const a = il > .2 ? ang(inp.x, inp.y) : m.a + Math.PI, [x, y] = dir(a);
          if (h.L === "bien") { const [p, r] = dir(b.a + Math.PI), R = (A.D.r || 1.6) + 2.2, q = giu({ x: b.x + p * R, y: b.y + r * R }, 19), xa = il > .2 ? giu({ x: m.x + x * 6.5, y: m.y + y * 6.5 }, 20) : q; H.ne(A, "lbien", .32, .36, .55, { x0: m.x, y0: m.y, x1: xa.x, y1: xa.y }); } else H.ne(A, h.L === "nhay" ? "lnhay" : "lluot", h.L === "nhay" ? .52 : .32, h.L === "nhay" ? .40 : .34, .5, { z0: m.z }); const v = h.L === "nhay" ? 14 : 33; m.vx = x * v; m.vy = y * v; m.vz = 0; return true;
        }
        if (k === "K2" && free && m.cdBan <= 0) { m.sen -= A.giaSen; m.a = a0; H.vao(A, A.giai ? "het" : "nhai", A.giai ? .8 : .6, { iv: Math.max(m.iv, .3), cdBan: .9, vz: 0 }); A.emit("ban", true); return true; }
        return false;
      },
      st: {
        hat(A, m) { m.vx = m.vy = 0; if (m.t >= m.d) H.xong(A); },
        /** mimic a close attack: a full arm swing */
        jquat(A, m, dt) { m.vx *= Math.exp(-8 * dt); m.vy *= Math.exp(-8 * dt); if (!m.daCao && m.t > .15) { m.daCao = true; H.quanh(A, 4.4, 34, 7, { k: "cao", loai: "cao3" }); G.K.ke(A, "vungk", { x: m.x, y: m.y }); } if (m.t >= m.d) H.xong(A); },
        /** mimic a pouncing leap */
        jdam(A, m) { const u = Math.min(1, m.t / m.d), f = A.focus, l = hyp(f.x - m.x0, f.y - m.y0) || 1, k = Math.min(9, Math.max(0, l - (A.D.r || 1.6) - .8)) / l; m.x = m.x0 + (f.x - m.x0) * k * u; m.y = m.y0 + (f.y - m.y0) * k * u; m.z = 2.6 * 4 * u * (1 - u); if (u >= 1) { m.z = 0; m.vx = m.vy = m.vz = 0; H.quanh(A, 3.4, 42, 9, { k: "bo", loai: "cao3" }); G.K.ke(A, "damk", { x: m.x, y: m.y }); H.xong(A); } },
        ksong(A, m) { m.vx = m.vy = 0; if (!m.daCao && m.t > .14) { m.daCao = true; G.K.ke(A, "songk", { x: m.x, y: m.y }); H.quanh(A, 8.5, 21, 4, { nang: false, k: "songk", loai: "sen" }); } if (m.t >= m.d) H.xong(A); },
        /** vanish: reappear behind the opponent, or wherever the stick points */
        lbien(A, m) { if (!m.qua && m.t > .13) { m.qua = true; m.x = m.x1; m.y = m.y1; m.z = 0; m.a = G.K.ang(A.focus.x - m.x, A.focus.y - m.y); } if (m.t >= m.d) { m.qua = false; m.vx = m.vy = 0; H.xong(A); } },
        lluot(A, m, dt) { const s = 1 - .5 * m.t / m.d; m.x += m.vx * dt * s; m.y += m.vy * dt * s; m.z = Math.max(0, m.z - 14 * dt); if (m.t >= m.d) { m.vx *= .3; m.vy *= .3; H.xong(A); } },
        lnhay(A, m, dt) { const u = Math.min(1, m.t / m.d); m.x += m.vx * dt; m.y += m.vy * dt; m.z = (m.z0 || 0) * (1 - u) + 3.2 * 4 * u * (1 - u); if (u >= 1) { m.z = 0; m.nhay = 0; m.vx *= .3; m.vy *= .3; H.xong(A); } },
        /** mimic the full set: three big echoes fly out */
        nhai(A, m) { m.vx = m.vy = 0; if (!m.daCao && m.t > .2) { m.daCao = true; for (const q of [-.17, 0, .17]) H.nem(A, { big: true, lech: q, dmg: 29, the: 5 }); } if (m.t >= m.d) H.xong(A); },
        /** its own voice, only after the curse is lifted */
        het(A, m) { m.vx = m.vy = 0; if (!m.daCao && m.t > .32) { m.daCao = true; G.K.ke(A, "het", { x: m.x, y: m.y }); H.quanh(A, 14, 96, 15, { k: "het", loai: "chuong", sen: 0 }); } if (m.t >= m.d) H.xong(A); },
      },
      sau(A, m, dt) {
        const b = A.b, K = G.K; if (!b.fired && !(b.bayW > .5)) m.hocSt = ""; else if (m.hocSt !== b.st) { m.hocSt = b.st; for (const [n, c] of BAI[b.st] || []) if (m.hoc[n] !== c) { m.hoc[n] = c; A.dem.hoc = (A.dem.hoc || 0) + 1; K.ke(A, "hoc", { don: c, x: b.x, y: b.y }); } }
        if (m.roi.length) { for (const r of m.roi) if ((r.t -= dt) <= 0) { const f = A.focus; K.ke(A, "roik", { x: f.x, y: f.y, z: f.z }); trung(A, 5.6, 1, { nang: false, k: "sen", loai: "sen", sen: 1 }); } m.roi = m.roi.filter(r => r.t > 0); }
        // The Echo: wherever the monkey attacks, a moment later that attack echoes back at the same spot
        if (A.quai === "tiengvong" && A.mode === "danh") { const ra = /^(cao|ban|jquat|jdam|ksong|nhai)$/.test(m.st) && m.st !== m.stC; if (ra && A.t - m.vongT > 2.4 && !/^(loang|choang|met|nhai)$/.test(b.st)) { m.vongT = A.t; K.dam(A, m.x, m.y, 1.9, 1.05, 9, "vong", 0, 2.4); } m.stC = m.st; }
      },
      chu: { "Mặc Liên": "Thân", "Mặc Liên kiệt sức": "Thân kiệt sức", "Cào": "Gần", "Ném sen": "Xa", "Né": "Né", "cào": "đánh", "né": "né",
        "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J nhại đòn gần, K nhại đòn xa (giữ để nhại trọn bộ), L nhại cách né, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X nhại gần, Y nhại xa, B nhại né, RT tuyệt chiêu.",
        "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Khỉ không có chiêu riêng. Đối thủ vừa ra đòn gì thì khỉ nhại được đòn đó.", "ném sen, giữ để tung chưởng": "nhại đòn xa, giữ để nhại trọn bộ",
        "CHƯỞNG SEN!": "NHẠI TRỌN BỘ!", "TRẢM NGUYỆT!": "NHẠI TRẢ!", "NÉ CHUẨN! CÀO NGAY!": "NÉ CHUẨN! ĐÁNH NGAY!", "NÉ CHUẨN!": "NÉ CHUẨN!", "PHẢN ĐÒN!": "NHẠI ĐÚNG LÚC!", "LIÊN HOA PHÁO": "NHẠI CẢ RỪNG", "VẠN LIÊN TINH TRẢM": "NGHÌN TIẾNG VỌNG",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J ba lần, cú thứ ba là đòn vừa nhại", "Bấm J ba lần để cào thành chuỗi": "Bấm J ba lần, cú thứ ba là đòn vừa nhại", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để né chuẩn", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để né chuẩn",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để nhại trọn bộ", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Né rồi chạm J ngay để lướt tới tát", "Né rồi bấm J ngay để lướt cào": "Né rồi bấm J ngay để lướt tới tát",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, tát ba cái rồi chạm J lần nữa để bổ xuống", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, tát ba cái rồi bấm J lần nữa để bổ xuống",
        "Cào liên hoàn": "Tát rồi nhại", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Hai cái tát, cú thứ ba là đòn gần đối thủ vừa dùng.", "Tung chưởng": "Nhại trọn bộ", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ rồi thả, ba tiếng vọng to bay ra. Tốn một phần thanh sen.",
        "Lướt cào": "Lướt tới tát", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Né rồi đánh khi còn đang lướt. Áp sát rất nhanh.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, tát ba cái trên không, đánh lần nữa để bổ xuống.", "Trảm nguyệt": "Nhại trả", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Né chuẩn rồi đánh ngay. Cú đau nhất của khỉ.",
        "Phản đòn|chiêu": "Nhại đúng lúc", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Tát đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Né chuẩn", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là cả rừng nhại theo. Để dành hai vạch thì vang hơn nhiều." } },
    nguyen: "Khỉ không có chiêu nào của mình. Đối thủ vừa dùng gì thì nó nhại được nấy, hết trận là quên.", tamCo: ["Cả rừng nhại theo một cú đánh. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.", "Đủ hai vạch nộ thì nghìn tiếng vọng dội về cùng lúc."],
    quai: {
      ganhhat: { ten: "Gánh Hát Mặt Nạ", phu: "Diễn cho khu rừng coi", ta: "Mỗi mặt nạ một vai, mỗi vai một kiểu đánh. Lúc hát đối, mặt nạ màu nào thì bấm nút màu đó, đáp đủ ba câu.", mau: "#ff8a7a", chuan: [105, 2.2], don: [["mua", "Múa giáo", 1], ["quat", "Quạt xoè"], ["trong", "Trống chiến"], ["bien", "Thoắt biến", 1], ["hatdoi", "Hát đối"]] },
      moctinh: { ten: "Mộc Tinh", phu: "Cây già đòi lễ đêm ba mươi", ta: "Cây giữ giọng người trong thân. Lúc nó thả giọng ra khoe thì chạy tới chạm đủ ba giọng cho bay đi.", mau: "#9fd46a", chuan: [110, 2.3], don: [["canh", "Quật cành", 1], ["la", "Lá sắc"], ["re", "Rễ đâm lên"], ["dap", "Nhổ gốc dậm", 1], ["tieng", "Khoe giọng"]] },
      tiengvong: { ten: "Tiếng Vọng", phu: "Giọng nhái không chịu về", ta: "Đánh ở đâu thì đòn vọng lại chỗ đó, đánh xong nhớ bước đi. Lúc nó nhại theo, đừng dùng lại nút vừa bấm.", mau: "#7ff0dc", chuan: [115, 2.4], don: [["lao", "Lao vút", 1], ["cao", "Vung tay", 1], ["vut", "Vụt tắt", 1], ["het", "Hét dội"], ["theo", "Nhại theo"]] },
    },
    boss(K, M, H) {
      const { met, ke, dir, clamp, turn, giu } = K, NUT = ["J", "K", "L"];
      return {
        ganhhat: { hp: 4000, dau: { de: 1, thuong: .83 }, than: 1.5, r: 1.6, day: 2.1, R: 7, co: 1, than0: { x: 0, y: 7, z: 8 }, xoa(A) { A.b.cau = null; A.b.dap = null; },
          chon: (A, D, p) => [["mua", D < 8 ? 3 : 1.4], ["quat", 2.4], ["trong", p > 1 ? 2 : 1], ["bien", D > 6 ? 2.4 : 1.4], ["hatdoi", 3]],
          don: { nghi: M.rinh({ giu: 5.4, v: 7, ngang: 2 }), mua: M.quat({ T: .8, T2: .5, r: 6.2, go: 1.2, dmg: 14, n: p => 1 + p, met: 1.1 }), quat: M.dan({ kieu: "quatgiay", dot: p => 1 + p, q: p => 2 + p, goc: .30, v: 13, dmg: 10, r: .55 }), trong: M.song({ T: .8, n: p => 1 + p, nhip: .7, dmg: 12, met: .9 }), bien: M.an({ T: .66, r: 4.4, dmg: 14, n: p => Math.min(2, p) }),
            /** call-and-response: answer the raised mask color with the same color button, three lines. Wrong or slow gets booed */
            hatdoi(A, dt, c) {
              const b = A.b, T = .9 * c.N, D = 1.75 * c.N; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 5 * dt); if (!b.mo) { b.mo = true; b.dung = 0; b.cau = null; b.dap = null; b.hoi = T; ke(A, "bao", { don: "hatdoi", loai: "goi" }); } if (c.u < T) return; b.fired = true;
              if (!b.cau) { if (c.u < b.hoi) return; b.cau = NUT[Math.floor(A.rnd() * 3) % 3]; b.dap = null; b.han = c.u + D; ke(A, "vaidien", { don: b.cau }); return; }
              if (b.dap === b.cau) { b.dung++; b.cau = null; b.dap = null; b.hoi = c.u + .4; ke(A, "dapdung", { n: b.dung }); if (b.dung >= 3) { A.dem.hat = (A.dem.hat || 0) + 1; ke(A, "hathay"); A.hurtBoss(66, 24, b.x, b.y, 1.6, { nang: true, k: "phandon", chi: true, sen: 16 }); if (b.st === "hatdoi") A.set("loang", 3.4); } return; }
              if (b.dap || c.u > b.han) { b.cau = null; ke(A, "hatsai"); const st = b.st; A.hurtCat(13, b.x, b.y, "hat"); if (b.st === st) met(A, .7); }
            } } },
        moctinh: { hp: 4500, than: 2.4, r: 2.2, day: 2.7, R: 7.5, co: 2, than0: { x: 0, y: 7, z: 10 }, vaoKieu: "troi", xoa(A) { A.b.tg = null; },
          chon: (A, D, p) => [["canh", D < 8.5 ? 3.2 : 1.2], ["la", 2], ["re", 2.4], ["dap", p > 1 ? 2 : 1.2], ["tieng", 3.2]],
          don: { nghi: M.rinh({ giu: 6, v: 3.4, nhay: .35, nhip: .75, quay: 3 }), canh: M.quat({ T: .95, T2: .62, r: 7.4, go: 1.15, dmg: 17, n: p => p, met: 1.2, di: 3, gan: 6 }), la: M.dan({ kieu: "la", dot: p => 2 + p, q: p => 3 + p, goc: .22, v: 12.5, dmg: 9, nhip: .42 }), re: M.mua({ T: .55, n: p => 5 + 3 * p, r: 1.6, src: "re", dmg: 12 }), dap: M.dam({ T0: .55, T: .95, r: 3.7, h: 4, dmg: 18, n: p => Math.min(2, p), met: 1.3 }),
            /** show off the voice: three voices float around the trunk. Touch all three before the tree inhales again and it's left dazed */
            tieng(A, dt, c) {
              const b = A.b, m = A.m, T = .7 * c.N, S = 6.2; b.k = clamp(c.u / T); b.z += (0 - b.z) * Math.min(1, 10 * dt); b.ha = b.a = turn(b.a, c.to, 2 * dt);
              if (!b.tg) { const a0 = A.rnd() * 6.283; b.tha = 0; b.nre = 0; b.tg = [0, 1, 2].map(i => { const [x, y] = dir(a0 + i * 2.094), q = giu({ x: b.x + x * 8, y: b.y + y * 8 }, 17.5); return { x: q.x, y: q.y, i, bay: 0 }; }); ke(A, "bao", { don: "tieng", loai: "goi" }); } if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "ra", { don: "tieng", loai: "goi" }); }
              for (const g of b.tg) { if (g.bay) { g.bay += dt; continue; } if (hyp(m.x - g.x, m.y - g.y) < 1.9 && m.z < 3) { g.bay = dt; b.tha++; A.score += 150; ke(A, "thagiong", { x: g.x, y: g.y, n: b.tha }); } }
              if (b.tha >= 3) { A.dem.tha = (A.dem.tha || 0) + 1; ke(A, "hetgiong"); A.hurtBoss(66, 24, b.x, b.y, 2.4, { nang: true, k: "phandon", chi: true, sen: 16 }); if (b.st === "tieng") A.set("loang", 3.4); return; }
              if (c.u > T + .8 + b.nre * 1.5 && b.nre < 3) { b.nre++; K.dam(A, m.x, m.y, 1.6, 1.05, 9, "re", 0, 3); } if (c.u > T + S) { ke(A, "hitgiong"); const st = b.st; A.hurtCat(15, b.x, b.y, "tieng"); if (b.st === st) met(A, .7); }
            } } },
        tiengvong: { hp: 4300, dau: { de: 1, thuong: .55 }, than: 1.1, r: 1.4, day: 1.9, R: 7, co: 1, than0: { x: 0, y: 7, z: 7 }, khoi(A) { A.b.nhoN = ""; A.b.nhoL = 0; },
          /** outside mimic mode: keep hitting one button and it learns it, the attack weakens. In mimic mode: a button that just landed must be switched */
          trung(A, dmg, o) {
            const b = A.b; if (!o || o.loai === "tuyet" || o.k === "phandon") return dmg; const n = /^(sen|chuong)$/.test(o.loai) ? "K" : "J";
            if (b.st === "theo" && b.fired) {
              if (b.thuoc === n) { if (A.t - (b.lapT ?? -9) > .9) { b.lapT = A.t; A.dem.lap = (A.dem.lap || 0) + 1; ke(A, "lap", { x: b.x, y: b.y }); A.hurtCat(7, b.x, b.y, "vong"); } return dmg * .15; }
              b.thuoc = n; b.dung = (b.dung || 0) + 1; ke(A, "khacnut", { don: n, n: b.dung }); if (b.dung >= 4) { A.dem.khac = (A.dem.khac || 0) + 1; ke(A, "hetnhai"); A.set("loang", 3.4); return dmg + 66; } return dmg;
            }
            if (b.nhoN === n) b.nhoL++; else { b.nhoN = n; b.nhoL = 1; } if (b.nhoL === 10 && !/^(loang|choang|met)$/.test(b.st)) ke(A, "thuoc"); return b.nhoL >= 10 ? dmg * .65 : dmg;
          },
          chon: (A, D, p) => [["lao", D > 6 ? 2.8 : 1.8], ["cao", D < 7 ? 3 : 1.2], ["vut", 2.2], ["het", p > 1 ? 2.2 : 1.3], ["theo", 3.2]],
          don: { nghi: M.rinh({ giu: 5.2, v: 8.8, ngang: 3 }), lao: M.lao({ T: .8, T2: .5, v: 27, w: 1.4, dmg: 15, n: p => p, met: 1.1 }), cao: M.quat({ T: .68, T2: .44, r: 5, go: 1.2, dmg: 13, n: p => 1 + p, met: 1 }), vut: M.an({ T: .6, r: 4.2, dmg: 13, n: p => p, met: 1 }), het: M.dan({ kieu: "tieng", dot: p => 1 + p, q: p => 6 + 2 * p, tron: true, v: 10.5, dmg: 9, nhip: .6 }),
            /** mimicry: stands copying the monkey's exact moves. Alternate two buttons four times in a row and it can't keep up */
            theo(A, dt, c) {
              const b = A.b, T = .7 * c.N, S = 5; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 7 * dt); if (!b.mo) { b.mo = true; b.dung = 0; b.thuoc = ""; b.toi = 0; ke(A, "bao", { don: "theo", loai: "nhin" }); } if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "ra", { don: "theo", loai: "nhin" }); }
              if (c.D > 3.4) { K.di(b, b.a, 6 * dt); b.toc = 1; } if (c.u > T + 1.2 + b.toi * 1.5 && b.toi < 3) { b.toi++; K.dam(A, A.m.x, A.m.y, 1.9, 1, 9, "vong", 0, 2.4); } if (c.u > T + S) { b.thuoc = ""; A.set("het"); }
            } } },
      };
    },
    chuong: [
      { quai: "ganhhat", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
        truoc: ["Rừng này nhái lại mọi tiếng động. Thân ở đây lâu quá, giờ mở miệng ra là giọng của người khác.", "Sổ Trời ghi: phá buổi điểm danh. Thân nói bằng giọng ông Nam Tào: tại tớ điểm danh giùm. Trong rừng nổi trống."],
        sau: ["Gánh hát gỡ mặt nạ ra lau mồ hôi. Họ khen Thân nhái giỏi, rồi xin nghe thử giọng thật. Thân há miệng, không ra tiếng nào.", "Cô đào kể tối đó cô ngồi ngoài cổng trời, nghe trong kia điểm danh. Có một tiếng có mặt nghe hơi sai."] },
      { quai: "moctinh", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
        truoc: ["Cây già giữa rừng đòi lễ đêm ba mươi. Không ai cúng nữa, nó giữ giọng người ta trong thân cho đỡ vắng.", "Thân áp tai vào vỏ cây. Trong đó có tiếng ru, tiếng rao, tiếng cười. Có cả một giọng nó từng nhái."],
        sau: ["Giọng nào cũng bay về nhà. Còn một tiếng meo nhỏ xíu cứ lượn quanh gốc cây, không biết bay đi đâu.", "Cây nói tiếng đó rơi ở đây lúc trời vừa tối, có ai chạy ngang từ trên kia xuống. Thân hỏi: sao tớ không hỏi nó đi đâu?"] },
      { quai: "tiengvong", mo: { sen: 9 }, so: { mau: 1, dmg: 1 },
        truoc: ["Từ sau gốc cây bước ra một con khỉ bằng tiếng vọng. Nó hô có mặt, đúng cái giọng Thân đã nhái đêm đó.", "Thân nói gì nó nói lại y vậy, đánh gì nó đánh lại y vậy. Thân chưa có câu nào mà nó không thuộc."],
        sau: ["Thân nói một câu chưa nói bao giờ. Tớ xin lỗi. Tớ chỉ định giúp thôi. Giọng nó khàn, hơi run, nghe lạ hoắc.", "Tiếng vọng mở miệng, không nhái được. Nó cười rồi chui vào cổ họng Thân. Khu rừng lần đầu im lặng một lúc."] }],
    mo: {
      ganhhat: { moc: [0, 4.6, 8.8, 12.8, 17], loi: [[.5, 4.2, "Khu rừng này nhái lại mọi tiếng động."], [5, 8.4, "Tại tớ điểm danh giùm.", 1], [9.2, 12.4, "Có ai dựng sân khấu giữa rừng."], [13.2, 16.5, "Vai này chưa có người đóng.", 1]] },
      moctinh: { moc: [0, 4.6, 8.8, 12.8, 17], loi: [[.5, 4.2, "Giữa rừng có một cái cây biết đợi giao thừa."], [5, 8.4, "Trong này đông vui ghê.", 1], [9.2, 12.2, "Lễ đâu?", 1], [13.2, 16.5, "Không có lễ thì để giọng lại đây.", 1]] },
      tiengvong: { moc: [0, 4.6, 8.8, 12.8, 17], loi: [[.5, 4, "Ai đó?", 1], [5, 8.2, "Ai đó?", 1], [9.2, 12.4, "Có mặt!", 1], [13.2, 16.5, "Đúng cái giọng Thân đã nhái đêm đó."]] },
    },
    hau: {
      ganhhat: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Gánh hát gỡ mặt nạ ra lau mồ hôi."], [5, 8.6, "Còn giọng thật của cậu đâu?", 1], [9.8, 13.3, "Thân há miệng, không ra tiếng nào."]] },
      moctinh: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Giọng nào cũng bay về nhà."], [5.2, 8.8, "Tiếng này rơi ở đây lúc trời vừa tối.", 1], [9.6, 13.3, "Sao tớ không hỏi nó đi đâu?", 1]] },
    },
    phim: { tiengvong: { moc: [0, 4.6, 9.4, 14.8, 20, 25.2, 30], loi: [
      [.5, 4.2, "Thân nói gì nó cũng nói lại y vậy."], [5, 6.8, "Tớ xin lỗi.", 1], [7, 9.2, "Tớ chỉ định giúp thôi.", 1], [10, 14.2, "Tiếng vọng mở miệng, không nhái được câu đó."],
      [15.4, 19.4, "Có mặt. Là tớ đây.", 1], [20.5, 24.8, "Cánh sen thứ chín nở. Còn bốn cánh nữa."], [25.8, 29.4, "Có ai đi ngang, cả khu rừng nín thinh."]] } },
    ketq: { ganhhat: "Hạ màn", moctinh: "Giọng ai về nhà nấy", tiengvong: "Một câu của chính mình" },
    thanhtich: [{ id: "than", ten: "Có mặt", ta: "Đi hết chương Thân trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "tiengvong" }],
    hinh: [["d", -17, 0, 7, "#b5713a"], ["d", 17, 0, 7, "#b5713a"], ["d", -17, 0, 4, "#f3c79a"], ["d", 17, 0, 4, "#f3c79a"], ["d", 0, -2, 17, "#b5713a"], ["d", -5.5, -4, 7, "#f7d3a8"], ["d", 5.5, -4, 7, "#f7d3a8"], ["d", 0, 6, 9, "#f7d3a8"], ["d", -5.5, -4, 2.6, "#2a1a14"], ["d", 5.5, -4, 2.6, "#2a1a14"], ["p", [[-5, 8], [5, 8], [0, 13]], "#8a2f2a"], ["p", [[-3, -18], [3, -18], [0, -26]], "#b5713a"]],
    su: { "hoc.quat": { tieng: [["hien", .6, 1.3]], nhac: "Nhại được: vung cả vòng (J)" }, "hoc.dam": { tieng: [["hien", .6, 1.2]], nhac: "Nhại được: nhảy bổ (J)" }, "hoc.dan": { tieng: [["hien", .6, 1.4]], nhac: "Nhại được: ném xoè ba (K)" }, "hoc.mua": { tieng: [["hien", .6, 1.5]], nhac: "Nhại được: gọi rễ (K)" }, "hoc.song": { tieng: [["hien", .6, 1.1]], nhac: "Nhại được: dậm vang (K)" }, "hoc.bien": { tieng: [["hien", .6, 1.6]], nhac: "Nhại được: thoắt biến (L)" }, "hoc.luot": { tieng: [["hien", .6, 1.7]], nhac: "Nhại được: lao vút (L)" }, "hoc.nhay": { tieng: [["hien", .6, 1.8]] },
      vungk: { tieng: [["vuotlon", .6, 1.1]] }, damk: { tieng: [["damda", .8, 1.1]] }, songk: { tieng: [["songda", .6, 1.4]] }, roik: { tieng: [["trungnang", .3, 1.6]] }, het: { tieng: [["gam", 1, 1.5]], giai: "TIẾNG CỦA TỚ!" },
      "bao.hatdoi": { tieng: [["canhbao", .5, 1.1]], nhac: "Hát đối: bấm nút cùng màu mặt nạ!" }, "vaidien.J": { tieng: [["dap", .7, 1]], bao: "VAI TƯỚNG: J" }, "vaidien.K": { tieng: [["dap", .7, 1.25]], bao: "VAI ĐÀO: K" }, "vaidien.L": { tieng: [["dap", .7, 1.5]], bao: "VAI HỀ: L" }, dapdung: { tieng: [["hoanhao", .5, 1.3]] }, hathay: { tieng: [["hoanhao", 1, 1]], giai: "HÁT HAY!" }, hatsai: { bao: "LẠC GIỌNG!", xau: true },
      "bao.tieng": { tieng: [["canhbao", .5, .8]], nhac: "Chạm đủ ba giọng cho bay đi!" }, thagiong: { tieng: [["hoanhao", .5, 1.4]] }, hetgiong: { tieng: [["choang", .9, 1], ["keu", .5, 1.3]], giai: "THẢ HẾT GIỌNG!" }, hitgiong: { bao: "CÂY HÍT LẠI RỒI!", xau: true },
      "bao.theo": { tieng: [["laotoi", .4, 1.4]], nhac: "Đánh xen kẽ J và K, đừng lặp lại!" }, "khacnut.J": { tieng: [["hoanhao", .4, 1.3]] }, "khacnut.K": { tieng: [["hoanhao", .4, 1.5]] }, lap: { tieng: [["vuotlon", .8, .8]], bao: "NÓ THUỘC RỒI!", xau: true }, thuoc: { nhac: "Nó thuộc nút đó rồi, đổi nút đi" }, hetnhai: { tieng: [["choang", 1, 1.2]], giai: "HẾT ĐƯỜNG NHẠI!" } },
    nhac: { ganhhat: "quan", moctinh: "roi", tiengvong: "anh" },
    en: {
      "Thân": "Than", "Khỉ": "Monkey", "Thân kiệt sức": "Than is worn out", "Gần": "Near", "Xa": "Far", "đánh": "hit",
      "Chạm chỗ trống rồi kéo để chạy. J nhại đòn gần, K nhại đòn xa (giữ để nhại trọn bộ), L nhại cách né, ⤒ nhảy.": "Touch an empty spot and drag to run. J copies near moves, K copies far moves (hold for the full act), L copies dodges, ⤒ jumps.", "Tay cầm: cần trái chạy, A nhảy, X nhại gần, Y nhại xa, B nhại né, RT tuyệt chiêu.": "Gamepad: left stick runs, A jumps, X copies near, Y copies far, B copies dodge, RT ultimate.",
      "Khỉ không có chiêu riêng. Đối thủ vừa ra đòn gì thì khỉ nhại được đòn đó.": "The monkey has no moves of its own. Whatever the boss just used, the monkey can copy.", "nhại đòn xa, giữ để nhại trọn bộ": "copy a far move, hold for the full act",
      "NHẠI TRỌN BỘ!": "THE FULL ACT!", "NHẠI TRẢ!": "COPY COUNTER!", "NÉ CHUẨN! ĐÁNH NGAY!": "PERFECT DODGE! HIT NOW!", "NHẠI ĐÚNG LÚC!": "RIGHT ON CUE!", "NHẠI CẢ RỪNG": "THE FOREST JOINS IN", "NGHÌN TIẾNG VỌNG": "A THOUSAND ECHOES",
      "Chạm J ba lần, cú thứ ba là đòn vừa nhại": "Tap J three times. The third hit is the move you copied", "Bấm J ba lần, cú thứ ba là đòn vừa nhại": "Press J three times. The third hit is the move you copied", "Giữ K rồi thả để nhại trọn bộ": "Hold K, then let go for the full act",
      "Né rồi chạm J ngay để lướt tới tát": "Dodge, then tap J to slide in with a slap", "Né rồi bấm J ngay để lướt tới tát": "Dodge, then press J to slide in with a slap", "Nhảy, tát ba cái rồi chạm J lần nữa để bổ xuống": "Jump, slap three times, then tap J again to dive", "Nhảy, tát ba cái rồi bấm J lần nữa để bổ xuống": "Jump, slap three times, then press J again to dive",
      "Tát rồi nhại": "Slap and copy", "Hai cái tát, cú thứ ba là đòn gần đối thủ vừa dùng.": "Two slaps, then the near move the boss just used.", "Nhại trọn bộ": "The full act", "Giữ rồi thả, ba tiếng vọng to bay ra. Tốn một phần thanh sen.": "Hold and let go to send out three big echoes. Costs some lotus.", "Lướt tới tát": "Sliding slap", "Né rồi đánh khi còn đang lướt. Áp sát rất nhanh.": "Hit while still sliding from a dodge. Closes in fast.",
      "Nhảy, tát ba cái trên không, đánh lần nữa để bổ xuống.": "Jump, slap three times in the air, then once more to dive.", "Nhại trả": "Copy counter", "Né chuẩn rồi đánh ngay. Cú đau nhất của khỉ.": "Hit right after a perfect dodge. The monkey's hardest hit.", "Nhại đúng lúc": "Right on cue", "Tát đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Slap just as a melee hit lands. No damage taken, and the boss staggers sooner.",
      "Đầy một vạch nộ là cả rừng nhại theo. Để dành hai vạch thì vang hơn nhiều.": "One full rage bar and the forest joins in. Save two and it rings much louder.",
      "Khỉ không có chiêu nào của mình. Đối thủ vừa dùng gì thì nó nhại được nấy, hết trận là quên.": "The monkey has no moves of its own. It copies whatever the boss just used, and forgets it all after the fight.", "Cả rừng nhại theo một cú đánh. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.": "The whole forest copies a single blow. Fill one rage bar, then press the ultimate button.", "Đủ hai vạch nộ thì nghìn tiếng vọng dội về cùng lúc.": "With two full bars, a thousand echoes come back at once.",
      "Nhại được: vung cả vòng (J)": "Copied: full swing (J)", "Nhại được: nhảy bổ (J)": "Copied: leaping slam (J)", "Nhại được: ném xoè ba (K)": "Copied: triple throw (K)", "Nhại được: gọi rễ (K)": "Copied: root call (K)", "Nhại được: dậm vang (K)": "Copied: ringing stomp (K)", "Nhại được: thoắt biến (L)": "Copied: vanish (L)", "Nhại được: lao vút (L)": "Copied: long dash (L)",
      "TIẾNG CỦA TỚ!": "MY OWN VOICE!", "Hát đối: bấm nút cùng màu mặt nạ!": "Song duel: press the button that matches the mask!", "VAI TƯỚNG: J": "THE GENERAL: J", "VAI ĐÀO: K": "THE LADY: K", "VAI HỀ: L": "THE CLOWN: L", "HÁT HAY!": "WELL SUNG!", "LẠC GIỌNG!": "OFF KEY!", "Chạm đủ ba giọng cho bay đi!": "Touch all three voices to free them!", "THẢ HẾT GIỌNG!": "VOICES FREED!", "CÂY HÍT LẠI RỒI!": "IT BREATHED THEM BACK IN!",
      "Đánh xen kẽ J và K, đừng lặp lại!": "Switch between J and K, never repeat!", "NÓ THUỘC RỒI!": "IT KNOWS THAT ONE!", "Nó thuộc nút đó rồi, đổi nút đi": "It has learned that button, try another", "HẾT ĐƯỜNG NHẠI!": "NOTHING LEFT TO COPY!",
      "Gánh Hát Mặt Nạ": "The Masked Troupe", "Diễn cho khu rừng coi": "Playing to the forest", "Mỗi mặt nạ một vai, mỗi vai một kiểu đánh. Lúc hát đối, mặt nạ màu nào thì bấm nút màu đó, đáp đủ ba câu.": "Each mask is a role, and each role fights its own way. In a song duel, press the button that matches the mask. Answer three lines.",
      "Mộc Tinh": "The Old Tree", "Cây già đòi lễ đêm ba mươi": "It wants its New Year's Eve offering", "Cây giữ giọng người trong thân. Lúc nó thả giọng ra khoe thì chạy tới chạm đủ ba giọng cho bay đi.": "It keeps people's voices in its trunk. When it lets them out to show off, run and touch all three to set them free.",
      "Tiếng Vọng": "The Echo", "Giọng nhái không chịu về": "A borrowed voice that won't go home", "Đánh ở đâu thì đòn vọng lại chỗ đó, đánh xong nhớ bước đi. Lúc nó nhại theo, đừng dùng lại nút vừa bấm.": "Your hits echo back where you threw them, so keep moving. While it copies you, never press the same button twice.",
      "Múa giáo": "Spear dance", "Quạt xoè": "Thrown fans", "Trống chiến": "War drum", "Thoắt biến": "Vanish", "Hát đối": "Song duel", "Quật cành": "Branch sweep", "Lá sắc": "Sharp leaves", "Rễ đâm lên": "Rising roots", "Nhổ gốc dậm": "Uprooted stomp", "Khoe giọng": "Showing off voices", "Lao vút": "Long dash", "Vung tay": "Arm swing", "Vụt tắt": "Fade out", "Hét dội": "Ringing shout", "Nhại theo": "Copycat",
      "Rừng này nhái lại mọi tiếng động. Thân ở đây lâu quá, giờ mở miệng ra là giọng của người khác.": "This forest copies every sound. Than has lived here so long that only other people's voices come out of its mouth.",
      "Sổ Trời ghi: phá buổi điểm danh. Thân nói bằng giọng ông Nam Tào: tại tớ điểm danh giùm. Trong rừng nổi trống.": "Heaven's Ledger says: disrupted the roll call. In an old clerk's voice, Than says: I answered for someone. Drums start up in the trees.",
      "Gánh hát gỡ mặt nạ ra lau mồ hôi. Họ khen Thân nhái giỏi, rồi xin nghe thử giọng thật. Thân há miệng, không ra tiếng nào.": "The troupe takes off its masks to wipe the sweat. They praise Than's mimicry and ask for its real voice. Than opens its mouth. Nothing.",
      "Cô đào kể tối đó cô ngồi ngoài cổng trời, nghe trong kia điểm danh. Có một tiếng có mặt nghe hơi sai.": "The leading lady says she sat outside Heaven's gate that evening and heard the roll call. One of the voices sounded a little off.",
      "Cây già giữa rừng đòi lễ đêm ba mươi. Không ai cúng nữa, nó giữ giọng người ta trong thân cho đỡ vắng.": "The old tree wants its New Year's Eve offering. No one brings one now, so it keeps people's voices in its trunk for company.",
      "Thân áp tai vào vỏ cây. Trong đó có tiếng ru, tiếng rao, tiếng cười. Có cả một giọng nó từng nhái.": "Than puts an ear to the bark. Inside are lullabies, street cries and laughter. There is also a voice it once copied.",
      "Giọng nào cũng bay về nhà. Còn một tiếng meo nhỏ xíu cứ lượn quanh gốc cây, không biết bay đi đâu.": "Every voice flies home. One tiny meow keeps circling the roots, not knowing where to go.",
      "Cây nói tiếng đó rơi ở đây lúc trời vừa tối, có ai chạy ngang từ trên kia xuống. Thân hỏi: sao tớ không hỏi nó đi đâu?": "The tree says it fell here just after dark, when someone ran past on the way down from above. Than says: why didn't I ask where it was going?",
      "Từ sau gốc cây bước ra một con khỉ bằng tiếng vọng. Nó hô có mặt, đúng cái giọng Thân đã nhái đêm đó.": "A monkey made of echoes steps out from behind the tree. Here, it calls, in the very voice Than copied that night.",
      "Thân nói gì nó nói lại y vậy, đánh gì nó đánh lại y vậy. Thân chưa có câu nào mà nó không thuộc.": "Whatever Than says, it says back. Whatever Than does, it does too. It knows every line Than has.",
      "Thân nói một câu chưa nói bao giờ. Tớ xin lỗi. Tớ chỉ định giúp thôi. Giọng nó khàn, hơi run, nghe lạ hoắc.": "Than says something it has never said before. I'm sorry. I only meant to help. The voice is hoarse, a bit shaky, and quite new.",
      "Tiếng vọng mở miệng, không nhái được. Nó cười rồi chui vào cổ họng Thân. Khu rừng lần đầu im lặng một lúc.": "The echo opens its mouth and can't copy it. It smiles and slips back into Than's throat. For the first time, the forest is quiet a while.",
      "Khu rừng này nhái lại mọi tiếng động.": "This forest copies every sound.", "Tại tớ điểm danh giùm.": "I'm the one who answered the roll call.", "Có ai dựng sân khấu giữa rừng.": "Someone has put up a stage in the woods.", "Vai này chưa có người đóng.": "This part still needs an actor.",
      "Giữa rừng có một cái cây biết đợi giao thừa.": "In the forest stands a tree that waits for New Year's Eve.", "Trong này đông vui ghê.": "It sounds crowded in there.", "Lễ đâu?": "Where's my offering?", "Không có lễ thì để giọng lại đây.": "No offering? Then leave your voice.", "Ai đó?": "Who's there?", "Có mặt!": "Here!", "Đúng cái giọng Thân đã nhái đêm đó.": "The very voice Than copied that night.",
      "Gánh hát gỡ mặt nạ ra lau mồ hôi.": "The troupe takes off its masks to wipe the sweat.", "Còn giọng thật của cậu đâu?": "And where's your own voice?", "Thân há miệng, không ra tiếng nào.": "Than opens its mouth. Nothing comes out.", "Giọng nào cũng bay về nhà.": "Every voice flies home.", "Tiếng này rơi ở đây lúc trời vừa tối.": "This one fell here just after dark.", "Sao tớ không hỏi nó đi đâu?": "Why didn't I ask where it was going?",
      "Thân nói gì nó cũng nói lại y vậy.": "Whatever Than says, it says right back.", "Tớ xin lỗi.": "I'm sorry.", "Tớ chỉ định giúp thôi.": "I only meant to help.", "Tiếng vọng mở miệng, không nhái được câu đó.": "The echo opens its mouth. It can't copy that one.", "Có mặt. Là tớ đây.": "Here. It's me.", "Cánh sen thứ chín nở. Còn bốn cánh nữa.": "The ninth lotus petal opens. Four more to go.", "Có ai đi ngang, cả khu rừng nín thinh.": "Someone passes by, and the whole forest holds its breath.",
      "Hạ màn": "Curtain", "Giọng ai về nhà nấy": "Every voice goes home", "Một câu của chính mình": "A line of its own", "Có mặt": "Present", "Đi hết chương Thân trong Hành trình": "Finish Than's chapter in Journey" },
  });
})(typeof self !== "undefined" ? self : this);
