
/* ========== えらぶ画面と、全体の動き ========== */
let bgK=1,bgC=1;const GM=[One,Two,Three];
const Menu={reset(){},cP:i=>({x:CX+(i-1)*Math.min(330,VW/3.1),y:378}),down(x,y){for(let i=0;i<3;i++){const p=this.cP(i);if(Math.abs(x-p.x)<150&&Math.abs(y-p.y)<215){go(i);return}}burst(x,y,6);play('tap')},
 draw(c,dt){putBG(c,'menu',c=>{c.fillStyle=lg(c,0,0,0,H,'#fff0cf','#ffd3c0');c.fillRect(0,0,VW,H);c.fillStyle='#ffffff55';for(let i=0;i<26;i++){el(c,R(VW),R(H),R(10,40));c.fill()}});bgK=1;
  for(let i=0;i<3;i++){const p=this.cP(i);c.save();c.translate(p.x,p.y+Math.sin(T*1.8+i*1.3)*7);c.beginPath();c.roundRect(-142,-205,284,410,42);ink(c,['#ffe29a','#8a4f33','#8f9fd6'][i],'#5b2f3f',8);c.save();c.clip();
   if(i===0){c.translate(0,40);c.beginPath();c.moveTo(0,90);c.lineTo(Math.sin(T*3)*36,-30);ink(c,0,'#6e3f22',60);ink(c,0,'#d99a5b',48);el(c,0,170,120,110);ink(c,'#d99a5b','#6e3f22',6);c.translate(Math.sin(T*3)*36,-60);head(c,'kuma','happy','open',T);c.translate(0,-78);item(c,0,0)}
   if(i===1){c.fillStyle=rg(c,0,-10,230,'#fff2c4','#ffcf7d','#8a4f33');c.fillRect(-150,-210,300,420);c.save();c.translate(0,-30);c.scale(1.05,1.05);c.rotate(Math.sin(T*2.4)*.06);shade(c,'01',1,T);c.restore();c.translate(-50,150);c.scale(.8,.8);objD(c,0);c.translate(130,58);objD(c,1)}
   if(i===2){c.fillStyle='#22386b88';c.fillRect(-150,-210,300,420);el(c,80,-140,30);ink(c,'#ffe9a3');el(c,67,-149,27);ink(c,'#56669f');c.save();c.translate(0,14);c.beginPath();c.roundRect(-112,-20,224,110,40);ink(c,'#fffaf0','#b79a86',5);c.rotate(-.12);head(c,'buta','shut',Math.sin(T*2)>0?'O':'flat',T);c.restore();c.beginPath();c.roundRect(-170,98+Math.sin(T*2)*6,340,160,40);ink(c,'#a9c4ff','#5b4a8a',7);for(let k=0;k<3;k++){const u=(T*.35+k/3)%1;c.save();c.globalAlpha=1-u;c.translate(56+u*50+k*4,-50-u*90);const s=12+u*16;c.beginPath();c.moveTo(-s/2,-s/2);c.lineTo(s/2,-s/2);c.lineTo(-s/2,s/2);c.lineTo(s/2,s/2);ink(c,0,'#fff',5);c.restore()}}
   c.restore();c.beginPath();c.roundRect(-142,-205,284,410,42);ink(c,0,'#5b2f3f',8);c.restore()}}};
function go(i){later.length=P.length=0;idle=0;scene=i<0?Menu:GM[i];scene.reset();play(i<0?'tap':'ok');$('#home').style.display=i<0?'none':'';$('#snd').style.display=i<0?'':'none'}
const at=e=>[e.clientX/S,e.clientY/S,e.pointerId];
cv.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();idle=0;scene.down(...at(e))});addEventListener('pointermove',e=>scene.move&&scene.move(...at(e)));for(const t of['pointerup','pointercancel'])addEventListener(t,e=>scene.up&&scene.up(...at(e)));
for(const t of['contextmenu','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
$('#home').onclick=()=>go(-1);$('#snd').onclick=()=>{SV.bgm=SV.se=!SV.se;vol();$('#snd').classList.toggle('off',!SV.se)};
function size(){const w=innerWidth,hh=innerHeight;let d=Math.min(2,devicePixelRatio||1);d=Math.min(d,Math.sqrt(3e6/(w*hh)));cv.width=Math.round(w*d);cv.height=Math.round(hh*d);S=hh/H;VW=w/S;CX=VW/2;for(const k in bgs)delete bgs[k]}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,250));
if(!/\/games\//.test(location.pathname))document.querySelectorAll('.lk').forEach(a=>a.style.display='none');
function frame(dt){T+=dt;idle+=dt;bgm();bgC+=(bgK-bgC)*Math.min(1,dt*2);if(AC&&SV.bgm)bgG.gain.value=.15*bgC;for(let i=later.length;i--;)if((later[i].t-=dt)<=0)later.splice(i,1)[0].f();const c=cx;c.setTransform(cv.width/VW,0,0,cv.height/H,0,0);scene.draw(c,dt);drawP(c,dt)}
size();go(-1);let last=0;requestAnimationFrame(function f(t){requestAnimationFrame(f);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!document.hidden)frame(dt)});
