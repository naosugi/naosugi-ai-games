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
  let h='<h2>🌰 自分の 種</h2>'+once('seedbag','<p class="dim" style="margin-top:-6px">畑で「種用に のこす」と とれる。どの 種も 1つは 保存用に のこして おく。自分の 種で 植えると、代を かさねるほど この 土地に なじむ。</p>');
  if(!ks.length)h+='<p>まだ 自分で とった 種が ない。<br>実が 熟れる 前の 株を「種用に のこす」と とれる。</p>';
  h+='<div class="sgrid">';
  for(const k of ks){const n=G.saved[k],u=ownUse(k),E=SEED_EAT[k];
    h+='<div class="sc"><canvas width="20" height="20" data-ic="'+k+'" class="sic"></canvas><div class="si"><b>'+CROPS[k].name+'の 種</b><small>'+n+'こ（使えるのは '+u+'こ）・'+ownGen(k)+'代目</small></div>'+
      '<div class="sb">'+'<button data-give="'+k+'"'+(u?'':' disabled')+'>🐾 わける</button>'+(E?'<button data-eat="'+k+'"'+(u?'':' disabled')+'>🔥 食べる</button>':'')+(seedSell()?'<button data-sell="'+k+'"'+(u?'':' disabled')+'>💰 売る（'+SEED_PRICE+'）</button>':'')+'</div></div>';}
  h+='</div>';
  const gs=(G.vil||[]).filter(v=>v.garden);if(gs.length)h+='<div class="sec">家の まわりで 育てて いる 村人</div><p style="font-size:13px">'+gs.map(v=>v.name+'：'+CROPS[v.garden.k].name).join('　')+'</p>';
  if(!seedSell()&&!gs.length&&ks.length)h+='<p class="dim" style="font-size:12px">村人に 種を わけると、家の まわりで 育てはじめる。</p>';
  h+='<div class="row"><button data-n>とじる</button></div>';
  const m=modal(h);bindIcons(m.bg);m.q('[data-n]').onclick=m.close;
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
  m.bg.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=vilOf(b.dataset.v);if(!v||ownUse(k)<=0)return;G.saved[k]--;v.garden={k,d:G.day,last:G.day};save();m.close();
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
