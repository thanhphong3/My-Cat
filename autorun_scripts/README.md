# Cinematic scripts for the chapter bosses

The "Auto-run" mode of Journey: the character moves on its own and the player presses the right button as each ring closes. Every boss has its **own** fight script and finishing script, built around its own attacks and story.

Each chapter has one file, `autorun_scripts/<chapter>.js`, and each boss is one `R.addFoe(foe, {...})` call. **`ox.js` is the template; read it first.** The file must run under node (scene building lives inside the `scene` function, which is only called in the browser).

## Data
```js
R.addFoe("<foe>", {
  timer: { R, H, Z, X, M, far_, aura, nz, cast },  // R half-width of the body; H height of the hit point; Z resting height (flying boss > 0); X standing position in combat;
                                                   // M face height; far_ close-up camera distance (3.3 small person … 7.6 very large creature); aura size; nz look-at height;
                                                   // cast: projectile name in the `cast` table of zodiac/<chapter>3d.js
  hoi: [ { id: "<foe>_name", phase: 1|2|3, color_: .16, beat2: [...] }, ... ],  // exactly 5 exchanges: two in phase 1, two in phase 2, one in phase 3; total color_ >= .84 (the test fails below .8); id must start with "<foe>_"
  finale: [ ... ],       // finisher: 3 to 6 beats, the last beat with T > 8.2 (the test fails at 8 or less)
  en: { "VIETNAMESE LABEL": "ENGLISH" },   // every button label you define yourself
  scene: S => ({ out_(w), hoi: { "<id>": [one fn per beat] }, finale: [one fn per beat] }),
});
```
`color_` is the share of boss HP an exchange takes; `beat2` is its list of beats.

Beats come from `R` (see the top of `autorun.js`): `DODGE(enter,label) JUMP(enter) SPRING(enter) DODGE_THROUGH(enter) COMBO(label) KNOCK_UP COUNTER(enter) PARRY(enter) CHAPTERS(label) SPIN PUNCH HOLD(enter) SLASH CHARGE SLAM2`, and for the finisher `CK(key,label,enter,lead,T,attack_,o) CHARGE2(enter,T,attack_) ATTACKS(key,label,enter,T,attack_)` (CK is one press, CHARGE2 is holding K, ATTACKS is repeated presses). `attack_: [[seconds, weight, 0 light|1 heavy|2 very heavy]]`; `contact: [[from, to, speed]]` slows time down.
Keys: J attack, K strong move, L dodge/block. Button labels should speak as the chapter's animal does (the ox "HÚC" (butt), the tiger "VỒ" (pounce), and so on).

## Scene building: the `S` toolkit
Each scene function is called every frame and reads `S.s`:
- `s.slot_` waiting for a press (including `s.cast`: the lead-in, `s.t` seconds, `s.beat.enter` how long it lasts); while the ring closes `s.q` goes 0→1 (hold beat: hold progress; mash beat: `s.k.pos`, `s.k.held`)
- `s.isHit` pressed correctly, `s.t` seconds since then, `s.attack_` = the hit weight on the frame a hit lands (-1 if none)
- `s.fail2` missed. `past(x)`: true for exactly one frame when `s.t` passes x. Coordinates: the player is at negative x facing `PH` (towards +x), the boss at positive x facing `-PH`.

Placing characters: `slam(x, {y, z, a, st, k, fired, n, kind_, flipOver, vat, t, b:{...boss-specific fields}})` for the boss; `catAt(x,y,z,a,{st:"walk"|"sit"|"high_"|"rooster2", p:S.POSE.xxx, spd, spin})`, `burn(x,y,a,speed)` for the player (poses shared by every animal; `POSE`: flaunt test_(q) soar stomp swing slam skin guard2 kneel bash).
**Boss poses**: read `zodiac/<chapter>3d.js` (the `pose_`/`depth_` functions of each creature) and the rules in `zodiac/<chapter>.js`. An attack winding up: `st` = attack name, `kind_` = one of fan|bash|charge|cast|sharpness|whirl|toward|rain|sealed|wavePh|hoop|wind, `k` 0→1; releasing it: `fired: true` and `emitFx("out_", {kind_})`; starting the warning: `emitFx("announce", {kind_})`. Rest states: resting still tired stun dazed gam flipOver. Pass the creature's own fields (kite, decoys, shell, etc.) through `b:`; they must be set again every frame. Falling objects, whirlwinds, danger zones: push them into `S.A.h`, decoys into `S.A.mirage` (cleared every frame).

Camera: `cam2(key,[position],[look-at],fov,{lia,sharpness,tiltAngle})`, `orbitCam(key,T,angle,R,h,fov,o)`, `shoulderCam`, `needEye(u)`, `frontOfPage`, `camGrowl`; on a miss use `gold2(x,y); flyAtCam(x,y)` or `missed(buildBoss, x)`. Changing `key` makes a cut.
Effects: `prev2 heavyHit lotusBurst waterBreak column streak2 aura slashLine windup risingBits dropUp star2 finisher firework flowerRain beam slash quad burst splash ripple glow particles hoop block2 flash blink_ sound wavePh cast(x,y,z,a,reflected,size)`; `K.sh` shakes the camera, `KK.shutter/screen_/camFrame`.
Ready-made setups (usable for a few beats; remember to pass the boss's own pose): `dodge(type landscape|jump|pullBack|dodgeThrough|len, {cast(u), darkness(q), past(T), cam2, nz, xm})`, `chain2({slot_})`, `particle_({x})`, `returnShot(i,{rooster2(x,u), throwAttack(x), rage(i)})` x3, `bell({slot_(x,q)})`, `rotate_`, `parry(i,{darkness(x,u), firefly(x,i,k,fired), rage(i)})`, `bash`, `hold2({boss(u), squash2(q), shatter(u), mx, tx, Rm})`, `slashHit({boss(), drawCmd(x,y,z,d)})`, `S.backdrop()` (slam from above), `dashX()`.

## Requirements
- Each boss's script must be genuinely different: beat order, how moves are delivered, props, camera angles. Do not copy another boss's functions and rename them.
- For each boss: every exchange shows one of its real attacks (see `attack_` in `zodiac/<chapter>.js`), at least one beat is staged by hand outside the ready-made setups, and it has its own `out_(w)` (w: 0→2.4 seconds of entrance).
- The finisher is written entirely by hand and follows the story (`previous`, `depth_`, `intro2`, `outro` in `zodiac/<chapter>.js`): the trick that wins the fight, the deciding blow, what happens to the boss, then its own reconciliation scene. Do not depict daylight.

## Testing
- `node tests/test_autorun.js 3 foe1,foe2` must print `ALL PASS`.
- Scenes run in the browser: `tests/test_autorun_web.js` provides `CHECK_SCRIPTS([...])` (runs every beat and catches errors) and `PREVIEW(foe, exchangeId, beat, seconds)` (freezes a frame for a screenshot).
