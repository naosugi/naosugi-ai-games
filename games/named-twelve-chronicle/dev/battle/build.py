# 戦闘の試作を1ファイルにする：python3 build.py
import json,os,re
D=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=r('sim.js').split("if(typeof module")[0]
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(r('page.html').replace('/*SIM*/',s).replace('/*FX*/',r('fx.js')).replace('/*DATA*/',r('battle.json')[:-1]+',"B":'+r('bodies.json')+'}'))
