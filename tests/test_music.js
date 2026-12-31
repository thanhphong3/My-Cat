/* Checks each opponent's music without listening: node tests/test_music.js
   Bar length, melody consonant with the bass on strong beats, instruments on pitch, three layers of equal length, even loudness, no hitch at the loop point. */
const H = require("../music.js"), { SR, BAI, KEU, CU, GO, BAC } = H; let hong = 0;
const ok = (c, s) => { if (!c) { hong++; console.log("  HONG: " + s); } }, dB = x => 20 * Math.log10(x);
/** pitch measured by autocorrelation around the expected period, returns the deviation in percent of a semitone */
function lech(y, f, tu) { const T = SR / f, i0 = tu * SR | 0, n = Math.min(4096, y.length - i0 - 2 * T - 2 | 0), g = k => { let s = 0; for (let i = 0; i < n; i++) s += y[i0 + i] * y[i0 + i + k]; return s; }; let b = 0, m = -1e9; for (let k = Math.floor(T * .94); k <= Math.ceil(T * 1.06); k++) { const v = g(k); if (v > m) { m = v; b = k; } } const a = g(b - 1), c = g(b + 1), d = (a - c) / (2 * (a - 2 * m + c)); return 1200 * Math.log2(T / (b + d)); }
for (const cu of ["tranh", "ty", "tram", "bau", "sao", "nhi", "ken", "chuong"]) for (const m of cu === "tram" ? [33, 45] : cu === "ty" ? [50, 62] : [62, 74]) { const f = H.cao(m), c = lech(CU[cu](f, .5, f), f, cu === "chuong" ? 1.1 : .06); ok(Math.abs(c) < 8, `${cu} lac giong o not ${m}: ${c.toFixed(1)} cent`); }
for (const id in BAI) {
  const B = BAI[id]; let nghich = 0, manh = 0;
  for (const lop of B.lop) for (const [cu, tam, , , bai] of lop) { const ds = H.doc(B, bai); ok(ds.length > 3 || cu === "chum" || cu === "ech", id + "." + cu + " qua it not"); if (GO.has(cu) || cu === "tram" || cu === "chieng") continue;
    for (const [b, d, c] of ds) if (b % (B.o / 2) === 0 && d > 1) { const goc = H.not(B, BAC.indexOf(B.hoa[b / B.o | 0]), 0), k = ((H.not(B, BAC.indexOf(c), tam) - goc) % 12 + 12) % 12; manh++; if (k === 1 || k === 6 || k === 11) { nghich++; console.log(`    nghich: ${id}.${cu} o nhip ${(b / B.o | 0) + 1}`); } } }
  ok(!nghich, `${id}: ${nghich}/${manh} phach manh nghich voi be tram`);
  const t = Date.now(), l = [0, 1, 2].map(i => H.lam(id, i)), ms = Date.now() - t, n = l[0][0].length; ok(l.every(x => x[0].length === n && x[1].length === n), id + ": ba lop phai dai bang nhau");
  let dinh = 0, vap = 0; const rms = l.map(([a, b]) => { let s = 0, m = 0, g = 0; for (let i = 0; i < n; i++) { s += a[i] * a[i] + b[i] * b[i]; if (i) g = Math.max(g, Math.abs(a[i] - a[i - 1])); } m = Math.abs(a[0] - a[n - 1]); vap = Math.max(vap, m / g); return Math.sqrt(s / 2 / n); });
  for (let i = 0; i < n; i++) for (const k of [0, 1]) dinh = Math.max(dinh, Math.abs(.85 * (l[0][k][i] + l[1][k][i] + l[2][k][i])));
  ok(rms.every(Number.isFinite), id + ": co mau hong"); ok(Math.abs(dB(rms[0]) + 19) < 1.5 && Math.abs(dB(rms[1]) + 22) < 1.5 && Math.abs(dB(rms[2]) + 22) < 1.5, id + ": do to lech " + rms.map(x => dB(x).toFixed(1))); ok(dinh < 1.25, id + ": dinh qua cao " + dinh.toFixed(2)); ok(vap <= 1, id + ": cho lap bi vap " + vap.toFixed(2));
  const l2 = H.lam(id, 0); ok(l2[0].every((v, i) => v === l[0][0][i]), id + ": tinh hai lan phai ra mot ban");
  if (!KEU[id]) { console.log(id.padEnd(5), "gam bang trong, khong co tieng rieng | dinh", dinh.toFixed(2), "| tinh", ms, "ms"); continue; }
  const y = H.keu(id); let s = 0, p = 0; for (const v of y) { s += v * v; p = Math.max(p, Math.abs(v)); } const k = dB(Math.sqrt(s / y.length)); ok(p <= .701 && k > -24 && k < -17, id + ": tieng gam " + k.toFixed(1) + " dB, dinh " + p.toFixed(2)); ok(Math.abs(y[0]) < .02 && Math.abs(y[y.length - 1]) < .02, id + ": tieng gam bi cut");
  console.log(id.padEnd(5), (n / SR).toFixed(1).padStart(5), "giay, do to", rms.map(x => dB(x).toFixed(1)).join(" "), "dB, dinh", dinh.toFixed(2), "| gam", (y.length / SR).toFixed(1), "giay", k.toFixed(1), "dB | tinh", ms, "ms");
}
for (const id in H.MUON) { ok(BAI[H.MUON[id]] && !BAI[id] && KEU[id], id + ": muon nhac cua con khac thi van phai co tieng keu rieng"); const y = H.keu(id); let s = 0, p = 0; for (const v of y) { s += v * v; p = Math.max(p, Math.abs(v)); } const k = dB(Math.sqrt(s / y.length)); ok(p <= .701 && k > -24 && k < -17, id + ": tieng keu " + k.toFixed(1) + " dB, dinh " + p.toFixed(2)); ok(Math.abs(y[0]) < .02 && Math.abs(y[y.length - 1]) < .02, id + ": tieng keu bi cut"); console.log(id.padEnd(5), "muon nhac", H.MUON[id], "| keu", (y.length / SR).toFixed(1), "giay", k.toFixed(1), "dB"); }
console.log(hong ? "CO LOI: " + hong : "DAT HET"); process.exitCode = hong ? 1 : 0;
