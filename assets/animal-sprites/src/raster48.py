# 24x24 の図形の定義を、そのまま 48x48 で描きなおす。
# 自動で足すもの: 上が明るく下が暗い影、となりの色を暗くした輪郭(セルアウト)、目の光
import colorsys
from raster import Cv

K = '#151515'

class Cv48(Cv):
    """座標は 24 のまま。48x48 に 2倍の細かさで描く"""
    def __init__(s):
        super().__init__(48); s.eyes = []
    def px(s, x, y, c): Cv.rect(s, int(x)*2, int(y)*2, int(x)*2+1, int(y)*2+1, c)
    def ell(s, cx, cy, rx, ry, c): Cv.ell(s, cx*2, cy*2, rx*2, ry*2, c)
    def circ(s, cx, cy, r, c): Cv.ell(s, cx*2, cy*2, r*2, r*2, c)
    def rect(s, x0, y0, x1, y1, c):
        # 24 で 1マスの はば(足・柄など)は、48 では 3ドットに する。2ドットだと 輪郭が 細く なった分 やせて 見えるため
        X1 = x1*2+1 + (1 if int(x1) == int(x0) else 0); Y1 = y1*2+1 + (1 if int(y1) == int(y0) else 0)
        Cv.rect(s, x0*2, y0*2, X1, Y1, c)
    def poly(s, pts, c): Cv.poly(s, [(x*2, y*2) for x, y in pts], c)
    # 細い線も 3ドット(同じ 理由)
    def line(s, x0, y0, x1, y1, c, w=1.0): Cv.line(s, x0*2+1, y0*2+1, x1*2+1, y1*2+1, c, max(3.0, w*2+.6))
    # blob は Cv の ものを そのまま 使う(中で 呼ぶ circ が 2倍に するので、ここで 2倍に すると 4倍に なる)
    def path(s, pts, c, w=1.0):
        for a, b in zip(pts, pts[1:]): s.line(a[0], a[1], b[0], b[1], c, w)
    # 48 の 座標で そのまま 描く(手直し用)
    def P(s, x, y, c): Cv.px(s, x, y, c)
    def R(s, x0, y0, x1, y1, c): Cv.rect(s, x0, y0, x1, y1, c)
    def E(s, cx, cy, rx, ry, c): Cv.ell(s, cx, cy, rx, ry, c)
    def L(s, x0, y0, x1, y1, c, w=1.0): Cv.line(s, x0, y0, x1, y1, c, w)
    def at(s, x, y): return s.p[y][x] if 0 <= x < 48 and 0 <= y < 48 else None

def _rgb(h): return tuple(int(h[i:i+2], 16)/255 for i in (1, 3, 5))
def _hex(r): return '#%02X%02X%02X' % tuple(max(0, min(255, round(v*255))) for v in r)
def tone(h, dl, ds=0.0):
    hh, l, s = colorsys.rgb_to_hls(*_rgb(h))
    return _hex(colorsys.hls_to_rgb(hh, max(0, min(1, l+dl)), max(0, min(1, s+ds))))

def eye48(c, x, y):
    """目: 2x2 の黒に、白い光を1つ"""
    Cv.rect(c, x*2, y*2, x*2+1, y*2+1, K); Cv.px(c, x*2+1, y*2, '#FFFFFF'); c.eyes.append([x*2, y*2])

def shade(c):
    """上が空いていれば明るく、下が空いていれば暗く(黒と白は そのまま)"""
    p = c.p; out = [r[:] for r in p]
    for y in range(48):
        for x in range(48):
            col = p[y][x]
            if not col or col in (K, '#FFFFFF'): continue
            if y == 0 or p[y-1][x] is None: out[y][x] = tone(col, .11)
            elif y >= 46 or p[y+1][x] is None or p[y+2][x] is None: out[y][x] = tone(col, -.09)
    c.p = out

def outline(c):
    """輪郭: となりの色を暗くした色(黒いところの となりは こげ茶)"""
    out = [r[:] for r in c.p]
    for y in range(48):
        for x in range(48):
            if c.p[y][x] is not None: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x+dx, y+dy
                if 0 <= xx < 48 and 0 <= yy < 48 and c.p[yy][xx]:
                    nb = c.p[yy][xx]; out[y][x] = '#2B2220' if nb in (K, '#FFFFFF') else tone(nb, -.36, -.08); break
    c.p = out
