#!/usr/bin/env python3
"""src/template.html に、使う文字だけの書体を埋め込んで index.html を書き出す。

使い方:
  npm i --prefix <フォルダ> @fontsource/potta-one @fontsource/zen-maru-gothic
  pip install fonttools brotli
  python3 games/saigo-wa-pu/build.py <フォルダ>/node_modules/@fontsource
  python3 tools/build.py   （OGPタグを入れ直す）
"""
import base64, io, os, re, sys
from fontTools import subset

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = sys.argv[1]
src = open(os.path.join(HERE, 'src/template.html'), encoding='utf-8').read()
body = re.sub(r'/\*.*?\*/|<!--.*?-->', '', src, flags=re.S)
body = re.sub(r'(?m)//[^\n]*$', '', body)
chars = ''.join(sorted({c for c in body if ord(c) > 0x2000})) + ''.join(map(chr, range(32, 127)))
kana = ''.join(c for c in chars if '\u3000' <= c <= '\u30ff' or c in '！…〜')


def sub(path, text):
    o = subset.Options()
    o.flavor, o.layout_features, o.notdef_outline, o.name_IDs = 'woff2', [], True, [0, 13, 14]
    f = subset.load_font(os.path.join(FONTS, path), o)
    s = subset.Subsetter(o)
    s.populate(text=text)
    s.subset(f)
    b = io.BytesIO()
    subset.save_font(f, b, o)
    miss = [c for c in text if c.strip() and ord(c) not in f.getBestCmap()]
    if miss:
        print('書体にない文字:', path, ''.join(miss))
    return base64.b64encode(b.getvalue()).decode()


css = ''
for fam, w, path, text in [
    ('Potta', 400, 'potta-one/files/potta-one-japanese-400-normal.woff2', kana),
    ('Maru', 500, 'zen-maru-gothic/files/zen-maru-gothic-japanese-500-normal.woff2', chars),
    ('Maru', 700, 'zen-maru-gothic/files/zen-maru-gothic-japanese-700-normal.woff2', chars)]:
    css += f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{sub(path, text)}) format("woff2")}}\n'
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(src.replace('/*FONTS*/', css).replace('/*END*/', ''))
