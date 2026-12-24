// node thu_tudo.js : mèo giả lập đánh tự do hết trận ở mọi độ khó, nhiều lần, với tay nghề khác nhau
const T = require("./tudo.js"), { LEVELS } = require("./sim.js"); let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R());
function play(quai, lv, bot, { limit = 420, revive = true } = {}) {
  const log = {}, src = {}, A = new T.Arena(quai, lv, LEVELS[lv], (n, d) => { log[n] = (log[n] || 0) + 1; if (n === "dau") src[d.src] = (src[d.src] || 0) + 1; if (n === "quai") log["q_" + d] = (log["q_" + d] || 0) + 1; }, R); let t = 0, bad = 0, st = { c: 0, re: 0 }; const dt = 1 / 60; let ended = "";
  while (t < limit) {
    if (A.mode === "over") { if (!revive || A.dem.hoisinh > 25) { ended = "thua"; break; } A.revive(); } if (A.mode === "phim" || A.mode === "win") { ended = "thang"; break; }
    const inp = A.mode === "ket" ? (bot.ket ? ketBot(A.ket, bot, st, dt) : 0, { x: 0, y: 0 }) : bot.act(A, st, dt); A.step(dt, inp); t += dt;
    const m = A.m, b = A.b; if (![m.x, m.y, m.z, m.vx, m.vy, m.vz, b.x, b.y, b.z, b.hp, m.a, b.a].every(Number.isFinite) || Math.hypot(m.x, m.y) > T.RA + .01 || m.z < 0 || m.z > 12 || m.hp < 0 || m.sen < 0 || m.sen > 100 || A.h.length > 60 || A.p.length > 60) bad++;
  }
  return { ended, t, bad, log, src, hp: A.m.hp, dem: A.dem, rank: A.rank, score: A.score };
}
function ketBot(k, bot, st, dt) { const q = k.Q; if (!q) return; if (q.type === "tap") { if (k.age < .03) st.e = N() * bot.sd; if (k.age > bot.react && k.toBeat <= st.e) k.press(q.key); } else if (q.type === "hold") { if (k.age > bot.react && !k.held) k.press("K"); } else if ((st.c -= dt) <= 0) { k.press("L"); st.c = 1 / bot.tps; } }
// tay nghề: skill = khả năng nhận ra và né đòn; react = phản xạ
const human = (skill, react, tps, sd) => ({ react, tps, sd, ket: true, act(A, st, dt) {
  const m = A.m, b = A.b; if (A.mode !== "danh") return { x: 0, y: 0 }; st.c -= dt; let mx = 0, my = 0;
  for (const h of A.h) { if (st.seen !== h.id && h.t > react) { const T_ = h.T || 0; if (h.k === "vong") { const d = Math.hypot(m.x - h.x, m.y - h.y) - h.r; if (d > 0 && d < 3) { st.seen = h.id; if (R() < skill) { A.press("N"); st.c = .25; } } continue; }
      if (h.k === "tron" || h.k === "quat" || h.k === "duong") { const left = T_ - h.t; if (left < .16 && left > -.05) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (h.k === "duong" || d < h.r + 1) { st.seen = h.id; if (R() < skill) { const a = T.ang(m.x - h.x, m.y - h.y) + (h.k === "duong" ? 1.5 : 0); const [x, y] = T.dir(a); mx = x; my = y; A.press("L"); st.go = .3; st.gx = x; st.gy = y; st.c = .3; } } } } }
    if ((h.k === "tia" || (h.k === "quat" && !h.once)) && h.on && R() < skill * .5) { const [x, y] = T.dir(h.a), s = (m.x - h.x) * y - (m.y - h.y) * x > 0 ? 1 : -1; mx = y * s; my = -x * s; st.go = .2; st.gx = mx; st.gy = my; if (m.cdNe <= 0 && R() < .1 * skill) A.press("L"); } }
  if ((st.go -= dt) > 0) return { x: st.gx, y: st.gy };
  const q = A.near(99); if (!q) return { x: 0, y: 0 }; const l = Math.hypot(q.x - m.x, q.y - m.y) || 1;
  if (m.nap && m.giu > .62) A.release("K"); else if (st.c <= 0 && !m.nap) { if (q.d < 5.5) A.press("J"); else if (m.sen >= 60 && q.d < 14) A.press("K"); else if (q.d < 16 && R() < .5) { A.press("K"); A.release("K"); } st.c = 1 / tps * (.8 + .4 * R()); }
  return q.d > 1.5 ? { x: (q.x - m.x) / l, y: (q.y - m.y) / l } : { x: mx, y: my };
} });
const mash = { react: .3, tps: 9, sd: .3, ket: true, act(A, st, dt) { if ((st.c -= dt) <= 0) { st.c = .1; const k = "JJLN"[Math.floor(R() * 4)]; A.press(k); st.a = R() * 6.28; } return { x: Math.cos(st.a || 0), y: Math.sin(st.a || 0) }; } }, idle = { act: () => ({ x: 0, y: 0 }) };
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  HONG:", m); } }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, all = {};
const NN = +process.argv[2] || 40;
for (const quai of ["cua", "rong"]) for (const lv of ["de", "thuong", "kho"]) {
  for (const [ten, bot] of [["gioi", human(.96, .18, 7, .05)], ["vua", human(.72, .28, 5, .1)], ["moi choi", human(.38, .4, 3.5, .18)], ["bam loan", mash]]) {
    const r = Array.from({ length: NN }, () => play(quai, lv, bot)), rk = {}, s = {}; r.forEach(x => { rk[x.rank] = (rk[x.rank] || 0) + 1; for (const k in x.src) s[k] = (s[k] || 0) + x.src[k]; for (const k in x.log) all[quai + "." + k] = (all[quai + "." + k] || 0) + x.log[k]; });
    console.log(quai.padEnd(5), lv.padEnd(7), ten.padEnd(9), "thang", r.filter(x => x.ended === "thang").length + "/" + NN, "giay", avg(r.map(x => x.t)).toFixed(0).padStart(4), "bi danh", avg(r.map(x => x.dem.bidanh)).toFixed(1).padStart(5), "hoi sinh", avg(r.map(x => x.dem.hoisinh)).toFixed(1), "ne chuan", avg(r.map(x => x.dem.nechuan)).toFixed(1), "choang", avg(r.map(x => x.dem.choang)).toFixed(1), JSON.stringify(rk), JSON.stringify(s));
    ok(r.every(x => !x.bad), "trang thai sai " + quai + lv + ten); if (ten !== "bam loan") ok(r.every(x => x.ended === "thang"), "khong ket thuc duoc " + quai + lv + ten);
  }
  const z = play(quai, lv, idle, { revive: false }); ok(z.ended === "thua", "dung yen ma khong thua " + quai + lv + " " + z.t.toFixed(0) + "s hp " + z.hp);
}
for (const k of ["q_dam", "q_quet", "q_tia", "q_gai", "q_nhay", "q_choang", "q_gam", "nechuan", "phim"]) ok(all["cua." + k] > 0, "chua thay cua." + k); for (const k of ["q_lao", "q_den", "q_lua", "q_vong", "q_met", "q_choang", "q_gam", "phan", "denno", "ket", "ketxong", "win", "ketmiss"]) ok(all["rong." + k] > 0, "chua thay rong." + k);
console.log(fail ? "CO LOI: " + fail : "DAT HET");
