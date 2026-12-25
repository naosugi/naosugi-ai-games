# ギガノの立ち絵を、黒髪ロング・角は左（画面で見て左）だけに描きかえる（持ち主の希望 2026-12-25）
import pickle,numpy as np,cv2,sys
sys.path[:0]=['/home/claude/work/art2']
from body import spline
D=pickle.load(open('cut.pkl','rb'));P=D[0];src=P.get('giN0',P['giN']).copy();P['giN0']=src.copy();h,w=src.shape[:2]
L,SH,BS,HI,SP=(20,10,20),(25,25,38),(43,44,64),(78,88,128),(140,158,212)
S=4;big=lambda:np.zeros((h*S,w*S),np.uint8)
def mask(p,curve=True):
    q=np.array(spline(p,True,10) if curve else p);m=big();cv2.fillPoly(m,[np.round(q*S).astype(np.int32)],255);return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)>127
def line(p,t):
    q=np.array(spline(p,False,14));m=big();n=len(q)
    for i in range(n-1):
        k=i/(n-1);cv2.line(m,tuple(int(v) for v in np.round(q[i]*S)),tuple(int(v) for v in np.round(q[i+1]*S)),255,max(1,round(t*S*(.35+1.3*np.sin(np.pi*min(1,k*.9+.1))**.7)/1.4)))
    return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)>127
a=src[...,:3].astype(int);g=(a[...,1]>a[...,0]+18)&(a[...,1]>a[...,2]+8)&(src[...,3]>0);g[296:,:]=0
brow=np.zeros((h,w),bool);brow[138:184,93:248]=1;brow&=(a[...,0]<62)&(a[...,1]>26)&(a[...,1]<88)&(a[...,1]-a[...,2]>28)&(a[...,2]<34);np.save('giN_brow.npy',brow)
hair=g&~brow;new=src.copy();lum=a.sum(2)
new[hair&(lum<118),:3]=SH;new[hair&(lum>=118),:3]=BS;new[hair&(lum>=215),:3]=HI;new[brow,:3]=(30,24,40)
q=(hair&(lum>=95)).astype(np.uint8);q=cv2.medianBlur(q*255,7)>0;new[hair,:3]=np.where(q[hair][:,None],BS,SH)
K=lambda p:mask(p,False)
keep=K([(70,128),(72,114),(98,99),(150,92),(200,94),(240,101),(268,116),(272,132),(272,178),(264,206),(250,224),(242,234),(234,252),(206,287),(170,298),(138,291),(108,264),(94,237),(84,224),(68,206),(62,186),(68,172)])
horn=K([(30,30),(33,8),(62,2),(96,20),(122,46),(140,74),(150,98),(98,103),(90,86),(68,62),(46,46)])
cape=K([(0,367),(0,280),(12,245),(30,222),(76,212),(84,236),(102,272),(122,287),(145,289),(195,289),(225,281),(246,250),(264,216),(300,222),(320,240),(334,285),(338,367)])
hor=horn&~(hair) # 角に残った髪の色は、新しい髪に任せる
# 頭の形：てっぺんと横に、はねた毛を残す（荒っぽさは、もとの絵から引きつぐ）
def soft(p): # 角（かど）を残しながら、間をなめらかな曲線でつなぐ。とがらせる点は (x,y,1)
    o=[];n=len(p);k=[i for i,q in enumerate(p) if len(q)>2]
    for a,b in zip(k,k[1:]+[k[0]+n]):o+=list(spline([p[i%n][:2] for i in range(a,b+1)],False,10))[:-1] if b-a>1 else [p[a][:2]]
    return mask(o,False)
crown=soft([(66,136,1),(50,112),(48,88),(28,74,1),(50,72),(62,46),(84,32),(90,13,1),(112,21),(140,16),(152,8,1),(170,15),(196,15),(222,8,1),(230,22),(256,33),(276,50),(306,62,1),(289,76),(293,96),(290,116),(272,136,1),(168,120)])
LK=[(74,118,1),(48,104),(40,136),(35,172),(16,196,1),(33,206),(28,244),(18,282),(1,306,1),(20,306),(17,330),(10,354,1),(30,336),(36,362,1),(46,326),(55,298),(72,266),(86,238),(82,210),(74,170)]
RK=[(266,118,1),(290,104),(298,138),(303,176),(323,200,1),(305,210),(311,246),(321,284),(337,306,1),(319,310),(321,332),(329,354,1),(309,338),(303,362,1),(293,328),(284,300),(268,268),(254,240),(258,212),(266,170)]
lk,rk=soft(LK),soft(RK)
# うしろ髪：首の両わきのすき間をうめる
back=mask([(80,200),(258,200),(250,262),(222,292),(118,292),(88,262)],False)
out=np.zeros_like(src)
def put(m,c):out[m,:3]=c;out[m,3]=255
def paste(m):
    q=m&(src[...,3]>0);out[q]=new[q]
E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
dil=lambda m,n:cv2.dilate(m.astype(np.uint8),E(n))>0
def shade(m,d):
    put(m,BS);s=lambda dx,dy:cv2.warpAffine(m.astype(np.uint8),np.float32([[1,0,dx],[0,1,dy]]),(w,h))>0
    put(m&~s(-d,-d*.5),SH)
put(dil(crown|lk|rk,15),L);put(back,SH);paste(cape&~hair);put(dil(lk|rk,9),L)
put(crown,BS);put(crown&~cv2.warpAffine(crown.astype(np.uint8),np.float32([[1,0,-22],[0,1,-4]]),(w,h)).astype(bool),SH)
shade(lk,13);shade(rk,17)
put(crown&(dil(lk|rk,3)),BS)
# つや（輪の形）と、毛の流れ
for p in([(98,62),(110,44),(134,32),(146,34),(128,46),(114,62),(104,72)],[(158,28),(196,30),(206,38),(186,37),(166,37)],[(222,40),(242,52),(252,68),(240,62),(228,52)],[(46,150),(54,146),(52,190),(44,222),(42,196)],[(40,246),(48,240),(44,276),(34,300),(34,272)],[(284,160),(290,156),(296,196),(294,216),(288,196)]):put(mask(p)&(crown|lk|rk),HI)
for p in([(112,46),(134,35),(140,37),(120,49)],[(168,31),(194,33),(188,35)],[(47,156),(50,156),(48,184),(45,190)]):put(mask(p)&(crown|lk),SP)
for p,t in(([(165,8),(150,40),(146,90)],3.2),([(176,8),(200,40),(210,92)],3.2),([(150,10),(112,48),(98,96)],2.8),([(192,10),(242,50),(258,104)],2.8),([(60,120),(54,180),(44,240),(32,296),(24,330)],3),([(72,190),(66,236),(50,284),(42,322)],2.6),([(278,120),(284,180),(294,240),(306,296),(314,330)],3),([(266,190),(272,236),(288,284),(296,322)],2.6),([(44,150),(38,210),(30,250)],2),([(293,150),(300,210),(308,250)],2)):put(line(p,t)&(crown|lk|rk),L)
paste(keep);paste(hor)
# もみあげ・耳のうしろの、もとの輪郭を新しい髪となじませる
np.save('giN_head.npy',dil(crown|lk|rk,13)|keep|hor);P['giN']=out;pickle.dump(D,open('cut.pkl','wb'))
from PIL import Image
b=Image.new('RGB',(w*3+40+w*3,h*3),'#5a7a9a')
for i,q in enumerate((src,out)):im=Image.fromarray(q,'RGBA').resize((w*3,h*3),0);b.paste(im,(i*(w*3+40),0),im)
b.resize((b.width//2,b.height//2)).save('/tmp/z.png')
