/* Bùa: đổi cách đánh chứ không chỉ cộng thêm sức. Lá nào cũng có cái được và cái mất, mỗi trận đeo tối đa hai lá, chỉ có tác dụng khi tự điều khiển mèo.
   Lá có hanh thì không bán, xong chương đó của Hành trình mới được: ánh sáng của canh giờ mà con giáp ấy canh.
   Phần tác dụng nằm trong tudo.js (this.bua). Không đụng tới màn hình nên chạy thử được bằng node. */
(function (root) {
  const DS = [
    { id: "gio", ten: "Chuông Gió", gia: 180, duoc: "Lướt cào dùng liên tục được và đau thêm 35%", mat: "Cào thường yếu đi 15%" },
    { id: "guong", ten: "Gương Đồng", gia: 220, duoc: "Phản đòn đau gấp đôi và dễ trúng hơn", mat: "Né chuẩn không làm chậm thời gian" },
    { id: "trang", ten: "Răng Trăng", gia: 220, duoc: "Mỗi lần né chuẩn được hai nhát trảm nguyệt", mat: "Né ngắn hơn một chút" },
    { id: "sen", ten: "Nụ Sen Sắt", gia: 200, duoc: "Chưởng đau thêm 70% và mau làm boss choáng", mat: "Phải giữ K lâu hơn" },
    { id: "lienchau", ten: "Chuỗi Hạt Sen", gia: 200, duoc: "Mỗi lần bấm K ném ba bông sen", mat: "Không tung được chưởng, mỗi lượt ném tốn sen" },
    { id: "chuon", ten: "Cánh Chuồn", gia: 220, duoc: "Nhảy được ba lần, đòn trên không đau thêm 25%", mat: "Cào dưới mặt nước yếu đi 15%" },
    { id: "chi", ten: "Chỉ Đỏ", gia: 240, duoc: "Cào trọn chuỗi ba nhát thì hồi máu", mat: "Bớt 20 máu tối đa, sen hồi máu không nở" },
    { id: "nen", ten: "Nến Đỏ", gia: 260, duoc: "Đánh đau gấp rưỡi", mat: "Bị đánh cũng đau gấp rưỡi" },
    { id: "trua", ten: "Nắng Trưa", gia: 0, hanh: 9, duoc: "Đứng yên một nhịp thì nhát cào sau gọi cột nắng rọi xuống boss", mat: "Vừa chạy vừa cào thì yếu đi 20%" }];
  const TOI = 2, theo = id => DS.find(x => x.id === id), loc = r => Array.isArray(r) ? DS.filter(x => r.includes(x.id)).map(x => x.id) : [];
  /** các lá đang đeo: phải là lá đã có, tối đa hai, giữ thứ tự đeo */
  const deo = (co, r) => (Array.isArray(r) ? r : []).filter((x, i, a) => loc(co).includes(x) && a.indexOf(x) === i).slice(-TOI);
  /** bấm vào một lá đã có: đang đeo thì tháo, chưa đeo thì đeo, quá hai lá thì tháo lá đeo lâu nhất */
  const doi = (co, r, id) => { const d = deo(co, r); return d.includes(id) ? d.filter(x => x !== id) : deo(co, [...d, id]); };
  const api = { DS, TOI, theo, loc, deo, doi }; if (typeof module !== "undefined") module.exports = api; else root.HBua = api;
})(typeof self !== "undefined" ? self : this);
