// node thu_tuchay.js : người chơi giả lập bấm nhịp trong chế độ tự chạy (Đăng Long)
const T = require("./tudo.js"), { LEVELS } = require("./sim.js"); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R());
function play(lv, bot, revive = true) {
  const log = {}, A = new T.Arena("rong", lv, LEVELS[lv], (n, d) => { const k = n === "prompt" ? "p_" + (d.q.viec || "ket") : n === "quai" ? "q_" + d : n; log[k] = (log[k] || 0) + 1; }, R, true); let t = 0, bad = 0, st = {}, last = null, im = 0, imMax = 0, ended = ""; const dt = 1 / 60;
  while (t < 400) {
    if (A.mode === "win") { ended = "thang"; break; } if (A.mode === "over") { if (!revive || A.dem.hoisinh > 25) { ended = "thua"; break; } A.revive(); }
    const s = A.mode === "ket" ? A.ket : A.mode === "danh" ? A.tu : null, q = s && s.Q; im = q || A.mode !== "danh" ? 0 : im + dt; imMax = Math.max(imMax, im);
    if (q && bot) { if (q !== last) { st.e = N() * bot.sd; st.sai = R() < bot.sai; st.c = 0; } if (s.age > bot.react) { if (q.type === "tap") { if (s.toBeat <= st.e && !st.bam) { A.press(st.sai ? "JKL"["JKL".indexOf(s.key) - 1] || "L" : s.key); st.bam = true; } } else if (q.type === "hold") { if (!s.held) A.press("K"); } else if ((st.c -= dt) <= 0) { A.press(s.key); st.c = 1 / bot.tps; } } } if (q !== last || !q) st.bam = false; last = q;
    A.step(dt); t += dt; const m = A.m, b = A.b; if (![m.x, m.y, m.z, b.x, b.y, b.z, b.hp, m.a].every(Number.isFinite) || Math.hypot(m.x, m.y) > T.RA + .01 || m.z < 0 || m.z > 12 || m.hp < 0) bad++;
  }
  return { ended, t, bad, log, dem: A.dem, rank: A.rank, count: A.tu.count, imMax, kiet: A.dem };
}
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  HONG:", m); } }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, all = {}, NN = +process.argv[2] || 40;
for (const lv of ["de", "thuong", "kho"]) {
  for (const [ten, bot] of [["gioi", { react: .2, sd: .05, sai: 0, tps: 8 }], ["vua", { react: .3, sd: .13, sai: .03, tps: 7 }], ["moi choi", { react: .42, sd: .25, sai: .1, tps: 6 }]]) {
    const r = Array.from({ length: NN }, () => play(lv, bot)), rk = {}; r.forEach(x => { rk[x.rank] = (rk[x.rank] || 0) + 1; for (const k in x.log) all[k] = (all[k] || 0) + x.log[k]; });
    console.log(lv.padEnd(7), ten.padEnd(9), "thang", r.filter(x => x.ended === "thang").length + "/" + NN, "giay", avg(r.map(x => x.t)).toFixed(0), "bi danh", avg(r.map(x => x.dem.bidanh)).toFixed(1), "hoi sinh", avg(r.map(x => x.dem.hoisinh)).toFixed(1), "nhip", avg(r.map(x => x.count.perfect + x.count.great + x.count.good + x.count.miss)).toFixed(0), "truot", avg(r.map(x => x.count.miss)).toFixed(1), "trong dai nhat", Math.max(...r.map(x => x.imMax)).toFixed(1), JSON.stringify(rk));
    ok(r.every(x => !x.bad), "trang thai sai " + lv + ten); ok(r.every(x => x.ended === "thang"), "khong ket thuc " + lv + ten); ok(r.every(x => x.imMax < 9), "trong nhip qua lau " + lv + ten);
  }
  const z = play(lv, null, false); ok(z.ended === "thua", "khong bam gi ma khong thua " + lv);
}
for (const k of ["p_ne", "p_den", "p_cong", "p_ket", "tuhit", "tumiss", "q_lao", "q_lua", "q_vong", "q_choang", "q_met", "phan", "nechuan", "dau", "win"]) ok(all[k] > 0, "chua thay " + k);
console.log(fail ? "CO LOI: " + fail : "DAT HET");
