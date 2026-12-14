// ---------- 開始 ----------
function setupG(){bindParty(G);G.exps=(G.exps||[]).filter(ex=>{if(ex.known!=null)return true;for(const id of ex.ids){const v=vilOf(id);if(v)v.away=null;}return false;});
  G.info=G.info||{};if(G.ruins&&G.ruins.r1){G.info.r2=1;G.info.w1=1;}G.deep=G.deep||{};if(G.ruins&&G.ruins.r0){G.info.r1=1;G.info.w1=1;G.info.r2=1;} /* 地下室の 地図で 3つ わかる（14章） */G.legacy=G.legacy||{};G.short=G.short||{};
  for(const r of G.reports||[])if(r.loot&&!r.loot.leg){r.loot.leg=[];r.deep0=0;r.deep=0;}G.reports=G.reports||[];joinVillagers();fixVillagers();if(!G.pids)G.pids=['donta','mogu'];syncLevels();}
function startStory(){nameBox(G.hero,'主人公の 名前',()=>{save();prologue(()=>{G.intro=true;G.snd=SND.on;goFarm();G.qi=G.qi||0;save();refresh();say('毒草の 下から 出てきた 芋。たねいもに して、畑で ふやそう。');setTimeout(questCheck,300);});});}
// 名前を つける（6文字まで）
function nameBox(m,title,done){
  const md=modal('<h2>✏️ '+title+'</h2><input id="nmIn" maxlength="6" value="'+m.name.replace(/"/g,'')+'" style="font:inherit;font-size:18px;width:100%;padding:8px;border:2px solid #b8a078;border-radius:8px;box-sizing:border-box"><p style="font-size:12px;color:#7a6040">6文字まで。あとから 村で かえられる。</p><div class="row"><button data-y class="go">きめる</button></div>',()=>{});
  const inp=md.q('#nmIn');const ok=()=>{const v=inp.value.replace(/[<>&"']/g,'').trim().slice(0,6);if(v)m.name=v;md.close();done&&done();};
  md.q('[data-y]').onclick=ok;inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok();});
}
function fit(){const st=$('stage');const sw=st.clientWidth,sh=st.clientHeight;H=clamp(Math.round(W*sh/sw),232,300);cv.height=H;ctx.imageSmoothingEnabled=false;layout();const s=Math.min(sw/W,sh/H);cv.style.width=Math.floor(W*s)+'px';cv.style.height=Math.floor(H*s)+'px';}
window.addEventListener('resize',fit);try{new ResizeObserver(()=>fit()).observe($('stage'));}catch(e){}
G=load()||farmNewGame();G.zukan=G.zukan||{};G.learned=G.learned||{};
if(!G.lots){G.lots=[];for(const k in (G.basket||{})){const [c,r]=k.split('|');if(G.basket[k]>0)G.lots.push({c,r,n:G.basket[k],d:G.day});}G.basket={};}
if(G.temp==null){G.temp=rollTemp(G.day,G.wx);G.ftemp=rollTemp(G.day+1,G.fc);}
bindParty(G);if(!G.hero)G.hero=newHero();G.inv=G.inv||{};delete G.inv.herb;if(G.hero){G.hero.cond=G.hero.cond||'ok';G.hero.rest=G.hero.rest||0;}G.flags=G.flags||{};if((G.pids||[]).length)G.flags.joined=1;if(G.intro){G.skills=G.skills||{};for(const k of FIRST_SKILLS)G.skills[k]=1;}G.owned=G.owned||{};G.skills=G.skills||{};G.harv=G.harv||{};if(!G.slv){G.slotMax=(G.slotMax||0)>=6?3:2;G.slv=1;}G.dev=G.dev||0;G.ruins=G.ruins||{};G.seeds=G.seeds||{potato:1,radish:1};G.mat=G.mat||0;
if(G.qi==null){G.qi=1;G.plotN=6;G.know=Object.assign({thin:1,earth:1,fert:1,fac:1},G.know||{});if(G.ruins&&G.ruins.r1)G.exOK=1;}
migrateQuests();(()=>{if(G.legacy&&G.legacy.r0&&G.legacy.r0[4]){G.cal=G.cal||{};G.cal.satsuma=1;}if(G.ruins&&G.ruins.r0&&!(G.seeds&&G.seeds.satsuma)){G.seeds=G.seeds||{};G.seeds.satsuma=1;G.legacy=G.legacy||{};(G.legacy.r0=G.legacy.r0||{})[5]=1;}})(),applyStore();
if(G.won!=null){G.gold=(G.gold||0)+G.won;delete G.won;}G.gold=G.gold||0;G.flags=G.flags||{};G.seen=G.seen||{};
if(G.exp){for(const c of [G.hero].concat(G.vil||[]))if(!c.exp)c.exp=G.exp;delete G.exp;}
setupG();G.demand=G.demand||{};G.app=G.app||{};G.today=G.today||{exp:0,groups:[]};
document.body.classList.toggle('reduce',!!G.reduce);
sel=0;refresh();fit();
// 下の ナビ：場所の 移動は ここに まとめる（IMPROVE.md U2）
$('bVil').onclick=()=>{sfx('tap');if(document.body.dataset.scene!=='town')goVillage();};
$('nFarm').onclick=()=>{sfx('tap');if(document.body.dataset.scene!=='farm')goFarm();};
// いまの 場面を body に 書く。ナビや 話の 枠を 出す・出さないを CSS で 切りかえる
function syncScene(){
  let s;
  if(document.getElementById('title'))s='title';
  else if(document.getElementById('story'))s='story';
  else if(document.body.classList.contains('farm'))s='farm';
  else{const m=V2.getMode();s=m==='field'?'ruin':m;}
  if(document.body.dataset.scene===s)return;
  document.body.dataset.scene=s;
  if(s!=='battle'){const bb=$('bossbar');if(bb)bb.hidden=true;document.body.classList.remove('bossb');}
  $('nFarm').classList.toggle('cur',s==='farm');$('bVil').classList.toggle('cur',s==='town');
}
// 序章の 絵の 上と 下の 色で 画面の あまりを ぬる（絵が 画面の 端まで 続いて 見える）
function letterbox(){const sc=document.getElementById('stCv'),st=document.getElementById('story');if(!sc||!st)return;
  try{const x=sc.getContext('2d'),a=x.getImageData(2,0,1,1).data,b=x.getImageData(2,sc.height-1,1,1).data;
    st.style.setProperty('--sky','rgb('+a[0]+','+a[1]+','+a[2]+')');st.style.setProperty('--grd','rgb('+b[0]+','+b[1]+','+b[2]+')');
    // 空と 地面の さかい目を さがして、画面の あまりも そこで ぬりわける
    const col=x.getImageData(2,0,1,sc.height).data;let hy=sc.height>>1;for(let y=0;y<sc.height;y++){const r=col[y*4],g=col[y*4+1],bl=col[y*4+2];if(g>bl+10&&g>r){hy=y;break;}}
    const R=sc.getBoundingClientRect();st.style.setProperty('--hz',Math.round(R.top+hy*R.height/sc.height)+'px');}catch(e){}}
setInterval(()=>{syncScene();letterbox();},120);
document.body.classList.add('farm');
function startGame(){goFarm();if(!G.intro){startStory();return;}say('おかえりなさい。畑の ようすを 見に いこう。');setTimeout(questCheck,400);}
applySet();
showTitle();
requestAnimationFrame(frame);
// 押した ことが 音で わかる ように（CLAUDE.md 品質の 最低ライン）。ボタンの 処理で 効果音が 鳴らなかった ときだけ タップの 音を 足す
// （先に 鳴らすと「売る」の お金の 音などと 二重に なる。lastSE は rules3.js）
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,.mitem,[role=button]');if(!b||b.disabled)return;
  const t0=performance.now();setTimeout(()=>{if(lastSE<t0-5)sfx('tap');},0);});
