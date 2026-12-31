// 新しい戦闘のルール（画面なしでも動く）。ふつうの攻撃は3人とも自動。遊ぶ人は、気合いを使う技と、ねらう敵を選ぶ。
// 遊びの芯：詠唱中のモサを、だれの技でどう守るか。気合い（技のゲージ）は3人で1つを分け合う。長さの単位は、画面の高さ340を1画面とした点
const SK={ // c=気合い, h=効き目が出る秒, d=動きの長さ
 guard:{n:'受ける',nm:'竜鱗・絶対不動陣',c:1,h:.05,d:.4,col:'#ff9a3a',r:'守る',d1:'3秒、仲間への攻撃を、テラノが全部引き受ける。受けるダメージは8割へる。大きい攻撃を受けると、強く反撃する'},
 hold:{n:'寸止め',nm:'置いとけ',c:2,h:.16,d:.5,col:'#ffe066',r:'止める',d1:'いちばん危ない敵1体に飛びこみ、大技を止める。3秒動けなくし、その間はダメージが1.5倍'},
 dragon:{n:'一撃',nm:'終焉竜牙・真魔王断',ult:1,c:8,col:'#ff8a2e',r:'攻める',d1:'敵1体に、いちばん大きなダメージ。遠くへ吹き飛ばす'},
 snipe:{n:'狙う',nm:'本日の目玉',c:2,h:.24,d:.6,col:'#ff8ab0',r:'止める',d1:'ためている敵を遠くから射ぬき、大技を止める。ダメージも大きい'},
 feed:{n:'差入れ',nm:'お代は見てのお帰り',c:2,h:.22,d:.5,col:'#7cf0a0',r:'回復',d1:'みんなを少しずつ、6秒かけて回復する'},
 shower:{n:'矢の雨',nm:'さあさあ、ご注目！',ult:1,c:7,col:'#ff8ab0',r:'攻める',d1:'敵みんなに矢の雨。すぐに出て、大技のためも全部止める'},
 bolt:{n:'雷',nm:'ただの静電気です',c:2,cast:1.3,d:.5,col:'#b0a0ff',r:'攻める',d1:'1.3秒の短い詠唱。敵1体に大ダメージ'},
 gust:{n:'風',nm:'追い風、ということで',c:3,cast:2.1,d:.6,col:'#6ae8e0',r:'はなす',d1:'2.1秒の詠唱。敵みんなを画面のはしまで吹き飛ばす。長い詠唱の時間を作れる'},
 zenrei:{n:'大魔法',nm:'前例なし',ult:1,c:9,cast:6.5,col:'#c890ff',r:'攻める',d1:'6.5秒の、いちばん長い詠唱。敵みんなに、いちばん強い魔法。とぎれても、使った気合いの6割がもどる'},
 maou:{nm:'すべては魔王のために',col:'#ffb03a'},
 maai:{n:'飛ばす',nm:'すべては間合いのために',c:2,h:.16,d:.5,col:'#6ae8e0',r:'はなす',d1:'近くの敵を遠くへ吹き飛ばし、戻ってくるまでの数秒をかせぐ。大技のためも止める'},
 cover:{n:'かばう',nm:'前に立て',c:1,h:.05,d:.4,col:'#6ab4ff',r:'守る',d1:'4秒、仲間への攻撃を、ステゴが全部引き受ける。仲間は無傷で、詠唱もとぎれない。ステゴが受けるダメージも6割へり、この間は倒れない'},
 okari:{n:'一撃',nm:'お借りします',ult:1,c:7,col:'#ffd34a',r:'攻める',d1:'仲間の力を借りて、敵1体に大ダメージ。立っている仲間が多いほど強い。遠くへ吹き飛ばす'},
 smoke:{n:'煙玉',nm:'煙に巻く',c:1,h:.22,d:.5,col:'#c0a8ff',r:'弱める',d1:'敵みんなを8秒、攻撃を半分に、足も半分の速さにする'},
 candy:{n:'回復',nm:'当店特製・元気の飴',c:2,h:.22,d:.5,col:'#7cf0a0',r:'回復',d1:'いちばん弱った仲間を、すぐに半分まで回復'},
 makasete:{n:'全快',nm:'まかせて！',ult:1,c:6,col:'#7cf0a0',r:'回復',d1:'全員の体力を、全部回復する。倒れた仲間も起きる'},
 fire:{n:'火',nm:'火気使用届',c:3,cast:2.6,d:.6,col:'#ff8a3a',r:'攻める',d1:'2.6秒の詠唱。敵みんなを火柱で焼く'},
 bell:{n:'止める',nm:'おしまいの鐘',c:3,cast:3,d:.6,col:'#ffe08a',r:'止める',d1:'3秒の詠唱。敵みんなを4秒止める。その間はダメージが1.5倍。大技のためも止める'},
 twelve:{n:'十二枚',nm:'十二枚つづり',ult:1,c:8,cast:4.5,col:'#ff9a7a',r:'攻める',d1:'4.5秒の詠唱。12枚そろうと、敵みんなに特大ダメージ。とぎれても、書けた枚数は飛び、残りは気合いに戻る'}};
const UD={
 toma:{n:'ステゴ',hp:340,atk:10,rg:150,v:125,sk:['okari','maai','cover'],sw:1,ch:[{d:.3,h:.1,m:1},{d:.3,h:.1,m:1.1},{d:.75,h:.18,m:2.4,up:300,dn:1}]},
 mio:{n:'トリケラ',hp:240,atk:8,rg:330,v:115,back:190,sk:['makasete','smoke','candy'],bow:1,ch:[{d:.34,h:.16,m:1},{d:.34,h:.16,m:1},{d:1.05,h:.24,m:.9,x3:1,dn:1}]},
 rin:{n:'モサ',hp:210,atk:9,rg:370,v:105,back:280,sk:['twelve','fire','bell'],ch:[{d:.36,h:.16,m:1},{d:.36,h:.16,m:1},{d:1.1,h:.26,m:2.5,up:240,dn:1}]},
 teB:{n:'テラノ',hp:360,atk:12,rg:160,v:120,sk:['dragon','guard','hold'],sw:1,ch:[{d:.34,h:.13,m:1},{d:.34,h:.13,m:1.1},{d:.82,h:.22,m:2.7,up:320,dn:1}]},
 aoi:{n:'パラサ',hp:250,atk:9,rg:340,v:115,back:190,sk:['shower','snipe','feed'],bow:1,ch:[{d:.34,h:.16,m:1},{d:.34,h:.16,m:1},{d:1.05,h:.24,m:.9,x3:1,dn:1}]},
 shion:{n:'プテラ',hp:220,atk:9,rg:370,v:105,back:280,sk:['zenrei','bolt','gust'],ch:[{d:.36,h:.16,m:1},{d:.36,h:.16,m:1},{d:1.1,h:.26,m:2.5,up:240,dn:1}]},
 goblin:{n:'養殖ゴブリン',hp:760,atk:18,rg:128,v:80,iv:1.5,big:{n:'飛びかかり',w:.75,m:3,cd:6},thr:{n:'石投げ',w:.85,m:1.7,cd:5,thr:1}},
 orc:{n:'養殖オーク',hp:2900,atk:26,rg:150,v:42,iv:2,hv:1,big:{n:'たたきつけ',w:1.05,m:3,cd:5}},
 mage:{n:'はぐれ魔導士',hp:1200,atk:20,rg:420,v:40,iv:2.2,big:{n:'黒い火',w:1.4,m:2.2,cd:9,all:1}},
 slime:{n:'養殖スライム',hp:680,atk:13,rg:124,v:48,iv:1.8,big:{n:'体当たり',w:.7,m:2.4,cd:7}},
 hound:{n:'養殖オオカミ',hp:840,atk:16,rg:150,v:125,iv:1.5,big:{n:'かみつき',w:.65,m:2.6,cd:7},thr:{n:'遠ぼえ',w:.9,m:1.5,cd:5,thr:1,roar:1}},
 giga:{n:'ギガノ',hp:6200,atk:21,rg:150,v:58,iv:2.1,hv:1,boss:1,big:{n:'すべては間合いのために',w:.8,m:1.8,cd:7.5,sweep:1}}};
// 魔王の一族（持ち主の絵と案 2026-12-25）。shou＝茶色の戦士（先に来て、魔王とまちがえられる。弱い）、maou＝暗い色の魔法使い（本物の魔王）、dos・tat＝魔王のお供の戦士（tat は「かばう」を使う）
UD.shou={...UD.giga,n:'魔王',hp:7200,atk:23,v:46,rg:198,big:{n:'地ならし',w:1,m:1.8,cd:7.5,sweep:1}};
UD.maou={...UD.giga,n:'本当の魔王',hp:5200,atk:21,v:44,rg:390,iv:3,big:{n:'ゴロゴロ',w:1.5,m:3.2,cd:5,goro:1}};
UD.dos={n:'よみがえった戦士',hp:2700,atk:21,rg:170,v:58,iv:2.2,hv:1,big:{n:'ぶちかまし',w:.95,m:2.8,cd:8}};
UD.tat={n:'お供の盾',hp:2900,atk:15,rg:170,v:52,iv:2.8,hv:1,big:{n:'ぶちかまし',w:.95,m:2.2,cd:11}};
// 人の相手（絵は portrait2/extra.py）と、空から来た敵。強さは元の魔物と同じ（年ごとの調整は years.js）
for(const[k,b,n,o]of[['ban','goblin','山賊'],['yoj','goblin','用心棒'],['mac','slime','怒った町の人'],['mab','slime','怒った町の人'],['gald','orc','アンキロ',{v:70}],['aro','orc','師匠アロ',{v:80}],['etoma','orc','ステゴ',{v:90}],['eteB','orc','テラノ',{v:85}],['elza','mage','ディプロ',{bow:1,big:{n:'ねらいうち',w:1.4,m:.95,cd:9,aim:1}} /* 当たるようになった分、威力を下げて、4年目の一対一の難しさを前とそろえた。思い出の戦いでは、もとの強さ */],['val','mage','オビラ',{big:{n:'光の判決',w:1.4,m:2.2,cd:9,all:1}}],['kai','orc','本物の怪物'],['kam','mage','空の魔術師'],['kag','goblin','空の魔物'],['kah','hound','空の獣'],['sho','orc','異界の将'],['kyo','orc','虚ろの巨兵'],['kon','orc','魔王の近衛']])UD[k]={...UD[b],n,...o};
for(const k of['ban','yoj'])UD[k].thr={...UD.goblin.thr,n:'石投げ'};
for(const k of['mac','mab'])UD[k].big={...UD.slime.big,n:'ふりおろし'};for(const k of['gald','aro','etoma','eteB'])UD[k].big={...UD.orc.big,n:{gald:'大岩割り',aro:'置いとけ',etoma:'大ぶり',eteB:'竜牙'}[k]};
// 思い出の戦い（full/april.js。持ち主 2026-12-31）だけの相手。四〇七番＝先生の前に立つ大きな魔物（倒さない。体力がなくなると、すわって眠る）。q＋名前＝選ばなかった自分たち
UD.n407={...UD.orc,n:'四〇七番',v:52,big:{...UD.orc.big,n:'のしかかり'}};
for(const[k,n,rg,v,big]of[['toma','ステゴ',150,90,{n:'お借りします',w:1,m:2.2,cd:7,sweep:1}],['mio','トリケラ',400,60,{n:'ねらいうち',w:1.2,m:1.9,cd:7,aim:1}],['rin','モサ',420,45,{n:'火気使用届',w:1.6,m:1.7,cd:9,all:1}],['teB','テラノ',150,85,{n:'終焉竜牙',w:1.1,m:2.6,cd:7}],['aoi','パラサ',400,60,{n:'流星',w:1.3,m:1.9,cd:7,aim:1}],['shion','プテラ',420,45,{n:'追い風',w:1.5,m:1.6,cd:9,all:1}]])UD['q'+k]={n:'夢の'+n,hp:UD[k].hp,atk:18,rg,v,iv:1.9,bow:UD[k].bow,pz:UD[k].bow?1:rg>200?2:3,big};
const SKYK={kag:1,kah:1,kam:1,sho:1,kyo:1,kon:1,shou:1,maou:1,dos:1,tat:1}; // 空から来た敵
const KIN={shou:1,maou:1,dos:1,tat:1},SONG_={n:'いやしのうた',w:3,cd:6,song:1};
const ULT={dragon:{m:3.1,hits:[2.05,2.3]},shower:{m:3.1,hits:[...Array(16)].map((_,i)=>1.5+i*.07)},zenrei:{m:3.7,hits:[2.2,2.4,2.6,2.95]},okari:{m:2.9,hits:[1.75,2.12]},makasete:{m:2.7,hits:[1.6]},maou:{m:3.1,hits:[1.95]},twelve:{m:3.6,hits:[...Array(12)].map((_,i)=>1.5+i*.1).concat(2.95)}};
const FIGHTS={trio:{t:'養殖魔物の群れ',w:[['goblin','goblin'],['orc','goblin','mage']]},giga:{t:'ギガノ',w:[['giga','slime','hound']]},third:{t:'3年目の3人',u:['teB','aoi','shion'],w:[['hound','goblin'],['orc','slime','mage']]}};let WAVES=FIGHTS.trio.w;
// 強さの配分：きずの主役は詠唱（全体の約6割）。ふつうの攻撃は、気合いをためて詠唱の時間をかせぐ役
const NAT=.5,SPELL=1.8,SPULT=1.35;
// 間合い：「はなす」技で、敵が戻るまでの数秒（＝詠唱1回ぶん）をかせげるように、足はおそく、吹き飛びは遠く。飛ぶ距離は およそ kb÷6
// 近くで戦う人も、ふだんは GAP だけ離れて立ち、攻撃の瞬間だけ踏みこむ（剣も体も敵に重なって見えたため）
const GAP={goblin:122,slime:118,orc:144,hound:144,giga:144,shou:176,maou:370,dos:158,tat:158,mage:122},REACH=88,REACHF={goblin:98,slime:98,orc:112,hound:124,giga:108,shou:120,dos:112,tat:112};
// 戦う場所の右端。味方も敵も ERX まで。杖や弓の敵が、その外で止まると、味方が届かず棒立ちになる（持ち主の指摘 2026-12-30）
const ERX=980,DASH=235,ENTER=430,OPEN=1.5; // かけよる速さ、敵が登場する時の速さ、止めた敵へのきずの倍率
// 気合い：3人で1つ、10マス。小さい技を何度も使うか、ためて必殺技を使うか、を選ばせる
// ふやし方：時間ではゆっくり。敵の大技を「見切る・止める・守る」と、まとめてふえる＝うまく守った人が、大きな技を使える
const KI=10,FLASH=.45,KT=.27,KP=2,KS=1,KG=1.5;const gain=v=>{G.ki=Math.min(KI,G.ki+v);emit('gain',{v})}; // FLASH=見切れる長さ（ためが終わる前の秒）
let G=null;const EV=[];
// 1年目からのステゴの「身についた事」：b=丈夫さ a=攻撃 t=速さ の段（0〜6。3・6・10・15・22・30で1つずつ。15から先は 2026-12-28 に足した：3つとも4年目の夏までにそろって、そのあと力が40まで伸びても、何も起きなかった）。数字だけでなく、動きが変わるようにする（持ち主 2026-12-25「ステータスが戦闘に影響している感じがしない」）
const TR=k=>G.tr?G.tr[k]:0,HR_=()=>G.hr||'toma',isH=u=>u.id===HR_(),/* 仲間も、その人の年で育てた追加効果と速さが出る（持ち主 2026-12-30「主要キャラ以外のステータスが反映されていない」） */MT=(u,k)=>isH(u)?TR(k):u.tr?u.tr[k]:0,qOf=u=>isH(u)?G.q||1:u.q||1,TG=k=>Math.max(TR(k),...G.u.filter(u=>!u.s&&!u.dead).map(u=>MT(u,k))),FL=()=>FLASH+(TG('t')>=1?.2:0);const emit=(k,o={})=>EV.push({k,...o});
const mk=(id,s,x)=>({id,s,d:UD[id],x,y:0,vx:0,vy:0,hp:UD[id].hp,mx:UD[id].hp,st:'idle',t:0,cd:.4+Math.random()*.8,n:0,ch:.35,g:60,stun:0,frz:0,weak:0,bk:0,bkT:0,big:null,bcd:1.8+Math.random()*1.5,dead:0,buf:null,ln:0});
// giga2＝再戦。「そして」を使うのは、ここだけ（最初の対決では、隙を見せるだけ）
// o.y＝1年目の試作（dev/year1）から呼ぶ時。人・敵・強さ・使える技を渡す
function start(o={}){if(o.y)FIGHTS.year={t:o.y,u:o.u,w:o.w};const re=o.f==='giga2',f=o.y?'year':re?'giga':o.f||'trio';WAVES=FIGHTS[f].w;G={f,re,t:0,u:(FIGHTS[f].u||['toma','mio','rin']).map((k,i)=>mk(k,0,290-i*80)),c:0,ki:5,cb:0,cbT:0,mx:0,sh:0,w:-1,wT:.2,pj:[],over:0,cine:null,auto:0,par:0,duo:0,mul:o.mul||1,late:[]};if(o.y){Object.assign(G,{y:o.y,em:o.em||1,zk:o.zk,ea:o.ea||1,sky:o.sky||0,lock:o.lock,kt:o.kt||1,ct:o.ct||1,q:o.q||1,tr:o.tr,dz:10,tut:o.tut,fn:o.fn,hr:o.hr,yr:o.yr,mute:o.mute,hd:o.hd,dx:o.dx,cvm:o.cvm,nk:o.nk,re:!!o.re,add:o.add,push:o.push,pn:0});G.bn=o.u2?o.u2.map((k,i)=>mk(k,0,60-i*40)):null;G.sc=6;for(const u of[...G.u,...G.bn||[]]){const q=o.mod(u.id);u.hp=u.mx=Math.round(u.mx*q.hp);u.d={...u.d,atk:u.d.atk*q.atk,n:q.n||u.d.n};if(q.tr&&!isH(u)){u.tr=q.tr;u.q=q.q}}}if(TG('t')>=3)G.ki=8;if(o.ki)G.ki+=o.ki;EV.length=0;return G}
// 組がえ（4年目の6人の戦い）：控えの3人と、まとめて入れかわる。飛びこんで、近くの敵を押し返す。控えは少しずつ回復する。前の3人が全員倒れたら、待ち時間なしで代わる
const RELAY=12,relayOK=()=>G.bn&&!G.cine&&!G.over&&G.sc<=0&&G.bn.some(u=>!u.dead);
function relay(force){if(!G||!G.bn||G.cine||G.over||!force&&!relayOK())return 0;const X=Math.max(...al(0).map(u=>u.x),200),O=G.u.filter(u=>!u.s),N=G.bn;for(const u of O){u.ca=u.buf=u.big=null;u.gd=u.rg_=0;if(!u.dead)u.st='idle'}N.forEach((u,i)=>{u.x=cl(X-60-i*70,50,700);u.y=0;u.vx=u.vy=0;u.dn=0;u.t=0;u.cd=.2+i*.2;u.st=u.dead?'down':'idle'});G.bn=O;G.u=[...N,...G.u.filter(u=>u.s)];G.c=0;G.sh=0;G.sc=RELAY;G.tg=null;const h=N.find(u=>!u.dead);for(const f of foes(N[0]))if(f.x-X<300){brk(f,1);hurt(f,h,h.d.atk*3,{kb:1100,up:180,big:1,brk:1,call:1})}gain(2);emit('relay',{u:h});return 1}
const foes=u=>G.u.filter(f=>f.s!==u.s&&!f.dead),al=s=>G.u.filter(u=>u.s===s&&!u.dead),me=()=>G.u[G.c],cl=(v,a,b)=>v<a?a:v>b?b:v,caster=()=>G.u.find(u=>!u.s&&!u.dead&&u.ca);
// ねらう敵：遊ぶ人が選んだ敵を、遠くから攻撃する人と、1体に当てる技がねらう。剣の人のふつうの攻撃は、いちばん近い敵
function tgt(u,pick){const F=foes(u);if(!u.s&&(pick||u.d.rg>200)&&G.tg&&!G.tg.dead)return G.tg;return F.sort((p,q)=>Math.abs(p.x-u.x)-Math.abs(q.x-u.x))[0]}
function later(t,f){G.late.push({t,f})}
const cvOf=id=>id==='maou'?'tat':G.cvm&&G.cvm[id];const keeper=()=>G.u.find(q=>!q.s&&!q.dead&&(q.gd>0||G.sh>0&&q.d.sk.includes('cover')));
function hurt(to,by,dmg,o={}){if(to.dead)return;if(!to.s&&to.dn>0&&!o.all)return; // 倒れている味方は、ねらわれない
 const mine=!to.s?0:1;// 守っている間は、守る人が仲間のぶんを全部引き受ける（仲間は無傷、詠唱も続く）。まとめて来る攻撃（grp）は、守る人が自分のぶんだけ受ける
 if(!mine){const g=o.grp?o.kp:keeper();if(g&&!g.dead&&g!==to){emit('safe',{u:to,g});if(o.grp)return;to=g}}{const cg=to.s&&!G.cine&&cvOf(to.id);if(cg){const g=al(1).find(q=>q!==to&&q.id===cg&&q.cv>0&&!(q.stun>0)&&!(q.frz>0)&&!(q.dn>0));if(g){if(!(g.cvT>G.t)){g.cvT=G.t+.5;emit('ecov',{u:to,g})}to=g;dmg*=.6}}}
 // 置いとけ：かまえている間に剣が届くと、止めて、打ち返す。飛ばす・止める・見切るなら、くずせる
 if(mine&&to.big&&to.big.stc&&by&&!by.s&&by.d.sw&&!o.brk&&!G.cine){if(!(to.ctT>G.t)){to.ctT=G.t+1.1;emit('oitoke',{u:to,to:by});const b=by;later(.1,()=>hurt(b,to,to.d.atk*1.5,{big:1,kb:170,up:130,kp:keeper()}))}return}
 if(to.s&&o.nat)dmg*=NAT; // 「受ける」の間は、ねらいを引きつける
if(mine&&to.dn>0&&o.nat)return; // 倒れている敵に、ふつうの攻撃は当たらない
 const H_=isH(to)&&!to.s,B_=to.s?0:MT(to,'b'),firm=to.d.sw&&B_>=4&&!G.cine; // どっしり
 if(o.big&&to.d.bow&&B_>=4&&G.dgW!==G.w&&!G.cine){G.dgW=G.w;emit('dodge',{u:to});return} // 身がる：群れが来るたびに一度
 if(mine&&by&&!by.s&&MT(by,'a')>=4){if(by.d.bow&&to.big)dmg*=1.6;if(MT(by,'a')>=6&&to.hp<to.mx*.3){dmg*=1.5;o={...o,fin:1}}} // ねらい目、とどめ
 if(mine&&by&&!by.s&&G.sky&&G.sky[by.id]&&SKYK[to.id])dmg*=G.sky[by.id]; // 黒い砂の武器
 if(mine&&G.cine&&G.cine.rp)dmg*=G.cine.rp;
 if(to.ca&&!to.d.sw&&!to.d.bow&&B_>=4)dmg*=.5; // 動じない
 // ダメージの合計に入れるのは、遊ぶ人が指示した技だけ（自動の攻撃まで出すと、ずっと数字が出てうるさい）
 const gk=!mine&&o.big?(to.gd>0?'guard':G.sh>0?'cover':0):0;
 const own=mine&&by&&(o.call||by.call>0&&!o.nat||G.cine);
 if(!mine){dmg*=G.mul?1/G.mul:1;if(by&&by.weak>0)dmg*=.5;if(G.sh>0)dmg*=.4;else if(to.gp>0&&!(to.gd>0))dmg*=.7;if(to.gd>0){dmg*=.2;if(o.big&&by&&!by.d.boss){emit('counter',{u:to,to:by});brk(by,1.5,1);const b=by;later(.08,()=>hurt(b,to,to.d.atk*6.5,{kb:240,up:240,big:1,brk:1,call:1}))}}
  if(to.ca&&o.big&&!(G.sh>0)&&!(to.gd>0)&&!(MT(to,'b')>=1&&!G.cbk&&(G.cbk=1))){const a=to.ca;to.ca=null;to.st='hit';to.t=0;const n=a.k==='twelve'?Math.floor((1-a.t/a.m)*12):0;emit('caBreak',{u:to,n});
   if(a.k==='zenrei')G.ki=Math.min(KI,G.ki+5);else if(a.k==='twelve'){G.ki=Math.min(KI,G.ki+SK.twelve.c*(12-n)/12);for(let i=0;i<n;i++)later(.12+i*.07,()=>{const F=al(1);if(F.length){const f=F[i%F.length];emit('slip',{u:to,to:f,i});later(.16,()=>hurt(f,to,to.d.atk*SPULT*7,{call:1}))}})}else G.ki=Math.min(KI,G.ki+1.5)}} // 書けた枚数だけ飛び、残りは気合いに戻る。ふつうの詠唱は、気合いが1つ戻る // 大きい攻撃を受けると、詠唱がとぎれる（かばっている間は、とぎれない）
 if(to.stun>0||to.frz>0)dmg*=to.tired?1.6:to.frz>0||to.opn>0?OPEN:1.25;const raw=dmg*(.93+Math.random()*.14);dmg=Math.max(1,G.dz?raw:Math.round(raw));to.hp-=dmg;if(!mine&&(G.sh>0||to.gd>0))to.hp=Math.max(1,to.hp);if(own){G.cb+=dmg;G.cbT=.7;G.cbN=(G.cbN||0)+1;G.mx=Math.max(G.mx,G.cb)}
 emit('hit',{u:to,by,v:Math.round(dmg*(G.dz||1)),o,gk});if(gk){emit('block',{u:to,by,gk,ult:G.cine?1:0});if(G.t>(G.gT||0)){G.gT=G.t+.6;gain(KG)}}else if(!mine&&G.cine)emit('direct',{u:to});
 // 浮かせ続けられるのは7回まで（それを超えると、しばらくのけぞらない）。仲間の軽い攻撃では、のけぞらない
 const arm=mine&&!o.brk&&(to.big||to.jg>=5||(by!==me()&&!o.up)||(to.d.hv&&!o.up&&!o.big));
 if(!mine&&(to.st==='skill'||to.ca))0;else if(mine&&!arm){to.jg=(to.jg||0)+1;to.jT=1.9;to.st='hit';to.t=0}else if(!mine&&!gk&&!firm&&(to!==me()||o.big)){to.st='hit';to.t=0}
 const hv=to.d.hv?.45:1;if(arm)0;else if(o.kb)to.vx=o.kb*(to.s?1:-1)*hv*(gk?.3:firm?.08:1);if(firm&&o.big&&!gk)emit('firm',{u:to});if(arm||gk||firm)0;else if(o.up){to.vy=-o.up*hv;to.y=Math.min(to.y,-1)}else if(to.y<-4)to.vy=Math.min(to.vy,-110);
 if(to.id==='maou'&&!G.rage)to.hp=Math.max(to.hp,to.mx*.4); // 後半（立て、剣よ）を見せる前に、一撃で倒れない（持ち主 2026-12-31「一撃で倒せたりしちゃいませんか」。お供を先に倒すと、力40のモサの一撃は、体力の51%）
 if(to.id==='shou'&&!to.shown)to.hp=Math.max(to.hp,to.mx*.3); // 派手な大技を、一度は見せてから倒れる
 if(to.hp<=0&&H_&&TR('b')>=2&&!G.gut){const x=TR('b')>=6;G.gut=1;to.hp=Math.round(to.mx*(x?.6:.35));emit('gut',{u:to,x});if(x)later(.12,()=>{for(const f of foes(to))if(f.x-to.x<340){brk(f,1,1);hurt(f,to,to.d.atk*2.5,{kb:1100,up:180,big:1,brk:1,call:1})}})} // 不屈
 if(to.hp<=0&&!to.s&&!H_&&B_>=2&&!to.gut){const x=B_>=6;to.gut=1;to.hp=Math.round(to.mx*(x?.6:.35));emit('gut',{u:to,x})} // 仲間の、ふんばり
 if(to.hp<=0&&!to.s&&!H_&&TG('b')>=5&&!G.sv){const h=G.u.find(q=>!q.s&&q!==to&&!q.dead&&MT(q,'b')>=5);if(h){G.sv=1;to.hp=Math.round(to.mx*.3);emit('save',{u:to,g:h})}} // 仲間が倒れる時、一度だけ
 if(to.hp<=0){to.hp=0;to.dead=1;to.big=to.ca=null;to.st='down';to.t=0;to.vy=-260;to.y=Math.min(to.y,-1);to.vx=to.s?230:-120;if(to.id==='n407'){to.vx=0;to.vy=0;to.y=0}emit(to.id==='n407'?'sleep':'die',{u:to});if(mine&&by&&!by.s&&MT(by,'a')>=5)gain(1);if(to.s&&!al(1).length&&to.id!=='n407')emit('last',{u:to,final:G.w>=WAVES.length-1})}}
function brk(f,s,q){if(f.big&&!f.big.hard){const re=f.big.re;emit('shat',{u:f,b:f.big});f.big=null;f.bcd=f.d.big.cd;f.stun=Math.max(f.stun,s);if(re){f.stun=7;f.tired=1;f.st='hit';emit('open',{u:f})}if(!q){emit('stop',{u:f});gain(KS)}return 1}}
// ---- 指示 ----
function busy(u){return u.dead||u.ca||u.dn>0||u.st==='hit'&&u.t<.22||u.st==='atk'&&u.t<u.d.ch[u.n].h+.05||u.st==='skill'&&u.t<SK[u.sk].h+.1}
const wide=t=>t.id==='shou'||t.id==='maou'?40:KIN[t.id]?22:0; // 体の大きい敵とは、そのぶん離れて戦う
function attack(u){const t=tgt(u);if(!t)return;const a=Math.abs(t.x-u.x);if(a>u.d.rg+wide(t)+(u.d.rg>200?0:20))return;u.lg=u.d.rg>200?0:cl(a-REACH,0,64);u.n=(u.st==='atk'||u.lt>0)&&u.ok?(u.n+1)%3:0;u.ok=u.d.rg>200;u.st='atk';u.t=0;u.hit=0;u.to=t;u.lt=u.n===2?0:.75;emit('swing',{u,n:u.n})}
// 技の指示。だれの技でも出せる。3人で1つの気合いを使う
// 自分の小さい技が、3回に1回、気合いなしで出る（速さ15）
const freeSk=(u,s)=>!s.ult&&!u.s&&MT(u,'t')>=4&&(G.frN||0)%3===2;
function skill(i,u=me()){if(G.over||G.cine||u.dead||u.ca||u.dn>0)return 0;const k=u.d.sk[i],s=SK[k];if(G.push&&(G.pn>=G.push||near_(u)>PUSHX)){emit('far',{u});return 0}if(G.lock&&!G.lock.includes(k))return 0; /* まだ覚えていない技 */
 // 見切り：敵が光っている間に、剣の人の技を合わせる。この間は、気合いがなくても出せる
 const p=u.d.sw&&!s.ult?foes(u).filter(f=>f.big&&!f.big.hard&&f.big.t<=FL()).sort((a,b)=>a.big.t-b.big.t)[0]:0;
 const fr=!p&&freeSk(u,s);if(!p&&!fr&&G.ki<s.c){emit('no',{ki:1,u});return 0}if(busy(u)&&!p){u.buf=i;return 1}
 if(!p&&!fr)G.ki-=s.c;if(fr)emit('freeS',{u});if(!s.ult&&!p&&MT(u,'t')>=4)G.frN=(G.frN||0)+1;if(s.ult&&!s.cast)return cine({sk:k,u,nm:s.nm,...ULT[k]});u.call=2.5;
 if(s.cast){const ct_=G.push?.8:s.cast*(G.ct||1);u.ca={k,t:ct_,m:ct_};u.st='cast';u.t=0;u.buf=null;emit('caStart',{u,sk:k});return 1}
 if(p){brk(p,2.4,1);gain(KP);G.par++;emit('parry',{u,to:p});hurt(p,u,u.d.atk*4.5,{kb:160,up:200,brk:1,big:1});if(MT(u,'a')>=4){emit('sweepS',{u});for(const f of foes(u))if(f!==p&&f.x-u.x<360)later(.12,()=>hurt(f,u,u.d.atk*3.2,{kb:260,up:150,brk:1,big:1,call:1}))}}
 u.st='skill';u.sk=k;u.t=0;u.hit=0;u.lt=.6;emit('skill',{u,sk:k,p:!!p});return 1}
// 追い風の練習（プテラ3年目6月。持ち主 2026-12-31「結局普通に攻撃するのは違和感。チュートリアル的なやつで良い」）：町の人は、歩いてくるだけ。だれも傷つかない。G.push 回、押し返せば終わり。そばまで来られたら、終わり（話のほうで、夜風が帰してくれる）
const PUSHX=430,PUSHN=190,near_=u=>Math.min(9999,...foes(u).map(f=>f.x-u.x));
function pushFoe(u,dt){const p=al(0)[0];if(!p)return;if(u.go_>0){u.go_-=dt;u.st='hit';u.t=.1;return}if(G.pn>=G.push){u.st='idle';return}u.st='run';u.x-=(u.in?ENTER*.6:70+G.pn*16+u.ln*5)*dt;if(u.in&&u.x<p.x+560)u.in=0;if(u.x-p.x<PUSHN&&!p.ca&&!G.over){G.over=-1;emit('lose')}}
// 動かすのは、いつも先頭の人。倒れた時だけ次の人に移り、起きたら戻る
function swap(j){if(G.over||G.cine||G.u[j].dead||j===G.c)return 0;G.c=j;G.tg=null;emit('swap',{u:me()});return 1}
// 本当の魔王は、同じ必殺技が続くと「もう見た」：2回目は半分、3回目からは35%。ちがう人の必殺技をはさむと、もどる（持ち主 2026-12-31「手応え無い。モサが必殺技連打する戦い方をしている」。六人の力を合わせて倒す話なので、一人の技の連打では届かないように）
const RP=[1,.5,.35];
function cine(o){if(G.kg&&!o.u.s&&o.sk!=='makasete'){G.lr=G.lu===o.sk?(G.lr||0)+1:0;G.lu=o.sk;o.rp=RP[Math.min(2,G.lr)];if(G.lr)emit('seenU',{u:al(1).find(q=>q.id==='maou')||o.u,n:G.lr})}G.cine={t:0,i:0,to:o.to||tgt(o.u,1),...o};for(const f of foes(o.u)){if(f.big&&!f.big.hard){emit('shat',{u:f,b:f.big});f.big=null}f.bcd=Math.max(f.bcd,o.rp<1?1:2.5)}G.pj=[];G.late=[];emit('cine',{c:G.cine});return 1}
function cineHit(C,i){const L=i===C.hits.length-1,u=C.u,F=foes(u),p=u.d.atk;
 if(C.sk==='okari'){const t=C.to&&!C.to.dead?C.to:F[0];if(t)hurt(t,u,p*(L?30+27*al(0).length:14),{kb:L?1900:0,up:L?380:0,big:1,brk:1,bk:0});if(L)for(const f of F)if(f!==t)hurt(f,u,p*22,{kb:900,up:240,brk:1})}
 if(C.sk==='dragon'){const t=C.to&&!C.to.dead?C.to:F[0];if(t)hurt(t,u,p*(L?120:16),{kb:L?1900:0,up:L?400:0,big:1,brk:1})}
 if(C.sk==='shower'&&F.length)for(let j=0;j<2;j++)hurt(F[(i+j)%F.length],u,p*7,{up:j?0:90,brk:1,kb:20});
 if(C.sk==='zenrei')for(const f of F){hurt(f,u,p*SPULT*(L?100:9),{up:L?420:140,kb:L?1200:0,big:L,brk:1});if(L&&!(C.rp<1))f.frz=2}
 if(C.sk==='makasete'){for(const a of G.u.filter(a=>!a.s)){if(a.dead){a.dead=0;a.st='idle';emit('rise',{u:a})}const v=Math.round(a.mx-a.hp);a.hp=a.mx;emit('heal',{u:a,v})}}
 if(C.sk==='maou'){u.shown=1;C.gk=G.sh>0?1:0;const g=keeper();for(const f of F){hurt(f,u,u.id==='shou'?55:260,{big:1,kb:g?900:1700,up:g?0:430,all:1,grp:1,kp:g});if(!f.dead&&!g){f.ca=null;f.dn=2.8}}u.stun=7;u.tired=1;u.big=null;if(G.re&&u.ph===2&&!u.re2)u.cov=1.3;emit('tired',{u})}
 if(C.sk==='twelve'){if(L)for(const f of F){hurt(f,u,p*SPULT*(f.d.boss?84:68),{up:360,kb:900,big:1,brk:1});if(!(C.rp<1))f.frz=2.5}else if(F.length)hurt(F[i%F.length],u,p*SPULT*8,{up:120,brk:1,i})}}
// ---- 1コマ ----
function fxSkill(u,k){const F=foes(u),p=u.d.atk;
 if(!u.s&&u.d.sw&&MT(u,'b')>=1){u.gp=3;emit('gp',{u})} // 守りの構え：どの技でも効く（前は「かばう」だけで、まだ使えない1年目のステゴには、何も起きなかった 2026-12-27）
 if(k==='maai')for(const f of F){if(f.x-u.x<250){brk(f,1);f.in=0;hurt(f,u,p*2.2,{kb:1900,up:230,big:1,brk:1})}}
 if(k==='cover')G.sh=MT(u,'b')>=1?6:4;
 if(k==='guard'){u.gd=MT(u,'b')>=1?4.5:3;for(const f of F)if(f.big&&f.big.to)f.big.to=u}
 if(k==='hold'){const t=F.filter(f=>f.big&&!f.big.hard).sort((a,b)=>a.big.t-b.big.t)[0]||tgt(u,1);if(t){u.hx=t.x;emit('halt',{u,to:t});brk(t,3);if(!t.d.boss)t.stun=Math.max(t.stun,3);t.opn=3;hurt(t,u,p*2,{})}}
 if(k==='snipe'){const t=F.filter(f=>f.big&&!f.big.hard).sort((a,b)=>a.big.t-b.big.t)[0]||tgt(u,1);if(t){emit('snipe',{u,to:t});later(.07,()=>{const aim=!!t.big&&MT(u,'a')>=4;brk(t,1.8);hurt(t,u,p*7*(aim&&!t.big?1.6:1),{big:1,kb:140,brk:1})})}}
 if(k==='feed'){for(const a of al(0))a.rg_=6;emit('feed',{u})}
 if(k==='smoke')for(const f of F){f.weak=8;for(let i=0;i<2;i++)later(.12+i*.14,()=>hurt(f,u,p*.9,{}))}
 if(k==='candy'){const t=al(0).sort((a,b)=>a.hp/a.mx-b.hp/b.mx)[0];emit('throw',{u,to:t});later(.4,()=>{if(t.dead)return;const v=Math.round(t.mx*.5);t.hp=Math.min(t.mx,t.hp+v);emit('heal',{u:t,v});if(MT(u,'b')>=1){const t2=al(0).filter(q=>q!==t).sort((a,b)=>a.hp/a.mx-b.hp/b.mx)[0];if(t2){const w=Math.round(t2.mx*.35);t2.hp=Math.min(t2.mx,t2.hp+w);emit('heal',{u:t2,v:w})}}})}
}
function spell(u){const k=u.ca.k,s=SK[k],F=foes(u),p=u.d.atk;u.ca=null;u.st='skill';u.sk=k;u.t=0;u.hit=1;u.call=2.5;if(s.ult)return cine({sk:k,u,nm:s.nm,...ULT[k]});emit('cast',{u,sk:k});if(MT(u,'a')>=4)for(let j=0;j<3;j++)later(.9+j*.35,()=>{emit('ember',{u});for(const f of foes(u))hurt(f,u,p*1.1,{call:1})}); // のこり火
 if(k==='fire')F.forEach((f,i)=>{emit('pillar',{u:f,dl:i*.09});for(let j=0;j<3;j++)later(.1+i*.09+j*.13,()=>hurt(f,u,p*SPELL*3.1,{up:j?170:300,big:j===2,brk:0}))});
 if(k==='bolt'){const t=F.filter(f=>f.big).sort((a,b)=>a.big.t-b.big.t)[0]||tgt(u,1);if(t){emit('bolt',{u,to:t});later(.05,()=>{hurt(t,u,p*SPELL*12,{big:1,brk:0});if(!t.big)t.stun=Math.max(t.stun,.7)})}}
 if(k==='gust'&&G.push){G.pn++;for(const f of F){f.in=0;f.vx=2600;f.go_=1.3;f.st='hit';f.t=0}emit('push',{u,n:G.push-G.pn});if(G.pn>=G.push)later(2.2,()=>{G.over=1;emit('win')});return}
 if(k==='gust')for(const f of F){brk(f,1);f.in=0;hurt(f,u,p*SPELL*2.6,{kb:3000,up:260,big:1,brk:1})}
 if(k==='bell')for(const f of F){brk(f,.1);f.frz=4;hurt(f,u,p*SPELL*2.2,{})}}
function comeIn(k,i){const f=mk(k,1,1110+i*115);f.ln=i;f.in=1;if(f.d.boss)f.x=k==='giga'&&G.y&&WAVES[G.w].length>1?1110+WAVES[G.w].length*115:1110;else if(G.f==='giga')f.x=1020+i*60;f.bcd+=1;f.hp=f.mx=Math.round(f.mx*(G.em||1)*(G.zk&&!UD[k].hv&&!KIN[k]?G.zk:1));if(G.ea)f.d={...f.d,atk:f.d.atk*G.ea};if(G.dx&&G.dx[k]){const X=G.dx[k];f.d={...f.d,...X};if(X.hx)f.hp=f.mx=Math.round(f.mx*X.hx)}if(G.hd){const H=b=>b&&{...b,w:b.w*.84,cd:b.cd*.7};f.d={...f.d,iv:f.d.iv*.85,v:f.d.v*1.15,big:H(f.d.big),...(f.d.thr?{thr:H(f.d.thr)}:{})}} /* ハード：体力だけを増やさず、大技を早く、続けて来るように */if(G.fn&&G.fn[k])f.d={...f.d,n:G.fn[k]};G.u.push(f)}
function step(dt){if(!G)return;const C=G.cine;if(C){C.t+=dt;while(C.i<C.hits.length&&C.t>=C.hits[C.i])cineHit(C,C.i++);if(C.t>=C.m){G.cine=null;emit('cineEnd',{c:C});if(!C.u.s&&MT(C.u,'t')>=6){gain(3);emit('encore',{u:C.u})}if(C.sk==='okari'&&C.to){const a=C.u;a.x=cl(C.to.x-135,a.x,a.x+260)}}
  for(const u of G.u)phys(u,dt);return}
 if(G.bn){G.sc=Math.max(0,G.sc-dt);for(const u of G.bn)if(u.dead){if((u.up_=(u.up_||0)+dt)>=14){u.up_=0;u.dead=0;u.hp=Math.round(u.mx*.4)}}else u.hp=Math.min(u.mx,u.hp+u.mx*.025*dt)}
 G.t+=dt;G.sh=Math.max(0,G.sh-dt);if(G.cbT>0&&(G.cbT-=dt)<=0){G.cb=G.cbN=0}
 for(const l of G.late)l.t-=dt;const R=G.late.filter(l=>l.t<=0);G.late=G.late.filter(l=>l.t>0);R.forEach(l=>l.f());
 const m=me();if(m.dead){const j=G.u.findIndex(u=>!u.s&&!u.dead);if(j>=0)swap(j)}else if(G.c&&!G.u[0].dead)swap(0);G.ki=Math.min(KI,G.ki+dt*KT*(G.kt||1));
 if(G.f==='giga'&&G.w===0&&al(1).length&&!al(1).some(u=>u.d.boss)&&!G.over){for(const f of al(1)){f.dead=1;f.st='down';f.t=0;emit('die',{u:f})}G.wT=.4}
 if(!al(1).length&&!G.over){G.wT-=dt;if(G.wT<=0){if(++G.w<WAVES.length){WAVES[G.w].forEach(comeIn);G.wT=1.5;emit('wave',{n:G.w});if(G.w)for(const h of G.u.filter(u=>!u.s&&!u.dead&&MT(u,'b')>=3)){{const v=Math.round(Math.min(h.mx-h.hp,h.mx*.3));if(v>0){h.hp+=v;emit('heal',{u:h,v});emit('rest',{u:h})}}}}else{G.over=1;emit('win')}}}
 if(G.y&&!G.nk&&G.u.some(u=>(u.id==='maou'||u.id==='giga')&&u.dead)&&!G.over)for(const f of al(1)){f.dead=1;f.st='down';f.t=0;emit('die',{u:f})} // 王が倒れたら、お供も戦いをやめる
 if(!G.kg&&al(1).some(q=>q.id==='maou'))G.kg=1;
 // 後半：体力が半分を切ると、倒れたお供が一度だけ立ち上がり、大技が早くなる（rage）
 if(G.kg&&!G.rage&&!G.cine&&!G.over){const m=al(1).find(q=>q.id==='maou');if(m&&m.hp<m.mx*.5){G.rage=1;const L=[];for(const f of G.u)if(f.s&&f!==m&&KIN[f.id]){if(f.dead){f.dead=0;f.hp=Math.round(f.mx*.4);f.st='idle';f.t=0;f.y=0;f.vx=f.vy=0;f.x=cl(m.x-150-L.length*20,200,ERX);f.stun=f.frz=f.dn=0;f.big=null;f.fd=f.vh=null;f.jg=0;L.push(f)}else f.hp=Math.min(f.mx,f.hp+f.mx*.2);f.bcd=1.2}for(const f of al(1))f.d={...f.d,atk:f.d.atk*1.2};m.stun=m.frz=0;m.bcd=1;emit('maou2',{u:m,L})}}
 if(G.add&&!G.cine&&!G.over){const g=al(1).find(u=>u.id==='giga');if(g&&g.hp<g.mx*.55&&!g.big){const A=G.add;G.add=0;A.forEach((k,i)=>comeIn(k,i+1));emit('deino',{u:g})}} // 4年目9月：研究者デイノが、魔物をつれて来る
 if(!al(0).length&&!G.over&&G.bn&&G.bn.some(u=>!u.dead)){if((G.fl_=(G.fl_||0)+dt)>.7){G.fl_=0;relay(1)}}else if(!al(0).length&&!G.over){G.over=-1;emit('lose')}
 for(const u of G.u){const sp=!u.s&&(u.st==='atk'||u.st==='run')?Math.max(1,qOf(u)):1;u.t+=dt*sp;u.lt=Math.max(0,(u.lt||0)-dt);phys(u,dt);if(u.dead)continue;u.weak=Math.max(0,u.weak-dt);u.opn=Math.max(0,(u.opn||0)-dt);u.call=Math.max(0,(u.call||0)-dt);u.gd=Math.max(0,(u.gd||0)-dt);u.gp=Math.max(0,(u.gp||0)-dt);if(u.rg_>0){const q=Math.ceil(u.rg_);u.rg_-=dt;if(Math.ceil(u.rg_)<q){const v=Math.round(u.mx*.055);u.hp=Math.min(u.mx,u.hp+v);emit('heal',{u,v,sm:1})}}if(u.dn>0){u.dn-=dt;u.st='down';u.t=.5;if(u.dn<=0){u.st='idle';u.jg=0;u.cd=Math.min(u.cd,.5)}continue}if(u.jT>0&&(u.jT-=dt)<=0)u.jg=0;
  if(u.cov>0&&(u.cov-=dt)<=0){u.re2=1;u.stun=u.tired=0;u.y=0;u.vx=u.vy=0;u.big={n:'そして、すべては次の一撃のために',t:3.2,w0:3.2,re:1};u.st='wind';u.t=0;emit('warn',{u,n:u.big.n,re:1});continue}
  if(u.stun>0){u.stun-=dt;u.st='hit';u.t=.1;if(u.stun<=0&&u.tired){u.tired=0;emit('wake',{u})}continue}if(u.frz>0){u.frz-=dt;continue}
  if(u.ca){u.st='cast';u.ca.t-=dt;if(u.ca.t<=0)spell(u);continue}
  if(u.st==='hit'){if(u.t>.26&&u.y>=0)u.st='idle';else continue}
  if(u.y<0)continue;u.s?foe(u,dt):ally(u,dt)}
 // 前線：敵は、いちばん前の味方をすり抜けない
 const A=al(0),Z=al(1);if(A.length&&Z.length){const f=A.reduce((p,q)=>q.x>p.x?q:p);for(const z of Z){const o=f.x+(GAP[z.id]||122)-z.x;if(o>0)z.x+=Math.min(o,500*dt)}}
 for(const p of G.u)for(const q of G.u)if(p!==q&&p.s===q.s&&!p.dead&&!q.dead){if(p.s&&(p.gm||q.gm)&&(p.gm?p.x<q.x:q.x<p.x))continue; /* 下がるギガノと、前へ出る魔物は、すれちがう */if(!p.s&&!p.d.back!==!q.d.back&&(p.d.back?p.x>q.x:q.x>p.x))continue; /* 後ろの人が前に出ている時は、押し合わずにすれちがう（プテラ・パラサが主役の時、テラノと押し合って、だれも進めなかった） */const g=p.s?(KIN[p.id]&&KIN[q.id]?(p.id==='maou'||q.id==='maou'?120:150):p.id==='hound'||q.id==='hound'?136:104):60,d=Math.abs(p.x-q.x);if(d<g){const k=p.x<q.x||(p.x===q.x&&p.ln<q.ln)?-1:1;p.x+=k*(g-d)*4*dt}}
 G.pj=G.pj.filter(p=>{p.x+=p.v*dt;p.y+=(p.ty-p.y)*Math.min(1,dt*8);const t=p.to;if(t.dead)return p.x<1500&&p.x>-200;if((p.v>0&&p.x>=t.x-10)||(p.v<0&&p.x<=t.x+10)){hurt(t,p.by,p.dmg,p.o);return 0}return 1})}
function phys(u,dt){if(u.vx){u.x+=u.vx*dt;u.vx*=Math.max(0,1-dt*6);if(Math.abs(u.vx)<8)u.vx=0}if(u.y<0||u.vy<0){u.vy+=950*dt;u.y+=u.vy*dt;if(u.y>=0){if(u.vy>180)emit('land',{u});if(u.s&&!u.dead&&u.vy>180&&!u.d.hv&&!u.d.boss)u.dn=.75;u.y=0;u.vy=0}}u.x=cl(u.x,40,u.in||u.s&&u.dead?1500:ERX)} /* 倒れた敵は、飛ばされた所にそのまま残す（右の壁へ引きもどすと、すべって見えた） */
function shoot(u,m,o,dy=0){const t=u.to&&!u.to.dead?u.to:tgt(u);if(t)G.pj.push({x:u.x+(u.s?-30:34),y:-52+dy,ty:t.y-48,v:u.s?-420:u.d.bow?1150:820,to:t,by:u,dmg:u.d.atk*m,o,id:u.id})}
function ally(u,dt){if(G.push){G.ki=Math.max(G.ki,3);if(u.st==='skill'&&u.t<SK[u.sk].d)return;if(u.buf!=null)return unbuf(u);u.st='idle';return}const c=u===me(),t=tgt(u);
 if(u.st==='atk'){const a=u.d.ch[u.n];if(!u.hit&&u.t>=a.h){u.hit=1;const o={nat:1,up:a.up,kb:a.dn?170:20,big:u.n===2,n:u.n,dn:a.dn},H=(isH(u)||u.tr)&&!u.s,T=H&&u.d.sw&&u.n===2?MT(u,'a'):0;if(H&&u.id==='aoi'&&u.n===2&&MT(u,'b')>=1){const w=al(0).sort((a,b)=>a.hp/a.mx-b.hp/b.mx)[0],v=w?Math.round(Math.min(w.mx-w.hp,w.mx*.025)):0;if(v>0){w.hp+=v;emit('heal',{u:w,v,sm:1})}}if(H&&u.d.rg>200){const A_=MT(u,'a');if(u.n===2&&A_>=1){o.big=1;if(A_>=2)later(.22,()=>{emit('volley',{u});for(const f of foes(u))hurt(f,u,u.d.atk*a.m*(a.x3?1.6:.7),{nat:1,kb:60,k3:1})});if(A_>=3)later(.45,()=>{emit('volley',{u});for(const f of foes(u))hurt(f,u,u.d.atk*a.m*(a.x3?2:.9),{nat:1,kb:90,up:120,big:1,k3:1})})}if(u.n===1&&MT(u,'t')>=2||u.n===0&&MT(u,'t')>=5)later(.1,()=>{if(!u.dead)shoot(u,a.m,{nat:1,kb:20})})}if(T){o.k3=1;if(T>=2){o.kb=420;o.up=340;o.brk=1}if(T>=3){const X=u.x+u.d.rg;emit('wavecut',{u});for(const f of foes(u))if(f.x-u.x>=u.d.rg+34)later(cl((f.x-X)/900,.05,.8),()=>hurt(f,u,u.d.atk*a.m*1.2,{nat:1,kb:120,big:1,brk:1,k3:1}))}}if(H&&u.d.sw&&(u.n===1&&MT(u,'t')>=2||u.n===0&&MT(u,'t')>=5))later(.09,()=>{if(u.dead)return;emit('twin',{u});for(const f of foes(u))if(f.x-u.x<u.d.rg+50&&f.x>u.x-20&&!(f.dn>0))hurt(f,u,u.d.atk*a.m*1.3,{nat:1,kb:20})});if(u.d.rg>200){const w1=H&&u.n===2&&MT(u,'a')>=1?1.5:1;if(a.x3)[-14,0,14].forEach(y=>shoot(u,a.m*w1,o,y));else shoot(u,a.m*w1,o)}else for(const f of foes(u))if(f.x-u.x<u.d.rg+wide(f)+(T?64:34)&&f.x>u.x-20&&!(f.dn>0)){u.ok=1;hurt(f,u,u.d.atk*a.m*(T?1.5:1),o)}}
  if(u.t>=a.h+.05&&u.buf!=null)return unbuf(u);if(u.t<a.d)return;u.st='idle'}
 if(u.st==='skill'){const s=SK[u.sk];if(!u.hit&&u.t>=s.h){u.hit=1;emit('cast',{u,sk:u.sk});fxSkill(u,u.sk)}if(u.t>=s.h+.1&&u.buf!=null)return unbuf(u);if(u.t<s.d)return;u.st='idle'}
 if(u.buf!=null)return unbuf(u);if(!t||G.over){u.st='idle';return}
 const a=t.x-u.x;
 const F=G.u.find(q=>!q.s&&!q.dead&&!q.d.back),px=u.d.back?cl((F&&F!==u?F.x+90:t.x-60)-u.d.back,70,t.x-150):Math.min(t.x-u.d.rg-wide(t)+12,G.kg?470:9999),g=px-u.x;if(Math.abs(g)>(u.d.back?34:4)&&(u.d.back||a>u.d.rg+wide(t))){u.st='run';u.x+=Math.sign(g)*Math.min(Math.abs(g),u.d.v*dt*qOf(u));u.dirx=Math.sign(g);if(!u.d.back||Math.abs(g)>90)return}else if(u.st==='run')u.st='idle';
 u.cd-=dt;if(u.jp)return; /* 仲間の前へ飛び出している間は、攻撃しない */if(u.cd<=0&&a<=u.d.rg+wide(t)+60){u.to=t;attack(u);u.cd=u.d.sw?(u.n===2?.35:.05):u.n===2?2.2:.5}}
function unbuf(u){const b=u.buf;u.buf=null;u.st='idle';skill(b,u)}
// ギガノ：近づくと剣で吹き飛ばす。体力がへると必殺技（止められない）。
// 撃ったあと7秒動けない＝大きな隙。 再戦の2回目だけ：その隙を「次の一撃のために」で打ち消し、ため直してもう一度撃つ。ためを止めれば、隙が戻る
function boss(u){const r=u.hp/u.mx;u.ph=u.ph||0;if(u.big)return 0;if(u.id==='shou'&&u.ph>(G.hd?1:0))return 0;if((u.ph===0&&u.id==='shou'&&r<.86)||(u.ph===0&&r<.7)||(u.ph===1&&r<(u.id==='shou'?.5:.38))){u.ph++;u.big={n:{shou:'二百年の足音',maou:'どっかーん！'}[u.id]||'すべては魔王のために',t:2.6,w0:2.6,hard:1,ult:1};u.st='wind';emit('ult',{u});return 1}return 0}
// ギガノ（持ち主 2026-12-31「前衛の魔物がいるうちは距離をとって魔法攻撃している方が彼の魔王観にあっている。すべては魔王のために は、どの距離からでも使ってくる」）：前に魔物がいる間は、奥から魔法。いなくなったら、剣をぬいて前へ。3年目3月は、ひとりなので、はじめから剣
const GMAG={rg:490,v:190,iv:1.7,big:{n:'すべては前衛のために',w:1.5,m:2.6,cd:6.5,zap:1}},gmag=u=>u.id==='giga'&&!!G.y&&al(1).some(q=>q!==u);
function foe(u,dt){if(G.push)return pushFoe(u,dt);const t=tgt(u);if(!t)return;const gm=gmag(u),d=gm?{...u.d,...GMAG}:u.d;if(u.id==='giga'&&!!u.gm!==gm){u.gm=gm?1:0;if(gm||G.w>=0&&u.gs_)emit('gmode',{u,gm});u.gs_=1;u.bcd=Math.max(u.bcd,1.6);if(u.big&&!u.big.ult)u.big=null}if(d.boss&&boss(u))return;if(u.big){const b=u.big,p=b.t;b.t-=dt;if(b.to&&b.to.dead)b.to=t;if(p>FL()&&b.t<=FL()&&!b.hard)emit('flash',{u});if(b.t<=0){u.big=null;u.bcd=b.cd||6;if(G.hd&&!b.ult&&!b.re&&!b.chn){const q=al(1).filter(q=>q!==u&&!q.big).sort((a,b)=>a.bcd-b.bcd)[0];if(q)q.bcd=Math.min(q.bcd,.5)} /* ハード：ひとりの大技のすぐあとに、となりが続く */u.st='slam';u.t=0;if(b.ult){cine({sk:'maou',u,nm:b.n,to:t,...ULT.maou});return}if(b.re){emit('again',{u});cine({sk:'maou',u,nm:'すべては魔王のために',to:t,...ULT.maou});return}
   if(b.goro){let q=b.to&&!b.to.dead?b.to:t;emit('goro',{u,to:q});later(.12,()=>{const kp=keeper();hurt(q,u,d.atk*b.m,{big:1,kb:90,up:120,kp})});return}
   if(b.aim){const q=b.to&&!b.to.dead?b.to:t;emit('eaim',{u,to:q});later(.09,()=>{const kp=keeper();hurt(q,u,d.atk*b.m,{big:1,kb:110,up:120,kp})});return} // ねらいうち。前は「近くの人だけに当たる技」の扱いで、弓の間合いからは、かならず外れていた（持ち主 2026-12-31）
   if(b.zap){const q=b.to&&!b.to.dead?b.to:t;emit('gzap',{u,to:q});later(.1,()=>{const kp=keeper();hurt(q,u,d.atk*b.m,{big:1,kb:80,up:110,kp})});return}
   if(b.song){for(const f of al(1)){const v=Math.round(f.mx*.18);f.hp=Math.min(f.mx,f.hp+v);emit('heal',{u:f,v})}emit('sang',{u});return}
   if(b.sweep){const kp=keeper();emit('sweep',{u});for(const f of al(0))if(u.x-f.x<270)hurt(f,u,d.atk*b.m,{big:1,kb:420,up:140,all:1,grp:1,kp});return}
   if(b.thr){const q=b.to;emit(b.roar?'roar':'stone',{u,to:q});later(b.roar?.2:.3,()=>hurt(q,u,d.atk*b.m,{big:1,kb:60}));return}
   const kp=keeper();emit('slam',{u,all:b.all});for(const f of al(0))if(b.all||u.x-f.x<195)hurt(f,u,d.atk*b.m,{big:1,kb:180,up:150,all:b.all,grp:1,kp})}return}
 if((u.st==='slam'||u.st==='foeatk')&&u.t<.45)return;const a=u.x-t.x;u.bcd-=dt;const n=G.u.filter(f=>f!==u&&f.big&&!f.dead).length-(G.hd?1:0),ca=caster();
 if(d.thr&&ca&&u.bcd>.8&&u.aim!==ca.ca){u.aim=ca.ca;if(Math.random()<.65)u.bcd=.5+Math.random()*1.1} // 詠唱中の人をねらう。必ずではない（守らなくても、運がよければ唱えきれる）
 if(u.id==='tat'||G.cvm&&Object.values(G.cvm).includes(u.id)){if(u.cv>0)u.cv-=dt;else if((u.cvd=(u.cvd===undefined?4:u.cvd)-dt)<=0&&al(1).some(q=>q!==u&&cvOf(q.id)===u.id)){u.cv=5;u.cvd=8;emit('ecovS',{u})}}
 if(gm){if(a<d.rg-60&&u.x<ERX-4&&!(u.st==='foeatk')){u.in=0;u.st='run';u.x=Math.min(ERX,u.x+d.v*dt);return}if(u.bcd<=0&&n<2){const Q=al(0);return wind(u,d.big,ca||Q[Math.random()*Q.length|0])}}
 if(u.id==='maou'&&u.bcd<=0){if(al(1).some(q=>q.hp<q.mx*.62)&&!(u.sgT>G.t)){u.sgT=G.t+(G.hd?11:16);wind(u,SONG_,0)}else{const Q=al(0);wind(u,d.big,Math.random()<.5&&ca||Q[Math.random()*Q.length|0])}return}
 if(u.bcd<=0&&n<2){const th=d.thr&&(ca||Math.random()<.45),b=th?d.thr:d.big;if(th||a<=d.rg+14){const bk=al(0).filter(q=>q!==t);wind(u,b,th||b.aim?ca||bk[Math.random()*bk.length|0]||t:0);return}}
 if(u.in&&(a<360||d.rg>200&&u.x<=ERX-30))u.in=0; /* 杖や弓の敵も、画面の中まで入ってから止まる */if(a>d.rg||u.in){u.st='run';u.x-=(u.in?ENTER:d.v*(u.weak>0?.5:1))*dt;return}u.st='idle';u.cd-=dt;if(u.cd<=0){u.cd=d.iv;u.st='foeatk';u.t=0;u.lg=d.rg>200?0:cl(a-(REACHF[u.id]||98),0,64);if(d.rg>200||(d.boss&&Math.random()<.4)){{const Q=al(0);u.to=Q[Math.random()*Q.length|0]||t}shoot(u,1,{})}else later(.14,()=>{if(!u.dead&&u.stun<=0&&!u.frz)hurt(t,u,d.atk,{})})}}
function wind(u,b,to){if(G.rage&&!b.song)b={...b,w:b.w*.82,cd:b.cd*.7};u.big={...b,t:b.w,to};u.big.m=b.m;u.big.w0=b.w;u.st='wind';u.t=0;emit('warn',{u,n:b.n})}
// おまかせ：3人の技も自動で使う
// 1年目：1人1つの技だけの時
const by0=k=>G.u.some(u=>!u.s&&!u.dead&&u.d.sk.includes(k)); // 必殺技をためて待つのは、いま場にいる人が、その技を持っている時だけ（だれかが覚えていると、持たない人の一対一でも、ためたまま負けていた）
function autoY(){if(G.push){const u=me();if(!u.ca&&near_(u)<PUSHX-60)skill(2,u);return}if(relayOK()){const A=al(0),r=q=>q.reduce((a,u)=>a+(u.dead?0:u.hp/u.mx),0)/3;if(!A.some(u=>u.ca)&&r([...G.u.filter(u=>!u.s)])<.5&&r(G.bn)>r(G.u.filter(u=>!u.s))+.12&&relay())return}const F=foes(G.u[0]).filter(f=>!(f.dead));if(!F.length)return;const A=G.u.filter(u=>!u.s&&!u.dead),by=k=>A.find(u=>u.d.sk.includes(k)&&!u.ca),w=F.filter(f=>f.big),ca=caster(),t=by('maai'),g=by('guard'),m=by('candy'),r=by('fire'),low=A.some(q=>q.hp<q.mx*.45),UQ=G.lock.some(k=>SK[k].ult&&by0(k)&&(k!=='makasete'||low)); // 「まかせて！」（全員回復）は、弱った人がいる時しか使わない。元気な時は、待たない
 if(t&&w.some(f=>f.big.t<=FLASH*.7))return skill(1,t);if(g&&!(g.gd>0)&&w.some(f=>f.big.t<.7)&&G.ki>=1)return skill(1,g);if(t&&ca&&w.some(f=>f.big.t<.7&&f.x-t.x<240)&&G.ki>=2)return skill(1,t);if(m&&low&&G.ki>=2)return skill(2,m);if(r&&!ca&&G.ki>=(low?5:4)&&!A.some(u=>'teB aoi shion'.includes(u.id))&&!UQ){return skill(1,r)}
 // 2年目より後：覚えた技を、役目で使う（守る→止める→回復→2回攻めたら必殺技）
 if(G.lock.length<=4)return;const K=(k)=>{const u=A.find(u=>u.d.sk.includes(k)&&!u.ca);if(!u||!G.lock.includes(k)||G.ki<SK[k].c)return 0;return skill(u.d.sk.indexOf(k),u)},near=w.find(f=>f.big.t<.9);
 if(near&&!(G.sh>0)&&K('cover'))return;if(near&&!near.big.hard&&near.big.t<=FLASH*.7&&K('hold'))return;if(w.length&&!low&&G.ki>=3&&K('snipe'))return;if(low&&(K('feed')||K('candy')))return;
 if((G.aN||0)>=2){for(const k of low?['makasete','shower','okari','dragon','twelve','zenrei']:['okari','dragon','twelve','zenrei','shower'])if(K(k)){G.aN=0;return}if(UQ)return}
 if(!ca&&G.ki>=4&&(K('fire')||K('bolt')||K('gust'))){G.aN=(G.aN||0)+1;return}if(G.ki>=5&&(K('snipe')||K('smoke')))G.aN=(G.aN||0)+1}
function autoplay(dt){if(!G||G.cine||G.over)return;G.aT=(G.aT||0)-dt;if(G.aT>0)return;G.aT=.2;if(G.lock)return autoY();const F=foes(G.u[0]);if(!F.length)return;const[a,b,c]=G.u,w=F.filter(f=>f.big),ca=caster(),low=al(0).some(q=>q.hp<q.mx*.45)||al(0).length<3;
 if(!a.dead&&w.some(f=>f.big.hard&&f.big.t<.9)&&!(G.sh>0)&&G.ki>=1)return skill(2,a);if(!a.dead&&w.some(f=>!f.big.hard&&f.big.t<=FLASH*.7))return skill(1,a);if(ca&&!a.dead&&!(G.sh>0)&&w.some(f=>f.big.t<.9)&&G.ki>=1)return skill(2,a);
 if(ca&&!a.dead&&a.d.sk[1]==='maai'&&G.ki>=3&&ca.ca.t>1&&F.filter(f=>f.x-a.x<200&&!f.stun).length>=2)return skill(1,a);
 // 小さい技を2回使ったら、必殺技までためる
 const lo2=al(0).filter(q=>q.hp<q.mx*.45).length>1||al(0).length<3,big=lo2&&!b.dead?b:!c.dead&&!c.ca?c:a;if((G.aN||0)>=2){if(!b.dead&&low&&G.ki>=2&&G.ki<5)return skill(2,b);if(!big.dead&&!big.ca&&G.ki>=SK[big.d.sk[0]].c){G.aN=0;return skill(0,big)}return}
 if(!b.dead&&low&&G.ki>=2)return skill(2,b);if(!c.dead&&!c.ca&&G.ki>=4){G.aN=(G.aN||0)+1;return skill(w.length>1?2:1,c)}if(!b.dead&&G.ki>=6&&w.length)return skill(1,b)}
if(typeof module!=='undefined')module.exports={freeSk,relay,SK,start,step,skill,swap,caster,autoplay,EV,get G(){return G},me,foes,al,UD};
