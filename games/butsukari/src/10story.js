// ===== ストーリーの進行 =====
const KAN=['1','2','3','4','5'],chName=s=>s.ch>=CH.length?'全話クリア':`第${KAN[s.ch]}話　${CH[s.ch].t}`;
let klog=[],kR=null,kwho='',kexp='',kbg='shop',kwait=0,kraf=0,kgift=null,kband=0;
function openStory(k){A.cs=k;if(!A.st[k])A.st[k]=newStory();use(A.st[k]);store();klog=[];kR=null;run_()}
const line=()=>CH[S.ch]&&CH[S.ch].l[S.i];
const bgNow=()=>{if(S.ch>=CH.length)return'shop';const l=CH[Math.min(S.ch,CH.length-1)].l;for(let i=Math.min(S.i,l.length-1);i>=0;i--){const m=/^(?:\{(\w+)=(\w+)\})?>(\w+)/.exec(l[i]);if(m&&(!m[1]||S.fl[m[1]]===m[2]))return m[3]}return'shop'};
function next_(){S.i++;save();run_()}
function run_(skip){if(S.ch>=CH.length)return openHub();
 if(S.i===0&&!S.band){S.band=1;return band()}
 let l=line();if(l===undefined){S.ch++;S.i=0;S.band=0;klog=[];kR=null;save();return run_()}
 const c=/^\{(\w+)=(\w+)\}/.exec(l);if(c){if(S.fl[c[1]]!==c[2]){S.i++;return run_(skip)}l=l.slice(c[0].length)}
 const k=l[0];
 if(k==='>'){kbg=l.slice(1);kR=null;S.i++;return run_(skip)}
 if(k==='%'||k==='*')return openHub();
 if(k==='!')return ending();
 if(k==='+'){const ids=l.slice(1).split(' ');if(S.gave!==S.ch+'-'+S.i){for(const t of ids)S.got[t]=Math.min(6,(S.got[t]||0)+1);S.gave=S.ch+'-'+S.i;save()}kgift=ids;if(!skip)SE.open(true);return talk('',`${[...new Set(ids)].map(t=>STAT[t].n+(ids.filter(x=>x===t).length>1?'×'+ids.filter(x=>x===t).length:'')).join('と')}を手に入れた！`,'',1)}
 kgift=null;if(k==='?')return choice(l.slice(1).split('|'));
 if(skip){klog.push(l);S.i++;return run_(true)}
 const m=/^([a-z]?)([!^~?]?):(.*)$/.exec(l);talk(m[1],m[3],m[2])}
function talk(who,t,e,gift){if(scr!=='talk'){show('talk','block');kbg=bgNow();kLoop()}$('kch').innerHTML='';kwho=who;kexp=e;if(who&&who!=='g')kR=who;$('kn').textContent=who?PP[who].n:'';$('kt').textContent=t;$('kbox').className=who||gift?'':'nar';$('kbox').style.display='';document.querySelector('#kbox i').hidden=false;$('talk').querySelector('h1').innerHTML=`<span>第${KAN[S.ch]}話</span>`;klog.push(who?PP[who].n+'「'+t+'」':t);kwait=performance.now()+180;talkBgm()}
const talkBgm=()=>bgm(kbg==='night'||kbg==='office'?'night':kbg==='dawn'?'end':kbg==='hall'||kbg==='fest'?'title':'shop');
function choice(p){if(scr!=='talk'){show('talk','block');kbg=bgNow();kLoop()}talkBgm();kwho='g';kexp='?';$('kn').textContent='ガク';$('kt').textContent=p[0];$('kbox').className='';$('kbox').style.display='';$('talk').querySelector('h1').innerHTML=`<span>第${KAN[S.ch]}話</span>`;document.querySelector('#kbox i').hidden=true;const b=$('kch');b.innerHTML='';for(let i=1;i<p.length;i+=2){const o=document.createElement('button');o.textContent=p[i];o.onclick=()=>{SE.put();const[k,v]=p[i+1].split('=');S.fl[k]=v;klog.push('▶ '+p[i]);b.innerHTML='';next_()};b.append(o)}b.style.pointerEvents='none';setTimeout(()=>b.style.pointerEvents='',350)}
const tap_=()=>{if(performance.now()<kwait||$('kch').children.length)return;SE.page();next_()};
$('kbox').onclick=tap_;$('kcv').onclick=tap_;addEventListener('keydown',e=>{if(scr==='talk'&&!$('sheet').classList.contains('show')&&(e.key==='Enter'||e.key===' ')&&document.activeElement.tagName!=='BUTTON')tap_()});
$('kskip').onclick=()=>{if($('kch').children.length)return;SE.tap();S.i++;run_(true);save()};$('klog').onclick=()=>{SE.tap();sheet('これまでの会話',klog.slice(-60).map(t=>({n:'',d:t.replace(/^\{.*?\}/,'').replace(/^([a-z])[!^~?]?:/,(m,w)=>PP[w].n+'：').replace(/^:/,'')})));const b=document.querySelector('#sheet .body');b.scrollTop=1e5};
$('kmenu').onclick=()=>{SE.tap();save();openTitle()};
function kLoop(){cancelAnimationFrame(kraf);const f=()=>{if(scr!=='talk')return;const[g,W,H]=fit($('kcv')),t=performance.now()/1000;scene.full=S.fl.seat==='back'&&S.ch===4;scene(g,W,H,kbg);const u=Math.min(W*.155,H*.105),y=Math.max(u*1.5+40,($('kch').children.length?$('kch').offsetTop:$('kbox').style.display==='none'?H*.76:$('kbox').offsetTop)-u*1.45),hop=k=>k===kwho&&S_fx()?Math.abs(Math.sin(Math.min(1,(performance.now()-kwait+180)/260)*Math.PI))*u*.18:0;
  const one=(k,x,face)=>{g.save();if(kwho&&kwho!==k)g.globalAlpha=1;person(g,k,x,y-hop(k)+Math.sin(t*1.6+x)*u*.025,u*(k===kwho?1.06:.94),k===kwho?kexp:'',0,face);g.restore();if(kwho&&kwho!==k){}};
  const gx=W/2-Math.min(W*.27,u*3.3),rx=W/2+Math.min(W*.27,u*3.3);if(kR){one('g',gx,1);one(kR,rx,-1)}else one('g',W/2,1);
  if(kgift){const n=kgift.length,s=Math.min(W*.2,70);g.fillStyle='rgba(20,28,28,.45)';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H*.32);if(A.fx)g.rotate(t*.3);g.fillStyle='rgba(255,243,192,.9)';for(let i=0;i<12;i++){g.rotate(TAU/12);g.beginPath();g.moveTo(0,0);g.lineTo(-10,-H*.27);g.lineTo(10,-H*.27);g.fill()}g.restore();kgift.forEach((id,i)=>{g.save();g.translate(W/2+(i-(n-1)/2)*s*1.5,H*.32);g.beginPath();g.arc(0,0,s*.72,0,TAU);g.fillStyle='#f6f1e2';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.scale(s*.8,s*.8);part(g,id,{time:t});g.restore()})}
  kraf=requestAnimationFrame(f)};f()}
// 話の区切りの帯
function band(){show('talk','block');kbg=bgNow();kR=null;kwho='';$('kch').innerHTML='';$('kbox').style.display='none';kLoop();SE.fan();bgm('');const b=document.createElement('div');b.style.cssText='position:absolute;left:0;right:0;top:34%;background:var(--ink);color:#fff;text-align:center;padding:20px 10px;border:solid var(--yel);border-width:5px 0;z-index:2';b.innerHTML=`<div style="font-weight:700">第${KAN[S.ch]}話</div><h2 style="font-size:30px;line-height:1.35">${CH[S.ch].t}</h2>`;if(A.fx)b.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:220});$('talk').append(b);let d=0;const go=()=>{if(d++)return;b.remove();$('talk').removeEventListener('pointerdown',go,true);run_()};setTimeout(()=>$('talk').addEventListener('pointerdown',go,true),300);setTimeout(go,2400)}
// ===== 拠点（次の試合・車づくり・ガチャ・練習） =====
const bt=()=>{const l=line();return l&&l[0]==='*'?BT[l.slice(1).replace('?','')]:null},btId=()=>line().slice(1).replace('?','');
const foesOf=b=>b.alt&&S.fl[b.alt[0]]===b.alt[1]?b.alt[2]:b.foe;
const planOf=b=>S.plan[btId()]||(S.plan[btId()]={o:b.me.slice(),v:{d:0,m:0}});
const teamOf=b=>b.me?planOf(b).o.map(k=>k==='me'?{n:'ガク',car:S.car,sp:S.sp}:{...MATE[k][planOf(b).v[k]],n:PP[k].n,who:k}):[{n:'ガク',car:S.car,sp:S.sp}];
let hubSay=null;
function openHub(){show('hub','block');bgm('shop');const b=bt(),L=line(),c=$('hcard'),clr=S.ch>=CH.length;$('ht').innerHTML=`<span>${chName(S)}</span>`;c.innerHTML='';
 const say=hubSay;hubSay=null;$('hsay').innerHTML=say?`<div><b>${PP[say[0]].n}</b>　${say[1]}</div>`:'';
 const bd=document.createElement('div'),ft=document.createElement('div'),el=(t,cl,h,f)=>{const e=document.createElement(t);if(cl)e.className=cl;e.innerHTML=h;if(f)e.onclick=()=>{SE.tap();f()};(/wide|rw/.test(cl)?ft:bd).append(e);return e},cv=[];
 bd.className='bd';ft.className='fo';c.append(bd,ft);if(clr)el('p','','ストーリーは、すべて終わりました。練習試合やガチャは、このまま続けられます。');
 if(b){el('h2','',b.n);const st=Array.isArray(b.stage)?b.stage:[b.stage||'desk'];el('p','',`${RULES[b.rule].n}：${RULES[b.rule].d}<br>${st.length>1?'場所：'+st.map(k=>STAGES[k].n).join(' → '):`${STAGES[st[0]].n}：${STAGES[st[0]].d}`}`);
  const fs=foesOf(b),row=(l,team,f)=>{const d=el('div','tm','');if(l.length===1)d.style.gridTemplateColumns='1fr';l.forEach((x,i)=>{const k=document.createElement('button'),q=document.createElement('canvas');k.append(q,x.n+(f&&b.me&&b.rule==='all'?'（'+SEAT[i]+'）':''));k.onclick=()=>{SE.tap();f?f(i,x):sheet(x.n+'の車',[{n:x.n,d:`${x.h}<br>切り札：${SPECIALS[x.sp].n}<br>場所：${STAGES[st[i]||st[0]].n}（${STAGES[st[i]||st[0]].d}）`,car:x.car,team:1},{sec:'使っている部品'},...[...new Set(x.car.map(pid))].filter(t=>!['B','T','C'].includes(t)).map(t=>({n:STAT[t].n,d:STAT[t].d,car:[{...idp(t),j:'w',c:0,r:0}]}))])};d.append(k);cv.push([q,x.car,team])})};
  el('div','sec','相手（押すと、くわしく）');row(fs,1);
  if(b.me){el('div','sec',b.rule==='all'?'味方（押すと、作戦をえらべる）':'味方（押すと、順番と作戦をえらべる）');row(teamOf(b),0,i=>plan(b,i));const P=planOf(b);el('p','',P.o.filter(k=>k!=='me').map(k=>`${PP[k].n}：「${MATE[k][P.v[k]].n}」`).join('　'))}
  // 同じ試合で3回負けたら、ハンデを選べる。話の先が見られないまま終わる人を出さないため。使うかどうかは本人が決める
  if(S.lose>=3)el('button','opt'+(S.hand?' on':''),`<div><b>ハンデ：${S.hand?'あり':'なし'}</b>${S.hand?'相手の丈夫さが、25%へっています':'押すと、相手の丈夫さを25%へらします'}</div>`,()=>{S.hand=!S.hand;save();openHub()});
  const ok=ready(S);const g=el('button','go wide',ok?(b.rule==='all'&&S.from===btId()&&S.fi?SEAT[S.fi]+'戦から、試合開始 ▶':'試合開始 ▶'):'車が、まだ組み立て途中です',()=>fight_(b));g.disabled=!ok}
 else if(!clr){el('h2','',L.slice(1));el('button','go wide','話を進める ▶',next_)}
 const r=el('div','rw','');for(const[t,f]of[['車を作る',()=>storyGarage()],[`ガチャ<br>${S.coins}コイン`,()=>toGacha(openHub)],['練習試合',practice]]){const k=document.createElement('button');k.innerHTML=t;k.onclick=()=>{SE.tap();f()};if(t[0]==='ガ'&&S.coins>=COST)k.className='on';r.append(k)}
 cv.forEach(([q,l,t])=>mini(q,l,t));const[g,W,H]=fit($('hcv'));scene.full=S.fl.seat==='back'&&clr;scene(g,W,H,bgNow());const ch=c.getBoundingClientRect(),land=ch.left>W*.3,ax=land?ch.left/2:W/2,top=say?150:70,av=(land?H:ch.top)-top,z=Math.min((land?ch.left:W)*.6/5,av*.72/3.4,80);if(z>14){g.save();g.translate(ax,(land?H*.72:ch.top)-z*1.5);g.scale(z,z);g.fillStyle='rgba(20,28,28,.22)';g.beginPath();g.ellipse(0,1.36,3.2,.2,0,0,TAU);g.fill();const xs=S.car.map(p=>p.c),ys=S.car.map(p=>p.r),mx=(Math.min(...xs)+Math.max(...xs))/2,by=Math.max(...ys);for(const p of S.car){g.save();g.translate(p.c-mx,p.r-by+.8);part(g,p);g.restore()}g.restore()}}
function plan(b,i){const P=planOf(b),k=P.o[i],it=[];if(k==='me')it.push({n:'ガクの車',d:'車を作りかえる',car:S.car,f:storyGarage});else MATE[k].forEach((m,v)=>it.push({n:'作戦：'+m.n,d:m.h+'<br>切り札：'+SPECIALS[m.sp].n,car:m.car,on:P.v[k]===v,f:()=>{P.v[k]=v;save();openHub()}}));
 if(b.rule==='ko'){it.push({sec:'出る順番'});[0,1,2].forEach(n=>it.push({n:`${n+1}番目に出る`,d:'',on:n===i,f:()=>{P.o.splice(i,1);P.o.splice(n,0,k);save();openHub()}}))}sheet(k==='me'?'ガク':PP[k].n,it)}
function storyGarage(){const b=bt(),fs=b&&foesOf(b),n=b&&b.rule==='all'?2:0;openGarage({title:'車を作る',foe:b?fs[n]:null,stage:b?(Array.isArray(b.stage)?b.stage[n]:b.stage):null,go:'決定',ok:openHub,back:openHub,gacha:true})}
function fight_(b){const id=btId(),from=b.rule==='all'&&S.from===id?S.fi:0,free_=line().endsWith('?');match({from,rule:b.rule,me:teamOf(b),foe:foesOf(b),hand:S.hand,stage:b.stage,lv:true,final:b.final,quit:openHub,done:(win,dr)=>{const ok=win||free_,first=win&&!S.won.includes(id);if(first)S.won.push(id);const pay=payOf(win,dr,first);if(win)S.rec.w++;if(ok){S.fl[id]=win?'w':'l';S.lose=0;S.hand=false;S.i++;save();return{pay,first,t:win?'':'この試合は、負けても話が進みます',btn:[['つづきへ ▶',()=>run_(),1]]}}
  S.lose++;hubSay=b.lose;if(b.rule==='all'){S.from=id;S.fi=M.i}save();return{pay,t:b.rule==='all'&&M.i?`勝った試合は、そのまま残ります。次は${SEAT[M.i]}戦から`:'',btn:[['車を直す',openHub,1],['もう一度',()=>fight_(b)]]}}})}
function practice(){const n=Math.min(FOES.length,3+S.ch*2+(S.ch>=CH.length?9:0));sheet('練習試合',[{sec:'はじめて勝つと200コイン。次からは80コイン'},...FOES.slice(0,n).map(f=>({n:f.n+(S.won.includes(f.n)?'　勝利ずみ':''),d:`${f.h}<br>切り札：${SPECIALS[f.sp].n}`,car:f.car,team:1,no:!ready(S),f:()=>{const go=()=>match({rule:'one',me:[{n:'ガク',car:S.car,sp:S.sp}],foe:[f],lv:true,quit:openHub,done:(win,dr)=>{const first=win&&!S.won.includes(f.n);if(first)S.won.push(f.n);return{pay:payOf(win,dr,first),first,btn:[['もどる',openHub,1],['もう一度',go]]}}});go()}}))])}
$('hbk').onclick=()=>{SE.tap();openTitle()};$('hset').onclick=()=>{SE.tap();opts()};
