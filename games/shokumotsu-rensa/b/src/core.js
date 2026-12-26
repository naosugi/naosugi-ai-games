// ころころ版のルールと物理（画面に依存しない）。y は下向き。
const W=360,H=520,LINE=84;
let FULL=3,PMAX=7,SCALE=1.1,GROW=.13,LANE=.45; // 満腹になる量 / 食べられる上限 / 大きさ / 育ち方 / 通り道の広さ
const KIND=[{id:'grass',n:'くさ',r:20,w:34},{id:'locust',n:'バッタ',r:24,w:27},{id:'frog',n:'カエル',r:29,w:19},{id:'snake',n:'ヘビ',r:35,w:13},{id:'eagle',n:'ワシ',r:41,w:7}];
// goal＝帰したい動物の数（種類の番号:数）、drops＝落とせる数（sim.js の結果から決める）
const FIELDS=[{name:'そうげん',goal:{2:4},drops:40,rocks:[]},{name:'いわば',goal:{2:4,3:1},drops:46,rocks:[[90,350,26],[270,350,26]]},{name:'かわ',goal:{3:3,4:1},drops:48,rocks:[],river:96}];
const BONUS=5; // 1回にこの数以上走らせると、こえた分も入れて落とせる数がふえる（ためるごほうび）
const sizeOf=b=>KIND[b.k].r*SCALE*(1+GROW*Math.min(b.p,PMAX)); // 育つほど場所を取る＝うれしさと危なさが同時にふえる
class World{
  constructor(f,seed){this.f=f;this.b=[];this.t=0;this.id=1;this.seed=seed|0;this.home=0;this.march=0;this.top=0;this.got=[0,0,0,0,0];this.left=f.drops;this.idle=0;this.clear=false;this.chain=0;this.best=0;this.last=-9;this.ev=[];this.over=false;this.drops=0;this.bag=[0,1,0];this.fill();}
  rnd(){let t=this.seed=this.seed+0x6D2B79F5|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}
  fill(){while(this.bag.length<3){let q=this.rnd()*100,k=0;while((q-=KIND[k].w)>0&&k<4)k++;if(this.drops<8)k=Math.min(k,2);else if(this.drops<14)k=Math.min(k,3);this.bag.push(k);}}
  drop(x){const k=this.bag.shift(),r=KIND[k].r*SCALE;this.drops++;this.left--;this.idle=0;this.fill();x=Math.max(r,Math.min(W-r,x));const b={i:this.id++,k,p:0,r,x,y:36,px:x,py:33,a:0,cd:.05,born:this.t,hi:0};this.b.push(b);return b;}
  clone(){const w=Object.assign(Object.create(World.prototype),this);w.b=this.b.map(b=>({...b,ride:b.ride?b.ride.slice():undefined}));w.bag=this.bag.slice();w.got=this.got.slice();w.ev=[];return w;}
  hit(){this.chain=this.t-this.last<1.6?this.chain+1:1;this.last=this.t;this.best=Math.max(this.best,this.chain);}
  // 満腹の動物を走らせる。自動にすると連鎖が勝手に進むだけで判断がなくなる（sim.js で確認）ので、遊ぶ人が決める
  launch(e,wind=.28){if(!e||e.dash||e.dead||e.p<FULL)return false;e.dash=true;e.wind=wind;e.dir=e.x<W/2?1:-1;e.ride=[];this.march++;this.got[e.k]++;this.idle=0;this.ev.push({k:'dash',b:e});return true;}
  step(dt){
    this.t+=dt;const B=this.b,f=this.f,dir=Math.floor(this.t/7)%2?-1:1;
    for(const b of B){
      if(b.dash){b.wind-=dt;if(b.wind<=0){b.x+=b.dir*620*dt;b.px=b.x;b.py=b.y;}continue;}
      let vx=(b.x-b.px)*.996,vy=(b.y-b.py)*.998;const m=5;vx=Math.max(-m,Math.min(m,vx));vy=Math.max(-m,Math.min(m,vy));
      b.px=b.x;b.py=b.y;b.x+=vx+(f.river&&b.y+b.r>H-f.river?dir*120*dt*dt:0);b.y+=vy+1500*dt*dt;
      b.r+=(sizeOf(b)-b.r)*Math.min(1,dt*7);b.cd-=dt;}
    for(let it=0;it<3;it++){
      for(let i=0;i<B.length;i++){const a=B[i];if(a.dash&&a.wind<=0)continue;
        for(let j=i+1;j<B.length;j++){const c=B[j];if(c.dash&&c.wind<=0)continue;const dx=c.x-a.x,dy=c.y-a.y,R=a.r+c.r,d2=dx*dx+dy*dy;if(d2>=R*R)continue;
          const d=Math.sqrt(d2)||.01,o=(R-d)*.5,ma=a.dash?1e6:a.r*a.r,mc=c.dash?1e6:c.r*c.r,s=ma+mc,nx=dx/d,ny=dy/d;a.x-=nx*o*2*mc/s*.9;a.y-=ny*o*2*mc/s*.9;c.x+=nx*o*2*ma/s*.9;c.y+=ny*o*2*ma/s*.9;
          // まさつ：山がくずれすぎないように、すべりを少し止める
          const tx=-ny,ty=nx,rv=((c.x-c.px)-(a.x-a.px))*tx+((c.y-c.py)-(a.y-a.py))*ty,q=rv*.04;c.px+=tx*q;c.py+=ty*q;a.px-=tx*q;a.py-=ty*q;}
        for(const[X,Y,R0]of f.rocks){const dx=a.x-X,dy=a.y-Y,d=Math.hypot(dx,dy)||.01,R=R0+a.r;if(d<R){a.x=X+dx/d*R;a.y=Y+dy/d*R;if(Math.abs(dx)<1)a.x+=1;}}
        if(a.x<a.r)a.x=a.r;if(a.x>W-a.r)a.x=W-a.r;if(a.y>H-a.r){a.y=H-a.r;a.px+=(a.x-a.px)*.05;}}}
    for(const b of B)if(!b.dash)b.a+=(b.x-b.px)/b.r*.8;
    // 食べる：ふれている「1つ下」の相手。満腹の動物は食べられない。だれを食べても1つぶん（3回食べると満腹、と分かりやすくする）
    for(const e of B){if(!e.k||e.dash||e.cd>0||e.dead||e.p>=PMAX)continue;let best=null;
      for(const q of B)if(q.k===e.k-1&&q.p<FULL&&!q.dash&&!q.dead&&Math.hypot(q.x-e.x,q.y-e.y)<q.r+e.r+2.5&&(!best||q.p<best.p))best=q;
      if(best){best.dead=true;const was=e.p;e.p=Math.min(PMAX,e.p+1);e.cd=.24;this.hit();this.idle=0;this.ev.push({k:'eat',x:best.x,y:best.y,r:best.r,kind:best.k,by:e.i,n:this.chain});
        if(was<FULL&&e.p>=FULL)this.ev.push({k:'full',b:e});}}
    // 満腹ダッシュ：通り道のみんなを背中に乗せて帰る
    for(const e of B)if(e.dash&&e.wind<=0){for(const q of B)if(q!==e&&!q.dash&&!q.dead&&Math.abs(q.y-e.y)<e.r+q.r*LANE&&Math.abs(q.x-e.x)<e.r+q.r*.5){if(q.p>=FULL){this.launch(q,.12);continue;} // 満腹の仲間にぶつかると、いっしょに走りだす
        q.dead=true;e.ride.push(q.k);this.march++;this.got[q.k]++;this.last=this.t;this.ev.push({k:'ride',x:q.x,y:q.y,kind:q.k,n:this.march});}
      if(e.x<-e.r-30||e.x>W+e.r+30){e.dead=true;this.home+=1+e.ride.length;}}
    this.b=B.filter(b=>!b.dead);
    if(this.march&&!this.b.some(b=>b.dash)){const n=this.march;this.march=0;this.top=Math.max(this.top,n);const add=n>=BONUS?n-BONUS+1:0;this.left+=add;this.idle=0;this.clear=Object.entries(this.f.goal).every(([k,v])=>this.got[k]>=v);this.ev.push({k:'march',n,add});}
    let dan=0;for(const b of this.b){if(!b.dash&&b.y-b.r<LINE&&this.t-b.born>1.2)b.hi+=dt;else b.hi=Math.max(0,b.hi-dt*2);dan=Math.max(dan,b.hi);}
    this.dan=dan;if(this.clear)return;if(dan>2.5&&!this.march)this.over='full';
    // 落とし終わって、走らせられる動物もいなければ終わり
    this.idle+=dt;if(this.left<=0&&this.idle>2.5&&!this.b.some(b=>b.dash||b.p>=FULL))this.over='none';
  }
}
