#!/usr/bin/env python3
"""赤ちゃんコーナーのゲームを、それぞれ1ファイルの games/<id>/index.html に書き出す。

baby/src/（共通の画面・音・キャラ）＋ games/<id>/src/game.js ＋ 使う文字だけの書体、を1つにまとめる。
「さいごは ぷ！」は先に作ったため別（games/saigo-wa-pu/build.py）。

使い方:
  npm i --prefix <フォルダ> @fontsource/potta-one @fontsource/zen-maru-gothic
  pip install fonttools brotli
  python3 baby/build.py <フォルダ>/node_modules/@fontsource
  python3 tools/build.py   （OGPタグを入れ直す）
"""
import base64, io, os, re, sys
from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = sys.argv[1]
GAMES = {
    'yukidama-gorogoro': ('ゆきだま', 'ごろごろ', '画面をさわるたびに、雪玉が転がって大きくなります。「ごろごろ」「どすん」と声を合わせてください。2つ重なると、ゆきだるまができあがります。'),
    'denki-pachin': ('でんき', 'ぱちん', '窓をさわると明かりが消えて、みんなが眠ります。「おやすみ、ぱちん」と声をかけながら消してみてください。ぜんぶ消えると星が出ます。寝る前にも向いています。'),
    'boushi-pon': ('ぼうし', 'ぽん', '画面をさわるたびに、帽子が「ぽん」とのります。いっぱいになると、くしゃみがしたくなります。「は…は…」で一緒にためて、画面をさわると「はっくしょん！」。さわらなくても、少し待つとくしゃみをします。'),
    'potsupotsu-zaa': ('ぽつぽつ', 'ざあー', '画面をさわると、雲から「ぽつ」としずくが落ちて芽がのびます。5つぶ落ちると「ざあー」と大雨になり、そのあと虹が出て花が咲きます。何が育つかは毎回かわります。'),
    'mogumogu-henshin': ('もぐもぐ', 'へんしん', '食べものをさわると、「もぐもぐ ごっくん」と食べて、からだがその食べものの色と柄にかわります。どれが食べたいか、聞きながら遊んでみてください。'),
    'donchaka-tai': ('どんちゃか', 'たい', '寝ている仲間をさわると、起きて演奏に加わります。4ひきそろうと大合奏です。起きている子をさわると、曲に合う合いの手が鳴るので、好きなだけたたいて大丈夫です。'),
}
read = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()


def font(path, text):
    o = subset.Options()
    o.flavor, o.layout_features, o.notdef_outline, o.name_IDs = 'woff2', [], True, [0, 13, 14]
    f = subset.load_font(os.path.join(FONTS, path), o)
    s = subset.Subsetter(o)
    s.populate(text=text)
    s.subset(f)
    b = io.BytesIO()
    subset.save_font(f, b, o)
    miss = [c for c in text if c.strip() and c not in '←' and ord(c) not in f.getBestCmap()]
    if miss:
        print('  書体にない文字:', ''.join(miss))
    return base64.b64encode(b.getvalue()).decode()


def write(gid, page):
    body = re.sub(r'(?m)//[^\n]*$', '', re.sub(r'/\*.*?\*/|<!--.*?-->', '', page, flags=re.S))
    chars = ''.join(sorted({c for c in body if ord(c) > 0x2000 and c != '\u2005'})) + ''.join(map(chr, range(32, 127)))
    kana = ''.join(c for c in chars if '\u3000' <= c <= '\u30ff' or c in '！？…〜')
    css = ''.join(f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{font(p, x)}) format("woff2")}}\n' for fam, w, p, x in [
        ('Potta', 400, 'potta-one/files/potta-one-japanese-400-normal.woff2', kana),
        ('Maru', 500, 'zen-maru-gothic/files/zen-maru-gothic-japanese-500-normal.woff2', chars),
        ('Maru', 700, 'zen-maru-gothic/files/zen-maru-gothic-japanese-700-normal.woff2', chars)])
    page = page.replace('/*FONTS*/', css)
    open(os.path.join(ROOT, f'games/{gid}/index.html'), 'w', encoding='utf-8').write(page)
    print(gid, len(page) // 1024, 'KB')


for gid, (t1, t2, how) in GAMES.items():
    js = '\n'.join([read('baby/src/core-top.js'), read(f'games/{gid}/src/game.js'), read('baby/src/core-bottom.js')])
    val = lambda k: re.search(rf"\b{k}:'(#\w+)'", js[js.index('return{bg:'):]).group(1)
    page = read('baby/src/page.html')
    if 'titleDark:true' in js:
        page = page.replace('<section id="title">', '<section id="title" class="dark">')
    page = (page.replace('__HOW__', f'<h3>あそびかた</h3>\n      <p>{how}</p>').replace('__T1__', t1).replace('__T2__', t2)
            .replace('__BG__', val('bg')).replace('__ACCENT__', val('accent')).replace('__ID__', gid).replace('/*SCRIPT*/', js))
    write(gid, page)

# イソップの しかけえほん：音・目や口・道具だけ共通のものを使い、本の仕組みと画面は自前
gid = 'aesop-shikake'
js = '\n'.join([read('baby/src/core-top.js')] + [read(f'games/{gid}/src/{f}.js') for f in ('actors', 'stories', 'stories2', 'book')])
note = re.search(r'<!-- 文字:.*?-->', read('baby/src/page.html')).group(0)
write(gid, read(f'games/{gid}/src/page.html').replace('__FONTNOTE__', note).replace('/*SCRIPT*/', js))
