# 全体版を1ファイルにする：node conv.js && python3 build.py
import os,json,base64,glob
D=os.path.dirname(os.path.abspath(__file__))+'/../year1';B=D+'/../battle2/';r=lambda f:open(f,encoding='utf-8').read();b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
s=r(B+'page.html');A=json.loads(r(B+'data.json'))
import re,sys
if re.search(r'(?<![\w(>])mid\s*[-+*/]',re.sub(r'//.*','',r(B+'cine.js'))):sys.exit('× cine.js：カメラの表で、mid を呼ばずに計算している（mid()-80 と書く）。背景が消える')
F={f'{p}_{e}':b64(f'{D}/../portrait2/faces/{p}_{e}.webp') for p in('toma','toma2','toma0','mio','moN','teB','gald','giN','giO','shion','aoi','elza','val','maou','shou','kyn') for e in 'nswdao' if os.path.exists(f'{D}/../portrait2/faces/{p}_{e}.webp')}
F.update({os.path.basename(f)[:-5]:b64(f) for f in glob.glob(f'{D}/../portrait2/faces/g_*.webp')}) # 汎用と、その手直し
G={os.path.basename(f)[:-5]:b64(f) for f in glob.glob(D+'/bg/*.webp')}
P=lambda f:r(D+'/'+f).split('if(typeof module')[0]+'\n'
# 規則と文は、戦闘のコードと名前がぶつからないよう、画面と同じかこいの中に入れる
Y=P('ui.js').replace('/*FACEJS*/',P('face.js')).replace('const Y=(()=>{','const Y=(()=>{\n'+f'const FACE={json.dumps(F)},BGS={json.dumps(G)};\n'+P('rule.js')+P('month.js')+P('story.js'),1)
U=D+'/../full/';J=lambda f:r(U+f).split('if(typeof module')[0]+'\n'
LK_=r(D+'/../links.js');LK_=LK_[LK_.index('const L=['):LK_.index('const nm=')]
Y+='\n'+r(U+'full.js').replace('const F=(()=>{','const F=(()=>{\nconst BGS=Y.api.BGS,SCN='+r(U+'scenes.json')+';\n'+LK_+J('years.js')+J('people.js')+J('who.js')+J('arrive.js')+J('gate.js')+J('select.js')+J('menu.js')+J('sand.js')+J('named.js')+J('april.js')+'const LOGO='+json.dumps(b64(U+'title/logo.webp'))+';\n'+J('title.js'),1)
for k,v in(('/*SIM*/',r(B+'sim.js').split("if(typeof module")[0]),('/*SOUND*/',r(B+'sound.js')),('/*MUSIC*/',r(B+'music.js')),('/*DATA*/',json.dumps(A)),('/*VIEW*/',r(B+'view.js')),('/*CINE*/',r(B+'cine.js')),('/*YEAR*/',Y)):s=s.replace(k,v)
s=s.replace('</style></head>',r(D+'/year.css')+r(U+'full.css')+'</style></head>').replace('<title>戦闘の試作2：すべては魔王のために</title>','<title>すべては魔王のために（試作）</title><meta name="claude:search" content="ドット絵の育成ゲームの試作。6人の主役から1人を選び、4年間を1年ずつ遊ぶ。毎月の行動、会話、3人の自動戦闘、ほかの人の年へのつながりがある。横向きの画面で遊ぶ。">')
open(D+'/../full/index.html','w',encoding='utf-8').write(s);print(len(s)//1024,'KB')
