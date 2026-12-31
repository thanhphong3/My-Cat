/* private test for the Mùi chapter, called by test_zodiac.js */
const hyp = Math.hypot;
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b; if (st.botSt !== b.st) { st.botSt = b.st; st.knows = R() < skill; }
    if (A.foe === "loom" && b.st === "branch" && b.fired && st.knows) { const x = m.x - b.x, y = m.y - b.y, r = hyp(x, y) || 1, s = b.branch && b.branch.g < 0 ? -1 : 1, k = (r - 4.2) * .4; return { x: (-y / r * s - x / r * k), y: (x / r * s - y / r * k) }; }
    if (A.foe === "hungrygoat" && b.st === "gaze" && st.knows) { const x = m.x - b.x, y = m.y - b.y, r = hyp(x, y) || 1, q = hyp(m.x, m.y); if (!b.fired) return { x: 0, y: 0 }; const e = q > 17 ? .9 : 0; return { x: x / r - m.y / (q || 1) * e, y: y / r + m.x / (q || 1) * e }; } return null; },
  test_({ ok, enter, burn, guard2 }) {
    // the other one always stands opposite: when this one advances, the other retreats; after the chapter they walk together
    { const A = enter("loom", { tap: { attack_: "still" } }); A.m.x = 0; A.m.y = -10; burn(A, 1); const y0 = A.m.otherGoat2.y; burn(A, .8, () => ({ x: 0, y: 1 })); ok(y0 > 8 && A.m.otherGoat2.y < y0 - 4 && A.m.y > -6, "con kia phai lam nguoc " + [y0, A.m.otherGoat2.y, A.m.y]); const B = enter("loom", { tap: { attack_: "still" }, solve: true }); burn(B, 1, () => ({ x: 1, y: 0 })); ok(hyp(B.m.otherGoat2.x - B.m.x, B.m.otherGoat2.y - B.m.y) < 2.5, "giai roi thi di chung"); ok(!enter("hungrygoat").m.otherGoat2, "fight2 isEnding airTime co animal other"); }
    // call the other one to headbutt; caught in between hurts more
    const toward = cream => { const A = enter("loom", { tap: { attack_: "still" } }); A.b.poise = -1e6; A.set("resting", 60); A.m.x = 0; A.m.y = -4; A.b.x = A.b.y = 0; burn(A, .4, a => { a.b.x = a.b.y = 0; a.m.y = -4; }); const h = A.b.hp; A.press("K"); A.release("K"); let n = 0; burn(A, 1.3, a => { a.b.x = a.b.y = 0; if (cream && n++ % 22 === 4) a.press("J"); }); return [h - A.b.hp, A.tally.pinch || 0]; }; ok(toward(0)[0] > 10 && toward(0)[1] === 0, "toward animal other " + toward(0)); ok(toward(1)[1] > 0, "pinch between " + toward(1));
    // running around the loom tangles the thread; standing still gets you bound
    const branch = v => { const A = enter("loom"); A.m.x = 0; A.m.y = -5; A.b.x = A.b.y = 0; A.set("branch"); const h = A.m.hp; let a = -Math.PI / 2; for (let i = 0; i < 520 && A.b.st === "branch"; i++) { A.m.iv = v ? 1 : A.m.iv; a += v / 60; if (v) { A.m.x = A.b.x + 5 * Math.cos(a); A.m.y = A.b.y + 5 * Math.sin(a); } A.step(1 / 60, guard2); } return [A.tally.puppet || 0, A.b.st, h - A.m.hp]; }; ok(branch(1.9)[0] === 1 && branch(1.9)[1] === "dazed", "puppet branch " + branch(1.9)); ok(branch(0)[0] === 0 && branch(0)[2] > 0, "airTime burn hoop " + branch(0));
    // envoy: block the bridgehead and he stops
    const ball2 = y => { const A = enter("envoy"); A.set("past"); const h = A.m.hp; for (let i = 0; i < 400 && A.b.st === "past"; i++) { A.m.x = 0; A.m.y = y; A.step(1 / 60, guard2); } return [A.tally.block2 || 0, A.b.st, h - A.m.hp]; }; ok(ball2(-14.5)[1] === "dazed" && ball2(14)[0] === 1, "block2 ball2 " + ball2(-14.5)); ok(ball2(0)[0] === 0 && ball2(0)[2] > 0, "airTime block2 " + ball2(0));
    // twin goats: step back three paces and it falls, headbutt it and it butts back
    { const A = enter("hungrygoat"); A.m.x = 0; A.m.y = 4; A.b.x = 0; A.b.y = 8; A.set("gaze"); for (let i = 0; i < 300 && A.b.st === "gaze"; i++) A.step(1 / 60, { x: 0, y: -1 }); ok(A.b.st === "dazed" && A.tally.yielded === 1, "pullBack granny hooks " + [A.b.st, A.b.hooks]); const B = enter("hungrygoat"); B.set("gaze"); burn(B, 1, a => { a.m.iv = 1; }); B.hurtBoss(20, 1, B.b.x, B.b.y, 1, { kind_: "high_" }); ok(B.b.st === "charge" && B.tally.arcPoint === 1, "huc vao thi no huc lai " + B.b.st); }
    // the ultimate swaps roles
    { const A = enter("envoy", { tap: { attack_: "still" } }), x = A.m.lamp; A.m.rage = 100; A.press("U"); ok(A.maxLevel ? A.m.lamp !== x : true, "dual2 role_"); }
  } };
