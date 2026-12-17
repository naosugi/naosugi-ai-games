// ---- 作物ごとの できごと（2026-12-18 持ち主「農作物ごとの イベントを 作りたい。このゲームの 主題は そこ」「全部」「出来栄えも 見せる」）----
// 作物ごとに 2つ：育つ 途中の 見せ場（その 作物で 本当に おきる こと。いくつかは えらぶと できばえが かわる）と、はじめての 収穫（好きな 村人が 主役）
// どれも 1回だけ。文は 1回 2行まで。だれが 何を 知って いるかを 守る（オババは 言いつたえと 暮らしの 知恵だけ）
// 現実の 話（調べて たしかめた もの。数字は めやす）：
//  ジャガイモの 花の あとの 緑の 実は 食べない（芋の 芽や 緑の 皮と 同じ 毒）／ナスは 夏の おわりに 枝を 切りもどすと、秋に また よい 実（秋ナス）
//  シシトウは 暑さや 水ぎれで 辛い 実が まじる（farm.js の p.stress）／エダマメは とってから 時間が たつと 甘みが へる。すぐ ゆでる
//  サツマイモ・カボチャは とって しばらく 寝かせると 甘く なる／トウモロコシは ひげ 1本が つぶ 1つ。花粉が かからないと つぶが ぬける
//  ラッカセイは 花の あと 茎が 土に もぐって サヤが できる（落花生）。もぐりやすい ように 土を 寄せる／イチゴは ランナーの 先に 子株が できる
//  エンドウは つるの ひげで 支えに まきつく／キュウリは 1日で ぐんと 大きく なる／スイカを たたいて 音で 見る のは むかしからの 見わけかた（たしかとは かぎらない）
const RK=['C','B','A','S'],rkUp=r=>RK[Math.min(3,RK.indexOf(r)+1)]||r,rkDn=r=>RK[Math.max(0,RK.indexOf(r)-1)]||r;
const FAV={corn:'donta',potato:'mogu',strawberry:'pipi',edamame:'kurumi',pumpkin:'gabu',tomato:'nono'};
const cevSeen=k=>!!(G.cev&&G.cev[k]);
const cevMark=k=>{G.cev=G.cev||{};G.cev[k]=G.day;save();};
const lastLot=k=>{const L=G.lots.filter(l=>l.c===k).sort((a,b)=>b.d-a.d);return L[0];};
const qUp=(p,v)=>{p.q=Math.min(100,(p.q||0)+v);};
const H_=()=>G.hero.name;
const favOf=k=>FAV[k]&&vilOf(FAV[k])?FAV[k]:null;
// 場面の 登場人物：主人公・オババ・好きな 村人
const castOf=k=>{const f=favOf(k);return [{k:'hero',x:54},{k:'obaba',x:96}].concat(f?[{k:f,x:172}]:[]);};
// 育つ 途中の 見せ場：cond（畑 p）で はじまる。ch：えらぶ（結果の 文を かえす）
const CEV_MID={
  radish:{cond:p=>actions(p).some(a=>a.k==='dig'&&a.hint),fx:'radish',S:p=>[
    [H_(),'ふくろの 書きつけ どおり、\nほんとうに すぐ 大きく なった！'],
    ['オババ','はつか（20日）……\n書いた ものの 言う ことも、あたるんだね。'],
    ['','とりおくれると、根の 中に すきまが できる（す が 入る）。\nとりどきを のがさない ように。']]},
  potato:{cond:p=>p.age>=8&&!p.frost,fx:'berry',S:p=>[
    ['','ジャガイモの 花の あとに、\nミニトマトのような 緑の 実が なった。'],
    ['オババ','あの 草の 実だね。それは 食べちゃ だめだよ。\nむかし、うなされた 子が いたからね。'],
    [H_(),'芋の 芽や 緑の 皮と 同じだ。\nだいじなのは、土の 中の 芋の ほうだね。']]},
  tomato:{cond:p=>(p.cracked||0)>0,fx:'crack',S:p=>[
    ['','雨の あと、赤い 実に ひびが 入った。'],
    [vName('nono')||H_(),'かわいた あとに 雨を すうと、\n実が いっぺんに ふくらんで 割れるんだ。'],
    ['','あしたが 雨なら、赤い 実は\n先に とって おこう。']]},
  eggplant:{cond:p=>season()===1&&dayIn()>=8&&p.age>=12&&!p.frost,fx:'cut',S:p=>[
    ['','夏の おわり。ナスの 株が つかれて、\n実が 小さく かたく なって きた。'],
    [H_(),'枝を 半分くらいに 切りもどすと、\n秋に また いい 実が なるらしい。']],
    ch:[{l:'✂ 切りもどす',f:p=>{p.age=Math.max(HARV.eggplant-1,p.age-8);p.r=0;qUp(p,8);return [['','枝を 切りもどした。しばらく 実は 休み。\n秋に 若い 枝から、つやの ある 実が なる。'],['','（このあとの ナスの できばえが 上がる）']];}},
        {l:'そのまま',f:p=>[['','そのまま とりつづける。\n株は つかれた まま。']]}]},
  melon:{cond:p=>actions(p).some(a=>a.k==='dig'&&a.hint),fx:'tap',S:p=>[
    [H_(),'たたいて みよう。\n……ポン、ポン。'],
    ['オババ','すんだ 音が したら 食べごろ、と\nむかしから 言うね。たしかとは かぎらないけど。'],
    [H_(),'授粉した 日から 数えても、\nちょうど とりどきだ。']]},
  cucumber:{cond:p=>(p.stale||0)>=1&&p.r>0,fx:'giant',S:p=>[
    ['','きのう とりわすれた キュウリが、\n1日で こんなに 大きく なった！'],
    [H_(),'大きく しすぎると、株が つかれて\nつぎの 実が 育ちにくく なるんだ。']],
    ch:[{l:'🧺 すぐ とる',f:p=>[['','大きい 実を とった。\nつぎの 実に 力が まわる。']]},
        {l:'もっと 大きく して みる',f:p=>{p.hit=(p.hit||0)+8;addBasket('cucumber',1,'C');return [['','おばけキュウリが できた（できばえ C）。\n株は すこし つかれた。'],['','（つぎの 収穫の できばえが 下がる）']];}}]},
  corn:{cond:p=>p.age>=HARV.corn-4&&p.age<HARV.corn,fx:'silk',S:p=>[
    ['','トウモロコシの 先から、\nひげが たくさん 出て きた。'],
    [vName('donta')||H_(),'この ひげ 1本が、\nつぶ 1つに なるんだって！'],
    [H_(),'てっぺんの 花の 粉が ひげに かからないと、\nつぶが ぬけて しまう。']],
    ch:[{l:'🌾 株を ゆすって 花粉を おとす',f:p=>{qUp(p,6);return [['','株を そっと ゆすった。花粉が ひげに ふりかかる。'],['','（つぶが そろって、できばえが 上がる）']];}},
        {l:'風に まかせる',f:p=>[['','風に まかせる。']]}]},
  strawberry:{cond:p=>(p.runners||0)>0,fx:'runner',S:p=>[
    ['','イチゴの 株から、ほそい つるが のびた。\n先に 小さな 株が できて いる。'],
    [vName('pipi')||H_(),'これ、イチゴの 赤ちゃん？\n育てたら 株が ふえるね。'],
    [H_(),'でも いまは 実を 育てる とき。\nのばすと 実に 栄養が いかない。']],
    ch:[{l:'✂ 根元で 切る',f:p=>{p.runners=0;qUp(p,4);return [['','ランナーを 切った。栄養が 実に まわる。'],['','（ことしの イチゴの できばえが 上がる）']];}},
        {l:'子株を 育てる',f:p=>{G.straw2=1;p.q-=4;return [['','子株を 土に ふせて 根を はらせた。\nつぎに 植える イチゴは、元気な 子株から。'],['','（ことしの 実は すこし 小さく、つぎの イチゴの できばえが 上がる）']];}}]},
  pea:{cond:p=>p.age>=3&&!p.dead,fx:'tendril',S:p=>[
    ['','エンドウの つるの 先に、\nくるくるの ひげが のびた。'],
    [H_(),'ひげが つかまる ものを さがしてる。\n支えが あると、上へ のびられるんだ。']],
    ch:[{l:'🌿 枝を 立てて 支えに する',f:p=>{qUp(p,6);return [['','かれ枝を 立てた。ひげが すぐに まきついた。'],['','（風で たおれにくく、できばえが 上がる）']];}},
        {l:'そのまま',f:p=>[['','地面を はって のびて いく。']]}]},
  peanut:{cond:p=>p.age>=8&&!p.frost,fx:'peg',S:p=>[
    ['','黄色い 花が しぼむと、\n茎が 下へ のびて 土に もぐって いく。'],
    [H_(),'土の 中で、サヤが できるんだ。\n「花が 落ちて 生まれる」から、落花生。']],
    ch:[{l:'⛏ 根もとに 土を 寄せる',f:p=>{qUp(p,6);return [['','根もとの 土を やわらかく 寄せた。\n茎が もぐりやすく なった。'],['','（サヤが よく できて、できばえが 上がる）']];}},
        {l:'そのまま',f:p=>[['','そのまま 見まもる。']]}]},
};
// はじめての 収穫（その 作物を 好きな 村人が いれば 主役）
const CEV_FIRST={
  radish:()=>[['',H_()+'たちが はじめて 育てた 赤い 根。'],['オババ','ぴりっと して、からだが 目を さますね。']],
  potato:()=>[['','モグと いっしょに 芋ほり。\n土の 中から、ころころ 出て くる！'],[vName('mogu')||H_(),'ほくほくだ……。\nこれが 毎年 とれるなんて。']],
  tomato:()=>[['','真っ赤な ミニトマトが ならんだ。'],[vName('nono')||H_(),'ひとつ……もう ひとつだけ……。\nとまらない！']],
  eggplant:()=>[['','つやつやの むらさきの 実。'],['オババ','焼くと とろっと するね。\n水を たっぷり のんで 育つ 実だ。']],
  melon:()=>[['','スイカを わった！ 赤くて、あまい におい。'],[vName('pipi')||H_(),'種を とばしっこ しよう！']],
  cucumber:()=>[['','とれたての キュウリを かじった。'],[H_(),'ぱりっ！ 水みたいに みずみずしい。']],
  shishito:()=>[['','焼いた シシトウを、みんなで 食べた。'],['','たまに、辛い 実が まじって いる。\n暑さや 水ぎれが つづくと、辛く なりやすい。']],
  edamame:()=>[['','サヤが ぷっくりの エダマメ。'],[vName('kurumi')||H_(),'とったら すぐ ゆでるのが いいって、\n記録に あったよ。']],
  satsuma:()=>[['','つるを たぐると、赤むらさきの 芋が\nいくつも 出て きた！'],[H_(),'掘って すぐより、しばらく 寝かせると\n甘く なるらしい。']],
  pumpkin:()=>[['','大きな カボチャが とれた。'],[vName('gabu')||H_(),'いま すぐ 食べたい！\n……でも 寝かせると 甘く なるんだって？']],
  corn:()=>[['','皮を むくと、つぶが ぎっしり。'],[vName('donta')||H_(),'あまい！ ひげ 1本ずつが、\nこの つぶに なったんだね。']],
  strawberry:()=>[['','赤い イチゴを ひとつぶ。'],[vName('pipi')||H_(),'あまい……。\nわたし、これ ずっと 育てたい！']],
  pea:()=>[['','冬を こした エンドウに、サヤが なった。'],[H_(),'寒い あいだも、ちゃんと\n根を のばして いたんだね。']],
  peanut:()=>[['','土の 中から、サヤが ぞろぞろ。'],[H_(),'花が 土に もぐって できた 実……\nほんとうに あった！']],
};
// 収穫の あとで えらぶ（その とき とれた 分の できばえが かわる）
const CEV_AFTER={
  edamame:[{l:'🔥 すぐ ゆでる',f:L=>{const r0=L.r;L.r=rkUp(L.r);return [['','すぐ ゆでた。甘くて、豆の 味が こい。'],['','（できばえ '+r0+' → '+L.r+'）']];}},
           {l:'あとで',f:L=>{const r0=L.r;L.r=rkDn(L.r);return [['','あとで ゆでたら、甘みが ぬけて いた。'],['','（できばえ '+r0+' → '+L.r+'）']];}}],
  satsuma:[{l:'🍂 寝かせる',f:L=>{L.cure=G.day+2;return [['','風の とおる 日かげに ならべた。\n2日ほど 寝かせて おこう（めやす）。'],['','（寝かせた あと、できばえが 1つ 上がる）']];}},
           {l:'🔥 すぐ 焼き芋',f:L=>[['','落ち葉の 火で 焼き芋に した。\nほくほくで おいしい。']]}],
  pumpkin:[{l:'🍂 寝かせる',f:L=>{L.cure=G.day+3;return [['','日かげの 台に ならべた。\n3日ほど 寝かせて おこう（めやす）。'],['','（寝かせた あと、できばえが 1つ 上がる）']];}},
           {l:'🍽 すぐ 食べる',f:L=>[['',(vName('gabu')||'みんな')+'が、さっそく ほおばった。']]}],
};

// 絵：畑の 近く（作物の アップ）
function cropPic(x,s,t){const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const rm=G.reduce,k=s.k,fx=s.fx,sp=(()=>{try{return produceSprite(k,'S',24);}catch(e){return null;}})();
  const g=x.createLinearGradient(0,0,0,70);g.addColorStop(0,'#8cc8ec');g.addColorStop(1,'#e4f2f8');x.fillStyle=g;x.fillRect(0,0,224,70);
  R(0,62,224,10,'#7cb256');R(0,72,224,78,'#6a4a2a');for(let n=0;n<60;n++)R((n*53)%224,76+(n*29)%70,2,1,'#5a3a1e');R(0,72,224,2,'#8a6a42');
  // うね：作物が 立つ 土の もりあがり
  E(112,76,104,8,'#7a5432');R(8,72,208,6,'#7a5432');for(let n=0;n<24;n++)R(12+n*8.5,73+(n%3),3,1,'#8a6a42');
  const leaf=(cx,cy,r)=>{E(cx,cy,r,r*.6,'#3e8a2a');E(cx-1,cy-1,r*.6,r*.35,'#6ac04a');R(cx-r*.5,cy,r,1,'#2e6a1e');};
  const stem=(cx,top)=>{R(cx,top,2,74-top,'#3a8a2a');leaf(cx-6,Math.round((top+74)/2)+6,6);leaf(cx+7,Math.round((top+74)/2)+2,6);};
  const big=(a,b,sc)=>{if(sp)x.drawImage(sp,0,0,24,24,Math.round(a-12*sc),Math.round(b-12*sc),Math.round(24*sc),Math.round(24*sc));};
  if(fx==='radish'){for(let j=0;j<3;j++){const cx=60+j*50;leaf(cx-6,58,8);leaf(cx+6,56,8);E(cx,80,9,9,'#d8304a');R(cx-1,88,2,8,'#f0e0e0');}
    E(186,102,14,14,'#d8304a');E(186,102,11,11,'#f8f0f0');if(s.ln!==0){R(182,98,2,6,'#e8d8d0');R(188,100,2,4,'#e8d8d0');}}
  else if(fx==='berry'){for(let j=0;j<3;j++){const cx=56+j*56;stem(cx,30);leaf(cx-8,44,9);leaf(cx+8,38,9);leaf(cx,30,8);E(cx+4,24,3,3,'#f4f0f8');E(cx+9,26,2.5,2.5,'#d8c8f0');
      E(cx-6,52,4,4,'#7ab040');E(cx-11,55,3.5,3.5,'#8ac050');E(cx-6,52,1.2,1.2,'#c8e8a0');}
    for(let j=0;j<4;j++)E(40+j*48,98+(j%2)*10,9,7,'#c8a060');}
  else if(fx==='crack'){for(let j=0;j<3;j++){const cx=56+j*56;stem(cx,20);leaf(cx-8,34,9);leaf(cx+8,30,9);E(cx,50,9,9,'#e83a2a');E(cx-3,47,2,2,'#ff9a8a');R(cx-1,43,1,12,'#ffe0c0');R(cx,48,3,1,'#ffe0c0');}
    if(!rm)for(let n=0;n<16;n++)R((n*37)%224,((n*53+t*120)%70),1,4,'rgba(210,225,255,.7)');}
  else if(fx==='cut'){for(let j=0;j<3;j++){const cx=56+j*56,cut=s.ln===1;stem(cx,cut?44:16);if(!cut){leaf(cx-9,26,10);leaf(cx+9,22,10);E(cx+8,40,4,8,'#5a2a6a');}else{leaf(cx-5,46,5);E(cx,43,2,2,'#7a5a3a');}}
    if(s.ln!==1){const sx=150+(rm?0:Math.sin(t*4)*3);R(sx,30,14,3,'#a8b0b8');R(sx+10,26,3,10,'#d8303a');}}
  else if(fx==='tap'){E(112,90,44,30,'#2a7a3a');for(let n=0;n<6;n++)R(76+n*14,62,3,56,'#1a4a22');if(!rm){const a=(t*1.5)%1;x.globalAlpha=1-a;x.strokeStyle='#fff8c0';x.lineWidth=2;x.beginPath();x.arc(150,70,10+a*30,-.8,.8);x.stroke();x.globalAlpha=1;}
    E(150,66,6,5,'#c89a70');}
  else if(fx==='giant'){stem(40,20);leaf(32,30,10);leaf(50,26,10);x.save();x.translate(112,88);x.rotate(-.15);E(0,0,58,12,'#3a8a3a');E(-6,-3,50,5,'#5aaa4a');for(let n=0;n<10;n++)R(-48+n*10,-2+(n%2)*3,2,2,'#d8f0c0');x.restore();
    big(186,100,1);}
  else if(fx==='silk'){for(let j=0;j<3;j++){const cx=56+j*56;R(cx,4,3,70,'#4a9a32');leaf(cx-10,44,12);leaf(cx+10,34,12);R(cx-4,2,10,3,'#e8d070');
      E(cx+6,40,5,12,'#8ac050');for(let n=0;n<7;n++){const sw=rm?0:Math.sin(t*2+n)*2;R(cx+5+n-3+sw,24+(n%3),1,8,'#e8c070');}
      if(!rm&&s.ln===1)for(let n=0;n<6;n++)R(cx-2+((n*7+t*20)%14),6+((n*5+t*30)%30),1,1,'#fff0a0');}}
  else if(fx==='runner'){for(let j=0;j<2;j++){const cx=60+j*70;leaf(cx-6,58,9);leaf(cx+6,56,9);E(cx+2,66,4,5,'#e83a3a');}
    x.strokeStyle='#8a3a2a';x.lineWidth=1.5;x.beginPath();x.moveTo(136,66);x.quadraticCurveTo(160,50,186,68);x.stroke();leaf(186,64,5);leaf(190,62,4);}
  else if(fx==='tendril'){for(let j=0;j<3;j++){const cx=56+j*56;stem(cx,30);leaf(cx-7,46,7);leaf(cx+7,40,7);E(cx+3,34,3,2.5,'#f4f4fa');
      x.strokeStyle='#6ac04a';x.lineWidth=1;x.beginPath();for(let a=0;a<12;a+=.5)x.lineTo(cx+8+Math.cos(a)*(3-a*.2),26-a*1.2+Math.sin(a)*2);x.stroke();}
    if(s.ln===1)for(let j=0;j<3;j++)R(56+j*56+12,6,2,68,'#8a6a42');}
  else if(fx==='peg'){for(let j=0;j<3;j++){const cx=56+j*56;leaf(cx-8,54,9);leaf(cx+8,52,9);E(cx+2,46,3,3,'#f8d030');
      for(let n=0;n<3;n++){const px=cx-8+n*8,d=rm?14:Math.min(18,6+((t*6+n*5)%14));R(px,62,1,d,'#c8d8a0');}}
    for(let j=0;j<5;j++)E(36+j*38,112,6,4,'#d8c098');}
  else{for(let j=0;j<3;j++){const cx=56+j*56;stem(cx,30);leaf(cx-8,44,9);leaf(cx+8,40,9);big(cx,60,1);}}
  if(s.rank){const c={S:'#f2b800',A:'#f06a28',B:'#3a9a5a',C:'#7a8aa0'}[s.rank]||'#888';E(196,24,14,14,'#fff');E(196,24,12,12,c);x.font='bold 14px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.fillText(s.rank,196,29);x.textAlign='left';}
}

// 場面：作物の アップ と 登場人物。ch が ある 行で えらぶ
function cropScene(k,fx,lines,o){o=o||{};const C=castOf(k);
  const S=lines.map(([w,t],j)=>({p:'crop',k,fx,ln:o.ln?o.ln(j):undefined,rank:o.rank,who:w,t,c:C}));
  if(o.ch)S[S.length-1].ch=o.ch.map(c=>({l:c.l,f:()=>c.f().map(([w,t])=>({p:'crop',k,fx,ln:1,rank:o.rankAfter?o.rankAfter():o.rank,who:w,t,c:C}))}));
  return scene3(S,{end:'畑へ もどる'});}


// 場面：作物の アップ と 登場人物。ch：さいごの 行で えらぶ
function cropScene(k,fx,lines,o){o=o||{};const C=castOf(k);
  const S=lines.map(([w,t])=>({p:'crop',k,fx,rank:o.rank,who:w,t,c:C}));
  if(o.ch)S[S.length-1].ch=o.ch.map(c=>({l:c.l,f:()=>c.f().map(([w,t])=>({p:'crop',k,fx,ln:1,rank:o.rankAfter?o.rankAfter():o.rank,who:w,t,c:C}))}));
  return scene3(S,{end:'畑へ もどる'});}
// 育つ 途中：自分の 畑で 条件に あう 株が あれば、その 作物の 見せ場を 1回
function cevMidDue(){for(let i=0;i<plotN();i++){const p=G.plots[i];if(!p||!p.crop||p.dead)continue;const D=CEV_MID[p.crop];
    if(D&&!cevSeen(p.crop+'_m')&&D.cond(p))return {p,k:p.crop,D};}return null;}
function cevMidScene(o){const {p,k,D}=o;cevMark(k+'_m');
  return cropScene(k,D.fx,D.S(p),{ch:D.ch?D.ch.map(c=>({l:c.l,f:()=>{const r=c.f(p);save();refresh();return r;}})):null});}
// はじめての 収穫：かごに 入った その 作物の できばえを 札に 出す
function cevFirstDue(){const h=G.harv||{};return Object.keys(CEV_FIRST).find(k=>h[k]&&h[k].n>0&&!cevSeen(k+'_h'));}
function cevFirstScene(k){cevMark(k+'_h');const L=lastLot(k),A=CEV_AFTER[k];
  return cropScene(k,k==='potato'?'':'',CEV_FIRST[k](),{rank:L?L.r:null,rankAfter:()=>L?L.r:null,
    ch:A&&L?A.map(c=>({l:c.l,f:()=>{const r=c.f(L);save();refresh();return r;}})):null});}
// 寝かせた 芋・カボチャ：日が たつと できばえが 1つ 上がる
{const _ed=endDay;endDay=function(){const ev=_ed.apply(this,arguments);try{for(const L of G.lots||[])if(L.cure&&G.day>=L.cure){const r0=L.r;L.r=rkUp(L.r);delete L.cure;
  const m='寝かせて いた '+CROPS[L.c].name+'が 甘く なった（できばえ '+r0+' → '+L.r+'）';if(Array.isArray(ev))ev.push(m);}}catch(e){}return ev;};}
// 子株から 育てた イチゴは 元気（つぎの 1回）
{const _pl=plant;plant=function(p,k){const r=_pl.apply(this,arguments);if(k==='strawberry'&&G.straw2&&p.crop==='strawberry'){p.q=Math.min(100,(p.q||0)+6);G.straw2=0;}return r;};}
// 畑に いる とき：まだ 見て いない 作物の 場面を 1つ
{const _qc=questCheck;questCheck=function(){
  if(G&&G.intro&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.querySelector('.getc,.obb,.modalbg,.hvs')&&!qBusy&&!(typeof repBusy!=='undefined'&&repBusy)&&!harvestQ.length&&!cutOpen){
    const k=cevFirstDue();if(k){qBusy=true;cevFirstScene(k).then(()=>{qBusy=false;refresh();questCheck();});return;}
    const m=cevMidDue();if(m){qBusy=true;cevMidScene(m).then(()=>{qBusy=false;refresh();questCheck();});return;}}
  return _qc();};}
// 古い セーブ：もう とった ことの ある 作物の「はじめての 収穫」は 見た ことに する
{const _m=migrateQuests;migrateQuests=function(){_m();if(!G)return;if(!G.cev){G.cev={};const h=G.harv||{};for(const k of Object.keys(h))if(h[k]&&h[k].n>0)G.cev[k+'_h']=G.day||1;}};}
