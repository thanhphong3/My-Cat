/* Chapter 11, Tuất (Dog): "I'm waiting". The stone dog guarding the village gate thinks trouble happened because it opened the gate.
   Role: every fight is guarding the gate. Curse: going too far from the gate makes the legs heavier then turns you to stone. After the chapter you can run anywhere.
   The gate is at A.cong { x, y, han }; m.nang: how heavy the legs are (0..1); m.hoi: sniffing; m.keoT: being dragged off. */
(function (root) {
  const G = typeof module !== "undefined" ? require("../zodiac.js") : root.HGiap, hyp = Math.hypot, { H } = G, CX = 0, CY = -18.6, K_ = { ke() {} };
  const keo = (A, t) => { A.b.keoT = t; }, xa = m => hyp(m.x - CX, m.y - CY), nuiDa = (A, m, t, s) => { H.vao(A, "dada", t, { sau: s }); A.emit("vaichieu", s ? "hoada" : "da"); };
  /** the opponent also targets the gate, so it doesn't stay beyond the lime line forever */
  const vaoCong = (A, dt) => { const b = A.b, l = xa(b); if (l > 13 && /^(nghi|met|loang)$/.test(b.st) && A.mode === "danh") { const v = Math.min(6, (l - 13) * 2.4) * dt; b.x += (CX - b.x) / l * v; b.y += (CY - b.y) / l * v; } };
  G.them({
    id: "tuat", vai: "cho", ten: "Tuất", mau: "#8fb7c9",
    V: { ten: "Chó", con: "Tuất", v: 10.2, nhay: [11.4, 10.2], ne: { v: 0, d: .46, iv: .56, cho: .70 }, gam: 0,
      cao: [{ d: .26, h: .10, dmg: 16, the: 2.6 }, { d: .26, h: .10, dmg: 16, the: 2.6 }, { d: .44, h: .14, dmg: 32, the: 7, nang: true }, { d: .46, h: .13, dmg: 66, the: 15, nang: true }, { d: .38, h: .12, dmg: 32, the: 8, nang: true }],
      dau(A, m) { A.cong = { x: CX, y: CY, han: 16.5 }; Object.assign(m, { y: -10, nang: 0, hoi: 0, keoT: 0, ngam: 0, cdDay: 0 }); },
      /** the farther from the gate the heavier the legs, at maximum you turn to stone for a while */
      truoc(A, m, inp, dt) {
        m.hoi -= dt; m.cdDay -= dt; if (A.giai) { m.nang = 0; return inp; } const h = A.cong.han + (A.tre || 0) * .8, d = xa(m) - h; if (d > 0 && m.st !== "dada") m.nang = Math.min(1, m.nang + dt * (.30 + .10 * d)); else if (m.st !== "dada") m.nang = Math.max(0, m.nang - dt * 1.1);
        if (m.nang >= 1 && m.st === "di" && m.z <= 0) { m.nang = .55; nuiDa(A, m, 1.5, true); } const k = 1 - .55 * m.nang; return { ...inp, x: inp.x * k, y: inp.y * k };
      },
      phim(A, m, k, free) {
        if (k === "J" && A.b.st === "keo" && A.b.day > 0 && m.st !== "dada" && m.st !== "dau") { if (m.cdDay > 0) return false; m.cdDay = .26; A.b.day--; H.vao(A, "can", .22); A.dem.catday = (A.dem.catday || 0) + 1; K_.ke(A, "catday", { con: A.b.day }); return true; }
        if (k === "L") { if (m.cdNe > 0 || !(free || m.st === "cao") || m.z > .2) return false; H.ne(A, "dada", this.ne.d, this.ne.iv, this.ne.cho, { sau: false }); m.vx = m.vy = 0; return true; }
        if (k === "K" && free && m.cdBan <= 0) { H.theNem(A, false); H.nem(A, { kieu: "sua", dmg: 9, the: 2.4, v: 24, trung: A => keo(A, .22) }); return true; }
        if (k === "K2" && free && m.cdBan <= 0) { H.theNem(A, true); m.hoi = 6; for (const s of [-1, 0, 1]) H.nem(A, { kieu: "sua", big: s === 0, dmg: s ? 12 : 26, the: 5, lech: s * .16, v: 26, trung: A => keo(A, .34) }); A.emit("vaichieu", "hoi"); return true; }
        return false;
      },
      st: {
        /** petrified: no pain, can't be dragged, but can't move either */
        dada(A, m, dt) { m.ghi = .1; m.vx = m.vy = 0; m.keoT = 0; if (m.z > 0) { m.vz -= 40 * dt; m.z = Math.max(0, m.z + m.vz * dt); if (m.z <= 0) { m.vz = 0; m.nhay = 0; A.emit("dap"); } } if (m.t >= m.d) H.xong(A); },
        can(A, m, dt) { m.vx *= .8; m.vy *= .8; if (m.t >= m.d) H.xong(A); } },
      sau(A, m, dt) {
        const b = A.b; if (m.keoT > 0 && m.st !== "dada") { m.keoT -= dt; const l = xa(m) || 1; m.x += (m.x - CX) / l * 6.5 * dt; m.y += (m.y - CY) / l * 6.5 * dt; }
        if (b.keoT > 0 && /^(nghi|met|loang)$/.test(b.st) && A.D.day) { b.keoT -= dt; const l = hyp(m.x - b.x, m.y - b.y) || 1; if (l > A.D.day + 1) { b.x += (m.x - b.x) / l * 8 * dt; b.y += (m.y - b.y) / l * 8 * dt; } }
        if (m.ngam > 0) { m.ngam -= dt; if (b.st === "nghi") b.t = Math.max(0, b.t - dt * .8); }
      },
      /** landing the third bite latches on, the opponent freezes; while sniffing, any bite hits the weak spot */
      danh(A, T, i) { const m = A.m; if (i === 2) { m.ngam = .7; A.emit("vaichieu", "ngam"); } return m.hoi > 0 ? 1.35 : 1; },
      /** caught by a noose or soldiers hurts little but you get dragged */
      chiu(A, dmg, x, y, src) { const m = A.m; if (A.quai === "duoctroi" && m.iv <= 0 && /^(thong|linh|quet|lao)$/.test(src)) { m.keoT = 1.0; K_.ke(A, "bikeo", { x: m.x, y: m.y }); return dmg * .7; } return dmg; },
      chu: { "Mặc Liên": "Tuất", "Mặc Liên kiệt sức": "Tuất kiệt sức", "Cào": "Cắn", "Ném sen": "Sủa", "Né": "Hoá đá", "cào": "cắn", "né": "hoá đá",
        "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J cắn, K sủa (giữ để đánh hơi), L hoá đá, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X cắn, Y sủa, B hoá đá, RT tuyệt chiêu.",
        "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Chó giữ cổng làng. Vạch vôi trên đất là chỗ xa nhất nó dám đi.", "ném sen, giữ để tung chưởng": "sủa, giữ để đánh hơi",
        "CHƯỞNG SEN!": "ĐÁNH HƠI!", "TRẢM NGUYỆT!": "NGOẠM CHẶT!", "NÉ CHUẨN! CÀO NGAY!": "CỨNG NHƯ ĐÁ! CẮN NGAY!", "NÉ CHUẨN!": "CỨNG NHƯ ĐÁ!", "PHẢN ĐÒN!": "CẮN TRẢ!", "LIÊN HOA PHÁO": "TRU GỌI LÀNG", "VẠN LIÊN TINH TRẢM": "CẢ LÀNG THẮP ĐUỐC",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J ba lần, cú thứ ba ngoạm giữ luôn", "Bấm J ba lần để cào thành chuỗi": "Bấm J ba lần, cú thứ ba ngoạm giữ luôn", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để hoá đá", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để hoá đá",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để đánh hơi, tìm ra chỗ hiểm", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Hoá đá xong chạm J ngay để chồm tới cắn", "Né rồi bấm J ngay để lướt cào": "Hoá đá xong bấm J ngay để chồm tới cắn",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, cắn ba cái rồi chạm J lần nữa để chồm xuống", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, cắn ba cái rồi bấm J lần nữa để chồm xuống",
        "Cào liên hoàn": "Cắn giữ", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Ba cú liền nhau. Cú thứ ba ngoạm chặt, đối thủ phải khựng lại.", "Tung chưởng": "Đánh hơi", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Sủa một tràng rồi đánh hơi. Trong sáu giây, cắn cú nào cũng trúng chỗ hiểm. Tốn một phần thanh sen.",
        "Lướt cào": "Chồm tới", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Hoá đá xong cắn ngay thì chó chồm một phát tới nơi.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, cắn ba cái trên không, cắn lần nữa để chồm xuống.", "Trảm nguyệt": "Ngoạm chặt", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Chịu được đòn bằng đá rồi cắn ngay. Cú cắn đau nhất của chó.",
        "Phản đòn|chiêu": "Cắn trả", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Cắn đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Hoá đá", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Hoá đá đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là tru được. Để dành hai vạch thì cả làng cùng thắp đuốc." } },
    nguyen: "Ra khỏi vạch vôi là chân Tuất nặng dần, đứng lâu thì hoá đá. Đừng để ai dụ hay lôi nó đi xa cổng.", tamCo: ["Đầy một vạch nộ là Tuất tru một tiếng. Trong làng có nhà thắp đuốc chạy ra.", "Đủ hai vạch nộ thì cả làng cùng thắp đuốc, sáng rực đầu ngõ."],
    quai: {
      babi: { ten: "Ông Ba Bị", phu: "Ba bị chín quai", ta: "Ông nhặt trẻ lạc bỏ vào bị. Lúc ông mở miệng bị hút tới, cắn trúng ba cái là giật được. Mấy đứa nhỏ sẽ chạy ra giữ cổng giùm.", mau: "#c9a36a", chuan: [100, 2.2], don: [["mobi", "Mở miệng bị"], ["quat", "Vung bị", 1], ["nem", "Ném bị"], ["mat", "Mười hai con mắt"], ["lao", "Đuổi bắt", 1], ["an", "Núp bụi tre", 1]] },
      duoctroi: { ten: "Đuốc Quân Trời", phu: "Lính tới bắt chó đi", ta: "Họ không đánh, họ kéo. Bị ba sợi thừng quàng vào thì bấm J ba lần để cắn đứt. Đứt hết là cả đội ngã ngửa.", mau: "#ff9d4a", chuan: [100, 2.2], don: [["keo", "Ba sợi thừng"], ["thong", "Thòng lọng"], ["quet", "Gạt đuốc", 1], ["hang", "Dàn hàng"], ["mua", "Ném đuốc"], ["xong", "Xông vào", 1]] },
      canhcong: { ten: "Cánh Cổng", phu: "Cánh cổng khép hờ", ta: "Thanh máu của nó là cái đồng hồ, cổng còn mở thì kim mới chạy. Cắn cho cổng mở ra. Cổng sắp sập thì đứng sát vào mà hoá đá.", mau: "#9fd0c0", chuan: [80, 1.8], don: [["sap", "Sập cổng"], ["gio", "Gió đêm"], ["la", "Lá bay"], ["then", "Quật then", 1], ["ngoi", "Ngói rơi"]] },
    },
    boss(K, M, H) {
      K_.ke = K.ke; const { met, ke, giu, clamp, turn } = K, HUT = M.gio({ T: .95, S: 2.6, F: 6.2, r: 11, go: .7, dmg: 18, met: 1.1 }), GIO = M.gio({ T: .8, S: p => 1.6 + .3 * p, F: -5, r: 14, go: .6, dmg: 12, met: .7 });
      return {
        babi: { hp: 4300, than: 1.7, r: 1.45, day: 1.8, R: 7.5, co: 1, vaoKieu: "chay", khoi(A) { A.b.bi = 3; A.tre = 0; A.treT = 0; },
          moi(A, dt) { vaoCong(A, dt); const b = A.b, n = A.tre || 0; if (!n || A.mode !== "danh" || b.st === "vao" || b.st === "gam") return; A.treT -= dt; if (A.treT <= 0) { A.treT = 2.6; ke(A, "nemda", { n }); A.hurtBoss(6 * n, 1.2 * n, b.x, b.y, 1.6, { k: "tre", chi: true, sen: 0 }); } },
          trung(A, dmg, o) { const b = A.b; if (b.st === "mobi" && b.fired && o.k !== "tre" && o.k !== "tuyet" && b.bi > 0 && ++b.giat >= 3) { b.giat = -99; b.bi--; A.tre++; A.treT = 2; A.dem.giat = (A.dem.giat || 0) + 1; ke(A, "giatbi", { x: b.x, y: b.y, n: A.tre }); A.set("loang", 2.8); } return dmg; },
          chon: (A, D, p) => [["mobi", A.b.bi > 0 ? 3 : .6], ["quat", D < 7 ? 3 : .8], ["nem", 2], ["mat", 1.6 + .4 * p], ["lao", D > 6 ? 2.6 : 1.2], ["an", p > 1 ? 1.8 : .5]],
          don: { nghi: M.rinh({ giu: 5.6, v: 7, ngang: 2 }), mobi(A, dt, c) { if (c.u < dt * 1.5) A.b.giat = 0; HUT(A, dt, c); }, quat: M.quat({ T: .85, T2: .6, r: 6, go: 1.4, dmg: 14, n: p => p, met: 1.1 }), nem: M.mua({ n: p => 3 + 2 * p, r: 2.1, nhip: .28, dmg: 12, src: "bi", met: .6 }), mat: M.net({ kieu: "toa", T: .8, n: p => p, nhip: .95, Tb: 1.05, w: .65, dmg: 12, src: "mat", met: .9 }), lao: M.lao({ T: .85, v: 21, w: 1.5, dmg: 15, met: 1.2, tuong: 1.6 }), an: M.an({ n: p => p, dmg: 14 }) } },
        duoctroi: { hp: 4400, than: 1.6, r: 1.5, day: 1.8, R: 8, co: 1, vaoKieu: "chay", moi: vaoCong,
          chon: (A, D, p) => [["keo", 3], ["thong", 2.2], ["quet", D < 7 ? 2.8 : .7], ["hang", 1.6], ["mua", 1.4], ["xong", D > 6 ? 2.4 : 1.1]],
          don: { nghi: M.rinh({ giu: 6, v: 7.6, ngang: 2.2 }), thong: M.dan({ kieu: "thong", dot: p => 1 + p, q: p => 2 + p, goc: .26, v: 13, dmg: 9, nhip: .5, r: .6 }), quet: M.quat({ T: .85, T2: .58, r: 6.2, go: 1.2, dmg: 14, n: p => p, met: 1.1 }), hang: M.net({ kieu: "hang", T: .75, n: p => 4 + p, nhip: .34, w: 1, Tb: 1.1, dmg: 11, src: "linh", met: .8 }), mua: M.mua({ n: p => 4 + 3 * p, r: 1.7, dmg: 11, src: "duoc", met: .5 }), xong: M.lao({ T: .85, v: 24, w: 1.6, dmg: 14, met: 1.1, n: p => Math.min(2, p) }),
            /** stands on the far side from the gate, throws three ropes and pulls. b.day: ropes left */
            keo(A, dt, c) {
              const b = A.b, m = A.m, T = 1.0 * c.N, S = 2.7; b.k = clamp(c.u / T); b.ha = b.a = turn(b.a, c.to, 6 * dt); if (!b.mo) { b.mo = true; b.day = 0; ke(A, "bao", { don: "keo", loai: "goi" }); }
              if (c.u < T) { const l = xa(m) || 1, q = giu({ x: m.x + (m.x - CX) / l * 6.4, y: m.y + (m.y - CY) / l * 6.4 }, 18.5), k = 1 - Math.exp(-dt * 3.2); b.x += (q.x - b.x) * k; b.y += (q.y - b.y) * k; b.toc = 1; return; }
              if (!b.fired) { b.fired = true; if (m.iv > 0 && m.st === "dada" || c.D > 12) { ke(A, "hut", {}); met(A, 1.3); return; } b.day = 3; ke(A, "ra", { don: "keo", loai: "goi" }); }
              if (b.day <= 0) { A.dem.dutday = (A.dem.dutday || 0) + 1; ke(A, "dutday", { x: b.x, y: b.y }); A.set("loang", 3.2); return; }
              if (m.st !== "dada" && c.D > 2.6) { const v = (2.6 + 1.1 * b.day) * dt; m.x += (b.x - m.x) / c.D * v; m.y += (b.y - m.y) / c.D * v; } K.di(b, b.a, -2.6 * dt); giu(b, 19); if (c.u > T + S) { b.day = 0; A.hurtCat(24, b.x, b.y, "keo"); ke(A, "loidi", { x: m.x, y: m.y }); met(A, 1); }
            } },
          xoa(A) { A.b.day = 0; } },
        canhcong: { hp: 4400, than: 1.7, r: 2.0, day: 1.7, R: 8, co: 2, khoi(A) { A.b.dong = .15; A.b.daSap = 0; },
          vao(A) { const b = A.b, m = A.m; Object.assign(b, { x: 0, y: -17.4, z: 0, a: Math.PI, ha: Math.PI, dong: Math.min(.5, A.mt * .2) }); m.a = 0; if (A.mt > 2.05 && !b.fired) { b.fired = true; ke(A, "gamq"); } },
          /** the gate slowly closes; the clock only runs while open, over half closed it's less tiring, fully closed it hurts */
          moi(A, dt) {
            const b = A.b, m = A.m; Object.assign(b, { x: 0, y: -17.4, z: 0, a: Math.PI, ha: Math.PI, vx: 0, vy: 0 }); if (A.mode !== "danh" || b.st === "vao") return; const dung = b.st === "choang" || b.st === "loang" || b.st === "gam"; if (!dung) b.dong = Math.min(1, (b.dong || 0) + dt * (.040 + .012 * b.pha)); if (b.dong > .55 && m.hp < m.max) m.hp = Math.min(m.max, m.hp + 1.2 * dt);
            if (b.dong > .72 && !b.canh) { b.canh = true; ke(A, "sapdong"); } if (b.dong < .5) b.canh = false;
            if (b.dong >= 1) { b.dong = .45; A.dem.dongcong = (A.dem.dongcong || 0) + 1; ke(A, "dongcong", { x: 0, y: -17 }); m.iv = 0; m.st = m.st === "dada" ? "di" : m.st; A.hurtCat(30, 0, -18.6, "dongcong"); return; }
            const h = b.max / 60 * (1 - b.dong) * (dung ? 1.4 : 1); if (!A.tap) { b.hp = Math.max(0, b.hp - h * dt); A.kiemTra(); }
          },
          trung(A, dmg, o) { const b = A.b; b.dong = Math.max(0, (b.dong || 0) - .012 - dmg * .0004); if (o.nang) ke(A, "hemo"); return dmg * .24; }, biPhan(A) { A.b.dong = Math.max(0, A.b.dong - .2); },
          chon: (A, D, p) => [["sap", 2.6], ["gio", 2], ["la", 2], ["then", D < 7 ? 2.6 : .6], ["ngoi", 1.8]],
          don: { nghi(A) { A.b.k = 0; }, gio(A, dt, c) { GIO(A, dt, c); giu(A.m, K.RA - .02); }, la: M.dan({ kieu: "la", dot: p => 2 + p, q: p => 4 + p, goc: .24, v: 11, dmg: 9, nhip: .5, met: .4 }), then: M.quat({ T: .9, T2: .62, r: 6.4, go: 1.3, dmg: 15, n: p => Math.min(2, p), met: 1.1 }), ngoi: M.mua({ n: p => 4 + 3 * p, r: 1.8, dmg: 12, src: "ngoi", met: .5 }),
            /** the doors jerk back then slam hard. Standing close and petrified blocks them */
            sap(A, dt, c) { const b = A.b, m = A.m, T = 1.35 * c.N; b.k = clamp(c.u / T); if (!b.mo) { b.mo = true; b.fired = false; b.mk = K.dam(A, 0, -15.6, 4.4, T, 0, "sap", 0, 3); b.mk.by = true; ke(A, "bao", { don: "sap", loai: "sap" }); } if (c.u >= T && !b.fired) { b.fired = true; const d = hyp(m.x, m.y + 15.6); if (d < 4.4 && m.st === "dada") { A.dem.chan = (A.dem.chan || 0) + 1; b.dong = Math.max(0, b.dong - .45); m.iv = Math.max(m.iv, .5); A.themNo(18); ke(A, "chancong", { x: m.x, y: m.y }); A.set("loang", 2.6); return; } b.dong = Math.min(.98, b.dong + .22); if (d < 4.4) A.hurtCat(18, 0, -18.6, "sap"); ke(A, "ra", { don: "sap", loai: "sap" }); A.wave(0, -16.5, 11, 15); } if (c.u > T + .7) met(A, .8); } } },
      };
    },
    chuong: [
      { quai: "babi", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
        truoc: ["Cổng làng vừa sập tối. Có con chó đá ngồi đó từ hồi nào không ai nhớ, rêu mọc xanh cả lưng.", "Sổ Trời ghi nó quên khoá cổng. Nó gật: tại mình mở cổng. Rồi nó lại ngó ra đường, nơi có người vác ba cái bị đi tới."],
        sau: ["Ba cái bị xẹp lép. Mấy đứa nhỏ ngồi quanh chân cổng, đứa nào cũng đòi được giữ cổng tiếp.", "Ông Ba Bị có mười hai con mắt, mười một con nhắm. Con còn lại thấy một đứa ra cổng đêm đó. Nó đâu có lạc, ông nói."] },
      { quai: "duoctroi", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
        truoc: ["Đêm đó quân Trời cầm đuốc tới bắt con chó gác cổng. Giờ họ lại tới, vẫn chừng ấy bó đuốc.", "Họ không đánh. Họ quàng thừng rồi kéo. Tuất không sợ đau, nó chỉ sợ rời cái cổng."],
        sau: ["Thừng đứt hết. Đội trưởng ngồi bệt giữa đường, hỏi sao nó không chịu đi cho xong.", "Tuất nói bạn mình chưa về. Mình đi rồi thì ai mở cổng cho bạn. Ông đội trưởng cắm lại cho nó một bó đuốc."] },
      { quai: "canhcong", mo: { sen: 11 }, so: { mau: 1, dmg: 1 },
        truoc: ["Đường vắng hết người. Chỉ còn cánh cổng Tuất khép hờ đêm đó, bị gió đẩy vào từng chút.", "Để nó đóng lại thì khỏi phải đợi nữa, khỏi mệt nữa. Tuất kê vai vào, đẩy cho nó mở ra."],
        sau: ["Từ ngoài đường có người đi qua cổng vào làng. Đá trên lưng Tuất nứt ra, nó chồm tới mừng.", "Bữa đó bạn ôm một hộp bánh, nói về thăm bà một lát thôi. Tuất hứa đợi. Nó đợi thiệt."] }],
    mo: {
      babi: { moc: [0, 4.6, 8.8, 13, 17], loi: [[.5, 4.2, "Trời vừa sập tối. Con chó đá vẫn ngồi trước cổng làng."], [5, 8.4, "Rêu trên lưng nó khẽ động. Có người tới."], [9.3, 12.6, "Đứa nào đi lạc thì vô bị ta ngủ.", 1], [13.5, 16.6, "Làng này không ai lạc hết. Về đi ông.", 1]] },
      duoctroi: { moc: [0, 4.4, 8.6, 12.8, 17], loi: [[.5, 4, "Đuốc sáng rực cả con đường, từng hàng, từng hàng."], [4.9, 8.2, "Đi theo chúng ta. Lên Trời mà khai.", 1], [9.1, 12.4, "Họ không rút gươm. Họ tháo thừng ra."], [13.4, 16.6, "Không được. Mình đang đợi bạn.", 1]] },
      canhcong: { moc: [0, 4.6, 8.8, 13, 17.2], loi: [[.5, 4.2, "Không còn ai trên đường. Chỉ có gió."], [5, 8.4, "Cánh cổng khép hờ nhích vào, kêu một tiếng cót két."], [9.2, 12.6, "Đóng lại thì khỏi đợi nữa. Ngủ được rồi."], [13.6, 16.8, "Chưa đâu. Còn một người nữa.", 1]] },
    },
    hau: {
      babi: { moc: [0, 4.6, 9.2, 13.8], loi: [[.5, 4.2, "Ba cái bị xẹp lép. Tụi nhỏ xúm lại quanh cổng."], [5.1, 8.8, "Đêm đó ta thấy một đứa ra cổng. Nó đâu có lạc.", 1], [9.7, 13.4, "Dạ. Bạn mình đó. Bạn đi chút rồi về.", 1]] },
      duoctroi: { moc: [0, 4.6, 9, 14], loi: [[.5, 4.2, "Ba sợi thừng đứt. Cả đội quân ngồi bệt xuống đường."], [5, 8.6, "Khai một câu rồi nghỉ. Sao cứng đầu vậy?", 1], [9.6, 13.4, "Mình đi rồi thì ai mở cổng cho bạn?", 1]] },
    },
    phim: { canhcong: { moc: [0, 5.2, 10, 15, 20.2, 25.2, 30], loi: [
      [.5, 2.6, "Tớ về thăm bà một lát.", 1], [2.9, 5, "Về mau nha. Tớ đợi.", 1], [5.7, 7.4, "Ai mở cổng?", 1], [7.7, 9.6, "Bạn tôi chưa về.", 1], [10.5, 14.4, "Cái đuôi vẫy chậm dần, rồi thôi. Rêu mọc lên."],
      [15.6, 19.6, "Rồi có người từ ngoài đường đi vào, qua cánh cổng mở."], [20.8, 24, "Sao cậu về trễ vậy?", 1], [25.7, 29.4, "Cánh sen thứ mười một nở. Còn hai cánh nữa."]] } },
    ketq: { babi: "Ba cái bị trống không", duoctroi: "Thừng đứt hết rồi", canhcong: "Cổng vẫn mở" },
    thanhtich: [{ id: "tuat", ten: "Đợi tới cùng", ta: "Đi hết chương Tuất trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "canhcong" }],
    hinh: [["p", [[-7, 9], [-17, 21], [-18, 2], [-13, -2]], "#6f8791", 1], ["d", 0, 1, 14.5, "#b9c9cc"], ["p", [[-14, 5], [14, 5], [10, 15], [0, 17], [-10, 15]], "#7fa35c"], ["p", [[-8, -2], [8, -2], [7, -14], [-7, -14]], "#e2eae8"], ["d", 0, -4, 3.6, "#1c1520"], ["m", 7, 3, 3.1, "#1c1520", 1]],
    su: {
      "vai.da": { tieng: [["dap", .6, .7]] }, "vai.dada": { tieng: [["dap", .7, .6]] }, "vai.hoada": { tieng: [["damda", .8, .7]], bao: "XA CỔNG QUÁ!", xau: 1 }, "vai.ngam": { tieng: [["trungnang", .7, 1.2]] }, "vai.hoi": { tieng: [["ne", .6, .8]] },
      "bao.mobi": { tieng: [["canhbao", .6, .7]], nhac: "Cắn ba cái là giật được bị!" }, giatbi: { tieng: [["choang", 1, 1]], giai: "GIẬT ĐƯỢC BỊ!" }, nemda: { tieng: [["dap", .35, 1.5]] },
      "bao.keo": { tieng: [["canhbao", .7, .8]], nhac: "Bấm J cắn đứt ba sợi thừng!" }, "ra.keo": { tieng: [["quet", 1, .7]] }, catday: { tieng: [["trungnang", .8, 1.3]] }, dutday: { tieng: [["songda", .9, 1]], giai: "ĐỨT HẾT THỪNG!" }, loidi: { tieng: [["truot", 1, .7]], bao: "BỊ LÔI ĐI!", xau: 1 }, bikeo: { tieng: [["quet", .6, .8]] }, hut: { tieng: [["ne", .7, .7]], giai: "LÔI KHÔNG NỔI!" },
      "bao.sap": { tieng: [["canhbao", .7, .6]], nhac: "Đứng sát cổng, bấm L!" }, "ra.sap": { tieng: [["songda", 1, .7]] }, chancong: { tieng: [["choang", 1, .8]], giai: "CHẶN ĐƯỢC CỔNG!" }, sapdong: { tieng: [["canhbao", .6, .5]], bao: "Cổng sắp đóng! Cắn cho nó mở ra!", xau: 1 }, dongcong: { tieng: [["songda", 1, .5]], bao: "CỔNG ĐÓNG MẤT RỒI!", xau: 1 }, hemo: { tieng: [["dap", .5, .5]] } },
    nhac: { babi: "coc", duoctroi: "quan", canhcong: "rua" },
    en: {
      "XA CỔNG QUÁ!": "TOO FAR FROM THE GATE!", "Cắn ba cái là giật được bị!": "Three bites and the sack is yours!", "GIẬT ĐƯỢC BỊ!": "GOT THE SACK!", "Bấm J cắn đứt ba sợi thừng!": "Press J to bite through all three ropes!", "ĐỨT HẾT THỪNG!": "ALL ROPES CUT!", "BỊ LÔI ĐI!": "DRAGGED AWAY!", "LÔI KHÔNG NỔI!": "WON'T BUDGE!",
      "Đứng sát cổng, bấm L!": "Stand at the gate and press L!", "CHẶN ĐƯỢC CỔNG!": "GATE HELD!", "Cổng sắp đóng! Cắn cho nó mở ra!": "The gate is closing! Bite it open!", "CỔNG ĐÓNG MẤT RỒI!": "THE GATE HAS SHUT!",
      "Tuất": "Tuat", "Chó": "Dog", "Tuất kiệt sức": "Tuat is worn out", "Cắn": "Bite", "Sủa": "Bark", "Hoá đá": "Turn to stone", "cắn": "bite", "hoá đá": "turn to stone",
      "Chạm chỗ trống rồi kéo để chạy. J cắn, K sủa (giữ để đánh hơi), L hoá đá, ⤒ nhảy.": "Touch an empty spot and drag to run. J bites, K barks (hold to sniff), L turns to stone, ⤒ jumps.", "Tay cầm: cần trái chạy, A nhảy, X cắn, Y sủa, B hoá đá, RT tuyệt chiêu.": "Gamepad: left stick runs, A jumps, X bites, Y barks, B turns to stone, RT ultimate.",
      "Chó giữ cổng làng. Vạch vôi trên đất là chỗ xa nhất nó dám đi.": "The dog guards the village gate. The chalk line is as far as it dares to go.", "sủa, giữ để đánh hơi": "bark, hold to sniff",
      "ĐÁNH HƠI!": "SNIFFED OUT!", "NGOẠM CHẶT!": "LOCKED JAWS!", "CỨNG NHƯ ĐÁ! CẮN NGAY!": "SOLID AS STONE! BITE NOW!", "CỨNG NHƯ ĐÁ!": "SOLID AS STONE!", "CẮN TRẢ!": "BITE BACK!", "TRU GỌI LÀNG": "HOWL FOR THE VILLAGE", "CẢ LÀNG THẮP ĐUỐC": "EVERY TORCH IN THE VILLAGE",
      "Chạm J ba lần, cú thứ ba ngoạm giữ luôn": "Tap J three times. The third bite holds on", "Bấm J ba lần, cú thứ ba ngoạm giữ luôn": "Press J three times. The third bite holds on", "Chạm L khi vùng đỏ sắp đầy để hoá đá": "Tap L as the red zone fills to turn to stone", "Bấm L khi vùng đỏ sắp đầy để hoá đá": "Press L as the red zone fills to turn to stone",
      "Giữ K rồi thả để đánh hơi, tìm ra chỗ hiểm": "Hold K, then let go to sniff out weak spots", "Hoá đá xong chạm J ngay để chồm tới cắn": "Turn to stone, then tap J at once to pounce", "Hoá đá xong bấm J ngay để chồm tới cắn": "Turn to stone, then press J at once to pounce",
      "Nhảy, cắn ba cái rồi chạm J lần nữa để chồm xuống": "Jump, bite three times, then tap J again to pounce down", "Nhảy, cắn ba cái rồi bấm J lần nữa để chồm xuống": "Jump, bite three times, then press J again to pounce down",
      "Cắn giữ": "Bite and hold", "Ba cú liền nhau. Cú thứ ba ngoạm chặt, đối thủ phải khựng lại.": "Three bites in a row. The third one clamps down and stops the foe short.", "Đánh hơi": "Sniff out", "Sủa một tràng rồi đánh hơi. Trong sáu giây, cắn cú nào cũng trúng chỗ hiểm. Tốn một phần thanh sen.": "A burst of barks, then a sniff. For six seconds every bite finds a weak spot. Costs some lotus.",
      "Chồm tới": "Pounce", "Hoá đá xong cắn ngay thì chó chồm một phát tới nơi.": "Bite right after stone form and the dog leaps straight in.", "Nhảy, cắn ba cái trên không, cắn lần nữa để chồm xuống.": "Jump, bite three times in the air, then once more to pounce down.", "Ngoạm chặt": "Locked jaws", "Chịu được đòn bằng đá rồi cắn ngay. Cú cắn đau nhất của chó.": "Take a hit as stone, then bite at once. The dog's hardest bite.",
      "Hoá đá đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Turn to stone just as a hit lands. Time slows, and you gain lotus and rage.", "Đầy một vạch nộ là tru được. Để dành hai vạch thì cả làng cùng thắp đuốc.": "One full rage bar is enough to howl. Save two and the whole village lights its torches.",
      "Ra khỏi vạch vôi là chân Tuất nặng dần, đứng lâu thì hoá đá. Đừng để ai dụ hay lôi nó đi xa cổng.": "Past the chalk line Tuat's legs grow heavy, and soon they turn to stone. Don't let anyone lure or drag it from the gate.",
      "Đầy một vạch nộ là Tuất tru một tiếng. Trong làng có nhà thắp đuốc chạy ra.": "One full rage bar and Tuat howls. Someone in the village lights a torch and comes running.", "Đủ hai vạch nộ thì cả làng cùng thắp đuốc, sáng rực đầu ngõ.": "Two full bars and the whole village lights up, bright to the end of the lane.",
      "Ông Ba Bị": "Old Three Sacks", "Ba bị chín quai": "Three sacks, nine straps", "Ông nhặt trẻ lạc bỏ vào bị. Lúc ông mở miệng bị hút tới, cắn trúng ba cái là giật được. Mấy đứa nhỏ sẽ chạy ra giữ cổng giùm.": "He gathers lost children into his sacks. When he opens one to suck you in, three bites will snatch it. The kids run out and help guard the gate.",
      "Đuốc Quân Trời": "Heaven's Torchbearers", "Lính tới bắt chó đi": "Soldiers come for the dog", "Họ không đánh, họ kéo. Bị ba sợi thừng quàng vào thì bấm J ba lần để cắn đứt. Đứt hết là cả đội ngã ngửa.": "They don't strike, they drag. When three ropes catch you, press J three times to bite through. Cut them all and the whole squad falls flat.",
      "Cánh Cổng": "The Gate", "Cánh cổng khép hờ": "The gate left ajar", "Thanh máu của nó là cái đồng hồ, cổng còn mở thì kim mới chạy. Cắn cho cổng mở ra. Cổng sắp sập thì đứng sát vào mà hoá đá.": "Its health bar is a clock that runs only while the gate is open. Bite to push it wide. When it's about to slam, stand close and turn to stone.",
      "Mở miệng bị": "Open sack", "Vung bị": "Sack swing", "Ném bị": "Sack toss", "Mười hai con mắt": "Twelve eyes", "Đuổi bắt": "Chase", "Núp bụi tre": "Behind the bamboo", "Ba sợi thừng": "Three ropes", "Thòng lọng": "Lasso", "Gạt đuốc": "Torch sweep", "Dàn hàng": "Marching line", "Ném đuốc": "Torch toss", "Xông vào": "Charge", "Sập cổng": "Slam", "Gió đêm": "Night wind", "Lá bay": "Flying leaves", "Quật then": "Crossbar swing", "Ngói rơi": "Falling tiles",
      "Cổng làng vừa sập tối. Có con chó đá ngồi đó từ hồi nào không ai nhớ, rêu mọc xanh cả lưng.": "Night has just fallen at the village gate. A stone dog has sat there longer than anyone recalls, its back green with moss.",
      "Sổ Trời ghi nó quên khoá cổng. Nó gật: tại mình mở cổng. Rồi nó lại ngó ra đường, nơi có người vác ba cái bị đi tới.": "Heaven's Ledger says it forgot to lock up. It nods: I opened the gate. Then it looks down the road, where a man with three sacks is coming.",
      "Ba cái bị xẹp lép. Mấy đứa nhỏ ngồi quanh chân cổng, đứa nào cũng đòi được giữ cổng tiếp.": "All three sacks lie flat. The children sit around the gate, every one of them asking to stand guard a little longer.",
      "Ông Ba Bị có mười hai con mắt, mười một con nhắm. Con còn lại thấy một đứa ra cổng đêm đó. Nó đâu có lạc, ông nói.": "Old Three Sacks has twelve eyes, eleven of them shut. The last one saw a child leave that night. That one wasn't lost, he says.",
      "Đêm đó quân Trời cầm đuốc tới bắt con chó gác cổng. Giờ họ lại tới, vẫn chừng ấy bó đuốc.": "That night Heaven's soldiers came with torches to take the guard dog away. Now they come again, with just as many torches.",
      "Họ không đánh. Họ quàng thừng rồi kéo. Tuất không sợ đau, nó chỉ sợ rời cái cổng.": "They don't strike. They throw ropes and pull. Tuat isn't afraid of pain, only of leaving the gate.",
      "Thừng đứt hết. Đội trưởng ngồi bệt giữa đường, hỏi sao nó không chịu đi cho xong.": "Every rope is cut. The captain sits down in the road and asks why it won't just come and be done with it.",
      "Tuất nói bạn mình chưa về. Mình đi rồi thì ai mở cổng cho bạn. Ông đội trưởng cắm lại cho nó một bó đuốc.": "Tuat says its friend isn't back yet. If I go, who opens the gate? The captain leaves it a torch, planted by the road.",
      "Đường vắng hết người. Chỉ còn cánh cổng Tuất khép hờ đêm đó, bị gió đẩy vào từng chút.": "The road is empty now. There is only the gate Tuat left ajar that night, and the wind nudging it shut.",
      "Để nó đóng lại thì khỏi phải đợi nữa, khỏi mệt nữa. Tuất kê vai vào, đẩy cho nó mở ra.": "Let it close, and there is no more waiting, no more being tired. Tuat puts a shoulder to it and pushes it open.",
      "Từ ngoài đường có người đi qua cổng vào làng. Đá trên lưng Tuất nứt ra, nó chồm tới mừng.": "Someone walks in from the road, through the gate. The stone on Tuat's back cracks, and it leaps up to say hello.",
      "Bữa đó bạn ôm một hộp bánh, nói về thăm bà một lát thôi. Tuất hứa đợi. Nó đợi thiệt.": "That night its friend had a box of cakes, off to see Granny for just a little while. Tuat promised to wait. So it did.",
      "Trời vừa sập tối. Con chó đá vẫn ngồi trước cổng làng.": "Night has just fallen. The stone dog still sits by the village gate.", "Rêu trên lưng nó khẽ động. Có người tới.": "The moss on its back stirs. Someone's coming.", "Đứa nào đi lạc thì vô bị ta ngủ.": "Lost little ones can sleep in my sack.", "Làng này không ai lạc hết. Về đi ông.": "No one's lost here. Go home, sir.",
      "Đuốc sáng rực cả con đường, từng hàng, từng hàng.": "Torches light up the whole road, row after row.", "Đi theo chúng ta. Lên Trời mà khai.": "Come with us. Tell it to Heaven.", "Họ không rút gươm. Họ tháo thừng ra.": "They don't draw swords. They uncoil ropes.", "Không được. Mình đang đợi bạn.": "I can't. I'm waiting for a friend.",
      "Không còn ai trên đường. Chỉ có gió.": "No one left on the road. Only the wind.", "Cánh cổng khép hờ nhích vào, kêu một tiếng cót két.": "The gate left ajar inches inward with a creak.", "Đóng lại thì khỏi đợi nữa. Ngủ được rồi.": "Let it close and the waiting's over. Time to sleep.", "Chưa đâu. Còn một người nữa.": "Not yet. There's one more.",
      "Ba cái bị xẹp lép. Tụi nhỏ xúm lại quanh cổng.": "Three flat sacks. The kids crowd around the gate.", "Đêm đó ta thấy một đứa ra cổng. Nó đâu có lạc.": "I saw one leave that night. That one wasn't lost.", "Dạ. Bạn mình đó. Bạn đi chút rồi về.": "No, sir. That's my friend. Back in a bit.",
      "Ba sợi thừng đứt. Cả đội quân ngồi bệt xuống đường.": "Three ropes snap. The whole squad sits down hard.", "Khai một câu rồi nghỉ. Sao cứng đầu vậy?": "Say one word and rest. Why so stubborn?", "Mình đi rồi thì ai mở cổng cho bạn?": "If I go, who opens the gate for my friend?",
      "Tớ về thăm bà một lát.": "I'm off to see Granny. Won't be long.", "Về mau nha. Tớ đợi.": "Hurry back. I'll wait.", "Ai mở cổng?": "Who opened the gate?", "Bạn tôi chưa về.": "My friend's not back yet.", "Cái đuôi vẫy chậm dần, rồi thôi. Rêu mọc lên.": "The tail wags slower, then stops. Moss grows.",
      "Rồi có người từ ngoài đường đi vào, qua cánh cổng mở.": "Then someone walks in from the road, through the open gate.", "Sao cậu về trễ vậy?": "What took you so long?", "Cánh sen thứ mười một nở. Còn hai cánh nữa.": "The eleventh lotus petal opens. Two more to go.",
      "Ba cái bị trống không": "Three empty sacks", "Thừng đứt hết rồi": "Every rope is cut", "Cổng vẫn mở": "The gate is still open", "Đợi tới cùng": "Waited It Out", "Đi hết chương Tuất trong Hành trình": "Finish Tuat's chapter in Journey" },
  });
})(typeof self !== "undefined" ? self : this);
