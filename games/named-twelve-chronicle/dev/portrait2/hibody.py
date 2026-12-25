# 戦闘の全身を3倍の細かさで描く試し。骨組みと動きは body.py のまま、顔は採用した立ち絵を使う
import sys,math,re;sys.path[:0]=['/home/claude/work/art2','/home/claude/work/ai']
import numpy as np,cv2
import body as B0, parts
from face import Face,F as FF,K as BK
from PIL import Image
Q=3;L=(20,10,20);hexc=B0.hexc;W,H=B0.W_*Q,B0.H_*Q
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def sh(m,dx,dy):return cv2.warpAffine(m.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(W,H))>0
class HA:
    W,H=W,H
    def __init__(s,*k):s.a=np.zeros((H,W,4),np.uint8);s.fit=lambda p:p
    def pts(s,p,curve,closed=True):return np.array([[x*Q+1,y*Q+1] for x,y in (B0.spline(p,closed,8) if curve else [q[:2] for q in p])])
    def mask(s,p,curve=True):
        im=np.zeros((H,W),np.uint8);cv2.fillPoly(im,[np.round(s.pts(p,curve)*16).astype(np.int32)],1,shift=4);return im>0
    def put(s,m,c):s.a[m]=(*(hexc(c) if isinstance(c,str) else c),255)
    def part(s,p,ramp,shades=(),line=None,curve=True,inside=None,outer=True):
        m=s.mask(p,curve) if not isinstance(p,np.ndarray) else p
        if not isinstance(p,np.ndarray):m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,EL(5))>0 if m.sum()>300 else m # 角を少し丸める
        if line:s.put((cv2.dilate(m.astype(np.uint8),EL(5))>0)&~m,L)
        R=[c if c else ramp[-1] for c in ramp];b=R[2] if len(R)>2 else R[0];s.put(m,b)
        if len(R)==5:
            d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,3);t=min(8,max(3,d.max()*.55))
            for i,q in shades:
                if i==3:s.put(s.mask(q)&m&(d>2),R[3])
            for i,q in shades:
                if i==1:s.put(s.mask(q)&m,R[1])
            s.put(m&~sh(m,-t*.75,-t),R[1])                      # 右下のかげ
            i_=cv2.erode(m.astype(np.uint8),EL(3))>0
            s.put(i_&~sh(i_,t*.3,t*.42)&sh(m,-t,-t),R[3])        # 左上の光
            if d.max()>9:s.put(i_&~sh(i_,1,2)&sh(m,-t*2,-t),R[4])
        return m
    def line(s,p,c,curve=True,inside=None,w=1):
        q=np.round(s.pts(p,curve,False)*16).astype(np.int32);im=np.zeros((H,W),np.uint8);cv2.polylines(im,[q],False,1,max(2,round(w*Q*.8)),8,4);s.put(im>0,c)
    def bmp(s,x,y,rows,pal,flip=False):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch in pal:s.a[int((y+j)*Q):int((y+j+1)*Q),int((x+i)*Q):int((x+i+1)*Q)]=(*hexc(pal[ch]),255)
# 頭だけを残す形（立ち絵の座標）。服・首・持ち物は切り落とす
KEEP={'toma':[(0,0),(354,0),(354,232),(300,236),(262,238),(247,262),(222,287),(196,300),(166,303),(136,295),(110,272),(92,246),(80,226),(60,190),(0,190)],
'mio':[(0,0),(340,0),(340,205),(300,218),(285,240),(262,280),(240,280),(225,265),(205,286),(185,294),(165,296),(145,293),(125,283),(108,264),(92,282),(68,276),(45,240),(56,205),(56,140),(0,100)],
'moN':[(0,0),(322,0),(322,160),(285,165),(285,240),(262,262),(240,268),(212,268),(190,280),(165,283),(140,281),(112,264),(85,274),(60,262),(40,230),(45,160),(0,160)],
'teB':[(0,0),(240,0),(252,38),(290,32),(292,80),(298,120),(296,165),(286,195),(282,215),(265,242),(240,240),(225,243),(205,264),(180,277),(152,281),(125,276),(100,257),(85,240),(50,247),(10,227),(10,190),(35,180),(0,150)],
'aoi':[(0,0),(330,0),(330,345),(250,345),(246,262),(222,262),(205,273),(178,286),(160,289),(145,286),(125,276),(100,262),(82,255),(80,290),(74,345),(0,345)],
'shion':[(0,0),(215,0),(236,22),(258,42),(276,72),(280,125),(270,130),(268,248),(250,270),(228,262),(205,280),(180,290),(155,290),(125,280),(100,268),(98,300),(80,330),(60,350),(0,350)],
'giN':[(0,0),(338,0),(338,367),(288,367),(288,330),(280,300),(264,268),(252,246),(240,250),(232,262),(206,287),(170,296),(135,291),(106,266),(94,246),(86,244),(72,270),(58,300),(48,335),(48,367),(0,367)]}
SRC=dict(rin='moN',giga='giN')
# 小さく出すと目が負けるので広げる（横・縦）。もともと大きい人はひかえめに、めがねの人はそのまま
EYES=dict(toma=(1.1,1.35),mio=(1.06,1.2),moN=(1.1,1.35),teB=(1.06,1.2),aoi=(1.06,1.2),shion=(1,1),giN=(1.08,1.3))
FACE=dict(toma='nagg',mio='kkgq',moN='naan',teB='nagg',aoi='nnqq',shion='naan',giN='naga') # ふだん・本気・声・口を開ける
def hurt(k):
    s=Face(k);s.nobrow();s.nomouth();s.noeyes()
    for i,(x0,y0,x1,y1) in enumerate(s.f['e']):
        g=1 if i==0 else -1;cx,cy=(x0+x1)/2,(y0+y1)/2;s.line([(cx-g*17,cy-14),(cx+g*13,cy+1),(cx-g*17,cy+14)],BK,6)
    s.brows(12 if s.f['bt']<9 else 6,-2);s.mouth('bite');s.flat();return s.a
def soft(k): # 口を閉じてほほえむ
    s=Face(k);s.nomouth();s.mouth('smile');s.flat();return s.a
from face import make
CA={}
def headpic(id,f):
    if (id,f) in CA:return CA[id,f]
    k=SRC.get(id,id);e='x' if f in 'xy' else dict(h='s',j='k',w='q').get(f) or FACE[k][dict(n=0,k=1,a=2,o=3).get(f,0)];a=(hurt(k) if e=='x' else soft(k) if e=='k' else make(k,e)).copy();h,w=a.shape[:2]
    if k=='mio': # 耳の筆は、弓の先に見えるので消して髪にする
        d=a.copy();cv2.fillPoly(d,[np.array([(50,140),(70,150),(92,180),(94,206),(72,212),(50,205)],np.int32)],(222,86,18,255));cv2.polylines(d,[np.array([(58,140),(57,165),(58,190),(62,215)],np.int32)],False,(*L,255),7);hair=(np.abs(a[...,:3].astype(int)-np.array((215,80,15))).sum(2)<110);q=hair[...,None];a=np.where(q&(np.arange(w)[None,:,None]>62),a,d).astype(np.uint8)
    if k=='giN':r_=a[...,:3].astype(int);red=(r_[...,0]>110)&(r_[...,1]<110)&(r_[...,2]<100);yy_,xx_=np.mgrid[0:h,0:w];a[cv2.dilate((red&(yy_>205)&((xx_<84)|(xx_>256))).astype(np.uint8),EL(5))>0]=0;a[(yy_>296)&(xx_>50)&(xx_<290)]=0;a[~np.load('/home/claude/work/ai/giN_head.npy')[:h,:w]]=0;n_,lb,st,_=cv2.connectedComponentsWithStats((a[...,3]>0).astype(np.uint8));a[lb!=1+np.argmax(st[1:,4])]=0 # 髪のまわりの外套を落とす
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(KEEP[k],np.int32)],1);cut=(cv2.dilate(((m==0)&(a[...,3]>0)&(a[...,:3].astype(int).sum(2)>110)).astype(np.uint8),EL(9))>0)&(m>0)&(a[...,3]>0);a[m==0]=0;a[cut]=(*L,255) # 切った所には線を引く
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);E=FF[k]['e'];cx,cy=FF[k]['m'][0],(E[0][1]+E[0][3])/2+15
    # 顔の中身を、進む向きへ少し寄せる（正面の絵を、ななめ前に見せる）
    S_=16 if k=='shion' else 20;g=np.exp(-(((xx-cx)/62)**2+((yy-cy)/60)**2)**1.6);a=cv2.remap(a,xx+S_*g,yy,cv2.INTER_NEAREST)
    if EYES[k]!=(1,1):
        mx,my=xx.copy(),yy.copy()
        for x0,y0,x1,y1 in E:
            ex,ey=(x0+x1)/2-17,(y0+y1)/2+2;rx,ry=(x1-x0)/2+13,(y1-y0)/2+20;d=np.sqrt(((xx-ex)/rx)**2+((yy-ey)/ry)**2);t=np.clip((1.12-d)/.34,0,1);t=t*t*(3-2*t);mx-=(xx-ex)*(1-1/EYES[k][0])*t;my-=(yy-ey)*(1-1/EYES[k][1])*t
        a=cv2.remap(a,mx,my,cv2.INTER_LINEAR)
    CA[id,f]=(a[:,::-1].copy(),w-cx-5,cy);return CA[id,f]
HSZ=.445
HP=dict(toma=(1,0),mio=(1.02,1.2),rin=(1.04,2.6),teB=(1.13,2.6),aoi=(1.02,1),shion=(1.04,2.2),giga=(1.1,3.4)) # 頭の大きさと、下げる量
def head(F,c,a,face,w,id='toma',*k,**o):
    p,ax,ay=headpic(id,face);p=p.astype(np.float32);al=p[...,3:]/255;p[...,:3]*=al
    z,dy=HP[id];c=(c[0],c[1]+dy);M=cv2.getRotationMatrix2D((ax,ay),-a,HSZ*z);M[0,2]+=c[0]*Q+3-ax;M[1,2]+=c[1]*Q+6-ay
    # 縮める前にならして、線がちぎれないようにする
    p=cv2.GaussianBlur(p,(0,0),.72);r=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_LINEAR);m=r[...,3]>118;r[...,:3]=np.where(m[...,None],r[...,:3]/np.maximum(r[...,3:]/255,.01),0);A=F.A
    r=np.clip(r,0,255);bl=cv2.GaussianBlur(r[...,:3],(0,0),1);r[...,:3]=np.clip(r[...,:3]*1.7-bl*.7,0,255);A.a[m,:3]=r[m,:3].astype(np.uint8);A.a[m,3]=255
def sleeve(F,o,a,b,R,S,al,tm=None,front=0):
    P2=B0.P2 if hasattr(B0,'P2') else lambda c,a,l:(c[0]+math.sin(math.radians(a))*l,c[1]+math.cos(math.radians(a))*l)
    A=F.A;e=P2(o,a,al);h=P2(e,b,al);T=HA()
    # 肩・ひじ・手首をなめらかな曲線で結び、手首へ細くなる1本の形
    C=np.array(B0.spline([o,((o[0]+e[0])/2,(o[1]+e[1])/2),e,((e[0]+h[0])/2,(e[1]+h[1])/2),h],False,10));n=len(C);im=np.zeros((H,W),np.uint8)
    for i,(x,y) in enumerate(C):cv2.circle(im,(round((x*Q+1)*16),round((y*Q+1)*16)),round((5.1-1.35*i/(n-1))*Q*16),1,-1,shift=4)
    m=im>0;T.part(m,R,[],L)
    d=np.array(h)-np.array(e);d=d/np.hypot(*d);px=np.array([-d[1],d[0]]);w=np.array(h)-d*2.2
    T.line([tuple(w-px*3.3),tuple(w+d*.5),tuple(w+px*3.3)],R[1],curve=True,w=1)       # 袖口は、黒でなく服の影の色
    F2=G['Fig'].__new__(G['Fig']);F2.A=T;F2.ball(h,4,S)
    t=T.a[...,3]>0;dark=lambda q:q[...,:3].astype(int).sum(2)<70
    if tm is None:A.a[t]=T.a[t];return
    if front: # 胴の手前にある腕：胴に重なる所のふちだけ、服の影の色に
        q=t&tm&dark(T.a)&(cv2.dilate(m.astype(np.uint8),EL(7))>0);T.a[q,:3]=hexc(R[1]) if isinstance(R[1],str) else R[1];A.a[t]=T.a[t];return
    k=t&~tm;A.a[k]=T.a[k]
    q=tm&dark(A.a)&(cv2.dilate((m&~tm).astype(np.uint8),EL(5))>0)&(cv2.dilate(m.astype(np.uint8),EL(3))>0);A.a[q,:3]=hexc(R[1]) if isinstance(R[1],str) else R[1]
def contour(A):
    m=A.a[...,3]>0;A.put((cv2.dilate(m.astype(np.uint8),EL(3))>0)&~m,L)
src=open('/home/claude/work/art2/body.py').read();src=src[:src.index("if __name__==")]
src=src.replace("np.mgrid[0:H_,0:W_]","np.mgrid[0:H_*3,0:W_*3]/3").replace("center=(OX,OY-20),resample=0,translate=(g('fx',0),g('fy',0))","center=(OX*3,OY*3-60),resample=0,translate=(g('fx',0)*3,g('fy',0)*3)")
def rep(a,b):
    global src
    assert src.count(a)==1,(src.count(a),a);src=src.replace(a,b)
# 上げる腕（up＝n手前・f奥）：肩から手首までを1本の袖として描く。ひじに線を入れず、胴とのつなぎ目は服の影の色にする（持ち主の指摘）
rep("    arm(sf,*p['af'],1);leg(*p['lf'],1);leg(*p['ln'],0)\n","""    up=g('up','')
    if 'n' in up:sn=(chest[0]-8.2,chest[1]+2.6)
    if 'f' in up:sf=(chest[0]+9,chest[1]+2.6)
    if 'f' not in up:
        if g('soft'):sleeve(F,sf,*p['af'],[AR[0],AR[1],AR[1],AR[2],AR[2]],dk(S),AL)
        else:arm(sf,*p['af'],1)
    leg(*p['lf'],1);leg(*p['ln'],0)
    A.t0=A.a.copy()
""")
rep("    cx,cy=hd\n","    A.h0=A.a.copy()\n    cx,cy=hd\n")
rep("    head(F,hd,","    A.tm=(A.a!=A.t0).any(2)\n    head(F,hd,")
rep("    e=P2(sn,p['an'][0],7.5);","    A.tm|=(A.a!=A.h0).any(2)\n    e=P2(sn,p['an'][0],7.5);")
rep("    arm(sn,*p['an'],0)\n","""    if 'n' in up:sleeve(F,sn,*p['an'],AR,S,AL,A.tm)
    elif g('soft'):sleeve(F,sn,*p['an'],AR,S,AL,A.tm,1)
    else:arm(sn,*p['an'],0)
    if 'f' in up:sleeve(F,sf,*p['af'],AR,S,AL,A.tm)
""")
src=src.replace(',7.5)',',AL)').replace("def fig(id,p):\n","def fig(id,p):\n    global AL;AL=p.get('al',7.5)\n")
G={'__name__':'hi'};exec(src,G);G.update(Art=HA,head=head,contour=contour,L=L,sleeve=sleeve)
for v in G['SPEC'].values():v.update(glass=0,lid=0,scar=0,tape2=0,cord=0);v['my']=v.get('my') or .01 # 顔の飾りは立ち絵にある
fig=G['fig']
# 勝った時の喜び方（その人らしく）。0しゃがむ 1とぶ 2・3決めの形
_I=G['I'];Wn=lambda **o:dict(_I,**o);J=dict(y=0,lean=0,lf=(44,-34),ln=(-28,-76),face='w',wind=4);T2=dict(lean=0,lf=(20,2),ln=(-20,-8))
WIN=dict(
 toma=[Wn(y=7,lean=10,face='h'),Wn(**J,up='nf',al=9,an=(-122,-150),af=(122,150),sw=-8),Wn(**T2,y=1,up='nf',al=9,an=(-116,-150),af=(108,152),sw=-8,face='h',wind=1),Wn(**T2,y=2,up='nf',al=9,an=(-118,-154),af=(106,160),sw=-6,face='h',wind=3)],
 teB=[Wn(y=8,lean=12,face='w',sw=-104,an=(-34,-24)),Wn(**J,up='nf',al=9,an=(-122,-148),af=(120,146),sw=-10),Wn(**dict(T2,lf=(34,4),ln=(-32,-16)),y=3,up='nf',al=9.5,an=(-116,-146),af=(118,122),sw=-12,face='w',wind=1),Wn(**dict(T2,lf=(34,4),ln=(-32,-16)),y=4,up='nf',al=9.5,an=(-118,-149),af=(121,126),sw=-10,face='w',wind=3)],
 mio=[Wn(y=7,lean=8,an=(-50,-20),af=(40,50),hold=0,face='h'),Wn(**J,up='nf',al=9.5,an=(-124,-148),af=(124,148),hold=0),Wn(**T2,y=1,up='nf',al=9.5,an=(-112,-136),af=(112,136),hold=0,face='h'),Wn(**T2,y=1,up='nf',al=9.5,an=(-126,-158),af=(126,158),hold=0,face='h',wind=1)],
 rin=[Wn(y=4,lean=2,sw=-14,an=(-36,-10),af=(40,100),face='j'),Wn(y=0,lean=0,lf=(20,-10),ln=(-14,-30),sw=-12,an=(-36,-10),up='f',af=(70,158),al=8,face='h',wind=2),Wn(**dict(T2,lf=(14,2),ln=(-14,-4)),y=1,sw=-14,an=(-36,-10),up='f',af=(62,154),al=8,face='h'),Wn(**dict(T2,lf=(14,2),ln=(-14,-4)),y=2,sw=-14,an=(-36,-10),up='f',af=(58,150),al=8,face='h',wind=1)],
 aoi=[Wn(y=6,lean=8,an=(-60,-20),af=(40,60),hold=0,face='h'),Wn(**J,up='nf',al=10,an=(-112,-138),af=(112,138),hold=0),Wn(**T2,y=1,up='nf',al=10,an=(-108,-122),af=(60,40),hold=0,face='w'),Wn(**T2,y=1,up='nf',al=10,an=(-110,-156),af=(60,40),hold=0,face='w',wind=1)],
 shion=[Wn(y=3,lean=4,sw=-14,an=(-36,-10),af=(40,60),face='h'),Wn(y=1,lean=0,lf=(18,0),ln=(-14,-16),sw=-8,up='n',al=9,an=(-112,-140),af=(24,40),face='h',wind=1),Wn(**dict(T2,lf=(14,2),ln=(-14,-4)),y=1,sw=-10,up='n',al=8.5,an=(-96,-140),af=(24,40),face='h'),Wn(**dict(T2,lf=(14,2),ln=(-14,-4)),y=2,sw=-9,up='n',al=8.5,an=(-92,-137),af=(22,36),face='h',wind=1)])
for v in WIN.values():
    for q in v:q['soft']=1
_p=G['poses']
def poses(k):
    P=_p(k)
    # 振りかぶりや必殺技で高く上げた腕も、肩から生えるようにする
    if FIXUP and G['SPEC'][k]['wp']:
        bow=G['SPEC'][k]['wp']=='bow'
        def up(q):
            u=('n' if q['an'][0]<=-100 and not q.get('pull') else '')+('f' if q['af'][0]>=100 and not bow else '')
            if 'n' in u and 'f' in u:q=dict(q,an=(-116,q['an'][1]+18),af=(116,q['af'][1]-24),al=8.8) # 両手を上げる時は外へ開く。顔にかぶせない
            return dict(q,up=u) if u else q
        P={n:[up(q) for q in v] for n,v in P.items()}
    if k in WIN:P=dict(P,win=WIN[k])
    return P
FIXUP=1
# 魔物：形と動きは mon.py のまま。点で打っていた目は、なめらかな形にする
ms=open('/home/claude/work/art2/mon.py').read();ms=ms[:ms.index("if __name__==")].replace("from body import *","").replace("center=(OX,OY-20),resample=0,translate=(p.get('fx',0),p.get('fy',0))","center=(OX*3,OY*3-60),resample=0,translate=(p.get('fx',0)*3,p.get('fy',0)*3)").replace("A.a[int(o[1])-2,int(o[0])+1]=(255,255,255,255)","A.part([(o[0]-3,o[1]-3),(o[0],o[1]-4),(o[0]-1,o[1]-1.5),(o[0]-3,o[1]-.5)],['','','#ffffff'])")
exec(ms,G)
def dots(A,T,pts,col):
    X=[p[0] for p in pts];Y=[p[1] for p in pts];w=max(X)-min(X)+1;h=max(Y)-min(Y)+1
    if len(pts)>=6 and abs(w*h-len(pts))<.1: # 四角く打っていた瞳や鼻の穴は、丸くする
        cx,cy=min(X)+w/2-.5,min(Y)+h/2-.5;A.put(A.mask([T(cx+w*.62*math.cos(a),cy+h*.58*math.sin(a)) for a in np.arange(0,6.2,.4)],False),col);return
    for x,y in pts:A.put(A.mask([T(x-.5,y-.5),T(x+.54,y-.5),T(x+.54,y+.54),T(x-.5,y+.54)],False),col)
def eyeR(A,T,x,y,w,h,white,iris,shut=0,ang=1):
    P=lambda *v:[T(*q) for q in v]
    if shut:A.line(P((x-.5,y),(x+w*.6,y+h*.5),(x-.5,y+h)),L,curve=False,w=1.5);return
    t=ang*3;e=P((x-.5,y-.5),(x+w-.5,y+t-.5),(x+w-.8,y+h*.75),(x+w*.5,y+h+.2),(x+.3,y+h*.8));A.part(e,['','',white],[],L,curve=False);m=A.mask(e,False);c=x+w-2.6;r=1.9 if w>5 else 1.05
    if iris:A.put(A.mask([T(c+2.3*math.cos(a),y+h*.55+3*math.sin(a)) for a in np.arange(0,6.2,.5)],False)&m,iris);r=1.35
    A.put(A.mask([T(c+r*math.cos(a),y+h*.55+r*1.5*math.sin(a)) for a in np.arange(0,6.2,.5)],False)&m,L);A.put(A.mask(box3(T,c-1.2,y+h*.35,1.1),False)&m,'#ffffff');A.line(P((x-1.4,y-1.2),(x+w,y+t-1)),L,curve=False,w=1.8)
def box3(T,x,y,s):return[T(x,y),T(x+s,y),T(x+s,y+s),T(x,y+s)]
G.update(dots=dots,eyeR=eyeR);MON=G['sets']()
if __name__=='__main__':
    which=sys.argv[1] if len(sys.argv)>1 else 'p'
    if which=='m':R=[(k,f,P,[('idle',0),('atk',1),('wind',0),('hit',0),('stun',0),('run',1)]) for k,(f,P) in MON.items()]
    else:R=[(k,(lambda q,k=k:fig(k,q)),poses(k),[('win',i) for i in range(4)]) for k in which.split(',')]
    S=Image.new('RGB',(max(len(r[3]) for r in R)*300,len(R)*330),'#8c7c9c')
    for j,(k,f,P,c) in enumerate(R):
        for i,(a,n) in enumerate(c):
            if a in P:im=Image.fromarray(f(P[a][min(n,len(P[a])-1)]).a,'RGBA').crop((120,15,440,360) if which!='m' else (70,15,440,360));im.thumbnail((300,330));S.paste(im,(i*300,j*330),im)
    S.save('/tmp/z.png')
