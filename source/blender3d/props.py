"""Props for the opening films (web/boss_intros.js): star shard, lantern with the ink cat, eleven zodiac puppets.
blender -b --factory-startup --python props.py  ->  _temp/3d2/extra_props.json, then python bundle.py. Puppet faces toward -y, z up."""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
T_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_temp")
GOLD2, LACQUER2, LAMPS, CREAM = (.94, .66, .24), (.78, .14, .10), (.06, .06, .10), (.96, .90, .78)

# ------------------------------------------------ star shard: half lotus petal, half crystal
def starShard():
    def glow2(P, N): u = np.clip(P[:, 2] * .9 + .45, 0, 1)[:, None]; return A(1.0, .62, .18) * (1 - u) + A(1.0, .92, .62) * u
    def f(P):
        q = np.abs(P * A(1, 1, 1)); r = np.hypot(P[:, 0], P[:, 1] * 1.25); a = np.arctan2(P[:, 1], P[:, 0]); g = np.cos(((a + pi / 5) % (tau / 5)) - pi / 5); h = P[:, 2]
        return np.maximum(r * g * .86 + (h - .02) * .42 - .27, r * g * .86 - (h + .02) * .62 - .27) * .88
    L = [Block(f, (A(-.5, -.5, -.6), A(.5, .5, .8)), (1, .86, .5), glow2, .95, 1.0)]
    for i in range(3):
        a = i * tau / 3 + .4; g = A(cos(a) * .16, sin(a) * .14, -.12); L.append(pipe([g, g + A(cos(a) * .22, sin(a) * .2, .20 + .06 * i)], [.085, .012], color2=(1, .8, .4), glow2=(.9, .55, .16), shine=.9, outline=1, k=.02))
    return mesh_grid(L, .024, 520, accept_=1)

# ------------------------------------------------ paper lantern painted with an ink kitten wearing a lotus-petal collar
def catLamp():
    def shape_(x, z):
        """1 is ink line, 2 lotus petal, 3 eye, 0 paper"""
        r = np.zeros(len(x)); e = lambda cx, cz, a, b: ((x - cx) / a) ** 2 + ((z - cz) / b) ** 2 < 1
        r[e(0, -.17, .15, .19)] = 1; r[e(0, .13, .185, .15)] = 1
        for s in (1, -1):
            u = (z - .20) / .20; r[(u > 0) & (u < 1) & (np.abs(x - s * (.115 + .02 * u)) < .062 * (1 - u))] = 1
        t = (z + .30) / .42; r[(t > 0) & (t < 1) & (np.abs(x - .15 - .13 * np.sin(np.clip(t, 0, 1) * 2.6)) < .026)] = 1; r[e(.225, .15, .036, .056)] = 2
        c = np.abs(((x + .5) % .072) - .036) / .036; r[(np.abs(x) < .15) & (z < .015) & (z > -.055 + .05 * c)] = 2
        for s in (1, -1): r[e(s * .075, .14, .034, .044)] = 3
        return r
    def paper(P, N, *_):
        k = np.where(P[:, 1] < -.05, shape_(P[:, 0], P[:, 2]), 0)[:, None]; n = (.90 + .12 * fbm(P, 5, 2))[:, None]; g = A(1, .80, .52) * n; return np.where(k == 1, A(.05, .05, .08), np.where(k == 2, A(.95, .45, .50), np.where(k == 3, A(.40, .92, .80), g)))
    def glow2(P, N, *_): k = np.where(P[:, 1] < -.05, shape_(P[:, 0], P[:, 2]), 0)[:, None]; return np.where(k == 1, A(0, 0, .01), np.where(k == 3, A(.2, .7, .55), A(.62, .32, .10)))
    def f(P): r = np.sqrt((P[:, 0] / .56) ** 2 + (P[:, 1] / .56) ** 2 + (P[:, 2] / .54) ** 2); return (r - 1) * .55 + .006 * np.cos(P[:, 2] * 52)
    dw = lambda w: w * tau - .84 * np.sin(w * tau) - pi / 2; enough = lambda u: .42 + (u + .09 * np.sin(u * tau)) * 2.30      # dense mesh on the front, where the drawing is
    n = curved_eye(lambda u, w: np.stack([np.cos(dw(w)) * .57 * np.sin(enough(u)) ** .8, np.sin(dw(w)) * .57 * np.sin(enough(u)) ** .8, -.54 * np.cos(enough(u)) * 1.08], 1).astype(F), 78, 110, paper, glow2, .3, .7)
    L = [money((0, 0, 0), [(.25, .50), (.27, .53), (.25, .62), (.12, .64)], color2=GOLD2, glow2=(.2, .12, .03), shine=1), money((0, 0, 0), [(.12, -.64), (.25, -.62), (.27, -.53), (.25, -.50)], color2=GOLD2, glow2=(.2, .12, .03), shine=1), pipe([(0, 0, -.62), (0, 0, -1.02)], [.05, .10], color2=LACQUER2, glow2=(.12, .02, .01))]
    return merge([n, mesh_grid(L, .024, 900)])

# ------------------------------------------------ zodiac puppets: bodies turned like spinning tops, each with its own head
def puppet_eye(s=.115, y=-.30, z=1.02, r=.050): return thread2([blob((s, y, z), r, color2=(1, .97, .88), shine=1, k=.004), blob((s, y - r * .62, z), r * .62, color2=LAMPS, shine=1, k=.003)]) 
def head2(**o): return blob((0, 0, .98), (.33, .31, .30), **{**o, "k": .06})
def animal(name_, a, b, mirage):
    """a: fur color; b: secondary color; robe_: shirt color"""
    K = lambda m=a: dict(color2=m, shine=.85, outline=.8, k=.035); L = [head2(**K()), money((0, 0, 0), [(.30, .02), (.34, .10), (.30, .30), (.20, .62), (.15, .74)], color2=lambda P, N: np.where((np.abs(P[:, 2] - .16) < .035)[:, None] | (np.abs(P[:, 2] - .60) < .03)[:, None], A(*GOLD2), A(*mirage)), shine=1, outline=.9, k=.02), pipe([(0, 0, .05), (0, 0, -.9)], .035, color2=(.44, .28, .16), k=.01)]
    L += thread2([pipe([(.17, -.02, .60), (.33, -.10, .46), (.30, -.24, .40)], [.075, .06, .055], **K(mirage)), blob((.30, -.26, .40), .065, **K())]); L += puppet_eye()
    nose = lambda y, z, r, m=b: L.append(blob((0, y, z), r, **K(m))); ear2 = lambda g, d, r, m=a: L.extend(thread2([pipe([g, d], r, **K(m))]))
    if name_ == "rat": nose(-.36, .92, (.11, .16, .10)); L.append(blob((0, -.52, .94), .04, color2=(.95, .5, .5), k=.01)); L.extend(thread2([blob((.27, .02, 1.26), (.17, .05, .17), **K()), blob((.27, -.03, 1.26), (.11, .04, .11), **K((.95, .62, .58)))]))
    elif name_ == "ox": nose(-.28, .86, (.19, .14, .13)); L.extend(thread2([curved_tube([(.20, 0, 1.18), (.42, -.02, 1.28), (.44, -.04, 1.50)], lambda u: .07 * (1 - .8 * u), color2=CREAM, shine=1, k=.01)])); ear2((.28, 0, 1.06), (.46, .02, 1.00), (.06, .03))
    elif name_ == "tiger": nose(-.29, .88, (.15, .10, .10)); L.extend(thread2([blob((.24, .02, 1.22), (.10, .06, .10), **K())])); g = L[0]; g.color2 = lambda P, N: np.where(((np.abs(np.sin(P[:, 2] * 24 + np.abs(P[:, 0]) * 9)) > .80) & (np.abs(P[:, 0]) > .15))[:, None], A(*LAMPS), A(*a))
    elif name_ == "dragon": nose(-.36, .90, (.15, .19, .09)); L.extend(thread2([curved_tube([(.13, .05, 1.20), (.20, .12, 1.42), (.32, .10, 1.56)], lambda u: .045 * (1 - .75 * u), color2=GOLD2, shine=1, k=.01), curved_tube([(.12, -.50, .92), (.26, -.56, 1.0), (.36, -.50, .90)], lambda u: .022 * (1 - .7 * u), color2=GOLD2, shine=1, k=.005)])); L += [tum((0, .1 + .07 * i, 1.24 - .1 * i), (0, .24 + .1 * i, 1.40 - .12 * i), .06, color2=(1, .5, .15), k=.02) for i in range(4)]
    elif name_ == "snake": nose(-.30, .92, (.19, .20, .10)); L.append(pipe([(0, -.48, .88), (0, -.62, .86)], .016, color2=(.95, .2, .2), k=.003)); L.append(curved_tube([(.0, .22, .95), (.30, .28, .80), (.36, .12, .60), (0, .30, .44), (-.36, .14, .30)], lambda u: .11 - .05 * u, **K()))
    elif name_ == "horse": L.append(pipe([(0, -.10, 1.0), (0, -.40, .80)], [.20, .14], **K())); L += [tum((0, .02 + .09 * i, 1.28 - .07 * i), (0, .10 + .12 * i, 1.46 - .10 * i), .08, color2=b, k=.02) for i in range(4)]; ear2((.13, .02, 1.22), (.16, 0, 1.44), (.06, .012))
    elif name_ == "goat": L.append(pipe([(0, -.08, .98), (0, -.36, .84)], [.18, .11], **K())); L.extend(thread2([curved_tube([(.14, .02, 1.22), (.26, .20, 1.38), (.44, .16, 1.24), (.42, .0, 1.10)], lambda u: .075 * (1 - .75 * u), color2=(.62, .50, .36), shine=.8, k=.01)])); L.append(tum((0, -.36, .76), (0, -.38, .52), .06, color2=CREAM, k=.02))
    elif name_ == "monkey": nose(-.24, .90, (.20, .13, .14)); L.extend(thread2([blob((.33, 0, 1.0), (.10, .05, .12), **K(b)), blob((.10, -.20, 1.04), (.13, .12, .13), **K(b))])); L += puppet_eye(.10, -.325, 1.04, .045)
    elif name_ == "rooster": L.append(pipe([(0, -.28, .94), (0, -.48, .88)], [.075, .008], color2=(1, .70, .16), shine=1, k=.01)); L += [blob((0, -.12 + .12 * i, 1.32 - .03 * abs(i - 1)), (.045, .085, .11), color2=(.92, .12, .10), shine=.8, k=.03) for i in range(4)]; L.append(blob((0, -.32, .78), (.05, .05, .09), color2=(.92, .12, .10), k=.02))
    elif name_ == "dog": nose(-.33, .90, (.13, .15, .11)); L.append(blob((0, -.47, .96), (.055, .04, .04), color2=LAMPS, shine=1, k=.006)); L.extend(thread2([pipe([(.22, .02, 1.20), (.37, -.04, 1.06), (.38, -.08, .84)], [.07, .085, .06], **K(b))]))
    elif name_ == "pig": L.append(pipe([(0, -.22, .92), (0, -.42, .92)], [.13, .12], **K(b))); L.extend(thread2([blob((.045, -.535, .92), (.022, .012, .032), color2=(.5, .18, .2), k=.004), pipe([(.20, 0, 1.18), (.31, -.10, 1.30)], [.10, .02], **K(b))]))
    return mesh_grid(L, .030, 1500, accept_=2)
CRACKS = dict(rat=((.62, .52, .46), (.80, .70, .62), (.70, .16, .14)), ox=((.40, .30, .26), (.78, .62, .52), (.20, .42, .36)), tiger=((.95, .56, .16), (.98, .90, .76), (.16, .20, .40)), dragon=((.20, .60, .46), (.36, .74, .56), (.80, .20, .12)), snake=((.36, .62, .24), (.70, .80, .38), (.52, .20, .46)),
    horse=((.62, .30, .18), (.20, .12, .12), (.88, .62, .20)), goat=((.92, .88, .80), (.86, .78, .70), (.24, .44, .62)), monkey=((.48, .30, .20), (.92, .70, .54), (.88, .46, .14)), rooster=((.96, .86, .62), (.9, .5, .2), (.72, .14, .12)), dog=((.86, .62, .36), (.52, .32, .20), (.22, .46, .30)), pig=((.94, .66, .64), (.96, .54, .54), (.30, .28, .56)))
if __name__ == "__main__":
    t = time.time(); K = Store(); L = {}; choose = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else None
    for k, f in [("star_shard", starShard), ("catLamp", catLamp)] + [("puppet_" + n, (lambda n=n, c=c: animal(n, *c))) for n, c in CRACKS.items()]:
        m = f(); assert np.isfinite(m["v"]).all(), k; L["props." + k] = [0, K.addFoe(m)]
    json.dump(dict(L=L, buf=K.rush()), open(os.path.join(T_, "3d2", "extra_props.json"), "w")); print("PROPS", len(L), "blocks", K.peak2, "vertices", K.faces_, "triangles", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s")
