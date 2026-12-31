/* the Snake (Tỵ) chapter's own test, called by test_zodiac.js */
const lamp = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b; if (st.small_ !== b.st) { st.small_ = b.st; st.knows = R() < skill; } if (st.exposedMem === undefined) st.exposedMem = 0;
    if (A.h.some(h => h.t > .15 && (h.k === "mixHash" || h.k === "fan" && h.dmg || h.k === "routeOf") && Math.hypot(h.x - m.x, h.y - m.y) < h.r + 1)) { const q = A.h.find(h => h.k === "fan" && h.dmg && h.T - h.t < .2 && h.T - h.t > 0); if (q && st.squash2 !== q.id && Math.hypot(q.x - m.x, q.y - m.y) < q.r) { st.squash2 = q.id; if (R() < skill * .5) A.press("N"); } return null; }
    if (A.foe === "bambooSnake" && A.gust > .72 && st.knows) { st.c = .15; return { x: 0, y: 0 }; }
    if (A.foe === "skinLayer" && !A.solve && st.knows) { if (A.layer < 3 && m.lotusPower >= A.lotusCost && m.st === "walk" && !m.charging && (st.k2 = (st.k2 || 0) - dt) <= 0) { st.k2 = 1.2; A.press("K"); m.hold2 = 9; A.release("K"); return null; } if (A.plane_ && !/^(gam|enter)$/.test(b.st)) return lamp(m, 0, 0, .5); }
    return null;
  },
  test_({ ok, enter, burn, guard2 }) {
    const dt = 1 / 60, still = { tap: { attack_: "still" } }, holdStill = (x, y) => a => { a.b.x = x; a.b.y = y; }, k2 = A => { A.m.lotusPower = 100; A.m.st = "walk"; A.m.charging = false; A.m.cdShot = 0; A.press("K"); A.m.hold2 = 9; A.release("K"); };
    // no jumping: jump flattens you to the ground, sweeps pass overhead, but circles still hit
    { const A = enter("bambooSnake", still); burn(A, .5, holdStill(0, 14)); A.press("N"); burn(A, .1, holdStill(0, 14)); ok(A.m.st === "squash2" && A.m.z === 0, "squash2 " + A.m.st); const h = A.m.hp; A.m.iv = 0; A.hurtCat(20, 0, 5, "sweep"); ok(A.m.hp === h && A.tally.squash2 === 1, "sweep past rooster2"); A.hurtCat(20, 0, 5, "bash"); ok(A.m.hp < h, "bash match_ isHit"); }
    // losing a quarter of HP sheds a skin, leaving a decoy; after the chapter it's always the real snake
    { const A = enter("ogreSnake", still); burn(A, .3, holdStill(0, 14)); ok(A.layer === 0, "layer rooster2"); for (let i = 1; i <= 3; i++) { A.m.hp = A.m.max * (1 - i * .25 - .02); burn(A, .1, holdStill(0, 14)); ok(A.layer === i && A.fresh, "slipThrough layer " + [i, A.layer]); } ok(A.eventLog.filter(e => e[1] && e[1].k === "shed3").length === 3, "granny tumble slipThrough"); const B = enter("ogreSnake", { ...still, solve: true }); burn(B, .2, holdStill(0, 14)); ok(B.layer === 3, "solve"); }
    // leave a skin behind: melee attacks snap at it
    { const A = enter("bambooSnake"); A.b.x = 0; A.b.y = 5; A.m.x = 0; A.m.y = 0; k2(A); burn(A, .1, a => { a.m.iv = 1; }); ok(A.fresh && A.m.y < 0, "slam skin " + [!!A.fresh, A.m.y]); A.set("chomp"); burn(A, 1, a => { a.m.iv = 1; }); ok(A.b.st === "dazed" && A.tally.fresh === 1 && !A.fresh, "snap eyesShut " + A.b.st); }
    // exposed tail: keep pecking and the market is in uproar, stand still and it dies down; ends after the chapter
    { const gust = o => { const A = enter("bambooSnake", { ...still, ...o }); for (let i = 0; i < 40; i++) { A.press("J"); burn(A, .2, a => { a.b.x = 0; a.b.y = 4; a.m.iv = 1; }); } return A; }, A = gust({}), B = gust({ solve: true }); ok(A.tally.gust >= 1 && !B.tally.gust, "gust tail2 " + [A.tally.gust, B.tally.gust]); A.gust = .6; A.tumble2 = 0; burn(A, 2, a => { a.b.x = 0; a.b.y = 14; a.m.iv = 1; }); ok(A.gust < .05, "dung yen tut " + A.gust); }
    // Chằn Tinh knows the moves: normally they graze, losing track of you hurts; try shedding and it gets stuck
    { const A = enter("ogreSnake"); A.set("resting", 90); const h = A.b.hp; A.hurtBoss(100, 0, 0, 0, 2, { k: "high_" }); const a = h - A.b.hp; A.shakeAmt = 4; const g = A.b.hp; A.hurtBoss(100, 0, 0, 0, 2, { k: "high_" }); ok(g - A.b.hp > a * 1.5, "mat rooster2 " + [a, g - A.b.hp]); A.set("tryShed"); burn(A, 1.6, q => { q.m.iv = 1; }); ok(A.b.st === "dazed" && A.tally.finale === 1, "finale rooster2"); }
    // The Old Skins: hitting it while wearing a skin hurts yourself; drop all three layers and go to the middle of the market
    { const A = enter("skinLayer"); A.set("resting", 90); const hold2 = (a, x = 0, y = -9) => { a.b.t = 0; a.b.x = 0; a.b.y = 9; a.m.iv = 1; a.m.x = x; a.m.y = y; }, h = A.m.hp; A.hurtBoss(40, 0, 0, 0, 2, { k: "high_" }); ok(A.m.hp < h, "danh minh"); for (let i = 0; i < 3; i++) { k2(A); burn(A, 1.2, a => hold2(a)); } ok(A.layer === 3 && A.plane_ && A.tally.peelLayer === 3, "slam enough " + [A.layer, A.plane_]); const g = A.b.hp; burn(A, 1.1, a => hold2(a, 0, 0)); ok(A.tally.eyeFound === 1 && A.b.st === "dazed" && g - A.b.hp > 250, "mat tangled " + [A.tally.eyeFound, A.b.st]); burn(A, 6.5, a => { a.m.iv = 1; a.m.x = 0; a.m.y = -9; }); ok(A.layer === 1, "skin slam repeatable " + A.layer); }
  },
};
