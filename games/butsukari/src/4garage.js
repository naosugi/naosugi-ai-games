// ===== 画面の切りかえ =====
let scr='';const show=(id,mode='flex')=>{document.querySelectorAll('.scr').forEach(e=>e.style.display=e.id===id?(id==='garage'&&matchMedia('(max-height:500px) and (min-width:560px)').matches?'grid':mode):'none');$('fight').style.display='none';$('res').classList.remove('show');$('sheet').classList.remove('show');scr=id};
document.querySelectorAll('.bk').forEach(b=>b.onclick=()=>{SE.tap();openTitle()});
// ===== 組み立て =====
let sel={t:'B'},join='w',undo=[],note='',GX={},cat=0,trayKey='';const mat=$('mat');
const CATS=[['全部',''],['土台','BT'],['激突','DWHAP'],['射撃','GMQYE'],['守り','SRXF'],['変わり種','JOLZN']];
const at=(c,r)=>S.car.find(p=>p.c===c&&p.r===r),chosen=()=>sel.p?S.car.find(p=>p.c===sel.p.c&&p.r===sel.p.r):null;
const push=()=>{undo.push(JSON.stringify([S.car,S.sp]));if(undo.length>40)undo.shift()};
const say=t=>{note=t;SE.no();draw()};
// o: title, foe(次の相手), stage, go(決定の文字), ok(決定した時), back, gacha
function openGarage(o){GX=o;sel={t:'B'};cat=0;if(!A.tut){A.tut=1;note='部品を選んで「＋」のマスへ。置いた部品も、押せば動かせます'}show('garage');bgm('shop');draw()}
function geom(){const r=mat.getBoundingClientRect(),s=Math.min((r.width-60)/COLS,(r.height-14)/ROWS);return{s,x:(r.width-s*COLS)/2,y:(r.height-s*ROWS)/2}}
function tray(){const l=IDS.filter(t=>have(t)>0&&(!cat||CATS[cat][1].includes(t[0]))),key=cat+l.join()+innerWidth+innerHeight;if(key===trayKey)return;trayKey=key;$('tray').innerHTML='';
 for(const t of l){const b=document.createElement('button'),c=document.createElement('canvas'),e=document.createElement('em');b.dataset.t=t;b.append(c,short(t));if(lvl(t)){const k=document.createElement('em');k.className='st';k.textContent='★'+lvl(t);b.append(k)}b.append(e);b.onclick=()=>{sel={t};SE.tap();draw()};$('tray').append(b);icon(c,t)}}
function icon(c,t){const[g]=fit(c),z=c.clientWidth/32;g.scale(z,z);if(t[0]==='H'){g.translate(16,23);g.scale(15,15)}else{g.translate('DWGYPL'.includes(t[0])?13:t[0]==='J'?19:16,t[0]==='M'||t==='F2'||t==='B4'?19:16);g.scale(22,22)}part(g,t)}
function draw(){
 tray();const[g,w,h]=fit(mat),{s,x,y}=geom(),k=connect(S.car),c=chosen();
 g.strokeStyle='#2c8370';g.lineWidth=1;for(let i=x%s;i<w;i+=s){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}for(let i=y%s;i<h;i+=s){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
 g.strokeStyle='#9fd3c3';g.lineWidth=2;g.strokeRect(x,y,s*COLS,s*ROWS);
 g.fillStyle='#d5efe6';g.font='700 13px sans-serif';g.textAlign='center';g.fillText('前',w-x/2,h/2-3);g.fillText('▶',w-x/2,h/2+13);
 if(sel.t||c)for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++)if(!at(q,r)&&k.ps.some(p=>p.on&&!leaf(p.t)&&p!==k.ps[S.car.indexOf(c)]&&nb(p,{c:q,r}))){g.fillStyle='rgba(255,255,255,.17)';g.fillRect(x+q*s+4,y+r*s+4,s-8,s-8);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x+q*s+s/2-6,y+r*s+s/2-1,12,2);g.fillRect(x+q*s+s/2-1,y+r*s+s/2-6,2,12)}
 g.save();g.translate(x+s/2,y+s/2);g.scale(s,s);
 for(const p of[...k.ps].sort((a,b)=>(a.t==='H')-(b.t==='H'))){g.save();g.translate(p.c,p.r);if(!p.on)g.globalAlpha=.5;part(g,p);g.restore();if(!p.on){g.strokeStyle='#ffd8cc';g.lineWidth=.07;g.setLineDash([.15,.1]);g.strokeRect(p.c-.46,p.r-.46,.92,.92);g.setLineDash([])}}
 for(const[a,b]of k.welds)joint(g,'w',k.ps[a].c,k.ps[a].r,k.ps[b].c,k.ps[b].r);for(const l of k.links)joint(g,l.j,k.ps[l.a].c,k.ps[l.a].r,k.ps[l.b].c,k.ps[l.b].r);
 if(c){g.strokeStyle='#f7c52b';g.lineWidth=.09;g.strokeRect(c.c-.49,c.r-.49,.98,.98)}g.restore();
 const W=sumOf(S.car,'w'),P=sumOf(S.car,'p'),n=S.car.reduce((a,p)=>a+(p.t==='T'?ST(p).th||1:0),0),v=Math.min(1,n/S.car.reduce((a,p)=>a+Math.max(.12,ST(p).m||ST(p).w),0)/.45),bar=(id,t,q,o)=>{$(id).className=o?'over':'';$(id).firstChild.textContent=t;$(id).querySelector('i').style.width=Math.max(0,Math.min(100,q*100))+'%'};
 bar('sw',`重さ ${W.toFixed(1)}/${MAXW}`,W/MAXW,W>MAXW+.001);bar('sp',`電力 ${P}/${MAXP}`,P/MAXP,P>MAXP);bar('sv',`出足 ${n?['のろい','ふつう','速い'][v<.35?0:v<.6?1:2]:'動けない'}`,v,!n);
 const off=k.ps.some(p=>!p.on),lk=lack(S.car);let d=note;note='';
 if(!d){if(lk.length)d='持っていない部品があります：'+lk.join('、');else if(off)d='赤い点線の部品がつながっていません。間をつなぐか、はずしてください';else if(c)d=`${ST(c).n}：${c.t==='C'?STAT.C.d+'。':''}空いたマスを押すと移動${c.t==='C'?'':'。つなぎ方の変更もできます'}`;else if(sel.t){const p=STAT[sel.t];d=`${p.n}（重さ${p.w}${p.p?'・電力'+p.p:''}）：${p.d}`}else d='部品を選ぶか、車の部品を押してください'}
 if(sel.showJ&&!off)d=`${JOINS[join].n}：${JOINS[join].d}`;
 $('desc').firstChild.textContent=d;$('go').disabled=off||lk.length>0||W>MAXW+.001||P>MAXP;$('bU').disabled=!undo.length;$('bC').disabled=S.car.length<2;
 document.querySelectorAll('#seg button').forEach(b=>b.classList.toggle('on',b.dataset.j===(c&&c.t!=='C'?c.j:join)));
 document.querySelectorAll('#tray button').forEach(b=>{const t=b.dataset.t,l=have(t)-used(S.car,t);b.classList.toggle('on',t===sel.t);b.classList.toggle('zero',l<=0);b.lastChild.textContent=FREE.includes(t)?'':'残'+Math.max(0,l)});$('rm').hidden=!c||c.t==='C';
 $('tc').innerHTML=`分類<b>${CATS[cat][0]}</b>`;$('gt0').textContent=GX.title||'車を作る';$('go').textContent=GX.go||'出撃';$('gB').hidden=!GX.gacha;$('gB').innerHTML=`ガチャ<b>${S.coins}コイン</b>`;$('bS').hidden=S.kind==='draft';
 $('spB').innerHTML=`切り札<b>${SPECIALS[S.sp].n} ▾</b>`;const f=GX.foe;$('foe').hidden=!f;if(f){$('ft').innerHTML=`<b>相手：${f.n}</b>　切り札 ${SPECIALS[f.sp].n}<br>${STAGES[GX.stage||'desk'].n}：${STAGES[GX.stage||'desk'].d}`;mini($('fc'),f.car,1)}save()}
function room(t){const l=S.car;if(used(l,t)>=have(t))return`${STAT[t].n}は、もう全部使っています`;if(sumOf(l,'w')+STAT[t].w>MAXW+.001)return'重すぎます。何かをはずしてください';if(sumOf(l,'p')+STAT[t].p>MAXP)return'電力が足りません。武器かタイヤを減らしてください';return''}
mat.addEventListener('pointerdown',e=>{const b=mat.getBoundingClientRect(),{s,x,y}=geom(),c=Math.floor((e.clientX-b.left-x)/s),r=Math.floor((e.clientY-b.top-y)/s);if(c<0||r<0||c>=COLS||r>=ROWS)return;sel.showJ=false;
 const o=at(c,r),m=chosen();if(o){if(m===o)sel={t:null,p:null};else sel={p:{c,r}};if(o.t!=='C')join=o.j;SE.tap();return draw()}
 if(m){push();m.c=c;m.r=r;sel={p:{c,r}};SE.put();return draw()}
 if(!sel.t)return say('先に、下から部品を選んでください');
 if(!connect(S.car).ps.some(p=>p.on&&!leaf(p.t)&&nb(p,{c,r})))return say('となりに部品がある「＋」のマスに置いてください');
 const er=room(sel.t);if(er)return say(er);push();S.car.push({...idp(sel.t),j:join,c,r});SE.put();draw()});
for(const j in JOINS){const b=document.createElement('button');b.dataset.j=j;b.textContent=JOINS[j].n;b.onclick=()=>{const c=chosen();join=j;if(c&&c.t!=='C'){push();c.j=j}sel.showJ=true;SE.tap();draw()};$('seg').append(b)}
$('rm').onclick=()=>{const c=chosen();push();S.car=S.car.filter(p=>p!==c);sel={t:pid(c)};SE.tap();draw()};
// 「もどす」ですぐ戻せるので、確認は出さない
$('bC').onclick=()=>{push();S.car=S.car.filter(p=>p.t==='C');sel={t:'B'};note='運転席だけにしました。「もどす」で元に戻せます';SE.brk();draw()};
$('bU').onclick=()=>{const u=undo.pop();if(u){[S.car,S.sp]=JSON.parse(u);sel={t:null};SE.tap();draw()}};
$('tc').onclick=()=>{cat=(cat+1)%CATS.length;SE.tap();draw();$('tray').scrollLeft=0};$('zk').onclick=()=>{SE.tap();zukan()};
$('gbk').onclick=()=>{SE.tap();save();GX.back()};$('go').onclick=()=>{SE.tap();save();GX.ok()};
function sheet(t,items,team=0){const e=$('sheet');e.querySelector('h2').textContent=t;const b=e.querySelector('.body');b.innerHTML='';const cv=[];for(const i of items){if(i.sec){const h=document.createElement('div');h.className='sec';h.textContent=i.sec;b.append(h);continue}const o=document.createElement(i.f?'button':'div');if(i.no)o.disabled=true;o.className='opt'+(i.on?' on':'');if(i.car){const c=document.createElement('canvas');o.append(c);cv.push([c,i.car,i.team??team])}const d=document.createElement('div');d.innerHTML=`<b>${i.n}</b>${i.d||''}`;o.append(d);if(i.f)o.onclick=()=>{SE.tap();if(!i.keep)e.classList.remove('show');i.f()};b.append(o)}e.classList.add('show');b.scrollTop=0;cv.forEach(([c,l,t])=>mini(c,l,t))}
$('shX').onclick=()=>{SE.tap();$('sheet').classList.remove('show')};$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').classList.remove('show')};
$('spB').onclick=()=>{SE.tap();sheet('切り札を1つ選ぶ',Object.keys(SPECIALS).map(k=>({n:SPECIALS[k].n,d:SPECIALS[k].d,on:k===S.sp,f:()=>{push();S.sp=k;draw()}})))};
const slotName=i=>`車${'ABC'[i]}`;
function toSlot(i){save();S.cur=i;use(S);draw()}
$('bS').onclick=()=>{SE.tap();save();sheet('車庫',[{sec:'車は3台まで残せます'},...S.slots.map((x,i)=>({n:slotName(i)+(i===S.cur?'（組み立て中）':''),d:'切り札：'+SPECIALS[x.sp].n,car:x.car,on:i===S.cur,f:()=>toSlot(i)})),
 {n:'この車をQRで送る',d:sound(S)?`いまの${slotName(S.cur)}を、友だちのスマホに送る`:'組み立て途中の車は、送れません',no:!sound(S),f:()=>showQR(S,slotName(S.cur))},
 {sec:`見本（${slotName(S.cur)}と入れ替え）`},...SAMPLES.map(s=>{const l=lack(s.car);return{n:s.n,d:`${s.h}<br>${l.length?'足りない部品：'+l.join('、'):'切り札：'+SPECIALS[s.sp].n}`,car:s.car,no:l.length>0,f:()=>{push();S.car=clone(s.car);S.sp=s.sp;sel={t:null};note='見本に入れ替えました。「もどす」で元の車に戻せます';draw()}}})])};
const opts=()=>sheet('設定',[['snd','効果音','ぶつかる音や、押した音'],['bgm','曲','画面ごとに変わる曲'],['fx','画面の揺れと光','「弱める」にすると、揺れ・光・スローを出しません']].map(([k,n,d])=>({n:`${n}：${A[k]?(k==='fx'?'ふつう':'あり'):k==='fx'?'弱める':'なし'}`,d,on:A[k],keep:1,f:()=>{A[k]=!A[k];store();opts()}})).concat(A.clear?[{n:'エンディングを見る',d:'もう一度、最初から流します',f:()=>{$('sheet').classList.remove('show');ending()}}]:[]));
