// ---- 遺跡の レガシー：階ごとに 置いてある 種・知識・資材・記録・次の 遺跡の 情報 ----
// はじめは 何が あるか わからない。遺跡の 中で「目録」を 見つけると 一覧が わかる（傷んで 読めない 行も ある）
// fl：何階めで 見つかるか（0から）。hid：見つけにくい（通るたびに 運。ものしりが いると 見つけやすい）。blur：目録で 読めない
// 文言は 仮（施設を 作った 人たちの 結末は 書かない）
const LEGACY={
  r1:[
    {fl:0,k:'catalog',n:'保管庫の 在庫表',t:'『保管品 一覧。温度 マイナス18度、湿度 低め を たもつ こと』'},
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'info',n:'井戸の 配管図',v:'w1',t:'『地下水は 東の 井戸から くむ。ポンプは 手でも 動く』'},
    {fl:1,k:'record',n:'当番の 日誌',t:'『芽が 出る 力は、年ごとに 弱く なる。ときどき まいて、種を とりなおす こと』',hid:1},
    {fl:2,k:'seed',n:'エダマメの 種',v:'edamame',hid:1},
    {fl:2,k:'compost',n:'たい肥の つくり方',v:3,t:'『落ち葉と 草と 土を かさねて、ときどき まぜる』'},
    {fl:2,k:'record',n:'かべの 書きつけ',t:'『わたしたちが いなくなっても、種は のこる』',blur:1},
  ],
  w1:[
    {fl:0,k:'record',n:'水位の 記録',t:'『…年目 夏、水位が 少し 下がった。節水を』'},
    {fl:1,k:'mat',n:'ホースの きれはし',v:1,hid:1},
  ],
  r2:[
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'catalog',n:'温室の 管理表',t:'『区画ごとの 作物と、植えた 日の 一覧』'},
    {fl:2,k:'seed',n:'シシトウの 種',v:'shishito'},
    {fl:2,k:'record',n:'栽培日誌（1）',t:'『ナスは 水を ほしがる。トマトは 少し がまんさせると あまく なる』',hid:1},
    {fl:3,k:'key',n:'非常階段の かぎ',t:'『非常階段は 4階から 地上へ つづく』'},
    {fl:4,k:'compost',n:'ぼかし肥料の つくり方',v:4,blur:1},
    {fl:4,k:'mat',n:'防虫ネットの 材料',v:2,hid:1},
    {fl:5,k:'record',n:'栽培日誌（2）',t:'『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    {fl:6,k:'seed',n:'メロンの 種',v:'melon',hid:1,blur:1},
  ],
};
const LEG_ICON={catalog:'📋',seed:'🌱',mat:'🧩',compost:'🍂',record:'📖',info:'🗺',key:'🔑'};
const legGot=(r,i)=>!!(G.legacy&&G.legacy[r]&&G.legacy[r][i]);
const hasCatalog=r=>(LEGACY[r]||[]).some((L,i)=>L.k==='catalog'&&legGot(r,i));
// その階を 通りぬけた ときに 見つかる もの（live のときは 村の 持ち物に 入れる）
function findOnFloor(ruin,fl,team,r,got,live){
  const out=[];const mono=team.some(m=>m.trait==='monoshiri');
  (LEGACY[ruin]||[]).forEach((L,i)=>{if(L.fl!==fl||got[i]||(live&&legGot(ruin,i)))return;
    if(L.hid&&r()>(mono?.8:.35))return;
    got[i]=1;out.push(i);if(live)applyLegacy(ruin,i);});
  return out;
}
function applyLegacy(ruin,i){
  const L=LEGACY[ruin][i];G.legacy=G.legacy||{};(G.legacy[ruin]=G.legacy[ruin]||{})[i]=1;
  if(L.k==='seed'){G.seeds=G.seeds||{};G.seeds[L.v]=1;}
  else if(L.k==='mat')G.mat=(G.mat||0)+L.v;
  else if(L.k==='compost')G.compost=(G.compost||0)+L.v;
  else if(L.k==='info'){G.info=G.info||{};G.info[L.v]=1;}
  else if(L.k==='key'){G.short=G.short||{};G.short[ruin]=L.fl;}
  if(L.t)G.records=(G.records||[]).concat([L.t]);
}
function legText(ruin,i){const L=LEGACY[ruin][i];
  return LEG_ICON[L.k]+' '+L.n+(L.k==='seed'?'（畑で 育てられる）':L.k==='mat'?'（ざいりょう +'+L.v+'）':L.k==='compost'?'（たい肥 +'+L.v+'）':L.k==='info'?'（'+RUINS[L.v].n+'の 場所が わかった）':L.k==='key'?'（つぎから '+(L.fl+1)+'階から 始められる）':'');}
// 遺跡の「わかっていること」
function ruinKnown(id){
  const R=RUINS[id],deep=(G.deep&&G.deep[id])||0,cat=hasCatalog(id),done=G.ruins&&G.ruins[id],sc=G.scout&&G.scout[id];
  let h='<h2>📖 '+R.n+'：わかっていること</h2>';
  h+='<p style="font-size:13px;margin:2px 0">いちばん 深く 行った 階：'+(deep?deep+'階':'まだ 入っていない')+(sc||done?'（いちばん奥の とびらまで 行った）':'')+(G.short&&G.short[id]!=null?'<br>🔑 近道：'+(G.short[id]+1)+'階から 始められる':'')+'</p>';
  const L=LEGACY[id]||[];
  if(cat){h+='<p style="font-size:12px;color:#7a6040">'+L.filter(x=>x.k==='catalog').map(x=>x.n).join('')+'を 見つけたので、ここに ある ものが わかる。</p><ul class="leg">'+
    L.map((x,i)=>'<li class="'+(legGot(id,i)?'on':'')+'">'+(legGot(id,i)?legText(id,i):x.blur?'？？？（かすれて 読めない）':LEG_ICON[x.k]+' '+x.n)+'<small>'+(x.fl+1)+'階</small></li>').join('')+'</ul>';}
  else{const got=L.map((x,i)=>i).filter(i=>legGot(id,i));
    h+='<p style="font-size:12px;color:#7a6040">中に 何が あるかは まだ わからない。どこかに 一覧が あるかも しれない。</p>'+(got.length?'<ul class="leg">'+got.map(i=>'<li class="on">'+legText(id,i)+'<small>'+(L[i].fl+1)+'階</small></li>').join('')+'</ul>':'');}
  if(R.boss&&!done)h+='<p style="font-size:12px">いちばん奥には 動いている 機械が いる（主人公たちで 止める）。</p>';
  return h;
}
