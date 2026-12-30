# CLAUDE.md

This file gives guidance to Claude Code when working in this repository.

## Project overview

Star Seed (Hạt Sao) is a 3D browser action game in plain JavaScript. There is no `package.json`, no dependency install and no build step. Live at https://thanhphong3.github.io/My-Cat/

- `README.md`: full gameplay description.
- `COT-TRUYEN.md`: story bible with spoilers. Do not link to it from the game or from `README.md`.

## Running locally

- Open `index.html` in a browser, or run `python3 -m http.server` and visit `http://localhost:8000`.
- The 3D scene loads three.js 0.159 from jsDelivr, so it needs a network connection.

## Testing

Tests run in Node without a browser. A passing run prints `DAT HET`; failures print `HONG`. Use a small match count for quick runs.

| Command | Covers |
| --- | --- |
| `node thu_tudo.js 2 rong` | Free roam, Ink Lotus |
| `node thu_tuchay.js 2 coc` | Auto-run, Ink Lotus |
| `node thu_chuot.js 2 quan` | Rat chapter (Ty) |
| `node thu_giap.js 2 dan` | The ten zodiac chapters built on `giap.js` |
| `node thu_kich.js 1 dieu` | Chapter cinematic scripts |
| `node thu_hanh.js` | Journey, talismans, Boss Rush |
| `node thu_ket.js` | Finale |
| `node thu_chieu.js` | Practice Room, move list |
| `node thu_day.js` | Move lessons, chapter unlocking |
| `node thu_phukien.js` | Accessories |
| `node thu_nhac.js` | Music |
| `node thu_dem.js` | Endless Night |
| `node thu_luat.js` | Choreographed duel rules (`sim.js`) |

`thu_kich_web.js` runs in the web page: load it with a script tag, then call `THU_KICH([...])`.

## Architecture

Code files are loaded by `<script>` tags in `index.html`, and **their order matters**. Rule files do not touch the DOM and also run in Node. The `*3d.js` and `dien*.js` files handle visuals.

| Area | Files |
| --- | --- |
| Menu, HUD, sound, input | `game.js`, `index.html` (CSS is inline) |
| Core combat, Ink Lotus | `tudo.js` (free roam), `kich.js` (auto-run), `sim.js`, `anh.js`, `hoi.js` |
| Journey, characters, progression | `hanhtrinh.js`, `vai.js`, `daychieu.js`, `nangcap.js`, `bua.js`, `thanhtich.js`, `phuc.js`, `phukien.js`, `chieu.js` |
| Rat chapter | `chuot.js`, `chuot3d.js`, `hoichuot3d.js` |
| Ten zodiac chapters | `giap.js`, `giap3d.js`, `giap/<id>.js` (rules, story), `giap/<id>3d.js` (visuals), `giap/<id>.thu.js` (test bot) |
| Chapter auto-run scripts | `kichban/<id>.js`, authoring guide in `kichban/README.md` |
| Finale, long films, opening | `ket.js`, `ket3d.js`, `phimke.js`, `phimke3d.js`, `modau.js` |
| 3D scene and effects | `canh3d.js`, `canhvat.js`, `hau3d.js`, `luoi3d.js`, `khopmeo.js`, `khopboss.js`, `phep3d.js`, `anh3d.js`, `hoi3d.js`, `tuyet3d.js`, `tuyet_rieng.js`, `dien*.js` |
| Text, music | `chu.js`, `nhac.js` |
| Data and images | `data/`, `img/` |
| Blender, audio and video sources | `nguon/` (large, not loaded by the game; skip unless needed) |

Chapter `<id>` values: `suu dan thin ti ngo mui than dau tuat hoi`. Here `ti` is the snake (Tỵ); the rat (Tý) chapter lives in `chuot*.js`.

## Conventions

- UI text: the source string is Vietnamese; add the English version in `chu.js`. Zodiac chapters use the `_(vi, en)` helper in `giap/<id>.js`.
- Identifiers and file names are unaccented Vietnamese; comments are in Vietnamese.
- Rule files export for both Node (`require`) and the browser (globals). Keep that pattern.
- `data/mohinh.js`, `data/chuyendong.js` and `data/dep_*.js` are exported from Blender. Do not edit them by hand.
- Progress is saved in `localStorage` under keys prefixed `hatsao.`.
