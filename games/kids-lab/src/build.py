"""src の中身を ../index.html の1ファイルにまとめる。公開する時は、このあと tools/build.py も実行する（OGPタグとQR）"""
import pathlib, re
S = pathlib.Path(__file__).parent
out = S.parent / 'index.html'
r = lambda f: (S / f).read_text(encoding='utf-8')
m = re.search(r'<!-- OGP[: ].*?<!-- /OGP -->\n?', out.read_text(encoding='utf-8'), re.S) if out.exists() else None
out.write_text('<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<title>3つの ためしあそび</title>\n'
 '<meta name="claude:search" content="4歳ごろからの、さわって遊ぶ試作3つ。布で くまを へんてこにする、影を組み合わせて動物にする、どうぶつを そーっと寝かせる。">\n' + (m.group(0) if m else '')
 + '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<style>\n'
 + r('style.css') + '</style>\n</head>\n<body>\n' + r('body.html') + '<script>\n' + ''.join(r(f) for f in ('sound.js', 'base.js', 'one.js', 'two.js', 'three.js', 'main.js')) + '</script>\n</body>\n</html>\n', encoding='utf-8')
