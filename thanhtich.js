/* Thành tích: mỗi mục đạt một lần, thưởng mảnh sao. Không đụng tới màn hình nên chạy thử được bằng node.
   Đầu vào của xet(): { thang, quai, lien, tu, muc, hang, t, best, dem, miss, cap }: kết quả trận vừa thắng, hoặc { cap } khi vừa nâng cấp. */
(function (root) {
  const tuDo = r => r.thang && !r.tu, DS = [
    { id: "cua", ten: "Đáy hồ yên giấc", ta: "Thắng Giáp Uyên", sao: 60, dat: r => r.thang && (r.quai === "cua" || r.lien) },
    { id: "rong", ten: "Thắp lại đèn lồng", ta: "Thắng Đăng Long", sao: 60, dat: r => r.thang && r.quai === "rong" },
    { id: "tu", ten: "Vai chính đêm nay", ta: "Thắng một trận Tự chạy", sao: 60, dat: r => r.thang && r.tu },
    { id: "lien", ten: "Một đêm hai trận", ta: "Thắng Liên chiến", sao: 200, dat: r => r.thang && r.lien },
    { id: "kho", ten: "Gan mèo", ta: "Thắng ở độ khó Khó", sao: 150, dat: r => r.thang && r.muc === "kho" },
    { id: "hang", ten: "Hoa nở trọn", ta: "Đạt hạng S", sao: 120, dat: r => r.thang && r.hang === "S" },
    { id: "lanh", ten: "Bóng trên mặt nước", ta: "Thắng trận Tự do, không trúng đòn nào", sao: 250, dat: r => tuDo(r) && r.dem.bidanh === 0 },
    { id: "nhip", ten: "Không lệch một nhịp", ta: "Thắng trận Tự chạy, không trượt nút nào", sao: 200, dat: r => r.thang && r.tu && r.miss === 0 },
    { id: "phan", ten: "Trả lại nhé", ta: "Phản đòn 3 lần trong một trận Tự do", sao: 100, dat: r => tuDo(r) && r.dem.phandon >= 3 },
    { id: "ne", ten: "Nhẹ như sương", ta: "Né chuẩn 6 lần trong một trận Tự do", sao: 100, dat: r => tuDo(r) && r.dem.nechuan >= 6 },
    { id: "chuoi", ten: "Vuốt không nghỉ", ta: "Liên hoàn 50 đòn trong một trận Tự do", sao: 120, dat: r => tuDo(r) && r.best >= 50 },
    { id: "den", ten: "Đèn này của bạn", ta: "Đánh trả 4 đèn lửa trong một trận Tự do", sao: 80, dat: r => tuDo(r) && r.dem.phan >= 4 },
    { id: "nhanh", ten: "Nhanh hơn trăng lặn", ta: "Thắng trận Tự do dưới 90 giây", sao: 150, dat: r => tuDo(r) && !r.lien && r.t < 90 },
    { id: "mai", ten: "Mài vuốt", ta: "Nâng một kỹ năng lên tối đa", sao: 100, dat: r => Object.values(r.cap || {}).some(v => v >= 3) }];
  /** co: danh sách id đã đạt; trả về các mục vừa đạt thêm */
  const xet = (r, co = []) => DS.filter(x => !co.includes(x.id) && !!x.dat(r));
  const api = { DS, xet };
  if (typeof module !== "undefined") module.exports = api; else root.HThanhTich = api;
})(typeof self !== "undefined" ? self : this);
