"""Props for the opening films (web/boss_intros.js): star shard, lantern with the ink cat, eleven zodiac puppets.
blender -b --factory-startup --python props.py  ->  _tam/3d2/phu_daocu.json, then python bundle.py. Puppet faces toward -y, z up."""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
T_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_tam")
VANG, SON, DEN, KEM = (.94, .66, .24), (.78, .14, .10), (.06, .06, .10), (.96, .90, .78)

# ------------------------------------------------ star shard: half lotus petal, half crystal
def manhsao():
    def sang(P, N): u = np.clip(P[:, 2] * .9 + .45, 0, 1)[:, None]; return A(1.0, .62, .18) * (1 - u) + A(1.0, .92, .62) * u
    def f(P):
        q = np.abs(P * A(1, 1, 1)); r = np.hypot(P[:, 0], P[:, 1] * 1.25); a = np.arctan2(P[:, 1], P[:, 0]); g = np.cos(((a + pi / 5) % (tau / 5)) - pi / 5); h = P[:, 2]
        return np.maximum(r * g * .86 + (h - .02) * .42 - .27, r * g * .86 - (h + .02) * .62 - .27) * .88
    L = [Khoi(f, (A(-.5, -.5, -.6), A(.5, .5, .8)), (1, .86, .5), sang, .95, 1.0)]
    for i in range(3):
        a = i * tau / 3 + .4; g = A(cos(a) * .16, sin(a) * .14, -.12); L.append(ong([g, g + A(cos(a) * .22, sin(a) * .2, .20 + .06 * i)], [.085, .012], mau=(1, .8, .4), sang=(.9, .55, .16), bong=.9, vien=1, k=.02))
    return luoi(L, .024, 520, nhan=1)

# ------------------------------------------------ paper lantern painted with an ink kitten wearing a lotus-petal collar
def denmeo():
    def hinh(x, z):
        """1 is ink line, 2 lotus petal, 3 eye, 0 paper"""
        r = np.zeros(len(x)); e = lambda cx, cz, a, b: ((x - cx) / a) ** 2 + ((z - cz) / b) ** 2 < 1
        r[e(0, -.17, .15, .19)] = 1; r[e(0, .13, .185, .15)] = 1
        for s in (1, -1):
            u = (z - .20) / .20; r[(u > 0) & (u < 1) & (np.abs(x - s * (.115 + .02 * u)) < .062 * (1 - u))] = 1
        t = (z + .30) / .42; r[(t > 0) & (t < 1) & (np.abs(x - .15 - .13 * np.sin(np.clip(t, 0, 1) * 2.6)) < .026)] = 1; r[e(.225, .15, .036, .056)] = 2
        c = np.abs(((x + .5) % .072) - .036) / .036; r[(np.abs(x) < .15) & (z < .015) & (z > -.055 + .05 * c)] = 2
        for s in (1, -1): r[e(s * .075, .14, .034, .044)] = 3
        return r
    def giay(P, N, *_):
        k = np.where(P[:, 1] < -.05, hinh(P[:, 0], P[:, 2]), 0)[:, None]; n = (.90 + .12 * fbm(P, 5, 2))[:, None]; g = A(1, .80, .52) * n; return np.where(k == 1, A(.05, .05, .08), np.where(k == 2, A(.95, .45, .50), np.where(k == 3, A(.40, .92, .80), g)))
    def sang(P, N, *_): k = np.where(P[:, 1] < -.05, hinh(P[:, 0], P[:, 2]), 0)[:, None]; return np.where(k == 1, A(0, 0, .01), np.where(k == 3, A(.2, .7, .55), A(.62, .32, .10)))
    def f(P): r = np.sqrt((P[:, 0] / .56) ** 2 + (P[:, 1] / .56) ** 2 + (P[:, 2] / .54) ** 2); return (r - 1) * .55 + .006 * np.cos(P[:, 2] * 52)
    dw = lambda w: w * tau - .84 * np.sin(w * tau) - pi / 2; du = lambda u: .42 + (u + .09 * np.sin(u * tau)) * 2.30      # dense mesh on the front, where the drawing is
    n = mat_cong(lambda u, w: np.stack([np.cos(dw(w)) * .57 * np.sin(du(u)) ** .8, np.sin(dw(w)) * .57 * np.sin(du(u)) ** .8, -.54 * np.cos(du(u)) * 1.08], 1).astype(F), 78, 110, giay, sang, .3, .7)
    L = [tien((0, 0, 0), [(.25, .50), (.27, .53), (.25, .62), (.12, .64)], mau=VANG, sang=(.2, .12, .03), bong=1), tien((0, 0, 0), [(.12, -.64), (.25, -.62), (.27, -.53), (.25, -.50)], mau=VANG, sang=(.2, .12, .03), bong=1), ong([(0, 0, -.62), (0, 0, -1.02)], [.05, .10], mau=SON, sang=(.12, .02, .01))]
    return gop([n, luoi(L, .024, 900)])

# ------------------------------------------------ zodiac puppets: bodies turned like spinning tops, each with its own head
def mat_roi(s=.115, y=-.30, z=1.02, r=.050): return soi([bau((s, y, z), r, mau=(1, .97, .88), bong=1, k=.004), bau((s, y - r * .62, z), r * .62, mau=DEN, bong=1, k=.003)]) 
def dau(**o): return bau((0, 0, .98), (.33, .31, .30), **{**o, "k": .06})
def con(ten, a, b, ao):
    """a: fur color; b: secondary color; ao: shirt color"""
    K = lambda m=a: dict(mau=m, bong=.85, vien=.8, k=.035); L = [dau(**K()), tien((0, 0, 0), [(.30, .02), (.34, .10), (.30, .30), (.20, .62), (.15, .74)], mau=lambda P, N: np.where((np.abs(P[:, 2] - .16) < .035)[:, None] | (np.abs(P[:, 2] - .60) < .03)[:, None], A(*VANG), A(*ao)), bong=1, vien=.9, k=.02), ong([(0, 0, .05), (0, 0, -.9)], .035, mau=(.44, .28, .16), k=.01)]
    L += soi([ong([(.17, -.02, .60), (.33, -.10, .46), (.30, -.24, .40)], [.075, .06, .055], **K(ao)), bau((.30, -.26, .40), .065, **K())]); L += mat_roi()
    mui = lambda y, z, r, m=b: L.append(bau((0, y, z), r, **K(m))); tai = lambda g, d, r, m=a: L.extend(soi([ong([g, d], r, **K(m))]))
    if ten == "rat": mui(-.36, .92, (.11, .16, .10)); L.append(bau((0, -.52, .94), .04, mau=(.95, .5, .5), k=.01)); L.extend(soi([bau((.27, .02, 1.26), (.17, .05, .17), **K()), bau((.27, -.03, 1.26), (.11, .04, .11), **K((.95, .62, .58)))]))
    elif ten == "ox": mui(-.28, .86, (.19, .14, .13)); L.extend(soi([ongcong([(.20, 0, 1.18), (.42, -.02, 1.28), (.44, -.04, 1.50)], lambda u: .07 * (1 - .8 * u), mau=KEM, bong=1, k=.01)])); tai((.28, 0, 1.06), (.46, .02, 1.00), (.06, .03))
    elif ten == "tiger": mui(-.29, .88, (.15, .10, .10)); L.extend(soi([bau((.24, .02, 1.22), (.10, .06, .10), **K())])); g = L[0]; g.mau = lambda P, N: np.where(((np.abs(np.sin(P[:, 2] * 24 + np.abs(P[:, 0]) * 9)) > .80) & (np.abs(P[:, 0]) > .15))[:, None], A(*DEN), A(*a))
    elif ten == "dragon": mui(-.36, .90, (.15, .19, .09)); L.extend(soi([ongcong([(.13, .05, 1.20), (.20, .12, 1.42), (.32, .10, 1.56)], lambda u: .045 * (1 - .75 * u), mau=VANG, bong=1, k=.01), ongcong([(.12, -.50, .92), (.26, -.56, 1.0), (.36, -.50, .90)], lambda u: .022 * (1 - .7 * u), mau=VANG, bong=1, k=.005)])); L += [tum((0, .1 + .07 * i, 1.24 - .1 * i), (0, .24 + .1 * i, 1.40 - .12 * i), .06, mau=(1, .5, .15), k=.02) for i in range(4)]
    elif ten == "snake": mui(-.30, .92, (.19, .20, .10)); L.append(ong([(0, -.48, .88), (0, -.62, .86)], .016, mau=(.95, .2, .2), k=.003)); L.append(ongcong([(.0, .22, .95), (.30, .28, .80), (.36, .12, .60), (0, .30, .44), (-.36, .14, .30)], lambda u: .11 - .05 * u, **K()))
    elif ten == "horse": L.append(ong([(0, -.10, 1.0), (0, -.40, .80)], [.20, .14], **K())); L += [tum((0, .02 + .09 * i, 1.28 - .07 * i), (0, .10 + .12 * i, 1.46 - .10 * i), .08, mau=b, k=.02) for i in range(4)]; tai((.13, .02, 1.22), (.16, 0, 1.44), (.06, .012))
    elif ten == "goat": L.append(ong([(0, -.08, .98), (0, -.36, .84)], [.18, .11], **K())); L.extend(soi([ongcong([(.14, .02, 1.22), (.26, .20, 1.38), (.44, .16, 1.24), (.42, .0, 1.10)], lambda u: .075 * (1 - .75 * u), mau=(.62, .50, .36), bong=.8, k=.01)])); L.append(tum((0, -.36, .76), (0, -.38, .52), .06, mau=KEM, k=.02))
    elif ten == "monkey": mui(-.24, .90, (.20, .13, .14)); L.extend(soi([bau((.33, 0, 1.0), (.10, .05, .12), **K(b)), bau((.10, -.20, 1.04), (.13, .12, .13), **K(b))])); L += mat_roi(.10, -.325, 1.04, .045)
    elif ten == "rooster": L.append(ong([(0, -.28, .94), (0, -.48, .88)], [.075, .008], mau=(1, .70, .16), bong=1, k=.01)); L += [bau((0, -.12 + .12 * i, 1.32 - .03 * abs(i - 1)), (.045, .085, .11), mau=(.92, .12, .10), bong=.8, k=.03) for i in range(4)]; L.append(bau((0, -.32, .78), (.05, .05, .09), mau=(.92, .12, .10), k=.02))
    elif ten == "dog": mui(-.33, .90, (.13, .15, .11)); L.append(bau((0, -.47, .96), (.055, .04, .04), mau=DEN, bong=1, k=.006)); L.extend(soi([ong([(.22, .02, 1.20), (.37, -.04, 1.06), (.38, -.08, .84)], [.07, .085, .06], **K(b))]))
    elif ten == "pig": L.append(ong([(0, -.22, .92), (0, -.42, .92)], [.13, .12], **K(b))); L.extend(soi([bau((.045, -.535, .92), (.022, .012, .032), mau=(.5, .18, .2), k=.004), ong([(.20, 0, 1.18), (.31, -.10, 1.30)], [.10, .02], **K(b))]))
    return luoi(L, .030, 1500, nhan=2)
ROI = dict(rat=((.62, .52, .46), (.80, .70, .62), (.70, .16, .14)), ox=((.40, .30, .26), (.78, .62, .52), (.20, .42, .36)), tiger=((.95, .56, .16), (.98, .90, .76), (.16, .20, .40)), dragon=((.20, .60, .46), (.36, .74, .56), (.80, .20, .12)), snake=((.36, .62, .24), (.70, .80, .38), (.52, .20, .46)),
    horse=((.62, .30, .18), (.20, .12, .12), (.88, .62, .20)), goat=((.92, .88, .80), (.86, .78, .70), (.24, .44, .62)), monkey=((.48, .30, .20), (.92, .70, .54), (.88, .46, .14)), rooster=((.96, .86, .62), (.9, .5, .2), (.72, .14, .12)), dog=((.86, .62, .36), (.52, .32, .20), (.22, .46, .30)), pig=((.94, .66, .64), (.96, .54, .54), (.30, .28, .56)))
if __name__ == "__main__":
    t = time.time(); K = Kho(); L = {}; chon = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else None
    for k, f in [("manhsao", manhsao), ("denmeo", denmeo)] + [("roi_" + n, (lambda n=n, c=c: con(n, *c))) for n, c in ROI.items()]:
        m = f(); assert np.isfinite(m["v"]).all(), k; L["daocu." + k] = [0, K.them(m)]
    json.dump(dict(L=L, buf=K.xong()), open(os.path.join(T_, "3d2", "phu_daocu.json"), "w")); print("PHU daocu", len(L), "khối", K.dinh, "đỉnh", K.tam, "tam giác", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s")
