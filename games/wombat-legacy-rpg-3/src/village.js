// ---- 村：店・なかま（装備と スキル）・水やりを たのむ・祖父母の アドバイス ----
function villageMenu(){
  if(busy()||night)return;
  const m=modal('<h2>🏘 ユーカリ村</h2><p style="font-size:13px;margin-top:-4px">村の 発展：'+(G.dev||0)+'　💰'+G.won+'ウォン　⭐Lv'+G.party[0].lv+'</p>'+
    '<div class="vg"><button data-shop>🏪 店</button><button data-party>👥 なかま</button><button data-ask>🙋 水やりを たのむ<br><small>'+(G.ask?'たのんでいる':'たのんでいない')+'</small></button><button data-gp>👴 おじいちゃんたち</button><button data-go>🗺 遺跡へ</button></div>'+
    '<div class="row"><button data-n>畑へ もどる</button></div>');
  m.q('[data-n]').onclick=m.close;
  m.q('[data-shop]').onclick=()=>{m.close();shopMenu();};
  m.q('[data-party]').onclick=()=>{m.close();partyMenu();};
  m.q('[data-ask]').onclick=()=>{m.close();askMenu();};
  m.q('[data-gp]').onclick=()=>{m.close();grandMenu();};
  m.q('[data-go]').onclick=()=>{m.close();departMenu();};
}
function askMenu(){
  const m=modal('<h2>🙋 水やりを たのむ</h2><p>畑の 水やりを 村の みんなに たのむと、遠くの 遺跡へ 何日か でかけられる。</p>'+
    '<p style="font-size:13px">みんなは 言われた とおり、土が 乾いていたら ほどよく 水を やる（やり方の 上手・下手は ない）。ただ、急な 天気の 変化には 合わせられない。<br>たのんでいる あいだは、遺跡から もどった 夜にも 水を やってくれる。</p>'+
    '<div class="row"><button data-n>もどる</button><button data-y class="go">'+(G.ask?'たのむのを やめる':'たのむ')+'</button></div>');
  m.q('[data-n]').onclick=()=>{m.close();villageMenu();};
  m.q('[data-y]').onclick=()=>{G.ask=!G.ask;save();m.close();say(G.ask?'水やりを 村の みんなに たのんだ。':'水やりは 自分たちで やることに した。');villageMenu();};
}
// ---- 店 ----
function shopMenu(){
  const dev=G.dev||0;G.owned=G.owned||{};
  let h='<h2>🏪 店</h2><p style="font-size:13px;margin-top:-4px">💰'+G.won+'ウォン。村が 発展すると 品物が ふえる。</p>';
  h+='<div class="fc"><div class="fct">🌿 <b>やくそう</b> <small>'+ITEMS.herb.price+'ウォン</small></div><small>HPが '+ITEMS.herb.heal+' もどる。もっている：'+(G.inv.herb||0)+'</small><div class="lb"><button data-herb'+(G.won<ITEMS.herb.price?' disabled':'')+'>買う</button></div></div>';
  for(const id in EQUIP){const E=EQUIP[id];if(!E.price)continue;const locked=E.dev>dev;
    h+='<div class="fc'+(locked?' lk':'')+'"><div class="fct">'+SLOT_JP[E.slot]+'：<b>'+E.n+'</b> <small>'+E.price+'ウォン</small>'+(G.owned[id]?' <em class="tag">もっている '+G.owned[id]+'</em>':'')+'</div><small>'+eqStatText(E)+'</small>'+
      (locked?'<small class="png">村の 発展 '+E.dev+'で 店に ならぶ</small>':'<div class="lb"><button data-buy="'+id+'"'+(G.won<E.price?' disabled':'')+'>買う</button></div>')+'</div>';}
  h+='<div class="row"><button data-n>もどる</button><button data-party>👥 なかまに つける</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();villageMenu();};m.q('[data-party]').onclick=()=>{m.close();partyMenu();};
  m.q('[data-herb]').onclick=()=>{if(G.won<ITEMS.herb.price)return;G.won-=ITEMS.herb.price;G.inv.herb=(G.inv.herb||0)+1;save();refresh();m.close();shopMenu();};
  m.bg.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy;if(G.won<EQUIP[id].price)return;G.won-=EQUIP[id].price;G.owned[id]=(G.owned[id]||0)+1;sfx('stamp');save();refresh();m.close();shopMenu();});
}
// 持っている 装備のうち、だれも つけていない 数
function freeCount(id){const used=G.party.filter(m=>m.eq&&Object.values(m.eq).includes(id)).length;return (G.owned[id]||0)-used+(EQUIP[id].price===0?99:0);}
// ---- なかま：装備と スキル ----
function partyMenu(){
  G.owned=G.owned||{};
  let h='<h2>👥 なかま</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">レベルは 食べた 経験値で 上がり（HP・MPが ふえる）、ほかの 強さは 装備で きまる。⭐'+G.exp+'（つぎの Lvまで '+(expForLv(G.party[0].lv+1)-G.exp)+'）</p>';
  G.party.forEach((m,i)=>{const d=derived(m);
    h+='<div class="fc"><div class="fct"><b>'+m.name+'</b> Lv'+m.lv+'</div><small>HP '+d.maxhp+'・MP '+d.maxmp+'・こうげき '+d.atk+'・ぼうぎょ '+d.def+'・まりょく '+d.mag+'・すばやさ '+d.spd+'</small>'+
      ['w','a','x'].map(s=>{const E=EQUIP[m.eq[s]];return '<div class="eqr"><span>'+SLOT_JP[s]+'</span><b>'+(E?E.n:'なし')+'</b><button data-eq="'+i+':'+s+'">かえる</button></div>';}).join('')+
      '<div class="eqr"><span>スキル '+m.slots.length+'/'+slotMax()+'</span><b>'+(m.slots.map(k=>SKILLS[k].name).join('・')||'なし')+'</b><button data-sk="'+i+'">つける</button></div></div>';});
  h+='<div class="row"><button data-book>📕 スキルの 解放条件</button><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();villageMenu();};m.q('[data-book]').onclick=()=>{m.close();skillBook();};
  m.bg.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.eq.split(':');m.close();equipPick(+i,s);});
  m.bg.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{m.close();skillPick(+b.dataset.sk);});
}
function equipPick(i,s){
  const mem=G.party[i],cur=mem.eq[s];
  const list=Object.keys(EQUIP).filter(id=>EQUIP[id].slot===s&&(id===cur||freeCount(id)>0));
  const before=derived(mem);
  let h='<h2>'+mem.name+'の '+SLOT_JP[s]+'</h2>';
  for(const id of list){const E=EQUIP[id];const save_=mem.eq[s];mem.eq[s]=id;const d=derived(mem);mem.eq[s]=save_;
    const diff=(k,n)=>{const v=d[k]-before[k];return v?'<span class="'+(v>0?'fg':'fb')+'">'+n+(v>0?'+':'')+v+'</span> ':'';};
    h+='<div class="fc'+(id===cur?' on':'')+'"><div class="fct"><b>'+E.n+'</b>'+(id===cur?' <em class="tag">つけている</em>':'')+'</div><small>'+eqStatText(E)+'</small><small>'+diff('maxhp','HP')+diff('maxmp','MP')+diff('atk','こうげき')+diff('def','ぼうぎょ')+diff('mag','まりょく')+diff('spd','すばやさ')+'</small>'+
      (id===cur?'':'<div class="lb"><button data-pick="'+id+'">つける</button></div>')+'</div>';}
  if(s==='x'&&cur)h+='<div class="lb"><button data-off>はずす</button></div>';
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();partyMenu();};
  const fix=()=>{const d=derived(mem);mem.hp=Math.min(mem.hp,d.maxhp)||d.maxhp;mem.mp=Math.min(mem.mp,d.maxmp);};
  m.bg.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{mem.eq[s]=b.dataset.pick;fix();save();m.close();partyMenu();});
  const off=m.q('[data-off]');if(off)off.onclick=()=>{mem.eq[s]=null;fix();save();m.close();partyMenu();};
}
function skillPick(i){
  const mem=G.party[i];const got=Object.keys(G.skills||{}).filter(k=>SKILLS[k]);
  let h='<h2>'+mem.name+'の スキル（'+mem.slots.length+'/'+slotMax()+'）</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">1つの スキルは 1匹にだけ つけられる。ほかの 仲間に ついている ものを えらぶと、つけかえに なる。</p>';
  if(!got.length)h+='<p>まだ 解放した スキルが ない。作物を 収穫すると 解放される（📕で 条件を 見られる）。</p>';
  for(const k of got){const S=SKILLS[k];const who=G.party.findIndex(x=>x.slots.includes(k));
    h+='<div class="fc'+(who===i?' on':'')+'"><div class="fct"><b>'+S.name+'</b> <small>'+(S.kind==='passive'?'いつも きく':'MP'+(S.mp||0))+'</small>'+(who>=0?' <em class="tag">'+G.party[who].name+'</em>':'')+'</div><small>'+skillDesc(k)+'</small>'+
      '<div class="lb">'+(who===i?'<button data-off="'+k+'">はずす</button>':'<button data-on="'+k+'"'+(mem.slots.length>=slotMax()?' disabled':'')+'>つける</button>')+'</div></div>';}
  h+='<div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();partyMenu();};
  m.bg.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{setSkill(i,b.dataset.on,true);save();m.close();skillPick(i);});
  m.bg.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{setSkill(i,b.dataset.off,false);save();m.close();skillPick(i);});
}
function skillDesc(k){const S=SKILLS[k];const t={guard:'仲間を かばう',heal:'1匹の HPを 回復',healall:'みんなの HPを 回復',cure:'どくを なおす',revive:'たおれた 仲間を おこす',buff:'みんなを 強く する',passive:'いつも きく 力',status:'敵を 状態異常に',mag:'まほうで こうげき',phys:'つよい こうげき',finisher:'きあいを ためて 大わざ',mpheal:'みんなの MPを 回復'}[S.kind]||'';
  const tg={enemies:'（敵 ぜんぶ）',allies:'（仲間 ぜんぶ）'}[S.tgt]||'';const el=S.el?'・'+EL_NAME[S.el]:'';return t+tg+el;}
function skillBook(){
  let h='<h2>📕 スキルの 解放条件</h2><p style="font-size:12px;color:#7a6040;margin-top:-4px">どれか 1つの 条件で 解放。同じ スキルを べつの 作物でも 取れる。</p>';
  for(const k in UNLOCK){const got=G.skills&&G.skills[k];h+='<div class="fc'+(got?' on':'')+'"><div class="fct"><b>'+(got?SKILLS[k].name:'？？？')+'</b> '+(got?'<em class="tag">解放ずみ</em>':'<small>'+skillDesc(k)+'</small>')+'</div><small>'+UNLOCK[k].map(([c,cd])=>(condMet(c,cd)?'✔ ':'・')+condText(c,cd)).join('<br>')+'</small></div>';}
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
  lines.push([names[1],'夏の 終わりに 夏野菜を 植えても、寒く なって 育ちきらないよ。植えどきの 帯を よく 見てね。']);
  h+=lines.map(([n,t])=>'<div class="talk"><b>'+n+'</b><p>'+t+'</p></div>').join('');
  h+='<p style="font-size:11px;color:#7a6040">'+(S?'ウォンバット☆レガシーRPG 2 の 記録を 読んでいる（読むだけで、書きかえない）。':'ウォンバット☆レガシーRPG 2 の 記録は 見つからなかった。')+'</p><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h);m.q('[data-n]').onclick=()=>{m.close();villageMenu();};
  m.bg.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{G.prevSel=+b.dataset.ps;save();m.close();grandMenu();});
}
