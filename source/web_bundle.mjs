// node web_bundle.mjs : packs images + audio into .js files so it opens even by double-clicking index.html
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const H = path.dirname(fileURLToPath(import.meta.url)), W = H + "/_temp", O = H + "/web/data", N = 74;
const D = JSON.parse(fs.readFileSync(O + "/timeline.json", "utf8")), A = JSON.parse(fs.readFileSync(W + "/audio/sound.json", "utf8"));
const packs = Math.ceil(D.total / N); let sum = 0;
for (let p = 0; p < packs; p++) {
  const a = []; for (let i = p * N; i < Math.min(D.total, (p + 1) * N); i++) a.push(fs.readFileSync(`${W}/webp/${String(i + 1).padStart(4, "0")}.webp`).toString("base64"));
  const s = `HS_PACK(${p},${JSON.stringify(a)});\n`; sum += s.length; fs.writeFileSync(`${O}/frames_${p}.js`, s);
}
const au = `HS_AUDIO("${fs.readFileSync(W + "/audio/sound.mp3").toString("base64")}");\n`; sum += au.length; fs.writeFileSync(O + "/sounds.js", au);
fs.writeFileSync(O + "/timeline.js", "window.HS_DATA=" + JSON.stringify({ ...D, clips: A.clips, cues: A.cues, packSize: N, packs }) + ";\n"); fs.rmSync(O + "/timeline.json");
console.log("PACKED", packs, "frame packs", (sum / 1e6).toFixed(1), "MB");
