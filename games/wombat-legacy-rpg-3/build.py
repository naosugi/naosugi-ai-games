#!/usr/bin/env python3
"""src/ の部品を1つの index.html にまとめる。

  python3 games/wombat-legacy-rpg-3/build.py

戦闘の ルールは sim/core.js（ウォンバット☆レガシーRPG 2 の ものを コピー）を そのまま 使い、
この ゲームでの ちがい（職業なし・レベルは 食事の 経験値 など）は src/rules3.js で 上書きする。
index.html は直接編集しない（OGP の部分だけは tools/build.py が書きかえる）。
"""
import os, re
D = os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(D, p), encoding='utf-8').read()
FILES = ['sim/core.js', 'src/render.js', 'src/render_back.js', 'src/rules3.js', 'src/farm.js', 'src/battle.js', 'src/dungeon.js', 'src/field.js', 'src/legacy.js', 'src/expedition.js', 'src/village.js', 'src/quest.js', 'src/story.js', 'src/title.js', 'src/main.js']
parts = [(f, read(f)) for f in FILES if os.path.exists(os.path.join(D, f))]
js = '\n'.join(f'// ---- {name} ----\n{src}' for name, src in parts)
tpl = read('src/template.html')
out_path = os.path.join(D, 'index.html')
if os.path.exists(out_path):
    old = open(out_path, encoding='utf-8').read()
    m = re.search(r'<!-- OGP.*?<!-- /OGP -->', old, re.S)
    if m: tpl = re.sub(r'<!-- OGP.*?<!-- /OGP -->', lambda _: m.group(0), tpl, flags=re.S)
html = tpl.replace('/*@@BUILD@@*/', js)
open(out_path, 'w', encoding='utf-8').write(html)
print('wrote', out_path, len(html), 'bytes')
