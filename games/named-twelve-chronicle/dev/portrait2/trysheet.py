import json,io,base64,shutil,subprocess,os
from hibody import *
B='/home/claude/naosugi-ai-games/games/named-twelve-chronicle/dev/battle2';T='/tmp/hb';shutil.rmtree(T,ignore_errors=True);shutil.copytree(B,T)
P=poses('toma');fr=[];ix={}
for k in G['ORDER_']:ix[k]=[len(fr),len(P[k])];fr+=[fig('toma',q).a for q in P[k]]
n=len(fr);S=np.zeros((H*((n+5)//6),W*6,4),np.uint8)
for i,a in enumerate(fr):S[i//6*H:(i//6+1)*H,i%6*W:(i%6+1)*W]=a
im=Image.fromarray(S,'RGBA');b=io.BytesIO();im.quantize(255,method=2).save(b,'PNG',optimize=True);w=io.BytesIO();im.save(w,'WEBP',quality=90,method=6);print('PNG',len(b.getvalue())//1024,'WEBP',len(w.getvalue())//1024,'KB')
h=open(T+'/index.html').read();d=json.load(open(B+'/data.json'));old=d['B']['toma']['p'];assert h.count(old)==1
h=h.replace(old,base64.b64encode(b.getvalue()).decode())
a="x.drawImage(im,f%6*184,(f/6|0)*120,184,120,-92,-110,184,120)";assert h.count(a)==1
h=h.replace(a,"const q=im.width/1104;x.imageSmoothingEnabled=q>1;x.imageSmoothingQuality='high';x.drawImage(im,f%6*184*q,(f/6|0)*120*q,184*q,120*q,-92,-110,184,120);x.imageSmoothingEnabled=false");open(T+'/index.html','w').write(h)
