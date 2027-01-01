/* Hoá thần tướng: thân người đầu thú, mặc giáp riêng của từng con giáp. Luật, không đụng tới màn hình; hình ở thantuong3d.js.
   Đánh, né chuẩn, phản đòn, làm choáng thì đầy thanh thần khí. Đầy rồi bấm F để hoá, mỗi trận một lần, được T giây. tudo.js gọi các hàm ở đây. */
(function (root) {
  const EN = {}, _ = (vi, en) => (EN[vi] = en, vi), hyp = Math.hypot;
  /* T: giây ở dạng thần tướng; dmg, the: hệ số sát thương và thanh choáng của đòn thường (tuyệt chiêu của thần tướng là bộ riêng, mạnh hơn tuyet lần; cấp ba là đòn chốt, dùng xong trở lại dạng thú); nhan: phần sát thương phải chịu.
     Còn lại là thần khí được thêm: kd mỗi điểm sát thương gây ra, ne né chuẩn, phan phản đòn, choang và pha khi boss choáng hoặc sang giai đoạn, dau khi bị đánh */
  const SO = { T: 12, dmg: 1.15, the: 1.4, nhan: .5, tuyet: 1.2, kd: .022, ne: 8, phan: 12, choang: 15, pha: 15, dau: 2, DAY: 100 };
  /* Cảnh biến hình, tính bằng giây: hien thần thú hiện ra sau lưng, nhap nhập vào người, than người đứng dậy trong cột lửa, giap từng món giáp bay vào cách nhau buoc giây, choang áo choàng, nhay bật lên, giang đấm xuống đất, oai đứng dậy gầm.
     Bấm nút bất kỳ sau bo giây thì nhảy thẳng tới lúc giáng xuống */
  const CANH = { bo: .9, hien: .75, nhap: 1.85, than: 2.55, giap: 3.55, buoc: .36, choang: 5.71, nhay: 6.15, giang: 6.55, oai: 6.95, T: 8.3 }, MON = ["chan", "hong", "nguc", "tay", "vai", "mu"];

  /* Mỗi vai một bản: id tệp hình, ten hiện lên màn hình, tuyet tên ba tuyệt chiêu riêng, xa tầm vuốt được thêm, dau(A, m) lúc vừa hoá xong, buoc(A, m, dt) mỗi bước, su(A, n, d) nghe sự kiện của trận */
  const VAI = {
    /* Dần: J vuốt lửa vươn xa, nhát thứ ba đấm nứt đất; K gầm làm đối thủ khựng, giữ K thì hoá hổ lửa lao tới và để lại vệt cháy; L tan thành tàn lửa, chỗ cũ nổ; nhảy cao hơn, đáp xuống nứt đất */
    cop: { id: "dan", ten: _("SƠN QUÂN GIÁNG THẾ", "LORD OF THE MOUNTAIN"), phu: _("Chiêu nào cũng hoá lửa, tặng một vạch nộ", "Every move burns, plus one free rage bar"), tuyet: [_("HỔ TRẢO LIỆT THIÊN", "CLAWS THAT TEAR THE SKY"), _("SƠN QUÂN HẠ SƠN", "THE KING RIDES DOWN"), _("VẠN HỔ TRIỀU TÔNG", "TEN THOUSAND TIGERS BOW")],
      khung: .65, cho: 2.2, xa: 1.1, dam: { r: 4.4, dmg: 20, the: 6 }, dap: { r: 3.6, dmg: 15, the: 4 }, bong: { r: 3.6, dmg: 18, the: 4, sau: .5 }, lua: { r: 2, dmg: 5, the: .8, nhip: .4, L: 2.6 },
      dau(A) { Object.assign(A.tuong, { bong: [], lua: [], cao: 0, nhipL: 0, luaT: 0 }); },
      su(A, n, d) { const k = A.tuong, m = A.m; if (n === "vaichieu" && d === "gamra" && k.cd <= 0 && A.near(9)) { k.cd = this.cho; A.khungT = this.khung; const f = A.focus; A.emit("thanchieu", { k: "khung", x: f.x, y: f.y, z: f.z }); }
        else if (n === "ne" && k.bong) { k.bong.push({ x: m.x, y: m.y, t: this.bong.sau }); k.neM = true; A.emit("thanchieu", { k: "tan", x: m.x, y: m.y }); }
        else if (n === "nhay" && k.bong) { m.vz *= 1.14; A.emit("thanchieu", { k: "nhay", x: m.x, y: m.y }); } },
      buoc(A, m, dt) { const k = A.tuong; if (!k.bong) this.dau(A);
        if (k.neM && m.st === "ne") { k.neM = false; m.vx *= 1.3; m.vy *= 1.3; m.iv += .06; }
        if (m.st === "cao" && m.combo === 2 && m.z <= .3) { if (m.daCao && !k.damR) { k.damR = true; const [x, y] = [Math.sin(m.a), -Math.cos(m.a)]; no(A, m.x + x * 1.2, m.y + y * 1.2, this.dam, "dam"); } } else k.damR = false;
        if (m.z > 0) k.cao = Math.max(k.cao, m.z); else { if (k.cao > 1.3 && m.st !== "cao") no(A, m.x, m.y, this.dap, "dap"); k.cao = 0; }
        for (const b of k.bong) if ((b.t -= dt) <= 0) no(A, b.x, b.y, this.bong, "bong"); k.bong = k.bong.filter(b => b.t > 0);
        if (m.st === "vo" && (k.luaT -= dt) <= 0) { k.luaT = .055; k.lua.push({ x: m.x, y: m.y, t: this.lua.L }); if (k.lua.length > 14) k.lua.shift(); }
        for (const l of k.lua) l.t -= dt; k.lua = k.lua.filter(l => l.t > 0); if ((k.nhipL -= dt) <= 0) for (const l of k.lua) if (trung(A, l.x, l.y, this.lua)) { k.nhipL = this.lua.nhip; break; } } },
  };

  /* Mười một con còn lại chạy chung một khung, mỗi con khai:
     J3: các nhát kèm theo khi vung nhát thứ ba; J: nhát kèm mỗi lần vung; K, KG: các đòn gọi thêm khi bấm và khi giữ K (cho: số giây giữa hai lần bấm K); khung: K làm đối thủ khựng bao lâu;
     vet: trạng thái đang lao thì rải vệt lua; bong: chỗ vừa lách khỏi nổ sau bong.sau giây, lan số lần nổ; thu: thế đứng tại chỗ (thay cho lách), rời thế thì toả sóng, đỡ được đòn thì dội lại; dap: đáp đất.
     Mỗi nhát: { t: chờ mấy giây, xa: cách mặt bao xa, hoặc bam: 1 bám theo đối thủ, r, dmg, the, k: kiểu hình } */
  const day = (n, t, buoc, o) => Array.from({ length: n }, (_, i) => ({ t: t + i * buoc, i, ...o })), DON = { r: 2.2, dmg: 9, the: 2 };
  const KHUNG = {
    khung: 0, cho: 2, san: .32, cao: 1.14, J3: [], J: null, K: [], KG: [], vet: null, thu: null, lan: 1, dap: { r: 3.6, dmg: 14, the: 4 }, bong: { r: 3.6, dmg: 17, the: 4, sau: .5 }, lua: { r: 2, dmg: 5, the: .8, nhip: .4, L: 2.6 }, doi: { r: 5, dmg: 20, the: 6 },
    dau(A) { Object.assign(A.tuong, { bong: [], lua: [], hen: [], cao: 0, nhipL: 0, luaT: 0, st: "", daC: false, doiT: 0 }); },
    /** hẹn các nhát L; nhát bám thì đi theo đối thủ tới lúc nổ */
    hen(A, L) { const m = A.m, f = A.focus, [x, y] = [Math.sin(m.a), -Math.cos(m.a)]; for (const o of L) { const e = { ...DON, ...o, T: o.t, x: o.bam ? f.x : m.x + x * (o.xa || 0), y: o.bam ? f.y : m.y + y * (o.xa || 0), z: o.bam ? f.z : 0, x0: m.x, y0: m.y, a: m.a }; A.tuong.hen.push(e); A.emit("thanchieu", { k: "hen", o: e }); } if (A.tuong.hen.length > 24) A.tuong.hen.splice(0, A.tuong.hen.length - 24); },
    nhe(A) { const k = A.tuong; if (k.cd > 0 || !A.near(16)) return; k.cd = this.cho; if (this.khung && A.near(11)) { A.khungT = this.khung; const f = A.focus; A.emit("thanchieu", { k: "khung", x: f.x, y: f.y, z: f.z }); } this.hen(A, this.K); },
    su(A, n, d) { const k = A.tuong, m = A.m; if (!k.hen) return;
      if (n === "ban") d ? this.hen(A, this.KG) : this.nhe(A);
      else if (n === "ne") { if (this.thu) return; k.bong.push({ x: m.x, y: m.y, t: this.bong.sau, n: this.lan }); k.neM = true; A.emit("thanchieu", { k: "tan", x: m.x, y: m.y }); }
      else if (n === "nhay") { m.vz *= this.cao; A.emit("thanchieu", { k: "nhay", x: m.x, y: m.y }); }
      else if (n === "vaichieu" && d === "do" && this.thu && k.doiT <= 0) { k.doiT = .4; no(A, m.x, m.y, this.doi, "doi"); } },
    buoc(A, m, dt) { const k = A.tuong; if (!k.hen) this.dau(A); k.doiT -= dt;
      if (k.neM && m.st === "ne") { k.neM = false; m.vx *= 1.3; m.vy *= 1.3; m.iv += .06; }
      if (m.st !== k.st) { const cu = k.st; k.st = m.st; if (this.thu && this.thu.test(cu) && !this.thu.test(m.st)) no(A, m.x, m.y, this.dap, "dap"); if (/^(jdam|jquat)$/.test(m.st)) this.hen(A, this.J3.map(o => ({ ...o, t: o.t + .2 }))); else if (/^(ksong|nhai|het)$/.test(m.st)) this.nhe(A); else if (m.st === "ep") no(A, m.x, m.y, this.dap, "dap"); }
      if (m.st === "cao" && m.daCao) { if (!k.daC) { k.daC = true; if (m.combo === 2 && m.z <= 1.6 + this.san) this.hen(A, this.J3); else if (this.J && A.near(5)) this.hen(A, this.J); } } else k.daC = false;
      if (m.z > this.san) k.cao = Math.max(k.cao, m.z); else { if (k.cao > 1.3 && m.st !== "cao") no(A, m.x, m.y, this.dap, "dap"); k.cao = 0; }
      for (const e of k.hen) { if (e.bam) { const f = A.focus; e.x = f.x; e.y = f.y; e.z = f.z; } if ((e.t -= dt) <= 0) no(A, e.x, e.y, e, e.k || "giang"); } k.hen = k.hen.filter(e => e.t > 0);
      for (const b of k.bong) if ((b.t -= dt) <= 0) { no(A, b.x, b.y, this.bong, "bong"); if (--b.n > 0) b.t = .4; } k.bong = k.bong.filter(b => b.t > 0);
      if (this.vet && this.vet.test(m.st) && (k.luaT -= dt) <= 0) { k.luaT = .055; k.lua.push({ x: m.x, y: m.y, t: this.lua.L }); if (k.lua.length > 14) k.lua.shift(); }
      for (const l of k.lua) l.t -= dt; k.lua = k.lua.filter(l => l.t > 0); if ((k.nhipL -= dt) <= 0) for (const l of k.lua) if (trung(A, l.x, l.y, this.lua)) { k.nhipL = this.lua.nhip; break; } },
  };
  const them_ = o => ({ ...KHUNG, ...o });
  Object.assign(VAI, {
    /* Tý: mỗi nhát J có chuột vàng cắn theo, K và giữ K thả cả đàn bám lấy đối thủ */
    chuot: them_({ id: "ty", ten: _("THỬ VƯƠNG ĐĂNG CƠ", "THE RAT KING CROWNED"), phu: _("Đàn chuột vàng đánh theo mọi chiêu, tặng một vạch nộ", "Golden rats join every move, plus one free rage bar"), tuyet: [_("SONG CHỦY DẠ HÀNH", "TWIN DAGGERS BY NIGHT"), _("KIM THỬ PHÂN THÂN", "GOLDEN DOUBLES"), _("THỬ VƯƠNG ĐẠP NGUYỆT", "KING ON THE MOON")],
      J: [{ t: .14, bam: 1, r: 2.4, dmg: 5, the: 1, k: "can" }], J3: [{ t: 0, xa: 1.2, r: 4, dmg: 16, the: 5, k: "dam" }], cho: 1.6, K: day(3, .28, .14, { bam: 1, dmg: 5, the: 1, k: "can" }), KG: day(7, .3, .12, { bam: 1, dmg: 6, the: 1.4, k: "can" }), lan: 1 }),
    /* Sửu: J3 cày đất mọc gai đá tới trước, K bùn đá trói chân, giữ K húc để lại gai đá, L đỡ được đòn thì dội lại */
    trau: them_({ id: "suu", ten: _("NGƯU MA ĐẠI LỰC", "THE IRON BULL LORD"), phu: _("Đất đá nghe lệnh, đỡ đòn là dội lại, tặng một vạch nộ", "Stone obeys you, blocks strike back, plus one free rage bar"), tuyet: [_("KHAI SƠN PHÁ THẠCH", "MOUNTAIN SPLITTER"), _("NGƯU VƯƠNG XUẤT TRẬN", "THE BULL LORD RIDES"), _("BÀN SƠN TRẤN THẾ", "WEIGHT OF THE MOUNTAIN")],
      J3: [{ t: 0, xa: 1.4, r: 3.6, dmg: 16, the: 6, k: "dam" }, { t: .13, xa: 3.8, r: 2.4, dmg: 9, the: 3 }, { t: .26, xa: 6.2, r: 2.6, dmg: 9, the: 3 }], khung: .55, cho: 2.4, K: [{ t: .34, bam: 1, r: 2.6, dmg: 10, the: 4 }], vet: /^phi$/, lua: { r: 2, dmg: 6, the: 1.2, nhip: .4, L: 2.6 }, thu: /^ghi$/, doi: { r: 5, dmg: 26, the: 9 }, dap: { r: 4.2, dmg: 15, the: 6 } }),
    /* Mão: mỗi chiêu nở một đoá sen mực, L để lại bóng mực nở thành sen */
    meo: them_({ id: "mao", ten: _("MẶC LIÊN KIẾM TÔN", "INK LOTUS SWORDSAINT"), phu: _("Mỗi nhát kiếm nở một đóa sen mực, tặng một vạch nộ", "Every cut blooms an ink lotus, plus one free rage bar"), tuyet: [_("NHẤT KIẾM ĐOẠN NGUYỆT", "ONE CUT, HALF A MOON"), _("MẶC ẢNH THẤT SÁT", "SEVEN INK SHADOWS"), _("LIÊN HOA TỊCH DIỆT", "LOTUS OF SILENCE")],
      J3: [{ t: 0, xa: 1.4, r: 4.2, dmg: 18, the: 5, k: "dam" }], cho: 1.8, K: [{ t: .42, bam: 1, r: 2.8, dmg: 14, the: 4 }], KG: day(5, .34, .13, { bam: 1, dmg: 8, the: 1.6 }), bong: { r: 3.8, dmg: 18, the: 4, sau: .45 } }),
    /* Thìn: sét đánh theo nhát thứ ba và K, giữ K gọi năm tia sét, lách để lại xoáy nước nổ hai lần */
    rongcon: them_({ id: "thin", ten: _("THANH LONG HÀNG VŨ", "AZURE DRAGON OF THE RAINS"), phu: _("Sét và nước đánh theo mọi chiêu, tặng một vạch nộ", "Lightning and water follow every move, plus one free rage bar"), tuyet: [_("LONG THƯƠNG XUYÊN HẢI", "SPEAR THROUGH THE SEA"), _("CƯỠI RỒNG VƯỢT SÓNG", "RIDING THE WAVE DRAGON"), _("CỬU THIÊN LÔI VŨ", "STORM OF NINE HEAVENS")],
      J3: [{ t: 0, xa: 1.3, r: 3.8, dmg: 14, the: 4, k: "dam" }, { t: .22, bam: 1, dmg: 9, the: 3 }], cho: 1.8, K: [{ t: .36, bam: 1, dmg: 13, the: 3.5 }], KG: day(5, .4, .24, { bam: 1, dmg: 8, the: 2 }), san: .6, lan: 2, bong: { r: 3.6, dmg: 10, the: 2.4, sau: .4 } }),
    /* Tỵ: nọc độc ăn máu từ từ; nút nhảy là ép mình, ép xuống là toả sóng độc */
    ran: them_({ id: "ti", ten: _("BẠCH XÀ ĐẾ QUÂN", "SERPENT EMPEROR"), phu: _("Trúng chiêu là dính độc, tặng một vạch nộ", "Your hits leave venom behind, plus one free rage bar"), tuyet: [_("SONG KIẾM XÀ ẢNH", "TWIN SERPENT BLADES"), _("ĐỘC LONG TỎA CỐT", "VENOM COIL PRISON"), _("CỬU ĐẦU XÀ VƯƠNG", "MANY-HEADED SERPENT KING")],
      J3: [{ t: 0, xa: 1.3, r: 3.8, dmg: 13, the: 4, k: "dam" }, ...day(5, .5, .5, { bam: 1, dmg: 3.6, the: .5, k: "doc" })], cho: 2, K: day(5, .3, .45, { bam: 1, dmg: 4, the: .7, k: "doc" }), KG: [{ t: .35, bam: 1, r: 3, dmg: 16, the: 5 }, ...day(5, .8, .4, { bam: 1, dmg: 4, the: .7, k: "doc" })], vet: /^lotmoi$/, dap: { r: 4, dmg: 14, the: 4 } }),
    /* Ngọ: vó lửa, giữ K phi để lại đường cháy dài, K gọi sao băng */
    ngua: them_({ id: "ngo", ten: _("XÍCH THỐ NHẬT THẦN", "STALLION OF THE SUN"), phu: _("Vó tới đâu cháy tới đó, tặng một vạch nộ", "The ground burns where you gallop, plus one free rage bar"), tuyet: [_("NHẬT THƯƠNG QUÁN TRỜI", "SPEAR OF THE SUN"), _("THIÊN MÃ XUẤT TRẦN", "HEAVENLY CHARGE"), _("KIM Ô LẠC ĐỊA", "THE SUN COMES DOWN")],
      J3: [{ t: 0, xa: 1.4, r: 4.2, dmg: 19, the: 6, k: "dam" }], cho: 2, K: [{ t: .45, bam: 1, r: 2.8, dmg: 14, the: 4 }], vet: /^phong$/, lua: { r: 2.1, dmg: 6, the: 1, nhip: .36, L: 2.8 } }),
    /* Mùi: trăng khuyết và hoa; K gọi bạn song sinh thì hoa nở theo, làm đối thủ khựng */
    de: them_({ id: "mui", ten: _("NGUYỆT DƯƠNG TIÊN TƯỚNG", "MOON RAM IMMORTAL"), phu: _("Trăng khuyết chém theo, hoa nở là nổ, tặng một vạch nộ", "Crescents and blossoms follow you, plus one free rage bar"), tuyet: [_("SONG NGUYỆT LUÂN VŨ", "DANCE OF TWO CRESCENTS"), _("NGUYỆT VŨ THIÊN HOA", "MOONRAIN BLOSSOMS"), _("MÃN NGUYỆT KHAI HOA", "FULL MOON IN BLOOM")],
      J3: [{ t: 0, xa: 1.3, r: 4, dmg: 16, the: 5, k: "dam" }], khung: .5, cho: 2.2, K: [{ t: .4, bam: 1, r: 2.6, dmg: 11, the: 3 }], KG: day(3, .5, .2, { bam: 1, dmg: 8, the: 2 }), vet: /^cung$/ }),
    /* Thân: gậy như ý dài ra theo nhát thứ ba, K gọi phân thân nện gậy, giữ K gậy rơi như mưa */
    khi: them_({ id: "than", ten: _("TỀ THIÊN HẦU VƯƠNG", "MONKEY KING, SAGE OF HEAVEN"), phu: _("Phân thân nện gậy theo mọi chiêu, tặng một vạch nộ", "Your doubles swing along with you, plus one free rage bar"), tuyet: [_("NHẤT BỔNG KÌNH THIÊN", "PILLAR OF HEAVEN"), _("THIÊN HẦU QUẦN VŨ", "DANCE OF A THOUSAND MONKEYS"), _("PHÁP TƯỚNG THIÊN ĐỊA", "AS TALL AS THE SKY")],
      J3: [{ t: 0, xa: 1.6, r: 3.4, dmg: 13, the: 4, k: "dam" }, { t: .10, xa: 4, r: 2.2, dmg: 8, the: 2.4 }, { t: .20, xa: 6.4, r: 2.2, dmg: 8, the: 2.4 }], cho: 1.9, K: day(3, .3, .14, { bam: 1, dmg: 6, the: 1.6 }), KG: day(6, .34, .12, { bam: 1, dmg: 7, the: 1.6 }) }),
    /* Dậu: tia bình minh; L xoè cánh đỡ được đòn thì hắt sáng lại */
    ga: them_({ id: "dau", ten: _("KIM KÊ XÍCH PHƯỢNG", "PHOENIX OF THE DAWN"), phu: _("Lông lửa và tia nắng rơi theo, xòe cánh là dội đòn, tặng một vạch nộ", "Fire feathers and dawn light follow you, wings reflect blows, plus one free rage bar"), tuyet: [_("SONG PHIẾN PHƯỢNG VŨ", "PHOENIX FAN DANCE"), _("VẠN VŨ THIÊN HỎA", "RAIN OF BURNING PLUMES"), _("PHƯỢNG HOÀNG NIẾT BÀN", "PHOENIX REBORN")],
      J3: [{ t: 0, xa: 1.3, r: 4, dmg: 16, the: 5, k: "dam" }], cho: 1.8, K: day(3, .3, .12, { bam: 1, dmg: 5, the: 1.2 }), KG: day(4, .36, .16, { bam: 1, dmg: 8, the: 2 }), thu: /^xoe$/, doi: { r: 6, dmg: 24, the: 7 } }),
    /* Tuất: băng và đá; tiếng sủa làm khựng, giữ K gọi ba bóng chó, L hoá đá rồi bung ra */
    cho: them_({ id: "tuat", ten: _("THẠCH KHUYỂN TRẤN MÔN", "STONE HOUND OF THE GATE"), phu: _("Tiếng sủa đóng băng, hóa đá là phản đòn, tặng một vạch nộ", "Your bark freezes, your stone form strikes back, plus one free rage bar"), tuyet: [_("HÀN KÍCH TRUY PHONG", "FROST HALBERD CHASE"), _("THẠCH MÔN QUAN", "THE STONE GATE SHUTS"), _("THIÊN KHUYỂN HÀN NGUYỆT", "HOUND OF THE FROZEN MOON")],
      J3: [{ t: 0, xa: 1.4, r: 4.2, dmg: 18, the: 6, k: "dam" }], khung: .6, cho: 2.2, K: [{ t: .3, bam: 1, r: 2.4, dmg: 8, the: 3 }], KG: day(3, .4, .2, { bam: 1, dmg: 9, the: 3 }), thu: /^dada$/, doi: { r: 5, dmg: 22, the: 8 }, dap: { r: 4.2, dmg: 16, the: 6 } }),
    /* Hợi: đất nung chảy; K để lại vũng lò cháy, lăn tới đâu nổ tới đó */
    heo: them_({ id: "hoi", ten: _("THIÊN BỒNG LÒ LỬA", "MARSHAL OF THE KILN"), phu: _("Đất nung nổ theo mọi chiêu, tặng một vạch nộ", "Molten clay bursts with every move, plus one free rage bar"), tuyet: [_("CỬU XỈ ĐỊNH BA", "NINE-TOOTH RAKE"), _("HỎA TRƯ PHÁ LÒ", "BOAR FROM THE FURNACE"), _("LÒ BÁT QUÁI GIÁNG THẾ", "THE HEAVENLY KILN FALLS")],
      J3: [{ t: 0, xa: 1.5, r: 4.4, dmg: 19, the: 7, k: "dam" }], cho: 2, K: day(3, .35, .4, { bam: 1, dmg: 6, the: 1.4, k: "doc" }), KG: [{ t: .4, bam: 1, r: 3, dmg: 18, the: 6 }], vet: /^ne$/, bong: { r: 3.6, dmg: 16, the: 5, sau: .4 }, lua: { r: 1.9, dmg: 4.5, the: .8, nhip: .45, L: 2 } }),
  });

  /* đòn lan của thần tướng: trúng phần gần nhất của đối thủ trong vòng r. Đối thủ đang mượn mặt người làng thì thôi, kẻo đòn tự động đánh nhầm người */
  function trung(A, x, y, o) { if (A.mode !== "danh" || A.b.st === "muon" || A.b.st === "vao") return false; let T = null, d0 = o.r; for (const q of A.parts()) { const d = hyp(q.x - x, q.y - y) - q.r; if (d < d0 && q.z - q.r < 4) { d0 = d; T = q; } } if (!T) return false; A.hurtBoss(o.dmg * T.m, o.the, T.x, T.y, T.z, { k: "than", loai: "cao3", nang: o.dmg > 10 }); return true; }
  function no(A, x, y, o, k) { A.emit("thanchieu", { k, x, y, r: o.r }); trung(A, x, y, o); }

  const KHONG = new Set(["kien", "demvt", "chua"]);      // ba chương cuối đi bằng lòng tin chứ không bằng sức: không hoá thần
  /** bản thần tướng của vai đang chơi, null là trận này không hoá được (o.than === false: chương mèo, chưa thắng Giáp Uyên) */
  const cua = A => A.tu || A.o && A.o.than === false || KHONG.has(A.quai) ? null : VAI[A.vai] || null;
  function them(A, v) { const m = A.m; if (A.ngan) v *= 1.7; if (A.manh) v *= 2.6; /* nhặt mảnh thì đòn trúng thưa */ /* trận còn hồi kết phía sau thì đánh ngắn hơn, cho đầy nhanh hơn */ if (!cua(A) || A.tuong || A.thanXong || A.mode !== "danh" || m.tk >= SO.DAY) return; m.tk = Math.min(SO.DAY, m.tk + v); if (m.tk >= SO.DAY) A.emit("thanday"); }
  const san = A => !!cua(A) && !A.tuong && !A.thanXong && A.mode === "danh" && A.m.hp > 0 && A.m.tk >= SO.DAY;
  /** bấm F: ngừng trận, dọn đòn đang bay, giãn khoảng cách với đối thủ rồi chạy cảnh biến hình */
  function hoa(A, K) {
    if (!san(A)) return false; const m = A.m, b = A.b, f = A.focus; m.tk = 0; A.thanXong = true; A.dem.than = 1; Object.assign(m, { nap: false, giu: 0, vx: 0, vy: 0, vz: 0, z: 0, nhay: 0, khong: 0, st: "bien", t: 0, d: CANH.T, iv: 9 }); A.buf = null; A.h = []; A.p = A.p.filter(p => p.k === "sen"); A.slow = A.stop = 0; A.hen = [];
    if (A.quai === "cua" || (A.D && !A.D.bay)) b.z = 0; b.vx = b.vy = b.vz = 0; b.ket = false; b.mk = null; if (A.quai === "anh") { b.nen = false; b.an = 0; A.bong = []; }
    const R = Math.max(7.5, A.D ? A.D.R + 1 : A.quai === "cua" ? 9.5 : 7.5), g = Math.atan2(m.y - f.y, m.x - f.x); if (hyp(m.x - f.x, m.y - f.y) < R) for (let i = 0; i < 24; i++) { const a = g + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R; if (hyp(x, y) < K.RA - 4) { m.x = x; m.y = y; break; } }
    m.a = K.ang(f.x - m.x, f.y - m.y); A.set("choang", 99); A.mode = "bien"; A.mt = 0; A.tuong = { t: SO.T, T: SO.T, cd: 0, V: VAI[A.vai], giang: false }; A.emit("bien"); return true;
  }
  function boCanh(A) { if (A.mode === "bien" && A.mt > CANH.bo && A.mt < CANH.nhay) { A.mt = CANH.nhay; A.emit("bienbo"); } }
  function buocCanh(A, dt, K) {
    const m = A.m, k = A.tuong; m.t += dt; m.iv = 9; if (!k.giang && A.mt >= CANH.giang) { k.giang = true; A.emit("biengiang"); }
    if (A.mt >= CANH.T) { const f = A.focus; A.mode = "danh"; m.st = "di"; m.t = 0; m.iv = 1; m.combo = -1; m.a = K.ang(f.x - m.x, f.y - m.y); A.set("choang", 1); m.no = Math.min(A.capToi * 100, m.no + 100); if (k.V.dau) k.V.dau(A, m); A.emit("bienxong"); }
  }
  /** hết giờ, gục, hoặc boss kiệt sức: trở lại dạng thú */
  function het(A) { if (!A.tuong) return; A.tuong = null; A.khungT = 0; A.emit("thanhet"); }
  function buoc(A, dt) { const k = A.tuong; if (!k || A.mode !== "danh") return; k.cd -= dt; if (k.V.buoc) k.V.buoc(A, A.m, dt); if (!A.tap || k.t > .05) k.t -= dt; if (k.t <= 0) het(A); }

  /** tên cảnh dứt điểm của từng con giáp (dutdiem3d.js); chữ hiện lúc trúng đòn */
  const DUT = { ty: _("VẠN THỬ PHỆ THIÊN", "TEN THOUSAND TEETH"), suu: _("NGƯU VƯƠNG PHÁ SƠN", "THE BULL KING BREAKS MOUNTAINS"), dan: _("HỔ VƯƠNG ĐOẠT PHÁCH", "THE TIGER KING'S POUNCE"), mao: _("NGUYỆT LIÊN QUY TỊCH", "MOON LOTUS FAREWELL"), thin: _("LONG THẦN GIÁNG LÔI", "THUNDER OF THE DRAGON GOD"), ti: _("XÀ VƯƠNG TRIỀN THIÊN", "COILS OF THE SERPENT KING"), ngo: _("XÍCH MÃ ĐẠP NHẬT", "THE RED HORSE OUTRUNS THE SUN"), mui: _("SONG DƯƠNG KHAI HOA", "TWIN RAMS IN BLOOM"), than: _("HẦU VƯƠNG LOẠN CÔN", "STAFF STORM OF THE MONKEY KING"), dau: _("KIM KÊ THỈNH NHẬT", "THE ROOSTER CALLS THE SUN"), tuat: _("TAM KHUYỂN TRẤN MÔN", "THREE HOUNDS AT THE GATE"), hoi: _("CUỒNG TRƯ ĐẠP ĐỊA", "STAMPEDE OF THE WILD BOAR") }, CHU_DUT = _("DỨT ĐIỂM!", "FINISHER!");
  const api = { EN, DUT, CHU_DUT, SO, CANH, MON, VAI, KHONG, cua, co: v => !!VAI[v], them, san, hoa, boCanh, buocCanh, het, buoc };
  if (typeof module !== "undefined") { module.exports = api; Object.assign(require("./chu.js").EN, EN); } else { root.HHoaThan = api; Object.assign(root.HChu.EN, EN); }
})(typeof self !== "undefined" ? self : this);
