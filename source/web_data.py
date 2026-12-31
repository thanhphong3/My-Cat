"""Export timeline data for the web version: python web_data.py OUT.json"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "game_timeline.py"), encoding="utf-8").read().split("if __name__")[0])
C = json.load(open(os.path.join(HERE, "game_cam.json")))
q = lambda rat3, k, lb, a, p, rate, x, y, **e: dict(type=rat3, key=k, label=lb, a=round(a, 2), p=round(p, 2), rate=rate, x=x, y=y, **e)
Q = [q("tap", "J", "ĐÁNH THỨC", 56, 75, .7, 0, -192, free=1), q("tap", "K", "NỞ SEN", 87, 105, .7, 0, -192, free=1), q("tap", "L", "GIẢI PHONG", 118, 137, .7, 0, -192, free=1),
     q("tap", "K", "NHỊP 1", gl(61), gl(66), .34, -190, -150), q("tap", "K", "NHỊP 2", gl(66.4), gl(72), .34, 0, -190), q("tap", "L", "NHỊP 3", gl(72.4), gl(78), .34, 190, -150),
     q("tap", "L", "NÉ!", gl(90), gl(94), .9, 0, -192), q("tap", "J", "CÀO", gl(122), gl(125.3), .58, -330, -170, hit=126), q("tap", "K", "SONG TRẢO", gl(132), gl(134.3), .44, 300, -190, hit=135),
     q("tap", "J", "LĂN XOÁY", gl(141), gl(143.4), .46, -320, -150, hit=144), q("tap", "L", "BỔ NHÀO", gl(150.6), gl(153.3), .52, 310, -165, hit=154), q("tap", "K", "ĐÁP SEN", gl(161), gl(168.6), .36, 0, -192),
     q("hold", "K", "GIỮ: TỤ SEN LỰC", gl(174), gl(191.5), 1, 0, -200), q("mash", "J", "NHẤN LIÊN TỤC!", gl(193.6), gl(238), 1, 0, -178, low=round(gl(211), 2)),
     q("tap", "L", "KẾT LIỄU", gl(239.1), gl(242.4), .62, 0, -192, hit=243)]
def main():
    clash = [[round(gl(f), 2), p] for f, p in CLASH]
    cuts = [c + INTRO - XF for c in C["cuts"][:-1]]
    D = dict(total=TOTAL, fps=FPS, qte=Q, clash=clash, cuts=cuts, hits={f: dict(g=round(gl(int(f)), 2), pts=[[round(x), round(y)] for x, y in v]) for f, v in C["hits"].items()},
             mark={k: round(gl(f), 2) for k, f in dict(hud=5, boss=44, name0=38, name1=54.9, claw=100, danger=209, boom=243, end=258, win=284).items()},
             combo=[[round(gl(f), 2), n] for f, n in ((125.3, 3), (135, 5), (137, 6), (143.4, 9), (144, 12), (154, 18))],
             bhp=[[round(gl(f) + d, 2), v] for f, d, v in ((126, 0, 1), (126, 3, .93), (135, 0, .93), (135, 3, .85), (144, 0, .85), (144, 3, .74), (154, 0, .74), (154, 4, .56), (222, 0, .56), (238, 0, .17), (243, 0, .17), (243, 5, 0))])
    json.dump(D, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False)
    print("DATA", TOTAL, "qte", len(Q)); [print("  ", x["type"], x["key"], x["label"].encode("ascii", "replace").decode(), x["a"], x["p"], "seconds", round((x["p"] - x["a"]) / 24 / x["rate"], 2)) for x in Q]
if __name__ == "__main__": main()
