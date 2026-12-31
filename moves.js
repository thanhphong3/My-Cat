/* The cat's move list and each opponent's attack list. Used by the move board, Practice room and Journey. Doesn't touch the screen so it runs in node. */
(function (root) {
  // movie: the buttons pressed in order; "K_" is holding K. toward: short Practice room prompt, ev: the free_roam.js event name reporting that move was just done
  const MOVES2 = [
    { id: "high_", name_: "Cào liên hoàn", movie: ["J", "J", "J"], toward: "J ba lần liền tay", desc: "Ba nhát liền tay, nhát thứ ba đau nhất." },
    { id: "dodge", name_: "Né chuẩn|chiêu", movie: ["L"], toward: "L khi vùng đỏ vừa đầy", desc: "Né đúng lúc đòn chạm tới. Thời gian chậm lại, được thêm sen và nộ." },
    { id: "counterHit2", name_: "Phản đòn|chiêu", movie: ["J"], toward: "J đúng lúc đòn giáng xuống", desc: "Vung nhát cào đầu tiên đúng lúc đòn cận chiến giáng tới. Không mất máu, boss mau choáng." },
    { id: "bell", name_: "Tung chưởng", movie: ["K_"], toward: "giữ K nửa giây rồi thả", desc: "Giữ rồi thả, tốn một phần thanh sen. Phá được nhiều chiêu riêng của boss." },
    { id: "dash2", name_: "Lướt cào", movie: ["L", "J"], toward: "L rồi J ngay khi còn đang lướt", desc: "Né rồi cào khi còn đang lướt. Áp sát rất nhanh." },
    { id: "slam", name_: "Bổ nhào", movie: ["N", "J", "J", "J", "J"], toward: "nhảy, J ba lần, rồi J lần nữa", desc: "Nhảy, cào ba nhát trên không, cào lần nữa để lao xuống." },
    { id: "dive", name_: "Trảm nguyệt", movie: ["L", "J"], toward: "né chuẩn xong thì J ngay", desc: "Né chuẩn rồi cào ngay. Nhát cào đau nhất của mèo." },
    { id: "snow", name_: "Tuyệt chiêu", movie: ["U"], toward: "bấm nút tuyệt chiêu khi vạch nộ đầy", desc: "Đầy một vạch nộ là dùng được. Để dành hai, ba vạch thì mạnh hơn nhiều." },
  ];
  // [state name in the rules, display name, 1 if it can be countered]
  const ATTACKS = {
    crab: [["bash", "Đập càng", 1], ["sweep", "Quét càng", 1], ["beamFx", "Tia sáng"], ["thorn", "Gai trồi"], ["jump", "Nhảy đè"], ["rotate_", "Tia xoay"], ["rain", "Mưa đá sao"]],
    lanternDragon: [["charge", "Lao tới", 1], ["tail2", "Quật đuôi", 1], ["bind_", "Lặn rồi trồi"], ["lamp", "Thả đèn lửa"], ["fire2", "Phun lửa"], ["hoop", "Cuộn vòng"], ["whirl", "Lốc lửa"], ["rain", "Mưa đèn trời"]],
    moonshade: [["shatter", "Chuỗi cào", 1], ["knife", "Lưỡi trăng"], ["tumble2", "Nhào xuống"], ["test_", "Thế thủ", 1], ["clone_", "Phân thân", 1], ["moon2", "Trăng máu"]],
    toad: [["mesh", "Thè lưỡi", 1], ["jump", "Nhảy dồn", 1], ["shadow_", "Bong bóng"], ["missCost", "Hút gió"], ["rain", "Gọi sét"]],
    ly: [["room", "Vọt lên", 1], ["dash2", "Lướt nước", 1], ["dress", "Phóng vảy"], ["spin2", "Quẫy đuôi"], ["dragonGate", "Vượt vũ môn"]],
    puppet: [["snap2", "Vung gậy", 1], ["fanThrow", "Ném quạt"], ["rotate_", "Xoay tít"], ["firework", "Dây pháo"], ["gaze", "Ngoảnh lại"], ["indoors", "Trống cái"]],
    turtle: [["slashHit", "Chém gươm", 1], ["sweep", "Quét gươm", 1], ["reduceMotion", "Giậm chân", 1], ["tumble", "Lăn mai", 1], ["rain", "Mưa gươm"], ["fight2", "Trận gươm"]],
    moth: [["charge", "Sà xuống", 1], ["sprinkle", "Rắc phấn"], ["wind", "Quạt gió"], ["mirage", "Hoá bốn con", 1], ["twist_", "Xoáy đèn"]],
    // the three stages of the Rat chapter: in practice the player is also the rat
    shard: [["stomp", "Đập tay", 1], ["streak2", "Vét ngang", 1], ["lanternFall", "Rung đèn"], ["swoop", "Chụp liền", 1]],
    pants: [["hideAll2", "Tát", 1], ["shatter", "Vồ", 1], ["style_", "Kiệu húc", 1], ["indoors", "Gõ bụng"], ["hide", "Mở bụng ăn lễ"], ["firework", "Pháo cưới"]],
    ledger: [["moonPin", "Quạt trang giấy"], ["hide", "Đóng dấu", 1], ["difficulty", "Vẩy mực"], ["gap", "Gập bìa", 1], ["dual2", "Lời dối"], ["pageWhirl", "Lốc giấy"]],
  };
  { const G = typeof module !== "undefined" ? require("./zodiac.js") : root.HZodiac2; for (const q in G.FOES) if (!G.FOES[q].finale) ATTACKS[q] = G.FOES[q].attack_; }
  const SPEEDS = [["contact", "Chậm một nửa", .5], ["medium", "Hơi chậm", .75], ["tangled", "Như thật", 1]];
  /** which moves work while practising this attack */
  const canDo = (id, foe, attack_) => id !== "dodge" && id !== "dive" && id !== "counterHit2" ? true : attack_ === "still" ? false : id !== "counterHit2" || !attack_ || ATTACKS[foe].some(d => d[0] === attack_ && d[2]);
  const api = { MOVES2, ATTACKS, SPEEDS, canDo, byId: id => MOVES2.find(c => c.id === id) }; if (typeof module !== "undefined") module.exports = api; else root.HMoves = api;
})(typeof self !== "undefined" ? self : this);
