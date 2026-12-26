/* Hành trình: tám chương tám mảnh sao, rồi tới mười hai con giáp, mỗi con một chương (cốt truyện dài hơi ở COT-TRUYEN.md). Thắng chương nào thì mèo học được một chiêu ở chương đó. Boss đầu nhẹ tay hơn vì mèo còn ít chiêu.
   mo: phần thưởng của chương: chiêu (id trong chieu.js), cấp tuyệt chiêu, vỏ đá, bộ lông, ánh sáng của một canh giờ (id trong bua.js). phim: đoạn phim chiếu trên mặt hồ khi xong chương (phim.js). so: hệ số máu và sát thương của boss.
   Không đụng tới màn hình nên chạy thử được bằng node. */
(function (root) {
  const CHUONG = [
    { quai: "coc", mo: { chieu: "bo" }, so: { mau: .66, dmg: .75 },
      truoc: ["Đêm rằm tháng Tám, một hạt sao rơi xuống hồ sen rồi vỡ làm tám mảnh. Ai nhặt được mảnh nào thì mê mẩn mảnh ấy, quên cả việc của mình.", "Cóc Tía giữ mảnh thứ nhất. Từ lúc ấy trời không mưa nữa, mà trăng thì cứ tròn mãi."],
      sau: ["Cóc Tía nhả mảnh sao ra, ngượng nghịu nghiến răng ba tiếng. Trời đổ mưa.", "Mưa một chốc lại tạnh. Cậu càu nhàu: rồng trên kia đi đâu hết rồi? Rồi cậu chỉ cho Mặc Liên cách lao từ trên cao xuống."] },
    { quai: "ly", mo: { chieu: "luot" }, so: { mau: .72, dmg: .8 },
      truoc: ["Mưa xuống, nước hồ dâng. Kim Lý nuốt luôn mảnh thứ hai.", "Nó tin rằng trong bụng có ánh sao thì khỏi cần vượt vũ môn cũng hoá được rồng."],
      sau: ["Kim Lý bơi một vòng quanh chân mèo. Muốn hoá rồng thì phải tự mình nhảy thôi.", "Nó chỉ cho Mặc Liên cách lướt trên mặt nước, rồi hỏi sao trên trán mèo lại có năm chấm sáng. Mặc Liên cũng không biết."] },
    { quai: "buom", mo: { chieu: "tram" }, so: { mau: .78, dmg: .85 },
      truoc: ["Đèn quanh hồ tắt từng ngọn một, chỉ còn ô cửa trên chùa là vẫn sáng.", "Dạ Điệp mang mảnh thứ ba. Nó thức chờ trời sáng để đi ngủ, chờ lâu quá hoá đói, càng nuốt đèn lại càng đói."],
      sau: ["Đèn sáng lại. Dạ Điệp đậu lên tai mèo, nhẹ như không.", "Nó bảo: né xong mới là lúc vuốt sắc nhất. Còn ngọn đèn trên chùa thì nó không nỡ nuốt."] },
    { quai: "roi", mo: { chieu: "phandon" }, so: { mau: .84, dmg: .9 },
      truoc: ["Tiếng trống nổi lên giữa hồ mà chẳng có ai ngồi xem.", "Chú Tễu giấu mảnh thứ tư trong bụng gỗ, diễn mãi vở mười hai người bạn mà không chịu hạ màn."],
      sau: ["Chú Tễu cúi chào rồi trao mảnh sao. Vở có mười hai vai, chú chỉ xướng tên mười một.", "Chú dạy mèo nghe trống: đúng nhịp thì đòn nào cũng trả lại được."] },
    { quai: "rua", mo: { cap: 2 }, so: { mau: .9, dmg: .95 },
      truoc: ["Gươm thần trả về hồ đã lâu, Kim Quy canh giữ cũng đã lâu.", "Từ khi có mảnh thứ năm, nó nhìn ai cũng ra kẻ trộm gươm."],
      sau: ["Kim Quy thả gươm xuống đáy hồ, thôi không canh nữa. Nó dặn: bao giờ cần lên trời thì xuống đây mà lấy.", "Nó chỉ cho Mặc Liên cách nén nộ tới vạch thứ hai."] },
    { quai: "rong", mo: { cap: 3 }, so: { mau: .95, dmg: 1 },
      truoc: ["Những chiếc đèn rước trăng đêm ấy bị bỏ quên, kết lại thành một con rồng.", "Mảnh thứ sáu là chút lửa đầu tiên sưởi ấm nó sau bao nhiêu mùa trăng."],
      sau: ["Mặc Liên thắp lại từng chiếc đèn. Có một chiếc ai đó vẽ chú mèo mực, cổ đeo vòng cánh sen.", "Đăng Long trả lại mảnh sao, còn chia cho mèo một đốm lửa, đủ để nén nộ tới vạch thứ ba."] },
    { quai: "cua", mo: { giap: 1 }, so: { mau: 1, dmg: 1 },
      truoc: ["Mảnh thứ bảy chìm xuống tận đáy và rơi trúng Giáp Uyên.", "Cụ nằm đè lên một chỗ dưới đáy hồ, mấy trăm năm nay chưa ai dám gọi cụ dậy."],
      sau: ["Giáp Uyên ngáp một cái, hỏi trời sáng chưa, rồi nằm lại đúng chỗ cũ.", "Cụ cho mèo một mẩu mai cứng như đá. Đêm ấy cụ chỉ nghe chuông chùa đánh một tiếng, rồi có gì êm lắm rơi trúng lưng."] },
    { quai: "anh", mo: { long: "sao" }, so: { mau: 1.2, dmg: 1.1 },
      truoc: ["Mặt nước không còn soi thấy Mặc Liên nữa. Cái bóng đã bước ra ngoài, tay cầm mảnh cuối cùng.", "Nó mấp máy miệng mà không ra tiếng. Nó chỉ muốn một lần được đứng ở chỗ sáng."],
      sau: ["Mặc Liên không giằng lấy mảnh sao. Mèo ngồi xuống cạnh cái bóng, cả hai cùng nhìn nó sáng.", "Giữa hồ mọc lên một nụ sen mười hai cánh, trong nhuỵ có tám chấm sáng. Trời vẫn chưa sáng, mà xa xa đã có tiếng vó ngựa."] },
    { quai: "ngua", mo: { bua: "trua" }, phim: "ngua", so: { mau: 1.1, dmg: 1.05 },
      truoc: ["Tiếng vó tới gần. Một con ngựa lao qua mặt hồ, kéo sau lưng một vệt nắng trưa, chạy vòng mãi không dừng được.", "Có con chuột ngồi trên mái chùa nói vọng xuống: đừng gom mảnh sao nữa, gom đủ là có người chết đấy. Rồi nó biến mất."],
      sau: ["Vệt nắng tan, cánh sen đầu tiên nở. Ngựa thở hổn hển: bên kia sáng lắm, tôi thấy rồi.", "Nó kể có mười hai người canh trời, ai cũng có lỗi, ai cũng bị đày. Đếm mãi chỉ ra mười một cái tên. Ghế thứ tư... quên rồi, lạ ghê.", "Nó dọn về ở bên hồ, chia cho Mặc Liên một vệt nắng trưa. Chịu đứng lại một nhịp thì nắng tới."] }];
  const N = CHUONG.length, daMo = (n, f) => CHUONG.slice(0, n).some(f);
  /** các chiêu chưa học được khi mới xong n chương */
  const khoa = n => CHUONG.slice(n).filter(c => c.mo.chieu).map(c => c.mo.chieu), cap = n => Math.max(1, ...CHUONG.slice(0, n).map(c => c.mo.cap || 1)), giap = n => daMo(n, c => c.mo.giap), bua = n => CHUONG.slice(0, n).filter(c => c.mo.bua).map(c => c.mo.bua);
  /** tuỳ chọn cho Arena khi đánh chương i, đã xong n chương */
  const tran = (i, n) => ({ khoa: khoa(n), cap: cap(n), giap: giap(n), so: CHUONG[i].so });
  /* Liên chiến: ngắn là hai trận đủ cỡ, dài là cả tám boss đã bớt máu, chỉ trận cuối có hồi kết */
  const LIEN = { ngan: ["cua", "rong"], dai: ["cua", "rong", "coc", "ly", "buom", "roi", "rua", "anh"] };
  const lien = (dai, i) => dai ? { ko: i < 7, so: { mau: i < 7 ? .5 : .7, dmg: .9 } } : {}, noi = (dai, i) => dai ? [1 + .5 * i, .22] : [1.8, .4];      // noi: [hệ số xếp hạng, phần máu được hồi]
  const api = { CHUONG, N, khoa, cap, giap, bua, tran, LIEN, lien, noi }; if (typeof module !== "undefined") module.exports = api; else root.HHanh = api;
})(typeof self !== "undefined" ? self : this);
