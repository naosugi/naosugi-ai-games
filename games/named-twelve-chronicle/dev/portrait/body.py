# 戦闘用の全身。約3頭身。顔も体も、同じ斜め前（右）を向く。骨組みに角度をわたして、同じ絵柄のまま動きを作る
from parts import *
W_,H_=184,120;OX,OY=92,110
def P2(p,a,l):r=math.radians(a);return(p[0]+math.sin(r)*l,p[1]+math.cos(r)*l) # 0が真下、＋が前（右）
def rot(pts,c,a):
    r=math.radians(a);C,S=math.cos(r),math.sin(r);return[(c[0]+x*C-y*S,c[1]+x*S+y*C)+tuple(k) for x,y,*k in pts]
dk=lambda C:[C[0],C[0],C[1],C[2],C[3]]
class Fig:
    def __init__(s):s.A=Art(W_,H_);s.A.fit=lambda p:p
    def limb(s,a,b,wa,wb,C,line=True):
        dx,dy=b[0]-a[0],b[1]-a[1];n=math.hypot(dx,dy) or 1;ux,uy=dx/n,dy/n;px,py=-uy,ux
        cap=lambda c,w,g:[(c[0]+px*w*math.cos(t)+g*ux*w*math.sin(t),c[1]+py*w*math.cos(t)+g*uy*w*math.sin(t)) for t in(0,.6,1.2,1.94,2.54,3.14)]
        pts=cap(b,wb,1)+cap(a,wa,-1)[::-1];m=s.A.part(pts,C,[],L if line else None,curve=False)
        s.A.put(m&~s.A.mask([(x-1.7,y-.8) for x,y in pts],False),C[1]);return m
    def poly(s,pts,C,sh=(),hi=(),curve=True):return s.A.part(pts,C,[(1,q) for q in sh]+[(3,q) for q in hi],L,curve=curve)
    def ball(s,c,r,C):s.poly([(c[0]+r*math.cos(t),c[1]+r*math.sin(t)) for t in np.arange(0,6.2,.7)],C,curve=False)
def sword(F,h,a,ln=42,w=4.2):
    K=CLOTH['steel'];T=lambda p:rot(p,h,a) # aは刃の向き（0が真上、＋が右）
    F.poly(T([(-1.7,-2),(1.7,-2),(1.7,8),(-1.7,8)]),CLOTH['brown'],curve=False)
    F.poly(T([(-w,-6),(w,-6),(w,-ln+7),(0,-ln-1,1),(-w,-ln+7)]),K,[T([(.4,-4),(w+1,-4),(w+1,-ln),(.4,-ln-2)])],[T([(-w,-6),(-w+2,-6),(-w+2,-ln+4),(-w,-ln+6)])],curve=False)
    F.poly(T([(-8,-3),(8,-3),(8,-6.8),(-8,-6.8)]),CLOTH['gold'],curve=False)
HS=.52 # 頭：元の立ち絵（cast）の線を、そのまま縮めて使う。左右を返して、髪が後ろへ流れる向きにする
def head(F,c,a,face,w,id='toma',eye='#3c7ce0',browc=L,tilt=1,skip=70,tape=1,smile=0,my=0,slit=0):
    import cast as K, cast_town, cast4
    A=F.A;fn,sp=K.CAST[id];S=SKIN[sp.get('skin','m')];r=math.radians(a);Co,Si=math.cos(r),math.sin(r)
    def tr(p):
        x,y=(47.5-p[0])*HS,(p[1]-52)*HS;return(c[0]+x*Co-y*Si,c[1]+x*Si+y*Co)
    B=Art(W_,H_);B.a=A.a;B.fit=tr;base=B.part
    def part(pts,*k,**o): # 肩から下の物は描かない。トリケラの耳の筆も、弓の先に見えるので描かない
        if not isinstance(pts,np.ndarray):
            X=[p[0] for p in pts];Y=[p[1] for p in pts]
            if id=='aoi' and max(Y)>95 and max(X)-min(X)>25 or id=='shion' and min(X)>=69 and max(X)>79 and (max(Y)>95 or max(Y)<9):return np.zeros((H_,W_),bool)
        if id=='mio' and not isinstance(pts,np.ndarray) and max(p[0] for p in pts)<28 and min(p[1] for p in pts)>43 and max(p[1] for p in pts)<57:return np.zeros((H_,W_),bool)
        if not isinstance(pts,np.ndarray) and min(p[1] for p in pts)>skip-14 or not isinstance(pts,np.ndarray) and sum(p[1] for p in pts)/len(pts)>skip-6:return np.zeros((H_,W_),bool)
        return base(pts,*k,**o)
    B.part=part;ln=B.line
    hid=lambda pts:max(p[1] for p in pts)>min(skip,86) or id=='shion' and (min(p[0] for p in pts)>=80 or min(p[1] for p in pts)>=43 and max(p[1] for p in pts)<=64)
    B.line=lambda pts,*k,**o:None if hid(pts) else ln(pts,*k,**o)
    B.bmp=lambda *k,**o:None
    g=fn.__globals__;old={k:g[k] for k in('body','neck','feats','badge','sword','cloth','tape') if k in g};no=lambda *a,**k:np.zeros((H_,W_),bool)
    for k in old:g[k]=no
    try:fn(B,sp,'n')
    finally:g.update(old)
    def dot(x,y,col):
        X,Y=c[0]+x*Co-y*Si,c[1]+x*Si+y*Co;X=int(round(X));Y=int(round(Y))
        if 0<=Y<H_ and 0<=X<W_:A.a[Y,X]=(*hexc(col),255)
    closed=face in('x','y')
    if slit and face in('n','k'):
        for x in(-9,5):
            for i,j in((0,3),(1,2),(2,1),(3,1),(4,2),(5,3)):dot(x+i,j,L);dot(x+i,j+1,L)
    elif face in('n','a','k','o'):
        for x,wd in((-9,7),(5,6)): # 手前の目と、奥の目
            for i in range(wd):
                e=(i==0 or i==wd-1)
                for j in range(8):
                    if e and j in(1,7):continue
                    dot(x+i,-2+j,L if j<2 else '#ffffff')
            for j in range(2,8):
                for i in range(4 if wd==7 else 3):
                    if j==7 and i in(0,3):continue
                    dot(x+2+i-(wd==6),-2+j,L if j<5 else eye)
            dot(x+2-(wd==6),0,'#ffffff');dot(x+2-(wd==6),1,'#ffffff')
            if wd==7:dot(x-1,1,L);dot(x-1,0,L)
        k=1 if face in('a','k') else -tilt
        for i in range(7):[dot(-9+i,-6+k*(i-3)*.45+j,browc) for j in(0,1)]
        for i in range(5):[dot(5+i,-6-k*(i-2)*.45+j,browc) for j in(0,1)]
    else:
        for x,m in((-8,1),(3,-1)) if face!='_' or not my or closed else ():
            for i in range(5):
                u=i if m>0 else 4-i;dot(x+i,u*.7-1,L);dot(x+i,u*.7,L);dot(x+i,6-u*.7,L);dot(x+i,5-u*.7,L)
    dot(3,7+my*.6,S[0]);dot(4,7+my*.6,S[0]);_d=dot;dot=lambda a,b,c_:_d(a,b+my,c_)
    if my and face=='a': # 小さめの、声を出す口
        for i in range(6):
            for j in range(4):
                if not(j==3 and i in(0,5)):dot(0+i,8.4+j,L if j in(0,3) or i in(0,5) else '#ffffff' if j==1 else '#c8324a')
        face='_'
    if my and face in('o','x'): # 開けた口は、1ドットずつ決めた形で描く（線で囲むと、ゆがんで見える）
        M=['kkkkkkk','kwwwwwk','krrrrrk','.krprk.','..kkk..'] if face=='o' else ['.kkk.','krrrk','krprk','.kkk.']
        for j,rw in enumerate(M):
            for i,ch in enumerate(rw):
                if ch!='.':dot(i-(1 if face=='o' else 0),7.6+j,dict(k='#5a1a2a',w='#ffffff',r='#c8324a',p='#ff8a8a')[ch])
        face='_'
    if face=='a':
        for i in range(7):
            for j in range(4):dot(0+i,9+j,L if j in(0,3) or i in(0,6) else '#ffffff')
    elif face=='x' and not my:
        for i in range(6):
            for j in range(5):dot(1+i,9+j,'#8a1430' if 0<j<4 and 0<i<5 else L)
    elif face=='y':
        for i in range(6):dot(1+i,10+(i%2),L)
    elif smile and face in('n','k'):
        for i,j in((-1,9),(0,10),(1,11),(2,11),(3,11),(4,11),(5,10),(6,9)):dot(i,j,L)
    elif face not in('o','_'):
        for i in range(4+(face=='k')):dot(1+i,10,L)
    if tape:F.poly([(c[0]+x*Co-y*Si,c[1]+x*Si+y*Co) for x,y in((-12,6),(-7.4,7.6),(-8,10.6),(-12.4,9))],['','','#fff8e0'],curve=False)
PT=ramp('#2a1c1a','#5a4030','#8a6a4c','#b08c68','#d8b890')
SPEC={ # 立ち絵の番号・服の色・武器
 'toma':dict(top='blue',arm='blue',pants=PT,boot='brown',belt=1,scarf=1,wp='sword',eye='#3c7ce0',tape=1,badge='g',skip=66),
 'teB':dict(top='yellow',arm='yellow',pants=PT,boot='brown',belt=1,fang=1,wp='sword',ln=60,wd=7,eye='#f08c18',tilt=-1,browc='#1c4a78',mouth='s',skip=74,tape2=1),
 'mio':dict(top='teal',arm='cream',skirt='teal',apron='cream',boot='brown',wp='bow',eye='#f08c18',tilt=0,browc='#a83a18',mouth='s',collar='cream',my=-2.6,skl=.76),
 'rin':dict(top='black',arm='black',skirt='black',hem='#f4f8ff',boot='black',cape='black',cord=1,braid='navy',wp='staff',eye='#6478a8',tilt=0,browc='#1e2a5e',lid=1,skip=68,my=-1.6),
 'aoi':dict(top='teal',arm='teal',skirt='teal',hem='#ffd84a',boot='brown',wp='bow',eye='#20a868',tilt=0,browc='#8a2048',mouth='s',collar='white',sash=1,my=-2.6,skl=.8,skip=100),
 'shion':dict(top='purple',arm='purple',skirt='purple',hem='#ffd84a',boot='black',wp='staff',crook=1,eye='#8450d8',tilt=0,browc='#5a4a88',collar='white',slit=1,glass=1,my=-.6,skip=96),
 'gald':dict(top='green',arm='green',pants=PT,boot='brown',belt=1,fur=1,wp='sword',ln=50,eye='#6478a8',tilt=0,browc='#30303c',skip=94,sc=1.12,scar=1,nomouth=0),
 'giga':dict(top='black',arm='black',pants=ramp('#12121e','#24263c','#3c4060','#626890','#9aa2c8'),boot='brown',belt=1,mantle='red',wp='sword',ln=54,blade='gold',eye='#e03850',tilt=-1,browc='#1e3414',scar=2,sc=1.12)}
def staff(F,h,a,glow,crook=0):
    T=lambda p:rot(p,h,a)
    if crook: # 布でくるんだ、曲がった長い杖
        F.poly(T([(-2.4,-30),(-3,-40),(1,-47),(8,-47),(11,-41),(8,-37),(6,-41),(3,-41),(2.4,-36),(2.6,22),(-2.4,22)]),CLOTH['black'],curve=False)
        for y in(-28,-16,-4,10):F.A.line(T([(-2.4,y+1.5),(2.6,y-1.5)]),'#f4f8ff',curve=False)
        if glow:F.ball(T([(5,-34)])[0],4.6,['','','#ffffff'])
        return
    F.poly(T([(-1.8,-30),(1.8,-30),(1.8,20),(-1.8,20)]),CLOTH['brown'],curve=False)
    F.poly(T([(-6,-30),(-7,-38),(0,-44,1),(7,-38),(6,-30),(0,-27)]),CLOTH['gold'],curve=False);c=T([(0,-35)])[0];F.ball(c,3.6 if not glow else 5.4,['','','#8cd0ff' if not glow else '#ffffff'])
def bow(F,h,a,pull):
    T=lambda p:rot(p,h,a);pts=T([(-7,-23),(0,-16),(3,-7),(3,7),(0,16),(-7,23)])
    F.A.line(pts,L,w=5);F.A.line([(x,y+1) for x,y in pts],'#d89a58',w=3);F.A.line([(x+1,y+1) for x,y in pts],'#8a5226',w=1)
    st=pull if pull else T([(-7,0)])[0];F.st=[T([(-7,-23)])[0],st,T([(-7,23)])[0]]
    if pull:e=(h[0]+14,h[1]+(h[1]-pull[1])*.35);F.A.line([pull,e],'#fff0cc',curve=False,w=2);F.poly([(e[0]-2,e[1]-3),(e[0]+5,e[1]),(e[0]-2,e[1]+3)],CLOTH['steel'],curve=False)
def fig(id,p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);Z=SPEC[id];z=lambda k,d=0:Z.get(k,d)
    B=CLOTH[z('top')];AR=CLOTH[z('arm')];R=CLOTH['red'];Bo=CLOTH[z('boot')];S=SKIN['t' if id=='gald' else 'p' if id=='rin' else 'm'];T_=z('pants') or Bo;fl=g('wind')
    hip=(OX+g('x'),OY-19+g('y'));ln=g('lean');chest=P2(hip,180-ln,11);ha_=g('ha')+ln*.15;nk=(chest[0]+1.5+ln*.05,chest[1]-5);_r=math.radians(ha_);hd=(nk[0]+math.sin(_r)*15.5+.5+g('hx'),nk[1]-math.cos(_r)*15.5+g('hy'));c,h=chest,hip;q=lambda x,y,o:(o[0]+x,o[1]+y)
    def leg(a,b,far):
        C,BB=(dk(T_),dk(Bo)) if far else (T_,Bo);h=(hip[0]+(5 if far else -4),hip[1]+1);k=P2(h,a,7);f=P2(k,b,7)
        F.limb(h,k,5.6,5,C);F.limb(k,f,5,4.8,BB);r=g('ff' if far else 'fn',0);F.poly(rot([(-5,-3),(3,-4),(9.4,-1),(10.4,4),(-5,4)],f,r),BB,curve=False)
    def arm(sh,a,b,far):
        e=P2(sh,a,7.5);hh=P2(e,b,7.5);cu=CLOTH['brown'] if id in('toma','gald','giga','teB') else AR;F.limb(e,hh,4,3.8,dk(cu) if far else cu);F.limb(sh,e,5,4.6,dk(AR) if far else AR);F.ball(hh,4,dk(S) if far else S);return hh
    if z('mantle'):M_=CLOTH[z('mantle')];F.poly([q(4,-4,c),q(-8,-5,c),q(-17,8+fl,c),q(-24,17+fl,h),q(-15,19-fl,h),q(-8,16+fl,h),q(2,18,h)],M_,[[q(-30,10,c),q(6,4,c),q(4,24,h),q(-30,24,h)]])
    if z('scarf'):
        n=(chest[0]-5,chest[1]-3)
        for d,l in((0,30),(11,22)):
            F.poly([(n[0]+4,n[1]-3),(n[0]-l*.35,n[1]-5+d*.4+fl*.5),(n[0]-l*.7,n[1]-1+d*.6-fl),(n[0]-l,n[1]-6+d+fl,1),(n[0]-l+3,n[1]+3+d+fl),(n[0]-l*.65,n[1]+6+d*.7-fl),(n[0]-l*.3,n[1]+4+d*.4+fl*.5),(n[0]+4,n[1]+5)],R,[[(n[0]-60,n[1]+2+d*.6),(n[0]+6,n[1]+1),(n[0]+6,n[1]+30),(n[0]-60,n[1]+34)]])
    if z('braid'):
        for k in range(4):F.ball((hd[0]-15-k*1.6-fl*.4*k,hd[1]+12+k*6.4),4.6-k*.3,HAIR[z('braid')])
        F.ball((hd[0]-21.6-fl*1.6,hd[1]+37),2.6,R)
    sf=(chest[0]+8,chest[1]+3);sn=(chest[0]-8,chest[1]+3);wp=z('wp');hf=None
    if wp=='bow':
        e=P2(sf,p['af'][0],7.5);hf=P2(e,p['af'][1],7.5);en=P2(sn,p['an'][0],7.5);hn=P2(en,p['an'][1],7.5)
    arm(sf,*p['af'],1);leg(*p['lf'],1);leg(*p['ln'],0)
    sk=z('skirt')
    if sk:
        C=CLOTH[sk];k=(p['lf'][0]-p['ln'][0])*.06;v=z('skl',1);F.poly([q(-8.6,-3,h),q(9.6,-3,h),q(13+k,7*v,h),q(14+k,13.4*v,h),q(6,14.6*v,h),q(-3,13.6*v,h),q(-13-k-fl*.6,14*v,h),q(-11-k,6*v,h)],C,[[q(-20,-4,h),q(-4,-4,h),q(-6,18,h),q(-24,18,h)]],[[q(3,-1,h),q(8,-1,h),q(10,10*v,h),q(5,10*v,h)]],curve=False)
        if z('hem'):A.line([q(-12.6-k-fl*.6,12.4,h),q(-3,12,h),q(6,13,h),q(13.6+k,11.8,h)],z('hem'),curve=False,w=1)
        if z('apron'):F.poly([q(0,-2,h),q(8.6,-2,h),q(11+k,10*v,h),q(1,11*v,h)],CLOTH[z('apron')],[[q(0,7*v,h),q(16,6*v,h),q(16,14,h),q(0,14,h)]],curve=False)
    F.poly([q(-9,0,c),q(0,-3,c),q(10,0,c),q(10.4,7,c),q(9.6,-1,h),q(12,8 if not sk else 1,h),q(5,5.6 if not sk else 1,h),q(-2,8 if not sk else 1,h),q(-11.6 if not sk else -9,7 if not sk else 1,h),q(-8.6,-1,h),q(-10,7,c)],B,[[q(-14,-2,c),q(-5,-2,c),q(-4,12,h),q(-16,12,h)]],[[q(2,1,c),q(8,1,c),q(8,7,c),q(2,6,c)]],curve=False)
    if z('belt'):F.poly([q(-9,-3.6,h),q(9.8,-3.6,h),q(9.8,.8,h),q(-9,.8,h)],CLOTH['brown'],curve=False);F.poly([q(1,-4,h),q(5.6,-4,h),q(5.6,1.2,h),q(1,1.2,h)],CLOTH['gold'],curve=False)
    if z('sash'):F.poly([q(-9,-2,c),q(-4,-3,c),q(10,2,h),q(10,6,h),q(6,5.5,h)],CLOTH['white'],[[q(-9,1,c),q(6,8,h),q(2,8,h),q(-10,3,c)]],curve=False);[A.line([q(x,y,c),q(x+1.5,y+1.5,c)],'#c8203c',curve=False) for x,y in((-3,1),(1,5),(5,9))];F.ball(q(8.6,2,c),2.6,CLOTH['gold'])
    if id=='mio':[A.line([q(2,y,c),q(6,y+2,c)],'#fff0cc',curve=False) for y in(3,6)];F.ball(q(8.6,4,c),2.8,CLOTH['gold'])
    F.poly([q(-3.4,-9,c),q(6,-9,c),q(6.6,2,c),q(-4,2,c)],dk(S),curve=False)
    if z('collar'):F.poly([q(-9,1,c),q(-7,-5,c),q(-2,-3,c),q(2,2,c),q(6,-3,c),q(9,-5,c),q(11,1,c),q(6,4,c),q(2,3,c),q(-4,4,c)],CLOTH[z('collar')],curve=False)
    head(F,hd,g('ha')+ln*.15,g('face','n'),fl*.35,id,z('eye'),z('browc',L),z('tilt',1),z('skip',70),z('tape'),z('mouth'),z('my'),z('slit'))
    cx,cy=hd
    def pt(x,y):return rot([(x,y)],hd,g('ha')+ln*.15)[0]
    if g('face','n')=='o' and not z('my'):F.poly([pt(-1,8+z('my')),pt(7,8+z('my')),pt(5.8,11+z('my')),pt(3,12.4+z('my')),pt(.4,11+z('my'))],['','','#8a1430'],curve=False);A.line([pt(0,8.8+z('my')),pt(6,8.8+z('my'))],'#ffffff',curve=False)
    if z('lid') and g('face','n') in('n','k'):[A.line([pt(a,-.6),pt(b,-.6)],L,curve=False,w=2) for a,b in((-9,-3),(5,10))]
    if z('scar')==1:A.line([pt(-5,-10),pt(-4,-3)],'#ffd0b0',curve=False);A.line([pt(-3,6),pt(-1,9)],'#8a3a30',curve=False)
    if z('scar')==2:A.line([pt(-7,-9),pt(-6,-4)],'#b8523e',curve=False,w=2);A.line([pt(-7,6),pt(-9,11)],'#b8523e',curve=False,w=2);A.line([pt(0,4),pt(6,4)],'#b8523e',curve=False)
    if z('glass'):
        for cx_ in(-6,7.5):A.line([pt(cx_+5.6*math.cos(t),2+5.4*math.sin(t)) for t in np.arange(0,6.5,.5)],CLOTH['gold'][1],curve=False)
        A.line([pt(-.6,1),pt(2,1)],CLOTH['gold'][1],curve=False)
    if z('cord'):A.line([pt(-11,-1),pt(-9,8),pt(1,16)],R[2],w=1);A.line([pt(12,-1),pt(10,8),pt(2,16)],R[2],w=1)
    if z('scarf'):
        F.poly([q(-11,-2,c),q(-9,-7,c),q(2,-5.4,c),q(11,-6.6,c),q(13,-2,c),q(9,4,c),q(0,5.6,c),q(-8,4,c)],R,[[q(-14,-1,c),q(16,-1.4,c),q(16,8,c),q(-14,8,c)]],[[q(3,-5.4,c),q(9,-6,c),q(9,-2.6,c),q(3,-2,c)]])
    if z('cape'):F.poly([q(-12,3,c),q(-10,-5,c),q(1,-3.6,c),q(11,-5,c),q(14,2,c),q(10,6.4,c),q(0,8,c),q(-9,6.6,c)],CLOTH[z('cape')],[[q(-16,1,c),q(18,1,c),q(18,12,c),q(-16,12,c)]]);A.line([q(-10,5,c),q(0,6.6,c),q(11,4.6,c)],'#f4f8ff');F.poly([q(1,-4,c),q(6,-4.6,c),q(5,1,c),q(3,5,c,)],R,curve=False);F.poly([q(-4,-3.4,c),q(-1,.6,c),q(-4,4.6,c),q(-7,.6,c)],CLOTH['gold'],curve=False)
    if z('fur'):F.poly([q(-11,1,c),q(-9,-5,c),q(1,-3,c),q(11,-5,c),q(13,1,c),q(7,3,c),q(3,1,c),q(-1,4,c),q(-5,1.6,c)],CLOTH['cream'],[[q(4,-6,c),q(16,-6,c),q(16,6,c),q(4,6,c)]])
    if z('fang'):F.poly([q(-11,1,c),q(-8,-5,c),q(1,-3,c),q(10,-5,c),q(12,1,c),q(1,4,c)],CLOTH['brown'],curve=False);[F.poly([q(x-2,1,c),q(x+2,1,c),q(x,7,c)],CLOTH['cream'],curve=False) for x in(-3,2,7)]
    if z('tape2'):A.part([pt(0,3.6),pt(5.4,3.6),pt(5.4,6.4),pt(0,6.4)],['','','#f3cf98'],[],None,curve=False)
    if z('mantle'):F.poly([q(-11,0,c),q(-8,-5,c),q(1,-2.6,c),q(10,-5,c),q(12,0,c),q(1,4,c)],CLOTH['gold'],[[q(1,-4,c),q(14,-6,c),q(14,6,c),q(1,6,c)]],curve=False)
    if z('badge') or id=='gald':
        o=q(6,-1.6,c) if id!='gald' else q(-10,6,c);A.part([(o[0]+4.2*math.cos(t),o[1]+4.2*math.sin(t)) for t in np.arange(0,6.2,.6)],CLOTH['green'],[],L,curve=False);A.bmp(int(o[0]-2),int(o[1]-2.4),['.www.','w.w.w','w.w.w','w.w.w','.www.'],dict(w='#ffffff'))
    e=P2(sn,p['an'][0],7.5);hh=P2(e,p['an'][1],7.5) # 武器は手前の手。いつも頭より前に描く
    if wp=='sword':
        k=CLOTH['steel']
        if z('blade'):CLOTH['steel']=CLOTH[z('blade')]
        sword(F,hh,g('sw'),z('ln',42),z('wd') or (4.2 if z('ln',42)<48 else 5));CLOTH['steel']=k
    if wp=='bow' and g('hold',1):bow(F,hf,g('sw'),hn if g('pull') else None);F.ball(hf,4,dk(S))
    if wp=='staff':staff(F,hh,g('sw'),g('glow'),z('crook'))
    arm(sn,*p['an'],0)
    if g('flip'):A.a=np.array(Image.fromarray(A.a,'RGBA').rotate(g('flip'),center=(OX,OY-20),resample=0,translate=(g('fx',0),g('fy',0))))
    contour(A)
    if wp=='bow' and not g('flip') and hasattr(F,'st'):A.line(F.st,'#fff8e0',curve=False)
    if g('trail') and wp=='sword':
        a0,a1,rr=p['trail'];rr+=z('ln',42)-42;yy,xx=np.mgrid[0:H_,0:W_];d=np.hypot(xx-hh[0],yy-hh[1]);an=np.degrees(np.arctan2(xx-hh[0],-(yy-hh[1])));t=np.clip((an-a0)/(a1-6-a0),0,1);k=(an>a0)&(an<a1-6)&(d<rr)
        for w,cc in((.34,'#ffd98a'),(.24,'#fff6d8'),(.1,'#ffffff')):A.put(k&(d>rr*(1-w*t)),cc)
    return A
stego=lambda p:fig('toma',p)
# 構え：腰を落とし、剣を後ろへ引く
I=dict(lf=(34,0),ln=(-30,-14),an=(-40,-10),af=(40,84),sw=-62,lean=8,y=3,face='n')
POSE={'idle':[dict(I),dict(I,y=4,wind=1,hy=.6),dict(I,y=4,wind=2,hy=1),dict(I,y=4,wind=1,hy=.6)],
 'run':[dict(I,lean=18,lf=(58,20),ln=(-44,-70),an=(-56,-30),af=(-10,40),sw=-84,y=1,wind=-2,ff=-16),dict(I,lean=18,lf=(26,-10),ln=(-10,-90),an=(-50,-24),af=(16,70),sw=-80,y=2,wind=0),dict(I,lean=18,lf=(-20,-40),ln=(36,-40),an=(-46,-18),af=(44,96),sw=-76,y=-1,wind=2),dict(I,lean=18,lf=(-44,-70),ln=(58,20),an=(-44,-16),af=(54,104),sw=-76,y=1,wind=-2,fn=-16),dict(I,lean=18,lf=(-10,-90),ln=(26,-10),an=(-48,-22),af=(30,84),sw=-80,y=2,wind=0),dict(I,lean=18,lf=(36,-40),ln=(-20,-40),an=(-54,-28),af=(4,56),sw=-84,y=-1,wind=2)],
 'atk':[dict(I,lean=-8,lf=(24,4),ln=(-20,-20),an=(-105,-150),af=(60,110),sw=-28,face='k',y=1,wind=2),dict(I,lean=-12,lf=(28,6),ln=(-18,-18),an=(-118,-168),af=(66,120),sw=-46,face='k',y=1,wind=3),dict(I,lean=24,lf=(56,-4),ln=(-50,-60),an=(76,88),af=(-30,10),sw=94,face='a',y=6,wind=-3,trail=(-50,94,50)),dict(I,lean=26,lf=(58,-4),ln=(-52,-62),an=(60,50),af=(-36,4),sw=124,face='k',y=7,wind=-1),dict(I,lean=14,lf=(44,-2),ln=(-40,-34),an=(20,30),af=(10,50),sw=70,y=5,wind=0)],
 'grd':[dict(I,lean=-2,lf=(44,2),ln=(-42,-40),an=(84,92),af=(70,120),sw=14,face='k',y=6),dict(I,lean=-4,lf=(44,2),ln=(-42,-40),an=(82,90),af=(68,118),sw=12,face='k',y=7,wind=1)],
 'hit':[dict(I,lean=-20,lf=(40,24),ln=(-4,-24),an=(-70,-40),af=(80,60),sw=-100,face='x',y=2,ha=-10,wind=-5)],
 'stun':[dict(I,lean=-12,lf=(30,10),ln=(-14,-24),an=(-30,-6),af=(30,40),sw=-104,face='y',y=3,ha=-8,wind=0),dict(I,lean=-8,lf=(30,10),ln=(-14,-24),an=(-26,-4),af=(26,36),sw=-102,face='y',y=4,ha=6,wind=1)],
 'down':[dict(I,lean=0,lf=(14,4),ln=(-8,-12),an=(-20,-10),af=(30,20),sw=-24,face='y',flip=86,fx=18,fy=5,wind=2)]}
def ups(k,**o):return[dict(q,**o) for q in POSE[k]]
BASE=POSE
def poses(id):
    w=SPEC[id]['wp'];P=dict(BASE);up=lambda k,**o:[dict(q,**o) for q in BASE[k]]
    if w=='bow':
        for k in('idle','run','grd','hit','stun'):P[k]=up(k,sw=24,af=(64,84),an=(-20,20))
        P['down']=up('down',sw=30)
        # 構えは、ふだんと同じ足と腰のまま。腕と、ねらう顔だけを動かす
        a=dict(I,lean=6,y=4,af=(94,95),sw=17,face='k',ha=4);P['atk']=[dict(a,lean=8,ha=2,af=(80,92),an=(30,92),sw=20,pull=1),dict(a,an=(-86,86),pull=1),dict(a,an=(-92,84),pull=1,wind=1),dict(a,lean=4,an=(-98,64),ha=2,wind=-2,face='a'),dict(a,lean=7,ha=0,af=(80,92),an=(-50,30),sw=12)]
        P['cast']=[dict(I,lean=2,an=(-110,-160),af=(50,66),sw=30,face='n',y=3),dict(I,lean=13,an=(84,96),af=(40,56),sw=36,face='o',y=4)] # 道具を投げる
    if w=='staff':
        for k in('idle','run','grd','hit','stun'):P[k]=up(k,sw=-22,an=(-46,-20),af=(30,70))
        P['down']=up('down',sw=70);P['cast']=[dict(I,lean=-4,y=1,an=(-60,-150),af=(80,130),sw=0,glow=1,face='k',wind=1),dict(I,lean=-4,y=0,an=(-64,-156),af=(84,136),sw=0,glow=1,face='k',wind=3)]
        P['atk']=[dict(I,an=(-40,-60),sw=-20),dict(I,an=(-50,-80),sw=-30,lean=-6),dict(I,lean=12,an=(70,84),af=(-10,20),sw=54,glow=1,face='a'),dict(I,lean=12,an=(70,84),af=(-10,20),sw=54,face='k'),dict(I,an=(10,50),sw=30)]
    if w=='sword':P['cast']=[dict(I,lean=-8,an=(-118,-168),af=(80,130),sw=-10,face='k',y=0,wind=2),dict(I,lean=-8,an=(-120,-172),af=(82,134),sw=-8,face='k',y=0,wind=4)]
    h=dict(I,face='a')
    if w=='sword':
        P['push']=[dict(h,face='k',lean=-10,an=(-60,-20),af=(60,120),sw=-70,y=4),dict(h,lean=26,lf=(58,0),ln=(-52,-60),an=(60,90),af=(80,92),sw=10,y=6,wind=-4),dict(h,lean=22,lf=(56,0),ln=(-50,-58),an=(64,92),af=(82,92),sw=14,y=6,wind=-2,face='k')]
        P['ult']=[dict(h,face='k',lean=0,y=0,an=(-140,-176),af=(-150,-178) if id!='teB' else (60,100),sw=-4,wind=3),dict(h,face='k',lean=0,y=-1,an=(-142,-178),af=(-152,-180) if id!='teB' else (60,100),sw=-2,wind=5),dict(h,lean=28,lf=(60,-4),ln=(-54,-64),an=(76,88),af=(-40,0),sw=98,y=7,wind=-4,trail=(-60,98,56)),dict(h,lean=30,lf=(60,-4),ln=(-54,-64),an=(56,46),af=(-44,-6),sw=130,y=8,wind=-1)]
        if id=='teB': # 大剣は、引きずって構える
            for k in('idle','run','hit','stun'):P[k]=[dict(q,sw=-104,an=(-34,-24)) for q in P[k]]
            P['grd']=[dict(h,face='k',lean=6,lf=(48,2),ln=(-46,-40),an=(80,94),af=(80,110),sw=4,y=6),dict(h,face='k',lean=8,lf=(48,2),ln=(-46,-40),an=(80,94),af=(80,110),sw=2,y=7)]
    else:
        P['push']=P['cast']
        P['ult']=[dict(I,lean=0,y=0,an=(-130,-170),af=(140,172),sw=10,wind=2,glow=1),dict(I,lean=0,y=-5,an=(-134,-174),af=(144,176),sw=8,wind=4,glow=1),dict(I,lean=0,y=-3,an=(-134,-174),af=(144,176),sw=8,wind=2,glow=1),dict(I,lean=0,y=1,an=(-120,-160),af=(130,160),sw=12,wind=0,glow=1)]
        if w=='bow':P['ult']=[dict(q,face='o',af=(64,84),sw=24,ha=0) for q in P['ult']]
        else:P['ult']=[dict(q,face='k') for q in P['ult']]
    return P
ORDER_=['idle','run','atk','grd','hit','down','cast','push','ult','stun']
if __name__=='__main__':
    import base64,io,json
    from PIL import ImageFont
    f=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s,index=0)
    names=dict(toma='ステゴ',teB='テラノ',mio='トリケラ',rin='モサ',aoi='パラサ',shion='プテラ',gald='アンキロ',giga='ギガノ');out={}
    cols=[('立ち絵',None,0),('構える','idle',0),('走る','run',0),('攻撃（ため）','atk',1),('攻撃','atk',2),('技','push',1),('必殺技','ult',1),('当たる','hit',0)]
    im=Image.new('RGB',(8*232,50+8*230),'#f3ead8');d=ImageDraw.Draw(im)
    from cast4 import draw
    for i,(t,_,_) in enumerate(cols):d.text((i*232+8,6),t,font=f(26),fill='#2a2340')
    for j,id in enumerate(SPEC):
        P=poses(id)
        for i,(t,k,n) in enumerate(cols):
            if k is None:a=draw({'rin':'moN','giga':'giN'}.get(id,id),'n').img(2,'#cde0ea').convert('RGB').crop((0,0,192,208));im.paste('#cde0ea',(i*232+4,50+j*230,i*232+228,50+j*230+226));im.paste(a,(i*232+20,58+j*230))
            else:im.paste(fig(id,P[k][n]).img(2,'#cde0ea').convert('RGB').crop((72,10,296,236)),(i*232+4,50+j*230))
        fr=[];ix={}
        for k in ORDER_:ix[k]=[len(fr),len(P[k])];fr+=[fig(id,q).a for q in P[k]]
        n=len(fr);sh=np.zeros((H_*((n+5)//6),W_*6,4),np.uint8)
        for i,a in enumerate(fr):a=a.copy();a[a[...,3]==0]=0;sh[i//6*H_:(i//6+1)*H_,i%6*W_:(i%6+1)*W_]=a
        b=io.BytesIO();Image.fromarray(sh,'RGBA').quantize(200,method=2).save(b,'PNG',optimize=True);out[id]=dict(ix=ix,p=base64.b64encode(b.getvalue()).decode())
    im.save('/home/claude/work/list/12_戦闘の8人.png');json.dump(out,open('bodies.json','w'));print({k:len(v['p'])//1024 for k,v in out.items()})
