// ===== ゲームの 中（動き・わざ・どうぶつ）。画面の 部品（DOM）は ui.js =====
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,R01=Math.random,pickW=a=>{let s=0;for(const e of a)s+=e[1];let k=R01()*s;for(const e of a){k-=e[1];if(k<0)return e[0];}return a[0][0];};
let G=null;              // いまの 冒険
let VW=340,VH=700;       // 見えている 広さ（ドット）
const IN={x:0,y:0,keys:{},stick:null};
const XP_NEED=l=>Math.round(4+l*5.4+l*l*1.15);   // Lv l → l+1 に いる kcal。1回で Lv25〜30 くらい（sim で 合わせた）

// party＝[先頭, 仲間, 仲間]。オババは ひとり
const mem=(ch,i)=>({ch,i,jobs:CHARS[ch].look&&ch!=='obaba'?[CHARS[ch].look]:[],hp:60,down:0,res:0,inv:0,hurt:0,x:i===1?-24:i===2?-34:0,y:i===1?16:i===2?-14:0,dx:1,dy:0,face:1,walk:0,mv:0,digT:0,pop:0});
function newRun(stage,party,o){o=o||{};const seed=o.seed||R01()*1e9|0,S=makeStage(stage,o.hard,seed);const ch=party[0],C=CHARS[ch],u=k=>SV.up[k]||0;
  G={stage,ch,party,own:{},rk:[],rkT:8,rkN:0,buf:{},fresh:0,jobq:[],plan:0,late:[],healT:4,shT:0,hold:null,hard:o.hard?1:0,hz:[],gz:7,falls:0,S,t:0,rt:0,lv:1,xp:0,need:XP_NEED(1),kills:0,won:0,wep:{},pas:{},evo:{},dmgBy:{},loot:[0,0,0,0],kcal:0,ly:0,evi:0,st:'play',
    reroll:u('reroll')*2,leaf:u('leaf'),en:[],gems:[],items:[],pr:[],eb:[],fx:[],num:[],pt:[],tele:[],cubes:[],spawnT:0,shake:0,stop:0,flash:0,dark:0,boss:null,bossN:0,pend:0,chest:0,seed,
    p:{x:0,y:0,dx:1,dy:0,face:1,hp:100,inv:0,hurt:0,walk:0,mv:0,dig:0,digT:0,digCd:0,digX:0,digY:0,pop:0,slow:0}};
  G.m=party.map(mem);G.m[0]=Object.assign(G.p,mem(ch,0),{hp:100});party.forEach((c,i)=>addWeapon(CHARS[c].w,i));calc();for(const a of G.m)if(a.i)a.hp=allyMax();G.p.hp=G.s.hp;G.p.digN=G.s.digMax;if(!o.load&&ch!=='obaba')G.jobq=[0];   // ポテは 出発して すぐ 基本職を えらぶ。仲間と 段を そろえ、2匹目の ぬしの あとに 王に なれる ように
  const st0=u('start')+(G.S.gim==='gold'?4:0);if(st0&&!o.load){G.pend=st0;G.lv+=st0;G.need=XP_NEED(G.lv);}return G;}
const allyMax=()=>G.s.hp*.7,up3=()=>G.m.filter(a=>a.i&&!a.down);
// 3匹に きく 職業が 2匹・3匹と かさなった ときの 強さ（1 → 1.6 → 2.2）。2匹目が むだに ならない ように
const ks=k=>1+.6*Math.max(0,(G.f[k]||0)-1);
function calc(){const u=k=>SV.up[k]||0,P=G.pas,q=(k,f)=>(P[k]||0)*(PASSIVES[k][f]||0);const old=G.s?G.s.hp:0;
  const c={},f=G.f={};for(const a of G.m){for(const k in CHARS[a.ch].m)c[k]=(c[k]||0)+CHARS[a.ch].m[k];a.J={};for(const j of a.jobs){a.J[j]=1;f[j]=(f[j]||0)+1;}}if(f.dan)f.speed=.18*ks('dan');
  const C=k=>(c[k]||0)+(f[k]||0);
  const s=G.s={pow:1+q('fang','pow')+C('pow')+u('pow')*SHOP.pow.v,armor:q('helm','armor')+C('armor')+u('armor')*SHOP.armor.v,dur:1+q('compost','dur')+C('dur'),area:1+q('lantern','area')+q('compost','area')+C('area'),
    cd:Math.max(.42,1-q('staff','cd')-C('cd')),crit:.04+q('wire','crit')+C('crit'),magnet:32*(1+q('stone','magnet')+u('mag')*SHOP.mag.v),amt:Math.max(0,(P.seed||0)-1),bigd:q('drum','bigd'),fresh:1+q('water','fresh'),feast:1+q('pot','feast'),luck:1-q('bell','luck'),speed:88*(1+q('boots','speed')+C('speed')+u('speed')*SHOP.speed.v),
    hp:Math.round((100+(c.hpAdd||0)+u('hp')*SHOP.hp.v)*(1+q('bento','hp')+q('pot','hp')+(f.hp||0))),regen:q('bento','regen')+C('regen'),growth:1+C('growth')+u('growth')*SHOP.growth.v,digCd:Math.max(4,(10-u('dig'))*GS*(f.kDig?1-.35*Math.min(1.6,ks('kDig')):1)*(1-q('feather','digc'))),digMax:1+u('dig2'),digR:128*(1+u('digr')*SHOP.digr.v),digP:(1+u('digp')*SHOP.digp.v)*(f.kDig?1+.6*ks('kDig'):1),ally:.8*(1+u('ally')*SHOP.ally.v+q('glove','allyp')),res:1+u('res')*SHOP.res.v,won:1+u('wonup')*SHOP.wonup.v+q('bell','wonp')};
  if(old&&s.hp>old)G.p.hp+=s.hp-old;}
// つよさの 内訳（画面で 見せる）：[名前, いまの 値, [[もと, 値]…]]
function stats(){const s=G.s,u=k=>(SV.up[k]||0)*SHOP[k].v,P=G.pas,q=(k,f)=>(P[k]||0)*(PASSIVES[k][f]||0);const c=k=>G.m.reduce((a,m)=>a+(CHARS[m.ch].m[k]||0),0),f=k=>k==='speed'&&G.f.dan?.18*ks('dan'):k==='dig'&&G.f.kDig?1:0;
  const pc=v=>(v>0?'+':'')+Math.round(v*100)+'%',src=(L,fm)=>L.filter(x=>Math.abs(x[1])>.001).map(x=>[x[0],fm(x[1])]),n1=v=>(v>0?'+':'')+Math.round(v*10)/10;
  const R=(n,v,k,pf,fm,shop)=>[n,v,src([['道具',pf],['職業',f(k)],['せいかく',c(k)],['道具屋',shop||0]],fm||pc)];
  return [['さいだいHP',String(s.hp),src([['道具',q('bento','hp')+q('pot','hp')],['職業',f('hp')]],pc).concat(src([['せいかく',c('hpAdd')],['道具屋',u('hp')]],n1))],R('わざの 威力',Math.round(s.pow*100)+'%','pow',q('fang','pow'),pc,u('pow')),
    ['わざの 間',Math.round(s.cd*100)+'%',src([['道具',-q('staff','cd')],['職業',-f('cd')],['せいかく',-c('cd')]],pc)],R('わざの 大きさ',Math.round(s.area*100)+'%','area',q('lantern','area')+q('compost','area')),R('のこる 長さ',Math.round(s.dur*100)+'%','dur',q('compost','dur')),
    R('会心の 確率',Math.round(s.crit*100)+'%','crit',q('wire','crit')),R('へらす ダメージ',String(Math.round(s.armor*10)/10),'armor',q('helm','armor'),n1,u('armor')),R('歩く はやさ',Math.round(s.speed/88*100)+'%','speed',q('boots','speed'),pc,u('speed')),
    ['ひきよせる 広さ',Math.round(s.magnet/32*100)+'%',src([['道具',q('stone','magnet')],['道具屋',u('mag')]],pc)],R('作物の kcal',Math.round(s.growth*100)+'%','growth',0,pc,u('growth')),R('1秒の 回復',String(Math.round(s.regen*GS*10)/10),'regen',q('bento','regen'),n1),
    ['穴ほりの 威力',Math.round(s.digP*100)+'%',src([['道具屋',u('digp')]],pc)],['穴ほりの 広さ',Math.round(s.digR/128*100)+'%',src([['道具屋',u('digr')]],pc)],['つぎに もぐれるまで',(s.digCd/GS).toFixed(1)+'秒',src([['職業',f('dig')?-.35:0]],pc).concat(src([['道具屋',-u('dig')]],v=>v+'秒'))]];}
const wPow=k=>Math.round(wst(k).d*G.s.pow*memPow(G.m[G.own[k]||0])),wCd=k=>{const L=wst(k);return L.cd?(L.cd*G.s.cd/GS).toFixed(1)+'秒ごと':'';};
// わざは 1匹 2つまで（オババは ひとりで 5つ）。おぼえる 1匹は、あいて いる なかから 先頭を 先に
const memPow=a=>a.i?G.s.ally:1;   // その 1匹だけの 威力
const wcap=()=>G.m.length>1?2:5,wcnt=i=>Object.values(G.own).filter(o=>o===i).length,freeMem=()=>G.m.findIndex(a=>wcnt(a.i)<wcap());
function addWeapon(k,i){const w=G.wep[k];if(w)w.lv=Math.min(WMAX,w.lv+1);else{G.wep[k]={lv:1,t:.3,a:0};G.own[k]=i!=null?i:Math.max(0,freeMem());}}
const wst=(k)=>{const w=G.wep[k];return G.evo[k]?WEAPONS[k].E:WEAPONS[k].L[w.lv-1];};

// ---- 出す ----
const late=()=>G.S.endless?1+Math.max(0,G.t-480)/420:1;   // おわらない 夜：強さが 出そろった あとも、いつかは 追いつかれる ように
const hpGrow=()=>{const m=G.t/60;return (1+m*.85+m*m*.44)*G.S.hp*late();};      // 時間が たつほど かたく なる。わざが そだつ ぶんと つり合わせる
function spawn(id,x,y,o){o=o||{};const d=o.d||MOBS[id];if(G.en.length>=(o.boss?400:230))return null;const m=mobSprite(id,d);
  if(x==null){[x,y]=edge(o.side);}if(G.S.bound)y=clamp(y,-G.S.bound+6,G.S.bound-4);
  const hp=d.hp*(o.boss?G.S.hp**.5*(.5+G.t/410)*late():hpGrow())*(o.hpK||1);
  const e={id,d,m,x,y,hp,mx:hp,r:Math.max(7,Math.min(m.w,m.h*1.3)*.36),spd:d.spd*(.9+R01()*.2),dmg:d.dmg*G.S.dmg*(1+G.t/60*.09)*late()**.5,kx:0,ky:0,fl:0,slow:0,stun:0,f:1,ph:R01()*TAU,st:0,tm:1+R01()*2,vx:0,vy:0,boss:!!o.boss,cb:0,hit:{},sw:o.sw||0,born:0,guard:o.guard||0,thief:o.thief||0,poT:0};
  if(e.boss){e.r=Math.min(m.w,m.h)*.42;}
  G.en.push(e);return e;}
function edge(side){const s=side==null?R01()*4|0:side,w=VW/2+34,h=VH/2+34,p=G.p;return s===0?[p.x-w,p.y+(R01()*2-1)*h]:s===1?[p.x+w,p.y+(R01()*2-1)*h]:s===2?[p.x+(R01()*2-1)*w,p.y-h]:[p.x+(R01()*2-1)*w,p.y+h];}
const sideRnd=()=>G.S.bound?(R01()*2|0):undefined;     // 貯蔵庫は 上下が かべ なので 左右から
const DEN=()=>G.hard?1.5:1.35;   // 画面に いる 数の めやす
function director(dt){const S=G.S;
  while(G.evi<S.ev.length&&G.t>=S.ev[G.evi][0]){runEvent(S.ev[G.evi]);G.evi++;}
  if(S.bio){const L=Math.min(95,Math.floor(G.t/BIO_T));if(L>G.ly&&!G.boss&&!G.dying){fall(L);return;}}
  if(S.gim==='gold'){goldHill(dt);if(G.st!=='play')return;}
  if(S.layers){const L=Math.min(4,Math.floor(G.t/96));if(L>G.ly&&!G.boss&&!G.dying){fall(L);return;}}
  let w=S.w[0];for(const a of S.w)if(G.t>=a[0])w=a;
  G.spawnT-=dt;if(G.spawnT<=0){G.spawnT=.4;const big=G.boss?(G.last?.35:.55):1;let n=0;for(const e of G.en)if(!e.boss)n++;
    if(n<w[2]*DEN()*big){const k=Math.min(w[3]+((w[2]*DEN()*big-n)/14|0),10);for(let i=0;i<k;i++)spawn(pickW(w[1]),null,null,{side:sideRnd()});}}
  // 遠く はなれた ものは 反対がわの はしへ もどす
  const lx=VW/2+150,ly=VH/2+150;for(const e of G.en){if(e.boss||e.sw||e.guard||e.gold)continue;if(Math.abs(e.x-G.p.x)>lx||Math.abs(e.y-G.p.y)>ly){const [a,b]=edge(sideRnd());e.x=a;e.y=G.S.bound?clamp(b,-G.S.bound+6,G.S.bound-4):b;}}}
function runEvent(E){const [,k,id,n,txt]=E,p=G.p;
  if(txt)UI.banner(txt,k==='dark'?'dark':'warn');
  if(k==='swarm'){se('warn');const a=G.S.bound?(R01()<.5?0:Math.PI):R01()*TAU,R=Math.hypot(VW,VH)/2+40;for(let i=0;i<n;i++){const q=(i-n/2)*17,o=R01()*70;const e=spawn(id,p.x-Math.cos(a)*(R+o)-Math.sin(a)*q,p.y-Math.sin(a)*(R+o)+Math.cos(a)*q,{sw:1,hpK:.8});if(e){e.vx=Math.cos(a)*118;e.vy=Math.sin(a)*118;e.life=(R*2+160)/118;}}}
  if(k==='ring'){se('warn');const R=Math.min(VW*.62,230);for(let i=0;i<n;i++){const a=i/n*TAU;const e=spawn(id,p.x+Math.cos(a)*R,p.y+Math.sin(a)*R,{hpK:.8});if(e){e.born=.8;e.spd*=.75;}}}
  if(k==='gold'){const e=spawn('gold',null,null,{d:GOLD,side:sideRnd()});if(e){e.life=26;e.gold=1;UI.banner('おうごんハリモグラ！ '+GOLD_WON+'ウォン もっている','gold');se('get');}}
  if(k==='dark'){G.dark=9;se('off');}
  if(k==='boss'||k==='last'){G.last=k==='last';for(const e of G.en)if(e.sw)e.sw=0;const d=BOSSES[id];UI.bossIntro(d,G.last,()=>{const a=G.S.bound?0:-Math.PI/2;const e=spawn(id,p.x+Math.cos(a)*(G.S.bound?VW/2+20:0),p.y+Math.sin(a)*(VH/2-40),{d,boss:1});setBars(e);e.tm=1.6;G.boss=e;music(G.last?'lastboss':'boss');});}}
const BIOG=L=>STAGES[G.S.bio[L%24]],curBgm=()=>G.S.layers?LAYERS[G.ly].bgm:G.S.bio?BIOG(G.ly).bgm:G.S.bgm,cnt=k=>{SV.n[k]=(SV.n[k]||0)+1;};
// 床が くずれて 下の 層へ（2の「ひびわれた床」）
function fall(L){G.st='fall';se('crack');const lay=G.S.layers?LAYERS[L]:{bio:BIOG(L),i:L};UI.fall(lay,()=>{for(const e of G.en)if(!e.gold)dropGem(e);G.en=G.en.filter(e=>e.gold);G.rk=[];G.ly=L;G.hz=[];G.gz=6;G.storm=0;G.eb=[];G.tele=[];G.cubes=[];G.pr=[];for(const g of G.gems)g.pull=1;music(curBgm());},()=>{G.st='play';});}

// ---- あてる・たおす ----

function hurtE(e,d,src,kx,ky,o){if(e.dead||e.roar>0||e.hide||e.born>0&&!e.boss&&e.born>.5)return;o=o||{};let c=R01()<G.s.crit;const F=G.f;if(!o.raw)d*=G.s.pow*(.92+R01()*.16)*(c?2:1)*(raging()?1+.7*ks('ber'):1)*(singing()?1+.5*ks('sin'):1)*(G.buf.pow>0?1.5:1);else c=0;
  // その わざを もつ 1匹の 職業の ききめ
  const w=G.own[src]!=null&&!o.raw?G.m[G.own[src]].J:null;if(w){
    if(w.poi){e.poS=e.poT>0?Math.min(12,(e.poS||0)+1):1;e.poT=3;e.poN=Math.min(e.poN||0,.5);}if(w.mfi){e.buT=2;e.buD=Math.max(e.buT>0?e.buD||0:0,d*.4);e.buX=1;}
    if(w.ill&&!e.boss&&e.stun<=0&&R01()<.13){e.stun=1.8;e.zz=1;puff(e.x,e.y-e.m.h*.6,4,['#b89aff','#e8dcff']);}if(w.cur&&R01()<.5)e.cuT=5;}
  if(G.s.bigd&&!o.raw&&(e.boss||e.gold||e.thief||e.big))d*=1+G.s.bigd;
  e.guard=0;if(e.zz&&e.stun>0&&o.wake!==1)d*=1.5;
  if(e.cuT>0&&!o.raw)d*=1.25;
  e.hp-=d;if(!e.boss)e.fl=.09;else if(G.rt>(e.fn||0)){e.fl=.06;e.fn=G.rt+.28;}G.dmgBy[src]=(G.dmgBy[src]||0)+Math.min(d,e.hp+d);if(kx||ky){const k=e.boss?.05:e.d.g>=2?.5:1;e.kx+=kx*k;e.ky+=ky*k;}
  if(SET.num&&!o.mute&&G.num.length<70)G.num.push({x:e.x+(R01()*10-5),y:e.y-e.m.h*.7,v:Math.round(d),c,t:0});
  se('hit');if(e.hp<=0){if(src==='dig')SV.n.dig=(SV.n.dig||0)+1;kill(e);}}
const raging=()=>G.f.ber&&G.p.hp<G.s.hp*.5,singing=()=>G.f.sin&&(G.rt/GS)%8<4,onStage=()=>G.f.kIdl&&(G.rt/GS)%9<4*Math.min(1.3,ks('kIdl'));
// 職業の ききめの 強さの もと（レベルで 伸びる。つよさ・歌などの 倍率は hurtE で かかる）
const jp=()=>28+G.lv*4.2;
function dropGem(e,x,y){const g=e.d.g>=3?3:e.d.g;addGem(x==null?e.x:x,y==null?e.y:y,g);}
function addGem(x,y,k){if(G.gems.length>190){let far=null,fd=0;for(const g of G.gems){const d=Math.abs(g.x-x)+Math.abs(g.y-y);if(g.k===k&&d<90){g.n++;g.v+=GEMS[k].v;g.t=0;return;}}for(const g of G.gems)if(g.k===k){g.v+=GEMS[k].v;g.n++;return;}}
  G.gems.push({x,y,k,n:1,v:GEMS[k].v,vy:-50,z:2,vz:70,t:0});}
function kill(e){if(e.dead)return;if(e.bars>1){barBreak(e);return;}e.dead=1;if(e.boss){bossDead(e);return;}if(e.d.b==='tower'){towerDown(e);return;}if(e.cuT>0){G.fx.push({k:'curse',x:e.x,y:e.y-8,r:50,t:0,T:.4});const x=e.x,y=e.y;G.late.push([.07,()=>blast(x,y-6,50,jp()*1.1,'curse',60)]);}
  if(e.buX&&e.buT>0){const x=e.x,y=e.y,bd=Math.max(e.buD,jp()*.4);G.fx.push({k:'boom',x,y:y-6,r:58,t:0,T:.32});G.late.push([.08,()=>near(x,y-6,58,o=>{o.buT=2;o.buX=1;o.buD=Math.max(o.buD||0,bd);hurtE(o,jp()*.9,'burn',0,0,{raw:1});})]);}G.kills++;const id=e.d.dex||e.id;SV.dex[id]=(SV.dex[id]||0)+1;
  se(e.d.spr==='robot'?'off':'die');puff(e.x,e.y-e.m.h*.4,e.d.g>=2?10:6,e.d.spr==='robot'?['#ffd060','#98a4b0','#fff']:['#fff6e0','#e0d0b8','#c8b090']);G.fx.push({k:'die',m:e.m,f:e.f<0?1:0,x:e.x,y:e.y,vx:e.kx*.4,t:0,T:.26});
  if(e.thief){cnt('thief');for(let i=0;i<7;i++)addGem(e.x+(R01()*54-27),e.y+(R01()*40-20),i?2:3);for(let i=0;i<4;i++)G.items.push(Object.assign(mkItem('won',e.x+(R01()*50-25),e.y+(R01()*40-20)),{v:4,big:1}));se('get');UI.banner('作物を とりかえした','ok');return;}
  if(e.gold){const GW=G.S.gv||GOLD_WON;if(!G.S.gv)dropChest(e.x,e.y);// 100ウォンを まき散らす。しばらくで 消えるので、むれの 中を 拾い集める ことに なる
    const n=20;for(let i=0;i<n;i++){const a=i/n*TAU+R01()*.3,r=24+R01()*86;G.items.push(Object.assign(mkItem('won',e.x+Math.cos(a)*r,e.y+Math.sin(a)*r*.85),{v:GW/n,T:11,big:1,x0:e.x,y0:e.y}));}G.stop=.12;shake(6);puff(e.x,e.y-12,40,['#ffd34d','#fff6c0','#ffb020'],150);G.fx.push({k:'ring',x:e.x,y:e.y-8,r:120,t:0,T:.5,c:'#ffd34d'});se('jack');UI.banner('おうごんハリモグラの '+GW+'ウォン！','jack');return;}
  dropGem(e);const r=R01();if(r<.05)G.items.push(mkItem('won',e.x+6,e.y));else if(r<.05+.0045*(G.f.apo?4*ks('apo'):1))G.items.push(mkItem('bento',e.x+6,e.y));else if(r<.0515+.0045*(G.f.apo?4*ks('apo'):1))G.items.push(mkItem('wind',e.x+6,e.y));else if(r<.0525+.0045*(G.f.apo?4*ks('apo'):1))G.items.push(mkItem('cloud',e.x+6,e.y));}
const mkItem=(k,x,y)=>({k,x,y:G.S.bound?clamp(y,-G.S.bound+8,G.S.bound-8):y,t:0});
const dropChest=(x,y)=>{G.items.push(mkItem('chest',x,y));};
function puff(x,y,n,cols,sp){if(G.pt.length>260)return;for(let i=0;i<n;i++){const a=R01()*TAU,v=(sp||46)*(.4+R01());G.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-14,t:0,T:.28+R01()*.25,c:cols[i%cols.length],s:1+(R01()*3|0)});}}
function shake(v){if(!SET.calm)G.shake=Math.max(G.shake,v);}
// 後半の ぬしは 体力が 2本・3本。1本 なくなる たびに ほえて 立てなおし、怒って すぐ わざを 出す。
// 体力を 増やす だけだと、育って いない ときに 長く つらく なる。強い ときも 見せ場が のこるよう、1回で けずれるのは 1本ぶん まで に する
const BAR_HP=[1,1.15,1.5,1.85];
function setBars(e){const n=G.last?3:G.S.endless?1+Math.min(2,G.bossN/2|0):G.bossN?2:1;e.bars=e.barN=n;e.hp=e.mx=e.mx*BAR_HP[n]/n;}
function barBreak(e){e.bars--;e.hp=e.mx;e.roar=1.5;e.st=2;e.tm=1.5;e.jz=0;e.poT=e.buT=e.cuT=0;G.tele=[];G.eb=[];G.stop=.1;shake(9);se('stomp');se('warn');puff(e.x,e.y-e.m.h*.5,30,['#fff6c0','#ffd34d','#ff6a4a'],150);G.fx.push({k:'ring',x:e.x,y:e.y-e.m.h*.4,r:150,t:0,T:.5,c:'#ff8a5a'});near(e.x,e.y,110,(o,dx,dy)=>{if(o===e||o.boss)return;const q=Math.hypot(dx,dy)||1;o.kx+=dx/q*300;o.ky+=dy/q*300;});
  for(let i=0;i<8;i++)addGem(e.x+(R01()-.5)*110,e.y+(R01()-.5)*80,i%4?2:3);UI.banner(e.bars===1?'ぬしが 本気に なった！':'ぬしが 怒った！','warn');}
// ぬしを 倒した：止まる → 白く 光って ふるえる → はじける → 宝箱（最後の ぬしは 夜明けへ）
function bossDead(e){const id=e.d.dex||e.id;SV.dex[id]=(SV.dex[id]||0)+1;G.kills++;G.bossN++;e.hp=0;G.boss=null;G.eb=[];G.tele=[];G.stop=.35;stopMusic(.2);se(e.d.rob?'off':'stomp');G.dying={e,t:0};
  for(const o of G.en)if(o!==e&&!o.gold&&!o.dead){o.stun=9;}}
function dyingStep(dt){const D=G.dying,e=D.e;D.t+=dt;if((D.n||0)<D.t*9&&D.t<1.5){D.n=(D.n||0)+1;const a=e.x+(R01()-.5)*e.m.w*.8,b=e.y-R01()*e.m.h;G.fx.push({k:'boom',x:a,y:b,r:12+R01()*12,t:0,T:.3});se('boom');shake(3);}
  if(D.t>1.7&&!D.done){D.done=1;G.en=G.en.filter(o=>o!==e);puff(e.x,e.y-e.m.h/2,50,['#fff6c0','#ffd34d','#ff8a3a','#ffffff'],150);G.fx.push({k:'ring',x:e.x,y:e.y-20,r:150,t:0,T:.6,c:'#fff6c0'});shake(8);se('last');for(let i=0;i<(G.last?26:12);i++)addGem(e.x+(R01()-.5)*90,e.y+(R01()-.5)*70,i%3?1:2);
    if(G.last){for(const o of G.en)if(!o.dead){o.dead=1;dropGem(o);puff(o.x,o.y-8,4,['#fff6e0']);}}else{for(const o of G.en)o.stun=Math.min(o.stun,.4);dropChest(e.x,e.y);}}
  if(D.t>2.2&&D.done===1){D.done=2;if(G.last){for(const g of G.gems)g.pull=1;G.st='win';UI.win();}else{music(curBgm());for(const a of G.m)if(a.down)standUp(a);G.jobq=G.m.filter(a=>a.ch!=='obaba'&&nextJobs(a).length).map(a=>a.i);G.plan=G.bossN<4?1:0;}G.dying=null;}}
// ユーカリの葉：時を 止めて 葉が 舞い、まわりの むれを はらう。強さは 相手の かたさに 合わせる（後半でも 立てなおせる ように）。ぬしは 少しだけ
function leafUp(){const p=G.p;G.leaf--;p.hp=G.s.hp*.5;p.inv=3;G.flash=0;G.eb=[];G.stop=.75;G.lfx=G.rt;se('leaf');UI.banner('ユーカリの葉で おきあがった！','leaf');
  G.late.push([.02,()=>{shake(8);for(const r of [90,150,215])G.fx.push({k:'ring',x:p.x,y:p.y-12,r,t:0,T:.4+r/500,c:'#9af0b0'});puff(p.x,p.y-12,40,['#4f9a78','#8ac8a0','#c8f0d8'],190);near(p.x,p.y,210,(e,dx,dy)=>{if(e.gold)return;const q=Math.hypot(dx,dy)||1;hurtE(e,e.boss?e.mx*.06:gimD()*7,'leaf',dx/q*420,dy/q*420,{raw:1,mute:!e.boss});if(!e.boss)e.stun=Math.max(e.stun,1.2);});}]);}
function hurtP(d,src){const p=G.p;if(p.inv>0||p.digT>0||G.st!=='play'||G.dying)return;
  if(G.f.dan&&R01()<Math.min(.6,.35*ks('dan'))){p.inv=.6;G.fx.push({k:'ring',x:p.x,y:p.y-10,r:84,t:0,T:.35,c:'#ff9ad0'});puff(p.x,p.y-10,16,['#ff9ad0','#ffe0f0','#fff'],130);blast(p.x,p.y-6,84,jp()*3*ks('dan'),'dance',150);G.word=[p.x,p.y-34,'ひらり',0];return;}if(G.f.pal&&G.shT<=0){G.shT=8*GS/ks('pal');p.inv=.6;se('rump');G.fx.push({k:'ring',x:p.x,y:p.y-10,r:40,t:0,T:.35,c:'#fff6c0'});G.word=[p.x,p.y-34,'かばった',0];return;}
  d=Math.max(1,d-G.s.armor)*(G.buf.hard>0?.5:1)*(G.f.hwar?Math.max(.5,1-.25*ks('hwar')):1);p.hp-=d;if(G.f.hwar){G.word=[p.x,p.y-34,'はんげき！',0];G.fx.push({k:'rump',x:p.x,y:p.y-8,a:0,r:92,t:0,T:.35,ev:1});se('rump');blast(p.x,p.y-6,92,jp()*4*ks('hwar'),'counter',330);}p.inv=.6;p.hurt=.22;se('hurt');shake(3);G.hitBy=src;if(!SET.calm)G.flash=.16;
  if(p.hp<=0){if(G.leaf>0)leafUp();
    else{p.hp=0;G.st='lose';stopMusic(.3);UI.lose();}}}
// 仲間：やられると ころぶ。先頭が そばに いると 起きる。先頭が たおれたら 冒険は おわり
function hurtA(a,d){if(a.inv>0||a.down||G.p.digT>0||G.dying)return;a.hp-=Math.max(1,d-G.s.armor)*.75*(G.buf.hard>0?.5:1);a.inv=.8;a.hurt=.2;if(a.hp<=0){a.hp=0;a.down=1;a.res=0;G.falls++;se('hurt');UI.banner(CHARS[a.ch].n+'が ころんだ','warn');}}
function standUp(a){a.down=0;a.res=0;a.hp=allyMax()*.6;a.inv=2;se('heal');puff(a.x,a.y-10,12,['#9af0b0','#fff']);}
function allies(dt){const p=G.p;for(const a of G.m){if(!a.i)continue;if(a.inv>0)a.inv-=dt;if(a.hurt>0)a.hurt-=dt;if(a.pop>0)a.pop-=dt;if(a.bump>0)a.bump-=dt;
    if(a.down){if(Math.hypot(p.x-a.x,p.y-a.y)<38&&p.digT<=0){a.res+=dt/2*G.s.res;if(a.res>=1){cnt('res');standUp(a);}}else a.res=Math.max(0,a.res-dt*.4);if(Math.hypot(p.x-a.x,p.y-a.y)>VH*.8){a.x=p.x;a.y=p.y+20;}continue;}
    a.hp=Math.min(allyMax(),a.hp+dt*(1.2+G.s.regen));
    const s=a.i===1?1:-1;let tx=p.x-p.dx*27-p.dy*s*34,ty=p.y-p.dy*25+p.dx*s*29;if(G.S.bound)ty=clamp(ty,-G.S.bound+14,G.S.bound-4);let vx=tx-a.x,vy=ty-a.y,d=Math.hypot(vx,vy);if(d>230){a.x=tx;a.y=ty;d=0;}
    a.mv=d>5?1:0;if(d>5){const v=Math.min(d*4.2,G.s.speed*(p.digT>0?2:1.35));a.x+=vx/d*v*dt;a.y+=vy/d*v*dt;a.walk+=dt*11;if(Math.abs(vx)>3)a.face=vx>0?1:-1;}
    const t=nearest(a.x,a.y,120);if(t){const q=Math.hypot(t.x-a.x,t.y-a.y)||1;a.dx=(t.x-a.x)/q;a.dy=(t.y-a.y)/q;if(k2(CHARS[a.ch].w)){a.dx*=-1;a.dy*=-1;}if(!a.mv)a.face=t.x>a.x?1:-1;}else{a.dx=p.dx;a.dy=p.dy;}}
  if(G.shT>0)G.shT-=dt;for(const k in G.buf)if(G.buf[k]>0)G.buf[k]-=dt;if(G.hold&&(G.hold.t+=dt)>1.2)G.hold=null;if(G.word&&(G.word[3]+=dt)>.7)G.word=null;}
// ---- 職業の じどうの ききめ。ぜんぶ 画面で 見える ----
const bolt=(a,tg,c,d,src,sp)=>G.pr.push({k:'star',x:a.x,y:a.y-14,tg,c,d,src,vx:Math.cos(sp)*150,vy:Math.sin(sp)*150,t:0,T:2,al:a.i?1:0});
function every(a,k,s,dt){a.T=a.T||{};a.T[k]=(a.T[k]==null?s*GS*(.3+a.i*.2):a.T[k])-dt;if(a.T[k]<=0){a.T[k]=s*GS;return true;}return false;}
function healAll(a,v,c){G.fx.push({k:'ring',x:a.x,y:a.y-8,r:74,t:0,T:.6,c});for(const m of G.m){if(m.down)continue;const mx=m.i?allyMax():G.s.hp;if(m.hp<mx-.5){m.hp=Math.min(mx,m.hp+v);G.num.push({x:m.x,y:m.y-30,v:Math.max(1,Math.round(v)),h:1,t:0});puff(m.x,m.y-14,4,['#9af0b0','#e0ffe8']);}}}
function jobStep(dt){const p=G.p;for(const a of G.m){if(a.gold>0)a.gold-=dt;if(a.shadow>0)a.shadow-=dt;}for(let i=G.late.length;i--;){const l=G.late[i];l[0]-=dt;if(l[0]<=0){G.late.splice(i,1);l[1]();}}
  if(p.digT>0||G.dying)return;const D=jp();
  for(const a of G.m){if(a.down||!a.J)continue;const J=a.J;
    if(J.war&&every(a,'war',4,dt)){let n=0;near(a.x,a.y-8,120,e=>{if(!e.boss&&!e.sw){e.tau=a;e.tauT=3;e.stun=Math.max(e.stun,1.1);}hurtE(e,D*1.3,'shout',0,0);n++;});if(n){G.fx.push({k:'ring',x:a.x,y:a.y-8,r:120,t:0,T:.45,c:'#ff9a4a'});a.shout=.6;}}
    if(a.shout>0)a.shout-=dt;
    if(J.mag&&every(a,'mag',1.6,dt)){const ex=new Set();for(let i=0;i<3;i++){const t=nearest(a.x,a.y,230,ex);if(t){ex.add(t);bolt(a,t,'#ffe66a',D*1.05,'star',-Math.PI/2+(i-1)*.8);}}}
    if(J.pri&&every(a,'pri',5,dt))healAll(a,3.5+G.lv*.15,'#8af0a8');
    if(J.hym&&every(a,'hym',5,dt)){healAll(a,1.5+G.lv*.08,'#ffe9a0');G.fx.push({k:'ring',x:a.x,y:a.y-8,r:104,t:0,T:.5,c:'#fff6c8'});blast(a.x,a.y-8,100,D*1.7,'hymn',260);}
    if(J.kAll&&every(a,'kAll',2.8,dt)){const c=['#ff6a6a','#ffa84a','#ffe66a','#7ae07a','#6ac8ff','#7a8aff','#d88aff'],ex=new Set();for(let i=0;i<7;i++){const t=nearest(a.x,a.y,260,ex);if(t)ex.add(t);bolt(a,t,c[i],D*3.8,'rain',i/7*TAU);}healAll(a,2.5+G.lv*.1,'#ffe0ff');se('flute');}
    // いん石は 2つ。こちらへ せまって くる むれを 先に ねらう（遠くに おちると 守りに ならない）
    if(J.kMag&&every(a,'kMag',2.6,dt)){let px=1e9,py=0;for(let m=0;m<2;m++){let b=null,bn=0;for(let i=0;i<12;i++){const e=G.en[R01()*G.en.length|0];if(!e||e.dead||e.hide||!seen(e,-10)||Math.hypot(e.x-px,e.y-py)<90)continue;let n=e.boss?7:0;near(e.x,e.y,66,()=>{n++;});n*=Math.hypot(e.x-p.x,e.y-p.y)<130?1.8:1;if(n>bn){bn=n;b=e;}}if(!b)break;const x=px=b.x,y=py=b.y,w=.5+m*.22;G.fx.push({k:'meteor',x,y,t:-m*.22,T:.5});G.late.push([w,()=>{G.fx.push({k:'boom',x,y:y-6,r:84,t:0,T:.4});se('boom');shake(4);blast(x,y-6,82,D*13,'meteor',150,{stun:1.1});}]);}}
  }
  if(G.f.kAtk&&p.mv>.4){G.run=(G.run||0)+dt;if(G.run>.5){G.atT=(G.atT||0)-dt;if(G.atT<=0){G.atT=.3;let n=0;near(p.x,p.y-8,27,(e,dx,dy)=>{const q=Math.hypot(dx,dy)||1;hurtE(e,D*.5*ks('kAtk'),'charge',dx/q*240,dy/q*240);if(!e.boss)e.stun=Math.max(e.stun,.2);n++;});if(n)se('rump');}}}else G.run=0;
  if(onStage())near(p.x,p.y-8,150,e=>{e.slow=Math.max(e.slow,.2);e.love=.2;});}
const k2=w=>w==='rump';   // おしりアタックは うしろ向きに 出るので、相手に おしりを 向ける

// ---- 危ない 所に ある いいもの（この ゲームの 中心。よける ことより「取りに 行くか」を 楽しむ）----
//  spot 光る土：上で 穴ほりを つかうと 宝。にげる 手段を 宝に つかう 賭け／ box 番人つきの 宝箱：そばに とどまると 開く／ thief 作物どろぼう：追いかける
const LIFE={spot:20,box:22};
function riskDir(dt){if(G.last||G.boss||G.dying)return;G.rkT-=dt;if(G.rkT>0||G.rk.length>1)return;const k=['spot','box','spot','thief'][G.rkN++%4];G.rkT=(9+R01()*4)*G.s.luck;
  let w=G.S.w[0];for(const a of G.S.w)if(G.t>=a[0])w=a;const kind=w[1][0][0],A=R01()*TAU,R=170+R01()*60,p=G.p;let x=p.x+Math.cos(A)*R*(VW>VH?1.4:.9),y=p.y+Math.sin(A)*R*(VW>VH?.8:1.25);if(G.S.bound){y=clamp(y,-G.S.bound+40,G.S.bound-30);x=p.x+Math.sign(x-p.x||1)*R;}
  if(k==='thief'){const d=Object.assign({},MOBS[kind],{b:'flee',dmg:0,spd:82,g:2,dex:kind});const e=spawn(kind,x,y,{d,hpK:3.2,thief:1});if(e){e.life=17;UI.banner('作物どろぼうが にげていく','gold');se('get');UI.tip('thief');}return;}
  const o={k,x,y,t:0,T:LIFE[k],pr:0};G.rk.push(o);se('get');const n=k==='box'?3:5+Math.min(4,G.t/90|0);for(let i=0;i<n;i++){const a=i/n*TAU;spawn(pickW(w[1]),x+Math.cos(a)*46,y+Math.sin(a)*36,{guard:1});}
  if(k==='box'){const d=MOBS[kind],big=Object.assign({},d,{s:d.s*1.6,hp:d.hp,dmg:d.dmg*1.3,spd:d.spd*.85,g:2,dex:kind,b:'chase'});spawn('big_'+kind,x+30,y+8,{d:big,hpK:8,guard:1});const B=G.en[G.en.length-1];if(B)B.big=1;UI.banner('番人が 宝箱を まもっている','gold');}else UI.banner('光る土を 見つけた','gold');}
function riskStep(dt){riskDir(dt);const p=G.p;for(const o of G.rk){o.t+=dt;const d=Math.hypot(p.x-o.x,(p.y-o.y)*1.1);if(d<130)UI.tip(o.k);if(o.k==='box'){if(d<38&&p.digT<=0){o.pr+=dt/1.9;o.in=1;if(o.pr>=1){o.dead=1;cnt('box');G.chest++;UI.tip('box',1);SV.seen.box=1;}}else{o.pr=Math.max(0,o.pr-dt*.35);o.in=0;}}if(o.t>o.T&&!(o.pr>.1))o.dead=1;}G.rk=G.rk.filter(o=>!o.dead);}
function treasure(){const p=G.p,n=1+(G.f.kDig||0);for(let i=0;i<n;i++){const r=R01();let nm,ic;if(r<.5){const k=['pow','cd','hard'][R01()*3|0],T=16*(1+(G.f.apo?.5*ks('apo'):0))*G.s.feast;G.buf[k]=T;nm=FEAST[k].n+'：'+FEAST[k].t;ic=FEAST[k].ic;}
    else if(r<.72){for(let j=0;j<10;j++)G.items.push(Object.assign(mkItem('won',p.x+(R01()*80-40),p.y+(R01()*60-30)),{v:4,big:1}));nm='うまっていた ウォン';ic='won';}
    else if(r<.9){for(let j=0;j<9;j++)addGem(p.x+(R01()*90-45),p.y+(R01()*70-35),j%3?2:3);nm='うまっていた 作物';ic='melon';}
    else{dropChest(p.x+30*(i?-1:1),p.y+6);nm='光る宝箱';ic='seed';}
    UI.banner(nm,'ok');G.hold={ic,t:0};}se('chest');}
function heal(v){const p=G.p,b=p.hp;p.hp=Math.min(G.s.hp,p.hp+v);return p.hp-b;}

// ---- 近くを さがす ----
const cell=new Map(),CS=44,ck=(a,b)=>a*100003+b;
function grid(){cell.clear();for(const e of G.en){if(e.dead||e.hide)continue;const k=ck(Math.floor(e.x/CS),Math.floor(e.y/CS));const c=cell.get(k);if(c)c.push(e);else cell.set(k,[e]);}}
function near(x,y,r,fn){const a0=Math.floor((x-r-30)/CS),a1=Math.floor((x+r+30)/CS),b0=Math.floor((y-r-30)/CS),b1=Math.floor((y+r+30)/CS);for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const c=cell.get(ck(a,b));if(c)for(const e of c)if(!e.dead){const dx=e.x-x,dy=e.y-e.r*.6-y,q=r+e.r;if(dx*dx+dy*dy<q*q)if(fn(e,dx,dy)===false)return;}}}
function nearest(x,y,max,ex){let b=null,bd=(max||1e9)**2;for(const e of G.en){if(e.dead||e.hide||ex&&ex.has(e))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e;}}return b;}
const seen=(e,m)=>Math.abs(e.x-G.p.x)<VW/2+(m||0)&&Math.abs(e.y-G.p.y)<VH/2+(m||0);
function blast(x,y,r,d,src,kb,o){near(x,y,r,(e,dx,dy)=>{const q=Math.hypot(dx,dy)||1;hurtE(e,d,src,dx/q*(kb||0),dy/q*(kb||0),o);if(o&&o.stun&&!e.boss)e.stun=Math.max(e.stun,o.stun);if(o&&o.slow)e.slow=Math.max(e.slow,o.slow);});}

// ---- わざ（U＝いま つかっている 1匹）----
let U=null;
const USE={
  claw(L,ev){const p=U,r=L.r*G.s.area,t=nearest(p.x,p.y,r+26);if(!t)return false;const a=Math.atan2(t.y-p.y,t.x-p.x);se('claw');
    const cut=(an,all)=>{G.fx.push({k:'claw',x:p.x,y:p.y-12,a:an,r,t:0,T:.2,ev,all});let h=0;near(p.x,p.y-10,r,(e,dx,dy)=>{let q=Math.atan2(dy,dx)-an;q=Math.atan2(Math.sin(q),Math.cos(q));if(all||Math.abs(q)<1.15){const m=Math.hypot(dx,dy)||1;hurtE(e,L.d,'claw',dx/m*70,dy/m*70);h++;}});return h;};
    if(ev){const h=cut(a,1);if(h)heal(Math.min(1.2,h*.15));}else{cut(a);if(L.n>1)cut(a+Math.PI);}},
  rump(L,ev){const p=U,r=L.r*G.s.area,b=Math.atan2(-p.dy,-p.dx);let ok=0;const hit=(dx,dy)=>{let q=Math.atan2(dy,dx)-b;q=Math.atan2(Math.sin(q),Math.cos(q));return ev||Math.abs(q)<1.35||dx*dx+dy*dy<700;};
    near(p.x,p.y-8,r*.9,(e,dx,dy)=>{if(hit(dx,dy)){ok=1;return false;}});if(!ok)return false;se('rump');shake(2);p.bump=.2;p.bx=Math.cos(b);p.by=Math.sin(b);G.fx.push({k:'rump',x:p.x,y:p.y-8,a:b,r,t:0,T:.3,ev});
    near(p.x,p.y-8,r,(e,dx,dy)=>{if(!hit(dx,dy))return;const m=Math.hypot(dx,dy)||1;hurtE(e,L.d,'rump',dx/m*250,dy/m*250);if(ev&&!e.boss)e.stun=Math.max(e.stun,.9);});},
  cube(L,ev){const p=U,n=L.n+G.s.amt;if(!ev&&p.mv<.2&&G.cubes.length>3)return false;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(L.r*2.5);G.cubes.push({x:p.x-p.dx*17-p.dy*o,y:p.y-p.dy*13+p.dx*o*.7,r:L.r*G.s.area,d:L.d,t:0,T:L.dur*G.s.dur*(ev?.75:1),z:10,ev,hp:ev?99:9});}se('throw');},
  fire(L,ev){const n=L.n+G.s.amt,ex=new Set();let ok=0;for(let i=0;i<n;i++){let t=nearest(U.x,U.y,VH*.55,ex);if(!t){if(!ok)return false;t=nearest(U.x,U.y,VH*.55);if(!t)break;}ex.add(t);ok=1;const a=Math.atan2(t.y-8-(U.y-14),t.x-U.x)+(i?(R01()-.5)*.2:0);G.pr.push({k:'fire',x:U.x,y:U.y-14,vx:Math.cos(a)*205,vy:Math.sin(a)*205,r:6,d:L.d,br:L.r*G.s.area,t:0,T:1.7,ev});}se('fire');},
  thunder(L,ev){const v=G.en.filter(e=>!e.dead&&seen(e,-6));if(!v.length)return false;const n=L.n+G.s.amt;for(let i=0;i<n;i++){const e=zapTo(v);strike(e,L,ev,i*.05);
      if(ev){let c=e;const ex=new Set([e]);for(let j=0;j<3;j++){const q=nearest(c.x,c.y,90,ex);if(!q)break;ex.add(q);G.fx.push({k:'arc',x:c.x,y:c.y-10,x2:q.x,y2:q.y-10,t:-i*.05,T:.2});hurtE(q,L.d*.5,'thunder',0,0);c=q;}}}se('thunder');},
  flute(L,ev){G.pr.push({k:'wave',u:U,x:U.x,y:U.y-10,r:8,R:L.r*G.s.area,d:L.d,t:0,T:.62,h:new Set(),ev});se('flute');},
  potato(L,ev){const n=L.n+G.s.amt,ex=new Set();let ok=0;for(let i=0;i<n;i++){const t=nearest(U.x,U.y,VH*.5,ex)||(ok?nearest(U.x,U.y,VH*.5):null);if(!t)break;ok=1;ex.add(t);G.pr.push({k:'potato',x:U.x,y:U.y-12,tg:t,r:7*Math.sqrt(G.s.area),d:L.d,b:L.b,t:0,T:3*G.s.dur,h:new Set(),ev,a:R01()*6});}if(!ok)return false;se('throw');},
  corn(L,ev){const n=L.n+G.s.amt*2,p=U,t=nearest(p.x,p.y,170);if(!t)return false;const a=Math.atan2(t.y-8-(p.y-10),t.x-p.x);for(let i=0;i<n;i++){const q=ev?i/n*TAU+R01()*.15:a+((i+.5)/n-.5)*1.5+(R01()-.5)*.12,v=175+R01()*80;G.pr.push({k:'corn',x:p.x+Math.cos(q)*8,y:p.y-10+Math.sin(q)*6,vx:Math.cos(q)*v,vy:Math.sin(q)*v,r:5*G.s.area,d:L.d,t:0,T:(.5+R01()*.14)*Math.sqrt(G.s.dur),ev,a:R01()*6,hn:0,h:new Set()});}se('pop');},
  melon(L,ev){const n=L.n+G.s.amt,t=nearest(U.x,U.y,VH*.6);if(!t)return false;const a0=Math.atan2(t.y-U.y,t.x-U.x);for(let i=0;i<n;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*(n>2?TAU/n:.7);G.pr.push({k:'melon',x:U.x,y:U.y-8,vx:Math.cos(a)*118,vy:Math.sin(a)*118,r:L.r*G.s.area,d:L.d,t:0,T:2.7*G.s.dur,h:new Map(),ev,a:0});}se('roll');},
};
// かみなりは、ぬし・番人を 先に、つぎに こちらへ せまって いる 相手を ねらう。遠くの ばらばらな 相手に おちても 守りに ならない ため
function zapTo(v){let b=null,bs=-1e9;for(let i=0;i<5;i++){const e=v[R01()*v.length|0],s=(e.boss||e.gold||e.big?260:0)-Math.hypot(e.x-U.x,e.y-U.y)+400;if(s>bs){bs=s;b=e;}}return b;}
function strike(e,L,ev,dl){const x=e.x,y=e.y;G.fx.push({k:'bolt',x,y,t:-dl,T:.24,s:R01()*99|0,ev});hurtE(e,L.d*(e.boss||e.gold||e.big?1.5:1),'thunder',0,0);if(!e.boss)e.stun=Math.max(e.stun,1.2);}   // 1匹だけに 重く おちる（まとめて たおす わざと 役目を 分ける）
function weapons(dt){for(const k in G.wep){const w=G.wep[k],ev=!!G.evo[k];U=G.m[G.own[k]||0];if(U.down)continue;
    // 仲間の わざは ひかえめ（先頭が 動く 意味を のこす）。じぶんの 職業で 伸びる
    const L=Object.assign({},wst(k)),al=U.i?1:0,n0=G.fx.length,n1=G.pr.length;L.d*=memPow(U);const ki=U.J&&U.J.kar&&(U.ki||0)%3===2;if(k==='pumpkin'){if(U.J&&U.J.kar)L.d*=1.17;if(U.J&&U.J.kNin)L.n++;}else if(ki)L.d*=WT[k]==='big'?3.4:1.4;
    if(k==='pumpkin'){const on=L.on*G.s.dur;w.cy=((w.cy||0)+dt)%(on+L.off*G.s.cd);w.on=L.off===0||w.cy<on;w.a+=dt*(ev?3.4:2.7);w.k=clamp((w.k||0)+(w.on?dt*4:-dt*4),0,1);
      if(w.k>.5&&G.p.digT<=0){const n=L.n+G.s.amt,r=L.r*G.s.area;w.h=w.h||new Map();for(let i=0;i<n;i++){const a=w.a+i/n*TAU;near(U.x+Math.cos(a)*r,U.y-10+Math.sin(a)*r*.86,14*G.s.area,(e,dx,dy)=>{if((w.h.get(e)||0)>G.rt)return;w.h.set(e,G.rt+.3);const q=Math.atan2(e.y-U.y,e.x-U.x);hurtE(e,L.d,'pumpkin',Math.cos(q)*165,Math.sin(q)*165);});}
        if(w.h.size>300)w.h.clear();if(ev&&R01()<dt*9){const a=R01()*TAU;G.cubes.push({x:U.x+Math.cos(a)*r,y:U.y+Math.sin(a)*r*.86,r:11,d:L.d*.3,t:0,T:1.2,z:0,fire:1,hp:99,src:'pumpkin'});}}continue;}
    w.t-=dt;if(w.t<=0&&G.p.digT<=0){if(USE[k](L,ev)===false)w.t=.12;else{w.t=L.cd*G.s.cd*(G.buf.cd>0?.7:1)*(onStage()?.5:1);
        if(U.J&&U.J.kar){U.ki=(U.ki||0)+1;if(ki){U.gold=.35;G.fx.push({k:'ring',x:U.x,y:U.y-10,r:34,t:0,T:.3,c:'#ffd34d'});}}
        if(U.J&&U.J.kNin){const R=U;U=Object.assign({},R,{x:R.x+(R.face<0?30:-30),y:R.y+4});const L2=Object.assign({},L);L2.d*=.95;USE[k](L2,ev);R.shadow=.5;U=R;}}
      if(al){for(let i=n0;i<G.fx.length;i++)G.fx[i].al=1;for(let i=n1;i<G.pr.length;i++)G.pr[i].al=1;}}}}
function projs(dt){const A=G.pr;for(const q of A){q.t+=dt;
    if(PRJ[q.k]){PRJ[q.k](q,dt);continue;}
    if(q.k==='fire'){q.x+=q.vx*dt;q.y+=q.vy*dt;let hit=0;near(q.x,q.y,q.r,()=>{hit=1;return false;});if(hit||q.t>q.T){q.dead=1;if(hit){G.fx.push({k:'boom',x:q.x,y:q.y,r:q.br,t:0,T:.3});blast(q.x,q.y,q.br,q.d,'fire',120);se('boom');if(q.ev)G.cubes.push({x:q.x,y:q.y+6,r:q.br*.6,d:q.d*.2,t:0,T:1.5*G.s.dur,z:0,fire:1,hp:99,src:'fire'});}}}
    else if(q.k==='wave'){const k=q.t/q.T;q.r=q.R*(1-(1-k)*(1-k));q.x=q.u.x;q.y=q.u.y-10;near(q.x,q.y,q.r,(e,dx,dy)=>{if(q.h.has(e))return;q.h.add(e);const m=Math.hypot(dx,dy)||1;if(q.ev&&!e.boss&&R01()<.45){e.stun=Math.max(e.stun,1.5);e.zz=1;}hurtE(e,q.d,'flute',dx/m*55,dy/m*55,{wake:1});e.slow=Math.max(e.slow,.9);});if(k>=1)q.dead=1;}
    else if(q.k==='potato'){if(!q.tg||q.tg.dead)q.tg=nearest(q.x,q.y,160,q.h)||nearest(q.x,q.y,160);if(!q.tg){q.dead=q.t>.2;continue;}const tx=q.tg.x-q.x,ty=q.tg.y-q.tg.r*.6-q.y,m=Math.hypot(tx,ty)||1,v=230;q.x+=tx/m*v*dt;q.y+=ty/m*v*dt;q.a+=dt*14;
      if(m<q.r+q.tg.r){const e=q.tg;hurtE(e,q.d,'potato',tx/m*130,ty/m*130);q.h.add(e);if(q.ev&&!q.kid&&A.length<120){for(let i=0;i<1;i++)A.push({k:'potato',kid:1,x:q.x,y:q.y,tg:nearest(q.x,q.y,150,new Set([e])),r:4,d:q.d*.35,b:0,t:0,T:1.4,h:new Set([e]),a:0});}
        if(--q.b<0)q.dead=1;else{q.tg=nearest(q.x,q.y,130,q.h);if(!q.tg){q.h.clear();q.h.add(e);q.tg=nearest(q.x,q.y,130,q.h);}if(!q.tg)q.dead=1;}}if(q.t>q.T)q.dead=1;}
    else if(q.k==='star'){if(!q.tg||q.tg.dead)q.tg=nearest(q.x,q.y,200);if(q.tg){const tx=q.tg.x-q.x,ty=q.tg.y-q.tg.r*.6-q.y,m=Math.hypot(tx,ty)||1,h=Math.min(1,dt*(4+q.t*14));q.vx+=(tx/m*260-q.vx)*h;q.vy+=(ty/m*260-q.vy)*h;if(m<q.tg.r+6){hurtE(q.tg,q.d*(q.al?G.s.ally/.8:1),q.src,tx/m*40,ty/m*40);puff(q.x,q.y,4,[q.c,'#fff']);q.dead=1;}}q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>q.T)q.dead=1;}
    else if(q.k==='corn'){const f=1-q.t/q.T*.7;q.x+=q.vx*dt*f;q.y+=q.vy*dt*f;q.a+=dt*9;near(q.x,q.y,q.r,(e)=>{if(q.h.has(e))return;q.h.add(e);hurtE(e,q.d,'corn',q.vx*.22,q.vy*.22);if(++q.hn>=(q.ev?4:2)){q.dead=1;return false;}});if(q.t>q.T||q.dead){if(!q.dead||q.ev)blast(q.x,q.y,(q.ev?20:13)*G.s.area,q.d*.5,'corn',0);q.dead=1;G.fx.push({k:'pop',x:q.x,y:q.y,t:0,T:.2,r:q.ev?11:8});}}
    else if(q.k==='melon'){q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=dt*9;const b=G.S.bound;if(q.x<G.p.x-VW/2+q.r&&q.vx<0||q.x>G.p.x+VW/2-q.r&&q.vx>0)q.vx*=-1;if(q.y<(b?-b:G.p.y-VH/2)+q.r&&q.vy<0||q.y>(b?b:G.p.y+VH/2)-q.r&&q.vy>0)q.vy*=-1;
      near(q.x,q.y,q.r,(e,dx,dy)=>{if((q.h.get(e)||0)>q.t)return;q.h.set(e,q.t+.5);const m=Math.hypot(dx,dy)||1;hurtE(e,q.d,'melon',(dx/m+q.vx/118)*70,(dy/m+q.vy/118)*70);if(q.ev)heal(.12);});if(q.t>q.T){q.dead=1;puff(q.x,q.y,12,['#e8484a','#ff8a8a','#3e8a36']);}}}
  G.pr=A.filter(q=>!q.dead);
  // しかくい フン・もえる 地面
  for(const c of G.cubes){c.t+=dt;if(c.z>0)c.z=Math.max(0,c.z-dt*60);c.n=(c.n||0)-dt;if(c.n<=0){c.n=c.fire?.5:.45;let any=0;near(c.x,c.y-(c.fire?0:4),c.r,(e,dx,dy)=>{const m=Math.hypot(dx,dy)||1;hurtE(e,c.d,c.src||'cube',c.fire?0:dx/m*125,c.fire?0:dy/m*125);any=1;if(!c.fire)c.hp-=1;});if(!any)c.n=.07;}
    if(c.t>c.T||c.hp<=0){c.dead=1;if(!c.fire){puff(c.x,c.y-5,5,['#a07a4e','#6e4f30']);if(c.ev){G.fx.push({k:'boom',x:c.x,y:c.y-6,r:c.r*2.3,t:0,T:.3,c:1});blast(c.x,c.y-6,c.r*2.3,c.d*1.4,'cube',90);se('boom');}}}}
  G.cubes=G.cubes.filter(c=>!c.dead);}

// ---- 穴ほり：もぐって にげる → 出てきて はじきとばす（ウォンバットらしい 回避）----
function startDig(){const p=G&&G.p;if(!G||G.st!=='play'||p.digT>0||p.digN<=0||G.dying)return;p.digT=1.15;p.hx=p.x;p.hy=p.y;p.digN--;if(p.digCd<=0)p.digCd=G.s.digCd;se('dig');p.find=0;for(const o of G.rk)if(o.k==='spot'&&Math.hypot(p.x-o.x,(p.y-o.y)*1.1)<32){o.dead=1;p.find=1;SV.seen.spot=1;UI.tip('spot',1);}puff(p.x,p.y,16,['#8a5a32','#5a3a1e','#b8834a'],70);G.fx.push({k:'hole',x:p.x,y:p.y,t:0,T:6});SV.seen.dig=1;UI.tip('dig',1);}
// 出る ときの 衝撃波：ぬし いがいは 重さに 関係なく 輪の 外まで ふっとぶ。威力は 相手の かたさと いっしょに 伸ばす（後半も きく ように）
// 強い ぶん、つぎに もぐれるまで 10秒（道具屋で 短く・2回 ためられる）
function shock(x,y,r,k){near(x,y,r,(e,dx,dy)=>{const q=Math.hypot(dx,dy)||1,a=dx||dy?Math.atan2(dy,dx):R01()*TAU;hurtE(e,(e.boss?80+G.lv*15:27*hpGrow())*G.s.digP*k,'dig',0,0,{raw:1,mute:k<1});if(e.boss)return;const v=Math.max(420,(r+70-q)*7.2);e.kx=Math.cos(a)*v;e.ky=Math.sin(a)*v;e.sw=0;if(!e.gold&&!e.thief)e.stun=Math.max(e.stun,1);});
  for(const b of G.eb)if(Math.hypot(b.x-x,b.y-y)<r)b.dead=1;}
function digOut(){const p=G.p,r=G.s.digR;p.inv=.7;se('out');se('stomp');shake(9);G.stop=.05;G.fx.push({k:'hole',x:p.x,y:p.y,t:0,T:5});G.fx.push({k:'ring',x:p.x,y:p.y-6,r:r*1.1,t:0,T:.5,c:'#ffe0a0'});G.fx.push({k:'boom',x:p.x,y:p.y-4,r:r*.5,t:0,T:.28,c:1});puff(p.x,p.y,34,['#8a5a32','#5a3a1e','#b8834a','#e0b070'],190);for(let i=0;i<18;i++){const a=i/18*TAU;puff(p.x+Math.cos(a)*r*.8,p.y+Math.sin(a)*r*.7,2,['#b8834a','#e0c090'],50);}p.pop=.35;shock(p.x,p.y-4,r,1);
  for(const a of up3()){a.pop=.35;a.inv=.7;puff(a.x,a.y,10,['#8a5a32','#b8834a'],90);G.fx.push({k:'hole',x:a.x,y:a.y,t:0,T:4});shock(a.x,a.y-4,r*.5,.4);}
  if(G.f.kDig)for(let i=0;i<6*ks('kDig');i++)addGem(p.x+(R01()*110-55),p.y+(R01()*90-45),i%3?0:i?1:2);
  if(p.find){p.find=0;cnt('spot');treasure();}}

// ---- どうぶつの 動き ----
function enemies(dt){const p=G.p,hid=p.digT>0,px=hid?p.hx:p.x,py=hid?p.hy:p.y;   // もぐって いる あいだは 見失って、ゆっくり うろつく（出た ところで 囲まれて いない ように）
  const al=hid?[]:up3();
  for(const e of G.en){if(e.dead)continue;const d0=e.d;e.fl-=dt;if(e.born>0)e.born-=dt;if(e.buT>0){e.buT-=dt;e.buN=(e.buN||0)-dt;if(e.buN<=0){e.buN=.4;hurtE(e,e.buD,'burn',0,0,{raw:1,mute:1});if(e.dead)continue;}}if(e.cuT>0)e.cuT-=dt;if(e.love>0)e.love-=dt;if(e.poT>0){e.poT-=dt;e.poN-=dt;if(e.poN<=0){e.poN=.5;hurtE(e,(1.4+G.lv*.26)*(e.poS||1),'poison',0,0,{raw:1});if(e.dead)continue;}}
    if(e.guard){if((e.x-p.x)**2+(e.y-p.y)**2<8100)e.guard=0;else if((e.x-p.x)**2+(e.y-p.y)**2>640000)e.gone=1;else{e.kx=e.ky=0;e.zz=1;continue;}e.zz=0;}
    if(d0.heal||d0.cheer||d0.b==='tower')support(e,dt);if(e.up>0)e.up-=dt;if(d0.b==='tower')e.kx=e.ky=0;e.kx*=Math.max(0,1-dt*7);e.ky*=Math.max(0,1-dt*7);let vx=0,vy=0,dx=px-e.x,dy=py-e.y;if(e.tauT>0){e.tauT-=dt;if(!hid&&e.tau&&!e.tau.down){dx=e.tau.x-e.x;dy=e.tau.y-e.y;}}let D=Math.hypot(dx,dy)||1;const d=e.d;let sp=e.spd*(e.slow>0?.5:1)*(e.up>0?1.4:1)*(hid&&!e.boss&&d.b!=='flee'?.3:1);e.slow-=dt;
    if(e.stun>0){e.stun-=dt;if(e.stun<=0)e.zz=e.ice=0;}
    else if(e.boss){bossAI(e,dt,dx,dy,D);vx=e.vx;vy=e.vy;}
    else if(e.sw){vx=e.vx;vy=e.vy;e.life-=dt;if(e.life<0){e.gone=1;}}
    else switch(d.b){
      case 'fly':e.ph+=dt*4;vx=dx/D*sp-dy/D*Math.sin(e.ph)*sp*.8;vy=dy/D*sp+dx/D*Math.sin(e.ph)*sp*.8;break;
      case 'hop':e.tm-=dt;if(e.tm<0){e.tm=e.st?.55:.5;e.st=e.st?0:1;if(e.st){e.vx=dx/D*sp*2.3;e.vy=dy/D*sp*2.3;}}if(e.st){vx=e.vx;vy=e.vy;}break;
      case 'charge':e.tm-=dt;if(e.st===0){vx=dx/D*sp*.8;vy=dy/D*sp*.8;if(e.tm<0&&D<170&&D>50&&seen(e,0)){e.st=1;e.tm=.55;}}else if(e.st===1){if(e.tm<0){e.st=2;e.tm=.6;e.vx=dx/D*sp*3;e.vy=dy/D*sp*3;}}else{vx=e.vx;vy=e.vy;if(e.tm<0){e.st=0;e.tm=2.2+R01()*2;}}break;
      case 'shoot':e.tm-=dt;if(D>150){vx=dx/D*sp;vy=dy/D*sp;}else if(D<90){vx=-dx/D*sp*.7;vy=-dy/D*sp*.7;}if(e.tm<0){e.tm=5+R01()*2.4;if(D<230&&seen(e,0)&&G.eb.length<60)G.eb.push({x:e.x,y:e.y-12,vx:dx/D*92,vy:dy/D*92,r:5,d:e.dmg*.8,t:0,T:4,c:d.spr==='robot'||d.pal==='archer'?1:d.pal==='kMage'?2:0});}break;
      case 'flee':{e.life-=dt;e.tm-=dt;if(e.tm<0){e.tm=.7+R01()*.8;const a=Math.atan2(-dy,-dx)+(R01()-.5)*2;e.vx=Math.cos(a);e.vy=Math.sin(a);}const k=D<130?1.25:D>VW*.42?-.8:.5;if(k<0){vx=dx/D*sp;vy=dy/D*sp;}else{vx=e.vx*sp*k;vy=e.vy*sp*k;}if(e.life<0){e.gone=1;if(e.thief)UI.banner('にげられた','dark');}break;}
      case 'tower':break;
      default:vx=dx/D*sp;vy=dy/D*sp;if(d.b==='fast'){e.ph+=dt*2;const w=Math.sin(e.ph)*.35;const t=vx;vx-=vy*w;vy+=t*w;}}
    if(Math.abs(vx)>4)e.f=vx>0?1:-1;if(d.b==='charge'&&e.st===1)e.f=dx>0?1:-1;
    e.x+=(vx+e.kx)*dt;e.y+=(vy+e.ky)*dt;if(G.S.bound&&!e.boss)e.y=clamp(e.y,-G.S.bound+6,G.S.bound-2);
    // 重ならない ように 少し おしあう
    if(!e.boss&&!e.sw){const c=cell.get(ck(Math.floor(e.x/CS),Math.floor(e.y/CS)));if(c){let n=0;for(const o of c){if(o===e||o.dead||o.sw)continue;const ax=e.x-o.x,ay=e.y-o.y,q=(e.r+o.r)*.8,s=ax*ax+ay*ay;if(s<q*q&&s>.01){const m=Math.sqrt(s),f=(q-m)*(o.boss?4:2.4)*dt;e.x+=ax/m*f*2;e.y+=ay/m*f*2;if(++n>3)break;}}}}
    // さわると いたい
    if(!hid&&!e.hide&&e.dmg>0&&e.stun<=0&&e.born<=0){const q=e.r*.82+8,ax=e.x-p.x,ay=(e.y-p.y)*1.15;if(ax*ax+ay*ay<q*q){hurtP(e.dmg,d.n);if(G.st!=='play')return;}for(const a of al){const ux=e.x-a.x,uy=(e.y-a.y)*1.15;if(!a.down&&ux*ux+uy*uy<q*q)hurtA(a,e.dmg);}}}
  for(let i=G.en.length;i--;)if(G.en[i].dead||G.en[i].gone){if(G.dying&&G.dying.e===G.en[i])continue;G.en.splice(i,1);}}
// ぬし：歩く → 赤い しるしで 予告 → わざ → すこし 休む
function bossAI(e,dt,dx,dy,D){const M=e.d.moves,hard=e.barN>1?e.bars<e.barN:e.hp<e.mx*.4;e.tm-=dt;e.vx*=0;e.vy*=0;
  if(e.roar>0){e.roar-=dt;if(e.roar<=0){e.st=0;e.tm=0;}return;}
  if(e.st===0){const s=e.spd*(hard?1.2:1);if(D>e.r*.5){e.vx=dx/D*s;e.vy=dy/D*s;}
    if(e.tm<0){if(!seen(e,10)){e.tm=.3;e.vx*=2;e.vy*=2;return;}const m=e.mv=M[e.cb++%M.length];e.st=1;se('aim');e.tx=G.p.x;e.ty=G.p.y;
      if(m==='charge'){e.tm=.85;const L=Math.min(330,D+120);e.ax=dx/D;e.ay=dy/D;e.L=L;G.tele.push({k:'line',x:e.x,y:e.y-e.r*.3,a:Math.atan2(dy,dx),L,w:e.r*1.5,t:0,T:.85,e});}
      else if(m==='stomp'){e.tm=.95;G.tele.push({k:'circ',x:e.tx,y:e.ty,r:58+e.r*.35,t:0,T:.95});e.sx=e.x;e.sy=e.y;}
      else if(m==='rain'){e.tm=1.1;const n=hard?11:8;for(let i=0;i<n;i++){const a=R01()*TAU,r=i?30+R01()*130:0;let y=G.p.y+Math.sin(a)*r;if(G.S.bound)y=clamp(y,-G.S.bound+10,G.S.bound-10);G.tele.push({k:'circ',x:G.p.x+Math.cos(a)*r,y,r:27,t:-i*.07,T:1.1,rain:1,d:e.dmg*.8,rob:e.d.rob});}}
      else if(m==='dive'){e.tm=1.55;e.hide=1;puff(e.x,e.y,26,['#8a6a4a','#c8a878','#e0d0b8'],110);se('dig');}
      else e.tm=.6;}}
  else if(e.st===1&&e.mv==='dive'){const k=e.tm>.8;if(k){e.x+=(G.p.x-e.x)*Math.min(1,dt*3.4);e.y+=(G.p.y-e.y)*Math.min(1,dt*3.4);e.dv=0;if(R01()<dt*22)G.fx.push({k:'mound',x:e.x+R01()*16-8,y:e.y+R01()*10-5,t:0,T:.8});}else if(!e.dv){e.dv=1;G.tele.push({k:'circ',x:e.x,y:e.y,r:46+e.r*.5,t:0,T:.8});}
    if(e.tm<0){const r=46+e.r*.5;e.hide=0;e.st=2;e.tm=hard?1.3:1.9;se('out');se('stomp');shake(8);G.fx.push({k:'ring',x:e.x,y:e.y,r:r*1.3,t:0,T:.4,c:'#ffd0a0'});puff(e.x,e.y,30,['#8a5a32','#c8a878','#fff'],150);if(Math.hypot(G.p.x-e.x,(G.p.y-e.y)*1.2)<r)hurtP(e.dmg*1.1,e.d.n);for(const a of up3())if(Math.hypot(a.x-e.x,(a.y-e.y)*1.2)<r)hurtA(a,e.dmg);}}
  else if(e.st===4){e.sn-=dt;if(e.sn<0){e.sn=.13;const A=e.sa+=.31*e.sd;for(let i=0;i<(hard?4:3);i++){const a=A+i/(hard?4:3)*TAU;G.eb.push({x:e.x,y:e.y-e.m.h*.35,vx:Math.cos(a)*84,vy:Math.sin(a)*84,r:6,d:e.dmg*.65,t:0,T:4.2,c:e.d.rob?1:e.d.spr==='koala'?2:0});}se('throw');}if(e.tm<0){e.st=2;e.tm=hard?1.4:2;}}
  else if(e.st===1){if(e.mv==='stomp'){const k=1-Math.max(0,e.tm)/.95;e.x=e.sx+(e.tx-e.sx)*k;e.y=e.sy+(e.ty-e.sy)*k;e.jz=Math.sin(k*Math.PI)*90;}
    if(e.tm<0){const m=e.mv;e.st=2;e.tm=hard?1.5:2.1;
      if(m==='spiral'){e.st=4;e.tm=hard?2.6:2;e.sn=0;e.sa=R01()*TAU;e.sd=R01()<.5?1:-1;}
      else if(m==='charge'){e.st=3;e.tm=e.L/330;se('roll');}
      else if(m==='stomp'){e.jz=0;se('stomp');shake(8);const r=58+e.r*.35;G.fx.push({k:'ring',x:e.x,y:e.y,r:r*1.25,t:0,T:.4,c:'#ffd0a0'});puff(e.x,e.y,24,['#c8a878','#8a6a4a','#fff'],120);if(Math.hypot(G.p.x-e.x,(G.p.y-e.y)*1.2)<r)hurtP(e.dmg*1.15,e.d.n);for(const a of up3())if(Math.hypot(a.x-e.x,(a.y-e.y)*1.2)<r)hurtA(a,e.dmg);}
      else if(m==='ring'){const n=hard?16:12;for(let i=0;i<n;i++){const a=i/n*TAU+(e.cb%2)*.2;G.eb.push({x:e.x,y:e.y-e.m.h*.35,vx:Math.cos(a)*88,vy:Math.sin(a)*88,r:6,d:e.dmg*.7,t:0,T:5,c:e.d.rob?1:2});}se('thunder');}
      else if(m==='aim'){const a=Math.atan2(dy,dx);for(let j=0;j<(hard?3:2);j++)for(let i=-2;i<=2;i++)G.eb.push({x:e.x,y:e.y-e.m.h*.35,vx:Math.cos(a+i*.2)*(112+j*28),vy:Math.sin(a+i*.2)*(112+j*28),r:6,d:e.dmg*.7,t:-j*.12,T:4,c:e.d.rob?1:0});se('fire');}
      else if(m==='call'){for(let i=0;i<(hard?9:6);i++){const a=i/(hard?9:6)*TAU;const o=spawn(e.d.call,e.x+Math.cos(a)*(e.r+20),e.y+Math.sin(a)*(e.r+16));if(o)o.born=.5;}se('warn');}}}
  else if(e.st===3){e.vx=e.ax*330;e.vy=e.ay*330;if(R01()<dt*30)puff(e.x,e.y,2,['#c8a878','#8a6a4a']);if(e.tm<0){e.st=2;e.tm=hard?1.2:1.7;}}
  else if(e.tm<0){e.st=0;e.tm=hard?1.1:1.8;}}

// ---- 1コマ ----
function step(dt){const g=G,p=g.p;g.rt+=dt;
  if(g.stop>0){g.stop-=dt;return;}
  if(g.st==='lvfx'){g.lvfx-=dt;effects(dt);if(g.lvfx<=0){g.lvLast=g.rt;g.st='lv';UI.levelUp();}return;}
  if(g.shake>0)g.shake=Math.max(0,g.shake-dt*22);if(g.flash>0)g.flash-=dt;if(g.dark>0)g.dark-=dt;
  if(g.st==='win'||g.st==='lose'){G.hz=[];effects(dt);gemsStep(dt);return;}
  if(g.st!=='play')return;
  if(!g.boss&&!g.dying&&!g.last)g.t+=dt*TS;   // ぬしが いる あいだは 時計を 止める（にげきりで とばせない・次の 予定と 重ならない）
  let mx=IN.x,my=IN.y,m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;m=1;}
  if(m>.15){const n=Math.hypot(mx,my);p.dx=mx/n;p.dy=my/n;if(Math.abs(mx)>.1)p.face=mx>0?1:-1;p.mv=m;p.walk+=dt*(5+m*6);const s=g.s.speed*(p.digT>0?1.75:1)*Math.min(1,m*1.15);p.tx=mx/n*s;p.ty=my/n*s;}else{p.mv=0;p.tx=p.ty=0;}
  {const q=p.sink>0?.5:1;if(gimK()==='snow'&&p.digT<=0){const k=Math.min(1,dt*4.6);p.sx=(p.sx||0)+(p.tx-(p.sx||0))*k;p.sy=(p.sy||0)+(p.ty-(p.sy||0))*k;}else{p.sx=p.tx;p.sy=p.ty;}p.x+=p.sx*q*dt;p.y+=p.sy*q*dt;if(g.S.bound)p.y=clamp(p.y,-g.S.bound+14,g.S.bound-4);}   // 雪の 山だけ すべる
  if(p.inv>0)p.inv-=dt;if(p.hurt>0)p.hurt-=dt;if(p.pop>0)p.pop-=dt;if(p.bump>0)p.bump-=dt;
  if(p.digT>0){p.digT-=dt;if(R01()<dt*26)g.fx.push({k:'mound',x:p.x+(R01()*6-3),y:p.y+(R01()*4-2),t:0,T:1});if(p.digT<=0)digOut();}else if(p.digN<g.s.digMax){p.digCd-=dt;if(p.digCd<=0){p.digN++;p.digCd=p.digN<g.s.digMax?g.s.digCd:0;se('ready');}}
  if(g.s.regen)heal(g.s.regen*dt);allies(dt);
  grid();if(!g.dying){director(dt);if(g.S.gim!=='gold')riskStep(dt);}if(g.st!=='play')return;grid();gimStep(dt);if(g.st!=='play')return;
  enemies(dt);if(g.st!=='play'){return;}jobStep(dt);
  if(!g.dying){weapons(dt);}projs(dt);if(g.dying)dyingStep(dt);
  for(const b of g.eb){b.t+=dt;if(b.t<0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;if(p.digT<=0&&Math.hypot(b.x-p.x,b.y-(p.y-9))<b.r+7){b.dead=1;hurtP(b.d,'とんできた たま');}if(b.t>b.T)b.dead=1;}g.eb=g.eb.filter(b=>!b.dead);
  for(const q of g.tele){q.t+=dt;if(q.e&&q.e.dead)q.t=9;if(q.rain&&q.t>=q.T&&!q.dn){q.dn=1;G.fx.push({k:'boom',x:q.x,y:q.y,r:q.r,t:0,T:.3});se('boom');if(Math.hypot(p.x-q.x,(p.y-q.y)*1.2)<q.r+4)hurtP(q.d,'ふってきた もの');}}g.tele=g.tele.filter(q=>q.t<q.T);
  gemsStep(dt);effects(dt);
  if(g.st==='play'&&!g.dying){if(g.jobq.length){if(g.rt>1.8){g.st='job';UI.jobUp();}}else if(g.plan){g.plan=0;if(g.m.length>1){g.st='plan';UI.planTime();}}else if(g.chest>0){g.chest--;g.st='chest';UI.chest();}else if(g.pend>0){if(g.rt-(g.lvLast||-9)>2.5)lvBurst();else{g.st='lv';UI.levelUp();}}}}
function gemsStep(dt){const p=G.p,mg=G.s.magnet;for(const g of G.gems){g.t+=dt;if(g.z>0||g.vz>0){g.z+=g.vz*dt;g.vz-=260*dt;if(g.z<=0){g.z=0;g.vz=0;}}const dx=p.x-g.x,dy=p.y-6-g.y,d=Math.hypot(dx,dy);if(!g.pull&&d<mg)g.pull=1;
    if(g.pull){g.sp=Math.min(420,(g.sp||-60)+dt*700);g.x+=dx/(d||1)*g.sp*dt;g.y+=dy/(d||1)*g.sp*dt;if(d<12){g.dead=1;eat(g);}}}
  G.gems=G.gems.filter(g=>!g.dead);
  if(G.st!=='play')return;
  for(const i of G.items){i.t+=dt;if(i.T&&i.t>i.T){i.dead=1;continue;}if(i.t<.35&&i.x0!=null){i.k0=1;}const d=Math.hypot(p.x-i.x,p.y-i.y);if(i.k==='won'){if(d<mg)i.pull=1;if(i.pull){i.sp=Math.min(380,(i.sp||-40)+dt*600);i.x+=(p.x-i.x)/(d||1)*i.sp*dt;i.y+=(p.y-i.y)/(d||1)*i.sp*dt;}}
    if(d<(i.k==='chest'?20:16)&&i.t>.25&&p.digT<=0){i.dead=1;take(i);}}
  G.items=G.items.filter(i=>!i.dead);}
// 作物を ひろう＝その場で 食べて けいけんちに なる（3の「食べると kcal が 経験値」と 同じ）
let pickN=0,pickT=0;
// おちて すぐの 作物は「とれたて」で 2倍。遠くから たおして あとで 拾うより、むれの 中へ 取りに 行くほうが 早く 育つ
const FRESH=2.6;
function eat(g){const fr=g.t<FRESH*G.s.fresh&&!g.wind;if(fr){G.fresh+=g.n;SV.n.fresh=(SV.n.fresh||0)+g.n;}const v=g.v*G.s.growth*(fr?2:1)*(G.S.xp||1);G.loot[g.k]+=g.n;G.kcal+=v;pickN=G.rt-pickT<.4?pickN+1:0;pickT=G.rt;se('pick',pickN);if(G.st==='win')return;G.xp+=v;while(G.xp>=G.need){G.xp-=G.need;G.lv++;G.need=XP_NEED(G.lv);G.pend++;}}
function take(i){if(i.k==='won'){G.won+=(i.v||1)*G.s.won;se(i.big?'coin':'won');G.wonB=G.rt;}
  else if(i.k==='bento'){heal(G.s.hp*.35*(1+(G.f.apo?.5*ks('apo'):0)));se('heal');UI.banner('草弁当を 食べた','ok');puff(G.p.x,G.p.y-14,12,['#9af0b0','#fff']);}
  else if(i.k==='wind'){for(const g of G.gems)g.pull=g.wind=1;se('get');UI.banner('つむじ風が 作物を 集めた','ok');}
  else if(i.k==='cloud'){se('thunder');shake(6);UI.banner('かみなり雲が はじけた','ok');if(!SET.calm)G.flash=.2;for(const e of G.en)if(seen(e,10)&&!e.dead){G.fx.push({k:'bolt',x:e.x,y:e.y,t:-R01()*.2,T:.25,s:R01()*99|0});hurtE(e,e.boss?180:260+G.t,'cloud',0,0);}}
  else if(i.k==='chest'){G.chest++;}}
function effects(dt){for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.T);for(const n of G.num)n.t+=dt;G.num=G.num.filter(n=>n.t<.6);for(const q of G.pt){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=120*dt;}G.pt=G.pt.filter(q=>q.t<q.T);}

// ---- カードを えらぶ ----
function choices(n){const W=Object.keys(G.wep),Pk=Object.keys(G.pas),out=[];
  for(const k in WEAPONS){const w=G.wep[k];if(w){if(w.lv<WMAX)out.push(['w',k,2.1]);}else if(freeMem()>=0){if(!wOpen(k))continue;let q=1;if(G.pas[WEAPONS[k].pair])q=1.6;out.push(['w',k,q]);}}
  for(const k in PASSIVES){const l=G.pas[k];if(l){if(l<PMAX)out.push(['p',k,1.5]);}else if(Pk.length<SLOT&&pOpen(k)){let q=.62;for(const w of W)if(WEAPONS[w].pair===k)q=1.9;out.push(['p',k,q]);}}   // 進化の 相手の 道具は 出やすく する
  const r=[];while(r.length<n&&out.length){const i=(()=>{let s=0;for(const o of out)s+=o[2];let k=R01()*s;for(let i=0;i<out.length;i++){k-=out[i][2];if(k<0)return i;}return 0;})();r.push(out.splice(i,1)[0]);}
  if(!r.length)r.push(['x','bento'],['x','won']);return r;}
// レベルアップの 瞬間（ドラクエの 上がった 音 ＋ 光の 柱）。まわりの 相手を 少し おしかえし、カードを えらぶ 間を つくる。
// 立てつづけに 上がる ときは 2回目から カードだけ（テンポの ため）
const LVFX=.62;
function lvBurst(){const g=G,p=g.p;g.st='lvfx';g.lvfx=SET.calm?.3:LVFX;g.lvAt=g.rt;se('lvup');if(!SET.calm)shake(5);
  near(p.x,p.y,130,(e,dx,dy)=>{if(e.boss||e.gold)return;const q=Math.hypot(dx,dy)||1;e.kx+=dx/q*260;e.ky+=dy/q*260;});
  for(let i=0;i<26;i++){const a=i/26*TAU;g.fx.push({k:'star',x:p.x,y:p.y-14,vx:Math.cos(a)*(120+i%3*50),vy:Math.sin(a)*(90+i%4*30)-40,t:0,T:.6+i%3*.1,c:['#fff6c0','#ffd34d','#8ae0ff','#ff9ad0'][i%4]});}}
// えらんだ ものが ポテの 頭の 上に うかぶ
function gainFx(k,txt){const p=G.p;G.fx.push({k:'gain',ic:k,txt,x:p.x,y:p.y-30,t:0,T:1.1});}
function applyChoice([t,k]){if(t==='w'){addWeapon(k);}else if(t==='p'){G.pas[k]=(G.pas[k]||0)+1;}else if(k==='bento')heal(G.s.hp*.4);else G.won+=25;calc();}
// 光る宝箱：進化できる わざが あれば 進化。なければ 持ちものが 1〜3つ 強くなる
function chestLoot(){for(const k in G.wep)if(G.wep[k].lv>=WMAX&&G.pas[WEAPONS[k].pair]&&!G.evo[k]){G.evo[k]=1;SV.evo[k]=1;save();G.wep[k].t=.3;return {evo:k};}
  const n=R01()<.2?3:R01()<.45?2:1,L=[];for(let i=0;i<n;i++){const o=[];for(const k in G.wep)if(G.wep[k].lv<WMAX)o.push(['w',k]);for(const k in G.pas)if(G.pas[k]<PMAX)o.push(['p',k]);if(!o.length)break;const c=o[R01()*o.length|0];applyChoice(c);L.push([c[0],c[1],c[0]==='w'?G.wep[c[1]].lv:G.pas[c[1]]]);}
  const won=10+(R01()*20|0);G.won+=won;return {list:L,won};}
