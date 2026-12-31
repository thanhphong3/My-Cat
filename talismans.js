/* Charms: change how you fight rather than just adding power. Each has an upside and a downside, up to two per fight, and they only apply when you control the cat yourself.
   The effects live in free_roam.js (this.bua). Doesn't touch the screen, so it can be tested in node. */
(function (root) {
  const DS = [
    { id: "wind", name_: "Chuông Gió", price: 180, gain_: "Lướt cào dùng liên tục được và đau thêm 35%", mat: "Cào thường yếu đi 15%" },
    { id: "mirror", name_: "Gương Đồng", price: 220, gain_: "Phản đòn đau gấp đôi và dễ trúng hơn", mat: "Né chuẩn không làm chậm thời gian" },
    { id: "moonPin", name_: "Răng Trăng", price: 220, gain_: "Mỗi lần né chuẩn được hai nhát trảm nguyệt", mat: "Né ngắn hơn một chút" },
    { id: "lotusPower", name_: "Nụ Sen Sắt", price: 200, gain_: "Chưởng đau thêm 70% và mau làm boss choáng", mat: "Phải giữ K lâu hơn" },
    { id: "chainShot", name_: "Chuỗi Hạt Sen", price: 200, gain_: "Mỗi lần bấm K ném ba bông sen", mat: "Không tung được chưởng, mỗi lượt ném tốn sen" },
    { id: "dragonfly", name_: "Cánh Chuồn", price: 220, gain_: "Nhảy được ba lần, đòn trên không đau thêm 25%", mat: "Cào dưới mặt nước yếu đi 15%" },
    { id: "branch", name_: "Chỉ Đỏ", price: 240, gain_: "Cào trọn chuỗi ba nhát thì hồi máu", mat: "Bớt 20 máu tối đa, sen hồi máu không nở" },
    { id: "backdrop", name_: "Nến Đỏ", price: 260, gain_: "Đánh đau gấp rưỡi", mat: "Bị đánh cũng đau gấp rưỡi" }];
  const DARK = 2, byId = id => DS.find(x => x.id === id), whirl = r => Array.isArray(r) ? DS.filter(x => r.includes(x.id)).map(x => x.id) : [];
  /** equipped charms: must be owned, at most two, kept in equip order */
  const wear = (co, r) => (Array.isArray(r) ? r : []).filter((x, i, a) => whirl(co).includes(x) && a.indexOf(x) === i).slice(-DARK);
  /** clicking an owned charm: unequip if equipped, else equip; beyond two, drop the longest-equipped one */
  const dual2 = (co, r, id) => { const d = wear(co, r); return d.includes(id) ? d.filter(x => x !== id) : wear(co, [...d, id]); };
  const api = { DS, DARK, byId, whirl, wear, dual2 }; if (typeof module !== "undefined") module.exports = api; else root.HTalisman = api;
})(typeof self !== "undefined" ? self : this);
