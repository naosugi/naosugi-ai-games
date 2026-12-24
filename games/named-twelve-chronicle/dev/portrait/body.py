# 戦闘用の全身。横向き（右向き）、約4頭身。骨組みに角度をわたして、同じ絵柄のまま動きを作る
from parts import *
W_,H_=160,132;OX,OY=70,122
def P2(p,a,l):r=math.radians(a);return(p[0]+math.sin(r)*l,p[1]+math.cos(r)*l) # 角度0が真下、＋が前（右）
class Fig:
    def __init__(s):s.A=Art(W_,H_);s.A.fit=lambda p:p
    def limb(s,a,b,wa,wb,C,sh=1,line=True):
        dx,dy=b[0]-a[0],b[1]-a[1];n=math.hypot(dx,dy) or 1;ux,uy=dx/n,dy/n;px,py=-uy,ux
        def cap(c,w,sg):return[(c[0]+px*w*math.cos(t)+sg*ux*w*math.sin(t),c[1]+py*w*math.cos(t)+sg*uy*w*math.sin(t)) for t in(0,.6,1.2,1.94,2.54,3.14)]
        pts=cap(b,wb,1)+cap(a,wa,-1)[::-1]
        m=s.A.part(pts,C,[],L if line else None,curve=False)
        q=[(x-1.6,y-.6) for x,y in pts];s.A.put(m&~s.A.mask(q,False),C[1]) if sh else None
        q=[(x+wa*1.1,y+.4) for x,y in pts];s.A.put(m&~s.A.mask(q,False),C[3]) if sh==1 else None
        return m
    def poly(s,pts,C,sh=(),hi=(),curve=True):return s.A.part(pts,C,[(1,q) for q in sh]+[(3,q) for q in hi],L,curve=curve)
def rot(pts,c,a):
    r=math.radians(a);C,S=math.cos(r),math.sin(r);return[(c[0]+x*C-y*S,c[1]+x*S+y*C)+tuple(k) for x,y,*k in pts]
def sword(F,h,a,ln=44,w=3.4):
    K=CLOTH['steel'];G=CLOTH['gold'];B=CLOTH['brown'];T=lambda p:rot(p,h,a) # aは刃の向き（0が真上）
    F.poly(T([(-1.6,-2),(1.6,-2),(1.6,8),(-1.6,8)]),B,curve=False)
    F.poly(T([(-w,-6),(w,-6),(w,-ln+6),(0,-ln-1,1),(-w,-ln+6)]),K,[T([(.2,-4),(w+1,-4),(w+1,-ln),(.2,-ln-2)])],curve=False)
    F.poly(T([(-7,-3),(7,-3),(7,-6.4),(-7,-6.4)]),G,curve=False)
def stego(p):
    # p: 腰の高さy, 体の傾きlean, 腕と足の角度, 顔, マフラーのなびき
    F=Fig();A=F.A;g=lambda k,d=0:p.get(k,d)
    B=CLOTH['blue'];R=CLOTH['red'];T_=ramp('#2a1c1a','#5a4030','#8a6a4c','#b08c68','#d8b890');Bo=CLOTH['brown'];S=SKIN['m'];H=HAIR['brown'];C=CLOTH['cream']
    hip=(OX+g('x'),OY-40+g('y'));ln=g('lean');chest=P2(hip,180-ln,23);neck=P2(chest,180-ln,5);hd=P2(neck,180-ln-g('hl'),13);hd=(hd[0]+2,hd[1])
    if g('down'):pass
    def leg(a,b,back):
        CC=[T_[0],T_[0],T_[1],T_[2],T_[3]] if back else T_;BB=[Bo[0],Bo[0],Bo[1],Bo[2],Bo[3]] if back else Bo
        h=(hip[0]+(-2.5 if back else 2),hip[1]);k=P2(h,a,18);f=P2(k,b,17);F.limb(h,k,6,4.8,CC);F.limb(k,f,4.8,3.8,CC);m=P2(k,b,8);F.limb(m,f,5,4.6,BB)
        r=g('ff' if not back else 'fb',0);F.poly(rot([(-4.6,-3),(3,-4),(9,-.5),(10,3.6),(-4.6,3.6)],f,r),BB,curve=False)
    def arm(a,b,back):
        CC=[B[0],B[0],B[1],B[2],B[3]] if back else B
        sh=(chest[0]+(-5 if back else 3),chest[1]+3);e=P2(sh,a,12.5);h=P2(e,b,12.5);F.limb(e,h,3.4,3,S if not back else [S[0],S[0],S[1],S[2],S[3]]);F.limb(P2(e,b,5.5),P2(e,b,10),3.9,3.8,Bo);F.limb(sh,e,4.8,4.2,CC)
        return h
    def fist(h,back=0):F.poly([(h[0]+3.6*math.cos(t),h[1]+3.6*math.sin(t)) for t in np.arange(0,6.2,.8)],S if not back else [S[0],S[0],S[1],S[2],S[3]])
    # マフラーのしっぽ
    fl=g('wind',0);n=(neck[0]-3,neck[1]+3)
    for d,l in((0,30),(12,22)):
        F.poly([(n[0],n[1]-3),(n[0]-l*.35,n[1]-5+d*.4+fl*.5),(n[0]-l*.7,n[1]-1+d*.6-fl),(n[0]-l,n[1]-5+d+fl,1),(n[0]-l+3,n[1]+3+d+fl),(n[0]-l*.65,n[1]+5+d*.7-fl),(n[0]-l*.3,n[1]+3+d*.4+fl*.5),(n[0],n[1]+4)],R,[[(n[0]-60,n[1]+1+d*.6),(n[0]+4,n[1]+1),(n[0]+4,n[1]+30),(n[0]-60,n[1]+34)]])
    hb=arm(*p['ab'],1);fist(hb,1);leg(*p['lb'],1)
    # 胴：上着のすそ・帯
    c,h=chest,hip;q=lambda x,y,o:(o[0]+x,o[1]+y)
    leg(*p['lf'],0)
    F.poly([q(-7.5,1,c),q(0,-2.5,c),q(8,1,c),q(8,10,c),q(7.5,-2,h),q(10,8+g('sk'),h),q(1,6,h),q(-9.5,9-g('sk'),h),q(-7,-2,h),q(-8,10,c)],B,[[q(-12,0,c),q(-3,0,c),q(-3,12,h),q(-14,14,h)]],[[q(3,2,c),q(7,2,c),q(7,9,c),q(3,8,c)]],curve=False)
    F.poly([q(-7.6,-4,h),q(8,-4,h),q(8,.6,h),q(-7.6,.6,h)],Bo,curve=False);F.poly([q(2.6,-4.4,h),q(6.6,-4.4,h),q(6.6,1,h),q(2.6,1,h)],CLOTH['gold'],curve=False)
    # 頭（ななめ前）
    a=ln*.6+g('hl');D=lambda pts:rot(pts,hd,a);S_=S
    F.limb(neck,(hd[0]-2,hd[1]+8),3.4,3.4,[S[0],S[1],S[1],S[2],S[3]])
    F.poly(D([(-7,-8),(9,-9),(11.4,-1),(11.6,4),(9.5,9),(5,12.4),(0,11.6),(-6,7.5),(-8,0)]),S,[D([(-9,-10),(-2,-10),(-3,2),(1,12),(-9,10)]),D([(-9,-10),(14,-10),(14,-3),(-9,-2)])])
    F.poly(D([(-7,0),(-3.6,-.6),(-3,4),(-6,5)]),S,[D([(-5.4,1),(-4,1),(-4,3.6),(-5.4,3.6)])])
    f=g('face','n')
    def px(x,y,c):
        X,Y=D([(x,y)])[0][:2]
        if 0<=int(Y)<H_ and 0<=int(X)<W_:A.a[int(Y),int(X)]=(*hexc(c),255)
    if f in('n','a'):
        for x,w in((1,4),(8,3)):
            for i in range(w):
                for j in range(6):px(x+i,-1+j,'#ffffff' if j>0 else L)
            for j in range(1,6):
                for i in(1,2):px(x+i+(w==4)*.0,-1+j,L if j<4 else '#3c7ce0')
            px(x+1,0,'#ffffff')
        for i in range(5):px(0+i,-4+(i*.5 if f=='a' else -i*.35),L);px(0+i,-5+(i*.5 if f=='a' else -i*.35),L)
        for i in range(3):px(8+i,-2.4-(i*.5 if f=='a' else -i*.35),L)
    elif f=='x':
        for x in(1,8):
            for i in range(3):px(x+i,0+i,L);px(x+i,4-i,L)
    px(7,5,S[0])
    if f=='a':
        for i in range(5):
            for j in range(3):px(3.6+i,8+j,'#ffffff' if j==1 else L)
    elif f=='x':
        for i in range(4):
            for j in range(3):px(4+i,8+j,'#8a1430')
    else:
        for i in range(3):px(5+i,9,L)
    # 髪：うしろへ流れる
    w=fl*.4
    F.poly(D([(10,-4,1),(12.6,-9),(9,-15),(2,-18.5),(-6,-18),(-13,-20+w,1),(-12,-14.6),(-19,-13+w,1),(-14.6,-8.4),(-21,-4+w,1),(-14,-2.4),(-17,4+w,1),(-10,2.6),(-9,8,1),(-6,2),(-4.6,-4),(-1,-7),(.6,-1,1),(4,-7.6),(6.6,-2.6,1),(8,-7)]),H,[D([(-24,-24),(-9,-22),(-8,-6),(-5,10),(-24,12)]),D([(-6,-8),(14,-8),(14,0),(-6,0)])],[D([(-5,-14),(2,-16),(8,-13),(3,-12),(-3,-11)])])
    # マフラーの首まわり
    F.poly([q(-8,-2,neck),q(-2,-6,neck),q(6,-5,neck),q(10,0,neck),q(7,6,neck),q(0,7.6,neck),q(-7,5,neck)],R,[[q(-10,2,neck),q(12,2,neck),q(12,10,neck),q(-10,10,neck)]],[[q(0,-4,neck),q(6,-3,neck),q(5,0,neck),q(0,0,neck)]])
    # 剣と前の腕
    sh=(chest[0]+3,chest[1]+3);e=P2(sh,p['af'][0],12.5);h_=P2(e,p['af'][1],12.5)
    if not g('noswd'):sword(F,h_,g('sw',20))
    arm(*p['af'],0);fist(h_)
    if g('flip'): # 倒れた時は、絵ごと寝かせる
        im=Image.fromarray(A.a,'RGBA').rotate(g('flip'),center=(OX,OY-30),resample=0,translate=(g('fx',0),g('fy',0)));A.a=np.array(im)
    contour(A)
    if g('trail'):
        a0,a1,rr=p['trail'];c=(h_[0],h_[1]);yy,xx=np.mgrid[0:H_,0:W_];d=np.hypot(xx-c[0],yy-c[1]);an=np.degrees(np.arctan2(xx-c[0],-(yy-c[1])));k=(d<rr)&(d>rr*.45+ (1-(an-a0)/(a1-a0))*rr*.5)&(an>a0)&(an<a1)&(A.a[...,3]==0);A.put(k,'#fff6d8')
    return A
I=dict(lf=(14,-6),lb=(-16,-22),af=(20,70),ab=(-18,30),sw=28,lean=4,face='n')
POSE={'idle':[dict(I,y=0,wind=0),dict(I,y=1,wind=1,af=(22,72)),dict(I,y=2,wind=2,af=(24,74)),dict(I,y=1,wind=1,af=(22,72))],
 'run':[dict(I,lean=16,lf=(48,20),lb=(-34,-62),af=(-30,20),ab=(44,96),sw=-70,y=1,wind=-3,ff=-14),dict(I,lean=16,lf=(22,-6),lb=(-8,-86),af=(-6,40),ab=(16,70),sw=-62,y=3,wind=-1),dict(I,lean=16,lf=(-16,-34),lb=(30,-46),af=(14,64),ab=(-14,40),sw=-56,y=0,wind=2),dict(I,lean=16,lf=(-34,-62),lb=(48,20),af=(26,84),ab=(-34,10),sw=-50,y=1,wind=-3,fb=-14),dict(I,lean=16,lf=(-8,-86),lb=(22,-6),af=(10,60),ab=(-10,46),sw=-56,y=3,wind=-1),dict(I,lean=16,lf=(30,-46),lb=(-16,-34),af=(-12,34),ab=(18,72),sw=-62,y=0,wind=2)],
 'atk':[dict(I,lean=-10,lf=(26,0),lb=(-18,-30),af=(150,196),ab=(60,100),sw=-46,face='a',wind=2),dict(I,lean=-12,lf=(28,2),lb=(-16,-28),af=(158,206),ab=(66,104),sw=-58,face='a',wind=3),dict(I,lean=20,lf=(48,-4),lb=(-40,-46),af=(84,88),ab=(-40,-10),sw=96,face='a',y=5,wind=-4,trail=(-40,96,48)),dict(I,lean=24,lf=(50,-4),lb=(-42,-48),af=(52,40),ab=(-46,-16),sw=132,face='a',y=6,wind=-2),dict(I,lean=14,lf=(34,-4),lb=(-28,-34),af=(40,50),ab=(-30,10),sw=90,y=3,wind=0)],
 'grd':[dict(I,lean=-6,lf=(34,4),lb=(-30,-44),af=(70,120),ab=(66,116),sw=-8,face='a',y=5),dict(I,lean=-8,lf=(34,4),lb=(-30,-44),af=(68,118),ab=(64,114),sw=-10,face='a',y=6,wind=1)],
 'hit':[dict(I,lean=-22,lf=(30,14),lb=(6,-20),af=(60,20),ab=(70,40),sw=60,face='x',y=2,hl=20,wind=-6)],
 'down':[dict(I,lean=0,lf=(12,4),lb=(-6,-10),af=(150,170),ab=(-30,-10),sw=180,face='x',flip=88,fx=30,fy=24,wind=3)]}
if __name__=='__main__':
    from PIL import ImageFont
    f=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s,index=0)
    pick=[('立つ','idle',0),('走る','run',0),('走る','run',2),('ふりかぶる','atk',1),('斬る','atk',2),('斬ったあと','atk',3),('受ける','grd',0),('当たる','hit',0),('倒れる','down',0)]
    im=Image.new('RGB',(3*400,3*386),'#f3ead8');d=ImageDraw.Draw(im)
    for i,(t,k,n) in enumerate(pick):x,y=i%3*400+4,i//3*386+4;im.paste(stego(POSE[k][n]).img(3,'#cde0ea').convert('RGB').crop((40,40,432,396)),(x,y));d.text((x+8,y+2),t,font=f(26),fill='#2a2340')
    im.save('body.png')
    # 動く見本：実際の画面の大きさ（横844）に近い場面
    bg=Image.open('/home/claude/work/list/bg_ash.png').convert('RGB').resize((420,500),0).crop((0,150,420,342))
    seq=[];x=30
    def add(k,n,dx=0,ms=90,sh=0):
        global x
        x+=dx;fr=bg.copy();a=stego(POSE[k][n]).img(1);dr=ImageDraw.Draw(fr,'RGBA');dr.ellipse((x+OX-26,176,x+OX+26,184),fill=(20,10,30,90));fr.paste(a,(int(x)+sh,58),a);seq.append((fr.resize((840,384),0),ms))
    for r in range(2):[add('idle',n,ms=150) for n in range(4)]
    for r in range(2):[add('run',n,11,80) for n in range(6)]
    for r in range(2):add('atk',0,ms=90);add('atk',1,ms=130);add('atk',2,8,60);add('atk',3,2,170);add('atk',4,ms=110)
    [add('idle',n,ms=130) for n in(0,1)]
    for r in range(3):[add('grd',n,ms=110,sh=-r%2) for n in(0,1)]
    add('hit',0,-6,90);add('hit',0,-6,220);[add('idle',n,ms=140) for n in range(3)]
    add('hit',0,-4,150);add('down',0,-6,900)
    pal=seq[0][0].quantize(128);q=[f.quantize(128,dither=0) for f,_ in seq];q[0].save('/home/claude/work/list/11_ステゴの動き.gif',save_all=True,append_images=q[1:],duration=[m for _,m in seq],loop=0,disposal=1);im.save('/home/claude/work/list/11_ステゴの全身.png')
    s=Image.new('RGB',(840,770));s.paste(seq[12][0],(0,0));s.paste(seq[-1][0],(0,386));s.save('g2.png')
