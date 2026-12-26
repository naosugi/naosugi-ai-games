#!/usr/bin/env python3
"""src/ から index.html を作る。使い方: python3 games/shokumotsu-rensa/b/build.py"""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
png = here.parents[2] / 'assets/animal-sprites/png48'
spr = {i: 'data:image/png;base64,' + base64.b64encode((png / f'{i}.png').read_bytes()).decode() for i in 'grass locust frog snake eagle himewombat'.split()}
read = lambda n: (here / 'src' / n).read_text('utf-8')
html = read('page.html').replace('/*SPRITES*/', 'const SPR=' + json.dumps(spr) + ';').replace('/*CORE*/', read('core.js')).replace('/*APP*/', read('common.js') + read('app.js'))
(here / 'index.html').write_text(html, 'utf-8')
