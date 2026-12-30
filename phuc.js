/* Endless Night: lotus boons, boss curses, per-floor difficulty and cat coats. Doesn't touch the screen, so it can be tested in node.
   A run (Luot) is one night: win a floor and pick a lotus boon, fall and the night ends. All randomness comes from a seed, so everyone's "Tonight" is the same. */
(function (root) {
  /* he: element (color and effect); so: value per rank, substituted into {n}; mo: highest floor ever reached to unlock; doi: requires both of these boons to appear */
  const PHUC = [
    { id: "lua", he: "lua", ten: "Vuốt Lửa", ta: "Cào làm boss bốc cháy, {n} sát thương mỗi giây", so: [14, 24, 36], mo: 0 },
    { id: "set", he: "set", ten: "Vuốt Sét", ta: "Cứ 5 đòn trúng, sét giáng {n} sát thương", so: [45, 75, 110], mo: 0 },
    { id: "bong", he: "bong", ten: "Mèo Bóng", ta: "Nhát cào mạnh có bóng mèo đánh theo, bằng {n}%", so: [60, 90, 130], mo: 0 },
    { id: "sen", he: "sen", ten: "Mưa Sen", ta: "Mỗi lần ném thêm {n} bông sen", so: [1, 2, 3], mo: 0 },
    { id: "chuong", he: "sen", ten: "Chưởng Nở", ta: "Chưởng sen mạnh thêm {n}%, tốn ít sen hơn", so: [35, 65, 100], mo: 0 },
    { id: "troi", he: "trang", ten: "Trăng Khuyết", ta: "Đòn trên không và bổ nhào mạnh thêm {n}%", so: [35, 60, 90], mo: 0 },
    { id: "khat", he: "mau", ten: "Vuốt Khát", ta: "Cứ {n} đòn trúng thì hồi 1 máu", so: [8, 6, 4], mo: 0 },
    { id: "mat", he: "trang", ten: "Mắt Mèo", ta: "{n}% cơ hội chí mạng, đau gấp đôi", so: [12, 22, 32], mo: 0 },
    { id: "giap", he: "sen", ten: "Vỏ Sen", ta: "Khiên chặn một đòn, mọc lại sau {n} giây", so: [28, 22, 16], mo: 3 },
    { id: "guong", he: "trang", ten: "Gương Nước", ta: "Phản đòn dễ hơn và mạnh thêm {n}%", so: [60, 120, 200], mo: 3 },
    { id: "bang", he: "bang", ten: "Sương Đêm", ta: "Né chuẩn làm boss đóng băng {n} giây, lúc đó đánh đau hơn", so: [1.4, 2, 2.8], mo: 4 },
    { id: "trieu", he: "set", ten: "Nộ Triều", ta: "Nộ đầy nhanh hơn {n}%", so: [25, 45, 70], mo: 5 },
    { id: "gio", he: "bong", ten: "Gió Đêm", ta: "Chạy nhanh hơn {n}%, lướt cào mạnh gấp rưỡi", so: [10, 18, 26], mo: 6 },
    { id: "lieu", he: "mau", ten: "Liều Mạng", ta: "Dưới 40% máu thì đánh đau thêm {n}%", so: [30, 55, 80], mo: 7 },
    { id: "duoi", he: "lua", ten: "Đuôi Dài", ta: "Cứ 10 đòn liên hoàn thì đánh đau thêm {n}%", so: [4, 6, 9], mo: 8 },
    { id: "baolua", he: "lua", he2: "set", ten: "Bão Lửa", ta: "Sét đánh vào boss đang cháy thì nổ, đau gấp đôi", so: [2], doi: ["lua", "set"] },
    { id: "bangvo", he: "bang", he2: "sen", ten: "Băng Vỡ", ta: "Chưởng trúng boss đang đóng băng gây thêm {n} sát thương", so: [160], doi: ["bang", "chuong"] },
    { id: "song", he: "bong", he2: "trang", ten: "Song Miêu", ta: "Lướt cào và trảm nguyệt cũng có bóng mèo đánh theo", so: [1], doi: ["bong", "mat"] },
    { id: "thuc", he: "trang", he2: "set", ten: "Nguyệt Thực", ta: "Mỗi đòn chí mạng cho thêm {n} nộ", so: [4], doi: ["mat", "trieu"] }];
  const NGUYEN = [
    { id: "da", ten: "Da Đá", ta: "Boss thêm 25% máu", mau: 1.25 },
    { id: "nang", ten: "Nặng Đòn", ta: "Boss đánh đau thêm 25%", dmg: 1.25 },
    { id: "nhanh", ten: "Cuồng Phong", ta: "Boss ra đòn nhanh hơn", nhip: .86, nghi: .8 },
    { id: "cuong", ten: "Cuồng Nộ", ta: "Boss nổi giận ngay từ đầu" },
    { id: "sao", ten: "Mưa Sao", ta: "Sao rơi quanh mèo suốt trận" },
    { id: "can", ten: "Hồ Cạn", ta: "Không có sen hồi máu" }];
  const DOITHU = ["cua", "rong", "coc", "ly", "roi", "rua", "buom"];
  const theo = id => PHUC.find(p => p.id === id), BAC = p => p.so.length;
  /** seeded random number generator */
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tron = (...a) => { let h = 2166136261; for (const x of a.join("|")) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return h >>> 0; };
  /** a day's seed, based on the date on the player's device */
  const ngay = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const bocMot = (L, r) => { let s = 0; for (const [, w] of L) s += w; let x = r() * s; for (const [v, w] of L) if ((x -= w) <= 0) return v; return L[L.length - 1][0]; };

  class Luot {
    /** hat: seed; mo: highest floor the player has reached (decides which boons are unlocked) */
    constructor(hat, mo = 0) { this.hat = hat >>> 0; this.mo = mo; this.tang = 1; this.phuc = {}; this.xong = 0; this.dau = rng(tron(this.hat, "dau"))() < .5 ? 0 : 1; }
    /** snapshot of the current floor to pass to Arena */
    get tran() { return { tang: this.tang, trum: this.trum, so: this.so, nguyen: this.nguyen, phuc: { ...this.phuc }, so_: (id, n) => theo(id).so[n - 1] }; }
    /** Nguyệt Ảnh is boss on floors 5, 15, 25…; floors 10, 20… are the crab or dragon with a staged finale. Normal floors draw from a bag holding every opponent, reshuffled only when empty, and nobody fights two floors in a row. */
    get quai() {
      const trum = f => f % 10 === 5 ? "anh" : (f / 10 + this.dau) % 2 ? "cua" : "rong"; if (this.trum) return trum(this.tang); const r = rng(tron(this.hat, "quai")); let tui = [], truoc = "", q = "";
      for (let f = 1; f <= this.tang; f++) { if (f % 5 === 0) { truoc = trum(f); continue; } if (!tui.length) { tui = [...DOITHU]; if (f > 5) tui.push("anh"); } const sau = f % 5 === 4 ? trum(f + 1) : "", L = tui.filter(x => x !== truoc && x !== sau); q = L.length ? L[Math.floor(r() * L.length)] : DOITHU.find(x => x !== truoc && x !== sau); const i = tui.indexOf(q); if (i >= 0) tui.splice(i, 1); truoc = q; } return q;
    }
    /** a boss every five floors: more health, staged finale, double reward */
    get trum() { return this.tang % 5 === 0; }
    get nguyen() {
      const n = this.tang < 2 ? 0 : this.tang < 5 ? 1 : this.tang < 9 ? 2 : 3, r = rng(tron(this.hat, this.tang, "nguyen")), L = NGUYEN.map(x => [x, 1]), k = []; while (k.length < n) { const x = bocMot(L, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); } return k;
    }
    /** this floor's fight stats, multiplied onto the chosen difficulty */
    get so() { const f = this.tang, x = Math.max(0, f - 8), o = { mau: (.38 + .09 * (f - 1)) * 1.09 ** x * (this.trum ? 1.3 : 1), dmg: (.80 + .10 * f) * 1.05 ** x, nhip: Math.max(.70, 1.03 - .022 * f), nghi: Math.max(.5, 1.05 - .045 * f) }; for (const c of this.nguyen) for (const k in o) if (c[k]) o[k] *= c[k]; return o; }
    /** three lotus boons to choose from after this floor */
    get moi() {
      const r = rng(tron(this.hat, this.tang, "phuc")), co = this.phuc, L = PHUC.filter(p => (co[p.id] || 0) < BAC(p) && (p.doi ? p.doi.every(d => co[d]) : p.mo <= this.mo || co[p.id])).map(p => [p, p.doi ? 5 : co[p.id] ? 1.5 : 1]), k = [];
      if (this.tang === 1) { const S = L.filter(([p]) => ["lua", "set", "bong", "sen"].includes(p.id)), x = bocMot(S, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); }      // the first pick always includes a boon that changes how you fight
      while (k.length < 3 && L.length) { const x = bocMot(L, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); } return k;
    }
    /** take a boon (or null when choosing to rest) and go to the next floor */
    sang(id) { if (id && theo(id)) this.phuc[id] = Math.min(BAC(theo(id)), (this.phuc[id] || 0) + 1); this.xong = this.tang; this.tang++; }
  }
  const HOI = .22, NGHI = .45;      // heal after every floor, plus extra when resting instead of taking a boon
  const THUONG = { de: 20, thuong: 32, kho: 48 };
  /** star shards for the whole night: deeper floors are worth more, boss floors double */
  const thuong = (muc, xong) => { let s = 0; for (let f = 1; f <= xong; f++) s += (THUONG[muc] || THUONG.thuong) * (1 + .12 * (f - 1)) * (f % 5 ? 1 : 2); return Math.round(s); };
  /** boons newly unlocked when the floor record goes from a to b */
  const moKhoa = (a, b) => PHUC.filter(p => p.mo > a && p.mo <= b);

  /* coats: mau: fur color, sang: emission, vuot: claw streak color; gia: star shards; tang: floor you must have reached in Endless Night */
  const LONG = [
    { id: "mac", ten: "Mặc Liên", ta: "Mực đen, vuốt ngọc", gia: 0, tang: 0, mau: null, vuot: [.25, 1, .82] },
    { id: "tuyet", ten: "Tuyết Liên", ta: "Trắng như sương, vuốt băng", gia: 250, tang: 0, mau: [.62, .66, .80], vuot: [.45, .80, 1] },
    { id: "hoa", ten: "Hoả Miêu", ta: "Mướp vàng, vuốt than hồng", gia: 250, tang: 0, mau: [.78, .22, .035], vuot: [1, .42, .12] },
    { id: "ngoc", ten: "Ngọc Miêu", ta: "Ngọc bích đáy hồ", gia: 450, tang: 3, mau: [.03, .26, .20], sang: .05, vuot: [.55, 1, .45] },
    { id: "kim", ten: "Kim Miêu", ta: "Vàng ròng của trùm hồ", gia: 800, tang: 5, mau: [.95, .46, .05], sang: .10, vuot: [1, .78, .25] },
    { id: "da", ten: "Dạ Quang", ta: "Mèo dệt từ trời sao", gia: 1200, tang: 10, mau: [.10, .035, .26], sang: .30, vuot: [.85, .45, 1] },
    { id: "sao", ten: "Hạt Sao", ta: "Nụ sen nở từ tám mảnh sao", gia: 0, tang: 0, hanh: 8, mau: [.80, .30, .34], sang: .14, vuot: [1, .86, .45] }];
  const long = id => LONG.find(x => x.id === id) || LONG[0];
  const api = { PHUC, NGUYEN, LONG, HOI, NGHI, Luot, theo, long, thuong, moKhoa, ngay, rng, tron };
  if (typeof module !== "undefined") module.exports = api; else root.HPhuc = api;
})(typeof self !== "undefined" ? self : this);
