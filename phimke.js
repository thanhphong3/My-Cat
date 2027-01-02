/* Phim dài: cùng một ngày một đêm, mỗi phim nhìn qua mắt một con giáp. Mốc cảnh, lời và giây của tiếng chuông; hình nằm ở phimke3d.js.
   moc: giây bắt đầu từng cảnh, số cuối là hết phim. loi: [từ, tới, câu, 1 nếu là lời nói]. Mỗi phim đúng một tiếng chuông, trừ phim của mèo và phim rắn không cho xem hết. */
(function (root) {
const en = {}, _ = (a, b, vi, e, n) => { en[vi] = e; return n ? [a, b, vi, 1] : [a, b, vi]; };
const KE = {
  ty: { moc: [0, 5.5, 11, 17, 23, 27.5, 31], chuong: 23.8, loi: [
    _(.6, 4.8, "Nửa đêm, thư viện của Trời. Chuột đọc sổ như đọc truyện tranh.", "Midnight in Heaven's library. The mouse reads the ledger like a comic."),
    _(6.0, 10.4, "Tao đọc trong sổ thấy cái này. Mày phải bình tĩnh.", "I read something in the ledger. You need to stay calm.", 1),
    _(11.6, 14.0, "... giữ trời lại.", "... held back the sky.", 1), _(14.3, 16.8, "Nó cắn. Giấy đắng, mực đen cả mồm.", "It bites. Bitter paper, a mouth full of ink."),
    _(17.3, 19.4, "Ngươi có biết ai báo Trời không?", "Do you know who told Heaven?", 1), _(19.9, 22.8, "Nó nhận rồi kìa! Không, dấu nặng! Dấu nặng ấy!", "He confessed! No, the other Ty! The OTHER Ty!", 1),
    _(24.7, 27.2, "Cạch! Tưởng bẫy sập, nó co rúm người.", "Clack! It hears a trap snap shut and curls up."), _(27.9, 30.6, "Trong mồm vẫn ngậm mẩu giấy có tên bạn.", "The scrap with a friend's name is still in its mouth.")] },
  suu: { moc: [0, 5, 10.5, 16, 21, 27, 31], chuong: 21.8, loi: [
    _(.5, 4.7, "Chuyện con trâu nhận hạt sao trên lưng, ấm quá, kêu ụm bò.", "Here is the ox with a star seed on its back. So warm that it moos."),
    _(5.8, 8.4, "Mình đi vòng cho mát nha.", "Let's take the long way. It's cooler.", 1),
    _(11, 15.6, "Hồi nhỏ tui lạc mẹ. Nghe chuông đồng thì chạy theo, tới nơi thì tiếng tắt.", "I lost my mother once. I ran after a cowbell, and when I got there it stopped.", 1),
    _(16.4, 20.6, "Cọp nhận hạt sao trễ nửa canh. Trâu tự hào: mình đi chậm thiệt giỏi.", "The tiger gets the seed half a watch late. The ox is proud of being so slow."),
    _(22.8, 24, "Mẹ!", "Mom!", 1), _(24.4, 26.6, "Một tiếng rồi thôi.", "It rings once, and no more.")] },
  dan: { moc: [0, 5, 11, 17, 22, 27.5, 31.5], chuong: 22.7, loi: [
    _(.5, 4.7, "Trước rạng sáng, năm con cọp bước ra khỏi tranh, nhập làm một.", "Before dawn, five tigers step out of the painting and become one."),
    _(7.4, 9.8, "Đứng sau lưng tao.", "Stand behind me.", 1),
    _(11.6, 16.4, "Trống trận nổi lên. Cọp một mình giữ một cầu thang.", "War drums. One tiger holds the whole stairway alone."),
    _(17.5, 21.6, "Thiên Lôi nhìn qua vai nó, thấy một cái bóng đang ôm mặt trời.", "The Thunder God looks past its shoulder. A shadow is hugging the sun."),
    _(23.6, 27.1, "Nghe như chiêng thợ săn. Nó quay phắt lại, gầm.", "It hears a hunter's gong. It whips around and roars."),
    _(28, 31.1, "Người nó vừa che chở lùi lại một bước.", "The one it was shielding takes a step back.")] },
  mao: { moc: [0, 10], loi: [] },
  thin: { moc: [0, 5.5, 11.5, 17, 22.5, 28, 32], chuong: 23.3, loi: [
    _(.8, 5, "Sáng rằm, một ngày trước. Rồng nằm phơi nắng, trêu Kim Lý tập nhảy.", "The morning before. The dragon sunbathes and teases Goldscale about its jumping."),
    _(6.2, 8.4, "Mèo khóc thật to.", "The cat is crying out loud."), _(8.8, 11.1, "Gì cũng được, gì cũng được!", "Anything you want, anything!", 1),
    _(12.1, 16.6, "Mây hình cá, mây hình bánh. Rồng định hỏi vì sao, rồi quên.", "Fish clouds, cake clouds. The dragon means to ask why, then forgets."),
    _(17.5, 22, "Rạng sáng, rồng kéo kín trời. Ai cũng tưởng đêm còn dài, ngủ tiếp.", "At dawn it covers the sky. Everyone thinks it is still night and sleeps on."),
    _(24.2, 27.6, "Sấm đầu mùa! Nó ngẩng lên mừng mưa.", "The first thunder of spring! It looks up, happy for rain."), _(28.5, 31.6, "Rồi thân nó rã ra thành sương.", "Then its body falls apart into mist.")] },
  ti: { moc: [0, 6.5, 14.5, 20, 23.5, 27], loi: [
    _(.5, 3.4, "Giờ Tỵ, đá nóng. Tiếng chợ át lời mèo.", "Midmorning, hot stone. The market drowns out the cat."), _(3.8, 6.2, "Vậy là giữ, không phải là thương.", "That is keeping, not loving.", 1),
    _(7.4, 11.4, "Nó đi xin từng người. Lần nào ta cũng đứng ở góc khuất.", "It went and begged them one by one. I was in a corner every time.", 1), _(11.8, 14.2, "Câu đó nghe không giống giọng cậu.", "Those words don't sound like yours.", 1),
    _(15.2, 18.6, "Tối, ta tới một ngôi chùa. Có người mở cửa.", "That night I went to a temple. Someone opened the door.", 1), _(20.6, 23, "Đoạn này ta không cho xem.", "I'm not showing you this part.", 1)] },
  ngo: { moc: [0, 5.5, 10, 15.5, 21.5, 27, 31], chuong: 22.3, loi: [
    _(.8, 5, "Trưa rằm. Mèo chạy theo dưới bụng ngựa, vì chỉ chỗ đó có bóng mát.", "Noon. The cat runs under the horse, the only shade there is."),
    _(6.6, 9.2, "Một quãng thôi à? Dễ ợt.", "Just a little way? Easy.", 1),
    _(10.6, 15, "Tối, nó tự đếm bước lùi: một, hai, ba. Vui như sắp làm bất ngờ cho ai.", "At night it practices backing up: one, two, three. Happy as a surprise."),
    _(16.1, 21, "Rạng sáng nó lùi xe một quãng. Rồi thêm một quãng, vì không ai bảo thôi.", "At dawn it backs the sun up a little. Then more, as no one says stop."),
    _(23.2, 26.7, "Tưởng lục lạc mình kêu. Nhìn xuống, cổ không đeo gì.", "It thinks that was its own bell. There is nothing around its neck."), _(27.4, 30.6, "Nó chạy, và không dừng được nữa.", "It bolts, and cannot stop anymore.")] },
  mui: { moc: [0, 5, 11, 16.5, 22, 28, 32], chuong: 22.8, loi: [
    _(.5, 4.6, "Xế chiều. Dê già ngồi giữa cầu Ngân Hà, gặm viền trời.", "Late afternoon. The old goat on the Milky Way bridge nibbles the sky's hem."),
    _(5.6, 8, "Việc này có hại ai không?", "Will this hurt anyone?", 1), _(8.4, 10.8, "Mèo im, liếc xuống vũng nước. Dê thở dài, gật.", "The cat eyes a puddle, says nothing. The goat nods."),
    _(11.8, 15.4, "Già rồi, chân đau. Qua sau đi.", "I'm old, my legs hurt. Come back later.", 1),
    _(17, 21.6, "Mặt dê ở lại, mắt dê muốn tránh. Sợi chỉ giữa thân căng ra.", "Its face stays, its eyes want to flee. The thread in its middle pulls tight."),
    _(23.7, 27.6, "Nghe như mõ gọi về chuồng. Nửa nó muốn về, nửa nó đã hứa.", "It hears the call back to the pen. Half wants to go. Half had promised.")] },
  than: { moc: [0, 5, 9.5, 16, 21.5, 27.5, 31.5], chuong: 22.3, loi: [
    _(.5, 4.5, "Chiều muộn. Một mình khỉ đóng đủ mười hai vai.", "Late in the day. One monkey plays all twelve parts."), _(5.8, 8.8, "Tối nay thôi. Tớ xuống trần một lúc.", "Just tonight. I'm going down for a while.", 1),
    _(9.9, 12.4, "Tý, có mặt! Sửu, có mặt! Dần, có mặt!", "Ty, here! Suu, here! Dan, here!", 1), _(12.8, 15.7, "Tới tên thứ tư, khỉ kêu một tiếng. Cả sân cười.", "At the fourth name the monkey meows. The whole yard laughs."),
    _(16.5, 21, "Rồi nó muốn nói một câu bình thường, mà không ra.", "Later it tries to say something normal, and cannot."),
    _(23.2, 27.1, "Nghe như có khỉ khác trả lời. Nó gọi lại, ra toàn giọng người khác.", "It hears another monkey. It calls back in everyone's voice but its own.")] },
  dau: { moc: [0, 5, 11, 16.5, 21.5, 27, 31], chuong: 22.3, loi: [
    _(.5, 4.6, "Chạng vạng. Gà đón hạt sao vừa khép, thổi phù phù cho nguội.", "Dusk. The rooster catches the closed seed and blows on it to cool it."),
    _(5.4, 6.9, "Mai khoan gáy.", "Don't crow tomorrow.", 1), _(7.2, 8.8, "Khoan tới chừng nào?", "Until when?", 1), _(9.1, 10.8, "Gà đánh rơi cái đèn.", "The rooster drops the lamp."),
    _(11.7, 15.8, "Rạng sáng. Cả thế giới ngước lên nóc nhà đợi.", "Dawn. The whole world looks up at the roof and waits."), _(17, 21, "Nó hít một hơi thật dài. Rồi ngậm miệng lại.", "It takes one long breath. Then closes its beak."),
    _(23.2, 26.7, "Nó nghe chính tiếng gáy mình đã nuốt.", "It hears the very crow it swallowed.")] },
  tuat: { moc: [0, 5, 10.5, 16.5, 22, 28, 32], chuong: 22.8, loi: [
    _(.5, 4.6, "Đầu đêm. Chó gác cổng Trời, vẫy đuôi với tất cả mọi người.", "Early night. The dog guards Heaven's gate and wags at everyone."),
    _(5.5, 7.6, "Tớ về thăm bà Sen một lát.", "I'm off to see Granny Lotus for a bit.", 1), _(8, 10.2, "Về mau nha. Tớ đợi.", "Hurry back. I'll wait.", 1),
    _(11.1, 16, "Nó ngồi. Nó ngồi thẳng. Nó gật gù, rồi lại ngồi thẳng.", "It sits. It sits up straight. It nods off, then sits up straight again."), _(18.2, 21, "Bạn tôi chưa về.", "My friend isn't back yet.", 1),
    _(23.7, 27.5, "Bạn về rồi! Nó nhìn ra đường. Không có ai.", "You're back! It looks down the road. No one is there.")] },
  hoi: { moc: [0, 5, 10, 16, 23, 29, 33], chuong: 23.8, loi: [
    _(.5, 4.6, "Khuya. Heo gác cổng ca hai: gối, chăn, khoai nướng.", "Late. The pig has second watch: pillow, blanket, baked yams."), _(5.4, 9.6, "Mèo đi qua, mắt sưng. Heo định hỏi, rồi thôi, nhắm mắt lại.", "The cat passes, eyes swollen. The pig almost asks, then shuts its eyes."),
    _(10.8, 15.4, "Một người trùm khăn đi qua, đặt ngón tay lên môi.", "Someone in a scarf goes by and puts a finger to their lips."),
    _(16.8, 19, "Đêm đó ngươi thấy gì?", "What did you see that night?", 1), _(19.6, 22, "Dạ... em ngủ.", "I... was asleep.", 1), _(24.7, 28.6, "Nghe như gõ máng gọi ăn. Lần đầu trong đời nó không thấy đói.", "It hears the feeding trough. For the first time ever, it isn't hungry.")] },
  ket1: { moc: [0, 6.5, 13, 17.1, 21.7, 25.6, 33.6, 39.6, 45.6, 52.1, 59.6], chuong: 46.4, loi: [
    _(3.4, 5.8, "Thành hoa rồi này.", "Look, you made flowers.", 1), _(7.2, 11.6, "Mỗi chiều bà đánh chuông một tiếng, mèo chạy về.", "Every evening Granny rings once, and the cat runs home."),
    _(13.6, 16.8, "Sổ Trời ghi rồi. Mặt trời mọc là bà Sen đi.", "It's in Heaven's Ledger. At sunrise, Granny Lotus dies.", 1), _(18, 20.9, "Giữ lại một đêm thôi.", "Just keep one night.", 1), _(21.9, 25.2, "Vậy thì đừng cho trời sáng nữa.", "Then don't let the morning come.", 1),
    _(26.6, 29.2, "Thêm một chút nữa thôi.", "Just a little longer.", 1), _(29.6, 33, "Gặp ai nó cũng xin câu đó, rồi dặn đừng kể.", "It asked every friend the same thing, and begged them not to tell."), _(35.6, 38.2, "Để mai con ăn.", "I'll eat it tomorrow.", 1),
    _(40.4, 44.8, "Hạt sao nóng rực trong tay. Bên dưới, cả thế giới đợi.", "The star seed burns in its paws. Below, the whole world waits."),
    _(47.2, 49.8, "Mặc Liên ơi, về thôi con.", "Ink Lotus, time to come home.", 1), _(50.1, 51.9, "Hai tay mở ra.", "Two paws open.")] },
  ket2: { moc: [0, 7.5, 15.5, 22, 28, 40], chuong: 22.9, loi: [
    _(1.6, 3.8, "Con là bạn nó à?", "Are you its friend?", 1), _(4.2, 7.2, "Dì Sáu nói hết. Bà ngồi im.", "Auntie Six tells her everything. Granny sits still."),
    _(8, 11.6, "Ngoài kia bao nhiêu người đợi trời sáng. Con đi báo Trời giùm bà.", "So many are waiting for morning. Go and tell Heaven for me.", 1), _(12, 15.2, "Còn con mèo để bà gọi nó về. Đừng kể nó nghe.", "I'll call the cat home myself. Don't tell it.", 1),
    _(16.2, 20.4, "Hai tay bà run. Dì đỡ cái dùi.", "Her hands shake. Auntie Six steadies the mallet."), _(24, 27.7, "Đất rung nhẹ như một nhịp tim.", "The ground trembles, like one heartbeat."),
    _(30.6, 34.6, "Bà dặn dì đừng nói. Dì giữ được tới giờ, dì mỏi rồi.", "She asked me not to tell. I've kept it this long. I'm tired.", 1), _(35.4, 39.2, "Trong gói giấy là miếng bánh thứ tám.", "Inside the paper is the eighth slice of cake.")] },
  /* bóng bàn tay trên vách, trong bụng con gấu: chiếu giữa Trận Rạng Đông */
  vocanh: { moc: [0, 9, 18, 27, 35, 45, 53], loi: [
    _(1.2, 4, "Con gấu nè! Nó to bằng trời.", "Look, a bear! It's as big as the sky.", 1), _(4.8, 8.6, "Ngoài cửa sổ là hạt sao. Ông gác nó một mình, đêm nào cũng vậy.", "Outside the window is the star seed. He guards it alone, every night."),
    _(10, 12.2, "Ông ơi, sáng chưa?", "Grandpa, is it morning yet?", 1), _(13, 16.6, "Chưa. Ngủ đi. Để ta gác cho.", "Not yet. Sleep. I'll keep watch.", 1),
    _(18.8, 22, "Sáng ra thì con bé không dậy nữa. Ông biết vậy.", "When morning comes, she won't wake up. He knows it."), _(25, 26.8, "Ông không gõ tiếng thứ năm.", "He doesn't strike the fifth."),
    _(28, 31, "Ông ơi, con muốn coi hoa mai nở.", "Grandpa, I want to see the mai blossoms.", 1), _(31.7, 34.6, "Hoa chỉ nở khi trời sáng.", "They only open in the morning."),
    _(35.8, 39.2, "Trời tới đòi. Ông nuốt hạt sao để khỏi phải đưa.", "Heaven came to collect. He swallowed the star seed."), _(40, 42.2, "Ta sẽ lấy lại.", "I will take it back.", 1),
    _(46, 48.6, "Ông ơi, con tên gì?", "Grandpa, what's my name?", 1)] },
};
{ const G = typeof module !== "undefined" ? require("./bacmo.js") : root.HBacGapL; if (G) { Object.assign(KE, G.KE); Object.assign(en, G.en); } }      // mười hai lần gặp Bác Mõ
const api = { KE, en }; if (typeof module !== "undefined") { module.exports = api; Object.assign(require("./chu.js").EN, en); } else { root.HPhimKe = api; Object.assign(root.HChu.EN, en); }
})(typeof self !== "undefined" ? self : this);
