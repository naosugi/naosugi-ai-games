// 数字の調整用。index.html のルール部分だけを取り出して、画面なしで何百回も遊ぶ
// 使い方: node dev/sim.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const a=src.indexOf('/*__ENGINE_START__*/'),b=src.indexOf('/*__GOALS_END__*/');
eval(src.slice(a,b).replace(/^const |^let /gm,'var '));
function fightSky(G,seed,use){const [b,rd0]=skyArmy(G);const rd=rd0;const st=createBattle(b,rd,seed);if(everyone(G).some(x=>x.deeds.niko!=null||x.marks.nikoCall))st.callsLeft[0]++;if(b[0].supply)st.us.forEach(u=>{if(u.side===0){u.d.hp*=1.15;u.hp=u.d.hp;}});if(use)st.live=true;let g=0;while(!st.done&&g++<4000){stepBattle(st);if(use){let id=autoCall(st,0);if(id<0&&st.last)id=st.us.find(u=>u.side===0&&callable(st,u)).id;if(id>=0)callUnit(st,id);}st.events.length=0;}return st.result==='win';}
function step(G,r,k,R,c){const names=G.rows.map(x=>x.name),pb=passBy(G,k,r.t),nw=news(G);let hit=pb?1:0;if(nw.some(n=>n.by||n.changed))hit=1;const res=doMonth(G,k);if((res.mods||[]).some(m=>m.by!==r.name))hit=1;
  const run1=ev=>{const cs=ev.choices.filter(x=>!x.off),ch=cs[Math.floor(R()*cs.length)];ch.go(r,G);if(CONPICK[ch.mark])add(r,{con:CONPICK[ch.mark]});if(ev.back&&CONPAY[ev.id.slice(4)])add(r,{con:CONPAY[ev.id.slice(4)]});if(ch.mark)setMark(r,ch.mark,r.t,ch.label,ev.place);c.sc++;if(ev.back)c.pay++;if(ev.back||ev.person||names.some(n=>JSON.stringify(ev.lines).includes(n)))hit=1;};
  if(!r.end){const p=payoffFor(G,r.t);if(p)run1(p.ev);const ev=eventFor(G,res,!!p);if(ev)run1(ev);}else{const p=null;}
  c.m+=hit;(r.hpAt=r.hpAt||{})[r.t]=r.hp;return res;}
function play(G,job,name,seed,pol){const r=newRun(G,job,name,seed),R=mulberry32(seed+5),c={m:0,pay:0,sc:0},log=[];
 while(r.t<=12&&!r.end){let k;if(r.sick){r.sick=0;r.broke=0;k='sick';}else if(r.broke){r.broke=0;k='scrape';}else{const A=actsFor(G,r.t).filter(a=>!a.lock);k=pol(G,r,A,R);if(!A.find(a=>a.k===k))k='rest';}
  step(G,r,k,R,c);log.push(k==='sick'?'寝込':'');if(r.end)break;r.t++;}
 return{r,c,log};}
const only=k=>{const f=(G,r,A)=>A.find(a=>a.k===k)&&(ACTS[k].gold>=0||!ACTS[k].gold||r.gold+ACTS[k].gold>=0)?k:'rest';return f;};
const loop=(...ks)=>{let i=0;return(G,r,A)=>{const k=ks[(r.t-1)%ks.length];return A.find(a=>a.k===k)?k:'rest';};};
const smart=(aim)=>(G,r,A,R)=>{const has=k=>A.find(a=>a.k===k),t=r.t;const okp=k=>has(k)&&chance(G,k,t,r.hp,r.pow);
  if(r.hp<(aim==='push'?35:48))return'rest';
  if(r.job==='K'){if(aim!=='money'&&okp('road')>0.68)return'road';if(okp('mine')>0.7)return'mine';if(aim==='people'&&t===2)return'market';if(aim==='people'&&t===3&&has('road')&&okp('road')>.3)return'road';if(has('fort')&&aim!=='push'&&r.gold<60)return'fort';if(aim==='people'&&(t===5||t===9))return'market';if(aim==='people'&&t===8)return'tavern';if(r.gold<10)return'job';if(aim==='money')return'job';return R()<.25&&r.gold>8?'tavern':'train';}
  if(has('hire')&&r.gold>=56&&aim!=='money')return'hire';if(has('arrow')&&r.gold>=66&&aim!=='money')return'arrow';if(has('deliver')&&r.stock>0)return'deliver';if(aim==='people'&&t===2)return'sell';if(t===3&&aim==='people')return'buy';if(r.stock>0)return'sell';if(r.gold>=25&&r.stock<1&&R()<.6)return'buy';return R()<.3?'shoot':'sell';};
const stat=(nm,job,mk,n=300)=>{let a={pow:0,gold:0,dead:0,road:0,dragon:0,deeds:0,hurt:0,arrow:0};for(let i=0;i<n;i++){const G=newWorld();const {r,log}=play(G,job,'A',i*7919+3,mk());a.pow+=r.pow;a.gold+=r.gold;if(r.end)a.dead++;if(r.deeds.road!=null)a.road++;if(r.deeds.dragon!=null)a.dragon++;if(r.deeds.arrow!=null)a.arrow++;a.deeds+=Object.keys(r.deeds).length;a.hurt+=log.filter(x=>/寝込/.test(x)).length;}
 console.log(job,nm.padEnd(12,'　'),'力',(a.pow/n).toFixed(0).padStart(3),'金',(a.gold/n).toFixed(0).padStart(4),'した事',(a.deeds/n).toFixed(1),'山賊',(a.road/n*100).toFixed(0)+'%','竜',(a.dragon/n*100).toFixed(0)+'%','矢',(a.arrow/n*100).toFixed(0)+'%','死',(a.dead/n*100).toFixed(0)+'%','寝込み',(a.hurt/n).toFixed(1));};
stat('稽古だけ','K',()=>only('train'));stat('依頼だけ','K',()=>only('job'));stat('休むだけ','K',()=>only('rest'));stat('稽古と休み','K',()=>loop('train','rest'));stat('稽古2休1','K',()=>loop('train','train','rest'));stat('依頼・稽古・休','K',()=>loop('job','train','rest'));stat('考えて強さ','K',()=>smart('pow'));stat('無理をする','K',()=>smart('push'));stat('人に使う','K',()=>smart('people'));stat('金に使う','K',()=>smart('money'));
stat('店番だけ','Y',()=>only('sell'));stat('稽古だけ','Y',()=>only('shoot'));stat('仕入れ・店番','Y',()=>loop('buy','sell'));stat('仕入店番稽古休','Y',()=>loop('buy','sell','shoot','rest'));stat('考えて','Y',()=>smart('pow'));stat('人に使う','Y',()=>smart('people'));stat('金に使う','Y',()=>smart('money'));
// ===== 目標どおりに遊ぶ人：画面に出る目標だけを見て動く =====
const guided=(G,r,A,R)=>{const has=k=>A.find(a=>a.k===k),t=r.t,K=r.job==='K',g=id=>goalsOf(G).find(x=>x.id===id&&!x.ok&&!x.miss),ch=k=>has(k)?chance(G,k,t,r.hp,r.pow):0,tr=K?'train':'shoot',ok=k=>has(k)&&(r.gold+(eff(G,k,t).gold||0)>=0);
  if(g('niko')&&t===2)return K?'market':'sell';if(g('elza')&&t===3)return K?'job':'buy';if(g('val')&&t>=8&&!r.met.val)return'tavern';
  if(K){if(g('road')&&ch('road')>=(t>=6?.45:.7))return'road';if(g('dragon')&&ch('mine')>=.7)return'mine';if(r.hp<45)return'rest';if(r.con<2||(r.con<3&&R()<.4))return r.gold>=4?'tavern':'market';if(g('cage')&&has('fort'))return'fort';return ok('train')?'train':'job';}
  if(g('road')&&ok('hire'))return'hire';if(g('arrow')&&ok('arrow'))return'arrow';if(r.hp<30)return'rest';if(r.con<2)return'tavern';if(g('feed')&&has('deliver')&&r.stock>0)return'deliver';
  const need=g('road')?-eff(G,'hire',Math.max(2,t)).gold+7:g('arrow')&&t>=5?67:14;if(r.gold<need){if(r.stock>0)return'sell';return r.gold>=30&&t%2?'buy':'sell';}return'shoot';};
{const N=80,seq=[],pts=[];
 for(let i=0;i<N;i++){const G=newWorld();for(let k=0;k<6;k++){const {r,c}=play(G,'KY'[(k+i)%2],'人'+k,i*977+k*31+1,guided);let w=0;const sp=r.end?0:skyPower(G).sum;if(!r.end){for(let s=0;s<6;s++)w+=fightSky(G,s*7+i,true)/6;pts.push([sp,w]);}
  const gs=goalsOf(G);(seq[k]=seq[k]||[]).push([w,sp,gs.filter(x=>x.ok).length,gs.length,r.pow,r.con,c.pay,r.end?1:0]);endYear(G,false);}}
 seq.forEach((x,k)=>{const m=j=>x.reduce((t,y)=>t+y[j],0)/x.length;console.log(`${k+1}周目 勝つ ${(m(0)*100).toFixed(0)}%　空を閉じる力 ${m(1).toFixed(0)}　目標 ${m(2).toFixed(1)}/${m(3).toFixed(1)}　力 ${m(4).toFixed(0)}　調子 ${m(5).toFixed(1)}　届いた ${m(6).toFixed(1)}　死 ${(m(7)*100).toFixed(0)}%`);});
 const b={};pts.forEach(([p,w])=>{const q=Math.floor(p/50)*50;(b[q]=b[q]||[]).push(w);});console.log('空を閉じる力ごとの勝率',Object.entries(b).map(([q,a])=>`${q}:${(a.reduce((x,y)=>x+y,0)/a.length*100).toFixed(0)}%(${a.length})`).join(' '));}
{for(const J of ['K','Y']){const c={},N=300,when={};for(let i=0;i<N;i++){const G=newWorld();const {r}=play(G,J,'A',i*7919+3,guided);for(const g of goalsOf(G)){c[g.id]=c[g.id]||[g.s,0];if(g.ok)c[g.id][1]++;}if(r.deeds.road!=null)when[r.deeds.road]=(when[r.deeds.road]||0)+1;}
 console.log(J,'1周目に目標がかなう割合',Object.values(c).map(([s,n])=>`${s} ${(n/N*100).toFixed(0)}%`).join('　'),'山賊を止めた月',JSON.stringify(when));}
}
