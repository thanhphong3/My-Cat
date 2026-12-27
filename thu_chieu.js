/* Kiểm tra Phòng tập và bảng chiêu: node thu_chieu.js
   Mỗi đòn trong bảng phải lặp lại đúng khi chọn, mèo không gục, boss không kiệt sức, giữ đúng giai đoạn; cột "phản được" phải khớp với luật thật. */
const T = require("./tudo.js"), C = require("./chieu.js"), CH = require("./chu.js"), { LEVELS } = require("./sim.js"); let hong = 0, so = 0; const ok = (c, s) => { if (!c) { hong++; console.log("  HONG: " + s); } };
/* đòn cố ý nối sang đòn khác: đứng nhìn hết giờ hoặc bị đánh thì lao tới; nhại hết giờ thì hét */ const NOI = { "dedoi.nhin": "lao", "tiengvong.theo": "het" };
let hat = 5; const R = () => (hat = (hat * 16807) % 2147483647) / 2147483647, FPS = 60;
const mo = (q, tap, ev = () => {}) => { const A = new T.Arena(q, "thuong", LEVELS.thuong, ev, R, false, {}, null, { tap }); while (A.mode === "vao") A.step(1 / FPS / (tap.toc || 1)); return A; };
ok(Object.keys(C.DON).join() === Object.keys(T.QUAI).filter(q => !(require("./giap.js").QUAI[q] || {}).ket).join(), "phai du moi doi thu, tru hoi ket");
for (const q in C.DON) for (const [don, , phan] of C.DON[q]) for (const pha of [1, 3]) {
  let lan = 0, khac = 0, ph = 0, cho = 0, loai = ""; const A = mo(q, { don, pha, toc: 1 }, (n, d) => { if (n === "quai") { if (d === don) lan++; else if (C.DON[q].some(x => x[0] === d) && d !== NOI[q + "." + don]) khac++; } if (n === "phandon" && (!NOI[q + "." + don] || A.b.st === don)) ph++; if (n === "hoi" && d.k === "bao") loai = d.loai; }); let sai = 0; so++;
  for (let i = 0; i < 40 * FPS; i++) { const m = A.m, b = A.b, l = Math.hypot(b.x - m.x, b.y - m.y) || 1; cho -= 1 / FPS; const h = A.h.some(h => ["tron", "quat", "duong"].includes(h.k) && !h.ma && !h.on && h.T - h.t < .09 && h.T - h.t > 0), lao = b.fired && (/^(lan|luot|lao|vet|kieu)$/.test(b.st) || loai === "lao") && l < 4.4; if (cho <= 0 && (h || lao)) { A.press("J"); cho = .9; }
    A.step(1 / FPS, l > 3.6 ? { x: (b.x - m.x) / l, y: (b.y - m.y) / l } : { x: 0, y: 0 }); if (A.mode !== "danh" || m.hp < 1 || b.hp < b.max * .29 || (i && b.pha !== pha)) sai++; }
  ok(!sai, `${q}.${don} pha ${pha}: trang thai sai ${sai}`); ok(lan >= 3, `${q}.${don} pha ${pha}: chi ra don ${lan} lan`); if (q !== "anh" || don === "vo") ok(!khac, `${q}.${don} pha ${pha}: lan ${khac} don khac`); if (phan) ok(ph > 2, `${q}.${don} pha ${pha}: ghi la phan duoc ma chi phan ${ph}`); else ok(ph < 3, `${q}.${don} pha ${pha}: phan duoc ${ph} lan ma khong ghi`);
}
{ let don = 0; const A = mo("cua", { don: "yen", pha: 2, toc: 1 }, (n, d) => { if (n === "quai" && d !== "nghi") don++; }); for (let i = 0; i < 20 * FPS; i++) A.step(1 / FPS); ok(!don, "chi di lai ma van ra don " + don); ok(A.m.hp === A.m.max && A.capNo > 0, "no phai tu day"); }
{ const A = mo("rong", { don: null, pha: 1, toc: .5 }), t = A.t; for (let i = 0; i < FPS; i++) A.step(1 / FPS); ok(Math.abs(A.t - t - .5) < .02, "toc do cham mot nua " + (A.t - t)); }
CH.lang = "en"; for (const c of C.CHIEU) [c.ten, c.goi, c.ta].forEach(CH.t); for (const q in C.DON) C.DON[q].forEach(x => CH.t(x[1])); C.TOC.forEach(x => CH.t(x[1])); ok(!CH.thieu.size, "thieu ban dich: " + [...CH.thieu]); CH.lang = "vi"; ok(CH.t(C.theo("ne").ten) === "Né chuẩn", "ten chieu tieng Viet: " + CH.t(C.theo("ne").ten));
console.log(so, "luot tap,", C.CHIEU.length, "chieu"); console.log(hong ? "CO LOI: " + hong : "DAT HET"); process.exitCode = hong ? 1 : 0;
