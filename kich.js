/* Chế độ tự chạy: kịch bản trận đấu kiểu điện ảnh. Trận đấu là chuỗi "hồi", mỗi hồi gồm vài "nhịp"; mỗi nhịp có một nút phải bấm.
   Tệp này chỉ giữ thời gian, nút bấm và sát thương (chạy thử được bằng node); vị trí, tư thế và góc máy nằm trong dienanh.js, của Nguyệt Ảnh và hội hồ sen nằm trong dienhoi.js.
   Mỗi nhịp đi qua các giai đoạn: mo (dẫn vào) → qte (vòng tròn khép, thế giới chậm lại) → trung hoặc truot. */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), VAO = 6.4, KIET = .2, MOC = [0, .68, .44];
  // don: [giây, trọng số, 0 nhẹ | 1 nặng | 2 rất nặng]; cham: [từ, đến, tốc độ]; T, truot: thời gian diễn; hut: lúc mèo dính đòn khi trượt; tru: máu bị trừ
  const nhip = (type, key, label, vao, lead, T, don, o = {}) => ({ type, key, label, vao, lead, T, don, truot: 1.7, hut: .3, tru: 12, x: 0, y: 0, ...o });
  const J = (...a) => nhip("tap", "J", ...a), K = (...a) => nhip("tap", "K", ...a), L = (label, vao, lead, T, o) => nhip("tap", "L", label, vao, lead, T, [], { tru: 17, thu: true, ...o });
  const mua = (t0, n, d, w = 1) => Array.from({ length: n }, (_, i) => [+(t0 + i * d).toFixed(3), w, 0]);
  const NEN = K("NỆN XUỐNG!", .8, .95, 3.0, [[.2, 2, 1], [.66, 5, 2]], { cham: [[0, .2, .5]] });
  // các nhịp dùng chung cho Nguyệt Ảnh và năm con ở hội hồ sen; phần nhìn của chúng nằm trong dienhoi.js
  const NE = (vao, label = "NÉ!") => L(label, vao, 1.0, 1.3, { cham: [[.05, .55, .4]], hut: .06 }), NHAY = vao => L("NHẢY!", vao, 1.0, 1.3, { cham: [[.12, .7, .4]], hut: .06 }), BAT = vao => L("BẬT LÊN!", vao, 1.0, 1.3, { hut: .1 }), LACH = vao => L("LÁCH!", vao, .8, .6, { hut: .12 });
  const LIEN = (label, vao = .6) => J(label, vao, .9, 2.5, [...mua(.42, 6, .13), [1.25, 4, 2]], { cham: [[1.25, 1.4, .35]], hut: .3 }), HAT = J("HẤT TUNG!", .6, .9, 1.4, [[.12, 3, 1]], { cham: [[.12, .45, .45]], hut: .25 }), TRA = vao => J("ĐÁNH TRẢ!", vao, .9, .7, [[.5, 1.5, 1]], { hut: .1 }), GAT = vao => J("GẠT!", vao, .8, .6, [[.04, 1, 1]], { hut: .12 });
  const CHUONG = (label = "CHƯỞNG!") => K(label, .4, .95, 2.4, [[.6, 5, 2]], { hut: .2 }), XOAY = J("XOÁY!", .4, .9, 2.2, [...mua(.2, 6, .11), [1.15, 5, 2]], { hut: .2 }), DAM = K("ĐẤM THẲNG!", .3, .95, 2.3, [[.16, 6, 2]], { cham: [[0, .14, .5]], hut: .2 }), GIU = vao => nhip("hold", "K", "", vao, 0, 1.4, [[.12, 3, 2]], { hut: .15, tru: 17 }), CHEM = J("CHÉM ĐÔI!", .4, .9, 1.35, [[.12, 2, 2]], { cham: [[.12, .5, .4]], hut: .15 }), LAO = K("LAO XUỐNG!", .5, .95, 3.0, [[.2, 1, 1], [.66, 6, 2]], { cham: [[0, .2, .5]] });
  // mau: phần máu boss mất nếu làm trọn hồi; pha: giai đoạn sớm nhất được dùng
  const HOI = {
    cua: [
      { id: "xong", pha: 1, mau: .16, nhip: [J("XÔNG LÊN!", 1.5, 1.0, 2.2, [...mua(.44, 5, .14), [1.36, 3, 1]], { cham: [[1.36, 1.5, .35]], hut: .42 }), J("HẤT TUNG!", .6, .9, 1.4, [[.12, 3, 1]], { cham: [[.12, .45, .45]], hut: .25 }), NEN] },
      { id: "giang", pha: 1, mau: .16, nhip: [L("NÉ!", 1.3, 1.0, 1.2, { cham: [[.05, .55, .35]], hut: .06 }), J("PHẢN ĐÒN!", .8, .9, 2.7, [...mua(1.0, 4, .07), [1.4, 5, 2]], { hut: .2 })] },
      { id: "tia", pha: 1, mau: .15, nhip: [L("NHẢY!", 2.1, 1.0, 1.15, { cham: [[.1, .75, .4]], hut: .05 }), K("NÉM SEN!", .3, .9, 2.4, [...mua(.42, 5, .12), [1.4, 5, 2]], { hut: .2 })] },
      { id: "dau", pha: 2, mau: .17, nhip: [J("GẠT!", 1.1, .9, .55, [[.04, .8, 1]], { hut: .12 }), L("LÁCH!", .12, .8, .55, { hut: .12 }), J("GẠT!", .12, .75, .55, [[.04, .8, 1]], { hut: .12 }), K("ĐẤM THẲNG!", .25, .95, 2.3, [[.16, 6, 2]], { cham: [[0, .14, .5]], hut: .2 })] },
      { id: "gai", pha: 2, mau: .16, nhip: [L("NHẢY!", 1.5, .95, 1.5, { hut: .1 }), J("CÀO!", .4, .85, 2.3, [...mua(.3, 6, .12), [1.3, 5, 2]], { hut: .25 })] },
      { id: "sao", pha: 3, mau: .19, nhip: [L("BẬT LÊN!", 1.6, 1.0, 1.5, { hut: .15 }), J("CHÉM ĐÔI!", .4, .9, 1.35, [[.12, 2, 2]], { cham: [[.12, .5, .4]], hut: .15 }), K("NỆN XUỐNG!", .3, .9, 2.9, [[.72, 6, 2]], { hut: .2 })] },
    ],
    rong: [
      { id: "lao", pha: 1, mau: .17, nhip: [L("NÉ!", 1.5, 1.0, 1.35, { cham: [[.05, .6, .4]], hut: .06 }), J("CÀO!", .55, .9, 1.9, [...mua(.15, 6, .14), [1.25, 3, 1]], { hut: .2 }), NEN] },
      { id: "den", pha: 1, mau: .16, nhip: [J("ĐÁNH TRẢ!", 1.7, .95, .7, [[.5, 1.5, 1]], { hut: .1 }), J("ĐÁNH TRẢ!", .1, .85, .7, [[.5, 1.5, 1]], { hut: .1 }), J("ĐÁNH TRẢ!", .1, .8, .7, [[.5, 1.5, 1]], { hut: .1 }), K("CHƯỞNG!", .4, .95, 2.3, [[.6, 5, 2]], { hut: .2 })] },
      { id: "lua", pha: 1, mau: .15, nhip: [L("NHẢY!", 2.1, 1.0, 1.15, { cham: [[.1, .75, .4]], hut: .05 }), K("NÉM SEN!", .3, .9, 2.4, [...mua(.42, 5, .12), [1.4, 5, 2]], { hut: .2 })] },
      { id: "troi", pha: 2, mau: .18, nhip: [J("CÀO!", 1.4, .9, .62, [[.05, 1, 1]], { hut: .1 }), L("LÁCH!", .1, .8, .62, { hut: .1 }), J("CÀO!", .1, .75, .62, [[.05, 1, 1]], { hut: .1 }), NEN] },
      { id: "siet", pha: 2, mau: .16, nhip: [nhip("hold", "K", "", 1.5, 0, 1.5, [[.12, 3, 2]], { hut: .15, tru: 17 }), J("XOÁY!", .35, .9, 2.2, [...mua(.2, 6, .11), [1.15, 5, 2]], { hut: .2 })] },
      { id: "loc", pha: 3, mau: .19, nhip: [L("BẬT LÊN!", 1.7, 1.0, 1.6, { hut: .15 }), K("LAO XUỐNG!", .4, .95, 2.9, [[.34, 1, 1], [.72, 6, 2]], { cham: [[0, .2, .5]], hut: .2 })] },
    ],
    anh: [
      { id: "a_vo", pha: 1, mau: .16, nhip: [NE(1.6), LIEN("PHẢN ĐÒN!")] },
      { id: "a_dao", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG()] },
      { id: "a_doi", pha: 2, mau: .17, nhip: [GAT(1.3), LACH(.12), GAT(.12), DAM] },
      { id: "a_bong", pha: 2, mau: .17, nhip: [NE(1.9), NHAY(.3), LIEN("CÀO!")] },
      { id: "a_nguyet", pha: 3, mau: .19, nhip: [BAT(2.0), CHEM, NEN] },
    ],
    coc: [
      { id: "c_luoi", pha: 1, mau: .16, nhip: [NE(1.6, "LÁCH!"), LIEN("CÀO!", .8)] },
      { id: "c_nhay", pha: 1, mau: .17, nhip: [NE(1.7), HAT, NEN] },
      { id: "c_bong", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), CHUONG()] },
      { id: "c_hut", pha: 2, mau: .16, nhip: [GIU(1.6), CHUONG("NÉM SEN!")] },
      { id: "c_set", pha: 3, mau: .19, nhip: [NHAY(1.9), BAT(.4), LAO] },
    ],
    ly: [
      { id: "l_luot", pha: 1, mau: .16, nhip: [NE(1.6), LIEN("PHẢN ĐÒN!")] },
      { id: "l_phong", pha: 1, mau: .17, nhip: [NE(1.8), BAT(.4), NEN] },
      { id: "l_vay", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG()] },
      { id: "l_quay", pha: 2, mau: .16, nhip: [NHAY(1.6), XOAY] },
      { id: "l_mon", pha: 3, mau: .19, nhip: [NE(2.4), BAT(.4), LAO] },
    ],
    roi: [
      { id: "t_gay", pha: 1, mau: .16, nhip: [GAT(1.5), GAT(.12), GAT(.12), DAM] },
      { id: "t_quat", pha: 1, mau: .16, nhip: [TRA(1.5), NE(.3, "LÁCH!"), LIEN("CÀO!")] },
      { id: "t_xoay", pha: 2, mau: .16, nhip: [NHAY(1.6), XOAY] },
      { id: "t_phao", pha: 2, mau: .17, nhip: [NE(1.7), BAT(.4), NEN] },
      { id: "t_trong", pha: 3, mau: .19, nhip: [NHAY(1.8), NHAY(.2), HAT, NEN] },
    ],
    rua: [
      { id: "r_chem", pha: 1, mau: .16, nhip: [NE(1.7), LIEN("CÀO!")] },
      { id: "r_guom", pha: 1, mau: .17, nhip: [TRA(1.6), TRA(.1), TRA(.1), CHUONG()] },
      { id: "r_quet", pha: 2, mau: .16, nhip: [NHAY(1.6), XOAY] },
      { id: "r_lan", pha: 2, mau: .17, nhip: [GIU(1.7), HAT, NEN] },
      { id: "r_tran", pha: 3, mau: .19, nhip: [BAT(2.0), CHEM, LAO] },
    ],
    buom: [
      { id: "b_lao", pha: 1, mau: .16, nhip: [NE(1.6), LIEN("PHẢN ĐÒN!")] },
      { id: "b_gio", pha: 1, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG()] },
      { id: "b_rac", pha: 2, mau: .16, nhip: [GIU(1.7), XOAY] },
      { id: "b_ao", pha: 2, mau: .17, nhip: [NE(2.1, "LÁCH!"), HAT, NEN] },
      { id: "b_xoan", pha: 3, mau: .19, nhip: [NHAY(1.9), BAT(.4), LAO] },
    ],
    // chương Tý (chuột): nhãn nút theo cách đánh của chuột; phần nhìn nằm trong dienchuot.js
    manh: [
      { id: "m_dap", pha: 1, mau: .16, nhip: [NE(1.6, "LẶN!"), LIEN("GẶM!")] },
      { id: "m_vet", pha: 1, mau: .17, nhip: [NHAY(1.7), HAT, NEN] },
      { id: "m_xu", pha: 2, mau: .17, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("SAI CHUỘT!")] },
      { id: "m_chup", pha: 2, mau: .16, nhip: [GAT(1.5), GAT(.12), GAT(.12), DAM] },
      { id: "m_den", pha: 3, mau: .19, nhip: [NE(2.0), BAT(.4), LAO] },
    ],
    quan: [
      { id: "q_tat", pha: 1, mau: .16, nhip: [GAT(1.5), GAT(.12), GAT(.12), DAM] },
      { id: "q_vo", pha: 1, mau: .17, nhip: [NHAY(1.7), HAT, NEN] },
      { id: "q_kieu", pha: 2, mau: .17, nhip: [NE(1.8), LIEN("GẶM!")] },
      { id: "q_an", pha: 2, mau: .16, nhip: [GIU(1.7), CHUONG("SAI CHUỘT!")] },
      { id: "q_phao", pha: 3, mau: .19, nhip: [NE(1.8, "LẶN!"), BAT(.4), LAO] },
    ],
    so: [
      { id: "s_trang", pha: 1, mau: .16, nhip: [TRA(1.5), TRA(.1), TRA(.1), CHUONG("SAI CHUỘT!")] },
      { id: "s_an", pha: 1, mau: .17, nhip: [NHAY(1.8), LIEN("GẶM!")] },
      { id: "s_muc", pha: 2, mau: .17, nhip: [NE(1.6), NHAY(.3), HAT, NEN] },
      { id: "s_gap", pha: 2, mau: .16, nhip: [GAT(1.5), GAT(.12), GAT(.12), DAM] },
      { id: "s_doi", pha: 3, mau: .19, nhip: [L("CHẠY VÀO VÒNG!", 2.2, 1.1, 1.5, { hut: .12 }), BAT(.4), LAO] },
    ],
  };
  const PHA = [null, null, { id: "pha2", nhip: [{ vao: 4.4 }] }, { id: "pha3", nhip: [{ vao: 3.6 }, nhip("hold", "K", "THỨC TỈNH", .9, 0, 2.6, [], { tru: 0, tiep: true, truot: 1.4 })] }];
  /* hồi kết: mỗi đối thủ một kiểu dứt điểm và một chuỗi nút riêng; trượt thì làm lại đúng nhịp đó. Phần nhìn của Giáp Uyên ở dienanh.js, bảy con còn lại ở dienket.js.
     Nhịp cuối kéo dài hơn tám giây: đòn quyết định, chuyện xảy ra với boss, rồi cảnh khép lại. */
  const CK = (key, label, vao, lead, T, don = [], o = {}) => nhip("tap", key, label, vao, lead, T, don, { lai: true, tru: 8, truot: 1.4, ...o }), TICH = (vao, T, don = []) => nhip("hold", "K", "", vao, 0, T, don, { lai: true, tru: 8, truot: 1.5 }), DON = (key, day, vao, T, don) => nhip("mash", key, "", vao, 0, T, don, { lai: true, tru: 10, truot: 1.5, day }), CHAM = { cham: [[0, .14, .5]] };
  const KET = {
    // đấu chưởng tay đôi
    cua: [TICH(2.8, .7), { ...DON("L", "ĐẨY LÙI!", .9, 1.0, [[.1, 1, 2]]), tia: true }, CK("J", "KẾT LIỄU!", .7, 1.1, 5.4, [[.3, 1, 2], [2.0, 1, 2]])],
    // cưỡi rồng: nhảy lên lưng, bám cho chắc, cào dọc sống lưng, nện đầu xuống hồ
    rong: [CK("L", "NHẢY LÊN LƯNG!", 2.6, 1.0, 1.3), DON("J", "BÁM CHẮC!", .9, .8, [[.1, 1, 1]]), CK("J", "CÀO DỌC LƯNG!", .7, .9, 2.3, [...mua(.25, 7, .2, .4), [1.9, 2, 2]]), CK("K", "NỆN XUỐNG!", .9, 1.0, 8.4, [[.3, 2, 2], [1.25, 3, 2], [3.3, 1, 2]], CHAM)],
    // đấu tay đôi: gạt, lách, gạt, rồi đúng một nhát trong im lặng
    anh: [CK("J", "GẠT!", 2.0, .85, .75, [[.04, 1, 1]]), CK("L", "LÁCH!", .25, .75, .75), CK("J", "GẠT!", .25, .75, .95, [[.04, 1, 2]]), CK("J", "NHẤT TRẢM!", 2.0, 1.5, 8.4, [[.16, 3, 2], [2.7, 1, 2]])],
    // ném sen vào miệng cho phồng lên, đấm bụng, đá bay như quả bóng xì hơi
    coc: [TICH(2.4, .5), CK("K", "NÉM VÀO MIỆNG!", .5, .9, 1.7, [[.55, 1, 1], [1.1, 1, 1]]), DON("J", "PHỒNG NỮA!", .7, .8, [[.1, 2, 2]]), CK("J", "ĐÁ BAY!", .8, 1.0, 8.4, [[.12, 3, 2], [3.3, 1, 2]], CHAM)],
    // rượt trên mặt nước, đá hất lên trời, bật qua hai cột cổng, sút qua Vũ Môn
    ly: [CK("L", "NHẢY!", 2.4, 1.0, 1.1, [], { cham: [[.1, .5, .5]] }), CK("J", "ĐÁ HẤT!", .5, .9, 1.3, [[.1, 2, 2]]), CK("L", "BẬT CỘT!", .5, .9, 1.3), CK("J", "SÚT!", .5, 1.0, 8.4, [[.16, 3, 2], [.75, 2, 2], [2.9, 1, 2]], CHAM)],
    // đấu trống: năm tiếng theo đúng một nhịp, rồi một tiếng thật to
    roi: [CK("J", "TÙNG!", 2.2, .85, .42, [[.03, 1, 1]]), ...[["L", "CẮC!"], ["J", "TÙNG!"], ["L", "CẮC!"], ["J", "TÙNG!"]].map(([k, c]) => CK(k, c, .12, .64, .42, [[.03, 1, 1]])), CK("K", "HỒI TRỐNG CUỐI!", .4, 1.0, 8.4, [[.3, 3, 2], [3.5, 1, 2]], { cham: [[0, .26, .5]] })],
    // cướp gươm: nhảy lên lưỡi gươm đang bay, bắt lấy, dồn sáng, chém đôi mặt hồ
    rua: [CK("L", "NHẢY LÊN GƯƠM!", 2.4, 1.0, 1.5, [], { cham: [[.05, .4, .5]] }), CK("J", "BẮT GƯƠM!", .3, .9, 1.2, [[.1, 1, 1]]), TICH(.8, .6), CK("J", "CHÉM ĐÔI MẶT HỒ!", .7, 1.0, 8.6, [[.34, 4, 2], [3.6, 1, 2]], { cham: [[0, .3, .5]] })],
    // đạp đèn lồng mà lên, cuốn thành lốc, rồi khoan từ mặt trăng xuống
    buom: [CK("L", "BẬT LÊN!", 2.3, 1.0, .9), CK("J", "ĐẠP ĐÈN!", .2, .8, .9, [[.45, 1, 1]]), CK("J", "ĐẠP ĐÈN!", .15, .75, .9, [[.45, 1, 1]]), DON("L", "CUỐN LÊN!", .7, .8, [[.1, 2, 2]]), CK("K", "XUYÊN TÂM!", .8, 1.0, 8.4, [[.3, 3, 2], [2.6, 1, 2]], CHAM)],
    // chương Tý: giật mảnh sổ khỏi tay gỗ
    manh: [DON("J", "GIẬT MẢNH!", 2.4, 1.0, [[.1, 1, 2]]), CK("L", "LẶN!", .6, .9, 1.0), CK("J", "GẶM CỔ TAY!", .5, .9, 1.9, [...mua(.2, 6, .18, .4), [1.5, 2, 2]]), CK("K", "CẢ ĐÀN LÊN!", .8, 1.0, 8.4, [[.3, 3, 2], [3.2, 1, 2]], CHAM)],
    // nhồi cả đàn vào cái bụng rỗng cho tới khi nó nứt ra
    quan: [TICH(2.6, .6), CK("K", "CHUI VÀO BỤNG!", .5, .9, 1.7, [[.55, 1, 1], [1.1, 1, 1]]), CK("L", "LẶN RA!", .6, .9, 1.2), CK("K", "PHÁ BỤNG!", .8, 1.0, 8.4, [[.12, 3, 2], [3.2, 1, 2]], CHAM)],
    // chạy vào vòng đỏ, trèo lên bìa, gặm gáy sách rồi đóng sổ lại
    so: [CK("L", "CHẠY VÀO VÒNG!", 2.4, 1.1, 1.4), CK("L", "NHẢY LÊN BÌA!", .4, .9, 1.1), CK("J", "GẶM GÁY SÁCH!", .4, .9, 2.0, [...mua(.2, 7, .17, .4), [1.6, 2, 2]]), TICH(.8, .6), CK("J", "ĐÓNG SỔ!", .7, 1.0, 8.6, [[.34, 4, 2], [3.4, 1, 2]], { cham: [[0, .3, .5]] })],
  };
  const KETHOI = Object.fromEntries(Object.entries(KET).map(([q, n]) => [q, { id: "ket", nhip: n }])), ketCua = quai => KETHOI[quai], NANG = n => n.don.reduce((x, d) => x + d[1], 0);
  const DIEM = { perfect: [1000, 1.12], great: [700, 1], good: [400, .86] }, CHU = { perfect: "HOÀN HẢO!", great: "TUYỆT!", good: "ĐƯỢC!" };

  /** Tên biến Q, key, mode, lead, age, wait, u, pos, push, held, taps0 trùng với Sim để dùng chung phần vẽ nút. */
  class Kich {
    constructor(A) { this.A = A; this.L = A.QL; this.count = { perfect: 0, great: 0, good: 0, miss: 0 }; this.streak = 0; this.n = 0; this.hoi = null; this.j = 0; this.gd = "nghi"; this.t = 0; this.T = 0; this.nhanh = 1; this.dung = 0; this.da = []; this.truoc = ""; this.ma = 0; this.thuc = false; this.tong = 0; this.clear(); }
    clear() { this.age = 0; this.wait = 0; this.held = false; this.push = false; this.u = 0; this.pos = .5; this.taps0 = 0; this.lead = 1; this.k = null; }
    get nh() { return this.hoi && this.hoi.nhip[this.j]; } get mode() { return this.gd === "qte" ? "qte" : "dien"; } get Q() { return this.gd === "qte" ? this.nh : null; } get key() { return this.gd === "qte" ? this.k : null; }
    /** đang ở nhịp cuối của hồi kết */
    get cuoi() { return !!this.hoi && this.hoi.id === "ket" && this.j === this.hoi.nhip.length - 1; }
    get toBeat() { return this.wait > 0 ? -this.wait : this.lead - this.age; }
    /** vòng tròn đã khép bao nhiêu phần */
    get a() { return this.gd !== "qte" ? 1 : this.nh.type === "tap" ? clamp(this.age / this.lead) : this.nh.type === "hold" ? this.u : clamp(this.pos); }
    sang(gd, T) { this.gd = gd; this.t = 0; this.T = T; this.ma++; }

    /* ---- chọn hồi tiếp theo */
    chon() {
      const b = this.A.b, f = b.hp / b.max; if (b.pha < 3 && f < MOC[b.pha]) { b.pha++; this.A.emit("pha", b.pha); return PHA[b.pha]; } if (f <= KIET + .001) return ketCua(this.A.quai);
      const D = HOI[this.A.quai].filter(h => h.pha <= b.pha); let C = D.filter(h => !this.da.includes(h.id)); if (!C.length) { this.da = []; C = D.filter(h => h.id !== this.truoc); } const p = Math.max(...C.map(h => h.pha)); C = C.filter(h => h.pha === p); return C[Math.floor(this.A.rnd() * C.length)];
    }
    vao(h, j = 0) { this.hoi = h; this.j = j; this.truoc = h.id; if (h.pha) this.da.push(h.id); this.clear(); this.nhanh = 1; this.dung = 0; this.A.emit("hoi", h.id); this.sang("mo", h.nhip[j].vao); }
    tiep() { if (this.muonNo) { this.muonNo = false; if (this.A.capNo && this.A.b.hp > this.A.b.max * KIET + 1) { this.gd = "nghi"; this.xep(); this.A.tuyetChieu(); return; } } this.vao(this.chon()); }
    /** đặt mèo và boss về hai bên sân trước khi tung tuyệt chiêu */
    xep() { const { m, b, seg, quai } = this.A; Object.assign(m, { x: -6, y: -1, z: 0, a: Math.PI / 2 }); Object.assign(b, { x: 4, y: 0, z: quai === "rong" ? 2.8 : quai === "buom" ? 2.2 : 0, a: -Math.PI / 2, ha: -Math.PI / 2, ngua: 0, vat: 0, xoay: 0 }); seg.forEach((s, i) => Object.assign(s, { x: 5.4 + i, y: .6 * Math.sin(i * .7), z: 2.8 })); }
    /** nhảy tới một hồi cho trước (dùng khi thử nghiệm) */
    dat(id, j = 0) { const h = [...HOI[this.A.quai], PHA[2], PHA[3], ketCua(this.A.quai)].find(x => x.id === id); this.vao(h, j); }
    /** U: tung tuyệt chiêu ngay nếu chưa ra đòn, không thì chờ hết hồi này */
    no() { if (!this.A.capNo || !this.hoi || !this.hoi.pha) return; this.muonNo = true; if (this.gd === "mo" || this.gd === "qte") this.tiep(); }

    press(k) {
      if (this.gd !== "qte") return; const q = this.nh, good = k === "*" || k === this.k;
      if (q.type === "mash") { if (!good) return; this.taps0++; if (this.push) this.pos = Math.min(1, this.pos + this.L.tap * (1 + .08 * Math.max(0, this.age - 6))); this.A.emit("tap", this.pos); return; }
      if (!good) { if (this.age > .4) this.miss("SAI NÚT!"); return; } if (q.type === "hold") { this.held = true; return; }
      const e = this.toBeat, a = Math.abs(e); if (a <= this.L.perfect) this.hit("perfect"); else if (a <= this.L.great) this.hit("great"); else if (e < 0 || e <= this.L.early) this.hit("good"); else if (this.age > .22) this.miss("SỚM QUÁ!");
    }
    release(k) { if (this.held && (k === "*" || k === "K")) this.held = false; }
    hit(g, text) {
      const A = this.A, q = this.nh; this.held = false; this.grade = g; this.count[g]++; this.streak++; A.score += Math.round(DIEM[g][0] * (1 + .1 * Math.min(10, this.streak - 1))); A.themNo({ perfect: 13, great: 10, good: 7 }[g]); if (g === "perfect" && q.thu) A.dem.nechuan++;
      this.tg = q.don ? q.don.reduce((s, d) => s + d[1], 0) : 0; this.sang("trung", q.T); A.emit("tuhit", { q, key: this.k, grade: g, text: text || CHU[g] }); if (this.hoi.id === "pha3") { this.thuc = true; A.emit("thuctinh"); }
    }
    miss(why) { const q = this.nh; this.held = false; this.count.miss++; this.streak = 0; this.sang("truot", q.truot); this.A.emit("tumiss", { q, why }); }
    /** một cú đánh trúng boss */
    danh([, w, nang]) {
      const A = this.A, b = A.b, h = this.hoi, q = this.nh, san = b.max * (b.pha < 3 ? MOC[b.pha] - .03 : KIET);      // không cho máu tụt quá một giai đoạn
      if (h.id === "ket") { const S = h.nhip.reduce((x, n) => x + NANG(n), 0), da = h.nhip.slice(0, this.j).reduce((x, n) => x + NANG(n), 0) + q.don.reduce((x, d) => x + (d[0] <= this.t ? d[1] : 0), 0); b.hp = this.cuoi && this.t >= q.don[q.don.length - 1][0] ? 0 : b.max * KIET * Math.max(.08, 1 - da / S); }
      else { const S = h.nhip.reduce((s, n) => s + n.don.reduce((x, d) => x + d[1], 0), 0), dm = Math.round(A.mauGoc * h.mau * w / S * DIEM[this.grade][1] * (1 + (q.key === "K" ? .1 * A.nc.chuong : .06 * A.nc.vuot)) * (this.thuc ? 1.06 : 1)); b.hp = Math.max(san, b.hp - dm); this.tong += dm; A.score += dm * 4; }
      A.chuoi++; A.chuoiT = 9; A.best = Math.max(A.best, A.chuoi); A.dem.don++; this.dung = [0, .07, .12][nang]; A.emit("don", { nang, n: A.chuoi, tong: this.tong });
    }
    dau() {
      const A = this.A, m = A.m, q = this.nh; if (!q.tru) return; const v = Math.round(q.tru * A.L.dmg); m.hp = Math.max(A.tdo ? 1 : 0, m.hp - v); if (!A.tdo) A.dem.bidanh++; A.chuoi = 0; this.tong = 0; this.dung = .08; A.themNo(4); A.emit("dau", { dmg: v, src: this.hoi.id }); if (m.hp <= 0) { A.mode = "over"; A.mt = 0; A.emit("over"); }
    }

    step(dt) {
      if (this.gd === "nghi") { this.tiep(); return; } const q = this.nh, S = Math.min(1.15, this.L.slow);
      if (this.dung > 0) { this.dung -= dt; this.nhanh = .05; } else { let k = 1; if (this.gd === "qte") k = q.type === "tap" ? .3 : 1; else if (this.gd === "trung" && q.cham) for (const [a, b, c] of q.cham) if (this.t >= a && this.t < b) k = c; this.nhanh = this.nhanh < .06 ? k : this.nhanh + (k - this.nhanh) * Math.min(1, dt * 16); }
      const d = dt * this.nhanh, t0 = this.t;
      if (this.gd === "mo") { this.t += d; if (this.t >= this.T) { if (!q.type) this.het(); else { this.clear(); this.lead = q.lead / S; this.k = this.L.shuffle && q.type === "tap" ? "JKL"[Math.floor(this.A.rnd() * 3)] : q.key; if (q.type === "mash") this.pos = .42; this.sang("qte", this.lead); this.n++; this.A.emit("prompt", { q, i: this.n }); } } return; }
      if (this.gd === "qte") {
        this.t += dt; this.age += dt;
        if (q.type === "tap") { if (this.age > this.lead && (this.wait += dt) > this.L.grace) this.miss("CHẬM MẤT RỒI!"); }
        else if (q.type === "hold") { this.u = clamp(this.u + dt * (this.held ? 1 / 1.7 : -1 / 1.4)); if (this.u >= 1) this.hit("perfect", "ĐẦY SEN LỰC!"); else if (this.age > this.L.holdTime) this.miss("CHẬM MẤT RỒI!"); }
        else if (!this.push) { this.pos -= .55 * dt; if (this.age > .5) { this.push = true; this.pos = .24 + Math.min(.16, this.taps0 * .012); this.A.emit("danger"); } }
        else { this.pos -= this.L.drain * dt; if (this.pos >= .98) this.hit("perfect", "BỨT PHÁ!"); else if (this.pos <= .03) this.miss("BỊ ĐẨY LÙI!"); } return;
      }
      this.t += d; if (this.gd === "trung") { for (const x of q.don || []) if (t0 < x[0] && this.t >= x[0]) this.danh(x); } else if (t0 < q.hut && this.t >= q.hut) { this.dau(); if (this.A.mode !== "danh") return; }
      if (this.t >= this.T) this.het();
    }
    /** hết một nhịp: sang nhịp sau, làm lại, hoặc sang hồi khác */
    het() {
      const q = this.nh, hong = this.gd === "truot"; if (hong && q.lai) { this.clear(); this.sang("mo", Math.min(.5, q.vao)); return; }
      if ((!hong || q.tiep) && this.j + 1 < this.hoi.nhip.length) { this.j++; this.clear(); this.sang("mo", this.nh.vao); return; }
      if (this.hoi.id === "ket") { this.A.b.hp = 0; this.A.mode = "win"; this.A.emit("win"); return; } this.tong = 0; this.A.chuoi = 0; this.tiep();
    }
    /** mèo đứng dậy sau khi thua */
    dong() { this.clear(); this.gd = "nghi"; this.nhanh = 1; this.dung = 0; this.muonNo = false; this.tong = 0; if (this.hoi && this.hoi.id === "ket") this.da = []; }
    get rank() { const c = this.count, n = c.perfect + c.great + c.good; const x = c.miss / this.A.he; if (this.A.dem.hoisinh) return "C"; return x === 0 && c.perfect >= .6 * n ? "S" : x <= 2 ? "A" : x <= 5 ? "B" : "C"; }
  }
  const api = { Kich, HOI, PHA, KETHOI, ketCua, VAO }; if (typeof module !== "undefined") module.exports = api; else root.HKich = api;
})(typeof self !== "undefined" ? self : this);
