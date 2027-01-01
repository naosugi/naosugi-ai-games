"""src/ を1つの index.html にまとめる。このあと、リポジトリの tools/build.py も実行する（共有用タグが付く）"""
import pathlib
D = pathlib.Path(__file__).parent
r = lambda f: (D / 'src' / f).read_text(encoding='utf-8')
lic = '/*! planck.js\n' + r('planck-LICENSE.txt').strip().replace('*/', '') + '\n*/\n'
ui = '\n'.join(r(f + '.js') for f in ('0state', '1audio', '2art', '3people', '4garage', '5battle', '6match', '7gacha', '8free', '8share', '9script', '10story', 'logo', '11title'))
h = r('page.html')
for k, v in (('QR', r('qrcode.min.js').replace('</script', '<\\/script')), ('PLANCK', lic + r('planck.min.js').replace('</script', '<\\/script')), ('SIM', r('sim.js')), ('UI', ui)):
    assert h.count(f'/*{k}*/') == 1
    h = h.replace(f'/*{k}*/', v)
h = h.replace('<title>ぶつカーり</title>', '<title>ぶつカーり（試作中）</title>', 1).replace('<!--LIST-->', '<a id="list" href="../../trial/">← ゲーム一覧</a>', 1)
(D / 'index.html').write_text(h, encoding='utf-8')
print(len(h))
