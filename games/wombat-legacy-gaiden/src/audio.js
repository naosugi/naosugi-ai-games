// ===== 音（音声ファイルは 使わない。Web Audio で その場で 鳴らす）=====
const NOTE_N={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
function noteFreq(s){const m=/^([A-G]#?)(\d)$/.exec(s);return m?440*Math.pow(2,(NOTE_N[m[1]]+(+m[2]+1)*12-69)/12):0;}
// ---- 外伝の ために 作った 曲 ----
// ベースは 1小節 8つ（8分音符）を 低い音・1オクターブ上の くりかえしに する
const bassOct=a=>a.split(' ').map(r=>{const n=r.slice(0,-1),o=+r.slice(-1);return [r,n+(o+1),r,n+(o+1),r,n+(o+1),r,n+(o+1)].join(' ');}).join(' ');
TRACKS.gField={bpm:150,mw:'square',mv:.02,bv:.045,hv:.011,drum:'k.h.s.hhk.k.s.h.',
  mel:'A4 - C5 E5 - D5 C5 - F5 - E5 C5 - A4 C5 - D5 - B4 G4 - B4 D5 - E5 - - D5 B4 - G#4 - A4 - C5 E5 - A5 G5 - F5 - E5 F5 - A5 - - G5 - F5 E5 - D5 B4 - C5 - B4 - A4 - - - '+
      'C6 - B5 A5 - E5 - - A5 - G5 F5 - C5 - - B5 - A5 G5 - D5 G5 - G#5 - - E5 - B4 E5 - A5 A5 - G5 E5 - C5 - F5 F5 - E5 C5 - A4 - D5 - E5 F5 - E5 D5 - E5 - - - G#5 - B5 - '+
      'A5 - - - E5 - C5 - D5 - E5 - F5 - A5 - G5 - - - D5 - B4 - C5 - D5 - E5 - - - F5 - - - C5 - A4 - B4 - C5 - D5 - F5 - E5 - D5 - C5 - B4 - G#4 - B4 - E5 - - -',
  bass:bassOct('A2 F2 G2 E2 A2 F2 G2 A2 A2 F2 G2 E2 A2 F2 D2 E2 A2 D2 G2 C2 F2 D2 E2 E2')};
TRACKS.gVault={bpm:142,mw:'square',mv:.018,bv:.05,hv:.01,drum:'k.hks.h.k.hks.hs',
  mel:'D5 A4 D5 F5 E5 C5 A4 C5 A#4 F4 A#4 D5 C5 A4 F4 - G4 A#4 D5 G5 F5 D5 A#4 - A4 C#5 E5 A5 - G5 E5 C#5 D5 - - F5 - - A5 - A#5 - A5 G5 - F5 - - E5 - F5 G5 - E5 C#5 - D5 - - - A4 - D5 - '+
      'F5 - - - E5 - D5 - C5 - D5 - A4 - - - A#4 - - D5 - - F5 - E5 - - C#5 - - A4 - A5 - - - G5 - F5 - G5 - E5 - C5 - - - A#4 D5 F5 A#5 - A5 G5 - A5 - - - C#5 - E5 -',
  bass:bassOct('D2 A#1 G1 A1 D2 A#1 A1 D2 D2 F2 A#1 A1 D2 C2 A#1 A1')};
TRACKS.gTitle=Object.assign({},TRACKS.title,{bpm:100,hv:.012,drum:'h...h...h...h...'});
// 2の 曲は アクションに 合わせて 速くし、たいこを たす
for(const [k,b,dr] of [['dungeon',138,'k.h.s.h.k.k.s.h.'],['dungeon2',140,'k.h.s.hhk.h.s.h.'],['dungeon3',122,'k...s.h.k.k.s...'],['dungeon4',150,'k.h.s.h.kkh.s.h.'],['dungeon5',118,'k.k.s...k.k.s.ss'],['boss',172,'k.s.k.s.k.s.kks.'],['lastboss',180,'kks.k.s.kks.k.ss']])TRACKS[k]=Object.assign({},TRACKS[k],{bpm:b,drum:dr,hv:.008});

const AU={a:null,mus:null,se:null,noise:null,name:null,timer:null,i:0,t:0,last:{}};
const VOL=[0,.4,.75,1.15];
function ensureAudio(){try{
  if(!AU.a){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const a=AU.a=new A();
    AU.comp=a.createDynamicsCompressor();AU.comp.connect(a.destination);
    AU.se=a.createGain();AU.se.connect(AU.comp);AU.mus=a.createGain();AU.mus.connect(AU.comp);
    AU.noise=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=AU.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;applyVol();}
  if(AU.a.state==='suspended'&&!document.hidden)AU.a.resume();return true;}catch(e){return false;}}
function applyVol(){if(!AU.a)return;AU.se.gain.value=VOL[SET.se];AU.mus.gain.value=VOL[SET.bgm];}
function playMusic(name){if(AU.name===name&&AU.timer)return;stopMusic();AU.name=name;if(!AU.a||!TRACKS[name])return;
  const a=AU.a,T=TRACKS[name],step=60/T.bpm/2,mel=T.mel.trim().split(/\s+/),bass=T.bass.trim().split(/\s+/),out=a.createGain();out.connect(AU.mus);AU.out=out;
  AU.i=0;AU.t=a.currentTime+.06;
  const voice=(arr,type,vol,mul,dl)=>{const tok=arr[AU.i%arr.length];if(!tok||tok==='-'||tok==='.')return;let len=1;while(arr[(AU.i+len)%arr.length]==='-'&&len<16)len++;
    const f=noteFreq(tok)*mul;if(!f)return;const o=a.createOscillator(),g=a.createGain(),d=step*len*.9,t=AU.t+(dl||0);o.type=type;o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.setValueAtTime(vol,t+Math.max(.02,d-.06));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03);};
  AU.timer=setInterval(()=>{if(a.state!=='running')return;if(AU.t<a.currentTime-.5)AU.t=a.currentTime+.05; // タブから もどった ときに ためた 音を まとめて 鳴らさない
    while(AU.t<a.currentTime+.3){voice(mel,T.mw||'square',T.mv,1);if(T.hv)voice(mel,'triangle',T.hv*1.6,.5,step*.5);voice(bass,'triangle',T.bv,1);
      if(T.drum){const c=T.drum[AU.i%T.drum.length];if(c!=='.')drum(c,AU.t,out);}
      AU.i++;AU.t+=step;}},70);}
function drum(c,t,out){const a=AU.a,g=a.createGain();g.connect(out);
  if(c==='k'){const o=a.createOscillator();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);g.gain.setValueAtTime(.11,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);o.start(t);o.stop(t+.16);}
  else{const s=a.createBufferSource(),f=a.createBiquadFilter(),sn=c==='s';s.buffer=AU.noise;f.type='highpass';f.frequency.value=sn?1400:6500;g.gain.setValueAtTime(sn?.045:.014,t);g.gain.exponentialRampToValueAtTime(.0001,t+(sn?.11:.035));s.connect(f);f.connect(g);s.start(t,Math.random()*.5);s.stop(t+.13);}}
function stopMusic(fade){clearInterval(AU.timer);AU.timer=null;AU.name=null;if(AU.out&&AU.a){const g=AU.out,t=AU.a.currentTime,f=fade||.12;g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>{try{g.disconnect();}catch(e){}},f*1000+400);AU.out=null;}}
// ---- 効果音。同じ 音は 短い あいだに 重ねない（大ぜいに あたる ゲームなので）----
const SE_GAP={roll:.03,hit:.05,die:.045,pick:.04,fire:.09,boom:.08,thunder:.1};
function se(k,p){if(!SET.se||!AU.a||AU.a.state!=='running'||document.hidden)return;const a=AU.a,t0=a.currentTime+.005;
  if(t0-(AU.last[k]||-9)<(SE_GAP[k]||.02))return;AU.last[k]=t0;
  const osc=(type,f0,f1,dur,v,dl)=>{const t=t0+(dl||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.se);o.start(t);o.stop(t+dur+.02);};
  const nz=(dur,v,f0,f1,dl,ty)=>{const t=t0+(dl||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=AU.noise;f.type=ty||'lowpass';f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(AU.se);s.start(t,Math.random()*.4);s.stop(t+dur+.02);};
  const mel=(n,st,ty,v)=>n.split(' ').forEach((x,i)=>{const f=noteFreq(x);if(f)osc(ty||'square',f,0,st*1.9,v||.05,i*st);});
  switch(k){
    case 'tap':osc('square',700,900,.04,.04);break;
    case 'no':osc('square',200,150,.1,.04);break;
    case 'hit':osc('triangle',260,120,.06,.07);break;
    case 'die':nz(.1,.05,1600,300);osc('square',320,90,.09,.025);break;
    case 'pick':{const f=620*Math.pow(1.045,Math.min(18,p||0));osc('sine',f,f*1.5,.07,.05);break;}
    case 'won':osc('square',988,0,.05,.03);osc('square',1319,0,.12,.03,.05);break;
    case 'coin':osc('square',1175,0,.05,.04);osc('square',1568,0,.14,.04,.05);break;
    case 'jack':mel('C6 E6 G6 C6 E6 G6 C7',.06,'square',.05);mel('C5 . E5 . G5 . C6',.06,'triangle',.07);break;
    case 'leaf':nz(.9,.1,700,3600,.8,'bandpass');mel('E4 G4 B4 E5 G5 B5 E6',.085,'triangle',.11);osc('sine',90,330,.7,.12);break;   // ユーカリの葉で 起きあがる
    case 'heal':mel('C5 E5 G5 C6',.05,'sine',.07);break;
    case 'hurt':nz(.14,.14,900,200);osc('sawtooth',220,90,.16,.06);break;
    case 'claw':nz(.09,.06,3800,900,0,'bandpass');break;
    case 'rump':osc('sine',150,50,.18,.2);nz(.08,.08,700,200);break;
    case 'fire':nz(.16,.05,700,1800,0,'bandpass');break;
    case 'boom':nz(.28,.12,900,90);osc('sine',110,40,.22,.12);break;
    case 'thunder':nz(.2,.1,5200,300);osc('sawtooth',900,60,.13,.04);break;
    case 'flute':osc('sine',784,0,.22,.05);osc('sine',988,0,.26,.04,.08);break;
    case 'throw':osc('triangle',380,620,.07,.05);break;
    case 'pop':osc('sine',500,1200,.05,.05);osc('sine',640,1400,.05,.04,.05);break;
    case 'roll':nz(.3,.07,260,140);break;
    case 'wave':nz(1.5,.13,260,1500);nz(1.1,.09,2600,500,.7,'bandpass');break;   // 大波・砂あらし：遠くから 近づいて くる 音
    case 'dig':nz(.2,.16,500,160);osc('triangle',160,80,.14,.1);break;
    case 'out':nz(.24,.18,1100,120);osc('sine',90,220,.14,.16);break;
    case 'ready':mel('E6 A6',.05,'sine',.035);break;
    case 'lv':mel('C5 E5 G5 C6 E6',.06,'square',.045);break;
    case 'card':osc('square',660,0,.05,.045);osc('square',990,0,.14,.045,.05);break;
    case 'warn':osc('square',440,0,.16,.05);osc('square',440,0,.16,.05,.28);osc('square',440,0,.16,.05,.56);break;
    case 'aim':osc('square',300,500,.22,.03);break;
    case 'stomp':osc('sine',95,30,.4,.3);nz(.3,.16,600,80);break;
    case 'chest':mel('G4 A4 B4 C5 D5 E5',.07,'triangle',.07);break;
    // このゲームの ために 作った 短い 曲（手本の 曲の 旋律は まねない）
    case 'lvup':mel('D5 F#5 A5 . D6 . . F#6 A6',.055,'square',.05);mel('D4 . A4 . D5 . . A5',.055,'triangle',.08);osc('sine',90,360,.35,.09);nz(.3,.05,3000,9000,0,'highpass');break;
    case 'pick2':osc('square',784,0,.05,.05);osc('square',1175,0,.06,.05,.05);osc('square',1568,0,.2,.045,.1);nz(.18,.06,6000,12000,.06,'highpass');break;
    case 'rattle':for(let i=0;i<6;i++){osc('square',150+i*24,110,.04,.05,i*.075);nz(.03,.05,900,300,i*.075);}osc('sine',200,700,.45,.05,.05);break;
    case 'burst':nz(.4,.16,1800,160);osc('sine',150,40,.35,.22);osc('triangle',523,1046,.3,.06);nz(.6,.06,4000,12000,.05,'highpass');break;
    case 'treasure':mel('E5 . G5 . B5 . E6 . . . D6 E6 F#6 . G6',.07,'square',.05);mel('E4 . . . B4 . . . D5 . . . G5',.07,'triangle',.08);break;
    case 'roll':osc('square',1320+(p||0)*40,0,.03,.022);break;
    case 'get':mel('G5 C6 E6',.08,'square',.05);break;
    case 'evo':mel('C5 E5 G5 B5 C6 E6 G6',.07,'square',.05);osc('sine',60,240,.6,.1);break;
    case 'last':osc('sine',70,28,.9,.3);nz(.7,.16,500,60);break;
    case 'off':osc('sawtooth',330,40,.9,.07);break;      // ロボットは 電源が 落ちる 音
    case 'win':mel('G5 G5 G5 C6 . B5 C6 . E6',.12,'square',.055);mel('C4 . G4 E4 . G4 C5',.15,'triangle',.07);break;
    case 'lose':mel('E5 D5 C5 A4 . G4 . E4',.17,'triangle',.08);break;
    case 'crack':nz(.5,.2,900,60);osc('sine',70,34,.5,.2);break;
    case 'stampit':osc('sine',180,40,.28,.28);nz(.12,.14,2400,200);break;
    case 'buy':mel('C5 G5 C6',.06,'square',.05);break;
  }}
// 画面を 消したり ほかの タブに いったら 音を 止める
document.addEventListener('visibilitychange',()=>{try{if(AU.a)document.hidden?AU.a.suspend():AU.a.resume();}catch(e){}});
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{if(!AU.a){if(ensureAudio()&&AU.want)playMusic(AU.want);}else ensureAudio();},true);
// 曲を たのむ：まだ 音を 鳴らせない ときは、さいしょに さわった ときに 鳴る
function music(n){AU.want=n;if(AU.a)playMusic(n);}
