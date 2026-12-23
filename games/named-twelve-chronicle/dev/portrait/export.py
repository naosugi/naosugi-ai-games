# 立ち絵を書き出す。ふつうの顔は1枚の画像、ほかの表情は変わる所だけの小さな画像にして軽くする
import base64,io,json,numpy as np
from cast import *
def png(a):
    im=Image.fromarray(a,'RGBA');b=io.BytesIO();q=im.quantize(colors=64,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
    # 色数は少ないので、正確な色のまま番号に置きかえる
    cols=sorted({tuple(c) for c in a.reshape(-1,4)});idx={c:i for i,c in enumerate(cols)};assert len(cols)<=256
    p=Image.new('P',im.size);p.putdata([idx[tuple(c)] for c in a.reshape(-1,4)]);p.putpalette([v for c in cols for v in c[:3]]);tr=bytes([c[3] for c in cols]);p.save(b,'PNG',transparency=tr,optimize=True);return base64.b64encode(b.getvalue()).decode()
ALL='nswdao';out={}
for id,(fn,sp) in CAST.items():
    base=draw(id,'n').a.copy();base[base[...,3]==0]=0;o={'n':png(base)}
    main=id in('toma','mio','rin','kai','shion','aoi','gald','elza','mira','nico','dad')
    for e in ALL[1:]:
        if not main and e not in sp.get('exp',{}):continue
        v=draw(id,e).a.copy();v[v[...,3]==0]=0;d=(v!=base).any(2)
        if not d.any():continue
        ys,xs=np.where(d);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;o[e]=[int(x0),int(y0),png(v[y0:y1,x0:x1])]
    out[id]=o
from foes import FOE,F
fs={}
for k in FOE:
    a=F(k).a.copy();a[a[...,3]==0]=0;fs[k]=png(a)
open('foes.json','w').write(json.dumps(fs,separators=(',',':')))
s=json.dumps(out,separators=(',',':'));open('faces.json','w').write(s);print(len(out),'人',len(s)//1024,'KB')
