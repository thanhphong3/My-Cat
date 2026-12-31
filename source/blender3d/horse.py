"""The Iron Horse re-sculpted: solid body of iron plates (Voronoi cells), fire glowing in every seam, bigger legs.
Source blocks come from the game via _tam/ghi_ngua.js (_tam/nan_ngua.json).  blender -b --factory-startup --python blender3d/horse.py  outputs _tam/3d2/phu_nguasat.json; bundle.py merges it."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extras import *

def tam_sat(M, to_, sau):
    """paint iron plates and fire seams onto the sculpted mesh; keep the gold (ropes, rings) and glowing eyes"""
    V, c, e = M["v"], M["c"], M["e"]
    d, i = o_vo(V + .06 * fbm(V, 4.0, 2)[:, None], to_, 7)
    khe = ss(sau, sau * .35, d)
    vang = (c[:, 0] > .55) & (c[:, 1] > .40) & (c[:, 2] < c[:, 0] * .62)
    sat = (e.sum(1) < .25) & ~vang
    sang = np.clip((M["n"][:, 2] + 1) * .5, 0, 1)
    nen = A(.17, .18, .24) + (A(.38, .40, .50) - A(.17, .18, .24)) * (.55 * i + .45 * sang)[:, None]
    nen = nen * (.86 + .28 * fbm(V, 9.0, 4))[:, None]
    # plate edges slightly lit for volume, tinted red near the seams
    mep = ss(sau * 2.6, sau * 1.2, d) * (1 - khe)
    nen = nen + mep[:, None] * A(.10, .08, .07)
    m = np.where(sat, khe, 0)[:, None]
    M["c"] = np.where(sat[:, None], nen * (1 - m) + A(.95, .36, .08) * m, c).astype(F)
    M["e"] = np.where(sat[:, None], A(.80, .24, .03) * m + A(.012, .004, .0), e).astype(F)
    M["g"] = np.where(sat[:, None], A(.90, .75), M["g"]).astype(F)
    M["o"] = np.where(khe > .5, 0, M["o"]).astype(F)

def phong(k):
    return lambda P: k + .006 * (fbm(P, 7.0, 3) - .5)

def xuat():
    S = {o["k"]: o for o in json.load(open(os.path.join(T_, "nan_ngua.json")))}; K = Kho(); L = {}
    for k, o in S.items():
        i = int(k.split(".")[1])
        if i == 0: m = nang(o, tam=11000, mn=150, gai=phong(.004)); tam_sat(m, 3.0, .013)
        elif i == 1: m = nang(o, tam=4200, mn=110, gai=phong(.002)); tam_sat(m, 4.6, .010)
        elif i == 2: m = nang(o, tam=4200, mn=110, gai=phong(.006)); tam_sat(m, 3.8, .012)
        elif i <= 11: m = nang(o, tam=1500, mn=70, gai=phong(.030)); tam_sat(m, 4.6, .010)
        else: m = nang(o, tam=420, mn=40, gai=phong(.010))
        L[k] = [len(o["P"]) // 3, K.them(m)]
    json.dump(dict(L=L, buf=K.xong()), open(os.path.join(T_, "3d2", "phu_nguasat.json"), "w")); print("XONG", len(L), "khối", K.dinh, "đỉnh", K.tam, "tam giác", round(len(K.b) / 1e6, 2), "MB")

xuat()
