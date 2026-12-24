# 戦闘の全身（味方6人・ギガノ・魔物5種）を描いて、戦闘の data.json に入れる
import json,io,base64
from hibody import *
B='/home/claude/naosugi-ai-games/games/named-twelve-chronicle/dev/battle2/data.json';D=json.load(open(B));tot=0
def pack(id,fn,P,ks):
    global tot
    fr=[];ix={}
    for k in ks:
        if k in P:ix[k]=[len(fr),len(P[k])];fr+=[fn(q).a for q in P[k]]
    old=D['B'][id]['ix'];assert {k:v for k,v in ix.items()}==old,(id,ix,old)
    # 余白を切って詰める（そのままだと、広げた時のメモリがスマホには大きすぎる）。R＝[紙の中の横,縦,幅,高さ,コマの中の横,縦]
    R=[];x=y=rowh=0;MW=1600
    cr=[]
    for a in fr:ys,xs=np.where(a[...,3]>0);cr.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    pos=[None]*len(fr)
    for i in sorted(range(len(fr)),key=lambda i:-(cr[i][3]-cr[i][1])):
        x0,y0,x1,y1=cr[i];w,h=x1-x0,y1-y0
        if x+w+2>MW:x=0;y+=rowh+2;rowh=0
        pos[i]=(x,y);x+=w+2;rowh=max(rowh,h)
    S=np.zeros((y+rowh,MW,4),np.uint8)
    for a,(x0,y0,x1,y1),(x,y) in zip(fr,cr,pos):S[y:y+y1-y0,x:x+x1-x0]=a[y0:y1,x0:x1];R.append([int(v) for v in(x,y,x1-x0,y1-y0,x0,y0)])
    S[S[...,3]==0]=0;b=io.BytesIO();Image.fromarray(S,'RGBA').quantize(255,method=2).save(b,'PNG',optimize=True);D['B'][id].update(p=base64.b64encode(b.getvalue()).decode(),r=R);tot+=len(b.getvalue())//1024;print(id,S.shape[:2])
for k in('toma','mio','rin','teB','aoi','shion','giga'):pack(k,lambda q,k=k:fig(k,q),poses(k),G['ORDER_'])
for k,(f,P) in MON.items():pack(k,f,P,['idle','run','atk','wind','slam','hit','stun','down','throw'])
json.dump(D,open(B,'w'));print('合計',tot,'KB')
