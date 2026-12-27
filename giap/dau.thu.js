/* bài thử riêng của chương Dậu, thu_giap.js gọi */
module.exports = {
  bot(A, st, dt, skill, R) { const b = A.b; if (A.quai === "dongho" && b.st === "diem" && b.cua && st.gayN !== b.hut + "." + A.dem.gay) { st.gayN = b.hut + "." + A.dem.gay; if (R() < skill) A.press("U"); } return null; },
  thu({ ok, vao, chay, che, dt }) {
    // đúng nhịp thì đau gấp đôi, sai nhịp thì nhẹ tay
    const mo = lech => { const A = vao("denkeo", { tap: { don: "yen" } }); A.set("nghi", 60); A.b.x = 0; A.b.y = 0; A.m.x = 0; A.m.y = -3; for (let i = 0; i < 200 && !(A.m.nhipT < dt * 1.5 && i > 20); i++) A.step(dt, che); if (lech) chay(A, A.nhipP / 2); const h = A.b.hp; A.m.comboT = 0; A.press("J"); chay(A, .16); return h - A.b.hp; };
    let a = 0, b = 0; for (let i = 0; i < 8; i++) { a += mo(false); b += mo(true); } ok(a > b * 1.7 && b > 0, "dung nhip " + [a, b]);
    // bốn nhát đúng nhịp: trục đèn kẹt
    { const A = vao("denkeo"); A.set("nghi", 60); let n = 0; for (let i = 0; i < 900 && !A.ev.h_khop; i++) { A.b.x = 0; A.b.y = 0; A.m.x = 0; A.m.y = -3; A.m.iv = 1; if (A.b.st === "nghi") A.b.t = 0; if (A.m.nhipT < dt * 1.5) { A.press("J"); n++; } A.step(dt, che); } ok(A.ev.h_khop === 1 && A.b.st === "loang" && n < 8, "ket truc den " + [n, A.b.st]); }
    // gáy: chưa xong chương thì không có gì xảy ra; xong rồi thì ra tuyệt chiêu
    { const A = vao("denkeo"), h = A.b.hp; A.m.no = 100; A.press("U"); A.step(dt, che); ok(A.mode === "danh" && A.b.hp === h && A.ev.v_nin === 1 && A.m.no >= 100, "nin " + A.mode); const B = vao("denkeo", { giai: true }); B.m.no = 100; B.press("U"); ok(B.mode === "tuyet", "giai roi thi gay duoc"); }
    // Ngư Tinh: mổ đúng nhịp lúc nó ngửa cổ thì nghẹn; để nó gáy thì tắt đèn và lệch nhịp
    { const A = vao("ngutinh"); A.set("gay"); chay(A, .5, a => { a.m.iv = 1; }); A.m.dungJ = true; A.hurtBoss(10, 1, A.b.x, A.b.y, 1); ok(A.b.st === "loang" && A.tatDen === 0, "nghen " + A.b.st); const B = vao("ngutinh"); B.set("gay"); chay(B, 1.6, a => { a.m.iv = 1; }); ok(B.tatDen === 1 && B.ev.h_tatden === 1, "tat den " + B.tatDen); }
    // Đồng Hồ Câm: đúng giờ Mão bấm U thì nó đổ, sai giờ thì không; máu cuối chỉ tiếng gáy mới dứt được
    const gay = khi => { const A = vao("dongho"); A.set("diem"); for (let i = 0; i < 900 && A.b.st === "diem"; i++) { A.m.iv = 1; if (khi ? A.b.cua : A.b.gio === 1) { A.press("U"); if (!khi) break; } A.step(dt, che); } return A; };
    { const A = gay(true); ok(A.dem.gay === 1 && A.b.st === "loang" && A.b.hp < A.b.max * .92, "gio mao " + [A.dem.gay, A.b.st]); const B = gay(false); ok(!B.dem.gay && B.b.hp === B.b.max, "sai gio " + B.dem.gay); }
    { const A = vao("dongho"); A.b.pha = 3; A.b.hp = A.b.max * .12; A.set("nghi", 9); for (let i = 0; i < 6; i++) A.hurtBoss(400, 0, A.b.x, A.b.y, 1); ok(A.mode === "danh" && A.b.hp > 0 && A.b.canGay, "mau cuoi " + A.b.hp); A.set("diem"); for (let i = 0; i < 900 && A.mode === "danh"; i++) { A.m.iv = 1; if (A.b.cua) A.press("U"); A.step(dt, che); } ok(A.mode !== "danh", "gay la do " + A.mode); }
  } };
