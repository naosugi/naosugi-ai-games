from px import *
L='#2a1a20'
SKIN={'m':['#8a4f3a','#c98463','#eab48c','#f8d3ae','#ffe9cd'],'f':['#96584a','#d9947a','#f3c3a2','#fddcc0','#fff0dd'],'t':['#6e3c2a','#a5633f','#c98a5c','#e0ab7c','#f3cba0'],'p':['#8a5a62','#c99a98','#ecc9bd','#f8e2d6','#fff4ec']}
HAIR={'brown':['#24161a','#40262a','#66403a','#8d5d48','#b98a64'],'copper':['#3a1418','#7a2f1e','#b9542a','#e0813c','#ffc070'],'black':['#12121e','#20243a','#333a58','#51608a','#8ea2c8'],'gold':['#4a2c1a','#8a5a24','#c9953a','#ebc45e','#fff0a8'],
 'ash':['#2c2c3a','#5a5e76','#8b92a8','#b8c0d0','#e8eef4'],'chest':['#2c1712','#5a2f1e','#8a4f2e','#b57844','#e0ac70'],'wine':['#26101a','#4e1c2a','#7c2d38','#a84c4c','#d98472'],'grey':['#26262c','#4a4a52','#74747a','#9c9c9e','#cfcfcc'],'dark':['#16100e','#2c201c','#463630','#665048','#94786a'],'green':['#14201c','#24403a','#3a6456','#5c8a72','#98c0a0'],'white':['#4a4c5c','#8c90a0','#c4c8d0','#e8eaee','#ffffff']}
CLOTH={'blue':['#1d2430','#2c3a50','#41566f','#5f7890','#8ba2b2'],'red':['#3a1218','#7a2a2c','#ad4238','#d0694c','#e89a70'],'green':['#12241c','#1f4a38','#2f7a55','#55a577','#94d0a0'],'cream':['#5a4a3a','#b09a78','#dccba8','#f2e6cc','#fff8e8'],'must':['#3a2810','#7a5418','#b98a28','#dcb450','#f6dc8c'],
 'brown':['#2a1a16','#4a2e22','#6e4630','#94683f','#c09460'],'grey':['#22242c','#3e424e','#5e6472','#868c98','#b8bec8'],'purple':['#1e1430','#3a2658','#5a3f82','#8262a8','#b89ad0'],'black':['#0e0e16','#1c1e2c','#2e3246','#4a5068','#7a8298'],'teal':['#0e2430','#1a4656','#2c6e7c','#54989c','#98c8c0'],'yellow':['#4a3410','#a87818','#e0ac30','#f6d060','#fff0a8'],'white':['#5a6070','#a8b0c0','#dce0e8','#f2f4f8','#ffffff'],'pink':['#4a1c30','#8a3c58','#c0607c','#e090a0','#f8c4c4']}
IRIS={'blue':('#33507a','#86aecb'),'amber':('#a85a1c','#f0b050'),'brown':('#5a3420','#a87048'),'green':('#2a6a50','#7ac09a'),'red':('#8a2434','#e07070'),'grey':('#4a5468','#a0b0c4'),'violet':('#54387a','#a888d0')}
# 目：ひと目で気持ちが分かるように、表情ごとに手で打つ。左目の絵を置き、右目は反転する
EYES={
 'm':{'n':[".ooooooo..","ooddddddo.","ogwdidwgo.",".gwdiigw..",".gwdllgw..","..gdllg...","...sss...."],
      'half':["..........",".ooooooo..","ooooooooo.","sgwdiigw..",".gwdllgw..","..gdllg...","...sss...."],
      'wide':[".ooooooo..","oodddddoo.","ogwwdwwgo.","ogwdidwgo.",".gwdlldgw.",".gwwdwwg..","..ggggg...","...sss...."],
      'shut':["..........","..........","..........","o.......o.",".oo...oo..","...ooo....",".........."],
      'smile':["..........","..........","...ooo....",".oo...oo..","oo.....oo.","..........",".........."],
      'down':["..........",".ooooooo..","ooooooooo.",".ssooooss.","..gdiidg..","...dlld...","...sss...."],
      'sharp':["oo........",".oooooo...","oodddddoo.","ogwdidwgo.",".gwdllgw..","..gdlg....","...sss...."]},
 'f':{'n':["..oooooo..",".oooooooo.","ooddddddoo","ogwdiidwgo",".gwdiidwg.",".gwdlidwg.","..gdllldg.","..ggdldg..","...ssss..."],
      'half':["..........","..........",".oooooooo.","oooooooooo","ssgwdiiwgs",".gwdlidwg.","..gdllldg.","..ggdldg..","...ssss..."],
      'wide':["..oooooo..",".oodddddoo","oggwwwwggo","ogwwddwwgo","ogwddiddwo",".gwdlldwg.",".gwwddwwg.","..gggggg..","...ssss..."],
      'shut':["..........","..........","..........","..........","o........o","oo......oo",".oooooooo.","..oo..oo..",".........."],
      'smile':["..........","..........","..oooooo..",".oooooooo.","oo......oo","o........o","..........","..........",".........."],
      'down':["..........","..........",".oooooooo.","oooooooooo","sssoooosss","..gdiiidg.","..gdlldg..","...gddg...","...ssss..."],
      'sharp':["o.........","oooooo....",".oooooooo.","ooddddddoo","ogwdiidwgo",".gwdlidwg.","..gdlldg..","...gddg...","...ssss..."]},
 'c':{'n':["..ooooo..",".oodddoo.","ogwdddwgo","gwdidddwg","gwdiiddwg","gwdlliddg",".gdlllidg.","..gdlldg..","...sss..."],
      'half':[".........","..ooooo..","ooooooooo","gwoooddwg","gwdiiddwg","gwdlliddg",".gdlllidg","..gdlldg.","...sss..."],
      'wide':["..ooooo..",".oowwwoo.","ogwwdwwgo","gwwdddwwg","gwddiddwg","gwwdldwwg",".gwwdwwg.","..ggggg..","...sss..."],
      'shut':[".........",".........",".........",".........","o.......o",".oo...oo.","...ooo...",".........","........."],
      'smile':[".........",".........","..ooooo..",".oo...oo.","oo.....oo",".........",".........",".........","........."],
      'down':[".........",".........",".ooooooo.","ooooooooo","ssdooodss",".gdiiidg.",".gdlllg..","..gddg...","...sss..."],
      'sharp':["oo.......",".ooooo...","ooddddoo.","ogwdidwgo","gwdiiddwg","gwdlliddg",".gdlllidg","..gdlldg.","...sss..."]},
 'o':{'n':["........",".oooooo.","oodddooo",".gwdigw.","..gdig..","..ssss.."],
      'half':["........","........",".oooooo.","oooooooo","sgwdigws","..ssss.."],
      'wide':[".oooooo.","ogwwwwgo","ogwddwgo",".gwdigw.","..gggg..","..ssss.."],
      'shut':["........","........","o......o",".oo..oo.","...oo...","........"],
      'smile':["........","..oooo..",".oo..oo.","oo....oo","........","..ssss.."],
      'down':["........",".oooooo.","oooooooo","ssooooss","..gdig..","..ssss.."],
      'sharp':["oo......","ooooo...",".odddooo",".gwdigw.","..gdig..","..ssss.."]}}
# 眉：左の点列（内側が右）
BROW={'n':[(0,2),(4,0.4),(10,1.6)],'up':[(0,0),(4,-2),(10,-1)],'sad':[(0,3),(4,1.4),(10,-1.2)],'mad':[(0,-0.6),(5,1),(10,3.4)],'soft':[(0,1.4),(5,0),(10,1)]}
MOUTH={ # 中心からの点
 'flat':lambda A,x,y,S:(A.line([(x-3,y),(x+3,y)],S[0],curve=False),A.line([(x-1,y+2),(x+2,y+2)],S[1],curve=False)),
 'wry':lambda A,x,y,S:(A.line([(x-4,y+1),(x,y+0.6),(x+4,y-0.8)],S[0]),A.line([(x-1,y+3),(x+2,y+3)],S[1],curve=False)),
 'smile':lambda A,x,y,S:(A.line([(x-4,y-1),(x,y+1.2),(x+4,y-1)],S[0]),A.line([(x-1,y+3),(x+1,y+3)],S[1],curve=False)),
 'sad':lambda A,x,y,S:(A.line([(x-3,y+1.4),(x,y),(x+3,y+1.4)],S[0]),A.line([(x-1,y+3),(x+1,y+3)],S[1],curve=False)),
 'bite':lambda A,x,y,S:(A.line([(x-4,y),(x-2,y+1),(x,y),(x+2,y+1),(x+4,y)],S[0],curve=False),),
 'open':lambda A,x,y,S:A.bmp(int(x-4),int(y-2),["ooooooooo","owwwwwwwo",".orrrrro.","..orrro..","...ooo..."],dict(o='#5a1e20',w='#ffffff',r='#c8484a')),
 'grin':lambda A,x,y,S:A.bmp(int(x-5),int(y-2),["oo.......oo","owowwwwwwwo",".owrrrrrwo.","..orrrrro..","...ooooo..."],dict(o='#5a1e20',w='#ffffff',r='#c8484a')),
 'gasp':lambda A,x,y,S:A.bmp(int(x-2),int(y-2),[".ooo.","orrro","orrro","orrro",".ooo."],dict(o='#5a1e20',r='#a83840')),
 'small':lambda A,x,y,S:(A.line([(x-1,y),(x+1,y)],S[0],curve=False),),
}
# 表情 → (目, 眉, 口)。人物ごとに上書きできる
EXP={'n':('n','n','flat'),'s':('smile','up','smile'),'w':('n','sad','wry'),'d':('down','sad','sad'),'a':('sharp','mad','flat'),'o':('wide','up','gasp')}
FACE={
 'm':[(30,38),(30,52),(32,62),(38,69),(45,74.5),(50,74.5),(58,69),(64,62),(67,52),(67,38),(48,28)],
 'f':[(30,38),(29.5,51),(32,61),(38,68),(46,73.6),(49.5,73.6),(58,68),(64,61),(67.5,51),(67,38),(48,28)],
 'c':[(28,42),(27,55),(30,65),(38,71.5),(47,74),(51,74),(60,71.5),(67,65),(70,55),(69,42),(48,30)],
 'o':[(29,36),(28,52),(29,63),(35,72),(43,77),(53,77),(62,72),(67.5,63),(69,52),(68,36),(48,26)]}
def head(A,sp,ex):
    S=SKIN[sp.get('skin','m')];k=sp.get('face','m')
    for sx in (0,1):
        p=[(26,47),(29,44),(32,48),(32,57),(29,59),(26,54)] if not sx else [(71,47),(68,44),(65,48),(65,57),(68,59),(71,54)]
        if k=='o':p=[(x+(-2 if not sx else 2),y) for x,y in p]
        if not sp.get('noear'):A.part(p,S,[(1,[(28,48),(31,49),(31,56),(29,56)] if not sx else [(68,48),(66,49),(66,56),(68,56)])],L)
    f=A.part(FACE[k],S,[(1,[(60,40),(72,40),(72,64),(58,74),(50,79),(56,69),(62,60),(63.5,50)]),(1,[(24,28),(72,28),(70,42),(60,41),(52,43),(44,40),(36,43),(27,42)]),
      (3,[(33,50),(40,56),(44,64),(40,68),(34,62),(32,55)])],L)
    if sp.get('blush',k in 'fc'):
        for x0,x1 in ((33,39),(57,63)):
            for y in (60,61,62):A.line([(x0+(y==60)+(y==62),y),(x1-(y==60)-(y==62),y)],'#eb9a84' if S is not SKIN['t'] else '#b8694a',curve=False,inside=f)
    if k=='c':A.a[62,47]=(*hexc(S[1]),255);A.a[62,48]=(*hexc(S[1]),255)
    else:A.line([(46,57),(45,60),(46,61)],S[1]);A.a[61,47]=(*hexc(S[1]),255);A.a[59,46]=(*hexc(S[4]),255)
    if k=='o':A.line([(45,56),(43.5,61),(46,63),(49,62.5)],S[1])
    e,b,m={**EXP,**sp.get('exp',{})}[ex]
    i,l=IRIS[sp.get('iris','blue')];pal=dict(o=L,d='#2e2030' if sp.get('iris')!='amber' else '#5a2818',i=i,l=l,w='#ffffff',g='#dfe3ea',s=S[1])
    R=EYES[sp.get('eye',k)][e];w=len(R[0]);y=sp.get('ey',{'m':48,'f':47,'c':50,'o':49}[k])
    A.bmp(sp.get('elx',32 if k!='c' else 31),y,R,pal);A.bmp(sp.get('erx',63-w+1 if k!='c' else 58),y,R,pal,flip=True)
    if sp.get('lash') and e in('n','half','wide','sharp','down'):
        yy=y+(1 if e in('n','wide') else 3)
        for X in (31,64):A.a[yy,X]=A.a[yy+1,X]=(*hexc(L),255)
    bc=sp.get('browc') or HAIR[sp['hair']][1];by=y-4+sp.get('by',0);B=BROW[b];bw=sp.get('bw',2)
    A.line([(33+x*.9,by+yy) for x,yy in B],bc,w=bw,inside=f);A.line([(63-x*.9,by+yy) for x,yy in B],bc,w=bw,inside=f)
    MOUTH[m](A,47,{'m':67,'f':66,'c':68,'o':69}[k],S)
    if ex=='d':A.line([(35,58),(38,58)],S[1],curve=False);A.line([(58,58),(61,58)],S[1],curve=False)
    return f
def neck(A,sp,wide=0):
    S=SKIN[sp.get('skin','m')];w=wide
    A.part([(39-w,62),(57+w,62),(57+w,80),(62+w,86),(48,95),(34-w,86),(39-w,80)],S,[(1,[(36-w,60),(60+w,60),(60+w,76),(50,80),(38-w,74)]),(1,[(57,78),(66,86),(50,96),(52,84)])],L,curve=False)
def torso(A,c,sh=0,hi=True):
    C=CLOTH[c];s=sh
    return A.part([(2-s,105),(5-s,93),(14-s,85),(30,79),(48,82),(66,79),(82+s,85),(91+s,93),(94+s,105)],C,[(1,[(66,79),(82+s,85),(94+s,95),(98,106),(74,106),(72,92)])]+([(3,[(5-s,95),(14-s,86),(26,81),(20,90),(10,100)])] if hi else []),L)
def slim(A,c):
    C=CLOTH[c]
    return A.part([(10,105),(13,93),(21,87),(34,81),(48,84),(62,81),(75,87),(83,93),(86,105)],C,[(1,[(64,81),(76,87),(86,95),(90,106),(70,106),(68,92)]),(3,[(13,95),(21,88),(32,83),(25,91),(17,101)])],L)
