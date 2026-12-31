"""The Ink Lotus cat (shared with Moonshade) and the Rat: one continuous skin mesh, four legs, wrapped around the skeleton driven by web/cat_rig.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
LT, LS, ROLES, PINK = .235, .245, (.118, -.185, .5), (.175, .085, .225)
BONES = ["torso", "upper_+", "tail2+", "fire+", "upper_-", "tail2-", "fire-", "thigh+", "pincer+", "block2+", "thigh-", "pincer-", "block2-"]
FUR, SOFT, TAT, ES, EL = (.078, .078, .118), (.150, .146, .205), (.165, .158, .225), (.03, .03, .045), (.03, .03, .05)

def camFrame(D, toward2):
    """a bone's frame: -z along the bone, y toward the knee"""
    Z = -np.asarray(D, F) / np.linalg.norm(D); Y = np.asarray(toward2, F); Y = Y - (Y @ Z) * Z; Y /= np.linalg.norm(Y); return np.stack([np.cross(Y, Z), Y, Z], 1).astype(F)
def base_pose(s=1):
    """base pose: limbs forward about 50 degrees, mid-range between sitting and galloping"""
    R = rot(-.95, -s * .42, 0); Dt = R @ A(0, 0, -1); T = camFrame(Dt, R @ A(s * .22, 1, 0)); Dc = A(s * .40, -.70, -.62); Dc /= np.linalg.norm(Dc); C = camFrame(Dc, A(s * .30, -1, .05) @ np.eye(3, dtype=F) + A(0, 0, .9)); S = A(s * ROLES[0], ROLES[1], ROLES[2]); H = A(s * PINK[0], PINK[1], PINK[2]); LAT = rot(0, 0, pi)
    return {"upper_": (T, S), "tail2": (T, S + Dt * LT), "fire": (T, S + Dt * LT * 2), "thigh": (C, H), "pincer": (C, H + Dc * LS), "block2": (C @ LAT, H + Dc * LS * 2)}

def body2(v):
    """v: 'cat2' or 'rat2'"""
    rat2 = v == "rat2"; G = base_pose(1); T, S = G["upper_"]; C, H = G["thigh"]; L = []
    if rat2: LG, KM, HG = (.50, .37, .29), (.88, .74, .58), (.90, .58, .53); lng = lambda P, N: lerp(np.array(LG, F), np.array(KM, F), ss(.10, -.16, P[:, 1] + .35 * P[:, 2] - .16)[:, None] * ss(.30, .10, np.abs(P[:, 0]))[:, None]) * (.90 + .2 * fbm(P, 7))[:, None]
    else: lng = lambda P, N: lerp(np.array(FUR, F), np.array(SOFT, F), (ss(-.10, -.19, P[:, 1]) * ss(.11, .04, np.abs(P[:, 0])) * ss(.10, .28, P[:, 2]))[:, None])
    th = dict(color2=lng, glow2=(0, 0, 0) if rat2 else EL, shine=.5, outline=1, bones_="torso", k=.10)
    # torso: rump, belly, chest, neck
    b = 1.10 if rat2 else 1
    L += [blob((0, .10, .22), (.262 * b, .250 * b, .235), **th), blob((0, .055, .40), (.205 * b, .200, .20), **th), blob((0, -.005, .53), (.178, .172, .165), **th), pipe([(0, -.02, .60), (0, -.05, .80)], [.150, .135], **th)]
    unit_ = {**th, "k": .06}; Lp = []
    def arm2(t0, gt):      # weights along the arm: shoulder -> elbow -> wrist
        def f(P):
            t = -((P - S) @ T)[:, 2]; a = ss(-.05, .085, t); e = ss(LT - .055, LT + .055, t); w = ss(2 * LT - .055, 2 * LT - .005, t); return {"torso": 1 - a, "upper_+": a * (1 - e), "tail2+": a * e * (1 - w), "fire+": a * e * w}
        return f
    def chn(P):
        t = -((P - H) @ C)[:, 2]; a = ss(-.09, .10, t); e = ss(LS - .06, LS + .06, t); w = ss(2 * LS - .06, 2 * LS - .005, t); return {"torso": 1 - a, "thigh+": a * (1 - e), "pincer+": a * e * (1 - w), "block2+": a * e * w}
    pT = lambda x, y, z: S + T @ A(x, y, -z); pC = lambda x, y, z: H + C @ A(x, y, -z)      # coordinates along the bone, z is the distance from the root
    if rat2: g = .84; time_ = lambda P, N: lerp(np.array(LG, F), np.array(HG, F), ss(.27, .36, -((P - S) @ T)[:, 2])[:, None]); mc = lambda P, N: lerp(np.array(LG, F) * (.92 + .16 * fbm(P, 7))[:, None], np.array(HG, F), ss(.30, .40, -((P - H) @ C)[:, 2])[:, None])
    else: g = 1.; time_ = lambda P, N: lerp(np.array(FUR, F), np.array(TAT, F), ss(.30, .46, -((P - S) @ T)[:, 2])[:, None]); mc = lambda P, N: lerp(np.array(FUR, F), np.array(TAT, F), ss(.32, .48, -((P - H) @ C)[:, 2])[:, None])
    tq = dict(color2=time_, glow2=th["glow2"], shine=.5, outline=1, bones_=arm2(0, 0)); cq = dict(color2=mc, glow2=th["glow2"], shine=.5, outline=1, bones_=chn)
    Lp += [blob(pT(.004, .012, .00), (.092, .098, .118), R=T, **{**tq, "k": .075}),      # shoulder blade
           pipe([pT(0, 0, .02), pT(0, .006, .13), pT(0, .008, LT)], [.084 * g, .075 * g, .062 * g], **{**tq, "k": .05}), pipe([pT(0, .008, LT), pT(0, .002, LT + .10), pT(0, 0, 2 * LT - .02)], [.063 * g, .061 * g, .050 * g], **{**tq, "k": .025}),
           blob(pC(-.012, .015, .045), (.118, .150, .160), R=C, **{**cq, "k": .07}),      # thigh
           pipe([pC(0, .02, .06), pC(0, .015, .16), pC(0, .012, LS)], [.112, .096 * g, .070 * g], **{**cq, "k": .045}), pipe([pC(0, .012, LS), pC(0, -.012, LS + .10), pC(0, -.012, 2 * LS - .03)], [.069 * g, .058 * g, .046 * g], **{**cq, "k": .022})]
    def table(M0, name_, head2, overreach):      # paw: pad, four toes; head2: toe direction along the frame's y axis
        R, p = M0; out_ = []; m = (HG if rat2 else TAT); q = dict(color2=m, glow2=(.02, .01, .01) if rat2 else ES, shine=.55, outline=1, bones_=name_ + "+"); X = lambda x, y, z: p + R @ A(x, y, z)
        if rat2:
            out_.append(blob(X(0, -.018, -.012), (.058, .072, .034), R=R, **{**q, "k": .03}))
            for i, a in enumerate((-.62, -.2, .2, .62)): out_.append(pipe([X(sin(a) * .035, -.055, -.018), X(sin(a) * .075, -.115 - .02 * cos(a * 2) - overreach, -.018), X(sin(a) * .088, -.150 - .025 * cos(a * 2) - overreach, -.042)], [.023, .019, .011], **{**q, "k": .010}))
        else:
            out_ += [blob(X(0, -.012, -.004), (.076, .092 + overreach * .6, .054), R=R, **{**q, "k": .030}), blob(X(0, -.055 - overreach, -.016), (.080, .058, .042), R=R, **{**q, "k": .025})]
            for i, a in enumerate((-.060, -.021, .021, .060)): out_.append(blob(X(a, -.098 - overreach + abs(a) * .55, -.020), (.0235, .036, .034), R=R, **{**q, "k": .006, "mem": .02}))
        return out_
    Lp += table(G["fire"], "fire", -1, 0) + table(G["block2"], "block2", -1, .03)
    if not rat2:      # fur tufts at elbows and chest
        for x, z, l in ((0, .52, .19), (.062, .53, .16), (.035, .43, .15)): Lp.append(tum((x, -.135, z), (x * 1.5, -.225, z - l), .055, color2=SOFT, glow2=ES, shine=.45, outline=1, bones_="torso", k=.022))
        Lp.append(tum(pT(0, .04, LT - .03), pT(0, .115, LT + .045), .034, **{**tq, "k": .02})); Lp.append(tum(pC(0, .03, 2 * LS - .13), pC(0, -.085, 2 * LS - .06), .034, **{**cq, "k": .02}))
    else: L.append(blob((0, .22, .12), (.12, .12, .10), **th))
    return mesh_grid(L + thread2(Lp), .0135, 7600 if not rat2 else 7000)

def lotus_ring():
    out_ = []
    for layer_, (n, r0, overreach, dragon_, z0) in enumerate(((11, .178, .235, .088, .672), (11, .165, .19, .075, .690))):
        for i in range(n):
            a = tau * (i + layer_ * .5) / n - pi / 2; c1, c2 = ((.92, .40, .39), (.97, .84, .60)) if (i + layer_) % 2 else ((.97, .84, .60), (.92, .40, .39)); c1 = np.array(c1, F); ph = .5 + .5 * cling(np.array([i, layer_, 1.]))
            def f(u, w, overreach=overreach, dragon_=dragon_): x = (w - .5) * 2; b = dragon_ * np.maximum(np.sin(pi * (.17 + .83 * u)), 0) ** .75 * (1 - .10 * u); s = u * 1.45; return np.stack([.012 + overreach * .74 * np.sin(s) + .02 * x * x, x * b, -overreach * .92 * (1 - np.cos(s)) ** .9 + .030 * (1 - x * x) * np.sin(pi * np.minimum(u * 1.1, 1)) + .030 * u ** 4], 1)
            m = curved_eye(f, 9, 6, lambda P, N, u, w, c1=c1: c1 * (.70 + .34 * u[:, None] - .13 * (np.abs(w - .5) < .09)[:, None] * (u < .85)[:, None]), lambda P, N, u, w, c1=c1: c1 * (.10 + .14 * u[:, None]), .55, .9, thread=.014); m["o"] = m["o"] + ss(.55, 0, np.linalg.norm(m["v"][:, :2], axis=1) / overreach) * .5; out_.append(dual2(m, (cos(a) * r0, sin(a) * r0 * .92 - .025, z0), (0, .08 * layer_, a)))
    return attach_bones(merge(out_), "torso")

def overhead(x, z, out_=0.): return np.array([x, -math.sqrt(max(0, 1 - (x / .445) ** 2 - ((z - .23) / .345) ** 2)) * .375 - out_, z], F)
def cat_head(old_):
    th = dict(color2=FUR, glow2=EL, shine=.5, outline=1); m2 = dict(color2=SOFT, glow2=ES, shine=.45, outline=1); L = [blob((0, 0, .235), (.436, .372, .342), k=.02, **th)]; D = []
    D += [blob((.215, -.115, .135), (.195, .215, .165), k=.09, **th), blob((.050, -.345, .112), (.083, .066, .064), k=.022, mem=.012, **m2), blob((0, -.325, .052), (.062, .055, .040), k=.03, mem=.01, **m2), blob((.165, -.262, .392), (.10, .06, .042), k=.07, **th)]
    for p, q, r in (((.300, -.06, .170), (.525, -.015, .075), .100), ((.250, -.09, .080), (.435, -.055, -.055), .095)): D.append(tum(p, q, r, k=.055, **th))      # cheek fur
    for x, y, z, l, n in ((0, -.15, .535, .13, 0), (.060, -.13, .535, .085, .9)): D.append(tum((x, y, z - .03), (x + n * .05, y - .085, z + l * .72), .062, k=.035, **th))      # tuft between the ears
    lake = [blob(tuple(overhead(.185, .245, .01)), (.118, .055, .128), k=.03, cyl=True)]      # eye sockets
    M = mesh_grid(L + thread2(D) + thread2(lake), .0155, 6400)
    hold2 = [m for m in shard(old_) if not (abs(m["c"].mean(0) - np.array(FUR)).max() < .03 or abs(m["c"].mean(0) - np.array((.21, .20, .27))).max() < .03) and m["c"].max() < .5]      # keep the constellation and whiskers
    kh = L + thread2(D) + thread2(lake)
    for m in hold2:
        t = (m["v"].min(0) + m["v"].max(0)) / 2
        if t[2] > .33: d = field_(kh, m["v"]); m["v"] = m["v"] + A(0, -1, .25) * np.maximum(0, .010 - d)[:, None]      # constellation raised on the forehead
    nose = mesh_grid([blob((0, -.408, .160), (.040, .022, .022), color2=(.95, .50, .52), glow2=(.13, .06, .055), shine=1, outline=.6, k=.01), blob((0, -.405, .143), (.018, .018, .016), color2=(.95, .50, .52), glow2=(.13, .06, .055), shine=1, outline=.6, k=.012)], .005, 260); mouthPos = [mesh_grid([curved_tube([(0, -.412, .128), (0, -.413, .112), (s * .020, -.415, .096), (s * .052, -.404, .092), (s * .078, -.385, .106)], [.0045, .0055, .0055, .0045, .002], color2=(.03, .02, .04), shine=.7, k=.004)], .0035, 150) for s in (1, -1)]
    # lotus-petal light marks under the eyes so the face reads at night
    return merge([M] + hold2 + [nose] + mouthPos)
def cat_ear():
    H = .40
    def f(u, w):
        a = (w - .5) * 2; r = .182 * np.maximum(1 - u ** 1.5, 0) ** .85 + .002; x = np.sin(a * 1.75) * r * 1.02; y = np.cos(a * 1.75) * r * .62 - .030 - .035 * u; return np.stack([x + .030 * u * u, y, -.055 + H * (u ** .92) * (1.09 - .09 * np.abs(a) ** 2)], 1)
    outdoors = curved_eye(f, 16, 18, FUR, EL, .5, 1, thread=.026)
    # pink inner ear, set inside the ear
    tr = curved_eye(lambda u, w: f(u * .90 + .01, .5 + (w - .5) * .84) + A(0, -.022, .004), 12, 10, lambda P, N, u, w: np.array((.92, .50, .50), F) * (.58 + .42 * ss(0, .5, u) * ss(1.0, .55, np.abs(w - .5) * 2))[:, None], lambda P, N, u, w: np.array((.13, .06, .055), F) * (.5 + .5 * u)[:, None], .4, .6)
    if (tr["n"][:, 1].mean()) > 0: tr["n"] = -tr["n"]; tr["i"] = tr["i"][:, ::-1]
    tr["o"] = ss(.22, -.05, tr["v"][:, 2]) * .6; village = mesh_grid(thread2([tum((.070, -.035, -.03), (.045, -.085, .15), .042, color2=SOFT, glow2=ES, outline=1, k=.012), tum((.115, -.02, -.02), (.110, -.055, .10), .034, color2=SOFT, glow2=ES, outline=1, k=.012)]) + [tum((.0, -.035, -.04), (.0, -.085, .09), .040, color2=SOFT, glow2=ES, outline=1, k=.012)], .0085, 420); return merge([outdoors, tr, village])
def tail2(v):
    """tail: continuous tube along z, 11 joints long; weights computed from z in game. Thick at the root, tapering"""
    n, k, DL = 44, 12, .118 * 11; rat2 = v == "rat2"
    def r(u): return (.034 * np.maximum(1 - u, 0) ** .8 + .007 + .0022 * np.sin(u * 150)) if rat2 else .052 + .014 * np.maximum(0, np.sin(pi * np.minimum(1, u * 1.15))) ** 1.5 - .012 * u + .010 * ss(0.10, 0, u)
    def f(u, w): z = -.05 + (DL + .05 + (.02 if not rat2 else 0)) * u; q = r(u) * np.where(u > .985, .3, 1); return np.stack([np.cos(w * tau) * q, np.sin(w * tau) * q, z], 1)
    if rat2: m = curved_eye(f, 60, 10, lambda P, N, u, w: lerp(np.array((.72, .50, .44), F), np.array((.94, .64, .58), F), ss(0, .5, u)[:, None]) * (.9 + .1 * np.sin(u * 150))[:, None], (.02, .01, .01), .5, .9)
    else: m = curved_eye(f, n, k, lambda P, N, u, w: lerp(np.array(FUR, F), np.array(SOFT, F), ss(.70, 1, u)[:, None]), EL, .5, 1)
    if (m["n"] * (m["v"] * A(1, 1, 0))).sum() < 0: m["n"] = -m["n"]; m["i"] = m["i"][:, ::-1]
    return m
def swipe():
    """three claws: at the toe tips, pointing along the arm's -z"""
    return mesh_grid([curved_tube([(x * .72, -.030, -.045), (x * .95 + 0, -.040, -.095), (x * 1.18, -.012, -.150), (x * 1.3, .030, -.180)], [.017, .015, .010, .0015], color2=(.98, .96, .90), glow2=lambda P, N: np.array((.52, .54, .50), F) * ss(-.05, -.17, P[:, 2])[:, None], shine=.9, outline=.8, k=.003) for x in (-.056, 0, .056)], .0062, 500)

def export_():
    D = old_root()["cat2"]; K = Store(); rage = []; G = {}
    for t in ("upper_", "tail2", "fire", "thigh", "pincer", "block2"):
        for s in (1, -1): R, p = base_pose(s)[t]; G[t + ("+" if s > 0 else "-")] = [[round(float(x), 5) for x in p], [round(float(x), 5) for x in R.ravel()]]
    dm = merge([body2("cat2"), lotus_ring()]); dc = body2("rat2"); M = dict(Body=dm, Head=cat_head(prev2(D, "Head")), Ear=cat_ear(), Duoi=tail2("cat2"), Claw=swipe())
    stone2 = dict(cat2=K.addFoe(dm, BONES), rat2=K.addFoe(dc, BONES), tail2=K.addFoe(M["Tail"]), rattail=K.addFoe(tail2("rat2")), swipe=K.addFoe(M["Claw"]))
    for q in D["nodes"]:
        q = dict(q); n = q["n"]; m = q.pop("m", None); r = None
        if n == "Head": r = M["Head"]
        elif n in ("Ear1", "Ear-1"): r = M["Ear"] if n == "Ear1" else dual2(M["Ear"], s=(-1, 1, 1))
        elif n.startswith(("Eye", "Lid", "MouthBase", "LotusBud")) and m: r = prev2(D, n)
        if r is not None: q["m"] = K.addFoe(r)
        rage.append(q)
    M["Chuot"] = dc; return dict(f=2, nodes=rage, stone2=stone2, bones_=BONES, rootNode=G, buf=K.rush()), K, M
if __name__ == "__main__":
    import sys, time; t = time.time(); d, K, M = export_(); json.dump(d, open(os.path.join(os.path.dirname(__file__), "..", "_temp", "3d2", "cat2.json"), "w")); print("CAT", K.peak2, "vertices", K.faces_, "triangles", round(len(K.b) / 1e6, 2), "MB", round(time.time() - t, 1), "s", {k: (len(m["v"]), len(m["i"])) for k, m in M.items()})
