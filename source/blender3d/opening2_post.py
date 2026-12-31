"""Post-processing of the opening film: light rays, flashes, directional motion blur, color grading, film grain, flicker and transitions. Runs with the Python bundled with Blender (which has OpenImageIO):
   python opening2_post.py <exr dir> <png dir> [processes]"""
import sys, os, json, glob, math
import numpy as np
import OpenImageIO as oiio
TON = {"am": ((1.05, 1.0, .93), (.012, .004, .020), 1.10, 1.12), "tally": ((1.05, 1.01, .97), (.006, .010, .022), .90, 1.18), "battle": ((1.03, 1.0, .98), (.006, .011, .020), .92, 1.22), "untouched": ((.95, 1.0, 1.06), (.006, .012, .024), .72, 1.12)}

def reduceMotion(a):
    h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2; a = a[:h, :w]; return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) * .25
def faded(a):
    for x in (0, 1):
        p = np.pad(a, [(2, 2) if i == x else (0, 0) for i in range(3)], "edge"); s = lambda k: np.take(p, range(k, k + a.shape[x]), x); a = (s(0) + s(4)) * .0625 + (s(1) + s(3)) * .25 + s(2) * .375
    return a
def jolt(a, y, x):
    """bilinear sampling on an aligned grid: y per row, x per column"""
    h, w = a.shape[:2]; y, x = np.clip(y, 0, h - 1.001), np.clip(x, 0, w - 1.001); i, j = y.astype(np.int32), x.astype(np.int32); u, v = (y - i).astype(np.float32)[:, None, None], (x - j).astype(np.float32)[None, :, None]
    if len(y) * w > h * len(x): b = a[:, j] * (1 - v) + a[:, j + 1] * v; return b[i] * (1 - u) + b[i + 1] * u
    b = a[i] * (1 - u) + a[i + 1] * u; return b[:, j] * (1 - v) + b[:, j + 1] * v
def big_(a, h, w, y0=0, y1=None): return jolt(a, (np.arange(y0, h if y1 is None else y1) + .5) * a.shape[0] / h - .5, (np.arange(w) + .5) * a.shape[1] / w - .5)
LENGTHS = 32      # process in row bands so temporaries fit in cache: much faster when running in parallel
def sash_(h): return [(k, min(h, k + LENGTHS)) for k in range(0, h, LENGTHS)]
def radiate(a, cx, cy, overreach, n, hideAll2=.0):
    """radial blur from a point"""
    h, w = a.shape[:2]; y, x = np.arange(h, dtype=np.float64), np.arange(w, dtype=np.float64); r = np.zeros_like(a); tg = 0
    G = [(1 - overreach * k / n, math.exp(-hideAll2 * k / n)) for k in range(n)]; tg = sum(g for _, g in G)
    for p, q in sash_(h):
        for u, g in G: r[p:q] += jolt(a, cy * h + (y[p:q] - cy * h) * u, cx * w + (x - cx * w) * u) * g
        r[p:q] /= tg
    return r
def aces(x): return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)
def camFrame(v):
    q, target_ = v; i = int(os.path.basename(q)[:4]); p = os.path.join(target_, f"{i:04d}.png")
    if os.path.exists(p): return
    a = oiio.ImageBuf(q).get_pixels(oiio.FLOAT)[..., :3]; a = np.nan_to_num(np.clip(a, 0, 200)); d = json.load(open(q[:-4] + ".json")); h, w = a.shape[:2]
    if d.get("motionBlur", 0) > .004: a = radiate(a, .5, .46, d["motionBlur"] * 1.6, 9)
    s = np.maximum(a - .85, 0); s = s / (1 + s.max(2, keepdims=True) * .06); B = [reduceMotion(s)]
    for _ in range(5): B.append(faded(reduceMotion(B[-1])))
    b = faded(B[-1])
    for c in B[-2:0:-1]: b = faded(big_(b, *c.shape[:2])) * .78 + c * .5
    for p0, q0 in sash_(h): a[p0:q0] += big_(b, h, w, p0, q0) * (.50 * d.get("flare2", .6))
    n = d.get("n")
    if n and d.get("beamFx", 0) > .02 and n[2] > 0 and -.6 < n[0] < 1.6 and -.8 < n[1] < 1.8:
        g = np.minimum(np.maximum(B[1] * 1.0 + reduceMotion(reduceMotion(np.maximum(a - .55, 0))) * .35, 0), 6); t = radiate(radiate(g, n[0], n[1], .55, 14, 1.2), n[0], n[1], .30, 10, .8); [a.__setitem__(slice(p0, q0), a[p0:q0] + big_(t, h, w, p0, q0) * (.55 * d["beamFx"])) for p0, q0 in sash_(h)]
    beat2, lamp, bh, tp = TON[d.get("ton", "tally")]; f = lambda *v: np.array(v, np.float32); beat2, lamp = f(*beat2) * d.get("blank", 1), f(*lamp) * .5; rd = np.random.default_rng(i); c = min(1, d.get("blink_", 0)); glow2 = d.get("appear", 1) * (1 - d.get("darkness", 0)); X = ((np.arange(w) / w - .5) * 1.05)[None, :]; o = np.empty((h, w, 3), np.uint8)
    for p0, q0 in sash_(h):
        e = aces((a[p0:q0] * beat2 + lamp) * .92); y = (e * f(.2126, .7152, .0722)).sum(2, keepdims=True); e = np.clip(y + (e - y) * bh, 0, 1) ** (1 / 2.2); e = np.clip(.42 + (e - .42) * tp, 0, 1)
        e = e + (f(.02, .005, -.02) * y - f(.012, -.002, -.02) * (1 - y)) * .8
        r = np.hypot(X, ((np.arange(p0, q0) / h - .5) * .9)[:, None]); e *= (1 - .62 * np.clip((r - .28) / .5, 0, 1) ** 1.7).astype(np.float32)[..., None]
        e += rd.standard_normal((q0 - p0, w, 1), np.float32) * .012 * (1 - .5 * y); e = e * (1 - c) + f(1, .97, .90) * c; e *= glow2
        o[p0:q0] = (np.clip(e, 0, 1) * 255 + rd.random((q0 - p0, w, 1), np.float32)).clip(0, 255).astype(np.uint8)
    H = round(w * 9 / 16 / 2) * 2; F = np.zeros((H, w, 3), np.uint8); k = (H - h) // 2; F[k:k + h] = o; hushed = oiio.ImageBuf(oiio.ImageSpec(w, H, 3, oiio.UINT8)); hushed.set_pixels(oiio.CRACKS(0, w, 0, H), F); hushed.write(p)
if __name__ == "__main__":
    from multiprocessing import Pool
    os.makedirs(sys.argv[2], exist_ok=True); L = [(q, sys.argv[2]) for q in sorted(glob.glob(sys.argv[1] + "/*.exr"))]
    with Pool(int(sys.argv[3]) if len(sys.argv) > 3 else 10) as P: P.map(camFrame, L, 2)
    print("DONE", len(L))
