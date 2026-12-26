/* Nâng cấp giữa các trận: mảnh sao kiếm được khi đánh, đổi lấy sức mạnh cho mèo. Không đụng tới màn hình nên chạy thử được bằng node. */
(function (root) {
  // moi: mức tăng của mỗi bậc, dùng để hiện trong bảng nâng cấp
  const NHANH = [
    { id: "mau", ten: "Tim Sen", ta: "Thêm máu tối đa", moi: 12, dv: "" },
    { id: "vuot", ten: "Vuốt Trăng", ta: "Cào đau hơn", moi: 6, dv: "%" },
    { id: "chuong", ten: "Chưởng Sao", ta: "Sen và chưởng mạnh hơn", moi: 10, dv: "%" },
    { id: "no", ten: "Nộ Sen", ta: "Tuyệt chiêu đầy nhanh hơn", moi: 12, dv: "%" },
    { id: "ne", ten: "Bước Nước", ta: "Né liên tiếp nhanh hơn", moi: 12, dv: "%" },
    { id: "loc", ten: "Sương Lành", ta: "Sen hồi thêm máu", moi: 6, dv: "" }];
  const GIA = [120, 260, 480], BAC = GIA.length, THUONG = { de: 90, thuong: 140, kho: 210 }, HE = { S: 1.8, A: 1.35, B: 1.1, C: .8 };
  const chuan = o => { const r = {}; for (const { id } of NHANH) { const v = Math.floor(Number(o && o[id])); r[id] = v > 0 ? Math.min(BAC, v) : 0; } return r; };
  const gia = (cap, id) => cap[id] >= BAC ? null : GIA[cap[id]];
  /** mua một bậc; trả về { cap, sao } mới, hoặc null nếu đã tối đa hay không đủ mảnh sao */
  const mua = (cap, sao, id) => { const g = gia(cap, id); return g == null || sao < g ? null : { cap: { ...cap, [id]: cap[id] + 1 }, sao: sao - g }; };
  const thuong = (muc, hang, thang = true) => thang ? Math.round((THUONG[muc] || THUONG.thuong) * (HE[hang] || 1)) : Math.round((THUONG[muc] || THUONG.thuong) * .15);
  const api = { NHANH, GIA, BAC, chuan, gia, mua, thuong };
  if (typeof module !== "undefined") module.exports = api; else root.HNang = api;
})(typeof self !== "undefined" ? self : this);
