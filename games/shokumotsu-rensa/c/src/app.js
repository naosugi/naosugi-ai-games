let save={snd:1,best:0};try{save={...save,...JSON.parse(localStorage.getItem('shokurensa_c_v1')||'{}')};}catch(e){}
const store=()=>{try{localStorage.setItem('shokurensa_c_v1',JSON.stringify(save));}catch(e){}};
const K={1:{id:'rabbit',c:'#ffd3d8',e:'#c2607a'},2:{id:'duck',c:'#a9dcf2',e:'#2f7fa6'},3:{id:'mouse',c:'#ffe07a',e:'#b08412'},9:{id:'fox',c:'#e2572b',e:'#7d2309'}};
const STAR=[150,300,450]; // 「ためるだけ」「見きわめる」「先読み」の自動プレイの平均から
const sfx={drop:()=>tone(170,.1,'triangle',.15,0,80),fox:()=>{tone(220,.16,'sawtooth',.05,0,330);tone(220,.2,'sawtooth',.05,.18,440);},tick:()=>tone(880,.05,'square',.04),no:()=>tone(140,.12,'square',.05),tap:()=>tone(440,.06,'triangle',.09),
 hop:i=>tone(NOTE[Math.min(i,8)],.09,'square',.05),scare:()=>{tone(600,.3,'square',.06,0,120);tone(300,.4,'triangle',.12,.08,90);},star:()=>[784,988,1175].forEach((f,i)=>tone(f,.14,'square',.06,i*.08)),
 end:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i===5?.6:.15,'square',.06,i*.12))};
const cv=$('cv'),x=cv.getContext('2d');let w,on=false,busy=false,tiles=new Map(),fx=[],press=null,s=60,run=0,cheer=0,shown=0;
const HOLE=1.25,TOP=1.15,Cn=OPT.C,Rn=OPT.R,yy=r=>TOP+Rn-1-r; // 上から：つぎの列・盤・巣穴
function layout(){const g=getComputedStyle($('game')),hh=innerHeight-parseFloat(g.paddingTop)-parseFloat(g.paddingBottom)-48-14,c=Math.floor(Math.min(hh/(TOP+Rn+HOLE),(innerWidth-16)/Cn,74)),d=devicePixelRatio||1;s=Math.round(c*d);cv.width=s*Cn;cv.height=Math.round(s*(TOP+Rn+HOLE));cv.style.width=cv.width/d+'px';cv.style.height=cv.height/d+'px';}
const stars=v=>STAR.filter(a=>v>=a).length;
function hud(){const n=stars(w.score);$('goal').innerHTML=`<b>${w.score}</b><span style="font-size:13px">てん</span><i>${'★'.repeat(n)+'☆'.repeat(3-n)}</i>`;if(n>shown){sfx.star();$('goal').animate?.([{transform:'scale(1.15)'},{transform:'none'}],350);}shown=n;$('left').innerHTML=`のこり<b>${w.o.TURNS-w.turn}</b>`;$('left').className=w.o.TURNS-w.turn<=8?'few':'';}
function sync(anim){const n=performance.now(),seen=new Set();let mx=0;w.g.forEach((q,c)=>q.forEach((t,r)=>{seen.add(t.i);let o=tiles.get(t.i);if(!o){o={k:t.k,c,y:-.1,fy:-.1,t0:n,d:1};tiles.set(t.i,o);}const Y=yy(r);if(o.y!==Y||o.c!==c){o.fy=o.y;o.c=c;o.y=Y;o.t0=n;o.d=anim?70+48*Math.abs(Y-o.fy):1;mx=Math.max(mx,o.d);}o.w=t.w;o.k=t.k;}));for(const i of tiles.keys())if(!seen.has(i))tiles.delete(i);return mx;}
const posY=(o,n)=>{const p=Math.min(1,(n-o.t0)/o.d);return o.fy+(o.y-o.fy)*p*p;};
function start(){run++;w=new Game(Date.now()&0xffffff);tiles.clear();fx=[];busy=false;press=null;shown=0;paintBg('savanna');layout();hud();
  card(`<h2>にげろ！<br>ウォンバットの すあな</h2><div class="how"><div>${img('rabbit')}<span>おなじ どうぶつを くっつける</span></div><div>${img('himewombat')}<span>3びきから タップで にげる。<br><b>おおいほど すごい とくてん！</b></span></div><div>${img('fox')}<span>すうじが 0に なると とびかかる。<br><b>となりの むれは 0てん！</b></span></div></div><div class="ex"><span>3びき<br><b>9てん</b></span><span>6ぴき<br><b>36てん</b></span><span>10ぴき<br><b>100てん</b></span></div>${save.best?`<p>さいこう ${save.best}てん</p>`:''}<button class="main" data-a="play">はじめる</button>`);}
const center=cells=>[cells.reduce((a,q)=>a+q[0]+.5,0)/cells.length,cells.reduce((a,q)=>a+yy(q[1])+.5,0)/cells.length];
async function drop(c){if(busy||!on||!w.can(c)){sfx.no();return;}busy=true;const me=run,fox=w.q[0]===FOX,before=w.clone();const ev=w.drop(c);
  // 飛びかかりの前に、まず着地だけ見せる
  const id=w.id-1,r=before.g[c].length,o={k:before.q[0],c,y:yy(r),fy:0,t0:performance.now(),d:70+48*yy(r),w:w.o.WAIT};tiles.set(id,o);await wait(o.d);if(me!==run)return;sfx.drop();if(fox)sfx.fox();
  for(const t of tiles.values())if(t.k===FOX&&t!==o&&t.w!==undefined){t.w--;t.pulse=performance.now();}
  if([...tiles.values()].some(t=>t.k===FOX&&t!==o))sfx.tick();hud();
  for(const e of ev){await wait(260);if(me!==run)return;sfx.scare();const n=performance.now(),[X,Y]=center(e.cells),fo=tiles.get(e.fox);
    if(fo){fx.push({t:'fly',id:'fox',x:fo.c+.5,y:fo.y+.5,vx:X<fo.c+.5?-3.5:3.5,vy:-5,t0:n,d:900,z:1.5});tiles.delete(e.fox);}
    e.ids.forEach((i,j)=>{const t=tiles.get(i);if(!t)return;fx.push({t:'fly',id:K[t.k].id,x:t.c+.5,y:t.y+.5,vx:(t.c-2)*1.6+(Math.random()-.5)*4,vy:-5-Math.random()*3,t0:n+j*25,d:1000,z:.95});tiles.delete(i);});
    fx.push({t:'txt',s:'びっくり！ 0てん',x:X,y:Y,z:.42,c:'#fff',t0:n,d:1100});await wait(420);if(me!==run)return;}
  await wait(sync(true));if(me!==run)return;busy=false;if(w.over)finish();}
async function escape(c,r,auto){if(busy&&!auto)return;busy=true;const me=run,near=w.group(c,r).some(([a,b])=>w.nb(a,b).some(([p,q])=>w.g[p][q].k===FOX&&w.g[p][q].w===1)),e=w.escape(c,r);if(!e){busy=false;return;}
  const n=performance.now(),[X,Y]=center(e.cells),fast=Math.min(55,500/e.n);e.ids.forEach((i,j)=>{const t=tiles.get(i);fx.push({t:'hop',id:K[t.k].id,x:t.c+.5,y:t.y+.5,t0:n+j*fast,d:480});tiles.delete(i);setTimeout(()=>{if(me===run)sfx.hop(j);},j*fast+300);});
  cheer=n+200;fx.push({t:'txt',s:`${e.n}ひき！ +${pts(e.n)}`,x:X,y:Y,z:.42+Math.min(e.n,14)*.035,c:'#ffd23f',t0:n,d:1200});if(near)fx.push({t:'txt',s:'ギリギリ セーフ！',x:Cn/2,y:TOP+.5,z:.45,c:'#fff',t0:n+150,d:1100});
  await wait(180);if(me!==run)return;hud();await wait(Math.max(sync(true),120));if(me!==run)return;if(!auto)busy=false;}
async function finish(){const me=run;busy=true;if(w.over==='end'){fx.push({t:'txt',s:'ゆうがた！ みんな すあなへ',x:Cn/2,y:TOP+1.5,z:.36,c:'#fff',t0:performance.now(),d:1500});await wait(900);for(let p;me===run&&(p=w.groups().filter(p=>p.length>=OPT.MIN).sort((a,b)=>b.length-a.length)[0]);){await escape(p[0][0],p[0][1],true);await wait(420);}}
  if(me!==run)return;await wait(500);if(me!==run)return;on=false;const n=stars(w.score),rec=w.score>save.best;if(rec){save.best=w.score;store();}sfx.end();
  card(`<h2>${w.over==='full'?'いっぱいに なっちゃった':'きょうは おしまい'}</h2>${img('himewombat','hop')}<div class="stars">${'★'.repeat(n)+'☆'.repeat(3-n)}</div><p><b style="font-size:26px">${w.score}てん</b>${rec?'　さいこう きろく！':`　さいこう ${save.best}てん`}</p><p>いちばん おおきな むれ ${w.top}ひき\nキツネに びっくり ${w.lost}ひき${n<3?`\nつぎの ★まで あと ${STAR[n]-w.score}てん`:''}</p><button class="main" data-a="again">もういちど</button>`);}

function spr(id,X,Y,z,a=0,flip){x.save();x.translate(X*s,Y*s);x.rotate(a);if(flip)x.scale(-1,1);x.imageSmoothingEnabled=false;x.drawImage(IMG[id],-z*s/2,-z*s/2,z*s,z*s);x.restore();}
function text(t,X,Y,z,c){x.font=`900 ${z*s}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*s*.3;x.strokeStyle='#3b2618';const half=x.measureText(t).width/2+z*s*.2;X=Math.max(half,Math.min(Cn*s-half,X*s));x.strokeText(t,X,Y*s);x.fillStyle=c;x.fillText(t,X,Y*s);}
const box=(X,Y,a,b,r)=>{rr(x,X*s,Y*s,a*s,b*s,r*s);};
function foxTile(X,Y,n,o){const u=o.w===1&&!calm?Math.sin(n/45)*.03:0;box(X+.04+u,Y+.04,.92,.92,.12);x.fillStyle=o.w===1?'#ff3b1f':K[9].c;x.fill();x.lineWidth=s*.05;x.strokeStyle=K[9].e;x.stroke();spr('fox',X+.46+u,Y+.56,.86);
  if(o.w!==undefined){const p=o.pulse?Math.max(0,1-(n-o.pulse)/300):0,R=.2+p*.1;x.beginPath();x.arc((X+.78)*s,(Y+.23)*s,R*s,0,7);x.fillStyle=o.w===1?'#fff15c':'#fff';x.fill();x.lineWidth=s*.04;x.strokeStyle='#3b2618';x.stroke();x.font=`900 ${s*(.3+p*.1)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#3b2618';x.fillText(o.w,(X+.78)*s,(Y+.24)*s);}}
function frame(n){requestAnimationFrame(frame);if(!w)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
  box(0,TOP,Cn,Rn,.12);x.fillStyle='#fff3d6e8';x.fill();for(let c=1;c<Cn;c+=2){x.fillStyle='#7a4a2612';x.fillRect(c*s,TOP*s,s,Rn*s);}
  // 巣穴
  box(0,TOP+Rn+.06,Cn,HOLE-.08,.2);x.fillStyle='#8a5a34';x.fill();x.fillStyle='#74492a';for(let i=0;i<9;i++)x.fillRect((i*.61+.1)%Cn*s,(TOP+Rn+.25+(i*.37)%.8)*s,s*.16,s*.07);
  x.beginPath();x.ellipse(Cn/2*s,(TOP+Rn+.86)*s,s*.95,s*.62,0,0,7);x.fillStyle='#2a170c';x.fill();x.fillStyle='#8a5a34';x.fillRect(0,(TOP+Rn+HOLE-.06)*s,Cn*s,s*.1);
  const ch=n>cheer&&n-cheer<800&&!calm?Math.abs(Math.sin((n-cheer)/90))*.14:0;spr('himewombat',Cn/2+1.45,TOP+Rn+.66-ch,1.05,0,true);
  // 落とす列
  if(press&&press.k==='col'){x.fillStyle='#ffc83d55';x.fillRect(press.c*s,TOP*s,s,Rn*s);}
  // 群れは、つながって見えるように下地をつなげる
  if(!busy){w.g.forEach((q,c)=>q.forEach((t,r)=>{if(t.k===FOX)return;x.fillStyle=K[t.k].e;const Y=yy(r);if(w.g[c+1]&&w.g[c+1][r]&&w.g[c+1][r].k===t.k)x.fillRect((c+.7)*s,(Y+.16)*s,.6*s,.68*s);if(q[r+1]&&q[r+1].k===t.k)x.fillRect((c+.16)*s,(Y-.3)*s,.68*s,.6*s);}));}
  const cells=[];for(const o of tiles.values()){const Y=posY(o,n);if(o.k===FOX)foxTile(o.c,Y,n,o);else{box(o.c+.05,Y+.05,.9,.9,.2);x.fillStyle=K[o.k].c;x.fill();x.lineWidth=s*.05;x.strokeStyle=K[o.k].e;x.stroke();cells.push([o,Y]);}}
  if(!busy)w.g.forEach((q,c)=>q.forEach((t,r)=>{if(t.k===FOX)return;x.fillStyle=K[t.k].c;const Y=yy(r);if(w.g[c+1]&&w.g[c+1][r]&&w.g[c+1][r].k===t.k)x.fillRect((c+.8)*s,(Y+.21)*s,.4*s,.58*s);if(q[r+1]&&q[r+1].k===t.k)x.fillRect((c+.21)*s,(Y-.2)*s,.58*s,.4*s);}));
  const scared=new Set();if(!busy)w.g.forEach((q,c)=>q.forEach((t,r)=>{if(t.k===FOX)for(const p of w.scare(c,r))scared.add(w.g[p[0]][p[1]].i);}));
  for(const[id,o]of tiles)if(o.k!==FOX){const Y=posY(o,n),sh=scared.has(id)&&!calm?Math.sin(n/40+id)*.025:0;spr(K[o.k].id,o.c+.5+sh,Y+.5,.86);}
  if(!busy&&on)for(const p of w.groups()){if(p.length<OPT.MIN)continue;const sc=p.some(([a,b])=>scared.has(w.g[a][b].i)),hot=press&&press.k==='herd'&&p.some(([a,b])=>a===press.c&&b===press.r);
    if(sc||hot)for(const[a,b]of p){box(a+.05,yy(b)+.05,.9,.9,.2);x.lineWidth=s*.08;x.strokeStyle=hot?'#fff':Math.sin(n/130)>0?'#ff3b1f':'#ff3b1f55';x.stroke();}
    const t=p.slice().sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];text(pts(p.length)+'てん',t[0]+.5,yy(t[1])+.1,.27+Math.min(p.length,12)*.012,sc?'#ffb3a0':'#fff');}
  // いま落とすもの・つぎ
  if(on&&w.o.TURNS>w.turn){const tl=(k,X,z)=>{x.save();x.translate(X*s,(TOP-.08-z)*s);x.scale(z,z);if(k===FOX)foxTile(0,0,n,{});else{box(.05,.05,.9,.9,.2);x.fillStyle=K[k].c;x.fill();x.lineWidth=s*.05;x.strokeStyle=K[k].e;x.stroke();spr(K[k].id,.5,.5,.86);}x.restore();};
    const X=press&&press.k==='col'?press.c:.0;tl(w.q[0],press&&press.k==='col'?Math.min(X,2):0,1);const L=w.o.TURNS-w.turn;if(L>1){text('つぎ',3.02,.6,.24,'#fff');tl(w.q[1],3.35,.75);if(L>2)tl(w.q[2],4.2,.6);}
    if(press&&press.k==='col'&&w.can(press.c)&&!busy){const r=w.g[press.c].length,Y=yy(r);x.globalAlpha=.6;if(w.q[0]===FOX)foxTile(press.c,Y,n,{});else{box(press.c+.05,Y+.05,.9,.9,.2);x.fillStyle=K[w.q[0]].c;x.fill();spr(K[w.q[0]].id,press.c+.5,Y+.5,.86);}x.globalAlpha=1;}}
  fx=fx.filter(f=>n-f.t0<f.d);for(const f of fx){if(n<f.t0){if(f.id)spr(f.id,f.x,f.y,.86);continue;}const q=(n-f.t0)/f.d,t=(n-f.t0)/1000;
    if(f.t==='hop'){const TX=Cn/2,TY=TOP+Rn+.8;spr(f.id,f.x+(TX-f.x)*q,f.y+(TY-f.y)*q-Math.sin(q*Math.PI)*1.1,.9*(1-q*.45));}
    else if(f.t==='fly')spr(f.id,f.x+f.vx*t,f.y+f.vy*t+11*t*t,f.z,calm?0:t*4*(f.vx<0?-1:1),f.vx<0);
    else{x.globalAlpha=Math.min(1,(1-q)*3);text(f.s,f.x,f.y-q*.5,f.z*(calm?1:1+Math.max(0,.3-q*2)),f.c);x.globalAlpha=1;}}}

let cardAt=0;function card(h){$('card').innerHTML=h;$('modal').hidden=false;cardAt=performance.now();}
$('menu').onclick=()=>{if(busy)return;on=false;press=null;card(`<h2>ひとやすみ</h2><button class="main" data-a="close">つづける</button><button data-a="again">さいしょから</button><button data-a="snd">おと：${save.snd?'あり':'なし'}</button>`);};
$('card').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()-cardAt<300)return;sfx.tap();const a=b.dataset.a;if(a==='snd'){save.snd=save.snd?0:1;store();return $('menu').onclick();}if(a==='again'){start();if(save.best){$('modal').hidden=true;on=true;}return;}$('modal').hidden=true;on=true;};
// 群れ（3びき以上）を押す＝逃がす。それ以外の場所＝その列に落とす。押している間は、どうなるかを見せる
const at=e=>{const r=cv.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*Cn),Y=(e.clientY-r.top)/r.height*(TOP+Rn+HOLE);if(c<0||c>=Cn||Y<0||Y>TOP+Rn+.2)return null;const rr0=Rn-1-Math.floor(Y-TOP);if(rr0>=0&&rr0<w.g[c].length&&w.group(c,rr0).length>=OPT.MIN)return{k:'herd',c,r:rr0};return{k:'col',c};};
cv.onpointerdown=e=>{if(!on||busy)return;try{cv.setPointerCapture(e.pointerId);}catch(_){}press=at(e);if(press)press.first=press.k;};
cv.onpointermove=e=>{if(!press)return;const p=at(e);if(!p){press={k:'none',first:press.first};return;}if(press.first==='col')p.k='col';press={...p,first:press.first};}; // 落とすつもりで指をずらして、群れを逃がしてしまわないように
cv.onpointerup=()=>{const p=press;press=null;if(!p||!on||busy)return;if(p.k==='col'&&p.first==='col')drop(p.c);else if(p.k==='herd'&&p.first==='herd')escape(p.c,p.r);};cv.onpointercancel=()=>{press=null;};
addEventListener('keydown',e=>{if(on&&!e.repeat&&e.key>='1'&&e.key<=String(Cn))drop(+e.key-1);});
addEventListener('resize',()=>{paintBg('savanna');layout();});
start();requestAnimationFrame(frame);
