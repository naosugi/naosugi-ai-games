// ---- この ゲームでの ルールの 上書き（2の core.js を 使いつつ、ちがう ところだけ ここで 変える）----
const SND_KEY='wombatlegacy3_snd';
// 音の 入れもの（2の ui.js と 同じ ものを 使う。ビルドで ui.js 側の ものは 消している）
const SND={on:true,a:null};try{SND.on=localStorage.getItem(SND_KEY)!=='0';}catch(e){}
// ---- 効果音の 共通の 道具（畑・遺跡・戦いで 同じ AudioContext を 使う。IMPROVE.md 10章）----
// 効果音の 設定（title.js の SET）。SET は あとで 読みこまれるので、まだ ない ときは 鳴らす
const seOn=()=>{try{return SET.se>0;}catch(e){return true;}};
const seV=()=>{try{return [0,.5,1,1.6][SET.se];}catch(e){return 1;}};
let lastSE=0; // 最後に 効果音を 鳴らした 時刻。ボタンの「押した 音」を 二重に 鳴らさない ため（main.js）
{const _j=jingle;jingle=function(n,st){if(!seOn())return;lastSE=performance.now();_j(n,st);};}
// ---- 曲（3で 足した もの。どれも この ゲームの ために 作った）----
// 畑：いちばん 長く いる 場所。村（town）と 分けて、ゆったり した ト長調
TRACKS.farm={bpm:104,mw:'triangle',mv:.055,bv:.035,
  mel:'D5 - B4 - G4 - B4 - C5 - A4 - F#4 - A4 - B4 - G4 - D4 - G4 A4 B4 - - - - - . . D5 - B4 - G4 - B4 D5 E5 - C5 - A4 - C5 E5 D5 - C5 B4 A4 - G4 F#4 G4 - - - - - . . E5 - - D5 C5 - B4 - A4 - B4 C5 D5 - - - E5 - - D5 C5 - E5 - D5 - - - B4 - . . C5 - E5 - D5 - B4 - A4 - C5 - B4 - G4 - A4 - B4 - C5 - A4 F#4 G4 - - - - - . .',
  bass:'G2 - D3 - G2 - D3 - D2 - A2 - D2 - A2 - G2 - D3 - G2 - D3 - G2 - D3 - B2 - D3 - G2 - D3 - G2 - D3 - A2 - E3 - A2 - E3 - D2 - A2 - D2 - F#2 - G2 - D3 - G2 - - - C3 - G2 - C3 - G2 - D3 - A2 - D3 - A2 - C3 - G2 - C3 - G2 - G2 - D3 - G2 - D3 - C3 - G2 - G2 - D3 - A2 - E3 - G2 - D3 - D2 - A2 - D3 - C3 - G2 - D3 - G2 - - -'};
// 曲を ゆっくり 小さく して 止める（夜・場面の 切れ目）
function fadeMusic(sec){try{if(!MUS.timer||!MUS.gain||!SND.a)return;const g=MUS.gain,t=SND.a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+sec);
  setTimeout(()=>{if(MUS.gain===g)stopMusic();},sec*1000+60);}catch(e){}}
let NOISE=null;
// 大きな 場面の 音（ボスが 止まる・手に入れた・売る など）。2の 音（snd）に ない ものだけ
function se3(kind){
  if(!SND.on||!seOn()||document.hidden)return;let a;try{if(!ensureAudio())return;a=SND.a;}catch(e){return;}
  lastSE=performance.now();const V=seV(),t0=a.currentTime+.01;
  const osc=(type,f0,f1,dur,vol,dl)=>{const t=t0+(dl||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*V,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.03);};
  const nz=(dur,vol,dl,f0,f1,ft)=>{if(!NOISE){NOISE=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const t=t0+(dl||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=NOISE;f.type=ft||'lowpass';f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*V,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+.03);};
  const mel=(notes,step,type,vol)=>{let t=0;for(const n of notes.split(/\s+/)){if(n!=='-'&&n!=='.'){const f=noteFreq(n);osc(type||'square',f,0,step*1.8,vol||.045,t);}t+=step;}};
  switch(kind){
    // ボスを 倒した（クロノ・トリガー／FF6 の 流れ。ロボットなので うなり声の かわりに 電源が 落ちる 音）
    case 'crunch':nz(.22,.16,0,1800,300);osc('square',110,45,.2,.06);break;
    case 'zap':osc('square',1900,260,.09,.045);nz(.07,.08,0,5000,1500,'highpass');break;
    case 'down':osc('sawtooth',540,32,1.35,.05);osc('square',270,18,1.35,.025,.02);break;
    case 'pop':nz(.16,.14,0,1400,250);osc('sine',220,55,.15,.07);break;
    case 'boom':nz(1.0,.22,0,2600,140);osc('sine',95,28,.9,.12);break;
    // 手に入れた（ゼルダの伝説の「かかげて 短い ファンファーレ」に 学ぶ。曲は この ゲームの もの）
    case 'get':mel('C5 E5 G5 C6 - - E6 - G6 - - -',.075,'square',.04);mel('G4 C5 E5 G5 - - C6 - E6 - - -',.075,'triangle',.05);break;
    case 'know':mel('E5 G5 B5 - E6 - - -',.08,'triangle',.06);mel('B4 E5 G5 - B5 - - -',.08,'square',.025);break;
    case 'card':osc('triangle',660,990,.12,.05);osc('square',1320,0,.1,.02,.06);break;
    case 'coin':osc('square',988,0,.06,.035);osc('square',1319,0,.16,.035,.06);break;
    case 'eat':nz(.06,.06,0,1200,600,'bandpass');nz(.06,.06,.12,1100,500,'bandpass');osc('triangle',523,784,.12,.04,.22);break;
    case 'buy':osc('square',660,0,.05,.03);osc('square',880,0,.05,.03,.05);osc('square',1320,0,.14,.03,.1);break;
    case 'report':mel('G4 C5 E5 - D5 - C5 - -',.09,'triangle',.06);break;
    case 'floor':osc('triangle',330,165,.5,.06);nz(.4,.05,0,600,200);break;
  }
}

// 職業は ない。2の 戦闘の 仕組みを そのまま 使うため、名前だけの 職業を 1つ 置く
JOBS.farm={name:'',tier:1,cap:99,expK:1,mult:{hp:1,mp:1,atk:1,mag:1,spd:1}};

// ---- レベル：1匹ずつ。経験値は おもに 食べた 作物から（戦闘の 経験値は 2の 1割）。レベルで 少し 強く なるが、強さの 中心は 装備 ----
// 主人公は 遺跡に 通うより 畑に いる ほうが 得に なるように する（農業が この 作品の 中心）
// ・お金は 作物を 売って かせぐ。遺跡の お金は 2の 2割
const RUIN_GOLD=.2;
// ・経験値も 作物（食べる）が 主。戦いは 2の 1割
const BATTLE_EXP=.5;
// 裏の 遺跡は 2と 同じ 経験値・ウォン（敵も 強い。レベル 30 ちかくまで 上がる。2026-12-15）
// 裏：経験値は 2の 8割、ウォンは 2の 4倍（強い 装備を 買える ように。2026-12-15 自動プレイで 決めた）
const URA_EXP=.8,URA_GOLD=4;
const bxp=id=>(typeof RUINS!=='undefined'&&RUINS[id]&&RUINS[id].ura)?URA_EXP:BATTLE_EXP,bgold=id=>(typeof RUINS!=='undefined'&&RUINS[id]&&RUINS[id].ura)?URA_GOLD:RUIN_GOLD;
const FOOD_EXP=2; // 作物の 経験値は kcal の 2倍（2026-12-15 持ち主「もっと 高くて よい」。3倍だと 自動プレイで 表の クリアが Lv14〜15（前は 8〜9）に なった）
const expForLv=L=>Math.round(40*(L-1)*(L-1)+60*(L-1)); // その レベルに なるのに 必要な 合計
function lvFromExp(x){let L=1;while(L<99&&expForLv(L+1)<=x)L++;return L;}
const baseHp=L=>Math.round(30+8*(L-1)),baseMp=L=>Math.round(8+2.4*(L-1));

// ---- 装備：こうげき・ぼうぎょ・まりょく・すばやさは 装備で きまる。HP・MP は 割合で 増えたり 減ったり する ----
// slot：w＝てもの（武器） a＝きもの（防具） x＝こもの（アクセサリー）。dev：村の 発展が いくつで 店に ならぶか
// 値段：クリアに 要る ふつうの 装備（ツメ・つえ・むねあて・よろい・そうこう・ベルト）は 安く。とくちょうの ある 装備は 高め（2026-12-15）
const EQUIP={
  w0:{slot:'w',n:'木の えだ',atk:4,mag:2,price:0,dev:0},
  w1:{slot:'w',n:'いしの ツメ',atk:9,price:60,dev:0},
  w2:{slot:'w',n:'くまでの ツメ',atk:15,spd:1,price:200,dev:1},
  w3:{slot:'w',n:'てつの ツメ',atk:24,price:500,dev:2},
  s1:{slot:'w',n:'ユーカリの つえ',atk:3,mag:9,mp:.2,price:80,dev:0},
  s2:{slot:'w',n:'オパールの つえ',atk:4,mag:17,mp:.3,hp:-.1,price:400,dev:1},
  f1:{slot:'w',n:'くさぶえ',atk:6,mag:6,spd:2,price:260,dev:1},
  a0:{slot:'a',n:'ぬのの ふく',def:2,price:0,dev:0},
  a1:{slot:'a',n:'かわの むねあて',def:6,price:50,dev:0},
  a2:{slot:'a',n:'かるい ベスト',def:4,spd:4,price:300,dev:1},
  a3:{slot:'a',n:'こうらの よろい',def:13,spd:-2,hp:.1,price:250,dev:1},
  a4:{slot:'a',n:'ロボットの そうこう',def:20,spd:-3,hp:.15,price:700,dev:2},
  x1:{slot:'x',n:'かるい くつ',spd:6,hp:-.15,atk:3,price:250,dev:0},
  x2:{slot:'x',n:'まほうの すず',mag:5,mp:.4,hp:-.15,price:400,dev:1},
  x3:{slot:'x',n:'がんじょうな ベルト',def:3,hp:.25,spd:-3,price:150,dev:1},
  x4:{slot:'x',n:'はやおきの とけい',spd:3,mp:.15,price:600,dev:2},
  // とくちょうの ある 装備（IMPROVE.md 15章 W4）。el：ふつうの こうげきの 属性。eff：2の パッシブと 同じ 効果。d：説明
  w4:{slot:'w',n:'ひうちいしの ツメ',atk:11,el:'fire',d:'こうげきが ほのおに なる',price:480,dev:1},
  w5:{slot:'w',n:'こおりいわの ツメ',atk:11,el:'ice',d:'こうげきが こおりに なる',price:480,dev:1},
  a5:{slot:'a',n:'ユーカリの マント',def:5,eff:{statusResist:.5},d:'みんな 毒や ねむりに かかりにくい',price:450,dev:1},
  a6:{slot:'a',n:'トゲの こうら',def:9,eff:{counter:.2},d:'なぐられると ときどき やりかえす',price:950,dev:2},
  x5:{slot:'x',n:'みどりの はちまき',spd:2,eff:{evade:.08},d:'こうげきを かわしやすい',price:500,dev:1},
  x6:{slot:'x',n:'はちみつの つぼ',hp:.05,eff:{pinchRegen:.06},d:'HPが へると 少しずつ 回復',price:700,dev:2},
  x7:{slot:'x',n:'むぎわらぼうし',farm:1,d:'主人公が つけると 見回りで できばえが 上がる 量 +50%',price:300,dev:0},
  // 遺跡で 見つかる（店に ない）
  a7:{slot:'a',n:'ほかんこの ぼうかんぎ',def:8,hp:.1,eff:{statusResist:.3},d:'さむさに 強い 作業着。毒や ねむりにも かかりにくい',ruin:1},
  w6:{slot:'w',n:'ロボットの アーム',atk:18,el:'thunder',d:'こうげきが いかずちに なる',ruin:1},
  w7:{slot:'w',n:'せんていばさみ',atk:16,spd:2,eff:{counter:.1},d:'すばやく、ときどき やりかえす',ruin:1},
};
// 装備の とくちょう（eff）を パッシブに たす。2の 戦いは passives() を 見る ので、ここで まぜる
{const _p=passives;passives=function(m){const e=_p(m);if(m&&m.eq)for(const s of ['w','a','x']){const E=EQUIP[m.eq[s]];if(E&&E.eff)for(const x in E.eff)e[x]=(e[x]||0)+E.eff[x];}return e;};}
const SLOT_JP={w:'てもの',a:'きもの',x:'こもの'};
function eqStatText(E){const t=[];for(const [k,n] of [['atk','こうげき'],['def','ぼうぎょ'],['mag','まりょく'],['spd','すばやさ']])if(E[k])t.push(n+(E[k]>0?'+':'')+E[k]);
  for(const [k,n] of [['hp','HP'],['mp','MP']])if(E[k])t.push(n+(E[k]>0?'+':'')+Math.round(E[k]*100)+'%');if(E.d)t.push('★'+E.d);return t.join(' ');}
// 2の derived を 上書き：職業の 倍率と レベルの 伸びの かわりに、装備で きめる
function derived(m){
  const p=passives(m),L=m.lv,B=m.bon||{},g=k=>Math.floor((L-1)*k);let atk=5+(B.atk||0)+(m.tmpAtk||0)+g(.5),def=3+(B.def||0)+g(.35),mag=5+(B.mag||0)+g(.5),spd=6+(B.spd||0)+g(.25),hpP=0,mpP=0;
  for(const s of ['w','a','x']){const E=EQUIP[m.eq&&m.eq[s]];if(!E)continue;atk+=E.atk||0;def+=E.def||0;mag+=E.mag||0;spd+=E.spd||0;hpP+=E.hp||0;mpP+=E.mp||0;}
  hpP=Math.max(-.4,hpP);mpP=Math.max(-.5,mpP);
  const d={maxhp:Math.max(1,Math.floor(baseHp(L)*(m.gh||1)*(1+hpP)*(1+(p.hp||0)))),maxmp:Math.max(0,Math.floor(baseMp(L)*(m.gm||1)*(1+mpP)*(1+(p.mp||0)))),
    atk:Math.max(1,Math.floor(atk*(1+(p.atk||0)))),def:Math.max(0,Math.floor(def*(1+(p.def||0)))),mag:Math.max(1,Math.floor(mag*(1+(p.mag||0)))),spd:Math.max(1,Math.floor(spd*(1+(p.spd||0))))};
  d.p=p;return d;
}

// ---- スキル：農業の 条件で 解放。1つの スキルは 1匹にだけ つけられる ----
// 条件の 種類は 作物ごとに だいたい 同じ：first＝はじめて 収穫 / n:数＝合計 収穫数 / A・S＝その できばえ 以上で 収穫
// 同じ スキルを べつの 作物でも 取れるように して、育てない 作物が あっても 詰まらないように する
const UNLOCK={
  dig:[['potato','n:24'],['corn','first']],
  venom:[['shishito','first'],['eggplant','first']],
  kiai:[['corn','first'],['satsuma','n:10']],
  ice:[['cucumber','n:60'],['eggplant','n:20']],
  cure:[['edamame','first'],['strawberry','first']],
  seiken:[['potato','A'],['satsuma','A']],
  weaken:[['shishito','n:40'],['tomato','A']],
  sleep:[['melon','first'],['pumpkin','first']],
  hpup1:[['pumpkin','first'],['radish','n:80']],
  mamoriInori:[['melon','A'],['pumpkin','A']],
  healall:[['edamame','A'],['strawberry','n:30']],
  fire:[['tomato','n:80'],['eggplant','A']],
  crack:[['radish','A'],['cucumber','A']],
  counter:[['corn','A'],['potato','S']],
  roll:[['corn','n:12'],['potato','n:60']],
  genkiSong:[['strawberry','first'],['melon','n:3']],
  revive:[['edamame','S'],['strawberry','S']],
  quake:[['satsuma','S'],['pumpkin','S']],
  bolt:[['tomato','S'],['melon','S']],
};
const RANK_ORD={C:0,B:1,A:2,S:3};
// c==='share'：おすそわけの 条件（seeds.js）。gift:N もらった 回数／vil:N 種を わけた 村人の 数／ch:N サイドストーリーの 話
function condText(c,cond){if(c==='share'){const [t,v]=cond.split(':'),n=+v;return t==='gift'?(n===1?'はじめて おすそわけを もらう':'おすそわけを '+n+'回 もらう'):t==='vil'?(n>=6?'村人 6匹 全員に 種を わける':'村人 '+n+'匹に 種を わける'):'「おすそわけの わ」第'+n+'話を おえる';}
  const n=CROPS[c].name;if(cond==='first')return n+'を はじめて 収穫';if(cond.startsWith('n:'))return n+'を 合計 '+cond.slice(2)+unitOf(c)+' 収穫';return n+'を できばえ '+cond+' 以上で 収穫';}
function condMet(c,cond){if(c==='share'){const [t,v]=cond.split(':'),n=+v;return t==='gift'?(G.giftN||0)>=n:t==='vil'?(G.vil||[]).filter(x=>x.garden).length>=n:(G.side||0)>=n;}
  const H=(G.harv||{})[c];if(!H)return false;if(cond==='first')return H.n>0;if(cond.startsWith('n:'))return H.n>=+cond.slice(2);return RANK_ORD[H.best]>=RANK_ORD[cond];}
// 収穫を 記録して、新しく 解放された スキルを 返す
function recordHarvest(c,n,rk){
  G.harv=G.harv||{};const H=G.harv[c]||(G.harv[c]={n:0,best:'C'});H.n+=n;if(RANK_ORD[rk]>RANK_ORD[H.best])H.best=rk;
  G.skills=G.skills||{};const got=[];
  for(const k in UNLOCK)if(!G.skills[k]&&UNLOCK[k].some(([cc,cond])=>condMet(cc,cond))){G.skills[k]=1;got.push(k);}
  return got;
}
// 収穫 いがいで 条件が みたされた とき（おすそわけ など）
function skillCheck(){G.skills=G.skills||{};const got=[];for(const k in UNLOCK)if(SKILLS[k]&&!G.skills[k]&&UNLOCK[k].some(([cc,cond])=>condMet(cc,cond))){G.skills[k]=1;got.push(k);}return got;}

// ---- なかま：主人公 1匹＋村人から 2匹。レベルは 1匹ずつ（家で 食べると 家に いる 全員に 経験値）----
const HERO_NAME='ポテ';
const HURT_DAYS=2; // けがで 畑しごとが できない 日数
function newHero(name){const m=newMember('farm',name||HERO_NAME);Object.assign(m,{id:'hero',hero:1,gh:1,gm:1,bon:{},cond:'ok',rest:0});m.eq={w:'w0',a:'a0',x:null};m.slots=[];m.lv=1;const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;return m;}
const vilOf=id=>(G.vil||[]).find(v=>v.id===id);
const canJoin=v=>v&&!v.away&&v.cond!=='hurt';
// G.party は 保存しない（主人公と えらんだ 村人から その場で つくる）
function bindParty(g){
  if(Array.isArray(g.party)){if(!g.hero)g.hero=g.party[0];delete g.party;}
  Object.defineProperty(g,'party',{configurable:true,enumerable:false,get(){return [g.hero].concat((g.pids||[]).map(vilOf).filter(canJoin)).slice(0,3);}});
}
const allChars=()=>[G.hero].concat(G.vil||[]);
// 経験値を 1匹に たす。レベルが 上がったら 新しい レベルを 返す（HP・MPも ふえる）
// 上がった 力（レベルアップの 表示に 使う。保存は しない）
const LVUP=new WeakMap();
const UPN=[['maxhp','HP'],['maxmp','MP'],['atk','こうげき'],['def','ぼうぎょ'],['mag','まりょく'],['spd','すばやさ']];
// 上がった 力を 1行 3つまでの 2行に（IMPROVE.md S4。手本：ドラゴンクエストの「上がった 力を 1行ずつ」）
function upLines(m){const u=LVUP.get(m);if(!u)return '';const a=UPN.filter(([k])=>u[k]>0).map(([k,n])=>n+' +'+u[k]);return [a.slice(0,3).join('　'),a.slice(3).join('　')].filter(Boolean).join('\n');}
function addExp(m,n){
  m.exp=(m.exp||0)+n;const L=lvFromExp(m.exp);if(L<=m.lv)return 0;
  const before=derived(m);m.lv=L;const after=derived(m);const u={};for(const [k] of UPN)u[k]=(after[k]||0)-(before[k]||0);LVUP.set(m,u);m.hp=Math.max(1,Math.min(after.maxhp,m.hp+(after.maxhp-before.maxhp)));m.mp=Math.min(after.maxmp,m.mp+(after.maxmp-before.maxmp));return L;
}
// 家で 食べた ぶんは、村に いる みんな（主人公と、遠征に 出ていない 村人）に 入る
// 日帰りの 遺跡（地下室）に 出かけた 子も、夜は 家で いっしょに 食べる（昼に 食べても 経験値が 入る。食べた あと また 出かける ので、いつも 留守で 強く なれない のを ふせぐ）
const eaters=()=>[G.hero].concat((G.vil||[]).filter(v=>!v.away||(RUINS[v.away]&&RUINS[v.away].home)));
function feedAll(n){const ups=[];for(const m of eaters()){const L=addExp(m,n);if(L)ups.push({m,L});}return ups;}
// 読みこんだ ときに レベルを 経験値に 合わせる
function syncLevels(){for(const m of allChars()){const L=lvFromExp(m.exp||0);if(m.lv!==L){m.lv=L;const d=derived(m);m.hp=Math.min(m.hp,d.maxhp)||d.maxhp;m.mp=Math.min(m.mp,d.maxmp);}}}
function fullHeal(m){const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;m.poison=false;}
function healAll(){for(const m of G.party)fullHeal(m);}
// スキル枠：1匹 2つから。章の ボスを 止めると みんな 1つずつ ふえる
const slotMax=()=>G.slotMax||2;
const slotCap=()=>slotMax();
// ユニーク（特徴的な スキル）は 村で 1匹だけ。ほかは 何匹でも つけられる
const UNIQUE=new Set(['healall','revive','fire','bolt','quake','mamoriInori','genkiSong','crack']);
function setSkill(m,k,on){
  if(on&&UNIQUE.has(k))for(const c of allChars())c.slots=c.slots.filter(x=>x!==k);
  m.slots=m.slots.filter(x=>x!==k);
  if(on){if(m.slots.length>=slotCap(m))return false;m.slots.push(k);}
  return true;
}
// ---- 村人：性格・好物・見た目・HPと MPの 伸びが ちがう ----
const TRAITS={
  sekkachi:{n:'せっかち',d:'遠征では どんどん 先へ 進む。戦う 回数と ひろいものが 多いが、けがも 多い。'},
  shincho:{n:'しんちょう',d:'遠征では あぶないと 思ったら すぐ 引き返す。けがは 少ないが、奥まで 行きにくい。'},
  nonbiri:{n:'のんびり',d:'遠征では ゆっくり 進む。戦う 回数は 少なめで、野営で よく 回復する。'},
  monoshiri:{n:'ものしり',d:'遠征では かべの 字や たなを よく 見る。記録や ざいりょうを 見つけやすい。'},
  kuishinbo:{n:'くいしんぼう',d:'遠征では 食料を 2倍 食べる。食べた ぶんは みんなの 経験値に なる。'},
  hoko:{n:'ほうこうおんち',d:'遠征では よく 道に まよう。日数が のびるが、思わぬ ものを 見つける。'},
};
// gh・gm：HP・MPの 伸び（主人公は 1）。HPが ひくい 子は ほかが 強い
const VIL_DEFS=[
  {id:'donta',n:'ドンタ',look:'kar',trait:'sekkachi',fav:'corn',gh:1.1,gm:.8,bon:{atk:2,spd:1},join:0},
  {id:'mogu',n:'モグ',look:'war',trait:'shincho',fav:'potato',gh:1.25,gm:.75,bon:{def:2},join:0},
  {id:'pipi',n:'ピピ',look:'pri',trait:'nonbiri',fav:'strawberry',gh:.9,gm:1.25,bon:{mag:2},join:0},
  {id:'kurumi',n:'クルミ',look:'mag',trait:'monoshiri',fav:'edamame',gh:.8,gm:1.25,bon:{mag:4},join:1},
  {id:'gabu',n:'ガブ',look:'sin',trait:'kuishinbo',fav:'pumpkin',gh:1.2,gm:.9,bon:{atk:1},join:2},
  {id:'nono',n:'ノノ',look:'poi',trait:'hoko',fav:'tomato',gh:.95,gm:1.05,bon:{spd:4},join:2},
];
// 村が 発展すると 住人が ふえる
function joinVillagers(){G.vil=G.vil||[];const out=[];for(const D of VIL_DEFS){if(D.join>(G.dev||0)||G.vil.some(v=>v.id===D.id))continue;G.vil.push(newVillager(D));out.push(D.n);}return out;}
function newVillager(D){const m=newMember('farm',D.n);Object.assign(m,{vil:1,id:D.id,look:D.look,trait:D.trait,fav:D.fav,gh:D.gh,gm:D.gm,bon:Object.assign({},D.bon),cond:'ok',rest:0,away:null});
  m.exp=Math.round(((G.hero&&G.hero.exp)||0)*.8);m.lv=lvFromExp(m.exp);m.eq={w:'w0',a:'a0',x:null};m.slots=[];fullHeal(m);return m;}
// 古い セーブの 村人を 新しい きまりに 合わせる
function fixVillagers(){for(const v of G.vil||[]){const D=VIL_DEFS.find(d=>d.id===v.id);if(!D)continue;if(v.gh==null){v.gh=D.gh;v.gm=D.gm;v.bon=Object.assign({},D.bon);}delete v.xp;}
  if(G.hero&&G.hero.gh==null)Object.assign(G.hero,{id:'hero',hero:1,gh:1,gm:1,bon:{}});
  for(const c of allChars())if(c.slots.length>slotMax())c.slots.length=slotMax();}
const growWord=k=>k>=1.2?'◎ よく のびる':k>=1.05?'○ ややのびる':k>=.95?'ふつう':k>=.85?'△ ややひくい':'▽ ひくい';
