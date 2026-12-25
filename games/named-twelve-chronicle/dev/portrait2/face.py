# もらった立ち絵の、目・まゆ・口だけを描きかえて表情を作る。髪・服・輪郭は元の絵のまま
import pickle,math,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt
CUT,_=pickle.load(open('/home/claude/work/ai/cut.pkl','rb'));D=2.2;K=(14,8,14)
# 目の枠2つ・まゆの中心2つと半分の長さと太さと色・口の中心・口の消す枠
F={'toma':dict(e=((93,170,142,211),(185,170,238,211)),b=((116,154),(208,154)),bw=19,bt=6,bc='#3c160c',m=(163,250),mb=(146,243,182,258),rb=((100,140,140,168),(188,140,222,168)),ir='#3c86e8'),
'mio':dict(e=((84,162,140,212),(184,162,238,212)),b=((114,149),(206,149)),bw=19,bt=6,bc='#7a2004',m=(164,252),mb=(127,230,202,276),rb=((104,140,146,164),(190,140,222,162)),ir='#f0a010'),
'moN':dict(e=((79,171,143,212),(175,171,237,212)),b=((114,158),(203,158)),bw=20,bt=5,bc='#0a1440',m=(162,250),mb=(148,243,178,259),ir='#7a80b0'),
'teB':dict(e=((72,178,130,222),(170,178,225,222)),b=((101,163),(196,163)),bw=20,bt=8,bc='#0c4478',m=(153,252),mb=(127,243,178,262),rb=((80,148,126,178),(170,148,218,178)),ir='#f0a010'),
'aoi':dict(e=((85,150,140,200),(175,150,234,200)),b=((117,140),(203,138)),bw=18,bt=5,bc='#8c1844',m=(164,238),mb=(140,228,188,245),rb=((96,131,140,146),(184,128,222,145)),ir='#22a860'),
'shion':dict(e=((86,172,139,196),(183,172,234,196)),b=((114,150),(207,147)),bw=17,bt=5,bc='#7060a8',m=(164,252),mb=(143,242,186,262),rb=((184,139,228,153),),ir='#8450d8',arc=1),
'gald':dict(e=((103,179,151,206),(196,179,240,206)),b=((130,161),(217,161)),bw=20,bt=15,bc='#1c222c',m=(174,263),mb=(156,257,192,269),rb=((108,150,153,172),(196,150,204,172),(216,150,239,172)),sk=(238,160,92),ir='#6a607a'),
'elza':dict(e=((73,174,131,208),(180,174,234,208)),b=((108,154),(206,152)),bw=20,bt=4,bc='#6a1420',m=(160,253),mb=(140,243,180,264),rb=((178,146,234,158),(110,146,134,160)),ir='#22a860'),
'val':dict(e=((80,169,141,209),(168,169,227,209)),b=((110,157),(198,157)),bw=18,bt=5,bc='#7484b0',m=(155,254),mb=(142,247,168,261),rb=((178,147,192,158),(118,147,134,158)),ir='#7a60b0'),
'giN':dict(e=((90,173,149,212),(186,173,238,212)),b=((123,160),(214,162)),bw=26,bt=13,bc='#1e1828',m=(169,258),mb=(152,251,186,264),ir='#e04038')}
HAIR_={'toma':((112,50,26),(150,76,42),(82,34,20),(185,110,60)),'mio':((215,80,15),(243,120,30),(170,50,10)),'moN':((15,35,110),(20,52,150),(40,80,190)),'teB':((20,112,190),(92,190,235),(14,78,140),(205,80,30)),'aoi':((200,50,110),(235,90,150),(245,150,190),(160,30,85)),'shion':((190,160,235),(130,95,190),(225,208,250)),'elza':((170,25,45),(110,15,35),(215,60,80)),'val':((205,217,240),(160,178,218)),'giN':((43,44,64),(25,25,38),(78,88,128)),'gald':()}
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5)) if isinstance(s,str) else tuple(s)
class Face:
    def __init__(s,k):
        s.k=k;s.f=F[k];s.a=CUT[k].copy();s.h,s.w=s.a.shape[:2];s.L=Image.new('RGBA',(int(s.w/D)+1,int(s.h/D)+1));s.d=ImageDraw.Draw(s.L);x,y=s.f['m'];q=s.a[y-14:y-8,x-20:x+20,:3].reshape(-1,3);s.sk=tuple(int(v) for v in np.median(q,0)) if k not in('mio',) else (255,205,170)
        if k=='mio':q=s.a[216:226,140:158,:3].reshape(-1,3);s.sk=tuple(int(v) for v in np.median(q,0))
        if k=='gald':q=s.a[208:216,120:150,:3].reshape(-1,3);s.sk=tuple(int(v) for v in np.median(q,0))
        s.gone=0;s.mm=np.zeros((s.h,s.w),bool);s.protect();s.S=Image.new('RGBA',s.L.size);s.sd=ImageDraw.Draw(s.S)
        if k=='teB':s.a[(np.arange(s.w)[None]>s.w-9)&(s.a[...,:3].min(2)>200),3]=0
        if k=='toma': # 目の色を、元の青へもどす
            for x0,y0,x1,y1 in s.f['e']:
                r=s.a[y0:y1,x0:x1,:3].astype(int);m=(r[...,2]>r[...,0]+12)&(r.sum(2)<560)&(r.sum(2)>150);t=r.sum(2)/3/150;c=np.array(hx('#3c86e8'));n=np.clip(c*t[...,None]*1.12,0,255);r[m]=n[m];s.a[y0:y1,x0:x1,:3]=r
        if k=='aoi':s.sash()
    def protect(s): # 前髪は、肌色でぬらない
        s.pr=np.zeros((s.h,s.w),bool);H=HAIR_[s.k]
        if not H:return
        r=s.a[...,:3].astype(int);dh=np.min([np.abs(r-np.array(c)).sum(2) for c in H],0);do=np.min([np.abs(r-np.array(c)).sum(2) for c in(s.sk,(255,255,255),(14,8,14),hx(s.f['ir']))],0);m=((dh<80)&(dh<do)).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)
        big=np.isin(lb,[i for i in range(1,n) if st[i,4]>140 and st[i,1]<min(e[1] for e in s.f['e'])]);s.pr=cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8))>0
        for x0,y0,x1,y1 in s.f['e']:s.pr[y0+int((y1-y0)*.62):y1+4,x0:x1]=0
    def skin(s,p):s.sd.polygon(s.P(p),fill=s.sk+(255,))
    def sash(s):
        # たすきの文字を「パラサ」に
        r=s.a[...,:3].astype(int);m=np.zeros((s.h,s.w),bool);yy,xx=np.mgrid[0:s.h,0:s.w];C=((115,306),(149,319),(184,332))
        for x,y in C:m|=(abs(xx-x)<17)&(abs(yy-y-(xx-x)*.32)<13)
        m&=(r[...,0]-r[...,1]>22)&(r[...,2]-r[...,1]>-26);s.a[cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8))>0,:3]=(250,250,252)
        G=[["...##",".#.##",".#.#.","#...#","#...#"],[".###.",".....","#####","...#.","..#.."],[".#.#.","#####",".#.#.","...#.","..#.."]]
        for (x,y),g in zip(C,G):
            for j,w in enumerate(g):
                for i,ch in enumerate(w):
                    if ch=='#':X=round(x+(i-2)*3.7-(j-2)*.9)-2;Y=round(y+(j-2)*3.7+(i-2)*1.2)-2;s.a[Y:min(Y+4,s.h),X:X+4,:3]=(200,30,60)
    P=lambda s,p:[(x/D,y/D) for x,y in p]
    def poly(s,p,c):s.d.polygon(s.P(p),fill=hx(c)+(255,))
    def line(s,p,c=K,w=3):
        q=s.P(p);r=max(.5,w/D/2)
        for (x0,y0),(x1,y1) in zip(q,q[1:]):
            n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
            for i in range(n+1):x=x0+(x1-x0)*i/n;y=y0+(y1-y0)*i/n;s.d.rectangle((round(x-r+.01),round(y-r+.01),round(x+r-.99),round(y+r-.99)),fill=hx(c)+(255,))
    def curve(s,a,b,c,col=K,w=3):s.line([((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]) for t in np.linspace(0,1,12)],col,w)
    def ell(s,x,y,rx,ry,c):s.d.ellipse([(x-rx)/D,(y-ry)/D,(x+rx)/D,(y+ry)/D],fill=hx(c)+(255,))
    def flat(s): # 肌（前髪はよける）→ 線の順に、絵に重ねる
        S=np.asarray(s.S.resize((round(s.S.width*D),round(s.S.height*D)),0))[:s.h,:s.w];hh,ww=S.shape[:2];m=(S[...,3]>0)&~s.pr[:hh,:ww];s.a[:hh,:ww][m,:3]=S[m,:3]
        if getattr(s,'scar',0):
            (x0,y0),(x1,y1)=s.scar
            for y in range(y0,y1):
                x=x0+(x1-x0)*(y-y0)/(y1-y0)+(1.5 if (y//9)%2 else 0);e=s.f['e'][1];X=int(x)
                if not s.mm[y,X]:continue
                if s.pr[y,X] and s.k=='gald':continue
                s.a[y,X-2:X,:3]=(255,205,170);s.a[y,X:X+3,:3]=(176,70,40) if s.k=='gald' else (200,66,44)
        L=np.asarray(s.L.resize((round(s.L.width*D),round(s.L.height*D)),0))[:s.h,:s.w];al=cv2.GaussianBlur(L[...,3].astype(np.float32),(0,0),.55)[...,None]/255;c=L[...,:3].astype(np.float32);k=L[...,3:]>0;c=np.where(k,c,cv2.dilate(L[...,:3]*(k).astype(np.uint8),np.ones((3,3),np.uint8)));hh,ww=L.shape[:2]
        s.a[:hh,:ww,:3]=(s.a[:hh,:ww,:3]*(1-al)+c*al).clip(0,255);s.L=Image.new('RGBA',s.L.size);s.d=ImageDraw.Draw(s.L)
    def fill(s,m):n=np.random.RandomState(1).randint(-2,3,(int(m.sum()),1));s.a[m,:3]=np.clip(np.array(s.sk)+n,0,255)
    def near(s,m): # にじませず、いちばん近い所の色を写す
        r=s.a[...,:3].astype(int);bad=m|(r.sum(2)<150)
        if s.k in('giN','gald'):bad|=np.min([np.abs(r-np.array(c)).sum(2) for c in HAIR_['giN'][:2]*(s.k=='giN')+(s.sk,)],0)>48
        if s.k in('toma','mio'):bad|=np.min([np.abs(r-np.array(c)).sum(2) for c in HAIR_[s.k]+(s.sk,)],0)>62
        s.mm|=m;ix=edt(bad,return_distances=False,return_indices=True);n=s.a[...,:3][ix[0],ix[1]];s.a[m,:3]=n[m]
    def nobrow(s): # 元のまゆを消す
        if s.k in('giN','gald'):
            r=s.a[...,:3].astype(int);m=np.zeros((s.h,s.w),bool);b=m.copy()
            if s.k=='giN':m=np.load(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/giN_brow.npy')[:s.h,:s.w];sc=((203,134),(219,250))
            else:
                b[148:174,106:156]=1;b[148:174,193:242]=1;m=b&(r.sum(2)<230);sc=((231,133),(214,222))
            m=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8))>0;s.near(m);s.scar=sc;return
        if s.k=='teB': # 濃い青の線だけを、髪の青へ
            r=s.a[...,:3].astype(int);yy,xx=np.mgrid[0:s.h,0:s.w];m=(yy>145)&(yy<181)&(xx>74)&(xx<224)&(r[...,2]>85)&(r[...,2]<165)&(r[...,0]<45)&(r[...,1]<105);m=cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8))>0;m&=(r[...,2]>r[...,0]+40);s.a[m,:3]=(18,114,192);return
        for x0,y0,x1,y1 in s.f.get('rb',()):
            r=s.a[y0:y1,x0:x1,:3];g=cv2.cvtColor(r.copy(),cv2.COLOR_RGB2GRAY).astype(int);med=cv2.medianBlur(r.copy(),21);d=np.abs(r.astype(int)-med.astype(int)).sum(2);m=((d>46)&(g>22) if s.k in('toma','mio','teB') else d>40).astype(np.uint8);m=cv2.dilate(m,np.ones((3,3),np.uint8));M=np.zeros((s.h,s.w),bool);M[y0:y1,x0:x1]=cv2.dilate(m,np.ones((3,3),np.uint8))>0 if s.k in('toma','mio') else m>0;s.near(M)
    def nomouth(s):
        x0,y0,x1,y1=s.f['mb'];
        if s.k=='gald':
            s.a[y0:y1,x0:x1,:3]=s.f['sk'];return
        m=np.zeros((s.h,s.w),bool);yy,xx=np.mgrid[0:s.h,0:s.w];cx,cy=(x0+x1)/2,(y0+y1)/2;m=(np.abs((xx-cx)/((x1-x0)/2))**4+np.abs((yy-cy)/((y1-y0)/2))**4)<1
        if s.k=='mio':m=(yy>229)&(yy<277)&(np.abs(xx-164.5)<42-(yy-230)*.42)&~((yy>264)&(np.abs(xx-164.5)>24-(yy-264)*.5)&(s.a[...,:3].astype(int).sum(2)<150))&~((yy>273)&(s.a[...,:3].astype(int).sum(2)<130))
        s.fill(m)
    def noeyes(s,up=0):
        s.gone=1
        for x0,y0,x1,y1 in s.f['e']:
            yy,xx=np.mgrid[0:s.h,0:s.w];cx,cy=(x0+x1)/2,(y0+y1)/2;m=(np.abs((xx-cx)/((x1-x0)/2+(5 if s.k in('elza','aoi','val') else 2)))**3.2+np.abs((yy-cy)/((y1-y0)/2+(5 if s.k in('elza','aoi','val') else 2)))**3.2)<1
            r=s.a[...,:3].astype(int)
            if s.k in('shion','elza'):m&=~((r[...,0]>r[...,2]+75)&(r[...,1]>120)&(r[...,0]>170)&(r[...,2]<110)) # めがねは残す
            s.fill(m&~s.pr);s.mm|=m
    def brows(s,tilt,dy=0,c=None): # tilt＋＝つり上がり（怒り）、−＝困り
        b=s.f;w,t=b['bw'],b['bt'];c=c or b['bc']
        for i,(x,y) in enumerate(b['b']):
            g=1 if i==0 else -1;p=lambda u,v:(x+g*u,y+dy+tilt*u/w+v) # u＋が鼻のほう
            k=.35 if t>9 else .15;s.poly([p(-w,-t*k),p(-w*.2,-t*.55),p(w,-t*.5),p(w,t*.5),p(-w*.2,t*.45),p(-w,t*.25)],c)
    def eyes(s,m):
        for i,(x0,y0,x1,y1) in enumerate(s.f['e']):
            g=1 if i==0 else -1;cx,cy=(x0+x1)/2,(y0+y1)/2;w,h=(x1-x0)/2,(y1-y0)/2
            if m=='smile':s.curve((cx-w*.86,cy+h*.28),(cx,cy-h*.95),(cx+w*.86,cy+h*.28),K,5.5)
            if m=='half': # まぶたを下げる
                s.skin([(cx-w-1,cy-h-1),(cx+w+1,cy-h-1),(cx+w+1,cy-h*.12+g*2),(cx,cy-h*.2),(cx-w-1,cy-h*.12-g*2)]);s.curve((cx-w*.95,cy-h*.02-g*2),(cx,cy-h*.32),(cx+w*.95,cy-h*.02+g*2),K,5)
            if m=='sharp': # 目がしらへ下がる、強い上まぶた
                a,b=(cx-g*w*1.02,cy-h*.78),(cx+g*w*.98,cy-h*.12);q=(cx+g*w*.1,cy-h*.75);s.skin([(a[0],cy-h*1.12),(b[0],cy-h*1.12),b,(cx+g*w*.4,cy-h*.55),q,a]);s.curve(a,(cx+g*w*.2,cy-h*.86),b,K,6)
            if m=='wide':
                r=max(h,17);w=min(w,24 if s.f.get('arc') else 40);s.ell(cx,cy,w*.8+2.5,r+3,K);s.ell(cx,cy,w*.8-.6,r-.2,'#ffffff');s.ell(cx,cy+1,8.5,10.5,K);s.poly([(cx-5.5,cy+4),(cx+5.5,cy+4),(cx+3,cy+9.5),(cx-3,cy+9.5)],s.f['ir']);s.ell(cx-3.5,cy-4.5,2.8,2.8,'#ffffff')
            if m=='open': # 糸目の人が、目を開く
                s.poly([(cx-w*.92,cy-4),(cx+w*.92,cy-4),(cx+w*.7,cy+15),(cx-w*.7,cy+15)],'#ffffff');s.ell(cx+g*2,cy+5,10.5,11.5,K);s.poly([(cx+g*2-7,cy+9),(cx+g*2+7,cy+9),(cx+g*2+4,cy+15),(cx+g*2-4,cy+15)],s.f['ir']);s.ell(cx+g*2-4,cy,2.8,2.8,'#ffffff');s.poly([(cx-w,cy-12),(cx+w,cy-12),(cx+w,cy-5),(cx-w,cy-5)],s.sk);a,b=(cx-g*w*1.04,cy-9),(cx+g*w*.98,cy);s.curve(a,(cx+g*w*.2,cy-9),b,K,6);s.line([(cx-w*.5,cy+16.500),(cx+w*.5,cy+16.500)],K,2)
    def mouth(s,m):
        x,y=s.f['m'];R='#9c1428';T='#ff7078';z=.82 if s.k in('gald','moN','val') else 1
        if m=='flat':s.line([(x-10,y),(x+10,y)],K,3)
        if m=='firm':s.curve((x-12*z,y+3),(x,y-3),(x+12*z,y+3),K,3.6)
        if m=='sad':s.curve((x-11*z,y+4),(x,y-7),(x+11*z,y+4),K,3)
        if m=='smile':s.curve((x-16*z,y-4),(x,y+9),(x+16*z,y-4),K,3)
        if m=='wavy':s.line([(x+i,y+2.6*math.sin(i*math.pi/6.5)) for i in range(-15,16)],K,3)
        if m in('laugh','shout'):
            h,w=(18,22) if m=='laugh' else (17,15);w*=z;h*=z;y-=4 if s.k!='mio' else 2;t=-5 if m=='laugh' else 0
            o=[(x-w-3,y-6+t*0),(x,y-5),(x+w+3,y-6),(x+w*.72,y+h*.62),(x,y+h+1),(x-w*.72,y+h*.62)] if m=='laugh' else [(x-w*.8,y-9),(x+w*.8,y-9),(x+w+2,y+4),(x+w*.7,y+h),(x-w*.7,y+h),(x-w-2,y+4)]
            c=[(x+(a-x)*.84,y+(b-y)*.8+.6) for a,b in o];s.poly(o,K);s.poly(c,R);s.poly([(x-w*.66,y+(-3.500 if m=='laugh' else -6)),(x+w*.66,y+(-3.500 if m=='laugh' else -6)),(x+w*.6,y+1),(x-w*.6,y+1)],'#ffffff');s.poly([(x-w*.42,y+h*.74),(x-w*.2,y+h*.42),(x+w*.2,y+h*.42),(x+w*.42,y+h*.74),(x,y+h*.88)],T)
        if m=='bite':s.poly([(x-15*z,y-7),(x+15*z,y-7),(x+13*z,y+7),(x-13*z,y+7)],K);s.poly([(x-12*z,y-4),(x+12*z,y-4),(x+10.500*z,y+4),(x-10.500*z,y+4)],'#ffffff');s.line([(x-12*z,y),(x+12*z,y)],K,2);[s.line([(x+i*z,y-4),(x+i*z,y+4)],K,2) for i in(-6,0,6)]
        if m=='oh':s.ell(x,y+1,7*z,9*z,K);s.ell(x,y+1.500,4.200*z,6*z,R)
    def sweat(s):
        x,y=s.f['e'][0][0]+4,s.f['e'][0][3]+15;s.poly([(x,y-13),(x+8,y+3),(x+6,y+10),(x,y+13),(x-6,y+10),(x-8,y+3)],K);s.poly([(x,y-7),(x+5,y+3),(x+3.500,y+8),(x,y+9.500),(x-3.500,y+8),(x-5,y+3)],'#7cd0ff');s.ell(x-1.500,y+4,1.800,3,'#ffffff')
    def gloom(s):
        x0=s.f['e'][0][0]-6;x1=s.f['e'][1][2]+6;y0=s.f['e'][0][1]-34;y1=s.f['e'][0][3]-12;yy,xx=np.mgrid[0:s.h,0:s.w];sk=np.abs(s.a[...,:3].astype(int)-np.array(s.sk)).sum(2)<70;t=np.clip((y1-yy)/(y1-y0),0,1);st=((xx//4)%3==0)|(t>.55);m=sk&(xx>x0)&(xx<x1)&(yy>y0)&(yy<y1)&st;a=(.42*m*np.clip(t*2,0,1))[...,None];s.a[...,:3]=(s.a[...,:3]*(1-a)+np.array((110,110,190))*a)
def make(k,e):
    s=Face(k);f=s.f;arc=f.get('arc');fine=k in('val','moN','gald','giN')
    if e=='n':
        if k=='toma':s.nobrow();s.brows(-9)
        s.flat();return s.a
    if e=='q': # 目はそのまま、大きく口を開けて笑う
        s.nomouth();s.mouth('laugh');s.flat();return s.a
    s.nobrow();s.nomouth()
    if e=='g':s.eyes('sharp');s.brows(13 if f['bt']>9 else 11,3);s.mouth('shout')
    if e=='a':
        if arc:s.noeyes();s.eyes('open')
        else:s.eyes('sharp')
        s.brows(11 if f['bt']<9 else 13,3);s.mouth('bite' if k in('teB','mio','giN') else 'firm')
    if e=='s':s.noeyes();s.eyes('smile');s.brows(-3,-4);s.mouth('smile' if fine or k in('shion','elza') else 'laugh')
    if e=='w':
        s.brows(-10,-1);s.mouth('wavy');s.sweat()
    if e=='d':
        s.gloom()
        if not arc:s.eyes('half')
        s.brows(-10,1);s.mouth('sad')
    if e=='o':
        s.noeyes();s.eyes('wide');s.brows(-2,-9);s.mouth('oh')
    s.flat();return s.a
if __name__=='__main__':
    import sys
    ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(F);S=Image.new('RGB',(6*340,len(ks)*380),'#5a7a9a')
    for j,k in enumerate(ks):
        for i,e in enumerate('nsawdo'):im=Image.fromarray(make(k,e),'RGBA');S.paste(im,(i*340+4,(j+1)*380-im.height),im)
    S.save('/tmp/z.png')
