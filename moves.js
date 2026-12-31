/* The cat's move list and each opponent's attack list. Used by the move board, Practice room and Journey. Doesn't touch the screen so it runs in node. */
(function (root) {
  // phim: the buttons pressed in order; "K_" is holding K. goi: short Practice room prompt, ev: the free_roam.js event name reporting that move was just done
  const CHIEU = [
    { id: "cao", ten: "Cào liên hoàn", phim: ["J", "J", "J"], goi: "J ba lần liền tay", ta: "Ba nhát liền tay, nhát thứ ba đau nhất." },
    { id: "ne", ten: "Né chuẩn|chiêu", phim: ["L"], goi: "L khi vùng đỏ vừa đầy", ta: "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ." },
    { id: "phandon", ten: "Phản đòn|chiêu", phim: ["J"], goi: "J đúng lúc đòn giáng xuống", ta: "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng." },
    { id: "chuong", ten: "Tung chưởng", phim: ["K_"], goi: "giữ K nửa giây rồi thả", ta: "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss." },
    { id: "luot", ten: "Lướt cào", phim: ["L", "J"], goi: "L rồi J ngay khi còn đang lướt", ta: "Né rồi cào khi còn đang lướt. Áp sát rất nhanh." },
    { id: "bo", ten: "Bổ nhào", phim: ["N", "J", "J", "J", "J"], goi: "nhảy, J ba lần, rồi J lần nữa", ta: "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống." },
    { id: "tram", ten: "Trảm nguyệt", phim: ["L", "J"], goi: "né chuẩn xong thì J ngay", ta: "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo." },
    { id: "tuyet", ten: "Tuyệt chiêu", phim: ["U"], goi: "bấm nút tuyệt chiêu khi vạch nộ đầy", ta: "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều." },
  ];
  // [state name in the rules, display name, 1 if it can be countered]
  const DON = {
    cua: [["dam", "Đập càng", 1], ["quet", "Quét càng", 1], ["tia", "Tia sáng"], ["gai", "Gai trồi"], ["nhay", "Nhảy đè"], ["xoay", "Tia xoay"], ["mua", "Mưa đá sao"]],
    rong: [["lao", "Lao tới", 1], ["duoi", "Quật đuôi", 1], ["troi", "Lặn rồi trồi"], ["den", "Thả đèn lửa"], ["lua", "Phun lửa"], ["vong", "Cuộn vòng"], ["loc", "Lốc lửa"], ["mua", "Mưa đèn trời"]],
    anh: [["vo", "Chuỗi cào", 1], ["dao", "Lưỡi trăng"], ["nhao", "Nhào xuống"], ["thu", "Thế thủ", 1], ["phanthan", "Phân thân", 1], ["nguyet", "Trăng máu"]],
    coc: [["luoi", "Thè lưỡi", 1], ["nhay", "Nhảy dồn", 1], ["bong", "Bong bóng"], ["hut", "Hút gió"], ["mua", "Gọi sét"]],
    ly: [["phong", "Vọt lên", 1], ["luot", "Lướt nước", 1], ["vay", "Phóng vảy"], ["quay", "Quẫy đuôi"], ["mon", "Vượt vũ môn"]],
    roi: [["gay", "Vung gậy", 1], ["quatb", "Ném quạt"], ["xoay", "Xoay tít"], ["phao", "Dây pháo"], ["nhin", "Ngoảnh lại"], ["trong", "Trống cái"]],
    rua: [["chem", "Chém gươm", 1], ["quet", "Quét gươm", 1], ["giam", "Giậm chân", 1], ["lan", "Lăn mai", 1], ["mua", "Mưa gươm"], ["tran", "Trận gươm"]],
    buom: [["lao", "Sà xuống", 1], ["rac", "Rắc phấn"], ["gio", "Quạt gió"], ["ao", "Hoá bốn con", 1], ["xoan", "Xoáy đèn"]],
    // the three stages of the Rat chapter: in practice the player is also the rat
    manh: [["dap", "Đập tay", 1], ["vet", "Vét ngang", 1], ["denroi", "Rung đèn"], ["chup", "Chụp liền", 1]],
    quan: [["tat", "Tát", 1], ["vo", "Vồ", 1], ["kieu", "Kiệu húc", 1], ["trong", "Gõ bụng"], ["an", "Mở bụng ăn lễ"], ["phao", "Pháo cưới"]],
    so: [["trang", "Quạt trang giấy"], ["an", "Đóng dấu", 1], ["muc", "Vẩy mực"], ["gap", "Gập bìa", 1], ["doi", "Lời dối"], ["loctrang", "Lốc giấy"]],
  };
  { const G = typeof module !== "undefined" ? require("./zodiac.js") : root.HGiap; for (const q in G.QUAI) if (!G.QUAI[q].ket) DON[q] = G.QUAI[q].don; }
  const TOC = [["cham", "Chậm một nửa", .5], ["vua", "Hơi chậm", .75], ["that", "Như thật", 1]];
  /** which moves work while practising this attack */
  const lamDuoc = (id, quai, don) => id !== "ne" && id !== "tram" && id !== "phandon" ? true : don === "yen" ? false : id !== "phandon" || !don || DON[quai].some(d => d[0] === don && d[2]);
  const api = { CHIEU, DON, TOC, lamDuoc, theo: id => CHIEU.find(c => c.id === id) }; if (typeof module !== "undefined") module.exports = api; else root.HChieu = api;
})(typeof self !== "undefined" ? self : this);
