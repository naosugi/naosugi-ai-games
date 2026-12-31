"""src の中身を ../index.html の1ファイルにまとめる。このあと tools/build.py も実行する（OGPタグとQR）"""
import base64, json, pathlib, re
S = pathlib.Path(__file__).parent
out = S.parent / 'index.html'
r = lambda f: (S / f).read_text(encoding='utf-8')
img = {p.stem: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode() for p in sorted((S / 'img').glob('*.webp'))}
m = re.search(r'<!-- OGP -->.*?<!-- /OGP -->\n?', out.read_text(encoding='utf-8'), re.S) if out.exists() else None
out.write_text('<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<title>ユニコーンと まほうのおしろ（試作中）</title>\n' + (m.group(0) if m else '')
 + '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="ユニコーン">\n<link rel="apple-touch-icon" href="icon.png">\n<style>\n'
 + r('style.css') + '</style>\n</head>\n<body>\n' + r('body.html') + '<script>\nconst IMGDATA=' + json.dumps(img) + ';\n' + r('game.js') + r('stages.js') + r('areas.js') + r('ending.js') + '</script>\n</body>\n</html>\n', encoding='utf-8')
