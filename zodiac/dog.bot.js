/* the Dog (Tuất) chapter's own test, called by test_zodiac.js */
const CY = -18.6, far_ = m => Math.hypot(m.x, m.y - CY);
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b;
    if (b.st === "rope" && b.fired && b.thread > 0 && (st.thread = (st.thread || 0) - dt) < 0) { st.thread = .3; if (R() < skill) A.press("J"); }
    if (b.st === "collapse_" && !b.fired && b.k > .72) { if (b.k > .8 && !st.collapse_) { st.collapse_ = 1; if (R() < skill) A.press("L"); } return { x: -m.x * .3, y: (-15.2 - m.y) * .5 }; } if (b.st !== "collapse_") st.collapse_ = 0;
    if (A.foe !== "gate" && far_(m) > 14.5) { const l = far_(m); return { x: -m.x / l, y: (CY - m.y) / l }; } return null; },
  test_({ ok, enter, burn, guard2, dt }) {
    // curse: step outside the lime line and legs grow heavy then turn to stone; after the chapter run freely
    const walk = o => { const A = enter("babi", { tap: { attack_: "still" }, ...o }); A.b.x = 15; A.b.y = -8; A.m.x = 0; A.m.y = -4; let skin = 0; burn(A, 4, a => { a.b.x = 15; a.b.y = -8; if (a.m.st === "rockslide") skin++; return { x: 0, y: 1 }; }); return [far_(A.m), skin]; }; { const a = walk({}), b = walk({ solve: true }); ok(a[1] > 30 && b[1] === 0 && b[0] > a[0] + 3, "far_ bend2 " + [a, b]); }
    // stone: with good timing no HP is lost and nobody can drag you off
    { const A = enter("babi", { tap: { attack_: "still" } }); A.m.iv = 0; A.press("L"); burn(A, .1); const h = A.m.hp; A.hurtCat(20, 0, 0, "beamFx"); ok(A.m.st === "rockslide" && A.m.hp === h && A.ev.perfectDodge === 1, "hoa skin " + A.m.st); }
    // Old Three Sacks: grab on the three moments the sack opens; someone guards the gate for you
    { const A = enter("babi"); A.set("bagOpen"); burn(A, 1.6, a => { a.m.iv = 1; }); for (let i = 0; i < 3; i++) A.hurtBoss(10, 0, A.b.x, A.b.y, 1); ok(A.delay_ === 1 && A.b.ball === 2 && A.b.st === "dazed", "jerk ball " + [A.delay_, A.b.st]); const h = A.b.hp; burn(A, 2.4, a => { a.m.iv = 1; a.m.x = 0; a.m.y = -12; }); ok(A.b.hp < h && A.ev.h_throwStone >= 1, "delay_ throwAttack skin"); }
    // Heaven's army: bite through the three ropes and they fall back; leave them and you're dragged off, losing HP
    const rope = drought => { const A = enter("heavenTorch"); A.set("rope"); A.m.iv = 0; const h = A.m.hp; let pullN = 0; for (let i = 0; i < 480 && A.b.st === "rope"; i++) { if (drought && A.b.fired && i % 20 === 0) A.press("J"); A.step(dt, guard2); pullN = Math.max(pullN, far_(A.m)); } return [A.b.st, A.tally.ropeCut || 0, h - A.m.hp, pullN]; }; { const a = rope(true), b = rope(false); ok(a[0] === "dazed" && a[1] === 3 && a[2] === 0, "cut2 rope2 " + a); ok(b[2] > 0 && b[3] > a[3], "ball lines walk " + b); }
    // The Gate: with the gate closed the clock stops, biting opens it, turning to stone beside it blocks the slam
    { const A = enter("gate"); A.set("resting", 60); A.b.halt_ = .97; A.b.poise = -1e6; const h = A.b.hp; burn(A, .2); const a = h - A.b.hp; A.b.halt_ = 0; const h2 = A.b.hp; burn(A, .2); ok(h2 - A.b.hp > a * 4, "halt_ lake " + [a, h2 - A.b.hp]); A.b.halt_ = .6; A.hurtBoss(50, 0, 0, -17, 1); ok(A.b.halt_ < .6, "can thi mo"); A.b.halt_ = .999; const m = A.m.hp; burn(A, .3); ok(A.tally.openedGate === 1 && A.m.hp < m, "halt_ bend2"); }
    { const A = enter("gate"); A.set("collapse_"); A.b.halt_ = .6; for (let i = 0; i < 200 && A.b.st === "collapse_"; i++) { A.m.x = 0; A.m.y = -14.8; if (A.b.k > .8 && A.m.st === "walk") A.press("L"); A.step(dt, guard2); } ok(A.tally.block2 === 1 && A.b.st === "dazed", "block2 bend2 " + [A.tally.block2, A.b.st]); }
  } };
