"""The Iron Horse re-sculpted: solid body of iron plates (Voronoi cells), fire glowing in every seam, bigger legs.
Source blocks come from the game via _temp/record_horse.js (_temp/sculpt_horse.json).  blender -b --factory-startup --python blender3d/horse.py  outputs _temp/3d2/extra_ironHorse.json; bundle.py merges it."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extras import *

def iron_plate(M, to_, depth_):
    """paint iron plates and fire seams onto the sculpted mesh; keep the gold (ropes, rings) and glowing eyes"""
    V, c, e = M["v"], M["c"], M["e"]
    d, i = voronoi(V + .06 * fbm(V, 4.0, 2)[:, None], to_, 7)
    slit = ss(depth_, depth_ * .35, d)
    gold_ = (c[:, 0] > .55) & (c[:, 1] > .40) & (c[:, 2] < c[:, 0] * .62)
    ironColor = (e.sum(1) < .25) & ~gold_
    glow2 = np.clip((M["n"][:, 2] + 1) * .5, 0, 1)
    backdrop = A(.17, .18, .24) + (A(.38, .40, .50) - A(.17, .18, .24)) * (.55 * i + .45 * glow2)[:, None]
    backdrop = backdrop * (.86 + .28 * fbm(V, 9.0, 4))[:, None]
    # plate edges slightly lit for volume, tinted red near the seams
    edge = ss(depth_ * 2.6, depth_ * 1.2, d) * (1 - slit)
    backdrop = backdrop + edge[:, None] * A(.10, .08, .07)
    m = np.where(ironColor, slit, 0)[:, None]
    M["c"] = np.where(ironColor[:, None], backdrop * (1 - m) + A(.95, .36, .08) * m, c).astype(F)
    M["e"] = np.where(ironColor[:, None], A(.80, .24, .03) * m + A(.012, .004, .0), e).astype(F)
    M["g"] = np.where(ironColor[:, None], A(.90, .75), M["g"]).astype(F)
    M["o"] = np.where(slit > .5, 0, M["o"]).astype(F)

def room(k):
    return lambda P: k + .006 * (fbm(P, 7.0, 3) - .5)

def export_():
    S = {o["k"]: o for o in json.load(open(os.path.join(T_, "sculpt_horse.json")))}; K = Store(); L = {}
    for k, o in S.items():
        i = int(k.split(".")[1])
        if i == 0: m = upgrade_(o, faces_=11000, mn=150, spikes=room(.004)); iron_plate(m, 3.0, .013)
        elif i == 1: m = upgrade_(o, faces_=4200, mn=110, spikes=room(.002)); iron_plate(m, 4.6, .010)
        elif i == 2: m = upgrade_(o, faces_=4200, mn=110, spikes=room(.006)); iron_plate(m, 3.8, .012)
        elif i <= 11: m = upgrade_(o, faces_=1500, mn=70, spikes=room(.030)); iron_plate(m, 4.6, .010)
        else: m = upgrade_(o, faces_=420, mn=40, spikes=room(.010))
        L[k] = [len(o["P"]) // 3, K.addFoe(m)]
    json.dump(dict(L=L, buf=K.rush()), open(os.path.join(T_, "3d2", "extra_ironHorse.json"), "w")); print("DONE", len(L), "blocks", K.peak2, "vertices", K.faces_, "triangles", round(len(K.b) / 1e6, 2), "MB")

export_()
