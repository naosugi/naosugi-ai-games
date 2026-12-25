# 顔をかくした協会員（だれでもない人）の立ち絵。襲撃の日のモサが、頭巾を取るまではこれで出る。
# 青い髪・笠など、モサと分かる物は描かない。小さく描いて3倍にし、ほかの立ち絵のドットの大きさにそろえる
import os,numpy as np,cv2
from PIL import Image
W,H=118,128;K=(12,9,14);A=np.zeros((H,W,4),np.uint8)
def m(p,c=1):
    q=np.array(p,np.float32)
    if c: # 角を丸める
        for _ in range(3):q=np.stack([q*.75+np.roll(q,-1,0)*.25,q*.25+np.roll(q,-1,0)*.75],1).reshape(-1,2)
    z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.round(q).astype(np.int32)],1);return z>0
def put(k,c):A[k]=(*c,255)
def sh(k,dx,dy):return cv2.warpAffine(k.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(W,H))>0
def shape(p,C,c=1,sd=5,o=1): # C＝かげ・地・光
    k=m(p,c)
    if o:put((cv2.dilate(k.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))>0)&~k,K)
    put(k,C[1]);put(k&~sh(k,-sd,-sd),C[0]);e=k&~sh(k,2,3);put(e&sh(k,-14,-6),C[2]);return k
N=[(26,28,48),(46,50,80),(80,88,128)];G=[(150,96,16),(238,178,40),(255,226,120)];M=[(58,62,84),(92,98,124),(130,138,164)]
line=lambda p,c,w=1:cv2.polylines(A,[np.array(p,np.int32)],False,(*c,255),w)
# 肩のマント
shape([(4,132),(8,108),(24,94),(48,86),(72,86),(95,94),(111,108),(115,132)],N,sd=6)
line([(12,122),(34,115),(59,119),(84,115),(107,122)],(220,224,240),2)
# 頭巾
hood=shape([(59,6),(80,10),(97,28),(102,54),(98,80),(84,98),(59,104),(35,98),(21,80),(16,54),(22,28),(39,10)],N,sd=6)
for p in([(59,10),(50,18),(44,28)],[(78,16),(84,26),(87,36)],[(27,36),(24,52),(26,68)]):line(p,N[0],1)
# 顔の穴：中は暗く、目だけが見える
face=shape([(59,26),(76,30),(86,46),(86,66),(77,84),(59,92),(42,84),(33,66),(33,46),(43,30)],[(20,16,30),(34,26,44),(34,26,44)],sd=4)
skin=m([(38,50),(82,50),(84,68),(36,68)],0)&face;put(skin,(150,104,92));put(skin&(np.mgrid[0:H,0:W][0]<56),(104,68,72))
# 口をかくす布
cl=shape([(33,64),(46,68),(59,65),(73,68),(87,64),(84,80),(73,92),(59,97),(46,92),(36,80)],M,sd=4);line([(42,78),(58,82),(76,78)],M[0],1);line([(46,86),(59,89),(72,86)],M[0],1)
# 目：だれか分からない、細い目
for x,g in((48,1),(71,-1)):
    cv2.rectangle(A,(x-6,58),(x+6,61),(235,232,240,255),-1);cv2.rectangle(A,(x-1,58),(x+2,62),(*K,255),-1);line([(x-7,57),(x+7,57)],K,2)
# 協会の印（黒と金のひし形）
def dia(cx,cy,r,c):put(m([(cx,cy-r*1.35),(cx+r,cy),(cx,cy+r*1.35),(cx-r,cy)],0),c)
dia(59,111,10,K);dia(59,111,8,G[1]);dia(59,111,5,K);line([(60,106),(58,111),(61,111),(59,116)],G[2],1)
# 右下がりに、ふちの光
im=Image.fromarray(A).resize((W*3,H*3),0);o=os.path.dirname(os.path.abspath(__file__))+'/faces/kyn_n.webp';im.save(o,lossless=True);print(im.size,os.path.getsize(o))
