/* Đối kháng, phần nhìn và bấm: bảng chọn đấu sĩ, bảng máu hai bên, chữ và tiếng trong trận, bảng kết quả. Luật ở doikhang.js, hình ở canh3d.js.
   game.js đưa vào một bộ đồ nghề G (vẽ chữ, vẽ thanh, phát tiếng, mở bảng...) và gọi lại các hàm bên dưới */
(function (root) {
  const DK = root.HDoiKhang, CH = root.HChu, _ = (vi, en) => (CH.EN[vi] = en, vi); Object.assign(CH.EN, DK.EN);
  const SAN = { ty: _("Gốc đa kinh thành chuột", "Rat City Under the Banyan"), suu: _("Ruộng cày sớm mai", "Morning Fields"), dan: _("Đường núi lên cổng Trời", "Mountain Road to Heaven's Gate"), mao: _("Hồ sen đêm", "Lotus Lake at Night"), thin: _("Vịnh đá mù sương", "Misty Stone Bay"), ti: _("Chợ bến đá", "Stone Quay Market"), ngo: _("Đồng cỏ giữa trưa", "Noon Meadow"), mui: _("Cầu đá trên biển mây", "Bridge over the Clouds"), than: _("Rừng tiếng vọng", "Echo Forest"), dau: _("Phố đèn lồng", "Lantern Street"), tuat: _("Cổng làng chập tối", "Village Gate at Dusk"), hoi: _("Làng gốm nung đêm", "Kiln Village"), trang: _("Cung trăng", "Moon Palace") };
  const MUCM = [["de", _("Dễ", "Easy")], ["thuong", _("Thường", "Normal")], ["kho", _("Khó", "Hard")]];
  for (const [vi, en] of [["Đối kháng", "Versus"], ["Chọn đấu sĩ của bạn", "Pick your fighter"], ["Chọn đối thủ", "Pick your opponent"], ["Chọn sân đấu", "Pick a stage"], ["Con giáp", "Zodiac"], ["Boss đã hạ", "Beaten bosses"], ["BẠN", "YOU"], ["MÁY", "BOT"], ["Tiếp", "Next"], ["Đấu!", "Fight!"], ["Ngẫu nhiên", "Random"], ["Máy đánh", "Bot level"], ["Xong một chương trong Hành trình thì con giáp và boss của chương đó vào đây.", "Finish a Journey chapter to bring its animal and bosses here."], ["Xong một chương trong Hành trình thì sân của chương đó mở.", "Finish a Journey chapter to open its stage."], ["Xong một chương để mở", "Finish a chapter to unlock"],
    ["HIỆP CUỐI", "FINAL ROUND"], ["GIAO CHIẾN!", "FIGHT!"], ["HẠ GỤC!", "K.O.!"], ["TOÀN THẮNG!", "PERFECT!"], ["HẾT GIỜ!", "TIME UP!"], ["BẤT PHÂN THẮNG BẠI!", "DRAW!"], ["NỔI GIẬN!", "ENRAGED!"], ["LƯỚT CHUẨN!", "PERFECT DASH!"], ["CHOÁNG! DỒN ĐÒN!", "STUNNED! GO!"], ["BỊ CHOÁNG! BẤM LIÊN TỤC!", "DIZZY! MASH!"], ["THẦN KHÍ ĐẦY! BẤM F ĐỂ NỔI GIẬN", "SPIRIT FULL! PRESS F TO RAGE"], ["THẦN KHÍ ĐẦY! CHẠM NÚT ✦ ĐỂ NỔI GIẬN", "SPIRIT FULL! TAP ✦ TO RAGE"], ["ĐỦ NỘ! BẤM U TUNG TUYỆT KỸ", "RAGE READY! PRESS U"], ["ĐỦ NỘ! CHẠM ★ TUNG TUYỆT KỸ", "RAGE READY! TAP ★"],
    ["Góc nhìn", "Camera"], ["Sau lưng", "Behind"], ["Ngang", "Side"], ["Lướt", "Dash"], ["Nổi giận", "Rage"], ["giữ", "hold"], ["Đấu lại", "Rematch"], ["Đổi đấu sĩ", "Change fighters"], ["Bạn thắng", "You win"], ["Máy thắng", "The bot wins"], ["Hoà", "Draw"], ["Quay lại", "Back"], ["Bỏ một vạch nộ, đòn mạnh hơn", "Costs one rage bar"], ["Nhảy", "Jump"], ["Hoá thần", "God form"], ["Cách", "Space"], ["Hai đấu sĩ, hai hiệp thắng", "Two fighters, first to two rounds"],
    ["Một chọi một, hoặc đấu đội 2v2, 3v3", "One on one, or 2v2 and 3v3 teams"], ["Chọn thể thức", "Pick a format"], ["Thể thức", "Format"], ["Đấu sĩ", "Fighters"], ["Sân đấu", "Stage"], ["Luật trận", "Match rules"], ["Một chọi một", "One on one"], ["Đội hai người", "Teams of two"], ["Đội ba người", "Teams of three"], ["Hai đấu sĩ gặp nhau, không ai vào thay.", "Two fighters, no substitutes."], ["Người đầu thua thì người thứ hai vào đánh tiếp. Hết người là thua.", "When the first falls, the second steps in. Lose both and you lose."], ["Ba người ra sân lần lượt. Hạ hết đội bên kia là thắng.", "Three fight in turn. Beat the whole team to win."],
    ["Số hiệp để hạ một đấu sĩ", "Rounds to beat a fighter"], ["Thời gian một hiệp", "Round time"], ["Không giới hạn", "No limit"], ["Người thắng ở lại", "Winner stays with"], ["Giữ máu, hồi 30%", "Current health +30%"], ["Giữ nguyên máu", "Current health"], ["Hồi đầy máu", "Full health"], ["thứ tự ra sân", "fighting order"], ["Chọn", "Pick"], ["Đã có trong đội", "Already on the team"], ["VÀO SÂN!", "ENTERS!"]]) if (!CH.EN[vi]) CH.EN[vi] = en;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;

  root.HChoiVS = G => {
    const { el, T, store, HT, TRAN } = G, V = () => CH.lang === "vi", hop = G.hop; let X = null, xem = null, xemT = 0, hen = 0, buoc = 0, kho = null, C = null, lag = [1, 1], luc = 0, het = false, khoaT = 0;
    /* ảnh chụp từ chính mô hình 3D trong game: img/<boss>.webp, img/thu_<con giáp>.webp, img/san_<sân>.webp */
    const anh = {}, duong = f => `img/${f.loai === "thu" ? "thu_" : ""}${f.id}.webp`, layAnh = f => { const k = duong(f); if (!anh[k]) { anh[k] = new Image(); anh[k].src = k; } return anh[k]; };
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
    /** bốn bước lần lượt: 0 thể thức, 1 đấu sĩ, 2 sân đấu, 3 luật trận. Ở bước 1, o_dang là ô đang chọn: hết đội mình rồi tới đội máy */
    const BUOC = ["Thể thức", "Đấu sĩ", "Sân đấu", "Luật trận"], THE = [["1v1", "Một chọi một", "Hai đấu sĩ gặp nhau, không ai vào thay."], ["2v2", "Đội hai người", "Người đầu thua thì người thứ hai vào đánh tiếp. Hết người là thua."], ["3v3", "Đội ba người", "Ba người ra sân lần lượt. Hạ hết đội bên kia là thắng."]];
    let o_dang = 0; const ben = () => o_dang < C.co ? "a" : "b", viTriO = () => o_dang % C.co, dangChon = () => C[ben()][viTriO()], doi = k => C[k].slice(0, C.co);
    const giay = v => v ? V() ? v + " giây" : v + " seconds" : T("Không giới hạn");
    /** các dòng của bước luật trận: [khoá, tên, các giá trị, cách hiện]. Góc nhìn lưu riêng vì trong trận cũng đổi được */
    const LUAT = () => [["thang", "Số hiệp để hạ một đấu sĩ", [1, 2, 3], String], ["thoi", "Thời gian một hiệp", [30, 60, 99, 0], giay], ...(C.co > 1 ? [["hoi", "Người thắng ở lại", [0, .3, 1], v => T(v === 1 ? "Hồi đầy máu" : v ? "Giữ máu, hồi 30%" : "Giữ nguyên máu")]] : []), ["muc", "Máy đánh", MUCM.map(m => m[0]), v => T(MUCM.find(m => m[0] === v)[1])], ["goc", "Góc nhìn", ["sau", "ngang"], v => T(v === "sau" ? "Sau lưng" : "Ngang")]];
    const giaLuat = k => k === "goc" ? laSau() ? "sau" : "ngang" : C[k];
    const moiDS = () => [...kho.thu.map(id => ({ loai: "thu", id })), ...kho.boss.map(id => ({ loai: "boss", id }))];
    function mo() {
      kho = DK.kho(HT, G.soXong); if (!kho.thu.length) return; X = null; het = false; const s = store.get("vs.san"), so = (k, L, m) => { const v = doc(k); return L.includes(v) ? v : m; }, het_ = moiDS();
      /* đội đã chọn lần trước; ô nào không còn hợp lệ thì điền người chưa có trong đội */
      const nap = (k, dau) => { const c = doc("d" + k), L = []; for (const f of [...(Array.isArray(c) ? c : [doc(k)]), ...dau, ...het_]) if (coF(f) && L.length < 3 && !L.some(g => cung(g, f))) L.push({ loai: f.loai, id: f.id }); while (L.length < 3) L.push(het_[0]); return L; };
      C = { co: so("co", [1, 2, 3], 1), a: nap("a", kho.thu.includes("mao") ? [{ loai: "thu", id: "mao" }] : []), b: nap("b", kho.boss.map(id => ({ loai: "boss", id }))), san: kho.san.includes(s) ? s : kho.san[kho.san.length > 1 ? Math.min(3, kho.san.length - 1) : 0], muc: MUCM.some(m => m[0] === store.get("vs.muc")) ? store.get("vs.muc") : "thuong", thang: so("thang", [1, 2, 3], 2), thoi: so("thoi", [30, 60, 99, 0], 99), hoi: so("hoi", [0, .3, 1], .3) };
      buoc = o_dang = 0; G.go("vschon"); if (G.view) G.view.sanVs(); apGoc(); dung(); xemMoi(0);
    }
    /** hai người đang đứng hai bên màn hình: bên đang chọn là ô đang chọn, bên kia là người ra sân đầu tiên */
    const haiXem = () => buoc === 1 ? ben() === "a" ? [dangChon(), C.b[0]] : [C.a[0], dangChon()] : [C.a[0], C.b[0]];
    /** dựng lại hai đấu sĩ xem trước, đợi người chơi ngừng lướt một nhịp cho đỡ nặng */
    let xemK = ""; function xemMoi(cho = 160) { clearTimeout(hen); hen = setTimeout(() => { if (G.screen !== "vschon" || !C) return; const h = haiXem(), k = JSON.stringify([h, C.san]); if (xem && k === xemK) return; xemK = k; xem = new DK.Tran(h, C.san, "de", () => {}, Math.random, { may0: true }); if (G.view) G.view.reset(); }, cho); }
    /** máy quay của bảng chọn. Bước sân đấu: lượn quanh sân. Các bước khác: đứng yên, mỗi đấu sĩ một bên, người to đứng lùi vào trong để hai bên cao xấp xỉ nhau */
    /** boss nào cao, rộng hay lơ lửng hơn cỡ chung thì đứng xa thêm (số nhân), và hạ thấp xuống (số thứ hai là độ cao) */
    const XA = { cua: [1.35], rong: [1.15, 2], coc: [1.4], roi: [1.15], buom: [1.3, 1.5], manh: [1.7, 1.9], quan: [1.75], so: [1.5], traubun: [1.15], matranh: [1.12], thienloi: [1.35], cutdau: [1.4], manmay: [1.5], lopda: [1.25], nguasat: [1.3], khiengkieu: [1.35], coxe: [1.1], khungcui: [1.15], dedoi: [.75], moctinh: [1.3], denkeo: [1.3], dongho: [1.35], babi: [1.2], duoctroi: [1.25], canhcong: [1.7], lonung: [1.25], tho: [1.1] };
    function nen(dt) {
      if (!xem) return false; xemT += dt; const san = buoc === 2, W = innerWidth / innerHeight, P = W < 1, fov = 40, tv = Math.tan(fov * Math.PI / 360), F = xem.F; xem.gd = "chao"; xem.xem = true; xem.t = 4.6;
      const dung_ = () => F.forEach((f, i) => { const s = i ? 1 : -1, e = f.e, co = f.loai === "thu" ? 1 : f.id === "cua" ? 3.6 : f.id === "rong" ? 3.4 : f.A.D ? [1.4, 2.1, 3][f.A.D.co || 0] : 1.2, [xa, cao] = f.loai === "boss" && XA[f.id] || [1], d = (2.6 + 2.5 * co) * xa * (P ? 1.45 : 1); if (san) { e.x = s * (4 + co); e.y = 0; e.a = e.ha = -s * Math.PI / 2; } else { e.x = s * d * tv * W * (P ? .5 : .66); e.y = -11 + d; e.a = e.ha = -s * .42; if (cao && f.id !== "rong") e.z = cao; } if (f.A.manh && f.loai === "boss") f.A.manh.forEach((q, j) => { const g = j / f.A.manh.length * Math.PI * 2; q.x = e.x + Math.cos(g) * 2.3; q.y = e.y + Math.sin(g) * 1.6; q.z = 0; }); if (f.id === "rong" && f.loai === "boss" && f.dat !== san) { f.dat = san; e.z = 2.2; f.A.seg.forEach((g, j) => Object.assign(g, { x: e.x + s * .5 * (j + 1), y: e.y + .6 * (j + 1), z: 2.2 })); } });
      dung_(); xem.chayTinh(dt); dung_(); xem.chep(); for (const A of xem.S) if (A.quai === "rong" && !A.con.b) A.follow();
      if (san) { const g = .55 * Math.sin(xemT * .22), R = P ? 17 : 14; xem.camXem = { k: "xemsan", x: R * Math.sin(g), y: -R * Math.cos(g), z: 3.6, lx: 0, ly: 0, lz: P ? 1.4 : 1.9, fov: 52, d: R, mo: .05 }; } else xem.camXem = { k: "xemdoi", x: .05 * Math.sin(xemT * .6), y: -11, z: 1.2, lx: 0, ly: 0, lz: P ? -.9 : .75, fov, d: 6, mo: .3 };
      G.view.vs(dt, xem); return true;
    }
    const luu = () => { store.set("vs.da", JSON.stringify(C.a)); store.set("vs.db", JSON.stringify(C.b)); store.set("vs.san", C.san); store.set("vs.muc", C.muc); for (const k of ["co", "thang", "thoi", "hoi"]) store.set("vs." + k, JSON.stringify(C[k])); };
    /** đặt một đấu sĩ vào ô đang chọn. Người đó đang giữ chỗ ở ô sau thì hai ô đổi cho nhau */
    function datF(f) { const L = C[ben()], j = viTriO(), k = L.findIndex(g => cung(g, f)); if (k > j) L[k] = L[j]; L[j] = f; luu(); capNhat(); xemMoi(); }
    const trung = f => C[ben()].slice(0, viTriO()).some(g => cung(g, f));
    function den(b, o = 0) { buoc = b; o_dang = o; dung(); xemMoi(0); }
    function toi() { if (buoc === 3) { bat(); return; } G.play("chon"); if (buoc === 1 && o_dang < 2 * C.co - 1) den(1, o_dang + 1); else den(buoc + 1); }
    function lui() { G.play("chon"); if (buoc === 1 && o_dang > 0) den(1, o_dang - 1); else if (buoc > 0) den(buoc - 1, buoc === 2 ? 2 * C.co - 1 : 0); else { C = null; xem = null; clearTimeout(hen); if (G.view) G.view.reset(); G.home(); } }
    const hinhO = (b, f) => { const i = el("img"); i.loading = "lazy"; i.src = duong(f); i.alt = ""; b.append(i); return b; };
    const o_ = (f, nhan) => { const b = el("button", null, "vo"); b.dataset.k = nhan; b.setAttribute("aria-label", nhan); b.title = nhan; return hinhO(b, f); };
    let O = [];
    /** một ô: trỏ tới là chọn thử, bấm lần nữa (hoặc Enter) là chốt và sang bước sau */
    function them(hang, b, dang, chon) { let t = 0; const thu = () => { if (b.getAttribute("aria-disabled") === "true" || dang()) return; t = performance.now(); G.play("chon", .5, 1.15); chon(); }; b.onfocus = thu; b.onclick = () => { if (b.getAttribute("aria-disabled") === "true") return; if (dang() && performance.now() - t > 380) toi(); else thu(); }; hang.append(b); O.push([b, dang]); return b; }
    function bangThe() { const g = el("div", null, "vthe"); THE.forEach(([so, t, ta], i) => { const b = el("button", null, "xien"), h = el("i"); for (const k of ["a", "b"]) { const d = el("span", null, k); for (let j = 0; j <= i; j++) d.append(el("u")); h.append(d); } b.append(h, el("b", so), el("strong", t), el("small", ta)); them(g, b, () => C.co === i + 1, () => { C.co = i + 1; luu(); capNhat(); }); }); return g; }
    function bangDS() {
      const g = el("div", null, "vsg"), h1 = el("div", null, "vsh"), h2 = el("div", null, "vsh"), nhom = (chu, dem) => { const n = el("p", null, "nhan"); n.append(T(chu), el("b", dem)); return n; };
      const r = el("button", "?", "vo hoi"); r.setAttribute("aria-label", T("Ngẫu nhiên")); r.title = T("Ngẫu nhiên"); r.onclick = () => { const L = moiDS().filter(f => !trung(f) && !cung(f, dangChon())); if (L.length) { G.play("chon"); datF(L[Math.random() * L.length | 0]); } };
      for (const f of moiDS()) { const b = o_(f, f.loai === "thu" ? tenDai(f) : ten(f)); b.f = f; them(f.loai === "thu" ? h1 : h2, b, () => cung(f, dangChon()), () => datF(f)); } h1.append(r);
      g.append(nhom("Con giáp", ` ${kho.thu.length}/12`), h1); if (kho.boss.length) g.append(nhom("Boss đã hạ", ` ${kho.boss.length}/${DK.BOSS.length}`), h2); if (kho.thu.length < 12) g.append(el("p", "Xong một chương trong Hành trình thì con giáp và boss của chương đó vào đây.", "phu")); return g;
    }
    function bangSan() {
      const g = el("div", null, "vss"); for (const id of Object.keys(SAN)) { if (id === "trang" && !kho.san.includes(id)) continue; const b = el("button", null, "vsan"), i = el("img"); i.loading = "lazy"; i.src = `img/san_${id}.webp`; i.alt = ""; b.append(i, el("span", SAN[id])); b.disabled = !kho.san.includes(id); if (b.disabled) { b.title = T("Xong một chương để mở"); g.append(b); } else them(g, b, () => C.san === id, () => { C.san = id; luu(); capNhat(); xemMoi(); }); }
      return g;
    }
    function bangLuat() {
      const g = el("div", null, "vluat"); for (const [k, t, , ] of LUAT()) { const d = el("div", null, "vdong"), b = el("button", null, "vgia"); b.dataset.l = k; b.append(el("span", t), el("b")); b.onclick = () => doiLuat(k, 1, true); const m = (chu, q) => { const n = el("button", chu, "vmui"); n.tabIndex = -1; n.setAttribute("aria-label", T(t) + (q < 0 ? " -" : " +")); n.onclick = () => { doiLuat(k, q, true); b.focus(); }; return n; }; d.append(m("◀", -1), b, m("▶", 1)); g.append(d); } return g;
    }
    function doiLuat(k, q, vong) { const L = LUAT().find(l => l[0] === k)[2], i = L.indexOf(giaLuat(k)), n = vong ? (i + q + L.length) % L.length : clamp(i + q, 0, L.length - 1); if (n === i) return; if (k === "goc") doiGoc(); else { C[k] = L[n]; luu(); G.play("chon", .6, 1.1); } capNhat(); }
    /** trái phải khi đang đứng ở một dòng luật: đổi giá trị chứ không nhảy ô */
    function chinh(dx) { const a = document.activeElement; if (buoc !== 3 || !a || !a.dataset || !a.dataset.l) return false; doiLuat(a.dataset.l, dx, false); return true; }
    function dung() {
      O = []; hop.dataset.b = buoc; hop.dataset.ben = buoc === 1 ? ben() : ""; const dau = el("div", null, "vsd"), day = el("ol", null, "vbuoc"), giua = el("div", null, "vsl");
      BUOC.forEach((t, i) => { const l = el("li"), b = el("button"); b.append(el("b", String(i + 1)), el("span", t)); b.disabled = i > buoc; b.tabIndex = -1; if (i === buoc) b.setAttribute("aria-current", "step"); b.onclick = () => { if (i < buoc) { G.play("chon"); den(i); } }; l.append(b); day.append(l); }); dau.append(day, el("h2", buoc === 1 ? ben() === "a" ? "Chọn đấu sĩ của bạn" : "Chọn đối thủ" : ["Chọn thể thức", "", "Chọn sân đấu", "Luật trận"][buoc]));
      giua.append([bangThe, bangDS, bangSan, bangLuat][buoc]()); const L = [dau]; if (buoc !== 2) for (const k of ["a", "b"]) { const s = el("div", null, "vsf " + k); s.dataset.f = k; L.push(s); } else L.push(el("p", null, "vten")); L.push(giua);
      const h = el("div", null, "hang vsn"), nx = el("button", buoc === 3 ? "Đấu!" : "Tiếp", "xien chinh"), bk = el("button", "Quay lại", "xien nhe"); nx.onclick = toi; bk.onclick = lui; h.append(nx, bk); L.push(h);
      hop.replaceChildren(...L); capNhat(); const b0 = buoc; setTimeout(() => { if (G.screen !== "vschon" || buoc !== b0) return; const c = buoc === 3 ? nx : (O.find(([, d]) => d()) || O[0])[0]; if (c) c.focus({ preventScroll: false }); }, 60);
    }
    function capNhat() {
      for (const [b, d] of O) { b.setAttribute("aria-pressed", String(d())); if (b.f) { const t = trung(b.f); b.setAttribute("aria-disabled", String(t)); b.title = t ? T("Đã có trong đội") : b.dataset.k; } }
      for (const b of hop.querySelectorAll("[data-l]")) { const l = LUAT().find(x => x[0] === b.dataset.l); b.lastChild.textContent = l[3](giaLuat(l[0])); }
      const vt = hop.querySelector(".vten"); if (vt) vt.textContent = T(SAN[C.san]);
      for (const s of hop.querySelectorAll("[data-f]")) {
        const k = s.dataset.f, dang = buoc === 1 && ben() === k, f = dang ? dangChon() : C[k][0], tr = el("div", null, "vt"), d = el("dl"); s.classList.toggle("dang", dang); s.style.setProperty("--mau", mau(f)); tr.append(el("small", k === "a" ? "BẠN" : "MÁY"), el("b", tenDai(f)), el("span", phu(f), "phu"));
        if (C.co > 1) { const q = el("div", null, "vdoi"); q.title = T("thứ tự ra sân"); doi(k).forEach((g, j) => { const chua = buoc === 0 || buoc === 1 && (k === "b" ? C.co : 0) + j > o_dang, b = hinhO(el("button", null, "vo"), g); b.tabIndex = -1; b.append(el("em", String(j + 1))); b.setAttribute("aria-label", (j + 1) + ". " + tenDai(g)); b.classList.toggle("chua", chua); b.setAttribute("aria-pressed", String(dang && viTriO() === j)); b.onclick = () => { G.play("chon"); den(1, (k === "b" ? C.co : 0) + j); }; q.append(b); }); tr.append(q); }
        for (const [n, t] of nut(f)) d.append(el("dt", n === "G" ? T("giữ") + " K" : n === "N" ? T("Cách") : n), el("dd", t)); s.replaceChildren(tr, ...(buoc === 1 ? [d] : []));
      }
    }
    /** mũi tên bàn phím hay tay cầm: đi sang ô bên cạnh là chọn luôn ô đó */
    const phimChon = e => { const h = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (h) { e.preventDefault(); G.chonKe(...h); return true; } return false; };

    /* ================================================================ vào trận */
    function bat() { G.play("vaocham"); clearTimeout(hen); xem = null; luu(); lai(); }
    function lai() { X = null; het = false; lag = [1, 1]; G.vao(() => { G.view.sanVs(); apGoc(); X = new DK.Tran([C.a[0], C.b[0]], C.san, C.muc, nghe, Math.random, { doi: [doi("a"), doi("b")], luat: { thang: C.thang, thoi: C.thoi, hoi: C.hoi } }); G.datAr(X.F[0].A); }); pad(true); G.nhac(bai()); for (const f of [...doi("a"), ...doi("b")]) { layAnh(f); if (f.loai === "boss") G.nhac(f.id); } }
    function bo() { X = null; xem = null; clearTimeout(hen); pad(false); }
    const nay = i => X ? X.hai[i] : C[i ? "b" : "a"][0]; const bai = () => nay(1).loai === "boss" ? nay(1).id : nay(0).loai === "boss" ? nay(0).id : (HT.DUONG[C.san === "trang" ? "ket" : C.san].chuong[X && X.hiep > 2 ? 2 : 1] || {}).quai || "cua";
    /** tên đòn nằm ngay trên nút của màn chạm */
    function pad(co) { for (const k in G.padB) delete G.padB[k].dataset.t; document.body.classList.toggle("vsb", co); if (co) for (const [k, t] of nut(nay(0))) if (G.padB[k] && !(nay(0).loai === "thu" && "JKL".includes(k))) G.padB[k].dataset.t = T(t); }
    const toiF = () => X && X.F[0], laBoss = () => !!X && X.F[0].loai === "boss";
    /** ai gây ra sự kiện: sân chung thì phải suy từ tên */
    const cua = (n, A) => /^(vs|bosne)/.test(n) ? X.F.find(f => f.loai === "boss" && f.A === A) || X.F.find(f => f.A === A) : X.F.find(f => f.loai === "thu" && f.A === A) || null;
    function nghe(i, n, d, A) {
      if (!A || !A.vs) return; const cu = X; X = A.vs; try { su(i, n, d, A); } finally { if (cu) X = cu; } }
    function su(i, n, d, A) {
      const f = cua(n, A), toi_ = !!f && f.i === 0;
      if (n === "hiep") { luc = G.now; lag = [1, 1]; G.datAr(X.F[0].A); G.xoaFx(); G.view.reset(); if (X.hiep > 1 && X.moi.includes(0)) pad(true); G.pads(); if (X.hiep > 1) G.play("hien", .7, .8); if (X.moi.includes(1) && X.hai[1].loai === "boss") { const x = X, h = X.hiep; setTimeout(() => X === x && X.hiep === h && G.screen === "choi" && G.gam(X.hai[1].id, .8), X.moi[0] === 1 ? 300 : 2200); } return; }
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
    function bam(k) { if (!X) return; if (X.gd === "chao") { if (X.gioiThieu && X.t > .4) X.t = 4.4; return; } if (X.gd === "ket" && (X.cat === "tan" || X.cat === "gam" || !X.cat) && X.t > .9) { X.t = 9; return; } X.bam(0, k === "*" ? "K" : k); }
    function tha(k) { if (X) X.tha(0, k === "*" ? "K" : k); }
    const duNo = () => { const f = toiF(); if (!f || X.gd !== "danh" || X.dong) return 0; return f.loai === "boss" ? Math.floor(f.L.no / 100) : f.A.mode === "danh" ? f.A.capNo : 0; }, duThan = () => { const f = toiF(); if (!f || X.gd !== "danh" || X.dong) return false; return f.loai === "boss" ? f.L.tk >= 100 && !f.L.xong && f.L.cuong <= 0 : root.HHoaThan.san(f.A); };

    /* ================================================================ bảng máu và chữ */
    const banner = (u, chu, mau_, y, co = 74) => { if (!(u > 0 && u < 1)) return; const { poly, text, vuaKhung } = G, p = smooth(u * 7) * smooth((1 - u) * 6), t = T(chu); poly([[-1000, y - 52], [1000, y - 40], [1000, y + 52], [-1000, y + 40]], "#0b0e1c", .62 * p); poly([[-1000, y + 40], [1000, y + 52], [1000, y + 57], [-1000, y + 45]], mau_, p); poly([[-1000, y - 57], [1000, y - 45], [1000, y - 40], [-1000, y - 52]], mau_, p); text(t, (60 * (1 - smooth(u * 4)) - 26 * u) * (G.VX > 200 ? .4 : 1), y, vuaKhung(t, co, G.VX > 200 ? 130 : 80), "#fff1d6", p, { out: 4, rot: .006 }); };
    const to = (u, chu, col, y, co = 128) => { if (!(u > 0 && u < 1)) return; const s = G.vuaKhung(chu, co, 70); G.text(chu, 0, y, s * (1.7 - .7 * smooth(u * 7) + .06 * u), col, smooth(u * 9) * (1 - smooth((u - .84) / .16)), { out: 6, rot: .02 }); };
    function chan(f, x, y, r, col) { const { c, disc, ring } = G, i = layAnh(f); disc(x, y, r + 5, "#0b0e1c", .9); G.al(1); c.save(); c.beginPath(); c.arc(x, -y, r, 0, TAU); c.clip(); c.fillStyle = f.loai === "thu" ? mau(f) : "#123a56"; c.fillRect(x - r, -y - r, 2 * r, 2 * r); if (i.complete && i.naturalWidth) { const k = f.loai === "thu" ? 2.08 : 2; c.drawImage(i, x - r * k / 2, -y - r * k * (f.loai === "thu" ? .46 : .5), r * k, r * k); } c.restore(); ring(x, y, r + 1.5, 3, col, 1); }
    function hud(dt) {
      if (!X) return; const { bar, text, disc, ring, lotus, at, button, poly } = G, { VX, VY, K, now, mau: MAU } = G, w2 = 640 - VX, top = 360 - VY, hep = G.doc3, dien = X.dong, tu = X.gd === "ket" && /^(than|nhip|tuyet)$/.test(X.cat), giua = hep ? -30 : -150 + VY * .6;
      const dai = dien || tu ? 58 : X.gioiThieu ? 44 : 0; G.vien(dai); G.canh(X.gd !== "danh" && !(tu && X.cat === "nhip" && X.nga === 1) || !!dien);
      /* ---- hai thanh máu */
      const hien = dien || tu || X.gioiThieu || X.gd === "ket" && X.cuoi || X.gd === "het" ? 0 : 1, z = hep ? 1 : Math.min(K, Math.max(1, w2 / 520));
      if (hien) {
        const r = hep ? 21 : 34 * z, tg = hep ? 25 : 40 * z, y = top - (hep ? 44 : 60 * z), m = hep ? 8 : 22, W = w2 - tg - m - 2 * r - (hep ? 6 : 14), h = hep ? 12 : 20 * z;
        X.F.forEach((f, i) => { const s = i ? 1 : -1, v = clamp(f.mau), px = s * (w2 - m - r), x0 = s * tg, o = (a, b, yy, hh, col, al = 1) => { const p = s * a, q = s * b, k = hh * .45 * -s; poly([[p, yy], [q, yy], [q - k * 0 + s * hh * .3, yy + hh], [p + s * hh * .3, yy + hh]], col, al); }; lag[i] += (v - lag[i]) * Math.min(1, dt * (lag[i] > v ? 2.2 : 12));
          o(tg - 4, tg + W + 5, y - 4, h + 8, "#0b0e1c", .88); if (v > 0 || lag[i] > .003) o(tg, tg + W * lag[i], y, h, "#ffffff", .8); if (v > 0) { o(tg, tg + W * v, y, h, v < .25 && Math.floor(now * 7) % 2 ? "#ff7a6b" : i ? "#ffa24a" : "#3ff0c8"); o(tg + 2, tg + W * v - 2, y + h * .56, h * .28, "#ffffff", .3); }
          /* nộ ba vạch và thần khí */
          const y2 = y - (hep ? 11 : 17 * z), h2 = hep ? 5 : 8 * z, W2 = W * (hep ? .92 : .74), g = 4, w3 = (W2 - 2 * g) / 3; for (let j = 0; j < 3; j++) { const a = tg + W - W2 + j * 0 + (2 - j) * (w3 + g), u = clamp(f.no / 100 - j); o(a - 1.5, a + w3 + 1.5, y2 - 2, h2 + 4, "#0b0e1c", .85); if (u > 0) o(a + w3 * (1 - u), a + w3, y2, h2, u >= 1 ? Math.floor(f.no / 100) === 3 && Math.floor(now * 6) % 2 ? "#ffffff" : G.CAPNO[j + 1][0] : G.CAPNO[j + 1][1]); }
          const cu = f.loai === "boss" ? f.L.cuong > 0 ? f.L.cuong / DK.SO.cuong.T : -1 : f.A.tuong ? clamp(f.A.tuong.t / f.A.tuong.T) : -1, tk = cu >= 0 ? 1 : clamp(f.tk / 100), y3 = y2 - (hep ? 7 : 10 * z), h3 = hep ? 2.5 : 4 * z; o(tg + W - W2 - 1, tg + W + 1, y3 - 1.5, h3 + 3, "#0b0e1c", .85); if (tk > 0) o(tg + W - W2 * tk, tg + W, y3, h3, tk >= 1 && Math.floor(now * 7) % 2 ? "#ffffff" : MAU.F);
          chan(X.hai[i], px, y - (hep ? 2 : 4 * z), r, i ? "#ff7a6b" : "#3ff0c8"); const tn = tenDai(X.hai[i]).toUpperCase(), cn = hep ? 14 : 21 * z; text(tn, s * (tg + W - 2), y + h + cn * .62, G.vuaKhung(tn, cn, 2 * w2 - W), "#fff1d6", 1, { align: i ? "right" : "left", out: 2 });
          for (let j = 0; j < X.luat.thang; j++) { const X0 = s * (tg + (hep ? 10 : 16 * z) + j * (hep ? 17 : 26 * z)), Y0 = y + h + (hep ? 9 : 14 * z), co = X.thangH[i] > j; if (co) lotus(X0, Y0, hep ? 9 : 13 * z, "#ffcf6a", 1, 8, now * .5, .3, .2); disc(X0, Y0, hep ? 4 : 5.5 * z, co ? "#fff1d6" : "#0b0e1c", .9); if (!co) ring(X0, Y0, hep ? 4.5 : 6.5 * z, 2, "#7f8bb0", 1); }
          /* đồng đội: ai chờ thì sáng, ai đã rời sân thì tối và bị gạch */
          let dem = 0; X.doi[i].forEach((g, j) => { if (j === X.vt[i]) return; const q = hep ? 11 : 17 * z, kc = dem++ * (q * 2 + (hep ? 6 : 10 * z)), xa = s * (G.touch ? tg + q + 8 + kc : w2 - m - q - kc), ya = G.touch ? y3 - q - 8 : y - r - (hep ? 20 : 26 * z) /* màn chạm: góc ngoài đã có nút tiếng, nút dừng nên đồng đội đứng cạnh đồng hồ */, ra = j < X.vt[i]; chan(g, xa, ya, q, ra ? "#4a5578" : i ? "#ff7a6b" : "#3ff0c8"); if (ra) { disc(xa, ya, q + 1, "#0b0e1c", .62); const w = q * .22; poly([[xa - q * .7 - w, ya - q * .7], [xa - q * .7 + w, ya - q * .7], [xa + q * .7 + w, ya + q * .7], [xa + q * .7 - w, ya + q * .7]], "#ff7a6b", 1); } }); });
        const vo = !X.luat.thoi, gio = Math.ceil(X.con), gap = gio <= 10 && X.gd === "danh"; disc(0, y + h * .3, tg - 3, "#0b0e1c", .92); ring(0, y + h * .3, tg - 4, 3, gap ? "#ff7a6b" : "#ffcf6a", 1, vo ? 1 : X.con / X.luat.thoi); text(vo ? "∞" : String(gio), 0, y + h * .3, (hep ? 25 : 38 * z) * (gap ? 1.12 + .1 * Math.sin(now * 12) : 1), gap ? "#ff7a6b" : "#fff1d6", 1, { out: 0 });
      }
      /* ---- chữ của từng đoạn */
      const t = X.t, f0 = X.hai[0], f1 = X.hai[1], cuoiH = X.hiep > 1 && X.thangH.every(v => v === X.luat.thang - 1) && !X.conAi(0) && !X.conAi(1); if (X.gd === "chao") { const vao = f => X.hiep > 1 ? tenDai(f).toUpperCase() + " " + T("VÀO SÂN!") : tenDai(f); if (X.moi.includes(0)) banner((t - .15) / 2.0, vao(f0), mau(f0), -225 + VY * .5); if (X.moi.includes(1)) banner((t - 2.35) / 2.0, vao(f1), mau(f1), -225 + VY * .5); const u = X.moi.length ? (t - 4.4) / .8 : (t - .7) / 1.5; to(u, cuoiH ? T("HIỆP CUỐI") : V() ? `HIỆP ${X.hiep}` : `ROUND ${X.hiep}`, "#fff1d6", 20, 110); }
      if (X.gd === "danh" && !dien) { to(t / .85, "GIAO CHIẾN!", "#ffcf6a", 20, 112); const f = toiF(), e = f.e, cao = f.loai === "thu" ? f.A.tuong ? 3.4 : 2.1 : (f.A.focus.z || 1) + 1.8, [x, y, ok] = G.viTri(e.x, e.y, (f.loai === "thu" ? e.z : 0) + cao); if (ok) { const q = 3 * Math.sin(now * 5), b = clamp(y, -300 + VY, 230 - VY) + q; poly([[x - 11, b + 15], [x + 11, b + 15], [x, b]], "#0b0e1c", .8); poly([[x - 8, b + 13], [x + 8, b + 13], [x, b + 3]], "#3ff0c8", .95); } }
      if (X.gd === "ko") { const g = X.kieu === "gio" ? "HẾT GIỜ!" : X.kieu === "hoa" ? "BẤT PHÂN THẮNG BẠI!" : "HẠ GỤC!"; to((t - .05) / 1.25, g, "#fff1d6", giua, 140); if (X.hoanhao && X.kieu === "ko") to((t - 1.2) / .8, "TOÀN THẮNG!", "#ffcf6a", giua, 100); }
      if (X.gd === "ket" && !tu) { const g = X.hai[1 - X.nga]; if (X.cuoi) { const k = smooth((t - .3) * 3); if (k > 0) thang(g, k); } else banner((t - .1) / 2.2, V() ? tenDai(g) + " thắng" : tenDai(g) + " wins", mau(g), -225 + VY * .5, 60); }
      if (X.gd === "het" && X.thang >= 0) thang(X.hai[X.thang], 1);
      /* tên tuyệt chiêu, tên thần tướng, tên đòn dứt điểm */
      const A = dien || (tu ? X.F[1 - X.nga].A : null); if (A && A.mode === "tuyet" && A.tc) { const [m, , , t0, d] = G.CAPNO[A.tc.cap]; banner((A.mt - t0) / d, G.tenTC(A, A.tc.cap), m, hep ? -230 : -205, 70); } else if (A && A.mode === "bien") { const H = root.HHoaThan.CANH; banner((A.mt - H.oai - .25) / (H.T - H.oai - .3), G.tenThan(A), MAU.F, hep ? -230 : -205, 70); } else if (A && A.tu && A.tu.gd === "than") { const D = root.HKich.DUT, cc = root.HHoaThan.VAI[A.vai]; if (cc) banner((A.tu.t - D.thu - .1) / (D.no - D.thu - .15), root.HHoaThan.DUT[cc.id], MAU.F, hep ? -230 : -205, 70); }
      if (X.gd === "ket" && X.cat === "nhip" && X.nga === 1) G.prompt();
      /* ---- phím cho máy tính */
      if (!G.touch && X.gd === "danh" && !dien) { const L = [["N", f0.loai === "boss" ? DK.TENDON(f0.id, DK.NUT[f0.id].N[0]) : "Nhảy"], ...nut(X.hai[0]).filter(x => x[0] !== "N")], b = toiF(), n = L.length, kc = Math.min(hep ? 46 : 88, (2 * w2 - 30) / n), kt = hep ? .27 : .42, y = -360 + VY + (hep ? 34 : 62); L.forEach(([k, chu], i) => { const x = w2 - 20 - kc * (n - i - .5), kk = k === "G" ? "K" : k, sang = k === "U" ? duNo() > 0 : k === "F" ? duThan() : !(b.loai === "boss" && b.L.cd[k] > 0), a = sang ? 1 : .38; if (k === "N") { disc(x, y, 100 * kt * .44, "#0b0e1c", .8 * a); disc(x, y, 100 * kt * .38, "#4a6d9c", a); text("⤒", x, y - 1, 74 * kt, "#fff1d6", a, { out: 0 }); } else button(kk, x, y, kt * ((k === "U" || k === "F") && sang ? 1.12 + .08 * Math.sin(now * 8) : 1), 0, a, (k === "U" || k === "F") && sang ? now * 1.4 : 0); if (k === "G") text("giữ", x + 60 * kt, y + 52 * kt, hep ? 9 : 13, "#ffcf6a", a, { out: 2 }); const s = hep ? 9 : 14, c = G.c; const tt = T(chu); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; text(tt, x, y - (hep ? 26 : 40), s * Math.min(1, (kc - 5) / c.measureText(tt).width), "#fff1d6", a * .95, { out: 2 }); }); }
    }
    function thang(g, k) { const y = -205 + G.VY * .5, ta = X.hai[1 - (X.gd === "het" ? 1 - X.thang : X.nga)] === X.hai[0]; G.poly([[-1000, y - 62], [1000, y - 48], [1000, y + 66], [-1000, y + 50]], "#0b0e1c", .66 * k); G.poly([[-1000, y + 50], [1000, y + 66], [1000, y + 71], [-1000, y + 55]], mau(g), k); const t = (V() ? tenDai(g) + " thắng!" : tenDai(g) + " wins!").toUpperCase(); G.text(t, 40 * (1 - k), y + 10, G.vuaKhung(t, 72, 60), "#fff1d6", k, { out: 5 }); G.text(X.tiSo.join(" : "), 0, y - 38, 28, "#ffcf6a", k, { out: 2.4 }); }

    /* ================================================================ kết quả */
    function kq() {
      if (G.screen !== "choi") return; const i = X.thang, f = el("div", null, "dau"), t = el("div"), h = el("div", null, "vskq"); G.go("thang"); t.append(el("p", i < 0 ? "Hoà" : i ? "Máy thắng" : "Bạn thắng", "nhan"), el("h2", i < 0 ? "BẤT PHÂN THẮNG BẠI!" : tenDai(X.hai[i]))); f.append(t);
      X.doi.forEach((D, j) => { const q = el("div", null, "vkd"); D.forEach((g, n) => { const o = o_(g, tenDai(g)); o.tabIndex = -1; if (i === j && n >= X.guc[j]) o.classList.add("nhat"); q.append(o); }); h.append(q); if (!j) h.append(el("b", X.tiSo.join(" : "))); });
      G.box([f], [h], [["Đấu lại", lai], ["Đổi đấu sĩ", mo], ["Về màn hình chính", G.home]]);
    }
    const dungLai = () => [["Đấu lại", lai], ["Đổi đấu sĩ", mo]];
    return { doiGoc, chinh, mo, lui, nen, bat, lai, bo, bam, tha, hud, duNo, duThan, phimChon, dungLai, get X() { return X; }, get co() { return !!X; }, get C() { return C; }, set C(v) { C = v; }, get buoc() { return buoc; }, laBoss, bai, get kich() { if (!X) return 0; const m = Math.min(...X.F.map(f => f.mau)); return X.gd === "chao" ? 0 : X.guc[0] + X.guc[1] > 0 || X.thangH[0] + X.thangH[1] > 1 || m < .3 ? 2 : m < .65 ? 1 : 0; }, step(dt, i) { if (X) X.step(dt, i); } };
  };
})(window);
