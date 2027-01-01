// ===== ガチャ =====
// 珍しい部品ほど「強い」のではなく「変わっている」。強い部品を引いた人が勝つだけのゲームにしないため
const RN=['ふつう','めずらしい','へんてこ','ネタ'],RC=['#c23a1e','#2b6fc4','#7a4bb0','#a8741a'];let GA={st:'idle',t:0},gRaf=0,gLast=0,gBits=[];
const wt=t=>[10,7,5,5][STAT[t].rare||0]*(got(t)===0?2.5:got(t)>=6?.4:1);
function odds(){const nw=POOL.filter(t=>!got(t)),l=S.dry>=2&&nw.length?nw:POOL,s=l.reduce((a,t)=>a+wt(t),0);return l.map(t=>[t,wt(t)/s])}
function pull(){if(GA.st==='spin'||S.coins<COST)return;S.coins-=COST;let x=Math.random(),t;for(const[k,o]of odds()){t=k;if((x-=o)<0)break}
 const n=got(t),isNew=!n,back=n>=6?50:0;if(!back)S.got[t]=n+1;S.coins+=back;S.dry=isNew?0:S.dry+1;if(S.rec)S.rec.p++;save(); // 引いた時点で保存（途中で閉じても消えない）
 GA={st:'spin',t:0,p:t,isNew,back,n:got(t),c:RC[STAT[t].rare||0]};gBits=[];SE.ratch();gText()}
function gText(){const d=GA.st==='done',spin=GA.st==='spin',b=$('gG'),left=POOL.some(t=>!got(t));$('gm').textContent=`${S.coins-(spin?GA.back:0)}コイン`;b.disabled=spin||S.coins<COST;b.textContent=S.coins<COST&&!spin?'コインが足りません':d?`もう1回（${COST}）`:`回す（${COST}コイン）`;$('gU').hidden=!d||GA.n>3;
 if(d){const p=STAT[GA.p];$('gt').innerHTML=`<i style="background:${GA.c}">${GA.isNew?'はじめて！ ':''}${RN[p.rare||0]}</i><h2>${p.n}</h2>${GA.back?`もう十分あるので、${GA.back}コインになりました`:GA.n>3?`強化！ ★${GA.n-3}（耐久+${(GA.n-3)*10}%）`:p.d+(GA.isNew?'':`（${GA.n}個め）`)}`}
 else $('gt').innerHTML=spin?'<br>何が出るかな？（押すと飛ばせます）':`コインは対戦でもらえます。負けても40コイン。<br>${left?(S.dry>=2?'次は、持っていない部品が必ず出ます':'おそくとも3回に1回は、新しい部品が出ます'):'全種類そろいました！'}`}
function openGacha(){GA={st:'idle',t:0};$('gacha').classList.add('show');gText();gLast=performance.now();cancelAnimationFrame(gRaf);gRaf=requestAnimationFrame(gLoop)}
let gBack=()=>{};const toGacha=f=>{gBack=f||(()=>draw());SE.tap();openGacha()};$('gB').onclick=()=>toGacha();$('gX').onclick=()=>{$('gacha').classList.remove('show');cancelAnimationFrame(gRaf);SE.tap();gBack()};$('gG').onclick=pull;
$('gc').addEventListener('pointerdown',()=>{if(GA.st==='spin'&&GA.t>.15)GA.t=Math.max(GA.t,1.45)});
$('gU').onclick=()=>{const id=GA.p;$('gacha').classList.remove('show');cancelAnimationFrame(gRaf);if(scr!=='garage')storyGarage();cat=0;sel={t:id};note=`${STAT[id].n}を選びました。「＋」のマスに置いてください`;SE.tap();draw();const b=document.querySelector(`#tray [data-t=${id}]`),t=$('tray');if(b)t.scrollLeft=b.offsetLeft-t.offsetLeft-t.clientWidth/2+40};
$('gR').onclick=()=>{SE.tap();zukan(true)};
function gLoop(n){const dt=Math.min(.05,(n-gLast)/1000);gLast=n;GA.t+=dt;time+=dt;const[g,w,h]=fit($('gc')),u=Math.min(w/5.6,h/6.4);g.translate(w/2,h/2);g.scale(u,u);g.lineJoin='round';
 const st=k=>{g.strokeStyle=INK;g.lineWidth=k||.07;g.stroke()},cap=(x,y,r,c,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.arc(0,0,r,Math.PI,0);g.closePath();g.fillStyle='#fdfaf0';g.fill();st(.05);g.beginPath();g.arc(0,0,r,0,Math.PI);g.closePath();g.fillStyle=c;g.fill();st(.05);g.restore()};
 const sp=GA.st==='spin',T=GA.t,wob=sp&&T<.5&&S.fx?Math.sin(T*50)*.05:0;
 if(GA.st!=='done'){g.save();g.translate(wob,0);
  g.beginPath();g.arc(0,-1.05,1.75,0,TAU);g.fillStyle='#e6f5f3';g.fill();g.save();g.clip();const cs=['#c23a1e','#2b6fc4','#7a4bb0','#2c8370','#f28fb1'];for(let i=0;i<19;i++){const row=i<7?0:i<13?1:2,k=row?row===1?i-7:i-13:i;cap(-1.5+k*.5+row*.25+(sp&&T<.5&&S.fx?Math.sin(T*40+i)*.05:0),.1-row*.46,.27,cs[i*7%5],i*1.7)}g.restore();g.beginPath();g.arc(0,-1.05,1.75,0,TAU);st();
  g.beginPath();g.moveTo(-1.35,.5);g.lineTo(1.35,.5);g.lineTo(1.6,2.75);g.lineTo(-1.6,2.75);g.closePath();g.fillStyle='#e2492a';g.fill();st();g.beginPath();g.roundRect(-1.55,.32,3.1,.36,.1);g.fillStyle='#a92f16';g.fill();st();g.beginPath();g.roundRect(-.62,-3.05,1.24,.42,.12);g.fillStyle='#a92f16';g.fill();st();
  g.beginPath();g.arc(-.6,1.5,.5,0,TAU);g.fillStyle='#f6f1e2';g.fill();st();g.save();g.translate(-.6,1.5);g.rotate(sp?Math.min(1,T/.5)*TAU:0);g.beginPath();g.roundRect(-.42,-.12,.84,.24,.1);g.fillStyle='#8d979d';g.fill();st();g.restore();
  g.beginPath();g.roundRect(.3,1.1,.95,1.1,.12);g.fillStyle=INK;g.fill();
  if(sp&&T>.5){const k=Math.min(1,(T-.5)/.35),e=Math.max(0,Math.min(1,(T-.85)/.6));if(!GA.dr){GA.dr=1;SE.drop()}cap(.78*(1-e),1.3+k*.5-e*2,.36+e*.9,GA.c,e?Math.sin(T*(S.fx?38:0))*.12:k*3)}g.restore();
  if(sp&&T>=1.5){GA.st='done';GA.t=0;SE.open(GA.isNew);if(S.fx)for(let i=0;i<(GA.isNew?46:14);i++){const a=Math.random()*TAU,v=2+Math.random()*4;gBits.push({x:0,y:-.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:.8+Math.random()*.6,c:['#e2492a','#fff','#2b6fc4','#2c8370'][i%4]})}gText()}}
 else{const k=Math.min(1,T/.22),z=(k<1?k*1.15:1+Math.max(0,.15-(T-.22)))*(GA.p[0]==='H'?1.7:2.5);if(GA.isNew){g.save();g.rotate(S.fx?T*.25:0);g.fillStyle='#fff3c0';for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(-.45,-6);g.lineTo(.45,-6);g.fill()}g.restore()}
  g.beginPath();g.arc(0,0,2.1*k,0,TAU);g.fillStyle='#f6f1e2';g.fill();st();g.save();g.translate(0,GA.p[0]==='H'?.95:0);g.scale(z,z);if('DWGYPL'.includes(GA.p[0]))g.translate(-.14,0);if(GA.p[0]==='H')g.rotate(Math.sin(T*3)*.25);part(g,GA.p,{time});g.restore()}
 for(const b of gBits){b.l-=dt;b.vy+=5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.l>0){g.fillStyle=b.c;g.globalAlpha=Math.min(1,b.l*3);g.save();g.translate(b.x,b.y);g.rotate(b.l*7);g.fillRect(-.08,-.08,.17,.17);g.restore()}}g.globalAlpha=1;gBits=gBits.filter(b=>b.l>0);
 gRaf=requestAnimationFrame(gLoop)}
function zukan(rate){const o=rate?Object.fromEntries(odds()):{},n=POOL.filter(t=>got(t)).length;sheet(`部品図鑑　${n}/${POOL.length}`,CATS.slice(1).flatMap(([c,ts])=>[{sec:c},...IDS.filter(t=>ts.includes(t[0])&&!FREE.includes(t)).map(t=>{const q=STAT[t],h=got(t);return{n:q.n+(rate?`　${((o[t]||0)*100).toFixed(1)}%`:''),d:`${RN[q.rare||0]}・${h?`${have(t)}個${lvl(t)?' ★'+lvl(t):''}`:'まだ持っていない'}・重さ${q.w}・電力${q.p}・耐久${q.hp}<br>${q.d}`,car:[{...idp(t),j:'w',c:0,r:0}]}})]))}
