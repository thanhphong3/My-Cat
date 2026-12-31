# CLAUDE.md

This file gives guidance to Claude Code when working in this repository.

## Project overview

Star Seed (Hạt Sao) is a 3D browser action game in plain JavaScript. There is no `package.json`, no dependency install and no build step. Live at https://thanhphong3.github.io/My-Cat/

- `README.md`: full gameplay description.
- `STORY.md`: story bible with spoilers. Do not link to it from the game or from `README.md`.

## Running locally

- Open `index.html` in a browser, or run `python3 -m http.server` and visit `http://localhost:8000`.
- The 3D scene loads three.js 0.159 from jsDelivr, so it needs a network connection.

## Testing

Tests run in Node without a browser. A passing run prints `ALL PASS`; failures print `FAIL:` lines and usually end with `FAILURES: <n>`. Not every test sets the exit code, so read the output. Use a small match count for quick runs.

| Command | Covers |
| --- | --- |
| `node tests/test_free_roam.js 2 lanternDragon` | Free roam, Ink Lotus |
| `node tests/test_autorun_cat.js 2 toad` | Auto-run, Ink Lotus |
| `node tests/test_rat.js 2 pants` | Rat chapter (Ty) |
| `node tests/test_zodiac.js 2 tiger` | The ten zodiac chapters built on `zodiac.js` |
| `node tests/test_autorun.js 1 kite` | Chapter cinematic scripts |
| `node tests/test_journey.js` | Journey, talismans, Boss Rush |
| `node tests/test_finale.js` | Finale |
| `node tests/test_moves.js` | Practice Room, move list |
| `node tests/test_lessons.js` | Move lessons, chapter unlocking |
| `node tests/test_accessories.js` | Accessories |
| `node tests/test_music.js` | Music |
| `node tests/test_endless_night.js` | Endless Night |
| `node tests/test_duel.js` | Choreographed duel rules (`sim.js`) |

Opponent arguments are the ids used in the code; `test_autorun.js` still prints `ALL PASS` for an unknown id, so check that its count line is not `0`.

`tests/test_autorun_web.js` runs in the web page: load it with a script tag, then call `CHECK_SCRIPTS([...])`.

## Architecture

Code files are loaded by `<script>` tags in `index.html`, and **their order matters**. Rule files do not touch the DOM and also run in Node. The `*3d.js`, `*cinematics.js`, `finishers.js` and `boss_*.js` files handle visuals.

| Area | Files |
| --- | --- |
| Menu, HUD, sound, input | `game.js`, `index.html` (CSS is inline) |
| Core combat, Ink Lotus | `free_roam.js` (free roam), `autorun.js` (auto-run), `sim.js`, `moonshade.js`, `spirits.js` |
| Journey, characters, progression | `journey.js`, `characters.js`, `move_lessons.js`, `upgrades.js`, `talismans.js`, `achievements.js`, `endless_night.js`, `accessories.js`, `moves.js` |
| Rat chapter | `rat.js`, `rat3d.js`, `rat_finale3d.js` |
| Ten zodiac chapters | `zodiac.js`, `zodiac3d.js`, `zodiac/<id>.js` (rules, story), `zodiac/<id>3d.js` (visuals), `zodiac/<id>.bot.js` (test bot) |
| Chapter auto-run scripts | `autorun_scripts/<id>.js`, authoring guide in `autorun_scripts/README.md` |
| Finale, long films, opening | `finale.js`, `finale3d.js`, `story_films.js`, `story_films3d.js`, `opening.js` |
| 3D scene and effects | `scene3d.js`, `scenery.js`, `postfx3d.js`, `mesh3d.js`, `cat_rig.js`, `boss_rig.js`, `blessings3d.js`, `moonshade3d.js`, `spirits3d.js`, `ultimates3d.js`, `chapter_ultimates.js`, `cinematics.js`, `spirit_cinematics.js`, `finishers.js`, `boss_intros.js`, `boss_endings.js` |
| Text, music | `i18n.js`, `music.js` |
| Data and images | `data/`, `img/` |
| Blender, audio and video sources | `source/` (large, not loaded by the game; skip unless needed) |

Chapter `<id>` values: `ox tiger dragon snake horse goat monkey rooster dog pig`. Here `snake` is Tỵ; the rat (Tý) chapter lives in `rat*.js`.

## Conventions

- UI text: the source string is Vietnamese; add the English version in `i18n.js`. Zodiac chapters keep their own English in `zodiac/<id>.js`: the `_(vi, en)` helper in `tiger`, `dragon` and `snake`, the `en` map in the others.
- Identifiers, file names and comments are in English. UI source strings are still Vietnamese.
- Rule files export for both Node (`require`) and the browser (globals). Keep that pattern.
- `data/models.js`, `data/animations.js` and `data/detail_*.js` are exported from Blender. Do not edit them by hand.
- The scripts in `source/` use the same English names as the game. The committed `.blend`, `.fbx` and `.glb` files there were built before the rename and still hold the old object names: rebuild them with the `build_*.py` scripts (and `blender3d/animations.py`) before running a script that opens one.
- Some script inputs are not in the repository: `_temp/detail/blocks_*.json`, `_temp/export/*.json`, `_temp/sculpt.json` and `_temp/sculpt_horse.json` are dumps recorded from the running game.
- Progress is saved in `localStorage` under keys prefixed `starSeed.` (see `store` in `game.js`).
