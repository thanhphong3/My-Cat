/* node tests/test_autorun.js [number of fights] [opponents, comma-separated]: a simulated player taps the rhythm of the cinematic scripts of every zodiac-chapter boss (Mặc Liên: test_autorun_cat.js) */
const T = require("../free_roam.js"), HH = require("../journey.js"), HOI = require("../spirits.js"), KI = require("../autorun.js"), { LEVELS } = require("../sim.js");
let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R()), dt = 1 / 60;
function choi(D, i, lv, bot) {
  const quai = D.chuong[i].quai, A = new T.Arena(quai, lv, LEVELS[lv], () => {}, R, true, {}, null, HH.tran(i, i, D)); let t = 0, st = null, last = 0, sai = false, hoi = 0; const da = new Set();
  while (t < 420 && A.mode !== "win") {
    if (A.mode === "over") { if (!bot || A.dem.hoisinh > 25) break; A.revive(); if (A.tu) A.tu.dong(); hoi++; }
    const s = A.tu, q = s.Q; if (s.hoi) da.add(s.hoi.id);
    if (q && bot) { if (s.n !== last) { last = s.n; st = { e: N() * bot.sd, bam: false }; } if (s.age > bot.react) { if (q.type === "hold") A.press(s.key); else if (q.type === "mash") { if ((st.m = (st.m || 0) + dt) > bot.nhip) { st.m = 0; A.press(s.key); } } else if (!st.bam && s.toBeat <= st.e) { A.press(s.key); st.bam = true; } } }
    A.step(dt); t += dt; if (![A.m.x, A.m.hp, A.b.hp, A.score].every(Number.isFinite)) sai = true;
  }
  return { thang: A.mode === "win", t, sai, hoi, da, ket: da.has("ket") };
}
const NN = +process.argv[2] || 3, CHI = process.argv[3] && process.argv[3].split(","), avg = a => a.reduce((x, y) => x + y, 0) / a.length; let fail = 0, so = 0; const ok = (c, m) => { if (!c) { fail++; console.log("  HONG:", m); } };
for (const D of Object.values(HH.DUONG).filter(D => !D.ket)) for (let i = 0; i < D.chuong.length; i++) {
  const quai = D.chuong[i].quai; if (!(HOI.DS[quai] || {}).hang || (CHI && !CHI.includes(quai))) continue; so++;
  const kb = KI.KB[quai]; if (!kb) { ok(false, "chua co kich ban " + quai); continue; }
  ok(kb.hoi.reduce((s, h) => s + h.mau, 0) >= .8, "tong mau cac hoi < .8: " + quai); ok([1, 2, 3].every(p => kb.hoi.some(h => h.pha === p)), "thieu giai doan " + quai); ok(kb.ket[kb.ket.length - 1].T > 8, "nhip cuoi cua hoi ket ngan " + quai);
  for (const h of kb.hoi) ok(h.id.startsWith(quai + "_"), "id phai bat dau bang ten doi thu: " + h.id);
  for (const lv of ["de", "thuong", "kho"]) for (const bot of [{ react: .2, sd: .05, nhip: .1 }, { react: .4, sd: .2, nhip: .14 }]) {
    const r = Array.from({ length: NN }, () => choi(D, i, lv, bot)); ok(r.every(x => !x.sai), "trang thai sai " + [quai, lv]); ok(r.every(x => x.thang && x.ket), "khong thang " + [quai, lv, bot.react]);
    if (lv === "thuong") console.log(D.id.padEnd(4), quai.padEnd(9), "react", bot.react, "giay", avg(r.map(x => x.t)).toFixed(0), "hoi sinh", avg(r.map(x => x.hoi)).toFixed(1));
  }
}
console.log(so, "doi thu;", fail ? "CO LOI: " + fail : "DAT HET"); process.exitCode = fail ? 1 : 0;
