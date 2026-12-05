// Wombat pixel art: copied from games/kami-wombat/index.html (same author, MIT)
const PAL={o:'#2a1a12',b:'#86613f',l:'#a17a53',d:'#5e4128',f:'#a9845d',n:'#3f3230',nh:'#64544f',e:'#0d0806',w:'#ffffff',p:'#d1b796',c:'#c98a7a',k:'#e2d9ca',m:'#6e4f34',v:'#b89c7c'};

// ---------- shared pixel helpers ----------
function mkGrid(W,H){
  const g=new Array(W*H).fill(0),pt=new Uint8Array(W*H);
  const S=(x,y,c,p=9)=>{x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return;g[y*W+x]=c;pt[y*W+x]=p;};
  const SE=(cx,cy,rx,ry,n,p,fn)=>{
    for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){
      const dx=Math.abs((x+.5-cx)/rx),dy=(y+.5-cy)/ry;if(Math.pow(dx,n)+Math.pow(Math.abs(dy),n)<=1)S(x,y,fn(x,y,dy),p);}
  };
  const E=(cx,cy,rx,ry,p,fn)=>SE(cx,cy,rx,ry,2,p,fn);
  return {W,H,g,pt,S,SE,E};
}
// fluffy silhouette: little tufts on upper edges of fur parts
function fuzz(G,pids,maxY){
  const {W,H,g,pt}=G,add=[];
  for(let y=1;y<Math.min(H,maxY);y++)for(let x=1;x<W-1;x++){
    const i=y*W+x;if(!pids.includes(pt[i]))continue;
    if(!g[i-W]&&((x*5+y*3)%7===0))add.push([i-W,g[i]==='f'?'l':g[i],pt[i]]);
    else if(!g[i-1]&&((y*5+x)%6===0))add.push([i-1,g[i],pt[i]]);
    else if(!g[i+1]&&((y*7+x)%6===0))add.push([i+1,g[i],pt[i]]);
  }
  for(const [i,c,p] of add){g[i]=c;pt[i]=p;}
}
function outline(G){
  const {W,H}=G,out=G.g,fin=out.slice();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x;if(out[i])continue;
    if((x>0&&out[i-1])||(x<W-1&&out[i+1])||(y>0&&out[i-W])||(y<H-1&&out[i+W]))fin[i]='o';
  }
  return fin;
}
// grizzled frosting on fur: light tips scattered on the upper part
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const frost=(x,y,r)=>r<.6&&hash(x,y)<(r<.3?.11:.05);

// ---------- side view ----------
const WW=48,WH=32,AX=20;
function renderWombat(o){
  const G=mkGrid(WW,WH),{g,pt,S,SE,E}=G;
  const sq=o.sq||0,low=o.low||0,bob=o.bob||0;
  const bcx=19,bcy=18+bob+low,brx=14.5*(1+sq),bry=7.6+(o.br||0)-sq*6;
  const hcx=29.5+(o.hx||0),hcy=bcy-.5+(o.hy||0);
  const claws=[];
  if(!o.noLegs){
    const legs=[[7,'d',0,0],[23,'d',1,1],[11,'b',1,0],[27,'b',0,1]];
    for(const [lx,c,ph,fr] of legs){
      let lift=0,sx=0;
      if(o.walk&&(!o.dig||fr)){ if(ph===o.wp){lift=1;sx=1;} }
      for(let y=Math.floor(bcy+5);y<=27-lift;y++)for(let x=lx+sx;x<lx+sx+3;x++)S(x,y,y>=26-lift?'d':c,1);
      if(fr)claws.push([lx+sx+3,27-lift],[lx+sx+3,26-lift]); else claws.push([lx+sx+3,27-lift]);
    }
  }
  const bsh=(x,y)=>{const r=(y+.5-(bcy-8))/16;return r<.22?(frost(x,y,r)?'f':'l'):r>.78?'d':(frost(x,y,r)?'f':'b');};
  const rearX=bcx-brx+1.2;
  E(bcx,bcy,brx,bry,2,(x,y)=>bsh(x,y));
  SE(bcx-6.5,bcy-.8,8.6,bry+1.1,2.25,2,(x,y)=>bsh(x,y));
  for(let y=0;y<WH;y++)for(let x=0;x<Math.floor(rearX);x++)if(pt[y*WW+x]===2){g[y*WW+x]=0;pt[y*WW+x]=0;}
  const K=1.28;
  // far ear
  E(hcx-5.6*K,hcy-5.6*K+(o.ear||0)*.6,1.5*K,2*K,4,()=>'d');
  // head
  const hsh=(x,y)=>{const r=(y+.5-(hcy-6*K))/(12*K);return r<.25?(frost(x,y,r)?'f':'l'):r>.8?'d':(frost(x,y,r)&&x<hcx+2?'f':'b');};
  E(hcx-1.5*K,hcy,6.3*K,5.7*K,3,hsh);
  SE(hcx+3.6*K,hcy+1.3*K,4.4*K,4*K,3.2,3,hsh);
  fuzz(G,[2,3],bcy+2);
  // near ear: small, pale rim
  const ey0=hcy-5.7*K-(o.ear>0?1:0)+(o.ear<0?1.4:0);
  E(hcx-3.4*K,ey0,1.6*K,2.1*K,4,(x,y,dy)=>dy<-.3?'p':'d');S(hcx-3.4*K-.6,ey0-2.1*K,'p',4);
  // nose: big bare matte nose
  const ncx=hcx+6.6*K,ncy=hcy+.4*K;
  SE(ncx,ncy,2.4*K,2.8*K,3,5,()=>'n');
  S(ncx-1.6,ncy-2.4,'nh',5);S(ncx-.6,ncy-2.4,'nh',5);S(ncx-1.6,ncy-1.4,'nh',5);
  S(ncx+1.5,ncy+.8,'e',5);S(ncx+.5,ncy+.8,'e',5);
  // eye: small round beady
  const ex=Math.floor(hcx+.8*K),ey=Math.floor(hcy-2.6*K);
  if(o.eye==='closed'){S(ex,ey+1,'e');S(ex+1,ey+1,'e');}
  else if(o.eye==='half'){S(ex-1,ey,'e');S(ex,ey,'e');S(ex,ey+1,'e');S(ex+1,ey+1,'e');}
  else if(o.eye==='happy'){S(ex-1,ey+1,'e');S(ex,ey,'e');S(ex+1,ey+1,'e');}
  else if(o.eye==='strain'){S(ex-1,ey,'e');S(ex,ey+1,'e');S(ex-1,ey+2,'e');}
  else {S(ex,ey,'w');S(ex+1,ey,'e');S(ex,ey+1,'e');S(ex+1,ey+1,'e');}
  if(o.blush){S(hcx+1.4*K,hcy+2*K,'c');S(hcx+1.4*K+1,hcy+2*K,'c');}
  // mouth
  S(ncx-2.5,ncy+3.8,'o');S(ncx-1.5,ncy+3.8,'o');if(o.chew){S(ncx-2.5,ncy+4.8,'o');S(ncx-1.5,ncy+4.8,'o');}
  // joey
  if(o.joey>0){
    const jx=bcx+.5,jy=bcy+bry+2.5-o.joey;
    E(jx,jy,3.4,2.9,6,(x,y,dy)=>dy>.6?'b':'l');
    S(jx-2,jy-3,'p',6);S(jx-1,jy-3,'l',6);
    S(jx+1,jy-1,'e',6);S(jx+3,jy+.2,'n',6);S(jx+2,jy+.2,'n',6);
  }
  // inner edges
  const out=g.slice();
  for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
    const i=y*WW+x,p=pt[i];if(!p)continue;
    for(const [qx,qy] of [[x-1,y],[x+1,y],[x,y+1],[x,y-1]]){
      if(qx<0||qy<0||qx>=WW||qy>=WH)continue;const q=pt[qy*WW+qx];
      if(p===3&&q===2&&(qx<x||qy>y)){out[i]='d';break;}
      if(p===6&&(q===2||q===1)){out[i]='o';break;}
      if(p===2&&q===1&&qy>y){out[i]='d';break;}
    }
  }
  G.g=out;
  const fin=outline(G);
  // claws & whiskers drawn over the outline
  const P=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<WW&&y<WH)fin[y*WW+x]=c;};
  for(const [x,y] of claws)P(x,y,'k');
  P(ncx-2.5,ncy+2.4,'v');P(ncx-1.5,ncy+3,'v');
  P(ncx-3,ncy+1.6,'v');P(ncx-4,ncy+1.8,'v');
  return {W:WW,H:WH,ax:AX,img:fin};
}

// ---------- front view ----------
const FW=40,FH=32,FAX=20;
function renderFront(o){
  const G=mkGrid(FW,FH),{g,pt,S,SE,E}=G;
  const sq=o.sq||0,cx=20,ty=o.bob||0;
  const bry=10.6+(o.br||0)-sq*8,brx=14*(1+sq);
  const bcy=27.5-bry;
  // paws (behind body first)
  const pawY=26;
  // body
  const fsh=(x,y)=>{const r=(y+.5-(bcy-bry))/(2*bry);return r<.18?(frost(x,y,r)?'f':'l'):r>.82?'d':(frost(x,y,r)?'f':'b');};
  E(cx,bcy,brx,bry,2,fsh);
  // head merges with body (no neck)
  const hcy=bcy-3.2+ty+(o.hy||0),hrx=10.4*(1+sq*.5),hry=8.6;
  E(cx,hcy,hrx,hry,3,(x,y,dy)=>dy<-.55?(frost(x,y,0)?'f':'l'):'b');
  // ears: small, wide-set, pale rims
  const eo=o.ear>0?1:0;
  for(const s of [-1,1]){
    const ex=cx+s*7.6,ey=hcy-7.4-eo;
    E(ex,ey,2.2,2.6,4,(x,y,dy)=>dy<-.25||Math.abs(x+.5-ex)>1.4?'p':'d');
  }
  fuzz(G,[2,3],bcy);
  // face: slightly lighter muzzle
  E(cx,hcy+3.8,6,3.6,5,()=>'l');
  // eyes: small, round, beady, wide-set
  for(const s of [-1,1]){
    const ex=Math.floor(cx+s*4.6-(s<0?1:0)),ey=Math.floor(hcy-1);
    if(o.eye==='closed'){S(ex,ey+1,'e');S(ex+1,ey+1,'e');}
    else if(o.eye==='half'){S(ex,ey,'d');S(ex+1,ey,'d');S(ex,ey+1,'e');S(ex+1,ey+1,'e');S(ex+(s<0?0:1),ey+1,'e');}
    else if(o.eye==='happy'){S(ex,ey+1,'e');S(ex+1,ey,'e');S(ex+2,ey+1,'e');}
    else {S(ex,ey,'e');S(ex+1,ey,'e');S(ex,ey+1,'e');S(ex+1,ey+1,'e');S(ex+(s<0?0:0),ey,'w');}
  }
  if(o.blush){S(cx-7,hcy+2,'c');S(cx-6,hcy+2,'c');S(cx+6,hcy+2,'c');S(cx+7,hcy+2,'c');}
  // big bare nose
  // big bare nose: wide top, rounded bottom (shield shape), nostrils at the lower sides
  const ny=hcy+3.4+(o.nw||0);
  for(let y=Math.floor(ny-2.9);y<=ny+2.9;y++){const t=(y+.5-(ny-2.9))/5.8;let hw=4.7-2.4*t*t;if(t<.22)hw-=(.22-t)*6;
    for(let x=Math.floor(cx-hw);x<cx+hw;x++)S(x,y,t<.25?'nh':'n',6);}
  S(cx-3,ny+.6,'e',6);S(cx-2,ny+1.4,'e',6);S(cx+2,ny+.6,'e',6);S(cx+1,ny+1.4,'e',6);
  S(cx-.5,ny+2.2,'o',6);
  // mouth
  S(cx-.5,ny+3.3,'o');S(cx-1.5,ny+4,'o');S(cx+.5,ny+4,'o');
  if(o.chew){S(cx-.5,ny+4.2,'o');}
  G.g=g;
  const fin=outline(G);
  const P=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<FW&&y<FH)fin[y*FW+x]=c;};
  // front paws with long pale claws, turned slightly inward
  for(const s of [-1,1]){
    const px=cx+s*5.5;
    for(let y=pawY;y<=27;y++)for(let x=Math.floor(px-2);x<=Math.floor(px+1);x++)P(x,y,'d');
    P(px-2,28,'o');P(px+1,28,'o');
    const c0=s<0?px:px-2;P(c0-1,28,'k');P(c0,28,'k');P(c0+1,28,'k');
    P(px-3,pawY,'o');P(px+2,pawY,'o');P(px-3,27,'o');P(px+2,27,'o');
  }
  // whiskers
  for(const s of [-1,1]){
    const b=s<0?-1:0;
    P(cx+s*6.5+b,hcy+3.6,'v');P(cx+s*7.5+b,hcy+3.1,'v');P(cx+s*8.5+b,hcy+2.8,'v');
    P(cx+s*6.5+b,hcy+5,'v');P(cx+s*7.5+b,hcy+5.4,'v');P(cx+s*8.5+b,hcy+6,'v');
  }
  return {W:FW,H:FH,ax:FAX,img:fin};
}

export function maskOf(R){const {W,H,img}=R;return (x,y)=>x>=0&&y>=0&&x<W&&y<H&&!!img[y*W+x];}
export {PAL,renderWombat,renderFront,hash};
