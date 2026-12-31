/* Runs inside the web page (paste into the console or load with a script tag): builds every scene of every cinematic script, both hit and miss, to catch errors. window.CHECK_SCRIPTS(["dieu", …]) */
window.CHECK_SCRIPTS = async function (MOVES) {
  const saved = { ...localStorage }; const HS = window.HS, KI = window.HAutorun, ZOD = window.HZodiac2, lines = [], rush = []; window.HS_TEST = 1;
  for (const D of Object.values(HS.JOURNEY.ROADS)) HS.store.set(D.rush, String(D.bell.length));
  for (const D of Object.values(HS.JOURNEY.ROADS)) for (let i = 0; i < D.bell.length; i++) {
    const foe = D.bell[i].foe; if (!KI.SCRIPTS[foe] || (MOVES && !MOVES.includes(foe))) continue;
    try {
      HS.store.set("journey.role_", D.id); HS.store.set("journey.autoPlay", "1"); HS.store.set(D.choose, String(i)); HS.selectFight("journey"); HS.skipFilm(); HS.startAuto(); HS.endFilm();
      const ar = HS.ar; if (ar.foe !== foe || !ar.autoPlay) { lines.push(foe + ": could not enter the fight (" + ar.foe + ")"); continue; }
      const burn = n => { for (let k = 0; k < n; k++) HS.frame(1 / 20); };
      burn(150); ar.mode = "strike_"; ar.m.hp = 1e9;
      for (const h of [...KI.ACTS[foe], KI.PHASES[2], KI.PHASES[3], KI.finaleCrab(foe)]) for (let j = 0; j < h.beat2.length; j++) for (const isHit of [false, true]) {
        ar.mode = "strike_"; ar.b.hp = ar.b.max; ar.m.hp = 1e9; ar.autoPlay.earned2(h.id, j); let k = 0, vertMap = ar.autoPlay.hoi, failedR = false;
        while (k++ < 400 && ar.autoPlay.hoi === vertMap && ar.autoPlay.j === j) {
          const t = ar.autoPlay; if (t.period === "qte" && isHit) { const q = t.Q; if (q.type === "hold") ar.press(t.k); else if (q.type === "mash") ar.press(t.k); else if (t.toBeat <= .03) ar.press(t.k); }
          HS.frame(1 / 20); if (!isHit && t.period === "missed") failedR = true; else if (failedR) break; if (ar.mode !== "strike_") break;
        }
        if (k >= 400) lines.push(`${foe} ${h.id}[${j}] ${isHit ? "isHit" : "missed"}: beats not used up`);
      }
      rush.push(foe);
    } catch (e) { lines.push(foe + " " + (HS.ar && HS.ar.autoPlay && HS.ar.autoPlay.hoi && HS.ar.autoPlay.hoi.id + "[" + HS.ar.autoPlay.j + "] ") + e.stack.split("\n").slice(0, 3).join(" | ")); }
  }
  localStorage.clear(); Object.assign(localStorage, saved);
  return { rush, lines };
};
/** freeze for screenshots: build beat j of act id, hit it, then run until `paper` seconds after the hit (paper < 0: while waiting for input) */
window.PREVIEW = function (foe, id, j = 0, paper = 0) {
  const HS = window.HS; window.HS_TEST = 1; window.requestAnimationFrame = () => 0;
  if (!HS.ar || HS.ar.foe !== foe || !HS.ar.autoPlay) {
    for (const D of Object.values(HS.JOURNEY.ROADS)) { HS.store.set(D.rush, String(D.bell.length)); const i = D.bell.findIndex(c => c.foe === foe); if (i >= 0) { HS.store.set("journey.role_", D.id); HS.store.set("journey.autoPlay", "1"); HS.store.set(D.choose, String(i)); HS.selectFight("journey"); HS.startAuto(); HS.endFilm(); for (let k = 0; k < 150; k++) HS.frame(1 / 20); break; } }
  }
  const ar = HS.ar; ar.mode = "strike_"; ar.m.hp = 1e9; ar.b.hp = ar.b.max; ar.autoPlay.earned2(id, j); let k = 0;
  while (k++ < 300 && ar.autoPlay.period !== "qte") HS.frame(1 / 30);
  if (paper < 0) { for (let n = 0; n < 20; n++) HS.frame(1 / 30); return ar.autoPlay.period; }
  const q = ar.autoPlay.Q; let c = 0; while (ar.autoPlay.period === "qte" && c++ < 300) { if (q.type === "tap") { if (ar.autoPlay.toBeat <= .03) ar.press(ar.autoPlay.k); } else ar.press(ar.autoPlay.k); HS.frame(1 / 30); }
  k = 0; while (ar.autoPlay.period === "isHit" && ar.autoPlay.t < paper && k++ < 900) HS.frame(1 / 30); return ar.autoPlay.period + " " + ar.autoPlay.t.toFixed(2);
};
/** contact sheet for visual review: difficulty = [[foe, idHoi, beat, seconds, caption]], one frozen frame per cell, overlaid on the page (click to dismiss) */
window.GALLERY = function (difficulty, column = 4) {
  const W = innerWidth, H = innerHeight, w = W / column | 0, h = w * H / W | 0, to = document.getElementById("plane_") || document.body.appendChild(document.createElement("canvas")), sources_ = [...document.querySelectorAll("canvas")].filter(c => c !== to), lines = [];
  to.id = "plane_"; to.width = W; to.height = h * Math.ceil(difficulty.length / column); to.style.cssText = "position:fixed;left:0;top:0;z-index:99999;background:#000;width:" + W + "px"; to.onclick = () => to.remove();
  const g = to.getContext("2d"); g.font = "bold 13px sans-serif";
  difficulty.forEach(([q, id, j, paper, wording], i) => { const x = i % column * w, y = (i / column | 0) * h; try { window.PREVIEW(q, id, j, paper); window.HS.frame(1 / 60); for (const c of sources_) if (c.width && c.offsetParent !== null) g.drawImage(c, x, y, w, h); } catch (e) { lines.push(q + " " + id + ": " + e.message); } g.fillStyle = "#000a"; g.fillRect(x, y, w, 16); g.fillStyle = "#fff"; g.fillText(wording || q + " " + id + " " + j, x + 3, y + 12); });
  return lines;
};
