// 使い方: node solve.js gen … 落ちてくる順番の候補を探す / node solve.js … stages.js の面が解けるか確かめる
const fs=require('fs'),path=require('path');const rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const gen=process.argv[2]==='gen';
new Function('gen','require',rd('core.js')+(gen?'':rd('stages.js'))+`
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const moves=s=>{const o=[];for(let r=0;r<4;r++)for(let c=0;c<=maxCol(r);c++)if(canDrop(s,c,r))o.push([c,r]);return o;};
function score(s,st){let v=0;for(const[k,a]of progress(s,st))v+=a*(k==='chain'?60:100);
  for(const gp of grassGroups(s.g))v+=gp.length>=3?14+gp.length:gp.length*2;
  for(let i=0;i<s.g.length;i++){const t=T(s.g[i]);if(t===HF)v+=st.goal.c||st.goal.b?35:0;if(t===H||t===C)for(const n of NB[i]){const u=T(s.g[n]);if(t===H&&u===G)v+=3;if(t===C&&(u===H||u===HF))v+=8;if(t===H&&u===B)v+=8;}
    if(t&&t!==B)v-=1+Math.floor(i/COLS)*1.2;}
  return v;}
function beam(st,W,max){let L=[newState(st)];for(let d=1;d<=max;d++){const m=new Map();for(const s of L)for(const[c,r]of moves(s)){const n=drop(s,st,c,r,false).s;if(isClear(n,st))return d;const k=n.g.map(T).join('')+n.h+','+n.c+','+n.b+','+n.best;if(!m.has(k)){n.sc=score(n,st);m.set(k,n);}}L=[...m.values()].sort((a,b)=>b.sc-a.sc).slice(0,W);if(!L.length)break;}return 0;}
function bot(st,limit,R,greedy){let s=newState(st);for(let d=0;d<limit;d++){const ms=moves(s);if(!ms.length)return false;let b;if(greedy&&R()<greedy){let bs=-1e9;for(const[c,r]of ms){const n=drop(s,st,c,r,false).s,v=isClear(n,st)?1e9:score(n,st)+R()*4;if(v>bs){bs=v;b=n;}}}else{const[c,r]=ms[R()*ms.length|0];b=drop(s,st,c,r,false).s;}s=b;if(isClear(s,st))return true;}return false;}
const rate=(st,l,g,n=150)=>{const R=rng(7);let k=0;for(let i=0;i<n;i++)k+=bot(st,l,R,g);return Math.round(100*k/n)+'%';};
if(!gen){STAGES.forEach((st,i)=>{const m=beam(st,120,st.moves);console.log(i+1,st.name,'さいたん(めやす)',m,'手数',st.moves,'星3',st.star3,'でたらめ',rate(st,st.moves,0),'半分考える',rate(st,st.moves,.5),'よく考える',rate(st,st.moves,1));});return;}
const D=[
 {n:'3a',head:'GG HG CG',bag:'GGGGGGHHC',st:{goal:{c:4}}},
 {n:'3b',head:'GG HG',bag:'GGGGGGHHC',st:{goal:{c:3,chain:3}}},
 {n:'4a',head:'GG GH',bag:'GGGGGGHHCC',st:{goal:{c:5},flow:1}},
 {n:'4b',head:'GG GH',bag:'GGGGGGHHC',st:{goal:{c:3,chain:3},flow:1}},
 {n:'4c',head:'GG GH',bag:'GGGGGGHHCC',st:{goal:{c:6},flow:2}},
 {n:'4d',head:'GG GH',bag:'GGGGGGHHC',st:{goal:{c:4,chain:3},flow:2}}];
// ちょうどよい面 = よく考えれば解けて、でたらめでは解けにくい手数がある順番
for(const d of D){const out=[];for(let seed=1;seed<=24;seed++){const R=rng(seed*97);let q=[];const seq=d.head.split(' ');while(seq.length<36){if(q.length<2){const b=d.bag.split('');for(let i=b.length-1;i;i--){const j=R()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]];}q=q.concat(b);}seq.push(q.shift()+q.shift());}
  const st={...d.st,seq};const m=beam(st,60,24);if(!m)continue;
  for(let l=m+2;l<=m*2+4;l++){const g=parseInt(rate(st,l,1,40));if(g>=95){out.push([m,l,seed,rate(st,l,0,100),rate(st,l,.5,100),g+'%',seq.join(' ')]);break;}}}
 out.sort((a,b)=>parseInt(a[3])-parseInt(b[3]));console.log(d.n);for(const o of out.slice(0,5))console.log(' ',o.join(' | '));}
`)(gen,require);
