/* Pig chapter's own tests, called by test_zodiac.js */
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b; st.k = (st.k || 0) - dt;
    if (m.moveT > .75 && st.k < 0) { st.k = .4; if (R() < skill) A.press("L"); }
    if (b.st === "breath" && b.k > .3 && !st.g) { st.g = 1; if (R() < skill) { A.press("K"); A.release("K"); } } if (b.st !== "breath") st.g = 0; else if (st.g && A.brick.length) return { x: 0, y: 0 }; return null; },
  test_({ ok, enter, burn, guard2, dt }) {
    // eyelids: pressing on time wakes you, not pressing makes you stumble; gone after the chapter ends
    const noodle = (cling, o = {}) => { const A = enter("kiln", { ...o }); A.set("resting", 60); A.b.x = 14; A.m.calm2 = .1; burn(A, 2.2, a => { a.b.t = 0; a.b.x = 14; a.b.y = 0; a.m.iv = 1; if (cling && a.m.moveT > 1) a.press("J"); }); return [A.tally.wake || 0, A.tally.stumble || 0]; }; ok(noodle(true) + "" === "1,0", "wake " + noodle(true)); ok(noodle(false) + "" === "0,1", "stumble " + noodle(false)); ok(noodle(false, { solve: true }) + "" === "0,0", "solve " + noodle(false, { solve: true }));
    // figurine stands in for one hit
    { const A = enter("kiln"); A.m.lotusPower = 100; A.m.iv = 0; A.press("K"); burn(A, .7); A.release("K"); burn(A, .1); ok(A.dummies.length === 1, "shape " + A.dummies.length); A.m.iv = 0; const h = A.m.hp, n = A.dummies[0]; A.hurtCat(20, 0, 0, "beamFx"); ok(A.m.hp === h && A.dummies.length === 0 && A.m.x === n.x, "right body"); A.m.iv = 0; A.hurtCat(20, 0, 0, "beamFx"); ok(A.m.hp < h, "out of dummies, then"); }
    // The Kiln: standing still burns, with bricks blocking the kiln chokes
    const breath = throwAttack => { const A = enter("kiln"); A.m.x = 0; A.m.y = -4; A.b.x = 0; A.b.y = 4; A.set("breath"); const h = A.m.hp; let x = 0; for (let i = 0; i < 500 && A.b.st === "breath"; i++) { A.m.calm2 = 9; A.m.iv = 0; if (throwAttack && !x && A.b.k > .5) { x = 1; A.press("K"); A.release("K"); } A.step(dt, guard2); } return [A.b.st, h - A.m.hp]; }; { const a = breath(true), b = breath(false); ok(a[0] === "dazed" && a[1] === 0, "hide " + a); ok(b[1] > 0, "burn " + b); }
    // Three Hearth Uncles: keep hitting one and the other two fill their ledgers; hit all three and their brushes drop
    { const A = enter("skull"), b = A.b; A.set("resting", 60); b.spin2 = 0; const strike_ = i => { const a = b.spin2 + i * 2 * Math.PI / 3; A.m.x = b.x + Math.cos(a) * 3; A.m.y = b.y + Math.sin(a) * 3; A.hurtBoss(5, 0, b.x, b.y, 1); }; for (let i = 0; i < 8; i++) { strike_(0); b.writeTime = 0; } ok(b.portrait && b.ledger[0] === 0, "write in the ledger " + b.ledger); b.portrait = false; strike_(1); strike_(2); ok(b.st === "dazed" && A.tally.outOfInk === 1, "dropped the brush " + b.st); }
    // The Trial: all eleven forms step up no matter how big the hit
    { const A = enter("trial"); let n = 0; burn(A, 60, a => { a.m.iv = 1; a.m.calm2 = 9; if (a.mode === "strike_" && a.b.st !== "enter" && n++ % 10 === 0) a.hurtBoss(900, 0, a.b.x, a.b.y, 1, { snow: true }); }); let enough = 0; for (let i = 0; i <= 10; i++) if (A.ev["h_len" + i]) enough++; ok(enough === 11, "enough shapes " + enough + " " + A.b.shape_); }
  } };
