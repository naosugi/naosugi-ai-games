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
 row([['own','作ってある車で'],['gacha','その場でガチャ']],F.how||'own',k=>F.how=k);const ga=F.how==='gacha';$('frgo').textContent=ga?'ガチャを引く ▶':'対戦開始';
 if(ga){drawFg(L,sec,row);return stageRow(L)}
 row([['one','1対1'],['streak','3連戦'],['ko','勝ち抜き戦']],F.rule,k=>F.rule=k);const nt=document.createElement('div');nt.textContent=RULES[F.rule].d;L.append(nt);
 const team=(k,t,n,tm)=>{sec(t);const d=document.createElement('div');d.className='tm';for(let i=0;i<3;i++){const b=document.createElement('button'),x=pick(F[k][i]),c=document.createElement('canvas');if(i>=n){b.className='x';b.disabled=true;b.textContent='使いません'}else{b.append(c,x.n);if(!okCar(F[k][i],x)){const w=document.createElement('div');w.className='warn';w.textContent='組み立て途中';b.append(w)}b.onclick=()=>{SE.tap();choose(k,i)};cv.push([c,x,tm])}d.append(b)}L.append(d)};
 team('me',F.who==='2p'?'1Pのチーム':'自分のチーム',F.rule==='ko'?3:1,0);team('foe',F.who==='2p'?'2Pのチーム':'相手のチーム',F.rule==='one'?1:3,1);
 stageRow(L);
 const bad=[...F.me.slice(0,F.rule==='ko'?3:1),...F.foe.slice(0,F.rule==='one'?1:3)].some(id=>!okCar(id,pick(id)));$('frgo').disabled=bad;
 cv.forEach(([c,x,t])=>{if(x.rnd){const[g,w,h]=fit(c);g.font='800 34px sans-serif';g.textAlign='center';g.fillStyle=INK;g.fillText('？',w/2,h/2+12)}else mini(c,x.car,t)})}
function stageRow(L){const F=A.fr;
 const s=document.createElement('button');s.className='opt';s.innerHTML=`<div><b>ステージ：${F.stage==='any'?'おまかせ':STAGES[F.stage].n} ▾</b>${F.stage==='any'?'始まるまで、どこか分からない':STAGES[F.stage].d}</div>`;s.onclick=()=>{SE.tap();sheet('ステージを選ぶ',[...Object.keys(STAGES).map(k=>({n:STAGES[k].n,d:STAGES[k].d,on:k===F.stage,f:()=>{F.stage=k;store();drawFree()}})),{n:'おまかせ',d:'どこになるかは、始まってのお楽しみ',on:F.stage==='any',f:()=>{F.stage='any';store();drawFree()}}])};L.append(s);}
function choose(k,i){const F=A.fr,set=id=>()=>{F[k][i]=id;store();drawFree()},it=[],add=(id,d)=>{const x=pick(id);if(x)it.push({n:x.n,d:d||'切り札：'+SPECIALS[x.sp].n,car:x.car,team:k==='foe'?1:0,on:F[k][i]===id,no:!okCar(id,x),f:set(id)})};
 if(k==='foe'&&F.who==='cpu'){it.push({sec:'コンピュータの車'},{n:'おまかせ',d:'だれが来るか分からない',on:F[k][i]==='r0',f:set('r0')});FOES.forEach((f,n)=>add('c'+n,f.h))}
 it.push({sec:'フリー対戦用の車'});for(let n=0;n<3;n++)add('f'+n);A.st.forEach((s,n)=>{if(s){it.push({sec:`ストーリーのセーブ${n+1}の車`});for(let q=0;q<3;q++)add(`s${n}${q}`)}});it.push({sec:'見本の車'});SAMPLES.forEach((f,n)=>add('m'+n,f.h));
 it.push({sec:'友だちの車'},{n:'車コードで呼ぶ',d:'もらった文字を貼りつける',f:()=>code((x,t)=>{F[k][i]='k'+t;store();drawFree()})});sheet('車を選ぶ',it)}
$('frgo').onclick=()=>{if(A.fr.how==='gacha'){SE.tap();return fgStart()}const F=A.fr,two=F.who==='2p',me=F.me.slice(0,F.rule==='ko'?3:1).map(pick),foe=F.foe.slice(0,F.rule==='one'?1:3).map(pick),go=()=>{const ks=Object.keys(STAGES);match({rule:F.rule,two,me:me.map(x=>({...x,n:two?'1P '+x.n:x.n})),foe:foe.map(real).map(x=>({...x,n:two?'2P '+x.n:x.n})),stage:F.stage==='any'?ks[Math.random()*ks.length|0]:F.stage,done:()=>({btn:[['えらび直す',openFree],['もう一度',go,1]]}),quit:openFree})};SE.tap();go()};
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
// n回引いて、出た部品をならべて見せる。D:部品を受け取る記録  go:そのあと
function roll(D,n){const l=[];for(let i=0;i<n;i++){let s=POOL.reduce((a,t)=>a+[10,7,5,5][STAT[t].rare||0],0)*Math.random(),t;for(t of POOL)if((s-=[10,7,5,5][STAT[t].rare||0])<0)break;D.got[t]=(D.got[t]||0)+1;l.push(t)}return l}
function reveal(n,D=A.draft,go=draftGo,name=''){const l=roll(D,n);save();
 const e=$('sheet');e.querySelector('h2').textContent=`${name}${n}回分のガチャ`;const b=e.querySelector('.body');b.innerHTML='<div class="grid"></div><button class="main" style="min-height:54px;font-weight:800;position:sticky;bottom:0;flex:none">この部品で作る ▶</button>';const cs=l.map((t,i)=>{const d=document.createElement('div'),c=document.createElement('canvas');d.style.animationDelay=(S_fx()?i*.07:0)+'s';d.append(c,short(t));b.firstChild.append(d);return[c,t]});b.lastChild.onclick=()=>{SE.tap();go()};go();e.classList.add('show');cs.forEach(([c,t])=>{c.style.width=c.style.height='44px';const g=c.getContext('2d'),d=2;c.width=c.height=88;g.scale(d*44/32,d*44/32);if(t[0]==='H'){g.translate(16,23);g.scale(15,15)}else{g.translate(t[0]==='J'?19:14,18);g.scale(21,21)}part(g,t)});SE.ratch();SE.open(true)}
const S_fx=()=>A.fx;
function draftGarage(){const D=A.draft;use(D);openGarage({title:`${D.win}勝中`,foe:FOES[D.foe],stage:D.stage,go:'出撃',back:openDraft,ok:()=>match({rule:'one',me:[{n:'自分',car:D.car,sp:D.sp}],foe:[FOES[D.foe]],stage:D.stage,quit:draftGo,done:(win,dr)=>{if(win){D.win++;A.best=Math.max(A.best,D.win);nextDraft();store();return{t:`${D.win}台に勝ちました。2回引き足せます`,btn:[['2回引く ▶',()=>reveal(2),1]]}}
 if(dr)return{t:'引き分けは、もう一度戦えます',btn:[['車を直す',draftGo,1]]};const n=D.win;A.draft=null;use(A.free);store();return{t:`記録　${n}台（最高　${A.best}台）`,btn:[['おわる',openDraft,1]]}}})})}
const draftGo=draftGarage;

// ===== その場でガチャ =====（フリー対戦。両者が同じ回数だけ引き、出た部品だけで組んで戦う）
// 記録は A.fg に置き、とちゅうで閉じても組み立ての続きから始められる
const blank=()=>({kind:'draft',slots:[{car:[{t:'C',v:0,j:'w',c:1,r:1}],sp:'boost'}],cur:0,got:{}});
function drawFg(L,sec,row){const F=A.fr,D=A.fg,two=F.who==='2p',d=document.createElement('div');F.n=F.n||12;
 d.textContent=two?'1Pと2Pが、同じ回数だけガチャを引きます。出た部品と、車体・タイヤだけで、交代で車を作ります。':'コンピュータも、同じ回数だけガチャを引いて車を作ります。使えるのは、出た部品と、車体・タイヤだけです。';L.append(d);
 if(D){const b=document.createElement('button');b.className='opt on';b.innerHTML=`<div><b>組み立ての続きから ▶</b>${D.two?'2人で対戦':RULES[D.rule].n}・${D.n}回・${STAGES[D.stage].n}<br>新しく引くと、この続きは消えます</div>`;b.onclick=()=>{SE.tap();fgGarage()};L.append(b)}
 sec('引く回数');row([[8,'8回'],[12,'12回'],[16,'16回']],F.n,k=>F.n=k);if(!two){sec('ルール');row([['one','1対1'],['streak','3連戦']],F.rule==='streak'?'streak':'one',k=>F.rule=k)}$('frgo').disabled=false}
function fgStart(){const F=A.fr,ks=Object.keys(STAGES),two=F.who==='2p',rule=!two&&F.rule==='streak'?'streak':'one';
 const D=A.fg={n:F.n||12,two,rule,stage:F.stage==='any'?ks[Math.random()*ks.length|0]:F.stage,turn:0,sides:[blank(),blank()],foes:[]};
 if(!two)fgCpu(D);use(D.sides[0]);reveal(D.n,D.sides[0],fgGarage,two?'1P：':'')}
// コンピュータの車づくり。引いた部品を置き場所ごとにでたらめに並べた案をいくつも作り、試し走りでいちばん勝てた物を選ぶ
function cpuTry(g){const bag=POOL.flatMap(t=>Array(Math.min(3,g[t]||0)).fill(t)).sort(()=>Math.random()-.5),take=f=>{const i=bag.findIndex(t=>f.includes(t[0]));return i<0?null:bag.splice(i,1)[0]},
  l=[{t:'C',v:0,j:'w',c:1,r:1}],put=(t,c,r,j='w')=>{if(!t)return;const x={...idp(t),j,c,r},k=[...l,x];if(sumOf(k,'w')<=MAXW+.001&&sumOf(k,'p')<=MAXP)l.push(x)},any=a=>a[Math.random()*a.length|0],long=Math.random()<.6;
 put('B',2,1);put('B',1,2);put('B',2,2);if(long)put('B',3,2);put(take('T')||'T',1,3);put(take('T')||'T',long?3:2,3);const f=long?4:3;
 put(take('DWX')||take('DWXAPB'),f,2,any(['w','w','s','m']));put(take(any(['DX','DWA','HPY','GM'])),3,1,any(['w','w','s']));if(Math.random()<.7)put(take('T')||'T',long?2:3,3);
 put(take('GMSJEQYORLZNF'),1,0);put(take('GMSJEQYORLZNF'),2,0);put(take('BJGF'),0,1);return sound({car:l})?{car:l,sp:any(l.some(p=>'GM'.includes(p.t))?['boost','salvo','shield']:['boost','boost','shield','eject'])}:null}
function fgCpu(D){const N=D.rule==='streak'?3:1,one=i=>{const g={got:{}};roll(g,D.n);const c=[];for(let k=0;k<60&&c.length<8;k++){const x=cpuTry(g.got);if(x)c.push({...x,w:0})}if(!c.length)c.push({car:clone(FOES[0].car),sp:'boost',w:0});return{c,i,k:0}},
  jobs=Array.from({length:N},(_,i)=>one(i)),ref=[FOES[1],FOES[4],FOES[7]];
 // 試し走りは画面を止めないように、1試合ずつ分けて行う
 const step=()=>{const J=jobs.find(j=>!j.ok);if(!J)return true;const c=J.c[Math.floor(J.k/3)],b=new Battle(c.car,ref[J.k%3].car,c.sp,ref[J.k%3].sp,20,D.stage);let n=0;while(!b.over&&n++<1500){b.step([true,true]);b.ev=[]}c.w+=b.over?b.over.w===0?1:b.over.w<0?.5:0:0;if(++J.k>=J.c.length*3){J.ok=true;const t=J.c.sort((a,b)=>b.w-a.w)[0];D.foes[J.i]={n:N>1?`コンピュータ${J.i+1}`:'コンピュータ',h:'ガチャで引いた部品の車',car:t.car,sp:t.sp}}return jobs.every(j=>j.ok)};
 fgCpu.now=()=>{while(!step());fgCpu.now=null;store()};const tick=()=>{if(!fgCpu.now||A.fg!==D)return;if(run&&!Q.demo)return setTimeout(tick,500);if(step()){fgCpu.now=null;store();if(scr==='garage'&&S===D.sides[0])fgFoe()}else setTimeout(tick,24)};setTimeout(tick,700)}
const fgFoe=()=>{if(A.fg.foes[0]){GX.foe=A.fg.foes[0];draw()}};
function fgGarage(){const D=A.fg,k=D.turn,two=D.two;if(!two&&D.foes.filter(Boolean).length<(D.rule==='streak'?3:1)&&!fgCpu.now)fgCpu(D);use(D.sides[k]);const open=$('sheet').classList.contains('show');
 openGarage({title:two?`${k+1}Pの車`:'ガチャの車',foe:two?null:D.foes[0]||null,stage:D.stage,go:two&&!k?'2Pへ ▶':'対戦開始',back:openFree,ok:()=>{if(two&&!k)return sheet('2Pに、わたしてください',[{n:Object.keys(D.sides[1].got).length?'2Pが、車を直す ▶':'2Pが、ガチャを引く ▶',d:Object.keys(D.sides[1].got).length?'さっき引いた部品で、組み直します':`${D.n}回引いて、車を作ります`,on:true,f:()=>{D.turn=1;const s=D.sides[1];use(s);if(Object.keys(s.got).length){store();fgGarage()}else reveal(D.n,s,fgGarage,'2P：')}}]);fgFight()}});
 if(two||!D.foes[0]){note=`場所は「${STAGES[D.stage].n}」。${STAGES[D.stage].d}`;draw()}}
function fgFight(){const D=A.fg;if(!D.two&&fgCpu.now)fgCpu.now();const x=i=>({car:D.sides[i].slots[0].car,sp:D.sides[i].slots[0].sp}),again=()=>{D.turn=0;store();fgGarage()};
 match({rule:D.rule,two:D.two,me:[{n:D.two?'1P':'自分',...x(0)}],foe:D.two?[{n:'2P',...x(1)}]:D.foes,stage:D.stage,quit:again,done:()=>({btn:[['引き直す',fgStart],['組み直す',again],['もう一度',fgFight,1]]})})}
