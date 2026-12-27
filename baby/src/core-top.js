const $=s=>document.querySelector(s);
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, exp=Math.exp, abs=Math.abs;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>{k=clamp(k);return k*k*(3-2*k)};
const out=k=>1-Math.pow(1-clamp(k),3);
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;


/* ───────── 設定 ───────── */
const conf={n:2,v:2}; // 長さ・音の大きさ（1〜3）
try{Object.assign(conf,JSON.parse(localStorage.getItem(GAME_ID+'_conf')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(GAME_ID+'_conf',JSON.stringify(conf))}catch(e){}};
const VOL={1:.3,2:.6,3:1};

/* ───────── 音（すべてその場で合成。音声ファイルは使わない） ───────── */
function makeSound(ac,dest){
  const master=ac.createGain(), lim=ac.createDynamicsCompressor();
  // 連打で音が重なっても急に大きくならないように頭を抑える
  lim.threshold.value=-14;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.12;lim.knee.value=6;
  master.connect(lim);lim.connect(dest||ac.destination);
  const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate), nd=nb.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  let bus=null;
  const newBus=()=>{ // 場面ごとの出口。切れば予約済みの音もまとめて止まる
    if(bus){const b=bus;try{b.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>b.disconnect(),250)}catch(e){}}
    bus=ac.createGain();bus.connect(master);return bus};
  newBus();
  const tone=(t,o)=>{
    const os=ac.createOscillator(),e=ac.createGain(),d=o.d||.3,a=o.a||.004;
    os.type=o.w||'sine';os.frequency.setValueAtTime(o.f,t);
    if(o.f1)os.frequency.exponentialRampToValueAtTime(o.f1,t+(o.gl||d));
    if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.setValueAtTime(o.dep,t);
      if(o.dec)lg.gain.exponentialRampToValueAtTime(.5,t+o.dec);l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d+.05)}
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(o.v,t+a);
    if(o.sus)e.gain.setValueAtTime(o.v,t+Math.max(a,d*o.sus));
    e.gain.exponentialRampToValueAtTime(.0001,t+d);
    let n=os;if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;n.connect(f);n=f}
    n.connect(e);e.connect(bus);os.start(t);os.stop(t+d+.05)};
  const noise=(t,o)=>{
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),e=ac.createGain(),d=o.d||.1;
    s.buffer=nb;s.loop=true;f.type=o.w||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f,t);
    if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+d);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(o.v,t+(o.a||.002));e.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f);f.connect(e);e.connect(bus);s.start(t,Math.random()*.5);s.stop(t+d+.02)};
  const hz=n=>440*Math.pow(2,n/12);
  const S={
    ac,master,newBus,hz,
    // 木琴
    mokkin(t,f,v=.4){tone(t,{f,d:.55,v});tone(t,{f:f*3.95,d:.12,v:v*.28});noise(t,{f:3200,d:.02,v:v*.3})},
    // ぽんぽこ太鼓。スマホのスピーカーで聞こえるよう倍音を足す
    pon(t,f,v=.5){f*=.5;tone(t,{f:f*1.9,f1:f,gl:.05,d:.32,v});tone(t,{w:'triangle',f:f*2.4,f1:f*2,gl:.04,d:.2,v:v*.55});noise(t,{w:'lowpass',f:900,d:.05,v:v*.5})},
    // 木魚のような「ケロ」
    kero(t,f,v=.45){tone(t,{w:'triangle',f:f*.82,f1:f*1.04,gl:.05,d:.1,v});tone(t+.085,{w:'triangle',f:f*1.04,f1:f,gl:.03,d:.22,v:v*.95});noise(t,{f:f*2.2,q:4,d:.04,v:v*.6})},
    // おばけ笛
    fue(t,f,v=.3,d=.3){tone(t,{f:f*.94,f1:f,gl:.05,d:d*1.15,a:.035,sus:.75,v,vib:6.5,dep:f*.014});tone(t,{f:f*2,d:d,a:.03,sus:.6,v:v*.12});noise(t,{f:f*2,q:6,d:d*.8,a:.03,v:v*.16})},
    don(t,v=.6){tone(t,{f:210,f1:88,gl:.09,d:.3,v});tone(t,{w:'triangle',f:320,f1:170,gl:.05,d:.12,v:v*.5});noise(t,{w:'lowpass',f:700,d:.05,v:v*.45})},
    ka(t,v=.25){noise(t,{f:2400,q:3,d:.045,v:v*1.6});tone(t,{w:'triangle',f:980,f1:860,d:.05,v:v*.6})},
    toko(t,k,v){tone(t,{w:'triangle',f:lerp(210,330,k)*1.25,f1:lerp(210,330,k),gl:.03,d:.11,v});noise(t,{w:'lowpass',f:1200,d:.03,v:v*.5})},
    page(t){noise(t,{w:'bandpass',f:900,f1:3800,q:.7,d:.28,a:.09,v:.22})},
    pop(t,v=.5){tone(t,{f:320,f1:1150,gl:.06,d:.09,v});noise(t,{f:1800,d:.03,v:v*.5})},
    squeak(t,f=880,v=.28){tone(t,{f:f*.8,f1:f*1.25,gl:.07,d:.15,v,a:.008});tone(t,{w:'triangle',f:f*1.6,f1:f*2.5,gl:.07,d:.1,v:v*.2})},
    puku(t,k){tone(t,{f:240+k*220,f1:380+k*320,gl:.08,d:.12,v:.32,a:.01})},
    // 「ぷぅ〜」。細かく震わせた音を下げていく
    puu(t,d=.8,f=230,f1=120,v=.5){
      const os=ac.createOscillator(),am=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),bp=ac.createBiquadFilter(),e=ac.createGain();
      os.type='sawtooth';os.frequency.setValueAtTime(f,t);os.frequency.exponentialRampToValueAtTime(f1,t+d);
      l.type='triangle';l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(19,t+d);lg.gain.value=.5;am.gain.value=.5;
      l.connect(lg);lg.connect(am.gain);bp.type='lowpass';bp.frequency.value=1500;bp.Q.value=2;
      e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.02);e.gain.setValueAtTime(v,t+d*.75);e.gain.exponentialRampToValueAtTime(.0001,t+d);
      os.connect(am);am.connect(bp);bp.connect(e);e.connect(bus);os.start(t);l.start(t);os.stop(t+d+.03);l.stop(t+d+.03)},
    boing(t,f=230,d=.9,v=.45){tone(t,{w:'triangle',f,d,v,vib:11,dep:f*.5,dec:d*.9});tone(t,{f:f*2,d:d*.7,v:v*.35,vib:11,dep:f*.8,dec:d*.6})},
    slide(t,a,b,d,v=.32){tone(t,{f:a,f1:b,d,gl:d*.92,a:.02,sus:.8,v,vib:7,dep:Math.min(a,b)*.03})},
    chin(t,v=.35){[[1,1.6],[2.76,1],[5.4,.5]].forEach(([m,d],i)=>tone(t,{f:1318*m,d,v:v/(1+i*1.8)}))},
    peta(t){noise(t,{w:'lowpass',f:1600,f1:300,d:.12,v:.8});tone(t,{f:260,f1:80,gl:.08,d:.2,v:.6});noise(t,{f:2600,d:.04,v:.35})},
    piyo(t,v=.26){[0,.16].forEach(o=>{tone(t+o,{f:2100,f1:3100,gl:.05,d:.1,v});tone(t+o,{f:1050,f1:1550,gl:.05,d:.09,v:v*.5})})},
    gu(t){tone(t,{w:'sawtooth',f:95,f1:135,d:.62,a:.12,v:.42,lp:620,vib:24,dep:12});noise(t,{w:'lowpass',f:500,d:.6,a:.15,v:.22})},
    pyu(t){tone(t,{f:900,f1:520,d:.62,a:.1,v:.13});noise(t,{f:1400,q:3,d:.6,a:.12,v:.08})},
    suzu(t,v=.12){[4300,5600,7100].forEach(f=>tone(t,{f,d:.13,v:v*.5}));noise(t,{f:7000,q:2,d:.08,v})},
    hoshi(t,f,v=.16){tone(t,{f,d:1.1,v});tone(t,{f:f*2,d:.7,v:v*.35});tone(t,{f:f*4.02,d:.25,v:v*.14})},
    don2(t){S.don(t,.55);S.mokkin(t,hz(-12),.25)},
    zaa(t,d=1.7){noise(t,{w:'bandpass',f:2600,q:.5,d,a:.25,v:.3});noise(t,{w:'lowpass',f:700,d,a:.3,v:.16})},
    kushami(t){tone(t,{w:'sawtooth',f:420,f1:170,gl:.18,d:.26,v:.3,lp:1800});noise(t,{f:3200,f1:900,q:.6,d:.45,a:.01,v:.55});S.don(t,.6)},
    haa(t,k){tone(t,{f:300+k*90,f1:420+k*130,gl:.3,d:.36,a:.06,v:.2});noise(t,{f:1500+k*500,q:1.2,d:.34,a:.1,v:.13})},
    goro(t,k){for(let i=0;i<5;i++)S.toko(t+i*.09,.6-k*.5,.26-i*.02)},
    mogu(t){noise(t,{f:1100,q:1.5,d:.08,v:.3});tone(t,{w:'triangle',f:260,f1:190,gl:.06,d:.1,v:.3})},
    goku(t){tone(t,{f:520,f1:170,gl:.2,d:.24,a:.02,v:.4});S.pop(t+.24,.3)},
    kachi(t){noise(t,{f:3000,q:2,d:.03,v:.4});tone(t,{w:'triangle',f:620,f1:420,gl:.03,d:.06,v:.35})},
    // しめの「ちゃん ちゃん」。どの顔のあとにも必ず同じ形で鳴らす（お約束）
    tag(t){S.mokkin(t,hz(-2),.34);S.mokkin(t,hz(5),.2);S.don(t,.4);S.mokkin(t+.26,hz(0),.42);S.mokkin(t+.26,hz(12),.26);S.mokkin(t+.26,hz(7),.2);S.don(t+.26,.5)}
  };
  return S;
}

/* ───────── キャラクター（「さいごは ぷ！」と同じ仲間） ───────── */
const INK='#2B2140';
const cv=$('#c'),g=cv.getContext('2d');
let W=0,H=0,DPR=1,U=1,L={};
const ell=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(a,.01),Math.max(b,.01),r,0,TAU)};
const fill=c=>{g.fillStyle=c;g.fill()};
const line=(c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()};

const bulge=(y,p,yc)=>p*37*Math.pow(Math.max(0,1-Math.pow((y-yc)/54,2)),.72); // 風船のように丸くふくらむほっぺ
const GEO={
  mogura:{a:95,b:98,oy:0,yc:26,eye:[33,-30,13.5],mouth:[0,45,1],cheek:[62,30],col:'#5A568F',chk:'#EE86A0',eyeLine:'#FFF1DA'},
  tanuki:{a:104,b:88,oy:2,yc:26,eye:[38,-14,12.5],mouth:[0,34,1],cheek:[66,28],col:'#9B6237',chk:'#F0926A',eyeLine:'#FFF1DA'},
  kaeru:{a:104,b:80,oy:8,yc:22,eye:[52,-62,18],mouth:[0,24,1.35],cheek:[78,18],col:'#3FB05A',chk:'#FFC64A'},
  obake:{a:88,b:92,oy:-6,yc:22,eye:[28,-24,13.5],mouth:[0,14,1],cheek:[54,10],col:'#F1EDFF',chk:'#FFA9C0'}
};
function bodyPath(kind,p,V){
  const q=GEO[kind];g.beginPath();
  if(kind==='obake'){
    const side=(y,s)=>s*(q.a+bulge(y,p,q.yc));
    for(let i=0;i<=24;i++){const th=Math.PI+i/24*Math.PI,y=q.oy+q.b*sin(th);
      g.lineTo(q.a*cos(th)+Math.sign(cos(th))*bulge(y,p,q.yc)*Math.sqrt(abs(cos(th))),y)}
    for(let y=0;y<=84;y+=6)g.lineTo(side(y,1),y);
    for(let i=0;i<=40;i++){const k=i/40;g.lineTo(lerp(side(84,1),side(84,-1),k),86+11*sin(k*TAU*2.5+V*2.6))}
    for(let y=84;y>=0;y-=6)g.lineTo(side(y,-1),y);
  }else for(let i=0;i<72;i++){
    const th=i/72*TAU,c=cos(th),s=sin(th);
    // はさみで切った紙のような、わずかなゆがみ
    const w=1+.008*sin(th*5+1)+.006*sin(th*9+2);
    let y=q.oy+q.b*s*w;if(kind==='mogura'&&s>0)y*=.9;
    g.lineTo(q.a*c*w*(kind==='mogura'?1+.07*s:1)+Math.sign(c)*Math.sqrt(abs(c))*bulge(y,p,q.yc),y);
  }
  g.closePath();
}
function eye(x,y,s,o,type,side,V,lc){
  const ball=(r,sy=1)=>{ell(x,y,r,r*sy);fill('#fff');line(INK,3.6)};
  const dot=(dx,dy,r)=>{ell(x+dx,y+dy,r,r);fill(INK);ell(x+dx-r*.3,y+dy-r*.35,r*.3,r*.3);fill('#fff')};
  g.beginPath();
  if(type==='odd')type=side<0?'wide':'small';
  switch(type){
    case'wide':ball(s*1.45);dot(o.look[0]*s*.4,o.look[1]*s*.4,s*.46);break;
    case'small':ball(s*.8);dot(o.look[0]*s*.2,o.look[1]*s*.2,s*.36);break;
    case'cross':ball(s*1.3);dot(-side*s*.58,s*.12,s*.52);break;
    case'googly':{const a=V*7*side;ball(s*1.4);dot(cos(a)*s*.62,sin(a)*s*.62,s*.5);break}
    case'spiral':ball(s*1.5);g.beginPath();for(let i=0;i<=44;i++){const a=i*.36+V*6*side,r=i/44*s*1.2;g.lineTo(x+cos(a)*r,y+sin(a)*r)}line(INK,3.2);break;
    case'x':g.moveTo(x+side*s*.8,y-s*.7);g.lineTo(x-side*s*.55,y);g.lineTo(x+side*s*.8,y+s*.7);line(lc,6);break;
    case'happy':g.arc(x,y+s*.45,s*.95,Math.PI*1.12,Math.PI*1.88);line(lc,6);break;
    case'closed':g.arc(x,y-s*.4,s*.95,Math.PI*.12,Math.PI*.88);line(lc,6);break;
    default:if(o.blink>.6){g.moveTo(x-s*.9,y);g.lineTo(x+s*.9,y);line(lc,5)}
      else{ball(s,1-o.blink*.6);dot(o.look[0]*s*.3,o.look[1]*s*.3,s*.64)}
  }
}
function mouth(x,y,m,o,V){
  g.save();g.translate(x,y);g.scale(m,1+(m-1)*.4);
  const D='#6E1B2C',P='#FF7D8E';g.beginPath();
  switch(o.mouth){
    case'sing':ell(0,2,8+o.open*8,2.5+o.open*13);fill(D);break;
    case'press':g.moveTo(-9,1);g.quadraticCurveTo(-4.5,-6,0,1);g.quadraticCurveTo(4.5,8,9,1);line(INK,5);break;
    case'tongue':{ell(0,0,17,11);fill(D);g.save();g.translate(0,2);g.rotate(o.ta);const l=o.tl;
      g.beginPath();g.moveTo(-10,-2);g.quadraticCurveTo(-13,l*.7,-9,l-5);g.quadraticCurveTo(0,l+9,9,l-5);g.quadraticCurveTo(13,l*.7,10,-2);g.closePath();fill(P);
      g.beginPath();g.moveTo(0,4);g.lineTo(0,l*.62);line('#E2566B',3);g.restore();break}
    case'pucker':g.save();g.rotate(o.pk*.45);g.beginPath();g.moveTo(-10,-9);g.quadraticCurveTo(o.pk*10,-14,o.pk*26,-11);g.lineTo(o.pk*26,11);g.quadraticCurveTo(o.pk*10,14,-10,9);g.closePath();fill('#EE5A6E');
      ell(o.pk*26,0,7.5,12);fill('#F78595');ell(o.pk*27,0,3.4,6);fill(D);g.restore();break;
    case'laugh':{const h=16+o.open*18;g.moveTo(-27,-8);g.quadraticCurveTo(0,-2,27,-8);g.quadraticCurveTo(24,h+6,0,h+6);g.quadraticCurveTo(-24,h+6,-27,-8);g.closePath();
      g.save();g.clip();fill(D);ell(0,h+4,17,12);fill(P);g.fillStyle='#fff';g.fillRect(-22,-9,44,8.5);g.restore();break}
    case'o':ell(0,4,9+o.open*3,12+o.open*7);fill(D);break;
    case'flat':g.moveTo(-15,2);g.lineTo(15,2);line(INK,5);break;
    case'wavy':for(let i=0;i<=24;i++)g.lineTo(-20+i/24*40,2+4.5*sin(i/24*TAU*2.2+V*5));line(INK,5);break;
    case'sleep':ell(0,2,5.5,4.5+o.open*2);fill(D);break;
    default:g.moveTo(-15,-2);g.quadraticCurveTo(0,13,15,-2);line(INK,5);
  }
  g.restore();
}
const newPose=kind=>({kind,x:0,y:0,sx:1,sy:1,rot:0,low:true,puff:0,eyes:'normal',look:[0,0],blink:0,mouth:'smile',open:0,ta:0,tl:0,pk:1,alpha:1,scale:1,brow:0,arms:0,leaf:kind==='tanuki',ears:kind==='tanuki',bubble:0,chick:0,smoke:-1,hat:false,sink:0,mound:null,fly:null,clones:null,col:null,pat:null});

function drawChar(o,cx,cy,R,V){
  const u=R/100,k=o.kind,q=o.col?{...GEO[k],col:o.col}:GEO[k],p=o.puff;
  if(o.alpha<=.01)return;
  if(o.clones){for(const c of o.clones)drawChar({...o,...c,clones:null},cx,cy,R,V);return}
  const gy=cy+R*.9;
  if(o.mound!==null){const x=cx+o.mound*u;g.beginPath();g.moveTo(x-R*.5,gy+R*.06);g.quadraticCurveTo(x,gy-R*(.55+.08*sin(V*30)),x+R*.5,gy+R*.06);g.closePath();fill('#8A5A2B')}
  if(o.sink>=1)return;
  g.save();if(o.sink>0){g.beginPath();g.rect(0,-H,W,H+gy);g.clip();g.translate(0,o.sink*R*2.4)}
  g.globalAlpha=o.alpha;
  g.translate(cx+o.x*u,cy+o.y*u+(o.low?88*u*(1-o.scale):0));g.scale(u*o.scale,u*o.scale); // 小さくなっても床に立たせる
  if(o.low){g.translate(0,88);g.rotate(o.rot);g.scale(o.sx,o.sy);g.translate(0,-88)}else{g.rotate(o.rot);g.scale(o.sx,o.sy)}
  if(o.chick>0)drawChick(0,q.oy-q.b-22*o.chick+(k==='kaeru'?6:0)+34*(1-o.chick),V);
  // からだの後ろにあるもの
  if(o.ears)for(const s of[-1,1]){ell(s*70,-64,27,27);fill('#7C4B28');ell(s*70,-61,14,14);fill('#F0926A')}
  if(k==='kaeru')for(const s of[-1,1]){ell(s*52,-62,30,29);fill(q.col)}
  if(k==='obake')for(const s of[-1,1]){ell(s*(88+p*34),lerp(34,-22,o.arms),22,14,s*lerp(.7,-.9,o.arms));fill(q.col)}
  if(k==='obake'){const w=sin(V*2.4)*4;g.beginPath();g.moveTo(-34,-84);g.quadraticCurveTo(-14,-100,-4+w,-120);g.quadraticCurveTo(8+w,-138,28+w,-128);g.quadraticCurveTo(42+w,-116,28+w,-108);g.quadraticCurveTo(20+w,-106,20+w,-113);g.quadraticCurveTo(12+w,-104,36,-82);g.closePath();fill(q.col)}
  bodyPath(k,p,V);fill(q.col);if(o.pat){g.save();g.clip();o.pat();g.restore()}
  if(k==='mogura'){
    ell(0,36,56+p*34,34);fill('#F3DCCB');
    for(const s of[-1,1])for(const y of[14,24]){g.beginPath();g.moveTo(s*30,y);g.lineTo(s*56,y+(y-20)*1.3);line('#F3DCCB',3)}
    g.beginPath();g.moveTo(-34,22);g.quadraticCurveTo(-14,2,0,0);g.quadraticCurveTo(14,2,34,22);g.closePath();fill('#F3DCCB');ell(0,7,16,12);fill('#F0627C');ell(-5,3,5,3,-.4);fill('#FFC0C8')
  }
  if(k==='tanuki'){
    ell(0,34,66+p*36,42);fill('#F6D9AE');
    for(const s of[-1,1]){ell(s*39,-13,25,20,s*.45);fill('#5B3520')}
    ell(0,10,12,8.5);fill(INK);
  }
  if(k==='kaeru'){ell(0,64,62+p*20,20);fill('#C9E27A');for(const[x,y,w]of[[0,-52,9],[-21,-42,6.5],[21,-42,6.5]]){ell(x,y,w*1.25,w);fill('#1F8247')}for(const s of[-1,1]){ell(s*8,-12,2.6,3.4);fill(INK)}}
  for(const s of[-1,1]){const r=12+p*15;ell(s*(q.cheek[0]+p*26),q.cheek[1]+p*3,r,r*.92);fill(q.chk)}
  if(k==='mogura')for(const s of[-1,1]){g.save();g.translate(s*(78+p*30),66);g.rotate(s*-.25);for(let i=-1;i<2;i++){ell(i*11,15,5,9,i*-.25);fill('#FFF1DA')}ell(0,2,22,17);fill('#FF9DAA');g.restore()}
  for(const s of[-1,1])eye(s*q.eye[0],q.eye[1]-o.brow*.3,q.eye[2],o,o.eyes,s,V,q.eyeLine||INK);
  mouth(q.mouth[0],q.mouth[1],q.mouth[2],o,V);
  if(o.leaf){g.save();g.translate(0,q.oy-q.b+1);g.rotate(-.2+sin(V*2.2)*.07);g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(-36,-4,-36,-26);g.quadraticCurveTo(-18,-42,-3,-31);g.lineTo(0,-19);g.lineTo(4,-31);g.quadraticCurveTo(20,-42,37,-24);g.quadraticCurveTo(34,-3,0,4);g.closePath();fill('#FFD633');
    for(const a of[-.75,-.35,.35,.75]){g.beginPath();g.moveTo(sin(a)*6,2-cos(a)*6);g.lineTo(sin(a)*27,2-cos(a)*27);line('#E9A91C',2.4)}g.beginPath();g.moveTo(0,3);g.lineTo(-3,15);line('#E9A91C',4);g.restore()}
  if(o.hat){const y=q.oy-q.b;g.beginPath();g.moveTo(-50,y+20);g.quadraticCurveTo(-44,y-8,-20,y-9);g.quadraticCurveTo(0,y-24,22,y-9);g.quadraticCurveTo(46,y-6,50,y+20);g.quadraticCurveTo(0,y-2,-50,y+20);fill('#8A5A2B');
    g.save();g.translate(2,y-14);g.rotate(sin(V*3)*.12);g.beginPath();g.moveTo(0,2);g.lineTo(0,-22);line('#35B06F',5);g.translate(0,-30);shape(3,14);fill('#fff');ell(0,0,5,5);fill('#F0762B');g.restore()}
  if(o.bubble>0){const r=6+o.bubble*30,bx=16+r*.7,by=q.mouth[1]-14+r*.45;ell(bx,by,r,r);g.globalAlpha=o.alpha*.82;fill('#CDEEFF');g.globalAlpha=o.alpha;line('#fff',3);ell(bx-r*.35,by-r*.38,r*.18,r*.24,.6);fill('#fff')}
  g.restore();
  if(o.fly){const[fx,fy]=o.fly,x=cx+fx*u,y=cy+fy*u,mx=cx,my=cy+q.mouth[1]*u+R*.04;
    if(o.shot>0){g.beginPath();g.moveTo(mx,my);g.quadraticCurveTo(lerp(mx,x,.5*o.shot),lerp(my,y,.5*o.shot)-R*.12,lerp(mx,x,o.shot),lerp(my,y,o.shot));line('#FF7D8E',R*.13);ell(lerp(mx,x,o.shot),lerp(my,y,o.shot),R*.1,R*.1);fill('#FF7D8E')}
    for(const s of[-1,1]){ell(x+s*R*.075,y-R*.06,R*.085,R*.05*(.5+.5*abs(sin(V*40))),s*-.5);fill('#fff')}ell(x,y,R*.075,R*.06);fill(INK)}
  if(o.smoke>=0&&o.smoke<1){const s=o.smoke;g.save();g.translate(cx,cy);g.globalAlpha=1-ease((s-.5)*2);
    for(let i=0;i<11;i++){const a=i/11*TAU+.4,d=R*(.35+out(s*1.6)*.95);ell(cos(a)*d,sin(a)*d*.85,R*(.5-.22*s),R*(.5-.22*s));fill(i%2?'#fff':'#EAF6FC')}
    ell(0,0,R*(1-s*.4),R*(1-s*.4));if(s<.45)fill('#fff');g.restore()}
}
function drawChick(x,y,V){
  g.save();g.translate(x,y+sin(V*13)*1.5);
  ell(0,0,27,25);fill('#FFE34D');line('#fff',5);ell(-9,-5,3.2,3.8);fill(INK);ell(9,-5,3.2,3.8);fill(INK);
  g.beginPath();g.moveTo(-7,1);g.lineTo(7,1);g.lineTo(0,10);g.closePath();fill('#F0762B');
  for(const s of[-1,1]){ell(s*26,4,9,5.5,s*(.5+sin(V*22)*.5));fill('#F7C92B')}
  g.restore();
}

function shape(k,r){
  g.beginPath();
  if(k===0)g.arc(0,0,r,0,TAU);
  else if(k===1)for(let i=0;i<3;i++){const a=i/3*TAU-Math.PI/2;g.lineTo(cos(a)*r*1.15,sin(a)*r*1.15)}
  else if(k===2)for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,q=i%2?r*.5:r*1.15;g.lineTo(cos(a)*q,sin(a)*q)}
  else for(let i=0;i<40;i++){const a=i/40*TAU,q=r*(.8+.28*cos(a*5));g.lineTo(cos(a)*q,sin(a)*q)}
  g.closePath();
}


/* ───────── 進行の道具 ───────── */
const KINDS=['mogura','tanuki','kaeru','obake'];
const NAME={mogura:'もぐらさん',tanuki:'たぬきさん',kaeru:'かえるさん',obake:'おばけさん'};
const PENTA=[-12,-9,-7,-5,-2,0,3,5,7,10,12,15,17];
let S=null,ac=null,silent=false,G=0,lastP=0,V=0;
const st={screen:'title',i:0,n:0,t0:0,ending:false};
let stamps=[],bits=[],queue=[],snap=null,turnAt=-9;
const now=()=>ac&&!silent?ac.currentTime:G;
const play=(name,t,...a)=>{if(S&&!silent)S[name](Math.max(t,ac.currentTime+.002),...a)};
const note=n=>440*Math.pow(2,n/12);
const later=(sec,fn)=>queue.push({t:V+sec,fn});  // 時計は音と同じなので、画面を閉じている間は止まる
const COL=['#FFFFFF','#FF5A4E','#FFD633','#35B06F','#4FC3F0'];
const stamp=(x,y)=>{stamps.push({x,y,t:V,c:pick(COL),k:Math.random()*4|0,r:Math.random()*TAU});if(stamps.length>24)stamps.shift()};
const burst=(x,y,R)=>{const n=calm?6:16;for(let i=0;i<n;i++)bits.push({x,y,R,a:i/n*TAU+Math.random()*.3,v:.8+Math.random()*.9,t:V,c:pick(COL),k:Math.random()*4|0,s:.09+Math.random()*.09})};
const idle=o=>{const c=V%3.7;o.blink=c<.14?sin(c/.14*Math.PI):0;return o};
const spring=(u,f=3,d=4)=>u<0?1:exp(-d*u)*cos(TAU*f*u);
const at=(x,y,s,fn,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);fn();g.restore()};
const poly=(p,c)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();fill(c)};
const box=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);fill(c)};
// 小さなものに付ける顔。線の太さごと縮める
const mini=(x,y,s,o,lc=INK)=>at(x,y,s,()=>{for(const z of[-1,1])eye(z*20,0,11,o,o.eyes,z,V,lc);mouth(0,20,.9,o,V)});
function ground(y,c){g.beginPath();g.moveTo(0,y+3*U);g.quadraticCurveTo(W/2,y-4*U,W,y+3*U);g.lineTo(W,H);g.lineTo(0,H);g.closePath();fill(c)}
function rays(x,y,c,k){g.save();g.translate(x,y);g.rotate(V*(calm?.05:.25));const D=Math.hypot(W,H)*out(k);g.fillStyle=c;for(let i=0;i<12;i++){const a=i/12*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(cos(a)*D,sin(a)*D);g.lineTo(cos(a+TAU/24)*D,sin(a+TAU/24)*D);g.fill()}g.restore()}
const shadow=(x,y,w)=>{ell(x,y,w,w*.15);g.globalAlpha=.2;fill(INK);g.globalAlpha=1};
const nearest=(list,x,y)=>list.reduce((a,b)=>!a||Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a,null);

let wordNow='';
function say(t){
  // 前のことばに続くときは、増えた分だけ動かす（連打しても読めるように）
  const w=$('#words'),keep=t&&wordNow&&t.startsWith(wordNow)?wordNow.length:0;wordNow=t||'';w.innerHTML='';if(!t)return;
  const d=document.createElement('div');d.className='ln';[...t].forEach((s,i)=>{const e=document.createElement('span');e.className='sy';e.textContent=s===' '?'\u2005':s;e.style.setProperty('--r',(i%2?5:-5)+'deg');if(i<keep){e.style.animation='none';e.style.transform='rotate(var(--r))'}else e.style.animationDelay=(i-keep)*.03+'s';d.append(e)});
  w.append(d);fitWords();
}
function fitWords(){const len=[...wordNow].reduce((a,s)=>a+(s===' '?.3:1),0)||1;$('#words').style.fontSize=Math.min((W>H?W*.33:W*.92)/len,W>H?H*.15:H*.095)+'px'}
const hint=t=>{$('#hint').textContent=t||''};
// 1回ぶんが終わったとき。印を1つうめて、少し見せてから次のページへ
function finish(wait=2.4){if(st.ending)return;st.ending=true;$('#dots').children[st.i]?.classList.add('f');hint('');play('tag',now()+Math.max(0,wait-.7));later(wait,()=>{st.i++;st.i>=st.n?goNight():startRound()})}
// お約束やぶり：4回に1回くらい。最初の2回では起こさない
let twistAt=3;
const isTwist=()=>{if(st.i===0)twistAt=2+(Math.random()*2|0);if(st.i!==twistAt)return false;twistAt+=3+(Math.random()*2|0);return true};
