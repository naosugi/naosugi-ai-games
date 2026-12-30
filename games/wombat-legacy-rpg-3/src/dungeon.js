// ---- 遺跡：主人公たちが 歩いて 探索する（2の ダンジョン画面を もとに した field.js）----
// f：2の 地下何階 相当の 強さで 動物が 出るか（2の 敵の 表を 使い回す）。sz：1階の 大きさ（へやの 数 よこ×たて）
// ボスの 強さの めやす（おまかせ・満タン）は DESIGN.md
const RUINS={
  // home：畑の すぐ 下なので 遠征は 日帰り（野営なし・ごはんは 家で）。nB：1日の 戦いの 数［はじめての 階, 地図の ある 階］
  r0:{bgm:'dungeon',n:'いもの 下の 地下室',ch:1,days:1,floors:[1,1],sz:[3,3],ts:5,col:['#4a4a44','#7a7a70','#a8a898'],tut:1,home:1,nB:[1,1],
    boss:{n:'そうじロボット',kind:'clean',f:2,size:'mid',weak:['thunder'],exHp:.8,exAtk:1.4, // 遠征の とき（村人だけ）。2匹が Lv4 で 2〜3割、ジャガイモを みんなで 食べた Lv5 で 8割、Lv6 で 9割 勝つ。約7ターン（見返しが 長く ならない ように）
      moves:[{n:'ほこりを まきあげる',k:'all',pow:.45,w:2},{n:'ブラシで こする',k:'atk',pow:1,w:3}],
      hello:'「…ソウジ ノ ジカン デス。ゴミ ヲ トリノゾキマス」',
      bye:'そうじロボットは 止まった。うしろの かべに、古い 地図が はってある。\n村はずれの 物置と 3つの 遺跡の 場所、しまってある 種の 一覧だ。'},
    reward:{info:['s0','r1','w1','r2'],expedition:1}},
  // 村はずれの 物置：地図の 遺跡へ 遠征を 出す 流れを、やさしく ためす 場所（2026-12-15）
  s0:{bgm:'dungeon',n:'村はずれの 物置',star:1,ch:1,days:1,floors:[1,1],sz:[3,3],ts:5,col:['#5a4a3a','#8a7a5a','#b8a888'],
    boss:{n:'草かりロボット',kind:'farm',f:2,size:'mid',weak:['fire'],exHp:.5,exAtk:.7, // 遠征（2匹）：Lv5 で 7割、Lv6 で 8割 ボスまで 勝つ（predictEx 40回）
      moves:[{n:'草かりの 刃',k:'atk',pow:1,w:3},{n:'草くずを とばす',k:'all',pow:.4,w:2}],
      hello:'「…クサ ヲ カリマス。クサ ヲ カリマス」',
      bye:'草かりロボットは 止まった。たなの 上に、ネギと キュウリの 種ぶくろが のこっていた。'},
    reward:{seeds:['cucumber']}},
  // star：むずかしさ（遺跡を 好きな 順に えらぶ ときの めやす）
  r1:{bgm:'dungeon2',n:'たねの ほかんこ',star:2,ch:1,days:1,floors:[2,3,3],sz:[4,3],ts:5,col:['#4a5868','#7a8a98','#9ab0c0'],
    boss:{n:'ほかんこの 見はりロボット',kind:'guard',f:4,size:'mid',weak:['fire'],
      moves:[{n:'つめたい いき',k:'all',pow:.55,w:2},{n:'アームで なぐる',k:'atk',pow:1.2,w:3},{n:'とびらを しめる',k:'eguard',w:1}],
      hello:'「…シンニュウシャ ヲ カクニン。タネ ヲ マモレ。」',
      bye:'見はりロボットは 止まった。奥の とびらが ひらき、冷たい 空気の 中に 小さな ふくろが ならんでいる。\n『種を まもれ。いつか、だれかが 来るまで』 ― かべの 記録'},
    reward:{seeds:['tomato'],know:['stake']}},
  w1:{bgm:'dungeon3',n:'ふるい 井戸',star:2,ch:1,days:1,floors:[2,3],sz:[4,3],ts:6,col:['#3a5a5a','#5a8a88','#8ac0c0'],
    boss:{n:'ポンプの ロボット',kind:'pump',f:5,size:'mid',weak:['thunder'],
      moves:[{n:'みずを ふきだす',k:'magic',pow:1,w:2},{n:'ぶつかる',k:'atk',w:3}],
      hello:'「スイイ ヲ ケイソク チュウ…」',
      bye:'ポンプが 止まると、井戸の そこで 水の 音が した。水路を つなげば 畑まで 水を 引けそうだ。'},
    reward:{well:1}},
  r2:{bgm:'dungeon4',n:'こわれた 温室',star:3,ch:2,days:2,floors:[4,4,5,5,6,6,7],sz:[5,4],ts:7,col:['#3a5a3a','#6a9a5a','#c8e0b0'],
    boss:{n:'温室の 農作業ロボット',kind:'farm',f:7,size:'mid',weak:['ice'],
      moves:[{n:'くさとり（よわった ものを ねらう）',k:'snipe',pow:1.3,w:3},{n:'せんていばさみ',k:'atk',pow:1.1,w:3},{n:'じゅふんドローンの むれ',k:'all',pow:.6,w:2},{n:'みずまき',k:'healAllE',w:1}],
      hello:'「サギョウ ヲ サイカイ シマス。ジャマナ 草 ヲ トリノゾキマス」',
      bye:'ロボットは 止まった。たなには、何年ぶんもの 栽培日誌が のこっていた。\n『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    reward:{seeds:['eggplant']}},
  // 終章（IMPROVE.md 17章）：種の 保存庫の 本体。とびらは 自分で とった 種を 5しゅるい とどけると ひらく（gate）
  v0:{bgm:'dungeon5',n:'種の 保存庫',star:3,ch:3,days:2,floors:[6,6,7,7],sz:[5,4],ts:8,col:['#3a4a5a','#6a7a8a','#c8d8e8'],gate:5,
    boss:{n:'記録庫の 防衛機械',kind:'vault',f:9, // 店の ふつうの 装備（発展2）を そろえた 3匹で、Lv7 6割・Lv8 8割（predictEx 30回。2026-12-15）
      size:'mid',weak:['ice'],
      moves:[{n:'けいこくの サイレン',k:'all',pow:.55,w:2},{n:'アームで はさむ',k:'atk',pow:1.25,w:3},{n:'とびらを とざす',k:'eguard',w:1},{n:'冷やす 風',k:'magic',pow:.9,w:2}],
      hello:'「…キロクコ ヘノ シンニュウ ヲ ケンチ。ハイジョ シマス」',
      bye:'防衛機械は 止まった。奥の 重い とびらが、ゆっくりと ひらいていく。'},
    reward:{ending:1}},
};
// bgm：遺跡ごとの 曲（2の dungeon〜dungeon4。音で どの 遺跡か わかる ように）
// 遺跡の 場所は、はじめは いもの 下の 地下室だけ わかっている。ほかは 遺跡の 中の 記録で わかる（legacy.js）
const stars=R=>R.star?'<span class="stars">'+'★'.repeat(R.star)+'</span>'+(R.rec?' <em class="tag rec">めやす Lv'+R.rec+'</em>':''):'';
const ruinOpen=id=>id==='r0'||!!(G.info&&G.info[id]);
// 遺跡の 色（2の TILESETS に たす）：5 コンクリート / 6 水の しみた コンクリート / 7 植物の はえた ガラス温室
TILESETS[5]={f:'#6a6a64',f2:'#7a7a72',f3:'#55554e',face:'#8a8a80',face2:'#a4a498',top:'#2a2a28',top2:'#363632',bg:['#1a1a18','#3a3a36'],grid:true};
TILESETS[6]={f:'#4f6a6a',f2:'#5f7c7a',f3:'#3c5454',face:'#6a8a88',face2:'#86a8a4',top:'#1a2828',top2:'#243434',bg:['#0f2020','#2a4444'],grid:true,shell:true};
TILESETS[8]={f:'#5a6470',f2:'#6a7480',f3:'#4a5460',face:'#8a96a4',face2:'#aab6c4',top:'#1a222a',top2:'#26303a',bg:['#10161c','#2a3440'],grid:true};
TILESETS[7]={f:'#5a6a4a',f2:'#6c7e58',f3:'#46553a',face:'#7a9a6a',face2:'#a8c890',top:'#1e2a18',top2:'#2a3a22',bg:['#141e10','#34482a'],grid:true,beam:'#9aa890'};

// ---- ロボットの ドット絵（ネットワークに つながらない、古い 単独の ロボット）----
// off：電源が 落ちた あと（目の 光が 消える。ボスを 倒した 演出）
function robotSprite(kind,off){
  const key='robot|'+kind+(off?'|off':'');return cached(key,()=>{
    const c=document.createElement('canvas');c.width=56;c.height=56;const x=c.getContext('2d');
    const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    if(kind==='keeper'){R(18,18,20,26,'#7a8478');R(18,18,20,3,'#a8b4a6');R(18,41,20,3,'#4a524a');R(21,8,14,10,'#7a8478');R(21,8,14,2,'#a8b4a6');R(23,11,10,4,'#111');R(25,12,2,2,off?'#2a2e30':'#9ae8ff');R(29,12,2,2,off?'#2a2e30':'#9ae8ff');
      R(12,22,6,14,'#4a524a');R(38,22,6,14,'#4a524a');R(10,34,6,4,'#7a8478');R(40,34,6,4,'#7a8478');R(22,26,12,8,'#5a6a5a');for(let i=0;i<3;i++)R(24+i*4,28,2,4,'#c8a060');
      R(20,44,6,8,'#4a524a');R(30,44,6,8,'#4a524a');R(27,4,2,4,'#4a524a');R(26,2,4,2,'#ffd060');for(let i=0;i<6;i++)R(16+i*5,46,1,1,'#3a6a2a');return c;}
    const C={wind:['#c8ccc0','#eef0e4','#6a7a8a','#5ac8ff'],carry:['#c89a40','#e8c060','#6a5020','#ff8a2a'],gate:['#5a6a5a','#8a9a8a','#2a3a2a','#5ad8ff'],freeze:['#a8c8d8','#e0f0f8','#4a6a7a','#8af0ff'],volt:['#e8c83a','#fff08a','#5a4a1a','#ffffff'],vault:['#5a6474','#8a98aa','#2e3644','#ff5a4a'],clean:['#8a8a7a','#b8b8a8','#4a4a40','#9aff6a'],guard:['#6a7c90','#9ab0c4','#3a4858','#6af0ff'],pump:['#4a7a7a','#7ab0a8','#284848','#ffd060'],farm:['#5a7a48','#8ab070','#2e4a26','#ffb040']}[kind]||['#777','#aaa','#444','#f44'];
    const [m,l,d]=C,eye=off?'#2a2e30':C[3];
    if(kind==='pump'){R(14,22,28,26,m);R(14,22,28,3,l);R(14,45,28,3,d);R(10,30,6,10,d);R(40,30,6,10,d);R(20,12,16,10,m);R(20,12,16,2,l);R(24,15,8,4,'#111');R(26,16,4,2,eye);
      for(let i=0;i<4;i++)R(18+i*6,34,3,8,d);R(42,8,4,16,d);R(44,6,6,3,d);R(12,48,32,4,'#222');}
    else if(kind==='farm'){R(16,20,24,22,m);R(16,20,24,3,l);R(16,40,24,2,d);R(20,8,16,12,m);R(20,8,16,2,l);R(22,11,12,5,'#111');R(24,12,3,3,eye);R(30,12,3,3,eye);
      R(6,22,10,4,d);R(4,26,4,12,d);R(2,36,8,3,'#c8c8c8');R(2,39,3,4,'#c8c8c8');R(7,39,3,4,'#c8c8c8');
      R(40,22,10,4,d);R(48,26,4,10,d);R(46,35,8,6,'#3a8ac8');R(48,41,2,2,'#8ac8ff');R(52,42,2,2,'#8ac8ff');
      R(14,42,28,6,d);for(let i=0;i<5;i++)R(15+i*6,48,4,4,'#222');R(26,4,4,4,d);R(27,2,2,2,'#ff6a3a');}
    else if(kind==='clean'){R(14,24,28,20,m);R(14,24,28,3,l);R(12,42,32,4,d);R(18,28,20,6,'#111');R(21,30,4,2,eye);R(31,30,4,2,eye);
      R(8,32,6,3,d);R(42,32,6,3,d);R(4,34,6,2,'#c8b890');R(46,34,6,2,'#c8b890');for(let i=0;i<5;i++)R(14+i*6,46,4,3,'#222');R(26,18,4,6,d);R(25,16,6,2,'#ff6a3a');}
    else{R(10,14,36,32,m);R(10,14,36,4,l);R(10,42,36,4,d);R(14,20,28,8,'#111');R(18,22,6,4,eye);R(32,22,6,4,eye);
      R(4,20,6,18,d);R(46,20,6,18,d);R(2,36,10,6,m);R(44,36,10,6,m);R(16,32,24,8,d);for(let i=0;i<5;i++)R(18+i*5,34,3,4,l);
      R(14,46,10,8,d);R(32,46,10,8,d);for(let i=0;i<8;i++){R(10+i*5,13,1,1,'#e8f4ff');}
      // 2章・裏の ボスは 形で 見分けが つく ように（同じ 体に 目じるしを 足す）
      if(kind==='wind'){R(27,0,2,14,d);for(const [a,b] of [[18,2],[30,2],[22,6],[30,6]])R(a,b,8,2,l);R(26,0,4,2,C[3]);R(26,10,4,4,d);}
      if(kind==='carry'){R(12,2,32,12,'#a8783a');R(12,2,32,2,'#c89a5a');R(27,2,2,12,'#7a5020');R(12,7,32,1,'#7a5020');R(2,46,52,4,'#444');for(let i=0;i<6;i++)R(4+i*9,50,6,6,'#222');}
      if(kind==='gate'){for(let i=0;i<5;i++)R(12+i*7,14,2,32,d);R(10,28,36,3,d);R(0,8,10,40,'#4a5a4a');R(46,8,10,40,'#4a5a4a');for(let i=0;i<4;i++){R(2,12+i*10,6,1,C[3]);R(48,16+i*10,6,1,C[3]);}}
      if(kind==='freeze'){for(const [a,b] of [[6,8],[46,10],[4,44],[48,42],[27,2]]){R(a,b+2,5,1,'#ffffff');R(a+2,b,1,5,'#ffffff');}R(10,10,36,3,'#ffffff');R(12,13,2,3,'#e0f4ff');R(30,13,2,4,'#e0f4ff');R(40,13,2,2,'#e0f4ff');}
      if(kind==='volt'){R(15,4,4,10,d);R(37,4,4,10,d);R(14,2,6,3,C[3]);R(36,2,6,3,C[3]);if(!off){R(20,0,3,4,'#fff08a');R(23,3,3,3,'#fff08a');R(26,5,3,4,'#fff08a');R(30,3,3,3,'#fff08a');R(33,0,3,4,'#fff08a');}}
      if(kind==='vault'){R(8,6,7,7,d);R(9,7,5,5,off?'#4a2a2a':'#ff5a4a');R(41,6,7,7,d);R(42,7,5,5,off?'#4a2a2a':'#ff5a4a');R(18,6,20,6,d);R(20,7,16,2,'#c8d0d8');}}
    return c;});
}


const KEEP_COST=80;
function departMenu(){
  if(busy()||night)return;
  if(G.hero.cond==='hurt'){obabaSay(['けがが なおるまで、遺跡へは 行けない（あと '+G.hero.rest+'日）。'],'ヒント');return;}
  if(!(G.flags&&G.flags.joined)){obabaSay(['とびらの 下は まだ 暗くて、何が いるか わからない。','まずは まるい 根っこを 畑に うめよう。'],'ヒント');return;}
  let h='<h2>🗺 遺跡へ 行く</h2><p style="font-size:13px;margin-top:-4px">'+G.party.map(m=>m.name).join('・')+'で 行く。'+once('depart','<br>遺跡へ 行くと、その日は 畑しごとが できない（もどると 夜）。たおれて 帰ると けがで '+HURT_DAYS+'日 休む。')+(G.exOK?once('depart_ex','<br>遺跡は 村人の 遠征にも まかせられる（ボスも）。主人公は 畑に のこると いい。'):'')+'</p>';
  h+=warnHtml(prepWarn(G.party));
  // 留守番（IMPROVE.md 15章 W1）：おじいちゃんたちに ウォンで たのむと、兆しを 防いで 水やりも して くれる
  {const sg=signToday(),need=sg&&!sg.done;h+='<label class="keep'+(need?' need':'')+'"><input type="checkbox" data-kp'+(G.gold<KEEP_COST?' disabled':need?' checked':'')+'><span><b>🏠 おじいちゃんたちに 留守番を たのむ（'+KEEP_COST+'ウォン）</b><small>'+(need?'きょうは 兆しが 出ている。':'')+'兆しに そなえて、水やりも して くれる'+(G.gold<KEEP_COST?'（ウォンが たりない）':'')+'</small></span></label>';}
  const order=Object.keys(RUINS).sort((a,b)=>(!!(G.ruins&&G.ruins[a]))-(!!(G.ruins&&G.ruins[b])));
  for(const id of order){if(!ruinOpen(id))continue;if(RUINS[id].gate&&!G.vaultOpen){h+=gateCard(id);continue;}if(RUINS[id].share&&!shared(id)){h+=shareCard(id);continue;}const R=RUINS[id];const done=G.ruins&&G.ruins[id],deep=(G.deep||{})[id]||0,sc=G.scout&&G.scout[id],sh=G.short&&G.short[id];
    const dis=R.days>1&&!G.ask?' disabled':'';
    h+='<div class="fc'+(done?' on':'')+'"><div class="fct">🏛 <b>'+R.n+'</b>'+stars(R)+' '+(done?'<em class="tag">ボスを 止めた</em>':'')+'</div>'+ruinSeedsLine(id)+(R.tip?'<small class="rtip">💡 '+R.tip+'</small>':'')+'<small>いちばん深く：'+(deep?deep+'階':'まだ')+(sc?'・とびらまでの 道を 知っている':'')+(R.days>1?(G.ask?' ・ 留守中は 村の みんなが 水やり':' ・ <span class="png">遠いので、留守中の 水やりを 村で たのんでから</span>'):'')+'</small>'+
      '<div class="lb">'+(sc&&!done?'<button data-dr="'+id+'"'+dis+'>🚪 とびらへ 直行</button>':'')+(sh!=null&&sh<=deep&&!sc?'<button data-sh="'+id+'"'+dis+'>🔑 '+(sh+1)+'階から</button>':'')+'<button data-go="'+id+'"'+dis+(sc&&!done||sh!=null&&sh<=deep&&!sc?'':' class="go"')+'>▶ 1階から</button></div><button class="qt" data-kn="'+id+'" style="min-height:44px;font-size:13px;margin-top:4px">📖 わかっている こと</button></div>';}
  h+='<div class="row"><button data-n>やめる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=m.close;
  // 留守番を たのんで いたら ここで はらう
  const kp=()=>{const c=m.q('[data-kp]');if(c&&c.checked&&G.gold>=KEEP_COST){G.gold-=KEEP_COST;G.keeper=G.day;se3('coin');save();}};
  m.bg.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{kp();m.close();startRuin(b.dataset.go);});
  m.bg.querySelectorAll('[data-dr]').forEach(b=>b.onclick=()=>{kp();m.close();startRuin(b.dataset.dr,'door');});
  m.bg.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{kp();m.close();startRuin(b.dataset.sh,'short');});
  m.bg.querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{m.close();const k=modal(ruinKnown(b.dataset.kn)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=()=>{k.close();departMenu();};});
  m.bg.querySelectorAll('[data-gate]').forEach(b=>b.onclick=()=>{m.close();vaultGate();});
  m.bg.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{m.close();shareScene(b.dataset.share);});
}

// ---- 戦闘：2の 戦闘を そのまま 使う（終わったら ここへ もどる）----
function ruinBattle(enemies,opt){return new Promise(res=>{
  const R=RUINS[RU.ruin];RU.busy=1;
  opt=Object.assign({ts:R.ts,tut:!!R.tut,snap0:G.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison}))},opt||{});
  opt.after=async r=>{
    if(r==='lose'){RU.busy=0;leaveRuin('lose');return res('lose');}
    if(r==='boss'){await ruinBossDown();return res('boss');}
    V2.fieldEnter();V2.renderParty();V2.updateTop(R.n+'　'+(RU.fl+1)+'階');try{playMusic(R.bgm||'dungeon');}catch(e){}RU.busy=0;res(r);};
  if(opt.hello)setTimeout(()=>{},0);
  V2.startBattle(enemies,opt);
});}
// ボス（主人公たちも 遠征隊も 同じ 相手と 戦う）
// ex：遠征（村人だけ）で 戦う とき。r0 の「やさしく する」は 主人公たちが 行く ときだけ（村人は 食べて 強く なってから 勝つ ように。IMPROVE.md 12章）
function makeBoss(id,ex){
  const R=RUINS[id],D=R.boss;
  const e=mkEnemy(D.f,'normal',{boss:D.size,name:D.n,weak:D.weak});e.moves=D.moves;e.robot=D.kind;e.id='robot_'+id;e.mag=Math.round(curve('atk',D.f)*.55);
  e.look={robot:D.kind};
  if(R.tut&&!ex){e.hp=e.max=Math.round(e.hp*.5);e.atk=Math.round(e.atk*.7);e.mag=Math.round(e.mag*.7);}
  if(ex&&D.exHp){e.hp=e.max=Math.round(e.hp*D.exHp);e.atk=Math.round(e.atk*D.exAtk);}
  return e;
}
function bossBattle(){return ruinBattle([makeBoss(RU.ruin)],{boss:true});}
// ボスを たおした ときの ほうび。はじめての ときだけ。行を 返す（遠征の 報告にも 使う）
function bossRewards(id){
  const R=RUINS[id],first=!(G.ruins&&G.ruins[id]);G.ruins=G.ruins||{};G.ruins[id]=1;
  const rw=R.reward,lines=[],cards=[];lines.cards=cards; // cards：主人公たちが 倒した ときに 絵で 見せる（legacy.js の getCard）
  if(first){
    if(rw.seeds){G.seeds=G.seeds||{};rw.seeds.forEach(k=>G.seeds[k]=1);const nm=rw.seeds.map(k=>CROPS[k].name).join('・');lines.push('種を 手に入れた：'+nm);
      cards.push({crops:rw.seeds,title:'種を 手に入れた',name:nm,sub:'畑で 育てられる ように なった'});}
    if(rw.know){G.know=G.know||{};rw.know.forEach(k=>G.know[k]=1);lines.push('農作業の 知識：'+rw.know.map(k=>KNOW[k].n).join('・'));rw.know.forEach(k=>cards.push({know:k}));}
    if(rw.well){G.well=1;lines.push('井戸と 水路が つながった。設備で かん水チューブが 使えるように なった。');cards.push({kind:'well',title:'井戸と 水路が つながった',sub:'設備で かん水チューブが 使える ように なった'});}
    if(rw.dev&&rw.dev>(G.dev||0)){G.dev=rw.dev;lines.push('村が 発展した。店の 品物が ふえた。');cards.push({kind:'dev',title:'村が 発展した',sub:'店の 品物が ふえた'});}
    if(rw.slots&&rw.slots>slotMax()){G.slotMax=rw.slots;lines.push('みんなの スキル枠が '+rw.slots+'つに ふえた！');cards.push({kind:'slots',title:'スキル枠が ふえた',sub:'みんな スキルを '+rw.slots+'つまで つけられる'});}
    if(rw.info){const ids=[].concat(rw.info).filter(x=>!(G.info&&G.info[x]));if(ids.length){G.info=G.info||{};ids.forEach(x=>G.info[x]=1);const nm=ids.map(x=>RUINS[x].n).join('・');
      lines.push('古い 地図が あった。'+nm+'の 場所と、しまってある 種が わかった。');cards.push({kind:'info',title:'地図を 見つけた',name:nm,sub:'どこに 何の 種が あるか わかる。好きな 順に 行ける'});}}
    // 地図の 遺跡を 何こ 止めたかで 村が 育つ（どの 順でも 同じ。IMPROVE.md 14章 M3）
    if(['r1','w1','r2'].includes(id)){const n=nCleared();
      if(n===1&&plotN()<6){G.plotN=6;lines.push('村の みんなが 草はらを たがやして くれた。畑が 6つに なった。');cards.push({kind:'dev',title:'畑が 6つに なった',sub:'村の みんなが 草はらを たがやして くれた'});}
      const dv=n>=3?2:1;if(dv>(G.dev||0)){G.dev=dv;lines.push('村が 発展した。店の 品物が ふえた。');cards.push({kind:'dev',title:'村が 発展した',sub:'店の 品物が ふえた'});}
      const sl=n>=3?4:n>=1?3:2;if(sl>slotMax()){G.slotMax=sl;lines.push('みんなの スキル枠が '+sl+'つに ふえた！');cards.push({kind:'slots',title:'スキル枠が ふえた',sub:'みんな スキルを '+sl+'つまで つけられる'});}}
    if(rw.expedition&&!G.exOK){G.exOK=1;lines.push('村の 掲示板で、だれが どの 遺跡へ 行くかを 決められる ように なった。');
      cards.push({kind:'expedition',title:'掲示板で 遠征を たのめる',sub:'だれが どの 遺跡へ 行くかを 決められる'});}
  }
  return lines;
}
// 主人公たちが ボスを 倒した：ひとこと → ほうびを 1つずつ 絵の カードで（遠征の 報告では 文だけ）
function ruinBossDown(){return new Promise(res=>{
  const rw=bossRewards(RU.ruin);
  save();
  (async()=>{await V2.talk(RUINS[RU.ruin].boss.bye);await rewardCards(rw.cards);RU.busy=0;leaveRuin('clear');res();})();
});}
function leaveRuin(why){
  if(!RU)return;
  const R=RUINS[RU.ruin];const got=RU.got,fl=RU.found||[],ru=RU.ruin,xp=RU.xp||0,usedDays=Math.max(1,Math.ceil(RU.time/DAY_STEPS));RU=null;V2.fieldLeave();
  // 帰った ときに たおれていた 仲間は けが（2日 畑しごとが できない）。全滅なら 全員。最初の 遺跡だけは けがに しない
  const team=G.party.slice(),hurt=R.tut?[]:team.filter(m=>why==='lose'||m.hp<=0);
  G.hero.out=1; // この 日は 畑を 見回れなかった
  healAll();for(const m of hurt){m.cond='hurt';m.rest=HURT_DAYS+1;} // その 夜の ぶんを ふくめる
  const story=shareStory(team,xp);
  dayHold=1; // このあと すぐ 夜に なる。記録や エンディングの 場面は、朝の 知らせを 見てから
  goFarm();
  let msg=why==='lose'?(R.tut?'村で 目を さました。おじいちゃんたちが 手当てを してくれた。':'村で 目を さました。'):why==='clear'?R.n+'から もどった。':'村へ もどった。';
  if(fl.length)msg+='　見つけた もの：'+fl.map(i=>LEGACY[ru][i].n).join('・');
  say(msg+(got.gold||got.mat?'　ほかに：'+[got.gold?got.gold+'ウォン':'',got.mat?'ざいりょう'+got.mat:''].filter(Boolean).join('・'):''));
  // 遠い 遺跡は 何日か かかる。留守の あいだは 村の みんなが 水やり
  // 何日 かかったかは 歩いた 時間で きまる（1日 DAY_STEPS 歩）
  const extra=Math.min((R.days||1),usedDays)-1;const evAll=[];
  for(let d=0;d<extra;d++){villagersWater();evAll.push(...endDay());}
  if(G.ask)villagersWater();
  save();refresh();
  questCheck&&questCheck();
  const toNight=()=>{sfx('night');fadeMusic(1.2);night={t:0,k:0,tw:0,pre:story.concat(evAll)};dayHold=0;refresh();};
  // けがを した ときは まず その ようすを 見せる。その日は 夜に なる
  if(hurt.length)hurtScene(hurt,why==='lose').then(toNight);else toNight();
}
function villagersWater(){if(!G.ask)return;G.plots.forEach((p,i)=>{if(i<plotN()&&p.crop&&!p.dead&&p.m<45)p.m=60;});}
// ---- けがの 場面：帰ってきて、おじいちゃんたちに 手当てして もらう ----
function bandaged(s){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(s,0,0);
  // 頭に ほうたい（白い 帯と 結び目）
  const y=Math.round(s.height*.22),w=Math.round(s.width*.56),l=Math.round((s.width-w)/2);
  x.fillStyle='#5a4a40';x.fillRect(l-1,y-1,w+2,5);x.fillStyle='#f8f4ec';x.fillRect(l,y,w,3);x.fillStyle='#d8d0c4';x.fillRect(l,y+2,w,1);
  x.fillStyle='#f8f4ec';x.fillRect(l+w,y-2,3,2);x.fillRect(l+w+1,y+2,3,2);return c;}
function hurtScene(list,all){return new Promise(res=>{
  const H=list.includes(G.hero);
  const el=document.createElement('div');el.className='cutin hvs';
  const lines=[all?'みんな けがを して しまった。':list.map(m=>m.name).join('・')+'が けがを した。','おじいちゃんたちが 手当てを して くれた。'+HURT_DAYS+'日は 畑しごとが できない。'];
  if(H)lines.push('けがが なおるまで、水やりや 収穫は 村の みんなに たのもう。');
  el.innerHTML='<div class="hv-box"><canvas width="160" height="96"></canvas><p class="hz-t"></p><div class="hv-btns"><button class="go">つぎへ</button></div></div>';
  document.body.appendChild(el);sfx('night');
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;const t0=performance.now();
  const spr=list.map(m=>bandaged(m.hero?sprite({eye:'half'},'front'):wombatSprite(m.look,'front',{eye:'half'})));
  const gp=['war','mag','pri'].map(c=>wombatSprite(c,'front',{}));
  const draw=()=>{if(!document.body.contains(el))return;const t=(performance.now()-t0)/1000;
    // 夕方の 村
    for(let y=0;y<60;y++){x.fillStyle=mix('#e8a070','#f8d8a8',y/60);x.fillRect(0,y,160,1);}
    x.fillStyle='#7a9a5a';x.fillRect(0,60,160,36);x.fillStyle='#6a8a4a';for(let k=0;k<30;k++)x.fillRect((k*37)%160,62+(k*13)%32,1,1);
    // わらの しきもの
    x.fillStyle='#d8c070';x.fillRect(12,74,136,10);x.fillStyle='#b8a050';for(let k=0;k<16;k++)x.fillRect(14+k*8,76,1,6);
    const n=spr.length;spr.forEach((s,i)=>{const cx=80+(i-(n-1)/2)*42,bob=G.reduce?0:Math.round(Math.sin(t*1.5+i)*.6);x.drawImage(s,Math.round(cx-s.width/2),Math.round(82-s.height+bob));});
    // おじいちゃん 1匹が 手当てに 来る
    const g=gp[0],gx=G.reduce?140:Math.min(140,190-t*60);x.drawImage(g,Math.round(gx-g.width/2),Math.round(72-g.height));
    requestAnimationFrame(draw);};
  requestAnimationFrame(draw);
  let i=0;const tx=el.querySelector('.hz-t'),b=el.querySelector('button');tx.textContent=lines[0];
  b.onclick=()=>{sfx('tap');i++;if(i<lines.length){tx.textContent=lines[i];if(i===lines.length-1)b.textContent='わかった';}else{el.classList.add('out');setTimeout(()=>{el.remove();res();},180);}};
});}

// ---- 種の 保存庫の とびら（IMPROVE.md 17章 F2）----
// 種は しまって おくだけでは 芽を 出す 力が 弱る。番の ロボットは「新しく とった 種を 持って くる 者」を 待って いた
function gateCard(id){
  const R=RUINS[id],n=Object.keys(G.delivered||{}).length,have=Object.keys(G.saved||{}).filter(k=>!(G.delivered&&G.delivered[k])).length;
  return '<div class="fc"><div class="fct">🏛 <b>'+R.n+'</b>'+stars(R)+' <em class="tag">とびらが しまっている</em></div><small>前に 古い ロボットが 立っている。とどけた 種：'+n+' / '+R.gate+'しゅるい'+(have?'（とどけられる 種 '+have+'しゅるい）':'')+'</small>'+
    '<div class="lb"><button data-gate class="go">🌰 '+(have?'種を とどける':'ロボットと 話す')+'</button></div></div>';
}
function vaultGate(){
  const R=RUINS.v0,K='ばんの ロボット';G.delivered=G.delivered||{};
  const L=[];
  if(!G.flags.gateMet){G.flags.gateMet=1;L.push(['','大きな とびらの 前に、古い ロボットが 立っていた。'],[K,'「…ホゾン ノ タネ ハ、メ ヲ ダス チカラ ヲ ウシナイ マシタ」'],[K,'「ソダテテ、トリナオシタ タネ ヲ\n'+R.gate+'シュルイ。ソレヲ マッテ イマシタ」']);}
  const now=Object.keys(G.saved||{}).filter(k=>!G.delivered[k]);
  now.forEach(k=>G.delivered[k]=1);
  const n=Object.keys(G.delivered).length;
  if(now.length)L.push(['',now.map(k=>CROPS[k].name).join('・')+'の 種を わたした（'+n+' / '+R.gate+'）。']);
  if(n>=R.gate){G.vaultOpen=1;L.push([K,'「…タシカニ、イキテ イル タネ デス。トビラ ヲ ヒラキマス」'],[K,'「オク ノ キロクコ ハ、\nボウエイキカイ ガ マモッテ イマス」'],[K,'「アレハ モウ、\nワタシ ノ イウコト ヲ キキマセン」']);}
  else{L.push([K,'「アト '+(R.gate-n)+'シュルイ。マッテ イマス」']);if(!KN('seed'))L.push(['ヒント','種とりの やり方は、どこかの 遺跡の 記録に あるかも しれない。']);}
  save();
  obabaSay(L).then(()=>{if(G.vaultOpen&&!G.flags.gateCard){G.flags.gateCard=1;save();getCard({kind:'info',title:'とびらが ひらいた',name:'種の 保存庫',sub:'奥の 記録庫を 守る 防衛機械を 止めよう'}).then(()=>{refresh();questCheck();});}else{refresh();questCheck();}});
}
