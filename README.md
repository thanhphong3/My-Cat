# Star Seed (Hạt Sao)

A 3D action game that runs in the browser. You play Ink Lotus, a black cat spirit on a moonlit lotus lake, against two bosses: the stone crab Abyss Shell and the Lantern Dragon.

**Play: https://thanhphong3.github.io/My-Cat/**

## Modes

- **Auto-run**: the cat moves by itself. Hit J, K, L as each ring closes.
- **Free roam**: run, jump, dodge and claw anywhere on the lake.

English by default, with Vietnamese in the menu. Works with keyboard, mouse or touch.

| Key | Free roam |
|---|---|
| W A S D / arrows | Run |
| Space | Jump |
| J / left click | Claw |
| K / right click | Throw lotus, hold to charge |
| L / Shift | Dodge |
| Q / E | Turn the camera |
| Esc / P | Pause |

## Run it locally

Open `index.html` in a browser. There is no build step. The 3D fights load three.js 0.159 from jsDelivr, so they need an internet connection.

## Files

- `game.js`: menu, HUD, sound, input
- `sim.js`, `tudo.js`: fight rules, no DOM
- `canh3d.js`: real-time 3D scene
- `chu.js`: English and Vietnamese text
- `data/`: film frames, models and sound
- `thu_*.js`: rule tests, for example `node thu_tudo.js 8`

---

## Tiếng Việt

Game hành động 3D chạy trên trình duyệt. Bạn điều khiển mèo Mặc Liên đấu cua đá Giáp Uyên và rồng đèn lồng Đăng Long. Có hai chế độ: **Tự chạy** (bấm J, K, L theo nhịp) và **Tự do** (tự di chuyển). Đổi ngôn ngữ ngay ở menu.
