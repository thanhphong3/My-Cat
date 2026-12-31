/* the Tiger (Dần) chapter's own test, called by test_zodiac.js */
const lamp = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b, L = A.lang || []; if (st.small_ !== b.st) { st.small_ = b.st; st.knows = R() < skill; }
    if (A.foe === "thunderGod" && b.st === "hoi" && st.knows) { const x = b.x + (A.house[0] - b.x) * .45, y = b.y + (A.house[1] - b.y) * .45; return lamp(m, x, y, .8); }
    if (A.foe === "tigerGhost" && b.st === "cast" && st.knows) { const o = L.filter(o => o.st === "byId").sort((p, q) => Math.hypot(q.x, q.y) - Math.hypot(p.x, p.y))[0]; if (o) return lamp(m, o.x, o.y, .3); }
    if (A.foe === "tigerGhost" && b.st === "borrowing" && b.fired) { const o = st.knows ? L.find(o => o.vertMap) : L[0]; if (o) { if ((st.c -= dt) <= 0 && Math.hypot(o.x - m.x, o.y - m.y) < 2.4) { A.press("J"); st.c = .2; } return lamp(m, o.x, o.y, .3); } }
    if (A.foe === "tigertrap" && skill > .6 && b.st === "resting" && !A.h.length) { const o = L.filter(o => o.st === "rope").sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0]; if (o && Math.hypot(o.x - m.x, o.y - m.y) < 6) return lamp(m, o.x, o.y, 2); }
    return null;
  },
  test_({ ok, enter, burn, guard2 }) {
    const dt = 1 / 60;
    // curse: run up and the fireflies scatter, stand still and they come close; after the chapter they come on their own
    const firefly = (o, f) => { const A = enter("tigertrap", { tap: { attack_: "still" }, ...o }); A.b.x = 15; A.b.y = 0; A.lang = []; burn(A, 9, a => { a.b.x = 15; a.b.y = 0; return f(a); }); return A.tally.firefly || 0; }, tail2 = a => { const o = a.firefly[0], d = Math.hypot(o.x - a.m.x, o.y - a.m.y) || 1; return { x: (o.x - a.m.x) / d, y: (o.y - a.m.y) / d }; };
    const x = firefly({}, tail2), y = firefly({}, () => guard2), z = firefly({ solve: true }, tail2); ok(x === 0 && y > 0 && z > 0, "firefly firefly " + [x, y, z]);
    // the roar pushes back and reflects projectiles; pounces hit harder the farther they start
    { const A = enter("tigertrap", { tap: { attack_: "still" } }); A.m.x = 0; A.m.y = 0; A.b.x = 0; A.b.y = 4; A.p = [{ id: 1, k: "cast", style_: "mesh", x: 1, y: 2, z: 1, vx: 0, vy: -1, vz: 0, t: 0, L: 3, r: .5, dmg: 9, returnShot: true, v: 1 }]; const h = A.b.hp; A.press("K"); A.release("K"); burn(A, .4); ok(A.b.hp < h && A.eventLog.some(e => e[0] === "reflect_"), "gam " + (h - A.b.hp)); }
    const shatter = d => { const A = enter("thunderGod", { tap: { attack_: "still" } }); A.m.lotusPower = 100; const hold2 = a => { a.b.x = 0; a.b.y = 9; a.b.fury2 = 0; a.b.poise = -1e6; }; A.m.x = 0; A.m.y = 9 - d; A.press("K"); burn(A, .7, a => { hold2(a); a.m.x = 0; a.m.y = 9 - d; }); const h = A.b.hp; A.release("K"); burn(A, 1, hold2); return h - A.b.hp; }; const g = shatter(4), far_ = shatter(16); ok(far_ > g * 1.2 && g > 30, "shatter " + [g, far_]);
    // Tiger Trap: stand still beside a rope puller and they let go, all three let go and the trap collapses; claw right next to them and they panic
    { const A = enter("tigertrap"); A.set("resting", 60); for (let i = 0; i < 3; i++) { const o = A.lang[i]; for (let j = 0; j < 200 && o.st === "rope"; j++) { A.b.t = 0; if (A.b.st !== "resting") A.set("resting", 60); A.h = []; A.m.x = o.x; A.m.y = o.y - .5; A.m.iv = 1; A.step(dt, guard2); } ok(o.st === "sit", "letGo thread " + o.st); } ok(A.b.st === "dazed" && A.tally.letGo === 3, "soar collapse_ " + A.b.st); }
    { const A = enter("tigertrap"); A.set("resting", 60); const o = A.lang[0], f = a => { a.b.t = 0; }; A.m.x = o.x; A.m.y = o.y - 1; A.m.iv = 9; A.press("J"); burn(A, .1, f); ok(o.st === "burn" && A.tally.hoang === 1, "hoang " + o.st); }
    // Ma Trành leading people: block all three and it falls; otherwise they drop
    { const A = enter("tigerGhost"); A.set("cast"); let n = 0; while (A.b.st === "cast" && n++ < 900) { const o = A.lang.find(o => o.st === "byId"); if (o && A.b.fired) { A.m.x = o.x; A.m.y = o.y; } A.m.iv = 1; A.step(dt, guard2); } ok(A.b.st === "dazed" && A.tally.rescued === 3, "block2 person " + [A.b.st, A.tally.rescued]); }
    { const A = enter("tigerGhost"); A.set("cast"); const h = A.m.hp; let puppet = 0; for (let i = 0; i < 900 && A.b.st === "cast"; i++) { A.m.x = -Math.sin(A.b.g) * 18; A.m.y = Math.cos(A.b.g) * 18; A.m.iv = 0; A.step(dt, guard2); puppet = A.eventLog.filter(e => e[1] && e[1].k === "fallAbyss").length; } ok(puppet > 0 && A.m.hp < h, "roi vuc " + [puppet, h - A.m.hp]); }
    // borrowed faces: exactly one has no shadow; slap it and it's exposed, slapping a real person costs no HP
    { const A = enter("tigerGhost"); A.set("borrowing"); burn(A, 1.5, a => { a.m.iv = 1; }); ok(A.lang.filter(o => o.vertMap).length === 1 && A.lang.length === 5, "borrowing mat " + A.lang.length); const o = A.lang.find(o => !o.vertMap), h = A.b.hp; A.hurtBoss(40, 1, o.x, o.y, 1); ok(A.b.hp === h && o.st === "burn", "hideAll2 person tangled"); A.hurtBoss(40, 1, A.b.x, A.b.y, 1); ok(A.b.st === "dazed" && A.b.hp < h, "hideAll2 isHit vertMap " + A.b.st); }
    // Thiên Lôi: stand still in between and the hammer stops; leave him and he gets fired up; hitting a lot fires him up too
    const hoi = o => { const A = enter("thunderGod"); A.b.fury2 = .5; A.set("hoi"); for (let i = 0; i < 900 && A.b.st === "hoi"; i++) { A.m.iv = 0; if (o) { A.m.x = 0; A.m.y = -4; } else { A.m.x = 15; A.m.y = 0; } A.m.vx = A.m.vy = A.m.spd = 0; A.step(dt, guard2); } return [A.b.st, A.tally.guard2 || 0, A.b.fury2]; }; const c = hoi(true), k = hoi(false); ok(c[0] === "dazed" && c[1] === 3 && c[2] === 0, "che lang " + c); ok(k[1] === 0 && k[2] > .8, "airTime guard2 " + k);
  },
};
