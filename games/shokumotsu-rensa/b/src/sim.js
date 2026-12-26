// 自動プレイ：置き方と走らせ方で、クリア率がどう変わるかを見る。 node sim.js [落とせる数の倍率...]
const fs=require('fs');new Function('process',fs.readFileSync(__dirname+'/core.js','utf8')+`
const run=(w,s)=>{for(let i=0;i<s*60&&!w.over&&!w.clear;i++)w.step(1/60);};
const need=w=>Object.entries(w.f.goal).reduce((a,[k,v])=>a+Math.max(0,v-w.got[k])*(+k),0);
const val=w=>{if(w.over==='full')return -1e6;let v=-need(w)*12+w.left*4;for(const b of w.b){v-=b.r*b.r/400;if(b.k)v+=Math.min(b.p,FULL)*(w.f.goal[b.k]?7:2);if(w.f.goal[b.k])v+=4;}return v;};
const fulls=w=>w.b.filter(b=>b.p>=FULL&&!b.dash);
// たくさん走る1ぴきを選ぶ
const bestRun=w=>{let m=-1e9,e,n=0;for(const b of fulls(w)){const c=w.clone();c.launch(c.b.find(q=>q.i===b.i));let g=c.got.slice(),t0=c.left;run(c,2);const v=-need(c)*12+(c.left-t0)*6;if(v>m){m=v;e=b;n=c.left-t0;}}return{e,n};};
const hot=w=>w.b.some(b=>!b.dash&&b.y-b.r<LINE+30&&w.t-b.born>1);
const play=(f,place,wait,s)=>{const w=new World(f,s*77);let guard=0;while(!w.over&&!w.clear&&guard++<300){
  if(w.left>0){let x=w.rnd()*W;if(place){let bv=-1e9;for(let i=0;i<9;i++){const X=20+i*40,c=w.clone();c.drop(X);run(c,1.6);const v=val(c);if(v>bv){bv=v;x=X;}}}w.drop(x);run(w,.9);}else run(w,1);
  if(w.over||w.clear)break;const go=wait?bestRun(w):{e:fulls(w)[0],n:9};if(go.e&&(!wait||go.n>=3||hot(w)||w.left<=1)){w.launch(go.e);run(w,2);}}return w;};
for(const m of process.argv.length>2?process.argv.slice(2).map(Number):[1])for(const f0 of FIELDS){const f={...f0,drops:Math.round(f0.drops*m)};let o=f.name+' '+f.drops+'こ';
 for(const[n,p,h,N]of[['でたらめ・すぐ',0,0,40],['でたらめ・ためる',0,1,24],['考える・すぐ',1,0,16],['考える・ためる',1,1,16]]){let c=0,full=0,top=[];for(let s=1;s<=N;s++){const w=play(f,p,h,s);c+=w.clear;full+=w.over==='full';top.push(w.top);}
  o+=' | '+n+' '+Math.round(100*c/N)+'% (あふれ'+Math.round(100*full/N)+'% 行進'+top.sort((a,b)=>a-b)[N>>1]+')';}console.log(o);}
`)(process);
