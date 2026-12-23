// node --test test.js
'use strict';
const test=require('node:test');
const assert=require('node:assert');
const C=require('./core.js');
const S=require('./sim.js');

function master(m,job){m.job=job;m.lv=C.JOBS[job].cap;m.mastered[job]=true;C.learnUpTo(m);}
function runBattle(G,enemies,r,cmdFn){const B=C.newBattle(G,enemies);let t=0;while(!B.over&&t<80){C.battleTurn(B,G.party.map((m,i)=>m.hp>0?(cmdFn?cmdFn(B,i):C.autoCmd(B,i)):null),r);t++;}return B;}

test('上級職は9種、どの基本職もちょうど3つに関わる',()=>{
  const adv=Object.keys(C.JOBS).filter(j=>C.JOBS[j].tier===2);
  assert.strictEqual(adv.length,9);
  for(const b of C.BASIC_JOBS)assert.strictEqual(adv.filter(a=>C.JOBS[a].req.includes(b)).length,3,b);
});
test('超上級職は6種、条件は上級職4つ、どの2つも共通する条件は2つまで',()=>{
  const sup=Object.keys(C.JOBS).filter(j=>C.JOBS[j].tier===3);
  assert.strictEqual(sup.length,6);
  for(const s of sup){assert.strictEqual(C.JOBS[s].req.length,4);for(const r of C.JOBS[s].req)assert.strictEqual(C.JOBS[r].tier,2);}
  for(let i=0;i<sup.length;i++)for(let j=i+1;j<sup.length;j++){const a=C.JOBS[sup[i]].req,b=C.JOBS[sup[j]].req;assert.ok(a.filter(x=>b.includes(x)).length<=2,sup[i]+sup[j]);}
});
test('レベル上限は 基本20・上級30・超上級40',()=>{
  for(const j in C.JOBS)assert.strictEqual(C.JOBS[j].cap,{1:20,2:30,3:40}[C.JOBS[j].tier]);
});
test('解放条件は1匹ずつ数える',()=>{
  const a=C.newMember('war','a'),b=C.newMember('kar','b');
  assert.ok(!C.jobUnlocked(a,'hwar'));
  master(a,'war');assert.ok(!C.jobUnlocked(a,'hwar'));
  master(b,'kar');master(b,'war');
  assert.ok(C.jobUnlocked(b,'hwar'));
  assert.ok(!C.jobUnlocked(a,'hwar'),'ほかの仲間が極めた職業は数えない');
});
test('転職するとレベル1、ステータスは引き継がない',()=>{
  const m=C.newMember('war','a');master(m,'war');master(m,'kar');
  const before=C.derived(m).maxhp;
  assert.ok(C.changeJob(m,'hwar'));
  assert.strictEqual(m.lv,1);
  assert.ok(C.derived(m).maxhp<before);
  assert.ok(!C.changeJob(m,'kNin'),'解放されていない職業には就けない');
});
test('レベル上限で強いスキルが手に入り、極めた扱いになる',()=>{
  const m=C.newMember('pri','a');
  for(let i=0;i<200&&m.lv<20;i++)C.gainExp(m,100000);
  assert.strictEqual(m.lv,20);
  assert.ok(m.mastered.pri);
  assert.ok(m.learned.autorev);
});
test('職業ごとに必要経験値がちがう',()=>{
  assert.notStrictEqual(C.expNext('war',5),C.expNext('mag',5));
  assert.ok(C.expNext('hwar',5)>C.expNext('war',5));
  assert.ok(C.expNext('kAll',5)>C.expNext('hwar',5));
});
test('引き継ぎ枠はパッシブととくぎを合わせて6個まで。今の職業のスキルは枠を使わない',()=>{
  const m=C.newMember('war','a');master(m,'war');master(m,'mag');master(m,'pri');C.changeJob(m,'kar');
  const cand=C.slotCandidates(m);
  assert.ok(cand.length>6);
  assert.ok(cand.every(k=>C.SKILLS[k].job!=='kar'));
  const got=C.setSlots(m,cand);
  assert.strictEqual(got.length,6);
  assert.strictEqual(C.setSlots(m,['seiken','heal']).length,1,'今の職業のスキルは入れられない');
  // 今の職業のスキルはレベルで増える（枠とは別）
  assert.ok(C.skillsOf(m).includes('kiai'));
});
test('倒れた仲間には経験値が入らない',()=>{
  const G=C.newGame();G.party[1].hp=0;
  const e=C.mkEnemy(1,'normal');e.hp=0;
  const B=C.newBattle(G,[e]);B.over='win';
  C.giveRewards(G,B);
  assert.ok(G.party[0].totalExp>0);
  assert.strictEqual(G.party[1].totalExp,0);
});
test('毒はスリップダメージに加えて、ぼうぎょが下がる',()=>{
  const G=C.newGame();const m=G.party[0];
  // 同じ乱数で、毒のときとそうでないときに受けるダメージをくらべる
  const hits=p=>{let s=0;for(let k=0;k<400;k++){m.poison=p;m.hp=9999;const e=C.mkEnemy(30,'normal');const BB=C.newBattle(G,[e]);
    C.battleTurn(BB,[{k:'defend'},null,null],C.rng(k));s+=9999-m.hp;}return s;};
  assert.ok(hits(true)>hits(false));
});
test('ボスに デバフは そのまま効き、ねむり・まひは かかりにくく、かけるたびに さらに かかりにくい',()=>{
  const m=C.newMember('poi','a');
  const n=C.mkEnemy(10,'normal'),b=C.mkEnemy(10,'normal',{boss:'mid'});
  const B={};
  assert.strictEqual(C.statusChance(B,m,C.SKILLS.weaken,b),C.statusChance(B,m,C.SKILLS.weaken,n),'デバフは ボスにも 同じ確率');
  b.res.atkdn=3;assert.strictEqual(C.statusChance(B,m,C.SKILLS.weaken,b),C.statusChance(B,m,C.SKILLS.weaken,n),'かけ直しても 下がらない');
  const S=C.SKILLS.stun,cn=C.statusChance(B,m,S,n),cb=C.statusChance(B,m,S,b);
  assert.ok(cb<cn&&cb>0);b.res.stun=1;assert.ok(C.statusChance(B,m,S,b)<cb);
  const g=C.bossFor(50)[0];if(g)assert.ok(C.statusChance(B,m,C.SKILLS.weaken,g)<C.statusChance(B,m,C.SKILLS.weaken,n),'B50は デバフが 効きにくい');
});
test('のろいのきわみ・しのびよる毒：デバフが 強く・長く なる',()=>{
  const G=C.newGame();const m=G.party[0];m.mastered={cur:true,poi:true};m.slots=['curseMax','plague','weaken'];m.mp=99;
  const e=C.mkEnemy(10,'tank');e.hp=e.max=99999;const a0=C.enemyAtk(e);const B=C.newBattle(G,[e]);
  for(let k=0;k<20&&!(e.st.atkdn>0);k++)C.battleTurn(B,[{k:'skill',s:'weaken',t:0},{k:'defend'},{k:'defend'}],C.rng(k+1));
  assert.ok(e.st.atkdn>=4,'2ターン 長い');assert.ok(Math.abs(C.enemyAtk(e)/a0-.6)<.01,'こうげき 40%ダウン');
});
test('きあいは攻撃でたまり、歌のバフと同時にかかる',()=>{
  const G=C.newGame();G.party=[C.newMember('kar','k'),C.newMember('sin','s')];
  const e=C.mkEnemy(1,'tank');e.hp=e.max=99999;
  const B=C.newBattle(G,[e]);const r=C.rng(5);
  C.battleTurn(B,[{k:'attack',t:0},{k:'skill',s:'sAtk'}],r);
  assert.strictEqual(G.party[0].kiai,1);
  assert.ok(B.buff.atk&&B.buff.atk.turns>0);
  C.battleTurn(B,[{k:'attack',t:0},{k:'defend'}],r);
  assert.strictEqual(G.party[0].kiai,2,'歌を歌っても、きあいは消えない');
});
test('カウンターは物理攻撃を受けたときに確率で発動する',()=>{
  let counters=0;
  for(let k=0;k<200;k++){const G=C.newGame();const m=C.newMember('kar','k');for(let i=0;i<10&&m.lv<6;i++)C.gainExp(m,5000);G.party=[m];m.hp=9999;
    const e=C.mkEnemy(5,'normal');e.hp=e.max=99999;const B=C.newBattle(G,[e]);const ev=C.battleTurn(B,[{k:'defend'}],C.rng(k));
    if(ev.some(x=>x.text&&x.text.includes('カウンター')))counters++;}
  assert.ok(counters>20&&counters<120,String(counters));
});
test('同じ種（seed）なら同じ結果になる',()=>{
  const a=S.campaign({seed:7,hours:1}),b=S.campaign({seed:7,hours:1});
  assert.deepStrictEqual(a.mile,b.mile);
  assert.strictEqual(a.stats.battles,b.stats.battles);
});
test('おまかせは、どの職業でもエラーなく最後まで戦える',()=>{
  const r=C.rng(11);
  for(const j of Object.keys(C.JOBS)){const G=S.makeParty([j,j,j],10,3);const B=runBattle(G,C.rollGroup(20,r),r);assert.ok(B.over,j);}
});

test('極めた職業に戻ると、レベル上限のまま',()=>{
  const m=C.newMember('war','a');master(m,'war');C.changeJob(m,'kar');
  assert.strictEqual(m.lv,1);
  C.changeJob(m,'war');assert.strictEqual(m.lv,20);
});
test('武器は3系統で、どの職業でも装備できる',()=>{
  assert.deepStrictEqual(Object.keys(C.WEAPON_LINES).sort(),['claw','flute','staff']);
  const m=C.newMember('mag','a');m.w=5;
  m.wl='claw';const a=C.derived(m);m.wl='staff';const b=C.derived(m);
  assert.ok(a.atk>b.atk&&b.mag>a.mag);
  assert.strictEqual(C.bestLine('war'),'claw');assert.strictEqual(C.bestLine('mag'),'staff');
});
test('物理ダメージは、ぼうぎょがとても高くても0にならない',()=>{
  const G=C.newGame();const m=C.newMember('war','w');m.a=10;m.hp=99999;G.party=[m];
  const e=C.mkEnemy(1,'normal');e.atk=1;const B=C.newBattle(G,[e]);
  C.battleTurn(B,[{k:'defend'}],C.rng(1));
  assert.ok(m.hp<99999);
});
test('はね返す敵には、魔法のダメージの半分が返ってくる',()=>{
  const G=C.newGame();const m=C.newMember('mag','m');m.hp=m.mp=999;G.party=[m];
  const e=C.mkEnemy(10,'mirror');const B=C.newBattle(G,[e]);const hp0=e.hp;
  C.battleTurn(B,[{k:'skill',s:'thunder',t:0}],C.rng(2));
  assert.strictEqual(e.hp,hp0);assert.ok(m.hp<999);
});
test('「いやなおと」で歌のバフときあいが消える',()=>{
  const G=C.newGame();G.party=[C.newMember('kar','k')];G.party[0].hp=9999;
  const e=C.mkEnemy(15,'jammer');e.moves=[{n:'いやなおと',k:'dispel',w:1}];e.hp=e.max=99999;
  const B=C.newBattle(G,[e]);B.buff.atk={turns:3,pow:0};G.party[0].kiai=2;
  C.battleTurn(B,[{k:'defend'}],C.rng(3));
  assert.deepStrictEqual(B.buff,{});assert.strictEqual(G.party[0].kiai,0);
});
test('ねむっている仲間は行動できず、ダメージで起きることがある。戦闘が終われば治る',()=>{
  const G=C.newGame();const m=G.party[0];
  const e=C.mkEnemy(1,'normal');e.hp=e.max=99999;e.st.sleep=9; // 敵は動かない（起こされないように）
  const B=C.newBattle(G,[e]);m.bst.sleep=2;
  const ev=C.battleTurn(B,[{k:'attack',t:0},null,null],C.rng(4));
  assert.ok(ev.some(x=>x.text&&x.text.includes('ねむっている')));
  assert.strictEqual(e.hp,99999);
  C.newBattle(G,[C.mkEnemy(1,'normal')]);assert.deepStrictEqual(m.bst,{});
});
test('ねらいうちは、いちばんHPが少ない仲間を狙う',()=>{
  const G=C.newGame();G.party.forEach(m=>m.hp=500);G.party[2].hp=50;
  const e=C.mkEnemy(5,'sniper');e.moves=[{n:'ねらいうち',k:'snipe',pow:1,w:1}];e.hp=e.max=99999;
  const B=C.newBattle(G,[e]);const ev=C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(5));
  const hit=ev.find(x=>x.t==='hit'&&x.side==='p');assert.strictEqual(hit.i,2);
});

test('スキルは 基本職6・上級職6・超上級職5（上限スキルは1つずつ）',()=>{
  for(const j in C.JOBS){const L=Object.values(C.SKILLS).filter(S=>S.job===j);
    assert.strictEqual(L.length,C.JOBS[j].tier===3?5:6,j);assert.strictEqual(L.filter(S=>S.master).length,1,j);}
});
test('強いスキルは上の段階：かっさいの歌はアイドル王、ドカーンは呪術師、自動で起きるパッシブは魔道王',()=>{
  assert.strictEqual(C.SKILLS.sAll.job,'kIdl');
  assert.strictEqual(C.SKILLS.boom.job,'cur');
  assert.strictEqual(C.SKILLS.eternal.job,'kMag');assert.ok(C.SKILLS.eternal.eff.autoRevive);
  for(const k in C.SKILLS){const S=C.SKILLS[k];if(C.JOBS[S.job].tier===1&&S.kind==='mag')assert.ok(S.el,k+' 基本職に無属性魔法');}
});
test('ふっかつのいのりは、えらんだ仲間が倒れたとき1度だけHP半分で起きる',()=>{
  const G=C.newGame();const pri=C.newMember('pri','p');for(let i=0;i<50&&!pri.mastered.pri;i++)C.gainExp(pri,100000);
  pri.hp=99999;const t=C.newMember('mag','m');G.party=[pri,t];
  const e=C.mkEnemy(30,'normal');e.hp=e.max=99999;e.atk=99999;e.moves=[{n:'ねらいうち',k:'snipe',w:1}];
  const B=C.newBattle(G,[e]);
  e.st.sleep=1; // 1ターン目は敵がねむっている
  C.battleTurn(B,[{k:'skill',s:'autorev',t:1},{k:'defend'}],C.rng(1));
  assert.strictEqual(B.marks[1],1);
  C.battleTurn(B,[{k:'defend'},{k:'defend'}],C.rng(2)); // いちばんHPが少ない t がねらわれて倒れ、起きる
  assert.strictEqual(t.hp,Math.ceil(C.derived(t).maxhp/2));
  assert.strictEqual(B.marks[1],undefined);
  t.hp=1;C.battleTurn(B,[{k:'defend'},{k:'defend'}],C.rng(3)); // 2回目は起きない
  assert.strictEqual(t.hp,0);
});
test('ぼうぎょは職業で変わらず、HPで差がつく',()=>{
  const a=C.newMember('war','a'),b=C.newMember('mag','b');a.lv=b.lv=10;
  assert.strictEqual(C.derived(a).def,C.derived(b).def);
  assert.ok(C.derived(a).maxhp>C.derived(b).maxhp*1.8);
});
test('物理ダメージは前作の式（こうげき − ぼうぎょ÷2）。足りなければ1〜2',()=>{
  const G=C.newGame();const m=C.newMember('war','w');m.hp=99999;m.a=10;G.party=[m];
  const e=C.mkEnemy(1,'normal');e.atk=10;e.hp=e.max=99999;
  let max=0;for(let k=0;k<30;k++){const hp=m.hp;const B=C.newBattle(G,[e]);C.battleTurn(B,[{k:'defend'}],C.rng(k));max=Math.max(max,hp-m.hp);}
  assert.ok(max<=3,String(max));
});
test('上級職でも きあいを使える：魔拳士は きあいで魔法が強くなり、上級戦士は きあいを使って全体攻撃',()=>{
  assert.ok(C.SKILLS.kiaiMag.job==='mfi'&&C.SKILLS.kiaiMag.eff.kiaiMag>0);
  assert.ok(C.SKILLS.fumikomi.job==='hwar'&&C.SKILLS.fumikomi.kiaiCost===1);
  const G=C.newGame();const m=C.newMember('war','w');m.job='hwar';m.lv=12;m.learned.kiai=1;C.learnUpTo(m);m.slots=['kiai'];m.hp=9999;m.mp=99;G.party=[m];
  const e=C.mkEnemy(5,'normal');e.hp=e.max=99999;const B=C.newBattle(G,[e,C.mkEnemy(5,'normal')]);
  const ev=C.battleTurn(B,[{k:'skill',s:'fumikomi'}],C.rng(4));
  assert.ok(ev.some(x=>x.text&&x.text.includes('きあいが たりない')));
  m.kiai=2;C.battleTurn(B,[{k:'skill',s:'fumikomi'}],C.rng(5));assert.ok(m.kiai<=2);
});

test('敵の魔法は、ぼうぎょに関係なくダメージを与える',()=>{
  const hit=a=>{const G=C.newGame();const m=C.newMember('war','w');m.hp=99999;m.a=a;G.party=[m];
    const e=C.mkEnemy(20,'kMage');e.moves=[{n:'ほのおのまほう',k:'magic',pow:1,w:1}];e.hp=e.max=99999;
    const B=C.newBattle(G,[e]);C.battleTurn(B,[{k:'attack',t:0}],C.rng(7));return 99999-m.hp;};
  const a=hit(0),b=hit(10);assert.ok(a>0&&Math.abs(a-b)<=Math.ceil(a*.25),a+' '+b);
});
test('ふういんされると、MPを使うとくぎが使えない。きよめで治る',()=>{
  const G=C.newGame();const mg=G.party[1];mg.bst={};
  const e=C.mkEnemy(1,'normal');e.hp=e.max=99999;e.st.sleep=9;
  const B=C.newBattle(G,[e]);mg.bst.silence=2;
  const ev=C.battleTurn(B,[{k:'defend'},{k:'skill',s:'thunder',t:0},{k:'defend'}],C.rng(8));
  assert.ok(ev.some(x=>x.text&&x.text.includes('ふういんされていて')));
  assert.strictEqual(C.autoCmd(B,1).k==='skill'&&(C.SKILLS[C.autoCmd(B,1).s].mp||0)>0,false,'おまかせは ふういん中にMPのとくぎを選ばない');
});
test('「いかく」で仲間全員のぼうぎょが下がる',()=>{
  const G=C.newGame();const e=C.mkEnemy(10,'frill');e.moves=[{n:'いかく',k:'debuffAll',st:'def',w:1}];e.hp=e.max=99999;
  const B=C.newBattle(G,[e]);C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(9));
  assert.ok(B.pdebuff.def>0);
});
test('そうりょコアラは倒れた仲間を1度だけよみがえらせる',()=>{
  const G=C.newGame();G.party.forEach(m=>m.hp=9999);
  const p=C.mkEnemy(15,'kPriest');p.moves=[{n:'よみがえらせる',k:'reviveAlly',w:1}];p.hp=p.max=99999;
  const o=C.mkEnemy(15,'normal');o.hp=0;
  const B=C.newBattle(G,[p,o]);C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(10));
  assert.ok(o.hp>0);o.hp=0;C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(11));assert.strictEqual(o.hp,0);
});
test('名前つきのボス（B5・10・15・20）',()=>{
  assert.strictEqual(C.bossFor(15)[0].name,'コアラのだいまどうし');
  assert.ok(C.bossFor(15)[0].mag>0);
  for(const f of [5,10,15,20])assert.strictEqual(C.bossFor(f)[0].name,C.BOSS_DEF[f].name);
});

test('光る宝箱の番人はエリアに1体ずつ。2回行動で、ごほうびが決まっている',()=>{
  assert.deepStrictEqual(Object.keys(C.GUARDIANS).map(Number),[8,18,28,38,48]);
  for(const f of [8,18,28,38,48]){const e=C.guardianFor(f)[0];assert.strictEqual(e.acts,2);assert.ok(e.guardian);assert.ok(C.GUARDIANS[f].reward);}
  assert.strictEqual(C.guardianFor(9),null);
});
test('何度でも使える回復の道具はない（前作の「いやしの石」のようなもの）',()=>{
  for(const k in C.ITEMS)assert.ok(!C.ITEMS[k].reusable,k);
});

test('極める前の職業に戻ると、前回のレベルと経験値から続く',()=>{
  const m=C.newMember('war','a');m.lv=7;m.exp=5;
  assert.strictEqual(C.jobStartLv(m,'kar'),1);
  C.changeJob(m,'kar');assert.strictEqual(m.lv,1);
  m.lv=3;
  assert.strictEqual(C.jobStartLv(m,'war'),7);
  C.changeJob(m,'war');assert.strictEqual(m.lv,7);assert.strictEqual(m.exp,5);
  C.changeJob(m,'kar');assert.strictEqual(m.lv,3);
  const d=C.derived(m);assert.strictEqual(m.hp,d.maxhp);
  // 古いセーブ（jobLv がない）でも動く
  delete m.jobLv;C.changeJob(m,'war');assert.strictEqual(m.lv,1);
});

test('B1〜50 のどの階にも敵の組み合わせがあり、名前のついたボスがいる',()=>{
  for(let f=1;f<=50;f++){const g=C.floorGroups(f);assert.ok(g.pool.length>=3,`B${f} の組み合わせが少ない`);
    for(const grp of g.pool)for(const k of grp){const e=C.mkMob(f,k);assert.ok(e.hp>0&&e.name,`B${f} ${k}`);}}
  for(let f=5;f<=50;f+=5){const b=C.bossFor(f)[0];assert.ok(C.BOSS_DEF[f],`B${f} のボスに名前がない`);assert.ok(b.moves.length>=3);}
});
test('敵の顔ぶれは10階ごとに大きく入れかわる（となりのエリアと共通の動物は少ない）',()=>{
  const ids=a=>{const s=new Set();for(let f=a*10+1;f<=a*10+10;f++)for(const g of C.floorGroups(f).pool)for(const k of g)s.add(C.mkMob(f,k).name);return s;}; // 色違いは名前（あお・きん・くろ）で区別する
  for(let a=0;a<4;a++){const x=ids(a),y=ids(a+1);const same=[...y].filter(k=>x.has(k));assert.ok(same.length<=Math.ceil(y.size*.25),`エリア${a+1}→${a+2} で共通が多い: ${same}`);}
});
test('色違いはエリアの技を1つ足す',()=>{
  const e=C.mkMob(25,'c:dingo');assert.ok(e.name.startsWith('あお'));assert.ok(e.moves.some(m=>m.n==='みずを はく'));assert.ok(e.mag>0);
});

test('極めて新しい職業が解放されると、その知らせが出る',()=>{
  const m=C.newMember('war','a');master(m,'war');C.changeJob(m,'kar');m.lv=19;m.exp=0;
  const out=C.gainExp(m,1e7);assert.ok(out.some(s=>s.includes('上級戦士に 転職できるように なった')),out.join('/'));
});

test('おまもりは、その状態異常に かかる確率を 1/4 にする',()=>{
  const m=C.newMember('war','a');assert.strictEqual(C.charmMul(m,'sleep'),1);m.charm='sleep';assert.strictEqual(C.charmMul(m,'sleep'),.25);assert.strictEqual(C.charmMul(m,'stun'),1);
  // ねむらせる技だけの敵と 100回たたかって、ねむった回数をくらべる
  const count=charm=>{let n=0;for(let k=0;k<100;k++){const G=C.newGame();G.party.forEach(x=>{x.charm=charm;});const e=C.mkEnemy(10,'normal');e.moves=[{n:'ねむり',k:'sleepAll',rate:.8,w:1}];e.spd=999;
    const B=C.newBattle(G,[e]);const ev=C.battleTurn(B,G.party.map(()=>({k:'defend'})),C.rng(k+1));n+=ev.filter(x=>x.st==='sleep').length;}return n;};
  const a=count(null),b=count('sleep');assert.ok(b<a*.45,`おまもりなし${a} あり${b}`);
});

test('コアラ討伐：6組あり、解放は ダンジョンの進み具合しだい。予告つきの連携がある',()=>{
  assert.strictEqual(C.RAIDS.length,6);
  const G=C.newGame();assert.ok(!C.RAIDS.some(R=>C.raidUnlocked(G,R)));
  G.bossDown={15:true,20:true};assert.deepStrictEqual(C.RAIDS.filter(R=>C.raidUnlocked(G,R)).map(R=>R.id),['r1','r2']);
  G.cleared=true;assert.ok(C.raidUnlocked(G,C.RAIDS[5]));
  for(const R of C.RAIDS){const es=C.raidEnemies(R);assert.strictEqual(es.length,3);assert.ok(es.every(e=>e.plan&&e.plan.length>=3));assert.ok(es.some(e=>e.plan.some(m=>m.tele)||e.plan.some(m=>m.k==='charge'||m.k==='eguard')));}
  // 予告が ターンの終わりに出る
  const G2=C.newGame();G2.party.forEach(m=>{m.lv=60;const d=C.derived(m);m.hp=d.maxhp;});const es=C.raidEnemies(C.RAIDS[0]);es[1].pi=2;const B=C.newBattle(G2,es);
  const ev=C.battleTurn(B,G2.party.map(()=>({k:'defend'})),C.rng(1));
  // まほうつかいコアラは 3番目の行動（大魔法）を したので、つぎの予告は まだない。もう2ターンで予告が出る
  let seen=false;for(let t=0;t<3&&!B.over;t++){const e2=C.battleTurn(B,G2.party.map(()=>({k:'defend'})),C.rng(t+2));if(e2.some(x=>x.tele))seen=true;}
  assert.ok(seen,'予告が出ない');
});
test('穴に かくれた敵には こうげきが 当たらない',()=>{
  const G=C.newGame();const e=C.mkEnemy(10,'normal');e.plan=[{n:'あなに かくれる',k:'ehide'}];e.moves=e.plan;e.spd=9999;const hp=e.hp;
  const B=C.newBattle(G,[e]);const ev=C.battleTurn(B,G.party.map(()=>({k:'attack',t:0})),C.rng(3));
  assert.strictEqual(B.enemies[0].hp,hp);assert.ok(ev.some(x=>x.text&&x.text.includes('かくれている')));
});
test('経験者ボーナス：上級職を極めた仲間は 基本職の経験値が3倍',()=>{
  const a=C.newMember('war','a'),b=C.newMember('war','b');b.mastered.hwar=true;
  C.gainExp(a,1);C.gainExp(b,1);assert.strictEqual(a.exp,1);assert.strictEqual(b.exp,3);
  const c=C.newMember('war','c');c.mastered.war=true;c.mastered.kar=true;c.mastered.hwar=true;C.changeJob(c,'hwar');c.lv=1;c.exp=0;C.gainExp(c,10);assert.strictEqual(c.exp,10);
});
test('深い層の経験値：B31〜40は1.5倍、B41〜は2倍',()=>{
  const G=C.newGame();for(const [f,mul] of [[30,1],[31,1.5],[41,2]]){const e=C.mkEnemy(f,'normal');e.hp=0;const B=C.newBattle(G,[e]);
    assert.strictEqual(C.battleRewards(B).exp,Math.round(e.exp*mul));}
});
test('すごいハリモグラ：深い階だけに出て、アリづかで よく出る',()=>{
  const cnt=(f,lu)=>{const r=C.rng(9),c={};for(let i=0;i<20000;i++){const g=C.rollGroup(f,r,lu);c[g[0].id]=(c[g[0].id]||0)+1;}return c;};
  const a=cnt(15,false),b=cnt(35,false),c=cnt(35,true);
  assert.ok(!a.opalEchidna&&!a.goldEchidna);assert.ok(b.opalEchidna>0&&b.goldEchidna>0);
  assert.ok(c.goldEchidna>b.goldEchidna*3&&c.echidna>b.echidna*3);
  const o=C.mkMob(35,'opalEchidna'),g=C.mkMob(35,'goldEchidna'),e=C.mkMob(35,'echidna');
  assert.ok(o.metal===2&&g.metal===3&&g.exp>o.exp&&o.exp>e.exp);
});
test('バフと デバフは 打ち消しあう',()=>{
  const G=C.newGame();const e=C.mkEnemy(10,'normal');e.moves=[{n:'いかく',k:'debuffAll',st:'def',w:1}];e.spd=9999;
  const B=C.newBattle(G,[e]);B.buff.def={turns:3,pow:0};C.battleTurn(B,G.party.map(()=>({k:'defend'})),C.rng(1));
  assert.ok(!(B.buff.def&&B.buff.def.turns>0));assert.ok(!(B.pdebuff.def>0));
  const e2=C.mkEnemy(10,'normal');e2.moves=[{n:'いかく',k:'debuffAll',st:'def',w:1}];e2.spd=9999;const B2=C.newBattle(G,[e2]);
  C.battleTurn(B2,G.party.map(()=>({k:'defend'})),C.rng(1));assert.ok(B2.pdebuff.def>0);
});
test('かまえは 5ターン つづく',()=>{
  const G=C.newGame();const m=G.party[0];m.mastered.hwar=true;m.slots=['kamae'];
  const e=C.mkEnemy(10,'tank');e.hp=e.max=99999;const B=C.newBattle(G,[e]);
  C.battleTurn(B,[{k:'skill',s:'kamae'},{k:'defend'},{k:'defend'}],C.rng(2));assert.strictEqual(B.kamae[0],4);
  for(let t=0;t<4;t++)C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(3+t));assert.strictEqual(B.kamae[0],0);
});
test('ふどうのかまえ・かまえ：全体こうげきでも かわしても 必ず はんげき、ねむりの あいだは しない',()=>{
  const setup=(mv)=>{const G=C.newGame();const m=G.party[0];m.mastered={hwar:true,war:true,kar:true};m.slots=['kamae'];m.mp=99;
    const e=C.mkEnemy(10,'tank');e.hp=e.max=99999;e.moves=[mv];e.spd=1;const B=C.newBattle(G,[e]);return {G,B,e};};
  const cnt=ev=>ev.filter(x=>x.t==='act'&&/カウンター/.test(x.text)).length;
  // 全体こうげき：かまえで 1回 はんげき
  let {B}=setup({n:'ぜんたい',k:'all',pow:.5,w:1});let ev=C.battleTurn(B,[{k:'skill',s:'kamae'},{k:'defend'},{k:'defend'}],C.rng(1));
  assert.strictEqual(cnt(ev),1);
  // ねむっていると しない
  ({B}=setup({n:'こうげき',k:'atk',w:1}));B.kamae[0]=3;B.party[0].bst={sleep:9};B.party[1].hp=0;B.party[2].hp=0;
  ev=C.battleTurn(B,[null,null,null],C.rng(2));assert.strictEqual(cnt(ev),0);
});
test('連戦ボーナス：B20の ぬしを たおして 長老に 聞くと 解放、1勝ごとに +10%、最大3倍',()=>{
  const G0=C.newGame();assert.ok(!C.streakOn(G0));G0.bossDown[20]=true;assert.ok(C.streakReady(G0)&&!C.streakOn(G0),'B20を たおしただけでは まだ');G0.flags.streakTold=1;assert.ok(C.streakOn(G0),'長老に 聞いてから');
  assert.strictEqual(C.streakMul(0),1);assert.strictEqual(C.streakMul(5),1.5);assert.strictEqual(C.streakMul(20),3);assert.strictEqual(C.streakMul(99),3);
  const G=C.newGame();const e=C.mkEnemy(10,'normal');e.hp=0;const B=C.newBattle(G,[e]);
  assert.strictEqual(C.giveRewards(G,B,2).exp,Math.round(C.battleRewards(B).exp*2));
});
test('あなほり王：おたからさがしは Lv1、だいちの めぐみで 毎ターン HP・MP 回復、あなぐらで ダメージ半分',()=>{
  assert.strictEqual(C.SKILLS.digLuck.lv,1);assert.ok(!C.SKILLS.digLuck.master);
  const G=C.newGame();const m=G.party[0];m.mastered={kDig:true};m.slots=['daichi','hideHole'];m.mp=99;
  const d=C.derived(G.party[1]);G.party[1].hp=1;G.party[1].mp=0;
  const e=C.mkEnemy(10,'tank');e.hp=e.max=99999;e.atk=1;const B=C.newBattle(G,[e]);
  C.battleTurn(B,[{k:'defend'},{k:'defend'},{k:'defend'}],C.rng(1));
  assert.ok(G.party[1].hp>=1+Math.ceil(d.maxhp*.05)-5&&G.party[1].mp>=Math.ceil(d.maxmp*.05),'回復した');
  m.mp=99;const ev=C.battleTurn(B,[{k:'skill',s:'hideHole'},{k:'defend'},{k:'defend'}],C.rng(2));assert.ok(ev.some(x=>/あなぐらに にげこんだ/.test(x.text||'')));
});
test('ドロップベア：コアラを 1体ずつ 決まった順に よび、6体 たおすまで たおれない。最後は 20%回復・3回行動',()=>{
  const en=C.secretBoss();assert.strictEqual(en.length,2);assert.ok(en[1].name.includes('ばんのう'));
  const order=C.SECRET_CALLS.map((_,n)=>C.secretKoala(n).name);
  assert.deepStrictEqual(order.map(n=>n.replace(/おうコアラ.*/,'')),['ばんのう','にんじゃ','とつげき','アイドル','まどう','あなほり']);
  const G=C.newGame();G.party.forEach(m=>{m.lv=99;C.learnUpTo(m);});const B=C.newBattle(G,en);const bear=en[0];bear.hp=1;bear.moves=[{n:'ひっかく',k:'atk',w:1,pow:.01}];bear.atk=1;
  C.battleTurn(B,[{k:'atk',t:0},{k:'atk',t:0},{k:'atk',t:0}],C.rng(2));assert.strictEqual(bear.hp,1,'コアラが いる あいだは こらえる');
  // コアラを 全部 たおした ことにする
  bear.callN=C.SECRET_CALLS.length;for(const e of B.enemies)if(e!==bear)e.hp=0;
  const ev=C.battleTurn(B,G.party.map(()=>({k:'defend'})),C.rng(3));
  assert.ok(bear.final&&bear.acts===3);assert.ok(ev.some(x=>x.dbFinal));assert.ok(bear.hp>=1+Math.round(bear.max*.2)-5);
});
test('ぬしの 記憶：10体、どの ぬしも B50 相当の 強さに そろう',()=>{
  assert.strictEqual(C.RUSH_ORDER.length,10);
  const a=C.rushBoss(5)[0],b=C.bossFor(5)[0],z=C.rushBoss(50)[0];
  assert.ok(a.hp>b.hp*10,'B5の ぬしも 強くなる');assert.strictEqual(a.name,b.name);assert.deepStrictEqual(a.moves,b.moves);
  assert.strictEqual(a.exp,0);assert.ok(z.hp>0&&a.rush&&z.rush);
});
