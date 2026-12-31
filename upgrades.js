/* Upgrades between fights: star pieces earned in battle are traded for cat power. Nothing touches the screen, so it's testable with node. */
(function (root) {
  // fresh: increase per level, shown in the upgrade panel
  const BRANCHES = [
    { id: "color_", name_: "Tim Sen", desc: "Thêm máu tối đa", fresh: 12, unit_: "" },
    { id: "swipe", name_: "Vuốt Trăng", desc: "Cào đau hơn", fresh: 6, unit_: "%" },
    { id: "bell", name_: "Chưởng Sao", desc: "Sen và chưởng mạnh hơn", fresh: 10, unit_: "%" },
    { id: "rage", name_: "Nộ Sen", desc: "Tuyệt chiêu đầy nhanh hơn", fresh: 12, unit_: "%" },
    { id: "dodge", name_: "Bước Nước", desc: "Né liên tiếp nhanh hơn", fresh: 12, unit_: "%" },
    { id: "whirl", name_: "Sương Lành", desc: "Sen hồi thêm máu", fresh: 6, unit_: "" }];
  const PRICES = [120, 260, 480], TIERS = PRICES.length, REWARD = { goat2: 90, regular: 140, hard: 210 }, ELEMENT = { S: 1.8, A: 1.35, B: 1.1, C: .8 };
  const precise = o => { const r = {}; for (const { id } of BRANCHES) { const v = Math.floor(Number(o && o[id])); r[id] = v > 0 ? Math.min(TIERS, v) : 0; } return r; };
  const price = (cap, id) => cap[id] >= TIERS ? null : PRICES[cap[id]];
  /** buy one level; returns the new { cap, star2 }, or null if maxed out or not enough star pieces */
  const rain = (cap, star2, id) => { const g = price(cap, id); return g == null || star2 < g ? null : { cap: { ...cap, [id]: cap[id] + 1 }, star2: star2 - g }; };
  const regular = (difficulty, row, win2 = true) => win2 ? Math.round((REWARD[difficulty] || REWARD.regular) * (ELEMENT[row] || 1)) : Math.round((REWARD[difficulty] || REWARD.regular) * .15);
  const api = { BRANCHES, PRICES, TIERS, precise, price, rain, regular };
  if (typeof module !== "undefined") module.exports = api; else root.HUpgrade = api;
})(typeof self !== "undefined" ? self : this);
