// node web_goi_3d.mjs : gói ba mô hình có khớp (web_xuat_3d.py tạo ra) thành data/mohinh.js
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url"; const H = path.dirname(fileURLToPath(import.meta.url)), o = {};
for (const k of ["meo", "cua", "rong"]) o[k] = JSON.parse(fs.readFileSync(`${H}/_tam/3d/${k}.json`, "utf8")); const s = "window.HS_MODELS=" + JSON.stringify(o) + ";\n"; fs.writeFileSync(H + "/web/data/mohinh.js", s); console.log("MO HINH", (s.length / 1e6).toFixed(2), "MB");
