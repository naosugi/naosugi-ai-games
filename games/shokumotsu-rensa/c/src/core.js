// 「にげろ！巣穴」のルール（画面に依存しない）。マス: 0空 1〜4動物 9キツネ。r=0 が下
// 数字は sim.js で決めた。5x7・3種・キツネ約6手ごと・3手の猶予が、見きわめる人といちばん差がついた。
// MODE 1（キツネが着地してすぐ驚かす）は、ためるだけの人に負けるので不採用。比べるために残してある
const OPT={C:5,R:7,KINDS:3,FOX:6,MIN:3,CHASE:5,TURNS:70,MODE:2,WAIT:3};
const FOX=9,pts=n=>n*n; // 2ばい集めると4ばい＝待つほど得
class Game{
  constructor(seed,o=OPT){this.o=o;this.seed=seed|0;this.g=Array.from({length:o.C},()=>[]);this.score=0;this.turn=0;this.lost=0;this.saved=0;this.top=0;this.q=[];this.over=false;this.id=1;this.sinceFox=0;this.fill();}
  rnd(){let t=this.seed=this.seed+0x6D2B79F5|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}
  fill(){while(this.q.length<4){const n=this.sinceFox++,due=n>=this.o.FOX-2&&(n>=this.o.FOX+2||this.rnd()<.35);if(due){this.sinceFox=0;this.q.push(FOX);}else this.q.push(1+Math.floor(this.rnd()*this.o.KINDS));}}
  clone(){const w=Object.assign(Object.create(Game.prototype),this);w.g=this.g.map(c=>c.map(x=>({...x})));w.q=this.q.slice();return w;}
  nb(c,r){return[[c-1,r],[c+1,r],[c,r-1],[c,r+1]].filter(([a,b])=>this.g[a]&&this.g[a][b]);}
  group(c,r){const k=this.g[c][r].k;if(k===FOX)return[];const s=new Set([c*20+r]),o=[[c,r]];for(const[a,b]of o)for(const[x,y]of this.nb(a,b))if(this.g[x][y].k===k&&!s.has(x*20+y)){s.add(x*20+y);o.push([x,y]);}return o;}
  groups(){const s=new Set(),out=[];this.g.forEach((q,c)=>q.forEach((x,r)=>{if(x.k===FOX||s.has(c*20+r))return;const p=this.group(c,r);p.forEach(([a,b])=>s.add(a*20+b));out.push(p);}));return out;}
  remove(cells){const ids=new Set(cells.map(([c,r])=>this.g[c][r].i));this.g=this.g.map(q=>q.filter(x=>!ids.has(x.i)));}
  can(c){return !this.over&&this.g[c].length<this.o.R;}
  empty(){return this.g.reduce((a,q)=>a+this.o.R-q.length,0);}
  // キツネのとなりの群れは、まるごと逃げてしまう
  scare(c,r){const m=new Map();for(const[a,b]of this.nb(c,r))if(this.g[a][b].k!==FOX)for(const p of this.group(a,b))m.set(p[0]*20+p[1],p);return[...m.values()];}
  escape(c,r){const p=this.group(c,r);if(p.length<this.o.MIN)return null;const n=p.length,fox=[];
    if(n>=this.o.CHASE&&this.o.MODE===1){const s=new Set();for(const[a,b]of p)for(const[x,y]of this.nb(a,b))if(this.g[x][y].k===FOX&&!s.has(x*20+y)){s.add(x*20+y);fox.push([x,y]);}}
    this.score+=pts(n);this.saved+=n;this.top=Math.max(this.top,n);const ids=p.map(([a,b])=>this.g[a][b].i);this.remove([...p,...fox]);return{n,ids,cells:p,fox};}
  drop(c){if(!this.can(c))return null;const k=this.q.shift();this.fill();this.g[c].push({k,i:this.id++,w:this.o.WAIT});this.turn++;const ev=[];
    if(this.o.MODE===1){if(k===FOX){const p=this.scare(c,this.g[c].length-1);if(p.length){this.lost+=p.length;ev.push({k:'scare',cells:p});this.remove(p);}}}
    else{for(let a=0;a<this.g.length;a++)for(let b=0;b<this.g[a].length;b++){const x=this.g[a][b];if(x.k===FOX&&x.i!==this.id-1)x.w--;}
      for(;;){let f=null;this.g.forEach((q,a)=>q.forEach((x,b)=>{if(x.k===FOX&&x.w<=0&&!f)f=[a,b,x];}));if(!f)break;const p=this.scare(f[0],f[1]);
        if(p.length){this.lost+=p.length;ev.push({k:'scare',cells:p,ids:p.map(([a,b])=>this.g[a][b].i),fox:f[2].i});this.remove([...p,[f[0],f[1]]]);}else f[2].w=this.o.WAIT;}}
    if(this.turn>=this.o.TURNS)this.over='end';else if(!this.g.some((q,i)=>this.can(i)))this.over='full';return ev;}
}
