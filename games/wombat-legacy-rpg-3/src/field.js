// ---- 遺跡の 中を 歩く 画面：2の ダンジョン画面（マス目の 地図・十字キー・ミニマップ）を もとに した もの ----
// 'S' 出口（村へ） '.' 通路 '#' 壁 'D' 下への 階段 'B' ボスの とびら（いちばん下の 階） 'L' レガシーの たな 'T' 小さな 箱
let DG=null; // 探索中の 状態
const FDW=192,FDH=144;
const wait=ms=>new Promise(r=>setTimeout(r,G.reduce?Math.min(ms,120):ms));
const fd$=id=>document.getElementById(id);
// ---- 階の 地図：遺跡と 階ごとに 決まった 形（毎回 同じ）----
function hashStr(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);}
function genRuinFloor(ruin,fl){
  const R=RUINS[ruin],[cw,ch]=R.sz,r=rng(hashStr(ruin)*101+fl*977+13),W=cw*2+1,H=ch*2+1;
  const m=Array.from({length:H},()=>Array(W).fill('#'));
  const vis=new Set(['0,0']),st=[[0,0]];m[1][1]='.';
  while(st.length){const [cx,cy]=st[st.length-1];
    const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[cx+dx,cy+dy,dx,dy]).filter(([x,y])=>x>=0&&y>=0&&x<cw&&y<ch&&!vis.has(x+','+y));
    if(!nb.length){st.pop();continue;}
    const [nx,ny,dx,dy]=nb[Math.floor(r()*nb.length)];m[cy*2+1+dy][cx*2+1+dx]='.';m[ny*2+1][nx*2+1]='.';vis.add(nx+','+ny);st.push([nx,ny]);}
  // 少しだけ 輪に なる 道
  for(let k=0,t=0;k<Math.floor(cw*ch/6)&&t<200;t++){const x=1+Math.floor(r()*(W-2)),y=1+Math.floor(r()*(H-2));
    if(m[y][x]!=='#')continue;const hz=x%2===0&&y%2===1&&m[y][x-1]==='.'&&m[y][x+1]==='.',vt=x%2===1&&y%2===0&&m[y-1][x]==='.'&&m[y+1][x]==='.';if(hz||vt){m[y][x]='.';k++;}}
  // 入口からの 距離
  const dist=Array.from({length:H},()=>Array(W).fill(-1));const q=[[1,1]];dist[1][1]=0;
  while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(m[Y][X]!=='#'&&dist[Y][X]<0){dist[Y][X]=dist[y][x]+1;q.push([X,Y]);}}}
  const open=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>m[y+b][x+a]!=='#').length;
  const dead=[];for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2){if(x===1&&y===1)continue;if(open(x,y)===1)dead.push([x,y,dist[y][x]]);}
  dead.sort((a,b)=>b[2]-a[2]);
  const last=fl===R.floors.length-1,goal=dead.shift()||[W-2,H-2];
  m[goal[1]][goal[0]]=last?'B':'D';
  const leg={};const items=(LEGACY[ruin]||[]).map((L,i)=>i).filter(i=>LEGACY[ruin][i].fl===fl);
  const cells=dead.slice();
  // 道の とちゅうの 部屋も 使う（行き止まりが 足りないとき）
  const rooms=[];for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2)if(m[y][x]==='.'&&!(x===1&&y===1)&&dist[y][x]>2)rooms.push([x,y]);
  for(const i of items){const c=cells.shift()||rooms.splice(Math.floor(r()*rooms.length),1)[0];if(!c)break;m[c[1]][c[0]]='L';leg[c[0]+','+c[1]]=i;}
  for(const c of cells.slice(0,2))m[c[1]][c[0]]='T';
  m[1][1]='S';
  return {m,W,H,leg};
}
const mapKey=()=>DG.ruin+'_'+DG.fl;
function fdReveal(){const f=DG.fm;G.maps=G.maps||{};let s=G.maps[mapKey()];if(!s||s.length!==f.W*f.H)s='0'.repeat(f.W*f.H);const a=s.split('');
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=DG.px+dx,y=DG.py+dy;if(x>=0&&y>=0&&x<f.W&&y<f.H)a[y*f.W+x]='1';}G.maps[mapKey()]=a.join('');}
const boxKey=(x,y)=>mapKey()+'_'+x+'_'+y;
// ---- 小さな ウォンバット（2の 歩く 絵。主人公は かざりなし、村人は 2の 職業の 色の ぼうし）----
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
// レガシーの たな（金属の 棚。とったあとは からっぽ）
function shelfTile(full){return cached('shelf|'+full,()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  if(full){const g=x.createRadialGradient(8,8,1,8,8,9);g.addColorStop(0,'rgba(150,255,170,.7)');g.addColorStop(1,'rgba(150,255,170,0)');x.fillStyle=g;x.fillRect(0,0,16,16);}
  R(2,2,12,13,'#3a3e44');R(3,3,10,11,'#6a7078');R(3,7,10,1,'#3a3e44');R(3,11,10,1,'#3a3e44');
  if(full){R(4,4,3,3,'#e8d8a0');R(9,5,3,2,'#8ad07a');R(5,8,5,3,'#c8a070');R(11,9,1,2,'#ffffff');}
  return c;});}

// ---- 画面 ----
function fdOpen(){
  fdClose();const el=document.createElement('div');el.id='fd';
  el.innerHTML='<div id="fdTop"><span id="fdWhere"></span><span id="fdInv"></span></div><div id="fdScreen"><canvas id="fdCv" width="'+FDW+'" height="'+FDH+'"></canvas><div id="fdFx"></div></div>'+
    '<div id="fdMsg"></div><div id="fdParty"></div>'+
    '<div id="fdPad"><div id="fdDpad"><span></span><button data-d="up">▲</button><span></span><button data-d="left">◀</button><span></span><button data-d="right">▶</button><span></span><button data-d="down">▼</button><span></span></div>'+
    '<div id="fdSide"><button data-a="herb">🌿 やくそう</button><button data-a="know">📖 この遺跡</button><button data-a="home">🏠 村へ</button></div></div><div id="fdCmd"></div>';
  document.getElementById('app').appendChild(el);
  const hold=d=>{DG.held=d;fdMove(d);};const up=()=>{if(DG)DG.held=null;};
  el.querySelectorAll('#fdDpad button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();hold(b.dataset.d);});b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});
  const cv=fd$('fdCv');
  const dirAt=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*FDW,y=(e.clientY-r.top)/r.height*FDH;if(!DG||!DG.scr)return null;const dx=x-DG.scr[0],dy=y-DG.scr[1];if(Math.hypot(dx,dy)<9)return null;return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');};
  cv.addEventListener('pointerdown',e=>{if(!DG||DG.busy)return;e.preventDefault();DG.ptr=e.pointerId;try{cv.setPointerCapture(e.pointerId);}catch(_){}const d=dirAt(e);if(d)hold(d);});
  cv.addEventListener('pointermove',e=>{if(DG&&DG.ptr===e.pointerId)DG.held=dirAt(e);});
  const end=e=>{if(DG&&DG.ptr===e.pointerId){DG.ptr=null;DG.held=null;}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  el.querySelector('[data-a="herb"]').onclick=()=>{sfx('tap');useHerbField();};
  el.querySelector('[data-a="home"]').onclick=async()=>{sfx('tap');if(DG.busy)return;DG.busy=1;const c=await fdAsk('遺跡を 出て、村へ もどりますか？（その日は 夜に なる）',['🏠 村へ もどる','まだ 探索する']);DG.busy=0;if(c===0)leaveRuin('back');else fdIdle();};
  el.querySelector('[data-a="know"]').onclick=()=>{sfx('tap');const k=modal(ruinKnown(DG.ruin)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=k.close;};
}
function fdClose(){const el=fd$('fd');if(el)el.remove();}
document.addEventListener('keydown',e=>{if(!DG||!fd$('fd')||BT.isOpen())return;const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(d){e.preventDefault();DG.held=d;fdMove(d);}});
document.addEventListener('keyup',e=>{if(DG&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))DG.held=null;});
function fdSay(t){const m=fd$('fdMsg');if(m)m.textContent=t;}
function fdParty(){const el=fd$('fdParty');if(!el)return;
  el.innerHTML=G.party.map(m=>{const d=derived(m),hp=Math.max(0,m.hp),hr=hp/d.maxhp;return '<div class="fpc"><b>'+m.name+'</b><small>Lv'+m.lv+'</small><div class="fb"><i style="width:'+Math.round(hr*100)+'%;background:'+(hr<.3?'#ff6b6b':'#6fdc7c')+'"></i></div><div class="fb"><i style="width:'+(d.maxmp?Math.round(m.mp/d.maxmp*100):0)+'%;background:#6fb8ff"></i></div></div>';}).join('');
  const inv=fd$('fdInv');if(inv)inv.textContent='🌿×'+(G.inv.herb||0);}
function fdIdle(){const p=fd$('fdPad'),c=fd$('fdCmd');if(p)p.style.display='';if(c)c.innerHTML='';}
function fdAsk(text,opts){return new Promise(res=>{fdSay(text);const p=fd$('fdPad'),c=fd$('fdCmd');p.style.display='none';c.innerHTML='';
  opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;if(i===0)b.className='hi';b.onclick=()=>{sfx('tap');c.innerHTML='';p.style.display='';res(i);};c.appendChild(b);});});}
const fdTalk=t=>fdAsk(t,['▶ つぎへ']);
function fdBanner(main,sub){const fx=fd$('fdFx');if(!fx)return;const d=document.createElement('div');d.className='bn';d.style.setProperty('--c','#efe6d2');d.innerHTML='<b>'+main+'</b>'+(sub?'<span>'+sub+'</span>':'');fx.innerHTML='';fx.appendChild(d);setTimeout(()=>d.remove(),1500);}

// ---- 出発 ----
function startRuin(id,how){
  const R=RUINS[id];
  DG={ruin:id,fl:0,got:{won:0,herb:0,mat:0},leg:Object.assign({},(G.legacy||{})[id]||{}),found:[],dir:'down',trail:[],since:0,busy:0,fx:[],t0:performance.now()};
  if(how==='door')DG.fl=R.floors.length-1;
  if(how==='short')DG.fl=G.short[id];
  healAll();fdOpen();
  try{if(SND.on){ensureAudio();playMusic('dungeon1');}}catch(e){}
  enterFloor(how==='door');
  if(!G.tipField){G.tipField=1;obabaSay(['遺跡の 中は 十字キーか、画面を おして 歩くよ。','光る たなには、むかしの 人の のこした もの（レガシー）が ある。','いちばん 奥には 下への かいだん。いちばん 下の 階には、動いている 機械が いるかも しれないよ。','あぶなく なったら「🏠 村へ」で いつでも 帰れる。負けても 何も なくさないからね。']);}
}
function enterFloor(toDoor){
  const R=RUINS[DG.ruin];DG.fm=genRuinFloor(DG.ruin,DG.fl);DG.px=1;DG.py=1;DG.trail=[[1,1],[1,1]];DG.t0=performance.now();DG.since=0;
  if(toDoor){const f=DG.fm;for(let y=0;y<f.H;y++)for(let x=0;x<f.W;x++)if(f.m[y][x]==='B'){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>f.m[b][a]!=='#');if(n){DG.px=n[0];DG.py=n[1];DG.trail=[n,n];}}}
  fdReveal();fd$('fdWhere').textContent=R.n+'　'+(DG.fl+1)+'階';fdParty();fdBanner(R.n,(DG.fl+1)+'階');
  fdSay(toDoor?'村人たちが 見つけた 道を とおって、いちばん 奥の とびらの 前まで 来た。':DG.fl===0?R.n+'に 入った。こわれた 明かりが またたいている。':(DG.fl+1)+'階に おりた。');
  if(!DG.raf){const loop=t=>{if(!DG||!fd$('fd')){if(DG)DG.raf=0;return;}fdDraw(t);DG.raf=requestAnimationFrame(loop);};DG.raf=requestAnimationFrame(loop);}
  save();
}
// ---- 歩く ----
function fdMove(dir){
  if(!DG||DG.busy||DG.moving||BT.isOpen())return;
  const [dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[dir];DG.dir=dir;
  const nx=DG.px+dx,ny=DG.py+dy,t=DG.fm.m[ny]&&DG.fm.m[ny][nx];
  if(!t||t==='#')return;
  if(t==='B'&&!(G.ruins&&G.ruins[DG.ruin])){DG.held=null;onBossDoor();return;}
  const old=DG.trail;DG.trail=[[DG.px,DG.py],old[0]];
  DG.moving={fx:DG.px,fy:DG.py,t0:performance.now(),dur:130,tr:DG.trail,ptr:old};DG.px=nx;DG.py=ny;
  setTimeout(()=>{if(DG){DG.moving=null;onStep();}},130);
}
async function onStep(){
  if(!DG)return;const f=DG.fm,t=f.m[DG.py][DG.px];fdReveal();
  if(t==='L'){const i=f.leg[DG.px+','+DG.py];if(i!=null&&!DG.leg[i]){DG.held=null;DG.busy=1;await openShelf(i);DG.busy=0;}}
  else if(t==='T'&&!(G.opened&&G.opened[boxKey(DG.px,DG.py)])){DG.held=null;DG.busy=1;await openBox();DG.busy=0;}
  else if(t==='D'){DG.held=null;DG.busy=1;await floorDone();const c=await fdAsk('下への かいだんだ。おりますか？',['⬇ おりる','まだ この階を 見る']);
    if(c===0){DG.fl++;sfx('dig');enterFloor(false);}DG.busy=0;fdIdle();return;}
  else if(t==='B'){DG.held=null;await fdTalk('いちばん 奥の 部屋。もう 何も 動いていない。');fdIdle();return;}
  else if(t==='S'&&DG.fl===0&&DG.since>0){DG.held=null;DG.busy=1;const c=await fdAsk('入口だ。村へ もどりますか？',['🏠 村へ もどる','まだ 探索する']);DG.busy=0;if(c===0){leaveRuin('back');return;}fdIdle();}
  else if(t==='S'&&DG.fl>0){}
  DG.since++;
  // 動物と 出会う（チュートリアルの 遺跡は 少なめ）
  const R=RUINS[DG.ruin],rate=R.tut?1/14:1/10;
  if(DG.since>4&&rnd()<rate){DG.since=1;DG.held=null;DG.busy=1;
    const en=rollGroup(R.floors[DG.fl],rnd).slice(0,R.tut?2:3);
    const r=await battle(en,{});if(!DG)return;DG.busy=0;fdParty();
    if(r==='win')fdSay('やっつけた！');else if(r==='run')fdSay('にげきった。');}
}
async function openShelf(i){
  const L=LEGACY[DG.ruin][i];
  sfx('harvest');DG.leg[i]=1;applyLegacy(DG.ruin,i);DG.found.push(i);save();
  DG.fx.push({t0:performance.now(),x:DG.px,y:DG.py,text:LEG_ICON[L.k]});
  fdBanner('★ レガシー ★',L.n);
  await fdTalk('たなに '+L.n+'が あった！\n'+legText(DG.ruin,i).replace(/^\S+ /,'')+(L.t?'\n'+L.t:''));
  if(L.k==='know')await fdTalk(KNOW[L.v].n+'の やり方が わかった。畑で 使えるように なった！');
  fdIdle();
}
async function openBox(){
  G.opened=G.opened||{};G.opened[boxKey(DG.px,DG.py)]=1;sfx('pick');
  if(rnd()<.7){G.inv.herb=(G.inv.herb||0)+1;DG.got.herb++;await fdTalk('小さな 箱に やくそうが 入っていた。');}
  else{G.mat=(G.mat||0)+1;DG.got.mat++;await fdTalk('小さな 箱に ビニールの きれはしが 入っていた。（ざいりょう）');}
  fdParty();save();fdIdle();
}
// 階を 下りる とき：いちばん 深い 階を 記録
async function floorDone(){G.deep=G.deep||{};G.deep[DG.ruin]=Math.max(G.deep[DG.ruin]||0,DG.fl+1);save();}
async function onBossDoor(){
  DG.busy=1;G.scout=G.scout||{};G.scout[DG.ruin]=1;G.deep=G.deep||{};G.deep[DG.ruin]=Math.max(G.deep[DG.ruin]||0,DG.fl+1);save();
  const c=await fdAsk('大きな とびらだ。中で 何かが 動いている…\n入りますか？',['🚪 入る','やめておく']);
  if(c!==0){DG.busy=0;fdIdle();return;}
  fdIdle();const r=await bossBattle();if(DG){DG.busy=0;fdParty();if(r==='run')fdSay('とびらの 外へ にげた。');}
}
function useHerbField(){const m=G.party.filter(x=>x.hp>0).sort((a,b)=>a.hp/derived(a).maxhp-b.hp/derived(b).maxhp)[0];if(!m||!(G.inv.herb>0)){fdSay('やくそうを 持っていない。');return;}
  G.inv.herb--;const d=derived(m);const h0=m.hp;m.hp=Math.min(d.maxhp,m.hp+ITEMS.herb.heal);fdSay(m.name+'は やくそうを 食べた。HPが '+(m.hp-h0)+' もどった。');fdParty();save();}

// ---- 描く ----
function fdDraw(now){
  const cv=fd$('fdCv');if(!cv||!DG||!DG.fm)return;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  if(DG.held&&!DG.moving&&!DG.busy)fdMove(DG.held);
  const f=DG.fm,ts=RUINS[DG.ruin].ts||5;
  let k=1,ppx=DG.px*16,ppy=DG.py*16;
  if(DG.moving){k=Math.min(1,(now-DG.moving.t0)/DG.moving.dur);ppx=(DG.moving.fx+(DG.px-DG.moving.fx)*k)*16;ppy=(DG.moving.fy+(DG.py-DG.moving.fy)*k)*16;}
  const camX=Math.round(Math.max(0,Math.min(f.W*16-FDW,ppx-88))),camY=Math.round(Math.max(0,Math.min(f.H*16-FDH,ppy-64)));
  const offX=f.W*16<FDW?Math.round((FDW-f.W*16)/2):0,offY=f.H*16<FDH?Math.round((FDH-f.H*16)/2):0;
  x.fillStyle='#000';x.fillRect(0,0,FDW,FDH);x.save();x.translate(offX-camX,offY-camY);
  const kind=(tx,ty)=>{const t=f.m[ty][tx];if(t==='#')return (f.m[ty+1]&&f.m[ty+1][tx]!=='#'&&f.m[ty+1][tx]!==undefined)?'face':'wall';if(t==='D')return 'down';if(t==='S')return DG.fl===0?'exit':'up';if(t==='T')return G.opened&&G.opened[boxKey(tx,ty)]?'open':'chest';return 'floor';};
  for(let ty=0;ty<f.H;ty++)for(let tx=0;tx<f.W;tx++){
    x.drawImage(tileCanvas(ts,kind(tx,ty),(tx*7+ty*3)%3),tx*16,ty*16);
    const t=f.m[ty][tx];
    if(t==='L'){const i=f.leg[tx+','+ty];x.drawImage(shelfTile(i!=null&&!DG.leg[i]),tx*16,ty*16);}
    if(t==='B'){const done=G.ruins&&G.ruins[DG.ruin];x.fillStyle='#14141a';x.fillRect(tx*16+1,ty*16,14,15);x.fillStyle='#5a6068';x.fillRect(tx*16+2,ty*16+1,5,14);x.fillRect(tx*16+9,ty*16+1,5,14);
      if(!done){x.fillStyle='rgba(255,60,60,'+(.35+.25*Math.sin(now/200))+')';x.fillRect(tx*16+6,ty*16+6,4,2);}}
  }
  // 3匹（うしろの 2匹は 前の 足あとを ついてくる）
  const P=G.party,walking=DG.moving||DG.held,fr=walking?Math.floor(now/140)%2:0;
  const pos=[[ppx,ppy]];
  const tr=DG.trail,prev=DG.moving?DG.moving.ptr:DG.trail;
  for(let j=0;j<2;j++){const a=tr[j]||[DG.px,DG.py],b=prev[j]||a;pos.push([(b[0]+(a[0]-b[0])*k)*16,(b[1]+(a[1]-b[1])*k)*16]);}
  const dirOf=j=>{if(j===0)return DG.dir;const a=pos[j-1],b=pos[j];const dx=a[0]-b[0],dy=a[1]-b[1];if(Math.abs(dx)<1&&Math.abs(dy)<1)return DG.dir;return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');};
  for(let j=P.length-1;j>=0;j--){if(!pos[j])continue;const m=P[j];x.drawImage(walkWombat(dirOf(j),fr,m.look||null),Math.round(pos[j][0]),Math.round(pos[j][1])-3-(m.hp<=0?0:0));}
  DG.fx=DG.fx.filter(e=>now-e.t0<1400);for(const e of DG.fx){const kk=(now-e.t0)/1400;x.globalAlpha=1-kk;x.font='12px sans-serif';x.textAlign='center';x.fillText(e.text,e.x*16+8,e.y*16-4-kk*14);x.globalAlpha=1;x.textAlign='left';}
  x.restore();
  DG.scr=[ppx-camX+offX+8,ppy-camY+offY+8];
  // まわりは 暗い
  const g=x.createRadialGradient(DG.scr[0],DG.scr[1],36,DG.scr[0],DG.scr[1],125);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,FDW,FDH);
  // ミニマップ（歩いた ところが 地図に なる）
  const s=G.maps[mapKey()]||'',ox=FDW-f.W*2-4,oy=4;x.fillStyle='rgba(0,0,0,.6)';x.fillRect(ox-2,oy-2,f.W*2+4,f.H*2+4);
  for(let ty=0;ty<f.H;ty++)for(let tx=0;tx<f.W;tx++){if(s[ty*f.W+tx]!=='1')continue;const t=f.m[ty][tx];if(t==='#')continue;
    x.fillStyle=t==='L'&&!DG.leg[f.leg[tx+','+ty]]?'#8aff9a':t==='D'||t==='S'?'#6ab8ff':t==='B'?'#ff4a4a':t==='T'&&!(G.opened&&G.opened[boxKey(tx,ty)])?'#ffd040':'rgba(215,200,165,.8)';x.fillRect(ox+tx*2,oy+ty*2,2,2);}
  if(Math.floor(now/250)%2===0){x.fillStyle='#fff';x.fillRect(ox+DG.px*2-1,oy+DG.py*2-1,4,4);}
  const fade=(now-DG.t0);if(fade<400){x.fillStyle='rgba(0,0,0,'+(1-fade/400)+')';x.fillRect(0,0,FDW,FDH);}
}
