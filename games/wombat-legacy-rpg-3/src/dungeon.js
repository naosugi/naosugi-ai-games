// ---- 遺跡：主人公たちが 歩いて 探索する（2の ダンジョン画面を もとに した field.js）----
// f：2の 地下何階 相当の 強さで 動物が 出るか（2の 敵の 表を 使い回す）。sz：1階の 大きさ（へやの 数 よこ×たて）
// ボスの 強さの めやす（おまかせ・満タン）は DESIGN.md
const RUINS={
  r0:{n:'いもの 下の 地下室',ch:1,days:1,floors:[1,1],sz:[3,3],ts:5,col:['#4a4a44','#7a7a70','#a8a898'],tut:1,
    boss:{n:'そうじロボット',kind:'clean',f:2,size:'mid',weak:['thunder'],
      moves:[{n:'ほこりを まきあげる',k:'all',pow:.45,w:2},{n:'ブラシで こする',k:'atk',pow:1,w:3}],
      hello:'「…ソウジ ノ ジカン デス。ゴミ ヲ トリノゾキマス」',
      bye:'そうじロボットは 止まった。うしろの たなに、小さな ふくろが ひとつ。中には 赤くて まるい 種。\n『はつか（20日）で とれる。まずは これから』 ― ふくろの 書きつけ'},
    reward:{seeds:['radish'],info:'r1'}},
  r1:{n:'たねの ほかんこ',ch:1,days:1,floors:[2,3,3],sz:[4,3],ts:5,col:['#4a5868','#7a8a98','#9ab0c0'],
    boss:{n:'ほかんこの ばんにん',kind:'guard',f:4,size:'mid',weak:['fire'],
      moves:[{n:'つめたい いき',k:'all',pow:.55,w:2},{n:'アームで なぐる',k:'atk',pow:1.2,w:3},{n:'とびらを しめる',k:'eguard',w:1}],
      hello:'「…シンニュウシャ ヲ カクニン。タネ ヲ マモレ。」',
      bye:'ばんにんは 止まった。奥の とびらが ひらき、冷たい 空気の 中に 小さな ふくろが ならんでいる。\n『種を まもれ。いつか、だれかが 来るまで』 ― かべの 記録'},
    reward:{seeds:['tomato','cucumber'],know:['stake'],dev:1,slots:3,info:'r2',expedition:1}},
  w1:{n:'ふるい 井戸',ch:1,days:1,floors:[2,3],sz:[4,3],ts:6,col:['#3a5a5a','#5a8a88','#8ac0c0'],
    boss:{n:'ポンプの ロボット',kind:'pump',f:5,size:'mid',weak:['thunder'],
      moves:[{n:'みずを ふきだす',k:'magic',pow:1,w:2},{n:'ぶつかる',k:'atk',w:3}],
      hello:'「スイイ ヲ ケイソク チュウ…」',
      bye:'ポンプが 止まると、井戸の そこで 水の 音が した。水路を つなげば 畑まで 水を 引けそうだ。'},
    reward:{well:1},sub:true},
  r2:{n:'こわれた 温室',ch:2,days:2,floors:[4,4,5,5,6,6,7],sz:[5,4],ts:7,col:['#3a5a3a','#6a9a5a','#c8e0b0'],
    boss:{n:'温室の 農作業ロボット',kind:'farm',f:7,size:'mid',weak:['ice'],
      moves:[{n:'くさとり（よわった ものを ねらう）',k:'snipe',pow:1.3,w:3},{n:'せんていばさみ',k:'atk',pow:1.1,w:3},{n:'じゅふんドローンの むれ',k:'all',pow:.6,w:2},{n:'みずまき',k:'healAllE',w:1}],
      hello:'「サギョウ ヲ サイカイ シマス。ジャマナ 草 ヲ トリノゾキマス」',
      bye:'ロボットは 止まった。たなには、何年ぶんもの 栽培日誌が のこっていた。\n『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    reward:{seeds:['eggplant'],dev:2,slots:4}},
};
// 遺跡の 場所は、はじめは いもの 下の 地下室だけ わかっている。ほかは 遺跡の 中の 記録で わかる（legacy.js）
const ruinOpen=id=>id==='r0'||!!(G.info&&G.info[id]);
// 遺跡の 色（2の TILESETS に たす）：5 コンクリート / 6 水の しみた コンクリート / 7 植物の はえた ガラス温室
TILESETS[5]={f:'#6a6a64',f2:'#7a7a72',f3:'#55554e',face:'#8a8a80',face2:'#a4a498',top:'#2a2a28',top2:'#363632',bg:['#1a1a18','#3a3a36'],grid:true};
TILESETS[6]={f:'#4f6a6a',f2:'#5f7c7a',f3:'#3c5454',face:'#6a8a88',face2:'#86a8a4',top:'#1a2828',top2:'#243434',bg:['#0f2020','#2a4444'],grid:true,shell:true};
TILESETS[7]={f:'#5a6a4a',f2:'#6c7e58',f3:'#46553a',face:'#7a9a6a',face2:'#a8c890',top:'#1e2a18',top2:'#2a3a22',bg:['#141e10','#34482a'],grid:true,beam:'#9aa890'};

// ---- ロボットの ドット絵（ネットワークに つながらない、古い 単独の ロボット）----
function robotSprite(kind){
  const key='robot|'+kind;return cached(key,()=>{
    const c=document.createElement('canvas');c.width=56;c.height=56;const x=c.getContext('2d');
    const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    const C={clean:['#8a8a7a','#b8b8a8','#4a4a40','#9aff6a'],guard:['#6a7c90','#9ab0c4','#3a4858','#6af0ff'],pump:['#4a7a7a','#7ab0a8','#284848','#ffd060'],farm:['#5a7a48','#8ab070','#2e4a26','#ffb040']}[kind]||['#777','#aaa','#444','#f44'];
    const [m,l,d,eye]=C;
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
      R(14,46,10,8,d);R(32,46,10,8,d);for(let i=0;i<8;i++){R(10+i*5,13,1,1,'#e8f4ff');}}
    return c;});
}


function departMenu(){
  if(busy()||night)return;
  let h='<h2>🗺 遺跡へ 行く</h2><p style="font-size:13px;margin-top:-4px">'+G.party.map(m=>m.name).join('・')+'で 行く。遺跡へ 行くと、その日は 畑に もどれない。もどると 夜に なる。</p>';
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

// ---- 戦闘：2の 戦闘画面（battle.js の BT）で 戦う ----
async function battle(enemies,opt){
  const R=RUINS[DG.ruin];
  for(const e of enemies)if(e.id&&!e.robot){G.seenE=G.seenE||{};G.seenE[e.id]=1;}
  const r=await BT.fight({party:G.party,inv:G.inv,enemies,ruin:DG.ruin,title:R.n+'　'+(DG.fl+1)+'階',hello:opt.hello});
  if(!DG)return 'quit';
  if(r.res==='win'||r.res==='fled'){G.won+=r.gold;DG.got.won+=r.gold;save();
    if(opt.boss){await bossDown();return 'boss';}
    return 'win';}
  if(r.res==='run')return 'run';
  leaveRuin('lose');return 'lose';
}
function bossBattle(){
  const R=RUINS[DG.ruin],D=R.boss;
  const e=mkEnemy(D.f,'normal',{boss:D.size,name:D.n,weak:D.weak});e.moves=D.moves;e.robot=D.kind;e.id='robot_'+DG.ruin;e.mag=Math.round(curve('atk',D.f)*.55);
  if(R.tut){e.hp=e.max=Math.round(e.hp*.5);e.atk=Math.round(e.atk*.7);e.mag=Math.round(e.mag*.7);}
  return battle([e],{boss:true,hello:D.hello});
}
function bossDown(){return new Promise(res=>{
  const R=RUINS[DG.ruin],first=!(G.ruins&&G.ruins[DG.ruin]);G.ruins=G.ruins||{};G.ruins[DG.ruin]=1;
  const rw=R.reward,lines=[R.boss.bye];
  if(first){
    if(rw.seeds){G.seeds=G.seeds||{};rw.seeds.forEach(k=>G.seeds[k]=1);lines.push('種を 手に入れた：'+rw.seeds.map(k=>CROPS[k].name).join('・'));}
    if(rw.know){G.know=G.know||{};rw.know.forEach(k=>G.know[k]=1);lines.push('農作業の 知識：'+rw.know.map(k=>KNOW[k].n).join('・'));}
    if(rw.well){G.well=1;lines.push('井戸と 水路が つながった。設備で かん水チューブが 使えるように なった。');}
    if(rw.dev&&rw.dev>(G.dev||0)){G.dev=rw.dev;lines.push('村が 発展した（'+G.dev+'）。店の 品物が ふえた。');}
    if(rw.slots&&rw.slots>slotMax()){G.slotMax=rw.slots;lines.push('みんなの スキル枠が '+rw.slots+'つに ふえた！');}
    if(rw.info&&!(G.info&&G.info[rw.info])){G.info=G.info||{};G.info[rw.info]=1;lines.push('とびらの 奥に 地図が あった。「'+RUINS[rw.info].n+'」の 場所が わかった。');}
    if(rw.expedition){G.exOK=1;lines.push('村の みんなが「わたしたちも 遺跡を さがしに 行きたい」と 言いだした。村の 掲示板で 遠征を たのめるように なった。');}
  }
  save();
  const m=modal('<h2>🏛 '+R.n+'</h2>'+lines.map(t=>'<p>'+t.replace(/\n/g,'<br>')+'</p>').join('')+'<div class="row"><button data-y class="go">村へ もどる</button></div>');
  m.q('[data-y]').onclick=()=>{m.close();res();leaveRuin('clear');};
});}
function leaveRuin(why){
  if(!DG)return;
  const R=RUINS[DG.ruin];const got=DG.got,fl=DG.found||[],ru=DG.ruin;DG=null;fdClose();BT.close();try{stopMusic();}catch(e){}
  healAll();
  let msg=why==='lose'?'村で 目を さました。おじいちゃんたちが 手当てを してくれた。（何も 失っていない）':why==='clear'?R.n+'から もどった。':'村へ もどった。';
  if(fl.length)msg+='　見つけた もの：'+fl.map(i=>LEGACY[ru][i].n).join('・');
  say(msg+(got.won||got.herb||got.mat?'　ほかに：'+[got.won?got.won+'ウォン':'',got.herb?'やくそう'+got.herb:'',got.mat?'ざいりょう'+got.mat:''].filter(Boolean).join('・'):''));
  // 遠い 遺跡は 何日か かかる。留守の あいだは 村の みんなが 水やり
  const extra=(R.days||1)-1;const evAll=[];
  for(let d=0;d<extra;d++){villagersWater();evAll.push(...endDay());}
  if(G.ask)villagersWater();
  save();refresh();
  questCheck&&questCheck();
  // その日は 夜に なる
  sfx('night');night={t:0,k:0,tw:0,pre:evAll};refresh();
}
function villagersWater(){if(!G.ask)return;G.plots.forEach((p,i)=>{if(i<plotN()&&p.crop&&!p.dead&&p.m<45)p.m=60;});}
