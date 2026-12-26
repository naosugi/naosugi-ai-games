// 画面を指で押すだけで、戦いも飛ばさず1年を通す：node touch.js T1 M1 …（プログラムから直接ボタンを押す試験では、画面が隠れたまま止まる不具合を見のがした）
const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const id of process.argv.slice(2)){const p=await(await b.newContext({viewport:{width:667,height:375},isMobile:true,hasTouch:true})).newPage();const E=[];p.on('pageerror',e=>E.push(e.stack.slice(0,300)));await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(900);
const ok=await p.evaluate(id=>{setBG(0);SND=0;AUTO=1;SPD=3;try{localStorage.nt12_open=1}catch(e){}F.pick();let q=document.querySelector(`.pk[data-id=${id}]`);if(!q||q.disabled){const o=[...document.querySelectorAll('#y button')].find(b=>/全部の年/.test(b.innerText));if(o)o.click();q=document.querySelector(`.pk[data-id=${id}]`)}if(!q)return 0;q.click();return 1},id);
let t0=Date.now(),wins=0,loss=0,inB=0,same=0,pre='',end='',n=0;while(ok&&Date.now()-t0<400000){const s=await p.evaluate(()=>{const y=document.querySelector('#y');if(!YON){if(!WN&&!G.over)for(const f of al(1))f.hp=Math.min(f.hp,f.mx*.12);return{b:WN?2:1}}
const vis=e=>{const r=e.getBoundingClientRect();if(r.width<8)return 0;const X=r.x+r.width/2,Y=r.y+r.height/2;if(X<0||Y<0||X>innerWidth||Y>innerHeight)return 0;const t=document.elementFromPoint(X,Y);return t&&(e.contains(t)||t.contains(e))?[X,Y]:0};
const B=[...document.querySelectorAll('#y button')].filter(e=>!e.disabled&&!/設定|やめ|一覧|記録|もう一度|はじめから/.test(e.innerText)&&!e.matches('.lg')).map(e=>[e.innerText.slice(0,14).replace(/\n/g,' '),vis(e)]).filter(a=>a[1]);
return{hid:getComputedStyle(y).display==='none',B,sig:y.innerText.replace(/\s+/g,'').slice(0,400),t:y.innerText.replace(/\s+/g,' ').slice(0,60),fin:/年を遊び終え|一年が終わ|次の人を|の一年 おわり/.test(y.innerText)||!!document.querySelector('#y .pk')||!!document.querySelector('#y .go')}});
if(s.b){if(s.b===2&&inB!==2)wins++;inB=s.b;await p.waitForTimeout(80);if(s.b===2)await p.touchscreen.tap(330,120);continue}inB=0;
if(s.hid){end='見えない画面で止まった';break}
if(s.fin&&n>30){end=/ゲームオーバー/.test(s.t)?'ゲームオーバー':'最後まで';break}
same=s.sig===pre?same+1:0;pre=s.sig;if(same>60){end='同じ画面のまま: '+s.t+' / '+s.B.map(a=>a[0]).join('|');break}
n++;const r=s.B.filter(a=>!/スキップ|とばす/.test(a[0])),sk=s.B.find(a=>/スキップ|とばす/.test(a[0]));let pt=same%5===4?[330,60]:sk&&n%2?sk[1]:r.length?r[Math.floor(Math.random()*r.length)][1]:[330,330];await p.touchscreen.tap(pt[0],pt[1]);await p.waitForTimeout(110)}
console.log(id,ok?end||'時間切れ '+pre.slice(0,50):'開けない','勝',wins,'押',n,E.slice(0,2));await p.screenshot({path:`/tmp/t_${id}.png`});await p.close()}await b.close()})()
