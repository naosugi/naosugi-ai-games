from px import *
import math
# 目と口を大きくし、表情を大きくくずす。影は2段だけ。眉は前髪の上に描く（気持ちが遠くからでも読めるように）
L='#2b1628'
SKIN={'m':['#7a3a34','#e09a70','#ffcf9e','#ffe2bd','#fff3dc'],'f':['#8a4048','#f0a68c','#ffdcc0','#ffeedd','#fff8ee'],'t':['#5e2c22','#a85f38','#d8925a','#ecb27c','#f8d0a0'],'p':['#7a4a62','#d8a0a8','#fbe0d6','#fff2ea','#ffffff'],'d':['#4a2420','#8a4a30','#b87044','#d09060','#e8b888']}
def ramp(*h):return list(h)
HAIR={'brown':ramp('#3a1a1e','#5e2c26','#9a5030','#c87c44','#f0b878'),'orange':ramp('#5a1a14','#a83a18','#f0702a','#ffa040','#ffe08a'),'navy':ramp('#101430','#1e2a5e','#34489a','#5a78d0','#a8c8ff'),'sky':ramp('#1c4a78','#3a86b8','#6cc8ec','#a4e6fa','#ffffff'),
 'lilac':ramp('#3a2a62','#7a62b0','#b8a0e0','#dccaf6','#ffffff'),'rose':ramp('#6a1840','#b83468','#f06a94','#ff9cb4','#ffe0e0'),'dark':ramp('#1e1214','#34201e','#5a3a30','#80584a','#b08870'),'wine':ramp('#3a0c20','#6e1630','#b02848','#dc5464','#ff9c98'),
 'gold':ramp('#7a4210','#c88018','#f8c030','#ffe068','#fffac0'),'white':ramp('#4a5078','#98a4c8','#dfe6f4','#ffffff','#ffffff'),'chest':ramp('#4a2014','#8a4420','#cc7830','#eaa050','#ffd898'),'grey':ramp('#30303c','#5c6070','#94989f','#c4c6ca','#f0f0ee'),'black':ramp('#14121e','#24223a','#3c3a5c','#64648c','#a0a4cc'),'moss':ramp('#1e3414','#3e6420','#74a030','#a4cc50','#dcf090')}
CLOTH={'blue':ramp('#14264e','#22448a','#3470c4','#5a9ae6','#a4ccff'),'red':ramp('#5a0c1c','#a81c2c','#e63a38','#ff6c54','#ffb090'),'green':ramp('#0c3a30','#147050','#22aa6c','#5cd490','#b0f4c0'),'cream':ramp('#7a5a3e','#d8b888','#fff0cc','#fffae8','#ffffff'),'yellow':ramp('#7a4a0c','#d8900c','#ffcc28','#ffe66c','#fffac0'),
 'brown':ramp('#38180e','#6c3820','#a05c30','#c88448','#eab478'),'grey':ramp('#262c40','#505c78','#8894b0','#b8c4d8','#eef4ff'),'purple':ramp('#2a1450','#4e2a8c','#7c48c8','#a878ec','#dcc0ff'),'black':ramp('#12121e','#24263c','#3c4060','#626890','#9aa2c8'),'teal':ramp('#083a4a','#0e6a7a','#18a0a4','#54ccc4','#b0f4e4'),
 'white':ramp('#5a6488','#b4c0dc','#f4f8ff','#ffffff','#ffffff'),'pink':ramp('#7a1a48','#c83c78','#ff74a4','#ffa4c0','#ffdce4'),'straw':ramp('#6a4414','#b88430','#eec05c','#ffe08c','#fff6c4'),'steel':ramp('#2e3a58','#6878a0','#a4b8d8','#d8e6f8','#ffffff'),'gold':ramp('#6a3c08','#c07c10','#f4b828','#ffe070','#fffcd0')}
IRIS={'blue':('#1c3c8c','#3c7ce0','#8cd0ff'),'amber':('#8a3408','#f08c18','#ffd868'),'brown':('#4a2014','#9a5428','#e0a060'),'green':('#0c5a40','#20a868','#90f0a8'),'red':('#7a1028','#e03850','#ffa098'),'grey':('#2c3454','#6478a8','#b4ccf0'),'violet':('#40207c','#8450d8','#d0a8ff'),'dark':('#1c1420','#40303c','#806870'),'teal':('#0c4a5c','#18a0b0','#90f0f0')}
FACE={ # ほおを丸く、あごを短く
 'm':[(25,40),(25,56),(27.5,65.5),(34,73),(43,78.5),(53,78.5),(62,73),(68.5,65.5),(71,56),(71,40),(48,26)],
 'f':[(24.5,42),(24.5,57),(27.5,66),(35,73.5),(44,77.5),(52,77.5),(61,73.5),(68.5,66),(71.5,57),(71.5,42),(48,26)],
 'k':[(22,44),(21,59),(25,69),(35,76.5),(44,79),(52,79),(61,76.5),(71,69),(75,59),(74,44),(48,28)],
 'l':[(27,38),(26.5,56),(29,66),(36,75),(44,81.5),(52,81.5),(60,75),(67,66),(69.5,56),(69,38),(48,24)],
 'o':[(25,38),(24,56),(25,68),(32,78),(42,83),(54,83),(64,78),(71,68),(72,56),(71,38),(48,26)]}
CX=47.5
def mir(p):return (2*CX-p[0]+0,)+tuple(p[1:])
def M(pts,side):return pts if not side else [mir(p) for p in pts]
EXP={'n':('n','n','flat'),'s':('smile','up','laugh'),'w':('small','sad','wavy'),'d':('down','sad','sad'),'a':('sharp','mad','flat'),'o':('wide','up','gasp'),'g':('gag','up','shout')}
def eye(A,side,e,sp):
    # 80年代の少年漫画くらいのつり合い：白目をしっかり見せ、黒目は目のはばの半分ほど。中はほぼ黒で、下に少しだけ色、光は1つ
    k=sp.get('face','m');W=sp.get('ew',12);Hh=sp.get('eh',11);gap=sp.get('gap',7);top=sp.get('ey',49);tl=sp.get('tilt',0)
    d,i,l=IRIS[sp.get('iris','blue')];S=SKIN[sp.get('skin','m')];x0=CX-gap-W;t=tl/Hh;lw=sp.get('lash',0)
    P=lambda pts:M([(x0+x*W,top+y*Hh)+tuple(r) for x,y,*r in pts],side)
    def lid(pts,w=2):
        for j in range(w):A.line([(x,y-j) for x,y in P(pts)],L)
    if e=='smile':
        lid([(-.06,.72+t),(.18,.42),(.5,.28),(.82,.42),(1.06,.72)],2)
        if lw:A.line(P([(-.04,.7+t),(-.22,.6+t)]),L,curve=False)
        return
    if e=='shut':
        lid([(-.06,.5+t),(.2,.72),(.5,.8),(.8,.72),(1.04,.5)],2)
        if lw:A.line(P([(.02,.6+t),(-.14,.76+t)]),L,curve=False)
        return
    if e=='slit':lid([(-.06,.6+t),(.3,.46),(.66,.48),(1.04,.64)],2);return # 糸目
    if e=='tight':
        A.line(P([(0,.2),(.88,.52)]),L,curve=False,w=2);A.line(P([(.88,.52),(.02,.9)]),L,curve=False,w=2);return
    if e=='gag': # 白目
        A.part(P([(.0,.46),(.14,.0),(.5,-.2),(.86,.0),(1.0,.46),(.86,.92),(.5,1.1),(.14,.92)]),['','','#ffffff'],[],L);return
    dy=-.1 if e=='wide' else 0
    up=[(0,.5+t),(.12,.18+t*.6+dy),(.46,.0+dy),(.84,.14+dy),(1,.5)];lo=[(.9,.84),(.6,1.0),(.32,.98+t*.3),(.08,.8+t)]
    m=A.mask(P(up+lo));yy,xx=np.mgrid[0:A.H,0:A.W];lx=((xx+.5-x0) if not side else (2*CX-xx+.5-x0))/W;ly=(yy+.5-top)/Hh
    cut={'half':lambda x:.36+0*x,'down':lambda x:.5-.16*x,'sharp':lambda x:.08+.28*x}.get(e)
    if cut:m=m&(ly>=cut(lx))
    A.put(m,'#ffffff');A.put(m&~np.roll(m,1,0)&~np.roll(m,2,0),'#c8d0e6')
    # 黒目
    z=sp.get('ir',1);rx,ry={'wide':(1.7,2.2),'small':(1.9,2.5)}.get(e,(3.0*z,4.3*z));cx=x0+sp.get('icx',.55)*W;cx=cx if not side else 2*CX-cx+.0;cx=round(cx*2)/2;cy=round((top+(.55+(.1 if e=='down' else .02 if e=='sharp' else 0))*Hh)*2)/2
    im=(((xx+.5-cx)/rx)**2+((yy+.5-cy)/ry)**2<=1)&m
    A.put(im,L)
    if e not in('wide','small'):
        A.put(im&(yy+.5>cy+ry*.28)&(np.abs(xx+.5-cx)<rx*.86),i);A.put(im&(yy+.5>cy+ry*.62)&(np.abs(xx+.5-cx)<rx*.6),l)
        A.put(im&(((xx+.5-cx)/(rx*.42))**2+((yy+.5-cy-.3)/(ry*.5))**2<=1),L)
        hx=int(math.floor(cx-rx*.62));ys=np.where((im).any(1))[0];hy=int(ys[0])+(1 if len(ys) else 0)
        for a,b in((0,0),(1,0),(0,1),(1,1)):A.a[hy+b,hx+a]=(255,255,255,255)
    # 上まぶた：太い線。目じりで少しはねる
    if cut:
        pts=[(-.08,(.5+t*1.1) if e!='sharp' else .06),(.5,cut(.5)),(1.06,cut(1.0)+(.04 if e!='down' else .0))];lid(pts,2)
    else:lid(up,2)
    if e not in('wide','small'):
        q=.46+t if e!='sharp' else .04
        A.line(P([(.06,q),(-.12,q+.06)]),L,curve=False,w=2)
        for r in range(lw):A.line(P([(.02+r*.14,q-.04-r*.18),(-.2+r*.1,q-.18-r*.2)]),L,curve=False)
        if not cut and sp.get('fold',1):A.line(P([(.2,-.1+t*.5),(.5,-.22),(.8,-.12)]),S[1]) # 二重
    A.line(P([(.16,.92+t*.6),(.36,1.04),(.66,1.05)]),L if e=='wide' else S[0])
BROW={'n':[(0,.6),(.4,0),(1,.5)],'up':[(0,0),(.4,-1),(1,-.6)],'sad':[(0,1.5),(.5,.6),(1,-1)],'mad':[(0,-1),(.5,.2),(1,1.7)],'soft':[(0,.8),(.5,0),(1,.2)]}
def brows(A,sp,b):
    if sp.get('nobrow'):return
    W=sp.get('ew',12);x0=CX-sp.get('gap',7)-W+1;y=sp.get('ey',49)-6+sp.get('by',0)+(-2 if b=='up' else 0);w=sp.get('bw',2);c=sp.get('browc') or HAIR[sp['hair']][0]
    for s in(0,1):
        pts=M([(x0+x*(W-1),y+v*2.4) for x,v in BROW[b]],s);A.line(pts,c,w=w)
def mouth(A,m,x,y,S,sp):
    I='#8a1430';T='#ff7a7a';W='#ffffff'
    ln=lambda p,w=1:A.line([(x+a,y+b) for a,b in p],L,w=w)
    poly=lambda p:[(x+.5+a,y+b)+tuple(r) for a,b,*r in p]
    if m=='none':return
    if m=='flat':ln([(-3,0),(4,0)])
    elif m=='dash':ln([(-1.5,0),(2.5,0)])
    elif m=='smile':ln([(-5,-1),(-2,1.4),(3,1.4),(6,-1)])
    elif m=='smirk':ln([(-4,1),(1,1.4),(6,-1.6)])
    elif m=='sad':ln([(-4,2),(-1,0),(2,0),(5,2)])
    elif m=='wavy':
        for a in range(-8,10):yy=int(round(y+1.5*math.sin(a*math.pi/3)));A.a[yy,int(x)+a]=A.a[yy+1,int(x)+a]=(*hexc(L),255)
    elif m=='cat':ln([(-5,-1),(-3,1),(0,-.6),(3,1),(6,-1)])
    elif m in('laugh','grin','shout','gasp','talk'):
        P={'laugh':[(-9,-3,1),(0,-1.6),(9,-3,1),(6.5,5),(0,8.5),(-6.5,5)],'grin':[(-8,-2,1),(0,-.6),(8,-2,1),(5,3),(0,4.6),(-5,3)],'shout':[(-7,-3),(0,-4.5),(7,-3),(8,4),(5,8.5),(-5,8.5),(-8,4)],'gasp':[(-3.4,-2),(0,-3.6),(3.4,-2),(3.8,2.4),(0,5),(-3.8,2.4)],'talk':[(-4,-1,1),(4,-1,1),(2.5,3),(-2.5,3)]}[m]
        q=A.part(poly(P),['','',I],[],L)
        if m in('laugh','grin'):A.put(q&A.mask(poly([(-12,-6),(12,-6),(12,1.2 if m=='laugh' else 1),(-12,1.2 if m=='laugh' else 1)]),False),W)
        if m in('laugh','shout'):A.put(q&A.mask(poly([(-6,9),(-4,5),(0,4),(4,5),(6,9)])),T)
        if sp.get('fang') and m in('laugh','shout','grin'):A.part(poly([(4,-2,1),(7,-2,1),(5.5,3,1)]),['','',W],[],None)
    elif m=='bite':
        q=A.part(poly([(-7,-2),(7,-2),(7,3),(-7,3)]),['','',W],[],L,curve=False);ln([(-6,.4),(7,.4)])
        for a in(-3.5,0,3.5):A.line([(x+.5+a,y-2),(x+.5+a,y+2.6)],L,curve=False)
def head(A,sp,ex):
    S=SKIN[sp.get('skin','m')];k=sp.get('face','m')
    if not sp.get('noear'):
        for s in(0,1):
            A.part(M([(26,50),(21,48),(18.5,53),(20.5,61),(26,64)],s),S,[(1,M([(25,53),(22,52),(21.5,56),(23,60),(26,60)],s))],L)
    f=A.part(FACE[k],S,[(1,[(20,20),(76,20),(76,sp.get('sy',44)),(60,sp.get('sy',44)+1),(48,sp.get('sy',44)-2),(36,sp.get('sy',44)+1),(20,sp.get('sy',44))]),(1,[(74,50),(76,72),(58,84),(50,82),(62,74),(69,64)])],L)
    if ex=='d':gloom(A,f,sp)
    # 顔の輪郭は2ドット（持ち主の好み 2026-12-24）
    g=f.copy()
    for _ in range(1):g=g&np.roll(g,1,0)&np.roll(g,-1,0)&np.roll(g,1,1)&np.roll(g,-1,1)
    r=f&~g&(np.mgrid[0:A.H,0:A.W][0]>sp.get('sy',44));A.ring=(r,A.a[r].copy());A.put(r,L)
    return f
def feats(A,sp,ex,f=None):
    # 目鼻口。前髪より後に描くので、髪で隠れない
    S=SKIN[sp.get('skin','m')];k=sp.get('face','m');e,b,m={**EXP,**sp.get('exp',{})}[ex]
    if sp.get('blush',k in'fk') or ex=='g':
        c=S[1]
        for s in(0,1):
            for j in range(3):A.line(M([(27+j*3,66),(29+j*3,63)],s),'#f07868' if sp.get('skin')!='d' else '#c85a48',curve=False)
    for s in(0,1):
        if s==0 and sp.get('hide'):continue
        eye(A,s,e,sp)
    ny=sp.get('ny',65)
    if sp.get('nose')=='big':A.line([(46,ny-7),(43.5,ny-1),(46,ny+1.4),(50,ny+1),(51.5,ny-1.4)],S[0])
    elif sp.get('nose')!='no':A.line([(46.5,ny-1),(48.5,ny)],S[0],curve=False)
    mouth(A,m,CX,sp.get('my',71),S,sp)
    brows(A,sp,b)
    if ex=='d' and sp.get('tear',1): # 目じりの涙
        for z in(0,1):
            if not(z==0 and sp.get('hide')):A.part(M([(29,sp.get('ey',49)+11),(32.5,sp.get('ey',49)+13),(31.5,sp.get('ey',49)+17),(28,sp.get('ey',49)+16)],z),['','','#8cd8ff'],[('#ffffff',M([(29,sp.get('ey',49)+12),(31,sp.get('ey',49)+12),(31,sp.get('ey',49)+14),(29,sp.get('ey',49)+14)],z) if z==0 else [(64,sp.get('ey',49)+12),(66,sp.get('ey',49)+12),(66,sp.get('ey',49)+14),(64,sp.get('ey',49)+14)])],'#3a80c0')
def gloom(A,f,sp):
    # 沈んだ時は、顔の上半分に青い影をかぶせる
    y=sp.get('ey',49)+2;yy=np.mgrid[0:A.H,0:A.W][0];m=f&(yy<y)
    a=A.a[m].astype(int);a[:,:3]=(a[:,:3]*.55+np.array([120,130,190])*.45);A.a[m]=a.astype(np.uint8)
    for x in range(30,68,5):A.line([(x,y-14),(x,y-3-(x%3))],'#5a64a0',curve=False,inside=f&(yy<y))
def fx(A,sp,ex):
    if ex in('w','g') and sp.get('sweat',1):
        ox,oy=sp.get('sw',(0,0));o=lambda p:[(q[0]+ox,q[1]+oy)+tuple(q[2:]) for q in p]
        A.part(o([(76,34,1),(80,42),(79,47),(75.5,48.5),(72,46),(72,41)]),['','','#7cd0ff'],[('#d8f4ff',o([(73.5,42),(75.5,41),(75.5,46),(73.5,46)]))],'#1c5a9c')
    if ex in('o','g'):
        ox,oy=sp.get('zap',(0,0))
        for p in ([(16,20),(12,20),(6,11)],[(10,31),(9,35),(0,30)],[(24,12),(20,14),(18,4)]):A.part([(a+ox,b+oy) for a,b in p],['','','#ffe23a'],[],L,curve=False)
def neck(A,sp,wide=0,y=76):
    S=SKIN[sp.get('skin','m')];w=wide
    A.part([(41-w,y),(54+w,y),(54+w,86),(60+w,90),(47.5,99),(35-w,90),(41-w,86)],S,[(1,[(38-w,y),(57+w,y),(57+w,84),(48,88),(38-w,85)])],L,curve=False)
def body(A,c,w=0,top=88,hi=True):
    C=CLOTH[c]
    return A.part([(14-w,105),(16-w,97),(24-w,91),(37,top-2),(47.5,top),(58,top-2),(71+w,91),(79+w,97),(81+w,105)],C,[(1,[(62,top-2),(72+w,90),(84+w,98),(84+w,106),(66,106)])]+([(3,[(16-w,98),(24-w,92),(32,89),(26,95),(20-w,103)])] if hi else []),L)

# ================= 所属ごとの服の決まり（2026-12-24） =================
# ギルド＝緑の肩かけと、丸に縦線の記章。王立協会＝黒に白いふち、金のひし形（空の裂け目と同じ形）。
# 市の商人＝四角い穴のあいた、丸い金の鑑札。用心棒組合＝左右で朱と白に分けた陣羽織と、盾。山賊＝牙を描いた赤い布
def badge(A,k,x,y):
    if k=='guild':
        A.part([(x+5.4*math.cos(t*math.pi/6),y+5.4*math.sin(t*math.pi/6)) for t in range(12)],CLOTH['green'],[],L)
        A.bmp(int(x)-4,int(y)-4,["...www...",".wwwwwww.",".w..w..w.","w...w...w","w...w...w","w...w...w",".w..w..w.",".wwwwwww.","...www..."],dict(w='#ffffff'))
    elif k=='soc': # 王立協会
        A.part([(x,y-7.5),(x+5,y),(x,y+7.5),(x-5,y)],CLOTH['gold'],[(1,[(x,y-8),(x+6,y),(x,y+8)])],L,curve=False);A.bmp(int(x)-1,int(y)-4,[".k.","kk.",".k.",".kk",".k.","kk.",".k.",".k."],dict(k=L))
    elif k=='coin': # 市の鑑札
        A.part([(x+5.2*math.cos(t*math.pi/6),y+5.2*math.sin(t*math.pi/6)) for t in range(12)],CLOTH['gold'],[(1,[(x,y-6),(x+7,y),(x,y+7)]),(3,[(x-4,y-3),(x,y-5),(x-1,y),(x-4,y+1)])],L);A.bmp(int(x)-1,int(y)-1,["kkk","kkk","kkk"],dict(k=L))
    elif k=='union': # 盾
        A.part([(x-6,y-6),(x+6,y-6),(x+6,y+1),(x,y+8),(x-6,y+1)],CLOTH['gold'],[(1,[(x,y-7),(x+7,y-7),(x+7,y+4),(x,y+9)])],L,curve=False);A.bmp(int(x)-3,int(y)-3,["k.k.k.k","kkkkkkk","kkkkkkk",".kkkkk.",".kkkkk."],dict(k=L))
def cape(A,c,trim=None,w=0,top=85,dag=True):
    # 肩かけ。すそは、ぎざぎざに切りこむ
    C=CLOTH[c];n=8;x0,x1=13-w,82+w
    def shape(d):
        b=[]
        for i in range(n+1):
            x=x1-(x1-x0)*i/n;y=101-abs(i-n/2)*.9-d;b.append((x,y-(3.5 if dag else 0),1) if i%1==0 else(x,y))
            if i<n and dag:b.append((x-(x1-x0)/n/2,y+2.5,1))
        return [(x0,97-d),(19-w,90),(30,top+1),(38,top-1),(47.5,top+5),(57,top-1),(65,top+1),(76+w,90),(x1,97-d)]+b
    sh=[(1,[(60,top-4),(98,top),(98,106),(62,106)]),(3,[(18-w,93),(28,87),(34,87),(26,94),(20-w,98)])]
    if trim:
        A.part(shape(0),CLOTH[trim],[(1,[(60,top-4),(98,top),(98,106),(62,106)])],L);m=A.mask(shape(3.4));A.put(m,C[2]);[A.put(m&A.mask(q),C[t]) for t,q in sh]
    else:A.part(shape(0),C,sh,L)
def tabard(A,w=8):
    # 左右で色を分けた陣羽織（朱と白）
    R=CLOTH['red'];W=CLOTH['white'];yy,xx=np.mgrid[0:A.H,0:A.W]
    m=A.mask([(14-w,105),(16-w,97),(24-w,91),(37,86),(47.5,90),(58,86),(71+w,91),(79+w,97),(81+w,105)])
    A.part(m,R,[],L);A.put(m&(xx>47),W[2]);A.put(m&(xx>72),W[1]);A.put(m&A.mask([(16-w,98),(24-w,92),(32,89),(26,95),(20-w,103)]),R[3])
    A.line([(47.5,88),(47.5,105)],L,curve=False)
def hoodup(A,c,trim,out,inn,sx=62):
    # かぶった頭巾。顔のまわりに、ふちどり
    C=CLOTH[c];T=CLOTH[trim];o=A.mask(out);i=A.mask(inn);cx=sum(p[0] for p in inn)/len(inn);cy=sum(p[1] for p in inn)/len(inn)
    g=A.mask([(cx+(p[0]-cx)*1.14,cy+(p[1]-cy)*1.12) for p in inn])&o;r=o&~i;xx=np.mgrid[0:A.H,0:A.W][1]
    e=np.zeros_like(o);e[1:]|=o[:-1];e[:-1]|=o[1:];e[:,1:]|=o[:,:-1];e[:,:-1]|=o[:,1:];A.put(e&~o&~i,L)
    A.put(r,C[2]);A.put(r&(xx>sx),C[1]);A.put(r&g,T[2]);A.put(r&g&(xx>sx),T[1])
    for q in(g,i):A.put((q&~(np.roll(q,1,0)&np.roll(q,-1,0)&np.roll(q,1,1)&np.roll(q,-1,1)))&o,L)
    return r&~g

def grow(m):
    e=m.copy();e[1:]|=m[:-1];e[:-1]|=m[1:];e[:,1:]|=m[:,:-1];e[:,:-1]|=m[:,1:];return e
def contour(A):
    # 背景と分ける、いちばん外の線だけ2ドットにする（内側の線は細いまま）
    m=A.a[...,3]>0
    if hasattr(A,'ring'): # ほおが外に面する所は、3ドットにならないよう内側を戻す
        r,c=A.ring;out=~m
        for _ in range(3):out=grow(out)
        dark=(A.a[r][:,:3]==np.array(hexc(L))).all(1);n=A.a[r];k=dark&out[r];n[k]=c[k];A.a[r]=n
    A.put(grow(m)&~m,L)
