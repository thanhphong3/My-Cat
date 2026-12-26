/* Hạt Sao bản web: tải dữ liệu, vẽ phim + giao diện, âm thanh, điều khiển.
   Luật bấm nhịp: sim.js. Luật đánh tự do: tudo.js. Cảnh 3D thời gian thực: canh3d.js */
{
const D = window.HS_DATA, { Sim, LEVELS, lerpk, clamp } = window.HSim, $ = i => document.getElementById(i), CH = window.HChu, T = CH.t, SO = CH.so;
const MUC = "#0b0e1c", NGOC = "#3ff0c8", SANHO = "#ff7a6b", KIM = "#ffcf6a", KEM = "#fff1d6", TIM = "#e254e8", TRANG = "#ffffff";
const MAU = { J: NGOC, K: KIM, L: SANHO, U: "#b99bff" }, TOI = { J: "#1f8f7b", K: "#9c7c3a", L: "#9c4a42", U: "#5f45a8" }, TAU = Math.PI * 2;
/** ba cấp tuyệt chiêu: màu, màu sẫm, tên, lúc hiện tên trong cảnh và tên hiện bao lâu (giây) */
const CAPNO = [null, [NGOC, "#1f8f7b", "LIÊN HOA PHÁO", .3, .85], ["#b99bff", "#5f45a8", "VẠN LIÊN TINH TRẢM", .5, .75], [KIM, "#9c6c1c", "HẠT SAO GIÁNG THẾ", 1.42, .85]];
const store = { get: k => { try { return localStorage.getItem("hatsao." + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem("hatsao." + k, v); } catch {} } };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
if (touch) document.body.classList.add("cham");
/* tran = chế độ + đối thủ: "cua", "rong", "anh", "coc", "ly", "roi", "rua", "buom", "lien" (tự do); "nhip" (tự chạy, Giáp Uyên), còn lại thêm đuôi "tu" (tự chạy): "rongtu", "anhtu", "coctu"..., "lientu"; "dem" là Đêm Vô Tận; "lien" là Liên chiến, đánh lần lượt cả hai. Tự chạy đánh theo kịch bản điện ảnh trong kich.js; máy không mở được 3D thì "nhip" là phim dựng sẵn */
const T_ = window.HTudo, { Arena, MOC, KIET, TUYET } = T_, NC = window.HNang, TT = window.HThanhTich, HP = window.HPhuc, PKI = window.HPhuKien, HT = window.HHanh, BUA = window.HBua, HOI_ = window.HHoi.DS, TRAN = {
  cua: { ten: "Giáp Uyên", phu: "Hộ thần đáy hồ", ta: "Cua đá già hơn cả hồ sen. Nhắm lõi sáng mà đánh." },
  rong: { ten: "Đăng Long", phu: "Rồng đèn lồng", ta: "Rồng kết từ đèn lồng bị bỏ quên. Đánh trả đèn lửa về phía nó." },
  anh: { ten: "Nguyệt Ảnh", phu: "Cái bóng của Mặc Liên", ta: "Nhanh như bạn, cào như bạn. Khi vầng trăng đỏ dựng lên thì đừng cào, hãy tung chưởng." },
  coc: { ten: "Cóc Tía", phu: "Cậu ông Trời", ta: "Nhảy dồn, thè lưỡi, gọi sét. Khi nó há miệng hút gió, tung chưởng thẳng vào miệng cho nghẹn." },
  ly: { ten: "Kim Lý", phu: "Cá chép muốn hoá rồng", ta: "Lặn mất rồi vọt lên ngay dưới chân. Nó đang bay trên không thì tung chưởng hoặc bổ nhào cho rơi." },
  roi: { ten: "Chú Tễu", phu: "Con rối của phường múa nước", ta: "Đánh theo nhịp trống. Chú quay lưng thì cứ cào, chú ngoảnh lại thì đứng im." },
  rua: { ten: "Kim Quy", phu: "Rùa thần giữ gươm", ta: "Mai cứng, gươm dài. Nó thu mình lăn tới thì phản đòn hoặc tung chưởng để lật ngửa." },
  buom: { ten: "Dạ Điệp", phu: "Bướm đêm nuốt đèn", ta: "Rắc phấn, quạt gió, hoá thành bốn con. Chỉ con có đèn sáng dưới bụng là thật." },
  lien: { ten: "Liên chiến", phu: "Hai trận trong một đêm", ta: "Giáp Uyên rồi tới Đăng Long. Giữa hai trận chỉ kịp hồi một phần máu." },
  tap: { ten: "Phòng tập", phu: "Không gục, không tính điểm", ta: "Chọn đối thủ, chọn đòn, chọn tốc độ rồi tập tới khi quen tay." },
  hanh: { ten: "Hành trình", phu: "Tám mảnh sao, tám chương", ta: "Đánh lần lượt tám đối thủ. Thắng ai thì học được một chiêu của người đó." },
  dem: { ten: "Đêm Vô Tận", phu: "Trụ được bao lâu thì trụ", ta: "Thắng một tầng, chọn một phúc sen. Boss mạnh dần, mỗi đêm một kiểu đánh." } };
CH.lang = ["vi", "en"].includes(store.get("ngu")) ? store.get("ngu") : /^vi\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || "") ? "vi" : "en"; let chang = 0, luot = null;      // chang: Liên chiến đang ở trận thứ mấy, tính từ 0; luot: đêm đang chơi trong Đêm Vô Tận
const CHI = window.HChieu, DSQ = Object.keys(CHI.DON), tapQuai = () => DSQ.includes(store.get("tap.quai")) ? store.get("tap.quai") : "cua";      // tap: Phòng tập, bài tập nhớ trong tap.*
/* hanh: Hành trình (hanhtrinh.js). hanh.xong là số chương đã xong, hanh.chuong là chương đang chọn. Liên chiến có bản hai trận và bản cả tám boss (lien.dai), tự chạy chỉ có bản hai trận */
const hanhXong = () => Math.min(HT.N, Math.max(0, Math.floor(+store.get("hanh.xong") || 0))), chuong = () => { const n = store.get("hanh.chuong"); return Math.min(HT.N - 1, hanhXong(), n ? Math.max(0, Math.floor(+n) || 0) : 9); }, lienDai = t => t === "lien" && store.get("lien.dai") === "8", dsLien = t => HT.LIEN[lienDai(t) ? "dai" : "ngan"];
const docDs = k => { try { return JSON.parse(store.get(k) || "[]"); } catch { return []; } }, buaCo = () => BUA.loc(docDs("bua.co")), buaDeo = () => BUA.deo(buaCo(), docDs("bua.deo"));
const laLien = t => t.startsWith("lien"), RIENG = ["dem", "tap", "hanh"], ghep = (che, quai) => RIENG.includes(quai) ? quai : quai === "lien" ? che === "do" ? "lien" : "lientu" : che === "do" ? quai : quai === "cua" ? "nhip" : quai + "tu", cheOf = t => t === "nhip" || t.endsWith("tu") ? "tu" : "do", quaiOf = t => t === "tap" ? tapQuai() : t === "hanh" ? HT.CHUONG[chuong()].quai : t === "dem" ? luot ? luot.quai : "cua" : laLien(t) ? dsLien(t)[Math.min(chang, dsLien(t).length - 1)] : t === "nhip" ? "cua" : t.replace(/tu$/, ""), doiOf = t => RIENG.includes(t) ? t : laLien(t) ? "lien" : quaiOf(t), smN = () => td ? ar && ar.tu : sim;
const DOB = "#ff4a5e", MAU_HOI = { coc: "#8fbcff", ly: "#ffc45a", roi: "#ff7a4a", rua: "#5dffa8", buom: "#bd92ff" }, mauQuai = q => MAU_HOI[q] ? MAU_HOI[q] : q === "cua" ? TIM : q === "anh" ? DOB : SANHO; let tran = ["cua", "rong", "anh", "nhip", "rongtu", "lien", "lientu", ...RIENG, "anhtu", ...Object.keys(HOI_).flatMap(q => [q, q + "tu"])].includes(store.get("tran")) ? store.get("tran") : "hanh", td = false, ar = null, view = null, no3d = false, dan = false; const phim3 = { x: 0, y: 0 }, giu = new Set();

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
  try { await get("https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"); tien3 = .35; tick(); await get("data/mohinh.js"); tien3 = .85; tick(); await new Promise(r => setTimeout(r, 30)); view = window.HCanh(window.THREE, $("ba"), window.HS_MODELS, mucHinh()); view.long(HP.long(longMac())); view.deo(pkDeo()); view.nghe = (n, v, rate) => { if (n === "sam") sam(v); else if (n === "keu") gam(ar.quai, v); else if (n === "trong") trongCai(v, rate); else if (screen === "choi") once(n, .05, v, rate * (.97 + Math.random() * .06)); }; apCai(); fit(); record(); }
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
/** tiếng sét phóng gần và tiếng băng, cũng tổng hợp */
function xet(v = 1) {
  if (!A.on_) return; const x = A.ctx, t = x.currentTime, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), o = x.createOscillator(), h = x.createGain(); s.buffer = A.on_; f.type = "bandpass"; f.Q.value = .7; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(700, t + .3); g.gain.setValueAtTime(0, t); for (let i = 0; i < 9; i++) { g.gain.linearRampToValueAtTime(.95 * v * (1 - i / 9), t + .004 + i * .032); g.gain.linearRampToValueAtTime(.18 * v * (1 - i / 9), t + .02 + i * .032); } g.gain.linearRampToValueAtTime(.0001, t + .36);
  o.type = "sawtooth"; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(42, t + .25); h.gain.setValueAtTime(.26 * v, t); h.gain.exponentialRampToValueAtTime(.001, t + .28); s.connect(f).connect(g).connect(A.sfx); o.connect(h).connect(A.sfx); s.start(t, Math.random() * 2); s.stop(t + .4); o.start(t); o.stop(t + .3);
}
function tiengBang(v = 1) { if (!A.on_) return; const x = A.ctx, t = x.currentTime; [1960, 2637, 3520, 4699].forEach((q, i) => { const o = x.createOscillator(), g = x.createGain(); o.frequency.value = q * (.98 + Math.random() * .04); g.gain.setValueAtTime(0, t + i * .035); g.gain.linearRampToValueAtTime(.10 * v, t + i * .035 + .005); g.gain.exponentialRampToValueAtTime(.0008, t + i * .035 + .7); o.connect(g).connect(A.sfx); o.start(t); o.stop(t + .9); }); }
/* ---- nhạc riêng của từng đối thủ (nhac.js): tính lúc vào trận, ba lớp chạy khớp nhau, chỉ giữ ba bài gần nhất cho đỡ tốn bộ nhớ */
const HN = window.HNhac, BN = new Map(), KEU = {}, CHOK = {}; BN.hien = null;
const boDem = ch => { const b = A.ctx.createBuffer(ch.length, ch[0].length, HN.SR); ch.forEach((c, i) => b.copyToChannel(c, i)); return b; };
async function soanNhac(q) {
  if (!A.ctx || !HN.BAI[q]) return; if (HN.KEU[q] && !KEU[q] && !CHOK[q]) { CHOK[q] = 1; HN.viec("keu", [q]).then(y => { KEU[q] = boDem([y]); }, () => {}); }
  if (BN.has(q)) { const b = BN.get(q); BN.delete(q); BN.set(q, b); return; } const b = { lop: null, loi: false }; BN.set(q, b);
  for (const [k, v] of BN) if (BN.size > 3 && k !== q && k !== BN.hien) { dungNhac(v); BN.delete(k); }
  try { b.lop = (await Promise.all([0, 1, 2].map(i => HN.viec("lam", [q, i])))).map(boDem); } catch (e) { console.warn("Không soạn được nhạc", q, e); b.loi = true; }
}
function dungNhac(b) { if (!b || !b.g) return; const t = A.ctx.currentTime; b.g.forEach((g, i) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .25); b.s[i].stop(t + 1.5); }); b.g = b.s = null; }
/** chỉnh độ to ba lớp của bài đang cần; đổi bài thì bài cũ lịm dần */
function mixRieng(q, v) {
  if (BN.hien !== q) { for (const b of BN.values()) dungNhac(b); BN.hien = q; } if (!q) return; const b = BN.get(q); if (!b) { soanNhac(q); return; } if (!b.lop) return;
  if (!b.g) { const t = A.ctx.currentTime + .06; b.s = b.lop.map(x => { const s = A.ctx.createBufferSource(); s.buffer = x; s.loop = true; return s; }); b.g = b.s.map(s => { const g = A.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(A.mus); s.start(t); return g; }); }
  b.g.forEach((g, i) => g.gain.setTargetAtTime(v[i], A.ctx.currentTime, i ? .5 : .25));
}
function phatKeu(q, v = 1) { const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = KEU[q]; s.playbackRate.value = .96 + Math.random() * .08; g.gain.value = v; s.connect(g).connect(A.sfx); s.start(); live.add(s); s.onended = () => live.delete(s); }
const live = new Set(), film = new Set();
const level = (n, v, k = .25) => { const l = A.loops[n]; if (l) l.g.gain.setTargetAtTime(v, A.ctx.currentTime, k); };
function duck(d = .45, t = .5) { if (!A.mus) return; const n = A.ctx.currentTime, g = A.mus.gain; g.cancelScheduledValues(n); const v = .85 * TO[cai("nhac")]; g.setTargetAtTime(v * (1 - d), n, .02); g.setTargetAtTime(v, n + .12, t); }
function setSound(on) { A.on = on; store.set("tieng", on ? "1" : "0"); if (A.master) A.master.gain.setTargetAtTime(on ? .9 : 0, A.ctx.currentTime, .03); $("song").setAttribute("d", on ? "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" : "M17 9.5l5 5M22 9.5l-5 5"); $("tieng").setAttribute("aria-label", T(on ? "Tắt âm thanh" : "Bật âm thanh")); danhCai("am", on ? "1" : "0"); }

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
/** số sát thương: những đòn nhẹ nối nhau cộng dồn vào một con số thay vì mỗi đòn một số; đòn mạnh có số riêng, số cũ nhường chỗ */
function soDon(d, nhom, o = {}) {
  const T0 = nhom === "nang" ? 0 : .6, cu = nhom && fx.find(f => f.type === "so3" && f.nhom === nhom && now - f.t < T0 && now - f.t0 < 2.2); if (cu) { cu.dmg = Math.round(+cu.dmg + +d.dmg); cu.cm = cu.cm || d.cm; cu.t = now; cu.lan++; Object.assign(cu, { x: d.x, y: d.y, z: d.z }); return; }
  if (nhom === "nang") for (const f of fx) if (f.type === "so3" && f.nhom === "nang") f.t = Math.min(f.t, now - f.life * .72); const ben = view && view.cam.ben < 0 ? -1 : 1, z = doc3 ? .62 : 1, cho = { nhe: [98, -20], nang: [62, 62], phu_lua: [132, -66], phu_sen: [60, -74], phu_set: [152, 22], phu_bong: [-66, 78], phu_bang: [0, 118] }[nhom];
  add("so3", nhom === "nhe" ? .75 : .85, { ...d, dmg: Math.round(d.dmg), nhom, t0: now, lan: 1, dx: cho ? ben * cho[0] * z : leSo(d.k), y0: cho ? cho[1] * z : 0, ...o });
}
const HEMAU = { lua: "#ff8a3a", set: "#a9c9ff", bong: "#c39aff", sen: NGOC, bang: "#9fe6ff", trang: KIM, mau: "#ff5470" };
/** âm thanh và số sát thương của phúc sen, đòn mới, phong độ */
function tiengPhep(n, d) {
  if (n === "phu") { if (d.k === "set") { xet(d.no ? 1 : .6); if (d.no) { play("trungnang", .8, .75); lac(120, .7, .7); } } else if (d.k === "lua") once("phunlua", 1.4, .16, 1.7); else if (d.k === "bong") once("cao1", .05, .8, .72); else if (d.k === "sen") once("nosen", .1, .3, 1.5); else { tiengBang(1); play("songda", .8, 1.3); bao("BĂNG VỠ!", HEMAU.bang, 60); lac(200, 1, .8); } if (d.dmg >= 1) soDon(d, "phu_" + d.k, { nang: d.no || d.k === "bang" || d.k === "set", nho: d.k === "lua" || d.k === "sen", col: HEMAU[d.k] }); }
  else if (n === "luot") { play("cao2", .9, 1.3); play("ne", .5, 1.3); store.set("dahocluot", "1"); } else if (n === "bo") { play("nhay", .8, .7); store.set("dahocbo", "1"); } else if (n === "bodat") { play("dap", 1, .75); once("damda", .1, .55, 1.35); duck(.3, .3); lac(110, .8, .5); if (navigator.vibrate) navigator.vibrate(25); }
  else if (n === "phongdo") { pdLen = now; play("hoanhao", .22 + .07 * d, .68 + .1 * d); } else if (n === "bang") tiengBang(1); else if (n === "giapvo") { play("songda", .55, 1.7); tiengBang(.6); bao(d ? "VỎ ĐÁ ĐỠ ĐÒN!" : "KHIÊN SEN ĐỠ ĐÒN!", NGOC, 44); } else if (n === "giapmoc") play("hien", .6, 1.4); else return n === "khat"; return true;
}
/** âm thanh và chữ báo của Nguyệt Ảnh */
function tiengAnh(d) {
  const k = d.k, r = .94 + Math.random() * .12;
  if (k === "ha") { play("songda", .9, .9); play("dap", 1, .7); lac(260, .7, .7); } else if (k === "ngam") once("canhbao", .2, .55, 1.25); else if (k === "luot") { play("ne", .8, .72); play("laotoi", .45, 1.5); } else if (k === "vung") { play("cao" + (d.nang ? 2 : d.n % 2), d.nang ? 1 : .8, d.nang ? .62 : .78 * r); if (d.nang) play("quet", .5, 1.2); }
  else if (k === "nem") { play("ban", .8, .7); play("cao2", .6, 1.2); } else if (k === "nhay") { play("nhay", .9, .7); once("canhbao", .2, .5, 1.25); } else if (k === "nen") { play("damda", .9, 1.2); lac(140, .8, .6); }
  else if (k === "thu") { play("hien", .8, .6); once("canhbao", .1, .5, .8); if ((+store.get("dahocthu") || 0) < 4) { fx = fx.filter(f => f.type !== "bao2"); add("bao2", 1.6, { text: ar.m.sen >= ar.giaSen ? "THẾ THỦ! GIỮ K ĐỂ TUNG CHƯỞNG" : "THẾ THỦ! ĐỪNG CÀO", col: KEM, s: 30 }); } } else if (k === "chan") { play("trungnang", .5, 1.9); if (d.d !== "sen" && d.d !== "phan") bao(d.d === "doc" ? "BỊ ĐỌC BÀI!" : "BỊ CHẶN!", DOB, 50, null, .8); }
  else if (k === "vothu") { store.set("dahocthu", (+store.get("dahocthu") || 0) + 1); play("songda", .9, 1.4); play("hoanhao", .7, 1.1); bao("PHÁ THẾ THỦ!", KIM, 64); duck(.4, .5); lac(160, .9, .7); } else if (k === "bien") play("ne", .7, .55); else if (k === "hien") { play("hien", .5, .7); once("canhbao", .1, .5, 1.3); }
  else if (k === "bong") { play("tuongtia", .6, 1.4); once("canhbao", .1, .5); } else if (k === "chem") { play("cao2", .9, .8 * r); play("ne", .5, .8); } else if (k === "nguyet") { play("gamrong", .7, 1.5); play("tuongtia", .8, .7); duck(.4, .8); } else if (k === "ve") play("cao1", .7, .6); else if (k === "xet") { if (d.h.dai) once("cao2", .06, 1, .55); if (d.h.dai) once("trungnang", .1, .5, 1.5); }
  else if (k === "tung") { play("nhay", .8, .6); bao("TUNG LÊN KHÔNG!", KIM, 46, null, .8); } else if (k === "nenxuong") { play("songda", .8, 1); lac(160, .9, .6); } else if (k === "tra") { play("trung", .8, 1.1 + .16 * d.qua); play("cao0", .7, 1 + .12 * d.qua); bao(CH.qua(d.qua), d.qua > 2 ? KIM : DOB, 34 + 8 * d.qua, null, .7); } else if (k === "thangtra") { play("hoanhao", 1, .9 + .1 * d.qua); bao("THẮNG LƯỢT TRẢ ĐÒN!", KIM, 52); }
}
/** tiếng gầm của từng con. nhac.js có tiếng riêng thì dùng, chưa tính xong thì mượn hai tiếng gầm có sẵn, đổi cao độ cho hợp vóc dáng */
const GAM = { cua: ["gamcua", 1], rong: ["gamrong", 1], anh: ["gamrong", 1.6], coc: ["gamcua", 1.45], ly: ["gamrong", 1.3], rua: ["gamcua", .72], buom: ["gamrong", 2] }, gam = (q, v = 1) => { if (q === "roi") { trongCai(v); trongCai(v * .8, 1.3, .14); trongCai(v, .9, .28); play("hien", .6 * v, 1.2); } else if (KEU[q]) phatKeu(q, v); else { const [n, r] = GAM[q] || GAM.cua; play(n, v, r); } };
/** tiếng trống cái của Chú Tễu: mặt trống trầm xuống dần, thêm tiếng dùi chạm da; tre: gõ trễ mấy giây */
function trongCai(v = 1, cao = 1, tre = 0) { if (!A.on_) return; const x = A.ctx, t = x.currentTime + tre, o = x.createOscillator(), g = x.createGain(), p = x.createOscillator(), h = x.createGain(); o.frequency.setValueAtTime(168 * cao, t); o.frequency.exponentialRampToValueAtTime(62 * cao, t + .16); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.85 * v, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + .5); p.type = "triangle"; p.frequency.setValueAtTime(720 * cao, t); p.frequency.exponentialRampToValueAtTime(180 * cao, t + .05); h.gain.setValueAtTime(.30 * v, t); h.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(A.sfx); p.connect(h).connect(A.sfx); o.start(t); p.start(t); o.stop(t + .55); p.stop(t + .1); }
/** lời nhắc cho chiêu riêng của từng con: chỉ hiện tới khi người chơi đã hoá giải được vài lần */
const nhac = (id, s) => { if ((+store.get("dahoc." + id) || 0) < 3) { fx = fx.filter(f => f.type !== "bao2"); add("bao2", 2.1, { text: s, col: KEM, s: 28 }); } }, giai = (id, s) => { store.set("dahoc." + id, (+store.get("dahoc." + id) || 0) + 1); fx = fx.filter(f => f.type !== "bao2"); play("hoanhao", .9, 1.1); play("songda", .7, 1.4); bao(s, KIM, 62); duck(.4, .5); lac(160, .9, .7); };
/** âm thanh và chữ báo của năm đối thủ hội hồ sen */
function tiengHoi(d) {
  const k = d.k, q = ar.quai, r = .94 + Math.random() * .12;
  if (k === "xet") { if (d.h.src === "guom") once("cao2", .05, .7, 1.35 * r); else if (d.h.dai) once("cao2", .06, 1, .55); } else if (k === "ngam") once("canhbao", .2, .5, { coc: .9, ly: 1.2, roi: 1.3, rua: .75, buom: 1.5 }[q]); else if (k === "nen") { play("songda", d.to ? 1 : .8, d.to ? .8 : 1.15); lac(d.to ? 220 : 130, .8, .6); } else if (k === "roi" || k === "nhu") play("damda", .9, .9); else if (k === "tanbui") once("ne", .1, .8, 1.3);
  else if (k === "chan") { play("trungnang", .45, 1.9); if (d.d !== "sen" && d.d !== "phan") bao("BỊ CHẶN!", mauQuai(q), 46, null, .7); }
  else if (k === "goi") { gam(q, .7); if (q === "coc") sam(.8); else play("hien", .9, .7); } else if (k === "bong" && q === "coc") once("ban", .05, .5, .55 * r); else if (k === "keu") { gam(q); sam(.7); } else if (k === "dap") once("dap", .15, .35, .6); else if (k === "nhay") play("nhay", .9, .55); else if (k === "luoi") { play("quet", .8, 1.6); play("trung", .6, .7); } else if (k === "hut0") { play("canhbao", .6, .7); nhac("coc", "NÓ SẮP HÚT GIÓ! GIỮ K, TUNG CHƯỞNG VÀO MIỆNG"); } else if (k === "hut") play("laotoi", 1, .5); else if (k === "nuot") { play("damda", 1, .7); bao("BỊ ĐỚP!", MAU_HOI.coc, 46, null, .8); } else if (k === "nghen") { giai("coc", "NGHẸN RỒI!"); play("gamcua", .7, 2); }
  else if (k === "lan") play("dap", 1, .6); else if (k === "vot") { play("damda", 1, 1.1); play("ne", .8, .6); } else if (k === "luot") play("laotoi", .9, 1.3); else if (k === "vay") { play("cao0", .7, 1.5 * r); play("ban", .5, 1.4); } else if (k === "quay") { play("quet", .8, .9 * r); play("dap", .8, .8); } else if (k === "cong") { gam(q); play("tuongtia", .8, .7); duck(.4, .8); nhac("ly", "CÁ VƯỢT VŨ MÔN! TUNG CHƯỞNG LÚC NÓ BAY"); } else if (k === "rot") giai("ly", d.mon ? "RỚT VŨ MÔN!" : "RƠI RỒI!");
  else if (k === "chao") { gam(q); play("hoanhao", .6, .8); } else if (k === "gay") { trongCai(d.nang ? 1 : .7, d.nang ? .85 : 1.1); play("cao" + (d.nang ? 2 : d.n % 2), .8, d.nang ? .7 : r); } else if (k === "nem") { play("ban", .7, 1.2); play("ne", .6, 1.4); } else if (k === "xoay") play("laotoi", .9, 1.1); else if (k === "chong") play("choang", .6, 1.3); else if (k === "phao") play("phunlua", .5, 1.8); else if (k === "hat") { [0, .22, .44, .66].forEach((s, i) => trongCai(.35, i % 2 ? 1.9 : 1.6, s)); if (!d.n) nhac("roi", "CHÚ TỄU NGOẢNH LẠI THÌ ĐỨNG IM!"); } else if (k === "nhin") { play("canhbao", .9, 1.6); trongCai(1, 1.3); bao("ĐỨNG IM!", MAU_HOI.roi, 60, null, .9); } else if (k === "bat") { play("tuongtia", .7, 1.6); bao("BỊ BẮT QUẢ TANG!", MAU_HOI.roi, 46, null, .9); } else if (k === "khen") giai("roi", "ĐỨNG IM GIỎI LẮM!"); else if (k === "trong0") trongCai(.5, 1.6); else if (k === "trong") { trongCai(1, .85); lac(110, .6, .7); }
  else if (k === "guom0") { gam(q); play("hien", .8, .7); play("hoanhao", .5, .7); } else if (k === "chem") { play("cao2", 1, .55 * r); play("songda", .6, 1.4); lac(120, .7, .6); } else if (k === "quet") { play("quet", 1, .8); play("cao2", .7, .7); } else if (k === "giam") { play("songda", 1, .8); lac(180, .9, .6); } else if (k === "thu" || k === "doi") { once("choang", .2, .5, .7); if (k === "thu") nhac("rua", "RÙA SẮP LĂN! PHẢN ĐÒN HOẶC TUNG CHƯỞNG"); } else if (k === "lan" || k === "cham") { play("damda", 1, .8); if (k === "cham") lac(110, .7, .6); } else if (k === "lat") giai("rua", "LẬT NGỬA!"); else if (k === "day") play("dap", 1, .6);
  else if (k === "xoe") { gam(q, .8); play("hien", .8, 1.2); } else if (k === "lao") play("laotoi", .8, 1.6); else if (k === "rac") once("ban", .1, .4, 1.8 * r); else if (k === "gio") play("ne", .9, .5 * r); else if (k === "ao") { play("tuongtia", .7, 1.5); play("hien", .7, .8); nhac("buom", "CHỈ CON CÓ ĐÈN SÁNG LÀ THẬT!"); } else if (k === "that") giai("buom", "ĐÚNG CON THẬT!"); else if (k === "gia") { play("truot", .7, 1.2); bao("NHẦM RỒI!", MAU_HOI.buom, 44, null, .7); } else if (k === "aolao" || k === "xoan0") { play("canhbao", .7, 1.3); play("tuongtia", .6, 1.2); } else if (k === "ao1") play("ne", .8, .8 * r); else if (k === "xoan") once("ban", .2, .3, 1.6 * r);
}
let pdLen = -9, canhHG = false;      // canhHG: đang chiếu cảnh hạ gục hoặc tuyệt chiêu, máy ngang thì tạm ẩn nút cảm ứng
function onTd(n, d) {
  if (view) view.on(n, d); if (ar && ar.tu && onTu(n, d)) return; if (ar && ar.tap) { const c = n === "vung" ? d === 2 && "cao" : n === "ban" ? d && "chuong" : { nechuan: "ne", phandon: "phandon", luot: "luot", bodat: "bo", tram: "tram", tuyet: "tuyet" }[n]; if (c) tapGhi(c); } else if (ar && tran === "hanh") { if (n === "bodat") lamDuoc.add("bo"); else if (n === "luot" || n === "tram" || n === "phandon") lamDuoc.add(n); } const isC = ar && ar.quai === "cua", rr = .94 + Math.random() * .12;
  if (n === "anh") { tiengAnh(d); return; } if (n === "hoi") { tiengHoi(d); return; }
  if ((n === "nhay" || n === "ne" || n === "nechuan") && !ar.tu) lengKeng(n === "nechuan" ? .9 : .5);
  if (n === "vung") once("cao" + Math.min(2, d), .05, .75, d === 3 ? .75 : rr); else if (tiengPhep(n, d)) return; else if (n === "trung") { if (d.cm) once("hoanhao", .1, .4, 1.5); once(d.nang ? "trungnang" : "trung", .05, d.nang ? .9 : .7, rr); soDon(d, d.k === "tuyet" ? "" : d.nang || d.cm ? "nang" : "nhe"); if (d.nang) { duck(.25, .2); lac(70, .35, .5); } }
  else if (n === "ne") { play("ne", d ? .55 : .8, d ? .62 : rr); if (d) nhac("hoi", "NÉ LIỀN TAY THÌ HỤT HƠI! CHỜ ĐÒN TỚI HÃY NÉ"); else hoc.ne += .26; } else if (n === "nechuan") { play("nechuan"); bao(ar.khoa.has("tram") ? "NÉ CHUẨN!" : "NÉ CHUẨN! CÀO NGAY!", NGOC); duck(.6, .9); hoc.ne = 1; }
  else if (n === "phandon") { play("trungnang", 1, 1.35); play("hoanhao", .9); bao("PHẢN ĐÒN!", KIM, 76); duck(.6, .7); hoc.phan = 1; store.set("dahocphan", "1"); lac(160, .8, .8); } else if (n === "tram") { play("cao2", 1, .7); bao("TRẢM NGUYỆT!", KIM, 50); }
  else if (n === "noday") { play("hoanhao", .9, .62 + .15 * d); if (d === 3) play("hien", .8, 1.3); bao(["", "TUYỆT CHIÊU 1 SẴN SÀNG!", "TUYỆT CHIÊU 2 SẴN SÀNG!", "TUYỆT CHIÊU 3 SẴN SÀNG!"][d], CAPNO[d][0], 42 + 4 * d); pads(); }
  else if (n === "tuyet") { fx = []; if (d < 3) play("tuongtia", d === 1 ? .8 : 1, d === 1 ? 1.05 : .7); play("hien", 1, [0, 1, .7, .5][d]); duck(.8, TUYET[d].T - 1); store.set("dahoctuyet", "1"); pads(); lac(300, .2, .6); } else if (n === "tuyetxa") play("dap", .5, .8); else if (n === "tuyetno") { const k = ar.tc ? ar.tc.cap : 2; play("songda", 1, [0, .95, .65, .48][k]); play("thaden", .9, [0, 1.25, 1, .8][k]); play("trungnang", 1, [0, .8, .55, .42][k]); if (k === 3) { play("nosen", 1, .6); play("hoanhao", .8, .5); } lac(250 + 200 * k, 1, 1); if (navigator.vibrate) navigator.vibrate([[90], [90, 40, 140], [120, 40, 120, 40, 260]][k - 1]); }
  else if (n === "hoano") { play("nosen", .7, 1.35); fx = fx.filter(f => f.type !== "bao2"); add("bao2", 2.4, { text: "SEN HỒI MÁU ĐÃ NỞ", col: NGOC, s: 26 }); } else if (n === "hoimau") { play("hoanhao", .7, 1.25); add("so3", 1, { ...d, z: 1.6, dmg: "+" + d.v, nang: true, col: NGOC, dx: 0 }); }
  else if (n === "loc") { play("laotoi", .9, .65); play("canhbao", .6); } else if (n === "xoayven") { play("tuongtia", .9, .8); play("canhbao", .6); } else if (n === "nhay") play("nhay", .7, d === 2 ? 1.2 : 1); else if (n === "dap") once("dap", .1, .6); else if (n === "buoc") once("buoc", .06, .5, rr);
  else if (n === "ban") { play("ban", d ? 1 : .55, d ? .75 : 1.15 * rr); if (d) { bao("CHƯỞNG SEN!", NGOC, 46); hoc.chuong = 1; } } else if (n === "day") play("hien", .9);
  else if (n === "dau") { play("dau"); flash = [reduce ? .12 : .32, SANHO]; duck(.5, .5); lac(180, .9, .6); if (navigator.vibrate) navigator.vibrate(50); }
  else if (n === "no") { if (d.src === "gai") once("nosen", .08, .7, rr); else if (d.src === "sao") once("songda", .15, .5, 1.3 * rr); else if (d.src === "muaden") once("denno", .06, .8, rr); else if (d.src === "set") { xet(.8); once("songda", .3, .4, 1.6); } else if (d.src === "phao") once("denno", .05, .75, 1.35 * rr); else if (d.src === "guom") once("trungnang", .05, .5, 1.7 * rr); else if (d.src === "dam" && HOI_[ar.quai] && ar.quai !== "roi") return; else if (d.src !== "den") play("songda"); } else if (n === "song") once("damda", .2, .7); else if (n === "quet") play("quet"); else if (n === "tia") { play("chop" in D.clips ? "chop" : "trungnang", .7, .6); }
  else if (n === "denno") once("denno", .08, .9, rr); else if (n === "phan") { play("hoanhao", .7, 1 + .1 * (d.qua || 0)); if (!d.qua) bao("ĐÁNH TRẢ!", KIM, 44); } else if (n === "thaden1") once("canhbao", .1, .4, 1.2);
  else if (n === "choang") { play("choang"); bao("CHOÁNG! DỒN ĐÒN!", KIM); } else if (n === "pha") { gam(ar.quai); tenPha = [now, d]; fx = fx.filter(f => f.type !== "bao"); lac(400, .6, .9); duck(.4, .6); }
  else if (n === "quai") { if (ar.D && d !== "quet") return; if (d === "dam" || d === "quet") once("canhbao", .2, .55); else if (d === "tia") play("tuongtia", .8); else if (d === "gai" || d === "nhay") once("choang", .3, .5, 1.3); else if (d === "mua") { play(isC ? "gamcua" : "gamrong", .7, 1.15); once("canhbao", .2, .5); } }
  else if (n === "laoven") { play("canhbao", .6); play("gamrong", .5, 1.25); } else if (n === "lao") play("laotoi"); else if (n === "luaven") play("tuongtia", .7, 1.1); else if (n === "lua") play("phunlua"); else if (n === "vong") { play("laotoi", .8, .8); play("canhbao", .6); } else if (n === "nhaylen") play("damda", .9, .8); else if (n === "duoiven") { play("canhbao", .6); play("gamrong", .35, 1.5); } else if (n === "duoi") { play("quet", .9, .8); once("laotoi", .1, .5, 1.3); } else if (n === "troiven") play("gamrong", .45, 1.35); else if (n === "lanxuong") { play("damda", .75, .7); once("canhbao", .2, .5); } else if (n === "troilen") play("gamrong", .6, 1.1);
  else if (n === "kiet") { fx = fx.filter(f => f.type !== "bao2"); play("trungnang", 1, .7); if (ar.tat) { fx = []; duck(.85, 1.6); lac(500, 1, 1); giu.clear(); return; } play("choang"); flash = [reduce ? .2 : .6, TRANG]; bao("KẾT LIỄU!", KIM, 84); duck(.8, 1.2); }
  else if (n === "ket") { gam(ar.quai, 1); flash = [reduce ? .3 : .8, TRANG]; fx = []; giu.clear(); pads(); }
  else if (n === "over") { play("thua"); setTimeout(showOver, 1100); } else if (n === "win") { if (luot) moPhuc(); else if (laLien(tran) && chang < dsLien(tran).length - 1) { noiT = now; ar.sau = dsLien(tran)[chang + 1]; soanNhac(ar.sau); fx = []; pads(); play("thang", .7); duck(.5, 1); } else showWin(); }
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
/** tuỳ chọn riêng của từng chế độ, xem đầu Arena trong tudo.js; "Đêm nay" thì tháo bùa cho công bằng */
const tuyTran = () => ({ bua: luot && luot.ngay ? [] : buaDeo(), ...(tran === "tap" ? { tap: baiTap() } : tran === "hanh" ? HT.tran(chuong(), hanhXong()) : laLien(tran) ? HT.lien(lienDai(tran), chang) : {}) });
let lamDuoc = new Set();
/** Liên chiến: xong một trận thì nghỉ một nhịp rồi vào thẳng trận sau, mang theo máu, nộ và điểm */
let noiT = 0; const NOI = 4.2; function noiTran() { const cu = ar; chang++; batDauTd(); ar.noi(cu, ...HT.noi(lienDai(tran), chang)); lagHp = ar.m.hp / ar.m.max; }
function batDauTd() { tenPha = [-9, 0]; ar = new Arena(quaiOf(tran), muc(), LEVELS[muc()], onTd, Math.random, cheOf(tran) === "tu", luot && luot.ngay ? {} : cap(), luot && luot.tran, tuyTran()); lamDuoc = new Set(); daThuong = false; pdLen = -9; td = true; dan = false; fx = []; lagHp = lagBoss = 1; flash = [.9, MUC]; BN.hien = null; if (ar.tap) tapNay = new Set(); giu.clear(); phim3.x = phim3.y = 0; if (store.get("dahoc")) hoc.di = hoc.cao = hoc.ne = hoc.chuong = 1; view.reset(); go("choi"); soanNhac(ar.quai); if (!HOI_[ar.quai] && !(ar.tu && ar.quai === "anh")) gam(ar.quai, .9); }
/* ---- Phòng tập */
let tapNay = new Set(), tapDu = -99; const baiTap = () => { const q = tapQuai(), d = store.get("tap.don"), t = CHI.TOC.find(x => x[0] === store.get("tap.toc")) || CHI.TOC[2]; return { don: d === "yen" || CHI.DON[q].some(x => x[0] === d) ? d : null, pha: Math.min(3, Math.max(1, +store.get("tap.pha") || 1)), toc: t[2] }; };
const tapCo = () => { try { const r = JSON.parse(store.get("tap.co") || "[]"); return CHI.CHIEU.filter(c => Array.isArray(r) && r.includes(c.id)).map(c => c.id); } catch { return []; } };
/** vừa làm được một chiêu: đánh dấu trong bài tập này và nhớ luôn cho lần sau */
function tapGhi(id) {
  if (!ar || !ar.tap || tapNay.has(id)) return; tapNay.add(id); const c = CHI.theo(id), co = tapCo(); play("hoanhao", .7, 1 + .06 * tapNay.size); bao(T(c.ten).toUpperCase() + " ✓", NGOC, 50); if (!co.includes(id)) store.set("tap.co", JSON.stringify([...co, id])); if (tapNay.size === CHI.CHIEU.length) { tapDu = now; play("thang", .6); }
}
/** câu nhắc và danh sách chiêu trong Phòng tập */
function hudTap() {
  const t = ar.tap, sau = CHI.CHIEU.find(c => !tapNay.has(c.id) && CHI.lamDuoc(c.id, ar.quai, t.don)); if (now - tapDu < 5) veGoiY("Đủ tám chiêu rồi! Tạm dừng để đổi đòn của đối thủ."); else if (sau) veGoiY(T(sau.ten) + ": " + T(sau.goi));
  if (touch || doc3 || VY > 40) return; CHI.CHIEU.forEach((c, i) => { const co = tapNay.has(c.id), y = 40 - i * 34, x = -612 + VX; disc(x, y, 9, MUC, .8); ring(x, y, 9, 2.5, co ? NGOC : "#7f8bb0", 1); if (co) disc(x, y, 5, NGOC); text(c.ten, x + 20, y, 20, co ? NGOC : KEM, co ? .75 : .95, { out: 2.4, align: "left" }); });
}
const muc = () => LEVELS[store.get("kho")] ? store.get("kho") : sim.levelId;
function dieuKhien() {
  let x = phim3.x + tay.x, y = phim3.y + tay.y; if (giu.has("KeyA") || giu.has("ArrowLeft")) x--; if (giu.has("KeyD") || giu.has("ArrowRight")) x++; if (giu.has("KeyW") || giu.has("ArrowUp")) y++; if (giu.has("KeyS") || giu.has("ArrowDown")) y--; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l > .2) hoc.di += 1 / 90;
  const a = view.yaw, cx = Math.cos(a), sx = Math.sin(a); return { x: cx * y + sx * x, y: sx * y - cx * x };
}
let duTruoc = false; const duNo = () => td && !!ar && ar.mode === "danh" && !(ar.tu && ar.tu.cuoi && ar.tu.gd === "trung") ? ar.capNo : 0;      // cấp tuyệt chiêu đang có sẵn, 0 là chưa có
let ngheo = 0, prS = 1.5, veLai = false, daThuong = false;
function frameTd(dt) {
  if (screen === "phuc") { chonP.t += dt; if (chonP.nhan >= 0 && (chonP.tn += dt) > 1.15) { tangSau(); return; } view.frame(dt, ar, "phuc"); }
  else if (screen === "choi" && ar.mode === "win") { if (now - noiT > NOI) { noiTran(); return; } view.frame(dt, ar, "noi"); }
  else if (screen === "choi") { if (giu.has("KeyQ")) view.orbit(2.4 * dt); if (giu.has("KeyE")) view.orbit(-2.4 * dt); if (tay.rx) view.orbit(-2.6 * tay.rx * dt); const i = dieuKhien(); for (let r = dt; r > 1e-6 && td; r -= 1 / 120) ar.step(Math.min(r, 1 / 120), i); if (!td || screen !== "choi") return; if (duNo() !== duTruoc) pads(); if (touch) veNap(); view.frame(ar.tap ? dt * ar.tap.toc : dt, ar, ""); if (view.flash.a) { flash = [Math.min(reduce ? .4 : 1, view.flash.a), TRANG]; view.flash.a = 0; } }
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
const HINH = { lua: "M0-11C2-6 8-3 8 4A8 8 0 0 1-8 4C-8 0-5-2-4-5C-2-3-1-2-1 0C1-3 1-7 0-11Z", set: "M3-11L-7 2H-1L-3 11L7-3H1Z", bong: "M-9-10L-4-6H4L9-10L10 1C10 7 5 10 0 10S-10 7-10 1Z", sen: "M0-10C4-6 4-1 0 4C-4-1-4-6 0-10ZM-11-3C-5-4-2-1 0 5C-5 7-9 4-11-3ZM11-3C5-4 2-1 0 5C5 7 9 4 11-3ZM-6 8H6V10.5H-6Z", trang: "M3-10.5A10.5 10.5 0 1 0 10.5 4A8.5 8.5 0 0 1 3-10.5Z", mau: "M0-11C5-4 8-1 8 3.5A8 8 0 0 1-8 3.5C-8-1-5-4 0-11Z", bang: "M-1.6-11H1.6V-2.8L8.7-6.9L10.3-4.1L3.2 0L10.3 4.1L8.7 6.9L1.6 2.8V11H-1.6V2.8L-8.7 6.9L-10.3 4.1L-3.2 0L-10.3-4.1L-8.7-6.9L-1.6-2.8Z" }, HINH2 = {};
/** biểu tượng một hệ phúc sen trên HUD, kèm số bậc */
function veHe(he, x, y, r, n = 0, he2) { HINH2[he] = HINH2[he] || new Path2D(HINH[he]); disc(x, y, r * 1.38, MUC, .8); ring(x, y, r * 1.38, 2, HEMAU[he], .9, he2 ? .5 : 1); if (he2) { c.save(); c.translate(x, -y); c.scale(-1, 1); c.translate(-x, y); ring(x, y, r * 1.38, 2, HEMAU[he2], .9, .5); c.restore(); } al(1); c.save(); c.translate(x, -y); c.scale(r / 12.5, r / 12.5); c.fillStyle = HEMAU[he]; c.fill(HINH2[he]); c.restore(); for (let i = 0; i < n; i++) disc(x + (i - (n - 1) / 2) * 7, y - r * 1.5, 2.6, KIM); }
/** vòng nộ chia ba vạch, mỗi vạch một màu; no: 0 tới 3 */
function vongNo(x, y, r, w, no) { ring(x, y, r, w + 3.5, MUC, .85); const toi = ar ? ar.capToi : 3, day = no >= toi - 1e-6; for (let i = 0; i < 3; i++) { const u = clamp(no - i), [m, t] = CAPNO[i + 1], a0 = -Math.PI / 2 + TAU * i / 3 + .07, L = TAU / 3 - .14; for (const [v, col, a] of [[1, m, i < toi ? .2 : .05], [u, u >= 1 ? day && Math.floor(now * 8) % 2 ? TRANG : m : t, 1]]) { if (v <= 0) continue; al(a); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "butt"; c.beginPath(); c.arc(x, -y, r, a0, a0 + L * v); c.stroke(); } } }
/** thang phong độ: chữ hạng, thanh đầy dần, hệ số điểm */
const PDM = ["#7f8db0", "#8fd8d0", NGOC, KIM, "#ffa23c", SANHO, "#f28bff"], PDT = ["", "KHÉO", "SẮC BÉN", "DỮ DỘI", "SIÊU PHÀM", "SẤM DẬY", "SEN THẦN"]; let pdV = 0, moBao = 1;
function phongDo(dt) {
  const p = ar.pd, i = ar.pdi; pdV += ((p > .15 ? 1 : 0) - pdV) * Math.min(1, dt * 6); moBao += ((doc3 && fx.some(f => f.type === "bao" && now - f.t < f.life * .8) ? 0 : 1) - moBao) * Math.min(1, dt * 14); if (pdV < .02) return; const a = pdV * moBao,      /* màn dọc: chữ báo lớn hiện thì số liên hoàn và hạng nhường chỗ */
     nay = clamp(1 - (now - pdLen) / .28), x = doc3 ? 596 - VX : 566 - VX, nho = touch && !doc3, y = doc3 ? dayThanh - 64 : nho ? 12 : -62, z = nho ? .64 : doc3 ? .62 : K > 1 ? 1.1 : 1, s = T_.HANG[i], w = 128, u = i === 6 ? clamp(p - 6) : p - i, run = i >= 5 ? Math.sin(now * 38) * (i - 4) * .8 : 0;
  at(x, y, z, () => { const r = x + 14; if (nay > 0) ring(r - 62, y + 8, 60 + 70 * (1 - nay), 9 * nay, PDM[i], a * nay); if (i > 3) lotus(r - 62, y + 8, 78 + 5 * Math.sin(now * 6), PDM[i], a * .20, 8, now * .8, .3, .2); text(s, r - 62 + run, y + 8, (s.length > 2 ? 74 : s.length > 1 ? 88 : 98) * (1 + .7 * nay * nay), PDM[i], a, { out: 4.4, rot: .07 }); bar(r - 62 - w / 2 - 4, y - 66, w + 8, 14, MUC, a * .85); bar(r - 62 - w / 2, y - 63, w * u, 8, PDM[i], a); if (nho) return; if (!doc3) text("x" + ar.nhan.toFixed(2).replace(/0$/, ""), r - 62 - w / 2 - 14, y - 59, 21, KEM, a, { align: "right" }); if (PDT[i]) text(PDT[i], r - 62, y - (doc3 ? 90 : 86), doc3 ? 25 : 18, PDM[i], a); });
}
function panel(o) {
  const L = -640 + VX, R = 640 - VX, top = 296 - VY - (o.xuong || 0), vis = R - L, KP = Math.min(K, clamp(vis / 780, 1, 9)), WB = clamp((vis - 440 * KP - 20) / KP - 60, 190, 388); doc3 = o.td && vis < 760; dayThanh = 360 - VY - 250 * KP; { const p = 200 * KP * S; dayNut = 360 - VY - 200 * KP; if (doc3 && p !== dayPx) { dayPx = p; const b = HC.getBoundingClientRect(); document.body.style.setProperty("--day", Math.round(b.top + p * b.height / HC.height) + "px"); } } const WA = doc3 ? clamp((vis - 30) / KP - 176, 190, 302) : 302, WS = WA * .76; GA = o.a1 * (o.mo_ || 1);
  if (GA > 0) at(L, 360 - VY, KP, () => {
    const hurt = fx.some(f => f.type === "truot") || o.dau, x = L + 40 + (hurt ? (Math.random() - .5) * 8 : 0); let y = top; const h = o.hp / 100;
    if (o.no != null) { vongNo(x + 34, y - 6, 54, 5.5, o.no); } const capN = Math.min(3, Math.floor((o.no || 0) + 1e-6)); lotus(x + 34, y - 6, 50, MUC, .9, 8, 0, .3, .3); lotus(x + 34, y - 6, 45, ["#28406a", "#1f6f6a", "#5a46a0", "#94651c"][capN], 1, 8, capN ? now * (.4 + .3 * capN) : 0, .25, .3); disc(x + 34, y - 6, 30, MUC);
    for (const s of [-1, 1]) { poly([[x + 34 + s * 5, y + 6], [x + 34 + s * 19, y + 21], [x + 34 + s * 21, y - 2]], "#2a2f4a"); if (h > 0 && !hurt) { disc(x + 34 + s * 9, y - 5, 5.4, NGOC); poly([[-1.3, -4], [1.3, -4], [1.3, 4], [-1.3, 4]].map(p => [x + 34 + s * 9 + p[0], y - 5 + p[1]]), MUC); } else bar(x + 34 + s * 9 - 5, y - 6, 10, 2.5, NGOC, 1, 0); }
    poly([[x + 31, y - 15], [x + 37, y - 15], [x + 34, y - 18.5]], SANHO);
    text("Mặc Liên", x + 94, y + 31, 25, KEM, 1, { align: "left" });
    bar(x + 88, y - 8, WA + 10, 20, MUC, .85); bar(x + 92, y - 5, WA * lagHp, 14, TRANG, .75); bar(x + 92, y - 5, WA * h, 14, h <= .4 && Math.floor(now * 6) % 2 ? SANHO : NGOC); bar(x + 95, y + 3, WA * h - 3, 5, TRANG, .3); if (capN) { const [m1, m2] = CAPNO[capN], s = 1 + .08 * Math.sin(now * 6); disc(x + 72, y - 46, 19 * s, MUC, .95); lotus(x + 72, y - 46, 18 * s, m2, 1, 8, 0, .36, .1); disc(x + 72, y - 46, 11.5 * s, MUC); text(String(capN), x + 72, y - 46.5, 19 * s, m1, 1, { out: 0 }); }
    if (o.sen != null) { const f = o.sen >= o.giaSen; bar(x + 74, y - 25, WS + 7, 12, MUC, .85); bar(x + 77, y - 23, WS * o.sen / 100, 8, f ? KIM : "#9c7c3a"); bar(x + 77 + WS * o.giaSen / 100, y - 25, 3, 12, MUC); y -= 16; }
    text(SO(o.score), x + 94, y - 34, 24, KIM, 1, { align: "left" }); if (o.phuc) { const n_ = o.phuc.length, b = doc3 ? Math.min(37, 285 / n_) : touch ? Math.min(31, 330 / n_) : 38; o.phuc.forEach(([he, n, he2], i) => doc3 || touch ? veHe(he, x + (doc3 ? 256 : 226) + b * i, y - 33, doc3 ? 11.5 : 10.5, n, he2) : veHe(he, x + 22 + b * (i % 10), y - 74 - 40 * Math.floor(i / 10), 12.5, n, he2)); }
    if (o.streak > 1) text(CH.chuoi(o.streak), x + 396, y - 34, 20, KEM, 1, { align: "right" });
  });
  GA = o.a2 * (o.mo_ || 1);
  if (GA > 0) at(R, 360 - VY, KP, () => {
    const W = doc3 ? (vis - 70) / KP : WB, j = fx.some(f => f.type === "so" && now - f.t < .3) ? 1 : 0, x = R - (doc3 ? 30 : 44) - W + (Math.random() - .5) * 12 * j, y = top - (doc3 ? 108 : 0) + (Math.random() - .5) * 7 * j, h = o.boss; if (o.the != null) { bar(x - 14, y - 22, W + 8, 9, MUC, .85); bar(x - 12 + W * (1 - o.the), y - 20, W * o.the, 5, o.the > .8 ? TRANG : KIM); }
    text(o.ten, x + W + 2, y + 31, 25, KEM, 1, { align: "right" }); if (o.tang && (doc3 || VY >= 40)) text(o.tang, x - 2, y + 31, 22, KIM, 1, { align: "left" }); if (o.nguyen) (doc3 ? [o.nguyen.map(T).join(" · ")] : o.nguyen).forEach((n, i) => text(n, x + W + 2, y - (doc3 ? 30 : 38) - 23 * i, 18, SANHO, .95, { align: "right" })); bar(x - 4, y - 8, W + 10, 20, MUC, .85); bar(x + W * (1 - lagBoss), y - 5, W * lagBoss, 14, TRANG, .8); bar(x + W * (1 - h), y - 5, W * h, 14, o.mau || TIM); bar(x + W * (1 - h) + 3, y + 3, W * h - 3, 5, TRANG, .28); for (const v of o.moc || [.25, .5, .75]) bar(x + W * (1 - v), y - 7, 3, 18, MUC);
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
      if (sm.push && p < .25 && Math.floor(now * 6) % 2) text("NGUY HIỂM!", px, tu ? py + 206 : 176, 42, SANHO, 1, { out: 3 }); if (sm.push && p > .55) text(q.day || "ĐẨY LÙI!", px, tu ? py + 206 : 176, 42, NGOC, 1, { out: 3 });
    }
  });
}
let hot = null, VX = 0, VY = 0, doc3 = false, dayThanh = 0, dayNut = 0; const doc3Y = -100, tuY = () => doc3 ? -150 : -196 + VY + (K > 1 ? 12 : 0);      // tự chạy: nút luôn ở một chỗ, dưới giữa khung hình
const viTri = (x, y, z) => { const p = view.project(x, y, z); return [p.x * HC.width / 2 / S, p.y * HC.height / 2 / S, p.truoc]; };
function theTen(u, ten, phu, col) { if (!(u >= 0 && u <= 1)) return; const p = smooth(u * 5) * smooth((1 - u) * 6), y0 = VY; c.save(); if (K > 1.3) c.scale(.8, .8); poly([[-420 * p, -262 + y0], [440 * p, -262 + y0], [420 * p, -178 + y0], [-440 * p, -178 + y0]], MUC, .72 * p); poly([[-420 * p, -264 + y0], [440 * p, -264 + y0], [439 * p, -260 + y0], [-421 * p, -260 + y0]], col, p); poly([[-440 * p, -180 + y0], [420 * p, -180 + y0], [419 * p, -176 + y0], [-441 * p, -176 + y0]], col, p); { const s = T(ten).toUpperCase(); text(s, 0, -206 + y0, vuaKhung(s, 54, 40) * (1.25 - .25 * p), KEM, p); } text(phu, 0, -246 + y0, vuaKhung(T(phu), 24, 50), "#e6d8f0", p, { out: 1.5 }); c.restore(); }
const vuaKhung = (t, s, le) => { t = T(t); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; return s * Math.min(1, (2 * (640 - VX) - le) / c.measureText(t).width); };      // chữ dài tự co cho vừa màn hẹp
function goiY() {
  if (ar.mode !== "danh" || !hoc || (ar.tu && ar.tu.gd !== "mo" && ar.tu.gd !== "qte")) return; const b = ar.b; const m = ar.m; if (m.combo === 2) hoc.cao = 1; const L = ar.tu ? ar.tu.n < 4 && !store.get("dahoctu") ? [["tu", "Bấm đúng nút khi vòng tròn khép vừa khít"]] : [] : touch ? [["di", "Chạm chỗ trống rồi kéo để chạy"], ["cao", "Chạm J ba lần để cào thành chuỗi"], ["ne", "Chạm L khi vùng đỏ sắp đầy để né chuẩn"], ["chuong", "Giữ K rồi thả để tung chưởng sen"]] : [["di", "W A S D để chạy, phím cách để nhảy"], ["cao", "Bấm J ba lần để cào thành chuỗi"], ["ne", "Bấm L khi vùng đỏ sắp đầy để né chuẩn"], ["chuong", "Giữ K rồi thả để tung chưởng sen"]];
  const moi = tran === "hanh" && !ar.tu && hanhXong() && HT.CHUONG[hanhXong() - 1].mo.chieu, cm = moi && !lamDuoc.has(moi) && CHI.theo(moi); if (cm) { veGoiY(T(cm.ten) + ": " + T(cm.goi)); return; }      // Hành trình: nhắc chiêu vừa học cho tới khi làm được
  const n = L.find(([k]) => !(hoc[k] >= 1)); if (!n) { if (ar.tu) { if (ar.tu.n > 3) store.set("dahoctu", "1"); return; } if (!store.get("dahoc")) store.set("dahoc", "1"); if (ar.capNo && !store.get("dahoctuyet")) veGoiY(touch ? "Chạm nút sao để tung tuyệt chiêu" : "Bấm U để tung tuyệt chiêu"); else if (ar.capNo === 1 && ar.capToi > 1 && store.get("dahoctuyet") && !store.get("dahoccap") && (hoc.gc = (hoc.gc || 0) + 1) < 600) veGoiY("Để dành đủ 2, 3 vạch nộ, tuyệt chiêu mạnh hơn"); else if (ar.capNo > 1 && !store.get("dahoccap")) store.set("dahoccap", "1"); else if (!hoc.phan && !ar.khoa.has("phandon") && !store.get("dahocphan") && (b.st === "dam" || b.st === "quet" || b.st === "lao") && !b.fired) veGoiY(touch ? "Chạm J đúng lúc đòn giáng xuống để phản đòn" : "Bấm J đúng lúc đòn giáng xuống để phản đòn"); else if (!ar.tu && !ar.khoa.has("luot") && !store.get("dahocluot") && (hoc.gl = (hoc.gl || 0) + 1) < 900) veGoiY(touch ? "Né rồi chạm J ngay để lướt cào" : "Né rồi bấm J ngay để lướt cào"); else if (!ar.tu && !ar.khoa.has("bo") && store.get("dahocluot") && !store.get("dahocbo") && (hoc.gb = (hoc.gb || 0) + 1) < 900) veGoiY(touch ? "Nhảy, cào ba nhát rồi chạm J lần nữa để bổ nhào" : "Nhảy, cào ba nhát rồi bấm J lần nữa để bổ nhào"); return; } if (n[0] === "chuong" && m.sen < ar.giaSen) return; veGoiY(n[1]); }
function veGoiY(s_) { const n = [0, s_], y = ar.tu ? doc3 ? Math.min(tuY() + 250, dayNut - 54 * HC.height / (S * (HC.clientHeight || 1)) - 26) : 214 - VY : -250 + VY, s = vuaKhung(n[1], K > 1.3 ? 27 : 25, 64); c.font = `900 ${s}px "Be Vietnam Pro","Segoe UI",system-ui,sans-serif`; const w = c.measureText(T(n[1])).width / 2 + 26; poly([[-w, y - 22], [w - 8, y - 22], [w + 8, y + 22], [-w + 16, y + 22]], MUC, .74); text(n[1], 4, y, s, KEM, 1, { out: 0 });
}
let khungD = 36;
const KETQ = { cua: "Giáp Uyên ngủ yên", rong: "Đăng Long nguôi giận", anh: "Cái bóng đã về với chủ", coc: "Trời đã đổ mưa", ly: "Cá chép về lại hồ", roi: "Rối nước hạ màn", rua: "Gươm thần đã trả", buom: "Đèn hồ lại sáng" };
function hudTd(dt) {
  if (ar.mode === "win") { khungD = 1; if (screen !== "choi") return; const u = (now - noiT) / NOI; if (VY < 1) for (const s of [-1, 1]) poly([[-645, s * 365], [645, s * 365], [645, s * 298], [-645, s * 298]], "#05060c"); theTen((u - .1) / .36, KETQ[ar.quai], CH.lienXong(chang + 1, dsLien(tran).length), NGOC); if (ar.sau) theTen((u - .52) / .44, TRAN[ar.sau].ten, "Trận kế tiếp. Mặc Liên lấy lại một phần máu.", mauQuai(ar.sau)); return; }
  const m = ar.m, b = ar.b, vao = ar.mode === "vao", q = ar.tu && ar.tu.Q, kiet = ar.mode === "kiet", ty = ar.mode === "tuyet"; khungD += ((view.khung ? 78 : 36) - khungD) * Math.min(1, dt * 9); const hg = ar.tu && !ty ? khungD : ty ? 62 * smooth(ar.mt / .2) * (1 - smooth((ar.mt - TUYET[ar.tc.cap].T + .25) / .25)) : 40 * (vao ? 1 - smooth((ar.mt - 2.8) / .4) : kiet ? 1 : 0); if (hg > 1 && VY < 1) for (const s of [-1, 1]) poly([[-645, s * 365], [645, s * 365], [645, s * (360 - hg)], [-645, s * (360 - hg)]], "#05060c");
  if (ar.slow > 0) poly([[-645, -365], [645, -365], [645, 365], [-645, 365]], "#0c5a5a", .16 * Math.min(1, ar.slow * 3));
  lagHp += (m.hp / m.max - lagHp) * Math.min(1, dt * 3); lagBoss += (ar.bossHp - lagBoss) * Math.min(1, dt * 2.4); const kt = ar.tu && ar.tu.cuoi && ar.tu.gd === "trung", a = ty ? 0 : vao ? smooth((ar.mt - (ar.tu ? 5.2 : 2.7)) / .4) : kt ? 1 - smooth(ar.tu.t / .3) : ar.tu && view.khung ? .25 : 1; const ld = ar.dvt, an = ar.tat ? 0 : 1; panel({ td: 1, giaSen: ar.giaSen, tang: ld && CH.tang(ld.tang), nguyen: ld && ld.nguyen.map(x => x.ten), phuc: ld && Object.keys(ld.phuc).map(id => { const p = HP.theo(id); return [p.he, p.so.length > 1 ? ld.phuc[id] : 0, p.he2]; }), xuong: ar.tu && VY < 1 ? 16 : 0, mo_: ar.tu ? .94 : 1, a1: a * an, a2: (ty ? 1 : a) * an, no: m.no / 100, moc: ar.kiet ? [MOC[1], MOC[2], KIET] : [MOC[1], MOC[2]], hp: 100 * m.hp / m.max, score: ar.score, streak: 0, sen: ar.tu ? null : m.sen, boss: ar.bossHp, the: ty || ar.tu ? null : clamp(b.st === "choang" ? 1 - b.t / b.T : b.the / ar.nguongThe), ten: TRAN[ar.quai].ten, mau: mauQuai(ar.quai), dau: m.st === "dau" });
  if (vao && ar.tu) { theTen((ar.mt - .95) / 1.15, "Mặc Liên", "Hộ vệ hồ sen", NGOC); theTen((ar.mt - 3.45) / 1.1, TRAN[ar.quai].ten, TRAN[ar.quai].phu, mauQuai(ar.quai)); const u = (ar.mt - 4.75) / 1.5; if (u > 0 && u < 1) text("GIAO CHIẾN!", 0, -30, vuaKhung("GIAO CHIẾN!", 104, 60) * (1.6 - .6 * smooth(u * 7) + .12 * u), KEM, smooth(u * 9) * (1 - smooth((u - .7) / .3)), { out: 5 }); }
  else if (vao) theTen((ar.mt - 1.5) / 1.4, TRAN[ar.quai].ten, ld ? ld.nguyen.length ? CH.tang(ld.tang) + " · " + ld.nguyen.map(x => T(x.ten)).join(", ") : CH.tang(ld.tang) : TRAN[ar.quai].phu, mauQuai(ar.quai));
  if (!ar.tu && ar.mode === "danh") { const p3 = tenPha[1] === 3; theTen((now - tenPha[0] - .1) / 1.5, TRAN[ar.quai].ten + (p3 ? " hoá cuồng" : " nổi giận"), p3 ? "Giai đoạn 3" : "Giai đoạn 2", mauQuai(ar.quai)); }
  if (ar.tu && ar.mode === "danh" && ar.tu.hoi) { const h = ar.tu.hoi.id, ten = TRAN[ar.quai].ten, u = ar.tu.t; if (h === "pha2") theTen((u - .35) / 1.5, ten + " nổi giận", "Giai đoạn 2", mauQuai(ar.quai)); else if (h === "pha3" && !ar.tu.j) theTen((u - .45) / 1.6, ten + " hoá cuồng", "Giai đoạn 3", mauQuai(ar.quai)); else if (h === "pha3" && ar.tu.gd === "trung") theTen((u - .8) / 1.7, "Sen vàng thức tỉnh", "Sức mạnh của Mặc Liên trỗi dậy", KIM); }
  if (ty) { const [mau, , ten, t0, dai] = CAPNO[ar.tc.cap], u = (ar.mt - t0) / dai; if (u > 0 && u < 1) { const p = smooth(u * 6) * smooth((1 - u) * 5), t = ten, s = vuaKhung(t, 74, 80), y = doc3 ? ar.tc.cap === 2 ? 40 : -230 : -205; poly([[-1000, y - 52], [1000, y - 40], [1000, y + 52], [-1000, y + 40]], MUC, .62 * p); poly([[-1000, y + 40], [1000, y + 52], [1000, y + 57], [-1000, y + 45]], mau, p); poly([[-1000, y - 57], [1000, y - 45], [1000, y - 40], [-1000, y - 52]], mau, p); if (p > .5) { for (let i = 0; i < ar.tc.cap; i++) lotus(-26 * u + (i - (ar.tc.cap - 1) / 2) * 46, y - 74, 19, mau, p, 8, now * 2, .3, .15); } text(t, 60 * (1 - smooth(u * 4)) - 26 * u, y, s, KEM, p, { out: 4, rot: .006 }); } }
  if (ld && !ar.tu && !vao && !kiet && !ty && !doc3 && VY < 40) text(CH.tang(ld.tang), 0, 322 - VY, 30, KIM, .95, { out: 3 });
  if (canhHG !== (ty || !!(kiet && ar.tat))) document.body.classList.toggle("canh", canhHG = !canhHG);
  if (kiet && ar.tat) { const u = (ar.mt - 1.5) / 1.1; if (u > 0) { const p = smooth(u * 9) * (1 - smooth((u - .88) / .12)), t = "HẠ GỤC!", s = vuaKhung(t, 128, 90); const yk = -196 + VY * .85; text(t, 0, yk, s * (1.7 - .7 * smooth(u * 7) + .06 * u), KEM, p, { out: 6, rot: .03 }); text(ld ? CH.quaTang(ld.tang) : KETQ[ar.quai], 0, yk - s * .74, 32, KIM, smooth((u - .15) * 6) * (1 - smooth((u - .88) / .12)), { out: 3.2 }); } }
  if (ar.mode === "danh" && !ar.tu) phongDo(dt);
  if (ar.mode === "danh") {
    const n = !ar.tu && ar.near(6.2); if (n) { const [x, y, ok] = viTri(n.x, n.y, n.z); if (ok) for (let i = 0; i < 4; i++) petal(x, y, 13, 4, 24 + 3 * Math.sin(now * 7), now * 1.5 + i * Math.PI / 2, KIM, .85); }
    if (ar.tu && ar.chuoi > 1 && !view.khung && !(doc3 && q)) { const k = ar.tu, o = 1 - (k.gd === "mo" || k.gd === "qte" ? .45 : 0), nay = clamp((ar.chuoiT - 8.8) / .2); at(620 - VX, doc3 ? -640 : 40, doc3 ? .6 : K > 1 ? 1 : .8, () => { const x = 596 - VX; text(String(ar.chuoi), x - 104, 52, 84 * (1 + .28 * nay), KIM, o, { rot: .06, out: 4, align: "right" }); text("đòn", x - 94, 38, 30, KEM, o, { rot: .06, out: 3, align: "left" }); if (k.tong) text(SO(k.tong), x, -8, 27, TRANG, o * .9, { rot: .06, out: 3, align: "right" }); }); } else if (!ar.tu && ar.chuoi > 2 && !(doc3 && q)) { const x = doc3 ? VX - 470 : 560 - VX - 40, y = doc3 ? dayThanh : 110; at(doc3 ? VX - 620 : 620 - VX, y, doc3 ? .56 : K > 1 ? 1.1 : 1, () => { text(String(ar.chuoi), x - 20, y + 12, 84 * (1 + .35 * clamp((ar.chuoiT - 2.2) / .2)), KIM, moBao * clamp(ar.chuoiT * 2), { rot: .09, out: 4 }); text("đòn liên hoàn", x - 24, y - 42, 22, KEM, moBao * clamp(ar.chuoiT * 2), { rot: .09 }); }); }
    if (!touch) [["U", "Tuyệt chiêu"], ...(ar.tu ? [] : [["J", "Cào"], ["K", "Ném sen"], ["L", "Né"]])].forEach(([k, t], i) => { const x = ar.tu ? 560 - VX : doc3 ? 48 + (i - 3) * Math.min(92, (1280 - 2 * VX - 60) / 4) + 590 - VX - 48 : 284 + i * 92 - VX, y = -290 + VY, cap = ar.capNo, du = cap > 0; if (k === "U" && ar.tu && (!du || kt)) return; if (k === "U" && du) MAU.U = CAPNO[cap][0], TOI.U = CAPNO[cap][1]; else if (k === "U") MAU.U = CAPNO[1][0], TOI.U = CAPNO[1][1]; button(k, x, y, .46 * (k === "U" && du ? 1.12 + .08 * Math.sin(now * 9) : 1), k === "K" && m.nap ? 1 : 0, k === "L" && m.cdNe > 0 || k === "U" && !du ? .42 : .95, k === "U" && du ? now * 1.4 : 0); if (k === "U") { if (cap < ar.capToi) vongNo(x, y, 36, 4, m.no / 100); if (du) { disc(x + 25, y + 25, 14, MUC); ring(x + 25, y + 25, 13, 2.5, MAU.U); text(String(cap), x + 25, y + 24.5, 19, MAU.U, 1, { out: 0 }); } } text(t, x, y - 46, doc3 ? 13.5 : 17, KEM, .95, { out: 1.6 }); if (k === "K" && m.nap && m.sen >= ar.giaSen) ring(x, y, 38, 6, KIM, 1, clamp(m.giu / ar.tuGiu)); }); if (ar.tap) hudTap(); else goiY();
  }
  prompt();
}
function hud(dt) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, HC.width, HC.height); hot = null; if (screen === "mo" || screen === "thang" || screen === "phuc" || (tamMo() && !quayDung) || !(td ? ar : 1)) return;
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
  const dBao = fx.find(f => f.type === "bao" && now - f.t < f.life * .85), yBao = dBao ? dBao.y ?? (doc3 ? 90 : 150) - VY * .3 : 0, dPhu = fx.find(f => f.type === "bao2" && now - f.t < f.life * .85), yPhu = dBao ? yBao - dBao.s * .5 - 24 : doc3 ? 92 : 214 - VY * .3 - (touch && luot ? 30 : 0), ne = (X, Y, s) => { if (Math.abs(X) > 360) return Y; if (dBao && Math.abs(Y - yBao) < (dBao.s + s) * .5) Y = yBao - (dBao.s + s) * .5; if (dPhu && Math.abs(Y - yPhu) < (dPhu.s + s) * .5) Y = yPhu - (dPhu.s + s) * .5 - 4; return Y; };      // số tránh hai dòng chữ báo ở giữa
  for (const f of fx) {
    const a = now - f.t, p = a / f.life;
    if (f.type === "so3") { const [x, y, ok] = viTri(f.x, f.y, f.z); if (ok) { const o = 1 - smooth((p - .6) / .4), z = K > 1 ? 1.2 : 1, don = f.lan > 1, s = (f.cm ? 72 : f.nang ? 58 : f.nho ? 25 : 36 + Math.min(18, 2 * (f.lan || 0))) * z * (don ? 1.22 - .22 * smooth(a / .1) : 1.7 - .7 * smooth(a / .12)), X = clamp(x + f.dx, -600 + VX, 600 - VX); let Y = clamp(y + 30 + (f.y0 || 0) + (f.nhom && f.nhom !== "nang" ? 26 * smooth((p - .45) / .55) : 70 * out3(p)), -320 + VY, 300 - VY); Y = ne(X, Y, s);
      text(String(f.dmg) + (f.cm ? "!" : ""), X, Y, s, f.col || (f.chi ? SANHO : f.nang ? KIM : KEM), o, { rot: .06, out: 3 }); } }
    const tu = td && ar.tu; if (tu && f.type === "ketqua") { const o = 1 - smooth((p - .55) / .45), e = 1 - (1 - p) ** 3, y = tuY(), z = doc3 ? .9 : K > 1 ? 1.15 : .85; if (f.ring) { for (let j = 0; j < 8; j++) { const t = j * Math.PI / 4 + .2, d = (52 + 80 * e) * z; petal(d * Math.cos(t), y + d * Math.sin(t), 22 * (1 - p) + 4, 6 * (1 - p) + 1, 0, Math.PI / 2 - t, f.col, o); } ring(0, y, (80 + 50 * e) * z, 6 * (1 - p) + .5, TRANG, o * .6 * (1 - p)); } text(f.text, 0, y, vuaKhung(f.text, 40 * z, 60) * (1.5 - .5 * smooth(p * 6)), f.col, o * smooth(p * 12), { out: 3.2 }); continue; }
    if (tu && f.type === "truot") { text(f.text, 0, tuY(), vuaKhung(f.text, 44, 60) * (1.4 - .4 * smooth(p * 7)), SANHO, 1 - smooth((p - .7) / .3), { out: 3.6 }); continue; }
    if (f.type === "bao") { const o = 1 - smooth((p - .7) / .3), z = K > 1.3 ? .82 : 1; text(f.text, 0, f.y ?? (doc3 ? 90 : 150) - VY * .3, vuaKhung(f.text, f.s * z, doc3 ? 130 : 40) * (1.24 - .24 * smooth(a / .14)), f.col, o * smooth(a / .06), { out: 4, rot: .03 }); }
    if (f.type === "bao2") text(f.text, 0, yPhu, vuaKhung(f.text, f.s, 40), f.col, smooth(a / .3) * (1 - smooth((p - .8) / .2)), { out: 3 });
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
  if (!A.ctx) return; const rieng = td && screen !== "mo" && !!HN.BAI[ar.quai] && !(BN.get(ar.quai) || {}).loi, hetTran = td && ar.mode === "win";
  if (rieng && !hetTran) { const t = (screen === "choi" ? 1 : .35) * .85, ph = ar.b.pha, ket = ar.tu && ar.tu.hoi && ar.tu.hoi.id === "ket", cao = ar.pd >= 4 && !ar.tu; mixRieng(ar.quai, [t, ph > 1 || ket ? t : cao ? t * .7 : 0, ph > 2 || ket ? t : cao ? t * .45 : 0]); } else mixRieng(null);
  if (!A.buf) return; level("nhac_rong", td && ar.quai !== "cua" && !rieng && !hetTran && screen !== "mo" ? (screen === "choi" ? .85 : .3) : 0);
  if (td && screen !== "mo") {
    const p = screen === "choi", tu = ar.tu, ket = tu && tu.hoi && tu.hoi.id === "ket", k = tu, q = k && k.Q, mash = p && q && q.type === "mash" && q.tia, cua = ar.quai === "cua", w = ar.mode === "win", nap = p && (ar.m.nap || (k && k.held)), v = k ? k.u : clamp(ar.m.giu / ar.tuGiu), hush = p || w ? 1 : .35;
    level("nhac_em", w ? .85 : 0); level("nhac_danh", cua && !w && !rieng ? .85 * hush : 0); level("nhac_gay", w || rieng ? 0 : Math.min(.9, (cua ? [0, .6, .85][ar.b.pha - 1] : ket ? .65 : ar.b.pha === 3 ? .5 : 0) + (ar.pd >= 4 && !k ? .35 : 0)) * hush); mua(p ? view.mua : 0); level("ho_dem", .5); level("chuong_toi", mash ? .75 * (1.15 - k.pos) : 0, .06); level("chuong_sang", mash ? .75 * (.4 + .7 * k.pos) : p && ar.h.some(h => h.k === "tia" && h.on) || (tu && tu.hoi && tu.hoi.id === "tia" && !tu.j && tu.gd !== "truot" && tu.tgc > .9) ? .6 : 0, .06); level("tuluc", nap ? .2 + .45 * v : 0, .05); if (nap && A.loops.tuluc) A.loops.tuluc.s.playbackRate.value = .8 + v; return;
  } mua(0); const q = sim.Q, p = screen === "choi", g = sim.g, fight = p && g > 236 && g < D.mark.boom, mash = p && sim.mode === "qte" && q && q.type === "mash", hold = p && sim.mode === "qte" && q && q.type === "hold", hush = screen === "dung" || screen === "thua" ? .35 : 1;
  level("nhac_em", (fight ? 0 : .8) * hush); level("nhac_danh", (fight ? hold ? .45 : .85 : 0) * hush); level("nhac_gay", (fight && (mash || (g > 372 && !hold)) ? .75 : 0) * hush); level("ho_dem", fight ? .5 : 1);
  level("chuong_toi", mash ? .75 * (1.15 - sim.pos) : 0, .06); level("chuong_sang", mash ? .75 * (.4 + .7 * sim.pos) : 0, .06); level("tuluc", hold && sim.held ? .35 + .5 * sim.u : 0, .05); if (hold && A.loops.tuluc) A.loops.tuluc.s.playbackRate.value = .7 + sim.u;
}
const mua = v => { if (A.mua) A.mua.gain.setTargetAtTime(.13 * v, A.ctx.currentTime, .4); };
let shown = 0; const nenAr = {}; let nenQ = "";
function frame(dt) {
  now += dt; fx = fx.filter(f => now - f.t < f.life); tayCam(); const nen = (screen === "mo" || (tamMo() && !quayDung)) && view, b3 = (td && screen !== "mo") || nen; if ($("ba").hidden === !!b3) $("ba").hidden = !b3;
  if (b3) { if (nen) { const n = laLien(tran) ? dsLien(tran)[Math.floor(now / 9) % dsLien(tran).length] : tran === "dem" ? ["cua", "anh", "rong", ...Object.keys(HOI_)][Math.floor(now / 9) % 8] : quaiOf(tran); if (n !== nenQ) { if (nenQ) view.reset(); nenQ = n; } nenAr[n] = nenAr[n] || new Arena(n, "de", LEVELS.de); nenAr[n].gan = screen === "long"; nenAr[n].giua = menuM !== "tran" && screen !== "truyen"; nenAr[n].cao = tran === "dem"; view.frame(dt, nenAr[n], "nen"); } else frameTd(dt); if (td || nen) { hud(dt); mix(); return; } }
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
const quaiKia = () => { const k = { cua: "rong", rong: "anh", anh: "coc", coc: "ly", ly: "roi", roi: "rua", rua: "buom", buom: "lien", lien: "dem", dem: "cua" }[doiOf(tran)]; return [{ cua: "Đấu Giáp Uyên", rong: "Đấu Đăng Long", anh: "Đấu Nguyệt Ảnh", coc: "Đấu Cóc Tía", ly: "Đấu Kim Lý", roi: "Đấu Chú Tễu", rua: "Đấu Kim Quy", buom: "Đấu Dạ Điệp", lien: "Thử Liên chiến", dem: "Thử Đêm Vô Tận" }[k], () => { chang = 0; chonTran(ghep(cheOf(tran), k)); if (ready()) begin(); else home(); }]; };
/* thành tích đã đạt */
const daTich = () => { try { const r = JSON.parse(store.get("tich") || "[]"); return Array.isArray(r) ? r.filter(x => TT.DS.some(d => d.id === x)) : []; } catch { return []; } };
const ghiTich = r => { const co = daTich(), moi = TT.xet(r, co); if (moi.length) { store.set("tich", JSON.stringify(co.concat(moi.map(x => x.id)))); themSao(moi.reduce((a, x) => a + x.sao, 0)); } return moi; };
const theMoi = moi => { const e = el("div", null, "moi"); for (const x of moi.slice(0, 3)) { const s = el("span", null, "xien"); s.innerHTML = SAO; s.append(`${T(x.ten)} +${x.sao}`); e.append(s); } if (moi.length > 3) { const s = el("span", null, "xien"); s.textContent = "+" + (moi.length - 3); e.append(s); } return e; };
const padB = {};
const hop = $("hop"), el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = T(txt); if (cls) e.className = cls; return e; };
const HOA = (col, dark, ch, size = 46) => `<svg class="hoa" viewBox="-80 -80 160 160" aria-hidden="true">${[[dark, 22.5, 74], [col, 0, 64]].map(([f, r, L]) => Array.from({ length: 8 }, (_, i) => `<path fill="${f}" stroke="${MUC}" stroke-width="4" transform="rotate(${r + i * 45})" d="M0-26C22-${L * .5} 18-${L * .8} 0-${L}C-18-${L * .8}-22-${L * .5} 0-26Z"/>`).join("")).join("")}<circle r="36" fill="${MUC}" stroke="${col}" stroke-width="4"/><text y="${size * .36}" text-anchor="middle" font-family="Be Vietnam Pro,Segoe UI,sans-serif" font-weight="900" font-size="${size}" fill="${col}">${ch}</text></svg>`;
let quayDung = false; const tamMo = () => screen === "cai" || screen === "nang" || screen === "tich" || screen === "long" || screen === "chieu" || screen === "tap" || screen === "truyen";      // các bảng mở tạm; quayDung: đang tạm dừng trận, đóng bảng thì về lại màn tạm dừng
/* menu chính để trống cho thấy cảnh: menuM là bảng con đang mở, "" là không mở, "tran" là Chọn trận, "meo" là Mèo của bạn. nham: đưa con trỏ bàn phím vào bảng vừa mở, hoặc về nút đã mở nó */
let menuM = "", lucMo = -1e4; const BANG = { tran: "btran", meo: "bmeo" };
function moMenu(m, nham) {
  const cu = menuM; menuM = m; if (m === "tran") lucMo = performance.now(); $("mo").dataset.m = m; for (const k in BANG) { $(BANG[k]).hidden = k !== m; $("m" + k).setAttribute("aria-expanded", String(k === m)); } if (!nham) return;
  const e = m === "tran" ? document.querySelector("#quai [aria-pressed=true]") : m === "meo" ? $("nang") : cu ? $("m" + cu) : null; if (e) e.focus({ preventScroll: true });
}
function go(s) { const dau = ["choi", "dung", "thua"].includes(s) || (["cai", "chieu", "tap"].includes(s) && quayDung); screen = s; $("mo").hidden = s !== "mo"; document.body.classList.toggle("sanh", s === "mo" || (tamMo() && !quayDung)); hop.hidden = !["dung", "thua", "thang", "cai", "nang", "tich", "long", "phuc", "chieu", "tap", "truyen"].includes(s); $("dung").hidden = s !== "choi"; $("cai").hidden = s !== "mo" && s !== "dung"; document.body.classList.toggle("choi", dau); document.body.classList.toggle("canh", canhHG = false); document.body.classList.toggle("ngung", dau && s !== "choi"); hop.classList.toggle("trai", s === "thang" || s === "truyen"); hop.classList.toggle("bang", ["nang", "cai", "tich", "chieu", "tap"].includes(s)); hop.classList.toggle("ao", s === "long"); hop.classList.toggle("phuc", s === "phuc"); hop.classList.remove("tan", "kq"); document.body.classList.toggle("td", td && dau); document.body.classList.toggle("nen3", (td && s === "thang") || (!!view && !dau && s !== "thang")); giu.clear(); phim3.x = phim3.y = 0; pads(); requestAnimationFrame(fit); }
function box(title, body, btns, nham) { hop.replaceChildren(); if (typeof title === "string") hop.append(el("h2", title)); else hop.append(...title); body.forEach(b => hop.append(b)); const h = el("div", null, "hang"); btns.forEach(([t, f], i) => { const b = el("button", t, i ? "xien nhe" : "xien chinh"); b.onclick = () => { play("chon"); f(); }; h.append(b); }); hop.append(h); const s = screen; setTimeout(() => { if (screen === s) (nham && nham.isConnected ? nham : h.firstChild).focus({ preventScroll: true }); }, nham ? 0 : 350); }
function begin() { ketDem(); audioStart(); play("chon"); chang = 0; luot = tran === "dem" && view ? moLuot() : null; daThuong = false; td = false; dan = false; if (view && !canPhim()) { batDauTd(); return; } dan = !!view; sim.setLevel(muc()); sim.reset(cai("phim") === "1" || !view); fx = []; dmgSeen = {}; lagHp = lagBoss = 1; shake = punch = 0; flash = [0, TRANG]; go("choi"); }
const home = () => { ketDem(); luot = null; td = false; chang = 0; dan = false; quayDung = false; moMenu(""); go("mo"); record(); };
const dongBang = () => { if (quayDung) { quayDung = false; pause(true); } else { go("mo"); record(); } };
/* ---- bảng cài đặt */
const TENCAI = { nhac: ["Nhạc", ["Tắt", "Nhỏ", "Vừa", "To"]], hieu: ["Hiệu ứng âm thanh", ["Tắt", "Nhỏ", "Vừa", "To"]], hinh: ["Hình ảnh", ["Tự động", "Thấp", "Vừa", "Cao"]], rung: ["Rung màn hình", ["Tắt", "Nhẹ", "Đủ"]], phim: ["Cảnh hạt sao nở trước trận Giáp Uyên", ["Tắt", "Bật"]] };
const coFull = !!document.documentElement.requestFullscreen, doiFull = () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); } catch {} };
/** đánh dấu lại nút đang chọn của một hàng trong bảng cài đặt, khi thứ đó đổi từ chỗ khác: phím M, phím Esc thoát toàn màn hình */
const danhCai = (id, v) => { if (screen === "cai") for (const b of hop.querySelectorAll(`[data-k^="${id}."]`)) b.setAttribute("aria-pressed", String(b.dataset.k === id + "." + v)); };
function moCai(nham) {
  if (screen === "cai" && !nham) return; if (screen === "choi") pause(); if (screen !== "cai") { quayDung = screen === "dung"; if (!["mo", "dung"].includes(screen)) return; go("cai"); } const g = el("div", null, "cd");
  const hang = (id, ten, L, dang, chon) => { const n = el("span", ten, "nhan"), r = el("div", null, "hang"); n.id = "cd" + id; r.setAttribute("role", "group"); r.setAttribute("aria-labelledby", n.id); for (const [k, t] of L) { const b = el("button", t, "xien nho"); b.dataset.k = id + "." + k; if (id === "ngu") b.lang = k; b.setAttribute("aria-pressed", String(k === dang)); b.onclick = () => { play("chon"); chon(k); }; r.append(b); } g.append(n, r); }, TB = [["0", "Tắt"], ["1", "Bật"]];
  if (!quayDung) hang("ngu", "Ngôn ngữ", [["en", "English"], ["vi", "Tiếng Việt"]], CH.lang, k => { CH.lang = k; store.set("ngu", k); record(); tick(); setSound(A.on); moCai("ngu." + k); });      // đang tạm dừng trận thì không đổi ngôn ngữ
  hang("am", "Âm thanh", TB, A.on ? "1" : "0", k => setSound(k === "1"));
  for (const k in TENCAI) { if (k === "phim" && no3d) continue; const [t, L] = TENCAI[k]; hang(k, t, L.map((x, i) => [CAI[k][i], x]), cai(k), v => { store.set("cai." + k, v); if (k === "hinh") { store.set("hinhtu", ""); prS = 1.5; ngheo = 0; if (view) view.mucDo(mucHinh()); fit(); } if (k === "phim") { taiPhim(); tick(); } apCai(); danhCai(k, v); }); if (k === "hinh" && coFull) hang("full", "Toàn màn hình", TB, document.fullscreenElement ? "1" : "0", v => { if ((v === "1") !== !!document.fullscreenElement) doiFull(); }); }
  box("Cài đặt", [g], [["Xong", dongBang]], nham ? g.querySelector(`[data-k="${nham}"]`) : null);
}
document.addEventListener("fullscreenchange", () => danhCai("full", document.fullscreenElement ? "1" : "0"));
/* ---- bảng chiêu: phím bấm hiện theo thứ đang dùng, bàn phím, màn chạm hay tay cầm */
const PHIMTAY = { J: ["X", ""], K: ["Y", "k"], L: ["B", "l"], U: ["RT", "u"], N: ["A", "w"] }, PHIMCH = { N: ["⤒", "w"], U: ["★", "u"] }, PHIMPC = { N: ["Cách", "w"] };
function dayPhim(L) { const e = el("span", null, "dp"); for (const x of L) { const giu_ = x.endsWith("_"), k = x[0], [t, c_] = tay.co ? PHIMTAY[k] : touch && PHIMCH[k] || PHIMPC[k] || [k, k === "J" ? "" : k.toLowerCase()]; if (giu_) e.append(el("i", "giữ")); e.append(phim(t, c_)); } return e; }
function moChieu() {
  if (screen === "choi") pause(); quayDung = screen === "dung"; if (!["mo", "dung"].includes(screen)) return; go("chieu"); const g = el("div", null, "chg"), co = tapCo(), q = quaiOf(tran), body = [];
  const khoa = tran === "hanh" ? HT.khoa(hanhXong()) : []; for (const c of CHI.CHIEU) { const kh = khoa.includes(c.id), d = el("div", null, "xien" + (kh ? " khoa" : co.includes(c.id) ? " co" : "")); d.append(el("b", c.ten), kh ? el("span", CH.hocO(HT.CHUONG.findIndex(x => x.mo.chieu === c.id) + 1), "dp") : dayPhim(c.phim), el("small", c.ta)); g.append(d); } if (td || tran === "hanh" || !RIENG.includes(doiOf(tran))) { const p = el("p", null, "phu"); p.append(el("b", TRAN[q].ten), ": " + T(TRAN[q].ta)); body.push(p); }
  box("Bảng chiêu", [...body, g], [[quayDung ? "Quay lại" : "Xong", dongBang], ...(quayDung || no3d ? [] : [["Vào Phòng tập", () => { moMenu(""); go("mo"); chonTran("tap"); moTap(); }]])]);
}
/* ---- bảng chọn bài tập */
function moTap(nham) {
  if (screen !== "tap") { quayDung = screen === "dung"; if (!["mo", "dung"].includes(screen)) return; go("tap"); } const q = tapQuai(), bt = baiTap(), g = el("div", null, "cd tapc");
  const hang = (id, ten, L, dang, chon, anh) => { const n = el("span", ten, "nhan"), r = el("div", null, "hang"); n.id = "tp" + id; r.setAttribute("role", "group"); r.setAttribute("aria-labelledby", n.id); for (const [k, t] of L) { const b = el("button", anh ? null : t, anh ? "mat" : "xien nho"); if (anh) { b.setAttribute("aria-label", T(t)); b.dataset.q = k; const i = el("img"); i.src = `img/${k}.webp`; i.alt = ""; b.append(i); } b.dataset.k = id + k; b.setAttribute("aria-pressed", String(k === dang)); b.onclick = () => { play("chon"); chon(k); moTap(id + k); }; r.append(b); } g.append(n, r); };
  hang("q", "Đối thủ", DSQ.map(x => [x, TRAN[x].ten]), q, x => { store.set("tap.quai", x); store.set("tap.don", ""); if (!quayDung && view) view.reset(); }, true); hang("d", "Đòn", [["", "Ngẫu nhiên"], ["yen", "Chỉ đi lại"], ...CHI.DON[q]], bt.don || "", x => store.set("tap.don", x)); hang("p", "Giai đoạn", [["1", "1"], ["2", "2"], ["3", "3"]], String(bt.pha), x => store.set("tap.pha", x)); hang("t", "Tốc độ", CHI.TOC, CHI.TOC.find(x => x[2] === bt.toc)[0], x => store.set("tap.toc", x));
  box("Phòng tập", [el("p", T(TRAN[q].ten) + ": " + T(TRAN[q].ta), "phu"), g], [["Vào tập", begin], quayDung ? ["Về màn hình chính", home] : ["Xong", dongBang]], nham ? g.querySelector(`[data-k="${nham}"]`) : null);
}
/* ---- Hành trình: kể chuyện trước trận, thắng thì qua chương */
const tenMo = m => m.chieu ? T(CHI.theo(m.chieu).ten) : m.cap ? CH.tuyetCap(m.cap) : m.giap ? T("Vỏ Đá") : CH.boLong(T(HP.long(m.long).ten)), taMo = m => m.chieu ? CHI.theo(m.chieu).ta : m.cap ? "Để dành đủ vạch nộ rồi tung ra, mạnh hơn hẳn cấp trước." : m.giap ? "Đòn đầu tiên trúng mèo trong mỗi trận Hành trình bị chặn lại." : "Mặc được ngay trong Tủ đồ.";
const doan = L => { const d = el("div", null, "tr"); L.forEach(x => d.append(el("p", x))); return d; }, sangChuong = i => { store.set("hanh.chuong", Math.min(HT.N - 1, i)); home(); };
function moTruyen() {
  if (screen !== "mo") return; go("truyen"); const i = chuong(), c = HT.CHUONG[i], p = el("p", null, "phu thg"); p.append(el("b", i < hanhXong() ? "Đã học" : "Thắng thì học được"), ": " + tenMo(c.mo));
  box([el("p", CH.chuong(i + 1, HT.N), "nhan"), el("h2", TRAN[c.quai].ten)], [doan(c.truoc), p], [["Vào trận", begin], ["Để sau", dongBang]]);
}
/* ---- bảng nâng cấp */
const SAO = '<svg class="sao" viewBox="-12 -12 24 24" aria-hidden="true"><path fill="#ffcf6a" d="M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z"/></svg>';
/** hình từng lá bùa, vẽ trên mảnh giấy đỏ */
const HINHBUA = { gio: "M-5 2C-5-5-3-7 0-7S5-5 5 2L7 4H-7ZM-1.7 5.4H1.7V8.4H-1.7Z", guong: "M0-8A8 8 0 1 0 0 8A8 8 0 1 0 0-8ZM0-5A5 5 0 1 1 0 5A5 5 0 1 1 0-5ZM-3.6 1.2L1.2-3.6L2.6-2.2L-2.2 2.6Z", trang: "M2-8A8 8 0 1 0 8 3A6.4 6.4 0 0 1 2-8Z", sen: "M0-8C3-5 3-1 0 3C-3-1-3-5 0-8ZM-9-3C-4-3-2-1 0 4C-4 6-7 3-9-3ZM9-3C4-3 2-1 0 4C4 6 7 3 9-3ZM-5 6.4H5V8.4H-5Z", lienchau: "M-8.4-3A2.9 2.9 0 1 0-2.6-3A2.9 2.9 0 1 0-8.4-3ZM2.6-3A2.9 2.9 0 1 0 8.4-3A2.9 2.9 0 1 0 2.6-3ZM-2.9 4.4A2.9 2.9 0 1 0 2.9 4.4A2.9 2.9 0 1 0-2.9 4.4Z", chuon: "M-1-8H1V9H-1ZM-1.6-4L-9-7.5V-3.4L-1.6-1.2ZM1.6-4L9-7.5V-3.4L1.6-1.2ZM-1.6.4L-7.6 2V5L-1.6 2.6ZM1.6.4L7.6 2V5L1.6 2.6Z", chi: "M-8-3.4C-8-8-1.4-8 0-2.4C1.4-8 8-8 8-3.4C8 1.6 2 3 0 1.4C-2 3-8 1.6-8-3.4ZM-1.2 2.6H1.2L4 9H1.6L0 5.6L-1.6 9H-4Z", nen: "M0-9.4C3-6.4 3-3.4 0-2.2C-3-3.4-3-6.4 0-9.4ZM-3.2-1H3.2V8.6H-3.2Z" };
const veBua = id => `<svg viewBox="-13 -17 26 34" aria-hidden="true"><path fill="#b8322f" stroke="#ffcf6a" stroke-width="1.6" d="M-10-15H10V12L5 15L0 12L-5 15L-10 12Z"/><path fill="#fff1d6" fill-rule="evenodd" transform="translate(0 -1.5) scale(.86)" d="${HINHBUA[id]}"/></svg>`;
/** hàng chọn thẻ trên đầu bảng: nâng cấp hay bùa */
const tabNang = t => { const h = el("div", null, "hang tab"); h.setAttribute("role", "group"); for (const [k, ten, f] of [["nang", "Nâng cấp", moNang], ["bua", "Bùa", moBua]]) { const b = el("button", ten, "xien nho"); b.setAttribute("aria-pressed", String(k === t)); b.onclick = () => { play("chon"); f(); }; h.append(b); } return h; };
function moBua(chon) {
  if (screen !== "mo" && screen !== "nang") return; if (screen !== "nang") go("nang"); const co = buaCo(), deo = buaDeo(), s0 = sao(), g = el("div", null, "nc bx"), tien = el("p", null, "tien"); tien.innerHTML = SAO; tien.append(CH.sao(s0));
  for (const u of BUA.DS) {
    const c_ = co.includes(u.id), d = deo.includes(u.id), b = el("button", null, "xien the bua" + (c_ ? "" : " chua")), i = el("i"), p = el("span", null, "gia"); b.dataset.u = u.id; i.innerHTML = veBua(u.id); if (c_) b.setAttribute("aria-pressed", String(d)); if (c_) p.textContent = T(d ? "Đang đeo" : "Đeo"); else { p.innerHTML = SAO; p.append(CH.so(u.gia)); if (u.gia > s0) p.classList.add("thieu"); }
    b.append(i, el("b", u.ten), p, el("small", u.duoc, "duoc"), el("small", u.mat, "mat_")); b.onclick = () => { if (!c_) { if (u.gia > sao()) { play("truot", .5); return; } themSao(-u.gia); store.set("bua.co", JSON.stringify([...co, u.id])); play("hoanhao", .9); } else play("chon"); store.set("bua.deo", JSON.stringify(BUA.doi(buaCo(), deo, u.id))); moBua(u.id); }; g.append(b); }
  box("Bùa", [tabNang("bua"), tien, el("p", "Đeo tối đa hai lá. Có tác dụng khi bạn tự điều khiển mèo, trừ Đêm nay.", "phu"), g], [["Xong", dongBang]], chon ? g.querySelector(`[data-u="${chon}"]`) : null);
}
function moNang(chon, moi = []) {
  if (screen !== "mo" && screen !== "nang") return; if (screen !== "nang") go("nang"); if (typeof chon !== "string") chon = null; const c0 = cap(), s0 = sao(), g = el("div", null, "nc"), tien = el("p", null, "tien"); tien.innerHTML = SAO; tien.append(CH.sao(s0));
  for (const u of NC.NHANH) { const v = c0[u.id], gia = NC.gia(c0, u.id), b = el("button", null, "xien the"); b.dataset.u = u.id; b.disabled = gia == null || gia > s0; const bac = el("span", null, "bac"); for (let i = 0; i < NC.BAC; i++) bac.append(el("i", null, i < v ? "co" : "")); const t = el("small", u.ta), m = el("em", "+" + u.moi * Math.max(1, v) + u.dv + (v && gia != null ? " → +" + u.moi * (v + 1) + u.dv : "")), p = el("span", null, "gia"); if (gia == null) p.textContent = T("Tối đa"); else { p.innerHTML = SAO; p.append(CH.so(gia)); }
    b.append(el("b", u.ten), bac, t, m, p); b.onclick = () => { const r = NC.mua(cap(), sao(), u.id); if (!r) return; store.set("nangcap", JSON.stringify(r.cap)); store.set("sao", r.sao); play("hoanhao", .9); moNang(u.id, ghiTich({ cap: r.cap })); }; g.append(b); }
  box("Nâng cấp", [tabNang("nang"), tien, ...(moi.length ? [theMoi(moi)] : []), el("p", "Đánh thắng để nhận mảnh sao. Nâng cấp có tác dụng trong mọi trận 3D.", "phu"), g], [["Xong", dongBang]], chon ? g.querySelector(`[data-u="${chon}"]:not(:disabled)`) : null);
}
/* ---- bộ lông */
const longCo = () => { let r = []; try { r = JSON.parse(store.get("long.co") || "[]"); } catch {} return HP.LONG.filter(x => x.hanh ? hanhXong() >= x.hanh : !x.gia || (Array.isArray(r) && r.includes(x.id))).map(x => x.id); }, longMac = () => longCo().includes(store.get("long")) ? store.get("long") : "mac";
/* phụ kiện: hình nhỏ trên thẻ, m là màu chính, n là màu phụ */
const HINHPK = { non: (m, n) => `<path d="M0-9L12 5Q0 11-12 5Z" fill="${m}" stroke="${n}" stroke-width="1.4"/><path d="M-8.600 1Q0 5 8.600 1M-5-3.200Q0-1 5-3.200" fill="none" stroke="${n}" stroke-width="1.2"/>`,
  vongsen: (m, n) => `<ellipse cy="1" rx="10" ry="5.500" fill="none" stroke="${n}" stroke-width="2.6"/>${[[-10, 1], [-6, 5.4], [0, 7], [6, 5.4], [10, 1]].map(([x, y]) => `<path d="M${x - 3.6} ${y - 2}Q${x - 1.6} ${y - 3} ${x} ${y - 5}Q${x + 1.6} ${y - 3} ${x + 3.6} ${y - 2}Q${x} ${y + 4.4} ${x - 3.6} ${y - 2}Z" fill="${m}" stroke="#fff6" stroke-width=".6"/>`).join("")}`,
  trang: (m, n) => `<path d="M4-10A10.500 10.500 0 1 0 10 5A8.500 8.500 0 1 1 4-10Z" fill="${m}" stroke="${n}" stroke-width="1.2"/>`, sung: (m, n) => [1, -1].map(q => `<path transform="scale(${q} 1)" d="M2.500 10Q3 2 7-2Q9.500-5 8.500-11M4.200 3.500Q2.500-1 3-5.500M7-2Q11-2.500 12-6.500" fill="none" stroke="${m}" stroke-width="3" stroke-linecap="round"/>`).join("") + `<path d="M-5 9.500H5" stroke="${n}" stroke-width="2.6" stroke-linecap="round"/>`,
  khan: (m, n) => `<path d="M-11-6Q0-1 11-6L10 0Q0 5-10 0Z" fill="${m}"/><path d="M-1 1L-3.500 11L2 11.500L3 1.500ZM3 1.500L7.500 10L11.500 7L6 .5Z" fill="${m}"/><path d="M-7-4.500L-6.500 1M-2.500-3.200L-2.300 2.500M2.500-3.200L2.300 2.500M7-4.500L6.500 1M-10.500-3Q0 2 10.500-3M-2 5L2.500 5.300M-2.800 8.300L2.200 8.500M5.500 6L9 3.800" fill="none" stroke="${n}" stroke-width="1.3"/>`,
  chuong: (m, n) => `<path d="M-11-6.500Q0 1 11-6.500" fill="none" stroke="${n}" stroke-width="3.4"/><circle cy="4" r="7" fill="${m}"/><path d="M-6.800 3.400H6.800" stroke="#a86f22" stroke-width="1.5"/><path d="M0 5.500V10.500" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>`,
  ngoc: (m, n) => [[-10.5, -6], [-9, -1.5], [-6, 2.4], [6, 2.4], [9, -1.5], [10.5, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500" fill="#eafff8"/>`).join("") + `<circle cy="5" r="5" fill="${m}" stroke="${n}" stroke-width="1.2"/><circle cx="-1.500" cy="3.400" r="1.300" fill="#fff"/>`,
  choang: (m, n) => `<path d="M-5-10Q0-7 5-10L11 9Q5.500 6.500 0 10Q-5.500 6.500-11 9Z" fill="${m}" stroke="${n}" stroke-width="1.6"/><g fill="${n}"><circle cx="-3" cy="-1" r=".9"/><circle cx="3.500" cy="2" r="1.1"/><circle cx="-1" cy="5" r=".8"/></g>` };
const pkCo = () => { try { const r = JSON.parse(store.get("pk.co") || "[]"); return Array.isArray(r) ? r.filter(PKI.theo) : []; } catch { return []; } }, pkDeo = () => { let d = {}; try { d = JSON.parse(store.get("pk.deo") || "{}") || {}; } catch {} return PKI.chuan(d, pkCo()); };
const tabLong = t => { const h = el("div", null, "hang tab"); h.setAttribute("role", "group"); for (const [k, ten] of [["long", "Bộ lông"], ["dau", "Đội đầu"], ["co", "Đeo cổ"]]) { const b = el("button", ten, "xien nho"); b.setAttribute("aria-pressed", String(k === t)); b.onclick = () => { play("chon"); if (view) { view.long(HP.long(longMac())); view.deo(pkDeo()); } if (k === "long") moLong(); else moPhuKien(k); }; h.append(b); } return h; };
/** thẻ phụ kiện: rê vào thì mèo đeo thử, bấm thì mua hoặc đeo, bấm lại món đang đeo thì tháo ra */
function moPhuKien(cho, chon) {
  if (screen !== "long") return; const co = pkCo(), deo = pkDeo(), s0 = sao(), g = el("div", null, "al"), tien = el("p", null, "tien"), thu = id => { if (view) view.deo({ ...pkDeo(), [cho]: id }); }; tien.innerHTML = SAO; tien.append(CH.sao(s0));
  for (const x of PKI.DS) { if (x.cho !== cho) continue; const c_ = co.includes(x.id), dang = deo[cho] === x.id, b = el("button", null, "xien ao1"), i = el("i"), p = el("span", null, "gia"); b.dataset.u = x.id; b.setAttribute("aria-pressed", String(dang)); i.innerHTML = `<svg viewBox="-13 -13 26 26" aria-hidden="true">${HINHPK[x.id](...x.mau)}</svg>`;
    if (dang) p.textContent = T("Đang đeo, bấm để tháo"); else if (c_) p.textContent = T("Đeo"); else { p.innerHTML = SAO; p.append(CH.so(x.gia)); if (x.gia > s0) p.classList.add("thieu"); } b.append(i, el("b", x.ten), p, el("small", x.ta)); b.onpointerenter = b.onfocus = () => thu(x.id);
    b.onclick = () => { if (!c_) { if (x.gia > sao()) { play("truot", .5); thu(x.id); return; } themSao(-x.gia); store.set("pk.co", JSON.stringify([...co, x.id])); play("hoanhao", .9); } else play("chon"); store.set("pk.deo", JSON.stringify({ ...deo, [cho]: dang ? "" : x.id })); if (!dang && x.id === "chuong") lengKeng(1); thu(pkDeo()[cho]); moPhuKien(cho, x.id); }; g.append(b); }
  g.onpointerleave = () => thu(pkDeo()[cho]); box("Tủ đồ", [tabLong(cho), tien, el("p", "Chỉ để đẹp, không đổi sức mạnh. Rê hoặc chạm vào để đeo thử.", "phu"), g], [["Xong", () => { thu(pkDeo()[cho]); dongBang(); }]], chon ? g.querySelector(`[data-u="${chon}"]`) : null);
}
/** tiếng chuông vàng ở cổ, tổng hợp một lần rồi giữ lại */
let chuongB = null; function lengKeng(v = .5) { if (!A.ctx || !A.on || pkDeo().co !== "chuong") return; if (!chuongB) chuongB = boDem([HN.CU.chuong(1760)]); for (const [t, r, k] of [[0, 1, 1], [.07, 1.12, .6]]) { const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = chuongB; s.playbackRate.value = r * (.97 + Math.random() * .06); g.gain.value = .22 * v * k; s.connect(g).connect(A.sfx); s.start(A.ctx.currentTime + t); live.add(s); s.onended = () => live.delete(s); } }
const veLong = x => { const m = (x.mau || [.05, .05, .09]).map(v => Math.round(255 * Math.min(1, v * 1.25) ** .4545)).join(), v = x.vuot.map(q => Math.round(255 * q)).join(); return `<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="${HINH.bong}" fill="rgb(${m})" stroke="rgb(${v})" stroke-width="1.6"/><circle cx="-4" cy="1" r="1.9" fill="rgb(${v})"/><circle cx="4" cy="1" r="1.9" fill="rgb(${v})"/></svg>`; };
function moLong(chon) {
  if (screen !== "mo" && screen !== "long") return; if (screen !== "long") go("long"); const co = longCo(), dang = longMac(), s0 = sao(), xa = moDem(), g = el("div", null, "al"), tien = el("p", null, "tien"); tien.innerHTML = SAO; tien.append(CH.sao(s0)); const thu = id => { if (view) view.long(HP.long(id)); };
  for (const x of HP.LONG) { const c_ = co.includes(x.id), khoa = !c_ && (!!x.hanh || x.tang > xa), b = el("button", null, "xien ao1"); b.dataset.u = x.id; b.setAttribute("aria-pressed", String(x.id === dang)); b.disabled = khoa; const i = el("i"); i.innerHTML = veLong(x);
    const p = el("span", null, "gia"); if (x.id === dang) p.textContent = T("Đang mặc"); else if (c_) p.textContent = T("Mặc"); else if (khoa) p.textContent = x.hanh ? T("Xong Hành trình") : CH.canTang(x.tang); else { p.innerHTML = SAO; p.append(CH.so(x.gia)); if (x.gia > s0) p.classList.add("thieu"); } b.append(i, el("b", x.ten), p, el("small", x.ta)); b.onpointerenter = b.onfocus = () => thu(x.id); b.onclick = () => { if (!c_) { if (x.gia > sao()) { play("truot", .5); thu(x.id); return; } themSao(-x.gia); store.set("long.co", JSON.stringify([...co.filter(q => q !== "mac"), x.id])); play("hoanhao", .9); } else play("chon"); store.set("long", x.id); thu(x.id); moLong(x.id); }; g.append(b); }
  g.onpointerleave = () => thu(longMac()); box("Tủ đồ", [tabLong("long"), tien, g], [["Xong", () => { thu(longMac()); dongBang(); }]], chon ? g.querySelector(`[data-u="${chon}"]`) : null);
}

/* ---------------------------------------------------------------- Đêm Vô Tận: mở đêm, chọn phúc, tầng sau, hết đêm */
const moDem = () => Math.max(0, Math.floor(+store.get("dem.xa") || 0)), loaiDem = () => store.get("dem.loai") === "ngay" ? "ngay" : "tudo", homNay = () => { try { const r = JSON.parse(store.get("dem.nay") || "{}"); return r && r.n === HP.ngay() ? r : { n: HP.ngay() }; } catch { return { n: HP.ngay() }; } };
/** "Đêm nay" dùng hạt giống của ngày và mở sẵn mọi phúc, để ai cũng gặp cùng một đêm */
function moLuot() { const ng = loaiDem() === "ngay", L = new HP.Luot(ng ? HP.ngay() : Math.floor(Math.random() * 4294967296), ng ? 99 : moDem()); L.ngay = ng ? HP.ngay() : 0; return L; }
/** chốt sổ một đêm: kỷ lục, mảnh sao, mở khoá, thành tích. Gọi khi gục, khi bỏ giữa chừng hoặc khi chơi lại; mỗi đêm chỉ chốt một lần */
function ketDem() {
  if (!luot || !ar || luot.ket) return luot && luot.ket; const l = ar.levelId, t = luot.tang, xa = moDem(), k = "dem." + l, cu = +store.get(k) || 0, dc = +store.get("diem.dem." + l) || 0, R = luot.ket = { sao: HP.thuong(l, luot.xong), moi: HP.moKhoa(xa, Math.max(xa, t)), long: HP.LONG.filter(x => x.tang > xa && x.tang <= t), kyluc: t > cu, cu, best: Math.max(cu, t) };
  if (t > cu) store.set(k, t); if (t > xa) store.set("dem.xa", t); if (ar.score > dc) store.set("diem.dem." + l, ar.score); if (luot.ngay) { const h = homNay(); if (luot.ngay === h.n) { h[l] = Math.max(h[l] || 0, t); store.set("dem.nay", JSON.stringify(h)); } } if (R.sao) themSao(R.sao); R.tich = ghiTich({ dvt: true, tang: t, phuc: luot.phuc, ngay: luot.ngay, dem: ar.dem, best: ar.best, muc: l, cap: {} }); return R;
}
let chonP = null; const SVGHE = (he, he2) => `<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="18" fill="#0b0e1c" stroke="${HEMAU[he]}" stroke-width="2.4"/>${he2 ? `<path d="M0-18A18 18 0 0 0 0 18" fill="none" stroke="${HEMAU[he2]}" stroke-width="2.6"/>` : ""}<path fill="${HEMAU[he]}" d="${HINH[he]}"/></svg>`;
const taPhuc = (p, n) => T(p.ta).replace("{n}", CH.so(p.so[n])), hePhuc = { lua: "Lửa", set: "Sét", bong: "Bóng", sen: "Sen", trang: "Trăng", mau: "Máu", bang: "Băng" };
function moPhuc() {
  const L = luot.moi, t = luot.tang, sach = ar.dem.bidanh === (luot.bd || 0); luot.bd = ar.dem.bidanh; chonP = { L, he: L.map(p => p.he), chon: null, nhan: -1, t: 0, tn: 0, sach }; ar.chon = chonP; fx = []; pads(); play("thang", .7); duck(.5, 1); go("phuc"); luot.tang++; soanNhac(luot.quai); const quai = luot.quai, ng = luot.nguyen, tr = luot.trum; luot.tang--;
  const dau = el("div", null, "pd"), sau = el("p", null, "sau"), m = ar.m, hoi = HP.HOI + (sach ? .08 : 0); dau.append(el("h2", CH.quaTang(t)), sau); sau.append(el("b", CH.tang(t + 1) + ": " + T(TRAN[quai].ten))); if (tr) sau.append(el("em", "Trùm")); for (const x of ng) { const e = el("em", x.ten); e.append(el("small", x.ta)); sau.append(e); }
  const g = el("div", null, "cp"); g.dataset.n = L.length; L.forEach((p, i) => { const co = luot.phuc[p.id] || 0, b = el("button", null, "phuc1" + (p.doi ? " doi" : "")); b.style.setProperty("--h", HEMAU[p.he]); b.style.setProperty("--h2", HEMAU[p.he2 || p.he]); b.innerHTML = SVGHE(p.he, p.he2); const bac = el("span", null, "bac"); if (p.so.length > 1) for (let k = 0; k < p.so.length; k++) bac.append(el("i", null, k < co ? "co" : k === co ? "co moi_" : "")); const nh = el("span", p.doi ? "Phúc đôi" : co ? "Lên bậc" : hePhuc[p.he], "he"); b.append(el("b", p.ten), nh, bac, el("small", taPhuc(p, co))); b.onpointerenter = b.onfocus = () => { if (chonP && chonP.nhan < 0 && chonP.chon !== i) { chonP.chon = i; play("chon", .35, 1.2); } }; b.onclick = () => nhanPhuc(i); if (!touch) b.append(phim(String(i + 1), "w")); g.append(b); });
  const mau = Math.round(Math.min(m.max, Math.max(1, m.hp) + hoi * m.max)), nghi = el("button", null, "xien nghi"); nghi.append(el("b", "Nghỉ chân"), el("small", CH.nghi(mau, Math.round(Math.min(m.max, Math.max(1, m.hp) + (hoi + HP.NGHI) * m.max)), m.max))); nghi.onclick = () => nhanPhuc(3); nghi.onpointerenter = nghi.onfocus = () => { if (chonP) chonP.chon = null; }; if (sach) dau.append(el("p", "Không trúng đòn nào: hồi thêm 8% máu", "khen"));
  hop.replaceChildren(dau, g, nghi); setTimeout(() => { if (screen === "phuc" && chonP && chonP.nhan < 0 && !hop.contains(document.activeElement)) (g.children[Math.min(1, L.length - 1)] || nghi).focus({ preventScroll: true }); }, 750);
}
function nhanPhuc(i) { if (screen !== "phuc" || !chonP || chonP.nhan >= 0 || chonP.t < .7 || (i < 3 && !chonP.L[i])) return; chonP.nhan = i; chonP.tn = 0; hop.classList.add("tan"); play(i > 2 ? "nosen" : "hoanhao", .9, i > 2 ? 1 : .85); play("hien", .7, .8); if (document.activeElement) document.activeElement.blur(); }
function tangSau() { const cu = ar, k = chonP, nghi = k.nhan > 2; luot.sang(nghi ? null : k.L[k.nhan].id); chonP = null; batDauTd(); ar.noiDem(cu, HP.HOI + (k.sach ? .08 : 0) + (nghi ? HP.NGHI : 0)); lagHp = ar.m.hp / ar.m.max; }
/** màn kết quả của một đêm */
function showDem() {
  const R = ketDem(), t = luot.tang, l = ar.levelId, s = Math.round(ar.t), d = ar.dem; go("thua"); hop.classList.add("trai", "kq"); const f = el("div", null, "dau"), dl = el("dl"), tt = el("div"); f.innerHTML = HOA(KIM, "#7d5f28", t, t > 99 ? 38 : 54); tt.append(el("h2", CH.gucTang(t)), el("p", R.kyluc ? R.cu ? CH.kyLuc(R.cu) : "Kỷ lục đầu tiên của bạn" : CH.conCach(R.best - t, R.best), "phu")); f.append(tt);
  [["Điểm", SO(ar.score)], ["Mảnh sao", "+" + R.sao], ["Thời gian đánh", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`], ["Phong độ cao nhất", T_.HANG[d.pd]], ["Chuỗi dài nhất", ar.best], ["Né chuẩn", d.nechuan], ["Phản đòn", d.phandon]].forEach(([a, b]) => dl.append(el("dt", a), el("dd", String(b)))); const P = Object.keys(luot.phuc), body = [dl];
  if (P.length) { const e = el("div", null, "dsp"); for (const id of P) { const p = HP.theo(id), x = el("span"); x.style.setProperty("--h", HEMAU[p.he]); x.innerHTML = SVGHE(p.he, p.he2); x.append(T(p.ten) + (p.so.length > 1 ? " " + luot.phuc[id] : "")); e.append(x); } body.push(e); }
  const mo = [...R.moi.map(x => T("Phúc mới") + ": " + T(x.ten)), ...R.long.map(x => T("Bộ lông") + ": " + T(x.ten))]; if (mo.length) { const e = el("div", null, "moi"); mo.slice(0, 3).forEach(x => { const q = el("span", null, "xien"); q.textContent = x; e.append(q); }); body.push(e); } if (R.tich.length) body.push(theMoi(R.tich)); if (mo.length || R.tich.length) setTimeout(() => play("hoanhao", .9), 700);
  const sau = HP.PHUC.filter(x => x.mo > moDem()).sort((a, b) => a.mo - b.mo)[0]; if (sau && !luot.ngay) body.push(el("p", CH.mucTieu(sau.mo, T(sau.ten)), "phu")); const chep = () => chiaSe(t, l, R); box([f], body, [[luot.ngay ? "Đánh lại đêm nay" : "Đêm mới", begin], ["Chép kết quả", chep], ["Nâng cấp", () => { home(); moNang(); }], ["Về màn hình chính", home]]);
}
async function chiaSe(t, l, R) {
  const E = { lua: "🔥", set: "⚡", bong: "🐈‍⬛", sen: "🪷", trang: "🌙", mau: "🩸", bang: "❄️" }, P = Object.keys(luot.phuc).map(id => E[HP.theo(id).he].repeat(luot.phuc[id])).join(""), u = location.origin + location.pathname, s = CH.chiaSe({ t, muc: T({ de: "Dễ", thuong: "Thường", kho: "Khó" }[l]), ngay: luot.ngay, diem: SO(ar.score), pd: T_.HANG[ar.dem.pd] }) + (P ? "\n" + P : ""), b = [...hop.querySelectorAll(".hang button")][1];
  try { if (touch && navigator.share) { await navigator.share({ text: s, url: u }); return; } await navigator.clipboard.writeText(s + "\n" + u); } catch (e) { if (e && e.name === "AbortError") return; const a = document.createElement("textarea"); a.value = s + "\n" + u; document.body.append(a); a.select(); try { document.execCommand("copy"); } catch {} a.remove(); } if (b && b.isConnected) { b.textContent = T("Đã chép"); setTimeout(() => { if (b.isConnected) b.textContent = T("Chép kết quả"); }, 1800); }
}
/* ---- bảng thành tích */
function moTich() {
  if (screen !== "mo") return; go("tich"); const co = daTich(), g = el("div", null, "tt"), dem = el("p", null, "tien"); dem.textContent = CH.tich(co.length, TT.DS.length);
  for (const x of TT.DS) { const c_ = co.includes(x.id), d = el("div", null, "xien" + (c_ ? " co" : "")), h = document.createElement("template"), s = el("span"); h.innerHTML = c_ ? HOA(NGOC, "#1f8f7b", "✓", 50) : HOA("#4a5578", "#262e4c", "", 50); s.textContent = c_ ? T("Đã đạt") : "+" + x.sao; d.append(h.content, el("b", x.ten), s, el("small", x.ta)); g.append(d); }
  box("Thành tích", [dem, g], [["Xong", dongBang]]);
}
function pause(lai) { if (screen !== "choi" && lai !== true) return; sim.release("*"); if (ar) ar.release("K"); go("dung"); if (A.ctx) film.forEach(s => { try { s.stop(); } catch {} }); box("Tạm dừng", [], [["Chơi tiếp", () => { last = performance.now(); go("choi"); }], ...(ar && td && ar.tap ? [["Đổi bài tập", () => moTap()]] : [["Chơi lại từ đầu", begin]]), ["Bảng chiêu", moChieu], ["Cài đặt", moCai], ["Về màn hình chính", home]]); }
function showOver() { if (luot) { if (ar.mode === "over" && screen === "choi") showDem(); return; } if (td ? ar.mode !== "over" || screen !== "choi" : sim.mode !== "over") return; go("thua"); const them = daThuong ? 0 : themSao(NC.thuong(td ? ar.levelId : sim.levelId, "C", false)); daThuong = true; const ps = el("p", null, "tien"); if (them) { ps.innerHTML = SAO; ps.append(CH.nhanSao(them)); } const con = td ? ar.conHoiSinh : sim.levelId === "kho" ? 1 - (sim.revived || 0) : Infinity;
  box("Mặc Liên kiệt sức", [...(them ? [ps] : []), ...(con > 0 ? [el("p", "Chơi tiếp thì hồi lại 60 máu, điểm bị chia đôi và hạng cao nhất chỉ còn C.", "phu")] : []), ...(con < 9 ? [el("p", con > 0 ? "Độ khó Khó chỉ cho chơi tiếp một lần mỗi trận." : "Lần chơi tiếp duy nhất của độ khó Khó đã dùng rồi.", "phu")] : [])], [...(con > 0 ? [["Chơi tiếp từ đây", () => { go("choi"); if (td) ar.revive(); else sim.revive(); }]] : []), ["Chơi lại từ đầu", begin], ["Về màn hình chính", home]]); }
/** ba mặt làm nên hạng, mỗi mặt một ô: hạng của mặt đó và còn thiếu gì để lên hạng kế */
function baMat() {
  const g = el("div", null, "ba"), h = ar.hangBa; for (const [k, ten] of [["ne", "Né đòn"], ["nhanh", "Tốc độ"], ["dep", "Phong độ"]]) { const { h: i, them: t } = h[k], c = "SABC"[i], len = "SABC"[i - 1], d = el("div"), m = [KIM, NGOC, "#8fc7ff", "#8892b0"][i], v = document.createElement("template"); v.innerHTML = HOA(m, "#262e4c", c, 58); d.append(v.content, el("b", ten), el("small", i ? CH.lenHang(k, t, len) : CH.dinh(k, ar.dem.bidanh))); g.append(d); }
  return [g, ...(ar.dem.hoisinh ? [el("p", "Đã chơi tiếp giữa trận nên hạng dừng ở C.", "phu")] : [])];
}
function showWin() {
  play("thang"); const k = sim.count, tuCh = td && ar.tu && !ar.tdo, diem = td ? ar.score : sim.score, lv = td ? ar.levelId : sim.levelId, rank = td ? ar.rank : sim.rank, ln = td && laLien(tran), hj = td && tran === "hanh", ci = hj ? chuong() : 0, dai = ln && lienDai(tran), kk = (td ? (tuCh ? "kich." : hj ? "hanh." : "") + (ln ? dai ? "lien8" : "lien" : ar.quai) + "." : "") + lv, key = "diem." + kk, old = +store.get(key) || 0, best = diem > old; if (best) store.set(key, diem); const hcu = store.get("hang." + kk); if (!hcu || "SABC".indexOf(rank) < "SABC".indexOf(hcu)) store.set("hang." + kk, rank);      // điểm và hạng cao nhất giữ riêng: lần sau điểm hơn mà hạng kém thì vẫn còn hạng cũ
  const moiMo = hj && ci === hanhXong(); if (moiMo) store.set("hanh.xong", ci + 1); if (hj) store.set("hanh.chuong", ci);
  go("thang"); attract = 0; const f = el("div", null, "dau"); f.innerHTML = HOA(KIM, "#7d5f28", rank, 58); const dl = el("dl");
  const moi = td ? ghiTich({ thang: true, pd: ar.dem.pd, quai: ar.quai, lien: ln, tu: tuCh, muc: lv, hang: rank, t: ar.t, best: ar.best, dem: ar.dem, miss: tuCh ? ar.tu.count.miss : 0, cap: cap(), lien8: dai, hanh: hj ? hanhXong() : 0, bua: ar.bua.size }) : [], dSao = ["Mảnh sao", "+" + themSao(Math.round(NC.thuong(lv, rank) * (dai ? 6 : ln ? 2.4 : 1)))], diemS = SO(diem) + (best && old ? ` (${T("kỷ lục mới")})` : "");
  if (td) { const s = Math.round(ar.t), d = ar.dem, gio = ["Thời gian đánh", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`], tc = tuCh && ar.tu.count; (tc ? [["Điểm", diemS], dSao, gio, ["Hoàn hảo", tc.perfect], ["Tuyệt", tc.great], ["Được", tc.good], ["Trượt", tc.miss], ["Đòn liên hoàn dài nhất", ar.best], ["Tuyệt chiêu", d.tuyet]] : [["Điểm", diemS], dSao, gio, ["Né chuẩn", d.nechuan], ["Phản đòn", d.phandon], ["Tuyệt chiêu", d.tuyet], ["Chuỗi dài nhất", ar.best], ...({ rong: [["Đèn lửa đánh trả", d.phan]], coc: [["Số lần làm nghẹn", d.nghen || 0]], ly: [["Số lần đánh rơi", d.rot || 0]], roi: [["Số lần được khen", d.im || 0]], rua: [["Số lần lật ngửa", d.lat || 0]], buom: [["Số lần tìm đúng", d.that || 0]] }[ar.quai] || [])]).forEach(([a, b]) => dl.append(el("dt", a), el("dd", String(b)))); const them = moi.length ? [theMoi(moi)] : [], ba = tuCh ? [] : baMat(); if (moi.length || moiMo) setTimeout(() => play("hoanhao", .9), 900);
    if (hj) { const c = HT.CHUONG[ci], cuoi = ci === HT.N - 1, t = el("div"), q = el("div", null, "xien mo1"); t.append(el("p", CH.chuong(ci + 1, HT.N), "nhan"), el("h2", KETQ[ar.quai])); f.append(t); q.append(el("b", (moiMo ? T(c.mo.chieu ? "Học được" : "Nhận được") + ": " : "") + tenMo(c.mo)), el("small", taMo(c.mo))); while (dl.children.length > 8) dl.lastChild.remove(); hop.classList.add("kq");
      box([f], [doan(c.sau), ...(moiMo ? [q] : []), ...ba, dl, ...them], [cuoi ? ["Xem bộ lông", () => { home(); moLong(); }] : ["Chương tiếp", () => { sangChuong(ci + 1); moTruyen(); }], ["Chơi lại", begin], ["Nâng cấp", () => { sangChuong(ci + 1); moNang(); }], ["Về màn hình chính", () => sangChuong(ci + 1)]]); return; }
    f.append(el("h2", ln ? "Cả mặt hồ bình yên" : KETQ[ar.quai])); box([f], [...ba, dl, ...them], [["Chơi lại", begin], quaiKia(), ["Nâng cấp", () => { home(); moNang(); }], ["Về màn hình chính", home]]); return; }
  [["Điểm", diemS], dSao, ["Hoàn hảo", k.perfect], ["Tuyệt", k.great], ["Được", k.good], ["Trượt", k.miss], ["Số lần nhấn khi đấu chưởng", sim.taps]].forEach(([a, b]) => dl.append(el("dt", a), el("dd", String(b))));
  f.append(el("h2", "Chiến thắng")); box([f], [dl], [["Chơi lại", begin], ...(no3d ? [] : [quaiKia()]), ["Về màn hình chính", home]]);
}
function chonTran(t) { if (no3d && t !== "nhip") return; const doi = quaiOf(t) !== quaiOf(tran); tran = t; store.set("tran", t); if (doi && view) view.reset(); record(); taiPhim(); tick(); fit(); }
const phim = (k, cl = "") => { const e = document.createElement("kbd"); e.textContent = T(k); e.className = cl; return e; };
/** vẽ lại toàn bộ menu theo lựa chọn và ngôn ngữ hiện tại */
function record() {
  const l = muc(), q = doiOf(tran), che = cheOf(tran), hj = q === "hanh", ci = chuong(), dai = lienDai(tran), kk = (no3d ? "" : (che === "tu" ? "kich." : "") + (dai ? "lien8" : hj ? "hanh." + quaiOf(tran) : q) + ".") + l, dem = q === "dem", tapp = q === "tap", ngay = dem && loaiDem() === "ngay", s = dem ? (ngay ? homNay()[l] : +store.get("dem." + l)) || 0 : +store.get("diem." + kk), h = store.get("hang." + kk); document.documentElement.lang = CH.lang;
  document.querySelectorAll("[data-i]").forEach(e => { e.textContent = T(e.dataset.i); }); document.querySelectorAll("[data-ia]").forEach(e => e.setAttribute("aria-label", T(e.dataset.ia)));
  const chon = (sel, f, khoa = () => false) => document.querySelectorAll(sel).forEach(b => { b.setAttribute("aria-pressed", String(f(b))); b.disabled = khoa(b); });
  chon("#che button", b => b.dataset.c === che, b => no3d && b.dataset.c === "do"); chon("#dem button", b => (b.dataset.d === "ngay") === ngay); $("dem").hidden = !dem; chon("#lien button", b => (b.dataset.d === "8") === dai); $("lien").hidden = q !== "lien" || che === "tu"; $("hanh").hidden = !hj; [...$("hanh").children].forEach((b, i) => { b.setAttribute("aria-pressed", String(i === ci)); b.disabled = i > hanhXong(); b.classList.toggle("co", i < hanhXong()); b.setAttribute("aria-label", `${CH.chuong(i + 1, HT.N)}: ${T(TRAN[HT.CHUONG[i].quai].ten)}`); }); { const d = new Date(); $("dem").lastElementChild.textContent = `${T("Đêm nay")} ${CH.lang === "vi" ? d.getDate() + "/" + (d.getMonth() + 1) : d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`; } chon("#quai button", b => b.dataset.q === q, b => no3d && b.dataset.q !== "cua"); chon("#kho button", b => b.dataset.l === l);
  for (const b of document.querySelectorAll("#quai button")) { const k = b.dataset.q, o = (che === "tu" ? "kich." : "") + (k === "lien" && che !== "tu" && store.get("lien.dai") === "8" ? "lien8" : k) + "." + l, v = k === "tap" ? "" : k === "hanh" ? hanhXong() ? hanhXong() + "/" + HT.N : "" : k === "dem" ? store.get("dem." + l) || "" : +store.get("diem." + o) ? store.get("hang." + o) || "C" : ""; if (v) { b.firstElementChild.dataset.h = v; b.setAttribute("aria-label", `${T(b.dataset.ia)}, ${CH.kyCu(v, k)}`); } else delete b.firstElementChild.dataset.h; }
  $("tenquai").textContent = T(TRAN[hj ? quaiOf(tran) : q].ten); $("phuquai").textContent = hj ? CH.chuong(ci + 1, HT.N) : T(dai ? "Tám trận trong một đêm" : TRAN[q].phu); $("ta").textContent = hj ? T(ci < hanhXong() ? "Đã học" : "Thắng thì học được") + ": " + tenMo(HT.CHUONG[ci].mo) : T(dai ? "Đủ tám boss, mỗi con bớt máu. Giữa hai trận chỉ hồi được một ít." : ngay ? "Ai chơi hôm nay cũng gặp đúng những boss này. Nâng cấp tạm tắt cho công bằng." : TRAN[q].ta); $("mo").dataset.q = q; $("loi3d").hidden = !no3d; $("long").hidden = no3d;
  { const m = T({ de: "Dễ", thuong: "Thường", kho: "Khó" }[l]), ten = T(TRAN[hj || tapp ? quaiOf(tran) : q].ten), kieu = hj ? `${T("Hành trình")} ${ci + 1}/${HT.N}` : tapp ? T("Phòng tập") : T(dem ? ngay ? "Đêm nay" : "Đêm ngẫu nhiên" : che === "tu" ? "Tự chạy" : "Tự do"), c = $("mtran").querySelector("small"), e = $("mmeo").querySelector("small"), p = [el("span", " · " + kieu, "phan"), ...(tapp ? [] : [el("span", " · " + m, "phan muc")])], v = CH.so(sao());      // hai nút ở màn chính cho biết đang chọn gì; màn dọc hẹp thì giấu bớt phần sau
    c.replaceChildren(ten, ...p); $("mtran").querySelector(".hinh").innerHTML = hj || tapp ? `<img src="img/${quaiOf(tran)}.webp" alt="">` : document.querySelector(`#quai [data-q=${q}] .hinh`).innerHTML.replace(/\bgd\b/g, "gd2"); e.innerHTML = SAO; e.append(v, el("span", CH.sao(sao()).slice(v.length), "phan")); $("mmeo").querySelector(".hinh").innerHTML = veLong(HP.long(longMac())); }
  $("nang").lastChild.textContent = CH.so(sao()); $("tich").lastChild.textContent = `${daTich().length}/${TT.DS.length}`; $("long").lastChild.textContent = `${longCo().length + pkCo().length}/${HP.LONG.length + PKI.DS.length}`; $("diemcao").textContent = s ? dem ? CH.tang(s) : SO(s) : T("Chưa có kỷ lục"); $("diemcao").className = s ? "co" : ""; $("hangcao").innerHTML = HOA(s ? KIM : "#4a5578", s ? "#7d5f28" : "#262e4c", s ? dem ? s : "SABC".includes(h) ? h : "C" : "–", 50);
  if (tapp) { const n = tapCo().length; $("diemcao").previousElementSibling.textContent = T("Chiêu đã tập"); $("diemcao").textContent = `${n}/${CHI.CHIEU.length}`; $("diemcao").className = n ? "co" : ""; $("hangcao").innerHTML = HOA(n ? NGOC : "#4a5578", n ? "#1f8f7b" : "#262e4c", n || "–", 50); }
  const H = $("huongdan"); H.replaceChildren(); if (tay.co) H.textContent = T("Tay cầm: cần trái chạy, A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu."); else if (touch) H.textContent = T(che === "tu" ? "Chạm đúng nút hoa sen khi vòng tròn khép vừa khít." : "Chạm chỗ trống rồi kéo để chạy. J cào, K ném sen (giữ để tung chưởng), L né, ⤒ nhảy."); else for (const [ks, t] of che === "tu" ? [[[["J"], ["K", "k"], ["L", "l"]], "bấm khi vòng tròn khép vừa khít"]] : [[[["W A S D", "w"]], "chạy"], [[["Cách", "w"]], "nhảy"], [[["J"]], "cào"], [[["K", "k"]], "ném sen, giữ để tung chưởng"], [[["L", "l"]], "né"], [[["U", "u"]], "tuyệt chiêu"]]) { const e = document.createElement("span"); ks.forEach(k => e.append(phim(...k))); e.append(T(t)); H.append(e); }
  document.body.classList.toggle("nen3", !!view && (screen === "mo" || (tamMo() && !quayDung))); for (const k in padB) padB[k].setAttribute("aria-label", k === "N" ? T("Nhảy") : k === "U" ? T("Tuyệt chiêu") : T("Nút") + " " + k);
}
document.querySelectorAll("#che button").forEach(b => b.onclick = () => { play("chon"); chonTran(ghep(b.dataset.c, b.dataset.c === "tu" && RIENG.includes(tran) ? quaiOf(tran) : doiOf(tran))); });      // Hành trình, Đêm Vô Tận, Phòng tập không có bản tự chạy: chuyển sang đánh tự chạy với boss đang hiện
document.querySelectorAll("#quai button").forEach(b => b.onclick = () => { play("chon"); chonTran(ghep(cheOf(tran), b.dataset.q)); });
document.querySelectorAll("#dem button").forEach(b => b.onclick = () => { store.set("dem.loai", b.dataset.d); play("chon"); record(); });
document.querySelectorAll("#lien button").forEach(b => b.onclick = () => { store.set("lien.dai", b.dataset.d); play("chon"); record(); });
HT.CHUONG.forEach((c, i) => { const b = document.createElement("button"); b.textContent = i + 1; b.onclick = () => { play("chon"); const cu = quaiOf(tran); store.set("hanh.chuong", i); if (view && cu !== quaiOf(tran)) view.reset(); record(); }; $("hanh").append(b); });
document.querySelectorAll("#kho button").forEach(b => b.onclick = () => { store.set("kho", b.dataset.l); if (!store.get("kho")) sim.setLevel(b.dataset.l); play("chon"); record(); });
for (const k in BANG) $("m" + k).onclick = () => { audioStart(); play("chon"); moMenu(menuM === k ? "" : k, true); };
document.querySelector("#btran .dong").onclick = () => { play("chon"); moMenu("", true); }; $("mo").addEventListener("click", e => { if (menuM && e.target === $("mo")) moMenu(""); });      // bấm ra ngoài bảng, vào chỗ cảnh, thì đóng bảng
$("vao").onclick = () => { if (performance.now() - lucMo < 400) return; if (!ready()) { if (failed) location.reload(); return; } if (tran === "tap") { audioStart(); play("chon"); moTap(); } else if (tran === "hanh" && view) { audioStart(); play("chon"); moTruyen(); } else begin(); $("vao").blur(); };      // bảng Chọn trận vừa mở thì nút Vào trận dời tới đúng chỗ vừa bấm, nên bỏ qua cú bấm đúp
$("dung").onclick = () => pause(); $("cai").onclick = e => { e.currentTarget.blur(); audioStart(); moCai(); }; $("nang").onclick = () => { audioStart(); play("chon"); moNang(); }; $("chieu").onclick = () => { audioStart(); play("chon"); moChieu(); }; $("tich").onclick = () => { audioStart(); play("chon"); moTich(); }; $("long").onclick = () => { audioStart(); play("chon"); moLong(); }; $("tieng").onclick = e => { setSound(!A.on); e.currentTarget.blur(); }; $("full").onclick = e => { e.currentTarget.blur(); doiFull(); };
if (!coFull) $("full").hidden = true;
const CODE = { KeyJ: "J", KeyK: "K", KeyL: "L", ArrowLeft: "J", ArrowDown: "K", ArrowRight: "L" };
addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape" || e.code === "KeyP") { if (screen === "choi") pause(); else if (screen === "dung") hop.querySelector("button").click(); else if (tamMo()) dongBang(); else if (screen === "mo" && menuM) moMenu("", true); return; } if (screen === "mo" && e.code === "Enter" && !e.target.closest("button,input")) { $("vao").click(); return; } if (screen === "phuc") { const i = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code], h = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (i != null) nhanPhuc(i); else if (h) { e.preventDefault(); chonKe(...h); } return; } if (e.code === "KeyM") { setSound(!A.on); return; }
  if (screen !== "choi") return; if (td && (e.code === "KeyU" || e.code === "KeyR")) { e.preventDefault(); if (!e.repeat) nhan("U"); return; } if (td && !ar.tu) { if (/^(Key[WASDQEJKL]|Arrow\w+|Space|Shift\w+)$/.test(e.code)) e.preventDefault(); else return; giu.add(e.code); const k = { KeyJ: "J", KeyK: "K", KeyL: "L", Space: "N", ShiftLeft: "L", ShiftRight: "L" }[e.code]; if (k && !e.repeat) nhan(k); return; }
  const k = CODE[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) nhan(k);
});
addEventListener("keyup", e => { giu.delete(e.code); const k = CODE[e.code]; if (k && !(td && !ar.tu && e.code.startsWith("Arrow"))) tha(k); });
const nhan = k => { if (screen !== "choi") return; if (td) ar.press(k); else if (k !== "N" && k !== "U") sim.press(k); }, tha = k => { if (td) ar.release(k === "*" ? "K" : k); else sim.release(k); };
/** nút tuyệt chiêu trên màn chạm: số cấp ở giữa, chừng ấy ngôi sao phía trên, vành ngoài đầy dần tới cấp kế */
const nutSao = n => { const [m, t] = CAPNO[n || 1]; return HOA(m, t, "").replace(/<text.*<\/text>/, `<circle class="nap" r="36" fill="none" stroke="#fff" stroke-width="5" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90)"/><g text-anchor="middle" font-family="Be Vietnam Pro,Segoe UI,sans-serif" font-weight="900" fill="${m}"><text y="25" font-size="42">${n || 1}</text><text y="-12" font-size="15">${"★".repeat(n || 1)}</text></g>`); };
let napU = -1; function veNap() { const v = ar && ar.capNo && ar.capNo < ar.capToi ? Math.round(ar.m.no % 100) : 0; if (v !== napU) { napU = v; const e = padB.U.querySelector(".nap"); if (e) e.setAttribute("stroke-dasharray", v + " 100"); } }
const pad = $("pad");
for (const k of "JKLNU") { const b = el("button"); b.className = "p" + k;  b.innerHTML = k === "N" ? HOA("#8fc7ff", "#4a6d9c", "⤒") : k === "U" ? nutSao(1) : HOA(MAU[k], TOI[k], k); b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add("an"); nhan(k); }); for (const n of ["pointerup", "pointercancel"]) b.addEventListener(n, () => { b.classList.remove("an"); tha(k); }); b.addEventListener("contextmenu", e => e.preventDefault()); pad.append(b); padB[k] = b; }
function pads() { const s = smN(), free = td && !s; for (const k in padB) padB[k].classList.toggle("goi", screen === "choi" && (k === "U" || (!!s && s.mode === "qte" && s.key === k))); document.body.classList.toggle("tay", free); const n = duNo(); if (n && n !== padB.U.cap) { padB.U.innerHTML = nutSao(padB.U.cap = n); napU = -1; } document.body.classList.toggle("du", !!(duTruoc = n)); }
/* tay cầm: A nhảy, X cào, Y ném sen, B né, RT tuyệt chiêu, Start tạm dừng; ở menu dùng cần trái hoặc phím chữ thập để chọn */
const tay = { x: 0, y: 0, rx: 0, co: false, cu: [], cho: 0 }, NUT = { 0: "N", 1: "L", 2: "J", 3: "K", 5: "L", 6: "K", 7: "U" }, layTay = () => { try { return navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === "standard") : null; } catch { return null; } };
function lac(ms, manh, nhe) { if (!tay.co || cai("rung") === "0") return; const g = layTay(), v = g && g.vibrationActuator; if (v && v.playEffect) try { const p = v.playEffect("dual-rumble", { duration: ms, strongMagnitude: manh, weakMagnitude: nhe }); if (p) p.catch(() => {}); } catch {} }
function chonKe(dx, dy) {
  const o = screen === "mo" ? $("mo") : hop, L = [...o.querySelectorAll("button:not(:disabled),input"), ...(screen === "mo" ? [$("cai")] : [])].filter(e => e.offsetParent), a = document.activeElement; if (!L.length) return; if (!L.includes(a)) { (screen === "mo" ? $("vao") : L[screen === "phuc" ? Math.floor((L.length - 1) / 2) : L.length - 1]).focus(); return; }
  const r0 = a.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2; let t = null, td_ = 1e9; for (const e of L) { if (e === a) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - x0, y = r.top + r.height / 2 - y0, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 4 && f + s * 2.2 < td_) { td_ = f + s * 2.2; t = e; } } if (t) { t.focus(); play("chon", .5); }
}
function tayCam() {
  const g = layTay(); if (!!g !== tay.co) { tay.co = !!g; tay.cu = []; if (screen === "mo") record(); } if (!g) { tay.x = tay.y = tay.rx = 0; return; } const ax = i => { const v = g.axes[i] || 0; return Math.abs(v) < .18 ? 0 : v; }, bam = g.buttons.map(b => b.pressed), moi = i => bam[i] && !tay.cu[i], nha = i => !bam[i] && tay.cu[i]; tay.x = ax(0); tay.y = -ax(1); tay.rx = ax(2);
  if (screen === "choi") { if (moi(9)) pause(); else for (const i in NUT) { if (moi(i)) nhan(NUT[i]); else if (nha(i) && NUT[i] !== "N") tha(NUT[i]); } }
  else { const dx = (bam[15] || tay.x > .6) - (bam[14] || tay.x < -.6), dy = (bam[13] || tay.y < -.6) - (bam[12] || tay.y > .6); if (!dx && !dy) tay.cho = 0; else if (now > tay.cho) { chonKe(dx, dx ? 0 : dy); tay.cho = now + .22; } if (moi(0)) { const a = document.activeElement; if (a && a.click && a !== document.body) a.click(); else chonKe(0, 1); } else if (moi(1) && tamMo()) dongBang(); else if (moi(1) && screen === "mo" && menuM) moMenu("", true); else if (moi(9) && screen === "dung") hop.querySelector("button").click(); }
  tay.cu = bam;
}
/* cần ảo cho điện thoại: chạm vào chỗ trống nào thì núm hiện ngay dưới ngón tay ở đó, kéo xa quá thì núm trôi theo; đang chạy mà chạm thêm ngón nữa vào chỗ trống thì xoay góc nhìn */
{ const can = $("can"), num = can.firstElementChild; let id = null, x0 = 0, y0 = 0, R = 46, xoay = null, xx = 0;
  const dat = () => { can.style.left = x0 + "px"; can.style.top = y0 + "px"; }, tha0 = () => { id = null; phim3.x = phim3.y = 0; num.style.transform = can.style.left = can.style.top = ""; can.classList.remove("cam"); };
  document.addEventListener("pointerdown", e => {
    if (!td || screen !== "choi" || ar.tu || e.pointerType === "mouse" || (e.target.closest && e.target.closest("button"))) return; e.preventDefault(); if (id !== null) { xoay = e.pointerId; xx = e.clientX; return; }
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; R = clamp(Math.min(x0, y0, innerWidth - x0, innerHeight - y0) - 6, 22, 46); phim3.x = phim3.y = 0; can.classList.add("cam"); dat();
  });
  addEventListener("pointermove", e => {
    if (e.pointerId === xoay) { if (view) view.orbit((xx - e.clientX) * .008); xx = e.clientX; return; } if (e.pointerId !== id) return;
    let x = e.clientX - x0, y = e.clientY - y0; const l = Math.hypot(x, y); if (l > R * 1.35) { const d = 1 - R * 1.35 / l; x0 += x * d; y0 += y * d; dat(); x -= x * d; y -= y * d; } const k = Math.max(R, Math.hypot(x, y)); phim3.x = x / k; phim3.y = -y / k; num.style.transform = `translate(${x / k * 40}px,${y / k * 40}px)`;
  });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (e.pointerId === id) tha0(); else if (e.pointerId === xoay) xoay = null; }); }
/* chuột: trái cào, phải giữ để ném sen */
$("san").addEventListener("pointerdown", e => { if (!td || screen !== "choi" || ar.tu || e.pointerType !== "mouse" || e.target.closest("button")) return; e.preventDefault(); nhan(e.button === 2 ? "K" : "J"); }); addEventListener("pointerup", e => { if (td && e.pointerType === "mouse" && e.button === 2) tha("K"); });
$("san").addEventListener("pointerdown", e => { if (screen !== "choi" || !hot || e.target.closest("button")) return; const r = HC.getBoundingClientRect(), s = S * r.width / HC.width, x = (e.clientX - r.left - r.width / 2) / s, y = -(e.clientY - r.top - r.height / 2) / s; if (Math.hypot(x - hot.x, y - hot.y) < hot.r) { e.preventDefault(); nhan("*"); } });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (!e.target.closest || !e.target.closest("#pad")) { sim.release("*"); if (td && ar.tu) ar.release("*"); } });
addEventListener("blur", () => { sim.release("*"); if (!window.HS_TEST) pause(); }); document.addEventListener("visibilitychange", () => { if (document.hidden && !window.HS_TEST) { pause(); if (A.ctx) A.ctx.suspend(); } else if (A.ctx) A.ctx.resume(); });
document.addEventListener("contextmenu", e => { if (touch || (td && screen === "choi")) e.preventDefault(); });

/* Safari trên iPhone vẫn phóng to trang khi chạm đúp hoặc khi hai ngón cùng chạm, kể cả lúc đã có touch-action, nên chặn thêm ở đây.
   Lỡ trang đã bị phóng to thì thả ra để người chơi chụm hai ngón thu lại. */
{ const vv = window.visualViewport, phong = () => !!vv && vv.scale > 1.02, chan = e => { if (e.cancelable && !phong()) e.preventDefault(); }, tuy = { passive: false }; let cu = -1e4;
  if (vv) vv.addEventListener("resize", () => document.documentElement.classList.toggle("phong", phong()));
  for (const n of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(n, chan, tuy);
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) chan(e); }, tuy);
  document.addEventListener("touchend", e => { const nhanh = e.timeStamp - cu < 400, t = e.target; cu = e.timeStamp; if ((nhanh || screen === "choi") && !(t.closest && t.closest("button,label,input,select,a") && !t.closest("#pad"))) chan(e); }, tuy); }

/* trang được cập nhật khi đang chơi: giữ lại ván dở */
const hotk = window.claude && window.claude.hot, KEEP = ["g", "next", "hp", "score", "streak", "best", "count", "keys", "taps", "retries", "revived", "bossG", "levelId"];
if (hotk && hotk.snapshot) hotk.snapshot(() => !td && !dan && (screen === "choi" || screen === "dung") ? { van: Object.fromEntries(KEEP.map(k => [k, sim[k]])) } : {});
const restore = d => { if (d && d.van && LEVELS[d.van.levelId]) { sim.setLevel(d.van.levelId); sim.reset(); Object.assign(sim, d.van); sim.back = Math.max(0, sim.g - 1); go("choi"); pause(); } };
if (hotk && hotk.ready) hotk.ready(restore);
$("cai").hidden = false; setSound(A.on); record(); fit(); loadAll();
addEventListener("pagehide", ketDem);      // đóng trang giữa đêm vẫn giữ được kỷ lục và mảnh sao
window.HS = { moMenu, get menuM() { return menuM; }, HT, BUA, moTruyen, moBua, buaDeo, chuong, hanhXong, get chang() { return chang; }, set chang(v) { chang = v; }, store, showWin, chu: CH, moChieu, moTap, tapGhi, soanNhac, BN, KEU, mix, pause, HP, moLong, moPhuKien, pkCo, pkDeo, lengKeng, moPhuc, nhanPhuc, showDem, begin, home, ketDem, get luot() { return luot; }, get chonP() { return chonP; }, moCai, moNang, moTich, ghiTich, themSao, go, record, sim, frame, onTd, batDauTd, chonTran, hoc, get ar() { return ar; }, get view() { return view; }, get td() { return td; }, get ready() { return !!ready(); }, get tran() { return tran; }, get screen() { return screen; }, get cached() { return cache.size; }, get audio() { return A; }, get img() { return lastImg; }, get loaded() { return loaded; } };
}
