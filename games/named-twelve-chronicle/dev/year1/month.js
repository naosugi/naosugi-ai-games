// 月の画面の共通の部品（ステゴの1年目と、ほかの14通りで同じ物を使う）
// 持ち主 2026-12-30「最初に触った人からすると、月の画面で何したらよいか分からない。文字が多い」
//  ①出す物をへらす：目標と、いちばん近い予定1つだけ。残りは人物の下の「くわしく」 ②札は絵と、効き目2つまで ③はじめての1年目は、できる事を少しずつふやす ④ガイドで、押す所を光らせる
// 少しずつ：4月 仕事・稽古 → 5月 ＋人のために（トリケラは仕入れも）→ 6月 ＋休む・店。5月に「人のために」を先に出すのは、ステゴの「手数料のことを聞く」が5月だけの出来事だから
const GK='nt12_gd';let GD={};try{GD=JSON.parse(localStorage.getItem(GK))||{}}catch(e){}
const gSave=()=>{try{localStorage.setItem(GK,JSON.stringify(GD))}catch(e){}};
const vet=()=>{try{return!!localStorage.getItem('nt12_y1_end')||Object.keys(JSON.parse(localStorage.getItem('nt12_rec'))||{}).length>0}catch(e){return false}}; // 1年でも遊び終えた人
const newbie=()=>(!vet()||GD.again)&&!GD.full; // 6月まで来た事がある人（途中でゲームオーバーなど）にも、もう待たせない
const BASIC=['goal','pick','hp','only','rest','store'],gSeen=k=>GD[k]||GD.off||!GD.again&&vet()&&BASIC.includes(k);
const gOn=()=>!!GD.again&&!GD.off&&!GD.goal,gReset=()=>{GD={again:1};/* このあと1年目を始めると、少しずつふえる所から、もう一度見られる */gSave()};
// ---- 札の絵（16×16。ふちは、あとから自動で付ける） ----
const IC={},ICD={
 coin:[['#c98a2e',5,5,6,2],['#b8762a',3,8,10,6],['#d89a48',4,7,8,6],['#8a4a1a',5,6,6,1],['#ffd34a',6,9,4,4],['#fff0a0',7,10,1,2],['#e8b070',4,8,1,3]],
 stall:[['#8a5a30',3,8,1,6],['#8a5a30',12,8,1,6],['#e85a3a',2,3,2,4],['#fff2dc',4,3,2,4],['#e85a3a',6,3,2,4],['#fff2dc',8,3,2,4],['#e85a3a',10,3,2,4],['#fff2dc',12,3,2,4],['#c98a4a',2,10,12,3],['#ffd34a',5,8,2,2],['#6ac07a',9,8,2,2]],
 paper:[['#fffaf0',3,2,9,12],['#d8cdb8',10,2,2,2],['#8a7a9a',5,5,5,1],['#8a7a9a',5,7,5,1],['#8a7a9a',5,9,3,1],['#d8402c',8,10,4,4],['#ffb0a0',9,11,2,2]],
 shield:[['#4a7ac0',3,2,10,7],['#4a7ac0',4,9,8,2],['#4a7ac0',5,11,6,1],['#4a7ac0',6,12,4,1],['#4a7ac0',7,13,2,1],['#8ab8f0',4,3,3,5],['#ffd34a',7,3,2,9],['#ffd34a',4,6,8,2]],
 house:[['#d8583a',7,2,2,1],['#d8583a',5,3,6,1],['#d8583a',4,4,8,1],['#d8583a',3,5,10,1],['#d8583a',2,6,12,2],['#f4e4c0',3,8,10,6],['#8a5a30',7,10,3,4],['#7ac0f0',4,9,2,2]],
 horn:[['#ffd34a',11,2,2,10],['#f0a030',9,3,2,8],['#f0a030',7,4,2,6],['#f0a030',5,5,2,4],['#8a5a30',2,5,3,4],['#8a5a30',5,9,2,4],['#fff0a0',11,3,1,4]],
 hammer:[['#a86a38',7,6,2,8],['#8a96a8',3,2,9,4],['#c8d2e0',3,2,9,1],['#6a7488',12,3,1,2]],
 lens:[['#8a5a30',10,10,2,2],['#8a5a30',12,12,2,2],['#ffd34a',4,2,5,1],['#ffd34a',4,10,5,1],['#ffd34a',2,4,1,5],['#ffd34a',10,4,1,5],['#ffd34a',3,3,1,1],['#ffd34a',9,3,1,1],['#ffd34a',3,9,1,1],['#ffd34a',9,9,1,1],['#bfe8ff',4,3,5,7],['#bfe8ff',3,4,7,5],['#fff',5,4,2,1]],
 sword:[...[0,1,2,3,4,5,6].flatMap(i=>[['#e8eef8',11-i,2+i,2,1],['#9aa8c0',12-i,3+i,1,1]]),['#ffd34a',3,8,2,1],['#ffd34a',4,9,1,1],['#ffd34a',5,10,1,1],['#ffd34a',6,11,2,1],['#a8602c',4,11,1,1],['#a8602c',3,12,1,1],['#a8602c',2,13,1,1],['#a8602c',3,11,1,1]],
 bow:[['#b8702c',5,2,3,1],['#b8702c',8,3,2,1],['#b8702c',10,4,1,2],['#b8702c',11,6,1,4],['#b8702c',10,10,1,2],['#b8702c',8,12,2,1],['#b8702c',5,13,3,1],['#fff',5,3,1,10],['#d8dce8',2,7,9,1],['#e85a3a',2,6,2,1],['#e85a3a',2,8,2,1],['#8a96a8',12,7,2,1]],
 staff:[['#a86a38',8,6,1,1],['#a86a38',7,7,1,2],['#a86a38',6,9,1,2],['#a86a38',5,11,1,2],['#a86a38',4,13,1,1],['#a86a38',7,6,1,1],['#ffb040',9,2,3,4],['#ff6a3a',8,3,5,2],['#fff0a0',10,3,1,2]],
 pot:[['#f0b060',4,6,8,2],['#fff0c0',6,6,2,1],['#5a6074',3,8,10,3],['#5a6074',4,11,8,1],['#8a92a8',4,8,2,2],['#ff8a3a',5,13,6,1],['#ffd34a',7,12,2,2],['#dfe8f4',6,2,1,2],['#dfe8f4',9,3,1,2]],
 bed:[['#8a5a30',2,4,1,10],['#8a5a30',13,8,1,6],['#fffaf0',3,8,3,2],['#5a8ad0',6,8,7,3],['#8ab4f0',6,8,7,1],['#a86a38',3,11,10,1],['#ffe07a',9,2,3,1],['#ffe07a',11,3,1,1],['#ffe07a',10,4,1,1],['#ffe07a',9,5,3,1]],
 heart:[['#f0506a',3,3,4,2],['#f0506a',9,3,4,2],['#f0506a',2,4,12,4],['#f0506a',3,8,10,1],['#f0506a',4,9,8,1],['#f0506a',5,10,6,1],['#f0506a',6,11,4,1],['#f0506a',7,12,2,1],['#ffb0bc',4,4,2,2]],
 talk:[['#fff',2,3,12,7],['#fff',4,10,3,1],['#fff',4,11,2,1],['#fff',4,12,1,1],['#6a4ad0',4,6,2,2],['#6a4ad0',7,6,2,2],['#6a4ad0',10,6,2,2]]};
const ico=k=>{if(!IC[k]){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');for(const[f,a,b,w,h]of ICD[k]){x.fillStyle=f;x.fillRect(a,b,w,h)}const d=x.getImageData(0,0,16,16).data,on=(a,b)=>a>=0&&b>=0&&a<16&&b<16&&d[(b*16+a)*4+3]>0;x.fillStyle='#2a1430';for(let b=0;b<16;b++)for(let a=0;a<16;a++)if(!on(a,b)&&(on(a-1,b)||on(a+1,b)||on(a,b-1)||on(a,b+1)))x.fillRect(a,b,1,1);IC[k]=c.toDataURL()}return`<img class="ic" src="${IC[k]}" alt="">`};
// ---- 札 ----  c＝仕事などの色、i＝絵、n＝題、chips＝効き目（大事な順。選ぶまでは2つだけ見せる）、bd＝右上の印
const cardH=(c,i,n,chips,o={})=>`<button class="cd2 ${c}" ${o.at||''} ${o.no?'disabled':''}>${ico(i)}<div><b>${n}</b><span>${o.no?`<em class="x">${o.no}</em>`:chips}</span></div>${o.no?'':`<i class="bd">${o.goal?'<u class="gl">目標</u>':''}${o.fight?'<u class="ft">戦い</u>':''}${o.once?'<u class="on1">今月だけ</u>':''}</i>`}</button>`;
// いちばん近い予定を1つだけ
const nextH=(m,now,t,bad)=>`<b class="iv${bad?' no':''}">${t}</b>${m>now&&m<90?`<i>あと${m-now}か月</i>`:m===now?'<i>今月</i>':''}`;
const LVH=[['b','丈夫さ','たおれにくい'],['a','攻撃','ダメージが大きい'],['t','速さ','手数が多い']];
// 人物の下を押すと出る「くわしく」
const detail=(n,lv,rows,more)=>{const d=modal(`<h3 class="dh">${n}の、いま</h3><div class="dl3">${LVH.map(q=>`<p><b>${q[1]} ${lv[q[0]]}</b>${q[2]}</p>`).join('')}</div>${rows.filter(Boolean).map(q=>`<p class="dr"><b>${q[0]}</b><span>${q[1]}</span></p>`).join('')}<button class="mr">力・そうび・技を見る</button>`);d.classList.add('dt');{const f=document.createElement('div');f.className='df';f.append(d.querySelector('.mr'),d.querySelector('.cls'));d.firstChild.append(f)}d.querySelector('.mr').onclick=()=>{d.remove();more()}};
// ---- ガイド：戦いの教え方（page.html の tutor）と同じ見た目。k＝見た印、e＝光らせる所、t・s＝文、act＝そこを本当に押すまで待つ ----
let GT=0;
function guide(A){clearInterval(GT);const o=el.querySelector('.gz');if(o)o.remove();const L=A.filter(q=>!gSeen(q.k)&&q.e());if(!L.length)return;const q=L[0],d=document.createElement('div');d.className='gz'+(q.act?'':' inf');d.dataset.k=q.k;d.innerHTML=`<div class="gm"></div><div class="gr"></div><div class="gb"><p>${q.t}</p>${q.s?`<small>${q.s}</small>`:''}<span>${q.act?'':'<em>タップで次へ</em>'}<button class="gx">ガイドを消す</button></span></div>`;el.appendChild(d);
 const go=()=>{GD[q.k]=1;gSave();snd('ok');guide(A)},put=()=>{const e=q.e();if(!d.isConnected||!e||!e.isConnected||!e.getClientRects().length){clearInterval(GT);d.remove();return}const r=e.getBoundingClientRect(),z=el.getBoundingClientRect(),W=z.width,H=z.height,x=r.left-z.left-5,y=r.top-z.top-5,w=r.width+10,h=r.height+10,b=d.querySelector('.gb'),g=d.querySelector('.gr');d.querySelector('.gm').style.clipPath=`path(evenodd,"M0 0H${W}V${H}H0ZM${x} ${y}h${w}v${h}h${-w}Z")`;Object.assign(g.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  b.style.maxWidth='';if(y+h+16+b.offsetHeight>H&&y-b.offsetHeight-16<0&&x>170)b.style.maxWidth=x-22+'px';const bw=b.offsetWidth,bh=b.offsetHeight,cl=(v,m)=>Math.max(8,Math.min(m,v));let X,Y;if(y+h+12+bh<H-4){X=cl(x+w/2-bw/2,W-bw-8);Y=y+h+12}else if(y-bh-12>4){X=cl(x+w/2-bw/2,W-bw-8);Y=y-bh-12}else if(x-bw-14>4){X=x-bw-14;Y=cl(y+h/2-bh/2,H-bh-8)}else{X=cl(x+w+14,W-bw-8);Y=cl(y+h/2-bh/2,H-bh-8)}b.style.left=X+'px';b.style.top=Y+'px'};
 put();GT=setInterval(put,150);d.querySelector('.gx').onclick=v=>{v.stopPropagation();GD.off=1;gSave();snd('ok');clearInterval(GT);d.remove()};let z=0;setTimeout(()=>z=1,280);d.onclick=v=>{if(v.target.closest('.gx'))return;if(q.act){d.classList.remove('nudge');void d.offsetWidth;d.classList.add('nudge');return}if(z)go()};snd('ready')}
const gDone=k=>{if(k==='twice'){clearInterval(GT);const o=el.querySelector('.gz');if(o)o.remove()} /* 決めたら、すぐ消す。月の画面の上に、書類や見張りの札が重なる事がある */if(!GD[k]){GD[k]=1;gSave()}};
// 月の画面で教える事。g＝その人の目標の言い方 [文, 小さい文]、b＝仕入れの文
const gMonth=(m,g,x={})=>{const c=k=>()=>el.querySelector('.mo '+k);return[
 {k:'goal',e:c('.wi'),t:g[0],s:g[1]},
 {k:'pick',e:c('.cs'),t:'する事を、毎月1つ選ぶ',s:'「目標」の印の札が、目標への近道。どれか、押してみよう',act:1},
 ...(m>=5?[{k:'hp',e:c('.st'),t:'仕事や稽古をすると、体力がへる',s:'体力が足りないと、選べない札が出る'},{k:'only',e:c('.cd2.only'),t:'新しくできる事：人のために動く',s:'だれかが、おぼえていてくれるかもしれない'}]:[]),
 ...(x.buy&&m>=5?[{k:'buy',e:c('#sb'),t:'品物が、へってきた。ここで仕入れる',s:'仕入れても、月は進まない。無い物は、売れない'}]:[]),
 ...(m>=6?[{k:'rest',e:c('.cd2.pot'),t:'新しくできる事：休む',s:'体力と調子がもどる。調子は、稽古に効く'},{k:'store',e:c(x.store||'#sg'),t:'店に行けるようになった',s:'月は進まない。金で、体力や武器をよくする'}]:[]),
 ...(m>=6||vet()?[{k:'me',e:c('.st'),t:'ここを押すと、力と予定が見られる',s:'こまった時は「手帳」も見てみよう'}]:[])]};
