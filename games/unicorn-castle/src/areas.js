/* ---------- にわ以外のエリアの目標 ----------
 エリアごとに3つ。遊び方が似ないように、あつめる・順番どおり・だれかのために、を混ぜる。
 ごほうびは「おめかし」（だれの頭にものせられる）。3つそろうと、そのエリアの色のドレス。
 みんなで遊ぶ間は出さない（くらべたり急いだりしないため） */
const ac=id=>(SV.ac&&SV.ac[id])||0,st=id=>((SV.as&&SV.as[id])||[]);
const G3=(ar,L)=>L.map(([id,nm,ic,n,re,at,set])=>({id,nm,ic,n,re,at,ar,set,c:()=>set?st(id).length:ac(id)}));
const SG={
 forest:G3('forest',[['f1','どうぶつに ごはん','cherry',6,'bird','berry'],['f2','ひかる きのこ','mush',6,'tul1','mush2'],['f3','はくちょうで おはなあつめ','swan',5,'fl1','swan']]),
 room:G3('room',[['r1','みんなに おめかし','hatB',3,'rose','abowB',1],['r2','ベッドで ほしキャッチ','canopy',6,'star','canopy'],['r3','おかたづけ','purse',6,'teddy','rgift']]),
 kitchen:G3('kitchen',[['k1','ちゅうもん ケーキ','cakeB',6,'straw','bigcake'],['k2','やきたて おやつ','oven',6,'cookie','oven'],['k3','みんなで いただきます','cakeC',5,'teapot','bigcake']]),
 hall:G3('hall',[['h1','ひかる けんばん','music',8,'candle','keys'],['h2','みんなで ダンス','piano',5,'heart','piano',1],['h3','おはな キャッチ','bouq',6,'bouq','hbouq']]),
 tower:G3('tower',[['t1','くすりの はっけん','potP',5,'potP','pot',1],['t2','せいざを みる','teles',4,'moon','teles',1],['t3','まいごの ほし','gStar',5,'gStar','orb',1]])};
const ADR={forest:'dressGr',room:'dressRe',kitchen:'dressOr',hall:'dressIn',tower:'dressTe'};
const allGoals=()=>GG.concat(...Object.values(SG));

function prog(id,x,y,key){if(mp||!started)return;const g=goal(id);if(SV.done.includes(id)||g.c()>=g.n)return;
 if(g.set){SV.as=SV.as||{};const L=SV.as[id]=SV.as[id]||[];if(L.includes(key))return;L.push(key)}else{SV.ac=SV.ac||{};SV.ac[id]=ac(id)+1}award(id,x,y,g.ic)}
const on=id=>!mp&&stage!=='garden'&&SV.goal===id&&!SV.done.includes(id)&&goal(id).c()<goal(id).n;

function giveAcc(k){const h=by.himari;SV.ax=SV.ax||[];if(!SV.ax.includes(k))SV.ax.push(k);save();lock=3.2;releaseAll();h.wk=null;camTo=h.x-VW/2;sfx('big');flyers.push({img:k,big:2,x:VW/2,y:360,t:0,to:()=>[sx(h),h.y-h.z-h.h],done:()=>{wearAcc(h,k);talk(h,'あたらしい おめかし！',2.2)}})}
function areaCheck(ar){const id='area_'+ar;if(!SG[ar]||SV.done.includes(id)||!SG[ar].every(g=>SV.done.includes(g.id)))return;Q.push({id,f:()=>{SV.done.push(id);save();giveDress(ADR[ar]);[.2,.7].forEach(t=>after(t,()=>fireworks({x:cam+VW/2})));people().forEach((o,i)=>after(.3+i*.12,()=>{hop(o,520);heart(o)}))}})}

function areaGuide(g){const my=++gn;SV.goal=g.id;save();bar(-1,g.id);say(g.nm);let o=by[g.at];
 if(g.id==='f2')o=by['mush'+tgt('f2')];if(g.id==='k1'&&!CK.done)o=by['k'+ORD[ac('k1')%6]];if(g.id==='t3')o=O.find(q=>q.id.startsWith('hs')&&!q.hidden)||o;if(g.id==='r3')o=O.find(q=>q.id.startsWith('toy')&&!q.hidden)||o;
 camTo=clamp((g.id==='k1'?by.bigcake:o).x-VW/2,0,cmax());after(.9,()=>{if(my!==gn||lock>0)return;glint(o);sfx('twinkle');if(SV.done.includes(g.id))wearAcc(by.himari,g.re)})}

// ひかる物を順番に押す遊び。まちがえても何も減らない
const SEQM=[0,1,2,3,4,2],SEQK=[0,2,4,2,4,5,7,4],ORD=['straw','star','grape','heart','cookie','cherry'];
const tgt=id=>id==='f2'?SEQM[ac('f2')%6]:SEQK[ac('h1')%8];
const LY=[640,760,900,1040,1160];
function ring(g,x,y,r){const k=1+Math.sin(T*6)*.09;g.save();g.translate(x,y);g.globalAlpha=.9;g.strokeStyle='#ffd23f';g.lineWidth=9;g.beginPath();g.arc(0,0,r*k,0,7);g.stroke();ln(g,'#fff',3);g.translate(0,-r-30+Math.sin(T*6)*8);g.fillStyle='#ffd23f';g.beginPath();g.moveTo(-17,-12);g.lineTo(17,-12);g.lineTo(0,16);g.closePath();g.fill();ln(g,'#b0567a',4);g.restore()}
function areaBack(g){if(stage==='forest'&&!mp&&!SV.done.includes('f3'))LY.forEach((x,i)=>{if(i<ac('f3')||ac('f3')>=5)return;g.save();g.translate(X(x,1),692+Math.sin(T*2+i)*3);dI(g,'fl1',50);g.restore()})}
function areaFront(g){if(mp||lock>0)return;if(on('f2')){const m=by['mush'+tgt('f2')];ring(g,sx(m),m.y-m.h*.55,58)}
 if(on('h1'))ring(g,X(KX+(tgt('h1')+.5)*KW,1),655,40);
 if(on('k1')&&!CK.done){const k=ORD[ac('k1')%6],o=by['k'+k];if(!o.held)ring(g,sx(o),o.y-36,50);wishD(['nyaro',k])}
 if(stage==='room'&&!SV.done.includes('r2')&&ac('r2')<6){const x=X(by.canopy.x+Math.sin(ac('r2')*2.1)*70,1);g.save();g.translate(x,150+Math.sin(T*3)*8);g.rotate(Math.sin(T*2)*.2);dI(g,'star',on('r2')?92:70);g.restore()}
 if(on('f3')&&!by.swan.rider)ring(g,sx(by.swan),by.swan.y-70,84);
 if(on('t2')&&!con)ring(g,sx(by.teles),by.teles.y-130,100);if(on('h3')&&!P.some(p=>p.k==='fruit'))ring(g,sx(by.hbouq),by.hbouq.y-85,86);if(on('k2')&&!(by.oven.bk>T)&&!P.some(p=>p.k==='fruit'))ring(g,sx(by.oven),by.oven.y-130,96);if(on('f1'))ring(g,sx(by.berry),by.berry.y-75,84);
 if(on('h2')&&!song)for(const o of people())if(!st('h2').includes(o.id)&&!o.held&&!o.on)ring(g,sx(o),o.y-o.z-o.h-16,16)}
function areaStep(dt){if(mp)return;if(stage==='forest'&&by.swan.rider&&ac('f3')<5){const i=LY.findIndex((x,i)=>i>=ac('f3')&&Math.abs(x-by.swan.x)<34);if(i>=0){const c=ac('f3');[LY[c],LY[i]]=[LY[i],LY[c]];burst(by.swan.x,650,10,'petal',28,260);prog('f3',by.swan.x,650)}}}
const TOY=[['ball',490,655],['teddy',590,612],['spell',800,612],['cup',862,680],['bowB',1090,690],['purse',1105,606]];
function areaBuild(){bs='room';TOY.forEach(([k,x,y],i)=>ob('toy'+i,k,x,y,82,{drag:1,tool:1,ti:i,tap(o){toyIn(o)},it(o){const px=o.x,py=o.y-o.z;o.held=o.dropped=0;o.z=o.vz=o.rot=0;if(Math.abs(px-by.rgift.x)<130&&py>480)return toyIn(o);o.x=px;o.y=clamp(py,575,700);sfx('pop')}}));
 bs='tower';[['bookc',150,589,205],['tshelf',415,589,200],['orb',600,649,95],['teles',1290,649,165],['hour',1560,689,130]].forEach((q,i)=>ob('hs'+i,'gStar',q[1],q[2],78,{hide:1,hz:q[3],z:q[3],tap(o){o.hidden=true;sfx('jewel');burst(o.x,o.y-o.z-40,16,'star4',34,340);pt({x:o.x,y:o.y-o.z-40,vx:R(-80,80),vy:-600,g:800,life:1.4,s:90,k:'img',img:'gStar',vr:6});prog('t3',o.x,o.y-o.z,i)}}));
 IM.mush=cvs(110,120)[0];{const g=IM.mush.getContext('2d');mushDraw({mi:0,y:114,h:104,sx:1,sy:1},g,55)}DYN.mush=IM.mush.toDataURL();
 for(const k in DC)if(!IM[k]){IM[k]=tint('dressPi',k);DYN[k]=IM[k].toDataURL()}
 if(!GG.some(g=>g.id===SV.goal))SV.goal=(SV.gs&&SV.gs.garden)||'flower'}
function toyIn(o){const b=by.rgift;o.hidden=true;toss(o.img,o.x,o.y-40,b.x,b.y-90,82,()=>{sq(b,.25);bell(SC[Math.min(8,ac('r3')+2)],0,.3);sfx('pop');burst(b.x,b.y-110,8,'star4',26,240);prog('r3',b.x,b.y-110);if(mp&&!O.some(q=>q.ti!==undefined&&!q.hidden))after(6,()=>O.forEach(q=>{if(q.ti!==undefined)q.hidden=false}))})}
function areaSwap(from,to){SV.gs=SV.gs||{};if(!mp)SV.gs[from]=SV.goal;GO=to==='garden'?GG:SG[to];SV.goal=GO.some(g=>g.id===SV.gs[to]&&!SV.done.includes(g.id))?SV.gs[to]:(GO.find(g=>!SV.done.includes(g.id))||GO[0]).id;$('#bar').innerHTML='';nudge=0;
 for(const o of O){if(o.ti!==undefined)o.hidden=!mp&&(SV.done.includes('r3')||o.ti<ac('r3'));if(o.id.startsWith('hs'))o.hidden=!mp&&st('t3').includes(+o.id.slice(2))}
 bar(-1,SV.goal);if(!mp){GO.forEach(g=>goalCheck(g.id));if(to!=='garden')areaCheck(to)}}

/* おめかしの たんす：だれに、何をのせるかを選ぶ */
let cw='himari';const BASE=['hatB','bowB','tiara','cakeB','hatP','bowV'];
function closet(){releaseAll();sfx('fan');if(!O.includes(by[cw])||by[cw].hidden)cw='himari';closetUI();$('#closet').classList.add('on')}
function closetUI(){const L=people(),o=by[cw],w=$('#cw'),g=$('#cg');w.innerHTML='';g.innerHTML='';const add=(p,h,c,f,l)=>{const b=document.createElement('button');b.className=c;b.innerHTML=h;b.setAttribute('aria-label',l);if(f)b.onclick=f;p.append(b)};
 L.forEach(q=>add(w,img(q.id==='himari'?'f1':q.id==='jewel'?'jFace':q.img),q.id===cw?'sel':'',()=>{cw=q.id;sfx('pop');closetUI()},'だれに'));
 add(g,'✕','of',()=>{o.acc=null;if(SV.acc)delete SV.acc[o.id];save();sfx('pop');closetUI()},'はずす');
 const RW=[].concat(...Object.values(SG)).map(q=>q.re);BASE.concat(RW).forEach(k=>{const ok=BASE.includes(k)||(SV.ax||[]).includes(k);add(g,img(k),(ok?'':'no')+(o.acc===k?' sel':''),ok?()=>{wearAcc(o,k);closetUI()}:()=>sfx('pop'),ok?'おめかし':'まだ ひみつ')});
 if(cw==='himari'&&SV.dr.length)['dressPi',...SV.dr].forEach(k=>add(g,img(k),(k==='dressPi'?!SV.dress:SV.dress===k)?'sel':'',()=>{SV.dress=k==='dressPi'?'':k;save();sfx('fan');closetUI()},'ドレス'));
 const c=$('#cv'),x=c.getContext('2d'),nm=o.img,im=o.id==='himari'?tint(nm,SV.dress):IM[nm],h=230,wd=h*im.width/im.height,k=Math.min(1,225/wd);x.clearRect(0,0,260,330);x.save();x.translate(130,322);x.scale(k,k);x.drawImage(im,-wd/2,-h,wd,h);if(o.acc)drawAcc(o,x,nm,wd,-h,h);x.restore()}
