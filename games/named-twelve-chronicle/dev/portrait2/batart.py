# 戦闘の動き（勝った時のほか）を、持ち主が画像生成AIで描き直した12の姿（bat_人.png、並びは posesheet.py と同じ）から作る：python3 batart.py toma
# 12の姿から約30コマを作る。息・足の動きは、体の途中の行を抜いて作る（全体を縮めると、ドットがちらつく）。斬る時の光の帯は、ここで重ねる
import sys,json,io,base64,os
import numpy as np
from PIL import Image
from scipy import ndimage as ni
D=os.path.dirname(os.path.abspath(__file__));F=D+'/../battle2/data.json'
AX,AY,W0,H0,UP=276,370,552,410,40 # 足もとのまん中と、紙の大きさ。上に40だけ広い
# Z＝大きさ。C＝12の姿それぞれの、足もとのまん中（絵の中の位置）。hand＝横にふりぬく姿の、にぎっている手
ART={'toma':dict(Z=.78,C=[(226,308),(606,310),(992,311),(1372,314),(231,646),(552,641),(945,640),(1361,648),(217,989),(596,988),(993,988),(1345,1000)],hand=(586,541),rr=(134,150),hip=[262,0,0,0,598,592,592,598,940,0,942,0])}
def figs(k):
    a=np.array(Image.open(D+f'/bat_{k}.png').convert('RGB'));w=a.min(2)>232;l,n=ni.label(w);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};bg=np.isin(l,list(e));f,m=ni.label(~bg);S=ni.find_objects(f);H,Wd=a.shape[:2];o=[None]*12
    for i,s in enumerate(S):
        q=(f[s]==i+1).sum()
        if q<5000:continue
        cx,cy=(s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2;j=int(cy//(H/3))*4+int(cx//(Wd/4));b=ni.binary_dilation(~(f==i+1),iterations=1)&(a.min(2)>120)|~(f==i+1);p=np.dstack([a,np.where(b,0,255).astype(np.uint8)]);assert o[j] is None,j;o[j]=p
    assert all(x is not None for x in o);return o
def shrink(p,Z):
    q=p.astype(np.float32);q[...,:3]*=q[...,3:]/255;w,h=round(p.shape[1]*Z),round(p.shape[0]*Z);c=np.dstack([np.array(Image.fromarray(q[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)]);al=np.clip(c[...,3],0,255);m=al>118;o=np.zeros((h,w,4),np.uint8);o[m,:3]=np.clip(c[m,:3]/al[m][:,None]*255,0,255);o[m,3]=255;return o
def build(k):
    A=ART[k];Z=A['Z'];G=figs(k)
    if k=='toma': # 走る3つのうち、1つだけ口があいている。となりの姿の、とじた口に合わせる
        g=lambda p,x,y,w,h:p[y:y+h,x:x+w];best=None;src=G[2];dst=G[1];T=g(src,1010,104,100,40).astype(int)
        for dy in range(-14,15):
            for dx in range(-400,-360):
                q=g(dst,1010+dx,104+dy,100,40).astype(int);d=abs(q-T).mean()
                if best is None or d<best[0]:best=(d,dx,dy)
        d,dx,dy=best;print('顔を重ねた時のずれ',round(d,1),dx,dy);x,y,w,h=1028,143,46,20;dst[y+dy:y+dy+h,x+dx:x+dx+w]=np.where(src[y:y+h,x:x+w,3:]>0,src[y:y+h,x:x+w],dst[y+dy:y+dy+h,x+dx:x+dx+w])
    B=[shrink(p,Z) for p in G]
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
    R=A['rr'];return dict(
     idle=[fr(0),fr(0,2),fr(0,4),fr(0,2)],
     run=[fr(2),fr(3,dy=-3),fr(1,dy=-9),fr(2,dy=-1),fr(3,dy=-4),fr(1,dy=-8)],
     atk=[fr(4),fr(4,3,dx=-5),fr(5,trail=(-52,84,R[0])),fr(6),fr(0,3,dx=6)],
     grd=[fr(8),fr(8,2)],hit=[fr(9)],down=[fr(11)],
     cast=[fr(7),fr(7,2)],push=[fr(0,6,dx=-6),fr(5,dx=4),fr(5,2)],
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
