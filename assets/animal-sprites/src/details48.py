# 48x48 の 手直し(人気の生き物の 模様や 細部)。base を描いたあと、影と輪郭の前に描く
# _clear で はじめる ものは、24 の 形を つかわず 48 で 一から 描きなおしたもの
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

def _poly(c, pts, col):
    from raster import Cv
    Cv.poly(c, pts, col)
def _eye(c, x, y, blink=True):
    c.R(x, y, x+1, y+1, '#151515'); c.P(x+1, y, '#FFFFFF')
    if blink: c.eyes.append([x, y])
def _clip(c, x, y, col):
    if c.at(x, y): c.P(x, y, col)
def _worm(c, pts, r0, r1, col):
    """点列に そって 太さを かえながら 体を 描く(r0 → r1)"""
    n = len(pts) - 1
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[i+1]
        for k in range(9):
            t = k / 8; u = (i + t) / n; r = r0 + (r1 - r0) * u
            c.E(ax + (bx-ax)*t, ay + (by-ay)*t, r, r, col)

@det('koala')
def _(c):
    # 枝に すわって ユーカリを もつ。白いのは あご・むね・耳の 毛。しっぽは 外から 見えない
    _clear(c)
    A='#9AA0A6'; D='#7E848A'; W='#EEF0F2'; N='#26262A'; Br='#7A5A3A'; Bd='#5A3E26'; G='#7FA88A'; G2='#A2C4A8'
    c.R(0,41,47,43,Br); c.R(0,44,47,45,Bd)                 # 枝
    c.E(24,32,11,10.5,A)                                   # 体
    c.E(15,40,5,3.2,A); c.E(33,40,5,3.2,A)                 # 足(枝に のせる)
    for x in (12,14,16,30,32,34): c.P(x,43,'#3A3A3E')     # つめ
    c.E(24,28,6,5.5,W)                                     # むねの 白
    c.L(28,37,41,23,Br,1.6)                                # もっている ユーカリの 小枝
    c.E(41,21,1.6,3.2,G); c.E(37,26,3.2,1.5,G2); c.E(44,25,1.5,3,G); c.E(34,30,1.5,2.6,G)
    c.L(15,26,19,35,A,5.5); c.L(33,26,29,35,A,5.5)         # うで
    c.L(16,28,19,34,'#B4BAC0',1.2); c.L(32,28,29,34,'#B4BAC0',1.2)   # うでの 内がわ
    c.E(20,36,3,2.4,D); c.E(28,36,3,2.4,D)                 # 手
    for x in (18,20,22,26,28,30): c.P(x,38,'#3A3A3E')
    for cx in (11,37):                                     # 耳(ふちに 長い 白い 毛)
        c.E(cx,9,7.5,7,A); c.E(cx,10,4.8,4.6,W)
    for (x,y) in ((3,7),(4,13),(6,3),(45,7),(44,13),(42,3)): c.P(x,y,W)
    c.E(24,16,11.5,10,A)                                   # 頭
    c.E(24,24.5,4.5,2,W)                                   # あごの 白
    c.E(24,18,3.6,5,N); c.P(23,15,'#5A5A62'); c.P(23,16,'#5A5A62')   # 大きな 鼻
    _eye(c,16,14); _eye(c,31,14)

@det('ammonite')
def _(c):
    # 横から 見た 殻(うずまきが 内へ 3回)。外がわの 巻きほど 太い。殻の すじ(肋)と、巻きの さかいの みぞ。口から 頭と うで
    _clear(c)
    import math
    cx, cy, R = 20.5, 23.5, 19.5; b = math.log(1 / .66) / (2 * math.pi)   # 1巻きで 0.66倍(内側の 巻きも よく 見える)
    B='#D9B57C'; L='#ECD3A0'; Rb='#B08850'; Gr='#6E4E2A'; Sh='#C49E66'
    for y in range(48):
        for x in range(48):
            dx, dy = x + .5 - cx, y + .5 - cy; r = math.hypot(dx, dy)
            if r < 2.6: c.P(x, y, Gr if r < 1.6 else Sh); continue
            th = math.atan2(dy, dx) % (2 * math.pi)
            if r > R * math.exp(-b * th): continue       # 殻の 外
            phi = math.log(R / r) / b
            frac = ((phi - th) / (2 * math.pi)) % 1           # 巻きの 中の 位置(0=外がわの みぞ)
            out_d = r * (math.exp(2 * math.pi * b * frac) - 1); in_d = r - r * math.exp(-2 * math.pi * b * (1 - frac))
            if out_d < 1.0: col = Gr
            elif in_d < 1.3: col = Sh
            else:
                rib = ((th / (2 * math.pi)) * (30 if r > 9 else 18) + frac * 1.6) % 1
                col = Rb if rib < .28 else (L if rib < .55 and out_d < 3 else B)
            c.P(x, y, col)
    # 口から 出た 頭と うで(やわらかい 体は 化石に 残りにくく、形は 想像)
    P='#D08A78'; Pd='#A8645A'
    for k, (ex, ey) in enumerate(((47,20),(47,23),(47,26),(46,29))):
        c.L(41, 23 + k * 1.2, ex, ey, P if k % 2 else Pd, 1.6)
    c.E(41,24,3,4,P); c.E(40.5,21.5,2.8,1.6,Pd)
    _eye(c,41,22)

@det('anomalocaris')
def _(c):
    # 上から 見た アノマロカリス(右が 頭)。左右に ならぶ ひれ、しっぽの 扇、柄の 先の 大きな 目、まえの 2本の 腕
    _clear(c)
    A='#C8643C'; F='#E28C5C'; D='#8A3A20'; K2='#1E1E1E'
    _poly(c, [(10,24),(1,16),(4,22)], F); _poly(c, [(10,24),(1,32),(4,26)], F); _poly(c, [(10,23),(3,20),(3,28),(10,25)], A)   # しっぽ
    for i in range(10):                                    # ひれ(まんなかが 大きい)
        x = 11 + i * 2.8; ry = 3 + 2.2 * math.sin(math.pi * (i + .5) / 10)
        c.E(x, 24 - 5 - ry * .6, 2.4, ry, F if i % 2 else A); c.E(x, 24 + 5 + ry * .6, 2.4, ry, F if i % 2 else A)
    c.E(24,24,15,5.5,A)                                    # 体
    for x in range(12, 37, 3):
        for y in range(16, 33): _clip(c, x, y, D) if abs(y - 24) > 1 or x % 2 else None
    c.E(24,24,13,1.6,F)                                    # 背の すじ
    c.E(39,24,5.5,5,A)                                     # 頭
    c.L(39,20,42,14,D,1.6); c.L(39,28,42,34,D,1.6)         # 目の 柄
    c.E(43,13,2.6,2.4,K2); c.E(43,35,2.6,2.4,K2); c.P(44,12,'#FFFFFF'); c.P(44,34,'#FFFFFF')
    for pts in (((42,21),(45,18),(47,20),(46,23)), ((42,27),(45,30),(47,28),(46,25))):   # まえの 腕(とげつき)
        for p, q in zip(pts, pts[1:]): c.L(p[0], p[1], q[0], q[1], '#D07848', 2.4)
    for (x,y) in ((44,20),(46,21),(44,28),(46,27)): c.P(x,y,'#F0C090')

@det('eurypterid')
def _(c):
    # 上から 見た ウミサソリ(右が 頭)。頭の 盾と 目、後ろの 大きな 泳ぐ あし(オール)、節の ある 胴、しっぽの とげ
    _clear(c)
    A='#7C8A4E'; L='#A4B070'; D='#4E5A30'
    _poly(c, [(1,24),(11,22.3),(11,25.7)], D)              # しっぽの とげ
    for i, x in enumerate(range(31, 10, -2)):              # 胴の 節(頭の 近くが 太い)
        ry = 7 - max(0, i - 2) * .62
        c.E(x, 24, 1.8, ry, L if i % 2 else A)
        for y in range(48): _clip(c, x + 1, y, D) if abs(y - 24) <= ry - 1 and i % 2 == 0 else None
    c.L(36,19,44,13,D,1); c.L(35,19,40,12,D,1); c.L(36,29,44,35,D,1); c.L(35,29,40,36,D,1)   # 歩く あし
    c.L(33,18,27,10,D,2); c.L(33,30,27,38,D,2)             # 泳ぐ あし
    c.E(25,8.5,4.5,2.6,A); c.E(25,39.5,4.5,2.6,A)          # オールの 先
    _poly(c, [(32,17),(40,16),(45,20),(45.5,24),(45,28),(40,32),(32,31)], A)   # 頭の 盾
    c.E(39,24,3.5,4.5,L)
    c.E(40,19.5,1.8,1.3,'#1E1E1E'); c.E(40,28.5,1.8,1.3,'#1E1E1E'); c.P(40,19,'#FFFFFF'); c.P(40,28,'#FFFFFF')
    c.P(46,23,D); c.P(46,25,D)

@det('moray')
def _(c):
    # 岩の すきまから 体を 出す ウツボ。口を 少し あけ、体に まだら もよう
    _clear(c)
    A='#B89A3A'; S='#6A5A20'; Lb='#D8C070'; Rk='#6E6A66'; Rd='#4E4A46'
    pts = [(9,40),(12,31),(18,24),(26,20),(34,19),(40,20)]
    _worm(c, pts, 4.6, 4.2, A)
    for (x,y) in ((12,34),(14,29),(17,26),(21,23),(25,21),(29,22),(31,19),(35,21),(19,21),(23,25),(27,18),(15,32)):
        c.E(x, y, 1.2, 1.0, S)
    c.L(11,34,30,23,Lb,1)                                  # おなか がわの 明るい すじ
    c.E(41,20.5,5.5,4.6,A); c.E(41,18,2,1,S)
    _poly(c, [(41,21),(47,18.5),(47,24.5)], '#7A2A2A')     # あけた 口
    for (x,y) in ((44,20),(46,19),(45,23)): c.P(x,y,'#FFFFFF')
    _eye(c,40,17)
    c.E(9,42,12,6,Rk); c.E(13,44,7,3,Rd); c.E(5,39,4,2,'#8A8682')   # 岩

@det('tanuki')
def _(c):
    # 横から 見た タヌキ。黒い 足、目の まわりの 黒い もよう、肩の こげ茶の 帯、ふさふさの みじかい しっぽ
    _clear(c)
    A='#8E7A62'; L='#CDBDA2'; D='#3A3028'; M='#5A4A3C'
    c.E(8,26,5.5,4.5,A); c.E(4.5,27,2.6,2.6,D)             # しっぽ
    for (x0,top) in ((13,31),(18,33),(28,33),(33,31)): c.R(x0,top,x0+2,40,D); c.R(x0,40,x0+3,41,D)   # 足(みじかい)
    c.E(22,28,12,8.5,A)                                    # 体(まるい)
    c.E(30,27,3,6.5,M)                                     # 肩の 帯
    _poly(c, [(32,16),(33,10),(36.5,15)], A); _poly(c, [(37.5,15),(40,10),(41.5,16)], A)   # 耳
    c.P(33,12,D); c.P(40,12,D)
    c.E(37.5,21,7,6.5,A)                                   # 頭
    c.E(43,23.5,4,3,L); c.E(36,25,3.5,2,L)                 # 口の まわりと ほおの 白
    c.R(46,22,47,23,D)                                     # 鼻
    c.E(38.5,20.5,4.2,2.6,D)                               # 目の まわりの 黒
    _eye(c,39,19)

@det('pillbug')
def _(c):
    # 横から 見た ダンゴムシ。丸い 背中の 板が 7〜8枚、みじかい 足が たくさん、頭に 触角
    _clear(c)
    import math
    A='#7E8690'; L='#A6AEB8'; D='#4E5660'
    c.E(24,31,18,12.5,A)                                   # 背中(下を 切る)
    for y in range(32, 48):
        for x in range(48):
            if c.at(x, y) == A.upper(): c.p[y][x] = None
    for y in range(48):                                    # 板(ななめに 下の まんなかへ むかう すじ)
        for x in range(48):
            if c.at(x, y) != A.upper(): continue
            a = math.atan2(y - 44, x - 24); k = int((a + math.pi) / math.pi * 18)
            fr = ((a + math.pi) / math.pi * 18) % 1
            if fr < .16: c.P(x, y, D)
            elif k % 2: c.P(x, y, L)
    for i in range(14):                                    # 足
        x = 10 + i * 2.1; c.L(x, 32, x - 1.5, 36, D, 1.2)
    c.R(7,31,41,32,D)                                      # おなかの ふち
    c.E(41.5,29,3,2.6,D); c.L(43,27,47,21,D,1)   # 頭と 触角

@det('eel')
def _(c):
    # デンキウナギ。長い つつの 体、のどと おなかは だいだい色、おなかに そって 長い ひれ(背びれは ない)。まわりに 小さな 火花
    _clear(c)
    A='#4E5A44'; Dk='#38402F'; O='#E08A3A'; Fn='#7A8466'; Y='#F6D84A'
    pts = [(2,31),(10,28),(18,30),(26,28),(34,25),(40,24)]
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):           # おなかの ひれ(ゆらゆら)
        for k in range(9):
            t = k / 8; x = ax + (bx - ax) * t; y = ay + (by - ay) * t
            if x < 36: c.E(x, y + 3.2 + 1.2 * math.sin(x / 2.2), 1.2, 1.6, Fn)
    _worm(c, pts, 1.6, 4.6, A)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):           # 背中の こい色と おなかの だいだい
        for k in range(9):
            t = k / 8; x = ax + (bx - ax) * t; y = ay + (by - ay) * t
            _clip(c, round(x), round(y - 2.5), Dk); _clip(c, round(x), round(y + 2), O if x > 22 else A)
    c.E(42,24.5,5.5,4.2,A); c.E(42,22,4,1.6,Dk); c.E(42,27,4,1.5,O)   # 平たい 頭
    c.L(43,26,47,25.5,'#2A2E24',1)                         # 口
    _eye(c,43,22)
    for (x0, y0) in ((44,14),(33,17),(20,21)):             # 火花(小さな ぎざぎざ)
        c.P(x0,y0,Y); c.P(x0+1,y0+1,Y); c.P(x0,y0+2,Y); c.P(x0+1,y0+3,Y); c.P(x0+2,y0+1,'#FFF6B0')

@det('salamander')
def _(c):
    # オオサンショウウオ。平たく 大きな 頭と 小さな 目、体の わきの しわ、まだら もよう、みじかい 足、ひれの ある しっぽ
    _clear(c)
    A='#6A5440'; D='#3E3024'; L='#8E765C'; S='#4A3A2C'
    c.L(31,33,34,39,A,3); c.L(17,33,14,39,A,3)             # 足(おく)
    _worm(c, [(3,30),(10,31),(20,31),(30,31),(36,31)], 2.2, 5.2, A)
    c.L(3,27.5,16,27,L,1)                                  # しっぽの 上の ひれ
    c.E(40,31,7.5,4.6,A); c.E(40,29,6,2,L)                 # 平たい 頭
    c.L(35,33,47,32,D,1)                                   # 大きな 口
    for x in range(12, 36, 3): c.P(x, 34 + (x % 2), L); c.P(x + 1, 35 - (x % 2), L)   # わきの しわ
    for (x,y) in ((8,30),(14,29),(19,32),(24,29),(29,32),(33,29),(38,28),(42,30),(22,31),(11,32)): c.E(x, y, 1, .9, S)
    c.L(26,33,28,40,L,3); c.L(37,33,39,40,L,3)             # 足(手前)
    for x in (26,28,30,37,39,41): c.P(x,40,D)
    _eye(c,41,28)

@det('sloth')
def _(c):
    # 枝に 長い つめで さかさまに ぶらさがる ナマケモノ。明るい 顔に 目を 通る 黒い すじ、ぼさぼさの 毛
    _clear(c)
    A='#9C8F7A'; D='#7A6E5C'; F='#E6DCC4'; M='#4A3A2A'; Br='#7A5535'; Bd='#5A3E26'
    c.R(0,3,47,5,Br); c.R(0,6,47,6,Bd)                      # 枝
    c.L(13,9,16,21,A,4.5); c.L(35,9,32,21,A,4.5)           # うで・あし
    for x in (11,13,15,33,35,37): c.L(x,7,x+1,3,'#3A3028',1)   # つめ(枝に かける)
    c.R(10,6,16,8,A); c.R(32,6,38,8,A)
    c.E(23,22,10.5,9,A)                                    # 体
    for x in range(14, 33, 2): c.P(x, 31 - (x % 3 == 0), D); c.P(x, 13 + (x % 3 == 0), '#B4A890')   # ぼさぼさ
    c.E(31,33,8,7.5,A); c.E(32,34.5,6.2,5.6,F)             # 頭と 顔
    c.L(26,33,30,34,M,1.8); c.L(34,34,38,33,M,1.8)         # 目の すじ
    _eye(c,28,33); _eye(c,35,33)
    c.E(32.5,36,1.6,1.1,M)                                 # 鼻
    for (x,y) in ((30,38),(31,39),(32,39),(33,39),(34,39),(35,38)): c.P(x,y,M)   # にっこり 見える 口

@det('dunkleosteus')
def _(c):
    # ダンクルオステウス。頭と 胸は 骨の よろい(板の さかい目)、歯の かわりに するどい 骨の あご、後ろは サメのような 体
    _clear(c)
    B='#5E6E7C'; Bl='#8496A4'; Ar='#6A7884'; Ad='#454F58'; Bn='#DCD2BE'; Mo='#3A1E1E'
    _poly(c, [(12,24),(1,13),(5,24),(2,31)], B)            # しっぽ(上が 長い)
    _poly(c, [(31,15),(31,34),(12,26),(12,23)], B)         # 後ろの 体
    c.L(14,27,30,32,Bl,2)                                  # おなかの 明るい 色
    _poly(c, [(22,17),(17,10),(26,16)], B)                 # 背びれ
    c.E(35,24,11,10,Ar)                                    # 頭の よろい
    for pts in (((27,15),(31,25),(28,33)), ((31,25),(40,23)), ((34,15),(36,22))):   # 板の さかい
        for p, q in zip(pts, pts[1:]): c.L(p[0],p[1],q[0],q[1],Ad,1)
    c.E(36,17,4,2,'#7E8C98')
    _poly(c, [(33,30),(41,27),(39,32)], '#58646E')         # むなびれ
    _poly(c, [(39,25),(47,24),(46,27),(44,26)], Mo)        # 口の 中
    _poly(c, [(37,22),(47,22),(47,24.5),(45,26),(43,24.5),(38,25)], Bn)   # 上の あご(先が 下へ とがる)
    _poly(c, [(37,27),(43,26.5),(45,26),(46,28),(41,30)], Bn)              # 下の あご
    c.E(40,19,2.4,2.4,'#C8C0B0'); _eye(c,40,18)            # 骨の 輪の ついた 目

@det('orthocone')
def _(c):
    # チョッカクガイ。まっすぐな 円すいの 殻(しま もよう)、太い 口がわから 頭と うで
    _clear(c)
    T='#E2C9A0'; Br='#A87A4A'; Rm='#C8A878'; P='#D08A78'; Pd='#A8645A'
    _poly(c, [(1,24),(33,17.5),(34,24),(33,30.5)], T)
    for x in range(5, 33, 4):
        for y in range(48):
            if c.at(x, y) == T.upper() or c.at(x+1, y) == T.upper(): _clip(c, x, y, Br); _clip(c, x+1, y, Br)
    for y in range(15, 34): _clip(c, 32, y, Rm); _clip(c, 33, y, Rm)
    c.L(4,22.8,32,19,'#F4E2C0',1)                          # 光
    for k, (ex, ey) in enumerate(((46,18),(47,21),(47,24),(47,27),(46,30),(44,32))):
        c.L(37, 21.5 + k * 1.2, ex, ey, P if k % 2 else Pd, 1.6)
    c.E(37,24,3.6,5,P); c.E(36.5,20.5,3,1.6,Pd)
    _eye(c,37,22)

@det('eagle')
def _(c):
    # 空を すべるように とぶ ワシ(ゴールデンイーグル)。大きく ひろげた つばさの 先は 指のように わかれる。首の うしろは 金色
    _clear(c)
    A='#5A3A22'; D='#3E2716'; L='#7A5434'; Gd='#C89A4A'; Y='#F2B632'
    _poly(c, [(22,24),(32,22),(24,10),(14,4),(6,3),(10,8)], D)   # おくの つばさ
    for (x,y) in ((5,2),(8,1),(11,2)): c.L(x,y,x+3,y+4,D,1.4)
    c.E(12,27,6,2.6,L); c.R(5,26,7,28,L)                    # しっぽ
    c.E(24,26,10,4.6,A)                                     # 体
    _poly(c, [(19,26),(31,25),(30,14),(22,7),(13,5),(15,10)], L)   # 手前の つばさ
    for (x,y) in ((12,4),(15,3),(18,4)): c.L(x,y,x+3,y+5,L,1.6)   # 風切り羽の 指
    c.L(18,12,29,16,Gd,1)                                   # つばさの 明るい すじ
    c.E(35,23,4.6,4,A); c.E(33,21,3,2,Gd)                  # 頭と 金色の 首
    _poly(c, [(38,22),(43,23),(41,26),(38,25)], Y); c.P(42,25,D)   # かぎの くちばし
    c.E(25,30,2.6,1.4,Y)                                    # たたんだ 足
    _eye(c,36,21)

# 動かし方の 指定(ゲームが 頼んだ 動きより こちらを 使う)。足の ない 体・かたい 殻(曲がらない)・台や 枝ごとの 絵・立っている 鳥 など
MOTION = {
    'snake':'wave', 'anaconda':'wave', 'worm':'wave', 'leech':'wave', 'cyano':'wave',
    'snail':'crawl', 'trilobite':'crawl', 'eurypterid':'crawl', 'arthropleura':'crawl',
    'cobra':'sway', 'turritopsis':'pulse', 'earlyanimal':'pulse',
    'nipponites':'bob', 'seaotter':'bob', 'clam':'bob', 'ammonite':'bob', 'nautilus':'bob', 'orthocone':'bob', 'penguin':'bob', 'cell':'pulse', 'yeast':'pulse',
    'eagle':'hover', 'sparrow':'hover', 'crow':'hover', 'pigeon':'hover',
    'chameleon':'idle', 'kingfisher':'idle', 'owl':'idle', 'falcon':'idle', 'leopard':'idle',
    'sloth':'idle', 'koala':'idle', 'moray':'idle', 'bracket':'idle', 'mycorrhiza':'idle', 'usnea':'idle',
    'lichen':'idle', 'sprout':'sway',
}
