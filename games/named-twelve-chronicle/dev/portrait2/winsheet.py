# 勝った時の姿を、1枚の一覧にする（外の画像生成AIに描き直しをたのむ時の元絵。持ち主 2026-12-27）：python3 winsheet.py 出力先.png
# 3列2段・白い背景・文字なし。1マス768、足もとは全員 y=690。できた絵も同じ並びでもらい、cut.py と同じやり方で切り出す
import sys,json,base64,io,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));B=json.load(open(D+'/../battle2/data.json'))['B'];C=768;Z=2
W=Image.new('RGBA',(C*3,C*2),(255,255,255,255))
for n,k in enumerate(['toma','mio','rin','teB','aoi','shion']): # ステゴ トリケラ モサ／テラノ パラサ プテラ
    s=Image.open(io.BytesIO(base64.b64decode(B[k]['p']))).convert('RGBA');x,y,w,h,ox,oy=B[k]['r'][B[k]['ix']['win'][0]+2]
    a=s.crop((x,y,x+w,y+h)).resize((w*Z,h*Z),Image.NEAREST);X=n%3*C+(C-w*Z)//2;Y=n//3*C+690-(330-oy)*Z;W.alpha_composite(a,(X,Y));print(k,w*Z,h*Z,'上のあき',Y-n//3*C,'下',C-(Y-n//3*C+h*Z))
W.convert('RGB').save(sys.argv[1])
