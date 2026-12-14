// ---- 遠征：村人が 遺跡を 探索して、レガシー（種・知識・資材・記録）を 持ち帰る ----
// 戦闘は 2の 戦闘エンジンで 自動（おまかせ）。1日ずつ 進む。お金かせぎの 場所では ない（ウォンは ほぼ 入らない）
// 食料は 回復の ため。経験値には ならない（経験値は 家で 食べた ぶんだけ）
// 深い 遺跡は 1回では 行ききれない。一度 通った 階は 地図が あるので 1日に 2階 進める。かぎで 近道が ひらく
const KCAL_DAY=260;             // 1匹が 1日に 食べる 量（kcal の めやす）
const EX_DAYS=5;                // 1回の 遠征の 日数の 上限（めやす）
const maxDays=R=>R.home?1:Math.min(EX_DAYS,R.floors.length+2);
const cloneChar=m=>JSON.parse(JSON.stringify(m));
const teamTraits=T=>new Set(T.map(m=>m.trait));
// 1日ぶん 進める。live のときは 本物の 村人と 村の 持ち物が 変わる
function exDay(ex,team,r,live){
  const R=RUINS[ex.ruin],tr=teamTraits(team),N=R.floors.length;
  const policy=tr.has('shincho')&&!ex.morale?'careful':team[0].trait==='sekkachi'||ex.morale?'bold':'normal';
  const day={day:ex.day+1,fl:ex.fl,ev:[]};ex.days.push(day);ex.morale=0;
  // くいしんぼう：きのう おなかいっぱいだと 力が 出る
  team.forEach(m=>{m.tmpAtk=m.full?3:0;if(m.full)day.ev.push({t:'full',who:m.name});m.full=0;});
  const known=ex.fl<ex.known;           // 地図の ある 階
  let detour=false;
  if(tr.has('hoko')&&r()<.35){detour=true;if(r()<.5){ex.loot.mat++;day.ev.push({t:'detour',got:'mat'});}else day.ev.push({t:'detour'});}
  let nB=R.nB?R.nB[known?1:0]:known?1:Math.max(1,3+(tr.has('sekkachi')?1:0)-(tr.has('nonbiri')?1:0));
  if(!known&&G.tools&&G.tools.lantern)nB=Math.max(1,nB-1); // ランタン：明るいので 動物を さけやすい
  const f=R.floors[Math.min(ex.fl,N-1)];
  let retreat=null;
  // 1回の 戦い（自動）。記録を ex に のこし、勝ったかを 返す
  const fight=(en,seed,rr,boss)=>{
    const snap=team.map(cloneChar);
    const B=newBattle({party:team,inv:ex.inv},en);
    const dealt=team.map(()=>0),taken=team.map(()=>0),downs=[];const eDmg={};let cur=null,t=0;
    while(!B.over&&t<(boss?80:40)){
      const ev=battleTurn(B,team.map((m,i)=>m.hp>0?autoCmd(B,i):null),rr);t++;
      for(const e of ev){
        if(e.t==='act')cur={side:e.side,i:e.i};
        else if(e.t==='hit'){if(e.side==='e'&&cur&&cur.side==='p'&&cur.i!=null)dealt[cur.i]+=e.dmg;
          if(e.side==='p'){taken[e.i]+=e.dmg;if(cur&&cur.side==='e'){const nm=B.enemies[cur.i].name.replace(/ [A-D]$/,'');eDmg[nm]=(eDmg[nm]||0)+e.dmg;}}}
        else if(e.t==='die'&&e.side==='p')downs.push(e.i);
      }
    }
    const won=boss?B.over==='win':B.over==='win'||B.over==='fled';
    if(B.over==='win')ex.xp=(ex.xp||0)+Math.round(battleRewards(B).exp*BATTLE_EXP); // 遠征で 行った みんなの 経験値（帰ったら 入る）
    team.forEach((m,i)=>{const S=ex.st[i];S.dealt+=dealt[i];S.taken+=taken[i];if(downs.includes(i))S.downs++;if(m.hp>0&&m.mp<4)S.mpOut++;});
    for(const k in eDmg){ex.eDmg[k]=(ex.eDmg[k]||0)+eDmg[k];}
    for(const e of en){const nm=e.name.replace(/ [A-D]$/,'');ex.eWeak[nm]=e.weak||[];ex.eLook[nm]=e.look;}
    const maxSum=snap.reduce((a,m)=>a+derived(m).maxhp,0),score=taken.reduce((a,b)=>a+b,0)/maxSum+downs.length*.5+(won?0:3)+(boss?9:0); // ボス戦は かならず 見返しに のこす
    if(!ex.tough||score>ex.tough.score)ex.tough={seed,f,snap,score,names:en.map(e=>e.name),boss:boss?ex.ruin:null};
    const mvp=dealt.indexOf(Math.max(...dealt));
    day.ev.push({t:boss?'boss':'battle',names:[...new Set(en.map(e=>e.name.replace(/ [A-D]$/,'')))],won,mvp,downs:downs.map(i=>team[i].name),look:en[0].look,hard:score>.6});
    return won;
  };
  for(let b=0;b<nB;b++){
    if(!team.some(m=>m.hp>0))break;
    const seed=Math.floor(r()*1e9),rr=rng(seed);
    const en=rollGroup(f,rr).slice(0,3);
    const won=fight(en,seed,rr,false);
    if(!won){ex.end='lose';break;}
    const fr=team.map(m=>m.hp/derived(m).maxhp),nDown=team.filter(m=>m.hp<=0).length;
    if(policy==='careful'&&(nDown>0||Math.min(...fr)<.45)){retreat=team.find(m=>m.trait==='shincho');break;}
    if(policy==='normal'&&(nDown>=2||(nDown>=1&&Math.min(...fr.filter(x=>x>0))<.35))){retreat=team[0];break;}
    if(policy==='bold'&&nDown>=2){retreat=team[0];break;}
  }
  team.forEach(m=>m.tmpAtk=0);
  // 進む（地図の ある 階は 2階 進める）。通りぬけた 階で レガシーを さがす
  if(!ex.end&&!retreat&&!detour){
    const step=known?2:1;
    for(let s=0;s<step&&ex.fl<N;s++){
      const got=findOnFloor(ex.ruin,ex.fl,team,r,ex.got,live);
      for(const i of got){ex.loot.leg.push(i);day.ev.push({t:'legacy',i,who:(LEGACY[ex.ruin][i].hid&&team.find(m=>m.trait==='monoshiri')||{}).name});}
      ex.fl++;if(ex.fl>ex.deep){ex.deep=ex.fl;day.ev.push({t:'deeper',fl:ex.fl});}
    }
    if(known)day.ev.push({t:'map'});
    if(ex.fl>=N){ex.end='door';day.ev.push({t:'door'});
      // とびらの 前に 着いたら ボスにも いどむ（主人公が 行かなくても 遺跡を 進められるように）。しんちょうな 隊は 元気な ときだけ
      const fr=team.map(m=>m.hp/derived(m).maxhp);
      if(!(G.ruins&&G.ruins[ex.ruin])&&(policy!=='careful'||Math.min(...fr)>=.6)){
        team.forEach(m=>m.tmpAtk=0);const seed=Math.floor(r()*1e9);
        ex.end=fight([makeBoss(ex.ruin,1)],seed,rng(seed),true)?'boss':'lose';}}
  }
  if(!ex.end&&!retreat&&tr.has('monoshiri')&&r()<.15){ex.loot.mat++;day.ev.push({t:'find',got:'mat'});}
  if(retreat&&!ex.end){ex.end='retreat';day.ev.push({t:'retreat',who:retreat.name,trait:retreat.trait});}
  if(!R.home)camp(ex,team,day); // 日帰りの 遺跡は 野営しない（夕ごはんは 家で）
  ex.day++;
  if(!ex.end&&ex.day>=maxDays(R)){ex.end='time';day.ev.push({t:R.home?'home':'time'});}
  if(!ex.end&&ex.foodOut>=1&&policy!=='bold'){ex.end='food';day.ev.push({t:'foodout'});}
}
// 野営：食べて 回復する（経験値には ならない）。好物だと よく 回復して 元気が 出る
function camp(ex,team,day){
  const meals=[];let hungry=0;
  for(const m of team){
    let need=KCAL_DAY*(m.trait==='kuishinbo'?2:1),got=0,favAte=false,ate={};
    const usable=ex.food.filter(l=>l.n>0&&(ex.day+1)-l.age0<=(SHELF[l.c]||1));
    usable.sort((a,b)=>(b.c===m.fav)-(a.c===m.fav));
    for(const l of usable){while(l.n>0&&got<need){l.n--;got+=expOf(l.c);ate[l.c]=(ate[l.c]||0)+1;if(l.c===m.fav)favAte=true;}if(got>=need)break;}
    const d=derived(m);const fedK=Math.min(1,got/need);
    if(m.hp<=0){if(fedK>0){m.hp=Math.max(1,Math.round(d.maxhp*.25));ex.st[team.indexOf(m)].hurt=1;}}
    else{const k=(fedK>=1?(m.trait==='nonbiri'?.6:.4):fedK>0?.2:.05)+(favAte?.2:0);m.hp=Math.min(d.maxhp,m.hp+Math.round(d.maxhp*k));m.mp=Math.min(d.maxmp,m.mp+Math.round(d.maxmp*k));}
    ex.st[team.indexOf(m)].ate+=got;
    if(m.trait==='kuishinbo'&&fedK>=1)m.full=1;
    if(favAte&&m===team[0])ex.morale=1;   // 先頭が 好物で ごきげんだと、つぎの 日は 引き返しにくい
    if(fedK<1)hungry++;
    meals.push({who:m.name,ate,fav:favAte?m.fav:null,fed:fedK});
  }
  if(hungry)ex.foodOut++;
  day.ev.push({t:'camp',meals,hungry});
}
// 出発の じゅんび。known：地図の ある 階まで。start：近道が あれば そこから
function newEx(ruin,ids,food){
  const known=(G.deep&&G.deep[ruin])||0,start=(G.short&&G.short[ruin]!=null)?Math.min(G.short[ruin],known):0;
  const got=Object.assign({},(G.legacy&&G.legacy[ruin])||{});
  return {id:Date.now()%1e9,ruin,ids,food:food.map(l=>({c:l.c,r:l.r,n:l.n,d:l.d,age0:0})),fl:start,start,known,deep:known,got,day:0,days:[],end:null,foodOut:0,morale:0,
    loot:{mat:0,leg:[]},inv:{herb:0},st:ids.map(()=>({dealt:0,taken:0,downs:0,mpOut:0,ate:0,hurt:0})),eDmg:{},eWeak:{},eLook:{},tough:null};
}
// 見込み：同じ 条件で 何回か ためしに 行かせて みる（本物は 変わらない）
function predictEx(ruin,ids,food,N){
  N=N||24;const R=RUINS[ruin];const res={door:0,lose:0,retreat:0,days:0,downs:ids.map(()=>0),eDmg:{},hungry:0,eWeak:{},deep:0,deeper:0};
  const known=(G.deep&&G.deep[ruin])||0;
  for(let n=0;n<N;n++){
    const team=ids.map(id=>cloneChar(vilOf(id)));team.forEach(fullHeal);
    const ex=newEx(ruin,ids,food),r=rng(1234+n*7919);
    while(!ex.end)exDay(ex,team,r,false);
    if(ex.end==='door'||ex.end==='boss')res.door++;if(ex.end==='boss')res.boss=(res.boss||0)+1;else if(ex.end==='lose')res.lose++;else if(ex.end!=='door')res.retreat++;
    res.days+=ex.day;res.deep+=ex.deep;if(ex.deep>known)res.deeper++;ex.st.forEach((s,i)=>res.downs[i]+=s.downs);if(ex.foodOut)res.hungry++;
    for(const k in ex.eDmg)res.eDmg[k]=(res.eDmg[k]||0)+ex.eDmg[k];Object.assign(res.eWeak,ex.eWeak);
  }
  res.N=N;res.days/=N;res.deep/=N;res.known=known;res.floors=R.floors.length;return res;
}
// ---- 毎晩：遠征を 1日 進める・休んでいる 村人が 回復する ----
function villageNight(){
  const ev=[];G.exps=G.exps||[];
  for(const ex of G.exps){if(ex.end)continue;const team=ex.ids.map(vilOf);exDay(ex,team,rnd,true);
    if(ex.end){const xl=finishEx(ex,team);ev.push(RUINS[ex.ruin].home?team.map(m=>m.name).join('と ')+'が '+RUINS[ex.ruin].n+'から 帰って きた。話を 聞こう':'遠征隊が '+RUINS[ex.ruin].n+'から もどった！ 話を 聞こう');ev.push(...xl);}}
  G.exps=G.exps.filter(ex=>!ex.end);
  if(G.flags.inviteDay!==G.day)autoScout(ev);
  for(const v of G.vil||[]){if(v.away)continue;if(v.rest>0){v.rest--;if(v.rest===0){v.cond='ok';fullHeal(v);ev.push(v.name+'は 元気に なった');}}}
  const H=G.hero;if(H.rest>0){H.rest--;if(H.rest===0){H.cond='ok';fullHeal(H);ev.push(H.name+'の けがが なおった。また 畑に 出られる');}}
  // ボスに 負けた あと、2匹が 元気に なった 朝：主人公を さそう（その日は 2匹だけでは 行かない）
  {const T=['donta','mogu'].map(vilOf);
    if(G.flags.bossLost&&!G.flags.invited&&!(G.ruins&&G.ruins.r0)&&T.every(v=>v&&!v.away&&v.cond==='ok')){G.flags.invited=1;G.flags.invite=1;G.flags.inviteDay=G.day;}}
  return ev;
}
// 遺跡から もどった 仲間が 話を して、行かなかった みんなにも 経験の 半分が 入る
function shareStory(team,xp){
  const out=[];if(!(xp>0))return out;const ids=new Set(team.map(m=>m.id));
  const ups=[];for(const m of team){const L=addExp(m,xp);if(L)ups.push(m.name+' Lv'+L);}
  const home=eaters().filter(m=>!ids.has(m.id)),half=Math.round(xp/2);
  for(const m of home){const L=addExp(m,half);if(L)ups.push(m.name+' Lv'+L);}
  out.push(team.map(m=>m.name).join('・')+'に 経験値 '+xp+(home.length?'。遺跡の 話を 聞いた '+home.length+'匹にも '+half:''));
  if(ups.length)out.push('レベルが 上がった：'+ups.join('・'));
  return out;
}
function finishEx(ex,team){
  const kitL=[];
  team.forEach((m,i)=>{m.away=null;m.full=0;m.tmpAtk=0;const S=ex.st[i];
    // きゅうきゅうばこ（店で 買う 使いきり）が あれば、けがに ならず つかれる だけ
    if((S.hurt||m.hp<=0)&&G.tools&&G.tools.kit>0){G.tools.kit--;m.cond='tired';m.rest=1;m.hp=Math.max(1,m.hp);kitL.push(m.name);}
    else if(S.hurt||m.hp<=0){m.cond='hurt';m.rest=HURT_DAYS+1;m.hp=Math.max(1,m.hp);}
    else if(ex.foodOut||m.hp<derived(m).maxhp*.3){m.cond='tired';m.rest=2;}
    else{m.cond='ok';m.rest=0;fullHeal(m);}});
  G.mat=(G.mat||0)+ex.loot.mat;
  G.deep=G.deep||{};const before=G.deep[ex.ruin]||0;G.deep[ex.ruin]=Math.max(before,ex.deep);
  if(ex.end==='door'||ex.end==='boss'){G.scout=G.scout||{};G.scout[ex.ruin]=1;}
  const bossLines=ex.end==='boss'?bossRewards(ex.ruin):[];
  if(ex.end==='lose'&&ex.days.some(d=>d.ev.some(e=>e.t==='boss'&&!e.won)))G.flags.bossLost=1;
  // 食べのこしは かごに もどす（傷んだ ものは たい肥）
  // のこった 草弁当は かごに もどさず、村の みんなが 半値で 買いとる（むだに なりすぎない ように）
  const bl=ex.food.filter(l=>l.c==='bento').reduce((a,l)=>a+l.n,0),bref=Math.floor(bl*BENTO.price/2);if(bref)G.gold+=bref;
  for(const l of ex.food){if(l.n<=0||l.c==='bento')continue;if(G.day-l.d>(SHELF[l.c]||1)){G.compost+=Math.max(1,Math.ceil(l.n/10));}else addLotBack(l);}
  const rep={id:ex.id,ruin:ex.ruin,ids:ex.ids,names:team.map(m=>m.name),traits:team.map(m=>m.trait),days:ex.days,end:ex.end,loot:ex.loot,st:ex.st,eDmg:ex.eDmg,eWeak:ex.eWeak,eLook:ex.eLook,tough:ex.tough,
    deep0:before,deep:ex.deep,start:ex.start,floors:RUINS[ex.ruin].floors.length,
    food:ex.food.map(l=>({c:l.c,left:l.n})),day:G.day,read:false,eq:team.map(m=>JSON.parse(JSON.stringify(m.eq))),slots:team.map(m=>m.slots.slice())};
  rep.xp=ex.xp||0;rep.boss=bossLines;rep.cards=bossLines.cards||[];G.reports=[rep].concat(G.reports||[]).slice(0,6);
  return (ex.end==='boss'?[team[0].name+'たちが '+RUINS[ex.ruin].boss.n+'を たおした！']:[]).concat(shareStory(team,ex.xp||0)).concat(bref?['のこった 草弁当 '+bl+'こを、村の みんなが 買いとって くれた（+'+bref+'ウォン）']:[]).concat(kitL.length?['きゅうきゅうばこで '+kitL.join('・')+'を 手当てした（けがに ならなかった）']:[]);
}
function addLotBack(l){const L=G.lots.find(x=>x.c===l.c&&x.r===l.r&&x.d===l.d);if(L)L.n+=l.n;else G.lots.push({c:l.c,r:l.r,n:l.n,d:l.d});}
// 送り出す
// bento：草弁当の 数（ウォンで 買って 持たせる）
function sendEx(ruin,ids,picks,bento){
  if(ids.some(id=>{const v=vilOf(id);return !v||v.away;}))return; // もう 出かけている 子は 送らない
  const food=[];for(const p of picks){if(p.n<=0)continue;const L=G.lots[p.li];const n=Math.min(p.n,L.n);L.n-=n;food.push({c:L.c,r:L.r,n,d:L.d});}
  G.lots=G.lots.filter(l=>l.n>0);
  if(bento>0){const n=Math.min(bento,Math.floor(G.gold/BENTO.price));if(n>0){G.gold-=n*BENTO.price;food.push({c:'bento',r:'-',n,d:G.day});}}
  const ex=newEx(ruin,ids,food);ex.food.forEach(l=>l.age0=-(G.day-l.d));
  ids.forEach(id=>{const v=vilOf(id);v.away=ruin;fullHeal(v);});
  G.exps=(G.exps||[]).concat([ex]);save();
}

// ---- r0 は 2匹が 自分で 行く（掲示板が 開く 前。IMPROVE.md 12章）----
// 休んで 元気で、帰って から みんなで 食べたら（腹ごしらえ）また 出かける。
// 強く なる 道は 畑で 育てて 食べる こと、と わかる ように：食べないと 2匹は 出かけない
function autoScout(ev){
  if(G.exOK||(G.ruins&&G.ruins.r0)||!(G.flags&&G.flags.joined))return;
  if((G.exps||[]).some(e=>!e.end))return;
  const T=['donta','mogu'].map(vilOf);if(T.some(v=>!v||v.away||v.cond!=='ok'))return;
  if(G.flags.scouted&&!G.flags.fedSince&&G.seeds&&G.seeds.radish)return; // 1階を ぬけて 赤い 種を 持ち帰るまでは、食べなくても また 行く
  sendEx('r0',['donta','mogu'],[]);G.flags.scouted=1;G.flags.fedSince=0;
  ev.push('けさ、'+T.map(v=>v.name).join('と ')+'が また '+RUINS.r0.n+'へ 出かけた');
}

// 2匹が 主人公を さそう（1回だけ）。モグは 畑の 兆しを 気に する（しんちょう）
function invite(){
  const D=vilOf('donta'),M=vilOf('mogu');
  obabaSay([[D.name,'ロボットに まけちゃった。'+G.hero.name+'が いっしょなら 勝てる 気が する！'],
    [M.name,'でも、畑を あける ことに なるよ。きょうの 畑の ようすを 見てから 決めて。'],
    ['ヒント','いっしょに 行くなら 下の「遺跡」から。行かなくても、みんなで 食べて 強く なれば 2匹で 勝てる。']]);
}
// ---- 朝の さそい：村人が「◯◯へ 行っても いい？」（IMPROVE.md 14章 M7）----
// 畑から 出ない 人にも 遠征が とどく ように、朝の 知らせで 1回 押すだけで 送れる。くわしく 決めたい ときは 掲示板
function exProposal(){
  if(!G.exOK||(G.exps||[]).some(e=>!e.end)||G.flags.propDecl===G.day-1||G.flags.propDecl===G.day)return null;
  const team=(G.vil||[]).filter(v=>!v.away&&v.cond==='ok').sort((a,b)=>b.lv-a.lv).slice(0,2);if(team.length<2)return null;
  const cand=Object.keys(RUINS).filter(id=>ruinOpen(id)&&!(G.ruins&&G.ruins[id])&&!RUINS[id].home&&!(RUINS[id].gate&&!G.vaultOpen));if(!cand.length)return null;
  const want=id=>ruinSeeds(id).filter(x=>!x.hid&&!(G.seeds&&G.seeds[x.k]));
  cand.sort((a,b)=>(RUINS[a].star||1)-(RUINS[b].star||1)||want(b).length-want(a).length);
  const id=cand[0],w=want(id)[0];
  // 食料：夜に 食べる ぶん。ある ぶんの 日数だけ 行く（地図の ある 階は 次から 速い）。1日ぶんも なければ「たりない」と 言うだけ（畑で 育てる 理由に なる）
  const day1=team.reduce((a,v)=>a+KCAL_DAY*(v.trait==='kuishinbo'?2:1),0),need=day1*maxDays(RUINS[id]);
  const have=(G.lots||[]).filter(l=>KCAL100[l.c]&&G.day-l.d<=(SHELF[l.c]||1)).reduce((a,l)=>a+expOf(l.c)*l.n,0);
  // 足りない ぶんを 草弁当で（買える だけ）
  const md=maxDays(RUINS[id]),lackK=Math.max(0,need-have),bn=Math.min(Math.ceil(lackK/BENTO.kcal),Math.floor(G.gold/BENTO.price));
  const days2=Math.min(md,Math.floor((have+bn*BENTO.kcal)/day1));
  return {ruin:id,ids:team.map(v=>v.id),who:team[0],seed:w?CROPS[w.k].name:'',short:have<day1,days:Math.min(md,Math.floor(have/day1)),need:day1,have,bento:days2>Math.min(md,Math.floor(have/day1))?bn:0,days2,md};
}
function sendProposal(P,bento){
  BD={ruin:P.ruin,ids:P.ids,food:{},bento:bento||0};autoFood();depart();
  say(P.ids.map(id=>vilOf(id).name).join('・')+'が '+RUINS[P.ruin].n+'へ 出発した。報告は 朝に とどく。');refresh();
}
