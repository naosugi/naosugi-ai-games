// ステゴの1年目：遊びの規則（画面なしでも動く）。話の文は story.js、画面は ui.js
// ねらい：目当てを1つ決めても、毎月同じボタンにならないこと
//  ①11月は力と縁、2月は金。両方に足りる時間はない ②町の事情が毎月ちがい、来月の分だけ先に見える
//  ③同じ事を続けると効きが悪い ④施設（時間は進まない）が、金の使い道になる
const GOAL=1100,ML=['4','5','6','7','8','9','10','11','12','1','2','3']; // 11月と3月は選択なし
const MOOD=['絶不調','不調','ふつう','好調','絶好調'],MK=[.6,.8,1,1.25,1.5]; // 調子は、力の伸びだけに効く（持ち主と決定）
const PLAN={b:{n:'丈夫な剣士',d:'丈夫さが伸びやすい'},a:{n:'一撃の重さ',d:'攻撃が伸びやすい'},t:{n:'手数の多さ',d:'速さが伸びやすい'}};
const JOB={0:{n:'犬をさがす',d:'町で、迷子の犬をさがす。報酬は安いが、楽な仕事',g:80,h:15},1:{n:'町の東で魔物と戦う',d:'布告にあった魔物を追いはらう。講習の二人も来る',g:105,h:30,f:'grass'},2:{n:'雨もりを直す',d:'町の家の、屋根を直す',g:100,h:20},3:{n:'荷車を守る',d:'商人の荷車を、魔物から守る。二人で戦う',g:140,h:30,f:'cart'},4:{n:'畑の虫を取る',d:'農家の人にたのまれて、作物につく虫を取る',g:100,h:20},5:{n:'大きな魔物を追う',d:'とても強い魔物を、二人でたおしに行く',g:145,h:35,f:'big'},6:{n:'新しい魔王の絵を貼る',d:'協会の仕事。町じゅうの、魔王の絵を貼りかえる',g:95,h:15},8:{n:'祭りの灯りをつるす',d:'祭りの灯りを、町の高い所につるす',g:105,h:20},9:{n:'雪おろし',d:'屋根の雪をおろす。疲れるが、報酬は高い',g:125,h:30},10:{n:'街道の魔物を追う',d:'街道の魔物を追いはらう。報酬の高い仕事',g:215,h:35,f:'road'}}; // 報酬は、父の剣を質に入れずに、6割ほどが返せる所に合わせた（KEEP=1 node test.js 90 借金。2026-12-28。前は43%）
const ONLY={0:{n:'講習の片づけを手伝う',d:'先生の片づけを手伝う。技を、もう少し教われるかも',h:15,see:'力 ↑'},1:{n:'手数料のことを聞く',d:'報酬から引かれる手数料の事を、受付の人に聞く',h:20,see:'報酬 ↑'},2:{n:'小さな店で雨やどり',d:'近くの店に入ってみる。金30で買い物をする',c:30,see:'？'},3:{n:'スピノの店を見に行く',d:'父に金を貸した商人、スピノの店を見に行く',h:20,see:'？'},4:{n:'倉庫の見張りをする',d:'協会の仕事。夜の武器倉庫を守る。三人で戦う',g:40,h:30,f:'store',see:'？'},5:{n:'妹に仕送りを出す',d:'村の妹に、手紙と金を送る',c:50,see:'調子 ↑↑'},6:{n:'広場で歌を聞く',d:'旅の歌うたいが、魔王の歌を歌っている',c:15,see:'？'},8:{n:'協会の人に、話を聞く',d:'襲撃の時に、数を数えていた人に会いに行く',h:15,see:'？'},9:{n:'貼り紙で助けをたのむ',d:'親しい人が多いほど、たくさんの金が集まる',see:'金 ＋？'},10:{n:'父の剣を、質屋に持っていく',d:'質に入れると、金400になる。同じ金400で、あとで買いもどせる',g:400,see:'剣を手ばなす'}};
// 町の事情。x は効き目（仕事の金・稽古の伸び・鍋の調子・施設の値段など）
const TOWN={calm:{n:'いつもどおり',d:'特に変わった事はない'},rush:{n:'仕事が多い',d:'仕事の報酬が1.6倍',job:1.6},giga:{n:'ギガノ先生が来ている',d:'稽古の効果が1.6倍',tr:1.6},feast:{n:'ごちそうの鍋',d:'休むと、調子がいつもより上がる',pot:1},slow:{n:'仕事が少ない',d:'仕事の報酬が4割へる',job:.6},sale:{n:'道具屋の安売り',d:'剣の研ぎと、防具が3割引き',sale:.7},heat:{n:'きびしい天気',d:'仕事や稽古で、いつもより疲れる',tire:10}};
const pick=(a,r=Math.random)=>a[r()*a.length|0];
function deck(r=Math.random){ // 1年ぶんの事情。良い月と悪い月が、かならず両方来る
 const d=['rush','rush','giga','giga','feast','slow','sale','heat','calm','calm'];for(let i=d.length-1;i>0;i--){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}d[0]=d[0]==='slow'?'calm':d[0];d.splice(7,0,'calm');d.push('calm');return d}
const mkS=(plan='b',r)=>({v:2,m:0,gold:20,hp:80,mood:2,plan,lv:{b:1,a:1,t:1},tie:{ank:0,ter:0,tri:0,mos:0,mai:0},ask:0,note:[],hist:[],pot:0,tr:0,job:0,price:0,fee:0,eq:{w:0,ar:0},fac:{},town:deck(r),ev:[],fl:{},log:[]});
const tied=s=>Object.values(s.tie).reduce((a,b)=>a+b,0),T=s=>TOWN[s.town[s.m]]||TOWN.calm,last=(s,k)=>s.hist[s.hist.length-1]===k;
const can=s=>s.ask>=2||s.ask>=1&&tied(s)>=5; // 「足りません」と言える所まで来たか
const pw=s=>s.lv.b+s.lv.a+s.lv.t+s.eq.w*1.5+s.eq.ar*1.5;
// 選ぶ前に見せる増減
const op1=(s,k)=>!s.fl.stg||s.m>1||k==='job'||k==='train'||k==='only'&&s.m>0; // はじめての人には、少しずつふやす（month.js）
function prev(s,k){if(!op1(s,k))return null;const t=T(s),o={};if(k==='job'){const j=JOB[s.m];if(!j)return null;o.n=j.n;o.d=j.d;o.f=j.f;o.gold=Math.round(j.g*(t.job||1)*(1+.3*s.price+.22*s.fee)*(s.fl.hurt?.65:1));o.hp=-(j.h+(t.tire||0));if(last(s,'job'))o.mood=-1}
 if(k==='train'){o.n='剣の稽古をする';o.d=last(s,'train')?'2か月続けての稽古は、あまり効果がない':'稽古をして強くなる。調子がよいほど、効果が大きい';o.grow=3*(t.tr||1)*MK[s.mood]*(last(s,'train')?.6:1);o.hp=-(30+(t.tire||0));if(last(s,'train'))o.note='続けると、伸びにくい'}
 if(k==='pot'){o.n=['ギルドで休む','鍋のそばで休む','「鍋をください」と言う','みんなと鍋を囲む'][Math.min(3,s.pot)];o.d='仕事を休んで、体力と調子を回復する。金はかからない';o.hp=last(s,'pot')?35:50;o.mood=1+(t.pot||0)}
 if(k==='only'){const j=ONLY[s.m];if(!j)return null;o.n=j.n;o.d=j.d;o.f=j.f;o.only=1;if(j.g)o.gold=j.g;if(j.c)o.gold=-j.c;if(j.h)o.hp=-(j.h+(j.f?(t.tire||0):0));o.see=j.see;if(s.m===9&&!can(s))o.no='まだ、たのむ勇気がない'}
 if(o.hp<0&&s.hp+o.hp<0)o.no='体力が足りない';if(o.gold<0&&s.gold+o.gold<0)o.no='金が足りない';return o}
function grow(s,p,r=Math.random){const w={b:{b:.6,a:.2,t:.2},a:{b:.2,a:.6,t:.2},t:{b:.2,a:.2,t:.6}}[s.plan],g={b:0,a:0,t:0};let n=Math.floor(p)+(r()<p%1?1:0);while(n-->0){const q=r();const k=q<w.b?'b':q<w.b+w.a?'a':'t';s.lv[k]++;g[k]++}return g}
const tie=(s,k,n=1)=>{s.tie[k]+=n},note=(s,k)=>{if(!s.note.includes(k))s.note.push(k)};
// 選んだ事を行う。戦いは、先に勝ち負けを決めてから win で渡す
function act(s,k,win=1,x={}){const o=prev(s,k),b={gold:s.gold,hp:s.hp,mood:s.mood,lv:{...s.lv}};if(!o||o.no)return null;let g=o.gold||0;if(k==='job'&&o.f&&!win)g=Math.round(g*.35);s.gold+=g;s.hp=Math.max(0,Math.min(100,s.hp+(o.hp||0)));s.mood=Math.max(0,Math.min(4,s.mood+(o.mood||0)));if(o.grow)grow(s,o.grow);
 if(o.f&&win){grow(s,1);if(s.mood<2)s.mood++}const m=s.m;
 if(k==='job'){s.job++;if(m===1){note(s,'日付');tie(s,'tri');tie(s,'mos')}if(m===3)tie(s,'tri');if(m===5){note(s,'札');tie(s,'ter')}if(m===6)note(s,'絵')}
 if(k==='train'){s.tr++;if(s.tr===3)tie(s,s.tie.ter>s.tie.ank?'ter':'ank')}
 if(k==='pot'){s.pot++;if(s.pot===2)tie(s,'ank');if(s.pot===3){s.ask++;tie(s,'mai');tie(s,'ank')}if(s.pot>3)tie(s,pick(['ank','ter','mai']))}
 if(k==='only'){if(m===0){grow(s,2)}if(m===1){s.fee=1;s.ask++;tie(s,'mai')}if(m===2)tie(s,'tri');if(m===3)note(s,'軽い箱');if(m===4){note(s,'空の箱');tie(s,'mos');tie(s,'tri')}if(m===5){s.fl.letter=1;aid(s,'sis');s.ask++;s.mood=Math.min(4,s.mood+2)}if(m===6){s.mood=Math.min(4,s.mood+1);if(x.warn){s.fl.warn=1;aid(s,'song');tie(s,'mos')}}if(m===8&&s.tie.mos)note(s,'同じ数');if(m===9){s.fl.said=1;const n=Object.values(s.tie).filter(v=>v).length;s.fl.got=150+n*50+tied(s)*8;s.gold+=s.fl.got}if(m===10){if(x.keep)s.gold-=400;else s.fl.pawn=1}}
 s.hist.push(k);return{o,g,b}}
// 施設：1か月に1回ずつ。時間は進まない
const price=(s,k)=>k==='inn'?45:k==='bar'?30:Math.round((k==='w'?[110,190][s.eq.w]:[90,170][s.eq.ar])*(T(s).sale||1));
function fac(s,k){const p=price(s,k),id=k==='w'||k==='ar'?'tool':k;if(s.fac[id]||s.gold<p||(id==='tool'&&s.eq[k]>=2))return 0;s.gold-=p;s.fac[id]=1;if(k==='inn')s.hp=Math.min(100,s.hp+35);else if(k==='bar')s.mood=Math.min(4,s.mood+1);else s.eq[k]++;return 1}
// 人のためにした事：自分の金をへらして、だれかを助ける。1年目に返ってくるのは礼の場面だけ（金では返らない）。
// 縁といっしょに、4年目の伸びに効かせる（持ち主 2026-12-25）。ほかの人の年にもプラスになる（script/BRANCH.md の4）
const AID={rain:40,ter:40,lend:50,snow:45,sis:0,song:0};
function aid(s,k){s.aid=s.aid||[];if(s.aid.some(q=>q[0]===k))return;s.aid.push([k,s.m]);s.gold=Math.max(0,s.gold-AID[k]);if(k==='ter')tie(s,'ter');if(k==='lend')tie(s,'mai')}
const thk=s=>(s.aid||[]).find(q=>'rain ter lend snow'.includes(q[0])&&q[1]<s.m&&!(s.thx||[]).includes(q[0])),thx=s=>{const q=thk(s);if(q)(s.thx=s.thx||[]).push(q[0]);s.mood=Math.min(4,s.mood+1);s.hp=Math.min(100,s.hp+10)};
// 月の終わりに、条件を満たしたら自動で1つ。hint は、あと少しの時に見える「気配」
const AUTO=[
 {k:'song',c:s=>s.m>=3&&s.m<=5&&s.tie.mos>=1&&s.note.length>=1,h:s=>s.m<=4&&s.tie.mos>=1&&'協会の新人が、何か言いたそうだった'},
 {k:'cow',c:s=>s.m===8,h:s=>s.m===6&&'村の家族から、手紙が来ない'},{k:'chair',c:s=>s.m===6,h:s=>s.m===5&&'広場で、魔王をからかう歌がはやっている'},
 {k:'price',c:s=>s.job>=2,x:s=>{s.price=1;tie(s,'ank')},h:s=>s.job===1&&'先輩に、報酬が少ないと心配された'},
 {k:'lend',c:s=>s.m>=3&&s.m<=6&&s.gold>=50,ch:1},{k:'thx',c:s=>s.m>=6&&thk(s),x:thx},{k:'thx2',c:s=>s.m>=9&&thk(s),x:thx},
 {k:'tag',c:s=>s.m>=3&&(s.job>=4||s.fee),x:s=>tie(s,'mai'),h:s=>s.job===3&&'受付の人の名前を、まだ知らない'},
 {k:'dots',c:s=>s.tie.tri>=2&&s.fl.shop,ch:1,h:s=>s.tie.tri>=1&&s.fl.shop&&'「よろす屋」の看板は、まちがいでは？'},
 {k:'three',c:s=>s.tie.tri>=1&&s.tie.mos>=1&&s.m>=2,x:s=>{s.ask++;tie(s,'tri');tie(s,'mos')},h:s=>s.m>=1&&(s.tie.tri>=1)!==(s.tie.mos>=1)&&'講習で会った二人は、いまどうしているだろう'},
 {k:'draw',c:s=>s.tie.ter>=1&&s.gold<=120,x:s=>tie(s,'ter'),h:s=>s.tie.ter>=1&&'テラノも、金がなくて困っているらしい'},
 {k:'dream',c:s=>s.tie.ter>=2,h:s=>s.tie.ter===1&&'テラノは、自分の家の事を話したがらない'},
 {k:'step',c:s=>s.m>=3&&s.m!==7&&!s.ask,ch:1,h:s=>s.m===2&&!s.ask&&'先輩に、食べていないと心配された'},
 {k:'half',c:s=>s.gold>=550,x:s=>s.mood=Math.min(4,s.mood+1)},{k:'memo',c:s=>s.note.length>=3,h:s=>s.note.length===2&&'手帳の二つの事は、関係がありそうだ'},
 {k:'alone',c:s=>s.m===8&&tied(s)<=2,h:s=>s.m===6&&tied(s)<=2&&'今年は、祭りにさそえる人がいない'}];
const nextEv=s=>AUTO.find(e=>!s.ev.includes(e.k)&&e.c(s));
const hintOf=s=>{const e=AUTO.find(e=>!s.ev.includes(e.k)&&e.h&&!e.c(s)&&e.h(s));return e?e.h(s):null};
function runEv(s,e,yes=1){s.ev.push(e.k);if(e.k==='lend'&&yes)aid(s,'lend');if(e.x)e.x(s);if(e.k==='dots'&&yes)tie(s,'tri');if(e.k==='step'){tie(s,'ank');if(yes){s.ask++;s.hp=Math.min(100,s.hp+20)}}}
function turn(s){s.m++;s.fac={};s.hp=Math.min(100,s.hp+5)}
// 利息：10月と1月に金100（2026-12-25 持ち主と決定）。1回目は待ってもらえて、次が倍になる。2回続けて払えないとゲームオーバー（最初から）。
// ねらい：金を使いすぎた年と、稽古だけの年を、途中で困らせる。利息の分、借金は1300から1100にした。助けてもらえるのは年に1回
const IM=[6,9],intDue=s=>{const m=IM.find(m=>m>=s.m&&!s.fl['i'+m]);return m===undefined||s.m<3?null:{m,a:s.fl.late?200:100}};
const due=s=>GOAL+(s.m>=9&&s.fl.late?200:0); // 1月に初めて払えなかった時は、2月の返済に足す
const helper=s=>s.fl.helped?null:Object.entries(s.tie).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]).map(q=>q[0])[0]||null;
// 助けてもらった後は、もう待ってもらえない（両方使えると、散財しても終わらなかった）
const canWait=s=>!s.fl.late&&!s.fl.helped;
function payInt(s,help){const d=intDue(s);if(!d||d.m!==s.m)return'';s.fl['i'+s.m]=1;if(s.gold>=d.a){s.gold-=d.a;s.fl.late=0;return'paid'}if(help&&helper(s)){s.gold=0;s.fl.helped=1;s.fl.late=0;s.ask++;return'help'}if(!canWait(s)){s.fl.over=1;return'over'}s.fl.late=1;return'late'}
// ステゴの3つの力。1つ上がるごとの効き目と、3・6・10・15・22・30で身につく事（動きが変わる。sim.js の TR。../full/years.js の TW の剣と同じ文）
const STEP=[3,6,10,15,22,30],ST={b:{n:'丈夫さ',c:'#6ae09a',e:v=>`たおれにくさ ${Math.round((1+.15*(v-1))*100)}%`,t:[['守りの構え','技を使うと3秒、受けるダメージが3割へる'],['ふんばり','戦いで1回だけ、倒れずに立ち続ける'],['息をととのえる','敵の群れを倒すと、体力が回復する'],['どっしり','大技を受けても、よろけず、飛ばされない'],['割って入る','仲間が倒れる時、一度だけ、割って入って守る'],['不屈','ふんばった時、体力が6割もどり、敵を押し返す']]},a:{n:'攻撃',c:'#ffb050',e:v=>`剣の強さ ${Math.round((1+.1625*(v-1))*100)}%`,t:[['大ぶり','三回目の剣が、大きく強くなる'],['ふき飛ばし','三回目の剣で、敵をまとめてふき飛ばす'],['飛ぶ斬撃','三回目の剣が、遠くの敵にも届く'],['見切り斬り','見切ると、まわりの敵も、まとめて斬る'],['勢い','自分が敵を倒すと、気合いが1つもどる'],['とどめの剣','体力が3割を切った敵に、ダメージが1.5倍']]},t:{n:'速さ',c:'#7ad0ff',e:v=>`剣をふる速さ ${Math.round(qk(v)*100)}%`,t:[['見切り上手','敵の大技を、見切りやすくなる'],['二連斬り','二回目の剣が、2回当たる'],['先手','戦いの始めから、気合いが多い'],['手なれた技','自分の小さい技が、3回に1回、気合いなしで出る'],['三連斬り','一回目の剣も、2回当たる'],['つぎの一手','必殺技を使うと、気合いが3つもどる']]}};
const qk=v=>Math.min(1.8,1+.07*(v-1)),lvl=v=>STEP.filter(q=>v>=q).length,trs=s=>({b:lvl(s.lv.b),a:lvl(s.lv.a),t:lvl(s.lv.t)});
// 戦いの始めに、身についている事を見せる
const showT=s=>['b','a','t'].map(k=>{const i=lvl(s.lv[k]);return`<span style="--c:${ST[k].c}"><b>${ST[k].n} ${s.lv[k]}</b>${i?ST[k].t[i-1][0]:''}</span>`}).join('');
// 戦いの中身。s の力と縁を、戦闘の数に直す
// 雑魚（大きな魔物のほか）の体力。固いと言われたので下げた（持ち主 2026-12-25）
let ZK=.45;
const FT_={grass:{u:['toma','mio','rin'],w:[['goblin','goblin'],['goblin','slime','goblin']],e:0.55,a:1.9,n:'布告の草地'},cart:{u:['toma','mio'],w:[['hound'],['hound','goblin']],e:0.42,a:2.4,n:'荷車を守る'},store:{u:['toma','mio','rin'],w:[['hound','goblin'],['hound','hound','goblin']],e:0.72,a:2.4,n:'夜の倉庫'},big:{u:['toma','teB'],w:[['orc']],e:.66,a:1.15,n:'大きな魔物'},road:{u:null,w:[['hound','goblin'],['orc','goblin']],e:0.6,a:1.7,n:'街道の魔物'},lesson:{u:['toma','mio','rin'],w:[['slime','slime']],e:0.5,a:1,n:'ギガノの講習',tut:1},raid:{u:['toma','mio','rin'],w:[['goblin','hound','goblin'],['orc','goblin','mage']],e:0.55,a:1.75,n:'襲撃'}};
const WHO={mio:'tri',rin:'mos',teB:'ter'};
function pals(s){const o=[['mio','tri'],['rin','mos'],['teB','ter']].filter(([,k])=>s.tie[k]).sort((a,b)=>s.tie[b[1]]-s.tie[a[1]]).slice(0,2).map(a=>a[0]);const r=['toma',...o];return r.sort((a,b)=>'toma teB mio rin'.split(' ').indexOf(a)-'toma teB mio rin'.split(' ').indexOf(b))}
const PL_={grass:'fl',cart:'tr',store:'wl',big:'tr',road:'tr',lesson:'fl',raid:'tw'};
function fight(s,k){const F=FT_[k],u=F.u||pals(s),L=s.lv,sol=u.length===1?.6:u.length===2?.85:1;return{y:k,pl:PL_[k],tm:k==='raid'||k==='store'?0:'d',u,w:F.w,em:F.e*sol,zk:ZK,ea:F.a*(u.length===1?.7:1)*(s.fl.foe&&k==='raid'?.88:1),tut:F.tut,lock:['maai','candy','fire','guard'],kt:.95+.06*(L.t-1),ct:1/(1+.04*(L.t-1)),q:qk(L.t),tr:trs(s),show:F.tut?'':showT(s),
 mod:id=>id==='toma'?{hp:.8+.12*(L.b-1)+.2*s.eq.ar,atk:.8+.13*(L.a-1)+.22*s.eq.w}:typeof F!=='undefined'&&F.mate?F.mate(id,1):{hp:1.04,atk:1.06} /* 2026-12-30 遊んだ記録があれば、その力と装備。無ければ力3（years.js の MLV） */ /* 仲間は、その人の1年ぶん自分で育つ。親しさやステゴの力では強くならない（持ち主 2026-12-25）。その人の年を作ったら、遊んだ力に置きかえる */}}
// 勝ち負けの見こみ（言葉で出す）。X0 は、五分五分になる強さ。自動の測定（../year1/README.md）から決めた
const X0={grass:-6,cart:-6,store:-5,big:4,road:-1,raid:5};
const edge=(s,f)=>pw(s)-3-X0[f]-(f==='road'?[0,15,2,0][pals(s).length]:0);
const odds=(s,f)=>{const x=edge(s,f);return x<-4?'まず負ける':x<-1.3?'分が悪い':x<1.3?'五分五分':x<5?'勝てそう':'まず勝てる'};
if(typeof module!=='undefined')module.exports={thk,AID,aid,edge,canWait,due,intDue,payInt,helper,ST,STEP,lvl,setZK:v=>ZK=v,GOAL,ML,MOOD,TOWN,JOB,ONLY,AUTO,mkS,prev,act,fac,price,nextEv,hintOf,runEv,turn,fight,tied,can,pw,T,pals,FT_,odds,X0,WHO};
