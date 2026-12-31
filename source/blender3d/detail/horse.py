import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
exec(open(os.path.join(H_, 'arena.py'), encoding='utf8').read())
c = Bell("horse")
H1, H2, CREAM, CRAWL, BO2, LACQUER2, GOLD2 = (.50, .25, .14), (.80, .47, .25), (.97, .91, .80), (.95, .62, .25), (1, .90, .56), (.82, .13, .10), (.98, .76, .32)
stone2 = blotch_(H1, H2, 5.); th = dict(shine=.55, outline=1, layer_=LONG_)

def head2():
    def color2(P, N):
        q = stone2(P, N); x, y, z = P.T; q = mix_(q, V3(.88, .66, .50), ss(-.42, -.56, y) * .85)
        v = ss(.012, -.006, np.abs(x) - (.040 + .030 * ss(-.1, -.5, y) - .03 * ss(.50, .60, z))) * ss(-.05, .1, N[:, 2]) * ss(-.02, -.10, y); q = mix_(q, V3(*CREAM), v); return mix_(q, V3(.95, .60, .46), np.exp(-kc(P, (.27, -.27, .10), .07) ** 2) * .35 + np.exp(-kc(P, (-.27, -.27, .10), .07) ** 2) * .35)
    d = dict(color2=color2, **th); L = [blob((0, .03, .245), (.395, .375, .345), k=.02, **d), pipe([(0, -.20, .11), (0, -.38, .045), (0, -.53, .010)], [.215, .170, .150], k=.10, **d), blob((0, -.575, .005), (.150, .100, .118), k=.05, **d), blob((0, -.50, -.085), (.105, .110, .050), k=.04, **d)]
    L += thread2([blob((.20, -.08, .10), (.17, .21, .17), k=.08, **d), blob((.15, -.27, .405), (.10, .05, .035), k=.06, **d), blob((.068, -.655, .035), (.030, .030, .021), R=(0, .4, .5), k=.02, cyl=True), pipe([(.03, -.672, -.045), (.085, -.640, -.050), (.128, -.565, -.030)], .006, cyl=True, k=.015)])
    M = [assemble(L, .0145, 8200, tumble=2)]
    gust = thread2([blob((.068, -.640, .035), (.022, .016, .015), color2=(.22, .10, .09), k=.004)]); M.append(mesh_grid(gust, .007, 160))
    B = [((.0, -.02, .56), (.02, -.24, .60), (.03, -.36, .42)), ((.05, -.02, .56), (.14, -.24, .58), (.20, -.32, .44)), ((-.05, -.02, .56), (-.10, -.25, .59), (-.13, -.36, .45)), ((.0, .02, .57), (.10, -.10, .70), (.24, -.22, .60))]
    for i in range(7):
        u = i / 6
        for s in (1, -1): B.append(((s * .03, .02 + .37 * u, .59 - .40 * u * u), (s * (.17 + .03 * sin(i * 2)), .06 + .40 * u, .62 - .42 * u * u), (s * (.27 + .05 * sin(i * 3 + s)), .14 + .36 * u, .36 - .46 * u)))
    stripe = lambda P: .009 * np.sin(np.arctan2(P[:, 0], P[:, 1] - .1) * 34 + P[:, 2] * 16) * ss(.02, .12, np.abs(P[:, 0]) + .06); M.append(mesh_grid(pump(B, [.085] * 4 + [.095] * 14, CRAWL, BO2, k=.018), .0115, 5200, spikes=stripe))
    for s in (1, -1): M.append(string_([(s * .150, -.50, .115), (s * .285, -.33, .055), (s * .392, -.02, .175), (s * .33, .18, .38)], .019, LACQUER2))
    M.append(dt(mesh_grid([torus((0, -.47, .025), .183, .021, R=(pi / 2 + .22, 0, 0), color2=LACQUER2, k=.005)] + thread2([blob((.182, -.475, .055), (.036, .036, .036), color2=GOLD2, shine=1, k=.004, layer_=GOLD)]), .009, 1000), ROLES_)); return hidden(merge(M), .3, .6)
c.ground("horse.0", head2); E = small_eye((.62, .34, .12), 0, .122, .150); c.ground("horse.1", lambda: E(1)); c.ground("horse.2", lambda: E(-1))
T = lambda: ear_leaf(.34, .105, .05, 0, H2, (.96, .72, .60), ch=(.38, .18, .10)); c.ground("horse.3", lambda: flipOver(T(), -1) if min(c.jolt("horse.3")["P"][0::3]) < -.1 else T()); c.ground("horse.4", lambda: flipOver(T(), -1) if min(c.jolt("horse.4")["P"][0::3]) < -.1 else T())

def body2():
    B = Body(); flare = lambda P, N: mix_(stone2(P, N), V3(.95, .74, .52), ss(-.06, -.17, P[:, 1]) * ss(.14, .05, np.abs(P[:, 0])) * ss(.62, .45, P[:, 2]) * .8); B.body2([((0, .10, .225), (.245, .245, .230)), ((0, .05, .40), (.195, .200, .20)), ((0, -.01, .53), (.180, .180, .165))], flare, **th); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.150, .140], color2=flare, bones_="torso", k=.10, **th))
    shell = lambda f, z0, z1: lambda P, N: mix_(stone2(P, N), V3(*CREAM), ss(z0, z1, f(P) + .02 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9))); B.leg([.082, .072, .060, .054, .056], [.112, .092, .068, .055, .056], shell(B.zt, .285, .300), shell(B.centerZ, .30, .315), **th); B.hoof(.074, (.27, .17, .15)); D = []
    for (R, p), x in ((B.BT, "fire+"), (B.BC, "block2+")):      # fetlock fur
        for a in range(7): t = a / 7 * tau; D.append(tum(p + R @ A(sin(t) * .042, cos(t) * .042, .085), p + R @ A(sin(t) * .088, cos(t) * .088 - .005, .012), .030, color2=CREAM, bones_=x, k=.012, **th))
    B.P += D
    for i in range(5): u = i / 4; B.L += pump([((0, .10 + .02 * i, .80 - .08 * i), ((.08, .18 + .03 * i, .76 - .09 * i)), ((.13 if i % 2 else -.13), .21 + .03 * i, .60 - .09 * i))], .055, CRAWL, BO2, bones_="torso")
    return B.rush()
if c.drought("horse.skin"): c.stone2(body2())
def tail2():
    B = []; r = np.random.default_rng(3)
    for i in range(15): a = i * 2.4; q = .02 + .10 * sqrt_(i / 15); l = 1.16 - .30 * r.random(); x, y = cos(a) * q, sin(a) * q; B.append(((x * .3, y * .3, .02), (x * 1.5, y * 1.5, l * .52), (x * .9 + .03 * sin(i), y * .9, l)))
    return mesh_grid([pipe([(0, 0, -.05), (0, 0, .10)], [.055, .060], color2=H2, k=.04, **th)] + pump(B, .070, CRAWL, BO2, k=.016), .0135, 3600)
if c.drought("horse.tail2"): c.tail2(tail2())
def add_more(tintColor, g, i, m):
    if tintColor[0] > .8 and tintColor[1] > .7 and tintColor[2] > .6: return (0, .5)
c.automatic("horse", color_layer((ROLES_, .5)), slam=[f"horse.{i}" for i in range(6, 15)] if not c.branch or 1 else [])
# Iron Horse: the previously remodeled shape (horse.py) is the base, new details built here
def ironColor(M, to_=3.2, depth_=.012):
    V, tintColor, e = M["v"], M["c"], M["e"]; d, i = voronoi(V + .05 * fbm(V, 4., 2)[:, None], to_, 7); gold_ = (tintColor[:, 0] > .55) & (tintColor[:, 1] > .40) & (tintColor[:, 2] < tintColor[:, 0] * .62); s = (e.sum(1) < .25) & ~gold_ & (M["l"][:, 0] != 8); slit = ss(depth_, depth_ * .3, d) * s; backdrop = mix_(V3(.17, .17, .22), V3(.40, .42, .50), np.clip(.55 * i + .35 * (M["n"][:, 2] + 1) * .5 + .1, 0, 1)); M["c"] = np.where(s[:, None], mix_(backdrop, V3(.95, .36, .08), slit), tintColor).astype(F); M["e"] = np.where(s[:, None], V3(.80, .24, .03) * slit[:, None] + V3(.012, .004, 0), e).astype(F); M["g"] = np.where(s[:, None], A(.90, .8), M["g"]).astype(F); M["l"] = np.where(s[:, None], A(GOLD, .35), M["l"]); M["o"] = np.where(slit > .5, 0, M["o"]).astype(F); return M
def iron_horse():
    f = color_layer((GOLD, .35))
    for i in range(18):
        k = f"ironHorse.{i}"
        if not c.drought(k): continue
        t, mn, tt, ph = (11000, 130, 3.0, .006) if i == 0 else (5000, 104, 4.4, .004) if i == 1 else (5200, 110, 4.6, .006) if i == 2 else (1900, 72, 4.6, .022) if i <= 11 else (700, 40, 5.0, .010)
        c.ground(k, ironColor(self_sculpt(c.jolt(k), f, faces_=t, mn=mn, k=.34, spikes=lambda P, ph=ph: ph + .004 * (fbm(P, 7., 3) - .5) - .014 * ss(.016, .0, voronoi(P + .05 * fbm(P, 4., 2)[:, None], tt, 7)[0]), mirage=False), tt, .011))
iron_horse()
c.person("sedanbearers", stone2=(.92, .66, .48), head2=dict(speed_=(.09, .06, .08), style_="short", faded=.1, eye2=(.36, .20, .10)), leg=("fight2",), lightLamps=1.)
c.automatic("cart", color_layer((GO_, .5), addFoe=lambda k, g, i, m: (ROLES_, .5) if k[0] > .7 and k[1] < .3 else None), faces_=5200, mn=120)
# scenery
c.ground("horse.10", lambda: bamboo_clump(8, 5.6, (.86, .74, .32), (.55, .66, .24), h=1)); c.ground("horse.11", lambda: banyan(3)); c.ground("horse.12", lambda: shrub((.34, .50, .18), (.62, .76, .30))); c.ground("horse.9", chrysanthemum); c.ground("horse.8", lambda: grass_tuft((.26, .46, .14), (.64, .82, .32), dragon_=.10))
c.ground("horse.7", lambda: material_(c.jolt("horse.7"), N_NECK, .5)); c.ground("horse.13", lambda: mountain_(58, 8, (.42, .60, .28), (.72, .84, .44), 20, 2.2, 1, .15)); c.ground("horse.14", lambda: mountain_(78, 27, (.38, .62, .50), (.66, .82, .88), 14, 3.4, 5, .9))
c.rush()
