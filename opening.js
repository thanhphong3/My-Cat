/* First launch: the "Tap to start" screen, the story opening film (data/opening.mp4, built with blender3d/opening2.py), then the first chapter is introduced on the chapter select.
   Returning players don't see it. store "ftue": "" film not seen, "1" seen and introducing the first chapter, "2" entered the first chapter, "3" onboarding done. */
(function (root) {
  "use strict";
  const TEP = "data/opening.mp4", DAI = 70;
  /* subtitles by film second */
  const LOI = [[.8, 6.1, "Ngày xưa, mặt trời là một hạt sao."], [6.8, 13.7, "Đêm đêm, mười hai con giáp chuyền tay nhau ủ nó, để sáng ra trời lại sáng."],
    [14.5, 19.7, "Cho tới một đêm Trung Thu, có kẻ giữ trời lại."], [20.5, 28.6, "Thiên Lôi kéo cả đạo quân trời xuống đòi lại bình minh."], [29.3, 35.3, "Một con cọp bước ra, chặn giữa cầu thang."],
    [45.9, 48.5, "Rồi chuông chùa đánh một tiếng."], [52, 56.7, "Hạt sao rơi xuống, vỡ làm tám. Thời gian cũng vỡ theo."],
    [57.4, 62.2, "Mười hai con giáp bị đày xuống trần, mỗi con mang theo một lỗi của mình."], [63.4, 66.9, "Đêm đầu tiên thuộc về Tý."]];
  const TUA = [67.3, 69.6];      // the title appears with the final drum beat
  const chuaChoi = store => { try { return !Object.keys(localStorage).some(k => k.startsWith("hatsao.") && !/^hatsao\.(ngu|tieng|kho|cai\.|hinhtu)/.test(k)); } catch { return !store.get("dahoc"); } };

  /** env: { store, T, lang(), doiNgu(k), batTieng(), tieng(), xong() } */
  function mo(env) {
    const { store, T } = env, el = (t, c, chu) => { const e = document.createElement(t); if (c) e.className = c; if (chu) e.textContent = chu; return e; };
    const o = el("div"), bo = el("button", "xien nhe md-bo"), v = el("video"), nen = el("div", "md-nen"), p = el("p", "md-loi"), tua = el("div", "md-tua"), batDau = el("div", "md-cho"), nut = el("button", "xien chinh md-nut"), ngu = el("div", "md-ngu"), ten = el("h1");
    o.id = "modau"; v.src = TEP; v.preload = "auto"; v.playsInline = true; v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; p.setAttribute("aria-live", "polite");
    const veChu = () => { ten.textContent = tua.textContent = env.lang() === "vi" ? "Hạt Sao" : "Star Seed"; nut.textContent = T("Chạm để bắt đầu"); bo.textContent = T("Bỏ qua"); for (const b of ngu.children) b.setAttribute("aria-pressed", String(b.lang === env.lang())); };
    for (const [k, t] of [["en", "English"], ["vi", "Tiếng Việt"]]) { const b = el("button", "xien nhe", t); b.lang = k; b.onclick = () => { env.doiNgu(k); veChu(); }; ngu.append(b); }
    batDau.append(ten, nut, ngu); o.append(v, nen, p, tua, batDau, bo); document.body.append(o); veChu();
    let t0 = 0, cau = -1, het = false, gia = false, dungLuc = 0, raf = 0;
    const ket = boQua => {
      if (het) return; het = true; cancelAnimationFrame(raf); clearInterval(dong); document.removeEventListener("visibilitychange", an); v.pause(); store.set("ftue", boQua ? "3" : "1"); HMoDau.dang = false; o.classList.add("tan"); setTimeout(() => o.remove(), 700); env.xong();
    };
    const bayGio = () => gia ? (performance.now() - t0) / 1000 : v.currentTime;
    const ve = () => { if (het) return; const t = bayGio(), i = LOI.findIndex(([a, b]) => t >= a && t < b); if (i !== cau) { cau = i; p.classList.toggle("co", i >= 0); if (i >= 0) p.textContent = T(LOI[i][2]); } tua.classList.toggle("co", t >= TUA[0] && t < TUA[1]); if (gia && t >= DAI) ket(); };
    let dong = 0;
    /* if the film can't be opened, still tell it in text over the painting background, on the same timings */
    const keChu = () => { if (gia || het) return; gia = true; t0 = performance.now(); v.remove(); o.classList.add("kho"); };
    const an = () => { if (document.hidden) { v.pause(); dungLuc = performance.now(); } else { if (gia) t0 += performance.now() - dungLuc; else v.play().catch(() => {}); } };
    nut.onclick = () => {
      env.batTieng(); batDau.remove(); o.classList.add("chieu"); v.muted = !env.tieng(); dong = setInterval(ve, 100); document.addEventListener("visibilitychange", an);
      v.addEventListener("ended", () => ket());
      bo.onclick = () => ket(true); v.addEventListener("error", keChu);
      if (v.error) keChu(); else v.play().catch(() => { v.muted = true; v.play().catch(keChu); });
    };
    HMoDau.dang = true; nut.focus({ preventScroll: true });
    return { ket };
  }

  const HMoDau = { mo, chuaChoi, LOI, DAI, dang: false }; root.HMoDau = HMoDau;
})(window);
