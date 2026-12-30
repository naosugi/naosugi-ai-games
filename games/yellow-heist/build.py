#!/usr/bin/env python3
"""src/game.html に src/sprites.json（絵）を埋め込んで index.html を書き出す。
このあと、リポジトリの tools/build.py も実行する（OGP タグを入れ直すため）。"""
import os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(D, 'src', n), encoding='utf-8').read()
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(rd('game.html').replace('/*SPRITES*/', rd('sprites.json')))
