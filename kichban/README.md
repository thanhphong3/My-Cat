# Kịch bản điện ảnh cho boss các chương

Chế độ "Tự chạy" của Hành trình: nhân vật tự di chuyển, người chơi bấm đúng nút khi vòng tròn khép. Mỗi boss có kịch bản đánh và kịch bản hạ gục **riêng**, dựng theo chiêu và câu chuyện của chính nó.

Mỗi chương một tệp `kichban/<chương>.js`, mỗi boss một lời gọi `R.them(quai, {...})`. **`suu.js` là mẫu, đọc trước.** Tệp phải chạy được bằng node (phần dựng cảnh nằm trong hàm `canh`, chỉ gọi trên trình duyệt).

Hồi kết (`ket`) dùng chung cho cả trận tự do: đánh cạn máu là vào. Khi bật `DUT.bat` trong `kich.js` (đang tắt), hạ boss lúc đang là thần tướng thì bỏ qua các nhịp bấm: cảnh dứt điểm (`dutdiem3d.js`) chạy, trong đó hàm cảnh của nhịp cuối được gọi ở dạng "đang chờ bấm" để dựng boss, rồi nhảy vào `s.trung` ngay sau cú đánh nặng nhất (`guc()` trong `kich.js`). Vì vậy cảnh nhịp cuối phải dựng được từ giữa chừng, không dựa vào biến nhớ của các khung trước.

## Phần dữ liệu
```js
R.them("<quai>", {
  kt: { R, H, Z, X, M, xa, khi, nz, dan },  // R nửa thân; H độ cao chỗ trúng đòn; Z độ cao đứng yên (boss bay > 0); X chỗ đứng giao chiến;
                                             // M độ cao mặt; xa khoảng cách máy quay cận (3.3 người nhỏ … 7.6 con rất to); khi cỡ khí; nz độ cao điểm nhìn; dan: tên đạn trong `dan` của <chương>3d.js
  hoi: [ { id: "<quai>_tên", pha: 1|2|3, mau: .16, nhip: [...] }, ... ],  // đúng 5 hồi: hai pha 1, hai pha 2, một pha 3; tổng mau >= .84; id phải bắt đầu bằng "<quai>_"
  ket: [ ... ],          // hạ gục: 3 tới 6 nhịp, nhịp cuối T > 8.2
  en: { "NHÃN TIẾNG VIỆT": "ENGLISH" },   // mọi nhãn nút tự đặt
  canh: S => ({ ra(w), hoi: { "<id>": [fn mỗi nhịp] }, ket: [fn mỗi nhịp] }),
});
```
Nhịp lấy từ `R` (xem đầu `kich.js`): `NE(vao,label) NHAY(vao) BAT(vao) LACH(vao) LIEN(label) HAT TRA(vao) GAT(vao) CHUONG(label) XOAY DAM GIU(vao) CHEM LAO NEN`, và cho hồi kết `CK(key,label,vao,lead,T,don,o) TICH(vao,T,don) DON(key,label,vao,T,don)` (CK bấm một lần, TICH giữ K, DON bấm liên tục). `don: [[giây, trọng số, 0 nhẹ|1 nặng|2 rất nặng]]`; `cham: [[từ, đến, tốc độ]]` làm chậm.
Phím: J đánh, K chiêu mạnh, L né/đỡ. Nhãn nút nên nói theo vai của chương (trâu "HÚC", hổ "VỒ"…).

## Phần dựng cảnh: đồ nghề `S`
Mỗi hàm cảnh được gọi mỗi khung hình, đọc `S.s`:
- `s.cho` đang chờ bấm (gồm `s.dan`: đoạn dẫn vào, `s.t` giây, `s.nh.vao` dài bao nhiêu); lúc vòng tròn khép `s.q` 0→1 (nhịp giữ: tiến độ giữ; nhịp bấm liên tục: `s.k.pos`, `s.k.held`)
- `s.trung` bấm đúng, `s.t` giây kể từ đó, `s.don` = mã đòn đúng ở khung trúng đòn (-1 nếu không)
- `s.hong` trượt. `qua(x)`: đúng một khung khi `s.t` vượt x. Toạ độ: người chơi ở x âm quay mặt `PH` (về +x), boss ở x dương quay `-PH`.

Đặt nhân vật: `bo(x, {y, z, a, st, k, fired, n, loai, lat, vat, t, b:{...trường riêng}})` cho boss; `meoO(x,y,z,a,{st:"di"|"ngoi"|"cao"|"dau", p:S.TU.xxx, spd, spin})`, `chay(x,y,a,tốc)` cho người chơi (tư thế dùng chung mọi vai; TU: khoe thu(q) bay dap vung bo da che quy dam).
**Dáng boss**: đọc `<chương>3d.js` (hàm `sau`/`pose` của từng con) và luật trong `<chương>.js`. Đòn đang lấy đà: `st` = tên đòn, `loai` = một trong quat|dam|lao|dan|net|loc|goi|mua|kin|song|vong|gio, `k` 0→1; ra đòn: `fired: true` và `ke("ra", {loai})`; bắt đầu báo: `ke("bao", {loai})`. Trạng thái nghỉ: nghi yen met choang loang gam lat. Trường riêng của con đó (diều, ảnh giả, mai, v.v.) truyền qua `b:`; phải đặt lại mỗi khung. Đồ rơi, lốc, vùng nguy hiểm: đẩy vào `S.A.h` / `S.A.ao` (đã được xoá mỗi khung).

Máy quay: `may(key,[vị trí],[nhìn],fov,{lia,net,nghieng})`, `xoayM(key,T,góc,R,h,fov,o)`, `vaiM`, `canMat(u)`, `truocTrang`, `mayGam`; miss thì `vang(x,y); ngaM(x,y)` hoặc `truot(dựngBoss, x)`. Đổi `key` là cắt cảnh.
Hiệu ứng: `cu cuNang noSen nuocVo cot vet khi vach chuanBi hatNguoc giotLen sao chot phao hoaMua beam slash quad burst splash ripple glow hat vong chan flash chop tieng song dan(x,y,z,a,phan,cỡ)`; `K.sh` rung máy, `KK.quaD/man/khung`.
Khung dựng sẵn (dùng được cho vài nhịp, nhớ truyền tư thế riêng của boss): `ne(kiểu ngang|nhay|lui|lach|len, {dan(u), toi(q), qua(T), may, nz, xm})`, `lien({cho})`, `hat_({x})`, `tra(i,{dau(x,u), nem(x), no(i)})` x3, `chuong({cho(x,q)})`, `xoay`, `gat(i,{toi(x,u), dom(x,i,k,fired), no(i)})`, `dam`, `giu({boss(u), ep(q), vo(u), mx, tx, Rm})`, `chem({boss(), ve(x,y,z,d)})`, `S.nen()` (nện từ trên xuống), `laoX()`.

## Yêu cầu
- Kịch bản mỗi boss phải khác nhau thật: thứ tự nhịp, cách ra đòn, đạo cụ, góc máy. Không chép hàm của boss khác rồi đổi tên.
- Mỗi boss: mỗi hồi thể hiện một chiêu thật của nó (xem `don` trong `<chương>.js`), ít nhất một nhịp dựng tay ngoài khung có sẵn, có `ra(w)` riêng (w: 0→2.4 giây cảnh ra mắt).
- Hồi kết viết tay hoàn toàn, bám truyện (`truoc`, `sau`, `mo`, `hau` trong `<chương>.js`): mẹo thắng trận, đòn quyết định, chuyện xảy ra với boss, rồi cảnh làm hoà riêng. Không tả ánh ngày.

## Kiểm tra
- `node thu_kich.js 3 quai1,quai2` phải in `DAT HET`.
- Cảnh chạy trên trình duyệt: `thu_kich_web.js` có `THU_KICH([...])` (chạy mọi nhịp, bắt lỗi) và `XEM(quai, idHoi, nhip, giay)` (dừng hình để chụp).
