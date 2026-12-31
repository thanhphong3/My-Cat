/* The playable characters. Each zodiac animal has its own movement and attacks; shared rules (perfect dodge, counter, rage, form) are the same for all.
   high_: [three-hit combo, hit after a perfect dodge, hit right after a dodge]. d: how long the hit lasts, h: moment of contact, dmg: damage, the: stagger bar fill.
   v: run speed. jump: first and second jump force. dodge: speed, duration, invulnerable time and cooldown. gam: after this many bites a big chunk breaks off. Doesn't touch the screen. */
(function (root) {
  const ROLES = {
    cat2: { name_: "Mèo", animal: "Mão", v: 9.6, jump: [12, 10.5], dodge: { v: 24, d: .26, iv: .30, slot_: .5 }, gam: 0,
      high_: [{ d: .30, h: .11, dmg: 13, poise: 2.2 }, { d: .30, h: .11, dmg: 13, poise: 2.2 }, { d: .48, h: .18, dmg: 27, poise: 5.5, upgrade_: true }, { d: .44, h: .13, dmg: 66, poise: 14, upgrade_: true }, { d: .40, h: .12, dmg: 30, poise: 6, upgrade_: true }] },
    // rat: fast, light but rapid bites, dodging means diving into the water and popping up elsewhere
    rat2: { name_: "Chuột", animal: "Tý", v: 10.6, jump: [11.4, 10.4], dodge: { v: 25, d: .36, iv: .42, slot_: .62 }, gam: 9, me: { dmg: 34, poise: 9 },
      high_: [{ d: .22, h: .08, dmg: 8, poise: 1.5 }, { d: .22, h: .08, dmg: 8, poise: 1.5 }, { d: .34, h: .13, dmg: 18, poise: 4, upgrade_: true }, { d: .42, h: .12, dmg: 62, poise: 14, upgrade_: true }, { d: .36, h: .11, dmg: 30, poise: 7, upgrade_: true }],
      // own wording: left side is the wording used for the cat, right side the wording used when playing the rat
      wording: { "Mặc Liên": "Tý", "Mặc Liên kiệt sức": "Tý kiệt sức", "Cào": "Gặm", "Ném sen": "Sai chuột", "Né": "Lặn", "cào": "gặm", "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Chạm chỗ trống rồi kéo để chạy. J gặm, K sai chuột (giữ để sai cả đàn), L lặn, ⤒ nhảy.", "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Tay cầm: cần trái chạy, A nhảy, X gặm, Y sai chuột, B lặn, RT tuyệt chiêu.",
         "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "Bạn tự chạy, nhảy, lặn và gặm khắp kinh thành chuột.", "ném sen, giữ để tung chưởng": "sai chuột, giữ để sai cả đàn", "né": "lặn",
        "CHƯỞNG SEN!": "CẢ ĐÀN XÔNG LÊN!", "TRẢM NGUYỆT!": "CẮN NGẬP RĂNG!", "NÉ CHUẨN! CÀO NGAY!": "LẶN CHUẨN! GẶM NGAY!", "NÉ CHUẨN!": "LẶN CHUẨN!", "PHẢN ĐÒN!": "CẮN TRẢ!", "LIÊN HOA PHÁO": "GỌI CẢ PHỐ", "VẠN LIÊN TINH TRẢM": "CHUỘT DÂNG NHƯ LŨ",
        "Chạm J ba lần để cào thành chuỗi": "Chạm J liền tay để gặm", "Bấm J ba lần để cào thành chuỗi": "Bấm J liền tay để gặm", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Chạm L khi vùng đỏ sắp đầy để lặn xuống nước", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Bấm L khi vùng đỏ sắp đầy để lặn xuống nước",
        "Giữ K rồi thả để tung chưởng sen": "Giữ K rồi thả để sai cả đàn chuột con", "Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn": "Để dành đủ hai vạch nộ, tuyệt chiêu mạnh hơn", "Né rồi chạm J ngay để lướt cào": "Lặn rồi chạm J ngay để trồi lên cắn", "Né rồi bấm J ngay để lướt cào": "Lặn rồi bấm J ngay để trồi lên cắn",
        "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào": "Nhảy, gặm ba miếng rồi chạm J lần nữa để bổ nhào", "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào": "Nhảy, gặm ba miếng rồi bấm J lần nữa để bổ nhào",
        "Cào liên hoàn": "Gặm liên hồi", "Ba nhát liền tay, nhát thứ ba đau nhất.": "Gặm liền tay. Cứ chín miếng là mẻ ra một mảng to.", "Tung chưởng": "Sai cả đàn", "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss.": "Giữ rồi thả cho đàn chuột con xông lên. Tốn một phần thanh sen, phá được chiêu riêng của boss.",
        "Lướt cào": "Trồi lên cắn", "Né rồi cào khi còn đang lướt. Áp sát rất nhanh.": "Đang lặn mà cắn thì trồi lên ngay trước mặt đối thủ.", "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống.": "Nhảy, gặm ba miếng trên không, gặm lần nữa để lao xuống.", "Trảm nguyệt": "Cắn ngập răng", "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo.": "Lặn chuẩn rồi cắn ngay. Miếng cắn đau nhất của chuột.",
        "Phản đòn|chiêu": "Cắn trả", "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.": "Cắn đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng.", "Né chuẩn|chiêu": "Lặn chuẩn", "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.": "Lặn đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ.",
        "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều.": "Đầy một vạch nộ là gọi được cả phố. Để dành hai vạch thì cả kinh thành cùng tới." } },
  };
  /** convert a sentence written for the cat into the current character's wording; sentences not in the table are kept */
  const toward = (role_, s) => { const c = (ROLES[role_] || {}).wording; return c && c[s] || s; };
  /* The twelve people on the path of atonement, in chapter order. co: chapter is playable */
  const ZODIAC = [["rat", "Tý", "Chuột", "rat2"], ["ox", "Sửu", "Trâu"], ["tiger", "Dần", "Cọp"], ["feline", "Mão", "Mèo", "cat2"], ["dragon", "Thìn", "Rồng"], ["snake", "Tỵ", "Rắn"], ["horse", "Ngọ", "Ngựa"], ["goat", "Mùi", "Dê"], ["monkey", "Thân", "Khỉ"], ["rooster", "Dậu", "Gà"], ["dog", "Tuất", "Chó"], ["pig", "Hợi", "Heo"]].map(([id, branch, animal, role_], i) => ({ id, branch, animal, role_: role_ || null, ledger: i + 1 }));
  const api = { ROLES, ZODIAC, toward }; if (typeof module !== "undefined") module.exports = api; else root.HCharacters = api;
})(typeof self !== "undefined" ? self : this);
