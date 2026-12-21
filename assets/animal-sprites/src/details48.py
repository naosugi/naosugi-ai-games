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

@det('trilobite')
def _(c):
    # 体の 節と、左右の すじ(三葉の 名前の もと)
    for x in range(8, 36):
        for yy in (21, 29):
            if _on(c, x, yy): c.P(x, yy, tone(c.at(x, yy), .10))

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
