// ---- 2の 画面（v2/ui.js）を 3に 合わせる ための 上書き。V2 の かこいの 中で 動く ----
// ここに ない 関数は 2の ものを そのまま 使う（戦闘・文の 出方・コマンド・音 など）
// 保存は 3の もの（かこいの 外の save / load）を 使う
function save(){globalThis.save();}
function load(){return globalThis.load();}
// 3から さわる ための 小さな 入口
function setMode(m){mode=m;}
function getMode(){return mode;}
function setF(f){F=f;}
function getF(){return F;}
function frameAlive(){return true;}
// 上の 帯：お金
function updateTop(where){$('gold').textContent=G?(G.gold||0).toLocaleString('ja-JP')+' ウォン':'';if(where!==undefined)$('where').textContent=where;}
// 仲間の カード：職業の かわりに 主人公・性格
// 仲間の 札：顔・名前・HP と MP の バー（IMPROVE.md T2）。2の クリック処理が .pc と data-i を 使うので 残す
const PF={};
function portrait(m){const k=(m.id||m.name)+'|'+(m.look||'');if(!PF[k]){const c=memberSprite(m,'front',{});PF[k]=c.toDataURL();}return PF[k];}
function renderParty(act,hurt){
  if(!G){$('party').innerHTML='';return;}
  $('party').innerHTML=G.party.map((m,i)=>{const d=derived(m),hp=disp?disp[i].hp:m.hp,mp=disp?disp[i].mp:m.mp,hr=hp/d.maxhp;
    const sel=partyPick?(partyPick.ok(i)?'sel':'nosel'):'';
    return `<div data-i="${i}" class="pc ${hp<=0?'dead':hr<.3?'low':''} ${act===i?'act':''} ${hurt===i?'hurt':''} ${sel}"><img class="pf" src="${portrait(m)}" alt=""><div><div class="nm"><b>${esc(m.name)}</b><span class="cl">Lv${m.lv}</span></div>
    <div class="jb">${esc(m.hero?'主人公':m.trait&&TRAITS[m.trait]?TRAITS[m.trait].n:'')}</div></div>
    <div class="bars"><div class="lbl"><span>HP</span><span>${hp<=0?'たおれた':hp+'/'+d.maxhp}</span></div><div class="bar"><i style="width:${100*Math.max(0,hr)}%;background:${hr<.3?'var(--bad)':hr<.6?'#e8b02a':'var(--hp)'}"></i></div>
    <div class="lbl"><span>MP</span><span>${mp}/${d.maxmp}</span></div><div class="bar"><i style="width:${d.maxmp?100*mp/d.maxmp:0}%;background:var(--mp)"></i></div></div><div class="st">${statusTags(m,i,hp).join('')}</div></div>`;}).join('');
}
// 主人公は かざりなし、村人は 2の 職業の かざり
function memberSprite(m,view,pose){if(m.look)return wombatSprite(m.look,view,pose);
  return cached('h3|'+view+JSON.stringify(pose||{}),()=>{const r=view==='side'?renderWombat(pose||{}):renderFront(pose||{});return toCanvas({W:r.W,H:r.H+8,ax:r.ax,img:new Array(8*r.W).fill(0).concat(r.img)});});}
// 村で 3匹が ならんで 待つ（2と 同じ）
function party3(y){const P=G?G.party:[];P.forEach((m,i)=>{const t=now/1000+i*1.7,blink=(t%4)<.15,bob=Math.floor((now/520+i)%2);
  const spr=memberSprite(m,'front',{eye:blink?'closed':undefined,bob});drawSpr(spr,96-20+(i-(P.length-1)/2)*50,y-spr.height);});}
// 村：2の 村の 絵を もとに、穴の かわりに 金属の とびら、掲示板、畑
function drawTown(){
  grad(0,90,'#7cc6ee','#d6f0f8');rect(0,88,SW,56,'#6aa84a');rect(0,88,SW,3,'#86c25e');tree(22,92,1.3,'#5c8f6a');tree(170,94,1.5,'#5c8f6a');burrow(6,112,12);
  // 金属の とびら（いもの 下の 地下室）
  ctx.fillStyle='#4a3420';ctx.beginPath();ctx.ellipse(122,95,20,6,0,0,7);ctx.fill();rect(108,92,28,5,'#6a7480');rect(108,92,28,1,'#9aa4b0');rect(120,93,4,3,'#3a4048');
  // 掲示板
  rect(150,74,2,18,'#6a4626');rect(170,74,2,18,'#6a4626');rect(146,66,30,14,'#a87a48');rect(146,66,30,1,'#c89a68');
  const papers=G&&G.exOK?2:1;for(let i=0;i<papers;i++){rect(149+i*9,68,7,9,'#f8f0dc');rect(150+i*9,70,5,1,'#8a7a5a');}
  if(G&&G.reports&&G.reports.some(r=>!r.read)&&Math.floor(now/300)%2)rect(173,62,4,4,'#d8463a');
  // 小さな 畑
  for(let k=0;k<3;k++){rect(40+k*16,104,13,6,'#6a4a2a');for(let l=0;l<3;l++)rect(42+k*16+l*4,102,2,2,'#4f9a36');}
  clouds('rgba(255,255,255,.85)');birds('#3a3a4a');party3(132);drawFFX(0,0);
}
async function enterTown(arrive){
  mode='town';F=null;B=null;disp=null;busy=false;heldDir=null;showPad(false);
  document.body.classList.remove('farm');
  renderParty();updateTop('ユーカリ村');playMusic('town');
  if(arrive)await talks(arrive);
  townMenu();
}
// 村の コマンド：「遠征」「仲間」「くらし」に 分けて 並べる（IMPROVE.md V2）。畑へ もどるは 下の ナビ
{const _sc=setCmds;setCmds=function(...a){document.body.classList.remove('tmain');return _sc(...a);};}
// 戦いの 仲間の 立つ 位置：右上の ボタン（会話の 速さ・音）に 重ならない よう 少し 下へ、右端で 切れない よう 少し 左へ
partyPos=function(i){return {x:126+i*4,y:16+i*38};};
function setCmdGroups(groups){
  // 村の メニュー：スマホで 1画面に 入る ように、絵文字を 上に のせた 3列の タイル（見出しは 細い 線だけ）
  const c=$('cmd');c.innerHTML='';cmdList=[];c.className='tg';document.body.classList.add('tmain');let n=0;
  for(const g of groups){const h=document.createElement('div');h.className='head';h.textContent=g.h;c.appendChild(h);
    for(const it of g.items){const b=document.createElement('button');const m=/^(\S+)\s+(.*)$/.exec(it.label);
      b.innerHTML=(m?'<span class="ic">'+esc(m[1])+'</span><span class="lb">'+esc(m[2])+'</span>':esc(it.label))+(it.badge?'<em class="cbadge">'+esc(it.badge)+'</em>':'')+(it.sub?'<small>'+esc(it.sub)+'</small>':'');
      if(it.cls)b.className=it.cls;if(it.dis)b.disabled=true;b.style.animationDelay=Math.min(n++,10)*22+'ms';
      b.onclick=()=>{if(b.disabled||inputBlocked())return;snd('tap');it.fn();};c.appendChild(b);if(!it.dis)cmdList.push(it);}}
  c.scrollTop=0;
}
// 村の いまの ようす（遠征中・新しい 報告・けが）を 短く。何も なければ 村の ひとこと（IMPROVE.md V3）
function townStatus(){
  const L=[];
  for(const e of G.exps||[])L.push('🗺 '+e.ids.map(id=>vilOf(id).name).join('・')+'が '+RUINS[e.ruin].n+'へ 遠征中（'+(e.day+1)+'日目）');
  const ur=(G.reports||[]).filter(r=>!r.read).length;if(ur)L.push('📜 遠征の 報告が '+ur+'つ とどいている');
  for(const v of G.vil||[])if(!v.away&&v.cond!=='ok')L.push((v.cond==='hurt'?'🩹 ':'💤 ')+v.name+'は '+(v.cond==='hurt'?'けが':'つかれ')+'で 休んでいる（あと'+v.rest+'日）');
  if(!L.length)L.push(['村は のどかだ。','どこかで 鳥が ないている。','風が 草を ゆらしている。'][G.day%3]);
  return L.slice(0,3).join('\n');
}
function townMenu(){
  mode='town';advance=null;updateTop('ユーカリ村');renderParty();hotspots(true);
  const ur=(G.reports||[]).filter(r=>!r.read).length;
  setMsg(townStatus());
  setCmdGroups([
    {h:'遠征',items:[
      {label:'📋 掲示板',sub:G.exOK?'遠征を たのむ':'まだ たのめない',fn:()=>globalThis.boardMenu()},
      {label:'📜 報告',badge:ur?'新しい '+ur:'',sub:(G.reports||[]).length?'遠征の 日記を 読む':'まだ ない',fn:()=>globalThis.reportList(),dis:!(G.reports||[]).length}]},
    {h:'仲間',items:[
      {label:'⚔ パーティ',sub:'3匹・装備・スキル',fn:()=>globalThis.teamMenu()},
      {label:'🐾 村人',sub:'ようすを 見る',fn:()=>globalThis.villagerList()}].concat(RAIDS.some(R=>raidOpen(R))?[{label:'🐨 コアラ討伐',badge:RAIDS.some(R=>raidOpen(R)&&!(G.raidNews3||{})[R.id])?'新しい たのみ':'',
        sub:G.raidDay===G.day?'きょうは もう 行った':'遺跡へ 行かずに たたかえる',fn:()=>raidMenu3(),cls:'wide'}]:[])},
    {h:'くらし',items:[
      {label:'🏪 店',sub:'装備を 買う',fn:()=>globalThis.shopMenu()},
      {label:'🔨 建てる',sub:G.store?'倉庫が ある':'倉庫',fn:()=>globalThis.buildMenu()},
      {label:'👴 おじいちゃんたち',sub:'むかしの 話',fn:()=>globalThis.grandMenu()},
      {label:'🌰 自分の 種',sub:(()=>{const n=Object.values(G.saved||{}).reduce((a,b)=>a+b,0);return n?n+'こ':'まだ ない';})(),fn:()=>globalThis.seedBag()},
      {label:'🏅 かくし装備',sub:(()=>{const n=Object.keys(G.hidden||{}).length;return n?n+'こ 見つけた':'条件を みたすと 手に 入る';})(),fn:()=>globalThis.hiddenMenu()},
      {label:'🙋 畑を たのむ',sub:[G.ask?'水やり':'',G.askPick?'収穫':''].filter(Boolean).join('・')+(G.ask||G.askPick?'を たのんでいる':'たのんでいない'),fn:()=>globalThis.askMenu(),cls:'wide'}]},
  ]);
}
// 村の 絵の 上の 札：絵の 中の ものを おしても 開ける（IMPROVE.md V1）。位置は drawTown の 絵に あわせた 割合
function hotspots(on){
  let el=document.getElementById('hot');
  if(!el){el=document.createElement('div');el.id='hot';$('screen').appendChild(el);
    const H=[['📋 掲示板',80,42,()=>globalThis.boardMenu()],['🚪 遺跡',63,58,()=>globalThis.departMenu()],['🌱 畑',33,66,()=>globalThis.goFarm()],['👴 おじいちゃん',15,71,()=>globalThis.grandMenu()]];
    for(const [t,x,y,fn] of H){const b=document.createElement('button');b.textContent=t;b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>{if(mode!=='town'||inputBlocked())return;snd('tap');fn();};el.appendChild(b);}}
  el.hidden=!on;
}
// ---- 遺跡の 中：歩く 操作は しない（「進む」で 自動で 歩く）。地図は 歩く ようすを 見せる ための 絵 ----
function tryMove(){}
function drawField(){globalThis.drawRuin(ctx,now);}
function drawMinimap(){}
function fieldEnter(){hotspots(false);mode='field';busy=false;showPad(false);document.body.classList.remove('farm');}
function fieldLeave(){mode='town';F=null;}
// ---- 戦闘：2の 戦闘を そのまま 使い、終わりだけ 3の きまりに（経験値は 少し・ウォン）----
async function battleLoop(){
  while(true){
    disp=G.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison}));BA.tstat={};renderParty();
    const rr=B.opt.rr||R;
    const cmds=B.opt.replay?G.party.map((m,i)=>m.hp>0?autoCmd(B,i):null):await inputPhase();
    if(B.opt.replay)setCmds([{label:'✖ ふりかえりを やめる',cls:'wide sub',fn:()=>{B.opt.stop=1;}}]);
    BA.cmds=cmds;enemyMark=null;partyPick=null;BA.pickE=null;
    renderParty();if(!B.opt.replay)setCmds([]);
    B.track=true;BA.vs=visState(B);
    const ev=battleTurn(B,cmds,rr);
    await playEvents(ev);
    if(B.over||B.opt.stop||B.turn>80){await endBattle();return;}
  }
}
// ---- ボスを 倒した 演出（IMPROVE.md S1）----
// 手本：クロノ・トリガー／FF6 の ボスの 消え方（とどめで 止まる→白く 光る→色が 変わって ふるえる→消える）。
// ふつうの 敵（0.45秒で 消える）と 長さを 変えて、大きな 相手を 倒した 手ごたえに する。
// 落ちついた 画面（設定）では 白い 光と ゆれを 出さず、短く する
// ボスの 名札と HP：絵の 中の 7px の 字では 読みにくく、上の 帯（場所・お金）と 重なった ので、
// 上の 帯の「場所」の かわりに HTML で 出す（IMPROVE.md 10章）
function bossBar(){let el=$('bossbar');if(!el){el=document.createElement('div');el.id='bossbar';el.hidden=true;
  el.innerHTML='<span class="bl">BOSS</span><b></b><span class="bb"><i></i></span>';$('top').insertBefore(el,$('top').querySelector('.r'));}return el;}
function bossPlate(){
  const el=bossBar(),i=B.enemies.findIndex(e=>e.boss||e.guardian);
  const on=!!(B.boss||(B.opt&&B.opt.guard))&&i>=0;el.hidden=!on;document.body.classList.toggle('bossb',on);if(!on)return;
  const e=B.enemies[i],a=BA.e[i];el.classList.toggle('gone',!!(a&&(a.bd!=null||a.dead)));
  const r=Math.max(0,((a&&a.show!=null)?a.show:e.hp)/e.max),nm=e.name.replace(/ [A-E]$/,'');
  if(el.dataset.n!==nm){el.dataset.n=nm;el.querySelector('b').textContent=nm;}
  const bar=el.querySelector('i');bar.style.width=(r*100).toFixed(1)+'%';bar.className=r<.3?'lo':r<.6?'mid':'';
}
function partySparkleAll(){G.party.forEach((m,i)=>{if(m.hp>0)partySparkle(i);});}
const BD_T=calm=>calm?{stop:300,flash:300,shake:300,off:700,dis:1100,end:1800,rest:250}:{stop:420,flash:420,shake:1220,off:1800,dis:2420,end:3280,rest:520};
async function bossDown(i){
  const a=BA.e[i],p=BA.pos[i];if(!a||!p)return;
  const calm=!!(G&&G.reduce),T=BD_T(calm);
  stopMusic();setMsg('',false,0);a.bd=now;a.dead=0;a.seed=Math.floor(R()*1e6);se3('crunch');
  const at=ms=>sleep(Math.max(0,a.bd+ms-now));
  const spark=(n,cols)=>{for(let k=0;k<n;k++){const x=p.x+p.w*(.2+R()*.6),y=p.y+p.h*(.15+R()*.7),an=R()*Math.PI*2,sp=20+R()*40;
    BA.fx.push({k:'p',t0:now,x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-20,g:120,col:cols[k%cols.length],life:300+R()*300,sz:R()<.5?2:1});}};
  if(!calm)for(let k=0;k<3;k++){await at(T.stop+k*270);flashT=now;se3('zap');spark(10,['#ffffff','#fff6a0','#7cf0ff']);}
  await at(T.shake);se3('down');
  // 体の あちこちで 小さな 爆発
  for(let tt=T.shake+120;tt<T.dis-80;tt+=calm?240:170){await at(tt);const x=p.x+p.w*(.15+R()*.7),y=p.y+p.h*(.1+R()*.75);
    BA.fx.push({k:'blast',t0:now,x,y,life:340});spark(5,['#ffb040','#ffe070','#ff6a3a']);se3('pop');}
  await at(T.dis);if(!calm){flashT=now;shakeT=now;}se3('boom');
  // 上から すじに なって くずれる。くずれた ところから ちりが 舞う
  for(let k=0;k<8;k++){await at(T.dis+k*(T.end-T.dis)/8);const y=p.y+p.h*k/8;
    for(let j=0;j<7;j++)BA.fx.push({k:'p',t0:now,x:p.x+R()*p.w,y:y+R()*p.h/8,vx:(R()-.5)*30,vy:-15-R()*30,g:-10,col:R()<.6?'#b8b8b0':'#e8e8e0',life:500+R()*400,sz:R()<.4?2:1});}
  await at(T.end);a.bd=null;a.dead=now-1000;
  await sleep(T.rest); // 静けさ（ファンファーレの 前の 間）
}
function drawBossDie(e,a,p){
  const t=now-a.bd,calm=!!(G&&G.reduce),T=BD_T(calm);if(t>=T.end)return;
  const spr=enemySprite(e.look),dead=e.look&&e.look.robot?robotSprite(e.look.robot,true):spr;
  let img=t<T.off?spr:dead,sx=0;
  if(t<90)img=cached('sil|'+JSON.stringify(e.look),()=>silhouette(spr,'#ffffff')); // とどめの 一瞬
  else if(t>=T.flash&&t<T.shake){if(now-flashT<120)img=cached('sil|'+JSON.stringify(e.look),()=>silhouette(spr,'#ffffff'));}
  else if(t>=T.shake&&t<T.dis){const k=(t-T.shake)/(T.dis-T.shake);if(!calm)sx=Math.round((Math.floor(t/45)%2?1:-1)*(1+k*3));
    const cols=['#ff5a4a','#ffffff','#6ad0ff'];const c=cols[Math.floor(t/110)%3]; // 1秒に 9回 未満（点滅を つよく しすぎない）
    ctx.drawImage(img,Math.round(p.x+sx),Math.round(p.y),p.w,p.h);ctx.globalAlpha=calm?.35:.55;
    ctx.drawImage(cached('sil|'+c+'|'+JSON.stringify(e.look)+(t<T.off?'':'off'),()=>silhouette(img,c)),Math.round(p.x+sx),Math.round(p.y),p.w,p.h);ctx.globalAlpha=1;return;}
  if(t>=T.dis){ // 1ドットの 行ごとに、上から 消える。のこりの 行は 左右に ずれる
    const k=(t-T.dis)/(T.end-T.dis),rows=img.height,sc=p.h/rows;
    for(let r=0;r<rows;r++){const v=(r/rows)*.75+((a.seed*(r+7))%97)/97*.25;if(v<k)continue;
      const j=calm?0:Math.round((((a.seed>>3)*(r+3))%5-2)*k*3);
      ctx.drawImage(img,0,r,img.width,1,Math.round(p.x+j),Math.round(p.y+r*sc),p.w,Math.ceil(sc));}
    return;}
  ctx.drawImage(img,Math.round(p.x+sx),Math.round(p.y),p.w,p.h);
}
async function endBattle(){
  disp=null;renderParty();const opt=B.opt||{};
  if(opt.replay){await talk(B.over==='win'?'かった！':B.over==='lose'?'まけて しまった…':'ふりかえりを やめた。');const P=opt.party0;G=opt.g0;B=null;BA=null;mode="town";opt.done&&opt.done();return;}
  if(B.over==='win'||B.over==='fled'){
    const rw=battleRewards(B);const rid=typeof RU!=='undefined'&&RU?RU.ruin:null;rw.gold=Math.round(rw.gold*bgold(rid));const xp=Math.max(B.over==='win'?1:0,Math.round(rw.exp*bxp(rid)));
    stopMusic();BA.win=now;G.battles=(G.battles||0)+1;
    // ボスは 長い ファンファーレ（2声）。ふつうの 敵は 2と 同じ 短い ジングル
    if(opt.boss){jingle('G4 C5 E5 G5 - - E5 - F5 A5 - - G5 - - - E5 F5 G5 - C6 - - - - -',.095);jingle('E4 E4 G4 C5 - - C5 - D5 F5 - - E5 - - - C5 D5 E5 - G5 - - - - -',.095);
      banner('VICTORY!',B.enemies[0].name.replace(/ [A-E]$/,'')+'を 止めた','#ffd36b',2600);partySparkleAll();await sleep(1700);}
    else jingle('C5 E5 G5 C6 - G5 C6 - -',.1);
    await talk('やっつけた！'+(rw.gold?'\n'+rw.gold+'ウォンを ひろった。':'')+(xp?'\nけいけんち '+xp+'（たおれていない 仲間に）':''));
    G.gold=(G.gold||0)+rw.gold;updateTop();if(typeof RU!=='undefined'&&RU)RU.xp=(RU.xp||0)+xp; // 村に 帰ったら 話して 聞かせる
    for(const m of G.party){if(m.hp<=0||!xp)continue;const L=addExp(m,xp);const mi=G.party.indexOf(m);
      if(L){jingle('G5 C6 E6 G6',.08);banner('LEVEL UP!',m.name+'  Lv'+L,'#7cf0ff',1700);partySparkle(mi);renderParty();await talk(m.name+'は レベル'+L+'に あがった！');const ul=upLines(m);if(ul){jingle('C6 E6',.06);await talk(ul);}}}
    save();
    const after=opt.after;B=null;BA=null;disp=null;mode="field";fadeT=now;renderParty();
    if(after)after(opt.boss?'boss':'win');return;
  }
  if(B.over==='run'){const after=opt.after;B=null;BA=null;disp=null;mode="field";fadeT=now;renderParty();if(after)after('run');return;}
  stopMusic();snd('die');
  await talk('ウォンバットたちは ちからつきて しまった…');
  // 最初の 遺跡（チュートリアル）だけは やりなおせる。それ以外は 村の みんなが 運んで くれて、全員 けがを する
  const c=opt.tut?await ask('どうする？\n（ここは さいしょの 遺跡。何も 失わないよ）',[{label:'↻ たたかいの 前から やりなおす',cls:'wide hi'},'🏠 村に もどる']):1;
  if(!opt.tut)await talk('……気が つくと、村の みんなに かつがれていた。');
  const init=JSON.parse(B.init),snap=opt.snap0;
  if(opt.tut||c===0)G.party.forEach((m,i)=>{if(snap&&snap[i])Object.assign(m,snap[i]);});
  B=null;BA=null;disp=null;mode="field";fadeT=now;
  if(c===0){startBattle(init,opt);return;}
  if(opt.after)opt.after('lose');
}

// ---- コアラ討伐（2の 寄り道を 3へ。2026-12-15）----
// 村の 近くに 出る コアラの 3匹組を、おじいちゃんたち（2の 主人公の 世代）の たのみで 追いかえす。
// 遺跡へ 行かずに 戦いを ためせる。1日 1回。負けても 何も 失わない（やりなおすか 村へ もどる）。
// コアラの 動き（決まった 順の 連携）は 2の RAIDS を そのまま 使い、強さ（f と 倍率）だけ 3に あわせる
const RAID3={
  r1:{f:3,un:()=>!!(G.ruins&&G.ruins.s0),lock:'村はずれの 物置の ボスを 止めると',gift:'w4'},
  r2:{f:5,un:()=>nCleared()>=1,lock:'地図の 遺跡で ボスを 1台 止めると',gift:'a5'},
  r3:{f:7,un:()=>nCleared()>=3,lock:'地図の 遺跡で ボスを 3台 止めると',gift:'x5'},
  r4:{f:8,un:()=>!!(G.ruins&&G.ruins.k0&&G.ruins.t0),lock:'観測所と 倉庫の ボスを 止めると',gift:'a6'},
  r5:{f:10,un:()=>!!G.cleared,lock:'種の 保存庫の 奥へ 行くと',gift:'x6'},
  r6:{f:11,un:()=>Object.keys(G.villages||{}).length>=3,lock:'3つの 村に 畑が できると',gift:null},
  r7:{f:24,un:()=>!!(G.raids&&G.raids.r6),lock:'コアラの 王たちを 追いかえすと',gift:'wd'},
};
// さいごの 討伐：ドロップベア（2の 隠しボス。2026-12-15 持ち主の 決定）。6匹の コアラを 1匹ずつ よび、ぜんぶ たおすまで たおれない
RAIDS.push({id:'r7',f:24,name:'ドロップベア',hint:'',members:[]});
const DB3_KOALA={hp:.5,atk:.6};
secretKoala=function(n){const pal=SECRET_CALLS[n];const o=RAIDS.flatMap(R=>R.members).find(m=>m.pal===pal);const R7=RAIDS.find(R=>R.id==='r7'),S=RAID_SCALE.r7||{hp:1,atk:1};
  const e=raidKoala(o,R7.f,{hp:DB3_KOALA.hp*S.hp,atk:DB3_KOALA.atk*S.atk},'dbk'+n);e.prio=true;return e;};
function dropBear3(R){const f=R.f,S=RAID_SCALE.r7||{hp:1,atk:1},v=k=>curve(k,f),D=SECRET_BOSS;const e=mkEnemy(f,'normal',{boss:'big',name:D.name,weak:[]});
  e.hp=e.max=Math.round(v('hp')*12*S.hp);e.atk=Math.round(v('atk')*1.3*S.atk);e.mag=Math.round(v('atk')*.9*S.atk);e.def=Math.round(v('def')*1.4);e.spd=Math.round(v('spd')*1.25);
  e.acts=D.acts;e.moves=D.moves;e.look=D.look;e.id='dropbear';e.secret=true;e.callN=1;e.raid=true;e.exp=0;e.gold=0;e.statusMul=.4;return [e,secretKoala(0)];}
{const _re=raidEnemies;raidEnemies=R=>R.id==='r7'?dropBear3(R):_re(R);}
// 倍率：解放された ころの パーティ（シミュレーション）で はじめて 勝てる 見こみが 5〜7割
// 見こみの パーティ（主人公＋2匹）：r1 Lv5 いし・かわ／r2 Lv6 くまで・こうら・ベルト／r3〜r6 Lv7〜10 てつ・そうこう・ベルト
const RAID3_SCALE={r1:{hp:1.2,atk:1.05},r2:{hp:1.4,atk:1.2},r3:{hp:1.6,atk:1.35},r4:{hp:.95,atk:.78},r5:{hp:.74,atk:.66},r6:{hp:.8,atk:.7},r7:{hp:.7,atk:.7}}; // 30回の 勝ち：r1 7割・r2 8割・r3〜r6 5〜8割（ゆれ 大きめ）
RAIDS.forEach(R=>{R.f=RAID3[R.id].f;RAID_SCALE[R.id]=RAID3_SCALE[R.id];});
const RAID3_NEWS={
  r1:['村はずれに コアラが 出るように なった。','わしらが 若い ころにも おったわい','3匹で 連携して くるぞ'],
  r2:'こんどは 畑の そばに 出た。歌ったり 毒を まいたり、やっかいな 連中じゃ',
  r3:'井戸の そばに、かたい コアラたちが いすわっておる',
  r4:'森で まいごが ふえておる。コアラたちが 森を まどわして いるらしい',
  r5:'夜に なると、かんむりを つけた コアラが 村の まわりを うろつくそうじゃ',
  r6:'コアラの 王たちが いっせいに 来おった！ 気を ぬくでないぞ',
  r7:()=>['王たちが 森へ にげた あと、\nもっと 大きな 影が 木の 上に おるそうじゃ',prevSecret()?'ドロップベアじゃ。\nわしらが 穴の 底で たたかった あいつじゃ':'ドロップベアじゃ。\nむかし 村で 聞いた 昔話の とおりじゃ']};
// 2の セーブで ドロップベアに 勝って いるか（おじいちゃんが 知って いるか）
const prevSecret=()=>{try{const P=globalThis.readPrev();return !!(P[Math.min(G.prevSel||0,P.length-1)]||{}).secret;}catch(e){return false;}};
const raidOpen=R=>RAID3[R.id].un();
// 討伐の まえの 説明（2行まで。くわしい 動きは 戦いの 中で 見せる）
const RAID3_HINT={r1:'せんしが かばい、そうりょが 回復。\nまほうつかいは 大魔法を ためる。',r2:'歌で 強く なり、からてかが 大わざ。\nどくつかいの のろいに 注意。',
  r3:'かたくて やりかえして くる。\nみんなで 回復も する。',r4:'ねむらせたり 弱らせたり。\n状態異常の 子が ねらわれる。',
  r5:'歌の あいだ、忍者が 何度も おそう。\nあなほりが いると 毎ターン 回復。',r6:'力・魔法・守り ぜんぶ もつ 王たち。\n大わざの まえぶれを 見のがすな。',r7:'ドロップベアは コアラを 1匹ずつ よぶ。\nコアラが いる あいだは たおれない。'};
function raidPic(c,R){const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  let E=[];try{E=raidEnemies(R).slice(0,R.id==='r7'?1:3);}catch(e){}const S=E.map(e=>enemySprite(e.look));if(!S.length)return;
  const sc=Math.min(c.height/Math.max(...S.map(s=>s.height)),c.width/S.reduce((a,s)=>a+s.width,0));let x=(c.width-S.reduce((a,s)=>a+s.width*sc,0))/2;
  for(const s of S){const w=s.width*sc,hh=s.height*sc;g.drawImage(s,Math.round(x),Math.round(c.height-hh),Math.round(w),Math.round(hh));x+=w;}}
function raidMenu3(){
  const gname=()=>{try{const P=globalThis.readPrev();return (P[G.prevSel||0]||{names:['ガッシJr']}).names[0];}catch(e){return 'おじいちゃん';}};
  G.raids=G.raids||{};
  // 見やすさ（2026-12-16 持ち主「コアラ討伐の 画面が 見にくい」）：文字の ボタンの 列を やめ、コアラの 絵つきの カードを ならべた シートに する。
  // まだ 勝って いない 回が 上、勝った 回、まだ 出ない 回（1枚に まとめる）の じゅん。スマホでも 絵と 名前と ようすが 一目で わかる
  const ord=R=>G.raids[R.id]?1:0,open=RAIDS.filter(R=>raidOpen(R)).sort((a,b)=>ord(a)-ord(b)),locked=RAIDS.filter(R=>!raidOpen(R)),today=G.raidDay===G.day;
  let h='<h2>🐨 コアラ討伐</h2><p class="rdn">'+(today?'きょうは もう 行った。また あした。':'村の 近くに 出る コアラを 追いかえそう。<br>勝つまで その日の うちに 何度でも いどめる。')+'</p><div class="rdg">';
  for(const R of open){const n=G.raids[R.id]||0,gift=!n&&RAID3[R.id].gift;
    h+='<div class="rdc'+(n?' won':'')+'"><canvas width="120" height="56" data-r="'+R.id+'"></canvas><div class="rdi"><b>'+R.name+'</b>'+
      (n?'<em class="rdw">✔ 追いかえした '+n+'回</em>':'<em class="rdnew">まだ 勝って いない</em>')+
      '<small>'+(n?'もう一度 たたかえる':'はじめて 勝つと：'+(gift?EQUIP[gift].n:'たくさんの けいけんち'))+'</small></div>'+
      '<button data-go="'+R.id+'"'+(today?' disabled':'')+'>'+(today?'あした':'いどむ')+'</button></div>';}
  if(locked.length)h+='<div class="rdc lk"><span class="rdq">？</span><div class="rdi"><b>まだ 出て いない 討伐（あと '+locked.length+'）</b><small>'+RAID3[locked[0].id].lock+' 出て くる</small></div></div>';
  h+='</div><div class="row"><button data-n>もどる</button></div>';
  const m=globalThis.modal(h);m.bg.querySelector('.modal')&&m.bg.querySelector('.modal').classList.add('raidm');
  // コアラたちの 絵（戦いと 同じ ドット絵を、カードの 大きさに 小さく ならべる）
  m.bg.querySelectorAll('[data-r]').forEach(c=>raidPic(c,RAIDS.find(r=>r.id===c.dataset.r)));
  m.bg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{snd('tap');m.close();raidDetail3(RAIDS.find(r=>r.id===b.dataset.go),gname());});
  m.q('[data-n]').onclick=()=>{snd('tap');m.close();townMenu();};
  setMsg(today?'きょうは もう 討伐に 行った。また あした。':'コアラ討伐');setCmds([{label:'🐨 討伐の 一覧',fn:raidMenu3,cls:'wide hi'},{label:'← もどる',fn:townMenu,cls:'wide sub'}]);
}
function raidReward3(R,first){const f=R.f,u=(R.id==='r6'||R.id==='r7')?URA_GOLD:1;return {exp:Math.round(curve('exp',f)*(first?14:5)),gold:Math.round(curve('gold',f)*(first?8:3)*u)};} // 裏の 討伐は ウォンも 裏と 同じ 倍率
async function raidDetail3(R,gn){
  G.raidNews3=G.raidNews3||{};
  if(!G.raidNews3[R.id]){G.raidNews3[R.id]=1;save();{const N=RAID3_NEWS[R.id];for(const l of [].concat(typeof N==='function'?N():N))await talk(gn+'「'+l+'」');}}
  if(G.raidDay===G.day){await talk('きょうは もう 討伐に 行った。また あした。');raidMenu3();return;}
  const first=!G.raids[R.id],rw=raidReward3(R,first),gift=first&&RAID3[R.id].gift;
  // 出かける 前の 確認も、一覧と 同じ シートで（文の 枠と ボタンだと 背の 低い スマホで「もどる」が かくれた）
  const go=await new Promise(res=>{const rew=['けいけんち '+rw.exp,rw.gold+'ウォン'].concat(gift?[EQUIP[gift].n]:[]).concat(first&&(R.id==='r6'||R.id==='r7')?['称号']:[]);
    const m=globalThis.modal('<h2>🐨 '+R.name+'</h2><canvas class="rdbig" width="200" height="80" data-r="'+R.id+'"></canvas><p class="rdh">'+(RAID3_HINT[R.id]||R.hint).replace(/\n/g,'<br>')+'</p>'+
      '<p class="rdrw"><b>ほうび</b>'+rew.join('・')+'</p><div class="row"><button data-n>もどる</button><button class="go" data-ok>⚔ 討伐に 行く</button></div>');
    m.bg.querySelector('.modal')&&m.bg.querySelector('.modal').classList.add('raidm');
    const c=m.bg.querySelector('[data-r]');if(c)raidPic(c,R);
    m.q('[data-n]').onclick=()=>{snd('tap');m.close();res(false);};m.q('[data-ok]').onclick=()=>{snd('tap');m.close();res(true);};});
  if(!go){raidMenu3();return;}
  G.party.forEach(m=>{const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;m.poison=false;});
  G.raidDay=G.day;save();showPad(false);$('overlay').innerHTML='';
  startBattle(raidEnemies(R),{raid:{id:R.id,name:R.name},ts:3,tut:true,snap0:G.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison})),after:async r=>{
    if(r!=='win'&&r!=='boss'){G.raidDay=null;save();enterTown();return;} // 負け：何も 失わない（あしたを 待たずに また 行ける）
    G.raids[R.id]=(G.raids[R.id]||0)+1;mode='town';fadeT=now;updateTop('ユーカリ村');hotspots(false);try{playMusic('town');}catch(e){}
    const db=R.id==='r7';banner(first?'討伐 せいこう！':'討伐 せいこう',db?'ドロップベアは 木の 上へ かえっていった':'コアラたちは 森へ にげていった','#ffd36b',2200);flashT=performance.now();await sleep(900);
    await talk((db?'ドロップベアは 幹を つたって 木の 上へ かえっていった！':'コアラたちは 森の 奥へ にげていった！')+'\nけいけんち '+rw.exp+'・'+rw.gold+'ウォン');G.gold=(G.gold||0)+rw.gold;updateTop();
    for(const m of G.party){if(m.hp<=0)continue;const L=addExp(m,rw.exp),mi=G.party.indexOf(m);
      if(L){jingle('G5 C6 E6 G6',.08);banner('LEVEL UP!',m.name+'  Lv'+L,'#7cf0ff',1700);renderParty();await talk(m.name+'は レベル'+L+'に あがった！');const ul=upLines(m);if(ul)await talk(ul);}}
    if(gift){G.owned=G.owned||{};G.owned[gift]=(G.owned[gift]||0)+1;snd('quest');try{await globalThis.getCard({kind:'equip',title:'装備を 手に いれた',name:EQUIP[gift].n,sub:eqStatText(EQUIP[gift])});}catch(e){banner('★ GET ★',EQUIP[gift].n,'#d098ff',2200);}await talk((R.id==='r7'?'ドロップベアが 落として いった '+EQUIP[gift].n+'を ひろった！':'お礼に、'+gn+'から '+EQUIP[gift].n+'を もらった！')+'\n'+(EQUIP[gift].d||''));}
    if(first&&R.id==='r7'){G.title='森の 伝説';snd('quest');banner('★ 称号 ★','森の 伝説','#ffd36b',2600);await talk('★ ドロップベアを 追いかえした！\n称号「森の 伝説」を もらった！');}
    if(first&&R.id==='r6'){G.title='村の まもりて';snd('quest');banner('★ 称号 ★','村の まもりて','#ffd36b',2600);await talk('★ コアラの 王たちを すべて 追いかえした！\n称号「村の まもりて」を もらった！');}
    save();enterTown();}});
}
