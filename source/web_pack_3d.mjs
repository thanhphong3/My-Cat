// node web_pack_3d.mjs : pack the three jointed models (made by web_export_3d.py) into data/models.js
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url"; const H = path.dirname(fileURLToPath(import.meta.url)), o = {};
for (const k of ["cat2", "crab", "lanternDragon"]) o[k] = JSON.parse(fs.readFileSync(`${H}/_temp/3d/${k}.json`, "utf8")); const s = "window.HS_MODELS=" + JSON.stringify(o) + ";\n"; fs.writeFileSync(H + "/web/data/models.js", s); console.log("MODELS", (s.length / 1e6).toFixed(2), "MB");
