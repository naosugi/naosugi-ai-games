
/* ---------- 絵の部品（素材の絵がそろうまでの仮の絵。c の原点を中心に、だいたい100の大きさで描く） ---------- */
const cvs=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return[k,k.getContext('2d')]};
const lg=(c,x,y,X,Y,...s)=>{const g=c.createLinearGradient(x,y,X,Y);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g},rg=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const el=(c,x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2)};
const ink=(c,f,s,w=3)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()}};
function starP(c,r,k=.5,n=5,rot=-PI/2,x=0,y=0){c.beginPath();for(let i=0;i<=n*2;i++){const a=rot+i*PI/n,q=i%2?r*k:r;const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}
// 顔。m：0ふつう 1にっこり 2びっくり
function face(c,x,y,s,m,t,o={}){const d=o.d||16,bl=m===0&&t%4<.13,K=o.k||'#3b2430';c.save();c.translate(x,y);c.scale(s,s);
 for(const q of[-1,1]){c.save();c.translate(q*d,0);if(m===1||bl){c.beginPath();if(bl)c.moveTo(-5,0),c.lineTo(5,0);else c.arc(0,3,6,PI*1.1,PI*1.9);ink(c,0,K,3.4)}else{el(c,0,0,5.6,m===2?8:7);ink(c,K);el(c,-1.6,-2.6,2.2);ink(c,'#fff');el(c,1.8,2.4,1.1);ink(c,'#ffffffbb')}el(c,q*9,10,5.5,3.6);ink(c,o.ch||'#ff7f8e88');c.restore()}
 c.beginPath();if(m===2){c.ellipse(0,11,3.6,4.6,0,0,PI*2);ink(c,'#a8344c',K,2)}else if(m===1){c.arc(0,7,7,0,PI);c.closePath();ink(c,'#b53d55',K,2.4)}else{c.arc(0,7,5,.15*PI,.85*PI);ink(c,0,K,2.8)}c.restore()}

function hand(c,s=1){c.save();c.scale(s,s);c.rotate(-.35);c.beginPath();c.moveTo(-9,-4);c.lineTo(-9,-44);c.quadraticCurveTo(0,-58,9,-44);c.lineTo(9,-12);c.quadraticCurveTo(20,-20,27,-8);c.quadraticCurveTo(38,-12,43,0);c.quadraticCurveTo(53,0,52,12);c.lineTo(48,40);c.quadraticCurveTo(44,58,24,58);c.lineTo(8,58);c.quadraticCurveTo(-6,54,-14,38);c.lineTo(-30,14);c.quadraticCurveTo(-30,0,-9,12);c.closePath();ink(c,'#fff','#5b2f3f',5);c.restore()}
/* ---------- 画面と共通の道具 ---------- */
const cv=$('#c'),cx=cv.getContext('2d'),H=720;let VW=1280,S=1,T=0,CX=640,idle=0,scene=null;
const P=[],later=[],after=(t,f)=>later.push({t,f}),hit=(x,y,a,b,r)=>Math.hypot(x-a,y-b)<r;
const E3={o:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,el:t=>t<=0?0:t>=1?1:2**(-8*t)*Math.sin((t*7-.75)*2.09)+1};
const ramp=(t,a,b)=>clamp((t-a)/(b-a),0,1),env=(t,a,b,c,d)=>E3.o(ramp(t,a,b))*(1-E3.io(ramp(t,c,d)));
const pt=o=>{if(P.length<240)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:1,s:12,k:'star',c:'#fff',r:R(6),vr:R(-4,4)},o,{m:o.l||1}))};
const COL=['#ffd24a','#ff8fa3','#7fdcc4','#8fc4ff','#ffb06b','#c9a6ff'];
const burst=(x,y,n,v=300,k='star')=>{for(let i=0;i<n;i++){const a=R(PI*2),q=R(.3,1)*v;pt({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-80,g:260,l:R(.6,1.3),s:R(8,17),k,c:pick(COL)})}};
function drawP(c,dt){for(let i=P.length;i--;){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;c.save();c.globalAlpha=clamp(p.l/p.m*2,0,1);c.translate(p.x,p.y);c.rotate(p.k==='z'||p.k==='txt'?0:p.r);const s=p.s;
 if(p.k==='star'){starP(c,s,.5);ink(c,p.c,p.c,s*.3)}else if(p.k==='puff'){el(c,0,0,s*(1.6-p.l/p.m*.6));ink(c,p.c)}else if(p.k==='feather'){el(c,0,0,s*.4,s);ink(c,'#fff','#b9a58c',2);c.beginPath();c.moveTo(0,-s);c.lineTo(0,s*1.3);ink(c,0,'#b9a58c',2)}else if(p.k==='drop'){el(c,0,0,s*.6,s*.6);ink(c,'#8fd4ff')}else if(p.k==='heart'){c.rotate(-p.r);c.beginPath();c.moveTo(0,s*.8);c.bezierCurveTo(-s*1.6,-s*.3,-s*.6,-s*1.2,0,-s*.4);c.bezierCurveTo(s*.6,-s*1.2,s*1.6,-s*.3,0,s*.8);ink(c,'#ff7d95')}else if(p.k==='z'){c.beginPath();c.moveTo(-s*.5,-s*.5);c.lineTo(s*.5,-s*.5);c.lineTo(-s*.5,s*.5);c.lineTo(s*.5,s*.5);ink(c,0,'#fff',s*.28)}else if(p.k==='note'){c.rotate(-p.r);c.scale(s/16,s/16);el(c,-4,10,8,6,-.3);ink(c,p.c);c.beginPath();c.moveTo(3,9);c.lineTo(3,-16);c.quadraticCurveTo(14,-12,13,-2);ink(c,0,p.c,4)}c.restore()}}
// わらえる音
const A={boing:(k=1)=>{nt(150*k,0,.45,'triangle',.5,520*k);nt(300*k,.08,.3,'sine',.2,900*k)},pfft:(d=.8)=>{for(let t=0;t<d;t+=.045)nt(R(85,120)*(1.5-t/d*.6),t,.05,'sawtooth',.22);ns(0,d,420,.25,180)},puff:i=>{nt(200+i*90,0,.22,'sine',.35,330+i*130);ns(0,.2,900,.15)},pop:()=>{nt(700,0,.08,'sine',.4,180);ns(0,.07,1800,.3)},thud:()=>{nt(110,0,.3,'sine',.7,45);ns(0,.12,240,.4)},bonk:()=>{nt(420,0,.16,'triangle',.5,190);nt(840,0,.06,'square',.1)},gig:()=>[0,.1,.2,.3].forEach((t,i)=>nt(560+(i%2)*160,t,.09,'sine',.3,820)),slap:()=>{ns(0,.07,1500,.5);nt(300,0,.06,'triangle',.3,160)},ha:i=>nt(330+i*70,0,.3,'triangle',.3,520+i*90),choo:()=>{ns(0,.55,2600,.8,500);nt(620,0,.22,'sawtooth',.25,150)},splash:()=>ns(0,.35,1300,.3,3000),run:()=>nt(R(170,210),0,.06,'triangle',.35,120),gulp:()=>{nt(260,0,.13,'sine',.5,120);nt(160,.12,.14,'sine',.5,330)},snip:()=>{for(const t of[0,.13,.26])ns(t,.05,4200,.35)},chirp:()=>{nt(1500,0,.07,'sine',.2,2200);nt(1700,.1,.08,'sine',.2,2400)},tap:()=>{nt(560,0,.1,'sine',.3,760)},ok:()=>[3,5,7].forEach((i,k)=>bell(SC[i],k*.08,.2)),whoosh:()=>ns(0,.4,600,.3,2200)};
const play=(k,...a)=>sfx(()=>A[k](...a));
// 4ひきの頭。e：目（open wide shut happy dizzy half）、mo：口（smile open O flat drool）
const AN={kuma:{a:'#d99a5b',b:'#f6dcb4',o:'#6e3f22'},buta:{a:'#ffb3bd',b:'#ff95a5',o:'#9a4355'},usagi:{a:'#fff6ec',b:'#ffc9d2',o:'#8a6660'},kaeru:{a:'#9bd66a',b:'#dff3b4',o:'#3f6f2b'}};
function head(c,k,e,mo,t,o={}){const q=AN[k],K='#3b2430';c.save();
 if(k==='kuma')for(const s of[-1,1]){el(c,s*66,-62,28);ink(c,q.a,q.o,6);el(c,s*66,-60,14);ink(c,q.b)}
 if(k==='buta')for(const s of[-1,1]){c.beginPath();c.moveTo(s*28,-76);c.quadraticCurveTo(s*72,-122,s*84,-44);c.closePath();ink(c,q.b,q.o,6)}
 if(k==='usagi')for(const s of[-1,1]){const w=(o.ear||0)*s+Math.sin(t*2+s)*.05;c.save();c.translate(s*34,-66);c.rotate(s*.2+w);el(c,0,-58,23,68);ink(c,q.a,q.o,6);el(c,0,-54,10,46);ink(c,q.b);c.restore()}
 if(k==='kaeru')for(const s of[-1,1]){el(c,s*46,-64,32);ink(c,q.a,q.o,6)}
 el(c,0,0,94,84);ink(c,lg(c,0,-84,0,84,q.a,q.a,q.a),q.o,6);
 if(o.cold){el(c,0,-34,80,44);ink(c,'#7fb0ff55')}
 if(k==='kuma'){el(c,0,26,40,32);ink(c,q.b);el(c,0,10,15,11);ink(c,K)}if(k==='buta'){el(c,0,18,32,23);ink(c,q.b,q.o,5);for(const s of[-1,1]){el(c,s*11,18,5,8);ink(c,q.o)}}if(k==='usagi'){el(c,0,10,10,8);ink(c,'#ff8a9c')}
 const ey=k==='kaeru'?-64:-14,ex=k==='kaeru'?46:38;for(const s of[-1,1]){c.save();c.translate(s*ex,ey);if(e==='shut'){c.beginPath();c.arc(0,-4,12,.15*PI,.85*PI);ink(c,0,K,6)}else if(e==='happy'){c.beginPath();c.arc(0,7,12,1.12*PI,1.88*PI);ink(c,0,K,6)}else if(e==='squint'){c.beginPath();c.moveTo(s*11,-8);c.lineTo(-s*9,0);c.lineTo(s*11,8);ink(c,0,K,6)}else if(e==='dizzy'){c.beginPath();for(let a=0;a<9;a+=.3)c.lineTo(Math.cos(a+t*9)*a*1.7,Math.sin(a+t*9)*a*1.7);ink(c,0,K,4)}else if(e==='wide'){el(c,0,0,21);ink(c,'#fff',K,5);el(c,(o.lx||0)*8,(o.ly||0)*8,7);ink(c,K)}else{const h=t%4<.12?2:e==='half'?8:14;el(c,0,0,11,h);ink(c,K);if(h>7){el(c,-3,-5,4);ink(c,'#fff')}if(e==='half'){c.beginPath();c.moveTo(-s*14,-17);c.lineTo(s*16,-7);ink(c,0,q.o,6)}}c.restore();el(c,s*64,20,15,10);ink(c,o.cold?'#8fb7ff88':'#ff6f7f66')}
 const my=k==='buta'?52:k==='kuma'?34:32;c.beginPath();if(mo==='smile'){c.arc(0,my-8,15,.15*PI,.85*PI);ink(c,0,K,5)}else if(mo==='open'){c.arc(0,my-6,25,0,PI);c.closePath();ink(c,'#a8344c',K,5)}else if(mo==='O'){c.ellipse(0,my+4,13,17,0,0,PI*2);ink(c,'#a8344c',K,5)}else if(mo==='big'){c.ellipse(0,my,36,33,0,0,PI*2);ink(c,'#a8344c',K,5)}else if(mo==='wob'){for(let x=-20;x<=20;x+=4)c.lineTo(x,my+Math.sin(x*.5+t*16)*4);ink(c,0,K,5)}else{c.moveTo(-11,my);c.lineTo(11,my);ink(c,0,K,5)}c.restore()}
// 何もさわらない時の手
function showHand(c,x,y){const u=Math.abs(Math.sin(T*2.6));c.save();c.translate(x+8,y+62-u*16);el(c,-22,-54,14+u*22);c.globalAlpha=.8*u;ink(c,0,'#fff',8);c.globalAlpha=1;hand(c,1.1-u*.08);c.restore()}
const crayon=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const x=R(w),y=R(h),l=R(14,50);c.globalAlpha=R(.02,a);c.strokeStyle=Math.random()<.6?'#fff':'#5b2f1f';c.lineWidth=R(1,3.5);c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.45);c.stroke()}c.globalAlpha=1};
const bgs={};const bgOf=(k,f)=>{if(!bgs[k]){const[q,c]=cvs(cv.width,cv.height);c.scale(cv.width/VW,cv.height/H);f(c);crayon(c,VW,H,700,.07);bgs[k]=q}return bgs[k]};
const putBG=(c,k,f)=>{const b=bgOf(k,f);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(b,0,0);c.restore()};
