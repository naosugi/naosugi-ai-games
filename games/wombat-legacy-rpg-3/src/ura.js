// ---- 2章「畑を 守る」と 裏「ほかの 村々で 畑を 興す」（IMPROVE.md 18章。2026-12-15）----
// 2章：地図の 3つの 遺跡の あと。北の 気象観測所と 農機具の 倉庫。夏の 暑さと 鳥から 畑を 守る。
//   資料：農林水産省「夏の 高温対策」（トマトの 落花・着果不良、遮光資材と かん水）、
//         農林水産省「野生鳥獣被害防止マニュアル 鳥類編」（防鳥網で 鳥と 作物を へだてるのが いちばん たしか）、
//         長崎県「カラス対策の手引き」（スイカ・トウモロコシ・イチゴの 食害）
// 裏：エンディングの あと。種と 育て方を、ほかの 村へ わける。村ごとの ボスは スキルと 装備を 合わせないと 勝ちにくい。

// ---- 遺跡 ----
Object.assign(RUINS,{
  k0:{bgm:'dungeon3',n:'北の 気象観測所',star:3,ch:2,days:2,floors:[5,6,6],sz:[4,4],ts:6,col:['#4a5a6a','#7a8a9a','#c8d8e8'],
    boss:{n:'風見ロボット',kind:'wind',f:8,size:'mid',weak:['ice'],
      moves:[{n:'つむじ風',k:'all',pow:.5,w:3},{n:'かみなり雲',k:'magicAll',pow:.6,w:2},{n:'風見の うで',k:'atk',pow:1.1,w:3}],
      hello:'「…キショウ ヲ カンソク チュウ。キケン ナ モノ ヲ ハイジョ」',
      bye:'風見ロボットは 止まった。机の 上に、雲の 形と 天気を 書いた 日誌が のこっていた。'},
    reward:{seeds:['corn'],fc3:1}},
  t0:{bgm:'dungeon4',n:'農機具の 倉庫',star:3,ch:2,days:2,floors:[5,6,6],sz:[4,4],ts:7,col:['#5a4a3a','#8a7a5a','#d8c8a0'],
    boss:{n:'運搬ロボット',kind:'carry',f:8,size:'mid',weak:['thunder'],
      moves:[{n:'荷物を つみあげる',k:'ebuff',w:1},{n:'荷台で つっこむ',k:'atk',pow:1.3,w:3},{n:'荷くずれ',k:'all',pow:.55,w:2}],
      hello:'「…ニモツ ヲ ハコビマス。ジャマ ヲ シナイデ クダサイ」',
      bye:'運搬ロボットは 止まった。たなの おくに、ネットと 日よけの 布が きちんと たたんで あった。'},
    reward:{seeds:['strawberry','melon'],know:['shade','birdnet']}},
  // 裏：村の 近くの 遺跡。share＝先に その 村へ わける 自分で とった 種。tip＝村の 人が 知っている ボスの ようす
  u1:{bgm:'dungeon4',n:'かわいた 丘の 水門',star:4,ch:4,days:2,floors:[7,7,8],sz:[4,4],ts:2,col:['#6a5a3a','#a8885a','#e8d0a0'],ura:1,
    village:'かわいた 丘の 村',share:['pumpkin','corn'],tip:'村の みんなの 話：かたくて、まほうを はねかえす。いかずちを いやがる',
    boss:{n:'水門ロボット',kind:'gate',f:13,size:'big',weak:['thunder'],reflect:1,defMul:1.8,hpMul:1.6,
      moves:[{n:'水門を しめる',k:'eguard',w:1},{n:'てつの とびらで おす',k:'atk',pow:1.2,w:3},{n:'水を はなつ',k:'all',pow:.55,w:2}],
      hello:'「…ミズ ハ ワタサナイ。モン ヲ トジマス」',
      bye:'水門ロボットは 止まった。水門が ひらき、かわいた 丘へ 水が 流れて いく。'},
    reward:{village:'u1'}},
  u2:{bgm:'dungeon5',n:'雪山の 冷凍庫',star:4,ch:4,days:2,floors:[7,8,8],sz:[4,4],ts:8,col:['#5a6a7a','#9aaabb','#e8f0f8'],ura:1,
    village:'雪山の 村',share:['radish','pea'],tip:'村の みんなの 話：つめたい 息で みんなを ねむらせる。「ねむらずの はっぱ」を みんなに つけて',gift:'x8',
    boss:{n:'冷凍庫の 管理機',kind:'freeze',f:13,size:'big',weak:['fire'],magMul:2.4,hpMul:1.7,
      moves:[{n:'ねむりの 冷気',k:'sleepAll',rate:.85,w:5},{n:'こおりの 息',k:'magicAll',pow:.7,w:3},{n:'アームで つかむ',k:'atk',pow:1.5,w:3}],
      hello:'「…オンド ヲ タモチマス。ネムリ ナサイ」',
      bye:'冷凍庫の 管理機は 止まった。こおった たなの 奥で、寒さに 強い 種の 記録が 見つかった。'},
    reward:{village:'u2'}},
  u3:{bgm:'dungeon3',n:'川ぞいの 発電所',star:4,ch:4,days:2,floors:[7,8,8],sz:[4,4],ts:6,col:['#3a5a5a','#6a9a9a','#c8e8e0'],ura:1,
    village:'川ぞいの 村',share:['tomato','cucumber'],tip:'村の みんなの 話：すばやくて、なぐっても よけて やりかえす。まほうなら 当たる',
    boss:{n:'発電所の 警備ロボ',kind:'volt',f:13,size:'big',weak:['ice'],evade:.7,counter:1,atkMul:.95,hpMul:1.1,
      moves:[{n:'電げき',k:'magic',pow:1,w:3},{n:'すばやい けり',k:'atk',pow:1,w:3},{n:'放電',k:'magicAll',pow:.6,w:2}],
      hello:'「…ハツデンショ ヘノ シンニュウ。カクニン。タダチニ ハイジョ」',
      bye:'警備ロボは 止まった。川の 水車が また まわりはじめた。'},
    reward:{village:'u3'}},
});
// 雪山の 村で もらえる 小物。ねむりに かかりにくい（2の「ねむらずの はっぱ」と 同じ 効きめ）
EQUIP.x8={slot:'x',n:'ねむらずの はっぱ',hp:.05,d:'ねむりに とても かかりにくい',ruin:1};
// 2の しくみ（charm）を そのまま 使う：つけて いる 子は 戦いの あいだ ねむりに 1/4 しか かからない
{const _nb=newBattle;newBattle=function(st,en,...a){for(const m of (st&&st.party)||[]){if(m.eq&&m.eq.x==='x8')m.charm='sleep';else if(m.charm==='sleep')delete m.charm;}return _nb(st,en,...a);};}
// ボスの とくちょう（裏）を 戦いの 数字に
{const _mk=makeBoss;makeBoss=function(id,ex){const e=_mk(id,ex),D=RUINS[id].boss;
  if(D.reflect)e.reflect=true;if(D.evade)e.evade=D.evade;if(D.counter)e.counter=true;if(D.defMul)e.def=Math.round(e.def*D.defMul);if(D.magMul)e.mag=Math.round(e.mag*D.magMul);if(D.hpMul){e.hp=e.max=Math.round(e.hp*D.hpMul);}if(D.atkMul)e.atk=Math.round(e.atk*D.atkMul);
  return e;};}

// ---- 遺跡で 見つかる もの（2章と 裏）----
Object.assign(LEGACY,{
  k0:[{fl:0,k:'record',n:'雲の 日誌',t:'『入道雲が もくもく のびた 日は、夕方に 雷と ひょう』'},
      {fl:0,k:'mat',n:'こわれた 風車の はね',v:2},
      {fl:1,k:'cal',v:['corn'],n:'観測所の 畑の 暦',t:'『トウモロコシ：あたたかく なってから まく。2列 以上で』'},
      {fl:2,k:'record',n:'夏の 記録',t:'『とても 暑い 日が つづくと、トマトの 花が 落ちて 実が つかない』'}],
  t0:[{fl:0,k:'mat',n:'さびた くわ',v:1},
      {fl:1,k:'cal',v:['strawberry','melon'],n:'倉庫の 作業表',t:'『イチゴは 秋に 植える。スイカは 夏の はじめに』'},
      {fl:1,k:'record',n:'ネットの 札',t:'『実が 色づいたら 鳥が 来る。ネットで すきまなく おおう』'},
      {fl:2,k:'mat',n:'ビニールの まき',v:2},
      {fl:2,k:'know',v:'runner',n:'イチゴの 札',t:'『実を 育てる あいだは、のびた ランナーを 根元で 切る』'}],
  u1:[{fl:0,k:'record',n:'水番の 日誌',t:'『雨の 少ない 丘では、カボチャと トウモロコシが 育った』'},{fl:1,k:'mat',n:'水門の 部品',v:2}],
  u2:[{fl:0,k:'record',n:'冷凍庫の 目録',t:'『寒い 山でも、秋まきの エンドウと ラディッシュは 育つ』'},{fl:1,k:'mat',n:'こおった 板',v:2}],
  u3:[{fl:0,k:'record',n:'水車の 日誌',t:'『川の 近くの 畑は 水を ためすぎない ように、うねを 高く』'},{fl:1,k:'mat',n:'銅の 線',v:2}],
});
Object.assign(TIPS,{
  shade:{t:'日よけ',crop:'トマト・ナス・キュウリ など',steps:['とても 暑い 日が つづくと、花が 落ちて 実が つかない。','畑の 上に、日ざしを やわらげる 布を はる。','朝の うちに 水も たっぷり。花が のこって 実が つく。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();K.E(98,12,9,9,'#ffb030');
      K.R(58,28,2,22,'#3a7a2a');K.leafE(62,34);K.leafE(55,38);
      if(st===0){for(let j=0;j<3;j++)K.P(56+j*3,24+Math.floor(k*24)+j*2,'#f8e040');if(k>.6)K.mark(78,20,false);}
      else{const w=st===1?Math.min(1,k*1.6)*80:80;K.R(20,18,w,3,'#e8e0c8');K.R(20,18,2,32,'#8a6a42');if(w>=78)K.R(98,18,2,32,'#8a6a42');
        if(st===2){for(let j=0;j<4;j++)K.P(56+j*3,26+j*3,'#f8e040');if(k>.3)K.E(62,44,3,3,'#d8382a');if(k>.6)K.mark(80,30,true);}}}},
  birdnet:{t:'防鳥ネット',crop:'トウモロコシ・イチゴ・スイカ・トマト',steps:['実が 色づくと、鳥が 見つけて つつきに 来る。','畑を ネットで すきまなく おおう。すそも 地面まで。','鳥は 中に 入れない。実が 守れる。'],
    draw(g,st,k,t){const K=tipKit(g);K.scene();K.R(60,30,2,20,'#3a7a2a');K.E(60,30,4,4,'#d8382a');K.leafE(64,38);
      const bx=st===2?94:20+Math.sin(t*3)*20+k*30,by=14+Math.sin(t*5)*3;K.R(bx,by,4,2,'#2a2a30');K.P(bx+4,by,'#e8a020');K.R(bx-3,by+((t*8|0)%2?-2:1),3,1,'#2a2a30');
      if(st>=1){const h=st===1?Math.min(1,k*1.5):1;for(let x=36;x<=84;x+=4)K.R(x,50-34*h,1,34*h,'#e8e8e8');for(let y=16;y<=50;y+=4)if(y>=50-34*h)K.R(36,y,49,1,'#e8e8e8');}
      if(st===2&&k>.4)K.mark(62,16,true);}},
});
Object.assign(KNOW,{shade:{n:'日よけ',d:'夏の 強い 日ざしを 布で やわらげる'},birdnet:{n:'防鳥ネット',d:'実る ころの 畑を ネットで おおう'}});
Object.assign(KNOW_EFF,{shade:'「暑さ」の 兆しの 日に 日よけを はれる（花が 落ちない）',birdnet:'「鳥」の 兆しの 日に ネットを かけられる（実を 守る）'});

// ---- 兆し：夏の 暑さ・実る ころの 鳥 ----
Object.assign(SIGNS,{
  heat:{i:'☀',t:()=>'あしたは とても 暑く なりそう（'+G.ftemp+'℃）。花が 落ちるかも',a:()=>KN('shade')?'☂ 日よけを はる':'💧 朝に たっぷり 水',
    done:()=>KN('shade')?'日よけの 布を はって、水も たっぷり まいた。':'朝の うちに たっぷり 水を まいた。少しは ましに なるはず。',
    ok:'日よけの おかげで、暑さでも 花が 落ちなかった'},
  bird:{i:'🐦',t:()=>'実が 色づいてきた。鳥が 畑を 見ている',a:()=>KN('birdnet')?'🕸 ネットを かける':'👀 見はる',
    done:()=>KN('birdnet')?'畑を ネットで すきまなく おおった。':'一日 畑で 見はった。夜の あいだは どうだろう。',
    ok:'ネットの おかげで、鳥に 実を 食べられずに すんだ'},
});
const HEAT_CROPS=['tomato','eggplant','shishito','cucumber','melon'],BIRD_CROPS=['corn','strawberry','melon','tomato'];
const birdRipe=p=>(p.crop==='corn'&&p.age>=11)||(p.crop==='melon'&&p.poll!=null)||((p.crop==='strawberry'||p.crop==='tomato')&&p.r>0);
{const _sc=signCands;signCands=function(){const out=_sc();
  if(G.ftemp>=28&&plotsOf(p=>HEAT_CROPS.includes(p.crop)).length)out.push('heat');
  if((G.info&&(G.info.k0||G.info.t0))&&plotsOf(p=>BIRD_CROPS.includes(p.crop)&&birdRipe(p)).length)out.push('bird');
  return out;};}
{const _rs=rollSign;rollSign=function(force){_rs(force);if(G.sign||force)return;const c=signCands().filter(k=>k==='heat'||k==='bird');
  const k=c.find(k=>rnd()<(k==='heat'?.6:.25));if(k)G.sign={k,day:G.day,done:false};};}
{const _sn=signNight;signNight=function(ev){const s=G.sign;if(!s||s.day!==G.day-1||!(s.k==='heat'||s.k==='bird'))return _sn(ev);
  const S=SIGNS[s.k],full=s.k==='heat'?s.full:s.full,away=G.hero.out?'遺跡へ 行って いる あいだに、':'';
  if(!s.done&&G.keeper===s.day){s.done=true;s.full=false;}
  if(s.done&&s.full){ev.unshift(S.ok);return;}
  const half=s.done?.5:1;
  if(s.k==='heat'){for(const p of plotsOf(p=>HEAT_CROPS.includes(p.crop))){p.hit=(p.hit||0)+Math.round(8*half);p.r=Math.max(0,(p.r||0)-Math.round(2*half));}
    ev.push(away+(s.done?'水の おかげで 少し ましだったが、':'')+'暑さで 花が 落ちた（できばえと 実の 数が 下がった）');}
  else{for(const p of plotsOf(p=>BIRD_CROPS.includes(p.crop)&&birdRipe(p))){if(p.r)p.r=Math.max(0,p.r-Math.round(3*half));else p.hit=(p.hit||0)+Math.round(10*half);}
    ev.push(away+(s.done?'見はって いたが、夜明けに ':'')+'鳥に 実を つつかれた（できばえが 下がった）');}};}
// 兆しの 文と ボタン：知識で かわる ものは 関数
{const _sa=signAct;signAct=function(){const s=signToday();if(s&&(s.k==='heat'||s.k==='bird')&&!s.done)s.full=s.k==='heat'?KN('shade'):KN('birdnet');
  const S=s&&SIGNS[s.k];if(S&&typeof S.done==='function'){const d=S.done;S.done=d();_sa();S.done=d;return;}_sa();};}
const signLabel=S=>typeof S.a==='function'?S.a():S.a;

// ---- 観測所：あさっての 天気（めやす）----
function fc2Line(){if(!G.fc3||G.fc2==null)return '';const w={sun:'☀',cloud:'☁',rain:'🌧'}[G.fc2]||'☁';
  const warn=G.ftemp2<7?'・霜の おそれ':G.ftemp2>=28?'・暑さに 注意':G.fc2==='rain'?'・大雨の おそれ':'';
  return '<p class="fc2">📡 あさって：'+w+' '+G.ftemp2+'℃'+warn+'（観測所の 予報・めやす）</p>';}

// ---- 裏：村へ 種を わける ----
const shared=id=>!!(G.shared&&G.shared[id]);
function shareCard(id){const R=RUINS[id],have=R.share.filter(k=>G.saved&&G.saved[k]);
  return '<div class="fc"><div class="fct">🏘 <b>'+R.village+'</b> <em class="tag">まだ 畑が ない</em></div><small>'+'わけて ほしい 種：'+R.share.map(k=>CROPS[k].name+((G.saved||{})[k]?'（ある）':'（まだ）')).join('・')+'</small>'+
    '<div class="lb"><button data-share="'+id+'" class="go">🌰 '+(have.length===R.share.length?'種を わけに 行く':'村の ウォンバットと 話す')+'</button></div></div>';}
function shareScene(id){const R=RUINS[id],who=R.village+'の ウォンバット',H=G.hero.name,ok=R.share.every(k=>G.saved&&G.saved[k]),S=[];
  const P=(g,w,t)=>S.push({p:id,g,who:w,t});
  if(!G.flags['met_'+id]){G.flags['met_'+id]=1;P(-1,'',R.village+'に ついた。\n畑は どこにも 見あたらない。');P(-1,who,'草ばかりで、みんな 食べものに\nこまって いるんだ。');P(-1,who,'種が あれば…と 思うけど、\n育て方も わからない。');}
  if(ok){G.shared=G.shared||{};G.shared[id]=1;
    P(0,'',H+'たちは 草はらを たがやして、\n'+R.share.map(k=>CROPS[k].name).join('と ')+'の 種を まいた。');P(.35,who,'芽が 出た！ これが 畑なんだね。');
    P(.35,who,'でも 水も 道具も、近くの 遺跡に\nとられた ままなんだ。');P(.35,H,'その 遺跡の 機械、ぼくらが 止めて くるよ。');
    P(.35,who,'気を つけて。あの 機械は、\nいままでの どれより 手ごわいよ。');
    if(R.gift){G.owned=G.owned||{};G.owned[R.gift]=(G.owned[R.gift]||0)+4;P(.35,who,'お礼に '+EQUIP[R.gift].n+'を 4つ。\n'+EQUIP[R.gift].d+'。');}}
  else P(-1,H,'わけられる 種が まだ たりない。\n'+R.share.filter(k=>!(G.saved&&G.saved[k])).map(k=>CROPS[k].name).join('・')+'の 種を とって こよう。');
  save();return uraScene(S,{end:'畑へ もどる'}).then(()=>{refresh();questCheck();});}
SPEAKER_SPR['かわいた 丘の 村の ウォンバット']=()=>wombatSprite('war','front',{});
SPEAKER_SPR['雪山の 村の ウォンバット']=()=>wombatSprite('sin','front',{});
SPEAKER_SPR['川ぞいの 村の ウォンバット']=()=>wombatSprite('poi','front',{});
{const _st=startRuin;startRuin=function(id,how){if(RUINS[id].share&&!shared(id))return shareScene(id);return _st(id,how);};}

// ---- ボスの ほうび：観測所の 予報・村に 畑が できた ----
{const _br=bossRewards;bossRewards=function(id){const first=!(G.ruins&&G.ruins[id]),R=RUINS[id],lines=_br(id),cards=lines.cards;if(!first)return lines;
  if(R.reward.fc3){G.fc3=1;lines.push('観測所の 日誌で、あさっての 天気が わかる ように なった。');cards.push({kind:'info',title:'天気の 予報',name:'あさって まで',sub:'朝の 知らせに、あさっての 天気（めやす）が 出る'});}
  if(R.ch===2&&G.ruins.k0&&G.ruins.t0&&slotMax()<5){G.slotMax=5;lines.push('みんなの スキル枠が 5つに ふえた！');cards.push({kind:'slots',title:'スキル枠が ふえた',sub:'みんな スキルを 5つまで つけられる'});}
  if(R.reward.village){G.villages=G.villages||{};G.villages[id]=1;lines.push(R.village+'に 畑が できた。');cards.push({kind:'dev',title:R.village+'に 畑が できた',sub:'わけた 種が 芽を 出した'});
    if(Object.keys(G.villages).length>=2&&slotMax()<6){G.slotMax=6;lines.push('みんなの スキル枠が 6つに ふえた！');cards.push({kind:'slots',title:'スキル枠が ふえた',sub:'みんな スキルを 6つまで つけられる'});}}
  return lines;};}

// ---- 目標：2章・裏 ----
{const i=QUESTS.findIndex(q=>q.id==='ruinsAll');const Q=QUESTS[i];
  Q.end=()=>{G.info=G.info||{};G.info.k0=1;G.info.t0=1;save();const H=G.hero.name;return [[H,'3つの 遺跡の 記録に、北の 観測所と 倉庫の ことが 書いて あった。'],[H,'夏の 畑を 守る やり方も、そこに あるらしい。']];};
  QUESTS.splice(i+1,0,{id:'guard',t:'北の 観測所と 倉庫の ボスを 止めよう',how:'どちらからでも いい。夏は 暑さと 鳥に 気を つけて',done:()=>!!(G.ruins&&G.ruins.k0&&G.ruins.t0),
    start:['夏は 暑さが こたえるよ。水を 切らさない ことだね。','鳥は 熟した 実を すぐ 見つけるからね。'],
    end:()=>{G.info.v0=1;save();const H=G.hero.name;return [[H,'5つの 遺跡の 記録に、どれも 同じ 名前が あった。'],[H,'地図の まん中の 大きな 印……「種の 保存庫」。']];}});}
QUESTS.push(
  {id:'ura1',t:'ほかの 村へ 種を わけよう',how:'下の「遺跡」の 地図に 3つの 村が ある。わける 種を とって から 行く',done:()=>Object.keys(G.shared||{}).length>=1,
    start:['山の むこうの 村から、たよりが 来たよ。','「種を わけて ほしい」だって。畑を 知らない 村が あるんだね。']},
  {id:'ura2',t:'3つの 村に 畑を ひらこう',how:'村に 種を わけたら、近くの 遺跡の ボスを 止める。遺跡の 札の「めやす Lv」まで 作物を 食べて 強く なり、ボスに 合わせて スキルと 装備を えらぶ',done:()=>Object.keys(G.villages||{}).length>=3,
    after:()=>uraEnding()},
);
{const V=QUESTS.find(q=>q.id==='vault');V.after=()=>endingScene().then(()=>{G.info=G.info||{};G.info.u1=1;G.info.u2=1;G.info.u3=1;save();}).then(()=>chapterBand('つづきの 物語','ほかの 村へ','種と 育て方を わける 旅'));}
// 古い セーブ（qv 2）の 目標番号を 読みかえる
{const _mq=migrateQuests;migrateQuests=function(){_mq();if(!G||G.qi==null)return;if((G.qv||2)<3){const OLD=['plant','scout','expand','radish','feast','r0','exped','ruins','ruinsAll','seeds5','vault'];
  const id=OLD[G.qi]||'vault';let ni=QUESTS.findIndex(q=>q.id===id);if(id==='seeds5'&&!(G.ruins&&G.ruins.k0&&G.ruins.t0)&&!G.vaultOpen)ni=QUESTS.findIndex(q=>q.id==='guard');if(ni<0)ni=0;G.qi=ni;G.qv=3;if(G.info&&G.info.v0){G.info.k0=1;G.info.t0=1;}}};}

// ---- 裏の エンディング ----
// 3つの 村に 畑が できた。説明は しない：村ごとの 畑の 絵と、みんなの ごはんで 見せる
function uraEnding(){G.uraCleared=G.uraCleared||G.day;save();return uraScene([
    {p:'u1',who:'',t:'かわいた 丘の 村に、水が もどった。\nカボチャの つるが、丘を はって いく。'},
    {p:'u2',g:.35,who:'',t:'雪山の 村では、雪の 下で\nエンドウの なえが 春を 待って いる。'},
    {p:'u3',who:'',t:'川ぞいの 村の 畑に、\n赤い トマトが ならんだ。'},
    {p:'u3',who:'',t:'研究所の いちばん 古い 種も、\n3つの 村の 畑に まかれた。'},
    {p:'u3',who:'川ぞいの 村の ウォンバット',t:'とれた 種は、また つぎの 村へ\nわけに 行くよ。'},
    {p:'meal',who:'オババ',t:'遠くの 村の 野菜だって？\n……ああ、うちの 畑の 味が するよ。'},
    {p:'fin',who:'',t:''},
  ],{music:'ending'});}
// 村に 種を わけた・畑が できた：その 村の 畑を 絵で 見せる（g：0＝まだ 草はら、.3＝芽、1＝実り）
function villageScene(id){const R=RUINS[id],who=R.village+'の ウォンバット',CN={u1:'カボチャ',u2:'エンドウ',u3:'トマト'}[id];
  const S=[{p:id,g:.35,who:'',t:R.village+'の 畑に、水と 道具が もどった。'},{p:id,g:1,who,t:CN+'が とれたよ！\nこんどは わたしたちが 種を とる 番だね。'}];
  return uraScene(S,{end:'畑へ もどる'});}
function uraScene(S,o){o=o||{};return new Promise(res=>{
  if(o.music){try{ensureAudio();playMusic(o.music);}catch(e){}}
  let i=0,pt0=performance.now(),cur='';
  const el=document.createElement('div');el.id='story';el.className='ending';
  el.innerHTML='<canvas id="stCv" width="224" height="150"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const rm=G.reduce,SKY={u1:['#f0c080','#f8e8c0','#c8a060','#b89048'],u2:['#a8c8e8','#e8f0f8','#f4f8fc','#d8e4ec'],u3:['#88c8e8','#d8f0f8','#7cb256','#5a9a3e']};
  const CROP={u1:'pumpkin',u2:'pea',u3:'tomato'},LOOK={u1:'war',u2:'sin',u3:'poi'};
  const draw=()=>{if(!document.body.contains(el))return;const t=(performance.now()-pt0)/1000,s=S[i]||S[S.length-1];
    if(SKY[s.p]){const c=SKY[s.p],g=x.createLinearGradient(0,0,0,80);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.fillRect(0,0,224,80);
      if(s.p==='u2'){for(const [a,b,w] of [[0,60,90],[60,44,110],[150,54,80]]){x.fillStyle='#b8c8d8';x.beginPath();x.moveTo(a,80);x.lineTo(a+w/2,b);x.lineTo(a+w,80);x.fill();x.fillStyle='#ffffff';x.beginPath();x.moveTo(a+w/2-10,b+8);x.lineTo(a+w/2,b);x.lineTo(a+w/2+10,b+8);x.fill();}}
      if(s.p==='u1'){E(180,30,12,12,'#fff0c0');}
      R(0,78,224,72,c[2]);for(let k=0;k<40;k++)R((k*53)%224,82+(k*29)%66,1,1,c[3]);
      if(s.p==='u3'){R(0,84,224,8,'#5aa8d8');if(!rm)for(let k=0;k<8;k++)R(((k*31+t*20)%240)-10,86+(k%3)*2,6,1,'#c8e8ff');
        const a=rm?0:t*1.5;R(186,70,4,30,'#7a5a3a');for(let k=0;k<4;k++){const an=a+k*Math.PI/2;R(188+Math.cos(an)*12-2,84+Math.sin(an)*12-2,4,4,'#a8885a');}}
      if(s.p==='u1'&&(s.g??1)>.5){R(0,86,224,4,'#7ab0d8');if(!rm)for(let k=0;k<6;k++)R(((k*41+t*30)%240)-10,87,5,1,'#d8f0ff');}
      // 畑：育って いく
      const gt=s.g??1,g2=gt<1?gt:(rm?1:Math.min(1,t/2.5)),sp=(()=>{try{return produceSprite(CROP[s.p],'S',24);}catch(e){return null;}})();
      if(gt>=0)for(let r=0;r<2;r++)for(let k=0;k<4;k++){const px=14+k*40,py=100+r*16;R(px,py,30,10,s.p==='u2'?'#8a7a6a':'#6a4a2a');R(px,py,30,2,'#8a6a42');
        const h=Math.round(8*g2);if(h>0)for(let j=0;j<3;j++){R(px+5+j*10,py-h+2,1,h,'#3a8a2a');E(px+5+j*10,py-h+2,3,2,'#5ab83a');}
        if(g2>.8&&sp&&(r+k)%2===0)x.drawImage(sp,0,0,24,24,px+8,py-14,14,14);}
      const sp2=wombatSprite(LOOK[s.p],'front',{bob:rm?0:Math.floor(t*2)%2,eye:'happy'});x.drawImage(sp2,Math.round(196-sp2.width/2),134-sp2.height);
    }else{
      const g=x.createLinearGradient(0,0,0,80);g.addColorStop(0,'#f0a070');g.addColorStop(1,'#ffd8a0');x.fillStyle=g;x.fillRect(0,0,224,80);
      R(0,74,224,76,'#7cb256');R(24,102,176,6,'#a8865a');R(24,102,176,2,'#c8a878');R(30,108,4,20,'#7a5a3a');R(190,108,4,20,'#7a5a3a');
      ['pumpkin','pea','tomato','potato','corn','cucumber'].forEach((k,j)=>{E(40+j*29,101,11,3,'#f4f0e8');try{x.drawImage(produceSprite(k,'S',24),0,0,24,24,30+j*29,82,20,20);}catch(e){}});
      const ob=obabaSprite({eye:'happy'});x.drawImage(ob,Math.round(112-ob.width/2),100-ob.height);
      const hero=sprite({eye:'happy',bob:rm?0:Math.floor(t*2)%2},'front');x.drawImage(hero,Math.round(72-hero.width/2),100-hero.height);
      ['war','sin','poi','pri','kar'].forEach((lk,j)=>{const w=wombatSprite(lk,'front',{bob:rm?0:Math.floor(t*2+j)%2,eye:'happy'});const xs=[152,16,206,40,186][j];x.drawImage(w,Math.round(xs-w.width/2),(j===0?100:146)-w.height);});
      if(s.p==='fin'){x.globalAlpha=Math.min(.55,rm?.55:t*.4);R(0,0,224,150,'#1a1020');x.globalAlpha=Math.min(1,rm?1:t*.6);
        x.font='bold 20px sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#5a3a1a';x.strokeText('ほんとうに おしまい',112,62);x.fillStyle='#fff6d0';x.fillText('ほんとうに おしまい',112,62);
        x.font='bold 8px sans-serif';x.fillStyle='#fff';x.fillText('種は、また つぎの 村へ',112,78);x.textAlign='left';x.globalAlpha=1;}
    }
    requestAnimationFrame(draw);};
  requestAnimationFrame(draw);
  const btns=el.querySelector('#stBtns');
  const btn=(label,fn,cls)=>{const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=()=>{sfx('tap');fn(b);};btns.appendChild(b);};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who;el.querySelector('#stTxt').textContent=s.t;btns.innerHTML='';el.querySelector('#stBox').style.visibility=s.t?'':'hidden';
    if(s.p!==cur){cur=s.p;pt0=performance.now();}
    if(s.p==='fin'||(o.end&&i===S.length-1)){btn(o.end||'畑を つづける',b=>{b.disabled=true;el.remove();if(o.music){try{playMusic('farm');}catch(e){}}refresh();res();},'go');return;}
    btn('つぎへ',()=>{i++;show();},'go');};
  show();
});}

// ---- 兆しの 絵：暑さ（かげろう・日よけ）と 鳥（ねらう 鳥・ネット）----
{const _ds=drawSign;drawSign=function(i,t){_ds(i,t);const s=signToday(),pl=PLOTS[i],p=G.plots[i];if(!s||i>=plotN()||!live(p))return;
  if(s.k==='heat'&&HEAT_CROPS.includes(p.crop)){
    if(s.done&&s.full){R(pl.x-1,pl.y-10,pl.w+2,3,'#e8e0c8');for(let x=pl.x;x<pl.x+pl.w;x+=4)R(x,pl.y-7,2,1,'#c8c0a8');R(pl.x,pl.y-8,1,pl.h+8,'#8a6a42');R(pl.x+pl.w-1,pl.y-8,1,pl.h+8,'#8a6a42');
      ctx.fillStyle='rgba(60,50,40,.18)';ctx.fillRect(pl.x,pl.y,pl.w,pl.h);}
    else if(!G.reduce){for(let k=0;k<3;k++){const y=pl.y-4-((t*12+k*6)%14);for(let x=pl.x+4;x<pl.x+pl.w-4;x+=3)R(x,y+Math.round(Math.sin(x*.4+t*6)),2,1,'rgba(255,240,200,.45)');}}}
  if(s.k==='bird'&&BIRD_CROPS.includes(p.crop)&&birdRipe(p)){
    if(s.done&&s.full){ctx.fillStyle='rgba(240,240,240,.25)';ctx.fillRect(pl.x-1,pl.y-12,pl.w+2,pl.h+12);for(let x=pl.x-1;x<pl.x+pl.w+1;x+=4)R(x,pl.y-12,1,pl.h+12,'rgba(250,250,250,.55)');for(let y=pl.y-12;y<pl.y+pl.h;y+=4)R(pl.x-1,y,pl.w+2,1,'rgba(250,250,250,.55)');}
    else for(let k=0;k<2;k++){const a=(G.reduce?k*3:t*1.8+k*3),x=Math.round(pl.x+pl.w/2+Math.cos(a)*pl.w*.6),y=Math.round(pl.y-18+Math.sin(a*1.3)*5),f=G.reduce||(t*6+k)%2<1;
      R(x-1,y,3,2,'#2a2a30');R(x+2,y,1,1,'#e8a020');R(x-4,f?y-2:y+1,3,1,'#2a2a30');R(x+2,f?y-2:y+1,3,1,'#2a2a30');}}};}

// 村の 遺跡を 止めて 帰って きたら、その 村の 実りを 見せる（畑に いる とき 1回だけ）
{const _qc=questCheck;questCheck=function(){if(G&&G.villages&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.querySelector('.getc,.obb,.modalbg')&&!qBusy){
  const id=Object.keys(G.villages).find(k=>!G.flags['vh_'+k]);if(id){G.flags['vh_'+id]=1;save();villageScene(id).then(()=>{refresh();_qc();});return;}}return _qc();};}
