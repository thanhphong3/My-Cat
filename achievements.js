/* Achievements: each earned once, rewarding star pieces. Nothing touches the screen, so it's testable with node.
   Input of check_(): { win2, foe, chain2, autoPlay, difficulty, hang, t, best, tally, miss, cap, chain28, journey, ht, talisman }: result of the fight just won (journey: number of the cat's finished stages, ht: this fight is in the Journey), { cap } on an upgrade, or { endless, tier2, blessing, snapNow2, tally } when a night in the Endless Night ends. */
(function (root) {
  const freeWin = r => r.win2 && !r.autoPlay, DS = [
    { id: "crab", name_: "Đáy hồ yên giấc", desc: "Thắng Giáp Uyên", star2: 60, earned2: r => r.win2 && (r.foe === "crab" || r.chain2) },
    { id: "lanternDragon", name_: "Thắp lại đèn lồng", desc: "Thắng Đăng Long", star2: 60, earned2: r => r.win2 && r.foe === "lanternDragon" },
    { id: "moonshade", name_: "Làm hoà với bóng", desc: "Thắng Nguyệt Ảnh", star2: 80, earned2: r => r.win2 && r.foe === "moonshade" },
    { id: "toad", name_: "Gọi được mưa", desc: "Thắng Cóc Tía", star2: 80, earned2: r => r.win2 && r.foe === "toad" },
    { id: "ly", name_: "Chưa tới lúc hoá rồng", desc: "Thắng Kim Lý", star2: 80, earned2: r => r.win2 && r.foe === "ly" },
    { id: "puppet", name_: "Khán giả danh dự", desc: "Thắng Chú Tễu", star2: 80, earned2: r => r.win2 && r.foe === "puppet" },
    { id: "turtle", name_: "Hoàn kiếm", desc: "Thắng Kim Quy", star2: 80, earned2: r => r.win2 && r.foe === "turtle" },
    { id: "moth", name_: "Trả đèn cho hồ", desc: "Thắng Dạ Điệp", star2: 80, earned2: r => r.win2 && r.foe === "moth" },
    { id: "piece", name_: "Đi guốc trong bụng", desc: "Hoá giải chiêu riêng của đối thủ 3 lần trong một trận", star2: 120, earned2: r => !!r.tally && ["choked", "rot", "hushed", "flipOver", "tangled"].some(k => (r.tally[k] || 0) >= 3) },
    { id: "autoPlay", name_: "Vai chính đêm nay", desc: "Thắng một trận Tự chạy", star2: 60, earned2: r => r.win2 && r.autoPlay },
    { id: "chain2", hide: true, name_: "Một đêm hai trận", desc: "Thắng Liên chiến", star2: 200, earned2: r => r.win2 && r.chain2 },
    { id: "hard", name_: "Gan mèo", desc: "Thắng ở độ khó Khó", star2: 150, earned2: r => r.win2 && r.difficulty === "hard" },
    { id: "row", name_: "Hoa nở trọn", desc: "Đạt hạng S", star2: 120, earned2: r => r.win2 && r.row === "S" },
    { id: "untouched", name_: "Bóng trên mặt nước", desc: "Thắng trận Tự do, không trúng đòn nào", star2: 250, earned2: r => freeWin(r) && r.tally.timesHit === 0 },
    { id: "beat2", name_: "Không lệch một nhịp", desc: "Thắng trận Tự chạy, không trượt nút nào", star2: 200, earned2: r => r.win2 && r.autoPlay && r.miss === 0 },
    { id: "reflect_", name_: "Trả lại nhé", desc: "Phản đòn 3 lần trong một trận Tự do", star2: 100, earned2: r => freeWin(r) && r.tally.counterHit2 >= 3 },
    { id: "dodge", name_: "Nhẹ như sương", desc: "Né chuẩn 6 lần trong một trận Tự do", star2: 100, earned2: r => freeWin(r) && r.tally.perfectDodge >= 6 },
    { id: "chain", name_: "Vuốt không nghỉ", desc: "Liên hoàn 50 đòn trong một trận Tự do", star2: 120, earned2: r => freeWin(r) && r.best >= 50 },
    { id: "lamp", name_: "Đèn này của bạn", desc: "Đánh trả 4 đèn lửa trong một trận Tự do", star2: 80, earned2: r => freeWin(r) && r.foe === "lanternDragon" && r.tally.reflect_ >= 4 },
    { id: "mesh", name_: "Bóng bàn dưới trăng", desc: "Cào qua cào lại một lưỡi trăng 3 lượt rồi thắng", star2: 100, earned2: r => !!r.tally && (r.tally.returnShot || 0) >= 3 },
    { id: "test_", name_: "Phá vầng trăng đỏ", desc: "Phá thế thủ của Nguyệt Ảnh 2 lần trong một trận", star2: 80, earned2: r => !!r.tally && (r.tally.test_ || 0) >= 2 },
    { id: "fast", name_: "Nhanh hơn trăng lặn", desc: "Thắng trận Tự do dưới 90 giây", star2: 150, earned2: r => freeWin(r) && !r.chain2 && r.t < 90 },
    { id: "roof", name_: "Mài vuốt", desc: "Nâng một kỹ năng lên tối đa", star2: 100, earned2: r => Object.values(r.cap || {}).some(v => v >= 3) },
    { id: "sss", name_: "Sen thần giáng thế", desc: "Đạt phong độ SSS trong trận Tự do", star2: 120, earned2: r => !!r.tally && !r.autoPlay && r.tally.pd >= 6 },
    { id: "star23", name_: "Gieo một hạt sao", desc: "Để dành đủ ba vạch nộ rồi tung tuyệt chiêu cấp 3", star2: 120, earned2: r => !!r.tally && (r.tally.snow3 || 0) >= 1 },
    { id: "dash2", name_: "Gió lướt mặt hồ", desc: "Lướt cào 8 lần trong một trận Tự do", star2: 80, earned2: r => (freeWin(r) || r.endless) && r.tally.dash2 >= 8 },
    { id: "journey1", name_: "Mảnh sao đầu tiên", desc: "Xong một chặng của Mặc Liên", star2: 60, earned2: r => r.win2 && r.journey >= 1 },
    { id: "journey8", name_: "Hạt sao nảy mầm", desc: "Xong cả tám chặng của Mặc Liên", star2: 400, earned2: r => r.win2 && r.journey >= 8 },
    { id: "rat", name_: "Có một người tin", desc: "Đi hết chương Tý trong Hành trình", star2: 200, earned2: r => r.win2 && r.foe === "ledger" },
    { id: "hoop", name_: "Nói dối cũng không lại", desc: "Đứng đúng vòng đỏ của Sổ Trời 3 lần trong một trận", star2: 100, earned2: r => !!r.tally && r.foe === "ledger" && (r.tally.tangled || 0) >= 3 },
    ...(typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2).co().flatMap(id => (typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2).CHAPTERS[id].achievements),
    ...((typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2).FINALE || { achievements: [] }).achievements,
    { id: "chain28", hide: true, name_: "Cả hồ trong một đêm", desc: "Thắng Liên chiến đủ tám boss", star2: 400, earned2: r => r.win2 && !!r.chain28 },
    { id: "talisman", name_: "Được cái này, mất cái kia", desc: "Thắng một trận khi đeo hai lá bùa", star2: 80, earned2: r => r.win2 && !r.autoPlay && r.talisman >= 2 },
    { id: "tally5", hide: true, name_: "Thức tới nửa đêm", desc: "Tới tầng 5 trong Đêm Vô Tận", star2: 120, earned2: r => r.endless && r.tier2 >= 5 },
    { id: "tally10", hide: true, name_: "Mèo không ngủ", desc: "Tới tầng 10 trong Đêm Vô Tận", star2: 300, earned2: r => r.endless && r.tier2 >= 10 },
    { id: "dual2", hide: true, name_: "Hai phúc hoà một", desc: "Nhận một phúc đôi trong Đêm Vô Tận", star2: 120, earned2: r => r.endless && Object.keys(r.blessing).some(k => /^(firestorm|iceBreak|wavePh|awakened)$/.test(k)) },
    { id: "snapNow2", hide: true, name_: "Hẹn nhau dưới trăng", desc: "Chơi Đêm nay tới tầng 3", star2: 80, earned2: r => r.endless && r.snapNow2 && r.tier2 >= 3 }];
  /** co: list of earned ids; returns the newly earned ones */
  const check_ = (r, co = []) => DS.filter(x => !co.includes(x.id) && !!x.earned2(r));
  const api = { DS, check_ };
  if (typeof module !== "undefined") module.exports = api; else root.HAchievements = api;
})(typeof self !== "undefined" ? self : this);
