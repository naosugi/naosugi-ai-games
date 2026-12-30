"""共有のドット絵(assets/animal-sprites/painted48.json。そこにない id は animals48.json)から、このゲームで使う分だけを index.html に埋め込む。
使い方: python3 games/shinka-roulette/embed_sprites.py
index.html の中の 's:<id>' を探して、その id の絵だけを SPRITES:BEGIN〜END のあいだに書く。
共有の絵を描き直したら、これを実行しなおす。"""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
html = os.path.join(here, 'index.html')
load = lambda f: json.load(open(os.path.join(here, '..', '..', 'assets', 'animal-sprites', f), encoding='utf-8'))['sprites']
src = {**load('animals48.json'), **load('painted48.json')}
s = open(html, encoding='utf-8').read()
a = s.index('/* SPRITES:BEGIN'); a = s.index('\n', a) + 1
b = s.index('/* SPRITES:END */')
body = s[:a] + s[b:]
ids = sorted(set(re.findall(r"""['"`]s:([a-z0-9_]+)""", body)) | set(re.findall(r"SPR_EXTRA\s*=\s*\[([^\]]*)\]", body) and re.findall(r"'([a-z0-9_]+)'", re.findall(r"SPR_EXTRA\s*=\s*\[([^\]]*)\]", body)[0]) or []))
missing = [k for k in ids if k not in src]
if missing: raise SystemExit('共有のドット絵にない id: ' + ', '.join(missing))
data = {k: {'name': src[k]['name'], 'pal': src[k]['pal'], 'rows': src[k]['rows'], 'eyes': src[k].get('eyes', []), **{q: src[k][q] for q in ('motion', 'lid') if q in src[k]}} for k in ids}
s = s[:a] + 'const SPRITES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n' + s[b:]
open(html, 'w', encoding='utf-8').write(s)
print(len(ids), 'sprites embedded')
