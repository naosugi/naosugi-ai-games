// ===== 設定と 記録。キーは この ゲームだけの 名前（シリーズの 記録は さわらない）=====
const SAVE_KEY='wombatgaiden_save_v1',RUN_KEY='wombatgaiden_run_v3',SET_KEY='wombatgaiden_settings';
const rdLS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(e){return d;}},wrLS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const SET=Object.assign({se:2,bgm:2,calm:0,num:1},rdLS(SET_KEY,{}));
const SV=Object.assign({won:0,up:{},clear:{},dex:{},evo:{},seen:{},best:{},pt:['donta','mogu'],solo:0,st:'field',plays:0,total:0,n:{},got:{},king:{},hard:{},hd:0,tix:0},rdLS(SAVE_KEY,{}));
if(rdLS(SAVE_KEY,{}).tix==null)SV.tix=Object.keys(SV.clear).length;   // 2.4までの 記録：クリアした 数だけ きっぷを わたす
const save=()=>wrLS(SAVE_KEY,SV),saveSet=()=>{wrLS(SET_KEY,SET);applyVol();document.body.classList.toggle('calm',!!SET.calm);};
const unlocked=c=>!CHARS[c].un||!!CHARS[c].un(SV),stOpen=s=>{const S=STAGES[s];return S.open?S.open(SV):!S.need||!!SV.clear[S.need];};
// 冒険の とちゅう。どうぶつの 場所までは のこさず、つよさと 時間だけ のこす
function saveRun(){if(!G||!['play','lv','lvfx','chest','pause','intro','fall','job','plan'].includes(G.st)||G.dying&&G.last)return;const w={};for(const k in G.wep)w[k]=G.wep[k].lv;
  save();wrLS(RUN_KEY,{stage:G.stage,hard:G.hard,seed:G.seed,falls:G.falls,party:G.party,jobs:G.m.map(a=>a.jobs),own:G.own,fresh:G.fresh,rkN:G.rkN,plan:G.plan||G.st==='plan'||G.dying&&!G.last?1:0,jobq:G.dying?G.m.filter(a=>a.ch!=='obaba'&&nextJobs(a).length).map(a=>a.i):G.jobq,t:G.t,lv:G.lv,xp:G.xp,pend:G.pend,kills:G.kills,won:G.won,w,pas:G.pas,evo:G.evo,dmgBy:G.dmgBy,loot:G.loot,kcal:G.kcal,ly:G.ly,evi:G.evi-((G.boss||G.st==='intro')?1:0),bossN:G.bossN,hp:G.p.hp,digN:G.p.digN,digCd:G.p.digCd,reroll:G.reroll,leaf:G.leaf,chest:G.chest+(G.dying&&!G.dying.done?1:0)+G.items.filter(i=>i.k==='chest').length+(G.st==='chest'&&!G.opened?1:0)});}
function loadRun(r){newRun(r.stage,r.party,{hard:r.hard,seed:r.seed,load:1});G.falls=r.falls||0;G.m.forEach((a,i)=>a.jobs=r.jobs[i]);for(const k of ['t','lv','xp','pend','kills','won','pas','evo','dmgBy','loot','kcal','ly','evi','bossN','reroll','leaf','chest','own','fresh','rkN','jobq','plan'])G[k]=r[k];G.wep={};for(const k in r.w)G.wep[k]={lv:r.w[k],t:.3,a:0};G.need=XP_NEED(G.lv);calc();G.p.hp=Math.max(10,Math.min(r.hp,G.s.hp));G.p.inv=2;if(r.digN!=null){G.p.digN=Math.min(r.digN,G.s.digMax);G.p.digCd=r.digCd;}}
