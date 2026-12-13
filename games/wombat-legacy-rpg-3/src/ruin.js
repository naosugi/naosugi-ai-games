// ---- 遺跡の 中：「進む」か「村へ もどる」を えらぶだけ。地図は 2の ダンジョンの 絵で、3匹が 歩く ようすを 見せる ----
// 'S' 入口 '.' 通路 '#' 壁 'D' 下への かいだん 'B' ボスの とびら（いちばん下の 階） 'L' レガシーの たな 'T' 小さな 箱
let RU=null;
const wait=ms=>new Promise(r=>setTimeout(r,G.reduce?Math.min(ms,120):ms));
// ロボットは 2の 敵の 絵の かわりに 3の ロボットの 絵で
{const _es=enemySprite;enemySprite=function(look){return look&&look.robot?robotSprite(look.robot):_es(look);};}
// ---- 階の 地図：遺跡と 階ごとに 決まった 形 ----
function hashStr(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
function genRuinFloor(ruin,fl){
  const R=RUINS[ruin],[cw,ch]=R.sz,r=rng(hashStr(ruin)*101+fl*977+13),W=cw*2+1,H=ch*2+1;
  const m=Array.from({length:H},()=>Array(W).fill('#'));
  const vis=new Set(['0,0']),st=[[0,0]];m[1][1]='.';
  while(st.length){const [cx,cy]=st[st.length-1];
    const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[cx+dx,cy+dy,dx,dy]).filter(([x,y])=>x>=0&&y>=0&&x<cw&&y<ch&&!vis.has(x+','+y));
    if(!nb.length){st.pop();continue;}
    const [nx,ny,dx,dy]=nb[Math.floor(r()*nb.length)];m[cy*2+1+dy][cx*2+1+dx]='.';m[ny*2+1][nx*2+1]='.';vis.add(nx+','+ny);st.push([nx,ny]);}
  for(let k=0,t=0;k<Math.floor(cw*ch/6)&&t<200;t++){const x=1+Math.floor(r()*(W-2)),y=1+Math.floor(r()*(H-2));
    if(m[y][x]!=='#')continue;const hz=x%2===0&&y%2===1&&m[y][x-1]==='.'&&m[y][x+1]==='.',vt=x%2===1&&y%2===0&&m[y-1][x]==='.'&&m[y+1][x]==='.';if(hz||vt){m[y][x]='.';k++;}}
  const dist=bfs(m,1,1);
  const open=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>m[y+b][x+a]!=='#').length;
  const dead=[];for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2){if(x===1&&y===1)continue;if(open(x,y)===1)dead.push([x,y,dist[y][x]]);}
  dead.sort((a,b)=>b[2]-a[2]);
  const last=fl===R.floors.length-1,goal=dead.shift()||[W-2,H-2];
  m[goal[1]][goal[0]]=last?'B':'D';
  const leg={};const items=(LEGACY[ruin]||[]).map((L,i)=>i).filter(i=>LEGACY[ruin][i].fl===fl);
  const cells=dead.slice();
  const rooms=[];for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2)if(m[y][x]==='.'&&!(x===1&&y===1)&&dist[y][x]>2)rooms.push([x,y]);
  for(const i of items){const c=cells.shift()||rooms.splice(Math.floor(r()*rooms.length),1)[0];if(!c)break;m[c[1]][c[0]]='L';leg[c[0]+','+c[1]]=i;}
  for(const c of cells.slice(0,2))m[c[1]][c[0]]='T';
  m[1][1]='S';
  return {m,W,H,leg};
}
function bfs(m,sx,sy){const H=m.length,W=m[0].length,d=Array.from({length:H},()=>Array(W).fill(-1));const q=[[sx,sy]];d[sy][sx]=0;
  while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(m[Y]&&m[Y][X]!==undefined&&m[Y][X]!=='#'&&d[Y][X]<0){d[Y][X]=d[y][x]+1;q.push([X,Y]);}}}return d;}
const boxKey=(x,y)=>RU.ruin+'_'+RU.fl+'_'+x+'_'+y;
// ---- 出発 ----
function startRuin(id,how){
  const R=RUINS[id];
  RU={ruin:id,fl:0,got:{gold:0,herb:0,mat:0},leg:Object.assign({},(G.legacy||{})[id]||{}),found:[],dir:'right',trail:[],since:0,busy:0,fx:[],t0:performance.now()};
  if(how==='door')RU.fl=R.floors.length-1;
  if(how==='short')RU.fl=G.short[id];
  healAll();V2.setF({f:R.floors[RU.fl]});V2.fieldEnter();V2.renderParty();
  try{ensureAudio();playMusic('dungeon');}catch(e){}
  enterFloor(how==='door');
}
function enterFloor(toDoor){
  const R=RUINS[RU.ruin];RU.fm=genRuinFloor(RU.ruin,RU.fl);RU.px=1;RU.py=1;RU.trail=[[1,1],[1,1]];RU.t0=performance.now();RU.since=0;RU.seen={};
  if(toDoor){const f=RU.fm;for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if(f.m[y][x]==='B'){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>f.m[b][a]!=='#');if(n){RU.px=n[0];RU.py=n[1];RU.trail=[n,n];}}
    for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if('LT'.includes(f.m[y][x]))RU.seen[x+','+y]=1;}
  V2.setF({f:R.floors[RU.fl]});V2.updateTop(R.n+'　'+(RU.fl+1)+'階');
  V2.banner(R.n,(RU.fl+1)+'階','#efe6d2',1400);
  ruinMenu(toDoor?'村人たちが 見つけた 道を とおって、いちばん 奥の とびらの 前まで 来た。':RU.fl===0?R.n+'に 入った。\nこわれた 明かりが またたいている。':(RU.fl+1)+'階に おりた。');
  if(!G.tipField){G.tipField=1;setTimeout(()=>obabaSay(['「進む」を おすと、3匹が 先へ 歩いていく。','光る たなには、むかしの 人の のこした もの（レガシー）が ある。','あぶなく なったら「村へ もどる」。負けても 何も なくさない。'],'ヒント'),300);}
  save();
}
// つぎに 向かう ところ：まだ 見ていない たな・箱 → かいだん・とびら
function nextTarget(){
  const f=RU.fm,d=bfs(f.m,RU.px,RU.py);let best=null;
  for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++){const t=f.m[y][x];if(d[y][x]<=0)continue;
    const want=(t==='L'||t==='T')&&!RU.seen[x+','+y];if(want&&(!best||d[y][x]<best.d))best={x,y,d:d[y][x],t};}
  if(best)return best;
  for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++){const t=f.m[y][x];if((t==='D'||t==='B')&&d[y][x]>0)return {x,y,d:d[y][x],t};}
  return null;
}
function pathTo(tx,ty){const f=RU.fm,d=bfs(f.m,tx,ty);const path=[];let x=RU.px,y=RU.py;
  while(!(x===tx&&y===ty)){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>d[b]&&d[b][a]>=0&&d[b][a]<d[y][x]).sort((p,q)=>d[p[1]][p[0]]-d[q[1]][q[0]])[0];if(!n)break;path.push(n);x=n[0];y=n[1];}
  return path;}
function ruinMenu(text){
  if(!RU)return;const R=RUINS[RU.ruin],tgt=nextTarget(),done=G.ruins&&G.ruins[RU.ruin];
  const where=tgt?(tgt.t==='D'?'下への かいだんへ':tgt.t==='B'?(done?'いちばん 奥の 部屋へ':'大きな とびらへ'):'まだ 見ていない ところへ'):'';
  V2.setMsg(text||(R.n+'　'+(RU.fl+1)+'階'));
  V2.setCmds([
    {label:'⬆ 進む',sub:where||'この 階は もう 見た',fn:advance,cls:'wide hi',dis:!tgt},
    {label:'🌿 やくそう',sub:'×'+(G.inv.herb||0)+'　いちばん へっている 仲間に',fn:useHerbField,dis:!(G.inv.herb>0)},
    {label:'🏠 村へ もどる',sub:'その日は 夜に なる',fn:async()=>{const c=await V2.ask('遺跡を 出て、村へ もどりますか？',[{label:'🏠 村へ もどる',cls:'wide hi'},'まだ 探索する']);if(c===0)leaveRuin('back');else ruinMenu();}},
    {label:'📖 この 遺跡',sub:'わかっていること',fn:()=>{const k=modal(ruinKnown(RU.ruin)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=k.close;}},
  ]);
}
// 進む：次の 場所まで 歩く。とちゅうで 動物に 出会う ことも ある
async function advance(){
  if(!RU||RU.busy)return;const tgt=nextTarget();if(!tgt)return;RU.busy=1;V2.setCmds([]);
  const R=RUINS[RU.ruin],path=pathTo(tgt.x,tgt.y);
  V2.setMsg(['しずかな 通路を すすむ。','ほこりっぽい 通路を すすむ。','どこかで 水の 音が する。','根っこが ゆかを わっている。'][Math.floor(Math.random()*4)]);
  for(const [nx,ny] of path){
    await walkTo(nx,ny);if(!RU)return;
    RU.since++;
    const rate=R.tut?1/9:1/6;
    if(RU.since>2&&Math.random()<rate&&!(nx===tgt.x&&ny===tgt.y)){RU.since=0;
      const en=rollGroup(R.floors[RU.fl],rnd).slice(0,R.tut?2:3);
      const r=await ruinBattle(en,{});if(!RU||r==='lose'||r==='boss')return;
      RU.busy=0;ruinMenu('やっつけた。先へ 進もう。');return;}
  }
  RU.busy=0;await arrive(tgt);
}
function walkTo(nx,ny){return new Promise(res=>{
  const dx=nx-RU.px,dy=ny-RU.py;RU.dir=dx>0?'right':dx<0?'left':dy>0?'down':'up';
  const old=RU.trail;RU.trail=[[RU.px,RU.py],old[0]];
  RU.moving={fx:RU.px,fy:RU.py,t0:performance.now(),dur:G.reduce?60:170,ptr:old};RU.px=nx;RU.py=ny;
  setTimeout(()=>{if(RU)RU.moving=null;res();},G.reduce?60:170);});}
async function arrive(tgt){
  const f=RU.fm,key=tgt.x+','+tgt.y;RU.seen[key]=1;RU.busy=1;
  if(tgt.t==='L'){const i=f.leg[key];if(i!=null&&!RU.leg[i]){await openShelf(i);}else await V2.talk('からっぽの たなだ。');}
  else if(tgt.t==='T'){await openBox(tgt.x,tgt.y);}
  else if(tgt.t==='D'){G.deep=G.deep||{};G.deep[RU.ruin]=Math.max(G.deep[RU.ruin]||0,RU.fl+1);save();
    const c=await V2.ask('下への かいだんだ。おりますか？',[{label:'⬇ おりる',cls:'wide hi'},'この 階に のこる']);
    if(c===0){RU.fl++;V2.snd('stairs');RU.busy=0;enterFloor(false);return;}}
  else if(tgt.t==='B'){
    G.scout=G.scout||{};G.scout[RU.ruin]=1;G.deep=G.deep||{};G.deep[RU.ruin]=Math.max(G.deep[RU.ruin]||0,RU.fl+1);save();
    if(G.ruins&&G.ruins[RU.ruin]){await V2.talk('いちばん 奥の 部屋。もう 何も 動いていない。');}
    else{const c=await V2.ask('大きな とびらだ。中で 何かが 動いている……\n入りますか？',[{label:'🚪 入る',cls:'wide hi'},'やめておく']);
      if(c===0){const D=RUINS[RU.ruin].boss;await V2.talk(D.hello);const r=await bossBattle();if(!RU||r!=='run')return;}}}
  if(!RU)return;RU.busy=0;ruinMenu();
}
async function openShelf(i){
  const L=LEGACY[RU.ruin][i];
  RU.leg[i]=1;applyLegacy(RU.ruin,i);RU.found.push(i);save();
  RU.fx.push({t0:performance.now(),x:RU.px,y:RU.py});V2.snd('chest');V2.sparkle(96,60,24);
  V2.banner('★ レガシー ★',L.n,'#8aff9a',2000);
  await V2.talk('たなに '+L.n+'が あった。'+(L.t?'\n'+L.t:''));
  if(L.k==='know')await knowShow(L.v);
  else{const s=legText(RU.ruin,i).replace(/^\S+ /,'');if(s!==L.n)await V2.talk(s);}
}
async function openBox(x,y){
  G.opened=G.opened||{};if(G.opened[boxKey(x,y)]){await V2.talk('からっぽの 箱だ。');return;}G.opened[boxKey(x,y)]=1;V2.snd('chest');
  if(Math.random()<.7){G.inv.herb=(G.inv.herb||0)+1;RU.got.herb++;await V2.talk('小さな 箱に やくそうが 入っていた。');}
  else{G.mat=(G.mat||0)+1;RU.got.mat++;await V2.talk('小さな 箱に ビニールの きれはしが 入っていた。（ざいりょう）');}
  save();
}
function useHerbField(){const m=G.party.filter(x=>x.hp>0).sort((a,b)=>a.hp/derived(a).maxhp-b.hp/derived(b).maxhp)[0];if(!m||!(G.inv.herb>0))return;
  G.inv.herb--;const d=derived(m);const h0=m.hp;m.hp=Math.min(d.maxhp,m.hp+ITEMS.herb.heal);V2.renderParty();V2.snd('heal');save();ruinMenu(m.name+'は やくそうを 食べた。HPが '+(m.hp-h0)+' もどった。');}
// ---- 絵：2の ダンジョンと 同じ タイル・同じ 小さな ウォンバット。3匹が 1列に 歩く ----
function walkWombat(dir,frame,look){
  return cached('ww|'+dir+frame+'|'+(look||''),()=>{
    const flip=dir==='left',rows=FW_ROWS[flip?'right':dir].slice();
    if(frame){const n=rows.length;if(dir==='down'||dir==='up')rows[n-1]='...ooo..oddo....';else{rows[n-2]='...oddo.oddo....';rows[n-1]='...ooo..ooo.....';}}
    const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');
    const map={o:PAL.o,b:PAL.b,l:PAL.l,d:PAL.d,p:PAL.p,e:PAL.e,n:PAL.n,k:PAL.k};
    rows.forEach((r,j)=>{for(let i=0;i<16;i++){const ch=r[i];if(!ch||ch==='.')continue;x.fillStyle=map[ch];x.fillRect(flip?15-i:i,j+2,1,1);}});
    if(look&&ACC_COL[look]){const C=ACC_COL[look],c1=Object.values(C)[0],c2=Object.values(C)[1]||c1;x.fillStyle=c1;
      if(dir==='down'||dir==='up'){x.fillRect(4,3,8,2);x.fillStyle=c2;x.fillRect(7,2,2,1);}
      else{const bx=flip?3:7;x.fillRect(bx,4,6,2);x.fillStyle=c2;x.fillRect(bx+2,3,2,1);}}
    return c;});
}
function shelfTile(full){return cached('shelf|'+full,()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  if(full){const g=x.createRadialGradient(8,8,1,8,8,9);g.addColorStop(0,'rgba(150,255,170,.7)');g.addColorStop(1,'rgba(150,255,170,0)');x.fillStyle=g;x.fillRect(0,0,16,16);}
  R(2,2,12,13,'#3a3e44');R(3,3,10,11,'#6a7078');R(3,7,10,1,'#3a3e44');R(3,11,10,1,'#3a3e44');
  if(full){R(4,4,3,3,'#e8d8a0');R(9,5,3,2,'#8ad07a');R(5,8,5,3,'#c8a070');R(11,9,1,2,'#ffffff');}
  return c;});}
function drawRuin(x,now){
  if(!RU||!RU.fm){x.fillStyle='#000';x.fillRect(0,0,192,144);return;}
  const SW=192,SH=144,f=RU.fm,ts=RUINS[RU.ruin].ts||5;
  let k=1,ppx=RU.px*16,ppy=RU.py*16;
  if(RU.moving){k=Math.min(1,(now-RU.moving.t0)/RU.moving.dur);ppx=(RU.moving.fx+(RU.px-RU.moving.fx)*k)*16;ppy=(RU.moving.fy+(RU.py-RU.moving.fy)*k)*16;}
  const camX=Math.round(Math.max(0,Math.min(f.W*16-SW,ppx-88))),camY=Math.round(Math.max(0,Math.min(f.H*16-SH,ppy-64)));
  const offX=f.W*16<SW?Math.round((SW-f.W*16)/2):0,offY=f.H*16<SH?Math.round((SH-f.H*16)/2):0;
  x.fillStyle='#000';x.fillRect(0,0,SW,SH);x.save();x.translate(offX-camX,offY-camY);
  const kind=(tx,ty)=>{const t=f.m[ty][tx];if(t==='#')return (f.m[ty+1]&&f.m[ty+1][tx]!==undefined&&f.m[ty+1][tx]!=='#')?'face':'wall';if(t==='D')return 'down';if(t==='S')return RU.fl===0?'exit':'up';if(t==='T')return G.opened&&G.opened[boxKey(tx,ty)]?'open':'chest';return 'floor';};
  for(let ty=0;ty<f.H;ty++)for(let tx=0;tx<f.W;tx++){
    x.drawImage(tileCanvas(ts,kind(tx,ty),(tx*7+ty*3)%3),tx*16,ty*16);const t=f.m[ty][tx];
    if(t==='L'){const i=f.leg[tx+','+ty];x.drawImage(shelfTile(i!=null&&!RU.leg[i]),tx*16,ty*16);}
    if(t==='B'){const done=G.ruins&&G.ruins[RU.ruin];x.fillStyle='#14141a';x.fillRect(tx*16+1,ty*16,14,15);x.fillStyle='#5a6068';x.fillRect(tx*16+2,ty*16+1,5,14);x.fillRect(tx*16+9,ty*16+1,5,14);
      if(!done){x.fillStyle='rgba(255,60,60,'+(.35+.25*Math.sin(now/200))+')';x.fillRect(tx*16+6,ty*16+6,4,2);}}}
  const P=G.party,walking=!!RU.moving,fr=walking?Math.floor(now/140)%2:0;
  const pos=[[ppx,ppy]],tr=RU.trail,prev=RU.moving?RU.moving.ptr:RU.trail;
  for(let j=0;j<2;j++){const a=tr[j]||[RU.px,RU.py],b=prev[j]||a;pos.push([(b[0]+(a[0]-b[0])*k)*16,(b[1]+(a[1]-b[1])*k)*16]);}
  const dirOf=j=>{if(j===0)return RU.dir;const a=pos[j-1],b=pos[j];const dx=a[0]-b[0],dy=a[1]-b[1];if(Math.abs(dx)<1&&Math.abs(dy)<1)return RU.dir;return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');};
  for(let j=P.length-1;j>=0;j--){if(!pos[j])continue;const m=P[j];x.drawImage(walkWombat(dirOf(j),fr,m.look||null),Math.round(pos[j][0]),Math.round(pos[j][1])-3);}
  RU.fx=RU.fx.filter(e=>now-e.t0<1200);for(const e of RU.fx){const kk=(now-e.t0)/1200;for(let n=0;n<8;n++){const a=n/8*Math.PI*2+kk*3;x.fillStyle='rgba(180,255,190,'+(1-kk)+')';x.fillRect(e.x*16+8+Math.cos(a)*kk*16,e.y*16+6+Math.sin(a)*kk*12-kk*8,2,2);}}
  x.restore();
  const sx=ppx-camX+offX+8,sy=ppy-camY+offY+8;
  const g=x.createRadialGradient(sx,sy,36,sx,sy,125);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,SW,SH);
  const fade=now-RU.t0;if(fade<400){x.fillStyle='rgba(0,0,0,'+(1-fade/400)+')';x.fillRect(0,0,SW,SH);}
}
// ---- 知識の レガシーを 手に入れた ときの アニメーション（農作業の 図解を 動かして 見せる）----
function knowShow(k){return new Promise(res=>{
  const K=KNOW[k];const el=document.createElement('div');el.className='knw';
  el.innerHTML='<div class="kbox"><div class="khd">新しい 知識</div><b>'+K.n+'</b><canvas width="160" height="96"></canvas><p>'+K.d+'</p><p class="keff">'+(KNOW_EFF[k]||'')+'</p><button class="go">わかった</button></div>';
  document.body.appendChild(el);V2.snd('quest');
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;const t0=performance.now();
  const loop=()=>{if(!document.body.contains(el))return;knowDraw(k,x,(performance.now()-t0)/1000);requestAnimationFrame(loop);};requestAnimationFrame(loop);
  el.querySelector('button').onclick=()=>{V2.snd('tap');el.remove();res();};});}
