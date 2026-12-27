# 勝った時の姿を、持ち主が別の画像生成AIで描き直した絵（win_v1.png、2026-12-27）に入れかえる：python3 winart.py。buildbodies.py を動かした後にも、必ずこれを動かす
# 元の設定とちがう所だけ直す：テラノの目（金色）・鼻のばんそうこう・大剣の大きさ／トリケラのたすき（パラサの物なので消す）／プテラの結んだ髪（元の絵から足す）
# 1枚の絵から、しゃがむ・とぶ・決めポーズ2つの4コマを作る（足もとを止めて、たて横にのび縮みさせる）
import sys,json,io,base64,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ni
D=os.path.dirname(os.path.abspath(__file__));F=D+'/../battle2/data.json';J=json.load(open(F));B=J['B'];G=Image.open(D+'/win_v1.png').convert('RGB')
Z=.69;ZK={'toma':.75,'mio':.64,'aoi':.67,'shion':.65,'rin':.67};SEE=0; # ZK：戦闘の動きも新しい絵にした人は、頭の大きさをそちらに合わせる
BOX={'toma':(118,72,396,462),'mio':(604,36,926,456),'rin':(1112,74,1406,462),'teB':(86,500,428,970),'aoi':(582,556,948,982),'shion':(1102,552,1430,976)}
# 囲まれた白い所のうち、向こう側が見えている所（服や花の白ではない所）。絵の中の位置で書く
HOLE={'toma':[],'mio':[],'rin':[(1189,229)],'teB':[],'aoi':[],'shion':[]}
def cut(k):
    x0,y0,x1,y1=BOX[k];a=np.array(G.crop(BOX[k])).astype(np.uint8);w=a.min(2)>232;l,n=ni.label(w);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};bg=np.isin(l,list(e))
    for i in range(1,n+1):
        if i in e:continue
        s=(l==i).sum()
        if s>60:
            yy,xx=np.where(l==i);SEE and print(k,'囲まれた白',s,'中心',int(xx.mean())+x0,int(yy.mean())+y0)
    for hx,hy in HOLE[k]:bg|=l==l[hy-y0,hx-x0]
    bg=ni.binary_dilation(bg,iterations=1)&(a.min(2)>120)|bg
    return np.dstack([a,np.where(bg,0,255).astype(np.uint8)])
PAD=(70,70,70,10) # 大剣と結んだ髪が、わくの外へ出るぶん
def fix(k):
    a=cut(k);x0,y0=BOX[k][:2];h,w=a.shape[:2];A=np.zeros((h+PAD[1]+PAD[3],w+PAD[0]+PAD[2],4),np.uint8);A[PAD[1]:PAD[1]+h,PAD[0]:PAD[0]+w]=a;ox,oy=x0-PAD[0],y0-PAD[1];P=lambda L:[(x-ox,y-oy) for x,y in L]
    def mask(L):m=Image.new('L',(A.shape[1],A.shape[0]));ImageDraw.Draw(m).polygon(P(L),fill=255);return np.array(m)>0
    c=A[...,:3].astype(int);a_=A.copy();r,g,b=c[...,0],c[...,1],c[...,2]
    if k=='teB':
        for L in([(253,684),(262,680),(284,684),(294,700),(290,716),(262,716),(254,702)],[(321,706),(336,700),(350,704),(355,718),(347,736),(326,734),(320,720)]):
            m=mask(L)&(b>r+18)&(A[...,3]>0);q=(b[m]*.6+g[m]*.4)/255 # 青い目を、同じ明るさの金色に
            K=np.array([[34,14,16],[120,58,14],[232,140,18],[255,206,70]]);t=np.clip((q-.2)/.62,0,1)*3;j=np.minimum(t.astype(int),2);f=(t-j)[:,None];A[m,:3]=(K[j]*(1-f)+K[j+1]*f).astype(np.uint8)
        im=Image.new('RGBA',(120,60));d=ImageDraw.Draw(im);d.rounded_rectangle((12,14,107,45),14,fill=(120,74,48,255));d.rounded_rectangle((16,18,103,41),11,fill=(250,224,168,255));d.rectangle((44,18,75,41),fill=(255,241,206,255));d.line((44,20,44,40),fill=(224,186,126,255),width=3);d.line((75,20,75,40),fill=(224,186,126,255),width=3)
        im=im.rotate(-14,Image.BICUBIC,expand=True).resize((36,22),Image.LANCZOS);A=np.array(Image.fromarray(A).copy());T=Image.fromarray(A);T.alpha_composite(im,(311-18-ox,723-11-oy));A=np.array(T)
        # 大剣：手より先を、つばの所を中心に大きくして、体のうしろに置く
        m=mask([(60,480),(150,480),(200,632),(201,646),(176,660),(150,668),(128,692),(104,690),(100,660),(112,640)])&(A[...,3]>0);S=A.copy();S[~m]=0;A[m]=0;q=1.34;cx,cy=163-ox,662-oy;H,Wd=A.shape[:2]
        S=Image.fromarray(S).transform((Wd,H),Image.AFFINE,(1/q,0,cx-cx/q,0,1/q,cy-cy/q),Image.BICUBIC);S.alpha_composite(Image.fromarray(A));A=np.array(S)
    if k=='mio': # たすきを、服の色にもどす。えりと、右の金のかざりは残す
        zz=lambda L:[(640+x*.28,60+y*.28) for x,y in L]
        m=mask(zz([(316,700),(330,692),(412,682),(448,704),(552,812),(544,826),(500,828),(430,828),(384,784)]))&(A[...,3]>0);m|=mask(zz([(486,820),(552,820),(552,858),(486,858)]))&(r>b+25)&(r<215);teal=(g>r+50)&(b>r+40)&(A[...,3]>0);q=mask(zz([(270,690),(556,690),(560,826),(270,826)]))&teal&~ni.binary_dilation(m,iterations=2) # 胴の、明るい上半分と暗い下半分の色でうめる。境目は、右下がりの段にする
        lu=A[...,:3].mean(2);lo,hi=np.percentile(lu[q],(42,70));C_=[np.median(A[q&(lu<=lo)][:,:3],0),np.median(A[q&(lu>=hi)][:,:3],0)];yy,xx=np.where(m);e=(60+758*.28-oy)+((xx//4)%3-1)*1.5+(xx-(640+430*.28-ox))*.06;A[m,:3]=np.where((yy<e)[:,None],C_[1],C_[0]).astype(np.uint8)
        gold=mask(zz([(452,690),(516,690),(516,734),(462,722)]))&(r>g+20)&(r>170);A[gold,:3]=a_[gold,:3]
    if k=='shion': # 右の結んだ髪（金の輪）を、元の絵から取って、うしろに置く
        o=Image.open(io.BytesIO(base64.b64decode(OLD['shion']['p']))).convert('RGBA');x,y,w_,h_,_,_=OLD['shion']['r'][OLD['shion']['ix']['win'][0]+2];o=o.crop((x,y,x+w_,y+h_));t=o.crop((140,96,186,180));t=t.resize((int(t.width*1.52),int(t.height*1.52)),Image.LANCZOS)
        L=Image.new('RGBA',(A.shape[1],A.shape[0]));L.alpha_composite(t,(1362-ox,664-oy));L.alpha_composite(Image.fromarray(A));A=np.array(L)
    A[A[...,3]<128]=0;A[A[...,3]>0,3]=255;return A
# 弓の人は、戦いのあと弓が急に消えて見えたので、戦いの時と同じ側の手に持たせる（持ち主「勝利ポーズに自然に遷移できているか」2026-12-27）。にぎった手のまん中・手の大きさ・長さ・かたむき
BOW={'mio':((331,224),24,186,16),'aoi':((366,353),23,176,-8)}
def bowhand(A,k):
    (gx,gy),gr,Ln,an=BOW[k];S=4;H,W=A.shape[:2];im=Image.new('RGBA',(W*S,H*S));d=ImageDraw.Draw(im);t=np.linspace(-1,1,60);an=np.radians(an);b=Ln*.27;X,Y=-b*np.abs(t)**2.1,t*Ln/2;c,s_=np.cos(an),np.sin(an);P=[((gx+x*c-y*s_)*S,(gy+x*s_+y*c)*S) for x,y in zip(X,Y)]
    def ln(w,col,off=0):
        Q=[(x+c*off*S,y+s_*off*S) for x,y in P];d.line(Q,fill=col,width=int(w*S),joint='curve')
        for x,y in(Q[0],Q[-1]):d.ellipse((x-w*S/2,y-w*S/2,x+w*S/2,y+w*S/2),fill=col)
    d.line([P[0],P[-1]],fill=(255,250,226,255),width=int(3.4*S));ln(21,(16,14,24,255));ln(11,(178,112,48,255));ln(5,(226,164,86,255),1.8)
    im=im.resize((W,H),Image.LANCZOS);T=Image.fromarray(A);T.alpha_composite(im);a=np.array(T);yy,xx=np.mgrid[0:H,0:W];m=(np.hypot(xx-gx,yy-gy)<gr)&(A[...,3]>0);a[m]=A[m];a[a[...,3]<128]=0;a[a[...,3]>0,3]=255;return a
def mosa(A): # モサ：戦いの姿と、頭・三つ編みの先・金のかざりをそろえる。体と服は、もらった勝利姿のまま
    import batart as T;H,W=A.shape[:2];yy,xx=np.mgrid[0:H,0:W];sx=112+(yy-200)*74/225;A=A.copy();A[(yy>328)&(yy<418)&(xx<sx-9)]=0;q=.8/.67
    b=np.array(Image.open(D+'/bat_rin.png').convert('RGB'));bg,_=T.cut(b,None);p=np.dstack([b,np.where(ni.binary_dilation(bg)&(b.min(2)>120)|bg,0,255).astype(np.uint8)])
    mm=Image.new('L',(b.shape[1],b.shape[0]));ImageDraw.Draw(mm).polygon([(840,528),(888,528),(884,560),(874,592),(872,628),(828,628),(828,585)],fill=255);p1=p.copy();p1[np.array(mm)==0]=0;c=Image.fromarray(p1[528:628,828:890]);c=c.resize((round(c.width*q),round(c.height*q)),Image.LANCZOS);L=Image.new('RGBA',(W,H));L.alpha_composite(c,(96,300));L.alpha_composite(Image.fromarray(A))
    m=Image.new('L',(b.shape[1],b.shape[0]));ImageDraw.Draw(m).polygon([(215,536),(227,552),(216,568),(203,551)],fill=255);p2=p.copy();p2[np.array(m)==0]=0;c=Image.fromarray(p2[532:572,200:230]);c=c.resize((round(c.width*q),round(c.height*q)),Image.LANCZOS);L.alpha_composite(c,(206,277))
    a=np.array(L);a[a[...,3]<128]=0;a[a[...,3]>0,3]=255;return a
def fit(A,sx,sy,Z=Z):
    p=A.astype(float);p[...,:3]*=p[...,3:]/255;w,h=max(1,round(A.shape[1]*Z*sx)),max(1,round(A.shape[0]*Z*sy));c=np.dstack([np.array(Image.fromarray(p[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(4)]);al=np.clip(c[...,3],0,255);m=al>118;o=np.zeros((h,w,4),np.uint8);o[m,:3]=np.clip(c[m,:3]/al[m][:,None]*255,0,255);o[m,3]=255;return o
W0,H0,AX,AY=552,400,276,370 # 上に40だけ広い紙に描いて、位置は元の 360 の紙に直す
def foot(a):
    ys=np.where(a[...,3].any(1))[0];b=ys.max();xs=np.where(a[b-14:b+1,:,3].any(0))[0];return(xs.min()+xs.max())/2,b
def scale(a,sx,sy):
    p=a.astype(np.float32);p[...,:3]*=p[...,3:]/255;w,h=round(a.shape[1]*sx),round(a.shape[0]*sy);c=np.dstack([np.array(Image.fromarray(p[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]);al=np.clip(c[...,3],0,255);m=al>118;o=np.zeros((h,w,4),np.uint8);o[m,:3]=np.clip(c[m,:3]/al[m][:,None]*255,0,255);o[m,3]=255;return o
def battle(k,a,j): # 戦いの姿の1コマ（紙の上の位置のまま）
    q=B[k];x,y,w,h,ox,oy=q['r'][q['ix'][a][0]+j];S=Image.open(io.BytesIO(base64.b64decode(q['p']))).convert('RGBA');c=np.zeros((H0,W0,4),np.uint8);T=Image.fromarray(c);T.alpha_composite(S.crop((x,y,x+w,y+h)),(ox,oy+40));return np.array(T)
def frames(k):
    A=fix(k);o=[];z=ZK.get(k,Z)
    if k in BOW:A=bowhand(A,k)
    if k=='rin':
        import batart as T;A=mosa(A);R0=T.rehead('rin',0,fit(A,1,1,z),((136,158),(354,161),(243,80),4),z,((112,200),(186,425),(145,300)),14,2.2)
    for sx,sy in((1.06,.88),(.97,1.04),(1,1),(1.012,.972)):
        a=(R0 if sx==1 else scale(R0,sx,sy)) if k=='rin' else fit(A,sx,sy,z);fx,fy=foot(a)
        if k=='mio':fx-=26*z/.69 # とんでいる絵なので、つま先でなく体のまん中を合わせる
        if k=='aoi':fx-=6
        c=np.zeros((H0,W0,4),np.uint8);T=Image.fromarray(c);T.alpha_composite(Image.fromarray(a),(int(AX-fx),int(AY-fy)));o.append(np.array(T))
    # cheer：戦いの姿と決めポーズをつなぐ3コマ。武器を持ったまま、しゃがむ・とび上がって武器や手をかかげる・かかげたまま、もう一度しゃがむ
    for(a,j),(sx,sy) in((('idle',0),(1.05,.88)),(('cast',0),(.97,1.04)),(('cast',0),(1.05,.89))):
        q=scale(battle(k,a,j),sx,sy);c=Image.new('RGBA',(W0,H0));dx,dy=round(AX-AX*sx),round(AY-AY*sy);Q=Image.fromarray(q);c.paste(Q.crop((max(0,-dx),max(0,-dy),Q.width,Q.height)),(max(0,dx),max(0,dy)));o.append(np.array(c))
    return o
def put(k,new):
    q=B[k];S=Image.open(io.BytesIO(base64.b64decode(q['p']))).convert('RGBA');i0=q['ix']['win'][0];fr=[]
    q['ix']['cheer']=[i0+4,len(new)-4]
    for i,(x,y,w,h,ox,oy) in enumerate(q['r'][:i0]+[[0]*6]*len(new)):
        if i0<=i:a=new[i-i0];ys,xs=np.where(a[...,3]>0);fr.append((a[ys.min():ys.max()+1,xs.min():xs.max()+1],int(xs.min()),int(ys.min())-40))
        else:fr.append((np.array(S.crop((x,y,x+w,y+h))),ox,oy))
    R=[None]*len(fr);x=y=rowh=0;MW=1600;pos={}
    for i in sorted(range(len(fr)),key=lambda i:-fr[i][0].shape[0]):
        h,w=fr[i][0].shape[:2]
        if x+w+2>MW:x=0;y+=rowh+2;rowh=0
        pos[i]=(x,y);x+=w+2;rowh=max(rowh,h)
    O=np.zeros((y+rowh,MW,4),np.uint8)
    for i,(a,ox,oy) in enumerate(fr):x,y=pos[i];h,w=a.shape[:2];O[y:y+h,x:x+w]=a;R[i]=[x,y,w,h,int(ox),int(oy)]
    O[O[...,3]==0]=0;b=io.BytesIO();Image.fromarray(O,'RGBA').quantize(255,method=2).save(b,'PNG',optimize=True);n0=len(q['p']);q.update(p=base64.b64encode(b.getvalue()).decode(),r=R)
    for z in B: # 同じ紙を使う人（一騎打ちの相手など）の位置も合わせる
        if B[z].get('of')==k:B[z]['r']=R
    print(k,'win',R[i0+2],n0*3//4096,'→',len(b.getvalue())//1024,'KB')
# 元の絵（結んだ髪を取る）。1回目に別に残し、何度動かしても同じ物から作る
K=D+'/win_old.json'
if not os.path.exists(K):json.dump({'shion':B['shion']},open(K,'w'))
OLD=json.load(open(K))
if __name__=='__main__': # 引数なし＝全員、人の名前＝その人だけ、「見る」＝データに入れずに /tmp/wf_人.png を作るだけ
    W_=[a for a in sys.argv[1:] if a in BOX] or list(BOX)
    for k in W_:
        f=frames(k);Image.fromarray(np.hstack(f)).save(f'/tmp/wf_{k}.png')
        if '見る' not in sys.argv:put(k,f)
    if '見る' not in sys.argv:json.dump(J,open(F,'w'))
