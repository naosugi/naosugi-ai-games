// ---- 遺跡（ミニダンジョン）：探索と 戦闘。戦闘の 中身は 2の core.js の battleTurn を そのまま 使う ----
// f：2の 地下何階 相当の 強さで 動物が 出るか（2の 敵の 表を 使い回す）
// ボスの 強さの めやす（おまかせ・満タンでの 勝率）：保管庫 Lv5＋いしのツメで 4割・Lv7で 8割強 / 温室 Lv10＋くまでのツメ・こうらのよろい・ベルトで 5割・Lv12で 8割
const RUINS={
  r1:{n:'たねの ほかんこ',ch:1,days:1,floors:[1,2,3],steps:5,col:['#4a5868','#7a8a98','#9ab0c0'],
    boss:{n:'ほかんこの ばんにん',kind:'guard',f:4,size:'mid',weak:['fire'],
      moves:[{n:'つめたい いき',k:'all',pow:.55,w:2},{n:'アームで なぐる',k:'atk',pow:1.2,w:3},{n:'とびらを しめる',k:'eguard',w:1}],
      hello:'「…シンニュウシャ ヲ カクニン。タネ ヲ マモレ。」',
      bye:'ばんにんは 止まった。奥の とびらが ひらき、冷たい 空気の 中に 小さな ふくろが ならんでいる。\n『種を まもれ。いつか、だれかが 来るまで』 ― かべの 記録'},
    reward:{seeds:['tomato','cucumber'],dev:1,slots:3,info:'r2'}},
  w1:{n:'ふるい 井戸',ch:1,days:1,floors:[2,3],steps:4,col:['#3a5a5a','#5a8a88','#8ac0c0'],
    boss:{n:'ポンプの ロボット',kind:'pump',f:5,size:'mid',weak:['thunder'],
      moves:[{n:'みずを ふきだす',k:'magic',pow:1,w:2},{n:'ぶつかる',k:'atk',w:3}],
      hello:'「スイイ ヲ ケイソク チュウ…」',
      bye:'ポンプが 止まると、井戸の そこで 水の 音が した。水路を つなげば 畑まで 水を 引けそうだ。'},
    reward:{well:1,dev:0},sub:true},
  r2:{n:'こわれた 温室',ch:2,days:2,floors:[4,4,5,5,6,6,7],steps:5,col:['#3a5a3a','#6a9a5a','#c8e0b0'],
    boss:{n:'温室の 農作業ロボット',kind:'farm',f:7,size:'mid',weak:['ice'],
      moves:[{n:'くさとり（よわった ものを ねらう）',k:'snipe',pow:1.3,w:3},{n:'せんていばさみ',k:'atk',pow:1.1,w:3},{n:'じゅふんドローンの むれ',k:'all',pow:.6,w:2},{n:'みずまき',k:'healAllE',w:1}],
      hello:'「サギョウ ヲ サイカイ シマス。ジャマナ 草 ヲ トリノゾキマス」',
      bye:'ロボットは 止まった。たなには、何年ぶんもの 栽培日誌が のこっていた。\n『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    reward:{seeds:['eggplant'],dev:2,slots:4}},
};
// 遺跡の 場所は、はじめは 保管庫だけ わかっている。ほかは 遺跡の 中の 記録で わかる（legacy.js）
const ruinOpen=id=>id==='r1'||!!(G.info&&G.info[id]);

// ---- ロボットの ドット絵（ネットワークに つながらない、古い 単独の ロボット）----
function robotSprite(kind){
  const key='robot|'+kind;return cached(key,()=>{
    const c=document.createElement('canvas');c.width=56;c.height=56;const x=c.getContext('2d');
    const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    const C={guard:['#6a7c90','#9ab0c4','#3a4858','#6af0ff'],pump:['#4a7a7a','#7ab0a8','#284848','#ffd060'],farm:['#5a7a48','#8ab070','#2e4a26','#ffb040']}[kind]||['#777','#aaa','#444','#f44'];
    const [m,l,d,eye]=C;
    if(kind==='pump'){R(14,22,28,26,m);R(14,22,28,3,l);R(14,45,28,3,d);R(10,30,6,10,d);R(40,30,6,10,d);R(20,12,16,10,m);R(20,12,16,2,l);R(24,15,8,4,'#111');R(26,16,4,2,eye);
      for(let i=0;i<4;i++)R(18+i*6,34,3,8,d);R(42,8,4,16,d);R(44,6,6,3,d);R(12,48,32,4,'#222');}
    else if(kind==='farm'){R(16,20,24,22,m);R(16,20,24,3,l);R(16,40,24,2,d);R(20,8,16,12,m);R(20,8,16,2,l);R(22,11,12,5,'#111');R(24,12,3,3,eye);R(30,12,3,3,eye);
      R(6,22,10,4,d);R(4,26,4,12,d);R(2,36,8,3,'#c8c8c8');R(2,39,3,4,'#c8c8c8');R(7,39,3,4,'#c8c8c8');
      R(40,22,10,4,d);R(48,26,4,10,d);R(46,35,8,6,'#3a8ac8');R(48,41,2,2,'#8ac8ff');R(52,42,2,2,'#8ac8ff');
      R(14,42,28,6,d);for(let i=0;i<5;i++)R(15+i*6,48,4,4,'#222');R(26,4,4,4,d);R(27,2,2,2,'#ff6a3a');}
    else{R(10,14,36,32,m);R(10,14,36,4,l);R(10,42,36,4,d);R(14,20,28,8,'#111');R(18,22,6,4,eye);R(32,22,6,4,eye);
      R(4,20,6,18,d);R(46,20,6,18,d);R(2,36,10,6,m);R(44,36,10,6,m);R(16,32,24,8,d);for(let i=0;i<5;i++)R(18+i*5,34,3,4,l);
      R(14,46,10,8,d);R(32,46,10,8,d);for(let i=0;i<8;i++){R(10+i*5,13,1,1,'#e8f4ff');}}
    return c;});
}

// ---- 画面 ----
let DG=null; // 探索中の 状態
const dg$=id=>document.getElementById(id);
function dgOpen(){
  let el=dg$('dg');if(el)el.remove();
  el=document.createElement('div');el.id='dg';
  el.innerHTML='<div id="dgTop"><span id="dgWhere"></span><span id="dgInv"></span></div><canvas id="dgCv" width="224" height="140"></canvas>'+
    '<div id="dgParty"></div><div id="dgMsg"></div><div id="dgCmd"></div>';
  document.getElementById('app').appendChild(el);
}
function dgClose(){const el=dg$('dg');if(el)el.remove();}
function dgParty(){
  dg$('dgParty').innerHTML=G.party.map((m,i)=>{const d=derived(m);const hp=Math.max(0,m.hp),hpr=hp/d.maxhp,mpr=d.maxmp?m.mp/d.maxmp:0;
    return '<div class="pc'+(hp<=0?' dead':'')+(DG&&DG.cur===i?' cur':'')+'"><b>'+m.name+'</b> <small>Lv'+m.lv+'</small>'+
      '<div class="hb"><i style="width:'+Math.round(hpr*100)+'%;background:'+(hpr<.3?'#e0503a':'#5ab84a')+'"></i></div><small>HP '+hp+'/'+d.maxhp+'</small>'+
      '<div class="hb mb"><i style="width:'+Math.round(mpr*100)+'%"></i></div><small>MP '+m.mp+'/'+d.maxmp+'</small></div>';}).join('');
  dg$('dgInv').textContent='💰'+G.won+'　🌿やくそう×'+(G.inv.herb||0);
}
function dgSay(t){const m=dg$('dgMsg');if(m)m.textContent=t;}
function dgButtons(list){const c=dg$('dgCmd');c.innerHTML='';for(const b of list){const x=document.createElement('button');x.innerHTML=b.n;if(b.cls)x.className=b.cls;if(b.dis)x.disabled=true;x.onclick=()=>{sfx('tap');b.f();};c.appendChild(x);}}
const wait=ms=>new Promise(r=>setTimeout(r,G.reduce?Math.min(ms,120):ms));

// ---- 背景と 敵の 描画 ----
let dgPops=[],dgShake=0,dgT=0;
function dgDraw(){
  const cv=dg$('dgCv');if(!cv){return;}
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;const W2=224,H2=140;const R=DG&&RUINS[DG.ruin];const C=R?R.col:['#444','#777','#aaa'];
  dgT+=1/30;const sh=dgShake>0?(dgShake--,Math.round((Math.random()-.5)*4)):0;
  x.save();x.translate(sh,0);
  // 通路：奥へ つづく コンクリートの かべ。植物が はえている
  x.fillStyle=C[0];x.fillRect(0,0,W2,H2);
  x.fillStyle=C[1];x.beginPath();x.moveTo(70,30);x.lineTo(154,30);x.lineTo(224,110);x.lineTo(0,110);x.closePath();x.fill();
  x.fillStyle='#1a1a20';x.fillRect(88,34,48,44);x.fillStyle=C[2];x.fillRect(90,36,44,2);
  x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<6;i++)x.fillRect(0,40+i*12,224,1);
  x.fillStyle='#2a2a30';x.fillRect(0,110,224,30);
  for(let i=0;i<14;i++){x.fillStyle=i%2?'#4f8a3a':'#6aa84a';x.fillRect((i*37)%220,98+(i*7)%12,3,8);x.fillRect((i*53)%220,20+(i*11)%40,2,6);}
  if(!G.reduce&&((dgT*2|0)%7===0)){x.fillStyle='rgba(255,250,200,.15)';x.fillRect(0,0,W2,H2);} // 古い 明かりが またたく
  // 敵
  if(DG&&DG.B){const B=DG.B,n=B.enemies.length;
    B.enemies.forEach((e,i)=>{if(e.hp<=0&&!(DG.fade&&DG.fade[i]>0))return;
      const spr=e.robot?robotSprite(e.robot):enemySprite(e.look);const sc=e.robot?1.4:Math.min(1.6,90/Math.max(spr.width,spr.height)*(n>2?.8:1));
      const w=spr.width*sc,h=spr.height*sc;const cx=(i+.5)*W2/n,by=112;
      const fl=DG.flash&&DG.flash[i]>0;if(fl)DG.flash[i]--;
      x.globalAlpha=e.hp<=0?Math.max(0,(DG.fade[i]--)/12):1;
      x.drawImage(spr,Math.round(cx-w/2),Math.round(by-h+(e.robot?0:Math.sin(dgT*3+i)*1)),Math.round(w),Math.round(h));
      if(fl){x.globalCompositeOperation='lighter';x.globalAlpha=.6;x.drawImage(spr,Math.round(cx-w/2),Math.round(by-h),Math.round(w),Math.round(h));x.globalCompositeOperation='source-over';}
      x.globalAlpha=1;
      if(e.hp>0){const hw=40,r=e.hp/e.max;x.fillStyle='#000';x.fillRect(cx-hw/2,by+4,hw,4);x.fillStyle=r<.3?'#e0503a':'#e8c040';x.fillRect(cx-hw/2+1,by+5,(hw-2)*r,2);
        if(DG.pick==='enemy'){x.strokeStyle='#fff060';x.lineWidth=1;x.strokeRect(Math.round(cx-w/2)-1,Math.round(by-h)-1,Math.round(w)+2,Math.round(h)+2);}}
    });}
  else if(DG&&DG.scene==='walk'){ // 探索中：足もとに ウォンバットの 後ろ姿
    const PN=G.party.length;for(let k=0;k<PN;k++){const s=sprite({},'back');x.drawImage(s,112-PN*18+k*36,104-(G.reduce?0:Math.abs(Math.sin(dgT*6+k))*2),40,32);}
    if(DG.item){x.fillStyle='#e8c040';x.fillRect(108,92,10,8);x.fillStyle='#a87a28';x.fillRect(108,92,10,2);}
    if(DG.stairs){x.fillStyle='#111';x.fillRect(96,70,32,24);for(let i=0;i<4;i++){x.fillStyle='#555';x.fillRect(98,72+i*5,28-i*4,3);}}
  }
  // 数字の ポップ
  dgPops=dgPops.filter(p=>p.t-->0);for(const p of dgPops){x.font='bold 10px sans-serif';x.textAlign='center';x.fillStyle='#000';x.fillText(p.s,p.x+1,p.y-(30-p.t)*.6+1);x.fillStyle=p.c;x.fillText(p.s,p.x,p.y-(30-p.t)*.6);}
  x.restore();
  requestAnimationFrame(dgDraw);
}
function enemyX(i){return (i+.5)*224/DG.B.enemies.length;}

// ---- 出発・探索 ----
function departMenu(){
  if(busy()||night)return;
  let h='<h2>🗺 自分たちで でかける</h2><p style="font-size:13px;margin-top:-4px">'+G.party.map(m=>m.name).join('・')+'で 行く。遺跡へ 行くと、その日は 畑に もどれない。もどると 夜に なる。</p>';
  for(const id in RUINS){if(!ruinOpen(id))continue;const R=RUINS[id];const done=G.ruins&&G.ruins[id],deep=(G.deep||{})[id]||0,sc=G.scout&&G.scout[id],sh=G.short&&G.short[id];
    const dis=R.days>1&&!G.ask?' disabled':'';
    h+='<div class="fc'+(done?' on':'')+'"><div class="fct">'+(R.sub?'⛏':'🏛')+' <b>'+R.n+'</b> '+(done?'<em class="tag">止めた</em>':'')+'</div><small>いちばん深く：'+(deep?deep+'階':'まだ')+(sc?'・とびらまでの 道を 知っている':'')+(R.days>1?(G.ask?' ・ 留守中は 村の みんなが 水やり':' ・ <span class="png">遠いので、留守中の 水やりを 村で たのんでから</span>'):'')+'</small>'+
      '<div class="lb">'+(sc&&!done?'<button data-dr="'+id+'"'+dis+'>🚪 とびらへ 直行</button>':'')+(sh!=null&&sh<=deep&&!sc?'<button data-sh="'+id+'"'+dis+'>🔑 '+(sh+1)+'階から</button>':'')+'<button data-go="'+id+'"'+dis+'>1階から</button><button data-kn="'+id+'">📖</button></div></div>';}
  h+='<div class="row"><button data-vil>🏘 村へ</button><button data-n>やめる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=m.close;m.q('[data-vil]').onclick=()=>{m.close();villageMenu();};
  m.bg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{m.close();startRuin(b.dataset.go);});
  m.bg.querySelectorAll('[data-dr]').forEach(b=>b.onclick=()=>{m.close();startRuin(b.dataset.dr,'door');});
  m.bg.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{m.close();startRuin(b.dataset.sh,'short');});
  m.bg.querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{m.close();const k=modal(ruinKnown(b.dataset.kn)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=()=>{k.close();departMenu();};});
}
function startRuin(id,how){
  const R=RUINS[id];DG={ruin:id,fl:0,step:0,scene:'walk',got:{won:0,herb:0,mat:0},leg:Object.assign({},(G.legacy||{})[id]||{}),found:[]};
  if(how==='door'){DG.fl=R.floors.length-1;DG.step=R.steps-1;}
  if(how==='short'){DG.fl=G.short[id];}
  healAll();dgOpen();dgParty();requestAnimationFrame(dgDraw);
  playMusic&&TRACKS&&TRACKS.dungeon1&&SND.on&&(ensureAudio(),playMusic('dungeon1'));
  if(how==='door'){dgSay('村人たちが 見つけた 道を とおって、いちばん 奥まで 来た。');walkMenu();setTimeout(()=>{if(DG&&DG.scene==='walk')step();},600);return;}
  dgSay(how==='short'?'非常階段を おりて、'+(DG.fl+1)+'階に 来た。':R.n+'に 入った。\nこわれた 明かりが またたいている。');walkMenu();
}
// 階を 通りぬけた：レガシーを さがして、いちばん 深い 階を 記録
async function floorDone(){
  const got=findOnFloor(DG.ruin,DG.fl,G.party,rnd,DG.leg,true);
  for(const i of got){DG.found.push(i);sfx('harvest');dgSay('見つけた！ '+legText(DG.ruin,i)+(LEGACY[DG.ruin][i].t?'\n'+LEGACY[DG.ruin][i].t:''));await wait(1400);}
  G.deep=G.deep||{};G.deep[DG.ruin]=Math.max(G.deep[DG.ruin]||0,DG.fl+1);save();
}
function walkMenu(){
  const R=RUINS[DG.ruin];DG.scene='walk';DG.B=null;DG.item=0;DG.stairs=0;
  dg$('dgWhere').textContent=R.n+'　'+(DG.fl+1)+'階　'+'●'.repeat(DG.step)+'○'.repeat(Math.max(0,R.steps-DG.step));
  dgParty();
  dgButtons([{n:'⬆ すすむ',cls:'go',f:step},{n:'🌿 やくそう',f:useHerbField,dis:!(G.inv.herb>0)},{n:'🏃 村へ もどる',f:()=>leaveRuin('back')}]);
}
function useHerbField(){const m=G.party.filter(x=>x.hp>0).sort((a,b)=>a.hp/derived(a).maxhp-b.hp/derived(b).maxhp)[0];if(!m||!(G.inv.herb>0))return;G.inv.herb--;const d=derived(m);const h0=m.hp;m.hp=Math.min(d.maxhp,m.hp+ITEMS.herb.heal);dgSay(m.name+'は やくそうを たべた。HPが '+(m.hp-h0)+' もどった。');dgParty();walkMenu();}
async function step(){
  const R=RUINS[DG.ruin];DG.step++;dg$('dgCmd').innerHTML='';
  if(DG.step>=R.steps){
    await floorDone();
    if(DG.fl+1<R.floors.length){DG.stairs=1;dgSay('下への かいだんを 見つけた。');await wait(500);DG.fl++;DG.step=0;sfx('dig');dgSay((DG.fl+1)+'階に おりた。');walkMenu();return;}
    // ボスの へや
    G.scout=G.scout||{};G.scout[DG.ruin]=1;save();
    dgSay('大きな とびらの 前に 来た。\n中で 何かが 動いている…');
    dgButtons([{n:'🚪 入る',cls:'go',f:()=>bossBattle()},{n:'🌿 やくそう',f:useHerbField,dis:!(G.inv.herb>0)},{n:'🏃 村へ もどる',f:()=>leaveRuin('back')}]);return;
  }
  const r=rnd();
  if(r<.55){const f=R.floors[DG.fl];const en=rollGroup(f,rnd).slice(0,3);await battle(en,{});}
  else if(r<.72){DG.item=1;const k=rnd();
    if(k<.7){G.inv.herb=(G.inv.herb||0)+1;DG.got.herb++;dgSay('こわれた たなに やくそうが あった。');}

    else{G.mat=(G.mat||0)+1;DG.got.mat++;dgSay('つかえそうな ビニールの きれはしを ひろった。（設備の ざいりょう）');}
    sfx('pick');await wait(200);walkMenu();}
  else{dgSay(['しずかな 通路だ。','かべに 古い 字が ある。「…じゅんばんに…」','根っこが ゆかを わっている。','どこかで ポタポタと 水の 音がする。'][Math.floor(rnd()*4)]);await wait(150);walkMenu();}
}
function bossBattle(){
  const R=RUINS[DG.ruin],D=R.boss;
  const e=mkEnemy(D.f,'normal',{boss:D.size,name:D.n,weak:D.weak});e.moves=D.moves;e.robot=D.kind;e.id='robot_'+DG.ruin;e.mag=Math.round(curve('atk',D.f)*.55);
  battle([e],{boss:true,hello:D.hello});
}

// ---- 戦闘：2の 戦闘画面（battle.js の BT）で 戦う ----
async function battle(enemies,opt){
  const R=RUINS[DG.ruin];DG.scene='battle';
  for(const e of enemies)if(e.id&&!e.robot){G.seenE=G.seenE||{};G.seenE[e.id]=1;}
  const r=await BT.fight({party:G.party,inv:G.inv,enemies,ruin:DG.ruin,title:R.n+'　'+(DG.fl+1)+'階',hello:opt.hello});
  if(!DG)return;DG.scene='walk';dgParty();
  if(r.res==='win'||r.res==='fled'){G.won+=r.gold;DG.got.won+=r.gold;save();
    if(opt.boss)return bossDown();
    dgSay('やっつけた！'+(r.gold?' '+r.gold+'ウォンを ひろった。':''));walkMenu();return;}
  if(r.res==='run'){dgSay('にげきった。');walkMenu();return;}
  dgSay('目の前が まっくらに なった…');await wait(600);leaveRuin('lose');
}
async function bossDown(){
  const R=RUINS[DG.ruin],first=!(G.ruins&&G.ruins[DG.ruin]);G.ruins=G.ruins||{};G.ruins[DG.ruin]=1;
  dgSay('「…テイシ…シマス」\n'+R.boss.n+'は 止まった。');await wait(600);
  const rw=R.reward,lines=[R.boss.bye];
  if(first){
    if(rw.seeds){G.seeds=G.seeds||{};rw.seeds.forEach(k=>G.seeds[k]=1);lines.push('🌱 たねを 手に入れた：'+rw.seeds.map(k=>CROPS[k].name).join('・'));}
    if(rw.well){G.well=1;lines.push('🚿 井戸と 水路が つながった。村で かん水チューブが 使えるように なった。');}
    if(rw.dev&&rw.dev>(G.dev||0)){G.dev=rw.dev;lines.push('🏘 村が 発展した（'+G.dev+'）。店の 品物が ふえた。');}
    if(rw.slots&&rw.slots>slotMax()){G.slotMax=rw.slots;lines.push('✨ みんなの スキル枠が '+rw.slots+'つに ふえた！');}
    if(rw.info&&!(G.info&&G.info[rw.info])){G.info=G.info||{};G.info[rw.info]=1;lines.push('🗺 とびらの 奥に 地図が あった。「'+RUINS[rw.info].n+'」の 場所が わかった。');}
  }
  save();
  const m=modal('<h2>🏛 '+R.n+'</h2>'+lines.map(t=>'<p>'+t.replace(/\n/g,'<br>')+'</p>').join('')+'<div class="row"><button data-y class="go">村へ もどる</button></div>');
  m.q('[data-y]').onclick=()=>{m.close();leaveRuin('clear');};
}
function leaveRuin(why){
  const R=RUINS[DG.ruin];const got=DG.got,fl=DG.found||[],ru=DG.ruin;DG=null;dgClose();try{stopMusic();}catch(e){}
  healAll();
  let msg=why==='lose'?'村で 目を さました。おじいちゃんたちが 手当てを してくれた。（何も 失っていない）':why==='clear'?R.n+'から もどった。':'村へ もどった。';
  if(fl.length)msg+='　見つけた もの：'+fl.map(i=>LEGACY[ru][i].n).join('・');
  say(msg+(got.won||got.herb||got.mat?'　とれたもの：'+[got.won?got.won+'ウォン':'',got.herb?'やくそう'+got.herb:'',got.mat?'ざいりょう'+got.mat:''].filter(Boolean).join('・'):''));
  // 遠い 遺跡は 何日か かかる。留守の あいだは 村の みんなが 水やり
  const extra=(R.days||1)-1;const evAll=[];
  for(let d=0;d<extra;d++){villagersWater();evAll.push(...endDay());}
  if(G.ask)villagersWater();
  save();refresh();
  // その日は 夜に なる
  sfx('night');night={t:0,k:0,tw:0,pre:evAll};refresh();
}
function villagersWater(){if(!G.ask)return;G.plots.forEach(p=>{if(p.crop&&!p.dead&&p.m<45)p.m=60;});}
