// 数字の調整用。index.html のルール部分だけを取り出して、画面なしで何百回も遊ぶ
// 使い方: node dev/sim.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const a=src.indexOf('/*__ENGINE_START__*/'),b=src.indexOf('/*__GOALS_END__*/');
eval(src.slice(a,b).replace(/^const |^let /gm,'var '));
function fightSky(G,seed,use){return simFight(skyFight(G),seed,use);}
function step(G,r,k,R,c){const names=G.rows.map(x=>x.name),pb=passBy(G,k,r.t),nw=news(G);let hit=pb?1:0;if(nw.some(n=>n.by||n.changed))hit=1;let op;if(ACTS[k].need){const fs_=freeSel(G,k,r.t);const f=mkFight(G,k,r.t,k==='hunt'||estFight(mkFight(G,k,r.t,fs_))>=.6?fs_:autoSel(G,k,r.t));op={f,win:simFight(f,f.seed)};}const res=doMonth(G,k,op);if(res.fight)c.fights.push([k,res.ok]);if((res.mods||[]).some(m=>m.by!==r.name))hit=1;
  const run1=ev=>{let cs=ev.choices.filter(x=>!x.off);if(cs[0].fight&&estFight(mkFight(G,cs[0].fight,r.t,[]))<.35)cs=cs.slice(1);const ch=cs[Math.floor(R()*cs.length)];if(ch.fight){const f=mkFight(G,ch.fight,r.t,[]),w=simFight(f,f.seed);c.fights.push([ch.fight,w]);(w?ch.win:ch.lose)(r,G);}else ch.go(r,G);if(CONPICK[ch.mark])add(r,{con:CONPICK[ch.mark]});if(ev.back&&CONPAY[ev.id.slice(4)])add(r,{con:CONPAY[ev.id.slice(4)]});if(ch.mark)setMark(r,ch.mark,r.t,ch.ml||ch.label,ev.place);c.sc++;if(ev.back)c.pay++;if(ev.back||ev.person||names.some(n=>JSON.stringify(ev.lines).includes(n)))hit=1;};
  if(!r.end){const ps=personal(G,r.t);if(ps){if(ps.auto)ps.auto(G,r);if(ps.choices.length)run1({...ps,id:'p_'+ps.id});c.ps.push(ps.id);}const p=payoffAfter(G,r.t,ps);if(p)run1(p.ev);const ev=eventFor(G,res,!!p||!!ps);if(ev)run1(ev);const z=wishStep(G);if(z)c.res.push([r.t,z.ok]);const w=turnFor(G);if(w){c.turn.push(w.id);if(R()<(play.acc??.6)){takeTurn(G,w);c.took++;}}}
  c.m+=hit;(r.hpAt=r.hpAt||{})[r.t]=r.hp;return res;}
function play(G,who,_,seed,pol){const r=newRun(G,who,seed);if(play.policy)r.policy=play.policy(r,seed);const R=mulberry32(seed+5),c={m:0,pay:0,sc:0,turn:[],took:0,res:[],fights:[],ps:[]},log=[];
 while(r.t<=12&&!r.end){let k;if(r.sick){r.sick=0;r.broke=0;k='sick';}else if(r.broke){r.broke=0;k='scrape';}else{const A=actsFor(G,r.t).filter(a=>!a.lock);k=pol(G,r,A,R);if(!A.find(a=>a.k===k))k='rest';}
  step(G,r,k,R,c);log.push(k==='sick'?'寝込':'');if(r.end)break;r.t++;}
 const z=settle(G);return{r,c,log,ok:z.ok};}
// ===== 願いどおりに遊ぶ人：画面に出る願いと、行動に付く★だけを見て動く。town=1 なら、町の困りごとにも手を出す =====
const pol=(G,r,A,R)=>{const has=k=>{const a=A.find(a=>a.k===k);return a&&!a.lock;},t=r.t,K=r.job==='K',W=WISH[r.wish.id],pre={hp:r.hp,gold:r.gold,con:r.con,stock:r.stock},can=k=>has(k)&&r.gold+(eff(G,k,t).gold||0)>=0;
  const kd=W.kind==='help'?'h'+r.wish.hk:W.kind,RD=K?'road':'hire';
  if(kd==='road'&&has(RD)&&r.hp>=40&&chance(G,RD,t)>=(t>=6?.3:.6))return RD;
  if(kd==='dragon'){if(K&&has('mine')&&chance(G,'mine',t)>=.6)return'mine';if(!K&&can('arrow'))return'arrow';}
  if(kd==='duel'&&has('duel')&&r.hp>=45&&chance(G,'duel',t)>=.5)return'duel';
  if(kd==='hp'&&(t>=11||r.hp<55))return'rest';
  if(r.hp<38)return'rest';if(r.con<2&&r.gold>=4)return'tavern';
  if(pol.town&&t===2&&R()<.5)return K?'market':'sell';if(pol.town&&t===3&&R()<.5)return K?'job':'buy';
  if(pol.town&&t<=4&&!r.met.gald&&r.gold>=4&&R()<.5)return'tavern';
  if(pol.town&&has(RD)&&!deed(G,'road')&&t>=3&&(kd!=='gold'||t>=5)&&r.hp>=45&&chance(G,RD,t)>=.6)return RD;
  if(has('hunt')&&r.hp>=50&&(['gold','hgold','duel'].includes(kd)||R()<.35)){const f=mkFight(G,'hunt',t,freeSel(G,'hunt',t));if(estFight(f)>=.55)return'hunt';}
  if(kd==='gold'||kd==='hgold'||(kd==='dragon'&&!K)){if(K)return has('fort')?'fort':'job';if(has('deliver')&&r.stock>0)return'deliver';if(r.stock<1&&r.gold>=24&&t<11&&t%2)return'buy';return'sell';}
  if(['atk','as','duel','road','dragon','hpow','shoot'].includes(kd)){if(!can(K?'train':'shoot')||(!K&&r.gold<14))return K?'job':'sell';return K?'train':'shoot';}
  const g=A.filter(a=>!a.lock&&wishNote(G,a,t,pre)&&(a.k==='sell'||a.k==='job'||can(a.k))&&!a.need);if(g.length)return g[Math.floor(R()*g.length)].k;
  if(r.gold<15)return K?'job':'sell';return K?(can('train')?'train':'job'):(R()<.5?'sell':'shoot');};
pol.pick=r=>({atk:'heavy',as:'quick'}[WISH[r.wish.id].kind]||['body','heavy','quick','even'][r.seed%4]);
{play.policy=pol.pick;const N=120;
 // 1人だけの年：願いがかなう割合と、本音を言えた割合
 pol.town=1;for(const id of ORDER){let n=0,m=0,cn=0,sd=0,sk=0,ps=0;for(let i=0;i<N;i++){const G=newWorld();play.acc=0;const {r,c}=play(G,id,0,i*7919+3,pol);const w=r.wlog[0];if(w.ok){n++;m+=w.t;if(r.said)sk++;}if(r.said)sd++;ps+=c.ps.length;cn+=r.wlog.filter(q=>q.ok).length;}console.log(PEOPLE[id].n,(n/N*100).toFixed(0)+'%','かなう月',(m/n).toFixed(1),'1年にかなう数',(cn/N).toFixed(2),'専用の場面',(ps/N).toFixed(1),'言えた',(sd/N*100).toFixed(0)+'%','言えてかなった',(sk/Math.max(1,sd)*100).toFixed(0)+'%');}
 // 12年：はじめの6年は別の人、あとは好きな人をやり直す
 play.acc=.5;const tn=[],FT={};for(let i=0;i<70;i++){const G=newWorld(),R=mulberry32(i+99),od=[...ORDER].sort(()=>R()-.5);for(let k=0;k<11;k++){const id=k<6?od[k]:ORDER[Math.floor(R()*6)];const {r,c}=play(G,id,0,i*977+k*31+1,pol);let win=null;if(!r.end&&skyOpen(G))win=fightSky(G,i*3+k,true);c.fights.forEach(([x,w])=>{const o=FT[x]=FT[x]||[0,0];o[0]++;o[1]+=w?1:0;});const pw=skyPower(G).sum;const d=endYear(G,true);(tn[k]=tn[k]||[]).push([c.fights.length,win==null?0:1,win?1:0,pw,r.end.type==='dead'?1:0,d.length,G.rows.length,c.m]);}}
 console.log('実戦',Object.entries(FT).map(([k,[n,w]])=>`${k} ${n}・${(w/n*100).toFixed(0)}%`).join(' / '));
 tn.forEach((x,k)=>{const m=j=>(x.reduce((t,y)=>t+y[j],0)/x.length).toFixed(2);console.log(`${k+1}年目 実戦 ${m(0)} 空が開いた ${m(1)} 勝った ${m(2)} 力 ${m(3)} 死 ${m(4)} 変わった事 ${m(5)} 人数 ${m(6)} 影響の出た月 ${m(7)}`);});}
