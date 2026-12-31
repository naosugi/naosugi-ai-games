# 汎用の立ち絵と、それを少し直した名前つきの人（持ち主 2026-12-31「名前付きキャラは汎用絵を手直しする省エネな感じで全員絵が欲しい」「名前の無い人たちは汎用絵を作って使って欲しい」）
# python3 cast_gen.py で、../portrait2/faces/g_*.webp を書き出す。だれがどの絵かは、dev/year1/face.js
# 元の絵：cast_town.py（2026-12-23に描いて、使っていなかった町の人18人）と、下の person（髪形・服・小物の組み合わせ）
import os,sys
from cast_town import *
C_=CLOTH
HAIR['ash']=ramp('#3a322c','#5a5048','#8a7c6c','#b4a690','#dcd0bc') # 師匠アロ。戦いの絵（portrait2/extra.py の aro）と同じ色
def recol(a,mp): # 色の組を、べつの組へ入れかえる
    b=a.copy()
    for s,d in mp:
        for x,y in zip(s,d):
            m=(a[...,:3]==np.array(hexc(x))).all(2)&(a[...,3]>0);b[m]=(*hexc(y),255)
    return b
F_=dict(
 short=[(22,63,1),(17,46),(19,28),(32,13),(48,8),(64,13),(77,28),(79,46),(74,63,1),(71,48),(62,41),(54,49,1),(45,41),(35,50,1),(28,43),(25,52)],
 neat=[(22,60),(17,42),(23,23),(39,11),(59,11),(74,22),(79,42),(74,60),(71,46),(64,37),(48,40),(37,34),(28,43)],
 tuft=[(23,62,1),(16,48),(10,42,1),(17,34),(14,20,1),(28,18),(36,6,1),(46,11),(58,5,1),(64,15),(79,14,1),(77,28),(86,38,1),(79,46),(74,62,1),(70,49),(61,54,1),(54,43),(46,52,1),(39,42),(31,52,1),(27,46)],
 wild=[(24,64,1),(11,61,1),(17,50),(3,42,1),(14,35),(4,20,1),(22,20),(20,4,1),(37,11),(47,-1,1),(56,10),(74,2,1),(73,17),(92,16,1),(81,31),(95,41,1),(79,47),(87,61,1),(73,64,1),(70,47),(62,42),(56,49,1),(49,41),(41,50,1),(34,42),(28,50)],
 part=[(21,62,1),(18,46),(20,30),(32,16),(48,11),(64,16),(76,30),(78,46),(74,62,1),(70,46),(60,34),(48,27),(36,34),(27,46)],
 bang=[(21,64,1),(18,46),(20,29),(33,15),(48,11),(63,15),(76,29),(78,46),(74,64,1),(71,51),(62,46),(48,48),(34,46),(26,51)],
 bald=0)
SH_=[[(62,0),(98,4),(98,70),(70,64),(72,46),(64,28)],[(10,46),(28,40),(48,38),(68,40),(86,46),(86,70),(10,70)]]
HI_=[[(23,34),(31,21),(44,15),(56,16),(48,21),(37,24),(28,35)]]
def specs(A,c='#f4f8ff'): # まるいめがね。目が見えるよう、わくだけ
    for s in(0,1):
        p=[(CX+(-13.5 if not s else 13.5)+10*math.cos(k*math.pi/8),55+9*math.sin(k*math.pi/8)) for k in range(17)]
        A.line(p,L,curve=False,w=2);A.line([(x,y-1) for x,y in p],c,curve=False)
    A.line([(44,54),(51,54)],L,curve=False)
def person(A,sp,ex):
    H=HAIR[sp['hair']];h=sp.get('hs','short');t=sp.get('top','cream');W=C_['white']
    if sp.get('back')=='bob':hair(A,H,[(20,40),(13,60),(14,76),(26,84),(70,84),(82,76),(83,60),(76,40),(48,20)],shade=[[(6,54),(92,54),(92,90),(6,90)]])
    if sp.get('back')=='long':hair(A,H,[(20,38),(12,62),(12,90),(24,102),(72,102),(84,90),(84,62),(76,38),(48,20)],shade=[[(6,54),(92,54),(92,104),(6,104)]])
    if sp.get('back')=='tail':hair(A,H,[(66,24),(80,16),(91,28),(92,50),(84,68,1),(80,50),(72,40)],shade=[[(84,18),(98,24),(96,70),(80,60)]])
    if sp.get('soc'): # 協会の服。頭巾は、うしろへおろしている
        K=C_['black'];A.part([(14,84),(22,70),(40,66),(56,66),(74,70),(82,84),(74,96),(22,96)],K,[(1,[(56,64),(86,70),(86,98),(56,98)])],L)
        body(A,'black',w=2);cape(A,'black',trim='white',w=2,top=86,dag=False)
    else:body(A,t,w=sp.get('w',1))
    neck(A,sp,wide=sp.get('nk',0))
    if sp.get('gcape'):cape(A,'green',w=0)
    if sp.get('collar'):
        q=C_[sp['collar']];A.part([(30,92),(39,85),(47.5,95),(56,85),(65,92),(56,101),(47.5,97),(39,101)],q,[(1,[(55,84),(68,92),(56,103),(49,96)])],L,curve=False)
    if sp.get('scarf'):
        q=C_[sp['scarf']];A.part([(27,88),(36,82),(47.5,88),(59,82),(69,88),(65,97),(47.5,100),(31,97)],q,[(1,[(56,82),(72,88),(66,99),(50,101)]),(3,[(31,88),(37,85),(43,89),(35,92)])],L)
    if sp.get('apron'):
        q=C_[sp['apron']];A.part([(33,105),(34,96),(62,96),(63,105)],q,[(1,[(55,95),(64,95),(64,106),(55,106)])],L,curve=False);A.line([(35,96),(30,87)],q[2],w=2);A.line([(61,96),(66,87)],q[1],w=2)
    if sp.get('cord'): # モサの笠と同じ、赤いひも
        A.line([(33,86),(40,95),(47,99),(55,95),(62,86)],C_['red'][2],w=2);A.part([(44,97),(51,97),(53,105),(48,102),(43,105)],C_['red'],[],L,curve=False)
    if sp.get('bdg'):badge(A,sp['bdg'],sp.get('bx',67),96)
    head(A,dict(sp,sy=sp.get('sy',26 if h=='bald' else 44)),ex)
    if h=='bald':
        S=SKIN[sp['skin']];A.part([(26.5,47),(25,32),(33,19),(48,14),(63,19),(71,32),(69.5,47)],S,[(3,[(29,36),(35,24),(46,18),(40,29),(33,42)]),(1,[(62,17),(74,32),(72,48),(66,44)])],L);A.part([(27,44),(69,44),(69,50),(27,50)],S,[],None,curve=False)
        for s in(0,1):hair(A,H,M([(28,38),(18,38),(13,47,1),(17,51),(13,60,1),(21,66),(27,63)],s),shade=[M([(8,54),(28,50),(28,70),(8,70)],s)])
    else:hair(A,H,F_[h],shade=SH_,hi=HI_,lines=[[(47,12),(38,26),(33,40)],[(52,12),(56,26),(60,38)]])
    if sp.get('bun'):hair(A,H,[(36,14),(34,4),(42,-3),(54,-3),(62,4),(60,14),(48,17)],shade=[[(52,-6),(66,-4),(66,18),(52,18)]],hi=[[(38,6),(42,0),(48,0),(42,6)]])
    if sp.get('ker'): # 頭の布
        q=C_[sp['ker']];A.part([(16,42),(18,24),(31,10),(48,5),(65,10),(78,24),(80,42),(66,32),(48,29),(30,32)],q,[(1,[(58,4),(84,22),(84,44),(68,34),(62,28)]),(3,[(22,30),(31,16),(44,10),(38,18),(29,28)])],L)
        A.part([(76,34),(90,30,1),(86,40),(92,50,1),(78,43)],q,[(1,[(80,38),(94,40),(92,52),(78,44)])],L)
    if sp.get('cap'):
        q=C_[sp['cap']];A.part([(15,36),(20,18),(36,7),(58,6),(75,17),(81,36),(66,31),(48,29),(30,31)],q,[(1,[(60,2),(86,18),(86,40),(68,33),(64,20)]),(3,[(23,26),(32,14),(46,10),(38,18),(29,27)])],L);A.part([(12,36),(30,29),(48,27),(66,29),(84,36),(80,42),(48,34),(16,42)],q,[(1,[(54,26),(88,36),(82,44),(54,36)])],L)
    if sp.get('band'):q=C_[sp['band']];A.part([(18,40),(30,33),(48,31),(66,33),(78,40),(78,46),(66,39),(48,37),(30,39),(18,46)],q,[(1,[(58,30),(80,38),(80,48),(58,40)])],L)
    feats(A,sp,ex)
    S=SKIN[sp['skin']]
    if sp.get('old'):
        for s in(0,1):A.line(M([(30,66),(33,69),(34,73)],s),S[1]);A.line(M([(24,53),(27,55)],s),S[1])
        A.line([(40,40),(48,41),(56,40)],S[1]) if h=='bald' else 0
    bd=sp.get('beard')
    if bd: # ひげ
        B=HAIR[sp.get('bc',sp['hair'])]
        if bd=='full':hair(A,B,[(25,60,1),(30,67),(40,69),(47.5,67),(56,69),(66,67),(71,60,1),(72,74),(66,86),(56,93),(47.5,98,1),(39,93),(30,86),(24,74)],shade=[[(58,62),(76,58),(76,90),(50,100),(60,84)]]);mouth(A,{'s':'laugh','o':'gasp','a':'grin'}.get(ex,'flat'),CX,76,S,sp)
        if bd in('mus','gost'):hair(A,B,[(47.5,69),(39,68),(31,73,1),(38,74.5),(47.5,72.5),(57,74.5),(65,73,1),(56,68)],shade=[[(50,66),(68,70),(66,78),(52,76)]])
        if bd=='gost':hair(A,B,[(42,80),(48,79),(54,80),(52,90),(48,95,1),(44,90)],shade=[[(49,78),(56,78),(54,96),(49,96)]])
    if sp.get('stub'):
        for x,y in((34,72),(38,75),(42,77),(54,77),(58,75),(62,72),(48,78),(36,69),(61,69)):A.a[y,x]=(*hexc(S[1]),255)
    if sp.get('spec'):specs(A)
    if sp.get('band2'):A.part([(63,62),(71,59),(72.5,64),(64.5,67)],['','#d8c8a0','#fff8e0'],[],'#8a5a40',curve=False)
    if sp.get('num'): # 首の番号札
        A.part([(35,94),(61,93),(62,104),(36,105)],W,[],L,curve=False);D={'1':[".#","##",".#",".#",".#"],'2':["##.","..#",".#.","#..","###"],'4':["#.#","#.#","###","..#","..#"],'3':["##.","..#",".#.","..#","##."]};x=40
        for c in sp['num']:A.bmp(x,97,D[c],{'#':L});x+=len(D[c][0])+2
def P(id,**k):CAST[id]=(person,{**dict(hair='brown',skin='m',iris='brown',face='m',bw=2,sweat=1),**k})
SOFT=dict(exp={'n':('n','soft','smile'),'s':('smile','up','laugh'),'w':('small','sad','wavy'),'d':('down','sad','sad')});CALM=dict(exp={'n':('n','n','flat'),'s':('smile','soft','smile'),'w':('small','sad','flat')});TIRED=dict(exp={'n':('half','n','flat'),'s':('half','soft','smirk'),'w':('small','sad','flat')});OLDE=dict(exp={'n':('slit','soft','smile'),'s':('smile','up','grin'),'o':('n','up','gasp'),'w':('half','sad','wavy'),'d':('shut','sad','sad')})
OM=dict(face='o',ew=10,eh=8,ey=51,ny=66,my=75,gap=8,blush=False,fold=0)
# ---- 汎用：町の人 ----
P('town1',hair='chest',hs='neat',top='blue',collar='cream',**CALM)
P('town2',hair='wine',hs='bang',back='bob',skin='f',face='f',iris='green',lash=1,top='yellow',apron='cream',bw=1,**SOFT)
P('town3',hair='dark',hs='short',skin='t',top='green',collar='cream',stub=1,face='o',nose='big',bw=4,exp=CALM['exp'],ew=10,eh=8,ey=51,ny=66,my=75,gap=8)
P('town4',hair='black',hs='part',back='long',skin='m',face='f',iris='amber',lash=1,top='purple',collar='white',bw=1,**SOFT)
P('youth',hair='orange',hs='tuft',top='teal',collar='cream',iris='green',band2=1,face='k',ey=54,my=73,ny=68,sy=50,**SOFT)
P('oldw',hair='white',hs='part',bun=1,skin='f',face='o',iris='grey',top='purple',scarf='cream',bw=1,browc='#98a4c8',old=1,blush=True,ey=52,my=74,ny=67,**OLDE)
P('oldm',hair='white',hs='bald',skin='m',top='brown',collar='cream',beard='full',bw=4,browc='#98a4c8',old=1,**{**OM,**OLDE})
P('kidb',hair='brown',hs='tuft',top='red',collar='cream',face='k',skin='m',iris='brown',eh=12,ey=58,my=74,ny=69,sy=54,blush=True,zap=(0,6),**SOFT)
P('kidg',hair='chest',hs='bang',back='tail',top='pink',collar='white',face='k',skin='f',iris='green',lash=1,eh=12,ey=58,my=74,ny=69,sy=54,blush=True,zap=(0,6),bw=1,**SOFT)
P('farm',hair='grey',hs='short',ker='white',skin='t',top='green',collar='cream',stub=1,nose='big',bw=4,**{**OM,**CALM})
# ---- 汎用：商人・ギルド・協会 ----
P('mer1',hair='black',hs='neat',cap='brown',top='cream',collar='brown',bdg='coin',**SOFT)
P('mer2',hair='grey',hs='neat',skin='f',top='black',collar='cream',bdg='coin',spec=1,bw=3,old=1,face='l',**TIRED)
P('gui1',hair='dark',hs='short',band='green',gcape=1,top='cream',bdg='guild',stub=1,skin='t',bw=4,nose='big',**{**OM,'exp':{'n':('n','mad','flat'),'s':('smile','up','laugh')}})
P('soc1',hair='brown',hs='neat',soc=1,bdg='soc',bx=47.5,skin='p',iris='grey',face='l',bw=1,**TIRED)
P('soc2',hair='wine',hs='part',back='bob',soc=1,bdg='soc',bx=47.5,skin='p',iris='violet',face='f',lash=1,bw=1,**CALM)
P('soco',hair='white',hs='bald',soc=1,bdg='soc',bx=47.5,skin='p',iris='grey',beard='gost',old=1,bw=3,browc='#98a4c8',**{**OM,**CALM})
# ---- 名前つき：汎用の手直し ----
P('deino',hair='moss',hs='wild',soc=1,bdg='soc',bx=47.5,skin='p',iris='green',spec=1,face='f',eh=12,bw=2,exp={'n':('n','up','grin'),'s':('smile','up','laugh'),'w':('small','sad','wavy'),'d':('down','sad','sad'),'o':('wide','up','shout')})
P('ikuA',hair='navy',hs='short',soc=1,num='214',skin='p',iris='grey',face='l',ew=11,eh=9,ey=52,bw=2,stub=1,**TIRED)
P('ikuB',hair='navy',hs='short',top='cream',cord=1,skin='p',iris='grey',face='l',ew=11,eh=9,ey=52,bw=2,**SOFT)
P('bura',hair='grey',hs='neat',soc=1,bdg='soc',bx=47.5,skin='m',iris='dark',beard='mus',bw=3,old=1,**{**OM,**TIRED})
P('aro',hair='ash',hs='wild',top='green',collar='cream',stub=1,skin='m',iris='brown',bw=4,browc='#5a5048',old=1,**{**OM,'exp':{'n':('half','n','flat'),'s':('smile','up','grin'),'a':('sharp','mad','shout'),'w':('half','sad','wavy'),'d':('shut','sad','sad')}})
P('imo',hair='brown',hs='bang',back='tail',ker='red',top='cream',apron='blue',skin='f',iris='blue',face='f',lash=1,bw=2,blush=True,**SOFT)
P('yao',hair='orange',hs='part',bun=1,ker='green',top='cream',apron='green',skin='m',iris='brown',face='o',bw=3,blush=True,ey=50,my=73,ny=66,**SOFT)
P('kent',hair='dark',hs='short',soc=1,bdg='soc',bx=47.5,skin='t',iris='brown',stub=1,bw=4,nose='big',**{**OM,**SOFT})
P('paint',hair='lilac',hs='tuft',cap='red',soc=1,bdg='soc',bx=47.5,skin='p',iris='violet',face='l',beard='mus',bc='lilac',**CALM)
# ---- 五年目の四月（後日談）で会う人。同じ顔が続くと、ちがう人だと分かりにくい（持ち主 2026-12-31）ので、17人ぶん足した。前の年に出た人は、その時の顔のまま ----
P('ap1',hair='sky',hs='tuft',top='red',collar='white',iris='blue',face='k',skin='m',ey=54,my=73,ny=68,sy=50,band='yellow',**SOFT) # 歌の仲間
P('ap2',hair='gold',hs='part',bun=1,skin='f',face='f',iris='blue',lash=1,top='pink',apron='white',bw=1,blush=True,**SOFT) # 広場の近くの人
P('ap3',hair='grey',hs='short',cap='green',skin='t',top='brown',scarf='green',beard='full',bw=4,old=1,**{**OM,**OLDE}) # 森の番人
P('ap4',hair='moss',hs='neat',top='straw',collar='brown',cord=1,iris='amber',spec=1,skin='m',**SOFT) # お守りを買った人
P('ap5',hair='rose',hs='bang',ker='yellow',skin='t',iris='brown',lash=1,top='teal',apron='cream',bw=2,**{**OM,**SOFT}) # 市場の人
P('ap6',hair='lilac',hs='part',back='long',skin='p',face='f',iris='violet',lash=1,top='black',scarf='gold',bdg='coin',bw=1,**CALM) # ディプロの店の人
P('ap7',hair='black',hs='bang',back='bob',skin='t',face='f',iris='green',lash=1,top='red',collar='cream',bw=1,**SOFT) # お客さん
P('ap8',hair='grey',hs='bang',ker='pink',skin='m',face='o',iris='brown',top='green',scarf='white',bw=1,old=1,spec=1,ey=52,my=74,ny=67,**OLDE) # お守りを作る人
P('ap9',hair='brown',hs='bald',skin='d',top='grey',collar='white',beard='mus',bw=4,nose='big',**{**OM,**SOFT}) # 荷運びの人
P('ap10',hair='wine',hs='wild',skin='m',top='black',collar='green',bdg='guild',iris='brown',stub=1,bw=3,face='l',**TIRED) # 夜の見張りの人
P('ap11',hair='chest',hs='part',back='tail',skin='f',face='f',iris='amber',lash=1,top='cream',scarf='pink',bw=1,blush=True,**SOFT) # 赤んぼうをだいた人
P('ap12',hair='dark',hs='neat',band='teal',top='yellow',collar='teal',skin='d',iris='green',face='l',bw=2,**SOFT) # けがをしていた人
P('ap13',hair='white',hs='wild',band='red',top='blue',scarf='red',skin='m',iris='blue',face='l',bw=3,band2=1,exp={'n':('n','mad','flat'),'s':('smile','up','grin')}) # となり町の剣士
P('ap14',hair='orange',hs='neat',skin='f',top='purple',apron='yellow',beard='mus',bw=3,nose='big',**{**OM,**SOFT}) # 笑っていた人
P('ap15',hair='gold',hs='tuft',band='green',gcape=1,top='brown',bdg='guild',skin='m',iris='brown',face='m',bw=2,**SOFT) # 新人だった人
P('ap16',hair='navy',hs='part',back='tail',gcape=1,top='cream',bdg='guild',skin='t',iris='amber',face='f',lash=1,bw=2,exp={'n':('n','up','smile'),'s':('smile','up','laugh')}) # 鍋の仲間
P('ap17',hair='moss',hs='bald',gcape=1,top='red',bdg='guild',skin='m',beard='full',bw=4,**{**OM,**SOFT}) # 乾杯の仲間
GEN=[k for k,v in CAST.items() if v[0] is person]
# 前に描いた町の人。[名前, 元, 色の入れかえ]
R=lambda a,b,d=CLOTH:(d[a],d[b])
OLD=[('maia','mira',[]),('dad','dad',[]),('toto','toto',[]),('kaji','rocco',[]),('bard','bard',[]),('bandit','bandit',[]),('uni','uni',[]),('cli','cli',[]),('rook','robin',[]),('vil','vil',[]),('nico','nico',[]),('insp','insp',[]),('hood','hood',[]),
 ('spino','debt',[R('brown','purple')]),('gate','guard',[R('red','black')]),('gate2','guard',[R('red','black'),(HAIR['dark'],HAIR['grey']),(SKIN['m'],SKIN['t'])]),('num','insp',[]),('vil2','vil',[R('teal','red'),(HAIR['chest'],HAIR['dark']),(SKIN['m'],SKIN['t'])])]
def out(id,e):
    for n,k,m in OLD:
        if n==id:
            A=draw(k,e);A.a=recol(A.a,m)
            if n[:4]=='gate':badge(A,'soc',76,96) # 協会の門番。盾の印の上に、ひし形
            if n=='num': # 番号の男。だれか分かる前なので、髪も顔もモサに似せない
                A.part([(35,92),(61,91),(62,103),(36,103)],C_['white'],[],L,curve=False)
                x=40
                for q in(["##.","..#",".#.","#..","###"],[".#","##",".#",".#",".#"],["#.#","#.#","###","..#","..#"]):A.bmp(x,95,q,{'#':L});x+=len(q[0])+2
            return A.a
    return draw(id,e).a
if __name__=='__main__':
    O=os.path.dirname(os.path.abspath(__file__))+'/../portrait2/faces/';ids=GEN+[q[0] for q in OLD];tot=0
    for k in ids:
        for e in 'nswdao':
            f=O+f'g_{k}_{e}.webp';Image.fromarray(out(k,e)).resize((384,416),0).save(f,lossless=True,method=6);tot+=os.path.getsize(f)
    print(len(ids),'人',tot//1024,'KB')
    im=Image.new('RGB',(9*200,-(-len(ids)//9)*216),'#8888aa')
    for i,k in enumerate(ids):a=Image.fromarray(out(k,'n')).resize((192,208),0);im.paste(a,(i%9*200+4,i//9*216+4),a)
    im.save('/tmp/gen.png')
