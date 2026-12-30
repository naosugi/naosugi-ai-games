'use strict';
const $=q=>document.querySelector(q),cv=$('#c'),cx=cv.getContext('2d');
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
const H=720,WW=4400,IM={};
let VW=1280,S=1,DPR=1,T=0,cam=1080,camTo=null,camV=0,night=0,nightTo=0,started=false,lock=0,lastTouch=0,rain=0,rainX=0,rainbow=0,rainbowTo=0,flash=0,hintT=0;

/* ---------- 保存 ---------- */
const KEY='unicorn-castle-v1';let SV={found:[],gems:[],jewel:false,fl:[0,0,0,0,0,0],bgm:true,se:true,voice:false,soft:false,tut:0,jt:0,wish:[],stars:0,hc:[],dr:[],dress:'',goal:'flower',done:[],gt:0};
try{SV=Object.assign(SV,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};

/* ---------- 音（すべて合成。音声ファイルは使わない） ---------- */
let AC,seG,bgG,noiseB;
function audioOn(){if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();seG=AC.createGain();bgG=AC.createGain();const cp=AC.createDynamicsCompressor();seG.connect(cp);bgG.connect(cp);cp.connect(AC.destination);
 noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol();bgmNext=AC.currentTime+.2}
 if(AC.state!=='running')AC.resume().catch(()=>{})}
const vol=()=>{if(AC){seG.gain.value=SV.se?.55:0;bgG.gain.value=SV.bgm?.2:0}};
function nt(f,at=0,d=.3,ty='sine',v=.3,to,g){if(!AC||AC.state!=='running')return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(g||seG);o.start(t);o.stop(t+d+.02)}
function ns(at=0,d=.3,f=1200,v=.3,to){if(!AC||AC.state!=='running')return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(seG);s.start(t);s.stop(t+d)}
const SC=[523,587,659,784,880,1047,1175,1319,1568];
const bell=(f,at=0,v=.25)=>{nt(f,at,.9,'sine',v);nt(f*2.76,at,.25,'sine',v*.25)};
const fx={pop:()=>nt(R(380,460),0,.12,'sine',.4,900),boing:()=>{nt(220,0,.28,'triangle',.4,520);nt(500,.12,.2,'triangle',.2,300)},twinkle:()=>[4,6,8].forEach((i,k)=>bell(SC[i],k*.07,.16)),splash:()=>{ns(0,.45,900,.5,2600);nt(700,.05,.2,'sine',.2,1500)},drop:()=>nt(R(900,1400),0,.09,'sine',.12,R(1600,2000)),knock:()=>{nt(180,0,.09,'triangle',.6,120);nt(180,.18,.09,'triangle',.6,120)},munch:()=>{ns(0,.09,700,.5);ns(.14,.09,600,.5)},whoosh:()=>ns(0,.6,400,.35,2400),fan:()=>[0,2,3,5].forEach((i,k)=>{bell(SC[i],k*.11,.28);nt(SC[i]/2,k*.11,.3,'triangle',.2)}),big:()=>[0,2,3,5,3,5,7,8].forEach((i,k)=>{bell(SC[i],k*.14,.3);nt(SC[i]/2,k*.14,.4,'triangle',.25)}),clop:()=>{nt(320,0,.05,'square',.08,200)},boom:()=>{nt(120,0,.35,'sine',.5,45);ns(.02,.5,1800,.2,500)},wind:()=>nt(300,0,.5,'sine',.2,1200),
 mimi:()=>{nt(900,0,.1,'sine',.3,1300);nt(1000,.13,.12,'sine',.3,1500)},nyaro:()=>{nt(620,0,.4,'sawtooth',.1,440);nt(700,0,.4,'triangle',.3,460)},pepe:()=>{nt(480,0,.1,'square',.1,380);nt(520,.14,.14,'square',.1,360)},luna:()=>{nt(900,0,.5,'triangle',.25,520);nt(940,.02,.5,'sine',.15,560)},bear:()=>nt(190,0,.4,'triangle',.45,130),chick:()=>[0,.12,.24].forEach(t=>nt(1700,t,.08,'sine',.25,2200)),himari:()=>{nt(700,0,.12,'sine',.25,900);nt(900,.13,.18,'sine',.25,1100)},jewel:()=>[3,5,7,8].forEach((i,k)=>bell(SC[i]*1.5,k*.06,.13))};
const sfx=n=>{if(SV.se&&fx[n])fx[n]()};
// オルゴール風のBGM。このゲーム用に組んだ16小節。夜は1オクターブ低く、ゆっくりにする
const MEL='4 . 2 3 5 . 4 . 3 . 1 2 3 . . . 4 . 5 7 6 . 5 . 4 5 3 2 4 . . . 5 . 7 5 4 . 2 . 3 4 5 3 2 . . . 1 2 3 4 5 . 3 . 2 . 1 . 0 . . .'.split(' '),BAS=[262,349,392,262,349,262,392,262,349,392,330,440,349,392,262,262];let bgmNext=0,bi=0;
function bgm(){if(!AC||AC.state!=='running'||!started)return;const st=night>.5?.34:.25;if(bgmNext<AC.currentTime-.5)bgmNext=AC.currentTime+.05;while(bgmNext<AC.currentTime+.4){const at=bgmNext-AC.currentTime,m=MEL[bi%64],k=night>.5?.5:1;if(m!=='.'){nt(SC[m]*k,at,.8,'sine',.5,0,bgG);nt(SC[m]*k*3,at,.2,'sine',.08,0,bgG)}if(bi%4===0)nt(BAS[(bi%64)>>2]/2*(bi%8?1.5:1),at,.9,'triangle',.35,0,bgG);bi++;bgmNext+=st}}
function say(t){if(!SV.voice||!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.pitch=1.5;u.rate=1;const v=speechSynthesis.getVoices().find(v=>/^ja/.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():AC.resume();if(document.hidden){save();if('speechSynthesis'in window)speechSynthesis.cancel()}});

/* ---------- 動きの部品 ---------- */
const TW=[],P=[],later=[];
const E={o:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,b:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,l:t=>t,el:t=>t===0||t===1?t:2**(-9*t)*Math.sin((t*8-.75)*2.09)+1};
function tw(o,to,d,e='o',wait=0,cb){TW.push({o,to,d,e:E[e],w:wait,cb,t:0,fr:null})}
const after=(s,f)=>later.push({t:s,f});
function pt(o){if(P.length<420)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,life:1,s:30,r:0,vr:0,k:'star4',c:'#ffd84d',sc:0},o,{max:o.life||1}))}
const CO=['#ff86b3','#ffd84d','#8fd9ff','#c79bff','#9be8a5','#ffb27a'];
function burst(x,y,n=14,k='star4',s=30,v=300,ex={}){for(let i=0;i<n;i++){const a=R(PI*2),q=R(.3,1)*v;pt({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.3,g:v*1.1,life:R(.6,1.2),s:s*R(.6,1.2),vr:R(-5,5),k:Array.isArray(k)?pick(k):k,c:pick(CO),...ex})}}
const bubbles=[];
function talk(o,t,d=2){for(let i=bubbles.length;i--;)if(bubbles[i].o===o)bubbles.splice(i,1);bubbles.push({o,t,l:d,a:0});say(t)}

/* ---------- シール（みつけたもの） ---------- */
const ST=[['bird','ことりさん','bird','tree'],['fruit','くだもの','orange','tree'],['teddy','ぬいぐるみ','teddy','tree'],['bloom','おはなが さいた','tul1','fl0'],['allbloom','おはなばたけ','bouq','fl2'],['melody','おはなの うた','fl2','fl3'],['can','みずやり','can','can'],['chick','ひよこさん','chick','bed2'],['fount','ふんすい','fount','fount'],['rainbow','にじ','fl1','fount'],['launch','ふんすいジャンプ','bow','fount'],['fish','おさかな','fish','pond'],['swan','みずうみの おはな','pond','pond'],['bubble','シャボンだま','ball','pond'],['castle','おしろの あかり','castle','castle'],['works','はなび','heart','castle'],['night','よるに なった','moon','sun'],['shoot','ながれぼし','star','sun'],['rain','あめ','cloudF','cloud0'],['candy','おかしの あめ','cookie','cloud1'],['bear','くまさん','bear','house'],['chest','たからばこ','chestOpen','chest'],['ride','ばしゃで おでかけ','carriage','carriage'],['cake','ケーキ','cake','cake'],['tea','おちゃかい','cup','table'],['mirror','まほうの かがみ','mirror','mirror'],['horse','もくば','horse','horse'],['crystal','すいしょうの うた','cry1','cry1'],['luna','ルーナに のった','lunaRun','luna'],['hug','なかよし','note0','mimi'],['wand','まほうの つえ','wand','wand'],['bigm','おおきくなった','crown','wand'],['circle','まほうじん','circle','circle'],['jewel','ほうせきのユニコーン','jStand','gate'],['fly','そらを とんだ','jWing1','gate'],['tiara','ティアラの ユニコーン','jTiara','gate'],['hide','ひよこ みーつけた','chick','chest'],['stars','ほしを とった','star','luna'],['dress','あたらしい ドレス','dressPi','mirror'],['party','おしろの パーティー','bouq','castle']];
const GEMS=[['gFlower','fl2'],['gHeart','castle'],['gDrop','fount'],['gDia','chest'],['gStar','sun'],['gMoon','sun']];
function find(id,x,y){wishEv(id);if(SV.found.includes(id)||!started)return;SV.found.push(id);save();const s=ST.find(s=>s[0]===id);flyers.push({img:s[2],x:X(x,1),y,t:0,to:()=>[60,45],done:()=>{sfx('twinkle');pulse($('#bAlbum'))}})}
const flyers=[];const pulse=e=>{e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');e.animate&&e.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:400})};
function gem(id,x,y,screen){if(SV.gems.includes(id)||SV.jewel)return;SV.gems.push(id);sfx('fan');award('gem',x,y,id,screen)}

/* ---------- もくひょう ---------- */
// ごほうびは目標ごとに変える。宝石だけは、何が起きるかを先に見せない
const GO=[{id:'flower',nm:'おはな ばたけ',ic:'tul1',n:6,re:'dressPu',c:()=>SV.fl.filter(v=>v===2).length},{id:'wish',nm:'みんなの おねがい',ic:'heart',n:6,re:'castle',c:()=>SV.wish.length},{id:'star',nm:'のって ほしあつめ',ic:'star',n:8,re:'dressBl',c:()=>SV.stars},{id:'hide',nm:'ひよこ かくれんぼ',ic:'chick',n:5,re:'dressYe',c:()=>SV.hc.length+(SV.found.includes('chick')?1:0)},{id:'gem',nm:'ほうせき あつめ',ic:'gDia',n:6,re:'?',c:()=>SV.jewel?6:SV.gems.length}];
const goal=id=>GO.find(g=>g.id===id);
function award(id,x,y,im,screen){const g=goal(id),i=id==='gem'?GEMS.findIndex(q=>q[0]===im):Math.min(g.n,g.c())-1;save();bar(i,id);
 flyers.push({img:im,big:id==='gem'?1:id==='star'?-1:0,x:screen?x:X(x,1),y,t:0,to:()=>{const e=trkId===id&&$('#trk').querySelectorAll('span')[i],r=(e||$('#bar').children[GO.indexOf(g)]).getBoundingClientRect();return[(r.left+r.width/2)/cv.clientWidth*VW,(r.top+r.height/2)/cv.clientHeight*H]},done:()=>{if(trkId===id){bar(-1,id);const e=$('#trk').querySelectorAll('span')[i];e&&pulse(e)}sfx('twinkle');goalCheck(id)}})}
const Q=[];// 大きな演出は重ねず、手があいてから1つずつ出す
function goalCheck(id){const g=goal(id);if(SV.done.includes(id)||g.c()<g.n||Q.some(q=>q.id===id))return;Q.push({id,f:()=>{SV.done.push(id);nudge=1;save();bar();id==='gem'?callJewel():id==='wish'?party():giveDress(g.re)}})}
function giveDress(k){const h=by.himari;if(!SV.dr.includes(k))SV.dr.push(k);save();lock=3.4;releaseAll();h.wk=null;camTo=h.x-VW/2;sfx('big');flyers.push({img:k,big:2,x:VW/2,y:360,t:0,to:()=>[sx(h),h.y-h.z-h.h*.4],done:()=>{wear(k);talk(h,'あたらしい ドレス！',2.4);find('dress',h.x,h.y-150)}})}
function wear(k){const h=by.himari;SV.dress=k;save();sfx('fan');burst(h.x,h.y-h.z-h.h*.5,22,['star4','heart','petal'],34,380);if(!h.on){pose(h,'dance',1.6);hop(h,420);spin(h)}}
// ピンクの服とリボンだけ色を変えた絵を作る。肌・髪・かんむりは変えない
const DC={dressBl:215,dressYe:46,dressPu:272,dressRa:-1},TC={};
function tint(n,k){if(!k)return IM[n];const id=n+k;if(TC[id])return TC[id];const im=IM[n],w=im.width,h=im.height,[c,g]=cvs(w,h);g.drawImage(im,0,0);const D=g.getImageData(0,0,w,h),d=D.data,t=DC[k];
 for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const R=d[i],G=d[i+1],B=d[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),df=mx-mn;if(df<14||mx!==R||B<=G+5)continue;const hu=360-60*(B-G)/df;if(hu>353)continue;let S=df/mx,V=mx/255;const px=i>>2,H2=t<0?((px/w|0)/h*430+(px%w)/w*110)%360:t;if(t===46){S=Math.min(1,S*1.25);V=Math.min(1,V*1.04)}const q=H2/60,C=V*S,Xx=C*(1-Math.abs(q%2-1)),m=V-C,z=[[C,Xx,0],[Xx,C,0],[0,C,Xx],[0,Xx,C],[Xx,0,C],[C,0,Xx]][q|0];d[i]=(z[0]+m)*255;d[i+1]=(z[1]+m)*255;d[i+2]=(z[2]+m)*255}
 g.putImageData(D,0,0);return TC[id]=c}

/* ---------- みんなの おねがい ---------- */
// [だれが, 絵, かなう できごと, 場所]。文を読まなくても、絵だけで何をしたいか分かるものにする
const WI=[['himari','lunaRun','luna','luna'],['mimi','cake','bite','cake'],['nyaro','moon','night','sun'],['pepe','fount','launch','fount'],['mimi','rainbow','rainbow','cloud0'],['bear','orange','fruit','tree']];
function wishes(){const L=[];if(!started)return L;WI.forEach((w,i)=>{if(L.length<2&&!SV.wish.includes(i)&&!by[w[0]].hidden&&!L.some(q=>q[0]===w[0]))L.push([...w,i])});return L}
function wishEv(k){if(!started||lock>0)return;const w=wishes().find(w=>w[2]===k);if(!w)return;SV.wish.push(w[4]);save();const o=by[w[0]];after(k==='launch'?1.2:.5,()=>{talk(o,'ありがとう！');hop(o,420);for(let i=0;i<4;i++)after(i*.12,()=>heart(o));sfx('fan');award('wish',o.x,o.y-o.z-o.h,'heart')})}
const wants=(who,k)=>wishes().some(w=>w[0]===who&&w[2]===k);
let pal=null;function party(){lock=10;releaseAll();closeAll();const c=by.castle;camTo=c.x-VW/2;nightTo=1;c.lit=999;sfx('big');const L=['mimi','nyaro','luna','himari','jewel','pepe','bear','chick'].map(k=>by[k]).filter(o=>!o.hidden),w=Math.min(1150,VW*.86);
 L.forEach((o,i)=>{unmount(o);o.rider=null;o.run=o.wk=null;o.float=0;o.bub=0;o.z=0;o.vz=0;o.pimg=null;o.x=c.x+(L.length<2?0:(i/(L.length-1)-.5)*w);o.y=o.mount?698:706;o.home=o.x;o.dir=o.x<c.x?1:-1});pal=L;
 for(let k=0;k<16;k++)after(1+k*.5,()=>{L.forEach((o,i)=>{if((i+k)%2)hop(o,300)});for(let i=0;i<5;i++)pt({x:c.x+R(-.5,.5)*VW,y:-10,vy:R(120,220),vx:R(-40,40),g:40,life:3.4,s:R(26,42),vr:R(-4,4),k:pick(['petal','heart','star4','flower']),c:pick(CO)});bell(SC[[0,2,4,2,3,5,4,7][k%8]],0,.22);nt(SC[[0,3,1,3][(k>>1)%4]]/4,0,.3,'triangle',.3)});
 after(1.2,()=>{talk(by.himari,'みんなで パーティー！',3);pose(by.himari,'dance',7);fireworks(c)});after(4.6,()=>fireworks(c));after(6.6,()=>{sfx('big');find('party',c.x,300)});after(9.9,()=>{pal=null;nightTo=0;c.lit=0;if(!SV.dr.includes('dressRa'))Q.push({id:'ra',f:()=>giveDress('dressRa')})})}

/* ---------- のって ほしあつめ ---------- */
const stz=[];
function setStars(o,d,tx){stz.length=0;const L=Math.abs(tx-o.x);for(let i=0,x=330;x<L-90;x+=285,i++)stz.push({x:o.x+d*x,z:o.id==='jewel'?(i%2?455:275):(i%2?345:165),up:i%2})}
function rideJump(m){const r=m.run;SV.jt++;if(SV.jt<4)save();if(r.fly){r.jv=600}else if(r.jz<=2)r.jv=860;sfx('boing');burst(m.x,m.y-m.z-20,5,'star4',20,160)}
function stars2(o){const c=o.z+(o.id==='jewel'?150:125);for(let i=stz.length;i--;){const s=stz[i];if(Math.abs(s.x-o.x)<85&&Math.abs(s.z-c)<100){stz.splice(i,1);bell(SC[4+(by.sq=((by.sq||0)+1)%5)],0,.35);burst(s.x,o.y-s.z,10,'star4',26,260);find('stars',s.x,o.y-s.z);if(SV.stars<8){SV.stars++;award('star',s.x,o.y-s.z,'star')}}}}

/* ---------- せかい ---------- */
const O=[],by={};
function ob(id,img,x,y,h,o={}){const q=Object.assign({id,img,x,y,h,z:0,dir:1,sc:1,sx:1,sy:1,rot:0,al:1,n:0,cd:0,p:1,vz:0,pad:14,home:x},o);O.push(q);by[id]=q;return q}
const wOf=o=>o.h*IM[o.img].width/IM[o.img].height;
const X=(x,p)=>x-cam*p, sx=o=>o.fix?o.fix():X(o.x,o.p);
const mid=o=>[o.x,o.y-o.z-o.h*o.sc*.5];
const sq=(o,a=.22)=>{o.sx=1+a;o.sy=1-a;tw(o,{sx:1,sy:1},.7,'el')};
const wob=(o,a=.12)=>{o.rot=a;tw(o,{rot:0},.8,'el')};
const hop=(o,v=420)=>{if(o.z<5&&!o.held&&!o.on){o.vz=v;sq(o,-.15)}};
const pose=(o,i,d=1.4)=>{if(o.rider&&!SEAT[i])return;o.pimg=i;o.pt=d};
const near=(a,b,d)=>Math.abs(a.x-b.x)<d&&Math.abs(a.y-b.y)<150;

function build(){
 ob('house','house',270,560,350,{tap(o){sfx('boing');sq(o,.12);wob(o,.04);o.n++;o.lit=6;if(o.n%2===1){for(let i=0;i<4;i++)after(i*.1,()=>pt({x:350,y:270,vx:R(-30,30),vy:-120,life:1.1,s:R(36,60),k:'puff',c:'#fff'}));after(.5,()=>{const b=by.bear;if(b.hidden){b.hidden=false;b.x=350;b.y=665;b.z=300;b.vz=300;b.sc=.35;tw(b,{sc:1,x:430},1,'o');spin(b);sfx('wind');talk(b,'えんとつ すぽーん！');find('bear',400,420)}else{burst(300,300,8,'note',34,220);sfx('bear');if(!b.on&&!b.held){talk(b,'わーい！');hop(b)}}})}else for(let i=0;i<7;i++)after(i*.16,()=>pt({x:o.x+48,y:250,vx:R(-20,40),vy:-90,life:1.8,s:R(26,48),k:'heart',c:pick(CO)}))}});
 ob('castle','castle',3030,545,440,{tap(o,x,y){o.n++;sq(o,.05);if(o.n%2===1){o.lit=o.lit>90?0:999;sfx('twinkle');burst(o.x,330,16);find('castle',o.x,330);if(!SV.gems.includes('gHeart')&&!SV.jewel)gem('gHeart',o.x,335)}else fireworks(o)}});
 ob('tree','tree',800,590,460,{tap(o){o.n++;wob(o,.05);ns(0,.4,3000,.25);const k=(o.n-1)%4;for(let i=0;i<8;i++)pt({x:o.x+R(-150,150),y:R(180,330),vx:R(-40,40),vy:60,g:60,life:2,s:26,vr:3,k:'leaf',c:pick(['#7ccf6b','#a8dc66','#5bbd7d'])});if(k===0)fruits(o);else if(k===1){sfx('chick');for(let i=0;i<3;i++)after(i*.18,()=>pt({x:o.x+R(-60,60),y:260,vx:R(-330,-180)*(i%2?-1:1),vy:R(-150,-60),life:3,s:80,k:'bird'}));find('bird',o.x,260)}else if(k===2){if(!by.teddy.hidden){fruits(o);return}const t=by.teddy;t.hidden=false;t.x=o.x+90;t.y=640;t.z=330;t.vz=0;sfx('wind');find('teddy',t.x,350)}else{for(let i=0;i<14;i++)after(i*.05,()=>pt({x:o.x+R(-160,160),y:R(150,300),vx:R(-30,30),vy:20,g:90,life:2.4,s:44,vr:R(-3,3),k:'petal',c:pick(['#ffb3cf','#ffd0e0','#fff'])}));sfx('twinkle')}}});
 ob('trees1','trees',1230,480,230,{deco:1,tap(o){wob(o,.04);sfx('pop');burst(o.x,340,6,'leaf',24,160,{c:'#7ccf6b'})}});ob('trees2','trees',2490,475,220,{deco:1,tap:o=>by.trees1.tap(o)});ob('trees3','trees',4290,490,240,{deco:1,dir:-1,tap:o=>by.trees1.tap(o)});
 ob('bed2','bed2',1560,520,125,{tap(o){o.n++;sq(o,.12);sfx('pop');const c=by.chick;if(c.hidden){c.hidden=false;c.x=o.x+20;c.y=o.y+30;c.z=60;c.vz=600;sfx('chick');talk(c,'ぴよぴよ！');{const a=!SV.found.includes('chick');find('chick',o.x,430);if(a)award('hide',o.x,430,'chick')}}else{burst(o.x,440,10,'flower',34,280);if(o.n%2===0)for(let i=0;i<3;i++)fly(o.x,440)}}});
 ob('bed1','bed1',1960,520,130,{tap(o){sq(o,.12);sfx('pop');burst(o.x,440,10,'flower',34,280);fly(o.x,440)}});
 ob('horse','horse',560,680,165,{drag:1,tap(o){o.rock=2.4;sfx('luna');find('horse',o.x,600)}});
 ob('chest','chest',120,690,150,{tap(o){o.n++;sq(o,.2);if(o.img==='chest'){o.img='chestOpen';o.h=185;sfx('fan');burst(o.x,560,16,['star4','gem','heart'],40,460);find('chest',o.x,560);gem('gDia',o.x,560);clearTimeout(o.tm);o.tm=setTimeout(()=>{o.img='chest';o.h=150;sq(o)},9000)}else{sfx('pop');const k=pick(['bow','crown','cup','cookie','heart','short']);for(let i=0;i<5;i++)pt({x:o.x,y:560,vx:R(-220,260),vy:R(-650,-420),g:900,life:1.5,s:60,vr:R(-4,4),k:'img',img:k})}}});
 ob('table','table',985,665,195,{tap(o){o.n++;sq(o,.08);sfx('drop');for(let i=0;i<6;i++)after(i*.12,()=>pt({x:o.x+R(-10,40),y:460,vx:R(-15,15),vy:-70,life:1.6,s:R(20,40),k:'puff',c:'#fff'}));let g=friends().filter(f=>Math.abs(f.x-o.x)<900).slice(0,3);g.forEach((f,i)=>walk(f,o.x+[-120,115,-215][i],690));after(1.1,()=>{sfx('munch');g.forEach(f=>{hop(f,260);heart(f)});find('tea',o.x,480)})}});
 ob('cake','cake',1105,700,160,{tap(o){sfx('munch');sq(o,.15);o.n++;if(wants('mimi','bite')){const m=by.mimi;if(!m.held&&!m.on){if(Math.abs(m.x-o.x)>900)m.x=o.x-600;walk(m,o.x-95,705,()=>{sfx('munch');wishEv('bite')})}}burst(o.x,600,8,'crumb',14,220);o.sc=1-.2*(o.n%4);if(o.n%4===0){o.sc=.2;tw(o,{sc:1},.6,'b');sfx('fan');burst(o.x,600,12,'star4');find('cake',o.x,600)}}});
 // さいた数を保存するので、次に開いても咲いたまま
 const fi=['tul1','tul3','rose','tul4','tul2','fl2'];for(let i=0;i<6;i++)ob('fl'+i,fi[i],1440+i*80,i%2?612:704,140,{fl:i,st:SV.fl[i]|0,pad:4,tap(o){o.st<2?grow(o):(bell(SC[[0,1,2,3,4,5][i]],0,.4),sq(o,.25),pt({x:o.x,y:o.y-140,vx:R(-20,20),vy:-110,life:1.4,s:44,k:'note',c:CO[i]}),(by.mel=(by.mel||0)+1)>=5&&find('melody',o.x,o.y-100))}});
 ob('fount','fount',2230,590,330,{tap(o){o.n++;sq(o,.07);sfx('splash');o.jet=2.2;find('fount',o.x,330);if(wants('pepe','launch')&&!by.pepe.held&&!by.pepe.on){if(Math.abs(by.pepe.x-o.x)>900)by.pepe.x=o.x+500;walk(by.pepe,o.x+60,650,()=>launch(by.pepe))}if(o.n%3===0){gem('gDrop',o.x,260);if(SV.jewel||SV.gems.includes('gDrop'))burst(o.x,260,12,'gem',36,380)}const u=[by.luna,by.jewel].find(u=>u&&!u.hidden&&Math.abs(u.x-o.x)<330);if(u)unirain(u,o)}});
 ob('pond','pond',2660,712,215,{flat:1,pad:-10,tap(o,x,y){o.n++;sfx('splash');ripple(x,y);if(o.n%3===1)fish(o);else if(o.n%3===2){o.lily=8;for(let i=0;i<5;i++)after(i*.12,()=>bell(SC[i+2],0,.2));find('swan',o.x,600)}else for(let i=0;i<8;i++)after(i*.1,()=>soap(o.x+R(-170,170),640))}});
 ob('carriage','carriage',3370,665,240,{tap(o){drive(o)}});
 ob('mirror','mirror',3640,570,205,{tap(o){o.n++;sq(o,.08);sfx('twinkle');if(SV.dr.length){const L=['',...SV.dr];wear(L[(L.indexOf(SV.dress)+1)%L.length]);o.face='@';o.ft=3.4;find('mirror',o.x,460);return}o.face=pick(['f1','f2','f3','uf','bear','chick','mimi','nyaro','pepe'].concat(SV.jewel?['jFace']:[]).filter(f=>f!==o.face));o.ft=3;find('mirror',o.x,460)}});
 [['cry1',3800,590,190],['cry2',4190,650,130],['cry3',4310,700,150]].forEach((c,i)=>ob(c[0],c[0],c[1],c[2],c[3],{tap(o){o.n++;sq(o,.12);const s=[[0,3,5],[2,4,7],[1,5,8]][i];s.forEach((k,j)=>bell(SC[k]*1.5,j*.09,.2));o.glow=1.4;burst(o.x,o.y-90,8,'gem',26,260);if(by.cs=(by.cs||0)|1<<i,by.cs===7)find('crystal',o.x,o.y-90)}}));
 ob('gate','gate',4010,575,330,{tap(o){sq(o,.05);o.glow=2;sfx('jewel');if(SV.jewel){callHere(by.jewel,o.x);return}burst(o.x,430,12,'star4');const g=GEMS.find(g=>!SV.gems.includes(g[0]));if(g)after(.6,()=>hintGem(g))}});
 ob('circle','circle',3900,712,120,{flat:1,tap(o){o.glow=2.5;sfx('jewel');for(let i=0;i<14;i++)after(i*.05,()=>pt({x:o.x+R(-150,150),y:R(610,700),vx:0,vy:-190,life:1.3,s:30,c:pick(CO)}));const c=[by.jewel,by.luna].find(c=>c&&!c.hidden&&!c.held&&!c.run&&!c.on);if(c)callHere(c,o.x,()=>magicCircle(c))}});
 [['chest',150,689,95],['fount',2395,589,120],['mirror',3722,569,8],['cry1',3778,589,172]].forEach((q,i)=>ob('h'+i,'chick',q[1],q[2],86,{hide:1,hz:q[3],z:q[3],hidden:SV.hc.includes(i),tap(o){o.hidden=true;SV.hc.push(i);sfx('chick');burst(o.x,o.y-o.z-50,14,['star4','heart'],30,320);pt({x:o.x,y:o.y-o.z-40,vx:R(-90,90),vy:-620,g:900,life:1.3,s:96,k:'img',img:'chick',vr:5});find('hide',o.x,o.y-o.z);award('hide',o.x,o.y-o.z,'chick')}}));
 // なかま
 const C=(id,img,x,y,h,o)=>ob(id,img,x,y,h,Object.assign({drag:1,ch:1,wt:R(3,8)},o));
 C('mimi','mimi',690,695,175,{v:['ぴょん！','おしゃれ だいすき！','あそぼ！'],tap(o){charTap(o,'mimi',760)}});
 C('nyaro','nyaro',2170,692,165,{v:['にゃーん','なに つくる？','ごろごろ…'],tap(o){charTap(o,'nyaro',400);if(o.n%3===0)spin(o)}});
 C('pepe','pepe',2440,640,155,{v:['ペペだよ！','たんけん しよう！','すいすい〜'],tap(o){charTap(o,'pepe',380);if(o.n%2===0){tw(o,{x:clamp(o.x+pick([-1,1])*170,80,WW-80)},.8);o.rot=1.2;tw(o,{rot:0},.4,'o',.8)}}});
 C('bear','bear',420,660,205,{hidden:!SV.found.includes('bear'),v:['くまさんだよ！','はちみつ だいすき！','ぎゅー！'],tap(o){charTap(o,'bear',300);wob(o,.2)}});
 C('chick','chick',1580,560,105,{hidden:!SV.found.includes('chick'),v:['ぴよ！','ぴよぴよ！','ぴーよ！'],tap(o){charTap(o,'chick',560)}});
 C('luna','luna',1985,700,265,{face:-1,mount:1,v:['ルーナだよ！','せなかに のってね！','きらきら〜'],tap(o){if(o.rider)return gallop(o);o.n++;sfx('luna');if(o.n%4===0&&invite(o))return;if(o.n%3===1){pose(o,'lunaBlink');talk(o,pick(o.v));heart(o)}else if(o.n%3===2){pose(o,'lunaSit',2.2);sq(o);hop(o,200)}else{hop(o,620);trail(o);talk(o,'ジャンプ！')}}});
 C('himari','himari',1345,700,235,{v:['いっしょに あそぼ！','わーい！','なにが あるかな？','すてき！'],tap(o){if(o.on)return o.on.tap(o.on);o.n++;sfx('himari');const p=['wave','dance','surprise','read','think'][(o.n-1)%5];pose(o,p,p==='read'?3:1.8);talk(o,{surprise:'わあ！',read:'えほん よむね'}[p]||pick(o.v));p==='read'?sq(o):hop(o,p==='dance'?520:320);if(p==='dance')burst(o.x,o.y-180,8,'note',36,240)}});
 C('jewel','jStand',4010,700,290,{face:-1,mount:1,hidden:!SV.jewel,v:['きらきら！','あえて うれしい！','ほうせき ぴかぴか！'],tap(o){if(o.rider)return gallop(o);o.n++;sfx('jewel');shine(o);const k=o.n%6;if(k===1){pose(o,'jBlink');talk(o,pick(o.v))}else if(k===2){pose(o,'jSit',2.4);sq(o)}else if(k===3){invite(o)||gallop(o)}else if(k===4){pose(o,'jTiara',4);sfx('fan');burst(o.x,o.y-200,18,['gem','star4'],36,420);find('tiara',o.x,o.y-200)}else if(k===5){pose(o,'jLie',2.6);talk(o,'ふわあ…')}else{pose(o,'jBack',.5);after(.5,()=>{hop(o,600);gemRain(o)})}}});
 ob('teddy','teddy',890,640,120,{drag:1,hidden:!SV.found.includes('teddy'),tap(o){sq(o,.35);sfx('boing');hop(o,500)}});
 ob('wand','wand',2295,712,150,{drag:1,tool:1,rot0:.25,tap(o){sfx('twinkle');tw(o,{rot:o.rot+PI*2},.7,'o',0,()=>o.rot=0);burst(o.x,o.y-110,14);const t=O.filter(q=>q.ch&&!q.hidden&&!q.on&&Math.abs(q.x-o.x)<520);if(t.length)after(.4,()=>magic(pick(t)))}});
 ob('can','can',1225,712,115,{drag:1,tool:1,tap(o){wob(o,-.5);pour(o,8);const f=O.filter(q=>q.fl!==undefined&&Math.abs(q.x-o.x)<260);f.forEach(grow)}});
 // そら
 ob('sun','sun',0,190,125,{p:0,sky:1,fix:()=>VW*.86,pad:24,tap(o){sq(o,.2);if(nightTo<.5){nightTo=1;[7,5,4,2,0].forEach((i,k)=>bell(SC[i],k*.14,.2));after(.8,()=>find('night',cam+VW*.86,150))}else{gem('gMoon',VW*.86,130,1);nightTo=0;[0,2,4,5,7].forEach((i,k)=>bell(SC[i],k*.12,.2))}}});
 [[700,190,130,'cloud1'],[1500,160,125,'cloudF'],[2150,200,130,'cloud1'],[2800,165,125,'cloudF']].forEach((c,i)=>ob('cloud'+i,c[3],c[0],c[1]+70,c[2],{p:.6,sky:1,cl:1,hx:c[0],tap(o){o.n++;sq(o,.2);cloudDo(o,(o.n-1+i)%3)}}));
}
function invite(m){const h=by.himari;if(h.on||h.held||h.bub||h.float>0||m.run)return false;talk(m,'のって のって！');if(Math.abs(h.x-m.x)>1100){h.x=clamp(m.x+(h.x<m.x?-1:1)*(VW/2+120),70,WW-70)}walk(h,m.x,m.y,()=>{if(!m.run&&!m.held&&!m.rider)mountUp(h,m)});return true}
const friends=()=>O.filter(o=>o.ch&&!o.hidden&&!o.on&&!o.held&&!o.run&&!o.mount&&!o.bub);
const heart=o=>pt({x:o.x+R(-20,20),y:o.y-o.z-o.h-10,vy:-80,life:1.3,s:44,k:'heart',c:'#ff7fae'});
function charTap(o,s,v){if(o.on)return o.on.tap(o.on);o.n++;sfx(s);talk(o,o.v[(o.n-1)%o.v.length]);hop(o,v)}
const spin=o=>{o.rot=0;tw(o,{rot:PI*2},.7,'o',0,()=>o.rot=0)};
function walk(o,x,y,cb){if(o.held||o.on||o.run)return;o.wk={x:clamp(x,70,WW-70),y:y||o.y,cb}}
function callHere(o,x,cb){if(!o||o.hidden||o.held)return;gallop(o,x,cb)}
function trail(o,d=1){o.tr=d}
const shine=o=>burst(o.x,o.y-o.z-o.h*.5,10,['star4','gem'],26,300);
function gemRain(o){for(let i=0;i<22;i++)after(i*.06,()=>{pt({x:o.x+R(-420,420),y:-20,vy:R(150,260),g:200,life:2.4,s:R(30,52),vr:R(-3,3),k:'gem'});if(i%3===0)bell(SC[i%9]*1.5,0,.1)})}
function gallop(o,tx,cb){if(o.run||o.held)return;if(tx===undefined){// しかけの真ん前で止まると、うしろのものを押せなくなるため、空いた場所で止める
  let f=[680,1300,2010,2430,3560,4150].filter(q=>Math.abs(q-o.x)>(o.rider?1250:450));if(!f.length)f=[o.x<2200?4150:680];f=f.sort((a,b)=>Math.abs(a-o.x)-Math.abs(b-o.x));tx=pick(f.slice(0,2));if(o.rider)setStars(o,Math.sign(tx-o.x),tx)}o.wk=null;o.run={tx,cb,fly:o.id==='jewel'&&(!!o.rider||cb===undefined),t:0,jz:0,jv:0,ride:!!o.rider};sfx('whoosh');if(o.rider)talk(o.rider,o.id==='jewel'?'とんでる〜！':'しゅっぱーつ！')}
function fly(x,y){pt({x,y,vx:R(-90,90),vy:R(-110,-50),life:5,s:60,k:'bfly',img:pick(['bflyP','bflyB','bf3']),r:0,ph:R(9)})}
function fruits(o){for(let i=0;i<5;i++)after(i*.13,()=>{pt({x:o.x+R(-140,140),y:R(230,320),g:1100,life:4,s:52,k:'fruit',img:pick(['orange','straw','grape']),gy:R(590,690),r:0,vr:R(-3,3)});sfx('pop')});find('fruit',o.x,300)}
function grow(o){if(o.st>=2||o.cd>0)return;o.cd=.5;o.st++;SV.fl[o.fl]=o.st;save();sq(o,-.35);o.st===2?(award('flower',o.x,o.y-90,o.img),bell(SC[o.fl]),burst(o.x,o.y-90,9,'petal',26,240),find('bloom',o.x,o.y-90)):sfx('pop');
 if(O.filter(q=>q.fl!==undefined).every(q=>q.st===2))after(.5,()=>{sfx('fan');for(let i=0;i<9;i++)fly(1340+R(620),R(450,600));find('allbloom',1640,500);gem('gFlower',1640,500)})}
function pour(o,n){for(let i=0;i<n;i++)after(i*.05,()=>pt({x:o.x-60+R(-14,14),y:o.y-o.z-80,vx:-60,vy:40,g:700,life:.6,s:16,k:'drop',c:'#6cc4f5'}));sfx('drop')}
function ripple(x,y){for(let i=0;i<3;i++)pt({x,y,life:1+i*.25,s:60+i*50,k:'ring',c:'#fff'});for(let i=0;i<8;i++)pt({x,y,vx:R(-140,140),vy:R(-320,-160),g:900,life:.7,s:16,k:'drop',c:'#8bd6ff'})}
function fish(o){const d=pick([1,-1]);[0,.35,.7].forEach((t,i)=>after(t,()=>{sfx('splash');pt({x:o.x-d*130,y:640,vx:d*250,vy:-560,g:1100,life:1.02,s:70,k:'fish',c:CO[i]});ripple(o.x-d*130,640)}));find('fish',o.x,560)}
function soap(x,y){pt({x,y,vx:R(-30,30),vy:R(-110,-60),life:R(3,5),s:R(44,90),k:'soap',ph:R(9)})}
function fireworks(o){[0,.5,1,1.5].forEach((t,i)=>after(t,()=>{const x=o.x+R(-330,330),y=R(110,230),c=CO[i];nt(300,0,.4,'sine',.12,1300);after(.35,()=>{sfx('boom');for(let k=0;k<26;k++){const a=k/26*PI*2,h=i%2;const v=h?17*(16*Math.sin(a)**3)/16*14:R(210,260);pt({x,y,vx:h?16*Math.sin(a)**3*15:Math.cos(a)*v,vy:h?-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*15:Math.sin(a)*v,g:60,life:1.5,s:32,c,lit:1})}})}));find('works',o.x,250)}
function unirain(u,o){rainbowTo=9;sfx('jewel');hop(u,420);find('rainbow',o.x,220)}
function cloudDo(o,k){const wx=X(o.x,o.p)+cam;if(k===0){rain=3.2;rainX=wx;o.rn=3.2;ns(0,2.8,5000,.12);find('rain',wx,220);after(3,()=>{rainbowTo=8;sfx('jewel');find('rainbow',wx,250)});O.forEach(q=>{if(q.fl!==undefined&&Math.abs(q.x-wx)<430)after(R(.6,2),()=>grow(q));if(q.ch&&!q.hidden&&Math.abs(q.x-wx)<250)after(.7,()=>{hop(q,300)})})}
 else if(k===1){for(let i=0;i<16;i++)after(i*.1,()=>{pt({x:wx+R(-200,200),y:o.y-30,g:650,life:4,s:58,k:'fruit',img:pick(['cup','cookie','short','straw']),gy:R(580,700),r:R(-.4,.4),vr:R(-2,2)});if(i%2)sfx('pop')});find('candy',wx,230)}
 else{sfx('twinkle');for(let i=0;i<20;i++)after(i*.05,()=>pt({x:wx+R(-170,170),y:o.y-40,vx:R(-30,30),vy:R(40,90),g:60,life:2.6,s:36,vr:R(-3,3),k:pick(['star4','heart','petal']),c:pick(CO)}))}}
function drive(o,who){if(o.run)return;o.run=1;const d=o.x>2300?-1:1,tx=d<0?700:3370;if(!who)who=friends().filter(f=>Math.abs(f.x-o.x)<420&&f!==who)[0];if(who){who.wk=null;who.on=o;who.seat=1;talk(who,'しゅっぱーつ！')}sfx('fan');camTo=null;const follow=1;tw(o,{x:tx},4.4,'io',.35,()=>{o.run=0;sfx('twinkle');burst(o.x,520,14,'heart',36,320);if(who&&who.on===o){who.on=null;who.x=o.x+d*190;who.y=690;who.z=40;hop(who)}});o.dr=5;o.fol=follow;find('ride',o.x,500)}
function mountUp(r,m){if(m.rider||r.mount)return false;if(SV.tut<2){SV.tut=2;save()}r.on=m;m.rider=r;m.pimg=null;m.pt=0;m.float=0;m.rot=0;r.wk=null;sq(m,.15);sfx('fan');heart(r);find(m.id==='jewel'?'fly':'luna',m.x,m.y-260);after(.45,()=>m.rider===r&&gallop(m));return true}
function unmount(r){if(r.on){if(r.on.rider===r)r.on.rider=null;r.on=null}}
function magic(o){if(o.hidden||o.mcd>T)return;o.mcd=T+1.1;const [x,y]=[o.x,o.y-o.z-o.h*.5];burst(x,y,16,['star4','heart'],34,340);sfx('twinkle');find('wand',x,y);
 if(o.fl!==undefined){if(o.st<2){o.cd=0;grow(o)}else{o.sc=1.9;tw(o,{sc:1},.8,'el',4)}return}
 if(o.cl){o.hue=(o.hue||0)+90;return}
 const k=o.mk=((o.mk||0)%4)+1;if(k===1){tw(o,{sc:1.6},.8,'el');tw(o,{sc:1},.6,'b',5);sfx('boing');find('bigm',x,y)}else if(k===2){tw(o,{sc:.5},.7,'el');tw(o,{sc:1},.6,'b',4.5);nt(1200,0,.3,'sine',.3,1900)}else if(k===3){o.hue=1;o.hueT=6}else if(o.ch){o.float=4.5;sfx('wind')}else spinObj(o)}
const spinObj=o=>{wob(o,.25);sq(o,.25)};
function magicCircle(o){by.circle.glow=2.5;sfx('big');flash=.5;find('circle',o.x,o.y-200);for(let i=0;i<30;i++)after(i*.03,()=>{const a=i*.7;pt({x:o.x+Math.cos(a)*150,y:o.y-10+Math.sin(a)*30,vy:-R(200,380),life:1.2,s:34,k:i%3?'star4':'gem',c:pick(CO)})});
 if(o.id==='jewel'){o.cy=((o.cy||0)%2)+1;pose(o,o.cy===1?'jTiara':'jWing1',7);if(o.cy===1)find('tiara',o.x,o.y-200);else{o.float=5}talk(o,'へんしん！')}else{o.hue=1;o.hueT=8;o.float=4;talk(o,'まほうだ〜！')}}

/* ---------- ほうせきのユニコーン登場 ---------- */
function callJewel(){if(SV.jewel||lock>0)return;if(!SV.done.includes('gem'))SV.done.push('gem');SV.jewel=true;SV.gems=GEMS.map(g=>g[0]);save();closeAll();lock=8.2;releaseAll();const g=by.gate,j=by.jewel;camTo=g.x-VW/2;nightTo=1;sfx('wind');
 after(1.3,()=>{GEMS.forEach((q,i)=>after(i*.22,()=>{const a=-PI/2+i*PI/3;pt({x:g.x+Math.cos(a)*210,y:400+Math.sin(a)*170,life:2.9-i*.22,s:84,k:'img',img:q[0],vr:0,lit:1,hold:1});bell(SC[i+1],0,.35)}))});
 after(3.3,()=>{g.glow=5;sfx('whoosh');for(let i=0;i<36;i++)after(i*.025,()=>{const a=R(PI*2),d=R(260,420);pt({x:g.x+Math.cos(a)*d,y:430+Math.sin(a)*d*.8,vx:-Math.cos(a)*d*1.3,vy:-Math.sin(a)*d*1.05,life:.75,s:36,c:pick(CO),lit:1})})});
 after(4.3,()=>{flash=1;sfx('big');j.hidden=false;j.x=g.x;j.y=600;j.sc=.3;j.dir=-1;pose(j,'jJump1',1.3);tw(j,{sc:1,x:g.x-90,y:700},1.2,'o');j.vz=760;burst(g.x,430,46,['gem','star4','heart'],46,640);rainbowTo=14});
 after(5.8,()=>{pose(j,'jTiara',3);sfx('jewel');gemRain(j);talk(j,'ほうせきの ユニコーン！',3);find('jewel',j.x,430)});
 after(7.9,()=>{bar();nightTo=0})}

/* ---------- 毎フレーム ---------- */
function upd(dt){T+=dt;if(trkT&&T>trkT){trkT=0;$('#trk').classList.remove('on')}lock=Math.max(0,lock-dt);if(Q.length&&started&&!lock&&!flyers.length&&!ptr.size&&!by.luna.run&&!(by.jewel.run&&by.jewel.rider)&&!by.carriage.run&&T-lastTouch>.6)Q.shift().f();
 for(let i=later.length;i--;)if((later[i].t-=dt)<=0){const f=later.splice(i,1)[0].f;f()}
 for(let i=TW.length;i--;){const w=TW[i];if(w.w>0){w.w-=dt;continue}if(!w.fr){w.fr={};for(const k in w.to)w.fr[k]=w.o[k]}w.t+=dt;const u=clamp(w.t/w.d,0,1),e=w.e(u);for(const k in w.to)w.o[k]=w.fr[k]+(w.to[k]-w.fr[k])*e;if(u>=1){TW.splice(TW.indexOf(w),1);w.cb&&w.cb()}}
 night+=clamp(nightTo-night,-dt*.8,dt*.8);flash=Math.max(0,flash-dt*1.1);rainbowTo=Math.max(0,rainbowTo-dt);rainbow+=((rainbowTo>0?1:0)-rainbow)*Math.min(1,dt*2.2);
 if(rain>0){rain-=dt;for(let i=0;i<3;i++)pt({x:rainX+R(-190,190),y:240,vy:560,vx:0,g:200,life:.68,s:18,k:'drop',c:'#6cc4f5'})}
 const maxC=WW-VW;
 if(camTo!==null){camTo=clamp(camTo,0,maxC);cam+=(camTo-cam)*Math.min(1,dt*3.6);if(Math.abs(camTo-cam)<2)camTo=null}else{cam+=camV*dt;camV*=Math.pow(.04,dt)}
 for(const pr of ptr.values())if(pr.drag&&!lock){const e=VW*.1;const v=pr.x<e?-1:pr.x>VW-e?1:0;if(v){cam+=v*620*dt}dragTo(pr)}
 cam=clamp(cam,0,maxC);
 for(const o of O){if(o.hidden)continue;if(o.cd>0)o.cd-=dt;for(const k of ['jet','lily','glow','ft','rn','dr'])if(o[k]>0)o[k]-=dt;if(o.lit>0&&o.lit<900)o.lit-=dt;if(o.hueT>0){if(Math.random()<dt*16)pt({x:o.x+R(-.5,.5)*wOf(o),y:o.y-o.z-R(o.h),vy:-60,life:1,s:32,k:pick(['star4','heart']),c:pick(CO)});if((o.hueT-=dt)<=0)o.hue=0}if(o.pt>0&&(o.pt-=dt)<=0)o.pimg=null;
  if(o.cl){o.x+=dt*(9+o.h*.02);if(X(o.x,.6)>WW*.6+200)o.x=-250;continue}
  if(o.hide){const u=Math.sin(T*1.7+o.hz);o.z=o.hz-(u<-.2?26:0)*Math.min(1,(-.2-u)*3);o.rot=Math.sin(T*3+o.hz)*.1;continue}
  if(o.rock>0){o.rock-=dt;o.rot=Math.sin(o.rock*9)*.22*Math.min(1,o.rock)}
  if(o.id==='carriage'&&o.run&&o.dr>0){if(Math.random()<dt*14)pt({x:o.x+R(-60,60),y:o.y-20,vy:-60,vx:R(-40,40),life:1,s:28,k:pick(['heart','star4']),c:pick(CO)});if(!ptr.size)camTo=o.x-VW/2}
  if(o.on){const m=o.on;if(o.seat&&m.id==='carriage'){o.x=m.x;o.y=m.y+1;o.z=100}else{const nm=m.pimg||m.img,[w,h]=dim(m,nm),s=SEAT[nm]||[.42,.52];o.x=m.x+m.dir*(s[0]-.5)*w;o.y=m.y+1;o.z=m.z+(1-s[1])*h-o.h*rideK(o)*.22}continue}
  o.seat=0;
  if(o.held)continue;
  if(o.run&&o.mount){const r=o.run,d=Math.sign(r.tx-o.x)||1;r.t+=dt;o.dir=d;o.x+=d*dt*(o.rider?385:r.fly?430:520);if(r.jz>0||r.jv>0){r.jv-=(r.fly?950:1750)*dt;r.jz=Math.max(0,r.jz+r.jv*dt);if(!r.jz)r.jv=0}if(o.rider)stars2(o);if(r.fly){r.b=(r.b||0)+(130+Math.sin(r.t*4)*22-(r.b||0))*Math.min(1,dt*3);o.z=r.b+r.jz;o.pimg=(r.t*3.4|0)%2?'jWing1':'jWing2';o.pt=.1;o.rot=Math.sin(r.t*4)*.05*d}else{o.z=Math.abs(Math.sin(r.t*9))*(r.jz?0:o.rider?26:42)+r.jz;o.rot=r.jz?clamp(-r.jv/3200,-.25,.25)*d:Math.sin(r.t*9)*.045*d;o.pimg=o.id==='jewel'?['jRun2','jRun3','jJump2'][(r.t*7|0)%3]:o.rider?(r.jz?'lunaBlink':'luna'):'lunaRun';o.pt=.1;if((r.t*6|0)!==((r.t-dt)*6|0))sfx('clop')}
   pt({x:o.x-d*90,y:o.y-o.z-o.h*.4+R(-40,40),vx:-d*60,vy:R(-20,20),life:1.1,s:R(20,40),k:o.id==='jewel'?pick(['gem','star4']):'star4',c:pick(CO)});
   if(o.rider&&1)camTo=o.x-VW/2+d*VW*.14;if((r.tx-o.x)*d<=0){o.run=null;o.rot=0;if(r.ride)stz.length=0;o.vz=0;if(o.z<2)o.z=0;if(r.fly&&o.id==='jewel')o.pt=0,o.pimg=null;r.cb&&r.cb()}continue}
  if(o.float>0){o.float-=dt;o.z+=((150+Math.sin(T*2.4+o.home)*28)-o.z)*Math.min(1,dt*2);o.vz=0;o.rot=Math.sin(T*2+o.home)*.12;if(o.float<=0)o.rot=0;continue}
  if(o.bub){o.bub-=dt;o.z+=((210+Math.sin(T*2)*20)-o.z)*Math.min(1,dt*1.5);o.vz=0;o.x+=Math.sin(T*1.3)*dt*50;if(o.bub<=0)popBub(o);continue}
  if(o.z>0||o.vz){o.vz-=1900*dt;o.z+=o.vz*dt;if(o.z<=0){o.z=0;const hard=o.vz<-300;o.vz=0;sq(o,hard?.24:.1);if(o.dropped){o.dropped=0;landed(o)}}}
  if(o.tr>0){o.tr-=dt;pt({x:o.x,y:o.y-o.z-90,vy:20,life:1.1,s:34,c:pick(CO)})}
  if(o.wk){const w=o.wk,dx=w.x-o.x;o.dir=Math.sign(dx)||1;const st=240*dt;if(Math.abs(dx)<=st){o.x=w.x;o.y=w.y;o.wk=null;w.cb&&w.cb()}else{o.x+=Math.sign(dx)*st;o.y+=(w.y-o.y)*Math.min(1,dt*2.5)}if(o.z<=0&&o.vz<=0){o.vz=230;o.z=1}}
  else if(o.ch&&started&&!lock&&(o.wt-=dt)<0){o.wt=R(5,12);Math.random()<.45?walk(o,clamp(o.x+R(-130,130),o.home-260,o.home+260)):hop(o,230)}
 }
 for(let i=P.length;i--;){const p=P[i];p.life-=dt;if(p.life<=0){P.splice(i,1);continue}if(p.hold)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.k==='fruit'&&p.y>p.gy&&p.vy>0){p.y=p.gy;p.vy*=-.42;p.vr*=.5;if(Math.abs(p.vy)<60){p.vy=0;p.g=0;p.vr=0;p.vx=0}}if(p.k==='bfly'||p.k==='soap')p.x+=Math.sin(T*3+p.ph)*40*dt}
 for(let i=flyers.length;i--;){const f=flyers[i];f.t+=dt/(f.big===-1?1:f.big===2?2.6:f.big?1.7:1.3);if(f.t>=1){flyers.splice(i,1);f.done()}}
 for(let i=bubbles.length;i--;){const b=bubbles[i];b.a=Math.min(1,b.a+dt*7);if((b.l-=dt)<0||b.o.hidden)bubbles.splice(i,1)}
 // 何も触らない時間が続いたら、まだ見つけていない しかけを光らせる
 if(started&&!lock&&T-lastTouch>7&&T-hintT>5){hintT=T;const c=ST.filter(s=>!SV.found.includes(s[0])).map(s=>by[s[3]]).filter(o=>o&&!o.hidden&&sx(o)>60&&sx(o)<VW-60);if(c.length)glint(pick(c))}
 if(nightTo&&started&&Math.random()<dt*1.6)pt({x:cam+R(VW),y:R(440,690),vx:R(-30,30),vy:R(-30,10),life:3,s:22,k:'glow',c:'#fff6a0',lit:1});
}
function glint(o){sq(o,.1);const wx=o.fix?cam+o.fix():X(o.x,o.p)+cam;for(let i=0;i<9;i++)after(i*.09,()=>pt({x:wx+R(-.4,.4)*wOf(o),y:o.y-R(o.h),life:1,s:44,c:'#fff2a0',lit:1}))}
function hintGem(g){let o=by[g[1]];if(g[0]==='gMoon'||g[0]==='gStar'){sfx('twinkle');if(g[0]==='gStar'&&nightTo){stars.forEach(s=>s.w=1);return}glint(o);return}camTo=o.x-VW/2;after(.8,()=>{glint(o);sfx('twinkle')})}

/* ---------- 置いたとき・道具を当てたとき ---------- */
function launch(o){const f=by.fount;sfx('splash');f.jet=2.2;o.x=clamp(o.x,f.x-120,f.x+120);o.y=650;o.vz=1080;o.z=60;spin(o);ripple(f.x,480);if(o.ch){talk(o,'わーっ！');find('launch',f.x,300)}}
function landed(o){if(o.tool)return;const f=by.fount,p=by.pond,c=by.circle,k=by.carriage;
 if(Math.abs(o.x-f.x)<150&&o.y<640&&!o.mount){launch(o);return}
 if(Math.abs(o.x-p.x)<200&&o.y>610){sfx('splash');ripple(o.x,o.y);if(o.mount){hop(o,500);return}o.bub=6;o.ch&&talk(o,'ぷかぷか〜');find('bubble',o.x,500);return}
 if(Math.abs(o.x-c.x)<150&&o.y>630&&o.ch){magicCircle(o);return}
 if(!o.ch)return;
 if(Math.abs(o.x-k.x)<130&&!k.run&&!o.mount){drive(k,o);return}
 if(Math.abs(o.x-by.mirror.x)<110){by.mirror.tap(by.mirror)}
 const m=[by.jewel,by.luna].find(m=>!m.hidden&&m!==o&&!m.held&&!m.run&&!m.rider&&Math.abs(m.x-o.x)<160);if(m&&!o.mount&&mountUp(o,m))return;
 const q=O.find(q=>q!==o&&q.ch&&!q.hidden&&!q.held&&!q.on&&!q.run&&near(q,o,170));if(q){[o,q].forEach((a,i)=>{after(.1+i*.12,()=>{hop(a,380);heart(a)});if(!a.mount)a.dir=1});sfx('fan');talk(o,'なかよし！');find('hug',(o.x+q.x)/2,o.y-160)}else sfx('pop')}
function popBub(o){o.bub=0;o.vz=0;sfx('pop');burst(o.x,o.y-o.z-70,10,'star4',24,260)}
function toolUse(o){const tx=o.id==='wand'?o.x:o.x-55,ty=o.y-o.z-(o.id==='wand'?125:20);if(o.id==='wand'){if(Math.random()<.5)pt({x:tx+R(-20,20),y:ty,vy:30,life:.9,s:28,c:pick(CO)});for(const q of O)if(q!==o&&!q.hidden&&!q.flat&&!q.sky&&(q.ch||q.fl!==undefined||q.id==='teddy'||q.id==='cake'||q.id==='horse')&&Math.abs(q.x-tx)<60&&ty>q.y-q.z-q.h-10&&ty<q.y-q.z)magic(q);for(const q of O)if(q.cl&&Math.abs(sx(q)-X(tx,1))<90&&Math.abs(q.y-60-ty)<70)magic(q)}
 else{o.rot=-.45;if(Math.random()<.5)pt({x:tx-18+R(-16,16),y:ty-30,vx:-40,vy:80,g:800,life:.55,s:17,k:'drop',c:'#6cc4f5'});if(!(o.sn>T)){o.sn=T+.25;sfx('drop')}for(const q of O){if(q.hidden)continue;if(q.fl!==undefined&&Math.abs(q.x-tx+15)<62&&ty<q.y+30&&ty>q.y-330){if(q.st<2&&q.cd<=0){grow(q);find('can',q.x,q.y-80)}}else if(q.ch&&!q.on&&Math.abs(q.x-tx)<55&&ty<q.y-q.h*.5&&!(q.wet>T)){q.wet=T+2;talk(q,'つめたーい！',1.2);hop(q,330)}}}}

/* ---------- 指 ---------- */
const ptr=new Map(),stars=[];for(let i=0;i<26;i++)stars.push({x:R(.02,.98),y:R(75,330),s:R(18,38),i:i%9,w:0,ph:R(9)});
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*H]};
function hit(x,y){for(const o of O)if(o.hide&&!o.hidden&&Math.hypot(x-sx(o),y-(o.y-o.z-o.h*.68))<Math.max(50,28/S))return o;if(Math.hypot(x-sx(by.sun),y-by.sun.y+62)<72)return by.sun;let best=null,bs=1e9;const L=O.filter(o=>!o.hidden&&!(o.on&&!o.on.mount)).sort((a,b)=>dep(b)+(b.ch||b.tool?40:0)-dep(a)-(a.ch||a.tool?40:0));for(const o of L){const k=o.on?rideK(o):o.sc,w=wOf(o)*k,h=o.h*k,cxp=sx(o),pd=o.pad+Math.max(0,(Math.max(96,54/S)-w)/2),dx=Math.abs(x-cxp)-w*.44,top=o.y-o.z-h,bot=o.y-o.z;if(dx<pd&&y>top-o.pad&&y<bot+o.pad){const s=o.deco?500:Math.max(0,dx)*2;if(s<=0)return best&&bs<=0?best:o;if(s<bs){bs=s;best=o}}}return best}
const SEAT={luna:[.29,.61],lunaBlink:[.33,.6],jStand:[.41,.5],jBlink:[.41,.5],jWing1:[.42,.51],jWing2:[.45,.5]},LEFT=/^(luna|lunaBlink|jStand|jBlink|jBack|jTiara)$/;
const dim=(o,nm)=>{const im=IM[nm],h=o.h*(o.ch&&nm!==o.img?clamp(im.height/IM[o.img].height,.62,1.14)*(nm[0]==='j'&&/Run|Jump|Sit|Lie/.test(nm)?1.18:1):1);return[h*im.width/im.height,h]};
const rideK=o=>o.id==='himari'?.68:.74;
const dep=o=>o.sky?-1000+(o.p?0:1):o.flat?o.y-260:o.held?5000:o.on?o.on.y+.5+(o.on.held?5000:0):o.y;
function releaseAll(){for(const p of ptr.values())if(p.o&&p.drag)drop(p.o);ptr.clear()}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();if(!started||lock>0)return;lastTouch=T;const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){ }
 const rm=[by.luna,by.jewel].find(m=>m.run&&m.rider);if(rm){rideJump(rm);ptr.set(e.pointerId,{x,y,x0:x,y0:y,eat:1,lx:x,lt:T});return}
 let o=hit(x,y);for(let i=P.length;i--;){const p=P[i];if((p.k==='soap'||p.k==='bfly'||p.k==='fruit')&&Math.hypot(X(p.x,1)-x,p.y-y)<Math.max(48,p.s*.6)&&(!o||o.deco||!o.ch)){if(p.k==='bfly'){p.vy=-160;p.life=3;bell(pick(SC),0,.2)}else{P.splice(i,1);p.k==='soap'?(sfx('pop'),burst(p.x,p.y,8,'star4',20,200),find('bubble',p.x,p.y)):(sfx('munch'),burst(p.x,p.y,6,'heart',24,180))}ptr.set(e.pointerId,{x,y,x0:x,y0:y,eat:1,lx:x,lt:T});return}}
 if(!o&&night>.6&&y<370){const s=stars.find(s=>Math.hypot(s.x*VW-x,s.y-y)<50);if(s){s.w=1;bell(SC[s.i],0,.3);for(let i=0;i<5;i++)pt({x:cam+x,y,vx:R(-80,80),vy:R(-80,80),life:.8,s:22,lit:1});s.n=(s.n||0)+1;by.sn=(by.sn||0)+1;if(by.sn%3===0){pt({x:cam+x,y,vx:-520,vy:150,life:1.1,s:60,k:'shoot',lit:1});sfx('wind');find('shoot',cam+x,y);gem('gStar',x,y,1)}ptr.set(e.pointerId,{x,y,x0:x,y0:y,eat:1,lx:x,lt:T});return}}
 if(o&&o.on&&!o.drag)o=o.on;
 if(o&&[...ptr.values()].some(p=>p.o===o))o=null;
 if(o){o.sx=1.06;o.sy=.94;tw(o,{sx:1,sy:1},.25)}
 ptr.set(e.pointerId,{x,y,x0:x,y0:y,o,cam0:cam,lx:x,lt:T,v:0});if(!o)camTo=null;camV=0},{passive:false});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const[x,y]=pos(e);lastTouch=T;const px=p.x;p.x=x;p.y=y;if(p.eat)return;
 if(!p.drag&&!p.pan&&Math.hypot(x-p.x0,y-p.y0)>18){if(p.o&&p.o.drag&&!p.o.run&&!(p.o.on&&p.o.on.run)){grab(p)}else p.pan=1}
 if(p.pan&&![...ptr.values()].some(q=>q.drag)){cam-=x-px;p.v=p.v*.6+(-(x-px)/Math.max(.008,T-p.lt))*.4;p.lt=T;camTo=null}});
function grab(p){const o=p.o;if(SV.tut<2){SV.tut=2;save()}unmount(o);if(o.bub)popBub(o);o.float=0;p.drag=1;o.held=1;o.wk=null;o.z0=0;p.ox=o.x-(cam+p.x0);p.oy=(o.y-o.z)-p.y0;sfx('pop');o.id==='himari'&&pose(o,'surprise',99);dragTo(p)}
function dragTo(p){const o=p.o,nx=clamp(cam+p.x+p.ox,40,WW-40),ny=clamp(p.y+p.oy,o.h*.55,712);if(!o.tool)o.rot+=(clamp((nx-o.x)*.02,-.35,.35)-o.rot)*.2;if(!o.tool&&Math.abs(nx-o.x)>3)o.dir=Math.sign(nx-o.x);o.x=nx;o.y=ny<570?640:Math.max(570,ny);o.z=Math.max(0,o.y-ny);if(o.tool)toolUse(o)}
function drop(o){o.held=0;o.dropped=1;if(o.pt>50){o.pt=0;o.pimg=null}o.rot=0;o.vz=0;o.home=o.x;if(o.z<1)o.z=1;
 const m=[by.jewel,by.luna].find(m=>!m.hidden&&m!==o&&!m.held&&!m.run&&!m.rider&&Math.abs(m.x-o.x)<160&&o.y-o.z>m.y-m.h-90&&o.y-o.z<=m.y+30);if(m&&o.ch&&!o.mount){o.dropped=0;o.z=0;mountUp(o,m)}}
function up(e){const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);if(p.eat||lock>0)return;if(p.drag)return drop(p.o);if(p.pan){camV=clamp(p.v,-1800,1800);return}if(p.o&&e.type==='pointerup'){const o=p.o;if(o.bub)return popBub(o);if(o.run&&o.mount)return o.rider?0:shine(o);if(T-(o.lt||-9)<.16)return;o.lt=T;if(SV.tut===0){SV.tut=1;save()}o.tap(o,cam+p.x,p.y)}else if(!p.o&&e.type==='pointerup'){burst(cam+p.x,p.y,5,pick(['star4','flower','heart']),26,170);nt(pick(SC),0,.25,'sine',.12)}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
for(const t of['touchstart','touchmove','gesturestart','dblclick','contextmenu'])document.addEventListener(t,e=>{if(!e.target.closest||!e.target.closest('#grid,#set,button,a'))e.preventDefault()},{passive:false});

/* ---------- 背景（クレヨンで塗ったように、短い線を重ねて描く） ---------- */
let seed=7;const rr=(a=1,b)=>{seed=(seed*16807)%2147483647;const v=seed/2147483647;return b===undefined?v*a:a+v*(b-a)};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function hatch(g,w,h,cols,n,len=46,a=.35,lw=5){g.lineCap='round';for(let i=0;i<n;i++){const x=rr(w),y=rr(h),l=len*rr(.5,1.3);g.globalAlpha=a*rr(.4,1);g.strokeStyle=cols[rr(cols.length)|0];g.lineWidth=lw*rr(.5,1.3);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y-l*.3+rr(-4,4),x+l,y-l*.62);g.stroke()}g.globalAlpha=1}
let skyC,hillC,backC,gndC;
function paint(){let g;[skyC,g]=cvs(1700,H);let q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,'#8ecdf2');q.addColorStop(.6,'#c4e8f8');q.addColorStop(1,'#fdf3e3');g.fillStyle=q;g.fillRect(0,0,1700,H);hatch(g,1700,400,['#86caf0','#9bd6f6','#b4e1f8'],5200,24,.2,13);hatch(g,1700,560,['#d9f1fc','#ffe9f0','#c2e7f9'],1500,26,.16,14);
 const layer=(w,h,f,cols,out,n,extra)=>{const[c,g]=cvs(w,h);g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=20)g.lineTo(x,f(x));g.lineTo(w,h);g.closePath();g.fillStyle=cols[0];g.fill();g.save();g.clip();hatch(g,w,h,cols,n,44,.42);extra&&extra(g);g.restore();for(let k=0;k<2;k++){g.beginPath();for(let x=0;x<=w;x+=9){const y=f(x)+rr(-2.5,2.5);x?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=out;g.globalAlpha=.4;g.lineWidth=4;g.stroke()}g.globalAlpha=1;return c};
 hillC=layer(2500,330,x=>95+Math.sin(x/210)*48+Math.sin(x/90+1)*14,['#bfe5c1','#a9dcb4','#d2efc4','#c9e8ea','#e8f6cf'],'#7dbb9a',2300);
 backC=layer(3500,300,x=>80+Math.sin(x/260+2)*32+Math.abs(Math.sin(x/52))*-24,['#9bd58a','#84c97c','#b6e08c','#74bd83','#cdeb9a'],'#5aa568',3300,g=>{for(let i=0;i<120;i++){g.fillStyle=pick(['#ffb3cf','#fff1a8','#fff','#e0b8ff']);g.globalAlpha=.8;const x=rr(3500),y=rr(120,220);for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*5,y+Math.sin(k*1.26)*5,4,0,7);g.fill()}}g.globalAlpha=1});
 gndC=layer(WW,H-440,x=>34+Math.sin(x/330)*16,['#b9e388','#a5d97b','#cbec94','#93cf77','#dcf2a4'],'#6fb35d',6200,g=>{// 小道
  const y=x=>150+Math.sin(x/420+.6)*34;g.lineCap='round';g.beginPath();for(let x=-20;x<=WW+20;x+=20)g.lineTo(x,y(x));g.strokeStyle='#dcb98a';g.lineWidth=74;g.globalAlpha=.55;g.stroke();g.strokeStyle='#fbe6bd';g.lineWidth=66;g.globalAlpha=1;g.stroke();for(let i=0;i<2100;i++){const x=rr(WW),yy=y(x)+rr(-28,28);g.globalAlpha=.4;g.strokeStyle=['#f1cf9b','#fff3d6','#e9c48d','#ffdcc0'][rr(4)|0];g.lineWidth=5;g.beginPath();g.moveTo(x,yy);g.lineTo(x+24,yy-9);g.stroke()}
  g.globalAlpha=1;for(let i=0;i<330;i++){const x=rr(WW),yy=rr(50,276);if(Math.abs(yy-y(x))<46)continue;if(i%3){g.strokeStyle='#6db55d';g.lineWidth=3;for(const k of[-6,0,6]){g.beginPath();g.moveTo(x,yy);g.lineTo(x+k,yy-14);g.stroke()}}else{g.fillStyle=['#ff9fc2','#fff','#ffe07a','#c9a2f5'][rr(4)|0];for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*6,yy+Math.sin(k*1.26)*6,4.6,0,7);g.fill()}g.fillStyle='#f5b63d';g.beginPath();g.arc(x,yy,3.6,0,7);g.fill()}}});
}

/* ---------- 描画 ---------- */
const GC=['gHeart','gDia','gDrop','gFlower'];
function star4(g,s){g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?s*.17:s*.55;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath()}
function hearts(g,s){const k=s/34;g.beginPath();g.moveTo(0,13*k);g.bezierCurveTo(-24*k,-4*k,-12*k,-20*k,0,-8*k);g.bezierCurveTo(12*k,-20*k,24*k,-4*k,0,13*k);g.closePath()}
const ln=(g,c='#b0567a',w=2.5)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
function dI(g,n,h){const i=IM[n],w=h*i.width/i.height;g.drawImage(i,-w/2,-h/2,w,h)}
function dP(p){const g=cx,u=p.life/p.max;g.save();g.translate(X(p.x,1),p.y);g.rotate(p.r);g.globalAlpha=clamp(u*2.5,0,1);const s=p.s;g.fillStyle=p.c;
 switch(p.k){case'star4':star4(g,s);g.fill();ln(g,'#fff',1.5);break;case'heart':hearts(g,s);g.fill();ln(g);break;case'img':case'fruit':dI(g,p.img,s);break;case'gem':dI(g,GC[p.gi=p.gi===undefined?Math.random()*4|0:p.gi],s);break;
 case'leaf':case'petal':g.beginPath();g.ellipse(0,0,s*.4,s*.2,.5,0,7);g.fill();break;case'crumb':g.beginPath();g.arc(0,0,s*.4,0,7);g.fill();break;case'drop':g.beginPath();g.moveTo(0,-s*.7);g.quadraticCurveTo(s*.6,s*.3,0,s*.4);g.quadraticCurveTo(-s*.6,s*.3,0,-s*.7);g.fill();break;
 case'flower':for(let k=0;k<5;k++){g.beginPath();g.arc(Math.cos(k*1.257)*s*.26,Math.sin(k*1.257)*s*.26,s*.2,0,7);g.fill()}g.fillStyle='#ffe27a';g.beginPath();g.arc(0,0,s*.16,0,7);g.fill();break;
 case'note':g.lineCap='round';g.beginPath();g.ellipse(-s*.12,s*.3,s*.2,s*.15,-.4,0,7);g.fill();g.beginPath();g.moveTo(s*.06,s*.26);g.lineTo(s*.06,-s*.4);g.quadraticCurveTo(s*.4,-s*.25,s*.28,s*.02);g.strokeStyle=p.c;g.lineWidth=s*.11;g.stroke();break;
 case'puff':g.globalAlpha*=.6;g.beginPath();g.arc(0,0,s*.5,0,7);g.fill();break;case'ring':g.scale(1,.35);g.globalAlpha=u*.8;g.beginPath();g.arc(0,0,s*(1.3-u),0,7);ln(g,'#fff',5);break;
 case'bird':g.scale(p.vx>0?1:-1,1+Math.sin(T*22)*.14);dI(g,'bird',s);break;case'bfly':g.scale(.35+Math.abs(Math.sin(T*9+p.ph))*.65,1);dI(g,p.img,s);break;
 case'fish':{const d=p.vx>0?1:-1;g.rotate(Math.atan2(p.vy,Math.abs(p.vx))*d);g.scale(d,1);g.beginPath();g.moveTo(-s*.3,0);g.lineTo(-s*.62,-s*.24);g.lineTo(-s*.56,s*.24);g.closePath();g.fill();ln(g,'#8a4a6a',3);g.beginPath();g.ellipse(0,0,s*.42,s*.25,0,0,7);g.fill();ln(g,'#8a4a6a',3);g.fillStyle='#fff8';g.beginPath();g.ellipse(-s*.05,-s*.1,s*.2,s*.06,-.2,0,7);g.fill();g.fillStyle='#4a2340';g.beginPath();g.arc(s*.22,-s*.05,s*.05,0,7);g.fill();break}
 case'soap':soapD(g,s/2);break;case'glow':{g.globalAlpha=Math.sin(u*PI)*.9;const q=g.createRadialGradient(0,0,0,0,0,s);q.addColorStop(0,'#fffbd0');q.addColorStop(1,'#fff6a000');g.fillStyle=q;g.fillRect(-s,-s,s*2,s*2);break}
 case'shoot':{const q=g.createLinearGradient(0,0,210,-62);q.addColorStop(0,'#fff7b8');q.addColorStop(1,'#ffb3e000');g.strokeStyle=q;g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(210,-62);g.stroke();dI(g,'star',s);break}}
 g.restore()}
function soapD(g,r){const a=g.globalAlpha;g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#d6f1ff55';g.fill();ln(g,'#ffffffdd',4);g.beginPath();g.arc(0,0,r-5,3.5,4.6);ln(g,'#ffc4e6',5);g.beginPath();g.arc(-r*.35,-r*.4,r*.13,0,7);g.fillStyle='#fff';g.fill();g.globalAlpha=a}
function drawO(o){const g=cx,x=sx(o),nm=o.pimg||o.img,im=IM[nm],[w,h]=dim(o,nm);if(o.on)return;if(x<-w-120||x>VW+w+120)return;
 if(!o.sky&&!o.flat&&(o.z>8)&&!o.on){g.fillStyle='#4b7a4044';g.beginPath();g.ellipse(x,o.y-4,w*.34*clamp(1-o.z/900,.4,1),13,0,0,7);g.fill()}
 g.save();g.translate(x,o.y-o.z);if(o.fl!==undefined&&o.st<2){g.scale(o.sx,o.sy);const s=o.st?1:.75;if(o.st===0){g.strokeStyle='#58a94f';g.fillStyle='#8ad66b';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(0,-34);g.stroke();for(const d of[-1,1]){g.beginPath();g.ellipse(d*18,-42,21,11,d*-.5,0,7);g.fill();ln(g,'#58a94f',3)}}else{const L=IM.leaf,lh=92;g.drawImage(L,-lh*L.width/L.height/2,-lh,lh*L.width/L.height,lh);g.fillStyle=CO[o.fl];g.beginPath();g.ellipse(0,-98,17,23,0,0,7);g.fill();ln(g,'#b0567a',3)}g.restore();return}
 const cy=o.sky?-h/2:(o.float>0||o.bub||o.rock>0===false&&Math.abs(o.rot)>.5)?-h/2:0;g.translate(0,cy);g.rotate(o.rot+(o.sky&&!o.p?Math.sin(T*.7)*.08:0));g.scale(o.sx*o.sc,(o.sy+(o.ch&&!o.held?Math.sin(T*2.2+o.home)*.012:0))*o.sc);
 let face=1;if(o.ch){const f=LEFT.test(nm)?-1:1;face=o.mount?(o.dir*f):nm==='side'?o.dir:1}else if(o.dir<0)face=-1;
 let im2=o.id==='himari'?tint(nm,SV.dress):im,W2=w;if(o.id==='himari'&&o.wk&&!o.pimg){im2=tint('side',SV.dress);W2=h*im2.width/im2.height;face=o.dir}
 g.scale(face,1);if(o.hue)g.filter='hue-rotate('+((T*200)%360|0)+'deg)';
 g.globalAlpha=o.al;g.drawImage(im2,-W2/2,-h-cy,W2,h);g.filter='none';
 if(o.rider){const q=o.rider,s=SEAT[nm]||[.42,.52],f=LEFT.test(nm)?-1:1,ri=q.id==='himari'?tint('ride',SV.dress):IM[q.img],rh=q.h*rideK(q),rw=rh*ri.width/ri.height;g.save();g.translate(f*(s[0]-.5)*W2,-h-cy+s[1]*h);g.scale(f,1);if(q.id!=='himari'&&f*face<0)g.scale(-1,1);g.rotate(Math.sin(T*9)*(o.run?.05:0));g.drawImage(ri,-rw/2,-rh*.78,rw,rh);g.restore()}
 g.restore();
 // うえに かさねる しかけ
 if(o.ft>0){g.save();g.translate(x,o.y-o.h*.54);g.globalAlpha=clamp(o.ft,0,1);g.beginPath();g.ellipse(0,0,50,66,0,0,7);g.clip();const f=o.face==='@'?tint('himari',SV.dress):IM[o.face],k=o.face==='@'?100/f.width:Math.min(92/f.width,108/f.height);g.drawImage(f,-f.width*k/2,-f.height*k/2+Math.max(0,o.ft-2.7)*300,f.width*k,f.height*k);g.restore()}
 if(o.id==='carriage'){const q=O.find(q=>q.on===o);if(q){g.save();g.beginPath();g.arc(x,o.y-o.h*.47,37,0,7);g.fillStyle='#fff6dc';g.fill();ln(g,'#e08aa8',4);g.clip();const f=q.id==='himari'?tint('f1',SV.dress):IM[q.img],w=q.id==='himari'?84:78,hh=w*f.height/f.width;g.drawImage(f,x-w/2,o.y-o.h*.47-(q.id==='himari'?hh*.5:34),w,hh);g.restore()}}
 if(o.jet>0&&Math.random()<.8)for(let i=0;i<3;i++)pt({x:o.x,y:o.y-o.h+20,vx:R(-150,150),vy:R(-560,-380),g:900,life:.95,s:22,k:'drop',c:pick(['#7fd0fa','#b9e9ff','#a9b8ff'])});
 if(o.lily>0){const a=clamp(o.lily,0,1)*clamp((8-o.lily)*3,0,1);[[-150,-150,'fl1'],[-95,-60,'tul4'],[-30,-45,'fl2'],[40,-160,'fl1'],[-190,-105,'fl2']].forEach((q,i)=>{g.save();g.globalAlpha=a;g.translate(x+q[0],o.y+q[1]+Math.sin(T*2+i)*4);g.scale(a,a);dI(g,q[2],52);g.restore()})}
 if(o.bub){g.save();g.translate(x,o.y-o.z-h/2);soapD(g,h*.66);g.restore()}
}
function glows(){const g=cx;g.save();g.globalCompositeOperation='lighter';
 const gl=(x,y,r,c,a)=>{a*=.4+night*.6;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'#0000');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
 const c=by.castle,cxp=sx(c),w=wOf(c);if(c.lit>0&&Math.abs(cxp-VW/2)<VW){const k=.5+night*.5;[[0,.36],[-.27,.43],[.215,.43],[-.155,.56],[.155,.56],[0,.52],[-.38,.62],[.36,.62]].forEach((q,i)=>gl(cxp+q[0]*w,c.y-c.h*(1-q[1]),34+Math.sin(T*3+i)*5,'#ffcf5a',.75*k));gl(cxp,c.y-c.h*.4,280,'#ffb36a',.22*k)}
 const h=by.house;if(h.lit>0){gl(sx(h)-0,h.y-110,60,'#ffcf5a',.7);gl(sx(h)+45,h.y-115,70,'#ffcf5a',.7)}
 for(const id of['gate','circle','cry1','cry2','cry3']){const o=by[id];const a=Math.max(o.glow>0?Math.min(1,o.glow)*.7:0,night*.3);if(a>0)gl(sx(o),o.y-o.h*.5,o.h*(id==='circle'?1.6:.95),id==='gate'?'#c79bff':'#ff9fe0',a)}
 const j=by.jewel;if(!j.hidden)gl(sx(j),j.y-j.z-j.h*.5,220,'#d8a8ff',.14+night*.25);
 g.restore()}
function arc(){if(rainbow<.02)return;const g=cx;g.save();g.lineWidth=17;const x=VW*.46,y=560;['#ff8d9d','#ffb87a','#ffe67e','#a5e592','#8fd4fb','#c4a5f7'].forEach((c,i)=>{g.strokeStyle=c;g.globalAlpha=.62*rainbow;g.beginPath();g.arc(x,y,VW*.36+60-i*16.5,PI,PI+PI*rainbow);g.stroke()});g.restore()}
let eL,eR;
function draw(){const g=cx;g.setTransform(DPR*S,0,0,DPR*S,0,0);
 g.drawImage(skyC,-cam*.05,0,Math.max(1700,VW+240),H);
 if(night>0){g.globalAlpha=night*.93;const q=g.createLinearGradient(0,0,0,600);q.addColorStop(0,'#2f2f78');q.addColorStop(.6,'#6a55a8');q.addColorStop(1,'#f0a6c0');g.fillStyle=q;g.fillRect(0,0,VW,H);g.globalAlpha=1;for(const s of stars){s.w=Math.max(0,s.w-.012);g.save();g.translate(s.x*VW,s.y);g.globalAlpha=night*(.6+.4*Math.sin(T*2+s.ph));g.fillStyle=s.w?'#ffc4ec':'#fff3a8';star4(g,s.s*(1+s.w));g.fill();g.restore()}}
 arc();
 const hL=cam<4||lock>0,hR=cam>WW-VW-4||lock>0;if(eL!==hL){eL=hL;$('#bL').style.visibility=eL?'hidden':''}if(eR!==hR){eR=hR;$('#bR').style.visibility=eR?'hidden':''}
 const list=O.filter(o=>!o.hidden).sort((a,b)=>dep(a)-dep(b));
 const sun=by.sun;sun.img=night>.5?'moon':'sun';const sy=sun.y;sun.y=sy+Math.sin(night*PI)*260;const mv=night>.02&&night<.98;if(mv)drawO(sun);sun.y=sy;
 const dz=(c,k,y)=>{g.drawImage(c,-cam*k,y)};dz(hillC,.32,330);list.filter(o=>o.cl).forEach(drawO);dz(backC,.62,392);dz(gndC,1,440);
 list.filter(o=>!o.sky).forEach(o=>{if(!o.held&&!(o.on&&o.on.held))drawO(o)});if(!mv)drawO(sun);
 if(night>0){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=night*.8;const q=g.createLinearGradient(0,200,0,470);q.addColorStop(0,'#fff');q.addColorStop(1,'#7672c4');g.fillStyle=q;g.fillRect(0,200,VW,H-200);g.restore()}
 glows();if(pal)pal.forEach(drawO);else if((night>0||by.circle.glow>0)&&!by.jewel.hidden&&!by.jewel.held){drawO(by.jewel);by.jewel.rider&&drawO(by.jewel.rider)}for(const p of P)if(p.x-cam>-300&&p.x-cam<VW+300)dP(p);
 list.filter(o=>o.held||o.on&&o.on.held).forEach(drawO);
 for(const f of flyers){const e=clamp((f.t-.42)/.58,0,1),k=e*e*(3-2*e),[tx,ty]=f.to(),s=f.big===-1?70:f.big===2?330:f.big?170:110,z=f.t<.42?E.b(clamp(f.t/.25,0,1)):1-k*.7;const hx=clamp(f.x,120,VW-120),hy=clamp(f.y-60,190,520);g.save();g.translate(hx+(tx-hx)*k,hy+(ty-hy)*k-Math.sin(k*PI)*50);if(f.t<.6&&f.big!==-1){g.save();g.rotate(T);g.globalAlpha=.75;g.fillStyle='#fff6b0';for(let i=0;i<8;i++){g.rotate(PI/4);g.beginPath();g.moveTo(0,0);g.lineTo(-20,-s*.92*z);g.lineTo(20,-s*.92*z);g.fill()}g.restore()}if(f.img==='fish'){g.globalAlpha=1;dF(g,s*z)}else{const i=f.img==='dressRa'?tint('dressPi','dressRa'):IM[f.img],q=Math.min(s/i.width,s/i.height)*Math.max(.05,z);g.drawImage(i,-i.width*q/2,-i.height*q/2,i.width*q,i.height*q)}g.restore()}
 for(const q of stz){const m=[by.luna,by.jewel].find(m=>m.rider)||by.luna;g.save();g.translate(X(q.x,1),m.y-q.z+Math.sin(T*4+q.x)*7);g.rotate(Math.sin(T*2+q.x)*.2);dI(g,'star',q.up?86:70);g.restore()}
 if(lock<=0)for(const w of wishes())wishD(w);
 for(const b of bubbles)bubD(b);if(started)hand();
 if(flash>0){g.globalAlpha=flash*(SV.soft?.15:.8);g.fillStyle='#fff';g.fillRect(0,0,VW,H);g.globalAlpha=1}
}
// 文を読めなくても分かるように、「おす」「うごかす」を手の絵で1回だけ見せる。できたら二度と出さない
let tutT=0;function hand(){const rm=[by.luna,by.jewel].find(m=>m.run&&m.rider);if(rm&&SV.jt<2&&stz.some(q=>q.up&&Math.abs(q.x-rm.x)<430)){hd(sx(rm)+rm.dir*150,rm.y-190,Math.sin(T*9)>0);return}const gb=SV.tut>=1&&(SV.gt<1||nudge),idle=!(lock>0||ptr.size||T-lastTouch<2.2||Q.length||flyers.length),gi=gb&&idle?GO.findIndex(g=>g.id!==SV.goal&&!SV.done.includes(g.id)):-1;[...$('#bar').children].forEach((e,i)=>e.classList.toggle('hint',i===gi));if(gi>=0){const q=$('#bar').children[gi].getBoundingClientRect();if(!$('#trk').classList.contains('on'))hd((q.left+q.width/2)/cv.clientWidth*VW-8,(q.bottom+14)/cv.clientHeight*H,Math.sin(T*5)>0);tutT=T;return}if(SV.tut>=2||!idle){tutT=T;return}const g=cx,t=(T-tutT)%2.6,a=by.himari,b=by.luna;let x,y,dn;if(SV.tut===0){const f=by.fl1;x=sx(f);y=f.y-34;dn=Math.sin(T*5)>0}else{if(a.on||b.run||a.wk)return;const k=E.io(clamp((t-.5)/1.4,0,1));x=sx(a)+(sx(b)-sx(a))*k;y=a.y-90+(b.y-b.h*.75-a.y+90)*k;dn=t>.35&&t<2.05;if(dn&&t>.5){const i=IM.himari,h=a.h*.8,w=h*i.width/i.height;g.globalAlpha=.5;g.drawImage(i,x-w/2,y-h*.6,w,h);g.globalAlpha=1}}if(x<40||x>VW-40)return;
 hd(x,y,dn)}
function hd(x,y,dn){const g=cx;g.save();g.translate(x+8,y+(dn?0:-16));g.rotate(-.35);if(dn){g.beginPath();g.arc(0,0,40,0,7);g.fillStyle='#fff7a899';g.fill();ln(g,'#ffc93d',5)}g.lineJoin='round';g.beginPath();g.moveTo(-13,8);g.quadraticCurveTo(0,-14,13,8);g.lineTo(13,48);g.quadraticCurveTo(28,38,34,52);g.quadraticCurveTo(48,44,52,60);g.quadraticCurveTo(68,56,66,76);g.lineTo(60,112);g.quadraticCurveTo(56,128,40,128);g.lineTo(8,128);g.quadraticCurveTo(-6,126,-16,108);g.lineTo(-38,76);g.quadraticCurveTo(-34,58,-13,74);g.closePath();g.fillStyle='#fff';g.fill();ln(g,'#8a2f63',6);g.restore()}
function dF(g,s){g.drawImage(IM.fish,-s/2,-s*.35,s,s*.7)}
function wishD(w){const o=by[w[0]],g=cx,x=sx(o);if(o.held||o.on||x<-40||x>VW+40||bubbles.some(b=>b.o===o))return;const y=o.y-o.z-o.h-62+Math.sin(T*2.4+o.home)*5;g.save();g.translate(clamp(x+16,60,VW-60),y);g.fillStyle='#fffdf6';g.strokeStyle='#ef8fb2';g.lineWidth=4;for(const c of[[-22,62,6],[-14,49,9]]){g.beginPath();g.arc(c[0],c[1],c[2],0,7);g.fill();g.stroke()}g.beginPath();g.ellipse(0,0,54,44,0,0,7);g.fill();g.stroke();
 if(w[1]==='rainbow'){g.lineWidth=7;['#ff8d9d','#ffd76a','#9be08a','#8fd0fb','#c4a5f7'].forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.arc(0,18,38-i*7,PI,0);g.stroke()})}else{const i=IM[w[1]],k=Math.min(74/i.width,60/i.height);g.drawImage(i,-i.width*k/2,-i.height*k/2,i.width*k,i.height*k)}g.restore()}
function bubD(b){const o=b.o,g=cx,x=clamp(sx(o),130,VW-130);if(sx(o)<-60||sx(o)>VW+60)return;const h=o.h*(o.on?rideK(o):o.sc),y=Math.max(140,o.y-o.z-h-(o.on?50:34));g.save();g.translate(x,y);const a=E.b(b.a)*clamp(b.l*5,0,1);g.scale(a,a);const F=Math.max(28,16/S);g.font='bold '+F+'px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Noto Sans CJK JP",sans-serif';const w=g.measureText(b.t).width+44,hh=F*.95;g.beginPath();const r=hh;g.moveTo(-w/2+r,-hh);g.lineTo(w/2-r,-hh);g.arc(w/2-r,0,r,-PI/2,PI/2);g.lineTo(14,hh);g.lineTo(0,hh+20);g.lineTo(-14,hh);g.lineTo(-w/2+r,hh);g.arc(-w/2+r,0,r,PI/2,PI*1.5);g.closePath();g.fillStyle='#fffdf6';g.fill();ln(g,'#ef8fb2',4);g.fillStyle='#7a2b4c';g.textAlign='center';g.textBaseline='middle';g.fillText(b.t,0,2);g.restore()}

/* ---------- 画面のボタン ---------- */
const img=n=>`<img src="${n==='fish'?FISH:IMGDATA[n]}" alt="">`;let FISH='';
// 選ぶ画面を別に開く形は、押せると気づかれなかった。だから5つともいつも見せて、1回押せば切り替わるようにしている
function bar(skip=-1,open){// open には、下の札に進みぐあいを出す目標の名前を渡す。選んでいる目標は、本人が押したときだけ変える
 if(open)trkId=open;const b=$('#bar');if(!b.children.length)GO.forEach(g=>{const e=document.createElement('button');e.innerHTML='<b>'+img(g.ic)+'</b>';e.setAttribute('aria-label',g.nm);e.onclick=()=>{if(lock>0)return;audioOn();lastTouch=T;SV.gt++;nudge=0;sfx('pop');releaseAll();guide(g);pulse(e)};b.append(e)});
 GO.forEach((g,i)=>{const e=b.children[i];e.className=(g.id===SV.goal?'sel':'')+(SV.done.includes(g.id)?' dn':'');e.style.setProperty('--p',Math.min(1,g.c()/g.n)*100+'%')});
 const g=goal(T<trkT||open?trkId:SV.goal)||GO[0],c=g.c(),dn=SV.done.includes(g.id);$('#trk').innerHTML='<em>'+g.nm+'</em><div>'+Array.from({length:g.n},(_,i)=>{const im=g.id==='gem'?GEMS[i][0]:g.ic,ok=g.id==='gem'?SV.jewel||SV.gems.includes(im):i<c;return`<span class="${ok&&i!==skip?'':'no'}">${img(im)}</span>`}).join('')+`<u></u><strong class="${dn?'':'no'}">${g.re==='?'?(dn?img('jFace'):'？'):img(g.re)}</strong></div>`;
 if(open){$('#trk').classList.add('on');trkT=T+4.2}
 $('#bJewel').classList.toggle('hid',!SV.jewel||by.jewel.hidden)}
let trkT=0,trkId='flower',nudge=0,gn=0;
function jewelCall(){if(lock>0)return;audioOn();lastTouch=T;const j=by.jewel;if(j.held||j.run)return;if(Math.abs(j.x-cam-VW/2)<VW*.4){j.tap(j);return}camTo=null;const d=j.x<cam?-1:1;j.x=clamp(cam+(d<0?-100:VW+100),60,WW-60);j.z=0;gallop(j,cam+VW/2,()=>{sfx('jewel');talk(j,'よんだ？')})}
// もくひょうの絵を押すと、次にすることの場所へ連れていく
function guide(g){const my=++gn,go=(o,f)=>{camTo=o.x-VW/2;after(.9,()=>{if(my!==gn||lock>0)return;f?f():glint(o);sfx('twinkle')})};SV.goal=g.id;save();bar(-1,g.id);say(g.nm);for(const m of[by.luna,by.jewel])if(m.run&&m.rider){if(g.id==='star')return;m.run.tx=m.x}
 if(SV.done.includes(g.id)){if(g.id==='gem')return jewelCall();if(g.id==='wish')return void Q.push({id:'again',f:party});if(g.id==='star'){if(SV.dress!==g.re)wear(g.re)}else return go(by.himari,()=>wear(g.re))}
 if(g.id==='gem')hintGem(GEMS.find(q=>!SV.gems.includes(q[0]))||GEMS[0]);else if(g.id==='wish'){const w=wishes()[0];w?go(by[w[0]],()=>{hop(by[w[0]]);after(1.6,()=>{if(my!==gn||lock>0)return;const t=by[w[3]];if(t.sky||Math.abs(sx(t)-VW/2)<VW/2)glint(t);else go(t)})}):go(by.house)}
 else if(g.id==='star')go(by.luna,()=>{by.luna.rider?gallop(by.luna):invite(by.luna)});else if(g.id==='hide')go(O.find(o=>o.hide&&!o.hidden)||by.bed2);else go(O.find(o=>o.fl!==undefined&&o.st<2)||by.fl0)}
const closeAll=()=>['#album','#set'].forEach(q=>$(q).classList.remove('on'));
function album(){releaseAll();sfx('pop');const g=$('#grid');g.innerHTML='';$('#ttl').textContent='みつけたもの';$('#cnt').textContent=SV.found.length+' / '+ST.length;ST.forEach(s=>{const e=document.createElement('button'),ok=SV.found.includes(s[0]);e.className='cell'+(ok?'':' no');e.innerHTML=img(s[2]);e.setAttribute('aria-label',ok?s[1]:'まだ ひみつ');e.onclick=()=>{if(ok){sfx('twinkle');say(s[1]);pulse(e);$('#cnt').textContent='';$('#ttl').textContent=s[1]}else{closeAll();const o=by[s[3]];if(!o)return;if(!o.sky)camTo=o.x-VW/2;else if(o.cl)camTo=clamp((o.x-VW/2)/o.p,0,WW-VW);after(.9,()=>{glint(o);sfx('twinkle')})}};g.append(e)});$('#album').classList.add('on');g.scrollTop=0}
function full(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(f)try{const r=f.call(d);r&&r.then&&r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
function setUI(){document.querySelectorAll('.t[data-k]').forEach(b=>{b.classList.toggle('on',SV[b.dataset.k]);b.textContent=({bgm:'おんがく',se:'こうかおん',voice:'よみあげ',soft:'ひかり'})[b.dataset.k]+(b.dataset.k==='soft'?(SV.soft?'：よわい':'：ふつう'):SV[b.dataset.k]?'：あり':'：なし')});$('#sReset').textContent='さいしょから あそぶ';$('#sReset').dataset.c='';$('#sJewel').style.display=SV.jewel?'none':'';const fs=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;$('#sFull').style.display=fs?'':'none';$('#sHome').style.display=!fs&&/^http/.test(location.protocol)?'block':'none'}
function ui(){[['#bAlbum','book'],['#bGear','gear'],['#bL','left'],['#bR','right'],['#bPlay','play']].forEach(q=>$(q[0]).innerHTML=img(q[1]));bar();$('#bJewel').innerHTML=img('jFace');$('#bJewel').onclick=jewelCall;GO.forEach(g=>goalCheck(g.id));
 $('#bAlbum').onclick=()=>{if(lock<=0){audioOn();album()}};
 const mv=d=>()=>{if(lock>0)return;audioOn();lastTouch=T;sfx('pop');camTo=clamp((camTo===null?cam:camTo)+d*VW*.62,0,WW-VW)};$('#bL').onclick=mv(-1);$('#bR').onclick=mv(1);
 // 設定は、こどもが間違えて開かないように長押しにしている
 let gt;const gb=$('#bGear');gb.onpointerdown=()=>{audioOn();sfx('pop');gb.style.transform='scale(.8) rotate(60deg)';gt=setTimeout(()=>{gb.style.transform='';if(lock<=0){setUI();$('#tip').classList.remove('on');$('#set').classList.add('on')}},800)};gb.onpointerup=()=>{const t=$('#tip');if(!$('#set').classList.contains('on')){t.classList.add('on');clearTimeout(t.tm);t.tm=setTimeout(()=>t.classList.remove('on'),1800)}clearTimeout(gt);gb.style.transform=''};gb.onpointerleave=gb.onpointercancel=()=>{clearTimeout(gt);gb.style.transform=''};
 document.querySelectorAll('.x').forEach(b=>b.onclick=()=>{closeAll();sfx('pop');lastTouch=T});
 document.querySelectorAll('.t[data-k]').forEach(b=>b.onclick=()=>{SV[b.dataset.k]=!SV[b.dataset.k];if(b.dataset.k==='voice'&&!SV.voice&&'speechSynthesis'in window)speechSynthesis.cancel();vol();save();setUI();sfx('pop')});
 $('#sFull').onclick=()=>{full();closeAll()};$('#sJewel').onclick=()=>{closeAll();callJewel()};
 $('#sReset').onclick=e=>{const b=e.target;if(b.dataset.c){const k={bgm:SV.bgm,se:SV.se,voice:SV.voice,soft:SV.soft,tut:0};SV=Object.assign({found:[],gems:[],jewel:false,fl:[0,0,0,0,0,0]},k);save();location.reload()}else{b.dataset.c=1;b.textContent='もういちど おすと、みつけたものが ぜんぶ きえます'}};
 $('#title').onclick=e=>{if(started||e.target.closest('a'))return;started=true;audioOn();lastTouch=T;if(!matchMedia('(display-mode: standalone)').matches&&/Android|iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>0)full();$('#title').classList.remove('on');$('#hud').classList.remove('hid');setTimeout(()=>{sfx('fan');by.himari.tap(by.himari);hop(by.luna)},120)}}
function logo(){const c=$('#logo'),g=c.getContext('2d'),ff='px "Hiragino Maru Gothic ProN","Kosugi Maru","BIZ UDPGothic","Noto Sans CJK JP",sans-serif';g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
 const im=(n,x,y,h,r=0)=>{const i=IM[n],w=h*i.width/i.height;g.save();g.translate(x,y);g.rotate(r);g.drawImage(i,-w/2,-h/2,w,h);g.restore()};
 const L=[['ユニコーンと',600,140,116],['まほうのおしろ',600,322,150]],col=[['#ff9cc4','#e63b84'],['#ffb06e','#ee6a3c'],['#ffd65a','#ee9a1e'],['#8fdc8a','#36a86a'],['#86d3f7','#3a83d8'],['#c0a4fb','#7a55d6'],['#f7a4e8','#c945b4']],ps=[];
 L.forEach(([t,x,y,f],li)=>{g.font='900 '+f+ff;const ch=[...t],w=ch.map(q=>g.measureText(q).width*.99),tot=w.reduce((a,b)=>a+b);let px=x-tot/2;ch.forEach((q,i)=>{ps.push({q,f,x:px+w[i]/2,y:y+Math.pow((i-(ch.length-1)/2)/ch.length*2,2)*26-8,r:(i-(ch.length-1)/2)*.028,c:col[(i+li*3)%7]});px+=w[i]})});
 const each=(fn)=>ps.forEach(p=>{g.save();g.translate(p.x,p.y);g.rotate(p.r);g.font='900 '+p.f+ff;fn(p);g.restore()});
 each(p=>{g.strokeStyle='#5b2a5533';g.lineWidth=44;g.strokeText(p.q,0,16)});each(p=>{g.strokeStyle='#fffaf0';g.lineWidth=42;g.strokeText(p.q,0,0)});
 for(let d=11;d>=0;d--)each(p=>{g.strokeStyle=d?'#6e2456':'#8f3270';g.lineWidth=15;g.strokeText(p.q,0,d)});
 // 文字の面は別に描いて、クレヨンの塗りあとを付けてから重ねる
 const[f2,k]=cvs(1200,460);k.textAlign='center';k.textBaseline='middle';k.lineJoin='round';ps.forEach(p=>{k.save();k.translate(p.x,p.y);k.rotate(p.r);k.font='900 '+p.f+ff;const q=k.createLinearGradient(0,-p.f*.45,0,p.f*.45);q.addColorStop(0,p.c[0]);q.addColorStop(1,p.c[1]);k.fillStyle=k.strokeStyle=q;k.lineWidth=3;k.strokeText(p.q,0,0);k.fillText(p.q,0,0);k.restore()});k.globalCompositeOperation='source-atop';k.lineCap='round';for(let i=0;i<1500;i++){const x=R(1200),y=R(460);k.globalAlpha=R(.12,.4);k.strokeStyle=i%3?'#fff':'#a0205f';if(!(i%3))k.globalAlpha*=.4;k.lineWidth=R(1.5,4);k.beginPath();k.moveTo(x,y);k.lineTo(x+22,y-14);k.stroke()}g.drawImage(f2,0,0);
 im('crown',600,34,62);im('star',196,128,84,-.3);im('heart',1010,118,78,.25);im('tul1',62,330,120,-.2);im('fl2',1142,336,110,.15);im('bflyP',1090,196,66,.3);im('bflyB',104,216,62,-.3)}
function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;const m=cam+VW/2;S=h/H;VW=w/S;DPR=Math.min(devicePixelRatio||1,1300/h,2.5);DPR=Math.max(DPR,1);cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);cx.imageSmoothingQuality='high';cam=clamp(m-VW/2,0,Math.max(0,WW-VW))}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,250));
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;try{if(!$('#album').classList.contains('on')&&!$('#set').classList.contains('on'))upd(dt);draw();bgm()}catch(e){console.error(e)}requestAnimationFrame(loop)}
(async()=>{await Promise.all(Object.keys(IMGDATA).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{IM[k]=i;r()};i.onerror=()=>{console.error('image '+k);r()};i.src=IMGDATA[k]})));
 {const[c,g]=cvs(200,140);g.translate(108,70);const s=150;g.fillStyle='#ff9f6b';g.beginPath();g.moveTo(-s*.3,0);g.lineTo(-s*.6,-s*.24);g.lineTo(-s*.56,s*.24);g.closePath();g.fill();ln(g,'#8a4a6a',5);g.beginPath();g.ellipse(0,0,s*.42,s*.27,0,0,7);g.fill();ln(g,'#8a4a6a',5);g.fillStyle='#4a2340';g.beginPath();g.arc(s*.22,-s*.05,s*.05,0,7);g.fill();IM.fish=c;FISH=c.toDataURL()}
 paint();build();size();cam=clamp(1650-VW/2,0,WW-VW);logo();ui();requestAnimationFrame(loop)})();
