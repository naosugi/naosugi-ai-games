
/* ───────── 進行 ───────── */
function resize(){
  DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;
  const land=W>H;U=Math.min(W,H*(land?1:.62))/100*(land?.72:1);L={land};
  L.T=land?{cx:W*.25,cy:H*.55,R:Math.min(W*.17,H*.32)}:{cx:W*.5,cy:H*.47,R:Math.min(W*.33,H*.175)};
  fitWords();GAME.layout&&GAME.layout();
}
function tick(){
  const p=performance.now()/1000,dt=Math.min(p-lastP,.1);lastP=p;
  if(ac&&!silent){if(ac.state!=='running')return;const raw=ac.currentTime,pred=G+dt;G=abs(raw-pred)>.15?raw:pred+(raw-pred)*.12;V=G-clamp(ac.outputLatency||ac.baseLatency||0,0,.25)}
  else V=G=G+dt;
}
async function audioOn(){
  if(silent)return;
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C){silent=true;return}ac=new C({latencyHint:'interactive'});S=makeSound(ac);S.master.gain.value=VOL[conf.v]*(GAME.vol||1)}
  if(ac.state!=='running'){try{await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,1200))])}catch(e){}}
  if(ac.state!=='running')silent=true; // 音が出せない環境でも遊びは止めない
  if(!silent)V=G=ac.currentTime;
}
let lock=null;const keepAwake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch(e){}};
const show=s=>{$('#title').hidden=s!=='title';$('#play').hidden=s!=='play';$('#night').hidden=s!=='night';st.screen=s;$('#app').classList.toggle('dark',s==='night')};
let starting=false;
async function start(){
  if(starting)return;starting=true;
  try{document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}catch(e){}
  await audioOn();keepAwake();starting=false;
  st.i=0;st.n=GAME.len[conf.n-1];$('#dots').innerHTML='<i></i>'.repeat(st.n);
  show('play');startRound();
}
function turnPage(){try{snap=snap||document.createElement('canvas');snap.width=cv.width;snap.height=cv.height;snap.getContext('2d').drawImage(cv,0,0);turnAt=V}catch(e){turnAt=-9}}
function startRound(){
  turnPage();if(S)S.newBus();stamps=[];bits=[];queue=[];st.t0=V;st.ending=false;say('');hint(st.i===0?GAME.hint:'');
  play('page',now()+.02);GAME.round(st.i);$('#play').classList.toggle('dark',!!GAME.dark);
}
function goNight(){
  turnPage();if(S)S.newBus();stamps=[];bits=[];queue=[];show('night');play('page',now()+.02);
  if(!S||silent)return;const b=60/63,t=now()+1.2;
  [[0,7],[1,5],[2,3],[3,0],[4,-2],[5,0],[6,3],[8,5],[9,3],[10,0],[11,-2],[12,0],[16,7],[17,5],[18,3],[19,0],[20,-2],[21,-5],[22,-2],[24,0]].forEach(([o,n])=>S.hoshi(t+o*b,note(n+12),.15));
  [0,4,8,12,16,20,24].forEach(o=>{S.hoshi(t+o*b,note(-12),.12);S.hoshi(t+(o+2)*b,note(-5),.07)});
}
function goTitle(){if(S)S.newBus();stamps=[];bits=[];queue=[];turnAt=-9;show('title');$('#tip').hidden=true;try{lock?.release()}catch(e){}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
function update(){
  if(st.screen!=='play')return;
  const due=queue.filter(q=>q.t<=V);if(due.length){queue=queue.filter(q=>q.t>V);const i=st.t0;for(const q of due){if(st.t0!==i||st.screen!=='play')break;q.fn()}}
  if(st.screen==='play'&&GAME.update)GAME.update();
}
function drawNight(){
  g.fillStyle='#1E2558';g.fillRect(0,0,W,H);
  const u=Math.min(W,H)/100,land=W>H,mx=W*(land?.9:.82),my=H*(land?.2:.09);
  ell(mx,my,8*u,8*u);fill('#FFE27A');ell(mx-4*u,my-2*u,7*u,7*u);fill('#1E2558');
  for(const[x,y,s]of[[.1,.07,1],[.3,.045,.6],[.07,.27,.7],[.93,.25,.8],[.55,.06,.5]]){g.save();g.translate(W*x,H*y);shape(2,1.7*u*s*(1+.2*sin(V*1.3+x*20)));fill('#FFF3C4');g.restore()}
  const R=land?Math.min(W*.095,H*.2):Math.min(W*.19,H*.105),by=land?H*.62:H*.72;
  const P=land?[['mogura',.17,0],['tanuki',.39,0],['kaeru',.61,0],['obake',.83,-.12]]:[['obake',.5,-3.05],['kaeru',.5,-1.5],['mogura',.27,0],['tanuki',.73,0]];
  P.forEach(([k,x,dy],i)=>{const o=newPose(k),b=sin(V*1.5+i*.9);o.eyes='closed';o.mouth='sleep';o.open=.5+.5*b;o.sy=1+.035*b;o.sx=1-.015*b;o.rot=[.06,-.08,.05,-.04][i];
    if(k==='obake')o.y=6*sin(V*.9);if(k==='kaeru')o.bubble=.25+.3*(.5+.5*b);drawChar(o,W*x,by+dy*R,R,V)});
  // みんなで1まいの ふとん
  const fy=by+R*.35;g.beginPath();g.moveTo(-5,fy+R*.25);g.quadraticCurveTo(W*.27,fy-R*.12+sin(V*1.5)*2,W*.5,fy+R*.2);g.quadraticCurveTo(W*.73,fy-R*.12-sin(V*1.5)*2,W+5,fy+R*.25);g.lineTo(W+5,H);g.lineTo(-5,H);g.closePath();
  g.save();fill('#D9302A');g.clip();const d=9*u;for(let j=0;j*d*1.5<H-fy+d;j++)for(let i=-1;i*d*2<W+d;i++){g.save();g.translate(i*d*2+(j%2?d:0),fy+R*.75+j*d*1.5);shape(3,d*.36);fill('#F2665E');g.restore()}g.restore();
}

function drawStamps(){stamps=stamps.filter(s=>V-s.t<.8);for(const s of stamps){const k=(V-s.t)/.8,r=Math.min(W,H)*.06*(k<.2?out(k/.2)*1.15:lerp(1.15,.7,k));g.save();g.globalAlpha=1-ease((k-.6)/.4);g.translate(s.x,s.y-k*30);g.rotate(s.r+k*.8);shape(s.k,r);fill(s.c);g.restore()}}
function drawBits(){bits=bits.filter(b=>V-b.t<1.3);for(const b of bits){const k=V-b.t,d=b.R*(.6+b.v*1.5*out(k/.9));g.save();g.globalAlpha=1-ease((k-.8)/.5);g.translate(b.x+cos(b.a)*d,b.y+sin(b.a)*d+k*k*b.R*.7);g.rotate(b.a+k*4);shape(b.k,b.R*b.s);fill(b.c);g.restore()}}
function draw(){
  g.setTransform(DPR,0,0,DPR,0,0);
  if(st.screen==='title'){g.fillStyle=GAME.bg;g.fillRect(0,0,W,H);const T=L.T;g.beginPath();g.moveTo(0,T.cy+T.R*.8);g.quadraticCurveTo(W*.5,T.cy+T.R*.5,W,T.cy+T.R*.8);g.lineTo(W,H);g.lineTo(0,H);g.closePath();fill(GAME.fl);GAME.title(T)}
  else if(st.screen==='night'){drawNight();drawStamps()}
  else{GAME.draw();drawBits();drawStamps()}
  const k=(V-turnAt)/.42;
  if(k<1&&k>=0&&snap){const x=W*(1-ease(k)),w=W*.16*sin(ease(k)*Math.PI);g.save();g.beginPath();g.rect(0,0,Math.max(x-w*.3,0),H);g.clip();g.drawImage(snap,0,0,W,H);g.restore();g.fillStyle='rgba(43,33,64,.16)';g.fillRect(x+w*.7,0,w*.35,H);g.fillStyle='#fff';g.fillRect(x-w*.3,0,w,H)}
}
function frame(){tick();update();draw();requestAnimationFrame(frame)}

/* ───────── さわる ───────── */
$('#app').addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a,#panel'))return;e.preventDefault();
  if(ac&&!silent&&ac.state!=='running')ac.resume();
  if(st.screen==='play'){if(V-turnAt>.35){stamp(e.clientX,e.clientY);GAME.tap(e.clientX,e.clientY)}}
  else if(st.screen==='night'){stamps.push({x:e.clientX,y:e.clientY,t:V,c:'#FFF3C4',k:2,r:0});play('hoshi',now(),note(12+pick([0,3,5,7])),.09)}
});
addEventListener('keydown',e=>{if(e.repeat||st.screen!=='play')return;if((e.key===' '||e.key==='Enter')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();GAME.tap(W/2,H*.6)}});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchstart',e=>{if(!e.target.closest('button,a,#panel')&&e.cancelable)e.preventDefault()},{passive:false});
$('#go').addEventListener('click',start);
let tipT=0;
function hold(b,fn){let t=0; // 子どもがたまたま触って終わらないよう、長押しにする
  const end=()=>{if(!t)return;clearTimeout(t);t=0;b.classList.remove('press');if(b.id==='quit'){$('#tip').hidden=false;clearTimeout(tipT);tipT=setTimeout(()=>$('#tip').hidden=true,1600)}};
  b.addEventListener('pointerdown',()=>{b.classList.add('press');t=setTimeout(()=>{t=0;b.classList.remove('press');fn()},900)});
  for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,end);
  b.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat)fn()});
}
hold($('#quit'),goTitle);hold($('#back'),goTitle);
const panel=()=>{for(const[id,k]of[['#setN','n'],['#setV','v']])$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf[k]))};
$('#adult').addEventListener('click',()=>{panel();$('#panel').hidden=false;$('#close').focus({preventScroll:true})});
$('#close').addEventListener('click',()=>{$('#panel').hidden=true});
$('#setN').addEventListener('click',e=>{const v=+e.target.dataset?.v;if(v){conf.n=v;save();panel()}});
$('#setV').addEventListener('click',async e=>{const v=+e.target.dataset?.v;if(!v)return;conf.v=v;save();panel();await audioOn();if(S){S.master.gain.value=VOL[v]*(GAME.vol||1);play('tag',now()+.03)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac&&!silent)ac.suspend()}else{if(ac&&!silent)ac.resume();if(st.screen!=='title')keepAwake()}});
addEventListener('resize',resize);
resize();lastP=performance.now()/1000;requestAnimationFrame(frame);
