/* the Tiger (Dần) chapter's own test, called by test_zodiac.js */
const den = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b, L = A.lang || []; if (st.nho !== b.st) { st.nho = b.st; st.biet = R() < skill; }
    if (A.quai === "thienloi" && b.st === "hoi" && st.biet) { const x = b.x + (A.nha[0] - b.x) * .45, y = b.y + (A.nha[1] - b.y) * .45; return den(m, x, y, .8); }
    if (A.quai === "matranh" && b.st === "dan" && st.biet) { const o = L.filter(o => o.st === "theo").sort((p, q) => Math.hypot(q.x, q.y) - Math.hypot(p.x, p.y))[0]; if (o) return den(m, o.x, o.y, .3); }
    if (A.quai === "matranh" && b.st === "muon" && b.fired) { const o = st.biet ? L.find(o => o.ma) : L[0]; if (o) { if ((st.c -= dt) <= 0 && Math.hypot(o.x - m.x, o.y - m.y) < 2.4) { A.press("J"); st.c = .2; } return den(m, o.x, o.y, .3); } }
    if (A.quai === "baycop" && skill > .6 && b.st === "nghi" && !A.h.length) { const o = L.filter(o => o.st === "keo").sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0]; if (o && Math.hypot(o.x - m.x, o.y - m.y) < 6) return den(m, o.x, o.y, 2); }
    return null;
  },
  thu({ ok, vao, chay, che }) {
    const dt = 1 / 60;
    // curse: run up and the fireflies scatter, stand still and they come close; after the chapter they come on their own
    const dom = (o, f) => { const A = vao("baycop", { tap: { don: "yen" }, ...o }); A.b.x = 15; A.b.y = 0; A.lang = []; chay(A, 9, a => { a.b.x = 15; a.b.y = 0; return f(a); }); return A.dem.dom || 0; }, duoi = a => { const o = a.dom[0], d = Math.hypot(o.x - a.m.x, o.y - a.m.y) || 1; return { x: (o.x - a.m.x) / d, y: (o.y - a.m.y) / d }; };
    const x = dom({}, duoi), y = dom({}, () => che), z = dom({ giai: true }, duoi); ok(x === 0 && y > 0 && z > 0, "dom dom " + [x, y, z]);
    // the roar pushes back and reflects projectiles; pounces hit harder the farther they start
    { const A = vao("baycop", { tap: { don: "yen" } }); A.m.x = 0; A.m.y = 0; A.b.x = 0; A.b.y = 4; A.p = [{ id: 1, k: "dan", kieu: "luoi", x: 1, y: 2, z: 1, vx: 0, vy: -1, vz: 0, t: 0, L: 3, r: .5, dmg: 9, tra: true, v: 1 }]; const h = A.b.hp; A.press("K"); A.release("K"); chay(A, .4); ok(A.b.hp < h && A.nk.some(e => e[0] === "phan"), "gam " + (h - A.b.hp)); }
    const vo = d => { const A = vao("thienloi", { tap: { don: "yen" } }); A.m.sen = 100; const giu = a => { a.b.x = 0; a.b.y = 9; a.b.hung = 0; a.b.the = -1e6; }; A.m.x = 0; A.m.y = 9 - d; A.press("K"); chay(A, .7, a => { giu(a); a.m.x = 0; a.m.y = 9 - d; }); const h = A.b.hp; A.release("K"); chay(A, 1, giu); return h - A.b.hp; }; const g = vo(4), xa = vo(16); ok(xa > g * 1.2 && g > 30, "vo " + [g, xa]);
    // Tiger Trap: stand still beside a rope puller and they let go, all three let go and the trap collapses; claw right next to them and they panic
    { const A = vao("baycop"); A.set("nghi", 60); for (let i = 0; i < 3; i++) { const o = A.lang[i]; for (let j = 0; j < 200 && o.st === "keo"; j++) { A.b.t = 0; if (A.b.st !== "nghi") A.set("nghi", 60); A.h = []; A.m.x = o.x; A.m.y = o.y - .5; A.m.iv = 1; A.step(dt, che); } ok(o.st === "ngoi", "tha day " + o.st); } ok(A.b.st === "loang" && A.dem.tha === 3, "bay sap " + A.b.st); }
    { const A = vao("baycop"); A.set("nghi", 60); const o = A.lang[0], f = a => { a.b.t = 0; }; A.m.x = o.x; A.m.y = o.y - 1; A.m.iv = 9; A.press("J"); chay(A, .1, f); ok(o.st === "chay" && A.dem.hoang === 1, "hoang " + o.st); }
    // Ma Trành leading people: block all three and it falls; otherwise they drop
    { const A = vao("matranh"); A.set("dan"); let n = 0; while (A.b.st === "dan" && n++ < 900) { const o = A.lang.find(o => o.st === "theo"); if (o && A.b.fired) { A.m.x = o.x; A.m.y = o.y; } A.m.iv = 1; A.step(dt, che); } ok(A.b.st === "loang" && A.dem.cuu === 3, "chan nguoi " + [A.b.st, A.dem.cuu]); }
    { const A = vao("matranh"); A.set("dan"); const h = A.m.hp; let roi = 0; for (let i = 0; i < 900 && A.b.st === "dan"; i++) { A.m.x = -Math.sin(A.b.g) * 18; A.m.y = Math.cos(A.b.g) * 18; A.m.iv = 0; A.step(dt, che); roi = A.nk.filter(e => e[1] && e[1].k === "roivuc").length; } ok(roi > 0 && A.m.hp < h, "roi vuc " + [roi, h - A.m.hp]); }
    // borrowed faces: exactly one has no shadow; slap it and it's exposed, slapping a real person costs no HP
    { const A = vao("matranh"); A.set("muon"); chay(A, 1.5, a => { a.m.iv = 1; }); ok(A.lang.filter(o => o.ma).length === 1 && A.lang.length === 5, "muon mat " + A.lang.length); const o = A.lang.find(o => !o.ma), h = A.b.hp; A.hurtBoss(40, 1, o.x, o.y, 1); ok(A.b.hp === h && o.st === "chay", "tat nguoi that"); A.hurtBoss(40, 1, A.b.x, A.b.y, 1); ok(A.b.st === "loang" && A.b.hp < h, "tat trung ma " + A.b.st); }
    // Thiên Lôi: stand still in between and the hammer stops; leave him and he gets fired up; hitting a lot fires him up too
    const hoi = o => { const A = vao("thienloi"); A.b.hung = .5; A.set("hoi"); for (let i = 0; i < 900 && A.b.st === "hoi"; i++) { A.m.iv = 0; if (o) { A.m.x = 0; A.m.y = -4; } else { A.m.x = 15; A.m.y = 0; } A.m.vx = A.m.vy = A.m.spd = 0; A.step(dt, che); } return [A.b.st, A.dem.che || 0, A.b.hung]; }; const c = hoi(true), k = hoi(false); ok(c[0] === "loang" && c[1] === 3 && c[2] === 0, "che lang " + c); ok(k[1] === 0 && k[2] > .8, "khong che " + k);
  },
};
