/* node tests/test_autorun.js [number of fights] [opponents, comma-separated]: a simulated player taps the rhythm of the cinematic scripts of every zodiac-chapter boss (Mặc Liên: test_autorun_cat.js) */
const T = require("../free_roam.js"), HH = require("../journey.js"), ACTS = require("../spirits.js"), KI = require("../autorun.js"), { LEVELS } = require("../sim.js");
let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R()), dt = 1 / 60;
function playing(D, i, lv, bot) {
  const foe = D.bell[i].foe, A = new T.Arena(foe, lv, LEVELS[lv], () => {}, R, true, {}, null, HH.fight2(i, i, D)); let t = 0, st = null, last = 0, wrongAct = false, hoi = 0; const skin = new Set();
  while (t < 420 && A.mode !== "win") {
    if (A.mode === "over") { if (!bot || A.tally.revived2 > 25) break; A.revive(); if (A.autoPlay) A.autoPlay.halt_(); hoi++; }
    const s = A.autoPlay, q = s.Q; if (s.hoi) skin.add(s.hoi.id);
    if (q && bot) { if (s.n !== last) { last = s.n; st = { e: N() * bot.sd, cling: false }; } if (s.age > bot.react) { if (q.type === "hold") A.press(s.key); else if (q.type === "mash") { if ((st.m = (st.m || 0) + dt) > bot.beat2) { st.m = 0; A.press(s.key); } } else if (!st.cling && s.toBeat <= st.e) { A.press(s.key); st.cling = true; } } }
    A.step(dt); t += dt; if (![A.m.x, A.m.hp, A.b.hp, A.score].every(Number.isFinite)) wrongAct = true;
  }
  return { win2: A.mode === "win", t, wrongAct, hoi, skin, finale: skin.has("finale") };
}
const NN = +process.argv[2] || 3, MOVES = process.argv[3] && process.argv[3].split(","), avg = a => a.reduce((x, y) => x + y, 0) / a.length; let fail = 0, ledger = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  FAIL:", m); } };
for (const D of Object.values(HH.ROADS).filter(D => !D.finale)) for (let i = 0; i < D.bell.length; i++) {
  const foe = D.bell[i].foe; if (!(ACTS.DS[foe] || {}).row || (MOVES && !MOVES.includes(foe))) continue; ledger++;
  const kb = KI.SCRIPTS[foe]; if (!kb) { ok(false, "no script for " + foe); continue; }
  ok(kb.hoi.reduce((s, h) => s + h.color_, 0) >= .8, "total stage health < .8: " + foe); ok([1, 2, 3].every(p => kb.hoi.some(h => h.phase === p)), "missing phase " + foe); ok(kb.finale[kb.finale.length - 1].T > 8, "the last beat of the finishing sequence is too short " + foe);
  for (const h of kb.hoi) ok(h.id.startsWith(foe + "_"), "id must start with the foe name: " + h.id);
  for (const lv of ["goat2", "regular", "hard"]) for (const bot of [{ react: .2, sd: .05, beat2: .1 }, { react: .4, sd: .2, beat2: .14 }]) {
    const r = Array.from({ length: NN }, () => playing(D, i, lv, bot)); ok(r.every(x => !x.wrongAct), "wrong state " + [foe, lv]); ok(r.every(x => x.win2 && x.finale), "did not beat " + [foe, lv, bot.react]);
    if (lv === "regular") console.log(D.id.padEnd(4), foe.padEnd(9), "react", bot.react, "paper", avg(r.map(x => x.t)).toFixed(0), "revive", avg(r.map(x => x.hoi)).toFixed(1));
  }
}
console.log(ledger, "doi thu;", fail ? "FAILURES: " + fail : "ALL PASS"); process.exitCode = fail ? 1 : 0;
