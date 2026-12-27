# 背景の時刻ちがい（_d 昼、_e 夕方、_n 夜、_s 雪の昼）を、元の絵から作る：python3 times.py （dev/year1 で）
# 背景は場所の名前だけで決まり、「市場。夜」も昼の絵だった（持ち主 2026-12-27「屋根の上だと夜なのに降りると昼になってる」）
from PIL import Image
import numpy as np,os
from collections import deque
D=os.path.dirname(os.path.abspath(__file__))+'/../bg/';rd=lambda n:np.asarray(Image.open(D+n+'.webp').convert('RGB')).astype(float)
def sv(n,a,q=0):Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+n+'.webp',**(dict(quality=q,method=6) if q else dict(lossless=True,method=6)));print(n,os.path.getsize(D+n+'.webp'))
def grad(H,W,st):
    y=np.linspace(0,1,H);return np.stack([np.interp(y,[s[0] for s in st],[s[1][c] for s in st]) for c in range(3)],-1)[:,None,:].repeat(W,1)
def sky(a,ok): # 上の端からつながっている、空と雲の所
    H,W,_=a.shape;m=np.zeros((H,W),bool);q=deque((0,x) for x in range(W) if ok(a[0,x]));
    for y,x in q:m[y,x]=1
    while q:
        y,x=q.popleft()
        for v,u in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
            if 0<=v<H and 0<=u<W and not m[v,u] and ok(a[v,u]):m[v,u]=1;q.append((v,u))
    return m
blue=lambda p:p[2]>185 and p[2]>=p[0]-14 and p[1]>165 # 空の青と、白い雲
dith=lambda H,W:((np.indices((H,W)).sum(0)%2)*2-1)[...,None]*2.2
DUSK=[(0,(86,64,140)),(.35,(178,96,140)),(.62,(246,150,104)),(1,(255,214,140))];NIGHT=[(0,(20,20,58)),(.5,(44,34,86)),(1,(86,52,104))]
def out(n,sk,lamp=None):
    a=rd(n);H,W,_=a.shape;m=sky(a,blue);hz=max(np.where(m.any(1))[0])+1;L=a.mean(-1,keepdims=True)
    cl=m&(a.min(-1)>214)
    # 夕方
    g=np.zeros_like(a);g[:hz]=grad(hz,W,DUSK);g+=dith(H,W)
    e=a*np.array([.93,.68,.70])*.92+np.array([18,0,10]);e=np.where(m[...,None],np.where(cl[...,None],g*.72+np.array([255,170,140])*.28,g),e)
    # 夜
    g=np.zeros_like(a);g[:hz]=grad(hz,W,NIGHT);g+=dith(H,W)
    k=a*np.array([.34,.31,.52])+np.array([8,6,22]);k=np.where(m[...,None],np.where(cl[...,None],g*.8+np.array([110,90,150])*.2,g),k)
    r=np.random.RandomState(5)
    for _ in range(46):
        y,x=r.randint(3,int(hz*.72)),r.randint(2,W-2)
        if m[y,x]:k[y,x]=(214,206,240) if r.rand()<.6 else (150,140,196)
    if lamp:
        w=lamp(a)&~m;r=np.random.RandomState(9);seen=np.zeros((H,W),bool)
        for y,x in zip(*np.where(w)):
            if seen[y,x]:continue
            q=deque([(y,x)]);seen[y,x]=1;P=[]
            while q:
                v,u=q.popleft();P.append((v,u))
                for b,c in((v+1,u),(v-1,u),(v,u+1),(v,u-1),(v+2,u),(v,u+2),(v-2,u),(v,u-2)):
                    if 0<=b<H and 0<=c<W and w[b,c] and not seen[b,c]:seen[b,c]=1;q.append((b,c))
            if len(P)<8 or len(P)>400:continue
            on=r.rand()<.62
            for v,u in P:
                k[v,u]=(255,212,120) if on else (52,46,88)
                if on or r.rand()<.0:e[v,u]=(255,214,130)
    sv(n+'_e',e);sv(n+'_n',k)
win=lambda a:(abs(a[...,0]-165)<40)&(a[...,2]-a[...,0]>30)&(a[...,2]>170)
out('market',1,win);out('street',1,win);out('field',1);out('forest',1) if 0 else None;out('yard',1)
# 屋内：窓の外と、部屋の明るさ
def room(n,box,e=1):
    a=rd(n);H,W,_=a.shape;x0,y0,x1,y1=box;k=a*np.array([.52,.42,.50])+np.array([10,4,16])
    yy,xx=np.indices((H,W));
    for cx,cy in((W*.5,H*.16),(W*.22,H*.3)):
        d=np.hypot((xx-cx)/1.5,yy-cy)/95;g=np.clip(1-d,0,1)[...,None];k+=a*g*np.array([.42,.30,.10])*.75
    p=a[y0:y1,x0:x1];gl=(p[...,0]>215)&(p[...,2]>170)
    q=k[y0:y1,x0:x1];q[gl]=(34,34,82);k[y0:y1,x0:x1]=q;sv(n+'_n',k,88)
    if e:
        z=a*np.array([.96,.76,.66])+np.array([10,0,0]);q=z[y0:y1,x0:x1];q[gl]=(255,170,110);z[y0:y1,x0:x1]=q;sv(n+'_e',z)
room('guild',(300,25,400,125));room('office',(290,25,390,115));room('shop',(0,0,1,1))
# 砦：元の絵が夕方。昼と夜を足す
a=rd('fort');H,W,_=a.shape;hz=int(H*.70);R,G,B=a[...,0],a[...,1],a[...,2]
st=(R-G<24)&(R-B>6)&(R-B<70)&(R>120);from_=np.zeros((H,W),bool);from_[:hz]=~st[:hz]
# 点々の抜けをならす：まわり9つの多数決
P=np.pad(from_.astype(int),1,mode='edge');c=sum(P[1+i:H+1+i,1+j:W+1+j] for i in(-1,0,1) for j in(-1,0,1));pil=c>=5
def fort(n,st_,mul,add,star=0):
    g=np.zeros_like(a);g[:hz]=grad(hz,W,st_);g+=dith(H,W);flat=np.where(st[...,None],a,np.array([184,174,146.]))
    k=np.where(pil[...,None],g,np.where((np.arange(H)[:,None,None]<hz),flat,a)*np.array(mul)+np.array(add));r=np.random.RandomState(3)
    for _ in range(star):
        y,x=r.randint(3,int(hz*.7)),r.randint(2,W-2)
        if pil[y,x]:k[y,x]=(214,206,240)
    sv(n,k)
fort('fort_d',[(0,(108,182,236)),(1,(206,236,250))],[1.02,1.04,1.1],[0,0,0]);fort('fort_n',NIGHT,[.32,.31,.50],[6,6,22],60)
# 師匠の小屋の丘：元は夕日。夜を足す（日はしずんだ後）
a=rd('ending');H,W,_=a.shape;R,G,B=a[...,0],a[...,1],a[...,2];land=((G>R+6)&(G>B))|(a.mean(-1)<88);hz=np.where((~land).any(1))[0].max()+1
g=np.zeros_like(a);g[:hz]=grad(hz,W,NIGHT);g+=dith(H,W);k=np.where(land[...,None],a*np.array([.42,.40,.62])+np.array([4,4,18]),g);r=np.random.RandomState(8)
for _ in range(70):
    y,x=r.randint(3,int(hz*.7)),r.randint(2,W-2)
    if not land[y,x]:k[y,x]=(214,206,240)
sv('ending_n',k)
# 雪の昼：空は明るい灰色、屋根と地面が白い
def snow(n,roof=0):
    a=rd(n);H,W,_=a.shape;m=sky(a,blue);hz=np.where(m.any(1))[0].max()+1;g=np.zeros_like(a);g[:hz]=grad(hz,W,[(0,(164,178,204)),(1,(222,228,240))]);g+=dith(H,W)*.6
    L=a.mean(-1,keepdims=True);k=a*.62+L*.2+np.array([26,32,48]);cl=m&(a.min(-1)>214);k=np.where(m[...,None],np.where(cl[...,None],g*.6+np.array([236,240,248])*.4,g),k)
    if roof:
        gy=int(H*.76);d=(L[gy:]/L[gy:].max());k[gy:]=np.array([226,232,246])*d**.35
        for x in range(W): # 空と屋根のさかい目に、雪をのせる
            y=np.where(~m[:,x])[0][0];k[y:y+7+(x*7%5==0),x]=(246,249,255);k[y+7,x]=(196,208,232)
    else:
        gn=(a[...,1]>a[...,0]+12)&~m;k[gn]=(np.array([232,238,250])*(L[gn]/200)**.45);pt=~gn&~m;k[pt]=np.array([206,212,230])*(L[pt]/190)**.3
    r=np.random.RandomState(4)
    for _ in range(170):
        y,x=r.randint(0,H-2),r.randint(0,W-2);z=1+(r.rand()<.35);k[y:y+z,x:x+z]=(255,255,255)
    sv(n+'_s',k)
snow('street',1);snow('field')
# 宿の部屋：元の絵が夜。昼は、同じ部屋を明るい色で描く（ろうそくは消えている）
from PIL import ImageDraw
k=grad(238,422,[(0,(236,216,186)),(1,(206,180,146))])+dith(238,422)*.8;k[169:]=grad(69,422,[(0,(176,136,98)),(1,(150,112,80))])+dith(69,422)*.6
im=Image.fromarray(np.clip(k,0,255).astype('uint8'));d=ImageDraw.Draw(im);d.rectangle((0,167,422,169),fill=(140,100,72))
d.rectangle((256,28,362,134),fill=(122,84,58));w=np.asarray(im).astype(float).copy();w[34:128,262:356]=grad(94,94,[(0,(120,190,238)),(1,(214,238,248))]);im=Image.fromarray(w.astype('uint8'));d=ImageDraw.Draw(im)
d.ellipse((268,92,300,106),fill=(246,250,255));d.ellipse((284,86,318,104),fill=(246,250,255));d.rectangle((262,79,356,83),fill=(122,84,58));d.rectangle((307,34,311,128),fill=(122,84,58));d.rectangle((252,132,366,137),fill=(146,104,74))
d.rounded_rectangle((31,138,216,198),6,fill=(112,76,52));d.rounded_rectangle((36,124,211,177),7,fill=(124,158,214));d.line((78,137,140,132,205,139),fill=(92,124,184),width=2);d.rounded_rectangle((42,116,94,140),9,fill=(250,250,255))
d.rectangle((238,160,283,164),fill=(140,98,66));d.rectangle((246,164,250,200),fill=(118,80,54));d.rectangle((270,164,274,200),fill=(118,80,54));d.rectangle((256,142,263,160),fill=(248,242,226));d.line((259,139,259,142),fill=(80,60,50),width=1)
im.save(D+'inn_d.webp',lossless=True,method=6);print('inn_d',os.path.getsize(D+'inn_d.webp'))
# 焼けた市場の夜：残り火だけ明るい
a=rd('burnt');hot=((a[...,0]>200)&(a[...,2]<140))[...,None];sv('burnt_n',np.where(hot,a,a*np.array([.42,.36,.60])+np.array([4,2,16])))
