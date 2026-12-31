// node tests/test_duel.js : a simulated player plays full fights on every difficulty, many times
const { Sim, LEVELS } = require("../sim.js"); const fs = require("fs"); const window = {}; eval(fs.readFileSync(__dirname + "/../data/timeline.js", "utf8")); const D = window.HS_DATA;
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R());
function play(level, bot, { intro = true, limit = 400 } = {}) {
  const log = {}; let s, cur = null; s = new Sim(D, level, (n, d) => { log[n] = (log[n] || 0) + 1; if (n === "prompt") cur = bot.plan(s); }, R); if (!intro) s.reset(false);
  let t = 0, bad = 0; const dt = 1 / 60;
  while (t < limit && s.mode !== "win") {
    if (s.mode === "over") { if (!bot.revive) break; s.revive(); }
    if (s.mode === "qte" && cur) bot.act(s, cur, dt); s.step(dt); t += dt; if (!Number.isFinite(s.g) || s.g < 0 || s.g >= D.total || !Number.isFinite(s.pos)) bad++;
  }
  return { mode: s.mode, t, rank: s.rank, hp: s.hp, miss: s.count.miss, score: s.score, taps: s.taps, bad, log, at: s.next, count: s.count };
}
// timing error (seconds), minimum reaction time, presses per second
const human = (sd, react, tps, err = 0) => ({ revive: true, plan: () => ({ e: N() * sd, wrong: R() < err, next: 0 }), act(s, c, dt) {
  const q = s.Q; if (q.type === "mash") { if ((c.next -= dt) <= 0) { s.press(s.key); c.next = 1 / tps * (.8 + .4 * R()); } } else if (q.type === "hold") { if (s.age > react && !s.held) s.press(s.key); }
  else if (s.age >= react && s.toBeat <= c.e) s.press(c.wrong ? "JKL".replace(s.key, "")[0] : s.key); } });
const none = { plan: () => ({}), act() {} }, spam = { revive: true, plan: () => ({ n: 0 }), act(s) { s.press("JKL"[Math.floor(R() * 3)]); } };
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  FAIL:", m); } };
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const lv of Object.keys(LEVELS)) for (const [name_, b] of [["gioi", human(.05, .25, 7.5)], ["medium", human(.11, .32, 6)], ["fresh playing", human(.20, .45, 4.5, .06)]]) {
  const r = Array.from({ length: 200 }, () => play(lv, b)); const rk = {}; r.forEach(x => rk[x.rank] = (rk[x.rank] || 0) + 1);
  console.log(lv.padEnd(7), name_.padEnd(9), "win2", r.filter(x => x.mode === "win").length + "/200", "paper", avg(r.map(x => x.t)).toFixed(0), "missed", avg(r.map(x => x.miss)).toFixed(1), "accept_", avg(r.map(x => x.taps)).toFixed(0), JSON.stringify(rk));
  ok(r.every(x => !x.bad), "wrong g/pos " + lv); if (!(lv === "hard" && name_ === "fresh playing")) ok(r.filter(x => x.mode === "win").length >= 190, "hard is too easy: " + lv + " " + name_);
}
const p = play("regular", human(0, .1, 8)); ok(p.rank === "S" && p.miss === 0, "perfect play must earn S: " + JSON.stringify(p));
const n = play("regular", none, { intro: false }); ok(n.mode === "over" && n.miss === 5, "pressing nothing must lose after 5 tries: " + n.mode + n.miss);
const n2 = play("regular", none); ok(n2.mode === "play" || n2.at === 0, "reflect_ intro2 rooster2 airTime gain_ cyl color_"); ok(n2.hp === 100, "starting hp");
const sp = Array.from({ length: 50 }, () => play("regular", spam)); console.log("wild mashing: average miss", avg(sp.map(x => x.miss)).toFixed(1), "hang S", sp.filter(x => x.rank === "S").length); ok(!sp.some(x => x.rank === "S"), "wild mashing must not earn S");
{ const s = new Sim(D, "regular"); s.reset(false); ok(s.next === 3, "slam past intro2 rooster2"); }
{ // hold button: letting go falls behind
  const s = new Sim(D, "regular"); s.next = D.qte.findIndex(q => q.type === "hold"); s.g = D.qte[s.next].a - 1; while (s.mode !== "qte") s.step(.016); s.press("K"); for (let i = 0; i < 60; i++) s.step(.016); const u = s.u; s.release("K"); for (let i = 0; i < 30; i++) s.step(.016); ok(s.u < u && u > .4, "hold2/letGo"); }
{ // palm strike: press to advance, release to fall back
  const s = new Sim(D, "regular"); s.next = D.qte.findIndex(q => q.type === "mash"); s.g = D.qte[s.next].a - 1; while (!s.push) s.step(.016); for (let i = 0; i < 15; i++) { s.press("J"); s.step(.05); } const a = s.pos, g = s.g; for (let i = 0; i < 90; i++) s.step(.016); ok(s.pos < a && s.g < g, "bell pullBack " + a + ">" + s.pos + " " + g + ">" + s.g); }
console.log(fail ? "FAILURES: " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
