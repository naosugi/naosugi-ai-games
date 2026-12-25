// ステゴの1年目：遊びの規則（画面なしでも動く）。話の文は story.js、画面は ui.js
// ねらい：目当てを1つ決めても、毎月同じボタンにならないこと
//  ①11月は力と縁、2月は金。両方に足りる時間はない ②町の事情が毎月ちがい、来月の分だけ先に見える
//  ③同じ事を続けると効きが悪い ④施設（時間は進まない）が、金の使い道になる
const GOAL=1300,ML=['4','5','6','7','8','9','10','11','12','1','2','3']; // 11月と3月は選択なし
const MOOD=['絶不調','不調','ふつう','好調','絶好調'],MK=[.6,.8,1,1.25,1.5]; // 調子は、力の伸びだけに効く（持ち主と決定）
const PLAN={b:{n:'たおれない体',d:'体が伸びやすい'},a:{n:'一撃の重さ',d:'攻撃が伸びやすい'},t:{n:'手数の多さ',d:'気合いと詠唱が速くなる'}};
const JOB={0:{n:'犬をさがす',g:70,h:15},1:{n:'布告の草地へ行く',g:95,h:30,f:'grass'},2:{n:'雨もりを直す',g:90,h:20},3:{n:'荷車を守る',g:125,h:30,f:'cart'},4:{n:'畑の虫をはらう',g:90,h:20},5:{n:'「大きな魔物」を追う',g:130,h:35,f:'big'},6:{n:'新しい魔王の絵を貼る',g:85,h:15},8:{n:'祭りの灯りをつるす',g:95,h:20},9:{n:'雪おろし',g:110,h:30},10:{n:'街道の魔物を追う',g:190,h:35,f:'road'}};
const ONLY={0:{n:'講習の片づけを手伝う',h:15,see:'力の伸び'},1:{n:'手数料のことを聞く',h:20,see:'これからの稼ぎ'},2:{n:'雨やどりに、店へ',c:30,see:'？'},3:{n:'スピノの店を見に行く',h:20,see:'？'},4:{n:'倉庫番を受ける',g:40,h:30,f:'store',see:'？'},5:{n:'妹に手紙と仕送りを出す',c:50,see:'調子'},6:{n:'詩人の歌を聞く',c:15,see:'？'},8:{n:'協会の人をさがす',h:15,see:'？'},9:{n:'掲示板に、紙を貼る',see:'この年の問い'},10:{n:'父の剣を、質屋へ',g:400,see:'剣を手放す'}};
// 町の事情。x は効き目（仕事の金・稽古の伸び・鍋の調子・施設の値段など）
const TOWN={calm:{n:'おだやかな月',d:'変わった事はない'},rush:{n:'人手が足りない',d:'仕事の金が1.6倍',job:1.6},giga:{n:'ギガノが原っぱに来ている',d:'稽古の伸びが1.6倍',tr:1.6},feast:{n:'だれかの大かせぎ',d:'鍋で調子がもう1つ上がる',pot:1},slow:{n:'仕事が少ない',d:'仕事の金が6割',job:.6},sale:{n:'市の日',d:'道具屋が3割引き',sale:.7},heat:{n:'つかれやすい天気',d:'仕事と稽古の体力が、10多くへる',tire:10}};
const pick=(a,r=Math.random)=>a[r()*a.length|0];
function deck(r=Math.random){ // 1年ぶんの事情。良い月と悪い月が、かならず両方来る
 const d=['rush','rush','giga','giga','feast','slow','sale','heat','calm','calm'];for(let i=d.length-1;i>0;i--){const j=r()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}d[0]=d[0]==='slow'?'calm':d[0];d.splice(7,0,'calm');d.push('calm');return d}
const mkS=(plan='b',r)=>({v:2,m:0,gold:20,hp:80,mood:2,plan,lv:{b:1,a:1,t:1},tie:{ank:0,ter:0,tri:0,mos:0,mai:0},ask:0,note:[],hist:[],pot:0,tr:0,job:0,price:0,fee:0,eq:{w:0,ar:0},fac:{},town:deck(r),ev:[],fl:{},log:[]});
const tied=s=>Object.values(s.tie).reduce((a,b)=>a+b,0),T=s=>TOWN[s.town[s.m]]||TOWN.calm,last=(s,k)=>s.hist[s.hist.length-1]===k;
const can=s=>s.ask>=2||s.ask>=1&&tied(s)>=5; // 「足りません」と言える所まで来たか
const pw=s=>s.lv.b+s.lv.a+s.lv.t+s.eq.w*1.5+s.eq.ar*1.5;
// 選ぶ前に見せる増減
function prev(s,k){const t=T(s),o={};if(k==='job'){const j=JOB[s.m];if(!j)return null;o.n=j.n;o.f=j.f;o.gold=Math.round(j.g*(t.job||1)*(1+.3*s.price+.22*s.fee)*(s.fl.hurt?.65:1));o.hp=-(j.h+(t.tire||0));if(last(s,'job'))o.mood=-1}
 if(k==='train'){o.n='稽古をする';o.grow=3*(t.tr||1)*MK[s.mood]*(last(s,'train')?.6:1);o.hp=-(30+(t.tire||0));if(last(s,'train'))o.note='続けると、伸びにくい'}
 if(k==='pot'){o.n=['鍋のそばを通る','鍋のそばに座る','鍋を食べる','鍋をよそう'][Math.min(3,s.pot)];o.hp=last(s,'pot')?35:50;o.mood=1+(t.pot||0)}
 if(k==='only'){const j=ONLY[s.m];if(!j)return null;o.n=j.n;o.f=j.f;o.only=1;if(j.g)o.gold=j.g;if(j.c)o.gold=-j.c;if(j.h)o.hp=-(j.h+(j.f?(t.tire||0):0));o.see=j.see;if(s.m===9&&!can(s))o.no='まだ、書けない'}
 if(o.hp<0&&s.hp+o.hp<0)o.no='体力が足りない';if(o.gold<0&&s.gold+o.gold<0)o.no='金が足りない';return o}
function grow(s,p,r=Math.random){const w={b:{b:.6,a:.2,t:.2},a:{b:.2,a:.6,t:.2},t:{b:.2,a:.2,t:.6}}[s.plan],g={b:0,a:0,t:0};let n=Math.floor(p)+(r()<p%1?1:0);while(n-->0){const q=r();const k=q<w.b?'b':q<w.b+w.a?'a':'t';s.lv[k]++;g[k]++}return g}
const tie=(s,k,n=1)=>{s.tie[k]+=n},note=(s,k)=>{if(!s.note.includes(k))s.note.push(k)};
// 選んだ事を行う。戦いは、先に勝ち負けを決めてから win で渡す
function act(s,k,win=1,x={}){const o=prev(s,k),b={gold:s.gold,hp:s.hp,mood:s.mood,lv:{...s.lv}};if(!o||o.no)return null;let g=o.gold||0;if(k==='job'&&o.f&&!win)g=Math.round(g*.35);s.gold+=g;s.hp=Math.max(0,Math.min(100,s.hp+(o.hp||0)));s.mood=Math.max(0,Math.min(4,s.mood+(o.mood||0)));if(o.grow)grow(s,o.grow);
 if(o.f&&win){grow(s,1);if(s.mood<2)s.mood++}const m=s.m;
 if(k==='job'){s.job++;if(m===1){note(s,'日付');tie(s,'tri');tie(s,'mos')}if(m===3)tie(s,'tri');if(m===5){note(s,'札');tie(s,'ter')}if(m===6)note(s,'絵')}
 if(k==='train'){s.tr++;if(s.tr===3)tie(s,s.tie.ter>s.tie.ank?'ter':'ank')}
 if(k==='pot'){s.pot++;if(s.pot===2)tie(s,'ank');if(s.pot===3){s.ask++;tie(s,'mai');tie(s,'ank')}if(s.pot>3)tie(s,pick(['ank','ter','mai']))}
 if(k==='only'){if(m===0){grow(s,2)}if(m===1){s.fee=1;s.ask++;tie(s,'mai')}if(m===2)tie(s,'tri');if(m===3)note(s,'軽い箱');if(m===4){note(s,'空の箱');tie(s,'mos');tie(s,'tri')}if(m===5){s.fl.letter=1;s.ask++;s.mood=Math.min(4,s.mood+2)}if(m===6){s.mood=Math.min(4,s.mood+1);if(x.warn){s.fl.warn=1;tie(s,'mos')}}if(m===8&&s.tie.mos)note(s,'同じ数');if(m===9){s.fl.said=1;const n=Object.values(s.tie).filter(v=>v).length;s.fl.got=150+n*50+tied(s)*8;s.gold+=s.fl.got}if(m===10){if(x.keep)s.gold-=400;else s.fl.pawn=1}}
 s.hist.push(k);return{o,g,b}}
// 施設：1か月に1回ずつ。時間は進まない
const price=(s,k)=>k==='inn'?45:k==='bar'?30:Math.round((k==='w'?[110,190][s.eq.w]:[90,170][s.eq.ar])*(T(s).sale||1));
function fac(s,k){const p=price(s,k),id=k==='w'||k==='ar'?'tool':k;if(s.fac[id]||s.gold<p||(id==='tool'&&s.eq[k]>=2))return 0;s.gold-=p;s.fac[id]=1;if(k==='inn')s.hp=Math.min(100,s.hp+35);else if(k==='bar')s.mood=Math.min(4,s.mood+1);else s.eq[k]++;return 1}
// 月の終わりに、条件を満たしたら自動で1つ。hint は、あと少しの時に見える「気配」
const AUTO=[
 {k:'song',c:s=>s.m>=3&&s.m<=5&&s.tie.mos>=1&&s.note.length>=1,h:s=>s.m<=4&&s.tie.mos>=1&&'協会の人が、何か言いたそうにしている'},
 {k:'cow',c:s=>s.m===8,h:s=>s.m===6&&'村から、しばらく手紙が来ていない'},{k:'chair',c:s=>s.m===6,h:s=>s.m===5&&'広場の歌が、このごろ大きな声になった'},
 {k:'price',c:s=>s.job>=2,x:s=>{s.price=1;tie(s,'ank')},h:s=>s.job===1&&'アンキロが、おれの報酬袋を見て、ため息をついた'},
 {k:'tag',c:s=>s.m>=3&&(s.job>=4||s.fee),x:s=>tie(s,'mai'),h:s=>s.job===3&&'受付の人に、まだ名前を聞けていない'},
 {k:'dots',c:s=>s.tie.tri>=2&&s.fl.shop,ch:1,h:s=>s.tie.tri>=1&&s.fl.shop&&'あの店の看板の事が、頭からはなれない'},
 {k:'three',c:s=>s.tie.tri>=1&&s.tie.mos>=1&&s.m>=2,x:s=>{s.ask++;tie(s,'tri');tie(s,'mos')},h:s=>s.m>=1&&(s.tie.tri>=1)!==(s.tie.mos>=1)&&'講習の三人が、そろわない'},
 {k:'draw',c:s=>s.tie.ter>=1&&s.gold<=120,x:s=>tie(s,'ter'),h:s=>s.tie.ter>=1&&'テラノの財布も、軽そうだ'},
 {k:'dream',c:s=>s.tie.ter>=2,h:s=>s.tie.ter===1&&'テラノは、家の話になると急に声が大きくなる'},
 {k:'step',c:s=>s.m>=3&&s.m!==7&&!s.ask,ch:1,h:s=>s.m===2&&!s.ask&&'アンキロが、肉を持ってこっちを見ている'},
 {k:'half',c:s=>s.gold>=650,x:s=>s.mood=Math.min(4,s.mood+1)},{k:'memo',c:s=>s.note.length>=3,h:s=>s.note.length===2&&'手帳の二つの事が、つながりそうな気がする'},
 {k:'alone',c:s=>s.m===8&&tied(s)<=2,h:s=>s.m===6&&tied(s)<=2&&'となりの席が、いつも空いている'}];
const nextEv=s=>AUTO.find(e=>!s.ev.includes(e.k)&&e.c(s));
const hintOf=s=>{const e=AUTO.find(e=>!s.ev.includes(e.k)&&e.h&&!e.c(s)&&e.h(s));return e?e.h(s):null};
function runEv(s,e,yes=1){s.ev.push(e.k);if(e.x)e.x(s);if(e.k==='dots'&&yes)tie(s,'tri');if(e.k==='step'){tie(s,'ank');if(yes){s.ask++;s.hp=Math.min(100,s.hp+20)}}}
function turn(s){s.m++;s.fac={};s.hp=Math.min(100,s.hp+5)}
// 戦いの中身。s の力と縁を、戦闘の数に直す
const FT_={grass:{u:['toma','mio','rin'],w:[['goblin','goblin'],['goblin','slime','goblin']],e:0.55,a:1.6,n:'布告の草地'},cart:{u:['toma','mio'],w:[['hound'],['hound','goblin']],e:0.42,a:2.0,n:'荷車を守る'},store:{u:['toma','mio','rin'],w:[['hound','goblin'],['hound','hound','goblin']],e:0.72,a:1.8,n:'夜の倉庫'},big:{u:['toma','teB'],w:[['orc']],e:0.55,a:1.15,n:'大きな魔物'},road:{u:null,w:[['hound','goblin'],['orc','goblin']],e:0.6,a:1.6,n:'街道の魔物'},lesson:{u:['toma','mio','rin'],w:[['slime','slime']],e:0.5,a:1,n:'ギガノの講習',tut:1},raid:{u:['toma','mio','rin'],w:[['goblin','hound','goblin'],['orc','goblin','mage']],e:0.55,a:1.5,n:'襲撃'}};
const WHO={mio:'tri',rin:'mos',teB:'ter'};
function pals(s){const o=[['mio','tri'],['rin','mos'],['teB','ter']].filter(([,k])=>s.tie[k]).sort((a,b)=>s.tie[b[1]]-s.tie[a[1]]).slice(0,2).map(a=>a[0]);const r=['toma',...o];return r.sort((a,b)=>'toma teB mio rin'.split(' ').indexOf(a)-'toma teB mio rin'.split(' ').indexOf(b))}
function fight(s,k){const F=FT_[k],u=F.u||pals(s),L=s.lv,sol=u.length===1?.6:u.length===2?.85:1;return{y:k,u,w:F.w,em:F.e*sol,ea:F.a*(u.length===1?.7:1),tut:F.tut,lock:['maai','candy','fire','guard'],kt:.95+.05*(L.t-1),cs:1/(1+.03*(L.t-1)),
 mod:id=>id==='toma'?{hp:.8+.1*(L.b-1)+.2*s.eq.ar,atk:.8+.11*(L.a-1)+.22*s.eq.w}:{hp:.76+.09*Math.min(5,s.tie[WHO[id]]||0)+.03*(pw(s)-3),atk:.76+.09*Math.min(5,s.tie[WHO[id]]||0)+.03*(pw(s)-3)}}}
// 勝ち負けの見こみ（言葉で出す）。X0 は、五分五分になる強さ。自動の測定（../year1/README.md）から決めた
const X0={grass:-6,cart:-6,store:-4,big:6,road:5.5,raid:10.5};
const odds=(s,f)=>{const u=FT_[f].u||pals(s),t=u.slice(1).reduce((a,q)=>a+(s.tie[WHO[q]]||0),0)/Math.max(1,u.length-1),x=pw(s)-3+1.5*t-X0[f];return x<-4?'まず負ける':x<-1.3?'分が悪い':x<1.3?'五分五分':x<5?'勝てそう':'まず勝てる'};
if(typeof module!=='undefined')module.exports={GOAL,ML,MOOD,TOWN,JOB,ONLY,AUTO,mkS,prev,act,fac,price,nextEv,hintOf,runEv,turn,fight,tied,can,pw,T,pals,FT_,odds,X0,WHO};
