// ---- 遺跡（ミニダンジョン）：探索と 戦闘。戦闘の 中身は 2の core.js の battleTurn を そのまま 使う ----
// f：2の 地下何階 相当の 強さで 動物が 出るか（2の 敵の 表を 使い回す）
// ボスの 強さの めやす（おまかせ・満タンでの 勝率）：保管庫 Lv5＋いしのツメで 4割・Lv7で 8割強 / 温室 Lv10＋くまでのツメ・こうらのよろい・ベルトで 5割・Lv12で 8割
const RUINS={
  r1:{n:'たねの ほかんこ',ch:1,days:1,floors:[1,2,3],steps:5,col:['#4a5868','#7a8a98','#9ab0c0'],
    boss:{n:'ほかんこの ばんにん',kind:'guard',f:4,size:'mid',weak:['fire'],
      moves:[{n:'つめたい いき',k:'all',pow:.55,w:2},{n:'アームで なぐる',k:'atk',pow:1.2,w:3},{n:'とびらを しめる',k:'eguard',w:1}],
      hello:'「…シンニュウシャ ヲ カクニン。タネ ヲ マモレ。」',
      bye:'ばんにんは 止まった。奥の とびらが ひらき、冷たい 空気の 中に 小さな ふくろが ならんでいる。\n『種を まもれ。いつか、だれかが 来るまで』 ― かべの 記録'},
    reward:{seeds:['tomato','cucumber','edamame'],dev:1,slots:3},need:null},
  w1:{n:'ふるい 井戸',ch:1,days:1,floors:[2,3],steps:4,col:['#3a5a5a','#5a8a88','#8ac0c0'],
    boss:{n:'ポンプの ロボット',kind:'pump',f:5,size:'mid',weak:['thunder'],
      moves:[{n:'みずを ふきだす',k:'magic',pow:1,w:2},{n:'ぶつかる',k:'atk',w:3}],
      hello:'「スイイ ヲ ケイソク チュウ…」',
      bye:'ポンプが 止まると、井戸の そこで 水の 音が した。水路を つなげば 畑まで 水を 引けそうだ。'},
    reward:{well:1,dev:0},need:'r1',sub:true},
  r2:{n:'こわれた 温室',ch:2,days:2,floors:[4,5,6,7],steps:5,col:['#3a5a3a','#6a9a5a','#c8e0b0'],
    boss:{n:'温室の 農作業ロボット',kind:'farm',f:7,size:'mid',weak:['ice'],
      moves:[{n:'くさとり（よわった ものを ねらう）',k:'snipe',pow:1.3,w:3},{n:'せんていばさみ',k:'atk',pow:1.1,w:3},{n:'じゅふんドローンの むれ',k:'all',pow:.6,w:2},{n:'みずまき',k:'healAllE',w:1}],
      hello:'「サギョウ ヲ サイカイ シマス。ジャマナ 草 ヲ トリノゾキマス」',
      bye:'ロボットは 止まった。たなには、何年ぶんもの 栽培日誌が のこっていた。\n『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    reward:{seeds:['eggplant','shishito'],dev:2,slots:4},need:'r1'},
};
const ruinOpen=id=>{const R=RUINS[id];return !R.need||!!(G.ruins&&G.ruins[R.need]);};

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
  let h='<h2>🗺 でかける</h2><p style="font-size:13px;margin-top:-4px">遺跡へ 行くと、その日は 畑に もどれない。もどると 夜に なる。</p>';
  for(const id in RUINS){const R=RUINS[id];const open=ruinOpen(id),done=G.ruins&&G.ruins[id];
    h+='<div class="fc'+(done?' on':'')+'"><div class="fct">'+(R.sub?'⛏':'🏛')+' <b>'+R.n+'</b> '+(done?'<em class="tag">止めた</em>':'')+'</div><small>'+R.floors.length+'階＋ボス・'+R.days+'日がかり'+(R.sub?'（寄り道）':'（'+R.ch+'章）')+
      (R.days>1?(G.ask?' ・ 留守中は 村の みんなが 水やり':' ・ <span class="png">留守中の 水やりを 村で たのんでから</span>'):'')+'</small>'+
      (open?'<div class="lb">'+(G.scout&&G.scout[id]&&!done?'<button data-dr="'+id+'"'+(R.days>1&&!G.ask?' disabled':'')+'>🚪 とびらへ 直行</button>':'')+'<button data-go="'+id+'"'+(R.days>1&&!G.ask?' disabled':'')+'>行く</button></div>':'<small class="png">'+RUINS[R.need].n+'を 止めると 行ける</small>')+'</div>';}
  h+='<div class="row"><button data-vil>🏘 村へ</button><button data-n>やめる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=m.close;m.q('[data-vil]').onclick=()=>{m.close();villageMenu();};
  m.bg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{m.close();startRuin(b.dataset.go);});
  m.bg.querySelectorAll('[data-dr]').forEach(b=>b.onclick=()=>{m.close();startRuin(b.dataset.dr,true);});
}
function startRuin(id,direct){
  const R=RUINS[id];DG={ruin:id,fl:0,step:0,scene:'walk',got:{won:0,herb:0,mat:0}};
  if(direct){DG.fl=R.floors.length-1;DG.step=R.steps-1;}
  healAll();dgOpen();dgParty();requestAnimationFrame(dgDraw);
  playMusic&&TRACKS&&TRACKS.dungeon1&&SND.on&&(ensureAudio(),playMusic('dungeon1'));
  if(direct){dgSay('村人たちが 見つけた 道を とおって、いちばん 奥まで 来た。');walkMenu();setTimeout(()=>{if(DG&&DG.scene==='walk')step();},600);return;}
  dgSay(R.n+'に 入った。\nこわれた 明かりが またたいている。');walkMenu();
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
    if(DG.fl+1<R.floors.length){DG.stairs=1;dgSay('下への かいだんを 見つけた。');await wait(500);DG.fl++;DG.step=0;sfx('dig');dgSay((DG.fl+1)+'階に おりた。');walkMenu();return;}
    // ボスの へや
    dgSay('大きな とびらの 前に 来た。\n中で 何かが 動いている…');
    dgButtons([{n:'🚪 入る',cls:'go',f:()=>bossBattle()},{n:'🌿 やくそう',f:useHerbField,dis:!(G.inv.herb>0)},{n:'🏃 村へ もどる',f:()=>leaveRuin('back')}]);return;
  }
  const r=rnd();
  if(r<.55){const f=R.floors[DG.fl];const en=rollGroup(f,rnd).slice(0,3);await battle(en,{});}
  else if(r<.72){DG.item=1;const k=rnd();
    if(k<.5){G.inv.herb=(G.inv.herb||0)+1;DG.got.herb++;dgSay('こわれた たなに やくそうが あった。');}
    else if(k<.8){const w=5+Math.floor(rnd()*20);G.won+=w;DG.got.won+=w;dgSay('ふるい コインを '+w+'ウォンぶん 見つけた。');}
    else{G.mat=(G.mat||0)+1;DG.got.mat++;dgSay('つかえそうな ビニールの きれはしを ひろった。（設備の ざいりょう）');}
    sfx('pick');await wait(200);walkMenu();}
  else{dgSay(['しずかな 通路だ。','かべに 古い 字が ある。「…じゅんばんに…」','根っこが ゆかを わっている。','どこかで ポタポタと 水の 音がする。'][Math.floor(rnd()*4)]);await wait(150);walkMenu();}
}
function bossBattle(){
  const R=RUINS[DG.ruin],D=R.boss;
  const e=mkEnemy(D.f,'normal',{boss:D.size,name:D.n,weak:D.weak});e.moves=D.moves;e.robot=D.kind;e.id='robot_'+DG.ruin;e.mag=Math.round(curve('atk',D.f)*.55);
  dgSay(D.hello);battle([e],{boss:true});
}

// ---- 戦闘 ----
async function battle(enemies,opt){
  DG.scene='battle';const B=newBattle(G,enemies);DG.B=B;DG.opt=opt;DG.flash=enemies.map(()=>0);DG.fade=enemies.map(()=>12);
  for(const e of enemies)if(e.id&&!e.robot){G.seenE=G.seenE||{};G.seenE[e.id]=1;}
  sfx('enc');await wait(300);
  dgSay(enemies.map(e=>e.name).join('、')+'が あらわれた！');await wait(500);
  DG.auto=DG.autoAll||false;
  nextCmd([]);
}
function nextCmd(cmds){
  if(!DG||!DG.B)return;const B=DG.B;const i=G.party.findIndex((m,j)=>j>=cmds.length&&m.hp>0)<0?-1:cmds.length;
  // つぎに 指示する 仲間（たおれている 仲間は とばす）
  const P=G.party,N=P.length;let j=cmds.length;while(j<N&&P[j].hp<=0){cmds[j]=null;j++;}
  if(j>=N||DG.auto){for(let k=0;k<N;k++)if(cmds[k]===undefined)cmds[k]=G.party[k].hp>0?autoCmd(B,k):null;DG.cur=-1;dgParty();runTurn(cmds);return;}
  DG.cur=j;dgParty();const m=G.party[j];
  dgSay(m.name+'は どうする？');
  const sk=skillsOf(m).filter(k=>SKILLS[k].kind!=='passive');
  dgButtons([
    {n:'🐾 たたかう',cls:'go',f:()=>pickEnemy(t=>{cmds[j]={k:'attack',t};nextCmd(cmds);},()=>nextCmd(cmds))},
    {n:'✨ スキル',dis:!sk.length,f:()=>skillMenu(j,cmds)},
    {n:'🛡 ぼうぎょ',f:()=>{cmds[j]={k:'defend'};nextCmd(cmds);}},
    {n:'🌿 やくそう',dis:!(G.inv.herb>0),f:()=>pickAlly(false,t=>{cmds[j]={k:'item',item:'herb',t};nextCmd(cmds);},()=>nextCmd(cmds))},
    {n:'🤖 おまかせ',f:()=>{for(let k=j;k<N;k++)cmds[k]=G.party[k].hp>0?autoCmd(B,k):null;DG.cur=-1;runTurn(cmds);}},
    {n:DG.autoAll?'⏸ ずっと おまかせ 中':'⏩ ずっと おまかせ',f:()=>{DG.autoAll=!DG.autoAll;DG.auto=DG.autoAll;nextCmd(cmds);}},
    DG.opt.boss?{n:'―',dis:true,f:()=>{}}:{n:'🏃 にげる',f:()=>{for(let k=0;k<N;k++)cmds[k]=G.party[k].hp>0?{k:'run'}:null;runTurn(cmds);}},
    ...(j>0?[{n:'↩ もどる',f:()=>{cmds.length=Math.max(0,j-1);while(cmds.length>0&&G.party[cmds.length].hp<=0)cmds.length--;nextCmd(cmds);}}]:[]),
  ]);
}
function skillMenu(j,cmds){
  const m=G.party[j],sk=skillsOf(m).filter(k=>SKILLS[k].kind!=='passive');
  dgSay(m.name+'の スキル（MP '+m.mp+'）');
  dgButtons(sk.map(k=>{const S=SKILLS[k];return {n:S.name+' <small>MP'+(S.mp||0)+'</small>',dis:m.mp<(S.mp||0),f:()=>{
    const done=t=>{cmds[j]={k:'skill',s:k,t};nextCmd(cmds);};
    if(S.tgt==='enemy')pickEnemy(done,()=>skillMenu(j,cmds));
    else if(S.tgt==='ally')pickAlly(false,done,()=>skillMenu(j,cmds));
    else if(S.tgt==='dead')pickAlly(true,done,()=>skillMenu(j,cmds));
    else done(j);}};}).concat([{n:'↩ もどる',f:()=>nextCmd(cmds)}]));
}
function pickEnemy(done,back){
  const en=aliveEnemies(DG.B);if(en.length===1)return done(en[0]);
  DG.pick='enemy';dgSay('だれを ねらう？');
  dgButtons(en.map(i=>({n:DG.B.enemies[i].name,f:()=>{DG.pick=null;done(i);}})).concat([{n:'↩ もどる',f:()=>{DG.pick=null;back();}}]));
}
function pickAlly(dead,done,back){
  const list=G.party.map((m,i)=>i).filter(i=>dead?G.party[i].hp<=0:G.party[i].hp>0);
  if(!list.length){dgSay(dead?'たおれている 仲間は いない。':'');return back();}
  dgSay('だれに？');
  dgButtons(list.map(i=>({n:G.party[i].name+' <small>HP'+Math.max(0,G.party[i].hp)+'</small>',f:()=>done(i)})).concat([{n:'↩ もどる',f:back}]));
}
async function runTurn(cmds){
  if(!DG||!DG.B||DG.running)return;DG.running=1;
  const B=DG.B;dg$('dgCmd').innerHTML='';
  const ev=battleTurn(B,cmds,rnd);
  for(const e of ev){
    switch(e.t){
      case 'act':dgSay(e.text);await wait(380);break;
      case 'msg':dgSay(e.text);await wait(420);break;
      case 'hit':
        if(e.side==='e'){DG.flash[e.i]=6;dgPops.push({x:enemyX(e.i),y:60,s:String(e.dmg),c:e.weak?'#ffe060':'#ffffff',t:30});sfx('pick');if(e.weak||e.crit)dgShake=8;}
        else{dgShake=6;sfx('dig');}
        dgParty();if(e.text)dgSay(e.text);await wait(300);break;
      case 'heal':if(e.side==='e')dgPops.push({x:enemyX(e.i),y:60,s:'+'+e.amt,c:'#8aff9a',t:30});dgParty();if(e.text)dgSay(e.text);await wait(300);break;
      case 'status':case 'revive':dgParty();if(e.text)dgSay(e.text);await wait(380);break;
      case 'die':if(e.side==='e'){sfx('stamp');}dgParty();await wait(220);break;
      case 'sync':case 'buff':dgParty();break;
      default:if(e.text){dgSay(e.text);await wait(300);}
    }
  }
  if(!DG){return;}DG.running=0;dgParty();
  if(B.over)return endBattle();
  nextCmd([]);
}
async function endBattle(){
  if(!DG||!DG.B)return;const B=DG.B;
  if(B.over==='win'||B.over==='fled'){
    const rw=battleRewards(B);G.won+=rw.gold;DG.got.won+=rw.gold;save();
    if(DG.opt.boss)return bossDown();
    dgSay('やっつけた！'+(rw.gold?'\n'+rw.gold+'ウォンを ひろった。':'')+'\n（けいけんちは 食べて ためる）');sfx('harvest');await wait(400);
    DG.B=null;dgButtons([{n:'つづける',cls:'go',f:walkMenu}]);return;}
  if(B.over==='run'){DG.B=null;dgSay('にげきった。');await wait(300);walkMenu();return;}
  // 負け：何も 失わない。村で 目を さます
  DG.B=null;dgSay('目の前が まっくらに なった…');await wait(900);
  leaveRuin('lose');
}
async function bossDown(){
  const R=RUINS[DG.ruin],first=!(G.ruins&&G.ruins[DG.ruin]);G.ruins=G.ruins||{};G.ruins[DG.ruin]=1;
  DG.B=null;dgSay('「…テイシ…シマス」\n'+R.boss.n+'は 止まった。');sfx('fanfare');await wait(1200);
  const rw=R.reward,lines=[R.boss.bye];
  if(first){
    if(rw.seeds){G.seeds=G.seeds||{};rw.seeds.forEach(k=>G.seeds[k]=1);lines.push('🌱 たねを 手に入れた：'+rw.seeds.map(k=>CROPS[k].name).join('・'));}
    if(rw.well){G.well=1;lines.push('🚿 井戸と 水路が つながった。村で かん水チューブが 使えるように なった。');}
    if(rw.dev&&rw.dev>(G.dev||0)){G.dev=rw.dev;lines.push('🏘 村が 発展した（'+G.dev+'）。店の 品物が ふえた。');}
    if(rw.slots&&rw.slots>slotMax()){G.slotMax=rw.slots;lines.push('✨ みんなの スキル枠が '+rw.slots+'つに ふえた！');}
  }
  save();
  const m=modal('<h2>🏛 '+R.n+'</h2>'+lines.map(t=>'<p>'+t.replace(/\n/g,'<br>')+'</p>').join('')+'<div class="row"><button data-y class="go">村へ もどる</button></div>');
  m.q('[data-y]').onclick=()=>{m.close();leaveRuin('clear');};
}
function leaveRuin(why){
  const R=RUINS[DG.ruin];const got=DG.got;DG=null;dgClose();try{stopMusic();}catch(e){}
  healAll();
  const msg=why==='lose'?'村で 目を さました。おじいちゃんたちが 手当てを してくれた。（何も 失っていない）':why==='clear'?R.n+'から もどった。':'村へ もどった。';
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
