# 48x48 の 手直し(人気の生き物の 模様や 細部)。base を描いたあと、影と輪郭の前に描く
# 座標は 48。c.at(x, y) で いまの色を 見られる
import math
from raster48 import tone
DET = {}
def det(id_):
    def deco(f): DET[id_] = f; return f
    return deco

def _on(c, x, y): return c.at(x, y) is not None

@det('ammonite')
def _(c):
    # 殻の 肋(ろく)を 細かく、ぬい目の ような 線(縫合線)を 足す
    D = '#7A5228'; L = '#F4DCA8'
    for i in range(22):
        a = i * math.pi / 11
        for r in (11, 12.5, 14):
            x, y = int(20 + math.cos(a) * r), int(26 + math.sin(a) * r)
            if _on(c, x, y): c.P(x, y, D if i % 2 else tone(c.at(x, y), -.08))
    for i in range(40):
        a = i * math.pi / 20; x, y = int(20 + math.cos(a) * 8.5), int(26 + math.sin(a) * 8.5)
        if _on(c, x, y) and i % 3: c.P(x, y, L)
    c.E(20, 26, 2.2, 2.2, '#5A3A1A')

@det('trex')
def _(c):
    # 歯と、目の上の でっぱり、うろこの 点
    for x in range(36, 46, 2):
        for y in range(12, 22):
            if c.at(x, y) == '#FFFFFF' or (c.at(x, y) and c.at(x, y + 1) is None and y > 14):
                c.P(x, y + 1, '#FFFFFF'); break
    for y in range(14, 36, 3):
        for x in range(10, 34, 4):
            if _on(c, x, y) and _on(c, x, y - 2): c.P(x + (y // 3) % 2, y, tone(c.at(x, y), -.1))

@det('triceratops')
def _(c):
    # えりかざりの ふちの とげ もよう
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 9
        x, y = int(32 + math.cos(a) * 8), int(18 + math.sin(a) * 8)
        if _on(c, x, y): c.P(x, y, '#F2E6C0')

@det('anomalocaris')
def _(c):
    # ひれの 節
    for x in range(4, 44, 3):
        for y in range(10, 40):
            col = c.at(x, y)
            if col and not _on(c, x, y - 1): c.P(x, y + 1, tone(col, -.15)); break

@det('meganeura')
def _(c):
    # はねの すじ(翅脈)
    for y in range(0, 48):
        for x in range(0, 48):
            col = c.at(x, y)
            if col and col.startswith('#C') and (x + y) % 5 == 0: c.P(x, y, tone(col, -.15))

@det('nautilus')
def _(c):
    for i in range(16):
        a = i * math.pi / 8; x, y = int(20 + math.cos(a) * 12), int(26 + math.sin(a) * 12)
        if _on(c, x, y): c.P(x, y, tone(c.at(x, y), -.1))


@det('eurypterid')
def _(c):
    for y in range(12, 40, 3):
        for x in range(2, 46):
            col = c.at(x, y)
            if col and _on(c, x, y - 1) and _on(c, x, y + 1) and x % 2 == 0: c.P(x, y, tone(col, -.1))


# ---------- 48 で 一から 描きなおすもの(24 の 形では 特徴が 出ないもの) ----------
def _clear(c): c.p = [[None]*48 for _ in range(48)]; c.eyes = []

@det('trilobite')
def _(c):
    # 上から 見た 三葉虫(右が 頭)。頭の 盾と 両はしの とげ、まんなかの もりあがり(軸)と 左右(肋)の 三つに 分かれた 体、しっぽの 盾
    _clear(c)
    from raster import Cv
    A='#8C7B68'; L='#B9A88E'; D='#5C4F42'; H='#D2C2A6'
    def on(x, y, col):                      # 体の 上にだけ 描く
        if c.at(x, y): c.P(x, y, col)
    Cv.poly(c, [(33,13),(17,9),(20,12),(31,19)], A); Cv.poly(c, [(33,35),(17,39),(20,36),(31,29)], A)   # 頭の とげ
    c.E(21,24,13,10,A)                      # 胸(節の ある ところ)
    c.E(8.5,24,5,6.5,A)                     # しっぽの 盾
    Cv.poly(c, [(30,13),(36,11.5),(42,14),(45,20),(45.5,24),(45,28),(42,34),(36,36.5),(30,35)], A)   # 頭の 盾(半月)
    # 節の みぞ(はしは 少し 後ろへ そる)
    for x in range(11, 32, 3):
        for y in range(14, 35):
            dx = round(abs(y - 24) * .18); on(x - dx, y, D)
    for x in (6, 9):
        for y in range(18, 31): on(x, y, D)
    # まんなかの 軸(もりあがり)と、その 両がわの みぞ
    for x in range(5, 46):
        for y in range(19, 30):
            if not c.at(x, y): continue
            if y in (20, 28) and x < 33: c.P(x, y, D)
            elif 20 < y < 28 and x < 33: c.P(x, y, L if (x % 3) else A)
    c.E(39,24,5,4.5,L); c.E(40,22.6,2.6,1.5,H); c.L(33,24,34,24,D)   # 頭の まんなか(眉間)
    c.L(31,13.5,31,34.5,D)                  # 頭と 胸の さかい
    for y0 in (16, 32):                     # 目(三日月がたの 複眼)
        c.E(36.5,y0,2.6,1.8,'#2E2620'); c.P(37,y0-1 if y0 < 24 else y0,'#E8DCC4')

@det('koala')
def _(c):
    # 正面 むきに すわって ユーカリの 枝を もつ。大きな 黒い 鼻と、ふさふさの 白い 毛の 耳
    _clear(c)
    A='#9AA0A6'; L='#D8DCE0'; W='#F2F4F6'; N='#2A2A2E'; Br='#7A5A3A'; G='#5E9E52'; G2='#7CBE6A'
    c.L(28,36,47,42,Br,2)                   # 枝
    c.E(42,37,4,2,G); c.E(37,42.5,3.6,1.8,G2); c.E(46,43,2.4,1.6,G)
    c.E(22,34,11,10,A); c.E(22,36,7,6.5,L)  # 体と おなか
    c.E(16,43,4.5,2.4,A); c.E(27,43.5,4.5,2.4,A)   # 足
    for cx in (15,38):                      # 耳: 外がわに 白い 毛
        c.E(cx,12,7,6.5,A); c.E(cx,12.5,4.6,4.2,W); c.E(cx+(1 if cx<20 else -1),13,2.6,2.4,L)
    c.E(27,21,11,10,A)                      # 頭
    c.E(27,25,7,4,'#A8AEB4')                # ほお
    c.E(27.5,23.5,3.4,4.6,N); c.P(26,21,'#55555C'); c.P(26,22,'#55555C')   # 大きな 鼻
    for ex in (20,33): c.R(ex,18,ex+1,19,'#151515'); c.P(ex+1,18,'#FFFFFF'); c.eyes.append([ex,18])
    c.E(31,34,3.6,3,A); c.E(33,35,2,1.6,'#8A9096')   # 枝を もつ 手
