/* Chương 7, Ngọ: "Một quãng thôi". Ngựa kéo xe mặt trời lùi theo lời bạn nhờ, lùi quá tay, từ đó chạy hoài không dừng được.
   Vai: nhanh nhất trong mười hai con, chỉ lái chứ không đứng yên được. Ba trận là ba cuộc rượt đuổi. Lời nguyền: buông tay ra ngựa vẫn chạy. Hết chương thì đứng lại được. */
(function (root) {
  const G = typeof module !== "undefined" ? require("../giap.js") : root.HGiap, hyp = Math.hypot, { H } = G;
  /** ngựa có đang quay mặt về phía đối thủ không */
  const nhin = (A, m) => Math.abs(G.K.wrap(G.K.ang(A.b.x - m.x, A.b.y - m.y) - m.a)) < .85;
  G.them({
    id: "ngo", vai: "ngua", ten: "Ngọ", mau: "#f2c14e", dungYen: true,      // buông tay thì ngựa vẫn chạy và tránh được khối đòn, nên bài "đứng yên phải thua" không hợp với nó
    V: { ten: "Ngựa", con: "Ngọ", v: 12, nhay: [11.6, 9.6], ne: { v: 25, d: .27, iv: .28, cho: .4 }, gam: 0,
      cao: [{ d: .30, h: .11, dmg: 13, the: 2.4 }, { d: .30, h: .11, dmg: 13, the: 2.4 }, { d: .48, h: .19, dmg: 31, the: 7, nang: true }, { d: .46, h: .15, dmg: 66, the: 15, nang: true }, { d: .40, h: .12, dmg: 32, the: 7, nang: true }],
      dau(A, m) { m.lai = m.a; m.dung = 0; },
      truoc(A, m, inp, dt) {      // lời nguyền: chân chạy hoài, cần chỉ để bẻ lái. m.dung: đang ghìm chân trước mặt cỗ xe (chỉ dùng ở trận cuối)
        const il = hyp(inp.x, inp.y), ghim = A.quai === "coxe" && A.b.st === "duoi" && A.b.fired && il < .15 && m.st === "di" && nhin(A, m); m.dung = ghim ? Math.min(1, (m.dung || 0) + dt * 1.9) : Math.max(0, (m.dung || 0) - dt * 3);
        if (A.giai || A.tuong) return inp; const { dir, ang, turn, RA } = G.K; if (m.st !== "di" && m.st !== "ban") { m.lai = m.a; return inp; }
        if (il > .15) m.lai = turn(m.lai, ang(inp.x, inp.y), 7.5 * dt); let [x, y] = dir(m.lai); const r = hyp(m.x, m.y); if (r > RA - 3 && x * m.x + y * m.y > 0) { const s = x * -m.y + y * m.x > 0 ? 1 : -1; m.lai = turn(m.lai, ang(-m.y * s - m.x * .4, m.x * s - m.y * .4), 9 * dt); [x, y] = dir(m.lai); }
        const v = ghim ? Math.max(0, .55 - m.dung) : Math.max(.62, il); return { x: x * v, y: y * v };
      },
      phim(A, m, k, free, inp) {
        const { dir, ang, wrap } = G.K;
        if (k === "L") {      // tạt ngang: mặt vẫn hướng tới trước, cả người dạt sang bên
          if (m.cdNe > 0 || !(free || m.st === "cao")) return false; const [x, y] = dir(m.a), il = hyp(inp.x, inp.y), f = A.focus, s = il > .2 && Math.abs(wrap(ang(inp.x, inp.y) - m.a)) > .25 ? (wrap(ang(inp.x, inp.y) - m.a) > 0 ? 1 : -1) : (f.x - m.x) * -y + (f.y - m.y) * x > 0 ? -1 : 1; H.ne(A, "tat", this.ne.d, this.ne.iv, this.ne.cho, { tatS: s }); m.vx = -y * s * this.ne.v + x * 5; m.vy = x * s * this.ne.v + y * 5; m.vz = 0; return true;
        }
        if (k === "K2" && free && m.cdBan <= 0) { const f = A.focus; m.sen -= A.giaSen; m.a = ang(f.x - m.x, f.y - m.y); H.vao(A, "phong", 1.35, { phT: -1, iv: Math.max(m.iv, .3), cdBan: 1.4, vz: 0, phN: 0 }); A.emit("ban", true); return true; }
        return false;
      },
      st: {
        tat(A, m, dt) { const s = 1 - .5 * m.t / m.d; m.x += m.vx * dt * s; m.y += m.vy * dt * s; if (m.t >= m.d) { m.vx *= .4; m.vy *= .4; H.xong(A); } },
        /** phóng nước đại: bẻ lái được, chạy xuyên qua đối thủ rồi vòng lại húc tiếp, chạy càng lâu càng nhanh */
        phong(A, m, dt, inp) {
          const { dir, ang, turn, RA } = G.K, il = hyp(inp.x, inp.y), f = A.focus, v = 14 + 13 * Math.min(1, m.t * 1.3); m.a = turn(m.a, il > .2 ? ang(inp.x, inp.y) : ang(f.x - m.x, f.y - m.y), (il > .2 ? 5 : 3.6) * dt); const [x, y] = dir(m.a); m.vx = x * v; m.vy = y * v; m.x += m.vx * dt; m.y += m.vy * dt; m.z = 0;
          if (m.t - m.phT > .34 && H.quanh(A, 1.5, 34 + 9 * Math.min(3, m.phN), 7 + m.phN, { k: "phong", loai: "chuong", sen: 0, chi: m.phN > 0 })) { m.phT = m.t; m.phN++; m.iv = Math.max(m.iv, .3); } const r = hyp(m.x, m.y); if (r > RA - 1.2) { m.x *= (RA - 1.2) / r; m.y *= (RA - 1.2) / r; m.a = turn(m.a, ang(f.x - m.x, f.y - m.y), 12 * dt); } if (m.t >= m.d) { m.vx *= .5; m.vy *= .5; H.xong(A); }
        },
      },
      chu: { "Mặc Liên": "Ngọ", "Mặc Liên kiệt sức": "Ngọ kiệt sức", "Cào": "Đá hậu", "Ném sen": "Hất cát", "Né": "Tạt ngang", "cào": "đá hậu", "né": "tạt ngang",
        "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Kéo để bẻ lái, ngựa tự chạy. J đá hậu, K hất cát nắng (giữ để phóng nước đại), L tạt ngang, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái bẻ lái, A nhảy, X đá hậu, Y hất cát nắng, B tạt ngang, RT tuyệt chiêu.",
        "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Ngựa chạy hoài không dừng. Bạn chỉ bẻ lái, đá hậu và tạt ngang.", "ném sen, giữ để tung chưởng": "hất cát nắng, giữ để phóng nước đại",
        "CHƯỞNG SEN!": "PHÓNG NƯỚC ĐẠI!", "TRẢM NGUYỆT!": "ĐÁ TRẢ!", "NÉ CHUẨN! CÀO NGAY!": "TẠT CHUẨN! ĐÁ NGAY!", "NÉ CHUẨN!": "TẠT CHUẨN!", "PHẢN ĐÒN!": "CHẠM VÓ!", "LIÊN HOA PHÁO": "KÉO VỆT NẮNG", "VẠN LIÊN TINH TRẢM": "NẮNG CẮT NGANG ĐỒNG",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J ba lần để đá liền ba cú", "Bấm J ba lần để cào thành chuỗi": "Bấm J ba lần để đá liền ba cú", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để tạt ngang", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để tạt ngang",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để phóng nước đại, vẫn bẻ lái được", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Tạt ngang xong chạm J ngay để đá tới", "Né rồi bấm J ngay để lướt cào": "Tạt ngang xong bấm J ngay để đá tới",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, đá ba cú rồi chạm J lần nữa để giáng vó", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, đá ba cú rồi bấm J lần nữa để giáng vó",
        "Cào liên hoàn": "Đá liên hoàn", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Ba cú liền nhau, cú thứ ba đau nhất.", "Tung chưởng": "Phóng nước đại", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ rồi thả để phóng xuyên qua đối thủ, vòng lại húc tiếp. Tốn một phần thanh sen.",
        "Lướt cào": "Đá tới", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Tạt ngang xong đá ngay thì ngựa vọt tới rất nhanh.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, đá ba cú trên không, đá lần nữa để giáng vó.", "Trảm nguyệt": "Đá trả", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Tạt chuẩn rồi đá ngay. Cú đá đau nhất của ngựa.",
        "Phản đòn|chiêu": "Chạm vó", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Đá đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Tạt chuẩn", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Tạt ngang đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là kéo được vệt nắng. Để dành hai vạch thì nắng cắt qua cả đồng." } },
    nguyen: "Ngọ chạy hoài không dừng được. Buông tay ra nó vẫn chạy, chỉ bẻ lái được thôi.", tamCo: ["Kéo được vệt nắng cắt qua đồng cỏ. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.", "Đủ hai vạch nộ thì vệt nắng cắt qua cắt lại cả cánh đồng."],
    quai: {
      nguasat: { ten: "Ngựa Sắt", phu: "Đứng đợi người cưỡi", ta: "Mình nó đỏ rực, đá vào chỉ rát chân. Chạy song song sát bên cho gió thổi nó nguội rồi hãy đánh.", mau: "#ff8a4a", chuan: [115, 2.4], don: [["phun", "Phun lửa"], ["lao", "Phi thẳng", 1], ["giam", "Giậm vó", 1], ["than", "Mưa than"], ["dua", "Chạy đua"]] },
      khiengkieu: { ten: "Tốp Khiêng Kiệu Trẻ", phu: "Bốn anh la cà", ta: "Bốn anh dàn hàng ngang chắn đường. Tìm khe hở mà lách qua, họ mất đà là té chồng lên nhau.", mau: "#ff7fa8", chuan: [115, 2.4], don: [["lao", "Tạt kiệu", 1], ["xoay", "Xoay kiệu", 1], ["trai", "Ném trái cây"], ["nang", "Nắng rọi"], ["chan", "Dàn hàng ngang"]] },
      coxe: { ten: "Cỗ Xe Không Người Cầm", phu: "Cỗ xe mặt trời", ta: "Chạy nhanh bao nhiêu nó đuổi nhanh bấy nhiêu. Quay mặt lại rồi buông cần, nó sẽ dừng.", mau: "#ffd257", chuan: [110, 2.3], don: [["duoi", "Đuổi theo"], ["lao", "Lao dốc", 1], ["banh", "Bánh xe lửa"], ["nang", "Nan nắng"], ["lui", "Lùi xe"]] },
    },
    boss(K, M) {
      const { met, ke, nghi, dir, ang, giu, clamp, turn } = K;
      return {
        /* nong: 0 nguội tới 1 đỏ rực. Chạy song song sát bên lúc nó đang phi thì nó nguội dần; nguội hẳn thì đứng khựng */
        nguasat: { hp: 4100, than: 1.7, r: 1.8, day: 2.3, R: 8, co: 2, than0: { x: 0, y: 7, z: 8 }, khoi(A) { A.b.nong = 1; A.b.nguoiT = 0; },
          moi(A, dt) {
            const b = A.b, m = A.m; if (A.mode !== "danh" || dt <= 0) { b.px = b.x; b.py = b.y; return; } const bx = (b.x - (b.px ?? b.x)) / dt, by = (b.y - (b.py ?? b.y)) / dt, bv = hyp(bx, by), mv = hyp(m.vx, m.vy); b.px = b.x; b.py = b.y;
            if (A.t < b.nguoiT) { b.nong = 0; b.ben = 0; return; } const D = hyp(m.x - b.x, m.y - b.y), cung = D < 6.8 && mv > 5 && bv > 4 && (bx * m.vx + by * m.vy) / (bv * mv) > .5; b.ben = cung ? 1 : 0; b.nong = clamp(b.nong + (cung ? -.5 : .045) * dt);
            if (cung && b.nong <= .02) { b.nguoiT = A.t + 8; b.nong = 0; A.dem.nguoi = (A.dem.nguoi || 0) + 1; ke(A, "nguoi"); A.set("loang", 3.2); }
          },
          trung(A, dmg) { const b = A.b; if (A.t < b.nguoiT) return dmg * 1.3; if (b.nong > .45 && b.st !== "choang") { if (A.t - (b.ratT || -9) > 4) { b.ratT = A.t; ke(A, "rat"); } return dmg * .62; } return dmg; },
          chon: (A, D, p) => [["phun", D < 9 ? 3 : 1], ["lao", D > 7 ? 2.6 : 1.4], ["giam", 1.8], ["than", p > 1 ? 1.8 : .8], ["dua", A.t < A.b.nguoiT ? .3 : 3.4]],
          don: { nghi: M.rinh({ giu: 5.6, v: 7.6, quay: 3.4 }), lao: M.lao({ T: .95, v: 25, w: 1.8, dmg: 17, met: 1.2 }), giam: M.dam({ T0: .4, T: .85, r: 3.4, h: 4.6, dmg: 16, n: p => p }), than: M.mua({ T: .55, n: p => 4 + 3 * p, src: "than", r: 1.8, dmg: 11 }),
            phun(A, dt, c) { const b = A.b, t = .85 * c.N, s = 1.1 + .25 * b.pha; b.k = clamp(c.u / t); if (!b.mk && !b.fired) { b.mk = K.quat(A, t, 10, .42, 14, { src: "lua", cao: 2.6 }); ke(A, "bao", { don: "phun", loai: "gio" }); } b.ha = b.a = turn(b.a, c.to, (c.u < t * .8 ? 4.2 : .7) * dt); if (b.mk) Object.assign(b.mk, { x: b.x, y: b.y, a: b.a }); if (c.u >= t && !b.fired) { b.fired = true; b.mk.on = true; b.mk.L = b.mk.t + s; ke(A, "ra", { don: "phun", loai: "gio" }); } if (c.u > t + s) { b.mk = null; met(A, 1); } },
            /** phi vòng quanh đồng, rải lửa phía sau: rủ người ta chạy đua */
            dua(A, dt, c) { const b = A.b, R = 12.5, T = .75 * c.N, S = 6.2; if (!b.mo) { b.mo = true; b.vong = -(b.x * A.m.vy - b.y * A.m.vx) > 0 ? -1 : 1; b.th = Math.atan2(b.y, b.x); b.rai = .3; ke(A, "bao", { don: "dua", loai: "vong" }); } b.k = clamp(c.u / T); if (c.u >= T && !b.fired) { b.fired = true; ke(A, "ra", { don: "dua", loai: "vong" }); } const r = hyp(b.x, b.y), v = c.u < T ? 4.5 : 10.2 + .5 * b.pha, nr = K.lerp(r, R, 1 - Math.exp(-dt * 2.4)), px = b.x, py = b.y; b.th += b.vong * v / Math.max(6, nr) * dt; b.x = Math.cos(b.th) * nr; b.y = Math.sin(b.th) * nr; b.ha = b.a = turn(b.a, ang(b.x - px, b.y - py), 12 * dt); b.toc = 2; if (b.fired && (b.rai -= dt) <= 0) { b.rai = .42; A.h.push({ id: ++A.id, k: "tron", x: px, y: py, r: 1.5, t: 0, T: .7, dmg: 9, src: "lua", cao: 1.3, by: true }); } if (c.u > T + S) met(A, .9); } } },
        khiengkieu: { hp: 4200, dau: { de: .9, thuong: .57 }, than: 1.5, r: 1.9, day: 2.2, R: 8, co: 1, than0: { x: 0, y: 7, z: 8 }, xoa(A) { A.b.rao = null; },
          chon: (A, D, p) => [["lao", D > 7 ? 2.6 : 1.4], ["xoay", D < 7 ? 3 : .8], ["trai", 1.8], ["nang", p > 1 ? 2 : .9], ["chan", 3.2]],
          don: { nghi: M.rinh({ giu: 6, v: 8.4, ngang: 3.4 }), lao: M.lao({ T: .85, v: 25, w: 2.2, dmg: 18, met: 1.2 }), xoay: M.quat({ T: .8, T2: .5, r: 6.6, go: 1.7, dmg: 17, n: p => p, met: 1 }), trai: M.dan({ kieu: "trai", dot: p => 1 + p, q: p => 3 + p, goc: .28, v: 13, dmg: 11 }), nang: M.net({ T: .7, kieu: "toa", n: p => p, src: "nang", w: .8, dmg: 13, nhip: .7, Tb: 1.1 }),
            /** hàng rào người và đòn khiêng quét ngang đồng, chừa đúng một khe */
            chan(A, dt, c) {
              const b = A.b, m = A.m, T = .95 * c.N, v = 8.6 + .8 * b.pha; if (!b.rao) { const a = ang(m.x - b.x, m.y - b.y), [x, y] = dir(a), q = giu({ x: b.x - x * 4, y: b.y - y * 4 }, 17), lat = -(m.x - q.x) * y + (m.y - q.y) * x, s = A.rnd() < .5 ? 1 : -1; b.rao = { a, x: q.x, y: q.y, khe: lat + s * (2.4 + 2 * A.rnd()), di: 0, s: 9, w: 0, rong: 2 }; ke(A, "bao", { don: "chan", loai: "chan" }); }
              const R = b.rao, [x, y] = dir(R.a); b.k = R.w = clamp(c.u / T); b.ha = b.a = R.a; if (c.u >= T) { if (!b.fired) { b.fired = true; ke(A, "ra", { don: "chan", loai: "chan" }); } R.x += x * v * dt; R.y += y * v * dt; R.di += v * dt; b.toc = 1; } const o = R.khe > 0 ? R.khe - 5 : R.khe + 5, k = 1 - Math.exp(-dt * 8); b.x += (R.x - y * o - b.x) * k; b.y += (R.y + x * o - b.y) * k;
              const s = (m.x - R.x) * x + (m.y - R.y) * y, lat = -(m.x - R.x) * y + (m.y - R.y) * x; if (b.fired && R.s > 0 && s <= 0) { if (Math.abs(lat - R.khe) < R.rong) { A.dem.lot = (A.dem.lot || 0) + 1; ke(A, "lot", { x: m.x, y: m.y, z: 1 }); A.hurtBoss(46, 16, b.x, b.y, 1.4, { nang: true, k: "phandon", sen: 14 }); if (b.st === "chan") A.set("loang", 2.9); return; } if (m.z < 1.7 && Math.abs(lat) < 16) { R.s = -1; A.hurtCat(18, m.x - x, m.y - y, "rao"); if (b.st !== "chan") return; } } R.s = s; if (R.di > 24 || hyp(R.x, R.y) > 20 && R.x * x + R.y * y > 0) met(A, .7);
            } } },
        coxe: { hp: 4500, dau: { de: .75, thuong: .47 }, than: 1.6, r: 2, day: 2.4, R: 9, co: 2, than0: { x: 0, y: 7, z: 9 },
          trung(A, dmg) { return A.b.st === "duoi" ? dmg * .45 : dmg; },
          chon: (A, D, p) => [["duoi", 3.6], ["lao", D > 7 ? 2.4 : 1.4], ["banh", 2], ["nang", p > 1 ? 2.2 : 1], ["lui", 1.6]],
          don: { nghi: M.rinh({ giu: 6.5, v: 7, quay: 2.6 }), lao: M.lao({ T: 1, v: 27, w: 2, dmg: 18, n: p => p > 2 ? 2 : 1, met: 1.1, tuong: 2.2 }), banh: M.dan({ kieu: "banh", T: .7, dot: p => p, q: p => 2 + p, goc: .42, v: 12, dmg: 12, r: .65, nhip: .7, z: .8 }), nang: M.net({ T: .6, kieu: "hang", n: p => 5 + p, src: "nang", w: .8, dmg: 12, nhip: .26, Tb: 1.1 }), lui: M.song({ T: .8, n: p => 1 + p, nhip: .7, dmg: 13, met: 1.1 }),
            /** đuổi theo: người chơi chạy nhanh bao nhiêu nó nhanh bấy nhiêu. Quay mặt lại, buông cần, đứng yên thì nó thắng gấp */
            duoi(A, dt, c) { const b = A.b, m = A.m, T = .7 * c.N, S = 6.4 + .6 * b.pha; b.k = clamp(c.u / T); if (!b.mo) { b.mo = true; b.vt = 3; ke(A, "bao", { don: "duoi", loai: "vong" }); } b.ha = b.a = turn(b.a, c.to, (c.u < T ? 5 : 2.1 + .3 * b.pha) * dt); if (c.u < T) return; if (!b.fired) { b.fired = true; ke(A, "ra", { don: "duoi", loai: "vong" }); } const v = clamp(2.6 + (.86 + .06 * b.pha) * hyp(m.vx, m.vy), 3, 15); b.vt += (v - b.vt) * (1 - Math.exp(-dt * 3)); K.di(b, b.a, b.vt * dt); b.toc = 2;
              if ((m.dung || 0) > .82 && c.D < 7.5) { A.dem.dungxe = (A.dem.dungxe || 0) + 1; m.dung = 0; m.iv = Math.max(m.iv, .8); const [x, y] = dir(ang(b.x - m.x, b.y - m.y)); if (c.D > 3.6) { b.x = m.x + x * 3.6; b.y = m.y + y * 3.6; } ke(A, "dungxe"); A.hurtBoss(70, 24, b.x, b.y, 1.6, { nang: true, k: "phandon", chi: true, sen: 18 }); if (b.st === "duoi") A.set("loang", 3.8); return; }
              if (c.D < 2.7 && m.z < 2.2 && A.hurtCat(17, b.x, b.y, "lao")) { if (b.st === "duoi") nghi(A, .8); return; } if (c.u > T + S) met(A, 1); } } },
      };
    },
    chuong: [
      { quai: "nguasat", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
        truoc: ["Trưa đứng bóng trên đồng cỏ. Ngọ kéo theo một vệt nắng chạy vòng quanh, chân không cách nào dừng lại.", "Sổ Trời ghi nó hoảng loạn chạy ngược. Nó gật: tại tôi lùi xe quá tay. Phía trước có con ngựa sắt đang thở khói."],
        sau: ["Ngựa Sắt nguội dần, sương đọng trên bờm. Nó nhìn Ngọ một lượt rồi thở ra: không phải người nó đợi.", "Người ấy đánh giặc xong thì bay về trời, dặn nó đứng đây. Nó chỉ cho Ngọ cách kéo nắng cắt ngang đồng."] },
      { quai: "khiengkieu", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
        truoc: ["Bốn anh khiêng kiệu dàn ngang đường, rủ Ngọ ở lại chơi. Hễ tới phiên họ khiêng thì cô Mặt Trời về nhà trễ.", "Ngọ nói mình không dừng được. Họ cười: không dừng được thì chui qua khe mà đi."],
        sau: ["Bốn anh té chồng lên nhau, cười lăn trên cỏ. Cô Mặt Trời vén rèm hỏi tới đâu rồi. Không ai dám trả lời.", "Họ kể đêm ấy có một cỗ xe đi lùi ngang qua kiệu, êm lắm, không nghe tiếng roi. Sau lưng Ngọ có tiếng bánh lăn."] },
      { quai: "coxe", mo: { sen: 7 }, so: { mau: 1, dmg: 1 },
        truoc: ["Cỗ xe lăn theo sau, không có ai cầm cương. Ngọ chạy nhanh thì nó đuổi nhanh, Ngọ chạy chậm nó cũng chậm theo.", "Ngọ không cần quay lại cũng biết là xe nào. Càng biết nó càng chạy."],
        sau: ["Cỗ xe dừng cách mũi Ngọ một gang tay. Bốn chân Ngọ đứng yên trên cỏ, lần đầu tiên từ đêm đó.", "Sau lưng cỗ xe có một vạch sáng mỏng. Ngọ ghé mắt nhìn qua, nhìn lâu lắm rồi mới quay lại."] }],
    mo: {
      nguasat: { moc: [0, 4.6, 8.8, 12.8, 17], loi: [[.5, 4.2, "Trưa đứng bóng. Ngọ chạy hoài, không cách nào dừng lại."], [5, 8.4, "Tại tôi lùi xe quá tay.", 1], [9.3, 12.4, "Giữa đồng có một con ngựa sắt đứng đợi."], [13.3, 16.4, "Có phải người về rước tôi không?", 1]] },
      khiengkieu: { moc: [0, 4.6, 8.6, 12.6, 16.8], loi: [[.5, 4.2, "Bốn anh khiêng kiệu dàn ngang, chắn hết lối đi."], [5, 8.2, "Đi đâu vội vậy? Ở lại chơi chút!", 1], [9, 12.2, "Tôi đâu có dừng được.", 1], [13, 16.3, "Kiệu tạt qua trái, rồi lại tạt qua phải."]] },
      coxe: { moc: [0, 4.6, 8.8, 12.8, 17], loi: [[.5, 4.2, "Có tiếng bánh xe lăn sau lưng Ngọ."], [5, 8.4, "Ngọ chạy mau, nó cũng chạy mau. Không ai cầm cương."], [9.2, 12.4, "Cỗ xe này tôi biết.", 1], [13.2, 16.5, "Đêm ấy chính Ngọ đã kéo nó đi lùi."]] },
    },
    hau: {
      nguasat: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Ngựa Sắt nguội hẳn, khói thôi bay."], [5, 8.6, "Không phải ông ấy. Thôi, tôi đợi tiếp.", 1], [9.6, 13.3, "Ngọ chạy quanh nó thêm một vòng, cho nó đỡ buồn."]] },
      khiengkieu: { moc: [0, 4.6, 9, 13.8], loi: [[.5, 4.2, "Bốn anh té chồng lên nhau, cười lăn trên cỏ."], [5, 8.4, "Tới đâu rồi mấy anh?", 1], [9.6, 13.3, "Không ai dám thưa là mới đi được có mấy bước."]] },
    },
    phim: { coxe: { moc: [0, 4.6, 9.4, 14.6, 19.8, 24.6], loi: [
      [0.5, 4.2, "Ngọ đứng lại. Cỗ xe dừng cách mũi nó một gang tay."],
      [5, 8.8, "Tôi có hoảng đâu. Tôi lùi xe mà.", 1],
      [9.9, 14, "Bên kia sáng lắm. Tôi thấy rồi.", 1],
      [15.1, 19.4, "Cánh sen thứ bảy nở. Còn sáu cánh nữa."],
      [20.1, 22.2, "Giữa trưa, bóng ai nằm yên dưới chân nấy."],
      [22.4, 24.2, "Vậy mà có một cái chạy đi."]] } },
    ketq: { nguasat: "Ngựa Sắt nguội rồi", khiengkieu: "Kiệu đổ, cười lăn", coxe: "Đứng lại được rồi" },
    thanhtich: [{ id: "ngo", ten: "Đứng yên một lúc", ta: "Đi hết chương Ngọ trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "coxe" }],
    hinh: [["p", [[-8, 15], [-15, 27], [-3, 19]], "#9c5230", 1], ["p", [[-6, 22], [6, 22], [13, 10], [5, 12], [0, 6], [-5, 12], [-13, 10]], "#ffd98a"], ["d", 0, 4, 13, "#b4663c"], ["d", 0, -9, 9, "#c98a5c"], ["d", 0, -15, 6.5, "#e9cfae"], ["p", [[-2.5, 12], [2.5, 12], [1.5, -8], [-1.5, -8]], "#fff1d6"], ["d", 3, -15, 1.5, "#3a2420", 1], ["m", 8, 3, 3.6, "#2a1814", 1]],
    su: { "bao.dua": { tieng: [["laotoi", .9, .7]], nhac: "Chạy sát bên nó cho nó nguội" }, nguoi: { tieng: [["phunlua", .6, .5], ["choang", .9, .9]], giai: "NGUỘI RỒI!" }, rat: { tieng: [["ban", .5, .6]], nhac: "Nó còn nóng quá! Chạy song song với nó" }, "ra.phun": { tieng: [["phunlua", 1, .9]] },
      "bao.chan": { tieng: [["canhbao", .4, .8]], nhac: "Lách qua khe hở!" }, lot: { tieng: [["truot", .9, 1.2], ["choang", .9, 1.1]], giai: "LỌT KHE!" },
      "bao.duoi": { tieng: [["damda", .9, .6]], nhac: "Quay mặt lại, rồi buông cần" }, dungxe: { tieng: [["songda", 1, .8], ["hoanhao", .9, .9]], giai: "ĐỨNG LẠI!" }, "vai.phong": { tieng: [["laotoi", .9, 1.2]] } },
    nhac: { nguasat: "coc", khiengkieu: "buom", coxe: "rong" },
    en: {
      "Ngọ": "Ngo", "Ngựa": "Horse", "Ngọ kiệt sức": "Ngo is worn out", "Đá hậu": "Kick", "Hất cát": "Sand", "Tạt ngang": "Swerve", "đá hậu": "kick", "tạt ngang": "swerve",
      "Kéo để bẻ lái, ngựa tự chạy. J đá hậu, K hất cát nắng (giữ để phóng nước đại), L tạt ngang, ⤒ nhảy.": "Drag to steer, the horse runs by itself. J kicks, K flings sun sand (hold to gallop), L swerves, ⤒ jumps.", "Tay cầm: cần trái bẻ lái, A nhảy, X đá hậu, Y hất cát nắng, B tạt ngang, RT tuyệt chiêu.": "Gamepad: left stick steers, A jumps, X kicks, Y flings sun sand, B swerves, RT ultimate.",
      "Ngựa chạy hoài không dừng. Bạn chỉ bẻ lái, đá hậu và tạt ngang.": "The horse never stops running. You can only steer, kick and swerve.", "hất cát nắng, giữ để phóng nước đại": "fling sun sand, hold to gallop",
      "PHÓNG NƯỚC ĐẠI!": "FULL GALLOP!", "ĐÁ TRẢ!": "KICK BACK!", "TẠT CHUẨN! ĐÁ NGAY!": "PERFECT SWERVE! KICK NOW!", "TẠT CHUẨN!": "PERFECT SWERVE!", "CHẠM VÓ!": "HOOF CLASH!", "KÉO VỆT NẮNG": "SUNLIGHT TRAIL", "NẮNG CẮT NGANG ĐỒNG": "SUN ACROSS THE PLAIN",
      "Chạm J ba lần để đá liền ba cú": "Tap J three times for a triple kick", "Bấm J ba lần để đá liền ba cú": "Press J three times for a triple kick", "Chạm L khi vùng đỏ sắp đầy để tạt ngang": "Tap L as the red zone fills to swerve", "Bấm L khi vùng đỏ sắp đầy để tạt ngang": "Press L as the red zone fills to swerve",
      "Giữ K rồi thả để phóng nước đại, vẫn bẻ lái được": "Hold K, then let go to gallop. You can still steer", "Tạt ngang xong chạm J ngay để đá tới": "Swerve, then tap J to kick forward", "Tạt ngang xong bấm J ngay để đá tới": "Swerve, then press J to kick forward",
      "Nhảy, đá ba cú rồi chạm J lần nữa để giáng vó": "Jump, kick three times, then tap J again to stomp", "Nhảy, đá ba cú rồi bấm J lần nữa để giáng vó": "Jump, kick three times, then press J again to stomp",
      "Đá liên hoàn": "Triple kick", "Ba cú liền nhau, cú thứ ba đau nhất.": "Three in a row. The third hits hardest.", "Phóng nước đại": "Full gallop", "Giữ rồi thả để phóng xuyên qua đối thủ, vòng lại húc tiếp. Tốn một phần thanh sen.": "Hold and let go to gallop through the boss, then loop back for more. Costs some lotus.",
      "Đá tới": "Burst kick", "Tạt ngang xong đá ngay thì ngựa vọt tới rất nhanh.": "Kick right after a swerve and the horse shoots forward.", "Nhảy, đá ba cú trên không, đá lần nữa để giáng vó.": "Jump, kick three times in the air, then once more to stomp down.", "Đá trả": "Kick back", "Tạt chuẩn rồi đá ngay. Cú đá đau nhất của ngựa.": "Kick right after a perfect swerve. The horse's hardest hit.",
      "Chạm vó": "Hoof clash", "Đá đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Kick just as a melee hit lands. No damage taken, and the boss is stunned sooner.", "Tạt chuẩn": "Perfect swerve", "Tạt ngang đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Swerve just as a hit lands. Time slows, and you gain lotus and rage.",
      "Đầy một vạch nộ là kéo được vệt nắng. Để dành hai vạch thì nắng cắt qua cả đồng.": "One full rage bar pulls a trail of sunlight. Save two and it cuts across the whole plain.", "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn": "Save two full rage bars for a stronger ultimate",
      "Ngọ chạy hoài không dừng được. Buông tay ra nó vẫn chạy, chỉ bẻ lái được thôi.": "Ngo can't stop running. Let go and it still runs. All you can do is steer.", "Kéo được vệt nắng cắt qua đồng cỏ. Đầy một vạch nộ rồi bấm nút tuyệt chiêu.": "Pull a trail of sunlight across the plain. Fill one rage bar, then press the ultimate button.", "Đủ hai vạch nộ thì vệt nắng cắt qua cắt lại cả cánh đồng.": "With two full bars the sunlight cuts back and forth across the whole plain.",
      "Chạy sát bên nó cho nó nguội": "Run close beside it to cool it down", "NGUỘI RỒI!": "COOLED DOWN!", "Nó còn nóng quá! Chạy song song với nó": "Still too hot! Run alongside it", "Lách qua khe hở!": "Slip through the gap!", "LỌT KHE!": "SLIPPED THROUGH!", "Quay mặt lại, rồi buông cần": "Turn to face it, then let go", "ĐỨNG LẠI!": "STAND STILL!",
      "Ngựa Sắt": "The Iron Horse", "Đứng đợi người cưỡi": "Still waiting for its rider", "Mình nó đỏ rực, đá vào chỉ rát chân. Chạy song song sát bên cho gió thổi nó nguội rồi hãy đánh.": "It glows red hot, and kicking it only burns your hooves. Run close beside it so the wind cools it, then strike.",
      "Tốp Khiêng Kiệu Trẻ": "The Young Bearers", "Bốn anh la cà": "Four lads in no hurry", "Bốn anh dàn hàng ngang chắn đường. Tìm khe hở mà lách qua, họ mất đà là té chồng lên nhau.": "The four line up across the road. Find the gap and slip through, and they trip over each other.",
      "Cỗ Xe Không Người Cầm": "The Driverless Cart", "Cỗ xe mặt trời": "The cart of the sun", "Chạy nhanh bao nhiêu nó đuổi nhanh bấy nhiêu. Quay mặt lại rồi buông cần, nó sẽ dừng.": "The faster you run, the faster it chases. Turn to face it and let go, and it will stop.",
      "Phun lửa": "Fire breath", "Phi thẳng": "Straight gallop", "Giậm vó": "Hoof stomp", "Mưa than": "Ember rain", "Chạy đua": "Race", "Tạt kiệu": "Palanquin rush", "Xoay kiệu": "Palanquin spin", "Ném trái cây": "Fruit toss", "Nắng rọi": "Sunbeams", "Dàn hàng ngang": "Human fence", "Đuổi theo": "Pursuit", "Lao dốc": "Runaway charge", "Bánh xe lửa": "Fire wheels", "Nan nắng": "Rays of sun", "Lùi xe": "Backing up",
      "Trưa đứng bóng trên đồng cỏ. Ngọ kéo theo một vệt nắng chạy vòng quanh, chân không cách nào dừng lại.": "High noon on the grassland. Ngo runs round and round with a trail of sunlight behind it, unable to stop its legs.",
      "Sổ Trời ghi nó hoảng loạn chạy ngược. Nó gật: tại tôi lùi xe quá tay. Phía trước có con ngựa sắt đang thở khói.": "Heaven's Ledger says it panicked and ran backward. It nods: I backed the cart up too far. Ahead, an iron horse breathes smoke.",
      "Ngựa Sắt nguội dần, sương đọng trên bờm. Nó nhìn Ngọ một lượt rồi thở ra: không phải người nó đợi.": "The Iron Horse cools, and dew gathers on its mane. It looks Ngo over and sighs: not the one it was waiting for.",
      "Người ấy đánh giặc xong thì bay về trời, dặn nó đứng đây. Nó chỉ cho Ngọ cách kéo nắng cắt ngang đồng.": "Its rider won the war, flew off to heaven and told it to stay. It shows Ngo how to pull sunlight across the plain.",
      "Bốn anh khiêng kiệu dàn ngang đường, rủ Ngọ ở lại chơi. Hễ tới phiên họ khiêng thì cô Mặt Trời về nhà trễ.": "Four bearers line up across the road and ask Ngo to stay and play. On their shifts, the Sun Lady always gets home late.",
      "Ngọ nói mình không dừng được. Họ cười: không dừng được thì chui qua khe mà đi.": "Ngo says it can't stop. They laugh: then slip through the gap, if you can.",
      "Bốn anh té chồng lên nhau, cười lăn trên cỏ. Cô Mặt Trời vén rèm hỏi tới đâu rồi. Không ai dám trả lời.": "The four fall in a heap, laughing in the grass. The Sun Lady lifts her curtain and asks where they are. Nobody dares answer.",
      "Họ kể đêm ấy có một cỗ xe đi lùi ngang qua kiệu, êm lắm, không nghe tiếng roi. Sau lưng Ngọ có tiếng bánh lăn.": "They say a cart rolled backward past them that night, so gently, with no crack of a whip. Behind Ngo, wheels are turning.",
      "Cỗ xe lăn theo sau, không có ai cầm cương. Ngọ chạy nhanh thì nó đuổi nhanh, Ngọ chạy chậm nó cũng chậm theo.": "The cart rolls behind with no one at the reins. When Ngo runs fast it chases fast. When Ngo slows, it slows too.",
      "Ngọ không cần quay lại cũng biết là xe nào. Càng biết nó càng chạy.": "Ngo doesn't need to look back to know which cart it is. The more it knows, the harder it runs.",
      "Cỗ xe dừng cách mũi Ngọ một gang tay. Bốn chân Ngọ đứng yên trên cỏ, lần đầu tiên từ đêm đó.": "The cart stops a hand's width from Ngo's nose. All four legs stand still in the grass, for the first time since that night.",
      "Sau lưng cỗ xe có một vạch sáng mỏng. Ngọ ghé mắt nhìn qua, nhìn lâu lắm rồi mới quay lại.": "Behind the cart there is a thin line of light. Ngo peeks through it for a long, long time before turning back.",
      "Trưa đứng bóng. Ngọ chạy hoài, không cách nào dừng lại.": "High noon. Ngo keeps running and cannot stop.", "Tại tôi lùi xe quá tay.": "I backed the cart up too far.", "Giữa đồng có một con ngựa sắt đứng đợi.": "In the middle of the plain, an iron horse stands waiting.", "Có phải người về rước tôi không?": "Have you come back for me?",
      "Bốn anh khiêng kiệu dàn ngang, chắn hết lối đi.": "Four bearers line up and block the whole road.", "Đi đâu vội vậy? Ở lại chơi chút!": "What's the rush? Stay and play!", "Tôi đâu có dừng được.": "I can't stop.", "Kiệu tạt qua trái, rồi lại tạt qua phải.": "The palanquin swings left, then right again.",
      "Có tiếng bánh xe lăn sau lưng Ngọ.": "Wheels are rolling behind Ngo.", "Ngọ chạy mau, nó cũng chạy mau. Không ai cầm cương.": "When Ngo runs fast, so does it. No one holds the reins.", "Cỗ xe này tôi biết.": "I know this cart.", "Đêm ấy chính Ngọ đã kéo nó đi lùi.": "That night, it was Ngo who pulled it backward.",
      "Ngựa Sắt nguội hẳn, khói thôi bay.": "The Iron Horse is cold now, and the smoke is gone.", "Không phải ông ấy. Thôi, tôi đợi tiếp.": "It's not him. All right, I'll keep waiting.", "Ngọ chạy quanh nó thêm một vòng, cho nó đỡ buồn.": "Ngo runs one more lap around it, to keep it company.",
      "Bốn anh té chồng lên nhau, cười lăn trên cỏ.": "The four fall in a heap, laughing in the grass.", "Tới đâu rồi mấy anh?": "Where are we now, boys?", "Không ai dám thưa là mới đi được có mấy bước.": "Nobody dares say they've only gone a few steps.",
      "Ngọ đứng lại. Cỗ xe dừng cách mũi nó một gang tay.": "Ngo stands still. The cart stops a hand's width from its nose.", "Tôi có hoảng đâu. Tôi lùi xe mà.": "I didn't panic. I was backing up.", "Một quãng thôi à? Dễ ợt.": "Just a little way? Easy.", "Rồi không ai bảo thôi.": "Then no one said stop.", "Bên kia sáng lắm. Tôi thấy rồi.": "It's so bright over there. I saw it.",
      "Cánh sen thứ bảy nở. Còn sáu cánh nữa.": "The seventh lotus petal opens. Six more to go.", "Giữa trưa, bóng ai nằm yên dưới chân nấy.": "At noon, shadows stay under their owners.", "Vậy mà có một cái chạy đi.": "Yet one of them runs off.",
      "Ngựa Sắt nguội rồi": "The Iron Horse has cooled", "Kiệu đổ, cười lăn": "Down in a laughing heap", "Đứng lại được rồi": "Standing still at last", "Đứng yên một lúc": "Stand Still a While", "Đi hết chương Ngọ trong Hành trình": "Finish Ngo's chapter in Journey" },
  });
})(typeof self !== "undefined" ? self : this);
