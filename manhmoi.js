/* Trang Manh mối: bảy câu hỏi lớn của truyện. Mỗi manh mối mở ra sau khi thắng đúng chặng có nó, nên trang không kể trước điều gì.
   o: [chương, chặng đếm từ 1] theo DUONG trong hanhtrinh.js. giai: câu trả lời, mở ở chặng mà truyện nói ra. */
(function (root) {
  const CHU = typeof module !== "undefined" ? require("./chu.js") : root.HChu, EN = {};
  const _ = (vi, en) => { EN[vi] = en; return vi; }, m = (c, n, vi, en) => ({ o: [c, n], loi: _(vi, en) });
  const DS = [
    { id: "giu", hoi: _("Ai giữ trời lại?", "Who held back the sky?"), manh: [
      m("ty", 3, "Tý gặm mất tên một người bạn trong sổ Trời, rồi nhất định không chịu nói đó là ai.", "Ty chewed a friend's name out of Heaven's Ledger and refuses to say whose."),
      m("suu", 3, "Có người xin Sửu cõng hạt sao đi vòng cho chậm lại.", "Someone asked Suu to take the long way round with the star seed."),
      m("dan", 2, "Đêm ấy có người đứng sau lưng Dần, ôm hạt sao, run lắm.", "That night someone stood behind Dan, hugging the star seed and shaking.")],
      giai: m("thin", 3, "Mèo Mặc Liên. Nó khóc, xin rồng kéo mây che trời cho đêm dài thêm.", "Ink Lotus, the cat. It cried and begged the dragon to cover the sky so the night would last.") },
    { id: "bao", hoi: _("Ai báo Trời?", "Who told Heaven?"), manh: [
      m("ty", 3, "Cuối sổ còn một dòng mẻ: \"T... báo Trời\". Tý gắt: dấu nặng chứ!", "The Ledger's last line is chipped: \"T... told Heaven\". Not that one, Ty snaps. The other one!"),
      m("ti", 1, "Sổ ghi rắn đã biệt tích, mà dưới tấm khăn của dì Sáu bán bùa lại là một con rắn.", "The Ledger says the snake is missing, yet under Auntie Six's scarf there is a snake.")],
      giai: m("ti", 3, "Tỵ, con rắn. Nó nhận giữa chợ. Tên Tý với tên Tỵ chỉ khác nhau cái dấu.", "Ty the Snake, who owned up in the middle of the market. The rat and the snake are both called Ty.") },
    { id: "vi", hoi: _("Vì sao hạt sao không được thả ra?", "Why was the star seed never let go?"), manh: [
      m("mao", 6, "Có chiếc đèn vẽ chú mèo mực, đề tên bà Sen. Mặc Liên không nhớ bà là ai.", "One lantern shows an ink cat and is signed Granny Lotus. Ink Lotus can't remember who she is."),
      m("ti", 3, "Mèo kể hết cho Tỵ nghe. Tỵ đáp: vậy là giữ, không phải là thương.", "The cat told Ty the Snake everything. The snake answered: that is keeping, not loving."),
      m("mui", 3, "Mùi hỏi việc này có hại ai không. Mèo im.", "Mui asked whether this would hurt anyone. The cat said nothing."),
      m("dau", 3, "Dậu khóc: gáy là bà Sen đi mất.", "Dau wept: one crow, and Granny Lotus would be gone."),
      m("tuat", 3, "Đêm đó mèo ôm hộp bánh xuống trần, nói về thăm bà Sen một lát.", "That night the cat carried a box of cakes down to earth, off to see Granny Lotus for a while.")],
      giai: m("ket", 2, "Trời sáng là bà Sen mất. Mèo thương bà nên không nỡ thả hạt sao.", "When morning came, Granny Lotus would die. The cat loved her and could not let the star seed go.") },
    { id: "tu", hoi: _("Chỗ thứ tư là của ai?", "Whose is the fourth seat?"), manh: [
      m("dan", 3, "Thiên Lôi lật sổ: con thứ tư khai rồi. Con thỏ.", "The Thunder God checks his book: the fourth has testified. The rabbit."),
      m("mao", 4, "Vở có mười hai vai, chú Tễu chỉ xướng tên mười một.", "The play has twelve roles. Teu only calls out eleven names."),
      m("mao", 8, "Tám mảnh sao đã về nụ sen, mà cánh thứ tư vẫn khép.", "All eight shards are back in the lotus bud, yet the fourth petal stays shut."),
      m("than", 3, "Lúc điểm danh, tới tên thứ tư thì Thân kêu giùm một tiếng. Cả sân cười.", "At roll call Than answered for the fourth name. The whole yard laughed."),
      m("hoi", 3, "Giữa phiên xử, Trời hỏi chỗ thứ tư của ai. Thỏ Ngọc bước ra: chỗ đó của tôi.", "At the trial, Heaven asked whose the fourth seat was. Jade Rabbit stepped up: mine.")],
      giai: m("ket", 6, "Của mèo. Thỏ Ngọc nhận thay, nên sổ Trời giờ ghi hai cái tên nằm cạnh nhau: Mèo, Thỏ.", "The cat's. Jade Rabbit took the blame, so the Ledger now holds two names side by side: Cat, Rabbit.") },
    { id: "chuong", hoi: _("Ai đánh tiếng chuông đêm đó?", "Who rang the bell that night?"), manh: [
      m("suu", 3, "Ngôi chùa giữa hồ đánh một tiếng chuông. Trong chùa có người thắp đèn.", "The temple on the lake rings once. Someone in there keeps a lamp lit."),
      m("mao", 3, "Đèn quanh hồ tắt hết, trừ ngọn đèn của bà Sen trên chùa.", "Every lamp around the lake went out except Granny Lotus's, up in the temple."),
      m("mao", 7, "Giáp Uyên nghe chuông đánh một tiếng, rồi có gì êm lắm rơi trúng lưng.", "Abyss Shell heard the bell ring once, then something very soft landed on its back.")],
      giai: m("ket", 2, "Bà Sen. Chiều nào bà cũng đánh một tiếng gọi mèo về. Mèo nghe, hai tay mở ra, hạt sao rơi.", "Granny Lotus. Every evening she rang once to call the cat home. The cat heard, its paws opened, and the star seed fell.") },
    { id: "khan", hoi: _("Người trùm khăn đi đâu?", "Where did the one in the scarf go?"), manh: [
      m("ti", 2, "Chằn Tinh nói với rắn: chị thay bao nhiêu lớp da, lớp nào cũng ngó về phía cái chùa.", "The Great Python tells the snake: however many skins you shed, every one of them looks toward the temple."),
      m("ti", 3, "Tối đó rắn tới một ngôi chùa, có người mở cửa. Đoạn sau rắn không cho xem.", "That evening the snake went to a temple and someone opened the door. It won't show the rest."),
      m("hoi", 3, "Sau khi mèo về, một người trùm khăn đi qua cổng, đặt ngón tay lên môi.", "After the cat came back, someone in a scarf passed the gate with a finger to their lips.")],
      giai: m("ket", 6, "Rắn tới kể hết cho bà Sen. Chính bà nhờ rắn đi báo Trời, rồi dặn đừng kể cho mèo nghe.", "The snake told Granny Lotus everything. She was the one who sent it to tell Heaven, and asked it never to tell the cat.") },
    { id: "bacmo", hoi: _("Bác Mõ là ai?", "Who is the old watchman?"), manh: [
      m("ty", 2, "Bác gõ bốn tiếng mõ rồi đi. Ông gác cống tựa tường ngủ, gọi hoài không dậy.", "He knocked four times and left. The drain keeper fell asleep against the wall, and no one can wake him."),
      m("tuat", 2, "Con chó chưa từng sủa ai bỗng dựng lông. Bác Mõ không có mùi gì hết.", "The dog has never barked at anyone, yet its fur stood up. The old watchman has no smell at all."),
      m("hoi", 3, "Dưới lớp áo tơi của bác không có người. Chỉ có một khoảng tối và một vầng trăng nằm ngang ngực.", "There is no one under his straw cloak. Only a patch of dark, and a moon lying across its chest.")],
      giai: m("ket", 1, "Vô Canh, người gác hạt sao đầu tiên. Hắn giữ hạt sao không thả nên bị nhốt dưới đáy hồ.", "Hourless, the first keeper of the star seed. He would not let it go, so he was locked under the lake.") }];
  _("Manh mối", "Clues"); _("Sự thật", "The truth"); _("Manh mối mới", "New clue");
  _("Đi Hành trình để tìm manh mối.", "Play the Journey to find clues.");
  const khoa = o => o.o[0] + "." + o.o[1], tat = DS.flatMap(q => [...q.manh, q.giai]);
  /** co(chương, chặng): chặng đó đã thắng chưa */
  const api = { DS, khoa, tong: tat.length, dem: co => tat.filter(x => co(...x.o)).length, o: (c, n) => tat.filter(x => x.o[0] === c && x.o[1] === n),
    /** câu hỏi hiện ra khi có manh mối đầu tiên, hoặc khi đã biết câu trả lời */
    xem: co => DS.map(q => { const manh = q.manh.filter(x => co(...x.o)), ro = co(...q.giai.o), con = [...q.manh, q.giai].filter(x => !co(...x.o)); return { q, mo: !!manh.length || ro, manh, ro, con }; }) };
  Object.assign(CHU.EN, EN);
  if (typeof module !== "undefined") module.exports = api; else root.HManhMoi = api;
})(typeof self !== "undefined" ? self : this);
