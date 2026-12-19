#!/usr/bin/env python3
"""lib/ と src/ を 1つの index.html に まとめる。  python3 games/wombat-legacy-gaiden/build.py

lib/ … シリーズの 写し（絵・曲・図鑑の 文）。直接は 変えない。src/ … この ゲームの 部分。
index.html は 直接 編集しない（OGP の 部分だけは tools/build.py が 書く）。"""
import os, re
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(D, p), encoding='utf-8').read()
JS = ['lib/render2.js', 'lib/tracks2.js', 'lib/produce3.js', 'lib/cast3.js', 'lib/dex2.js',
      'src/data.js', 'src/save.js', 'src/audio.js', 'src/world.js', 'src/art.js', 'src/places.js', 'src/game.js', 'src/gim.js', 'src/draw.js', 'src/ui.js', 'src/menu.js', 'src/main.js']
RNG = "'use strict';\nfunction rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}  // 2の core.js と 同じ\n"
h = rd('src/template.html').replace('/*CSS*/', rd('src/style.css')).replace('/*JS*/', RNG + '\n'.join(rd(p) for p in JS))
out = os.path.join(D, 'index.html')
if os.path.exists(out):  # tools/build.py が 入れた OGP を のこす
    m = re.search(r'<!-- OGP -->.*?<!-- /OGP -->', open(out, encoding='utf-8').read(), re.S)
    if m: h = re.sub(r'<!-- OGP -->.*?<!-- /OGP -->', lambda _: m.group(0), h, flags=re.S)
open(out, 'w', encoding='utf-8').write(h)
print('index.html', len(h.encode()) // 1024, 'KB')
