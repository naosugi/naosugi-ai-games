# 新しい戦闘の試作を1ファイルにする：python3 build.py
import os
D=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=r('page.html')
for k,v in(('/*SIM*/',r('sim.js').split("if(typeof module")[0]),('/*SOUND*/',r('sound.js')),('/*MUSIC*/',r('music.js')),('/*DATA*/',r('data.json')),('/*VIEW*/',r('view.js')),('/*CINE*/',r('cine.js'))):s=s.replace(k,v)
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(s)
