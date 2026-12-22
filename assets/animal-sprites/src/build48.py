"""48x48 の 動物ドット絵を書き出す: animals48.json / animals48.js / png48/ / png48@2x/ / sheet48.png
使い方: python3 build48.py <出力先ディレクトリ> <meta.json>
24x24 の 定義(animals_src.py)を そのまま 48 で描き、影・輪郭・目の光を足す。人気の生き物は details48.py で 手直し"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from raster import encode
from raster48 import Cv48, eye48, shade, outline
import animals_src
from details48 import DET, MOTION

out = sys.argv[1]; meta = json.load(open(sys.argv[2]))
animals_src.eye = lambda c, x, y, hl=False: eye48(c, x, y)   # 目を 48 用に
order = sorted(animals_src.D, key=lambda k: (meta.get(k, {}).get('special', False), meta.get(k, {}).get('rank', 9), k))
os.makedirs(f'{out}/png48', exist_ok=True); os.makedirs(f'{out}/png48@2x', exist_ok=True)
data = {'size': 48, 'note': '右向き・全身。rows の1文字が pal の番号（0-9,a-z,A-Z…）、"." は透明。eyes は目の位置(まばたき用)、motion は動かし方の指定(あれば drawAnimalAnim が使う)', 'sprites': {}}
imgs = {}
for k in order:
    c = Cv48(); animals_src.D[k](c)
    if k in DET: DET[k](c)
    shade(c); outline(c)
    pal, rows = encode(c)
    data['sprites'][k] = {'name': meta.get(k, {}).get('name', k), 'pal': pal, 'rows': rows, 'eyes': c.eyes, **({'motion': MOTION[k]} if k in MOTION else {})}
    im = Image.new('RGBA', (48, 48), (0, 0, 0, 0))
    for y, row in enumerate(c.p):
        for x, col in enumerate(row):
            if col: im.putpixel((x, y), tuple(int(col[i:i+2], 16) for i in (1, 3, 5)) + (255,))
    im.save(f'{out}/png48/{k}.png'); im.resize((96, 96), Image.NEAREST).save(f'{out}/png48@2x/{k}.png')
    imgs[k] = im
cols = 8; rows_n = (len(order)+cols-1)//cols
sheet = Image.new('RGBA', (cols*48, rows_n*48), (0, 0, 0, 0)); index = []
for i, k in enumerate(order):
    sheet.paste(imgs[k], ((i % cols)*48, (i//cols)*48)); index.append({'id': k, 'x': (i % cols)*48, 'y': (i//cols)*48})
sheet.save(f'{out}/sheet48.png'); sheet.resize((cols*96, rows_n*96), Image.NEAREST).save(f'{out}/sheet48@2x.png')
data['sheet'] = {'file': 'sheet48.png', 'cell': 48, 'cols': cols, 'index': index}
json.dump(data, open(f'{out}/animals48.json', 'w'), ensure_ascii=False, separators=(',', ':'))
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'animals48_api.js')).read().replace('/*DATA*/', json.dumps({k: v for k, v in data.items() if k != 'sheet'}, ensure_ascii=False, separators=(',', ':')))
open(f'{out}/animals48.js', 'w').write(js)
print('wrote', len(order), 'sprites (48x48) to', out)
