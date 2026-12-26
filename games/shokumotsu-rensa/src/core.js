// ルール本体（画面に依存しない）。解けるかの確認 src/solve.js でも同じものを使う。
// マスの値 = id*16 + 種類。0 は空。id は画面で同じコマを追いかけるため。
const COLS=6, ROWS=8;
const G=1, H=2, HF=3, C=4, CF=5, P=6, B=7; // 草 / 草食 / 草食(満腹) / 肉食 / 肉食(満腹) / フン / ぬし
const GRASS_MIN=3; // 1〜2つで食べられると、組む前に消えてしまい連鎖にならない
const T=v=>v&15, retype=(v,t)=>(v&~15)|t;
const at=(r,c)=>r*COLS+c; // r=0 がいちばん下
const NB=[];
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const a=[];if(r)a.push(at(r-1,c));if(r<ROWS-1)a.push(at(r+1,c));if(c)a.push(at(r,c-1));if(c<COLS-1)a.push(at(r,c+1));NB.push(a);}

function newState(stage){
  const s={g:new Array(COLS*ROWS).fill(0),id:1,turn:0,h:0,c:0,b:0,best:0};
  if(stage.boss){for(const r of[0,1])for(const c of[2,3])s.g[at(r,c)]=16*s.id+B;s.id++;}
  return s;
}
const cloneState=s=>({...s,g:s.g.slice()});
const pieceAt=(stage,i)=>stage.seq[i%stage.seq.length];
// rot: 0 横 ab / 1 縦 aが上 / 2 横 ba / 3 縦 bが上
function cellsOf(col,rot){return rot===0?[[1,col],[1,col+1]]:rot===2?[[1,col+1],[1,col]]:rot===1?[[2,col],[1,col]]:[[1,col],[2,col]];}
const maxCol=rot=>rot%2?COLS-1:COLS-2;
function height(g,c){let r=ROWS;while(r&&!g[at(r-1,c)])r--;return r;}
function canDrop(s,col,rot){
  if(col<0||col>maxCol(rot))return false;
  return rot%2?height(s.g,col)<=ROWS-2:height(s.g,col)<ROWS&&height(s.g,col+1)<ROWS;
}
function settle(g){
  let moved=false;
  for(let c=0;c<COLS;c++){let w=0;for(let r=0;r<ROWS;r++){const v=g[at(r,c)];if(!v)continue;if(T(v)===B){w=r+1;continue;}if(w!==r){g[at(w,c)]=v;g[at(r,c)]=0;moved=true;}w++;}}
  return moved;
}
function grassGroups(g){
  const seen=new Uint8Array(g.length),out=[];
  for(let i=0;i<g.length;i++){if(seen[i]||T(g[i])!==G)continue;
    const grp=[i];seen[i]=1;for(let k=0;k<grp.length;k++)for(const n of NB[grp[k]])if(!seen[n]&&T(g[n])===G){seen[n]=1;grp.push(n);}
    out.push(grp);}
  return out;
}
function findEats(g){
  const grass=[],meat=[];
  for(const grp of grassGroups(g)){if(grp.length<GRASS_MIN)continue;
    const by=new Set();for(const i of grp)for(const n of NB[i])if(T(g[n])===H)by.add(n);
    if(by.size)grass.push({cells:grp,by:[...by]});}
  const taken=new Set();
  for(let i=0;i<g.length;i++){const t=T(g[i]);if(t!==C&&t!==B)continue;
    for(const n of NB[i])if(T(g[n])===HF&&!taken.has(n)){taken.add(n);meat.push({cell:n,by:i});if(t===C)break;}}
  return grass.length||meat.length?{grass,meat}:null;
}
// 1手すすめる。steps に、画面で順に見せるようすを入れて返す
function drop(s0,stage,col,rot,wantSteps=true){
  const s=cloneState(s0),steps=[],p=pieceAt(stage,s.turn),cs=cellsOf(col,rot);
  const push=(k,x)=>{if(wantSteps)steps.push({k,g:s.g.slice(),h:s.h,c:s.c,b:s.b,...x});};
  const code={G,H,C};
  // 盤の上から落とす（縦のときは下のコマから）
  const order=[0,1].sort((a,b)=>cs[a][0]-cs[b][0]);
  for(const i of order){const c=cs[i][1];s.g[at(height(s.g,c),c)]=16*(s.id+i)+code[p[i]];}
  s.id+=2;s.turn++;push('land');
  let chain=0;
  const react=()=>{for(;;){
    const e=findEats(s.g);
    if(e){chain++;
      for(const x of e.grass){for(const i of x.cells)s.g[i]=0;for(const i of x.by){s.g[i]=retype(s.g[i],HF);s.h++;}}
      for(const x of e.meat){s.g[x.cell]=0;if(T(s.g[x.by])===B)s.b++;else s.g[x.by]=retype(s.g[x.by],CF);}
      push('eat',{e,chain});if(settle(s.g))push('fall');continue;}
    let n=0;for(let i=0;i<s.g.length;i++)if(T(s.g[i])===CF){s.g[i]=retype(s.g[i],P);s.c++;n++;}
    if(n){push('leave');continue;}
    for(let i=0;i<s.g.length;i++)if(T(s.g[i])===P){s.g[i]=retype(s.g[i],G);n++;}
    if(n){push('sprout');continue;}
    return;}};
  react();
  if(stage.flow&&!isClear(s,stage)){ // 川：下の段が右へ1マス。右はしは左へもどる
    for(let r=0;r<stage.flow;r++){const v=s.g[at(r,COLS-1)];for(let c=COLS-1;c;c--)s.g[at(r,c)]=s.g[at(r,c-1)];s.g[at(r,0)]=v;}
    push('flow');if(settle(s.g))push('fall');react();
  }
  s.best=Math.max(s.best,chain);
  return {s,steps,chain};
}
const progress=(s,stage)=>Object.entries(stage.goal).map(([k,n])=>[k,Math.min(n,k==='chain'?s.best:s[k]),n]);
const isClear=(s,stage)=>progress(s,stage).every(([,a,n])=>a>=n);
const anyMove=s=>{for(let r=0;r<2;r++)for(let c=0;c<COLS;c++)if(canDrop(s,c,r))return true;return false;};
