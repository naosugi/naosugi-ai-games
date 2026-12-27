# 戦闘の動き（勝った時のほか）を、持ち主が画像生成AIで描き直した12の姿（bat_人.png、並びは posesheet.py と同じ）から作る：python3 batart.py toma
# 12の姿から約30コマを作る。息・足の動きは、体の途中の行を抜いて作る（全体を縮めると、ドットがちらつく）。斬る時の光の帯は、ここで重ねる
import sys,json,io,base64,os
import numpy as np
from PIL import Image
from scipy import ndimage as ni
D=os.path.dirname(os.path.abspath(__file__));F=D+'/../battle2/data.json'
AX,AY,W0,H0,UP=276,370,552,410,40 # 足もとのまん中と、紙の大きさ。上に40だけ広い
# Z＝大きさ。C＝12の姿それぞれの、足もとのまん中（絵の中の位置）。hand＝横にふりぬく姿の、にぎっている手
ART={'toma':dict(Z=.78,C=[(226,308),(606,310),(992,311),(1372,314),(231,646),(552,641),(945,640),(1361,648),(217,989),(596,988),(993,988),(1345,1000)],hand=(586,541),rr=(134,150),hip=[262,0,0,0,598,592,592,598,940,0,942,0]),
 # 弓の人：bow＝弓を引く姿の、弦の［上の端・下の端・引いている手］。もらった絵は弦がまっすぐのままなので、消して引き直す。13番目の姿は prep で足す（投げる時の、笑った顔）
 'mio':dict(Z=.8,thin=2,C=[(184,318),(588,316),(952,308),(1342,317),(171,644),(553,644),(943,644),(1326,643),(182,982),(588,982),(939,977),(1313,984),(943,644)],hip=[262,0,0,0,590,590,590,590,928,0,924,0,590],gap=[(228,238,268,269),(598,232,655,262),(1395,240,1420,264),(970,566,1017,600),(1380,580,1405,607),(229,924,248,943),(993,932,1004,944),(623,879,647,901),(1345,894,1358,903),(905,503,922,516),(1258,455,1272,480)],bow={4:((234,457),(231,608),(186,533)),5:((622,461),(622,608),(563,530))}),
 # 杖の人：staff＝玉を光らせる。モサは落ち着いた人なので、動きは小さくする（持ち主 2026-12-27「激しいとモサらしくない」）。かたむきは3度まで
 'rin':dict(Z=.8,staff=1,thin=1,C=[(218,319),(606,319),(990,316),(1372,319),(227,664),(560,664),(949,664),(1343,666),(222,996),(600,993),(954,996),(1318,1003)],hip=[255,0,0,0,606,606,606,606,938,0,938,0],gap=[(520,258,542,280),(132,796,160,872),(482,850,499,876)],
  # 新しい絵は目が小さくなったので、頭（笠・髪・顔）は前の絵（head_rin.png）に付け替える（持ち主 2026-12-27）。［笠の左のはし・右のはし・てっぺん、顔 0ふだん 1本気 2痛い］と、頭の手前に残す杖［玉の中心・下のはし・手］
  hs=.4628,head=[((129,88),(309,90),(222,19),0),((519,93),(700,95),(614,24),0),((903,90),(1085,92),(997,23),0),((1284,95),(1467,99),(1380,27),0),((129,444),(311,446),(225,376),0),((472,447),(658,450),(571,379),1),((862,447),(1053,450),(963,379),1),((1255,446),(1438,447),(1351,380),1),((125,778),(303,782),(219,711),0),((436,806),(616,754),(520,715),2),((852,780),(1033,796),(951,719),2),((1241,1001),(1232,834),(1163,920),2)],
  rod={7:((1280,389),(1255,582),(1266,483)),8:((111,821),(166,998),(151,923)),9:((457,845),(552,998),(518,930)),10:((870,867),(914,999),(896,929)),0:((112,133),(178,320),(157,240)),4:((92,479),(182,667),(155,586)),11:((1302,976),(1496,972),(1404,971))}),
 # orb＝杖の曲がった所に出す光。line＝杖の先が絵のはしで切れている姿に、ふち線を足す
 'shion':dict(Z=.8,staff=1,thin=1,C=[(206,307),(593,307),(976,307),(1360,305),(207,658),(525,658),(910,657),(1333,659),(206,990),(590,985),(945,990),(1313,992)],hip=[262,0,0,0,612,612,612,612,945,0,945,0],line=(0,2,4,8,10,11),orb={5:(664,532),7:(1288,384)},
  gap=[(614,175,643,218),(999,177,1030,225),(1385,177,1415,224),(235,174,248,192),(240,526,255,546),(454,778,533,882,200),(605,839,622,857),(982,850,998,869),(235,861,251,880),(568,528,582,548),(946,528,962,544)]),
 'teB':dict(Z=.9,thin=1,C=[(228,307),(600,307),(985,304),(1373,311),(217,664),(523,653),(925,652),(1350,665),(185,991),(590,997),(977,991),(1313,990)],hand=(581,578),rr=(176,194),hip=[262,0,0,0,620,612,612,620,948,0,948,0],gap=[(584,546,603,562),(582,598,594,614),(562,925,575,949),(1306,940,1322,955)]),
 # L＝弦の上のはし・下のはし（もらった弦は白くて、服やたすきとつながるので、場所を書いて消し、最後に引き直す）
 'aoi':dict(Z=.8,thin=2,front=1,C=[(193,320),(590,325),(965,314),(1362,328),(188,664),(546,665),(951,664),(1336,663),(190,997),(590,994),(936,996),(1320,999)],hip=[275,0,0,0,620,620,620,620,952,0,952,0],
  L={0:((265,154),(214,278)),1:((674,152),(618,269)),2:((1060,134),(1002,259)),3:((1453,157),(1384,290)),6:((1043,480),(1019,614)),7:((1431,487),(1402,622)),8:((265,838),(217,958)),9:((644,788),(651,915)),10:((1040,826),(967,950))},bow={4:((261,472),(247,617),(188,538)),5:((639,471),(621,616),(550,538))},
  gap=[(204,176,262,210,20),(241,243,256,258),(608,160,682,222,200),(626,245,655,275),(1000,150,1066,205,60),(1010,225,1037,250),(1388,158,1460,222,200),(1378,245,1434,292),(228,486,282,538,100),(226,568,274,618,60),(604,487,655,534,100),(588,565,650,620,60),(1008,575,1042,616),(1384,482,1438,552,60),(1396,585,1434,624),(206,856,272,896,200),(242,924,258,942),(582,834,627,860,30),(640,798,667,846,60),(640,868,668,902),(990,922,1008,938),(209,524,219,532)])}
def rehead(k,i,b,at=None,Z=None,rod=None,wide=0,gap=5.3): # at・Z・rod：勝った時の姿（winart.py）から使う時の、場所と大きさ
    import cv2;A=ART[k];Z=Z or A['Z'];L,R,T,f=at or A['head'][i];L,R,T=(np.array(q,float)*Z for q in(L,R,T));H=np.array(Image.open(D+f'/head_{k}.png'))[:,f*330:f*330+330].astype(np.float32);l,rr,t=(np.array(q,float) for q in((5,118),(325,115),(162,1)))
    an=np.arctan2(*(R-L)[::-1])-np.arctan2(*(rr-l)[::-1]);S=A['hs'];c,s=np.cos(an)*S,np.sin(an)*S;M=np.array([[c,-s],[s,c]]);o=(L+R+T)/3-M@((l+rr+t)/3);M=np.c_[M,o];h,w=b.shape[:2]
    # 新しい頭を消す：前の頭の座標で、少し外まで囲んだ形。首から下は残す
    P=np.array([(162,-14),(345,96),(345,134),(322,168),(306,162),(306,246),(268,280),(232,272),(205,262),(118,262),(92,268),(66,262),(38-wide,236),(40-wide,160),(6,168),(-16,134),(-16,96)],float);m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(P@M[:,:2].T+o).astype(np.int32)],1);n=b.copy();n[m>0]=0
    H[...,:3]*=H[...,3:]/255;H=cv2.GaussianBlur(H,(0,0),.72);r=cv2.warpAffine(H,M,(w,h),flags=cv2.INTER_LINEAR);q=r[...,3]>118;r[...,:3]=np.where(q[...,None],r[...,:3]/np.maximum(r[...,3:]/255,.01),0);r=np.clip(r,0,255);bl=cv2.GaussianBlur(r[...,:3],(0,0),1);r[...,:3]=np.clip(r[...,:3]*1.7-bl*.7,0,255);n[q,:3]=r[q,:3].astype(np.uint8);n[q,3]=255
    # 頭と体の間の細いすきまは、ふち線の色でうめる
    P=np.array([(30,215),(306,215),(300,300),(30,300)],float);m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(P@M[:,:2].T+o).astype(np.int32)],1);v=n[...,3]>0;u=np.pad(v,12);v2=ni.binary_closing(u,np.hypot(*np.mgrid[-5:6,-5:6])<gap)[12:-12,12:-12]&~v&(m>0);n[v2]=(17,15,22,255)
    rod=rod or (None if at else A.get('rod',{}).get(i))
    if rod: # 杖は頭の手前
        g,e,hd=(tuple(int(round(v*Z)) for v in p) for p in rod);m=np.zeros((h,w),np.uint8);cv2.line(m,g,e,1,round(24*Z));cv2.circle(m,g,round(33*Z),1,-1);cv2.circle(m,hd,round(21*Z),1,-1);m=(m>0)&(b[...,3]>0);n[m]=b[m]
    lb,c=ni.label(n[...,3]>0);n[lb!=1+np.argmax(ni.sum(n[...,3]>0,lb,range(1,c+1)))]=0;return n
def prep(k,a):
    from PIL import ImageDraw
    if k=='teB': # 首のうしろに、手のような玉がまぎれている。えりまきの続きに見えるよう、茶色にする
        for x0,y0,x1,y1 in((164,174,196,202),(540,173,573,200),(1314,174,1347,202)):
            q=a[y0:y1,x0:x1];c=q.astype(int);m=(c[...,0]>150)&(c[...,2]>95)&(c.min(2)<=255)&(c[...,0]>=c[...,2]);l,_=ni.label(np.pad(m,1));m=(l==1+np.argmax(ni.sum(np.pad(m,1),l,range(1,_+1))))[1:-1,1:-1];m=ni.binary_dilation(m,iterations=1)&(c.max(2)>70);yy=np.arange(y0,y1)[:,None]-(y0+y1)/2;q[m]=np.where((yy<2)[...,None],(160,94,50),(126,70,38))[np.where(m)[0],0]
        return []
    if k=='shion': # 杖をかかげる姿は、片目だけ細い。となりの姿の目に合わせる
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];m=((xx-906)/20)**2+((yy-491)/13.5)**2<1;y,x=np.where(m);a[y+5,x+417]=a[y,x];return []
    if k=='aoi':
        import cv2;A=ART[k];M=Image.new('L',(a.shape[1],a.shape[0]));w=ImageDraw.Draw(M)
        for p,q in list(A['L'].values())+[((263,474),(249,494)),((641,470),(614,500)),((636,803),(610,854)),((651,852),(645,893))]:w.line([p,q],fill=255,width=9)
        m=np.array(M);m[a.min(2)<150]=0;m=cv2.dilate(m,np.ones((3,3),np.uint8));w0=a.min(2)>232;ho=ni.binary_dilation(ni.binary_opening(w0,np.hypot(*np.mgrid[-4:5,-4:5])<4.2),iterations=3)&w0;zn=np.zeros_like(w0) # うしろが見える所は、白いまま残す
        for g_ in A['gap']:zn[g_[1]:g_[3],g_[0]:g_[2]]=1
        b0=a.copy();a[:]=cv2.inpaint(a,m,4,cv2.INPAINT_TELEA);ho&=zn;a[ho]=255
        a[514:561,313:368]=a[514:561,678:733];
        for y,c in((533,(12,9,12)),(534,(12,9,12)),(535,(12,9,12)),(536,(12,9,12)),(537,(246,246,226)),(538,(255,255,250)),(539,(255,255,250)),(540,(226,224,206)),(541,(12,9,12)),(542,(12,9,12)),(543,(12,9,12))):a[y,190:275]=c;a[y,301:314]=c
        return [] # 引き始めの姿に、矢の先がない。となりの姿から写す
    if k!='mio':return []
    for x,y0,y1 in((227,519,562),(617,519,562)):a[y0:y1,x:x+13]=a[y0:y1,x-14:x-1] # そでの上の、古い弦のあと
    d=(10,8,9);c=((250,240,196),(255,246,206),(255,246,206),(240,214,150)) # 引き始めの姿に、矢がない。となりの姿と同じ長さの矢を足す
    for x0,x1 in((185,253),(283,303)):
        a[526:540,x0:x1]=np.where(np.arange(526,540)[:,None,None]>=0,d,0) if x0>200 else a[526:540,x0:x1]
        a[528:531,x0:x1]=d;a[535:537,x0:x1]=d
        for i,q in enumerate(c):a[531+i,x0:x1]=q
    h=a[506:556,677:727].copy();m=h.min(2)<235;a[509:559,300:350][m]=h[m]
    b=np.full_like(a,254);b[355:655,840:1070]=a[355:655,840:1070];sk=np.array((253,221,182));from PIL import ImageDraw # 投げる姿の、目と口を消して、手をあげた姿の笑った目と口を写す
    M=Image.new('L',(a.shape[1],a.shape[0]));w=ImageDraw.Draw(M)
    for p in([(916,463),(922,460),(932,460),(945,464),(957,471),(957,491),(940,501),(916,497)],[(973,469),(981,466),(993,463),(994,470),(994,500),(984,501),(973,494)],[(946,500),(972,498),(974,508),(970,516),(946,517)]):w.polygon(p,fill=1)
    b[np.array(M)>0]=sk;yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];S=np.roll(a,-383,1).astype(int);d=abs(S-sk).max(2)
    for x0,x1,y0,y1 in((917,956,463,481),(974,995,467,482),(943,977,494,517),(921,941,485,496),(983,995,485,497)):f=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)&(d>34)&((y0<485)|(y0>490)|(S.max(2)>215));b[f]=S[f].astype(np.uint8)
    return [b]
def cut(a,bow,gap=()):
    w=a.min(2)>232;l,n=ni.label(w);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};bg=np.isin(l,list(e))
    if not bow and not gap:return bg,None
    # 弓と体の間の白もぬく。弦は細くてぎざぎざになるので、いったんぬいて、小さくしたあとに引く。小さい白は、弦のとなりだけ（白目をぬかない）。gap＝そのほかの、うしろが見える所
    H=[(i+1,s,(l[s]==i+1).sum()) for i,s in enumerate(ni.find_objects(l)) if i+1 not in e];H=[(i,s,q) for i,s,q in H if q>5 and np.median(a[s][l[s]==i].min(1))>=244];c=a.astype(int);P=(c.min(2)>150)&(c[...,0]-c[...,2]>9)&(c[...,0]>225)
    for i,s,q in H:
        if bow and q>245 or any(x0<=s[1].start and s[1].stop<=x1 and y0<=s[0].start and s[0].stop<=y1 and q>=(g_[0] if g_ else 0) for x0,y0,x1,y1,*g_ in gap):bg|=l==i
    if not bow:return bg,None
    for _ in range(3):
        g=P&ni.binary_dilation(bg,iterations=4)&~bg;G_=ni.binary_dilation(g,iterations=7)
        for i,s,q in H:
            if q<=245 and (G_[s]&(l[s]==i)).any():bg[s]|=l[s]==i
    return bg|g,g
def figs(k):
    a=np.array(Image.open(D+f'/bat_{k}.png').convert('RGB'));X=prep(k,a);bow=ART[k].get('bow');o=[None]*(12+len(X));L=[None]*len(o)
    for n,a in enumerate([a]+X):
        bg,st=cut(a,bow and 'L' not in ART[k],ART[k].get('gap',()));f,m=ni.label(~bg);H,Wd=a.shape[:2]
        for i,s in enumerate(ni.find_objects(f)):
            q=(f[s]==i+1).sum()
            if q<5000:continue
            cx,cy=(s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2;j=int(cy//(H/3))*4+int(cx//(Wd/4)) if not n else 11+n;b=ni.binary_dilation(~(f==i+1),iterations=1)&(a.min(2)>120)|~(f==i+1);dk=a.max(2)<80
            for _ in range(ART[k].get('thin',0)):b=b|ni.binary_dilation(b)&dk # 外の線を細くする
            if ART[k].get('thin'):b=ni.gaussian_filter((~b).astype(np.float32),1.3)<.5
            p=np.dstack([a,np.where(b,0,255).astype(np.uint8)]);assert o[j] is None,j;o[j]=p
            if bow and j not in bow and 'L' not in ART[k]: # 弦のとおる所を、直線で求める
                t=np.zeros_like(st);t[s]=st[s];y,x=np.where(t)
                for _ in range(6):
                    v=np.polyfit(y,x,1);d=abs(np.polyval(v,y)-x);g=d<max(2.5,np.percentile(d,85));y,x=y[g],x[g]
                L[j]=[(np.polyval(v,y.min()),y.min()),(np.polyval(v,y.max()),y.max())];print('弦',j,len(y),np.round(np.array(L[j])).astype(int).tolist())
    assert all(x is not None for x in o)
    if 'L' in ART[k]:L=[ART[k]['L'].get(i) for i in range(len(o))]
    return o,L
def shrink(p,Z):
    q=p.astype(np.float32);q[...,:3]*=q[...,3:]/255;w,h=round(p.shape[1]*Z),round(p.shape[0]*Z);c=np.dstack([np.array(Image.fromarray(q[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]);al=np.clip(c[...,3],0,255);m=al>118;o=np.zeros((h,w,4),np.uint8);o[m,:3]=np.clip(c[m,:3]/al[m][:,None]*255,0,255);o[m,3]=255;return o
def build(k):
    A=ART[k];Z=A['Z'];G,L=figs(k)
    if k=='toma': # 走る3つのうち、1つだけ口があいている。となりの姿の、とじた口に合わせる
        g=lambda p,x,y,w,h:p[y:y+h,x:x+w];best=None;src=G[2];dst=G[1];T=g(src,1010,104,100,40).astype(int)
        for dy in range(-14,15):
            for dx in range(-400,-360):
                q=g(dst,1010+dx,104+dy,100,40).astype(int);d=abs(q-T).mean()
                if best is None or d<best[0]:best=(d,dx,dy)
        d,dx,dy=best;print('顔を重ねた時のずれ',round(d,1),dx,dy);x,y,w,h=1028,143,46,20;dst[y+dy:y+dy+h,x+dx:x+dx+w]=np.where(src[y:y+h,x:x+w,3:]>0,src[y:y+h,x:x+w],dst[y+dy:y+dy+h,x+dx:x+dx+w])
    B=[shrink(p,Z) for p in G]
    for i in A.get('line',()): # 切れた杖の先に、ふち線
        b=B[i];y=np.where(b[...,3].any(1))[0].max();b[y-2:y+1][b[y-2:y+1,:,3]>0]=(24,10,30,255)
    for i,(x,y) in A.get('orb',{}).items():
        yy,xx=np.mgrid[0:B[i].shape[0],0:B[i].shape[1]];d=np.hypot(xx-x*Z,yy-y*Z)
        for q,c in((13,(24,10,30)),(11,(206,190,255)),(8.6,(255,255,255))):B[i][d<q]=(*c,255)
    if A.get('head'):B=[rehead(k,i,b) for i,b in enumerate(B)]
    if A.get('bow'): # 弦：まっすぐの時は体のうしろ。引いている時は、手まで2本
        from PIL import ImageDraw
        for i,b in enumerate(B):
            t=A['bow'].get(i)
            if not t and not L[i]:continue
            M=Image.new('L',(b.shape[1],b.shape[0]));w=ImageDraw.Draw(M)
            for p,q in((t[0],t[2]),(t[1],t[2])) if t else ([(L[i][0][0]*1.03-L[i][1][0]*.03,L[i][0][1]*1.03-L[i][1][1]*.03),(L[i][1][0]*1.03-L[i][0][0]*.03,L[i][1][1]*1.03-L[i][0][1]*.03)],):w.line([p[0]*Z,p[1]*Z,q[0]*Z,q[1]*Z],fill=255,width=2)
            m=np.array(M)>0
            if not t and not A.get('front'):m&=b[...,3]==0
            b[m]=(255,250,226,255)
    def fr(i,sink=0,dx=0,dy=0,rot=0,trail=None):
        a=B[i];ax,ay=A['C'][i][0]*Z,A['C'][i][1]*Z
        if rot:
            n=Image.fromarray(a).rotate(rot,Image.BICUBIC,center=(ax,ay));a=np.array(n);a[a[...,3]<128]=0;a[a[...,3]>0,3]=255
        if sink and A['hip'][i]: # ひざの上で sink 行だけ抜いて、上半身を下げる
            y=round(A['hip'][i]*Z);a=np.vstack([np.zeros((sink,a.shape[1],4),np.uint8),a[:y-sink],a[y:]])
        O=Image.new('RGBA',(W0,H0));ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;O.paste(Image.fromarray(a[y0:y1,x0:x1]),(int(round(AX+x0-ax+dx)),int(round(AY+y0-ay+dy))));o=np.array(O)
        if trail:
            a0,a1,rr=trail;hx,hy=AX+(A['hand'][0]*Z-ax)+dx,AY+(A['hand'][1]*Z-ay)+dy;yy,xx=np.mgrid[0:H0,0:W0];d=np.hypot(xx-hx,yy-hy);an=np.degrees(np.arctan2(xx-hx,-(yy-hy)));t=np.clip((an-a0)/(a1-a0),0,1);m=(an>a0)&(an<a1)&(d<rr)
            for w,c in((.34,(255,217,138)),(.24,(255,246,216)),(.1,(255,255,255))):o[m&(d>rr*(1-w*t))]=(*c,255)
        return o
    if A.get('staff'):
        def gl(o): # 杖の玉を光らせる
            if A.get('orb'):return o
            m=(o[...,2]>190)&(o[...,0]<190)&(o[...,2].astype(int)-o[...,0]>50)&(o[...,3]>0);l,n=ni.label(ni.binary_closing(m,iterations=2))
            if n:j=1+np.argmax(ni.sum(m,l,range(1,n+1)));m=ni.binary_fill_holes(l==j);e=ni.binary_erosion(m,iterations=2);o[m,:3]=(206,240,255);o[e,:3]=(255,255,255)
            return o
        return dict(
     idle=[fr(0),fr(0,2),fr(0,4),fr(0,2)],
     run=[fr(1,dy=-1,rot=-3),fr(2,dy=-5,rot=-3),fr(3,dy=-3,rot=-3),fr(1,rot=-3),fr(2,dy=-5,rot=-3),fr(3,dy=-3,rot=-3)],
     atk=[fr(4,2,dx=-3),fr(4,3,dx=-5,rot=2),gl(fr(5,dx=3)),gl(fr(5,dx=5,rot=-2)),fr(6,2,dx=3)],
     grd=[fr(8),fr(8,3)],hit=[fr(9)],down=[fr(11)],
     cast=[gl(fr(7)),gl(fr(7,2))],push=[gl(fr(7)),gl(fr(5,dx=6))],
     ult=[gl(fr(7,3)),gl(fr(7,dy=-4)),gl(fr(7,dy=-2)),gl(fr(7,1))],
     stun=[fr(10,rot=2.5),fr(10,rot=-2.5)])
    c1=12 if len(B)>12 else 6
    if A.get('bow'):return dict(
     idle=[fr(0),fr(0,2),fr(0,4),fr(0,2)],
     run=[fr(2),fr(3,dy=-3),fr(1,dy=-9),fr(2,dy=-1),fr(3,dy=-4),fr(1,dy=-8)],
     atk=[fr(4),fr(5),fr(5,2,dx=-2),fr(6),fr(0,3)],
     grd=[fr(8),fr(8,3)],hit=[fr(9)],down=[fr(11)],
     cast=[fr(7),fr(c1)],push=[fr(7),fr(c1)],
     ult=[fr(7,4),fr(7,dy=-12),fr(7,dy=-7),fr(7,3)],
     stun=[fr(10,rot=2.5),fr(10,rot=-2.5)])
    R=A['rr'];return dict(
     idle=[fr(0),fr(0,2),fr(0,4),fr(0,2)],
     run=[fr(2),fr(3,dy=-3),fr(1,dy=-9),fr(2,dy=-1),fr(3,dy=-4),fr(1,dy=-8)],
     atk=[fr(4),fr(4,3,dx=-5),fr(5,trail=(-52,84,R[0])),fr(6),fr(0,3,dx=6)],
     grd=[fr(8),fr(8,2)],hit=[fr(9)],down=[fr(11)],
     cast=[fr(7),fr(7,2)],push=[fr(0,6,dx=-6),fr(8,dx=10),fr(8,3,dx=5)] if k=='teB' else [fr(0,6,dx=-6),fr(5,dx=4),fr(5,2)],
     ult=[fr(7,4),fr(7),fr(5,2,trail=(-60,88,R[1])),fr(6,2,dx=4)],
     stun=[fr(10,rot=2.5),fr(10,rot=-2.5)])
def put(k,new):
    J=json.load(open(F));Q=J['B'];q=Q[k];S=Image.open(io.BytesIO(base64.b64decode(q['p']))).convert('RGBA');fr=[]
    nm={i:(a,i-v[0]) for a,v in q['ix'].items() for i in range(v[0],v[0]+v[1])}
    for i,(x,y,w,h,ox,oy) in enumerate(q['r']):
        a,j=nm[i]
        if a in new:c=new[a][j];ys,xs=np.where(c[...,3]>0);fr.append((c[ys.min():ys.max()+1,xs.min():xs.max()+1],int(xs.min()),int(ys.min())-UP))
        else:fr.append((np.array(S.crop((x,y,x+w,y+h))),ox,oy))
    R=[None]*len(fr);x=y=rh=0;pos={}
    for i in sorted(range(len(fr)),key=lambda i:-fr[i][0].shape[0]):
        h,w=fr[i][0].shape[:2]
        if x+w+2>1600:x=0;y+=rh+2;rh=0
        pos[i]=(x,y);x+=w+2;rh=max(rh,h)
    O=np.zeros((y+rh,1600,4),np.uint8)
    for i,(a,ox,oy) in enumerate(fr):x,y=pos[i];h,w=a.shape[:2];O[y:y+h,x:x+w]=a;R[i]=[int(v) for v in(x,y,w,h,ox,oy)]
    O[O[...,3]==0]=0;b=io.BytesIO();Image.fromarray(O,'RGBA').quantize(255,method=2).save(b,'PNG',optimize=True);n0=len(q['p'])*3//4096;q.update(p=base64.b64encode(b.getvalue()).decode(),r=R)
    for z in Q:
        if Q[z].get('of')==k:Q[z]['r']=R
    json.dump(J,open(F,'w'));print(k,len(fr),'コマ',n0,'→',len(b.getvalue())//1024,'KB')
if __name__=='__main__':
    for k in sys.argv[1:]:
        if k=='見る':continue
        new=build(k);L=[(a,i,c) for a in new for i,c in enumerate(new[a])];M=Image.new('RGBA',(6*300,((len(L)+5)//6)*290),(110,150,120,255))
        for n,(a,i,c) in enumerate(L):M.alpha_composite(Image.fromarray(c).crop((126,100,426,390)),(n%6*300,n//6*290))
        M.convert('RGB').resize((M.width*3//4,M.height*3//4)).save(f'/tmp/bat_{k}.png')
        if '見る' not in sys.argv:put(k,new)
