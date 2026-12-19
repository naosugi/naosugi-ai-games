// ---- 村：ドット絵の 村・村人の カード・掲示板（遠征）・報告・店・装備と スキル・祖父母 ----
const homeVil=()=>(G.vil||[]).filter(v=>!v.away);
const unreadRep=()=>(G.reports||[]).filter(r=>!r.read).length;
const condJP=v=>v.away?'遠征中':v.cond==='hurt'?'けが（あと'+v.rest+'日）':v.cond==='tired'?'つかれ（あと'+v.rest+'日）':'元気';
const isHeal=k=>SKILLS[k]&&['heal','healall','revive'].includes(SKILLS[k].kind);

// ---- 村の 画面は 2の 村（3匹が ならんで 待つ）。ここでは 村から ひらく メニューを 作る ----
// 場所を かえる ときは 一瞬 暗くして 切りかえる（IMPROVE.md U6）
function sceneFade(){if(G&&G.reduce)return;const d=document.createElement('div');d.className='sfade';document.body.appendChild(d);setTimeout(()=>d.remove(),500);}
function goVillage(){if(busy()||night)return;joinVillagers();save();sceneFade();V2.enterTown();}
function villageMenu(){goVillage();}
function goFarm(){if(!document.body.classList.contains('farm'))sceneFade();V2.setMode('farm');document.body.classList.add('farm');try{playMusic('farm');}catch(e){}refresh();}
function vlRefresh(){if(V2.getMode()==='town')V2.townMenu();}
function vlSay(t){if(V2.getMode()==='town')V2.setMsg(t);}
function faceIcon(c,v){if(!v)return;const s=wombatSprite(v.look,'front',{eye:v.cond==='ok'?undefined:'half'});const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,40,40);x.drawImage(s,0,0,s.width,Math.min(s.height,30),0,2,s.width,Math.min(s.height,30));}
function villagerList(){
  const nj=joinVillagers();
  let h='<h2>村人</h2>'+(nj.length?'<p class="note">'+nj.join('・')+'が 村に 引っこしてきた。</p>':'')+'<div class="vlist">'+(G.vil||[]).map(v=>'<button class="vchip'+(v.away?' away':v.cond!=='ok'?' rest':'')+'" data-v="'+v.id+'"><canvas width="40" height="40" data-face="'+v.id+'"></canvas><b>'+v.name+'</b><small>Lv'+v.lv+' '+TRAITS[v.trait].n+'<br>'+condJP(v)+((G.pids||[]).includes(v.id)?'・パーティ':'')+'</small></button>').join('')+'</div><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.bg.querySelectorAll('[data-face]').forEach(c=>faceIcon(c,vilOf(c.dataset.face)));
  m.bg.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{m.close();vilCard(b.dataset.v,villagerList);});m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
}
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
    '<p style="font-size:12px;color:var(--dimc,#7a6040);margin:2px 0">'+T.d+'</p>'+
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
const endJP=e=>({boss:'ボスを 止めた',door:'いちばん 奥の とびらまで 行けた',lose:'たおれて もどった',retreat:'とちゅうで 引き返した',time:'日数ぎれで もどった',food:'食料ぎれで もどった'}[e]||e);

// ---- 掲示板：遠征を 組む ----
let BD=null;
function boardMenu(){
  const ok=homeVil().filter(v=>v.cond==='ok');
  let h='<h2>📋 掲示板</h2>';
  if((G.exps||[]).length)h+=(G.exps).map(ex=>'<div class="fc on"><div class="fct">🗺 <b>'+RUINS[ex.ruin].n+'</b> <em class="tag">遠征中 '+(ex.day+1)+'日目</em></div><small>'+ex.ids.map(id=>vilOf(id).name).join('・')+'</small></div>').join('');
  if(!G.exOK){h+='<p style="font-size:13px">村の みんなは まだ 遺跡を こわがっている。主人公たちが 遺跡で 力を 見せれば、手つだって くれるかも しれない。</p><div class="row"><button data-n>もどる</button></div>';const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};return;}
  h+=once('board','<p style="font-size:13px;margin:4px 0">遺跡に のこる 種・知識・ざいりょう（レガシー）を さがしに 行ってもらう。まだ 行った ことの ない 階は 1日 1階、地図の ある 階は 1日 2階 進む。夜は 持たせた 食料で 休む。深い 遺跡は 何回かに 分けて 進む。とびらの 前まで 行けたら、ボスにも いどむ。</p>');
  for(const id in RUINS){if(!ruinOpen(id))continue;if(RUINS[id].gate&&!G.vaultOpen)continue;const R=RUINS[id],done=G.ruins&&G.ruins[id],sc=G.scout&&G.scout[id],deep=(G.deep||{})[id]||0;
    const L=LEGACY[id]||[],nGot=L.filter((x,i)=>legGot(id,i)).length,cat=hasCatalog(id);
    h+='<div class="fc"><div class="fct">🏛 <b>'+R.n+'</b>'+stars(R)+' '+(done?'<em class="tag">ボスを 止めた</em>':sc?'<em class="tag">とびらまで 行けた</em>':'')+'</div>'+
      '<small>いちばん深く：'+(deep?deep+'階':'まだ 入っていない')+(G.short&&G.short[id]!=null&&G.short[id]<=deep?'・🔑 '+(G.short[id]+1)+'階から':'')+'　見つけた もの：'+nGot+(cat?'/'+L.length:'')+(cat&&nGot<L.length?'':cat?' ぜんぶ':'')+'</small>'+ruinSeedsLine(id)+
      '<div class="lb"><button data-kn="'+id+'">📖 わかっていること</button><button data-r="'+id+'"'+(ok.length?'':' disabled')+'>ここへ 送る</button></div></div>';}
  h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">'+(nCleared()<3&&G.info&&G.info.r1?'地図の 遺跡は、どれからでも 行ける。★が 多いほど 手ごわい。':'')+'</p>';
  if(!ok.length)h+='<p class="png" style="font-size:12px">いま 行ける 村人が いない（遠征中か 休んでいる）。</p>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.bg.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{m.close();BD={ruin:b.dataset.r,ids:[],food:{}};teamPick();});
  m.bg.querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{m.close();const k=modal(ruinKnown(b.dataset.kn)+'<div class="row"><button data-n>もどる</button></div>');k.q('[data-n]').onclick=()=>{k.close();boardMenu();};});
}
function teamPick(){
  const R=RUINS[BD.ruin];
  let h='<h2>👥 '+R.n+'へ 行く 3匹</h2>'+once('team','<p style="font-size:12px;color:var(--dimc,#7a6040);margin-top:-4px">1〜3匹。性格で 進み方が かわる。先頭の 性格が 隊の やり方に なる（しんちょうが いれば 早めに 引き返す）。⚔は パーティの 村人（遠征中は パーティから ぬける）。</p>');
  for(const v of G.vil){const on=BD.ids.includes(v.id),can=!v.away&&v.cond==='ok';const d=derived(v);
    h+='<div class="fc'+(on?' on':'')+(can?'':' lk')+'" data-t="'+v.id+'"><div class="fct"><canvas width="40" height="40" data-face="'+v.id+'" class="fic"></canvas><b>'+v.name+'</b> Lv'+v.lv+' <em class="tag tr">'+TRAITS[v.trait].n+'</em>'+(on?' <em class="tag">'+(BD.ids.indexOf(v.id)+1)+'番め</em>':'')+((G.pids||[]).includes(v.id)?' <em class="tag">⚔</em>':'')+'</div>'+
      '<small>HP '+d.maxhp+'・こうげき '+d.atk+'・ぼうぎょ '+d.def+'・まりょく '+d.mag+'　スキル：'+(v.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'</small>'+(can?'':'<small class="png">'+condJP(v)+'</small>')+'</div>';}
  h+='<div class="row"><button data-n>もどる</button><button data-y class="go"'+(BD.ids.length?'':' disabled')+'>草弁当を 決める →</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();boardMenu();};
  m.bg.querySelectorAll('[data-face]').forEach(c=>faceIcon(c,vilOf(c.dataset.face)));
  m.bg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const id=b.dataset.t,v=vilOf(id);if(v.away||v.cond!=='ok')return;sfx('tap');
    if(BD.ids.includes(id))BD.ids=BD.ids.filter(x=>x!==id);else if(BD.ids.length<3)BD.ids.push(id);m.close();teamPick();});
  m.q('[data-y]').onclick=()=>{m.close();if(BD.bento==null)autoFood();foodPick();};
}
const eatable=()=>G.lots.map((l,i)=>({l,i})).filter(o=>KCAL100[o.l.c]);
function needKcal(){const R=RUINS[BD.ruin];return BD.ids.reduce((a,id)=>a+KCAL_DAY*(vilOf(id).trait==='kuishinbo'?2:1),0)*maxDays(R);}
function foodKcal(){let k=(BD.bento||0)*BENTO.kcal;for(const i in BD.food){const L=G.lots[i];if(L)k+=expOf(L.c)*BD.food[i];}return k;}
function autoFood(){BD.food={};BD.bento=Math.min(Math.ceil(needKcal()/BENTO.kcal),Math.floor(G.gold/BENTO.price));}
// 遠征の 食料は 草弁当だけ。作物は ごちそうなので 家で 食べる（経験値）か 売る
function foodPick(){
  const R=RUINS[BD.ruin],need=needKcal(),have=foodKcal(),days=maxDays(R),b=BD.bento||0,can=G.gold>=(b+1)*BENTO.price;
  let h='<h2>🍱 持たせる 草弁当</h2>'+once('food','<p style="font-size:12px;color:var(--dimc,#7a6040);margin-top:-4px">ウォンバットの ごはんは 草。村の まわりに いくらでも 生えて いる。遺跡の 中には 生えて いないので、草を 弁当に つめて 持たせる。作物は ごちそう。家で 食べると 経験値に なる。</p>')+
    '<div class="meter"><i style="width:'+Math.min(100,Math.round(have/need*100))+'%;background:'+(have>=need?'#5ab84a':'#e8a040')+'"></i></div><p style="font-size:13px;margin:2px 0">'+have+' / '+need+'（'+days+'日ぶんの めやす）'+(have>=need?'　たりる':'　<b class="png">たりない</b>')+'</p>'+
    '<div class="fr bento"><span class="bic">🍱</span><span><b>草弁当</b> <small>1こ '+BENTO.price+'ウォン・1匹の 1日ぶん　💰 のこり '+(G.gold-b*BENTO.price)+'</small></span>'+
      '<button data-bm>−</button><b class="qn">'+b+'</b><button data-bp'+(can?'':' disabled')+'>＋</button></div>'+(b?'<p style="font-size:12px;margin:2px 0">'+b*BENTO.price+'ウォン（送り出す ときに はらう）</p>':'');
  h+='<div class="row"><button data-auto>日数ぶん</button><button data-z>0に</button></div><div class="row"><button data-n>もどる</button><button data-y class="go">見込みを 見る →</button></div>';
  const m=modal(h);
  const re=()=>{m.close();foodPick();};
  m.q('[data-auto]').onclick=()=>{autoFood();re();};m.q('[data-z]').onclick=()=>{BD.bento=0;re();};
  m.q('[data-bp]').onclick=()=>{if(G.gold>=((BD.bento||0)+1)*BENTO.price)BD.bento=(BD.bento||0)+1;re();};m.q('[data-bm]').onclick=()=>{BD.bento=Math.max(0,(BD.bento||0)-1);re();};
  m.q('[data-n]').onclick=()=>{m.close();teamPick();};
  m.q('[data-y]').onclick=()=>{m.close();forecast();};
}
function picks(){return Object.keys(BD.food).map(i=>({li:+i,n:BD.food[i]}));}
function forecast(){
  const food=picks().map(p=>({c:G.lots[p.li].c,r:G.lots[p.li].r,n:p.n,d:G.lots[p.li].d}));if(BD.bento)food.push({c:'bento',r:'-',n:BD.bento,d:G.day});
  const res=predictEx(BD.ruin,BD.ids,food,24);const R=RUINS[BD.ruin];
  const pDoor=res.door/res.N,pLose=res.lose/res.N;const team=BD.ids.map(vilOf);
  const word=p=>{const k=Math.round(p*10);return k>=9?'ほぼ 行ける':k>=6?'たぶん 行ける':k>=4?'半々':k>=1?'きびしい':p>0?'まれに 行ける':'まず むり';};
  let h=warnHtml(prepWarn(BD.ids.map(vilOf)))+'<h2>🔮 見込み</h2><p style="font-size:12px;color:var(--dimc,#7a6040);margin-top:-4px">今の 装備と 食料で '+res.N+'回 ためしに 行かせた けっか（本番は 運で かわる）。</p>'+
    '<div class="fc"><div class="fct">🚪 いちばん 奥まで：<b>'+word(pDoor)+'</b>（'+Math.round(pDoor*10)+'割）</div><div class="meter"><i style="width:'+Math.round(pDoor*100)+'%;background:#5ab84a"></i><i style="width:'+Math.round(pLose*100)+'%;background:#d8463a"></i></div>'+
    '<small>🟩 奥まで '+res.door+'回'+(G.ruins&&G.ruins[BD.ruin]?'':'（ボスを 止める '+(res.boss||0)+'回）')+'・🟥 たおれて もどる '+res.lose+'回・⬜ 引き返す など '+res.retreat+'回　かかる 日数 平均 '+res.days.toFixed(1)+'日</small></div>'+
    '<div class="fc"><div class="fct">⬇ たどりつく 階：平均 <b>'+res.deep.toFixed(1)+'階</b>（今の 記録 '+res.known+'階）</div><small>記録より 深く 行ける：'+Math.round(res.deeper/res.N*10)+'割。'+(res.known?'地図の ある '+res.known+'階までは 1日 2階 進める。':'')+(res.door<res.N&&res.deep<res.floors&&res.days>=maxDays(R)-0.5?'1回では 行ききれない 深さ かも。':'')+'</small></div>';
  const tips=makeTips({team,slots:team.map(v=>v.slots),eq:team.map(v=>v.eq),downs:res.downs.map(x=>x/res.N),mpOut:team.map(()=>0),dealt:null,eDmg:res.eDmg,eWeak:res.eWeak,hungry:res.hungry/res.N,ruin:BD.ruin,door:pDoor,deeper:res.deeper/res.N});
  h+=tipHtml(tips,'ためすと よさそうな こと');
  h+='<div class="row"><button data-n>草弁当に もどる</button><button data-t>メンバーを かえる</button></div><div class="row"><button data-y class="go">🚩 送り出す</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();foodPick();};m.q('[data-t]').onclick=()=>{m.close();teamPick();};
  bindTips(m,tips,()=>forecast());
  m.q('[data-y]').onclick=()=>{m.close();depart();};
}
function depart(){
  const ids=BD.ids.slice(),R=RUINS[BD.ruin];sendEx(BD.ruin,ids,picks(),BD.bento||0);BD=null;G.flags.boardSent=1;
  sfx('stamp');vlSay(''+ids.map(id=>vilOf(id).name).join('・')+'が '+R.n+'へ 出発した！ 毎晩 1日ずつ 進む。');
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
        tips.push({i:'🎯',t:'いちばん 手ごわかった 相手は <b>'+enemyTop+'</b>。'+W.map(w=>EL_NAME[w]).join('・')+'に よわい。'+(got.length?'「'+got.map(k=>SKILLS[k].name).join('」「')+'」を だれかに つけると 早く たおせそう。':cand.length?'その スキルは まだ ない（'+condText(...UNLOCK[cand[0]][0])+'で 解放）。':''),act:got.length?'skill':null});}
      else tips.push({i:'🎯',t:'いちばん 手ごわかった 相手は <b>'+enemyTop+'</b>（'+W.map(w=>EL_NAME[w]).join('・')+'に よわい）。よわい スキルは もう 持っている。'});}
    else tips.push({i:'🎯',t:'いちばん 手ごわかった 相手は <b>'+enemyTop+'</b>。'});}
  const mx=Math.max(...o.downs);
  if(mx>=.3){const i=o.downs.indexOf(mx),v=o.team[i];const A=EQUIP[o.eq[i].a];
    tips.push({i:'🩹',t:'<b>'+v.name+'</b>が よく たおれる（1回の 遠征で '+(mx>=1?Math.round(mx)+'回':'ときどき')+'）。きもの（今：'+(A?A.n:'なし')+'）や HPの ふえる こものを。',who:v.id,act:'equip'});}
  const healer=all.some(isHeal);
  if(!healer&&o.downs.reduce((a,b)=>a+b,0)>=.3){const got=Object.keys(G.skills||{}).filter(isHeal);
    tips.push({i:'💚',t:'回復の スキルを 持つ 村人が いない。'+(got.length?'「'+got.map(k=>SKILLS[k].name).join('」「')+'」を つけると 長く 戦える。':'トマトや エダマメを 育てると「いやし」が 解放される。'),act:got.length?'skill':null});}
  o.mpOut.forEach((n,i)=>{if(n>=3){const v=o.team[i];tips.push({i:'💧',t:'<b>'+v.name+'</b>は MPが 切れがち。MPの ふえる 装備（つえ・すず）を。',who:v.id,act:'equip'});}});
  if(o.dealt){const avg=o.dealt.reduce((a,b)=>a+b,0)/o.dealt.length;o.dealt.forEach((n,i)=>{const v=o.team[i];if(o.team.length>1&&n<avg*.4&&!o.slots[i].some(isHeal)){const W=EQUIP[o.eq[i].w];tips.push({i:'🐾',t:'<b>'+v.name+'</b>の こうげきが 弱め。てもの（今：'+(W?W.n:'なし')+'）を かえると 戦いが 早く おわる。',who:v.id,act:'equip'});}});}
  if(o.end==='time')tips.push({i:'🗺',t:'日数ぎれで もどった。深い 遺跡は 何回かに 分けて 進む。地図の ある 階は 早く 進めるので、つぎは もっと 奥へ 行ける。'});
  if(o.hungry>=.3)tips.push({i:'🍱',t:'草弁当が たりなく なった'+(o.hungry<1?'（ときどき）':'')+'。草弁当を 多めに。くいしんぼうは 2倍 食べる。'});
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
  if(pg>=n)return r.read?reviewPage(ri):reportFirst(ri);
  const d=r.days[pg],who=r.names[pg%r.names.length],tr=r.traits[pg%r.traits.length];
  const lines=diaryLines(r,d,tr);
  let h='<div class="diary"><div class="dhd"><b>'+(pg+1)+'日目</b><span>'+RUINS[r.ruin].n+'　'+(Math.min(d.fl,RUINS[r.ruin].floors.length-1)+1)+'階</span></div>'+
    '<canvas width="160" height="80" data-pic></canvas><div class="dtx">'+lines.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="dsg">（'+who+'の 日記）</div></div>'+
    '<div class="pgs">'+Array.from({length:n+1},(_,i)=>'<i class="'+(i===pg?'on':'')+'"></i>').join('')+'</div>'+
    '<div class="row"><button data-p'+(pg?'':' disabled')+'>◀ まえ</button><button data-n>とじる</button><button data-x class="go">'+(pg+1<n||(RUINS[r.ruin].home&&!r.read)?'つぎ ▶':'ふりかえり ▶')+'</button></div>';
  const m=modal(h);drawDiaryPic(m.q('[data-pic]'),r,d);
  m.q('[data-n]').onclick=()=>{m.close();r.read=true;save();vlRefresh();};
  m.q('[data-x]').onclick=()=>{m.close();sfx('tap');openReport(ri,pg+1);};
  m.q('[data-p]').onclick=()=>{m.close();openReport(ri,pg-1);};
}
const DV={ // 性格ごとの 書きぶり
  sekkachi:{win:['{e}なんか あっというまさ！','{e}を けちらした！'],hard:['{e}は てごわかった。でも 前へ 進む！'],down:['{d}が たおれた！ いそぎすぎたかな…'],find:'走りながら ひろった！',camp:'{f}を ぱぱっと 食べた。',fav:'{w}は 好物の {c}で ごきげん。',hungry:'食料が たりない！ はらぺこで 走れない！',retreat:'{w}が「もどろう」って。くやしい！',door:'いちばん 奥の とびらに ついた！ 中で 何かが 動いてる！',detour:'近道の つもりが 遠まわり。'},
  shincho:{win:['{e}と たたかった。よく 見て、あぶなげなく。'],hard:['{e}は 強かった。みんなの 体力に 気を つけないと。'],down:['{d}が たおれた。ここが 引き際かも しれない。'],find:'たなを よく しらべた。',camp:'{f}を 食べて 体力を もどした。',fav:'{w}は 好物の {c}を 大事そうに 食べていた。',hungry:'食料が たりなかった。つぎは もっと 持って こよう。',retreat:'あぶないと 思ったので 引き返す ことに した。けがを するより いい。',door:'奥の とびらまで 来た。きょうは ここまで。帰って 知らせよう。',detour:'道を まちがえた。地図を つけよう。'},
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
    if(lost)out.push('<b>'+lost.names.join('と ')+'に まけて しまった。</b>目が さめたら 遺跡の 入り口だった。おなかが すいて、力が 出なかった。');
    else{let s=(bts.length>1?'きょうは '+bts.length+'回 たたかった。':'')+fill(pickOne(hard?V.hard:V.win,d.day),{e:hard?hard.names.join('と '):names});
      const cnt={};bts.forEach(e=>{if(r.names[e.mvp])cnt[e.mvp]=(cnt[e.mvp]||0)+1;});const mv=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
      if(mv!=null)s+=' '+r.names[mv]+'が 大かつやく。';out.push(s);}
    const downs=[...new Set(bts.flatMap(e=>e.downs))];if(downs.length&&!lost)out.push(fill(pickOne(V.down,d.day),{d:downs.join('と ')}));}
  for(const e of d.ev){
    if(e.t==='battle')continue;
    // 負けた ときは 畑に つながる ことばで（強く なる 道は 食べる こと。戦いの くりかえしでは ない）
    else if(e.t==='boss'){const D=RUINS[r.ruin].boss;out.push(e.won?'<b>とびらの 奥の '+D.n+'に いどんで、止めた！</b>'+(r.names[e.mvp]?' '+r.names[e.mvp]+'が 大かつやく。':''):'<b>とびらの 奥の '+D.n+'に いどんだが、かなわなかった。</b>もっと 食べて、力を つけてから また 来よう。');}
    else if(e.t==='find')out.push(V.find+'（ざいりょう）');
    else if(e.t==='detour')out.push(V.detour+(e.got==='mat'?'（ざいりょう）':''));
    else if(e.t==='record')out.push(''+e.who+'が かべの 記録を 読んだ。<br><i>'+e.text+'</i>');
    else if(e.t==='legacy'){const L=LEGACY[r.ruin][e.i];out.push('<b>'+(e.who?e.who+'が ':'')+'見つけた！ '+legText(r.ruin,e.i).replace(/^\S+ /,'')+'</b>'+(L.t?'<br><i>'+L.t+'</i>':''));}
    else if(e.t==='deeper')out.push(''+e.fl+'階を ぬけた（はじめて）。');
    else if(e.t==='map')out.push('地図の ある 階は すいすい 進めた。');
    else if(e.t==='full')out.push(e.who+'は きのう おなかいっぱい 食べたので 力が みなぎっている。');
    else if(e.t==='door')out.push('<b>'+V.door+'</b>');
    else if(e.t==='retreat')out.push(fill(V.retreat,{w:e.who}));
    else if(e.t==='time')out.push('予定の 日数が すぎたので 帰る ことに した。');
    else if(e.t==='home')out.push('日が くれる 前に 村へ 帰った。');
    else if(e.t==='foodout')out.push('食料が つきたので 帰る ことに した。');
    else if(e.t==='camp'){const foods={};e.meals.forEach(m=>{for(const c in m.ate)foods[c]=(foods[c]||0)+m.ate[c];});
      const fs=Object.keys(foods).map(foodName).join('と ');
      out.push(fs?''+fill(V.camp,{f:fs}):'夜。食べる ものが なかった。');
      const fv=e.meals.find(m=>m.fav);if(fv)out.push(fill(V.fav,{w:fv.who,c:CROPS[fv.fav].name}));
      if(e.hungry&&fs)out.push(V.hungry);}
  }
  return out;
}
function drawDiaryPic(c,r,d){
  const x=c.getContext('2d');x.imageSmoothingEnabled=false;const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const col=RUINS[r.ruin].col;R(0,0,160,80,col[0]);R(0,56,160,24,'#2a2a30');
  const door=d.ev.find(e=>e.t==='door'),rec=d.ev.find(e=>e.t==='legacy'),bt=d.ev.filter(e=>e.t==='battle'),lost=bt.find(e=>!e.won),hard=bt.find(e=>e.hard)||(d.day%2?null:bt[0]);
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
  const r=G.reports[ri];if(!r.read)se3('report');r.read=true;save();const team=r.ids.map(vilOf);const R=RUINS[r.ruin];
  const mxD=Math.max(1,...r.st.map(s=>s.dealt)),mxT=Math.max(1,...r.st.map(s=>s.taken));
  let h='<h2>📊 ふりかえり</h2><div class="fc'+(r.end==='door'||r.end==='boss'?' on':'')+'"><div class="fct">'+(r.end==='boss'?'🏆':r.end==='door'?'🚪':r.end==='lose'?'💫':'↩')+' <b>'+endJP(r.end)+'</b></div><small>'+R.n+'・'+r.days.length+'日・'+r.names.join('・')+'</small></div>';
  const L=r.loot,leg=L.leg||[];
  h+='<div class="fc"><div class="fct">⬇ <b>'+(r.deep||0)+'階</b>まで'+(r.deep>r.deep0?' <em class="tag">前より '+(r.deep-r.deep0)+'階 深く</em>':' <small>（前と 同じ）</small>')+'</div>'+
    '<small>'+(r.start?'🔑 '+(r.start+1)+'階から 出発・':'')+'見つけた もの：'+(leg.length?'':'なし')+(L.mat?'・🧩ざいりょう +'+L.mat:'')+'</small>'+(leg.length?'<ul class="leg">'+leg.map(i=>'<li class="on">'+legText(r.ruin,i)+'</li>').join('')+'</ul>':'')+'</div>';
  if(r.end==='door'&&!(G.ruins&&G.ruins[r.ruin]))h+='<p class="note">🚪 '+R.n+'の とびらまでの 道が わかった。主人公たちは「自分たちで 遺跡へ」から とびらの 前まで 直行できる。</p>';
  if(r.boss&&r.boss.length)h+='<div class="fc on"><div class="fct">🏆 <b>ボスを 止めて 手に入れた</b></div><ul class="leg">'+r.boss.map(t=>'<li class="on">'+t+'</li>').join('')+'</ul></div>';
  if(r.end==='time'&&r.deep>r.deep0)h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">日数ぎれ。でも つぎは '+r.deep+'階までは 地図が あるので 早く 進める。</p>';
  h+='<table class="rv"><tr><th></th><th>あたえた</th><th>うけた</th><th>🩹</th><th>🍽</th></tr>'+r.st.map((s,i)=>'<tr><td>'+r.names[i]+'</td><td><i class="rbar" style="width:'+Math.round(s.dealt/mxD*48)+'px"></i>'+s.dealt+'</td><td><i class="rbar rd" style="width:'+Math.round(s.taken/mxT*48)+'px"></i>'+s.taken+'</td><td>'+(s.downs||'')+'</td><td>'+(s.ate||s.xp||0)+'</td></tr>').join('')+'</table>'+
    '<small style="color:var(--dimc,#7a6040)">🩹＝たおれた 回数・🍽＝食べた 量（kcal）</small>';
  const left=r.food.filter(f=>f.left>0);if(left.length)h+='<p style="font-size:12px;margin:4px 0">食べのこし：'+left.filter(f=>f.c!=='bento').map(f=>CROPS[f.c].name+'×'+f.left).join('・')+'（かごに もどした）</p>';
  const tips=makeTips({team,slots:r.slots,eq:r.eq,downs:r.st.map(s=>s.downs),mpOut:r.st.map(s=>s.mpOut),dealt:r.st.map(s=>s.dealt),eDmg:r.eDmg,eWeak:r.eWeak,hungry:r.days.some(d=>d.ev.some(e=>e.t==='camp'&&e.hungry))?1:0,ruin:r.ruin,door:r.end==='door'?1:0,end:r.end});
  h+=tipHtml(tips,'つぎに ためすと よさそうな こと');
  h+='<div class="row">'+(r.tough?'<button data-rp>🎬 '+(r.tough.boss?'ボス戦を 見る':'いちばん くるしかった 戦いを 見る')+'</button>':'')+'</div><div class="row"><button data-b>◀ 日記</button><button data-n class="go">とじる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};m.q('[data-b]').onclick=()=>{m.close();openReport(ri,r.days.length-1);};
  const rp=m.q('[data-rp]');if(rp)rp.onclick=()=>{m.close();replay(ri);};
  bindTips(m,tips,()=>reviewPage(ri));
}
// ---- 見返し：同じ たねで もう一度 戦わせて、戦闘画面で 早送りで 見せる ----
// ---- 見返し：同じ たねで もう一度 戦わせて、2の 戦闘画面で 見せる ----
// はじめて 読んだ ときだけ：ボスに 勝った 戦いを 流す → 見つけた 種・知識・ほうびを 絵で 見せる（IMPROVE.md 12章 E6）
// 話を 聞いて いる あいだ（戦いの ふりかえり → カード → 表）は、目標の 場面（エンディングなど）を はじめない
let repBusy=false;
async function reportFirst(ri){repBusy=true;try{await reportFirst0(ri);}finally{repBusy=false;try{questCheck();}catch(e){}}}
async function reportFirst0(ri){
  const r=G.reports[ri];se3('report');r.read=true;save();
  if(r.end==='boss'&&r.tough&&r.tough.boss)await new Promise(res=>replay(ri,res));
  for(const i of (r.loot&&r.loot.leg)||[]){const L=LEGACY[r.ruin][i];
    if(L.k==='seed')await getCard({crops:[L.v],title:'種を 手に入れた',name:CROPS[L.v].name,sub:'畑で 育てられる ように なった'});
    else if(L.k==='cal')await getCard(calCard(L.v));
    else if(L.k==='equip')await getCard(eqCard(L.v));
    else if(L.k==='know')await knowShow(L.v);}
  await rewardCards(r.cards);
  if(RUINS[r.ruin].home){refresh();vlRefresh();questCheck();return;} // 日帰りの 遺跡は ふりかえりの 表を 出さない（はじめの うちは 読む ものを へらす）
  reviewPage(ri);
}
function replay(ri,after){
  const r=G.reports[ri],T=r.tough;if(!T){if(after)after();return;}const fromFarm=document.body.classList.contains('farm');document.body.classList.remove('farm'); // 畑の 画面を 下げて 戦いを 見せる
  const g0=G,team=T.snap.map(cloneChar),rr=rng(T.seed),en=T.boss?[makeBoss(T.boss,1)]:rollGroup(T.f,rr).slice(0,3);
  G={party:team,inv:{herb:0},flags:{tipBattle:1},seen:{},gold:g0.gold,reduce:g0.reduce};
  V2.updateTop('ふりかえり（'+RUINS[r.ruin].n+'）');
  V2.startBattle(en,{replay:1,rr,ts:RUINS[r.ruin].ts,done:()=>{G=g0;bindParty(G);if(after){if(fromFarm)goFarm();else V2.enterTown();after();}else{V2.enterTown();reviewPage(ri);}}});
}
// ---- 水やり ----
function askMenu(){
  const pickOK=!!G.exOK,help=(G.vil||[]).filter(v=>!v.away&&v.cond==='ok');
  const card=(k,on,title,body,lock)=>'<div class="fc'+(on?' on':'')+(lock?' lk':'')+'"><div class="fct">'+title+' '+(lock?'':'<em class="tag'+(on?'':' ng')+'">'+(on?'たのんでいる':'たのんでいない')+'</em>')+'</div>'+(lock?'<small>'+body+'</small>':once('ask_'+k,'<small>'+body+'</small>'))+
    (lock?'<small class="png">'+lock+'</small>':'<div class="lb"><button data-t="'+k+'"'+(on?'':' class="go"')+'>'+(on?'たのむのを やめる':'たのむ')+'</button></div>')+'</div>';
  const m=modal('<h2>🙋 畑を たのむ</h2><p style="font-size:13px;margin-top:-4px">いま 手が あいている 村人：'+(help.length?help.map(v=>v.name).join('・'):'いない')+'</p>'+
    card('ask',G.ask,'💧 水やり','土が 乾いていたら ほどよく 水を やる（上手・下手は ない）。急な 天気の 変化には 合わせられない。遺跡へ 何日か 出かける ときや、けがを している ときに やって くれる。')+
    card('pick',G.askPick,'🧺 収穫','とりどきの 作物を 夕方に とって くれる。場面は 見られない。土の 中の 作物（ジャガイモ・サツマイモなど）は とりのこしが 出る。しんちょうな 村人が いると 少ない。',pickOK?'':'村の みんなが 遺跡を こわがらなく なったら（2つ目の 遺跡の あと）')+
    '<div class="row"><button data-n>もどる</button></div>');
  m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.bg.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(k==='ask')G.ask=!G.ask;else G.askPick=!G.askPick;save();sfx('stamp');m.close();
    vlSay(k==='ask'?(G.ask?'水やりを 村の みんなに たのんだ。':'水やりは 自分たちで やることに した。'):(G.askPick?'収穫を 村の みんなに たのんだ。':'収穫は 自分たちで やることに した。'));vlRefresh();askMenu();});
}
// ---- 店 ----
const TOOLS=[
  {id:'lantern',i:'🏮',n:'ランタン',price:600,once:1,d:'主人公たちが 遺跡に いられる 時間 +25%。遠征でも まだ 行った ことの ない 階の 戦いが 1回 へる'},
  {id:'kit',i:'🩹',n:'きゅうきゅうばこ',price:120,d:'使いきり。遠征で たおれた 子が けがに ならず、1日 休むだけで すむ（1匹に 1こ）'},
];
// ---- 建てる（IMPROVE.md 15章 W2）----
function buildMenu(){
  const have=!!G.store,cost=1500,mat=3,can=G.gold>=cost&&(G.mat||0)>=mat;
  let h='<h2>🔨 建てる</h2><p style="font-size:13px;margin-top:-4px">💰'+G.gold+'ウォン・🧩ざいりょう '+(G.mat||0)+'</p>'+
    '<div class="fc'+(have?' on':'')+'"><div class="fct">🏚 <b>倉庫</b> <small>'+cost+'ウォン・ざいりょう '+mat+'</small>'+(have?' <em class="tag">ある</em>':'')+'</div><small>すずしく 暗い 所に しまうので、日もち 1〜2日の 作物（トマトや イチゴ など）が 1日 長もち（めやす）</small>'+
    (have?'':'<div class="lb"><button data-b'+(can?'':' disabled')+'>建てる</button></div>')+'</div><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  const b=m.q('[data-b]');if(b)b.onclick=async()=>{if(!can)return;G.gold-=cost;G.mat-=mat;G.store=1;applyStore();save();m.close();sfx('dig');await getCard({kind:'store',title:'倉庫が できた',sub:'日もち 1〜2日の 作物が 1日 長もち'});vlRefresh();};
}
// 装備の 絵：ツメ・つえ・よろい・小物（かくし装備と 同じ 絵の しくみ）
const eqIcon=id=>{const E=EQUIP[id];if(typeof HICON!=='undefined'&&HICON[id])return HICON[id];if(id[0]==='s'||(E.slot==='w'&&E.mag&&!E.atk))return 'eq_staff';if(E.slot==='a')return 'eq_armor';if(E.slot==='x')return 'eq_charm';return 'equip';};
// 買った あと：上の ウォンを その 場で 減らし、足りなく なった 品物の ボタンを 押せなく する（シートは とじない・場所も そのまま）
function shopPaid(m,price,b){const g=m.bg.querySelector('#shopGold');if(g){g.textContent=G.gold.toLocaleString('ja-JP');const w=g.parentElement;w.classList.remove('pay');void w.offsetWidth;w.classList.add('pay');
    const f=document.createElement('i');f.className='shopf';f.textContent='-'+price.toLocaleString('ja-JP');w.appendChild(f);setTimeout(()=>f.remove(),900);}
  m.bg.querySelectorAll('[data-buy]').forEach(x=>x.disabled=G.gold<EQUIP[x.dataset.buy].price);
  m.bg.querySelectorAll('[data-tool]').forEach(x=>{const T=TOOLS.find(t=>t.id===x.dataset.tool);x.disabled=G.gold<T.price;});
  m.bg.querySelectorAll('[data-mat]').forEach(x=>x.disabled=G.gold<MAT_PRICE||matStock()<=0);
  const top=document.getElementById('gold');if(top)top.textContent=G.gold.toLocaleString('ja-JP')+' ウォン';try{refresh();}catch(e){}}
const MAT_PRICE=50,MAT_PER_SEASON=2; // 安く して 気軽に 買える ように（2026-12-17 持ち主「もっと 安く」）。数は 1季節 2枚で しぼる
const matSeason=()=>Math.floor((G.day-1)/SEASON_LEN);
const matStock=()=>MAT_PER_SEASON-((G.matBuy&&G.matBuy.s===matSeason())?G.matBuy.n:0);
function shopMenu(){
  const dev=G.dev||0;G.owned=G.owned||{};
  // 持って いる ウォンは シートの 上に 大きく 出し、買う たびに その 場で 減らす（2026-12-16 持ち主「買い物中に ウォンが 減らないので あと いくら 買えるか 分からない」）
  let h='<h2>🏪 店</h2><div class="shopw"><span>もっている</span><b id="shopGold">'+G.gold.toLocaleString('ja-JP')+'</b><span>ウォン</span></div>'+(once('shop','村が 発展すると 品物が ふえる。買った 装備は 主人公にも 村人にも つけられる。')?'<p style="font-size:12px;margin:0 0 6px">村が 発展すると 品物が ふえる。買った 装備は 主人公にも 村人にも つけられる。</p>':'');
  // 品物は 絵つきの 横長カード（スマホは 1列・PCは 2列）。新しく ならんだ ものが 上、まだ ならばない ものは いちばん 下に まとめる
  const ids=Object.keys(EQUIP).filter(id=>{const E=EQUIP[id];return E.price&&!(E.dev>=3&&!G.cleared);});
  const av=ids.filter(id=>!(EQUIP[id].dev>dev)).sort((x,y)=>((EQUIP[y].dev||0)-(EQUIP[x].dev||0))||(EQUIP[y].price-EQUIP[x].price)),lk=ids.filter(id=>EQUIP[id].dev>dev);
  h+='<div class="sgrid">'+av.map(id=>{const E=EQUIP[id],nw=(E.dev||0)===dev&&dev>0;
    return '<div class="sc"><canvas width="24" height="24" data-ic="'+id+'"></canvas><div class="si"><b>'+E.n+(nw?' <em class="nw">NEW</em>':'')+'</b><small>'+SLOT_JP[E.slot]+'・'+eqStatText(E)+'</small><span class="pr">'+E.price.toLocaleString('ja-JP')+'ウォン'+(G.owned[id]?'<em class="tag">もっている '+G.owned[id]+'</em>':'')+'</span></div><button data-buy="'+id+'"'+(G.gold<E.price?' disabled':'')+'>買う</button></div>';}).join('')+'</div>';
  if(lk.length)h+='<p class="slk">🔒 村が もっと 発展すると、あと '+lk.length+'つ ならぶ</p>';
  // ざいりょう：村の だれかが 遺跡から ひろって くる 古い ビニール。作れる ものでは ない ので、1季節に 2枚まで（2026-12-17 持ち主の 決定）
  {const st=matStock();h+='<h3 style="margin:10px 0 4px;font-size:14px">🧩 ざいりょう</h3><div class="sc"><span class="sic">🧩</span><div class="si"><b>古い ビニール</b><small>遺跡から ひろって きた もの。ハウス・ネット・太陽熱消毒・倉庫に つかう</small><span class="pr" id="matPr">'+MAT_PRICE+'ウォン<em class="tag">この 季節 のこり '+st+'</em><em class="tag">もっている '+(G.mat||0)+'</em></span></div>'+
    (st>0?'<button data-mat'+(G.gold<MAT_PRICE?' disabled':'')+'>買う</button>':'<button disabled>売りきれ</button>')+'</div>';}
  // 遠征の 道具（IMPROVE.md 15章 W3）
  G.tools=G.tools||{};
  h+='<h3 style="margin:10px 0 4px;font-size:14px">🎒 遠征の 道具</h3>'+TOOLS.map(T=>{const have=G.tools[T.id]||0,done=T.once&&have;
    return '<div class="sc'+(done?' on':'')+'"><span class="sic">'+T.i+'</span><div class="si"><b>'+T.n+'</b><small>'+T.d+'</small><span class="pr">'+T.price+'ウォン'+(have?'<em class="tag">'+(T.once?'もっている':'のこり '+have)+'</em>':'')+'</span></div>'+
      (done?'':'<button data-tool="'+T.id+'"'+(G.gold<T.price?' disabled':'')+'>買う</button>')+'</div>';}).join('');
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};m.bg.querySelector('.modal')&&m.bg.querySelector('.modal').classList.add('shopm');
  m.bg.querySelectorAll('[data-ic]').forEach(c=>{const id=c.dataset.ic,g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(getIcon(eqIcon(id)),0,0);});
  const mb=m.q('[data-mat]');if(mb)mb.onclick=()=>{if(G.gold<MAT_PRICE||matStock()<=0)return;G.gold-=MAT_PRICE;G.mat=(G.mat||0)+1;G.matBuy={s:matSeason(),n:((G.matBuy&&G.matBuy.s===matSeason())?G.matBuy.n:0)+1};se3('buy');save();
    const st=matStock(),pr=m.bg.querySelector('#matPr');if(pr)pr.innerHTML=MAT_PRICE+'ウォン<em class="tag">この 季節 のこり '+st+'</em><em class="tag">もっている '+G.mat+'</em>';
    if(st<=0){mb.textContent='売りきれ';mb.removeAttribute('data-mat');mb.disabled=true;mb.onclick=null;}shopPaid(m,MAT_PRICE,mb);};
  m.bg.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{const T=TOOLS.find(t=>t.id===b.dataset.tool);if(G.gold<T.price)return;G.gold-=T.price;G.tools[T.id]=(G.tools[T.id]||0)+1;se3('buy');save();
    const card=b.closest('.sc'),pr=card&&card.querySelector('.pr');if(pr){const have=G.tools[T.id]||0;pr.innerHTML=T.price+'ウォン<em class="tag">'+(T.once?'もっている':'のこり '+have)+'</em>';}if(T.once)b.remove();shopPaid(m,T.price,b);});
  m.bg.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy,E=EQUIP[id];if(G.gold<E.price)return;G.gold-=E.price;G.owned[id]=(G.owned[id]||0)+1;sfx('stamp');save();
    const pr=b.closest('.sc')&&b.closest('.sc').querySelector('.pr');if(pr)pr.innerHTML=E.price.toLocaleString('ja-JP')+'ウォン<em class="tag">もっている '+G.owned[id]+'</em>';shopPaid(m,E.price,b);});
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
// パーティ：まず 3匹の 札だけ。札を おすと その 1匹の 装備・スキル（IMPROVE.md V4）
// 同じ 形の「かえる」ボタンを 何十も 並べると、どれが だれの ものか 分からなく なるため
function faceOf(m){return m.vil?wombatSprite(m.look,'front',{eye:m.cond==='ok'?undefined:'half'}):sprite({},'front');}
function faceHTML(m,cls){const s=faceOf(m);return '<img class="'+(cls||'mface')+'" src="'+s.toDataURL()+'" alt="">';}
// 装備の 小さな 絵（店と 同じ 絵）。つけて いる ものを 名前の かわりに 絵で 見せる（2026-12-17 持ち主「装備して いる ものの アイコンも 出ると 嬉しい」）
const eqCv=(id,cls)=>'<canvas class="'+(cls||'eqi')+'" width="24" height="24" data-ic="'+id+'" title="'+EQUIP[id].n+'"></canvas>';
function paintIcons(root){root.querySelectorAll('canvas[data-ic]').forEach(c=>{if(c.dataset.p)return;c.dataset.p=1;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(getIcon(eqIcon(c.dataset.ic)),0,0);});}
// パーティ：遺跡へ 行く 3匹と、村に いる 仲間 ぜんぶ。だれの 装備・スキルでも 変えられる
// （2026-12-17 持ち主「今 いる メンバーにしか できないのが 操作性 悪い」。装備は みんなで 数を 分けあう ので、
//   パーティの 外の 仲間が つけた 装備を 回すにも、ここから その 仲間を ひらけば よい）
function memCard(m){const d=derived(m),inP=m.hero||(G.pids||[]).includes(m.id),off=m.vil&&!canJoin(m);
  const eq=['w','a','x'].map(s=>m.eq[s]&&EQUIP[m.eq[s]]?eqCv(m.eq[s]):'').join('');
  return '<button class="mitem mem'+(off&&inP?' lk':'')+'" data-mem="'+m.id+'">'+faceHTML(m)+'<span><b>'+m.name+' <small style="display:inline">Lv'+m.lv+'</small>'+(inP&&m.vil?' <em class="tag">⚔</em>':'')+'</b>'+
    '<small>'+(m.hero?'主人公':TRAITS[m.trait].n)+'・HP '+d.maxhp+'・MP '+d.maxmp+(off?'・<b class="png">'+condJP(m)+'</b>':'')+'</small>'+
    '<span class="eqr">'+eq+'<small>'+(m.slots.length?m.slots.map(k=>SKILLS[k].name).join('・'):'スキル なし')+'</small></span></span></button>';}
function teamMenu(){
  if(!(G.flags&&G.flags.joined)){obabaSay(['いっしょに 遺跡へ 行く 仲間は、まだ いない。'],'ヒント');return;}
  G.owned=G.owned||{};
  const mems=[G.hero].concat((G.pids||[]).map(vilOf).filter(Boolean)),rest=(G.vil||[]).filter(v=>!(G.pids||[]).includes(v.id));
  let h='<h2>⚔ パーティ</h2>'+once('party','<p class="dim" style="margin-top:-6px">主人公と 村人 2匹で 遺跡へ 行く。おすと 装備と スキルを かえられる。家で 作物を 食べると、家に いる みんなが 強く なる。</p>');
  h+='<div class="sec">遺跡へ 行く 3匹</div><div class="mlist">'+mems.map(memCard).join('')+'</div>';
  if(mems.some(m=>m.vil&&!canJoin(m)))h+='<p class="png" style="font-size:13px">遠征中や けがの 村人は いっしょに 行けない。入れかえよう。</p>';
  if(rest.length)h+='<div class="sec">村に いる 仲間</div><div class="mlist">'+rest.map(memCard).join('')+'</div>';
  h+='<div class="row"><button data-swap>👥 メンバーを かえる</button><button data-book>📕 スキルの 解放</button></div>';
  const m=modal(h);const byId=id=>id==='hero'?G.hero:vilOf(id);paintIcons(m.bg);
  m.bg.querySelectorAll('[data-mem]').forEach(b=>b.onclick=()=>{sfx('tap');m.close();memberSheet(byId(b.dataset.mem));});
  m.q('[data-swap]').onclick=()=>{m.close();teamSwap();};m.q('[data-book]').onclick=()=>{m.close();skillBook();};
}
function memberSheet(x){
  const d=derived(x),inP=x.vil&&(G.pids||[]).includes(x.id);
  let h='<div class="mhead">'+faceHTML(x,'mbig')+'<div><h2 style="margin:0">'+x.name+' <button class="mini" data-nm>✏️ 名前</button></h2><div class="dim">'+(x.hero?'主人公':TRAITS[x.trait].n+'・'+(TRAITS[x.trait].d||''))+'</div>'+
    '<div class="stats"><span>Lv <b>'+x.lv+'</b></span><span>HP <b>'+d.maxhp+'</b></span><span>MP <b>'+d.maxmp+'</b></span><span>こうげき <b>'+d.atk+'</b></span><span>ぼうぎょ <b>'+d.def+'</b></span><span>まりょく <b>'+d.mag+'</b></span><span>すばやさ <b>'+d.spd+'</b></span></div></div></div>';
  if(x.away)h+='<p class="png" style="font-size:13px">遠征中なので、装備と スキルは もどってから かえられる。</p>';
  h+='<div class="sec">そうび</div><div class="mlist">'+['w','a','x'].map(s=>{const id=x.eq[s],E=EQUIP[id];return '<button class="mitem" data-eq="'+s+'"'+(x.away?' disabled':'')+'><i>'+(E?eqCv(id,'eqb'):({w:'🗡',a:'👕',x:'💍'})[s])+'</i><span>'+(E?E.n:'なし')+'<small>'+SLOT_JP[s]+(E?'・'+eqStatText(E):'')+'</small></span></button>';}).join('')+'</div>';
  h+='<div class="sec">スキル（'+x.slots.length+'/'+slotMax()+'）</div><div class="mlist"><button class="mitem" data-sk'+(x.away?' disabled':'')+'><i>✨</i><span>'+(x.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'<small>つけかえる</small></span></button></div>';
  h+='<div class="row">'+(inP?'<button class="qt" data-out>パーティから はずす</button>':x.vil&&canJoin(x)?'<button data-in>⚔ パーティに 入れる</button>':'')+'<button data-n>もどる</button></div>';
  const m=modal(h);paintIcons(m.bg);
  m.q('[data-n]').onclick=()=>{m.close();teamMenu();};
  m.q('[data-nm]').onclick=()=>{m.close();nameBox(x,x.name+'の 名前',()=>{save();vlRefresh();memberSheet(x);});};
  m.bg.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{m.close();equipPick(x,b.dataset.eq,()=>memberSheet(x));});
  m.q('[data-sk]').onclick=()=>{m.close();skillPick(x,()=>memberSheet(x));};
  const out=m.q('[data-out]');if(out)out.onclick=()=>{G.pids=G.pids.filter(v=>v!==x.id);save();m.close();teamMenu();};
  const inb=m.q('[data-in]');if(inb)inb.onclick=()=>{m.close();partySwap(x.id,()=>memberSheet(x));};
}
function teamSwap(){
  const mems=(G.pids||[]).map(vilOf).filter(Boolean);
  let h='<h2>👥 いっしょに 行く 2匹</h2><p class="dim" style="margin-top:-6px">おして えらぶ・はずす（2匹まで）</p><div class="vlist">'+(G.vil||[]).map(v=>{const on=(G.pids||[]).includes(v.id),ok=canJoin(v);
    return '<button class="vchip'+(on?' on':'')+(ok?'':' away')+'" data-v="'+v.id+'"'+(ok||on?'':' disabled')+'>'+faceHTML(v,'vface')+v.name+'<small>'+TRAITS[v.trait].n+(ok?'':'・'+condJP(v))+'</small>'+(on?'<em class="tag">⚔</em>':'')+'</button>';}).join('')+'</div>';
  h+='<div class="row"><button data-n class="go">きめた</button></div>';
  const m=modal(h);
  m.q('[data-n]').onclick=()=>{m.close();vlRefresh();teamMenu();};
  m.bg.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const id=b.dataset.v;let P=(G.pids||[]).slice();
    if(P.includes(id))P=P.filter(x=>x!==id);else{if(P.length>=2)P.shift();P.push(id);}G.pids=P;sfx('stamp');save();m.close();teamSwap();});
}
function equipPick(mem,s,back){
  const cur=mem.eq[s];
  // あまって いる 装備に くわえ、ほかの 仲間が つけて いる 装備も ならべる（とりかえられる）
  const holders=id=>allChars().filter(c=>c!==mem&&c.eq&&c.eq[s]===id);
  const list=Object.keys(EQUIP).filter(id=>EQUIP[id].slot===s&&(!EQUIP[id].hero||mem.hero)&&(id===cur||freeCount(id)>0||holders(id).length));
  const before=derived(mem);
  let h='<h2>'+mem.name+'の '+SLOT_JP[s]+'</h2>';
  for(const id of list){const E=EQUIP[id];const sv=mem.eq[s];mem.eq[s]=id;const d=derived(mem);mem.eq[s]=sv;
    const free=id===cur||freeCount(id)>0,hs=holders(id),who=hs.find(c=>!c.away)||hs[0];
    const diff=(k,n)=>{const v=d[k]-before[k];return v?'<span class="'+(v>0?'fg':'fb')+'">'+n+(v>0?'+':'')+v+'</span> ':'';};
    const btn=id===cur?'':free?'<button data-pick="'+id+'">つける</button>':who.away?'<button disabled>'+who.name+'は 遠征中</button>':'<button data-swp="'+id+'" data-who="'+who.id+'">'+who.name+(cur?'と とりかえる':'から もらう')+'</button>';
    h+='<div class="fc eqc'+(id===cur?' on':'')+'">'+eqCv(id,'eqb')+'<div class="eqt"><div class="fct"><b>'+E.n+'</b>'+(id===cur?' <em class="tag">つけている</em>':!free?' <em class="tag tr">'+who.name+'が つけている</em>':'')+'</div><small>'+eqStatText(E)+'</small><small>'+diff('maxhp','HP')+diff('maxmp','MP')+diff('atk','こうげき')+diff('def','ぼうぎょ')+diff('mag','まりょく')+diff('spd','すばやさ')+'</small>'+
      (btn?'<div class="lb">'+btn+'</div>':'')+'</div></div>';}
  if(list.length<=1)h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">ほかに つけられる 装備が ない。店で 買うと ふえる。</p>';
  if(s==='x'&&cur)h+='<div class="lb"><button data-off>はずす</button></div>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);paintIcons(m.bg);m.q('[data-n]').onclick=()=>{m.close();back();};
  const fix=c=>{const d=derived(c);c.hp=Math.min(c.hp,d.maxhp)||d.maxhp;c.mp=Math.min(c.mp,d.maxmp);};
  m.bg.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{mem.eq[s]=b.dataset.pick;fix(mem);sfx('stamp');save();m.close();back();});
  // とりかえ：相手には こちらが つけて いた ものを わたす（なければ 何も つけない）
  m.bg.querySelectorAll('[data-swp]').forEach(b=>b.onclick=()=>{const o=b.dataset.who==='hero'?G.hero:vilOf(b.dataset.who);if(!o||o.away)return;
    o.eq[s]=cur||(s==='w'?'w0':s==='a'?'a0':null);mem.eq[s]=b.dataset.swp;fix(mem);fix(o);sfx('stamp');save();m.close();back();});
  const off=m.q('[data-off]');if(off)off.onclick=()=>{mem.eq[s]=null;fix(mem);save();m.close();back();};
}
function skillPick(mem,back){
  const got=Object.keys(G.skills||{}).filter(k=>SKILLS[k]);const cap=slotCap(mem);
  got.sort((a,b)=>UNIQUE.has(a)-UNIQUE.has(b));
  let h='<h2>'+mem.name+'の スキル（'+mem.slots.length+'/'+cap+'）</h2>'+once('skill','<p style="font-size:12px;color:var(--dimc,#7a6040);margin-top:-4px">村に いれば いつでも つけかえられる。ふつうの スキルは 何匹でも つけられる。<b style="color:var(--uqc,#8a5ad8)">★ユニーク</b>は 村で 1匹だけ（ほかの だれかに ついていると 入れかえに なる）。</p>');
  if(!got.length)h+='<p>まだ 解放した スキルが ない。作物を 収穫すると 解放される（📕で 条件を 見られる）。</p>';
  for(const k of got){const S=SKILLS[k],U=UNIQUE.has(k);const mine=mem.slots.includes(k);const who=U?allChars().find(x=>x!==mem&&x.slots.includes(k)):null;
    h+='<div class="fc'+(mine?' on':'')+(U?' uq':'')+'"><div class="fct">'+(U?'<b style="color:var(--uqc,#8a5ad8)">★</b>':'')+'<b>'+S.name+'</b> <small>'+(S.kind==='passive'?'いつも きく':'MP'+(S.mp||0))+'</small>'+(who?' <em class="tag'+(who.vil?' tr':'')+'">'+who.name+(who.away?'（遠征中）':'')+'</em>':'')+'</div><small>'+skillText(k)+'</small>'+
      '<div class="lb">'+(mine?'<button data-off="'+k+'">はずす</button>':'<button data-on="'+k+'"'+(mem.slots.length>=cap||(who&&who.away)?' disabled':'')+'>'+(who?'入れかえて つける':'つける')+'</button>')+'</div></div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();back();};
  m.bg.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{setSkill(mem,b.dataset.on,true);sfx('stamp');save();m.close();skillPick(mem,back);});
  m.bg.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{setSkill(mem,b.dataset.off,false);save();m.close();skillPick(mem,back);});
}
function skillText(k){const S=SKILLS[k];const t={guard:'仲間を かばう',heal:'1匹の HPを 回復',healall:'みんなの HPを 回復',cure:'どくを なおす',revive:'たおれた 仲間を おこす',buff:'みんなを 強く する',passive:'いつも きく 力',status:'敵を 状態異常に',mag:'まほうで こうげき',phys:'つよい こうげき',finisher:'きあいを ためて 大わざ',mpheal:'みんなの MPを 回復',cheer:'仲間1匹の 次の こうげきを 強く',cureAll:'みんなの どくを なおす'}[S.kind]||'';if(S.kind==='passive'&&S.eff&&S.eff.partyRegen)return '毎ターン みんなの HPが 少し 回復（いつも きく）';
  const tg={enemies:'（敵 ぜんぶ）',allies:'（仲間 ぜんぶ）'}[S.tgt]||'';const el=S.el&&EL_NAME[S.el]?'・'+EL_NAME[S.el]:S.el==='best'?'・よわい ところを つく':'';return t+tg+el;}
function skillBook(){
  let h='<h2>📕 スキルの 解放条件</h2><p style="font-size:12px;color:var(--dimc,#7a6040);margin-top:-4px">どれか 1つの 条件で 解放。同じ スキルを べつの 作物でも 取れる。</p>';
  for(const k in UNLOCK){const got=G.skills&&G.skills[k];h+='<div class="fc'+(got?' on':'')+'"><div class="fct">'+(UNIQUE.has(k)?'<b style="color:var(--uqc,#8a5ad8)">★</b>':'')+'<b>'+(got?SKILLS[k].name:'？？？')+'</b> '+(got?'<em class="tag">解放ずみ</em>':'<small>'+skillText(k)+'</small>')+'</div><small>'+UNLOCK[k].map(([c,cd])=>(condMet(c,cd)?'✔ ':'・')+condText(c,cd)).join('<br>')+'</small></div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();teamMenu();};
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
  kar:'きあいを ためて 一気に。トウモロコシや 芋を 育てると、力の スキルが そろってくるぞ。',
  mag:'まほうは MPが いのち。ユーカリの つえや まほうの すずで MPを ふやしておくと いい。ラディッシュや キュウリで おぼえられる スキルも あるよ。',
  pri:'回復役は いつでも 1匹は いると 安心だよ。「いやし」は トマトでも エダマメでも ラディッシュでも おぼえられる。',
  poi:'どくや よわらせる スキルは、ボスに よく きく。シシトウや ナスを 育ててごらん。',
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
  h+='<p style="font-size:11px;color:var(--dimc,#7a6040)">'+(S?'ウォンバット☆レガシーRPG 2 の 記録を 読んでいる（読むだけで、書きかえない）。':'ウォンバット☆レガシーRPG 2 の 記録は 見つからなかった。')+'</p><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();vlRefresh();};
  m.bg.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{G.prevSel=+b.dataset.ps;save();m.close();grandMenu();});
}

// ---- 出発の 前の「つけわすれ」（スキル枠が あいている・使っていない 装備が ある）----
// 表は 適当でも 勝てる つりあい だが、わすれて いると 損なので 知らせる（IMPROVE.md 16章）
function prepWarn(mems){
  const got=Object.keys(G.skills||{}).filter(k=>SKILLS[k]),out=[];G.owned=G.owned||{};
  for(const m of mems){if(!m)continue;
    const free=got.filter(k=>!m.slots.includes(k)&&!(UNIQUE.has(k)&&allChars().some(x=>x!==m&&x.slots.includes(k))));
    if(m.slots.length<slotCap(m)&&free.length)out.push(m.name+'の スキル枠が あいている（'+m.slots.length+'/'+slotCap(m)+'）');
  }
  // 装備は まとめて 1行：使っていない もので、つけて いない（か 最初の まま）の 子が いる 場所の もの
  const un=Object.keys(G.owned).filter(id=>EQUIP[id]&&EQUIP[id].price!==0&&freeCount(id)>0&&mems.some(m=>m&&(!EQUIP[m.eq&&m.eq[EQUIP[id].slot]]||EQUIP[m.eq[EQUIP[id].slot]].price===0)));
  if(un.length)out.push('使っていない 装備：'+un.map(id=>EQUIP[id].n).join('・'));
  return out;
}
function warnHtml(L){return L.length?'<div class="pwarn"><b>⚠ つけわすれ かも</b>'+L.slice(0,4).map(t=>'<small>・'+t+'</small>').join('')+(L.length>4?'<small>ほか '+(L.length-4)+'こ</small>':'')+'<small>村の「パーティ」「村人」で つけかえられる</small></div>':'';}
