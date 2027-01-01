// node web_goi_am.mjs [thư mục có tieng.mp3, tieng.json] : chỉ gói lại âm thanh vào web/data (không đụng tới khung hình)
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const H = path.dirname(fileURLToPath(import.meta.url)), W = process.argv[2] || H + "/_tam/am", O = H + "/web/data", A = JSON.parse(fs.readFileSync(W + "/tieng.json", "utf8"));
const s = fs.readFileSync(O + "/timeline.js", "utf8"), D = JSON.parse(s.slice(s.indexOf("=") + 1).replace(/;\s*$/, "")), thieu = Object.keys(D.clips).filter(k => !/^c\d+$/.test(k) && !A.clips[k]); if (thieu.length) throw Error("thiếu tiếng: " + thieu);
fs.writeFileSync(O + "/tieng.js", `HS_AUDIO("${fs.readFileSync(W + "/tieng.mp3").toString("base64")}");\n`); fs.writeFileSync(O + "/timeline.js", "window.HS_DATA=" + JSON.stringify({ ...D, clips: A.clips, cues: A.cues }) + ";\n"); console.log("GOI", Object.keys(A.clips).length, "tieng", (fs.statSync(O + "/tieng.js").size / 1e6).toFixed(1), "MB");
