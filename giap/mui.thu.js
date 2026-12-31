/* private test for the Mùi chapter, called by test_zodiac.js */
const hyp = Math.hypot;
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b; if (st.boS !== b.st) { st.boS = b.st; st.biet = R() < skill; }
    if (A.quai === "khungcui" && b.st === "chi" && b.fired && st.biet) { const x = m.x - b.x, y = m.y - b.y, r = hyp(x, y) || 1, s = b.chi && b.chi.g < 0 ? -1 : 1, k = (r - 4.2) * .4; return { x: (-y / r * s - x / r * k), y: (x / r * s - y / r * k) }; }
    if (A.quai === "dedoi" && b.st === "nhin" && st.biet) { const x = m.x - b.x, y = m.y - b.y, r = hyp(x, y) || 1, q = hyp(m.x, m.y); if (!b.fired) return { x: 0, y: 0 }; const e = q > 17 ? .9 : 0; return { x: x / r - m.y / (q || 1) * e, y: y / r + m.x / (q || 1) * e }; } return null; },
  thu({ ok, vao, chay, che }) {
    // the other one always stands opposite: when this one advances, the other retreats; after the chapter they walk together
    { const A = vao("khungcui", { tap: { don: "yen" } }); A.m.x = 0; A.m.y = -10; chay(A, 1); const y0 = A.m.dg.y; chay(A, .8, () => ({ x: 0, y: 1 })); ok(y0 > 8 && A.m.dg.y < y0 - 4 && A.m.y > -6, "con kia phai lam nguoc " + [y0, A.m.dg.y, A.m.y]); const B = vao("khungcui", { tap: { don: "yen" }, giai: true }); chay(B, 1, () => ({ x: 1, y: 0 })); ok(hyp(B.m.dg.x - B.m.x, B.m.dg.y - B.m.y) < 2.5, "giai roi thi di chung"); ok(!vao("dedoi").m.dg, "tran cuoi khong co con kia"); }
    // call the other one to headbutt; caught in between hurts more
    const goi = kem => { const A = vao("khungcui", { tap: { don: "yen" } }); A.b.the = -1e6; A.set("nghi", 60); A.m.x = 0; A.m.y = -4; A.b.x = A.b.y = 0; chay(A, .4, a => { a.b.x = a.b.y = 0; a.m.y = -4; }); const h = A.b.hp; A.press("K"); A.release("K"); let n = 0; chay(A, 1.3, a => { a.b.x = a.b.y = 0; if (kem && n++ % 22 === 4) a.press("J"); }); return [h - A.b.hp, A.dem.kep || 0]; }; ok(goi(0)[0] > 10 && goi(0)[1] === 0, "goi con kia " + goi(0)); ok(goi(1)[1] > 0, "kep giua " + goi(1));
    // running around the loom tangles the thread; standing still gets you bound
    const chi = v => { const A = vao("khungcui"); A.m.x = 0; A.m.y = -5; A.b.x = A.b.y = 0; A.set("chi"); const h = A.m.hp; let a = -Math.PI / 2; for (let i = 0; i < 520 && A.b.st === "chi"; i++) { A.m.iv = v ? 1 : A.m.iv; a += v / 60; if (v) { A.m.x = A.b.x + 5 * Math.cos(a); A.m.y = A.b.y + 5 * Math.sin(a); } A.step(1 / 60, che); } return [A.dem.roi || 0, A.b.st, h - A.m.hp]; }; ok(chi(1.9)[0] === 1 && chi(1.9)[1] === "loang", "roi chi " + chi(1.9)); ok(chi(0)[0] === 0 && chi(0)[2] > 0, "khong chay vong " + chi(0));
    // envoy: block the bridgehead and he stops
    const cau = y => { const A = vao("sugia"); A.set("qua"); const h = A.m.hp; for (let i = 0; i < 400 && A.b.st === "qua"; i++) { A.m.x = 0; A.m.y = y; A.step(1 / 60, che); } return [A.dem.chan || 0, A.b.st, h - A.m.hp]; }; ok(cau(-14.5)[1] === "loang" && cau(14)[0] === 1, "chan cau " + cau(-14.5)); ok(cau(0)[0] === 0 && cau(0)[2] > 0, "khong chan " + cau(0));
    // twin goats: step back three paces and it falls, headbutt it and it butts back
    { const A = vao("dedoi"); A.m.x = 0; A.m.y = 4; A.b.x = 0; A.b.y = 8; A.set("nhin"); for (let i = 0; i < 300 && A.b.st === "nhin"; i++) A.step(1 / 60, { x: 0, y: -1 }); ok(A.b.st === "loang" && A.dem.nhuong === 1, "lui ba buoc " + [A.b.st, A.b.buoc]); const B = vao("dedoi"); B.set("nhin"); chay(B, 1, a => { a.m.iv = 1; }); B.hurtBoss(20, 1, B.b.x, B.b.y, 1, { loai: "cao" }); ok(B.b.st === "lao" && B.dem.cung === 1, "huc vao thi no huc lai " + B.b.st); }
    // the ultimate swaps roles
    { const A = vao("sugia", { tap: { don: "yen" } }), x = A.m.den; A.m.no = 100; A.press("U"); ok(A.capToi ? A.m.den !== x : true, "doi vai"); }
  } };
