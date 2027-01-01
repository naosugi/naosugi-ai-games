// ===== ルールと物理 =====（画面とは切り離してあり、画面なしでも対戦を回せる）
// RAM:激突の強さ JOLT:激突が運転席に響く割合（これがないと奥の運転席に届かず、時間切れだらけになる）
let RAM=2.8,JOLT=.45,GUN=14,MIS=18,SHE=130,CAP=45,TILT=80,TT=7,FULL=.95,BST=1.5,SPR=.5;
const COLS=6,ROWS=4,MAXW=14,MAXP=8,LIMIT=20,CORE_HP=100;
// w:重さ p:電力 hp:耐久 out:ぶつけた相手への倍率 inn:自分が受ける倍率
const PARTS={
 C:{n:'運転席',w:1.5,p:0,hp:CORE_HP,out:.8,inn:1,d:'ここが壊れたら負け。1つだけ'},
 B:{n:'車体',w:1,p:0,hp:60,out:1,inn:1,d:'丈夫な箱。守りと土台に'},
 T:{n:'タイヤ',w:.6,p:1,hp:55,out:.6,inn:.8,d:'前に進む力。多いほど出足が速い'},
 D:{n:'ドリル',w:.9,p:1,hp:42,out:2.2,inn:.8,d:'激突が2.2倍。ふれている間も削る'},
 W:{n:'くさび',w:1.1,p:0,hp:75,out:.7,inn:.55,d:'衝撃に強く、相手をすくい上げる'},
 G:{n:'大砲',w:1.5,p:2,hp:40,out:.8,inn:1,d:'まっすぐ5発。反動で少し減速'},
 M:{n:'ミサイル',w:1,p:2,hp:30,out:.8,inn:1,d:'追いかける3発。大砲で撃ち落とせる'},
 H:{n:'回転ハンマー',s:'ハンマー',w:1.4,p:2,hp:65,out:2.4,inn:.7,rare:1,d:'ぐるぐる回って、上からたたく'},
 R:{n:'反射板',w:1,p:0,hp:50,out:.8,inn:1,rare:1,d:'大砲の弾をはね返す。ミサイルは無理'},
 X:{n:'爆発装甲',w:1,p:0,hp:30,out:.8,inn:1,rare:1,d:'激突を1回だけ打ち消して、両方を突き放す'},
 Y:{n:'もり',w:1,p:1,hp:40,out:1,inn:1,rare:1,d:'1発だけ。刺さると3秒引き寄せる。バリアも通る'},
 O:{n:'油まき',w:.8,p:1,hp:35,out:.8,inn:1,rare:2,d:'地面に油をまく。ふんだ相手は失速する'},
 E:{n:'電磁パルス',s:'電磁波',w:1.1,p:2,hp:35,out:.8,inn:1,rare:2,d:'近くの相手の武器・バリア・磁石を1.6秒止める'},
 A:{n:'ばくだん樽',s:'樽',w:.9,p:0,hp:18,out:.5,inn:1,rare:2,d:'壊れると大爆発。自分も少し巻きこまれる'},
 F:{n:'風船',w:-1.2,m:.15,p:0,hp:8,out:.1,inn:1,rare:2,d:'車が1.2軽くなる。すぐ割れる'},
 N:{n:'招きネコ',s:'ネコ',w:.8,p:0,hp:45,out:.8,inn:1,rare:2,d:'もらえるコインが1.5倍。戦いの役には立たない'},
 S:{n:'バリア',w:1,p:2,hp:35,out:.8,inn:1,d:'弾を防ぐ円。体当たりされると割れる'},
 J:{n:'ロケット',w:1.2,p:2,hp:35,out:.8,inn:1,rare:1,d:'出発から1秒後に点火。1.4秒の急加速'},
 P:{n:'びっくりパンチ',s:'パンチ',w:1,p:1,hp:45,out:.8,inn:1,rare:3,d:'近づいた相手を、なぐって押し返す。3回'},
 Q:{n:'金だらい',s:'たらい',w:1,p:1,hp:40,out:.8,inn:1,rare:3,d:'相手の頭の上に落とす。2回。いい音がする'},
 L:{n:'応援ラッパ',s:'ラッパ',w:.8,p:0,hp:30,out:.8,inn:1,rare:3,d:'吹くと1.5秒だけ、やる気で速くなる'},
 Z:{n:'ねている犬',s:'犬',w:1,p:0,hp:50,out:.8,inn:1,rare:3,d:'運転席が半分こわれると起きて、大暴れする'}};
const JOINS={w:{n:'溶接',d:'かたい。衝撃の一部がとなりへ伝わる'},s:{n:'バネ',d:'衝撃を半分に。ゆれて狙いがぶれる'},m:{n:'磁石',d:'強い衝撃で外れて、あとで戻ってくる'},r:{n:'ロープ',d:'ぶらぶら振り回す。傷がほかへ伝わらない'}};
const SPECIALS={boost:{n:'ブースト',d:'1.2秒の猛加速。当てれば威力も1.5倍'},shield:{n:'バリア全開',d:'2.5秒、弾を無効に。激突には弱いまま'},salvo:{n:'一斉射撃',d:'大砲とミサイルを3連射。武器が必要'},eject:{n:'緊急分離',d:'運転席より前の部品を発射。車は軽くなる'}};
// くり返し使う部品。cd:間隔 first:最初の1回まで am:回数 range:この距離に入ったら使う
const ARMS={G:{cd:1.5,first:.7,am:5},M:{cd:2.3,first:1.2,am:3},O:{cd:2.6,first:.4,am:3},E:{cd:3,first:.4,am:3,range:9},Y:{cd:1,first:.5,am:1,range:12},J:{cd:99,first:1,am:1},P:{cd:1.6,first:.2,am:3,near:1.5},Q:{cd:3.2,first:1.2,am:2},L:{cd:3,first:.8,am:4}};
// ===== 色違い =====
// 部品の番号は「種類の文字＋色違いの数字」。M=ミサイル、M1=青ミサイル。動きは種類で決まり、数字だけを差しかえる
// rare 0:ふつう 1:めずらしい 2:へんてこ 3:ネタ
const VARS={
 B1:{n:'かるい車体',s:'軽車体',tint:'#63b8c9',w:.6,hp:38,rare:0,d:'軽いが、もろい'},
 B2:{n:'鉄の車体',s:'鉄車体',tint:'#7c868d',w:1.7,hp:105,rare:0,d:'とても丈夫で、とても重い'},
 B3:{n:'ゴムの車体',s:'ゴム車体',tint:'#e58ab0',w:1,hp:48,inn:.55,rest:.7,rare:1,d:'激突の衝撃をはね返す。弾には弱い'},
 B4:{n:'とうふ',look:'tofu',w:.3,hp:4,rare:3,d:'やわらかい。守れるのは、こころだけ'},
 B5:{n:'段ボール',look:'box',w:.2,hp:14,rare:3,d:'びっくりするほど軽い。びっくりするほど弱い'},
 T1:{n:'スピードタイヤ',s:'速タイヤ',tint:'#f7c52b',th:1.4,hp:36,rare:0,d:'前に進む力が1.4倍。もろい'},
 T2:{n:'スパイクタイヤ',s:'スパイク',tint:'#59626a',w:.8,hp:62,out:1.4,grip:true,rare:1,d:'油でも下じきの上でも、すべらない'},
 T3:{n:'おもちゃタイヤ',s:'玩具輪',tint:'#5bb563',p:0,th:.5,hp:40,rare:0,d:'電力がいらない。力は半分'},
 D1:{n:'赤熱ドリル',s:'赤熱',tint:'#ee7b4c',hp:36,out:1.8,grind:34,rare:1,d:'ふれている間の削りが2倍'},
 D2:{n:'太っちょドリル',s:'太ドリル',tint:'#7d93b5',w:1.5,hp:72,out:2,rare:0,d:'折れにくいが、重い'},
 D3:{n:'金のドリル',s:'金ドリル',tint:'#f3c73a',hp:22,out:3,rare:2,d:'激突が3倍。1回で折れるかも'},
 W1:{n:'つるつるくさび',s:'つるくさ',tint:'#8fd6e4',w:.8,hp:58,fr:0,rare:0,d:'軽くて、もっとすくい上げやすい'},
 W2:{n:'重いくさび',s:'重くさび',tint:'#c0563c',w:1.9,hp:125,inn:.5,rare:0,d:'かべのように丈夫'},
 G1:{n:'連射砲',tint:'#5bb563',cd:.55,am:11,dmg:6,rec:.8,rare:0,d:'小さい弾を11発、続けて撃つ'},
 G2:{n:'大口径砲',s:'大口径',tint:'#7a4bb0',w:2.1,p:3,cd:3,am:2,dmg:36,rec:5,rare:1,d:'2発だけの大きな弾。反動も大きい'},
 G3:{n:'せんべい砲',s:'せんべい',look:'senbei',p:1,cd:.4,am:20,dmg:2.5,rec:.2,rare:3,d:'20枚飛ばす。痛くないが、腹は立つ'},
 M1:{n:'青ミサイル',s:'青ミサ',tint:'#4a90d9',spd:15,turn:2,dmg:13,rare:0,d:'速い。曲がるのは苦手'},
 M2:{n:'赤ミサイル',s:'赤ミサ',tint:'#d8242f',w:1.4,am:2,cd:3,spd:6.5,dmg:31,rare:1,d:'重い一撃を2発。ゆっくり飛ぶ'},
 M3:{n:'子分ミサイル',s:'子ミサ',tint:'#5bb563',am:7,cd:.9,spd:10,turn:4.5,dmg:7,rare:0,d:'小さいミサイルを7発'},
 M4:{n:'のんびりミサイル',s:'のんびり',tint:'#f28fb1',am:1,spd:2.6,turn:5,dmg:55,life:16,rare:3,d:'歩くより遅い。当たれば、すごい'},
 S1:{n:'小型バリア',s:'小バリア',tint:'#8ed66f',w:.7,p:1,r:1.8,en:85,rare:0,d:'電力1ですむ、小さな円'},
 S2:{n:'大型バリア',s:'大バリア',tint:'#c58af0',w:1.6,p:3,r:3.6,en:200,rare:1,d:'車全体をつつむ、大きな円'},
 H1:{n:'ピコピコハンマー',s:'ピコハン',look:'pico',w:.7,p:1,hp:40,out:.25,pico:true,rare:3,d:'痛くない。でも、すごく押される'},
 H2:{n:'鉄球',tint:'#4b545b',look:'ball',w:2,p:3,hp:90,out:2.9,rare:1,d:'重い球を振り回す。電力をよく食う'},
 R1:{n:'にじ色反射板',s:'にじ反射',tint:'#c9a6f2',hp:34,all:true,rare:2,d:'ミサイルまではね返す。もろい'},
 X1:{n:'超爆発装甲',s:'超爆装甲',tint:'#d3702c',w:1.6,kb:1.9,rare:2,d:'打ち消したあと、両方を遠くへ飛ばす'},
 Y1:{n:'二連もり',tint:'#5bb563',w:1.3,am:2,cd:3.4,rare:2,d:'もりを2回撃てる'},
 O1:{n:'のりまき',look:'glue',tint:'#bfe07a',am:2,drag:6,rare:3,d:'食べ物ではない。地面をべたべたにする'},
 E1:{n:'遠電磁パルス',s:'遠電磁',tint:'#234f45',range:15,dur:1,rare:2,d:'遠くまで届く。止める時間は1秒'},
 A1:{n:'花火樽',tint:'#d94f8a',blast:58,rad:5,rare:2,d:'爆発が広い。きれい'},
 A2:{n:'ミニ樽',tint:'#d9a441',w:.4,hp:9,blast:48,rad:2.6,rare:1,d:'小さくて軽い樽'},
 F1:{n:'大風船',tint:'#e2492a',w:-2,hp:5,lift:20,rare:2,d:'車が2も軽くなる。息をのむほど割れやすい'},
 F2:{n:'アヒル風船',s:'アヒル',look:'duck',w:-1,hp:32,rare:3,d:'なぜか丈夫。なぜか、こちらを見ている'}};
const pid=p=>p.t+(p.v||''),idp=id=>({t:id[0],v:+id.slice(1)||0}),STAT={};
for(const t in PARTS)STAT[t]={...PARTS[t],...(ARMS[t]||{})};for(const id in VARS)STAT[id]={...STAT[id[0]],s:undefined,...VARS[id]};
const ST=p=>STAT[pid(p)];
// ===== ステージ =====
const STAGES={desk:{n:'いつもの机',d:'仕掛けなし'},slip:{n:'つるつる下じき',d:'タイヤがすべる。スパイクなら平気'},hill:{n:'消しゴムの山',d:'まん中が高い。上を取った方が有利'},bowl:{n:'すりばち定規',d:'まん中が低い。勢いがついて激突が強くなる'},spring:{n:'バネの床',d:'赤いバネをふむと、車がはねる'},fan:{n:'せんぷう機',d:'風向きが3秒ごとに変わる'},weight:{n:'文ちんの雨',d:'影の上に、重い文ちんが落ちてくる'},edge:{n:'机のはし',d:'かべがない。押し出されたら負け'}};

const leaf=t=>t==='T'||t==='H'; // 軸で回る部品。先には何もつながらない
const nb=(a,b)=>Math.abs(a.c-b.c)+Math.abs(a.r-b.r)===1;
// つながりを決める。運転席に近い側が親。バネと磁石は親だけにつく（あちこちに付くと揺れなくなるため）
function connect(list){
 const ps=list.map((p,i)=>({...p,i,par:-1,g:-1,on:false})),welds=[],links=[],core=ps.find(p=>p.t==='C');let ng=0;
 if(!core)return{ps,welds,links};
 core.on=true;core.g=ng++;const q=[core],pick=(p,o)=>{o.on=true;o.par=p.i;
  if(leaf(o.t)||o.j!=='w'){o.g=ng++;links.push({a:p.i,b:o.i,j:o.j})}else{o.g=p.g;welds.push([p.i,o.i])}};
 while(q.length){const p=q.shift();for(const o of ps)if(!o.on&&!leaf(o.t)&&nb(p,o)){pick(p,o);q.push(o)}}
 for(const o of ps)if(leaf(o.t)){const c=ps.filter(p=>p.on&&!leaf(p.t)&&nb(p,o)).sort((a,b)=>a.r-b.r)[0];if(c)pick(c,o)}
 for(const a of ps)for(const b of ps)if(a.i<b.i&&a.on&&a.g===b.g&&nb(a,b)&&!welds.some(w=>(w[0]===a.i&&w[1]===b.i)||(w[0]===b.i&&w[1]===a.i)))welds.push([a.i,b.i]);
 return{ps,welds,links}}
const sumOf=(l,k)=>l.reduce((s,p)=>s+ST(p)[k],0);

const pl=planck,V=(x,y)=>pl.Vec2(x,y),H=1/60;
class Battle{
 constructor(L,R,spL,spR,gap=20,stage='desk',rnd=Math.random){this.stage=stage;this.rnd=rnd;this.wind=0;this.drops=[];this.nextDrop=1.5;
  this.t=0;this.ev=[];this.shots=[];this.oil=[];this.ties=[];this.idle=0;this.fail=0;this.over=null;this.hits=[];this.stall=0;this.back=0;this.touch=false;
  const w=this.w=new pl.World({gravity:V(0,-10)});
  this.ground=w.createBody();this.gp=stage==='hill'?[[-60,0],[-3.4,0],[-1.2,.6],[1.2,.6],[3.4,0],[60,0]]:stage==='bowl'?[[-60,1.7],[-8,1.7],[-2,0],[2,0],[8,1.7],[60,1.7]]:stage==='edge'?[[-17.5,0],[17.5,0]]:[[-60,0],[60,0]];
  for(let i=1;i<this.gp.length;i++)this.ground.createFixture(pl.Edge(V(...this.gp[i-1]),V(...this.gp[i])),{friction:stage==='slip'?.2:.9});
  if(stage!=='edge')for(const x of[-24,24])this.ground.createFixture(pl.Edge(V(x,0),V(x,30)),{friction:.1});
  this.cars=[this.make(L,1,-gap/2,spL,0),this.make(R,-1,gap/2,spR,1)];
  w.on('post-solve',(c,imp)=>{const a=c.getFixtureA().getUserData(),b=c.getFixtureB().getUserData();if(!a||!b||a.car===b.car)return;
   let J=0;for(const n of imp.normalImpulses)J+=n||0;const m=c.getWorldManifold(null),p=m&&m.points[0]?m.points[0]:a.b.getPosition();this.hits.push([a,b,J,p.x,p.y])});
 }
 // その場所の地面の高さ
 gy(x){for(let i=1;i<this.gp.length;i++){const[a,b]=this.gp[i-1],[c,d]=this.gp[i];if(x>=a&&x<=c)return b+(d-b)*(x-a)/(c-a)}return -9}
 make(list,f,front,sp,id){
  const g=connect(list),car={id,f,sp,used:false,dealt:{ram:0,shot:0},first:null,boost:0,full:0,emp:0,jet:0,cheer:0,hop:0,guard:0,on:9,stuck:'',stuckT:0,links:[],welds:g.welds,parts:[]};
  const on=g.ps.filter(p=>p.on),mx=Math.max(...on.map(p=>p.c)),bot=Math.max(...on.map(p=>p.r+(p.t==='T'?.55:.48)));
  // 車の前の端がそろうように置く
  const ox=front-f*(mx+.5),oy=bot+.02+this.gy(front),groups={};
  // h は前の試合から残っている傷（3連戦・勝ち抜き戦）
  car.parts=g.ps.map(p=>({...p,q:ST(p),car,hp:ST(p).hp*(1+.1*(p.lv||0))*(p.h??1),max:ST(p).hp*(1+.1*(p.lv||0)),alive:p.on,loose:!p.on,lx:p.c*f,ly:-p.r,cd:ST(p).first||0,en:p.t==='S'?ST(p).en||SHE:0,b:null,fx:null,ammo:ST(p).am||0}));
  car.core=car.parts.find(p=>p.t==='C');
  for(const p of car.parts){if(!p.on)continue;
   if(leaf(p.t)){p.b=this.w.createBody({type:'dynamic',position:V(ox+p.lx,oy+p.ly)});p.lx0=p.lx;p.ly0=p.ly;p.lx=p.ly=0}
   else p.b=groups[p.g]||(groups[p.g]=this.w.createBody({type:'dynamic',position:V(ox,oy),angularDamping:.6}));
   this.fix(p)}
  car.links=g.links.map(l=>({...l,js:[],st:'on',off:0}));for(const l of car.links)this.join(car,l);
  return car}
 shape(p){const f=p.car.f,x=p.lx,y=p.ly,poly=v=>pl.Polygon((f>0?v:v.slice().reverse()).map(([a,b])=>V(x+a*f,y+b)));
  if(p.t==='T')return pl.Circle(V(0,0),.55);
  if(p.t==='H')return poly([[-.4,.7],[.4,.7],[.4,1.3],[-.4,1.3]]);
  if(p.t==='F')return pl.Circle(V(x,y+.05),.45);
  if(p.t==='D')return poly([[-.48,-.42],[.72,0],[-.48,.42]]);
  if(p.t==='W')return poly([[-.48,-.48],[.68,-.48],[.68,-.38],[-.48,.48]]);
  return poly([[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]])}
 fix(p){const s=this.shape(p),area=p.t==='T'?.95:p.t==='D'?.504:p.t==='W'?.557:p.t==='H'?.48:p.t==='F'?.636:.9216;
  p.fx=p.b.createFixture(s,{density:Math.max(.12,p.q.m||p.q.w)/area,friction:p.t==='T'?1:p.t==='W'?p.q.fr??.05:.3,restitution:p.q.rest||.12,filterGroupIndex:-(p.car.id+1),filterCategoryBits:2,filterMaskBits:p.t==='H'?2:65535,userData:p})}
 at(p){return p.b.getWorldPoint(V(p.lx,p.ly))}
 // 部品どうしのジョイント。溶接のタイヤはかたい車軸、バネのタイヤはサスペンションになる
 join(car,l){const a=car.parts[l.a],b=car.parts[l.b],w=this.w;l.js=[];
  const ax=V(a.lx,a.ly),same=leaf(b.t)?V(b.lx0,b.ly0):V(b.lx,b.ly),mo=b.t==='H'?{enableMotor:true,motorSpeed:-car.f*8,maxMotorTorque:45}:{};
  if(l.j==='r')return void l.js.push(w.createJoint(new pl.RopeJoint({bodyA:a.b,bodyB:b.b,localAnchorA:ax,localAnchorB:V(b.lx,b.ly),maxLength:1.3})));
  if(leaf(b.t))l.js.push(w.createJoint(l.j==='s'?new pl.WheelJoint({bodyA:a.b,bodyB:b.b,localAnchorA:same,localAnchorB:V(0,0),localAxisA:V(0,1),frequencyHz:4,dampingRatio:.5,...mo}):new pl.RevoluteJoint({bodyA:a.b,bodyB:b.b,localAnchorA:same,localAnchorB:V(0,0),...mo})));
  else if(l.j==='s'){const dx=b.lx-a.lx,dy=b.ly-a.ly,n=[-dy*.42,dx*.42];
   for(const[i,k]of[[1,1],[-1,-1],[1,-1],[-1,1]])l.js.push(w.createJoint(new pl.DistanceJoint({bodyA:a.b,bodyB:b.b,localAnchorA:V(ax.x+n[0]*i,ax.y+n[1]*i),localAnchorB:V(b.lx+n[0]*k,b.ly+n[1]*k),length:Math.hypot(dx+n[0]*(k-i),dy+n[1]*(k-i)),frequencyHz:5,dampingRatio:.35,collideConnected:false})))}
  else{const mid=V((a.lx+b.lx)/2,(a.ly+b.ly)/2);l.js.push(w.createJoint(new pl.WeldJoint({bodyA:a.b,bodyB:b.b,localAnchorA:mid,localAnchorB:mid,referenceAngle:0})))}}
 unjoin(l){for(const j of l.js)this.w.destroyJoint(j);l.js=[]}
 rootLink(p){return p.car.links.find(l=>l.st!=='cut'&&p.car.parts[l.b].b===p.b&&p.car.parts[l.a].b!==p.b)}
 hurt(p,d,by,kind,share=true){if(!p.alive||this.over)return;const car=p.car;
  if(kind==='ram'){if(car.guard>0)d*=.2;if(car.full>0)d*=FULL;const l=!p.loose&&this.rootLink(p);
   if(l&&l.j==='s')d*=SPR;
   else if(l&&l.j==='r')d*=.8;
   else if(l&&l.j==='m'){d*=.8;if(d>9&&l.st==='on'){this.unjoin(l);l.st='off';l.off=.7;this.ev.push({k:'pop',p})}}
   else if(share&&!p.loose){const n=car.welds.map(w=>w[0]===p.i?w[1]:w[1]===p.i?w[0]:-1).filter(i=>i>=0&&car.parts[i].alive);
    if(n.length&&d>2){for(const i of n)this.hurt(car.parts[i],d*.3/n.length,by,kind,false);d*=.7}}}
  const rl=kind==='ram'&&this.rootLink(p);
  if(kind==='ram'&&share&&!p.loose&&p!==car.core&&d>2&&!(rl&&rl.j==='r')){
   // 1回の激突で終わらないように、響く分には1秒あたりの上限をつける
   if(this.t-(car.jt||-9)>1){car.jt=this.t;car.js=0}const j=Math.min(d*JOLT,CAP-car.js);car.js+=j;if(j>0)this.hurt(car.core,j,by,kind,false)}
  d=Math.min(d,p.hp);p.hp-=d;if(by)by.dealt[kind]+=d;if(d>1.5)this.ev.push({k:'dmg',p,d,...this.xy(p)});
  if(p.hp<=0){p.dead=true;this.dirty=true}}
 xy(p){const a=this.at(p);return{x:a.x,y:a.y}}
 // 壊れた部品を外し、切り離された所を別の物体に分ける
 rebuild(car){
  for(const p of car.parts)if(p.dead&&p.alive){p.alive=false;if(!car.first&&!p.loose)car.first=p.t;this.ev.push({k:'break',p,...this.xy(p)});if(p.t==='A')this.blast(p);p.b.destroyFixture(p.fx);p.fx=null}
  car.welds=car.welds.filter(w=>car.parts[w[0]].alive&&car.parts[w[1]].alive);
  for(const l of car.links)if(l.st!=='cut'&&!(car.parts[l.a].alive&&car.parts[l.b].alive)){this.unjoin(l);l.st='cut'}
  for(const b of new Set(car.parts.filter(p=>p.b).map(p=>p.b))){
   const mem=car.parts.filter(p=>p.b===b&&p.alive);if(!mem.length){if(!car.parts.some(p=>p.b===b&&p===car.core)){this.w.destroyBody(b);car.parts.forEach(p=>{if(p.b===b)p.b=null})}continue}
   const left=new Set(mem),comps=[];while(left.size){const s=[left.values().next().value];left.delete(s[0]);for(const p of s)for(const w of car.welds){const o=w[0]===p.i?w[1]:w[1]===p.i?w[0]:-1,q=o>=0&&car.parts[o];if(q&&left.has(q)){left.delete(q);s.push(q)}}comps.push(s)}
   if(comps.length<2)continue;comps.sort((a,b)=>b.includes(car.core)-a.includes(car.core));
   for(const s of comps.slice(1)){const n=this.w.createBody({type:'dynamic',position:b.getPosition(),angle:b.getAngle(),angularDamping:.6}),ls=car.links.filter(l=>l.st==='on'&&(s.includes(car.parts[l.a])||s.includes(car.parts[l.b])));
    ls.forEach(l=>this.unjoin(l));const v=b.getLinearVelocityFromWorldPoint(this.at(s[0]));
    for(const p of s){b.destroyFixture(p.fx);p.b=n;this.fix(p)}n.setLinearVelocity(v);n.setAngularVelocity(b.getAngularVelocity());ls.forEach(l=>this.join(car,l))}}
  // 運転席とつながっていない物は残骸
  const ok=new Set([car.core]),q=[car.core];for(const p of q){const add=o=>{if(o.alive&&!ok.has(o)){ok.add(o);q.push(o)}};
   for(const w of car.welds){if(w[0]===p.i)add(car.parts[w[1]]);if(w[1]===p.i)add(car.parts[w[0]])}
   for(const l of car.links)if(l.st!=='cut'){if(l.a===p.i)add(car.parts[l.b]);if(l.b===p.i)add(car.parts[l.a])}}
  for(const p of car.parts)if(p.alive&&!p.loose&&!ok.has(p)){p.loose=true;p.gone=2.2;if(!p.shot)this.noHit(p)}}
 blast(p){const o=this.xy(p);this.ev.push({k:'blast',tint:p.q.tint,...o});for(const c of this.cars)for(const q of c.parts)if(q.alive&&q.b&&q!==p){const a=this.at(q),dx=a.x-o.x,dy=a.y-o.y,d=Math.hypot(dx,dy),R=p.q.rad||3.4;if(d<R){const k=1-d/(R*1.12);q.b.applyLinearImpulse(V(dx/(d+.3)*7*k,(dy/(d+.3)*4+2)*k),a,true);if(!q.loose)this.hurt(q,(c===p.car?14:p.q.blast||85)*k,this.foe(c),'shot')}}}
 noHit(p){if(p.fx)p.fx.setFilterData({groupIndex:0,categoryBits:4,maskBits:1});} 
 front(car){let m=-1e9;for(const p of car.parts)if(p.alive&&!p.loose)m=Math.max(m,this.at(p).x*car.f);return m*car.f}
 gap(){return this.front(this.cars[1])-this.front(this.cars[0])-1}
 foe(car){return this.cars[1-car.id]}
 canUse(car){if(car.used)return false;if(car.sp==='salvo')return car.parts.some(p=>p.alive&&!p.loose&&(p.t==='G'||p.t==='M'));if(car.sp==='eject')return car.parts.some(p=>p.alive&&!p.loose&&p.t!=='T'&&p.c>car.core.c);return true}
 special(car){if(this.over||!this.canUse(car))return false;car.used=true;this.ev.push({k:'sp',car});
  if(car.sp==='boost')car.boost=1.2;if(car.sp==='shield')car.full=2.5;
  if(car.sp==='salvo')for(const p of car.parts)if(p.t==='G'||p.t==='M'){p.burst=3;p.cd=0}
  if(car.sp==='eject'){const c0=car.core.c,s=car.parts.filter(p=>p.alive&&!p.loose&&p.c>c0);for(const p of s)p.shot=true;
   car.welds=car.welds.filter(w=>(car.parts[w[0]].c>c0)===(car.parts[w[1]].c>c0));
   for(const l of car.links)if(l.st!=='cut'&&(car.parts[l.a].c>c0)!==(car.parts[l.b].c>c0)){this.unjoin(l);l.st='cut'}
   this.rebuild(car);const v=car.core.b.getLinearVelocity();for(const b of new Set(s.map(p=>p.b)))if(b)b.setLinearVelocity(V(v.x+car.f*13,v.y+1))}
  return true}
 fire(p){const car=p.car,f=car.f,o=this.at(p),foe=this.xy(this.foe(car).core),a0=p.b.getAngle();
  if(p.t==='G'){let a=Math.atan2(foe.y-o.y+.4,Math.abs(foe.x-o.x));a=Math.max(-.2,Math.min(.2,a));a=f>0?a0+a:Math.PI+a0-a;
   this.shots.push({t:'G',car,x:o.x+Math.cos(a)*.7,y:o.y+Math.sin(a)*.7,vx:Math.cos(a)*17,vy:Math.sin(a)*17,d:p.q.dmg||GUN,look:p.q.look,life:4});const k=p.q.rec??2.2;p.b.applyLinearImpulse(V(-Math.cos(a)*k,-Math.sin(a)*k),o,true)}
  else if(p.t==='J')car.jet=1.4;
  else if(p.t==='L')car.cheer=1.5;
  else if(p.t==='P'){const e=this.foe(car);let near=null,nd=9;for(const x of e.parts)if(x.alive&&!x.loose&&x.b){const y=this.at(x),d=Math.hypot(y.x-o.x,y.y-o.y);if(d<nd){nd=d;near=x}}this.shove(e,f*6.5,2);if(near)this.hurt(near,9,car,'shot');this.ev.push({k:'punch',x:o.x+f*1.6,y:o.y})}
  else if(p.t==='Q'){const c=this.at(this.foe(car).core),v=this.foe(car).core.b.getLinearVelocity();this.shots.push({t:'Q',car,x:c.x+v.x*.7,y:c.y+7,vx:0,vy:-3,d:16,life:4})}
  else if(p.t==='E'){const e=this.foe(car);e.emp=p.q.dur||1.6;for(const l of e.links)if(l.j==='m'&&l.st==='on'){this.unjoin(l);l.st='off';l.off=1.4}this.ev.push({k:'emp',car:e,...this.xy(e.core)})}
  else if(p.t==='O')this.shots.push({t:'O',car,x:o.x+f*.6,y:o.y+.3,vx:p.b.getLinearVelocity().x+f*7,vy:4,d:0,drag:p.q.drag,look:p.q.look,life:4});
  else if(p.t==='Y'){const a=Math.max(-.35,Math.min(.35,Math.atan2(foe.y-o.y,Math.abs(foe.x-o.x))));this.shots.push({t:'Y',car,p,x:o.x+f*.6,y:o.y,vx:f*Math.cos(a)*22,vy:Math.sin(a)*22,d:9,life:1.2})}
  else this.shots.push({t:'M',car,x:o.x,y:o.y+.6,vx:f*1.5,vy:5,d:p.q.dmg||MIS,spd:p.q.spd||9,turn:p.q.turn||3.2,tint:p.q.tint,life:p.q.life||6});
  p.kick=1;this.ev.push({k:'fire',t:p.t,x:o.x+f*.7,y:o.y})}
 shove(car,vx,vy){for(const b of new Set(car.parts.filter(q=>q.alive&&!q.loose&&q.b).map(q=>q.b))){const v=b.getLinearVelocity();b.setLinearVelocity(V(v.x*.3+vx,v.y+vy))}}
 boom(s,x,y,part){
  if(s.t==='O'){s.life=0;this.oil.push({x,car:s.car,life:7,drag:s.drag||2.2,glue:!!s.look});this.ev.push({k:'splat',x,y});return}
  if(s.t==='Y'){s.life=0;if(part){this.hurt(part,s.d,s.car,'shot');this.ties.push({a:s.p,b:part,t:3});this.ev.push({k:'hook',x,y})}return}
  if(s.t==='Q'){s.life=0;this.ev.push({k:'tarai',x,y});if(part){this.hurt(part,s.d,s.car,'shot');part.b.applyLinearImpulse(V(0,-4),V(x,y),true)}return}
  if((s.t==='G'||s.t==='M'&&part&&part.q.all)&&part&&part.t==='R'&&!s.back){s.back=true;s.car=part.car;s.vx*=-1;s.vy*=-.5;s.x=x+Math.sign(s.vx)*.1;s.y=y;s.life=3;this.hurt(part,3,null,'shot');this.ev.push({k:'ping',x,y});return}this.ev.push({k:'boom',x,y,big:s.t==='M'});s.life=0;const foe=this.foe(s.car);
  if(s.t==='G'){if(part){part.b.applyLinearImpulse(V(s.vx*.12,s.vy*.12),V(x,y),true);this.hurt(part,s.d,s.car,'shot')}}
  else for(const p of foe.parts)if(p.alive&&!p.loose){const q=this.at(p),d=Math.hypot(q.x-x,q.y-y);if(p===part||d<1.6)this.hurt(p,p===part?s.d:s.d*.45*(1-d/1.8),s.car,'shot')}}
 stepShots(){
  for(const s of this.shots){if(s.life<=0)continue;s.life-=H;const foe=this.foe(s.car);
   if(s.t==='G')s.vy-=2.5*H;else if(s.t==='O')s.vy-=11*H;else if(s.t==='Q')s.vy-=14*H;else if(s.t==='M'){const c=this.at(foe.core),a=Math.atan2(c.y-s.y,c.x-s.x),sp=Math.min(s.spd,Math.hypot(s.vx,s.vy)+7*H);let cur=Math.atan2(s.vy,s.vx),df=Math.atan2(Math.sin(a-cur),Math.cos(a-cur));cur+=Math.max(-s.turn*H,Math.min(s.turn*H,df));s.vx=Math.cos(cur)*sp;s.vy=Math.sin(cur)*sp}
   if(this.wind)s.vx+=this.wind*7*H;
   const nx=s.x+s.vx*H,ny=s.y+s.vy*H;
   const thru=s.t==='O'||s.t==='Y';if(!thru&&foe.full>0){const c=this.at(foe.core);if(Math.hypot(nx-c.x,ny-c.y)<3.4){s.life=0;this.ev.push({k:'block',x:nx,y:ny});continue}}
   const sh=!thru&&!(foe.emp>0)&&foe.parts.find(p=>p.t==='S'&&p.alive&&!p.loose&&p.en>0&&(q=>Math.hypot(nx-q.x,ny-q.y)<(p.q.r||2.7))(this.at(p)));
   if(sh){sh.en-=s.d;s.life=0;this.ev.push({k:'block',x:nx,y:ny});if(sh.en<=0)this.ev.push({k:'shatter',...this.xy(sh)});continue}
   const o=this.shots.find(o=>o.life>0&&o.car!==s.car&&(o.t==='M'||s.t==='M')&&Math.hypot(o.x-nx,o.y-ny)<.7);
   if(o){o.life=s.life=0;this.ev.push({k:'boom',x:nx,y:ny,big:true});continue}
   let hit=null,hx,hy;this.w.rayCast(V(s.x,s.y),V(nx,ny),(fx,pt,n,fr)=>{const p=fx.getUserData();if(p&&(p.car===s.car||p.loose))return -1;hit=p||'g';hx=pt.x;hy=pt.y;return fr});
   if(hit)this.boom(s,hx,hy,hit==='g'?null:hit);else{s.x=nx;s.y=ny}}
  this.shots=this.shots.filter(s=>s.life>0)}
 think(car){if(car.used)return;const g=this.gap(),k=car.sp;
  if((k==='boost'&&g<6)||(k==='shield'&&(g<2||this.shots.some(s=>s.car!==car&&Math.abs(s.x-this.at(car.core).x)<5)))||(k==='salvo'&&g<13)||(k==='eject'&&g<4.5))this.special(car)}
 step(ai=[false,true]){
  this.t+=H;if(!this.tilt&&this.t>TT){this.tilt=true;this.ev.push({k:'tilt'})}if(!this.over)this.cars.forEach((c,i)=>ai[i]&&this.think(c));
  this.gimmick();
  for(const car of this.cars){for(const k of['jet','cheer','hop'])car[k]=Math.max(0,car[k]-H);car.boost=Math.max(0,car.boost-H);car.full=Math.max(0,car.full-H);
   car.emp=Math.max(0,car.emp-H);car.guard=Math.max(0,car.guard-H);car.stuckT=Math.max(0,car.stuckT-H);car.on=0;
   const cb=car.core.b,dir=this.back>0?-1:1;
   for(const p of car.parts)if(p.t==='F'&&p.alive&&p.b)p.b.applyForce(V(0,p.q.lift||14),this.at(p),true);
   for(const l of car.links)if(l.st==='on'&&l.js[0]&&car.parts[l.b].t==='H'&&l.j!=='r')l.js[0].setMotorSpeed(car.emp>0?0:-car.f*8);
   // 下がれない車は、その場でもがく
   if(this.back>0&&car.stuck==='none'&&car.stuckT>0)cb.applyAngularImpulse(Math.sin(this.t*45)*.5,true);
   if(!this.over){for(const p of car.parts){if(!p.alive||p.loose)continue;
     if(p.t==='T'){let g=false;for(let e=p.b.getContactList();e;e=e.next)if(e.contact.isTouching())g=true;p.g2=g;if(g)car.on++;if(g&&this.stage==='spring'&&!car.hop&&Math.abs(Math.abs(p.b.getPosition().x)-4.5)<.8){car.hop=1.4;for(const b of new Set(car.parts.filter(q=>q.alive&&!q.loose&&q.b).map(q=>q.b))){const v=b.getLinearVelocity();b.setLinearVelocity(V(v.x,6.5))}this.ev.push({k:'boing',x:p.b.getPosition().x,y:0})}const wx=p.b.getPosition().x,sl=!p.q.grip&&this.oil.find(o=>o.car!==car&&Math.abs(o.x-wx)<1.5);if(sl&&g){p.oily=.5;cb.applyForceToCenter(V(-cb.getLinearVelocity().x*sl.drag,0),true);g=false}
      if(g&&p.b.getLinearVelocity().x*car.f*dir<7)cb.applyForceToCenter(V(13*(p.q.th||1)*(car.cheer>0?1.4:1)*(this.stage==='slip'&&!p.q.grip?.55:1)*car.f*dir,0),true)}
     if(p.t==='Z'&&!p.woke&&car.core.hp<car.core.max*.5){p.woke=true;car.boost=1.1;this.foe(car).emp=1.4;this.ev.push({k:'bark',...this.xy(p)})}
     const ar=ARMS[p.t]&&p.q;if(ar&&!(car.emp>0)){p.cd-=H;if(p.cd<=0&&(p.ammo>0||p.burst)&&(!ar.near||this.gap()<ar.near)&&(!ar.range||Math.abs(this.at(this.foe(car).core).x-this.at(p).x)<ar.range)){if(!p.burst)p.ammo--;this.fire(p);if(p.burst>1){p.burst--;p.cd=.14}else{p.burst=0;p.cd=ar.cd}}}}
    // 動けなくなっても決着がつくように、後半は机が真ん中へ傾いて押し合う
    if(this.tilt)cb.applyForceToCenter(V(TILT*car.f*dir,0),true);
    if(car.jet>0)cb.applyForceToCenter(V(70*car.f,0),true);
    if(car.boost>0)cb.applyForceToCenter(V(150*car.f,0),true)}
   for(const l of car.links)if(l.st==='off'){l.off-=H;const a=car.parts[l.a],b=car.parts[l.b];if(!a.b||!b.b||l.off>0)continue;
     const tgt=a.b.getWorldPoint(leaf(b.t)?V(b.lx0,b.ly0):V(b.lx,b.ly)),q=this.at(b),dx=tgt.x-q.x,dy=tgt.y-q.y,d=Math.hypot(dx,dy);
     if(d<.35){b.b.setTransform(leaf(b.t)?tgt:a.b.getPosition(),a.b.getAngle());b.b.setLinearVelocity(a.b.getLinearVelocity());b.b.setAngularVelocity(0);l.st='on';this.join(car,l);this.ev.push({k:'snap',x:q.x,y:q.y})}
     else if(l.off<-6){l.st='cut';this.dirty=true}
     else{const v=a.b.getLinearVelocity(),sp=Math.min(11,3+d*5);b.b.setLinearVelocity(V(v.x+dx/d*sp,v.y+dy/d*sp))}}
   for(const p of car.parts)if(p.loose&&p.alive&&p.gone!==undefined){p.gone-=H;if(p.gone<=0){p.alive=false;if(p.fx){p.b.destroyFixture(p.fx);p.fx=null}}}}
  // 物理だけだと両者の傷が同じになり、速さやブーストの意味が消えるので、速く突っ込んだ側を有利にする
  const v=this.cars.map(c=>Math.max(0,c.core.b.getLinearVelocity().x*c.f)+.5);this.cars.forEach((c,i)=>c.pow=(.6+.8*v[i]/(v[0]+v[1]))*(c.boost>0?BST:1));
  this.oil.forEach(o=>o.life-=H);this.oil=this.oil.filter(o=>o.life>0);
  // もり：刺さっている間、両方を引き寄せる
  this.ties=this.ties.filter(t=>{t.t-=H;if(t.t<=0||!t.a.alive||!t.b.alive||t.a.loose||t.b.loose)return false;const a=t.a.car,b=t.b.car,g=this.gap();if(g>.3&&!this.over){a.core.b.applyForceToCenter(V(a.f*30,0),true);b.core.b.applyForceToCenter(V(b.f*55,0),true)}return true});
  this.hits=[];this.w.step(H,10,6);
  let mj=0,mx,my;this.touch=false;
  for(const[a,b,J,x,y]of this.hits){if(this.over)break;this.touch=true;
   for(const[p,o]of[[a,b],[b,a]]){let d=Math.max(0,J-2.5)*RAM*o.q.out*p.q.inn*o.car.pow*(o.shot&&o.loose?2.2:1);if(o.t==='D'&&!p.shot)d+=(o.q.grind||16)*H;
    if(o.q.pico&&J>2&&!(o.pc>this.t)){o.pc=this.t+.5;this.shove(p.car,o.car.f*5.5,1.5);this.ev.push({k:'pico',x,y})}
    if(p.t==='X'&&d>8&&!p.loose){p.hp=0;p.dead=true;this.dirty=true;p.car.guard=.3;this.hurt(o,22,p.car,'ram');this.ev.push({k:'blast',small:true,...this.xy(p)});for(const c of this.cars)for(const b of new Set(c.parts.filter(q=>q.alive&&q.b).map(q=>q.b))){const v=b.getLinearVelocity();b.setLinearVelocity(V(-c.f*4.5*(p.q.kb||1),v.y+1))}continue}
    const sh=d>5&&p.car.parts.find(q=>q.t==='S'&&q.alive&&!q.loose&&q.en>0);if(sh&&!(p.car.emp>0)){sh.en=0;this.ev.push({k:'shatter',...this.xy(sh)})}
    if(d>0)this.hurt(p,d,o.car,'ram')}
   if(J>mj){mj=J;mx=x;my=y}}
  if(mj>7)this.ev.push({k:'crash',J:mj,x:mx,y:my});
  this.stepShots();
  if(this.dirty){this.dirty=false;this.cars.forEach(c=>this.rebuild(c))}
  // にらみ合いになったら、両方いったん下がって、もう一度ぶつかる
  this.regroup();
  if(!this.over){const[a,b]=this.cars.map(c=>c.core.alive);if(!a||!b)this.end(a?0:b?1:-1,this.fell?'fall':'core');else if(this.t>=LIMIT){const r=this.cars.map(c=>Math.round(c.core.hp)),s=this.cars.map(c=>c.parts.reduce((t,p)=>t+(p.alive&&!p.loose?p.hp:0),0));this.end(r[0]!==r[1]?+(r[1]>r[0]):Math.abs(s[0]-s[1])<1?-1:+(s[1]>s[0]),'time')}}}
 // ステージの仕掛け。どちらか一方だけが得をしないように、両方に同じだけ働く
 gimmick(){if(this.over)return;const all=c=>new Set(c.parts.filter(p=>p.alive&&p.b).map(p=>p.b));
  if(this.stage==='fan'){const s=this.wind0||(this.wind0=this.rnd()<.5?1:-1),d=s*(Math.floor(this.t/3)%2?-1:1);if(d!==this.wind){this.wind=d;this.ev.push({k:'wind',d})}for(const c of this.cars)for(const b of all(c))b.applyForceToCenter(V(b.getMass()*2.4*d,0),true)}
  if(this.stage==='weight'){if(this.t>this.nextDrop){this.nextDrop=this.t+1.7;const c=this.cars[this.dn=1-(this.dn??(this.rnd()<.5?0:1))],b=c.core.b;this.drops.push({x:this.at(c.core).x+b.getLinearVelocity().x*.8+(this.rnd()-.5)*3,t:1.2})}
   for(const o of this.drops){o.t-=H;if(o.t>0)continue;let top=null;for(const c of this.cars)for(const p of c.parts)if(p.alive&&!p.loose){const a=this.at(p);if(Math.abs(a.x-o.x)<.95&&(!top||a.y>top.y))top={p,y:a.y}}this.ev.push({k:'drop',x:o.x,y:top?top.y+.5:this.gy(o.x)});if(top){this.hurt(top.p,26,null,'shot');top.p.b.applyLinearImpulse(V(0,-5),V(o.x,top.y),true)}}this.drops=this.drops.filter(o=>o.t>0)}
  if(this.stage==='edge')for(const c of this.cars)if(this.at(c.core).y<-1.6&&c.core.alive){this.fell=true;this.hurt(c.core,1e4,null,'shot')}}
 // 仕切り直し。タイヤを失った車は下がれないまま残す（壊された結果が見えるのがこのゲームの魅力なので）。
 // ただし両方とも動けず何も起きない時間は作らず、机を早めに傾ける
 state(c){const n=c.parts.filter(p=>p.t==='T'&&p.alive&&!p.loose).length;return !n?'none':!c.on?'flip':n===1?'one':'ok'}
 regroup(){if(this.over)return;const vs=this.cars.map(c=>c.core.b.getLinearVelocity().length()),v=Math.max(...vs),lean=()=>{if(!this.tilt){this.tilt=true;this.ev.push({k:'tilt',early:true})}};
  if(this.back>0){this.back-=H;if(this.back<=0){this.fail=this.gap()<1.2?this.fail+1:0;if(this.fail>1)lean()}return}
  this.idle=this.t>1.5&&v<.5?this.idle+H:0;if(this.idle>.8)lean();
  this.stall=this.gap()<2.5&&v<1.6?this.stall+H:0;if(this.stall<=1)return;
  this.stall=0;this.back=1.15;const st=this.cars.map(c=>this.state(c)),dead=st.map(x=>x==='none'||x==='flip');
  this.cars.forEach((c,i)=>{c.stuck=st[i]==='ok'?'':st[i];c.stuckT=st[i]==='ok'?0:1.5});
  this.ev.push({k:'back',st});if(dead[0]&&dead[1])lean()}
 end(w,why){this.over={w,why};this.ev.push({k:'end',w})}
}
const car=(rows)=>{const o=[];rows.forEach((s,r)=>s.trim().split(/\s+/).forEach((x,c)=>{if(!/^\.+$/.test(x)){const m=/^([A-Z])(\d?)([wsmr]?)$/.exec(x);o.push({t:m[1],v:+m[2]||0,j:m[3]||'w',c,r})}}));return o};
const FOES=[
 {n:'ハコ1号',h:'まずは激突してみよう',sp:'boost',car:car(['.. .. .. .. .. ..','.. .. .. .. .. ..','.. Bw C Bw .. ..','.. Tw .. Tw .. ..'])},
 {n:'モグラ',h:'ドリル2本で突撃してくる',sp:'boost',car:car(['.. .. .. .. .. ..','.. .. C Dw .. ..','.. Bw Bw Bw Dw ..','.. Tw Tw .. .. ..'])},
 {n:'トンカチ',h:'上からハンマーが降ってくる',sp:'boost',car:car(['.. .. .. .. .. ..','.. C Bw Bw Hw ..','.. Bw Bw Bw Ww ..','.. Tw Tw .. .. ..'])},
 {n:'トーチカ',h:'大砲が3門。どう防ぐ？',sp:'salvo',car:car(['.. .. .. .. .. ..','.. .. Gw Gw .. ..','.. C Bw Bw Gw ..','.. Tw .. Tw .. ..'])},
 {n:'ハリネズミ',h:'バリア持ち。体当たりが効く',sp:'shield',car:car(['.. .. .. .. .. ..','.. .. Mw Sw .. ..','.. C Bw Bw Ws ..','.. Tw .. Tw .. ..'])},
 {n:'タルスケ',h:'爆発する樽をぶら下げている',sp:'boost',car:car(['.. .. .. .. .. ..','.. C Bw Bw Ar ..','.. Bw Bw Bw Dw ..','.. Tw Tw Tw .. ..'])},
 {n:'カガミ',h:'大砲は、はね返される',sp:'shield',car:car(['.. .. .. .. .. ..','.. C Bw Rw .. ..','.. Bw Bw Bw Ds ..','.. Tw Tw Tw .. ..'])},
 {n:'オヤカタ',h:'前の部品を飛ばしてくる',sp:'eject',car:car(['.. .. .. .. .. ..','.. C Bw Gs .. ..','.. Bw Bw Bw Bm Dw','.. Tw Tw Tw .. ..'])},
 {n:'ビリビリ',h:'武器とバリアを止めてくる',sp:'salvo',car:car(['.. .. .. .. .. ..','C Ew Gw .. .. ..','Bw Bw Bw Bw Xw ..','Tw Tw .. Tw Ww ..'])},
 {n:'ツリビト',h:'もりで引き寄せて、突き刺す',sp:'boost',car:car(['.. .. .. .. .. ..','C Bw Yw Dw .. ..','Bw Bw Bw Bw Dw ..','Tw Tw .. Tw .. ..'])},
 {n:'フワリ',h:'風船で軽い。油もまく',sp:'boost',car:car(['.. Fw Fw .. .. ..','C Bw Ow Dw .. ..','Bw Bw Bw Bw Dw Dw','Tw Tw .. Tw .. ..'])},
 {n:'ダイオウ',h:'最強の相手。全力で挑もう',sp:'shield',car:car(['Fw Fw .. .. .. ..','C Bw Bw Bw Ds ..','Bw Bw Bw Bw Dw Xw','Tw Tw Tw .. Ww ..'])}];
const SAMPLES=[
 {n:'はじめの車',h:'最初から作れる。まっすぐ突撃',sp:'boost',car:car(['.. .. .. .. .. ..','.. C Bw Ds .. ..','.. Bw Bw Bw Ds ..','.. Tw Tw Tw .. ..'])},
 {n:'砲撃型',h:'近づかれる前に撃ちまくる',sp:'salvo',car:car(['.. .. .. .. .. ..','.. Mw Gw .. .. ..','.. C Bw Gw Wm ..','.. Tw .. Tw .. ..'])},
 {n:'防御型',h:'バリアで弾を防いで近づく',sp:'shield',car:car(['.. .. .. .. .. ..','.. C Sw Ds .. ..','.. Bw Bw Bw Ds ..','.. Tw .. Tw .. ..'])},
 {n:'樽ふりまわし型',h:'ロープの先の樽をぶつける',sp:'boost',car:car(['.. .. .. .. .. ..','C Bw Bw Bw Ar ..','Bw Bw Bw Bw Ws ..','Tw Tw Tw .. .. ..'])},
 {n:'ハンマー型',h:'引き寄せて、たたく',sp:'boost',car:car(['.. .. .. .. .. ..','.. C Yw Bw Hw ..','.. Bw Bw Bw Ws ..','.. Tw .. Tw .. ..'])}];
