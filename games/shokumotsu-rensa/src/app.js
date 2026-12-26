const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IMG={};for(const k in SPR){IMG[k]=new Image();IMG[k].src=SPR[k];}
const img=(k,cls='')=>`<img src="${SPR[k]}" alt="" class="${cls}">`;
let save={stars:[],snd:1,auto:0,hint:1};
try{save={...save,...JSON.parse(localStorage.getItem('shokurensa_v1')||'{}')};}catch(e){}
const store=()=>{try{localStorage.setItem('shokurensa_v1',JSON.stringify(save));}catch(e){}};

/* ---- 音 ---- */
let ac;
function tone(f,d=.12,type='square',v=.06,at=0,to){if(!save.snd)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
const SCALE=[523,587,659,784,880,1047,1175,1319,1568];
const sfx={move:()=>tone(330,.05,'triangle',.08),rot:()=>tone(440,.07,'triangle',.09,0,620),land:()=>tone(150,.12,'triangle',.16,0,70),no:()=>tone(140,.15,'square',.05),
 eat:n=>{const b=SCALE[Math.min(n-1,8)];tone(b,.12);tone(b*1.25,.12,'square',.06,.08);tone(b*1.5,.2,'square',.06,.16);},
 leave:()=>{tone(300,.12,'triangle',.12,0,160);},sprout:()=>tone(500,.16,'triangle',.09,0,1000),flow:()=>tone(260,.3,'sine',.08,0,390),undo:()=>tone(500,.1,'triangle',.08,0,300),
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i===6?.6:.14,'square',.06,i*.12)),lose:()=>[392,349,311].forEach((f,i)=>tone(f,.25,'triangle',.1,i*.2))};

/* ---- 背景（小さく描いて大きく見せる） ---- */
const TH={savanna:['#6cc3e8','#ffe6a3','#d9a441','#b97f2f','#8b5a22'],dusk:['#e8663c','#ffc766','#b5672c','#8a4722','#5d2e1a'],river:['#7fd0e0','#e6f5c0','#7fae4a','#4f8a4a','#2f7f9a','#2f5f3a'],dino:['#7d5a9e','#ffb27a','#5c7a4a','#3f5d40','#2c4230']};
function paintBg(th){const cv=$('bg'),k=4,w=cv.width=Math.ceil(innerWidth/k),h=cv.height=Math.ceil(innerHeight/k),x=cv.getContext('2d'),p=TH[th],hz=Math.round(h*.62);
  const n=9;for(let i=0;i<n;i++){x.fillStyle=`color-mix(in srgb,${p[1]} ${i*100/(n-1)}%,${p[0]})`;x.fillRect(0,Math.round(hz*i/n),w,hz);}
  x.fillStyle='#fff4c4';const sx=Math.round(w*.76),sy=Math.round(hz*.62),R=12;for(let y=-R;y<=R;y++){const q=Math.round(Math.sqrt(R*R-y*y));x.fillRect(sx-q,sy+y,q*2,1);}
  for(let l=0;l<3;l++){x.fillStyle=p[2+l];for(let i=0;i<w;i++){const y=hz+l*h*.13+Math.sin(i/(19-l*4)+l*2)*(4-l)+Math.sin(i/7+l)*1.2;x.fillRect(i,Math.round(y),1,h);}}
  const tree=(tx,ty,s)=>{x.fillStyle=p[5]||p[4];x.fillRect(tx,ty-14*s,Math.ceil(2*s),14*s);if(th==='dino'){for(const[a,b]of[[-7,2],[-5,0],[0,-2],[5,0],[7,2]])x.fillRect(tx+a*s-2*s,ty-14*s+b*s,5*s,2*s);}
    else{x.fillRect(tx-10*s,ty-16*s,22*s,3*s);x.fillRect(tx-7*s,ty-19*s,16*s,3*s);}};
  tree(Math.round(w*.16),hz+4,1.5);tree(Math.round(w*.9),hz+2,1);if(w>150){tree(Math.round(w*.35),hz+2,1);tree(Math.round(w*.05),hz+9,2);}
  if(th==='river'){x.fillStyle='#bfe9ee';for(let i=0;i<26;i++)x.fillRect((i*37)%w,Math.round(h*.9)+(i*13)%Math.ceil(h*.1),7,1);}}

/* ---- ロゴ ---- */
function paintLogo(){const cv=$('logo'),W=cv.width=190,Hh=cv.height=62,x=cv.getContext('2d',{willReadFrequently:true});
  const mask=(t,px,y,sp)=>{x.clearRect(0,0,W,Hh);x.font=`900 ${px}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';[...t].forEach((c,i,a)=>x.fillText(c,W/2+(i-(a.length-1)/2)*sp,y+(px>20?(i%2?2:-1):0)));return x.getImageData(0,0,W,Hh).data;};
  const a=mask('ウォンバット',13,9,15),b=mask('しょくもつれんさ',25,39,22.5),out=x.createImageData(W,Hh);
  const on=(m,i,j)=>i>=0&&j>=0&&i<W&&j<Hh&&m[(j*W+i)*4+3]>110;
  const px=(i,j,c)=>{const k=(j*W+i)*4;out.data[k]=c[0];out.data[k+1]=c[1];out.data[k+2]=c[2];out.data[k+3]=255;};
  for(const[m,top,bot,y0,y1,e]of[[a,[255,255,255],[255,236,190],3,16,1],[b,[255,240,120],[240,104,34],25,53,2]])
   for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){
    if(on(m,i,j)){const t=Math.max(0,Math.min(1,(j-y0)/(y1-y0)));px(i,j,!on(m,i,j-1)&&e>1?[255,255,240]:top.map((v,k)=>Math.round((v+(bot[k]-v)*Math.round(t*5)/5))));}
    else{let o=false;for(let q=-e;q<=e+1&&!o;q++)for(let p=-e;p<=e;p++)if(on(m,i+p,j-q)){o=true;break;}if(o)px(i,j,[59,30,18]);}}
  x.putImageData(out,0,0);}

/* ---- コマの絵 ---- */
function rr(x,X,Y,w,h,r){x.beginPath();x.roundRect(X,Y,w,h,r);}
function sprite(x,k,X,Y,s,flip){const z=Math.round(s*.92),o=Math.round((s-z)/2);x.imageSmoothingEnabled=false;x.save();x.translate(Math.round(X+o),Math.round(Y+o));if(flip){x.translate(z,0);x.scale(-1,1);}x.drawImage(IMG[k],0,0,z,z);x.restore();}
// 色だけでなく形も変える：草＝四角、草食＝丸、肉食＝角を落とした八角
function drawTile(x,t,st,X,Y,s,big){
  const m=s*.04,w=s-m*2;x.lineWidth=Math.max(1.5,s*.045);
  if(t===G){rr(x,X+m,Y+m,w,w,s*.16);x.fillStyle=big?'#7ed04a':'#4f9a3a';x.fill();x.strokeStyle=big?'#eaffb0':'#2c6226';x.stroke();
    if(st.plant)sprite(x,st.plant,X,Y,s);
    else{const u=s/12;for(const[a,h,c]of[[2,5,1],[3.4,7,0],[5,8,1],[6.6,6.5,0],[8,7.5,1],[9.3,5,0]]){x.fillStyle=c?(big?'#e6ff8a':'#a4dc62'):(big?'#b4ee62':'#78bf48');x.beginPath();x.moveTo(X+a*u-u*.7,Y+10.4*u);x.lineTo(X+(a+(a-5.6)*.22)*u,Y+(10.4-h)*u);x.lineTo(X+a*u+u*.7,Y+10.4*u);x.fill();}}
    return;}
  if(t===P){const c=X+s/2;for(const[y,a,col]of[[.76,.34,'#6d4020'],[.57,.25,'#83502a'],[.39,.15,'#9b6538']]){x.beginPath();x.ellipse(c,Y+s*y,s*a,s*.13,0,0,7);x.fillStyle=col;x.fill();}return;}
  const full=t===HF||t===CF;
  if(t===H||t===HF){x.beginPath();x.arc(X+s/2,Y+s/2,w/2,0,7);x.fillStyle=full?'#ffd23f':'#e3edf0';x.strokeStyle=full?'#fff':'#7b97a5';}
  else{const q=s*.22;x.beginPath();for(const[a,b]of[[q,m],[s-q,m],[s-m,q],[s-m,s-q],[s-q,s-m],[q,s-m],[m,s-q],[m,q]])x.lineTo(X+a,Y+b);x.closePath();x.fillStyle=full?'#ffd23f':'#f2917a';x.strokeStyle=full?'#fff':'#a3301c';}
  x.fill();x.stroke();sprite(x,t===H||t===HF?st.h:st.c,X,Y,s,t===C||t===CF);
  if(full)heart(x,X+s*.8,Y+s*.2,s*.13);}
function heart(x,X,Y,r){x.fillStyle='#e8385a';x.strokeStyle='#fff';x.lineWidth=r*.35;x.beginPath();x.moveTo(X,Y+r*1.1);x.bezierCurveTo(X-r*2,Y-r*.3,X-r*.8,Y-r*1.5,X,Y-r*.4);x.bezierCurveTo(X+r*.8,Y-r*1.5,X+r*2,Y-r*.3,X,Y+r*1.1);x.stroke();x.fill();}
function mini(t,st,s,big){const c=document.createElement('canvas'),d=Math.max(2,devicePixelRatio||1);c.width=c.height=s*d;c.style.width=c.style.height=s+'px';const x=c.getContext('2d');drawTile(x,t,st,0,0,s*d,big);return c;}

/* ---- ゲーム ---- */
const VR=ROWS+2;let S,st,si=0,hist=[],col=2,rot=0,busy=false,alive=false,tiles=new Map(),fx=[],pop=null,cell=40,cs=80,pv=null,bossJ=0,autoT=0,shake=0,gen=0;
const cv=$('cv'),cx=cv.getContext('2d'),CODE={G,H,C};
function layout(){if($('game').hidden)return;const used=48+38+58+24+18,top=parseFloat(getComputedStyle($('game')).paddingTop)+parseFloat(getComputedStyle($('game')).paddingBottom);
  cell=Math.max(28,Math.min(64,Math.floor((innerHeight-used-top)/VR),Math.floor((innerWidth-20)/COLS)));const d=devicePixelRatio||1;cs=Math.round(cell*d);cv.width=cs*COLS;cv.height=cs*VR;cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px';}
function start(i){si=i;st=STAGES[i];gen++;S=newState(st);hist=[];col=2;rot=0;busy=false;alive=false;fx=[];pop=null;$('title').hidden=true;$('game').hidden=false;paintBg(st.theme);layout();
  const R=$('rule');R.innerHTML='';const it=st.boss?[[G,'',1],[H],[B]]:st.goal.h?[[G,'',1],[H],[HF]]:[[G,'',1],[H],[C],[P],[G]];
  it.forEach(([t,,b],n)=>{if(n)R.append('→');const c=t===B?mini(C,st,26):mini(t,st,26,b);c.dataset.k=t===B?'c':t===G&&n?'sprout':{[G]:'g',[H]:'h',[HF]:'h',[C]:'c',[P]:'p'}[t];R.append(c);if(b){const e=document.createElement('span');e.textContent='×3';R.append(e);}});
  snap();hud();const g=goalInfo()[0];
  card(`<h2>${st.name}</h2>${img(g.k)}<p>${g.text}</p><p>${st.tip}</p><button class="main" data-a="play">はじめる</button>`);}
function goalInfo(){return progress(S,st).map(([k,a,n])=>({k:k==='h'?st.h:st.c,a,n,text:k==='b'?`${st.cn}に\n${n}かい ごちそうしよう`:`${k==='h'?st.hn:st.cn}を ${n}とう\nおなかいっぱいに しよう`}));}
function hud(){$('goal').innerHTML=goalInfo().map(g=>img(g.k)+`<b>${g.a}</b>/${g.n}`).join('');const l=st.moves-S.turn;$('left').innerHTML=`あと<b>${l}</b>て`;$('left').className=l<=3?'few':'';
  const N=$('next');N.innerHTML='つぎ';for(let i=1;i<=2&&S.turn+i<st.moves;i++){const d=document.createElement('span');d.style.cssText='display:flex;opacity:'+(i>1?.65:1);for(const p of pieceAt(st,S.turn+i))d.append(mini(CODE[p],st,i>1?18:26));N.append(d);}
  $('undo').disabled=!hist.length;}
// 盤の数値から、画面のコマの位置を合わせる
function snap(){tiles.clear();S.g.forEach((v,i)=>{if(v&&T(v)!==B)tiles.set(v>>4,mk(v,i));});preview();}
const mk=(v,i)=>({t:T(v),x:i%COLS,y:i/COLS|0,fx:i%COLS,fy:i/COLS|0,t0:0,d:1,hop:0});
const cur=(o,n)=>{const p=Math.min(1,Math.max(0,(n-o.t0)/o.d)),e=o.fall?p*p:p*(2-p);return[o.fx+(o.x-o.fx)*e,o.fy+(o.y-o.fy)*e,p];};
function go(o,X,Y,d,fall){const n=performance.now(),[a,b]=cur(o,n);o.fx=a;o.fy=b;o.x=X;o.y=Y;o.t0=n;o.d=d;o.fall=fall;}
function sync(g,ms,fall){let mx=0;g.forEach((v,i)=>{if(!v||T(v)===B)return;const id=v>>4,X=i%COLS,Y=i/COLS|0;let o=tiles.get(id);if(!o){o=mk(v,i);tiles.set(id,o);}o.t=T(v);
    if(o.x!==X||o.y!==Y){if(X<o.x&&!fall){o.fx=o.x=-1;o.fy=o.y=Y;o.t0=0;}const d=fall?90+55*Math.abs(o.y-Y):ms;mx=Math.max(mx,d);go(o,X,Y,d,fall);}});return mx;}
function preview(){pv=null;if(!S||!canDrop(S,col,rot))return;const r=drop(S,st,col,rot);pv={land:r.steps[0].g,ids:[S.id,S.id+1],hit:new Set()};
  if(save.hint&&r.steps[1]&&r.steps[1].k==='eat'){const e=r.steps[1].e;for(const q of e.grass){q.cells.forEach(i=>pv.hit.add(i));q.by.forEach(i=>pv.hit.add(i));}for(const m of e.meat){pv.hit.add(m.cell);if(T(r.steps[0].g[m.by])!==B)pv.hit.add(m.by);}}}
const lit=k=>document.querySelectorAll('#rule canvas').forEach(c=>c.classList.toggle('on',k.includes(c.dataset.k)));
const burst=(i,col,n=7)=>{if(calm)return;for(let k=0;k<n;k++)fx.push({x:i%COLS+.5,y:(i/COLS|0)+.5,vx:(Math.random()-.5)*5,vy:Math.random()*5,c:col,t0:performance.now(),d:500});};
async function act(){
  if(busy||!alive)return;if(!canDrop(S,col,rot)){sfx.no();shake=performance.now();return;}
  busy=true;const my=gen;hist.push(S);const cs0=cellsOf(col,rot),r=drop(S,st,col,rot),p=pieceAt(st,S.turn);
  cs0.forEach(([y,x],i)=>{const o=mk(16*(S.id+i)+CODE[p[i]],0);o.x=o.fx=x;o.y=o.fy=ROWS-1+y;tiles.set(S.id+i,o);});
  S=r.s;pv=null;
  const dead=()=>my!==gen;
  for(const q of r.steps){
    if(q.k==='land'||q.k==='fall'){const d=sync(q.g,0,true);await wait(d);if(dead())return;sfx.land();await wait(70);}
    else if(q.k==='eat'){
      sfx.eat(q.chain);pop={n:q.chain,t0:performance.now()};if(navigator.vibrate&&save.snd)try{navigator.vibrate(20);}catch(e){}
      lit([...(q.e.grass.length?['g','h']:[]),...(q.e.meat.length?['c']:[])]);
      const find=i=>[...tiles.values()].find(o=>o.x===i%COLS&&o.y===(i/COLS|0)&&!o.die),n=performance.now();
      const kill=(i,by)=>{const o=find(i);if(!o)return;o.die=n;o.dd=360;const bx=by%COLS,b=by/COLS|0;go(o,o.x+(bx-o.x)*.7,o.y+(b-o.y)*.7,360);};
      for(const e of q.e.grass){for(const i of e.cells){let b=e.by[0],bd=99;for(const j of e.by){const d=Math.abs(j%COLS-i%COLS)+Math.abs((j/COLS|0)-(i/COLS|0));if(d<bd){bd=d;b=j;}}kill(i,b);burst(i,'#a8e060',4);}e.by.forEach(i=>{const o=find(i);if(o)o.hop=n;});}
      for(const m of q.e.meat){const o=find(m.by);if(o)o.hop=n;else bossJ=n;kill(m.cell,m.by);burst(m.cell,'#ffd23f',9);}
      await wait(380);if(dead())return;for(const[id,o]of tiles)if(o.die)tiles.delete(id);sync(q.g,0,true);await wait(170);
    }else if(q.k==='leave'){lit(['p']);sfx.leave();const before=new Map([...tiles].map(([i,o])=>[i,o.t]));sync(q.g,0,true);for(const[id,o]of tiles)if(o.t===P&&before.get(id)===CF)fx.push({up:st.c,x:o.x,y:o.y,t0:performance.now(),d:700});await wait(430);}
    else if(q.k==='sprout'){lit(['sprout']);sfx.sprout();sync(q.g,0,true);await wait(300);}
    else if(q.k==='flow'){lit([]);sfx.flow();sync(q.g,300,false);await wait(330);}
    if(dead())return;const keep=S;S={...S,h:q.h,c:q.c,b:q.b};hud();S=keep;
  }
  lit([]);snap();hud();busy=false;autoT=performance.now();
  if(isClear(S,st))return win(r.chain);
  if(S.turn>=st.moves||!anyMove(S))return lose();
  col=Math.min(col,maxCol(rot));preview();}
function win(){alive=false;const n=S.turn<=st.star3?3:S.turn<=st.star2?2:1;save.stars[si]=Math.max(save.stars[si]||0,n);store();sfx.win();
  if(!calm)for(let i=0;i<50;i++)fx.push({x:Math.random()*COLS,y:ROWS,vx:(Math.random()-.5)*3,vy:Math.random()*4,c:['#ffd23f','#ff7a5c','#7ed04a','#fff'][i%4],t0:performance.now(),d:1300});
  const my=gen,last=si===STAGES.length-1;setTimeout(()=>{if(my!==gen)return;card(`<h2>${st.boss?'ぬしは だいまんぞく！':'クリア！'}</h2>${img(st.goal.h?st.h:st.c,'hop')}<div class="stars">${'★'.repeat(n)+'☆'.repeat(3-n)}</div><p>${S.turn}てで クリア　さいだい ${S.best}れんさ${n<3?`\n${st.star3}てまでなら ★3つ`:''}</p><div class="row"><button data-a="retry">もういちど</button><button class="main" data-a="${last?'home':'next'}">${last?'おわる':'つぎへ'}</button></div>`);},900);}
function lose(){alive=false;sfx.lose();const g=goalInfo()[0],my=gen;setTimeout(()=>{if(my!==gen)return;card(`<h2>${S.turn>=st.moves?'てが なくなった':'おく ばしょが ない'}</h2>${img('himewombat')}<p>あと ${g.n-g.a}${st.boss?'かい':'とう'}！\nすこし もどして やりなおせるよ</p><div class="row"><button data-a="retry">さいしょから</button><button class="main" data-a="back3">3て もどす</button></div>`);},450);}
function undo(n=1){if(busy||!hist.length)return;while(n--&&hist.length)S=hist.pop();sfx.undo();snap();hud();alive=true;autoT=performance.now();}
function setCol(c){if(busy||!alive)return;c=Math.max(0,Math.min(maxCol(rot),c));if(c!==col){col=c;sfx.move();preview();}}
function turn(){if(busy||!alive)return;rot=(rot+1)%4;col=Math.min(col,maxCol(rot));sfx.rot();preview();}

/* ---- 描く ---- */
function frame(n){requestAnimationFrame(frame);if($('game').hidden||!S)return;const x=cx,s=cs,W=COLS*s,Hh=VR*s,sy=r=>(VR-1-r)*s;x.clearRect(0,0,W,Hh);
  x.save();if(n-shake<250&&!calm)x.translate(Math.sin(n/18)*s*.06,0);
  x.fillStyle='#2b1a10e6';rr(x,0,0,W,Hh,s*.25);x.fill();
  for(let c=0;c<COLS;c++){x.fillStyle=c%2?'#ffffff0d':'#ffffff17';x.fillRect(c*s,2*s,s,ROWS*s);}
  if(alive&&!busy){x.fillStyle='#ffffff14';for(const q of new Set(cellsOf(col,rot).map(a=>a[1])))x.fillRect(q*s,0,s,Hh);}
  x.fillStyle='#ffe9b055';x.fillRect(0,2*s-2,W,3);
  if(st.flow){const y=sy(st.flow-1);x.fillStyle='#2f9ec4cc';x.fillRect(0,y,W,st.flow*s);x.strokeStyle='#c9f3ff';x.lineWidth=s*.06;for(let i=-1;i<COLS;i++){const X=(i+((n/1400)%1))*s+s/2;x.beginPath();x.moveTo(X-s*.12,y+s*.3);x.lineTo(X+s*.1,y+s*.5);x.lineTo(X-s*.12,y+s*.7);x.stroke();}}
  if(st.boss){const j=n-bossJ<400?Math.abs(Math.sin((n-bossJ)/400*Math.PI*2))*s*.14:0,X=2*s,Y=sy(1)-j;x.fillStyle='#f2917a';rr(x,X+3,Y+3,2*s-6,2*s-6,s*.4);x.fill();x.strokeStyle='#fff';x.lineWidth=s*.06;x.stroke();sprite(x,st.c,X,Y-s*.06,2*s);
    const f=Math.min(1,S.b/st.goal.b);x.fillStyle='#3b2618';rr(x,X+s*.2,Y+s*1.68,s*1.6,s*.18,s*.09);x.fill();if(f){x.fillStyle='#ffd23f';rr(x,X+s*.2,Y+s*1.68,s*1.6*f,s*.18,s*.09);x.fill();}}
  // 3つ以上つながった草は明るくする（食べられる合図）
  const big=new Set();if(!busy)for(const gp of grassGroups(S.g))if(gp.length>=GRASS_MIN)gp.forEach(i=>big.add(S.g[i]>>4));
  for(const[id,o]of tiles){let[X,Y,p]=cur(o,n),z=1;if(o.die)z=Math.max(0,1-(n-o.die)/o.dd*.9);let h=o.hop&&n-o.hop<400?Math.abs(Math.sin((n-o.hop)/400*Math.PI*2))*.16:0;
    if(o.t===HF&&!busy&&!calm)h=Math.abs(Math.sin(n/300+id))*.05;
    const w=s*z,a=X*s+(s-w)/2,b=sy(Y+h)+(s-w)/2;drawTile(x,o.t,st,a,b,w,big.has(id));}
  if(alive&&!busy){const pc=pieceAt(st,S.turn);
    if(pv){pv.land.forEach((v,i)=>{const k=pv.ids.indexOf(v>>4),X=i%COLS*s,Y=sy(i/COLS|0);if(v&&k>=0){x.globalAlpha=.5;drawTile(x,T(v),st,X,Y,s);x.globalAlpha=1;x.setLineDash([s*.14,s*.1]);x.strokeStyle='#fff';x.lineWidth=s*.05;rr(x,X+2,Y+2,s-4,s-4,s*.16);x.stroke();x.setLineDash([]);}
      if(pv.hit.has(i)){x.globalAlpha=.55+.45*Math.sin(n/140);x.strokeStyle='#fff15c';x.lineWidth=s*.09;rr(x,X+2,Y+2,s-4,s-4,s*.16);x.stroke();x.globalAlpha=1;}});}
    const bob=calm?0:Math.sin(n/260)*s*.03;cellsOf(col,rot).forEach(([y,c],i)=>drawTile(x,CODE[pc[i]],st,c*s,sy(ROWS-1+y)+bob,s));
    if(save.auto){const f=1-(n-autoT)/(save.auto*1000);x.fillStyle=f<.3?'#ff7a5c':'#ffd23f';x.fillRect(0,2*s-4,W*Math.max(0,f),6);if(f<=0&&$('modal').hidden){autoT=n;if(!canDrop(S,col,rot)){out:for(let r=0;r<2;r++)for(let c=0;c<COLS;c++)if(canDrop(S,c,r)){col=c;rot=r;break out;}}act();}}}
  fx=fx.filter(f=>n-f.t0<f.d);for(const f of fx){const t=(n-f.t0)/1000,q=(n-f.t0)/f.d;x.globalAlpha=1-q;if(f.up)sprite(x,f.up,f.x*s,sy(f.y+q*1.4),s);else{x.fillStyle=f.c;const z=s*.13;x.fillRect((f.x+f.vx*t)*s-z/2,sy(f.y+f.vy*t-7*t*t)+s-z/2,z,z);}x.globalAlpha=1;}
  if(pop&&n-pop.t0<750){const q=(n-pop.t0)/750,z=calm?1:Math.min(1,.5+q*4);x.globalAlpha=q>.75?(1-q)*4:1;x.font=`900 ${Math.round(s*(.62+Math.min(pop.n,6)*.08)*z)}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=s*.2;x.strokeStyle='#3b2618';const t=pop.n>1?pop.n+'れんさ！':'ぱくっ！';x.strokeText(t,W/2,s);x.fillStyle=pop.n>2?'#ffd23f':'#fff';x.fillText(t,W/2,s);x.globalAlpha=1;}
  x.restore();}

/* ---- 画面と操作 ---- */
let cardAt=0;
function card(h){$('card').innerHTML=h;$('modal').hidden=false;cardAt=performance.now();}
function home(){gen++;alive=busy=false;$('modal').hidden=true;$('game').hidden=true;$('title').hidden=false;paintBg('savanna');
  const nx=STAGES.findIndex((_,i)=>!save.stars[i]);$('list').innerHTML=STAGES.map((q,i)=>`<button data-i="${i}" class="${i===(nx<0?0:nx)?'main':''}">${img(q.goal.h?q.h:q.c)}<span>${q.name}</span><i>${save.stars[i]?'★'.repeat(save.stars[i])+'☆'.repeat(3-save.stars[i]):''}</i></button>`).join('');}
function settings(){const o=(k,t,d,a)=>`<div class="opt">${t}<div>${a.map(([v,l])=>`<button data-set="${k}" data-v="${v}" class="${save[k]===v?'sel':''}" aria-pressed="${save[k]===v}">${l}</button>`).join('')}</div>${d?`<small>${d}</small>`:''}</div>`;
  card(`<h2>せってい</h2>${o('auto','おとしかた','じかんが くると かってに おちる',[[0,'じっくり'],[8,'8びょう'],[4,'4びょう']])}${o('hint','たべられる しるし','おく まえに きいろの わくで しめす',[[1,'あり'],[0,'なし']])}${o('snd','おと','',[[1,'あり'],[0,'なし']])}<button class="main" data-a="close">とじる</button>`);}
$('list').onclick=e=>{const b=e.target.closest('button');if(b){sfx.rot();start(+b.dataset.i);}};
$('opt').onclick=settings;
$('menu').onclick=()=>{if(!busy)card(`<h2>${st.name}</h2><p>${st.tip}</p><button class="main" data-a="close">つづける</button><button data-a="retry">さいしょから</button><button data-a="set">せってい</button><button data-a="home">めんを えらぶ</button>`);};
$('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.set){save[b.dataset.set]=+b.dataset.v;store();sfx.move();settings();if(S)preview();return;}
  const a=b.dataset.a;if(!a||performance.now()-cardAt<300)return;sfx.rot();$('modal').hidden=true;autoT=performance.now();
  if(a==='play'){alive=true;preview();}else if(a==='retry')start(si);else if(a==='next')start(si+1);else if(a==='home')home();else if(a==='back3')undo(3);else if(a==='set')settings();};
$('rot').onclick=turn;$('go').onclick=act;$('undo').onclick=()=>undo();
let drag=false;const pt=e=>{const r=cv.getBoundingClientRect();setCol(Math.floor((e.clientX-r.left)/r.width*COLS));};
cv.onpointerdown=e=>{drag=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}pt(e);};cv.onpointermove=e=>{if(drag)pt(e);};cv.onpointerup=cv.onpointercancel=()=>{drag=false;};
addEventListener('keydown',e=>{if(!$('modal').hidden||$('game').hidden)return;const k=e.key,f={ArrowLeft:()=>setCol(col-1),ArrowRight:()=>setCol(col+1),ArrowUp:turn,' ':turn,ArrowDown:act,Enter:act,z:()=>undo()}[k];if(f){e.preventDefault();if(!e.repeat||k.includes('t'))f();}});
addEventListener('resize',()=>{paintBg($('game').hidden?'savanna':st.theme);layout();});
$('back').hidden=!/github\.io$|^localhost$|^$/.test(location.hostname);
paintLogo();home();requestAnimationFrame(frame);
