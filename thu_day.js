/* Tập chiêu ở chặng đầu (daychieu.js) và mở chương lần lượt: node thu_day.js
   Con nào cũng đi hết được bài, ra đủ ba cấp tuyệt chiêu, xong thì đối thủ đầy máu lại và đánh thật. */
const T = require("./tudo.js"), H = require("./hanhtrinh.js"), D = require("./daychieu.js"), { LEVELS } = require("./sim.js"); let hong = 0; const ok = (c, s) => { if (!c) { hong++; console.log("  HONG: " + s); } };
const dt = 1 / 60;
for (const id in H.DUONG) {
  const E = H.DUONG[id]; if (E.ket) continue;
  const ev = {}, A = new T.Arena(E.chuong[0].quai, "thuong", LEVELS.thuong, n => { ev[n] = (ev[n] || 0) + 1; }, () => .5, false, {}, null, H.tran(0, 0, E)), L = new D.Lop(A);
  let t = 0, giu = 0, cho = 0, ket = null;
  while (!L.xong && t < 240) {
    const k = L.can; if (giu > 0) { if ((giu -= dt) <= 0) L.tha("K"); } else if (k && (cho += dt) > .15 && A.mode === "danh") { cho = 0; if (L.buoc.giu) { L.nhan(k); giu = 2.6; } else { L.nhan(k); L.tha(k); } }
    L.step(dt); t += dt; ket = L.buoc && L.buoc.id;
  }
  ok(L.xong, id + " ket o buoc " + ket + " (mode " + A.mode + ", st " + A.m.st + ")"); ok((ev.tuyet || 0) === A.capToi, id + " tuyet chieu " + (ev.tuyet || 0)); ok(A.b.hp === A.b.max && A.m.hp === A.m.max && !A.tap && A.score === 0, id + " chua tra lai");
  for (let i = 0; i < 600; i++) A.step(dt, { x: 0, y: 0 }); ok(A.mode === "danh" || A.mode === "over", id + " sau bai khong danh tiep");
  console.log(id.padEnd(5), "bai dai", t.toFixed(0), "giay", L.xong ? "xong" : "KET");
}
/* mở lần lượt */
const L = Object.values(H.DUONG), mo = x => L.filter(E => H.moDuoc(E, F => x[F.id] || 0)).map(E => E.id).join();
ok(mo({}) === "ty", "moi vao chi mo Ty: " + mo({})); ok(mo({ ty: 3 }) === "ty,suu", "xong Ty mo Suu: " + mo({ ty: 3 })); ok(mo({ ty: 2 }) === "ty", "chua xong Ty");
const het = {}; for (const E of L) if (!E.ket) { ok(!H.moDuoc(H.DUONG.ket, F => het[F.id] || 0), "hoi ket mo som"); ok(H.moDuoc(E, F => het[F.id] || 0), "chua mo " + E.id); het[E.id] = E.chuong.length; } ok(H.moDuoc(H.DUONG.ket, F => het[F.id] || 0), "du muoi hai thi mo hoi ket");
ok(mo({ mao: 2 }) === "ty,mao", "chuong choi do tu truoc van mo: " + mo({ mao: 2 }));
for (const E of L) { const o = H.tran(0, 0, E); ok(E.hoc ? o.khoa.length === 4 && o.cap === 1 : !o.khoa.length && o.cap === 3, "bo chieu luc vao chuong " + E.id); }
console.log(hong ? "CO LOI: " + hong : "DAT HET"); process.exitCode = hong ? 1 : 0;
