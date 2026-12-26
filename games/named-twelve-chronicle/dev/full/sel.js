// 選ぶ画面と年表を撮る：node sel.js 568x320 → /tmp/r0〜r9.png
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const [W,H]=(process.argv[2]||'568x320').split('x').map(Number);(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await(await b.newContext({viewport:{width:W,height:H},hasTouch:true})).newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(900);
const lv={b:7,a:5,t:4},v=(id,f,w,c)=>({id,lv,lv0:{b:3,a:3,t:2},res:62,eq:{w:0,ar:0},good:1,fl:{said:1},hist:['job','job','train','pot','job','only'],log:[],note:[],chs:c||[],facts:Object.fromEntries(f.map(k=>[k,1])),gold:900,hp:80,mood:2,...(w?{wv:w}:{})});
const R={T1:v('T1',['貧しい客に、つけで売った']),S2:v('S2',['鐘を鳴らす男の事を、だまっておいた','407番を逃がした','石の雪をはらった','肖像画を燃やす火を止めた','番号の男のパンをもらった'],null,[[10,'火を、止める'],[12,'椀を持って、外へ出る'],[14,'絵を一枚、はがして持って帰る']]),T2:v('T2',[],{'一騎打ちで、言葉を取り消さなかった':1,'店の落書きを、全部消した':1,'石の雪をはらった':0})};
await p.evaluate(R=>{localStorage.nt12_rec=JSON.stringify(R);setBG(0);SND=0},R);const S=n=>p.screenshot({path:`/tmp/r${n}.png`});
await p.evaluate(()=>F.years());await p.waitForTimeout(500);await S(0);
await p.click('.yc.y2');await p.waitForTimeout(900);await S(1);await p.evaluate(()=>F.ring(2,'S2',1));await p.waitForTimeout(900);await S(2);
await p.evaluate(()=>{localStorage.nt12_open=1;F.ring(4)});await p.waitForTimeout(900);await S(3);
await p.evaluate(()=>F.ring(3));await p.waitForTimeout(700);await S(4);
await p.click('#rb1');await p.waitForTimeout(300);await p.click('[data-t="2"]');await p.waitForTimeout(300);await S(5);await p.evaluate(()=>document.querySelector('.cb').scrollTop=430);await p.waitForTimeout(150);await S(6);
await p.evaluate(()=>{document.querySelector('.cr').remove();F.reach('S2',F.years)});await p.waitForTimeout(3500);await S(7);
await p.click('.to:not([hidden]) button');await p.waitForTimeout(600);await S(8);await p.click('[data-t="0"]');await p.waitForTimeout(300);await S(9);
await b.close()})()
