/* own test for the Ngọ (Horse) chapter, called by test_zodiac.js */
const hyp = Math.hypot;
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b; if (st.boS !== b.st) { st.boS = b.st; st.biet = R() < skill; st.boT = 0; }
    if (A.quai === "nguasat" && b.st === "dua" && b.fired && st.biet) { const r = hyp(b.x, b.y) || 1, s = b.vong, x = b.x * .74 - b.y / r * s * 3, y = b.y * .74 + b.x / r * s * 3, d = hyp(x - m.x, y - m.y) || 1; return { x: (x - m.x) / d, y: (y - m.y) / d }; }
    if (A.quai === "khiengkieu" && b.st === "chan" && b.rao && st.biet) { const Q = b.rao, x = Math.sin(Q.a), y = -Math.cos(Q.a), s = (m.x - Q.x) * x + (m.y - Q.y) * y, gx = Q.x - y * Q.khe + x * Math.max(0, s - 1), gy = Q.y + x * Q.khe + y * Math.max(0, s - 1), d = hyp(gx - m.x, gy - m.y) || 1; return d < .6 ? { x: -x * .7, y: -y * .7 } : { x: (gx - m.x) / d, y: (gy - m.y) / d }; }
    if (A.quai === "coxe" && b.st === "duoi" && b.fired && st.biet) { const a = Math.atan2(b.x - m.x, m.y - b.y); let w = a - m.a; w = Math.atan2(Math.sin(w), Math.cos(w)); const d = hyp(b.x - m.x, b.y - m.y) || 1; if (Math.abs(w) > .5) return { x: (b.x - m.x) / d, y: (b.y - m.y) / d }; return { x: 0, y: 0 }; } return null; },
  thu({ ok, vao, chay, che }) {
    // curse: letting go still runs; after the chapter it stands still
    const di = o => { const A = vao("nguasat", { tap: { don: "yen" }, ...o }); A.m.x = 0; A.m.y = 0; A.b.x = 15; A.b.y = 0; A.m.lai = A.m.a = 0; let q = 0, x = A.m.x, y = A.m.y; chay(A, 3, a => { q += hyp(a.m.x - x, a.m.y - y); x = a.m.x; y = a.m.y; }); return q; }; const a = di({}), b = di({ giai: true }); ok(a > 14 && b < 1.5, "buong tay phai chay hoai " + [a, b]);
    // running alongside cools the iron horse; while still hot hits are weaker
    { const A = vao("nguasat"); A.set("dua"); A.m.iv = 99; let n = 0; for (let i = 0; i < 500 && A.b.st === "dua"; i++) { A.m.iv = 9; const s = A.b.vong, r = hyp(A.b.x, A.b.y); A.m.x = A.b.x * .75; A.m.y = A.b.y * .75; const X = -A.b.y / r * s, Y = A.b.x / r * s; A.m.st = "di"; A.m.lai = A.m.a = Math.atan2(X, -Y); A.m.vx = X * 11; A.m.vy = Y * 11; A.step(1 / 60, { x: X, y: Y }); n++; } ok(A.b.st === "loang" && A.dem.nguoi === 1 && A.b.nong === 0, "chay ke ben phai nguoi " + [A.b.st, n, A.b.nong]);
      const B = vao("nguasat", { tap: { don: "yen" } }), do_ = nong => { B.b.nong = nong; B.b.the = -1e6; const h = B.b.hp = B.b.max; for (let i = 0; i < 20; i++) B.hurtBoss(20, 0, 0, 0, 1); return h - B.b.hp; }; ok(do_(1) < do_(0) * .8, "con nong thi danh nhe hon"); }
    // fence: slip through the right gap and they all tumble, crash into the fence and it hurts
    const rao = lech => { const A = vao("khiengkieu"); A.m.x = 0; A.m.y = -9; A.b.x = 0; A.b.y = 6; A.set("chan"); const h = A.m.hp; for (let i = 0; i < 400 && A.b.st === "chan"; i++) { const Q = A.b.rao; if (Q) { const x = Math.sin(Q.a), y = -Math.cos(Q.a), s = (A.m.x - Q.x) * x + (A.m.y - Q.y) * y, l = Q.khe + lech; A.m.x = Q.x + x * s - y * l; A.m.y = Q.y + y * s + x * l; } A.step(1 / 60, che); } return [A.dem.lot || 0, h - A.m.hp, A.b.st]; }; ok(rao(0)[0] === 1 && rao(0)[2] === "loang", "lot khe " + rao(0)); ok(rao(3.4)[0] === 0 && rao(3.4)[1] > 0, "dam vao rao " + rao(3.4));
    // chariot: it chases while you run, turn back and stand still and it stops
    { const A = vao("coxe"); A.m.x = 0; A.m.y = -8; A.b.x = 0; A.b.y = 8; A.set("duoi"); A.m.lai = A.m.a = Math.PI; for (let i = 0; i < 420 && A.b.st === "duoi"; i++) A.step(1 / 60, che); ok(A.dem.dungxe === 1 && A.b.st === "loang" && A.dem.bidanh === 0, "buong can thi xe dung " + [A.b.st, A.dem.dungxe, A.dem.bidanh]); }
    // gallop through several times
    { const A = vao("coxe", { tap: { don: "yen" } }); A.m.sen = 100; A.m.x = 0; A.m.y = -7; A.b.x = 0; A.b.y = 2; A.b.the = -1e6; A.m.nap = true; A.press("K"); chay(A, .7); A.release("K"); chay(A, 1.5, a => { a.b.x = 0; a.b.y = 2; }); ok(A.m.phN >= 1 && A.ev.v_phong === 1, "phong nuoc dai " + A.m.phN); }
  } };
