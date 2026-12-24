# 10人×表情を、96:104 の枠にそろえて書き出す。戦闘用の data.json にも入れる
import sys,json,io,base64,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from face import *
O='/home/claude/work/ai/out';os.makedirs(O,exist_ok=True);NM=dict(toma='ステゴ',mio='トリケラ',moN='モサ',teB='テラノ',aoi='パラサ',shion='プテラ',gald='アンキロ',elza='ディプロ',val='オビラ',giN='ギガノ')
def fit(a):im=Image.fromarray(a,'RGBA');q=Image.new('RGBA',(354,384));q.paste(im,((354-im.width)//2,384-im.height));return q
tot=0
for k in F:
    for e in 'nsawdoqg':
        im=fit(make(k,e));p=f'{O}/{k}_{e}.webp';im.save(p,'WEBP',quality=88,method=6);tot+=os.path.getsize(p)
print('80枚の重さ',tot//1024,'KB')
B='/home/claude/naosugi-ai-games/games/named-twelve-chronicle/dev/battle2/data.json';d=json.load(open(B))
for k,(s,n,a) in dict(toma=('toma','n','a'),mio=('mio','q','n'),rin=('moN','n','a'),teB=('teB','n','g'),aoi=('aoi','n','q'),shion=('shion','n','a'),giga=('giN','n','g')).items():
    if k=='mio':n='w0'
    r=lambda e:base64.b64encode(open(f'{O}/{s}_{e}.webp','rb').read()).decode()
    if n=='w0': # トリケラのふだんの顔：口を閉じてほほえむ（戦闘中に口を開けたままにしない）
        x=Face('mio');x.nomouth();x.mouth('smile');x.flat();f=io.BytesIO();fit(x.a).save(f,'WEBP',quality=88);fit(x.a).save(f'{O}/mio_k.webp','WEBP',quality=88);N=base64.b64encode(f.getvalue()).decode()
    else:N=r(n)
    d['F'][k]=dict(n=N,a=r(a))
json.dump(d,open(B,'w'))
from PIL import ImageFont
f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',24,index=0);es=[('n','ふだん'),('s','笑う'),('a','本気'),('w','困る'),('d','落ちこむ'),('o','驚く'),('g','さけぶ')]
for nm,ks in(('16_表情_主役',['toma','mio','moN','teB','aoi','shion']),('17_表情_支える人とギガノ',['gald','elza','val','giN'])):
    S=Image.new('RGB',(120+len(es)*300,40+len(ks)*330),'#efe6d6');dr=ImageDraw.Draw(S)
    for i,(e,t) in enumerate(es):dr.text((120+i*300+110,4),t,font=f,fill='#2a2340')
    for j,k in enumerate(ks):
        dr.text((8,40+j*330+150),NM[k],font=f,fill='#2a2340')
        for i,(e,_) in enumerate(es):im=Image.open(f'{O}/{k}_{e}.webp').resize((292,317),Image.LANCZOS);S.paste(im,(124+i*300,44+j*330),im)
    S.save(f'/home/claude/work/list/{nm}.png')
