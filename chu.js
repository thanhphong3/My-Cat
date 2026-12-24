/* Chữ hiển thị: chuỗi gốc là tiếng Việt, bảng dưới là bản tiếng Anh. Mặc định tiếng Anh. */
(function (root) {
  const EN = {
    "Hạt Sao": "Star Seed", "Mặc Liên": "Ink Lotus", "Giáp Uyên": "Abyss Shell", "Đăng Long": "Lantern Dragon", "Hộ thần đáy hồ": "Guardian of the lake bed", "Rồng đèn lồng": "Spirit of the forgotten festival",
    // menu
    "Chế độ": "Mode", "Tự chạy": "Auto-run", "Tự do": "Free roam", "Mèo tự di chuyển. Bạn bấm đúng nút khi vòng tròn khép lại.": "The cat moves for you. Hit each button as its ring closes.", "Bạn tự chạy, nhảy, né và cào khắp mặt hồ.": "You run, jump, dodge and claw anywhere on the lake.",
    "Đối thủ": "Opponent", "Cua đá già hơn cả hồ sen. Nhắm lõi sáng mà đánh.": "A stone crab older than the lake. Strike its glowing core.", "Rồng kết từ đèn lồng bị bỏ quên. Đánh trả đèn lửa về phía nó.": "Festival lanterns nobody came to see. Swat its fire back at it.",
    "Độ khó": "Difficulty", "Dễ": "Easy", "Thường": "Normal", "Khó": "Hard", "Vào trận": "Fight", "Xem cảnh hạt sao nở trước": "Watch the star seed bloom first", "Chưa có kỷ lục": "No record yet", "Kỷ lục": "Best",
    "Đang tải": "Loading", "Tải lỗi, bấm để thử lại": "Loading failed, press to retry", "Máy này chưa mở được cảnh 3D, nên chỉ chơi được trận tự chạy với Giáp Uyên.": "3D could not start on this device, so only the auto-run fight with Abyss Shell is available.",
    "Ngôn ngữ": "Language", "Tắt âm thanh": "Mute", "Bật âm thanh": "Unmute", "Tạm dừng": "Paused", "Nút tạm dừng": "Pause", "Toàn màn hình": "Full screen", "Cần di chuyển": "Movement stick", "Nhảy": "Jump", "Nút": "Button",
    "Trận đấu giữa mèo Mặc Liên và Giáp Uyên trên hồ sen ban đêm": "The cat Ink Lotus fighting Abyss Shell on a lotus lake at night", "Trận đấu 3D trên hồ sen ban đêm": "3D fight on a lotus lake at night",
    "chạy": "run", "nhảy": "jump", "cào": "claw", "ném sen, giữ để tung chưởng": "throw lotus, hold to charge", "né": "dodge", "Cách": "Space", "bấm khi vòng tròn khép vừa khít": "press as the ring closes on the lotus",
    "Kéo bên trái để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy.": "Drag on the left to run. J claws, K throws (hold to charge), L dodges, ⤒ jumps.", "Chạm đúng nút hoa sen khi vòng tròn khép vừa khít.": "Tap the matching lotus as the ring closes on it.",
    // hộp thoại
    "Chơi tiếp": "Resume", "Chơi lại từ đầu": "Restart", "Về màn hình chính": "Main menu", "Mặc Liên kiệt sức": "Ink Lotus is down", "Chơi tiếp thì hồi lại 60 máu, điểm bị chia đôi và hạng cao nhất chỉ còn C.": "Continue with 60 health. Your score is halved and your rank is capped at C.", "Chơi tiếp từ đây": "Continue",
    "Đăng Long nguôi giận": "The dragon is at peace", "Chiến thắng": "Victory", "Chơi lại": "Play again", "Đấu Đăng Long": "Fight Lantern Dragon", "Đấu Giáp Uyên": "Fight Abyss Shell",
    "Điểm": "Score", "Thời gian đánh": "Fight time", "Bị đánh trúng": "Hits taken", "Né chuẩn": "Perfect dodges", "Chuỗi dài nhất": "Longest combo", "Đèn lửa đánh trả": "Fireballs returned", "Hoàn hảo": "Perfect", "Tuyệt": "Great", "Được": "Good", "Trượt": "Missed", "Số lần nhấn khi đấu chưởng": "Taps in the beam clash", "kỷ lục mới": "new best",
    // trong trận
    "NÉ CHUẨN!": "PERFECT DODGE!", "CHƯỞNG SEN!": "LOTUS PALM!", "ĐÁNH TRẢ!": "SWAT IT BACK!", "CHOÁNG! DỒN ĐÒN!": "STUNNED! GO ALL IN!", "GIÁP UYÊN NỔI GIẬN": "ABYSS SHELL IS FURIOUS", "ĐĂNG LONG NỔI GIẬN": "THE DRAGON IS FURIOUS", "KẾT LIỄU!": "FINISH IT!",
    "HOÀN HẢO!": "PERFECT!", "TUYỆT!": "GREAT!", "ĐƯỢC!": "GOOD!", "CHẬM MẤT RỒI!": "TOO LATE!", "SỚM QUÁ!": "TOO EARLY!", "SAI NÚT!": "WRONG BUTTON!", "ĐẦY SEN LỰC!": "FULL POWER!", "BỨT PHÁ!": "BREAKTHROUGH!", "BỊ ĐẨY LÙI!": "PUSHED BACK!", "RỒNG PHUN LỬA TRƯỚC!": "THE DRAGON FIRED FIRST!", "GIÁP UYÊN BẮN TRƯỚC!": "ABYSS SHELL FIRED FIRST!",
    "GIỮ CHẶT!": "KEEP HOLDING!", "GIỮ NÚT ĐỂ TỤ LỰC": "HOLD TO CHARGE", "NHẤN LIÊN TỤC!": "MASH IT!", "NGUY HIỂM!": "DANGER!", "ĐẨY LÙI!": "PUSH!", "CHÍ MẠNG!": "CRITICAL!", "Sen quay ngược": "Lotus rewind", "Đang tải cảnh tiếp theo": "Loading the next scene", "đòn liên hoàn": "hit combo", "Cào": "Claw", "Ném sen": "Throw", "Né": "Dodge",
    "NÉ!": "DODGE!", "NHẢY!": "JUMP!", "CÀO!": "CLAW!", "CHƯỞNG!": "PALM!", "NÉM SEN!": "THROW!", "BỔ XUỐNG!": "DIVE!", "ĐÁNH THỨC": "AWAKEN", "NỞ SEN": "BLOOM", "GIẢI PHONG": "UNSEAL", "NHỊP 1": "BEAT 1", "NHỊP 2": "BEAT 2", "NHỊP 3": "BEAT 3", "CÀO": "CLAW", "SONG TRẢO": "TWIN CLAWS", "LĂN XOÁY": "SPIN ROLL", "BỔ NHÀO": "POUNCE", "ĐÁP SEN": "LAND", "KẾT LIỄU": "FINISH",
    // gợi ý
    "Kéo vòng tròn bên trái để chạy": "Drag the circle on the left to run", "Chạm J ba lần để cào thành chuỗi": "Tap J three times for a claw combo", "Chạm L khi vùng đỏ sắp đầy để né chuẩn": "Tap L just before the red zone fills", "Giữ K rồi thả để tung chưởng sen": "Hold K, then let go for a Lotus Palm", "W A S D để chạy, phím cách để nhảy": "W A S D to run, Space to jump", "Bấm J ba lần để cào thành chuỗi": "Press J three times for a claw combo", "Bấm L khi vùng đỏ sắp đầy để né chuẩn": "Press L just before the red zone fills",
    "Bấm đúng nút khi vòng tròn khép vừa khít": "Hit the button as the ring closes on it",
    "Bấm U để tung tuyệt chiêu": "Press U to unleash your ultimate", "Chạm nút sao để tung tuyệt chiêu": "Tap the star to unleash your ultimate", "Bấm J đúng lúc đòn giáng xuống để phản đòn": "Press J just as the blow lands to parry", "Chạm J đúng lúc đòn giáng xuống để phản đòn": "Tap J just as the blow lands to parry",
    "Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu.": "Gamepad: left stick runs, A jumps, X claws, Y throws, B dodges, RT ultimate.",
    // tự chạy: trận đấu dàn cảnh
    "Hộ vệ hồ sen": "Keeper of the lotus lake", "GIAO CHIẾN!": "FIGHT!", "Giai đoạn 2": "Phase 2", "Giai đoạn 3": "Phase 3", "Giáp Uyên nổi giận": "Abyss Shell is furious", "Đăng Long nổi giận": "Lantern Dragon is furious", "Giáp Uyên hoá cuồng": "Abyss Shell goes berserk", "Đăng Long hoá cuồng": "Lantern Dragon goes berserk", "Sen vàng thức tỉnh": "Golden Lotus awakens", "Sức mạnh của Mặc Liên trỗi dậy": "A new power rises within", "Giáp Uyên ngủ yên": "Abyss Shell sleeps again",
    "đòn": "hits", "Đòn liên hoàn dài nhất": "Longest combo",
    "XÔNG LÊN!": "RUSH IN!", "HẤT TUNG!": "LAUNCH!", "NỆN XUỐNG!": "SLAM DOWN!", "GẠT!": "DEFLECT!", "LÁCH!": "SLIP!", "ĐẤM THẲNG!": "STRAIGHT PUNCH!", "BẬT LÊN!": "LEAP!", "CHÉM ĐÔI!": "CUT THROUGH!", "XOÁY!": "SPIN!", "LAO XUỐNG!": "DIVE!", "THỨC TỈNH": "AWAKEN",
    // đòn mới
    "NÉ CHUẨN! CÀO NGAY!": "PERFECT DODGE! CLAW NOW!", "PHẢN ĐÒN!": "PARRY!", "TRẢM NGUYỆT!": "MOON SLASH!", "TUYỆT CHIÊU SẴN SÀNG!": "ULTIMATE READY!", "SEN HỒI MÁU ĐÃ NỞ": "A HEALING LOTUS BLOOMS", "GIÁP UYÊN HOÁ CUỒNG": "ABYSS SHELL GOES BERSERK", "ĐĂNG LONG HOÁ CUỒNG": "THE DRAGON GOES BERSERK", "VẠN LIÊN TINH TRẢM": "STARFALL LOTUS",
    "Tuyệt chiêu": "Ultimate", "tuyệt chiêu": "ultimate", "Phản đòn": "Parries", "Mảnh sao": "Star shards",
    // cài đặt, nâng cấp
    "Cài đặt": "Settings", "Xong": "Done", "Hình ảnh": "Graphics", "Tự động": "Auto", "Thấp": "Low", "Vừa": "Medium", "Cao": "High", "Nhạc": "Music", "Hiệu ứng âm thanh": "Sound effects", "Tắt": "Off", "Nhỏ": "Quiet", "To": "Loud", "Rung màn hình": "Screen shake", "Nhẹ": "Light", "Đủ": "Full",
    "Nâng cấp": "Upgrades", "Tối đa": "Maxed", "Đánh thắng để nhận mảnh sao. Nâng cấp có tác dụng trong mọi trận 3D.": "Win fights to earn star shards. Upgrades work in every 3D fight.",
    "Tim Sen": "Lotus Heart", "Thêm máu tối đa": "More maximum health", "Vuốt Trăng": "Moon Claws", "Cào đau hơn": "Claws hit harder", "Chưởng Sao": "Star Palm", "Sen và chưởng mạnh hơn": "Stronger throws and palms", "Nộ Sen": "Lotus Fury", "Tuyệt chiêu đầy nhanh hơn": "Ultimate charges faster", "Bước Nước": "Water Step", "Né liên tiếp nhanh hơn": "Dodge again sooner", "Sương Lành": "Healing Dew", "Sen hồi thêm máu": "Healing lotuses restore more"
  };
  const CO_DAU = /[À-ỹĐđ]/, api = { lang: "en", thieu: new Set(),
    t(s) { if (typeof s !== "string") return s; if (api.lang === "vi") return s === "Nút tạm dừng" ? "Tạm dừng" : s; const r = EN[s]; if (r !== undefined) return r; if (CO_DAU.test(s)) api.thieu.add(s); return s; },
    so: n => n.toLocaleString(api.lang === "vi" ? "vi-VN" : "en-US"), chuoi: n => api.lang === "vi" ? `chuỗi x${n}` : `streak x${n}`, sao: n => api.lang === "vi" ? `${api.so(n)} mảnh sao` : `${api.so(n)} star shards`, nhanSao: n => api.lang === "vi" ? `Nhận ${n} mảnh sao` : `${n} star shards earned`, mat: n => api.lang === "vi" ? `mất ${n} máu` : `${n} health lost`, tai: p => api.lang === "vi" ? `Đang tải ${p}%` : `Loading ${p}%`, EN };
  if (typeof module !== "undefined") module.exports = api; else root.HChu = api;
})(typeof self !== "undefined" ? self : this);
