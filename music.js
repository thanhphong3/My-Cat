/* Own music for all eight opponents and own roars for five, synthesized entirely by math, no audio files needed.
   Each track has three equal-length layers playing in sync: [0] base, [1] added from phase 2, [2] added in phase 3 or when form is high.
   All computation lives in lines() so it can run both in a Worker (no stutter in battle) and in node (test_music.js). */
(function (root) {
  function lines() {
    const SAMPLE_RATE = 32000, TAU = Math.PI * 2;
    /* ---- tracks. hooks: seconds per step; o: steps per bar; goc: root note (MIDI number); win2: scale; hoa: root degree of each bar, to check the melody agrees with the bass
       Each part: [instrument, octave, volume, pan, notes]. In the notes: 0..9 a..e are scale degrees, "-" sustain, "." rest. Percussion: x loud, o soft. Shorter parts repeat to fill. */
    const LESSONS = {
      // Cóc Tía: heavy, swaggering, downpour and frog croaks
      toad: { hooks: .15, o: 16, shakeAmt: .12, rootNode: 31, win2: [0, 3, 5, 7, 10], hoa: "00230040", layer: [[
        ["dive", 0, .85, 0, "5..5..5.5...3.4. 5..5..5.5...4.3. 7..7..7.7...5.4. 3..3..3.3...4.3. 5..5..5.5...3.4. 5..5..5.5...4.3. 4..4..4.4...4.4. 5..5..3.5......."],
        ["horn", 3, .42, -.15, "5--54-3-5---..3- 4-3-2-1-0---.... 0-1-2--24-3-2-1- 3-----..3-4-5--- 5--56-5-8---..7- 6-5-4-3-5---.... 4--43-2-1-2-3-4- 5---3---0---...."],
        ["indoors", 0, .9, 0, "x..o..x.x...o.o."], ["intro2", 0, .32, .35, "..x...x...x.x.x."], ["frog", 0, .30, -.4, "............x.x. ................"]], [
        ["animal", 0, .42, .2, "o.xoo.xoo.xoo.xo"], ["scoop2", 0, .22, -.3, "xoooxoooxoooxooo"], ["dodging", 3, .34, .4, "0.3.5.3.0.3.5.3. 0.3.5.3.0.3.5.3. 2.5.7.5.2.5.7.5. 3.6.8.6.3.6.8.6. 0.3.5.3.0.3.5.3. 0.3.5.3.0.3.5.3. 4.7.9.7.4.7.9.7. 5.3.0.3.5.8.a.8."]], [
        ["nhi", 4, .26, .25, "0-------3------- 5-----4-3------- 2-------5------- 3---------4-6--- 5-------8------- 8-----6-5------- 7-------4------- 3-------5-------"],
        ["cluster", 0, .42, .1, "x............... ............x..."], ["indoors", 0, .5, 0, "..........xx..xx"], ["rat3", 2, .4, -.3, "55.555.55.55.555 55.555.55.55.555 77.777.77.77.777 33.333.33.33.333 55.555.55.55.555 55.555.55.55.555 44.444.44.44.444 55.555.53.55.555"]]] },
      // Kim Lý: festival day, bright and quick, the carp leaping the Dragon Gate
      ly: { hooks: .1172, o: 16, rootNode: 26, win2: [0, 2, 4, 7, 9], hoa: "00430413", layer: [[
        ["dive", 0, .72, 0, "5...5.8.5...5.4. 5...5.8.5...3.4. 4...4.7.4...4.3. 3...3.6.3...3.4. 5...5.8.5...5.4. 4...4.7.4...3.2. 1...1.4.1...1.2. 3...3.6.3...4.3."],
        ["star2", 4, .40, -.12, "0-2-3---5---4-3- 2---3-2-0------- 4-5-4-3-4---2-3- 3-----2-1-2-3--- 5-7-8---7-5-4-3- 4---5-4-2------- 1-2-3-1-4-3-2-1- 3---4-3-1-----.."],
        ["dodging", 3, .36, .35, "0.3.5.3.7.5.3.5. 0.3.5.3.7.5.3.5. 4.7.9.7.4.7.9.7. 3.6.8.6.3.6.8.6. 0.3.5.3.7.5.3.5. 4.7.9.7.4.7.9.7. 1.4.6.4.1.4.6.4. 3.6.8.6.a.8.6.8."],
        ["indoors", 0, .72, 0, "x..ox.x.x..ox.oo"], ["beater", 0, .26, .3, "..x...x...x...x."]], [
        ["animal", 0, .42, -.25, "xoxxoxxoxoxxoxxo"], ["cluster", 0, .26, .3, "o.o.o.o.o.o.o.x."], ["rat3", 2, .36, -.35, "0.00.0.00.00.0.0 0.00.0.00.00.0.0 4.44.4.44.44.4.4 3.33.3.33.33.3.3 0.00.0.00.00.0.0 4.44.4.44.44.4.4 1.11.1.11.11.1.1 3.33.3.33.33.3.3"]], [
        ["nhi", 4, .27, .2, "0---3---5---3--- 5-------3------- 4---2---4---5--- 3-------6------- 8---7---5---7--- 7-------4------- 6---4---1---4--- 3-----4-6-------"],
        ["star2", 5, .20, -.3, "3.5.3.5.3.5.3.5. ................ 4.5.4.5.4.5.4.5. ................"], ["cluster", 0, .44, 0, "x............... ........x......."], ["indoors", 0, .5, 0, "......xx......xx"]]] },
      // Chú Tễu: chèo folk stage, rice drum, call and response
      puppet: { hooks: .134, o: 16, shakeAmt: .22, rootNode: 31, win2: [0, 2, 4, 7, 9], hoa: "00330410", layer: [[
        ["dive", 0, .7, 0, "5...3...5...3.4. 5...3...5...4.3. 3...6...3...6.4. 3...6...3.4.3... 5...3...5...3.4. 4...7...4...3.2. 1...4...1...4.2. 5...3...5......."],
        ["nhi", 3, .36, -.15, "3-4-5-4-3-2-3--- 2-3-2-1-0---0-1- 2--23-2-1--12-1- 0-1-2-1-3---3-4- 5-5-4-5-7-5-4-3- 4-4-3-4-5-4-3-2- 1-2-3-2-1-2-4-3- 2-1-0---0-..0-.."],
        ["animal", 0, .62, .1, "x..xo.x.x..xo.oo x..xo.x.x.xxo.x."], ["beater", 0, .34, .35, "x...x...x...x.x."], ["intro2", 0, .24, -.35, "..o...o...o...oo"], ["indoors", 0, .5, 0, "x.......x......."]], [
        ["dodging", 3, .36, .4, "0.3.2.3.0.3.2.3. 0.3.2.3.5.3.2.3. 3.6.5.6.3.6.5.6. 3.6.5.6.8.6.5.6. 0.3.2.3.0.3.2.3. 4.7.6.7.4.7.6.7. 1.4.3.4.1.4.3.4. 5.7.8.7.5.3.2.0."], ["scoop2", 0, .22, -.3, "xoxoxoxoxoxoxoxo"], ["indoors", 0, .55, 0, "..x...x...x.x.x."]], [
        ["star2", 4, .30, .2, "................ 5-7-8-7-5---3-5- ................ 3-5-6-5-8---6-8- ................ 7-8-9-7-9---8-7- ................ 5-7-8-a-a-------"],
        ["animal", 0, .5, -.2, "xooxooxoxooxooxo"], ["cluster", 0, .42, 0, "x............... ..............x."], ["horn", 3, .20, -.3, "0---.0--3---.3-- 0---.0--3---.... 3---.3--6---.6-- 3---.3--6---...."]]] },
      // Kim Quy: slow, majestic, bells, gongs and monochord
      turtle: { hooks: .1786, o: 16, rootNode: 26, win2: [0, 2, 5, 7, 9], hoa: "00223300", layer: [[
        ["dive", 0, .8, 0, "5-------3---4--- 5-------3---4--- 2-------2---3--- 2-------2---3--- 3-------3---4--- 3-------3---4--- 5-------3---1--- 5-----------3-4-"],
        ["gourd", 4, .46, -.1, "3-------5---4--- 3---2---0------- 2-------3-4-5--- 4---3---2------- 3-------6---5--- 4---5-4-3------- 5---4-3-2---1--- 0-------0-1-2---"],
        ["gong", 1, .52, .1, "0............... ................ 2............... ................ 3............... ................ 0............... ................"],
        ["indoors", 0, .95, 0, "x.....o.x...o..."], ["bell", 4, .22, .35, "........5....... ........3....... ........7....... ........4....... ........6....... ........3....... ........5....... ........0......."]], [
        ["animal", 0, .5, .2, "x.ooo.xoo.xoo.oo"], ["rat3", 2, .42, -.35, "0.0.0.0.0.0.0.0. 0.0.0.0.0.0.0.0. 2.2.2.2.2.2.2.2. 2.2.2.2.2.2.2.2. 3.3.3.3.3.3.3.3. 3.3.3.3.3.3.3.3. 0.0.0.0.0.0.0.0. 0.0.0.0.0.0.3.4."], ["dodging", 3, .30, .4, "0.3.5.3.5.3.8.5. 0.3.5.3.5.3.8.5. 2.5.7.5.7.5.a.7. 2.5.7.5.7.5.a.7. 3.6.8.6.8.6.b.8. 3.6.8.6.8.6.b.8. 0.3.5.3.5.3.8.5. 0.3.5.3.5.8.a.8."]], [
        ["nhi", 4, .30, .25, "5-------8---7--- 8---7---5------- 7-------8-9-a--- 9---8---7------- 8-------b---a--- 9---a-9-8------- a---9-8-7---6--- 5-------5-6-7---"],
        ["cluster", 0, .5, 0, "x...............  ........x......."], ["indoors", 0, .65, 0, "..x...x...x.x.xx"], ["animal", 0, .4, -.25, "oooxoooxoooxoxxx"]]] },
      // Dạ Điệp: triple time, wind chimes, beautiful and cold
      moth: { hooks: .112, o: 12, rootNode: 33, win2: [0, 2, 3, 7, 8], hoa: "004300234433", layer: [[
        ["dive", 0, .62, 0, "5-----3----- 5-----3----- 4-----4----- 3-----3----- 5-----3----- 5-----3----- 2-----2----- 3-----3----- 4-----4----- 4-----4----- 3-----3----- 3-----3-----"],
        ["bell", 3, .44, -.12, "5-----7----- 8-----7--6-- 7-----5----- 6-------..3- 5-----7----- 8--9--8--7-- 7-----8----- 6----------- 9-----7----- 5--7--9----- 8-----6----- 3--1--3--6--"],
        ["dodging", 2, .34, .35, "0.2.3.5.3.2. 0.2.3.5.3.2. 4.5.7.9.7.5. 3.6.8.6.3.1. 0.2.3.5.3.2. 0.2.3.5.3.2. 2.3.7.8.7.3. 3.6.8.6.3.1. 4.5.7.9.7.5. 4.5.7.9.7.5. 3.6.8.b.8.6. 3.6.8.6.3.1."],
        ["indoors", 0, .55, 0, "x.....o....."], ["scoop2", 0, .20, .3, "..x..x..x..x"]], [
        ["star2", 3, .32, .2, "3----------- 5-----3----- 4-----5----- 6----------- 3----------- 5-----8----- 7----------- 8-----6----- 4-----5----- 7----------- 6-----8----- 6-----------"],
        ["animal", 0, .42, -.2, "x.oo.ox.oo.o"], ["rat3", 2, .30, -.35, "0..0..0..0.. 0..0..0..0.. 4..4..4..4.. 3..3..3..3.."]], [
        ["nhi", 4, .28, -.2, "5-----5--7-- 8----------- 9-----7----- 8-----6----- 5-----7----- a-----8----- 7-----8----- b----------- 9-----a----- c-----9----- b-----8----- 6-----------"],
        ["cluster", 0, .36, .1, "x........... ............"], ["dodging", 3, .28, .4, "532532532532 532532532532 975975975975 863863863863 532532532532 532532532532 873873873873 863863863863 975975975975 975975975975 b86b86b86b86 863863863863"], ["indoors", 0, .6, 0, "...o..x..o.x"]]] },
      // Nguyệt Ảnh: fast, fierce; layer 2 is a flute echoing the melody half a bar late, like a trailing shadow
      moonshade: { hooks: .1042, o: 16, rootNode: 28, win2: [0, 3, 5, 7, 10], hoa: "00420143", layer: [[
        ["dive", 0, .72, 0, "5.5.5.5.5.5.4.5. 5.5.5.5.5.5.8.5. 4.4.4.4.4.4.3.4. 7.7.7.7.7.7.6.7. 5.5.5.5.5.5.4.5. 6.6.6.6.6.6.5.6. 4.4.4.4.4.4.7.4. 3.3.3.3.3.3.4.3."],
        ["nhi", 3, .38, -.18, "5---3-4-5-----6- 7-6-5-4-5------- 4---6-7-6-----5- 7---6-5-4-5-3--- 8---7-6-8-----9- 8-7-6-5-6------- 7---6-7-9-----8- 8-----7-6-4-3---"],
        ["indoors", 0, .9, 0, "x..x..x.x..x..oo"], ["beater", 0, .24, .3, "....x.......x..."], ["scoop2", 0, .18, -.3, "o.o.o.o.o.o.o.o."]], [
        ["star2", 4, .24, .4, "........5---3-4- 5-----6-7-6-5-4- 5-------4---6-7- 6-----5-7---6-5- 4-5-3---8---7-6- 8-----9-8-7-6-5- 6-------7---6-7- 9-----8-8-----7-"],
        ["animal", 0, .46, .2, "x.oox.oox.oox.xo"], ["rat3", 2, .36, -.35, "0.00.00.0.00.00. 0.00.00.0.00.00. 4.44.44.4.44.44. 2.22.22.2.22.22. 0.00.00.0.00.00. 1.11.11.1.11.11. 4.44.44.4.44.44. 3.33.33.3.33.33."]], [
        ["dodging", 3, .32, .35, "0350350350350350 0350350350350350 4794794794794794 2572572572572572 0350350350350350 1461461461461461 4794794794794794 3683683683683683"],
        ["cluster", 0, .46, 0, "x............... x.......x......."], ["indoors", 0, .6, 0, "..x...x...x...xx"], ["nhi", 4, .20, .1, "5-------8------- 7-------5------- 6-------4------- 7-------9------- 8-------a------- 8-------6------- 9-------7------- 8-------6-------"]]] },
      // Đăng Long: dragon-dance drums and festival horns, a suspended scale that sounds both cheerful and grand
      lanternDragon: { hooks: .125, o: 16, shakeAmt: .08, rootNode: 28, win2: [0, 2, 5, 7, 10], hoa: "00330214", layer: [[
        ["dive", 0, .78, 0, "5..55.5.5..53.4. 5..55.5.5..54.3. 3..33.3.3..32.3. 3..33.3.6..65.4. 5..55.5.5..53.4. 2..22.2.7..75.4. 1..11.1.6..65.3. 4..44.4.4..43.4."],
        ["horn", 3, .38, -.14, "5---3-5-7---5-3- 4-5-7-8-7------- 8---7-8-a---8-7- 5-7-8---6------- 5---3-5-7---8-a- 9-8-7---9---7--- 8-7-6---3-4-6--- 4---6---4-5-7-9-"],
        ["dodging", 3, .30, .35, "0.3.5.3.7.5.3.5. 0.3.5.3.7.5.3.5. 3.6.8.6.3.6.8.6. 3.6.8.6.3.6.8.6. 0.3.5.3.7.5.3.5. 2.4.7.4.2.4.7.4. 1.3.6.3.1.3.6.3. 4.6.9.6.4.6.9.6."],
        ["indoors", 0, .92, 0, "x..xo.x.x..xoxoo x..xo.x.x.xxo.xx"], ["beater", 0, .26, .3, "..x...x...x...x."]], [
        ["animal", 0, .46, -.22, "x.xxo.xxx.xxoxxo"], ["cluster", 0, .28, .3, "o.o.x.o.o.o.x.oo"], ["rat3", 2, .34, -.35, "0.00.0.00.00.0.0 0.00.0.00.00.0.0 3.33.3.33.33.3.3 3.33.3.33.33.3.3 0.00.0.00.00.0.0 2.22.2.22.22.2.2 1.11.1.11.11.1.1 4.44.4.44.44.4.4"],
        ["star2", 4, .24, .22, "0---------2-3--- 5-------4-3-2--- 3---------4-6--- 8-----7-6------- 0-----2-3---5--- 7---5---4------- 6---3---1---3--- 4-----3-1-2-4---"]], [
        ["nhi", 3, .34, .2, "5-------7---8--- a-------8---7--- 8-----a-b------- a---8---6------- 5---7---8---a--- c-----b-a---9--- b-----a-8---6--- 9---b---e-------"],
        ["gong", 1, .46, .1, "0............... ................ 3............... ................ 0............... ................ 1............... 4..............."],
        ["cluster", 0, .44, 0, "x............... ........x...x..."], ["indoors", 0, .55, 0, "..x...x...x.xxxx"]]] },
      // Giáp Uyên: seven-beat (3 + 2 + 2) lurching like a sideways crab, woodblock clacking like pincers
      crab: { hooks: .15, o: 14, rootNode: 26, win2: [0, 3, 5, 7, 8], hoa: "00441203", layer: [[
        ["dive", 0, .85, 0, "5.55..5...5.4. 5.55..5...3.4. 4.44..4...4.3. 4.44..4...2.3. 1.11..6...6.5. 2.22..7...7.6. 5.55..5...5.4. 3.33..3...3.4."],
        ["horn", 3, .38, -.14, "5-----4-3---.. 5-----6-7-6-5- 4-----3-2---.. 4-----5-6-5-4- 6-----5-4-3-2- 7-----6-5-4-2- 8---7-5---4-3- 3-----5-6-5-3-"],
        ["indoors", 0, 1, 0, "x.....x...x.oo x..o..x...x.o."], ["intro2", 0, .34, .35, "..xo....xo..xo"], ["beater", 0, .22, -.35, "x...x...x...x. .x...x...x...x"],
        ["gong", 1, .44, .1, "0............. .............. 4............. .............. 1............. .............. 0............. .............."]], [
        ["animal", 0, .48, -.2, "xooxooxoxoxoxo"], ["rat3", 2, .40, -.35, "0.00.00.0.00.0 0.00.00.0.00.0 4.44.44.4.44.4 4.44.44.4.44.4 1.11.11.1.11.1 2.22.22.2.22.2 0.00.00.0.00.0 3.33.33.3.33.3"],
        ["dodging", 3, .32, .38, "0.1.3.5.3.1.3. 0.1.3.5.3.1.3. 4.6.7.9.7.6.4. 4.6.7.9.7.6.4. 1.3.5.6.5.3.1. 2.4.5.7.5.4.2. 0.1.3.5.3.1.3. 3.5.6.8.6.5.3."]], [
        ["nhi", 3, .34, .2, "5-------6-7-8- a-----9-8----- 9-------7-6-4- b-----a-9----- b-------a-8-6- c-----b-a-9-7- a-------8-5-8- 8-----a-b-a-8-"],
        ["horn", 2, .26, -.25, "5-..5-..5-5-.. 5-..5-..5-5-.. 4-..4-..4-4-.. 4-..4-..4-4-.. 6-..6-..6-6-.. 7-..7-..7-7-.. 5-..5-..5-5-.. 3-..3-..3-3-.."],
        ["cluster", 0, .44, 0, "x............. ......x...x..."], ["indoors", 0, .6, 0, "......x...x.xx"]]] },
      // Mandarin Cat and the wooden hand: the rats' wedding, shawm and small drum in a bridal procession, merry yet sneaky
      pants: { hooks: .125, o: 16, shakeAmt: .16, rootNode: 29, win2: [0, 2, 4, 7, 9], hoa: "00330430", layer: [[
        ["dive", 0, .74, 0, "5...5.3.5...3.4. 5...5.3.5...4.3. 3...3.6.3...3.4. 3...3.6.3...6.4. 5...5.3.5...3.2. 4...4.7.4...4.3. 3...3.6.3...3.4. 5...3...5......."],
        ["horn", 3, .38, -.14, "5-5-7-5-3---5-3- 2-3-2-0-3------- 3-3-5-3-6---5-3- 5-3-2-3-1------- 5-5-7-5-8---7-5- 4-5-7-5-4---2-4- 3-5-3-2-1---2-3- 5-------0---...."],
        ["indoors", 0, .78, 0, "x..ox.x.x..ox.xo"], ["beater", 0, .30, .3, "x...x...x.x.x..."], ["intro2", 0, .26, -.35, "..o...o...o.o.o."]], [
        ["animal", 0, .46, -.22, "xooxxoxoxooxxoxo"], ["dodging", 3, .34, .38, "0.3.5.7.5.3.5.3. 0.3.5.7.5.3.5.3. 3.6.8.6.3.6.8.6. 3.6.8.6.3.6.8.6. 0.3.5.7.5.3.5.3. 4.7.9.7.4.7.9.7. 3.6.8.6.3.6.8.6. 0.3.5.7.8.7.5.3."], ["scoop2", 0, .20, -.3, "xoxoxoxoxoxoxoxo"]], [
        ["star2", 4, .30, .2, "0---2---3---2--- 5-------3---2--- 3---5---6---5--- 8-------6---5--- 5---7---8---7--- 9-------7---4--- 6---5---3---1--- 0-------3-------"],
        ["cluster", 0, .42, 0, "x............... ............x.x."], ["indoors", 0, .52, 0, "......xx......xx"], ["rat3", 2, .34, -.35, "0.00.0.00.00.0.0 0.00.0.00.00.0.0 3.33.3.33.33.3.3 3.33.3.33.33.3.3 0.00.0.00.00.0.0 4.44.4.44.44.4.4 3.33.3.33.33.3.3 0.00.0.00.00.0.0"]]] },
      // Book of Heaven: slow monochord over a page-turning beat, growing more urgent like someone collecting a debt
      ledger: { hooks: .142, o: 16, rootNode: 28, win2: [0, 3, 5, 7, 10], hoa: "00224430", layer: [[
        ["dive", 0, .80, 0, "5-----5.5---4--- 5-----5.5---3--- 2-----2.7---2--- 2-----2.7---3--- 4-----4.4---3--- 4-----4.4---2--- 3-----3.3---4--- 5-----5.5---4---"],
        ["gourd", 4, .44, -.1, "3-----5---4-3--- 2---3---0------- 4-----5---7-5--- 4---3---2------- 7-----6---4-6--- 5---4---2------- 3---5-6-8---6--- 5---4-3-0-------"],
        ["indoors", 0, .82, 0, "x.....o.x..o...."], ["beater", 0, .24, .35, "..o.x.o...o.x.oo"], ["bell", 4, .20, .3, "0.......5....... 3............... 2.......7....... 4............... 4.......6....... 2............... 3.......8....... 5..............."]], [
        ["animal", 0, .46, .2, "x.oox.oox.oox.xo"], ["rat3", 2, .40, -.35, "0.0.0.0.0.0.0.0. 0.0.0.0.0.0.0.0. 2.2.2.2.2.2.2.2. 2.2.2.2.2.2.2.2. 4.4.4.4.4.4.4.4. 4.4.4.4.4.4.4.4. 3.3.3.3.3.3.3.3. 0.0.0.0.0.0.3.4."], ["scoop2", 0, .22, -.25, "ooxoooxoooxoooxo"]], [
        ["nhi", 3, .32, .22, "5-------8---7--- 6---5---3------- 7-------9---7--- 6---5---7------- 9-------b---9--- 7---6---4------- 8-------a---8--- 7---6---5-------"],
        ["dodging", 3, .30, .4, "0353035303530353 0353035303530353 2575257525752575 2575257525752575 4797479747974797 4797479747974797 3686368636863686 0353035303534768"], ["cluster", 0, .42, 0, "x............... ........x......."], ["indoors", 0, .56, 0, "..x...x...x.x.xx"]]] },
      // Jade Rabbit: slow and sad, steady pestle strikes under the flute
      breath: { hooks: .172, o: 16, rootNode: 33, win2: [0, 3, 5, 7, 10], hoa: "00330440", layer: [[
        ["dive", 0, .74, 0, "5-------5---4--- 5-------5---3--- 3-------3---4--- 3-------3---2--- 5-------5---3--- 4-------4---3--- 4-------4---4--- 5-------5-------"],
        ["star2", 4, .40, -.12, "3-----2-0------- 0---2---3------- 3-----5-6------- 5---3---1------- 5-----3-2---0--- 2---4---2------- 4-----5-4---2--- 0---------------"],
        ["dodging", 3, .32, .35, "0...3...5...3... 0...3...5...3... 3...6...8...6... 3...6...8...6... 0...3...5...3... 4...7...9...7... 4...7...9...7... 0...3...5...8..."], ["intro2", 0, .34, .25, "x.....o.x.....o."]], [
        ["animal", 0, .36, -.2, "x..o..x...o.x..."], ["rat3", 2, .32, -.35, "0...0...0...0... 0...0...0...0... 3...3...3...3... 3...3...3...3... 0...0...0...0... 4...4...4...4... 4...4...4...4... 0...0...0...0..."], ["scoop2", 0, .18, .3, "..x...x...x...x."]], [
        ["nhi", 4, .30, .2, "0-------3------- 5-------3------- 6-------8------- 6-------3------- 5-------3------- 4-------7------- 4-------2------- 0---------------"],
        ["cluster", 0, .32, 0, "x............... ................"], ["indoors", 0, .46, 0, "x.......x.....o."]]] },
      // Endless Night: the lullaby tune underneath, but low and heavy; thicker as the fight goes on
      cosmos: { hooks: .156, o: 16, rootNode: 28, win2: [0, 3, 5, 7, 10], hoa: "00440330", layer: [[
        ["dive", 0, .84, 0, "5---5---5---4--- 5---5---5---3--- 4---4---4---3--- 4---4---4---2--- 5---5---5---4--- 3---3---3---4--- 3---3---3---2--- 5---5---5-------"],
        ["gourd", 4, .44, -.1, "3---5---3---2--- 0-------2---3--- 4---7---6---4--- 2-------4------- 5---3---2---0--- 3---5---6---5--- 3-------1------- 0---------------"],
        ["indoors", 0, .74, 0, "x.......o...x..."], ["bell", 4, .20, .3, "0............... 3............... 4............... 2............... 0............... 3............... 6............... 0..............."]], [
        ["animal", 0, .42, .2, "x..ox..ox..ox.o."], ["rat3", 2, .36, -.35, "0.0.0.0.0.0.0.0. 0.0.0.0.0.0.0.0. 4.4.4.4.4.4.4.4. 4.4.4.4.4.4.4.4. 0.0.0.0.0.0.0.0. 3.3.3.3.3.3.3.3. 3.3.3.3.3.3.3.3. 0.0.0.0.0.0.0.0."]], [
        ["nhi", 3, .34, .22, "5-------8------- 5-------3------- 7-------9------- 7-------4------- 8-------5------- 6-------8------- 6-------3------- 5---------------"],
        ["dodging", 3, .30, .4, "0353035303530353 0353035303530353 4797479747974797 4797479747974797 0353035303530353 3686368636863686 3686368636863686 0353035303530353"], ["cluster", 0, .36, 0, "x............... ................"], ["indoors", 0, .52, 0, "..x...x...x...xx"]]] },
      // Grandma Sen's lullaby: one monochord, one distant flute
      lullaby: { hooks: .24, o: 16, rootNode: 33, win2: [0, 2, 4, 7, 9], hoa: "00330040", layer: [[
        ["gourd", 4, .44, 0, "3---2---0------- 0---2---3---2--- 3---1---3------- 5---3---1------- 3---5---3---2--- 0-------2---3--- 4---2---1------- 0---------------"],
        ["dodging", 3, .28, .3, "0.......3....... 5.......3....... 3.......6....... 8.......6....... 0.......3....... 5.......3....... 4.......7....... 5.......0......."],
        ["dive", 0, .46, 0, "5--------------- 5--------------- 3--------------- 3--------------- 5--------------- 5--------------- 4--------------- 5---------------"]], [
        ["star2", 4, .24, -.25, "0--------------- 3-------5------- 6--------------- 3--------------- 5--------------- 3--------------- 4--------------- 0---------------"], ["beater", 0, .10, .3, "x.......x......."]], [
        ["nhi", 3, .24, .2, "3--------------- 5--------------- 6--------------- 3--------------- 5--------------- 3--------------- 7--------------- 5---------------"], ["bell", 5, .10, -.3, "0............... ................"]]] },
    };
    const BORROW = { shard: "pants" };      // the wooden hand shares the wedding music with the Mandarin Cat, since it is the mandarin's hand
    const TIERS = "0123456789abcde", WOOD = new Set(["indoors", "animal", "beater", "intro2", "cluster", "scoop2", "frog"]);
    let particles = 7; const noise = () => { particles = (particles * 1664525 + 1013904223) >>> 0; return particles / 2147483648 - 1; };      // seeded noise: produces the same take every time
    const high_ = m => 440 * Math.pow(2, (m - 69) / 12), pinch = (x, a, b) => x < a ? a : x > b ? b : x;
    /** read a part into a note list [step, length in steps, degree or x/o] */
    function portrait(B, piece) {
      const bs = piece.trim().split(/\s+/), ledger = B.hoa.length, r = []; for (const b of bs) if (b.length !== B.o) throw Error("ô nhịp sai độ dài: " + b);
      if (ledger % bs.length) throw Error("số ô không chia hết: " + bs.length); let isEnding = null;
      for (let i = 0; i < ledger * B.o; i++) { const c = bs[(i / B.o | 0) % bs.length][i % B.o]; if (c === "-") { if (isEnding) isEnding[1]++; } else if (c === ".") isEnding = null; else { isEnding = [i, 1, c]; r.push(isEnding); } } return r;
    }
    const not = (B, tier, plane_) => B.rootNode + 12 * plane_ + B.win2[tier % B.win2.length] + 12 * Math.floor(tier / B.win2.length);

    /* ---- instruments: each function returns a mono sample array */
    const membrane = s => new Float32Array(Math.ceil(s * SAMPLE_RATE)), crab = (i, n, rooster2, isEnding) => Math.min(1, i / (rooster2 * SAMPLE_RATE), (n - i) / (isEnding * SAMPLE_RATE));
    /** two-pole resonant filter */
    const whirl = (f, q) => { const w = TAU * f / SAMPLE_RATE, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
    /** non-harsh sawtooth: corrected at the discontinuity */
    const gear = () => { let p = 0; return f => { const d = f / SAMPLE_RATE; p += d; if (p >= 1) p -= 1; let y = 2 * p - 1; if (p < d) { const t = p / d; y -= t + t - t * t - 1; } else if (p > 1 - d) { const t = (p - 1) / d; y -= t * t + t + t + 1; } return y; }; };
    /** plucked string (Karplus–Strong) */
    function thread(f, overreach, setPhase, hideAll2) { const n = Math.ceil(overreach * SAMPLE_RATE), y = new Float32Array(n), T = SAMPLE_RATE / f - 1.5, L = Math.floor(T), fr = T - L, b = new Float32Array(L + 2); let s = 0; for (let i = 0; i < b.length; i++) { s += (noise() - s) * setPhase; b[i] = s; } let tb = 0; for (const v of b) tb += v / b.length; for (let i = 0; i < b.length; i++) b[i] -= tb; let j = 0, tr = 0; const N = b.length; for (let i = 0; i < n; i++) { const a = b[j], c = b[(j + 1) % N], v = a + (c - a) * (1 - fr); y[i] = a * Math.min(1, (n - i) / 400); b[j] = hideAll2 * .5 * (v + tr); tr = v; j = (j + 1) % N; } return y; }
    /** sustained tone with glide: f0 is the previous note, vibrato grows toward the end */
    const short = (f, f0, overreach, shake2, depth_, tan) => { let p = 0; return i => { const t = i / SAMPLE_RATE, g = f0 ? Math.exp(-t / .035) : 0, r = pinch((t - .18) / .3, 0, 1); p += tan / SAMPLE_RATE; return f * Math.pow(2, (g * Math.log2((f0 || f) / f)) + r * depth_ / 12 * Math.sin(TAU * p)) * (1 + shake2 * 0); }; };
    const LAST_CAT_POSE = {
      dodging(f, d) { return thread(f, Math.max(.9, d + .5), .75, .9965); },
      rat3(f, d) { return thread(f, Math.max(.35, d + .15), .5, .985); },
      dive(f, d) { const n = Math.ceil((d + .08) * SAMPLE_RATE), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, p = TAU * f * t; y[i] = Math.tanh(1.7 * (Math.sin(p) + .5 * Math.sin(2 * p) + .26 * Math.sin(3 * p) + .12 * Math.sin(4 * p))) * (.35 + .65 * Math.exp(-t * 3.2)) * crab(i, n, .006, .06) * .8; } return y; },
      gourd(f, d, f0) { const n = Math.ceil((d + .5) * SAMPLE_RATE), y = new Float32Array(n), F = short(f, f0 || f * .89, d, 0, .32, 5.4); let p = 0; for (let i = 0; i < n; i++) { p += TAU * F(i) / SAMPLE_RATE; const t = i / SAMPLE_RATE; y[i] = (Math.sin(p) + .42 * Math.sin(2 * p) * Math.exp(-t * 2) + .2 * Math.sin(3 * p) * Math.exp(-t * 4) + .1 * Math.sin(5 * p) * Math.exp(-t * 7)) * (.35 + .65 * Math.exp(-t * 1.3)) * crab(i, n, .008, .45) * .75; } return y; },
      star2(f, d, f0) { const n = Math.ceil((d + .09) * SAMPLE_RATE), y = new Float32Array(n), F = short(f, f0, d, 0, .16, 5.2), hoi = whirl(Math.min(f * 2, 7000), 1.6); let p = 0; for (let i = 0; i < n; i++) { p += TAU * F(i) / SAMPLE_RATE; const t = i / SAMPLE_RATE, shuttle = .10 + .35 * Math.exp(-t * 22); y[i] = (Math.sin(p) + .22 * Math.sin(2 * p) + .08 * Math.sin(3 * p) + hoi(noise()) * shuttle) * crab(i, n, .035, .08) * (.86 + .14 * Math.sin(TAU * 5.2 * t) * pinch((t - .2) / .3, 0, 1)) * .8; } return y; },
      nhi(f, d, f0) { const n = Math.ceil((d + .08) * SAMPLE_RATE), y = new Float32Array(n), F = short(f, f0, d, 0, .30, 5.8), o = gear(), a = whirl(520, 1.1), b = whirl(1250, 1.8), c = whirl(2700, 2.4); for (let i = 0; i < n; i++) { const x = o(F(i)) + .05 * noise(); y[i] = (a(x) * 1.1 + b(x) * .9 + c(x) * .45 + x * .06) * crab(i, n, .03, .07); } return y; },
      horn(f, d, f0) { const n = Math.ceil((d + .06) * SAMPLE_RATE), y = new Float32Array(n), F = short(f, f0, d, 0, .22, 5), o = gear(), a = whirl(900, 2.2), b = whirl(1900, 3), c = whirl(320, .9); for (let i = 0; i < n; i++) { const x = o(F(i)); y[i] = Math.tanh(1.6 * (a(x) + .55 * b(x) + .8 * c(x))) * crab(i, n, .018, .05) * .85; } return y; },
      bell(f) { const n = Math.ceil(2.1 * SAMPLE_RATE), y = new Float32Array(n), H = [[1, 1, 1.9], [2.756, .5, 3.6], [5.404, .24, 6.5], [8.93, .1, 11]]; for (const [h, a, k] of H) if (f * h < SAMPLE_RATE * .46) for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE; y[i] += a * Math.sin(TAU * f * h * t) * Math.exp(-t * k); } for (let i = 0; i < n; i++) y[i] *= crab(i, n, .003, .2) * .6; return y; },
      gong(f) { const n = Math.ceil(4.2 * SAMPLE_RATE), y = new Float32Array(n), H = [[1, 1, .8, .02], [1.51, .5, 1.1, .05], [2.02, .6, 1, .09], [2.74, .38, 1.5, .14], [3.38, .3, 1.8, .2], [4.6, .2, 2.4, .26], [6.1, .13, 3.2, .3]]; for (const [h, a, k, v] of H) for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE; y[i] += a * Math.sin(TAU * f * h * t * (1 + .0012 * Math.sin(TAU * 1.3 * t))) * Math.exp(-t * k) * (1 - Math.exp(-t / v)); } for (let i = 0; i < n; i++) y[i] *= crab(i, n, .004, .6) * .55; return y; },
      indoors(m) { const n = Math.ceil(.55 * SAMPLE_RATE), y = new Float32Array(n), l = whirl(900, .8); let p = 0; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE; p += TAU * (56 + 98 * Math.exp(-t * 26)) / SAMPLE_RATE; y[i] = (Math.sin(p) * Math.exp(-t * 7.5) + .3 * Math.sin(p * 1.6) * Math.exp(-t * 16) + l(noise()) * 1.1 * Math.exp(-t * 60)) * crab(i, n, .001, .1) * (m ? 1 : .55); } return y; },
      animal(m, g = 196) { const n = Math.ceil(.22 * SAMPLE_RATE), y = new Float32Array(n), l = whirl(1900, .7); let p = 0; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE; p += TAU * g * (1 + .6 * Math.exp(-t * 45)) / SAMPLE_RATE; y[i] = (Math.sin(p) * Math.exp(-t * 20) + l(noise()) * .9 * Math.exp(-t * 55)) * crab(i, n, .001, .04) * (m ? 1 : .5); } return y; },
      beater(m) { const n = Math.ceil(.09 * SAMPLE_RATE), y = new Float32Array(n), l = whirl(2300, 2.6), k = whirl(1250, 5); for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, x = noise() * Math.exp(-t * 70); y[i] = (l(x) * 2 + k(x) * 1.6) * crab(i, n, .0005, .02) * (m ? 1 : .55); } return y; },
      intro2(m) { const n = Math.ceil(.16 * SAMPLE_RATE), y = new Float32Array(n), f = m ? 560 : 470; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE; y[i] = (Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 1.52 * t) * Math.exp(-t * 40)) * Math.exp(-t * 32) * crab(i, n, .001, .03) * (m ? 1 : .6); } return y; },
      cluster(m) { const n = Math.ceil((m ? 1.3 : .09) * SAMPLE_RATE), y = new Float32Array(n), a = whirl(5200, .8), b = whirl(8800, 1.2); for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, x = noise(); y[i] = (a(x) + b(x)) * Math.exp(-t * (m ? 3.4 : 48)) * crab(i, n, .001, .02) * (m ? .8 : .6); } return y; },
      scoop2(m) { const n = Math.ceil(.06 * SAMPLE_RATE), y = new Float32Array(n), a = whirl(6400, 1.1); for (let i = 0; i < n; i++) y[i] = a(noise()) * crab(i, n, .012, .04) * (m ? 1.2 : .7); return y; },
      frog(m) { return toad(.24, 118, 31, m ? 1 : .6); },
    };
    /** croak: a sawtooth gated at a very fast rate, through two mouth cavities */
    function toad(overreach, f, beat2, to) { const n = Math.ceil(overreach * SAMPLE_RATE), y = new Float32Array(n), o = gear(), a = whirl(430, 2.4), b = whirl(980, 3); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += beat2 * (1 + .5 * u) / SAMPLE_RATE; const c = p % 1, g = c < .55 ? Math.sin(Math.PI * c / .55) : 0; const x = o(f * (1 + .25 * u)) * g; y[i] = Math.tanh(2.2 * (a(x) + .7 * b(x))) * crab(i, n, .01, .05) * to; } return y; }

    /* ---- own roars */
    const ROARS2 = {
      toad() { const y = membrane(1.7), cast = (z, t0, g) => { const k = t0 * SAMPLE_RATE | 0; for (let i = 0; i < z.length && k + i < y.length; i++) y[k + i] += z[i] * g; }; cast(toad(.42, 86, 24, 1), 0, .9); cast(toad(.95, 72, 21, 1), .52, 1.1); cast(LAST_CAT_POSE.indoors(1), 0, .5); cast(LAST_CAT_POSE.indoors(1), .52, .7); return y; },
      ly() { const y = membrane(1.9), n = y.length, a = whirl(700, .9), b = whirl(1800, .8); let p = 0, q = 0; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, u = i / n, s = Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 1.5, x = noise(); p += TAU * (70 + 210 * u * u) / SAMPLE_RATE; q += TAU * (420 + 900 * u + 160 * Math.sin(TAU * 11 * t)) / SAMPLE_RATE; y[i] = ((a(x) * 1.3 + b(x) * .9 * u) * s + Math.tanh(1.5 * Math.sin(p)) * .55 * s + Math.sin(q) * .16 * s * (.5 + .5 * Math.sin(TAU * 17 * t))) * crab(i, n, .03, .3); } return y; },
      turtle() { const y = membrane(2.8), n = y.length, g = LAST_CAT_POSE.gong(65.4), o = gear(), a = whirl(210, 1.6), b = whirl(520, 2.2); for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, u = i / n, x = o((52 - 14 * u) * (1 + .03 * Math.sin(TAU * 6 * t))); y[i] = g[i] * .9 + Math.tanh(1.9 * (a(x) + .6 * b(x))) * .7 * Math.sin(Math.PI * Math.min(1, u * 1.6 + .02)) * crab(i, n, .08, .3); } return y; },
      moth() { const y = membrane(1.6), n = y.length, w = whirl(2600, .8); let p = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, u = i / n, e = crab(i, n, .04, .5); m += TAU * (31 - 12 * u) / SAMPLE_RATE; p += TAU * (980 + 520 * Math.sin(Math.PI * u) + 210 * Math.sin(m)) / SAMPLE_RATE; const scene = Math.max(0, Math.sin(m)) ** 2; y[i] = (Math.sin(p) * .34 * (.4 + .6 * scene) + Math.sin(p * 1.503) * .2 * scene + w(noise()) * .9 * scene * (1 - .5 * u) + Math.sin(TAU * 98 * t) * .22) * e; } return y; },
      moonshade() { const y = membrane(1.5), n = y.length, o = gear(), v = gear(), b1 = whirl(620, 3), b2 = whirl(1150, 4), b3 = whirl(1750, 4), b4 = whirl(2900, 5); for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, u = i / n, f = 300 + 330 * Math.sin(Math.PI * Math.pow(u, .7)) + 14 * Math.sin(TAU * 27 * t), x = o(f) + .7 * v(f * .5) + .12 * noise(), intro2 = Math.sin(Math.PI * Math.pow(u, .8)); y[i] = Math.tanh(2.3 * (b1(x) * (1 - .4 * intro2) + b2(x) * intro2 * 1.1 + b3(x) * (1 - intro2) * .7 + b4(x) * .35)) * crab(i, n, .05, .35) * .85; } return y; },
    };

    /** creaking wood: notches pop one by one, faster and faster */
    const creak = (overreach, autoPlay, darkness, f, to) => { const n = Math.ceil(overreach * SAMPLE_RATE), y = new Float32Array(n), a = whirl(f, 7), b = whirl(f * 2.3, 6), c = whirl(f * .46, 4); let p = 0, k = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (autoPlay + (darkness - autoPlay) * u) / SAMPLE_RATE; if (p >= 1) { p -= 1; k = 1; } const x = k * (.7 + .3 * noise()); k *= .86; y[i] = (a(x) + .7 * b(x) + .9 * c(x)) * crab(i, n, .01, .05) * to; } return y; }, mixHash = (y, z, t0, g) => { const k = t0 * SAMPLE_RATE | 0; for (let i = 0; i < z.length && k + i < y.length; i++) y[k + i] += z[i] * g; };
    ROARS2.shard = () => { const y = membrane(1.9); mixHash(y, creak(1.2, 16, 46, 620, 1), 0, 2.4); mixHash(y, LAST_CAT_POSE.indoors(1), 1.18, .9); mixHash(y, LAST_CAT_POSE.intro2(1), 1.2, .5); mixHash(y, creak(.5, 60, 20, 480, 1), 1.3, 1.6); return y; };
    ROARS2.pants = () => { const y = membrane(1.9), n = y.length, o = gear(), a = whirl(720, 3), b = whirl(1300, 4), c = whirl(480, 5); let p = 0; for (let i = 0; i < n; i++) { const t = i / SAMPLE_RATE, u = i / n; p += (30 - 10 * u) / SAMPLE_RATE; const g = .35 + .65 * Math.max(0, Math.cos(TAU * p)) ** 3, m = Math.sin(Math.PI * Math.pow(u, .75)), x = o(170 + 190 * m + 9 * Math.sin(TAU * 23 * t)); y[i] = Math.tanh(2.2 * (a(x) * (1 - .4 * m) + b(x) * m * 1.1 + c(x) * .8)) * g * crab(i, n, .04, .3) * .8; } for (const [t0, g] of [[0, .9], [.16, .7], [1.45, .8]]) mixHash(y, LAST_CAT_POSE.intro2(1), t0, g); return y; };
    ROARS2.ledger = () => { const y = membrane(2.2), n = y.length, a = whirl(3100, .9), b = whirl(1200, 1), g = LAST_CAT_POSE.gong(high_(28)); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (13 + 26 * Math.sin(Math.PI * u)) / SAMPLE_RATE; const c = p % 1, flipOver = Math.exp(-c * 7), x = noise(); y[i] = (a(x) * 1.2 + b(x) * .9) * flipOver * Math.sin(Math.PI * Math.min(1, u * 1.15)) * crab(i, n, .03, .25) + (g[i] || 0) * .55 * crab(i, n, .01, .4); } mixHash(y, LAST_CAT_POSE.indoors(1), 1.55, .8); return y; };

    /** light lake-like reverb: four delay loops and two diffusion stages */
    function gold2(x, le) { const y = new Float32Array(x.length); for (const [T, g] of [[1117, .78], [1277, .76], [1429, .74], [1559, .72]]) { const N = T + le, b = new Float32Array(N); let j = 0, lp = 0; for (let i = 0; i < x.length; i++) { const v = b[j]; lp += (v - lp) * .55; b[j] = x[i] + lp * g; y[i] += v * .25; if (++j >= N) j = 0; } } for (const T of [223 + le, 557 + le]) { const b = new Float32Array(T); let j = 0; for (let i = 0; i < y.length; i++) { const v = b[j], z = y[i] - .5 * v; b[j] = z; y[i] = v + .5 * z; if (++j >= T) j = 0; } } return y; }
    const LIME = [.115, .085, .085];      // target loudness of each layer (root mean square)
    /** render one layer of a track: returns [left, right], the reverb tail is folded back to the start so loops don't hitch */
    function assemble2(id, i) {
      const B = LESSONS[id]; particles = 7 + i * 101; const overreach = B.hoa.length * B.o * B.hooks, N = Math.round(overreach * SAMPLE_RATE), tail2 = Math.round(2.4 * SAMPLE_RATE), L = new Float32Array(N + tail2), R = new Float32Array(N + tail2), G = new Float32Array(N + tail2), small_ = {}; let skin = high_(B.rootNode); while (skin < 165) skin *= 2;      // membrane: small drum tuned to the track's root note
      for (const [prev2, plane_, to, offset_, piece] of B.layer[i]) {
        const go = WOOD.has(prev2); let tr = null; const gl = Math.cos((offset_ + 1) * Math.PI / 4) * to, gr = Math.sin((offset_ + 1) * Math.PI / 4) * to, gv = go ? .10 : prev2 === "dive" ? .04 : prev2 === "bell" || prev2 === "gourd" || prev2 === "star2" ? .42 : .26;
        for (const [b, d, c] of portrait(B, piece)) {
          const t = (b + (b % 2 ? B.shakeAmt || 0 : 0)) * B.hooks, i0 = Math.round(t * SAMPLE_RATE); let y;
          if (go) { const k = prev2 + c; if (c !== "x" && c !== "o") throw Error("bè gõ chỉ dùng x, o: " + c); y = (small_[k] || (small_[k] = [0, 0, 0].map(() => LAST_CAT_POSE[prev2](c === "x", skin))))[b % 3]; }
          else { const tier = TIERS.indexOf(c); if (tier < 0) throw Error("nốt lạ: " + c); const f = high_(not(B, tier, plane_)), chain2 = tr && tr[0] + tr[1] === b && (prev2 === "gourd" || prev2 === "nhi" || prev2 === "star2" || prev2 === "horn") ? tr[2] : 0; const k = chain2 ? "" : prev2 + tier + "_" + d; y = small_[k] || LAST_CAT_POSE[prev2](f, d * B.hooks, chain2); if (k) small_[k] = y; tr = [b, d, f]; }
          const beat = go ? 1 : b % B.o === 0 ? 1.1 : b % 4 === 0 ? 1 : .88, n = Math.min(y.length, L.length - i0); for (let j = 0; j < n; j++) { const v = y[j] * beat; L[i0 + j] += v * gl; R[i0 + j] += v * gr; G[i0 + j] += v * to * gv; }
        }
      }
      const vl = gold2(G, 0), vr = gold2(G, 23), a = new Float32Array(N), b = new Float32Array(N); let s = 0;
      for (let j = 0; j < N; j++) { a[j] = L[j] + vl[j]; b[j] = R[j] + vr[j]; if (j < tail2) { a[j] += L[N + j] + vl[N + j]; b[j] += R[N + j] + vr[N + j]; } s += a[j] * a[j] + b[j] * b[j]; }
      const g = LIME[i] / Math.sqrt(s / (2 * N) || 1); for (let j = 0; j < N; j++) { a[j] = Math.tanh(a[j] * g * 1.15) / 1.15; b[j] = Math.tanh(b[j] * g * 1.15) / 1.15; } return [a, b];
    }
    function cry(id) { particles = 77; const y = ROARS2[id](); let p = 0, s = 0; for (const v of y) { p = Math.max(p, Math.abs(v)); s += v * v; } const g = Math.min(.7 / p, .125 / Math.sqrt(s / y.length)); for (let i = 0; i < y.length; i++) y[i] *= g; return y; }
    return { SAMPLE_RATE, LESSONS, BORROW, ROARS2, LAST_CAT_POSE, high_, assemble2, cry, portrait, not, WOOD, TIERS };
  }
  const L = lines(); let breath = null, ledger = 0; const slot_ = {};
  /** hand heavy work to a Worker; if Workers are unavailable compute in place, one layer at a time */
  function task(name_, ds) {
    if (breath === null) try { breath = new Worker(URL.createObjectURL(new Blob(["const L=(" + lines + ")();onmessage=e=>{const[i,t,d]=e.data;try{const r=L[t](...d);postMessage([i,r],t==='assemble2'?r.map(x=>x.buffer):[r.buffer])}catch(x){postMessage([i,null,String(x)])}}"], { type: "text/javascript" }))); breath.onmessage = e => { const [i, r, x] = e.data, c = slot_[i]; delete slot_[i]; if (c) r ? c[0](r) : c[1](Error(x)); }; breath.onerror = e => { if (e.preventDefault) e.preventDefault(); breath = false; for (const i in slot_) { const c = slot_[i]; delete slot_[i]; c[2](); } }; } catch (e) { breath = false; }
    const loadInPlace = rush => setTimeout(() => rush(L[name_](...ds)), 30);
    return new Promise((ok, fail_) => { if (!breath) return loadInPlace(ok); const i = ++ledger; slot_[i] = [ok, fail_, () => loadInPlace(ok)]; breath.postMessage([i, name_, ds]); });
  }
  const api = { ...L, task }; root.HMusic = api; if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
