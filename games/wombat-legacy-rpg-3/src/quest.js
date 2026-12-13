// ---- オババ（どうぶつ陣取りの オババ）と、少しずつ 出てくる 目標 ----
// オババの 絵：陣取りと 同じ 正面の ウォンバット・半目。見分けやすいように 頭の ずきん・白い まゆ・つえを たした
function obabaSprite(pose){
  return cached('obaba|'+JSON.stringify(pose||{}),()=>{
    const s=sprite(Object.assign({eye:'half'},pose||{}),'front');const c=document.createElement('canvas');c.width=s.width+6;c.height=s.height;const x=c.getContext('2d');
    x.drawImage(s,0,0);const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    R(11,3,18,1,'#5a3a78');R(10,4,20,4,'#8a5aa8');R(9,6,22,2,'#8a5aa8');for(const [a,b] of [[13,5],[18,4],[23,5],[27,6],[15,7]])R(a,b,1,1,'#e8d0ff');
    R(30,7,3,2,'#8a5aa8');R(32,9,2,2,'#6a4088');
    R(13,11,4,1,'#f4f0e8');R(24,11,4,1,'#f4f0e8');
    R(39,10,2,21,'#7a5232');R(37,9,4,2,'#7a5232');R(37,11,1,1,'#7a5232');
    return c;});
}
// オババが 話す（順番に 1つずつ）
let obQ=Promise.resolve();
function obabaSay(lines,who){
  obQ=obQ.then(()=>new Promise(res=>{
    let i=0;const el=document.createElement('div');el.className='obb';document.body.appendChild(el);
    const show=()=>{const L=lines[i];const [w,t]=Array.isArray(L)?L:[who||'オババ',L];
      el.innerHTML='<div class="obw"><canvas width="44" height="32"></canvas><div><b>'+w+'</b><p>'+t+'</p></div></div><button class="go">'+(i<lines.length-1?'▶ つぎへ':'わかった')+'</button>';
      const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
      const s=w==='オババ'?obabaSprite():w===G.hero.name?sprite({},'front'):(()=>{const v=(G.vil||[]).find(v=>v.name===w);return v?wombatSprite(v.look,'front',{}):sprite({},'front');})();
      cv.width=s.width;cv.height=s.height;x.drawImage(s,0,0);
      el.querySelector('button').onclick=()=>{sfx('tap');i++;if(i<lines.length)show();else{el.remove();res();}};};
    show();}));
  return obQ;
}
// ---- 畑の 数：はじめは 1つ。目標を こなすと ふえる ----
const plotN=()=>G.plotN||1;
// ---- 目標（クエスト）：1つずつ 出る ----
const QUESTS=[
  {id:'plant',t:'たねいもを 畑に 植えよう',how:'1番の 畑を タップして「🌱 植える」',done:()=>G.plots.some(p=>p.crop==='potato')||(G.harv.potato&&G.harv.potato.n>0),
    start:['畑は 1つ だけ。まずは ここに たねいもを 植えて ごらん。','芽が 出るまでは 土を かわかしすぎない ことさ。でも 水の やりすぎも 芋が くさるよ。'],
    end:['よし、植わったね。芋は 収穫まで けっこう かかる。','そのあいだに、あの とびらの 下を 見てきたら どうだい。']},
  {id:'r0',t:'いもの 下の 地下室を しらべよう',how:'下の「🗺 遺跡へ」から',done:()=>!!(G.ruins&&G.ruins.r0),
    start:['とびらの 下は「遺跡」さ。むかしの 人の 作った ものだよ。','中には 動物が すみついてる。あぶなく なったら すぐ 帰って おいで。'],
    end:['赤い 種と 芋の 育て方を 見つけたって！？','その 種は ラディッシュ。はやく 育つ ぶん、畑が もう 少し ほしいね。']},
  {id:'expand',t:'畑を ひろげよう（2番と 3番）',how:'草はらの 畑を タップして「🪨 たがやす」',done:()=>plotN()>=3,
    start:['となりの 草はらを たがやせば 畑に なるよ。','石を どけて、草の 根を 抜いて…ほら、やって ごらん。'],
    end:['畑が 3つに なったね。ちがう 作物を 植えると いい。','同じ 畑で 同じ なかまの 作物を つづけて 育てると、病気が 出やすいんだ（連作障害）。']},
  {id:'radish',t:'ラディッシュを 植えよう',how:'新しい 畑に「🌱 植える」',done:()=>G.plots.some(p=>p.crop==='radish')||(G.harv.radish&&G.harv.radish.n>0),
    start:['ラディッシュは 20日くらいで とれる。はつか大根とも いうよ。'],
    end:['あとは 芋と ラディッシュの 世話を しながら、収穫を まとう。']},
  {id:'harvest',t:'作物を 収穫して 食べよう',how:'とりどきに なったら「🧺 収穫」→ かごで「食べる」',done:()=>G.exp>=expForLv(4),
    start:['とれたら 食べて ごらん。食べた ぶんだけ 強く なる。','いろんな なかまの 作物を 食べると、もっと いいよ。'],
    end:['ずいぶん 強く なったね。そろそろ もっと 遠くの 遺跡へ 行けそうだ。']},
  {id:'r1',t:'たねの ほかんこの 奥へ 行こう',how:'「🗺 遺跡へ」から',done:()=>!!(G.ruins&&G.ruins.r1),
    start:['地下室の 地図に のってた「たねの ほかんこ」。むかしの 人が 種を しまった 場所らしい。'],
    end:['村じゅう 大さわぎだよ。みんな「わたしたちも 遺跡へ 行きたい」ってさ。','村の 掲示板で、村人に 遠征を たのめる ように なったよ。','それと、村の みんなが 畑を 6つまで ひろげて くれた。']},
  {id:'exped',t:'村人に 遠征を たのもう',how:'村の「📋 掲示板」',done:()=>(G.reports||[]).length>0,
    start:['遠征に 出た 村人は、毎晩 1日ずつ 進むよ。帰ってきたら 報告を 読んで ごらん。']},
  {id:'r2',t:'こわれた 温室の 奥へ',how:'遠征で 道を さがしてから「🗺 遺跡へ」',done:()=>!!(G.ruins&&G.ruins.r2),
    start:['温室は 深いよ。1回では 行ききれない。村人と 手分けして 進むんだね。']},
  {id:'end',t:'（試作は ここまで）',how:'',done:()=>false,start:['いまの 試作で 行けるのは ここまで。畑を 育てて、遺跡の レガシーを ぜんぶ さがして ごらん。']},
];
const curQ=()=>QUESTS[Math.min(G.qi||0,QUESTS.length-1)];
let qBusy=false;
function questCheck(){
  if(!G||G.qi==null||qBusy||!G.intro)return;
  const Q=curQ();
  if(!G.qStarted){G.qStarted=1;save();questBar();if(Q.start)obabaSay(Q.start);return;}
  if(Q.done()){qBusy=true;
    if(Q.id==='r1'){G.plotN=Math.max(plotN(),6);}
    G.qi++;G.qStarted=0;save();refresh();
    sfx('fanfare');(Q.end?obabaSay(Q.end):Promise.resolve()).then(()=>{qBusy=false;questCheck();});}
  questBar();
}
function questBar(){
  let el=document.getElementById('qbar');if(!el){el=document.createElement('button');el.id='qbar';document.getElementById('stage').appendChild(el);el.onclick=()=>{sfx('tap');const Q=curQ();obabaSay([Q.t+(Q.how?'<br><small>'+Q.how+'</small>':'')].concat(Q.start?[Q.start[Q.start.length-1]]:[]));};}
  if(G.qi==null||!G.intro){el.style.display='none';return;}
  el.style.display='';el.innerHTML='📜 '+curQ().t;
}
// 草はらを 畑に する（目標「畑を ひろげよう」の とき）
function tillPlot(i){
  if(i!==plotN())return say('となりの 草はらから 順に たがやそう。');
  G.plotN=plotN()+1;const p=G.plots[i];p.weeds=0;p.m=50;sfx('dig');fx.bits(i,'#8a6a42');fx.bits(i,'#6aa83a');say((i+1)+'番の 草はらを たがやして、畑に した！');save();refresh();questCheck();
}
