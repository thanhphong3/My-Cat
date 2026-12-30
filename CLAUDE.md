# Hạt Sao (Star Seed)

Game hành động 3D chạy trên trình duyệt, viết bằng JavaScript thuần. Không có `package.json`, không cài gì, không có bước build. Bản chơi: https://thanhphong3.github.io/My-Cat/

Tả luật chơi đầy đủ: `README.md`. Cốt truyện và bí mật truyện: `COT-TRUYEN.md` (đừng liên kết tới từ game hay `README.md`).

## Chạy

- Mở `index.html` trong trình duyệt, hoặc `python3 -m http.server` rồi vào `http://localhost:8000`.
- Cảnh 3D tải three.js 0.159 từ jsDelivr nên cần mạng.

## Kiểm tra

Chạy bằng node, không cần trình duyệt. Đạt thì in `DAT HET`, lỗi in `HONG`. Tham số số trận nhỏ để chạy nhanh.

| Lệnh | Kiểm tra |
| --- | --- |
| `node thu_tudo.js 2 rong` | đánh tự do, Mặc Liên |
| `node thu_tuchay.js 2 coc` | tự chạy, Mặc Liên |
| `node thu_chuot.js 2 quan` | chương Tý |
| `node thu_giap.js 2 dan` | mười chương con giáp dùng `giap.js` |
| `node thu_kich.js 1 dieu` | kịch bản điện ảnh các chương |
| `node thu_hanh.js` | Hành trình, bùa, Liên chiến |
| `node thu_ket.js` | hồi kết |
| `node thu_chieu.js` | Phòng tập, bảng chiêu |
| `node thu_day.js` | tập chiêu, mở chương |
| `node thu_phukien.js` | phụ kiện |
| `node thu_nhac.js` | nhạc |
| `node thu_dem.js` | Đêm Vô Tận |
| `node thu_luat.js` | chế độ dàn cảnh (`sim.js`) |

`thu_kich_web.js` chạy trong trang web: nạp bằng thẻ script rồi gọi `THU_KICH([...])`.

## Cấu trúc

Mọi tệp mã nằm ở gốc, nạp bằng thẻ `<script>` trong `index.html` (**thứ tự quan trọng**). Tệp luật không đụng DOM và chạy được bằng node; tệp `*3d.js` và `dien*.js` lo hình.

| Phần | Tệp |
| --- | --- |
| Menu, HUD, âm thanh, điều khiển | `game.js`, `index.html` (CSS nằm trong đó) |
| Lõi trận đấu, Mặc Liên | `tudo.js` (tự do), `kich.js` (tự chạy), `sim.js`, `anh.js`, `hoi.js` |
| Hành trình, nhân vật, nâng cấp | `hanhtrinh.js`, `vai.js`, `daychieu.js`, `nangcap.js`, `bua.js`, `thanhtich.js`, `phuc.js`, `phukien.js`, `chieu.js` |
| Chương Tý | `chuot.js`, `chuot3d.js`, `hoichuot3d.js` |
| Mười chương con giáp | `giap.js`, `giap3d.js`, `giap/<id>.js` (luật, truyện), `giap/<id>3d.js` (hình), `giap/<id>.thu.js` (bot test) |
| Kịch bản tự chạy của các chương | `kichban/<id>.js`, cách viết ở `kichban/README.md` |
| Hồi kết, phim dài | `ket.js`, `ket3d.js`, `phimke.js`, `phimke3d.js`, `modau.js` |
| Cảnh 3D, hiệu ứng | `canh3d.js`, `canhvat.js`, `hau3d.js`, `luoi3d.js`, `khopmeo.js`, `khopboss.js`, `phep3d.js`, `anh3d.js`, `hoi3d.js`, `tuyet3d.js`, `tuyet_rieng.js`, `dien*.js` |
| Chữ, nhạc | `chu.js`, `nhac.js` |
| Dữ liệu | `data/`, `img/` |
| Nguồn Blender, âm thanh, phim | `nguon/` (nặng, game không nạp; đừng đọc nếu không cần) |

`<id>` của chương: `suu dan thin ti ngo mui than dau tuat hoi`. Trong đó `ti` là Tỵ (rắn); chương Tý (chuột) nằm ở `chuot*.js`.

## Quy ước khi sửa

- Chữ hiển thị: chuỗi gốc là tiếng Việt, bản tiếng Anh thêm vào `chu.js` (riêng chương con giáp dùng hàm `_(vi, en)` trong `giap/<id>.js`).
- Tên biến, hàm, tệp là tiếng Việt không dấu; chú thích viết tiếng Việt.
- Tệp luật xuất được cho cả node (`require`) lẫn trình duyệt (biến toàn cục); giữ nguyên kiểu đó.
- `data/mohinh.js`, `data/chuyendong.js`, `data/dep_*.js` được xuất từ Blender, không sửa tay.
- Lưu tiến trình ở `localStorage`, khoá bắt đầu bằng `hatsao.`.
