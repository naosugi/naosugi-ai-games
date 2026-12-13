// ---- この ゲームでの ルールの 上書き（2の core.js を 使いつつ、ちがう ところだけ ここで 変える）----
const SND_KEY='wombatlegacy3_snd';
const SND={on:true,a:null};try{SND.on=localStorage.getItem(SND_KEY)!=='0';}catch(e){}

// 職業は ない。2の 戦闘の 仕組みを そのまま 使うため、名前だけの 職業を 1つ 置く
JOBS.farm={name:'',tier:1,cap:99,expK:1,mult:{hp:1,mp:1,atk:1,mag:1,spd:1}};

// ---- レベル：食事などの 経験値（パーティ 共通）で 上がる。レベルで 上がるのは HP と MP だけ ----
const expForLv=L=>Math.round(40*(L-1)*(L-1)+60*(L-1)); // その レベルに なるのに 必要な 合計
function lvFromExp(x){let L=1;while(L<99&&expForLv(L+1)<=x)L++;return L;}
const baseHp=L=>Math.round(30+8*(L-1)),baseMp=L=>Math.round(8+2.4*(L-1));

// ---- 装備：こうげき・ぼうぎょ・まりょく・すばやさは 装備で きまる。HP・MP は 割合で 増えたり 減ったり する ----
// slot：w＝てもの（武器） a＝きもの（防具） x＝こもの（アクセサリー）。dev：村の 発展が いくつで 店に ならぶか
const EQUIP={
  w0:{slot:'w',n:'木の えだ',atk:4,mag:2,price:0,dev:0},
  w1:{slot:'w',n:'いしの ツメ',atk:9,price:120,dev:0},
  w2:{slot:'w',n:'くまでの ツメ',atk:15,spd:1,price:420,dev:1},
  w3:{slot:'w',n:'てつの ツメ',atk:24,price:1300,dev:2},
  s1:{slot:'w',n:'ユーカリの つえ',atk:3,mag:9,mp:.2,price:150,dev:0},
  s2:{slot:'w',n:'オパールの つえ',atk:4,mag:17,mp:.3,hp:-.1,price:900,dev:1},
  f1:{slot:'w',n:'くさぶえ',atk:6,mag:6,spd:2,price:260,dev:1},
  a0:{slot:'a',n:'ぬのの ふく',def:2,price:0,dev:0},
  a1:{slot:'a',n:'かわの むねあて',def:6,price:100,dev:0},
  a2:{slot:'a',n:'かるい ベスト',def:4,spd:4,price:300,dev:1},
  a3:{slot:'a',n:'こうらの よろい',def:13,spd:-2,hp:.1,price:700,dev:1},
  a4:{slot:'a',n:'ロボットの そうこう',def:20,spd:-3,hp:.15,price:1800,dev:2},
  x1:{slot:'x',n:'かるい くつ',spd:6,hp:-.15,atk:3,price:250,dev:0},
  x2:{slot:'x',n:'まほうの すず',mag:5,mp:.4,hp:-.15,price:400,dev:1},
  x3:{slot:'x',n:'がんじょうな ベルト',def:3,hp:.25,spd:-3,price:350,dev:1},
  x4:{slot:'x',n:'はやおきの とけい',spd:3,mp:.15,price:600,dev:2},
};
const SLOT_JP={w:'てもの',a:'きもの',x:'こもの'};
function eqStatText(E){const t=[];for(const [k,n] of [['atk','こうげき'],['def','ぼうぎょ'],['mag','まりょく'],['spd','すばやさ']])if(E[k])t.push(n+(E[k]>0?'+':'')+E[k]);
  for(const [k,n] of [['hp','HP'],['mp','MP']])if(E[k])t.push(n+(E[k]>0?'+':'')+Math.round(E[k]*100)+'%');return t.join(' ');}
// 2の derived を 上書き：職業の 倍率と レベルの 伸びの かわりに、装備で きめる
function derived(m){
  const p=passives(m),L=m.lv;let atk=5,def=3,mag=5,spd=6,hpP=0,mpP=0;
  for(const s of ['w','a','x']){const E=EQUIP[m.eq&&m.eq[s]];if(!E)continue;atk+=E.atk||0;def+=E.def||0;mag+=E.mag||0;spd+=E.spd||0;hpP+=E.hp||0;mpP+=E.mp||0;}
  hpP=Math.max(-.4,hpP);mpP=Math.max(-.5,mpP);
  const d={maxhp:Math.max(1,Math.floor(baseHp(L)*(1+hpP)*(1+(p.hp||0)))),maxmp:Math.max(0,Math.floor(baseMp(L)*(1+mpP)*(1+(p.mp||0)))),
    atk:Math.max(1,Math.floor(atk*(1+(p.atk||0)))),def:Math.max(0,Math.floor(def*(1+(p.def||0)))),mag:Math.max(1,Math.floor(mag*(1+(p.mag||0)))),spd:Math.max(1,Math.floor(spd*(1+(p.spd||0))))};
  d.p=p;return d;
}

// ---- スキル：農業の 条件で 解放。1つの スキルは 1匹にだけ つけられる ----
// 条件の 種類は 作物ごとに だいたい 同じ：first＝はじめて 収穫 / n:数＝合計 収穫数 / A・S＝その できばえ 以上で 収穫
// 同じ スキルを べつの 作物でも 取れるように して、育てない 作物が あっても 詰まらないように する
const UNLOCK={
  guard:[['potato','first'],['satsuma','first']],
  heal:[['tomato','first'],['edamame','first'],['radish','first']],
  thunder:[['radish','first'],['cucumber','first']],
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
function condText(c,cond){const n=CROPS[c].name;if(cond==='first')return n+'を はじめて 収穫';if(cond.startsWith('n:'))return n+'を 合計 '+cond.slice(2)+unitOf(c)+' 収穫';return n+'を できばえ '+cond+' 以上で 収穫';}
function condMet(c,cond){const H=(G.harv||{})[c];if(!H)return false;if(cond==='first')return H.n>0;if(cond.startsWith('n:'))return H.n>=+cond.slice(2);return RANK_ORD[H.best]>=RANK_ORD[cond];}
// 収穫を 記録して、新しく 解放された スキルを 返す
function recordHarvest(c,n,rk){
  G.harv=G.harv||{};const H=G.harv[c]||(G.harv[c]={n:0,best:'C'});H.n+=n;if(RANK_ORD[rk]>RANK_ORD[H.best])H.best=rk;
  G.skills=G.skills||{};const got=[];
  for(const k in UNLOCK)if(!G.skills[k]&&UNLOCK[k].some(([cc,cond])=>condMet(cc,cond))){G.skills[k]=1;got.push(k);}
  return got;
}

// ---- なかま ----
const PARTY_NAMES=['ポテ','ミノリ','ナエ'];
function newParty(){return PARTY_NAMES.map((n,i)=>{const m=newMember('farm',n);m.eq={w:i===1?'s1':'w0',a:'a0',x:null};m.slots=[];const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;return m;});}
// 経験値から レベルを 合わせる。上がったら その ぶん HP・MP も ふえる
function syncLevels(){
  const L=lvFromExp(G.exp||0);let up=false;
  for(const m of G.party){if(m.lv!==L){const before=derived(m);m.lv=L;const after=derived(m);m.hp=Math.max(1,Math.min(after.maxhp,m.hp+(after.maxhp-before.maxhp)));m.mp=Math.min(after.maxmp,m.mp+(after.maxmp-before.maxmp));up=true;}}
  return up?L:0;
}
function healAll(){for(const m of G.party){const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;m.poison=false;}}
// スキル枠：3から はじまり、大きな 村の 発展で 3つずつ ふえる（最大12）
const slotMax=()=>G.slotMax||3;
// ---- 村人：一匹ずつ 性格・好物・見た目が ちがう。レベルは それぞれ 食べた ぶんで 上がる ----
const TRAITS={
  sekkachi:{n:'せっかち',d:'どんどん 先へ 進む。戦う 回数と ひろいものが 多いが、けがも 多い。'},
  shincho:{n:'しんちょう',d:'あぶないと 思ったら すぐ 引き返す。けがは 少ないが、奥まで 行きにくい。'},
  nonbiri:{n:'のんびり',d:'ゆっくり 進む。戦う 回数は 少なめで、野営で よく 回復する。'},
  monoshiri:{n:'ものしり',d:'かべの 字や たなを よく 見る。記録や ざいりょうを 見つけやすい。'},
  kuishinbo:{n:'くいしんぼう',d:'食料を 2倍 食べる。そのぶん 経験値も 2倍 入って よく 育つ。'},
  hoko:{n:'ほうこうおんち',d:'よく 道に まよう。遠まわりで 日数が のびるが、思わぬ ものを 見つける。'},
};
const VIL_DEFS=[
  {id:'donta',n:'ドンタ',look:'kar',trait:'sekkachi',fav:'corn',lv:5,join:0},
  {id:'mogu',n:'モグ',look:'war',trait:'shincho',fav:'potato',lv:5,join:0},
  {id:'pipi',n:'ピピ',look:'pri',trait:'nonbiri',fav:'strawberry',lv:4,join:0},
  {id:'kurumi',n:'クルミ',look:'mag',trait:'monoshiri',fav:'edamame',lv:6,join:1},
  {id:'gabu',n:'ガブ',look:'sin',trait:'kuishinbo',fav:'pumpkin',lv:8,join:2},
  {id:'nono',n:'ノノ',look:'poi',trait:'hoko',fav:'tomato',lv:8,join:2},
];
const VIL_SLOTS=2;
// 村が 発展すると 住人が ふえる
function joinVillagers(){G.vil=G.vil||[];const out=[];for(const D of VIL_DEFS){if(D.join>(G.dev||0)||G.vil.some(v=>v.id===D.id))continue;G.vil.push(newVillager(D));out.push(D.n);}return out;}
function newVillager(D){const m=newMember('farm',D.n);Object.assign(m,{vil:1,id:D.id,look:D.look,trait:D.trait,fav:D.fav,cond:'ok',rest:0,away:null,xp:expForLv(D.lv),diary:''});
  m.lv=lvFromExp(m.xp);m.eq={w:'w0',a:'a0',x:null};m.slots=[];const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;return m;}
const allChars=()=>G.party.concat(G.vil||[]);
const slotCap=m=>m.vil?VIL_SLOTS:slotMax();
function syncChar(m){const L=lvFromExp(m.vil?m.xp:(G.exp||0));if(m.lv===L)return 0;const b=derived(m);m.lv=L;const a=derived(m);m.hp=Math.max(1,Math.min(a.maxhp,m.hp+(a.maxhp-b.maxhp)));m.mp=Math.min(a.maxmp,m.mp+(a.maxmp-b.maxmp));return L;}
function fullHeal(m){const d=derived(m);m.hp=d.maxhp;m.mp=d.maxmp;m.poison=false;}

// 1つの スキルは 村ぜんたいで 1匹だけ（主人公も 村人も）
function setSkill(m,k,on){
  if(typeof m==='number')m=G.party[m];
  for(const c of allChars())c.slots=c.slots.filter(x=>x!==k);
  if(on){if(m.slots.length>=slotCap(m))return false;m.slots.push(k);}
  return true;
}
