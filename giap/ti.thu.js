/* the Snake (Tỵ) chapter's own test, called by test_zodiac.js */
const den = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b; if (st.nho !== b.st) { st.nho = b.st; st.biet = R() < skill; } if (st.nhoLo === undefined) st.nhoLo = 0;
    if (A.h.some(h => h.t > .15 && (h.k === "tron" || h.k === "quat" && h.dmg || h.k === "duong") && Math.hypot(h.x - m.x, h.y - m.y) < h.r + 1)) { const q = A.h.find(h => h.k === "quat" && h.dmg && h.T - h.t < .2 && h.T - h.t > 0); if (q && st.ep !== q.id && Math.hypot(q.x - m.x, q.y - m.y) < q.r) { st.ep = q.id; if (R() < skill * .5) A.press("N"); } return null; }
    if (A.quai === "rantre" && A.lo > .72 && st.biet) { st.c = .15; return { x: 0, y: 0 }; }
    if (A.quai === "lopda" && !A.giai && st.biet) { if (A.lop < 3 && m.sen >= A.giaSen && m.st === "di" && !m.nap && (st.k2 = (st.k2 || 0) - dt) <= 0) { st.k2 = 1.2; A.press("K"); m.giu = 9; A.release("K"); return null; } if (A.tam && !/^(gam|vao)$/.test(b.st)) return den(m, 0, 0, .5); }
    return null;
  },
  thu({ ok, vao, chay, che }) {
    const dt = 1 / 60, yen = { tap: { don: "yen" } }, giuYen = (x, y) => a => { a.b.x = x; a.b.y = y; }, k2 = A => { A.m.sen = 100; A.m.st = "di"; A.m.nap = false; A.m.cdBan = 0; A.press("K"); A.m.giu = 9; A.release("K"); };
    // no jumping: jump flattens you to the ground, sweeps pass overhead, but circles still hit
    { const A = vao("rantre", yen); chay(A, .5, giuYen(0, 14)); A.press("N"); chay(A, .1, giuYen(0, 14)); ok(A.m.st === "ep" && A.m.z === 0, "ep " + A.m.st); const h = A.m.hp; A.m.iv = 0; A.hurtCat(20, 0, 5, "quet"); ok(A.m.hp === h && A.dem.ep === 1, "quet qua dau"); A.hurtCat(20, 0, 5, "dam"); ok(A.m.hp < h, "dam van trung"); }
    // losing a quarter of HP sheds a skin, leaving a decoy; after the chapter it's always the real snake
    { const A = vao("chantinh", yen); chay(A, .3, giuYen(0, 14)); ok(A.lop === 0, "lop dau"); for (let i = 1; i <= 3; i++) { A.m.hp = A.m.max * (1 - i * .25 - .02); chay(A, .1, giuYen(0, 14)); ok(A.lop === i && A.moi, "lot lop " + [i, A.lop]); } ok(A.nk.filter(e => e[1] && e[1].k === "lotlop").length === 3, "ba lan lot"); const B = vao("chantinh", { ...yen, giai: true }); chay(B, .2, giuYen(0, 14)); ok(B.lop === 3, "giai"); }
    // leave a skin behind: melee attacks snap at it
    { const A = vao("rantre"); A.b.x = 0; A.b.y = 5; A.m.x = 0; A.m.y = 0; k2(A); chay(A, .1, a => { a.m.iv = 1; }); ok(A.moi && A.m.y < 0, "bo da " + [!!A.moi, A.m.y]); A.set("ngoam"); chay(A, 1, a => { a.m.iv = 1; }); ok(A.b.st === "loang" && A.dem.moi === 1 && !A.moi, "dop nham " + A.b.st); }
    // exposed tail: keep pecking and the market is in uproar, stand still and it dies down; ends after the chapter
    { const lo = o => { const A = vao("rantre", { ...yen, ...o }); for (let i = 0; i < 40; i++) { A.press("J"); chay(A, .2, a => { a.b.x = 0; a.b.y = 4; a.m.iv = 1; }); } return A; }, A = lo({}), B = lo({ giai: true }); ok(A.dem.lo >= 1 && !B.dem.lo, "lo duoi " + [A.dem.lo, B.dem.lo]); A.lo = .6; A.nhao = 0; chay(A, 2, a => { a.b.x = 0; a.b.y = 14; a.m.iv = 1; }); ok(A.lo < .05, "dung yen tut " + A.lo); }
    // Chằn Tinh knows the moves: normally they graze, losing track of you hurts; try shedding and it gets stuck
    { const A = vao("chantinh"); A.set("nghi", 90); const h = A.b.hp; A.hurtBoss(100, 0, 0, 0, 2, { k: "cao" }); const a = h - A.b.hp; A.lac = 4; const g = A.b.hp; A.hurtBoss(100, 0, 0, 0, 2, { k: "cao" }); ok(g - A.b.hp > a * 1.5, "mat dau " + [a, g - A.b.hp]); A.set("lotthu"); chay(A, 1.6, q => { q.m.iv = 1; }); ok(A.b.st === "loang" && A.dem.ket === 1, "ket dau"); }
    // The Old Skins: hitting it while wearing a skin hurts yourself; drop all three layers and go to the middle of the market
    { const A = vao("lopda"); A.set("nghi", 90); const giu = (a, x = 0, y = -9) => { a.b.t = 0; a.b.x = 0; a.b.y = 9; a.m.iv = 1; a.m.x = x; a.m.y = y; }, h = A.m.hp; A.hurtBoss(40, 0, 0, 0, 2, { k: "cao" }); ok(A.m.hp < h, "danh minh"); for (let i = 0; i < 3; i++) { k2(A); chay(A, 1.2, a => giu(a)); } ok(A.lop === 3 && A.tam && A.dem.bolop === 3, "bo du " + [A.lop, A.tam]); const g = A.b.hp; chay(A, 1.1, a => giu(a, 0, 0)); ok(A.dem.matthat === 1 && A.b.st === "loang" && g - A.b.hp > 250, "mat that " + [A.dem.matthat, A.b.st]); chay(A, 6.5, a => { a.m.iv = 1; a.m.x = 0; a.m.y = -9; }); ok(A.lop === 1, "da bo lai " + A.lop); }
  },
};
