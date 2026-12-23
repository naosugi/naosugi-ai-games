# ドット絵の立ち絵を描く道具。形は点列（なめらかな曲線）で置き、面は色の段（ramp）だけで塗る。ぼかしは使わない
import numpy as np
from PIL import Image, ImageDraw
def hexc(h):
    h=h.lstrip('#');h=h if len(h)==6 else ''.join(c*2 for c in h);return tuple(int(h[i:i+2],16) for i in (0,2,4))
def spline(pts,closed=True,n=10):
    P=[np.array(p[:2],float) for p in pts];sharp=[len(p)>2 for p in pts];N=len(P);out=[]
    rng=range(N if closed else N-1)
    for i in rng:
        p1,p2=P[i],P[(i+1)%N];p0=P[(i-1)%N] if closed or i>0 else p1;p3=P[(i+2)%N] if closed or i+2<N else p2
        m1=(p2-p0)/2*(0 if sharp[i] else 1);m2=(p3-p1)/2*(0 if sharp[(i+1)%N] else 1)
        for k in range(n):
            t=k/n;t2=t*t;t3=t2*t
            out.append((2*t3-3*t2+1)*p1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2+(t3-t2)*m2)
    if not closed:out.append(P[-1])
    return [tuple(q) for q in out]
class Art:
    # 紙の外へ出る形は、端の手前へ縮めて入れる。端でまっすぐ切れた絵にしないため（下だけは、胸で切る）
    def fit(s,p):
        x,y=p;R=s.W-10
        if x>R:x=min(s.W-1.6,R+(x-R)*.46)
        elif x<9:x=max(1.4,9-(9-x)*.46)
        if y<7:y=max(1.4,7-(7-y)*.42)
        return x,y
    def __init__(s,W=96,H=104):s.W,s.H=W,H;s.a=np.zeros((H,W,4),np.uint8)
    def mask(s,pts,curve=True):
        # 4倍で塗って多数決にする。1ドットのがたつきが減る
        k=4;im=Image.new('L',(s.W*k,s.H*k),0);q=[s.fit(p) for p in (spline(pts) if curve else [p[:2] for p in pts])]
        ImageDraw.Draw(im).polygon([(x*k,y*k) for x,y in q],fill=1)
        m=np.array(im).reshape(s.H,k,s.W,k).sum((1,3));return m>=k*k/2
    def put(s,m,c):s.a[m]=(*hexc(c),255)
    def part(s,pts,ramp,shades=(),line=None,curve=True,inside=None,outer=True):
        m=s.mask(pts,curve) if not isinstance(pts,np.ndarray) else pts
        if inside is not None:m=m&inside
        if line and outer:
            e=np.zeros_like(m);e[1:]|=m[:-1];e[:-1]|=m[1:];e[:,1:]|=m[:,:-1];e[:,:-1]|=m[:,1:]
            s.put(e&~m,line)
        s.put(m,ramp[2] if len(ramp)>2 else ramp[0])
        for t,p in shades:
            q=s.mask(p) if not isinstance(p,np.ndarray) else p
            s.put(q&m,ramp[t] if isinstance(t,int) else t)
        return m
    def line(s,pts,c,curve=True,inside=None,w=1):
        q=[s.fit(p) for p in (spline(pts,False) if curve else [p[:2] for p in pts])]
        for i in range(len(q)-1):
            (x0,y0),(x1,y1)=q[i],q[i+1];n=int(max(abs(x1-x0),abs(y1-y0))*3)+1
            for k in range(n+1):
                x=int(x0+(x1-x0)*k/n);y=int(y0+(y1-y0)*k/n)
                for dy in range(w):
                    if 0<=x<s.W and 0<=y+dy<s.H and (inside is None or inside[y+dy,x]):s.a[y+dy,x]=(*hexc(c),255)
    def bmp(s,x,y,rows,pal,flip=False):
        for j,r in enumerate(rows):
            if flip:r=r[::-1]
            for i,ch in enumerate(r):
                if ch in pal and 0<=x+i<s.W and 0<=y+j<s.H:s.a[y+j,x+i]=(*hexc(pal[ch]),255)
    def img(s,k=1,bg=None):
        im=Image.fromarray(s.a,'RGBA')
        if bg:b=Image.new('RGBA',im.size,bg);b.alpha_composite(im);im=b
        return im.resize((s.W*k,s.H*k),Image.NEAREST)
