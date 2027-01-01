// ===== フリー対戦 =====
// 車の番号 f0〜:フリー用の車 / s01:セーブ0の車1 / m0〜:見本 / c0〜:コンピュータの車 / k:もらったコード / r:おまかせ
function pick(id){const n=+id.slice(1);if(id[0]==='f'){const x=A.free.slots[n];return{n:'フリー'+'ABC'[n],car:x.car,sp:x.sp}}
 if(id[0]==='s'){const s=A.st[+id[1]],x=s&&s.slots[+id[2]];return x&&{n:`セーブ${+id[1]+1}の${'ABC'[+id[2]]}`,car:x.car,sp:x.sp}}
 if(id[0]==='m')return SAMPLES[n];if(id[0]==='c')return FOES[n];if(id[0]==='k')return dec(id.slice(1))&&{n:'コードの車',...dec(id.slice(1))};if(id[0]==='r')return{n:'おまかせ',rnd:true,sp:'boost',car:[{t:'C',j:'w',c:0,r:0}]}}
const real=x=>x.rnd?FOES[Math.random()*FOES.length|0]:x,okCar=(id,x)=>x&&(id[0]==='f'?!lackFree(x.car).length&&sound(x):sound(x));
const lackFree=l=>{const s=S;S=A.free;const r=lack(l);S=s;return r};
function openFree(){use(A.free);show('free');bgm('shop');drawFree()}
function drawFree(){const F=A.fr,L=$('frl');for(const k of['me','foe'])F[k]=F[k].map((id,i)=>pick(id)?id:k==='me'?'f0':'c'+i);if(F.who==='2p')F.foe=F.foe.map((id,i)=>/^[cr]/.test(id)?'f'+i:id);
 L.innerHTML='';const sec=t=>{const d=document.createElement('div');d.className='sec';d.textContent=t;L.append(d)},row=(l,cur,f)=>{const d=document.createElement('div');d.className='rw';for(const[k,t]of l){const b=document.createElement('button');b.textContent=t;b.className=k===cur?'on':'';b.onclick=()=>{SE.tap();f(k);store();drawFree()};d.append(b)}L.append(d)},cv=[];
 row([['cpu','コンピュータと'],['2p','2人で対戦']],F.who,k=>{F.who=k;if(k==='cpu')F.foe=['c0','c1','c2']});
 row([['one','1対1'],['streak','3連戦'],['ko','勝ち抜き戦']],F.rule,k=>F.rule=k);const nt=document.createElement('div');nt.textContent=RULES[F.rule].d;L.append(nt);
 const team=(k,t,n,tm)=>{sec(t);const d=document.createElement('div');d.className='tm';for(let i=0;i<3;i++){const b=document.createElement('button'),x=pick(F[k][i]),c=document.createElement('canvas');if(i>=n){b.className='x';b.disabled=true;b.textContent='使いません'}else{b.append(c,x.n);if(!okCar(F[k][i],x)){const w=document.createElement('div');w.className='warn';w.textContent='組み立て途中';b.append(w)}b.onclick=()=>{SE.tap();choose(k,i)};cv.push([c,x,tm])}d.append(b)}L.append(d)};
 team('me',F.who==='2p'?'1Pのチーム':'自分のチーム',F.rule==='ko'?3:1,0);team('foe',F.who==='2p'?'2Pのチーム':'相手のチーム',F.rule==='one'?1:3,1);
 const s=document.createElement('button');s.className='opt';s.innerHTML=`<div><b>ステージ：${F.stage==='any'?'おまかせ':STAGES[F.stage].n} ▾</b>${F.stage==='any'?'始まるまで、どこか分からない':STAGES[F.stage].d}</div>`;s.onclick=()=>{SE.tap();sheet('ステージを選ぶ',[...Object.keys(STAGES).map(k=>({n:STAGES[k].n,d:STAGES[k].d,on:k===F.stage,f:()=>{F.stage=k;store();drawFree()}})),{n:'おまかせ',d:'どこになるかは、始まってのお楽しみ',on:F.stage==='any',f:()=>{F.stage='any';store();drawFree()}}])};L.append(s);
 const bad=[...F.me.slice(0,F.rule==='ko'?3:1),...F.foe.slice(0,F.rule==='one'?1:3)].some(id=>!okCar(id,pick(id)));$('frgo').disabled=bad;
 cv.forEach(([c,x,t])=>{if(x.rnd){const[g,w,h]=fit(c);g.font='800 34px sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('？',w/2,h/2+12)}else mini(c,x.car,t)})}
function choose(k,i){const F=A.fr,set=id=>()=>{F[k][i]=id;store();drawFree()},it=[],add=(id,d)=>{const x=pick(id);if(x)it.push({n:x.n,d:d||'切り札：'+SPECIALS[x.sp].n,car:x.car,team:k==='foe'?1:0,on:F[k][i]===id,no:!okCar(id,x),f:set(id)})};
 if(k==='foe'&&F.who==='cpu'){it.push({sec:'コンピュータの車'},{n:'おまかせ',d:'だれが来るか分からない',on:F[k][i]==='r0',f:set('r0')});FOES.forEach((f,n)=>add('c'+n,f.h))}
 it.push({sec:'フリー対戦用の車'});for(let n=0;n<3;n++)add('f'+n);A.st.forEach((s,n)=>{if(s){it.push({sec:`ストーリーのセーブ${n+1}の車`});for(let q=0;q<3;q++)add(`s${n}${q}`)}});it.push({sec:'見本の車'});SAMPLES.forEach((f,n)=>add('m'+n,f.h));
 it.push({sec:'友だちの車'},{n:'車コードで呼ぶ',d:'もらった文字を貼りつける',f:()=>code((x,t)=>{F[k][i]='k'+t;store();drawFree()})});sheet('車を選ぶ',it)}
$('frgo').onclick=()=>{const F=A.fr,two=F.who==='2p',me=F.me.slice(0,F.rule==='ko'?3:1).map(pick),foe=F.foe.slice(0,F.rule==='one'?1:3).map(pick),go=()=>{const ks=Object.keys(STAGES);match({rule:F.rule,two,me:me.map(x=>({...x,n:two?'1P '+x.n:x.n})),foe:foe.map(real).map(x=>({...x,n:two?'2P '+x.n:x.n})),stage:F.stage==='any'?ks[Math.random()*ks.length|0]:F.stage,done:()=>({btn:[['えらび直す',openFree],['もう一度',go,1]]}),quit:openFree})};SE.tap();go()};
$('fed').onclick=()=>{SE.tap();freeGarage()};$('fcode').onclick=()=>{SE.tap();code()};
function freeGarage(){use(A.free);openGarage({title:'フリー対戦用の車',go:'これで決定',ok:openFree,back:openFree});if(!A.clear){note='ストーリーで手に入れた部品が使えます。クリアすると、全部の部品が使えます';draw()}}
// 車コード：1部品5文字（種類・色違い・つなぎ方・列・行）。前の版の4文字のコードも読める
const enc=()=>'GSN2-'+Object.keys(SPECIALS).indexOf(S.sp)+S.car.map(p=>p.t+(p.v||0)+p.j+p.c+p.r).join('');
function dec(t){t=t.replace(/\s/g,'');let m=/^GSN2-([0-3])((?:[A-Z]\d[wsmr][0-5][0-3])+)$/.exec(t),n=5;if(!m){m=/^GSN1-([0-3])((?:[A-Z][wsmr][0-5][0-3])+)$/.exec(t);n=4}if(!m)return null;
 const l=m[2].match(new RegExp(`.{${n}}`,'g')).map(x=>n===5?{t:x[0],v:+x[1],j:x[2],c:+x[3],r:+x[4]}:{t:x[0],v:0,j:x[1],c:+x[2],r:+x[3]});
 if(l.some(p=>!ST(p))||used(l,'C')!==1||new Set(l.map(p=>p.c+'-'+p.r)).size!==l.length||!sound({car:l}))return null;return{car:l,sp:Object.keys(SPECIALS)[m[1]]}}
function code(cb){const e=$('sheet');e.querySelector('h2').textContent='車コード';e.querySelector('.body').innerHTML=`<div class="sec">「フリー${'ABC'[A.free.cur]}」のコード</div><textarea id="k1" readonly></textarea><div class="row"><button id="kc">コピーする</button></div><div class="sec">もらったコードを貼る</div><textarea id="k2" placeholder="GSN2-…"></textarea><div class="row"><button id="kf" class="main">相手にする</button></div><div id="km">貼った車は、相手のチームの1台目に入ります</div>`;$('k1').value=enc();if(cb)$('km').textContent='';
 $('kc').onclick=()=>{const t=$('k1');t.focus();t.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}const done=o=>$('kc').textContent=o?'コピーしました':'文字を長押しでコピーしてください';if(ok)done(1);else if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>done(1),()=>done(0));else done(0);SE.tap()};
 $('kf').onclick=()=>{const t=$('k2').value.replace(/\s/g,''),x=dec(t);if(!x){SE.no();$('km').textContent='コードを読み取れません。全部コピーできているか確かめてください';return}SE.tap();e.classList.remove('show');if(cb)cb(x,t);else{A.fr.foe[0]='k'+t;store();drawFree()}};e.classList.add('show')}
// ===== ガチャ勝ち抜き =====（決まった回数だけ引いて、その部品だけで勝ち進む）
function openDraft(){show('draft');bgm('shop');const L=$('dfl'),D=A.draft;L.innerHTML=`<div>決まった回数だけガチャを引き、出た部品と、車体・タイヤだけで車を作ります。負けるまでに、何台たおせるか？</div><div>1回勝つと、2回だけ引き足せます。</div><div class="sec">最高記録　${A.best}台</div>`;
 const b=(t,d,f,c)=>{const e=document.createElement('button');e.className='opt'+(c?' on':'');e.innerHTML=`<div><b>${t}</b>${d}</div>`;e.onclick=()=>{SE.tap();f()};L.append(e)};
 if(D)b('つづきから ▶',`いま${D.win}台に勝っています`,draftGo,1);
 const s=document.createElement('div');s.className='sec';s.textContent=D?'新しく始める（つづきは消えます）':'引く回数を選ぶ';L.append(s);
 for(const[n,t]of[[16,'やさしい'],[12,'ふつう'],[8,'むずかしい']])b(`${n}回引く`,t,()=>{A.draft={kind:'draft',slots:[{car:[{t:'C',v:0,j:'w',c:1,r:1}],sp:'boost'}],cur:0,got:{},win:0,n,foe:null};use(A.draft);nextDraft();reveal(n)})}
function nextDraft(){const D=A.draft,f=Math.min(FOES.length-1,Math.max(0,D.win+(Math.random()*3|0)-1)),ks=Object.keys(STAGES);D.foe=f;D.stage=D.win<1?'desk':ks[Math.random()*ks.length|0]}
function reveal(n){const D=A.draft,l=[];for(let i=0;i<n;i++){let s=POOL.reduce((a,t)=>a+[10,7,5,5][STAT[t].rare||0],0)*Math.random(),t;for(t of POOL)if((s-=[10,7,5,5][STAT[t].rare||0])<0)break;D.got[t]=(D.got[t]||0)+1;l.push(t)}save();
 const e=$('sheet');e.querySelector('h2').textContent=`${n}回分のガチャ`;const b=e.querySelector('.body');b.innerHTML='<div class="grid"></div><button class="main" style="min-height:54px;font-weight:800">この部品で作る ▶</button>';const cs=l.map((t,i)=>{const d=document.createElement('div'),c=document.createElement('canvas');d.style.animationDelay=(S_fx()?i*.07:0)+'s';d.append(c,short(t));b.firstChild.append(d);return[c,t]});b.lastChild.onclick=()=>{SE.tap();draftGo()};show('garage');draftGarage();e.classList.add('show');cs.forEach(([c,t])=>{c.style.width=c.style.height='44px';const g=c.getContext('2d'),d=2;c.width=c.height=88;g.scale(d*44/32,d*44/32);if(t[0]==='H'){g.translate(16,23);g.scale(15,15)}else{g.translate(t[0]==='J'?19:14,18);g.scale(21,21)}part(g,t)});SE.ratch();SE.open(true)}
const S_fx=()=>A.fx;
function draftGarage(){const D=A.draft;use(D);openGarage({title:`${D.win}勝中`,foe:FOES[D.foe],stage:D.stage,go:'出撃',back:openDraft,ok:()=>match({rule:'one',me:[{n:'自分',car:D.car,sp:D.sp}],foe:[FOES[D.foe]],stage:D.stage,quit:draftGo,done:(win,dr)=>{if(win){D.win++;A.best=Math.max(A.best,D.win);nextDraft();store();return{t:`${D.win}台に勝ちました。2回引き足せます`,btn:[['2回引く ▶',()=>reveal(2),1]]}}
 if(dr)return{t:'引き分けは、もう一度戦えます',btn:[['車を直す',draftGo,1]]};const n=D.win;A.draft=null;use(A.free);store();return{t:`記録　${n}台（最高　${A.best}台）`,btn:[['おわる',openDraft,1]]}}})})}
const draftGo=draftGarage;
