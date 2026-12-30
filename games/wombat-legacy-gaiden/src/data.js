// ===== ゲームの データ（わざ・道具・主役・場所・どうぶつ）。言葉は DESIGN.md の 用語集に そろえる =====
// 職業は 2の つながりを そのまま つかう（req）。外伝では 1つ前の 職業だけで 上へ 行ける（2は 2つ・4つ 必要。1回 5分に 合わせて 縮めた）
// k＝ききかた：own じぶんの わざだけ／all 3匹に／auto じどうで 出る。
// ききめは「見て 分かる もの」だけに する（威力 +8% の ような 数字だけの ものは 遊んでいて 気づけない。持ち主の 指摘 2026-12-19）
// own を 多めに して、どの わざを だれに 持たせるか（作戦タイム）に 意味を 出す。hit＝good：many たくさん あたる わざ向き／big 一発が 重い わざ向き
const JOBS={
  war:{tier:1,name:'戦士',k:'auto',t:'4秒ごとに さけぶ。近くの 相手が ひるみ、じぶんへ 引きつけられる'},
  kar:{tier:1,name:'空手家',k:'own',good:'big',t:'3回に 1回、わざが 金色の「ひっさつ」に なる。重い わざは 3.4倍、ほかは 1.4倍'},
  mag:{tier:1,name:'魔法使い',k:'auto',t:'星の たまを 3つ、つぎつぎに とばす'},
  pri:{tier:1,name:'僧侶',k:'auto',t:'5秒ごとに 緑の 光で みんなを いやす'},
  poi:{tier:1,name:'毒使い',k:'own',good:'many',t:'わざを あてた 相手が 緑に なる。あてるほど 毒が かさなる'},
  sin:{tier:1,name:'歌い手',k:'all',t:'歌が ひびく あいだ（8秒に 4秒）、3匹の 威力 1.5倍'},
  hwar:{tier:2,name:'上級戦士',req:['war','kar'],k:'all',t:'先頭の うける ダメージ -25%。やられると、大きな「はんげき」で はねかえす'},
  ber:{tier:2,name:'狂戦士',req:['war','poi'],k:'all',t:'先頭の HPが 半分より 少ないと、3匹が 赤く 光って 威力 1.7倍'},
  pal:{tier:2,name:'聖騎士',req:['war','pri'],k:'all',t:'先頭を 光の たてが つつむ。1回 ふせぎ、8秒で また はる'},
  mfi:{tier:2,name:'魔拳士',req:['kar','mag'],k:'own',t:'わざを あてた 相手が 燃える。たおれると、まわりにも 燃えうつる'},
  dan:{tier:2,name:'舞闘家',req:['kar','sin'],k:'all',t:'残像を のこして 歩く。はやさ +18%・3回に 1回 よけて、まわりの 相手を 切る'},
  ill:{tier:2,name:'幻術師',req:['mag','sin'],k:'own',good:'many',t:'わざを あてた 相手が、ときどき 眠りこむ。眠った 相手には ダメージ 1.5倍'},
  cur:{tier:2,name:'呪術師',req:['mag','poi'],k:'own',good:'many',t:'のろいの しるしを つける。ダメージ 1.25倍、たおれると はじける'},
  hym:{tier:2,name:'聖歌士',req:['pri','sin'],k:'auto',t:'5秒ごとの 光の 輪が、みんなを いやして 相手を おしかえす'},
  apo:{tier:2,name:'薬師',req:['pri','poi'],k:'all',t:'草弁当が 4倍 落ちる。草弁当と ごちそうの ききめ 1.5倍'},
  kNin:{tier:3,name:'忍者王',req:['dan','mfi','ill','apo'],k:'own',t:'影の 分身が あらわれて、じぶんの わざを まねる'},
  kAll:{tier:3,name:'万能王',req:['hwar','pal','mfi','hym'],k:'auto',t:'にじ色の たまを 7つ、とばしつづけて、みんなを いやす'},
  kMag:{tier:3,name:'魔道王',req:['ill','cur','hym','apo'],k:'auto',t:'せまって くる むれへ 大きな いん石を 2つ おとす。あたると 目を まわす'},
  kAtk:{tier:3,name:'突撃王',req:['hwar','ber','mfi','cur'],k:'all',t:'歩いて いると 炎を まとい、ぶつかる 相手を はじきとばす'},
  kIdl:{tier:3,name:'アイドル王',req:['dan','ill','hym','pal'],k:'all',t:'9秒に 4秒の ステージ。相手が 見とれて おそくなり、わざが 2倍 はやい'},
  kDig:{tier:3,name:'あなほり王',req:['hwar','ber','dan','apo'],k:'all',t:'穴から 出るたびに 作物が とびだす。衝撃波 1.6倍・待ち時間 -35%・宝が 2つ'},
};
const JK={own:'じぶんの わざに',all:'3匹に',auto:'じどうで 出る'};
// 1秒に あたる 数と 1回の 重さを 測って 分けた。数字を 変えたら 測り直す
const WT={claw:'many',cube:'many',flute:'many',pumpkin:'many',corn:'many',potato:'many',rump:'big',fire:'big',thunder:'big',melon:'big'},WTN={many:'たくさん あたる',big:'一発が 重い'};
const BASE_JOBS=['war','kar','mag','pri','poi','sin'];
// つぎに なれる 職業。ポテは 職業が ないので 基本職から（3つを くじで えらぶ）
const nextJobs=m=>{const l=m.jobs[m.jobs.length-1];if(!l)return BASE_JOBS.slice().sort(()=>Math.random()-.5).slice(0,3);return Object.keys(JOBS).filter(k=>JOBS[k].tier===JOBS[l].tier+1&&JOBS[k].req.includes(l));};

// ---- 作物（けいけんち）。kcal は ゲームの なかの 点数で、本物の 栄養の 数字では ない ----
const GEMS=[{crop:'potato',v:1,n:'ジャガイモ'},{crop:'tomato',v:4,n:'ミニトマト'},{crop:'corn',v:14,n:'トウモロコシ'},{crop:'melon',v:45,n:'スイカ'}];

// ---- わざ（Lv4 まで。1回 5分に 合わせ、選ぶ 回数を へらして 1回ごとの 伸びを 大きくした）。d=威力 cd=間（秒）n=数 r=大きさ t=カードの 説明 ----
// どの わざも、決まった 道具（pair）を もって いると、光る宝箱で 進化する
const WMAX=4,PMAX=3,SLOT=5;
const WEAPONS={
  claw:{n:'ツメ',pair:'fang',evo:'オパールのツメ',evoT:'まわり ぜんぶを 切りさく。あてると HPが もどる',desc:'近くの 相手を ひっかく',
    L:[{d:31,cd:.9,r:59,n:1,t:'近くの 相手を ひっかく'},{d:42,cd:.85,r:66,n:2,t:'うしろも ひっかく・威力 アップ'},{d:62,cd:.74,r:74,n:2,t:'威力と 広さ アップ・はやくなる'},{d:73,cd:.68,r:79,n:2,t:'威力と 広さ アップ'}],E:{d:73,cd:.42,r:99,n:2}},
  rump:{n:'おしりアタック',pair:'helm',evo:'はがねの おしり',evoT:'まわり ぜんぶを はじきとばして ふらつかせる',desc:'うしろの 相手を かたい おしりで はじく',
    L:[{d:31,cd:1.3,r:73,t:'うしろの 相手を はじきとばす'},{d:49,cd:1.22,r:80,t:'威力と 広さ アップ'},{d:70,cd:1.08,r:88,t:'威力と 広さ アップ・はやくなる'},{d:81,cd:1,r:90,t:'威力 アップ・はやくなる'}],E:{d:98,cd:.95,r:119}},
  cube:{n:'しかくい フン',pair:'compost',evo:'フンの ピラミッド',evoT:'大きく つみあがり、さいごに はじける',desc:'歩いた あとに おく。相手は ふむと いたい',
    L:[{d:31,cd:1,n:1,r:9,dur:5,t:'歩いた あとに おく'},{d:41,cd:.98,n:2,r:10,dur:6,t:'2こずつ おく・威力 アップ'},{d:58,cd:.94,n:3,r:11,dur:7,t:'3こずつ おく・威力 アップ'},{d:69,cd:.9,n:3,r:12,dur:8,t:'威力と 大きさ アップ'}],E:{d:84,cd:.95,n:3,r:17,dur:6}},
  fire:{n:'ほのお',pair:'staff',evo:'だいばくはつ',evoT:'大きく はじけて、地面が もえつづける',desc:'いちばん 近い 相手へ とぶ 火の玉',
    L:[{d:35,cd:1.1,n:1,r:26,t:'近い 相手へ とばす'},{d:55,cd:1.05,n:1,r:31,t:'威力と 広さ アップ'},{d:70,cd:1,n:2,r:33,t:'火の玉 +1・威力 アップ'},{d:95,cd:.9,n:2,r:38,t:'威力と 広さ アップ・はやくなる'}],E:{d:118,cd:.9,n:2,r:54}},
  thunder:{n:'かみなり',pair:'wire',evo:'いかずちの あらし',evoT:'かみなりが 相手から 相手へ とびうつる',desc:'せまる 相手に おちて しびれさせる。ぬしや 番人には 1.5倍',
    L:[{d:128,cd:1.35,n:1,r:15,t:'1つ おちる'},{d:182,cd:1.25,n:2,r:16,t:'かみなり +1・威力 アップ'},{d:243,cd:1.15,n:3,r:17,t:'かみなり +1・威力 アップ'},{d:317,cd:1.05,n:4,r:18,t:'かみなり +1・威力 アップ'}],E:{d:365,cd:.95,n:4,r:22}},
  flute:{n:'ふえの うた',pair:'stone',evo:'ねむりの 大合唱',evoT:'広く ひびいて、相手を ねむらせる',desc:'音の 輪が 広がり、相手が おそくなる',
    L:[{d:10,cd:2.1,r:82,t:'音の 輪が 広がる'},{d:20,cd:1.85,r:98,t:'威力と 広さ アップ'},{d:33,cd:1.6,r:116,t:'威力と 広さ アップ・はやくなる'},{d:42,cd:1.4,r:128,t:'威力と 広さ アップ・はやくなる'}],E:{d:55,cd:1.25,r:168}},
  potato:{n:'ころがりイモ',pair:'seed',evo:'ふえふえポテト',evoT:'あたるたびに 子イモが とびだす',desc:'相手から 相手へ はねる',
    L:[{d:26,cd:1.05,n:1,b:2,t:'2回 はねる'},{d:36,cd:1,n:2,b:3,t:'イモ +1・3回 はねる'},{d:54,cd:.88,n:3,b:4,t:'イモ +1・4回 はねる'},{d:58,cd:.85,n:3,b:5,t:'威力 アップ・5回 はねる'}],E:{d:62,cd:.85,n:3,b:5}},
  pumpkin:{n:'まもりカボチャ',pair:'lantern',evo:'おばけカボチャ',evoT:'いつも まわりつづけて、火の こなを まく',desc:'まわりを ぐるぐる まわる',
    L:[{d:78,n:2,r:46,on:4.5,off:1.4,t:'まわりを まわる'},{d:113,n:3,r:54,on:4.4,off:1.4,t:'カボチャ +1・威力 アップ'},{d:162,n:4,r:62,on:5,off:1.3,t:'カボチャ +1・威力 アップ'},{d:207,n:4,r:66,on:5.4,off:1.1,t:'威力 アップ・長く まわる'}],E:{d:243,n:5,r:74,on:9,off:0}},
  corn:{n:'ポップコーン',pair:'boots',evo:'ポップコーン花火',evoT:'ぜんぶの 向きへ はじけとぶ',desc:'近い 相手の 方へ はじけとぶ',
    L:[{d:16,cd:1.15,n:4,t:'4つぶ とばす'},{d:21,cd:1.05,n:7,t:'つぶ +3・威力 アップ'},{d:31,cd:.95,n:9,t:'つぶ +2・威力 アップ'},{d:39,cd:.85,n:11,t:'つぶ +2・威力 アップ'}],E:{d:46,cd:.8,n:20}},
  melon:{n:'ごろごろスイカ',pair:'bento',evo:'おばけスイカ',evoT:'大きな スイカが ひきつぶす。HPも 少し もどる',desc:'相手を まとめて ひきつぶす',
    L:[{d:24,cd:2.9,n:1,r:13,t:'まっすぐ ころがる'},{d:37,cd:2.7,n:2,r:15,t:'スイカ +1・威力 アップ'},{d:56,cd:2.4,n:3,r:17,t:'スイカ +1・威力 アップ'},{d:70,cd:2.2,n:3,r:20,t:'威力と 大きさ アップ'}],E:{d:92,cd:2.1,n:3,r:31}},
};
// ---- 道具（Lv3 まで）----
const PASSIVES={
  fang:{n:'いにしえの キバ',t:'わざの 威力 +13%',pow:.13},
  helm:{n:'てつの かぶと',t:'うける ダメージ -2',armor:2},
  compost:{n:'たい肥',t:'わざが 長く のこる +24%・わざの 大きさ +5%',dur:.24,area:.05},
  staff:{n:'ちしきの つえ',t:'わざの 間が 8% みじかくなる',cd:.08},
  wire:{n:'金の 線',t:'会心（2倍）の 確率 +9%',crit:.09},
  stone:{n:'ふえいし',t:'作物を ひきよせる 広さ +45%',magnet:.45},
  seed:{n:'種いも',t:'Lv2と Lv3で、とばす 数 +1',amtHalf:1},
  lantern:{n:'ランタン',t:'わざの 大きさ +12%',area:.12},
  boots:{n:'はやての くつ',t:'歩く はやさ +10%',speed:.1},
  bento:{n:'草弁当',t:'さいだいHP +18%・HPが 少しずつ もどる',hp:.18,regen:.35},
};
// ---- 主役 ----
const CHARS={
  pote:{n:'ポテ',w:'potato',look:null,d:'畑を はじめた 主人公',trait:'作物の kcal +10%',m:{growth:.10}},
  donta:{n:'ドンタ',w:'rump',look:'kar',d:'せっかち',trait:'歩く はやさ +6%',m:{speed:.06}},
  mogu:{n:'モグ',w:'claw',look:'war',d:'しんちょう',trait:'さいだいHP +15・ダメージ -0.5',m:{hpAdd:15,armor:.5}},
  pipi:{n:'ピピ',w:'flute',look:'pri',d:'のんびり',trait:'HPが 少しずつ もどる',m:{regen:.12}},
  kurumi:{n:'クルミ',w:'fire',look:'mag',d:'ものしり',trait:'わざの 間が 5% みじかい',m:{cd:.05},lock:'「収穫祭の 畑」を クリア',un:s=>s.clear.field},
  gabu:{n:'ガブ',w:'pumpkin',look:'sin',d:'食いしんぼう',trait:'わざの 大きさ +10%・さいだいHP +20',m:{area:.10,hpAdd:20},lock:'わざが 1回 進化',un:s=>Object.keys(s.evo).length>0},
  nono:{n:'ノノ',w:'cube',look:'poi',d:'よく 道に まよう',trait:'わざが 長く のこる +25%',m:{dur:.25},lock:'「地下50階の 大きな穴」を クリア',un:s=>s.clear.hole},
  // 隠し：「眠らない 貯蔵庫」を クリアするまで、えらぶ 画面に 枠も 出さない
  obaba:{n:'オババ',w:'thunder',look:'obaba',d:'村で いちばん 長く 生きている',trait:'ひとりで 行く。わざの 威力 +45%',m:{pow:.45,speed:-.06,hpAdd:30},un:s=>s.clear.vault},
  // お話だけに 出る
  gatch:{n:'ガッチ',look:'war',m:{}},yukari:{n:'ユカリ',look:'mag',m:{}},mofuru:{n:'モフル',look:'pri',m:{}},
};
const FOLK=['donta','mogu','pipi','kurumi','gabu','nono'];   // ポテと いっしょに 行ける 3の 村人
// ---- ごちそう（ほり出しもの）。しばらく 3匹に きく ----
const FEAST={pow:{n:'ほかほか やきイモ',t:'威力 1.5倍',ic:'potato'},cd:{n:'コーンスープ',t:'わざの 間が 3割 みじかい',ic:'corn'},hard:{n:'カボチャの にもの',t:'ダメージ 半分',ic:'pumpkin'}};
// ---- 村の 道具屋（ずっと きく）。負けても ウォンは へらない ----
// v＝1段の 伸び、f＝「いま → つぎ」の 見せ方。安い 1段目を たくさん 用意し、1回 遊ぶ たびに 何か 買える ように する
const pct=v=>l=>(l?'+':'')+Math.round(v*l*100)+'%';
const SHOP={
  digp:{g:'穴ほり',n:'ドッカン土',t:'衝撃波の 威力',v:.3,max:5,b:60,f:pct(.3)},
  digr:{g:'穴ほり',n:'ひろがる 地ひびき',t:'衝撃波の 広さ',v:.12,max:5,b:60,f:pct(.12)},
  dig:{g:'穴ほり',n:'穴ほりの コツ',t:'つぎに もぐれるまで',v:1,max:4,b:70,f:l=>(10-l)+'秒'},
  dig2:{g:'穴ほり',n:'ふたつめの 穴',t:'ためておける 回数',v:1,max:1,b:900,f:l=>(1+l)+'回'},
  hp:{g:'からだ',n:'大きな 巣穴',t:'さいだいHP',v:15,max:12,x:[1300,1500,1700,1900],b:50,f:l=>(l?'+':'')+15*l},
  pow:{g:'からだ',n:'ツメとぎ石',t:'わざの 威力',v:.08,max:12,x:[1800,2100,2400,2700],b:70,f:pct(.08)},
  ally:{g:'からだ',n:'村の とっくん',t:'仲間の 威力',v:.1,max:8,x:[1000,1200,1400],b:90,f:pct(.1)},
  armor:{g:'からだ',n:'ぶあつい 毛皮',t:'うける ダメージ',v:.7,max:8,x:[1000,1200,1400],b:90,f:l=>l?'-'+(l*.7).toFixed(1):'0'},
  speed:{g:'からだ',n:'足の マッサージ',t:'歩く はやさ',v:.04,max:4,b:90,f:pct(.04)},
  growth:{g:'かせぎ',n:'大きな おなか',t:'作物の kcal',v:.07,max:5,b:80,f:pct(.07)},
  mag:{g:'かせぎ',n:'きく はな',t:'作物を ひきよせる 広さ',v:.15,max:4,b:50,f:pct(.15)},
  wonup:{g:'かせぎ',n:'大きな さいふ',t:'ひろう ウォン',v:.1,max:5,b:120,f:pct(.1)},
  reroll:{g:'おまもり',n:'えらびなおし',t:'カードを えらびなおせる',v:2,max:3,b:120,f:l=>l*2+'回'},
  leaf:{g:'おまもり',n:'ユーカリの葉',t:'たおれても おきあがり、まわりを ふきとばす',v:1,max:3,x:[1500],b:500,f:l=>l+'回'},
};
// x：v3.11で ふやした 上の だん。うまい 人は 後半までに 前の さいだいまで 買いきる（持ち主）。
// その 強さに 合わせて 後半を 強く したので、なれて いない 人が かせいで 買いたせる だんを 足した。値上がりは ゆるく（1だん 1000〜2700）
const cost=(k,l)=>{const S=SHOP[k],x=S.x,o=x?S.max-x.length:S.max;return l>=o&&x?x[l-o]:Math.round(S.b*Math.pow(1.55,l)/10)*10;};
const canBuy=()=>Object.keys(SHOP).filter(k=>(SV.up[k]||0)<SHOP[k].max&&cost(k,SV.up[k]||0)<=SV.won).length;
const GOLD_WON=100;   // おうごんハリモグラ1匹。1回の かせぎ（300〜500）の 中で はっきり 大きい 数に する

// ---- どうぶつ・ロボット。b＝動き方：chase 追う／fast 速い／hop はねる／fly ゆれて 飛ぶ／charge ためて 突進／shoot はなれて とばす ----
// spr・pal は 2の 図鑑と 同じ。s は この ゲームでの 大きさ
const K=(n,spr,pal,s,hp,spd,dmg,g,b,x)=>Object.assign({n,spr,pal,s,hp,spd,dmg,g,b:b||'chase'},x||{});
const MOBS={
  ant:K('ブルドッグアリ','ant','antR',.62,9,40,7,0),
  wantr:K('ツムギアリ','ant','antG',.58,7,46,6,0),
  fox:K('アカギツネ','fox','fox',.62,15,62,8,0,'fast'),
  spider:K('ハンツマン','spider','spid',.66,17,56,8,0,'fast'),
  goanna:K('ゴアナ','croc','goanna',.6,44,36,11,1),
  tiger:K('タイガースネーク','snake','tiger',.7,27,48,11,0),
  toad:K('オオヒキガエル','toad','toad',.78,58,40,12,1,'hop'),
  koala:K('コアラ','koala','koalaN',.66,48,32,11,1),
  eagle:K('オナガイヌワシ','eagle','eagle',.66,34,74,12,1,'charge'),
  kooka:K('ワライカワセミ','eagle','kooka',.52,26,54,9,1,'shoot'),
  crab:K('ノコギリガザミ','crab','crab',.66,78,30,13,1),
  dingo:K('ディンゴ','dingo','dingo',.7,42,66,13,1,'charge'),
  frill:K('エリマキトカゲ','croc','frill',.55,36,60,11,1,'fast'),
  devil:K('タスマニアデビル','devil','devil',.68,66,56,14,1),
  ffox:K('オオコウモリ','bat','bat',.6,18,66,9,0,'fly'),
  croc:K('イリエワニ','croc','croc',.8,150,34,18,2,'charge'),
  perentie:K('ペレンティ','croc','perentie',.75,112,46,15,1),
  kMage:K('まほうつかいコアラ','koala','kMage',.68,60,30,12,1,'shoot'),
  kWarrior:K('せんしコアラ','koala','kWarrior',.72,130,36,15,2),
  yabby:K('ヤビー','crab','yabby',.58,62,38,13,1),
  platy:K('カモノハシ','platy','platy',.66,52,52,13,1),
  archer:K('テッポウウオ','fish','archer',.6,44,44,11,1,'shoot'),
  ghost:K('ゴーストコウモリ','bat','ghost',.58,30,74,11,1,'fly'),
  turtle:K('ナガクビガメ','turtle','turtle',.7,170,26,15,2),
  thorny:K('モロクトカゲ','croc','thorny',.52,60,44,15,1),
  redroo:K('アカカンガルー','roo','redroo',.72,96,62,16,2,'hop'),
  emu:K('エミュー','emu','emu',.66,62,84,14,1,'fast'),
  taipan:K('ナイリクタイパン','snake','taipan',.75,56,60,17,1),
  scorp:K('サソリ','scorp','scorp',.62,70,42,16,1),
  galah:K('モモイロインコ','eagle','galah',.5,30,70,11,1,'fly'),
  thyla:K('フクロオオカミ','thyla','thyla',.74,96,68,17,2,'charge'),
  procop:K('プロコプトドン','roo','procop',.9,230,46,21,2,'hop'),
  genyo:K('ゲニオルニス','emu','genyo',.86,170,64,19,2,'fast'),
  meio:K('メイオラニア','hturtle','meio',.82,330,26,21,2),
  wonambi:K('ウォナンビ','snake','wonambi',.92,150,48,19,2),
  quink:K('クインカナ','croc','quink',.75,165,60,20,2,'charge'),
  thyleo:K('フクロライオン','lion','thyleo',.76,190,62,21,2,'charge'),
  // 眠らない 貯蔵庫の ロボット（3の 絵）
  rClean:K('そうじロボ','robot','clean',.5,15,40,11,0),
  rCarry:K('はこびロボ','robot','carry',.5,60,32,15,1),
  rPump:K('ポンプロボ','robot','pump',.5,42,30,12,1,'shoot'),
  rFreeze:K('れいぞうロボ','robot','freeze',.52,92,28,16,1),
  rVolt:K('はつでんロボ','robot','volt',.5,32,50,14,0,'charge'),
  rGuard:K('みまわりロボ','robot','guard',.54,78,44,17,1),
};
// 金の ハリモグラ：にげる。たおすと 光る宝箱（1作目の「メタル枠」から）
const GOLD=K('おうごんハリモグラ','echidna','goldE',.95,90,66,0,2,'flee',{dex:'goldEchidna'});
// ---- ぬし。moves：charge 突進／stomp とびのり／ring 輪の たま／aim ねらいうち／call よぶ／rain ふってくる ----
const BOSSES={
  dingoB:K('ディンゴのおやぶん','dingo','dboss',1.7,1150,50,16,3,'boss',{moves:['charge','call','charge'],call:'dingo',dex:'boss10'}),
  crocB:K('イリエワニのぬし','croc','crocB',1.7,3700,44,22,3,'boss',{moves:['charge','ring','stomp'],dex:'boss20'}),
  drop:K('ドロップベア','koala','koala',2.2,10500,50,26,3,'boss',{moves:['stomp','rain','charge','stomp','ring'],dex:'dropbear'}),
  antQ:K('ツムギアリの女王','ant','antQ',1.9,1200,46,16,3,'boss',{moves:['call','aim','charge'],call:'wantr',dex:'boss5'}),
  kMageB:K('コアラのだいまどうし','koala','kMageB',1.8,3300,40,20,3,'boss',{moves:['ring','rain','aim'],dex:'boss15'}),
  codB:K('マーレーコッドのおおぬし','fish','codB',2,6500,52,24,3,'boss',{moves:['charge','rain','charge'],dex:'boss30'}),
  opalB:K('オパールのうみりゅう','plesio','opal',1.7,9500,46,25,3,'boss',{moves:['ring','charge','aim'],dex:'boss40'}),
  mega:K('メガラニア','croc','megal',2.3,22000,56,30,3,'boss',{moves:['charge','stomp','ring','charge','rain'],dex:'boss50'}),
  vaultB:K('きんこロボ','robot','vault',1.5,2200,40,18,3,'boss',{moves:['ring','charge','aim'],rob:1}),
  farmB:K('しゅうかくロボ','robot','farm',1.6,7000,48,25,3,'boss',{moves:['charge','call','rain'],call:'rClean',rob:1}),
  minori:K('大収穫機 ミノリ','minori','minori',1.5,24000,44,31,3,'boss',{moves:['rain','charge','ring','call','stomp','aim'],call:'rCarry',rob:1}),
};
// ---- 場所。w＝出てくる どうぶつ：[はじまる 秒,[[名前,出やすさ]…],めざす 数,1回に 出る 数] ----
const RUN_LEN=480;   // 予定表の 長さ。下の 2つで 縮めて、本当は 3分半 ＋ ぬし戦。1回 5分くらいに する（持ち主の 方針 2026-12-19）
const GS=1.2,TS=1.9;  // GS：動き ぜんぶの 速さ／TS：予定（出てくる 順番・かたさ）の 進む 速さ
const secs=t=>t/GS/TS; // 予定表の 時間 → 本当の 秒（画面に 出すのは こちら）
const STAGES={
  field:{n:'収穫祭の 畑',sub:'夜明けまで 畑を まもる',lv:'やさしい',hp:1.4,dmg:1.2,bgm:'gField',won:1,left:'夜明けまで',
    w:[[0,[['ant',4]],9,2],[30,[['ant',4],['fox',3]],16,3],[70,[['fox',3],['ant',3],['tiger',1]],20,3],[110,[['spider',2],['ant',2],['tiger',1],['goanna',1]],26,3],[160,[['goanna',2],['spider',3],['toad',1]],32,4],
       [210,[['koala',2],['ffox',4],['toad',1]],44,5],[260,[['koala',2],['kooka',1],['goanna',3]],48,5],[310,[['dingo',2],['ffox',4],['crab',1]],58,6],[360,[['eagle',2],['dingo',2],['koala',3]],66,6],[420,[['devil',3],['dingo',2],['frill',3],['eagle',1]],80,8]],
    ev:[[55,'swarm','ffox',12,'オオコウモリの 群れが 来る'],[92,'gold'],[135,'ring','ant',16,'アリに かこまれた'],[160,'boss','dingoB'],[230,'gold'],[255,'swarm','fox',18,'アカギツネの 群れが 来る'],[285,'ring','koala',16,'コアラに かこまれた'],[320,'boss','crocB'],[385,'gold'],[400,'swarm','eagle',12,'オナガイヌワシの 群れが 来る'],[440,'ring','toad',24,'カエルに かこまれた'],[480,'last','drop']]},
  hole:{n:'地下50階の 大きな穴',sub:'床が くずれて、5つの 層を おりていく',lv:'ふつう',hp:1.55,dmg:1.6,xp:.72,bgm:'dungeon',won:1.5,left:'いちばん 底まで',need:'field',layers:1,
    w:[[0,[['wantr',4],['ant',2]],12,3],[40,[['spider',3],['ffox',3],['wantr',2]],24,4],
       [96,[['kMage',1],['devil',2],['tiger',3]],30,4],[140,[['devil',2],['kWarrior',1],['ffox',4]],40,5],
       [192,[['yabby',3],['platy',3]],40,5],[240,[['archer',1],['ghost',4],['turtle',1],['yabby',2]],50,6],
       [288,[['thorny',3],['galah',4]],52,6],[335,[['redroo',2],['emu',2],['scorp',3],['taipan',2]],62,6],
       [384,[['thyla',3],['wonambi',1]],56,6],[425,[['thyleo',1],['genyo',2],['procop',1],['quink',1],['thyla',3]],72,7]],
    ev:[[30,'ring','wantr',20,'アリに かこまれた'],[60,'gold'],[80,'boss','antQ'],[125,'swarm','ffox',22,'オオコウモリの 群れが 来る'],[172,'boss','kMageB'],[215,'gold'],[230,'ring','yabby',22,'ヤビーに かこまれた'],[268,'boss','codB'],[310,'swarm','emu',16,'エミューの 群れが 来る'],[330,'gold'],[364,'boss','opalB'],[405,'gold'],[440,'swarm','thyla',18,'フクロオオカミの 群れが 来る'],[480,'last','mega']]},
  vault:{n:'眠らない 貯蔵庫',sub:'作物を 集めつづける 機械を とめる',lv:'むずかしい',hp:2,dmg:1.8,bgm:'gVault',won:2,left:'いちばん 奥まで',need:'hole',bound:250,
    w:[[0,[['rClean',4]],13,3],[35,[['rClean',5],['rVolt',1]],20,4],[80,[['rCarry',1],['rClean',5],['rVolt',1]],28,4],[130,[['rPump',1],['rCarry',3],['rVolt',2]],38,5],[180,[['rFreeze',2],['rClean',5],['rVolt',3]],46,5],
       [240,[['rGuard',3],['rPump',1],['rClean',4]],54,6],[300,[['rGuard',3],['rFreeze',2],['rVolt',3]],62,6],[360,[['rGuard',4],['rCarry',3],['rPump',1]],70,7],[420,[['rGuard',4],['rVolt',4],['rFreeze',3],['rPump',1]],84,8]],
    ev:[[50,'gold'],[70,'swarm','rVolt',12,'はつでんロボが なだれこむ'],[110,'dark',0,0,'明かりが 消えた'],[160,'boss','vaultB'],[205,'gold'],[225,'ring','rClean',26,'ロボに かこまれた'],[275,'dark',0,0,'明かりが 消えた'],[320,'boss','farmB'],[375,'gold'],[395,'swarm','rCarry',16,'はこびロボが なだれこむ'],[430,'dark',0,0,'明かりが 消えた'],[445,'ring','rGuard',20,'ロボに かこまれた'],[480,'last','minori']]},
};
// 地下の 層（2の 5つの 層と 曲を そのまま つかう）
const LAYERS=[{f:1,n:'巣穴の層',ts:0,bgm:'dungeon'},{f:11,n:'ユーカリの根の層',ts:1,bgm:'dungeon2'},{f:21,n:'地下水脈の層',ts:2,bgm:'dungeon3'},{f:31,n:'オパールの層',ts:3,bgm:'dungeon4'},{f:41,n:'太古の層',ts:4,bgm:'dungeon5'}];

// ---- 図鑑の ロボットの 文（ゲームの 空想と わかる ように 書く）----
const DEX_ROBOT={rClean:'床を みがきつづける 古い ロボット。',rCarry:'箱を はこびつづける 古い ロボット。',rPump:'水を おくる 古い ロボット。水の たまを とばす。',rFreeze:'作物を ひやして 長もち させる 古い ロボット。',rVolt:'電気を つくる 古い ロボット。ためてから 突っこむ。',rGuard:'貯蔵庫を 見まわる 古い ロボット。',vaultB:'貯蔵庫の とびらを まもる 大きな ロボット。',farmB:'作物を かりとる 大きな ロボット。',minori:'作物を 集めて しまいつづける 機械。いちばん 古い 命令を まもっている。'};
const ORDER=['ant','wantr','fox','spider','goanna','tiger','toad','koala','ffox','kooka','crab','dingo','frill','eagle','devil','goldEchidna','boss10','boss20','dropbear','kMage','kWarrior','yabby','platy','archer','ghost','turtle','thorny','galah','redroo','emu','scorp','taipan','thyla','wonambi','genyo','procop','quink','thyleo','boss5','boss15','boss30','boss40','boss50','rClean','rVolt','rCarry','rPump','rFreeze','rGuard','vaultB','farmB','minori'];
// 2の 図鑑の「この穴」は、外伝では 場所が ちがう ことが あるので 言いかえる。操作の ちがう 文も 直す
const DEX_FIX={dropbear:'「木の上から 人に 飛びかかる、こわい コアラ」というのは、オーストラリアで 旅行者を からかうための 作り話。本物の コアラは おとなしい。1作目の さいごの ぬし。',
  boss10:'ディンゴの 群れの リーダー。ディンゴは 家族で 群れを つくって くらすことが 多い。',boss20:'水べを おさめる 大きな イリエワニ。イリエワニは、いま 生きている 爬虫類の 中で いちばん 大きい。',
  koala:'ユーカリの葉は 栄養が 少なく、消化に 手間が かかる。そのため 1日 18〜22時間ほど 眠って 力を 節約する。本物の コアラは おとなしく、作物を ぬすみに 来たりは しない。',
  kooka:'笑い声のような 鳴き声は、なわばりを 知らせるための もの。家族で いっしょに 鳴くことが 多い。'};
const dexText=id=>DEX_ROBOT[id]?DEX_ROBOT[id]+'（ゲームの 空想）':(DEX_FIX[id]||DEX[id]||'');
const dexDef=id=>{for(const k in BOSSES)if((BOSSES[k].dex||k)===id)return BOSSES[k];return id==='goldEchidna'?GOLD:MOBS[id];};
