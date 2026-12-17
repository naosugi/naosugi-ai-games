// ---- 裏の 深み：レベル 30 ちかくまでの つりあい・店の 品物・かくし装備・かくし作物・裏の 最終ボス（2026-12-15 持ち主の 決定）----
// ・裏の 敵は 強く（クリアは Lv30 くらい）。経験値は 2の 8割・ウォンは 2の 4倍（rules3.js の URA_EXP・URA_GOLD）。店にも 強い 装備が ならぶ
// ・裏の 最終ボスは「スキル枠 6つを つかいきって、かくし装備を つけて 勝てる」くらい
// ・かくし装備：条件を みたすと 手に 入る。村の「かくし装備」で ヒントだけ 見られる

// ---- 裏の 村の 遺跡：だんだん 強く ----
Object.assign(RUINS.u1,{floors:[11,12,13]});RUINS.u1.boss.f=14;RUINS.u1.boss.hpMul=1.3;
Object.assign(RUINS.u2,{floors:[13,14,15]});RUINS.u2.boss.f=17;RUINS.u2.boss.hpMul=2.1;RUINS.u2.boss.magMul=1.3;RUINS.u2.boss.moves[0].rate=.85;
Object.assign(RUINS.u3,{floors:[15,16,17]});RUINS.u3.boss.f=20;
// 裏の さいご：川上の「はじまりの 研究所」。3つの 村の 記録に 名前が ある
RUINS.u1.rec=13;RUINS.u2.rec=18;RUINS.u3.rec=23;
RUINS.u4={rec:30,bgm:'dungeon5',n:'はじまりの 研究所',star:5,ch:5,days:3,floors:[18,19,20,21],sz:[5,4],ts:8,col:['#4a4a5a','#8a8aa0','#f0e8c8'],ura:1,
  tip:'村の みんなの 話：ねむらせ、守りを けし、みんなを なぎはらう',
  boss:{n:'研究所の 守り神',kind:'arch',f:24,size:'big',weak:[],hpMul:2.6,magMul:.9,atkMul:.85,acts:2,
    moves:[{n:'ねむりの ひかり',k:'sleepAll',rate:.5,w:2},{n:'まもりを けす',k:'dispel',w:1},{n:'なぎはらう',k:'all',pow:.85,w:3},{n:'しずかな いかずち',k:'magicAll',pow:.8,w:3},{n:'ふりおろす',k:'atk',pow:1.5,w:3},{n:'とびらを とざす',k:'eguard',w:1}],
    hello:'「…ココ ハ ハジマリ ノ バショ。タネ ヲ マモル。ダレモ トオサナイ」',
    bye:'守り神は ひざを ついて 止まった。\n奥の たなに、いちばん 古い 種の びんが ならんでいた。'},
  reward:{final:1}};
LEGACY.u4=[{fl:0,k:'record',n:'研究所の 札',t:'『ここで 種を えらび、育て、また とる。くりかえすほど 強い 種に なる』'},{fl:1,k:'mat',n:'古い 計器',v:3},{fl:2,k:'mat',n:'金の 線',v:4}];
{const _mk=makeBoss;makeBoss=function(id,ex){const e=_mk(id,ex),D=RUINS[id].boss;if(D.acts)e.acts=D.acts;return e;};}
// 最終ボスの 形：金と 白、光の 輪
{const _rs=robotSprite;robotSprite=function(kind,off){if(kind!=='arch')return _rs(kind,off);return cached('robot|arch'+(off?'|off':''),()=>{
  const c=document.createElement('canvas');c.width=56;c.height=56;const x=c.getContext('2d'),R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const m='#e8e0c8',l='#fffaf0',d='#a8905a',g='#ffd860',eye=off?'#2a2e30':'#8af0ff';
  x.strokeStyle=off?'#6a6040':g;x.lineWidth=2;x.beginPath();x.ellipse(28,8,14,4,0,0,7);x.stroke();
  R(16,12,24,14,m);R(16,12,24,3,l);R(19,16,18,6,'#111');R(22,18,4,3,eye);R(30,18,4,3,eye);R(26,10,4,2,g);
  R(10,26,36,20,m);R(10,26,36,3,l);R(10,43,36,3,d);R(24,30,8,8,g);R(26,32,4,4,off?'#6a6040':'#fff8c0');
  R(2,26,8,6,d);R(0,32,6,14,m);R(46,26,8,6,d);R(50,32,6,14,m);R(0,44,6,4,g);R(50,44,6,4,g);
  R(14,46,10,8,d);R(32,46,10,8,d);for(let i=0;i<5;i++)R(12+i*7,28,2,2,g);return c;});};}

// ---- 店：裏で ならぶ 強い 装備（村の 発展 3・4）----
Object.assign(EQUIP,{
  w8:{slot:'w',n:'はがねの ツメ',atk:40,price:4000,dev:3},
  w9:{slot:'w',n:'ダイヤの ツメ',atk:62,price:14000,dev:4},
  s3:{slot:'w',n:'ちしきの つえ',atk:6,mag:30,mp:.4,price:5000,dev:3},
  s4:{slot:'w',n:'星の つえ',atk:8,mag:46,mp:.5,hp:-.1,price:15000,dev:4},
  a8:{slot:'a',n:'てつの よろい',def:30,spd:-3,hp:.15,price:4500,dev:3},
  a9:{slot:'a',n:'カーボンの そうこう',def:46,spd:-2,hp:.2,price:15000,dev:4},
  xa:{slot:'x',n:'まもりの ゆびわ',def:8,hp:.2,price:3500,dev:3},
  xb:{slot:'x',n:'はやての くつ',spd:12,atk:6,price:9000,dev:4},
});
// 村に 畑が できると 村が 発展（1つめで 3、3つめで 4）
{const _br=bossRewards;bossRewards=function(id){const first=!(G.ruins&&G.ruins[id]),lines=_br(id),cards=lines.cards;if(!first)return lines;
  const n=Object.keys(G.villages||{}).length,dv=n>=3?4:n>=1?3:0;
  if(dv>(G.dev||0)){G.dev=dv;lines.push('村が 発展した。店に 強い 装備が ならんだ。');cards.push({kind:'dev',title:'村が 発展した',sub:'店に 強い 装備が ならんだ'});}
  return lines;};}

// ---- 目標：3つの 村の あと、はじまりの 研究所 ----
{const Q=QUESTS.find(q=>q.id==='ura2');Q.after=null;
  Q.end=()=>{G.info.u4=1;save();return [[G.hero.name,'3つの 村の 記録に、どれも 同じ 名前が あった。'],[G.hero.name,'川上の「はじまりの 研究所」……\nいちばん 古い 種は、そこに あるらしい。']];};
  QUESTS.push({id:'ura3',t:'はじまりの 研究所の 守り神を 止めよう',how:'川上の いちばん 奥。スキル枠を ぜんぶ つかい、かくし装備も さがして',done:()=>!!(G.ruins&&G.ruins.u4),
    start:['遠くへ 行くんだね。','ごはんは しっかり 食べて いくんだよ。'],after:()=>uraEnding()});}

// ---- コアラ討伐の 後半は 裏の 強さに ----
// （patch2.js の RAID3 は 囲みの 中なので、ここでは RAIDS の f と 倍率だけ 書きかえる）
{const r6=RAIDS.find(R=>R.id==='r6');if(r6){r6.f=22;RAID_SCALE.r6={hp:.75,atk:.62};}const r7=RAIDS.find(R=>R.id==='r7');if(r7)r7.f=26;} // r6 は 3つの 村の あと（Lv24前後）

// ---- かくし装備・かくし作物 ----
Object.assign(EQUIP,{
  h1:{slot:'x',n:'みのりの かんむり',atk:6,def:6,mag:6,spd:3,hp:.15,d:'なにもかも 少しずつ 強く',ruin:1},
  h2:{slot:'w',n:'名人の くわ',atk:72,eff:{counter:.15},d:'畑の 名人の 道具。ときどき やりかえす',ruin:1},
  h3:{slot:'a',n:'コアラ王の かんむり',def:50,hp:.25,eff:{statusResist:.6},d:'ねむりや 毒に とても 強い',ruin:1},
  h4:{slot:'x',n:'たねまきの ふくろ',mag:18,mp:.5,d:'まほうの 力が わく',ruin:1},
  h5:{slot:'a',n:'たびびとの マント',def:36,spd:8,eff:{evade:.12},d:'こうげきを かわしやすい',ruin:1},
  h6:{slot:'w',n:'星くずの つえ',atk:10,mag:64,mp:.5,d:'いちばん 強い まほうの つえ',ruin:1},
  h7:{slot:'x',n:'ひかりの はちまき',spd:14,eff:{evade:.15},d:'すばやく、よけやすい',ruin:1},
  wd:{slot:'w',n:'ドロップベアの ツメ',atk:84,spd:4,eff:{counter:.1},d:'ときどき やりかえす',ruin:1},
  h8:{slot:'x',n:'オババの おまもり',hp:.3,eff:{pinchRegen:.1,statusResist:.3},d:'HPが へると 回復。ねむりにも 強い',ruin:1},
});
const HIDDEN=[
  {id:'h1',hint:'作物を 13しゅるい ぜんぶ 収穫する',ok:()=>['radish','potato','tomato','eggplant','melon','cucumber','shishito','edamame','satsuma','pumpkin','corn','strawberry','pea'].every(k=>G.harv&&G.harv[k]&&G.harv[k].n>0),from:'村の みんなから'},
  {id:'h2',hint:'5しゅるいの 作物で できばえ S',ok:()=>Object.values(G.harv||{}).filter(h=>h.best==='S').length>=5,from:'おじいちゃんたちから'},
  {id:'h3',hint:'コアラ討伐で 王たちまで 追いかえす',ok:()=>['r1','r2','r3','r4','r5','r6'].every(k=>G.raids&&G.raids[k]),from:'おじいちゃんたちから'},
  {id:'h4',hint:'自分で とった 種を 10しゅるい',ok:()=>Object.keys(G.saved||{}).length>=10,from:'種の 保存庫の ばんの ロボットから'},
  {id:'h5',hint:'遠征から 30回 帰る',ok:()=>(G.exN||0)>=30,from:'掲示板の 前で、村の みんなから'},
  {id:'h6',hint:'ウォンを 5万 ためる',ok:()=>(G.gold||0)>=50000,from:'店の 主人から'},
  {id:'h7',hint:'かくし作物を 500さや 収穫する',ok:()=>!!(G.harv&&G.harv.peanut&&G.harv.peanut.n>=500),from:'3つの 村の みんなから'},
  {id:'h8',hint:'畑を 300日 つづける',ok:()=>(G.day||0)>=300,from:'オババから'},
  {id:'peanut',crop:1,hint:'3つの 村に 畑が できる',ok:()=>Object.keys(G.villages||{}).length>=3,from:'3つの 村の 畑で、見なれない 豆が 芽を 出した'},
];
{const _fx=finishEx;finishEx=function(...a){G.exN=(G.exN||0)+1;return _fx(...a);};}
function hiddenNew(){G.hidden=G.hidden||{};if(!G.cleared)return [];return HIDDEN.filter(h=>!G.hidden[h.id]&&h.ok());} // 表の あいだは とどかない（名人の くわ などが 表の つりあいを くずすので）
const HICON={h1:'eq_crown',h2:'eq_hoe',h3:'eq_crown',h4:'eq_bag',h5:'eq_cape',h6:'eq_staff',h7:'eq_band',h8:'eq_charm'};
async function hiddenGive(list){for(const h of list){G.hidden[h.id]=1;
  if(h.crop){G.seeds=G.seeds||{};G.seeds.peanut=1;G.cal=G.cal||{};G.cal.peanut=1;save();
    await getCard({crops:['peanut'],title:'かくし作物を 見つけた',name:CROPS.peanut.name,sub:h.from+'。花の あと、土の 中に 実が なる 豆'});}
  else{G.owned=G.owned||{};G.owned[h.id]=(G.owned[h.id]||0)+1;save();const E=EQUIP[h.id];
    await getCard({kind:HICON[h.id]||'equip',title:'かくし装備を 見つけた',name:E.n,sub:h.from+'。'+eqStatText(E)});}}
  refresh();}
// 前の 版の セーブ：村が 3つ あるのに 研究所が 開かない・店の 発展が 上がって いない のを なおす
function ura2Fix(){if(!G||!G.villages)return;const n=Object.keys(G.villages).length;G.info=G.info||{};
  if(n>=3&&!G.info.u4)G.info.u4=1;const dv=n>=3?4:n>=1?3:0;if(dv>(G.dev||0))G.dev=dv;}
// 畑に いる とき、目標の たしかめと いっしょに 見る
{const _qc=questCheck;questCheck=function(){ura2Fix();if(G&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.getElementById('title')&&!document.querySelector('.getc,.obb,.modalbg,.hvs')&&!cutOpen&&!harvestQ.length&&!qBusy&&G.intro){
  const L=hiddenNew();if(L.length){qBusy=true;hiddenGive(L).finally(()=>{qBusy=false;_qc();});return;}}return _qc();};}
// 村の「かくし装備」：ヒントだけ。手に 入れた ものは 名前と 強さ
function hiddenMenu(){G.hidden=G.hidden||{};const n=HIDDEN.filter(h=>G.hidden[h.id]).length,N=HIDDEN.length;
  // 見た目の 手本は ROBOTS CODE の ステージ表：すすみぐあいの 帯と、絵の ついた カードの ならび。まだの ものは 影絵と ヒント
  let h='<h2>🏅 かくし装備</h2><div class="hbar"><span>'+n+' / '+N+'</span><i style="width:'+Math.round(n/N*100)+'%"></i></div><p class="hnote">条件を みたすと、畑に もどった ときに とどく。</p><div class="hgrid">';
  for(const x of HIDDEN){const got=G.hidden[x.id],nm=x.crop?CROPS.peanut.name:EQUIP[x.id].n;
    h+='<div class="hcard'+(got?' on':'')+'"><canvas width="24" height="24" data-hi="'+x.id+'"></canvas><b>'+(got?nm:'？？？')+'</b>'+(x.crop?'<em>かくし作物</em>':'')+
      '<small>'+(got?(x.crop?CROPS.peanut.desc:eqStatText(EQUIP[x.id])):x.hint)+'</small></div>';}
  h+='</div><div class="row"><button data-n>もどる</button></div>';const m=modal(h);
  m.bg.querySelectorAll('[data-hi]').forEach(c=>{const id=c.dataset.hi,g=c.getContext('2d');g.imageSmoothingEnabled=false;
    if(id==='peanut'){c.width=c.height=20;iconCanvas(c,'peanut');}else g.drawImage(getIcon(HICON[id]||'equip'),0,0);
    if(!G.hidden[id]){g.globalCompositeOperation='source-in';g.fillStyle='#5a4a3a';g.fillRect(0,0,c.width,c.height);}}); // まだの ものは 影絵
  m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};}
