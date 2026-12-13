// ---- 村：ドット絵の 村・村人の カード・掲示板（遠征）・報告・店・装備と スキル・祖父母 ----
let VL=null; // 村の 画面の 状態
const VW=320,VH=200;
const vl$=id=>document.getElementById(id);
const homeVil=()=>(G.vil||[]).filter(v=>!v.away);
const unreadRep=()=>(G.reports||[]).filter(r=>!r.read).length;
const condJP=v=>v.away?'遠征中':v.cond==='hurt'?'けが（あと'+v.rest+'日）':v.cond==='tired'?'つかれ（あと'+v.rest+'日）':'元気';
const isHeal=k=>SKILLS[k]&&['heal','healall','revive'].includes(SKILLS[k].kind);

function villageMenu(){
  if(busy()||night)return;
  const nj=joinVillagers();
  let el=vl$('vl');if(el)el.remove();
  el=document.createElement('div');el.id='vl';
  el.innerHTML='<div id="vlTop"><b>🏘 ユーカリ村</b><span id="vlInfo"></span></div><canvas id="vlCv" width="'+VW+'" height="'+VH+'"></canvas>'+
    '<div id="vlMsg"></div><div id="vlChips"></div><div id="vlCmd"></div>';
  document.getElementById('app').appendChild(el);
  VL={t:0,ag:[],bub:[],walkOut:null,walkIn:null,stamp:0};
  for(const v of homeVil())VL.ag.push(newAgent(v));
  vl$('vlCv').addEventListener('click',vlTap);
  vlRefresh();
  // 帰ってきた 遠征隊は 道から 歩いて くる
  const fresh=(G.reports||[]).find(r=>!r.read&&!r.shown);
  if(fresh){fresh.shown=1;save();VL.walkIn=fresh.ids.slice();VL.ag.filter(a=>fresh.ids.includes(a.id)).forEach(a=>{a.x=VW+20+Math.random()*30;a.y=150+Math.random()*10;a.tx=150+Math.random()*60;a.ty=140+Math.random()*30;a.walk=1;});
    vlSay('遠征隊が 帰ってきた！ 📜 報告が とどいている。');sfx('fanfare');}
  else if(nj.length){vlSay('🏠 村に '+nj.join('・')+'が 引っこしてきた！ パーティにも 遠征にも さそえる。');sfx('fanfare');}
  else vlSay(villageLine());
  requestAnimationFrame(vlDraw);
}
function vlClose(){const el=vl$('vl');if(el)el.remove();VL=null;}
function vlSay(t){const m=vl$('vlMsg');if(m)m.textContent=t;}
function villageLine(){
  const ex=(G.exps||[])[0];
  if(ex)return '遠征隊（'+ex.ids.map(id=>G.vil.find(v=>v.id===id).name).join('・')+'）は '+RUINS[ex.ruin].n+'へ 行っている。'+(ex.day+1)+'日目。';
  const h=homeVil().filter(v=>v.cond==='ok');
  if(h.length>=1)return '掲示板で 遠征を たのむと、村人が 遺跡を 探索してくれる。村人を タップすると くわしく 見られる。';
  return 'みんな 休んでいる。あしたには 元気に なるよ。';
}
function vlRefresh(){
  if(!VL)return;
  vl$('vlInfo').textContent='発展 '+(G.dev||0)+'　💰'+G.won+'　🌿'+(G.inv.herb||0)+'　🧩'+(G.mat||0);
  vl$('vlChips').innerHTML=(G.vil||[]).map(v=>'<button class="vchip'+(v.away?' away':v.cond!=='ok'?' rest':'')+'" data-v="'+v.id+'"><canvas width="40" height="40" data-face="'+v.id+'"></canvas><b>'+v.name+'</b><small>Lv'+v.lv+' '+(v.away?'🗺':v.cond==='hurt'?'🩹':v.cond==='tired'?'💤':'')+'</small></button>').join('');
  vl$('vlChips').querySelectorAll('[data-face]').forEach(c=>faceIcon(c,G.vil.find(v=>v.id===c.dataset.face)));
  vl$('vlChips').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{sfx('tap');vilCard(b.dataset.v);});
  const ur=unreadRep();
  const B=[
    {n:'📋 掲示板<br><small>遠征を たのむ</small>',cls:'go',f:boardMenu},
    {n:'📜 報告'+(ur?' <em class="badge">'+ur+'</em>':'')+'<br><small>'+(G.reports&&G.reports.length?G.reports.length+'つ':'まだ ない')+'</small>',f:reportList,dis:!(G.reports&&G.reports.length)},
    {n:'🏪 店',f:shopMenu},{n:'⚔ パーティ<br><small>'+G.party.map(m=>m.name).join('・')+'</small>',f:partyMenu},
    {n:'👴 おじいちゃんたち',f:grandMenu},{n:'🙋 水やり<br><small>'+(G.ask?'たのんでいる':'たのんでいない')+'</small>',f:askMenu},
    {n:'🗺 自分たちで 遺跡へ',f:()=>{vlClose();departMenu();}},{n:'🌱 畑へ もどる',f:()=>{vlClose();refresh();}},
  ];
  const c=vl$('vlCmd');c.innerHTML='';for(const b of B){const x=document.createElement('button');x.innerHTML=b.n;if(b.cls)x.className=b.cls;if(b.dis)x.disabled=true;x.onclick=()=>{sfx('tap');b.f();};c.appendChild(x);}
}
// 顔アイコン（正面の ドット絵の 上半分）
function faceIcon(c,v){if(!v)return;const s=wombatSprite(v.look,'front',{eye:v.cond==='ok'?undefined:'half'});const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,40,40);x.drawImage(s,0,0,s.width,Math.min(s.height,30),0,2,s.width,Math.min(s.height,30));}

// ---- 村の ドット絵 ----
function newAgent(v){return {id:v.id,x:40+Math.random()*240,y:120+Math.random()*60,tx:0,ty:0,dir:1,walk:0,wait:Math.random()*90|0,ph:0};}
const SPOT={board:{x:136,y:78,w:48,h:40},shop:{x:236,y:46,w:76,h:62},grand:{x:6,y:44,w:70,h:62},road:{x:290,y:130,w:30,h:40}};
function vlTap(e){
  if(!VL)return;const cv=vl$('vlCv'),r=cv.getBoundingClientRect();const x=(e.clientX-r.left)*VW/r.width,y=(e.clientY-r.top)*VH/r.height;
  const hit=VL.ag.slice().sort((a,b)=>b.y-a.y).find(a=>Math.abs(a.x-x)<20&&y>a.y-34&&y<a.y+4);
  if(hit){sfx('tap');const v=vilOf(hit.id);VL.bub.push({id:hit.id,s:'！',t:40});return vilCard(hit.id);}
  const inS=s=>x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h;
  if(inS(SPOT.board)){sfx('tap');return boardMenu();}
  if(inS(SPOT.shop)){sfx('tap');return shopMenu();}
  if(inS(SPOT.grand)){sfx('tap');return grandMenu();}
  if(inS(SPOT.road)){vlSay('遺跡へ つづく 道。'+((G.exps||[]).length?'遠征隊は この 先に いる。':''));}
}
function vlDraw(){
  if(!VL)return;const cv=vl$('vlCv');if(!cv)return;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;VL.t++;
  const T=VL.t,R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h);};
  const s=season();const grass={spring:'#7ab84e',summer:'#5aa03a',autumn:'#9aa84a',winter:'#8a9a70'}[s]||'#7ab84e';
  // 空と 遠くの 丘
  R(0,0,VW,60,'#9ad0f0');R(0,40,VW,20,'#b8e0f4');
  for(let i=0;i<5;i++){const cx=((i*83+T*.05)%(VW+60))-30;R(cx,12+i%3*7,24,5,'#fff');R(cx+4,9+i%3*7,14,4,'#fff');}
  x.fillStyle='#6a9a5a';x.beginPath();x.moveTo(0,58);for(let i=0;i<=VW;i+=20)x.lineTo(i,46+Math.sin(i*.03)*6);x.lineTo(VW,60);x.fill();
  // ユーカリの 木
  for(const tx of [96,206,300]){R(tx,24,4,36,'#c8b8a0');R(tx-10,14,24,14,'#5a8a6a');R(tx-6,8,16,8,'#6a9a7a');}
  R(0,58,VW,VH-58,grass);
  for(let i=0;i<40;i++)R((i*53)%VW,64+(i*37)%130,2,3,'rgba(0,60,0,.25)');
  // 道（遺跡へ）
  R(0,148,VW,20,'#c8a878');R(0,148,VW,2,'#a88858');for(let i=0;i<16;i++)R((i*41)%VW,152+(i*7)%12,3,2,'#b09060');
  R(296,128,3,20,'#7a5636');R(286,124,24,10,'#d8b880');x.fillStyle='#5a3a20';x.font='7px sans-serif';x.fillText('いせき→',287,132);
  // 祖父母の 家
  R(10,62,60,40,'#c89868');R(10,62,60,3,'#e0b888');R(4,50,72,14,'#8a4a2a');R(10,44,60,8,'#a85a32');R(34,80,14,22,'#5a3a20');R(16,70,10,10,'#ffe8a0');R(54,70,10,10,'#ffe8a0');
  if(T%120<60)R(60,30-(T%60)/6,4,4,'rgba(255,255,255,.6)');
  // 掲示板
  const b=SPOT.board;R(b.x+4,b.y+18,3,22,'#6a4626');R(b.x+b.w-7,b.y+18,3,22,'#6a4626');R(b.x,b.y,b.w,24,'#a87a48');R(b.x,b.y,b.w,2,'#c89a68');
  const papers=1+(homeVil().filter(v=>v.cond==='ok').length?1:0)+(unreadRep()?1:0);
  for(let i=0;i<papers;i++){R(b.x+4+i*14,b.y+4,11,14,'#f8f0dc');R(b.x+6+i*14,b.y+7,7,1,'#8a7a5a');R(b.x+6+i*14,b.y+10,6,1,'#8a7a5a');}
  if(unreadRep()){const k=Math.sin(T*.15)*1.5;R(b.x+b.w-12,b.y-6+k,8,8,'#d8463a');x.fillStyle='#fff';x.font='bold 7px sans-serif';x.fillText('!',b.x+b.w-9,b.y+1+k);}
  // 店
  const sp=SPOT.shop;R(sp.x+4,sp.y+24,sp.w-8,36,'#d8b888');for(let i=0;i<7;i++)R(sp.x+i*11,sp.y+14,11,12,i%2?'#f4efe4':'#d8463a');R(sp.x,sp.y+12,sp.w,3,'#8a3a2a');
  R(sp.x+10,sp.y+38,sp.w-20,6,'#8a6a44');for(let i=0;i<5;i++)R(sp.x+14+i*10,sp.y+33,6,5,['#e8c040','#c84a3a','#7ab84e','#a8783a','#e88a3a'][i]);
  x.fillStyle='#5a3a20';x.font='bold 8px sans-serif';x.fillText('みせ',sp.x+28,sp.y+10);
  if(G.well){R(100,112,22,12,'#8a8a8a');R(98,110,26,3,'#aaa');R(104,100,2,12,'#6a4626');R(116,100,2,12,'#6a4626');R(102,98,18,3,'#8a4a2a');}
  // 村人
  for(const a of VL.ag){const v=vilOf(a.id);if(!v)continue;
    if(v.cond!=='ok'&&!VL.walkIn){a.walk=0;continue;}
    if(a.wait>0){a.wait--;a.walk=0;continue;}
    if(!a.tx){a.tx=20+Math.random()*280;a.ty=112+Math.random()*76;}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(d<2){a.tx=0;a.walk=0;a.wait=60+Math.random()*160|0;if(Math.random()<.35)VL.bub.push({id:a.id,s:bubbleOf(v),t:70});}
    else{const sp_=v.trait==='sekkachi'?1.1:v.trait==='nonbiri'?.35:.6;a.x+=dx/d*sp_;a.y+=dy/d*sp_;a.dir=dx>0?1:-1;a.walk=1;}
  }
  if(VL.walkOut){let all=true;for(const a of VL.ag)if(VL.walkOut.includes(a.id)){a.tx=VW+40;a.ty=158;a.wait=0;if(a.x<VW+20)all=false;}if(all){VL.ag=VL.ag.filter(a=>!VL.walkOut.includes(a.id));VL.walkOut=null;vlRefresh();}}
  if(VL.walkIn&&VL.ag.filter(a=>VL.walkIn.includes(a.id)).every(a=>!a.walk&&a.x<VW)){VL.walkIn=null;VL.stamp=60;}
  const list=VL.ag.slice().sort((a,b)=>a.y-b.y);
  for(const a of list){const v=vilOf(a.id);if(!v)continue;const sleep=v.cond!=='ok'&&!VL.walkIn;
    const ph=a.walk?((T/6|0)%2):0;const spr=wombatSprite(v.look,'side',sleep?{eye:'closed',low:2}:{walk:a.walk?1:0,wp:ph,bob:a.walk?ph:0});
    x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(a.x,a.y,14,3,0,0,7);x.fill();
    x.save();x.translate(a.x|0,0);if(a.dir<0)x.scale(-1,1);x.drawImage(spr,-24,(a.y|0)-spr.height+2);x.restore();
    if(sleep){x.fillStyle='#fff';x.font='bold 8px sans-serif';x.fillText(v.cond==='hurt'?'🩹':'z',a.x+10,a.y-30-((T/20|0)%3)*3);}
  }
  // ふきだし
  VL.bub=VL.bub.filter(q=>q.t-->0);
  for(const q of VL.bub){const a=VL.ag.find(z=>z.id===q.id);if(!a)continue;const w=Math.max(16,q.s.length*9+6);R(a.x-w/2,a.y-50,w,14,'#fff');R(a.x-2,a.y-36,4,3,'#fff');x.fillStyle='#3a2a1a';x.font='9px sans-serif';x.textAlign='center';x.fillText(q.s,a.x,a.y-40);x.textAlign='left';}
  if(VL.stamp>0){VL.stamp--;const k=Math.min(1,(60-VL.stamp)/8);x.save();x.translate(160,96);x.scale(2-k,2-k);x.globalAlpha=Math.min(1,VL.stamp/20);R(-48,-14,96,28,'#f8f0dc');x.strokeStyle='#d8463a';x.lineWidth=2;x.strokeRect(-46,-12,92,24);x.fillStyle='#d8463a';x.font='bold 12px sans-serif';x.textAlign='center';x.fillText('📜 報告 とうちゃく',0,5);x.restore();}
  requestAnimationFrame(vlDraw);
}
function bubbleOf(v){const r=Math.random();if(r<.3&&CROPS[v.fav])return CROPS[v.fav].name.slice(0,4)+'♪';if(r<.5)return '♪';
  return {sekkachi:'はやく！',shincho:'…ふむ',nonbiri:'ふぁ〜',monoshiri:'なるほど',kuishinbo:'はらへった',hoko:'ここどこ'}[v.trait]||'♪';}

// ---- 村人の カード ----
const VOICE={
  sekkachi:{hi:'つぎは どこへ 行く？ はやく 決めよう！',hurt:'いてて…でも あしたには 走れるさ！',tired:'ちょっと だけ 休む。ちょっと だけ！'},
  shincho:{hi:'遺跡は あぶない。じゅんびが 大事だよ。',hurt:'むりは しない ほうが いい。休むよ。',tired:'つかれた ときは 休む。それも しごと。'},
  nonbiri:{hi:'ふぁ〜。いい 天気だねえ。',hurt:'のんびり なおすよ〜。',tired:'すやすや…'},
  monoshiri:{hi:'遺跡の かべの 字、もっと 読みたいな。',hurt:'けがの ときは 本を 読むに かぎる。',tired:'ねむいけど、記録の つづきが 気になる…'},
  kuishinbo:{hi:'おなか すいた。'+'好物、ある？',hurt:'たくさん 食べれば なおる…はず。',tired:'ごはん 食べたら 元気に なる。'},
  hoko:{hi:'こないだ 道に まよって、きれいな 泉を 見つけたよ。',hurt:'まよって ころんだ…',tired:'あるきすぎて へとへと…'},
};
function vilCard(id,back){
  const v=vilOf(id);if(!v)return;const d=derived(v);const T=TRAITS[v.trait];
  const line=VOICE[v.trait][v.cond==='ok'?'hi':v.cond]||'';
  const lastRep=(G.reports||[]).find(r=>r.ids.includes(id));
  const inP=(G.pids||[]).includes(id);
  let h='<div class="vcard"><canvas width="40" height="40" data-big></canvas><div><h2 style="margin:0">'+v.name+' <small>Lv'+v.lv+'</small> <button class="mini" data-nm>✏️</button></h2>'+
    '<div><em class="tag tr">'+T.n+'</em> <em class="tag">好物：'+(CROPS[v.fav]?CROPS[v.fav].name:'？')+'</em> <em class="tag'+(v.cond!=='ok'||v.away?' ng':'')+'">'+condJP(v)+'</em>'+(inP?' <em class="tag">⚔ パーティ</em>':'')+'</div></div></div>'+
    '<div class="talk"><p>「'+line+'」</p></div>'+
    '<p style="font-size:12px;color:#7a6040;margin:2px 0">'+T.d+'</p>'+
    '<div class="grow"><span>HPの のび <b>'+growWord(v.gh)+'</b></span><span>MPの のび <b>'+growWord(v.gm)+'</b></span>'+(Object.keys(v.bon||{}).length?'<span>とくい <b>'+bonText(v.bon)+'</b></span>':'')+'</div>'+
    '<small>HP '+(v.away?'':Math.max(0,v.hp)+'/')+d.maxhp+'・MP '+d.maxmp+'・こうげき '+d.atk+'・ぼうぎょ '+d.def+'・まりょく '+d.mag+'・すばやさ '+d.spd+'</small>';
  h+=['w','a','x'].map(s=>{const E=EQUIP[v.eq[s]];return '<div class="eqr"><span>'+SLOT_JP[s]+'</span><b>'+(E?E.n:'なし')+'</b><button data-eq="'+s+'"'+(v.away?' disabled':'')+'>かえる</button></div>';}).join('')+
    '<div class="eqr"><span>スキル '+v.slots.length+'/'+slotCap(v)+'</span><b>'+(v.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'</b><button data-sk'+(v.away?' disabled':'')+'>つける</button></div>';
  if(!v.away)h+='<div class="lb"><button data-pt>'+(inP?'パーティから はずす':'⚔ パーティに 入れる')+'</button></div>';
  if(lastRep)h+='<p style="font-size:12px;margin:6px 0 0">前の 遠征：'+RUINS[lastRep.ruin].n+'（'+endJP(lastRep.end)+'）</p>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();if(back)back();else vlRefresh();};
  const c=m.q('[data-big]');const s=wombatSprite(v.look,'front',{eye:v.cond==='ok'?'happy':'half'});c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);
  m.bg.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{m.close();equipPick(v,b.dataset.eq,()=>vilCard(id,back));});
  const sk=m.q('[data-sk]');if(sk)sk.onclick=()=>{m.close();skillPick(v,()=>vilCard(id,back));};
  m.q('[data-nm]').onclick=()=>{m.close();nameBox(v,v.name+'の 名前',()=>{save();vlRefresh();vilCard(id,back);});};
  const pt=m.q('[data-pt]');if(pt)pt.onclick=()=>{m.close();if(inP){G.pids=G.pids.filter(x=>x!==id);save();vilCard(id,back);}else partySwap(id,()=>vilCard(id,back));};
}
const endJP=e=>({door:'いちばん 奥の とびらまで 行けた',lose:'たおれて もどった',retreat:'とちゅうで 引き返した',time:'日数ぎれで もどった',food:'食料ぎれで もどった'}[e]||e);

// ---- 掲示板：遠征を 組む ----
let BD=null;
function boardMenu(){
  const ok=homeVil().filter(v=>v.cond==='ok');
  let h='<h2>📋 掲示板</h2>';
  if((G.exps||[]).length)h+=(G.exps).map(ex=>'<div class="fc on"><div class="fct">🗺 <b>'+RUINS[ex.ruin].n+'</b> <em class="tag">遠征中 '+(ex.day+1)+'日目</em></div><small>'+ex.ids.map(id=>vilOf(id).name).join('・')+'</small></div>').join('');
  h+='<p style="font-size:13px;margin:4px 0">遠征の 行き先を えらぶ。村人は 1日に 1階ずつ 進み、夜は 持たせた 食料を 食べて 休む。いちばん 奥の とびらまで 行けたら、主人公たちが ボスに いどめる。</p>';
  for(const id in RUINS){const R=RUINS[id],open=ruinOpen(id),done=G.ruins&&G.ruins[id],sc=G.scout&&G.scout[id];
    h+='<div class="fc'+(open?'':' lk')+'"><div class="fct">'+(R.sub?'⛏':'🏛')+' <b>'+R.n+'</b> '+(done?'<em class="tag">ボスを 止めた</em>':sc?'<em class="tag">とびらまで 行けた</em>':'')+'</div><small>'+R.floors.length+'階・強さ めやす：2の 地下'+R.floors[0]+'〜'+R.floors[R.floors.length-1]+'階・最大 '+maxDays(R)+'日</small>'+
      (open?'<div class="lb"><button data-r="'+id+'"'+(ok.length?'':' disabled')+'>ここへ 送る</button></div>':'<small class="png">主人公たちが '+RUINS[R.need].n+'の ボスを 止めると 行ける</small>')+'</div>';}
  if(!ok.length)h+='<p class="png" style="font-size:12px">いま 行ける 村人が いない（遠征中か 休んでいる）。</p>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.bg.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{m.close();BD={ruin:b.dataset.r,ids:[],food:{}};teamPick();});
}
function teamPick(){
  const R=RUINS[BD.ruin];
  let h='<h2>👥 '+R.n+'へ 行く 3匹</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">1〜3匹。性格で 進み方が かわる。先頭の 性格が 隊の やり方に なる（しんちょうが いれば 早めに 引き返す）。⚔は パーティの 村人（遠征中は パーティから ぬける）。</p>';
  for(const v of G.vil){const on=BD.ids.includes(v.id),can=!v.away&&v.cond==='ok';const d=derived(v);
    h+='<div class="fc'+(on?' on':'')+(can?'':' lk')+'" data-t="'+v.id+'"><div class="fct"><canvas width="40" height="40" data-face="'+v.id+'" class="fic"></canvas><b>'+v.name+'</b> Lv'+v.lv+' <em class="tag tr">'+TRAITS[v.trait].n+'</em>'+(on?' <em class="tag">'+(BD.ids.indexOf(v.id)+1)+'番め</em>':'')+((G.pids||[]).includes(v.id)?' <em class="tag">⚔</em>':'')+'</div>'+
      '<small>HP '+d.maxhp+'・こうげき '+d.atk+'・ぼうぎょ '+d.def+'・まりょく '+d.mag+'　スキル：'+(v.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'</small>'+(can?'':'<small class="png">'+condJP(v)+'</small>')+'</div>';}
  h+='<div class="row"><button data-n>もどる</button><button data-y class="go"'+(BD.ids.length?'':' disabled')+'>食料を えらぶ →</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();boardMenu();};
  m.bg.querySelectorAll('[data-face]').forEach(c=>faceIcon(c,vilOf(c.dataset.face)));
  m.bg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const id=b.dataset.t,v=vilOf(id);if(v.away||v.cond!=='ok')return;sfx('tap');
    if(BD.ids.includes(id))BD.ids=BD.ids.filter(x=>x!==id);else if(BD.ids.length<3)BD.ids.push(id);m.close();teamPick();});
  m.q('[data-y]').onclick=()=>{m.close();if(!Object.keys(BD.food).length)autoFood();foodPick();};
}
const eatable=()=>G.lots.map((l,i)=>({l,i})).filter(o=>KCAL100[o.l.c]);
function needKcal(){const R=RUINS[BD.ruin];return BD.ids.reduce((a,id)=>a+KCAL_DAY*(vilOf(id).trait==='kuishinbo'?2:1),0)*maxDays(R);}
function foodKcal(){let k=0;for(const i in BD.food){const L=G.lots[i];if(L)k+=expOf(L.c)*BD.food[i];}return k;}
function autoFood(){
  BD.food={};let need=needKcal();
  const L=eatable().sort((a,b)=>(SHELF[b.l.c]||1)-(SHELF[a.l.c]||1)||(expOf(b.l.c)-expOf(a.l.c)));
  for(const o of L){if(need<=0)break;const per=expOf(o.l.c);const n=Math.min(o.l.n,Math.ceil(need/per));if(n>0){BD.food[o.i]=n;need-=n*per;}}
}
function foodPick(){
  const R=RUINS[BD.ruin],need=needKcal(),have=foodKcal(),days=maxDays(R);
  let h='<h2>🥔 持たせる 食料</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">夜に 食べて 回復する。食べた ぶんは みんなの 経験値に なる。好物だと 少し 多く 育つ。日もちしない 野菜は 2日目には 傷む。</p>'+
    '<div class="meter"><i style="width:'+Math.min(100,Math.round(have/need*100))+'%;background:'+(have>=need?'#5ab84a':'#e8a040')+'"></i></div><p style="font-size:13px;margin:2px 0">'+have+' / '+need+'（'+days+'日ぶんの めやす）'+(have>=need?'　たりる':'　<b class="png">たりない</b>')+'</p>';
  const L=eatable();
  if(!L.length)h+='<p>かごに 食べられる ものが ない。食料なしでも 行けるが、ほとんど 回復できない。</p>';
  for(const o of L){const c=CROPS[o.l.c],n=BD.food[o.i]||0;const favs=BD.ids.filter(id=>vilOf(id).fav===o.l.c).map(id=>vilOf(id).name);
    h+='<div class="fr"><canvas width="20" height="20" data-ic="'+o.l.c+'"></canvas><span><b>'+c.name+'</b> <small>×'+o.l.n+'・1'+unitOf(o.l.c)+' '+expOf(o.l.c)+'・日もち '+(SHELF[o.l.c]||1)+'日'+(favs.length?'・<span style="color:#c84a3a">'+favs.join('・')+'の 好物</span>':'')+'</small></span>'+
      '<button data-m="'+o.i+'">−</button><b class="qn">'+n+'</b><button data-p="'+o.i+'">＋</button></div>';}
  h+='<div class="row"><button data-auto>おすすめ</button><button data-z>0に</button></div><div class="row"><button data-n>もどる</button><button data-y class="go">見込みを 見る →</button></div>';
  const m=modal(h);m.bg.querySelectorAll('[data-ic]').forEach(c=>iconCanvas(c,c.dataset.ic));
  const re=()=>{m.close();foodPick();};
  m.bg.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=b.dataset.p;BD.food[i]=Math.min(G.lots[i].n,(BD.food[i]||0)+1);re();});
  m.bg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const i=b.dataset.p||b.dataset.m;BD.food[i]=Math.max(0,(BD.food[i]||0)-1);if(!BD.food[i])delete BD.food[i];re();});
  m.q('[data-auto]').onclick=()=>{autoFood();re();};m.q('[data-z]').onclick=()=>{BD.food={};re();};
  m.q('[data-n]').onclick=()=>{m.close();teamPick();};
  m.q('[data-y]').onclick=()=>{m.close();forecast();};
}
function picks(){return Object.keys(BD.food).map(i=>({li:+i,n:BD.food[i]}));}
function forecast(){
  const food=picks().map(p=>({c:G.lots[p.li].c,r:G.lots[p.li].r,n:p.n,d:G.lots[p.li].d}));
  const res=predictEx(BD.ruin,BD.ids,food,24);const R=RUINS[BD.ruin];
  const pDoor=res.door/res.N,pLose=res.lose/res.N;const team=BD.ids.map(vilOf);
  const word=p=>{const k=Math.round(p*10);return k>=9?'ほぼ 行ける':k>=6?'たぶん 行ける':k>=4?'半々':k>=1?'きびしい':p>0?'まれに 行ける':'まず むり';};
  let h='<h2>🔮 見込み</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">今の 装備と 食料で '+res.N+'回 ためしに 行かせた けっか（本番は 運で かわる）。</p>'+
    '<div class="fc"><div class="fct">🚪 いちばん 奥まで：<b>'+word(pDoor)+'</b>（'+Math.round(pDoor*10)+'割）</div><div class="meter"><i style="width:'+Math.round(pDoor*100)+'%;background:#5ab84a"></i><i style="width:'+Math.round(pLose*100)+'%;background:#d8463a"></i></div>'+
    '<small>🟩 奥まで '+res.door+'回・🟥 たおれて もどる '+res.lose+'回・⬜ 引き返す など '+res.retreat+'回　かかる 日数 平均 '+res.days.toFixed(1)+'日</small></div>';
  const tips=makeTips({team,slots:team.map(v=>v.slots),eq:team.map(v=>v.eq),downs:res.downs.map(x=>x/res.N),mpOut:team.map(()=>0),dealt:null,eDmg:res.eDmg,eWeak:res.eWeak,hungry:res.hungry/res.N,ruin:BD.ruin,door:pDoor});
  h+=tipHtml(tips,'ためすと よさそうな こと');
  h+='<div class="row"><button data-n>食料に もどる</button><button data-t>メンバーを かえる</button></div><div class="row"><button data-y class="go">🚩 送り出す</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();foodPick();};m.q('[data-t]').onclick=()=>{m.close();teamPick();};
  bindTips(m,tips,()=>forecast());
  m.q('[data-y]').onclick=()=>{m.close();depart();};
}
function depart(){
  const ids=BD.ids.slice(),R=RUINS[BD.ruin];sendEx(BD.ruin,ids,picks());BD=null;
  sfx('stamp');vlSay('🚩 '+ids.map(id=>vilOf(id).name).join('・')+'が '+R.n+'へ 出発した！ 毎晩 1日ずつ 進む。');
  if(VL){VL.walkOut=ids;for(const id of ids)VL.bub.push({id,s:'いってきます',t:80});}
  vlRefresh();
}

// ---- 調整の ヒント（見込みと ふりかえりで 共通）----
// o: {team, slots, eq, downs[], mpOut[], dealt[]|null, eDmg{}, eWeak{}, hungry(0-1), ruin, door(0-1)}
function makeTips(o){
  const tips=[];const all=o.slots.flat();
  const enemyTop=Object.keys(o.eDmg).sort((a,b)=>o.eDmg[b]-o.eDmg[a])[0];
  if(enemyTop){const W=(o.eWeak[enemyTop]||[]);
    if(W.length){const has=all.some(k=>SKILLS[k]&&(W.includes(SKILLS[k].el)||SKILLS[k].el==='best'));
      if(!has){const cand=Object.keys(UNLOCK).filter(k=>SKILLS[k]&&W.includes(SKILLS[k].el));const got=cand.filter(k=>G.skills&&G.skills[k]);
        tips.push({i:'🎯',t:'いちばん いたかった 相手は <b>'+enemyTop+'</b>。'+W.map(w=>EL_NAME[w]).join('・')+'に よわい。'+(got.length?'「'+got.map(k=>SKILLS[k].name).join('」「')+'」を だれかに つけると 早く たおせそう。':cand.length?'その わざは まだ ない（'+condText(...UNLOCK[cand[0]][0])+'で 解放）。':''),act:got.length?'skill':null});}
      else tips.push({i:'🎯',t:'いちばん いたかった 相手は <b>'+enemyTop+'</b>（'+W.map(w=>EL_NAME[w]).join('・')+'に よわい）。よわい わざは もう 持っている。'});}
    else tips.push({i:'🎯',t:'いちばん いたかった 相手は <b>'+enemyTop+'</b>。'});}
  const mx=Math.max(...o.downs);
  if(mx>=.3){const i=o.downs.indexOf(mx),v=o.team[i];const A=EQUIP[o.eq[i].a];
    tips.push({i:'🩹',t:'<b>'+v.name+'</b>が よく たおれる（1回の 遠征で '+(mx>=1?Math.round(mx)+'回':'ときどき')+'）。きもの（今：'+(A?A.n:'なし')+'）や HPの ふえる こものを。',who:v.id,act:'equip'});}
  const healer=all.some(isHeal);
  if(!healer&&o.downs.reduce((a,b)=>a+b,0)>=.3){const got=Object.keys(G.skills||{}).filter(isHeal);
    tips.push({i:'💚',t:'回復の わざを 持つ 村人が いない。'+(got.length?'「'+got.map(k=>SKILLS[k].name).join('」「')+'」を つけると 長く 戦える。':'トマトや エダマメを 育てると「いやし」が 解放される。'),act:got.length?'skill':null});}
  o.mpOut.forEach((n,i)=>{if(n>=3){const v=o.team[i];tips.push({i:'💧',t:'<b>'+v.name+'</b>は MPが 切れがち。MPの ふえる 装備（つえ・すず）を。',who:v.id,act:'equip'});}});
  if(o.dealt){const avg=o.dealt.reduce((a,b)=>a+b,0)/o.dealt.length;o.dealt.forEach((n,i)=>{const v=o.team[i];if(o.team.length>1&&n<avg*.4&&!o.slots[i].some(isHeal)){const W=EQUIP[o.eq[i].w];tips.push({i:'🐾',t:'<b>'+v.name+'</b>の こうげきが 弱め。てもの（今：'+(W?W.n:'なし')+'）を かえると 戦いが 早く おわる。',who:v.id,act:'equip'});}});}
  if(o.hungry>=.3)tips.push({i:'🥔',t:'食料が たりなく なった'+(o.hungry<1?'（ときどき）':'')+'。日もちする 芋を 多めに。くいしんぼうは 2倍 食べる。'});
  const sh=o.team.find(v=>v.trait==='shincho');
  if(sh&&o.door<.6&&mx<1)tips.push({i:'🐢',t:'しんちょうな <b>'+sh.name+'</b>が いると 早めに 引き返す。けがは 少ないが 奥まで 行きにくい。',who:sh.id});
  if(o.door>=.85&&mx<.3)tips.push({i:'🌟',t:'らくに 進めた。もっと 奥の 遺跡も ためせそう。'});
  if(!tips.length)tips.push({i:'🙂',t:'とくに 気になる ところは ない。'});
  return tips.slice(0,5);
}
function tipHtml(tips,title){return '<h3 style="margin:8px 0 4px;font-size:14px">💡 '+title+'</h3>'+tips.map((t,j)=>'<div class="tip"><span>'+t.i+'</span><p>'+t.t+'</p>'+(t.who?'<button data-tip="'+j+'">'+vilOf(t.who).name+'を 見る</button>':t.act==='skill'?'<button data-tip="'+j+'">スキルを つける</button>':'')+'</div>').join('');}
function bindTips(m,tips,back){m.bg.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{const t=tips[+b.dataset.tip];m.close();
  if(t.who)vilCard(t.who,back);else{const ids=BD?BD.ids:[];const v=vilOf(ids[0])||homeVil()[0];if(v)skillPick(v,back);}});}

// ---- 報告：絵日記と ふりかえり ----
function reportList(){
  const L=G.reports||[];
  let h='<h2>📜 遠征の 報告</h2>'+L.map((r,i)=>'<div class="fc'+(r.read?'':' on')+'" data-rp="'+i+'"><div class="fct">'+(r.read?'':'<em class="tag ng">新しい</em> ')+'<b>'+RUINS[r.ruin].n+'</b> <small>'+dateLabel(r.day)+'</small></div><small>'+r.names.join('・')+'　'+endJP(r.end)+'</small></div>').join('');
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.bg.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{m.close();openReport(+b.dataset.rp,0);});
}
function openReport(ri,pg){
  const r=G.reports[ri];if(!r)return;const n=r.days.length;
  if(pg>=n)return reviewPage(ri);
  const d=r.days[pg],who=r.names[pg%r.names.length],tr=r.traits[pg%r.traits.length];
  const lines=diaryLines(r,d,tr);
  let h='<div class="diary"><div class="dhd"><b>'+(pg+1)+'日目</b><span>'+RUINS[r.ruin].n+'　'+(Math.min(d.fl,RUINS[r.ruin].floors.length-1)+1)+'階</span></div>'+
    '<canvas width="160" height="80" data-pic></canvas><div class="dtx">'+lines.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="dsg">（'+who+'の 日記）</div></div>'+
    '<div class="pgs">'+Array.from({length:n+1},(_,i)=>'<i class="'+(i===pg?'on':'')+'"></i>').join('')+'</div>'+
    '<div class="row"><button data-p'+(pg?'':' disabled')+'>◀ まえ</button><button data-n>とじる</button><button data-x class="go">'+(pg+1<n?'つぎ ▶':'ふりかえり ▶')+'</button></div>';
  const m=modal(h);drawDiaryPic(m.q('[data-pic]'),r,d);
  m.q('[data-n]').onclick=()=>{m.close();r.read=true;save();vlRefresh();};
  m.q('[data-x]').onclick=()=>{m.close();sfx('tap');openReport(ri,pg+1);};
  m.q('[data-p]').onclick=()=>{m.close();openReport(ri,pg-1);};
}
const DV={ // 性格ごとの 書きぶり
  sekkachi:{win:['{e}なんか あっというまさ！','{e}を けちらした！'],hard:['{e}は てごわかった。でも 前へ 進む！'],down:['{d}が たおれた！ いそぎすぎたかな…'],find:'ひろいものも 走りながら ゲット！',camp:'{f}を ぱぱっと 食べた。',fav:'{w}は 好物の {c}で ごきげん。',hungry:'食料が たりない！ はらぺこで 走れない！',retreat:'{w}が「もどろう」って。くやしい！',door:'いちばん 奥の とびらに ついた！ 中で 何かが 動いてる！',detour:'近道の つもりが 遠まわり。'},
  shincho:{win:['{e}と たたかった。よく 見て、あぶなげなく。'],hard:['{e}は 強かった。みんなの 体力に 気を つけないと。'],down:['{d}が たおれた。ここが 引き際かも しれない。'],find:'たなを よく しらべた。',camp:'{f}を 食べて 体力を もどした。',fav:'{w}は 好物の {c}を 大事そうに 食べていた。',hungry:'食料が たりなかった。つぎは もっと 持って こよう。',retreat:'あぶないと 思ったので 引き返す ことに した。けがを するより いい。',door:'奥の とびらまで 来た。今日は ここまで。主人公たちに 知らせよう。',detour:'道を まちがえた。地図を つけよう。'},
  nonbiri:{win:['{e}が 来たけど、なんとか なったよ〜。'],hard:['{e}、つよかった〜。ふぅ。'],down:['{d}が たおれちゃった…。'],find:'すわって 休んでたら、なにか 落ちてた。',camp:'{f}を ゆっくり 食べた。おいしかった〜。',fav:'{w}は 好物の {c}で にこにこ。',hungry:'おなか すいた〜。食料、たりなかった〜。',retreat:'{w}が かえろうって。かえろ〜。',door:'奥の とびらに ついたよ〜。中、こわそう〜。',detour:'のんびり 歩いてたら、まいご。'},
  monoshiri:{win:['{e}と 遭遇。生態を 観察しつつ 撃退。'],hard:['{e}は 予想より 強かった。記録しておく。'],down:['{d}が 戦闘不能。原因を 考える 必要が ある。'],find:'かべの 棚を 調べた。',camp:'{f}を 食べた。栄養は だいじ。',fav:'{w}は 好物の {c}を 食べて 元気が 出た らしい。',hungry:'食料不足。計算が あまかった。',retreat:'{w}の 判断で 撤退。記録を まとめて 帰る。',door:'最深部の とびらを 確認。中の 機械は まだ 動いている。',detour:'迷った。しかし 新しい 通路を 発見。'},
  kuishinbo:{win:['{e}を やっつけた！ おなか すいた！'],hard:['{e}つよい…。力が 出ない…。'],down:['{d}が たおれた…ごはん 食べさせて あげたい。'],find:'食べられない ものを ひろった。ざんねん。',camp:'{f}を 食べた！ もっと 食べたい！',fav:'好物の {c}！ {w}は しあわせ。',hungry:'食料が もう ない…。',retreat:'{w}が もどるって。かえったら ごはん！',door:'奥の とびらだ！ 中に 食べものは…なさそう。',detour:'いい においの する ほうへ 行ったら まよった。'},
  hoko:{win:['{e}が いた。たおした。ここ どこだろう。'],hard:['{e}つよかった。にげ道も わからないし…。'],down:['{d}が たおれた。帰り道 わかるかな…。'],find:'まよった 先で 見つけた。',camp:'{f}を 食べた。',fav:'{w}は 好物の {c}で うれしそう。',hungry:'食料が たりない。道も わからない。',retreat:'{w}が 帰ろうって。道 わかるの？',door:'とびらだ。たぶん いちばん 奥…だと 思う。',detour:'また まよった。でも 思わぬ ものを 見つけた。'},
};
const pickOne=(a,k)=>a[k%a.length];
function diaryLines(r,d,tr){
  const V=DV[tr]||DV.shincho,out=[];let bi=0;
  const fill=(s,o)=>s.replace(/\{(\w)\}/g,(_,k)=>o[k]||'');
  const bts=d.ev.filter(e=>e.t==='battle');
  if(bts.length){const lost=bts.find(e=>!e.won);const hard=bts.find(e=>e.hard);
    const names=[...new Set(bts.flatMap(e=>e.names))].slice(0,3).join('や ');
    if(lost)out.push('<b>'+lost.names.join('と ')+'に まけて しまった。</b>目が さめたら 遺跡の 入り口だった。');
    else{let s=(bts.length>1?'今日は '+bts.length+'回 たたかった。':'')+fill(pickOne(hard?V.hard:V.win,d.day),{e:hard?hard.names.join('と '):names});
      const cnt={};bts.forEach(e=>{if(r.names[e.mvp])cnt[e.mvp]=(cnt[e.mvp]||0)+1;});const mv=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
      if(mv!=null)s+=' '+r.names[mv]+'が 大かつやく。';out.push(s);}
    const downs=[...new Set(bts.flatMap(e=>e.downs))];if(downs.length&&!lost)out.push(fill(pickOne(V.down,d.day),{d:downs.join('と ')}));}
  for(const e of d.ev){
    if(e.t==='battle')continue;
    else if(e.t==='find'){if(d.ev.find(z=>z.t==='find')!==e)continue;const got=d.ev.filter(z=>z.t==='find').map(z=>z.got==='herb'?'🌿やくそう':z.got==='mat'?'🧩ざいりょう':'💰'+z.n+'ウォン');out.push(V.find+'（'+got.join('・')+'）');}
    else if(e.t==='detour')out.push(V.detour+'（'+(e.got==='mat'?'🧩ざいりょう':'💰'+e.n+'ウォン')+'）');
    else if(e.t==='record')out.push('📖 '+e.who+'が かべの 記録を 読んだ。<br><i>'+e.text+'</i>');
    else if(e.t==='door')out.push('<b>'+V.door+'</b>');
    else if(e.t==='retreat')out.push(fill(V.retreat,{w:e.who}));
    else if(e.t==='time')out.push('予定の 日数が すぎたので 帰る ことに した。');
    else if(e.t==='foodout')out.push('食料が つきたので 帰る ことに した。');
    else if(e.t==='camp'){const foods={};e.meals.forEach(m=>{for(const c in m.ate)foods[c]=(foods[c]||0)+m.ate[c];});
      const fs=Object.keys(foods).map(c=>CROPS[c].name).join('と ');
      out.push(fs?'🔥 '+fill(V.camp,{f:fs}):'🔥 夜。食べる ものが なかった。');
      const fv=e.meals.find(m=>m.fav);if(fv)out.push(fill(V.fav,{w:fv.who,c:CROPS[fv.fav].name}));
      if(e.hungry&&fs)out.push(V.hungry);}
  }
  return out;
}
function drawDiaryPic(c,r,d){
  const x=c.getContext('2d');x.imageSmoothingEnabled=false;const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const col=RUINS[r.ruin].col;R(0,0,160,80,col[0]);R(0,56,160,24,'#2a2a30');
  const door=d.ev.find(e=>e.t==='door'),rec=d.ev.find(e=>e.t==='record'),bt=d.ev.filter(e=>e.t==='battle'),lost=bt.find(e=>!e.won),hard=bt.find(e=>e.hard)||(d.day%2?null:bt[0]);
  const team=r.ids.map(vilOf).filter(Boolean);
  const drawTeam=(x0,pose)=>[1,0,2].filter(i=>team[i]).forEach(i=>{const v=team[i],s=wombatSprite(v.look,'side',pose);x.drawImage(s,x0+i*32,(i===1?52:62)-s.height+2);});
  if(door){R(102,6,50,50,'#1a1a20');R(104,8,46,48,'#4a4a58');R(126,8,2,48,'#2a2a30');R(112,28,4,4,'#ffd060');R(138,28,4,4,'#ffd060');drawTeam(0,{},false);}
  else if(lost){const e=r.eLook&&r.eLook[lost.names[0]];if(e){const s=enemySprite(e);const k=Math.min(1.2,48/s.height);x.drawImage(s,112,60-s.height*k,s.width*k,s.height*k);}drawTeam(0,{eye:'closed',low:3},false);}
  else if(rec){R(40,8,80,56,'#f8f0dc');R(40,8,80,3,'#c8b890');for(let i=0;i<8;i++)R(48,18+i*5,64-(i%3)*10,1,'#6a5a3a');const v=team.find(t=>t.trait==='monoshiri')||team[0];const s=wombatSprite(v.look,'front',{eye:'happy'});x.drawImage(s,120,60-s.height+4);}
  else if(hard){const e=r.eLook&&r.eLook[hard.names[0]];if(e){const s=enemySprite(e);const k=Math.min(1.2,48/s.height);x.drawImage(s,112,60-s.height*k,s.width*k,s.height*k);}drawTeam(0,{},false);}
  else{x.fillStyle='rgba(10,10,30,.5)';x.fillRect(0,0,160,80);for(let i=0;i<9;i++)R((i*37)%150+5,(i*13)%30+4,1,1,'#fff8c0');R(116,50,18,6,'#6a4626');R(120,40,10,10,'#ff9a30');R(123,35,4,6,'#ffe060');drawTeam(2,{eye:'happy'},false);}
  // 夜の 野営は 右下に 小さく
  x.fillStyle='rgba(255,240,200,.85)';x.font='9px sans-serif';x.fillText(d.ev.some(e=>e.t==='camp'&&e.meals.some(m=>m.fav))?'♪':'',148,12);
}
function reviewPage(ri){
  const r=G.reports[ri];r.read=true;save();const team=r.ids.map(vilOf);const R=RUINS[r.ruin];
  const mxD=Math.max(1,...r.st.map(s=>s.dealt)),mxT=Math.max(1,...r.st.map(s=>s.taken));
  let h='<h2>📊 ふりかえり</h2><div class="fc'+(r.end==='door'?' on':'')+'"><div class="fct">'+(r.end==='door'?'🚪':r.end==='lose'?'💫':'↩')+' <b>'+endJP(r.end)+'</b></div><small>'+R.n+'・'+r.days.length+'日・'+r.names.join('・')+'</small></div>';
  const L=r.loot;h+='<p style="font-size:13px;margin:4px 0">もちかえった もの：'+([L.won?'💰'+L.won+'ウォン':'',L.herb?'🌿やくそう'+L.herb:'',L.mat?'🧩ざいりょう'+L.mat:'',L.rec.length?'📖記録'+L.rec.length:''].filter(Boolean).join('・')||'なし')+'</p>';
  if(r.end==='door'&&!(G.ruins&&G.ruins[r.ruin]))h+='<p class="hi">🚪 '+R.n+'の とびらまでの 道が わかった。主人公たちは「自分たちで 遺跡へ」から とびらの 前まで 直行できる。</p>';
  if(r.lvUp.length)h+='<p style="font-size:13px;margin:4px 0">⭐ 遠征で 食べた ぶんで みんな Lv'+Math.max(...r.lvUp.map(Number))+'に 上がった！</p>';
  h+='<table class="rv"><tr><th></th><th>あたえた</th><th>うけた</th><th>🩹</th><th>⭐</th></tr>'+r.st.map((s,i)=>'<tr><td>'+r.names[i]+'</td><td><i class="bar" style="width:'+Math.round(s.dealt/mxD*48)+'px"></i>'+s.dealt+'</td><td><i class="bar rd" style="width:'+Math.round(s.taken/mxT*48)+'px"></i>'+s.taken+'</td><td>'+(s.downs||'')+'</td><td>'+s.xp+'</td></tr>').join('')+'</table>'+
    '<small style="color:#7a6040">🩹＝たおれた 回数・⭐＝食べた ぶん（みんなの 経験値に なる）</small>';
  const left=r.food.filter(f=>f.left>0);if(left.length)h+='<p style="font-size:12px;margin:4px 0">食べのこし：'+left.map(f=>CROPS[f.c].name+'×'+f.left).join('・')+'（かごに もどした）</p>';
  const tips=makeTips({team,slots:r.slots,eq:r.eq,downs:r.st.map(s=>s.downs),mpOut:r.st.map(s=>s.mpOut),dealt:r.st.map(s=>s.dealt),eDmg:r.eDmg,eWeak:r.eWeak,hungry:r.days.some(d=>d.ev.some(e=>e.t==='camp'&&e.hungry))?1:0,ruin:r.ruin,door:r.end==='door'?1:0});
  h+=tipHtml(tips,'つぎに ためすと よさそうな こと');
  h+='<div class="row">'+(r.tough?'<button data-rp>🎬 いちばん くるしかった 戦いを 見る</button>':'')+'</div><div class="row"><button data-b>◀ 日記</button><button data-n class="go">とじる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};m.q('[data-b]').onclick=()=>{m.close();openReport(ri,r.days.length-1);};
  const rp=m.q('[data-rp]');if(rp)rp.onclick=()=>{m.close();replay(ri);};
  bindTips(m,tips,()=>reviewPage(ri));
}
// ---- 見返し：同じ たねで もう一度 戦わせて、早送りで 見せる ----
async function replay(ri){
  const r=G.reports[ri],T=r.tough;if(!T)return;
  const team=T.snap.map(cloneChar),rr=rng(T.seed);const en=rollGroup(T.f,rr).slice(0,3);
  const B=newBattle({party:team,inv:{herb:0}},en);
  let el=document.getElementById('rp');if(el)el.remove();el=document.createElement('div');el.id='rp';
  el.innerHTML='<div id="dgTop"><span>🎬 見返し（'+RUINS[r.ruin].n+'）</span><span id="rpSp"></span></div><canvas id="dgCv" width="224" height="140"></canvas><div id="dgParty"></div><div id="dgMsg"></div><div id="dgCmd"></div>';
  document.getElementById('app').appendChild(el);
  let speed=2,stop=false;const cv=el.querySelector('#dgCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const flash=en.map(()=>0);let shake=0;
  const draw=()=>{const C=RUINS[r.ruin].col;const sh=shake>0?(shake--,(Math.random()-.5)*4|0):0;x.save();x.translate(sh,0);x.fillStyle=C[0];x.fillRect(0,0,224,140);x.fillStyle=C[1];x.beginPath();x.moveTo(70,30);x.lineTo(154,30);x.lineTo(224,110);x.lineTo(0,110);x.fill();x.fillStyle='#2a2a30';x.fillRect(0,110,224,30);
    B.enemies.forEach((e,i)=>{if(e.hp<=0)return;const s=enemySprite(e.look);const k=Math.min(1.6,90/Math.max(s.width,s.height)*(B.enemies.length>2?.8:1));const w=s.width*k,h=s.height*k,cx=(i+.5)*224/B.enemies.length;x.globalAlpha=flash[i]>0?(flash[i]--%2?.4:1):1;x.drawImage(s,cx-w/2|0,112-h|0,w|0,h|0);x.globalAlpha=1;
      x.fillStyle='#000';x.fillRect(cx-20,116,40,4);x.fillStyle='#e8c040';x.fillRect(cx-19,117,38*e.hp/e.max,2);});
    x.restore();};
  const party=()=>{el.querySelector('#dgParty').innerHTML=team.map((m,i)=>{const d=derived(m),hp=Math.max(0,m.hp),hr=hp/d.maxhp;return '<div class="pc'+(hp<=0?' dead':'')+'"><b>'+m.name+'</b><div class="hb"><i style="width:'+Math.round(hr*100)+'%;background:'+(hr<.3?'#e0503a':'#5ab84a')+'"></i></div><small>HP '+hp+'/'+d.maxhp+'</small><div class="hb mb"><i style="width:'+(d.maxmp?Math.round(m.mp/d.maxmp*100):0)+'%"></i></div></div>';}).join('');};
  const say_=t=>{el.querySelector('#dgMsg').textContent=t;};
  const btns=()=>{const c=el.querySelector('#dgCmd');c.innerHTML='';[[speed===1?'▶ ふつう ✓':'▶ ふつう',()=>{speed=1;btns();}],[speed===2?'⏩ はやい ✓':'⏩ はやい',()=>{speed=2;btns();}],[speed===4?'⏭ とても はやい ✓':'⏭ とても はやい',()=>{speed=4;btns();}],['✖ おわる',()=>{stop=true;}]].forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=f;c.appendChild(b);});};
  const W=ms=>new Promise(res=>setTimeout(res,ms/speed));
  party();btns();draw();say_(T.names.join('、')+'が あらわれた！（村人は おまかせで 戦う）');await W(900);
  let t=0;
  while(!B.over&&t<40&&!stop){const ev=battleTurn(B,team.map((m,i)=>m.hp>0?autoCmd(B,i):null),rr);t++;
    for(const e of ev){if(stop)break;
      if(e.t==='hit'){if(e.side==='e')flash[e.i]=6;else shake=6;}
      if(e.text)say_(e.text);party();draw();if(e.text||e.t==='hit')await W(e.t==='act'?500:350);}}
  if(!stop){say_(B.over==='win'?'かった！':B.over==='lose'?'まけて しまった…':'戦いが おわった。');draw();await W(1200);}
  el.remove();reviewPage(ri);
}

// ---- 水やり ----
function askMenu(){
  const m=modal('<h2>🙋 水やりを たのむ</h2><p>畑の 水やりを 村の みんなに たのむと、遠くの 遺跡へ 何日か でかけられる。</p>'+
    '<p style="font-size:13px">みんなは 言われた とおり、土が 乾いていたら ほどよく 水を やる（やり方の 上手・下手は ない）。ただ、急な 天気の 変化には 合わせられない。<br>たのんでいる あいだは、遺跡から もどった 夜にも 水を やってくれる。</p>'+
    '<div class="row"><button data-n>もどる</button><button data-y class="go">'+(G.ask?'たのむのを やめる':'たのむ')+'</button></div>');
  m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.q('[data-y]').onclick=()=>{G.ask=!G.ask;save();m.close();vlSay(G.ask?'水やりを 村の みんなに たのんだ。':'水やりは 自分たちで やることに した。');vlRefresh();};
}
// ---- 店 ----
function shopMenu(){
  const dev=G.dev||0;G.owned=G.owned||{};
  let h='<h2>🏪 店</h2><p style="font-size:13px;margin-top:-4px">💰'+G.won+'ウォン。村が 発展すると 品物が ふえる。買った 装備は 主人公にも 村人にも つけられる。</p>';
  h+='<div class="fc"><div class="fct">🌿 <b>やくそう</b> <small>'+ITEMS.herb.price+'ウォン</small></div><small>HPが '+ITEMS.herb.heal+' もどる（主人公が 使う）。もっている：'+(G.inv.herb||0)+'</small><div class="lb"><button data-herb'+(G.won<ITEMS.herb.price?' disabled':'')+'>買う</button></div></div>';
  for(const id in EQUIP){const E=EQUIP[id];if(!E.price)continue;const locked=E.dev>dev;
    h+='<div class="fc'+(locked?' lk':'')+'"><div class="fct">'+SLOT_JP[E.slot]+'：<b>'+E.n+'</b> <small>'+E.price+'ウォン</small>'+(G.owned[id]?' <em class="tag">もっている '+G.owned[id]+'</em>':'')+'</div><small>'+eqStatText(E)+'</small>'+
      (locked?'<small class="png">村の 発展 '+E.dev+'で 店に ならぶ</small>':'<div class="lb"><button data-buy="'+id+'"'+(G.won<E.price?' disabled':'')+'>買う</button></div>')+'</div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.q('[data-herb]').onclick=()=>{if(G.won<ITEMS.herb.price)return;G.won-=ITEMS.herb.price;G.inv.herb=(G.inv.herb||0)+1;save();refresh();m.close();shopMenu();};
  m.bg.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy;if(G.won<EQUIP[id].price)return;G.won-=EQUIP[id].price;G.owned[id]=(G.owned[id]||0)+1;sfx('stamp');save();refresh();m.close();shopMenu();});
}
// 持っている 装備のうち、だれも つけていない 数（主人公と 村人 ぜんぶで 数える）
function freeCount(id){const used=allChars().filter(m=>m.eq&&Object.values(m.eq).includes(id)).length;return (G.owned[id]||0)-used+(EQUIP[id].price===0?99:0);}
const bonText=b=>[['atk','こうげき'],['def','ぼうぎょ'],['mag','まりょく'],['spd','すばやさ']].filter(([k])=>b[k]).map(([k,n])=>n+'+'+b[k]).join('・');
// パーティに 村人を 入れる（2匹まで。いっぱいなら 入れかえる 相手を えらぶ）
function partySwap(id,back){
  G.pids=(G.pids||[]).filter(x=>vilOf(x));
  if(G.pids.length<2){G.pids.push(id);save();sfx('stamp');return back();}
  const m=modal('<h2>だれと 入れかえる？</h2>'+G.pids.map(p=>'<div class="lb"><button data-sw="'+p+'">'+vilOf(p).name+'</button></div>').join('')+'<div class="row"><button data-n>やめる</button></div>');
  m.q('[data-n]').onclick=()=>{m.close();back();};
  m.bg.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{G.pids=G.pids.map(p=>p===b.dataset.sw?id:p);save();sfx('stamp');m.close();back();});
}
// ---- パーティ：主人公＋村人 2匹。装備と スキル ----
function partyMenu(){
  G.owned=G.owned||{};const L=G.hero.lv;
  let h='<h2>⚔ パーティ</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">主人公と 村人 2匹で 遺跡の ボスに いどむ。レベルは みんな 共通（⭐Lv'+L+'・つぎまで '+(expForLv(L+1)-G.exp)+'）。HP・MPの のびと とくいな ことは 1匹ずつ ちがう。</p>';
  const mems=[G.hero].concat((G.pids||[]).map(vilOf).filter(Boolean));
  mems.forEach((m,i)=>{const d=derived(m);const off=m.vil&&!canJoin(m);
    h+='<div class="fc'+(off?' lk':'')+'"><div class="fct"><canvas width="40" height="40" class="fic" data-fc="'+m.id+'"></canvas><b>'+m.name+'</b>'+(m.hero?' <em class="tag">主人公</em>':' <em class="tag tr">'+TRAITS[m.trait].n+'</em>')+' <button class="mini" data-nm="'+m.id+'">✏️</button>'+(off?' <em class="tag ng">'+condJP(m)+'</em>':'')+'</div><small>HP '+d.maxhp+'・MP '+d.maxmp+'・こうげき '+d.atk+'・ぼうぎょ '+d.def+'・まりょく '+d.mag+'・すばやさ '+d.spd+'</small>'+
      ['w','a','x'].map(s=>{const E=EQUIP[m.eq[s]];return '<div class="eqr"><span>'+SLOT_JP[s]+'</span><b>'+(E?E.n:'なし')+'</b><button data-eq="'+m.id+':'+s+'"'+(m.away?' disabled':'')+'>かえる</button></div>';}).join('')+
      '<div class="eqr"><span>スキル '+m.slots.length+'/'+slotMax()+'</span><b>'+(m.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'</b><button data-sk="'+m.id+'"'+(m.away?' disabled':'')+'>つける</button></div>'+
      (m.vil?'<div class="lb"><button data-out="'+m.id+'">はずす</button></div>':'')+'</div>';});
  if(mems.length<3)h+='<p style="font-size:13px">あと '+(3-mems.length)+'匹 さそえる：</p>';
  const cand=(G.vil||[]).filter(v=>!(G.pids||[]).includes(v.id));
  if(mems.length<3)h+='<div class="vg">'+cand.map(v=>'<button data-in="'+v.id+'"'+(canJoin(v)?'':' disabled')+'>'+v.name+'<br><small>'+TRAITS[v.trait].n+(canJoin(v)?'':'・'+condJP(v))+'</small></button>').join('')+'</div>';
  if(mems.some(m=>m.vil&&!canJoin(m)))h+='<p class="png" style="font-size:12px">遠征中や けがの 村人は いっしょに 行けない。</p>';
  h+='<div class="row"><button data-book>📕 スキルの 解放条件</button><button data-n>もどる</button></div>';
  const m=modal(h);const byId=id=>id==='hero'?G.hero:vilOf(id);
  m.q('[data-n]').onclick=()=>{m.close();if(VL)vlRefresh();};m.q('[data-book]').onclick=()=>{m.close();skillBook();};
  m.bg.querySelectorAll('[data-fc]').forEach(c=>{const x=byId(c.dataset.fc);if(x.vil)faceIcon(c,x);else{const s=sprite({},'front');const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s,0,0,s.width,Math.min(s.height,30),0,6,s.width,Math.min(s.height,30));}});
  m.bg.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.eq.split(':');m.close();equipPick(byId(i),s,partyMenu);});
  m.bg.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{m.close();skillPick(byId(b.dataset.sk),partyMenu);});
  m.bg.querySelectorAll('[data-nm]').forEach(b=>b.onclick=()=>{const x=byId(b.dataset.nm);m.close();nameBox(x,x.name+'の 名前',()=>{save();if(VL)vlRefresh();partyMenu();});});
  m.bg.querySelectorAll('[data-out]').forEach(b=>b.onclick=()=>{G.pids=G.pids.filter(x=>x!==b.dataset.out);save();m.close();partyMenu();});
  m.bg.querySelectorAll('[data-in]').forEach(b=>b.onclick=()=>{G.pids=(G.pids||[]).concat([b.dataset.in]).slice(0,2);sfx('stamp');save();m.close();partyMenu();});
}
function equipPick(mem,s,back){
  const cur=mem.eq[s];
  const list=Object.keys(EQUIP).filter(id=>EQUIP[id].slot===s&&(id===cur||freeCount(id)>0));
  const before=derived(mem);
  let h='<h2>'+mem.name+'の '+SLOT_JP[s]+'</h2>';
  for(const id of list){const E=EQUIP[id];const sv=mem.eq[s];mem.eq[s]=id;const d=derived(mem);mem.eq[s]=sv;
    const diff=(k,n)=>{const v=d[k]-before[k];return v?'<span class="'+(v>0?'fg':'fb')+'">'+n+(v>0?'+':'')+v+'</span> ':'';};
    h+='<div class="fc'+(id===cur?' on':'')+'"><div class="fct"><b>'+E.n+'</b>'+(id===cur?' <em class="tag">つけている</em>':'')+'</div><small>'+eqStatText(E)+'</small><small>'+diff('maxhp','HP')+diff('maxmp','MP')+diff('atk','こうげき')+diff('def','ぼうぎょ')+diff('mag','まりょく')+diff('spd','すばやさ')+'</small>'+
      (id===cur?'':'<div class="lb"><button data-pick="'+id+'">つける</button></div>')+'</div>';}
  if(list.length<=1)h+='<p style="font-size:12px;color:#7a6040">あまっている 装備が ない。店で 買うと ふえる。</p>';
  if(s==='x'&&cur)h+='<div class="lb"><button data-off>はずす</button></div>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();back();};
  const fix=()=>{const d=derived(mem);mem.hp=Math.min(mem.hp,d.maxhp)||d.maxhp;mem.mp=Math.min(mem.mp,d.maxmp);};
  m.bg.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{mem.eq[s]=b.dataset.pick;fix();sfx('stamp');save();m.close();back();});
  const off=m.q('[data-off]');if(off)off.onclick=()=>{mem.eq[s]=null;fix();save();m.close();back();};
}
function skillPick(mem,back){
  const got=Object.keys(G.skills||{}).filter(k=>SKILLS[k]);const cap=slotCap(mem);
  got.sort((a,b)=>UNIQUE.has(a)-UNIQUE.has(b));
  let h='<h2>'+mem.name+'の スキル（'+mem.slots.length+'/'+cap+'）</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">村に いれば いつでも つけかえられる。ふつうの スキルは 何匹でも つけられる。<b style="color:#8a5ad8">★ユニーク</b>は 村で 1匹だけ（ほかの だれかに ついていると 入れかえに なる）。</p>';
  if(!got.length)h+='<p>まだ 解放した スキルが ない。作物を 収穫すると 解放される（📕で 条件を 見られる）。</p>';
  for(const k of got){const S=SKILLS[k],U=UNIQUE.has(k);const mine=mem.slots.includes(k);const who=U?allChars().find(x=>x!==mem&&x.slots.includes(k)):null;
    h+='<div class="fc'+(mine?' on':'')+(U?' uq':'')+'"><div class="fct">'+(U?'<b style="color:#8a5ad8">★</b>':'')+'<b>'+S.name+'</b> <small>'+(S.kind==='passive'?'いつも きく':'MP'+(S.mp||0))+'</small>'+(who?' <em class="tag'+(who.vil?' tr':'')+'">'+who.name+(who.away?'（遠征中）':'')+'</em>':'')+'</div><small>'+skillDesc(k)+'</small>'+
      '<div class="lb">'+(mine?'<button data-off="'+k+'">はずす</button>':'<button data-on="'+k+'"'+(mem.slots.length>=cap||(who&&who.away)?' disabled':'')+'>'+(who?'入れかえて つける':'つける')+'</button>')+'</div></div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();back();};
  m.bg.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{setSkill(mem,b.dataset.on,true);sfx('stamp');save();m.close();skillPick(mem,back);});
  m.bg.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{setSkill(mem,b.dataset.off,false);save();m.close();skillPick(mem,back);});
}
function skillDesc(k){const S=SKILLS[k];const t={guard:'仲間を かばう',heal:'1匹の HPを 回復',healall:'みんなの HPを 回復',cure:'どくを なおす',revive:'たおれた 仲間を おこす',buff:'みんなを 強く する',passive:'いつも きく 力',status:'敵を 状態異常に',mag:'まほうで こうげき',phys:'つよい こうげき',finisher:'きあいを ためて 大わざ',mpheal:'みんなの MPを 回復'}[S.kind]||'';
  const tg={enemies:'（敵 ぜんぶ）',allies:'（仲間 ぜんぶ）'}[S.tgt]||'';const el=S.el&&EL_NAME[S.el]?'・'+EL_NAME[S.el]:S.el==='best'?'・よわい ところを つく':'';return t+tg+el;}
function skillBook(){
  let h='<h2>📕 スキルの 解放条件</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">どれか 1つの 条件で 解放。同じ スキルを べつの 作物でも 取れる。</p>';
  for(const k in UNLOCK){const got=G.skills&&G.skills[k];h+='<div class="fc'+(got?' on':'')+'"><div class="fct">'+(UNIQUE.has(k)?'<b style="color:#8a5ad8">★</b>':'')+'<b>'+(got?SKILLS[k].name:'？？？')+'</b> '+(got?'<em class="tag">解放ずみ</em>':'<small>'+skillDesc(k)+'</small>')+'</div><small>'+UNLOCK[k].map(([c,cd])=>(condMet(c,cd)?'✔ ':'・')+condText(c,cd)).join('<br>')+'</small></div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();partyMenu();};
}
// ---- 祖父母（2の 3匹）：2の セーブを 読んで アドバイス。読むだけで 書きかえない ----
function readPrev(){
  const out=[];for(let n=1;n<=9;n++){const key=n===1?'wombatlegacy2_save_v1':'wombatlegacy2_save_v1_'+n;
    try{const t=localStorage.getItem(key);if(!t)continue;const s=JSON.parse(t);if(!s||!s.party||s.party.length!==3)continue;
      out.push({n,names:s.party.map(m=>m.name),lv:Math.max(...s.party.map(m=>+m.lv||0)),mastered:s.party.map(m=>Object.keys(m.mastered||{}).filter(j=>m.mastered[j]&&JOBS[j])),cleared:!!s.cleared,secret:!!s.secretDown,seen:Object.keys(s.seen||{}).length});}catch(e){}}
  return out.sort((a,b)=>(b.cleared-a.cleared)||(b.secret-a.secret)||(b.lv-a.lv));
}
const JOB_ADVICE={
  war:'守りの こつは、かたい 仲間が 前に 出る ことじゃ。「おしりガード」は ジャガイモか サツマイモを はじめて とると おぼえられる。',
  kar:'きあいを ためて 一気に。トウモロコシや 芋を 育てると、力の わざが そろってくるぞ。',
  mag:'まほうは MPが いのち。ユーカリの つえや まほうの すずで MPを ふやしておくと いい。ラディッシュや キュウリで おぼえられる わざも あるよ。',
  pri:'回復役は いつでも 1匹は いると 安心だよ。「いやし」は トマトでも エダマメでも ラディッシュでも おぼえられる。',
  poi:'どくや よわらせる わざは、ボスに よく きく。シシトウや ナスを 育ててごらん。',
};
const JOB_GROUP={war:'war',hwar:'war',pal:'war',kar:'kar',mfi:'kar',ber:'kar',dan:'kar',mag:'mag',ill:'mag',pri:'pri',hym:'pri',poi:'poi',cur:'poi',apo:'poi'};
function grandMenu(){
  const P=readPrev();G.prevSel=G.prevSel??0;const S=P[Math.min(G.prevSel,P.length-1)];
  const names=S?S.names:['ガッシJr','ユーカJr','モフJr'];
  let h='<h2>👴 おじいちゃん・おばあちゃん</h2><p style="font-size:13px;margin-top:-4px">'+names.join('・')+'（むかし ユーカリ村の 穴に もぐった 3匹）</p>';
  if(P.length>1)h+='<p style="font-size:12px">ウォンバット☆レガシーRPG 2 の 記録が '+P.length+'つ ある：'+P.map((p,i)=>'<button class="mini'+(i===G.prevSel?' on':'')+'" data-ps="'+i+'">'+p.names[0]+'たち Lv'+p.lv+'</button>').join(' ')+'</p>';
  const lines=[];
  if(!S)lines.push([names[0],'わしらが 若いころはな、地下の 穴に もぐって たいへんだったんじゃ。…まあ、まずは 畑じゃ。食べる ことが 強く なる 近道じゃぞ。']);
  else{
    S.mastered.forEach((ms,i)=>{const g=[...new Set(ms.map(j=>JOB_GROUP[j]).filter(Boolean))];const top=ms.filter(j=>JOBS[j].tier>=2).map(j=>JOBS[j].name);
      if(g.length)lines.push([S.names[i],(top.length?'むかしは '+top[0]+'を 極めたもんじゃ。':'むかしは '+JOBS[ms[0]].name+'を 極めたもんじゃ。')+JOB_ADVICE[g[0]]]);
      else lines.push([S.names[i],'わたしは まだまだ 修行の とちゅうだったねえ。いろんな 作物を 食べて、バランスよく 強く なるんだよ。']);});
    if(S.cleared)lines.push([S.names[0],'あの 穴の いちばん 奥で、長老の 言葉を 思い出した。「その くらしこそが…」…今の おまえたちの 畑の ことじゃな。']);
    if(S.secret)lines.push([S.names[2],'ドロップベアに 勝った 話は もう したかね？ …あれに くらべれば、ロボットなんて こわくないよ。']);
    if(S.seen>=20)lines.push([S.names[1],'遺跡の 浅い ところには、むかし 戦った 動物たちが すみついている。図鑑を 見せてあげたいねえ。']);
  }
  lines.push([names[2],'村の 子たちを 遺跡に 行かせるなら、報告を よく 読むんだよ。だれが たおれたか、なにが たりなかったか、ちゃんと 書いてあるからね。']);
  lines.push([names[1],'夏の 終わりに 夏野菜を 植えても、寒く なって 育ちきらないよ。植えどきの 帯を よく 見てね。']);
  h+=lines.map(([n,t])=>'<div class="talk"><b>'+n+'</b><p>'+t+'</p></div>').join('');
  h+='<p style="font-size:11px;color:#7a6040">'+(S?'ウォンバット☆レガシーRPG 2 の 記録を 読んでいる（読むだけで、書きかえない）。':'ウォンバット☆レガシーRPG 2 の 記録は 見つからなかった。')+'</p><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();if(VL)vlRefresh();};
  m.bg.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{G.prevSel=+b.dataset.ps;save();m.close();grandMenu();});
}
