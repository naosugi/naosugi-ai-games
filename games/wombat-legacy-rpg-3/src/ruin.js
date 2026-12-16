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
// ---- 遺跡の 進み方（IMPROVE.md R1〜R5。決めた 案：A 道すじの 帯・B 大きな 決断ボタン・D 時間の ゲージ・E 歩く 見せ方）----
// 1日に 歩ける 歩数。いちばん 近い 遺跡（3階）を 1日で 歩ききれて（約8割）、深い 遺跡は 何回かに 分かれる くらい
const DAY_STEPS=64;
const BATTLE_TIME=4;      // 1回 戦うと すぎる 時間（歩数ぶん）
// ---- 出発 ----
function startRuin(id,how){
  if(RUINS[id].gate&&!G.vaultOpen)return vaultGate();
  const R=RUINS[id];
  RU={ruin:id,fl:0,got:{gold:0,mat:0},leg:Object.assign({},(G.legacy||{})[id]||{}),found:[],dir:'right',trail:[],since:0,busy:0,fx:[],t0:performance.now(),
    time:0,budget:Math.round(DAY_STEPS*(R.days||1)*(G.tools&&G.tools.lantern?1.25:1)),xp:0}; // ランタンが あると 長く 歩ける
  if(how==='door')RU.fl=R.floors.length-1;
  if(how==='short')RU.fl=G.short[id];
  healAll();sceneFade();V2.setF({f:R.floors[RU.fl]});V2.fieldEnter();V2.renderParty();
  try{ensureAudio();playMusic(R.bgm||'dungeon');}catch(e){}
  enterFloor(how==='door');floorCard();
}
// 階の 名前を 黒い 画面に（IMPROVE.md S3。手本：不思議のダンジョンの 階の 切りかえ）。絵の 中の 小さな 字でなく HTML で 大きく
function floorCard(){const sc=document.getElementById('screen');if(!sc||!RU)return;const old=sc.querySelector('.flcard');if(old)old.remove();
  const d=document.createElement('div');d.className='flcard';d.innerHTML='<small>'+RUINS[RU.ruin].n+'</small><b>'+(RU.fl+1)+'<span>階</span></b>';sc.appendChild(d);se3('floor');setTimeout(()=>d.remove(),G.reduce?900:1600);}
// その階で まだ 取っていない たな・箱を、近い 順に たどって、最後に かいだん（ボスの 階は とびら）
function makeRoute(toDoor){
  const f=RU.fm,out=[],seen={};let x=RU.px,y=RU.py;
  const left=(tx,ty)=>{const t=f.m[ty][tx];if(t==='L'){const i=f.leg[tx+','+ty];return i!=null&&!RU.leg[i];}if(t==='T')return !(G.opened&&G.opened[boxKey(tx,ty)]);return false;};
  if(!toDoor)for(let g=0;g<20;g++){const d=bfs(f.m,x,y);let best=null;
    for(let yy=0;yy<f.H;yy++)for(let xx=0;xx<f.W;xx++){if(d[yy][xx]<=0||seen[xx+','+yy]||!left(xx,yy))continue;if(!best||d[yy][xx]<best.d)best={x:xx,y:yy,d:d[yy][xx],t:f.m[yy][xx]};}
    if(!best)break;seen[best.x+','+best.y]=1;out.push(best);x=best.x;y=best.y;}
  for(let yy=0;yy<f.H;yy++)for(let xx=0;xx<f.W;xx++){const t=f.m[yy][xx];if(t==='D'||t==='B')out.push({x:xx,y:yy,t});}
  return out;
}
function pathTo(tx,ty){const f=RU.fm,d=bfs(f.m,tx,ty);const path=[];let x=RU.px,y=RU.py;
  while(!(x===tx&&y===ty)){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>d[b]&&d[b][a]>=0&&d[b][a]<d[y][x]).sort((p,q)=>d[p[1]][p[0]]-d[q[1]][q[0]])[0];if(!n)break;path.push(n);x=n[0];y=n[1];}
  return path;}
function reveal(){const r=2;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r+1)RU.vis[(RU.px+dx)+','+(RU.py+dy)]=1;}
function enterFloor(toDoor){
  const R=RUINS[RU.ruin];RU.fm=genRuinFloor(RU.ruin,RU.fl);RU.px=1;RU.py=1;RU.trail=[[1,1],[1,1]];RU.t0=performance.now();RU.since=0;RU.vis={};RU.ri=0;RU.emote=null;RU.pop=null;
  if(toDoor){const f=RU.fm;for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if(f.m[y][x]==='B'){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>f.m[b][a]!=='#');if(n){RU.px=n[0];RU.py=n[1];RU.trail=[n,n];}}}
  RU.route=makeRoute(toDoor);reveal();
  V2.setF({f:R.floors[RU.fl]});V2.updateTop(R.n);
  rbar();
  ruinMenu(toDoor?'村人たちが 見つけた 道を とおって、\nいちばん 奥の とびらの 前まで 来た。':RU.fl===0?R.n+'に 入った。\nこわれた 明かりが またたいている。':(RU.fl+1)+'階に おりた。');
  if(!G.tipField){G.tipField=1;setTimeout(()=>obabaSay(['「進む」を おすと、3匹が つぎの 場所まで 歩く。','上の 線で、この 階の どこまで 来たかが わかる。','太陽が 右へ 進むと 日が くれる。おそく なるほど 動物が 出やすい。'],'ヒント'),300);}
  save();
}
const lateness=()=>clamp((RU.time/RU.budget-.5)/.5,0,1);
const outOfTime=()=>RU.time>=RU.budget;
// ---- 画面の 上の 帯：階・時間・この 階の 道すじ ----
function rbar(){
  let el=document.getElementById('rbar');
  if(!el){el=document.createElement('div');el.id='rbar';document.getElementById('screen').after(el);}
  if(!RU){el.innerHTML='';return;}
  const R=RUINS[RU.ruin],N=R.floors.length,done=G.ruins&&G.ruins[RU.ruin];
  const fl='<div class="rfl">'+Array.from({length:N},(_,i)=>'<i class="'+(i<RU.fl?'d':i===RU.fl?'c':'')+'">'+(i===N-1?(done?'🏁':'🚪'):'')+'</i>').join('')+'<b>'+(RU.fl+1)+'/'+N+'階</b></div>';
  const fr=Math.min(1,RU.time/RU.budget),days=R.days||1,dn=Math.min(days,Math.floor(RU.time/DAY_STEPS)+1),df=Math.min(1,(RU.time-(dn-1)*DAY_STEPS)/DAY_STEPS);
  const tw=fr>=1?'日が しずんだ':df<.35?'朝':df<.7?'昼':df<.9?'夕方':'日が しずむ';
  const tm='<div class="rtm'+(fr>=.75?' late':'')+'"><span>'+(days>1?dn+'日目 ':'')+tw+'</span><div class="rsun"><i style="width:'+Math.round(df*100)+'%"></i><b style="left:'+Math.round(df*100)+'%"></b></div></div>';
  const route='<div class="rrt">'+RU.route.map((n,i)=>{const end=n.t==='D'||n.t==='B';const ic=end?(n.t==='D'?'⬇':(done?'🏁':'🚪')):i<RU.ri?(n.got||'✓'):'？';
    return (i?'<span class="ln'+(i<=RU.ri?' d':'')+'"></span>':'')+'<i class="'+(i<RU.ri?'d':i===RU.ri?'c':'')+(end?' e':'')+'">'+ic+'</i>';}).join('')+'</div>';
  el.innerHTML='<div class="rtop">'+fl+tm+'<button class="rbook" aria-label="この 遺跡">📖</button></div>'+route;
  el.querySelector('.rbook').onclick=()=>{if(RU.busy)return;sfx('tap');const k=modal(ruinKnown(RU.ruin)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=k.close;};
}
function ruinMenu(text){
  if(!RU)return;const R=RUINS[RU.ruin],tgt=RU.route[RU.ri],done=G.ruins&&G.ruins[RU.ruin];rbar();
  const next=!tgt?'':tgt.t==='D'?'下への かいだん':tgt.t==='B'?(done?'いちばん 奥の 部屋':'大きな とびら'):'まだ 見ていない ところ';
  V2.setMsg(text||(R.n+'　'+(RU.fl+1)+'階'));
  const night=outOfTime();
  V2.setCmds([
    {label:'▶ 進む',sub:night?'日が しずんだ。きょうは もう 進めない':next?'つぎ：'+next:'この 階は もう 見た',fn:advance,cls:'wide hi',dis:!tgt||night},
    {label:'🏠 村へ もどる',sub:night?'':'きょうの 探索を おわる',fn:async()=>{const c=await V2.ask('遺跡を 出て、村へ もどりますか？',[{label:'🏠 村へ もどる',cls:'wide hi'},'まだ 探索する']);if(c===0)leaveRuin('back');else ruinMenu();},cls:night?'wide hi':'wide sub'},
  ]);
}
// 進む：つぎの 場所まで 歩く。とちゅうで 動物に 出会う ことも ある（おそく なるほど 出やすい）
async function advance(){
  if(!RU||RU.busy)return;const tgt=RU.route[RU.ri];if(!tgt||outOfTime())return;RU.busy=1;V2.setCmds([]);
  const R=RUINS[RU.ruin],path=pathTo(tgt.x,tgt.y);
  V2.setMsg(['しずかな 通路を すすむ。','ほこりっぽい 通路を すすむ。','どこかで 水の 音が する。','根っこが ゆかを わっている。'][Math.floor(Math.random()*4)]);
  for(const [nx,ny] of path){
    await walkTo(nx,ny);if(!RU)return;
    RU.since++;RU.time++;rbar();
    if(outOfTime()){RU.busy=0;ruinMenu('日が しずんできた。\nきょうは ここまで。村へ もどろう。');return;}
    const rate=(R.tut?1/9:1/6)*(1+1.5*lateness());
    if(RU.since>2&&Math.random()<rate&&!(nx===tgt.x&&ny===tgt.y)){RU.since=0;RU.time+=BATTLE_TIME;
      const en=rollGroup(R.floors[RU.fl],rnd).slice(0,R.tut?2:3);
      const r=await ruinBattle(en,{});if(!RU||r==='lose'||r==='boss')return;
      RU.busy=0;ruinMenu('やっつけた。先へ 進もう。');return;}
  }
  // 着いたら「！」を 出してから 話す（帯を 地図に かぶせない）
  RU.emote={t0:performance.now()};sfx('pick');await wait(450);if(!RU)return;
  RU.busy=0;await arrive(tgt);
}
function walkTo(nx,ny){return new Promise(res=>{
  const dx=nx-RU.px,dy=ny-RU.py;RU.dir=dx>0?'right':dx<0?'left':dy>0?'down':'up';
  const old=RU.trail;RU.trail=[[RU.px,RU.py],old[0]];
  RU.moving={fx:RU.px,fy:RU.py,t0:performance.now(),dur:G.reduce?60:170,ptr:old};RU.px=nx;RU.py=ny;reveal();sfx('step');
  setTimeout(()=>{if(RU)RU.moving=null;res();},G.reduce?60:170);});}
async function arrive(tgt){
  const f=RU.fm,key=tgt.x+','+tgt.y;RU.busy=1;
  if(tgt.t==='L'){const i=f.leg[key];RU.route[RU.ri].got='📜';RU.ri++;rbar();if(i!=null&&!RU.leg[i]){await openShelf(i);}else await V2.talk('からっぽの たなだ。');}
  else if(tgt.t==='T'){RU.route[RU.ri].got='📦';RU.ri++;rbar();await openBox(tgt.x,tgt.y);}
  else if(tgt.t==='D'){G.deep=G.deep||{};G.deep[RU.ruin]=Math.max(G.deep[RU.ruin]||0,RU.fl+1);save();
    const c=await V2.ask('下への かいだんだ。おりますか？',[{label:'⬇ おりる',cls:'wide hi'},{label:'この 階に のこる',cls:'wide sub'}]);
    if(c===0){RU.fl++;V2.snd('stairs');RU.busy=0;enterFloor(false);floorCard();return;}}
  else if(tgt.t==='B'){
    G.scout=G.scout||{};G.scout[RU.ruin]=1;G.deep=G.deep||{};G.deep[RU.ruin]=Math.max(G.deep[RU.ruin]||0,RU.fl+1);save();
    if(G.ruins&&G.ruins[RU.ruin]){await V2.talk('いちばん 奥の 部屋。もう 何も 動いていない。');}
    else{const c=await V2.ask('大きな とびらだ。中で 何かが 動いている……\n入りますか？',[{label:'🚪 入る',cls:'wide hi'},{label:'やめておく',cls:'wide sub'}]);
      if(c===0){const D=RUINS[RU.ruin].boss;await V2.talk(D.hello);const r=await bossBattle();if(!RU||r!=='run')return;}}}
  if(!RU)return;RU.busy=0;ruinMenu();
}
// 見つけた ものは、たなの 上に 品物の 絵が うかび あがる（IMPROVE.md R5）。知識は 手順つきの 図解
async function openShelf(i){
  const L=LEGACY[RU.ruin][i];
  RU.leg[i]=1;applyLegacy(RU.ruin,i);RU.found.push(i);save();
  // 先頭の 1匹が 前を 向いて、品物を 頭の 上に かかげる（IMPROVE.md S2。手本：ゼルダの伝説）
  RU.hold={t0:performance.now(),kind:L.k};RU.fx.push({t0:performance.now(),x:RU.px,y:RU.py});V2.snd('chest');setTimeout(()=>se3('get'),160);
  await new Promise(r=>setTimeout(r,G.reduce?250:750));
  await V2.talk('たなに '+L.n+'が あった。'+(L.t?'\n'+L.t:''));
  if(L.k==='know')await knowShow(L.v);
  else if(L.k==='equip')await getCard(eqCard(L.v));
  else if(L.k==='cal'||L.k==='seed')await getCard(L.k==='cal'?calCard(L.v):{crops:[L.v],title:'種を 手に入れた',name:CROPS[L.v].name,sub:'畑で 育てられる ように なった'});
  else{const s=legText(RU.ruin,i).replace(/^\S+ /,'');if(s!==L.n)await V2.talk(s);}
  if(RU)RU.hold=null;
}
async function openBox(x,y){
  G.opened=G.opened||{};if(G.opened[boxKey(x,y)]){await V2.talk('からっぽの 箱だ。');return;}G.opened[boxKey(x,y)]=1;V2.snd('chest');
  const n=Math.random()<.3?2:1;G.mat=(G.mat||0)+n;RU.got.mat+=n;RU.pop={t0:performance.now(),x,y,kind:'mat'};
  await V2.talk('小さな 箱に '+['ビニールの きれはし','さびた はりがね','やぶれた あみ'][Math.floor(Math.random()*3)]+'が 入っていた。\n（ざいりょう ＋'+n+'）');
  save();
}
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
// 見つけた ものの 小さな 絵（たなや 箱の 上に うかぶ）
function popIcon(kind){return cached('pop|'+kind,()=>{const c=document.createElement('canvas');c.width=12;c.height=12;const x=c.getContext('2d');const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  if(kind==='know'||kind==='info'||kind==='record'||kind==='catalog'){R(2,2,8,9,'#f4ecd0');R(2,2,8,1,'#c8b088');R(1,1,10,2,'#c8a070');R(1,10,10,2,'#c8a070');for(let i=0;i<3;i++)R(3,4+i*2,6,1,'#8a7a5a');}
  else if(kind==='seed'){R(2,1,8,10,'#e8c890');R(2,1,8,2,'#c8a060');R(4,4,4,4,'#6aa83a');R(5,5,2,2,'#a8e070');R(3,9,2,1,'#8a6a3a');R(7,9,2,1,'#8a6a3a');}
  else if(kind==='key'){R(1,4,5,5,'#f2c84a');R(2,5,3,3,'#a87a18');R(6,6,5,2,'#f2c84a');R(9,8,1,2,'#f2c84a');R(7,8,1,2,'#f2c84a');}
  else{R(2,3,8,7,'#8a9aa8');R(3,4,6,5,'#b8c8d4');R(2,6,8,1,'#5a6a78');R(5,1,2,3,'#5a6a78');}
  return c;});}
// 絵：2の ダンジョンと 同じ タイルを 2倍に 寄せて 見せる。歩いた まわりだけ 見える（まだ 見ていない ところは 暗い）
function drawRuin(x,now){
  if(!RU||!RU.fm){x.fillStyle='#000';x.fillRect(0,0,192,144);return;}
  const SW=192,SH=144,Z=2,VW=SW/Z,VH=SH/Z,f=RU.fm,ts=RUINS[RU.ruin].ts||5;
  let k=1,ppx=RU.px*16,ppy=RU.py*16;
  if(RU.moving){k=Math.min(1,(now-RU.moving.t0)/RU.moving.dur);ppx=(RU.moving.fx+(RU.px-RU.moving.fx)*k)*16;ppy=(RU.moving.fy+(RU.py-RU.moving.fy)*k)*16;}
  const MW=f.W*16,MH=f.H*16;
  const camX=MW<=VW?(MW-VW)/2:Math.max(0,Math.min(MW-VW,ppx+8-VW/2)),camY=MH<=VH?(MH-VH)/2:Math.max(0,Math.min(MH-VH,ppy+8-VH/2));
  x.fillStyle='#000';x.fillRect(0,0,SW,SH);x.save();x.scale(Z,Z);x.translate(-Math.round(camX*Z)/Z,-Math.round(camY*Z)/Z);
  const kind=(tx,ty)=>{const t=f.m[ty][tx];if(t==='#')return (f.m[ty+1]&&f.m[ty+1][tx]!==undefined&&f.m[ty+1][tx]!=='#')?'face':'wall';if(t==='D')return 'down';if(t==='S')return RU.fl===0?'exit':'up';if(t==='T')return G.opened&&G.opened[boxKey(tx,ty)]?'open':'chest';return 'floor';};
  const x0=Math.max(0,Math.floor(camX/16)),y0=Math.max(0,Math.floor(camY/16)),x1=Math.min(f.W-1,Math.ceil((camX+VW)/16)),y1=Math.min(f.H-1,Math.ceil((camY+VH)/16));
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(!RU.vis[tx+','+ty])continue;
    x.drawImage(tileCanvas(ts,kind(tx,ty),(tx*7+ty*3)%3),tx*16,ty*16);const t=f.m[ty][tx];
    if(t==='L'){const i=f.leg[tx+','+ty];x.drawImage(shelfTile(i!=null&&!RU.leg[i]),tx*16,ty*16);}
    if(t==='B'){const done=G.ruins&&G.ruins[RU.ruin];x.fillStyle='#14141a';x.fillRect(tx*16+1,ty*16,14,15);x.fillStyle='#5a6068';x.fillRect(tx*16+2,ty*16+1,5,14);x.fillRect(tx*16+9,ty*16+1,5,14);
      if(!done){x.fillStyle='rgba(255,60,60,'+(.35+.25*Math.sin(now/200))+')';x.fillRect(tx*16+6,ty*16+6,4,2);}}}
  const P=G.party,walking=!!RU.moving,fr=walking?Math.floor(now/140)%2:0;
  const pos=[[ppx,ppy]],tr=RU.trail,prev=RU.moving?RU.moving.ptr:RU.trail;
  for(let j=0;j<2;j++){const a=tr[j]||[RU.px,RU.py],b=prev[j]||a;pos.push([(b[0]+(a[0]-b[0])*k)*16,(b[1]+(a[1]-b[1])*k)*16]);}
  const dirOf=j=>{if(j===0)return RU.dir;const a=pos[j-1],b=pos[j];const dx=a[0]-b[0],dy=a[1]-b[1];if(Math.abs(dx)<1&&Math.abs(dy)<1)return RU.dir;return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');};
  const hd=RU.hold?Math.min(1,(now-RU.hold.t0)/220):0,hop=RU.hold&&!G.reduce?Math.round(Math.sin(hd*Math.PI)*3):0;
  for(let j=P.length-1;j>=0;j--){if(!pos[j])continue;const m=P[j],h0=RU.hold&&j===0;x.drawImage(walkWombat(h0?'down':dirOf(j),h0?0:fr,m.look||null),Math.round(pos[j][0]),Math.round(pos[j][1])-3-(h0?hop:0));}
  // かかげた 品物と 光の すじ
  if(RU.hold){const e=(now-RU.hold.t0)/1000,ic=popIcon(RU.hold.kind),hx=Math.round(ppx+2),hy=Math.round(ppy-15-hop-(1-hd)*6);
    if(!G.reduce)for(let n=0;n<8;n++){const a=n/8*Math.PI*2+e*1.2,r0=8,r1=11+(n%2)*3;x.strokeStyle='rgba(255,220,110,'+(.55+.25*Math.sin(e*6+n))+')';x.lineWidth=1;x.beginPath();x.moveTo(hx+6+Math.cos(a)*r0,hy+6+Math.sin(a)*r0);x.lineTo(hx+6+Math.cos(a)*r1,hy+6+Math.sin(a)*r1);x.stroke();}
    x.drawImage(ic,hx,hy);}
  // 着いた ときの「！」
  if(RU.emote){const e=(now-RU.emote.t0)/1000;if(e>.9)RU.emote=null;else{const bx=Math.round(ppx+8),by=Math.round(ppy-10-(e<.15?(.15-e)*20:0));
    x.fillStyle='#fff';x.fillRect(bx-4,by-8,8,10);x.fillRect(bx-3,by-9,6,12);x.fillStyle='#d64b3c';x.fillRect(bx-1,by-7,2,5);x.fillRect(bx-1,by-1,2,2);}}
  // 見つけた ものが うかぶ
  if(RU.pop){const e=(now-RU.pop.t0)/1000;if(e>2.2)RU.pop=null;else{const ic=popIcon(RU.pop.kind),py=RU.pop.y*16-4-Math.min(1,e*2)*10;
    x.globalAlpha=Math.min(1,(2.2-e)*2);x.drawImage(ic,RU.pop.x*16+2,Math.round(py));x.globalAlpha=1;}}
  RU.fx=RU.fx.filter(e=>now-e.t0<1200);for(const e of RU.fx){const kk=(now-e.t0)/1200;for(let n=0;n<8;n++){const a=n/8*Math.PI*2+kk*3;x.fillStyle='rgba(180,255,190,'+(1-kk)+')';x.fillRect(e.x*16+8+Math.cos(a)*kk*16,e.y*16+6+Math.sin(a)*kk*12-kk*8,1,1);}}
  x.restore();
  // ランタンの 明かり：おそく なるほど 明かりが 小さく 暗く なる（時間の ゲージと 同じ）
  const sx=(ppx+8-camX)*Z,sy=(ppy+8-camY)*Z,late=lateness();
  const g=x.createRadialGradient(sx,sy,30-late*10,sx,sy,112-late*30);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(.72+late*.2)+')');x.fillStyle=g;x.fillRect(0,0,SW,SH);
  if(late>0){x.fillStyle='rgba(60,20,40,'+(late*.18)+')';x.fillRect(0,0,SW,SH);}
  const fade=now-RU.t0;if(fade<400){x.fillStyle='rgba(0,0,0,'+(1-fade/400)+')';x.fillRect(0,0,SW,SH);}
}
// 知識の レガシーは 畑の「作業の ことば」と 同じ 図解で 見せる（farm.js の showTip）
function knowShow(k){return new Promise(res=>showTip(k,null,{fresh:true,done:res}));}
