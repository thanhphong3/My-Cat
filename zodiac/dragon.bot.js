/* own test for the Thìn (Dragon) chapter, called by test_zodiac.js */
const lamp = (m, x, y, g = .4) => { const d = Math.hypot(x - m.x, y - m.y); return d > g ? { x: (x - m.x) / d, y: (y - m.y) / d } : { x: 0, y: 0 }; };
module.exports = {
  bot(A, st, dt, skill, R) {
    const m = A.m, b = A.b; if (st.small_ !== b.st) { st.small_ = b.st; st.knows = R() < skill; }
    if (A.h.some(h => h.t > .15 && (h.k === "mixHash" || h.k === "fan" && h.dmg) && Math.hypot(h.x - m.x, h.y - m.y) < h.r + 1)) return null;
    if (A.foe === "watersnake" && A.skin && st.knows && !/^(dazed|stun|tired)$/.test(b.st)) { const o = A.skin.filter(o => o.slot_ <= 0).sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0], d = o ? Math.hypot(o.x - m.x, o.y - m.y) : 99; if (o && (d < 7 || b.st === "arcPoint")) { if (d < 2.6 && (st.c -= dt * 2) <= 0) { A.press("J"); st.c = .3; } return lamp(m, o.x, o.y, 1); } }
    if (A.foe === "beheaded" && A.segment && A.segment.length && st.knows) { const o = A.segment.sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0]; if (Math.hypot(o.x - m.x, o.y - m.y) < 9) return lamp(m, o.x, o.y, .2); }
    if (A.foe === "clogCloud" && st.knows && b.lock_ <= 0 && !/^(dazed|stun|gam|bossFight)$/.test(b.st)) { const d = Math.hypot(b.x - m.x, b.y - m.y), [x, y] = [b.x + Math.sin(b.a) * 5, b.y - Math.cos(b.a) * 5]; if (d < 7.4 && (st.v = (st.v || 0) - dt) <= 0) { A.press("N"); st.v = m.z > 1.5 ? 1.2 : .34; } return lamp(m, x, y, 1.2); }
    return null;
  },
  test_({ ok, enter, burn, guard2 }) {
    const dt = 1 / 60, still = { tap: { attack_: "still" } }, holdStill = (x, y) => a => { a.b.x = x; a.b.y = y; };
    // hovering: standing still never touches water, after shooting up it glides down slowly
    { const A = enter("beheaded", still); burn(A, 1, holdStill(0, 14)); ok(A.m.z > .2 && A.m.z < .4, "soar " + A.m.z); A.press("N"); let t = 0; burn(A, .2, holdStill(0, 14)); while (A.m.z > .35 && t < 5) { A.step(dt, guard2); A.b.x = 0; A.b.y = 14; t += dt; } ok(t > .9 && t < 2.4, "glide bones_ " + t.toFixed(2)); }
    // curse: at stage 1 there's no tail yet, weak whip; near rocks it flings them; after the chapter the body is complete
    { const fan = o => { const A = enter("watersnake", { ...still, ...o }); A.skin = []; const f = a => { a.b.x = 0; a.b.y = 4; }; A.m.x = 0; A.m.y = 1; burn(A, .1, f); const h = A.b.hp; A.press("J"); burn(A, .4, f); return [h - A.b.hp, A.torso]; }, x = fan({}), y = fan({ solve: true }); ok(x[1] === 8 && y[1] === 8 && x[0] > 0 && y[0] > 0, "torso " + x + " | " + y); }
    const thrown = A => { const o = A.skin.find(o => o.slot_ <= 0); A.m.st = "walk"; A.m.x = o.x; A.m.y = o.y - 1; A.m.z = .28; A.m.iv = 2; A.press("J"); burn(A, 1.3, a => { a.m.iv = 1; if (a.b.st === "resting") a.b.t = 0; }); };
    { const A = enter("watersnake"); A.set("resting", 90); for (let i = 0; i < 3; i++) { A.b.t = 0; thrown(A); } ok(A.tally.skin === 3 && A.tally.horns === 1 && A.eventLog.some(e => e[1] && e[1].k === "dropFig"), "rot sung " + [A.tally.skin, A.b.horns]); }
    // eating offerings heals, hitting a rock chokes
    { const A = enter("watersnake"); A.b.hp = A.b.max * .8; A.set("arcPoint"); const h = A.b.hp; burn(A, 3, a => { a.m.iv = 1; }); ok(A.b.hp > h && A.b.st === "arcPoint", "hide arcPoint"); thrown(A); ok(A.tally.choke === 1 && A.b.st === "dazed", "choke " + A.b.st); }
    // the Headless God: wind blows off segments one by one, they can be picked back up, left too long they vanish
    { const A = enter("beheaded"); A.set("shuttle"); burn(A, 2.4, a => { a.m.iv = 0; a.m.x = a.b.x; a.m.y = a.b.y - 5; a.b.a = 0; }); const n = A.segment.length, k = A.torso; ok(n >= 2 && k <= 6, "gold2 " + [n, k]); A.set("resting", 90); for (let i = 0; i < 6 && A.segment.length; i++) { A.b.t = 0; const o = A.segment[0]; for (let j = 0; j < 90 && A.segment.includes(o); j++) { A.b.t = 0; A.b.x = -15; A.m.iv = 1; A.m.x = o.x; A.m.y = o.y; A.step(dt, guard2); } } ok(A.torso === 8 && A.fullT > 0 && A.eventLog.some(e => e[1] && e[1].k === "enoughCoal"), "pickUp " + A.torso); }
    { const A = enter("beheaded", { solve: true }); A.segment.push({ id: 1, x: 10, y: 10, z: 1, vx: 0, vy: 0, vz: 0, t: 0, L: 8, a: 0 }); A.torso = 7; burn(A, 3, a => { a.m.iv = 1; }); ok(A.torso === 8, "autoPlay soar drawCmd " + A.torso); }
    // Cloud Curtain: hitting it thickens it; shooting up in front of its face opens a layer; from the ground it doesn't
    { const A = enter("clogCloud"); const h = A.b.layerAmount; A.hurtBoss(100, 0, A.b.x, A.b.y, 3, { k: "high_" }); ok(A.b.layerAmount > h, "thread addFoe"); A.set("resting", 90); const assemble = z => burn(A, 1.2, a => { a.b.t = 0; a.b.a = 0; a.m.iv = 1; a.m.x = a.b.x; a.m.y = a.b.y - 5; if (z) { a.m.z = z; a.m.vz = 0; } }); assemble(0); ok(!A.tally.layer, "tail2 low_ vertMap intro2"); const hp = A.b.hp; assemble(3); ok(A.tally.layer === 1 && A.b.st === "dazed" && A.b.layerAmount === 0 && hp - A.b.hp > 200, "intro2 layer " + [A.tally.layer, A.b.st]); }
    // pulling clouds: the attack whiffs if not yet out, falling rain does damage
    { const A = enter("beheaded"); A.set("slam"); A.m.lotusPower = 100; const h = A.b.hp; A.m.st = "walk"; A.m.charging = false; A.press("K"); A.m.hold2 = 9; A.release("K"); burn(A, .5, a => { a.m.iv = 1; }); ok(A.b.st === "resting" && A.tally.lostTrail === 1, "mat rooster2 " + A.b.st); burn(A, 3, a => { a.m.iv = 1; }); ok(h - A.b.hp > 60, "rain " + (h - A.b.hp)); }
  },
};
