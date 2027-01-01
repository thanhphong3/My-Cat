/* Chương 10, Dậu: "Khoan gáy". Gà bán đồng hồ hỏng ở phố đèn lồng, tưởng tại mình nín nên trời không sáng.
   Vai: đánh theo nhịp phố, bấm đúng nhịp thì đau gấp đôi. Lời nguyền: bấm tuyệt chiêu thì gà vươn cổ ra mà không có tiếng nào. Hết chương thì gáy được.
   Nhịp: m.nhipT chạy từ 0 tới A.nhipP rồi quay lại; m.dungJ là nhát vừa bấm có đúng nhịp không; m.khop đếm số nhát đúng nhịp liền nhau. */
(function (root) {
  const G = typeof module !== "undefined" ? require("../giap.js") : root.HGiap, hyp = Math.hypot, { H } = G;
  const lech = (A, m) => Math.min(m.nhipT || 0, (A.nhipP || .62) - (m.nhipT || 0)), rong = A => ({ de: .17, kho: .115 })[A.levelId] || .14;
  G.them({
    id: "dau", vai: "ga", ten: "Dậu", mau: "#ff8f5c",
    V: { ten: "Gà", con: "Dậu", v: 9.8, nhay: [11.6, 11.2], ne: { v: 0, d: .46, iv: .38, cho: .40 }, gam: 0,
      cao: [{ d: .24, h: .09, dmg: 13, the: 2.2 }, { d: .24, h: .09, dmg: 13, the: 2.2 }, { d: .34, h: .12, dmg: 22, the: 5, nang: true }, { d: .42, h: .13, dmg: 60, the: 14, nang: true }, { d: .36, h: .11, dmg: 28, the: 7, nang: true }],
      dau(A, m) { m.nhipT = 0; m.nhipN = 0; m.khop = 0; m.dungJ = false; m.bufCu = null; m.cdGay = 0; m.ninT = 0; m.dungT = 0; A.nhipP = .62; },
      truoc(A, m, inp, dt) {
        A.nhipP = A.D && A.D.nhipP ? A.D.nhipP(A) : .62; m.cdGay -= dt; m.ninT -= dt; m.dungT -= dt; m.nhipT += dt; if (m.nhipT >= A.nhipP) { m.nhipT -= A.nhipP; m.nhipN++; A.emit("vaichieu", "nhip"); } return inp;
      },
      phim(A, m, k, free) {
        if (A.buf && A.buf !== m.bufCu) { m.bufCu = A.buf; const d = lech(A, m) < rong(A); if (k !== "N") { m.dungJ = d; m.khop = d ? m.khop + 1 : 0; } if (d) m.dungT = .3; }
        if (k === "L") { if (m.cdNe > 0 || !(free || m.st === "cao")) return false; H.ne(A, "xoe", this.ne.d, m.dungJ ? .48 : this.ne.iv, this.ne.cho); m.vx *= .25; m.vy *= .25; return true; }
        if (k === "K" && free && m.cdBan <= 0) { H.theNem(A, false); for (const s of [-1, 0, 1]) H.nem(A, { kieu: "long", dmg: m.dungJ ? 8 : 4, the: .6, lech: s * .15, v: 27 }); return true; }
        if (k === "K2" && free && m.cdBan <= 0) { const n = Math.max(1, Math.min(3, Math.round((m.giuCu || 0) / A.nhipP))), q = 3 + 2 * n; H.theNem(A, true); for (let i = 0; i < q; i++) H.nem(A, { kieu: "long", big: i === (q - 1) / 2, dmg: m.dungJ ? 14 : 9, the: 1.7, lech: (i - (q - 1) / 2) * .13, v: 29 }); return true; }
        return false;
      },
      st: { /** xoè cánh đỡ: đứng yên, gió không đẩy được */ xoe(A, m, dt) { m.ghi = .1; const f = Math.exp(-dt * 12); m.vx *= f; m.vy *= f; m.x += m.vx * dt; m.y += m.vy * dt; if (m.z > 0) { m.vz = Math.max(-3, m.vz - 20 * dt); m.z = Math.max(0, m.z + m.vz * dt); if (m.z <= 0) { m.vz = 0; m.nhay = 0; } } if (m.t >= m.d) H.xong(A); } },
      /** gà rơi thì đập cánh, xuống chậm */
      sau(A, m) { if (m.st === "di" && m.z > .3 && m.vz < -4.4) m.vz = -4.4; },
      chiu(A, dmg) { const m = A.m; if (m.st !== "xoe" || m.iv > 0) return dmg; m.hp = Math.max(A.tap ? 1 : 0, m.hp - Math.max(1, Math.round(dmg * A.L.dmg * A.dau * .4))); if (m.hp <= 0) { m.hp = 1; return dmg; } A.dem.do = (A.dem.do || 0) + 1; m.iv = .35; A.stop = .05; A.emit("vaichieu", "do"); return false; },
      danh(A) { const m = A.m; if (!m.dungJ) return .8; A.emit("vaichieu", "dung"); m.sen = Math.min(100, m.sen + 2); if (m.khop > 0 && m.khop % 4 === 0 && A.D && A.D.khop) A.D.khop(A); return 1.9; },
      /** đang chờ đúng một tiếng gáy (Đồng Hồ Câm) thì nút tuyệt chiêu là gáy, còn lại là tuyệt chiêu như mọi con */
      u(A, m) { if (A.giai) return false; return !!(A.D && A.D.gay && A.D.gay(A)); },
      chu: { "Mặc Liên": "Dậu", "Mặc Liên kiệt sức": "Dậu kiệt sức", "Cào": "Mổ", "Ném sen": "Phóng lông", "Né": "Xoè cánh", "cào": "mổ", "né": "xoè cánh",
        "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J mổ, K phóng lông (giữ ba nhịp rồi thả), L xoè cánh đỡ, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X mổ, Y phóng lông, B xoè cánh, RT tuyệt chiêu.",
        "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Gà đánh theo nhịp phố. Bấm đúng lúc vòng sáng dưới chân khép lại thì đau gấp đôi.", "ném sen, giữ để tung chưởng": "phóng lông, giữ ba nhịp rồi thả",
        "CHƯỞNG SEN!": "MƯA LÔNG!", "TRẢM NGUYỆT!": "MỔ TRÚNG HUYỆT!", "NÉ CHUẨN! CÀO NGAY!": "ĐỠ GỌN! MỔ NGAY!", "NÉ CHUẨN!": "ĐỠ GỌN!", "PHẢN ĐÒN!": "MỔ TRẢ!", "LIÊN HOA PHÁO": "GỌI RẠNG ĐÔNG", "VẠN LIÊN TINH TRẢM": "NGÀN TIA NẮNG",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J theo vòng sáng để mổ đúng nhịp", "Bấm J ba lần để cào thành chuỗi": "Bấm J theo vòng sáng để mổ đúng nhịp", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để xoè cánh đỡ", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để xoè cánh đỡ",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K ba nhịp rồi thả để phóng cả chùm lông", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Xoè cánh xong chạm J ngay để bay tới mổ", "Né rồi bấm J ngay để lướt cào": "Xoè cánh xong bấm J ngay để bay tới mổ",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, mổ ba cái rồi chạm J lần nữa để bổ xuống", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, mổ ba cái rồi bấm J lần nữa để bổ xuống",
        "Cào liên hoàn": "Mổ theo nhịp", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Vòng sáng khép lại là đúng nhịp. Đúng nhịp thì đau gấp đôi.", "Tung chưởng": "Phóng chùm lông", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ càng nhiều nhịp càng nhiều lông, nhiều nhất là ba nhịp. Tốn một phần thanh sen.",
        "Lướt cào": "Bay tới mổ", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Xoè cánh xong mổ ngay thì gà bay vọt tới.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, mổ ba cái trên không, mổ lần nữa để bổ xuống.", "Trảm nguyệt": "Mổ trúng huyệt", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Đỡ được đòn rồi mổ ngay. Cú mổ đau nhất của gà.",
        "Phản đòn|chiêu": "Mổ trả", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Mổ đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Xoè cánh đỡ", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Xoè cánh đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ thì gà vươn cổ. Gáy ra tiếng hay không là chuyện khác." } },
    nguyen: "Bấm tuyệt chiêu thì Dậu vươn cổ, hít một hơi, rồi ngậm lại. Chưa có tiếng nào ra cả.", tamCo: ["Đầy một vạch nộ là Dậu có hơi để gáy. Cứ bấm thử, có khi lần này ra tiếng.", "Đủ hai vạch nộ thì hơi dài gấp đôi. Cổ họng nó vẫn nghẹn."],
    quai: {
      denkeo: { ten: "Đèn Kéo Quân", phu: "Bóng chạy trên giấy", ta: "Đèn quay mỗi lúc một nhanh, nhịp phố nhanh theo. Mổ đúng nhịp bốn cái liền thì trục đèn kẹt lại.", mau: "#ffb347", chuan: [115, 2.4], don: [["bong", "Bóng chạy"], ["lan", "Lăn đèn", 1], ["tua", "Quất tua", 1], ["lua", "Tàn lửa"], ["tat", "Tắt đèn"]] },
      ngutinh: { ten: "Ngư Tinh", phu: "Cá hoá gà trắng", ta: "Mỗi tiếng gáy giả làm lệch nhịp và tắt một dãy đèn. Nó vừa ngửa cổ thì mổ đúng nhịp vào, tiếng gáy tắt luôn.", mau: "#9fe3ff", gam: ["gam2", 1.4], chuan: [115, 2.4], don: [["gay", "Gáy giả"], ["phong", "Phóng tới", 1], ["duoi", "Quẫy đuôi", 1], ["vay", "Vảy bạc"], ["dap", "Nhảy đập", 1], ["an", "Lẩn vào tối", 1]] },
      dongho: { ten: "Đồng Hồ Câm", phu: "Mọi cái đồng hồ hỏng", ta: "Trận này không có tiếng động nào, nhịp phải tự đếm trong đầu. Kim chỉ tới giờ Mão thì bấm tuyệt chiêu.", mau: "#e0c07a", chuan: [100, 2.2], don: [["kim", "Chém kim", 1], ["banh", "Bánh răng"], ["lac", "Quả lắc"], ["dam", "Nện xuống", 1], ["roi", "Mưa đồng hồ"], ["diem", "Điểm giờ"]] },
    },
    boss(K, M, H) {
      const { met, ke, nghi, dir, giu, clamp, turn } = K;
      return {
        denkeo: { hp: 4200, than: 1.6, r: 1.6, day: 1.9, R: 7.5, co: 1, vaoKieu: "roi", nhipP: A => [.70, .60, .51][A.b.pha - 1],
          /** bốn nhát đúng nhịp liền nhau: trục đèn kẹt, đèn đứng khựng */
          khop(A) { const b = A.b; if ((b.khopT ?? -9) > A.t - 10 || b.st === "choang" || b.st === "vao") return; b.khopT = A.t; A.dem.khop = (A.dem.khop || 0) + 1; ke(A, "khop"); for (const h of A.h) if (h.by) h.L = 0; A.set("loang", 2.6); },
          moi(A, dt) { const b = A.b; b.quayV = (b.quayV || 0) + ((b.st === "loang" || b.st === "choang" ? 0 : 1.6 + 1.5 * b.pha) - (b.quayV || 0)) * Math.min(1, 3 * dt); b.quayA = (b.quayA || 0) + b.quayV * dt; },
          chon: (A, D, p) => [["bong", 3], ["lan", D > 6 ? 3 : 1.4], ["tua", D < 7 ? 3 : .8], ["lua", 2], ["tat", p > 1 ? 1.8 : .7]],
          don: { nghi: M.rinh({ giu: 5.4, v: 7.2, ngang: 2.4 }), bong: M.net({ kieu: "toa", T: .7, n: p => p, nhip: .85, Tb: 1.05, w: .7, dmg: 12, src: "bong", met: .9 }), lan: M.lao({ T: .9, v: 24, w: 1.7, dmg: 16, met: 1.2, tuong: 2 }), tua: M.quat({ T: .85, T2: .6, r: 5.8, go: 3.14, dmg: 14, n: p => p, met: 1.1 }), lua: M.dan({ kieu: "tanlua", dot: p => 1 + p, q: p => 7 + 2 * p, tron: true, v: 8.4, L: 3, dmg: 9, nhip: .7, met: .6 }), tat: M.kin({ T: 2.4, r: 3.4, n: p => p, dmg: 19, met: 1.8 }) } },
        ngutinh: { hp: 4300, than: 1.5, r: 1.7, day: 2.1, R: 8, co: 1, nhipP: () => .60, khoi(A) { A.tatDen = 0; },
          khop(A) { if (A.tatDen > 0) { A.tatDen--; ke(A, "sangden"); } },
          /** đang ngửa cổ lấy hơi mà bị mổ đúng nhịp thì nghẹn */
          trung(A, dmg) { const b = A.b; if (b.st === "gay" && !b.fired && b.k > .12 && A.m.dungJ) { A.dem.nghen = (A.dem.nghen || 0) + 1; A.tatDen = Math.max(0, A.tatDen - 1); ke(A, "nghen"); A.set("loang", 2.7); return dmg * 1.4; } return dmg; },
          chon: (A, D, p) => [["gay", 2.8], ["phong", D > 6 ? 3 : 1.5], ["duoi", D < 7 ? 3 : .8], ["vay", 1.8], ["dap", 1.6], ["an", A.tatDen > 1 || p > 1 ? 2.4 : .5]],
          don: { nghi: M.rinh({ giu: 5.4, v: 7.8, nhay: .7, nhip: .5, ngang: 2.2 }),
            gay(A, dt, c) { const b = A.b, m = A.m, T = (b.n ? .85 : 1.15) * c.N; b.ha = b.a = turn(b.a, c.to, 3 * dt); b.k = clamp(c.u / T); if (!b.mo) { b.mo = true; b.fired = false; ke(A, "bao", { don: "gay", loai: "gay" }); } if (c.u >= T && !b.fired) { b.fired = true; A.tatDen = Math.min(3, (A.tatDen || 0) + 1); A.wave(b.x, b.y, 12, 17); m.nhipT = (m.nhipT + A.nhipP / 2) % A.nhipP; m.khop = 0; ke(A, "ra", { don: "gay", loai: "gay" }); ke(A, "tatden", { x: 0, y: 0 }); } if (c.u > T + .8) { if (++b.n < b.pha) { b.t = 0; b.mo = false; } else met(A, .9); } },
            phong: M.lao({ T: .85, v: 26, w: 1.5, dmg: 16, met: 1.1, tuong: 2 }), duoi: M.quat({ T: .8, T2: .5, r: 6.2, go: 1.3, dmg: 14, n: p => p, met: 1 }), vay: M.dan({ kieu: "vaybac", dot: p => 1 + p, q: p => 4 + p, goc: .22, v: 12, dmg: 9, nhip: .45 }), dap: M.dam({ r: 3.2, dmg: 16, n: p => p }), an: M.an({ n: p => p, dmg: 14 }) } },
        dongho: { hp: 4400, than: 1.9, r: 1.9, day: 2.4, R: 9, co: 2, vaoKieu: "roi", nhipP: () => .64,
          /** còn chút máu cuối thì nhất định phải nghe tiếng gáy mới đổ; hụt bốn lượt thì thôi, nó tự hết cót */
          trung(A, dmg) { const b = A.b, F = b.max * .09; if ((b.hut || 0) >= 4 || A.giai || A.tap) return dmg; if (b.hp - dmg * 1.1 < F) { b.canGay = true; return Math.max(0, (b.hp - F) / 1.1); } return dmg; },
          gay(A) { const b = A.b, m = A.m; if (b.st !== "diem" || !b.cua) return false; A.dem.gay = (A.dem.gay || 0) + 1; m.ninT = 1.2; m.cdGay = 2; m.iv = Math.max(m.iv, 1); ke(A, "gaythat"); for (const h of A.h) h.L = 0; const cuoi = b.hp < b.max * .22; b.hut = 9; A.hurtBoss(cuoi ? b.max * .3 : 520, 30, b.x, b.y, 2, { nang: true, chi: true, k: "phandon", loai: "phandon", sen: 20 }); b.hut = 0; if (A.mode === "danh" && b.st !== "choang" && b.st !== "gam") A.set("loang", 3.2); return true; },
          chon: (A, D, p) => A.b.canGay ? [["diem", 1]] : [["kim", D < 8 ? 3 : 1.2], ["banh", 2], ["lac", 2], ["dam", D > 6 ? 2.4 : 1.4], ["roi", 1.6], ["diem", 2.6]],
          don: { nghi: M.rinh({ giu: 5.6, v: 6.4, quay: 3 }), kim: M.quat({ T: .95, T2: .64, r: 6.8, go: 1.15, dmg: 17, n: p => p, met: 1.2 }), banh: M.dan({ kieu: "rang", dot: p => 1 + p, q: p => 3 + p, goc: .3, v: 11, dmg: 10, nhip: .64, met: .6 }), lac: M.net({ kieu: "hang", T: .7, n: p => 4 + 2 * p, nhip: .32, w: .85, Tb: 1.05, dmg: 13, src: "lac", met: .8 }), dam: M.dam({ T0: .5, T: .9, r: 3.6, h: 4.8, dmg: 18, n: p => p, met: 1.3 }), roi: M.mua({ n: p => 4 + 3 * p, r: 1.9, dmg: 12, src: "dongho", met: .6 }),
            /** mặt đồng hồ mở ra, kim đi qua mười hai canh giờ. b.gio: canh thứ mấy, b.cua: đang là giờ Mão */
            diem(A, dt, c) { const b = A.b, T = .9, G_ = .52 * (A.levelId === "de" ? 1.2 : A.levelId === "kho" ? .88 : 1), g = (c.u - T) / G_; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 4 * dt); b.x -= b.x * 1.6 * dt; b.y -= b.y * 1.6 * dt; if (!b.mo) { b.mo = true; b.gio = -1; b.cua = false; A.m.no = Math.max(A.m.no, 100); A.m.cdGay = 0; ke(A, "bao", { don: "diem", loai: "diem" }); } if (g < 0) return; b.fired = true; b.kim = g; const i = Math.floor(g); if (i !== b.gio && i < 12) { b.gio = i; b.cua = i === 3; ke(A, i === 3 ? "giomao" : "tich", { gio: i }); if (i === 3) A.slow = Math.max(A.slow, .5); if (i % 3 === 0 && i !== 3 && i) A.wave(b.x, b.y, 12, 17); } if (g > 12.4) { b.cua = false; b.hut = (b.hut || 0) + 1; met(A, 1.6); } } },
          xoa(A) { A.b.cua = false; A.b.gio = -1; } },
      };
    },
    chuong: [
      { quai: "denkeo", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
        truoc: ["Chạng vạng ở phố đèn lồng, chợ đêm lúc nào cũng sắp mở. Dậu bán đồng hồ hỏng, mỗi cái chỉ một giờ khác nhau.", "Sổ Trời ghi nó ngủ quên không gáy. Nó gật: tại tôi nín. Đầu phố, cái đèn kéo quân quay mỗi lúc một nhanh."],
        sau: ["Đèn kéo quân quay chậm lại. Mấy cái bóng đi thong thả trên giấy, cái nào cũng tới lượt mình.", "Ông thắp đèn bảo Dậu gáy thử một tiếng cho phố vui. Dậu vươn cổ, hít một hơi, rồi xin lỗi ông."] },
      { quai: "ngutinh", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
        truoc: ["Có con gà trắng đứng trên nóc chợ gáy giùm. Nó là Ngư Tinh, con cá từng gáy giả làm các tiên bỏ về.", "Nó gáy hay hơn cả gà thật. Mỗi tiếng gáy lại làm tắt một dãy đèn, và cả phố bước hụt một nhịp."],
        sau: ["Ngư Tinh cởi bộ lông trắng ra, thở phì phò. Nó hỏi Dậu có giọng thật mà sao để không.", "Dậu nói có đứa dặn nó khoan gáy. Khoan tới chừng nào thì đứa kia không nói."] },
      { quai: "dongho", mo: { sen: 10 }, so: { mau: 1, dmg: 1 },
        truoc: ["Mấy cái đồng hồ hỏng trên sạp chồng lên nhau rồi đứng dậy. Không cái nào kêu tích tắc.", "Cả phố im theo nó. Dậu tự đếm nhịp trong đầu. Kim nào rồi cũng có lúc chỉ tới giờ Mão."],
        sau: ["Dậu gáy một tiếng nhỏ xíu. Trời chưa sáng, nhưng ngọn đèn trên chùa giữa hồ lay một cái.", "Rồi nó khóc. Gáy là bà Sen đi mất. Nó giữ câu đó trong cổ họng từ đêm ấy tới giờ."] }],
    mo: {
      denkeo: { moc: [0, 4.6, 8.8, 13, 17], loi: [[.5, 4.2, "Phố đèn lồng lúc chạng vạng. Chợ đêm sắp mở, mãi vẫn sắp mở."], [5, 8.4, "Đồng hồ đây. Cái nào cũng hỏng.", 1], [9.2, 12.6, "Đầu phố, đèn kéo quân quay càng lúc càng nhanh."], [13.4, 16.6, "Từ từ. Đi theo nhịp tôi nè.", 1]] },
      ngutinh: { moc: [0, 4.4, 8.6, 12.8, 17], loi: [[.5, 4, "Trên nóc chợ có con gà trắng, đuôi ướt nhẹp."], [4.9, 8.2, "Ò ó o! Hay không? Hay chưa?", 1], [9.1, 12.4, "Mỗi tiếng gáy, một dãy đèn tắt phụt."], [13.4, 16.6, "Gáy vậy là sai giờ rồi.", 1]] },
      dongho: { moc: [0, 4.6, 8.8, 13, 17.2], loi: [[.5, 4.2, "Trên sạp hàng, mấy cái đồng hồ hỏng nhúc nhích."], [5, 8.4, "Chúng chồng lên nhau, đứng dậy, không một tiếng tích tắc."], [9.2, 12.6, "Phố im phăng phắc. Dậu tự đếm nhịp trong đầu."], [13.6, 16.8, "Một. Hai. Ba.", 1]] },
    },
    hau: {
      denkeo: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Đèn quay chậm lại. Mấy cái bóng thong thả đi qua."], [5, 8.6, "Gáy một tiếng cho phố vui đi, Dậu!", 1], [9.6, 13.4, "Dậu vươn cổ, hít một hơi dài, rồi ngậm miệng lại."]] },
      ngutinh: { moc: [0, 4.6, 9, 14], loi: [[.5, 4.2, "Bộ lông trắng rơi ra. Bên trong là con cá mập ú."], [5, 8.6, "Có giọng thật mà sao để không vậy?", 1], [9.6, 11.6, "Có đứa dặn tôi khoan gáy.", 1], [12, 13.7, "Khoan tới chừng nào?", 1]] },
    },
    phim: { dongho: { moc: [0, 4.8, 9.6, 14.4, 19.2, 24.2], loi: [
      [0.5, 2.8, "Kim chỉ giờ Mão. Cả phố nín thở."],
      [3.2, 4.6, "Ò... o.", 1],
      [5.3, 9, "Tôi đâu có ngủ quên. Tôi nín.", 1],
      [10.2, 13.8, "Gáy là bà Sen đi mất.", 1],
      [14.9, 18.8, "Cánh sen thứ mười nở. Còn ba cánh nữa."],
      [19.7, 21.9, "Trên chùa giữa hồ, ngọn đèn lay một cái."],
      [22.2, 23.8, "Tôi gáy nhỏ thôi mà.", 1]] } },
    ketq: { denkeo: "Phố đi chậm lại", ngutinh: "Tiếng gáy giả tắt rồi", dongho: "Gáy được một tiếng nhỏ" },
    thanhtich: [{ id: "dau", ten: "Một tiếng nhỏ thôi", ta: "Đi hết chương Dậu trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "dongho" }],
    hinh: [["p", [[-8, 8], [-10, 19], [-4, 15], [0, 23], [4, 15], [10, 19], [8, 8]], "#e23a30"], ["p", [[-13, 0], [13, 0], [18, -20], [0, -15], [-18, -20]], "#e08a34"], ["d", 0, 0, 14, "#f6c452"], ["d", -2.6, -11, 3.4, "#e23a30"], ["d", 2.6, -11, 3.4, "#e23a30"], ["p", [[-5.5, 0], [5.5, 0], [0, -9]], "#c96a1e"], ["m", 7, 4, 3.2, "#1c1520", 1]],
    su: {
      "vai.nhip": { tieng: [["dap", .16, 2.1]] }, "dongho.vai.nhip": {}, "vai.dung": { tieng: [["ban", .35, 1.9]] }, "vai.nin": { tieng: [["ne", .5, .5]], bao: "..." }, "vai.do": { tieng: [["trungnang", .6, 1.4]] }, "vai.xoe": { tieng: [["ne", .7, 1.2]] },
      khop: { tieng: [["choang", .9, .9]], giai: "KẸT TRỤC ĐÈN!" }, "bao.tat": { tieng: [["hien", .8, .7]], nhac: "Đứng vào vòng sáng xanh" }, "bao.bong": { tieng: [["quet", .5, 1.3]] },
      "bao.gay": { tieng: [["canhbao", .4, 1.5]], nhac: "Nó sắp gáy! Mổ đúng nhịp!" }, "ra.gay": { tieng: [["hien", 1, 1.7], ["laotoi", .7, 1.6]] }, tatden: { tieng: [["truot", .7, .6]] }, sangden: { tieng: [["hoanhao", .5, 1.2]] }, nghen: { tieng: [["dap", 1, .8]], giai: "NGHẸN RỒI!" },
      "dongho.bao.diem": { nhac: "Kim chỉ giờ Mão thì bấm U" }, tich: {}, giomao: { bao: "GIỜ MÃO!" }, gaythat: { tieng: [["hoanhao", 1, 1.5], ["nosen", .8, 1.3]], giai: "Ò... O!" },
      "dongho.bao.kim": {}, "dongho.bao.banh": {}, "dongho.bao.lac": {}, "dongho.bao.dam": {}, "dongho.bao.roi": {}, "dongho.ra.kim": {}, "dongho.ra.banh": {}, "dongho.ra.lac": {}, "dongho.ra.dam": {}, "dongho.ra.roi": {}, "dongho.buocq": {} },
    nhac: { denkeo: "roi", ngutinh: "ly", dongho: "anh" },
    en: {
      "...": "...", "KẸT TRỤC ĐÈN!": "SPINDLE JAMMED!", "Đứng vào vòng sáng xanh": "Stand in the green circle", "Nó sắp gáy! Mổ đúng nhịp!": "It's about to crow! Peck on the beat!", "NGHẸN RỒI!": "CHOKED IT!", "Kim chỉ giờ Mão thì bấm U": "Press U when the hand points to the Dawn hour", "GIỜ MÃO!": "THE DAWN HOUR!", "Ò... O!": "COCK-A-DOO!",
      "Dậu": "Dau", "Gà": "Rooster", "Dậu kiệt sức": "Dau is worn out", "Mổ": "Peck", "Phóng lông": "Feathers", "Xoè cánh": "Wing guard", "mổ": "peck", "xoè cánh": "wing guard",
      "Chạm chỗ trống rồi kéo để chạy. J mổ, K phóng lông (giữ ba nhịp rồi thả), L xoè cánh đỡ, ⤒ nhảy.": "Touch an empty spot and drag to run. J pecks, K throws feathers (hold for three beats, then let go), L guards, ⤒ jumps.", "Tay cầm: cần trái chạy, A nhảy, X mổ, Y phóng lông, B xoè cánh, RT tuyệt chiêu.": "Gamepad: left stick runs, A jumps, X pecks, Y throws feathers, B guards, RT ultimate.",
      "Gà đánh theo nhịp phố. Bấm đúng lúc vòng sáng dưới chân khép lại thì đau gấp đôi.": "The rooster fights to the beat of the street. Press as the ring at its feet closes to hit twice as hard.", "phóng lông, giữ ba nhịp rồi thả": "throw feathers, hold for three beats, then let go",
      "MƯA LÔNG!": "FEATHER STORM!", "MỔ TRÚNG HUYỆT!": "RIGHT ON THE SPOT!", "ĐỠ GỌN! MỔ NGAY!": "CLEAN GUARD! PECK NOW!", "ĐỠ GỌN!": "CLEAN GUARD!", "MỔ TRẢ!": "PECK BACK!", "GỌI RẠNG ĐÔNG": "CALL THE DAWN", "NGÀN TIA NẮNG": "A THOUSAND RAYS",
      "Chạm J theo vòng sáng để mổ đúng nhịp": "Tap J with the ring to peck on the beat", "Bấm J theo vòng sáng để mổ đúng nhịp": "Press J with the ring to peck on the beat", "Chạm L khi vùng đỏ sắp đầy để xoè cánh đỡ": "Tap L as the red zone fills to guard with your wings", "Bấm L khi vùng đỏ sắp đầy để xoè cánh đỡ": "Press L as the red zone fills to guard with your wings",
      "Giữ K ba nhịp rồi thả để phóng cả chùm lông": "Hold K for three beats, then let go for a full spray of feathers", "Xoè cánh xong chạm J ngay để bay tới mổ": "Guard, then tap J at once to fly in and peck", "Xoè cánh xong bấm J ngay để bay tới mổ": "Guard, then press J at once to fly in and peck",
      "Nhảy, mổ ba cái rồi chạm J lần nữa để bổ xuống": "Jump, peck three times, then tap J again to dive", "Nhảy, mổ ba cái rồi bấm J lần nữa để bổ xuống": "Jump, peck three times, then press J again to dive",
      "Mổ theo nhịp": "Peck on the beat", "Vòng sáng khép lại là đúng nhịp. Đúng nhịp thì đau gấp đôi.": "The beat lands when the ring closes. On the beat, pecks hit twice as hard.", "Phóng chùm lông": "Feather spray", "Giữ càng nhiều nhịp càng nhiều lông, nhiều nhất là ba nhịp. Tốn một phần thanh sen.": "More beats held, more feathers, up to three beats. Costs some lotus.",
      "Bay tới mổ": "Flying peck", "Xoè cánh xong mổ ngay thì gà bay vọt tới.": "Peck right after guarding and the rooster flies straight in.", "Nhảy, mổ ba cái trên không, mổ lần nữa để bổ xuống.": "Jump, peck three times in the air, then once more to dive.", "Mổ trúng huyệt": "Pressure point", "Đỡ được đòn rồi mổ ngay. Cú mổ đau nhất của gà.": "Guard a hit, then peck at once. The rooster's hardest hit.",
      "Mổ trả": "Peck back", "Mổ đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Peck just as a melee hit lands. No damage taken, and the boss is stunned sooner.", "Xoè cánh đỡ": "Wing guard", "Xoè cánh đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Spread your wings just as a hit lands. Time slows, and you gain lotus and rage.",
      "Đầy một vạch nộ thì gà vươn cổ. Gáy ra tiếng hay không là chuyện khác.": "One full rage bar and the rooster stretches its neck. Whether a sound comes out is another matter.", "Bấm tuyệt chiêu thì Dậu vươn cổ, hít một hơi, rồi ngậm lại. Chưa có tiếng nào ra cả.": "Press the ultimate and Dau stretches up, breathes in, and closes its beak. No sound has come out yet.",
      "Đầy một vạch nộ là Dậu có hơi để gáy. Cứ bấm thử, có khi lần này ra tiếng.": "One full rage bar gives Dau the breath to crow. Go on, try it. Maybe this time.", "Đủ hai vạch nộ thì hơi dài gấp đôi. Cổ họng nó vẫn nghẹn.": "Two full bars, twice the breath. Its throat is still tight.",
      "Đèn Kéo Quân": "The Spinning Lantern", "Bóng chạy trên giấy": "Shadows on paper", "Đèn quay mỗi lúc một nhanh, nhịp phố nhanh theo. Mổ đúng nhịp bốn cái liền thì trục đèn kẹt lại.": "The lantern spins faster and faster, and the street's beat speeds up with it. Four pecks in a row on the beat jam its spindle.",
      "Ngư Tinh": "The Fish Spirit", "Cá hoá gà trắng": "A fish dressed as a white rooster", "Mỗi tiếng gáy giả làm lệch nhịp và tắt một dãy đèn. Nó vừa ngửa cổ thì mổ đúng nhịp vào, tiếng gáy tắt luôn.": "Each fake crow shifts the beat and puts out a row of lanterns. Peck on the beat as it tips its head back, and the crow dies in its throat.",
      "Đồng Hồ Câm": "The Silent Clock", "Mọi cái đồng hồ hỏng": "Every broken clock", "Trận này không có tiếng động nào, nhịp phải tự đếm trong đầu. Kim chỉ tới giờ Mão thì bấm tuyệt chiêu.": "This fight makes no sound, so keep the beat in your head. When the hand points to the Dawn hour, press the ultimate.",
      "Bóng chạy": "Running shadows", "Lăn đèn": "Rolling lantern", "Quất tua": "Tassel whip", "Tàn lửa": "Embers", "Tắt đèn": "Lights out", "Gáy giả": "Fake crow", "Phóng tới": "Lunge", "Quẫy đuôi": "Tail thrash", "Vảy bạc": "Silver scales", "Nhảy đập": "Belly flop", "Lẩn vào tối": "Into the dark", "Chém kim": "Hand slash", "Bánh răng": "Gears", "Quả lắc": "Pendulum", "Nện xuống": "Slam", "Mưa đồng hồ": "Clock rain", "Điểm giờ": "Strike the hours",
      "Chạng vạng ở phố đèn lồng, chợ đêm lúc nào cũng sắp mở. Dậu bán đồng hồ hỏng, mỗi cái chỉ một giờ khác nhau.": "Dusk on Lantern Street, where the night market is always about to open. Dau sells broken clocks, each showing a different hour.",
      "Sổ Trời ghi nó ngủ quên không gáy. Nó gật: tại tôi nín. Đầu phố, cái đèn kéo quân quay mỗi lúc một nhanh.": "Heaven's Ledger says it overslept and never crowed. It nods: I held it in. Up the street, a lantern spins faster and faster.",
      "Đèn kéo quân quay chậm lại. Mấy cái bóng đi thong thả trên giấy, cái nào cũng tới lượt mình.": "The lantern slows. Its shadows stroll across the paper, each one getting its turn.",
      "Ông thắp đèn bảo Dậu gáy thử một tiếng cho phố vui. Dậu vươn cổ, hít một hơi, rồi xin lỗi ông.": "The lamplighter asks Dau for one crow to cheer up the street. Dau stretches up, breathes in, and tells him sorry.",
      "Có con gà trắng đứng trên nóc chợ gáy giùm. Nó là Ngư Tinh, con cá từng gáy giả làm các tiên bỏ về.": "A white rooster crows from the market roof instead. It is the Fish Spirit, whose fake crow once sent the fairies home.",
      "Nó gáy hay hơn cả gà thật. Mỗi tiếng gáy lại làm tắt một dãy đèn, và cả phố bước hụt một nhịp.": "It crows better than the real thing. Each crow puts out a row of lanterns, and the whole street misses a step.",
      "Ngư Tinh cởi bộ lông trắng ra, thở phì phò. Nó hỏi Dậu có giọng thật mà sao để không.": "The Fish Spirit peels off its white feathers, puffing. It asks why Dau lets a real voice go to waste.",
      "Dậu nói có đứa dặn nó khoan gáy. Khoan tới chừng nào thì đứa kia không nói.": "Dau says someone asked it to hold off crowing. For how long, they never said.",
      "Mấy cái đồng hồ hỏng trên sạp chồng lên nhau rồi đứng dậy. Không cái nào kêu tích tắc.": "The broken clocks on the stall pile up and get to their feet. Not one of them ticks.",
      "Cả phố im theo nó. Dậu tự đếm nhịp trong đầu. Kim nào rồi cũng có lúc chỉ tới giờ Mão.": "The whole street goes quiet with it. Dau counts the beat in its head. Every hand comes round to the Dawn hour in time.",
      "Dậu gáy một tiếng nhỏ xíu. Trời chưa sáng, nhưng ngọn đèn trên chùa giữa hồ lay một cái.": "Dau lets out one tiny crow. The sky stays dark, but the lamp in the temple on the lake gives a sway.",
      "Rồi nó khóc. Gáy là bà Sen đi mất. Nó giữ câu đó trong cổ họng từ đêm ấy tới giờ.": "Then it cries. If I crow, she's gone. It has kept those words in its throat since that night.",
      "Phố đèn lồng lúc chạng vạng. Chợ đêm sắp mở, mãi vẫn sắp mở.": "Lantern Street at dusk. The night market is about to open, and always will be.", "Đồng hồ đây. Cái nào cũng hỏng.": "Clocks for sale. All of them broken.", "Đầu phố, đèn kéo quân quay càng lúc càng nhanh.": "Up the street, a lantern spins faster and faster.", "Từ từ. Đi theo nhịp tôi nè.": "Easy. Follow my beat.",
      "Trên nóc chợ có con gà trắng, đuôi ướt nhẹp.": "A white rooster on the market roof, its tail dripping wet.", "Ò ó o! Hay không? Hay chưa?": "Cock-a-doodle! Good, huh?", "Mỗi tiếng gáy, một dãy đèn tắt phụt.": "With each crow, a row of lanterns goes out.", "Gáy vậy là sai giờ rồi.": "That's the wrong hour for it.",
      "Trên sạp hàng, mấy cái đồng hồ hỏng nhúc nhích.": "On the stall, the broken clocks stir.", "Chúng chồng lên nhau, đứng dậy, không một tiếng tích tắc.": "They pile up and stand, without a single tick.", "Phố im phăng phắc. Dậu tự đếm nhịp trong đầu.": "The street falls silent. Dau counts in its head.", "Một. Hai. Ba.": "One. Two. Three.",
      "Đèn quay chậm lại. Mấy cái bóng thong thả đi qua.": "The lantern slows. The shadows stroll by.", "Gáy một tiếng cho phố vui đi, Dậu!": "Give us a crow, Dau! Cheer up the street!", "Dậu vươn cổ, hít một hơi dài, rồi ngậm miệng lại.": "Dau stretches up, takes a long breath, and shuts its beak.",
      "Bộ lông trắng rơi ra. Bên trong là con cá mập ú.": "The white feathers fall off. Inside is one very round fish.", "Có giọng thật mà sao để không vậy?": "You've got a real voice. Why waste it?", "Có đứa dặn tôi khoan gáy.": "Someone asked me to hold off.", "Khoan tới chừng nào?": "Hold off until when?",
      "Kim chỉ giờ Mão. Cả phố nín thở.": "The hand points to dawn. The street holds its breath.", "Ò... o.": "Cock... a-doo.", "Tôi đâu có ngủ quên. Tôi nín.": "I didn't oversleep. I held it in.", "Một cái bóng tai nhọn in trên giấy đèn.": "A shadow with pointed ears on the lantern paper.", "Mai khoan gáy nha.": "Don't crow tomorrow. Please.",
      "Gáy là bà Sen đi mất.": "If I crow, she's gone.", "Cánh sen thứ mười nở. Còn ba cánh nữa.": "The tenth lotus petal opens. Three more to go.", "Trên chùa giữa hồ, ngọn đèn lay một cái.": "In the temple on the lake, a lamp gives a sway.", "Tôi gáy nhỏ thôi mà.": "It was only a little crow.",
      "Phố đi chậm lại": "The street slows down", "Tiếng gáy giả tắt rồi": "The fake crow is silenced", "Gáy được một tiếng nhỏ": "One small crow", "Một tiếng nhỏ thôi": "Just a Little One", "Đi hết chương Dậu trong Hành trình": "Finish Dau's chapter in Journey" },
  });
})(typeof self !== "undefined" ? self : this);
