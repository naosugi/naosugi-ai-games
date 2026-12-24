# 戦闘用の魔物の全身。人物（body.py）と同じ部品・大きさの決まりで、右向きに描く（画面では左右を返す）
from body import *
GB=ramp('#1c3c14','#3c7a22','#66b832','#92da50','#d4f49a');PG=ramp('#5a2030','#b05a58','#e88a80','#ffb0a4','#ffdcd4');HD=ramp('#1c0e46','#3c2088','#6a3ccc','#9a70f0','#d4bcff');SL=ramp('#7a2c0c','#d8641c','#ff9838','#ffc26a','#ffeec0');AP=ramp('#2a3450','#6a78a0','#a0b2d4','#d0dcf0','#ffffff')
def loc(c,a):return lambda *p:rot([p if len(p)>2 else (p[0],p[1])],c,a)[0]
def tag(F,o):F.poly([(o[0]-4,o[1]-3),(o[0]+4,o[1]-3),(o[0]+4,o[1]+3),(o[0]-4,o[1]+3)],['','','#fff8e0'],curve=False)
def dots(A,T,pts,col): # 首の動きに合わせて動く、点の絵
    for x,y in pts:
        X,Y=T(x,y);X=int(round(X));Y=int(round(Y))
        if 0<=Y<H_ and 0<=X<W_:A.a[Y,X]=(*hexc(col),255)
def box(x,y,w,h):return [(x+i,y+j) for i in range(w) for j in range(h)]
def eyeR(A,T,x,y,w,h,white,iris,shut=0,ang=1): # つり目。奥へ少し細い
    if shut:
        for i in range(5):dots(A,T,[(x+i,y+i*.6),(x+i,y+1+i*.6),(x+i,y+h-i*.6),(x+i,y+h-1-i*.6)],L)
        return
    for i in range(w):
        t=int(ang*(i/(w-1))*3)
        dots(A,T,[(x+i,y+t-1),(x+i,y+t-2)],L);dots(A,T,[(x+i,y+j) for j in range(t,h)],white);dots(A,T,[(x+i,y+h)],L)
    dots(A,T,box(x+w-4,y+2,3,h-2),L if not iris else iris);dots(A,T,box(x+w-3,y+3,2,h-3),L)
def limbs(F,p,hip,ch,Z):
    def leg(a,b,far):
        h=(hip[0]+(Z['hw'] if far else -Z['hw']),hip[1]);k=P2(h,a,Z['th']);f=P2(k,b,Z['th']);C=dk(Z['pant']) if far else Z['pant'];S=dk(Z['foot']) if far else Z['foot'];w=Z['lw'];F.limb(h,k,w,w*.9,C);F.limb(k,f,w*.9,w*.85,S);s=Z.get('fs',1);F.poly([(f[0]-5*s,f[1]-3*s),(f[0]+3*s,f[1]-4*s),(f[0]+10*s,f[1]-s),(f[0]+11*s,f[1]+4),(f[0]-5*s,f[1]+4)],S,curve=False)
    def arm(sh,a,b,far):
        e=P2(sh,a,Z['al']);h=P2(e,b,Z['al']);C=Z['skin'];C=dk(C) if far else C;w=Z['aw'];F.limb(e,h,w*.86,w*.8,C);F.limb(sh,e,w,w*.9,dk(Z['slv']) if far else Z['slv']);F.ball(h,w*.95,C);return h
    return leg,arm
def club(F,h,a,big=0):
    T=lambda p:rot(p,h,a)
    if big: # 大槌
        F.poly(T([(-2.2,-44),(2.2,-44),(2.2,14),(-2.2,14)]),CLOTH['brown'],curve=False);F.poly(T([(-17,-60),(17,-60),(17,-40),(-17,-40)]),CLOTH['grey'],[T([(-20,-48),(20,-48),(20,-36),(-20,-36)])],[T([(-15,-58),(12,-58),(12,-55),(-15,-55)])],curve=False)
        for x in(-13,11):F.poly(T([(x-2,-61),(x+4,-61),(x+4,-39),(x-2,-39)]),CLOTH['gold'],curve=False)
    else:F.poly(T([(-2,4),(2,4),(3.4,-14),(6,-26),(3,-32),(-3,-32),(-6,-26),(-3.4,-14)]),CLOTH['brown'],[T([(1,4),(8,-30),(8,4)])]);[F.poly(T([(x,y),(x+s*4.500,y-1.5),(x,y-4)]),CLOTH['steel'],curve=False) for x,y,s in((4,-18,1),(-4,-22,-1),(4.500,-26,1))]
def rock(F,c,r=8):F.poly([(c[0]+r*math.cos(t)*(1+.14*math.sin(t*3)),c[1]+r*.9*math.sin(t)) for t in np.arange(0,6.2,.8)],CLOTH['grey'],[[(c[0]-r,c[1]+2),(c[0]+r,c[1]),(c[0]+r,c[1]+r),(c[0]-r,c[1]+r)]],curve=False)
def goblin(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);ln=g('lean');hip=(OX+g('x'),OY-15+g('y'));ch=P2(hip,180-ln,10);c,h=ch,hip;q=lambda x,y,o:(o[0]+x,o[1]+y)
    leg,arm=limbs(F,p,hip,ch,dict(hw=4,th=6,lw=4.6,pant=PT,foot=CLOTH['brown'],fs=.95,al=8.5,aw=3.8,skin=GB,slv=CLOTH['straw']));sf,sn=(ch[0]+7,ch[1]+3),(ch[0]-7,ch[1]+3)
    hf=arm(sf,*p['af'],1);leg(*p['lf'],1);leg(*p['ln'],0)
    F.poly([q(-9,-1,c),q(0,-3,c),q(9,-1,c),q(11,8,h),q(7,6,h,),q(3,10,h),q(-2,6,h),q(-6,10,h),q(-11,7,h)],CLOTH['straw'],[[q(-14,-2,c),q(-4,-2,c),q(-4,14,h),q(-16,14,h)]],curve=False)
    F.poly([q(-9.6,-3,h),q(10,-3,h),q(10,1,h),q(-9.6,1,h)],CLOTH['brown'],curve=False);tag(F,q(3,-8,h))
    a=ln*.25+g('ha');n=(ch[0]+2+ln*.06,ch[1]-3);r=math.radians(a);hd=(n[0]+math.sin(r)*14+1,n[1]-math.cos(r)*14);T=loc(hd,a);P_=lambda *v:[T(*k) for k in v]
    F.poly(P_((8,-4),(17,-15),(22,-19,1),(20,-8),(12,3)),dk(GB)) # 奥の耳
    F.poly(P_((-15,-3),(-13,-12),(-4,-16),(6,-15.500),(14,-9),(16,0),(14,8),(8,14),(-3,15),(-12,10)),GB,[P_((-20,-4),(-8,-2),(-6,18),(-20,18))],[P_((4,-8),(10,-7),(10,-3),(4,-3))])
    F.poly(P_((13,-3),(22,1),(27,7,1),(20,8),(13,6)),GB,[P_((12,4),(28,5),(26,10),(12,10))]) # かぎ鼻
    eyeR(A,T,-3,-4,9,7,'#ffee7a','#c89010',g('face')=='x');
    if g('face')!='x':eyeR(A,T,9,-4,5,6,'#ffee7a',None,0,.7)
    if g('face')=='a':F.poly(P_((-3,8),(14,7),(12,13),(4,15),(-1,13)),['','','#8a1430'],curve=False);[F.poly(P_((x,7.500),(x+3.500,7.500),(x+1.700,11.500)),['','','#fff8e0'],curve=False) for x in(0,8)]
    else:A.line(P_((-3,9),(3,11),(12,9)),L,curve=False);[F.poly(P_((x,10.500),(x+3,10.500),(x+1.500,6.500)),['','','#fff8e0'],curve=False) for x in(0,)]
    F.poly(P_((-17,-5),(-15,-15),(-5,-22),(6,-21),(15,-13),(17,-6),(4,-9),(-8,-8)),CLOTH['brown'],[P_((-20,-4),(-8,-6),(-6,-24),(-20,-24))],[P_((0,-19),(7,-18),(10,-14),(3,-14))]);F.poly(P_((-3,-25),(5,-25),(5,-20.500),(-3,-20.500)),CLOTH['steel'],curve=False)
    F.poly(P_((-9,-3),(-18,-13),(-31,-18,1),(-25,-5),(-14,5)),GB,[P_((-10,0),(-32,-14),(-26,-2),(-12,6))]) # 手前の耳
    e=P2(P2(sn,p['an'][0],8.500),p['an'][1],8.500)
    if g('rock'):rock(F,(e[0],e[1]-6))
    elif not g('bare'):club(F,e,g('sw'))
    arm(sn,*p['an'],0);return fin(F,p)
def orc(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);ln=g('lean');hip=(OX+g('x')-2,OY-22+g('y'));ch=P2(hip,180-ln,24);c,h=ch,hip;q=lambda x,y,o:(o[0]+x,o[1]+y)
    leg,arm=limbs(F,p,hip,ch,dict(hw=10,th=8,lw=8,pant=PT,foot=CLOTH['brown'],fs=1.35,al=14,aw=7.6,skin=PG,slv=PG));sf,sn=(ch[0]+17,ch[1]+5),(ch[0]-17,ch[1]+5)
    arm(sf,*p['af'],1);leg(*p['lf'],1);leg(*p['ln'],0)
    F.poly([q(-18,-2,c),q(0,-7,c),q(18,-2,c),q(25,8,c),q(25,2,h),q(18,9,h),q(0,11,h),q(-19,9,h),q(-25,2,h),q(-24,8,c)],PG,[[q(-30,0,c),q(-13,0,c),q(-11,16,h),q(-30,16,h)]],[[q(12,3,c),q(18,4,c),q(19,14,c),q(13,12,c)]])
    F.poly([q(-9,3,c),q(17,3,c),q(22,3,h),q(20,14,h),q(5,16,h),q(-12,13,h),q(-13,3,h)],AP,[[q(-20,0,c),q(-3,0,c),q(-3,18,h),q(-20,18,h)]]);F.poly([q(-24,-3,h),q(24,-4,h),q(24,1.500,h),q(-24,2.500,h)],CLOTH['brown'],curve=False);tag(F,q(8,-1,h))
    a=ln*.2+g('ha');n=(ch[0]+7+ln*.1,ch[1]);r=math.radians(a);hd=(n[0]+math.sin(r)*12+1,n[1]-math.cos(r)*12);T=loc(hd,a);P_=lambda *v:[T(*k) for k in v]
    F.poly(P_((8,-12),(16,-24,1),(19,-11)),dk(PG))
    F.poly(P_((-18,0),(-15,-14),(-3,-20),(9,-18),(17,-9),(20,2),(16,14),(2,19),(-12,15)),PG,[P_((-24,-4),(-9,-2),(-6,22),(-24,22))],[P_((1,-16),(9,-14),(10,-9),(3,-10))])
    F.poly(P_((-9,-15),(-13,-26,1),(-4,-21),(-2,-29,1),(3,-21),(9,-26,1),(9,-16)),CLOTH['black'],curve=False)
    F.poly(P_((-8,-13),(-22,-22,1),(-20,-7),(-12,-4)),PG,[P_((-24,-20),(-10,-9),(-12,-2),(-24,-4))])
    if g('face')=='a':F.poly(P_((0,9),(20,7),(18,16),(8,20),(1,17)),['','','#8a1430'],curve=False)
    else:A.line(P_((0,12),(8,14),(18,11)),L,curve=False,w=2)
    F.poly(P_((11,-3),(21,-4),(27,0),(28,7),(22,11),(12,9)),ramp('#7a2c3c','#d07874','#ffa89c','#ffc8c0','#ffe8e4'));dots(A,T,box(19,1,2,4)+box(24,1,2,4),'#6a2030')
    F.poly(P_((3,14),(8,14),(7,5),(3,-1,1),(1,6)),CLOTH['cream'],curve=False);F.poly(P_((17,13),(21,12),(22,5),(20,1,1),(17,6)),CLOTH['cream'],curve=False)
    eyeR(A,T,0,-8,9,7,'#ffffff','#e03850',g('face')=='x')
    if g('face')!='x':eyeR(A,T,13,-8,5,5,'#ffffff',None,0,.7)
    e=P2(P2(sn,p['an'][0],14),p['an'][1],14);club(F,e,g('sw'),1);arm(sn,*p['an'],0)
    for d in(-6,0,6):F.poly([(sn[0]+d-3,sn[1]-6),(sn[0]+d*1.500-1,sn[1]-15,1),(sn[0]+d+3,sn[1]-6)],CLOTH['gold'],curve=False)
    F.poly([(sn[0]-10,sn[1]+1),(sn[0]-7,sn[1]-8),(sn[0]+1,sn[1]-10),(sn[0]+9,sn[1]-6),(sn[0]+10,sn[1]+2),(sn[0],sn[1]-1)],CLOTH['grey']);return fin(F,p)
def mage(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);ln=g('lean');hip=(OX+g('x'),OY-18+g('y'));ch=P2(hip,180-ln,16);c,h=ch,hip;q=lambda x,y,o:(o[0]+x,o[1]+y);te=CLOTH['teal'];fl=g('wind')
    leg,arm=limbs(F,p,hip,ch,dict(hw=4,th=7,lw=4,pant=te,foot=CLOTH['black'],al=10,aw=5.4,skin=CLOTH['black'],slv=te));sf,sn=(ch[0]+10,ch[1]+4),(ch[0]-10,ch[1]+4)
    arm(sf,*p['af'],1);leg(*p['lf'],1);leg(*p['ln'],0)
    F.poly([q(-11,-1,c),q(0,-4,c),q(12,-1,c),q(15,4,h),q(19+fl,16,h),q(11,14,h),q(5,17,h),q(-3,14,h),q(-10,17,h),q(-20-fl,15,h),q(-15,4,h)],te,[[q(-24,-2,c),q(-6,-2,c),q(-5,20,h),q(-26,20,h)]],[[q(5,2,c),q(10,2,c),q(12,10,h),q(6,10,h)]]);A.line([q(-18-fl,12,h),q(-3,11,h),q(17+fl,12.500,h)],'#ffe070',w=2);tag(F,q(8,2,h))
    a=ln*.25+g('ha');n=(ch[0]+2+ln*.05,ch[1]-2);r=math.radians(a);hd=(n[0]+math.sin(r)*13+1,n[1]-math.cos(r)*13);T=loc(hd,a);P_=lambda *v:[T(*k) for k in v]
    F.poly(P_((-12,-6),(12,-6),(14,6),(6,12),(-8,12)),ramp('#0c0814','#161020','#221830','#30243e','#483a58'))
    F.poly(P_((-9,5),(2,8),(14,3),(14,14),(8,26),(3,33,1),(-4,25),(-10,14)),HAIR['white'],[P_((-14,4),(-3,8),(-2,34),(-14,30))]);[A.line(P_((x,12),(x+1,22)),HAIR['white'][1],curve=False) for x in(2,7)]
    if g('face')=='x':[dots(A,T,[(x+i,y+(i if x<5 else 4-i)*.8) for i in range(5)]+[(x+i,y+4-(i if x<5 else 4-i)*.8) for i in range(5)],'#ffe070') for x,y in((-2,-3),(8,-3))]
    else:
        for x,w in((-2,6),(8,5)):F.poly(P_((x-1,1),(x+w*.5,-4),(x+w+1,0),(x+w*.5,3)),['','','#ffd84a'],curve=False);dots(A,T,box(x+w//2,-2,2,4),'#ffffff')
    F.poly(P_((-24,1),(-14,-9),(0,-12),(15,-10),(27,-3),(25,2),(10,-3),(-6,-2),(-20,5)),te,[P_((-28,4),(-8,-4),(-8,-14),(-28,-14))])
    F.poly(P_((-14,-8),(-10,-22),(-14,-34),(-24,-40,1),(-6,-39),(6,-28),(13,-9),(0,-11)),te,[P_((-20,-8),(-5,-10),(-4,-28),(-12,-44),(-28,-44))],[P_((2,-26),(6,-22),(8,-14),(4,-14))])
    F.poly(P_((-14.500,-8),(-13,-14),(1,-16.500),(11.600,-14),(13.500,-8.500),(0,-11)),CLOTH['gold'])
    e=P2(P2(sn,p['an'][0],10),p['an'][1],10);R_=lambda v:rot(v,e,g('sw'))
    F.poly(R_([(-2,-34),(2,-34),(2.500,24),(-2,24)]),CLOTH['brown'],curve=False);F.poly(R_([(-3,-32),(-8,-38),(-6,-46,1),(-2,-36)]),CLOTH['brown'],curve=False);F.poly(R_([(3,-32),(8,-38),(6,-46,1),(2,-36)]),CLOTH['brown'],curve=False);o=R_([(0,-42)])[0];F.ball(o,6 if not g('glow') else 7.500,CLOTH['purple'] if not g('glow') else ['','','#f0dcff','#ffffff','#ffffff']);
    if not g('glow'):A.a[int(o[1])-2,int(o[0])+1]=(255,255,255,255)
    arm(sn,*p['an'],0);return fin(F,p)
def hound(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);y0=g('y');b=(OX-20,OY-30+y0+g('by'));f=(OX+14,OY-34+y0+g('fy'));CY='#5af0ff'
    def leg(o,a,k_,far):
        C=dk(HD) if far else HD;k=P2(o,a,11);t=P2(k,k_,11);F.limb(o,k,6.500,4.600,C);F.limb(k,t,4.200,3.600,C);F.poly([(t[0]-4,t[1]-3),(t[0]+3,t[1]-4),(t[0]+9,t[1]),(t[0]+9,t[1]+3.600),(t[0]-4,t[1]+3.600)],C,curve=False);[A.line([(t[0]+x,t[1]+1),(t[0]+x+1,t[1]+3)],'#fff8e0',curve=False) for x in(4,7)]
    s=g('tail');F.poly([(b[0]-4,b[1]-6),(b[0]-20,b[1]-14-s),(b[0]-34,b[1]-26-s*1.500,1),(b[0]-31,b[1]-12-s),(b[0]-24,b[1]-2-s*.5),(b[0]-6,b[1]+4)],HD,[[(b[0]-36,b[1]-10-s),(b[0]-6,b[1]),(b[0]-6,b[1]+8),(b[0]-36,b[1]+4)]])
    L4=p['legs'];leg((b[0]+4,b[1]+5),*L4[0],1);leg((f[0]+7,f[1]+7),*L4[1],1)
    F.poly([(b[0]-10,b[1]+2),(b[0]-6,b[1]-10),((b[0]+f[0])/2,min(b[1],f[1])-11),(f[0]+4,f[1]-13),(f[0]+16,f[1]-2),(f[0]+12,f[1]+13),((b[0]+f[0])/2,max(b[1],f[1])+8),(b[0]-2,b[1]+12)],HD,[[(b[0]-14,b[1]+6),(f[0]+16,f[1]+4),(f[0]+16,f[1]+20),(b[0]-14,b[1]+20)]],[[(b[0],b[1]-8),(f[0],f[1]-10),(f[0],f[1]-6),(b[0],b[1]-4)]])
    m=((b[0]+f[0])/2,(b[1]+f[1])/2);A.line([(m[0]-16,m[1]-3),(m[0]-9,m[1]+1),(m[0]-3,m[1]-4),(m[0]+3,m[1]+2)],CY,curve=False,w=2)
    leg((b[0]-1,b[1]+5),*L4[2],0);leg((f[0]-1,f[1]+8),*L4[3],0)
    hd=(f[0]+17+g('hx'),f[1]-13+g('hy'));T=loc(hd,g('ha'));P_=lambda *v:[T(*k) for k in v]
    F.poly([(f[0]-8,f[1]-12),(f[0]-2,f[1]-23,1),(f[0]+2,f[1]-17),(hd[0]-6,hd[1]-8),(hd[0]+2,hd[1]+10),(f[0]+15,f[1]+9),(f[0]+7,f[1]+13,1),(f[0]+3,f[1]+7),(f[0]-7,f[1]+8,1),(f[0]-6,f[1]-2)],HD,[[(f[0]-10,f[1]),(f[0]+18,f[1]+2),(f[0]+18,f[1]+16),(f[0]-10,f[1]+16)]],curve=False)
    F.poly(P_((2,-9),(7,-26,1),(12,-9)),dk(HD));o=g('mouth',0)
    if o:F.poly(P_((2,5),(24,4),(27,6),(20,9+o),(6,10+o)),HD,[P_((0,8+o),(26,6+o),(26,16+o),(0,16+o))],curve=False);F.poly(P_((4,3),(26,3),(20,6+o),(8,7+o)),['','','#8a1450'],curve=False);[F.poly(P_((x,7+o*.8),(x+3,7+o*.8),(x+1.500,2+o*.7)),['','','#fff8e0'],curve=False) for x in(11,18)]
    F.poly(P_((-12,-2),(-9,-12),(1,-15),(10,-11),(17,-5),(29,-3),(32,1),(29,5),(12,6),(0,9),(-9,8)),HD,[P_((-14,2),(8,3),(30,2),(30,10),(-14,12))],[P_((-2,-12),(6,-11),(8,-7),(0,-8))])
    F.poly(P_((28,-4),(33,-3),(33,1),(29,1)),CLOTH['black'],curve=False);[F.poly(P_((x,4.500),(x+3.500,4.500),(x+1.800,10)),['','','#fff8e0'],curve=False) for x in(14,20,25)]
    F.poly(P_((-9,-9),(-8,-29,1),(3,-13)),HD,[P_((-12,-8),(-7,-28),(-4,-10))])
    if g('face')=='x':dots(A,T,[(3+i,-6+i*.8) for i in range(6)]+[(3+i,-6+4-i*.8) for i in range(6)],L)
    else:F.poly(P_((1,-7),(12,-3),(10,1),(3,-1)),['','',CY],curve=False);dots(A,T,box(7,-4,2,4),L)
    A.line(P_((-5,-3),(-2,2),(-6,5)),CY,curve=False);F.poly([(f[0]+5,f[1]-6),(f[0]+15,f[1]+2),(f[0]+12,f[1]+7),(f[0]+2,f[1]-1)],CLOTH['red'],curve=False);tag(F,(f[0]+11,f[1]+9));return fin(F,p)
def slime(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d);s=g('sq',1);w=26/s**.5;hh=36*s;lx=g('lean');b=OY+3+g('y');q=lambda x,y:(OX+g('x')+x*w/26+lx*(-y/36)**1.500 if y<0 else OX+g('x')+x*w/26,b+y*hh/36)
    F.poly([q(-27,0),q(-26,-10),q(-21,-24),q(-20,-38),q(-14,-44),q(-7,-40),q(-4,-31),q(3,-32),q(7,-43),q(14,-48),q(20,-42),q(20,-28),q(25,-12),q(28,0),q(14,2),q(-12,2)],SL,[[q(-30,2),q(-14,2),q(-13,-20),q(-18,-46),q(-30,-46)]],[[q(13,-42),q(17,-41),q(17,-33),q(13,-34)],[q(16,-24),q(20,-22),q(22,-12),q(18,-13)]])
    for x,y,r in((-14,-8,2.500),(-8,-4,1.600),(-17,-18,1.700)):A.part([(q(x,y)[0]+r*math.cos(t),q(x,y)[1]+r*math.sin(t)) for t in np.arange(0,6.2,.8)],['','','#ffc87a'],[],None,curve=False)
    X=g('face')=='x'
    for x in(0,13):
        c=q(x,-23)
        if X:A.line([(c[0]-3,c[1]-3),(c[0]+3,c[1]+3)],L,curve=False,w=2);A.line([(c[0]+3,c[1]-3),(c[0]-3,c[1]+3)],L,curve=False,w=2)
        else:F.ball(c,5,['','','#ffffff']);dots(A,lambda a,d:(c[0]+a,c[1]+d),box(1,-2,2,4),L)
    o=g('mouth',0);F.poly([q(-3,-14),q(18,-15),q(16,-9+o),q(7,-6+o),q(0,-9+o)],['','','#a01838'],curve=False);F.poly([q(5,-10+o*.5),q(12,-10+o*.5),q(13,-2+o),q(9,1+o),q(5,-3+o)],CLOTH['pink'])
    F.poly([q(17,-13),q(27,-19),q(36,-18),q(31,-9),q(20,-9)],CLOTH['green']);A.line([q(18,-12),q(33,-17)],CLOTH['green'][0],curve=False);tag(F,q(-12,-28));return fin(F,p)
def fin(F,p):
    A=F.A
    if p.get('flip'):A.a=np.array(Image.fromarray(A.a,'RGBA').rotate(p['flip'],center=(OX,OY-20),resample=0,translate=(p.get('fx',0),p.get('fy',0))))
    contour(A);return A
def hum(sw,an,af,k=1):
    I=dict(lf=(28,0),ln=(-24,-12),an=an,af=af,sw=sw,lean=6,y=1,face='n');R_=[((50,18),(-40,-66)),((22,-10),(-8,-84)),((-18,-38),(32,-38)),((-40,-66),(50,18)),((-8,-84),(22,-10)),((32,-38),(-18,-38))]
    return I,dict(idle=[dict(I),dict(I,y=2,wind=1),dict(I,y=2.500,wind=2),dict(I,y=2,wind=1)],run=[dict(I,lean=14*k,lf=a,ln=b,y=(-1,0,1)[i%3],wind=(-2,0,2)[i%3]) for i,(a,b) in enumerate(R_)],hit=[dict(I,lean=-18*k,ha=-8,face='x',y=1,lf=(36,20),ln=(-4,-22),wind=-4)],stun=[dict(I,lean=-8*k,ha=-8,face='x',y=2),dict(I,lean=-3*k,ha=7,face='x',y=3)],down=[dict(I,lean=0,ha=0,face='x',lf=(12,4),ln=(-8,-12),an=(-20,-10),af=(24,16),sw=-24,flip=86,fx=10,fy=8)])
def sets():
    O={}
    I,P=hum(-38,(-34,4),(36,86));P.update(atk=[dict(I,lean=-8,an=(-110,-160),sw=-40,face='a'),dict(I,lean=22,lf=(50,-2),ln=(-46,-56),an=(72,84),sw=88,face='a',y=3),dict(I,lean=18,lf=(46,-2),ln=(-42,-50),an=(50,40),sw=116,y=3)],wind=[dict(I,lean=-12,an=(-120,-172),af=(100,150),sw=-30,face='a',y=4,lf=(40,-10),ln=(-36,-60)),dict(I,lean=-14,an=(-124,-176),af=(104,156),sw=-34,face='a',y=5,lf=(42,-12),ln=(-38,-62))],throw=[dict(I,lean=-14,an=(-112,-166),af=(88,100),rock=1,face='n',y=2),dict(I,lean=-16,an=(-116,-170),af=(88,100),rock=1,face='n',y=3),dict(I,lean=26,lf=(54,0),ln=(-48,-58),an=(84,70),af=(-30,0),bare=1,face='a',y=3)]);O['goblin']=(goblin,P)
    I,P=hum(-30,(-26,14),(34,70),.6);P.update(atk=[dict(I,lean=-6,an=(-70,-120),sw=-60,face='a'),dict(I,lean=16,lf=(44,-2),ln=(-38,-46),an=(56,84),sw=80,face='a',y=2),dict(I,lean=14,lf=(42,-2),ln=(-36,-44),an=(40,60),sw=100,y=2)],wind=[dict(I,lean=-9,an=(-128,-168),af=(120,160),sw=-52,face='a',y=1,x=2),dict(I,lean=-11,an=(-132,-172),af=(124,164),sw=-56,face='a',y=2,x=2)],slam=[dict(I,lean=24,lf=(50,-2),ln=(-44,-54),an=(64,76),af=(50,80),sw=88,face='a',y=4),dict(I,lean=26,lf=(50,-2),ln=(-44,-54),an=(58,66),af=(46,70),sw=94,face='a',y=5)]);O['orc']=(orc,P)
    I,P=hum(-10,(-40,-16),(44,96));P.update(atk=[dict(I,lean=-4,an=(-50,-80),sw=-26),dict(I,lean=12,an=(66,84),sw=44,glow=1,wind=-2),dict(I,lean=10,an=(60,80),sw=48,wind=-1)],wind=[dict(I,lean=-4,y=0,an=(-70,-156),af=(86,146),sw=4,glow=1,wind=2),dict(I,lean=-4,y=-1,an=(-74,-162),af=(90,152),sw=2,glow=1,wind=4)],slam=[dict(I,lean=14,an=(84,96),af=(80,110),sw=36,glow=1,wind=-4),dict(I,lean=14,an=(80,92),af=(76,104),sw=40,wind=-2)]);O['mage']=(mage,P)
    N=[(-14,16),(12,-10),(-6,14),(18,-8)];H=dict(legs=N,y=0);r=[[(-50,-20),(56,20),(-36,-4),(68,34)],[(-14,34),(20,-34),(4,40),(34,-20)],[(40,64),(-24,-70),(54,72),(-8,-56)],[(30,20),(-46,-60),(42,30),(-32,-50)],[(-4,10),(-10,-20),(8,14),(6,-10)],[(-36,-14),(34,4),(-22,0),(46,16)]]
    O['hound']=(hound,dict(idle=[dict(H,tail=a,hy=b,by=c_,fy=c_) for a,b,c_ in((0,0,0),(2,.6,.5),(4,1,1),(2,.6,.5))],run=[dict(H,legs=l,y=(-2,0,-4,-5,-1,-2)[i],by=(2,0,-3,-2,0,2)[i],fy=(-3,0,2,1,0,-2)[i],tail=(6,0,-6,-6,0,6)[i],hx=2) for i,l in enumerate(r)],atk=[dict(H,by=-2,fy=6,hx=-3,hy=-2,mouth=6,legs=[(-24,20),(30,-20),(-16,22),(36,-16)]),dict(H,by=2,fy=-6,hx=7,hy=2,mouth=9,y=-3,legs=[(-50,-30),(70,50),(-40,-24),(80,60)],tail=8),dict(H,hx=5,hy=1,mouth=1,legs=[(-24,4),(30,6),(-16,2),(36,10)])],wind=[dict(H,by=-3,fy=9,hx=-2,hy=3,mouth=4,tail=10,legs=[(-26,26),(40,-34),(-18,28),(46,-30)]),dict(H,by=-3,fy=10,hx=-3,hy=3,mouth=5,tail=12,legs=[(-26,26),(42,-36),(-18,28),(48,-32)])],slam=[dict(H,by=3,fy=-8,hx=8,hy=0,mouth=11,y=-6,legs=[(-60,-40),(74,60),(-50,-30),(84,70)],tail=10),dict(H,hx=5,mouth=4,legs=[(-24,4),(30,6),(-16,2),(36,10)])],hit=[dict(H,by=2,fy=-5,hx=-5,hy=-3,ha=-16,face='x',mouth=5,legs=[(-4,20),(34,10),(4,20),(44,16)])],stun=[dict(H,fy=3,hy=4,ha=8,face='x',tail=-6),dict(H,fy=4,hy=5,ha=14,face='x',tail=-7)],down=[dict(H,by=17,fy=20,hy=9,hx=2,ha=8,face='x',tail=-14,legs=[(70,86),(76,88),(64,84),(80,88)])]))
    O['slime']=(slime,dict(idle=[dict(sq=1),dict(sq=.95),dict(sq=.9),dict(sq=.95)],run=[dict(sq=.8),dict(sq=1.12,y=-4,lean=5),dict(sq=1.16,y=-10,lean=6),dict(sq=1.05,y=-9,lean=3),dict(sq=.95,y=-3),dict(sq=.76)],atk=[dict(sq=.74,lean=-8,mouth=2),dict(sq=1.12,lean=22,x=5,mouth=5),dict(sq=.92,lean=8,mouth=1)],wind=[dict(sq=.66,lean=-6,mouth=2),dict(sq=.62,lean=-6,mouth=3)],slam=[dict(sq=1.24,lean=26,x=8,y=-3,mouth=7),dict(sq=.8,lean=6,mouth=2)],hit=[dict(sq=.84,lean=-20,face='x',mouth=3)],stun=[dict(sq=.86,lean=-7,face='x'),dict(sq=.86,lean=7,face='x')],down=[dict(sq=.4,face="x")]))
    O['goblin'][1]['slam']=[O['goblin'][1]['atk'][1],O['goblin'][1]['atk'][2]];return O
if __name__=='__main__':
    import io,json,base64;out={};S=sets();ks=['idle','run','atk','wind','slam','hit','stun','down','throw'];im=Image.new('RGB',(9*276,5*190),'#cde0ea');d=ImageDraw.Draw(im)
    for j,(id,(fn,P)) in enumerate(S.items()):
        fr=[];ix={}
        for i,k in enumerate(ks):
            if k not in P:continue
            ix[k]=[len(fr),len(P[k])];a=[fn(q).a for q in P[k]];fr+=a;t=Image.fromarray(a[min(1,len(a)-1)],'RGBA').resize((276,180),0);im.paste(t,(i*276,j*190+6),t);d.text((i*276+4,j*190),k,fill='#000')
        n=len(fr);sh=np.zeros((H_*((n+5)//6),W_*6,4),np.uint8)
        for i,a in enumerate(fr):a=a.copy();a[a[...,3]==0]=0;sh[i//6*H_:(i//6+1)*H_,i%6*W_:(i%6+1)*W_]=a
        b=io.BytesIO();Image.fromarray(sh,'RGBA').quantize(200,method=2).save(b,'PNG',optimize=True);out[id]=dict(ix=ix,p=base64.b64encode(b.getvalue()).decode())
    im.save('/tmp/z.png');json.dump(out,open('mons.json','w'));print({k:len(v['p'])//1024 for k,v in out.items()})
