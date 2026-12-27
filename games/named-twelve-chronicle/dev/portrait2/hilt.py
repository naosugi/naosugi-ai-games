# ステゴの立ち絵の、背中の剣だけを替える：python3 hilt.py → faces/toma2_*.webp（協会の支給の剣：鉄の色の柄）と faces/toma0_*.webp（剣を持っていない）
# なぜ：持ち主 2026-12-27「剣を売っても戦闘時に剣があることが気になった」。話で剣を手ばなしたら、絵でも、父の剣（金の柄頭と、茶色の柄）が見えないようにする
# 戦いの絵は、色だけ ../full/full.js の swArt がその場で替える
from PIL import Image,ImageDraw
import colorsys,os
D=os.path.dirname(os.path.abspath(__file__))+'/faces/'
P=[(6,225),(44,207),(69,211),(71,244),(91,287),(88,296),(80,322),(80,352),(64,344),(6,255)]   # 柄のある所（顔のりんかく・マフラーに、かからない）
R=[(6,225),(44,207),(69,211),(71,244),(86,287),(79,296),(73,322),(73,346),(64,341),(6,255)]   # 消す時は、マフラーの黒いふちを残すので、少しせまい
def mask(s,p):m=Image.new('L',s,0);ImageDraw.Draw(m).polygon(p,fill=255);return m.load()
for e in'nswdao':
    a=Image.open(f'{D}toma_{e}.webp').convert('RGBA');W,H=a.size;q,z=mask(a.size,P),mask(a.size,R);b,c=a.copy(),a.copy();pb,pc=b.load(),c.load()
    for y in range(200,H):
        for x in range(100):
            if not q[x,y]:continue
            r,g,bl,al=pb[x,y];h,s,v=colorsys.rgb_to_hsv(r/255,g/255,bl/255);gold=h>.095 and v>.6;brown=.03<h<.2 and s>.35 and v>.16
            if brown and al>39:pb[x,y]=(int(150*v+20),int(158*v+22),int(172*v+22),al)if gold else(int(70*v+14),int(84*v+16),int(118*v+22),al);pc[x,y]=(0,0,0,0)
            if z[x,y]:pc[x,y]=(0,0,0,0)
    # 柄頭にかくれていた、髪のふちをつなぐ
    ImageDraw.Draw(c).line([(43,206),(56,211),(70,212)],fill=(8,4,12,255),width=5)
    for n,i in(('toma2',b),('toma0',c)):i.save(f'{D}{n}_{e}.webp',quality=92,method=6)
