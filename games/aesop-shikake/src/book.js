/* ───────── 本の仕組み ───────── */
let conf2={read:[]};try{Object.assign(conf2,JSON.parse(localStorage.getItem(GAME_ID+'_read')||'{}'))}catch(e){}
const saveRead=()=>{try{localStorage.setItem(GAME_ID+'_read',JSON.stringify(conf2))}catch(e){}};
const B={scr:'shelf',s:0,p:0,n:0,t:-9,open:-9,done:false,doneAt:-9,old:null,dir:1,q:0,pick:null};
const page=()=>STORY[B.s].pages[B.p],col=(c,q)=>typeof c==='function'?c(q):c;
let R={},covers=[];
function resize(){
  DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;const land=W>H;U=Math.min(W,H*.62)/100;L={land};
  if(land){const h=H-64,w=Math.min(W*.57,h*1.5);R={x:W*.02+10,y:44,w,h}}else{const h=Math.min(H-52-Math.max(222,H*.28),W*1.5);R={x:W*.03,y:52,w:W*.94,h}}
  R.u=Math.min(R.w/100,R.h/118);R.sp=R.y+R.h-R.u*47;R.cx=R.x+R.w/2;
  const px=(e,o)=>{for(const k in o)$(e).style[k]=o[k]+(typeof o[k]==='number'?'px':'')};
  if(land){const x=R.x+R.w+Math.max(30,R.u*7.5),w=W-x-14;px('#text',{left:x,width:w,top:H*.28,bottom:'auto',fontSize:clamp(w/14,16,28)});px('#words',{left:x,width:w,top:52,right:'auto'});px('#next',{right:14,bottom:8,width:Math.min(104,H*.215),height:Math.min(104,H*.215),fontSize:Math.min(23,H*.048)});px('#prev',{left:x,bottom:20});R.ww=w}
  else{const y=R.y+R.h+22;px('#text',{left:W*.06,width:W*.88,top:y,bottom:'auto',fontSize:clamp(W*.047,16.5,30)});px('#words',{left:0,width:W,top:R.y+10,right:'auto'});px('#next',{right:14,bottom:8,width:Math.min(112,H*.135),height:Math.min(112,H*.135),fontSize:Math.min(24,H*.03)});px('#prev',{left:14,bottom:20});R.ww=W}
  // 本だな
  const h1=$('#shelf h1');if(land){px('#shelf h1',{left:0,right:0,top:8,fontSize:Math.min(W*.034,H*.075)})}else px('#shelf h1',{left:0,right:0,top:46,fontSize:Math.min(W*.075,H*.036)});
  const top=land?H*.27:46+h1.offsetHeight+12,bot=H-58,g0=land?18:14;covers=STORY.map((s,i)=>land?{x:W*.05+i*(W*.9+g0)/3,y:top,w:(W*.9-2*g0)/3,h:bot-top}:{x:Math.max(W*.06,W/2-300),y:top+i*(bot-top+g0)/3,w:Math.min(W*.88,600),h:(bot-top-2*g0)/3});
  document.querySelectorAll('.bk').forEach((b,i)=>{const c=covers[i],e=b.firstChild;Object.assign(b.style,{left:c.x+'px',top:c.y+'px',width:c.w+'px',height:c.h+'px'});
    Object.assign(e.style,land?{left:'8%',right:'2%',top:'5%',fontSize:Math.min(c.w*.105,c.h*.13)+'px'}:{left:'9%',top:'14%',fontSize:Math.min(c.w*.07,c.h*.2)+'px'})});
  sayFit();
}
const sayFit=()=>{const len=[...wordNow].reduce((a,s)=>a+(s===' '?.3:1),0)||1;$('#words').style.fontSize=Math.min(R.ww*.9/len,H*(L.land?.13:.062))+'px'};
function put(t){say(t);sayFit()}

const SH=k=>{g.shadowColor='rgba(43,33,64,.22)';g.shadowBlur=0;g.shadowOffsetX=1.1*DPR*k;g.shadowOffsetY=1.5*DPR*k}; // 紙を重ねたような、くっきりした影
const noSH=()=>{g.shadowColor='transparent'};
function leaf(c,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fillStyle=c;g.fill()}
// 立っているページと床のページ。ky は開き具合（1でまっすぐ、0で横から見た紙）
function drawBack(pg,q,u,d,n,ky=1){const m=R.u*1.6;g.save();g.translate(0,R.sp);g.scale(1,ky);g.translate(0,-R.sp);leaf('#FFFDF6',R.x,R.y,R.w,R.sp-R.y,[8,8,0,0]);
  g.beginPath();g.rect(R.x+m,R.y+m,R.w-2*m,R.sp-R.y-m);g.clip();g.translate(R.cx,R.sp);g.scale(R.u,R.u);sky(col(pg.sky,q));pg.back(q,u,d,n);g.restore();
  if(ky<1){g.fillStyle=`rgba(43,33,64,${.3*(1-ky)})`;g.fillRect(R.x,R.sp-(R.sp-R.y)*ky,R.w,(R.sp-R.y)*ky)}}
function drawFloor(pg,q,u,d,n,ky=1){const m=R.u*1.6,b=R.y+R.h;g.save();g.translate(0,R.sp);g.scale(1,ky);g.translate(0,-R.sp);leaf('#FFFDF6',R.x,R.sp,R.w,b-R.sp,[0,0,8,8]);
  g.beginPath();g.rect(R.x+m,R.sp,R.w-2*m,b-R.sp-m);g.clip();g.fillStyle=col(pg.land,q);g.fillRect(R.x,R.sp,R.w,b-R.sp);g.translate(R.cx,R.sp);g.scale(R.u,R.u);pg.floor(q,u,d,n);
  const s=g.createLinearGradient(0,0,0,9);s.addColorStop(0,'rgba(43,33,64,.28)');s.addColorStop(1,'rgba(43,33,64,0)');g.fillStyle=s;g.fillRect(-200,0,400,9);g.restore();
  if(ky<1){g.fillStyle=`rgba(43,33,64,${.3*(1-ky)})`;g.fillRect(R.x,R.sp,R.w,(b-R.sp)*ky)}}
function drawPops(pg,q,u,d,n,rise){g.save();g.beginPath();g.rect(R.x,0,R.w,H);g.clip();
  [...pg.pop].sort((a,b)=>a[1]-b[1]).forEach(([x,y,fn],i)=>{const k=rise(y);if(k<=.01)return;g.save();g.translate(R.cx+x*R.u,R.sp+y*R.u);g.scale(R.u,R.u*k);SH(1);fn(q,u,d,n);g.restore()});noSH();g.restore()}
function gimmick(pg,q,u,d){if(pg.gim==='choice')return; // 赤いつまみ・回転盤・めくる紙。進むと動き、止まるとゆれて誘う
  const ready=V-B.open>1.5&&!d,b=ready&&V-B.t>1.4?abs(sin(V*3.4)):0,s=R.u*(L.land?1.25:1),pull=u<.4?sin(u/.4*Math.PI):0;let x,y;g.save();
  if(pg.gim==='wheel'){x=R.x+R.w-1*s;y=R.sp+R.u*12;g.translate(x,y);g.scale(1+b*.08,1+b*.08);g.rotate(q*TAU*.75+(u<.4?ease(u/.4)-1:0)*.5);SH(1);g.beginPath();for(let i=0;i<48;i++){const a=i/48*TAU,r=s*(10.5+(i%6<3?1.3:0));g.lineTo(cos(a)*r,sin(a)*r)}g.closePath();fill('#D9302A');noSH();ell(0,0,s*7.4,s*7.4);fill('#FFD633');for(let i=0;i<3;i++){g.save();g.rotate(i*TAU/3);poly([[-s*5.6,-s*2],[-s*5.6,s*2],[-s*2.6,0]],'#D9302A');g.restore()}x-=6*s}
  else if(pg.gim==='flap'){x=R.x+R.w-13*s;y=R.y+R.h-9*s;g.translate(x+8*s,y+6*s);SH(1);g.fillStyle='#FFFDF6';g.beginPath();g.moveTo(3*s,3*s);const f=(b*.25+pull*.9)*s*8;g.lineTo(3*s-16*s-f*.3,3*s);g.quadraticCurveTo(-7*s-f*.4,-6*s-f*.5,3*s,-13*s-f*.3);g.closePath();g.fill();g.fillStyle='#D9302A';g.beginPath();g.moveTo(3*s-16*s-f*.3,3*s);g.quadraticCurveTo(-3*s-f,-3*s-f,3*s,-13*s-f*.3);g.quadraticCurveTo(-7*s-f*.8,-8*s-f*.8,3*s-16*s-f*.3,3*s);g.fill();noSH()}
  else{x=R.cx;y=R.y+R.h;const o=(2+b*2.4+pull*6)*s;g.beginPath();g.rect(0,y-1,W,60*s);g.clip();SH(1);leaf('#D9302A',x-13*s,y-10*s+o,26*s,14*s,4*s);noSH();poly([[x-4*s,y-2.2*s+o],[x+4*s,y-2.2*s+o],[x,y+1.8*s+o]],'#fff');y+=2*s}
  g.restore();
  if(b>0){const k=(V*.75)%1;g.globalAlpha=(1-k)*.8;ell(x,y,s*(9+k*9),s*(9+k*9));line('#fff',s*1.1);g.globalAlpha=1}
}
function drawRead(){
  const S0=STORY[B.s],pg=page(),e=V-B.open;g.fillStyle=S0.dk;g.fillRect(0,0,W,H);
  SH(4);leaf('#F0E6D2',R.x-4,R.y-3,R.w+8,R.h+8,10);noSH();leaf('#fff',R.x-2,R.y-1,R.w+4,R.h+4,9);
  const n=B.n,q=B.q,u=V-B.t,d=B.done;
  if(B.old&&e<.95){ // めくる：古い絵がたたまれ、紙が本の背を軸に回る
    const o=B.old,f=1-ease(e/.28),k=clamp((e-.25)/.7),fw=B.dir>0,a=[o.pg,1,9,true,o.pg.n],b=[pg,0,9,false,0],[from,to]=[a,b];
    if(fw){drawFloor(...to);drawBack(...from);if(k<.5)drawFloor(...from,1-ease(k*2));else drawBack(...to,ease(k*2-1))}
    else{drawBack(...to);drawFloor(...from);if(k<.5)drawBack(...from,1-ease(k*2));else drawFloor(...to,ease(k*2-1))}
    if(f>0)drawPops(o.pg,1,9,true,o.pg.n,()=>f);
  }else{drawBack(pg,q,u,d,n);drawFloor(pg,q,u,d,n)}
  g.beginPath();g.moveTo(R.x,R.sp);g.lineTo(R.x+R.w,R.sp);line('rgba(43,33,64,.25)',1.4);
  drawPops(pg,q,u,d,n,y=>{const z=e-(B.old?.85:.2)-y*.012;return z<=0?0:1-spring(z,2.1,5.2)});
  if(e>1.1)gimmick(pg,q,u,d);
  drawBadge();drawBits();drawStamps();
}
// 選んだほうの印。お話の間ずっと右上に出しておく
function drawBadge(){const c=STORY[B.s].pages.find(p=>p.sides);if(!c||B.pick===null)return;const r=21,x=W-r-12,y=r+5;ell(x,y,r,r);fill(c.sides[B.pick].c);g.save();ell(x,y,r,r);g.clip();g.translate(x,y);g.scale(1.05,1.05);c.sides[B.pick].icon();g.restore();ell(x,y,r,r);line('#D9302A',4)}
function drawShelf(){
  g.fillStyle='#24505A';g.fillRect(0,0,W,H);
  covers.forEach((c,i)=>{const s=STORY[i],land=L.land;SH(4);leaf(s.dk,c.x,c.y,c.w,c.h,10);noSH();leaf('#FFFDF6',c.x+8,c.y+4,c.w-10,c.h-8,6);SH(1);leaf(s.col,c.x+(land?6:14),c.y,c.w-(land?6:14),c.h-5,10);noSH();if(!land){g.fillStyle=s.dk;g.fillRect(c.x+6,c.y,10,c.h-4)}
    const a=land?{x:c.x+c.w*.08,y:c.y+c.h*.36,w:c.w*.86,h:c.h*.56}:{x:c.x+c.w*.47,y:c.y+c.h*.09,w:c.w*.49,h:c.h*.78};g.save();g.beginPath();g.roundRect?g.roundRect(a.x,a.y,a.w,a.h,8):g.rect(a.x,a.y,a.w,a.h);g.clip();g.translate(a.x+a.w/2,a.y+a.h/2);const k=Math.min(a.w/54,a.h/54);g.scale(k,k);SH(1);s.cover();noSH();g.restore();
    if(conf2.read.includes(s.id)){g.save();g.translate(land?c.x+c.w*.88:c.x+c.w*.2,land?c.y+c.h*.13:c.y+c.h*.78);g.rotate(-.2);SH(1);shape(2,Math.min(W,H)*.045);fill('#FFD633');noSH();g.restore()}});
}
function drawStamps(){stamps=stamps.filter(s=>V-s.t<.7);for(const s of stamps){const k=(V-s.t)/.7;g.save();g.globalAlpha=1-k;g.translate(s.x,s.y);shape(s.k,Math.min(W,H)*.03*(1+k));line('#fff',3);g.restore()}}
function drawBits(){bits=bits.filter(b=>V-b.t<1.3);for(const b of bits){const k=V-b.t,d=b.R*(.6+b.v*1.5*out(k/.9));g.save();g.globalAlpha=1-ease((k-.8)/.5);g.translate(b.x+cos(b.a)*d,b.y+sin(b.a)*d+k*k*b.R*.7);g.rotate(b.a+k*4);shape(b.k,b.R*b.s);fill(b.c);g.restore()}}

/* ───────── 進行 ───────── */
function tick(){
  const p=performance.now()/1000,dt=Math.min(p-lastP,.1);lastP=p;
  if(ac&&!silent){if(ac.state!=='running')return;const raw=ac.currentTime,pred=G+dt;G=abs(raw-pred)>.15?raw:pred+(raw-pred)*.12;V=G-clamp(ac.outputLatency||ac.baseLatency||0,0,.25)}else V=G=G+dt;
}
async function audioOn(){
  if(silent)return;if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C){silent=true;return}ac=new C({latencyHint:'interactive'});S=makeSound(ac);S.master.gain.value=VOL[conf.v]}
  if(ac.state!=='running'){try{await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,1200))])}catch(e){}}
  if(ac.state!=='running')silent=true;if(!silent)V=G=ac.currentTime; // 音が出せない環境でも、お話は止めない
}
let lock=null;const keepAwake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch(e){}};
const showText=()=>{const p=page(),t=$('#text');t.innerHTML='';for(const x of[p.t,B.done?(typeof p.a==='function'?p.a():p.a):'']){if(!x)continue;const i=document.createElement('i');i.textContent=x;t.append(i)}};
function openPage(p,dir=1,first){
  B.old=first?null:{pg:page()};B.p=p;B.dir=dir;if(page().sides)B.pick=null;B.n=0;B.q=0;B.t=-9;B.done=false;B.open=V;queue=[];stamps=[];bits=[];if(S)S.newBus();
  put('');showText();$('#next').hidden=true;$('#prev').hidden=p===0;play('page',now()+.05);if(!first)play('page',now()+.4);
  const t=now()+(first?.25:.9);[0,1,2].forEach(i=>play('mokkin',t+i*.09,note([0,3,7][i]+p),.26));play('boing',t,190,.35,.16);
}
let busy=false;
async function openBook(i){if(busy)return;busy=true;try{document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}catch(e){}await audioOn();keepAwake();busy=false;B.s=i;B.p=0;B.pick=null;B.scr='read';$('#shelf').hidden=true;$('#read').hidden=false;openPage(0,1,true)}
function closeBook(){B.scr='shelf';queue=[];stamps=[];bits=[];if(S)S.newBus();$('#shelf').hidden=false;$('#read').hidden=true;$('#tip').hidden=true;resize();play('page',now()+.05);try{lock?.release()}catch(e){}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
function tap(x,y){
  if(V-B.open<(B.old?1.25:.7))return;stamps.push({x,y,t:V,k:Math.random()*4|0});const p=page();
  if(p.sides){const i=x<R.cx?0:1;if(i===B.pick||V-B.t<.42)return;const first=B.pick===null;B.pick=i;put(p.w[i]);if(!first){B.t=V;p.hit();showText();return}} // 「つぎへ」を押すまでは選び直せる
  if(B.done){play('squeak',now(),note(pick([0,3,5,7,12])),.14);if(p.end){B.t=V;put(p.w[p.n-1])}return}
  if(V-B.t<.42)return; // 1回ごとの動きが見えるよう、連打は少しだけ待つ
  B.n++;B.t=V;p.hit(B.n);if(!p.sides)put(p.w[B.n-1]);
  if(B.n===p.n){const id=B.open;later(1,()=>{if(B.open!==id)return;B.done=true;B.doneAt=V;showText();if(p.end){burst(R.cx,R.sp-R.u*20,R.u*24);play('tag',now()+.1);const k=STORY[B.s].id;if(!conf2.read.includes(k)){conf2.read.push(k);saveRead()}}
    later(p.end?1.6:.7,()=>{const b=$('#next');b.textContent=p.end?'おしまい':'つぎへ';b.hidden=false;B.nextAt=performance.now()+350})})}
}
function frame(){
  tick();const due=queue.filter(q=>q.t<=V);if(due.length){queue=queue.filter(q=>q.t>V);due.forEach(q=>q.fn())}
  if(B.scr==='read'){const k=B.n/page().n;B.q=B.n?lerp((B.n-1)/page().n,k,ease((V-B.t)/.6)):0}
  g.setTransform(DPR,0,0,DPR,0,0);B.scr==='read'?drawRead():drawShelf();requestAnimationFrame(frame);
}
$('#books').innerHTML=STORY.map((s,i)=>`<button class="bk" data-i="${i}" aria-label="${s.title.join('')} を よむ"><span>${s.title.join('<br>')}</span></button>`).join('');
document.querySelectorAll('.bk').forEach(b=>b.addEventListener('click',()=>openBook(+b.dataset.i)));
$('#next').addEventListener('click',()=>{if(performance.now()<B.nextAt)return;play('pop',now(),.35);page().end?closeBook():openPage(B.p+1,1)});
$('#prev').addEventListener('click',()=>{if(B.p>0&&V-B.open>1)openPage(B.p-1,-1)});
$('#app').addEventListener('pointerdown',e=>{if(e.target.closest('button,a,#panel'))return;e.preventDefault();if(ac&&!silent&&ac.state!=='running')ac.resume();if(B.scr==='read')tap(e.clientX,e.clientY)});
addEventListener('keydown',e=>{if(e.repeat||B.scr!=='read'||!$('#panel').hidden)return;if((e.key===' '||e.key==='Enter')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();tap(R.cx-1,R.sp)}
  if(page().sides&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))tap(e.key==='ArrowLeft'?R.x+9:R.x+R.w-9,R.sp)});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchstart',e=>{if(!e.target.closest('button,a,#panel')&&e.cancelable)e.preventDefault()},{passive:false});
{ // やめるのは長押し
  const b=$('#quit');let t=0,tt=0;const end=()=>{if(!t)return;clearTimeout(t);t=0;b.classList.remove('press');$('#tip').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#tip').hidden=true,1600)};
  b.addEventListener('pointerdown',()=>{b.classList.add('press');t=setTimeout(()=>{t=0;b.classList.remove('press');closeBook()},900)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,end);b.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat)closeBook()});
}
const panel=()=>$('#setV').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf.v));
$('#adult').addEventListener('click',()=>{panel();$('#panel').hidden=false;$('#close').focus({preventScroll:true})});
$('#close').addEventListener('click',()=>{$('#panel').hidden=true});
$('#setV').addEventListener('click',async e=>{const v=+e.target.dataset?.v;if(!v)return;conf.v=v;save();panel();await audioOn();if(S){S.master.gain.value=VOL[v];play('tag',now()+.03)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac&&!silent)ac.suspend()}else{if(ac&&!silent)ac.resume();if(B.scr==='read')keepAwake()}});
addEventListener('resize',resize);document.fonts?.ready.then(resize);
resize();lastP=performance.now()/1000;requestAnimationFrame(frame);
