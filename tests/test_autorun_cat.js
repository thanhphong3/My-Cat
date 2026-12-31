// node tests/test_autorun_cat.js [matches] [opponent] : a simulated player presses on beat in auto mode (cinematic script) against all eight opponents (or just one, to run in parallel)
const T = require("../free_roam.js"), { ACTS, finaleCrab, SCRIPTS } = require("../autorun.js"), { LEVELS } = require("../sim.js"); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R());
function play(foe, lv, bot, revive = true) {
  const log = {}, tally = (k, n = 1) => log[k] = (log[k] || 0) + n, A = new T.Arena(foe, lv, LEVELS[lv], (n, d) => tally(n === "hoi" ? "h_" + d : n), R, true), dt = 1 / 60; let levelUlt = 0, cap = {}; let t = 0, bad = 0, st = {}, last = null, hushed = 0, idleMax = 0, ended = "", hp = A.b.hp;
  while (t < 500) {
    if (A.mode === "win") { ended = "win2"; break; } if (A.mode === "over") { if (!revive || A.tally.revived2 > 25) { ended = "defeat"; break; } A.revive(); }
    const s = A.mode === "strike_" ? A.autoPlay : null, q = s && s.Q; hushed = q || A.mode !== "strike_" ? 0 : hushed + dt; idleMax = Math.max(idleMax, hushed);
    if (q && bot) { if (q !== last || s.age < dt * 1.5) { st = { e: N() * bot.sd, wrongAct: R() < bot.wrongAct, c: 0 }; } if (s.age > bot.react) { if (q.type === "tap") { if (s.toBeat <= st.e && !st.cling) { A.press(st.wrongAct ? "JKL"["JKL".indexOf(s.key) - 1] || "L" : s.key); st.cling = true; } } else if (q.type === "hold") { if (!s.held) A.press("K"); } else if ((st.c -= dt) <= 0) { A.press(s.key); st.c = 1 / bot.tps; } } } last = q;
    if (bot && bot.rage && A.mode === "strike_") { levelUlt = levelUlt || 1 + Math.floor(R() * 3); if (A.rageTier >= levelUlt) { A.press("U"); if (A.mode === "snow") { cap[levelUlt] = (cap[levelUlt] || 0) + 1; levelUlt = 0; } } }
    A.step(dt); t += dt; const m = A.m, b = A.b; if (![m.x, m.y, m.z, b.x, b.y, b.z, b.hp, m.hp, A.score, A.autoPlay.fast, A.autoPlay.t].every(Number.isFinite) || m.hp < 0 || b.hp > hp + .01 && A.autoPlay.hoi.id !== "finale" || A.autoPlay.fast > 1.01 || A.autoPlay.fast < 0) bad++; hp = b.hp;
  }
  return { ended, t, bad, log, tally: A.tally, rank: A.rank, count: A.autoPlay.count, idleMax, awakened: A.autoPlay.awakened };
}
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  FAIL:", m); } }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, NN = +process.argv[2] || 40, MOVES = process.argv[3];
for (const foe of MOVES ? [MOVES] : Object.keys(ACTS).filter(q => !SCRIPTS[q])) {
  const all = {}; for (const lv of ["goat2", "regular", "hard"]) {
    for (const [name_, bot] of [["gioi", { react: .2, sd: .05, wrongAct: 0, tps: 8, rage: 1 }], ["medium", { react: .3, sd: .13, wrongAct: .03, tps: 7, rage: 1 }], ["fresh playing", { react: .42, sd: .25, wrongAct: .1, tps: 6 }]]) {
      const r = Array.from({ length: NN }, () => play(foe, lv, bot)), rk = {}; r.forEach(x => { rk[x.rank] = (rk[x.rank] || 0) + 1; for (const k in x.log) all[k] = (all[k] || 0) + x.log[k]; });
      console.log(foe.padEnd(5), lv.padEnd(7), name_.padEnd(9), "win2", r.filter(x => x.ended === "win2").length + "/" + NN, "paper", avg(r.map(x => x.t)).toFixed(0), "ball strike_", avg(r.map(x => x.tally.timesHit)).toFixed(1), "hoi sinh", avg(r.map(x => x.tally.revived2)).toFixed(1), "beat2", avg(r.map(x => x.count.perfect + x.count.great + x.count.good + x.count.miss)).toFixed(0), "missed", avg(r.map(x => x.count.miss)).toFixed(1), "snow move_", avg(r.map(x => x.tally.snow)).toFixed(1) + "/" + avg(r.map(x => x.tally.snow3)).toFixed(1), "indoors overreach pickUp", Math.max(...r.map(x => x.idleMax)).toFixed(1), JSON.stringify(rk));
      ok(r.every(x => !x.bad), "trang thai sai " + foe + lv + name_); ok(r.every(x => x.ended === "win2"), "airTime finale awakened " + foe + lv + name_); ok(r.every(x => x.idleMax < 11), "trong nhip qua lau " + foe + lv + name_); if (name_ === "gioi") ok(r.every(x => x.awakened), "choi gioi phai thuc tinh");
    }
    ok(play(foe, lv, null, false).ended === "defeat", "khong bam gi ma khong thua " + foe + lv);
  }
  for (const k of ["attack_", "autoHit", "autoMiss", "rooster2", "phase", "awakening", "snow", "ultimateDone", "over", "win", ...(finaleCrab(foe).beat2.some(n => n.type === "mash") ? ["tap", "danger"] : []), ...ACTS[foe].map(h => "h_" + h.id), "h_phase2", "h_phase3", "h_finale"]) ok(all[k] > 0, foe + " temple swap " + k);
}
{ // finale: each opponent has its own button sequence, health only goes down and empties only on the last hit, a miss repeats that same beat
  const Q = Object.keys(ACTS).filter(q => !SCRIPTS[q]), chain = Q.map(q => finaleCrab(q).beat2.map(n => n.type + n.key).join(" ")); ok(new Set(chain).size === Q.length, "hai doi thu trung chuoi ket: " + chain.join(" | "));
  for (const foe of Q) {
    const A = new T.Arena(foe, "regular", LEVELS.regular, () => {}, R, true), k = A.autoPlay, dt = 1 / 60; while (A.mode === "enter") A.step(dt); A.m.hp = A.m.max; A.b.phase = 3; A.b.hp = A.b.max * .2; k.earned2("finale", 0); let hp = A.b.hp, t = 0, missed = -1, repeatable = true, tooSoon = false, tier2 = false, L = 0;
    while (A.mode !== "win" && t < 90) {
      const q = k.Q, j = k.j, prev2 = k.period; if (q) { if (missed < j) { missed = j; k.miss("test_"); L++; } else if (q.type === "tap") { if (k.toBeat <= .02) A.press(k.key); } else if (q.type === "hold") A.press("K"); else if (Math.floor(t * 60) % 6 === 0) A.press(k.key); }
      A.m.hp = A.m.max; A.step(dt); t += dt; if (prev2 === "missed" && k.period === "intro2" && k.j !== j) repeatable = false; if (A.b.hp > hp + .01) tier2 = true; if (A.b.hp <= 0 && A.mode !== "win" && !(k.isEnding && k.t >= k.beat.attack_[k.beat.attack_.length - 1][0] - .02)) tooSoon = true; hp = A.b.hp;
    }
    ok(A.mode === "win" && A.b.hp <= 0, "hoi ket khong xong " + foe + " t " + t.toFixed(1)); ok(L === finaleCrab(foe).beat2.length, "temple test_ missed enough beat2 " + foe + " " + L); ok(repeatable, "missed vertMap airTime assemble2 repeatable assemble beat2 " + foe); ok(!tier2, "mau tang trong hoi ket " + foe); ok(!tooSoon, "color_ drought previous attack_ isEnding " + foe);
  }
}
{ // pressing during the intro skips it
  const A = new T.Arena("crab", "regular", LEVELS.regular, () => {}, R, true); for (let i = 0; i < 70; i++) A.step(1 / 60); A.press("J"); for (let i = 0; i < 60; i++) A.step(1 / 60); ok(A.mode === "strike_", "cling goat2 slam past intro2 screen_"); }
console.log(fail ? "FAILURES: " + fail : "ALL PASS"); process.exitCode = fail ? 1 : 0;
