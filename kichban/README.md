# Cinematic scripts for the chapter bosses

The "Auto-run" mode of Journey: the character moves on its own and the player presses the right button as each ring closes. Every boss has its **own** fight script and finishing script, built around its own attacks and story.

Each chapter has one file, `kichban/<chapter>.js`, and each boss is one `R.them(quai, {...})` call. **`suu.js` is the template; read it first.** The file must run under node (scene building lives inside the `canh` function, which is only called in the browser).

## Data
```js
R.them("<quai>", {
  kt: { R, H, Z, X, M, xa, khi, nz, dan },  // R half-width of the body; H height of the hit point; Z resting height (flying boss > 0); X standing position in combat;
                                             // M face height; xa close-up camera distance (3.3 small person … 7.6 very large creature); khi aura size; nz look-at height; dan: projectile name in `dan` of <chapter>3d.js
  hoi: [ { id: "<quai>_name", pha: 1|2|3, mau: .16, nhip: [...] }, ... ],  // exactly 5 exchanges: two in phase 1, two in phase 2, one in phase 3; total mau >= .84; id must start with "<quai>_"
  ket: [ ... ],          // finisher: 3 to 6 beats, the last beat with T > 8.2
  en: { "VIETNAMESE LABEL": "ENGLISH" },   // every button label you define yourself
  canh: S => ({ ra(w), hoi: { "<id>": [one fn per beat] }, ket: [one fn per beat] }),
});
```
Beats come from `R` (see the top of `autorun.js`): `NE(vao,label) NHAY(vao) BAT(vao) LACH(vao) LIEN(label) HAT TRA(vao) GAT(vao) CHUONG(label) XOAY DAM GIU(vao) CHEM LAO NEN`, and for the finisher `CK(key,label,vao,lead,T,don,o) TICH(vao,T,don) DON(key,label,vao,T,don)` (CK is one press, TICH is holding K, DON is repeated presses). `don: [[seconds, weight, 0 light|1 heavy|2 very heavy]]`; `cham: [[from, to, speed]]` slows time down.
Keys: J attack, K strong move, L dodge/block. Button labels should speak as the chapter's animal does (the ox "HÚC" (butt), the tiger "VỒ" (pounce), and so on).

## Scene building: the `S` toolkit
Each scene function is called every frame and reads `S.s`:
- `s.cho` waiting for a press (including `s.dan`: the lead-in, `s.t` seconds, `s.nh.vao` how long it lasts); while the ring closes `s.q` goes 0→1 (hold beat: hold progress; mash beat: `s.k.pos`, `s.k.held`)
- `s.trung` pressed correctly, `s.t` seconds since then, `s.don` = the hit index on the frame a hit lands (-1 if none)
- `s.hong` missed. `qua(x)`: true for exactly one frame when `s.t` passes x. Coordinates: the player is at negative x facing `PH` (towards +x), the boss at positive x facing `-PH`.

Placing characters: `bo(x, {y, z, a, st, k, fired, n, loai, lat, vat, t, b:{...boss-specific fields}})` for the boss; `meoO(x,y,z,a,{st:"di"|"ngoi"|"cao"|"dau", p:S.TU.xxx, spd, spin})`, `chay(x,y,a,speed)` for the player (poses shared by every animal; TU: khoe thu(q) bay dap vung bo da che quy dam).
**Boss poses**: read `<chapter>3d.js` (the `sau`/`pose` functions of each creature) and the rules in `<chapter>.js`. An attack winding up: `st` = attack name, `loai` = one of quat|dam|lao|dan|net|loc|goi|mua|kin|song|vong|gio, `k` 0→1; releasing it: `fired: true` and `ke("ra", {loai})`; starting the warning: `ke("bao", {loai})`. Rest states: nghi yen met choang loang gam lat. Pass the creature's own fields (kite, decoys, shell, etc.) through `b:`; they must be set again every frame. Falling objects, whirlwinds, danger zones: push them into `S.A.h` / `S.A.ao` (cleared every frame).

Camera: `may(key,[position],[look-at],fov,{lia,net,nghieng})`, `xoayM(key,T,angle,R,h,fov,o)`, `vaiM`, `canMat(u)`, `truocTrang`, `mayGam`; on a miss use `vang(x,y); ngaM(x,y)` or `truot(buildBoss, x)`. Changing `key` makes a cut.
Effects: `cu cuNang noSen nuocVo cot vet khi vach chuanBi hatNguoc giotLen sao chot phao hoaMua beam slash quad burst splash ripple glow hat vong chan flash chop tieng song dan(x,y,z,a,part,size)`; `K.sh` shakes the camera, `KK.quaD/man/khung`.
Ready-made setups (usable for a few beats; remember to pass the boss's own pose): `ne(type ngang|nhay|lui|lach|len, {dan(u), toi(q), qua(T), may, nz, xm})`, `lien({cho})`, `hat_({x})`, `tra(i,{dau(x,u), nem(x), no(i)})` x3, `chuong({cho(x,q)})`, `xoay`, `gat(i,{toi(x,u), dom(x,i,k,fired), no(i)})`, `dam`, `giu({boss(u), ep(q), vo(u), mx, tx, Rm})`, `chem({boss(), ve(x,y,z,d)})`, `S.nen()` (slam from above), `laoX()`.

## Requirements
- Each boss's script must be genuinely different: beat order, how moves are delivered, props, camera angles. Do not copy another boss's functions and rename them.
- For each boss: every exchange shows one of its real attacks (see `don` in `<chapter>.js`), at least one beat is staged by hand outside the ready-made setups, and it has its own `ra(w)` (w: 0→2.4 seconds of entrance).
- The finisher is written entirely by hand and follows the story (`truoc`, `sau`, `mo`, `hau` in `<chapter>.js`): the trick that wins the fight, the deciding blow, what happens to the boss, then its own reconciliation scene. Do not depict daylight.

## Testing
- `node tests/test_autorun.js 3 quai1,quai2` must print `DAT HET`.
- Scenes run in the browser: `tests/test_autorun_web.js` provides `THU_KICH([...])` (runs every beat and catches errors) and `XEM(quai, exchangeId, beat, seconds)` (freezes a frame for a screenshot).
