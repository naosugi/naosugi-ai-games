// 自動プレイ：でたらめ と 考えて置く の差を見る。 node sim.js
const fs=require('fs');new Function('process',fs.readFileSync(__dirname+'/core.js','utf8')+`
const run=(w,s)=>{for(let i=0;i<s*60&&!w.over;i++)w.step(1/60);};
const val=w=>{let v=w.home*8;for(const b of w.b){v-=b.r*b.r/300;v+=b.p*b.k*4;if(b.y-b.r<LINE+40)v-=25;}return w.over?-1e6:v;};

const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const hot=w=>w.b.some(b=>!b.dash&&b.y-b.r<LINE+35&&w.t-b.born>1);
// 走らせ方：すぐ＝満腹になったらすぐ / ためる＝あぶなくなるまでためて、いちばん多く運べる1ぴきを選ぶ
const tryBest=w=>{let m=0,e;for(const b of w.b)if(b.p>=FULL&&!b.dash){const c=w.clone();c.launch(c.b.find(q=>q.i===b.i));run(c,2);const n=c.top===w.top&&c.march?0:(c.score-w.score);if(n>m){m=n;e=b;}}return e;};
const test=(f,place,hoard,N,cap)=>{const D=[],S=[],M=[];for(let s=1;s<=N;s++){const w=new World(f,s*77);while(!w.over&&w.drops<cap){let x=w.rnd()*W;
   if(place){let bv=-1e9;for(let i=0;i<9;i++){const X=20+i*40,c=w.clone();c.drop(X);run(c,1.5);const v=val(c);if(v>bv){bv=v;x=X;}}}
   w.drop(x);run(w,.9);if(hoard?hot(w):1){const e=hoard?tryBest(w):w.b.find(b=>b.p>=FULL&&!b.dash);if(e){w.launch(e);run(w,1.6);}}}D.push(w.drops);S.push(w.score);M.push(w.top);}
 return 'おいた'+med(D)+' 点'+med(S)+' 最大行進'+med(M)+'('+Math.min(...M)+'〜'+Math.max(...M)+')';};
for(const sc of process.argv[2]?[1,1.1,1.25,1.4]:[SCALE]){SCALE=sc;for(const f of FIELDS)console.log(sc,f.name,'| でたらめ・すぐ',test(f,0,0,20,100),'| でたらめ・ためる',test(f,0,1,12,100),'| 考える・ためる',test(f,1,1,5,100));}
`)(process);
