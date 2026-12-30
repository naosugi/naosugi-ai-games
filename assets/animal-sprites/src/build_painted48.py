"""手描き風の素材(src/painted/*.png、背景 #FF00FF)から、48×48のドット絵 painted48.json を作る。
使い方: python3 assets/animal-sprites/src/build_painted48.py
素材の形の間違い(目の数・あしの数・尾の形など)は、縮める前に FIX で直す。"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, 'painted'); BG = (255, 0, 255); K = (12, 10, 14)
SHEETS = [
 ('01-old-sea', 4, 3, 'cell cyano alga chytrid earlyanimal anomalocaris trilobite eurypterid myllokunmingia dunkleosteus lobefish orthocone'),
 ('02-shell-fish', 4, 3, 'ammonite nipponites nautilus giantsquid octopus clam crab hermit medaka fugu greatwhite megalodon'),
 ('03-bugs', 4, 3, 'arthropleura meganeura scorpion spider roach locust beetle ant bee butterfly worm snail'),
 ('04-reptiles', 4, 3, 'ichthyostega salamander protoreptile dimetrodon edaphosaurus turtle croc chameleon snake komodo earlymammal pteranodon'),
 ('05-dino-birds', 4, 3, 'eodino - brachiosaurus trex triceratops raptor archaeopteryx sparrow eagle penguin vbat mouse'),
 ('06-mammals-plants', 4, 3, 'eohippus zebra mammoth smilodon weasel monkey sprout moss liverwort cooksonia - fern'),
 ('07-plants-fungi', 4, 3, '- conifer cycad flower broadleaf - grass bamboo amanita - cordyceps glowcap'),
 ('08-fungi', 3, 3, 'lichen mold morel mushroom mycorrhiza prototaxites shiitake usnea yeast'),
 ('09-plateosaurus', 1, 1, 'plateosaurus'), ('10-lepidodendron', 1, 1, 'lepidodendron'), ('11-trees', 3, 1, 'oak ginkgo bracket')]
ROT = {'trilobite', 'meganeura'}            # 頭が 上向きの 素材を 右向きに
OUTLINE = {'plateosaurus', 'lepidodendron', 'grass', 'oak', 'ginkgo', 'bracket'}   # 大きな 素材は 縮めると 輪郭が 細く なるので 足す
MOTION = {'alga': 'sway', 'bracket': 'idle', 'lichen': 'idle', 'mycorrhiza': 'idle', 'usnea': 'idle', 'chameleon': 'idle', 'cordyceps': 'idle', 'prototaxites': 'idle', 'sprout': 'sway',
 **{k: 'bob' for k in 'ammonite clam nautilus nipponites orthocone penguin'.split()}, **{k: 'crawl' for k in 'arthropleura eurypterid snail trilobite'.split()},
 **{k: 'pulse' for k in 'cell earlyanimal yeast'.split()}, **{k: 'wave' for k in 'cyano snake worm'.split()}, **{k: 'hover' for k in 'sparrow'.split()}}
# まばたき用の 目の 中心(素材の 座標)と、おおう 半径
EYES = {'dunkleosteus':(696,814,9),'lobefish':(1091,826,10),'myllokunmingia':(319,838,9),'orthocone':(1384,811,10),
 'ammonite':(265,224,14),'nautilus':(941,194,15),'giantsquid':(1339,187,14),'octopus':(216,488,15),'medaka':(313,825,16),'fugu':(636,797,17),'greatwhite':(1036,821,7),'megalodon':(1412,781,8),
 'locust':(682,500,13),'beetle':(1020,500,11),'ant':(1402,492,12),
 'ichthyostega':(299,185,10),'salamander':(682,213,7),'protoreptile':(1084,156,10),'dimetrodon':(1453,168,10),'edaphosaurus':(319,526,9),'turtle':(690,492,10),'croc':(1045,490,10),'snake':(245,752,11),'komodo':(675,788,9),'earlymammal':(1043,838,8),'pteranodon':(1385,779,9),
 'eodino':(322,115,10),'brachiosaurus':(1092,29,9),'trex':(1443,89,8),'triceratops':(288,490,8),'raptor':(684,403,9),'archaeopteryx':(1062,400,9),'sparrow':(1419,440,11),'eagle':(309,834,8),'penguin':(598,730,9),'mouse':(1427,842,15),
 'eohippus':(319,119,9),'zebra':(678,90,8),'mammoth':(986,101,7),'smilodon':(1438,115,8),'weasel':(317,459,9),'monkey':(631,436,9),'plateosaurus':(1112,348,20)}

def fixes(sheet, im):
    d = ImageDraw.Draw(im); P = lambda *p: d.polygon(p, fill=BG)
    if sheet == '01-old-sea':
        P((655,415),(712,415),(712,466),(672,488),(655,470)); d.line([(648,474),(672,484)], fill=K, width=6)      # アノマロカリス: 3つめの 目を 消す
        d.polygon([(40,812),(74,822),(74,872),(48,880),(38,846)], fill=(214,176,206)); d.line([(40,812),(36,846),(46,882)], fill=K, width=7)   # ミロクンミンギア: 尾の 切れこみを うめる
    if sheet == '02-shell-fish':
        d.polygon([(46,806),(80,815),(80,856),(50,868)], fill=(214,222,236)); d.line([(45,803),(43,836),(50,870)], fill=K, width=7)            # メダカ: 尾の 縁を まっすぐに
    if sheet == '03-bugs':
        P((1356,222),(1378,206),(1398,226),(1410,250),(1410,314),(1366,314),(1378,262)); d.line([(1358,212),(1388,214)], fill=K, width=6)                  # クモ: 9本めの あし
        d.ellipse((1358,166,1370,180), fill=K); d.ellipse((1361,168,1365,172), fill=(255,255,255))
        P((58,549),(100,549),(100,556),(96,575),(58,575))                                                                                       # ゴキブリ: 7本めの あし
        w = Image.new('RGB', (190,170), BG); w.paste(im.crop((92,698,222,790)), (30,40)); a = np.asarray(w).astype(int); m = ~((a[...,0]>150)&(a[...,1]<90)&(a[...,2]>150))          # ハチ: 奥の 羽を 1枚 足す
        L, n = nd.label(m); rot = w.rotate(-24, fillcolor=BG, resample=0)
        t = im.crop((100,640,290,810)); ta = np.asarray(t).copy(); ra = np.asarray(rot).astype(int); bg = lambda q: (q[...,0]>150)&(q[...,1]<90)&(q[...,2]>150)
        use = bg(ta.astype(int)) & ~bg(ra); ta[use] = ra[use]; im.paste(Image.fromarray(ta), (100,640))
    if sheet == '04-reptiles':
        P((1070,815),(1122,815),(1122,846),(1108,844),(1098,840),(1084,838)); P((1078,862),(1110,862),(1110,882),(1078,882))                      # ひげ
    if sheet == '05-dino-birds':
        P((1470,822),(1506,822),(1506,868),(1480,866),(1476,850)); P((1432,884),(1462,884),(1462,900),(1432,900))
        a = np.asarray(im).copy(); r = a[670:850, 10:180].astype(int); lt = (r.min(2) > 110) & (r.max(2) - r.min(2) < 90)                        # ワシ: 翼の 先は 茶色
        r[lt] = (r[lt] * np.array([.52,.36,.27])).astype(int); a[670:850, 10:180] = r; im.paste(Image.fromarray(a.astype('uint8')))
    if sheet == '11-trees':
        # 根もとの 草を 消す(緑だけ)
        a = np.asarray(im).copy(); q = a[:].astype(int); g = (q[...,1] > q[...,0]*1.02) & (q[...,1] > q[...,2]*1.25)
        z = np.zeros(g.shape, bool); z[590:, :1440] = True; z[470:, 2050:] = True; z[560:, 1440:1660] = True; z[590:, 1820:1960] = True
        kill = g & z; dark = (q.max(2) < 60) & z
        # 草に ついていた 輪郭線: 木の 色から はなれた ものだけ 消す
        wood = ~g & (q.max(2) >= 60) & ~((q[...,0]>150)&(q[...,1]<90)&(q[...,2]>150)); near = nd.distance_transform_edt(~nd.binary_opening(wood, np.ones((5,5)))) < 15
        kill |= dark & ~near; a[kill] = BG; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
        # 切り株: 切り口を なくして 折れた 木に
        P((1680,170),(2050,170),(2050,300),(2032,286),(1690,286)); top = [(1692,300),(1712,214),(1740,268),(1772,176),(1806,262),(1850,222),(1880,282),(1926,196),(1962,268),(1996,232),(2036,300)]
        d.polygon(top + [(2036,330),(1692,330)], fill=(112,80,60))
        for i in range(0, len(top)-1): d.line([top[i], top[i+1]], fill=K, width=13)
        for x, y in ((1716,246),(1776,216),(1852,256),(1930,232),(1992,264)): d.line([(x,y),(x+4,330)], fill=(170,124,88), width=12)
        for x in (1744,1812,1886,1964): d.line([(x,290),(x,330)], fill=(66,46,40), width=9)
        d.line([(1692,296),(1692,334)], fill=K, width=12); d.line([(2036,296),(2036,334)], fill=K, width=12)
    return im

def palette(px, n=54):
    # 少ししか 使われない 目立つ 色(ハチの 黄色、くちばしなど)も のこす: 遠い 色から 順に 選んで、平均で ならす
    px = px.astype(float); c = [px.mean(0)]; d = ((px - c[0])**2).sum(1)
    while len(c) < n and d.max() > 60: c.append(px[d.argmax()]); d = np.minimum(d, ((px - c[-1])**2).sum(1))
    c = np.array(c)
    for _ in range(12):
        i = ((px[:,None] - c[None])**2).sum(2).argmin(1)
        for j in range(len(c)):
            if (i == j).any(): c[j] = px[i == j].mean(0)
    return c.round().astype(int), ((px[:,None] - c[None])**2).sum(2).argmin(1)

KEY = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
names = {k: v['name'] for k, v in json.load(open(os.path.join(here, '..', 'animals48.json')))['sprites'].items()}
out = {}
for sheet, C, R, ks in SHEETS:
    a = np.asarray(fixes(sheet, Image.open(os.path.join(src, sheet + '.png')).convert('RGB'))).astype(int); H, W = a.shape[:2]
    fg = ~((a[...,0]>150)&(a[...,1]<90)&(a[...,2]>150)&(abs(a[...,0]-a[...,2])<70))
    ex = np.clip(np.minimum(a[...,0], a[...,2]) - a[...,1] - 14, 0, None); a = a.copy(); a[...,0] -= ex; a[...,2] -= ex      # 背景の ピンクの にじみを とる
    L, n = nd.label(fg, np.ones((3,3))); sz = nd.sum(fg, L, range(1,n+1)); cm = nd.center_of_mass(fg, L, range(1,n+1))
    for i, k in enumerate(ks.split()):
        if k == '-': continue
        m = np.isin(L, [j+1 for j in range(n) if sz[j] >= (900 if sheet == '11-trees' else 60) and int(cm[j][0]*R/H)*C+int(cm[j][1]*C/W) == i])
        if sheet == '11-trees':   # 草の きれはしを 残さない
            q, c = nd.label(m); m = q == 1 + np.argmax(nd.sum(m, q, range(1, c+1)))
        ys, xs = np.where(m); y0, x0 = ys.min(), xs.min(); mm = m[y0:ys.max()+1, x0:xs.max()+1]; sub = a[y0:ys.max()+1, x0:xs.max()+1]
        if k in ROT: mm = np.rot90(mm, -1); sub = np.rot90(sub, -1)
        h, w = mm.shape; lim = 44 if k in OUTLINE else 46; s = lim / max(h, w); nh, nw = max(1, round(h*s)), max(1, round(w*s))
        rs = lambda z: np.asarray(Image.fromarray(np.ascontiguousarray(z).astype('float32')).resize((nw, nh), Image.BOX))
        al = rs(mm*1.); rgb = np.stack([rs(sub[...,c]*mm)/np.maximum(al,.01) for c in range(3)], -1); on = al > .42
        full = np.zeros((48,48,3)); op = np.zeros((48,48), bool); ox, oy = (48-nw)//2, 48-nh-(1 if k in OUTLINE else 0)
        full[oy:oy+nh, ox:ox+nw] = rgb; op[oy:oy+nh, ox:ox+nw] = on
        if k in OUTLINE:
            edge = nd.binary_dilation(op) & ~op; lit = np.where(op & (full.max(2) > 70), 1, 0); need = edge if k in ('plateosaurus','lepidodendron') else edge & nd.binary_dilation(lit.astype(bool))
            full[need] = K; op |= need
        T = lambda c, col: [(full.__setitem__((y, x), col), op.__setitem__((y, x), True)) for x, y in c]
        eyes, lid = [], None
        if k in EYES:
            ey, ex_, er = (EYES[k][1]-y0)*s+oy, (EYES[k][0]-x0)*s+ox, EYES[k][2]*s
            for y in range(48):
                for x in range(48):
                    if op[y,x] and (x+.5-ex_)**2 + (y+.5-ey)**2 <= (er+.45)**2: eyes.append([x, y])
            ring = [full[y,x] for y in range(48) for x in range(48) if op[y,x] and er+1 < ((x+.5-ex_)**2+(y+.5-ey)**2)**.5 < er+2.6 and full[y,x].max() > 80]
            lid = np.median(ring, 0) if ring else np.array([80,60,50])
        rgb8 = full.clip(0,255).astype('uint8'); pal, idx = palette(rgb8[op]); used = sorted(set(idx.tolist())); re_ = {c: j for j, c in enumerate(used)}; g = np.full((48,48), '.'); g[op] = [KEY[re_[c]] for c in idx.tolist()]
        o = {'name': names[k], 'pal': ['#%02X%02X%02X' % tuple(int(v) for v in pal[c]) for c in used], 'rows': [''.join(r) for r in g], 'eyes': eyes}
        if lid is not None: o['lid'] = '#%02X%02X%02X' % tuple(int(v) for v in lid)
        if k in MOTION: o['motion'] = MOTION[k]
        out[k] = o
json.dump({'size': 48, 'note': '右向き・全身。形式は animals48.json と同じ。lid は まばたきの まぶたの色', 'sprites': dict(sorted(out.items()))}, open(os.path.join(here, '..', 'painted48.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out))
