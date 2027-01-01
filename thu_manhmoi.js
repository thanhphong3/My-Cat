/* node thu_manhmoi.js : kiểm tra trang Manh mối */
const C = require("./chu.js"), H = require("./hanhtrinh.js"), M = require("./manhmoi.js"); let hong = 0; const ok = (d, t) => { if (!d) { hong++; console.log("HONG", t); } };
for (const q of M.DS) { ok(q.manh.length >= 2, q.id + ": it manh moi qua"); for (const x of [...q.manh, q.giai]) { const D = H.DUONG[x.o[0]]; ok(D && x.o[1] >= 1 && x.o[1] <= D.chuong.length, q.id + ": khong co chang " + x.o); }
  const so = o => o[0] === "ket" ? 990 + o[1] : H.DUONG[o[0]].so * 10 + o[1]; for (const x of q.manh) ok(so(x.o) <= so(q.giai.o), q.id + ": manh moi den sau cau tra loi " + x.o); q.manh.reduce((a, x) => { ok(so(a.o) <= so(x.o), q.id + ": sai thu tu " + x.o); return x; }); }
ok(M.dem(() => false) === 0 && M.xem(() => false).every(x => !x.mo && !x.ro), "chua choi thi khong lo gi"); ok(M.dem(() => true) === M.tong && M.xem(() => true).every(x => x.ro && !x.con.length), "choi het thi du");
let n = 0; for (const c in H.DUONG) H.DUONG[c].chuong.forEach((_, i) => { n += M.o(c, i + 1).length; }); ok(n === M.tong, "manh moi nao cung mo duoc");
C.lang = "en"; for (const s of ["Manh mối", "Sự thật", "Manh mối mới", "Đi Hành trình để tìm manh mối.", ...M.DS.flatMap(q => [q.hoi, q.giai.loi, ...q.manh.map(x => x.loi)])]) C.t(s); ok(!C.thieu.size, "thieu ban dich: " + [...C.thieu]);
console.log(hong ? "CO LOI: " + hong : "DAT HET"); process.exitCode = hong ? 1 : 0;
