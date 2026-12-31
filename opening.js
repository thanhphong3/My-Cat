/* First launch: the "Tap to start" screen, the story opening film (data/opening.mp4, built with blender3d/opening2.py), then the first chapter is introduced on the chapter select.
   Returning players don't see it. store "ftue": "" film not seen, "1" seen and introducing the first chapter, "2" entered the first chapter, "3" onboarding done. */
(function (root) {
  "use strict";
  const FILE = "data/opening.mp4", LENGTHS = 70;
  /* subtitles by film second */
  const LINES_ = [[.8, 6.1, "Ngày xưa, mặt trời là một hạt sao."], [6.8, 13.7, "Đêm đêm, mười hai con giáp chuyền tay nhau ủ nó, để sáng ra trời lại sáng."],
    [14.5, 19.7, "Cho tới một đêm Trung Thu, có kẻ giữ trời lại."], [20.5, 28.6, "Thiên Lôi kéo cả đạo quân trời xuống đòi lại bình minh."], [29.3, 35.3, "Một con cọp bước ra, chặn giữa cầu thang."],
    [45.9, 48.5, "Rồi chuông chùa đánh một tiếng."], [52, 56.7, "Hạt sao rơi xuống, vỡ làm tám. Thời gian cũng vỡ theo."],
    [57.4, 62.2, "Mười hai con giáp bị đày xuống trần, mỗi con mang theo một lỗi của mình."], [63.4, 66.9, "Đêm đầu tiên thuộc về Tý."]];
  const TITLE_TIME = [67.3, 69.6];      // the title appears with the final drum beat
  const neverPlayed = store => { try { return !Object.keys(localStorage).some(k => k.startsWith("starSeed.") && !/^starSeed\.(sleep|sound|hard|option\.|gfxAuto)/.test(k)); } catch { return !store.get("learned"); } };

  /** env: { store, T, lang(), setLang(k), unmute(), sound(), rush() } */
  function intro2(env) {
    const { store, T } = env, el = (t, c, wording) => { const e = document.createElement(t); if (c) e.className = c; if (wording) e.textContent = wording; return e; };
    const o = el("div"), slam = el("button", "slantButton light md-slam"), v = el("video"), backdrop = el("div", "md-backdrop"), p = el("p", "md-lines"), tassel = el("div", "md-tassel"), startBtn = el("div", "md-slot_"), crack = el("button", "slantButton primary md-crack"), sleep = el("div", "md-sleep"), name_ = el("h1");
    o.id = "opening"; v.src = FILE; v.preload = "auto"; v.playsInline = true; v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; p.setAttribute("aria-live", "polite");
    const drawText = () => { name_.textContent = tassel.textContent = env.lang() === "vi" ? "Hạt Sao" : "Star Seed"; crack.textContent = T("Chạm để bắt đầu"); slam.textContent = T("Bỏ qua"); for (const b of sleep.children) b.setAttribute("aria-pressed", String(b.lang === env.lang())); };
    for (const [k, t] of [["en", "English"], ["vi", "Tiếng Việt"]]) { const b = el("button", "slantButton light", t); b.lang = k; b.onclick = () => { env.setLang(k); drawText(); }; sleep.append(b); }
    startBtn.append(name_, crack, sleep); o.append(v, backdrop, p, tassel, startBtn, slam); document.body.append(o); drawText();
    let t0 = 0, ball2 = -1, expire = false, price = false, stopTime = 0, raf = 0;
    const finale = skip => {
      if (expire) return; expire = true; cancelAnimationFrame(raf); clearInterval(halt_); document.removeEventListener("visibilitychange", hide); v.pause(); store.set("ftue", skip ? "3" : "1"); HOpening.pose_ = false; o.classList.add("tan"); setTimeout(() => o.remove(), 700); env.rush();
    };
    const nowTime = () => price ? (performance.now() - t0) / 1000 : v.currentTime;
    const drawCmd = () => { if (expire) return; const t = nowTime(), i = LINES_.findIndex(([a, b]) => t >= a && t < b); if (i !== ball2) { ball2 = i; p.classList.toggle("co", i >= 0); if (i >= 0) p.textContent = T(LINES_[i][2]); } tassel.classList.toggle("co", t >= TITLE_TIME[0] && t < TITLE_TIME[1]); if (price && t >= LENGTHS) finale(); };
    let halt_ = 0;
    /* if the film can't be opened, still tell it in text over the painting background, on the same timings */
    const tellText = () => { if (price || expire) return; price = true; t0 = performance.now(); v.remove(); o.classList.add("hard"); };
    const hide = () => { if (document.hidden) { v.pause(); stopTime = performance.now(); } else { if (price) t0 += performance.now() - stopTime; else v.play().catch(() => {}); } };
    crack.onclick = () => {
      env.unmute(); startBtn.remove(); o.classList.add("move_"); v.muted = !env.sound(); halt_ = setInterval(drawCmd, 100); document.addEventListener("visibilitychange", hide);
      v.addEventListener("ended", () => finale());
      slam.onclick = () => finale(true); v.addEventListener("error", tellText);
      if (v.error) tellText(); else v.play().catch(() => { v.muted = true; v.play().catch(tellText); });
    };
    HOpening.pose_ = true; crack.focus({ preventScroll: true });
    return { finale };
  }

  const HOpening = { intro2, neverPlayed, LINES_, LENGTHS, pose_: false }; root.HOpening = HOpening;
})(window);
