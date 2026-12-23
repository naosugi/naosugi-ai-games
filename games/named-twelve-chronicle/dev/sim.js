// 数字の調整用。index.html のルール部分だけを取り出して、画面なしで何百回も遊ぶ
// 使い方: node dev/sim.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const a=src.indexOf('/*__ENGINE_START__*/'),b=src.indexOf('/*__GOALS_END__*/');
eval(src.slice(a,b).replace(/^const |^let /gm,'var '));
function fightSky(G,seed,use){const [b,rd0]=skyArmy(G);const rd=rd0;const st=createBattle(b,rd,seed);if(everyone(G).some(x=>x.deeds.niko!=null||x.marks.nikoCall))st.callsLeft[0]++;if(b[0].supply)st.us.forEach(u=>{if(u.side===0){u.d.hp*=1.15;u.hp=u.d.hp;}});if(use)st.live=true;let g=0;while(!st.done&&g++<4000){stepBattle(st);if(use){let id=autoCall(st,0);if(id<0&&st.last)id=st.us.find(u=>u.side===0&&callable(st,u)).id;if(id>=0)callUnit(st,id);}st.events.length=0;}return st.result==='win';}
function step(G,r,k,R,c){const names=G.rows.map(x=>x.name),pb=passBy(G,k,r.t),nw=news(G);let hit=pb?1:0;if(nw.some(n=>n.by||n.changed))hit=1;const res=doMonth(G,k);if((res.mods||[]).some(m=>m.by!==r.name))hit=1;
  const run1=ev=>{const cs=ev.choices.filter(x=>!x.off),ch=cs[Math.floor(R()*cs.length)];ch.go(r,G);if(CONPICK[ch.mark])add(r,{con:CONPICK[ch.mark]});if(ev.back&&CONPAY[ev.id.slice(4)])add(r,{con:CONPAY[ev.id.slice(4)]});if(ch.mark)setMark(r,ch.mark,r.t,ch.label,ev.place);c.sc++;if(ev.back)c.pay++;if(ev.back||ev.person||names.some(n=>JSON.stringify(ev.lines).includes(n)))hit=1;};
  if(!r.end){const p=payoffFor(G,r.t);if(p)run1(p.ev);const ev=eventFor(G,res,!!p);if(ev)run1(ev);const z=wishStep(G);if(z)c.res.push([r.t,z.ok]);const w=turnFor(G);if(w){c.turn.push(w.id);if(R()<(play.acc??.6)){takeTurn(G,w);c.took++;}}}
  c.m+=hit;(r.hpAt=r.hpAt||{})[r.t]=r.hp;return res;}
function play(G,job,name,seed,pol){const r=newRun(G,job,name,seed),R=mulberry32(seed+5),c={m:0,pay:0,sc:0,turn:[],took:0,res:[]},log=[];
 while(r.t<=12&&!r.end){let k;if(r.sick){r.sick=0;r.broke=0;k='sick';}else if(r.broke){r.broke=0;k='scrape';}else{const A=actsFor(G,r.t).filter(a=>!a.lock);k=pol(G,r,A,R);if(!A.find(a=>a.k===k))k='rest';}
  step(G,r,k,R,c);log.push(k==='sick'?'寝込':'');if(r.end)break;r.t++;}
 const z=settle(G);return{r,c,log,ok:z.ok};}
// ===== 願いどおりに遊ぶ人：画面に出る願いと、行動に付く★だけを見て動く。town=1 なら、町の困りごとにも手を出す =====
const pol=(G,r,A,R)=>{const has=k=>A.find(a=>a.k===k),t=r.t,K=r.job==='K',W=WISH[r.wish.id],pre={hp:r.hp,pow:r.pow,gold:r.gold,con:r.con,stock:r.stock},can=k=>has(k)&&r.gold+(eff(G,k,t).gold||0)>=0;
  const kd=W.kind==='help'?'h'+r.wish.hk:W.kind;
  if(kd==='road'&&has('road')&&(chance(G,'road',t,r.hp,r.pow)>=(t>=6?.35:.65)))return'road';
  if(kd==='dragon'){if(K&&has('mine')&&chance(G,'mine',t,r.hp,r.pow)>=.55)return'mine';if(!K&&can('arrow'))return'arrow';}
  if(kd==='hp'&&(t>=11||r.hp<55))return'rest';
  if(r.hp<38)return'rest';if(r.con<2&&r.gold>=4)return'tavern';
  if(pol.town&&K&&has('road')&&!deed(G,'road')&&t>=4&&chance(G,'road',t,r.hp,r.pow)>=.6)return'road';if(pol.town&&!K&&can('hire')&&kd!=='gold')return'hire';
  if(pol.town&&t===2&&R()<.5)return K?'market':'sell';if(pol.town&&t===3&&R()<.5)return K?'job':'buy';
  if(kd==='gold'||kd==='hgold'||(kd==='dragon'&&!K)){if(K)return has('fort')?'fort':'job';if(has('deliver')&&r.stock>0)return'deliver';if(r.stock<1&&r.gold>=24&&t<11&&t%2)return'buy';return'sell';}
  if((kd==='pow'||kd==='road'||kd==='dragon'||kd==='hpow'||kd==='shoot')){if(!can(K?'train':'shoot')||(!K&&r.gold<14))return K?'job':'sell';return K?'train':'shoot';}
  const g=A.filter(a=>wishNote(G,a,t,pre)&&(a.k==='sell'||a.k==='job'||can(a.k))&&!a.need);if(g.length)return g[Math.floor(R()*g.length)].k;
  if(r.gold<15)return K?'job':'sell';return K?(can('train')?'train':'job'):(R()<.5?'sell':'shoot');};
{const N=300;pol.town=0;
 for(const J of ['K','Y'])for(let v=0;v<3;v++){let n=0,m=0,cn=0,nm='';for(let i=0;i<N;i++){const G=newWorld();for(let z=0;z<v;z++)G.rows.push({name:'x'+z,job:J,acts:{},ok:{},deeds:{},marks:{},friends:[],st:{},reach:[],pow:10,hp:50,con:2,wlog:[],end:{type:'year',t:12}});play.acc=0;const {r,c}=play(G,J,'A',i*7919+3,pol);const w=r.wlog[0];nm=w.s;if(w.ok){n++;m+=w.t;}cn+=r.wlog.filter(q=>q.ok).length;}console.log('始まり',nm,(n/N*100).toFixed(0)+'%','かなう月(平均)',(m/n).toFixed(1),'1年にかなう数',(cn/N).toFixed(2));}
 pol.town=1;play.acc=.7;const c={},tn=[],T={};for(let i=0;i<200;i++){const G=newWorld();for(let k=0;k<8;k++){const q0=G.rows.flatMap(x=>x.wlog.map(w=>!!w.ok));const op=skyOpen(G),{r,c:q}=play(G,'KY'[(k+i)%2],'人'+k,i*977+k*31+1,pol);let win=null;if(!r.end&&skyOpen(G))win=fightSky(G,i*3+k,true);r.wlog.forEach(w=>{const o=c[w.id]=c[w.id]||[0,0,0];o[0]++;if(w.ok)o[1]++;if(w.ok===null)o[2]++;});q.turn.forEach(x=>T[x]=(T[x]||0)+1);const pw=skyPower(G).sum;endYear(G,true);const q1=G.rows.slice(0,-1).flatMap(x=>x.wlog.map(w=>!!w.ok));(tn[k]=tn[k]||[]).push([q.turn.length,q.took,r.wlog.filter(w=>w.ok).length,q1.filter((x,j)=>x&&!q0[j]).length,r.wlog.length,win==null?0:1,win?1:0,pw,r.end&&r.end.type==='dead'?1:0]);}}
 console.log('願いごと（出た数・かなった・手放した）',Object.entries(c).sort((a,b)=>b[1][0]-a[1][0]).map(([k,[n,o,l]])=>`${k} ${n}・${(o/n*100).toFixed(0)}%・${(l/n*100).toFixed(0)}%`).join(' / '));console.log('転機',JSON.stringify(T));
 tn.forEach((x,k)=>{const m=j=>(x.reduce((t,y)=>t+y[j],0)/x.length).toFixed(2);console.log(`${k+1}周目 転機 ${m(0)} 変えた ${m(1)} 願いの数 ${m(4)} かなった ${m(2)} 前の人の願いをかなえた ${m(3)} 空が開いた ${m(5)} 勝った ${m(6)} 力 ${m(7)} 死 ${m(8)}`);});}
// ===== 空を閉じる力と勝率 =====
{pol.town=1;play.acc=.7;const B={};
for(let i=0;i<160;i++){const G=newWorld();for(let k=0;k<10;k++){const {r}=play(G,'KY'[(k+i)%2],'人'+k,i*977+k*31+1,pol);if(k>=4&&!r.end){const b=Math.floor(skyPower(G).sum/50)*50;(B[b]=B[b]||[0,0])[0]++;B[b][1]+=fightSky(G,i*3+k,true);}endYear(G,true);}}
console.log(Object.entries(B).map(([b,[n,w]])=>`${b}〜 ${n}戦 ${(w/n*100).toFixed(0)}%`).join(' / '));
}
