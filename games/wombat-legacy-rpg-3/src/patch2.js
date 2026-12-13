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
function setCmdGroups(groups){
  const c=$('cmd');c.innerHTML='';cmdList=[];c.className='';let n=0;
  for(const g of groups){const h=document.createElement('div');h.className='head';h.textContent=g.h;c.appendChild(h);
    for(const it of g.items){const b=document.createElement('button');b.innerHTML=esc(it.label)+(it.badge?'<em class="cbadge">'+esc(it.badge)+'</em>':'')+(it.sub?'<small>'+esc(it.sub)+'</small>':'');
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
      {label:'🐾 村人',sub:'ようすを 見る',fn:()=>globalThis.villagerList()}]},
    {h:'くらし',items:[
      {label:'🏪 店',sub:'装備を 買う',fn:()=>globalThis.shopMenu()},
      {label:'👴 おじいちゃんたち',sub:'むかしの 話',fn:()=>globalThis.grandMenu()},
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
    if(B.opt.replay)setCmds([{label:'✖ 見返しを やめる',cls:'wide sub',fn:()=>{B.opt.stop=1;}}]);
    BA.cmds=cmds;enemyMark=null;partyPick=null;BA.pickE=null;
    renderParty();if(!B.opt.replay)setCmds([]);
    B.track=true;BA.vs=visState(B);
    const ev=battleTurn(B,cmds,rr);
    await playEvents(ev);
    if(B.over||B.opt.stop||B.turn>80){await endBattle();return;}
  }
}
async function endBattle(){
  disp=null;renderParty();const opt=B.opt||{};
  if(opt.replay){await talk(B.over==='win'?'かった！':B.over==='lose'?'まけて しまった…':'見返しを やめた。');const P=opt.party0;G=opt.g0;B=null;BA=null;mode="town";opt.done&&opt.done();return;}
  if(B.over==='win'||B.over==='fled'){
    const rw=battleRewards(B);rw.gold=Math.round(rw.gold*RUIN_GOLD);const xp=Math.max(B.over==='win'?1:0,Math.round(rw.exp*BATTLE_EXP));
    stopMusic();jingle('C5 E5 G5 C6 - G5 C6 - -',.1);BA.win=now;G.battles=(G.battles||0)+1;
    if(opt.boss){flashT=performance.now();shakeT=performance.now();banner('VICTORY!',B.enemies[0].name.replace(/ [A-E]$/,'')+'を 止めた','#ffd36b',2200);await sleep(900);}
    await talk('やっつけた！'+(rw.gold?'\n'+rw.gold+'ウォンを ひろった。':'')+(xp?'\nけいけんち '+xp+'（たおれていない 仲間に）':''));
    G.gold=(G.gold||0)+rw.gold;updateTop();if(typeof RU!=='undefined'&&RU)RU.xp=(RU.xp||0)+xp; // 村に 帰ったら 話して 聞かせる
    for(const m of G.party){if(m.hp<=0||!xp)continue;const L=addExp(m,xp);const mi=G.party.indexOf(m);
      if(L){jingle('G5 C6 E6 G6',.08);banner('LEVEL UP!',m.name+'  Lv'+L,'#7cf0ff',1700);partySparkle(mi);renderParty();await talk(m.name+'は レベル'+L+'に あがった！');}}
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
