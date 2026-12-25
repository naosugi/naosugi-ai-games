// ステゴの1年目：数の試作（画面なし）。台本は ../../script/1-stego.md
// 見たい事：①遊び方で、見る場面が変わるか ②借金が、返せたり返せなかったりするか
const GOAL=1300,MON=[4,5,6,7,8,9,10,12,1,2]; // 11月と3月は要所だけ
const mk=()=>({gold:0,hp:80,mood:0,pow:0,tie:{ank:0,ter:0,tri:0,mos:0,mai:0},ask:0,note:new Set(),job:0,tr:0,pot:0,fee:0,price:0,down:0,ev:[],sc:new Set(),warn:0,said:0,letter:0,m:4});
const JOB={4:[60],5:[95,1],6:[70],7:[95,1],8:[75],9:[50,1],10:[80],12:[80],1:[85],2:[150,1]};
const pay=(s,g)=>Math.round(g*(1+.35*s.price+.2*s.fee));
const ACT={
 job(s){if(s.down)return 0;const[g,b]=JOB[s.m];s.job++;let w=1;if(b){w=Math.random()<.62+s.pow*.05;s.sc.add('戦闘'+s.m)}s.gold+=Math.round(pay(s,g)*(w?1:.5)*1.62);s.hp-=b?28:20;if(b)s.pow+=1;
  if(s.m===5){s.note.add('日付');s.tie.tri++;s.tie.mos++}if(s.m===7)s.tie.ank++;if(s.m===9){s.note.add('札');s.tie.ter++}if(s.m===10)s.note.add('絵');s.sc.add('仕事'+s.m);return 1},
 train(s){s.tr++;s.pow+=s.mood>0?3:2;s.hp-=25;if(s.tr===3){s.tie[s.tie.ter>s.tie.ank?'ter':'ank']++;s.sc.add('稽古の相手')}s.sc.add('稽古'+Math.min(3,s.tr));return 1},
 pot(s){s.pot++;s.hp+=[0,20,35,50,50][Math.min(4,s.pot)];s.mood=Math.min(2,s.mood+1);if(s.pot===2)s.tie.ank++;if(s.pot===3){s.ask++;s.tie.mai++;s.tie.ter++}s.sc.add('鍋'+Math.min(4,s.pot));return 1},
 only(s){const m=s.m;s.sc.add('限定'+m);s.hp-=[5,8].includes(m)?(m===8?25:5):5;
  if(m===4)s.pow+=2;if(m===5){s.fee=1;s.ask++;s.tie.mai++;s.gold+=20}if(m===6)s.tie.tri++;if(m===7)s.note.add('軽い箱');if(m===8){s.note.add('空の箱');s.tie.mos++;s.tie.tri++;s.pow+=1;s.gold+=30}if(m===9){s.letter=1;s.mood++}
  if(m===10&&s.ev.includes('歌は三番まで')){s.warn=Math.random()<.7?1:0;if(s.warn)s.sc.add('詩人に知らせた')}if(m===12&&s.tie.mos)s.note.add('同じ数');
  if(m===1){s.said=1;const T=Object.values(s.tie).filter(v=>v>0);s.gold+=250+T.length*100;s.sc.add('言えた')}if(m===2)s.gold+=400;return 1}};
const T=s=>Object.values(s.tie).reduce((a,b)=>a+b,0);
const AUTO=[['床の上',s=>s.hp<=0,s=>{s.hp=45;s.down=2;if(Math.random()<.5)s.ask++},9],
 ['歌は三番まで',s=>s.m<=9&&s.tie.mos>=1&&s.note.size>=1&&s.m>=8],['牛が一頭',s=>s.m===12],['空の椅子',s=>s.m===10],
 ['いくらです',s=>s.job>=2,s=>{s.price=1;s.tie.ank++}],['名札',s=>s.job>=4||s.fee,s=>s.tie.mai++],['点々',s=>s.tie.tri>=2,s=>s.tie.tri++],['三人の昼',s=>s.tie.tri&&s.tie.mos,s=>s.ask++],
 ['師匠の寝言',s=>s.tie.ter>=2],['引き分け',s=>s.tie.ter>=1&&s.gold<=100,s=>s.tie.ter++],['夜の石段',s=>s.m!==4&&s.m!==5&&s.m!==6&&!s.ask,s=>{if(Math.random()<.5)s.ask++;s.tie.ank++}],
 ['半分',s=>s.gold>=650],['手帳',s=>s.note.size>=3],['ひとりの冬',s=>s.m===12&&T(s)<=1]];
// 言えるようになる条件：頼った事が2回、または1回でも、親しい人が十分いる
const can=s=>s.ask>=2||s.ask>=1&&T(s)>=5;
function year(pol){const s=mk();for(const m of MON){s.m=m;if(s.down)s.down--;const o=['job','train','pot','only'].filter(k=>!(k==='job'&&s.down)&&!(k==='only'&&m===1&&!can(s)));let k=pol(s,o);if(!o.includes(k))k='pot';ACT[k](s);s.hp=Math.min(100,s.hp+8);
  const e=AUTO.find(([n,c,,x])=>(x||!s.ev.includes(n))&&c(s));if(e){s.ev.push(e[0]);e[2]&&e[2](s);s.sc.add('自動・'+e[0])}
  if(m===10){s.sc.add('襲撃：'+['ank','ter','tri','mos'].filter(q=>s.tie[q]>=(q==='ank'?2:1)).join('+'))}}
 s.paid=s.gold>=GOAL;return s}
const R=a=>a[Math.random()*a.length|0];
const POL={'でたらめ':(s,o)=>R(o),'金だけ':(s)=>s.hp<30?'pot':'job','金・人にも頼る':s=>s.hp<30?'pot':s.m===5||s.m===1?'only':s.pot<3&&s.m>=8?'pot':'job','強くなる':s=>s.hp<35?'pot':s.m===1?'only':'train','人と関わる':s=>s.hp<30?'pot':[6,8,10,12,1].includes(s.m)?'only':[5,7,9].includes(s.m)?'job':'pot','調べる':s=>s.hp<30?'pot':[7,8,10,12].includes(s.m)?'only':[5,9].includes(s.m)?'job':'train'};
if(require.main===module){const N=4000,all=new Set(),sets={};for(const k in POL){const c={};let p=0,sd=0,n=0,w=0,no=0,g=0;for(let i=0;i<N;i++){const s=year(POL[k]);p+=s.paid;sd+=s.said;w+=s.pow;no+=s.note.size;g+=s.gold;n+=s.sc.size;for(const e of s.sc){c[e]=(c[e]||0)+1;all.add(e)}}sets[k]=c;console.log(k.padEnd(8,'　'),'返せた'+Math.round(p/N*100)+'%','言えた'+Math.round(sd/N*100)+'%','金'+Math.round(g/N),'力'+(w/N).toFixed(1),'手帳'+(no/N).toFixed(1),'見た場面'+(n/N).toFixed(0))}
 const base=[...all].filter(e=>!e.startsWith('襲撃'));console.log('場面の種類',base.length,'　襲撃の顔ぶれ',[...all].filter(e=>e.startsWith('襲撃')).length+'通り');
 const ks=Object.keys(POL).slice(1);let o=[];for(let i=0;i<300;i++){const a=year(POL[R(ks)]),b=year(POL[R(ks)]);const A=[...a.sc],B=b.sc;o.push(A.filter(e=>B.has(e)).length/new Set([...A,...B]).size)}console.log('ちがう2周で、同じ場面の割合',Math.round(o.reduce((x,y)=>x+y)/o.length*100)+'%');
 const D=sets['でたらめ'];console.log('自動の起きる割合（でたらめ）',AUTO.map(([n])=>n+Math.round((D['自動・'+n]||0)/N*100)).join(' '));
 for(const k of ks)console.log(k,AUTO.map(([n])=>n).filter(n=>(sets[k]['自動・'+n]||0)>N*.3).join('・'))}
module.exports={year,POL,AUTO}
