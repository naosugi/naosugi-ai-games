# 相手として出る人の全身（2026-12-25）：アンキロ・ディプロ・オビラ（採用した立ち絵の頭）と、山賊・師匠アロ（頭はここで描く）。骨組みと動きは hibody.py と同じ
import json,io,base64,sys
from hibody import *
import hibody as H_
KEEP.update(gald=[(0,0),(347,0),(347,262),(262,262),(255,300),(205,340),(140,340),(90,300),(62,262),(0,262)],
elza=[(0,0),(319,0),(319,230),(262,240),(258,262),(238,282),(230,262),(205,275),(185,290),(160,293),(138,290),(112,275),(85,262),(75,282),(55,280),(40,250),(40,190),(0,100)],
val=[(0,0),(314,0),(314,300),(268,305),(255,250),(232,250),(205,272),(180,284),(155,286),(130,284),(105,270),(90,250),(65,245),(58,300),(0,300)])
EYES.update(gald=(1.12,1.25),elza=(1.04,1.15),val=(1.06,1.25));FACE.update(gald='naga',elza='naan',val='naan')
HP.update(gald=(1.06,3),elza=(1.04,4.2),val=(1.06,2.2),ban=(1,1.6),aro=(1.02,1.6),yoj=(1,1.6),mac=(1,1.6),mab=(1.02,1.6))
R5=B0.ramp if hasattr(B0,'ramp') else parts.ramp
WHT=R5('#6a6480','#a8a4bc','#dcdae8','#f4f3fa','#ffffff')
SP=G['SPEC']
SP['gald'].update(lid=0,scar=0,wd=6,ln=52)
SP['elza']=dict(top='white',arm='white',skirt='red',hem='#ffd84a',boot='brown',wp='bow',skl=.95,tilt=0)
SP['val']=dict(top='navy',arm='navy',skirt='navy',hem='#f4f8ff',boot='black',cape='navy',wp='staff',tilt=0)
SP['ban']=dict(top='brown',arm='cream',pants=G['PT'],boot='black',belt=1,wp='sword',ln=32,tilt=0)
SP['aro']=dict(top='green',arm='cream',pants=G['PT'],boot='brown',belt=1,wp='sword',ln=44,wd=2.4,blade='brown',tilt=0)
SP['yoj']=dict(top='black',arm='black',pants=G['PT'],boot='black',belt=1,wp='sword',ln=38,tilt=0)
SP['mac']=dict(top='blue',arm='cream',pants=G['PT'],boot='brown',belt=1,wp='sword',ln=34,wd=1.7,blade='brown',tilt=0)
SP['mab']=dict(top='yellow',arm='cream',skirt='brown',apron='cream',boot='brown',wp='sword',ln=34,wd=1.7,blade='brown',tilt=0)
for v in SP.values():v.update(glass=0,lid=0,scar=0,tape2=0,cord=0);v['my']=v.get('my') or .01
CL=G['CLOTH']
if 'navy' not in CL:CL['navy']=R5('#141c3e','#22305e','#33447e','#4a60a4','#8098d0')
# ---- 手で描く頭 ----
class D:
    def __init__(s,w=330,h=330):s.w,s.h=w,h;s.a=np.zeros((h,w,4),np.uint8)
    def m(s,p,c=1):
        q=np.array(B0.spline(p,True,10) if c else [x[:2] for x in p]);m=np.zeros((s.h*4,s.w*4),np.uint8);cv2.fillPoly(m,[np.round(q*4).astype(np.int32)],255);return cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA)>127
    def put(s,m,c):s.a[m]=(*(hexc(c) if isinstance(c,str) else c),255)
    def f(s,p,C,c=1,line=11,sd=14): # C=[かげ,地,光]
        m=s.m(p,c);d=cv2.dilate(m.astype(np.uint8),EL(line))>0
        if line:s.put(d&~m,L)
        s.put(m,C[1]);sh_=lambda dx,dy:cv2.warpAffine(m.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(s.w,s.h))>0
        s.put(m&~sh_(-sd,-sd*.8),C[0]);e=cv2.erode(m.astype(np.uint8),EL(9))>0;s.put(e&~sh_(sd*.5,sd*.8)&sh_(-sd*2,-sd),C[2]);return m
    def ln(s,p,c,w):
        q=np.array(B0.spline(p,False,12));m=np.zeros((s.h*4,s.w*4),np.uint8);cv2.polylines(m,[np.round(q*4).astype(np.int32)],False,255,int(w*4),cv2.LINE_AA);s.put(cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA)>120,c)
SK_=['#d08858','#f0b484','#ffd0a4']
def eyes(d,f,ys,iris,lid=0,sc=1):
    for x,w,g in((150,50,1),(232,38,-1)):
        if f in 'xy':d.ln([(x-w*.4,ys-10),(x+w*.35,ys+4),(x-w*.4,ys+18)] if g>0 else [(x+w*.4,ys-10),(x-w*.35,ys+4),(x+w*.4,ys+18)],L,8);continue
        t=ys-(16 if not lid else 2);e=d.m([(x-w*.5,t+6),(x,t),(x+w*.5,t+6),(x+w*.42,ys+20),(x,ys+25),(x-w*.42,ys+20)]);d.put(e,'#ffffff');i=d.m([(x+4+12*math.cos(a),ys+7+18*math.sin(a)) for a in np.arange(0,6.2,.6)])&e;d.put(i,iris);d.put(d.m([(x+4+7*math.cos(a),ys+6+11*math.sin(a)) for a in np.arange(0,6.2,.6)])&e,L);d.put(d.m([(x-3,ys-4),(x+4,ys-4),(x+4,ys+4),(x-3,ys+4)],0)&e,'#ffffff')
        d.ln([(x-w*.56,t+9),(x,t-1),(x+w*.56,t+7)],L,9)
def ban(f,R=['#7a1a24','#b83038','#e05a50'],M=['#3c4458','#5c6880','#8492ac'],dt=1):
    d=D()
    d.f([(60,150),(20,170,1),(6,214,1),(34,204),(22,250,1),(56,222),(78,176)],R) # 結び目
    d.f([(66,150),(76,100),(120,62),(200,60),(262,96),(276,160),(268,220),(232,268),(176,282),(116,264),(78,214)],SK_)
    eyes(d,f,176,'#8a4a20');k=0 if f in 'xy' else 10
    d.ln([(120,140-k*.4),(150,142),(178,150+k*.6)],L,13);d.ln([(212,150+k*.6),(236,143),(256,140-k*.4)],L,12)
    d.f([(76,214),(120,216),(190,222),(272,208),(264,246),(230,280),(176,294),(112,274)],M) # 口をかくす布
    d.ln([(128,240),(170,250),(214,246)],M[0],5)
    d.f([(58,150),(60,96),(104,44),(180,32),(254,62),(284,118),(282,146),(220,128),(140,128)],R)
    for x,y in((110,96),(150,72),(196,70),(240,92),(172,106)) if dt else ():d.put(d.m([(x+8*math.cos(a),y+8*math.sin(a)) for a in np.arange(0,6.2,.8)]),'#ffd8b0')
    return d.a,172,192
def aro(f):
    d=D();Hh=['#5a5048','#8a7c6c','#b4a690']
    d.f([(76,120),(40,150),(22,200,1),(48,196),(30,250,1),(66,232),(60,276,1),(100,240),(110,180)],Hh)
    d.f([(70,150),(80,100),(130,66),(210,64),(264,100),(276,160),(266,226),(226,272),(172,286),(116,268),(80,216)],SK_)
    d.put(d.m([(112,240),(172,226),(246,232),(232,266),(176,282),(124,270)])&(d.a[...,0]>180),'#d8a07c') # 無精ひげ
    eyes(d,f,178,'#6a7a58',lid=1);d.ln([(122,146),(150,140),(176,146)],'#5a5048',11);d.ln([(212,146),(236,140),(256,146)],'#5a5048',10)
    if f in 'ax':d.f([(176,236),(214,234),(208,256),(184,256)],['#8a1430']*3,line=7)
    else:d.ln([(174,246),(196,248),(214,243)],L,6)
    d.f([(56,160),(50,100),(28,92,1),(60,76),(70,40,1),(104,46),(130,14,1),(160,34),(204,14,1),(224,42),(272,44,1),(272,78),(300,112,1),(284,124),(288,166,1),(262,124),(236,96),(228,130,1),(196,96),(178,130,1),(150,98),(120,136,1),(96,120),(86,166,1)],Hh)
    for p in([(110,60),(84,92),(76,124)],[(160,44),(150,80)],[(216,50),(222,86)]):d.ln(p,Hh[0],5)
    return d.a,172,192
def yoj(f): # 用心棒：黒いずきんに、古傷
    a,x,y=ban(f,['#16161f','#2c2c3c','#4a4a60'],['#2a2a38','#44445a','#66667e'],0);d=D();d.a=a;d.ln([(232,128),(240,170),(236,206)],'#b8523e',7);return a,x,y
def town(f,hair,kerch=0): # 怒った町の人
    d=D()
    if kerch:d.f([(74,150),(44,190),(40,260),(74,290),(104,250)],hair)
    d.f([(70,150),(80,100),(130,66),(210,64),(264,100),(276,160),(266,226),(226,272),(172,286),(116,268),(80,216)],SK_)
    eyes(d,f,178,'#5a4030');d.ln([(120,138),(150,146),(178,158)],hair[0],11);d.ln([(210,158),(236,146),(258,138)],hair[0],10)
    d.f([(170,234),(214,232),(220,248),(206,262),(180,262),(168,250)],['#8a1430']*3,line=8);d.put(d.m([(176,238),(212,236),(210,244),(178,246)]),'#ffffff')
    if kerch:
        K=['#2a5a8a','#4a8ac8','#8abce8'];d.f([(76,170),(96,128),(150,106),(200,112),(250,140),(262,120),(200,80),(120,84)],hair,line=8);d.f([(30,250,1),(52,190),(56,120),(100,50),(180,30),(260,60),(292,130),(230,98),(150,92),(96,124),(80,190),(70,240)],K)
        for x,y in((110,82),(160,58),(214,62),(256,88),(68,160)):d.put(d.m([(x+7*math.cos(a),y+7*math.sin(a)) for a in np.arange(0,6.2,.8)]),'#ffffff')
    else:d.f([(66,180,1),(56,120),(80,64),(140,34),(210,34),(270,66),(290,124),(284,168,1),(264,120),(214,108,1),(150,118),(106,112),(92,150)],hair)
    return d.a,172,192
_hp=headpic
def headpic2(id,f):
    if id in('ban','aro','yoj','mac','mab'):
        if (id,f) not in CA:CA[id,f]=dict(ban=ban,aro=aro,yoj=yoj,mac=lambda f:town(f,['#3a2418','#6a4428','#9a6c44']),mab=lambda f:town(f,['#4a2c12','#8a5a2c','#b88850'],1))[id]('x' if f in 'xy' else f)
        return CA[id,f]
    return _hp(id,f)
H_.headpic=headpic2
NEW=('gald','elza','val','ban','yoj','aro','mac','mab')
# 敵として使う動き：待つ・走る・攻撃（ふりかぶる→当てる→あと）・ため・大技・やられ・目を回す・倒れる
def sheet(k):
    P=poses(k);fr=[];ix={};bow=SP[k]['wp']=='bow';st=SP[k]['wp']=='staff'
    for n,Q_ in(('idle',P['idle']),('run',P['run']),('atk',P['atk'][1:4]),('wind',P['atk'][1:3] if bow else P['ult'][:2]),('hit',P['hit']),('stun',P['stun']),('down',P['down'])):ix[n]=[len(fr),len(Q_)];fr+=[fig(k,q).a for q in Q_]
    ix['slam']=[ix['atk'][0]+1,2];return fr,ix
def pack(k):
    fr,ix=sheet(k);R=[];x=y=rowh=0;MW=1600;cr=[]
    for a in fr:ys,xs=np.where(a[...,3]>0);cr.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    pos=[None]*len(fr)
    for i in sorted(range(len(fr)),key=lambda i:-(cr[i][3]-cr[i][1])):
        x0,y0,x1,y1=cr[i];w,h=x1-x0,y1-y0
        if x+w+2>MW:x=0;y+=rowh+2;rowh=0
        pos[i]=(x,y);x+=w+2;rowh=max(rowh,h)
    S=np.zeros((y+rowh,MW,4),np.uint8)
    for a,(x0,y0,x1,y1),(x,y) in zip(fr,cr,pos):S[y:y+y1-y0,x:x+x1-x0]=a[y0:y1,x0:x1];R.append([int(v) for v in(x,y,x1-x0,y1-y0,x0,y0)])
    S[S[...,3]==0]=0;b=io.BytesIO();Image.fromarray(S,'RGBA').quantize(200,method=2).save(b,'PNG',optimize=True);print(k,S.shape[:2],len(b.getvalue())//1024,'KB');return dict(ix=ix,r=R,p=base64.b64encode(b.getvalue()).decode())
if __name__=='__main__':
    if sys.argv[1:]==['look']:
        S=Image.new('RGB',(6*300,len(NEW)*330),'#8c7c9c')
        for j,k in enumerate(NEW):
            P=poses(k)
            for i,(a,n) in enumerate((('idle',0),('atk',2),('ult',0),('hit',0),('stun',0),('run',1))):im=Image.fromarray(fig(k,P[a][n]).a,'RGBA').crop((120,0,440,360));im.thumbnail((300,330));S.paste(im,(i*300,j*330),im)
        S.save('/tmp/z.png');sys.exit()
    B='/home/claude/naosugi-ai-games/games/named-twelve-chronicle/dev/battle2/data.json';A=json.load(open(B));BB=A['B']
    for k in NEW:BB[k]=pack(k)
    hero=lambda k:{**{n:BB[k]['ix'][n] for n in('idle','run','hit','stun','down')},'atk':[BB[k]['ix']['atk'][0]+1,3],'wind':[BB[k]['ix']['ult'][0],2],'slam':[BB[k]['ix']['atk'][0]+2,2]}
    for n,k in(('etoma','toma'),('eteB','teB')):BB[n]=dict(of=k,ix=hero(k),r=BB[k]['r'])
    for n,k,t in(('kai','orc',[70,40,96,6]),('kam','mage',[60,40,104,6]),('kag','goblin',[58,54,104,6]),('kah','hound',[120,40,70,4]),('sho','orc',[116,30,44,4]),('kyo','orc',[70,84,96,14]),('kon','orc',[44,40,84,4])):BB[n]=dict(of=k,t=t,ix=BB[k]['ix'],r=BB[k]['r'])
    json.dump(A,open(B,'w'))
