# 描いた立ち絵と魔物を、../../index.html に埋めこむ。使い方: python3 dev/portrait/embed.py
import os,re,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__));subprocess.run([sys.executable,'export.py'],cwd=D,check=True)
p=os.path.join(D,'../../index.html');s=open(p,encoding='utf-8').read()
for name,f in (('FACES','faces.json'),('FOES','foes.json')):
    j=open(os.path.join(D,f)).read();s,n=re.subn(r'(\b'+name+r'=)\{.*?\}(?=;|,MIMG)',lambda m:m.group(1)+j,s,count=1,flags=re.S);assert n==1,name;os.remove(os.path.join(D,f))
open(p,'w',encoding='utf-8').write(s)
