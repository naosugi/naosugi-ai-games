#!/usr/bin/env python3
"""src/ から index.html を作る。使い方: python3 games/shokumotsu-rensa/build.py"""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
png = here.parent.parent / 'assets/animal-sprites/png48'
ids = 'zebra lion buffalo croc triceratops trex fern himewombat'.split()
spr = {i: 'data:image/png;base64,' + base64.b64encode((png / f'{i}.png').read_bytes()).decode() for i in ids}
read = lambda n: (here / 'src' / n).read_text('utf-8')
html = read('page.html').replace('/*SPRITES*/', 'const SPR=' + json.dumps(spr) + ';')
for mark, name in (('/*CORE*/', 'core.js'), ('/*STAGES*/', 'stages.js'), ('/*APP*/', 'app.js')):
    html = html.replace(mark, read(name))
(here / 'index.html').write_text(html, 'utf-8')
print('index.html', len(html))
