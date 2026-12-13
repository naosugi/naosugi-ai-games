// ---- 遠征：村人が 遺跡を 探索する。戦闘は 2の 戦闘エンジンで 自動（おまかせ）。1日ずつ 進む ----
// 主人公が 自分で 戦うのは 要所（ボス など）だけ。遠征隊が 一番奥の とびらまで 行くと、ボスに いどめる
const KCAL_DAY=260;             // 1匹が 1日に 食べる 量（kcal の めやす）。食べた ぶんは みんなの 経験値に なる
const maxDays=R=>R.floors.length+2;
const RECORDS={
  r1:['『温度 マイナス18度を たもつ こと』 …今は もう 冷えていない。','『芽が 出る 力は、年ごとに 弱く なる。ときどき まいて、種を とりなおす こと』','『わたしたちが いなくなっても、種は のこる』'],
  w1:['『水は 地下から くむ。電気が 止まっても、手で くめるように』','『井戸の 水位 記録：…年目 夏、少し 下がった』'],
  r2:['『土に 落ちた 葉は、また 土に なる』','『ナスは 水を ほしがる。トマトは 少し がまんさせると あまく なる』','『次に 来る だれかへ。この 日誌を のこす』'],
};
const cloneChar=m=>JSON.parse(JSON.stringify(m));
const teamTraits=T=>new Set(T.map(m=>m.trait));
// 1日ぶん 進める。live のときは 本物の 村人と 村の 持ち物が 変わる
function exDay(ex,team,r,live){
  const R=RUINS[ex.ruin],tr=teamTraits(team);
  const policy=tr.has('shincho')?'careful':team[0].trait==='sekkachi'?'bold':'normal';
  const day={day:ex.day+1,fl:ex.fl,ev:[]};ex.days.push(day);
  const f=R.floors[Math.min(ex.fl,R.floors.length-1)];
  // ほうこうおんち：遠まわり
  let detour=false;
  if(tr.has('hoko')&&r()<.35){detour=true;const k=r();if(k<.5){ex.loot.mat++;day.ev.push({t:'detour',got:'mat'});}else{const w=30+Math.floor(r()*40);ex.loot.won+=w;day.ev.push({t:'detour',got:'won',n:w});}}
  const nB=Math.max(1,3+(tr.has('sekkachi')?1:0)-(tr.has('nonbiri')?1:0));
  let retreat=null;
  for(let b=0;b<nB;b++){
    if(!team.some(m=>m.hp>0))break;
    const seed=Math.floor(r()*1e9),rr=rng(seed);
    const snap=team.map(cloneChar);
    const en=rollGroup(f,rr).slice(0,3);
    const B=newBattle({party:team,inv:ex.inv},en);
    const dealt=team.map(()=>0),taken=team.map(()=>0),downs=[];const eDmg={};let cur=null,t=0;
    while(!B.over&&t<40){
      const ev=battleTurn(B,team.map((m,i)=>m.hp>0?autoCmd(B,i):null),rr);t++;
      for(const e of ev){
        if(e.t==='act')cur={side:e.side,i:e.i};
        else if(e.t==='hit'){if(e.side==='e'&&cur&&cur.side==='p'&&cur.i!=null)dealt[cur.i]+=e.dmg;
          if(e.side==='p'){taken[e.i]+=e.dmg;if(cur&&cur.side==='e'){const nm=B.enemies[cur.i].name.replace(/ [A-D]$/,'');eDmg[nm]=(eDmg[nm]||0)+e.dmg;}}}
        else if(e.t==='die'&&e.side==='p')downs.push(e.i);
      }
    }
    const won=B.over==='win'||B.over==='fled';
    const gold=won?battleRewards(B).gold:0;ex.loot.won+=gold;
    team.forEach((m,i)=>{const S=ex.st[i];S.dealt+=dealt[i];S.taken+=taken[i];if(downs.includes(i))S.downs++;if(m.hp>0&&m.mp<4)S.mpOut++;});
    for(const k in eDmg){ex.eDmg[k]=(ex.eDmg[k]||0)+eDmg[k];}
    for(const e of en){const nm=e.name.replace(/ [A-D]$/,'');ex.eWeak[nm]=e.weak||[];ex.eLook[nm]=e.look;}
    const maxSum=snap.reduce((a,m)=>a+derived(m).maxhp,0),score=taken.reduce((a,b)=>a+b,0)/maxSum+downs.length*.5+(won?0:3);
    if(!ex.tough||score>ex.tough.score)ex.tough={seed,f,snap,score,names:en.map(e=>e.name)};
    const mvp=dealt.indexOf(Math.max(...dealt));
    day.ev.push({t:'battle',names:[...new Set(en.map(e=>e.name.replace(/ [A-D]$/,'')))],won,mvp,downs:downs.map(i=>team[i].name),look:en[0].look,hard:score>.6});
    if(!won){ex.end='lose';break;}
    // 引き返すか
    const fr=team.map(m=>m.hp/derived(m).maxhp),nDown=team.filter(m=>m.hp<=0).length;
    if(policy==='careful'&&(nDown>0||Math.min(...fr)<.45)){retreat=team.find(m=>m.trait==='shincho');break;}
    if(policy==='normal'&&(nDown>=2||(nDown>=1&&Math.min(...fr.filter(x=>x>0))<.35))){retreat=team[0];break;}
    if(policy==='bold'&&nDown>=2){retreat=team[0];break;}
  }
  // ひろいもの
  if(!ex.end){
    if(r()<.5){ex.loot.herb++;day.ev.push({t:'find',got:'herb'});}
    if(r()<.25+(tr.has('monoshiri')?.25:0)){ex.loot.mat++;day.ev.push({t:'find',got:'mat'});}
    if(tr.has('sekkachi')&&r()<.4){const w=10+Math.floor(r()*30);ex.loot.won+=w;day.ev.push({t:'find',got:'won',n:w});}
    if(tr.has('monoshiri')&&r()<.45){const L=RECORDS[ex.ruin]||[];const left=L.filter(x=>!ex.loot.rec.includes(x)&&!(live&&(G.records||[]).includes(x)));if(left.length){const x=left[Math.floor(r()*left.length)];ex.loot.rec.push(x);day.ev.push({t:'record',text:x,who:team.find(m=>m.trait==='monoshiri').name});}}
  }
  // 進む
  if(!ex.end&&!retreat&&!detour){ex.fl++;if(ex.fl>=R.floors.length){ex.end='door';day.ev.push({t:'door'});}}
  if(retreat&&!ex.end){ex.end='retreat';day.ev.push({t:'retreat',who:retreat.name,trait:retreat.trait});}
  // 野営：食べて 回復する
  camp(ex,team,day,live);
  ex.day++;
  if(!ex.end&&ex.day>=maxDays(R)){ex.end='time';day.ev.push({t:'time'});}
  if(!ex.end&&ex.foodOut>=1&&policy!=='bold'){ex.end='food';day.ev.push({t:'foodout'});}
}
function camp(ex,team,day,live){
  const meals=[];let hungry=0;
  for(const m of team){
    let need=KCAL_DAY*(m.trait==='kuishinbo'?2:1),got=0,favAte=false,ate={};
    const usable=ex.food.filter(l=>l.n>0&&(ex.day+1)-l.age0<=(SHELF[l.c]||1));
    usable.sort((a,b)=>(b.c===m.fav)-(a.c===m.fav));
    for(const l of usable){while(l.n>0&&got<need){l.n--;got+=expOf(l.c);ate[l.c]=(ate[l.c]||0)+1;if(l.c===m.fav)favAte=true;}if(got>=need)break;}
    const d=derived(m);const fedK=Math.min(1,got/need);
    if(m.hp<=0){if(fedK>0){m.hp=Math.max(1,Math.round(d.maxhp*.25));ex.st[team.indexOf(m)].hurt=1;}}
    else{const k=(fedK>=1?(m.trait==='nonbiri'?.6:.4):fedK>0?.2:.05);m.hp=Math.min(d.maxhp,m.hp+Math.round(d.maxhp*k));m.mp=Math.min(d.maxmp,m.mp+Math.round(d.maxmp*k));}
    const xp=Math.round(got*(favAte?1.2:1));ex.st[team.indexOf(m)].xp+=xp;
    if(live){G.exp=(G.exp||0)+xp;}
    if(fedK<1)hungry++;
    meals.push({who:m.name,ate,fav:favAte?m.fav:null,fed:fedK});
  }
  if(live){const L=syncLevels();if(L)ex.lvUp.push(L);}
  if(hungry)ex.foodOut++;
  day.ev.push({t:'camp',meals,hungry});
}
// 出発の じゅんび
function newEx(ruin,ids,food){
  return {id:Date.now()%1e9,ruin,ids,food:food.map(l=>({c:l.c,r:l.r,n:l.n,d:l.d,age0:0})),fl:0,day:0,days:[],end:null,foodOut:0,
    loot:{won:0,herb:0,mat:0,rec:[]},inv:{herb:0},st:ids.map(()=>({dealt:0,taken:0,downs:0,mpOut:0,xp:0,hurt:0})),eDmg:{},eWeak:{},eLook:{},tough:null,lvUp:[]};
}
// 見込み：同じ 条件で 何回か ためしに 行かせて みる（本物は 変わらない）
function predictEx(ruin,ids,food,N){
  N=N||24;const res={door:0,lose:0,retreat:0,days:0,downs:ids.map(()=>0),eDmg:{},hungry:0,eWeak:{}};
  for(let n=0;n<N;n++){
    const team=ids.map(id=>cloneChar(G.vil.find(v=>v.id===id)));team.forEach(fullHeal);
    const ex=newEx(ruin,ids,food),r=rng(1234+n*7919);
    while(!ex.end)exDay(ex,team,r,false);
    if(ex.end==='door')res.door++;else if(ex.end==='lose')res.lose++;else res.retreat++;
    res.days+=ex.day;ex.st.forEach((s,i)=>res.downs[i]+=s.downs);if(ex.foodOut)res.hungry++;
    for(const k in ex.eDmg)res.eDmg[k]=(res.eDmg[k]||0)+ex.eDmg[k];Object.assign(res.eWeak,ex.eWeak);
  }
  res.N=N;res.days/=N;return res;
}
// ---- 毎晩：遠征を 1日 進める・休んでいる 村人が 回復する・水やり当番 ----
function villageNight(){
  const ev=[];G.exps=G.exps||[];
  for(const ex of G.exps){if(ex.end)continue;const team=ex.ids.map(id=>G.vil.find(v=>v.id===id));exDay(ex,team,rnd,true);
    if(ex.end){finishEx(ex,team);ev.push('📜 遠征隊が '+RUINS[ex.ruin].n+'から もどった！ 報告を 読もう');}}
  G.exps=G.exps.filter(ex=>!ex.end);
  for(const v of G.vil||[]){if(v.away)continue;if(v.rest>0){v.rest--;if(v.rest===0){v.cond='ok';fullHeal(v);ev.push(v.name+'は 元気に なった');}}}
  return ev;
}
function finishEx(ex,team){
  const R=RUINS[ex.ruin];
  team.forEach((m,i)=>{m.away=null;const S=ex.st[i];
    if(S.hurt||m.hp<=0){m.cond='hurt';m.rest=2;m.hp=Math.max(1,m.hp);}
    else if(ex.foodOut||m.hp<derived(m).maxhp*.3){m.cond='tired';m.rest=1;}
    else{m.cond='ok';m.rest=0;fullHeal(m);}});
  G.won+=ex.loot.won;G.inv.herb=(G.inv.herb||0)+ex.loot.herb+(ex.inv.herb||0);G.mat=(G.mat||0)+ex.loot.mat;
  G.records=(G.records||[]).concat(ex.loot.rec);
  if(ex.end==='door'){G.scout=G.scout||{};G.scout[ex.ruin]=1;}
  // 食べのこしは かごに もどす（傷んだ ものは 堆肥）
  for(const l of ex.food){if(l.n<=0)continue;if(G.day-l.d>(SHELF[l.c]||1)){G.compost+=Math.max(1,Math.ceil(l.n/10));}else addLotBack(l);}
  const rep={id:ex.id,ruin:ex.ruin,ids:ex.ids,names:team.map(m=>m.name),traits:team.map(m=>m.trait),days:ex.days,end:ex.end,loot:ex.loot,st:ex.st,eDmg:ex.eDmg,eWeak:ex.eWeak,eLook:ex.eLook,tough:ex.tough,lvUp:ex.lvUp,
    food:ex.food.map(l=>({c:l.c,left:l.n})),day:G.day,read:false,eq:team.map(m=>JSON.parse(JSON.stringify(m.eq))),slots:team.map(m=>m.slots.slice())};
  G.reports=[rep].concat(G.reports||[]).slice(0,6);
}
function addLotBack(l){const L=G.lots.find(x=>x.c===l.c&&x.r===l.r&&x.d===l.d);if(L)L.n+=l.n;else G.lots.push({c:l.c,r:l.r,n:l.n,d:l.d});}
// 送り出す
function sendEx(ruin,ids,picks){
  const food=[];for(const p of picks){if(p.n<=0)continue;const L=G.lots[p.li];const n=Math.min(p.n,L.n);L.n-=n;food.push({c:L.c,r:L.r,n,d:L.d});}
  G.lots=G.lots.filter(l=>l.n>0);
  const ex=newEx(ruin,ids,food);ex.food.forEach(l=>l.age0=-(G.day-l.d));
  ids.forEach(id=>{const v=G.vil.find(x=>x.id===id);v.away=ruin;fullHeal(v);});
  G.exps=(G.exps||[]).concat([ex]);save();
}
