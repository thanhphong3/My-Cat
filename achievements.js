/* Achievements: each earned once, rewarding star pieces. Nothing touches the screen, so it's testable with node.
   Input of xet(): { thang, quai, lien, tu, muc, hang, t, best, dem, miss, cap, lien8, hanh, ht, bua }: result of the fight just won (hanh: number of the cat's finished stages, ht: this fight is in the Journey), { cap } on an upgrade, or { dvt, tang, phuc, ngay, dem } when a night in the Endless Night ends. */
(function (root) {
  const tuDo = r => r.thang && !r.tu, DS = [
    { id: "cua", ten: "Đáy hồ yên giấc", ta: "Thắng Giáp Uyên", sao: 60, dat: r => r.thang && (r.quai === "cua" || r.lien) },
    { id: "rong", ten: "Thắp lại đèn lồng", ta: "Thắng Đăng Long", sao: 60, dat: r => r.thang && r.quai === "rong" },
    { id: "anh", ten: "Làm hoà với bóng", ta: "Thắng Nguyệt Ảnh", sao: 80, dat: r => r.thang && r.quai === "anh" },
    { id: "coc", ten: "Gọi được mưa", ta: "Thắng Cóc Tía", sao: 80, dat: r => r.thang && r.quai === "coc" },
    { id: "ly", ten: "Chưa tới lúc hoá rồng", ta: "Thắng Kim Lý", sao: 80, dat: r => r.thang && r.quai === "ly" },
    { id: "roi", ten: "Khán giả danh dự", ta: "Thắng Chú Tễu", sao: 80, dat: r => r.thang && r.quai === "roi" },
    { id: "rua", ten: "Hoàn kiếm", ta: "Thắng Kim Quy", sao: 80, dat: r => r.thang && r.quai === "rua" },
    { id: "buom", ten: "Trả đèn cho hồ", ta: "Thắng Dạ Điệp", sao: 80, dat: r => r.thang && r.quai === "buom" },
    { id: "bai", ten: "Đi guốc trong bụng", ta: "Hoá giải chiêu riêng của đối thủ 3 lần trong một trận", sao: 120, dat: r => !!r.dem && ["nghen", "rot", "im", "lat", "that"].some(k => (r.dem[k] || 0) >= 3) },
    { id: "tu", ten: "Vai chính đêm nay", ta: "Thắng một trận Tự chạy", sao: 60, dat: r => r.thang && r.tu },
    { id: "lien", an: true, ten: "Một đêm hai trận", ta: "Thắng Liên chiến", sao: 200, dat: r => r.thang && r.lien },
    { id: "kho", ten: "Gan mèo", ta: "Thắng ở độ khó Khó", sao: 150, dat: r => r.thang && r.muc === "kho" },
    { id: "hang", ten: "Hoa nở trọn", ta: "Đạt hạng S", sao: 120, dat: r => r.thang && r.hang === "S" },
    { id: "lanh", ten: "Bóng trên mặt nước", ta: "Thắng trận Tự do, không trúng đòn nào", sao: 250, dat: r => tuDo(r) && r.dem.bidanh === 0 },
    { id: "nhip", ten: "Không lệch một nhịp", ta: "Thắng trận Tự chạy, không trượt nút nào", sao: 200, dat: r => r.thang && r.tu && r.miss === 0 },
    { id: "phan", ten: "Trả lại nhé", ta: "Phản đòn 3 lần trong một trận Tự do", sao: 100, dat: r => tuDo(r) && r.dem.phandon >= 3 },
    { id: "ne", ten: "Nhẹ như sương", ta: "Né chuẩn 6 lần trong một trận Tự do", sao: 100, dat: r => tuDo(r) && r.dem.nechuan >= 6 },
    { id: "chuoi", ten: "Vuốt không nghỉ", ta: "Liên hoàn 50 đòn trong một trận Tự do", sao: 120, dat: r => tuDo(r) && r.best >= 50 },
    { id: "den", ten: "Đèn này của bạn", ta: "Đánh trả 4 đèn lửa trong một trận Tự do", sao: 80, dat: r => tuDo(r) && r.quai === "rong" && r.dem.phan >= 4 },
    { id: "luoi", ten: "Bóng bàn dưới trăng", ta: "Cào qua cào lại một lưỡi trăng 3 lượt rồi thắng", sao: 100, dat: r => !!r.dem && (r.dem.tra || 0) >= 3 },
    { id: "thu", ten: "Phá vầng trăng đỏ", ta: "Phá thế thủ của Nguyệt Ảnh 2 lần trong một trận", sao: 80, dat: r => !!r.dem && (r.dem.thu || 0) >= 2 },
    { id: "nhanh", ten: "Nhanh hơn trăng lặn", ta: "Thắng trận Tự do dưới 90 giây", sao: 150, dat: r => tuDo(r) && !r.lien && r.t < 90 },
    { id: "mai", ten: "Mài vuốt", ta: "Nâng một kỹ năng lên tối đa", sao: 100, dat: r => Object.values(r.cap || {}).some(v => v >= 3) },
    { id: "sss", ten: "Sen thần giáng thế", ta: "Đạt phong độ SSS trong trận Tự do", sao: 120, dat: r => !!r.dem && !r.tu && r.dem.pd >= 6 },
    { id: "sao3", ten: "Gieo một hạt sao", ta: "Để dành đủ ba vạch nộ rồi tung tuyệt chiêu cấp 3", sao: 120, dat: r => !!r.dem && (r.dem.tuyet3 || 0) >= 1 },
    { id: "luot", ten: "Gió lướt mặt hồ", ta: "Lướt cào 8 lần trong một trận Tự do", sao: 80, dat: r => (tuDo(r) || r.dvt) && r.dem.luot >= 8 },
    { id: "hanh1", ten: "Mảnh sao đầu tiên", ta: "Xong một chặng của Mặc Liên", sao: 60, dat: r => r.thang && r.hanh >= 1 },
    { id: "hanh8", ten: "Hạt sao nảy mầm", ta: "Xong cả tám chặng của Mặc Liên", sao: 400, dat: r => r.thang && r.hanh >= 8 },
    { id: "ty", ten: "Có một người tin", ta: "Đi hết chương Tý trong Hành trình", sao: 200, dat: r => r.thang && r.quai === "so" },
    { id: "vong", ten: "Nói dối cũng không lại", ta: "Đứng đúng vòng đỏ của Sổ Trời 3 lần trong một trận", sao: 100, dat: r => !!r.dem && r.quai === "so" && (r.dem.that || 0) >= 3 },
    ...(typeof module !== "undefined" ? require("./zodiac.js") : root.HGiap).co().flatMap(id => (typeof module !== "undefined" ? require("./zodiac.js") : root.HGiap).CHUONG[id].thanhtich),
    ...((typeof module !== "undefined" ? require("./zodiac.js") : root.HGiap).KET || { thanhtich: [] }).thanhtich,
    { id: "lien8", an: true, ten: "Cả hồ trong một đêm", ta: "Thắng Liên chiến đủ tám boss", sao: 400, dat: r => r.thang && !!r.lien8 },
    { id: "bua", ten: "Được cái này, mất cái kia", ta: "Thắng một trận khi đeo hai lá bùa", sao: 80, dat: r => r.thang && !r.tu && r.bua >= 2 },
    { id: "dem5", an: true, ten: "Thức tới nửa đêm", ta: "Tới tầng 5 trong Đêm Vô Tận", sao: 120, dat: r => r.dvt && r.tang >= 5 },
    { id: "dem10", an: true, ten: "Mèo không ngủ", ta: "Tới tầng 10 trong Đêm Vô Tận", sao: 300, dat: r => r.dvt && r.tang >= 10 },
    { id: "doi", an: true, ten: "Hai phúc hoà một", ta: "Nhận một phúc đôi trong Đêm Vô Tận", sao: 120, dat: r => r.dvt && Object.keys(r.phuc).some(k => /^(baolua|bangvo|song|thuc)$/.test(k)) },
    { id: "ngay", an: true, ten: "Hẹn nhau dưới trăng", ta: "Chơi Đêm nay tới tầng 3", sao: 80, dat: r => r.dvt && r.ngay && r.tang >= 3 }];
  /** co: list of earned ids; returns the newly earned ones */
  const xet = (r, co = []) => DS.filter(x => !co.includes(x.id) && !!x.dat(r));
  const api = { DS, xet };
  if (typeof module !== "undefined") module.exports = api; else root.HThanhTich = api;
})(typeof self !== "undefined" ? self : this);
