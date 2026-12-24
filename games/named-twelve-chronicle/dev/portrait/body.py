# 戦闘用の全身。約3頭身。顔も体も、同じ斜め前（右）を向く。骨組みに角度をわたして、同じ絵柄のまま動きを作る
from parts import *
W_,H_=150,120;OX,OY=74,110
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
def sword(F,h,a,ln=46,w=4.2):
    K=CLOTH['steel'];T=lambda p:rot(p,h,a) # aは刃の向き（0が真上、＋が右）
    F.poly(T([(-1.7,-2),(1.7,-2),(1.7,8),(-1.7,8)]),CLOTH['brown'],curve=False)
    F.poly(T([(-w,-6),(w,-6),(w,-ln+7),(0,-ln-1,1),(-w,-ln+7)]),K,[T([(.4,-4),(w+1,-4),(w+1,-ln),(.4,-ln-2)])],[T([(-w,-6),(-w+2,-6),(-w+2,-ln+4),(-w,-ln+6)])],curve=False)
    F.poly(T([(-8,-3),(8,-3),(8,-6.8),(-8,-6.8)]),CLOTH['gold'],curve=False)
def head(F,c,a,face,w):
    # 顔は斜め前。手前の目が大きく、奥の目が少し細い。耳は手前だけ
    A=F.A;S=SKIN['m'];H=HAIR['brown'];D=lambda p:rot(p,c,a)
    F.poly(D([(-10,-10),(8,-12),(14,-4),(14.4,4),(12.4,9),(7,13),(2,13.6),(-5,11),(-10,5)]),S,[D([(-14,-14),(18,-14),(18,-2.5),(-14,-1.5)]),D([(-12,2),(-7,6),(-1,11.6),(4,15),(-12,15)])])
    F.poly(D([(-10.4,0),(-6.6,-1),(-5.6,3.4),(-7.2,7),(-10.6,5)]),S,[D([(-9,1.4),(-7.2,1.2),(-7.2,4.6),(-9,4.6)])])
    def dot(x,y,col):
        X,Y=D([(x,y)])[0][:2];X=int(round(X));Y=int(round(Y))
        if 0<=Y<H_ and 0<=X<W_:A.a[Y,X]=(*hexc(col),255)
    if face in('n','a'):
        for x,wd in((-2,5),(8,4)):
            for i in range(wd):
                for j in range(7):dot(x+i,j,L if j==0 else '#ffffff')
            i0=2 if wd==5 else 1
            for j in range(1,7):
                for i in range(2 if wd==4 else 3):
                    if (i in(0,2)) and j in(6,) and wd==5:continue
                    dot(x+i0+i-(wd==5)*.0,j,L if j<5 else '#3c7ce0')
            dot(x+i0,2,'#ffffff')
            dot(x-1,1,L) if wd==5 else dot(x+wd,1,L)
        k=1 if face=='a' else -1 # 眉：ふだんは下がり、戦う時は上がる
        for i in range(6):[dot(-3+i,-3.6+k*(i-2.5)*.45+j,L) for j in(0,1)]
        for i in range(4):[dot(8+i,-3.6-k*(i-1.5)*.45+j,L) for j in(0,1)]
    else:
        for x in(-1,8):
            for i in range(4):dot(x+i,1+i*.8 if x<0 else 4-i*.8,L);dot(x+i,2+i*.8 if x<0 else 5-i*.8,L);dot(x+i,7-i*.8 if x<0 else 4+i*.8,L)
    dot(7,7.6,S[0])
    if face=='a':
        for i in range(6):
            for j in range(3):dot(3+i,9+j,L if j!=1 else '#ffffff')
    elif face=='x':
        for i in range(5):
            for j in range(4):dot(3.6+i,9+j,'#8a1430' if 0<j<3 and 0<i<4 else L)
    else:
        for i in range(3):dot(5+i,10,L)
    F.poly(D([(13.6,-1,1),(16.6,-7),(14,-15),(6,-20.6),(-4,-21.6),(-10,-25+w,1),(-11.6,-20),(-20,-21+w,1),(-17.6,-14),(-25,-12+w,1),(-18.6,-6.6),(-24,-1+w,1),(-16.6,.4),(-19,7+w,1),(-12,5),(-10.6,11,1),(-8,3),(-7,-3),(-4,-7),(-1.4,1,1),(2.6,-6.6),(6,-.4,1),(9,-7)]),H,
        [D([(-28,-28),(-11,-26),(-12,-10),(-8,2),(-9,14),(-28,14)]),D([(-9,-8),(18,-9),(18,2),(-9,2)])],[D([(-9,-15),(-2,-18.6),(7,-17.6),(12,-12),(5,-14),(-3,-13)])])
def stego(p):
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d)
    B=CLOTH['blue'];R=CLOTH['red'];T_=ramp('#2a1c1a','#5a4030','#8a6a4c','#b08c68','#d8b890');Bo=CLOTH['brown'];S=SKIN['m']
    hip=(OX+g('x'),OY-25+g('y'));ln=g('lean');chest=P2(hip,180-ln,15);hd=(chest[0]+3+ln*.12+g('hx'),chest[1]-21+g('hy'))
    def leg(a,b,far):
        C,BB=(dk(T_),dk(Bo)) if far else (T_,Bo);h=(hip[0]+(5 if far else -4),hip[1]+1);k=P2(h,a,10);f=P2(k,b,10)
        F.limb(h,k,5.6,5,C);F.limb(k,f,5,4.8,BB);r=g('ff' if far else 'fn',0);F.poly(rot([(-5,-3),(3,-4),(9.4,-1),(10.4,4),(-5,4)],f,r),BB,curve=False)
    def arm(sh,a,b,far):
        e=P2(sh,a,9);h=P2(e,b,9);F.limb(e,h,4,3.8,dk(Bo) if far else Bo);F.limb(sh,e,5,4.6,dk(B) if far else B);F.ball(h,4,dk(S) if far else S);return h
    # なびくマフラー
    n=(chest[0]-5,chest[1]-3);fl=g('wind')
    for d,l in((0,30),(11,22)):
        F.poly([(n[0]+4,n[1]-3),(n[0]-l*.35,n[1]-5+d*.4+fl*.5),(n[0]-l*.7,n[1]-1+d*.6-fl),(n[0]-l,n[1]-6+d+fl,1),(n[0]-l+3,n[1]+3+d+fl),(n[0]-l*.65,n[1]+6+d*.7-fl),(n[0]-l*.3,n[1]+4+d*.4+fl*.5),(n[0]+4,n[1]+5)],R,[[(n[0]-60,n[1]+2+d*.6),(n[0]+6,n[1]+1),(n[0]+6,n[1]+30),(n[0]-60,n[1]+34)]])
    sf=(chest[0]+8,chest[1]+3);sn=(chest[0]-8,chest[1]+3)
    if not g('two'):arm(sf,*p['af'],1)
    leg(*p['lf'],1);leg(*p['ln'],0)
    q=lambda x,y,o:(o[0]+x,o[1]+y);c,h=chest,hip
    F.poly([q(-9,0,c),q(0,-3,c),q(10,0,c),q(10.4,7,c),q(9.6,-1,h),q(12,8+g('sk'),h),q(5,5.6,h),q(-2,8,h),q(-11.6,7-g('sk'),h),q(-8.6,-1,h),q(-10,7,c)],B,[[q(-14,-2,c),q(-5,-2,c),q(-4,12,h),q(-16,12,h)]],[[q(2,1,c),q(8,1,c),q(8,7,c),q(2,6,c)]],curve=False)
    F.poly([q(-9,-3.6,h),q(9.8,-3.6,h),q(9.8,.8,h),q(-9,.8,h)],Bo,curve=False);F.poly([q(1,-4,h),q(5.6,-4,h),q(5.6,1.2,h),q(1,1.2,h)],CLOTH['gold'],curve=False)
    def front():
        e=P2(sn,p['an'][0],9);hh=P2(e,p['an'][1],9);sword(F,hh,g('sw'));arm(sn,*p['an'],0)
        if g('two'):arm(sf,*p['af'],1);F.ball(hh,4,S)
        return hh
    if g('back'):hh=front() # 剣が頭の後ろを通る姿勢
    head(F,hd,g('ha')+ln*.25,g('face','n'),fl*.35)
    F.poly([q(-11,-2,c),q(-8,-8.6,c),q(2,-7,c),q(11,-8,c),q(13,-2,c),q(9,3,c),q(0,4.6,c),q(-8,3,c)],R,[[q(-14,-1,c),q(16,-1.4,c),q(16,8,c),q(-14,8,c)]],[[q(3,-5.4,c),q(9,-6,c),q(9,-2.6,c),q(3,-2,c)]])
    if not g('back'):hh=front()
    if g('flip'):A.a=np.array(Image.fromarray(A.a,'RGBA').rotate(g('flip'),center=(OX,OY-20),resample=0,translate=(g('fx',0),g('fy',0))))
    contour(A)
    if g('trail'):
        a0,a1,rr=p['trail'];yy,xx=np.mgrid[0:H_,0:W_];d=np.hypot(xx-hh[0],yy-hh[1]);an=np.degrees(np.arctan2(xx-hh[0],-(yy-hh[1])));k=(d<rr)&(d>rr*(.95-.5*np.clip((an-a0)/(a1-a0),0,1)))&(an>a0)&(an<a1)&(A.a[...,3]==0);A.put(k,'#fff6d8')
    return A
# 構え：腰を落とし、剣を後ろへ引く
I=dict(lf=(34,0),ln=(-30,-14),an=(-40,-10),af=(40,84),sw=-62,lean=8,y=3,face='n')
POSE={'idle':[dict(I),dict(I,y=4,wind=1,hy=.6),dict(I,y=4,wind=2,hy=1),dict(I,y=4,wind=1,hy=.6)],
 'run':[dict(I,lean=18,lf=(58,20),ln=(-44,-70),an=(-56,-30),af=(-10,40),sw=-84,y=1,wind=-2,ff=-16),dict(I,lean=18,lf=(26,-10),ln=(-10,-90),an=(-50,-24),af=(16,70),sw=-80,y=2,wind=0),dict(I,lean=18,lf=(-20,-40),ln=(36,-40),an=(-46,-18),af=(44,96),sw=-76,y=-1,wind=2),dict(I,lean=18,lf=(-44,-70),ln=(58,20),an=(-44,-16),af=(54,104),sw=-76,y=1,wind=-2,fn=-16),dict(I,lean=18,lf=(-10,-90),ln=(26,-10),an=(-48,-22),af=(30,84),sw=-80,y=2,wind=0),dict(I,lean=18,lf=(36,-40),ln=(-20,-40),an=(-54,-28),af=(4,56),sw=-84,y=-1,wind=2)],
 'atk':[dict(I,lean=-8,lf=(24,4),ln=(-20,-20),an=(-150,-190),af=(60,110),sw=-40,face='a',y=1,wind=2,back=1),dict(I,lean=-12,lf=(28,6),ln=(-18,-18),an=(-158,-200),af=(66,120),sw=-58,face='a',y=1,wind=3,back=1),dict(I,lean=24,lf=(56,-4),ln=(-50,-60),an=(76,88),af=(-30,10),sw=94,face='a',y=6,wind=-3,trail=(-50,94,50)),dict(I,lean=26,lf=(58,-4),ln=(-52,-62),an=(60,50),af=(-36,4),sw=124,face='a',y=7,wind=-1),dict(I,lean=14,lf=(44,-2),ln=(-40,-34),an=(20,30),af=(10,50),sw=70,y=5,wind=0)],
 'grd':[dict(I,lean=-2,lf=(44,2),ln=(-42,-40),an=(84,92),af=(70,120),sw=14,face='a',y=6),dict(I,lean=-4,lf=(44,2),ln=(-42,-40),an=(82,90),af=(68,118),sw=12,face='a',y=7,wind=1)],
 'hit':[dict(I,lean=-20,lf=(40,24),ln=(-4,-24),an=(-70,-40),af=(80,60),sw=-100,face='x',y=2,ha=-10,wind=-5)],
 'down':[dict(I,lean=0,lf=(14,4),ln=(-8,-12),an=(-20,-10),af=(30,20),sw=-160,face='x',flip=86,fx=18,fy=14,wind=2)]}
if __name__=='__main__':
    from PIL import ImageFont
    f=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s,index=0)
    pick=[('構える','idle',0),('走る','run',0),('走る','run',2),('ふりかぶる','atk',1),('斬る','atk',2),('斬ったあと','atk',3),('受ける','grd',0),('当たる','hit',0),('倒れる','down',0)]
    im=Image.new('RGB',(1200,1080),'#f3ead8');d=ImageDraw.Draw(im)
    for i,(t,k,n) in enumerate(pick):x,y=i%3*400+4,i//3*360+4;im.paste(stego(POSE[k][n]).img(3,'#cde0ea').convert('RGB').crop((30,12,422,360)),(x,y));d.text((x+8,y+2),t,font=f(26),fill='#2a2340')
    im.save('/home/claude/work/list/11_ステゴの全身.png')
    bg=Image.new('RGB',(420,192),'#7cc0ea');b=ImageDraw.Draw(bg);b.ellipse((250,20,400,60),fill='#e4f4fa');b.ellipse((40,36,150,64),fill='#e4f4fa');b.rectangle((0,112,420,140),fill='#7cbf78');[b.ellipse((x,96,x+130,150),fill='#8ccf8a') for x in range(-40,420,96)];b.rectangle((0,136,420,192),fill='#dcc48c');[b.rectangle((i*53%420,142+i*17%46,i*53%420+14,143+i*17%46),fill='#c8ac70') for i in range(34)]
    seq=[];x=10
    def add(k,n,dx=0,ms=90,sh=0):
        global x
        x+=dx;fr=bg.copy();a=stego(POSE[k][n]).img(1);dr=ImageDraw.Draw(fr);dr.ellipse((x+OX-24,172,x+OX+26,180),fill='#b89c64');fr.paste(a,(int(x)+sh,62),a);seq.append((fr.resize((840,384),0),ms))
    for r in range(2):[add('idle',n,ms=150) for n in range(4)]
    for r in range(2):[add('run',n,11,80) for n in range(6)]
    for r in range(2):add('atk',0,ms=90);add('atk',1,ms=130);add('atk',2,8,60);add('atk',3,2,170);add('atk',4,ms=110)
    [add('idle',n,ms=130) for n in(0,1)];[add('grd',n,ms=110) for n in(0,1,0,1)]
    add('hit',0,-6,90);add('hit',0,-6,220);[add('idle',n,ms=140) for n in range(3)];add('hit',0,-4,150);add('down',0,-6,900)
    q=[z.quantize(128,dither=0) for z,_ in seq];q[0].save('/home/claude/work/list/11_ステゴの動き.gif',save_all=True,append_images=q[1:],duration=[m for _,m in seq],loop=0,disposal=1)
