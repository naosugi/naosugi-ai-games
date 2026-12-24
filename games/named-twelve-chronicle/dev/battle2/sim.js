// 新しい戦闘のルール（画面なしでも動く）。動かすのは1人、仲間は自動。長さの単位は、画面の高さ340を1画面とした点
const SK={ // c=気力, h=効き目が出る秒, d=動きの長さ
 maai:{n:'飛ばす',nm:'すべては間合いのために',c:2,h:.16,d:.5,col:'#ffc94a',d1:'近くの敵を吹き飛ばす。ためも止める'},
 cover:{n:'かばう',nm:'前に立て',c:1,h:.05,d:.4,col:'#6ab4ff',d1:'5秒、みんなのきずを7割へらす'},
 okari:{n:'必殺',nm:'お借りします',ult:1,col:'#ffd34a',d1:'仲間の力を借りて、敵1体に大きなきず'},
 smoke:{n:'煙玉',nm:'煙に巻く',c:1,h:.22,d:.5,col:'#c0a8ff',d1:'敵みんなの攻撃を、6秒弱める'},
 candy:{n:'回復',nm:'当店特製・元気の飴',c:2,h:.22,d:.5,col:'#7cf0a0',d1:'いちばん弱った仲間を回復'},
 makasete:{n:'必殺',nm:'まかせて！',ult:1,col:'#7cf0a0',d1:'みんなを大きく回復。倒れた仲間も起きる'},
 fire:{n:'火',nm:'火気使用届',c:2,h:.24,d:.6,col:'#ff8a3a',d1:'敵みんなを火柱で打ち上げる'},
 bell:{n:'止める',nm:'おしまいの鐘',c:2,h:.24,d:.6,col:'#ffe08a',d1:'敵みんなを3秒止める。ためも止める'},
 twelve:{n:'必殺',nm:'十二枚つづり',ult:1,col:'#ff9a7a',d1:'申請書12枚の連続攻撃'}};
const UD={
 toma:{n:'ステゴ',hp:340,atk:10,rg:92,v:210,sk:['okari','maai','cover'],ch:[{d:.3,h:.1,m:1},{d:.3,h:.1,m:1.1},{d:.95,h:.18,m:2.4,up:300,dn:1}]},
 mio:{n:'トリケラ',hp:240,atk:8,rg:330,v:190,back:190,sk:['makasete','smoke','candy'],ch:[{d:.34,h:.16,m:1},{d:.34,h:.16,m:1},{d:1.05,h:.24,m:.9,x3:1,dn:1}]},
 rin:{n:'モサ',hp:210,atk:9,rg:370,v:170,back:280,sk:['twelve','fire','bell'],ch:[{d:.36,h:.16,m:1},{d:.36,h:.16,m:1},{d:1.1,h:.26,m:2.5,up:240,dn:1}]},
 goblin:{n:'養殖ゴブリン',hp:300,atk:13,rg:78,v:150,iv:1.5,big:{n:'飛びかかり',w:1.1,m:3,cd:4.5}},
 orc:{n:'養殖オーク',hp:1100,atk:18,rg:96,v:70,iv:2,hv:1,big:{n:'たたきつけ',w:1.5,m:3,cd:5}},
 mage:{n:'はぐれ魔導士',hp:480,atk:14,rg:420,v:60,iv:2.2,big:{n:'黒い火',w:1.9,m:2.4,cd:8,all:1}}};
const DUO={'mio+toma':{nm:'一刀、お買い上げ',a:['toma','お願いします！'],b:['mio','毎度あり！'],k:'buy',m:2.5,hits:[.95,1.03,1.11,1.19,1.27,1.75]},'rin+toma':{nm:'事後承諾',a:['toma','あの、書類は……'],b:['rin','あとで結構です'],k:'after',m:2.5,hits:[1.1,1.3,1.75]},'mio+rin':{nm:'受領印',a:['mio','はんこ、押しちゃって！'],b:['rin','受領しました'],k:'stamp',m:2.4,hits:[1.5]}};
const ULT={okari:{m:2.9,hits:[1.75,2.12]},makasete:{m:2.7,hits:[1.6]},twelve:{m:3.6,hits:[...Array(12)].map((_,i)=>1.5+i*.1).concat(2.95)}};
const WAVES=[['goblin','goblin'],['orc','goblin','mage']];
const KI=5,FLASH=.5; // FLASH=見切れる長さ（ためが終わる前の秒）
let G=null;const EV=[];const emit=(k,o={})=>EV.push({k,...o});
const mk=(id,s,x)=>({id,s,d:UD[id],x,y:0,vx:0,vy:0,hp:UD[id].hp,mx:UD[id].hp,st:'idle',t:0,cd:.4+Math.random()*.8,n:0,ch:.35,g:60,stun:0,frz:0,weak:0,bk:0,bkT:0,big:null,bcd:1.8+Math.random()*1.5,dead:0,buf:null,ln:0});
function start(o={}){G={t:0,u:['toma','mio','rin'].map((k,i)=>mk(k,0,250-i*80)),c:0,ki:3,cb:0,cbT:0,mx:0,sh:0,w:-1,wT:.2,pj:[],over:0,cine:null,idle:0,auto:0,par:0,duo:0,mul:o.mul||1,late:[]};EV.length=0;return G}
const foes=u=>G.u.filter(f=>f.s!==u.s&&!f.dead),al=s=>G.u.filter(u=>u.s===s&&!u.dead),me=()=>G.u[G.c],cl=(v,a,b)=>v<a?a:v>b?b:v;
function tgt(u){const F=foes(u);if(u===me()&&G.tg&&!G.tg.dead)return G.tg;const b=F.filter(f=>f.bk>=1);return(b.length&&!u.s?b:F).sort((p,q)=>Math.abs(p.x-u.x)-Math.abs(q.x-u.x))[0]}
function later(t,f){G.late.push({t,f})}
function hurt(to,by,dmg,o={}){if(to.dead)return;const mine=!to.s?0:1;if(mine&&to.dn>0&&o.nat)return; // 倒れている敵に、ふつうの攻撃は当たらない
 // ダメージの合計に入れるのは、自分の攻撃と、自分がたのんだ加勢・協力技だけ
 const own=mine&&by&&(by===me()||by.call>0||G.cine);
 if(mine){to.bk=Math.min(1,to.bk+(o.bk??.03)*(to.hp<to.mx*.55?1.7:1)*(to.d.hv?.6:1)*(own?1:.35));if(to.bk>=1&&!to.bkT&&!G.cine&&to.hp>dmg){to.bkT=6;emit('ready',{u:to})}
  if(by&&!by.s){by.g=Math.min(100,by.g+(by===me()?2.6:1.2));if(by===me()&&o.nat)G.ki=Math.min(KI,G.ki+.28);for(const a of al(0))if(a!==me())a.ch=Math.min(1,a.ch+.012)}}
 else{dmg*=G.mul?1/G.mul:1;if(by&&by.weak>0)dmg*=.5;if(G.sh>0)dmg*=.3;to.g=Math.min(100,to.g+dmg*.12)}
 if(to.stun>0||to.frz>0)dmg*=1.25;dmg=Math.max(1,Math.round(dmg*(.93+Math.random()*.14)));to.hp-=dmg;if(own){G.cb+=dmg;G.cbT=.7;G.cbN=(G.cbN||0)+1;G.mx=Math.max(G.mx,G.cb)}
 emit('hit',{u:to,by,v:dmg,o});
 // 浮かせ続けられるのは7回まで（それを超えると、しばらくのけぞらない）。仲間の軽い攻撃では、のけぞらない
 const arm=mine&&!o.brk&&(to.big||to.jg>=5||(by!==me()&&!o.up)||(to.d.hv&&!o.up&&!o.big));
 if(!mine&&to.st==='skill')0;else if(mine&&!arm){to.jg=(to.jg||0)+1;to.jT=1.9;to.st='hit';to.t=0}else if(!mine&&(to!==me()||o.big)){to.st='hit';to.t=0}
 const hv=to.d.hv?.45:1;if(arm)0;else if(o.kb)to.vx=o.kb*(to.s?1:-1)*hv;if(arm)0;else if(o.up){to.vy=-o.up*hv;to.y=Math.min(to.y,-1)}else if(to.y<-4)to.vy=Math.min(to.vy,-110);
 if(to.hp<=0){to.hp=0;to.dead=1;to.big=null;to.st='down';to.t=0;to.vy=-260;to.y=Math.min(to.y,-1);to.vx=to.s?230:-120;emit('die',{u:to});if(to.s&&!al(1).length)emit('last',{u:to,final:G.w>=WAVES.length-1})}}
function brk(f,s,q){if(f.big){f.big=null;f.bcd=f.d.big.cd;f.stun=Math.max(f.stun,s);if(!q)emit('stop',{u:f});return 1}}
// ---- 指示 ----
const rec=u=>u.st==='atk'&&u.n===2&&u.t<u.d.ch[2].d; // 3段目のあとの隙（気力を使う技でなら、つなげる）
function busy(u){return u.dead||u.st==='hit'&&u.t<.22||u.st==='atk'&&u.t<u.d.ch[u.n].h+.05||u.st==='skill'&&u.t<SK[u.sk].h+.1}
function tap(u=me(),by=1){if(G.over||G.cine||u.dead)return;if(by)G.idle=0;if(rec(u)){if(u.d.ch[2].d-u.t<.18)u.buf='a';return}if(busy(u)){u.buf='a';return}attack(u)}
function attack(u){const t=tgt(u);if(!t)return;const a=Math.abs(t.x-u.x);if(a>u.d.rg){u.st='run';u.want=1.1;return}u.n=(u.st==='atk'||u.lt>0)&&u.ok?(u.n+1)%3:0;u.ok=u.d.rg>200;u.st='atk';u.t=0;u.hit=0;u.to=t;u.lt=u.n===2?0:.75;emit('swing',{u,n:u.n})}
function skill(i,u=me(),free=0){if(G.over||G.cine||u.dead)return 0;const k=u.d.sk[i],s=SK[k];if(!free){G.idle=0;if(busy(u)){u.buf=i;return 1}}
 if(s.ult){if(u.g<100){emit('no');return 0}u.g=0;return cine('ult',{sk:k,u,nm:s.nm,...ULT[k]})}
 // 見切り：敵が光っている間に技を合わせる。この間は、気力がなくても出せる（光ったのに押せない、をなくす）
 const p=foes(u).filter(f=>f.big&&f.big.t<=FLASH).sort((a,b)=>a.big.t-b.big.t)[0];if(!free&&!p){if(G.ki<s.c){emit('no',{ki:1});return 0}G.ki-=s.c}
 if(p&&!u.s){brk(p,2.4,1);G.ki=Math.min(KI,G.ki+2);u.g=Math.min(100,u.g+22);G.par++;emit('parry',{u,to:p});hurt(p,u,u.d.atk*4.5,{kb:160,up:200,brk:1,big:1,bk:.22})}
 u.st='skill';u.sk=k;u.t=0;u.hit=0;u.lt=.6;emit('skill',{u,sk:k,free,p:!!p});return 1}
function assist(j){const u=G.u[j];if(G.over||G.cine||u.dead||j===G.c)return 0;const b=foes(u).find(f=>f.bk>=1);if(b&&!me().dead)return duo(j,b);if(u.ch<1){emit('no');return 0}u.ch=0;u.call=1.6;G.ki=Math.min(KI,G.ki+1);return skill(pick(u),u,1)}
function pick(u){const w=foes(u).some(f=>f.big);if(u.id==='toma')return w||G.sh>0?1:al(0).some(a=>a.hp<a.mx*.45)?2:1;if(u.id==='mio')return al(0).some(a=>a.hp<a.mx*.6)?2:1;return w?2:1}
function assistAs(j,i){const u=G.u[j];if(G.over||G.cine||u.dead||u.ch<1)return 0;u.ch=0;u.call=1.6;return skill(i,u,1)}
function duo(j,to){const a=me(),b=G.u[j],D=DUO[[a.id,b.id].sort().join('+')];G.duo++;b.ch=Math.min(1,b.ch+.3);return cine('duo',{sk:D.k,u:a.id===D.a[0]?a:b,v:a.id===D.a[0]?b:a,to,nm:D.nm,say:[D.a,D.b],m:D.m,hits:D.hits})}
function swap(j){if(G.over||G.cine||G.u[j].dead||j===G.c)return 0;G.c=j;G.tg=null;G.idle=0;emit('swap',{u:me()});return 1}
function cine(kind,o){G.cine={kind,t:0,i:0,to:o.to||tgt(o.u),...o};for(const f of foes(o.u)){f.big=null;f.bcd=Math.max(f.bcd,2.5)}G.pj=[];G.late=[];emit('cine',{c:G.cine});return 1}
function cineHit(C,i){const L=i===C.hits.length-1,u=C.u,F=foes(u),p=u.d.atk;
 if(C.sk==='okari'){const t=C.to&&!C.to.dead?C.to:F[0];if(t)hurt(t,u,p*(L?6+4.5*al(0).length:5),{kb:L?420:0,up:L?380:0,big:1,brk:1,bk:.2});if(L)for(const f of F)if(f!==t)hurt(f,u,p*4,{kb:260,up:240,brk:1})}
 if(C.sk==='makasete'){for(const a of G.u.filter(a=>!a.s)){if(a.dead){a.dead=0;a.st='idle';emit('rise',{u:a})}const v=Math.round(a.mx*.65);a.hp=Math.min(a.mx,a.hp+v);emit('heal',{u:a,v})}G.ki=KI}
 if(C.sk==='twelve'){if(L)for(const f of F)hurt(f,u,p*6,{up:360,kb:240,big:1,brk:1});else if(F.length)hurt(F[i%F.length],u,p*2.1,{up:120,brk:1,i})}
 if(C.kind==='duo'){const t=C.to;if(!t.dead)hurt(t,u,L?(t.d.hv&&t.hp>t.mx*.6?t.mx*.5:t.hp+40):p*1.6,{kb:L?380:0,up:L?360:140,big:L,brk:1,duo:1,bk:0});if(L){t.bk=0;t.bkT=0;for(const f of F)if(f!==t)hurt(f,u,p*5,{kb:200,up:200,brk:1})}}}
// ---- 1コマ ----
function fxSkill(u,k){const F=foes(u),p=u.d.atk;
 if(k==='maai')for(const f of F){if(f.x-u.x<200){brk(f,1.6);hurt(f,u,p*2.6,{kb:460,up:210,big:1,brk:1})}}
 if(k==='cover')G.sh=5;
 if(k==='smoke')for(const f of F){f.weak=6;for(let i=0;i<2;i++)later(.12+i*.14,()=>hurt(f,u,p*.9,{}))}
 if(k==='candy'){const t=al(0).sort((a,b)=>a.hp/a.mx-b.hp/b.mx)[0];emit('throw',{u,to:t});later(.4,()=>{if(t.dead)return;const v=Math.round(t.mx*.36);t.hp=Math.min(t.mx,t.hp+v);emit('heal',{u:t,v})})}
 if(k==='fire')F.forEach((f,i)=>{emit('pillar',{u:f,dl:i*.09});for(let j=0;j<3;j++)later(.1+i*.09+j*.13,()=>hurt(f,u,p*1.15,{up:j?170:300,brk:0}))});
 if(k==='bell')for(const f of F){brk(f,.1);f.frz=3;hurt(f,u,p*.8,{})}}
function step(dt){if(!G)return;const C=G.cine;if(C){C.t+=dt;while(C.i<C.hits.length&&C.t>=C.hits[C.i])cineHit(C,C.i++);if(C.t>=C.m){G.cine=null;emit('cineEnd',{c:C});if((C.sk==='okari'||C.sk==='buy'||C.sk==='after')&&C.to){const a=C.u;a.x=cl(C.to.x-95,a.x,a.x+260)}}
  for(const u of G.u)phys(u,dt);return}
 G.t+=dt;G.sh=Math.max(0,G.sh-dt);if(G.cbT>0&&(G.cbT-=dt)<=0){G.cb=G.cbN=0}G.idle+=dt;
 for(const l of G.late)l.t-=dt;const R=G.late.filter(l=>l.t<=0);G.late=G.late.filter(l=>l.t>0);R.forEach(l=>l.f());
 const m=me();if(m.dead){const j=G.u.findIndex(u=>!u.s&&!u.dead);if(j>=0)swap(j)}G.ki=Math.min(KI,G.ki+dt*(m.st==='idle'||m.st==='run'?.85:.4));
 if(!al(1).length&&!G.over){G.wT-=dt;if(G.wT<=0){if(++G.w<WAVES.length){WAVES[G.w].forEach((k,i)=>{const f=mk(k,1,900+i*95);f.ln=i;f.hp=f.mx=Math.round(f.mx);G.u.push(f)});G.wT=1.5;emit('wave',{n:G.w})}else{G.over=1;emit('win')}}}
 if(!al(0).length&&!G.over){G.over=-1;emit('lose')}
 for(const u of G.u){u.t+=dt;u.lt=Math.max(0,(u.lt||0)-dt);phys(u,dt);if(u.dead)continue;u.weak=Math.max(0,u.weak-dt);u.call=Math.max(0,(u.call||0)-dt);if(u.dn>0){u.dn-=dt;u.st='down';u.t=.5;if(u.dn<=0){u.st='idle';u.jg=0;u.cd=Math.min(u.cd,.5)}continue}if(u.jT>0&&(u.jT-=dt)<=0)u.jg=0;if(u.bkT>0&&(u.bkT-=dt)<=0){u.bkT=0;u.bk=.35}
  if(u.stun>0){u.stun-=dt;u.st='hit';u.t=.1;continue}if(u.frz>0){u.frz-=dt;continue}
  if(u.st==='hit'){if(u.t>.26&&u.y>=0)u.st='idle';else continue}
  if(u.y<0)continue;u.s?foe(u,dt):ally(u,dt)}
 // 前線：敵は、いちばん前の味方をすり抜けない
 const A=al(0),Z=al(1);if(A.length&&Z.length){const f=A.reduce((p,q)=>q.x>p.x?q:p);for(const z of Z){const o=f.x+70-z.x;if(o>0)z.x+=Math.min(o,500*dt)}}
 for(const p of G.u)for(const q of G.u)if(p!==q&&p.s===q.s&&!p.dead&&!q.dead){const g=p.s?74:60,d=Math.abs(p.x-q.x);if(d<g){const k=p.x<q.x||(p.x===q.x&&p.ln<q.ln)?-1:1;p.x+=k*(g-d)*3*dt}}
 G.pj=G.pj.filter(p=>{p.x+=p.v*dt;p.y+=(p.ty-p.y)*Math.min(1,dt*8);const t=p.to;if(t.dead)return p.x<1500&&p.x>-200;if((p.v>0&&p.x>=t.x-10)||(p.v<0&&p.x<=t.x+10)){hurt(t,p.by,p.dmg,p.o);return 0}return 1})}
function phys(u,dt){if(u.vx){u.x+=u.vx*dt;u.vx*=Math.max(0,1-dt*6);if(Math.abs(u.vx)<8)u.vx=0}if(u.y<0||u.vy<0){u.vy+=950*dt;u.y+=u.vy*dt;if(u.y>=0){if(u.vy>180)emit('land',{u});if(u.s&&!u.dead&&u.vy>180&&!u.d.hv)u.dn=.75;u.y=0;u.vy=0}}u.x=cl(u.x,40,980)}
function shoot(u,m,o,dy=0){const t=u.to&&!u.to.dead?u.to:tgt(u);if(t)G.pj.push({x:u.x+(u.s?-30:34),y:-52+dy,ty:t.y-48,v:u.s?-420:u.id==='mio'?1150:820,to:t,by:u,dmg:u.d.atk*m,o,id:u.id})}
function ally(u,dt){const c=u===me(),t=tgt(u);if(!c||G.auto)u.ch=Math.min(1,u.ch+dt/12);
 if(u.st==='atk'){const a=u.d.ch[u.n];if(!u.hit&&u.t>=a.h){u.hit=1;const o={nat:1,up:a.up,kb:a.dn?170:20,big:u.n===2,n:u.n,dn:a.dn};if(u.d.rg>200){if(a.x3)[-14,0,14].forEach(y=>shoot(u,a.m,o,y));else shoot(u,a.m,o)}else for(const f of foes(u))if(f.x-u.x<u.d.rg+34&&f.x>u.x-20&&!(f.dn>0)){u.ok=1;hurt(f,u,u.d.atk*a.m,o)}}
  if(u.t>=(u.buf==='a'&&u.n===2?a.d:a.h+.05)&&u.buf!=null)return unbuf(u);if(u.t<a.d)return;u.st='idle'}
 if(u.st==='skill'){const s=SK[u.sk];if(!u.hit&&u.t>=s.h){u.hit=1;emit('cast',{u,sk:u.sk});fxSkill(u,u.sk)}if(u.t>=s.h+.1&&u.buf!=null)return unbuf(u);if(u.t<s.d)return;u.st='idle'}
 if(u.buf!=null)return unbuf(u);if(!t||G.over){u.st='idle';return}
 const a=t.x-u.x;if(u.want>0){u.want-=dt;if(a<=u.d.rg-6){u.want=0;return attack(u)}u.st='run';u.x+=430*dt;return}
 // 仲間は自動。動かしている人も、2秒さわらなければ自動で戦う
 if(c&&!G.auto&&G.idle<2&&!u.d.back){u.st='idle';return}
 const F=G.u.find(q=>!q.s&&!q.dead&&!q.d.back),px=u.d.back?cl((F&&F!==u?F.x+90:t.x-60)-u.d.back,70,t.x-150):t.x-u.d.rg+12,g=px-u.x;if(Math.abs(g)>(u.d.back?34:4)&&(u.d.back||a>u.d.rg)){u.st='run';u.x+=Math.sign(g)*Math.min(Math.abs(g),u.d.v*dt);u.dirx=Math.sign(g);if(!u.d.back||Math.abs(g)>90)return}else if(u.st==='run')u.st='idle';
 if(c&&!G.auto&&G.idle<2)return;u.cd-=dt;if(u.cd<=0&&a<=u.d.rg+60){u.to=t;attack(u);u.cd=u.n===2?2.2:.5}}
function unbuf(u){const b=u.buf;u.buf=null;b==='a'?attack(u):(u.st='idle',skill(b,u))}
function foe(u,dt){const t=tgt(u);if(!t)return;const d=u.d,b=d.big;if(u.big){const p=u.big.t;u.big.t-=dt;if(p>FLASH&&u.big.t<=FLASH)emit('flash',{u});if(u.big.t<=0){u.big=null;u.bcd=b.cd;u.st='slam';u.t=0;emit('slam',{u,all:b.all});for(const f of al(0))if(b.all||u.x-f.x<150)hurt(f,u,d.atk*b.m,{big:1,kb:180,up:150})}return}
 if((u.st==='slam'||u.st==='foeatk')&&u.t<.45)return;const a=u.x-t.x;u.bcd-=dt;if(u.bcd<=0&&a<=Math.max(d.rg+14,120)&&!G.u.some(f=>f!==u&&f.big&&!f.dead)){u.big={t:b.w,m:b.w};u.st='wind';u.t=0;emit('warn',{u,n:b.n});return}
 if(a>d.rg){u.st='run';u.x-=d.v*dt;return}u.st='idle';u.cd-=dt;if(u.cd<=0){u.cd=d.iv;u.st='foeatk';u.t=0;if(d.rg>200){u.to=G.u[Math.random()*3|0];if(u.to.dead)u.to=t;shoot(u,1,{})}else later(.14,()=>{if(!u.dead&&u.stun<=0&&!u.frz)hurt(t,u,d.atk,{})})}}
// おまかせ：技と仲間も自動で使う
function autoplay(dt){if(!G||G.cine||G.over)return;G.aT=(G.aT||0)-dt;if(G.aT>0)return;G.aT=.22;const u=me();if(u.dead)return;const F=foes(u);if(!F.length)return;const j=[0,1,2].filter(i=>i!==G.c&&!G.u[i].dead);
 if(F.some(f=>f.bk>=1)&&j.length)return assist(j[0]);if(F.some(f=>f.big&&f.big.t<=FLASH*.6)&&G.ki>=2)return skill(1);if(u.g>=100&&F.length)return skill(0);const r=j.find(i=>G.u[i].ch>=1);if(r!=null)return assist(r);if(G.ki>=4.5)return skill(al(0).some(a=>a.hp<a.mx*.5)?2:1)}
if(typeof module!=='undefined')module.exports={start,step,tap,skill,assist,swap,autoplay,EV,get G(){return G},me,foes,al,UD};
