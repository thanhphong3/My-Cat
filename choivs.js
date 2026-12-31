/* Đối kháng, phần nhìn và bấm: bảng chọn đấu sĩ, bảng máu hai bên, chữ và tiếng trong trận, bảng kết quả. Luật ở doikhang.js, hình ở canh3d.js.
   game.js đưa vào một bộ đồ nghề G (vẽ chữ, vẽ thanh, phát tiếng, mở bảng...) và gọi lại các hàm bên dưới */
(function (root) {
  const DK = root.HDoiKhang, CH = root.HChu, _ = (vi, en) => (CH.EN[vi] = en, vi); Object.assign(CH.EN, DK.EN);
  const SAN = { ty: _("Gốc đa kinh thành chuột", "Rat City Under the Banyan"), suu: _("Ruộng cày sớm mai", "Morning Fields"), dan: _("Đường núi lên cổng Trời", "Mountain Road to Heaven's Gate"), mao: _("Hồ sen đêm", "Lotus Lake at Night"), thin: _("Vịnh đá mù sương", "Misty Stone Bay"), ti: _("Chợ bến đá", "Stone Quay Market"), ngo: _("Đồng cỏ giữa trưa", "Noon Meadow"), mui: _("Cầu đá trên biển mây", "Bridge over the Clouds"), than: _("Rừng tiếng vọng", "Echo Forest"), dau: _("Phố đèn lồng", "Lantern Street"), tuat: _("Cổng làng chập tối", "Village Gate at Dusk"), hoi: _("Làng gốm nung đêm", "Kiln Village"), trang: _("Cung trăng", "Moon Palace") };
  const MUCM = [["de", _("Dễ", "Easy")], ["thuong", _("Thường", "Normal")], ["kho", _("Khó", "Hard")]];
  for (const [vi, en] of [["Đối kháng", "Versus"], ["Chọn đấu sĩ của bạn", "Pick your fighter"], ["Chọn đối thủ", "Pick your opponent"], ["Chọn sân đấu", "Pick a stage"], ["Con giáp", "Zodiac"], ["Boss đã hạ", "Beaten bosses"], ["BẠN", "YOU"], ["MÁY", "BOT"], ["Tiếp", "Next"], ["Đấu!", "Fight!"], ["Ngẫu nhiên", "Random"], ["Máy đánh", "Bot level"], ["Chưa mở: qua chương này trong Hành trình", "Locked: reach this chapter in Journey"], ["Chưa mở: hạ boss này trong Hành trình", "Locked: beat this boss in Journey"], ["Hạ boss trong Hành trình thì điều khiển được boss đó ở đây.", "Beat a boss in Journey to play as it here."],
    ["HIỆP CUỐI", "FINAL ROUND"], ["GIAO CHIẾN!", "FIGHT!"], ["HẠ GỤC!", "K.O.!"], ["TOÀN THẮNG!", "PERFECT!"], ["HẾT GIỜ!", "TIME UP!"], ["BẤT PHÂN THẮNG BẠI!", "DRAW!"], ["NỔI GIẬN!", "ENRAGED!"], ["LƯỚT CHUẨN!", "PERFECT DASH!"], ["CHOÁNG! DỒN ĐÒN!", "STUNNED! GO!"], ["BỊ CHOÁNG! BẤM LIÊN TỤC!", "DIZZY! MASH!"], ["THẦN KHÍ ĐẦY! BẤM F ĐỂ NỔI GIẬN", "SPIRIT FULL! PRESS F TO RAGE"], ["THẦN KHÍ ĐẦY! CHẠM NÚT ✦ ĐỂ NỔI GIẬN", "SPIRIT FULL! TAP ✦ TO RAGE"], ["ĐỦ NỘ! BẤM U TUNG TUYỆT KỸ", "RAGE READY! PRESS U"], ["ĐỦ NỘ! CHẠM ★ TUNG TUYỆT KỸ", "RAGE READY! TAP ★"],
    ["Góc nhìn", "Camera"], ["Sau lưng", "Behind"], ["Ngang", "Side"], ["Lướt", "Dash"], ["Nổi giận", "Rage"], ["giữ", "hold"], ["Đấu lại", "Rematch"], ["Đổi đấu sĩ", "Change fighters"], ["Bạn thắng", "You win"], ["Máy thắng", "The bot wins"], ["Hoà", "Draw"], ["Quay lại", "Back"], ["Bỏ một vạch nộ, đòn mạnh hơn", "Costs one rage bar"], ["Nhảy", "Jump"], ["Hoá thần", "God form"], ["Cách", "Space"], ["Hai đấu sĩ, hai hiệp thắng", "Two fighters, first to two rounds"]]) if (!CH.EN[vi]) CH.EN[vi] = en;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;

  root.HChoiVS = G => {
    const { el, T, store, HT, TRAN } = G, V = () => CH.lang === "vi", hop = G.hop; let X = null, xem = null, xemT = 0, hen = 0, buoc = 0, kho = null, C = null, lag = [1, 1], luc = 0, het = false, khoaT = 0;
    const anh = {}, hinhThu = id => root.HConGiap.svg(id), layAnh = f => { const k = f.loai + f.id; if (anh[k]) return anh[k]; const i = anh[k] = new Image(); if (f.loai === "boss") i.src = `img/${f.id}.webp`; else { let s = hinhThu(f.id); if (!/ width=/.test(s.slice(0, s.indexOf(">")))) s = s.replace("<svg", '<svg width="160" height="160"'); if (!s.includes("xmlns")) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'); i.src = "data:image/svg+xml," + encodeURIComponent(s); } return i; };
    const ten = f => f.loai === "thu" ? (V() ? "" : "") + (V() ? G.ZI : G.CON_EN)[f.id] : T(TRAN[f.id].ten), tenDai = f => f.loai === "thu" ? V() ? `${root.HVai.VAI[DK.THU[f.id]].ten} ${G.ZI[f.id]}` : G.CON_EN[f.id] : ten(f), phu = f => f.loai === "thu" ? f.id === "mao" ? "Mặc Liên" : "" : T(TRAN[f.id].phu), mau = f => f.loai === "thu" ? G.ZI_MAU[f.id] : G.mauQuai(f.id), cung = (a, b) => a && b && a.loai === b.loai && a.id === b.id;
    const goi = (f, s) => root.HVai.goi(DK.THU[f.id], s);
    /** tên các nút của một đấu sĩ: [phím, tên, có phải giữ không] */
    const nut = f => { if (f.loai === "thu") return [["J", goi(f, "Cào")], ["K", goi(f, "Ném sen")], ["G", goi(f, root.HChieu.theo("chuong").ten)], ["L", goi(f, "Né")], ["U", "Tuyệt chiêu"], ["F", "Hoá thần"]]; const N = DK.NUT[f.id], t = k => DK.TENDON(f.id, N[k][0]); return [["J", t("J")], ["K", t("K")], ["G", t("G")], ["N", t("N")], ["L", "Lướt"], ["U", t("U")], ["F", "Nổi giận"]]; };

    /* ================================================================ bảng chọn */
    const doc = k => { try { return JSON.parse(store.get("vs." + k)); } catch { return null; } }, coF = f => !!f && !!kho[f.loai] && kho[f.loai].includes(f.id);
    /** góc nhìn: đổi được ở bảng chọn (nút data-g) và ngay trong trận (nút #mgoc, phím V, nút Select của tay cầm), nhớ cho lần sau */
    const nutGoc = G.$("mgoc"), laSau = () => store.get("vs.goc") !== "ngang", tenGoc = () => T("Góc nhìn") + ": " + T(laSau() ? "Sau lưng" : "Ngang");
    function apGoc() { if (G.view) G.view.vsSau = laSau(); nutGoc.classList.toggle("ngang", !laSau()); nutGoc.setAttribute("aria-label", tenGoc()); nutGoc.title = tenGoc() + " (V)"; for (const b of hop.querySelectorAll("[data-g]")) b.textContent = tenGoc(); }
    function doiGoc() { store.set("vs.goc", laSau() ? "ngang" : "sau"); G.play("chon"); apGoc(); G.tatGiu(); }
    nutGoc.onclick = e => { e.currentTarget.blur(); if (X && G.screen === "choi") doiGoc(); };
    function mo() {
      kho = DK.kho(HT, G.soXong, G.moChuong); if (!kho.thu.length) kho.thu = ["ty"]; if (!kho.san.length) kho.san = ["ty"]; X = null; het = false; const a = doc("a"), b = doc("b"), s = store.get("vs.san"); C = { a: coF(a) ? a : { loai: "thu", id: kho.thu.includes("mao") ? "mao" : kho.thu[0] }, b: coF(b) ? b : kho.boss.length ? { loai: "boss", id: kho.boss[0] } : { loai: "thu", id: kho.thu[kho.thu.length > 1 ? 1 : 0] }, san: kho.san.includes(s) ? s : kho.san[kho.san.length > 1 ? Math.min(3, kho.san.length - 1) : 0], muc: MUCM.some(m => m[0] === store.get("vs.muc")) ? store.get("vs.muc") : "thuong" };
      buoc = 0; G.go("vschon"); if (G.view) G.view.sanVs(); apGoc(); dung(); xemMoi(0);
    }
    /** dựng lại hai đấu sĩ xem trước, đợi người chơi ngừng lướt một nhịp cho đỡ nặng */
    function xemMoi(cho = 160) { clearTimeout(hen); hen = setTimeout(() => { if (G.screen !== "vschon" || !C) return; xem = new DK.Tran([C.a, C.b], C.san, "de", () => {}, Math.random, { may0: true }); if (G.view) G.view.reset(); }, cho); }
    function nen(dt) { if (!xem) return false; xemT += dt; const w = buoc < 2 ? .15 + 1.95 * (.5 - .5 * Math.cos(xemT * .5)) : 0; xem.chayTinh(dt); xem.gd = "chao"; xem.xem = true; xem.t = buoc === 0 ? w : buoc === 1 ? 2.2 + w : 4.6; G.view.vs(dt, xem); return true; }
    const dat = (k, v) => { C[k] = v; store.set("vs." + (k === "san" ? "san" : k), typeof v === "string" ? v : JSON.stringify(v)); capNhat(); if (k !== "muc") xemMoi(); };
    function toi() { if (buoc < 2) { buoc++; G.play("chon"); dung(); } else bat(); }
    function lui() { G.play("chon"); if (buoc > 0) { buoc--; dung(); } else { C = null; xem = null; clearTimeout(hen); if (G.view) G.view.reset(); G.home(); } }
    const o_ = (f, mo_, nhan) => { const b = el("button", null, "vo"); b.dataset.k = nhan; b.setAttribute("aria-label", nhan); b.title = nhan; if (f.loai === "boss") { const i = el("img"); i.loading = "lazy"; i.src = `img/${f.id}.webp`; i.alt = ""; b.append(i); } else { b.classList.add("thu"); b.style.setProperty("--hinh", root.HConGiap.anh(hinhThu(f.id))); b.style.setProperty("--mau", G.ZI_MAU[f.id]); } b.disabled = !mo_; return b; };
    let O = [];
    function dung() {
      const L = el("div", null, "vsl"), dau = el("div", null, "vsd"), k = buoc === 0 ? "a" : buoc === 1 ? "b" : "san"; O = [];
      const them = (hang, b, gia) => { if (!b.disabled) { let t = 0; const chon = () => { const v = gia(); if (k === "san" ? C.san !== v : !cung(C[k], v)) { t = performance.now(); G.play("chon", .5, 1.15); dat(k, v); } }; b.onfocus = () => { if (!b.dataset.q) chon(); }; b.onclick = () => { if (b.dataset.q) { dat(k, gia()); G.play("chon"); return; } if ((k === "san" ? C.san === gia() : cung(C[k], gia())) && performance.now() - t > 380) toi(); else chon(); }; } hang.append(b); O.push([b, gia]); };
      const nhom = (chu, dem) => { const n = el("p", null, "nhan"); n.append(T(chu), el("b", dem)); return n; };
      if (buoc < 2) {
        const g = el("div", null, "vsg"), h1 = el("div", null, "vsh"), h2 = el("div", null, "vsh"); const Z = Object.keys(DK.THU); for (const id of Z) { const m = kho.thu.includes(id), b = o_({ loai: "thu", id }, m, tenDai({ loai: "thu", id })); if (!m) b.title = T("Chưa mở: qua chương này trong Hành trình"); them(h1, b, () => ({ loai: "thu", id })); }
        const DS = []; for (const D of Object.values(HT.DUONG)) for (const c of D.chuong) if (DK.NUT[c.quai]) DS.push(c.quai); for (const id of DS) { const m = kho.boss.includes(id), b = o_({ loai: "boss", id }, m, m ? T(TRAN[id].ten) : "???"); if (!m) b.title = T("Chưa mở: hạ boss này trong Hành trình"); them(h2, b, () => ({ loai: "boss", id })); }
        const r = el("button", "?", "vo hoi"); r.dataset.q = 1; r.setAttribute("aria-label", T("Ngẫu nhiên")); r.title = T("Ngẫu nhiên"); them(h1, r, () => { const t = [...kho.thu.map(id => ({ loai: "thu", id })), ...kho.boss.map(id => ({ loai: "boss", id }))]; return t[Math.random() * t.length | 0]; });
        g.append(nhom("Con giáp", ` ${kho.thu.length}/12`), h1, nhom("Boss đã hạ", ` ${kho.boss.length}/${DS.length}`), h2); if (!kho.boss.length) g.append(el("p", "Hạ boss trong Hành trình thì điều khiển được boss đó ở đây.", "phu")); L.append(g);
      } else { const g = el("div", null, "vsg vss"); for (const id of Object.keys(SAN)) { if (id === "trang" && !kho.san.includes(id)) continue; const m = kho.san.includes(id), b = el("button", null, "xien vsan"), i = el("i"); i.style.setProperty("--hinh", root.HConGiap.anh(hinhThu(id === "trang" ? "ket" : id))); i.style.setProperty("--mau", G.ZI_MAU[id] || "#ffd98a"); b.append(i, el("span", SAN[id])); b.disabled = !m; them(g, b, () => id); } L.append(g); }
      const h = el("div", null, "hang vsn"), nx = el("button", buoc < 2 ? "Tiếp" : "Đấu!", "xien chinh"), bk = el("button", "Quay lại", "xien nhe"); nx.onclick = toi; bk.onclick = lui; h.append(nx, bk);
      if (buoc > 0) { const m = el("div", null, "vsm"); m.append(el("span", "Máy đánh", "nhan")); for (const [id, t] of MUCM) { const b = el("button", t, "xien nho"); b.dataset.m = id; b.onclick = () => { G.play("chon"); dat("muc", id); }; m.append(b); } h.append(m); }
      { const b = el("button", tenGoc(), "xien nho vsgoc"); b.dataset.g = 1; b.onclick = doiGoc; h.append(b); }
      for (const [i, f] of [[0, "a"], [1, "b"]]) { const s = el("button", null, "vsf " + f + (buoc === i ? " dang" : "")); s.dataset.f = f; s.onclick = () => { G.play("chon"); buoc = i; dung(); }; dau.append(s); if (!i) dau.append(el("h2", ["Chọn đấu sĩ của bạn", "Chọn đối thủ", "Chọn sân đấu"][buoc])); }
      hop.replaceChildren(dau, L, h); capNhat(); setTimeout(() => { if (G.screen !== "vschon") return; const c = O.find(([b, g]) => !b.dataset.q && !b.disabled && (buoc === 2 ? g() === C.san : cung(g(), C[k]))); if (c) c[0].focus({ preventScroll: false }); }, 60);
    }
    function capNhat() {
      const k = buoc === 0 ? "a" : buoc === 1 ? "b" : "san"; for (const [b, g] of O) { if (b.dataset.q) continue; const v = g(); b.setAttribute("aria-pressed", String(k === "san" ? v === C.san : cung(v, C[k]))); b.classList.toggle("p1", k !== "san" && buoc === 1 && cung(v, C.a)); }
      for (const b of hop.querySelectorAll("[data-m]")) b.setAttribute("aria-pressed", String(b.dataset.m === C.muc)); for (const s of hop.querySelectorAll("[data-f]")) { const f = C[s.dataset.f], p = el("span", phu(f), "phu"), d = el("dl"); for (const [n, t] of nut(f)) d.append(el("dt", n === "G" ? T("giữ") + " K" : n === "N" ? T("Cách") : n), el("dd", t)); s.style.setProperty("--mau", mau(f)); s.replaceChildren(el("small", s.dataset.f === "a" ? "BẠN" : "MÁY"), el("b", tenDai(f)), p, d); }
    }
    /** mũi tên bàn phím hay tay cầm: đi sang ô bên cạnh là chọn luôn ô đó */
    const phimChon = e => { const h = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (h) { e.preventDefault(); G.chonKe(...h); return true; } return false; };

    /* ================================================================ vào trận */
    function bat() { G.play("vaocham"); clearTimeout(hen); xem = null; for (const k of ["a", "b"]) store.set("vs." + k, JSON.stringify(C[k])); lai(); }
    function lai() { X = null; het = false; lag = [1, 1]; G.vao(() => { G.view.sanVs(); apGoc(); X = new DK.Tran([C.a, C.b], C.san, C.muc, nghe); G.datAr(X.F[0].A); }); pad(true); G.nhac(bai()); for (const f of [C.a, C.b]) { layAnh(f); if (f.loai === "boss") G.nhac(f.id); } }
    function bo() { X = null; xem = null; clearTimeout(hen); pad(false); }
    const bai = () => C.b.loai === "boss" ? C.b.id : C.a.loai === "boss" ? C.a.id : (HT.DUONG[C.san === "trang" ? "ket" : C.san].chuong[X && X.hiep > 2 ? 2 : 1] || {}).quai || "cua";
    /** tên đòn nằm ngay trên nút của màn chạm */
    function pad(co) { for (const k in G.padB) delete G.padB[k].dataset.t; document.body.classList.toggle("vsb", co); if (co) for (const [k, t] of nut(C.a)) if (G.padB[k] && !(C.a.loai === "thu" && "JKL".includes(k))) G.padB[k].dataset.t = T(t); }
    const toiF = () => X && X.F[0], laBoss = () => !!X && X.F[0].loai === "boss";
    /** ai gây ra sự kiện: sân chung thì phải suy từ tên */
    const cua = (n, A) => /^(vs|bosne)/.test(n) ? X.F.find(f => f.loai === "boss" && f.A === A) || X.F.find(f => f.A === A) : X.F.find(f => f.loai === "thu" && f.A === A) || null;
    function nghe(i, n, d, A) {
      if (!A || !A.vs) return; const cu = X; X = A.vs; try { su(i, n, d, A); } finally { if (cu) X = cu; } }
    function su(i, n, d, A) {
      const f = cua(n, A), toi_ = !!f && f.i === 0;
      if (n === "hiep") { luc = G.now; lag = [1, 1]; G.datAr(X.F[0].A); G.xoaFx(); G.view.reset(); G.pads(); if (X.hiep > 1) G.play("hien", .7, .8); else if (C.b.loai === "boss") setTimeout(() => X && G.screen === "choi" && G.gam(C.b.id, .8), 2200); return; }
      if (n === "giaochien") { G.play("choang", .8, 1.2); G.play("trungnang", .7, .8); G.pads(); return; }
      if (n === "hetgio") { G.play("canhbao", .9); return; }
      if (n === "vsko") { G.tatGiu(); G.xoaFx(); G.pads(); if (d.kieu === "ko") { G.play("trungnang", 1, .6); G.play("songda", .8, .8); G.chop("#ffffff", .75); G.duck(.85, 1.6); G.lac(500, 1, 1); if (navigator.vibrate) navigator.vibrate([90, 40, 180]); } G.view.on("kiet"); return; }
      if (n === "vsket") { if (!d.cuoi || !d.cat) { const g = X.F[1 - X.nga]; G.play("thang", .55); if (g.loai === "boss") G.gam(g.id, .8); } return; }
      if (n === "vstan") { G.play("thang", .8); return; }
      if (n === "vshet") { het = true; setTimeout(() => { if (X && het) kq(); }, 300); return; }
      if (n === "vsgam") { G.gam(f.id, 1); G.lac(600, .7, .9); G.play("thang", .6); return; }
      if (/^(vs|bosne)/.test(n)) { G.vw(A).on(n, d); const m = G.mau;
        if (n === "vsluot") G.play("ne", .8, .7); else if (n === "bosne") { G.play("nechuan"); if (toi_) { G.bao("LƯỚT CHUẨN!", m.L, 46); G.duck(.5, .5); } } else if (n === "vsky") { G.play("hien", 1, .6); G.play("tuongtia", .8, .8); G.bao(T(DK.TENDON(f.id, d)).toUpperCase() + "!", toi_ ? "#ffcf6a" : "#ff7a6b", 58, null, 1.3); G.lac(200, .4, .6); G.pads(); }
        else if (n === "vscuong") { G.gam(f.id, 1); G.chop(m.F, .35); G.bao("NỔI GIẬN!", toi_ ? m.F : "#ff7a6b", 66, null, 1.4); G.lac(400, .8, .9); G.pads(); } else if (n === "vsxiu") { G.play("choang"); G.bao(toi_ ? "BỊ CHOÁNG! BẤM LIÊN TỤC!" : "CHOÁNG! DỒN ĐÒN!", toi_ ? "#ff7a6b" : "#ffcf6a", 50, null, 1.5); }
        else if (n === "vsno" && toi_) { G.play("hoanhao", .9, .62 + .15 * d); if (d === 1) G.bao(G.touch ? "ĐỦ NỘ! CHẠM ★ TUNG TUYỆT KỸ" : "ĐỦ NỘ! BẤM U TUNG TUYỆT KỸ", m.U, 38, null, 1.4); G.pads(); } else if (n === "vsthan" && toi_) { G.play("hoanhao", 1, .5); G.play("hien", .7, .8); G.bao(G.touch ? "THẦN KHÍ ĐẦY! CHẠM NÚT ✦ ĐỂ NỔI GIẬN" : "THẦN KHÍ ĐẦY! BẤM F ĐỂ NỔI GIẬN", m.F, 38, null, 1.8); G.pads(); }
        return; }
      const thu = X.F.find(q => q.loai === "thu" && q.A === A), im = !thu || thu.i !== 0; if (n === "dau" && im && thu) { G.vw(A).on(n, d); G.play("trung", .8, .9); if (X.S.length === 1) G.soDon({ x: A.m.x, y: A.m.y, z: A.m.z + 1, dmg: Math.round(d.dmg), nang: d.dmg > 14 }, ""); return; } if (n === "ket" || n === "vaotran") { G.vw(A).on(n, d); return; } G.td(A, n, d, im);
    }

    /* ================================================================ nút bấm */
    function bam(k) { if (!X) return; if (X.gd === "chao") { if (X.hiep === 1 && X.t < 4.4 && X.t > .4) X.t = 4.4; return; } if (X.gd === "ket" && (X.cat === "tan" || X.cat === "gam" || !X.cat) && X.t > .9) { X.t = 9; return; } X.bam(0, k === "*" ? "K" : k); }
    function tha(k) { if (X) X.tha(0, k === "*" ? "K" : k); }
    const duNo = () => { const f = toiF(); if (!f || X.gd !== "danh" || X.dong) return 0; return f.loai === "boss" ? Math.floor(f.L.no / 100) : f.A.mode === "danh" ? f.A.capNo : 0; }, duThan = () => { const f = toiF(); if (!f || X.gd !== "danh" || X.dong) return false; return f.loai === "boss" ? f.L.tk >= 100 && !f.L.xong && f.L.cuong <= 0 : root.HHoaThan.san(f.A); };

    /* ================================================================ bảng máu và chữ */
    const banner = (u, chu, mau_, y, co = 74) => { if (!(u > 0 && u < 1)) return; const { poly, text, vuaKhung } = G, p = smooth(u * 7) * smooth((1 - u) * 6), t = T(chu); poly([[-1000, y - 52], [1000, y - 40], [1000, y + 52], [-1000, y + 40]], "#0b0e1c", .62 * p); poly([[-1000, y + 40], [1000, y + 52], [1000, y + 57], [-1000, y + 45]], mau_, p); poly([[-1000, y - 57], [1000, y - 45], [1000, y - 40], [-1000, y - 52]], mau_, p); text(t, (60 * (1 - smooth(u * 4)) - 26 * u) * (G.VX > 200 ? .4 : 1), y, vuaKhung(t, co, G.VX > 200 ? 130 : 80), "#fff1d6", p, { out: 4, rot: .006 }); };
    const to = (u, chu, col, y, co = 128) => { if (!(u > 0 && u < 1)) return; const s = G.vuaKhung(chu, co, 70); G.text(chu, 0, y, s * (1.7 - .7 * smooth(u * 7) + .06 * u), col, smooth(u * 9) * (1 - smooth((u - .84) / .16)), { out: 6, rot: .02 }); };
    function chan(f, x, y, r, col) { const { c, disc, ring } = G, i = layAnh(f); disc(x, y, r + 5, "#0b0e1c", .9); G.al(1); c.save(); c.beginPath(); c.arc(x, -y, r, 0, TAU); c.clip(); c.fillStyle = f.loai === "thu" ? mau(f) : "#123a56"; c.fillRect(x - r, -y - r, 2 * r, 2 * r); if (i.complete && i.naturalWidth) { const k = f.loai === "thu" ? 1.72 : 2; c.drawImage(i, x - r * k / 2, -y - r * k / 2, r * k, r * k); } c.restore(); ring(x, y, r + 1.5, 3, col, 1); }
    function hud(dt) {
      if (!X) return; const { bar, text, disc, ring, lotus, at, button, poly } = G, { VX, VY, K, now, mau: MAU } = G, w2 = 640 - VX, top = 360 - VY, hep = G.doc3, dien = X.dong, tu = X.gd === "ket" && /^(than|nhip|tuyet)$/.test(X.cat), giua = hep ? -30 : -150 + VY * .6;
      const dai = dien || tu ? 58 : X.gd === "chao" && X.hiep === 1 && X.t < 4.4 ? 44 : 0; G.vien(dai); G.canh(X.gd !== "danh" && !(tu && X.cat === "nhip" && X.nga === 1) || !!dien);
      /* ---- hai thanh máu */
      const hien = dien || tu || X.gd === "chao" && X.hiep === 1 && X.t < 4.3 || X.gd === "ket" && X.cuoi || X.gd === "het" ? 0 : 1, z = hep ? 1 : Math.min(K, Math.max(1, w2 / 520));
      if (hien) {
        const r = hep ? 21 : 34 * z, tg = hep ? 25 : 40 * z, y = top - (hep ? 44 : 60 * z), m = hep ? 8 : 22, W = w2 - tg - m - 2 * r - (hep ? 6 : 14), h = hep ? 12 : 20 * z;
        X.F.forEach((f, i) => { const s = i ? 1 : -1, v = clamp(f.mau), px = s * (w2 - m - r), x0 = s * tg, o = (a, b, yy, hh, col, al = 1) => { const p = s * a, q = s * b, k = hh * .45 * -s; poly([[p, yy], [q, yy], [q - k * 0 + s * hh * .3, yy + hh], [p + s * hh * .3, yy + hh]], col, al); }; lag[i] += (v - lag[i]) * Math.min(1, dt * (lag[i] > v ? 2.2 : 12));
          o(tg - 4, tg + W + 5, y - 4, h + 8, "#0b0e1c", .88); if (v > 0 || lag[i] > .003) o(tg, tg + W * lag[i], y, h, "#ffffff", .8); if (v > 0) { o(tg, tg + W * v, y, h, v < .25 && Math.floor(now * 7) % 2 ? "#ff7a6b" : i ? "#ffa24a" : "#3ff0c8"); o(tg + 2, tg + W * v - 2, y + h * .56, h * .28, "#ffffff", .3); }
          /* nộ ba vạch và thần khí */
          const y2 = y - (hep ? 11 : 17 * z), h2 = hep ? 5 : 8 * z, W2 = W * (hep ? .92 : .74), g = 4, w3 = (W2 - 2 * g) / 3; for (let j = 0; j < 3; j++) { const a = tg + W - W2 + j * 0 + (2 - j) * (w3 + g), u = clamp(f.no / 100 - j); o(a - 1.5, a + w3 + 1.5, y2 - 2, h2 + 4, "#0b0e1c", .85); if (u > 0) o(a + w3 * (1 - u), a + w3, y2, h2, u >= 1 ? Math.floor(f.no / 100) === 3 && Math.floor(now * 6) % 2 ? "#ffffff" : G.CAPNO[j + 1][0] : G.CAPNO[j + 1][1]); }
          const cu = f.loai === "boss" ? f.L.cuong > 0 ? f.L.cuong / DK.SO.cuong.T : -1 : f.A.tuong ? clamp(f.A.tuong.t / f.A.tuong.T) : -1, tk = cu >= 0 ? 1 : clamp(f.tk / 100), y3 = y2 - (hep ? 7 : 10 * z), h3 = hep ? 2.5 : 4 * z; o(tg + W - W2 - 1, tg + W + 1, y3 - 1.5, h3 + 3, "#0b0e1c", .85); if (tk > 0) o(tg + W - W2 * tk, tg + W, y3, h3, tk >= 1 && Math.floor(now * 7) % 2 ? "#ffffff" : MAU.F);
          chan(X.hai[i], px, y - (hep ? 2 : 4 * z), r, i ? "#ff7a6b" : "#3ff0c8"); const tn = tenDai(X.hai[i]).toUpperCase(), cn = hep ? 14 : 21 * z; text(tn, s * (tg + W - 2), y + h + cn * .62, G.vuaKhung(tn, cn, 2 * w2 - W), "#fff1d6", 1, { align: i ? "right" : "left", out: 2 });
          for (let j = 0; j < DK.SO.thang; j++) { const X0 = s * (tg + (hep ? 10 : 16 * z) + j * (hep ? 17 : 26 * z)), Y0 = y + h + (hep ? 9 : 14 * z), co = X.thangH[i] > j; if (co) lotus(X0, Y0, hep ? 9 : 13 * z, "#ffcf6a", 1, 8, now * .5, .3, .2); disc(X0, Y0, hep ? 4 : 5.5 * z, co ? "#fff1d6" : "#0b0e1c", .9); if (!co) ring(X0, Y0, hep ? 4.5 : 6.5 * z, 2, "#7f8bb0", 1); } });
        const gio = Math.ceil(X.con), gap = gio <= 10 && X.gd === "danh"; disc(0, y + h * .3, tg - 3, "#0b0e1c", .92); ring(0, y + h * .3, tg - 4, 3, gap ? "#ff7a6b" : "#ffcf6a", 1, X.con / DK.SO.thoi); text(String(gio), 0, y + h * .3, (hep ? 25 : 38 * z) * (gap ? 1.12 + .1 * Math.sin(now * 12) : 1), gap ? "#ff7a6b" : "#fff1d6", 1, { out: 0 });
      }
      /* ---- chữ của từng đoạn */
      const t = X.t, f0 = X.hai[0], f1 = X.hai[1], cuoiH = X.thangH[0] === 1 && X.thangH[1] === 1; if (X.gd === "chao") { if (X.hiep === 1) { banner((t - .15) / 2.0, tenDai(f0), mau(f0), -225 + VY * .5); banner((t - 2.35) / 2.0, tenDai(f1), mau(f1), -225 + VY * .5); } const u = X.hiep === 1 ? (t - 4.4) / .8 : (t - .7) / 1.5; to(u, cuoiH ? T("HIỆP CUỐI") : V() ? `HIỆP ${X.hiep}` : `ROUND ${X.hiep}`, "#fff1d6", 20, 110); }
      if (X.gd === "danh" && !dien) { to(t / .85, "GIAO CHIẾN!", "#ffcf6a", 20, 112); const f = toiF(), e = f.e, cao = f.loai === "thu" ? f.A.tuong ? 3.4 : 2.1 : (f.A.focus.z || 1) + 1.8, [x, y, ok] = G.viTri(e.x, e.y, (f.loai === "thu" ? e.z : 0) + cao); if (ok) { const q = 3 * Math.sin(now * 5), b = clamp(y, -300 + VY, 230 - VY) + q; poly([[x - 11, b + 15], [x + 11, b + 15], [x, b]], "#0b0e1c", .8); poly([[x - 8, b + 13], [x + 8, b + 13], [x, b + 3]], "#3ff0c8", .95); } }
      if (X.gd === "ko") { const g = X.kieu === "gio" ? "HẾT GIỜ!" : X.kieu === "hoa" ? "BẤT PHÂN THẮNG BẠI!" : "HẠ GỤC!"; to((t - .05) / 1.25, g, "#fff1d6", giua, 140); if (X.hoanhao && X.kieu === "ko") to((t - 1.2) / .8, "TOÀN THẮNG!", "#ffcf6a", giua, 100); }
      if (X.gd === "ket" && !tu) { const g = X.hai[1 - X.nga]; if (X.cuoi) { const k = smooth((t - .3) * 3); if (k > 0) thang(g, k); } else banner((t - .1) / 2.2, V() ? tenDai(g) + " thắng" : tenDai(g) + " wins", mau(g), -225 + VY * .5, 60); }
      if (X.gd === "het" && X.thang >= 0) thang(X.hai[X.thang], 1);
      /* tên tuyệt chiêu, tên thần tướng, tên đòn dứt điểm */
      const A = dien || (tu ? X.F[1 - X.nga].A : null); if (A && A.mode === "tuyet" && A.tc) { const [m, , , t0, d] = G.CAPNO[A.tc.cap]; banner((A.mt - t0) / d, G.tenTC(A, A.tc.cap), m, hep ? -230 : -205, 70); } else if (A && A.mode === "bien") { const H = root.HHoaThan.CANH; banner((A.mt - H.oai - .25) / (H.T - H.oai - .3), G.tenThan(A), MAU.F, hep ? -230 : -205, 70); } else if (A && A.tu && A.tu.gd === "than") { const D = root.HKich.DUT, cc = root.HHoaThan.VAI[A.vai]; if (cc) banner((A.tu.t - D.thu - .1) / (D.no - D.thu - .15), root.HHoaThan.DUT[cc.id], MAU.F, hep ? -230 : -205, 70); }
      if (X.gd === "ket" && X.cat === "nhip" && X.nga === 1) G.prompt();
      /* ---- phím cho máy tính */
      if (!G.touch && X.gd === "danh" && !dien) { const L = [["N", C.a.loai === "boss" ? DK.TENDON(C.a.id, DK.NUT[C.a.id].N[0]) : "Nhảy"], ...nut(X.hai[0]).filter(x => x[0] !== "N")], b = toiF(), n = L.length, kc = Math.min(hep ? 46 : 88, (2 * w2 - 30) / n), kt = hep ? .27 : .42, y = -360 + VY + (hep ? 34 : 62); L.forEach(([k, chu], i) => { const x = w2 - 20 - kc * (n - i - .5), kk = k === "G" ? "K" : k, sang = k === "U" ? duNo() > 0 : k === "F" ? duThan() : !(b.loai === "boss" && b.L.cd[k] > 0), a = sang ? 1 : .38; if (k === "N") { disc(x, y, 100 * kt * .44, "#0b0e1c", .8 * a); disc(x, y, 100 * kt * .38, "#4a6d9c", a); text("⤒", x, y - 1, 74 * kt, "#fff1d6", a, { out: 0 }); } else button(kk, x, y, kt * ((k === "U" || k === "F") && sang ? 1.12 + .08 * Math.sin(now * 8) : 1), 0, a, (k === "U" || k === "F") && sang ? now * 1.4 : 0); if (k === "G") text("giữ", x + 60 * kt, y + 52 * kt, hep ? 9 : 13, "#ffcf6a", a, { out: 2 }); const s = hep ? 9 : 14, c = G.c; const tt = T(chu); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; text(tt, x, y - (hep ? 26 : 40), s * Math.min(1, (kc - 5) / c.measureText(tt).width), "#fff1d6", a * .95, { out: 2 }); }); }
    }
    function thang(g, k) { const y = -205 + G.VY * .5, ta = X.hai[1 - (X.gd === "het" ? 1 - X.thang : X.nga)] === X.hai[0]; G.poly([[-1000, y - 62], [1000, y - 48], [1000, y + 66], [-1000, y + 50]], "#0b0e1c", .66 * k); G.poly([[-1000, y + 50], [1000, y + 66], [1000, y + 71], [-1000, y + 55]], mau(g), k); const t = (V() ? tenDai(g) + " thắng!" : tenDai(g) + " wins!").toUpperCase(); G.text(t, 40 * (1 - k), y + 10, G.vuaKhung(t, 72, 60), "#fff1d6", k, { out: 5 }); G.text(X.thangH[0] + " : " + X.thangH[1], 0, y - 38, 28, "#ffcf6a", k, { out: 2.4 }); }

    /* ================================================================ kết quả */
    function kq() {
      if (G.screen !== "choi") return; const i = X.thang, f = el("div", null, "dau"), t = el("div"), h = el("div", null, "vskq"); G.go("thang"); t.append(el("p", i < 0 ? "Hoà" : i ? "Máy thắng" : "Bạn thắng", "nhan"), el("h2", i < 0 ? "BẤT PHÂN THẮNG BẠI!" : tenDai(X.hai[i]))); f.append(t);
      X.hai.forEach((g, j) => { const o = o_(g, true, tenDai(g)); o.tabIndex = -1; o.classList.add(j ? "b" : "a"); if (i === j) o.classList.add("nhat"); h.append(o); if (!j) h.append(el("b", X.thangH[0] + " : " + X.thangH[1])); });
      G.box([f], [h], [["Đấu lại", lai], ["Đổi đấu sĩ", mo], ["Về màn hình chính", G.home]]);
    }
    const dungLai = () => [["Đấu lại", lai], ["Đổi đấu sĩ", mo]];
    return { doiGoc, mo, lui, nen, bat, lai, bo, bam, tha, hud, duNo, duThan, phimChon, dungLai, get X() { return X; }, get co() { return !!X; }, get C() { return C; }, set C(v) { C = v; }, get buoc() { return buoc; }, laBoss, bai, get kich() { if (!X) return 0; const m = Math.min(...X.F.map(f => f.mau)); return X.gd === "chao" ? 0 : X.thangH[0] + X.thangH[1] > 1 || m < .3 ? 2 : m < .65 ? 1 : 0; }, step(dt, i) { if (X) X.step(dt, i); } };
  };
})(window);
