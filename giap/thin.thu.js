/* own test for the Thìn (Dragon) chapter, called by test_zodiac.js */
const den = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b; if (st.nho !== b.st) { st.nho = b.st; st.biet = R() < skill; }
    if (A.h.some(h => h.t > .15 && (h.k === "tron" || h.k === "quat" && h.dmg) && Math.hypot(h.x - m.x, h.y - m.y) < h.r + 1)) return null;
    if (A.quai === "thuongluong" && A.da && st.biet && !/^(loang|choang|met)$/.test(b.st)) { const o = A.da.filter(o => o.cho <= 0).sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0], d = o ? Math.hypot(o.x - m.x, o.y - m.y) : 99; if (o && (d < 7 || b.st === "cung")) { if (d < 2.6 && (st.c -= dt * 2) <= 0) { A.press("J"); st.c = .3; } return den(m, o.x, o.y, 1); } }
    if (A.quai === "cutdau" && A.khuc && A.khuc.length && st.biet) { const o = A.khuc.sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0]; if (Math.hypot(o.x - m.x, o.y - m.y) < 9) return den(m, o.x, o.y, .2); }
    if (A.quai === "manmay" && st.biet && b.khoa <= 0 && !/^(loang|choang|gam|trum)$/.test(b.st)) { const d = Math.hypot(b.x - m.x, b.y - m.y), [x, y] = [b.x + Math.sin(b.a) * 5, b.y - Math.cos(b.a) * 5]; if (d < 7.4 && (st.v = (st.v || 0) - dt) <= 0) { A.press("N"); st.v = m.z > 1.5 ? 1.2 : .34; } return den(m, x, y, 1.2); }
    return null;
  },
  thu({ ok, vao, chay, che }) {
    const dt = 1 / 60, yen = { tap: { don: "yen" } }, giuYen = (x, y) => a => { a.b.x = x; a.b.y = y; };
    // hovering: standing still never touches water, after shooting up it glides down slowly
    { const A = vao("cutdau", yen); chay(A, 1, giuYen(0, 14)); ok(A.m.z > .2 && A.m.z < .4, "bay " + A.m.z); A.press("N"); let t = 0; chay(A, .2, giuYen(0, 14)); while (A.m.z > .35 && t < 5) { A.step(dt, che); A.b.x = 0; A.b.y = 14; t += dt; } ok(t > .9 && t < 2.4, "luon xuong " + t.toFixed(2)); }
    // curse: at stage 1 there's no tail yet, weak whip; near rocks it flings them; after the chapter the body is complete
    { const quat = o => { const A = vao("thuongluong", { ...yen, ...o }); A.da = []; const f = a => { a.b.x = 0; a.b.y = 4; }; A.m.x = 0; A.m.y = 1; chay(A, .1, f); const h = A.b.hp; A.press("J"); chay(A, .4, f); return [h - A.b.hp, A.than]; }, x = quat({}), y = quat({ giai: true }); ok(x[1] === 8 && y[1] === 8 && x[0] > 0 && y[0] > 0, "than " + x + " | " + y); }
    const daNem = A => { const o = A.da.find(o => o.cho <= 0); A.m.st = "di"; A.m.x = o.x; A.m.y = o.y - 1; A.m.z = .28; A.m.iv = 2; A.press("J"); chay(A, 1.3, a => { a.m.iv = 1; if (a.b.st === "nghi") a.b.t = 0; }); };
    { const A = vao("thuongluong"); A.set("nghi", 90); for (let i = 0; i < 3; i++) { A.b.t = 0; daNem(A); } ok(A.dem.da === 3 && A.dem.sung === 1 && A.nk.some(e => e[1] && e[1].k === "roisung"), "rot sung " + [A.dem.da, A.b.sung]); }
    // eating offerings heals, hitting a rock chokes
    { const A = vao("thuongluong"); A.b.hp = A.b.max * .8; A.set("cung"); const h = A.b.hp; chay(A, 3, a => { a.m.iv = 1; }); ok(A.b.hp > h && A.b.st === "cung", "an cung"); daNem(A); ok(A.dem.sac === 1 && A.b.st === "loang", "sac " + A.b.st); }
    // the Headless God: wind blows off segments one by one, they can be picked back up, left too long they vanish
    { const A = vao("cutdau"); A.set("thoi"); chay(A, 2.4, a => { a.m.iv = 0; a.m.x = a.b.x; a.m.y = a.b.y - 5; a.b.a = 0; }); const n = A.khuc.length, k = A.than; ok(n >= 2 && k <= 6, "vang " + [n, k]); A.set("nghi", 90); for (let i = 0; i < 6 && A.khuc.length; i++) { A.b.t = 0; const o = A.khuc[0]; for (let j = 0; j < 90 && A.khuc.includes(o); j++) { A.b.t = 0; A.b.x = -15; A.m.iv = 1; A.m.x = o.x; A.m.y = o.y; A.step(dt, che); } } ok(A.than === 8 && A.duT > 0 && A.nk.some(e => e[1] && e[1].k === "duthan"), "nhat " + A.than); }
    { const A = vao("cutdau", { giai: true }); A.khuc.push({ id: 1, x: 10, y: 10, z: 1, vx: 0, vy: 0, vz: 0, t: 0, L: 8, a: 0 }); A.than = 7; chay(A, 3, a => { a.m.iv = 1; }); ok(A.than === 8, "tu bay ve " + A.than); }
    // Cloud Curtain: hitting it thickens it; shooting up in front of its face opens a layer; from the ground it doesn't
    { const A = vao("manmay"); const h = A.b.lopM; A.hurtBoss(100, 0, A.b.x, A.b.y, 3, { k: "cao" }); ok(A.b.lopM > h, "day them"); A.set("nghi", 90); const dung = z => chay(A, 1.2, a => { a.b.t = 0; a.b.a = 0; a.m.iv = 1; a.m.x = a.b.x; a.m.y = a.b.y - 5; if (z) { a.m.z = z; a.m.vz = 0; } }); dung(0); ok(!A.dem.lop, "duoi thap ma mo"); const hp = A.b.hp; dung(3); ok(A.dem.lop === 1 && A.b.st === "loang" && A.b.lopM === 0 && hp - A.b.hp > 200, "mo lop " + [A.dem.lop, A.b.st]); }
    // pulling clouds: the attack whiffs if not yet out, falling rain does damage
    { const A = vao("cutdau"); A.set("bo"); A.m.sen = 100; const h = A.b.hp; A.m.st = "di"; A.m.nap = false; A.press("K"); A.m.giu = 9; A.release("K"); chay(A, .5, a => { a.m.iv = 1; }); ok(A.b.st === "nghi" && A.dem.matdau === 1, "mat dau " + A.b.st); chay(A, 3, a => { a.m.iv = 1; }); ok(h - A.b.hp > 60, "mua " + (h - A.b.hp)); }
  },
};
