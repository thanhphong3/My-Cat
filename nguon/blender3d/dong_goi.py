"""pack every model in _tam/3d2 into web/data/mohinh.js: python dong_goi.py"""
import json, os, base64, glob
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.join(H, "..", "_tam"); goc = json.loads(open(os.path.join(T, "mohinh_truoc.js"), encoding="utf8").read().split("=", 1)[1].rstrip().rstrip(";")); ra = {}
L, B = {}, bytearray()      # merge the newly modeled characters into the "phu" bundle, offsetting data positions
for p in sorted(glob.glob(os.path.join(T, "3d2", "phu_*.json"))):
    q = json.load(open(p)); b = base64.b64decode(q["buf"]); B += b"\0" * (len(B) % 2); d = len(B); B += b
    for k, (n, r) in q["L"].items(): L[k] = [n, [r[0] + d, r[1], r[2] + d, r[3], r[4], r[5]]]
for k in ("meo", "cua", "rong"):
    p = os.path.join(T, "3d2", k + ".json"); q = json.load(open(p)) if os.path.exists(p) else goc.get(k)
    if q: ra[k] = q
ra["phu"] = dict(L=L, buf=base64.b64encode(bytes(B)).decode())
s = "window.HS_MODELS=" + json.dumps(ra, separators=(",", ":")) + ";\n"; open(os.path.join(H, "..", "web", "data", "mohinh.js"), "w", encoding="utf8", newline="").write(s); print("GÓI", {k: round(len(v["buf"]) / 1e6, 2) for k, v in ra.items()}, round(len(s) / 1e6, 2), "MB")
