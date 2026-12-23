# 立ち絵と魔物を書き出す。ふつうの顔は1枚の画像、ほかの表情は変わる所だけの小さな画像にして軽くする
import base64,io,json
from cast_town import *
def png(a):
    cols=sorted({tuple(c) for c in a.reshape(-1,4).tolist()});idx={c:i for i,c in enumerate(cols)};assert len(cols)<=256
    p=Image.new('P',(a.shape[1],a.shape[0]));p.putdata([idx[tuple(c)] for c in a.reshape(-1,4).tolist()]);p.putpalette([v for c in cols for v in c[:3]]);b=io.BytesIO();p.save(b,'PNG',transparency=bytes(c[3] for c in cols),optimize=True);return base64.b64encode(b.getvalue()).decode()
out={}
for id in CAST:
    base=draw(id,'n').a.copy();base[base[...,3]==0]=0;o={'n':png(base)}
    for e in 'swdaog':
        v=draw(id,e).a.copy();v[v[...,3]==0]=0;d=(v!=base).any(2)
        if not d.any():continue
        # 変わらない所は「ぬき色」にして、さらに軽くする
        ys,xs=np.where(d);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w=v[y0:y1,x0:x1].copy();w[~d[y0:y1,x0:x1]]=0;o[e]=[int(x0),int(y0),png(w)]
    out[id]=o
from foes import FOE,F
fs={}
for k in FOE:
    a=F(k).a.copy();a[a[...,3]==0]=0;fs[k]=png(a)
open('foes.json','w').write(json.dumps(fs,separators=(',',':')))
s=json.dumps(out,separators=(',',':'));open('faces.json','w').write(s);print(len(out),'人',len(s)//1024,'KB','魔物',len(json.dumps(fs))//1024,'KB')
