# 前の絵と今の絵を、上下に並べて動かす画像を作る（持ち主に見せる用）：python3 movegif.py 人 前のdata.json 出力.gif
import sys,json,base64,io
from PIL import Image
k,old,out=sys.argv[1:4];BOW=k in('mio','aoi','rin','shion')
def load(f):
    q=json.load(open(f))['B'][k];s=Image.open(io.BytesIO(base64.b64decode(q['p']))).convert('RGBA');o={}
    for a,(i,n) in q['ix'].items():
        o[a]=[]
        for j in range(n):x,y,w,h,ox,oy=q['r'][i+j];c=Image.new('RGBA',(552,440));c.alpha_composite(s.crop((x,y,x+w,y+h)),(ox,oy+60));o[a].append(c.crop((86,75,486,415)))
    return o
A,B=load(old),load(__file__.rsplit('/',1)[0]+'/../battle2/data.json' if '/' in __file__ else '../battle2/data.json')
I=[('idle',i) for i in range(4)]
SEQ=[I*3,[('run',i%6) for i in range(12)],[I[0],('atk',0),('atk',1),('atk',1),('atk',2),('atk',2),('atk',3),('atk',3),('atk',4),I[0],('cast',0),('cast',1)] if BOW else [I[0],('atk',1),('atk',1),('atk',3),('atk',3),('ult',1),('ult',1),('ult',2),('ult',3),('ult',3),('atk',4),I[0]]]
F=[]
for t in range(12):
    c=Image.new('RGB',(1200,680),(112,152,122))
    for r,S in enumerate((A,B)):
        for i,q in enumerate(SEQ):a,j=q[t];im=S[a][j];c.paste(im,(i*400,r*340),im)
    F.append(c.resize((900,510),Image.LANCZOS).quantize(200))
F[0].save(out,save_all=True,append_images=F[1:],duration=130,loop=0)
