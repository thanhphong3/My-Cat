/* Hạt Sao bản web: tải dữ liệu, vẽ phim + giao diện, âm thanh, điều khiển.
   Luật bấm nhịp: sim.js. Luật đánh tự do: tudo.js. Cảnh 3D thời gian thực: canh3d.js */
{
const D = window.HS_DATA, { Sim, LEVELS, lerpk, clamp } = window.HSim, $ = i => document.getElementById(i), CH = window.HChu, T = CH.t, SO = CH.so;
const MUC = "#0b0e1c", NGOC = "#3ff0c8", SANHO = "#ff7a6b", KIM = "#ffcf6a", KEM = "#fff1d6", TIM = "#e254e8", TRANG = "#ffffff";
const MAU = { J: NGOC, K: KIM, L: SANHO, U: "#b99bff" }, TOI = { J: "#1f8f7b", K: "#9c7c3a", L: "#9c4a42", U: "#5f45a8" }, TAU = Math.PI * 2;
const store = { get: k => { try { return localStorage.getItem("hatsao." + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem("hatsao." + k, v); } catch {} } };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
if (touch) document.body.classList.add("cham");
/* tran = chế độ + đối thủ: "cua", "rong", "lien" (tự do); "nhip" (tự chạy, Giáp Uyên), "rongtu" (tự chạy, Đăng Long), "lientu"; "lien" là Liên chiến, đánh lần lượt cả hai. Tự chạy đánh theo kịch bản điện ảnh trong kich.js; máy không mở được 3D thì "nhip" là phim dựng sẵn */
const { Arena, MOC, KIET, TUYET } = window.HTudo, NC = window.HNang, TT = window.HThanhTich, TRAN = {
  cua: { ten: "Giáp Uyên", phu: "Hộ thần đáy hồ", ta: "Cua đá già hơn cả hồ sen. Nhắm lõi sáng mà đánh." },
  rong: { ten: "Đăng Long", phu: "Rồng đèn lồng", ta: "Rồng kết từ đèn lồng bị bỏ quên. Đánh trả đèn lửa về phía nó." },
  lien: { ten: "Liên chiến", phu: "Hai trận trong một đêm", ta: "Giáp Uyên rồi tới Đăng Long. Giữa hai trận chỉ kịp hồi một phần máu." } };
CH.lang = store.get("ngu") === "vi" ? "vi" : "en"; let chang = 0;      // Liên chiến: 0 là trận với Giáp Uyên, 1 là trận với Đăng Long
const laLien = t => t.startsWith("lien"), ghep = (che, quai) => quai === "lien" ? che === "do" ? "lien" : "lientu" : che === "do" ? quai : quai === "cua" ? "nhip" : "rongtu", cheOf = t => t === "nhip" || t.endsWith("tu") ? "tu" : "do", quaiOf = t => laLien(t) ? chang ? "rong" : "cua" : t.startsWith("rong") ? "rong" : "cua", doiOf = t => laLien(t) ? "lien" : quaiOf(t), smN = () => td ? ar && ar.tu : sim;
let tran = ["cua", "rong", "nhip", "rongtu", "lien", "lientu"].includes(store.get("tran")) ? store.get("tran") : "cua", td = false, ar = null, view = null, no3d = false, dan = false; const phim3 = { x: 0, y: 0 }, giu = new Set();

/* ---------------------------------------------------------------- cài đặt và mảnh sao */
const CAI = { hinh: ["auto", "thap", "vua", "cao"], nhac: ["0", "1", "2", "3"], hieu: ["0", "1", "2", "3"], rung: ["0", "1", "2"], phim: ["0", "1"] }, MACDINH = { phim: "0", hinh: "auto", nhac: "3", hieu: "3", rung: reduce ? "0" : "2" }, cai = k => CAI[k].includes(store.get("cai." + k)) ? store.get("cai." + k) : MACDINH[k], TO = [0, .35, .7, 1];
const mucHinh = () => cai("hinh") !== "auto" ? cai("hinh") : ["thap", "vua", "cao"].includes(store.get("hinhtu")) ? store.get("hinhtu") : touch ? "vua" : "cao";
const cap = () => { try { return NC.chuan(JSON.parse(store.get("nangcap") || "{}")); } catch { return NC.chuan({}); } }, sao = () => Math.max(0, Math.floor(+store.get("sao") || 0)), themSao = n => { store.set("sao", sao() + n); return n; };
function apCai() { if (view) view.tuy({ rung: [0, .5, 1][cai("rung")], giam: reduce }); if (A.sfx) { A.sfx.gain.setTargetAtTime(TO[cai("hieu")], A.ctx.currentTime, .05); A.mus.gain.cancelScheduledValues(A.ctx.currentTime); A.mus.gain.setTargetAtTime(.85 * TO[cai("nhac")], A.ctx.currentTime, .05); } }

/* ---------------------------------------------------------------- tải dữ liệu */
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const raw = new Array(D.total), cache = new Map(), busy = new Set(); let loaded = 0, audioBytes = null, failed = false;
window.HS_PACK = (p, a) => a.forEach((s, i) => { raw[p * D.packSize + i] = s; });
window.HS_AUDIO = s => { audioBytes = unb64(s); taiTieng(); };
const load = src => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = no; document.body.append(e); });
const NEED = 4;                                       // đủ hình cho phần đầu là vào xem được, phần sau tải tiếp ở nền
/* phim dựng sẵn chỉ cần khi máy không mở được 3D, hoặc khi người chơi chọn xem cảnh hạt sao nở */
let tien3 = 0, phimTai = false; const canPhim = () => no3d || (cai("phim") === "1" && doiOf(tran) === "cua"), ready = () => no3d ? loaded >= NEED : view && (!canPhim() || loaded >= NEED);
async function load3d() {
  try { await get("https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"); tien3 = .35; tick(); await get("data/mohinh.js"); tien3 = .85; tick(); await new Promise(r => setTimeout(r, 30)); view = window.HCanh(window.THREE, $("ba"), window.HS_MODELS, mucHinh()); view.nghe = (n, v, rate) => { if (n === "sam") sam(v); else if (screen === "choi") once(n, .05, v, rate * (.97 + Math.random() * .06)); }; apCai(); fit(); record(); }
  catch (e) { console.warn("Không mở được cảnh 3D", e); no3d = true; tran = "nhip"; chang = 0; record(); }
}
const get = async src => { for (let t = 0; ; t++) try { return await load(src); } catch (e) { if (t === 2) throw e; await new Promise(r => setTimeout(r, 600)); } };
const tick = () => { const p = []; if (!no3d) p.push(view ? 1 : tien3); if (canPhim()) p.push(Math.min(NEED, loaded) / NEED); $("vao").textContent = ready() ? T("Vào trận") : failed ? T("Tải lỗi, bấm để thử lại") : CH.tai(Math.round(100 * p.reduce((a, b) => a + b, 0) / p.length)); $("vao").disabled = !ready() && !failed; };
async function taiPhim() {
  if (phimTai || !canPhim()) return; phimTai = true; const order = [3, 0, 1, 2]; for (let p = 4; p < D.packs; p++) order.push(p);
  try { for (const p of order) { await get(`data/canh_${p}.js`); loaded++; tick(); } } catch { failed = true; tick(); }
}
async function loadAll() { tick(); get("data/tieng.js").catch(() => {}); await load3d(); tick(); taiPhim(); }
async function decode(i) {
  if (i < 0 || i >= D.total || cache.has(i) || busy.has(i) || !raw[i] || busy.size > 5) return; busy.add(i);
  try { cache.set(i, await createImageBitmap(new Blob([unb64(raw[i])], { type: "image/webp" }))); } catch {} busy.delete(i);
}
function want(g, dir) {
  const c = Math.floor(g); for (let k = 0; k < 14; k++) decode(c + k * dir); decode(c - dir);
  if (cache.size > 44) for (const [k, b] of [...cache].sort((a, b) => Math.abs(b[0] - c) - Math.abs(a[0] - c)).slice(0, cache.size - 36)) { b.close(); cache.delete(k); }
}

/* ---------------------------------------------------------------- âm thanh */
const A = { ctx: null, buf: null, loops: {}, on: store.get("tieng") !== "0" };
async function audioStart() {
  if (A.ctx) { A.ctx.resume(); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext; A.ctx = new C(); A.master = A.ctx.createGain(); A.master.gain.value = A.on ? .9 : 0;
    const comp = A.ctx.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 5; comp.release.value = .18; A.master.connect(comp).connect(A.ctx.destination);
    A.sfx = A.ctx.createGain(); A.sfx.connect(A.master); A.sfx.gain.value = TO[cai("hieu")]; A.mus = A.ctx.createGain(); A.mus.gain.value = .85 * TO[cai("nhac")]; A.mus.connect(A.master); A.ctx.resume(); taoMua();
  } catch (e) { console.warn("Không bật được âm thanh", e); A.ctx = null; return; } taiTieng();
}
/** tệp tiếng tải ở nền: có thể vào trận trước, tiếng tới lúc nào thì bật lúc đó */
async function taiTieng() {
  if (!A.ctx || A.buf || A.dang || !audioBytes) return; A.dang = true;
  try {
    A.buf = await A.ctx.decodeAudioData(audioBytes.buffer.slice(0)); const t = A.ctx.currentTime + .08;
    for (const n of ["nhac_em", "nhac_danh", "nhac_gay", "nhac_rong", "ho_dem", "chuong_toi", "chuong_sang", "tuluc"]) {
      const [o, , L] = D.clips[n], s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf; s.loop = true; s.loopStart = o + .1; s.loopEnd = o + .1 + L; g.gain.value = 0;
      s.connect(g).connect(n.startsWith("nhac") ? A.mus : A.sfx); s.start(t, o + .1); A.loops[n] = { s, g };
    }
  } catch (e) { console.warn("Không bật được âm thanh", e); }
}
function play(n, vol = 1, rate = 1, bus = "sfx") {
  if (!A.buf || !D.clips[n]) return; const [o, d] = D.clips[n], s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(A[bus]); s.start(0, o, d); live.add(s); s.onended = () => live.delete(s); return { s, g };
}
/** mưa và sấm được tổng hợp từ tiếng ồn, không cần tệp âm thanh */
function taoMua() {
  const x = A.ctx, n = x.sampleRate * 3, b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; A.on_ = b;
  const s = x.createBufferSource(), hp = x.createBiquadFilter(), lp = x.createBiquadFilter(); s.buffer = b; s.loop = true; hp.type = "highpass"; hp.frequency.value = 700; lp.type = "lowpass"; lp.frequency.value = 5200; A.mua = x.createGain(); A.mua.gain.value = 0; s.connect(hp).connect(lp).connect(A.mua).connect(A.sfx); s.start();
}
function sam(v = 1) {
  if (!A.on_ || screen !== "choi") return; const x = A.ctx, t = x.currentTime + .08 + Math.random() * .5, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = A.on_; s.playbackRate.value = .5 + Math.random() * .2; f.type = "lowpass"; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(70, t + 2.2);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.75 * v, t + .03); g.gain.exponentialRampToValueAtTime(.25 * v, t + .35); g.gain.linearRampToValueAtTime(.38 * v, t + .6); g.gain.exponentialRampToValueAtTime(.001, t + 2.8); s.connect(f).connect(g).connect(A.sfx); s.start(t, Math.random()); s.stop(t + 3);
}
const live = new Set(), film = new Set();
const level = (n, v, k = .25) => { const l = A.loops[n]; if (l) l.g.gain.setTargetAtTime(v, A.ctx.currentTime, k); };
function duck(d = .45, t = .5) { if (!A.mus) return; const n = A.ctx.currentTime, g = A.mus.gain; g.cancelScheduledValues(n); const v = .85 * TO[cai("nhac")]; g.setTargetAtTime(v * (1 - d), n, .02); g.setTargetAtTime(v, n + .12, t); }
function setSound(on) { A.on = on; store.set("tieng", on ? "1" : "0"); if (A.master) A.master.gain.setTargetAtTime(on ? .9 : 0, A.ctx.currentTime, .03); $("song").setAttribute("d", on ? "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" : "M17 9.5l5 5M22 9.5l-5 5"); $("tieng").setAttribute("aria-label", T(on ? "Tắt âm thanh" : "Bật âm thanh")); }

/* ---------------------------------------------------------------- trạng thái */
let screen = "mo", now = 0, fx = [], shake = 0, punch = 0, flash = [0, TRANG], tapAt = -9, inited = false, dmgSeen = {}, lagHp = 1, lagBoss = 1, attract = 0;
const sim = new Sim(D, LEVELS[store.get("kho")] ? store.get("kho") : "thuong", on);
const add = (type, life, o = {}) => fx.push({ type, life, t: now, ...o });
function on(n, a, b) {
  if (n === "cross") {
    for (const [g, c] of D.cues) if (a <= g && g < b) { const p = play(c, 1); if (p) { film.add(p.s); const e = p.s.onended; p.s.onended = () => { film.delete(p.s); e(); }; } }
    for (const f in D.hits) { const h = D.hits[f]; if (a <= h.g && h.g < b) hitFx(f, h); }
    if (a <= D.mark.claw && D.mark.claw < b) { shake = 1; duck(.5, .7); }
  } else if (n === "prompt") {
    play("hien", .9); add("hien", .3); if (a.type === "tap" && !a.free && a.rate > .5 && sim.g > D.mark.boss) play("vaocham", .8); pads();
  } else if (n === "hit") {
    if (a.q.type === "tap") play("bam" + (sim.keys[a.i]), a.grade === "good" ? .7 : 1); if (a.grade === "perfect") play("hoanhao", .8);
    punch = a.grade === "perfect" ? 1 : .6; if (!a.q.free) flash = [reduce ? .10 : .26, TRANG]; add("ketqua", .95, { text: a.text, x: a.q.type === "tap" ? a.q.x : 0, y: a.q.type === "tap" ? a.q.y : 70, col: MAU[sim.keys[a.i]], ring: a.q.type === "tap", key: sim.keys[a.i] }); if (navigator.vibrate) navigator.vibrate(18); pads();
  } else if (n === "tap") { tapAt = now; play("nhan", .8, .8 + .9 * a); add("song", .36, { n: sim.taps0 }); punch = Math.max(punch, .25); if (navigator.vibrate) navigator.vibrate(8); }
  else if (n === "danger") play("baodong", .9);
  else if (n === "miss") { play("truot"); duck(.7, .8); shake = 1; flash = [reduce ? .15 : .42, SANHO]; add("truot", 1.1, { text: a.why, tru: a.q.free ? 0 : sim.L.dmg }); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); pads(); }
  else if (n === "rewind") { film.forEach(s => { try { s.stop(); } catch {} }); play("tualai"); dmgSeen = {}; fx = fx.filter(f => f.type !== "so" && f.type !== "truot"); }
  else if (n === "over") { play("thua"); setTimeout(() => showOver(), 500); }
  else if (n === "win") { showWin(); }
}
/* ---------------------------------------------------------------- trận tự do */
const lastS = {}; const once = (n, gap, vol, rate) => { if (now - (lastS[n] ?? -9) > gap) { lastS[n] = now; play(n, vol, rate); } };
const bao = (t, col, s = 54, y = null, l = 1.15) => { fx = fx.filter(f => f.type !== "bao"); add("bao", l, { text: t, col, s, y }); };
let soLan = 0, tenPha = [-9, 0]; const leSo = k => k === "tuyet" ? (Math.random() - .5) * 190 : (view && view.cam.ben < 0 ? -1 : 1) * (doc3 ? 40 + 16 * (soLan++ % 3) : 66 + 26 * (soLan++ % 3));      // số sát thương hiện chếch về phía boss, khỏi đè lên mèo
function onTd(n, d) {
  if (view) view.on(n, d); if (ar && ar.tu && onTu(n, d)) return; const isC = ar && ar.quai === "cua", rr = .94 + Math.random() * .12;
  if (n === "vung") once("cao" + Math.min(2, d), .05, .75, d === 3 ? .75 : rr); else if (n === "trung") { once(d.nang ? "trungnang" : "trung", .05, d.nang ? .9 : .7, rr); add("so3", .8, { ...d, dx: leSo(d.k) }); if (d.nang) { duck(.25, .2); lac(70, .35, .5); } }
  else if (n === "ne") { play("ne", .8, rr); hoc.ne += .26; } else if (n === "nechuan") { play("nechuan"); bao("NÉ CHUẨN! CÀO NGAY!", NGOC); duck(.6, .9); hoc.ne = 1; }
  else if (n === "phandon") { play("trungnang", 1, 1.35); play("hoanhao", .9); bao("PHẢN ĐÒN!", KIM, 76); duck(.6, .7); hoc.phan = 1; store.set("dahocphan", "1"); lac(160, .8, .8); } else if (n === "tram") { play("cao2", 1, .7); bao("TRẢM NGUYỆT!", KIM, 50); }
  else if (n === "noday") { play("hoanhao", .9, .75); bao("TUYỆT CHIÊU SẴN SÀNG!", MAU.U, 48); pads(); }
  else if (n === "tuyet") { fx = []; play("tuongtia", 1, .7); play("hien", 1, .7); duck(.8, 2.6); store.set("dahoctuyet", "1"); pads(); lac(300, .2, .6); } else if (n === "tuyetxa") play("dap", .5, .8); else if (n === "tuyetno") { play("songda", 1, .65); play("thaden", .9); play("trungnang", 1, .55); lac(500, 1, 1); if (navigator.vibrate) navigator.vibrate([90, 40, 140]); }
  else if (n === "hoano") { play("nosen", .7, 1.35); fx = fx.filter(f => f.type !== "bao2"); add("bao2", 2.4, { text: "SEN HỒI MÁU ĐÃ NỞ", col: NGOC, s: 26 }); } else if (n === "hoimau") { play("hoanhao", .7, 1.25); add("so3", 1, { ...d, z: 1.6, dmg: "+" + d.v, nang: true, col: NGOC, dx: 0 }); }
  else if (n === "loc") { play("laotoi", .9, .65); play("canhbao", .6); } else if (n === "xoayven") { play("tuongtia", .9, .8); play("canhbao", .6); } else if (n === "nhay") play("nhay", .7, d === 2 ? 1.2 : 1); else if (n === "dap") once("dap", .1, .6); else if (n === "buoc") once("buoc", .06, .5, rr);
  else if (n === "ban") { play("ban", d ? 1 : .55, d ? .75 : 1.15 * rr); if (d) { bao("CHƯỞNG SEN!", NGOC, 46); hoc.chuong = 1; } } else if (n === "day") play("hien", .9);
  else if (n === "dau") { play("dau"); flash = [reduce ? .12 : .32, SANHO]; duck(.5, .5); lac(180, .9, .6); if (navigator.vibrate) navigator.vibrate(50); }
  else if (n === "no") { if (d.src === "gai") once("nosen", .08, .7, rr); else if (d.src === "sao") once("songda", .15, .5, 1.3 * rr); else if (d.src === "muaden") once("denno", .06, .8, rr); else if (d.src !== "den") play("songda"); } else if (n === "song") once("damda", .2, .7); else if (n === "quet") play("quet"); else if (n === "tia") { play("chop" in D.clips ? "chop" : "trungnang", .7, .6); }
  else if (n === "denno") once("denno", .08, .9, rr); else if (n === "phan") { play("hoanhao", .7); bao("ĐÁNH TRẢ!", KIM, 44); } else if (n === "thaden1") once("canhbao", .1, .4, 1.2);
  else if (n === "choang") { play("choang"); bao("CHOÁNG! DỒN ĐÒN!", KIM); } else if (n === "pha") { play(isC ? "gamcua" : "gamrong"); tenPha = [now, d]; fx = fx.filter(f => f.type !== "bao"); lac(400, .6, .9); duck(.4, .6); }
  else if (n === "quai") { if (d === "dam" || d === "quet") once("canhbao", .2, .55); else if (d === "tia") play("tuongtia", .8); else if (d === "gai" || d === "nhay") once("choang", .3, .5, 1.3); else if (d === "mua") { play(isC ? "gamcua" : "gamrong", .7, 1.15); once("canhbao", .2, .5); } }
  else if (n === "laoven") { play("canhbao", .6); play("gamrong", .5, 1.25); } else if (n === "lao") play("laotoi"); else if (n === "luaven") play("tuongtia", .7, 1.1); else if (n === "lua") play("phunlua"); else if (n === "vong") { play("laotoi", .8, .8); play("canhbao", .6); } else if (n === "nhaylen") play("damda", .9, .8);
  else if (n === "kiet") { fx = fx.filter(f => f.type !== "bao2"); play("trungnang", 1, .7); play("choang"); flash = [reduce ? .2 : .6, TRANG]; bao("KẾT LIỄU!", KIM, 84); duck(.8, 1.2); }
  else if (n === "ket") { play(isC ? "gamcua" : "gamrong"); flash = [reduce ? .3 : .8, TRANG]; fx = []; giu.clear(); pads(); }
  else if (n === "over") { play("thua"); setTimeout(showOver, 1100); } else if (n === "win") { if (laLien(tran) && !chang) { noiT = now; fx = []; pads(); play("thang", .7); duck(.5, 1); } else showWin(); }
}
/** tự chạy: ít chữ, ít chớp; âm thanh của từng cú đánh do cảnh dàn sẵn gọi */
function onTu(n, d) {
  if (n === "don") { once(d.nang ? "trungnang" : "trung", .04, [.6, .8, 1][d.nang], [1.1, 1, .8][d.nang] * (.95 + Math.random() * .1)); if (d.nang) { duck(.2 + .15 * d.nang, .3); lac(90 * d.nang, .4 * d.nang, .5); if (navigator.vibrate) navigator.vibrate(12 * d.nang); } }
  else if (n === "prompt") { play("hien", .8); if (d.q.type === "tap") play("vaocham", .6); hoc.tu = d.i > 3 ? 1 : 0; pads(); }
  else if (n === "tuhit") { const q = d.q; if (q.type === "tap") play("bam" + d.key); if (d.grade === "perfect") play("hoanhao", .7); add("ketqua", .7, { text: d.text, x: 0, y: 0, col: { perfect: KIM, great: NGOC, good: KEM }[d.grade], ring: q.type === "tap", key: d.key }); if (navigator.vibrate) navigator.vibrate(18); pads(); }
  else if (n === "tumiss") { play("truot"); duck(.6, .6); add("truot", .9, { text: d.why, tru: 0 }); pads(); }
  else if (n === "dau") { play("dau"); flash = [reduce ? .06 : .16, SANHO]; duck(.5, .5); lac(180, .9, .6); if (navigator.vibrate) navigator.vibrate(50); }
  else if (n === "pha") { duck(.4, .8); lac(400, .6, .9); } else if (n === "noday") { play("hoanhao", .7, .75); pads(); } else return n === "hoi" || n === "thuctinh" || n === "phaket"; return true;
}
const hoc = { di: 0, cao: 0, ne: 0, chuong: 0, phan: 0 };
/** Liên chiến: xong trận đầu thì nghỉ một nhịp rồi vào thẳng trận sau, mang theo máu, nộ và điểm */
let noiT = 0; const NOI = 4.2; function noiTran() { const cu = ar; chang = 1; batDauTd(); ar.noi(cu); lagHp = ar.m.hp / ar.m.max; }
function batDauTd() { tenPha = [-9, 0]; ar = new Arena(quaiOf(tran), muc(), LEVELS[muc()], onTd, Math.random, cheOf(tran) === "tu", cap()); daThuong = false; td = true; dan = false; fx = []; lagHp = lagBoss = 1; flash = [.9, MUC]; giu.clear(); phim3.x = phim3.y = 0; if (store.get("dahoc")) hoc.di = hoc.cao = hoc.ne = hoc.chuong = 1; view.reset(); go("choi"); play(quaiOf(tran) === "cua" ? "gamcua" : "gamrong", .9); }
const muc = () => LEVELS[store.get("kho")] ? store.get("kho") : sim.levelId;
function dieuKhien() {
  let x = phim3.x + tay.x, y = phim3.y + tay.y; if (giu.has("KeyA") || giu.has("ArrowLeft")) x--; if (giu.has("KeyD") || giu.has("ArrowRight")) x++; if (giu.has("KeyW") || giu.has("ArrowUp")) y++; if (giu.has("KeyS") || giu.has("ArrowDown")) y--; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l > .2) hoc.di += 1 / 90;
  const a = view.yaw, cx = Math.cos(a), sx = Math.sin(a); return { x: cx * y + sx * x, y: sx * y - cx * x };
}
let duTruoc = false; const duNo = () => td && !!ar && ar.mode === "danh" && ar.m.no >= 100;
let ngheo = 0, prS = 1.5, veLai = false, daThuong = false;
function frameTd(dt) {
  if (screen === "choi" && ar.mode === "win") { if (now - noiT > NOI) { noiTran(); return; } view.frame(dt, ar, "noi"); }
  else if (screen === "choi") { if (giu.has("KeyQ")) view.orbit(2.4 * dt); if (giu.has("KeyE")) view.orbit(-2.4 * dt); if (tay.rx) view.orbit(-2.6 * tay.rx * dt); const i = dieuKhien(); for (let r = dt; r > 1e-6 && td; r -= 1 / 120) ar.step(Math.min(r, 1 / 120), i); if (!td) return; if (duNo() !== duTruoc) pads(); view.frame(dt, ar, ""); if (view.flash.a) { flash = [Math.min(reduce ? .4 : 1, view.flash.a), TRANG]; view.flash.a = 0; } }
  else if (screen === "thang") view.frame(dt, ar, "thang"); else if (screen === "thua") view.frame(dt, ar, ""); else if (veLai) { veLai = false; view.frame(1e-4, ar, ""); }
}
/** máy yếu thì giảm độ nét cho khỏi giật */
function doNet(ms) {
  if (!view || document.hidden || !((td && screen === "choi") || (screen === "mo" && audioBytes))) return; ngheo = ngheo * .97 + Math.min(60, ms) * .03; if (ngheo < 23) return; ngheo = 12; const h = mucHinh();
  if (cai("hinh") === "auto" && h === "cao") { store.set("hinhtu", "vua"); view.mucDo("vua"); } else if (prS > 1) { prS = Math.max(1, prS - .25); fit(); } else if (cai("hinh") === "auto" && h === "vua") { store.set("hinhtu", "thap"); view.mucDo("thap"); } else if (prS > .7) { prS = Math.max(.7, prS - .15); fit(); }
}
function hitFx(f, h) { shake = Math.max(shake, f === "243" ? 1.4 : .5); duck(f === "243" ? .75 : .4, f === "243" ? 1.2 : .3); const base = { 126: 1280, 135: 1640, 144: 2350, 154: 4120, 243: 38888 }[f], v = Math.round(base * sim.power); add("so", .95, { v: SO(v), h, big: f === "243", crit: f === "243" || f === "154" }); }

/* ---------------------------------------------------------------- vẽ giao diện: gốc toạ độ ở giữa, y hướng lên, khung 1280 x 720 */
const FC = $("phim").getContext("2d", { alpha: false }), HC = $("hud"), c = HC.getContext("2d"); let S = 1, K = 1, dayPx = 0;
function fit() { const r = HC.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); HC.width = Math.max(1, Math.round(r.width * d)); HC.height = Math.max(1, Math.round(r.height * d)); S = Math.max(HC.width / 1280, HC.height / 720); dayPx = 0; K = clamp(780 / r.width, 1, 1.75); if (view && r.width > 1) { view.size(r.width, r.height, Math.min(prS, devicePixelRatio || 1)); veLai = true; } }
new ResizeObserver(fit).observe(HC);
const out3 = u => 1 - (1 - clamp(u)) ** 3, smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); }, pop = u => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
const al = a => { c.globalAlpha = clamp(a * GA); }; let GA = 1;
const poly = (pts, col, a = 1) => { if (a <= .004) return; al(a); c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, -y) : c.moveTo(x, -y)); c.closePath(); c.fill(); };
const bar = (x, y, w, h, col, a = 1, s = .45) => { if (w > .5) poly([[x, y], [x + w, y], [x + w + h * s, y + h], [x + h * s, y + h]], col, a); };
const disc = (x, y, r, col, a = 1) => { al(a); c.fillStyle = col; c.beginPath(); c.arc(x, -y, Math.max(0, r), 0, TAU); c.fill(); };
const ring = (x, y, r, w, col, a = 1, u = 1) => { if (a <= .004 || r <= 0 || u <= 0) return; al(a); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "butt"; c.beginPath(); c.arc(x, -y, r, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.stroke(); };
const petal = (x, y, L, w, r0, rot, col, a = 1) => { al(a); c.fillStyle = col; c.save(); c.translate(x, -y); c.rotate(rot); c.beginPath(); c.moveTo(0, -r0); c.bezierCurveTo(w * 1.32, -r0 - L * .28, w * 1.2, -r0 - L * .66, 0, -r0 - L); c.bezierCurveTo(-w * 1.2, -r0 - L * .66, -w * 1.32, -r0 - L * .28, 0, -r0); c.fill(); c.restore(); };
const lotus = (x, y, r, col, a = 1, n = 8, rot = 0, w = .3, r0 = .42) => { for (let i = 0; i < n; i++) petal(x, y, r * (1 - r0), r * w, r * r0, rot + TAU * i / n, col, a); };
const text = (s, x, y, size, col, a = 1, { align = "center", out = 2.2, rot = 0 } = {}) => {
  if (a <= .004) return; s = T(s); al(a); c.save(); c.translate(x, -y); if (rot) c.rotate(-rot); c.font = `900 ${size}px "Be Vietnam Pro","Segoe UI Black","Segoe UI",system-ui,sans-serif`; c.textAlign = align; c.textBaseline = "middle"; c.lineJoin = "round";
  if (out) { c.strokeStyle = MUC; c.lineWidth = out * 2.4; c.strokeText(s, 0, out * .5); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
const at = (x, y, k, fn) => { c.save(); c.translate(x, -y); c.scale(k, k); c.translate(-x, y); fn(); c.restore(); };       // phóng to quanh một điểm neo (cho màn hình nhỏ)
const paw = (x, y, s, a = 1, rot = .5) => { c.save(); c.translate(x, -y); c.rotate(-rot); c.scale(s, s); al(a); for (const [k, col] of [[1.24, MUC], [1, KEM]]) { c.fillStyle = col; c.beginPath(); c.ellipse(0, 4, 13 * k, 10.5 * k, 0, 0, TAU); c.fill(); for (const [u, v] of [[-14, -8], [-5, -15], [5, -15], [14, -8]]) { c.beginPath(); c.arc(u, v, 5.2 * k, 0, TAU); c.fill(); } } c.restore(); };
function button(k, x, y, s, press = 0, a = 1, rot = 0) {
  s *= 1 - .14 * press; const m = MAU[k]; disc(x, y - 5 * s * (1 - press), 50 * s, MUC, a * .55);
  lotus(x, y, 74 * s, MUC, a, 8, rot + .39, .27); lotus(x, y, 69 * s, TOI[k], a, 8, rot + .39, .22); lotus(x, y, 66 * s, MUC, a, 8, rot, .28); lotus(x, y, 61 * s, m, a, 8, rot, .235);
  disc(x, y, 38 * s, MUC, a); disc(x, y, 34 * s, press > .5 ? m : "#1b2140", a); ring(x, y, 35.5 * s, 3 * s, m, a); text(k, x, y - 2 * s, 46 * s, press > .5 ? MUC : TRANG, a, { out: 0 });
}
const seeded = n => { let s = n * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
function focus(a, col) { if (reduce) a *= .5; const r = seeded(Math.floor(now * 12) + 1); for (let i = 0; i < 44; i++) { const t = TAU * (i + r()) / 44, q = 430 + 210 * r(), w = .006 + .014 * r(); poly([[q * Math.cos(t), q * .66 * Math.sin(t)], [900 * Math.cos(t - w), 700 * Math.sin(t - w)], [900 * Math.cos(t + w), 700 * Math.sin(t + w)]], col, a * (.10 + .24 * r())); } }
function panel(o) {
  const L = -640 + VX, R = 640 - VX, top = 296 - VY - (o.xuong || 0), vis = R - L, KP = Math.min(K, clamp(vis / 780, 1, 9)), WB = clamp((vis - 440 * KP - 20) / KP - 60, 190, 388); doc3 = o.td && vis < 760; dayThanh = 360 - VY - 250 * KP; { const p = 200 * KP * S; dayNut = 360 - VY - 200 * KP; if (doc3 && p !== dayPx) { dayPx = p; const b = HC.getBoundingClientRect(); document.body.style.setProperty("--day", Math.round(b.top + p * b.height / HC.height) + "px"); } } const WA = doc3 ? clamp((vis - 30) / KP - 176, 190, 302) : 302, WS = WA * .76; GA = o.a1 * (o.mo_ || 1);
  if (GA > 0) at(L, 360 - VY, KP, () => {
    const hurt = fx.some(f => f.type === "truot") || o.dau, x = L + 40 + (hurt ? (Math.random() - .5) * 8 : 0); let y = top; const h = o.hp / 100;
    if (o.no != null) { const d = o.no >= 1; ring(x + 34, y - 6, 54, 9, MUC, .85); ring(x + 34, y - 6, 54, 5.5, d ? Math.floor(now * 8) % 2 ? TRANG : MAU.U : TOI.U, 1, o.no); } lotus(x + 34, y - 6, 50, MUC, .9, 8, 0, .3, .3); lotus(x + 34, y - 6, 45, o.no >= 1 ? "#5a46a0" : "#28406a", 1, 8, o.no >= 1 ? now : 0, .25, .3); disc(x + 34, y - 6, 30, MUC);
    for (const s of [-1, 1]) { poly([[x + 34 + s * 5, y + 6], [x + 34 + s * 19, y + 21], [x + 34 + s * 21, y - 2]], "#2a2f4a"); if (h > 0 && !hurt) { disc(x + 34 + s * 9, y - 5, 5.4, NGOC); poly([[-1.3, -4], [1.3, -4], [1.3, 4], [-1.3, 4]].map(p => [x + 34 + s * 9 + p[0], y - 5 + p[1]]), MUC); } else bar(x + 34 + s * 9 - 5, y - 6, 10, 2.5, NGOC, 1, 0); }
    poly([[x + 31, y - 15], [x + 37, y - 15], [x + 34, y - 18.5]], SANHO);
    text("Mặc Liên", x + 94, y + 31, 25, KEM, 1, { align: "left" });
    bar(x + 88, y - 8, WA + 10, 20, MUC, .85); bar(x + 92, y - 5, WA * lagHp, 14, TRANG, .75); bar(x + 92, y - 5, WA * h, 14, h <= .4 && Math.floor(now * 6) % 2 ? SANHO : NGOC); bar(x + 95, y + 3, WA * h - 3, 5, TRANG, .3);
    if (o.sen != null) { const f = o.sen >= 35; bar(x + 74, y - 25, WS + 7, 12, MUC, .85); bar(x + 77, y - 23, WS * o.sen / 100, 8, f ? KIM : "#9c7c3a"); bar(x + 77 + WS * .35, y - 25, 3, 12, MUC); y -= 16; }
    text(SO(o.score), x + 94, y - 34, 24, KIM, 1, { align: "left" });
    if (o.streak > 1) text(CH.chuoi(o.streak), x + 396, y - 34, 20, KEM, 1, { align: "right" });
  });
  GA = o.a2 * (o.mo_ || 1);
  if (GA > 0) at(R, 360 - VY, KP, () => {
    const W = doc3 ? (vis - 70) / KP : WB, j = fx.some(f => f.type === "so" && now - f.t < .3) ? 1 : 0, x = R - (doc3 ? 30 : 44) - W + (Math.random() - .5) * 12 * j, y = top - (doc3 ? 108 : 0) + (Math.random() - .5) * 7 * j, h = o.boss; if (o.the != null) { bar(x - 14, y - 22, W + 8, 9, MUC, .85); bar(x - 12 + W * (1 - o.the), y - 20, W * o.the, 5, o.the > .8 ? TRANG : KIM); }
    text(o.ten, x + W + 2, y + 31, 25, KEM, 1, { align: "right" }); bar(x - 4, y - 8, W + 10, 20, MUC, .85); bar(x + W * (1 - lagBoss), y - 5, W * lagBoss, 14, TRANG, .8); bar(x + W * (1 - h), y - 5, W * h, 14, o.mau || TIM); bar(x + W * (1 - h) + 3, y + 3, W * h - 3, 5, TRANG, .28); for (const v of o.moc || [.25, .5, .75]) bar(x + W * (1 - v), y - 7, 3, 18, MUC);
  }); GA = 1;
}
const gonX = x => { const m = Math.max(0, 640 - VX - (doc3 ? 160 : 185)); return clamp(x, -m, m); };            // màn hẹp: kéo nút vào trong khung
function prompt() {
  const sm = smN(); if (!sm) return; const q = sm.Q, k = sm.key; if (!q || sm.mode !== "qte") return; const s0 = pop((sm.age + .04) / .2), vis = 2 * (640 - VX), scale = (doc3 ? Math.min(1.1, vis / 430) : K > 1 ? 1 + (K - 1) * .55 : 1) * (td && ar.tu ? .8 : 1), tu = td && ar.tu, px = tu ? 0 : gonX(q.x * (K > 1 ? .72 : 1)), py = tu ? tuY() : doc3 ? doc3Y : q.y + (K > 1 ? q.type === "mash" ? 62 : 28 : 0) + VY * .9, vua = (t, s) => doc3 ? Math.min(s, vuaKhung(t, s * scale, 30) / scale) : s;
  hot = { x: px, y: py, r: 120 * scale };
  at(px, py, scale, () => {
    if (q.type === "tap") {
      const e = sm.toBeat, tot = sm.lead, u = clamp(1 - e / tot), near = Math.abs(e) <= sm.L.great, s = s0 * 1.12, late = sm.wait > 0;
      button(k, px, py, s * (near ? 1 + .05 * Math.sin(now * 40) : 1), 0, 1, .1 * Math.sin(now * 5));
      ring(px, py, 71 * s, 4, KEM, near ? .9 : .4); ring(px, py, (128 - 57 * u) * s, near ? 9 : 6, late ? SANHO : near ? TRANG : MAU[k], .96);
      text(q.label, px, py + 158 * s, vua(q.label, 44), KEM, 1, { out: 3 }); paw(px + 74 - 34 * (near ? 1 : 0), py - 62 + 24 * (near ? 1 : 0), 1.35);
    } else if (q.type === "hold") {
      const j = 2.5 * sm.u, x = px + (Math.random() - .5) * j * 2, s = s0 * 1.12, rest = clamp(1 - sm.age / sm.L.holdTime);
      ring(x, py, 87, 15, MUC, .85); ring(x, py, 87, 10, KIM, 1, sm.u); button(k, x, py, s, sm.held ? 1 : 0, 1, sm.u * 1.2);
      text(sm.held ? "GIỮ CHẶT!" : "GIỮ NÚT ĐỂ TỤ LỰC", px, py + 126, vua("GIỮ NÚT ĐỂ TỤ LỰC", 38), sm.held ? KIM : KEM, 1, { out: 3 }); text(Math.round(sm.u * 100) + "%", px + 158, py, 38, KIM); bar(px - 100, py - 122, 200, 8, MUC, .8); bar(px - 100, py - 122, 200 * rest, 8, rest < .35 ? SANHO : KEM);
      if (!sm.held) paw(px + 60, py - 50 + 8 * Math.sin(now * 9), 1.35); else paw(px + 36, py - 34, 1.35);
    } else {
      const dn = clamp(1 - (now - tapAt) / .1), n = sm.taps0, s = s0 * (1.25 + .1 * clamp(n / 20)), w = 2 + 5 * clamp(n / 26), x = px + (Math.random() - .5) * w * 2 * dn, y = py;
      for (const f of fx) if (f.type === "song") { const p = (now - f.t) / f.life; ring(x, y, (74 + 90 * p) * 1.2, 7 * (1 - p), f.n % 2 ? NGOC : KIM, (1 - p) * .8); }
      const idle = now - tapAt > .35; button(k, x, y, s * (idle ? 1 + .06 * Math.sin(now * 22) : 1), dn, 1, n * .13); paw(x + 74 - 40 * dn, y - 66 + 32 * dn, 1.75);
      text("NHẤN LIÊN TỤC!", px, y + 126, vua("NHẤN LIÊN TỤC!", 44) * (1 + .07 * dn), Math.floor(now * 8) % 2 ? KIM : TRANG, 1, { out: 3.4 }); text("x" + n, x + 172, y + 6, 58 * (1 + .3 * dn), NGOC, 1, { rot: .1, out: 3.4 });
      const W = Math.min(660, vis - 56) / scale, X = px - W / 2, yy = y - 142, p = clamp(sm.pos); bar(X - 6, yy - 4, W + 12, 28, MUC, .9); bar(X, yy, W * p, 20, NGOC); bar(X + W * p, yy, W * (1 - p), 20, TIM); bar(X + 4, yy + 11, W - 4, 7, TRANG, .22);
      const cx = X + W * p + 4; lotus(cx, yy + 10, 30 + 5 * dn, MUC, 1, 8, now * 3, .32, .1); lotus(cx, yy + 10, 26 + 5 * dn, KEM, 1, 8, now * 3, .26, .1); disc(cx, yy + 10, 8, KIM);
      if (sm.push && p < .25 && Math.floor(now * 6) % 2) text("NGUY HIỂM!", px, tu ? py + 206 : 176, 42, SANHO, 1, { out: 3 }); if (sm.push && p > .55) text("ĐẨY LÙI!", px, tu ? py + 206 : 176, 42, NGOC, 1, { out: 3 });
    }
  });
}
let hot = null, VX = 0, VY = 0, doc3 = false, dayThanh = 0, dayNut = 0; const doc3Y = -100, tuY = () => doc3 ? -150 : -196 + VY + (K > 1 ? 12 : 0);      // tự chạy: nút luôn ở một chỗ, dưới giữa khung hình
const viTri = (x, y, z) => { const p = view.project(x, y, z); return [p.x * HC.width / 2 / S, p.y * HC.height / 2 / S, p.truoc]; };
function theTen(u, ten, phu, col) { if (!(u >= 0 && u <= 1)) return; const p = smooth(u * 5) * smooth((1 - u) * 6), y0 = VY; c.save(); if (K > 1.3) c.scale(.8, .8); poly([[-420 * p, -262 + y0], [440 * p, -262 + y0], [420 * p, -178 + y0], [-440 * p, -178 + y0]], MUC, .72 * p); poly([[-420 * p, -264 + y0], [440 * p, -264 + y0], [439 * p, -260 + y0], [-421 * p, -260 + y0]], col, p); poly([[-440 * p, -180 + y0], [420 * p, -180 + y0], [419 * p, -176 + y0], [-441 * p, -176 + y0]], col, p); { const s = T(ten).toUpperCase(); text(s, 0, -206 + y0, vuaKhung(s, 54, 40) * (1.25 - .25 * p), KEM, p); } text(phu, 0, -246 + y0, vuaKhung(T(phu), 24, 50), "#e6d8f0", p, { out: 1.5 }); c.restore(); }
const vuaKhung = (t, s, le) => { t = T(t); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; return s * Math.min(1, (2 * (640 - VX) - le) / c.measureText(t).width); };      // chữ dài tự co cho vừa màn hẹp
function goiY() {
  if (ar.mode !== "danh" || !hoc || (ar.tu && ar.tu.gd !== "mo" && ar.tu.gd !== "qte")) return; const b = ar.b; const m = ar.m; if (m.combo === 2) hoc.cao = 1; const L = ar.tu ? ar.tu.n < 4 && !store.get("dahoctu") ? [["tu", "Bấm đúng nút khi vòng tròn khép vừa khít"]] : [] : touch ? [["di", "Kéo vòng tròn bên trái để chạy"], ["cao", "Chạm J ba lần để cào thành chuỗi"], ["ne", "Chạm L khi vùng đỏ sắp đầy để né chuẩn"], ["chuong", "Giữ K rồi thả để tung chưởng sen"]] : [["di", "W A S D để chạy, phím cách để nhảy"], ["cao", "Bấm J ba lần để cào thành chuỗi"], ["ne", "Bấm L khi vùng đỏ sắp đầy để né chuẩn"], ["chuong", "Giữ K rồi thả để tung chưởng sen"]];
  const n = L.find(([k]) => !(hoc[k] >= 1)); if (!n) { if (ar.tu) { if (ar.tu.n > 3) store.set("dahoctu", "1"); return; } if (!store.get("dahoc")) store.set("dahoc", "1"); if (m.no >= 100 && !store.get("dahoctuyet")) veGoiY(touch ? "Chạm nút sao để tung tuyệt chiêu" : "Bấm U để tung tuyệt chiêu"); else if (!hoc.phan && !store.get("dahocphan") && (b.st === "dam" || b.st === "quet" || b.st === "lao") && !b.fired) veGoiY(touch ? "Chạm J đúng lúc đòn giáng xuống để phản đòn" : "Bấm J đúng lúc đòn giáng xuống để phản đòn"); return; } if (n[0] === "chuong" && m.sen < 35) return; veGoiY(n[1]); }
function veGoiY(s_) { const n = [0, s_], y = ar.tu ? doc3 ? Math.min(tuY() + 250, dayNut - 54 * HC.height / (S * (HC.clientHeight || 1)) - 26) : 214 - VY : -250 + VY, s = vuaKhung(n[1], K > 1.3 ? 27 : 25, 64); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; const w = c.measureText(T(n[1])).width / 2 + 26; poly([[-w, y - 22], [w - 8, y - 22], [w + 8, y + 22], [-w + 16, y + 22]], MUC, .74); text(n[1], 4, y, s, KEM, 1, { out: 0 });
}
let khungD = 36;
function hudTd(dt) {
  if (ar.mode === "win") { khungD = 1; if (screen !== "choi") return; const u = (now - noiT) / NOI; if (VY < 1) for (const s of [-1, 1]) poly([[-645, s * 365], [645, s * 365], [645, s * 298], [-645, s * 298]], "#05060c"); theTen((u - .1) / .36, "Giáp Uyên ngủ yên", "Liên chiến, xong trận 1 trên 2", NGOC); theTen((u - .52) / .44, "Đăng Long", "Trận kế tiếp. Mặc Liên lấy lại một phần máu.", SANHO); return; }
  const m = ar.m, b = ar.b, vao = ar.mode === "vao", q = ar.tu && ar.tu.Q, kiet = ar.mode === "kiet", ty = ar.mode === "tuyet"; khungD += ((view.khung ? 78 : 36) - khungD) * Math.min(1, dt * 9); const hg = ar.tu && !ty ? khungD : ty ? 62 * smooth(ar.mt / .2) * (1 - smooth((ar.mt - TUYET.T + .25) / .25)) : 40 * (vao ? 1 - smooth((ar.mt - 2.8) / .4) : kiet ? 1 : 0); if (hg > 1 && VY < 1) for (const s of [-1, 1]) poly([[-645, s * 365], [645, s * 365], [645, s * (360 - hg)], [-645, s * (360 - hg)]], "#05060c");
  if (ar.slow > 0) poly([[-645, -365], [645, -365], [645, 365], [-645, 365]], "#0c5a5a", .16 * Math.min(1, ar.slow * 3));
  lagHp += (m.hp / m.max - lagHp) * Math.min(1, dt * 3); lagBoss += (ar.bossHp - lagBoss) * Math.min(1, dt * 2.4); const kt = ar.tu && ar.tu.hoi && ar.tu.hoi.id === "ket" && ar.tu.j === 2 && ar.tu.gd === "trung", a = ty ? 0 : vao ? smooth((ar.mt - (ar.tu ? 5.2 : 2.7)) / .4) : kt ? 1 - smooth(ar.tu.t / .3) : ar.tu && view.khung ? .25 : 1; panel({ td: 1, xuong: ar.tu && VY < 1 ? 16 : 0, mo_: ar.tu ? .94 : 1, a1: a, a2: ty ? 1 : a, no: m.no / 100, moc: [MOC[1], MOC[2], KIET], hp: 100 * m.hp / m.max, score: ar.score, streak: 0, sen: ar.tu ? null : m.sen, boss: ar.bossHp, the: ty || ar.tu ? null : clamp(b.st === "choang" ? 1 - b.t / b.T : b.the / 100), ten: TRAN[ar.quai].ten, mau: ar.quai === "rong" ? SANHO : TIM, dau: m.st === "dau" });
  if (vao && ar.tu) { theTen((ar.mt - .95) / 1.15, "Mặc Liên", "Hộ vệ hồ sen", NGOC); theTen((ar.mt - 3.45) / 1.1, TRAN[ar.quai].ten, TRAN[ar.quai].phu, ar.quai === "cua" ? TIM : SANHO); const u = (ar.mt - 4.75) / 1.5; if (u > 0 && u < 1) text("GIAO CHIẾN!", 0, -30, vuaKhung("GIAO CHIẾN!", 104, 60) * (1.6 - .6 * smooth(u * 7) + .12 * u), KEM, smooth(u * 9) * (1 - smooth((u - .7) / .3)), { out: 5 }); }
  else if (vao) theTen((ar.mt - 1.5) / 1.4, TRAN[ar.quai].ten, TRAN[ar.quai].phu, ar.quai === "cua" ? TIM : SANHO);
  if (!ar.tu && ar.mode === "danh") { const isC = ar.quai === "cua", p3 = tenPha[1] === 3; theTen((now - tenPha[0] - .1) / 1.5, p3 ? isC ? "Giáp Uyên hoá cuồng" : "Đăng Long hoá cuồng" : isC ? "Giáp Uyên nổi giận" : "Đăng Long nổi giận", p3 ? "Giai đoạn 3" : "Giai đoạn 2", isC ? TIM : SANHO); }
  if (ar.tu && ar.mode === "danh" && ar.tu.hoi) { const h = ar.tu.hoi.id, isC = ar.quai === "cua", u = ar.tu.t; if (h === "pha2") theTen((u - .35) / 1.5, isC ? "Giáp Uyên nổi giận" : "Đăng Long nổi giận", "Giai đoạn 2", isC ? TIM : SANHO); else if (h === "pha3" && !ar.tu.j) theTen((u - .45) / 1.6, isC ? "Giáp Uyên hoá cuồng" : "Đăng Long hoá cuồng", "Giai đoạn 3", isC ? TIM : SANHO); else if (h === "pha3" && ar.tu.gd === "trung") theTen((u - .8) / 1.7, "Sen vàng thức tỉnh", "Sức mạnh của Mặc Liên trỗi dậy", KIM); }
  if (ty) { const u = (ar.mt - .5) / .75; if (u > 0 && u < 1) { const p = smooth(u * 6) * smooth((1 - u) * 5), t = "VẠN LIÊN TINH TRẢM", s = vuaKhung(t, 74, 80), y = doc3 ? 40 : -205; poly([[-1000, y - 52], [1000, y - 40], [1000, y + 52], [-1000, y + 40]], MUC, .62 * p); poly([[-1000, y + 40], [1000, y + 52], [1000, y + 57], [-1000, y + 45]], MAU.U, p); poly([[-1000, y - 57], [1000, y - 45], [1000, y - 40], [-1000, y - 52]], NGOC, p); text(t, 60 * (1 - smooth(u * 4)) - 26 * u, y, s, KEM, p, { out: 4, rot: .006 }); } }
  if (ar.mode === "danh") {
    const n = !ar.tu && ar.near(6.2); if (n) { const [x, y, ok] = viTri(n.x, n.y, n.z); if (ok) for (let i = 0; i < 4; i++) petal(x, y, 13, 4, 24 + 3 * Math.sin(now * 7), now * 1.5 + i * Math.PI / 2, KIM, .85); }
    if (ar.tu && ar.chuoi > 1 && !view.khung && !(doc3 && q)) { const k = ar.tu, o = 1 - (k.gd === "mo" || k.gd === "qte" ? .45 : 0), nay = clamp((ar.chuoiT - 8.8) / .2); at(620 - VX, doc3 ? -640 : 40, doc3 ? .6 : K > 1 ? 1 : .8, () => { const x = 596 - VX; text(String(ar.chuoi), x - 104, 52, 84 * (1 + .28 * nay), KIM, o, { rot: .06, out: 4, align: "right" }); text("đòn", x - 94, 38, 30, KEM, o, { rot: .06, out: 3, align: "left" }); if (k.tong) text(SO(k.tong), x, -8, 27, TRANG, o * .9, { rot: .06, out: 3, align: "right" }); }); } else if (!ar.tu && ar.chuoi > 2 && !(doc3 && q)) { const x = doc3 ? VX - 470 : 560 - VX - 40, y = doc3 ? dayThanh : 110; at(doc3 ? VX - 620 : 620 - VX, y, doc3 ? .56 : K > 1 ? 1.1 : 1, () => { text(String(ar.chuoi), x - 20, y + 12, 84 * (1 + .35 * clamp((ar.chuoiT - 2.2) / .2)), KIM, clamp(ar.chuoiT * 2), { rot: .09, out: 4 }); text("đòn liên hoàn", x - 24, y - 42, 22, KEM, clamp(ar.chuoiT * 2), { rot: .09 }); }); }
    if (!touch) [["U", "Tuyệt chiêu"], ...(ar.tu ? [] : [["J", "Cào"], ["K", "Ném sen"], ["L", "Né"]])].forEach(([k, t], i) => { const x = ar.tu ? 560 - VX : doc3 ? 48 + (i - 3) * Math.min(92, (1280 - 2 * VX - 60) / 4) + 590 - VX - 48 : 284 + i * 92 - VX, y = -290 + VY, du = m.no >= 100; if (k === "U" && ar.tu && !du) return; button(k, x, y, .46 * (k === "U" && du ? 1.12 + .08 * Math.sin(now * 9) : 1), k === "K" && m.nap ? 1 : 0, k === "L" && m.cdNe > 0 || k === "U" && !du ? .42 : .95, k === "U" && du ? now * 1.4 : 0); if (k === "U" && !du) ring(x, y, 36, 4, MAU.U, .9, m.no / 100); text(t, x, y - 46, doc3 ? 13.5 : 17, KEM, .95, { out: 1.6 }); if (k === "K" && m.nap && m.sen >= 35) ring(x, y, 38, 6, KIM, 1, clamp(m.giu / .55)); }); goiY();
  }
  prompt();
}
function hud(dt) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, HC.width, HC.height); hot = null; if (screen === "mo" || screen === "thang" || (tamMo() && !quayDung) || !(td ? ar : 1)) return;
  VX = (1280 - HC.width / S) / 2; VY = (720 - HC.height / S) / 2; c.setTransform(S, 0, 0, S, HC.width / 2, HC.height / 2); GA = 1;
  if (td) hudTd(dt); else hudPhim(dt); veFx(dt);
}
function hudPhim(dt) {
  const g = sim.g, q = sim.Q, m = D.mark;
  const cine = g < 226 ? 1 : 1 - smooth((g - 226) / 14), hg = 40 * Math.max(cine, smooth((g - m.end) / 12)); if (hg > 1) for (const s of [-1, 1]) poly([[-645, s * 365], [645, s * 365], [645, s * (360 - hg)], [-645, s * (360 - hg)]], "#05060c");
  if (q && !q.free && sim.mode === "qte") focus(smooth(sim.age / .25), q.type === "mash" ? (sim.push && sim.pos < .25 ? SANHO : KIM) : MAU[sim.key]);
  lagHp += (sim.hp / 100 - lagHp) * Math.min(1, dt * 3); lagBoss += (sim.bossHp - lagBoss) * Math.min(1, dt * 2.4); panel({ a1: smooth((g - m.hud) / 12) * (1 - smooth((g - m.end) / 10)), a2: smooth((g - m.boss) / 10) * (1 - smooth((g - m.end) / 10)), hp: sim.hp, score: sim.score, streak: sim.streak, boss: sim.bossHp, ten: "Giáp Uyên" });
  theTen((g - m.name0) / (m.name1 - m.name0), "Giáp Uyên", "Hộ thần đáy hồ", TIM);
  const cur = D.combo.filter(x => g >= x[0] + .5), end = D.combo[D.combo.length - 1][0] + 34; if (cur.length && g < end) { const [f0, n] = cur[cur.length - 1], p = 1 - smooth((g - end + 10) / 10); at(560 - VX, 100, K > 1 ? 1.25 : 1, () => { text(String(n), 500 - VX, 122, 104 * (1 + .55 * (1 - smooth((g - f0) / 6))), KIM, p, { rot: .09, out: 4 }); text("đòn liên hoàn", 496 - VX, 60, 25, KEM, p, { rot: .09 }); }); }
  prompt();
}
function veFx(dt) {
  const g = sim.g;
  for (const f of fx) {
    const a = now - f.t, p = a / f.life;
    if (f.type === "so3") { const [x, y, ok] = viTri(f.x, f.y, f.z); if (ok) { const o = 1 - smooth((p - .6) / .4), z = K > 1 ? 1.2 : 1; text(String(f.dmg), clamp(x + f.dx, -600 + VX, 600 - VX), clamp(y + 30 + 70 * out3(p), -320 + VY, 300 - VY), (f.nang ? 58 : 36) * z * (1.7 - .7 * smooth(a / .12)), f.col || (f.chi ? SANHO : f.nang ? KIM : KEM), o, { rot: .06, out: 3 }); } }
    const tu = td && ar.tu; if (tu && f.type === "ketqua") { const o = 1 - smooth((p - .55) / .45), e = 1 - (1 - p) ** 3, y = tuY(), z = doc3 ? .9 : K > 1 ? 1.15 : .85; if (f.ring) { for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4 + .2, d = (52 + 80 * e) * z; petal(d * Math.cos(t), y + d * Math.sin(t), 22 * (1 - p) + 4, 6 * (1 - p) + 1, 0, Math.PI / 2 - t, f.col, o); } ring(0, y, (80 + 50 * e) * z, 6 * (1 - p) + .5, TRANG, o * .6 * (1 - p)); } text(f.text, 0, y, vuaKhung(f.text, 40 * z, 60) * (1.5 - .5 * smooth(p * 6)), f.col, o * smooth(p * 12), { out: 3.2 }); continue; }
    if (tu && f.type === "truot") { text(f.text, 0, tuY(), vuaKhung(f.text, 44, 60) * (1.4 - .4 * smooth(p * 7)), SANHO, 1 - smooth((p - .7) / .3), { out: 3.6 }); continue; }
    if (f.type === "bao") { const o = 1 - smooth((p - .7) / .3), z = K > 1.3 ? .82 : 1; text(f.text, 0, f.y ?? (doc3 ? 90 : 150) - VY * .3, vuaKhung(f.text, f.s * z, 40) * (1.24 - .24 * smooth(a / .14)), f.col, o * smooth(a / .06), { out: 4, rot: .03 }); }
    if (f.type === "bao2") text(f.text, 0, doc3 ? 150 : 214 - VY * .3, vuaKhung(f.text, f.s, 40), f.col, smooth(a / .3) * (1 - smooth((p - .8) / .2)), { out: 3 });
    if (f.type === "so") { const pts = f.h.pts, k = Math.min(pts.length - 1, Math.max(0, Math.round(g - f.h.g))), [x0, y0] = pts[k], x = clamp(x0, -430 + VX, 430 - VX), y = clamp(y0, -90, 170), o = 1 - smooth((p - .7) / .3), z = K > 1 ? 1.35 : 1; text(f.v, x + 30, y + 40 + 60 * p, (f.big ? 92 : 58) * z * (1.9 - .9 * smooth(a / .16)), f.big ? SANHO : KIM, o, { rot: .1, out: 4 }); if (f.crit) text("CHÍ MẠNG!", x + 30, y + 102 + 60 * p + (f.big ? 26 : 0), 28 * z, TRANG, o, { rot: .1 }); }
    if (f.type === "ketqua") { const o = 1 - smooth((p - .6) / .4), e = 1 - (1 - p) ** 3, x = gonX(f.x * (K > 1 ? .72 : 1)), y = doc3 ? doc3Y : f.y + (K > 1 ? 28 : 0) + VY * .9; if (f.ring) { if (a < .18) button(f.key, x, y, 1.12, 1, 1 - a / .2); for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4 + .2, d = 60 + 95 * e; petal(x + d * Math.cos(t), y + d * Math.sin(t), 26 * (1 - p) + 6, 7 * (1 - p) + 1, 0, Math.PI / 2 - t, f.col, o); } ring(x, y, 96 + 70 * e, 9 * (1 - p) + .5, TRANG, o * .7 * (1 - p)); } text(f.text, doc3 ? 0 : x, y, (doc3 ? vuaKhung(f.text, 60, 60) : 48 * (K > 1 ? 1.4 : 1)) * (1.7 - .7 * smooth(p * 5)), f.col, o * smooth(p * 9), { out: 3.4 }); }
    if (f.type === "truot") { const o = 1 - smooth((p - .75) / .25); text(f.text, 0, 30, vuaKhung(f.text, 70 * (K > 1 ? 1.2 : 1), 60) * (1.6 - .6 * smooth(p * 7)), SANHO, o, { out: 4, rot: .04 }); if (f.tru) text(CH.mat(f.tru), 0, -34, 34, KEM, o, { out: 3 }); }
  }
  if (!td && sim.mode === "rewind") { poly([[-645, -365], [645, -365], [645, 365], [-645, 365]], "#0c5a5a", .34); for (let i = 0; i < 26; i++) poly([[-645, i * 28 - 360 + (now * 900) % 28], [645, i * 28 - 360 + (now * 900) % 28], [645, i * 28 - 356 + (now * 900) % 28], [-645, i * 28 - 356 + (now * 900) % 28]], NGOC, .07); lotus(0, 40, 92, NGOC, .9, 8, -now * 9, .24, .36); text("Sen quay ngược", 0, -86, 46, KEM, 1, { out: 3.4 }); }
  if (flash[0] > .01) { poly([[-645, -365], [645, -365], [645, 365], [-645, 365]], flash[1], flash[0]); flash[0] *= Math.exp(-dt * 9); }
  if (stalled) text("Đang tải cảnh tiếp theo", 0, 0, 34, KEM);
}
let lastImg = -1, stalled = false;
/* quầng sáng và chỉnh màu cho cảnh phim, để đoạn phim hợp với trận 3D: thu nhỏ, giữ phần sáng, phủ lại bằng "screen" */
const LOE = [160, 40].map(w => { const e = document.createElement("canvas"); e.width = w; e.height = w * 9 / 16; return e.getContext("2d"); });
function loeFilm() {
  if (mucHinh() === "thap") return; let src = $("phim"); for (const l of LOE) { l.imageSmoothingQuality = "high"; const w = l.canvas.width, h = l.canvas.height; l.globalCompositeOperation = "copy"; l.drawImage(src, 0, 0, w, h); if (src === $("phim")) { l.globalCompositeOperation = "multiply"; l.drawImage(l.canvas, 0, 0); l.drawImage(l.canvas, 0, 0); } src = l.canvas; }
  FC.globalCompositeOperation = "multiply"; FC.fillStyle = "#d2c6ea"; FC.fillRect(0, 0, 1280, 720); FC.globalCompositeOperation = "screen"; FC.imageSmoothingQuality = "high"; FC.globalAlpha = .5; for (const l of LOE) FC.drawImage(l.canvas, 0, 0, 1280, 720); FC.globalAlpha = 1; FC.globalCompositeOperation = "source-over";
}
function drawFilm(g, dt, blend) {
  $("phim").hidden = !cache.size && lastImg < 0;
  const i = clamp(Math.floor(g), 0, D.total - 1); let k = i; while (k > i - 6 && !cache.has(k)) k--; if (!cache.has(k)) { k = i; while (k < i + 4 && !cache.has(k)) k++; } if (!cache.has(k)) return;
  shake *= Math.exp(-dt * 5.5); punch *= Math.exp(-dt * 7); const s = reduce ? .15 : 1, z = 1 + .045 * punch * s + .02 * shake * s, dx = (Math.random() - .5) * 30 * shake * s, dy = (Math.random() - .5) * 24 * shake * s, live_ = screen === "choi" && sim.mode === "qte" && sim.Q.type === "mash" && !reduce ? (Math.random() - .5) * 5 : 0;
  // màn hình dọc ở menu: cắt lấy vùng có nhân vật
  FC.globalAlpha = 1; const w = 1280 * z, h = 720 * z, x = (1280 - w) / 2 + dx + live_, y = (720 - h) / 2 + dy + live_; FC.drawImage(cache.get(k), x, y, w, h);
  const f = g - i; if (blend && k === i && f > .02 && cache.has(i + 1) && !D.cuts.includes(i + 1)) { FC.globalAlpha = f; FC.drawImage(cache.get(i + 1), x, y, w, h); FC.globalAlpha = 1; } lastImg = k; loeFilm();
}
function mix() {
  if (!A.buf) return; level("nhac_rong", td && ar.quai === "rong" && ar.mode !== "win" && screen !== "mo" ? (screen === "choi" ? .85 : .3) : 0);
  if (td && screen !== "mo") {
    const p = screen === "choi", tu = ar.tu, ket = tu && tu.hoi && tu.hoi.id === "ket", k = tu, q = k && k.Q, mash = p && q && q.type === "mash", cua = ar.quai === "cua", w = ar.mode === "win", nap = p && (ar.m.nap || (k && k.held)), v = k ? k.u : clamp(ar.m.giu / .55), hush = p || w ? 1 : .35;
    level("nhac_em", w ? .85 : 0); level("nhac_danh", cua && !w ? .85 * hush : 0); level("nhac_gay", w ? 0 : (cua ? [0, .6, .85][ar.b.pha - 1] : ket ? .65 : ar.b.pha === 3 ? .5 : 0) * hush); mua(p ? view.mua : 0); level("ho_dem", .5); level("chuong_toi", mash ? .75 * (1.15 - k.pos) : 0, .06); level("chuong_sang", mash ? .75 * (.4 + .7 * k.pos) : p && ar.h.some(h => h.k === "tia" && h.on) || (tu && tu.hoi && tu.hoi.id === "tia" && !tu.j && tu.gd !== "truot" && tu.tgc > .9) ? .6 : 0, .06); level("tuluc", nap ? .2 + .45 * v : 0, .05); if (nap && A.loops.tuluc) A.loops.tuluc.s.playbackRate.value = .8 + v; return;
  } mua(0); const q = sim.Q, p = screen === "choi", g = sim.g, fight = p && g > 236 && g < D.mark.boom, mash = p && sim.mode === "qte" && q && q.type === "mash", hold = p && sim.mode === "qte" && q && q.type === "hold", hush = screen === "dung" || screen === "thua" ? .35 : 1;
  level("nhac_em", (fight ? 0 : .8) * hush); level("nhac_danh", (fight ? hold ? .45 : .85 : 0) * hush); level("nhac_gay", (fight && (mash || (g > 372 && !hold)) ? .75 : 0) * hush); level("ho_dem", fight ? .5 : 1);
  level("chuong_toi", mash ? .75 * (1.15 - sim.pos) : 0, .06); level("chuong_sang", mash ? .75 * (.4 + .7 * sim.pos) : 0, .06); level("tuluc", hold && sim.held ? .35 + .5 * sim.u : 0, .05); if (hold && A.loops.tuluc) A.loops.tuluc.s.playbackRate.value = .7 + sim.u;
}
const mua = v => { if (A.mua) A.mua.gain.setTargetAtTime(.13 * v, A.ctx.currentTime, .4); };
let shown = 0; const nenAr = {}; let nenQ = "";
function frame(dt) {
  now += dt; fx = fx.filter(f => now - f.t < f.life); tayCam(); const nen = (screen === "mo" || (tamMo() && !quayDung)) && view, b3 = (td && screen !== "mo") || nen; if ($("ba").hidden === !!b3) $("ba").hidden = !b3;
  if (b3) { if (nen) { const n = laLien(tran) ? Math.floor(now / 9) % 2 ? "rong" : "cua" : quaiOf(tran); if (n !== nenQ) { if (nenQ) view.reset(); nenQ = n; } nenAr[n] = nenAr[n] || new Arena(n, "de", LEVELS.de); view.frame(dt, nenAr[n], "nen"); } else frameTd(dt); if (td || nen) { hud(dt); mix(); return; } }
  if (dan && screen === "choi" && sim.g >= 230) { batDauTd(); return; }
  if (screen === "choi") {
    const dir = sim.mode === "rewind" ? -1 : 1; want(sim.g, dir); stalled = !raw[Math.min(D.total - 1, Math.floor(sim.g) + 2)];
    if (!stalled) for (let r = dt; r > 1e-6; r -= 1 / 120) sim.step(Math.min(r, 1 / 120));
    shown = sim.g; drawFilm(shown, dt, sim.mode === "qte" && sim.Q.type === "tap");
  } else if (screen === "mo") { attract += dt * 9; const doc = innerHeight > innerWidth, a = doc ? 688 : 272.4, n = doc ? 32.9 : 10.4, p = attract % (2 * n); shown = a + (p < n ? p : 2 * n - p); want(shown, 1); drawFilm(shown, dt, false); }
  else if (screen === "thang") { attract += dt * 20; const a = 688, n = 32.9, p = attract % (2 * n); shown = a + (p < n ? p : 2 * n - p); want(shown, p < n ? 1 : -1); drawFilm(shown, dt, false); }
  else drawFilm(sim.g, dt, false);
  hud(dt); mix();
}
let last = 0; const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); doNet(t - last); last = t; frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);

/* ---------------------------------------------------------------- màn hình & điều khiển */
const quaiKia = () => { const k = { cua: "rong", rong: "lien", lien: "cua" }[doiOf(tran)]; return [{ cua: "Đấu Giáp Uyên", rong: "Đấu Đăng Long", lien: "Thử Liên chiến" }[k], () => { chang = 0; chonTran(ghep(cheOf(tran), k)); if (ready()) begin(); else home(); }]; };
/* thành tích đã đạt */
const daTich = () => { try { const r = JSON.parse(store.get("tich") || "[]"); return Array.isArray(r) ? r.filter(x => TT.DS.some(d => d.id === x)) : []; } catch { return []; } };
const ghiTich = r => { const co = daTich(), moi = TT.xet(r, co); if (moi.length) { store.set("tich", JSON.stringify(co.concat(moi.map(x => x.id)))); themSao(moi.reduce((a, x) => a + x.sao, 0)); } return moi; };
const theMoi = moi => { const e = el("div", null, "moi"); for (const x of moi.slice(0, 3)) { const s = el("span", null, "xien"); s.innerHTML = SAO; s.append(`${T(x.ten)} +${x.sao}`); e.append(s); } if (moi.length > 3) { const s = el("span", null, "xien"); s.textContent = "+" + (moi.length - 3); e.append(s); } return e; };
const padB = {};
const hop = $("hop"), el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = T(txt); if (cls) e.className = cls; return e; };
const HOA = (col, dark, ch, size = 46) => `<svg class="hoa" viewBox="-80 -80 160 160" aria-hidden="true">${[[dark, 22.5, 74], [col, 0, 64]].map(([f, r, L]) => Array.from({ length: 8 }, (_, i) => `<path fill="${f}" stroke="${MUC}" stroke-width="4" transform="rotate(${r + i * 45})" d="M0-26C22-${L * .5} 18-${L * .8} 0-${L}C-18-${L * .8}-22-${L * .5} 0-26Z"/>`).join("")).join("")}<circle r="36" fill="${MUC}" stroke="${col}" stroke-width="4"/><text y="${size * .36}" text-anchor="middle" font-family="Be Vietnam Pro,Segoe UI,sans-serif" font-weight="900" font-size="${size}" fill="${col}">${ch}</text></svg>`;
let quayDung = false; const tamMo = () => screen === "cai" || screen === "nang" || screen === "tich";      // hai bảng mở tạm; quayDung: đang tạm dừng trận, đóng bảng thì về lại màn tạm dừng
function go(s) { const dau = ["choi", "dung", "thua"].includes(s) || (s === "cai" && quayDung); screen = s; $("mo").hidden = s !== "mo"; hop.hidden = !["dung", "thua", "thang", "cai", "nang", "tich"].includes(s); $("dung").hidden = s !== "choi"; $("cai").hidden = s !== "mo" && s !== "dung"; document.body.classList.toggle("choi", dau); hop.classList.toggle("trai", s === "thang"); hop.classList.toggle("bang", s === "nang" || s === "cai" || s === "tich"); document.body.classList.toggle("td", td && dau); document.body.classList.toggle("nen3", (td && s === "thang") || (!!view && !dau && s !== "thang")); giu.clear(); phim3.x = phim3.y = 0; pads(); requestAnimationFrame(fit); }
function box(title, body, btns, nham) { hop.replaceChildren(); if (typeof title === "string") hop.append(el("h2", title)); else hop.append(...title); body.forEach(b => hop.append(b)); const h = el("div", null, "hang"); btns.forEach(([t, f], i) => { const b = el("button", t, i ? "xien nhe" : "xien chinh"); b.onclick = () => { play("chon"); f(); }; h.append(b); }); hop.append(h); const s = screen; setTimeout(() => { if (screen === s) (nham && nham.isConnected ? nham : h.firstChild).focus({ preventScroll: true }); }, nham ? 0 : 350); }
function begin() { audioStart(); play("chon"); chang = 0; daThuong = false; td = false; dan = false; if (view && !canPhim()) { batDauTd(); return; } dan = !!view; sim.setLevel(muc()); sim.reset(cai("phim") === "1" || !view); fx = []; dmgSeen = {}; lagHp = lagBoss = 1; shake = punch = 0; flash = [0, TRANG]; go("choi"); }
const home = () => { td = false; chang = 0; dan = false; quayDung = false; go("mo"); record(); };
const dongBang = () => { if (quayDung) { quayDung = false; pause(true); } else { go("mo"); record(); } };
/* ---- bảng cài đặt */
const TENCAI = { hinh: ["Hình ảnh", ["Tự động", "Thấp", "Vừa", "Cao"]], nhac: ["Nhạc", ["Tắt", "Nhỏ", "Vừa", "To"]], hieu: ["Hiệu ứng âm thanh", ["Tắt", "Nhỏ", "Vừa", "To"]], rung: ["Rung màn hình", ["Tắt", "Nhẹ", "Đủ"]], phim: ["Cảnh hạt sao nở trước trận Giáp Uyên", ["Tắt", "Bật"]] };
function moCai() {
  if (screen === "cai") return; if (screen === "choi") pause(); quayDung = screen === "dung"; if (!["mo", "dung"].includes(screen)) return; go("cai"); const g = el("div", null, "cd");
  for (const k in TENCAI) { if (k === "phim" && no3d) continue; const [t, L] = TENCAI[k], n = el("span", t, "nhan"), r = el("div", null, "hang"); n.id = "cd" + k; r.setAttribute("role", "group"); r.setAttribute("aria-labelledby", n.id); L.forEach((x, i) => { const b = el("button", x, "xien nho"); b.setAttribute("aria-pressed", String(CAI[k][i] === cai(k))); b.onclick = () => { store.set("cai." + k, CAI[k][i]); if (k === "hinh") { store.set("hinhtu", ""); prS = 1.5; ngheo = 0; if (view) view.mucDo(mucHinh()); fit(); } if (k === "phim") { taiPhim(); tick(); } apCai(); play("chon"); for (const e of r.children) e.setAttribute("aria-pressed", String(e === b)); }; r.append(b); }); g.append(n, r); }
  box("Cài đặt", [g], [["Xong", dongBang]]);
}
/* ---- bảng nâng cấp */
const SAO = '<svg class="sao" viewBox="-12 -12 24 24" aria-hidden="true"><path fill="#ffcf6a" d="M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z"/></svg>';
function moNang(chon, moi = []) {
  if (screen !== "mo" && screen !== "nang") return; if (screen !== "nang") go("nang"); const c0 = cap(), s0 = sao(), g = el("div", null, "nc"), tien = el("p", null, "tien"); tien.innerHTML = SAO; tien.append(CH.sao(s0));
  for (const u of NC.NHANH) { const v = c0[u.id], gia = NC.gia(c0, u.id), b = el("button", null, "xien the"); b.dataset.u = u.id; b.disabled = gia == null || gia > s0; const bac = el("span", null, "bac"); for (let i = 0; i < NC.BAC; i++) bac.append(el("i", null, i < v ? "co" : "")); const t = el("small", u.ta), m = el("em", "+" + u.moi * Math.max(1, v) + u.dv + (v && gia != null ? " → +" + u.moi * (v + 1) + u.dv : "")), p = el("span", null, "gia"); if (gia == null) p.textContent = T("Tối đa"); else { p.innerHTML = SAO; p.append(CH.so(gia)); }
    b.append(el("b", u.ten), bac, t, m, p); b.onclick = () => { const r = NC.mua(cap(), sao(), u.id); if (!r) return; store.set("nangcap", JSON.stringify(r.cap)); store.set("sao", r.sao); play("hoanhao", .9); moNang(u.id, ghiTich({ cap: r.cap })); }; g.append(b); }
  box("Nâng cấp", [tien, ...(moi.length ? [theMoi(moi)] : []), el("p", "Đánh thắng để nhận mảnh sao. Nâng cấp có tác dụng trong mọi trận 3D.", "phu"), g], [["Xong", dongBang]], chon ? g.querySelector(`[data-u="${chon}"]:not(:disabled)`) : null);
}
/* ---- bảng thành tích */
function moTich() {
  if (screen !== "mo") return; go("tich"); const co = daTich(), g = el("div", null, "tt"), dem = el("p", null, "tien"); dem.textContent = CH.tich(co.length, TT.DS.length);
  for (const x of TT.DS) { const c_ = co.includes(x.id), d = el("div", null, "xien" + (c_ ? " co" : "")), h = document.createElement("template"), s = el("span"); h.innerHTML = c_ ? HOA(NGOC, "#1f8f7b", "✓", 50) : HOA("#4a5578", "#262e4c", "", 50); s.textContent = c_ ? T("Đã đạt") : "+" + x.sao; d.append(h.content, el("b", x.ten), s, el("small", x.ta)); g.append(d); }
  box("Thành tích", [dem, g], [["Xong", dongBang]]);
}
function pause(lai) { if (screen !== "choi" && lai !== true) return; sim.release("*"); if (ar) ar.release("K"); go("dung"); if (A.ctx) film.forEach(s => { try { s.stop(); } catch {} }); box("Tạm dừng", [], [["Chơi tiếp", () => { last = performance.now(); go("choi"); }], ["Chơi lại từ đầu", begin], ["Cài đặt", moCai], ["Về màn hình chính", home]]); }
function showOver() { if (td ? ar.mode !== "over" || screen !== "choi" : sim.mode !== "over") return; go("thua"); const them = daThuong ? 0 : themSao(NC.thuong(td ? ar.levelId : sim.levelId, "C", false)); daThuong = true; const ps = el("p", null, "tien"); if (them) { ps.innerHTML = SAO; ps.append(CH.nhanSao(them)); } box("Mặc Liên kiệt sức", [...(them ? [ps] : []), el("p", "Chơi tiếp thì hồi lại 60 máu, điểm bị chia đôi và hạng cao nhất chỉ còn C.", "phu")], [["Chơi tiếp từ đây", () => { go("choi"); if (td) ar.revive(); else sim.revive(); }], ["Chơi lại từ đầu", begin], ["Về màn hình chính", home]]); }
function showWin() {
  play("thang"); const k = sim.count, tuCh = td && ar.tu && !ar.tdo, diem = td ? ar.score : sim.score, lv = td ? ar.levelId : sim.levelId, rank = td ? ar.rank : sim.rank, ln = td && laLien(tran), kk = (td ? (tuCh ? "kich." : "") + (ln ? "lien" : ar.quai) + "." : "") + lv, key = "diem." + kk, old = +store.get(key) || 0, best = diem > old; if (best) { store.set(key, diem); store.set("hang." + kk, rank); }
  go("thang"); attract = 0; const f = el("div", null, "dau"); f.innerHTML = HOA(KIM, "#7d5f28", rank, 58); const dl = el("dl");
  const moi = td ? ghiTich({ thang: true, quai: ar.quai, lien: ln, tu: tuCh, muc: lv, hang: rank, t: ar.t, best: ar.best, dem: ar.dem, miss: tuCh ? ar.tu.count.miss : 0, cap: cap() }) : [], dSao = ["Mảnh sao", "+" + themSao(Math.round(NC.thuong(lv, rank) * (ln ? 2.4 : 1)))], diemS = SO(diem) + (best && old ? ` (${T("kỷ lục mới")})` : "");
  if (td) { const s = Math.round(ar.t), d = ar.dem, gio = ["Thời gian đánh", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`], tc = tuCh && ar.tu.count; (tc ? [["Điểm", diemS], dSao, gio, ["Hoàn hảo", tc.perfect], ["Tuyệt", tc.great], ["Được", tc.good], ["Trượt", tc.miss], ["Đòn liên hoàn dài nhất", ar.best], ["Tuyệt chiêu", d.tuyet]] : [["Điểm", diemS], dSao, gio, ["Bị đánh trúng", d.bidanh], ["Né chuẩn", d.nechuan], ["Phản đòn", d.phandon], ["Tuyệt chiêu", d.tuyet], ["Chuỗi dài nhất", ar.best], ...(ar.quai === "rong" ? [["Đèn lửa đánh trả", d.phan]] : [])]).forEach(([a, b]) => dl.append(el("dt", a), el("dd", String(b)))); f.append(el("h2", ln ? "Cả mặt hồ bình yên" : ar.quai === "rong" ? "Đăng Long nguôi giận" : "Giáp Uyên ngủ yên")); box([f], moi.length ? [dl, theMoi(moi)] : [dl], [["Chơi lại", begin], quaiKia(), ["Nâng cấp", () => { home(); moNang(); }], ["Về màn hình chính", home]]); if (moi.length) setTimeout(() => play("hoanhao", .9), 900); return; }
  [["Điểm", diemS], dSao, ["Hoàn hảo", k.perfect], ["Tuyệt", k.great], ["Được", k.good], ["Trượt", k.miss], ["Số lần nhấn khi đấu chưởng", sim.taps]].forEach(([a, b]) => dl.append(el("dt", a), el("dd", String(b))));
  f.append(el("h2", "Chiến thắng")); box([f], [dl], [["Chơi lại", begin], ...(no3d ? [] : [quaiKia()]), ["Về màn hình chính", home]]);
}
function chonTran(t) { if (no3d && t !== "nhip") return; const doi = quaiOf(t) !== quaiOf(tran); tran = t; store.set("tran", t); if (doi && view) view.reset(); record(); taiPhim(); tick(); fit(); }
const phim = (k, cl = "") => { const e = document.createElement("kbd"); e.textContent = T(k); e.className = cl; return e; };
/** vẽ lại toàn bộ menu theo lựa chọn và ngôn ngữ hiện tại */
function record() {
  const l = muc(), q = doiOf(tran), che = cheOf(tran), kk = (no3d ? "" : (che === "tu" ? "kich." : "") + q + ".") + l, s = +store.get("diem." + kk), h = store.get("hang." + kk); document.documentElement.lang = CH.lang;
  document.querySelectorAll("[data-i]").forEach(e => { e.textContent = T(e.dataset.i); }); document.querySelectorAll("[data-ia]").forEach(e => e.setAttribute("aria-label", T(e.dataset.ia)));
  const chon = (sel, f, khoa = () => false) => document.querySelectorAll(sel).forEach(b => { b.setAttribute("aria-pressed", String(f(b))); b.disabled = khoa(b); });
  chon("#che button", b => b.dataset.c === che, b => no3d && b.dataset.c === "do"); chon("#quai button", b => b.dataset.q === q, b => no3d && b.dataset.q !== "cua"); chon("#kho button", b => b.dataset.l === l); chon("#ngu button", b => b.dataset.n === CH.lang);
  $("tenquai").textContent = T(TRAN[q].ten); $("phuquai").textContent = T(TRAN[q].phu); $("ta").textContent = T(TRAN[q].ta); $("mo").dataset.q = q; $("loi3d").hidden = !no3d;
  $("nang").lastChild.textContent = CH.so(sao()); $("tich").lastChild.textContent = `${daTich().length}/${TT.DS.length}`; $("diemcao").textContent = s ? SO(s) : T("Chưa có kỷ lục"); $("diemcao").className = s ? "co" : ""; $("hangcao").innerHTML = HOA(s ? KIM : "#4a5578", s ? "#7d5f28" : "#262e4c", s ? "SABC".includes(h) ? h : "C" : "–", 50);
  const H = $("huongdan"); H.replaceChildren(); if (tay.co) H.textContent = T("Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu."); else if (touch) H.textContent = T(che === "tu" ? "Chạm đúng nút hoa sen khi vòng tròn khép vừa khít." : "Kéo bên trái để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy."); else for (const [ks, t] of che === "tu" ? [[[["J"], ["K", "k"], ["L", "l"]], "bấm khi vòng tròn khép vừa khít"]] : [[[["W A S D", "w"]], "chạy"], [[["Cách", "w"]], "nhảy"], [[["J"]], "cào"], [[["K", "k"]], "ném sen, giữ để tung chưởng"], [[["L", "l"]], "né"], [[["U", "u"]], "tuyệt chiêu"]]) { const e = document.createElement("span"); ks.forEach(k => e.append(phim(...k))); e.append(T(t)); H.append(e); }
  document.body.classList.toggle("nen3", !!view && (screen === "mo" || (tamMo() && !quayDung))); for (const k in padB) padB[k].setAttribute("aria-label", k === "N" ? T("Nhảy") : k === "U" ? T("Tuyệt chiêu") : T("Nút") + " " + k);
}
document.querySelectorAll("#che button").forEach(b => b.onclick = () => { play("chon"); chonTran(ghep(b.dataset.c, doiOf(tran))); });
document.querySelectorAll("#quai button").forEach(b => b.onclick = () => { play("chon"); chonTran(ghep(cheOf(tran), b.dataset.q)); });
document.querySelectorAll("#kho button").forEach(b => b.onclick = () => { store.set("kho", b.dataset.l); if (!store.get("kho")) sim.setLevel(b.dataset.l); play("chon"); record(); });
document.querySelectorAll("#ngu button").forEach(b => b.onclick = () => { CH.lang = b.dataset.n; store.set("ngu", CH.lang); play("chon"); record(); tick(); setSound(A.on); });
$("vao").onclick = () => { if (!ready()) { if (failed) location.reload(); return; } begin(); $("vao").blur(); };
$("dung").onclick = () => pause(); $("cai").onclick = e => { e.currentTarget.blur(); audioStart(); moCai(); }; $("nang").onclick = () => { audioStart(); play("chon"); moNang(); }; $("tich").onclick = () => { audioStart(); play("chon"); moTich(); }; $("tieng").onclick = e => { setSound(!A.on); e.currentTarget.blur(); }; $("full").onclick = e => { e.currentTarget.blur(); try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); } catch {} };
if (!document.documentElement.requestFullscreen) $("full").hidden = true;
const CODE = { KeyJ: "J", KeyK: "K", KeyL: "L", ArrowLeft: "J", ArrowDown: "K", ArrowRight: "L" };
addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape" || e.code === "KeyP") { if (screen === "choi") pause(); else if (screen === "dung") hop.querySelector("button").click(); else if (tamMo()) dongBang(); return; } if (screen === "mo" && e.code === "Enter" && !e.target.closest("button,input")) { $("vao").click(); return; } if (e.code === "KeyM") { setSound(!A.on); return; }
  if (screen !== "choi") return; if (td && (e.code === "KeyU" || e.code === "KeyR")) { e.preventDefault(); if (!e.repeat) nhan("U"); return; } if (td && !ar.tu) { if (/^(Key[WASDQEJKL]|Arrow\w+|Space|Shift\w+)$/.test(e.code)) e.preventDefault(); else return; giu.add(e.code); const k = { KeyJ: "J", KeyK: "K", KeyL: "L", Space: "N", ShiftLeft: "L", ShiftRight: "L" }[e.code]; if (k && !e.repeat) nhan(k); return; }
  const k = CODE[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) nhan(k);
});
addEventListener("keyup", e => { giu.delete(e.code); const k = CODE[e.code]; if (k && !(td && !ar.tu && e.code.startsWith("Arrow"))) tha(k); });
const nhan = k => { if (screen !== "choi") return; if (td) ar.press(k); else if (k !== "N" && k !== "U") sim.press(k); }, tha = k => { if (td) ar.release(k === "*" ? "K" : k); else sim.release(k); };
const pad = $("pad");
for (const k of "JKLNU") { const b = el("button"); b.className = "p" + k;  b.innerHTML = k === "N" ? HOA("#8fc7ff", "#4a6d9c", "⤒") : HOA(MAU[k], TOI[k], k === "U" ? "★" : k); b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add("an"); nhan(k); }); for (const n of ["pointerup", "pointercancel"]) b.addEventListener(n, () => { b.classList.remove("an"); tha(k); }); b.addEventListener("contextmenu", e => e.preventDefault()); pad.append(b); padB[k] = b; }
function pads() { const s = smN(), free = td && !s; for (const k in padB) padB[k].classList.toggle("goi", screen === "choi" && (k === "U" || (!!s && s.mode === "qte" && s.key === k))); document.body.classList.toggle("tay", free); document.body.classList.toggle("du", duTruoc = duNo()); }
/* tay cầm: A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu, Start tạm dừng; ở menu dùng cần trái hoặc phím chữ thập để chọn */
const tay = { x: 0, y: 0, rx: 0, co: false, cu: [], cho: 0 }, NUT = { 0: "N", 1: "L", 2: "J", 3: "K", 5: "L", 6: "K", 7: "U" }, layTay = () => { try { return navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === "standard") : null; } catch { return null; } };
function lac(ms, manh, nhe) { if (!tay.co || cai("rung") === "0") return; const g = layTay(), v = g && g.vibrationActuator; if (v && v.playEffect) try { const p = v.playEffect("dual-rumble", { duration: ms, strongMagnitude: manh, weakMagnitude: nhe }); if (p) p.catch(() => {}); } catch {} }
function chonKe(dx, dy) {
  const o = screen === "mo" ? $("mo") : hop, L = [...o.querySelectorAll("button:not(:disabled),input")].filter(e => e.offsetParent), a = document.activeElement; if (!L.length) return; if (!L.includes(a)) { (screen === "mo" ? $("vao") : L[L.length - 1]).focus(); return; }
  const r0 = a.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2; let t = null, td_ = 1e9; for (const e of L) { if (e === a) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - x0, y = r.top + r.height / 2 - y0, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 4 && f + s * 2.2 < td_) { td_ = f + s * 2.2; t = e; } } if (t) { t.focus(); play("chon", .5); }
}
function tayCam() {
  const g = layTay(); if (!!g !== tay.co) { tay.co = !!g; tay.cu = []; if (screen === "mo") record(); } if (!g) { tay.x = tay.y = tay.rx = 0; return; } const ax = i => { const v = g.axes[i] || 0; return Math.abs(v) < .18 ? 0 : v; }, bam = g.buttons.map(b => b.pressed), moi = i => bam[i] && !tay.cu[i], nha = i => !bam[i] && tay.cu[i]; tay.x = ax(0); tay.y = -ax(1); tay.rx = ax(2);
  if (screen === "choi") { if (moi(9)) pause(); else for (const i in NUT) { if (moi(i)) nhan(NUT[i]); else if (nha(i) && NUT[i] !== "N") tha(NUT[i]); } }
  else { const dx = (bam[15] || tay.x > .6) - (bam[14] || tay.x < -.6), dy = (bam[13] || tay.y < -.6) - (bam[12] || tay.y > .6); if (!dx && !dy) tay.cho = 0; else if (now > tay.cho) { chonKe(dx, dx ? 0 : dy); tay.cho = now + .22; } if (moi(0)) { const a = document.activeElement; if (a && a.click && a !== document.body) a.click(); else chonKe(0, 1); } else if (moi(1) && tamMo()) dongBang(); else if (moi(9) && screen === "dung") hop.querySelector("button").click(); }
  tay.cu = bam;
}
/* cần ảo cho điện thoại */
{ const can = $("can"), num = can.firstElementChild; let id = null, r0 = null; const di = e => { const R = r0.width / 2, x = (e.clientX - r0.left - R) / R * 1.25, y = (e.clientY - r0.top - R) / R * 1.25, l = Math.max(1, Math.hypot(x, y)); phim3.x = x / l; phim3.y = -y / l; num.style.transform = `translate(${x / l * 38}px,${y / l * 38}px)`; };
  can.addEventListener("pointerdown", e => { e.preventDefault(); id = e.pointerId; r0 = can.getBoundingClientRect(); try { can.setPointerCapture(id); } catch {} di(e); }); can.addEventListener("pointermove", e => { if (e.pointerId === id) di(e); }); for (const n of ["pointerup", "pointercancel"]) can.addEventListener(n, e => { if (e.pointerId === id) { id = null; phim3.x = phim3.y = 0; num.style.transform = ""; } }); }
/* chuột: trái cào, phải giữ để ném sen; ngón tay kéo trên cảnh để xoay góc nhìn */
{ let id = null, x0 = 0; $("san").addEventListener("pointerdown", e => { if (!td || screen !== "choi" || ar.tu || e.target.closest("button")) return; e.preventDefault(); if (e.pointerType === "mouse") nhan(e.button === 2 ? "K" : "J"); else { id = e.pointerId; x0 = e.clientX; } }); addEventListener("pointermove", e => { if (e.pointerId === id) { view.orbit((x0 - e.clientX) * .008); x0 = e.clientX; } }); addEventListener("pointerup", e => { if (e.pointerId === id) id = null; if (td && e.pointerType === "mouse" && e.button === 2) tha("K"); }); }
$("san").addEventListener("pointerdown", e => { if (screen !== "choi" || !hot || e.target.closest("button")) return; const r = HC.getBoundingClientRect(), s = S * r.width / HC.width, x = (e.clientX - r.left - r.width / 2) / s, y = -(e.clientY - r.top - r.height / 2) / s; if (Math.hypot(x - hot.x, y - hot.y) < hot.r) { e.preventDefault(); nhan("*"); } });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (!e.target.closest || !e.target.closest("#pad")) { sim.release("*"); if (td && ar.tu) ar.release("*"); } });
addEventListener("blur", () => { sim.release("*"); if (!window.HS_TEST) pause(); }); document.addEventListener("visibilitychange", () => { if (document.hidden && !window.HS_TEST) { pause(); if (A.ctx) A.ctx.suspend(); } else if (A.ctx) A.ctx.resume(); });
document.addEventListener("contextmenu", e => { if (touch || (td && screen === "choi")) e.preventDefault(); });

/* trang được cập nhật khi đang chơi: giữ lại ván dở */
const hotk = window.claude && window.claude.hot, KEEP = ["g", "next", "hp", "score", "streak", "best", "count", "keys", "taps", "retries", "revived", "bossG", "levelId"];
if (hotk && hotk.snapshot) hotk.snapshot(() => !td && !dan && (screen === "choi" || screen === "dung") ? { van: Object.fromEntries(KEEP.map(k => [k, sim[k]])) } : {});
const restore = d => { if (d && d.van && LEVELS[d.van.levelId]) { sim.setLevel(d.van.levelId); sim.reset(); Object.assign(sim, d.van); sim.back = Math.max(0, sim.g - 1); go("choi"); pause(); } };
if (hotk && hotk.ready) hotk.ready(restore);
$("cai").hidden = false; setSound(A.on); record(); fit(); loadAll();
window.HS = { chu: CH, moCai, moNang, moTich, ghiTich, themSao, go, record, sim, frame, onTd, batDauTd, chonTran, hoc, get ar() { return ar; }, get view() { return view; }, get td() { return td; }, get ready() { return !!ready(); }, get tran() { return tran; }, get screen() { return screen; }, get cached() { return cache.size; }, get audio() { return A; }, get img() { return lastImg; }, get loaded() { return loaded; } };
}
