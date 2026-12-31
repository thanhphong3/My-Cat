// node tests/test_autorun_cat.js [matches] [opponent] : a simulated player presses on beat in auto mode (cinematic script) against all eight opponents (or just one, to run in parallel)
const T = require("../free_roam.js"), { HOI, ketCua, KB } = require("../autorun.js"), { LEVELS } = require("../sim.js"); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R());
function play(quai, lv, bot, revive = true) {
  const log = {}, dem = (k, n = 1) => log[k] = (log[k] || 0) + n, A = new T.Arena(quai, lv, LEVELS[lv], (n, d) => dem(n === "hoi" ? "h_" + d : n), R, true), dt = 1 / 60; let capU = 0, cap = {}; let t = 0, bad = 0, st = {}, last = null, im = 0, imMax = 0, ended = "", hp = A.b.hp;
  while (t < 500) {
    if (A.mode === "win") { ended = "thang"; break; } if (A.mode === "over") { if (!revive || A.dem.hoisinh > 25) { ended = "thua"; break; } A.revive(); }
    const s = A.mode === "danh" ? A.tu : null, q = s && s.Q; im = q || A.mode !== "danh" ? 0 : im + dt; imMax = Math.max(imMax, im);
    if (q && bot) { if (q !== last || s.age < dt * 1.5) { st = { e: N() * bot.sd, sai: R() < bot.sai, c: 0 }; } if (s.age > bot.react) { if (q.type === "tap") { if (s.toBeat <= st.e && !st.bam) { A.press(st.sai ? "JKL"["JKL".indexOf(s.key) - 1] || "L" : s.key); st.bam = true; } } else if (q.type === "hold") { if (!s.held) A.press("K"); } else if ((st.c -= dt) <= 0) { A.press(s.key); st.c = 1 / bot.tps; } } } last = q;
    if (bot && bot.no && A.mode === "danh") { capU = capU || 1 + Math.floor(R() * 3); if (A.capNo >= capU) { A.press("U"); if (A.mode === "tuyet") { cap[capU] = (cap[capU] || 0) + 1; capU = 0; } } }
    A.step(dt); t += dt; const m = A.m, b = A.b; if (![m.x, m.y, m.z, b.x, b.y, b.z, b.hp, m.hp, A.score, A.tu.nhanh, A.tu.t].every(Number.isFinite) || m.hp < 0 || b.hp > hp + .01 && A.tu.hoi.id !== "ket" || A.tu.nhanh > 1.01 || A.tu.nhanh < 0) bad++; hp = b.hp;
  }
  return { ended, t, bad, log, dem: A.dem, rank: A.rank, count: A.tu.count, imMax, thuc: A.tu.thuc };
}
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  HONG:", m); } }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, NN = +process.argv[2] || 40, CHI = process.argv[3];
for (const quai of CHI ? [CHI] : Object.keys(HOI).filter(q => !KB[q])) {
  const all = {}; for (const lv of ["de", "thuong", "kho"]) {
    for (const [ten, bot] of [["gioi", { react: .2, sd: .05, sai: 0, tps: 8, no: 1 }], ["vua", { react: .3, sd: .13, sai: .03, tps: 7, no: 1 }], ["moi choi", { react: .42, sd: .25, sai: .1, tps: 6 }]]) {
      const r = Array.from({ length: NN }, () => play(quai, lv, bot)), rk = {}; r.forEach(x => { rk[x.rank] = (rk[x.rank] || 0) + 1; for (const k in x.log) all[k] = (all[k] || 0) + x.log[k]; });
      console.log(quai.padEnd(5), lv.padEnd(7), ten.padEnd(9), "thang", r.filter(x => x.ended === "thang").length + "/" + NN, "giay", avg(r.map(x => x.t)).toFixed(0), "bi danh", avg(r.map(x => x.dem.bidanh)).toFixed(1), "hoi sinh", avg(r.map(x => x.dem.hoisinh)).toFixed(1), "nhip", avg(r.map(x => x.count.perfect + x.count.great + x.count.good + x.count.miss)).toFixed(0), "truot", avg(r.map(x => x.count.miss)).toFixed(1), "tuyet chieu", avg(r.map(x => x.dem.tuyet)).toFixed(1) + "/" + avg(r.map(x => x.dem.tuyet3)).toFixed(1), "trong dai nhat", Math.max(...r.map(x => x.imMax)).toFixed(1), JSON.stringify(rk));
      ok(r.every(x => !x.bad), "trang thai sai " + quai + lv + ten); ok(r.every(x => x.ended === "thang"), "khong ket thuc " + quai + lv + ten); ok(r.every(x => x.imMax < 11), "trong nhip qua lau " + quai + lv + ten); if (ten === "gioi") ok(r.every(x => x.thuc), "choi gioi phai thuc tinh");
    }
    ok(play(quai, lv, null, false).ended === "thua", "khong bam gi ma khong thua " + quai + lv);
  }
  for (const k of ["don", "tuhit", "tumiss", "dau", "pha", "thuctinh", "tuyet", "tuyetxong", "over", "win", ...(ketCua(quai).nhip.some(n => n.type === "mash") ? ["tap", "danger"] : []), ...HOI[quai].map(h => "h_" + h.id), "h_pha2", "h_pha3", "h_ket"]) ok(all[k] > 0, quai + " chua thay " + k);
}
{ // finale: each opponent has its own button sequence, health only goes down and empties only on the last hit, a miss repeats that same beat
  const Q = Object.keys(HOI).filter(q => !KB[q]), chuoi = Q.map(q => ketCua(q).nhip.map(n => n.type + n.key).join(" ")); ok(new Set(chuoi).size === Q.length, "hai doi thu trung chuoi ket: " + chuoi.join(" | "));
  for (const quai of Q) {
    const A = new T.Arena(quai, "thuong", LEVELS.thuong, () => {}, R, true), k = A.tu, dt = 1 / 60; while (A.mode === "vao") A.step(dt); A.m.hp = A.m.max; A.b.pha = 3; A.b.hp = A.b.max * .2; k.dat("ket", 0); let hp = A.b.hp, t = 0, truot = -1, lai = true, som = false, tang = false, L = 0;
    while (A.mode !== "win" && t < 90) {
      const q = k.Q, j = k.j, cu = k.gd; if (q) { if (truot < j) { truot = j; k.miss("thu"); L++; } else if (q.type === "tap") { if (k.toBeat <= .02) A.press(k.key); } else if (q.type === "hold") A.press("K"); else if (Math.floor(t * 60) % 6 === 0) A.press(k.key); }
      A.m.hp = A.m.max; A.step(dt); t += dt; if (cu === "truot" && k.gd === "mo" && k.j !== j) lai = false; if (A.b.hp > hp + .01) tang = true; if (A.b.hp <= 0 && A.mode !== "win" && !(k.cuoi && k.t >= k.nh.don[k.nh.don.length - 1][0] - .02)) som = true; hp = A.b.hp;
    }
    ok(A.mode === "win" && A.b.hp <= 0, "hoi ket khong xong " + quai + " t " + t.toFixed(1)); ok(L === ketCua(quai).nhip.length, "chua thu truot du nhip " + quai + " " + L); ok(lai, "truot ma khong lam lai dung nhip " + quai); ok(!tang, "mau tang trong hoi ket " + quai); ok(!som, "mau can truoc don cuoi " + quai);
  }
}
{ // pressing during the intro skips it
  const A = new T.Arena("cua", "thuong", LEVELS.thuong, () => {}, R, true); for (let i = 0; i < 70; i++) A.step(1 / 60); A.press("J"); for (let i = 0; i < 60; i++) A.step(1 / 60); ok(A.mode === "danh", "bam de bo qua mo man"); }
console.log(fail ? "CO LOI: " + fail : "DAT HET"); process.exitCode = fail ? 1 : 0;
