/* ---------- エンディング ----------
   目標20個とエリアのドレスがそろうと始まる。その後の場面（飛び出す絵本）→ パレードと名前 → ロゴ。
   途中で閉じたら SV.end が付かないので、次に開いたときにはじめから見せる。
   庭やエリアの物（O）には触れず、別の絵として描く（終わったら、元の場所にそのまま戻れるように） */
let fin=null;
const endReady=()=>started&&!mp&&!SV.end&&allGoals().every(g=>SV.done.includes(g.id))&&Object.keys(SG).every(k=>SV.done.includes('area_'+k));
const FF='px "Hiragino Maru Gothic ProN","Kosugi Maru","BIZ UDPGothic","Noto Sans CJK JP",sans-serif';
const FPG=4.8,FROLL=36;
function finale(){if(mp||fin)return;releaseAll();closeAll();camTo=null;fin={m:'page',t:0,i:0,p:[],b:0,bt:0,c:null};$('#hud').classList.add('hid');$('#fin').className='on';sfx('big')}
function finSkip(){if(fin&&fin.m!=='last')finLast()}
function finLast(){fin.m='last';fin.t=0;fin.st=0;$('#fin').className='';SV.end=1;save()}
function finEnd(){if(!fin)return;fin=null;$('#fin').className='';$('#hud').classList.remove('hid');lock=.4;lastTouch=T;if(AC)bgmNext=AC.currentTime+.3;sfx('fan')}
const fpt=(x,y,k,c,vx=R(-120,120),vy=R(-320,-120),s=R(22,40))=>{if(fin&&fin.p.length<140)fin.p.push({x,y,k,c,vx,vy,s,l:1.6})};
function finTap(x,y){sfx('twinkle');for(let i=0;i<8;i++)fpt(x,y,pick(['star4','heart']),pick(CO))}

// メインの曲を、はもりと低い音を足してにぎやかにしたもの
function finBgm(){if(!AC||AC.state!=='running')return;const st=.23;if(fin.bt<AC.currentTime-.5)fin.bt=AC.currentTime+.1;
 while(fin.bt<AC.currentTime+.4){const at=fin.bt-AC.currentTime,i=fin.b%64,m=MEL[i],B=BAS[i>>2]/2;if(m!=='.'){nt(SC[m],at,.8,'sine',.55,0,bgG);nt(SC[m]*2,at,.35,'sine',.14,0,bgG);if(fin.b>=64)nt(SC[Math.max(0,m-2)]/2,at,.6,'triangle',.22,0,bgG)}
  if(i%2===0)nt(B*(i%4?1.5:1),at,.4,'triangle',.38,0,bgG);if(i%4===2)nt(B*4,at,.12,'sine',.14,0,bgG);fin.b++;fin.bt+=st}}

// 絵を1つ描く。x は中央、y は足もと、pop は飛び出す絵本の起き上がり（0〜1）
function fs(g,n,x,y,h,o={}){const i=typeof n==='string'?IM[n]:n,w=h*i.width/i.height,p=o.pop===undefined?1:E.el(clamp(o.pop,0,1));if(p<=.01)return;g.save();g.translate(x,y-(o.z||0));g.rotate(o.r||0);g.scale(o.f||1,p);g.drawImage(i,-w/2,-h,w,h);if(o.acc)drawAcc({acc:o.acc},g,o.an||n,w,-h,h);g.restore()}
const ft=(g,s,x,y,z,c='#7a2b4c',o='#fffaf0',lw=9)=>{g.font='bold '+z+FF;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(lw){g.strokeStyle=o;g.lineWidth=lw;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const hopz=(t,k,a=46)=>Math.abs(Math.sin(t*4+k))*a;
const hi=n=>tint(n,SV.dress);

// その後の場面。c は画面の中央、t はその見開きの時間、q(k) は k 番めに起き上がる物の進みぐあい
const FPS=[
 {id:'forest',s:'もりには まいにち ともだちが くるよ',f(g,c,t,q){const x=c-60+Math.sin(t*.7)*60;fs(g,hi('hRideUp'),x-44,560,150,{pop:q(1),z:Math.sin(t*3)*4});fs(g,'swan',x,612,175,{pop:q(1),f:-1,z:Math.sin(t*3)*4});fs(g,'deer',c-330,668,190,{pop:q(2)});fs(g,'chick',c-215,690,88,{pop:q(3),z:hopz(t,0,30)});fs(g,recol('mushR','#ffb3cf'),c+250,650,120,{pop:q(3)});fs(g,recol('mushR','#a9d8f7'),c+350,690,104,{pop:q(4)})}},
 {id:'room',s:'おしゃれの じかんは にぎやか',f(g,c,t,q){fs(g,'mirror',c-350,640,250,{pop:q(0)});fs(g,'tbox',c+350,680,170,{pop:q(1)});fs(g,'mimi',c-190,684,200,{pop:q(1),acc:'bowB',z:hopz(t,0,26)});fs(g,hi('hSit'),c,696,215,{pop:q(2)});fs(g,'nyaro',c+190,684,200,{pop:q(3),acc:'hatP',z:hopz(t,1.4,26)})}},
 {id:'kitchen',s:'ケーキは みんなで たべると おいしいね',f(g,c,t,q){for(let k=0;k<3;k++){const i=IM['ck'+k],w=i.width*.8,h=i.height*.8;g.save();g.translate(c,692);g.scale(1,E.el(clamp(q(k),0,1)));g.drawImage(i,-w/2,-h,w,h);g.restore()}['straw','grape','star','orange','cherry','heart','straw'].forEach((n,i)=>fs(g,n,c-138+i*46,632-Math.abs(i-3)*7,46,{pop:q(3)}));fs(g,'candle',c,348,72,{pop:q(4)});fs(g,'bear',c-310,690,215,{pop:q(2),z:hopz(t,0,14)});fs(g,'pepe',c+265,690,190,{pop:q(3),z:hopz(t,1,18)});fs(g,'chick',c+385,692,96,{pop:q(4),z:hopz(t,2,30)});if(Math.sin(t*9)>.86)fpt(c+R(-310,310),560,'heart',pick(CO),R(-60,60),-160)}},
 {id:'hall',s:'おんがくが なったら ダンスの はじまり',f(g,c,t,q){fs(g,'piano',c-330,600,250,{pop:q(0)});for(let i=0;i<6;i++)fs(g,'p'+i+((t*2.2+i*.5|0)%2?'ju':'st'),c-290+i*132,i%2?640:698,190,{pop:q(1+i*.5),z:hopz(t,i*.8,40),r:Math.sin(t*4+i)*.07});if(Math.random()<.05)fpt(c-330+R(-40,40),380,'note',pick(CO),R(-40,120),-190)}},
 {id:'tower',s:'ほしぞらは ずっと きらきら',f(g,c,t,q){fs(g,'jStand',c+190,694,300,{pop:q(1)});fs(g,'teles',c-250,660,230,{pop:q(0)});fs(g,hi('wave'),c-80,694,225,{pop:q(2)});fs(g,'orb',c+390,680,150,{pop:q(3)});if(Math.random()<.09)fpt(c+R(-420,420),R(110,330),'star4','#fff3a8',0,20,R(20,38))}}];
const FBG={};// 棚の板のない背景（エリアの BG には、何も載っていない棚が見えてしまう）
function finPage(g,i,t){const p=FPS[i],b=FBG[p.id]||(FBG[p.id]=p.id==='forest'?PAINT.forest():bgI(p.id)[0]),m=14,w=VW-m*2,h=H-m*2,k=Math.max(1,VW/SW);g.save();g.fillStyle='#fffaf0';g.fillRect(0,0,VW,H);g.beginPath();rbx(g,m,m,w,h,30);g.clip();g.drawImage(b,(VW-SW*k)/2,(H-H*k)/2,SW*k,H*k);
 const s=Math.min(1,VW/1000);g.save();g.translate(VW/2,H);g.scale(s,s);g.translate(-VW/2,-H);p.f(g,VW/2,t,n=>(t-.35-n*.22)/.9);g.restore();
 g.font='bold 34'+FF;const tw=Math.min(VW-60,g.measureText(p.s).width+70),a=clamp((t-.5)*3,0,1);g.globalAlpha=a;g.fillStyle='#fffaf0ee';g.beginPath();rbx(g,VW/2-tw/2,34,tw,66,33);g.fill();ln(g,'#f0a9c4',4);const z=Math.min(34,34*(VW-110)/(tw-70));ft(g,p.s,VW/2,68,z,'#7a2b4c','',0);g.restore();
 g.beginPath();rbx(g,m,m,w,h,30);ln(g,'#f0a9c4',5)}
const rbx=(g,x,y,w,h,r)=>{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};

// 名前の並びは、シリーズのスタッフロールにそろえる（題名→企画→作った人→登場→あそんだ記録→お礼）
function finCredits(){const n=SV.ax?SV.ax.length:0;return[['t','ユニコーンと まほうのおしろ'],['h','きかく・かんしゅう'],['p','naosugi'],['h','おはなし・プログラム・おんがく'],['p','Claude'],['h','え'],['p','naosugi ＋ えを かく AI'],['h','でてきた ともだち'],['p','ひまり　ルーナ'],['p','ほうせきの ユニコーン'],['p','ミミ　ニャロ　ペペ'],['p','くまさん　ひよこさん　しかさん'],['p','6にんの おひめさま'],['h','あなたの きろく'],['p','みつけたもの　'+SV.found.length+'こ'],['p','おめかし　'+n+'こ'],['p','ドレス　'+SV.dr.length+'ちゃく'],['e','あそんでくれて ありがとう']]}
const LINE=()=>[['luna',0],['jewel',300],...[0,1,2,3,4,5].map(i=>['p'+i,560+i*150]),['mimi',1480],['nyaro',1640],['pepe',1800],['bear',1970],['deer',2160],['chick',2300]];
function finSky(g,d,cam){// d: 0=夜 1=朝
 g.drawImage(skyC,-cam*.05,0,Math.max(1700,VW+240),H);if(d<1){g.globalAlpha=(1-d)*.93;const q=g.createLinearGradient(0,0,0,600);q.addColorStop(0,'#2f2f78');q.addColorStop(.6,'#6a55a8');q.addColorStop(1,'#f0a6c0');g.fillStyle=q;g.fillRect(0,0,VW,H);for(const s of stars){g.save();g.translate(s.x*VW,s.y);g.globalAlpha=(1-d)*(.6+.4*Math.sin(T*2+s.ph));g.fillStyle='#fff3a8';star4(g,s.s);g.fill();g.restore()}g.globalAlpha=1}
 const sy=560-E.o(clamp(d*1.1,0,1))*420;fs(g,'sun',VW*.86,sy+70,130);if(d<.7)fs(g,'moon',VW*.12,150-d*500+60,110);
 g.drawImage(hillC,-cam*.3,330);fs(g,'castle',VW*.5+260-cam*.22,520,390);g.drawImage(backC,-cam*.6,392);g.drawImage(gndC,-cam,440)}
const finShade=(g,d)=>{if(d<1){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=(1-d)*.75;const q=g.createLinearGradient(0,200,0,470);q.addColorStop(0,'#fff');q.addColorStop(1,'#7a76c8');g.fillStyle=q;g.fillRect(0,200,VW,H-200);g.restore()}};
function finRoll(g,t){const d=E.io(clamp((t-5)/20,0,1)),cam=260+t*34;finSky(g,d,cam);
 const L=LINE(),v=(VW+2300+160)/FROLL;for(const[id,o]of L){const x=-160+t*v-o;if(x<-260||x>VW+260)continue;const z=hopz(t*1.5,o*.01,22);
  if(id==='luna'){fs(g,'luna',x,694,235,{f:-1,z});fs(g,hi(Math.sin(T*2)>0?'hRideUp':'hRide'),x-44,692-z-86,160);if(Math.random()<.2)fpt(x-90,R(560,660),'star4',pick(CO),-60,-40)}
  else if(id==='jewel'){fs(g,['jRun2','jRun3'][(T*5|0)%2],x,694,255,{f:LEFT.test('jRun2')?-1:1,z})}
  else if(id[0]==='p'&&id.length===2)fs(g,id+((T*6|0)%2?'w1':'w2'),x,697,185,{z:z*.4});
  else fs(g,id,x,697,{mimi:185,nyaro:185,pepe:175,bear:205,deer:195,chick:92}[id],{z,r:Math.sin(T*6+o)*.05})}
 finShade(g,d);
 const C=fin.c||(fin.c=finCredits()),HH={t:120,h:78,p:52,e:140};let y=470-(t-1.2)*((C.reduce((a,c)=>a+HH[c[0]],0)+430)/(FROLL-2.4));g.save();for(const[k,s]of C){y+=HH[k];if(k==='e')y=Math.max(y,190);if(y<-50||y>470)continue;g.globalAlpha=clamp((470-y)/60,0,1)*clamp((y+20)/60,0,1);ft(g,s,VW/2,y,Math.min({t:46,h:26,p:36,e:44}[k],VW/s.length*.86),k==='h'?'#ffe08a':'#fff','#4a2a62',k==='h'?8:10)}g.restore()}
function finEndDraw(g,t){finSky(g,1,900);const a=t-.2;
 if(a>0){const n=Math.min(1,a/1.4);g.save();g.lineWidth=17;['#ff8d9d','#ffb87a','#ffe67e','#a5e592','#8fd4fb','#c4a5f7'].forEach((c,i)=>{g.strokeStyle=c;g.globalAlpha=.6;g.beginPath();g.arc(VW/2,600,VW*.42+60-i*16.5,PI,PI+PI*n);g.stroke()});g.restore()}
 const k=Math.min(1,VW/1040),S0=[...[0,1,2,3,4,5].map(i=>['p'+i+'ju',-385+i*154,606,150]),['luna',-325,672,235],['bear',-480,690,185],['pepe',-405,706,150],['nyaro',-235,698,170],['mimi',-140,706,170],['deer',470,690,180],['chick',400,706,86]];g.save();g.translate(VW/2,H);g.scale(k,k);g.translate(0,-H);
 S0.forEach(([n,x,y,h],i)=>fs(g,n,x,y,h,{z:hopz(t,i,n==='luna'?8:34),f:n==='luna'?-1:1}));fs(g,'jStand',300,694,255,{f:LEFT.test('jStand')?1:-1});fs(g,hi('hJump'),215,704,205,{z:hopz(t,1,60)});g.restore();
 // ロゴ：大きく薄く出してから、おすように縮める
 const L=$('#logo'),u=clamp((t-1)/.55,0,1),z=2.4-1.4*E.o(u)+(t>1.55?Math.max(0,.06-(t-1.55)*.12)*Math.sin((t-1.55)*22):0),w=Math.min(VW*.72,760),h=w*L.height/L.width;if(t>1){g.save();g.globalAlpha=u;g.translate(VW/2,190);g.scale(z,z);g.drawImage(L,-w/2,-h/2,w,h);g.restore()}
 if(t>2.4){g.save();g.globalAlpha=clamp((t-2.4)*2,0,1);ft(g,'まほうは まだまだ つづくよ',VW/2,392,Math.min(38,VW/16),'#7a2b4c');g.restore()}
 if(flash>0){g.globalAlpha=flash*(SV.soft?.15:.7);g.fillStyle='#fff';g.fillRect(0,0,VW,H);g.globalAlpha=1}}

function finStep(dt){T+=dt;const f=fin;f.t+=dt;flash=Math.max(0,flash-dt*1.1);finBgm();for(let i=f.p.length;i--;){const p=f.p[i];p.l-=dt;p.vy+=dt*(p.vy<0||p.k==='star4'?120:260);p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l<=0)f.p.splice(i,1)}
 if(f.m==='page'){if(f.t>=FPG){f.t=0;f.i++;if(f.i>=FPS.length){f.m='roll'}else sfx('whoosh')}}
 else if(f.m==='roll'){if(f.t>=FROLL)finLast()}
 else{if(!f.st&&f.t>1.5){f.st=1;flash=1;sfx('big');for(let i=0;i<36;i++)fpt(VW/2+R(-380,380),R(90,280),pick(['star4','heart','petal']),pick(CO))}if(f.st===1&&f.t>3.4){f.st=2;$('#fin').className='on go'}if(Math.random()<dt*5)fpt(R(0,VW),-20,'petal',pick(CO),R(-40,40),60,R(20,34))}}
function finDraw(){const g=cx,f=fin;g.setTransform(DPR*S,0,0,DPR*S,0,0);
 if(f.m==='page'){const u=clamp((f.t-(FPG-.7))/.7,0,1);if(u>0){// 左のとじ目を軸にめくる
   if(f.i+1<FPS.length)finPage(g,f.i+1,0);else finRoll(g,0);const e=E.io(u);g.save();g.scale(Math.max(.001,1-e),1);finPage(g,f.i,f.t);g.fillStyle='rgba(80,40,70,'+e*.35+')';g.fillRect(0,0,VW,H);g.restore()}else finPage(g,f.i,f.t)}
 else if(f.m==='roll')finRoll(g,f.t);else finEndDraw(g,f.t);
 for(const p of f.p){g.globalAlpha=clamp(p.l,0,1);dP({...p,x:p.x+cam,life:p.l,max:1.6,t:0});g.globalAlpha=1}}
