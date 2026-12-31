/* the Dog (Tuất) chapter's own test, called by test_zodiac.js */
const CY = -18.6, xa = m => Math.hypot(m.x, m.y - CY);
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b;
    if (b.st === "keo" && b.fired && b.day > 0 && (st.day = (st.day || 0) - dt) < 0) { st.day = .3; if (R() < skill) A.press("J"); }
    if (b.st === "sap" && !b.fired && b.k > .72) { if (b.k > .8 && !st.sap) { st.sap = 1; if (R() < skill) A.press("L"); } return { x: -m.x * .3, y: (-15.2 - m.y) * .5 }; } if (b.st !== "sap") st.sap = 0;
    if (A.quai !== "canhcong" && xa(m) > 14.5) { const l = xa(m); return { x: -m.x / l, y: (CY - m.y) / l }; } return null; },
  thu({ ok, vao, chay, che, dt }) {
    // curse: step outside the lime line and legs grow heavy then turn to stone; after the chapter run freely
    const di = o => { const A = vao("babi", { tap: { don: "yen" }, ...o }); A.b.x = 15; A.b.y = -8; A.m.x = 0; A.m.y = -4; let da = 0; chay(A, 4, a => { a.b.x = 15; a.b.y = -8; if (a.m.st === "dada") da++; return { x: 0, y: 1 }; }); return [xa(A.m), da]; }; { const a = di({}), b = di({ giai: true }); ok(a[1] > 30 && b[1] === 0 && b[0] > a[0] + 3, "xa cong " + [a, b]); }
    // stone: with good timing no HP is lost and nobody can drag you off
    { const A = vao("babi", { tap: { don: "yen" } }); A.m.iv = 0; A.press("L"); chay(A, .1); const h = A.m.hp; A.hurtCat(20, 0, 0, "tia"); ok(A.m.st === "dada" && A.m.hp === h && A.ev.nechuan === 1, "hoa da " + A.m.st); }
    // Old Three Sacks: grab on the three moments the sack opens; someone guards the gate for you
    { const A = vao("babi"); A.set("mobi"); chay(A, 1.6, a => { a.m.iv = 1; }); for (let i = 0; i < 3; i++) A.hurtBoss(10, 0, A.b.x, A.b.y, 1); ok(A.tre === 1 && A.b.bi === 2 && A.b.st === "loang", "giat bi " + [A.tre, A.b.st]); const h = A.b.hp; chay(A, 2.4, a => { a.m.iv = 1; a.m.x = 0; a.m.y = -12; }); ok(A.b.hp < h && A.ev.h_nemda >= 1, "tre nem da"); }
    // Heaven's army: bite through the three ropes and they fall back; leave them and you're dragged off, losing HP
    const keo = can => { const A = vao("duoctroi"); A.set("keo"); A.m.iv = 0; const h = A.m.hp; let xaN = 0; for (let i = 0; i < 480 && A.b.st === "keo"; i++) { if (can && A.b.fired && i % 20 === 0) A.press("J"); A.step(dt, che); xaN = Math.max(xaN, xa(A.m)); } return [A.b.st, A.dem.catday || 0, h - A.m.hp, xaN]; }; { const a = keo(true), b = keo(false); ok(a[0] === "loang" && a[1] === 3 && a[2] === 0, "dut thung " + a); ok(b[2] > 0 && b[3] > a[3], "bi loi di " + b); }
    // The Gate: with the gate closed the clock stops, biting opens it, turning to stone beside it blocks the slam
    { const A = vao("canhcong"); A.set("nghi", 60); A.b.dong = .97; A.b.the = -1e6; const h = A.b.hp; chay(A, .2); const a = h - A.b.hp; A.b.dong = 0; const h2 = A.b.hp; chay(A, .2); ok(h2 - A.b.hp > a * 4, "dong ho " + [a, h2 - A.b.hp]); A.b.dong = .6; A.hurtBoss(50, 0, 0, -17, 1); ok(A.b.dong < .6, "can thi mo"); A.b.dong = .999; const m = A.m.hp; chay(A, .3); ok(A.dem.dongcong === 1 && A.m.hp < m, "dong cong"); }
    { const A = vao("canhcong"); A.set("sap"); A.b.dong = .6; for (let i = 0; i < 200 && A.b.st === "sap"; i++) { A.m.x = 0; A.m.y = -14.8; if (A.b.k > .8 && A.m.st === "di") A.press("L"); A.step(dt, che); } ok(A.dem.chan === 1 && A.b.st === "loang", "chan cong " + [A.dem.chan, A.b.st]); }
  } };
