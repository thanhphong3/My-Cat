/* Đối kháng: hai đấu sĩ, mỗi bên là một con giáp hoặc một boss, người điều khiển một bên, máy một bên. Luật, không đụng tới màn hình.
   Arena trong tudo.js có hai chỗ: m (con giáp, đánh bằng nút) và b (boss, chạy theo bảng đòn). Thú gặp boss thì vừa khít một Arena.
   Thú gặp thú, boss gặp boss thì dùng hai Arena nối nhau: mỗi đấu sĩ sống thật ở sân của mình, còn ở sân kia chỉ là hình nhân chép lại vị trí;
   đòn trúng hình nhân được chuyển sang người thật. Nhờ vậy chiêu nào của ai cũng giữ nguyên như trong Hành trình. */
(function (root) {
  const nd = typeof module !== "undefined", T = nd ? require("./tudo.js") : root.HTudo, HOI = nd ? require("./hoi.js") : root.HHoi, GI = nd ? require("./giap.js") : root.HGiap, { VAI } = nd ? require("./vai.js") : root.HVai, CHI = nd ? require("./chieu.js") : root.HChieu, THAN = nd ? require("./hoathan.js") : root.HHoaThan, { LEVELS } = nd ? require("./sim.js") : root.HSim;
  const EN = {}, _ = (vi, en) => (EN[vi] = en, vi), { clamp, dir, ang, turn, wrap, RA } = T, hyp = Math.hypot;
  const THU = { ty: "chuot", suu: "trau", dan: "cop", mao: "meo", thin: "rongcon", ti: "ran", ngo: "ngua", mui: "de", than: "khi", dau: "ga", tuat: "cho", hoi: "heo" };

  /* Bảng nút của từng boss. J: đòn gần, K: đòn xa, G: giữ K, N: áp sát, U: tuyệt kỹ (tốn một vạch nộ). Ô có nhiều đòn thì boss tự chọn đòn hợp khoảng cách */
  const NUT = {
    cua: { J: ["dam", "quet"], K: ["tia"], G: ["gai"], N: ["nhay"], U: ["mua", "xoay"] }, rong: { J: ["duoi"], K: ["lua", "den"], G: ["loc"], N: ["lao"], U: ["vong", "mua"] }, anh: { J: ["vo"], K: ["dao"], G: ["thu"], N: ["nhao"], U: ["nguyet", "phanthan"] },
    coc: { J: ["luoi"], K: ["bong"], G: ["hut"], N: ["nhay"], U: ["mua"] }, ly: { J: ["phong"], K: ["vay"], G: ["quay"], N: ["luot"], U: ["mon"] }, roi: { J: ["gay"], K: ["quatb"], G: ["phao"], N: ["xoay"], U: ["trong"] },
    rua: { J: ["chem", "quet"], K: ["mua"], G: ["giam"], N: ["lan"], U: ["tran"] }, buom: { J: ["lao"], K: ["gio"], G: ["rac"], N: ["ao"], U: ["xoan"] },
    manh: { J: ["dap"], K: ["denroi"], G: ["denroi"], N: ["vet"], U: ["chup"] }, quan: { J: ["tat"], K: ["trong"], G: ["an"], N: ["vo", "kieu"], U: ["phao"] }, so: { J: ["gap"], K: ["muc", "trang"], G: ["doi"], N: ["an"], U: ["loctrang"] },
    dieu: { J: ["bo"], K: ["gio"], G: ["day"], N: ["la"], U: ["sao"] }, hotinh: { J: ["vo", "duoi"], K: ["lua"], G: ["goi"], N: ["an"], U: ["lua"] }, traubun: { J: ["sung"], K: ["bun"], G: ["giam"], N: ["huc"], U: ["vong"] },
    baycop: { J: ["sap"], K: ["go"], G: ["luoi"], N: ["chong"], U: ["chieng"] }, matranh: { J: ["vuot"], K: ["den"], G: ["dan"], N: ["an"], U: ["den"] }, thienloi: { J: ["quet"], K: ["set"], G: ["trong"], N: ["bua"], U: ["cuoi"] },
    thuongluong: { J: ["dop"], K: ["phun"], G: ["quay"], N: ["lan"], U: ["phun"] }, cutdau: { J: ["phay"], K: ["thoi"], G: ["dieu"], N: ["bo"], U: ["loc"] }, manmay: { J: ["vung"], K: ["cuon"], G: ["trum"], N: ["mua"], U: ["set"] },
    rantre: { J: ["ngoam"], K: ["phao"], G: ["giay"], N: ["luon"], U: ["vay"] }, chantinh: { J: ["quatd"], K: ["nembua"], G: ["siet"], N: ["mo"], U: ["ngoi"] }, lopda: { J: ["tayao"], K: ["matna"], G: ["vai"], N: ["sautlung"], U: ["khep"] },
    nguasat: { J: ["giam"], K: ["phun"], G: ["dua"], N: ["lao"], U: ["than"] }, khiengkieu: { J: ["xoay"], K: ["trai"], G: ["chan"], N: ["lao"], U: ["nang"] }, coxe: { J: ["lui"], K: ["banh"], G: ["duoi"], N: ["lao"], U: ["nang"] },
    khungcui: { J: ["phach"], K: ["thoi"], G: ["ret"], N: ["chi"], U: ["kim"] }, sugia: { J: ["dau"], K: ["lenh"], G: ["qua"], N: ["buoc"], U: ["trong"] }, dedoi: { J: ["hat"], K: ["da"], G: ["nhin"], N: ["lao"], U: ["bo"] },
    ganhhat: { J: ["mua"], K: ["quat"], G: ["hatdoi"], N: ["bien"], U: ["trong"] }, moctinh: { J: ["canh"], K: ["la"], G: ["re"], N: ["dap"], U: ["tieng"] }, tiengvong: { J: ["cao"], K: ["het"], G: ["theo"], N: ["lao"], U: ["vut"] },
    denkeo: { J: ["tua"], K: ["lua"], G: ["bong"], N: ["lan"], U: ["tat"] }, ngutinh: { J: ["duoi"], K: ["vay"], G: ["gay"], N: ["phong", "dap"], U: ["an"] }, dongho: { J: ["kim"], K: ["banh"], G: ["lac"], N: ["dam"], U: ["roi"] },
    babi: { J: ["quat"], K: ["nem"], G: ["mobi"], N: ["lao"], U: ["mat"] }, duoctroi: { J: ["quet"], K: ["thong"], G: ["keo", "hang"], N: ["xong"], U: ["mua"] }, canhcong: { J: ["then"], K: ["la"], G: ["gio"], N: ["sap"], U: ["ngoi"] },
    lonung: { J: ["cua"], K: ["than"], G: ["cuc", "khoi"], N: ["nhay"], U: ["tho"] }, daurau: { J: ["kep"], K: ["giay"], G: ["tro"], N: ["lan"], U: ["bep"] }, phienxu: { J: ["dapdat"], K: ["phundoc"], G: ["neomat"], N: ["huc"], U: ["keomay"] },
    tho: { J: ["quat", "dam"], K: ["thuoc"], G: ["song"], N: ["lao"], U: ["trang"] },
  };
  const BOSS = Object.keys(NUT), TENDON = (q, d) => { const L = CHI.DON[q] || (GI.QUAI[q] || {}).don || (GI.KET && GI.KET.quai && GI.KET.quai[q] || {}).don || [], x = L.find(e => e[0] === d); return x ? x[1] : d; };

  /* thoi: giây một hiệp; thang: thắng mấy hiệp thì thắng trận; thu: 100 máu của con giáp bằng bao nhiêu máu boss khi thú đánh thú; bb: một điểm đòn boss lấy mấy phần máu boss kia;
     mau, sat: máu và sức đánh của boss so với trong Hành trình khi gặp thú; luot: boss lướt né; huy: nộ tốn khi huỷ đòn đang lấy đà */
  const SO = { thoi: 99, thang: 2, thu: 620, bb: .0066, mau: .8, sat: 1.6, luot: { v: 24, d: .26, iv: .34, cho: 1.0 }, huy: 20, cuong: { T: 10, dmg: 1.2, nhip: .8 }, U: { dmg: 1.45, nhip: .8 } };
  const GIO = { chao: 5.2, chao2: 2.2, ko: 2.0, hiep: 2.4, tan: 4.2 };
  /* máy đánh: gioi: khả năng né và chọn đòn đúng lúc, tre: bao lâu mới kịp phản ứng, tay: số nút mỗi giây; nhip, nghi: boss do máy lái báo trước và nghỉ dài cỡ nào */
  const MAY = { de: { gioi: .3, tre: .42, tay: 2.6, nhip: 1.12, nghi: 1.5 }, thuong: { gioi: .58, tre: .30, tay: 4, nhip: .95, nghi: 1 }, kho: { gioi: .88, tre: .19, tay: 6, nhip: .8, nghi: .6 } };
  const TOC = { cua: 5.5, rong: 9.5, anh: 9.4, buom: 8, ly: 8.5, manh: 8 };

  /* hình nhân đứng thay con giáp ở sân bên kia */
  const D_THU = { ten: "", id: "thu", hp: SO.thu, than: .95, day: .95, R: 5.6, co: 0, thu: true, parts: A => A.b.an ? [] : [{ x: A.b.x, y: A.b.y, z: A.b.z + .8, r: .75, m: 1, k: "meo" }], focus: A => ({ x: A.b.x, y: A.b.y, z: A.b.z + .85 }), chon: () => [["nghi", 1]], vao() {}, don: { nghi() {} } };

  /* boss mà luật riêng chỉ hợp với chuyện của nó. Cánh cổng trong Hành trình mọc rễ ở đầu làng, máu là cái đồng hồ; ở đây nó nhổ chân đi đánh nhau như ai */
  const RIENG = {
    canhcong: D => ({ moi() {}, trung: null, biPhan: null, don: { ...D.don, nghi: HOI.DS.lopda.don.nghi, sap(A, dt, c) { const b = A.b, T = 1.1 * c.N; b.k = clamp(c.u / T); b.dong = .15 + .5 * b.k; if (!b.mo) { b.mo = true; b.fired = false; b.mk = { id: ++A.id, k: "tron", x: b.x, y: b.y, r: 5, t: 0, T, dmg: 18, src: "sap", cao: 3, by: true }; A.h.push(b.mk); HOI.ke(A, "bao", { don: "sap", loai: "sap" }); } if (c.u < T * .8) { b.x += c.tx * 5 * dt; b.y += c.ty * 5 * dt; Object.assign(b.mk, { x: b.x, y: b.y }); b.a = b.ha = turn(b.a, c.to, 5 * dt); } if (c.u >= T && !b.fired) { b.fired = true; HOI.ke(A, "ra", { don: "sap", loai: "sap" }); A.wave(b.x, b.y, 11, 15); } if (c.u > T + .6) { b.dong = .15; A.set("met", .8); } } } }),
  };
  /** boss của một chương hay đọc các biến do con giáp chương đó đặt ra (gạch nung, cổng làng, nhịp gáy...). Gặp đối thủ khác thì phải bày sẵn cho nó */
  function gocGiap(A) { const v = A.D && A.D.vai, V = VAI[v]; if (!V || v === A.vai || !V.dau) return; const g = Object.create(A), m = { ...A.m }; V.dau(g, m); for (const k of Object.keys(g)) if (!(k in A)) A[k] = g[k]; for (const k in m) if (!(k in A.m) && k !== "dg") A.m[k] = m[k]; }

  class Tran {
    /** o.doi: [[đấu sĩ...], [đấu sĩ...]] theo thứ tự ra sân (đấu đội; bỏ trống thì một chọi một). o.luat: { thang: mấy hiệp thì hạ được một đấu sĩ, thoi: giây một hiệp, 0 là không giới hạn, hoi: người ở lại sân được hồi mấy phần máu trước khi gặp người kế tiếp } */
    /** hai: [{ loai: "thu" | "boss", id }, ...]; bên 0 là người chơi. map: id sân; muc: de, thuong, kho; nghe(i, tên, dữ liệu, sân): i là đấu sĩ gây ra sự kiện */
    constructor(hai, map, muc = "thuong", nghe = () => {}, rnd = Math.random, o = {}) { this.o = { ...o }; this.doi = o.doi || [[hai[0]], [hai[1]]]; this.vt = [0, 0]; this.guc = [0, 0]; this.hai = this.doi.map(d => d[0]); this.luat = { thang: SO.thang, thoi: SO.thoi, hoi: .3, ...o.luat }; this.moi = [0, 1]; this.giu = null; this.map = map; this.muc = muc; this.M = MAY[muc]; this.nghe = nghe; this.rnd = rnd; this.thangH = [0, 0]; this.hiep = 0; this.may = [!!o.may0, o.may1 !== false]; this.hiepMoi(); }
    /* ---- dựng một hiệp */
    hiepMoi() {
      this.hiep++; this.gd = "chao"; this.t = 0; this.con = this.luat.thoi || Infinity; this.nga = -1; this.kieu = ""; this.cuoi = false; const [x, y] = this.hai, o = { giai: true, ko: true, vs: true, nho: true };
      const mk = (q, vai, i) => { const A = new T.Arena(q, "thuong", LEVELS && LEVELS.thuong, (n, d) => this.su(A, n, d), this.rnd, false, {}, null, { ...o, vai }); A.vs = this; A.datTam = this.map === "mao" ? "ho" : this.map; A.mode = "danh"; A.mt = 9; A.dau = 1; A.moHoa = () => {}; if (RIENG[q]) A.D = { ...A.D, ...RIENG[q](A.D) }; gocGiap(A); return A; };
      this.F = [null, null]; this.S = [];
      if (x.loai !== y.loai) { const it = x.loai === "thu" ? 0 : 1, A = mk(this.hai[1 - it].id, THU[this.hai[it].id]); A.con = {}; A.L = { ...A.L, mau: SO.mau }; A.b.hp = A.b.max = Math.round(A.b.max * SO.mau); if (A.manh) for (const e of A.manh) { e.hp *= SO.mau; if (e.max) e.max *= SO.mau; } this.S = [A]; this.F[it] = this.sanThu(A, it); this.F[1 - it] = this.sanBoss(A, 1 - it); }
      else if (x.loai === "thu") { const S = this.S = [0, 1].map(i => { const A = mk("thu", THU[this.hai[i].id]); A.con = { b: true }; return A; }); this.F = S.map((A, i) => this.sanThu(A, i)); this.noiThu(); }
      else { const S = this.S = [0, 1].map(i => { const A = mk(this.hai[i].id, "meo"); A.con = { m: true }; return A; }); this.F = S.map((A, i) => this.sanBoss(A, i)); this.noiBoss(); }
      for (const [i, f] of this.F.entries()) { const e = f.e, s = i ? 1 : -1, r = f.loai === "thu" ? 6 : clamp((f.A.D && f.A.D.R || 8) * .55 + 3.6, 6.4, 8.4); e.x = s * r; e.y = -1; e.a = e.ha = s > 0 ? -Math.PI / 2 : Math.PI / 2; e.vx = e.vy = e.vz = 0; }
      for (const A of this.S) { if (!A.con.b) { const b = A.b; b.z = A.quai === "rong" ? 3 : A.D && A.D.bay ? b.z || 1.6 : 0; A.set("nghi", 1); if (A.quai === "rong") { b.ha = b.a; A.seg.forEach((g, i) => Object.assign(g, { x: b.x + (b.x > 0 ? 1 : -1) * (i + 1), y: b.y, z: 3 })); } } }
      if (this.giu) { const { i, v } = this.giu, e = this.F[i].e; e.hp = Math.max(1, e.max * v); if (e === this.F[i].A.b && this.F[i].A.manh) for (const q of this.F[i].A.manh) q.hp *= v; /* boss nhiều mảnh: máu là tổng máu các mảnh */ this.giu = null; } if (this.moi[0] === 1) this.t = 2.2;      // chỉ bên máy thay người thì máy quay vào thẳng người mới
      this.chep(); this.nghe(-1, "hiep", this.hiep, this.S[0]);
    }
    /** còn ai ngồi chờ ở bên i không */
    conAi(i) { return this.vt[i] + 1 < this.doi[i].length; }
    get dangDoi() { return this.doi[0].length > 1 || this.doi[1].length > 1; }
    /** hiệp này có đang giới thiệu đấu sĩ mới ra sân không */
    get gioiThieu() { return this.gd === "chao" && this.moi.length > 0 && this.t < 4.4; }
    /** tỉ số: đấu đội thì đếm số đấu sĩ đã hạ, một chọi một thì đếm hiệp thắng */
    get tiSo() { return this.dangDoi ? [this.guc[1], this.guc[0]] : this.thangH; }
    /** sang hiệp sau. Ai đã thua đủ số hiệp thì rời sân, người kế tiếp trong đội vào thay; người ở lại giữ máu đang có, cộng thêm phần được hồi */
    tiepTuc() {
      const ra = this.ra || []; this.ra = []; this.moi = ra; if (ra.length === 1) { const i = 1 - ra[0]; this.giu = { i, v: Math.min(1, this.F[i].mau + this.luat.hoi) }; }
      for (const j of ra) { this.vt[j]++; this.hai[j] = this.doi[j][this.vt[j]]; this.thangH[1 - j] = 0; } if (ra.length) this.hoaN = 0; this.hiepMoi();
    }
    sanThu(A, i) { const m = A.m; m.sen = 40; const f = { loai: "thu", i, id: this.hai[i].id, vai: A.vai, A, e: m, may: {}, ngat: 0, lien: 0, get mau() { return Math.max(0, m.hp) / m.max; }, get no() { return m.no; }, get tk() { return m.tk; }, get ten() { return VAI[A.vai].ten; } }; return f; }
    sanBoss(A, i) { const b = A.b, D = A.D, q = this.hai[i].id, L = { x: 0, y: 0, vx: 0, vy: 0, don: null, bam: null, giu: -1, cd: { J: 0, K: 0, G: 0, N: 0, U: 0 }, cdL: 0, lt: 0, iv: 0, no: 0, tk: 0, cuong: 0, manh: 0, nha: false }; A.lai = L;
      const f = { loai: "boss", i, id: q, A, e: b, L, may: {}, v: TOC[q] || (D && D.bay ? 7.6 : D && D.co === 2 ? 6 : 7), get mau() { return Math.max(0, b.hp) / b.max; }, get no() { return L.no; }, get tk() { return L.tk; } };
      A.b.goc0 = A.L.nhip; const buoc = A.stepBoss.bind(A); A.stepBoss = dt => this.laiBoss(f, dt, buoc); const hb = A.hurtBoss.bind(A), hc = A.hurtCat.bind(A);
      A.hurtBoss = (dmg, the, x, y, z, o = {}) => { if (L.iv > 0 && !o.tuyet) { if (!L.nha) { L.nha = true; L.tk = Math.min(100, L.tk + 8); L.no = Math.min(300, L.no + 12); this.su(A, "bosne", { x: b.x, y: b.y, z: b.z }); } return; } const c = b.hp; hb(dmg, L.cuong > 0 || L.manh ? the * .3 : the, x, y, z, o); this.nap(f, (c - b.hp) / b.max * 170); };
      if (!A.con.m) A.hurtCat = (dmg, x, y, src) => { const c = A.m.hp, r = hc(dmg * SO.sat * this.sucBoss(f), x, y, src); if (A.m.hp < c) this.nap(f, (c - A.m.hp) * 1.05); return r; };
      A.pick = (g => l => { if (L.don) { const d = L.don; L.don = null; return b.last = d; } return g(l); })(A.pick.bind(A)); A.kiemTra = (g => () => { if (this.gd !== "danh") return; g(); if (b.st === "choang" && b.T > 2.2 && b.t < .02) b.T = 2.2; if (b.st === "gam" && b.T > 1.1) b.T = 1.1; })(A.kiemTra.bind(A)); A.finish = () => this.ha(i); return f; }
    sucBoss(f) { return (f.L.cuong > 0 ? SO.cuong.dmg : 1) * (f.L.manh ? SO.U.dmg : 1); }
    nap(f, v) { const L = f.L, c = Math.floor(L.no / 100); L.no = Math.min(300, L.no + v); if (Math.floor(L.no / 100) > c) this.su(f.A, "vsno", Math.floor(L.no / 100)); if (L.cuong <= 0 && !L.xong && L.tk < 100) { L.tk = Math.min(100, L.tk + v * .85); if (L.tk >= 100) this.su(f.A, "vsthan"); } }

    /* ---- thú gặp thú */
    noiThu() {
      this.F.forEach((f, i) => {
        const A = f.A, g = this.F[1 - i], B = g.A, b = A.b; b.hp = b.max = SO.thu; A.stepBoss = dt => { b.t += dt; b.the = Math.max(0, b.the - dt * 2); }; const hb = A.hurtBoss.bind(A); A.hurtBoss = (dmg, the, x, y, z, o = {}) => {
          if (this.gd !== "danh" && !o.tuyet) return; const m = B.m; if (!o.tuyet) { if (m.iv > 0) { if (m.st === "ne" || m.neT < .3) B.hurtCat(0, A.m.x, A.m.y, "vuot"); return; } if (B.dangPhan && !/sen|than|phandon/.test(o.k || "")) { B.phanDon(A.m.x, A.m.y, "vuot"); return; } }
          const h = b.hp; hb(dmg, 0, x, y, z, o); const mat = (h - b.hp) / b.max * 100; b.hp = Math.max(1, b.hp); this.trungThu(g, mat, the, A.m, o); };
        A.kiemTra = () => {}; A.finish = () => {}; });
    }
    /** con giáp dính đòn của con giáp kia: nhát nhẹ thì khựng một thoáng để còn nối đòn, nhát nặng hoặc dính nhiều nhát thì văng ra và được đứng dậy yên thân */
    trungThu(f, mat, the, tu, o) {
      const A = f.A, m = A.m; if (o.tuyet) { m.hp = Math.max(0, m.hp - mat); m.st = "dau"; m.t = .12; m.d = 9; m.iv = 0; m.nap = false; m.vx = m.vy = 0; if (m.hp <= 0) this.ha(f.i); return; }
      if (A.V.chiu) { const r = A.V.chiu(A, mat, tu.x, tu.y, "vuot"); if (typeof r === "boolean") { if (m.hp <= 0) this.ha(f.i); return; } if (r >= 0) mat = r; }
      f.the = (f.the || 0) + the; f.lien = f.lienT > 0 ? f.lien + 1 : 1; f.lienT = .9; A.themNo(mat * .9); THAN.them(A, 1.2); const than = !!A.tuong; if (than) mat *= .7; m.hp = Math.max(0, m.hp - mat); A.dem.bidanh++; A.chuoi = 0;
      const d = hyp(m.x - tu.x, m.y - tu.y) || 1, nx = (m.x - tu.x) / d, ny = (m.y - tu.y) / d, van = !than && (o.nang && f.lien > 1 || f.lien >= 6), xiu = f.the >= 100 && !than;
      if (than) { m.iv = .22; A.emit("thandau", { dmg: mat, src: "vuot" }); } else { m.nap = false; m.giu = 0; m.st = "dau"; m.t = 0; m.combo = -1; if (xiu) { f.the = 0; m.d = 1.7; m.vx = nx * 3; m.vy = ny * 3; f.xiu = 1.7; A.emit("vsxiu", { x: m.x, y: m.y }); } else if (van) { m.d = .55; m.iv = 1.0; m.vx = nx * 13; m.vy = ny * 13; m.vz = 6.5; m.z = Math.max(m.z, .02); f.lien = 0; } else { m.d = .3; m.iv = .05; m.vx = nx * 3; m.vy = ny * 3; if (m.z > .3) m.vz = Math.max(m.vz, 2.5); } A.emit("dau", { dmg: mat, src: "vuot" }); }
      if (m.hp <= 0) this.ha(f.i);
    }

    /* ---- boss gặp boss */
    noiBoss() {
      this.F.forEach((f, i) => {
        const A = f.A, g = this.F[1 - i], B = g.A, m = A.m; m.hp = m.max = 1e6; A.stepCat = dt => { m.t += dt; m.iv -= dt; }; A.hurtCat = (dmg, x, y, src) => {
          if (this.gd !== "danh" || m.iv > 0) return false; const L = g.L; if (L.iv > 0) { B.hurtBoss(1, 0, m.x, m.y, 1, {}); m.iv = .3; return false; } if (B.b.st === "vao") return false; const F = B.focus, v = dmg * SO.bb * B.b.max * this.sucBoss(f) / (B.heSo || 1), h = B.b.hp; m.iv = .55; const qua = B.D && B.D.trung; B.hurtBoss(v, dmg * .8, F.x, F.y, F.z, { nang: dmg > 14, k: "boss", loai: "cao3" });
          if (qua && this.gd === "danh" && h - B.b.hp < v * .5) { const them = v * .6; B.b.hp -= Math.min(them, B.b.hp); B.emit("phu", { k: "set", dmg: Math.round(them), x: F.x, y: F.y, z: F.z }); if (B.b.hp <= 0) B.finish(); } /* boss có luật chịu đòn riêng cho mèo thì ở đây vẫn phải đau */ this.nap(f, dmg * .95); return true; }; });
    }

    /* ---- chép vị trí người thật sang hình nhân */
    chep() {
      if (this.S.length < 2) return; this.F.forEach((f, i) => { const A = f.A, g = this.F[1 - i], e = g.e; if (f.loai === "thu") { const b = A.b; Object.assign(b, { x: e.x, y: e.y, z: e.z, a: e.a, ha: e.a, vx: e.vx, vy: e.vy, an: 0 }); if (A.mode === "danh") { const st = g.xiu > 0 ? "choang" : "nghi"; if (b.st !== st) { b.st = st; b.t = 0; b.T = 9; } } b.hp = Math.max(1, b.max * g.mau); }
        else { const m = A.m; m.x = clamp(e.x, -RA, RA); m.y = clamp(e.y, -RA, RA); m.vx = g.L.vx; m.vy = g.L.vy; m.a = e.a; m.z = g.A.D && g.A.D.bay || g.A.quai === "rong" || e.z < 0 ? 0 : Math.max(0, e.z); m.st = "di"; m.spd = 0; } });
    }

    /* ---- người (hoặc máy) lái boss */
    laiBoss(f, dt, buoc) {
      const { A, L } = f, b = A.b, q = A.quai, g = this.F[1 - f.i], may = this.may[f.i]; for (const k in L.cd) L.cd[k] -= dt; L.cdL -= dt; L.iv -= dt; if (L.cuong > 0 && (L.cuong -= dt) <= 0) { b.pha = f.mau < .44 ? 3 : f.mau < .68 ? 2 : 1; this.su(A, "vsnguoi"); }
      if (L.manh && (b.st === "nghi" || b.st === "met" || b.st === "choang" || b.st === "loang") && L.manhT < A.t - .1) L.manh = 0;
      const nhip = (may ? this.M.nhip : .8) * (L.cuong > 0 ? SO.cuong.nhip : 1) * (L.manh ? SO.U.nhip : 1); A.L.nhip = nhip; A.L.nghi = may ? this.M.nghi * .8 : .5; A.L.dmg = 1;
      if (this.gd !== "danh") { if (b.st === "nghi") { b.T = b.t + 9; const x = b.x, y = b.y; if (q !== "rong") { buoc(dt); b.x = x; b.y = y; } else { b.x = x; b.y = y; b.z += (3 - b.z) * dt * 2; b.t += dt; A.follow(); } } else buoc(dt); return; }
      if (L.lt > 0) { L.lt -= dt; const k = .55 + .45 * clamp(L.lt / SO.luot.d); b.x += L.dx * SO.luot.v * k * dt; b.y += L.dy * SO.luot.v * k * dt; b.toc = 9; b.wf += dt * 14; this.giuBoss(f); if (q === "rong") A.follow(); return; }
      if (b.st === "met") b.t += dt * (may ? .25 : .7); if (b.st !== "nghi") { buoc(dt); if (b.st === "nghi") b.T = may ? Math.max(b.T, .1) : 9; this.giuBoss(f); return; }
      if (!may) b.T = b.t + 9; if (L.don) { const d = L.don; L.don = null; b.last = d; A.set(d); this.su(A, "vsdon", d); return; }
      const x0 = b.x, y0 = b.y, ha = b.ha, a0 = b.a; buoc(dt); if (may || b.st !== "nghi") { this.giuBoss(f); return; }
      const v = f.v * (L.cuong > 0 ? 1.25 : 1), k = 1 - Math.exp(-dt * 9); L.vx += (L.x * v - L.vx) * k; L.vy += (L.y * v - L.vy) * k; b.x = x0 + L.vx * dt; b.y = y0 + L.vy * dt; const s = hyp(L.vx, L.vy), to = ang(g.e.x - b.x, g.e.y - b.y); b.toc = s; b.vx = b.vy = 0;
      if (q === "rong") { b.z += (2.6 + .5 * Math.sin(A.t * 1.7) - b.z) * Math.min(1, dt * 3); b.ha = b.a = turn(ha, s > 2 ? ang(L.vx, L.vy) : to, 4.5 * dt); A.follow(); } else { b.a = turn(a0, to, 7 * dt); if (A.D && !A.D.bay && q !== "ly") b.ha = b.a; else b.ha = turn(ha ?? b.a, s > 1.5 ? ang(L.vx, L.vy) : to, 7 * dt); b.wf += s * dt * .5; } this.giuBoss(f);
    }
    giuBoss(f) { const b = f.e, g = this.F[1 - f.i], R = f.id === "cua" ? 16 : RA - 2.5, r = hyp(b.x, b.y); if (r > R) { b.x *= R / r; b.y *= R / r; } if (g.loai === "boss" && f.L.lt <= 0 && !b.fired) { const o = g.e, dx = b.x - o.x, dy = b.y - o.y, d = hyp(dx, dy) || .01, e = this.coThan(f) + this.coThan(g) - d; if (e > 0) { const k = Math.min(e * .5, .25); b.x += dx / d * k; b.y += dy / d * k; } } }
    coThan(f) { const q = f.id; return q === "cua" ? 3.2 : q === "rong" ? 1.6 : q === "anh" ? .9 : f.A.D ? [1, 1.4, 2][f.A.D.co || 0] : 1.4; }
    /** đòn sẽ ra khi bấm một nút lúc này; bảng chọn của chính boss cho biết đòn nào hợp khoảng cách */
    donNao(f, k) { const L = NUT[f.id][k]; if (L.length < 2) return L[0]; const A = f.A, g = this.F[1 - f.i].e, D = hyp(g.x - f.e.x, g.y - f.e.y); let W = []; if (A.D) try { W = A.D.chon(A, D, 3); } catch { W = []; } const w = d => { const e = W.find(x => x[0] === d); return (e ? e[1] : f.id === "cua" ? d === "quet" ? D < 7.8 ? 4 : 0 : 1.5 : 1.5) * (d === A.b.last ? .35 : 1); }; return [...L].sort((a, b) => w(b) - w(a))[0]; }
    raDon(f, k) {
      const { A, L } = f, b = A.b; if (b.st !== "nghi" || L.lt > 0 || L.don || A.mode !== "danh") return false; if (k === "U") { if (L.no < 100) return false; L.no -= 100; L.manh = 1; L.manhT = A.t; } else if (L.cd[k] > 0) return false; L.cd[k] = { J: .5, K: .9, G: 3.2, N: 1.6, U: 1 }[k]; L.don = this.donNao(f, k); if (k === "U") this.su(A, "vsky", L.don); return true;
    }
    luot(f, x, y) { const { A, L } = f, b = A.b; if (L.cdL > 0 || L.lt > 0 || A.mode !== "danh") return false; const g = this.F[1 - f.i].e; let huy = false; if (b.st !== "nghi") { if (b.fired || b.n || b.z > 2.6 && !(A.D && A.D.bay) && A.quai !== "rong" || b.z < -.3 || b.t > .7 || /^(gam|choang|loang|met|lat|bay|vao)$/.test(b.st) || L.no < SO.huy) return false; L.no -= SO.huy; huy = true; L.manh = 0; A.h = A.h.filter(h => !h.by); b.mk = null; b.ket = false; b.tia2 = null; A.bong = []; A.set("nghi", .3); } /* huỷ đòn đang lấy đà: đánh lừa rồi lướt đi */ const l = hyp(x, y); if (l < .2) { const d = hyp(b.x - g.x, b.y - g.y) || 1; x = (b.x - g.x) / d; y = (b.y - g.y) / d; } else { x /= l; y /= l; } L.dx = x; L.dy = y; L.lt = SO.luot.d; L.iv = SO.luot.iv; L.nha = false; L.cdL = SO.luot.cho; this.su(A, "vsluot", { x: b.x, y: b.y, z: b.z, huy }); return true; }
    noi(f) { const { A, L } = f, b = A.b; if (L.tk < 100 || L.xong || L.cuong > 0 || A.mode !== "danh" || /^(choang|bay|vao)$/.test(b.st)) return false; L.tk = 0; L.xong = true; L.cuong = SO.cuong.T; b.pha = 3; A.h = A.h.filter(h => !h.by); b.mk = null; b.ket = false; if (A.quai === "cua" || A.D && !A.D.bay) b.z = Math.max(0, b.z); A.set("gam", 1.1); this.day(f); this.su(A, "vscuong"); A.emit("pha", 3); return true; }
    /** tiếng gầm lúc nổi giận hất đối thủ ra xa */
    day(f) { const g = this.F[1 - f.i], e = g.e, d = hyp(e.x - f.e.x, e.y - f.e.y) || 1; if (d > 9 || g.loai !== "thu" || g.e.iv > 0) return; e.vx = (e.x - f.e.x) / d * 16; e.vy = (e.y - f.e.y) / d * 16; if (!g.A.tuong) { e.st = "dau"; e.t = 0; e.d = .4; } e.iv = .6; }

    /* ---- nút bấm. Với con giáp thì đưa thẳng cho Arena */
    bam(i, k) { const f = this.F[i]; if (this.gd !== "danh") { if (f && (f.A.mode === "bien" || this.gd === "ket" && this.cat === "nhip" && this.nga !== i)) f.A.press(k); return; } if (f.loai === "thu") { if (this.dong) { if (f.A.mode === "bien") f.A.press(k); return; } if (f.xiu > 0) { f.xiu -= .1; f.e.d -= .1; return; } f.A.press(k); return; }
      const L = f.L; if (k === "K") { L.giu = 0; return; } if (k === "F") { this.noi(f); return; } L.bam = { k, t: .35 }; }
    tha(i, k) { const f = this.F[i]; if (f.loai === "thu") { f.A.release(k); return; } if (k === "K" && f.L.giu >= 0) { const g = f.L.giu; f.L.giu = -1; if (g < .32) f.L.bam = { k: "K", t: .35 }; } }
    /** có đấu sĩ nào đang diễn tuyệt chiêu hay hoá thần không; lúc ấy bên kia đứng hình */
    get dong() { return this.S.find(A => A.mode === "tuyet" || A.mode === "bien") || null; }
    khoang() { const [a, b] = this.F; return hyp(a.e.x - b.e.x, a.e.y - b.e.y); }

    /* ---- mỗi bước */
    step(dt, inp = { x: 0, y: 0 }) {
      this.t += dt; if (this.gd === "het") return; const yen = { x: 0, y: 0 };
      if (this.gd === "chao") { this.chayTinh(dt); if (this.moi.length === 1 && this.moi[0] === 0 && this.t > 2.2 && this.t < 4.4) this.t = 4.4; if (this.t > (this.moi.length ? GIO.chao : GIO.chao2)) { this.gd = "danh"; this.t = 0; this.nghe(-1, "giaochien", 0, this.S[0]); } return; }
      if (this.gd === "ket") { this.buocKet(dt); return; }
      if (this.gd === "ko") { this.chayTinh(dt * (this.t < 1.1 ? .22 : .7)); if (this.t > GIO.ko) this.sauKO(); return; }
      const c = this.dong; if (c) { c.step(dt, yen); if (this.S.length > 1) { const j = this.S.indexOf(c), o = this.F[1 - j]; if (o.loai === "thu") { o.e.z = Math.max(0, o.e.z - 9 * dt); if (c.mode === "bien") o.e.st = "di"; o.e.spd = 0; this.S[1 - j].p = []; } } if (!this.dong && this.gd === "danh") this.xongDien(c); if (this.gd === "danh") this.chep2(c); return; }
      if ((this.con -= dt) <= 0) { this.con = 0; this.hetGio(); return; }
      const I = [0, 1].map(i => this.may[i] ? this.mayDanh(this.F[i], dt) : inp); this.F.forEach((f, i) => { if (f.loai === "boss") this.bamBoss(f, I[i], dt); else { f.lienT -= dt; f.the = Math.max(0, (f.the || 0) - dt * 7); if (f.xiu > 0 && (f.xiu -= dt) <= 0) f.e.iv = Math.max(f.e.iv, .5); } });
      if (this.S.length === 1) { const A = this.S[0]; const i = this.F[0].loai === "thu" ? 0 : 1; A.step(dt, I[i]); if (A.m.hp <= 0 && A.mode === "over") this.ha(i); return; }
      this.chep(); const dg = Math.max(...this.S.map(A => A.stop > 0 ? A.stop : 0)); for (const A of this.S) A.stop = dg;      // khựng hình thì cả hai cùng khựng
      const cham = this.S.map(A => A.slow > 0 ? .3 : A.khungT > 0 ? .12 : 1); this.S.forEach((A, i) => { if (this.gd !== "danh" || this.dong) return; if (A.D && A.D.thu) A.b.the = 0; A.step(dt * cham[1 - i], I[i]); }); if (this.gd === "danh") { this.chep(); this.daynhau(); }
    }
    chep2(c) { if (this.S.length < 2) return; const j = this.S.indexOf(c), f = this.F[1 - j], b = c.b; if (f.loai !== "thu") return; f.e.a = ang(c.m.x - f.e.x, c.m.y - f.e.y); b.x = f.e.x; b.y = f.e.y; b.z = f.e.z; b.hp = Math.max(1, b.max * f.mau); }
    xongDien(c) { if (this.S.length < 2) return; const j = this.S.indexOf(c), f = this.F[1 - j]; if (f.loai !== "thu") return; const m = f.e; if (m.d >= 9) { const d = hyp(m.x - c.m.x, m.y - c.m.y) || 1; m.st = "dau"; m.t = 0; m.d = .7; m.iv = 1.3; m.vx = (m.x - c.m.x) / d * 9; m.vy = (m.y - c.m.y) / d * 9; m.vz = 5; m.z = .02; } }
    /** hai con giáp không đứng chồng lên nhau */
    daynhau() { if (this.F[0].loai !== "thu" || this.F[1].loai !== "thu") return; const a = this.F[0].e, b = this.F[1].e; if (a.st === "ne" || b.st === "ne" || Math.abs(a.z - b.z) > 1.3) return; const dx = a.x - b.x, dy = a.y - b.y, d = hyp(dx, dy) || .01, e = 1.15 - d; if (e > 0) { const k = Math.min(e * .5, .12); a.x += dx / d * k; a.y += dy / d * k; b.x -= dx / d * k; b.y -= dy / d * k; } }
    bamBoss(f, i, dt) { const L = f.L; L.x = i.x; L.y = i.y; if (L.giu >= 0 && (L.giu += dt) >= .32) { L.giu = -1; L.bam = { k: "G", t: .4 }; } if (L.bam) { const { k } = L.bam; if (k === "L" ? this.luot(f, i.x, i.y) : this.raDon(f, k)) L.bam = null; else if ((L.bam.t -= dt) <= 0) L.bam = null; } }
    /** trước và sau hiệp: thế giới vẫn thở, không ai đánh */
    chayTinh(dt) { for (const A of this.S) { A.t += dt; for (const h of A.h) h.t += dt; if (!A.con.b) A.stepBoss(dt); if (!A.con.m && !(A.mode === "over")) { const m = A.m; m.t += dt; m.iv -= dt; if (m.z > 0 || m.vz > 0) { m.vz -= 26 * dt; m.z = Math.max(0, m.z + m.vz * dt); if (!m.z) m.vz = 0; } const k = Math.exp(-dt * 6); m.vx *= k; m.vy *= k; m.x += m.vx * dt; m.y += m.vy * dt; m.spd = hyp(m.vx, m.vy); if (m.st !== "dau" && m.st !== "di" || m.st === "dau" && m.t > (m.d || .5)) { m.st = "di"; m.t = 0; } } } this.chep(); }
    hetGio() { const [a, b] = this.F, d = a.mau - b.mau; this.nghe(-1, "hetgio", 0, this.S[0]); if (Math.abs(d) < .005) { this.nga = -1; this.vaoKO("hoa"); } else this.ha(d < 0 ? 0 : 1, true); }
    /** đấu sĩ j gục */
    ha(j, gio) { if (this.gd !== "danh") return; const f = this.F[j], g = this.F[1 - j], het = this.thangH[1 - j] + 1 >= this.luat.thang, kq = het && !this.conAi(j); this.nga = j; this.hoanhao = !gio && g.mau > .995; if (!gio) { if (f.loai === "thu") f.e.hp = 0; else f.e.hp = 0; } this.thangH[1 - j]++; this.cuoi = kq; if (het) { this.guc[j]++; this.ra = kq ? [] : [j]; } this.than = !!(g.loai === "thu" && g.A.tuong); this.chot = !!(g.loai === "thu" && g.A.mode === "tuyet"); this.vaoKO(gio ? "gio" : "ko"); }
    vaoKO(k) {
      this.gd = "ko"; this.t = 0; this.kieu = k; for (const A of this.S) { if (!A.con.m && A.tuong) THAN.het(A); A.mode = "danh"; A.tc = null; A.h = []; A.p = []; A.hoa = []; A.buf = null; A.hen = []; A.slow = A.stop = A.khungT = 0; A.m.nap = false; if (!A.con.b) { A.b.ket = false; if (A.lai) { A.lai.lt = 0; A.lai.don = A.lai.bam = null; A.lai.vx = A.lai.vy = 0; } } }
      this.F.forEach((f, i) => { if (f.loai === "boss") { f.A.set(i === this.nga && k === "ko" ? "choang" : "nghi", 99); if (f.A.D && !f.A.D.bay || f.id === "cua") f.e.z = Math.max(0, f.e.z); } else { f.xiu = 0; f.e.iv = 9; f.e.st = "di"; if (i === this.nga && k === "ko") { f.e.st = "dau"; f.e.t = 0; f.e.d = 1.2; const g = this.F[1 - i].e, d = hyp(f.e.x - g.x, f.e.y - g.y) || 1; f.e.vx = (f.e.x - g.x) / d * 12; f.e.vy = (f.e.y - g.y) / d * 12; f.e.vz = 8; f.e.z = .05; } } }); this.nghe(1 - this.nga, "vsko", { kieu: k, nga: this.nga, cuoi: this.cuoi }, this.S[0]);
    }
    sauKO() {
      if (this.kieu === "hoa") { if (this.hoaN = (this.hoaN || 0) + 1, this.hoaN > 2) { /* ba lần liền không ai hơn: cả hai cùng rời sân */ const c = [this.conAi(0), this.conAi(1)]; this.guc[0]++; this.guc[1]++; if (!c[0] || !c[1]) { this.xong(c[0] ? 0 : c[1] ? 1 : -1); return; } this.ra = [0, 1]; } this.tiepTuc(); return; } const j = this.nga, g = this.F[1 - j], f = this.F[j]; this.gd = "ket"; this.t = 0; this.cat = ""; if (f.loai === "thu") f.A.mode = "over"; if (this.cuoi && this.kieu === "ko" && !this.boCanh) this.moCanh(g, f);
      if (!/^(than|nhip|tuyet)$/.test(this.cat)) this.quayLung(g, f);
      this.nghe(1 - j, "vsket", { cat: this.cat, cuoi: this.cuoi }, this.S[0]);
    }
    /* ---- dứt điểm ở hiệp chốt. Thần tướng: cảnh dứt điểm của con giáp đó. Dạng thú: gặp đúng đối thủ trong truyện thì hồi kết theo nhịp bấm, còn lại là tuyệt chiêu cấp ba. Boss thắng: máy quay boss gầm */
    moCanh(g, f) {
      if (g.loai !== "thu") { this.cat = "gam"; g.A.set("gam", 2.4); this.su(g.A, "vsgam"); return; } const A = g.A, m = g.e, e = f.e; if (f.loai === "thu") { f.A.mode = "danh"; e.st = "dau"; e.t = .15; e.d = 99; e.z = 0; e.vx = e.vy = e.vz = 0; } Object.assign(m, { st: "di", t: 0, z: 0, vx: 0, vy: 0, vz: 0, a: ang(e.x - m.x, e.y - m.y) }); this.chep(); const D = HOI.DS[f.id], dung = f.loai === "boss" && (D && D.vai || "meo") === A.vai && f.id !== "tho" && f.id !== "manh";
      if (this.than) { this.cat = "than"; A.ketThan = true; A.coKet = true; A.hoiKet(); } else if (dung) { this.cat = "nhip"; A.ketThan = false; A.coKet = true; A.b.hp = 0; A.hoiKet(); } else if (this.chot) { this.cat = ""; } else { this.cat = "tuyet"; m.no = 300; A.capToi = 3; m.hp = Math.max(1, m.hp); A.tuyetChieu(); }
      if (this.cat && f.loai === "thu") this.S[1 - this.S.indexOf(A)].p = [];
    }
    buocKet(dt) {
      const g = this.F[1 - this.nga], A = g.A, f = this.F[this.nga]; if (this.cat === "than" || this.cat === "nhip") { if (this.may[g.i] && A.tu && A.tu.gd === "qte" && this.cat === "nhip") this.mayNhip(A, dt); A.step(dt, { x: 0, y: 0 }); if (A.mode !== "win") { if (f.loai === "thu") { f.e.x = A.b.x; f.e.y = A.b.y; f.e.z = A.b.z; } return; } A.mode = "danh"; A.tu = null; this.xongCanh(g, f); return; }
      if (this.cat === "tuyet") { A.step(dt, { x: 0, y: 0 }); if (f.loai === "thu") this.chep2(A); if (A.mode === "tuyet") return; this.xongCanh(g, f); return; }
      this.chayTinh(dt); this.quayLung(g, f); if (this.t > (this.cuoi ? GIO.tan : GIO.hiep)) { if (this.cuoi) this.xong(1 - this.nga); else this.tiepTuc(); }
    }
    /** người thắng quay lưng lại người thua, máy quay đứng trước mặt nên không bị ai chắn */
    quayLung(g, f) { if (!g || !f) return; const a = g.e, b = f.e, dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .01, c = (g.loai === "boss" ? this.coThan(g) : .8) + (f.loai === "boss" ? this.coThan(f) : .8) + 1.6; if (d < c) { b.x = a.x + dx / d * c; b.y = a.y + dy / d * c; } a.a = ang(-dx, -dy); if (g.loai === "boss") a.ha = a.a; if (g.id === "rong" || f.id === "rong") for (const A of this.S) if (A.quai === "rong" && !A.con.b) A.follow(); this.chep(); }
    mayNhip(A) { const q = A.tu.Q; if (!q) return; if (q.type === "tap") { if (A.tu.toBeat <= .02) A.press(A.tu.key); } else if (q.type === "hold") { if (!A.tu.held) A.press(A.tu.key); } else if ((this.nn = (this.nn || 0) + 1) % 8 === 0) A.press(A.tu.key); }
    xongCanh(g, f) { this.daXem = this.cat; this.cat = "tan"; this.t = 0; for (const A of this.S) { A.h = []; A.p = []; A.tc = null; } g.e.st = "di"; g.e.z = 0; g.e.iv = 9; if (f.loai === "thu") { f.A.mode = "over"; f.e.st = "nga"; f.e.z = 0; f.e.hp = 0; } else f.A.set("choang", 99); this.chep(); this.nghe(g.i, "vstan", 0, this.S[0]); }
    xong(i) { this.gd = "het"; this.thang = i; this.nghe(i, "vshet", i, this.S[0]); }
    /** sự kiện của Arena, kèm số của đấu sĩ gây ra nó */
    su(A, n, d) { if (this.im) return; if (n === "over" || n === "kiet" || n === "win") return; const i = this.S.length > 1 || !this.F ? this.S.indexOf(A) : -1; this.nghe(i, n, d, A); }

    /* ---- máy đánh */
    mayDanh(f, dt) { return f.loai === "thu" ? this.mayThu(f, dt) : this.mayBoss(f, dt); }
    /** đòn đang nhắm vào đấu sĩ f, nếu sắp trúng thì cho biết né về đâu */
    nguy(f, s, dt) {
      const M = this.M, e = f.e, R = this.rnd, San = f.loai === "thu" && this.S.length === 1 ? f.A : this.S.length > 1 ? this.F[1 - f.i].A : null, K = f.loai === "thu" ? .16 : .28, r0 = f.loai === "thu" ? 1 : this.coThan(f); if (!San || f.loai === "thu" && this.S.length > 1) return this.nguyThu(f, s);
      for (const h of San.h) { if (h.k === "loc") { const dx = e.x - h.x, dy = e.y - h.y, d = hyp(dx, dy) || 1; if (d < 3.4 + r0 && R() < M.gioi) return { x: dx / d, y: dy / d, d: .15 }; continue; } if (s.thay === h.id || h.t < M.tre) continue; if (h.k === "vong") { const d = hyp(e.x - h.x, e.y - h.y) - h.r; if (d > 0 && d < 3) { s.thay = h.id; if (R() < M.gioi) return { nhay: true }; } continue; }
        if (h.k === "tia" || h.k === "quat" && !h.once) { if (h.on && R() < M.gioi * .3) { const [x, y] = dir(h.a), q = (e.x - h.x) * y - (e.y - h.y) * x > 0 ? 1 : -1; return { x: y * q, y: -x * q, d: .2, ne: R() < .1 }; } continue; } const con = (h.T || 0) - h.t; if (con < K && con > -.05) { const d = hyp(e.x - h.x, e.y - h.y); if (h.k === "duong" || d < (h.r || 2) + 1) { s.thay = h.id; if (R() < M.gioi) { const [x, y] = dir(ang(e.x - h.x, e.y - h.y) + (h.k === "duong" ? 1.5 : 0)); return { x, y, d: .2, ne: true }; } } } }
      return this.nguyThu(f, s);
    }
    nguyThu(f, s) { const M = this.M, R = this.rnd, g = this.F[1 - f.i], e = f.e; if (g.loai !== "thu") return null; const m = g.e, d = hyp(m.x - e.x, m.y - e.y); for (const p of g.A.p) if (p.k === "sen" && p.big && s.dan !== p.id) { const l = hyp(p.x - e.x, p.y - e.y); if (l < 5) { s.dan = p.id; if (R() < M.gioi * .8) return this.ngang(e, m); } }
      if (/^(cao|vo|huc|lao|phi|phong|bo|cung)$/.test(m.st) && d < 5.5 && s.dm !== m.st + (m.combo || 0) && m.t > .02) { s.dm = m.st + (m.combo || 0); if (R() < M.gioi * .32) return R() < .35 && f.loai === "thu" && this.S.length > 1 ? { don: true } : this.ngang(e, m); } else if (m.st === "di") s.dm = ""; return null; }
    ngang(e, m) { const q = this.rnd() < .5 ? 1 : -1, [x, y] = dir(ang(e.x - m.x, e.y - m.y) + q * 1.1); return { x, y, d: .2, ne: true }; }
    mayThu(f, dt) {
      const M = this.M, s = f.may, A = f.A, m = A.m, R = this.rnd, g = this.F[1 - f.i], yen = { x: 0, y: 0 }; s.c = (s.c || 0) - dt; s.nghi = (s.nghi || 0) - dt; if (f.xiu > 0) { if (R() < dt * M.tay) this.bam(f.i, "J"); return yen; } if (THAN.san(A) && R() < dt * (.5 + 1.5 * M.gioi)) { A.press("F"); return yen; } if (!s.cap) s.cap = 1 + Math.floor(R() * 3); if (A.capNo >= s.cap && this.khoang() < 13 && R() < dt * 1.4) { s.cap = 0; A.press("U"); return yen; }
      const n = this.nguy(f, s, dt); if (n) { if (n.nhay) { A.press("N"); s.c = .25; } else if (n.don) { A.press("J"); s.c = .3; } else { if (n.ne) A.press("L"); s.go = n.d; s.gx = n.x; s.gy = n.y; s.c = .17; } } if ((s.go -= dt) > 0) return { x: s.gx, y: s.gy };
      const q = A.near(99); if (!q) return yen; const l = hyp(q.x - m.x, q.y - m.y) || 1, ux = (q.x - m.x) / l, uy = (q.y - m.y) / l; if (s.nghi > 0) { if (m.nap && m.giu > .62) A.release("K"); const w = s.ben || 1; return q.d < 5 ? { x: -uy * w * .8 - ux * .5, y: ux * w * .8 - uy * .5 } : { x: -uy * w * .7, y: ux * w * .7 }; }
      if (m.nap && m.giu > .62) A.release("K"); else if (s.c <= 0 && !m.nap) { if (q.d < 5) { A.press("J"); if ((s.chuoi = (s.chuoi || 0) + 1) > 3 + R() * 5) { s.chuoi = 0; s.nghi = (.4 + R()) * (1.25 - M.gioi); s.ben = R() < .5 ? 1 : -1; } if (R() < .12 * M.gioi && m.z <= 0) { A.press("N"); s.c = .14; return yen; } } else if (m.sen >= A.giaSen + 5 && q.d < 14 && R() < .5) A.press("K"); else if (q.d < 16 && R() < .35) { A.press("K"); A.release("K"); } s.c = 1 / M.tay * (.8 + .4 * R()); }
      return q.d > 1.5 ? { x: ux, y: uy } : yen;
    }
    /** máy lái boss: để boss tự chọn đòn như trong truyện, thêm lướt né, tuyệt kỹ, nổi giận */
    mayBoss(f, dt) { const M = this.M, s = f.may, L = f.L, R = this.rnd, b = f.e; if (L.tk >= 100 && !L.xong && b.st === "nghi" && R() < dt * 1.5) this.noi(f); if (L.no >= 100 && b.st === "nghi" && this.khoang() < 13 && R() < dt * (.5 + M.gioi)) L.bam = { k: "U", t: .3 }; const n = this.nguy(f, s, dt); if (n && n.ne && b.st === "nghi") this.luot(f, n.x, n.y); return { x: 0, y: 0 }; }
  }

  /* ---- ai chọn được: con giáp và boss của những chương đã xong hết trong Hành trình (để không ai dùng trước chiêu hay phép hoá thần chưa học), sân cũng vậy. HT: hanhtrinh.js, soXong(D) đọc tiến độ */
  function kho(HT, soXong) {
    const thu = [], boss = [], san = []; for (const D of Object.values(HT.DUONG)) { if (soXong(D) < D.chuong.length) continue; if (D.ket) { if (NUT.tho) boss.push("tho"); san.push("trang"); continue; } thu.push(D.id); san.push(D.id); for (const c of D.chuong) if (NUT[c.quai]) boss.push(c.quai); } return { thu, boss, san };
  }
  { HOI.DS.thu = D_THU; Object.defineProperty(HOI.DS, "thu", { enumerable: false }); T.themQuai("thu", D_THU); const KI = nd ? require("./kich.js") : root.HKich; for (const q of ["thu", ...BOSS]) { KI.KETHOI[q] = KI.KETHOI[q] || KI.KETHOI.coc; KI.HOI[q] = KI.HOI[q] || []; } }
  const api = { Tran, THU, NUT, BOSS, SO, GIO, MAY, TENDON, kho, EN };
  if (nd) module.exports = api; else root.HDoiKhang = api;
})(typeof self !== "undefined" ? self : this);
