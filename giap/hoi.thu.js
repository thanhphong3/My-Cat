/* Pig chapter's own tests, called by test_zodiac.js */
module.exports = {
  bot(A, st, dt, skill, R) { const m = A.m, b = A.b; st.k = (st.k || 0) - dt;
    if (m.mT > .75 && st.k < 0) { st.k = .4; if (R() < skill) A.press("L"); }
    if (b.st === "tho" && b.k > .3 && !st.g) { st.g = 1; if (R() < skill) { A.press("K"); A.release("K"); } } if (b.st !== "tho") st.g = 0; else if (st.g && A.gach.length) return { x: 0, y: 0 }; return null; },
  thu({ ok, vao, chay, che, dt }) {
    // eyelids: pressing on time wakes you, not pressing makes you stumble; gone after the chapter ends
    const mi = (bam, o = {}) => { const A = vao("lonung", { ...o }); A.set("nghi", 60); A.b.x = 14; A.m.diu = .1; chay(A, 2.2, a => { a.b.t = 0; a.b.x = 14; a.b.y = 0; a.m.iv = 1; if (bam && a.m.mT > 1) a.press("J"); }); return [A.dem.tinh || 0, A.dem.vap || 0]; }; ok(mi(true) + "" === "1,0", "tinh " + mi(true)); ok(mi(false) + "" === "0,1", "vap " + mi(false)); ok(mi(false, { giai: true }) + "" === "0,0", "giai " + mi(false, { giai: true }));
    // figurine stands in for one hit
    { const A = vao("lonung"); A.m.sen = 100; A.m.iv = 0; A.press("K"); chay(A, .7); A.release("K"); chay(A, .1); ok(A.hinhN.length === 1, "nan " + A.hinhN.length); A.m.iv = 0; const h = A.m.hp, n = A.hinhN[0]; A.hurtCat(20, 0, 0, "tia"); ok(A.m.hp === h && A.hinhN.length === 0 && A.m.x === n.x, "dung the"); A.m.iv = 0; A.hurtCat(20, 0, 0, "tia"); ok(A.m.hp < h, "het hinh nhan thi dau"); }
    // The Kiln: standing still burns, with bricks blocking the kiln chokes
    const tho = nem => { const A = vao("lonung"); A.m.x = 0; A.m.y = -4; A.b.x = 0; A.b.y = 4; A.set("tho"); const h = A.m.hp; let x = 0; for (let i = 0; i < 500 && A.b.st === "tho"; i++) { A.m.diu = 9; A.m.iv = 0; if (nem && !x && A.b.k > .5) { x = 1; A.press("K"); A.release("K"); } A.step(dt, che); } return [A.b.st, h - A.m.hp]; }; { const a = tho(true), b = tho(false); ok(a[0] === "loang" && a[1] === 0, "nup " + a); ok(b[1] > 0, "chay " + b); }
    // Three Hearth Uncles: keep hitting one and the other two fill their ledgers; hit all three and their brushes drop
    { const A = vao("daurau"), b = A.b; A.set("nghi", 60); b.quay = 0; const danh = i => { const a = b.quay + i * 2 * Math.PI / 3; A.m.x = b.x + Math.cos(a) * 3; A.m.y = b.y + Math.sin(a) * 3; A.hurtBoss(5, 0, b.x, b.y, 1); }; for (let i = 0; i < 8; i++) { danh(0); b.ghiT = 0; } ok(b.doc && b.so[0] === 0, "ghi so " + b.so); b.doc = false; danh(1); danh(2); ok(b.st === "loang" && A.dem.hetbut === 1, "roi but " + b.st); }
    // The Trial: all eleven forms step up no matter how big the hit
    { const A = vao("phienxu"); let n = 0; chay(A, 60, a => { a.m.iv = 1; a.m.diu = 9; if (a.mode === "danh" && a.b.st !== "vao" && n++ % 10 === 0) a.hurtBoss(900, 0, a.b.x, a.b.y, 1, { tuyet: true }); }); let du = 0; for (let i = 0; i <= 10; i++) if (A.ev["h_len" + i]) du++; ok(du === 11, "du hinh " + du + " " + A.b.hinh); }
  } };
