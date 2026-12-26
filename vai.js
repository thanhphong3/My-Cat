/* Các vai người chơi được nhập. Mỗi con giáp có cách di chuyển và đòn đánh riêng; luật chung (né chuẩn, phản đòn, nộ, phong độ) thì con nào cũng như nhau.
   cao: [ba nhát liên hoàn, nhát sau khi né chuẩn, nhát ngay sau khi vừa né]. d: nhát dài bao lâu, h: lúc chạm, dmg: sát thương, the: làm đầy thanh choáng.
   v: tốc độ chạy. nhay: lực nhảy lần đầu và lần hai. ne: tốc độ, độ dài, thời gian không bị đánh trúng và quãng chờ. gam: cắn đủ bấy nhiêu miếng thì mẻ một mảng to. Không đụng tới màn hình. */
(function (root) {
  const VAI = {
    meo: { ten: "Mèo", con: "Mão", v: 9.6, nhay: [12, 10.5], ne: { v: 24, d: .26, iv: .30, cho: .5 }, gam: 0,
      cao: [{ d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .30, h: .11, dmg: 13, the: 2.2 }, { d: .48, h: .18, dmg: 27, the: 5.5, nang: true }, { d: .44, h: .13, dmg: 66, the: 14, nang: true }, { d: .40, h: .12, dmg: 30, the: 6, nang: true }] },
    // chuột: nhanh, cắn nhẹ mà dồn dập, né là chui tọt xuống nước rồi trồi lên chỗ khác
    chuot: { ten: "Chuột", con: "Tý", v: 10.6, nhay: [11.4, 10.4], ne: { v: 25, d: .36, iv: .42, cho: .62 }, gam: 9, me: { dmg: 34, the: 9 },
      cao: [{ d: .22, h: .08, dmg: 8, the: 1.5 }, { d: .22, h: .08, dmg: 8, the: 1.5 }, { d: .34, h: .13, dmg: 18, the: 4, nang: true }, { d: .42, h: .12, dmg: 62, the: 14, nang: true }, { d: .36, h: .11, dmg: 30, the: 7, nang: true }] },
  };
  /* Mười hai người trên con đường chuộc lỗi, theo thứ tự chương. co: chương đã chơi được */
  const GIAP = [["ty", "Tý", "Chuột", "chuot"], ["suu", "Sửu", "Trâu"], ["dan", "Dần", "Cọp"], ["mao", "Mão", "Mèo", "meo"], ["thin", "Thìn", "Rồng"], ["ti", "Tỵ", "Rắn"], ["ngo", "Ngọ", "Ngựa"], ["mui", "Mùi", "Dê"], ["than", "Thân", "Khỉ"], ["dau", "Dậu", "Gà"], ["tuat", "Tuất", "Chó"], ["hoi", "Hợi", "Heo"]].map(([id, chi, con, vai], i) => ({ id, chi, con, vai: vai || null, so: i + 1 }));
  const api = { VAI, GIAP }; if (typeof module !== "undefined") module.exports = api; else root.HVai = api;
})(typeof self !== "undefined" ? self : this);
