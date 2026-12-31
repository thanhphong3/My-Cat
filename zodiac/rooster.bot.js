/* the Rooster (Dậu) chapter's own test, called by test_zodiac.js */
module.exports = {
  bot(A, st, dt, skill, R) { const b = A.b; if (A.foe === "clock" && b.st === "points_" && b.crab && st.crowKey !== b.missCost + "." + A.tally.snap2) { st.crowKey = b.missCost + "." + A.tally.snap2; if (R() < skill) A.press("U"); } return null; },
  test_({ ok, enter, burn, guard2, dt }) {
    // on beat hits twice as hard, off beat hits lightly
    const intro2 = offset_ => { const A = enter("spinningLantern", { tap: { attack_: "still" } }); A.set("resting", 60); A.b.x = 0; A.b.y = 0; A.m.x = 0; A.m.y = -3; for (let i = 0; i < 200 && !(A.m.beatT < dt * 1.5 && i > 20); i++) A.step(dt, guard2); if (offset_) burn(A, A.beatPeriod / 2); const h = A.b.hp; A.m.comboT = 0; A.press("J"); burn(A, .16); return h - A.b.hp; };
    let a = 0, b = 0; for (let i = 0; i < 8; i++) { a += intro2(false); b += intro2(true); } ok(a > b * 1.7 && b > 0, "assemble beat2 " + [a, b]);
    // four hits on beat: the lantern axle jams
    { const A = enter("spinningLantern"); A.set("resting", 60); let n = 0; for (let i = 0; i < 900 && !A.ev.h_joint; i++) { A.b.x = 0; A.b.y = 0; A.m.x = 0; A.m.y = -3; A.m.iv = 1; if (A.b.st === "resting") A.b.t = 0; if (A.m.beatT < dt * 1.5) { A.press("J"); n++; } A.step(dt, guard2); } ok(A.ev.h_joint === 1 && A.b.st === "dazed" && n < 8, "finale axis_ lamp " + [n, A.b.st]); }
    // crow: nothing happens before the chapter is done; afterwards it triggers the ultimate
    { const A = enter("spinningLantern"), h = A.b.hp; A.m.rage = 100; A.press("U"); ok(A.mode === "snow", "temple solve match_ snap2 snow move_ gain_ " + A.mode); const B = enter("spinningLantern", { solve: true }); B.m.rage = 100; B.press("U"); ok(B.mode === "snow", "giai roi thi gay duoc"); }
    // The Fish Spirit: peck on beat as it cranes its neck and it chokes; let it crow and the lights go out and the beat slips
    { const A = enter("fishDemon"); A.set("snap2"); burn(A, .5, a => { a.m.iv = 1; }); A.m.stoodJ = true; A.hurtBoss(10, 1, A.b.x, A.b.y, 1); ok(A.b.st === "dazed" && A.lightsOff === 0, "choked " + A.b.st); const B = enter("fishDemon"); B.set("snap2"); burn(B, 1.6, a => { a.m.iv = 1; }); ok(B.lightsOff === 1 && B.ev.h_lightsOut === 1, "hideAll2 lamp " + B.lightsOff); }
    // The Silent Clock: press U at the hour of the Cat and it falls, not at the wrong time; its last HP only the crow can finish
    const snap2 = aura => { const A = enter("clock"); A.set("points_"); for (let i = 0; i < 900 && A.b.st === "points_"; i++) { A.m.iv = 1; if (aura ? A.b.crab : A.b.wind === 1) { A.press("U"); if (!aura) break; } A.step(dt, guard2); } return A; };
    { const A = snap2(true); ok(A.tally.snap2 === 1 && A.b.st === "dazed" && A.b.hp < A.b.max * .92, "wind feline " + [A.tally.snap2, A.b.st]); const B = snap2(false); ok(!B.tally.snap2 && B.b.hp === B.b.max, "wrongAct wind " + B.tally.snap2); }
    { const A = enter("clock"); A.b.phase = 3; A.b.hp = A.b.max * .12; A.set("resting", 9); for (let i = 0; i < 6; i++) A.hurtBoss(400, 0, A.b.x, A.b.y, 1); ok(A.mode === "strike_" && A.b.hp > 0 && A.b.canBreak, "color_ isEnding " + A.b.hp); A.set("points_"); for (let i = 0; i < 900 && A.mode === "strike_"; i++) { A.m.iv = 1; if (A.b.crab) A.press("U"); A.step(dt, guard2); } ok(A.mode !== "strike_", "gay la do " + A.mode); }
  } };
