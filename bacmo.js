/* Mười hai lần gặp Bác Mõ. Mỗi chương có một cảnh ngắn chiếu sau một chặng giữa chương: bác hỏi thăm, cho chút máu, gõ bốn tiếng rồi đi. Bác đi khỏi đâu thì ở đó có người ngủ không dậy.
   Ở đây chỉ có lời, giờ và luật; hình ở bacgap3d.js. Phim ghi như KE trong phimke.js (moc, loi), khoá là "bac_" + id của chương.
   sau: chiếu sau khi thắng chặng nào   mau: trận kế tiếp bác hồi cho bao nhiêu máu   ngu: số người nằm ngủ thêm quanh hồ sen ở màn hình chính */
(function (root) {
const en = {}, _ = (a, b, vi, e, n) => { en[vi] = e; return n ? [a, b, vi, 1] : [a, b, vi]; };
const MOC = [0, 4.8, 9.8, 14.4];
const GAP = {
  ty: { sau: "quan", mau: 20, ngu: 1, loi: [
    _(.5, 4.5, "Một ông già khoác áo tơi đi ngang cống phố chuột, tay xách cái đèn không có lửa.", "An old man in a straw cloak walks past the mouse town drain. His lamp has no flame."),
    _(5.1, 7.1, "Ủa. Sao trên đầu ông trống trơn vậy?", "Huh. Why is there nothing above your head?", 1), _(7.4, 9.6, "Chắc tại ta già rồi. Ăn miếng kẹo đi con.", "I must be getting old. Have a candy, child.", 1),
    _(10.2, 14.1, "Bác gõ bốn tiếng mõ rồi đi. Ông gác cống tựa tường ngủ, gọi hoài không dậy.", "He knocks four times and leaves. The drain keeper sleeps against the wall and won't wake.")] },
  suu: { sau: "hotinh", mau: 20, ngu: 1, loi: [
    _(.5, 4.3, "Trâu lạc đường. Ông già gõ mõ chỉ lối, trâu đi theo tiếng mõ.", "The ox is lost. An old man shows the way, and the ox follows his knocking."),
    _(5.1, 7.0, "Ủa, chỗ này hồi nãy mình đi rồi mà bác.", "Hey, we already passed this spot.", 1), _(7.3, 9.6, "Vậy thì nghỉ chân. Đường còn đó, mất đi đâu.", "Then rest. The road isn't going anywhere.", 1),
    _(10.2, 14.1, "Nước ruộng soi mặt trâu, không soi mặt bác. Trên bờ, một bà đi cấy nằm ngủ.", "The paddy shows the ox's face, not his. On the bank, a rice planter lies asleep.")] },
  dan: { sau: "baycop", mau: 20, ngu: 1, loi: [
    _(.5, 4.5, "Cả làng sợ cọp, cửa đóng kín mít. Vậy mà ai cũng mở cửa mời bác vào.", "The village fears the tiger and bars its doors. Yet everyone lets the old man in."),
    _(5.1, 7.5, "Trời lạnh vậy, con đứng ngoài này một mình sao?", "So cold, and you stand out here all alone?", 1), _(7.9, 9.4, "Ta quen rồi.", "I'm used to it.", 1),
    _(10.2, 14.1, "Chiêng đánh bên tai, cả nhà đó không ai dậy. Cái đèn của bác thì Ma Trành xách đi.", "Gongs at their ears, and that house won't wake. The tiger's ghost carries off his lamp.")] },
  mao: { sau: "roi", mau: 20, ngu: 1, loi: [
    _(.5, 4.3, "Bến đò vắng. Bác Mõ ngồi xuống cạnh mèo, như quen từ lâu.", "An empty ferry landing. The old watchman sits down as if he had known the cat for years."),
    _(5.1, 6.6, "Canh mấy rồi con?", "What watch is it, child?", 1), _(7.1, 8.5, "Con không biết.", "I don't know.", 1),
    _(10.0, 11.3, "Không biết là tốt.", "Good. Best not to know.", 1), _(11.6, 14.1, "Người chèo đò gục trên mái chèo, ngủ.", "The ferryman is asleep, slumped on his oar.")] },
  thin: { sau: "cutdau", mau: 20, ngu: 1, loi: [
    _(.5, 3.6, "Mưa trắng trời mà áo tơi của bác khô rang.", "It is pouring, and the old man's cloak is bone dry."),
    _(5.1, 7.5, "Mây che kín vậy là thương người ta lắm đó.", "Clouds this thick. You must care for them so much.", 1), _(7.9, 9.5, "Ờ... chắc vậy.", "Uh... I guess so.", 1),
    _(10.2, 14.1, "Bốn tiếng mõ. Cả xóm chài ngủ, thuyền trôi lềnh bềnh không ai chèo.", "Four knocks. The fishing hamlet sleeps, and the boats drift with no one rowing.")] },
  ti: { sau: "chantinh", mau: 20, ngu: 1, loi: [
    _(.5, 4.5, "Bác ghé sạp hỏi mua bùa. Rắn chạm vào tay bác, thấy lạnh hơn tay mình.", "He stops to buy a charm. The snake touches his hand. It is colder than its own."),
    _(5.1, 6.4, "Ta không bán.", "Not for sale.", 1), _(6.9, 9.5, "Vậy ta xin cái áo cũ này. Con đâu cần nữa.", "Then I'll take this old skin. You don't need it.", 1),
    _(10.2, 14.1, "Bác gấp lớp da rắn cất vào áo. Sau lưng bác, nửa cái chợ ngủ gục.", "He folds the shed skin into his cloak. Behind him, half the market drops off to sleep.")] },
  ngo: { sau: "khiengkieu", mau: 20, ngu: 0, loi: [
    _(.5, 4.2, "Trưa đứng bóng. Bác đứng ngoài mép nắng, không bước vào.", "High noon. The old man stands at the edge of the sunlight and will not step in."),
    _(5.1, 7.1, "Nghỉ chân đi con. Chạy chi cho mệt.", "Rest your legs. Why wear yourself out?", 1), _(7.5, 9.5, "Tui đâu có dừng được, bác ơi!", "I can't stop, mister!", 1),
    _(10.2, 14.1, "Nó chạy mất, không nghe hết bốn tiếng mõ. Vùng này không ai ngủ.", "It gallops off before the fourth knock. In this land, nobody falls asleep.")] },
  mui: { sau: "sugia", mau: 20, ngu: 1, loi: [
    _(.5, 4.3, "Dê nhường chỗ cho bác ngồi, rồi hỏi đúng câu từng hỏi mèo.", "The goat offers him its seat, then asks what it once asked the cat."),
    _(5.1, 6.9, "Việc này có hại ai không bác?", "Will this hurt anyone?", 1), _(7.3, 9.3, "Không. Không ai đau hết.", "No. No one will feel a thing.", 1),
    _(10.2, 14.1, "Mèo từng im. Bác thì đáp liền. Bên kia, Nàng Bân đã ngủ, tay còn cầm kim.", "The cat had gone quiet. He answered at once. Lady Ban sleeps, needle still in hand.")] },
  than: { sau: "moctinh", mau: 20, ngu: 1, loi: [
    _(.5, 4.1, "Khỉ nhái ai cũng ra giọng người đó. Nó nhái bác cho vui.", "The monkey can copy anyone's voice. For fun, it copies the old man."),
    _(5.1, 6.9, "Ông ơi, sáng chưa?", "Grandpa, is it morning yet?", 1), _(7.3, 9.4, "Ra tiếng một bé gái.", "Out comes a little girl's voice."),
    _(10.2, 14.1, "Bác làm rơi cái dùi, bỏ đi không chào. Đêm đó đào hát chính ngủ không dậy.", "He drops his mallet and leaves without a word. That night the lead singer won't wake.")] },
  dau: { sau: "ngutinh", mau: 20, ngu: 1, loi: [
    _(.5, 4.1, "Bác ghé phố đèn lồng, xoa đầu con gà không chịu gáy.", "He visits Lantern Street and pats the rooster that refuses to crow."),
    _(5.1, 6.8, "Nín vậy là ngoan.", "Staying quiet. Good child.", 1), _(7.2, 9.5, "Từ hôm đó, gà biết mình sẽ phải gáy.", "From that day on, the rooster knows it must crow."),
    _(10.2, 14.1, "Bốn tiếng mõ. Nguyên một dãy phố ngủ, đèn vẫn thắp mà không ai trông.", "Four knocks. A whole street sleeps, its lanterns lit with no one to mind them.")] },
  tuat: { sau: "duoctroi", mau: 20, ngu: 0, loi: [
    _(.5, 4.4, "Con chó chưa từng sủa ai bỗng dựng lông. Bác không có mùi gì hết.", "The dog has never barked at anyone. Its fur stands up. The old man has no smell at all."),
    _(5.1, 7.3, "Con mệt rồi. Để ta gác cho.", "You're tired. Let me keep watch.", 1), _(7.9, 9.0, "Không.", "No.", 1),
    _(10.0, 11.4, "Vậy ta ghé lúc khác.", "Another time, then.", 1), _(11.7, 14.2, "Chó không rời cổng. Làng này không ai ngủ.", "The dog stays at the gate. No one here falls asleep.")] },
  hoi: { sau: "phienxu", mau: 0, ngu: 1, moc: [0, 4.6, 10.4, 15.4, 20.6], loi: [
    _(.5, 4.3, "Heo ngủ gục bên lò. Bác cởi áo tơi đắp cho nó.", "The pig has dozed off by the kiln. The old man takes off his cloak to cover it."),
    _(5.0, 7.2, "Dưới lớp áo không có người.", "Under the cloak there is no one."), _(7.5, 10.2, "Chỉ có một khoảng tối, và một vầng trăng nằm ngang ngực.", "Only a patch of dark, and a crescent moon across the chest."),
    _(10.9, 13, "Ngủ đi. Để ta gác cho.", "Sleep. I'll keep watch.", 1), _(13.3, 15.2, "Cả làng gốm tắt lửa.", "Every kiln in the village goes out."),
    _(15.9, 20.2, "Tuất chạy tới, cắn cái áo lôi đi. Heo mở mắt. Người kia không còn đó.", "The dog runs in and drags the cloak away. The pig opens its eyes. The stranger is gone.")] },
};
const KE = {}; for (const id in GAP) KE["bac_" + id] = { moc: GAP[id].moc || MOC, loi: GAP[id].loi };
Object.assign(en, { "Bác Mõ cho con chút máu": "The old watchman spares you some health", "Gặp Bác Mõ": "The old watchman" });
/** phim gặp bác chiếu sau chặng này, không có thì null */
const sauChang = (id, quai) => GAP[id] && GAP[id].sau === quai ? "bac_" + id : null;
/** bác cho máu: lần đầu máu xuống dưới ba mươi lăm phần trăm. co: còn phần máu bác cho không. Trả về số máu vừa hồi */
const NGUONG = .35, choMau = (A, co) => { if (!co || A.mode !== "danh" || !(A.m.hp > 0) || A.m.hp >= A.m.max * NGUONG) return 0; const v = Math.min(20, A.m.max - A.m.hp); A.m.hp += v; return v; };
/** những người đang nằm ngủ quanh hồ. xong(id): số chặng đã qua của chương; ids: các chặng của chương theo thứ tự; het: đã qua hồi kết thì ai cũng dậy */
const nguQuanhHo = (xong, ids, het) => het ? [] : Object.keys(GAP).filter(id => GAP[id].ngu && ids(id).indexOf(GAP[id].sau) >= 0 && xong(id) > ids(id).indexOf(GAP[id].sau));
const api = { GAP, KE, en, sauChang, choMau, nguQuanhHo, NGUONG }; if (typeof module !== "undefined") module.exports = api; else root.HBacGapL = api;
})(typeof self !== "undefined" ? self : this);
