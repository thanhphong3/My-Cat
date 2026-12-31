/* Runs inside the web page (paste into the console or load with a script tag): builds every scene of every cinematic script, both hit and miss, to catch errors. window.THU_KICH(["dieu", …]) */
window.THU_KICH = async function (CHI) {
  const luu = { ...localStorage }; const HS = window.HS, KI = window.HKich, GI = window.HGiap, loi = [], xong = []; window.HS_TEST = 1;
  for (const D of Object.values(HS.HT.DUONG)) HS.store.set(D.xong, String(D.chuong.length));
  for (const D of Object.values(HS.HT.DUONG)) for (let i = 0; i < D.chuong.length; i++) {
    const quai = D.chuong[i].quai; if (!KI.KB[quai] || (CHI && !CHI.includes(quai))) continue;
    try {
      HS.store.set("hanh.vai", D.id); HS.store.set("hanh.tu", "1"); HS.store.set(D.chon, String(i)); HS.chonTran("hanh"); HS.boPhim(); HS.batDauTd(); HS.xongPhim();
      const ar = HS.ar; if (ar.quai !== quai || !ar.tu) { loi.push(quai + ": khong vao duoc tran (" + ar.quai + ")"); continue; }
      const chay = n => { for (let k = 0; k < n; k++) HS.frame(1 / 20); };
      chay(150); ar.mode = "danh"; ar.m.hp = 1e9;
      for (const h of [...KI.HOI[quai], KI.PHA[2], KI.PHA[3], KI.ketCua(quai)]) for (let j = 0; j < h.nhip.length; j++) for (const trung of [false, true]) {
        ar.mode = "danh"; ar.b.hp = ar.b.max; ar.m.hp = 1e9; ar.tu.dat(h.id, j); let k = 0, ma = ar.tu.hoi, hongR = false;
        while (k++ < 400 && ar.tu.hoi === ma && ar.tu.j === j) {
          const t = ar.tu; if (t.gd === "qte" && trung) { const q = t.Q; if (q.type === "hold") ar.press(t.k); else if (q.type === "mash") ar.press(t.k); else if (t.toBeat <= .03) ar.press(t.k); }
          HS.frame(1 / 20); if (!trung && t.gd === "truot") hongR = true; else if (hongR) break; if (ar.mode !== "danh") break;
        }
        if (k >= 400) loi.push(`${quai} ${h.id}[${j}] ${trung ? "trung" : "truot"}: khong het nhip`);
      }
      xong.push(quai);
    } catch (e) { loi.push(quai + " " + (HS.ar && HS.ar.tu && HS.ar.tu.hoi && HS.ar.tu.hoi.id + "[" + HS.ar.tu.j + "] ") + e.stack.split("\n").slice(0, 3).join(" | ")); }
  }
  localStorage.clear(); Object.assign(localStorage, luu);
  return { xong, loi };
};
/** freeze for screenshots: build beat j of act id, hit it, then run until `giay` seconds after the hit (giay < 0: while waiting for input) */
window.XEM = function (quai, id, j = 0, giay = 0) {
  const HS = window.HS; window.HS_TEST = 1; window.requestAnimationFrame = () => 0;
  if (!HS.ar || HS.ar.quai !== quai || !HS.ar.tu) {
    for (const D of Object.values(HS.HT.DUONG)) { HS.store.set(D.xong, String(D.chuong.length)); const i = D.chuong.findIndex(c => c.quai === quai); if (i >= 0) { HS.store.set("hanh.vai", D.id); HS.store.set("hanh.tu", "1"); HS.store.set(D.chon, String(i)); HS.chonTran("hanh"); HS.batDauTd(); HS.xongPhim(); for (let k = 0; k < 150; k++) HS.frame(1 / 20); break; } }
  }
  const ar = HS.ar; ar.mode = "danh"; ar.m.hp = 1e9; ar.b.hp = ar.b.max; ar.tu.dat(id, j); let k = 0;
  while (k++ < 300 && ar.tu.gd !== "qte") HS.frame(1 / 30);
  if (giay < 0) { for (let n = 0; n < 20; n++) HS.frame(1 / 30); return ar.tu.gd; }
  const q = ar.tu.Q; let c = 0; while (ar.tu.gd === "qte" && c++ < 300) { if (q.type === "tap") { if (ar.tu.toBeat <= .03) ar.press(ar.tu.k); } else ar.press(ar.tu.k); HS.frame(1 / 30); }
  k = 0; while (ar.tu.gd === "trung" && ar.tu.t < giay && k++ < 900) HS.frame(1 / 30); return ar.tu.gd + " " + ar.tu.t.toFixed(2);
};
/** contact sheet for visual review: muc = [[quai, idHoi, beat, seconds, caption]], one frozen frame per cell, overlaid on the page (click to dismiss) */
window.TAM = function (muc, cot = 4) {
  const W = innerWidth, H = innerHeight, w = W / cot | 0, h = w * H / W | 0, to = document.getElementById("tam") || document.body.appendChild(document.createElement("canvas")), nguon = [...document.querySelectorAll("canvas")].filter(c => c !== to), loi = [];
  to.id = "tam"; to.width = W; to.height = h * Math.ceil(muc.length / cot); to.style.cssText = "position:fixed;left:0;top:0;z-index:99999;background:#000;width:" + W + "px"; to.onclick = () => to.remove();
  const g = to.getContext("2d"); g.font = "bold 13px sans-serif";
  muc.forEach(([q, id, j, giay, chu], i) => { const x = i % cot * w, y = (i / cot | 0) * h; try { window.XEM(q, id, j, giay); window.HS.frame(1 / 60); for (const c of nguon) if (c.width && c.offsetParent !== null) g.drawImage(c, x, y, w, h); } catch (e) { loi.push(q + " " + id + ": " + e.message); } g.fillStyle = "#000a"; g.fillRect(x, y, w, 16); g.fillStyle = "#fff"; g.fillText(chu || q + " " + id + " " + j, x + 3, y + 12); });
  return loi;
};
