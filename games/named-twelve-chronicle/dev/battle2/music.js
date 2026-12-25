// 曲。音声ファイルは使わず、始めに1回だけ裏で音に書き出して、くり返し流す（戦闘中に重くしないため）
// 主題「すべては魔王のために」（11音）：レララシ♭｜ラファソミ｜ファミレ。いくつかの曲に、形を変えて隠す
const MUSIC=(()=>{
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},mid=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);return N[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)};
const line=(str,b0=0,tr=0)=>{let b=b0;const o=[];for(const w of str.replace(/\|/g,' ').trim().split(/\s+/)){const[a,d]=w.split(':');const n=+d;if(a!=='r')o.push([b,mid(a)+tr,n]);b+=n}return o};
const CH=s=>{const m=/^([A-G][#b]?)(m|dim|sus|7)?$/.exec(s),r=(N[m[1][0]]+(m[1][1]==='#'?1:m[1][1]==='b'?-1:0)+12)%12,q=m[2];return{r,n:q==='m'?[0,3,7]:q==='dim'?[0,3,6]:q==='sus'?[0,5,7]:q==='7'?[0,4,7,10]:[0,4,7]}};
// 「Dm Gm | F C」→ 1小節を等分して [拍, 長さ, 和音]
const chords=(s,b0=0)=>s.split('|').filter(q=>q.trim()).flatMap((bar,i)=>{const c=bar.trim().split(/\s+/);return c.map((x,k)=>[b0+i*4+k*4/c.length,4/c.length,CH(x)])});
function kit(c,out){const wet=c.createGain(),cv=c.createConvolver(),L=c.sampleRate*2.2|0,ir=c.createBuffer(2,L,c.sampleRate);let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<L;i++){const t=i/c.sampleRate,a=.25+.6*Math.exp(-t*2.2);lp+=a*((R()*2-1)-lp);d[i]=lp*Math.exp(-t*3)*(t<.012?0:1)}}cv.buffer=ir;wet.connect(cv);cv.connect(out);
 let so=.5;const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
 const f=m=>440*2**((m-69)/12),ch=(vol,pan,rv,wide)=>{const g=c.createGain(),p=c.createStereoPanner();g.gain.value=vol;p.pan.value=pan;g.connect(p);p.connect(out);const s=c.createGain();s.gain.value=rv;p.connect(s);s.connect(wet);if(wide){const d=c.createDelay(.05),q=c.createStereoPanner(),w=c.createGain();d.delayTime.value=.013;q.pan.value=-Math.sign(pan||1)*.85;w.gain.value=.62;g.connect(d);d.connect(w);w.connect(q);q.connect(out)}return g};
 const env=(t,a,d,s,l,r,v)=>{const g=c.createGain(),e=t+Math.max(l,a+.01);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(v*s,t+a,d);g.gain.setTargetAtTime(0,e,r/3.5);return[g,e+r*1.6]};
 const osc=(ty,fr,t,e,to,dt=0,g=1)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=fr;o.detune.value=dt;let q=to;if(g!==1){q=c.createGain();q.gain.value=g;q.connect(to)}o.connect(q);o.start(t);o.stop(e);return o};
 const vib=(os,t,e,dep,rate=5.2,dl=.22)=>{const l=c.createOscillator(),g=c.createGain();l.frequency.value=rate;g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+dl);g.gain.linearRampToValueAtTime(dep,t+dl+.25);l.connect(g);os.forEach(o=>g.connect(o.detune));l.start(t);l.stop(e)};
 const flt=(ty,fr,q,to)=>{const b=c.createBiquadFilter();b.type=ty;b.frequency.value=fr;b.Q.value=q;b.connect(to);return b};
 const nz=(t,d,v,ty,fr,q,to,rel)=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=nb;s.loop=true;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(flt(ty,fr,q,g));g.connect(to);s.start(t,(so=(so*7.31+.137)%1)*1.5);s.stop(t+d+.02)};
 const I={
 strings:(o,t,m,l,v)=>{const[g,e]=env(t,.07,.4,.85,l,.22,v*.13);g.connect(o);const b=flt('lowpass',Math.min(5200,1500+f(m)*2.6),.5,g);const q=[-9,0,8].map(d=>osc('sawtooth',f(m),t,e,b,d));if(l>.7)vib(q,t,e,9)},
 pad:(o,t,m,l,v)=>{const[g,e]=env(t,.28,.6,.9,l,.5,v*.075);g.connect(o);const b=flt('lowpass',1500,.3,g);[-7,7].forEach(d=>osc('sawtooth',f(m),t,e,b,d))},
 stac:(o,t,m,l,v)=>{const[g,e]=env(t,.012,.07,.12,Math.min(l,.1),.09,v*.17);g.connect(o);const b=flt('lowpass',2600,.6,g);[-6,6].forEach(d=>osc('sawtooth',f(m),t,e,b,d))},
 brass:(o,t,m,l,v)=>{const[g,e]=env(t,.035,.18,.72,l,.13,v*.19);g.connect(o);const b=flt('lowpass',500,1,g),p=700+f(m)*3.4*(.6+v*.5);b.frequency.setValueAtTime(450,t);b.frequency.linearRampToValueAtTime(Math.min(p,6000),t+.05);b.frequency.setTargetAtTime(Math.min(p*.62,4200),t+.06,.16);const q=[-5,5].map(d=>osc('sawtooth',f(m),t,e,b,d));osc('square',f(m),t,e,b,0,.22);if(l>.8)vib(q,t,e,8,5.4,.35)},
 low:(o,t,m,l,v)=>{const[g,e]=env(t,.03,.2,.75,l,.14,v*.26);g.connect(o);const b=flt('lowpass',Math.min(1900,f(m)*7),1,g);[-6,6].forEach(d=>osc('sawtooth',f(m),t,e,b,d));osc('sine',f(m),t,e,g,0,.5)},
 ocarina:(o,t,m,l,v)=>{const[g,e]=env(t,.05,.3,.86,l,.16,v*.34);g.connect(o);const q=[osc('sine',f(m),t,e,g),osc('triangle',f(m),t,e,g,3,.35),osc('sine',f(m)*2,t,e,g,0,.1)];if(l>.6)vib(q,t,e,14,5,.25);nz(t,.07,v*.05,'bandpass',f(m)*3,1.5,o)},
 harp:(o,t,m,l,v)=>{const g=c.createGain(),D=1.9-(m-40)*.016;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.3,t+.004);g.gain.setTargetAtTime(0,t+.004,D/4.2);g.connect(o);const e=t+D+.3;osc('triangle',f(m),t,e,g);osc('sine',f(m)*2.003,t,e,g,0,.28);osc('sine',f(m)*4.01,t,t+.25,g,0,.09)},
 bell:(o,t,m,l,v)=>{const g=c.createGain();g.gain.setValueAtTime(v*.2,t);g.gain.setTargetAtTime(0,t+.002,.42);g.connect(o);osc('sine',f(m),t,t+2,g);osc('sine',f(m)*2.76,t,t+.5,g,0,.22);osc('sine',f(m)*5.4,t,t+.16,g,0,.12)},
 choir:(o,t,m,l,v)=>{const[g,e]=env(t,.13,.5,.9,l,.4,v*.5);g.connect(o);const mx=c.createGain();[[560,5,1],[1050,7,.6],[2500,8,.22]].forEach(([fr,q,a])=>{const h=c.createGain();h.gain.value=a;h.connect(g);mx.connect(flt('bandpass',fr,q*.55,h))});const q=[-11,0,10].map(d=>osc('sawtooth',f(m),t,e,mx,d,.33));vib(q,t,e,13,4.8,.3)},
 gtr:(o,t,m,l,v)=>{const[g,e]=env(t,.006,.12,.5,l,.05,v*.1);const h=flt('lowpass',2700,.7,g);g.connect(o);const w=c.createWaveShaper(),k=new Float32Array(257);for(let i=0;i<257;i++)k[i]=Math.tanh((i/128-1)*3.4);w.curve=k;w.connect(h);const p=c.createGain();p.gain.value=.5;p.connect(w);[0,7,12].forEach((q,i)=>osc('sawtooth',f(m+q),t,e,p,i*3-3))},
 bass:(o,t,m,l,v)=>{const[g,e]=env(t,.006,.16,.6,l,.05,v*.34);g.connect(o);const b=flt('lowpass',900,1.4,g);b.frequency.setValueAtTime(2200,t);b.frequency.setTargetAtTime(850,t,.09);osc('sawtooth',f(m),t,e,b,0,.55);osc('square',f(m),t,e,b,4,.2);osc('sine',f(m),t,e,g,0,.3)},
 timp:(o,t,m,l,v)=>{const g=c.createGain();g.gain.setValueAtTime(v*.42,t);g.gain.setTargetAtTime(0,t+.01,.22);g.connect(o);const a=osc('sine',f(m)*1.25,t,t+1.5,g);a.frequency.setTargetAtTime(f(m),t,.018);osc('sine',f(m)*1.5,t,t+.7,g,0,.3);nz(t,.05,v*.25,'lowpass',900,.5,o)},
 K:(o,t,v)=>{const g=c.createGain();g.gain.setValueAtTime(v*.5,t);g.gain.setTargetAtTime(0,t+.02,.06);g.connect(o);const a=osc('sine',130,t,t+.45,g);a.frequency.setTargetAtTime(46,t,.03);nz(t,.015,v*.3,'highpass',2500,.5,o)},
 S:(o,t,v)=>{nz(t,.17,v*.42,'bandpass',2300,.5,o);nz(t,.09,v*.24,'highpass',5200,.5,o);const g=c.createGain();g.gain.setValueAtTime(v*.36,t);g.gain.setTargetAtTime(0,t,.04);g.connect(o);const a=osc('triangle',240,t,t+.3,g);a.frequency.setTargetAtTime(170,t,.02)},
 M:(o,t,v)=>{nz(t,.13,v*.26,'bandpass',3000,.5,o)}, // 行進の小太鼓（弱く細かい）
 H:(o,t,v)=>nz(t,.045,v*.16,'highpass',8200,.6,o),O:(o,t,v)=>nz(t,.26,v*.14,'highpass',7600,.6,o),C:(o,t,v)=>{nz(t,1.7,v*.24,'highpass',4600,.4,o);nz(t,.5,v*.12,'bandpass',3100,.7,o)},
 T:(o,t,v,k=0)=>{const g=c.createGain();g.gain.setValueAtTime(v*.55,t);g.gain.setTargetAtTime(0,t+.01,.1);g.connect(o);const a=osc('sine',[190,150,115,88][k],t,t+.7,g);a.frequency.setTargetAtTime([140,108,82,64][k],t,.05);nz(t,.03,v*.12,'bandpass',1200,.8,o)}};
 return{I,ch,seed:v=>so=v}}
// ---- 曲 ----
const SONG={
 title:{n:'すべては魔王のために（主題）',bpm:80,bars:32,intro:0,vol:1.15,write(P){const{ln,pad,arp,bs,dr,ch}=P,
  A1='D4:.5 A4:.5 A4:1 Bb4:2 | A4:.5 F4:.5 G4:1 E4:2 | F4:1 E4:1 D4:2 |',c1='Dm Gm | F C C C | Bb A Dm Dm | Dm |',A2='F4:.5 A4:.5 C5:1 D5:2 | C5:.5 A4:.5 Bb4:1 G4:2 | A4:1 F4:1 E4:2 | E4:1 A4:1 C#5:2',c2=' Dm Bb | F Gm Gm Gm | Dm Dm A A | A',
  cB='Bb C | F Dm | Gm C | F A | Bb C | Am Dm | Gm A | A',B='D5:1.5 F5:.5 E5:1 C5:1 | A4:1 C5:1 F5:2 | Bb4:1 D5:1 C5:.5 D5:.5 E5:1 | F5:2 E5:1 C#5:1 | D5:1.5 F5:.5 G5:1 E5:1 | E5:1 C5:1 D5:.5 E5:.5 F5:1 | G5:1 D5:1 E5:1 A5:1 | A5:3 r:1',
  M='D4:.5 A4:.5 A4:1 B4:2 | A4:.5 F#4:.5 G4:1 E4:2 | F#4:1 E4:1 D4:2 | D4:3 r:1',cM='D G | D Em A A | D A D D | D';
  // はじまり：笛と竪琴だけ
  ln('ocarina',A1+'D4:3 r:1',0,.8,12);arp(c1.slice(0,-1),0,.55,.5);
  // ひろがる：弦が主題を引きつぐ
  const a=16;ln('strings',A1+'D4:2 r:1 E4:.5 F4:.5 |'+A2,a,.85,12);ln('strings',A1+'D4:2 r:1 E4:.5 F4:.5 |'+A2,a,.5);pad(c1+c2,a,.8);arp(c1+c2,a,.42,.5);bs(c1+c2,a,.55,'L');ln('bell','r:4|r:4|r:2 A5:.5 D6:.5 F6:1|r:2 A5:.5 F6:.5 D6:1|r:4|r:2 G5:.5 Bb5:.5 D6:1|r:4|r:2 E6:1 C#6:1',a,.5);
  // 明るくなる：笛と金管のかけあい
  const b=48;ln('ocarina',B,b,.7,0);ln('strings',B,b,.7);pad(cB,b,.9);arp(cB,b,.4,.5);bs(cB,b,.62,'L');ln('brass','r:4|r:2 A3:.5 C4:.5 D4:1|r:4|r:2 C#4:1 E4:1|r:4|r:2 F4:1 A4:1|r:4|E4:.5 E4:.5 E4:1 G4:1 C#4:1',b,.45);ch('timp','D2',b+28,.4);for(let i=0;i<8;i++)ch('timp','A2',b+28+i*.5,.25+i*.06);
  // いちばん大きく：金管と合唱。最後だけ、明るい調に変わる
  const d=80;ln('brass',A1+'D4:4 |'+M,d,.95);ln('strings',A1+'D4:4 |'+M,d,.8,12);ln('choir',(A1+'D4:4 |'+M),d,.5);pad(c1+' '+cM,d,1);bs(c1+' '+cM,d,.8,'L');arp(c1+' '+cM,d,.32,.25);dr('C',[d,d+16],.9);[0,2,4,6,8,10,12,13,14,14.5,15,15.5,16,18,20,22,24,26,28].forEach(q=>ch('timp',q%4===2?'A2':'D2',d+q,.62));
  // しずまって、はじまりへ戻る
  const e=112;arp('Gm | A | Dm | Dm',e,.5,.5);pad('Gm | A | Dm | Dm',e,.6);ln('ocarina','r:2 Bb5:1 G5:1 | A5:2 E5:2 | F5:1 E5:1 D5:2 | D5:3 r:1',e,.5)}},
// 戦いの曲は、3つの部分に分けて作り、戦いの進み方で切りかえる（曲の長さを決め打ちにしても、戦いの長さは毎回ちがうため）
 //   main＝始まり／mid＝増援（ギガノ戦では、必殺技を受けたあと）／climax＝決着の直前。切りかえは小節の頭で行う
 battle:{n:'ふつうの戦い',bpm:176,vol:.92,parts:{
  main:{intro:8,bars:42,write(P){const T=BT(P);P.ln('brass','E4:.5 r:.25 E4:.25 G4:.5 E4:.5 A4:.5 G4:.5 D4:1 | C5:.5 r:.25 C5:.25 B4:.5 G4:.5 F#5:.5 D#5:.5 B4:1',0,.9);P.gt('Em | C B',0,.8);P.bs('Em | C B',0,.85,'8');P.beat(0,2,'rock');P.dr('C',[0],1);
   T.A(8);T.PRE(40);T.CHO(56,0);T.LOW(88);T.PRE(120,2);T.CHO(136,2,1,'B')}},
  mid:{intro:16,bars:20,write(P){const T=BT(P);T.PRE(0);T.CHO(16,0,1,'C#');T.CHO(48,2,1,'B')}},
  climax:{intro:4,bars:17,write(P){const T=BT(P);P.pad('D',0,1.1);P.gt('D',0,.9);P.bs('D',0,.95,'8');P.ln('brass','D4:.5 D4:.5 F#4:.5 F#4:.5 A4:.5 A4:.5 C5:.5 D5:.5',0,1);for(let i=0;i<16;i++)P.dr('S',[i/4],.35+i*.045);P.dr('T',[2,2.5,3,3.5],.9);
   T.CHO(4,3,2,'E');T.CHO(36,5,2,'D')}}}},
 giga:{n:'ギガノ',bpm:148,vol:.9,parts:{
  main:{intro:8,bars:26,write(P){const T=GT(P);P.ln('low','D3:.5 A3:.5 A3:1 Bb3:2 | A3:2 C#4:2',0,1);P.ln('choir','D4:4 | A4:2 C#5:2',0,.8);P.bs('Dm | A',0,.7,'L');P.beat(0,2,'march');P.dr('C',[0],1);for(const q of[0,.5,1,4,5,5.5,6,6.5,7,7.5])P.ch('timp',q>=4?'A2':'D2',q,.75);
   T.TH(8,0);T.MA(40,0);T.BU(72)}},
  mid:{intro:0,bars:16,write(P){const T=GT(P);T.MA(0,2,1);T.TH(32,2,1)}},
  climax:{intro:0,bars:16,write(P){const T=GT(P);T.TH(0,3,2);T.MA(32,5,1)}}}}};
// ふつうの戦い：サビは「タタタ・ターンタタン」の形をくり返して覚えやすくし、2音・3音・5音と調を上げていく
const half=(f,c,o,...a)=>f(c,o,...a,2); // 2拍だけ鳴らす
const BT=P=>{const{ln,pad,bs,dr,ch,beat,gt,st,key}=P,
 cA='Em | C | D | G B | Em | C | Am | B',A='E5:.75 B4:.75 E5:.5 F#5:1 G5:1 | G5:.75 F#5:.75 E5:.5 C5:2 | D5:.75 A4:.75 D5:.5 E5:1 F#5:1 | G5:1.5 D5:.5 F#5:1 D#5:1 | E5:.75 B4:.75 E5:.5 G5:1 B5:1 | A5:.75 G5:.75 E5:.5 G5:2 | A5:.5 G5:.5 E5:.5 C5:.5 A4:1 C5:1 | B4:1 D#5:1 F#5:1.5 r:.5',
 cH='C | D | Bm | Em | C | D | Am D | ',H0='G5:.5 G5:.5 E5:.5 G5:1 A5:.5 B5:1 | A5:1.5 F#5:.5 D5:1 F#5:1 | F#5:.5 F#5:.5 D5:.5 F#5:1 G5:.5 A5:1 | G5:1.5 E5:.5 B4:1 E5:1 | G5:.5 G5:.5 E5:.5 G5:1 A5:.5 B5:1 | D6:1.5 C6:.5 B5:1 A5:1 | C6:1 B5:.5 A5:.5 A5:1 F#5:1 | E5:3 r:1';
 return{
 A(o,f){ln('brass',A,o,.88);ln('strings',A,o,f?.75:.45,f?12:0);gt(cA,o,.7);bs(cA,o,.85,'8');beat(o,8,'rock');dr('C',[o],1);pad(cA,o,.55);if(f)st(cA,o,.4)},
 PRE(o,k=0){key(k);const c='Am | Bm | C | D';ln('strings','C5:.5 C5:.5 C5:.5 E5:1.5 C5:1 | D5:.5 D5:.5 D5:.5 F#5:1.5 D5:1 | E5:.5 E5:.5 E5:.5 G5:1.5 E5:1 | F#5:.5 F#5:.5 A5:.5 A5:.5 D6:1.5 r:.5',o,.9);ln('brass','r:2 A4:.5 A4:.5 C5:1|r:2 B4:.5 B4:.5 D5:1|r:2 C5:.5 C5:.5 E5:1|D5:.5 D5:.5 F#5:.5 F#5:.5 A5:1.5 r:.5',o,.75);pad(c,o,.9);bs(c,o,.85,'8');gt(c,o,.5);beat(o,3,'toms');for(let i=0;i<16;i++)dr('S',[o+12+i/4],.3+i*.05);dr('K',[o+12,o+13,o+14,o+15],1);dr('C',[o],.7);key(0)},
 // f：0ふつう 1厚く 2全部（合唱・対旋律つき）。last＝最後の小節の和音（つぎの調へつなぐ）
 CHO(o,k,f=0,last){key(k);const H=last?H0.replace('E5:3 r:1','E5:2 r:2'):H0;const c=cH+(last?'Em':'Em');ln('brass',H,o,.95,-12);ln('strings',H,o,1);ln('ocarina',H,o,.45);if(f)ln('brass',H,o,.6);if(f>1){ln('choir','E5:4|F#5:4|D5:4|E5:4|G5:4|A5:4|C5:2 D5:2|E5:4',o,.75);ln('bell','r:2 G5:.5 B5:.5 E6:1|r:2 F#5:.5 A5:.5 D6:1|r:2 D5:.5 F#5:.5 B5:1|r:2 E5:.5 G5:.5 B5:1|r:2 G5:.5 B5:.5 E6:1|r:2 A5:.5 D6:.5 F#6:1|r:4|r:4',o,.5)}
  else ln('low','r:3 G3:.5 A3:.5|r:3 F#3:.5 A3:.5|r:3 D4:.5 C#4:.5|B3:1.5 G3:.5 E3:2|r:3 G3:.5 A3:.5|r:3 A3:.5 C4:.5|C4:2 A3:2|G3:1 B3:1 E3:2',o,.7);
  const cc=last?cH.slice(0,-2):c;pad(cc,o,1);bs(cc,o,.95,'8');gt(cc,o,.68);if(f)st(cc,o,.55);beat(o,last?7:8,f?'drive':'wide');dr('C',[o,o+16],1);
  if(last){half(pad,'Em',o+28,1);half(bs,'Em',o+28,.9,'8') /* 後半は、つぎの調の属和音 */;key(0);const L=o+28;half(pad,last,L+2,1);half(gt,last,L+2,.8);half(bs,last,L+2,.95,'8');for(let i=0;i<12;i++)dr(i<6?'S':'T',[L+1+i/4],.5+i*.04);dr('K',[L,L+1,L+2,L+3],1)}key(0)},
 // 低い所で、主題がこっそり鳴る（この魔物も、協会の仕込み）
 LOW(o){const c='Em Am | G D | C B Em Em | Em | Em Am | G D | C B Em Em | B',m='E3:.5 B3:.5 B3:1 C4:2 | B3:.5 G3:.5 A3:1 F#3:2 | G3:1 F#3:1 E3:2 |';ln('low',m+'E3:3 r:1|'+m+'F#3:1 F#3:1 B2:2',o,.95);ln('brass','r:4|r:4|r:4|r:2 B4:.5 E5:.5 G5:1|E5:1.5 B4:.5 C5:2|D5:1.5 B4:.5 A4:2|E5:1 F#5:1 B4:1 G5:1|F#5:.5 F#5:.5 F#5:.5 A5:.5 B5:2',o,.78);st(c,o,.55);bs(c,o,.68,'4');beat(o,4,'toms');beat(o+16,4,'rock');dr('C',[o,o+16],.8);pad(c,o+16,.8)}}};
// ギガノ：主題（大真面目）→ほまれの行進→力をためる。必殺技の着弾で、調が上がった部分に飛びこむ
const GT=P=>{const{ln,pad,bs,dr,ch,beat,st,arp,key}=P,
 M='D4:.5 A4:.5 A4:1 Bb4:2 | A4:.5 F4:.5 G4:1 E4:2 | F4:1 E4:1 D4:2 | D4:2.5 D4:.5 E4:.5 F4:.5 | F4:.5 A4:.5 C5:1 D5:2 | C5:.5 A4:.5 Bb4:1 G4:2 | A4:1 F4:1 E4:2 | E4:.5 E4:.5 G4:.5 E4:.5 C#4:2',cM='Dm Gm | F C C C | Bb A Dm Dm | Dm | Dm Bb | F Gm Gm Gm | Dm A | A',
 cB='F | C | Dm | Am | Bb | F | Gm | A',B='C5:1 F5:1.5 G5:.5 A5:1 | G5:1.5 E5:.5 C5:2 | D5:1 F5:1.5 E5:.5 D5:1 | E5:1 C5:1 A4:2 | Bb4:1 D5:1.5 F5:.5 Bb5:1 | A5:1.5 F5:.5 C5:2 | D5:1 G5:1 Bb5:1 A5:.5 G5:.5 | A5:2 E5:1 C#5:1',
 cC='Dm | Eb | Dm | Eb | Gm | C#dim | A | A',C='A4:4 | Bb4:4 | D5:3 A4:1 | Bb4:4 | D5:4 | E5:4 | E5:4 | E5:2 C#5:2',tp=(o,n,s)=>{for(let i=0;i<n;i++)ch('timp',['D2','A2'][i%2],o+i*2,s)};
 return{
 TH(o,k,f=0){key(k);ln('brass',M,o,1);if(f>1){ln('choir',M,o,.8);ln('ocarina','r:2 D6:1 Bb5:1|C6:2 G5:2|D6:1 C#6:1 A5:2|r:1 A5:1 D6:2|r:2 F6:1 D6:1|C6:2 D6:2|F6:1 D6:1 C#6:2|E6:1 C#6:1 A5:2',o,.36)}else ln('low',M,o,.55,-12);ln('strings',M,o,f?.85:.6,12);st(cM,o,.58);bs(cM,o,.88,'M');pad(cM,o,.85);beat(o,8,f?'march2':'march');dr('C',f?[o,o+8,o+16,o+24]:[o,o+16],1);tp(o,16,f?.62:.5);key(0)},
 MA(o,k,f=0){key(k);ln('strings',B,o,1);ln('brass',B,o,f?.95:.72);if(f){ln('brass',B,o,.6,-12);ln('choir','A4:4|G4:4|F4:4|E4:4|D5:4|C5:4|Bb4:4|A4:4',o,.7)}ln('low','A3:2 C4:2|E4:2 G3:2|F3:2 A3:2|C4:2 E3:2|D4:2 F3:2|C4:2 A3:2|Bb3:2 G3:2|A3:1 A3:.5 A3:.5 A3:2',o,.5);pad(cB,o,1);bs(cB,o,.88,'M');beat(o,8,f?'march2':'march');dr('C',[o,o+16],1);arp(cB,o,.3,.5);if(f)st(cB,o,.45);tp(o,16,.4);key(0)},
 BU(o){ln('choir',C,o,1);ln('choir',C,o,.55,-12);st(cC,o,.75);bs(cC,o,.85,'8');beat(o,8,'toms');dr('C',[o,o+16,o+24],.8);for(let i=0;i<16;i++)ch('timp','A2',o+24+i*.5,.3+i*.035);ln('low','r:4|r:4|D3:.5 D3:.5 D3:1 D3:2|Eb3:4|G3:.5 G3:.5 G3:1 G3:2|E3:4|A3:.5 A3:.5 A3:1 A3:2|A3:1 A3:1 A3:2',o,.8)}}};
const MIX={strings:[.8,-.45,.3,1],pad:[.85,.6,.35,1],stac:[.85,-.5,.2],brass:[.82,.25,.26],low:[.62,.45,.2],ocarina:[.62,-.1,.42],harp:[.62,-.4,.36],bell:[.5,.45,.5],choir:[.8,-.4,.45,1],gtr:[.68,.65,.06,1],bass:[.56,0,.03],timp:[.75,-.12,.28],dr:[.72,0,.12]};
function plan(key,span,part='main'){const Z=SONG[key],S={...Z,...(Z.parts?Z.parts[part]:{})},B=60/S.bpm,loop=(S.bars*4-S.intro),end=S.bars*4,ev=[];let TR=0;
 const put=(i,b,m,l,v)=>ev.push([b,i,m,l,v]),drum=(k,b,v,x)=>ev.push([b,k,x,0,v,1]),low=(r,lo)=>lo+((r-lo)%12+12)%12;
 const chT=(s,b,L)=>chords(s,b).map(([q,l,h])=>[q,L||l,{r:(h.r+TR+12)%12,n:h.n}]);const P={key:k=>TR=k,ln:(i,s,b,v,tr=0)=>line(s,b,tr+TR).forEach(([q,m,l])=>put(i,q,m,l*.96,v*(q%4===0?1:q%1===0?.93:.86))),ch:(i,n,b,v)=>put(i,b,mid(n)+TR,1,v),
  pad:(s,b,v,L)=>chT(s,b,L).forEach(([q,l,h])=>h.n.slice(0,3).forEach((n,i)=>put('pad',q,low(h.r+n,55),l,v))),
  arp:(s,b,v,st)=>chT(s,b).forEach(([q,l,h])=>{const n=[0,1,2,3,4,3,2,1],T=k=>low(h.r,50)+h.n[k%3]+12*(k/3|0);for(let i=0;i<l/st;i++)put('harp',q+i*st,T(n[i%8]),st,v*(i?.8:1))}),
  bs:(s,b,v,mode,L)=>chT(s,b,L).forEach(([q,l,h])=>{const r=low(h.r,33);if(mode==='L'){put('bass',q,r,l*.96,v*.8);return}const u=mode==='8'?.5:mode==='4'?1:.5;for(let i=0;i<l/u;i++){const p=mode==='M'?[0,null,0,0,7,null,0,0][i%8]:mode==='8'?[0,0,0,12,0,0,7,12][i%8]:0;if(p!=null)put('bass',q+i*u,r+(p===7?h.n[2]:p),u*.82,v*(i%2?.8:1))}}),
  gt:(s,b,v,L)=>chT(s,b,L).forEach(([q,l,h])=>{const r=low(h.r,40);for(let i=0;i<l*2;i++){const k=[1,0,.55,.8,0,.75,.55,0][i%8];if(k)put('gtr',q+i*.5,r,k>.7?.42:.2,v*k)}}),
  st:(s,b,v)=>chT(s,b).forEach(([q,l,h])=>{const T=[h.r,h.r+h.n[2],h.r+12,h.r+h.n[1]+12].map((n,i)=>low(h.r,57)+n-h.r);for(let i=0;i<l*4;i++)put('stac',q+i*.25,T[[0,2,1,2,3,2,1,2][i%8]],.2,v*(i%4===0?1:.68))}),
  dr:(k,bs_,v)=>bs_.forEach(b=>drum(k,b,v)),
  beat:(b,n,k)=>{const pt={rock:{K:'x...x.x.x..xx...',S:'....x.......x...',H:'x.x.x.x.x.x.x.x.'},drive:{K:'x...x...x...x.x.',S:'....x.......x..x',O:'..x...x...x...x.',H:'x.x.x.x.x.x.x.x.'},wide:{K:'x.....x.x.......',S:'....x.......x...',O:'x...x...x...x...',H:'..x...x...x...x.'},toms:{K:'x.......x.......'},march:{K:'x.......x.......',M:'x..xx.x.x..xx.xx',S:'....x.......x...'},march2:{K:'x...x...x...x...',M:'x.xxx.x.x.xxxxxx',S:'....x.......x...',O:'..x...x...x...x.'}}[k];
   for(let r=0;r<n;r++){const fill=r===n-1;for(const q in pt)[...pt[q]].forEach((c_,i)=>{if(c_==='x'&&!(fill&&i>=8&&q!=='K'))drum(q,b+r*4+i/4,(i%4===0?1:.72)*(q==='M'&&i%8?.75:1))});if(k==='toms')[0,3,6,8,11,14].forEach((i,j)=>drum('T',b+r*4+i/4,j%3?.7:1,[3,2,3,3,2,1][j]));if(fill)[8,9,10,11,12,13,14,15].forEach((i,j)=>drum(j<4?'S':'T',b+r*4+i/4,.55+j*.06,j<4?0:j-4))}}};
 S.write(P);const T0=.05;
 // くり返しのつなぎ目に、前の回の余韻が残るよう、頭の数秒をもう一度うしろに足す
 let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(const e of ev){e[6]=e[5]?0:R()*.006;e[7]=R()}const tailB=span/B;for(const e of[...ev])if(e[0]>=S.intro&&e[0]<S.intro+tailB)ev.push([e[0]+loop,...e.slice(1)]);
 return{ls:T0+S.intro*B+span,le:T0+end*B+span,B,ev:ev.map(([b,k,m,l,v,d,j,q])=>[T0+b*B+(j||0),k,m,l*B,v,d,q]).sort((a,b)=>a[0]-b[0])}}
// 9秒ずつ書き出して、余韻を重ねてつなぐ（1度に全部書き出すと、とても遅い）
async function render(key,rate=32000,onPart,part='main'){const S=SONG[key],span=3,{ev,ls,le}=plan(key,span,part),len=Math.ceil((le+.1)*rate),out=new AudioBuffer({numberOfChannels:2,length:len,sampleRate:rate}),D=[out.getChannelData(0),out.getChannelData(1)],W=9,TL=6;
 for(let a=0;a<le;a+=W){await gate(key);const c=new(window.OfflineAudioContext||webkitOfflineAudioContext)(2,Math.ceil((W+TL)*rate),rate),m=c.createGain();m.gain.value=S.vol;const lo=c.createBiquadFilter(),hi=c.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=130;lo.gain.value=-3.5;hi.type='highshelf';hi.frequency.value=2200;hi.gain.value=5.5;m.connect(lo);lo.connect(hi);hi.connect(c.destination);const{I,ch,seed}=kit(c,m),bus={},E=ev.filter(e=>e[0]>=a&&e[0]<a+W);for(const e of E){const n=e[5]?'dr':e[1];bus[n]=bus[n]||ch(...MIX[n])}for(const[t,k,x,l,v,d,q]of E)if(seed(q),d)I[k](bus.dr,t-a,v,x);else I[k](bus[k],t-a,x,l,v);
  const b=await c.startRendering(),o=Math.round(a*rate);for(let q=0;q<2;q++){const s=b.getChannelData(q),d=D[q],n=Math.min(s.length,len-o);for(let i=0;i<n;i++)d[o+i]+=s[i]}if(onPart)onPart(out,Math.min(le,a+W),ls,le)}
 return{b:out,ls,le}}
// ---- 流す ----：書き出しながら流し始め、できあがったら1本につなぎ替えて、くり返す
const T0=.05,done={},parts={},wait={};let AC2=null,mg=null,cur=null,vol=.42,duckV=1;
const PT_=k=>SONG[k].parts?Object.keys(SONG[k].parts):['main'];
// 下ごしらえ：いま鳴らす曲を先に作る。ほかの曲は、それが終わるまで待つ
const full=k=>PT_(k).every(p=>done[k+'/'+p]);
const gate=async k=>{while(cur&&cur.k!==k&&!full(cur.k))await new Promise(r=>setTimeout(r,200))};
const one=async(k,p)=>{const id=k+'/'+p;if(done[id])return;done[id]=await render(k,32000,p==='main'?(b,to,ls,le)=>{parts[k]={b,to,ls,le};if(cur&&cur.k===k)cur.feed()}:null,p);if(cur&&cur.k===k){if(p==='main')cur.feed();if(cur.pend===p)cue(p)}};
// 山場は短い戦いでも要るので、中ほどより先に作る
const make=k=>wait[k]||(wait[k]=(async()=>{await one(k,'main');for(const p of PT_(k).slice(1).reverse())await one(k,p)})().catch(e=>{console.warn('曲を作れなかった',e);delete wait[k]}));
const setG=(t=.25)=>{if(mg)mg.gain.setTargetAtTime(vol*duckV,AC2.currentTime,t/3)};
const fadeG=(q,t,d)=>{q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,d/4);q.src.forEach(s=>{try{s.stop(t+d*1.6)}catch(e){}})};
function stop(fade=.6){if(!cur)return;const c=cur;cur=null;c.dead=1;fadeG(c,AC2.currentTime,fade)}
function bgm(ac,k,re){if(!ac)return;if(!mg||AC2!==ac){AC2=ac;const l=ac.createDynamicsCompressor();l.threshold.value=-10;l.ratio.value=4;mg=ac.createGain();mg.gain.value=vol*duckV;mg.connect(l);l.connect(ac.lim||ac.destination)}
 if(cur&&cur.k===k&&!re)return;stop(k?.5:.9);if(!k)return;const o=cur={k,p:'main',g:ac.createGain(),src:[],to:0,st:0,loop:0};o.g.connect(mg);const X=.03;
 const put=(b,from,till,ls,le)=>{const now=ac.currentTime;if(!o.st)o.st=now+.06;let at=o.st+from;if(at<now+.02){o.st+=now+.02-at;at=now+.02}const s=ac.createBufferSource(),g=ac.createGain();g.gain.setValueAtTime(from?0:1,at);if(from)g.gain.linearRampToValueAtTime(1,at+X);
  if(ls!=null){s.buffer=b;s.loop=true;s.loopStart=ls;s.loopEnd=le;s.start(at,from)}else{const r=b.sampleRate,i=Math.round(from*r),n=Math.min(b.length-i,Math.round((till-from+X)*r)),q=ac.createBuffer(2,n,r);for(let c=0;c<2;c++)q.getChannelData(c).set(b.getChannelData(c).subarray(i,i+n));s.buffer=q;g.gain.setValueAtTime(1,at+till-from);g.gain.linearRampToValueAtTime(0,at+till-from+X);s.start(at)}
  s.connect(g);g.connect(o.g);o.src.push(s)};
 // つぎ足し：音は、使う分だけ写してから渡す（書き出し中の音を、途中のまま使わないため）
 o.feed=()=>{if(o.dead||o.loop)return;const d=done[k+'/main'],p=parts[k];if(d){o.loop=1;put(d.b,o.to,0,d.ls,d.le)}else if(p&&p.to>o.to&&p.to<p.le){put(p.b,o.to,p.to);o.to=p.to}};
 o.feed();make(k)}
// 曲の部分を切りかえる。ふつうは次の小節の頭で。now＝いますぐ（必殺技の着弾に、頭の一打を合わせる）
function cue(p,now){const c=cur;if(c)c.pend=null;if(!c||(c.p===p&&!now)||!SONG[c.k].parts||!SONG[c.k].parts[p])return;const d=done[c.k+'/'+p];if(!d||!c.st){c.pend=p;return}c.pend=null;const t0=AC2.currentTime,bar=240/SONG[c.k].bpm,at=now?t0+.01:c.st+T0+Math.ceil((t0+.05-c.st-T0)/bar)*bar;
 const old={g:c.g,src:c.src};c.g=AC2.createGain();c.g.connect(mg);c.src=[];c.loop=1;c.p=p;c.st=at-T0;const s=AC2.createBufferSource();s.buffer=d.b;s.loop=true;s.loopStart=d.ls;s.loopEnd=d.le;s.connect(c.g);s.start(at,T0-.004);c.src.push(s);fadeG(old,at,now?.12:.16)}
return{SONG,render,plan,cue,get part(){return cur&&cur.p},get want(){return cur&&(cur.pend||cur.p)},bgm,make,stop,get now(){return cur&&cur.k},setVol(v){vol=v;setG()},duck(v,t){if(v!==duckV){duckV=v;setG(t)}}}})();
