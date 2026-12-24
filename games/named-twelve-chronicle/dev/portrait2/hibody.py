# 戦闘の全身を3倍の細かさで描く試し。骨組みと動きは body.py のまま、顔は採用した立ち絵を使う
import sys,math,re;sys.path[:0]=['/home/claude/work/art2','/home/claude/work/ai']
import numpy as np,cv2
import body as B0, parts
from face import Face,F as FF,K as BK
from PIL import Image
Q=3;L=(20,10,20);hexc=B0.hexc;W,H=B0.W_*Q,B0.H_*Q
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def sh(m,dx,dy):return cv2.warpAffine(m.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(W,H))>0
class HA:
    W,H=W,H
    def __init__(s,*k):s.a=np.zeros((H,W,4),np.uint8);s.fit=lambda p:p
    def pts(s,p,curve,closed=True):return np.array([[x*Q+1,y*Q+1] for x,y in (B0.spline(p,closed,8) if curve else [q[:2] for q in p])])
    def mask(s,p,curve=True):
        im=np.zeros((H,W),np.uint8);cv2.fillPoly(im,[np.round(s.pts(p,curve)*16).astype(np.int32)],1,shift=4);return im>0
    def put(s,m,c):s.a[m]=(*(hexc(c) if isinstance(c,str) else c),255)
    def part(s,p,ramp,shades=(),line=None,curve=True,inside=None,outer=True):
        m=s.mask(p,curve) if not isinstance(p,np.ndarray) else p
        if not isinstance(p,np.ndarray):m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,EL(5))>0 if m.sum()>300 else m # 角を少し丸める
        if line:s.put((cv2.dilate(m.astype(np.uint8),EL(5))>0)&~m,L)
        R=[c if c else ramp[-1] for c in ramp];b=R[2] if len(R)>2 else R[0];s.put(m,b)
        if len(R)==5:
            d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,3);t=min(8,max(3,d.max()*.55))
            for i,q in shades:
                if i==3:s.put(s.mask(q)&m&(d>2),R[3])
            for i,q in shades:
                if i==1:s.put(s.mask(q)&m,R[1])
            s.put(m&~sh(m,-t*.75,-t),R[1])                      # 右下のかげ
            i_=cv2.erode(m.astype(np.uint8),EL(3))>0
            s.put(i_&~sh(i_,t*.3,t*.42)&sh(m,-t,-t),R[3])        # 左上の光
            if d.max()>9:s.put(i_&~sh(i_,1,2)&sh(m,-t*2,-t),R[4])
        return m
    def line(s,p,c,curve=True,inside=None,w=1):
        q=np.round(s.pts(p,curve,False)*16).astype(np.int32);im=np.zeros((H,W),np.uint8);cv2.polylines(im,[q],False,1,max(2,round(w*Q*.8)),8,4);s.put(im>0,c)
    def bmp(s,x,y,rows,pal,flip=False):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch in pal:s.a[int((y+j)*Q):int((y+j+1)*Q),int((x+i)*Q):int((x+i+1)*Q)]=(*hexc(pal[ch]),255)
# 頭だけを残す形（立ち絵の座標）
KEEP={'toma':[(0,0),(354,0),(354,232),(300,236),(262,238),(247,262),(222,287),(196,300),(166,303),(136,295),(110,272),(92,246),(80,226),(60,190),(0,190)]}
def hurt(k):
    s=Face(k);s.nobrow();s.nomouth();s.noeyes()
    for i,(x0,y0,x1,y1) in enumerate(s.f['e']):
        g=1 if i==0 else -1;cx,cy=(x0+x1)/2,(y0+y1)/2;s.line([(cx-g*17,cy-14),(cx+g*13,cy+1),(cx-g*17,cy+14)],BK,6)
    s.brows(12,-2);s.mouth('bite');s.flat();return s.a
from face import make
CA={}
def headpic(k,f):
    if (k,f) in CA:return CA[k,f]
    a=hurt(k) if f in 'xy' else make(k,{'n':'n','k':'a','a':'g','o':'g'}.get(f,'n'));a=a.copy();h,w=a.shape[:2]
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(KEEP[k],np.int32)],1);a[m==0]=0
    e=cv2.erode(m,EL(11));edge=(m>0)&(e==0)&(a[...,3]>0)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);low=edge&(yy>236);a[low&(xx<264)]=(*L,255) # あごの線
    # 顔の中身を、進む向きへ少し寄せる（正面の絵を、ななめ前に見せる）
    cx,cy=164,205;g=np.exp(-(((xx-cx)/62)**2+((yy-cy)/60)**2)**1.6);a=cv2.remap(a,xx+20*g,yy,cv2.INTER_NEAREST)
    # 小さく出すと目が負けるので、目のまわりだけ広げる（立ち絵より大きめ）
    if EYE!=(1,1):
        mx,my=xx.copy(),yy.copy()
        for x0,y0,x1,y1 in FF[k]['e']:
            ex,ey=(x0+x1)/2-17,(y0+y1)/2+2;rx,ry=(x1-x0)/2+13,(y1-y0)/2+20;d=np.sqrt(((xx-ex)/rx)**2+((yy-ey)/ry)**2)
            t=np.clip((1.12-d)/.34,0,1);t=t*t*(3-2*t);mx-=(xx-ex)*(1-1/EYE[0])*t;my-=(yy-ey)*(1-1/EYE[1])*t
        a=cv2.remap(a,mx,my,cv2.INTER_LINEAR)
    CA[k,f]=a[:,::-1].copy();return CA[k,f]
HSZ=.445;EYE=(1.1,1.35)
def head(F,c,a,face,w,id='toma',*k,**o):
    p=headpic(id,face).astype(np.float32);h,wd=p.shape[:2];al=p[...,3:]/255;p[...,:3]*=al
    ax,ay=wd-168,205;M=cv2.getRotationMatrix2D((ax,ay),-a,HSZ);M[0,2]+=c[0]*Q+3-ax;M[1,2]+=c[1]*Q+6-ay
    # 縮める前にならして、線がちぎれないようにする
    p=cv2.GaussianBlur(p,(0,0),.72);r=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_LINEAR);m=r[...,3]>118;r[...,:3]=np.where(m[...,None],r[...,:3]/np.maximum(r[...,3:]/255,.01),0);A=F.A
    r=np.clip(r,0,255);bl=cv2.GaussianBlur(r[...,:3],(0,0),1);r[...,:3]=np.clip(r[...,:3]*1.7-bl*.7,0,255);A.a[m,:3]=r[m,:3].astype(np.uint8);A.a[m,3]=255
def contour(A):
    m=A.a[...,3]>0;A.put((cv2.dilate(m.astype(np.uint8),EL(3))>0)&~m,L)
src=open('/home/claude/work/art2/body.py').read();src=src[:src.index("if __name__==")]
src=src.replace("np.mgrid[0:H_,0:W_]","np.mgrid[0:H_*3,0:W_*3]/3").replace("center=(OX,OY-20),resample=0,translate=(g('fx',0),g('fy',0))","center=(OX*3,OY*3-60),resample=0,translate=(g('fx',0)*3,g('fy',0)*3)")
G={'__name__':'hi'};exec(src,G);G.update(Art=HA,head=head,contour=contour,L=L)
fig=G['fig'];poses=G['poses']
if __name__=='__main__':
    P=poses('toma');old=B0.poses('toma');S=Image.new('RGB',(6*330,2*340),'#8c7c9c')
    for i,(k,n) in enumerate([('idle',0),('run',0),('atk',1),('atk',2),('ult',1),('hit',0)]):
        for j,a in enumerate((B0.fig('toma',old[k][n]).a.repeat(3,0).repeat(3,1),fig('toma',P[k][n]).a)):
            im=Image.fromarray(a,'RGBA').crop((100,10,430,350));S.paste(im,(i*330,j*340),im)
    S.save('/tmp/z.png')
