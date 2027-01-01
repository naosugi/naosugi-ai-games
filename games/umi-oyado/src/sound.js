'use strict';
const $=q=>document.querySelector(q),PI=Math.PI,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- 保存 ---------- */
const KEY='umi-oyado-v1',SV0=()=>({n:3,rooms:[null,null,null],babies:0,corals:[],seen:[],put:0,ch:0,bgm:true,se:true});
let SV=SV0();try{SV=Object.assign(SV,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};

/* ---------- 音（すべて合成） ---------- */
let AC,seG,bgG,noiseB,acT=-1,acBad=0;
// Safari は着信や画面のロックのあと、動いているように見えて無音のことがある（時計が進まない）。その時は作り直す。手本は unicorn-castle の acFix
setInterval(()=>{if(!AC||document.hidden){acT=-1;return}acBad=AC.state==='closed'||AC.state==='running'&&AC.currentTime===acT;acT=AC.currentTime},700);
const vol=()=>{if(AC){seG.gain.value=SV.se?.5:0;bgG.gain.value=SV.bgm?.17:0}};
function audioOn(){
 if(AC&&(AC.state==='closed'||acBad)){try{AC.state!=='closed'&&AC.close().catch(()=>{})}catch(e){}AC=null;acBad=0;acT=-1}
 if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();seG=AC.createGain();bgG=AC.createGain();const cp=AC.createDynamicsCompressor();seG.connect(cp);bgG.connect(cp);cp.connect(AC.destination);
  noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol();bgmNext=AC.currentTime+.2}
 if(AC.state!=='running')AC.resume().catch(()=>{})}
for(const t of['pointerup','touchend','click','keydown'])document.addEventListener(t,()=>{if(!AC||acBad||AC.state!=='running')audioOn()},true);
document.addEventListener('visibilitychange',()=>{if(AC&&AC.state!=='closed')(document.hidden?AC.suspend():AC.resume()).catch(()=>{})});
function nt(f,at=0,d=.3,ty='sine',v=.3,to,g){if(!AC||AC.state!=='running')return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.01);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(g||seG);o.start(t);o.stop(t+d+.02)}
function ns(at=0,d=.3,f=1200,v=.3,to){if(!AC||AC.state!=='running')return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(seG);s.start(t);s.stop(t+d)}
const SC=[349,392,440,523,587,698,784,880,1047,1175,1397];
const bell=(f,at=0,v=.25)=>{nt(f,at,.9,'sine',v);nt(f*2.76,at,.2,'sine',v*.2)},wood=(f,at=0,v=.35)=>{nt(f,at,.22,'triangle',v);nt(f*4,at,.06,'sine',v*.3)},drum=(f,at=0,v=.5)=>{nt(f,at,.2,'sine',v,f*.5);ns(at,.05,500,.12)};
const INS=[bell,wood,(f,a=0,v)=>{drum(f/3,a,v);nt(f/2,a+.01,.12,'sine',.2,f*.8)}];// 布ごとの楽器：ほし＝すず、しま＝木琴、みずたま＝たいこ
const fx={bub:()=>nt(R(420,700),0,.12,'sine',.25,R(900,1400)),pick:()=>{ns(0,.12,2400,.16,3600);nt(523,0,.14,'sine',.25,784)},cloth:()=>{ns(0,.5,500,.4,2600);[0,2,4].forEach((i,k)=>bell(SC[i+3],.3+k*.08,.16))},hello:()=>{nt(587,0,.12,'sine',.28,784);nt(784,.14,.2,'sine',.28,988)},swim:()=>ns(0,.5,500,.22,1500),
 boing:()=>nt(240,0,.3,'triangle',.4,560),giggle:()=>[0,.1,.2].forEach((t,i)=>nt(620+i*90,t,.09,'sine',.3,820)),jet:()=>{ns(0,.5,1600,.4,500);nt(300,0,.3,'sine',.25,900)},coral:()=>{nt(300,0,.3,'triangle',.3,760);bell(880,.2,.14)},
 orb:()=>bell(pick(SC.slice(3)),0,.13),rb:()=>[3,5,7].forEach((i,k)=>bell(SC[i],k*.04,.12)),ready:()=>[0,3,5,7].forEach((i,k)=>bell(SC[i],k*.13,.25)),grow:()=>{nt(130,0,1.9,'triangle',.4,520);ns(0,1.8,300,.25,1800);[0,2,3,5,7,8,10].forEach((i,k)=>bell(SC[i],.3+k*.22,.2))},big:()=>[0,3,5,3,5,7,8,10].forEach((i,k)=>{bell(SC[i],k*.15,.28);nt(SC[i]/2,k*.15,.4,'triangle',.22)})};
const sfx=n=>{if(SV.se&&fx[n])fx[n]()};
// このゲーム用に作った、3拍子の16小節
const MEL='3 . 5 7 . 5 | 6 . 5 4 . . | 2 . 4 6 . 4 | 5 . . 3 . . | 3 . 5 8 . 7 | 6 . 7 4 . . | 2 . 3 4 . 1 | 0 . . . . . | 7 . 6 5 . 7 | 6 . 4 2 . . | 5 . 4 3 . 5 | 4 . 1 1 . . | 3 . 5 7 . 8 | 9 . 7 6 . 4 | 5 . 4 2 . 4 | 3 . . . . .'.replace(/\| /g,'').split(' ');
const CH=[[175,220,262],[147,220,294],[196,247,294],[175,220,262],[175,220,262],[147,220,294],[131,196,262],[175,220,262],[220,262,330],[147,220,294],[175,262,349],[131,196,262],[175,220,262],[147,233,294],[131,196,262],[175,220,262]];
let bgmNext=0,bi=0;
function bgm(){if(!AC||AC.state!=='running')return;if(bgmNext<AC.currentTime-.5)bgmNext=AC.currentTime+.05;while(bgmNext<AC.currentTime+.4){const at=bgmNext-AC.currentTime,m=MEL[bi%96],c=CH[(bi%96)/6|0];if(m!=='.'){nt(SC[m],at,1,'sine',.5,0,bgG);nt(SC[m]*2,at,.3,'sine',.1,0,bgG)}if(bi%2===0){const k=bi%6/2;nt(c[k],at,k?.5:.9,'triangle',k?.22:.38,0,bgG)}bi++;bgmNext+=.235}}
