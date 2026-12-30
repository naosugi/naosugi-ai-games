// 説明・注意は 最初の 1回だけ 出す。毎回 出ると 読まれなく なり、スマホでは 大事な 中身が 下に おしやられる
function once(k,html){G.seen=G.seen||{};if(G.seen['once_'+k])return '';G.seen['once_'+k]=1;try{save();}catch(e){}return html;}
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
// 村人 以外の 話し手の 絵
const SPEAKER_SPR={'ばんの ロボット':()=>robotSprite('keeper')};
let obQ=Promise.resolve();
function obHL(el,t){document.querySelectorAll('.hlb').forEach(b=>b.classList.remove('hlb'));el.classList.remove('top');
  const names=[...String(t).matchAll(/「([^」]{1,8})」/g)].map(m=>m[1]);if(!names.length)return;
  const bs=[...document.querySelectorAll('button')].filter(b=>!el.contains(b)&&b.offsetParent&&names.some(n=>b.textContent.includes(n)));
  bs.forEach(b=>b.classList.add('hlb'));if(bs.some(b=>b.getBoundingClientRect().top>innerHeight*.4))el.classList.add('top');}
function obabaSay(lines,who){
  obQ=obQ.then(()=>new Promise(res=>{
    let i=0;const el=document.createElement('div');el.className='obb';document.body.appendChild(el);
    const show=()=>{const L=lines[i];const [w,t]=Array.isArray(L)?L:[who||'オババ',L];
      el.innerHTML='<div class="obw">'+(w==='ヒント'||!w?'':'<canvas width="44" height="32"></canvas>')+'<div>'+(w?'<b>'+w+'</b>':'')+'<p>'+t+'</p></div></div><button class="go">'+(i<lines.length-1?'つぎへ':'わかった')+'</button>';
      const cv=el.querySelector('canvas');if(cv){const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
      const s=SPEAKER_SPR[w]?SPEAKER_SPR[w]():w==='オババ'?obabaSprite():w===G.hero.name?sprite({},'front'):(()=>{const v=(G.vil||[]).find(v=>v.name===w);return v?wombatSprite(v.look,'front',{}):sprite({},'front');})();
      cv.width=s.width;cv.height=s.height;x.drawImage(s,0,0);}
      // ヒントが「〇〇」と ボタンの 名前を 出す ときは、その ボタンを 光らせ、ボタンに かぶらない ように 上に 出す
      obHL(el,t);
      el.querySelector('button').onclick=()=>{sfx('tap');i++;if(i<lines.length)show();else{obHL(el,'');el.remove();res();}};};
    show();}));
  return obQ;
}
// ---- 畑の 数：はじめは 1つ。目標を こなすと ふえる ----
const plotN=()=>G.plotN||1;
// ---- 目標（クエスト）：1つずつ 出る ----
// 2026-12-14：はじめから 遺跡は ドンタと モグに まかせる（IMPROVE.md 12章）。主人公は 畑に 専念できる。
// 「畑で 育てて 食べる → 仲間が 強く なる → 遺跡が 進む」を 最初の 30分で わかる ように する
const QUESTS=[
  {id:'plant',t:'まるい 根っこを 畑に うめよう',how:'1番の 畑を タップして「植える」',done:()=>G.plots.some(p=>p.crop==='potato')||(G.harv.potato&&G.harv.potato.n>0),
    start:['その まるい 根っこ、畑に うめて ごらん。','草だって、日照りが つづけば しおれる。土が かわいたら 水を やるんだよ。'],
    end:['うまく 根づくと いいね。','……ところで、あの とびらの 下は どうなってるんだい。わたしは こわくて のぞけないよ。'],after:joinScene},
  {id:'scout',t:'ドンタと モグの 帰りを 待とう',how:'畑の 世話を しながら。帰って きたら、朝に 話が 聞ける',done:()=>!!(G.seeds&&G.seeds.radish)&&(G.reports||[]).some(r=>r.read),
    start:['あの 2匹、だいじょうぶかね。','帰って くるまで、畑を 見てて おやり。'],
    end:['赤い 種を ひろって きたんだね。','まくには 畑が たりないね。となりの 草はらを たがやして ごらん。']},
  {id:'expand',t:'となりの 草はらを たがやそう',how:'くいと なわの ところを タップして「たがやす」',done:()=>plotN()>=3,
    start:['石を どけて、草の 根を 抜いて……ほれ、やって ごらん。'],
    end:['畑が 3つに なったね。']},
  {id:'radish',t:'赤い 種を まこう',how:'新しい 畑で「植える」',done:()=>G.plots.some(p=>p.crop==='radish')||(G.harv.radish&&G.harv.radish.n>0),
    start:['ふくろの 書きつけには「はつか（20日）で とれる」と あったそうだね。ほんとうかね。'],
    end:['あとは 世話を しながら、とれるのを 待とう。']},
  {id:'feast',t:'とれた ものを みんなで 食べよう',how:'「収穫」して、かごで「食べる」。村に いる みんなが 強く なる',done:()=>!!(G.flags&&G.flags.feast),
    start:['2匹とも、おなかを すかせて 帰って くるよ。','とれたら みんなで 食べな。あの 根っこの ときみたいに、力が わくかもしれないよ。'],
    end:['みんな いい 顔に なったね。']},
  {id:'r0',t:'そうじロボットを 止めよう',how:'みんなで 食べて 強く なると、2匹が また 地下室へ 行く。自分で 行く ことも できる（下の「遺跡」）',done:()=>!!(G.ruins&&G.ruins.r0),
    start:['地下室の 奥に、動く 鉄の かたまりが いるんだってね。','むりは しないで おくれよ。']},
  {id:'exped',t:'村はずれの 物置を しらべよう',how:'朝の 村人の さそいか、村の「掲示板」から 遠征を たのむ',done:()=>!!(G.ruins&&G.ruins.s0)||nCleared()>0,
    start:['むかしの 人の のこした 場所だね。「遺跡」とでも よぼうかね。','掲示板に 紙を はっておいたよ。だれが どこへ 行くか、そこで 決めな。']},
  // 地下室の 地図の 3つの 遺跡は 好きな 順に（IMPROVE.md 14章）
  {id:'ruins',t:'地図の 遺跡を しらべよう',how:'どれからでも いい。掲示板で 遠征を たのむか、自分で 行く',done:()=>nCleared()>=1,
    start:['地図の 遺跡には、まだ 種が ねむって いるんだね。','どこから 行くかは、おまえさんたちが 決めな。'],
    end:['村じゅう 大さわぎだよ。']},
  {id:'ruinsAll',t:'地図の 遺跡の ボスを ぜんぶ 止めよう',how:'のこりの 遺跡も、好きな 順で',done:()=>nCleared()>=3,
    // 3つの 遺跡の 記録に 同じ 名前 → 地図の まん中の 印が わかる（終章。IMPROVE.md 17章）
    end:()=>{G.info=G.info||{};G.info.v0=1;save();const H=G.hero.name;return [[H,'3つの 遺跡の 記録に、どれも 同じ 名前が あった。'],[H,'地図の まん中の 大きな 印……「種の 保存庫」。']];}},
  {id:'seeds5',t:'保存庫へ 自分で とった 種を とどけよう',how:'作物を「種用に のこす」→「種を とる」。下の「遺跡」の 種の 保存庫で とどける',done:()=>!!G.vaultOpen,
    start:['むかしから、だいじな ものは 自分の 手で とどけろって 言うよ。']},
  {id:'vault',t:'記録庫を 守る 機械を 止めよう',how:'下の「遺跡」か、掲示板の 遠征で 種の 保存庫へ',done:()=>!!(G.ruins&&G.ruins.v0),after:()=>endingScene()},
];
// 古い セーブ（目標の 並びが ちがう）の 番号を 読みかえる
function migrateQuests(){
  if(!G||G.qi==null||(G.qv||0)>=2)return;
  const OLD=['plant','r0','expand','radish','harvest','r1','exped','r2'],id=OLD[G.qi]||'r2';
  const map={r0:'scout',harvest:'feast',exped:'r2'};let ni=QUESTS.findIndex(q=>q.id===(map[id]||id));if(ni<0)ni=QUESTS.length-1;
  G.qi=ni;G.qv=2;if(G.ruins&&G.ruins.r0)G.exOK=1;
}
const curQ=()=>QUESTS[G.qi||0]||{id:'',t:'',done:()=>false};
let qBusy=false;
// 目標の あとの 場面（エンディングなど）。おわるまで G.qAfter に しるしを のこし、とちゅうで 閉じたら つぎに ひらいた とき はじめから 見せる
// （前は 目標だけ 先に 進み、場面の あとの 処理が ぬけた。裏の 3つの 村が 地図に 出ず 進めなく なった。2026-12-30）
function runAfter(Q){qBusy=true;return Promise.resolve(Q.after&&Q.after()).catch(()=>{}).then(()=>{delete G.qAfter;infoFix();save();qBusy=false;refresh();questCheck();});}
// 目標の すすみから 見て ひらいて いる はずの 場所を ひらく（前の 版で とちゅうで 閉じた セーブも なおる）
function infoFix(){if(!G||G.qi==null||!G.intro)return;const at=id=>{const i=QUESTS.findIndex(q=>q.id===id);return i>=0&&G.qi>i;};
  const I=G.info=G.info||{};if(at('ruinsAll'))I.k0=I.t0=1;if(at('guard'))I.v0=1;
  if(at('vault')&&G.qAfter!=='vault'){I.u1=I.u2=I.u3=1;G.cleared=G.cleared||G.day;}if(at('ura2'))I.u4=1;}
function questCheck(){
  // オババは 畑に いる とき だけ 話す（読みこんだ 直後の タイトル画面や、村・遺跡の 上に 出さない）
  if(!G||G.qi==null||qBusy||!G.intro||!document.body.classList.contains('farm')||document.getElementById('title')||document.getElementById('story')||document.querySelector('.hvs'))return;
  const Q=curQ();if(!Q.id){questBar();return;}
  // シートや カードの 上では 話さない・場面を はじめない（朝の 知らせの 上に オババが 出たり、
  // 遠征隊の 話を 聞く 前に エンディングが はじまったり しない ように。2026-12-17 持ち主「表クリアから 裏の 接続が スムーズじゃない」）
  if(document.querySelector('.modalbg,.getc')||(typeof repBusy!=='undefined'&&repBusy)){questBar();return;}
  if(Q.after&&Q.done()&&(G.reports||[]).some(r=>!r.read&&r.end==='boss')){questBar('📜 仲間の 話を 聞こう');return;}
  // ready：はじめる 日を おくらせる（前の 目標と 同じ 日に 大きな 出来事を かさねない）。start が 関数なら 場面を 見せる
  if(!G.qStarted){if(Q.ready&&!Q.ready()){questBar();return;}G.qStarted=1;save();questBar();layout();
    if(typeof Q.start==='function'){qBusy=true;Promise.resolve(Q.start()).then(()=>{qBusy=false;refresh();questCheck();});return;}
    if(Q.start)obabaSay(Q.start);return;}
  if(Q.done()){qBusy=true;
    G.qi++;G.qStarted=0;G.qEndDay=G.day;if(Q.after)G.qAfter=Q.id;save();layout();refresh();
    sfx('fanfare');(Q.end?obabaSay(typeof Q.end==='function'?Q.end():Q.end):Promise.resolve()).then(()=>runAfter(Q));}
  questBar();
}
// 目標の 帯を 押すと、目標と やり方を「ヒント」で 出す（オババに しくみの 説明を させない）
function questBar(alt){
  let el=document.getElementById('qbar');if(!el){el=document.createElement('button');el.id='qbar';document.getElementById('stage').appendChild(el);el.onclick=()=>{sfx('tap');if(el.dataset.alt){const un=(G.reports||[]).findIndex(r=>!r.read);if(un>=0&&typeof openReport==='function'){openReport(un,0);return;}}const Q=curQ();if(!Q.id)return;obabaSay([['ヒント',Q.t+(Q.how?'<br><small>'+Q.how+'</small>':'')]].concat(Q.start?[Q.start[Q.start.length-1]]:[]));};}
  if(G.qi==null||!G.intro||!curQ().id){el.style.display='none';return;}
  el.style.display='';el.innerHTML=alt||('目標　'+curQ().t);el.dataset.alt=alt?'1':'';
}
// 草はらを 畑に する（目標「畑を ひろげよう」の とき）
function tillPlot(i){
  if(i!==plotN())return say('となりの 草はらから 順に たがやそう。');
  G.plotN=plotN()+1;const p=G.plots[i];p.weeds=0;p.m=50;sfx('dig');fx.bits(i,'#8a6a42');fx.bits(i,'#6aa83a');say('草はらを たがやして、畑に した。');save();layout();refresh();questCheck();layout();
}
// ---- 仲間が 加わる 場面（最初の 目標の あと。遺跡の 話を 聞いた 2匹が 手伝いに 来る）----
// ドンタは せっかちで 走って くる、モグは しんちょうで あとから 歩いて くる
function joinScene(){return new Promise(res=>{
  const D=vilOf('donta'),M=vilOf('mogu');if(!D||!M){res();return;}
  const P1=G.hero.name;
  const A={hero:{x:70,y:122,s:()=>sprite(A.hero.pose||{},'front')},d:{x:260,y:124,s:()=>wombatSprite(D.look,'front',A.d.pose||{})},m:{x:280,y:124,s:()=>wombatSprite(M.look,'front',A.m.pose||{})}};
  const ST={dust:[],jump:0,join:0};
  const S=[
    {who:'',t:'畑の 土を ならしていると、\nだれかが 走って きた。',f:()=>{A.d.tx=114;A.d.fast=1;}},
    {who:D.name,t:'ねえ、きのう 光ってたの、\n'+P1+'だよね！',f:()=>{A.d.pose={eye:'happy'};}},
    {who:D.name,t:'とびらの 下、ぼくが 見てくる！\nいま すぐ 行って くる！'},
    {who:M.name,t:'まって、'+D.name+'。ひとりは あぶないよ。\nわたしも 行く。',f:()=>{A.m.tx=156;A.d.pose={};}},
    {who:M.name,t:P1+'は 畑を 見てて。\nその 芽、まだ 小さいから。'},
    {who:P1,t:'うん。\n気を つけてね。',f:()=>{A.hero.pose={eye:'happy'};}},
    {who:'',t:'',join:1},
  ];
  let i=0;
  const el=document.createElement('div');el.id='story';
  el.innerHTML='<canvas id="stCv" width="224" height="150"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const draw=()=>{if(!document.body.contains(el))return;const now=performance.now();
    for(let y=0;y<62;y++){x.fillStyle=mix('#9fd4f0','#e8f4f8',y/62);x.fillRect(0,y,224,1);}
    for(let X=0;X<224;X++){const h=54+Math.round(Math.sin(X*.04+1)*5);R(X,h,1,10,'#8aac6a');}
    R(0,62,224,88,'#7cb256');for(let k=0;k<60;k++)R((k*53)%224,64+(k*29)%84,1,1,'#94c86a');
    for(const [tx,s2] of [[200,1.1],[14,.9]]){R(tx,28,2,36*s2,'#e8e0d0');x.fillStyle='#6f9a6a';x.beginPath();x.ellipse(tx+1,26,12*s2,8*s2,0,0,7);x.fill();}
    // 畑（1つ）と 芽
    R(20,96,40,22,'#7a5232');for(let k=0;k<3;k++)R(22,99+k*7,36,2,'#5e3e24');for(let k=0;k<3;k++){R(28+k*12,92,1,5,'#3a7a2a');R(26+k*12,91,5,2,'#5aa83a');}
    // とびら
    R(164,100,30,9,'#6a7480');R(164,100,30,2,'#9aa4b0');R(177,102,4,6,'#3a4048');
    for(const id of Object.keys(A).sort((p,q)=>A[p].y-A[q].y)){const a=A[id];
      if(a.tx!=null){const sp=G.reduce?99:a.fast?3.2:1.1,d=a.tx-a.x;a.x+=Math.sign(d)*Math.min(Math.abs(d),sp);
        if(a.fast&&!G.reduce&&Math.random()<.5)ST.dust.push({x:a.x+8,y:a.y-2,t:now});if(Math.abs(d)<.5)a.tx=null;}
      if(a.hide)continue;if(ST.leave&&id!=='hero'&&a.tx==null&&a.x>=170){a.hide=1;ST.dust.push({x:a.x-2,y:a.y-4,t:now},{x:a.x+3,y:a.y-6,t:now});sfx('step');continue;}
      const s=a.s(),walking=a.tx!=null,bob=walking&&!G.reduce?Math.abs(Math.sin(now/(a.fast?60:110)))*2:0;
      const jump=ST.jump&&!G.reduce?Math.abs(Math.sin((now-ST.jump)/140+(id==='d'?0:id==='m'?1:2)))*7*Math.max(0,1-(now-ST.jump)/1800):0;
      x.drawImage(s,Math.round(a.x-s.width/2),Math.round(a.y-s.height-bob-jump));}
    ST.dust=ST.dust.filter(p=>now-p.t<500);for(const p of ST.dust){const k=(now-p.t)/500;x.globalAlpha=1-k;R(p.x+k*6,p.y-k*5,2,2,'#e8dcc0');x.globalAlpha=1;}
    if(ST.join){const k=Math.min(1,(now-ST.join)/500);
      for(let n=0;n<16;n++){const ang=n/16*Math.PI*2+(now-ST.join)/700,r=30+k*40;R(112+Math.cos(ang)*r,88+Math.sin(ang)*r*.5,2,2,n%2?'#fff6a0':'#a8ffb8');}
      x.globalAlpha=k;R(0,8,224,26,'rgba(20,12,4,.72)');x.fillStyle='#ffe060';x.font='bold 13px sans-serif';x.textAlign='center';
      x.fillText(D.name+'と '+M.name+'が 仲間に なった',112,26);x.textAlign='left';x.globalAlpha=1;}
    requestAnimationFrame(draw);};
  const btns=el.querySelector('#stBtns');
  let fin=false;
  const finish=()=>{if(fin)return;fin=true; // 2回 押しても 1回だけ（遠征が ふたつ 出ない ように）
    G.pids=['donta','mogu'];G.flags=G.flags||{};G.flags.joined=1;
    if(!D.slots.length)D.slots=['guard','thunder'];if(!M.slots.length)M.slots=['heal','guard'];
    fullHeal(D);fullHeal(M);sendEx('r0',['donta','mogu'],[]);G.flags.scouted=1;G.flags.fedSince=0;save();el.classList.add('out');setTimeout(()=>{el.remove();refresh();res();},500);};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who;el.querySelector('#stTxt').textContent=s.t;btns.innerHTML='';
    el.querySelector('#stBox').style.visibility=s.t?'':'hidden';if(s.f)s.f();
    if(s.join){ST.join=ST.jump=performance.now();A.hero.pose=A.d.pose=A.m.pose={eye:'happy'};sfx('fanfare');
      // 2匹は そのまま とびらへ。主人公は 畑に のこる（遺跡は まかせる。IMPROVE.md 12章）
      setTimeout(()=>{ST.join=0;ST.leave=1;A.hero.pose={};A.d.tx=178;A.m.tx=182;A.d.fast=0;A.d.pose=A.m.pose={};},1700);
      setTimeout(()=>{el.querySelector('#stBox').style.visibility='';el.querySelector('#stWho').textContent='';
        el.querySelector('#stTxt').textContent='2匹は とびらの 下へ おりて いった。';
        const b=document.createElement('button');b.className='go';b.textContent='つぎへ';b.onclick=()=>{sfx('tap');finish();};btns.appendChild(b);},G.reduce?1900:4200);return;}
    const b=document.createElement('button');b.className='go';b.textContent='つぎへ';b.onclick=()=>{sfx('tap');i++;show();};btns.appendChild(b);};
  show();requestAnimationFrame(draw);});}
