/* Nhạc riêng cho từng đối thủ, nhạc màn chính và tiếng gầm riêng cho năm con, tổng hợp hoàn toàn bằng phép tính, không cần tệp âm thanh nào.
   Mỗi bài có ba lớp cùng độ dài, chạy khớp nhau: [0] nền, [1] thêm vào từ giai đoạn 2, [2] thêm vào ở giai đoạn 3 hoặc khi phong độ cao.
   Phần tính nằm gọn trong hàm loi() để chạy được cả trong Worker (không làm giật trận đấu) lẫn trong node (thu_nhac.js). */
(function (root) {
  function loi() {
    const SR = 32000, TAU = Math.PI * 2;
    /* ---- bản nhạc. buoc: một bước dài bao nhiêu giây; o: mỗi ô nhịp có mấy bước; goc: nốt gốc (số MIDI); thang: thang âm; hoa: bậc gốc của từng ô, để kiểm tra giai điệu có thuận với bè trầm
       Mỗi bè: [nhạc cụ, quãng tám, âm lượng, lệch trái phải, bài]. Trong bài: 0..9 a..e là bậc của thang âm, "-" ngân tiếp, "." nghỉ. Bè gõ: x mạnh, o nhẹ. Bài ngắn hơn thì lặp lại cho đủ.
       Một ô viết ngắn đi một nửa hay một phần tư cũng được (mỗi ký tự khi ấy dài hai hay bốn bước); "_" là nghỉ cả ô. Phối thưa có chủ ý: câu hỏi rồi câu đáp, chừa chỗ cho tiếng đánh nhau. */
    const BAI = {
      // Cóc Tía: nhị trầm lầm bầm, mõ nhỏ giọt như mưa hiên, ếch đáp xa xa
      coc: { buoc: .155, o: 16, lac: .12, goc: 31, thang: [0, 3, 5, 7, 10], hoa: "0000220044003300", lop: [[
        ["tram", 0, .8, 0, "5..5..4. 5.....3. 5..5..4. 5...3.4. 7..7..5. 7.....6. 5..5..4. 5....... 4..4..6. 4.....3. 5..5..4. 5.....4. 3..3..4. 3.....4. 5..5..4. 5......."],
        ["nhi", 2, .44, -.15, "5--45--- 3-2-0--- 5--46-5- 3---.... 7--67--- 5-4-2--- 3--23-0- _ _ _ 5--45-8- 6-5-3--- 4---3-2- 1-2-3--- 2-1-0--- _"],
        ["sao", 3, .26, .3, "_ _ _ _ _ _ _ ....3-5- 7---6-5- 4------- _ _ _ _ _ ....3-2-"],
        ["trong", 0, .62, 0, "x.....o.x....... x.....o.x...o..."], ["mo", 0, .22, .35, "....o.......o... ......o...o....."], ["ech", 0, .2, -.45, "_ ..........x.x... _ _"]], [
        ["con", 0, .36, .2, "x..o..x...o.x... x..o..x...o.o.o."], ["tranh", 2, .36, .35, "0.3.5.3. 0.3.5... 0.3.5.3. 0.3.5... 2.5.7.5. 2.5.7... 0.3.5.3. 0.3.5... 4.6.9.6. 4.6.9... 0.3.5.3. 0.3.5... 3.5.8.5. 3.5.8... 0.3.5.3. 5.3.0..."]], [
        ["bau", 3, .36, .2, "5------- ----3--- 5------- ----8--- 7------- ----5--- 5------- ----.... 6------- ----4--- 5------- ----3--- 3------- ----4--- 5------- ----...."],
        ["chieng", 1, .36, -.1, "0--- _ _ _ 2--- _ _ _ 4--- _ _ _ 3--- _ _ _"], ["trong", 0, .6, .1, "..........x...x. ..........x.x.xo"]]] },
      // Kim Lý: hội làng ven sông, sáo gọi, tranh đáp
      ly: { buoc: .125, o: 16, goc: 26, thang: [0, 2, 4, 7, 9], hoa: "0033440000331144", lop: [[
        ["tram", 0, .66, 0, "5...3... 5...4... 3...5... 3...4... 4...6... 4...3... 5...3... 5....... 5...3... 5...4... 3...5... 3...2... 1...3... 1...4... 4...6... 4...2..."],
        ["sao", 3, .40, -.12, "5--67--- 8-7-5--- 6--56-8- 5---.... _ _ _ ....5-6- 8---9-8- 7--65--- 6-5-3--- 5------- _ _ _ _"],
        ["tranh", 3, .40, .3, "_ _ _ ....5.3. 4---7--- 6-4-2--- 3--23--- 0------- _ _ _ ....3.5. 6--56--- 4-3-1--- 2--34--- 7-6-4---"],
        ["trong", 0, .6, 0, "x.......o...o... x.......o....... x.......o...o... x.....o.o...x..."], ["phach", 0, .16, .3, "....x.......x..."]], [
        ["con", 0, .34, -.25, "x..x..o.x...o... x..x..o.x.o.o..."], ["ty", 2, .28, .3, "0...3.0. 0...3... 3...6.3. 3...6... 4...7.4. 4...7... 0...3.0. 0...3... 0...3.0. 0...3... 3...6.3. 3...6... 1...4.1. 1...4... 4...7.4. 4...7..."]], [
        ["nhi", 3, .30, .2, "3------- 5------- 6------- 5------- 7------- 6------- 5------- 3------- 5------- 7------- 8------- 6------- 6------- 4------- 7------- 9-------"],
        ["trong", 0, .5, -.1, "......x.....x... ......x...x.x.x."], ["chum", 0, .18, .2, "x--- _ _ _ _ _ _ _"]]] },
      // Chú Tễu: chiếu chèo, nhị hỏi một câu thì tranh đáp một câu, trống cơm đủng đỉnh
      roi: { buoc: .138, o: 16, lac: .22, goc: 31, thang: [0, 2, 4, 7, 9], hoa: "0033004433110000", lop: [[
        ["tram", 0, .62, 0, "5...3... 5...4... 3...6... 3...4... 5...3... 5...3... 4...7... 4...3... 3...6... 3...2... 1...4... 1...2... 5...3... 5...4... 5...3... 5......."],
        ["nhi", 3, .38, -.18, "5-3-5-6- 5---.... _ _ 7-5-3-5- 2---.... _ _ 6-5-6-8- 5---3--- _ _ 5-3-2-3- 5---2--- 3-2-0--- _"],
        ["tranh", 3, .42, .28, "_ ....3.5. 6-5-3-5- 3---.... _ ....2.3. 4-3-2-4- 7---.... _ _ 4-3-1-3- 2---1--- _ _ ....3.2. 0---...."],
        ["con", 0, .46, .1, "x..o..x...o.x... x..o..x.o.....o."], ["phach", 0, .18, .35, "x.......x....... x.......x...x..."], ["trong", 0, .42, 0, "x..............."]], [
        ["ty", 2, .30, -.3, "0.3.0.3. 0.3.0.3. 3.6.3.6. 3.6.3.6. 0.3.0.3. 0.3.0.3. 4.7.4.7. 4.7.4.7. 3.6.3.6. 3.6.3.6. 1.4.1.4. 1.4.1.4. 0.3.0.3. 0.3.0.3. 0.3.0.3. 0.3.5..."], ["trong", 0, .5, 0, "......o...o..... ......o...x.x..."]], [
        ["sao", 3, .30, .2, "_ _ 8---6--- 5------- _ _ 7---9--- 8------- _ _ 9---8--- 6------- 8---7--- 5---7--- 8------- ----...."],
        ["con", 0, .36, -.2, "..o...o...o...oo"], ["chum", 0, .16, 0, "x--- _ _ _"]]] },
      // Kim Quy: đàn bầu một mình trên tiếng chiêng, khoảng lặng dài như mặt hồ
      rua: { buoc: .185, o: 16, goc: 26, thang: [0, 2, 5, 7, 9], hoa: "002233000044", lop: [[
        ["tram", 0, .7, 0, "5---.... 5---3--- 2---.... 2---4--- 3---.... 3---4--- 5---.... 5---3--- 5---.... 5---3--- 4---.... 4---3---"],
        ["bau", 3, .50, -.1, "3---5--- 4---3--- 7------- ----.... 6---5--- 3---4--- 5------- ----.... 8---7--- 5---3--- 4---6--- 4---...."],
        ["chieng", 1, .44, .1, "0--- _ 2--- _ 3--- _ 0--- _ 0--- _ 4--- _"], ["trong", 0, .74, 0, "x............... ........o......."], ["tranh", 3, .28, .35, "_ _ _ 5.7.a... _ _ _ 0.3.5... _ _ _ 4.6.9..."]], [
        ["con", 0, .36, .2, "x.....o.x...o... x.....o.x.o.o..."], ["ty", 2, .32, -.3, "0...0... 0...3... 2...2... 2...5... 3...3... 3...5... 0...0... 0...3... 0...0... 0...3... 4...4... 4...6..."]], [
        ["nhi", 3, .34, .25, "5------- ----3--- 7------- ----5--- 8------- ----6--- 5------- -------- 8------- ----7--- 6------- ----4---"],
        ["trong", 0, .6, 0, "......x.....x... ......x...x.x..."]]] },
      // Dạ Điệp: nhịp ba chậm, tranh rải như cánh mở khép, sáo thở
      buom: { buoc: .125, o: 12, goc: 33, thang: [0, 2, 3, 7, 8], hoa: "0000330044330000", lop: [[
        ["tram", 0, .54, 0, "5..... 5..... 5..... 5..3.. 3..... 3..... 5..... 5..... 4..... 4..... 3..... 3..... 5..... 5..... 5..... 5....."],
        ["tranh", 2, .42, .25, "0.3.5. 7.5.3. 0.3.5. 8.5.3. 3.6.8. 6.3... 0.3.5. 7.5.3. 4.5.7. 9.7.5. 3.6.8. 6.3... 0.3.5. 7.5.3. 0.3.5. 5....."],
        ["sao", 3, .36, -.18, "_ _ 5----- 7---5- 6----- 3----- 5----- ---... _ _ 8----- 6----- 7---5- 3----- 5----- ---..."],
        ["trong", 0, .4, 0, "x........... ......o....."]], [
        ["con", 0, .30, -.2, "x.....o..o.. x.....o....."], ["ty", 2, .26, -.3, "0..0.. 0..3.. 0..0.. 0..3.. 3..3.. 3..6.. 0..0.. 0..3.. 4..4.. 4..7.. 3..3.. 3..6.. 0..0.. 0..3.. 0..0.. 0..3.."]], [
        ["nhi", 3, .30, .2, "5----- ------ 7----- ------ 8----- ------ 7----- ------ 9----- ------ 8----- ------ 7----- ------ 5----- ------"],
        ["trong", 0, .5, 0, "......x..... ......x..x.."]]] },
      // Nguyệt Ảnh: tranh trầm rình rập, sáo nhại lại câu đàn chậm một ô như cái bóng
      anh: { buoc: .118, o: 16, goc: 28, thang: [0, 3, 5, 7, 10], hoa: "0000440022003300", lop: [[
        ["tram", 0, .68, 0, "5..5..5. 5...4... 5..5..5. 5...3... 4..4..4. 4...6... 5..5..5. 5....... 7..7..7. 7...5... 5..5..5. 5...4... 3..3..3. 3...4... 5..5..5. 5......."],
        ["tranh", 2, .46, -.2, "5--35-6- _ 5--35-3- _ 4--64-7- _ 5--35-0- _ 7--57-9- _ 5--35-6- _ 3--53-6- _ 5-3-0--- _"],
        ["sao", 3, .28, .35, "_ 5--35-6- _ 5--35-3- _ 4--64-7- _ 5--35-0- _ 7--57-9- _ 5--35-6- _ 3--53-6- _ 5-3-0---"],
        ["trong", 0, .74, 0, "x.....x...o..... x.........o...o."], ["phach", 0, .12, .3, "............x..."]], [
        ["con", 0, .36, .2, "x..o..o.x..o.... x..o..o.x...o.o."], ["ty", 2, .28, -.3, "0.0..0.0 0.0..3.. 0.0..0.0 0.0..3.. 4.4..4.4 4.4..6.. 0.0..0.0 0.0..3.. 2.2..2.2 2.2..5.. 0.0..0.0 0.0..3.. 3.3..3.3 3.3..5.. 0.0..0.0 0.0..3.."]], [
        ["nhi", 3, .34, .1, "5------- ----6--- 5------- ----3--- 6------- ----7--- 8------- ----.... 7------- ----9--- 8------- ----6--- 8------- ----6--- 5------- ----...."],
        ["trong", 0, .6, 0, "....x.......x... ....x.....x.x.xx"], ["chum", 0, .16, 0, "x--- _ _ _ _ _ _ _"]]] },
      // Đăng Long: trống múa rồng có chỗ dừng lấy hơi, kèn chỉ xướng những câu ngắn
      rong: { buoc: .13, o: 16, lac: .08, goc: 28, thang: [0, 2, 5, 7, 10], hoa: "0000330022004400", lop: [[
        ["tram", 0, .7, 0, "5..5..5. 5...3... 5..5..5. 5...4... 3..3..3. 3...5... 5..5..5. 5....... 2..2..2. 2...4... 5..5..5. 5...3... 4..4..4. 4...6... 5..5..5. 5......."],
        ["trong", 0, .86, 0, "x..x..x.x...o... x..x..x.o....... x..x..x.x...o... x.x.x...x......."], ["con", 0, .26, .3, "....o.....o...o. ....o.....o....."],
        ["ken", 2, .34, -.14, "_ ....5-7- 8---7-5- 7------- _ _ 5-7-8-7- 5------- _ ....7-9- a---8-7- 8------- _ _ 8-7-5-3- 5-------"],
        ["tranh", 3, .32, .32, "0.3.5--- _ _ _ 3.5.8--- 5-3-.... _ _ 2.5.7--- _ _ _ 4.7.9--- 7-4-.... _ _"]], [
        ["con", 0, .34, -.22, "x..o..x.x..o.... x..o..x.x.o.o..."], ["sao", 3, .28, .22, "5------- 7------- 8------- 5------- 8------- a------- 7------- 5------- 7------- 9------- 8------- 7------- 9------- 7------- 8------- 5-------"], ["chum", 0, .12, .25, "....o.......o..."]], [
        ["nhi", 3, .34, .2, "8--78--- 5------- 7--57--- 5------- 6--86--- 8------- 7--57--- 5------- 7--97--- a------- 8--78--- 5------- 9--79--- 6------- 7--57--- 5-------"],
        ["chieng", 1, .36, .1, "0--- _ _ _ 3--- _ 0--- _ 2--- _ 0--- _ 4--- _ 0--- _"], ["trong", 0, .6, 0, "..........x...x. ........x.x.x.x."]]] },
      // Giáp Uyên: nhịp bảy (3 + 2 + 2) lặc lè, mõ gõ như càng cua trên đá
      cua: { buoc: .155, o: 14, goc: 26, thang: [0, 3, 5, 7, 10], hoa: "0000440011220000", lop: [[
        ["tram", 0, .78, 0, "5..5.4. 5..3.4. 5..5.4. 5...... 4..4.3. 4..6.4. 5..5.4. 5...... 6..6.5. 6..4.5. 7..7.6. 7..5.4. 5..5.4. 5..3.4. 5..5.4. 5......"],
        ["nhi", 2, .42, -.14, "_ 5--6-5- 3--2-0- ------. _ 4--6-7- 5--3-5- ------. _ 6--8-6- 5--4-2- ------. _ 5--6-8- 6--5-3- 5-----."],
        ["tranh", 2, .36, .3, "5--3... _ _ ...3.5. 6--4... _ _ ...5.3. 6--4... _ _ ...4.5. 5--3... _ _ _"],
        ["trong", 0, .86, 0, "x.....x...o... x.....o......."], ["mo", 0, .22, .35, "..o.......o..o _"], ["chieng", 1, .30, .1, "0------ _ _ _ 4------ _ _ _ 1------ _ _ _ 0------ _ _ _"]], [
        ["con", 0, .36, -.2, "x..o..x...x.o. x..o..x...o..."], ["ty", 2, .28, -.3, "0..0.3. 0..0... 0..0.3. 0..0... 4..4.6. 4..4... 0..0.3. 0..0... 1..1.4. 1..1... 2..2.5. 2..2... 0..0.3. 0..0... 0..0.3. 0..0..."]], [
        ["ken", 2, .28, .2, "5------ 3------ 5------ ------. 6------ 7------ 5------ ------. 8------ 6------ 7------ 5------ 8------ 6------ 5------ ------."],
        ["trong", 0, .6, 0, "......x...x... ......x...x.xo"]]] },
      // Quan Mèo và bàn tay gỗ: đám rước chuột đi nhón chân, tranh và phách là chính, kèn chen đôi câu
      quan: { buoc: .132, o: 16, lac: .18, goc: 29, thang: [0, 2, 4, 7, 9], hoa: "0033004433110000", lop: [[
        ["tram", 0, .62, 0, "5...3... 5...3... 3...6... 3...5... 5...3... 5...4... 4...7... 4...6... 3...6... 3...5... 1...4... 1...2... 5...3... 5...4... 5...3... 5......."],
        ["tranh", 3, .44, -.16, "3.3.5-3- 2---0--- _ ....3.5. 5.5.7-5- 3---2--- _ ....4.6. 6.6.8-6- 5---3--- _ ....1.2. 3.3.5-3- 2---0--- 3.2.0--- _"],
        ["ken", 2, .26, .25, "_ _ 8-6-5-6- 5---.... _ _ 9-7-6-7- 4---.... _ _ 6-4-3-4- 1---.... _ _ _ 5---...."],
        ["trong", 0, .56, 0, "x.......o....... x.......o...o..."], ["phach", 0, .20, .3, "x...x.....x....."], ["mo", 0, .16, -.35, "......o......... ......o.....o.o."]], [
        ["con", 0, .36, -.22, "x..o..x.o...x... x..o..x.o.o....."], ["ty", 2, .26, .32, "..3...3. ..3...3. ..6...6. ..6...6. ..3...3. ..3...3. ..7...7. ..7...7. ..6...6. ..6...6. ..4...4. ..4...4. ..3...3. ..3...3. ..3...3. ..3....."]], [
        ["sao", 3, .30, .2, "5------- 7---5--- 8------- 6------- 5------- 7---8--- 9------- 7------- 8------- 6---8--- 6------- 4------- 5------- 7---5--- 5------- ----...."],
        ["trong", 0, .5, 0, "......x.....x... ......x...x.x..."], ["chum", 0, .14, 0, "x--- _ _ _ _ _ _ _"]]] },
      // Sổ Trời: đàn bầu kể tội chậm rãi, phách như ngón tay gõ bàn
      so: { buoc: .15, o: 16, goc: 28, thang: [0, 3, 5, 7, 10], hoa: "0000220044003300", lop: [[
        ["tram", 0, .7, 0, "5-----3- 5---.... 5-----3- 5---4--- 7-----5- 7---.... 5-----3- 5---.... 4-----6- 4---.... 5-----3- 5---4--- 3-----5- 3---4--- 5-----3- 5---...."],
        ["bau", 3, .48, -.1, "5---6-5- 3------- 5---3-2- 0------- 2---4-5- 7------- 5---3--- _ 6---4-6- 9------- 8---6-5- 3------- 3---5-4- 3------- 5------- ----...."],
        ["tranh", 3, .26, .35, "_ ....0.3. _ ....3.5. _ ....5.7. _ 5.3.0... _ ....4.6. _ ....3.5. _ ....5.3. _ 0.3.5..."],
        ["trong", 0, .7, 0, "x.......o....... x.........o....."], ["phach", 0, .14, .35, "....o.o.....x..."]], [
        ["con", 0, .34, .2, "x..o....x.o..... x..o....x.o.o..."], ["ty", 2, .30, -.3, "0..0..3. 0..0.... 0..0..3. 0..0.... 2..2..5. 2..2.... 0..0..3. 0..0.... 4..4..6. 4..4.... 0..0..3. 0..0.... 3..3..5. 3..3.... 0..0..3. 0..0...."]], [
        ["nhi", 3, .34, .22, "8------- ----6--- 5------- ----3--- 7------- ----5--- 8------- ----.... 9------- ----6--- 8------- ----5--- 8------- ----6--- 5------- ----...."],
        ["trong", 0, .56, 0, "......x...x..... ......x...x.x.x."]]] },
      // Thỏ Ngọc: sáo buồn, tiếng chày gõ chậm, tranh điểm vài giọt
      tho: { buoc: .18, o: 16, goc: 33, thang: [0, 3, 5, 7, 10], hoa: "003300440000", lop: [[
        ["tram", 0, .6, 0, "5------- 5---3--- 3------- 3---4--- 5------- 5---3--- 4------- 4---3--- 5------- 5---4--- 5------- 5-------"],
        ["sao", 3, .42, -.12, "5---3--- 2---0--- 3---5-6- 5------- _ 5---6-8- 9---8-6- 7------- 8---6--- 5---3-2- 0------- ----...."],
        ["tranh", 2, .36, .3, "_ 0.3.5... _ 3.5.8... 0.3.5--- _ _ 4.6.9... _ _ ....3.5. 8-------"], ["mo", 0, .24, .25, "x.......o......."]], [
        ["con", 0, .26, -.2, "x.....o.....o..."], ["ty", 2, .28, -.3, "0...3... 0...3... 3...5... 3...5... 0...3... 0...3... 4...6... 4...6... 0...3... 0...3... 0...3... 0...3..."]], [
        ["nhi", 3, .32, .2, "5------- ----.... 6------- ----5--- 8------- ----6--- 9------- ----7--- 8------- ----6--- 5------- ----...."], ["trong", 0, .46, 0, "x.........o..... x.........o...o."]]] },
      // Đêm Vô Tận: cùng hơi với bài ru nhưng trầm, nặng, càng về sau càng dày
      demvt: { buoc: .162, o: 16, goc: 28, thang: [0, 3, 5, 7, 10], hoa: "0000440033000000", lop: [[
        ["tram", 0, .76, 0, "5---5--- 5---.... 5---5--- 5---3--- 4---4--- 4---.... 5---5--- 5---4--- 3---3--- 3---.... 5---5--- 5---3--- 5---5--- 5---4--- 5---3--- 5---...."],
        ["bau", 3, .46, -.1, "5---3-2- 3------- 0---2-3- 2------- 4---6-7- 6------- 5---3--- _ 3---5-6- 8------- 6---5-3- 5------- 3---2--- 0------- _ _"],
        ["chieng", 1, .34, .1, "0--- _ _ _ 4--- _ _ _ 3--- _ _ _ 0--- _ _ _"], ["trong", 0, .66, 0, "x.......o....... x..............."]], [
        ["con", 0, .32, .2, "x.....o.x....... x.....o.x...o..."], ["ty", 2, .30, -.3, "0.0...3. 0.0..... 0.0...3. 0.0..... 4.4...6. 4.4..... 0.0...3. 0.0..... 3.3...5. 3.3..... 0.0...3. 0.0..... 0.0...3. 0.0..... 0.0...3. 0.0....."]], [
        ["nhi", 3, .36, .22, "5------- ----3--- 5------- ----6--- 7------- ----6--- 8------- ----.... 8------- ----6--- 5------- ----3--- 8------- ----6--- 5------- ----...."],
        ["trong", 0, .56, 0, "....x.......x... ....x.....x.x.x."]]] },
      // bài ru của bà Sen: một cây đàn bầu, một tiếng sáo xa
      ru: { buoc: .24, o: 16, goc: 33, thang: [0, 2, 4, 7, 9], hoa: "0033004400", lop: [[
        ["bau", 3, .48, 0, "5---3--- 2---3--- 6---5--- 3------- 2---3--- 5------- 4---2--- 1---2--- 3---2--- 0-------"],
        ["tranh", 2, .30, .3, "0...3... _ 3...6... 8....... 0...3... _ 4...7... _ 0...3... 5......."],
        ["tram", 0, .42, 0, "5------- ----.... 3------- ----.... 5------- ----.... 4------- ----.... 5------- ----...."]], [
        ["sao", 3, .28, -.25, "_ _ 8------- 6------- _ _ 7------- 6------- 5------- -------."], ["mo", 0, .08, .3, "x..............."]], [
        ["nhi", 3, .24, .2, "5------- -------. 6------- -------. 5------- -------. 4------- -------. 5------- -------."], ["tranh", 3, .16, -.3, "_ ....3.5. _ ....5.6. _ ....3.5. _ ....6.4. _ _"]]] },
      // Hồ sen dưới trăng: nhạc màn chính, cả ba lớp chạy cùng lúc nên mỗi lớp chừa chỗ cho lớp kia
      ho: { buoc: .2, o: 16, goc: 26, thang: [0, 2, 4, 7, 9], hoa: "0033004400331100", lop: [[
        ["tram", 0, .5, 0, "5------- 5---3--- 3------- 3---.... 5------- 5---3--- 4------- 4---.... 5------- 5---3--- 3------- 3---2--- 1------- 1---2--- 5------- -------."],
        ["tranh", 3, .42, .2, "0.3.5--- _ 3.5.6--- ....5.3. 0.3.5--- _ 4.6.7--- ....6.4. 0.3.5--- ....7.5. 3.5.6--- _ 1.3.4--- _ 0.3.5--- 8-------"],
        ["bau", 3, .42, -.15, "_ _ _ _ 5---3--- 2---3--- 4---6--- 4------- _ _ _ _ 6---4--- 3---1--- 0------- -------."]], [
        ["sao", 3, .34, -.3, "_ _ _ _ _ _ _ _ 5---7--- 8---7-5- 6---5--- 3------- _ _ _ _"], ["chieng", 1, .22, .1, "0--- _ _ _ 0--- _ _ _ 0--- _ _ _ _ _ 0--- _"], ["nhi", 2, .18, .3, "5------- -------. _ _ 7------- -------. _ _ 5------- -------. _ _ _ _ 5------- -------."]], [
        ["mo", 0, .14, .35, "_ ............o... _ ........o...o..."], ["trong", 0, .28, 0, "o............... _ _ _"]]] },
      // trận tự chạy: lớp đầu là nền, hai lớp sau gộp thành lúc gay cấn
      tran: { buoc: .125, o: 16, goc: 26, thang: [0, 3, 5, 7, 10], hoa: "0000330044002200", lop: [[
        ["tram", 0, .72, 0, "5..5..5. 5...3... 5..5..5. 5...4... 3..3..3. 3...5... 5..5..5. 5....... 4..4..4. 4...6... 5..5..5. 5...3... 2..2..2. 2...4... 5..5..5. 5......."],
        ["tranh", 3, .40, -.2, "5--35--- 6-5-3--- 2--35--- _ 5--65--- 3-2-0--- 3------- _ 6--46--- 7-6-4--- 5--35--- _ 2--45--- 4-2-0--- 3--20--- _"],
        ["trong", 0, .8, 0, "x..x....x...o... x..x....o....... x..x....x...o... x..x....x.o.x..."], ["con", 0, .26, .25, "....o.....o..... ....o.....o...o."]], [
        ["ty", 2, .32, .3, "0.0..3.0 0.0..3.. 0.0..3.0 0.0..3.. 3.3..5.3 3.3..5.. 0.0..3.0 0.0..3.. 4.4..6.4 4.4..6.. 0.0..3.0 0.0..3.. 2.2..5.2 2.2..5.. 0.0..3.0 0.0..3.."], ["con", 0, .34, -.2, "x..o..x...x.o... x..o..x...x.o.o."]], [
        ["nhi", 3, .36, .15, "5------- ----6--- 5------- ----3--- 6------- ----5--- 8------- ----.... 9------- ----6--- 8------- ----5--- 7------- ----9--- 8------- ----...."],
        ["trong", 0, .6, 0, "......x.....x... ......x...x.x.x."]]] },
    };
    const MUON = { manh: "quan" };      // bàn tay gỗ dùng chung nhạc đám cưới với Quan Mèo, vì nó là tay của ông quan
    const BAC = "0123456789abcde", GO = new Set(["trong", "con", "phach", "mo", "chum", "ech"]);
    let hat = 7; const nn = () => { hat = (hat * 1664525 + 1013904223) >>> 0; return hat / 2147483648 - 1; };      // tiếng ồn gieo hạt: lần nào tính cũng ra đúng một bản
    const cao = m => 440 * Math.pow(2, (m - 69) / 12), kep = (x, a, b) => x < a ? a : x > b ? b : x;
    /** đọc một bè thành danh sách nốt [bước, dài mấy bước, bậc hoặc x/o] */
    function doc(B, bai) {
      const bs = bai.trim().split(/\s+/).map(b => b === "_" ? ".".repeat(B.o) : B.o % b.length ? b : [...b].map(c => c + (c === "." ? "." : c === "x" || c === "o" ? "." : "-").repeat(B.o / b.length - 1)).join("")), so = B.hoa.length, r = []; for (const b of bs) if (b.length !== B.o) throw Error("ô nhịp sai độ dài: " + b);
      if (so % bs.length) throw Error("số ô không chia hết: " + bs.length); let cuoi = null;
      for (let i = 0; i < so * B.o; i++) { const c = bs[(i / B.o | 0) % bs.length][i % B.o]; if (c === "-") { if (cuoi) cuoi[1]++; } else if (c === ".") cuoi = null; else { cuoi = [i, 1, c]; r.push(cuoi); } } return r;
    }
    const not = (B, bac, tam) => B.goc + 12 * tam + B.thang[bac % B.thang.length] + 12 * Math.floor(bac / B.thang.length);

    /* ---- nhạc cụ: mỗi hàm trả về một mảng mẫu một kênh */
    const mang = s => new Float32Array(Math.ceil(s * SR)), cua = (i, n, dau, cuoi) => Math.min(1, i / (dau * SR), (n - i) / (cuoi * SR));
    /** lọc cộng hưởng hai cực */
    const loc = (f, q) => { const w = TAU * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
    /** lọc thông thấp hai cực, không cộng hưởng */
    const thap = f => { const w = TAU * f / SR, al = Math.sin(w) / 1.3, c = Math.cos(w), a0 = 1 + al, b = (1 - c) / 2 / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b * (x + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
    /** răng cưa không chói: bù ở chỗ gãy (chỉ còn dùng cho tiếng gầm) */
    const rang = () => { let p = 0; return f => { const d = f / SR; p += d; if (p >= 1) p -= 1; let y = 2 * p - 1; if (p < d) { const t = p / d; y -= t + t - t * t - 1; } else if (p > 1 - d) { const t = (p - 1) / d; y -= t * t + t + t + 1; } return y; }; };
    /** một chu kỳ sóng dựng từ các hoạ âm; khoang: [tần số, rộng, mạnh] của thùng đàn, doc: độ dốc tắt của hoạ âm, không có gì trên 5 kHz */
    const BANG = {}; function bang(ten, f, doc, khoang) {
      const k = ten + Math.round(12 * Math.log2(f)); if (BANG[k]) return BANG[k]; const y = new Float32Array(1025); let m = 0;
      for (let h = 1; h * f < 5000 && h < 24; h++) { let a = Math.pow(h, -doc) * (.35 + khoang.reduce((s, [c, r, g]) => s + g / (1 + ((h * f - c) / r) ** 2), 0)); for (let i = 0; i < 1025; i++) y[i] += a * Math.sin(TAU * h * i / 1024 + h * h * .7); } for (const v of y) m = Math.max(m, Math.abs(v)); for (let i = 0; i < 1025; i++) y[i] /= m; return BANG[k] = y; }
    const docBang = (b, p) => { const x = (p - Math.floor(p)) * 1024, i = x | 0; return b[i] + (b[i + 1] - b[i]) * (x - i); };
    /** dây gảy (Karplus–Strong): chỗ gảy cách đầu dây một khúc nên tiếng tròn, rồi qua thùng đàn gỗ */
    function day(f, dai, sang, tat, go) {
      const n = Math.ceil(dai * SR), y = new Float32Array(n), T = SR / f - 1.5, L = Math.floor(T), fr = T - L, N = L + 2, e = new Float32Array(N), b = new Float32Array(N), P = Math.max(1, Math.round(N * .21)); let s = 0, s2 = 0, tb = 0;
      for (let i = 0; i < N * 2; i++) { s += (nn() - s) * sang; s2 += (s - s2) * sang; e[i % N] = s2; } for (let i = 0; i < N; i++) { b[i] = e[i] - .8 * e[(i + N - P) % N]; tb += b[i] / N; } let m = 1e-6; for (let i = 0; i < N; i++) { b[i] -= tb; m = Math.max(m, Math.abs(b[i])); } for (let i = 0; i < N; i++) b[i] *= .8 / m;
      let j = 0, tr = 0; const t1 = loc(240, 1.2), t2 = loc(560, 1.4), lp = thap(5200);
      for (let i = 0; i < n; i++) { const a = b[j], c = b[(j + 1) % N], v = a + (c - a) * (1 - fr); y[i] = lp(a + go * (t1(a) + .7 * t2(a))) * Math.min(1, i / 40, (n - i) / (.12 * SR)); b[j] = tat * .5 * (v + tr); tr = v; j = (j + 1) % N; } return y; }
    /** tiếng ngân có luyến: f0 là nốt liền trước, rung tới chậm và sâu dần như ngón tay nhấn dây */
    const ngan = (f, f0, sau, tan, luyen = .05) => { let p = 0; return i => { const t = i / SR, g = f0 ? Math.exp(-t / luyen) : 0, r = kep((t - .28) / .5, 0, 1); p += tan * (1 + .06 * Math.sin(t * 2.3)) / SR; return f * Math.pow(2, g * Math.log2((f0 || f) / f) + r * sau / 12 * Math.sin(TAU * p)); }; };
    /** tiếng kéo và tiếng thổi: vào êm, phồng lên giữa nốt rồi lả xuống */
    function keo(ten, f, d, f0, { doc, khoang, vao, ra, sau, tan, hoi = 0, sang = 3600 }) { const n = Math.ceil((d + ra) * SR), y = new Float32Array(n), F = ngan(f, f0, sau, tan), B = bang(ten, f, doc, khoang), h = loc(Math.min(f * 2, 2600), .9), lp = thap(sang); let p = 0; vao = Math.min(vao, d * .4); for (let i = 0; i < n; i++) { p += F(i) / SR; const t = i / SR, phong = .78 + .22 * Math.sin(Math.PI * Math.min(1, t / Math.max(d, .2))), v = Math.sin(Math.PI / 2 * cua(i, n, vao, ra)); y[i] = (lp(docBang(B, p)) + h(nn()) * hoi * (1 + 2 * Math.exp(-t * 14))) * v * v * phong; } return y; }
    /** mặt trống: các kiểu rung của da căng tròn, tắt nhanh dần từ thấp lên cao, thêm tiếng dùi bọc vải */
    function da_(f, dai, trung, tat, dui, duiTo, m) { const n = Math.ceil(dai * SR), y = new Float32Array(n), l = thap(dui), R = [[1, 1, 1], [1.59, .42, 1.7], [2.14, .22, 2.6], [2.65, .13, 3.4], [3.5, .06, 5]]; let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * f * (1 + trung * Math.exp(-t * 30)) / SR; let v = 0; for (const [h, a, k] of R) v += a * (m ? 1 : h > 1 ? .5 : 1) * Math.sin(p * h) * Math.exp(-t * tat * k); y[i] = (v + l(nn()) * duiTo * Math.exp(-t * 75)) * cua(i, n, .002, .08) * (m ? 1 : .5); } return y; }
    /** gỗ: vài kiểu rung lệch nhau, tắt rất mau */
    function go_(R, dai, m) { const n = Math.ceil(dai * SR), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; let v = 0; for (const [f, a, k] of R) v += a * Math.sin(TAU * f * (m ? 1 : .94) * t) * Math.exp(-t * k); y[i] = v * cua(i, n, .0015, .03) * (m ? 1 : .55); } return y; }
    const CU = {
      tranh(f, d) { return day(f, Math.max(1.5, d + .9), .52, .9972, .55); },
      ty(f, d) { return day(f, Math.max(.5, d + .25), .30, .988, .8); },
      tram(f, d) { const n = Math.ceil((d + .16) * SR), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, p = TAU * f * t; y[i] = (Math.sin(p) + .5 * Math.sin(2 * p) * Math.exp(-t * 2.2) + .22 * Math.sin(3 * p) * Math.exp(-t * 4) + .08 * Math.sin(4 * p) * Math.exp(-t * 7)) * (.3 + .7 * Math.exp(-t * 2.4)) * cua(i, n, .010, .14) * .8; } return y; },
      bau(f, d, f0) { const n = Math.ceil((d + .9) * SR), y = new Float32Array(n), F = ngan(f, f0 || f * .94, .36, 4.9, .07); let p = 0; for (let i = 0; i < n; i++) { p += TAU * F(i) / SR; const t = i / SR; y[i] = (Math.sin(p) + .30 * Math.sin(2 * p) * Math.exp(-t * 1.8) + .12 * Math.sin(3 * p) * Math.exp(-t * 4)) * (.25 + .75 * Math.exp(-t * 1.1)) * cua(i, n, .012, .8) * .75; } return y; },
      sao(f, d, f0) { return keo("sao", f, d, f0, { doc: 2.3, khoang: [[900, 700, .4]], vao: .07, ra: .14, sau: .15, tan: 4.8, hoi: .10 }); },
      nhi(f, d, f0) { return keo("nhi", f, d, f0, { doc: 1.35, khoang: [[480, 220, 1], [1150, 350, .6]], vao: .09, ra: .16, sau: .24, tan: 5.3, hoi: .012, sang: 2900 }); },
      ken(f, d, f0) { return keo("ken", f, d, f0, { doc: 1.0, khoang: [[620, 260, 1], [1350, 400, .7]], vao: .045, ra: .10, sau: .16, tan: 4.9, hoi: .015, sang: 2600 }); },
      chuong(f) { const n = Math.ceil(2.6 * SR), y = new Float32Array(n), H = [[1, 1, 1.6], [2.0, .28, 2.8], [2.756, .22, 5], [5.404, .05, 11]]; for (const [h, a, k] of H) if (f * h < 7000) for (let i = 0; i < n; i++) { const t = i / SR; y[i] += a * Math.sin(TAU * f * h * t) * Math.exp(-t * k); } for (let i = 0; i < n; i++) y[i] *= cua(i, n, .005, .3) * .6; return y; },
      chieng(f) { const n = Math.ceil(5 * SR), y = new Float32Array(n), H = [[1, 1, .7, .03], [1.51, .42, .95, .07], [2.02, .5, 1, .12], [2.74, .24, 1.6, .2], [3.38, .14, 2.1, .28], [4.6, .06, 3, .34]]; for (const [h, a, k, v] of H) for (let i = 0; i < n; i++) { const t = i / SR; y[i] += a * Math.sin(TAU * f * h * t + .5 * Math.sin(TAU * .9 * t)) * Math.exp(-t * k) * (1 - Math.exp(-t / v)); } for (let i = 0; i < n; i++) y[i] *= cua(i, n, .006, .9) * .55; return y; },
      trong(m) { return da_(58 + nn(), .9, .9, 5.2, 620, 1.5, m); },
      con(m, g = 196) { return da_(g * .92 * (1 + .008 * nn()), .32, .22, 15, 1300, .7, m); },
      phach(m) { return go_([[980, .8, 70], [1530, .4, 95], [2350, .12, 140]], .11, m); },
      mo(m) { return go_([[m ? 430 : 372, 1, 24], [(m ? 430 : 372) * 2.41, .25, 60]], .22, m); },
      chum(m) { const n = Math.ceil((m ? 2.4 : .22) * SR), y = new Float32Array(n), a = loc(2900, .5), b = loc(4300, .7), lp = thap(5200); for (let i = 0; i < n; i++) { const t = i / SR, x = nn(); y[i] = lp(a(x) + .6 * b(x)) * Math.exp(-t * (m ? 2.1 : 24)) * (1 - Math.exp(-t / (m ? .05 : .006))) * cua(i, n, .004, .1) * (m ? .8 : .6); } return y; },
      ech(m) { return coc(.24, 104, 27, m ? .8 : .5); },
    };
    /** tiếng ộp: răng cưa bị ngắt theo nhịp rất nhanh, qua hai khoang miệng */
    function coc(dai, f, nhip, to) { const n = Math.ceil(dai * SR), y = new Float32Array(n), o = rang(), a = loc(380, 2), b = loc(860, 2.4); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += nhip * (1 + .5 * u) / SR; const c = p % 1, g = c < .6 ? Math.sin(Math.PI * c / .6) ** 2 : 0; const x = o(f * (1 + .25 * u)) * g; y[i] = Math.tanh(1.5 * (a(x) + .5 * b(x))) * cua(i, n, .02, .06) * to; } return y; }

    /* ---- tiếng gầm riêng */
    const KEU = {
      coc() { const y = mang(1.7), dan = (z, t0, g) => { const k = t0 * SR | 0; for (let i = 0; i < z.length && k + i < y.length; i++) y[k + i] += z[i] * g; }; dan(coc(.42, 86, 24, 1), 0, .9); dan(coc(.95, 72, 21, 1), .52, 1.1); dan(CU.trong(1), 0, .5); dan(CU.trong(1), .52, .7); return y; },
      ly() { const y = mang(1.9), n = y.length, a = loc(700, .9), b = loc(1800, .8); let p = 0, q = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, s = Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 1.5, x = nn(); p += TAU * (70 + 210 * u * u) / SR; q += TAU * (420 + 900 * u + 160 * Math.sin(TAU * 11 * t)) / SR; y[i] = ((a(x) * 1.3 + b(x) * .9 * u) * s + Math.tanh(1.5 * Math.sin(p)) * .55 * s + Math.sin(q) * .16 * s * (.5 + .5 * Math.sin(TAU * 17 * t))) * cua(i, n, .03, .3); } return y; },
      rua() { const y = mang(2.8), n = y.length, g = CU.chieng(65.4), o = rang(), a = loc(210, 1.6), b = loc(520, 2.2); for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, x = o((52 - 14 * u) * (1 + .03 * Math.sin(TAU * 6 * t))); y[i] = g[i] * .9 + Math.tanh(1.9 * (a(x) + .6 * b(x))) * .7 * Math.sin(Math.PI * Math.min(1, u * 1.6 + .02)) * cua(i, n, .08, .3); } return y; },
      buom() { const y = mang(1.6), n = y.length, w = loc(2600, .8); let p = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, e = cua(i, n, .04, .5); m += TAU * (31 - 12 * u) / SR; p += TAU * (980 + 520 * Math.sin(Math.PI * u) + 210 * Math.sin(m)) / SR; const canh = Math.max(0, Math.sin(m)) ** 2; y[i] = (Math.sin(p) * .34 * (.4 + .6 * canh) + Math.sin(p * 1.503) * .2 * canh + w(nn()) * .9 * canh * (1 - .5 * u) + Math.sin(TAU * 98 * t) * .22) * e; } return y; },
      anh() { const y = mang(1.5), n = y.length, o = rang(), v = rang(), b1 = loc(620, 3), b2 = loc(1150, 4), b3 = loc(1750, 4), b4 = loc(2900, 5); for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, f = 300 + 330 * Math.sin(Math.PI * Math.pow(u, .7)) + 14 * Math.sin(TAU * 27 * t), x = o(f) + .7 * v(f * .5) + .12 * nn(), mo = Math.sin(Math.PI * Math.pow(u, .8)); y[i] = Math.tanh(2.3 * (b1(x) * (1 - .4 * mo) + b2(x) * mo * 1.1 + b3(x) * (1 - mo) * .7 + b4(x) * .35)) * cua(i, n, .05, .35) * .85; } return y; },
    };

    /** tiếng gỗ kẽo kẹt: từng khấc bật ra, càng lúc càng mau */
    const kot = (dai, tu, toi, f, to) => { const n = Math.ceil(dai * SR), y = new Float32Array(n), a = loc(f, 7), b = loc(f * 2.3, 6), c = loc(f * .46, 4); let p = 0, k = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (tu + (toi - tu) * u) / SR; if (p >= 1) { p -= 1; k = 1; } const x = k * (.7 + .3 * nn()); k *= .86; y[i] = (a(x) + .7 * b(x) + .9 * c(x)) * cua(i, n, .01, .05) * to; } return y; }, tron = (y, z, t0, g) => { const k = t0 * SR | 0; for (let i = 0; i < z.length && k + i < y.length; i++) y[k + i] += z[i] * g; };
    KEU.manh = () => { const y = mang(1.9); tron(y, kot(1.2, 16, 46, 620, 1), 0, 2.4); tron(y, CU.trong(1), 1.18, .9); tron(y, CU.mo(1), 1.2, .5); tron(y, kot(.5, 60, 20, 480, 1), 1.3, 1.6); return y; };
    KEU.quan = () => { const y = mang(1.9), n = y.length, o = rang(), a = loc(720, 3), b = loc(1300, 4), c = loc(480, 5); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = i / n; p += (30 - 10 * u) / SR; const g = .35 + .65 * Math.max(0, Math.cos(TAU * p)) ** 3, m = Math.sin(Math.PI * Math.pow(u, .75)), x = o(170 + 190 * m + 9 * Math.sin(TAU * 23 * t)); y[i] = Math.tanh(2.2 * (a(x) * (1 - .4 * m) + b(x) * m * 1.1 + c(x) * .8)) * g * cua(i, n, .04, .3) * .8; } for (const [t0, g] of [[0, .9], [.16, .7], [1.45, .8]]) tron(y, CU.mo(1), t0, g); return y; };
    KEU.so = () => { const y = mang(2.2), n = y.length, a = loc(3100, .9), b = loc(1200, 1), g = CU.chieng(cao(28)); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (13 + 26 * Math.sin(Math.PI * u)) / SR; const c = p % 1, lat = Math.exp(-c * 7), x = nn(); y[i] = (a(x) * 1.2 + b(x) * .9) * lat * Math.sin(Math.PI * Math.min(1, u * 1.15)) * cua(i, n, .03, .25) + (g[i] || 0) * .55 * cua(i, n, .01, .4); } tron(y, CU.trong(1), 1.55, .8); return y; };

    /** vang kiểu mặt hồ đêm: sáu vòng trễ tắt tiếng cao trước, ba tầng khuếch tán, tới trễ một chút để tiếng gốc vẫn rõ */
    function vang(x, le) { const n = x.length, y = new Float32Array(n), TR = 640 + le; for (const [T, g] of [[1423, .83], [1601, .82], [1777, .80], [1949, .79], [2113, .78], [2311, .76]]) { const N = T + le, b = new Float32Array(N); let j = 0, lp = 0; for (let i = 0; i < n; i++) { const v = b[j]; lp += (v - lp) * .34; b[j] = (i >= TR ? x[i - TR] : 0) + lp * g; y[i] += v * .17; if (++j >= N) j = 0; } } for (const T of [223 + le, 557 + le, 797 + le]) { const b = new Float32Array(T); let j = 0; for (let i = 0; i < n; i++) { const v = b[j], z = y[i] - .55 * v; b[j] = z; y[i] = v + .55 * z; if (++j >= T) j = 0; } } return y; }
    const LUC = [.105, .074, .074];      // độ to đích của từng lớp (căn trung bình bình phương)
    /** mỗi loại nhạc cụ đứng xa gần khác nhau: phần gửi sang tiếng vang */
    const XA = { tram: .05, trong: .16, con: .18, phach: .30, mo: .34, chum: .30, ech: .5, ty: .24, tranh: .40, ken: .46, nhi: .44, bau: .50, sao: .60, chuong: .5, chieng: .4 };
    /** tính một lớp của một bài: trả về [trái, phải], đuôi ngân được gập về đầu nên lặp lại không vấp */
    function lam(id, i) {
      const B = BAI[id]; hat = 7 + i * 101; const dai = B.hoa.length * B.o * B.buoc, N = Math.round(dai * SR), duoi = Math.round(4 * SR), L = new Float32Array(N + duoi), R = new Float32Array(N + duoi), G = new Float32Array(N + duoi), nho = {}; let da = cao(B.goc); while (da < 165) da *= 2;      // da: trống con căng đúng nốt gốc của bài
      const ghi = (y, t, to, gl, gr, gv) => { const i0 = Math.max(0, Math.round(t * SR)), n = Math.min(y.length, L.length - i0); for (let j = 0; j < n; j++) { const v = y[j] * to; L[i0 + j] += v * gl; R[i0 + j] += v * gr; G[i0 + j] += v * gv; } };
      for (const [cu, tam, to_, lech, bai] of B.lop[i]) {
        const to = to_ * (cu === "tram" || cu === "trong" ? .78 : 1);      // chừa chỗ cho giai điệu, loa nhỏ vẫn nghe ra bài
        const go = GO.has(cu), gl = Math.cos((lech + 1) * Math.PI / 4) * to, gr = Math.sin((lech + 1) * Math.PI / 4) * to, gv = XA[cu] * to, hat_ = cu === "bau" || cu === "nhi" || cu === "sao" || cu === "ken"; let tr = null;
        for (const [b, d, c] of doc(B, bai)) {
          // tay người: lệch vài phần nghìn giây, nặng nhẹ không đều, câu bốn ô dâng lên rồi lắng xuống
          const t = (b + (b % 2 ? B.lac || 0 : 0)) * B.buoc + nn() * (go ? .005 : .011) + (cu === "tranh" ? .008 : 0), cau = (b / B.o % 4) / 4, nh = (b % B.o === 0 ? 1.08 : b % 4 === 0 ? 1 : .84) * (.84 + .20 * Math.sin(Math.PI * cau)) * (1 + .10 * nn()); let y;
          if (go) { const k = cu + c; if (c !== "x" && c !== "o") throw Error("bè gõ chỉ dùng x, o: " + c); y = (nho[k] || (nho[k] = [0, 0, 0, 0].map(() => CU[cu](c === "x", da))))[(nn() + 1) * 2 & 3]; }
          else {
            const bac = BAC.indexOf(c); if (bac < 0) throw Error("nốt lạ: " + c); const f = cao(not(B, bac, tam)), lien = tr && tr[0] + tr[1] === b && hat_ ? tr[2] : 0, k = lien ? "" : cu + bac + "_" + d; y = nho[k] || CU[cu](f, d * B.buoc, lien); if (k) nho[k] = y; tr = [b, d, f];
            // ngón á: nốt ngân dài đầu ô được vuốt dây từ dưới lên
            if (cu === "tranh" && d >= 6 && b % B.o === 0 && b && bac > 1) for (const [q, e] of [[2, .13], [1, .065]]) { const fk = "a" + (bac - q); ghi(nho[fk] || (nho[fk] = CU.tranh(cao(not(B, bac - q, tam)), .2)), t - e, nh * .4, gl, gr, gv); }
          }
          ghi(y, t, nh, gl, gr, gv);
        }
      }
      const vl = vang(G, 0), vr = vang(G, 23), a = new Float32Array(N), b = new Float32Array(N), fl = thap(7800), fr = thap(7800); let s = 0;
      for (let j = 0; j < N + duoi; j++) { const ra = j < N ? 1 : Math.min(1, (N + duoi - j) / (.5 * SR)); a[j % N] += fl(L[j] + vl[j]) * ra; b[j % N] += fr(R[j] + vr[j]) * ra; } for (let j = 0; j < N; j++) s += a[j] * a[j] + b[j] * b[j];
      const g = LUC[i] / Math.sqrt(s / (2 * N) || 1), nen = x => { const z = Math.abs(x); return z < .45 ? x : Math.sign(x) * (.45 + .35 * Math.tanh((z - .45) / .35)); }; for (let j = 0; j < N; j++) { a[j] = nen(a[j] * g); b[j] = nen(b[j] * g); } return [a, b];
    }
    /** tiếng gầm: bỏ phần rít trên 3 kHz, thêm chút vang cho ra dáng ở ngoài trời */
    function keu(id) { hat = 77; const x = KEU[id](), m = new Float32Array(x.length + (.5 * SR | 0)), l = thap(2800), l2 = thap(4200); for (let i = 0; i < x.length; i++) m[i] = l2(l(x[i])); const v = vang(m, 11), y = m.map((z, i) => (z + .4 * v[i]) * Math.min(1, (m.length - i) / (.3 * SR))); let p = 0, s = 0; for (const z of y) { p = Math.max(p, Math.abs(z)); s += z * z; } const g = Math.min(.7 / p, .115 / Math.sqrt(s / y.length)); for (let i = 0; i < y.length; i++) y[i] *= g; return y; }
    return { SR, BAI, MUON, KEU, CU, cao, lam, keu, doc, not, GO, BAC };
  }
  const L = loi(); let tho = null, so = 0; const cho = {};
  /** gọi việc nặng sang Worker; máy không cho dùng Worker thì tính tại chỗ, mỗi lần một lớp */
  function viec(ten, ds) {
    if (tho === null) try { tho = new Worker(URL.createObjectURL(new Blob(["const L=(" + loi + ")();onmessage=e=>{const[i,t,d]=e.data;try{const r=L[t](...d);postMessage([i,r],t==='lam'?r.map(x=>x.buffer):[r.buffer])}catch(x){postMessage([i,null,String(x)])}}"], { type: "text/javascript" }))); tho.onmessage = e => { const [i, r, x] = e.data, c = cho[i]; delete cho[i]; if (c) r ? c[0](r) : c[1](Error(x)); }; tho.onerror = e => { if (e.preventDefault) e.preventDefault(); tho = false; for (const i in cho) { const c = cho[i]; delete cho[i]; c[2](); } }; } catch (e) { tho = false; }
    const taiCho = xong => setTimeout(() => xong(L[ten](...ds)), 30);
    return new Promise((ok, loi_) => { if (!tho) return taiCho(ok); const i = ++so; cho[i] = [ok, loi_, () => taiCho(ok)]; tho.postMessage([i, ten, ds]); });
  }
  const api = { ...L, viec }; root.HNhac = api; if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
