"""src の中身を ../index.html の1ファイルにまとめる。公開する時は、このあと tools/build.py も実行する（OGPタグとQR）"""
import pathlib, re
S = pathlib.Path(__file__).parent
out = S.parent / 'index.html'
r = lambda f: (S / f).read_text(encoding='utf-8')
m = re.search(r'<!-- OGP[: ].*?<!-- /OGP -->\n?', out.read_text(encoding='utf-8'), re.S) if out.exists() else None
out.write_text('<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<title>うみの おとまりやさん</title>\n'
 '<meta name="claude:search" content="アンモナイトの からが おうちになった、幼児向けのさわって遊ぶゲーム。布を部屋にはると お客さんが来て、みんなで光を送ると からが育って部屋がふえる。">\n' + (m.group(0) if m else '')
 + '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<style>\n'
 + r('style.css') + '</style>\n</head>\n<body>\n' + r('body.html') + '<script>\n' + r('sound.js') + r('art.js') + r('game.js') + '</script>\n</body>\n</html>\n', encoding='utf-8')
