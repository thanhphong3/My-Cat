/* Chương 2, Sửu: "Đi vòng cho mát". Trâu cày mãi một vòng tròn vì nghĩ tại mình đi chậm nên trời sáng trễ.
   Vai: nặng, chậm, không né mà ghì chân chịu đòn rồi húc trả. Lời nguyền: chân cứ bị kéo thành vòng, buông tay ra là tự đi vòng. Hết chương thì đi thẳng được.
   Tệp này là mẫu cho các chương sau: xem giap.js để biết từng mục dùng làm gì. */
(function (root) {
  const G = typeof module !== "undefined" ? require("../giap.js") : root.HGiap, hyp = Math.hypot, { H } = G;
  G.them({
    id: "suu", vai: "trau", ten: "Sửu", mau: "#8fc7a4",
    /* ---- vai người chơi */
    V: { ten: "Trâu", con: "Sửu", v: 8.8, nhay: [10.6, 9.2], ne: { v: 0, d: .62, iv: .40, cho: .42 }, gam: 0,
      cao: [{ d: .36, h: .14, dmg: 17, the: 3.2 }, { d: .36, h: .14, dmg: 17, the: 3.2 }, { d: .54, h: .22, dmg: 36, the: 8, nang: true }, { d: .50, h: .16, dmg: 72, the: 17, nang: true }, { d: .44, h: .14, dmg: 34, the: 8, nang: true }],
      dau(A, m) { m.vongT = 0; },
      truoc(A, m, inp, dt) {      // lời nguyền: hướng đi lệch dần thành vòng; đứng yên một lúc thì chân tự bước
        if (A.giai || A.tuong) return inp; const il = hyp(inp.x, inp.y); if (il > .15) { m.vongT = Math.min(1, (m.vongT || 0) + dt * 1.4); return H.xoay(inp, .42 * m.vongT); }
        m.vongT = Math.max(-1.2, (m.vongT > 0 ? 0 : m.vongT || 0) - dt); if (m.vongT > -.6 || m.nap || m.st !== "di") return inp; const [x, y] = G.K.dir(m.a + 1.35 * dt); return { x: x * .34, y: y * .34 };
      },
      phim(A, m, k, free) {
        if (k === "L") { if (m.cdNe > 0 || !(free || m.st === "cao")) return false; H.ne(A, "ghi", this.ne.d, this.ne.iv, this.ne.cho); m.vx *= .2; m.vy *= .2; m.z = 0; m.nhay = 0; return true; }
        if (k === "K2" && free && m.cdBan <= 0) { const f = A.focus; m.sen -= A.giaSen; m.a = G.K.ang(f.x - m.x, f.y - m.y); H.vao(A, "phi", .95, { chay: 0, iv: Math.max(m.iv, .25), cdBan: 1, vz: 0 }); A.emit("ban", true); return true; }
        return false;
      },
      st: {
        /** ghì chân: đứng chịu đòn */
        ghi(A, m, dt) { m.ghi = .1; const f = Math.exp(-dt * 14); m.vx *= f; m.vy *= f; m.x += m.vx * dt; m.y += m.vy * dt; m.z = 0; if (m.t >= m.d) H.xong(A); },
        /** lấy đà húc thẳng: chạy càng dài càng đau */
        phi(A, m, dt) { const v = 12 + 34 * Math.min(1, m.t * 2), [x, y] = G.K.dir(m.a); m.vx = x * v; m.vy = y * v; m.x += m.vx * dt; m.y += m.vy * dt; m.chay += v * dt; m.z = 0; if (H.quanh(A, 1.5, 46 + 4.2 * Math.min(14, m.chay), 11 + .5 * Math.min(14, m.chay), { k: "phi", loai: "chuong", sen: 0, chi: m.chay > 9 })) { A.b.bihuc = A.t; m.iv = Math.max(m.iv, .35); m.vx = -x * 7; m.vy = -y * 7; m.vz = 5; m.z = .02; H.xong(A); return; } if (m.t >= m.d || hyp(m.x, m.y) > G.K.RA - .3) { m.vx *= .3; m.vy *= .3; H.xong(A); } },
      },
      /** đang ghì chân thì đòn nào cũng chỉ sứt nhẹ, và húc trả được ngay */
      chiu(A, dmg) { const m = A.m; if (m.st !== "ghi" || m.iv > 0) return dmg; m.hp = Math.max(A.tap ? 1 : 0, m.hp - Math.max(1, Math.round(dmg * A.L.dmg * A.dau * .28))); if (m.hp <= 0) { m.hp = 1; return dmg; } A.dem.do = (A.dem.do || 0) + 1; m.phanNe = Math.max(m.phanNe, .9); m.iv = .35; A.stop = .05; A.emit("vaichieu", "do"); return false; },
      chu: { "Mặc Liên": "Sửu", "Mặc Liên kiệt sức": "Sửu kiệt sức", "Cào": "Húc", "Ném sen": "Hất bùn", "Né": "Ghì chân", "cào": "húc", "né": "ghì chân",
        "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J húc, K hất bùn (giữ để lấy đà húc thẳng), L ghì chân, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X húc, Y hất bùn, B ghì chân, RT tuyệt chiêu.",
        "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Trâu không né được mà chịu đòn giỏi. Chân nó cứ bị kéo thành vòng.", "ném sen, giữ để tung chưởng": "hất bùn, giữ để lấy đà húc thẳng",
        "CHƯỞNG SEN!": "HÚC THẲNG!", "TRẢM NGUYỆT!": "HÚC TRẢ!", "NÉ CHUẨN! CÀO NGAY!": "ĐỠ CHUẨN! HÚC NGAY!", "NÉ CHUẨN!": "ĐỠ CHUẨN!", "PHẢN ĐÒN!": "CHỌI SỪNG!", "LIÊN HOA PHÁO": "GỌI CẢ ĐÀN", "VẠN LIÊN TINH TRẢM": "TRÂU TRÀN QUA RUỘNG",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J ba lần để húc liền ba cú", "Bấm J ba lần để cào thành chuỗi": "Bấm J ba lần để húc liền ba cú", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để ghì chân đỡ", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để ghì chân đỡ",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để húc thẳng, chạy càng dài càng đau", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Ghì chân xong chạm J ngay để húc tới", "Né rồi bấm J ngay để lướt cào": "Ghì chân xong bấm J ngay để húc tới",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, húc ba cú rồi chạm J lần nữa để giậm xuống", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, húc ba cú rồi bấm J lần nữa để giậm xuống",
        "Cào liên hoàn": "Húc liên hoàn", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Ba cú liền nhau, cú thứ ba đau nhất.", "Tung chưởng": "Lấy đà húc thẳng", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ rồi thả để lao thẳng tới. Chạy càng dài càng đau, tốn một phần thanh sen.",
        "Lướt cào": "Húc tới", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Ghì chân xong húc ngay thì trâu bật tới rất nhanh.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, húc ba cú trên không, húc lần nữa để giậm xuống.", "Trảm nguyệt": "Húc trả", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Đỡ được đòn rồi húc ngay. Cú húc đau nhất của trâu.",
        "Phản đòn|chiêu": "Chọi sừng", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Húc đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Ghì chân đỡ", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Ghì chân đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là gọi được đàn trâu. Để dành hai vạch thì cả ruộng rung lên." } },
    nguyen: "Chân Sửu cứ bị kéo thành vòng. Muốn đi thẳng thì phải bẻ ngược lại.", tamCo: ["Gọi được đàn trâu chạy qua ruộng. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.", "Đủ hai vạch nộ thì đàn trâu tràn qua cả ruộng bậc thang."],
    /* ---- ba đối thủ. don: [tên trạng thái, tên hiển thị, 1 nếu phản đòn được]; kq: câu trên bảng thắng; chuan: [máu mất mỗi giây, phong độ] để xếp hạng */
    quai: {
      dieu: { ten: "Cậu Bé Thả Diều", phu: "Con trai Thần Gió", ta: "Gió diều thổi trâu văng khỏi bờ ruộng. Ghì chân lại, dây diều căng quá thì chính nó giật ngã cậu bé.", mau: "#ff9d6b", chuan: [100, 2.2], don: [["bo", "Diều bổ", 1], ["gio", "Gió diều"], ["sao", "Sáo diều"], ["day", "Dây diều"], ["la", "Lá bay"]] },
      hotinh: { ten: "Hồ Tinh", phu: "Cáo chín đuôi", ta: "Chín cái đuôi giả giọng người quen, kéo trâu rẽ sang hướng khác. Húc trúng con cáo thật thì mấy giọng kia im hết.", mau: "#ffc46b", chuan: [115, 2.4], don: [["vo", "Vồ", 1], ["duoi", "Quật đuôi", 1], ["lua", "Lửa cáo"], ["an", "Vòng ra sau", 1], ["goi", "Giả giọng"]] },
      traubun: { ten: "Trâu Bùn", phu: "Cái vòng cày đứng dậy", ta: "Nó chạy vòng, đuổi theo thì không bao giờ kịp. Cắt thẳng qua giữa vòng mà húc.", mau: "#b98a5a", chuan: [120, 2.4], don: [["huc", "Húc thẳng", 1], ["sung", "Hất sừng", 1], ["vong", "Chạy vòng"], ["giam", "Giậm chân", 1], ["bun", "Hất bùn"]] },
    },
    boss(K, M, H) {
      const { met, ke, nghi, dir, giu, clamp, wrap, turn } = K, gio = M.gio({ T: .8, S: 2.6, F: -11, r: 26, go: .7, theo: 1.2, dmg: 15 });
      const vong = (A, dt, c) => {      // Trâu Bùn chạy quanh ruộng, sau lưng để lại vệt bùn; ai đứng gần vành thì bị kéo trôi theo
        const b = A.b, m = A.m, R = 14.5, T = .7 * c.N, S = 5.6 + .7 * b.pha; if (!b.mo) { b.mo = true; b.fired = false; b.vong = A.rnd() < .5 ? 1 : -1; b.th = Math.atan2(b.y, b.x); b.rai = 0; ke(A, "bao", { don: "vong", loai: "vong" }); } b.k = clamp(c.u / T); const v = c.u < T ? 6 : 15.5 + 1.5 * b.pha; if (c.u >= T && !b.fired) { b.fired = true; ke(A, "ra", { don: "vong", loai: "vong" }); }
        const r = hyp(b.x, b.y), nr = K.lerp(r, R, 1 - Math.exp(-dt * 3)); b.th += b.vong * v / Math.max(6, nr) * dt; const px = b.x, py = b.y; b.x = Math.cos(b.th) * nr; b.y = Math.sin(b.th) * nr; b.ha = b.a = turn(b.a, K.ang(b.x - px, b.y - py), 14 * dt); b.toc = 2;
        if (c.u > T) { if ((b.rai -= dt) <= 0) { b.rai = .24; A.h.push({ id: ++A.id, k: "tron", x: px, y: py, r: 1.7, t: 0, T: .55, dmg: 9, src: "bun", cao: 1.2, by: true }); } if (c.D < 2.5 && m.z < 2 && A.hurtCat(17, b.x, b.y, "lao")) { if (b.st !== "vong") return; } const q = hyp(m.x, m.y); if (q > 4 && !(m.ghi > 0) && !A.giai) { const f = 3.4 * Math.min(1, (q - 4) / 8) * dt * b.vong; m.x += -m.y / q * f; m.y += m.x / q * f; } if (A.t - (b.bihuc ?? -9) < .1) { b.bihuc = -9; ke(A, "ngaq"); A.dem.cat = (A.dem.cat || 0) + 1; A.set("loang", 3); return; } } if (c.u > T + S) met(A, 1.2);
      };
      return {
        dieu: { hp: 3800, than: 1.35, r: 1.4, day: 1.7, R: 7, co: 0, than0: { x: 0, y: 7, z: 9 }, focus: A => ({ x: A.b.x, y: A.b.y, z: A.b.z + 1.35 }),
          parts(A) { const b = A.b, P = [{ x: b.x, y: b.y, z: b.z + 1.35, r: 1.4, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.4 : 1, k: "than" }]; if (b.st === "met" && b.dap) P.push({ x: b.kx, y: b.ky, z: .8, r: 1.6, m: 1.2, k: "dieu" }); return P; },
          khoi(A) { A.b.kx = 0; A.b.ky = 9; A.b.kz = 9; },
          /** con diều lượn trên đầu cậu bé: kx, ky, kz; phần hình vẽ dây nối từ tay tới đó */
          moi(A, dt) { const b = A.b, k = 1 - Math.exp(-dt * 2.2); if (b.st === "bo" && b.mk) { const w = clamp(b.k * 1.05); b.kx += (b.mk.x - b.kx) * (1 - Math.exp(-dt * 7)); b.ky += (b.mk.y - b.ky) * (1 - Math.exp(-dt * 7)); b.kz = K.lerp(b.kz, w > .7 ? .5 : 9.5, 1 - Math.exp(-dt * (w > .7 ? 16 : 5))); } else if (!(b.st === "met" && b.dap)) { b.dap = false; const s = A.t * .7; b.kx += (b.x + 3.4 * Math.sin(s) - b.kx) * k; b.ky += (b.y + 3 + 1.6 * Math.cos(s * 1.3) - b.ky) * k; b.kz += ((b.st === "choang" || b.st === "loang" ? 3 : 8.6 + .8 * Math.sin(s * 1.7)) - b.kz) * k; } },
          chon: (A, D, p) => [["bo", 3], ["gio", 2.6], ["sao", p > 1 || D < 8 ? 2 : .8], ["day", p > 1 ? 2 : .8], ["la", D > 7 ? 2.2 : 1]],
          don: { nghi: M.rinh({ giu: 8.5, v: 7.4, nhay: .8, nhip: .5, ngang: 2.4 }),
            /** diều đâm bổ xuống từng nhát, nhát cuối cắm xuống bùn */
            bo(A, dt, c) { const b = A.b, m = A.m, so = b.pha + 1, T = (b.n ? .82 : 1.05) * c.N; b.k = c.u / T; b.ha = b.a = turn(b.a, c.to, 6 * dt); if (!b.mk) { b.mk = K.dam(A, m.x, m.y, 3, T, 16, "dam", b.n === so - 1 ? 9 : 0, 2.8); ke(A, "bao", { don: "bo", loai: "dam" }); } if (c.u < T * .5) { const k = 1 - Math.exp(-dt * 6), q = giu({ x: m.x, y: m.y }, 19); b.mk.x += (q.x - b.mk.x) * k; b.mk.y += (q.y - b.mk.y) * k; } if (c.u >= T) { b.mk = null; b.kz = .4; ke(A, "ra", { don: "bo", loai: "dam", to: b.n === so - 1 }); if (++b.n < so) b.t = 0; else { met(A, 1.7); b.dap = true; } } },
            /** gió diều đẩy trâu ra mép ruộng. Ghì chân đủ lâu thì dây diều căng hết cỡ, giật cậu bé ngã */
            gio(A, dt, c) { const b = A.b, m = A.m; if (c.u < dt * 1.5) b.cang = 0; if (b.fired && b.trongGio && m.ghi > 0) { b.cang += dt; if (b.cang > (A.giai ? .45 : .62)) { b.cang = 0; A.dem.giat = (A.dem.giat || 0) + 1; ke(A, "giat"); A.hurtBoss(60, 20, b.x, b.y, 1.4, { nang: true, k: "phandon", sen: 14 }); if (b.st === "gio") A.set("loang", 2.7); return; } } gio(A, dt, c); },
            sao: M.song({ T: .75, n: p => 1 + p, nhip: .68, dmg: 12 }), day: M.net({ T: .6, n: p => 3 + 2 * p, w: .6, dmg: 12, src: "day", nhip: .3, Tb: 1.05 }), la: M.dan({ kieu: "la", dot: p => 1 + p, q: p => 4 + p, goc: .26, v: 11.5, dmg: 9 }) } },
        hotinh: { hp: 4200, than: 1.5, r: 1.7, day: 2.1, R: 8, co: 1, than0: { x: 0, y: 7, z: 7 },
          parts(A) { const b = A.b, P = b.an > .6 ? [] : [{ x: b.x, y: b.y, z: b.z + 1.5, r: 1.7, m: b.st === "choang" ? 1.6 : b.st === "met" || b.st === "loang" ? 1.35 : 1, k: "than" }]; for (const a of A.ao) if (!a.het) P.push({ x: a.x, y: a.y, z: 1.2, r: 1.1, m: 1, k: "ao" }); return P; },
          /** đang giả giọng: húc trúng cái đuôi giả thì nó tan, húc trúng cáo thật thì cả bọn im */
          trung(A, dmg, o, x, y) { const b = A.b; if (b.st !== "goi" || !A.ao.length) return dmg; let g = null, d0 = hyp(b.x - x, b.y - y) - .6; for (const a of A.ao) if (!a.het) { const d = hyp(a.x - x, a.y - y); if (d < d0) { d0 = d; g = a; } } if (g) { g.het = true; ke(A, "tatao", { x: g.x, y: g.y, z: 1.2 }); return false; } A.dem.that = (A.dem.that || 0) + 1; ke(A, "lodien"); A.set("loang", 2.6); return dmg * 1.6; },
          chon: (A, D, p) => [["vo", D > 6 ? 3 : 1.6], ["duoi", D < 8 ? 3 : 1], ["lua", 2.2], ["an", p > 1 ? 2.2 : 0], ["goi", p > 1 ? 2.6 : 1.4]],
          don: { nghi: M.rinh({ giu: 5.4, v: 8.4, ngang: 3 }), vo: M.lao({ T: .9, v: 24, w: 1.5, dmg: 16, met: 1.3 }), duoi: M.quat({ T: .8, T2: .5, r: 6.8, go: 1.2, dmg: 14, n: p => p, met: 1.1 }), lua: M.dan({ kieu: "luacao", dot: p => 1 + p, q: p => 4 + p, tron: true, v: 7.5, duoi: 1.3, cham: 6.4, L: 3, dmg: 10, nhip: .8, met: .8 }), an: M.an({ n: p => p - 1, dmg: 15 }),
            goi(A, dt, c) {      // các đuôi giả đứng thành vòng gọi trâu; mỗi cái kéo trâu về phía nó một ít
              const b = A.b, m = A.m, T = .7 * c.N, S = 5.4; b.k = clamp(c.u / T); if (!A.ao.length && !b.fired) { const so = 2 + b.pha, a0 = A.rnd() * 6.28, that = Math.floor(A.rnd() * (so + 1)); for (let i = 0; i <= so; i++) { const a = a0 + i * 6.283 / (so + 1), q = giu({ x: m.x * .4 + Math.cos(a) * 9, y: m.y * .4 + Math.sin(a) * 9 }, 17.5); if (i === that) { b.x = q.x; b.y = q.y; } else A.ao.push({ x: q.x, y: q.y, g: i, t: 0 }); } ke(A, "bao", { don: "goi", loai: "goi" }); }
              b.ha = b.a = turn(b.a, c.to, 6 * dt); if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "ra", { don: "goi", loai: "goi" }); } for (const a of A.ao) if (!a.het) { a.t += dt; const dx = a.x - m.x, dy = a.y - m.y, d = hyp(dx, dy) || 1; if (!(m.ghi > 0) && d < 13) { const f = 1.5 * dt; m.x += dx / d * f; m.y += dy / d * f; } if (d < 1.6 && m.z < 2) { a.het = true; ke(A, "tatao", { x: a.x, y: a.y, z: 1.2 }); if (A.hurtCat(13, a.x, a.y, "duoigia") && b.st !== "goi") return; } }
              if (c.u > T + S || !A.ao.some(a => !a.het)) met(A, A.ao.some(a => !a.het) ? .8 : 1.8); } } },
        traubun: { hp: 4500, than: 1.8, r: 2, day: 2.6, R: 9, co: 2, vaoKieu: "troi", than0: { x: 0, y: 7, z: 7 },
          chon: (A, D, p) => [["huc", D > 7 ? 3 : 1.4], ["sung", D < 7 ? 3 : .6], ["vong", p > 1 ? 3 : 2], ["giam", 1.8], ["bun", p > 1 ? 2 : .8]],
          don: { nghi: M.rinh({ giu: 5, v: 6.8, quay: 3 }), huc: M.lao({ T: 1.05, v: 26, w: 2, dmg: 19, met: 1.2, tuong: 2.4 }), sung: M.quat({ T: .9, T2: .6, r: 6.2, go: 1, dmg: 17, n: p => Math.min(2, p), met: 1.2 }), vong, giam: M.dam({ T0: .4, T: .9, r: 3.6, h: 4.4, dmg: 17, n: p => p }), bun: M.mua({ T: .6, n: p => 4 + 3 * p, src: "bun", r: 2, dmg: 11 }) } },
      };
    },
    /* ---- truyện. cap: học được cấp tuyệt chiêu; sen: cánh sen thứ mấy nở */
    chuong: [
      { quai: "dieu", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
        truoc: ["Quá nửa đêm, sương xuống ruộng bậc thang. Sửu cày mãi một vòng tròn, cày sâu tới mức nước đọng lại thành hồ.", "Sổ Trời ghi nó cõng hạt sao đi lạc. Nó gật: tại tui đi chậm nên trời sáng trễ. Ngoài bờ ruộng có tiếng sáo diều."],
        sau: ["Dây diều đứt. Cậu bé ngồi bệt xuống bùn, hỏi trâu có giận không. Sửu nằm xuống cho cậu trèo lên lưng.", "Cậu nghịch quạt của cha, làm bay mất nồi cháo của người ta nên phải xuống đây. Cậu chỉ cho Sửu cách gọi cả đàn."] },
      { quai: "hotinh", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
        truoc: ["Hồ Tinh bảo cái hồ này là của nó, chỗ nó nằm sụp xuống mà thành. Sửu cãi: của tui, tui cày ra mà.", "Chín cái đuôi giả chín giọng người quen. Giọng nào cũng gọi Sửu rẽ sang một hướng."],
        sau: ["Hồ Tinh cụp đuôi lại cười. Nó lấy nửa hồ thôi, nửa kia để trâu nằm cho mát.", "Nó kể đêm ấy có hạt sao đi qua hồ, mười hai người chuyền tay nhau. Tới tay trâu thì hạt sao đi lâu lắm."] },
      { quai: "traubun", mo: { sen: 2 }, so: { mau: 1, dmg: 1 },
        truoc: ["Cái vòng cày dưới chân đứng dậy, thành một con trâu bằng bùn. Nó chạy vòng quanh, đều như chân Sửu mọi đêm.", "Đuổi theo thì không bao giờ kịp. Mà đường thẳng thì Sửu biết. Lâu nay nó vẫn biết."],
        sau: ["Vòng cày đứt một chỗ. Sửu đi một đường thẳng về nhà, lần đầu tiên từ đêm đó. Chân không còn bị kéo nữa.", "Ngôi chùa giữa hồ đánh một tiếng chuông, có người thắp đèn. Sửu đứng nghe hết tiếng rồi mới đi tiếp."] }],
    mo: {
      dieu: { moc: [0, 4.6, 8.8, 12.6, 16.8], loi: [[.5, 4.2, "Quá nửa đêm. Sửu vẫn cày, một vòng, rồi một vòng nữa."], [5, 8.4, "Tại tui đi chậm nên trời sáng trễ.", 1], [9.2, 12.2, "Trên trời sương có tiếng sáo diều."], [13.2, 16.2, "Trâu ơi, đi chỗ khác cho tui thả diều!", 1]] },
      hotinh: { moc: [0, 4.4, 8.4, 12.6, 16.8], loi: [[.5, 4, "Hồ Tinh nằm vắt đuôi trên mặt nước, coi như nhà mình."], [4.9, 8, "Hồ này của ta. Ta nằm sụp mà thành.", 1], [8.9, 12, "Của tui. Tui cày ra mà.", 1], [13, 16.3, "Chín cái đuôi quay lại, nói bằng chín giọng người quen."]] },
      traubun: { moc: [0, 4.6, 8.6, 12.6, 17], loi: [[.5, 4.2, "Sửu dừng lại nghỉ. Cái vòng cày thì không dừng."], [5, 8.2, "Bùn dựng lên thành lưng, thành sừng, thành bốn chân."], [9, 12.2, "Nó chạy đúng cái vòng của Sửu, bước nào cũng khớp."], [13.6, 16.4, "Tui biết đường thẳng mà.", 1]] },
    },
    hau: {
      dieu: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Dây diều đứt. Con diều bay luôn, cậu bé ngồi bệt xuống bùn."], [5, 8.4, "Trâu có giận tui hông?", 1], [9.6, 13.3, "Sửu nằm xuống, chìa cái lưng ra cho cậu trèo lên."]] },
      hotinh: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Chín cái đuôi cụp lại, chín cái giọng im bặt."], [5, 8.5, "Thôi, nửa hồ của ta, nửa kia ngươi nằm.", 1], [9.6, 13.2, "Đêm ấy có hạt sao đi qua đây. Tới tay trâu thì nó đi lâu lắm.", 1]] },
    },
    phim: { traubun: { moc: [0, 4.6, 9.4, 14.8, 20, 24.8], loi: [
      [0.5, 4.2, "Trâu Bùn tan ra. Cái vòng cày đứt một chỗ."],
      [5, 8.8, "Tui đâu có đi lạc. Tui biết đường mà.", 1],
      [9.8, 12, "Vậy sao trâu đi vòng?", 1],
      [12.6, 14.6, "Tại có người rủ.", 1],
      [15.3, 19.6, "Cánh sen thứ hai nở. Còn mười cánh nữa."],
      [20.4, 22.4, "Sửu đi một đường thẳng về nhà."],
      [22.6, 24.4, "Mát rồi. Về thôi.", 1]] } },
    ketq: { dieu: "Dây diều đứt rồi", hotinh: "Chín cái giọng im bặt", traubun: "Vòng cày đứt một chỗ" },
    thanhtich: [{ id: "suu", ten: "Đi thẳng một đường", ta: "Đi hết chương Sửu trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "traubun" }],
    /* mặt ở góc màn hình (game.js, veMat) và tiếng, chữ báo riêng (game.js, tiengGiap) */
    hinh: [["p", [[-10, 9], [-21, 13], [-23, 25], [-16, 19], [-6, 15]], "#b9ab9f", 1], ["p", [[12, 7], [23, 6], [21, -1], [12, 1]], "#6d6878", 1], ["d", 0, 3, 15, "#7f7a8c"], ["d", 0, -8, 10.5, "#cdb4b0"], ["d", 4, -8, 2, "#3a2a30", 1], ["m", 7, 5, 3.4, "#1c1520", 1], ["p", [[-3, 21], [3, 21], [5, 13], [0, 8], [-5, 13]], "#2b2530"]],
    su: { "bao.gio": { tieng: [["ne", .9, .5]], nhac: "GHÌ CHÂN! Bấm L" }, "bao.goi": { tieng: [["hien", .8, .8]], nhac: "Cái nào không sáng đầu mới là cáo thật" }, "bao.vong": { tieng: [["damda", .8, .6]], nhac: "Giữ K rồi húc thẳng vào nó" },
      giat: { tieng: [["cao2", 1, 1.6], ["dap", .8, .9]], giai: "GIẬT NGƯỢC!" }, tatao: { tieng: [["truot", .8, 1.2], ["hien", .5, 1.3]] }, lodien: { tieng: [["choang", .9, .9]], giai: "ĐÚNG CÁO THẬT!" }, ngaq: { tieng: [["songda", 1, .7], ["choang", .9, .8]], giai: "ĐỨT VÒNG!" },
      "vai.ghi": { tieng: [["damda", .8, .9]] }, "vai.phi": { tieng: [["laotoi", .9, 1]] }, "vai.do": { tieng: [["trungnang", .6, 1.3]] } },
    nhac: { dieu: "ly", hotinh: "buom", traubun: "cua" },
    en: {
      "GHÌ CHÂN! Bấm L": "BRACE! Press L", "Cái nào không sáng đầu mới là cáo thật": "The one whose tip does not glow is the real fox", "Giữ K rồi húc thẳng vào nó": "Hold K, then charge straight at it", "GIẬT NGƯỢC!": "YANKED BACK!", "ĐÚNG CÁO THẬT!": "THE REAL FOX!", "ĐỨT VÒNG!": "CIRCLE BROKEN!",
      "Sửu": "Suu", "Trâu": "Ox", "Sửu kiệt sức": "Suu is worn out", "Húc": "Butt", "Hất bùn": "Mud", "Ghì chân": "Brace", "húc": "butt", "ghì chân": "brace",
      "Chạm chỗ trống rồi kéo để chạy. J húc, K hất bùn (giữ để lấy đà húc thẳng), L ghì chân, ⤒ nhảy.": "Touch an empty spot and drag to run. J butts, K flings mud (hold to charge straight), L braces, ⤒ jumps.", "Tay cầm: cần trái chạy, A nhảy, X húc, Y hất bùn, B ghì chân, RT tuyệt chiêu.": "Gamepad: left stick runs, A jumps, X butts, Y flings mud, B braces, RT ultimate.",
      "Trâu không né được mà chịu đòn giỏi. Chân nó cứ bị kéo thành vòng.": "The ox can't dodge, but it can take a hit. Its feet keep pulling it into a circle.", "hất bùn, giữ để lấy đà húc thẳng": "fling mud, hold to charge straight",
      "HÚC THẲNG!": "STRAIGHT CHARGE!", "HÚC TRẢ!": "BUTT BACK!", "ĐỠ CHUẨN! HÚC NGAY!": "PERFECT BRACE! BUTT NOW!", "ĐỠ CHUẨN!": "PERFECT BRACE!", "CHỌI SỪNG!": "HORNS LOCKED!", "GỌI CẢ ĐÀN": "CALL THE HERD", "TRÂU TRÀN QUA RUỘNG": "HERD ACROSS THE FIELDS",
      "Chạm J ba lần để húc liền ba cú": "Tap J three times for a triple butt", "Bấm J ba lần để húc liền ba cú": "Press J three times for a triple butt", "Chạm L khi vùng đỏ sắp đầy để ghì chân đỡ": "Tap L as the red zone fills to brace", "Bấm L khi vùng đỏ sắp đầy để ghì chân đỡ": "Press L as the red zone fills to brace",
      "Giữ K rồi thả để húc thẳng, chạy càng dài càng đau": "Hold K, then let go to charge. Longer runs hit harder", "Ghì chân xong chạm J ngay để húc tới": "Brace, then tap J to burst forward", "Ghì chân xong bấm J ngay để húc tới": "Brace, then press J to burst forward",
      "Nhảy, húc ba cú rồi chạm J lần nữa để giậm xuống": "Jump, butt three times, then tap J again to stomp", "Nhảy, húc ba cú rồi bấm J lần nữa để giậm xuống": "Jump, butt three times, then press J again to stomp",
      "Húc liên hoàn": "Triple butt", "Ba cú liền nhau, cú thứ ba đau nhất.": "Three in a row. The third hits hardest.", "Lấy đà húc thẳng": "Straight charge", "Giữ rồi thả để lao thẳng tới. Chạy càng dài càng đau, tốn một phần thanh sen.": "Hold and let go to run straight at the boss. Longer runs hit harder. Costs some lotus.",
      "Húc tới": "Burst butt", "Ghì chân xong húc ngay thì trâu bật tới rất nhanh.": "Butt right after bracing and the ox springs forward.", "Nhảy, húc ba cú trên không, húc lần nữa để giậm xuống.": "Jump, butt three times in the air, then once more to stomp down.", "Húc trả": "Butt back", "Đỡ được đòn rồi húc ngay. Cú húc đau nhất của trâu.": "Block a hit, then butt at once. The ox's hardest hit.",
      "Chọi sừng": "Lock horns", "Húc đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Butt just as a melee hit lands. No damage taken, and the boss is stunned sooner.", "Ghì chân đỡ": "Brace", "Ghì chân đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Brace just as a hit lands. Time slows, and you gain lotus and rage.",
      "Đầy một vạch nộ là gọi được đàn trâu. Để dành hai vạch thì cả ruộng rung lên.": "One full rage bar calls the herd. Save two and the whole field shakes.", "Chân Sửu cứ bị kéo thành vòng. Muốn đi thẳng thì phải bẻ ngược lại.": "Suu's feet keep pulling into a circle. Steer against it to walk straight.",
      "Gọi được đàn trâu chạy qua ruộng. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.": "Call a herd to run across the field. Fill one rage bar, then press the ultimate button.", "Đủ hai vạch nộ thì đàn trâu tràn qua cả ruộng bậc thang.": "With two full bars the herd pours over every terrace.",
      "Cậu Bé Thả Diều": "The Kite Boy", "Con trai Thần Gió": "Son of the Wind God", "Gió diều thổi trâu văng khỏi bờ ruộng. Ghì chân lại, dây diều căng quá thì chính nó giật ngã cậu bé.": "The kite's wind blows the ox off the field. Brace until the string goes tight, and it yanks the boy down.",
      "Hồ Tinh": "The Fox Spirit", "Cáo chín đuôi": "Nine-tailed fox", "Chín cái đuôi giả giọng người quen, kéo trâu rẽ sang hướng khác. Húc trúng con cáo thật thì mấy giọng kia im hết.": "Its nine tails mimic familiar voices and pull the ox aside. Butt the real fox and the voices stop.",
      "Trâu Bùn": "The Mud Ox", "Cái vòng cày đứng dậy": "The furrow that stood up", "Nó chạy vòng, đuổi theo thì không bao giờ kịp. Cắt thẳng qua giữa vòng mà húc.": "It runs in circles and you will never catch it from behind. Cut straight across the middle and charge.",
      "Diều bổ": "Kite dive", "Gió diều": "Kite wind", "Sáo diều": "Kite flute", "Dây diều": "Kite string", "Lá bay": "Flying leaves", "Quật đuôi": "Tail lash", "Lửa cáo": "Foxfire", "Vòng ra sau": "Slip behind", "Giả giọng": "False voices", "Húc thẳng": "Straight charge", "Hất sừng": "Horn toss", "Chạy vòng": "Circling run",
      "Quá nửa đêm, sương xuống ruộng bậc thang. Sửu cày mãi một vòng tròn, cày sâu tới mức nước đọng lại thành hồ.": "Past midnight, mist settles on the terraced fields. Suu plows one circle, over and over, so deep that it fills into a lake.",
      "Sổ Trời ghi nó cõng hạt sao đi lạc. Nó gật: tại tui đi chậm nên trời sáng trễ. Ngoài bờ ruộng có tiếng sáo diều.": "Heaven's Ledger says it got lost carrying the star seed. It nods: dawn was late because I'm slow. A kite flute hums nearby.",
      "Dây diều đứt. Cậu bé ngồi bệt xuống bùn, hỏi trâu có giận không. Sửu nằm xuống cho cậu trèo lên lưng.": "The kite string snaps. The boy flops down in the mud and asks if the ox is angry. Suu lies down so he can climb on.",
      "Cậu nghịch quạt của cha, làm bay mất nồi cháo của người ta nên phải xuống đây. Cậu chỉ cho Sửu cách gọi cả đàn.": "He played with his father's fan, blew away someone's porridge and got sent down here. He shows Suu how to call the herd.",
      "Hồ Tinh bảo cái hồ này là của nó, chỗ nó nằm sụp xuống mà thành. Sửu cãi: của tui, tui cày ra mà.": "The Fox Spirit says the lake is hers: it sank where she lay. Suu argues: it's mine, I plowed it.",
      "Chín cái đuôi giả chín giọng người quen. Giọng nào cũng gọi Sửu rẽ sang một hướng.": "Nine tails speak in nine familiar voices. Each one calls Suu to turn a different way.",
      "Hồ Tinh cụp đuôi lại cười. Nó lấy nửa hồ thôi, nửa kia để trâu nằm cho mát.": "The Fox Spirit folds her tails and laughs. She'll take half the lake and leave the other half for the ox to cool off in.",
      "Nó kể đêm ấy có hạt sao đi qua hồ, mười hai người chuyền tay nhau. Tới tay trâu thì hạt sao đi lâu lắm.": "She says a star seed crossed the lake that night, passed along by twelve. With the ox, it took a very long time.",
      "Cái vòng cày dưới chân đứng dậy, thành một con trâu bằng bùn. Nó chạy vòng quanh, đều như chân Sửu mọi đêm.": "The furrow underfoot stands up as an ox made of mud. It runs its circle as steadily as Suu does every night.",
      "Đuổi theo thì không bao giờ kịp. Mà đường thẳng thì Sửu biết. Lâu nay nó vẫn biết.": "Chasing it will never work. But Suu knows the straight way. It has known all along.",
      "Vòng cày đứt một chỗ. Sửu đi một đường thẳng về nhà, lần đầu tiên từ đêm đó. Chân không còn bị kéo nữa.": "The furrow breaks open in one place. Suu walks straight home for the first time since that night. Nothing pulls at its feet.",
      "Ngôi chùa giữa hồ đánh một tiếng chuông, có người thắp đèn. Sửu đứng nghe hết tiếng rồi mới đi tiếp.": "The temple in the middle of the lake rings once, and someone lights a lamp. Suu listens to the end before walking on.",
      "Quá nửa đêm. Sửu vẫn cày, một vòng, rồi một vòng nữa.": "Past midnight, Suu is still plowing. One circle, then another.", "Tại tui đi chậm nên trời sáng trễ.": "Dawn was late because I'm slow.", "Trên trời sương có tiếng sáo diều.": "A kite flute hums in the mist.", "Trâu ơi, đi chỗ khác cho tui thả diều!": "Hey, ox! Move, I'm flying my kite here!",
      "Hồ Tinh nằm vắt đuôi trên mặt nước, coi như nhà mình.": "The Fox Spirit drapes her tails on the water, right at home.", "Hồ này của ta. Ta nằm sụp mà thành.": "This lake is mine. It sank where I lay.", "Của tui. Tui cày ra mà.": "It's mine. I plowed it.", "Chín cái đuôi quay lại, nói bằng chín giọng người quen.": "Nine tails turn around and speak in nine familiar voices.",
      "Sửu dừng lại nghỉ. Cái vòng cày thì không dừng.": "Suu stops to rest. The furrow does not.", "Bùn dựng lên thành lưng, thành sừng, thành bốn chân.": "Mud rises into a back, horns and four legs.", "Nó chạy đúng cái vòng của Sửu, bước nào cũng khớp.": "It runs Suu's own circle, matching every step.", "Tui biết đường thẳng mà.": "I know the straight way.",
      "Dây diều đứt. Con diều bay luôn, cậu bé ngồi bệt xuống bùn.": "The string snaps. The kite is gone, and the boy flops into the mud.", "Trâu có giận tui hông?": "Are you mad at me, ox?", "Sửu nằm xuống, chìa cái lưng ra cho cậu trèo lên.": "Suu lies down and offers its back for him to climb on.",
      "Chín cái đuôi cụp lại, chín cái giọng im bặt.": "Nine tails fold, and nine voices go quiet.", "Thôi, nửa hồ của ta, nửa kia ngươi nằm.": "Fine. Half the lake for me, half for you.", "Đêm ấy có hạt sao đi qua đây. Tới tay trâu thì nó đi lâu lắm.": "A star seed came through that night. With you, it took a very long time.",
      "Trâu Bùn tan ra. Cái vòng cày đứt một chỗ.": "The Mud Ox melts away. The furrow breaks open in one place.", "Tui đâu có đi lạc. Tui biết đường mà.": "I wasn't lost. I knew the way.", "Vậy sao trâu đi vòng?": "Then why go around?", "Tại có người rủ.": "Someone asked me to.", "Một bàn tay nhỏ cầm dây mũi trâu.": "A small hand on the ox's nose rope.", "Mình đi vòng cho mát nha.": "Let's take the long way. It's cooler.",
      "Cánh sen thứ hai nở. Còn mười cánh nữa.": "The second lotus petal opens. Ten more to go.", "Sửu đi một đường thẳng về nhà.": "Suu walks straight home.", "Mát rồi. Về thôi.": "It's cool enough now. Let's go home.",
      "Dây diều đứt rồi": "The string has snapped", "Chín cái giọng im bặt": "Nine voices gone quiet", "Vòng cày đứt một chỗ": "The furrow is broken", "Đi thẳng một đường": "Straight Home", "Đi hết chương Sửu trong Hành trình": "Finish Suu's chapter in Journey" },
  });
})(typeof self !== "undefined" ? self : this);
