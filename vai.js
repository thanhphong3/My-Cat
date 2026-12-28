/* Các vai người chơi được nhập. Mỗi con giáp có cách di chuyển và đòn đánh riêng; luật chung (né chuẩn, phản đòn, nộ, phong độ) thì con nào cũng như nhau.
   cao: [ba nhát liên hoàn, nhát sau khi né chuẩn, nhát ngay sau khi vừa né]. d: nhát dài bao lâu, h: lúc chạm, dmg: sát thương, the: làm đầy thanh choáng.
   v: tốc độ chạy. nhay: lực nhảy lần đầu và lần hai. ne: tốc độ, độ dài, thời gian không bị đánh trúng và quãng chờ. gam: cắn đủ bấy nhiêu miếng thì mẻ một mảng to. Không đụng tới màn hình. */
(function (root) {
  const VAI = {
    meo: { ten: "Mèo", con: "Mão", v: 9.6, nhay: [12, 10.5], ne: { v: 24, d: .26, iv: .30, cho: .5 }, gam: 0,
      cao: [{ d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .48, h: .18, dmg: 27, the: 5.5, nang: true }, { d: .44, h: .13, dmg: 66, the: 14, nang: true }, { d: .40, h: .12, dmg: 30, the: 6, nang: true }] },
    // chuột: nhanh, cắn nhẹ mà dồn dập, né là chui tọt xuống nước rồi trồi lên chỗ khác
    chuot: { ten: "Chuột", con: "Tý", v: 10.6, nhay: [11.4, 10.4], ne: { v: 25, d: .36, iv: .42, cho: .62 }, gam: 9, me: { dmg: 34, the: 9 },
      cao: [{ d: .22, h: .08, dmg: 8, the: 1.5 }, { d: .22, h: .08, dmg: 8, the: 1.5 }, { d: .34, h: .13, dmg: 18, the: 4, nang: true }, { d: .42, h: .12, dmg: 62, the: 14, nang: true }, { d: .36, h: .11, dmg: 30, the: 7, nang: true }],
      // cách gọi riêng: vế trái là chữ dùng cho mèo, vế phải là chữ dùng khi nhập vai chuột
      chu: { "Mặc Liên": "Tý", "Mặc Liên kiệt sức": "Tý kiệt sức", "Cào": "Gặm", "Ném sen": "Sai chuột", "Né": "Lặn", "cào": "gặm", "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J gặm, K sai chuột (giữ để sai cả đàn), L lặn, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X gặm, Y sai chuột, B lặn, RT tuyệt chiêu.",
         "Mèo tự di chuyển. Bạn bấm đúng nút khi vòng tròn khép lại.": "Chuột tự di chuyển. Bạn bấm đúng nút khi vòng tròn khép lại.", "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Bạn tự chạy, nhảy, lặn và gặm khắp kinh thành chuột.", "ném sen, giữ để tung chưởng": "sai chuột, giữ để sai cả đàn", "né": "lặn",
        "CHƯỞNG SEN!": "CẢ ĐÀN XÔNG LÊN!", "TRẢM NGUYỆT!": "CẮN NGẬP RĂNG!", "NÉ CHUẨN! CÀO NGAY!": "LẶN CHUẨN! GẶM NGAY!", "NÉ CHUẨN!": "LẶN CHUẨN!", "PHẢN ĐÒN!": "CẮN TRẢ!", "LIÊN HOA PHÁO": "GỌI CẢ PHỐ", "VẠN LIÊN TINH TRẢM": "CHUỘT DÂNG NHƯ LŨ",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J liền tay để gặm", "Bấm J ba lần để cào thành chuỗi": "Bấm J liền tay để gặm", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để lặn xuống nước", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để lặn xuống nước",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để sai cả đàn chuột con", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Lặn rồi chạm J ngay để trồi lên cắn", "Né rồi bấm J ngay để lướt cào": "Lặn rồi bấm J ngay để trồi lên cắn",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, gặm ba miếng rồi chạm J lần nữa để bổ nhào", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, gặm ba miếng rồi bấm J lần nữa để bổ nhào",
        "Cào liên hoàn": "Gặm liên hồi", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Gặm liền tay. Cứ chín miếng là mẻ ra một mảng to.", "Tung chưởng": "Sai cả đàn", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ rồi thả cho đàn chuột con xông lên. Tốn một phần thanh sen, phá được chiêu riêng của boss.",
        "Lướt cào": "Trồi lên cắn", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Đang lặn mà cắn thì trồi lên ngay trước mặt đối thủ.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, gặm ba miếng trên không, gặm lần nữa để lao xuống.", "Trảm nguyệt": "Cắn ngập răng", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Lặn chuẩn rồi cắn ngay. Miếng cắn đau nhất của chuột.",
        "Phản đòn|chiêu": "Cắn trả", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Cắn đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Lặn chuẩn", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Lặn đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là gọi được cả phố. Để dành hai vạch thì cả kinh thành cùng tới." } },
  };
  /** đổi một câu viết cho mèo sang cách gọi của vai đang nhập; câu nào không có trong bảng thì giữ nguyên */
  const goi = (vai, s) => { const c = (VAI[vai] || {}).chu; return c && c[s] || s; };
  /* Mười hai người trên con đường chuộc lỗi, theo thứ tự chương. co: chương đã chơi được */
  const GIAP = [["ty", "Tý", "Chuột", "chuot"], ["suu", "Sửu", "Trâu"], ["dan", "Dần", "Cọp"], ["mao", "Mão", "Mèo", "meo"], ["thin", "Thìn", "Rồng"], ["ti", "Tỵ", "Rắn"], ["ngo", "Ngọ", "Ngựa"], ["mui", "Mùi", "Dê"], ["than", "Thân", "Khỉ"], ["dau", "Dậu", "Gà"], ["tuat", "Tuất", "Chó"], ["hoi", "Hợi", "Heo"]].map(([id, chi, con, vai], i) => ({ id, chi, con, vai: vai || null, so: i + 1 }));
  const api = { VAI, GIAP, goi }; if (typeof module !== "undefined") module.exports = api; else root.HVai = api;
})(typeof self !== "undefined" ? self : this);
