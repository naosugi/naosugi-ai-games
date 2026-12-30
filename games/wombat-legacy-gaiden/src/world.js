// ===== 3.0で 足した もの：わざ・道具・どうぶつ・場所・たのみごと =====
// ---- わざ ----
Object.assign(WEAPONS,{
  ice:{n:'こおりの かけら',pair:'water',evo:'まっしろ ふぶき',evoT:'まわり ぜんぶへ ふきつけて こおらせる',desc:'おうぎ形に とばす。相手が おそくなり、ときどき こおる',
    L:[{d:9,cd:1.1,n:5,r:5,t:'5つ とばす'},{d:14,cd:1.05,n:7,r:5,t:'かけら +2・威力 アップ'},{d:20,cd:1,n:8,r:6,t:'かけら +1・威力 アップ'},{d:26,cd:.9,n:10,r:6,t:'かけら +2・威力 アップ'}],E:{d:30,cd:.75,n:18,r:8}},
  quake:{n:'だいちの いちげき',pair:'drum',evo:'だいちの おたけび',evoT:'3つの 向きへ 地面が つき出る',desc:'相手の 方へ 地面が つぎつぎ つき出て、ふらつかせる',
    L:[{d:69,cd:1.7,n:4,r:17,t:'4つ つき出る'},{d:99,cd:1.6,n:5,r:18,t:'つき出る 数 +1・威力 アップ'},{d:132,cd:1.45,n:6,r:20,t:'つき出る 数 +1・威力 アップ'},{d:174,cd:1.3,n:7,r:22,t:'つき出る 数 +1・威力 アップ'}],E:{d:186,cd:1.2,n:7,r:26}},
  cuke:{n:'きゅうり ブーメラン',pair:'feather',evo:'大きゅうり ブーメラン',evoT:'大きく なって、2回 行って もどる',desc:'行きと 帰りで 2回 あたる',
    L:[{d:24,cd:1.5,n:1,r:11,t:'1本 なげる'},{d:32,cd:1.4,n:2,r:11,t:'きゅうり +1・威力 アップ'},{d:38,cd:1.3,n:3,r:12,t:'きゅうり +1・威力 アップ'},{d:44,cd:1.2,n:4,r:13,t:'きゅうり +1・威力 アップ'}],E:{d:50,cd:1.2,n:4,r:20}},
  egg:{n:'ナスばくだん',pair:'pot',evo:'ナスだらけ ばくだん',evoT:'はじけた あと、小さな ナスが もう3つ はじける',desc:'相手の 多い ところで はじけて、ふきとばし 目を まわす',
    L:[{d:125,cd:1.44,n:1,r:38,t:'1つ なげる'},{d:175,cd:1.37,n:1,r:45,t:'威力と 広さ アップ'},{d:215,cd:1.3,n:2,r:47,t:'ナス +1・威力 アップ'},{d:251,cd:1.15,n:2,r:54,t:'威力と 広さ アップ・はやくなる'}],E:{d:307,cd:1.08,n:2,r:60}},
  radish:{n:'ラディッシュ ミサイル',pair:'glove',evo:'大ラディッシュ ミサイル',evoT:'大きな ラディッシュが つきぬけて、さいごに はじける',desc:'まっすぐ つきぬける',
    L:[{d:75,cd:1.5,n:1,r:10,t:'1本 とばす'},{d:105,cd:1.4,n:1,r:12,t:'威力と 大きさ アップ'},{d:128,cd:1.3,n:2,r:12,t:'ラディッシュ +1・威力 アップ'},{d:165,cd:1.15,n:2,r:14,t:'威力と 大きさ アップ'}],E:{d:195,cd:1.1,n:3,r:22}},
  whirl:{n:'つむじ風',pair:'bell',evo:'大たつまき',evoT:'大きな たつまきが 2つ。作物も すいよせる',desc:'うろうろして 相手を すいよせる',
    L:[{d:30,cd:3.36,n:1,r:24,dur:3.4,t:'1つ 出る'},{d:42,cd:3.2,n:1,r:29,dur:3.8,t:'威力と 広さ アップ'},{d:53,cd:3.04,n:2,r:30,dur:4,t:'つむじ風 +1・威力 アップ'},{d:66,cd:2.8,n:2,r:35,dur:4.4,t:'威力と 広さ アップ'}],E:{d:84,cd:2.72,n:2,r:50,dur:4.6}},
});
// はじめから 16しゅるい 出ると、進化の 組み合わせが そろわない。場所を クリアする たびに 1つ ふやす
const WUN={cuke:'field',radish:'forest',whirl:'coast',quake:'hole',egg:'koala',ice:'snow'};
const wOpen=k=>!WUN[k]||!!SV.clear[WUN[k]],pOpen=p=>{for(const k in WEAPONS)if(WEAPONS[k].pair===p)return wOpen(k);return true;};
Object.assign(WT,{ice:'many',cuke:'many',whirl:'many',quake:'big',egg:'big',radish:'big'});
Object.assign(PASSIVES,{
  water:{n:'まほうの しずく',t:'「とれたて」の 時間 +35%',fresh:.35},
  drum:{n:'木の たいこ',t:'ぬし・番人・ハリモグラへの ダメージ +15%',bigd:.15},
  feather:{n:'コトドリの はね',t:'穴ほりの 待ち時間 -10%',digc:.1},
  pot:{n:'大なべ',t:'ごちそうの 時間 +30%・さいだいHP +6%',feast:.3,hp:.06},
  glove:{n:'おそろいの 手ぶくろ',t:'仲間の 威力 +13%',allyp:.13},
  bell:{n:'かねの すず',t:'いいものが 出る 間 -12%・ひろう ウォン +10%',luck:.12,wonp:.1},
});
// ---- どうぶつ・ロボット ----
Object.assign(MOBS,{
  honey:K('ミツツボアリ','ant','honey',.62,11,38,7,0),lyre:K('コトドリ','eagle','lyre',.58,30,50,10,1,'shoot'),
  octo:K('タコ','octo','octo',.62,52,34,12,1,'shoot'),ssnake:K('ウミヘビ','snake','sea',.72,30,56,12,0,'fast'),ray:K('エイ','ray','ray',.7,42,66,12,1,'charge'),rakali:K('ラカリ','rat','rakali',.62,24,64,9,0,'fast'),cod:K('マーレーコッド','fish','cod',.72,74,42,13,1),
  glow:K('ツチボタル','glow','glow',.5,16,44,9,0,'fly'),bilby:K('ミミナガバンディクート','bilby','bilby',.6,22,66,9,0,'hop'),shingle:K('マツカサトカゲ','croc','shingle',.56,84,28,13,1),
  kPriest:K('そうりょコアラ','koala','kPriest',.68,56,34,11,1,'chase',{heal:1}),kSinger:K('歌い手コアラ','koala','kSinger',.68,50,36,11,1,'chase',{cheer:1}),kKarate:K('空手家コアラ','koala','kKarate',.7,56,54,12,1,'charge'),kPoison:K('毒使いコアラ','koala','kPoison',.68,54,34,12,1,'shoot'),
  rWind:K('そうふうロボ','robot','wind',.5,44,36,13,1,'shoot'),rKeep:K('みずやりロボ','robot','keeper',.5,64,40,15,1),rGate:K('とびらロボ','robot','gate',.54,130,26,18,2),
  tower:K('おうえんの やぐら','tower','tower',1,260,0,0,2,'tower',{dex:'tower'}),
});
const MV=(...m)=>({moves:m});
Object.assign(BOSSES,{
  toadB:K('オオヒキガエルの ぬし','toad','toad',2,1200,50,16,3,'boss',{...MV('stomp','call','stomp'),call:'toad',dex:'toadB'}),
  lyreB:K('コトドリの ぬし','eagle','lyre',1.8,3800,56,21,3,'boss',{...MV('spiral','charge','aim'),dex:'lyreB'}),
  tigerB:K('タイガースネークの ぬし','snake','tiger',2.4,11500,54,26,3,'boss',{...MV('dive','charge','spiral','dive','rain'),dex:'tigerB'}),
  tideB:K('しおだまりの ぬし','crab','tide',1.9,1250,40,17,3,'boss',{...MV('charge','aim','stomp'),dex:'tideB'}),
  rayB:K('エイの ぬし','ray','ray',1.9,3900,60,21,3,'boss',{...MV('charge','dive','charge'),dex:'rayB'}),
  octoB:K('オオダコの ぬし','octo','octo',2.3,12000,44,26,3,'boss',{...MV('spiral','rain','call','stomp','ring'),call:'octo',dex:'octoB'}),
  kKarB:K('コアラの 武道家','koala','kKarate',1.9,1500,62,18,3,'boss',{...MV('charge','stomp','charge'),dex:'kKarB'}),
  kIdlB:K('コアラの アイドル','koala','kIdl',1.9,4300,46,21,3,'boss',{...MV('call','spiral','ring'),call:'kSinger',dex:'kIdlB'}),
  kingB:K('コアラの 大けんじゃ','koala','koalaG',2.3,13500,48,27,3,'boss',{...MV('spiral','rain','call','ring','stomp'),call:'kWarrior',dex:'kingB'}),
  platyB:K('カモノハシの ぬし','platy','platyB',1.9,1400,54,17,3,'boss',{...MV('dive','charge','dive'),dex:'boss25'}),
  // ハリモグラは「おうごんハリモグラ」だけの 特別な 相手に する（ふつうの むれや ぬしには 出さない）
  shadowB:K('かげディンゴの ぬし','dingo','shadow',2,4400,58,21,3,'boss',{...MV('dive','charge','spiral'),dex:'shadowB'}),
  devilB:K('タスマニアデビルの ぬし','devil','devil',2.3,13500,62,27,3,'boss',{...MV('charge','stomp','call','charge','spiral'),call:'devil',dex:'devilB'}),
  emuB:K('エミューの 大しょう','emu','emu',1.8,1500,74,18,3,'boss',{...MV('charge','charge','call'),call:'emu',dex:'emuB'}),
  redB:K('アカカンガルーの チャンピオン','roo','redrooB',1.8,4800,58,22,3,'boss',{...MV('stomp','stomp','charge'),dex:'boss35'}),
  taipanB:K('ナイリクタイパンの ぬし','snake','taipan',2.5,15000,58,28,3,'boss',{...MV('dive','aim','charge','dive','spiral'),dex:'taipanB'}),
  gateB:K('大とびらロボ','robot','gate',1.5,2100,36,18,3,'boss',{...MV('aim','ring','charge'),rob:1}),
  windB:K('大そうふうロボ','robot','wind',1.6,6200,46,24,3,'boss',{...MV('spiral','rain','charge'),rob:1}),
  voltB:K('だいはつでんロボ','robot','volt',1.9,21000,48,30,3,'boss',{...MV('rain','spiral','charge','ring','call','stomp'),call:'rVolt',rob:1}),
  meioB:K('メイオラニアの ぬし','hturtle','meio',1.8,2300,36,20,3,'boss',{...MV('charge','ring','stomp'),dex:'meioB'}),
  leoB:K('フクロライオンの ぬし','lion','thyleoB',1.9,6800,66,25,3,'boss',{...MV('charge','call','charge','stomp'),call:'thyleo',dex:'boss45'}),
  procB:K('プロコプトドンの 大王','roo','procop',2.3,24000,56,31,3,'boss',{...MV('stomp','charge','stomp','spiral','call'),call:'procop',dex:'procB'}),
});
// ---- 場所。gim＝その 場所だけの しかけ ----
// 予定は どこも 同じ 流れ（かこむ→金→ぬし→むれ→ぬし→金→さいご）。ちがいは しかけと 相手で 出す
const EVS=(b1,b2,last,sw,rg,sw2,tx)=>[[45,'swarm',sw,14,tx[0]],[90,'gold'],[130,'ring',rg,18,'かこまれた'],[160,'boss',b1],[212,'gold'],[245,'swarm',sw,20,tx[0]],[285,'ring',rg,20,'かこまれた'],[320,'boss',b2],[372,'gold'],[400,'swarm',sw2,18,tx[1]],[440,'ring',rg,24,'かこまれた'],[480,'last',last]];
const BASE_ST=Object.assign({},STAGES);for(const k in STAGES)delete STAGES[k];
BASE_ST.field.last='drop';BASE_ST.hole.last='mega';BASE_ST.vault.last='minori';BASE_ST.field.gx='しかけなし。はじめての 冒険に';BASE_ST.hole.gx='床が くずれて 5つの 層を おりる';BASE_ST.vault.gx='ときどき 明かりが 消える';
Object.assign(STAGES,{
  field:BASE_ST.field,
  forest:{n:'ユーカリの 深い 森',sub:'木の 上から コアラが 落ちてくる',gx:'落ちてくる コアラ・はじける キノコ',lv:'ふつう',hp:1.35,dmg:1.35,xp:.9,bgm:'gForest',won:1.2,need:'field',gim:'forest',col:[8,26,24],la:.7,lm:.14,last:'tigerB',
    w:[[0,[['honey',4],['ant',2]],10,2],[40,[['rakali',3],['honey',3]],18,3],[80,[['tiger',2],['rakali',3]],24,3],[130,[['lyre',1],['tiger',2],['shingle',1]],30,4],[180,[['glow',4],['shingle',1],['spider',3]],40,5],[240,[['koala',3],['glow',4],['lyre',1]],48,5],[310,[['frill',3],['koala',3],['kooka',1]],58,6],[370,[['goanna',3],['frill',3],['glow',3]],66,6],[425,[['perentie',2],['devil',3],['glow',4]],78,8]],
    ev:EVS('toadB','lyreB','tigerB','ffox','koala','frill',['オオコウモリの 群れが 来る','エリマキトカゲの 群れが 来る'])},
  coast:{n:'しおだまりの 海岸',sub:'大波が なにもかも おしながす',gx:'大波。作物や ウォンも うちあげる',lv:'ふつう',hp:1.35,dmg:1.4,xp:.9,bgm:'gCoast',won:1.2,need:'field',gim:'coast',col:[10,24,70],la:.5,lm:.1,last:'octoB',
    w:[[0,[['rakali',4]],10,2],[40,[['ssnake',3],['rakali',3]],18,3],[85,[['crab',1],['ssnake',3]],24,3],[130,[['crab',2],['ray',2],['ssnake',2]],30,4],[185,[['octo',1],['crab',2],['ray',3]],40,5],[245,[['archer',1],['ray',3],['cod',3]],48,5],[310,[['turtle',1],['octo',1],['ssnake',5]],58,6],[370,[['cod',3],['ray',4],['turtle',1]],66,6],[425,[['croc',1],['ray',4],['octo',1],['cod',3]],76,8]],
    ev:EVS('tideB','rayB','octoB','ssnake','crab','ray',['ウミヘビの 群れが 来る','エイの 群れが 来る'])},
  hole:BASE_ST.hole,
  koala:{n:'コアラの 王国',sub:'やぐらの おうえんで 相手が 強くなる',gx:'おうえんの やぐら。こわすと ほうび',lv:'ふつう',hp:1.55,dmg:1.45,xp:.85,bgm:'gKoala',won:1.5,need:'forest',gim:'koala',col:[40,16,50],la:.5,lm:.08,last:'kingB',
    w:[[0,[['bilby',3],['koala',1]],9,2],[40,[['koala',4],['bilby',3]],16,3],[90,[['koala',4],['kPriest',1],['bilby',2]],23,3],[135,[['kMage',1],['koala',5],['kKarate',1]],30,4],[185,[['kSinger',1],['kWarrior',1],['koala',3]],40,5],[245,[['kPoison',1],['kKarate',2],['koala',3],['kPriest',1]],46,5],[310,[['kWarrior',2],['kSinger',1],['kKarate',3]],56,6],[370,[['kMage',1],['kWarrior',2],['kPriest',1],['kKarate',3]],64,6],[425,[['kWarrior',3],['kKarate',4],['kPoison',1],['kSinger',1]],76,8]],
    ev:EVS('kKarB','kIdlB','kingB','koala','koala','kKarate',['コアラの とつげき','空手家コアラの とつげき'])},
  snow:{n:'雪の 山',sub:'足が すべる。大きな 雪玉が ころがる',gx:'すべる 足・ころがる 雪玉',lv:'ふつう',hp:1.5,dmg:1.28,xp:.92,bgm:'gSnow',won:1.5,need:'coast',gim:'snow',col:[30,46,100],la:.5,lm:.1,last:'devilB',
    w:[[0,[['bilby',4]],10,2],[40,[['fox',3],['bilby',3]],18,3],[85,[['platy',1],['fox',4]],24,3],[130,[['platy',3],['fox',4]],30,4],[185,[['dingo',2],['platy',2],['fox',3]],38,5],[245,[['kooka',1],['dingo',3],['lyre',1],['fox',2]],44,5],[310,[['devil',2],['platy',2],['dingo',2]],54,6],[370,[['eagle',2],['devil',3],['dingo',2]],64,6],[425,[['devil',4],['redroo',1],['eagle',2]],76,8]],
    ev:EVS('platyB','shadowB','devilB','fox','fox','dingo',['アカギツネの 群れが 来る','ディンゴの 群れが 来る'])},
  desert:{n:'まっかな 砂漠',sub:'砂あらしに 流され、流砂に 足を とられる',gx:'砂あらし・流砂',lv:'むずかしい',hp:1.8,dmg:1.62,xp:.8,bgm:'gDesert',won:1.8,need:'hole',gim:'desert',col:[70,20,20],la:.46,lm:.06,last:'taipanB',
    w:[[0,[['bilby',4]],12,3],[40,[['galah',3],['bilby',3]],20,3],[85,[['thorny',2],['galah',3]],28,4],[130,[['scorp',2],['thorny',2],['bilby',3]],36,4],[185,[['emu',2],['shingle',2],['scorp',2]],44,5],[245,[['taipan',2],['emu',2],['galah',4]],52,5],[310,[['redroo',2],['scorp',3],['shingle',2]],60,6],[370,[['perentie',2],['redroo',2],['taipan',3]],68,6],[425,[['redroo',3],['emu',3],['perentie',2],['taipan',3]],80,8]],
    ev:EVS('emuB','redB','taipanB','galah','scorp','emu',['モモイロインコの 群れが 来る','エミューの 群れが 来る'])},
  vault:BASE_ST.vault,
  lab:{n:'草の むした 研究所',sub:'古い 見はりの 光が はしる',gx:'光の すじ。相手にも あたる',lv:'むずかしい',hp:2.05,dmg:1.8,xp:1.04,bgm:'gLab',won:2.2,need:'vault',gim:'lab',bound:250,ts:7,col:[10,30,16],la:.54,lm:.06,last:'voltB',
    w:[[0,[['rClean',4]],12,3],[40,[['rKeep',1],['rClean',5]],20,4],[85,[['rWind',1],['rKeep',2],['rClean',5]],26,4],[130,[['rWind',1],['rVolt',3],['rKeep',2]],36,5],[185,[['rGate',1],['rVolt',3],['rKeep',2]],44,5],[245,[['rPump',1],['rKeep',4],['rVolt',2]],52,6],[310,[['rGate',1],['rGuard',3],['rWind',1]],60,6],[370,[['rGuard',4],['rKeep',3],['rPump',1]],70,7],[425,[['rGate',2],['rGuard',4],['rVolt',4],['rWind',1]],82,8]],
    ev:EVS('gateB','windB','voltB','rClean','rClean','rVolt',['みがきロボが なだれこむ','はつでんロボが なだれこむ'])},
  valley:{n:'太古の 谷',sub:'大きな けものが むれで かけぬける',gx:'大行進。赤い 道から よけよう',lv:'とても むずかしい',hp:1.35,dmg:1.3,xp:.95,bgm:'gValley',won:2.5,need:'desert',gim:'valley',col:[50,30,10],la:.5,lm:.06,last:'procB',
    w:[[0,[['bilby',4]],11,3],[40,[['bilby',4],['goanna',1]],18,3],[85,[['goanna',2],['bilby',4]],24,4],[130,[['thyla',1],['goanna',3],['bilby',3]],28,4],[185,[['thyla',1],['goanna',3],['wonambi',1]],36,5],[245,[['thyla',2],['genyo',1],['goanna',2],['perentie',1]],42,5],[310,[['quink',1],['thyla',2],['wonambi',1],['perentie',1]],48,6],[370,[['procop',1],['thyleo',1],['thyla',4]],56,6],[425,[['procop',1],['thyleo',2],['quink',1],['genyo',2],['meio',1]],64,7]],
    ev:EVS('meioB','leoB','procB','bilby','thyla','genyo',['ミミナガバンディクートの 群れが 来る','ゲニオルニスの 群れが 来る'])},
  gold:{n:'おうごんの 丘',sub:'ハリモグラだけの 丘。時間いっぱい 追いかける',gx:'「金の きっぷ」が 1まい いる',lv:'ごほうび',hp:1,dmg:.5,bgm:'gGold',won:1,need:'field',gim:'gold',col:[70,40,10],la:.3,lm:0,len:215,tix:1,gv:40,
    w:[[0,[['bilby',4],['honey',3]],8,2],[100,[['bilby',4],['honey',3]],16,3]],ev:[]},
  endless:{n:'おわらない 夜',sub:'夜は 明けない。どこまで 行けるか',gx:'しかけが つぎつぎ かわる',lv:'はてなし',hp:1.5,dmg:1.5,xp:.9,bgm:'gField',won:1.3,open:s=>Object.keys(s.clear).length>=6,openT:'6つの 場所を クリアすると 行ける',endless:1,col:[26,8,60],la:.66,lm:.16,w:[[0,[['ant',4]],9,2]],ev:[]},
});
const stLen=S=>S.endless?1e9:S.len||RUN_LEN;
// おわらない 夜の 予定：いままでの 場所の むれと ぬしを、種（seed）から 並べる（保存して つづきから でも 同じに なる）
// 320（本当は 2分半）ごとに 景色と しかけが かわる
const BIO_T=320,BIO=['field','forest','coast','koala','snow','desert','valley'];
function endlessPlan(seed){const r=rng(seed|0),w=[],ev=[],bio=['field'],B=['dingoB','toadB','tideB','kKarB','platyB','emuB','crocB','lyreB','rayB','kIdlB','shadowB','redB','leoB','kingB','octoB','tigerB','devilB','taipanB','procB','mega','drop'];
  while(bio.length<24){const L=BIO.slice(1).sort((a,b)=>h2(a.length*7+bio.length,a.charCodeAt(0),seed|0)-h2(b.length*7+bio.length,b.charCodeAt(0),seed|0));for(const k of L)if(k!==bio[bio.length-1])bio.push(k);}
  for(let i=0;i<96;i++){const S=STAGES[bio[Math.min(23,i*80/BIO_T|0)]],k=Math.min(S.w.length-1,Math.floor(i*.9+r()*2)),W=S.w[k],m=W[1][r()*W[1].length|0][0],t=i*80;w.push([t,W[1],Math.min(95,10+i*12),Math.min(8,2+i)]);
    if(i%2)ev.push([t+20,'boss',B[Math.min(B.length-1,(i/2|0)+(r()*8|0))]]);else if(i){ev.push([t+22,'gold']);ev.push([t+48,r()<.5?'ring':'swarm',MOBS[m].spd?m:W[1][0][0],18,'むれが 来る']);}}
  return {w,ev,bio};}
const HARD={hp:1.65,dmg:1.35,won:1.7};
// 3.3で 弱い 職業を、3.5で 弱い わざを 底上げした ぶん、相手も 全体に 強くする（道具屋で 育てる 意味を のこす）。場所ごとの 数字は その前の 値
const LIFT={hp:1.9,dmg:1.42};
// v3.11 後半の 場所（持ち主「人間だと 簡単すぎる」「買ったら 楽に なるで 良い。操作に 不慣れな 人が 勝てるように」
// 「うまい 人は お金を 貯めやすい（後半の レベルアップは ウォンに なる）ので、想定より 強化が 進む」）。
// うまい 人は 後半までに 道具屋を ほぼ 買いきる ものと して、その 強さで ちょうど よく なる ように 相手を 強くする。
// 強化が 少ない 人は、道具屋で 買えば 楽に なる（買った ぶん 相手が 強く なる しくみは 入れない）
const LATE={koala:[1.7,1.45],snow:[1.55,1.4],desert:[1.65,1.45],vault:[1.55,1.4],lab:[1.8,1.55],valley:[1.7,1.5],endless:[1.35,1.3]};
const lateScale=id=>LATE[id]||[1,1];
function makeStage(id,hard,seed){const S=Object.assign({},STAGES[id]);if(id!=='gold'){S.hp*=LIFT.hp;S.dmg*=LIFT.dmg;const q=lateScale(id);S.hp*=q[0];S.dmg*=q[1];}if(S.endless)Object.assign(S,endlessPlan(seed));if(hard){S.hp*=HARD.hp;S.dmg*=HARD.dmg;S.won*=HARD.won;}return S;}

// ---- 図鑑 ----
const FIC='（ゲームの 空想）';
Object.assign(DEX_ROBOT,{rWind:'風を おくる 古い ロボット。空気の たまを とばす。',rKeep:'草に 水を やりつづける 古い ロボット。',rGate:'とびらを まもる かたい ロボット。',gateB:'研究所の 入口を ふさぐ 大きな ロボット。',windB:'大きな 風で なんでも ふきとばす ロボット。',voltB:'研究所に 電気を おくりつづける 大きな ロボット。',tower:'コアラたちが 上で おうえんする やぐら。近くの 相手が はやくなり、元気に なる。',kKarB:'空手を きわめた コアラ。',kIdlB:'王国で いちばん 人気の コアラ。歌で 仲間を よぶ。',kingB:'コアラの 王国を おさめる 大けんじゃ。',shadowB:'雪の 山の かげに すむ ディンゴ。夜の かげに もぐって、うしろから あらわれる。'});
Object.assign(DEX_FIX,{toadB:'オオヒキガエルは もともと オーストラリアに いなかった。1935年に 害虫を へらす ために 持ちこまれ、ふえすぎて 問題に なっている。',lyreB:'コトドリは、ほかの 鳥の 声や まわりの 音を まねるのが とても うまい。',tigerB:'タイガースネークは 毒ヘビ。体の しまもようが トラに にている ことから 名前が ついた。',
  tideB:'カニは、かたい からを ぬいで（脱皮）大きく なる。',rayB:'エイは サメに 近い なかま。ほねは かたい 骨ではなく、やわらかい 軟骨で できている。',octoB:'タコには 心臓が 3つ ある。腕は 8本。',devilB:'タスマニアデビルは あごの 力が とても 強く、えものを ほねまで 食べる。',emuB:'エミューは 飛べない 大きな 鳥。走るのが はやい。卵を あたためるのは オスの 役目。',
  taipanB:'ナイリクタイパンの 毒は、陸の ヘビの 中で いちばん 強いと いわれる。おとなしくて、人の 前には めったに 出てこない。',meioB:'メイオラニアは 絶滅した 大きな 陸の カメ。頭に 角が あった。',procB:'プロコプトドンは 絶滅した カンガルーの なかま。知られている 中で いちばん 大きい。'});
ORDER.splice(ORDER.indexOf('rClean'),0,'honey','lyre','rakali','glow','octo','ssnake','ray','cod','bilby','shingle','kPriest','kSinger','kKarate','kPoison','tower','toadB','lyreB','tigerB','tideB','rayB','octoB','kKarB','kIdlB','kingB','boss25','shadowB','devilB','emuB','boss35','taipanB','meioB','boss45','procB');
ORDER.push('rKeep','rWind','rGate','gateB','windB','voltB');

// ---- オババの たのみごと。g＝目標、f＝いまの 数（SV から）----
const cN=o=>Object.keys(o||{}).length,nn=k=>s=>s.n[k]||0;
const ASK=[
  ['field1','「収穫祭の 畑」を クリア',1,s=>s.clear.field?1:0,100],['ev1','わざを 1つ 進化させる',1,s=>cN(s.evo),80],['fresh1','とれたてを 300こ 食べる',300,nn('fresh'),80],['gold1','おうごんハリモグラを 3匹 おいはらう',3,s=>s.dex.goldEchidna||0,100],['spot1','光る土を 5回 ほる',5,nn('spot'),80],
  ['box1','番人つきの 宝箱を 5こ 開ける',5,nn('box'),80],['thief1','作物どろぼうを 5匹 つかまえる',5,nn('thief'),80],['res1','ころんだ 仲間を 10回 起こす',10,nn('res'),80],['kill1','ぜんぶで 5000匹 おいはらう',5000,s=>s.total,120],['job1','超上級職に 3しゅるい なる',3,s=>cN(s.king),150],
  ['clear3','3つの 場所を クリア',3,s=>cN(s.clear),200],['ev5','わざを 5しゅるい 進化させる',5,s=>cN(s.evo),200],['dig1','穴ほりで 300匹 ふっとばす',300,nn('dig'),120],['hard1','「はげしい」を 1つ クリア',1,s=>cN(s.hard),250],['dex30','図鑑を 30しゅるい うめる',30,s=>ORDER.filter(k=>s.dex[k]).length,200],
  ['lv30','1回の 冒険で Lv30に なる',30,nn('maxlv'),150],['fresh2','とれたてを 3000こ 食べる',3000,nn('fresh'),250],['gold2','おうごんハリモグラを 20匹 おいはらう',20,s=>s.dex.goldEchidna||0,300],['tower','おうえんの やぐらを 10こ こわす',10,s=>s.dex.tower||0,200],['spot2','光る土を 40回 ほる',40,nn('spot'),250],
  ['box2','番人つきの 宝箱を 40こ 開ける',40,nn('box'),250],['thief2','作物どろぼうを 40匹 つかまえる',40,nn('thief'),250],['clear6','6つの 場所を クリア',6,s=>cN(s.clear),400],['noleaf','仲間を 1回も ころばせずに クリア',1,nn('nofall'),250],['solo','オババひとりで クリア',1,nn('solo'),300],
  ['job2','超上級職 6しゅるい ぜんぶに なる',6,s=>cN(s.king),400],['ev10','わざを 10しゅるい 進化させる',10,s=>cN(s.evo),400],['kill2','ぜんぶで 30000匹 おいはらう',30000,s=>s.total,400],['end3','「おわらない 夜」で 5分 がんばる',300,s=>Math.floor(secs(s.best.endless||0)),400],['hard5','「はげしい」を 5つ クリア',5,s=>cN(s.hard),600],
  ['clear10','10の 場所を ぜんぶ クリア',10,s=>cN(s.clear),800],['dex60','図鑑を 60しゅるい うめる',60,s=>ORDER.filter(k=>s.dex[k]).length,500],['ev16','わざを 16しゅるい ぜんぶ 進化させる',16,s=>cN(s.evo),900],['end10','「おわらない 夜」で 8分 がんばる',480,s=>Math.floor(secs(s.best.endless||0)),900],['hard10','「はげしい」を 10 ぜんぶ クリア',10,s=>cN(s.hard),1500],
];
const askReady=()=>ASK.filter(a=>!SV.got[a[0]]&&a[3](SV)>=a[2]);

// ---- 曲（外伝の ために 作った もの）----
const trk=(bpm,drum,mel,ch,mw)=>({bpm,mw:mw||'square',mv:.019,bv:.046,hv:.01,drum,mel,bass:bassOct(ch)});
TRACKS.gForest=trk(140,'k.h.s.h.k.hks.hh','E5 - B4 - G4 B4 E5 - F#5 - E5 D5 - B4 - - C5 - G4 - E4 G4 C5 - D5 - C5 B4 - F#4 - - G5 - E5 - B4 E5 G5 - A5 - G5 F#5 - D5 - - E5 - C5 E5 - G5 - F#5 D#5 - F#5 - B5 - - - G5 F#5 E5 - B4 - E5 - D5 C5 B4 - G4 - - - A4 B4 C5 - E5 - D5 - B4 - - - F#4 - B4 - G5 F#5 E5 - G5 - B5 - A5 - F#5 - D5 - - - E5 - G4 - A4 - B4 - E5 - - - - - - -','E2 D2 C2 B1 E2 D2 C2 B1 E2 G2 A2 B1 E2 D2 C2 E2','triangle');
TRACKS.gForest.mv=.045;
TRACKS.gCoast=trk(156,'k.hhs.h.k.hhs.hs','C5 - E5 G5 - E5 C5 - D5 - F5 A5 - F5 D5 - E5 - G5 C6 - G5 E5 - D5 - G4 B4 D5 - - - C5 - E5 G5 - E5 A5 - G5 F5 D5 - F5 - A5 - G5 - E5 C5 - D5 E5 - D5 - B4 - C5 - - - A5 - - G5 - F5 - E5 F5 - - E5 - D5 - C5 D5 - E5 F5 - G5 - A5 G5 - - - E5 - C5 - A5 - - B5 - C6 - B5 A5 - G5 - F5 - E5 - D5 E5 F5 - A5 - G5 - C5 - - - - - - -','C2 D2 C2 G1 C2 D2 C2 G1 F2 D2 G1 C2 F2 D2 G1 C2');
TRACKS.gKoala=trk(128,'k.k.s...k.k.s.ss','G4 G4 - C5 - - D5 - E5 - D5 C5 - - G4 - A4 A4 - D5 - - E5 - F5 - E5 D5 - - B4 - G4 G4 - C5 - - D5 - E5 - G5 - E5 - C5 - F5 - E5 - D5 - B4 - C5 - - - C5 - - - E5 - E5 F5 G5 - - - F5 - F5 E5 D5 - - - E5 - E5 D5 C5 - A4 - B4 - G4 - - - - - A5 - G5 - F5 - E5 - G5 - F5 - E5 - D5 - C5 - E5 - G5 - B4 - C5 - - - - - - -','C2 C2 D2 G1 C2 C2 F2 G1 C2 D2 A1 G1 F2 C2 G1 C2');
TRACKS.gSnow=trk(132,'h.h.s.h.k.h.s.hh','B5 - F#5 - D5 - F#5 - A5 - E5 - C#5 - E5 - G5 - D5 - B4 - D5 - F#5 - - - C#5 - - - B5 - C#6 - D6 - B5 - A5 - - - F#5 - - - G5 - F#5 - E5 - D5 - F#5 - - - - - - - D5 - E5 F#5 - - A5 - G5 - F#5 E5 - - C#5 - D5 - E5 F#5 - - B5 - A5 - - - - - - - G5 - B5 - A5 - F#5 - E5 - G5 - F#5 - D5 - C#5 - D5 - E5 - F#5 - B4 - - - - - - -','B1 A1 G1 F#1 B1 A1 G1 F#1 D2 A1 B1 A1 G1 E2 F#1 B1');
TRACKS.gDesert=trk(146,'k.hks.h.k.hks.hh','A4 - A#4 C#5 - D5 E5 - F5 - E5 D5 C#5 - A#4 - A4 - C#5 E5 - F5 G5 - F5 E5 D5 - C#5 - - - A5 - G5 F5 - E5 F5 - E5 - D5 C#5 - A#4 C#5 - D5 - E5 F5 - E5 D5 - C#5 - A#4 - A4 - - - D5 - - - F5 - A5 - G5 - F5 E5 - - - - C#5 - - - E5 - G5 - F5 - E5 D5 - - - - A#5 - A5 - G5 - F5 - A5 - G5 - F5 - E5 - F5 - E5 - D5 - C#5 - A4 - - - - - - -','A1 D2 A1 A#1 A1 D2 A#1 A1 D2 G1 A1 D2 A#1 D2 A#1 A1');
TRACKS.gLab=trk(148,'k.hks.hsk.hks.hh','E5 B4 E5 G5 - F#5 E5 - D5 A4 D5 F#5 - E5 D5 - C5 G4 C5 E5 - D5 C5 - B4 F#4 B4 D#5 - F#5 B5 - E5 - G5 - B5 - A5 G5 F#5 - A5 - D6 - C6 B5 C6 - B5 A5 - G5 - E5 F#5 - - - D#5 - F#5 - G5 - - F#5 - - E5 - D5 - - E5 - - F#5 - E5 - - D5 - - C5 - B4 - - - - - - - B5 - A5 - G5 - F#5 - A5 - G5 - F#5 - E5 - G5 F#5 E5 - C5 - E5 - F#5 - B4 - D#5 - F#5 -','E2 D2 C2 B1 E2 D2 C2 B1 E2 D2 C2 B1 E2 D2 C2 B1');
TRACKS.gValley=trk(124,'k.k.s.k.k.kks.ss','D4 - - F4 - - A4 - C5 - A4 - G4 - F4 - D4 - - F4 - - A4 - D5 - C5 - A4 - - - F5 - - E5 - - D5 - C5 - D5 - A4 - - - A#4 - - C5 - - D5 - C5 - A4 - - - - - D5 - D5 - F5 - - - E5 - C5 - - - A4 - A#4 - A#4 - D5 - - - C5 - A4 - - - F4 - G4 - A4 - A#4 - C5 - D5 - E5 - F5 - E5 - D5 - - - C#5 - - - D5 - - - - - - -','D2 F1 D2 A1 D2 A1 A#1 F1 D2 C2 A#1 A1 G1 C2 A1 D2');
TRACKS.gGold=trk(176,'k.hhs.hhk.hhs.ss','G5 - E5 C5 - E5 G5 - A5 - F5 D5 - F5 A5 - B5 - G5 - D5 - G5 B5 C6 - - - G5 - - - G5 - E5 C5 - E5 G5 - A5 - C6 - A5 - F5 - E5 - G5 - D5 - B4 - C5 - E5 - C5 - - -','C2 F2 G1 C2 C2 F2 G1 C2');

// ---- 道具屋に 足した もの。場所が ふえた ぶん、ウォンの つかい道も ふやす ----
Object.assign(SHOP,{
  start:{g:'からだ',n:'早めの 夕ごはん',t:'はじめから えらべる カード',v:1,max:3,b:220,f:l=>l+'まい'},
  res:{g:'からだ',n:'気つけの 草',t:'仲間を 起こす はやさ',v:.35,max:3,b:100,f:pct(.35)},
  memo:{g:'おまもり',n:'大きな おぼえがき',t:'カードの まい数',v:1,max:1,b:1500,f:l=>3+l+'まい'},
});
