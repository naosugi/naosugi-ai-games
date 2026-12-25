from PIL import Image,ImageDraw,ImageFilter
import random,math
R=random.Random(7);W,H=422,238
f=Image.open('year1/bg/field.webp').convert('RGB').resize((W,H))
o=Image.new('RGB',(W,H));p=o.load();q=f.load()
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
hz=0
for y in range(H):
  for x in range(W):
    r,g,b=q[x,y];sky=b>200 and b>r and y<150 or (r>235 and g>235) and y<120 or (r>240 and y<90)
    if sky or y<118:
      t=min(1,y/150)+ (B[y%4][x%4]/16-.5)*.06;p[x,y]=(int(18+50*t),int(12+22*t),int(48+44*t))
    else: 
      l=(r+g+b)/3;p[x,y]=(int(l*.24+10),int(l*.22+6),int(l*.42+22))
d=ImageDraw.Draw(o)
for i in range(120):
  x,y=R.randrange(W),R.randrange(110);c=R.choice([(200,190,255),(140,120,200),(255,240,220)]);d.point((x,y),c)
# 裂け目：縦に割れた形。ふちが明るく、中は暗い
def lens(cx,y0,y1,w,j,seed):
  r=random.Random(seed);L=[];Q=[];n=16
  for i in range(n+1):
    t=i/n;y=y0+(y1-y0)*t;a=w*math.sin(math.pi*min(1,max(0,t)))**.8;L.append((cx-a+r.uniform(-j,j)+6*math.sin(t*5),y));Q.append((cx+a+r.uniform(-j,j)+6*math.sin(t*5),y))
  return L+Q[::-1]
g=Image.new('RGB',(W,H));gd=ImageDraw.Draw(g);A=lens(236,-14,140,30,4,3);gd.polygon(A,fill=(190,60,255));g=g.filter(ImageFilter.GaussianBlur(16))
from PIL import ImageChops
o=ImageChops.add(o,g);o=ImageChops.add(o,g.point(lambda v:v//2));d=ImageDraw.Draw(o)
d.polygon(A,fill=(255,236,255));d.polygon(lens(236,-10,134,25,4,3),fill=(208,96,255));d.polygon(lens(236,-6,128,20,4,3),fill=(70,14,96));d.polygon(lens(236,0,120,13,4,3),fill=(14,2,26))
for k in range(9):
  x,y=236+R.choice([-1,1])*24,R.randrange(8,110)
  for s in range(4):
    nx,ny=x+R.uniform(4,14)*(1 if x>236 else -1),y+R.uniform(-9,9);d.line((x,y,nx,ny),fill=(224,140,255) if s<2 else (140,70,190));x,y=nx,ny
for i in range(26):
  x,y=236+R.uniform(-60,60),R.uniform(20,150);d.rectangle((x,y,x+R.choice([1,2]),y+R.choice([1,2])),fill=(230,150,255))
o.save('year1/bg/rift.webp',lossless=True);o.resize((W*3,H*3),0).save('/tmp/rift.png')
# 戦闘用：裂け目だけ
G_=Image.new('RGB',(W,H));G_=ImageChops.add(G_,g);G_=ImageChops.add(G_,g.point(lambda v:v//2));d=ImageDraw.Draw(G_)
d.polygon(A,fill=(255,236,255));d.polygon(lens(236,-10,134,25,4,3),fill=(208,96,255));d.polygon(lens(236,-6,128,20,4,3),fill=(70,14,96));d.polygon(lens(236,0,120,13,4,3),fill=(10,2,20))
G_.crop((136,0,336,170)).save('year1/bg/riftfx.webp',lossless=True)
