import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guardian_lion import *
for t_ in ('arena.py', 'common.py'): exec(open(os.path.join(H_, t_), encoding='utf8').read())
c = Bell("snake")
LIME, LIME2, GREEN3, BELLY, PURPLE_C, PURPLE_C2, CREAM, GOLD2, LACQUER2, BAMBOO, BAMBOO2, CINE = (.72, .86, .30), (.30, .52, .20), (.90, .96, .52), (1, .95, .74), (.60, .28, .72), (.40, .17, .52), (.98, .93, .86), (.98, .76, .32), (.86, .16, .13), (.88, .74, .38), (.62, .48, .22), (.95, .74, .58)
scales = dict(shine=.8, outline=1, layer_=SCALES, tso=.35)
def shuttle(a, b):
    """diamond pattern with a bright border: returns (inside, border)"""
    u, w = np.abs((a + 40) % 1 - .5), np.abs((b + 40) % 1 - .5); d = u + w; return ss(.33, .29, d), ss(.045, .02, np.abs(d - .36))
def snake_skin(P, N, a, b):
    t, v = shuttle(a, b); q = mix_(V3(*LIME), V3(.56, .76, .24), np.clip(fbm(P, 5., 1) * 1.4 - .3, 0, 1)); return mix_(mix_(q, V3(*LIME2), t * .92), V3(*GREEN3), v * .8)
# ---- baby snake head
def head2():
    def m(P, N):
        x, y, z = P.T; ax = np.abs(x); q = mix_(V3(*LIME), V3(.56, .76, .24), np.clip(fbm(P, 5., 1) * 1.4 - .3 + .3 * ss(.3, .5, z), 0, 1)); q = mix_(q, V3(*LIME2), ss(.028, .012, np.abs(ax - (.055 + .16 * ss(-.35, .25, y))) - .018) * ss(.22, .32, z + .25 * ss(-.3, -.5, y)) * ss(-.42, -.36, y)); q = mix_(q, V3(*LIME2), ss(.02, -.02, kc(P, (0, .0, .56), (1, 1.5, 1)) - .055)); q = mix_(q, V3(*LIME2), ss(.032, .016, np.abs(z - .17 + .25 * (y + .1))) * ss(.33, .36, ax) * ss(.3, .2, y))
        q = mix_(q, V3(*BELLY), ss(.018, -.018, z - .035 - .12 * ax) * ss(.28, .1, y)); return mix_(q, V3(1, .56, .48), np.exp(-kc(np.stack([ax, y, z], 1), (.295, -.27, .10), .060) ** 2) * .7)
    d = dict(color2=m, **scales); L = [blob((0, .03, .245), (.430, .400, .325), k=.02, **d), blob((0, -.26, .105), (.300, .230, .135), k=.10, **d), blob((0, -.42, .085), (.215, .140, .098), k=.07, **d), blob((0, -.30, -.040), (.21, .19, .050), k=.05, **d)] + thread2([blob((.25, -.08, .09), (.18, .21, .14), k=.08, **d), blob((.165, -.285, .405), (.115, .050, .034), k=.05, **d), blob((.062, -.548, .110), (.017, .022, .013), k=.012, cyl=True), curved_tube([(0, -.560, .022), (.09, -.535, .008), (.18, -.44, .022), (.27, -.30, .062)], .0085, cyl=True, k=.014)])
    return hidden(assemble(L, .0138, 8500, tumble=3, lmin=.0045), .3, .5)
c.ground("snake.0", head2); E = small_eye((1., .74, .14), 1, .122, .146); c.ground("snake.1", lambda: E(1)); c.ground("snake.2", lambda: E(-1))
if c.drought("snake.skin"):
    B = Body(); m = lambda P, N: (lambda b: mix_(snake_skin(P, N, np.arctan2(P[:, 0], P[:, 1]) * .955, P[:, 2] * 3.2), mix_(V3(*BELLY), V3(.86, .74, .44), ss(.75, .96, np.sin(P[:, 2] * 66) * .5 + .5)), b))(ss(.16, .14, np.abs(P[:, 0])) * ss(-.03, -.07, P[:, 1])); B.body2([((0, .10, .225), (.235, .230, .240)), ((0, .05, .40), (.195, .190, .21)), ((0, -.01, .53), (.180, .170, .172))], m, **scales); B.L.append(pipe([(0, -.02, .60), (0, -.05, .80)], [.155, .145], color2=m, bones_="torso", k=.10, **scales)); c.stone2(assemble(B.L, .0125, 5000, None, 3, .006, .09, 16000))
def tube_segments(m, b=1., r=lambda y: 1., nu=24, nw=48):
    """body segment rounded at both ends to chain together, along y"""
    def f(u, w): g = u * 2 - 1; e = np.clip((np.abs(g) - .72) / .28, 0, 1); y = np.sign(g) * (np.minimum(np.abs(g) / .72, 1) * .86 + .62 * np.sin(e * pi / 2)); q = np.maximum(np.cos(e * pi / 2), .02); a = w * tau; return np.stack([np.sin(a) * q, y, np.cos(a) * q * .96], 1)
    return dt(curved_eye(f, nu, nw, m, (0, 0, 0), .85, 1), 0)
def m_kh(P, N, u, w): a = np.arctan2(P[:, 0], P[:, 2]); q = snake_skin(P * .3, N, a * 3 / tau + .5, P[:, 1] * .80 + .5); b = ss(-.36, -.44, P[:, 2]); return mix_(q, mix_(V3(*BELLY), V3(.86, .74, .44), ss(.85, .97, np.cos(P[:, 1] * tau * 1.2) * .5 + .5)), b)
c.ground("snake.11", lambda: tube_segments(m_kh))
def finisher():
    m = lambda P, N: mix_(mix_(V3(*LIME), V3(*LIME2), ss(.35, .55, np.sin(P[:, 1] * 9.4))), V3(*BELLY), ss(-.35, -.5, N[:, 2]) * ss(1.6, 1.2, P[:, 1])); return mesh_grid([curved_tube([(0, -.4, 0), (0, .7, 0), (.10, 1.6, .05), (-.04, 2.5, .26)], [.90, .66, .34, .05], color2=m, shine=.85, layer_=0, k=.02)], .075, 1500)
c.ground("snake.12", finisher)
def snake_mesh(): d = dict(color2=(.96, .22, .34), shine=.9, layer_=FLESH, k=.006); return mesh_grid([curved_tube([(0, .05, 0), (0, -.10, -.012), (0, -.20, .0)], [.018, .016, .014], **d)] + thread2([curved_tube([(0, -.19, 0), (.028, -.245, .012), (.058, -.275, .034)], [.012, .010, .002], **d)]), .0075, 420)
c.ground("snake.10", snake_mesh)
# ---- clothes
def perch(a, b, c1=CREAM, c2=PURPLE_C): s = (np.floor(a + 80) % 2 + np.floor(b + 80) % 2) / 2; return mix_(V3(*c1), V3(*c2), s * .92 + .04)
def face_cloth(P, N, u=None, w=None): return perch(np.arctan2(P[:, 0], P[:, 1]) * 24 / tau, P[:, 2] * 9.5)
def bossFight():
    def f(u, w):
        th = .02 + u * 2.12; ph = w * tau; q = np.cos(ph); k = np.where((q > .30) & (u > .40), .86, 1.); k = 1 - .14 * ss(.12, .42, q) * ss(.36, .46, u); r = .488 * (1 + .012 * np.sin(ph * 9 + u * 8) * ss(.5, 1, u)); return np.stack([np.sin(th) * np.sin(ph) * r * k, .03 - q * np.sin(th) * r * .95 * k, .25 + np.cos(th) * r * .87], 1)
    m = lambda P, N, u, w: perch(w * 28, u * 9); L = [board_(f, 36, 84, m, ROLES_, .5, .012, .2, .7)]; d = dict(color2=face_cloth, shine=.2, outline=.7, layer_=ROLES_); n = lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 13 + P[:, 2] * 20); L.append(assemble([blob((0, -.27, .015), (.362, .340, .180), k=.02, **d)], .020, 2600, n, 2, .008, .09, 5000)); L.append(assemble([blob((0, .43, .02), (.075, .070, .07), k=.03, **d)] + thread2([curved_tube([(.03, .42, .02), (.14, .54, -.14), (.19, .60, -.44)], [.07, .098, .085], k=.03, **d)]), .017, 1800, n, 2, .008)); return hidden(merge(L), .25, .6)
c.ground("snake.3", bossFight); c.ground("snake.13", bossFight)
def robe_(color2, outline, arm2=True, stone2=CINE, flower=None, light2=False):
    """floor-length tunic, loose sleeves; flower: color of small flowers printed on the cloth"""
    a = np.array(color2, F); b = a * .72
    def m(P, N):
        z = P[:, 2]; q = mix_(b, a, np.clip(.5 + .3 * N[:, 2] + .5 * np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 11 + 2 * many(P, 3.)) * ss(.6, .1, z), 0, 1))
        if flower is not None: d, i = voronoi(P, 9., 2); T = heart_cell(P, 9., 2); q = mix_(q, V3(*flower), ss(.040, .028, T) * (i > .45)); q = mix_(q, V3(1, .92, .60), ss(.017, .010, T) * (i > .45))
        v = np.maximum(ss(.060, .045, z), ss(.024, .014, np.abs(P[:, 0])) * (P[:, 1] < 0) * ss(.06, .10, z) * ss(.82, .78, z)); return mix_(q, V3(*outline), v)
    time_ = lambda P, N: mix_(m(P + A(0, 0, .3), N), V3(*outline), ss(-.255, -.275, P[:, 1])); d = dict(shine=.3, outline=.9, layer_=ROLES_); L = [pipe([(0, .02, -.02), (0, .02, .30), (0, .0, .62), (0, 0, .82)], [.465, .385, .310, .200], k=.03, color2=m, **d), panelBox((0, .02, -.32), (1, 1, .30), .01, cyl=True, k=.02)]; n = lambda P: .014 * np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 11 + 2 * many(P, 3.)) * ss(.62, .05, P[:, 2]); M = [assemble(L, .0215, 2400 if light2 else 4800, n, 1 if light2 else 3, .006, .08, 3600 if light2 else 11000)]
    M.append(mesh_grid([torus((0, -.01, .80), .185, .030, color2=outline, k=.01, **d)], .015, 700))
    if arm2:
        for s in (1, -1): M.append(assemble([curved_tube([(s * .22, 0, .70), (s * .40, -.08, .56), (s * .365, -.32, .42)], [.105, .118, .140], k=.02, color2=time_, **d), pipe([(s * .36, -.30, .425), (s * .355, -.45, .39)], [.098, .118], cyl=True, k=.012)], .0175, 700 if light2 else 1500, lambda P: .006 * np.sin(P[:, 1] * 40), 1 if light2 else 2, .008)); M.append(dual2(mesh_grid([blob((0, -.02, 0), (.055, .062, .048), color2=stone2, layer_=FLESH, k=.02)] + [pipe([(x, -.05, .0), (x, -.095, -.012)], [.019, .015], color2=stone2, layer_=FLESH, k=.006) for x in (-.034, -.011, .012, .035)] + [pipe([(-s * .04, -.02, .015), (-s * .058, -.055, .035)], [.018, .014], color2=stone2, layer_=FLESH, k=.01)], .0095, 420), (s * .345, -.355, .405)))
    return hidden(merge(M), .35, .65)
def heart_cell(P, canopy, s=0):
    """distance to the nearest Voronoi cell center"""
    Q = np.asarray(P, F) * canopy; I = np.floor(Q); d1 = np.full(len(Q), 9, F)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1): C = I + A(i, j, k); T = C + np.stack([cling(C, s + 1), cling(C, s + 2), cling(C, s + 3)], 1) * .9; d1 = np.minimum(d1, np.linalg.norm(Q - T, axis=1))
    return d1 / canopy
def lamp(color2, p, r=.16, h=1.):
    m = np.array(color2, F); f = lambda P, N, u=None, w=None: mix_(m * .75, np.clip(m * 1.1, 0, 1), np.abs(np.sin(np.arctan2(P[:, 0], P[:, 1]) * 6))); T = gold_coin([(r * .42, -r * h * .98)] + [(r * sin(a), -r * h * cos(a)) for a in np.linspace(.45, pi - .45, 9)] + [(r * .42, r * h * .98)], f, (0, 0, 0), 20, PAPER, .5, e=tuple(m * .55), charging=False); return dual2(merge([T, pillar_(r * .46, r * .46, r * .22, GOLD2, (0, 0, r * h * .86), 12, layer_=GOLD), pillar_(r * .46, r * .46, r * .22, GOLD2, (0, 0, -r * h * 1.08), 12, layer_=GOLD), mesh_grid([pipe([(0, 0, -r * h * 1.05), (.0, 0, -r * h * 1.9)], [r * .10, r * .16], color2=LACQUER2, layer_=ROLES_, k=.005)], r * .09, 90)]), p)
def robe_black(stone2=CINE, light2=False): return merge([robe_((.72, .50, .30), (.94, .80, .50), stone2=stone2, light2=light2), pillar_(.026, .022, 1.42, BAMBOO2, (.30, .20, .12), 7, R=(-.10, .12, 0)), lamp((1, .42, .24), (.42, .10, 1.18)), lamp((1, .78, .30), (.55, .27, .92))])
AO0 = lambda stone2=CINE, light2=False: robe_(PURPLE_C, (.97, .84, .97), stone2=stone2, flower=(1, .80, .92), light2=light2); AO2 = lambda stone2=CINE, light2=False: robe_((.88, .20, .15), GOLD2, stone2=stone2, flower=(1, .72, .28), light2=light2); c.ground("snake.4", AO0); c.ground("snake.6", robe_black); c.ground("snake.8", AO2)
def conical_hat():
    m = lambda P, N, u, w: mix_(mix_(V3(.98, .90, .68), V3(.80, .66, .40), ss(.86, .98, np.sin(u * 60) * .5 + .5) * .8), V3(.86, .74, .48), (np.sin(w * tau * 40) > .7) * .30); f = lambda u, w: np.stack([np.cos(w * tau) * (.004 + .735 * u), np.sin(w * tau) * (.004 + .735 * u), .42 * (1 - u ** 1.05)], 1); L = [dual2(board_(f, 26, 64, m, STRAW, .7, .016, .35, .7), (0, .04, .44), (.06, 0, 0))]
    L += [string_([(s * .40, 0, .46), (s * .37, -.10, .05), (s * .22, -.20, -.07), (s * .05, -.26, -.13)], .020, LACQUER2) for s in (1, -1)] + [mesh_grid([blob((0, -.27, -.13), (.05, .03, .035), color2=LACQUER2, layer_=ROLES_, k=.01)], .012, 120)]; return merge(L)
c.ground("snake.5", conical_hat); c.ground("snake.15", conical_hat)
def mask(color2=(.99, .66, .46)):
    q = np.array(color2, F); m = lambda P, N: (lambda ax: mix_(q, V3(.96, .32, .28), np.exp(-(np.hypot(ax - .20, P[:, 2] + .06) / .070) ** 4) * .9))(np.abs(P[:, 0])); d = dict(color2=m, shine=.9, outline=.7, layer_=GLAZE, tso=.2); L = [blob((0, 0, 0), (.345, .125, .365), k=.02, **d)] + thread2([blob((.20, -.085, -.06), (.085, .050, .070), k=.04, **d), blob((.335, .02, .02), (.060, .045, .11), k=.02, **d), curved_tube([(.06, -.125, .175), (.15, -.12, .225), (.25, -.07, .175)], [.012, .022, .006], k=.012, color2=(.10, .07, .08))]) + [blob((0, -.140, .0), (.052, .042, .042), k=.02, **d), curved_tube([(-.15, -.095, -.10), (0, -.130, -.185), (.15, -.095, -.10)], [.018, .030, .018], k=.012, color2=(.62, .08, .10), tso=.2, layer_=GLAZE), blob((0, -.05, .33), (.14, .10, .085), k=.03, color2=(.10, .07, .08)), blob((0, .16, 0), (.30, .10, .32), k=.02, cyl=True)]; M = [assemble(L, .0135, 3600, tumble=2, lmin=.005)]
    M.append(mesh_grid(thread2([curved_tube([(.06, -.128, .065), (.145, -.140, .118), (.235, -.098, .065)], [.010, .020, .008], color2=(.06, .04, .05), shine=1, k=.003)]), .0085, 420)); M.append(mesh_grid([curved_tube([(-.10, -.123, -.122), (0, -.150, -.165), (.10, -.123, -.122)], [.006, .015, .006], color2=(1, .97, .90), shine=1, k=.003)], .0085, 160)); return hidden(merge(M), .2, .5)
c.ground("snake.24", mask); c.ground("snake.25", lambda: mask((.97, .95, .90)))
def ceiling_na(): return merge([dual2(mask(), (0, -.10, .60), (1.02, 0, 0), (.97, 1, .95)), mesh_grid([torus((0, .05, .34), .432, .030, R=(-.42, 0, 0), color2=LACQUER2, layer_=ROLES_, k=.01)], .017, 700)])
c.ground("snake.7", ceiling_na); c.ground("snake.17", ceiling_na)
def neck_scarf(): d = dict(color2=face_cloth, shine=.2, outline=.7, layer_=ROLES_); n = lambda P: .008 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 7 + P[:, 2] * 46); return hidden(merge([assemble([torus((0, -.01, .70), .265, .080, k=.02, **d), blob((.12, -.28, .67), (.07, .055, .06), k=.03, **d)] + [curved_tube([(.12, -.28, .66), (.12 + s * .04, -.37, .50), (.12 + s * .055, -.345, .27)], [.055, .072, .068], k=.02, **d) for s in (1, -1)], .0145, 3600, n, 2, .006)]), .2, .5)
c.ground("snake.9", neck_scarf)
# ---- mannequin: shed skin wearing clothes
GHOSTS = (.96, .92, .76)
def husk_eye():
    m = lambda P, N: mix_(mix_(V3(*GHOSTS), V3(.80, .74, .52), ss(.05, .015, voronoi(P, 11., 3)[0]) * .55), V3(.16, .12, .14), ss(.016, -.008, np.hypot((np.abs(P[:, 0]) - .13) / .062, (P[:, 2] - .95) / .078) * .07 - .07) * (P[:, 1] < 0)); return assemble([blob((0, .02, .92), (.345, .325, .305), color2=m, shine=.5, outline=1, layer_=FLESH, k=.02)] + thread2([blob((.13, -.315, .95), (.055, .045, .070), k=.02, cyl=True)]) + [curved_tube([(-.05, -.305, .80), (0, -.315, .785), (.05, -.305, .80)], .008, k=.01, cyl=True)], .0185, 1500, tumble=1, lmin=.007)
c.ground("snake.14", lambda: merge([AO0(GHOSTS, True), husk_eye()])); c.ground("snake.16", lambda: merge([robe_black(GHOSTS, True), husk_eye()])); c.ground("snake.18", lambda: merge([AO2(GHOSTS, True), husk_eye()]))
def husk_shell():
    m = lambda P, N: mix_(mix_(V3(*GHOSTS), V3(.72, .64, .42), ss(.08, .02, voronoi(P, 8., 3)[0]) * .7), V3(.64, .56, .36), ss(.2, -.6, N[:, 2]) * .4); L = [curved_tube([(0, -.2, .75), (0, .05, .45), (0, .15, .16), (.35, .55, .12), (.15, 1.15, .10), (-.30, 1.65, .08)], [.22, .22, .20, .16, .11, .04], color2=m, layer_=FLESH, shine=.55, k=.03), blob((0, -.28, .84), (.27, .30, .17), color2=m, layer_=FLESH, shine=.55, k=.06)] + thread2([blob((.13, -.50, .90), (.055, .05, .065), k=.02, cyl=True), blob((.13, -.44, .90), (.05, .04, .06), color2=(.30, .24, .20), k=.004)]); return assemble(L, .028, 3200, lambda P: .010 * np.sin(P[:, 2] * 30 + P[:, 1] * 26), 1, .012)
c.ground("snake.19", husk_shell)
c.ground("snake.21", lambda: lamp((1, .42, .22), (0, 0, 0), .34, .95)); c.ground("snake.23", lambda: dt(mesh_grid([blob((0, 0, 0), (.15, .30, .15), color2=(.62, 1, .36), glow2=(.18, .46, .06), shine=1, k=.003)], .028, 380), GLAZE))
def fan():
    n = 26
    def f(u, w): a = (w - .5) * 2.7; g = (w * n) % 1; return np.stack([np.sin(a) * .64 * (.06 + .94 * u), .030 * np.where(g < .5, g, 1 - g) * 2 * u, np.cos(a) * .64 * (.06 + .94 * u)], 1)
    def m(P, N, u, w): r = np.hypot(P[:, 0], P[:, 2]); q = mix_(V3(.98, .92, .80), V3(.90, .20, .16), ss(.40, .42, r)); q = mix_(q, V3(*GOLD2), np.maximum(ss(.585, .595, r), ss(.012, .004, np.abs(r - .41)))); return q
    return board_(f, 14, n * 4, m, PAPER, .5, .012, .4, .6)
c.ground("snake.22", fan)
# ---- scene: fair-day market
c.ground("snake.29", lambda: material_(c.jolt("snake.29"), NLAT, .5))
ROLES2 = [((.94, .34, .26), CREAM), ((.26, .60, .68), CREAM), ((.98, .74, .28), (.98, .94, .82)), ((.46, .66, .30), CREAM), ((.62, .32, .74), (.97, .90, .97))]; ROW = ((.95, .30, .22), (.98, .72, .22), (.52, .70, .26), (.86, .46, .72), (.98, .88, .52))
def collapse_(k, k2):
    a, b = ROLES2[k]; L = [pillar_(.070, .058, 2.72 if sy > 0 else 2.27, BAMBOO, (sx * 1.35, sy * .8, 0), 8, shine=.6) for sx in (1, -1) for sy in (1, -1)]; sc = lambda x: np.floor(x * 2.4 + 40) % 2
    def f(u, w): x = (w - .5) * 3.36; y = (u - .5) * 2.55; return np.stack([x, y, 2.48 + y * .20 - .13 * np.sin(u * pi) - .10 * np.sin(w * pi)], 1)
    def r(u, w): x = (w - .5) * 3.36; y = np.full_like(u, -1.275) - .05 * u; d = .20 + .09 * np.abs(np.sin((x * 2.4 + 40) * pi)); return np.stack([x, y, 2.225 - .10 * np.sin(w * pi) - d * u], 1)
    def v(u, w): return np.stack([(w - .5) * 2.86, -.68 - .035 * np.sin(w * 62) * (.3 + u) - .03 * u, .86 - .74 * u], 1)
    L += [board_(f, 12, 80, lambda P, N, u, w: mix_(V3(*b), V3(*a), sc(P[:, 0])), ROLES_, .5, .035), board_(r, 4, 80, lambda P, N, u, w: mix_(V3(*b), V3(*a), sc(P[:, 0])), ROLES_, .5, .02), board_(v, 6, 90, lambda P, N, u, w: mix_(mix_(V3(*a), V3(*b), np.floor(P[:, 0] * 3 + 40) % 2), V3(*CREAM), ss(.88, .92, u)), ROLES_, .5, .02), vbox((0, -.1, .86), (1.45, .60, .055), (.58, .40, .24), .02, GO_, .5), vbox((0, .72, 1.45), (1.32, .16, .035), (.58, .40, .24), .01, GO_, .5), vbox((0, .92, 1.5), (1.32, .03, .62), (.70, .54, .32), .01, GO_, .5)]
    Q = []; radial_ = _r(k + 5)
    for i in range(6):
        x = -1.1 + i * .44; q = np.array(ROW[(i + k2) % 5], F); style_ = (k2 + i) % 3 if i % 2 else k2 % 3
        if style_ == 0: L.append(gold_coin([(0, 0), (.15, 0), (.20, .13), (.215, .14), (.20, .15), (.14, .03), (0, .03)], (.84, .68, .40), (x, -.12, .915), 14, STRAW)); Q += [blob((x + .105 * cos(j * 1.26), -.12 + .105 * sin(j * 1.26), 1.055), (.082, .082, .076), color2=q, shine=.8, layer_=LEAF_, k=.004) for j in range(5)] + [blob((x, -.12, 1.15), (.082, .082, .076), color2=q, shine=.8, layer_=LEAF_, k=.004)]
        elif style_ == 1: L.append(gold_coin([(0, 0), (.09, 0), (.155, .10), (.145, .20), (.095, .25), (.12, .29), (0, .29)], lambda P, N, q=q: mix_(q * .8, V3(.95, .90, .80), ss(.03, .02, np.abs(P[:, 2] - .14))), (x, -.1, .915), 16, GROUND_ if i % 2 else GLAZE, .3, shine=.9))
        else: L += [dual2(vbox((0, 0, 0), (.165, .25, .035), ROW[(i + k2 + j) % 5], .018, ROLES_), (x, -.1, .95 + .072 * j), (0, 0, .1 * (j - 1))) for j in range(2 + i % 2)]
        L.append(gold_coin([(0, 0), (.08, 0), (.105, .09), (.06, .17), (.075, .20), (0, .20)], ROW[(i * 2 + k) % 5], (x, .70, 1.485), 12, GLAZE, .3, shine=.9))
    if Q: L.append(mesh_grid(Q, .030, 1500))
    for i in range(4): L.append(lamp((.98, .74, .26) if i % 2 else (.95, .30, .20), (-1.0 + i * .66, -1.16, 1.84 - .05 * (i % 2)), .125, 1.15))
    return hidden(merge(L), .5, .6)
for k in range(5): c.ground(f"snake.{30 + k}", lambda k=k: collapse_(k, k + 1))
def rope2():
    f = lambda u, w: np.stack([np.cos(w * tau) * (.42 + .13 * u + .02 * np.sin(u * 3)), np.sin(w * tau) * (.42 + .13 * u + .02 * np.sin(u * 3)), .43 * u], 1); m = lambda P, N, u, w: mix_(V3(.60, .44, .22), V3(.94, .80, .48), .5 + .5 * np.sign(np.sin(w * tau * 16) * np.sin(u * pi * 7))); q = ((.96, .58, .20), (.60, .74, .28), (.92, .30, .24)); return merge([board_(f, 21, 96, m, STRAW, .5, .03), mesh_grid([torus((0, 0, .43), .555, .034, color2=BAMBOO2, layer_=STRAW, k=.01)], .034, 420), pillar_(.50, .48, .05, (.54, .40, .22), (0, 0, .24), 18), mesh_grid([blob((.40 * cos(i * 2.4) * sqrt_(i / 12), .40 * sin(i * 2.4) * sqrt_(i / 12), .44 - .12 * i / 12 + .04 * (i % 2)), (.125, .125, .115), color2=q[i % 3], shine=.8, layer_=LEAF_, k=.004) for i in range(13)], .036, 900), leaf_blade([(.1, .1, .52), (-.12, .05, .53), (.0, -.15, .52), (.2, -.1, .5)], [(1, .5, .6), (-1, .6, .7), (.2, -1, .6), (1, -.4, .5)], [(0, 0, 1)] * 4, .2, .1, (.24, .46, .16), (.56, .78, .30), .3, None, 3, FLAG_COLORS)])
c.ground("snake.35", rope2); c.ground("snake.36", lambda: material_(c.jolt("snake.36"), ROLES_))
def peak2():
    DT = lambda P, N: mix_(V3(.44, .41, .40), V3(.76, .72, .66), np.clip(fbm(P, .9, 2) * 1.5 - .3 + .2 * N[:, 2], 0, 1)); IVORY2 = lambda P, N: mix_(V3(.72, .54, .38), V3(.97, .84, .64), np.clip(fbm(P, .7, 5) * 1.4 - .15, 0, 1)); L = [vbox((0, 0, .25), (4.6, 3.1, .25), DT, .06, ROCKS, .4), vbox((0, .2, .70), (3.9, 2.55, .22), DT, .05, ROCKS, .4)] + [vbox((0, -2.95 - .32 * i, .36 - .16 * i), (1.3, .22, .10), DT, .03, ROCKS, .4) for i in range(3)]
    L += [vbox((0, 2.2, 2.6), (3.4, .16, 1.75), IVORY2, .04, GROUND_)] + [vbox((s * 3.3, .3, 2.6), (.16, 2.0, 1.75), IVORY2, .04, GROUND_) for s in (1, -1)] + [vbox((0, 2.0, 2.6), (3.0, .05, 1.6), (.30, .13, .11), .01, GO_)]
    for x in (-3.2, -1.25, 1.25, 3.2): L += [pillar_(.20, .185, 3.35, LACQUER2, (x, -1.95, .92), 14, shine=.9), gold_coin([(0, 0), (.32, 0), (.34, .10), (.24, .20), (0, .20)], DT, (x, -1.95, .90), 14, ROCKS, .3), vbox((x, -1.95, 4.05), (.30, .22, .10), (.24, .44, .46), .02, GO_)]
    L += [vbox((0, -1.95, 4.0), (3.4, .13, .17), (.62, .13, .10), .03, GO_), vbox((0, -2.05, 3.66), (1.0, .06, .26), (.12, .16, .34), .02, GO_), vbox((0, -2.12, 3.66), (.80, .02, .14), GOLD2, .01, GOLD, e=(.28, .18, .04)), dual2(tile_roof(8.6, 6.0, 4.15, 1.75, (.46, .16, .11), (.86, .40, .25), .8, row=.30, heat=(.24, .46, .46)), (0, .1, 0)), vbox((0, 1.2, 1.32), (1.3, .5, .42), (.70, .18, .12), .04, GO_, .8), vbox((0, 1.2, 1.78), (1.45, .6, .05), GOLD2, .02, GOLD)]
    L += [lamp((1, .42, .22), (x, -2.5, 3.35), .28, 1.1) for x in (-2.2, 2.2)] + [gold_coin([(0, 0), (.42, 0), (.36, .12), (.52, .42), (.48, .66), (.38, .68), (0, .60)], (.92, .70, .34), (0, -3.9, .02), 18, GOLD, .7, shine=1)] + [mesh_grid([tum((.08 * i, -3.9, .62), (.10 * i, -3.92, 1.15), .02, color2=LACQUER2, k=.004) for i in (-1, 0, 1)], .022, 160)]
    return hidden(merge([merge(L), dual2(banyan(3, (.20, .40, .14), (.62, .80, .30), h=5.6, ledger=1100), (6.0, 1.6, 0), s=1.05)]), 1.2, .6)
c.ground("snake.37", peak2)
def boat():
    g = lambda P, N, *a: mix_(V3(.34, .20, .12), V3(.66, .43, .25), np.clip(.25 + .35 * np.sin(P[:, 2] * 18) + fbm(P * A(1, .3, 2), 1.4) * .7, 0, 1))
    def f(u, w): y = (u - .5) * 9.2; k = 1 - (np.abs(y) / 4.6) ** 2.2; a = (w - .5) * pi; return np.stack([np.sin(a) * 1.55 * np.maximum(.04, k), y, 1.1 + 1.0 * (np.abs(y) / 4.6) ** 3 - 1.4 * np.cos(a) * (.35 + .65 * k)], 1)
    def b(u, w): return np.stack([.05 + .85 * np.sin(pi * w) * (1 - u * .5), -2.4 + 4.6 * w - .7 * u, 1.8 + 6.3 * u - .5 * w * u], 1)
    m = lambda P, N, u, w: mix_(mix_(V3(.86, .42, .22), V3(.99, .68, .38), np.clip(.5 + .5 * np.sin(u * tau * 6 - 1.5), 0, 1)), V3(.46, .20, .12), ss(.05, .03, np.abs((u * 6 + .5) % 1 - .5))); return merge([board_(f, 30, 20, g, GO_, .5, .10), vbox((0, 0, .75), (1.1, 3.2, .05), (.60, .43, .27), .02, GO_, .5), pillar_(.15, .09, 8.2, (.50, .34, .2), (0, .4, .4), 10), board_(b, 36, 24, m, ROLES_, .5, .06, .2, .6), vbox((0, 2.2, 1.25), (.75, .9, .5), (.62, .43, .26), .05, GO_, .5), dual2(thatch_roof(2.1, 2.3, 1.75, .5, s=3), (0, 2.2, 0)), lamp((1, .44, .24), (0, -4.2, 2.4), .24)])
c.ground("snake.38", boat); c.ground("snake.39", lambda: mountain_(62, 13, (.24, .44, .20), (.56, .74, .36), 18, 3, 2, .22, k=240)); c.ground("snake.40", lambda: mountain_(80, 25, (.36, .54, .54), (.58, .74, .74), 12, 4.5, 6, .5, k=240))
# ---- Rắn Tre: paper-covered bamboo dance dragon
V1, V2, CROWD = (.96, .44, .16), (1, .80, .30), (.30, .74, .62)
def bamboo_segment(tintColor):
    a = np.array(tintColor, F)
    def f(u, w): y = -.54 + 1.08 * u; r = .64 - .17 * np.abs(y / .54) ** 3.2 + .010 * np.cos(w * tau * 12); g = w * tau; return np.stack([np.sin(g) * r, y, 1.35 + np.cos(g) * r * .97], 1)
    def m(P, N, u, w):
        g = np.abs(((w * 12 + .5) % 1) - .5) / 12 * tau * .6; q = mix_(a * .86, np.clip(a * 1.08, 0, 1), np.abs(np.cos(w * tau * 6))); q = mix_(q, V3(*CREAM), ss(-.30, -.36, P[:, 2] - 1.35)); d = np.abs(P[:, 0]) + np.abs(P[:, 1]) * .9; q = mix_(q, V3(*LACQUER2), ss(.36, .33, d) * (P[:, 2] > 1.5)); q = mix_(q, V3(*V2), ss(.03, .015, np.abs(d - .27)) * (P[:, 2] > 1.5)); return mix_(q, V3(*BAMBOO), np.maximum(ss(.018, .008, g), ss(.032, .020, np.abs(np.abs(P[:, 1]) - .30))))
    L = [dt(curved_eye(f, 34, 96, m, lambda P, N, u, w: mix_(V3(.05, .02, 0), V3(.10, .05, .01), u * 0), .5, .8), PAPER)] + [mesh_grid([torus((0, y, 1.35), .50, .040, R=(pi / 2, 0, 0), color2=BAMBOO, layer_=GO_, tso=.5, k=.01)], .040, 420) for y in (-.52, .52)]
    def d(u, w): g = w * tau; r = .54 + .06 * u + .035 * np.sin(g * 14) * (.3 + u); return np.stack([np.sin(g) * r, np.cos(g) * r * .82, 1.06 - .38 * u], 1)
    L.append(board_(d, 6, 84, lambda P, N, u, w: mix_(mix_(V3(*V1), V3(*V2), np.floor(w * 28) % 2), V3(*CREAM), ss(.80, .86, u)), ROLES_, .5, .015)); F_ = [((x, y, 1.90), (x * 1.6, y + .10, 2.05), (x * 2.2, y + .28, 2.12)) for y in np.linspace(-.42, .36, 5) for x in (-.05, .05, 0)]; L.append(mesh_grid(pump(F_, .062, (.86, .20, .14), (1, .50, .26), k=.02), .024, 900)); return hidden(merge(L), .4, .5)
c.ground("bambooSnake.0#1040", lambda: bamboo_segment(V1)); c.ground("bambooSnake.1#1040", lambda: bamboo_segment(V2))
def lion_head():
    def m(P, N): x, y, z = P.T; q = mix_(V3(*V1), V3(*LACQUER2), ss(.42, .60, z)); q = mix_(q, V3(*V2), ss(-.40, -.55, y) * ss(.5, .38, z)); q = mix_(q, V3(*CREAM), ss(.0, -.03, z)); g = np.abs(np.sin(np.arctan2(x, y) * 6)); q = mix_(q, V3(*BAMBOO), ss(.10, .04, g) * .6 * (y > -.3)); hv = np.sin(np.abs(x) * 24) * np.cos(z * 20 + y * 10); return mix_(q, V3(*CROWD), ss(.55, .70, hv) * ss(.45, .52, z) * (y > -.45) * .9)
    d = dict(color2=m, shine=.6, outline=.9, layer_=PAPER, glow2=(.05, .025, .005)); L = [blob((0, .05, .25), (.72, .66, .58), k=.03, **d), blob((0, -.55, .16), (.55, .42, .22), k=.14, **d), blob((0, -.92, .19), (.30, .20, .17), k=.08, **d)] + thread2([blob((.40, -.44, .52), (.28, .22, .27), k=.06, **d), blob((.14, -1.05, .27), (.095, .085, .080), k=.05, **d), blob((.15, -1.12, .285), (.042, .04, .035), k=.02, cyl=True), blob((.50, -.68, .14), (.14, .10, .12), k=.05, **d)]); M = [assemble(L, .030, 9000, tumble=2, lmin=.012)]
    for s in (1, -1):
        p = (s * .42, -.585, .535); M += [mat9(p, .205, .225, .13, (.46, .24, .08), 0, rotate_=s * .34, flipOver=1, n=26)]; R = (pi / 2, 0, s * .34); M.append(mesh_grid([torus((s * .415, -.565, .535), .232, .040, R=R, color2=GOLD2, shine=1, layer_=GOLD, k=.01)], .028, 700))
        B = []      # white fur around the eyes
        for i in range(13): a = -.5 + i * (pi + 1.0) / 12; q = A(cos(a) * .27, 0, sin(a) * .27); o = A(s * .42, -.52, .535); e = A(q[0], .10, q[2]); B.append((o + q * .92, o + e * 1.35, o + e * 1.75 + A(0, .06, .04)))
        M.append(mesh_grid(pump(B, .062, (.95, .90, .84), (1, 1, 1), k=.02), .024, 1200)); M.append(mesh_grid([curved_tube([(s * .24, .1, .74), (s * .46, .16, 1.08), (s * .40, .34, 1.40)], [.11, .080, .012], color2=lambda P, N: mix_(V3(*GOLD2), V3(1, .94, .66), np.sin(P[:, 2] * 34) * .5 + .5), shine=1, layer_=GLAZE, k=.02)], .025, 700))
        def vf(u, w, s=s): g = (w - .5) * 1.7 + .30; r = .06 + u * (.56 + .07 * np.cos((w - .5) * tau * 3)); return np.stack([s * (.60 + np.cos(g) * r * .85), .10 + .26 * u + .05 * np.sin(w * tau * 3) * u, .20 + np.sin(g) * r * .8], 1)
        M.append(board_(vf, 10, 40, lambda P, N, u, w: mix_(mix_(V3(.18, .54, .48), V3(*CROWD), np.abs(np.sin(w * pi * 9))), V3(*V2), ss(.86, .90, u)), PAPER, .5, .02))
    q_ = ((1, .80, .30), CROWD, (.95, .28, .22)); M.append(mesh_grid([blob(((i - 3) * .165, -.13 + .012 * (i - 3) ** 2 * 1.2, .90 - .022 * (i - 3) ** 2), (.10, .10, .10), color2=q_[i % 3], layer_=LONG_, shine=.4, k=.006) for i in range(7)], .026, 1500, spikes=lambda P: .010 * (many(P, 30., 2) - .5))); B = []
    for i in range(19): a = (i - 9) / 9 * 1.75; X, Y = sin(a) * .60, -.52 - cos(a) * .50; B.append(((X * .98, Y, .07), (X * 1.10, Y - .05 * cos(a), .03), (X * 1.16, Y - .07 * cos(a), -.10)))
    M.append(mesh_grid(pump(B, .070, (.95, .90, .84), (1, 1, 1), k=.022), .025, 1800)); return hidden(merge(M), .5, .5)
c.ground("bambooSnake.3#3481", lion_head)
def lion_jaw():
    d = dict(color2=lambda P, N: mix_(mix_(V3(*V2), V3(.84, .20, .20), ss(.3, .7, N[:, 2])), V3(*LACQUER2), ss(.03, .015, np.abs(P[:, 2] + .10)) * (N[:, 2] < .4)), shine=.5, layer_=PAPER); L = [pipe([(0, .02, -.06), (0, -.44, -.06), (0, -.62, -.04)], [.50, .46, .32], flatten=((0, 0, 1), 3.6), k=.05, **d)]; T = [blob((x, -.86 + 1.1 * x * x, .02), (.055, .035, .055), color2=(1, .98, .92), shine=1, layer_=GLAZE, k=.004) for x in (-.33, -.22, -.11, 0, .11, .22, .33)]; B = [((x, -.74 + .8 * x * x, -.12), (x * 1.1, -.90 + .8 * x * x, -.26), (x * .8, -.86 + .6 * x * x, -.46 + abs(x) * .4)) for x in np.linspace(-.32, .32, 9)]; return merge([assemble(L, .028, 1900, tumble=1, lmin=.012), mesh_grid(T, .022, 320), mesh_grid([curved_tube([(0, -.2, .05), (0, -.66, .10), (0, -.98, .0), (0, -1.05, -.12)], [.12, .12, .10, .05], flatten=None, color2=(.97, .36, .46), shine=.8, layer_=FLESH, k=.02) if False else pipe([(0, -.2, .05), (0, -.66, .10), (0, -.98, .0), (0, -1.05, -.12)], [.12, .12, .10, .05], flatten=((0, 0, 1), 1.9), color2=(.97, .36, .46), shine=.8, layer_=FLESH, k=.02)], .025, 420), mesh_grid(pump(B, .058, (.95, .90, .84), (1, 1, 1), k=.02), .024, 900)])
c.ground("bambooSnake.4#303", lion_jaw)
# ---- Chằn Tinh
C1, C2, C3, CB = (.62, .60, .27), (.20, .21, .10), (.88, .80, .44), (.97, .90, .66)
def ceiling_(a, s, P, N):
    """a: angle around the body (0 is the back), s: along the body; saddle patches with a bright border"""
    j = many(np.stack([s * 2.2, a * 1.3, s * 0], 1), 1., 5) - .5; t = (s + 40) % 1 - .5; d = np.hypot(t * 1.10, a * .30) + j * .10; t2 = (s + 40.5) % 1 - .5; d2 = np.hypot(t2 * 1.15, (np.abs(a) - 1.55) * .42) + j * .08; q = mix_(V3(*C1), V3(.62, .54, .22), np.clip(fbm(P, 3., 2) * 1.5 - .3, 0, 1))
    for e, r in ((d, .33), (d2, .20)): q = mix_(q, V3(*C3), ss(.045, .025, np.abs(e - r - .030))); q = mix_(q, V3(*C2), ss(.018, -.018, e - r)); q = mix_(q, V3(.40, .36, .16), ss(.02, -.03, e - r * .50) * .7)
    return q
def coil(k):
    R0, r = 1.42 - .30 * k, .46 - .05 * k; n = [9, 7, 5][k]
    def f(u, w): a = w * tau; g = u * tau; h = r * (1 + .012 * np.cos(a * 60)); return np.stack([np.sin(a) * (R0 + np.cos(g) * h), -np.cos(a) * (R0 + np.cos(g) * h), np.sin(g) * h * .92], 1)
    def m(P, N, u, w): a = np.arctan2(np.cos(u * tau) , np.sin(u * tau)); q = ceiling_(a - .35, w * n + k * .4, P, N); b = ss(-.42, -.52, np.sin(u * tau)); return mix_(q, mix_(V3(*CB), V3(.74, .62, .36), ss(.85, .97, np.cos(w * tau * n * 6) * .5 + .5)), b)
    return dt(curved_eye(f, 44, 40 * n // 2 + 60, m, (0, 0, 0), .85, 1), SCALES, .55)
for k in range(3): c.ground(f"ogreSnake.{k}", lambda k=k: coil(k))
def ceiling_grass(i):
    LC, r, r1 = .44, .50 - .022 * i, .50 - .022 * (i + 1)
    def f(u, w): z = -.13 + (LC + .24) * u; a = w * tau; q = (r + (r1 - r) * np.clip(z / LC, 0, 1)) * np.where((u < .05) | (u > .95), .94, 1); return np.stack([np.sin(a) * q, -np.cos(a) * q, z], 1)
    def m(P, N, u, w): a = np.arctan2(N[:, 0], N[:, 1]); b = ss(-.44, -.52, N[:, 1]); return mix_(ceiling_(a, (P[:, 2] + i * LC) * 1.15, P + A(0, 0, i * LC), N), mix_(V3(*CB), V3(.74, .62, .36), ss(.85, .97, np.cos(P[:, 2] / LC * tau * 3) * .5 + .5)), b)
    return dt(curved_eye(f, 26, 80, m, (0, 0, 0), .85, 1), SCALES, .55)
for i in range(6): c.ground(f"ogreSnake.{3 + i}", lambda i=i: ceiling_grass(i))
def snake_head():
    def m(P, N): x, y, z = P.T; ax = np.abs(x); q = mix_(V3(*C1), V3(.62, .54, .22), np.clip(fbm(P, 3., 2) * 1.5 - .3, 0, 1)); w = .10 + .22 * ss(-.75, .30, y); e = ax - w; q = mix_(q, V3(*C2), ss(.02, -.02, e) * ss(.22, .28, z) * ss(-.88, -.80, y)); q = mix_(q, V3(*C3), ss(.04, .02, np.abs(e - .035)) * ss(.22, .28, z) * ss(-.90, -.82, y)); q = mix_(q, V3(*C2), ss(.055, .035, np.abs(z - .22 - .12 * (y + .3))) * ss(.36, .42, ax)); return mix_(q, V3(*CB), ss(.045, .015, z - .02 * np.cos(x * 6)))
    d = dict(color2=m, shine=.85, outline=1, layer_=SCALES, tso=.45); L = [blob((0, .02, .20), (.66, .54, .36), k=.05, **d), blob((0, -.40, .13), (.58, .40, .20), k=.14, **d), blob((0, -.78, .105), (.40, .24, .155), k=.10, **d)] + thread2([blob((.38, -.26, .42), (.20, .20, .17), k=.08, **d), blob((.15, -.99, .165), (.038, .036, .028), k=.02, cyl=True), curved_tube([(.12, -.52, .50), (.36, -.52, .575), (.62, -.32, .50)], [.05, .075, .035], k=.05, **d), blob((.42, .06, .08), (.24, .28, .17), k=.08, **d)] + [blob((.30 + .06 * i, -.80 + .13 * i, .115), (.020, .028, .020), k=.015, cyl=True) for i in range(3)]); M = [assemble(L, .025, 9500, tumble=3, lmin=.008)]
    for s in (1, -1): p = (s * .405, -.400, .405); M += [mat9(p, .150, .150, .085, (1, .70, .12), 1, rotate_=s * .55, flipOver=1), mesh_grid([eyelid_(p, .158, .152, s * .55, R=.030, a0=.0, a1=2.9, thread=.10, s=s, color2=(.12, .11, .06), tail2=.5)], .014, 420), mesh_grid([curved_tube([(s * .28, -.80, .04), (s * .285, -.85, -.10), (s * .27, -.82, -.23)], [.052, .038, .004], color2=(1, .98, .90), shine=1, layer_=GLAZE, k=.004)], .013, 420)]
    return hidden(merge(M), .5, .55)
c.ground("ogreSnake.9", snake_head)
def snake_jaw():
    d = dict(color2=lambda P, N: mix_(V3(*CB), V3(.80, .28, .34), ss(.3, .7, N[:, 2])), shine=.8, layer_=SCALES, tso=.45); L = [pipe([(0, .02, -.06), (0, -.38, -.065), (0, -.60, -.05)], [.52, .46, .27], flatten=((0, 0, 1), 3.8), k=.05, **d)]; d2 = dict(color2=(.26, .12, .22), shine=.9, layer_=FLESH, k=.008); return merge([assemble(L, .025, 2000, tumble=1, lmin=.012), mesh_grid([curved_tube([(0, -.3, .02), (0, -.85, .05), (0, -1.15, -.02)], [.045, .038, .030], **d2)] + thread2([curved_tube([(0, -1.12, -.02), (.07, -1.26, .0), (.13, -1.36, .06)], [.026, .020, .004], **d2)]), .013, 700)])
c.ground("ogreSnake.10", snake_jaw)
def snake_tail():
    D = bend2([(0, 0, 0), (.7, .25, .05), (1.5, .1, .10), (2.3, -.35, .32), (2.9, -.60, .75)], 8); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))]); R = [.43 * (1 - x / l[-1]) ** .8 + .03 for x in l]
    def m(P, N): j = np.argmin(((P[:, None] - D[None]) ** 2).sum(2), 1); return mix_(ceiling_(np.arctan2(np.hypot(N[:, 0], N[:, 1]) * np.sign(N[:, 1]), N[:, 2]), (P[:, 0] - P[:, 1] * .3) * 1.35, P, N), V3(*CB), ss(-.45, -.58, N[:, 2]))
    return assemble([pipe(D, R, color2=m, shine=.85, outline=1, layer_=SCALES, tso=.55, k=.01)], .038, 3200, tumble=2, lmin=.012)
c.ground("ogreSnake.12", snake_tail)
# ---- Lady of Skins
P6 = [np.array(x, F) for x in ((.86, .22, .16), (.98, .74, .28), (.60, .30, .70), (.24, .62, .62), (.96, .92, .84), (.95, .50, .26))]
def patch_cloth(P, N=None, s=0):
    """patchwork cloth, cream stitching"""
    a = (np.arctan2(P[:, 0], P[:, 1]) / tau + .5) * 9; z = P[:, 2] * 4.2 + 40; h = np.floor(z); a = a + .5 * (h % 2) + .3 * cling(np.stack([h, h, h], 1), 3); i = np.floor(a); k = (cling(np.stack([i % 9, h, h * 0 + s], 1), 5) * 5.99).astype(int); q = np.array(P6)[k]; e = np.minimum(np.minimum(a % 1, 1 - a % 1) * .24, np.minimum(z % 1, 1 - z % 1) * .24); f = a % 1 - .5; g = z % 1 - .5; contact = ss(.16, .12, np.hypot(((f * 3 + .5) % 1 - .5), ((g * 3 + .5) % 1 - .5))) * (k % 3 == 0); stripe = (np.sin(g * 40) > .2) * (k % 3 == 1); q = mix_(q, V3(*CREAM), contact * .8); q = mix_(q, np.clip(q * .72, 0, 1), stripe * .7); return mix_(q, V3(.98, .92, .82), ss(.018, .008, e))
def patch_robe(k):
    q = c.jolt(k); M = splitGeo(q); d = dict(color2=patch_cloth, shine=.3, outline=.9, layer_=ROLES_); L = [pipe([(0, 0, -.76), (0, 0, -.30), (0, 0, .15), (0, 0, .58), (0, 0, .80)], [.80, .56, .36, .345, .20], k=.05, **d), panelBox((0, 0, -1.10), (1.5, 1.5, .34), .01, cyl=True, k=.02)]; n = lambda P: .028 * np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 12 + 2 * many(P, 2.)) * ss(.2, -.7, P[:, 2]); X = [assemble(L, .038, 4200, n, 3, .010, .10, 15000)]
    d2 = dict(color2=face_cloth, shine=.2, outline=.7, layer_=ROLES_); X.append(assemble([torus((0, 0, .80), .30, .10, k=.02, **d2)], .020, 2600, lambda P: .010 * np.sin(np.arctan2(P[:, 0], P[:, 1]) * 9 + P[:, 2] * 40), 2, .008))
    for i in range(14):
        a = i * tau / 14; tintColor = P6[i % 6]; X.append(board_(lambda u, w, a=a, i=i: np.stack([np.sin(a + (w - .5) * .34) * (.75 + .10 * u), -np.cos(a + (w - .5) * .34) * (.75 + .10 * u), -.72 - (.22 + .12 * ((i * 5) % 4) / 4) * u * (1 - .35 * np.abs(w - .5) * 2)], 1), 5, 6, lambda P, N, u, w, tintColor=tintColor: mix_(tintColor * .85, tintColor, u), ROLES_, .5, .018))
    return hidden(merge(X), .5, .55)
c.ground("skinLayer.0", lambda: patch_robe("skinLayer.0"))
c.person("skinLayer", stone2=(.93, .88, .70), head2=None, leg=("second", PURPLE_C2), lightLamps=.5, b=(2, 6), body2=False)
c.ground("skinLayer.11", lambda: kitten(True))
def shape_ld(k):
    q = c.jolt(k); m = splitGeo(q)[0]["c"]; a = np.median(m, 0); return merge([robe_(tuple(a), CREAM, stone2=GHOSTS, flower=(1, .90, .70), light2=True), husk_eye()])
for k in ("skinLayer.13#1328", "skinLayer.15#1328", "skinLayer.16#1328", "skinLayer.18#1328", "skinLayer.19#1328", "skinLayer.20#1328"):
    if k in [q["kk"] for q in c.o]: c.ground(k, lambda k=k: shape_ld(k))
c.ground("skinLayer.14", bossFight); c.ground("skinLayer.17", conical_hat)
glow_ = lambda tintColor, g, i, m: (FLESH, .5) if (abs(tintColor[0] - .9) < .04 and abs(tintColor[1] - .66) < .05) else (GO_, .5) if tintColor[2] < .55 * tintColor[0] and tintColor[0] < .92 and tintColor[1] > .42 and tintColor[0] - tintColor[1] < .24 else None
c.automatic("bambooSnake", color_layer((ROLES_, .5), addFoe=glow_), faces_=2600, mn=72); c.automatic("skinLayer", color_layer((ROLES_, .5), addFoe=glow_), faces_=2400, mn=74); c.automatic("snake", color_layer((ROLES_, .5), addFoe=glow_), faces_=2200, mn=74)
c.rush()
