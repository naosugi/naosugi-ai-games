// 「1つの年にしかない演出」を見つける：node fx-check.js [ファイル] [年,…]。15通りを自動で遊び、出た演出・効果音・画面の部品を、横に並べた表にする
// 2026-12-27 持ち主「すべては魔王のために の文字が出る特殊演出がステゴの一年目にだけあって他のシナリオにはなく違和感ある」から作った。
// 記憶を多く使う（1ページ1GB近い）ので、ほかの検査と同時に動かさない。落ちたら Page crashed と出る
// ステゴの1年目だけ別に作ってある（dev/year1）ので、そこにだけある物・そこにだけない物が出やすい（始めの1枚・人の表・力を選ぶ・この演出、と同じ種類の指摘が4回つづいた）。エラーやはみ出しの検査では見つからない
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const F_=require('path').resolve(process.argv[2]||__dirname+'/index.html'),ALL=['S1:S','T1:T','M1:M','S2:S','T2:T','M2:M','K3:K','P3:P','A3:A','Y4:S','Y4:T','Y4:M','Y4:K','Y4:P','Y4:A'],IDS=process.argv[3]?ALL.filter(a=>process.argv[3].split(',').some(q=>a.startsWith(q)||q===a[0]+a[1]+a[3])):ALL;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),R={};
const one=async id=>{const p=await(await b.newContext({viewport:{width:667,height:375}})).newPage();p.on('pageerror',e=>console.log(id,'ERR',e.message));await p.goto('file://'+F_,{timeout:90000});await p.waitForSelector('#hn');await p.waitForTimeout(500);
 await p.evaluate(([i,h])=>{setBG(0);AUTO=1;Y.api.OPT.ts=3;localStorage.nt12_open=1;window.FXS={};const add=(k,t)=>{const n=k+'｜'+t;FXS[n]=(FXS[n]||0)+1};window.FXA=add;
  const s=document.createElement('style');s.textContent='*{animation-duration:.001s!important;animation-delay:0s!important;transition:none!important}';document.head.append(s);
  if(SE){SND=1;SE.play=(k)=>{if(YON)add('音',k)}}const ms=MUSIC.stop.bind(MUSIC);MUSIC.stop=(...a)=>{if(YON&&a[0]<.2)add('曲','急に止まる');return ms(...a)};
  new MutationObserver(L=>{if(!YON)return;const y=document.querySelector('#y');const big=y.querySelector('.big.on');if(big)add('大きな文字',(big.classList.contains('law')?'【赤】':'')+(big.classList.contains('law')?big.textContent:big.textContent.replace(/[：:].*/,'').replace(/[0-9０-９＋−-]+/g,'#').slice(0,12)));for(const m of L){const E=m.type==='attributes'?[m.target]:[...m.addedNodes].filter(e=>e.nodeType===1).flatMap(e=>[e,...e.querySelectorAll('*')]);for(const e of E)for(const c of(e.getAttribute&&e.getAttribute('class')||'').split(/\s+/))if(c&&!/^\d/.test(c))add('部品',c)}}).observe(document.querySelector('#y'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  F.begin(i,h)},id.split(':'));
 const step=require('./step.js');const t0=Date.now();let end='時間切れ',n=0;while(Date.now()-t0<150000){const r=await p.evaluate(step,n++).catch(()=>'');if(r&&r!=='KP'){end=r;if(r!=='最後の夜まで')break}await p.waitForTimeout(18)}
 R[id]=await p.evaluate(()=>FXS);console.log(id,end,Math.round((Date.now()-t0)/1000)+'秒');await p.context().close()};
 const Q=[...IDS];await Promise.all([0,1].map(async()=>{while(Q.length)await one(Q.shift())}));
 const K=[...new Set(Object.values(R).flatMap(Object.keys))].sort(),n=IDS.length;console.log('\n　'+IDS.map(i=>i.replace(':','')).join(' '));for(const k of K){const c=IDS.filter(i=>R[i][k]).length;if(c===n||!process.env.ALL_&&c>n*.6&&!k.startsWith('大')&&R['S1:S']&&R['S1:S'][k])continue;console.log(IDS.map(i=>R[i][k]?'●':'・').join('')+' '+k)}
 await b.close()})()
