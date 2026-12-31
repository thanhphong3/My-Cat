/* Journey: in each chapter the player plays a zodiac animal setting right its own mistake; chapters split into stages, and each stage won teaches more.
   Chapter 1 is the Rat (three stages), chapter 4 is Ink Lotus (eight stages, gentler first stage since the cat has few moves). The twelve animals are listed in characters.js.
   mo: stage rewards: move (id in moves.js), ultimate level, stone shell, fur, lotus petal. so: boss HP and damage multipliers.
   Never touches the screen, so it can be tested with node. */
(function (root) {
  const ZODIAC = typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2;      // the ten chapters in the zodiac/ folder
  const CHAPTERS = [
    { foe: "toad", intro2: { move_: "slam" }, ledger: { color_: .66, dmg: .75 },
      previous: ["Đêm rằm tháng Tám, một hạt sao rơi xuống hồ sen rồi vỡ làm tám mảnh. Ai nhặt được mảnh nào thì mê mẩn mảnh ấy, quên cả việc của mình.", "Cóc Tía giữ mảnh thứ nhất. Từ lúc ấy trời không mưa nữa, mà trăng thì cứ tròn mãi."],
      depth_: ["Cóc Tía nhả mảnh sao ra, ngượng nghịu nghiến răng ba tiếng. Trời đổ mưa.", "Mưa một chốc lại tạnh. Cậu càu nhàu: rồng trên kia đi đâu hết rồi? Rồi cậu chỉ cho Mặc Liên cách lao từ trên cao xuống."] },
    { foe: "ly", intro2: { move_: "dash2" }, ledger: { color_: .72, dmg: .8 },
      previous: ["Mưa xuống, nước hồ dâng. Kim Lý nuốt luôn mảnh thứ hai.", "Nó tin rằng trong bụng có ánh sao thì khỏi cần vượt vũ môn cũng hoá được rồng."],
      depth_: ["Kim Lý bơi một vòng quanh chân mèo. Muốn hoá rồng thì phải tự mình nhảy thôi.", "Nó chỉ cho Mặc Liên cách lướt trên mặt nước, rồi hỏi sao trên trán mèo lại có năm chấm sáng. Mặc Liên cũng không biết."] },
    { foe: "moth", intro2: { move_: "dive" }, ledger: { color_: .78, dmg: .85 },
      previous: ["Đèn quanh hồ tắt từng ngọn một, chỉ còn ô cửa trên chùa là vẫn sáng.", "Dạ Điệp mang mảnh thứ ba. Nó thức chờ trời sáng để đi ngủ, chờ lâu quá hoá đói, càng nuốt đèn lại càng đói."],
      depth_: ["Đèn sáng lại. Dạ Điệp đậu lên tai mèo, nhẹ như không.", "Nó bảo: né xong mới là lúc vuốt sắc nhất. Còn ngọn đèn trên chùa thì nó không nỡ nuốt."] },
    { foe: "puppet", intro2: { move_: "counterHit2" }, ledger: { color_: .84, dmg: .9 },
      previous: ["Tiếng trống nổi lên giữa hồ mà chẳng có ai ngồi xem.", "Chú Tễu giấu mảnh thứ tư trong bụng gỗ, diễn mãi vở mười hai người bạn mà không chịu hạ màn."],
      depth_: ["Chú Tễu cúi chào rồi trao mảnh sao. Vở có mười hai vai, chú chỉ xướng tên mười một.", "Chú dạy mèo nghe trống: đúng nhịp thì đòn nào cũng trả lại được."] },
    { foe: "turtle", intro2: { cap: 2 }, ledger: { color_: .9, dmg: .95 },
      previous: ["Gươm thần trả về hồ đã lâu, Kim Quy canh giữ cũng đã lâu.", "Từ khi có mảnh thứ năm, nó nhìn ai cũng ra kẻ trộm gươm."],
      depth_: ["Kim Quy thả gươm xuống đáy hồ, thôi không canh nữa. Nó dặn: bao giờ cần lên trời thì xuống đây mà lấy.", "Nó chỉ cho Mặc Liên cách nén nộ tới vạch thứ hai."] },
    { foe: "lanternDragon", intro2: { cap: 3 }, ledger: { color_: .95, dmg: 1 },
      previous: ["Những chiếc đèn rước trăng đêm ấy bị bỏ quên, kết lại thành một con rồng.", "Mảnh thứ sáu là chút lửa đầu tiên sưởi ấm nó sau bao nhiêu mùa trăng."],
      depth_: ["Mặc Liên thắp lại từng chiếc đèn. Có một chiếc ai đó vẽ chú mèo mực, cổ đeo vòng cánh sen.", "Đăng Long trả lại mảnh sao, còn chia cho mèo một đốm lửa, đủ để nén nộ tới vạch thứ ba."] },
    { foe: "crab", intro2: { armor: 1 }, ledger: { color_: 1, dmg: 1 },
      previous: ["Mảnh thứ bảy chìm xuống tận đáy và rơi trúng Giáp Uyên.", "Cụ nằm đè lên một chỗ dưới đáy hồ, mấy trăm năm nay chưa ai dám gọi cụ dậy."],
      depth_: ["Giáp Uyên ngáp một cái, hỏi trời sáng chưa, rồi nằm lại đúng chỗ cũ.", "Cụ cho mèo một mẩu mai cứng như đá. Đêm ấy cụ chỉ nghe chuông chùa đánh một tiếng, rồi có gì êm lắm rơi trúng lưng."] },
    { foe: "moonshade", intro2: { long: "star2" }, ledger: { color_: 1.2, dmg: 1.1 },
      previous: ["Mặt nước không còn soi thấy Mặc Liên nữa. Cái bóng đã bước ra ngoài, tay cầm mảnh cuối cùng.", "Nó mấp máy miệng mà không ra tiếng. Nó chỉ muốn một lần được đứng ở chỗ sáng."],
      depth_: ["Mặc Liên không giằng lấy mảnh sao. Mèo ngồi xuống cạnh cái bóng, cả hai cùng nhìn nó sáng.", "Giữa hồ mọc lên một nụ sen mười hai cánh, trong nhuỵ có tám chấm sáng. Trời vẫn chưa sáng, mà xa xa đã có tiếng vó ngựa."] }];
  /* Rat (Tý) chapter: the rat gnawed a line out of Heaven's ledger. Its sentence is to tell the truth and not be believed */
  const RAT_WAVES = [
    { foe: "shard", intro2: { cap: 1 }, ledger: { color_: 1, dmg: .8 },
      previous: ["Tý gặm mất một dòng trong sổ Trời, bị đày xuống kinh thành chuột dưới gốc đa. Án của nó: nói thật mà không ai tin.", "Mười hai mảnh sổ rơi theo, vương khắp phố. Tý bảo sắp có bàn tay gỗ thò xuống giành. Cả phố cười ồ."],
      depth_: ["Bàn tay gỗ rụt lên. Tý ghép đủ mười hai mảnh, ở giữa vẫn thủng một lỗ, vừa khít hai cái răng của nó.", "Người lớn bảo nó gặp may. Chỉ có lũ chuột con lẽo đẽo theo sau. Nó huýt một tiếng, cả đàn chạy tới."] },
    { foe: "pants", intro2: { cap: 2 }, ledger: { color_: 1, dmg: .9 },
      previous: ["Phố có đám cưới. Lệ cũ là phải dâng lễ cho Quan Mèo thì kiệu dâu mới được đi qua.", "Tý áp tai vào bụng quan, nghe rỗng không. Nó bảo đấy chỉ là con mèo gỗ. Chẳng ai buồn quay lại."],
      depth_: ["Quan Mèo đổ kềnh. Trong bụng gỗ còn nguyên lễ vật của bao nhiêu đám cưới, chưa ai ăn miếng nào.", "Cô dâu cúi chào Tý. Đàn chuột con giờ đông kín phố. Vậy mà hỏi ai làm đổ quan, cả phố vẫn bảo: chắc tại gió."] },
    { foe: "ledger", intro2: { lotusPower: 1 }, ledger: { color_: 1, dmg: 1 },
      previous: ["Mười hai mảnh tự ghép lại. Cuốn sổ mở mắt, đòi Tý nhả ra dòng chữ nó đã nuốt.", "Sổ viết lên mặt nước: đứng trong vòng đỏ là chết. Tý nhìn một cái là biết sổ đang nói dối."],
      depth_: ["Cuốn sổ khép lại, chừa đúng một lỗ thủng. Tên người bạn thì Tý không nói, có ai tin nó cũng không nói.", "Cuối sổ còn một dòng mẻ: T... báo Trời. Cả phố quay sang nhìn Tý. Nó gắt: dấu nặng chứ!"] }];
  /* Lines shown per shot of the chapter's ending cutscene, same timing as MOC in rat_finale3d.js: [from second, to second, line, 1 if spoken by a character] */
  const PHIM = { ledger: { overreach: 29, lines: [
    [.5, 4.0, "Trả đây. Dòng cuối cùng.", 1], [4.6, 9.2, "Tý vá lại từng mảnh. Vá xong hết, chừa đúng một lỗ."],
    [9.8, 13.9, "Tao gặm đấy. Có tên bạn tao trong đó.", 1], [14.5, 16.9, "Cả phố im thin thít. Rồi một đứa bé bước ra."], [17.2, 18.9, "Con tin.", 1],
    [19.8, 24.1, "Cánh sen thứ nhất nở. Còn mười một cánh nữa."], [24.8, 26.7, "Bạn chú là ai?", 1], [27.0, 28.8, "Để nó tự kể.", 1]] } };
  /* Lines for the pre-battle cutscenes, one per opponent. milestone: start of each shot and end of the cutscene, boss_intros.js stages by these marks; lines: as in PHIM */
  const INTRO = {
    toad: { milestone: [0, 4.6, 8.4, 12.4, 17], lines: [[0.5, 4.3, "Đêm rằm, một hạt sao rơi xuống hồ sen rồi vỡ làm tám mảnh."], [4.9, 8.1, "Cóc Tía nghiến răng gọi mưa. Được dăm giọt, trời lại nín."], [8.8, 12, "Sáng thế này, chắc là sấm rơi ra.", 1], [13, 16.7, "Của ta. Ai đụng vào, ta kêu cho sập trời.", 1]] },
    ly: { milestone: [0, 4.4, 8.3, 12.2, 16.6], lines: [[0.5, 4.1, "Ba trăm lần Kim Lý nhảy qua vũ môn. Ba trăm lần rơi xuống."], [4.8, 8, "Rồi có một đốm sáng trôi ngang qua mũi nó."], [8.9, 12, "Nuốt ánh sáng vào bụng thì cần gì phải nhảy nữa?", 1], [12.6, 16.3, "Từ đó nó quay lưng lại với cái cổng, ngồi chờ mình hoá rồng."]] },
    moth: { milestone: [0, 4.4, 8.4, 12.4, 17.2], lines: [[0.5, 4.1, "Dạ Điệp thức chờ trời sáng để đi ngủ. Chờ mãi."], [4.9, 8, "Đói quá. Uống một ngọn đèn thôi.", 1], [8.8, 12.1, "Một ngọn, rồi một ngọn nữa. Quanh hồ tối dần."], [12.7, 14.6, "Chỉ ngọn đèn trên chùa là nó chừa lại."], [15, 17, "Còn một ngọn nữa kìa.", 1]] },
    puppet: { milestone: [0, 4.4, 9.8, 13.8, 18], lines: [[0.5, 4.1, "Trống hội nổi lên giữa hồ. Chẳng có ai ngồi xem."], [5, 9.4, "Chú Tễu diễn mãi vở mười hai người bạn, hết lượt này sang lượt khác."], [10.3, 13.5, "Diễn thêm một lượt nữa thôi.", 1], [14.9, 17.6, "A, có khách!", 1]] },
    turtle: { milestone: [0, 4.4, 8.2, 12.4, 16.8], lines: [[0.5, 4.1, "Gươm thần trả về hồ đã lâu. Kim Quy nằm canh từ dạo ấy."], [5.6, 8, "Mảnh sao thứ năm rơi trúng chuôi gươm."], [8.7, 12.1, "Từ đó, gợn nước nào nghe cũng giống bước chân kẻ trộm."], [13.4, 16.4, "Lại thêm một đứa nữa.", 1]] },
    lanternDragon: { milestone: [0, 4.6, 8.2, 12.4, 17], lines: [[0.5, 4.3, "Rước trăng xong, người ta về cả. Những chiếc đèn ở lại trên mặt nước."], [5, 8, "Một mảnh sao rơi vào giữa đám đèn nguội."], [8.6, 12.1, "Ngọn này gọi ngọn kia dậy, níu lấy nhau cho đỡ lạnh."], [13.6, 16.7, "Đừng bỏ bọn ta lại.", 1]] },
    crab: { milestone: [0, 4.4, 8.6, 12.6, 17], lines: [[0.5, 4.1, "Mảnh sao thứ bảy chìm lâu lắm, chìm mãi xuống tận đáy hồ."], [5.2, 8.3, "Nó gõ trúng một tấm mai, nghe đánh cốc."], [9, 12.2, "Mấy trăm năm rồi mới có người gọi cụ dậy."], [13.8, 16.7, "Đứa nào gõ cửa nhà ta?", 1]] },
    moonshade: { milestone: [0, 4.4, 8.4, 12.4, 17], lines: [[0.5, 4.1, "Mặc Liên cúi xuống nước. Không có ai nhìn lại."], [4.9, 8.1, "Cái bóng đã đứng dậy, bước ra khỏi mặt hồ."], [9, 12.1, "Nó mấp máy miệng, mà không ra tiếng nào."], [13, 16.7, "Nó chỉ muốn một lần được đứng ở chỗ sáng."]] },
    shard: { milestone: [0, 4.4, 8.8, 11.6, 16], lines: [[0.5, 4.1, "Mười hai mảnh sổ Trời rơi xuống kinh thành chuột, vương khắp phố."], [5.1, 8.5, "Có bàn tay gỗ sắp thò xuống giành đấy! Tao nói thật!", 1], [9, 11.4, "Xạo!", 1], [13.8, 15.8, "Tao nói rồi mà!", 1]] },
    pants: { milestone: [0, 4.4, 8.4, 12.6, 16.8], lines: [[0.5, 4.1, "Phố có đám cưới. Muốn rước dâu qua thì phải dâng lễ cho Quan Mèo."], [4.9, 8.1, "Bao nhiêu hòm lễ cũng chui vào bụng quan, chưa nghe quan khen ngon lần nào."], [9.7, 12.4, "Bụng rỗng không. Đấy là con mèo gỗ!", 1], [12.8, 14.9, "Chẳng ai quay lại. Chỉ có quan là nhìn xuống."]] },
    ledger: { milestone: [0, 4.4, 8, 11.4, 15.8], lines: [[0.5, 4, "Mười hai mảnh giấy tự tìm về với nhau."], [5.2, 7.7, "Thiếu một dòng.", 1], [8.5, 11, "Tao nuốt mất rồi.", 1], [12.4, 15.5, "Vậy thì nhả ra.", 1]] } };
  /* Lines for each opponent's ending cutscene (boss_endings.js), written like INTRO. Heaven's ledger has its chapter ending cutscene in PHIM */
  const OUTRO = {
    toad: { milestone: [0, 4.8, 9, 13.6], lines: [[0.5, 4.4, "Cóc Tía nhả mảnh sao ra, ngượng nghịu nghiến răng ba tiếng."], [5.6, 8.4, "Lần này thì mưa thật."], [10, 12.6, "Rồng trên kia đi đâu hết rồi?", 1]] },
    ly: { milestone: [0, 4.4, 8.8, 13.2], lines: [[0.5, 4, "Kim Lý trả lại mảnh sao, bụng nhẹ tênh."], [4.9, 8.3, "Rồi nó quay lại nhảy lần thứ ba trăm lẻ một."], [9.5, 12.8, "Vẫn là cá. Nhưng là con cá đã ở bên kia cổng."]] },
    moth: { milestone: [0, 4.6, 8.8, 13.6], lines: [[0.5, 4.2, "Dạ Điệp trả lại từng ngọn đèn một."], [6.4, 8.6, "Nó đậu lên đầu mèo, nhẹ như không."], [9.8, 12.4, "Bao giờ trời sáng thì gọi ta nhé.", 1]] },
    puppet: { milestone: [0, 4.8, 9, 14], lines: [[0.5, 4.4, "Vở diễn xong. Lần này có người ngồi xem đến hết."], [5.8, 8.6, "Cảm ơn khách đã ngồi lại.", 1], [9.6, 13.4, "Chú Tễu hạ màn, tắt đèn. Tiếng trống còn vọng một lúc lâu."]] },
    turtle: { milestone: [0, 4.8, 9.2, 14], lines: [[0.5, 4.4, "Kim Quy thả gươm xuống đáy hồ, thôi không canh nữa."], [5, 8.8, "Bao giờ cần lên trời thì xuống đây mà lấy.", 1], [10, 13.6, "Đêm ấy có tiếng bước chân đi qua. Nó vẫn ngủ ngon."]] },
    lanternDragon: { milestone: [0, 4.6, 9, 13.8], lines: [[0.5, 4.1, "Đăng Long cúi đầu, trả lại mảnh sao."], [5.2, 8.6, "Mặc Liên thắp lại từng chiếc đèn một."], [9.6, 13.3, "Có một chiếc vẽ chú mèo mực. Mặc Liên ngồi xuống cạnh nó."]] },
    crab: { milestone: [0, 4.4, 8.8, 13.4], lines: [[1.9, 4, "Trời sáng chưa?", 1], [4.8, 8.4, "Mặc Liên lắc đầu. Cụ bẻ cho mèo một mẩu mai."], [9.4, 12.8, "Rồi cụ nằm lại đúng chỗ cũ, ngủ tiếp."]] },
    moonshade: { milestone: [0, 4.8, 9.6, 14.8, 20.6], lines: [[0.6, 4.4, "Mặc Liên không giằng lấy mảnh sao. Mèo ngồi xuống bên cạnh."], [5.4, 9, "Lần đầu tiên, cái bóng được ngồi ở chỗ sáng."], [10.2, 14.4, "Tám mảnh gom về một chỗ. Giữa hồ mọc lên một nụ sen mười hai cánh."], [15.6, 19.8, "Trời vẫn chưa sáng, mà xa xa đã có tiếng vó ngựa."]] },
    shard: { milestone: [0, 4.4, 9, 14.2], lines: [[0.5, 4, "Bàn tay gỗ rụt lên, bỏ lại đủ mười hai mảnh."], [5, 8.7, "Ghép xong vẫn thủng một lỗ, vừa khít hai cái răng của Tý."], [9.3, 10.9, "Nó gặp may thôi!", 1], [11.3, 13.9, "Chỉ có lũ chuột con là lẽo đẽo theo sau."]] },
    pants: { milestone: [0, 4.6, 9, 14.2], lines: [[0.5, 4.2, "Quan Mèo đổ kềnh. Lễ vật của bao nhiêu đám cưới lăn ra khắp phố."], [5, 8.6, "Đám cưới đi qua, khỏi phải dâng gì cho ai."], [9.3, 10.4, "Ai làm đổ quan thế?", 1], [10.5, 11.2, "Tao!", 1], [11.6, 13, "Chắc tại gió.", 1]] } };
  for (const id of ZODIAC.co()) { const c = ZODIAC.CHAPTERS[id]; Object.assign(INTRO, c.intro2); Object.assign(OUTRO, c.outro, c.movie); }
  const FINALE = ZODIAC.FINALE, STORY = FINALE ? (typeof module !== "undefined" ? require("./story_films.js") : root.HStoryFilms).STORY : {};      // STORY: long cutscenes retelling that night, written like INTRO; keys are zodiac ids, plus ket1 and ket2
  if (FINALE) { Object.assign(INTRO, FINALE.intro_); Object.assign(OUTRO, FINALE.after_); }
  for (const B of [INTRO, OUTRO, PHIM, STORY]) for (const q in B) if (B[q].milestone) B[q].overreach = B[q].milestone[B[q].milestone.length - 1];
  /* The Rat hears the next attack and is always right. don: what it announces; banter: the whole street's reply, less sure in later phases */
  const LISTEN = { attack_: {
    shard: { stomp: "Nó sắp đập xuống!", streak2: "Nó sắp vét ngang!", lanternFall: "Đèn sắp rụng!", swoop: "Nó sắp chụp liền mấy phát!" },
    pants: { hideAll2: "Nó sắp tát!", shatter: "Nó sắp vồ!", style_: "Kiệu sắp húc tới!", indoors: "Nó sắp gõ bụng!", hide: "Nó sắp mở bụng ra ăn!", firework: "Pháo cưới sắp nổ!" },
    ledger: { moonPin: "Nó sắp quạt giấy!", hide: "Nó sắp đóng dấu!", difficulty: "Nó sắp vẩy mực!", gap: "Nó sắp gập bìa!", dual2: "Nó sắp nói dối!", pageWhirl: "Giấy sắp cuốn thành lốc!" } },
    banter: [["Xạo!", "Lại bịa!", "Ai mà tin!", "Nói điêu!"], ["Trùng hợp thôi!", "Hên xui!", "Đoán mò!"], ["Ơ…", "Đúng thật à?", "Hay là…"]], depth_: "Tao nói rồi mà!" };
  /* Playable chapters. id matches the id in ZODIAC (characters.js); xong, choose: save keys for progress and selected stage; cap0: starting ultimate level */
  let ROADS = { rat: { id: "rat", ledger: 1, name_: "Tý", role_: "rat2", cap0: 0, bell: RAT_WAVES, rush: "rat2.rush", choose: "rat2.stage", ko: true }, feline: { id: "feline", ledger: 4, name_: "Mặc Liên", role_: "cat2", cap0: 1, bell: CHAPTERS, rush: "journey.rush", choose: "journey.bell", ko: false } };
  for (const id of ZODIAC.co()) { const c = ZODIAC.CHAPTERS[id], ledger = ZODIAC.IDS.indexOf(id) + (id === "ox" || id === "tiger" ? 2 : 3); ROADS[id] = { id, ledger, name_: c.name_, role_: c.role_, cap0: 0, bell: c.bell, rush: id + ".rush", choose: id + ".stage", ko: true }; }
  ROADS = Object.fromEntries(Object.entries(ROADS).sort((a, b) => a[1].ledger - b[1].ledger)); if (FINALE) ROADS.finale = { id: "finale", ledger: "✦", name_: FINALE.name_, role_: "cat2", cap0: 3, bell: FINALE.bell, rush: "finale.rush", choose: "finale.stage", ko: true, finale: true }; /* finale, unlocked once the other twelve chapters are done */ const N = CHAPTERS.length, isUnlocked = (n, f, D) => D.bell.slice(0, n).some(f), CAT_J = ROADS.feline;
  /** moves not yet learned after n stages of a chapter; with no chapter given, it's the cat's */
  const lock_ = (n, D = CAT_J) => D.bell.slice(n).filter(c => c.intro2.move_).map(c => c.intro2.move_), cap = (n, D = CAT_J) => Math.max(D.cap0, ...D.bell.slice(0, n).map(c => c.intro2.cap || D.cap0)), armor = (n, D = CAT_J) => isUnlocked(n, c => c.intro2.armor, D);
  /** Arena options when fighting stage i with n stages done. Any character you play has all moves and all three ultimate levels from the first stage */
  const fight2 = (i, n, D = CAT_J) => ({ lock_: [], cap: 3, armor: D.bell.some(c => c.intro2.armor), ledger: D.bell[i].ledger, role_: D.role_, ko: D.ko, solve: !!D.finale || n >= D.bell.length });
  /* Boss Rush: short is two full-strength fights, long is all eight bosses with reduced HP, only the last has a finale */
  const COMBO = { short: ["crab", "lanternDragon"], overreach: ["crab", "lanternDragon", "toad", "ly", "moth", "puppet", "turtle", "moonshade"] };
  const chain2 = (overreach, i) => overreach ? { ko: i < 7, ledger: { color_: i < 7 ? .5 : .7, dmg: .9 } } : {}, say = (overreach, i) => overreach ? [1 + .5 * i, .22] : [1.8, .4];      // say: [ranking factor, HP fraction restored]
  /** unlocked chapters: played in order from the Rat, finish all previous to open the next, all twelve to open the finale. A chapter already started earlier stays open. rush(D): stages passed */
  const canOpen = (D, rush) => rush(D) > 0 || Object.values(ROADS).every(E => E.finale || (!D.finale && E.ledger >= D.ledger) || rush(E) >= E.bell.length);
  const api = { canOpen, CHAPTERS, RAT_WAVES, ROADS, PHIM, INTRO, OUTRO, STORY, LISTEN, /** unfinished chapters still blocking the finale */ conThieu: rush => Object.values(ROADS).filter(D => !D.finale && rush(D) < D.bell.length), N, lock_, cap, armor, fight2, COMBO, chain2, say };   if (typeof module !== "undefined") module.exports = api; else root.HJourney = api;
})(typeof self !== "undefined" ? self : this);
