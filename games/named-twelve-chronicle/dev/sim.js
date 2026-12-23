// 数字の調整用。index.html のルール部分だけを取り出して、画面なしで何百回も遊ぶ
// 使い方: node dev/sim.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const a=src.indexOf('/*__ENGINE_START__*/'),b=src.indexOf('/*__EVENTS_END__*/');
eval(src.slice(a,b).replace(/^const |^let /gm,'var '));
function fightSky(G,seed,use){const [b,rd0]=skyArmy(G);const rd=rd0;const st=createBattle(b,rd,seed);b.forEach((u,i)=>{});if(b[0].supply)st.us.forEach(u=>{if(u.side===0){u.d.hp*=1.15;u.hp=u.d.hp;}});if(use)st.live=true;let g=0;while(!st.done&&g++<4000){stepBattle(st);if(use){let id=autoCall(st,0);if(id<0&&st.last)id=st.us.find(u=>u.side===0&&callable(st,u)).id;if(id>=0)callUnit(st,id);}st.events.length=0;}return st.result==='win';}
function play(G,job,name,seed,pol){const r=newRun(G,job,name,seed),R=mulberry32(seed+5);const log=[];
 while(r.t<=12&&!r.end){let k;if(r.sick){r.sick=0;r.broke=0;k='sick';}else if(r.broke){r.broke=0;k='scrape';}else{const A=actsFor(G,r.t).filter(a=>!a.lock);k=pol(G,r,A,R);if(!A.find(a=>a.k===k))k='rest';}
  news(G);const res=doMonth(G,k);log.push(MON[r.t]+ACTS[k].n+(res.ok?'':'×')+(res.hurt?'ケガ':''));
  const ev=eventFor(G,res);if(ev&&!r.end){const cs=ev.choices.filter(c=>!c.off);cs[pol.ev?pol.ev(ev,cs,R):0].go();log[log.length-1]+='['+ev.id+']';}
  r.hpAt=r.hpAt||{};r.hpAt[r.t]=r.hp;if(r.end)break;r.t++;}
 return{r,log};}
function playCount(G,job,name,seed,pol){const r=newRun(G,job,name,seed),R=mulberry32(seed+5);const c={by:0,ch:0,cam:0,months:0};const names=G.rows.map(x=>x.name);
 while(r.t<=12&&!r.end){let k;if(r.sick){r.sick=0;r.broke=0;k='sick';}else if(r.broke){r.broke=0;k='scrape';}else{const A=actsFor(G,r.t).filter(a=>!a.lock);k=pol(G,r,A,R);if(!A.find(a=>a.k===k))k='rest';}
  const pb=passBy(G,k,r.t);const nw=news(G);let hit=pb?1:0;nw.forEach(n=>{if(n.by){c.by++;hit=1;}else if(n.changed){c.ch++;hit=1;}});const res=doMonth(G,k);if(names.some(n=>res.text.includes(n)))hit=1;
  const ev=eventFor(G,res);if(ev&&!r.end){const tx=ev.lines.map(l=>l.join()).join();if(names.some(n=>tx.includes(n))){c.cam++;hit=1;}ev.choices.filter(x=>!x.off)[0].go();}if(hit)c.months++;if(r.end)break;r.t++;}return c;}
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
// 最後の日に勝てるのは何周目か／別の周の影響がどれだけ出るか
const aims=['people','pow','push'];const seq=[];
for(let i=0;i<60;i++){const G=newWorld();for(let k=0;k<6;k++){const job='KY'[(k+i)%2],c=playCount(G,job,'人'+k,i*977+k*31+1,smart(aims[(k+i)%3]));let w=0;if(!G.run.end)for(let s=0;s<4;s++)w+=fightSky(G,s*7+i,true)/4;(seq[k]=seq[k]||[]).push([w,c.months]);endYear(G,false);}}
seq.forEach((x,k)=>{const m=j=>x.reduce((t,y)=>t+y[j],0)/x.length;console.log(`${k+1}周目　最後の日に勝つ ${(m(0)*100).toFixed(0)}%　別の周の影響が出た月 ${m(1).toFixed(1)}/12`);});
