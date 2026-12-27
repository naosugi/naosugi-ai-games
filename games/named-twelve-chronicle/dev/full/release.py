# 公開用の1ファイルを作る：python3 release.py 出力先のフォルダ。確認用のボタンを外し、ドット絵をすき間なく詰め直す（見た目は1ピクセルも変えない）
import sys,re,io,base64,os
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));
if __import__('subprocess').run(['node',D+'/cast-check.js']).returncode:sys.exit('台本に、だまったままの人・説明のない人があるので、公開用は作らない（cast-check.js）')
for q,w in(('cond-check.js','読めない条件がある'),('doc-check.js','文書（STORY.md など）が、いまの台本・コードと合っていない')):
    if __import__('subprocess').run(['node',D+'/'+q]).returncode:sys.exit(w+'ので、公開用は作らない（'+q+'）')
s=open(D+'/index.html',encoding='utf-8').read();n0=len(s)
assert s.count('const DEV=1,')==1;s=s.replace('const DEV=1,','const DEV=0,')
s=s.replace('<title>すべては魔王のために（試作）</title>','<title>すべては魔王のために</title>');s=re.sub(r'<meta name="claude:search"[^>]*>','',s)
assert s.count('<body>')==1;s=s.replace('<body>','<body><p style="position:fixed;inset:0;margin:auto;height:2em;text-align:center;color:#ffe07a">読みこみ中……</p>')
s=s.replace('<title>','<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="魔王のために"><meta name="theme-color" content="#120a22"><link rel="apple-touch-icon" href="icon.png"><title>',1)
c=[0]
def f(m):
    b=base64.b64decode(m[0]);
    if not b.startswith(b'\x89PNG'):return m[0]
    a=Image.open(io.BytesIO(b)).convert('RGBA');o=io.BytesIO();a.save(o,'WEBP',lossless=True,quality=100,method=6,exact=True)
    assert np.array_equal(np.array(a),np.array(Image.open(io.BytesIO(o.getvalue())).convert('RGBA')))
    if len(o.getvalue())>=len(b):return m[0]
    c[0]+=1;return base64.b64encode(o.getvalue()).decode()
s=re.sub(r'(?<=")iVBORw0KGgo[A-Za-z0-9+/=]+(?=")',f,s)
os.makedirs(sys.argv[1],exist_ok=True);__import__('shutil').copy(D+'/title/icon.png',sys.argv[1]);open(sys.argv[1]+'/index.html','w',encoding='utf-8').write(s);print('詰めた絵',c[0],n0//1024,'→',len(s)//1024,'KB')
