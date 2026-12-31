/* Move practice in the first stage (move_lessons.js) and sequential chapter unlocking: node tests/test_lessons.js
   Every animal can finish the lesson and use all three ultimate levels, after which the opponent refills HP and fights for real. */
const T = require("../free_roam.js"), H = require("../journey.js"), D = require("../move_lessons.js"), { LEVELS } = require("../sim.js"); let fail2 = 0; const ok = (c, s) => { if (!c) { fail2++; console.log("  FAIL: " + s); } };
const dt = 1 / 60;
for (const id in H.ROADS) {
  const E = H.ROADS[id]; if (E.finale) continue;
  const ev = {}, A = new T.Arena(E.bell[0].foe, "regular", LEVELS.regular, n => { ev[n] = (ev[n] || 0) + 1; }, () => .5, false, {}, null, H.fight2(0, 0, E)), L = new D.Lesson(A);
  let t = 0, hold2 = 0, slot_ = 0, finale = null;
  while (!L.rush && t < 240) {
    const k = L.drought; if (hold2 > 0) { if ((hold2 -= dt) <= 0) L.letGo("K"); } else if (k && (slot_ += dt) > .15 && A.mode === "strike_") { slot_ = 0; if (L.hooks.hold2) { L.accept_(k); hold2 = 2.6; } else { L.accept_(k); L.letGo(k); } }
    L.step(dt); t += dt; finale = L.hooks && L.hooks.id;
  }
  ok(L.rush, id + " stuck at step " + finale + " (mode " + A.mode + ", st " + A.m.st + ")"); ok((ev.snow || 0) === 3, id + " ultimate " + (ev.snow || 0)); ok(A.b.hp === A.b.max && A.m.hp === A.m.max && !A.tap && A.score === 0, id + " not given back");
  for (let i = 0; i < 600; i++) A.step(dt, { x: 0, y: 0 }); ok(A.mode === "strike_" || A.mode === "over", id + " did not keep fighting after the lesson");
  console.log(id.padEnd(5), "lesson list", t.toFixed(0), "paper", L.rush ? "rush" : "FINALE");
}
/* sequential unlocking */
const L = Object.values(H.ROADS), intro2 = x => L.filter(E => H.canOpen(E, F => x[F.id] || 0)).map(E => E.id).join();
ok(intro2({}) === "rat", "a new player only has Rat open: " + intro2({})); ok(intro2({ rat: 3 }) === "rat,ox", "finishing Rat opens Ox: " + intro2({ rat: 3 })); ok(intro2({ rat: 2 }) === "rat", "Rat not finished");
const expire = {}; for (const E of L) if (!E.finale) { ok(!H.canOpen(H.ROADS.finale, F => expire[F.id] || 0), "finale opened early"); ok(H.canOpen(E, F => expire[F.id] || 0), "not opened " + E.id); expire[E.id] = E.bell.length; } ok(H.canOpen(H.ROADS.finale, F => expire[F.id] || 0), "all twelve opens the finale");
ok(intro2({ feline: 2 }) === "rat,feline", "a chapter played before still opens: " + intro2({ feline: 2 }));
for (const E of L) { const o = H.fight2(0, 0, E); ok(!o.lock_.length && o.cap === 3, "not enough moves " + E.id); }
console.log(fail2 ? "FAILURES: " + fail2 : "ALL PASS"); process.exitCode = fail2 ? 1 : 0;
