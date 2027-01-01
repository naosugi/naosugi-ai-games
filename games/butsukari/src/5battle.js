// ===== 対戦 =====
let B=null,run=false,last=0,acc=0,bits=[],nums=[],heavy=[],shake=0,slow=0,flash=0,cam=null,lead=0,endT=0,time=0,hitN=0,Q=null;const cv=$('cv');
// q: me・foe={n,car,sp,h(前の試合の傷)}, stage, two(2人), demo(タイトルの後ろ), mate(仲間の試合), pip[自分側,相手側]
function start(q){if(!q.demo)wake();Q=q;mute=!!q.demo;const f=q.foe,prep=(x,l)=>x.car.map((p,i)=>({...p,lv:l?lvl(pid(p)):0,h:x.h?x.h[i]:1}));
 // 出発の間かくを少しだけ変える。同じ車・同じ相手でも、まったく同じ試合のくり返しにしないため
 B=new Battle(prep(q.me,q.lv),prep(f),q.me.sp,f.sp,19.2+Math.random()*1.6,q.stage||'desk');if(!q.demo&&S.rec){S.rec.b++}
 if(!q.demo){show('fight','none');$('fight').style.display='block';bgm(q.final?'final':'fight')}$('fight').style.display='block';$('fight').className=(q.two?'two':'')+(q.demo?' demo':'');
 $('me').textContent=q.me.n||'自分';$('en').textContent=f.n;$('p0').textContent=q.pip?q.pip[0]:'';$('p1').textContent=q.pip?q.pip[1]:'';$('sp2').hidden=!q.two;
 bits=[];nums=[];cam=null;shake=slow=flash=acc=endT=0;hitN=0;lead=q.demo?.3:1.3;run=true;tele(!q.demo&&q.stage&&q.stage!=='desk'?STAGES[q.stage].n+'：'+STAGES[q.stage].d:'',2200);btn();SE.sp();last=performance.now();cancelAnimationFrame(start.id);start.id=requestAnimationFrame(loop)}
function stop(){run=false;mute=false;cancelAnimationFrame(start.id);$('fight').style.display='none';$('res').classList.remove('show')}
function demo(){const a=FOES[1+Math.random()*(FOES.length-1)|0],b=FOES[1+Math.random()*(FOES.length-1)|0];start({me:a,foe:b,demo:true,stage:['desk','bowl','hill'][Math.random()*3|0]})}
$('quit').onclick=()=>{SE.tap();stop();M.quit()};
let tT;const tele=(t,ms=1300)=>{clearTimeout(tT);$('tele').innerHTML=t?`<span>${t}</span>`:'';if(t)tT=setTimeout(()=>$('tele').innerHTML='',ms)};
function btn(){btn1(0,$('spGo'));if(Q.two)btn1(1,$('sp2'))}
function btn1(i,b){const c=B.cars[i],ok=B.canUse(c)&&lead<=0&&!B.over;b.disabled=!ok;const t=c.used?'使用ずみ':SPECIALS[c.sp].n,d=c.used?'':(lead<=0&&!ok&&!B.over?'使える部品がありません':'1回だけ')+(Q.two?`　${i+1}P`:'');if(b.dataset.k!==t+d){b.dataset.k=t+d;b.innerHTML=`${t}<small>${d}</small>`}}
[['spGo',0],['sp2',1]].forEach(([id,i])=>{const go=()=>{if(B&&!Q.demo&&lead<=0&&B.special(B.cars[i]))btn()};$(id).addEventListener('pointerdown',go);$(id).onclick=e=>{if(e.detail===0)go()}});
const spark=(x,y,n,c,v,sz=.12)=>{for(let i=0;i<n&&bits.length<260;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+v*.3,l:.3+Math.random()*.5,c,s:sz*(.5+Math.random()),r:Math.random()*6})}};
function events(){for(const e of B.ev){
 if(e.k==='fire'){if(e.t==='G'||e.t==='M')SE['fire'+e.t]();else if(e.t==='J')SE.jet();else if(e.t==='L')SE.toot();else if(e.t!=='P')SE.put();if(e.t==='L')nums.push({x:e.x,y:e.y+.8,txt:'プップー♪',l:1.3,c:0});if(e.t==='Q')nums.push({x:e.x,y:e.y+1.5,txt:'そーれ',l:1,c:0});spark(e.x,e.y,5,'#fff',3,.16)}
 if(e.k==='boom'){SE.boom();spark(e.x,e.y,e.big?22:10,'#f7c52b',e.big?7:5,.22);spark(e.x,e.y,8,'#5b6166',3,.3);if(e.big)shake=Math.max(shake,.25)}
 if(e.k==='block'){SE.block();spark(e.x,e.y,8,'#5fe0ee',4)}
 if(e.k==='shatter'){SE.shatter();spark(e.x,e.y,34,'#a8f1f7',8,.2);tele('バリアが割れた！')}
 if(e.k==='crash'&&B.t-hitN>.12){hitN=B.t;const v=Math.min(1,e.J/45);SE.crash(v);spark(e.x,e.y,6+24*v,'#fff3b0',5+7*v,.14);shake=Math.max(shake,.15+.55*v);if(v>.35&&S.fx){slow=.28+.3*v;flash=v*.5}}
 if(e.k==='break'){SE.brk();spark(e.x,e.y,16,COL[e.p.car.id][0],7,.26);spark(e.x,e.y,8,INK,5,.18)}
 if(e.k==='dmg'&&e.d>=(e.p.t==='C'?4:11)){const o=nums.find(n=>n.p===e.p&&n.l>.75);if(o){o.d+=e.d;o.l=1}else nums.push({x:e.x,y:e.y+(e.p.t==='C'?1.1:.3),d:e.d,l:1,p:e.p,c:e.p.car.id,core:e.p.t==='C'})}
 if(e.k==='punch'){SE.punch();spark(e.x,e.y,14,'#fff',7,.2);shake=Math.max(shake,.35);nums.push({x:e.x,y:e.y+.6,txt:'ポカッ！',l:1.1,c:0})}
 if(e.k==='pico'){SE.pico();spark(e.x,e.y,8,'#f7c52b',5);nums.push({x:e.x,y:e.y+.6,txt:'ピコッ',l:.9,c:0})}
 if(e.k==='tarai'){SE.tarai();spark(e.x,e.y,12,'#f3d98a',6,.18);shake=Math.max(shake,.3);nums.push({x:e.x,y:e.y+1.9,txt:'カーン！',l:1.2,c:0})}
 if(e.k==='bark'){SE.bark();tele('犬が起きた！ ワンワン！')}
 if(e.k==='boing'){SE.boing();spark(e.x,.2,8,'#e2492a',5)}
 if(e.k==='drop'){SE.thud();spark(e.x,e.y,12,'#8d979d',5,.2);shake=Math.max(shake,.4);heavy.push({x:e.x,y:e.y,l:.9})}
 if(e.k==='wind'){SE.wind();if(!Q.demo)tele(e.d>0?'風 →→→':'←←← 風')}
 if(e.k==='snap')SE.snap();
 if(e.k==='ping'){SE.reflect();spark(e.x,e.y,10,'#fff',7);tele('弾をはね返した！')}
 if(e.k==='emp'){SE.emp();spark(e.x,e.y,30,'#f7e23c',8,.16);tele('電磁パルス！装置が止まった')}
 if(e.k==='hook'){SE.hook();spark(e.x,e.y,8,'#d5dbde',5);tele('もりが刺さった！')}
 if(e.k==='splat'){SE.splat();spark(e.x,e.y+.1,10,'#8d5fc2',4,.2)}
 if(e.k==='blast'){SE.boom();SE.crash(1);if(e.tint)spark(e.x,e.y,40,e.tint,13,.28);spark(e.x,e.y,e.small?20:46,'#f7c52b',e.small?7:11,.3);spark(e.x,e.y,20,'#5b6166',6,.4);shake=Math.max(shake,e.small?.4:.7);if(S.fx){flash=.45;slow=Math.max(slow,.3)}tele(e.small?'爆発装甲が受け止めた！':'樽が大爆発！')}
 if(e.k==='back'){const[a,b]=e.st.map(x=>x==='ok');if(e.st.includes('one'))SE.spin();
  tele(a&&b?'いったん下がって、もう一度！':b?(Q.two?Q.foe.n+'が助走をつける！':'まずい！相手だけ助走をつけてくる'):a?(Q.two?Q.me.n+'が助走をつける！':'チャンス！相手は下がれない'):'どちらも下がれない…')}
 if(e.k==='tilt')tele(e.early?'動けないなら、机が傾く！':'机が傾いてきた！');
 if(e.k==='sp'){SE.sp();tele(`${e.car.id?Q.foe.n:Q.me.n||'自分'}の${SPECIALS[e.car.sp].n}！`)}
 if(e.k==='end'){endT=1.7;if(S.fx)slow=.9;if(B.over.why==='fall')tele('机から落ちた！',1700);if(B.over.why==='core'){shake=.8;B.cars.forEach(c=>{if(!c.core.alive){const q=c.core.lastXY||{x:0,y:1};spark(q.x,q.y,50,'#f7c52b',10,.3)}});SE.boom()}}
 }B.ev=[]}
function loop(n){if(!run)return;let dt=Math.min(.05,(n-last)/1000);last=n;time+=dt;
 if(lead>0)lead-=dt;else{if(slow>0){slow-=dt;dt*=.3}acc+=dt;while(acc>=H){acc-=H;for(const c of B.cars)if(c.core.alive)c.core.lastXY=B.xy(c.core);B.step([!!Q.demo,!Q.two])}}
 for(const b of bits){b.l-=dt;b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<.06){b.y=.06;b.vy*=-.4;b.vx*=.7}}bits=bits.filter(b=>b.l>0);for(const m of nums){m.l-=dt*1.1;m.y+=dt*1.3}nums=nums.filter(m=>m.l>0);for(const o of heavy)o.l-=dt;heavy=heavy.filter(o=>o.l>0);
 shake=Math.max(0,shake-dt*1.6);flash=Math.max(0,flash-dt*2);events();render();btn();
 if(endT>0){endT-=Math.min(.05,dt*(slow>0?2:1));if(endT<=0){if(Q.demo)demo();else result();return}}start.id=requestAnimationFrame(loop)}
let VW,VH,G;function size(){if(!run)return;const r=fit(cv);G=r[0];VW=r[1];VH=r[2]}
function render(){if(!cam)size();const g=G;let a=1e9,b=-1e9,hi=3;for(const c of B.cars)for(const p of c.parts)if(p.alive&&!p.loose&&p.b){const q=B.at(p);a=Math.min(a,q.x);b=Math.max(b,q.x);hi=Math.max(hi,q.y)}
 for(const c of B.cars)if(!c.core.alive&&c.core.lastXY){a=Math.min(a,c.core.lastXY.x);b=Math.max(b,c.core.lastXY.x)}
 if(B.stage==='bowl')hi-=.8;const wide=Math.max(11,b-a+3.4),z=Math.min(VW/wide,VH*.5/(hi+1.5),75),cx=(a+b)/2;if(!cam)cam={x:cx,z};const k=.09;cam.x+=(cx-cam.x)*k;cam.z+=(z-cam.z)*k;
 const Z=cam.z,gy=VH*(Q.demo?(VH>VW?.5:.8):VH>VW?.62:.72),sh=S.fx?shake:0;
 g.fillStyle='#b9d5cd';g.fillRect(0,0,VW,VH);
 // 奥：カッターマットの方眼と、立てかけた鉛筆
 g.save();const px=-cam.x*Z*.35,gs=Math.max(24,Z*1.6);g.strokeStyle='#a5c6bc';g.lineWidth=1;g.beginPath();for(let x=((px+VW/2)%gs+gs)%gs;x<VW;x+=gs){g.moveTo(x,0);g.lineTo(x,gy)}for(let y=gy%gs;y<gy;y+=gs){g.moveTo(0,y);g.lineTo(VW,y)}g.stroke();
 for(const[x,c,h]of[[-9,'#8fb8ac',9],[-7.6,'#9cc1b6',7],[8,'#8fb8ac',8],[9.5,'#9cc1b6',10]]){const X=VW/2+px+x*Z*.8,W=Z*.7,Y=gy-h*Z*.55;g.fillStyle=c;g.beginPath();g.moveTo(X-W/2,gy);g.lineTo(X-W/2,Y+W);g.lineTo(X,Y);g.lineTo(X+W/2,Y+W);g.lineTo(X+W/2,gy);g.fill()}g.restore();
 // 地面：定規と机
 g.save();g.translate((Math.random()-.5)*sh*22,(Math.random()-.5)*sh*22);
 const sx=x=>VW/2+(x-cam.x)*Z,gp=B.gp.map(([x,y])=>[Math.max(-30,Math.min(VW+30,sx(x))),gy-y*Z]),edge=B.stage==='edge',L=edge?sx(-17.5):-30,Rr=edge?sx(17.5):VW+30;
 if(edge){g.fillStyle='#5b7d76';g.fillRect(-30,gy,VW+60,VH)}
 const topo=(d)=>{g.beginPath();g.moveTo(L,VH+30);gp.forEach(([x,y],i)=>g.lineTo(edge?sx(B.gp[i][0]):x,y+d));g.lineTo(Rr,VH+30);g.closePath()};
 topo(0);g.fillStyle='#c98f55';g.fill();g.save();g.clip();g.fillStyle='#b67d45';for(let i=0;i<7;i++)g.fillRect(-30,gy+Z*1.3+i*i*7+14,VW+60,2);
 g.lineJoin='round';const line=(w,c)=>{g.beginPath();gp.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](edge?sx(B.gp[i][0]):x,y));g.lineWidth=w;g.strokeStyle=c;g.stroke()};
 if(B.stage==='hill'){line(Z*2.2,'#f0dc9c');g.beginPath();g.moveTo(sx(-3.4),gy);g.lineTo(sx(-1.2),gy-.6*Z);g.lineTo(sx(1.2),gy-.6*Z);g.lineTo(sx(3.4),gy);g.closePath();g.fillStyle='#fdfaf0';g.fill();g.fillStyle='#2b6fc4';g.fillRect(sx(-.9),gy-.6*Z,1.8*Z,.6*Z)}else line(Z*2.2,B.stage==='slip'?'#a9dcea':'#f0dc9c');
 if(B.stage==='slip'){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;for(let i=-24;i<24;i+=3){g.beginPath();g.moveTo(sx(i),gy+Z*.8);g.lineTo(sx(i+.8),gy+Z*.25);g.stroke()}}
 line(4,INK);g.restore();g.fillStyle=INK;g.font=`700 ${Math.max(10,Z*.34)}px sans-serif`;g.textAlign='center';
 if(B.stage!=='slip')for(let i=Math.floor(cam.x-VW/Z);i<cam.x+VW/Z;i++){if(edge&&Math.abs(i)>17||B.stage==='hill'&&Math.abs(i)<4)continue;const X=sx(i),y=gy-B.gy(i)*Z;g.fillRect(X-1,y,2,Z*(i%5?.25:.45));if(i%5===0&&Z>14)g.fillText(i+25,X,y+Z*.85)}
 if(edge)for(const k of[-1,1]){const X=sx(k*17.5);for(let i=0;i<4;i++){g.fillStyle=i%2?INK:'#f7c52b';g.fillRect(X-(k>0?(i+1)*Z*.3:-i*Z*.3),gy,Z*.3,Z*.22)}}
 g.translate(VW/2-cam.x*Z,gy);g.scale(Z,-Z);
 for(const o of B.oil){g.beginPath();g.ellipse(o.x,B.gy(o.x)+.03,1.5,.12,0,0,TAU);g.fillStyle=o.glue?`rgba(150,200,70,${Math.min(.95,o.life)})`:`rgba(98,58,150,${Math.min(.9,o.life)})`;g.fill()}
 if(B.stage==='spring')for(const x of[-4.5,4.5]){g.fillStyle='#e2492a';g.strokeStyle=INK;g.lineWidth=.06;g.beginPath();g.roundRect(x-.8,.02,1.6,.16,.06);g.fill();g.stroke()}
 if(B.stage==='fan'&&B.wind){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.07;for(let i=0;i<9;i++){const x=cam.x-VW/Z/2+((time*9*B.wind+i*5.3)%(VW/Z)+VW/Z)%(VW/Z),y=1+(i*1.7)%6;g.beginPath();g.moveTo(x,y);g.lineTo(x+1.6,y);g.stroke()}}
 for(const o of B.drops){const k=1-o.t/1.2,y=B.gy(o.x);g.fillStyle=`rgba(179,20,42,${.25+.5*k})`;g.beginPath();g.ellipse(o.x,y+.04,.3+.65*k,.13,0,0,TAU);g.fill();if(k>.6)weightAt(g,o.x,y+.5+(1-k)*22)}
 for(const o of heavy){g.globalAlpha=Math.min(1,o.l*3);weightAt(g,o.x,o.y+.45);g.globalAlpha=1}
 for(const t of B.ties)if(t.a.b&&t.b.b){const a=B.at(t.a),b=B.at(t.b);joint(g,'r',a.x,a.y,b.x,b.y)}
 for(const c of B.cars){for(const p of c.parts){if(!p.alive||!p.b)continue;const q=B.at(p),skid=p.t==='T'&&!p.loose&&B.back>0&&c.stuck==='one'&&c.stuckT>0;if(skid&&Math.random()<.5)bits.push({x:q.x+c.f*.3,y:.2,vx:c.f*(2+Math.random()*3),vy:2+Math.random()*2,l:.6,c:Math.random()<.5?'#fff':'#c9cdca',s:.4,r:0});p.kick=Math.max(0,(p.kick||0)-.06);g.save();g.translate(q.x,q.y);g.rotate(p.b.getAngle()+(skid?time*c.f*22:0));g.scale(c.f,-1);if(p.loose&&!p.shot)g.globalAlpha=Math.min(1,p.gone);if(p.t==='T'&&!p.loose&&B.t>0&&Math.random()<.1&&p.g2)bits.push({x:q.x-c.f*.4,y:B.gy(q.x)+.1,vx:-c.f*2,vy:1,l:.3,c:'#fff8e0',s:.14,r:0});part(g,p,{woke:p.woke,jet:c.jet>0,team:c.id,hp:p.hp/p.max,time,kick:p.kick,off:p.en<=0||c.emp>0,empty:p.ammo<=0});g.restore()}
  for(const l of c.links)if(l.st==='on'&&l.j!=='w'){const a=B.at(c.parts[l.a]),b=B.at(c.parts[l.b]);joint(g,l.j,a.x,a.y,b.x,b.y)}
  for(const l of c.links)if(l.st==='off'&&c.parts[l.b].b&&c.parts[l.a].b){const a=B.at(c.parts[l.a]),b=B.at(c.parts[l.b]);g.strokeStyle='rgba(216,36,47,.6)';g.lineWidth=.08;g.setLineDash([.2,.2]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([])}
  const ring=(q,r,e,o)=>{g.beginPath();g.arc(q.x,q.y,r,0,TAU);g.fillStyle=`rgba(80,215,235,${.1+.14*e})`;g.fill();g.strokeStyle=`rgba(20,140,165,${.35+.55*e})`;g.lineWidth=o;g.stroke()};
  for(const p of c.parts)if(p.t==='S'&&p.alive&&!p.loose&&p.en>0&&!(c.emp>0))ring(B.at(p),p.q.r||2.7,Math.max(0,p.en/(p.q.en||SHE)),.09);if(c.full>0&&c.core.alive)ring(B.at(c.core),3.4+Math.sin(time*18)*.06,1,.2);
  if(c.emp>0&&c.core.alive&&Math.random()<.5){const l=c.parts.filter(p=>p.alive&&!p.loose&&p.b),q=B.at(l[Math.random()*l.length|0]);bits.push({x:q.x+Math.random()-.5,y:q.y+Math.random()-.5,vx:0,vy:4,l:.2,c:'#f7e23c',s:.24,r:1})}
  if(c.boost>0&&c.core.alive){const q=B.at(c.core);for(let i=0;i<3;i++)bits.push({x:q.x-c.f*1,y:q.y+(Math.random()-.5)*.6,vx:-c.f*(8+Math.random()*6),vy:1,l:.25,c:i?'#f7c52b':'#fff',s:.35,r:0})}}
 for(const s of B.shots){g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.vy,s.vx));if(s.look==='senbei'){g.beginPath();g.arc(0,0,.24,0,TAU);g.fillStyle='#c98f4a';g.fill();g.strokeStyle=INK;g.lineWidth=.05;g.stroke();g.fillStyle=INK;g.fillRect(-.1,-.2,.2,.24)}else if(s.t==='Q'){g.rotate(-Math.atan2(s.vy,s.vx));g.beginPath();g.moveTo(-.6,.25);g.lineTo(.6,.25);g.lineTo(.45,-.3);g.lineTo(-.45,-.3);g.closePath();g.fillStyle='#e2b642';g.fill();g.strokeStyle=INK;g.lineWidth=.07;g.stroke();g.beginPath();g.ellipse(0,.25,.6,.12,0,0,TAU);g.fillStyle='#f3d98a';g.fill();g.stroke()}else if(s.t==='G'){const z=s.d>25?1.7:s.d<9?.65:1;g.scale(z,z);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-1.1,-.1,1,.2);g.beginPath();g.arc(0,0,.24,0,TAU);g.fillStyle=INK;g.fill()}else if(s.t==='O'){g.beginPath();g.arc(0,0,.26,0,TAU);g.fillStyle=s.look?'#a6cf4f':'#8d5fc2';g.fill()}else if(s.t==='Y'){g.fillStyle='#d5dbde';g.strokeStyle=INK;g.lineWidth=.06;g.fillRect(-.7,-.05,.8,.1);g.beginPath();g.moveTo(0,-.2);g.lineTo(.4,0);g.lineTo(0,.2);g.closePath();g.fill();g.stroke()}else{const z=s.d>40?2:s.d>25?1.4:s.d<9?.7:1;g.scale(z,z);g.fillStyle=s.tint||'#f6f1e2';g.strokeStyle=INK;g.lineWidth=.07;g.beginPath();g.roundRect(-.45,-.17,.8,.34,.15);g.fill();g.stroke();g.fillStyle=COL[s.car.id][0];g.fillRect(-.1,-.15,.18,.3);if(Math.random()<.6)bits.push({x:s.x,y:s.y,vx:-s.vx*.2,vy:-s.vy*.2,l:.35,c:'#fff',s:.26,r:0})}g.restore()}
 for(const b of bits){g.save();g.translate(b.x,b.y);g.rotate(b.r+b.l*5);g.globalAlpha=Math.min(1,b.l*4);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s/2,b.s,b.s);g.restore()}
 g.restore();
 g.textAlign='center';for(const m of nums){const x=VW/2+(m.x-cam.x)*Z,y=gy-m.y*Z,z=m.txt?19:m.core?Math.min(36,18+m.d*.4):Math.min(19,12+m.d*.12);g.globalAlpha=Math.min(1,m.l*2);g.font=`800 ${z}px sans-serif`;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#fff';g.strokeText(m.txt||Math.round(m.d),x,y);g.fillStyle=m.core?'#b3142a':INK;g.fillText(m.txt||Math.round(m.d),x,y)}g.globalAlpha=1;
 for(const c of B.cars)if(c.stuckT>0&&c.core.alive&&!B.over){const q=B.at(c.core),t={one:'うまく下がれない！',none:'動けない！',flip:'ひっくり返った！'}[c.stuck];if(!t)continue;g.font='800 15px sans-serif';const w=g.measureText(t).width+16,x=Math.max(w/2+4,Math.min(VW-w/2-4,VW/2+(q.x-cam.x)*Z-c.f*w*.25)),y=gy-(q.y+1.6)*Z-(c.id?32:0);g.fillStyle=COL[c.id][2];g.beginPath();g.roundRect(x-w/2,y-19,w,27,6);g.fill();g.fillStyle='#fff';g.fillText(t,x,y)}
 if(flash>0&&S.fx){g.fillStyle=`rgba(255,250,225,${flash})`;g.fillRect(0,0,VW,VH)}
 if(lead>0&&!Q.demo){g.font='800 40px "Hiragino Maru Gothic ProN",sans-serif';g.lineWidth=9;g.strokeStyle='#fff';g.fillStyle=INK;const t=lead>.45?'よーい':'ゴー！';g.strokeText(t,VW/2,gy-VH*.28);g.fillText(t,VW/2,gy-VH*.28)}if(Q.demo)return;
 $('h0').style.width=B.cars[0].core.hp/B.cars[0].core.max*100+'%';$('h1').style.width=B.cars[1].core.hp/B.cars[1].core.max*100+'%';$('clock').textContent=Math.max(0,Math.ceil(LIMIT-B.t))}
function weightAt(g,x,y){g.save();g.translate(x,y);g.beginPath();g.moveTo(-.55,-.45);g.lineTo(.55,-.45);g.lineTo(.4,.3);g.lineTo(-.4,.3);g.closePath();g.fillStyle='#4b545b';g.fill();g.strokeStyle=INK;g.lineWidth=.07;g.stroke();g.beginPath();g.arc(0,.42,.14,0,TAU);g.fillStyle='#8d979d';g.fill();g.stroke();g.restore()}
