/* ---------- エリア（にわ以外の5つ） ----------
 それぞれ「中心の遊び」を1つ決めて、庭の焼き直しにしない。
 物を取り合わないよう、飾り・ぼうし・薬などは使っても棚に残る（なくならない） */
const SEQ=['garden','forest','room','kitchen','hall','tower'];
const SN={garden:['おしろのにわ','tul1'],forest:['もりと みずうみ','deer'],room:['おひめさまの おへや','bed'],kitchen:['おかしの キッチン','cakeB'],hall:['ぶとうかいの ホール','piano'],tower:['まほうの とう','orb']};
const WITH={forest:['pepe','bear','chick'],room:['mimi','chick'],kitchen:['nyaro','bear'],hall:['mimi','nyaro','pepe','bear','chick'],tower:['nyaro','pepe']};
const SO={},BG={},GH={};let wp=null,slowT=0,song=null,lights=0;
const SW=1760;

function toss(im,x0,y0,x1,y1,s,cb,t=.62){const g=1900;pt({x:x0,y:y0,vx:(x1-x0)/t,vy:(y1-y0-.5*g*t*t)/t,g,life:t,s,k:'img',img:im,vr:R(-5,5)});after(t,()=>cb&&cb())}
const people=()=>O.filter(o=>o.ch&&!o.hidden);
// みんなで遊ぶ間は、物を押しても ほかの子のお姫様を歩かせない
const free=o=>!mp||o.pr===undefined;
const nearest=(x,f=()=>true)=>people().filter(o=>!o.held&&!o.on&&f(o)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
const main=o=>o.id==='himari'||o.pr!==undefined;
const jump=(o,k)=>{sq(o,.15);if(k)sfx(k)};
// 棚の物：押すと飛んでいき、動かすと好きな所に置ける。使っても元の場所に戻る
function item(id,im,x,y,h,use,at){return ob(id,im,x,y,h,{drag:1,tool:1,hx:x,hy:y,pad:16,tap(o){sfx('pop');sq(o,.25);const[tx,ty]=at(o);toss(im,x,y-h/2,tx,ty,h*.95,()=>use(o,tx,ty,0))},it(o){const px=o.x,py=o.y-o.z-h/2;o.held=0;o.dropped=0;o.x=x;o.y=y;o.z=0;o.vz=0;o.rot=0;o.sc=.1;tw(o,{sc:1},.4,'b');use(o,px,py,1)}})}

/* おめかし：だれの頭にも のせられる */
const HEAD={hRide:[.55,.13,.5],hRideUp:[.55,.13,.5],hJump:[.52,.12,.46],hSit:[.55,.12,.48],luna:[.4,.12,.4],lunaBlink:[.42,.12,.4],jStand:[.42,.1,.36],jBlink:[.42,.1,.36],mimi:[.5,.36,.62],swan:[.25,.08,.3],deer:[.62,.2,.45]};
function wearAcc(o,im){o.acc=im;if(!mp&&o.ch){SV.acc=SV.acc||{};SV.acc[o.id]=im;save()}sq(o,.2);hop(o,360);sfx('fan');heart(o);burst(o.x,o.y-o.z-o.h,10,'star4',28,240);find('acc',o.x,o.y-o.h);if(stage==='room')prog('r1',o.x,o.y-o.z-o.h,o.id)}
function drawAcc(o,g,nm,w,top,h){const a=HEAD[nm]||(o.mount?null:[.5,.1,.62]);if(!a)return;const i=IM[o.acc];if(!i)return;const k=Math.min(w*a[2]/i.width,w*a[2]*.95/i.height);g.drawImage(i,(a[0]-.5)*w-i.width*k/2,top+a[1]*h-i.height*k*.8,i.width*k,i.height*k)}

const CK={t:[],c:0,eat:0,done:0},CC=['#ffb9d2','#fff6f8','#c9a5ff','#a8e6ff','#a06a4c'],CAKEN=18;
const tiers=()=>1+(CK.t.length>=6)+(CK.t.length>=12);
function cakeAdd(o,x,y){const c=by.bigcake;if(CK.done)return;if(Math.abs(x-c.x)>260||y<240){sfx('pop');return}const n=CK.t.length,tr=n<6?0:n<12?R()<.75?1:0:R()<.7?2:1,W=[180,128,78][tr];if(on('k1')&&o.img===ORD[ac('k1')%6]){sfx('fan');hop(by.nyaro,460);heart(by.nyaro);prog('k1',x,y)}CK.t.push({im:o.img,tr,u:clamp((x-c.x)/W,-.88,.88),v:R(-.1,.55)});sq(c,.08);bell(SC[n%9],0,.25);burst(x,y,6,'crumb',12,160);if(tiers()>1+(n>=6)+(n>=12)){sfx('big');sq(c,.3);burst(c.x,430,20,['star4','heart'],34,380)}
 if(CK.t.length>=CAKEN){CK.done=1;CK.eat=0;people().forEach(p=>{if(!p.on&&!p.held&&free(p)&&Math.abs(p.x-c.x)<250&&p.y>630)walk(p,c.x+(p.x<c.x?-300:300),p.y)});sfx('big');flash=.4;find('bake',c.x,400);for(let i=0;i<24;i++)after(i*.05,()=>pt({x:c.x+R(-360,360),y:-10,vy:R(150,260),g:40,life:3,s:36,vr:R(-3,3),k:pick(['heart','star4','petal']),c:pick(CO)}));people().forEach((p,i)=>after(.2+i*.1,()=>{hop(p,480);heart(p)}));talk(nearest(c.x)||by.himari,'かんせーい！')}}
function cakeEat(c){CK.eat++;prog('k3',c.x,480);sfx('munch');burst(c.x+R(-120,120),R(430,640),14,'crumb',16,260,{c:pick(['#ffe2b0','#ffb9d2','#fff'])});people().filter(p=>!p.on&&!p.held).slice(0,5).forEach((p,i)=>{if(CK.eat===1&&free(p))walk(p,c.x+[-265,265,-360,360,-440][i],i>1?640:704);else hop(p,260);after(.3,()=>sfx('munch'))});if(CK.eat>=5){CK.t=[];CK.done=0;CK.c=(CK.c+1)%CC.length;c.sc=.2;tw(c,{sc:1},.8,'b',.3);sfx('fan');people().forEach(heart)}}
// ケーキの絵は3段が同じ大きさの画像（ck0〜2）。下から順に重ねる
const CW=[172,140,102],CY=[74,174,270],CKS=.8;
function cakeDraw(o,g,x){g.save();g.translate(x,o.y);g.scale(o.sx*o.sc,o.sy*o.sc);g.fillStyle='#fff';g.strokeStyle='#d79ab0';g.lineWidth=5;g.beginPath();g.ellipse(0,-10,240,30,0,0,7);g.fill();g.stroke();const N=tiers(),cut=CK.done?CK.eat*.16:0,q=1-cut;
 for(let k=0;k<N;k++){const i=recol('ck'+k,CC[CK.c],1),w=i.width*CKS,h=i.height*CKS,W=CW[k]+16;g.save();g.beginPath();g.rect(-W,-h-20,W*2*q,h+30);g.clip();g.drawImage(i,-w/2,-h-6,w,h);g.restore();if(cut){const c=-W+W*2*q,b=[-6,-114,-222][k];g.fillStyle='#ffe9b8';g.beginPath();g.rect(c-3,b-122,14,118);g.fill();ln(g,'#c9446c',4)}}
 for(const t of CK.t){const w=CW[t.tr]*.94,px=t.u*w;if((px+w)/(w*2)>1-cut)continue;const top=t.v<.12&&(t.tr===N-1||Math.abs(t.u)>[.86,.8,0][t.tr]),i=IM[t.im],s=60/Math.max(i.width,i.height),y=-CY[t.tr]+(top?-86:t.v*44-34)+(1-t.u*t.u)*12;g.drawImage(i,px-i.width*s/2,y,i.width*s,i.height*s)}
 if(CK.done&&!CK.eat){const i=IM.candle,s=.62*110/i.height;for(const d of[-34,34])g.drawImage(i,d-i.width*s/2,-378,i.width*s,i.height*s)}g.restore()}

/* まほうの くすり：2つ入れると、組み合わせで ちがうことが起きる */
const PT={potR:'#ff6f9f',potB:'#58b6ff',potP:'#b27bf0',flask:'#ffcf4a'},MX=[];let potC='#8fe3a8',potT=0;
function potAdd(o,x){const c=by.pot;if(Math.abs(x-c.x)>230){sfx('pop');return}MX.push(o.img);potC=PT[o.img];potT=1.2;sfx('splash');sq(c,.2);burst(c.x,470,14,'drop',20,380,{c:potC});if(MX.length<2)return;const k=MX.splice(0).sort().join('+');lockMix(k)}
function lockMix(k){const c=by.pot,L=people();sfx('whoosh');for(let i=0;i<26;i++)after(i*.03,()=>pt({x:c.x+R(-90,90),y:470,vy:R(-420,-160),vx:R(-60,60),life:1.3,s:R(30,60),k:pick(['puff','star4']),c:pick([potC,'#fff'])}));find('potion',c.x,440);prog('t1',c.x,440,k);
 after(.75,()=>{const f={'potB+potR':()=>{sfx('boing');L.forEach(o=>{tw(o,{sc:1.45},.8,'el');tw(o,{sc:1},.6,'b',5)})},'potB+potP':()=>{nt(1300,0,.3,'sine',.3,2000);L.forEach(o=>{tw(o,{sc:.45},.7,'el');tw(o,{sc:1},.6,'b',5)})},'potP+potR':()=>{sfx('wind');L.forEach(o=>{if(!o.on&&!o.held)o.float=5})},'potR+potR':()=>{for(let i=0;i<24;i++)after(i*.05,()=>pt({x:c.x+R(-500,500),y:-20,vy:R(120,240),g:80,life:3,s:R(34,66),k:'heart',c:pick(['#ff86b3','#ffb3cf','#ff5f9a'])}))},'potB+potB':()=>{for(let i=0;i<16;i++)after(i*.08,()=>soap(c.x+R(-420,420),R(420,600)))},'potP+potP':()=>{L.forEach(o=>{o.hue=1;o.hueT=6})},'flask+flask':()=>fireworks({x:c.x}),'flask+potR':()=>L.forEach(o=>after(R(.6),()=>{if(!o.on)wearAcc(o,pick(['hatB','hatP','tiara','bowB','cakeB']))})),'flask+potB':()=>{for(let i=0;i<16;i++)after(i*.07,()=>pt({x:c.x+R(-460,460),y:-30,g:650,life:4,s:62,k:'fruit',img:pick(['cakeA','cakeB','cakeC','cookie','straw','cherry']),gy:R(590,700),vr:R(-2,2)}))},'flask+potP':()=>{for(let i=0;i<9;i++)fly(c.x+R(-60,60),440);rainbowTo=8}}[k];f&&f();L.forEach(o=>hop(o,340));sfx('fan')})}

const SHP=[[[-70,-10],[-40,-62],[0,-34],[40,-62],[70,-10],[0,66],[-70,-10]],[[-60,50],[-66,-60],[-28,-26],[28,-26],[66,-60],[60,50],[0,78],[-60,50]],[[-80,0],[-20,-42],[40,0],[80,-38],[80,38],[40,0],[-20,42],[-80,0]],[[-76,46],[-80,-40],[-36,0],[0,-62],[36,0],[80,-40],[76,46],[-76,46]]];let con=null,conN=0;

/* 床のピアノ */
const KN=8,KW=112,KX=SW/2-KN*KW/2,KC=['#ff8fb0','#ffb06e','#ffe06a','#a3e08a','#86dcd8','#8fbdff','#b79bff','#ff9fe0'],KL=Array(KN).fill(0),KF=[523,587,659,698,784,880,988,1047];
const keyAt=x=>{const i=Math.floor((x-KX)/KW);return i>=0&&i<KN?i:-1};
function key(i){if(i<0)return;if(on('h1')&&!song&&i===tgt('h1')){burst(KX+(i+.5)*KW,600,12,'star4',30,300,{c:KC[i]});prog('h1',KX+(i+.5)*KW,600)}KL[i]=1;nt(KF[i]/2,0,1.1,'triangle',.35);bell(KF[i],0,.22);pt({x:KX+(i+.5)*KW,y:600,vy:-130,vx:R(-20,20),life:1.3,s:42,k:'note',c:KC[i]});find('keys',KX+(i+.5)*KW,600)}
// このゲーム用に作った短い曲
const SONGS=['0 2 4 2 5 4 2 . 1 3 5 3 6 5 3 . 7 6 5 4 3 2 1 . 0 . 4 . 0 . . .','4 4 5 4 2 . 0 . 1 1 2 1 4 . . . 4 4 5 4 7 . 5 . 4 2 1 2 0 . . .','0 . 0 4 . 4 2 . 3 . 3 6 . 6 5 . 7 5 4 . 5 3 2 . 1 2 3 4 0 . 0 .'];let sgN=0;
function playSong(){if(song)return;const s=SONGS[sgN++%3].split(' ');song={s,i:0,t:.5};lights=9;find('dance',by.piano.x,450);people().forEach(o=>{if(free(o)&&!o.held&&!o.on&&!o.mount)walk(o,clamp(o.x,300,SW-300),R(575,600))})}

function stageBuild(){
 for(const o of O)GH[o.id]=[o.x,o.y];
 bs='forest';
 ob('ftree','tree',190,575,480,{tap(o){o.n++;wob(o,.05);ns(0,.4,3000,.25);for(let i=0;i<8;i++)pt({x:o.x+R(-150,150),y:R(170,330),vx:R(-40,40),vy:60,g:60,life:2,s:26,vr:3,k:'leaf',c:pick(['#7ccf6b','#a8dc66','#ffb86a'])});if(o.n%2)for(let i=0;i<3;i++)after(i*.15,()=>pt({x:o.x+R(-60,60),y:250,vx:R(180,330),vy:R(-130,-40),life:3,s:80,k:'bird'}));else fruits(o)}});
 ob('ftrees','trees',1640,430,400,{w:260,deco:1,draw(){},tap(o){wob(o,.05);sfx('pop');for(let i=0;i<4;i++)fly(o.x+R(-80,80),R(300,430))}});
 ob('fall','fall',880,440,290,{w:250,deco:1,draw(){},tap(o,x,y){sfx('splash');for(let i=0;i<16;i++)pt({x:o.x+R(-80,80),y:R(330,440),vx:R(-160,160),vy:R(-360,-120),g:900,life:.9,s:20,k:'drop',c:pick(['#8bd6ff','#fff'])});rainbowTo=7;sfx('jewel')}});
 ob('lake','pond',900,712,150,{w:760,flat:1,pad:-16,draw(){},tap(o,x,y){o.n++;sfx('splash');ripple(x,y);o.n%2?fish(o):soap(x,y-20)}});
 ob('berry','bed2',1585,628,150,{tap(o){sq(o,.15);sfx('pop');const a=[by.deer,by.bear,by.swan].filter(q=>q&&!q.hidden&&!q.held&&O.includes(q)).sort((p,q)=>p.fed-q.fed||0);const t=a.sort((p,q)=>(p.ft2||0)-(q.ft2||0))[0]||by.deer;t.ft2=T;toss(pick(['straw','grape','cherry','orange']),o.x,o.y-90,t.x,t.y-t.h*.6,60,()=>feed(t),.8)}});
 ob('deer','deer',560,640,185,{drag:1,wt:3,tap(o){o.n++;sfx('luna');if(o.n%2){hop(o,520);heart(o)}else{o.dir*=-1;tw(o,{x:clamp(o.x+o.dir*260,120,SW-120)},.9,'io');for(let i=0;i<3;i++)after(i*.3,()=>hop(o,300))}}});
 ob('swan','swan',830,592,150,{mount:1,tap(o){if(o.cr)return hop(o,300);const h=nearest(o.x,q=>!q.mount&&q.id!=='bear'&&free(q));if(h){walk(h,o.x,o.y-8,()=>board(h,o));if(Math.abs(h.x-o.x)>900)h.x=o.x-700}else cruise(o)}});
 for(let i=0;i<5;i++)ob('mush'+i,'bed1',1090+i*92,i%2?652:708,[118,106,96,88,80][i],{w:92,mi:i,draw:mushDraw,tap(o){jump(o);o.sy=.6;tw(o,{sy:1},.6,'el');bell(SC[i],0,.4);pt({x:o.x,y:o.y-o.h,vy:-110,life:1.3,s:42,k:'note',c:CO[i]});if(on('f2')&&i===tgt('f2')){sfx('twinkle');prog('f2',o.x,o.y-o.h)}by.ms=(by.ms||0)|1<<i;if(by.ms===31)find('mush',o.x,o.y-o.h)}});
 ob('flamp','lamp',1705,640,300,{tap(o){sq(o,.06);nightTo=nightTo<.5?1:0;sfx('twinkle')}});
 // 左右の端は矢印のボタンが重なるので、床の物は端から150以上はなす
 bs='room';
 ob('canopy','canopy',1330,600,380,{tap(o){sq(o,.08);sfx('boing');const L=people().filter(q=>free(q)&&!q.held&&!q.on&&Math.abs(q.x-o.x)<420);(L.length?L.slice(0,2):[nearest(o.x,free)]).forEach(q=>q&&walk(q,o.x+R(-60,60),625,()=>bedJump(q)))}});
 ['hatB','bowB','tiara','cakeB','hatP','bowV'].forEach((k,i)=>item('a'+k,k,500+i*104,330,74,(o,x,y,dr)=>{const t=people().concat(by.deer&&O.includes(by.deer)?[by.deer]:[]).filter(q=>!q.held&&Math.abs(q.x-x)<120&&y<q.y&&y>q.y-q.z-q.h-120).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];t?wearAcc(t,k):sfx('pop')},o=>{const t=nearest(cam+VW/2,main)||nearest(cam+VW/2);return t?[t.x,t.y-t.h]:[o.x,600]}));
 ob('ward','ward',165,610,290,{tap(o){sq(o,.08);if(!mp)return closet();sfx('fan');people().forEach((q,i)=>after(i*.12,()=>{if(!q.held)wearAcc(q,pick(['hatB','bowB','tiara','hatP','bowV','cakeB']))}))}});
 ob('mirrorB','mirrorB',385,590,290,{tap(o){sq(o,.06);sfx('twinkle');burst(o.x,o.y-160,12);const L=people().filter(q=>q.acc);L.forEach((q,i)=>after(i*.1,()=>{pt({x:q.x,y:q.y-q.z-q.h,vx:R(-120,120),vy:-520,g:900,life:1.3,s:70,k:'img',img:q.acc,vr:4});q.acc=null;if(!mp&&SV.acc)delete SV.acc[q.id];hop(q,260);sfx('pop')}));save()}});
 ob('rcandle','candle',1080,560,150,{tap(o){sq(o,.12);nightTo=nightTo<.5?1:0;sfx('twinkle');o.lit=nightTo?999:0}});
 ['gift','gift2'].forEach((k,i)=>ob('r'+k,i?k:'tbox',i?1600:738,i?690:706,i?130:182,{tap(o){o.n++;sq(o,.35);sfx('fan');for(let j=0;j<8;j++)pt({x:o.x,y:o.y-90,vx:R(-260,260),vy:R(-820,-480),g:1000,life:1.7,s:64,vr:R(-4,4),k:'img',img:pick(['teddy','ball','bflyP','bflyB','cookie','star','heart','bowB','cup'])});find('gift',o.x,o.y-90)}}));
 ob('sbook','sbook',985,706,92,{tap(o){o.n++;sq(o,.2);sfx('wind');const L=[['castle','jWing2','bflyP'],['bird','fl1','tul1'],['carriage','heart','star']][o.n%3];L.forEach((im,i)=>after(i*.35,()=>{pt({x:o.x+(i-1)*150,y:o.y-120,vy:-105,vx:(i-1)*20,life:2.6,s:170,k:'img',img:im});burst(o.x+(i-1)*150,o.y-150,6,'star4',24,180);sfx('twinkle')}))}});
 ob('rhorse','horse',1455,704,190,{drag:1,tap(o){o.rock=2.4;sfx('luna')}});
 ob('rpot','potfl',1190,690,120,{tap(o){tw(o,{sc:1.5},.5,'el');tw(o,{sc:1},.4,'o',1.4);sfx('twinkle');burst(o.x,o.y-110,10,'flower',32,280);fly(o.x,o.y-120)}});
 bs='kitchen';
 ob('bigcake','cakeB',880,700,330,{w:380,draw:cakeDraw,tap(o){if(CK.done)return cakeEat(o);o.n++;sq(o,.1);sfx('pop');burst(o.x,430,6,'puff',30,160,{c:'#fff'})}});
 ['straw','cherry','orange','grape','cookie','star','heart','cakeA'].forEach((k,i)=>item('k'+k,k,518+i*104,322,72,cakeAdd,()=>[by.bigcake.x+R(-150,150),R(430,600)]));
 ob('oven','oven',190,620,290,{tap(o){if(o.bk>T)return;o.bk=T+2.6;o.glow=2;ns(0,1.2,500,.12);wob(o,.03);after(.9,()=>wob(o,-.03));after(1.7,()=>{bell(1568,0,.4);bell(1568,.18,.4);sq(o,.2);for(let i=0;i<7;i++)after(i*.09,()=>{pt({x:o.x,y:o.y-130,vx:R(80,420),vy:R(-700,-420),g:1100,life:5,s:66,k:'fruit',img:pick(['cookie','cakeA','cakeB','cakeC']),gy:R(600,705),vr:R(-3,3)});sfx('pop')});find('oven',o.x,480)})}});
 ob('bowl','bowl',470,700,130,{tap(o){o.n++;wob(o,.25);ns(0,.35,900,.25);CK.c=(CK.c+1)%CC.length;for(let i=0;i<10;i++)pt({x:o.x+R(-40,40),y:o.y-100,vx:R(-160,160),vy:R(-420,-180),g:900,life:.9,s:24,k:'crumb',c:CC[CK.c]});if(O.includes(by.bigcake))sq(by.bigcake,.1)}});
 // 壁にかかった棚。なべ・へら・おたま・ミトンで、ちがう音が鳴る
 ob('rack','rack',1548,392,232,{tap(o,x){wob(o,.04);const u=(x-o.x)/wOf(o)+.5,i=u<.41?0:u<.57?1:u<.73?2:3;[0,2,4,7].forEach((q,j)=>j===i&&bell(SC[q]*.75,0,.45));nt(SC[i]*2,0,.2,'square',.05);burst(x,o.y-70,6,'note',34,200)}});
 ob('cab','cab',1560,640,248,{tap(o){o.n++;sq(o,.08);sfx('pop');const k=pick(['chick','mimi','bird','teddy']);pt({x:o.x-20,y:o.y-150,vy:-260,g:260,life:1.7,s:110,k:'img',img:k});sfx(k==='mimi'?'mimi':'chick')}});
 ob('teapot','teapot',1240,704,110,{tap(o){wob(o,-.4);sfx('drop');for(let i=0;i<9;i++)after(i*.1,()=>pt({x:o.x-60,y:o.y-100,vy:-80,vx:R(-30,10),life:1.7,s:R(26,46),k:i%3?'puff':'heart',c:i%3?'#fff':'#ff9fc2'}));people().slice(0,3).forEach(q=>after(.7,()=>{hop(q,240);heart(q)}))}});
 bs='hall';
 ob('keys','pond',SW/2,718,118,{w:KN*KW,flat:1,pad:4,draw(){},down(o,x,p){const i=keyAt(x);if(i>=0&&p.ki!==i){p.ki=i;key(i)}},tap(){}});
 ob('piano','piano',235,598,285,{tap(o){sq(o,.06);playSong()}});
 // 真ん中だと、上の目標の札に隠れる
 ob('chand','chan',1235,285,270,{w:300,draw:chDraw,tap(o){lights=lights>0?0:9;wob(o,.12);sfx('jewel');burst(o.x,190,20,'star4',34,360);find('lights',o.x,200)}});
 [[430,'a'],[1330,'b']].forEach(q=>ob('hc'+q[1],'candle',q[0],520,170,{tap(o){sq(o,.12);o.glow=3;bell(pick(SC),0,.3);burst(o.x,o.y-150,8,'star4',26,220)}}));
 ob('hbouq','bouq',1450,600,170,{tap(o){sq(o,.2);sfx('twinkle');if(!P.some(p=>p.k==='fruit'))for(let i=0;i<4;i++)pt({x:cam+VW*(.2+i*.2)+R(-30,30),y:-40-i*60,vy:90,g:12,life:11,s:92,k:'fruit',img:pick(['rose','fl2','tul3']),gy:R(600,690),r:0,vr:R(-1,1)});for(let i=0;i<24;i++)after(i*.05,()=>pt({x:o.x+R(-620,120),y:-10,vy:R(110,190),vx:R(-30,30),g:20,life:3.6,s:34,vr:R(-3,3),k:'petal',c:pick(['#ff9fc2','#ffd0e0','#fff'])}))}});
 ob('hgift','gift',1590,680,140,{tap(o){by.rgift.tap(o)}});
 bs='tower';
 ob('pot','flask',880,694,250,{w:330,draw:potDraw,tap(o){sq(o,.1);sfx('splash');burst(o.x,480,8,'drop',18,260,{c:potC});soap(o.x+R(-60,60),460)}});
 ['potR','potB','potP','flask'].forEach((k,i)=>item('t'+k,k,700+i*120,326,104,(o,x)=>potAdd(o,x),()=>[by.pot.x,470]));
 ob('teles','teles',1230,650,260,{tap(o){sq(o,.08);conN++;con={s:SHP[conN%4],t:0,n:0};sfx('wind');find("const",1475,290);prog("t2",1475,290,conN%4)}});
 ob('orb','orb',560,650,170,{tap(o){sq(o,.12);sfx('jewel');o.glow=2;o.face=pick(['f1','mimi','nyaro','bear','deer','castle','luna','swan','pepe']);o.ft=3}});
 ob('bookc','bookc',150,590,280,{tap(o){sq(o,.05);sfx('wind');for(let i=0;i<5;i++)after(i*.15,()=>pt({x:o.x+R(-40,60),y:R(330,480),vx:R(120,330),vy:R(-160,40),life:2.4,s:84,k:'img',img:pick(['spell','sbook','book']),vr:R(-1.5,1.5)}))}});
 ob('tshelf','shelf',370,590,270,{tap(o){sq(o,.06);[0,2,4,5].forEach((q,i)=>bell(SC[q],i*.09,.25));burst(o.x,o.y-150,12,['star4','puff'],30,260)}});
 ob('hour','hour',1575,690,190,{tap(o){o.rot=0;tw(o,{rot:PI*2},1.2,'io',0,()=>o.rot=0);slowT=3.4;nt(900,0,1.6,'sine',.25,180);find('slow',o.x,o.y-120);burst(o.x,o.y-100,14,'star4',34,300);people().forEach(q=>hop(q,700))}});
 ob('spell','spell',1420,704,120,{tap(o){sq(o,.25);sfx('big');burst(o.x,o.y-80,20,['star4','heart'],36,420);people().forEach((q,i)=>after(i*.15,()=>{if(!q.held&&!q.on){q.mcd=0;magic(q)}}))}});
 for(const s of SEQ)SO[s]=O.filter(o=>o.stg===s&&!o.ch);
 if(SV.acc)for(const k in SV.acc)if(by[k])by[k].acc=SV.acc[k];
 setO('garden')}
function setO(s){const w=s==='garden'?['mimi','nyaro','pepe','bear','chick','teddy']:WITH[s];O.length=0;O.push(...SO[s]);for(const k of['himari','luna','jewel',...w])if(!O.includes(by[k]))O.push(by[k]);if(mp)mp.pl.forEach(p=>O.push(p.o,by['un'+p.i]))}

function feed(t){sfx('munch');sq(t,.2);after(.25,()=>{hop(t,380);heart(t);heart(t);sfx(t.id==='bear'?'bear':'luna')});find('feed',t.x,t.y-t.h);prog('f1',t.x,t.y-t.h)}
function bedJump(q){q.bn=4;q.vz=760;q.z=60;sfx('boing');find('bounce',q.x,q.y-250)}
function board(h,s){if(s.rider||h.held)return;h.on=s;s.rider=h;h.wk=null;heart(h);cruise(s);find('swan2',s.x,s.y-160)}
function cruise(s){s.cr={t:0,d:s.x<900?1:-1};sfx('luna')}
const SL={forest(o){const w=by.swan;if(Math.abs(o.x-w.x)<100&&Math.abs(o.y-w.y)<60&&!o.mount&&o.ch&&!w.rider){board(o,w);return true}if(o.id!=='deer'&&Math.hypot((o.x-880)/680,(o.y-500)/120)<1){sfx('splash');ripple(o.x,o.y);o.mount?hop(o,500):(o.bub=5);return true}for(let i=0;i<5;i++){const m=by['mush'+i];if(Math.abs(m.x-o.x)<60&&Math.abs(m.y-o.y)<70){m.tap(m);o.vz=980;o.z=20;o.dropped=1;o.x+=R(-90,90);return true}}},
 room(o){if(Math.abs(o.x-by.canopy.x)<150&&!o.mount&&o.ch){if(o.bn===undefined||o.bn<=0)o.bn=4;return bedStep(o)}},kitchen(o){if(Math.abs(o.x-880)<190&&o.ch&&!o.mount&&CK.done){cakeEat(by.bigcake)}},
 tower(o){if(Math.abs(o.x-880)<120&&o.ch&&!o.mount){sfx('splash');burst(o.x,470,20,'drop',22,420,{c:potC});o.vz=1050;o.z=80;o.hue=1;o.hueT=5;spin(o);potT=1;return true}}};
function bedStep(o){if(--o.bn>0){sq(by.canopy,.08);sfx('boing');o.vz=560+o.bn*110;o.z=30;o.dropped=1;if(o.bn%2)spin(o);after(.28,()=>{if(stage==='room'&&!SV.done.includes('r2')&&ac('r2')<6){bell(SC[ac('r2')+2],0,.35);burst(o.x,160,12,'star4',30,300);prog('r2',by.canopy.x,160)}});return true}o.bn=0}

function stStep(dt){if(slowT>0)slowT-=dt/.3;lights=Math.max(0,lights-dt);potT=Math.max(0,potT-dt);
 if(stage==='forest'){const s=by.swan;if(s.cr){const c=s.cr;c.t+=dt;s.dir=c.d;s.x+=c.d*dt*170;if(s.x>1050&&c.d>0||s.x<490&&c.d<0)c.d*=-1;if(R()<dt*8)pt({x:s.x-c.d*60,y:s.y-6,life:.8,s:34,k:'ring'});s.rot=Math.sin(c.t*3)*.05;if(c.t>7){const h=s.rider;s.cr=null;s.rot=0;if(h){unmount(h);h.x=s.x<900?500:1290;h.y=690;h.z=80;hop(h);h.vz=200}}}else s.z=Math.sin(T*1.6)*4+4;const d=by.deer;if(!d.held&&(d.wt-=dt)<0){d.wt=R(5,10);d.dir=pick([1,-1]);tw(d,{x:clamp(d.x+d.dir*R(60,140),130,SW-130)},.8,'io');hop(d,260)}}
 if(stage==='room')for(const o of people())if(o.bn>0&&o.z<=0&&!o.vz&&!o.held)bedStep(o);
 if(stage==='hall'){for(let i=0;i<KN;i++)KL[i]=Math.max(0,KL[i]-dt*2.4);if(song){song.t-=dt;if(song.t<=0){if(song.i>=song.s.length){song=null;sfx('fan');people().forEach(heart)}else{const q=song.s[song.i];if(q!=='.')key(+q);if(song.i%2===0)people().forEach((o,k)=>{if(o.held||o.on)return;(song.i/2+k)%2?hop(o,330):o.dir*=-1;if(song.i%8===0&&!o.mount&&k%2)spin(o);if(song.i%16===0&&o.id==='himari')pose(o,'dance',1.6);if(song.i%16===0&&o.pr!==undefined)pose(o,'p'+o.pr+'ju',1.6)});song.i++;song.t=.27}}}
  for(const o of people()){if(song||o.held||o.on||o.z>2||o.y<622){o.kk=o.z>2?-1:o.kk;continue}const i=keyAt(o.x);if(i>=0&&i!==o.kk)key(i);o.kk=i}}
 areaStep(dt);if(con){con.t+=dt;const n=Math.min(con.s.length,Math.floor(con.t/.28));if(n>con.n){con.n=n;bell(SC[n%9],0,.25)}if(con.t>7)con=null}}

/* --- 切り替え --- */
function goStage(id,cb,back){if(lock>0||wp||id===stage)return;releaseAll();closeAll();$('#map').classList.remove('on');$('#closet').classList.remove('on');SV.mg=(SV.mg||0)+1;save();wp={t:0,id,cb,back};lock=1.7;sfx('whoosh')}
function wipeStep(dt){wp.t+=dt/.62;if(wp.t>=1&&!wp.sw){wp.sw=1;swap(wp.id,wp.back)}if(wp.t>=2){const c=wp.cb;wp=null;lock=0;c&&c()}}
function swap(id,back){const from=stage;for(const w of TW.splice(0)){for(const k in w.to)w.o[k]=w.to[k];w.cb&&w.cb()}flyers.splice(0).forEach(f=>f.done());TW.length=0;later.length=0;P.length=0;bubbles.length=0;stz.length=0;rain=rainbowTo=rainbow=0;nightTo=night=0;slowT=0;song=null;lights=0;con=null;camV=0;camTo=null;
 for(const o of O){if(o.rider)o.rider=null;o.on=null;o.run=o.wk=null;o.ru=null;o.cr=null;o.z=0;o.vz=0;o.rot=0;o.bub=0;o.float=0;o.pimg=null;o.pt=0;o.held=0;o.dropped=0;o.bn=0;o.seat=0;if(o.sc!==1&&!o.fl)o.sc=1;if(o.hue){o.hue=0;o.hueT=0}if(o.id.startsWith('un'))o.hidden=true}
 stage=id;WW=id==='garden'?4400:Math.max(SW,Math.ceil(VW));if(!BG[id]&&id!=='garden')BG[id]=PAINT[id]();setO(id);
 if(id==='garden'){for(const o of O)if(GH[o.id]&&(o.ch||o.id==='teddy')){[o.x,o.y]=GH[o.id];o.home=o.x}const c=from==='forest'?1100:from==='tower'?3900:3030;if(!mp&&c>2000){by.himari.x=by.himari.home=c-170;by.luna.x=by.luna.home=c+210}cam=clamp(c-VW/2,0,cmax())}
 else{// 中心の遊びが見える所から始める
  cam=clamp(SW/2-VW/2,0,cmax());by.himari.x=SW/2-310;by.himari.y=702;by.luna.x=id==='hall'||id==='kitchen'?SW/2+345:300;/* 真ん中寄りだと、ベッド・ぼうえんきょう・きのこをふさぐ */by.luna.y=702;by.jewel.x=SW/2+560;by.jewel.y=640;WITH[id].forEach((k,i,a)=>{const o=by[k];o.x=260+(i+.5)*(SW-520)/a.length;o.y=id==='forest'?662:600});for(const o of O)if(o.ch)o.home=o.x}
 if(mp){mp.st=stops().length>>1;if(id==='garden')mp.st=from==='forest'?0:back?4:3;cam=clamp(stops()[mp.st]-VW/2,0,cmax());line();mpUI()}
 areaSwap(from,id);$('#sn').innerHTML=img(SN[id][1])+'<b>'+SN[id][0]+'</b>';$('#sn').classList.add('on');clearTimeout(swap.t);swap.t=setTimeout(()=>$('#sn').classList.remove('on'),2600);say(SN[id][0]);sfx('fan')}
const stops=()=>stage==='garden'?ST5:VW>1400?[SW/2]:[480,SW/2,SW-480];
const nextOf=d=>SEQ[(SEQ.indexOf(stage)+d+SEQ.length)%SEQ.length];
function wipeDraw(g){const u=wp.t<1?1-wp.t:wp.t-1,r=Math.hypot(VW,H)/2*E.io(clamp(u,0,1));g.save();g.beginPath();g.rect(0,0,VW,H);g.arc(VW/2,H*.55,Math.max(.1,r),0,7,true);g.fillStyle='#ffc4da';g.fill();ln(g,'#fff',10);if(r<240){dI(g,'star',.1);const i=IM[SN[wp.id][1]],k=Math.min(190/i.width,190/i.height)*(1-r/240);g.globalAlpha=1;g.drawImage(i,VW/2-i.width*k/2,H*.55-i.height*k/2,i.width*k,i.height*k)}g.restore()}
// 地図。にわも含めて6つの絵から選ぶ
const TH={};function thumb(id){if(TH[id])return TH[id];const[c,g]=cvs(300,190);if(id==='garden'){g.drawImage(skyC,0,0,600,H,0,0,300,190);g.drawImage(gndC,0,0,700,280,0,110,300,80);const i=IM.castle;g.drawImage(i,75,8,150*1,150*i.height/i.width);for(const[n,x]of[['tul1',30],['fl2',240],['rose',268]]){const q=IM[n];g.drawImage(q,x-20,120,44,44*q.height/q.width)}}else{if(!BG[id])BG[id]=PAINT[id]();g.drawImage(BG[id],330,0,1100,H,0,0,300,190);const i=IM[SN[id][1]],k=Math.min(130/i.width,120/i.height);g.drawImage(i,150-i.width*k/2,180-i.height*k,i.width*k,i.height*k)}return TH[id]=c.toDataURL('image/jpeg',.85)}
function mapOpen(){releaseAll();sfx('fan');$('#mg').innerHTML='';SEQ.forEach(id=>{const b=document.createElement('button');b.className=id===stage?'now':'';b.innerHTML=`<img src="${thumb(id)}" alt=""><b>${SN[id][0]}</b><u>${mp?'':(id==='garden'?GG:SG[id]).map(g=>`<s class="${SV.done.includes(g.id)?'y':''}"></s>`).join('')}</u>`;b.onclick=()=>{if(id===stage){$('#map').classList.remove('on');return}goStage(id)};$('#mg').append(b)});$('#map').classList.add('on')}
function stageUI(){$('#bMap').innerHTML=img('castle');$('#mM').innerHTML=img('castle');$('#bMap').onclick=()=>{if(lock<=0){audioOn();lastTouch=T;mapOpen()}};$('#mM').onpointerdown=()=>{audioOn();ask('map')};$('#clX').onclick=()=>{sfx('pop');lastTouch=T;$('#closet').classList.remove('on')};$('#mapX').onclick=()=>{sfx('pop');$('#map').classList.remove('on')};
 const mv=d=>()=>{if(lock>0)return;audioOn();lastTouch=T;sfx('pop');const c=camTo===null?cam:clamp(camTo,0,cmax());if(d<0?c<6:c>cmax()-6)return goStage(nextOf(d),null,d<0&&nextOf(d)!=='garden');camTo=clamp(c+d*VW*.62,0,cmax())};$('#bL').onclick=mv(-1);$('#bR').onclick=mv(1);for(const k of['#bL','#bR'])$(k).insertAdjacentHTML('beforeend','<i></i>')}
let bdL,bdR;function badges(){const l=cam<6?nextOf(-1):'',r=cam>cmax()-6?nextOf(1):'';if(l!==bdL){bdL=l;const i=$('#bL i');i.innerHTML=l?img(SN[l][1]):'';i.className=l?'on':''}if(r!==bdR){bdR=r;const i=$('#bR i');i.innerHTML=r?img(SN[r][1]):'';i.className=r?'on':''}$('#bMap').classList.toggle('hint',!SV.mg&&started&&SV.gt>0&&T%14>11)}

/* --- 背景と、絵のない物 --- */
const box=(g,x,y,w,h,cols,n,len,a,lw)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=cols[0];g.fillRect(x,y,w,h);g.translate(x,y);hatch(g,w,h,cols,n,len,a,lw);g.restore()};
const wline=(g,x0,y0,x1,y1,c,w=5)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(let k=0;k<2;k++){g.globalAlpha=.55;g.beginPath();g.moveTo(x0,y0);const n=Math.max(2,Math.hypot(x1-x0,y1-y0)/40|0);for(let i=1;i<=n;i++)g.lineTo(x0+(x1-x0)*i/n+rr(-1.6,1.6),y0+(y1-y0)*i/n+rr(-1.6,1.6));g.stroke()}g.globalAlpha=1};
const shelfB=(g,x,y,w)=>{box(g,x,y,w,20,['#e2ad78','#d89a62','#f0c896'],90,30,.6,5);for(const q of[[x,y,x+w,y],[x,y+20,x+w,y+20],[x,y,x,y+20],[x+w,y,x+w,y+20]])wline(g,...q,'#a5643c',4)};
function curtain(g,x,w,c,d){for(let i=0;i<5;i++){const s=w/5;g.fillStyle=c[i%2];g.beginPath();g.moveTo(x+i*s,0);g.quadraticCurveTo(x+i*s+d*26,240,x+i*s-d*10,480);g.lineTo(x+(i+1)*s-d*10,480);g.quadraticCurveTo(x+(i+1)*s+d*26,240,x+(i+1)*s,0);g.fill();g.save();g.clip();g.translate(x+i*s-30,0);hatch(g,s+60,490,[c[0],c[1],'#ffffff'],60,60,.35,6);g.restore();wline(g,x+i*s,0,x+i*s-d*10,480,c[2],4)}}
function win(g,x,y,w,h,nt){g.save();g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,PI,0);g.lineTo(x+w,y+h);g.closePath();g.clip();if(nt){const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#232a72');q.addColorStop(1,'#7a62b8');g.fillStyle=q;g.fillRect(x,y,w,h);g.translate(x,y);hatch(g,w,h,['#2f3a8c','#4b48a0','#6b5bb8'],160,40,.35,8);for(let i=0;i<26;i++){g.save();g.translate(rr(w),rr(h));g.fillStyle='#fff3a8';star4(g,rr(10,24));g.fill();g.restore()}}else{g.drawImage(skyC,x,y,w,h,x,y,w,h);g.fillStyle='#fff';for(const q of[[.3,.4,34],[.45,.36,44],[.6,.42,32]]){g.beginPath();g.arc(x+w*q[0],y+h*q[1],q[2],0,7);g.fill()}g.fillStyle='#a5d97b';g.beginPath();g.ellipse(x+w/2,y+h+30,w*.8,90,0,0,7);g.fill()}g.restore();g.lineWidth=14;g.strokeStyle=nt?'#8d7bb8':'#fff';g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,PI,0);g.lineTo(x+w,y+h);g.closePath();g.stroke();g.lineWidth=3;g.strokeStyle=nt?'#57468a':'#d79ab0';g.stroke();if(!nt){g.lineWidth=8;g.strokeStyle='#fff';g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.55);g.lineTo(x+w,y+h*.55);g.stroke()}}
function floor(g,cols,out,n=1500){box(g,0,470,SW,250,cols,n,54,.4,7);wline(g,0,470,SW,470,out,7)}
// 背景の絵（bg_〜.webp）に、棚と、しきものを重ねる。壁と床の境目は高さ470
const bgI=k=>{const[c,g]=cvs(SW,H);g.drawImage(IM['bg_'+k],0,0,SW,H);return[c,g]};
const rug=(g,x,y,w,h,f,cs,o,lw)=>{g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=f;g.fill();g.clip();g.translate(x-w,y-h);hatch(g,w*2,h*2,cs,360,44,.5,7);g.restore();g.beginPath();g.ellipse(x,y,w,h,0,0,7);ln(g,o,lw)};
const PAINT={
 forest(){const[c,g]=bgI('forest'),i=IM.fall,h=350;g.drawImage(i,880-h*i.width/i.height/2,488-h,h*i.width/i.height,h);return c},
 room(){const[c,g]=bgI('room');shelfB(g,440,330,640);rug(g,840,655,430,58,'#e6d0ff',['#d6b8ff','#f3e6ff','#ffd0e6'],'#a77bd8',6);return c},
 kitchen(){const[c,g]=bgI('kitchen');shelfB(g,460,322,850);return c},
 hall(){return bgI('hall')[0]},
 tower(){const[c,g]=bgI('tower');shelfB(g,630,326,500);rug(g,880,668,330,46,'#4f4a9a',['#6a62b8','#3f3a86','#8d7fd0'],'#ffd86a',7);return c}};
function mushDraw(o,g,x){const i=recol('mushR',CO[o.mi]),h=o.h,w=h*i.width/i.height;g.save();g.translate(x,o.y);g.scale(o.sx,o.sy);g.drawImage(i,-w/2,-h,w,h);g.restore()}
// 桃色・赤のところだけ、ほかの色に塗りかえた絵を作る（きのこのかさ・ケーキのクリーム）
const RCC={};function recol(n,c,cream){if(cream&&c===CC[0])return IM[n];const id=n+c;if(RCC[id])return RCC[id];const im=IM[n],w=im.width,h=im.height,[v,g]=cvs(w,h);g.drawImage(im,0,0);const D=g.getImageData(0,0,w,h),d=D.data,t=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 for(let i=0;i<d.length;i+=4){const r=d[i],e=d[i+1],b=d[i+2];if(d[i+3]<8)continue;const l=(r+e+b)/3;if(cream){if(b<e+6||l<196)continue;const a=clamp((b-e-6)/14,0,1),k=l/218;for(let q=0;q<3;q++)d[i+q]=d[i+q]*(1-a)+Math.min(255,t[q]*k)*a}else{if(r-e<70||b<e-6||b>r-20)continue;const k=l/142,a=clamp((r-e-70)/30,0,1);for(let q=0;q<3;q++)d[i+q]=d[i+q]*(1-a)+Math.min(255,t[q]*k)*a}}
 g.putImageData(D,0,0);return RCC[id]=v}
function potDraw(o,g,x){g.save();g.translate(x,o.y);g.scale(o.sx,o.sy);for(let i=-3;i<4;i++){const f=30+Math.sin(T*9+i*2)*9;g.fillStyle=i%2?'#ffce5a':'#ff8a4a';g.beginPath();g.moveTo(i*28-18,4);g.quadraticCurveTo(i*28-6,-f*.6,i*28,-f-14);g.quadraticCurveTo(i*28+8,-f*.6,i*28+18,4);g.fill()}const i=IM.cauld,k=.68,y=-i.height*k+72*k-4;g.drawImage(i,-i.width*k/2,-i.height*k-4,i.width*k,i.height*k);
 g.save();g.beginPath();g.ellipse(0,y,102,28,0,0,7);g.clip();g.fillStyle=potC;g.beginPath();g.ellipse(0,y+9,104,29,0,0,7);g.fill();ln(g,'#ffffff88',4);g.restore();for(let i=0;i<5;i++){const u=(T*(potT?1.6:.6)+i*.37)%1;g.globalAlpha=1-u;g.fillStyle='#fff';g.beginPath();g.arc(Math.sin(i*2.3)*72,y+6-u*(potT?70:26),6+u*11,0,7);g.fill()}g.restore();if(R()<.03)pt({x:o.x+R(-80,80),y:o.y-225,vy:-60,life:1.8,s:40,k:'puff',c:potC})}
function chDraw(o,g,x){const i=IM.chan,k=.62;g.save();g.translate(x,0);g.rotate(o.rot*.5+Math.sin(T*.9)*.015);g.drawImage(i,-i.width*k/2,-8,i.width*k,i.height*k);if(lights>0){g.globalCompositeOperation='lighter';for(const q of[[45,175],[125,133],[356,133],[437,175]]){const X0=(q[0]-i.width/2)*k,Y0=q[1]*k-8,e=g.createRadialGradient(X0,Y0,2,X0,Y0,46);e.addColorStop(0,'#fff0a0cc');e.addColorStop(1,'#fff0a000');g.fillStyle=e;g.fillRect(X0-46,Y0-46,92,92)}}g.restore()}
function stageDraw(g){const w=Math.max(SW,VW);g.drawImage(BG[stage],-cam,0,w,H);if(mp&&mp.game)rgDraw();else arc();
 if(stage==='forest')for(let i=0;i<9;i++){const u=(T*.5+i*.31)%1;g.globalAlpha=1-u;g.fillStyle='#fff';g.beginPath();g.ellipse(X(874+Math.sin(i*2.1)*50,1),448+u*22,20+u*26,5,0,0,7);g.fill()}g.globalAlpha=1;
 areaBack(g);if(stage==='hall')for(let i=0;i<KN;i++){const x=X(KX+i*KW,1),d=KL[i]>0?5:0;g.fillStyle='#8a5f70';g.fillRect(x+3,606,KW-6,112);g.fillStyle=KC[i];g.beginPath();g.rect(x+3,600+d,KW-6,108);g.fill();ln(g,'#8a3f5c',4);if(KL[i]>0){g.globalAlpha=KL[i]*.7;g.fillStyle='#fff';g.fill();g.globalAlpha=1}g.fillStyle='#ffffff88';g.fillRect(x+13,610+d,14,60)}
 if(con&&stage==='tower'){const cxx=X(1475,1),cy=292;g.strokeStyle='#fff6c0';g.lineWidth=5;g.lineCap='round';g.globalAlpha=clamp((7-con.t)*2,0,1);g.beginPath();con.s.slice(0,con.n).forEach((q,i)=>i?g.lineTo(cxx+q[0]*1.45,cy+q[1]*1.45):g.moveTo(cxx+q[0]*1.45,cy+q[1]*1.45));g.stroke();con.s.slice(0,con.n).forEach(q=>{g.save();g.translate(cxx+q[0]*1.45,cy+q[1]*1.45);g.fillStyle='#ffe27a';star4(g,42+Math.sin(T*6)*6);g.fill();g.restore()});g.globalAlpha=1}}
function stagePost(g){areaFront(g);if(lights>0&&stage==='hall'){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=Math.min(1,lights)*.5;g.fillStyle='#8f7fd0';g.fillRect(0,0,VW,H);g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=VW*(.5+.42*Math.sin(T*(.5+i*.13)+i*1.7)),q=g.createRadialGradient(x,640,10,x,640,190);q.addColorStop(0,CO[i]+'cc');q.addColorStop(1,CO[i]+'00');g.globalAlpha=Math.min(1,lights)*(SV.soft?.16:.34);g.save();g.translate(0,640*.55);g.scale(1,.45);g.fillStyle=q;g.fillRect(x-200,440,400,400);g.restore()}g.restore()}
 if(night>0){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=night*.75;g.fillStyle='#7672c4';g.fillRect(0,0,VW,H);g.restore();g.save();g.globalCompositeOperation='lighter';const c=stage==='room'?by.rcandle:by.flamp;if(c&&O.includes(c)){const x=X(c.x,1),y=c.y-c.h*.8,q=g.createRadialGradient(x,y,5,x,y,330);q.addColorStop(0,'#ffcf6a');q.addColorStop(1,'#0000');g.globalAlpha=night*.6;g.fillStyle=q;g.fillRect(x-330,y-330,660,660)}g.restore();if(stage==='room')for(let i=0;i<22;i++){g.save();g.translate((i*173+60)%VW,40+(i*67)%230);g.globalAlpha=night*(.5+.4*Math.sin(T*2+i));g.fillStyle='#fff3a8';star4(g,26);g.fill();g.restore()}}}
