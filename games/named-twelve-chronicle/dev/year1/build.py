# ステゴの1年目（遊べる試作）を1ファイルにする：python3 build.py
import os,json,base64,glob
D=os.path.dirname(os.path.abspath(__file__));B=D+'/../battle2/';r=lambda f:open(f,encoding='utf-8').read();b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
s=r(B+'page.html');A=json.loads(r(B+'data.json'))
for k in('giga','aoi','shion','maou','shou','dos','tat'):A['F'].pop(k,None);A['B'].pop(k,None) # この年に出ない人の絵は入れない
F={f'{p}_{e}':b64(f'{D}/../portrait2/faces/{p}_{e}.webp') for p in('toma','mio','moN','teB','gald','giN','giO','kyn') for e in 'nswdao' if os.path.exists(f'{D}/../portrait2/faces/{p}_{e}.webp')}
F.update({os.path.basename(f)[:-5]:b64(f) for f in glob.glob(f'{D}/../portrait2/faces/g_*.webp')}) # 汎用と、その手直し
G={os.path.basename(f)[:-5]:b64(f) for f in glob.glob(D+'/bg/*.webp')}
P=lambda f:r(D+'/'+f).split('if(typeof module')[0]+'\n'
# 規則と文は、戦闘のコードと名前がぶつからないよう、画面と同じかこいの中に入れる
Y=P('ui.js').replace('/*FACEJS*/',P('face.js')).replace('const Y=(()=>{','const Y=(()=>{\n'+f'const FACE={json.dumps(F)},BGS={json.dumps(G)};\n'+P('rule.js')+P('month.js')+P('story.js'),1)
for k,v in(('/*SIM*/',r(B+'sim.js').split("if(typeof module")[0]),('/*SOUND*/',r(B+'sound.js')),('/*MUSIC*/',r(B+'music.js')),('/*DATA*/',json.dumps(A)),('/*VIEW*/',r(B+'view.js')),('/*CINE*/',r(B+'cine.js')),('/*YEAR*/',Y)):s=s.replace(k,v)
s=s.replace('</style></head>',r(D+'/year.css')+'</style></head>').replace('<title>戦闘の試作2：すべては魔王のために</title>','<title>ステゴの一年目（試作）</title><meta name="claude:search" content="ドット絵の育成ゲームの試作。剣士ステゴの1年を、毎月4つの行動から1つ選んで進める。借金1100の返済と、11月の襲撃にそなえる。会話の場面と、横から見た3人の自動戦闘がある。横向きの画面で遊ぶ。">')
open(D+'/index.html','w',encoding='utf-8').write(s);print(len(s)//1024,'KB')
