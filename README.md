# Star Seed (Hạt Sao)

A 3D action game that runs in the browser. You play Ink Lotus, a black cat spirit on a moonlit lotus lake, against two bosses: the stone crab Abyss Shell and the Lantern Dragon.

**Play: https://thanhphong3.github.io/My-Cat/**

## Modes

- **Auto-run**: a choreographed duel. The cat moves by itself; hit J, K, L as each ring closes.
- **Free roam**: run, jump, dodge and claw anywhere on the lake.

Each mode has three opponents: Abyss Shell, the Lantern Dragon, or **Boss Rush**, which is both in one night. Your health, ultimate gauge and score carry over, and only part of your health comes back in between.

English by default, with Vietnamese in the menu. Works with keyboard, mouse, touch or gamepad.

| Action | Keyboard, mouse | Gamepad |
|---|---|---|
| Run | W A S D / arrows | Left stick |
| Jump | Space | A |
| Claw | J / left click | X |
| Throw lotus, hold to charge | K / right click | Y / LT |
| Dodge | L / Shift | B / RB |
| Ultimate, when the gauge is full | U / R | RT |
| Turn the camera | Q / E | Right stick |
| Pause | Esc / P | Start |

## Auto-run

The fight is a chain of staged exchanges, six per boss, plus a scene for each new phase and a finale. Each beat asks for one button. Hit it and the combo plays out; miss it and the boss lands its own move.

The camera is a real one inside the 3D scene, not a side view:

- Low, wide shots over the cat's shoulder, so the boss towers over it.
- It orbits the pair during combos and slow motion, chases launches into the sky and drops with every slam.
- It swoops from one shot to the next. Hard cuts only land on impacts, never while a ring is closing.
- Heavy hits kick the camera, and only the scenery blurs with speed. The fighters stay sharp.
- Both fighters stay in view while a ring is closing, on a wide screen or an upright phone.
- With reduced motion on, the blur is off and the kicks are much smaller.

## Fighting (free roam)

The camera sits low behind one shoulder and leaves room on the side you run to. It moves in while you charge or land a close dodge, lifts when the lake fills with danger, and cuts briefly to a closer angle on parries, staggers and phase changes. The cat stays in frame except during the short phase-change shot, and you cannot be hit while that plays.

When the boss is down to its last fifth of health, the fight ends in the same staged finale as auto-run: hold, mash, strike.

- **Parry**: claw just as a claw slam, sweep or dragon charge lands. You take no damage and the boss staggers sooner.
- **Moon slash**: dodge at the last moment, then claw straight away.
- **Ultimate**: hits, parries and close dodges fill the ring around your portrait.
- **Healing lotus**: blooms when the boss changes phase and after every other stagger. Walk onto it.
- **Phase 3**: a storm breaks. The crab spins low beams you must jump and calls down meteors. The dragon sends fire tornadoes and falling lanterns.

Winning earns star shards. Spend them in **Upgrades** on the menu: health, claws, palm, ultimate charge, dodge and healing.

**Achievements**: 14 goals, such as winning untouched or landing a 50-hit combo. Each one pays star shards once.

**Settings** (the sliders button) has graphics quality, music, sound effects, screen shake and an optional star seed intro. Graphics are on Auto and drop by themselves on slower devices.

## Run it locally

Open `index.html` in a browser. There is no build step. The 3D fights load three.js 0.159 from jsDelivr, so they need an internet connection. The pre-rendered film (about 30 MB) is only downloaded if you turn on the intro, or if the device cannot open the 3D scene.

## Files

- `game.js`: menu, HUD, sound, input
- `sim.js`, `tudo.js`, `nangcap.js`, `thanhtich.js`: fight, upgrade and achievement rules, no DOM
- `kich.js`: auto-run script: exchanges, beats, timing and damage, no DOM
- `dienanh.js`: auto-run staging: poses, camera and effects for every beat, also used by the free roam finale
- `canh3d.js`: real-time 3D scene, bosses, effects and camera
- `canhvat.js`: scenery and weather
- `hau3d.js`: post-processing (bloom, moon rays, depth of field, colour)
- `chu.js`: English and Vietnamese text
- `data/`: film frames, models and sound
- `thu_*.js`: rule tests, for example `node thu_tudo.js 8` or `node thu_tudo.js 8 rong` for one boss

---

## Tiếng Việt

Game hành động 3D chạy trên trình duyệt. Bạn điều khiển mèo Mặc Liên đấu cua đá Giáp Uyên và rồng đèn lồng Đăng Long. Có hai chế độ: **Tự chạy** (trận đấu dàn dựng như phim, bấm J, K, L theo nhịp) và **Tự do** (tự di chuyển). Đổi ngôn ngữ ngay ở menu.

Mỗi chế độ có ba lựa chọn đối thủ: Giáp Uyên, Đăng Long, hoặc **Liên chiến** (đánh cả hai liền nhau, mang theo máu, nộ và điểm).

- **Phản đòn**: cào đúng lúc đòn của boss chạm tới.
- **Trảm nguyệt**: né sát giờ rồi cào ngay.
- **Tuyệt chiêu**: đầy vòng nộ quanh chân dung thì bấm U (tay cầm: RT).
- **Sen hồi máu**: nở khi boss đổi giai đoạn và sau mỗi hai lần boss choáng, chạy tới để nhặt.
- **Mảnh sao**: nhận sau mỗi trận, dùng để nâng cấp ở menu.
- **Thành tích**: 14 mục, mỗi mục thưởng mảnh sao một lần.
