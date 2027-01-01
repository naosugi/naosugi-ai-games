
/* ---------- 画面 ---------- */
const cv=$('#c'),cx=cv.getContext('2d'),H=720;let VW=1280,S=1,T=0,CX=640,CY=312,BG,idle=0;
const TW=[],P=[],later=[],after=(t,f)=>later.push({t,f});
const EZ={o:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,b:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,el:t=>t<=0?0:t>=1?1:2**(-9*t)*Math.sin((t*8-.75)*2.09)+1};
const tw=(o,to,d,e='o',w=0,cb)=>TW.push({o,to,d,e:EZ[e],w,cb,t:0});
const pt=o=>{if(P.length<260)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:1,s:10,k:'bub',c:'#fff',r:R(6),vr:R(-3,3)},o,{m:o.l||1}))};
const COL=['#ffe08a','#ff9fb4','#9be8d4','#a9d4ff','#ffb98a','#d6b8ff'];
const burst=(x,y,n,k='star',v=260)=>{for(let i=0;i<n;i++){const a=R(PI*2),q=R(.3,1)*v;pt({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-60,g:k==='bub'?-160:120,l:R(.6,1.3),s:R(6,15),k,c:pick(COL)})}};

/* ---------- からの形 ----------
 r(s)：からの口から s だけ奥の外側の半径。1周もどると1/2.1になる渦。部屋がふえると N がふえて、全体がまわりながら奥へ送られる */
const RM=322,KK=Math.log(2.1)/(PI*2),A0=PI*.4,BODY=.5,WID=PI*.335,MAXN=5;
const V={N:SV.n,fill:0,glow:0,out:1,wave:0,sh:0};
const rr=s=>RM*Math.exp(-KK*s),pos=(s,r)=>[CX+Math.cos(A0+s)*r,CY+Math.sin(A0+s)*r];
const span=i=>{const a=BODY+(V.N-1-i)*WID;return[Math.max(BODY,a)+.035,Math.max(BODY+.07,a+WID)-.035]};
const roomC=i=>{const[a,b]=span(i),s=(a+b)/2,o=rr(s)*.94,n=rr(s+PI*2)*1.07,p=pos(s,(o+n)/2);return{x:p[0],y:p[1],w:o-n,k:clamp((b-a)/WID*1.06,0,1)}};
function roomPath(c,i,m=0){const[a,b]=span(i);c.beginPath();for(let k=0;k<=12;k++){const s=mix(a,b,k/12),p=pos(s,rr(s)*.94-m);c.lineTo(...p)}
 const so=(s,d)=>{for(let k=1;k<6;k++){const u=d>0?k/6:1-k/6,o=rr(s)*.94-m,n=rr(s+PI*2)*1.07+m,p=pos(s+Math.sin(u*PI)*.1,mix(o,n,u));c.lineTo(...p)}};
 so(b,1);for(let k=12;k>=0;k--){const s=mix(a,b,k/12),p=pos(s,rr(s+PI*2)*1.07+m);c.lineTo(...p)}so(a,-1);c.closePath()}
function roomAt(x,y){const d=Math.hypot(x-CX,y-CY);let s=Math.atan2(y-CY,x-CX)-A0;while(s<0)s+=PI*2;for(;s<PI*4;s+=PI*2)for(let i=0;i<rooms.length;i++){const[a,b]=span(i);if(s>=a-.04&&s<=b+.04&&d<rr(s)*1.13&&d>rr(s+PI*2)*.9)return i}return-1}

/* ---------- 部屋と おきゃくさん ---------- */
const rooms=[],out=[],babies=[];let phase='play',sel=[],turn=0,nextCl=0;
const guest=(sp,hue=0)=>({sp,hue,x:0,y:0,s:1,rot:0,hop:0,sx:1,a:0,m:0,mt:0,ph:R(9),n:0,dir:1,in:0});
const mkRoom=()=>({c:-1,nc:-1,w:0,g:null,tok:0,bump:0,shine:0});
function load(){rooms.length=out.length=babies.length=0;V.N=SV.n;for(let i=0;i<SV.n;i++){const q=mkRoom(),d=SV.rooms[i];if(d){q.c=q.nc=d[0];q.w=1;q.g=guest(d[1],d[2]);q.g.in=1}rooms.push(q)}for(let i=0;i<SV.babies;i++)addBaby(i)}
const keep=()=>{SV.n=rooms.length;SV.rooms=rooms.map(r=>r.g?[r.c,r.g.sp,r.g.hue]:null);save()};
function addBaby(i,x,y){const b={i,x:x||CX+R(-300,300),y:y||H-120,ph:i*1.7,sp:0,hop:0,m:0,mt:0,jet:0,dir:1,fr:x?0:1};babies.push(b);return b}
// ぬのを はる。同じ ぬのをもう一度はると、もう1ぴきの ほうが来る。今いる子は外へ泳ぎに出て、いなくならない
function dress(i,c){const r=rooms[i],tok=++r.tok;SV.put++;r.nc=c;r.w=0;sfx('cloth');tw(r,{w:1},.75,'io');r.bump=1;tw(r,{bump:0},.8,'el');const p=roomC(i);
 after(.5,()=>{for(let k=0;k<7;k++)swimOut(c,p.x,p.y,k)});
 const old=r.g;if(old){r.g=null;leave(old,p)}
 const L=BYC[c],cnt=s=>rooms.filter(q=>q.g&&q.g.sp===s).length;let sp=old&&old.sp===L[0]?L[1]:old&&old.sp===L[1]?L[0]:SV.seen.includes(L[0])&&cnt(L[0])>=cnt(L[1])&&(cnt(L[0])>0||!SV.seen.includes(L[1])||Math.random()<.5)?L[1]:L[0];
 after(.95,()=>{if(r.tok!==tok)return;r.c=c;const g=guest(sp,cnt(sp)%4),s=p.x<CX?-1:1;g.x=CX+s*(VW/2+80);g.y=clamp(p.y-120,80,560);g.from=[g.x,g.y];r.g=g;sfx('swim');tw(g,{in:1},1.25,'io',0,()=>{if(r.g!==g)return;sfx('hello');g.m=1;g.mt=2;g.hop=1;tw(g,{hop:0},.7,'el');const q=roomC(i);burst(q.x,q.y,8);if(!SV.seen.includes(sp))SV.seen.push(sp);SV.ch++;keep();after(.7,()=>pairs(i,g))})})}
function leave(g,p){g.x=p.x;g.y=p.y;g.s=.8;g.vx=p.x<CX?-60:60;g.ph=R(9);g.in=1;g.m=1;g.mt=1;out.push(g);const L=out.filter(o=>!o.go);if(L.length>4)L[0].go=1;if(out.length>9)out.shift()}
const moti=[];function swimOut(c,x,y,k){moti.push({c,x,y,a:k/7*PI*2,t:0,r:R(150,300),l:R(3.4,5),s:R(.7,1.15)})}
// となりどうしの 組み合わせで起きること
function pairs(i,g){if(phase!=='play')return;let any=0;for(const j of[i-1,i+1]){const r=rooms[j];if(!r||!r.g||r.g.in<1||rooms[i].g!==g)continue;any++;duet(i,j,any===1?0:2)}after(any?2.2*any:.3,ready)}
const links=[];let settle=0;
function duet(i,j,w){const a=rooms[i],b=rooms[j];after(w,()=>{if(!a.g||!b.g||phase!=='play')return;const key=[a.c,b.c].sort().join(''),ga=a.g,gb=b.g;links.push({i,j,key,t:0});const pa=()=>roomC(i),pb=()=>roomC(j);
 for(let k=0;k<6;k++)after(k*.3,()=>{const q=k%2?gb:ga,r=k%2?b:a,p=k%2?pb():pa();INS[r.c<0?0:r.c]&&SV.se&&INS[r.c<0?0:r.c](SC[[3,5,7,5,8,7][k]]);q.hop=.8;tw(q,{hop:0},.35,'o');q.m=1;q.mt=.6;
  if(key==='00')pt({x:p.x,y:p.y,vx:R(-90,90),vy:-240,g:60,l:1.8,s:22,k:'star',c:'#ffe08a'});
  if(key==='11'){ga.rot=0;tw(q,{rot:PI*2},.5,'o',0,()=>q.rot=0)}
  if(key==='22')for(let n=0;n<4;n++)pt({x:p.x+R(-30,30),y:p.y,vx:R(-60,60),vy:R(-180,-90),g:-20,l:2.2,s:R(12,30),k:'bub'});
  if(key==='02')pt({x:p.x,y:p.y,vx:R(-80,80),vy:-150,g:-10,l:2.6,s:30,k:'bubstar'});
  if(key==='12'){for(let n=0;n<3;n++)pt({x:p.x,y:p.y,vx:R(-160,160),vy:R(-220,-100),g:160,l:1.3,s:18,k:'note',c:pick(COL)})}})})}

/* ---------- みんなの ひかり（協力）----------
 部屋が全部うまると始まる。どこを何本の指でさわっても光になり、からを照らす。1人でもできて、減らず、急がせない。2本以上いっしょだと にじ色になる */
const orbs=[];const NEED=26;let got=0;
function ready(){if(phase!=='play'||!rooms.every(r=>r.g&&r.g.in>=1))return;if(SV.n>=MAXN&&SV.babies>=3&&SV.ch<3)return;phase='light';got=0;sel=[];V.fill=0;sfx('ready');tw(V,{glow:1},.8);V.wave=1;tw(V,{wave:.35},2)}
function orb(p){const multi=ptr.size>1;orbs.push({x:p.x,y:p.y,t:0,c:COL[p.slot%6],rb:multi,a:R(-90,90)});sfx(multi&&Math.random()<.4?'rb':'orb');pt({x:p.x,y:p.y,l:.5,s:44,k:'ring',c:COL[p.slot%6]})}
function grow(){if(phase!=='light')return;phase='grow';SV.ch=0;sfx('grow');const add=rooms.length<MAXN;V.out=1;tw(V,{out:.25},.5,'io');
 if(add){rooms.push(mkRoom());tw(V,{N:rooms.length},2.4,'io',.3)}
 rooms.forEach((r,i)=>{if(r.g){r.g.m=1;r.g.mt=6;for(let k=0;k<6;k++)after(k*.45+i*.08,()=>{r.g&&(r.g.hop=1,tw(r.g,{hop:0},.42,'o'))})}});
 after(2.6,()=>{tw(V,{out:1},.6,'b');V.wave=1;tw(V,{wave:0},3);sfx('big');const[x,y]=mouth();burst(x,y,26,'star',420);burst(x,y,14,'bub',300);
  if(babies.length<4){const b=addBaby(babies.length,x,y);tw(b,{fr:1},.9,'b');b.m=1;b.mt=5;b.show=2.6;SV.babies=babies.length}else babies.forEach((b,i)=>after(i*.15,()=>spin(b)));
  keep()});
 after(4.4,()=>{tw(V,{glow:0,fill:0},1);phase='play';idle=5})}
const mouth=()=>{const[x,y]=pos(0,rr(0)*.74);return[x+150*V.out,y-40]};
const spin=b=>{b.jet=1;tw(b,{jet:0},1.1,'o');b.m=1;b.mt=1.6;sfx('jet');for(let i=0;i<7;i++)pt({x:b.x,y:b.y,vx:-b.dir*R(60,220),vy:R(-60,60),g:-120,l:1,s:R(6,14)});b.x0=b.dir*140};

/* ---------- さわる ---------- */
const ptr=new Map();const clothP=i=>({x:CX-388,y:168+i*172}),slotP=i=>({x:CX+392,y:112+i*112});
function play(i){const r=rooms[i],g=r.g,p=roomC(i);if(!g||g.in<1)return;const k=g.n++%3;g.m=1;g.mt=1.2;if(r.c>=0&&SV.se)INS[r.c](SC[3+g.n%5]);
 if(k===0){g.hop=1;tw(g,{hop:0},.8,'el')}else if(k===1){g.rot=0;tw(g,{rot:PI*2*(Math.random()<.5?-1:1)},.7,'o',0,()=>g.rot=0);burst(p.x,p.y,6,'bub')}
 else{g.a=1;tw(g,{a:0},1.6,'el',.5);g.m=2;const c=r.c;for(let q=0;q<9;q++)pt({x:p.x,y:p.y,vx:R(-190,190),vy:R(-230,-40),g:c===1?90:-50,l:R(1,1.8),s:R(12,24),k:['star','note','bub'][c<0?0:c],c:pick(COL)})}}
function choose(i){const at=sel.findIndex(q=>q.i===i);if(at>=0){sel.splice(at,1);sfx('bub');return}sel.push({i,t:0});if(sel.length>2)sel.shift();nextCl=i;sfx('pick');SV.tut=Math.max(SV.tut||0,1)}
function useRoom(i,c){if(c===undefined){if(sel.length)c=sel.shift().i;else if(rooms[i].g||rooms[i].tok&&rooms[i].nc>=0){play(i);return}else c=nextCl++%3}SV.tut=(SV.tut||0)+1;dress(i,c)}
function hint(){idle=5.2;const i=rooms.findIndex(r=>!r.g);if(i>=0)rooms[i].shine=1.6;sfx('ready')}
function down(e){e.preventDefault();audioOn();idle=0;const x=e.clientX/S,y=e.clientY/S;let slot=0;const used=[...ptr.values()].map(p=>p.slot);while(used.includes(slot))slot++;const p={x,y,x0:x,y0:y,slot,t:0,c:-1};ptr.set(e.pointerId,p);
 if(phase==='light'){orb(p);return}
 if(phase==='grow'){burst(x,y,5);sfx('orb');return}
 for(let i=0;i<3;i++){const q=clothP(i);if(Math.abs(x-q.x)<84&&Math.abs(y-q.y)<82){p.c=i;choose(i);return}}
 for(let i=0;i<4;i++){const q=slotP(i);if(Math.hypot(x-q.x,y-q.y)<54){const b=babies[i];b?(spin(b),b.show=1):hint();return}}
 for(const b of babies)if(Math.hypot(x-b.x,y-b.y)<62){spin(b);return}
 for(const g of out)if(Math.hypot(x-g.x,y-g.y)<58){g.m=1;g.mt=1.2;g.hop=1;tw(g,{hop:0},.8,'el');sfx('giggle');burst(g.x,g.y,5,'bub');return}
 const i=roomAt(x,y);if(i>=0){useRoom(i);return}
 const[mx,my]=pos(0,rr(0)*.74);if(Math.hypot(x-mx-60,y-my+10)<135){tapAmmo();return}
 if(Math.hypot(x-CX,y-CY)<rr(Math.PI)){burst(x,y,7);sfx('rb');V.sh=1;tw(V,{sh:0},.8,'el');return}
 if(y>600){const near=SV.corals.findIndex(c=>Math.abs(CX+c[0]-x)<50);if(near>=0){const c=SV.corals[near];c[2]=c[2]>=3?1:c[2]+1}else{SV.corals.push([Math.round(x-CX),pick([0,1,2,3]),1]);if(SV.corals.length>12)SV.corals.shift()}sfx('coral');burst(x,660,6,'bub');save();return}
 sfx('bub');for(let k=0;k<6;k++)pt({x:x+R(-18,18),y,vy:R(-150,-60),vx:R(-30,30),g:-40,l:R(1.2,2.4),s:R(8,24)})}
let an=0;function tapAmmo(){const k=an++%3;V.m=1;V.mt=1.5;const[x,y]=mouth();if(k===0){sfx('giggle');V.wave=1;tw(V,{wave:0},1.6)}else if(k===1){sfx('jet');V.m=2;for(let i=0;i<22;i++)after(i*.03,()=>pt({x,y,vx:R(180,460),vy:R(-150,40),g:-60,l:R(.9,2),s:R(8,24)}))}else{sfx('boing');tw(V,{out:.1},.25,'o');tw(V,{out:1},.8,'el',.7);after(.7,()=>{sfx('hello');burst(x,y,10)})}}
function move(e){const p=ptr.get(e.pointerId);if(!p)return;p.x=e.clientX/S;p.y=e.clientY/S;if(p.c>=0&&Math.hypot(p.x-p.x0,p.y-p.y0)>40)p.drag=1}
function up(e){const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(!p||!p.drag||phase!=='play')return;const i=roomAt(p.x,p.y);if(i>=0){const q=sel.findIndex(s=>s.i===p.c);if(q>=0)sel.splice(q,1);useRoom(i,p.c)}}
cv.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',e=>ptr.delete(e.pointerId));
for(const t of['contextmenu','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});

/* ---------- 背景 ---------- */
function paintBG(){const[k,c]=cvs(cv.width,cv.height);c.scale(cv.width/VW,cv.height/H);c.fillStyle=lg(c,0,0,0,H,'#8fe3d8','#3fbcc2','#1d93ab','#146f92');c.fillRect(0,0,VW,H);
 c.save();c.globalAlpha=.13;for(let i=0;i<7;i++){const x=VW*(i+.3)/7;c.beginPath();c.moveTo(x-30,0);c.lineTo(x+50,0);c.lineTo(x-90+i*12,H);c.lineTo(x-260,H);c.fillStyle=lg(c,0,0,0,H*.9,'#fff','#ffffff00');c.fill()}c.restore();
 const hill=(y,a,f,col)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=VW+20;x+=20)c.lineTo(x,y+Math.sin(x*f+a)*26+Math.sin(x*f*2.3+a*2)*12);c.lineTo(VW+20,H);c.closePath();c.fillStyle=col;c.fill()};
 hill(520,1,.006,'#1f87a3');hill(575,3,.008,'#1a7796');hill(640,5,.005,'#f3d9a4');
 c.save();c.beginPath();c.rect(0,0,VW,H);c.clip();for(let i=0;i<900;i++){const x=R(VW),y=R(H),l=R(14,50);c.globalAlpha=R(.02,.07);c.strokeStyle=Math.random()<.6?'#fff':'#06506a';c.lineWidth=R(1,3.4);c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.45);c.stroke()}c.globalAlpha=.5;for(let i=0;i<120;i++){el(c,R(VW),R(655,H),R(1.5,4),R(1,2.6));c.fillStyle=pick(['#fff3d3','#d9b677','#ffc9b0']);c.fill()}c.restore();BG=k}
function size(){const w=innerWidth,h=innerHeight;let d=Math.min(2,devicePixelRatio||1);d=Math.min(d,Math.sqrt(3e6/(w*h)));cv.width=Math.round(w*d);cv.height=Math.round(h*d);S=h/H;VW=w/S;CX=VW/2-4;paintBG()}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,250));

/* ---------- 1コマ ---------- */
function drawShell(c){const sh=V.sh*.03;c.save();c.translate(CX,CY);c.rotate(sh);c.translate(-CX,-CY);
 c.beginPath();for(let s=0;s<=PI*2+.01;s+=.09)c.lineTo(...pos(s,rr(s)));c.closePath();
 if(V.glow>0){for(const q of[64,44,26]){c.save();c.globalAlpha=.22*V.glow*(.85+Math.sin(T*3)*.15);ink(c,0,'#fff3b0',q);c.restore()}}
 ink(c,lg(c,CX-250,CY-230,CX+200,CY+300,'#fff2d2','#ffcfa8','#f79f9b','#c78fd0'),'#6b3145',9);
 // すじ
 for(let s=0;s<PI*6;s+=.15){const o=rr(s),n=rr(s+PI*2);c.beginPath();const a=pos(s,o*.985),b=pos(s+.05,mix(o,n,.5)),d=pos(s,n*1.03);c.moveTo(...a);c.quadraticCurveTo(...b,...d);c.strokeStyle=(s/.15|0)%2?'#ffffff66':'#b75f6a44';c.lineWidth=clamp(o*.018,1,5);c.stroke()}
 rooms.forEach((r,i)=>{const p=roomC(i);if(p.k<.02)return;const Z=p.w/150;roomPath(c,i,-3);ink(c,'#6b3145');roomPath(c,i,3);ink(c,r.c>=0?CL[r.c].a:'#5f7f9c');c.save();roomPath(c,i,3);c.clip();
  const wall=(k,cut)=>{c.save();if(cut<1){el(c,p.x,p.y,p.w*1.1*cut+.1);c.clip()}c.translate(p.x+Math.sin(T*.5+i)*8,p.y+Math.cos(T*.4+i)*6);c.scale(.62*Z,.62*Z);c.fillStyle=pat(c,k);c.fillRect(-500,-500,1000,1000);c.restore()};
  if(r.c>=0)wall(r.c,1);else{c.fillStyle=rg(c,p.x,p.y,p.w*.9,'#9fc4d2','#53809c');c.fillRect(p.x-200,p.y-200,400,400);if(r.nc<0){c.globalAlpha=.55+Math.sin(T*3)*.15;c.setLineDash([9*Z,11*Z]);el(c,p.x,p.y,34*Z,34*Z);ink(c,0,'#fff',5*Z);c.setLineDash([]);c.beginPath();c.moveTo(p.x-15*Z,p.y);c.lineTo(p.x+15*Z,p.y);c.moveTo(p.x,p.y-15*Z);c.lineTo(p.x,p.y+15*Z);ink(c,0,'#fff',7*Z);c.globalAlpha=1}}
  if(r.nc>=0&&r.w<1)wall(r.nc,r.w);
  if(r.g||r.nc>=0){c.fillStyle=rg(c,p.x,p.y,p.w*.52,'#fff8dfee','#fff8dfaa','#fff8df00');c.fillRect(p.x-200,p.y-200,400,400)}
  c.restore();if(r.nc>=0&&r.w>=1&&r.c!==r.nc&&!r.g){r.c=r.nc}
  const want=phase==='play'&&sel.length||r.shine>0;roomPath(c,i,3);ink(c,0,want?'#ffe27a':'#ffffff55',want?7+Math.sin(T*6)*2.5:3)});
 // うずの みぞ
 c.beginPath();for(let s=0;s<PI*9;s+=.1)c.lineTo(...pos(s,rr(s+PI*2)));ink(c,0,'#6b3145',6);
 if(V.fill>0){const e=PI*7,a=e*(1-V.fill);c.lineCap='round';for(let s=e;s>a;s-=.12){const q=rr(s+PI*2);c.beginPath();c.moveTo(...pos(s,q));c.lineTo(...pos(s-.13,rr(s-.13+PI*2)));c.strokeStyle=`hsl(${(s*55+T*90)%360} 95% 76%)`;c.lineWidth=clamp(q*.13,5,17);c.stroke()}}
 c.restore()}
function drawGuest(c,g,x,y,s){c.save();c.translate(x,y-g.hop*26*s+Math.sin(T*1.8+g.ph)*4*s);c.rotate(g.rot);const k=s*(1+(g.sp==='fugu'?0:g.a*.25));c.scale(k*(G[g.sp].c===1?g.dir:1)*(1-g.hop*.08),k*(1+g.hop*.1));if(g.hue)c.scale(.8,.8);G[g.sp].d(c,T+g.ph,g.mt>0?g.m:0,g.a);if(g.hue){c.translate(0,g.sp==='kurage'?-46:g.sp==='tatsu'?-56:-42);c.rotate(Math.sin(T*3)*.1);const k=['#ff6f91','#ffd24a','#7fd6ff'][g.hue-1];for(const q of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(q*20,-16,q*19,0);c.quadraticCurveTo(q*20,14,0,0);ink(c,k,'#5b2f3f',3)}el(c,0,0,5);ink(c,'#fff','#5b2f3f',3)}c.restore()}
function drawP(c,p){const a=clamp(p.l/p.m*2,0,1);c.save();c.globalAlpha=a;c.translate(p.x,p.y);if(p.k==='ring'){el(c,0,0,p.s*(1.5-p.l));ink(c,0,p.c,6)}else if(p.k==='star'){c.rotate(p.r);starP(c,p.s,.5);ink(c,p.c,p.c,p.s*.35)}else if(p.k==='note'){c.rotate(Math.sin(p.r)*.3);c.scale(p.s/18,p.s/18);el(c,-4,10,8,6,-.3);ink(c,p.c);c.beginPath();c.moveTo(3,9);c.lineTo(3,-16);c.quadraticCurveTo(14,-12,13,-2);ink(c,0,p.c,4)}else{el(c,0,0,p.s);ink(c,'#ffffff2e','#ffffffcc',2.4);el(c,-p.s*.35,-p.s*.35,p.s*.2);ink(c,'#fff');if(p.k==='bubstar'){c.rotate(p.r*.4);starP(c,p.s*.5,.5);ink(c,'#ffe08a','#ffe08a',5)}}c.restore()}
function frame(dt){T+=dt;idle+=dt;bgm();
 for(let i=later.length;i--;)if((later[i].t-=dt)<=0)later.splice(i,1)[0].f();
 for(let i=TW.length;i--;){const q=TW[i];if((q.w-=dt)>0)continue;if(!q.fr){q.fr={};for(const k in q.to)q.fr[k]=q.o[k]}q.t+=dt;const u=Math.min(1,q.t/q.d);for(const k in q.to)q.o[k]=mix(q.fr[k],q.to[k],u>=1?1:q.e(u));if(u>=1){TW.splice(i,1);q.cb&&q.cb()}}
 if(V.mt>0)V.mt-=dt;rooms.forEach(r=>{if(r.shine>0)r.shine-=dt;if(r.g&&r.g.mt>0)r.g.mt-=dt});
 // 何度も ぬのを変えていても、全部の部屋に6秒そろっていれば光を始める
 settle=phase==='play'&&rooms.every(r=>r.g&&r.g.in>=1)?settle+dt:0;if(settle>6){settle=0;ready()}
 const c=cx;c.setTransform(1,0,0,1,0,0);c.drawImage(BG,0,0);c.setTransform(cv.width/VW,0,0,cv.height/H,0,0);
 // 部屋の ぬので 外の海も変わる（ほし＝上に星、しま＝しましまの海草、みずたま＝あわ）
 const nC=[0,1,2].map(k=>rooms.filter(r=>r.c===k).length);
 for(let i=0;i<nC[0]*4;i++){const x=(i*.377+.06)%1*VW,y=34+i*53%130;c.save();c.translate(x,y+Math.sin(T+i)*6);c.globalAlpha=.65+Math.sin(T*2+i)*.3;c.rotate(Math.sin(T*.6+i)*.3);starP(c,9+i%3*4,.5);ink(c,'#ffe9a3','#ffe9a3',5);c.restore()}
 for(let i=0;i<8;i++){const x=(i+.5)/8*VW+(i%2?24:-24),h=90+i*37%70,st=i<nC[1]*3;c.beginPath();c.moveTo(x,690);for(let k=1;k<=8;k++)c.lineTo(x+Math.sin(T*1.3+i+k*.5)*k*2.4,690-h*k/8);ink(c,0,st?'#8a3f22':'#0f6b5d',20);ink(c,0,st?'#fff1d6':'#36b28c',13);if(st){c.save();c.setLineDash([11,13]);c.lineCap='butt';c.lineWidth=13;c.strokeStyle='#ff8655';c.stroke();c.restore()}}
 if(nC[2]&&Math.random()<dt*nC[2]*2)pt({x:R(VW),y:680,vy:R(-90,-50),vx:R(-10,10),l:7,s:R(8,26)});
 for(const q of SV.corals){c.save();c.translate(CX+q[0],678);coralD(c,q[1],.55+q[2]*.25);c.restore()}
 // 外を泳ぐ子と、あかちゃん
 for(let i=out.length;i--;){const g=out[i];if(g.mt>0)g.mt-=dt;g.ph+=dt*.0;const tx=g.go?VW+200:CX+Math.cos(T*.22+g.ph*3)*(VW/2-90),ty=g.go?100:150+Math.sin(T*.35+g.ph*2)*80+(Math.abs(tx-CX)<300?-90:0),k=1-Math.exp(-dt*.9);g.dir=tx>g.x?1:-1;g.x+=clamp((tx-g.x)*k,-130*dt,130*dt);g.y+=(ty-g.y)*k;if(g.go&&g.x>VW+120){out.splice(i,1);continue}drawGuest(c,g,g.x,g.y,.72)}
 drawBabies(c,dt,0);
 const b0=A0-PI/2,amx=pos(0,rr(0)*.735);c.save();c.translate(...amx);c.rotate(b0+.02+Math.sin(T*1.1)*.03);c.translate(-8,-4);c.scale(1.02,1.02);ammo(c,T,0,V.out,V.wave);c.restore();
 drawShell(c);{const q=b0,u=70+(V.out-1)*130,f=[amx[0]+Math.cos(q)*u,amx[1]+Math.sin(q)*u-8];if(V.out>.5)face(c,f[0]+10,f[1]-2,2.3,V.mt>0?V.m:phase!=='play'?1:0,T,{d:15})}
 // 2人の部屋をむすぶ にじ
 for(let i=links.length;i--;){const q=links[i];q.t+=dt;if(q.t>2||!rooms[q.j]){links.splice(i,1);continue}const a=roomC(q.i),b=roomC(q.j),al=Math.sin(Math.min(1,q.t/2)*PI);c.save();c.globalAlpha=al*.9;['#ffe08a','#ff9fb4','#9be8d4'].forEach((k,n)=>{c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(CX+((a.x+b.x)/2-CX)*(1.5+n*.07),CY+((a.y+b.y)/2-CY)*(1.5+n*.07),b.x,b.y);ink(c,0,k,8)});c.restore()}
 rooms.forEach((r,i)=>{const g=r.g;if(!g)return;const p=roomC(i),z=p.w/150*1.28;if(g.in<1){const[x,y]=g.from,u=g.in;g.dir=p.x>x?1:-1;drawGuest(c,g,mix(x,p.x,u),mix(y,p.y,u)-Math.sin(u*PI)*50,mix(1.25,z,u))}else drawGuest(c,g,p.x,p.y+4,z)});
 for(let i=moti.length;i--;){const m=moti[i];m.t+=dt;if(m.t>m.l){moti.splice(i,1);continue}const u=Math.min(1,m.t/1.4),a=m.a+m.t*.7,e=EZ.o(u);c.save();c.globalAlpha=clamp((m.l-m.t)*1.5,0,1);c.translate(mix(m.x,m.x+Math.cos(a)*m.r,e),mix(m.y,m.y+Math.sin(a)*m.r*.7,e)-m.t*8);motif(c,m.c,T+m.a,m.s*Math.min(1,m.t*3));c.restore()}
 drawBabies(c,dt,1);
 if(phase!=='light'){for(let i=0;i<3;i++){const p=clothP(i),on=sel.some(q=>q.i===i),dr=[...ptr.values()].find(q=>q.drag&&q.c===i);c.save();c.globalAlpha=1-V.glow;el(c,p.x,p.y+62,54,9);ink(c,'#06506a44');if(on){el(c,p.x,p.y,84,76);ink(c,'#fff6cfcc','#ffe27a',6)}c.translate(dr?dr.x:p.x,dr?dr.y:p.y+(on?-6+Math.sin(T*6)*5:0));c.scale(1.18,1.18);roll(c,i,T,on);c.restore()}}
 // あかちゃんの絵の目標。まだの子は影
 for(let i=0;i<4;i++){const p=slotP(i),b=babies[i];c.save();c.translate(p.x,p.y);el(c,0,0,48);ink(c,b?'#fff6df':'#0b5b74aa',b?'#ffb98a':i===babies.length?'#ffe27a':'#ffffff55',i===babies.length?5+Math.sin(T*3)*1.5:4);c.scale(.66,.66);if(b)BABY[i](c,T,1);else{c.globalAlpha=.6;c.drawImage(SHADE[i],-86,-86,172,172)}c.restore()}
 for(let i=P.length;i--;){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;drawP(c,p)}
 if(phase==='light'){for(const p of ptr.values()){p.t+=dt;if(p.t>.24){p.t=0;orb(p)}}
  if(idle>2.5||got<1)for(const[q,k]of[[-330,0],[330,1],[-250,2],[260,3]]){const u=(T*.8+k*.25)%1;c.save();c.globalAlpha=.95;c.translate(CX+q,k<2?CY-40:CY+230);el(c,-6,-44,16+u*40);c.globalAlpha=1-u;ink(c,0,COL[k],8);c.globalAlpha=1;hand(c,.82-Math.sin(u*PI)*.08);c.restore()}}
 for(let i=orbs.length;i--;){const o=orbs[i];o.t+=dt*1.5;const u=EZ.io(Math.min(1,o.t)),x=mix(o.x,CX,u)+Math.sin(u*PI)*o.a,y=mix(o.y,CY,u)-Math.sin(u*PI)*Math.abs(o.a);c.save();c.globalAlpha=.3;el(c,x,y,32);ink(c,o.rb?`hsl(${T*300%360} 90% 75%)`:o.c);c.globalAlpha=1;starP(c,15,.55,5,T*4,x,y);ink(c,'#fff',o.rb?`hsl(${T*300%360} 90% 75%)`:o.c,7);c.restore();if(o.t>=1){orbs.splice(i,1);if(phase==='light'){got++;tw(V,{fill:got/NEED},.3);if(got>=NEED)grow()}}}
 // 手の絵：何もさわらない時だけ、次にすることを見せる
 if(phase==='play'&&idle>((SV.tut||0)<2?1.2:6)&&!out.busy){const e=rooms.findIndex(r=>!r.g&&r.nc<0),t=(T*.42)%1;if(e>=0){const a=clothP(nextCl%3),b=roomC(e);let p=sel.length?[b.x,b.y]:t<.42?[a.x,a.y]:t>.62?[b.x,b.y]:[mix(a.x,b.x,EZ.io((t-.42)/.2)),mix(a.y,b.y,EZ.io((t-.42)/.2))];const tap=sel.length?Math.abs(Math.sin(T*3)):t<.42?Math.sin(t/.42*PI):t>.62?Math.sin((t-.62)/.38*PI):0;c.save();c.translate(p[0]+8,p[1]+66-tap*16);el(c,-22,-54,14+tap*24);c.globalAlpha=.8*tap;ink(c,0,'#ffe27a',7);c.globalAlpha=1;hand(c,1.15-tap*.1);c.restore()}}
}
function drawBabies(c,dt,fr){babies.forEach(b=>{if((b.show>0?1:0)!==fr)return;if(b.show>0)b.show-=dt;if(b.mt>0)b.mt-=dt;const a=T*.28+b.ph*1.6,tx=b.show>0?CX+60:CX+Math.cos(a)*(VW/2-70),ty=b.show>0?CY-10:(Math.cos(a)<-.1&&Math.cos(a)>-.85?610:420)+Math.sin(a*1.7)*(b.show>0?0:46),k=1-Math.exp(-dt*(b.show>0?2.4:.8));b.dir=Math.abs(tx-b.x)>4?(tx>b.x?1:-1):b.dir;b.x+=(tx-b.x)*k+(b.x0||0)*dt*3;b.x0=(b.x0||0)*Math.exp(-dt*3);b.y+=(ty-b.y)*k;const s=(b.show>0?1.9:1.02)*b.fr;b.ss=mix(b.ss||0,s,1-Math.exp(-dt*5));c.save();c.translate(b.x,b.y+Math.sin(T*2+b.ph)*5);c.rotate(b.jet*PI*2*b.dir);c.scale(b.ss*b.dir,b.ss);BABY[b.i%4](c,T+b.ph,b.mt>0?b.m:0);c.restore()})}

/* ---------- おうちのひとの せってい ---------- */
const sync=()=>document.querySelectorAll('#set [data-k]').forEach(b=>b.classList.toggle('on',SV[b.dataset.k])),sO=v=>{$('#set').classList.toggle('on',v);rs=0;$('#sReset').textContent='さいしょから あそぶ';sync()};let gt,rs=0;
const gear=$('#gear');gear.onpointerdown=()=>{gear.classList.add('p');gt=setTimeout(()=>{gt=0;gear.classList.remove('p');sO(true)},700)};gear.onpointerup=gear.onpointerleave=()=>{gear.classList.remove('p');if(gt){clearTimeout(gt);gt=0;$('#tip').classList.add('on');setTimeout(()=>$('#tip').classList.remove('on'),1600)}};
document.querySelectorAll('#set [data-k]').forEach(b=>b.onclick=()=>{SV[b.dataset.k]=!SV[b.dataset.k];vol();save();sync()});$('#sX').onclick=()=>sO(false);
$('#sReset').onclick=()=>{if(!rs){rs=1;$('#sReset').textContent='もういちど おすと さいしょから';return}const o={bgm:SV.bgm,se:SV.se};SV=Object.assign(SV0(),o);TW.length=later.length=orbs.length=moti.length=links.length=0;Object.assign(V,{fill:0,glow:0,out:1,wave:0,sh:0});phase='play';sel=[];nextCl=0;load();save();sO(false)};
{const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f)$('#sFull').style.display='none';$('#sFull').onclick=()=>{try{const r=f.call(d);r&&r.catch&&r.catch(()=>{})}catch(e){}}}
if(!/\/games\//.test(location.pathname))document.querySelectorAll('.lk').forEach(a=>a.style.display='none');// 一覧の外（試し遊びのページ）では、もどる先がないので出さない

size();load();let last=0;requestAnimationFrame(function f(t){requestAnimationFrame(f);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!document.hidden)frame(dt)});
after(.1,ready);
