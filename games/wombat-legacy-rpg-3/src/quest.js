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
      el.innerHTML='<div class="obw">'+(w==='ヒント'?'':'<canvas width="44" height="32"></canvas>')+'<div><b>'+w+'</b><p>'+t+'</p></div></div><button class="go">'+(i<lines.length-1?'つぎへ':'わかった')+'</button>';
      const cv=el.querySelector('canvas');if(cv){const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
      const s=w==='オババ'?obabaSprite():w===G.hero.name?sprite({},'front'):(()=>{const v=(G.vil||[]).find(v=>v.name===w);return v?wombatSprite(v.look,'front',{}):sprite({},'front');})();
      cv.width=s.width;cv.height=s.height;x.drawImage(s,0,0);}
      el.querySelector('button').onclick=()=>{sfx('tap');i++;if(i<lines.length)show();else{el.remove();res();}};};
    show();}));
  return obQ;
}
// ---- 畑の 数：はじめは 1つ。目標を こなすと ふえる ----
const plotN=()=>G.plotN||1;
// ---- 目標（クエスト）：1つずつ 出る ----
const QUESTS=[
  {id:'plant',t:'まるい 根っこを 畑に うめよう',how:'1番の 畑を タップして「植える」',done:()=>G.plots.some(p=>p.crop==='potato')||(G.harv.potato&&G.harv.potato.n>0),
    start:['その まるい 根っこ、畑に うめて ごらん。','草だって、日照りが つづけば しおれる。土が かわいたら 水を やるんだよ。'],
    end:['うまく 根づくと いいね。','……ところで、あの とびらの 下は どうなってるんだい。わたしは こわくて のぞけないよ。']},
  {id:'r0',t:'とびらの 下を しらべよう',how:'下の「遺跡へ」から',done:()=>!!(G.ruins&&G.ruins.r0),
    start:['気を つけて おいき。おじいさんたちが 若いころ もぐった 穴には、動物が すみついてたそうだよ。','あぶなく なったら、すぐ もどって おいで。'],
    end:['赤い 種に、根っこの 育て方の 書きつけ……。','むかしの 人の のこした 場所だね。「遺跡」とでも よぼうかね。','その 種を まくには、畑が たりないね。となりの 草はらを たがやして ごらん。']},
  {id:'expand',t:'となりの 草はらを たがやそう',how:'くいと なわの ところを タップして「たがやす」',done:()=>plotN()>=3,
    start:['石を どけて、草の 根を 抜いて……ほれ、やって ごらん。'],
    end:['畑が 3つに なったね。']},
  {id:'radish',t:'赤い 種を まこう',how:'新しい 畑で「植える」',done:()=>G.plots.some(p=>p.crop==='radish')||(G.harv.radish&&G.harv.radish.n>0),
    start:['ふくろの 書きつけには「はつか（20日）で とれる」と あったね。ほんとうかね。'],
    end:['あとは 世話を しながら、とれるのを まとう。']},
  {id:'harvest',t:'とれた 作物を 食べよう',how:'とりどきに なったら「収穫」、かごで「食べる」',done:()=>(G.hero.exp||0)>=expForLv(4),
    start:['とれたら 食べて ごらん。あの 根っこの ときみたいに、力が わくかもしれないよ。'],
    end:['また 強く なったね。そろそろ、地図に あった 場所へ 行けそうだ。']},
  {id:'r1',t:'たねの ほかんこの 奥へ 行こう',how:'「遺跡へ」から',done:()=>!!(G.ruins&&G.ruins.r1),
    start:['地下室の 地図に のってた「たねの ほかんこ」……。どんな ところだろうね。'],
    end:['村じゅう 大さわぎだよ。みんな「わたしたちも 行きたい」ってさ。','村の 掲示板で、村人に 遠征を たのめるように なったよ。','それと、みんなで 草はらを たがやして くれた。畑が 6つに なったよ。']},
  {id:'exped',t:'村人に 遠征を たのもう',how:'村の「掲示板」',done:()=>(G.reports||[]).length>0,
    start:['遠征に 出た 子は、毎晩 少しずつ 進む。帰ってきたら 話を 聞いて あげておくれ。']},
  {id:'r2',t:'こわれた 温室の 奥へ',how:'遠征で 道を さがしてから「遺跡へ」',done:()=>!!(G.ruins&&G.ruins.r2),
    start:['温室は 深いそうだね。いっぺんには 行けないよ。村の みんなと 手分けするんだね。']},
];
const curQ=()=>QUESTS[G.qi||0]||{id:'',t:'',done:()=>false};
let qBusy=false;
function questCheck(){
  if(!G||G.qi==null||qBusy||!G.intro||document.getElementById('title')||document.getElementById('story'))return;
  const Q=curQ();if(!Q.id){questBar();return;}
  if(!G.qStarted){G.qStarted=1;save();questBar();layout();if(Q.start)obabaSay(Q.start);return;}
  if(Q.done()){qBusy=true;
    if(Q.id==='r1'){G.plotN=Math.max(plotN(),6);}
    G.qi++;G.qStarted=0;save();layout();refresh();
    sfx('fanfare');(Q.end?obabaSay(Q.end):Promise.resolve()).then(()=>{qBusy=false;questCheck();});}
  questBar();
}
function questBar(){
  let el=document.getElementById('qbar');if(!el){el=document.createElement('button');el.id='qbar';document.getElementById('stage').appendChild(el);el.onclick=()=>{sfx('tap');const Q=curQ();if(!Q.id)return;obabaSay([Q.t+(Q.how?'<br><small>'+Q.how+'</small>':'')].concat(Q.start?[Q.start[Q.start.length-1]]:[]));};}
  if(G.qi==null||!G.intro||!curQ().id){el.style.display='none';return;}
  el.style.display='';el.innerHTML='目標　'+curQ().t;
}
// 草はらを 畑に する（目標「畑を ひろげよう」の とき）
function tillPlot(i){
  if(i!==plotN())return say('となりの 草はらから 順に たがやそう。');
  G.plotN=plotN()+1;const p=G.plots[i];p.weeds=0;p.m=50;sfx('dig');fx.bits(i,'#8a6a42');fx.bits(i,'#6aa83a');say('草はらを たがやして、畑に した。');save();layout();refresh();questCheck();layout();
}
