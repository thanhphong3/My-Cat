/* own test for the Sửu (Ox) chapter, called by test_zodiac.js */
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b;
    if (A.quai === "dieu" && b.st === "gio" && b.fired) { if (st.gioK !== Math.floor(b.t / .5)) { st.gioK = Math.floor(b.t / .5); if (R() < skill) A.press("L"); } return { x: 0, y: 0 }; }
    if (A.quai === "traubun" && b.st === "vong" && b.fired && m.sen >= A.giaSen && R() < skill) { if (!m.nap) A.press("K"); else if (m.giu > A.tuGiu + .05) A.release("K"); } return null; },
  thu({ ok, vao, chay, che }) {
    // curse: pressing straight veers off, letting go circles by itself; after the chapter it goes dead straight
    const di = o => { const A = vao("dieu", { tap: { don: "yen" }, ...o }); A.m.x = 0; A.m.y = -15; A.m.a = Math.PI; A.b.x = 15; A.b.y = 0; chay(A, 1.6, () => ({ x: 0, y: 1 })); return A; }; let A = di({}), B = di({ giai: true }); ok(Math.abs(A.m.x) > 2 && Math.abs(B.m.x) < .3, "di lech " + [A.m.x, B.m.x]); const x0 = B.m.x; chay(B, 2); ok(Math.hypot(B.m.x - x0) < 1, "giai roi ma van tu di"); let qua = 0; const a0 = A.m.a; chay(A, 6, a => { qua = Math.max(qua, Math.abs(a.m.spd)); }); ok(qua > 1.5, "buong tay phai tu di vong " + qua);
    // bracing: not knocked away, little health lost; with good timing none
    const dau = t => { const A = vao("dieu", { tap: { don: "yen" } }); A.m.iv = 0; A.press("L"); chay(A, t); const h = A.m.hp; A.hurtCat(20, 0, 0, "tia"); return [h - A.m.hp, A.ev.nechuan || 0, A.m.st]; }; const c = dau(.1), d = dau(.5); ok(c[0] === 0 && c[1] === 1, "ghi dung luc " + c); ok(d[0] > 0 && d[0] < 8 && d[2] === "ghi", "ghi muon van do duoc " + d);
    // the longer the run-up the more the headbutt hurts
    const huc = y => { const A = vao("dieu", { tap: { don: "yen" }, giai: true }); A.set("nghi", 60); A.m.sen = 100; A.b.x = 0; A.b.y = 8; A.b.the = -1e6; A.m.x = 0; A.m.y = 8 - y; A.m.nap = true; A.press("K"); chay(A, .7, a => { a.m.x = 0; a.m.y = 8 - y; a.b.x = 0; a.b.y = 8; }); const h = A.b.hp; A.release("K"); chay(A, .8, a => { a.b.x = 0; a.b.y = 8; }); return h - A.b.hp; }; const g = huc(4), x = huc(13); ok(x > g * 1.3 && g > 20, "lay da " + [g, x]);
    // kite wind: bracing gets you yanked over, not bracing blows you to the edge
    const gio = ghi => { const A = vao("dieu"); A.m.x = 0; A.m.y = -4; A.b.x = 0; A.b.y = 6; A.set("gio"); let mat = 0; const h = A.m.hp; for (let i = 0; i < 260 && A.b.st === "gio"; i++) { if (ghi && A.b.fired && A.m.cdNe <= 0 && A.m.st === "di") A.press("L"); A.step(1 / 60, che); } return [A.b.st, A.dem.giat || 0, h - A.m.hp]; }; ok(gio(true)[0] === "loang" && gio(true)[1] === 1, "giat nga " + gio(true)); ok(gio(false)[2] > 0, "khong ghi thi bi thoi " + gio(false));
    // the Fox Spirit fakes voices: hitting the real one knocks you down, hitting the fake tail costs no health
    { const A = vao("hotinh"); A.set("goi"); chay(A, 1, a => { a.m.iv = 1; }); ok(A.ao.length === 3, "so duoi gia " + A.ao.length); const a = A.ao[0], h = A.b.hp; A.hurtBoss(50, 1, a.x, a.y, 1); ok(a.het && A.b.hp === h, "trung duoi gia"); A.hurtBoss(50, 1, A.b.x, A.b.y, 1); ok(A.b.st === "loang" && A.b.hp < h, "trung cao that " + A.b.st); }
    // the Mud Buffalo runs in circles: getting rammed while running knocks you down
    { const A = vao("traubun"); A.set("vong"); chay(A, 1.6, a => { a.m.iv = 1; a.m.x = a.m.y = 0; }); A.b.bihuc = A.t; A.step(1 / 60, che); ok(A.b.st === "loang", "cat ngang " + A.b.st); }
  } };
