/* Tự chạy cho hồi kết. Mười hai chương kia có kịch bản dàn sẵn (kich.js); hồi kết thì mỗi chặng một kiểu chơi nên dùng một người lái: nó tự đi, tự tránh, tự đánh, còn tới lúc quyết định thì thời gian chậm lại, một vòng tròn khép vào nút và người chơi bấm.
   Bấm trúng thì việc đó xảy ra, bấm hụt thì không. Trận bên dưới vẫn là trận tự do, cùng luật, cùng hình.
   Lai có đủ những trường mà vòng khép trong game.js cần đọc (Q, key, age, lead, toBeat, wait, L, mode), giống kich.js.
   Trong chùa người lái không làm gì cả: giữ K và thả K là việc của người chơi. Không đụng tới màn hình, chạy thử được bằng node. */
(function (root) {
  const hyp = Math.hypot, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, dir = a => [Math.sin(a), -Math.cos(a)], ang = (x, y) => Math.atan2(x, -y), RA = 21;
  const toi = (m, x, y, k = 1) => { const dx = x - m.x, dy = y - m.y, l = hyp(dx, dy); return l < .15 ? { x: 0, y: 0 } : { x: dx / Math.max(l, 1) * k, y: dy / Math.max(l, 1) * k }; }, YEN = { x: 0, y: 0 };
  const DO = { de: { lead: 1.05, perfect: .14, great: .26, good: .46 }, thuong: { lead: .9, perfect: .11, great: .2, good: .36 }, kho: { lead: .74, perfect: .08, great: .15, good: .27 } }, CHAM = .24;      // CHAM: trận chậm lại còn chừng này lúc vòng đang khép
  class Lai {
    constructor(A, muc = "thuong", emit = () => {}) { this.A = A; this.L = DO[muc] || DO.thuong; this.emit = emit; this.Q = null; this.key = ""; this.age = 0; this.lead = this.L.lead; this.wait = 0; this.cho = .6; this.xong = {}; this.hen = []; this.danhT = 0; this.combo = 0; this.nhip = 0; this.neT = 0; this.count = { perfect: 0, great: 0, good: 0, miss: 0 }; this.streak = 0; this.taps0 = 0; this.u = 0; this.held = false; A.lai = this; }
    get rank() { const c = this.count, n = c.perfect + c.great + c.good + c.miss, s = n ? (c.perfect + .8 * c.great + .55 * c.good) / n : .85; return s >= .88 ? "S" : s >= .72 ? "A" : s >= .5 ? "B" : "C"; }
    get mode() { return this.Q ? "qte" : "danh"; } get toBeat() { return this.lead - this.age; }
    /** hỏi người chơi một nút. Trả về true khi nút đó đã được bấm trúng; tag: tên của việc, hỏi một lần cho mỗi tên */
    hoi(k, label, tag, hut = null) { const X = this.xong[tag]; if (X === "duoc") return true; if (!this.Q && this.cho <= 0 && !this.A.tayBo) { this.Q = { type: "tap", label, x: 0, y: 30, tag, hut }; this.key = k; this.age = 0; this.lead = this.L.lead; this.emit("prompt", { q: this.Q, key: k, i: 9 }); } return false; }
    quen(tag) { delete this.xong[tag]; }
    press(k) {
      const A = this.A; if (A.quai === "chua") { if (k !== "*") A.press(k); else A.press("K"); return; } if (A.mode !== "danh") { A.press(k === "*" ? "J" : k); return; } const q = this.Q; if (!q) return; const e = Math.abs(this.toBeat), L = this.L; if (k !== "*" && k !== this.key) { this.truot("SAI NÚT!"); return; } if (e > L.good) { if (this.toBeat > L.good + .12) { this.truot("SỚM QUÁ!"); } return; }
      const g = e < L.perfect ? "perfect" : e < L.great ? "great" : "good"; this.count[g]++; this.streak++; this.xong[q.tag] = "duoc"; const key = this.key; this.Q = null; this.cho = .25; A.score += g === "perfect" ? 400 : g === "great" ? 250 : 120; A.themNo(g === "perfect" ? 6 : 3); this.emit("tuhit", { q, key, grade: g, text: { perfect: "HOÀN HẢO!", great: "TUYỆT!", good: "ĐƯỢC!" }[g] });
    }
    release(k) { if (this.A.quai === "chua") this.A.release(k === "*" ? "K" : k); }
    truot(why) { const q = this.Q; if (!q) return; this.Q = null; this.count.miss++; this.streak = 0; this.cho = .7; if (q.hut !== "im") this.emit("tumiss", { why }); if (typeof q.hut === "function") q.hut(); this.xong[q.tag] = "hut"; }
    /** gọi mỗi khung hình: trả về số giây để bước trận và hướng chạy */
    buoc(dt) {
      const A = this.A; if (A.quai === "chua") return { dt, inp: YEN }; if (this.Q) { this.age += dt; if (this.toBeat < -this.L.good) this.truot("CHẬM MẤT RỒI!"); } const d = this.Q ? dt * CHAM : dt; this.cho -= dt; this.t = (this.t || 0) + d; if (A.mode !== "danh") { if (A.mode !== "cho" && this.Q && A.mode !== "tuyet") this.Q = null; return { dt: d, inp: YEN }; }
      for (const h of this.hen) h.t -= d; for (const h of this.hen.filter(h => h.t <= 0)) h.f(); this.hen = this.hen.filter(h => h.t > 0); this.combo -= d; this.danhT -= d; this.neT -= d; A.tayBo = A.giuTay && !/^(4cho|5cho)$/.test(A.rd && A.rd.b); if (A.tayBo && this.Q) this.Q = null; if (A.tayBo) return { dt: d, inp: YEN }; const f = NAO[A.quai]; return { dt: d, inp: f ? f(this, A, d) || YEN : YEN };
    }
    bam(k) { this.A.press(k); } cham(k) { this.A.press(k); this.A.release(k); }
    /** mức nguy hiểm của một chỗ đứng trong s giây tới */
    nguy(x, y, s = 1) {
      const A = this.A; let v = 0; for (const h of A.h) { if (h.no || h.ma || !h.dmg && h.k !== "vung") continue; const d = hyp(x - h.x, y - h.y), con = (h.T || 0) - h.t; if (h.k === "tron" && con > -.05 && con < s) v += d < h.r + .7 ? 2 + (h.r + .7 - d) : 0; else if (h.k === "quat" && (h.on || con > 0 && con < s)) { if (d < h.r + .6 && Math.abs(wrap(ang(x - h.x, y - h.y) - h.a)) < h.g + .15) v += 3; } else if (h.k === "duong" && (h.on || con > 0 && con < s)) { const [a, b] = dir(h.a), rx = x - h.x, ry = y - h.y, f = rx * a + ry * b; if (f > -.6 && f < h.r + .5) { const e = h.w + .7 - Math.abs(rx * b - ry * a); if (e > 0) v += 2 + e; } } else if (h.k === "loc" && d < h.r + 1.2) v += 3; }
      for (const p of A.p) if (p.k === "dan" && !p.phan) { const l = hyp(p.vx, p.vy) || 1, rx = x - p.x, ry = y - p.y, f = (rx * p.vx + ry * p.vy) / l; if (f > -.3 && f < l * .55 && Math.abs(rx * p.vy - ry * p.vx) / l < p.r + .7) v += 1.6; } const r = hyp(x, y); if (r > RA - 1) v += 1 + r - RA; return v;
    }
    /** đi về phía g mà tránh vùng đỏ */
    di(g, xa = 0) {
      const A = this.A, m = A.m, v = A.V.v * .42, dx = g.x - m.x, dy = g.y - m.y, D = hyp(dx, dy) || .01, now = this.nguy(m.x, m.y, 1.1), want = D > xa + .25 ? Math.min(1, (D - xa) / 1.2) : 0; if (!now && !want) return YEN; let best = null, bs = 1e9; for (let i = -1; i < 12; i++) { const a = i * TAU / 12, ux = i < 0 ? 0 : Math.cos(a), uy = i < 0 ? 0 : Math.sin(a), x = m.x + ux * v, y = m.y + uy * v, s = this.nguy(x, y, 1.1) * 3 + Math.abs(hyp(g.x - x, g.y - y) - Math.min(D, xa)) * (now ? .12 : .3) + (i < 0 ? 0 : .02); if (s < bs) { bs = s; best = { x: ux, y: uy }; } }
      return !now && want && bs < 1.5 + 9 ? this.nguy(m.x + dx / D * v, m.y + dy / D * v, .9) ? best : { x: dx / D * want, y: dy / D * want } : best;
    }
    /** né: sắp dính mà không kịp chạy. Đòn nặng thì hỏi người chơi, đòn lẻ thì tự né phần lớn */
    ne(hoiNe = true) {
      const A = this.A, m = A.m; for (const h of A.h) if (h.k === "vong" && !h.hit && m.z <= 0) { const d = hyp(m.x - h.x, m.y - h.y); if (h.r < d && d - h.r < 2.7) { this.bam("N"); return; } } if (this.neT > 0 || m.iv > 0) return; let nang = null; for (const h of A.h) { const con = (h.T || 0) - h.t; if (h.no || h.ma || !h.dmg || h.k === "vong" || con > .62 || con < 0) continue; if (this.nguy1(h, m.x, m.y) && (!nang || h.dmg > nang.dmg)) nang = h; } if (!nang) return; const con = nang.T - nang.t;
      if (hoiNe && nang.dmg >= 10 && !this.Q && this.cho <= 0 && con > .2 && !(this.hoiNe > this.t)) { this.hoiNe = this.t + 2.6; const tag = "ne" + nang.id; this.hoi("L", "NÉ!", tag); this.neH = { h: nang, tag }; } const q = this.neH; if (q && q.h === nang) { if (this.xong[q.tag] === "duoc" && con < .24) { this.bam("L"); this.neT = .5; this.neH = null; } return; } if (con < .18) { this.neT = .5; if (A.rnd() < .8) this.bam("L"); }
    }
    nguy1(h, x, y) { const d = hyp(x - h.x, y - h.y); if (h.k === "tron") return d < h.r + .3; if (h.k === "quat") return d < h.r && Math.abs(wrap(ang(x - h.x, y - h.y) - h.a)) < h.g; if (h.k === "duong") { const [a, b] = dir(h.a), rx = x - h.x, ry = y - h.y, f = rx * a + ry * b; return f > -.4 && f < h.r && Math.abs(rx * b - ry * a) < h.w + .3; } return false; }
    /** áp sát phần đánh được gần nhất rồi đánh. Lúc đối thủ hở sườn thì hỏi J, trúng thì ra đòn dồn dập */
    danh(nhip = .36) {
      const A = this.A, m = A.m, b = A.b, ho = /^(loang|met|choang)$/.test(b.st); if (ho) { const tag = "ho" + Math.round((A.t - b.t) * 10); if (b.T - b.t > .9 && this.hoi("J", "CÀO!", tag) && this.xong[tag] === "duoc") { this.xong[tag] = "roi"; this.combo = 1.5; } } this.ne(); const T = A.near(40), f = T || A.focus; if (T && T.d < 3.4 && this.danhT <= 0 && m.st !== "ne") { this.bam("J"); this.danhT = this.combo > 0 ? .1 : nhip; } return this.di(f, (T ? T.r : 1.5) + 1.1);
    }
  }

  /* ================================================================ đầu óc của từng chặng */
  const moc = w => (w.moc || []).find(q => !q.xong), KIEN = {
    ty(L, A, w) { const q = moc(w); if (q && q.y - A.m.y < 4.6) { const t = "ty" + w.moc.indexOf(q); if (L.hoi("K", "BÁO TRƯỚC", t)) { L.quen(t); L.cham("K"); } else if (L.xong[t] === "hut") L.quen(t); return YEN; } return toi(A.m, 3, 20); },
    suu(L, A, w) { const manh = Math.abs(w.gio) > 3.4; if (manh && !w.h_) { w.h_ = 1; w.n_ = (w.n_ || 0) + 1; w.du = 0; } if (!manh) w.h_ = 0; if (w.h_ && !w.du && L.hoi("L", "ĐI THẲNG", "suu" + w.n_)) w.du = 1; const k = w.h_ && !w.du ? .7 : 1.6; return { x: clamp(-A.m.x * k - w.gio * .12 * k, -1, 1), y: Math.abs(A.m.x) < 1.7 ? .85 : 0 }; },
    dan(L, A, w) { if (w.do >= 4) return toi(A.m, 0, 20); if (!w.set) { w.s_ = 0; return toi(A.m, 0, 0); } if (!w.s_) { w.s_ = 1; w.n_ = (w.n_ || 0) + 1; } return L.hoi("L", "ĐỨNG CHẮN", "dan" + w.n_) ? toi(A.m, w.set.x, 1.5) : toi(A.m, 0, 0, .3); },
    thin(L, A, w) { const q = moc(w); if (q && q.y - A.m.y < 4.4) { if (q.hoi) return YEN; const t = "thin" + w.moc.indexOf(q); if (L.hoi("K", "HỎI MÂY", t)) { L.quen(t); L.cham("K"); } else if (L.xong[t] === "hut") L.quen(t); return YEN; } return toi(A.m, 0, 20); },
    ti: (L, A, w) => buocToi(L, A, w, "ti", "BƯỚC RA SÁNG", q => [q.x, q.y], q => [q.x * .2, q.y - 2.6]), hoi: (L, A, w) => buocToi(L, A, w, "hoi", "NÓI THẬT", q => [q.x, q.y], q => [0, q.y - 2.4]),
    ngo(L, A, w) { const q = moc(w); if (!q) return toi(A.m, 0, 20); if (q.y - A.m.y > 2.6) return toi(A.m, 0, q.y); const t = "ngo" + w.moc.indexOf(q); if (L.hoi("L", "DỪNG LẠI", t)) return toi(A.m, 0, q.y); if (L.xong[t] === "hut") L.quen(t); return { x: .4 * Math.sin(A.t * 6), y: 0 }; },
    mui(L, A, w) { const n = w.nguoc.find(n => !n.qua); if (!n || n.y - A.m.y > 5) return toi(A.m, .6, 20); const t = "mui" + n.i; if (L.hoi("L", "NHƯỜNG ĐƯỜNG", t)) return toi(A.m, -2.8, A.m.y); if (L.xong[t] === "hut") L.quen(t); return YEN; },
    than: (L, A, w) => goiK(L, A, w, "than", "GỌI", 5), dau: (L, A, w) => goiK(L, A, w, "dau", "GÁY KHẼ", 4),
    tuat(L, A, w) { if (w.mo <= 0 && A.m.y > 9 && !L.hoi("L", "MỞ CỔNG", "tuat")) { if (L.xong.tuat === "hut") L.quen("tuat"); return YEN; } return toi(A.m, 0, 20); }, mao: (L, A) => toi(A.m, 0, 20),
  };
  function buocToi(L, A, w, id, nhan, ok, cho) { const q = moc(w); if (!q) return toi(A.m, 0, 20); const c = cho(q), t = id + w.moc.indexOf(q); if (L.xong[t] !== "duoc") { if (hyp(c[0] - A.m.x, c[1] - A.m.y) > .8) return toi(A.m, ...c); if (!L.hoi("L", nhan, t)) { if (L.xong[t] === "hut") L.quen(t); return YEN; } } return toi(A.m, ...ok(q)); }
  function goiK(L, A, w, id, nhan, r) { const q = moc(w); if (!q) return toi(A.m, 0, 20); if (hyp(q.x - A.m.x, q.y - A.m.y) < r) { const t = id + w.moc.indexOf(q); if (L.hoi("K", nhan, t)) { L.quen(t); L.cham("K"); } else if (L.xong[t] === "hut") L.quen(t); return YEN; } return toi(A.m, q.x, q.y - 1); }
  const NAO = {
    kien(L, A) { const w = A.w; return w && KIEN[w.id] ? KIEN[w.id](L, A, w) : YEN; },
    tho(L, A) { const b = A.b; if (b.st === "gia" && b.fired) { const t = "coi" + Math.round((A.t - b.t) * 2) % 1e5; L.coi = L.coi && b.t > .1 ? L.coi : t; if (L.hoi("K", "ĐỔ CỐI", L.coi) && L.xong[L.coi] === "duoc") { L.xong[L.coi] = "roi"; A.m.sen = Math.max(A.m.sen, 40); L.bam("K"); L.hen.push({ t: .62, f: () => A.release("K") }); } L.ne(); return L.di(A.focus, 5); } L.coi = null; if (A.capNo && /^(met|loang|nghi)$/.test(b.st)) { const t = "u" + A.dem.tuyet; if (L.hoi("U", "TUYỆT CHIÊU", t)) { L.bam("U"); } } return L.danh(.3); },
    demvt(L, A) { const b = A.b, m = A.m; if (!A.vong) { if (A.capNo) { const t = "u" + A.dem.tuyet; if (L.hoi("U", "TUYỆT CHIÊU", t)) L.bam("U"); } return L.danh(.26); }
      /* từ lúc đồng hồ quay lại: nút J vẫn cứ hiện ra, bấm hay thôi là tuỳ người chơi */ if (b.st !== "quay" && b.st !== "om") { L.ng = (L.ng || 0) - 1 / 60; if (!L.Q && L.ng <= 0) { L.ng = 3; L.so = (L.so || 0) + 1; } if (L.hoi("J", "CÀO TIẾP", "j" + L.so, "im") && L.xong["j" + L.so] === "duoc") { L.xong["j" + L.so] = "roi"; L.combo = 1.3; } } L.ne(false); if (L.combo > 0) { const T = A.near(40); if (T && T.d < 3.6 && L.danhT <= 0) { L.bam("J"); L.danhT = .14; } return L.di(T || A.focus, 3.6); } const d = hyp(b.x - m.x, b.y - m.y); return L.di(d < 9 ? { x: m.x + (m.x - b.x) / d * 4, y: m.y + (m.y - b.y) / d * 4 } : m, 0); },
    canhtu(L, A) { const c = A.ct; if (c.b !== "danh" && c.b !== "sung") return YEN; if (!A.tuong && !A.thanXong && c.b === "danh" && c.t > .9 && L.hoi("F", "HOÁ THẦN", "f" + c.i)) { L.bam("F"); return YEN; } if (A.capNo && c.t > 5 && L.hoi("U", "TUYỆT CHIÊU", "ctu" + c.i)) { L.bam("U"); return YEN; } return L.danh(.24); },
    rangdong(L, A) {
      const rd = A.rd, m = A.m, b = A.b; switch (rd.b) {
        case "1vay": L.ne(); return L.di({ x: 3.5 * Math.sin(A.t * .5), y: -7 + 2.5 * Math.cos(A.t * .37) }, 0);
        case "2goi": { L.ne(); if (rd.dang) return YEN; const q = rd.ban.filter(q => !q.tinh).sort((a, c) => hyp(a.x - m.x, a.y - m.y) - hyp(c.x - m.x, c.y - m.y))[0]; if (!q) return YEN; if (hyp(q.x - m.x, q.y - m.y) < 2.8) { const t = "goi" + q.id; if (L.hoi("K", "GỌI TÊN", t)) { L.quen(t); L.bam("K"); } else if (L.xong[t] === "hut") L.quen(t); } return L.di(q, 2); }
        case "3san": { const MUI = (typeof module !== "undefined" ? require("./ketchien.js") : root.HKetChien).MUI, j = rd.xong.findIndex(x => !x); return j < 0 ? YEN : toi(m, MUI[j].x, MUI[j].y); }
        case "3danh": {
          const u = rd.mui, can = u.can; if (rd.troi.giup > 0 && b.st !== "giabasen") { const t = "giup" + Math.round(A.t / 12); if (L.hoi("U", "GIÚP MỘT TAY", t)) L.bam("U"); } else if (rd.tron > 0 && can) { if (A.idVai !== can[0]) { const t = "tv" + rd.tronN + A.idVai; if (L.hoi("U", "ĐỔI VAI", t)) { L.quen(t); L.bam("U"); } else if (L.xong[t] === "hut") L.quen(t); } else { const t = "tk" + rd.tronN; if (L.hoi("K", u.k === "mada" ? "HÚT CẠN" : "SOI NẮNG", t)) { L.quen(t); L.bam("K"); } else if (L.xong[t] === "hut") L.quen(t); } L.ne(false); return L.di({ x: 0, y: -4 }, 1); } else if (b.st === "giabasen") { L.ne(false); return L.di({ x: b.x, y: b.y - 6 }, 1); } else { L.dv = (L.dv ?? 13) - 1 / 60; if (L.dv <= 0 && u.cd <= 0) { const t = "dv" + Math.round(rd.t / 6) + u.i; L.dvt = L.dvt || t; if (L.hoi("U", "ĐỔI VAI", L.dvt)) { L.bam("U"); L.dv = 13; L.dvt = null; } else if (L.xong[L.dvt] === "hut") { L.dv = 8; L.dvt = null; } } }
          if (rd.di) { const T = A.near(4), di = T && T.k === "di"; if (di) { L.ne(); return L.di(b, 2.2); } } return L.danh(.3); }
        case "4chiu": { L.ne(); const T = A.near(30); if (T && T.d < 3.2 && L.danhT <= 0) { L.bam("J"); L.danhT = .3; } return b.st === "ghut" && b.fired ? { x: m.x * -.05, y: -1 } : L.di(T ? { x: T.x, y: Math.min(T.y, 6) } : { x: 0, y: -4 }, 1.6); }
        case "4cho": if (L.hoi("F", "HOÁ THẦN", "kiemton")) L.bam("F"); else if (L.xong.kiemton === "hut") L.quen("kiemton"); return YEN;
        case "4u": { if (rd.u > 0 && !rd.nghi) return YEN; const t = "u12_" + rd.u; if (L.hoi("U", "NỐI CHIÊU", t)) { L.quen(t); L.bam("U"); } else if (L.xong[t] === "hut") L.quen(t); return YEN; }
        case "5duoi": { const q = rd.duong[rd.w], v = rd.vc, d = hyp(v.x - m.x, v.y - m.y); if (d < 3.4 && v.nghi <= 0) { L.vn = L.vn || ++L.nhip; if (L.hoi("L", "CHẠY!", "vc" + L.vn)) { L.xong["vc" + L.vn] = "roi"; L.bam("L"); } } else L.vn = 0; return toi(m, q.x, q.y, L.Q ? .75 : 1); }
        case "5cho": if (L.hoi("U", "TIẾNG THỨ NĂM", "nam")) L.bam("U"); else if (L.xong.nam === "hut") L.quen("nam"); return YEN;
      } return YEN;
    },
  };
  const EN = { "BÁO TRƯỚC": "CALL IT", "ĐI THẲNG": "STRAIGHT ON", "ĐỨNG CHẮN": "STAND IN FRONT", "HỎI MÂY": "ASK THE CLOUD", "BƯỚC RA SÁNG": "INTO THE LIGHT", "NÓI THẬT": "TELL THE TRUTH", "DỪNG LẠI": "STOP", "NHƯỜNG ĐƯỜNG": "GIVE WAY", "GỌI": "CALL OUT", "GÁY KHẼ": "CROW SOFTLY", "MỞ CỔNG": "OPEN THE GATE", "ĐỔ CỐI": "TIP THE MORTAR", "TUYỆT CHIÊU": "ULTIMATE", "CÀO TIẾP": "KEEP CLAWING", "HOÁ THẦN": "TRANSFORM", "GỌI TÊN": "CALL THE NAME", "GIÚP MỘT TAY": "LEND A HAND", "ĐỔI VAI": "TAG IN", "HÚT CẠN": "DRINK IT DRY", "SOI NẮNG": "PULL THE SUN", "NỐI CHIÊU": "CHAIN IT", "CHẠY!": "RUN!", "TIẾNG THỨ NĂM": "THE FIFTH KNOCK", "NÉ!": "DODGE!", "CÀO!": "CLAW!" };
  const api = { Lai, DO, NAO, CHAM, EN }, CHU = typeof module !== "undefined" ? require("./chu.js") : root.HChu; for (const k in EN) if (!CHU.EN[k]) CHU.EN[k] = EN[k]; if (typeof module !== "undefined") module.exports = api; else root.HTuLai = api;
})(typeof self !== "undefined" ? self : this);
