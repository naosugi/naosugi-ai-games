// 戦闘のルール（画面なしでも動く）。横一直線、歩きとふつうの攻撃は自動、技だけ指示する
const W=800,DT=1/30;
const SK={ // n1=ボタンに出す効き目、nm=技名、c=種類（g守る h回復 s止める a攻撃）、cd=次に使えるまでの秒、n=使える回数、c0=始まってから使えるまでの秒
 maai:{n1:'飛ばす',nm:'すべては間合いのために',c:'s',d:'前へ出て、近くの敵を吹き飛ばす。大技のためも止める。',y:'最初から',w:'ギガノの講習で習った。名前もそのまま使っている。',cd:9},
 cover:{n1:'かばう',nm:'前に立て',c:'g',d:'4秒、仲間への攻撃を引き受ける。受けるきずは、6割へる。',y:'2年目',w:'アンキロに教わった。教わった言葉は、これだけ。',cd:13},
 okari:{n1:'総攻撃',nm:'お借りします',c:'a',d:'敵1体に大きなきず。立っている仲間が多いほど強い。',y:'4年目',w:'ステゴが、初めて自分で名付けた技。',cd:32,c0:14,ult:1},
 guard:{n1:'受ける',nm:'竜鱗・絶対不動陣',c:'g',d:'2.5秒、きずを8割へらす。大技を受けると、強く反撃する。',y:'最初から',w:'テラノが一晩かけて名付けた。',cd:7},
 hold:{n1:'寸止め',nm:'置いとけ',c:'s',d:'近くの敵1体の大技を止め、3秒動けなくする。',y:'3年目',w:'師匠アロの技。テラノは名前を変えたいが、許してもらえない。',cd:12},
 dragon:{n1:'一刀',nm:'終焉竜牙・真魔王断',c:'a',d:'敵1体に、とても大きなきず。',y:'4年目',w:'テラノが、ずっと前から名前だけ決めていた技。',cd:32,c0:14,ult:1},
 candy:{n1:'回復',nm:'当店特製・元気の飴',c:'h',d:'いちばん弱った仲間を、4割ほど回復する。',y:'最初から',w:'トリケラの手作り。体にいいが、甘すぎる。',cd:6,n:4},
 smoke:{n1:'弱める',nm:'煙に巻く',c:'g',d:'5秒、敵みんなの攻撃が半分になる。',y:'2年目',w:'ディプロに教わった。商談でも使うらしい。',cd:10,n:2},
 makasete:{n1:'全回復',nm:'まかせて！',c:'h',d:'みんなを6割回復する。倒れた仲間も、起き上がる。',y:'4年目',w:'トリケラの口ぐせが、そのまま技になった。',cd:40,c0:12,ult:1},
 fire:{n1:'火',nm:'火気使用届',c:'a',d:'2.5秒の詠唱。敵みんなを攻撃する。',y:'最初から',w:'モサは、火を使う前に必ず届けを書く。',cd:7,cast:2.5,fx:'#ff9a4a'},
 bell:{n1:'止める',nm:'おしまいの鐘',c:'s',d:'3秒の詠唱。敵みんなを3秒止める。大技のためも止める。',y:'2年目',w:'兄に教わった。何の合図の鐘なのかは、聞けていない。',cd:12,cast:3,fx:'#ffe08a'},
 twelve:{n1:'大魔法',nm:'十二枚つづり',c:'a',d:'5秒の詠唱。12回続けて攻撃する。',y:'4年目',w:'申請書を12枚重ねた魔法。1枚も省かない。',cd:32,c0:8,cast:5,fx:'#ffb0a0',ult:1}};
const U={
 toma:{n:'ステゴ',hp:260,atk:15,iv:1.3,rg:98,v:90,sk:['maai','cover','okari']},
 teB:{n:'テラノ',hp:250,atk:16,iv:1.5,rg:106,v:85,sk:['guard','hold','dragon']},
 mio:{n:'トリケラ',hp:170,atk:11,iv:1.5,rg:330,v:75,sk:['candy','smoke','makasete']},
 rin:{n:'モサ',hp:150,atk:8,iv:1.8,rg:390,v:65,sk:['fire','bell','twelve']},
 gald:{n:'アンキロ',hp:330,atk:15,iv:1.7,rg:106,v:60,big:{n:'大ぶり',w:1.6,m:2.8,cd:6.5,rg:150}},
 slime:{n:'養殖スライム',hp:110,atk:7,iv:1.4,rg:94,v:60,mon:1},
 goblin:{n:'養殖ゴブリン',hp:100,atk:8,iv:1.2,rg:94,v:120,mon:1,leap:1},
 orc:{n:'養殖オーク',hp:260,atk:13,iv:1.8,rg:100,v:50,mon:1,big:{n:'たたきつけ',w:1.8,m:2.6,cd:8,rg:165}},
 mage:{n:'はぐれ魔導士',hp:120,atk:9,iv:2.2,rg:420,v:45,mon:1,big:{n:'黒い火',w:2.4,m:2.2,cd:9,rg:999,all:1}},
 hound:{n:'養殖オオカミ',hp:120,atk:9,iv:1.2,rg:96,v:130,mon:1,leap:1},
 giga:{n:'ギガノ',hp:900,atk:12,iv:1.6,rg:300,v:70,boss:1}};
const FIGHTS={
 duel:{t:'アンキロとの手合わせ',a:['teB'],e:['gald'],tip:'「大ぶり」がたまったら「受ける」。寸止めなら、出る前に止められる'},
 trio:{t:'3人の役割',a:['toma','mio','rin'],e:['orc','goblin','mage'],k:[1.9,1.4],tip:'剣が守り、弓が支え、魔法が詠唱する'},
 giga:{t:'ギガノ',a:['toma','mio','rin'],e:['giga','slime','hound'],k:[1.45,1.3],tip:'必殺技は止められない。守りきれば、しばらく動けない'}};
function mk(id,s,x){const d=U[id];return{id,s,d,x,hp:d.hp,mx:d.hp,t:.5+x%7/10,cd:(d.sk||[]).map(k=>SK[k].c0||1),left:(d.sk||[]).map(k=>SK[k].n??Infinity),st:'idle',pose:0,guard:0,cover:0,weak:0,stun:0,down:0,cast:null,big:null,bcd:4,leapt:0,ph:0,dead:0,kb:0}}
function start(f,seed=1,o={}){const F=FIGHTS[f],b={f,t:0,u:[],ev:[],over:0,seed,mul:o.mul||1};
 F.a.forEach((k,i)=>b.u.push(mk(k,0,F.a.length>1?250-i*85:260)));F.e.forEach((k,i)=>b.u.push(mk(k,1,F.e.length>1?(f==='giga'?[690,560,610]:[540,610,720])[i]:560)));
 if(F.k)b.u.filter(u=>u.s).forEach(u=>{u.hp=u.mx=Math.round(u.mx*F.k[0]);u.pw=F.k[1]});b.u.filter(u=>!u.s).forEach(u=>{u.hp=u.mx=Math.round(u.mx*b.mul);u.pw=b.mul});return b}
const rnd=b=>{b.seed=(b.seed*16807)%2147483647;return b.seed/2147483647};
const foes=(b,u)=>b.u.filter(x=>x.s!==u.s&&!x.dead),pals=(b,u)=>b.u.filter(x=>x.s===u.s&&!x.dead);
const near=(b,u)=>foes(b,u).sort((p,q)=>Math.abs(p.x-u.x)-Math.abs(q.x-u.x))[0];
const say=(b,k,o)=>b.ev.push({k,t:b.t,...o});
function hurt(b,to,dmg,by,o={}){if(to.dead)return;
 if(!o.nc&&to.s===0){const c=pals(b,to).find(x=>x.cover>0&&x!==to);if(c){say(b,'cover',{u:c,to});hurt(b,c,dmg,by,{...o,nc:1});return}}
 if(by&&by.weak>0)dmg*=.5;if(to.down>0)dmg*=1.6;
 let g=0;if(to.cover>0){g=1;dmg*=.4}if(to.guard>0){g=1;dmg*=.2;if(o.big&&by&&!by.boss){by.stun=2.4;hurt(b,by,to.d.atk*2.6*(to.pw||1),to,{});say(b,'counter',{u:to})}}
 dmg=Math.max(1,Math.round(dmg*(.92+rnd(b)*.16)));to.hp-=dmg;say(b,'hit',{u:to,by,v:dmg,g,big:o.big,hp:Math.max(0,to.hp),w:o.w,i:o.i});
 if(o.kb&&!g){to.kb+=o.kb*(to.s?1:-1)*(to.d.boss?.25:1)}
 if(to.cast&&(o.kb||o.big)&&!g){to.cast=null;say(b,'break',{u:to})}
 if(to.hp<=0){to.hp=0;to.dead=1;to.cast=to.big=null;say(b,'die',{u:to})}}
function stop(b,t){if(t.big&&!t.big.hard){t.big=null;t.stun=1.8;t.bcd=t.d.big?t.d.big.cd:5;say(b,'stop',{u:t});return 1}}
function can(b,u,i){const k=u.d.sk[i];return!b.over&&!u.dead&&u.stun<=0&&!u.cast&&u.cd[i]<=0&&u.left[i]>0&&!(k==='cover'&&pals(b,u).length<2)&&!(k==='candy'&&!pals(b,u).some(x=>x.hp<x.mx))&&!(k==='makasete'&&!b.u.some(x=>x.s===u.s&&x.hp<x.mx))&&!(SK[k].ult&&b.u.some(x=>x.cast&&SK[x.cast.k].ult&&x===u))}
function use(b,u,i){if(!can(b,u,i))return 0;const k=u.d.sk[i],s=SK[k],p=u.pw||1;u.cd[i]=s.cd;u.left[i]--;say(b,'skill',{u,sk:k});
 if(k==='guard')u.guard=2.5;if(k==='cover')u.cover=4;
 const go=t=>{u.x=Math.max(u.x,Math.min(t.x-92,u.x+190))},cine=o=>say(b,'cine',{u,sk:k,n:s.nm,...o});
 if(k==='maai'){go(near(b,u));for(const f of foes(b,u))if(f.x-u.x<155){stop(b,f);hurt(b,f,u.d.atk*1.7*p,u,{kb:130})}}
 if(k==='hold'){const t=near(b,u);go(t);const g=stop(b,t);hurt(b,t,u.d.atk*1.2*p,u);if(!t.dead&&!(t.big&&t.big.hard))t.stun=t.d.boss?1.5:g?3:1.5}
 if(k==='okari'){const t=near(b,u);u.x=Math.max(u.x,t.x-96);cine({to:t});hurt(b,t,u.d.atk*(3.5+2*pals(b,u).length)*p,u,{kb:60})}
 if(k==='dragon'){const t=near(b,u);u.x=Math.max(u.x,t.x-96);cine({to:t});hurt(b,t,u.d.atk*8*p,u,{kb:60})}
 if(k==='makasete'){cine({});for(const t of b.u.filter(x=>x.s===u.s)){if(t.dead){t.dead=0;t.stun=0;say(b,'rise',{u:t})}const v=Math.round(t.mx*.6);t.hp=Math.min(t.mx,t.hp+v);say(b,'heal',{u:t,v,hp:t.hp,sk:k})}}
 if(k==='candy'){const t=pals(b,u).sort((x,y)=>x.hp/x.mx-y.hp/y.mx)[0],v=Math.round(t.mx*.38);t.hp=Math.min(t.mx,t.hp+v);say(b,'heal',{u:t,v,hp:t.hp,sk:k,by:u})}
 if(k==='smoke')foes(b,u).forEach(f=>f.weak=5);
 if(s.cast){u.cast={k,t:s.cast,mx:s.cast}}return 1}
function spell(b,u){const k=u.cast.k,p=u.pw||1;u.cast=null;
 if(k==='twelve'){say(b,'cine',{u,sk:k,n:SK[k].nm});for(let i=0;i<12;i++){const f=foes(b,u);if(!f.length)break;hurt(b,f[i%f.length],u.d.atk*2.6*p,u,{w:i*.06,i})}return}
 say(b,'boom',{u,sk:k});for(const f of foes(b,u)){hurt(b,f,u.d.atk*{fire:4.4,bell:2}[k]*p,u);if(k==='bell'&&!f.dead){stop(b,f);if(!f.big)f.stun=Math.max(f.stun,f.d.boss?1.2:3)}}}
function boss(b,u){ // ギガノ：近いと剣で吹き飛ばし、遠いと魔法。体力がへると必殺技
 const r=u.hp/u.mx;if(u.big||u.down>0)return;
 if((u.ph===0&&r<.68)||(u.ph===2&&r<.36)){u.ph++;u.big={n:'すべては魔王のために',t:4.2,mx:4.2,hard:1,ult:1};say(b,'ult',{u,n:u.big.n});return}
 if(u.ph===3&&u.wake){u.wake=0;u.big={n:'そして、すべては次の一撃のために',t:5,mx:5,re:1};say(b,'ult',{u,n:u.big.n});return}
 const t=near(b,u);u.bcd-=DT;if(u.bcd<=0&&t&&Math.abs(t.x-u.x)<150){u.bcd=5.5;say(b,'sweep',{u});for(const f of foes(b,u))if(Math.abs(f.x-u.x)<170)hurt(b,f,u.d.atk*1.5*(u.pw||1),u,{kb:170})}}
function step(b){if(b.over)return;b.t+=DT;
 for(const u of b.u){if(u.dead)continue;u.pose=Math.max(0,u.pose-DT);
  for(const k of['guard','cover','weak'])u[k]=Math.max(0,u[k]-DT);u.cd=u.cd.map(c=>Math.max(0,c-DT));
  if(u.kb){const d=Math.sign(u.kb)*Math.min(Math.abs(u.kb),520*DT);u.x+=d;u.kb-=d;if(Math.abs(u.kb)<1)u.kb=0}u.x=Math.max(45,Math.min(W-45,u.x));
  if(u.down>0){u.down-=DT;if(u.down<=0){u.down=0;u.wake=1;say(b,'up',{u})}continue}
  if(u.stun>0){u.stun-=DT;continue}
  if(u.cast){u.cast.t-=DT;if(u.cast.t<=0)spell(b,u);continue}
  if(u.d.boss)boss(b,u);
  if(u.big){u.big.t-=DT;if(u.big.t<=0){const g=u.big;u.big=null;
    if(g.re){u.ph=2;u.hp=Math.min(u.hp,u.mx*.35);u.wake=0;say(b,'recharge',{u});continue}
    if(g.ult){say(b,'cine',{u,sk:'maou',n:g.n,to:near(b,u)});for(const f of foes(b,u))hurt(b,f,120,u,{big:1});u.down=6.5;continue}
    const d=u.d.big;u.bcd=d.cd;say(b,'slam',{u,all:d.all});for(const f of foes(b,u))if(d.all||Math.abs(f.x-u.x)<=d.rg)hurt(b,f,u.d.atk*d.m*(u.pw||1),u,{big:1,kb:d.all?0:70})}continue}
  let t=near(b,u);if(!t)continue;if(u.d.leap){u.leapt-=DT;if(u.leapt<=0&&b.t>4){u.leapt=6;const r=foes(b,u).sort((x,y)=>x.x-y.x)[0];u.pose=.28;say(b,'shot',{u,to:r});hurt(b,r,u.d.atk*1.2*(u.pw||1),u)}} // 後ろの人へは、飛びこまずに石を投げる
  if(u.d.big){u.bcd-=DT;if(u.bcd<=0&&Math.abs(t.x-u.x)<=u.d.big.rg){u.big={n:u.d.big.n,t:u.d.big.w,mx:u.d.big.w};say(b,'warn',{u,n:u.big.n});continue}}
  const d=t.x-u.x,a=Math.abs(d);if(a>u.d.rg)u.x+=Math.sign(d)*u.d.v*DT,u.walk=1;else{u.walk=0;if(!u.s&&u.d.rg>200&&a<150&&u.x>70){u.x-=u.d.v*.6*DT;u.walk=1}
   u.t-=DT;if(u.t<=0&&u.guard<=0){u.t=u.d.iv;u.pose=.28;say(b,u.d.rg>200?'shot':'swing',{u,to:t});hurt(b,t,u.d.atk*(u.pw||1),u)}}
 }
 // 体の重なりをほどく
 for(const p of b.u)for(const q of b.u)if(p!==q&&p.s===q.s&&!p.dead&&!q.dead&&Math.abs(p.x-q.x)<72){const m=(72-Math.abs(p.x-q.x))*.08,k=p.x<q.x||(p.x===q.x&&b.u.indexOf(p)<b.u.indexOf(q))?-1:1;p.x+=k*m}
 // 前線：敵は、いちばん前の味方をすり抜けない。押しこまれた側が、少しずつ下がる
 const A=b.u.filter(u=>!u.s&&!u.dead),Z=b.u.filter(u=>u.s&&!u.dead);if(A.length&&Z.length){const f=A.reduce((p,q)=>q.x>p.x?q:p);for(const z of Z){const o=f.x+84-z.x;if(o>0){const m=Math.min(o,420*DT);if(z.x<W-50)z.x=Math.min(W-45,z.x+m);else f.x-=m}}}
 if(!b.u.some(u=>!u.s&&!u.dead))b.over=-1;else if(!b.u.some(u=>u.s&&!u.dead)||(b.f==='giga'&&b.u.find(u=>u.id==='giga').dead))b.over=1;
 if(b.over)say(b,'end',{})}
// おまかせ
function auto(b){const w=b.u.filter(u=>u.s&&!u.dead&&u.big),ult=w.find(u=>u.big.ult),_s=w.find(u=>!u.big.hard);
 for(const u of b.u.filter(x=>!x.s&&!x.dead)){const T=(k,c)=>{const i=u.d.sk.indexOf(k);if(i>=0&&c&&can(b,u,i))use(b,u,i)},n=near(b,u);if(!n)return;
  const soft=_s&&_s.big?_s:null,dn=b.u.find(x=>x.s&&x.down>4),free=!ult&&!soft;
  T('cover',ult&&ult.big.t<1.4);T('guard',(ult&&ult.big.t<1.2)||(soft&&soft.big&&soft.big.t<.8));
  if(!ult){T('maai',soft&&soft.big&&soft.big.t<1.6?soft.x-u.x<290:n.x-u.x<115&&b.t>6&&!w.length&&rnd(b)<.01);T('hold',soft&&soft.big&&soft.big.t<1.3&&soft.x-u.x<290&&u.cd[0]>0)}
  T('makasete',b.u.some(x=>x.s===0&&x.dead)||pals(b,u).reduce((s,x)=>s+x.hp/x.mx,0)/3<.5);T('candy',pals(b,u).some(x=>x.hp/x.mx<(ult?.8:.5)));T('smoke',(ult&&ult.big.t<2)||(b.f!=='giga'&&b.t>8));
  T('okari',dn||free);T('dragon',dn||free);
  if(!ult){T('twelve',true);T('bell',b.f!=='giga'||(soft&&soft.big&&soft.big.t>3.2)||b.t<15);T('fire',true)}}}
if(typeof module!=='undefined')module.exports={U,SK,FIGHTS,start,step,auto,use,can,near,DT};
