// 合格の線：「見きわめる」が「すぐ逃がす」「ぎりぎりまでためる」の両方にはっきり勝つこと。 node sim.js [sweep]
const fs=require('fs');new Function('arg',fs.readFileSync(__dirname+'/core.js','utf8')+`
const esc=(g,p)=>g.escape(p[0][0],p[0][1]);
const big=g=>g.groups().filter(p=>p.length>=g.o.MIN).sort((a,b)=>b.length-a.length);
// 置き方は3つとも同じ：同じ動物をくっつける。キツネはいちばん被害の少ない所へ
const shape=g=>{let v=0;for(const p of g.groups())v+=p.length*p.length;let h=0;for(const q of g.g)h+=q.length*q.length*.12;return v-h;};
function place(g,rand){let b=-1e9,m=-1;for(let c=0;c<g.o.C;c++){if(!g.can(c))continue;let v;if(rand)v=g.rnd2();else{const n=g.clone();const k=g.q[0];n.drop(c);v=shape(n)-(n.lost-g.lost)*3;if(k===FOX&&g.o.MODE===2){const r=n.g[c].length-1;v-=n.scare(c,r).length*4;}}if(v>b){b=v;m=c;}}return m;}
const danger=g=>{ // 次に来るキツネを、被害なしで置ける場所があるか
  let best=1e9;for(let c=0;c<g.o.C;c++)if(g.can(c)){const n=g.clone();n.q[0]=FOX;const l=n.lost;n.g[c].push({k:FOX,i:-1,w:9});best=Math.min(best,n.scare(c,n.g[c].length-1).length);}return best;};
const P={
 すぐ:g=>{for(let b;(b=big(g)[0]);)esc(g,b);},
 ためる:g=>{while(g.empty()<=g.o.C*.7){const b=big(g)[0];if(!b)break;esc(g,b);}if(g.turn===g.o.TURNS-1)P.すぐ(g);},
 見きわめる:g=>{
   if(g.o.TURNS-g.turn<=1)return P.すぐ(g);
   if(g.o.MODE===2){for(let k=0;k<9;k++){let hit=null;g.g.forEach((q,c)=>q.forEach((x,r)=>{if(x.k===FOX&&x.w<=1)for(const[a,b]of g.nb(c,r))if(g.g[a][b].k!==FOX){const p=g.group(a,b);if(p.length>=g.o.MIN&&(!hit||p.length>hit.length))hit=p;}}));if(!hit)break;esc(g,hit);}}
   else if(g.q[0]===FOX){ // 置いたら減る群れだけを、先に逃がす
     const c=place(g),n=g.clone();n.g[c].push({k:FOX,i:-1,w:9});const h=n.scare(c,n.g[c].length-1);if(h.length>=g.o.MIN){const seen=big(g).filter(p=>p.some(([a,b])=>h.some(([x,y])=>x===a&&y===b)));for(const p of seen.slice(0,1))esc(g,p);}}
   while(g.empty()<=g.o.C*2.2){const b=big(g)[0];if(!b)break;esc(g,b);}}};
function play(name,seed,o,rand){const g=new Game(seed*991,o);let s=seed;g.rnd2=()=>{s=(s*16807)%2147483647;return s/2147483647;};while(!g.over){P[name](g);const c=place(g,rand);if(c<0)break;g.drop(c);}
  if(g.over==='end')P.すぐ(g);return g;}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function test(o,N){const r={};for(const n in P){const gs=[];for(let s=1;s<=N;s++)gs.push(play(n,s,o));r[n]={s:avg(gs.map(g=>g.score)),lost:avg(gs.map(g=>g.lost)),full:avg(gs.map(g=>+(g.over==='full'))),top:avg(gs.map(g=>g.top)),raw:gs.map(g=>g.score)};}
  const rd=[];for(let s=1;s<=N;s++)rd.push(play('見きわめる',s,o,true).score);r.rand=avg(rd);return r;}
const show=(o,N)=>{const r=test(o,N),j=r.見きわめる,w=n=>Math.round(100*avg(j.raw.map((x,i)=>+(x>r[n].raw[i]))));
 console.log(['型'+o.MODE,o.C+'x'+o.R,'種'+o.KINDS,'狐'+o.FOX,'|',...Object.keys(P).map(n=>n+' '+Math.round(r[n].s)+'(失'+Math.round(r[n].lost)+' 満杯'+Math.round(r[n].full*100)+'% 最大群'+Math.round(r[n].top)+')'),'| 置き方でたらめ',Math.round(r.rand),'| 倍率',(j.s/Math.max(r.すぐ.s,r.ためる.s)).toFixed(2),'勝率 対すぐ',w('すぐ')+'% 対ためる',w('ためる')+'%'].join(' '));};
// 先読み：見えている「つぎ」までを頼りに、その後を何通りか想像して決める（未来の順番は知らない）
function plan(seed,o,rolls=6,depth=9){const g=new Game(seed*991,o);let z=seed*31+7;
  while(!g.over){const acts=[[]];for(const p of big(g).slice(0,4))acts.push([p]);const b2=big(g);if(b2.length>1)acts.push(b2.slice(0,2));let bv=-1e9,m;
    for(const a of acts)for(let c=0;c<o.C;c++){let v=0,ok=true;for(let k=0;k<rolls;k++){const n=g.clone();n.q=n.q.slice(0,3);n.seed=z+k*7919;n.fill();for(const p of a){const id=g.g[p[0][0]][p[0][1]].i;n.g.forEach((q,x)=>q.forEach((t,y)=>{if(t.i===id)a.hit=[x,y];}));n.escape(...a.hit);}if(!n.can(c)){ok=false;break;}n.drop(c);
        for(let t=0;t<depth&&!n.over;t++){P.見きわめる(n);const d=place(n);if(d<0)break;n.drop(d);}for(const p of big(n))v+=pts(p.length)*(n.over?1:.8);v+=n.score;}
      if(ok&&v>bv){bv=v;m=[a,c];}}
    if(!m)break;z++;const ids=m[0].map(p=>g.g[p[0][0]][p[0][1]].i);for(const id of ids){let h;g.g.forEach((q,x)=>q.forEach((t,y)=>{if(t.i===id)h=[x,y];}));if(h)g.escape(...h);}g.drop(m[1]);}
  if(g.over==='end')P.すぐ(g);return g.score;}
if(arg==='plan'){for(const[C,R,KINDS,F,W]of[[5,7,3,6,3],[5,7,4,6,3],[5,7,3,5,4],[5,7,4,5,4],[6,8,4,6,3],[6,8,4,5,4]]){const o={...OPT,MODE:2,C,R,KINDS,FOX:F,WAIT:W};show(o,60);const a=[];for(let s=1;s<=12;s++)a.push(plan(s,o));const j=[];for(let s=1;s<=12;s++)j.push(play('見きわめる',s,o).score);console.log('   待ち',W,'先読み',Math.round(avg(a)),'/ 同じ順番での見きわめる',Math.round(avg(j)));}}
else if(arg==='sweep'){for(const MODE of[1,2])for(const[C,R]of[[5,7],[6,8]])for(const KINDS of[3,4])for(const F of[6,9])show({...OPT,MODE,C,R,KINDS,FOX:F},120);}else show(OPT,400);
`)(process.argv[2]);
