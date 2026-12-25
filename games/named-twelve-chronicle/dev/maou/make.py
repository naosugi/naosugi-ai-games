# 持ち主の絵（body_src.png / face_src.png）から、魔王の立ち絵と戦いの動きを作る。python3 make.py
# 絵そのものは描きかえない。ドットの目にそろえて縮め、腕だけを切り分けて動かす
import numpy as np,cv2,json,base64,os
D=os.path.dirname(os.path.abspath(__file__))+'/'
def grid(f):
    im=cv2.imread(D+f);g=cv2.cvtColor(im,6).astype(int)
    def fit(e):
        best=(0,)
        for p in np.arange(5.5,9.5,.01):
            for o in np.arange(0,p,.5):
                i=np.round(np.arange(o,len(e)-1,p)).astype(int);i=i[i<len(e)];s=e[i].mean()+.5*(e[np.maximum(i-1,0)].mean())
                if s>best[0]:best=(s,p,o)
        return best[1:]
    ex=np.abs(np.diff(g,axis=1)).sum(0).astype(float);ey=np.abs(np.diff(g,axis=0)).sum(1).astype(float);px,ox=fit(ex);py,oy=fit(ey);print(f,'ドット',round(px,2),round(py,2))
    p=(px+py)/2
    X=np.arange(ox+1+px/2,im.shape[1]-1,px).astype(int);Y=np.arange(oy+1+py/2,im.shape[0]-1,py).astype(int)
    s=np.median(np.stack([im[np.ix_(np.clip(Y+a,0,im.shape[0]-1),np.clip(X+b,0,im.shape[1]-1))] for a in(-1,0,1) for b in(-1,0,1)]),0).astype(np.uint8)
    m=np.zeros((s.shape[0]+2,s.shape[1]+2),np.uint8);w=(s.min(2)>225).astype(np.uint8);h,wd=w.shape;ff=w.copy()
    q=cv2.copyMakeBorder(ff,1,1,1,1,cv2.BORDER_CONSTANT,value=1);cv2.floodFill(q,None,(0,0),2);bg=q[1:-1,1:-1]==2
    a=np.where(bg,0,255).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats((a>0).astype(np.uint8),connectivity=8);k=1+st[1:,4].argmax();a[lb!=k]=0
    r=np.dstack([s,a]);ys,xs=np.where(a>0);return r[ys.min():ys.max()+1,xs.min():xs.max()+1]
def clean(r):
    for _ in range(3):
        a=r[...,3]>0;e=a&~cv2.erode(a.astype(np.uint8),np.ones((3,3),np.uint8),borderValue=0).astype(bool);r[e&(r[...,:3].min(2)>75)]=0
    a=r[...,3]>0;e=a&~cv2.erode(a.astype(np.uint8),np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8),borderValue=1).astype(bool);l=r[...,:3].max(2)>60;r[e&l]=(20,8,12,255);return r
INK=(20,8,12,255)
def cut(b,poly):
    m=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(m,[np.array(poly,np.int32)],1);m=(m>0)&(b[...,3]>0);arm=b.copy();arm[~m]=0;return arm,m
def edge(r): # 切り口に線を引く
    a=(r[...,3]>0).astype(np.uint8);e=(a>0)&(cv2.erode(a,np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8),borderValue=1)==0);r=r.copy();r[e]=INK;return r
W,H=300,230;CX,FY=150,205 # 1コマの大きさと、足の位置（ドット）
def warp(im,M):return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_NEAREST,borderValue=(0,0,0,0))
def over(d,s):
    m=s[...,3]>0;d[m]=s[m]
def rot(c,a,sx=1,sy=1):
    a=np.deg2rad(a);A=np.array([[np.cos(a)*sx,-np.sin(a)*sy],[np.sin(a)*sx,np.cos(a)*sy]]);return np.hstack([A,(np.array(c)-A@np.array(c)).reshape(2,1)])
def T(M,N):return (np.vstack([M,[0,0,1]])@np.vstack([N,[0,0,1]]))[:2]
def main():
    b=clean(grid('body_src.png'));f=clean(grid('face_src.png'));h,w=b.shape[:2]
    L,ml=cut(b,[(0,62),(16,64),(30,68),(27,86),(24,95),(21,118),(0,118)]);R,mr=cut(b,[(w,62),(w-16,64),(w-30,70),(w-28,86),(w-24,95),(w-21,118),(w,118)])
    body=b.copy();body[ml|mr]=0;body=edge(body);L=edge(L);R=edge(R);B0=np.float64([[1,0,CX-w/2],[0,1,FY-h]]);jl=(CX-w/2+24,FY-h+72);jr=(CX+w/2-24,FY-h+72)
    def pose(al=0,ar=0,r=0,sx=1,sy=1,dx=0,dy=0,glow=0,front=0,shut=0):
        o=np.zeros((H,W,4),np.uint8);G=T(np.float64([[1,0,dx],[0,1,dy]]),rot((CX,FY),r,sx,sy));bd=body.copy()
        if glow: # 目が光る
            red=(bd[...,2]>150)&(bd[...,1]<70);bd[red]=(60,60,255,255) if glow==1 else (150,200,255,255)
        if shut:
            red=((bd[...,2]>150)&(bd[...,1]<70))|((bd[...,:3].min(2)>225)&(bd[...,3]>0));red[:30]=0;bd[red&(np.arange(h)[:,None]<62)]=(30,14,20,255)
        P=[(L,al,jl),(R,ar,jr)]
        if not front:
            for i,a,j in P:over(o,warp(i,T(G,T(rot(j,a),B0))))
        over(o,warp(bd,T(G,B0)))
        if front:
            for i,a,j in P:over(o,warp(i,T(G,T(rot(j,a),B0))))
        return o
    F={'wind':[pose(ar=-110,r=-8,glow=1,front=1),pose(ar=-122,r=-10,glow=1,front=1)],'slam':[pose(ar=-60,r=8,dx=10,front=1),pose(ar=-10,r=13,dx=14,front=1)],'idle':[pose(sy=1,front=1),pose(sx=1.01,sy=.985,al=3,ar=-3,front=1),pose(sx=1.02,sy=.97,al=5,ar=-5,front=1),pose(sx=1.01,sy=.985,al=3,ar=-3,front=1)],
     'run':[pose(r=q,al=a,ar=-a,dy=d,front=1) for q,a,d in((-4,14,0),(-2,6,-3),(0,0,-1),(4,-10,0),(2,-4,-3),(0,0,-1))],
     'atk':[pose(ar=-70,r=-6),pose(ar=-125,r=-10,glow=1,front=1),pose(ar=-90,r=4,dx=6,front=1),pose(ar=-25,r=13,dx=14,front=1,glow=1),pose(ar=10,r=8,dx=8,front=1)],
     'grd':[pose(al=35,ar=-35,sy=.95,front=1),pose(al=40,ar=-40,sy=.93,front=1)],'hit':[pose(r=-12,al=40,ar=-55,shut=1,dx=-6)],
     'cast':[pose(al=100,ar=-100,glow=1,front=1),pose(al=110,ar=-110,glow=2,front=1)],'push':[pose(al=60,ar=-60,sy=.92,sx=1.04),pose(al=20,ar=-60,r=10,dx=12,glow=1,front=1),pose(al=8,ar=-20,r=7,dx=8,front=1)],
     'ult':[pose(al=118,ar=-118,sy=1.04,glow=1,front=1),pose(al=128,ar=-128,sy=1.07,glow=2,front=1)],'stun':[pose(r=-6,al=10,ar=-10,shut=1,sy=.96,front=1),pose(r=6,al=10,ar=-10,shut=1,sy=.96,front=1)],'down':[pose(sy=.52,sx=1.22,al=28,ar=-28,shut=1,front=1)]}
    A=json.load(open(D+'../battle2/data.json'));gi={**A['B']['giga']['ix'],'wind':[0,2],'slam':[0,2]};ix={};fr=[];n=0
    for k,(s,c) in gi.items():
        v=F.get(k,F['idle']);ix[k]=[n,c];fr+=[v[min(i,len(v)-1)] for i in range(c)];n+=c
    Z=3;x=y=rh=0;rc=[];SW=2100;pl=[]
    for q in fr:
        ys,xs=np.where(q[...,3]>0);a,c,e,g=xs.min(),ys.min(),xs.max()+1,ys.max()+1;p=cv2.resize(q[c:g,a:e],None,fx=Z,fy=Z,interpolation=0);hh,ww=p.shape[:2]
        if x+ww>SW:x=0;y+=rh+2;rh=0
        rc.append([int(x),int(y),int(ww),int(hh),int(235-(CX-a)*Z),int(347-(FY-c)*Z)]);pl.append((x,y,p));x+=ww+2;rh=max(rh,hh)
    S=np.zeros((y+rh,SW,4),np.uint8)
    for a,c,p in pl:S[c:c+p.shape[0],a:a+p.shape[1]]=p
    from PIL import Image
    im=Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).quantize(64,method=2,dither=0);im.save(D+'sheet.png');[A['B'].pop(k,None) for k in('maou','dos','tat')];A['B']['maou']={'of':'shou','t':[52,40,84,4]};A['B']['dos']={'of':'shou','t':[96,60,70,0]};A['B']['tat']={'of':'shou','t':[74,82,96,4]}
    for k in('maou','dos','tat'):A['B'][k].update(ix=ix,r=rc)
    A['B']['shou']={'ix':ix,'p':base64.b64encode(open(D+'sheet.png','rb').read()).decode(),'r':rc};print('動き',len(fr),'コマ',os.path.getsize(D+'sheet.png')//1024,'KB')
    # 立ち絵：ほかの人と同じ 354×384 の枠。ひとまわり大きく見せる
    z=3;p=cv2.resize(f,None,fx=z,fy=z,interpolation=0);o=np.zeros((384,p.shape[1]+8,4),np.uint8);o[384-p.shape[0]:,4:4+p.shape[1]]=p;Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGRA2RGBA)).save(D+'../portrait2/faces/shou_n.webp',lossless=True)
    q=o.astype(float);m=(o[...,3]>0)&~((o[...,2]>150)&(o[...,1]<90))&~((o[...,2]>170)&(o[...,1]>150));l=(q[...,2]*.4+q[...,1]*.4+q[...,0]*.2)/95;d=o.copy()
    for c,v in((2,52),(1,40),(0,84)):d[...,c][m]=np.clip(v*l+(5 if c==0 else 4),0,255)[m]
    Image.fromarray(cv2.cvtColor(d,cv2.COLOR_BGRA2RGBA)).save(D+'../portrait2/faces/maou_n.webp',lossless=True)
    for k in('shou','maou'):A['F'][k]={'n':base64.b64encode(open(D+f'../portrait2/faces/{k}_n.webp','rb').read()).decode()}
    json.dump(A,open(D+'../battle2/data.json','w'))
    cols=[cv2.copyMakeBorder(q,0,0,0,0,cv2.BORDER_CONSTANT) for q in [F['idle'][0],F['run'][0],F['atk'][1],F['atk'][3],F['push'][1],F['ult'][1],F['hit'][0],F['stun'][0],F['down'][0]]];g=np.vstack([np.hstack(cols[i:i+3]) for i in(0,3,6)]);cv2.imwrite('/tmp/mpose.png',g)
main()
