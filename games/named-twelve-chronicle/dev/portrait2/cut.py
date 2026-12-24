# もらった立ち絵を1人ずつに切り、背景を抜く
import sys,pickle;sys.path.insert(0,'/home/claude/work/art2')
from cast4 import *
import cast_town
from collections import deque
A=np.asarray(Image.open('/home/claude/work/ai/portrait_v1.png').convert('RGB')).astype(int);H,W=A.shape[:2]
P=['toma','mio','moN','teB','aoi','shion','gald','elza','val','giN'];out={};al={}
for i,k in enumerate(P):
    c=A[round(i//5*H/2):round((i//5+1)*H/2),round(i%5*W/5):round((i%5+1)*W/5)];wh=c.min(2)>228;ys,xs=np.where(c.min(2)<200);X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    c=c[Y0:Y1,X0:X1];wh=wh[Y0:Y1,X0:X1];h,w=wh.shape;o=Image.fromarray(draw(k,'n').a[...,3]);g=np.asarray(o.crop(o.getbbox()).resize((w,h),0))==0
    seen=np.zeros((h,w),bool);bg=np.zeros((h,w),bool)
    for sy in range(h):
        for sx in range(w):
            if wh[sy,sx] and not seen[sy,sx]:
                Q=deque([(sy,sx)]);seen[sy,sx]=1;R=[]
                while Q:
                    y,x=Q.popleft();R.append((y,x))
                    for a,b in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0<=a<h and 0<=b<w and wh[a,b] and not seen[a,b]:seen[a,b]=1;Q.append((a,b))
                r=np.array(R)
                if len(R)>20 and g[r[:,0],r[:,1]].mean()>.6:bg[r[:,0],r[:,1]]=1
    e=bg.copy();lum=c.sum(2)
    for _ in range(9 if k=='aoi' else 4):
        n=np.zeros_like(e);n[1:]|=e[:-1];n[:-1]|=e[1:];n[:,1:]|=e[:,:-1];n[:,:-1]|=e[:,1:];e|=n&((lum>200) if _<4 else (c.min(2)>205))
    out[k]=np.dstack([c,np.where(e,0,255)]).astype(np.uint8);al[k]=(o.getbbox(),w,h)
pickle.dump((out,al),open('cut.pkl','wb'))
if __name__=='__main__':
    S=Image.new('RGB',(5*390,2*400),'#5a7a9a')
    for i,k in enumerate(P):im=Image.fromarray(out[k],'RGBA');S.paste(im,(i%5*390+20,(i//5+1)*400-im.height),im)
    S.save('/tmp/z.png');T=Image.new('RGB',(5*400,2*470));d=ImageDraw.Draw(T)
    for i,k in enumerate(P):
        im=Image.fromarray(out[k][...,:3]);h=im.height;b=(60,130,260,330) ;f=im.crop(b).resize((400,400),0);x,y=i%5*400,i//5*470+20;T.paste(f,(x,y));d.text((x+4,y-16),k,fill='#fff')
        for t in range(0,200,20):d.line([(x+t*2,y),(x+t*2,y+(8 if t%100 else 400))],fill='#f0f');d.line([(x,y+t*2),(x+(8 if t%100 else 400),y+t*2)],fill='#f0f');d.text((x+t*2+1,y+402),str(b[0]+t),fill='#ff0');d.text((x+10,y+t*2-5),str(b[1]+t),fill='#f0f')
    T.save('/tmp/z1.png')
