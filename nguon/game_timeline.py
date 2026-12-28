"""Dong thoi gian ban phong cach game: quay cham, khung dung khi trung don, su kien nut bam.
Thoi gian canh (frame trong tran_chien.blend) -> frame xuat. Dung chung cho may quay, giao dien, am thanh."""
FPS, XF, INTRO = 24, 10, 240
SPEED = [(1, 1), (85, .7), (90, .16), (94, 1), (122, .22), (125.4, 1), (131, .8), (132, .20), (134.4, 1), (140, .8), (141, .20), (143.5, 1),
         (150.5, .20), (153.4, 1), (173, .7), (193, .42), (221, .52), (239, .20), (242.6, .85), (264, 1)]
HOLD = {100: 3, 126: 3, 135: 3, 144: 3, 154: 4, 243: 4}
def build():
    T, t = [], 1.0
    while t <= 336:
        T.append(t)
        sp = [v for f, v in SPEED if f <= t + 1e-6][-1]
        n = t + sp
        for h, k in HOLD.items():
            if t < h <= n:
                T += [float(h)] * k
                n = h + sp
        t = round(n, 4)
    return T
T = build()
OUTN = len(T)
TOTAL = INTRO - XF + OUTN
def speed_at(t): return [v for f, v in SPEED if f <= t + 1e-6][-1]
def out(f):
    """frame canh -> chi so frame xuat cua tran chien (so thuc, tinh tu 0)"""
    for i, t in enumerate(T):
        if t >= f - 1e-6:
            return float(i) if i == 0 or t == f else i - (t - f) / max(1e-6, t - T[i - 1])
    return float(OUTN)
def gl(f): return INTRO - XF + out(f)          # chi so frame trong phim day du
# QTE: (loai, phim, nhan, bat dau, luc bam) tinh theo frame phim day du
QTE = [("bam", "J", "ĐÁNH THỨC", 60, 75), ("bam", "K", "NỞ SEN", 90, 105), ("bam", "L", "GIẢI PHONG", 120, 137),
       ("bam", "L", "NÉ!", gl(90), gl(94)), ("bam", "J", "CÀO", gl(122), gl(125.3)), ("bam", "K", "SONG TRẢO", gl(132), gl(134.3)),
       ("bam", "J", "LĂN XOÁY", gl(141), gl(143.4)), ("bam", "L", "BỔ NHÀO", gl(150.6), gl(153.3)),
       ("giu", "K", "GIỮ: TỤ SEN LỰC", gl(174), gl(191.5)), ("lientuc", "J", "NHẤN LIÊN TỤC!", gl(193.6), gl(238)), ("bam", "L", "KẾT LIỄU", gl(239.1), gl(242.4))]
def mash_times():
    a, b = QTE[9][3], QTE[9][4]
    r, t = [], a + 4
    while t < b:
        r.append(t)
        u = (t - a) / (b - a)
        t += 5.0 - 2.4 * u
    return r
MASH = mash_times()
CLASH = [(193, .50), (199, .46), (211, .17), (221, .20), (229, .52), (238, .98)]
if __name__ == "__main__":
    print("OUTN", OUTN, "TOTAL", TOTAL, "giay", round(TOTAL / FPS, 1), "so lan nhan", len(MASH))
