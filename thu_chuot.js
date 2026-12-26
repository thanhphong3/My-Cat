// node thu_chuot.js [số trận] [manh|quan|so] : chuột giả lập đi hết ba chặng của chương Tý ở mọi độ khó, với tay nghề khác nhau, rồi thử riêng từng luật mới
const T = require("./tudo.js"), HH = require("./hanhtrinh.js"), { VAI, GIAP } = require("./vai.js"), { LEVELS } = require("./sim.js"); let seed = 23; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  HONG:", m); } }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, tong = {};
const O = { manh: { cap: 0 }, quan: { cap: 1 }, so: { cap: 2 } }, tran = (quai, lv, emit = () => {}, o = {}) => new T.Arena(quai, lv, LEVELS[lv], emit, R, false, {}, null, { vai: "chuot", ko: true, ...O[quai], ...o });
/** tay nghề: skill là khả năng nhận ra và né đòn, react là phản xạ, tps là số lần bấm mỗi giây */
const nguoi = (skill, react, tps) => (A, st, dt) => {
  const m = A.m, b = A.b, che = { x: 0, y: 0 }; if (A.mode !== "danh") return che; st.c -= dt; if (A.capNo >= 1 && R() < dt * 2 * skill) A.press("U");
  for (const h of A.h) { if (st.seen === h.id || h.t < react) continue; const dx = m.x - h.x, dy = m.y - h.y, d = Math.hypot(dx, dy) || 1;
    if (h.k === "kin" && h.that) { if (st.kin !== h.id) { st.kin = h.id; st.biet = R() < skill; } if (st.biet) { return d > 1 ? { x: -dx / d, y: -dy / d } : che; } continue; }
    if (h.k === "loc") { if (d < 3.4 && R() < skill) return { x: dx / d, y: dy / d }; continue; } if (h.k === "vong") { if (d - h.r > 0 && d - h.r < 2.6) { st.seen = h.id; if (R() < skill) A.press("N"); } continue; }
    if (h.k === "tron" || h.k === "quat" || h.k === "duong") { const left = h.T - h.t; if (left < .17 && left > -.05 && (h.k === "duong" || d < h.r + 1)) { st.seen = h.id; if (R() < skill) { const a = T.ang(dx, dy) + (h.k === "duong" ? 1.5 : 0), [x, y] = T.dir(a); A.press("L"); st.go = .3; st.gx = x; st.gy = y; st.c = .3; } } } }
  for (const p of A.p) if (p.k === "dan" && !p.phan && st.dan !== p.id && Math.hypot(p.x - m.x, p.y - m.y) < 2.6) { st.dan = p.id; if (R() < skill) { A.press(R() < .5 ? "J" : "L"); st.c = .2; } }
  if ((st.go -= dt) > 0) return { x: st.gx, y: st.gy }; const l = Math.hypot(b.x - m.x, b.y - m.y) || 1; if (st.khoa !== b.st) { st.khoa = b.st; st.hieu = R() < skill; }
  if (A.quai === "quan" && b.st === "an" && st.hieu) { if (m.nap) { if (m.giu > .6 && b.fired) A.release("K"); } else if (m.sen >= A.giaSen && st.c <= 0) A.press("K"); return { x: (m.x - b.x) / l, y: (m.y - b.y) / l }; }
  const q = A.near(99); if (!q) return che; const e = Math.hypot(q.x - m.x, q.y - m.y) || 1; if (m.nap && m.giu > .62) A.release("K"); else if (st.c <= 0 && !m.nap) { if (q.d < 5) A.press("J"); else if (m.sen >= 60 && q.d < 14) A.press("K"); else if (q.d < 16 && R() < .5) { A.press("K"); A.release("K"); } st.c = 1 / tps * (.8 + .4 * R()); } return q.d > 1.2 ? { x: (q.x - m.x) / e, y: (q.y - m.y) / e } : che;
};
const loan = (A, st, dt) => { if ((st.c -= dt) <= 0) { st.c = .1; A.press("JJLN"[Math.floor(R() * 4)]); st.a = R() * 6.28; } return { x: Math.cos(st.a || 0), y: Math.sin(st.a || 0) }; };
function choi(quai, lv, bot, { limit = 420, revive = true } = {}) {
  const ev = {}, src = {}, A = tran(quai, lv, (n, d) => { const k = n === "hoi" ? "h_" + d.k : n === "quai" ? "q_" + d : n; ev[k] = (ev[k] || 0) + 1; if (n === "dau") src[d.src] = (src[d.src] || 0) + 1; }), st = { c: 0 }, dt = 1 / 60; let t = 0, sai = 0;
  while (t < limit && A.mode !== "win") { if (A.mode === "over") { if (!revive || A.dem.hoisinh > 25) break; A.revive(); } A.step(dt, bot(A, st, dt)); t += dt; const m = A.m, b = A.b, f = A.focus; if (![m.x, m.y, m.z, b.x, b.y, b.z, b.hp, b.a, f.x, f.y, f.z].every(Number.isFinite) || Math.hypot(m.x, m.y) > T.RA + .01 || m.z < 0 || m.hp < 0 || b.pha > 3 || A.h.length > 90 || A.p.length > 90) sai++; }
  for (const k in ev) tong[quai + "." + k] = (tong[quai + "." + k] || 0) + ev[k]; return { ended: A.mode, t, sai, src, dem: A.dem, rank: A.rank, hp: A.m.hp, dps: A.b.max / A.dem.tg, pd: A.dem.pdS * A.cPd / A.dem.td };
}
const NN = +process.argv[2] || 30, QUAI = process.argv[3] ? [process.argv[3]] : ["manh", "quan", "so"];
for (const quai of QUAI) for (const lv of ["de", "thuong", "kho"]) {
  for (const [ten, bot] of [["gioi", nguoi(.95, .18, 7)], ["vua", nguoi(.72, .28, 5)], ["moi choi", nguoi(.38, .4, 3.5)], ["bam loan", loan]]) {
    const r = Array.from({ length: ten === "bam loan" ? Math.ceil(NN / 3) : NN }, () => choi(quai, lv, bot)), rk = {}, s = {}; r.forEach(x => { rk[x.rank] = (rk[x.rank] || 0) + 1; for (const k in x.src) s[k] = (s[k] || 0) + x.src[k]; });
    console.log(quai.padEnd(5), lv.padEnd(7), ten.padEnd(9), "xong", r.filter(x => x.ended === "win").length + "/" + r.length, "giay", avg(r.map(x => x.t)).toFixed(0).padStart(4), "bi danh", avg(r.map(x => x.dem.bidanh)).toFixed(1).padStart(5), "hoi sinh", avg(r.map(x => x.dem.hoisinh)).toFixed(1), "dps", avg(r.map(x => x.dps)).toFixed(0), "pd", avg(r.map(x => x.pd)).toFixed(1), JSON.stringify(rk), JSON.stringify(s));
    ok(r.every(x => !x.sai), "trang thai sai " + quai + " " + lv + " " + ten); if (ten !== "bam loan") ok(r.every(x => x.ended === "win"), "khong xong duoc " + quai + " " + lv + " " + ten);
  }
  const z = choi(quai, lv, () => ({ x: 0, y: 0 }), { revive: false }); ok(z.ended === "over", "dung yen ma khong thua " + quai + " " + lv + " " + z.t.toFixed(0) + "s hp " + z.hp);
}
console.log(fail ? "CO LOI: " + fail : "DAT HET"); process.exitCode = fail ? 1 : 0;
