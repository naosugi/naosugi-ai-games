# 要らない「、」を消す道具（わけは script/README.md の「、」の決まり）。python3 ten.py [見るだけなら dry]
# 消すだけで、ほかの字は変えない。迷う所は残す
import re,sys,glob,os,functools
from janome.tokenizer import Tokenizer
T=Tokenizer();D=os.path.dirname(os.path.abspath(__file__))
HI=re.compile('[ぁ-んー]');KA=re.compile('[一-龥々〇0-9０-９]');KT=re.compile('[ァ-ヴー]')
END=re.compile(r'[。！？「」『』　\n…（）()【】<>\'"`*／：:{}\[\],;|→〔〕\\$]')
OPEN='だから でも だが なら では じゃあ そして それから それで すると しかし ただ けれど けど ところが つまり たとえば だって なのに それなら それに それでも だったら ああ あの ええ はい いえ いいえ いや ねえ おう おい さあ ほら よし まあ うん え あ お ふむ なあ やあ もし まず 次に'.split()
def run(l,r):
    n=0
    for c in reversed(l):
        if not HI.match(c):break
        n+=1
    for c in r:
        if not HI.match(c):break
        n+=1
    return n
@functools.lru_cache(None)
def toks(s):return [(t.surface,t.part_of_speech.split(','),t.infl_form) for t in T.tokenize(s)]
def kind(l,r,whole_l):
    """残す=3 句の切れ目=2 助詞など=1"""
    if not l or not r:return 3
    if whole_l.strip() in OPEN:return 3
    t=toks(l)[-1];p=t[1]
    if t[0]=='また':return 1
    if p[0]=='形容詞' and l[-1]=='く' and KA.match(r[0]) and len(r)<=8 and len(toks(l))<4:return 1
    if p[0]=='感動詞' or p[0]=='接続詞':return 3
    if p[0]=='名詞' and p[1]=='接尾' and p[2]=='助数詞' and toks(r)[0][1][0]=='動詞':return 1
    if re.search('[てで]$',l) and re.match('(よかっ|よい|いい|すむ|すん|いる|いた|ある|あった|おく|おい|くれ|もら|しま|みた|みる)',r) or re.search('[えけげせてねべめれ]ば$',l) and re.match('(いい|よい|よかっ)',r):return 0
    if (KA.match(l[-1]) and KA.match(r[0])) or (KT.match(l[-1]) and KT.match(r[0])):return 3
    if re.search('(について|によって|にとって|として)$',l) and HI.match(r[0]):return 3
    if p[0]=='助詞':
        if p[1]=='接続助詞':return 2
        if p[1] in('終助詞','並立助詞','副助詞／並立助詞／終助詞'):return 3 if p[1]!='副助詞／並立助詞／終助詞' else 2
        if t[0] in('と','や','とか','か') :return 1 if t[0]=='と' else 3
        if t[0]=='から' and len(toks(l))>1 and toks(l)[-2][1][0] in('動詞','助動詞','形容詞'):return 2
        if t[0]=='で' and len(toks(l))>1 and toks(l)[-2][1][0] in('動詞','助動詞','形容詞'):return 2
        return 1
    if p[0]=='副詞':return 1
    if p[0]=='名詞':
        q=toks(r)[0]
        if t[0] in('いつ','いま','どこ','だれ','なに') and KA.match(r[0]):return 1
        if p[1]=='接尾' and p[2]=='助数詞' and q[1][0]!='名詞':return 1
        if l[-1] in '時前後':return 2
        if t[0] in('とき','あと','ため','ところ','うち','まま','ほど','だけ','よう'):return 2
        return 3
    if p[0] in('動詞','形容詞','助動詞') and t[2]=='基本形' and toks(r)[0][1][0] in('名詞','連体詞'):return 2
    return 3 if p[0] in('動詞','形容詞','助動詞','接頭詞','連体詞','記号') else 2
def sent(s,pre=''):
    if '、' not in s:return s
    a=s.split('、');out=[a[0]];ks=[];n=len(s)
    for i in range(1,len(a)):
        l,r=a[i-1],a[i]
        if i==1 and pre in('」','』') and r and l in('は','が','を','に','も','で','へ','の','と','には','では','とは','だけが','まで','から'):ks.append(0);continue  # 「…」が、〜
        k=kind(l,r,l if i==1 else '-');h=run(l,r)
        # 句の切れ目は、文が短く、ひらがなも続かない時だけ消す
        if k==2 and n<=17 and h<9:k=0
        if k==2 and (len(l)<4 or len(r)<3) and h<7:k=0
        if k==1:k=3 if h>=(12 if n<=18 else 9) else 0
        # 「AはBに、CはDに」「〜すればAが、〜すればBが」のように、ならべて後ろで受ける時は残す
        vb=lambda c:any(t[1][0] in('動詞','助動詞','形容詞') for t in toks(c))
        if k==0 and i<len(a) and ((re.search('[ばら].*[がをにはも]$',l) and re.search('[えけげせてねべめれ]ば',l) and re.search('[えけげせてねべめれ]ば',r)) or (not vb(l) and 'は' in l[1:-1] and re.search('[にをでがと]$|から$|まで$',l) and 'は' in r[1:] and len(r)<12)):k=3
        ks.append(k)
    # 長くなりすぎる時は、まん中に近い「、」を1つもどす
    while 1:
        seg=[[0]]
        for i,k in enumerate(ks):
            if k:seg.append([i+1])
            else:seg[-1].append(i+1)
        bad=[g for g in seg if sum(len(a[j]) for j in g)>30 and len(g)>1]
        if not bad:break
        g=bad[0];tot=sum(len(a[j]) for j in g);best=None;c=0
        for j in g[:-1]:
            c+=len(a[j]);t=a[j];v=-abs(c-tot*.45)+(6 if t.endswith('は') else 0)+(8 if kind(a[j],a[j+1],'-')==2 else 0)+(-20 if min(c,tot-c)<6 else 0)
            if best is None or v>best[0]:best=(v,j)
        ks[best[1]]=3
    for i,k in enumerate(ks):out.append(('、' if k else '')+a[i+1])
    return ''.join(out)
def text(s):
    o='';i=0;p=''
    for m in END.finditer(s):o+=sent(s[i:m.start()],p)+m.group();i=m.end();p=m.group()
    return o+sent(s[i:],p)
def md(L):
    o=[]
    for l in L:
        if re.match(r'\s*- ',l) and '【効果】' not in l:
            m=re.match(r'(\s*- (?:（[^）]{1,40}）)?)(.*)',l,re.S);l=m[1]+re.sub(r'(印：[^　】]+)|([^印]+|印)',lambda q:q[1] or text(q[2]),m[2])
        elif l.startswith('## '):l=text(l)
        o.append(l)
    return o
KEY=set()  # 記録の名前（印）。台本の条件と照らし合わせるので、変えない
for f in glob.glob(D+'/../script/[0-9]*.md')+glob.glob(D+'/../script/old/1-stego-line.md'):
    s=open(f,encoding='utf-8').read()
    for p in(r'印：([^　】]+)',r'(?:した|しない)：([^）・]+)',r'^\s*- （([^）]{1,40})）'):KEY|={m[1] for m in re.finditer(p,s,re.M) if '、' in m[1]}
LK=open(D+'/links.js',encoding='utf-8').read();LK=LK[LK.index('const L=['):LK.index('const nm=')]
KEY|={m[1] for m in re.finditer(r"^\['[^']+',\d+,'([^']+)'",LK,re.M) if '、' in m[1]}  # 人助けの記録の名前（2027-01-01 ここを守り忘れ、ほかの年へのつながりが切れた）
KR=re.compile("('(?:"+'|'.join(map(re.escape,sorted(KEY)))+")')")
def js(L):
    o=[];C=False
    for l in L:
        q=re.split(r'(/\*.*?\*/|(?<![:\'"/])//(?!\.test).*$)',l);r=''
        for x in q:r+=x if x.startswith('//') or x.startswith('/*') else ''.join(y if i%2 else text(y) for i,y in enumerate(KR.split(x)))
        o.append(r)
    return o
if __name__=='__main__':
    dry='dry' in sys.argv;tb=ta=0
    F=[(f,md) for f in sorted(glob.glob(D+'/../script/[0-9]*.md')) if 'plan' not in f]+[(D+'/'+f,js) for f in ('year1/story.js','year1/rule.js','year1/month.js','year1/ui.js','full/april.js','full/full.js','full/title.js','full/years.js','full/who.js','full/people.js','full/sand.js','full/arrive.js','full/named.js','full/duel.js','full/night.js','full/select.js','full/menu.js','full/career.js','full/gate.js','links.js','battle2/sim.js','battle2/view.js','battle2/cine.js','battle2/page.html')]
    log=open('/tmp/ten.txt','w')
    for f,g in F:
        L=open(f,encoding='utf-8').read().split('\n');N=g(L);b=sum(l.count('、') for l in L);a=sum(l.count('、') for l in N);tb+=b;ta+=a
        print(os.path.basename(f),b,'→',a)
        for x,y in zip(L,N):
            assert x.replace('、','')==y.replace('、','')
            if x!=y:log.write(os.path.basename(f)+'\t'+x[:600]+'\n\t'+y[:600]+'\n')
        if not dry:open(f,'w',encoding='utf-8').write('\n'.join(N))
    print(tb,'→',ta)
