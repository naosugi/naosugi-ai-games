// ---- 自分で とった 種の 使い道（2026-12-19 持ち主「種の 使い道 もっと ない？」→ 案 1・2・4。4の 売るは 2の できごとの あと）----
// 1 自分の 種で 植える：代を かさねるほど 土地に なじむ（自家採種を くり返すと その 土地に あった 種に なる、と 言われる。数値は めやす）
// 2 村人に わける：家の まわりで 育てて、ときどき おすそわけが とどく。はじめての おすそわけで、種を 売れる ように なる
// 4 食べる（カボチャ・ラッカセイ）・売る
// どの 種も 1つは 保存用に のこす（保存庫に とどける・ほかの 村に わける・かくし装備の 条件は「種類」を 見る ため）
const ownUse=k=>Math.max(0,((G.saved&&G.saved[k])||0)-1);
const ownGen=k=>Math.min(3,(G.sgen&&G.sgen[k])||1);
function ownPlant(p,k){const g=ownGen(k);G.saved[k]--;p.own=g;p.q=Math.min(100,(p.q||0)+2+2*g);save();
  say(CROPS[k].name+'を 自分の 種（'+g+'代目）で 植えた。この 土地に なじんで いる。');}
const SEED_EAT={pumpkin:{n:'炒った カボチャの 種',kcal:170},peanut:{n:'炒った ラッカセイ',kcal:170}}; // ひとにぎり（約30g）の めやす
const SEED_PRICE=80; // 1つ（めやす）
const GIFT_N={radish:5,potato:5,tomato:6,eggplant:3,melon:1,cucumber:3,shishito:6,edamame:5,satsuma:2,pumpkin:1,corn:2,strawberry:5,pea:8,peanut:6};
const seedSell=()=>!!(G.flags&&G.flags.seedShop);

function seedBag(){
  const ks=Object.keys(G.saved||{}).filter(k=>CROPS[k]&&G.saved[k]>0);
  const far=(G.side||0)>=2&&(G.sideIntro||0)>=3&&(G.side||0)<3;
  let h='<h2>🌰 自分の 種</h2>'+((G.side||0)>=1?'<div class="fc sidebox"><div class="fct">📖 <b>おすそわけの わ</b> <small>'+((G.side||0)>=5?'さいごまで 読んだ':'第'+Math.min(5,(G.side||0)+1)+'話「'+SIDE_T[Math.min(4,G.side||0)]+'」')+'</small></div><small>'+sideGoal()+'</small></div>':'')+once('seedbag','<p class="dim" style="margin-top:-6px">畑で「種用に のこす」と とれる。どの 種も 1つは 保存用に のこして おく。自分の 種で 植えると、代を かさねるほど この 土地に なじむ。</p>');
  if(!ks.length)h+='<p>まだ 自分で とった 種が ない。<br>実が 熟れる 前の 株を「種用に のこす」と とれる。</p>';
  h+='<div class="sgrid">';
  for(const k of ks){const n=G.saved[k],u=ownUse(k),E=SEED_EAT[k];
    h+='<div class="sc"><canvas width="20" height="20" data-ic="'+k+'" class="sic"></canvas><div class="si"><b>'+CROPS[k].name+'の 種</b><small>'+n+'こ（使えるのは '+u+'こ）・'+ownGen(k)+'代目</small></div>'+
      '<div class="sb">'+'<button data-give="'+k+'"'+(u?'':' disabled')+'>🐾 わける</button>'+(E?'<button data-eat="'+k+'"'+(u?'':' disabled')+'>🔥 食べる</button>':'')+(seedSell()?'<button data-sell="'+k+'"'+(u?'':' disabled')+'>💰 売る（'+SEED_PRICE+'）</button>':'')+(far&&!(G.farSent||{})[k]&&ownGen(k)>=2?'<button data-far="'+k+'"'+(u?'':' disabled')+'>🏘 遠くの 村へ</button>':'')+'</div></div>';}
  h+='</div>';
  const gs=(G.vil||[]).filter(v=>v.garden);if(gs.length)h+='<div class="sec">家の まわりで 育てて いる 村人</div><p style="font-size:13px">'+gs.map(v=>v.name+'：'+CROPS[v.garden.k].name).join('　')+'</p>';
  if(!seedSell()&&!gs.length&&ks.length)h+='<p class="dim" style="font-size:12px">村人に 種を わけると、家の まわりで 育てはじめる。</p>';
  h+='<div class="row"><button data-n>とじる</button></div>';
  const m=modal(h);bindIcons(m.bg);m.q('[data-n]').onclick=m.close;
  m.bg.querySelectorAll('[data-far]').forEach(b=>b.onclick=()=>{const k=b.dataset.far;if(ownUse(k)<=0)return;G.saved[k]--;G.farSent=G.farSent||{};G.farSent[k]=1;se3('buy');say(CROPS[k].name+'の 種（'+ownGen(k)+'代目）を 遠くの 村へ おくった。');save();m.close();seedBag();});
  m.bg.querySelectorAll('[data-give]').forEach(b=>b.onclick=()=>{m.close();givePick(b.dataset.give);});
  m.bg.querySelectorAll('[data-eat]').forEach(b=>b.onclick=()=>{const k=b.dataset.eat,E=SEED_EAT[k];if(ownUse(k)<=0)return;G.saved[k]--;const ups=feedAll(E.kcal);if(ups.length)setTimeout(()=>levelUp(ups),400);
    se3('eat');say(E.n+'を みんなで 食べた。こうばしい！ +'+E.kcal+' kcal');save();m.close();seedBag();});
  m.bg.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{const k=b.dataset.sell;if(ownUse(k)<=0)return;G.saved[k]--;G.gold+=SEED_PRICE;se3('buy');
    say(CROPS[k].name+'の 種を 店に 売った。+'+SEED_PRICE+'ウォン（畑を はじめたい 村の ウォンバットへ）');save();try{refresh();}catch(e){}m.close();seedBag();});
}
globalThis.seedBag=seedBag;
function givePick(k){
  const vs=(G.vil||[]);
  let h='<h2>🐾 '+CROPS[k].name+'の 種を だれに？</h2><p class="dim" style="margin-top:-6px">家の まわりで 育てて、とれたら おすそわけ して くれる。1匹 1しゅるい。</p><div class="mlist">';
  for(const v of vs)h+='<button class="mitem" data-v="'+v.id+'">'+faceHTML(v)+'<span><b>'+v.name+'</b><small>'+(v.garden?'いまは '+CROPS[v.garden.k].name+'を 育てている（かわりに これを）':'まだ 育てて いない')+(v.fav===k?'・好物！':'')+'</small></span></button>';
  h+='</div><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();seedBag();};
  m.bg.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=vilOf(b.dataset.v);if(!v||ownUse(k)<=0)return;G.saved[k]--;v.garden={k,d:G.day,last:G.day};save();skillPend();m.close();
    const first=!G.flags.vgarden;G.flags.vgarden=1;save();
    const C=[{k:'hero',x:70},{k:v.id,x:140}];
    scene3([{p:'vil',fields:2,grow:.2,c:C,who:v.name,t:'うちの 前でも、'+CROPS[k].name+'を\n育てて みたい！'},
      {p:'vil',fields:2,grow:.2,c:C,who:G.hero.name,t:first?'水を わすれずにね。\nとれたら、少し わけて くれる？':'たのしみに してるよ。'},
      {p:'vil',fields:2,grow:.2,c:C,who:v.name,t:'うん！'}],{end:'もどる'}).then(()=>{});});}
// おすそわけ：その 作物が 育つ 気温の ころ、4日ごとに かごへ（作物が 育たない 季節は お休み）
{const _ed=endDay;endDay=function(){const ev=_ed.apply(this,arguments);try{for(const v of G.vil||[]){const g=v.garden;if(!g||!CROPS[g.k])continue;
    const T=meanTemp(G.day),R=TEMP[g.k];if(T<R[0]+2||T>R[2]+3)continue;if(G.day-(g.last||g.d)<4)continue;g.last=G.day;
    const n=GIFT_N[g.k]||3;addBasket(g.k,n,'B');if(Array.isArray(ev))ev.push(v.name+'が、家の まわりで とれた '+CROPS[g.k].name+'を おすそわけ して くれた（'+n+unitOf(g.k)+'）');
    if(!G.flags.vgift){G.flags.vgift=v.id;}}}catch(e){}return ev;};}
// はじめての おすそわけ：村に 畑が ひろがる 場面。種を 店で 売れる ように なる
function giftScene(){const v=vilOf(G.flags.vgift)||(G.vil||[])[0];G.flags.seedShop=1;save();const k=v&&v.garden?v.garden.k:'radish';
  const C=[{k:'hero',x:56},{k:'obaba',x:100}].concat(v?[{k:v.id,x:160}]:[]);
  return scene3([
    {p:'vil',fields:4,grow:.7,c:C,who:v?v.name:'',t:'うちの 前で とれた '+CROPS[k].name+'だよ！\nはじめて 自分で 育てたんだ。'},
    {p:'vil',fields:4,grow:.7,c:C,who:'オババ',t:'村の あちこちで、\n畑が はじまったね。'},
    {p:'vil',fields:4,grow:.7,c:C,who:'オババ',t:'種を ほしがる 子が ふえて きたよ。\n店で 種を 買い取って くれるそうだ。'},
  ],{end:'畑へ もどる'}).then(()=>getCard({kind:'info',title:'種を 売れる ように なった',name:'村の 店が 種を 買い取る',sub:'村の「🌰 自分の 種」から 売れる（1つは 保存用に のこる）'}));}
{const _qc=questCheck;questCheck=function(){
  if(G&&G.flags&&G.flags.vgift&&!G.flags.seedShop&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.querySelector('.getc,.obb,.modalbg,.hvs')&&!qBusy&&!(typeof repBusy!=='undefined'&&repBusy)&&!harvestQ.length&&!cutOpen){
    qBusy=true;giftScene().then(()=>{qBusy=false;refresh();questCheck();});return;}
  return _qc();};}

// ---- おすそわけで おぼえる スキル（2の 技から。2026-12-19 持ち主「種の おすそわけを 解放条件の スキルを 追加したい。前作の ものを ベースに」）----
Object.assign(UNLOCK,{ouen:[['share','gift:1']],healHand:[['share','vil:3']],allGuard:[['share','ch:2']],prayerSong:[['share','gift:20']],daichi:[['share','vil:6']]});
function skillPend(){const got=skillCheck();if(got.length){G.skPend=(G.skPend||[]).concat(got);save();}}

// ---- サイドストーリー「おすそわけの わ」（全5話。2026-12-19 持ち主「おすそわけを 主眼に した サイドストーリーが 欲しい。クリアで 最強の 主人公限定の 隠し装備」）----
// G.side：おえた 話の 数（1＝はじめての おすそわけ）。G.sideIntro：はじまりの 場面を 見た 話
const gardens=()=>(G.vil||[]).filter(v=>v.garden).length;
const vCount=()=>Object.keys(G.villages||{}).length;
const farN=()=>Object.keys(G.farSent||{}).length;
function sideGoal(){const s=G.side||0,si=G.sideIntro||0;
  if(s<1)return '村人に 種を わけて、はじめての おすそわけを もらう';
  if(s<2)return si<2?'村人 3匹に 種を わける（いま '+gardens()+'匹）':'ガブの 家の 畑からの おすそわけを 2回 もらう（いま '+Math.min(2,G.gabuGift||0)+'回）';
  if(s<3)return si<3?'遠くの 村と 出会う（裏の 物語で）':'2代目 いじょうの 自分の 種を、遠くの 村へ 3しゅるい おくる（いま '+farN()+'）';
  if(s<4)return 'おすそわけを 20回 もらう（いま '+Math.min(20,G.giftN||0)+'回）';
  if(s<5)return '村人 6匹 全員に 種を わける（いま '+gardens()+'匹）';
  return 'おわり（「ゆいの くわ」を もらった）';}
const SIDE_T=['はじめての おすそわけ','ひとりじめ','遠くの 村へ','ひとまわりの 種','ゆい'];
// 主人公だけの いちばん 強い 武器（第5話）。毎ターン みんなの HPが 少し 回復・ときどき やりかえす
EQUIP.h9={slot:'w',n:'ゆいの くわ',atk:100,mag:30,spd:6,eff:{partyRegen:.04,counter:.1},hero:1,d:'村の みんなで 作った くわ。主人公だけが 使える',ruin:1};
HIDDEN.push({id:'h9',hint:'サイドストーリー「おすそわけの わ」を さいごまで（主人公だけ）',ok:()=>false,from:'村の みんなから'});
HICON.h9='eq_hoe';
const C3=(...ids)=>{const xs=[[60],[56,140],[44,100,170],[34,78,122,176],[24,64,104,144,190]][ids.length-1]||[];return ids.filter(id=>id==='hero'||id==='obaba'||vilOf(id)).map((id,j)=>({k:id,x:xs[j]||40+j*36}));};
const vN=id=>vName(id)||'村の ウォンバット';
function side2a(){G.sideIntro=2;save();const C=C3('hero','pipi','gabu','nono');return scene3([
  {p:'vil',fields:5,grow:.7,c:C,who:'',t:'村の あちこちで、家の 畑の 作物を\nわけあう ように なった。'},
  {p:'vil',fields:5,grow:.7,c:C,who:vN('pipi'),t:'ねえ、'+vN('gabu')+'は くれないの？'},
  {p:'vil',fields:5,grow:.7,c:C,who:vN('gabu'),t:'……おれの カボチャは、\nおれが ぜんぶ 食べるんだ。'},
  {p:'vil',fields:5,grow:.7,c:C,who:G.hero.name,t:vN('gabu')+'の 畑、もう少し 手つだって みるよ。'}],{end:'もどる'});}
function side2b(){G.side=2;save();skillPend();const C=C3('hero','pipi','gabu','nono','donta');return scene3([
  {p:'fest',food:['pumpkin','tomato','corn','radish'],c:C,who:'',t:vN('gabu')+'が、大きな カボチャを\nかかえて やって きた。'},
  {p:'fest',food:['pumpkin','tomato','corn','radish'],c:C,who:vN('gabu'),t:'みんなで 食べよう。\nこれ、いちばん いい やつ。'},
  {p:'fest',food:['pumpkin','tomato','corn','radish'],c:C,who:vN('gabu'),t:'ひとりで 食べるより、\nみんなで 食べる ほうが うまかった。'},
  {p:'fest',food:['pumpkin','tomato','corn','radish'],c:C,who:vN('pipi'),t:'うん！ あまくて おいしい！'}],{end:'もどる'});}
function side3a(){G.sideIntro=3;save();const C=C3('hero','obaba','kurumi');return scene3([
  {p:'vil',fields:4,grow:.6,c:C,who:vN('kurumi'),t:'遠くの 村は、この あたりと\n寒さも 雨も ちがうんだって。'},
  {p:'vil',fields:4,grow:.6,c:C,who:G.hero.name,t:'ここで 何代か 育てた 種を\nおくって みよう。'},
  {p:'vil',fields:4,grow:.6,c:C,who:'',t:'（2代目 いじょうの 自分の 種を\n「🌰 自分の 種」から 遠くの 村へ おくる）'}],{end:'もどる'});}
function side3b(){G.side=3;const got=[];for(const id of Object.keys(G.villages||{})){const R=RUINS[id];const k=R&&R.share&&R.share[0];if(k&&CROPS[k]){G.saved[k]=(G.saved[k]||0)+2;G.sgen=G.sgen||{};G.sgen[k]=3;got.push(k);}}
  save();skillPend();const C=C3('hero','obaba');return scene3([
  {p:'vil',fields:4,grow:.8,c:C,who:'',t:'遠くの 村から、\nお返しの 種が とどいた。'},
  {p:'vil',fields:4,grow:.8,c:C,who:'',t:'「この 土地で 3代 育てた 種です。\nそちらでも 育ちますように」'},
  {p:'vil',fields:4,grow:.8,c:C,who:G.hero.name,t:(got.length?got.map(k=>CROPS[k].name).filter((v,i,a)=>a.indexOf(v)===i).join('・')+'の 種……\n':'')+'わけた 種が、もどって きた。'}],{end:'もどる'});}
function side4(){G.side=4;save();skillPend();const C=C3('hero','nono','donta','pipi');return scene3([
  {p:'vil',fields:6,grow:.8,c:C,who:vN('nono'),t:'この ミニトマトの 種、\n'+vN('pipi')+'から もらったの。'},
  {p:'vil',fields:6,grow:.8,c:C,who:vN('pipi'),t:'わたしは '+vN('donta')+'から もらったよ。'},
  {p:'vil',fields:6,grow:.8,c:C,who:vN('donta'),t:'ぼくは……'+G.hero.name+'から。\nいちばん さいしょに。'},
  {p:'vil',fields:6,grow:.8,c:C,who:G.hero.name,t:'村を ひとまわりして、\nまた ここで 育ってるんだね。'}],{end:'もどる'});}
function side5(){G.side=5;G.hidden=G.hidden||{};G.hidden.h9=1;G.owned=G.owned||{};G.owned.h9=(G.owned.h9||0)+1;save();skillPend();
  const ids=(G.vil||[]).slice(0,4).map(v=>v.id),C=C3('hero','obaba',...ids.slice(0,3)),F=topCrops(8);return scene3([
  {p:'fest',food:F,c:C,who:'',t:'村の みんなが、家の 畑で とれた\n作物を 持ちよった。'},
  {p:'fest',food:F,c:C,who:'オババ',t:'むかしは、村で 手を かしあう ことを\n「ゆい」と いったそうだよ。'},
  {p:'fest',food:F,c:C,who:vN(ids[0]),t:'これ、みんなで 作ったんだ。\n'+G.hero.name+'に わたしたくて。'},
  {p:'fest',food:F,c:C,who:G.hero.name,t:'……ありがとう。\nだいじに 使うよ。'}],{end:'もらう'}).then(()=>getCard({kind:'eq_hoe',title:'かくし装備を 手に 入れた',name:EQUIP.h9.n,sub:'村の みんなから。'+eqStatText(EQUIP.h9)+'。主人公だけ'}));}
function sideDue(){const s=G.side||0,si=G.sideIntro||0;
  if(s===1&&si<2&&gardens()>=3)return side2a;
  if(s===1&&si>=2&&(G.gabuGift||0)>=2)return side2b;
  if(s===2&&si<3&&vCount()>=1)return side3a;
  if(s===2&&si>=3&&farN()>=3)return side3b;
  if(s===3&&(G.giftN||0)>=20)return side4;
  if(s===4&&gardens()>=6)return side5;
  return null;}
// おすそわけの 数を かぞえる（endDay の 中の おすそわけ の あと）
{const _ed=endDay;endDay=function(){const n0=(G.lots||[]).length;const before=JSON.stringify((G.vil||[]).map(v=>v.garden&&v.garden.last));const ev=_ed.apply(this,arguments);
  try{(G.vil||[]).forEach(v=>{if(v.garden&&v.garden.last===G.day){G.giftN=(G.giftN||0)+1;if(v.id==='gabu'&&(G.sideIntro||0)>=2)G.gabuGift=(G.gabuGift||0)+1;}});skillPend();}catch(e){}return ev;};}
// はじめての おすそわけの 場面が 第1話
{const _g=giftScene;giftScene=function(){G.side=Math.max(G.side||0,1);G.sideIntro=Math.max(G.sideIntro||0,1);save();skillPend();return _g();};}
// 畑に いる とき：おぼえた スキルの 札 → サイドストーリーの 場面
{const _qc=questCheck;questCheck=function(){
  if(G&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.querySelector('.getc,.obb,.modalbg,.hvs')&&!qBusy&&!(typeof repBusy!=='undefined'&&repBusy)&&!harvestQ.length&&!cutOpen){
    if((G.skPend||[]).length){const k=G.skPend.shift();save();qBusy=true;getCard({kind:'info',title:'スキル 解放',name:SKILLS[k].name,sub:skillText(k)+'。村の「パーティ」で つけられる'}).then(()=>{qBusy=false;questCheck();});return;}
    const f=sideDue();if(f){qBusy=true;f().then(()=>{qBusy=false;refresh();questCheck();});return;}}
  return _qc();};}
// 前の 版で もう はじめての おすそわけを 見た セーブは、第1話を おえた ことに する
{const _m=migrateQuests;migrateQuests=function(){_m();if(G&&G.flags&&G.flags.seedShop&&!G.side){G.side=1;G.sideIntro=1;}};}

// ---- できごとの 門番（いちばん 外がわ。questCheck を つつむ ものは これより 前に 書く）----
// 日が かわる あいだは 何も はじめない。朝の 知らせを 閉じると、modal が もう一度 questCheck を よぶ
// オババの 話の とちゅうにも はじめず、話が おわってから 見なおす（2026-12-30）
let qWait=0;
{const _qc=questCheck;questCheck=function(){
  if(!G||document.getElementById('title'))return; // タイトルの うしろで 何も はじめない
  infoFix();
  if((night||dayHold)){questBar();return;}
  // とちゅうで 閉じた 目標の あとの 場面を、もう一度
  if(G.qAfter&&!qBusy&&!repBusy&&G.intro&&document.body.classList.contains('farm')&&!document.querySelector('#story,.modalbg,.getc,.obb,.hvs')){const Q=QUESTS.find(q=>q.id===G.qAfter);if(Q&&Q.after){runAfter(Q);return;}delete G.qAfter;}
  if(document.querySelector('.obb')){questBar();if(!qWait){qWait=1;obQ.then(()=>setTimeout(()=>{qWait=0;try{questCheck();}catch(e){}},30));}return;}
  return _qc();};}
