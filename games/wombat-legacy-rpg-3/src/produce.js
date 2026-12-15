// ---- 収穫物の ドット絵（IMPROVE.md P1〜P3）。このゲームの 肝 ----
// 作物ごとに 形・色・つやを 決め、1ピクセルずつ 光と 影を つけて 描く（左上から 光）。
// できばえ（S・A・B・C）で 見た目を かえる：
//   S：いちばん 大きく 形が そろい、つやと 光の 点。まわりに 金の ふち（場面の ほうで 光らせる）
//   A：大きく つや　B：ふつう　C：小さく いびつで くすみ、きずや しみが ある
// どの 大きさでも 描けるように、形は -1〜1 の 座標で 決める
const PR_RANK={S:{sc:1,irr:.015,sat:1.12,lum:1.04,gloss:1,blem:0},A:{sc:.94,irr:.035,sat:1.04,lum:1,gloss:.8,blem:0},
  B:{sc:.86,irr:.07,sat:.95,lum:.97,gloss:.35,blem:0},C:{sc:.74,irr:.17,sat:.7,lum:.88,gloss:0,blem:4}};
const PR_CACHE=new Map();
function hex2rgb(h){const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
function rgb2hsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}return [h,s,l];}
function hsl2rgb([h,s,l]){if(!s)return [l*255,l*255,l*255].map(Math.round);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};return [f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255));}
// できばえで 色を かえる（あざやかさ・明るさ）
function prTone(hex,rk){const [h,s,l]=rgb2hsl(hex2rgb(hex));return hsl2rgb([h,Math.min(1,s*rk.sat),Math.min(.97,l*rk.lum)]);}
function prHash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967296;}

function produceSprite(crop,rank,size){
  rank=PR_RANK[rank]?rank:'B';size=size||48;const key=crop+'|'+rank+'|'+size;
  if(PR_CACHE.has(key))return PR_CACHE.get(key);
  const N=size,RK=PR_RANK[rank],U=N/2;
  const col=new Array(N*N).fill(null),zb=new Float32Array(N*N).fill(-9);
  const seed=[...crop].reduce((a,c)=>a*31+c.charCodeAt(0),7)+(rank.charCodeAt(0)*13);
  const L=[-.55,-.68,.48],Ln=Math.hypot(...L);L[0]/=Ln;L[1]/=Ln;L[2]/=Ln;
  const toPx=(u)=>Math.round(U+u*U-.5);
  const put=(x,y,c,z)=>{if(x<0||y<0||x>=N||y>=N)return;const i=y*N+x;if(z!=null&&z<zb[i])return;col[i]=c;if(z!=null)zb[i]=z;};
  // ふくらんだ 形（だ円体）。rot は 回転、irr は ふちの でこぼこ、shape(t) で 細長い 形を ゆがめる
  const blob=(cx,cy,rx,ry,ramp,o={})=>{
    const rot=o.rot||0,irr=(o.irr!=null?o.irr:RK.irr),cs=Math.cos(rot),sn=Math.sin(rot),z0=o.z||0;
    const R=ramp.map(h=>prTone(h,RK)),s1=prHash(seed,o.k||1)*6,s2=prHash(seed,(o.k||1)+9)*6;
    const ext=Math.max(rx,ry)*(1+irr+.1);
    for(let py=Math.max(0,toPx(cy-ext)-1);py<=Math.min(N-1,toPx(cy+ext)+1);py++)for(let px=Math.max(0,toPx(cx-ext)-1);px<=Math.min(N-1,toPx(cx+ext)+1);px++){
      const u=(px+.5-U)/U-cx,v=(py+.5-U)/U-cy;let lu=u*cs+v*sn,lv=-u*sn+v*cs;
      if(o.taper){const t=lv/ry;lu/=Math.max(.15,1+o.taper*t);} // 下ぶくれ（ナス・イチゴ）
      if(o.bend){lv-=o.bend*(lu/rx)*(lu/rx)*ry;}                  // そり（キュウリ）
      const nx=lu/rx,ny=lv/ry,th=Math.atan2(ny,nx),rr=Math.hypot(nx,ny);
      const bd=1+irr*(Math.sin(3*th+s1)*.6+Math.sin(5*th+s2)*.4)+(o.ribs?Math.cos(th*o.ribs)*.035:0);
      if(rr>bd)continue;
      const nn=rr/bd,nz=Math.sqrt(Math.max(0,1-nn*nn));let gx=nx/bd,gy=ny/bd;const wx=gx*cs-gy*sn,wy=gx*sn+gy*cs;
      let I=Math.max(0,wx*L[0]+wy*L[1]+nz*L[2]);
      if(o.ribs){I*=.86+.14*Math.cos(th*o.ribs*2);}
      let lv5=I<.18?0:I<.4?1:I<.62?2:I<.82?3:4;if(o.flat)lv5=Math.min(lv5,3);
      let c=R[lv5];
      if(o.gloss&&RK.gloss>0&&I>.93&&nn<.62&&prHash(px,py)<RK.gloss)c=[255,255,255];
      put(px,py,c,z0+nz);
    }};
  const dot=(u,v,c,z)=>put(toPx(u),toPx(v),typeof c==='string'?hex2rgb(c):c,z!=null?z:9);
  const line=(u0,v0,u1,v1,c,z)=>{const n=Math.ceil(Math.hypot(u1-u0,v1-v0)*U)+1;for(let i=0;i<=n;i++)dot(u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,c,z);};
  const leaf=(cx,cy,rx,ry,rot,k)=>blob(cx,cy,rx,ry,['#1e4a16','#2e6a22','#428a30','#5eaa42','#86c860'],{rot,k,irr:.05,z:2,flat:1});
  const S=RK.sc;
  switch(crop){
    case 'potato':{ // でこぼこの 芋。芽の くぼみが 少し
      blob(0,.06,.74*S,.56*S,['#4a2e16','#734a26','#9c6c3a','#c2925a','#e2bc86'],{rot:-.25,irr:RK.irr+.05,k:1});
      for(const [a,b] of [[-.32,-.08],[.18,-.18],[.36,.2],[-.06,.3]]){const u=a*S,v=.06+b*S;dot(u,v,'#5a3a1c');dot(u+1/U,v,'#d8b07a');}
      for(let i=0;i<10;i++){const u=(prHash(seed,i)-.5)*1.1*S,v=.06+(prHash(seed,i+20)-.5)*.8*S;dot(u,v,'#8a5e32',1.5);}
      break;}
    case 'radish':{ // まるい 赤い 根。白い ひげ根。上に 葉の 柄
      for(const [r,dx] of [[-.35,-.16],[0,0],[.35,.16]]){line(dx*.5,-.3*S,dx+r*.25,-.92,'#4f8a30',3);}
      leaf(-.24,-.82,.18,.1,-.5,2);leaf(.02,-.9,.18,.1,0,3);leaf(.26,-.8,.18,.1,.5,4);
      blob(0,.12*S,.5*S,.48*S,['#5e0a18','#94142a','#c8243c','#e8526a','#ff98a8'],{gloss:1,k:5});
      line(0,.12*S+.47*S,.06,.98,'#f0e6da',4);dot(.06,.98,'#d8ccbc',4);
      break;}
    case 'satsuma':{ // 紡錘形の さつまいも（赤むらさき）。両はしが 細い
      blob(0,0,.84*S,.36*S,['#3e1026','#621a3c','#8a2a54','#b04a76','#d684a4'],{rot:-.5,irr:RK.irr+.03,k:6});
      const c=Math.cos(-.5),s=Math.sin(-.5);for(const t of [-1,1]){line(t*.8*S*c,t*.8*S*s,t*.98*c,t*.98*s,'#7a3a52',1);}
      for(let i=0;i<5;i++){const t=(i-2)*.32*S;dot(t*c-.3*S*s*.1,t*s+.18*S,'#e0b8c8',2);}
      break;}
    case 'peanut':{ // からつきの ラッカセイ：くびれの ある まゆ形 2つ。あみ目
      for(const [ox,oy,r,k] of [[-.12,-.1,-.5,14],[.14,.2,-.2,15]]){const cs=Math.cos(r),sn=Math.sin(r);
        for(const j of [-1,1])blob(ox+j*.3*S*cs,oy+j*.3*S*sn,.36*S,.3*S,['#7a5a32','#a07a48','#c8a070','#e0c08a','#f4dcaa'],{k:k*3+j,irr:.04});
        for(let j=-2;j<=2;j++)dot(ox+j*.14*S*cs,oy+j*.14*S*sn-.05,'#8a6a3a',1);}
      break;}
    case 'pea':{ // スナップエンドウ：まるく ふくらんだ さや 2本。ふくらみ 4つ と へた
      for(const [ox,oy,r,k] of [[-.1,-.12,-.55,12],[.12,.2,-.25,13]]){const cs=Math.cos(r),sn=Math.sin(r);
        blob(ox,oy,.78*S,.22*S,['#2e6a1a','#3f8a26','#58aa36','#7ac850','#b0e888'],{rot:r,k,irr:.015,flat:1});
        for(let j=-1.5;j<=1.5;j++)blob(ox+j*.32*S*cs,oy+j*.32*S*sn-.02*S,.15*S,.14*S,['#3a7a22','#4e9a30','#68b842','#8ad25e','#c0f098'],{k:k*3+j,irr:.02,z:.4});
        line(ox-.78*S*cs,oy-.78*S*sn,ox-.92*S*cs,oy-.92*S*sn-.06,'#4a7a2a',2);}
      break;}
    case 'edamame':{ // さや 2本。豆の ふくらみ 3つ と、ふちの うぶ毛
      for(const [ox,oy,r,k] of [[-.08,-.16,-.5,10],[.12,.2,-.3,11]]){const cs=Math.cos(r),sn=Math.sin(r);
        blob(ox,oy,.7*S,.24*S,['#244a16','#356a22','#4c8c30','#6cae46','#98d070'],{rot:r,k,irr:.02,flat:1});
        for(let j=-1;j<=1;j++)blob(ox+j*.42*S*cs,oy+j*.42*S*sn,.2*S,.18*S,['#2a561a','#3c7a26','#56a038','#78c050','#a8e080'],{k:k*3+j,irr:.02,z:.4});
        line(ox-.7*S*cs,oy-.7*S*sn,ox-.9*S*cs,oy-.9*S*sn-.04,'#5a7a2a',3);}
      for(let i=0;i<18;i++){const a=prHash(seed,i)*6.28,r=.95+prHash(seed,i+3)*.15;dot(Math.cos(a)*r*.7*S,Math.sin(a)*r*.42*S,'#d8ecb8',-1);}
      break;}
    case 'tomato':{ // ミニトマトの ふさ（3つ）。1本の 枝から わかれ、へたは 星の 形
      line(0,-.95,0,-.6,'#3a7a2a',1);
      const P=[[-.36,.04,.36],[.32,-.04,.34],[-.02,.46,.36]];
      for(const [u,v,r] of P){line(0,-.6,u*S*.8,(v-r)*S+.02,'#3a7a2a',1);blob(u*S,v*S+.04,r*S,r*.94*S,['#5a0808','#981018','#d02424','#f05444','#ff9c8c'],{gloss:1,k:(u*10|0)+20});
        for(let a=0;a<5;a++){const an=a/5*6.28-1.57;line(u*S,(v-r*.9)*S+.04,u*S+Math.cos(an)*.13*S,(v-r*.9)*S+.04+Math.sin(an)*.07*S,'#2e6a22',5);}}
      break;}
    case 'cucumber':{ // 少し そった 長い 実。白い いぼ と 先の 黄色い 花
      blob(0,.04,.9*S,.22*S,['#123214','#1e4a1c','#2e6a28','#4a8c36','#78b452'],{rot:-.42,bend:.45,k:7,gloss:.6});
      const c=Math.cos(-.42),s=Math.sin(-.42);
      for(let i=0;i<9;i++){const t=(i-4)*.19*S,o=((i%2)?.1:-.08)*S;const u=t*c-o*s,v=.04+t*s+o*c-.45*.22*S*(t/.9/S)*(t/.9/S);dot(u,v,'#d8ecc0',2);dot(u+1/U,v+1/U,'#1e4a1c',2);}
      dot(.9*S*c,.04+.9*S*s,'#f2d23a',3);dot(.9*S*c+1/U,.04+.9*S*s,'#f8e070',3);line(-.86*S*c,.04-.86*S*s,-.98*c,.04-.98*s+.04,'#5a7a2a',3);
      break;}
    case 'eggplant':{ // 下ぶくれの こい むらさき。つやが 強い。へたに とげ
      blob(0,.16,.48*S,.72*S,['#140818','#2a1038','#44195a','#663080','#9a60b4'],{taper:.5,gloss:1,k:8,rot:.15});
      blob(.04,-.5*S,.32*S,.14*S,['#1a2a14','#2a4a22','#3e6a30','#5a8a44','#7aaa5a'],{k:9,z:3,irr:.12});
      for(const a of [-.5,0,.5])line(.04+a*.4*S,-.46*S,.04+a*.52*S,-.3*S,'#2a4a22',4);
      line(.04,-.62*S,.12,-.94,'#4a6a2a',4);dot(.12,-.94,'#3a5a20',4);
      break;}
    case 'shishito':{ // シシトウ：細長く 少し まがった 実（2本）。つやが あり、へたは 緑の ぼうし
      for(const [oy,r,k,fl] of [[-.2,-.28,11,1],[.22,-.12,12,-1]]){
        blob(0,oy,.82*S,.2*S,['#1e3e12','#2e5a1a','#447a26','#609c36','#8cc052'],{rot:r,k,bend:.18*fl,irr:RK.irr+.04,gloss:.7});
        const c=Math.cos(r),s2=Math.sin(r),hx=-.82*S*c,hy=oy-.82*S*s2;
        blob(hx,hy,.12*S,.14*S,['#244a16','#356a22','#4c8c30','#6cae46','#98d070'],{k:k+5,z:2,irr:.1});
        line(hx,hy,hx-.16,hy-.1,'#5a7a2a',3);}
      break;}
    case 'strawberry':{ // ハート形。つぶつぶの 種と 星の へた
      blob(0,.12,.62*S,.66*S,['#5a0812','#981428','#cc2438','#ee5258','#ff9c94'],{taper:-.55,gloss:1,k:13});
      for(let y=-.4;y<.7;y+=.2)for(let x=-.6;x<.6;x+=.22){const u=(x+(Math.round(y*5)%2?.11:0))*S,v=.12+y*S;const t=(v-.12)/(.66*S),w=.62*S*Math.max(.15,1-.55*t);if(Math.abs(u)<w*.82&&Math.abs(t)<.85)dot(u,v,'#f8dc6a',2);}
      for(let a=0;a<6;a++){const an=a/6*6.28;leaf(Math.cos(an)*.2*S,-.5*S+Math.sin(an)*.06*S,.2*S,.07*S,an,20+a);}
      line(0,-.56*S,.06,-.86,'#3a7a2a',4);
      break;}
    case 'melon':{ // スイカ：まるい 緑に こい しま
      blob(0,.06,.9*S,.82*S,['#0a2a10','#16461c','#256a28','#3e8a36','#6eb45a'],{k:14,gloss:.5});
      for(let i=-3;i<=3;i++){for(let v=-.8;v<.9;v+=1/U){const u=(i*.26+Math.sin(v*14+i)*.045)*S,vv=.06+v*S*.82*.98;const ru=u/(.9*S),rv=(vv-.06)/(.82*S);if(ru*ru+rv*rv<.92)dot(u,vv,'#0e3414',1.6);}}
      line(0,-.76*S,.1,-.92,'#5a6a2a',4);line(.1,-.92,.2,-.86,'#5a6a2a',4);
      break;}
    case 'pumpkin':{ // カボチャ：ひらたい 形に すじ。白っぽい 点と 太い へた
      blob(0,.1,.9*S,.66*S,['#0e2416','#1a3a24','#2a5a34','#3e7a46','#6a9e66'],{ribs:7,k:15});
      for(let i=0;i<16;i++){const a=prHash(seed,i+40)*6.28,r=prHash(seed,i+50)*.7;dot(Math.cos(a)*r*.9*S,.1+Math.sin(a)*r*.66*S,'#a8c890',1.5);}
      blob(0,-.6*S,.12*S,.16*S,['#3a2a14','#5a4220','#7a5a30','#9a7a48','#bc9a64'],{k:16,z:3,irr:.05});
      break;}
    case 'corn':{ // トウモロコシ：黄色い つぶが たての 列に 並ぶ。皮が 左右から 下半分を 包み、上に ひげ
      const kr=['#7a4e06','#b07a0e','#e0aa20','#f6d050','#fff0a0'].map(h=>prTone(h,RK));
      blob(0,-.06,.32*S,.8*S,['#7a4e06','#b07a0e','#e0aa20','#f6d050','#fff0a0'],{k:19,irr:.01});
      for(let i=-3;i<=3;i++)for(let j=-8;j<=7;j++){const u=i*.085*S,v=-.06+j*.095*S+((i+8)%2?.045*S:0);const w=.32*S*Math.sqrt(Math.max(0,1-((v+.06)/(.8*S))**2));
        if(Math.abs(u)>w*.9)continue;dot(u,v,kr[Math.max(0,Math.min(4,2-Math.round(i*.7)+(j%2?0:0)))],1.2);dot(u,v+1/U,kr[Math.max(0,1-Math.round(i*.4))],1.2);}
      blob(-.3*S,.34*S,.17*S,.62*S,['#1e4a16','#2e6a22','#4a8a30','#6aaa44','#92c866'],{rot:.3,k:17,z:2.5,flat:1});
      blob(.3*S,.34*S,.17*S,.62*S,['#1e4a16','#2e6a22','#4a8a30','#6aaa44','#92c866'],{rot:-.3,k:18,z:2.5,flat:1});
      line(0,.84*S,0,.98,'#5a7a2a',3);
      for(let i=0;i<7;i++)line((i-3)*.025,-.82*S,(i-3)*.07,-.99,i%2?'#8a5a2a':'#b8864a',5);
      break;}
    default:blob(0,0,.6*S,.6*S,['#5a3a1e','#7e5530','#a8773f','#c99a5a','#e6c48a'],{});
  }
  // S：左上に 小さな 光の 点（十字）
  if(rank==='S'){let bx=-1,by=-1;for(let y=0;y<N&&bx<0;y++)for(let x=0;x<N;x++){const i=y*N+x;if(col[i]&&zb[i]>-1&&x>N*.25){bx=x;by=y+Math.round(N*.12);break;}}
    if(bx>=0)for(const [dx,dy,c] of [[0,0,[255,255,255]],[1,0,[255,250,210]],[-1,0,[255,250,210]],[0,1,[255,250,210]],[0,-1,[255,250,210]]])put(bx+dx+2,by+dy,c);}
  // C：しみ・きず
  for(let i=0;i<RK.blem;i++){let tries=0;while(tries++<30){const x=Math.floor(prHash(seed,i*7+tries)*N),y=Math.floor(prHash(seed,i*11+tries+99)*N),k=y*N+x;
    if(col[k]&&zb[k]>-1){const c=col[k];col[k]=[c[0]*.55|0,c[1]*.5|0,c[2]*.45|0];if(x+1<N&&col[k+1])col[k+1]=[c[0]*.7|0,c[1]*.65|0,c[2]*.6|0];break;}}}
  // ふち：となりの 色を こく した 線（黒で 囲まない）
  const out=document.createElement('canvas');out.width=N;out.height=N;const x=out.getContext('2d');const im=x.createImageData(N,N);
  const set=(i,c,a)=>{im.data[i*4]=c[0];im.data[i*4+1]=c[1];im.data[i*4+2]=c[2];im.data[i*4+3]=a==null?255:a;};
  for(let y=0;y<N;y++)for(let x2=0;x2<N;x2++){const i=y*N+x2;
    if(col[i]){set(i,col[i]);continue;}
    let nb=null;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x2+dx,yy=y+dy;if(xx<0||yy<0||xx>=N||yy>=N)continue;const j=yy*N+xx;if(col[j]){nb=col[j];break;}}
    if(nb)set(i,[nb[0]*.32|0,nb[1]*.28|0,nb[2]*.3|0]);}
  x.putImageData(im,0,0);
  PR_CACHE.set(key,out);return out;
}
// 大きく 見せる 作物（スイカ・カボチャ）は 1つ、ほかは 3つ 並べる
const PR_BIG={melon:1,pumpkin:1};
// 一覧の 小さな 絵も 同じ 収穫物の 絵（かご・相場・図鑑・遠征の 食料）
function prodIcon(cvs,crop,rank){if(!crop||crop==='green'||!CROPS[crop]){iconCanvas(cvs,crop);return;}cvs.width=48;cvs.height=48;const x=cvs.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,48,48);x.drawImage(produceSprite(crop,rank||'B',48),0,0);}
function bindIcons(root){root.querySelectorAll('[data-ic]').forEach(c=>c.dataset.rk?prodIcon(c,c.dataset.ic,c.dataset.rk):iconCanvas(c,c.dataset.ic));}
