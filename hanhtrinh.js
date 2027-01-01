/* Hành trình: mỗi chương người chơi nhập vai một con giáp đi sửa lỗi của mình, chương lại chia thành từng chặng, thắng chặng nào thì học được thêm ở chặng đó.
   Chương 1 là Tý (ba chặng), chương 4 là Mặc Liên (tám chặng, chặng đầu nhẹ tay hơn vì mèo còn ít chiêu). Danh sách mười hai con nằm ở vai.js.
   mo: phần thưởng của chặng: chiêu (id trong chieu.js), cấp tuyệt chiêu, vỏ đá, bộ lông, cánh sen. so: hệ số máu và sát thương của boss.
   Không đụng tới màn hình nên chạy thử được bằng node. */
(function (root) {
  const GIAP = typeof module !== "undefined" ? require("./giap.js") : root.HGiap;      // mười chương trong thư mục giap/
  const CHUONG = [
    { quai: "coc", mo: { chieu: "bo" }, so: { mau: .66, dmg: .75 },
      truoc: ["Đêm rằm tháng Tám, một hạt sao rơi xuống hồ sen rồi vỡ làm tám mảnh. Ai nhặt được mảnh nào thì mê mẩn mảnh ấy, quên cả việc của mình.", "Cóc Tía giữ mảnh thứ nhất. Từ lúc ấy trời không mưa nữa, mà trăng thì cứ tròn mãi."],
      sau: ["Cóc Tía nhả mảnh sao ra, ngượng nghịu nghiến răng ba tiếng. Trời đổ mưa.", "Mưa một chốc lại tạnh. Cậu càu nhàu: rồng trên kia đi đâu hết rồi? Rồi cậu chỉ cho Mặc Liên cách lao từ trên cao xuống."] },
    { quai: "ly", mo: { chieu: "luot" }, so: { mau: .72, dmg: .8 },
      truoc: ["Mưa xuống, nước hồ dâng. Kim Lý nuốt luôn mảnh thứ hai.", "Nó tin rằng trong bụng có ánh sao thì khỏi cần vượt vũ môn cũng hoá được rồng."],
      sau: ["Kim Lý bơi một vòng quanh chân mèo. Muốn hoá rồng thì phải tự mình nhảy thôi.", "Nó chỉ cho Mặc Liên cách lướt trên mặt nước, rồi hỏi sao trên trán mèo lại có năm chấm sáng. Mặc Liên cũng không biết."] },
    { quai: "buom", mo: { chieu: "tram" }, so: { mau: .78, dmg: .85 },
      truoc: ["Đèn quanh hồ tắt từng ngọn một, chỉ còn ô cửa trên chùa là vẫn sáng.", "Dạ Điệp mang mảnh thứ ba. Nó thức chờ trời sáng để đi ngủ, chờ lâu quá hoá đói, càng nuốt đèn lại càng đói."],
      sau: ["Đèn sáng lại. Dạ Điệp đậu lên tai mèo, nhẹ như không.", "Nó bảo: né xong mới là lúc vuốt sắc nhất. Còn ngọn đèn của bà Sen trên chùa thì nó không nỡ nuốt."] },
    { quai: "roi", mo: { chieu: "phandon" }, so: { mau: .84, dmg: .9 },
      truoc: ["Tiếng trống nổi lên giữa hồ mà chẳng có ai ngồi xem.", "Chú Tễu giấu mảnh thứ tư trong bụng gỗ, diễn mãi vở mười hai người bạn mà không chịu hạ màn."],
      sau: ["Chú Tễu cúi chào rồi trao mảnh sao. Vở có mười hai vai, chú chỉ xướng tên mười một.", "Chú dạy mèo nghe trống: đúng nhịp thì đòn nào cũng trả lại được."] },
    { quai: "rua", mo: { cap: 2 }, so: { mau: .9, dmg: .95 },
      truoc: ["Gươm thần trả về hồ đã lâu, Kim Quy canh giữ cũng đã lâu.", "Từ khi có mảnh thứ năm, nó nhìn ai cũng ra kẻ trộm gươm."],
      sau: ["Kim Quy thả gươm xuống đáy hồ, thôi không canh nữa. Nó dặn: bao giờ cần lên trời thì xuống đây mà lấy.", "Nó chỉ cho Mặc Liên cách nén nộ tới vạch thứ hai."] },
    { quai: "rong", mo: { cap: 3 }, so: { mau: .95, dmg: 1 },
      truoc: ["Những chiếc đèn rước trăng đêm ấy bị bỏ quên, kết lại thành một con rồng.", "Mảnh thứ sáu là chút lửa đầu tiên sưởi ấm nó sau bao nhiêu mùa trăng."],
      sau: ["Mặc Liên thắp lại từng chiếc đèn. Có một chiếc vẽ chú mèo mực đeo vòng cánh sen, dưới góc đề tên bà Sen.", "Mèo không nhớ bà Sen là ai, mà cứ nhìn hoài. Đăng Long chia cho nó một đốm lửa, đủ để nén nộ tới vạch thứ ba."] },
    { quai: "cua", mo: { giap: 1, than: 1 }, so: { mau: 1, dmg: 1 },
      truoc: ["Mảnh thứ bảy chìm xuống tận đáy và rơi trúng Giáp Uyên.", "Cụ nằm đè lên một chỗ dưới đáy hồ, mấy trăm năm nay chưa ai dám gọi cụ dậy."],
      sau: ["Giáp Uyên ngáp một cái, hỏi trời sáng chưa, rồi nằm lại đúng chỗ cũ.", "Cụ cho mèo một mẩu mai cứng như đá. Đêm ấy cụ chỉ nghe chuông chùa đánh một tiếng, rồi có gì êm lắm rơi trúng lưng."] },
    { quai: "anh", mo: { long: "sao" }, so: { mau: 1.2, dmg: 1.1 },
      truoc: ["Mặt nước không còn soi thấy Mặc Liên nữa. Cái bóng đã bước ra ngoài, tay cầm mảnh cuối cùng.", "Nó mấp máy miệng mà không ra tiếng. Nó chỉ muốn một lần được đứng ở chỗ sáng."],
      sau: ["Mặc Liên không giằng lấy mảnh sao. Mèo ngồi xuống cạnh cái bóng, cả hai cùng nhìn nó sáng.", "Tám mảnh rơi vào nụ sen giữa hồ, mà cánh thứ tư vẫn khép. Trời chưa sáng. Xa xa có tiếng sấm, chờ hoài không thấy mưa."] }];
  /* Chương Tý: con chuột gặm mất một dòng trong sổ Trời. Án của nó là nói thật mà không ai tin */
  const TY = [
    { quai: "manh", mo: { cap: 1 }, so: { mau: 1, dmg: .8 },
      truoc: ["Tý gặm mất một dòng trong sổ Trời, bị đày xuống kinh thành chuột dưới gốc đa. Án của nó: nói thật mà không ai tin.", "Mười hai mảnh sổ rơi theo, vương khắp phố. Tý bảo sắp có bàn tay gỗ thò xuống giành. Cả phố cười ồ."],
      sau: ["Bàn tay gỗ rụt lên. Tý ghép đủ mười hai mảnh, ở giữa vẫn thủng một lỗ, vừa khít hai cái răng của nó.", "Người lớn bảo nó gặp may. Chỉ có lũ chuột con lẽo đẽo theo sau. Nó huýt một tiếng, cả đàn chạy tới."] },
    { quai: "quan", mo: { cap: 2 }, so: { mau: 1, dmg: .9 },
      truoc: ["Phố có đám cưới. Lệ cũ là phải dâng lễ cho Quan Mèo thì kiệu dâu mới được đi qua.", "Tý áp tai vào bụng quan, nghe rỗng không. Nó bảo đấy chỉ là con mèo gỗ. Chẳng ai buồn quay lại."],
      sau: ["Quan Mèo đổ kềnh. Trong bụng gỗ còn nguyên lễ vật của bao nhiêu đám cưới, chưa ai ăn miếng nào.", "Cô dâu cúi chào Tý. Đàn chuột con giờ đông kín phố. Vậy mà hỏi ai làm đổ quan, cả phố vẫn bảo: chắc tại gió."] },
    { quai: "so", mo: { sen: 1 }, so: { mau: 1, dmg: 1 },
      truoc: ["Mười hai mảnh tự ghép lại. Cuốn sổ mở mắt, đòi Tý nhả ra dòng chữ nó đã nuốt.", "Sổ viết lên mặt nước: đứng trong vòng đỏ là chết. Tý nhìn một cái là biết sổ đang nói dối."],
      sau: ["Cuốn sổ khép lại, chừa đúng một lỗ thủng. Tên người bạn thì Tý không nói, có ai tin nó cũng không nói.", "Cuối sổ còn một dòng mẻ: T... báo Trời. Cả phố quay sang nhìn Tý. Nó gắt: dấu nặng chứ!"] }];
  /* Lời hiện theo từng cảnh của phim kết chương, cùng mốc giờ với MOC trong hoichuot3d.js: [từ giây, tới giây, lời, 1 nếu là lời nhân vật] */
  const PHIM = { so: { dai: 29, loi: [
    [.5, 4.0, "Trả đây. Dòng cuối cùng.", 1], [4.6, 9.2, "Tý vá lại từng mảnh. Vá xong hết, chừa đúng một lỗ."],
    [9.8, 13.9, "Tao gặm đấy. Có tên bạn tao trong đó.", 1], [14.5, 16.9, "Cả phố im thin thít. Rồi một đứa bé bước ra."], [17.2, 18.9, "Con tin.", 1],
    [19.8, 24.1, "Cánh sen thứ nhất nở. Còn mười một cánh nữa."], [24.8, 26.7, "Bạn chú là ai?", 1], [27.0, 28.8, "Để nó tự kể.", 1]] } };
  /* Lời của phim mở trận, mỗi đối thủ một phim. moc: lúc bắt đầu từng cảnh và lúc hết phim, dienmo.js dựng cảnh theo đúng mốc này; loi: như PHIM */
  const MO = {
    coc: { moc: [0, 4.6, 8.4, 12.4, 17], loi: [[0.5, 4.3, "Đêm rằm, một hạt sao rơi xuống hồ sen rồi vỡ làm tám mảnh."], [4.9, 8.1, "Cóc Tía nghiến răng gọi mưa. Được dăm giọt, trời lại nín."], [8.8, 12, "Sáng thế này, chắc là sấm rơi ra.", 1], [13, 16.7, "Của ta. Ai đụng vào, ta kêu cho sập trời.", 1]] },
    ly: { moc: [0, 4.4, 8.3, 12.2, 16.6], loi: [[0.5, 4.1, "Ba trăm lần Kim Lý nhảy qua vũ môn. Ba trăm lần rơi xuống."], [4.8, 8, "Rồi có một đốm sáng trôi ngang qua mũi nó."], [8.9, 12, "Nuốt ánh sáng vào bụng thì cần gì phải nhảy nữa?", 1], [12.6, 16.3, "Từ đó nó quay lưng lại với cái cổng, ngồi chờ mình hoá rồng."]] },
    buom: { moc: [0, 4.4, 8.4, 12.4, 17.2], loi: [[0.5, 4.1, "Dạ Điệp thức chờ trời sáng để đi ngủ. Chờ mãi."], [4.9, 8, "Đói quá. Uống một ngọn đèn thôi.", 1], [8.8, 12.1, "Một ngọn, rồi một ngọn nữa. Quanh hồ tối dần."], [12.7, 14.6, "Chỉ ngọn đèn trên chùa là nó chừa lại."], [15, 17, "Còn một ngọn nữa kìa.", 1]] },
    roi: { moc: [0, 4.4, 9.8, 13.8, 18], loi: [[0.5, 4.1, "Trống hội nổi lên giữa hồ. Chẳng có ai ngồi xem."], [5, 9.4, "Chú Tễu diễn mãi vở mười hai người bạn, hết lượt này sang lượt khác."], [10.3, 13.5, "Diễn thêm một lượt nữa thôi.", 1], [14.9, 17.6, "A, có khách!", 1]] },
    rua: { moc: [0, 4.4, 8.2, 12.4, 16.8], loi: [[0.5, 4.1, "Gươm thần trả về hồ đã lâu. Kim Quy nằm canh từ dạo ấy."], [5.6, 8, "Mảnh sao thứ năm rơi trúng chuôi gươm."], [8.7, 12.1, "Từ đó, gợn nước nào nghe cũng giống bước chân kẻ trộm."], [13.4, 16.4, "Lại thêm một đứa nữa.", 1]] },
    rong: { moc: [0, 4.6, 8.2, 12.4, 17], loi: [[0.5, 4.3, "Rước trăng xong, người ta về cả. Những chiếc đèn ở lại trên mặt nước."], [5, 8, "Một mảnh sao rơi vào giữa đám đèn nguội."], [8.6, 12.1, "Ngọn này gọi ngọn kia dậy, níu lấy nhau cho đỡ lạnh."], [13.6, 16.7, "Đừng bỏ bọn ta lại.", 1]] },
    cua: { moc: [0, 4.4, 8.6, 12.6, 17], loi: [[0.5, 4.1, "Mảnh sao thứ bảy chìm lâu lắm, chìm mãi xuống tận đáy hồ."], [5.2, 8.3, "Nó gõ trúng một tấm mai, nghe đánh cốc."], [9, 12.2, "Mấy trăm năm rồi mới có người gọi cụ dậy."], [13.8, 16.7, "Đứa nào gõ cửa nhà ta?", 1]] },
    anh: { moc: [0, 4.4, 8.4, 12.4, 17], loi: [[0.5, 4.1, "Mặc Liên cúi xuống nước. Không có ai nhìn lại."], [4.9, 8.1, "Cái bóng đã đứng dậy, bước ra khỏi mặt hồ."], [9, 12.1, "Nó mấp máy miệng, mà không ra tiếng nào."], [13, 16.7, "Nó chỉ muốn một lần được đứng ở chỗ sáng."]] },
    manh: { moc: [0, 4.4, 8.8, 11.6, 16], loi: [[0.5, 4.1, "Mười hai mảnh sổ Trời rơi xuống kinh thành chuột, vương khắp phố."], [5.1, 8.5, "Có bàn tay gỗ sắp thò xuống giành đấy! Tao nói thật!", 1], [9, 11.4, "Xạo!", 1], [13.8, 15.8, "Tao nói rồi mà!", 1]] },
    quan: { moc: [0, 4.4, 8.4, 12.6, 16.8], loi: [[0.5, 4.1, "Phố có đám cưới. Muốn rước dâu qua thì phải dâng lễ cho Quan Mèo."], [4.9, 8.1, "Bao nhiêu hòm lễ cũng chui vào bụng quan, chưa nghe quan khen ngon lần nào."], [9.7, 12.4, "Bụng rỗng không. Đấy là con mèo gỗ!", 1], [12.8, 14.9, "Chẳng ai quay lại. Chỉ có quan là nhìn xuống."]] },
    so: { moc: [0, 4.4, 8, 11.4, 15.8], loi: [[0.5, 4, "Mười hai mảnh giấy tự tìm về với nhau."], [5.2, 7.7, "Thiếu một dòng.", 1], [8.5, 11, "Tao nuốt mất rồi.", 1], [12.4, 15.5, "Vậy thì nhả ra.", 1]] } };
  /* Lời của phim kết từng đối thủ (dienhau.js), ghi như MO. Sổ Trời thì có phim kết chương ở PHIM */
  const HAU = {
    coc: { moc: [0, 4.8, 9, 13.6], loi: [[0.5, 4.4, "Cóc Tía nhả mảnh sao ra, ngượng nghịu nghiến răng ba tiếng."], [5.6, 8.4, "Lần này thì mưa thật."], [10, 12.6, "Rồng trên kia đi đâu hết rồi?", 1]] },
    ly: { moc: [0, 4.4, 8.8, 13.2], loi: [[0.5, 4, "Kim Lý trả lại mảnh sao, bụng nhẹ tênh."], [4.9, 8.3, "Rồi nó quay lại nhảy lần thứ ba trăm lẻ một."], [9.5, 12.8, "Vẫn là cá. Nhưng là con cá đã ở bên kia cổng."]] },
    buom: { moc: [0, 4.6, 8.8, 13.6], loi: [[0.5, 4.2, "Dạ Điệp trả lại từng ngọn đèn một."], [6.4, 8.6, "Nó đậu lên đầu mèo, nhẹ như không."], [9.8, 12.4, "Bao giờ trời sáng thì gọi ta nhé.", 1]] },
    roi: { moc: [0, 4.8, 9, 14], loi: [[0.5, 4.4, "Vở diễn xong. Lần này có người ngồi xem đến hết."], [5.8, 8.6, "Cảm ơn khách đã ngồi lại.", 1], [9.6, 13.4, "Chú Tễu hạ màn, tắt đèn. Tiếng trống còn vọng một lúc lâu."]] },
    rua: { moc: [0, 4.8, 9.2, 14], loi: [[0.5, 4.4, "Kim Quy thả gươm xuống đáy hồ, thôi không canh nữa."], [5, 8.8, "Bao giờ cần lên trời thì xuống đây mà lấy.", 1], [10, 13.6, "Đêm ấy có tiếng bước chân đi qua. Nó vẫn ngủ ngon."]] },
    rong: { moc: [0, 4.6, 9, 13.8], loi: [[0.5, 4.1, "Đăng Long cúi đầu, trả lại mảnh sao."], [5.2, 8.6, "Mặc Liên thắp lại từng chiếc đèn một."], [9.6, 13.3, "Có một chiếc bà Sen vẽ chú mèo mực. Mặc Liên ngồi xuống cạnh nó."]] },
    cua: { moc: [0, 4.4, 8.8, 13.4], loi: [[1.9, 4, "Trời sáng chưa?", 1], [4.8, 8.4, "Mặc Liên lắc đầu. Cụ bẻ cho mèo một mẩu mai."], [9.4, 12.8, "Rồi cụ nằm lại đúng chỗ cũ, ngủ tiếp."]] },
    anh: { moc: [0, 4.8, 9.6, 14.8, 20.6], loi: [[0.6, 4.4, "Mặc Liên không giằng lấy mảnh sao. Mèo ngồi xuống bên cạnh."], [5.4, 9, "Lần đầu tiên, cái bóng được ngồi ở chỗ sáng."], [10.2, 14.4, "Tám mảnh gom về nụ sen giữa hồ. Cánh thứ tư vẫn khép."], [15.6, 19.8, "Trời vẫn chưa sáng. Xa xa có tiếng sấm, mà không thấy mưa."]] },
    manh: { moc: [0, 4.4, 9, 14.2], loi: [[0.5, 4, "Bàn tay gỗ rụt lên, bỏ lại đủ mười hai mảnh."], [5, 8.7, "Ghép xong vẫn thủng một lỗ, vừa khít hai cái răng của Tý."], [9.3, 10.9, "Nó gặp may thôi!", 1], [11.3, 13.9, "Chỉ có lũ chuột con là lẽo đẽo theo sau."]] },
    quan: { moc: [0, 4.6, 9, 14.2], loi: [[0.5, 4.2, "Quan Mèo đổ kềnh. Lễ vật của bao nhiêu đám cưới lăn ra khắp phố."], [5, 8.6, "Đám cưới đi qua, khỏi phải dâng gì cho ai."], [9.3, 10.4, "Ai làm đổ quan thế?", 1], [10.5, 11.2, "Tao!", 1], [11.6, 13, "Chắc tại gió.", 1]] } };
  for (const id of GIAP.co()) { const c = GIAP.CHUONG[id]; Object.assign(MO, c.mo); Object.assign(HAU, c.hau, c.phim); }
  const KET = GIAP.KET, KE = KET ? (typeof module !== "undefined" ? require("./phimke.js") : root.HPhimKe).KE : {};      // KE: phim dài kể lại đêm đó, ghi như MO; khoá là id của con giáp, thêm ket1 và ket2
  if (KET) { Object.assign(MO, KET.mo_); Object.assign(HAU, KET.hau_); }
  for (const B of [MO, HAU, PHIM, KE]) for (const q in B) if (B[q].moc) B[q].dai = B[q].moc[B[q].moc.length - 1];
  /* Tý nghe được đòn sắp tới và luôn nói đúng. don: lời nó báo; xao: lời cả phố đáp, giai đoạn sau thì bớt chắc hơn */
  const NGHE = { don: {
    manh: { dap: "Nó sắp đập xuống!", vet: "Nó sắp vét ngang!", denroi: "Đèn sắp rụng!", chup: "Nó sắp chụp liền mấy phát!" },
    quan: { tat: "Nó sắp tát!", vo: "Nó sắp vồ!", kieu: "Kiệu sắp húc tới!", trong: "Nó sắp gõ bụng!", an: "Nó sắp mở bụng ra ăn!", phao: "Pháo cưới sắp nổ!" },
    so: { trang: "Nó sắp quạt giấy!", an: "Nó sắp đóng dấu!", muc: "Nó sắp vẩy mực!", gap: "Nó sắp gập bìa!", doi: "Nó sắp nói dối!", loctrang: "Giấy sắp cuốn thành lốc!" } },
    xao: [["Xạo!", "Lại bịa!", "Ai mà tin!", "Nói điêu!"], ["Trùng hợp thôi!", "Hên xui!", "Đoán mò!"], ["Ơ…", "Đúng thật à?", "Hay là…"]], sau: "Tao nói rồi mà!" };
  /* Các chương đã chơi được. id trùng với id trong GIAP (vai.js); xong, chon: khoá nhớ tiến độ và chặng đang chọn; cap0: cấp tuyệt chiêu lúc mới vào */
  let DUONG = { ty: { id: "ty", so: 1, ten: "Tý", vai: "chuot", cap0: 0, chuong: TY, xong: "chuot.xong", chon: "chuot.chang", ko: false }, mao: { id: "mao", so: 4, ten: "Mặc Liên", vai: "meo", cap0: 1, chuong: CHUONG, xong: "hanh.xong", chon: "hanh.chuong", ko: false, hoc: true } };
  for (const id of GIAP.co()) { const c = GIAP.CHUONG[id], so = GIAP.IDS.indexOf(id) + (id === "suu" || id === "dan" ? 2 : 3); DUONG[id] = { id, so, ten: c.ten, vai: c.vai, cap0: 0, chuong: c.chuong, xong: id + ".xong", chon: id + ".chang", ko: false }; }
  DUONG = Object.fromEntries(Object.entries(DUONG).sort((a, b) => a[1].so - b[1].so)); if (KET) DUONG.ket = { id: "ket", so: "✦", ten: KET.ten, vai: "meo", cap0: 3, chuong: KET.chuong, xong: "ket.xong", chon: "ket.chang", ko: true, ket: true }; /* hồi kết, mở khi mười hai chương kia đã xong */ const N = CHUONG.length, daMo = (n, f, D) => D.chuong.slice(0, n).some(f), MEO = DUONG.mao;
  /** các chiêu chưa học được khi mới xong n chặng của một chương; không nói rõ chương nào thì là chương của mèo */
  const khoa = (n, D = MEO) => D.chuong.slice(n).filter(c => c.mo.chieu).map(c => c.mo.chieu), cap = (n, D = MEO) => Math.max(D.cap0, ...D.chuong.slice(0, n).map(c => c.mo.cap || D.cap0)), giap = (n, D = MEO) => daMo(n, c => c.mo.giap, D);
  /** tuỳ chọn cho Arena khi đánh chặng i, đã xong n chặng. Án của mèo là quên hết (hoc): thắng chặng nào mới nhớ lại chiêu, cấp tuyệt chiêu, vỏ đá và phép hoá thần (than) của chặng đó.
      Các con khác có án riêng nên đủ chiêu, đủ ba cấp ngay từ đầu. Hồi kết: mèo đã nhớ hết và mang theo vỏ đá */
  const tran = (i, n, D = MEO) => ({ khoa: D.hoc ? khoa(n, D) : [], cap: D.hoc ? cap(n, D) : 3, giap: !!D.ket || giap(n, D), than: !D.hoc || daMo(n, c => c.mo.than, D), so: D.chuong[i].so, vai: D.vai, ko: D.ko, nho: D.vai !== "meo", giai: !!D.ket || n >= D.chuong.length });
  /* Liên chiến: ngắn là hai trận đủ cỡ, dài là cả tám boss đã bớt máu, chỉ trận cuối có hồi kết */
  const LIEN = { ngan: ["cua", "rong"], dai: ["cua", "rong", "coc", "ly", "buom", "roi", "rua", "anh"] };
  const lien = (dai, i) => dai ? { ko: i < 7, so: { mau: i < 7 ? .5 : .7, dmg: .9 } } : {}, noi = (dai, i) => dai ? [1 + .5 * i, .22] : [1.8, .4];      // noi: [hệ số xếp hạng, phần máu được hồi]
  /** chương đã mở: chơi lần lượt từ Tý, xong hết chương trước mới mở chương sau, đủ mười hai mới mở hồi kết. Chương nào đã chơi dở từ trước thì vẫn mở. xong(D): số chặng đã qua */
  const moDuoc = (D, xong) => xong(D) > 0 || Object.values(DUONG).every(E => E.ket || (!D.ket && E.so >= D.so) || xong(E) >= E.chuong.length);
  const api = { moDuoc, CHUONG, TY, DUONG, PHIM, MO, HAU, KE, NGHE, /** những chương chưa xong còn chắn trước hồi kết */ conThieu: xong => Object.values(DUONG).filter(D => !D.ket && xong(D) < D.chuong.length), N, khoa, cap, giap, tran, LIEN, lien, noi };   if (typeof module !== "undefined") module.exports = api; else root.HHanh = api;
})(typeof self !== "undefined" ? self : this);
