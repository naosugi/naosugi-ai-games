// ---- 遺跡の レガシー：階ごとに 置いてある 種・知識・資材・記録・次の 遺跡の 情報 ----
// はじめは 何が あるか わからない。遺跡の 中で「目録」を 見つけると 一覧が わかる（傷んで 読めない 行も ある）
// fl：何階めで 見つかるか（0から）。hid：見つけにくい（通るたびに 運。ものしりが いると 見つけやすい）。blur：目録で 読めない
// 文言は 仮（施設を 作った 人たちの 結末は 書かない）
// 農作業の 知識（はじめは 植える・水やり・草取り・虫取り・収穫しか 知らない）
const KNOW={
  thin:{n:'芽かき',d:'芋の 芽を 2本に しぼる'},earth:{n:'土寄せ',d:'芋の 根もとに 土を 寄せる'},
  fert:{n:'たい肥づくり',d:'土に たい肥を まぜて 土を こやす'},fac:{n:'設備の つくり方',d:'マルチ・防虫ネット・ハウス・チューブ'},
  seed:{n:'種とり',d:'実を 熟させて 種を とる'},solar:{n:'太陽熱消毒',d:'夏に ビニールで おおって 土を 熱くする'},mari:{n:'対抗植物',d:'マリーゴールドで センチュウを へらす'},graft:{n:'つぎ木',d:'病気に 強い 台木に つぐ'},negi:{n:'ネギの 混植',d:'ウリの 株元に ネギ'},stake:{n:'支柱たて',d:'トマトや キュウリに 支柱を たてる'},prune:{n:'わき芽かき',d:'トマトの わき芽を とる'},
  poll:{n:'人の 手で 授粉',d:'カボチャや メロンの 花粉を つける'},runner:{n:'ランナー切り',d:'イチゴの ランナーを 切る'},
};
const LEGACY={
  r0:[
    {fl:0,k:'know',v:'thin',n:'芋の 育て方（1）',t:'『芽が たくさん 出たら、元気な 2本を のこして 抜く』'},
    {fl:1,k:'know',v:'earth',n:'芋の 育て方（2）',t:'『芋が 日に あたると 緑に なって 毒が ふえる。根もとに 土を 寄せる こと』'},
    {fl:1,k:'mat',n:'ビニールの きれはし',v:1},
    {fl:0,k:'seed',n:'赤い 種',v:'radish',t:'小さな ふくろに、赤くて まるい 種。『はつか（20日）で とれる。まずは これから』'},  // 番号を 変えない ため（あたらしい ものは 最後に たす）
    {fl:1,k:'cal',v:['potato','radish'],n:'畑の 暦（芋・はつか）',t:'『芋と はつかを、いつ まいて いつ とるか』'},
    // 経験値が よく 入って 日もちする 作物を 早めに（2026-12-15 自動プレイで 最初の 40日 ほとんど 強く ならなかった ため）
    {fl:1,k:'mat',n:'こわれた たなの 板',v:1}, // サツマイモは ほかんこへ（2026-12-15：地下室では 早すぎた）
  ],
  // 村はずれの 物置（チュートリアルの 遺跡。2026-12-15）
  s0:[
    {fl:0,k:'record',n:'道具の 札',t:'『くわ・かま・じょうろ。使ったら もとの 場所へ』'},
    {fl:0,k:'mat',n:'ビニールひも',v:1},
    {fl:1,k:'know',v:'negi',n:'ネギの 種と メモ',t:'『キュウリの 株元に ネギ。いっしょに 植えると、つる割病が 出にくい』と 書いた ふくろに、黒い 種。'},
    {fl:1,k:'seed',n:'エンドウの 種',v:'pea',t:'かわいた サヤに 入った、まるい 豆。『秋に まいて、春に とる』'},
    {fl:1,k:'cal',v:['pea'],n:'物置の 作業ごよみ',t:'『エンドウ：秋の おわりに まく。大きく なりすぎない うちに 冬を こす』'},
  ],
  r1:[
    {fl:0,k:'catalog',n:'ほかんこの 在庫表',t:'『保管品 一覧。温度 マイナス18度、湿度 低め を たもつ こと』'},
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'record',n:'井戸の 配管図',t:'『地下水は 東の 井戸から くむ。ポンプは 手でも 動く』'}, // 場所は 地下室の 地図で わかる ように なった
    {fl:1,k:'know',v:'fert',n:'たい肥の つくり方',bonus:3,t:'『落ち葉と 草と 土を かさねて、ときどき まぜる』'},
    {fl:1,k:'record',n:'当番の 日誌',t:'『芽が 出る 力は、年ごとに 弱く なる。ときどき まいて、種を とりなおす こと』',hid:1},
    {fl:1,k:'seed',n:'エダマメの 種',v:'edamame'},
    {fl:2,k:'know',v:'fac',n:'設備の 図面',t:'『黒い ビニールで 土を おおうと、草が はえにくく、土が かわきにくい』'},
    {fl:2,k:'record',n:'かべの 書きつけ',t:'『わたしたちが いなくなっても、種は のこる』',blur:1},
    {fl:2,k:'seed',n:'カボチャの 種',v:'pumpkin'},
    {fl:1,k:'cal',v:['edamame','pumpkin','satsuma'],n:'ほかんこの 種の 暦',t:'『しまって ある 種ごとに、まく 季節と とれる 季節を 書いておく』'},
    {fl:2,k:'equip',v:'a7',n:'ほかんこの ぼうかんぎ',t:'冷たい 部屋で 着る、あつい 作業着。'},
    {fl:2,k:'know',v:'seed',n:'種とりの 手引き',t:'『いちばん よい 株を のこし、実が 熟して かれるまで 待つ。とった 種は よく かわかす』'},
    {fl:1,k:'know',v:'solar',n:'夏の 作業メモ',t:'『同じ 場所で 病気が 出たら、夏に 水を まいて 透明な ビニールで おおう』'},
    {fl:2,k:'seed',n:'サツマイモの 種いも',v:'satsuma',t:'つめたい 部屋の すみに、芽の 出た 芋。『ふせて おくと つる（なえ）が とれる』'},
  ],
  w1:[
    {fl:0,k:'record',n:'水位の 記録',t:'『…年目 夏、水位が 少し 下がった。節水を』'},
    {fl:1,k:'mat',n:'ホースの きれはし',v:1,hid:1},
    {fl:0,k:'record',n:'井戸の 水位表',t:'『夏の おわりは 水位が さがる』'}, // トウモロコシは 観測所（2章）へ。番号を 変えない ため 置きかえ
    {fl:1,k:'record',n:'ポンプの 当番表',t:'『夏は 朝と 夕方に くむ』',hid:1}, // サツマイモは 地下室（r0）へ うつした。番号を 変えない ため 置きかえ
    {fl:1,k:'cal',v:['tomato','cucumber'],n:'水やり当番の 暦',t:'『夏の 実もの。いつ 植えて、いつ 水を たくさん やるか』'},
    {fl:1,k:'equip',v:'w6',n:'ロボットの アーム',t:'こわれた ポンプの ロボットの うで。ぴりぴり する。',hid:1},
    {fl:1,k:'record',n:'井戸ばたの 畑の メモ',t:'『井戸の まわりの 畑は、水はけを よく する こと』'}, // ネギは 物置（s0）へ
    {fl:0,k:'know',v:'mari',n:'花だんの 種ぶくろ',t:'『マリーゴールド。根に つく 虫を へらす。花が おわったら 土に すきこむ』と 書いた ふくろに、細長い 種。'},
  ],
  r2:[
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'catalog',n:'温室の 管理表',t:'『区画ごとの 作物と、植えた 日の 一覧』'},
    {fl:2,k:'seed',n:'シシトウの 種',v:'shishito'},
    {fl:2,k:'know',v:'prune',n:'栽培日誌（1）',t:'『トマトの わき芽は 小さい うちに 手で かく。ナスは 水を ほしがる』',hid:1},
    {fl:3,k:'key',n:'非常階段の かぎ',t:'『非常階段は 4階から 地上へ つづく』'},
    {fl:4,k:'know',v:'poll',n:'授粉の 記録',t:'『虫が いない 温室では、朝の うちに 雄花の 花粉を 雌花に つける』',blur:1},
    {fl:4,k:'mat',n:'防虫ネットの きれはし',v:2,hid:1},
    {fl:5,k:'record',n:'栽培日誌（2）',t:'『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    {fl:6,k:'mat',n:'温室の ガラス片',v:1,hid:1}, // スイカは 倉庫（2章）へ
    {fl:3,k:'record',n:'温室の 札',t:'『ここに あった イチゴの 株は、倉庫へ うつした』'}, // イチゴは 倉庫（2章）へ
    {fl:1,k:'cal',v:['eggplant','shishito'],n:'温室の 栽培ごよみ',t:'『区画ごとに、植える 日と とれる 日』'},
    {fl:4,k:'equip',v:'w7',n:'せんていばさみ',t:'温室の 作業台に のこっていた、よく 切れる はさみ。'},
    {fl:2,k:'know',v:'graft',n:'温室の なえづくり',t:'『病気に 強い 台木に つぐ。トマトと ナスは この 台木用の 種、キュウリと スイカは カボチャに』と、台木用の 種が そえてある。'},
  ],
};
const LEG_ICON={equip:'🗡',cal:'📅',know:'💡',catalog:'📋',seed:'🌱',mat:'🧩',compost:'🍂',record:'📖',info:'🗺',key:'🔑'};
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
  else if(L.k==='cal'){G.cal=G.cal||{};L.v.forEach(k=>G.cal[k]=1);}
  else if(L.k==='equip'){G.owned=G.owned||{};G.owned[L.v]=(G.owned[L.v]||0)+1;}
  else if(L.k==='know'){G.know=G.know||{};G.know[L.v]=1;if(L.bonus)G.compost=(G.compost||0)+L.bonus;}
  if(L.t)G.records=(G.records||[]).concat([L.t]);
}
function legText(ruin,i){const L=LEGACY[ruin][i];
  return LEG_ICON[L.k]+' '+L.n+(L.k==='equip'?'（装備：'+eqStatText(EQUIP[L.v])+'）':L.k==='cal'?'（'+L.v.map(k=>CROPS[k].name).join('・')+'の 植えどきが わかる）':L.k==='seed'?'（畑で 育てられる）':L.k==='mat'?'（ざいりょう +'+L.v+'）':L.k==='compost'?'（たい肥 +'+L.v+'）':L.k==='info'?'（'+RUINS[L.v].n+'の 場所が わかった）':L.k==='key'?'（つぎから '+(L.fl+1)+'階から 始められる）':L.k==='know'?'（'+KNOW[L.v].n+'：'+KNOW[L.v].d+'）':'');}
// 遺跡の「わかっていること」
function ruinKnown(id){
  const R=RUINS[id],deep=(G.deep&&G.deep[id])||0,cat=hasCatalog(id),done=G.ruins&&G.ruins[id],sc=G.scout&&G.scout[id];
  let h='<h2>📖 '+R.n+'：わかっていること</h2>';
  h+='<p style="font-size:13px;margin:2px 0">いちばん 深く 行った 階：'+(deep?deep+'階':'まだ 入っていない')+(sc||done?'（いちばん奥の とびらまで 行った）':'')+(G.short&&G.short[id]!=null?'<br>🔑 近道：'+(G.short[id]+1)+'階から 始められる':'')+'</p>';
  const L=LEGACY[id]||[];
  if(cat){h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">'+L.filter(x=>x.k==='catalog').map(x=>x.n).join('')+'を 見つけたので、ここに ある ものが わかる。</p><ul class="leg">'+
    L.map((x,i)=>'<li class="'+(legGot(id,i)?'on':'')+'">'+(legGot(id,i)?legText(id,i):x.blur?'？？？（かすれて 読めない）':LEG_ICON[x.k]+' '+x.n)+'<small>'+(x.fl+1)+'階</small></li>').join('')+'</ul>';}
  else{const got=L.map((x,i)=>i).filter(i=>legGot(id,i));
    h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">中に 何が あるかは まだ わからない。どこかに 一覧が あるかも しれない。</p>'+(got.length?'<ul class="leg">'+got.map(i=>'<li class="on">'+legText(id,i)+'<small>'+(L[i].fl+1)+'階</small></li>').join('')+'</ul>':'');}
  if(R.boss&&!done)h+='<p style="font-size:12px">いちばん奥には 動いている 機械が いる（主人公たちで 止める）。</p>';
  return h;
}
// ---- 知識を 手に入れた ときに 見せる 動く 図解（ruin.js の knowShow から）----
const KNOW_EFF={solar:'夏に 畑で「太陽熱消毒」（ざいりょう 1）。連作の おそれが へる',mari:'マリーゴールドの 種が 手に 入った。春と 夏、あいた 畑で 育てて すきこむと、ネコブセンチュウ（サツマイモ・ラッカセイ）の 連作に',graft:'トマト・ナス・キュウリ・スイカを「つぎ木して 植える」。キュウリと スイカの 台木は カボチャ',negi:'ネギの 種が 手に 入った。キュウリ・カボチャ・スイカの 株元に いっしょに 植える',seed:'自分で とった 種で、また まける',thin:'芽を しぼると、1つ1つの 芋が 大きく なる',earth:'芋が 日に あたらず、緑に なりにくい',fert:'土が ふかふかに なり、作物の 育ちが よく なる',
  fac:'マルチ・防虫ネット・ハウスなどを 畑に つけられる',stake:'くきが たおれず、実が 地面に つかない',prune:'実に 栄養が いき、大きく 育つ',
  poll:'虫が いない ときでも 実が つく',runner:'つるに とられず、実に 栄養が まわる'};

// ---- 手に入れた カード（IMPROVE.md S2。手本：ゼルダの伝説の「かかげて 短い ファンファーレ」）----
// ボスの ほうびを、文だけで なく 絵と 動きで 1つずつ 見せる。種は 作物の 絵、ほかは 小さな ドット絵
function getIcon(kind){return cached('gi|'+kind,()=>{const c=document.createElement('canvas');c.width=24;c.height=24;const x=c.getContext('2d');const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  if(kind==='well'){R(4,10,16,11,'#8a8a80');R(4,10,16,2,'#b8b8a8');R(5,13,14,1,'#6a6a60');R(5,17,14,1,'#6a6a60');R(7,11,10,3,'#2a4a6a');R(8,11,8,1,'#5a9ad8');
    R(5,3,2,8,'#7a5228');R(17,3,2,8,'#7a5228');R(4,2,16,2,'#a8783a');R(11,4,2,5,'#c8b890');R(10,8,4,3,'#7a7a70');R(2,21,20,2,'#4a7a3a');R(18,19,5,2,'#5a9ad8');R(21,17,2,4,'#5a9ad8');}
  else if(kind==='dev'){R(3,11,18,10,'#e8d8b0');R(3,11,18,1,'#fff4d8');R(1,9,22,3,'#c8483a');R(3,6,18,4,'#d8584a');R(6,3,12,4,'#e86858');R(9,14,6,7,'#7a5228');R(10,15,4,1,'#a8783a');R(4,14,4,4,'#7ac0e8');R(16,14,4,4,'#7ac0e8');R(1,21,22,2,'#6a8a4a');R(11,1,2,3,'#f2c84a');}
  else if(kind==='slots'){for(let i=0;i<4;i++){const ox=2+(i%2)*11,oy=2+Math.floor(i/2)*11;R(ox,oy,9,9,i<3?'#3a6ab8':'#f2c84a');R(ox+1,oy+1,7,7,i<3?'#7aaaf0':'#fff0a0');R(ox+3,oy+3,3,3,i<3?'#ffffff':'#e8a018');}}
  else if(kind==='info'){R(2,4,20,16,'#f4ecd0');R(2,4,20,1,'#c8b088');R(8,4,1,16,'#d8c8a0');R(15,4,1,16,'#d8c8a0');R(4,8,4,3,'#8ac07a');R(10,12,5,4,'#7ab0d8');R(17,7,3,3,'#8ac07a');
    for(let i=0;i<5;i++)R(5+i*3,16-(i%2)*2,2,1,'#c8483a');R(18,14,3,3,'#c8483a');R(19,15,1,1,'#fff');}
  else if(kind==='equip'){R(4,14,4,8,'#a8783a');R(8,10,4,12,'#c8985a');R(12,6,3,10,'#d8d8d0');R(16,4,3,10,'#d8d8d0');R(19,7,3,8,'#d8d8d0');R(12,6,3,1,'#fff');R(16,4,3,1,'#fff');R(5,21,14,2,'#7a5228');}
  else if(kind==='eq_staff'){R(11,6,2,16,'#8a5a2a');R(12,6,1,16,'#b8885a');R(8,1,8,7,'#3a6ab8');R(9,2,6,5,'#7aaaf0');R(10,3,2,2,'#fff');R(6,4,2,2,'#f2c84a');R(17,2,2,2,'#f2c84a');R(18,8,1,1,'#fff');}
  else if(kind==='eq_armor'){R(5,4,14,16,'#7a8a9a');R(6,5,12,14,'#a8b8c8');R(3,4,4,6,'#7a8a9a');R(17,4,4,6,'#7a8a9a');R(9,4,6,3,'#4a5a6a');R(11,8,2,9,'#d8e0e8');R(7,10,10,1,'#d8e0e8');R(5,19,14,1,'#4a5a6a');}
  else if(kind==='eq_crown'){R(4,10,16,8,'#e8a018');R(4,10,16,2,'#f2c84a');R(4,5,3,5,'#e8a018');R(10,3,4,7,'#e8a018');R(17,5,3,5,'#e8a018');R(11,4,2,2,'#fff0a0');R(7,13,3,3,'#c8483a');R(14,13,3,3,'#3a6ab8');R(4,18,16,2,'#a86a10');}
  else if(kind==='eq_cape'){R(7,3,10,3,'#8a3a3a');R(5,6,14,15,'#b84a4a');R(6,7,4,13,'#d86a6a');R(11,6,2,15,'#8a3a3a');R(10,3,4,3,'#f2c84a');R(5,20,4,2,'#8a3a3a');R(15,20,4,2,'#8a3a3a');}
  else if(kind==='eq_bag'){R(6,8,12,13,'#c8a070');R(6,8,12,2,'#e8c898');R(8,4,8,4,'#a8783a');R(9,6,6,2,'#7a5228');R(9,13,2,2,'#5a8a3a');R(13,12,2,2,'#c8a040');R(11,16,2,2,'#7a5228');R(6,20,12,1,'#8a6838');}
  else if(kind==='eq_band'){R(2,9,20,6,'#e8e0f0');R(2,9,20,1,'#ffffff');R(2,14,20,1,'#a8a0c0');R(10,8,4,8,'#f2c84a');R(11,9,2,6,'#fff0a0');R(18,15,3,6,'#e8e0f0');R(21,16,2,5,'#c8c0e0');}
  else if(kind==='eq_charm'){R(10,2,4,4,'#c8483a');R(7,6,10,15,'#d8584a');R(8,7,8,13,'#e8786a');R(9,10,6,7,'#fff4d8');R(11,11,2,5,'#c8483a');R(10,13,4,1,'#c8483a');R(7,20,10,1,'#a8382a');}
  else if(kind==='eq_hoe'){R(15,2,3,19,'#8a5a2a');R(16,2,1,19,'#b8885a');R(4,3,12,4,'#b8c0c8');R(4,3,12,1,'#ffffff');R(4,7,3,4,'#8a9098');R(12,20,9,2,'#6a8a4a');}
  else if(kind==='mfield'){R(1,12,22,10,'#7a5232');for(let j=0;j<3;j++){R(2,13+j*3,20,2,'#5a3a22');for(let k=0;k<4;k++){R(4+k*5,11+j*3,1,2,'#5ab038');R(3+k*5,11+j*3,3,1,'#8ad048');}}R(15,2,7,8,'#8a6a4a');R(16,3,5,6,'#a8866a');R(17,5,1,1,'#2a1a10');R(19,5,1,1,'#2a1a10');R(18,7,1,1,'#2a1a10');R(10,6,5,2,'#5a9ad8');R(13,8,2,3,'#5a9ad8');}
  else if(kind==='lantern'){R(9,3,6,2,'#5a5a52');R(7,5,10,14,'#7a7a70');R(9,7,6,10,'#ffd860');R(10,8,4,8,'#fff6b0');R(7,19,10,2,'#5a5a52');R(11,1,2,2,'#5a5a52');}
  else if(kind==='store'){R(3,10,18,11,'#b8885a');R(3,10,18,1,'#d8a878');R(1,7,22,4,'#8a5a3a');R(4,4,16,4,'#a8683a');R(9,13,6,8,'#6a4a2a');R(9,16,6,1,'#4a3218');R(1,21,22,2,'#6a8a4a');}
  else if(kind==='expedition'){R(11,2,2,20,'#7a5228');R(13,3,9,7,'#d8584a');R(13,3,9,1,'#f08070');R(15,5,4,3,'#fff4d8');R(3,15,8,6,'#a8783a');R(3,15,8,1,'#c8985a');R(4,17,6,1,'#7a5228');R(1,21,22,2,'#6a8a4a');}
  else{R(6,6,12,12,'#f2c84a');R(8,8,8,8,'#fff0a0');}
  return c;});}
// card：{kind, title, name, sub, crops}
function getCard(card){return new Promise(res=>{
  const el=document.createElement('div');el.className='getc'+(G&&G.reduce?' calm':'');
  // list：小さな ほうびを 1枚に まとめる（カードが 続きすぎない ように。IMPROVE.md 11章）
  const row=c=>'<div class="grow"><canvas data-gk="'+c.kind+'" width="24" height="24"></canvas><div><b>'+c.title+(c.name?'：'+c.name:'')+'</b><small>'+(c.sub||'')+'</small></div></div>';
  el.innerHTML='<div class="gbox'+(card.list?' glistb':'')+'">'+(card.list?'':'<div class="gart"><i class="grays"></i><div class="gic"></div></div>')+'<div class="gt">'+card.title+'</div>'+(card.name?'<div class="gn">'+card.name+'</div>':'')+(card.sub?'<div class="gs">'+card.sub+'</div>':'')+
    (card.list?'<div class="glist">'+card.list.map(row).join('')+'</div>':'')+'<button class="go">つぎへ</button></div>';
  el.querySelectorAll('[data-gk]').forEach(c=>c.getContext('2d').drawImage(getIcon(c.dataset.gk),0,0));
  const ic=el.querySelector('.gic');
  if(card.list){}
  else if(card.crops){for(const k of card.crops){const c=produceSprite(k,'A',48);c.className='gcrop';ic.appendChild(c);}}
  else{const src=getIcon(card.kind),c=document.createElement('canvas');c.width=24;c.height=24;c.getContext('2d').drawImage(src,0,0);c.className='gpix';ic.appendChild(c);}
  document.body.appendChild(el);se3('get');
  let ok=false;setTimeout(()=>ok=true,450); // 鳴った すぐ あとの 連打で 読みとばさない
  const close=()=>{if(!ok)return;el.classList.add('out');setTimeout(()=>{el.remove();res();},220);};
  el.querySelector('button').onclick=e=>{e.stopPropagation();sfx('tap');close();};el.onclick=close;
});}
// ボスの ほうび（bossRewards が 作った cards）を 1つずつ 見せる。知識は 畑と 同じ 図解
// 種と 知識は 1つずつ。ほかの 小さな ほうびは 2つ以上 あれば 1枚に まとめる（r1 で カードが 6枚 続いた ため）
async function rewardCards(cards){
  cards=cards||[];const big=cards.filter(c=>c.crops||c.know),small=cards.filter(c=>!c.crops&&!c.know);
  for(const c of big){if(c.know)await knowShow(c.know);else await getCard(c);}
  if(small.length>1)await getCard({title:'そのほかの ほうび',list:small});else if(small.length)await getCard(small[0]);
}

// ---- 暦（植えどき・とれる 時期）：遺跡の 暦の 書きつけか、自分で 1回 とれると わかる（IMPROVE.md 14章 M1）----
const calKnown=k=>!!(G.cal&&G.cal[k])||!!(G.harv&&G.harv[k]&&G.harv[k].n>0);
// 暦を 手に入れた ときの カード
const eqCard=id=>({kind:'equip',title:'装備を 見つけた',name:EQUIP[id].n,sub:eqStatText(EQUIP[id])});
const calCard=v=>({crops:v,title:'暦を 手に入れた',name:v.map(k=>CROPS[k].name).join('・'),sub:'植えどきと とれる 時期が わかる ように なった'});
// ---- 遺跡の 地図：どこに 何の 種が あるか（地下室の 古い 地図で わかる。IMPROVE.md 14章 M2）----
// 種は たなの もの と ボスの ほうび。かくれて いる もの（hid）は 見つけるまで ？？？
function ruinSeeds(id){
  const out=[];(LEGACY[id]||[]).forEach((L,i)=>{if(L.k==='seed')out.push({k:L.v,got:legGot(id,i),hid:L.hid&&!legGot(id,i)});});
  const rw=RUINS[id].reward||{};(rw.seeds||[]).forEach(k=>out.push({k,got:!!(G.ruins&&G.ruins[id]),boss:1}));
  return out;
}
function ruinSeedsLine(id){
  const L=ruinSeeds(id);if(!L.length)return '';
  return '<small class="rseeds">🌱 '+L.map(x=>x.hid?'？？？':'<span class="'+(x.got||(G.seeds&&G.seeds[x.k])?'got':'')+'">'+CROPS[x.k].name+(x.boss?'（ボス）':'')+'</span>').join('・')+'</small>';
}
// まだ もって いない 種が どの 遺跡に あるか（地図で 場所が わかって いる ものだけ）
function seedWhere(k){for(const id in RUINS){if(!ruinOpen(id))continue;if(ruinSeeds(id).some(x=>x.k===k&&!x.hid))return RUINS[id].n;}return '';}
const nCleared=()=>['r1','w1','r2'].filter(id=>G.ruins&&G.ruins[id]).length;
