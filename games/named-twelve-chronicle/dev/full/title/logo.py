# 題字を1ピクセルずつ塗って作る：python3 logo.py → logo.webp（文字の形は Noto CJK。角は「毎年一本ふえる魔王の絵」から）
import numpy as np,cv2,math
from PIL import Image,ImageDraw,ImageFont
S='/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc';W,H=360,176
def glyph(t,size,x,y,sq=1.0):
    f=ImageFont.truetype(S,size,index=0);im=Image.new('L',(W,H));ImageDraw.Draw(im).text((x,y),t,font=f,fill=255);return np.array(im)>120
K=glyph('魔王',96,14,26);A=glyph('すべては',35,122,2)
B=glyph('の',38,208,98)|glyph('ため',38,244,92)|glyph('に',38,316,98)
# 角：「魔」の上の左右から、外へはねる
def poly(p):
    im=Image.new('L',(W*4,H*4));ImageDraw.Draw(im).polygon([(a*4,b*4) for a,b in p],fill=255);return np.array(im.resize((W,H),Image.BOX))>127
def horn(x0,y0,d,s=1): # 根もとは太く、外へふくらんでから、先が内へもどる
    L=[(0,0),(-7,-9),(-15,-20),(-18,-32),(-14,-46),(-7,-54)];R=[(17,0),(11,-10),(3,-18),(-3,-27),(-7,-38),(-7,-54)]
    from scipy.interpolate import CubicSpline
    f=lambda P:[tuple(q) for q in CubicSpline(np.linspace(0,1,len(P)),np.array(P,float))(np.linspace(0,1,24))]
    return poly([(x0+d*a*s,y0+b*s) for a,b in f(L)+f(R)[::-1]])
HN=horn(34,60,1)|horn(94,60,-1)
M=K|A|B|HN
E=lambda m,n:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))>0
sh=lambda m,dx,dy:cv2.warpAffine(m.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(W,H))>0
o=np.zeros((H,W,4),np.uint8)
def put(m,c):o[m]=(*c,255)
put(E(sh(M,0,4),9),(16,6,26));put(E(M,9),(16,6,26));put(E(M,5),(92,22,40)) # いちばん外の黒、その内の暗い赤
put(E(M,3),(34,8,24))
yy=np.mgrid[0:H,0:W][0]
def face(m,y0,y1,C):
    t=(yy-y0)/(y1-y0)
    for i,c in enumerate(C):put(m&(t>=i/len(C))&((t<(i+1)/len(C))|(i==len(C)-1)),c)
    put(m&(t<0),C[0]);put(m&~sh(m,0,1),(255,255,255) if C[0][0]>250 else tuple(min(255,v+50) for v in C[0]))
face(K,52,142,[(255,232,150),(255,196,84),(250,146,48),(228,84,42),(182,40,48)])
G=[(255,250,226),(255,238,190),(244,214,146),(218,176,104)];face(A,12,42,G);face(B,106,140,G)
face(HN,6,60,[(255,248,226),(238,214,170),(196,156,120),(138,92,88)])
ys,xs=np.where(o[...,3]>0);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];Image.fromarray(o).save('logo.webp',lossless=True,method=6);print(o.shape)
b=Image.new('RGB',(o.shape[1]*3,o.shape[0]*3),(60,40,80));q=Image.fromarray(o).resize(b.size,0);b.paste(q,(0,0),q);b.save('/tmp/s.png')
