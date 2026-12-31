/* Endless Night: lotus boons, boss curses, per-floor difficulty and cat coats. Doesn't touch the screen, so it can be tested in node.
   A run (Run) is one night: win a floor and pick a lotus boon, fall and the night ends. All randomness comes from a seed, so everyone's "Tonight" is the same. */
(function (root) {
  /* he: element (color and effect); so: value per rank, substituted into {n}; mo: highest floor ever reached to unlock; dual2: requires both of these boons to appear */
  const PHUC = [
    { id: "fire2", element_: "fire2", name_: "Vuốt Lửa", desc: "Cào làm boss bốc cháy, {n} sát thương mỗi giây", ledger: [14, 24, 36], intro2: 0 },
    { id: "set", element_: "set", name_: "Vuốt Sét", desc: "Cứ 5 đòn trúng, sét giáng {n} sát thương", ledger: [45, 75, 110], intro2: 0 },
    { id: "shadow_", element_: "shadow_", name_: "Mèo Bóng", desc: "Nhát cào mạnh có bóng mèo đánh theo, bằng {n}%", ledger: [60, 90, 130], intro2: 0 },
    { id: "lotusPower", element_: "lotusPower", name_: "Mưa Sen", desc: "Mỗi lần ném thêm {n} bông sen", ledger: [1, 2, 3], intro2: 0 },
    { id: "bell", element_: "lotusPower", name_: "Chưởng Nở", desc: "Chưởng sen mạnh thêm {n}%, tốn ít sen hơn", ledger: [35, 65, 100], intro2: 0 },
    { id: "bind_", element_: "moonPin", name_: "Trăng Khuyết", desc: "Đòn trên không và bổ nhào mạnh thêm {n}%", ledger: [35, 60, 90], intro2: 0 },
    { id: "thirst", element_: "color_", name_: "Vuốt Khát", desc: "Cứ {n} đòn trúng thì hồi 1 máu", ledger: [8, 6, 4], intro2: 0 },
    { id: "mat", element_: "moonPin", name_: "Mắt Mèo", desc: "{n}% cơ hội chí mạng, đau gấp đôi", ledger: [12, 22, 32], intro2: 0 },
    { id: "armor", element_: "lotusPower", name_: "Vỏ Sen", desc: "Khiên chặn một đòn, mọc lại sau {n} giây", ledger: [28, 22, 16], intro2: 3 },
    { id: "mirror", element_: "moonPin", name_: "Gương Nước", desc: "Phản đòn dễ hơn và mạnh thêm {n}%", ledger: [60, 120, 200], intro2: 3 },
    { id: "ice", element_: "ice", name_: "Sương Đêm", desc: "Né chuẩn làm boss đóng băng {n} giây, lúc đó đánh đau hơn", ledger: [1.4, 2, 2.8], intro2: 4 },
    { id: "surge", element_: "set", name_: "Nộ Triều", desc: "Nộ đầy nhanh hơn {n}%", ledger: [25, 45, 70], intro2: 5 },
    { id: "wind", element_: "shadow_", name_: "Gió Đêm", desc: "Chạy nhanh hơn {n}%, lướt cào mạnh gấp rưỡi", ledger: [10, 18, 26], intro2: 6 },
    { id: "reckless", element_: "color_", name_: "Liều Mạng", desc: "Dưới 40% máu thì đánh đau thêm {n}%", ledger: [30, 55, 80], intro2: 7 },
    { id: "tail2", element_: "fire2", name_: "Đuôi Dài", desc: "Cứ 10 đòn liên hoàn thì đánh đau thêm {n}%", ledger: [4, 6, 9], intro2: 8 },
    { id: "firestorm", element_: "fire2", element_2: "set", name_: "Bão Lửa", desc: "Sét đánh vào boss đang cháy thì nổ, đau gấp đôi", ledger: [2], dual2: ["fire2", "set"] },
    { id: "iceBreak", element_: "ice", element_2: "lotusPower", name_: "Băng Vỡ", desc: "Chưởng trúng boss đang đóng băng gây thêm {n} sát thương", ledger: [160], dual2: ["ice", "bell"] },
    { id: "wavePh", element_: "shadow_", element_2: "moonPin", name_: "Song Miêu", desc: "Lướt cào và trảm nguyệt cũng có bóng mèo đánh theo", ledger: [1], dual2: ["shadow_", "mat"] },
    { id: "awakened", element_: "moonPin", element_2: "set", name_: "Nguyệt Thực", desc: "Mỗi đòn chí mạng cho thêm {n} nộ", ledger: [4], dual2: ["mat", "surge"] }];
  const VOWS = [
    { id: "skin", name_: "Da Đá", desc: "Boss thêm 25% máu", color_: 1.25 },
    { id: "upgrade_", name_: "Nặng Đòn", desc: "Boss đánh đau thêm 25%", dmg: 1.25 },
    { id: "fast", name_: "Cuồng Phong", desc: "Boss ra đòn nhanh hơn", beat2: .86, resting: .8 },
    { id: "fury", name_: "Cuồng Nộ", desc: "Boss nổi giận ngay từ đầu" },
    { id: "star2", name_: "Mưa Sao", desc: "Sao rơi quanh mèo suốt trận" },
    { id: "drought", name_: "Hồ Cạn", desc: "Không có sen hồi máu" }];
  const OPPONENTS = ["crab", "lanternDragon", "toad", "ly", "puppet", "turtle", "moth"];
  const byId = id => PHUC.find(p => p.id === id), TIERS = p => p.ledger.length;
  /** seeded random number generator */
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mixHash = (...a) => { let h = 2166136261; for (const x of a.join("|")) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return h >>> 0; };
  /** a day's seed, based on the date on the player's device */
  const snapNow2 = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const pickOne = (L, r) => { let s = 0; for (const [, w] of L) s += w; let x = r() * s; for (const [v, w] of L) if ((x -= w) <= 0) return v; return L[L.length - 1][0]; };

  class Run {
    /** hat: seed; mo: highest floor the player has reached (decides which boons are unlocked) */
    constructor(particles, intro2 = 0) { this.particles = particles >>> 0; this.intro2 = intro2; this.tier2 = 1; this.blessing = {}; this.rush = 0; this.rooster2 = rng(mixHash(this.particles, "rooster2"))() < .5 ? 0 : 1; }
    /** snapshot of the current floor to pass to Arena */
    get fight2() { return { tier2: this.tier2, bossFight: this.bossFight, ledger: this.ledger, vow: this.vow, blessing: { ...this.blessing }, ledger_: (id, n) => byId(id).ledger[n - 1] }; }
    /** Nguyệt Ảnh is boss on floors 5, 15, 25…; floors 10, 20… are the crab or dragon with a staged finale. Normal floors draw from a bag holding every opponent, reshuffled only when empty, and nobody fights two floors in a row. */
    get foe() {
      const bossFight = f => f % 10 === 5 ? "moonshade" : (f / 10 + this.rooster2) % 2 ? "crab" : "lanternDragon"; if (this.bossFight) return bossFight(this.tier2); const r = rng(mixHash(this.particles, "foe")); let bag = [], previous = "", q = "";
      for (let f = 1; f <= this.tier2; f++) { if (f % 5 === 0) { previous = bossFight(f); continue; } if (!bag.length) { bag = [...OPPONENTS]; if (f > 5) bag.push("moonshade"); } const depth_ = f % 5 === 4 ? bossFight(f + 1) : "", L = bag.filter(x => x !== previous && x !== depth_); q = L.length ? L[Math.floor(r() * L.length)] : OPPONENTS.find(x => x !== previous && x !== depth_); const i = bag.indexOf(q); if (i >= 0) bag.splice(i, 1); previous = q; } return q;
    }
    /** a boss every five floors: more health, staged finale, double reward */
    get bossFight() { return this.tier2 % 5 === 0; }
    get vow() {
      const n = this.tier2 < 2 ? 0 : this.tier2 < 5 ? 1 : this.tier2 < 9 ? 2 : 3, r = rng(mixHash(this.particles, this.tier2, "vow")), L = VOWS.map(x => [x, 1]), k = []; while (k.length < n) { const x = pickOne(L, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); } return k;
    }
    /** this floor's fight stats, multiplied onto the chosen difficulty */
    get ledger() { const f = this.tier2, x = Math.max(0, f - 8), o = { color_: (.38 + .09 * (f - 1)) * 1.09 ** x * (this.bossFight ? 1.3 : 1), dmg: (.80 + .10 * f) * 1.05 ** x, beat2: Math.max(.70, 1.03 - .022 * f), resting: Math.max(.5, 1.05 - .045 * f) }; for (const c of this.vow) for (const k in o) if (c[k]) o[k] *= c[k]; return o; }
    /** three lotus boons to choose from after this floor */
    get fresh() {
      const r = rng(mixHash(this.particles, this.tier2, "blessing")), co = this.blessing, L = PHUC.filter(p => (co[p.id] || 0) < TIERS(p) && (p.dual2 ? p.dual2.every(d => co[d]) : p.intro2 <= this.intro2 || co[p.id])).map(p => [p, p.dual2 ? 5 : co[p.id] ? 1.5 : 1]), k = [];
      if (this.tier2 === 1) { const S = L.filter(([p]) => ["fire2", "set", "shadow_", "lotusPower"].includes(p.id)), x = pickOne(S, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); }      // the first pick always includes a boon that changes how you fight
      while (k.length < 3 && L.length) { const x = pickOne(L, r); k.push(x); L.splice(L.findIndex(q => q[0] === x), 1); } return k;
    }
    /** take a boon (or null when choosing to rest) and go to the next floor */
    setPhase(id) { if (id && byId(id)) this.blessing[id] = Math.min(TIERS(byId(id)), (this.blessing[id] || 0) + 1); this.rush = this.tier2; this.tier2++; }
  }
  const ACTS = .22, REST_HEAL = .45;      // heal after every floor, plus extra when resting instead of taking a boon
  const REWARD = { goat2: 20, regular: 32, hard: 48 };
  /** star shards for the whole night: deeper floors are worth more, boss floors double */
  const regular = (difficulty, rush) => { let s = 0; for (let f = 1; f <= rush; f++) s += (REWARD[difficulty] || REWARD.regular) * (1 + .12 * (f - 1)) * (f % 5 ? 1 : 2); return Math.round(s); };
  /** boons newly unlocked when the floor record goes from a to b */
  const unlocks = (a, b) => PHUC.filter(p => p.intro2 > a && p.intro2 <= b);

  /* coats: color_: fur color, setPhase: emission, swipe: claw streak color; price: star shards; tier2: floor you must have reached in Endless Night */
  const FUR = [
    { id: "wear2", name_: "Mặc Liên", desc: "Mực đen, vuốt ngọc", price: 0, tier2: 0, color_: null, swipe: [.25, 1, .82] },
    { id: "snow", name_: "Tuyết Liên", desc: "Trắng như sương, vuốt băng", price: 250, tier2: 0, color_: [.62, .66, .80], swipe: [.45, .80, 1] },
    { id: "hoa", name_: "Hoả Miêu", desc: "Mướp vàng, vuốt than hồng", price: 250, tier2: 0, color_: [.78, .22, .035], swipe: [1, .42, .12] },
    { id: "gem", name_: "Ngọc Miêu", desc: "Ngọc bích đáy hồ", price: 450, tier2: 3, color_: [.03, .26, .20], setPhase: .05, swipe: [.55, 1, .45] },
    { id: "gold", name_: "Kim Miêu", desc: "Vàng ròng của trùm hồ", price: 800, tier2: 5, color_: [.95, .46, .05], setPhase: .10, swipe: [1, .78, .25] },
    { id: "skin", name_: "Dạ Quang", desc: "Mèo dệt từ trời sao", price: 1200, tier2: 10, color_: [.10, .035, .26], setPhase: .30, swipe: [.85, .45, 1] },
    { id: "star2", name_: "Hạt Sao", desc: "Nụ sen nở từ tám mảnh sao", price: 0, tier2: 0, journey: 8, color_: [.80, .30, .34], setPhase: .14, swipe: [1, .86, .45] }];
  const long = id => FUR.find(x => x.id === id) || FUR[0];
  const api = { PHUC, VOWS, FUR, ACTS, REST_HEAL, Run, byId, long, regular, unlocks, snapNow2, rng, mixHash };
  if (typeof module !== "undefined") module.exports = api; else root.HBlessings = api;
})(typeof self !== "undefined" ? self : this);
