let save={snd:1,top:[]};try{save={...save,...JSON.parse(localStorage.getItem('shokurensa_b_v1')||'{}')};}catch(e){}
const store=()=>{try{localStorage.setItem('shokurensa_b_v1',JSON.stringify(save));}catch(e){}};
const COL=['#7ccf4b','#ffe473','#8fdcea','#ffb184','#d9cdf5'],EDGE=['#3d7d28','#b98f16','#2d8296','#b4552a','#7560ad'],THM=['savanna','dusk','river'];
const sfx={drop:()=>tone(240,.09,'triangle',.12,0,130),eat:n=>{const b=NOTE[Math.min(n-1,8)];tone(b,.09);tone(b*1.5,.12,'square',.05,.06);},full:()=>[659,784,1047].forEach((f,i)=>tone(f,.12,'square',.05,i*.07)),
 dash:()=>{tone(130,.4,'sawtooth',.07,0,520);tone(90,.3,'triangle',.16,0,60);},ride:n=>tone(NOTE[Math.min(n>>1,8)],.07,'triangle',.11),tap:()=>tone(440,.06,'triangle',.09),no:()=>tone(140,.12,'square',.05),
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i===6?.6:.14,'square',.06,i*.12)),lose:()=>[392,349,311].forEach((f,i)=>tone(f,.25,'triangle',.1,i*.2))};
const cv=$('cv'),x=cv.getContext('2d');let w,fi=0,on=false,aim=W/2,holdT=0,press=null,fx=[],k=1,acc=0,prev=0,shake=0,cleared=false,cnt=null,ran=false;

function sprite(id,X,Y,s,a=0,flip){x.save();x.translate(X,Y);x.rotate(a);if(flip)x.scale(-1,1);x.imageSmoothingEnabled=false;x.drawImage(IMG[id],-s/2,-s/2,s,s);x.restore();}
function ball(b,X,Y,r,n){const kd=KIND[b.k],full=b.p>=FULL;
  if(full){const g=calm?.5:.5+.5*Math.sin(n/160);x.beginPath();x.arc(X,Y,r+3+g*3,0,7);x.fillStyle='#fff6b0'+(g>.5?'cc':'88');x.fill();}
  x.beginPath();x.arc(X,Y,r-1,0,7);x.fillStyle=full?'#ffc83d':COL[b.k];x.fill();x.lineWidth=2.5;x.strokeStyle=full?'#fff':EDGE[b.k];x.stroke();
  const left=full&&(b.dash?b.dir<0:b.x>=W/2),hop=full&&!b.dash&&!calm?Math.abs(Math.sin(n/170+b.i))*r*.12:0;
  sprite(kd.id,X,Y-hop,r*1.62,full?0:b.a,left);
  if(b.k&&!full)for(let i=0;i<FULL;i++){x.beginPath();x.arc(X,Y,r-4,-Math.PI/2+i*2.094+.12,-Math.PI/2+(i+1)*2.094-.12);x.lineWidth=3.5;x.strokeStyle=i<b.p?'#e8385a':'#0002';x.stroke();} // おなかゲージ
  if(full&&!b.dash){const d=left?-1:1,A=X+d*(r+7);x.beginPath();x.moveTo(A+d*8,Y);x.lineTo(A-d*2,Y-8);x.lineTo(A-d*2,Y+8);x.closePath();x.fillStyle='#fff';x.strokeStyle='#3b2618';x.lineWidth=2;x.stroke();x.fill();}}
function mini(kk,s){const c=document.createElement('canvas'),d=Math.max(2,devicePixelRatio||1);c.width=c.height=s*d;c.style.width=c.style.height=s+'px';const q=c.getContext('2d');q.scale(d,d);q.beginPath();q.arc(s/2,s/2,s/2-1.5,0,7);q.fillStyle=COL[kk];q.fill();q.lineWidth=2;q.strokeStyle=EDGE[kk];q.stroke();q.imageSmoothingEnabled=false;const draw=()=>q.drawImage(IMG[KIND[kk].id],s*.1,s*.1,s*.8,s*.8);IMG[KIND[kk].id].complete?draw():IMG[KIND[kk].id].addEventListener('load',draw);return c;}
const wants=f=>Object.entries(f.goal).map(([q,v])=>[+q,v]);
function hud(){$('goal').innerHTML='';for(const[q,v]of wants(w.f)){const d=Math.max(0,v-w.got[q]),e=document.createElement('span');e.className='want'+(d?'':' ok');e.dataset.q=q;e.append(mini(q,34));e.insertAdjacentHTML('beforeend',d?`<b>×${d}</b>`:'<b>OK</b>');$('goal').append(e);}
  $('left').innerHTML=`のこり<b>${w.left}</b>こ`;$('left').className=w.left<=5?'few':'';$('next').innerHTML='';if(w.left>1)$('next').append('つぎ',mini(w.bag[1],30));}
const wantHTML=(f,got)=>`<div class="wants">${wants(f).map(([q,v])=>`<span>${img(KIND[q].id)}<b>${KIND[q].n} ${got?'あと'+Math.max(0,v-got[q]):v}ひき</b></span>`).join('')}</div>`;
function layout(){const g=getComputedStyle($('game')),H0=innerHeight-parseFloat(g.paddingTop)-parseFloat(g.paddingBottom)-48-32-20;k=Math.min(H0/H,(innerWidth-16)/W,1.45);const d=devicePixelRatio||1;cv.width=Math.round(W*k*d);cv.height=Math.round(H*k*d);cv.style.width=W*k+'px';cv.style.height=H*k+'px';cv._s=cv.width/W;}
function start(i){fi=i;w=new World(FIELDS[i],Date.now()&0xffffff);fx=[];on=false;cleared=false;cnt=null;press=null;aim=W/2;holdT=0;paintBg(THM[i]);layout();hud();
  card(`<h2>${w.f.name}</h2>${wantHTML(w.f)}<p><b>はしらせて むれに かえそう！</b></p><div class="demo">${KIND.map((q,j)=>(j?'→':'')+img(q.id)).join('')}</div><p>ひだりの あいてを 3かい たべて まんぷく\nきんいろに なったら タップで はしる！\nとおりみちの なかまも いっしょに かえるよ</p><button class="main" data-a="play">はじめる</button>`);}
const put=()=>{if(holdT>0||!on||w.over||w.clear||w.left<=0)return;w.drop(aim);holdT=.55;sfx.drop();hud();};
const plus=(q,X,Y)=>{if(w.f.goal[q]&&w.got[q]<=w.f.goal[q])fx.push({t:'txt',s:KIND[q].n+' +1',x:X,y:Y-14,z:19,c:'#ffd23f',t0:performance.now(),d:1000});};
function events(){for(const e of w.ev){const n=performance.now();
  if(e.k==='eat'){sfx.eat(e.n);fx.push({t:'eat',e,t0:n,d:200});for(let i=0;i<6&&!calm;i++)fx.push({t:'dot',x:e.x,y:e.y,vx:(Math.random()-.5)*190,vy:-Math.random()*170,c:COL[e.kind],t0:n,d:450});if(e.n>1)fx.push({t:'txt',s:e.n+'れんさ',x:e.x,y:e.y,z:13+Math.min(e.n,8)*2,t0:n,d:700});}
  if(e.k==='full'){sfx.full();fx.push({t:'txt',s:'まんぷく！',x:e.b.x,y:e.b.y-e.b.r,z:20,t0:n,d:900});}
  if(e.k==='dash'){sfx.dash();shake=n;plus(e.b.k,e.b.x,e.b.y);hud();cnt={n:w.march,t0:n};}
  if(e.k==='ride'){sfx.ride(e.n);plus(e.kind,e.x,e.y);hud();cnt={n:w.march,t0:n};const r=w.b.find(b=>b.dash&&b.wind<=0&&Math.abs(b.y-e.y)<b.r+40);fx.push({t:'run',id:KIND[e.kind].id,x:e.x,y:e.y,s:KIND[e.kind].r*2.1,v:(r?r.dir:1)*(430+Math.random()*90),t0:n,d:1500});}
  if(e.k==='march'){cnt={n:e.n,t0:n,end:1,add:e.add};if(e.add)sfx.full();hud();if(e.n>(save.top[fi]||0)){save.top[fi]=e.n;store();}
    if(w.clear&&!cleared){cleared=true;sfx.win();for(let i=0;i<60&&!calm;i++)fx.push({t:'dot',x:Math.random()*W,y:-10,vx:(Math.random()-.5)*90,vy:Math.random()*160,c:['#ffd23f','#ff7a5c','#7ed04a','#fff'][i%4],t0:n,d:1600});
      const me=w;setTimeout(()=>{if(me!==w)return;on=false;card(`<h2>みんな かえった！</h2>${img(KIND[Math.max(...wants(w.f).map(a=>a[0]))].id,'hop')}<p>のこり ${w.left}こで クリア\nいちばん おおきな こうしん ${w.top}ひき</p><button class="main" data-a="${fi<2?'next':'again'}">${fi<2?'つぎの ばしょへ':'もういちど'}</button><button data-a="places">ばしょを えらぶ</button>`);},1300);}}}
  w.ev=[];}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-prev)/1000);prev=n;if(!w)return;
  if(on&&!w.over){acc+=dt;holdT-=dt;while(acc>1/60){w.step(1/60);acc-=1/60;}events();
    if(w.over){on=false;sfx.lose();const me=w;setTimeout(()=>{if(me===w)card(`<h2>${w.over==='full'?'あふれちゃった':'おとす なかまが なくなった'}</h2>${wantHTML(w.f,w.got)}<button class="main" data-a="again">もういちど</button><button data-a="places">ばしょを えらぶ</button>`);},600);}}
  const s=cv._s;x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,W,H);if(n-shake<450&&!calm)x.translate(Math.sin(n/14)*3,Math.cos(n/17)*2);
  x.fillStyle='#fff3d6d9';rr(x,0,0,W,H,14);x.fill();
  if(w.f.river){const Y=H-w.f.river,d=Math.floor(w.t/7)%2?-1:1;x.fillStyle='#4db4d8aa';x.fillRect(0,Y,W,w.f.river);x.strokeStyle='#fff';x.lineWidth=3;for(let i=-1;i<7;i++){const X=(i+((d*n/900)%1+1)%1)*60;x.beginPath();x.moveTo(X-5*d,Y+12);x.lineTo(X+5*d,Y+20);x.lineTo(X-5*d,Y+28);x.stroke();}}
  for(const[X,Y,r]of w.f.rocks){x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle='#8d8378';x.fill();x.lineWidth=4;x.strokeStyle='#5b5148';x.stroke();x.fillStyle='#aaa195';x.fillRect(X-r*.5,Y-r*.5,r*.6,r*.22);}
  const dan=w.dan||0;x.setLineDash([8,7]);x.lineWidth=2+dan;x.strokeStyle=dan>.3&&Math.sin(n/110)>0?'#e8385a':'#b4552a88';x.beginPath();x.moveTo(0,LINE);x.lineTo(W,LINE);x.stroke();x.setLineDash([]);
  const cur=w.bag[0];
  if(press){const b=press,l=b.x>=W/2;x.fillStyle='#ffc83d77';x.fillRect(l?0:b.x,b.y-b.r,l?b.x:W-b.x,b.r*2);}
  if(on&&!press&&w.left>0){x.strokeStyle='#3b261855';x.lineWidth=2;x.setLineDash([4,6]);x.beginPath();x.moveTo(aim,50);x.lineTo(aim,H);x.stroke();x.setLineDash([]);}
  for(const b of w.b){ball(b,b.x,b.y,b.r,n);
    if(on&&w.left>0&&holdT<=0&&!b.dash&&b.p<FULL&&b.k===cur-1){x.beginPath();x.arc(b.x,b.y,b.r+1,0,7);x.lineWidth=3;x.strokeStyle='#e8385a'+(Math.sin(n/180)>0?'':'77');x.stroke();}} // いま持っている動物が食べられる相手
  if(on&&w.left>0){const r=KIND[cur].r*SCALE,X=Math.max(r,Math.min(W-r,aim));x.globalAlpha=holdT>0?.35:1;ball({k:cur,p:0,a:0,i:0,x:0},X,38,r,n);x.globalAlpha=1;}
  fx=fx.filter(f=>n-f.t0<f.d);for(const f of fx){const q=(n-f.t0)/f.d,t=(n-f.t0)/1000;
    if(f.t==='dot'){x.globalAlpha=1-q;x.fillStyle=f.c;x.fillRect(f.x+f.vx*t-3,f.y+f.vy*t+250*t*t-3,6,6);}
    else if(f.t==='run'){sprite(f.id,f.x+f.v*t,f.y-Math.abs(Math.sin(t*16))*14,f.s,0,f.v<0);}
    else if(f.t==='eat'){const b=w.b.find(b=>b.i===f.e.by);if(b)sprite(KIND[f.e.kind].id,f.e.x+(b.x-f.e.x)*q,f.e.y+(b.y-f.e.y)*q,f.e.r*1.6*(1-q*.8));}
    else{x.globalAlpha=Math.min(1,(1-q)*2.5);text(f.s,Math.max(45,Math.min(W-45,f.x)),f.y-22*q,f.z,f.c||'#fff');}
    x.globalAlpha=1;}
  const f0=on&&(!ran||w.left<=0)&&w.b.find(b=>b.p>=FULL&&!b.dash);if(f0)text('タップで はしる！',Math.max(80,Math.min(W-80,f0.x)),Math.max(100,f0.y-f0.r-20-(calm?0:Math.abs(Math.sin(n/220))*6)),19,'#ffd23f');
  if(cnt&&n-cnt.t0<(cnt.end?1100:600)){const z=calm?1:1+Math.max(0,.35-(n-cnt.t0)/400);text(cnt.n+'ひき！',W/2,150,(34+Math.min(cnt.n,20)*1.6)*z,cnt.n>=BONUS?'#ffd23f':'#fff');if(cnt.add)text('おとせる かず +'+cnt.add,W/2,195,20,'#fff');}}
function text(s,X,Y,z,c){x.font=`900 ${z}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*.3;x.strokeStyle='#3b2618';x.strokeText(s,X,Y);x.fillStyle=c;x.fillText(s,X,Y);}

let cardAt=0;function card(h){$('card').innerHTML=h;$('modal').hidden=false;cardAt=performance.now();}
const places=()=>card(`<h2>ばしょを えらぶ</h2>${FIELDS.map((f,i)=>`<button data-f="${i}">${f.name}　${wants(f).map(([q,v])=>KIND[q].n+v).join('・')}</button>`).join('')}`);
$('menu').onclick=()=>{on=false;press=null;card(`<h2>${w.f.name}</h2><button class="main" data-a="close">つづける</button><button data-a="again">さいしょから</button><button data-a="places">ばしょを えらぶ</button><button data-a="snd">おと：${save.snd?'あり':'なし'}</button>`);};
$('card').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()-cardAt<300)return;sfx.tap();if(b.dataset.f)return start(+b.dataset.f);const a=b.dataset.a;
  if(a==='snd'){save.snd=save.snd?0:1;store();return $('menu').onclick();}if(a==='places')return places();if(a==='next')return start(fi+1);if(a==='again')return start(fi);
  $('modal').hidden=true;on=true;holdT=.2;};
// 満腹の動物を押したら走らせる。それ以外は、ねらって はなすと落ちる
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};let down=false;
cv.onpointerdown=e=>{if(!on)return;const[X,Y]=pos(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}press=w.b.filter(b=>b.p>=FULL&&!b.dash&&Math.hypot(b.x-X,b.y-Y)<b.r+6).sort((a,b)=>Math.hypot(a.x-X,a.y-Y)-Math.hypot(b.x-X,b.y-Y))[0]||null;down=!press;if(down)aim=X;};
cv.onpointermove=e=>{if(down||(e.pointerType==='mouse'&&!press))aim=pos(e)[0];};
cv.onpointerup=()=>{if(press){if(w.launch(w.b.find(b=>b===press)))ran=true;press=null;}else if(down)put();down=false;};cv.onpointercancel=()=>{down=false;press=null;};
addEventListener('keydown',e=>{if(!on)return;if(e.key==='ArrowLeft')aim=Math.max(0,aim-14);else if(e.key==='ArrowRight')aim=Math.min(W,aim+14);else if((e.key===' '||e.key==='ArrowDown')&&!e.repeat)put();else return;e.preventDefault();});
addEventListener('resize',()=>{paintBg(THM[fi]);layout();});
KIND.forEach((q,i)=>{if(i)$('rule').append('→');$('rule').append(mini(i,32));});
start(0);requestAnimationFrame(frame);
