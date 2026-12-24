from cast_town import *
TO=dict(hair='brown',iris='blue',tilt=1.8,bw=3,browc=L,by=0,exp={'n':('n','sad','flat'),'s':('smile','sad','laugh'),'w':('small','sad','wavy'),'d':('down','sad','sad'),'g':('gag','sad','shout')})
def kite(A,x,y,w,h,C,rot=0,rim=None,cross=0,dent=0):
    c,s=math.cos(rot),math.sin(rot);T=lambda p:[(x+a*w*c-b*h*s,y+a*w*s+b*h*c)+tuple(r) for a,b,*r in p]
    out=[(0,-1,1),(.62,-.62),(.9,-.05),(.62,.6),(0,1),(-.62,.6),(-.9,-.05),(-.62,-.62)]
    A.part(T(out),rim or C,[(1,T([(0,-1.1),(1.1,-1),(1.1,1.1),(0,1.1)]))],L,curve=False)
    A.part(T([(a*.74,b*.78,*r) for a,b,*r in out]),C,[(1,T([(0,-1),(1,-1),(1,1),(0,1)])),(3,T([(-.5,-.3),(-.2,-.6),(-.15,.1),(-.45,.3)]))],None,curve=False)
    if cross:A.line(T([(0,-.72),(0,.72)]),(rim or C)[2],curve=False,w=2);A.line(T([(-.6,-.12),(.6,-.12)]),(rim or C)[2],curve=False,w=2)
    if rim and w>12 and C is not HAIR['brown']:A.part([(x+3.6*math.cos(k),y+3.6*math.sin(k)) for k in range(6)],CLOTH['gold'],[],L)
    if dent:
        A.line(T([(-.3,-.1),(.35,.25)]),L,curve=False)
def scarf(A,tail=1,patch=1):
    R=CLOTH['red']
    if tail:A.part([(68,84),(80,76),(90,79),(95,73,1),(95,88),(88,93),(95,101,1),(82,99),(70,95)],R,[(1,[(70,90),(84,87),(96,84),(96,106),(70,102)])],L)
def scarf2(A):
    R=CLOTH['red']
    A.part([(20,88),(29,79),(47.5,85),(66,79),(76,88),(73,96),(60,99),(47.5,101),(35,99),(23,96)],R,[(1,[(22,93),(36,95),(48,97),(60,95),(76,89),(74,99),(48,103),(22,99)]),(3,[(24,88),(30,82),(44,87),(38,90),(27,91)])],L)
    A.line([(64,81),(57,89),(60,97)],R[1])
    A.part([(58,86),(68,84),(70,93),(60,95)],CLOTH['blue'],[(1,[(64,84),(71,84),(71,95),(64,95)])],L,curve=False) # つぎ当て
    for x,y in((57,88),(59,93),(69,86),(70,91)):A.line([(x,y),(x+2,y)],'#fff0cc',curve=False)
    badge(A,'guild',33,91)
def mop(A,H): # 小さめで、あちこちへはねる。背中の物が見えるように
    hair(A,H,[(24,62,1),(20,53),(13,56,1),(16,45),(11,40,1),(18,34),(17,26,1),(26,24),(31,15,1),(38,19),(47,12,1),(53,18),(63,14,1),(65,21),(76,22,1),(75,30),(84,35,1),(78,42),(84,52,1),(76,52),(73,62,1),(70,49),(65,42),(62,53,1),(55,43),(47,54,1),(43,43),(35,52,1),(33,43),(27,51,1)],
      shade=[[(64,10),(90,20),(90,66),(70,66),(72,46),(64,30)],[(8,44),(20,44),(33,39),(46,38),(60,39),(74,46),(80,66),(8,66)]],hi=[[(21,37),(27,28),(38,22),(50,20),(42,26),(32,31),(25,40)]],glow=[[(29,31),(36,25.5),(43,23.5),(37,28),(32,32)]],lines=[[(46,16),(38,28),(36,42)],[(53,18),(54,30),(50,42)],[(64,20),(66,32),(62,44)],[(74,30),(74,44)]])
# A：背中に、借りた盾をぜんぶ背負う。並んだ盾が、背板に見える
@cast('stA',**TO)
def stA(A,sp,ex):
    S=CLOTH['steel'];B=CLOTH['brown'];G=CLOTH['green'];Y=CLOTH['gold']
    for a in((10,64,14,20,-1.0,B,Y,1,0),(86,64,14,20,1.0,S,B,0,1),(16,32,16,23,-.62,G,Y,1,0),(80,32,16,23,.62,B,S,0,1),(48,14,18,25,0,S,Y,1,0)):kite(A,*a[:4],a[5],a[4],a[6],a[7],a[8])
    scarf(A);body(A,'blue');neck(A,sp);scarf2(A);head(A,sp,ex);mop(A,HAIR['brown']);feats(A,sp,ex)
    A.part([(62,66),(70,63),(71.5,68),(63.5,71)],['','#d8c8a0','#fff8e0'],[],'#8a5a40',curve=False)
# B：髪そのものが、背板のように立つ
@cast('stB',**TO)
def stB(A,sp,ex):
    H=HAIR['brown'];scarf(A);A.part([(4,64),(10,61),(28,100),(20,104)],CLOTH['brown'],[],L,curve=False);A.part([(0,66),(13,57),(16,61),(3,71)],CLOTH['gold'],[],L,curve=False)
    body(A,'blue');neck(A,sp);scarf2(A)
    for x,y,w,h,r in((87,58,11,17,1.35),(84,36,13,20,.95),(70,17,14,21,.45),(26,17,14,21,-.45),(12,36,13,20,-.95),(48,11,15,22,0)):kite(A,x,y,w,h,CLOTH['green'] if 0 else H,r,rim=ramp(H[0],H[0],H[1],H[2]))
    head(A,sp,ex);mop(A,H);feats(A,sp,ex)
    A.part([(62,66),(70,63),(71.5,68),(63.5,71)],['','#d8c8a0','#fff8e0'],[],'#8a5a40',curve=False)
# C：みんなの荷物を背負う。てっぺんに、ギルドの鍋
@cast('stC',**TO)
def stC(A,sp,ex):
    B=ramp('#4a4430','#8a8058','#c8bc88','#e4dcb0','#fff8d8');C=CLOTH['pink'];G=CLOTH['green'];K=CLOTH['black'];S=CLOTH['steel']
    A.part([(8,100),(6,40),(12,24),(84,24),(90,40),(88,100)],B,[(1,[(56,20),(94,24),(94,104),(70,104),(76,50)]),(3,[(10,44),(16,30),(24,30),(16,80)])],L)
    A.part([(2,44),(0,34),(8,27),(20,30),(20,44),(10,50)],C,[(1,[(0,40),(20,38),(20,50),(4,50)])],L);A.part([(94,46),(96,34),(88,26),(76,30),(76,44),(86,50)],G,[(1,[(78,38),(97,38),(94,52),(78,50)])],L)
    A.line([(4,40),(10,36),(14,41),(9,44)],C[0]);A.line([(92,40),(86,35),(81,40),(86,44)],G[0])
    A.part([(22,24),(20,8),(76,8),(74,24),(48,30)],K,[(1,[(56,4),(80,4),(78,32),(54,32)]),(3,[(25,11),(32,11),(32,22),(27,22)])],L);A.part([(16,10),(20,4),(48,1),(76,4),(80,10),(48,14)],S,[(1,[(54,0),(82,4),(82,12),(54,15)])],L);A.part([(44,3),(44,-3),(52,-3),(52,3)],CLOTH['gold'],[],L)
    A.part([(84,96),(80,60),(86,58),(92,94)],S,[],L,curve=False)
    for y in(56,78):A.line([(7,y),(20,y+2)],B[0]);A.line([(76,y+2),(90,y)],B[0])
    for x,y in((13,66),(83,66)):A.part([(x-4,y-5),(x+4,y-5),(x+4,y+5),(x-4,y+5)],CLOTH['gold'],[],L,curve=False)
    scarf(A,0);body(A,'blue');neck(A,sp)
    for s in(0,1):A.part(M([(16,96),(24,82),(32,82),(27,104),(17,104)],s),CLOTH['straw'],[],L)
    scarf2(A);head(A,sp,ex)
    H=HAIR['brown'];mop(A,H);feats(A,sp,ex)
    A.part([(62,66),(70,63),(71.5,68),(63.5,71)],['','#d8c8a0','#fff8e0'],[],'#8a5a40',curve=False)
# モサ：笠・三つ編み・兄の赤いひもは、そのまま。肩かけだけ、協会の黒に白いふち
RI={**CAST['rin'][1]}
@cast('moN',**RI)
def moN(A,sp,ex):
    f=CAST['rin'][0];b0,c0=CLOTH['blue'],HAIR['navy'];g=globals();old=badge
    import cast as K
    kb=K.badge;K.badge=lambda A,k,x,y:kb(A,'soc',x+1,y-1);CLOTH['blue']=CLOTH['black']
    pt=A.part
    f(A,sp,ex);K.badge=kb;CLOTH['blue']=b0
    A.line([(20,97),(33,101),(47,103),(62,101),(76,97)],'#f4f8ff',w=2)
# ギガノ：歴戦の傷。角の片方は折れ、つぎ当て。名のある人らしく、襟に3つの陣営の記章
GI={**CAST['giga'][1],'bw':5}
def scar(A,p,w=1):
    A.line([(x+1,y) for x,y in p],'#a84a3c',w=w);A.line(p,'#ffd8b8',w=w)
@cast('giN',**GI)
def giN(A,sp,ex):
    CAST['giga'][0](A,sp,ex);S=SKIN['m']
    P,Q='#b8523e','#ffe6d0'
    def cut(p,w):
        A.line([(x+w,y) for x,y in p],Q,curve=False,w=1);A.line(p,P,curve=False,w=w)
    cut([(55,38),(57,46)],2);cut([(58,59),(61,70)],2) # まゆと、ほおを切った、一つの長い傷
    cut([(37,60),(45,62),(53,60)],1) # 鼻すじの横傷
    for x in range(33,63,3):
        y=int(76+2.4*math.cos((x-48)/7)-1);A.a[y,x]=A.a[y+1,x+1]=(*hexc('#b07a58'),255)
    A.part([(76,10),(84,1),(90,6),(82,14)],['','','#cde0ea'],[],None) if 0 else None
    A.part([(17,8),(22,6),(25,13),(19,15)],CLOTH['steel'],[],L,curve=False) # 角のつぎ当て
    for s,p in((0,[(12,48),(18,54),(14,60)]),):pass
    badge(A,'guild',22,92);badge(A,'coin',48,99);badge(A,'soc',74,92)
if __name__=='__main__':
    from PIL import ImageFont
    f=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s,index=0);BG='#f3ead8';I='#2a2340'
    im=Image.new('RGB',(1200,1870),BG);d=ImageDraw.Draw(im);pc=lambda c,e,k:draw(c,e).img(k,'#cde0ea').convert('RGB')
    def cell(x,y,c,t,n):
        im.paste(pc(c,'n',3),(x,y));
        A=draw(c,'n');A.a[A.a[...,3]>0]=(42,35,64,255);im.paste(A.img(1,'#cde0ea').convert('RGB'),(x+188,y+316));im.paste(pc(c,'g' if c!='moN' else 's',1),(x+92,y+316));im.paste(pc(c,'w',1),(x-4,y+316));d.text((x,y+424),t,font=f(28),fill=I);d.text((x,y+462),n,font=f(22),fill='#5a4a68')
    d.text((14,8),'ステゴ',font=f(40),fill=I)
    for i,(c,t,n) in enumerate([('toma','今の絵',''),('stA','A 盾の背板','並んだ盾が背板に見える'),('stB','B 髪の背板','髪が背板のように立つ'),('stC','C 大荷物','みんなの荷物と、鍋')]):cell(8+i*298,66,c,t,n)
    d.text((14,570),'ギガノ',font=f(40),fill=I);d.text((610,570),'モサ',font=f(40),fill=I)
    for i,(c,t,n) in enumerate([('giga','今の仮の絵',''),('giN','傷と記章','目の傷、そりあと、3つの記章'),('rin','今の絵',''),('moN','協会の新人','笠はそのまま、服は協会')]):cell(8+i*298,628,c,t,n)
    im=im.crop((0,0,1200,1130));im.save('/home/claude/work/list/9_描き直し案.png')
