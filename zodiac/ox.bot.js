/* own test for the Sửu (Ox) chapter, called by test_zodiac.js */
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b;
    if (A.foe === "kite" && b.st === "wind" && b.fired) { if (st.windK !== Math.floor(b.t / .5)) { st.windK = Math.floor(b.t / .5); if (R() < skill) A.press("L"); } return { x: 0, y: 0 }; }
    if (A.foe === "mudbuffalo" && b.st === "hoop" && b.fired && m.lotusPower >= A.lotusCost && R() < skill) { if (!m.charging) A.press("K"); else if (m.hold2 > A.fullHold + .05) A.release("K"); } return null; },
  test_({ ok, enter, burn, guard2 }) {
    // curse: pressing straight veers off, letting go circles by itself; after the chapter it goes dead straight
    const walk = o => { const A = enter("kite", { tap: { attack_: "still" }, ...o }); A.m.x = 0; A.m.y = -15; A.m.a = Math.PI; A.b.x = 15; A.b.y = 0; burn(A, 1.6, () => ({ x: 0, y: 1 })); return A; }; let A = walk({}), B = walk({ solve: true }); ok(Math.abs(A.m.x) > 2 && Math.abs(B.m.x) < .3, "went astray " + [A.m.x, B.m.x]); const x0 = B.m.x; burn(B, 2); ok(Math.hypot(B.m.x - x0) < 1, "solved but still walks by itself"); let past = 0; const a0 = A.m.a; burn(A, 6, a => { past = Math.max(past, Math.abs(a.m.spd)); }); ok(past > 1.5, "letting go must go round by itself " + past);
    // bracing: not knocked away, little health lost; with good timing none
    const rooster2 = t => { const A = enter("kite", { tap: { attack_: "still" } }); A.m.iv = 0; A.press("L"); burn(A, t); const h = A.m.hp; A.hurtCat(20, 0, 0, "beamFx"); return [h - A.m.hp, A.ev.perfectDodge || 0, A.m.st]; }; const c = rooster2(.1), d = rooster2(.5); ok(c[0] === 0 && c[1] === 1, "recorded in time " + c); ok(d[0] > 0 && d[0] < 8 && d[2] === "pinned2", "recording borrowed words works " + d);
    // the longer the run-up the more the headbutt hurts
    const ram2 = y => { const A = enter("kite", { tap: { attack_: "still" }, solve: true }); A.set("resting", 60); A.m.lotusPower = 100; A.b.x = 0; A.b.y = 8; A.b.poise = -1e6; A.m.x = 0; A.m.y = 8 - y; A.m.charging = true; A.press("K"); burn(A, .7, a => { a.m.x = 0; a.m.y = 8 - y; a.b.x = 0; a.b.y = 8; }); const h = A.b.hp; A.release("K"); burn(A, .8, a => { a.b.x = 0; a.b.y = 8; }); return h - A.b.hp; }; const g = ram2(4), x = ram2(13); ok(x > g * 1.3 && g > 20, "pried off the skin " + [g, x]);
    // kite wind: bracing gets you yanked over, not bracing blows you to the edge
    const wind = pinned2 => { const A = enter("kite"); A.m.x = 0; A.m.y = -4; A.b.x = 0; A.b.y = 6; A.set("wind"); let mat = 0; const h = A.m.hp; for (let i = 0; i < 260 && A.b.st === "wind"; i++) { if (pinned2 && A.b.fired && A.m.cdDodge <= 0 && A.m.st === "walk") A.press("L"); A.step(1 / 60, guard2); } return [A.b.st, A.tally.jerk || 0, h - A.m.hp]; }; ok(wind(true)[0] === "dazed" && wind(true)[1] === 1, "yanked and fell " + wind(true)); ok(wind(false)[2] > 0, "not recording gets nothing " + wind(false));
    // the Fox Spirit fakes voices: hitting the real one knocks you down, hitting the fake tail costs no health
    { const A = enter("foxSpirit"); A.set("toward"); burn(A, 1, a => { a.m.iv = 1; }); ok(A.mirage.length === 3, "counted false tails " + A.mirage.length); const a = A.mirage[0], h = A.b.hp; A.hurtBoss(50, 1, a.x, a.y, 1); ok(a.expire && A.b.hp === h, "hit a false tail"); A.hurtBoss(50, 1, A.b.x, A.b.y, 1); ok(A.b.st === "dazed" && A.b.hp < h, "real high hit " + A.b.st); }
    // the Mud Buffalo runs in circles: getting rammed while running knocks you down
    { const A = enter("mudbuffalo"); A.set("hoop"); burn(A, 1.6, a => { a.m.iv = 1; a.m.x = a.m.y = 0; }); A.b.gored = A.t; A.step(1 / 60, guard2); ok(A.b.st === "dazed", "cat ngang " + A.b.st); }
  } };
