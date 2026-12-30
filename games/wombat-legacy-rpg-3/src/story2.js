// ---- 物語の 山場（2026-12-18 持ち主「ストーリーに 盛り上がりが ない」→ 案を「7（祖父母）いがい いれて」）----
// 1 村の 危機（日照り）と ガブ／2 記録を 少しずつ／3 決戦前夜と 村の 応援／4 裏の さいごに 村の 助け
// 6 ドンタの 成長／8 芋の 正体／9 機械が 守って いた 理由／10 秋の 収穫祭／11 決戦の 曲
// 文は 1回 2行まで。だれが 何を 知って いるかを 守る（オババは 言いつたえと 暮らしの 知恵だけ）

// ---- 場面を 見せる しくみ（村・夜の 村・記録の かべ・研究所・収穫祭）----
const VLOOK={donta:'kar',mogu:'war',pipi:'pri',kurumi:'mag',gabu:'sin',nono:'poi'};
const vName=id=>{const v=vilOf(id);return v?v.name:(VIL_DEFS.find(d=>d.id===id)||{}).n||'';};
function scene3(S,o){o=o||{};return new Promise(res=>{
  if(o.music){try{ensureAudio();playMusic(o.music);}catch(e){}}
  let i=0,pt0=performance.now(),cur='';
  const el=document.createElement('div');el.id='story';el.className='ending';
  el.innerHTML='<canvas id="stCv" width="224" height="150"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const rm=G.reduce;
  const food=k=>{try{return produceSprite(k,'S',24);}catch(e){return null;}};
  // 登場する 者：hero・obaba・村人の id・見た目（look）
  const who=s=>s.who||'';
  const chSpr=(c,t,j,talk)=>{const bob=rm?0:(talk?Math.floor(t*4)%2:Math.floor(t*1.5+j)%2),eye=c.eye;
    if(c.k==='hero')return sprite({eye,bob},'front');if(c.k==='obaba')return obabaSprite({eye});
    if(c.k==='robot')return robotSprite(c.kind||'keeper');
    return wombatSprite(c.look||VLOOK[c.k]||'pri','front',{eye,bob});};
  const nameOf=c=>c.k==='hero'?G.hero.name:c.k==='obaba'?'オババ':c.k==='robot'?'':VLOOK[c.k]?vName(c.k):(c.n||'');
  const drawChars=(s,t,gy)=>{(s.c||[]).forEach((c,j)=>{const talk=nameOf(c)&&who(s).startsWith(nameOf(c));const sp=chSpr(c,t,j,talk);if(!sp)return;
    const yy=(c.y||gy)-(talk&&!rm?Math.abs(Math.sin(t*6))*1.5:0);x.drawImage(sp,Math.round(c.x-sp.width/2),Math.round(yy-sp.height));});};
  const hills=(top,bot,hill,grass,dot)=>{const g=x.createLinearGradient(0,0,0,70);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,224,70);
    for(let X=0;X<224;X++){const h=58+Math.round(Math.sin(X*.035)*5+Math.sin(X*.11)*2);R(X,h,1,14,hill);}
    R(0,68,224,82,grass);for(let k=0;k<50;k++)R((k*53)%224,72+(k*29)%76,1,1,dot);};
  const tree=(tx,s2,leaf)=>{R(tx,30,2,40*s2,'#e8e0d0');x.fillStyle=leaf;x.beginPath();x.ellipse(tx+1,28,12*s2,8*s2,0,0,7);x.fill();};
  const plots=(n,dry,grow)=>{for(let k=0;k<n;k++){const px=14+(k%3)*34,py=84+Math.floor(k/3)*14;R(px,py,28,9,'#6a4a2a');R(px,py,28,2,'#8a6a42');
    for(let j=0;j<3;j++){const h=Math.round(3+4*grow);R(px+5+j*9,py-h+2,1,h,'#3a8a2a');E(px+5+j*9,py-h+2,3,2,dry?'#8aa83a':'#5ab83a');}}};
  const draw=()=>{if(!document.body.contains(el))return;const t=(performance.now()-pt0)/1000,s=S[i]||S[S.length-1],p=s.p;
    if(p==='vil'){
      if(s.dry){hills('#f0d8a0','#f8ecc8','#c8a868','#c8b070','#b89a58');E(184,26,22,22,'rgba(255,240,180,.35)');E(184,26,11,11,'#fff4c8');
        for(let k=0;k<12;k++)R((k*37)%224,80+(k*23)%60,7,1,'#9a7a48');} // ひびわれ
      else{hills('#8cc8ec','#e4f2f8','#8aac6a','#7cb256','#94c86a');}
      tree(14,1,s.dry?'#a8a860':'#6f9a6a');tree(204,1.2,s.dry?'#a8a860':'#6f9a6a');
      if(s.dry&&!rm)for(let k=0;k<3;k++){const y=70-((t*10+k*7)%20);for(let X=0;X<224;X+=4)R(X,y+Math.round(Math.sin(X*.3+t*4)),2,1,'rgba(255,240,200,.35)');}
      plots(s.fields||3,!!s.dry,s.grow??.6);
      drawChars(s,t,132);
      if(s.rain){const k=rm?1:Math.min(1,t/1.5);x.globalAlpha=.25*k;R(0,0,224,150,'#3a4a6a');x.globalAlpha=1;
        for(let n=0;n<70*k;n++){const rx=(n*37+(rm?0:t*90))%240-8,ry=(n*53+(rm?0:t*260))%160-8;R(rx,ry,1,4,'rgba(210,225,255,.8)');}}
    }else if(p==='night'||p==='fest'){
      const g=x.createLinearGradient(0,0,0,70);if(p==='night'){g.addColorStop(0,'#101838');g.addColorStop(1,'#3a3a6a');}else{g.addColorStop(0,'#e88a5a');g.addColorStop(1,'#ffd0a0');}
      x.fillStyle=g;x.fillRect(0,0,224,70);
      if(p==='night')for(let k=0;k<30;k++){x.globalAlpha=rm?.7:.4+.4*Math.sin(t*2+k);R((k*53)%224,(k*29)%50,1,1,'#fff8e0');x.globalAlpha=1;}
      else E(176,62,14,14,'#fff0c0');
      R(0,66,224,84,p==='night'?'#3a5a3a':'#7cb256');
      // ちょうちん（つるした 灯り）
      R(0,30,224,1,'#5a4a3a');for(let k=0;k<6;k++){const lx=14+k*40,sw=rm?0:Math.sin(t*2+k)*1;E(lx+sw,36,5,6,p==='night'?'#ffb060':'#ffd890');if(p==='night'){x.globalAlpha=.25;E(lx+sw,36,12,12,'#ffd080');x.globalAlpha=1;}}
      // 長い 机と 料理
      R(16,100,192,6,'#a8865a');R(16,100,192,2,'#c8a878');R(22,106,4,20,'#7a5a3a');R(198,106,4,20,'#7a5a3a');
      const fs=(s.food||['potato','radish','tomato']).slice(0,8),n=fs.length;
      fs.forEach((k,j)=>{const fx=24+j*(176/Math.max(1,n));E(fx+10,99,10,3,'#f4f0e8');const sp=food(k);if(sp)x.drawImage(sp,0,0,24,24,Math.round(fx),80,20,20);
        if(!rm){x.globalAlpha=.4;R(fx+8,76-((t*8+j*3)%10),1,3,'#ffffff');x.globalAlpha=1;}});
      drawChars(s,t,146);
      if(p==='night'){x.globalAlpha=.18;R(0,0,224,150,'#101838');x.globalAlpha=1;}
    }else if(p==='rec'){
      // かべの 字：1行ずつ 光って うかぶ（エンディングの かべと 同じ 見せ方）
      R(0,0,224,150,s.col||'#3a4654');for(let y=0;y<150;y+=12)for(let X=(y/12%2)*14;X<224;X+=28)R(X,y,27,11,'rgba(255,255,255,.06)');
      const n=s.ln||2;for(let l=0;l<n;l++){const vis=rm?1:Math.min(1,Math.max(0,(t-l*.8)/1));x.globalAlpha=vis;
        for(let c=0;c<16;c++){const gx=34+c*10,gy=34+l*26,q=(c*37+l*11+(s.seed||0)*7)%16;R(gx,gy+(q&1?0:3),7,1,'#e8f0c8');R(gx+(q&2?1:5),gy,1,8,'#e8f0c8');if(q&4)R(gx+1,gy+6,6,1,'#e8f0c8');if(q&8)R(gx+3,gy+2,1,4,'#e8f0c8');}
        x.globalAlpha=1;}
      // 絵：種・芽・びん など（記録ごとの しるし）
      const ic=s.ic,cx=112,cy=110;
      if(ic==='seed'){for(let k=0;k<5;k++)E(cx-16+k*8,cy,2.5,3.5,'#c8a060');}
      else if(ic==='sprout'){R(cx-1,cy-6,2,12,'#5aa83a');E(cx-5,cy-6,4,2.4,'#6ac04a');E(cx+5,cy-7,4,2.4,'#6ac04a');R(cx-14,cy+6,28,3,'#6a4a2a');}
      else if(ic==='jar'){for(let k=0;k<3;k++){R(cx-18+k*13,cy-8,9,14,'rgba(200,230,255,.45)');R(cx-17+k*13,cy-2,7,8,['#c8a060','#6a8a3a','#e8c860'][k]);R(cx-18+k*13,cy-10,9,2,'#8a96a4');}}
      else if(ic==='hand'){E(cx-10,cy,7,5,'#d8b890');E(cx+10,cy,7,5,'#d8b890');E(cx,cy-4,2.5,3.5,'#c8a060');}
      else if(ic==='door'){R(cx-14,cy-6,28,12,'#6a7480');R(cx-14,cy-6,28,2,'#9aa4b0');R(cx-1,cy-4,3,8,'#3a4048');for(let k=0;k<3;k++){R(cx-8+k*8,cy-14,1,8,'#5aa83a');E(cx-8+k*8,cy-14,3,2,'#6ac04a');}}
      else if(ic==='map'){R(cx-20,cy-10,40,22,'#e8dcb8');R(cx-20,cy-10,40,1,'#a8946a');E(cx,cy+1,4,4,'#c84a3a');for(let k=0;k<4;k++)E(cx-14+k*9+(k%2)*2,cy-4+(k%2)*10,2,2,'#5a4a3a');}
      if(!rm&&s.ln){x.globalAlpha=.15+.1*Math.sin(t*3);const gg=x.createRadialGradient(cx,cy,2,cx,cy,40);gg.addColorStop(0,'#fff8c0');gg.addColorStop(1,'rgba(255,248,192,0)');x.fillStyle=gg;x.fillRect(0,0,224,150);x.globalAlpha=1;}
    }else if(p==='crop'){cropPic(x,s,t);drawChars(s,t,146);
    }else if(p==='lab'){
      const g=x.createLinearGradient(0,0,0,150);g.addColorStop(0,'#1a1a2a');g.addColorStop(1,'#3a3a5a');x.fillStyle=g;x.fillRect(0,0,224,150);
      for(let k=0;k<6;k++){R(10+k*36,20,24,60,'#2a2a40');R(12+k*36,24,20,3,(rm||(Math.floor(t*2)+k)%3)?'#5a8a6a':'#a8ffb8');}
      R(0,112,224,38,'#2a2a3a');
      const off=s.off?Math.min(1,rm?1:t/2):0;const kind=(RUINS.u4&&RUINS.u4.boss&&RUINS.u4.boss.kind)||'keeper';
      const rb=robotSprite(kind);x.globalAlpha=1-off*.5;x.drawImage(rb,Math.round(150-rb.width/2),126-rb.height);x.globalAlpha=1;
      if(!s.off&&!rm){x.globalAlpha=.3+.2*Math.sin(t*5);E(150,126-rb.height*.6,6,6,'#ff6060');x.globalAlpha=1;}
      drawChars(s,t,140);
      if(s.light){x.globalAlpha=rm?.3:Math.min(.35,t*.2);const gg=x.createRadialGradient(150,60,4,150,60,90);gg.addColorStop(0,'#fff8c0');gg.addColorStop(1,'rgba(255,248,192,0)');x.fillStyle=gg;x.fillRect(0,0,224,150);x.globalAlpha=1;}
    }
    requestAnimationFrame(draw);};
  requestAnimationFrame(draw);
  const btns=el.querySelector('#stBtns');
  const btn=(label,fn,cls)=>{const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=()=>{sfx('tap');fn(b);};btns.appendChild(b);};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who||'';el.querySelector('#stTxt').textContent=s.t;btns.innerHTML='';
    el.querySelector('#stBox').style.visibility=s.t?'':'hidden';
    if(s.p!==cur||s.re){cur=s.p;pt0=performance.now();}
    if(s.se)try{sfx(s.se);}catch(e){}
    // えらぶ：えらんだ 結果の 行を つぎに 入れる
    if(s.ch){btns.classList.add('chs');s.ch.forEach(c=>btn(c.l,()=>{const add=c.f()||[];delete s.ch;btns.classList.remove('chs');S.splice(i+1,0,...add);try{sfx('stamp');}catch(e){}i++;show();},'go'));
      // 「つぎへ」を 続けて 押した 勢いで えらばない ように、少しの あいだ 押せなく する（2026-12-30）
      const bs=[...btns.querySelectorAll('button')];bs.forEach(b=>b.disabled=true);setTimeout(()=>bs.forEach(b=>b.disabled=false),700);return;}
    if(i===S.length-1){btn(o.end||'畑へ もどる',b=>{b.disabled=true;el.remove();if(o.music){try{playMusic('farm');}catch(e){}}refresh();res();},'go');return;}
    btn('つぎへ',()=>{i++;show();},'go');};
  show();
});}

// ---- 1 村の 危機：日照り（地図の 3つの 遺跡の あと。ガブが 村に 来た ころ）----
// オーストラリアの ウォンバットは 草を 食べる。日照りで 草が かれると 食べものが なくなる。畑は 水やりで 守れる
const DROUGHT_NEED=3000; // 村の みんなの 食べもの（kcal の めやす）
const droughtOn=()=>curQ().id==='drought'&&!!G.qStarted;
const kcalOf=(c,n)=>Math.round((KCAL100[c]||0)*(GRAM[c]||0)/100*n);
function droughtStart(){const H=G.hero.name,ga=vilOf('gabu')?'gabu':null,gn=ga?vName('gabu'):'村の ウォンバット';
  G.drought={given:0,day:G.day};if(G.fc==='rain')G.fc='sun';save();
  const C=[{k:'hero',x:60},{k:'obaba',x:112}].concat(ga?[{k:'gabu',x:166}]:[{k:'',look:'sin',n:gn,x:166}]);
  return scene3([
    {p:'vil',dry:1,c:C,who:'',t:'雨の ふらない 日が つづいた。\n草はらが、茶色く かれて きた。'},
    {p:'vil',dry:1,c:C,who:gn,t:'おなか すいた……\nどこを ほっても、かれた 草ばかりだ。'},
    {p:'vil',dry:1,c:C,who:gn,t:'畑の 作物なんて、ちょっとしか\nとれないだろ。手間ばかりで。'},
    {p:'vil',dry:1,c:C,who:'オババ',t:'日照りの 年は、むかしから\n草の 根まで かじった ものさ。'},
    {p:'vil',dry:1,c:C,who:H,t:'畑は 水を やれば かれない。\nとれた 作物を、村の みんなに わけよう。'},
  ],{end:'畑へ'});}
function droughtEnd(){const H=G.hero.name,ga=vilOf('gabu')?'gabu':null,gn=ga?vName('gabu'):'村の ウォンバット';G.drought.done=G.day;save();
  const C=[{k:'hero',x:44},{k:'obaba',x:84}].concat(ga?[{k:'gabu',x:128}]:[{k:'',look:'sin',n:gn,x:128}],[{k:'donta',x:170},{k:'mogu',x:204}]);
  return scene3([
    {p:'fest',food:topCrops(6),c:C,who:'',t:'村の みんなが、畑の 作物を\nわけあって 食べた。'},
    {p:'fest',food:topCrops(6),c:C,who:gn,t:'……うまい。\nかれた 草より、ずっと 力が でる。'},
    {p:'fest',food:topCrops(6),c:C,who:gn,t:'畑って、すごいな。\nこんどから、おれも 手つだうよ。'},
    {p:'vil',rain:1,fields:Math.min(6,plotN()),grow:.8,c:[{k:'hero',x:80},{k:'obaba',x:130}],who:'',t:'その夜、ひさしぶりに 雨が ふった。',se:'water'},
    {p:'vil',rain:1,fields:Math.min(6,plotN()),grow:.8,c:[{k:'hero',x:80},{k:'obaba',x:130}],who:'オババ',t:'雨が ふらなくても、ごはんが ある。\nこんな 年は はじめてだよ。'},
  ],{end:'畑へ もどる'}).then(()=>getCard({kind:'info',title:'日照りを のりこえた',name:(ga?gn+'が 手つだって くれる':'村の みんなが 元気に なった'),sub:'村の みんなに 経験値 '+G.drought.given}));}
const topCrops=n=>{const h=G.harv||{};return Object.keys(h).filter(k=>CROPS[k]&&h[k].n>0).sort((a,b)=>h[b].n-h[a].n).slice(0,n).concat(['potato','radish','tomato']).filter((v,i,a)=>a.indexOf(v)===i).slice(0,n);};
{const i=QUESTS.findIndex(q=>q.id==='ruinsAll');
  QUESTS.splice(i+1,0,{id:'drought',get t(){return '日照りの 村に 作物を わけよう（'+Math.min(DROUGHT_NEED,(G.drought&&G.drought.given)||0)+'/'+DROUGHT_NEED+' kcal）';},
    how:'かごの「🤝 わける」で 村の みんなに わたす。日照りの あいだは 雨が ふらないので、水やりを わすれずに',
    ready:()=>G.day>(G.qEndDay||0),start:droughtStart,done:()=>!!(G.drought&&G.drought.given>=DROUGHT_NEED),after:droughtEnd});}
// 日照りの あいだは 雨が ふらない（くもりは ある）
{const _pw=pickWx;pickWx=function(){const w=_pw();return droughtOn()&&w==='rain'?'sun':w;};}
// 古い セーブ（qv 3）：目標の 並びに「日照り」が 入ったので、id で 読みかえる（すでに 先へ 進んで いる セーブは 日照りを とばす）
{const QV3=['plant','scout','expand','radish','feast','r0','exped','ruins','ruinsAll','guard','seeds5','vault','ura1','ura2','ura3'];
  const _mq=migrateQuests;migrateQuests=function(){const v0=G&&G.qv;_mq();if(!G||G.qi==null)return;
    if(v0===3){const id=QV3[G.qi];if(id){const ni=QUESTS.findIndex(q=>q.id===id);if(ni>=0)G.qi=ni;}} // それより 古い セーブは、ura.js が もう id で 読みかえて いる
    if((G.qv||0)<4)G.qv=4;};}

// かごの「わける」（日照りの あいだ）：わけた kcal は 村の みんなの 経験値に なる（家で 食べるのと 同じ）
function giveSheet(l){if(!l)return;const c=l.c;let n=l.n;
  const m=modal('<h2>🤝 村に わける：'+CROPS[c].name+'（'+l.r+'）</h2><div class="qs"><canvas width="20" height="20" class="qic"></canvas><div><small>日照りで 草が ない。村の みんなの 食べものに なる</small></div></div>'+
    '<div class="qrow"><button data-m>−</button><input type="range" min="1" max="'+l.n+'" value="'+n+'" data-r><button data-p>＋</button></div><div class="qn"></div><div class="qv"></div>'+
    '<div class="row"><button data-n>やめる</button><button data-y class="go">わける</button></div>');
  iconCanvas(m.q('.qic'),c);
  const up=()=>{m.q('[data-r]').value=n;m.q('.qn').textContent=n+' / '+l.n+unitOf(c);const k=kcalOf(c,n),g=(G.drought&&G.drought.given)||0;
    m.q('.qv').innerHTML='<span class="ex">+'+k+' kcal</span><br><small>村の 食べもの '+Math.min(DROUGHT_NEED,g+k)+' / '+DROUGHT_NEED+' kcal</small>';};
  m.q('[data-r]').oninput=e=>{n=+e.target.value;up();};m.q('[data-m]').onclick=()=>{n=Math.max(1,n-1);up();};m.q('[data-p]').onclick=()=>{n=Math.min(l.n,n+1);up();};
  m.q('[data-n]').onclick=()=>{m.close();basketMenu(true);};
  m.q('[data-y]').onclick=()=>{const k=kcalOf(c,n);G.drought.given=(G.drought.given||0)+k;const ups=feedAll(k);if(ups.length)setTimeout(()=>levelUp(ups),400);
    say(CROPS[c].name+'を '+n+unitOf(c)+' 村に わけた。+'+k+' kcal');se3('eat');l.n-=n;if(l.n<=0)G.lots.splice(G.lots.indexOf(l),1);save();refresh();m.close();
    if(G.drought.given<DROUGHT_NEED)basketMenu(true);};
  up();}
{const _bm=basketMenu;basketMenu=function(keep){_bm(keep);if(!droughtOn())return;const all=document.querySelectorAll('.modalbg'),bg=all[all.length-1];if(!bg)return;
  const g=(G.drought&&G.drought.given)||0;const mk=bg.querySelector('.mk');
  if(mk)mk.insertAdjacentHTML('beforebegin','<p class="png" style="font-size:13px;margin:4px 0">🤝 日照りの 村に わける：'+Math.min(g,DROUGHT_NEED)+' / '+DROUGHT_NEED+' kcal</p>');
  bg.querySelectorAll('[data-eat]').forEach(b=>{const ix=+b.dataset.eat,gb=document.createElement('button');gb.textContent='🤝 わける';gb.className='go';
    gb.onclick=()=>{const md=bg.querySelector('.modal');BK_SCROLL=md?md.scrollTop:0;bg.remove();giveSheet(G.lots[ix]);};b.parentNode.appendChild(gb);});};}

// ---- 2 記録を 少しずつ：遺跡の ボスを 止めて 畑に もどる たびに、短い 記録を 見せる ----
// 生きのびる ため → 次の だれかに たくす ため、と 変わって いく。滅びの 理由や、作った 人たちの その後は 書かない
const REC_RUINS=['r0','s0','r1','w1','r2','k0','t0'];
const RECS=[
  {ic:'door',ln:2,t:'『ここへ 来た だれかへ。\nとびらの 上に、目じるしを うえた』',r:[['hero','目じるし……？\nとびらの 上には、あの 毒草しか なかった。']]},
  {ic:'jar',ln:2,t:'『外で くらせない ときが あった。\nわたしたちは、地下に 種を しまった』'},
  {ic:'sprout',ln:2,t:'『地下の 小さな 畑で、\n芋と 豆を 育てて くらした』',r:[['mogu','地下でも、畑を して いたんだね。']]},
  {ic:'seed',ln:2,t:'『子どもたちに、種の とり方を 教えた。\nわすれない ように、ここに 書く』'},
  {ic:'hand',ln:2,t:'『種は、ここに のこして いく。\nまけば、また 芽を 出す』'},
  {ic:'sprout',ln:2,t:'『この 先に 来る だれかへ。\nどうか、種を まいて ほしい』',r:[['donta','だれかって……\nぼくらの ことかな。']]},
  {ic:'map',ln:2,t:'『いちばん 大きな レガシーは、\nまん中の 保存庫に のこした』',r:[['hero','地図の まん中の 大きな 印だ。']]},
];
function recScene(n){const R=RECS[n];if(!R)return Promise.resolve();const C=[];
  const S=[{p:'rec',ic:R.ic,ln:R.ln,seed:n,who:'',t:'かべに 字が きざまれている。',re:1},{p:'rec',ic:R.ic,ln:R.ln,seed:n,who:'',t:R.t}];
  for(const [k,t] of R.r||[]){const nm=k==='hero'?G.hero.name:vName(k);if(nm)S.push({p:'rec',ic:R.ic,ln:R.ln,seed:n,who:nm,t});}
  return scene3(S,{end:'畑へ もどる'});}
// 畑に いる とき、まだ 見て いない 記録が あれば 見せる（ボスを 止めた 数の 順。遠征の 話を 聞いた あと）
{const _qc=questCheck;questCheck=function(){
  if(G&&G.intro&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.querySelector('.getc,.obb,.modalbg')&&!qBusy&&!(typeof repBusy!=='undefined'&&repBusy)&&!(G.reports||[]).some(r=>!r.read&&r.end==='boss')){
    const done=REC_RUINS.filter(k=>G.ruins&&G.ruins[k]).length,seen=G.recN||0;
    if(seen<done&&seen<RECS.length){G.recN=seen+1;save();qBusy=true;recScene(seen).then(()=>{qBusy=false;refresh();questCheck();});return;}
    if(festDue()){G.flags['fest_'+yearOf()]=1;save();qBusy=true;festScene().then(()=>{qBusy=false;refresh();questCheck();});return;}}
  return _qc();};}
// 古い セーブ：すでに 止めた ボスの ぶんは 見た ことに する（いっぺんに 何回も 出ない ように）
{const _m=migrateQuests;migrateQuests=function(){_m();if(G&&G.recN==null)G.recN=REC_RUINS.filter(k=>G.ruins&&G.ruins[k]).length;};}

// ---- 3・6 決戦前夜（保存庫の 前）と 村の 応援 ----
function eveScene(){const H=G.hero.name,C=[{k:'hero',x:40},{k:'donta',x:76},{k:'mogu',x:112},{k:'obaba',x:148}].concat(vilOf('gabu')?[{k:'gabu',x:186}]:[]);
  const F=topCrops(7);G.flags.cheerV=1;save();
  const S=[
    {p:'night',food:F,c:C,who:'',t:'保存庫へ 行く 前の 晩。\n村の みんなが 集まった。'},
    {p:'night',food:F,c:C,who:vName('donta'),t:'はじめて 地下室へ 行った とき、\nぼく ひとりで 行こうと したよね。'},
    {p:'night',food:F,c:C,who:vName('mogu'),t:'うん。わたしが 止めた。'},
    {p:'night',food:F,c:C,who:vName('donta'),t:'こんどは ひとりじゃない。\nみんなで 行こう。'}];
  if(vilOf('gabu'))S.push({p:'night',food:F,c:C,who:vName('gabu'),t:'畑は おれたちが 見とく。\n水やりも まかせとけ。'});
  S.push({p:'night',food:F,c:C,who:'オババ',t:'しっかり 食べて いきな。\n村の みんなが 待って いるからね。'});
  return scene3(S,{end:'畑へ'}).then(()=>getCard({kind:'info',title:'村の 応援',name:'1度だけ 起き上がれる',sub:'保存庫の ボス戦で、たおれた 仲間が 村の みんなの 声で 1度だけ 起き上がる'}));}
{const V=QUESTS.find(q=>q.id==='vault');V.start=()=>eveScene();}
// 4 裏の さいご：種を わけた 3つの 村が、作物を とどけに 来る
function helpScene(){const H=G.hero.name,C=[{k:'hero',x:40},{k:'',look:'war',n:'かわいた 丘の 村の ウォンバット',x:92},{k:'',look:'sin',n:'雪山の 村の ウォンバット',x:136},{k:'',look:'poi',n:'川ぞいの 村の ウォンバット',x:180}];
  G.flags.cheerU=1;save();
  return scene3([
    {p:'fest',food:['pumpkin','pea','tomato','corn','radish','potato'],c:C,who:'',t:'研究所へ 行く 前の 日。\n遠くの 村から、みんなが やって きた。'},
    {p:'fest',food:['pumpkin','pea','tomato','corn','radish','potato'],c:C,who:'かわいた 丘の 村の ウォンバット',t:'わたしたちの 畑で とれた カボチャだよ。\n持って いって。'},
    {p:'fest',food:['pumpkin','pea','tomato','corn','radish','potato'],c:C,who:'雪山の 村の ウォンバット',t:'こんどは、わたしたちが\nあなたたちを ささえる 番。'},
    {p:'fest',food:['pumpkin','pea','tomato','corn','radish','potato'],c:C,who:'川ぞいの 村の ウォンバット',t:'3つの 村の みんなが、\nいっしょに 待ってるよ。'},
    {p:'fest',food:['pumpkin','pea','tomato','corn','radish','potato'],c:C,who:H,t:'ありがとう。\nかならず 帰って くるよ。'},
  ],{end:'畑へ'}).then(()=>getCard({kind:'info',title:'3つの 村の 応援',name:'1度だけ 起き上がれる',sub:'研究所の 守り神との 戦いで、たおれた 仲間が 1度だけ 起き上がる'}));}
{const U=QUESTS.find(q=>q.id==='ura3');if(U){U.start=()=>helpScene();
  // 9 機械が 守って いた 理由：守り神は 種を うけとる 者を 待って いた（滅びの 理由には ふれない）
  U.after=()=>scene3([
    {p:'lab',c:[{k:'hero',x:50},{k:'donta',x:84}],who:'',t:'守り神の 目の 光が、ゆっくり 弱く なった。'},
    {p:'lab',c:[{k:'hero',x:50},{k:'donta',x:84}],who:'研究所の 守り神',t:'「……タネ ヲ ウケトル モノ ガ キタ。」'},
    {p:'lab',off:1,light:1,c:[{k:'hero',x:50},{k:'donta',x:84}],who:'研究所の 守り神',t:'「ニンム ヲ、オエル。」',re:1},
    {p:'lab',off:1,light:1,c:[{k:'hero',x:50,eye:'happy'},{k:'donta',x:84}],who:vName('donta'),t:'ずっと、種を 守って いたんだね。\nだれかが 来るまで。'},
  ],{end:'つぎへ'}).then(()=>uraEnding());}}
SPEAKER_SPR['研究所の 守り神']=()=>robotSprite((RUINS.u4&&RUINS.u4.boss&&RUINS.u4.boss.kind)||'keeper');
// 応援：その ボス戦の あいだ、たおれた 仲間は 1度だけ 起き上がる（v2 の「ふっかつの いのり」と 同じ しくみを つかう）
{const _mb=makeBoss;makeBoss=function(id,ex){const e=_mb(id,ex);if((id==='v0'&&G.flags.cheerV)||(id==='u4'&&G.flags.cheerU))e.cheer=id;return e;};}
{const _nb=newBattle;newBattle=function(g,en){const B=_nb(g,en);const ch=(en||[]).find(e=>e.cheer);if(ch){B.cheer=ch.cheer;B.cheerJ={};(B.party||[]).forEach((m,j)=>{B.marks[j]=1;B.cheerJ[j]=1;});}return B;};}
{const _bt=battleTurn;battleTurn=function(B,cmds,r){const ev=_bt(B,cmds,r);if(B&&B.cheer)for(const e of ev)if(e.t==='revive'&&B.cheerJ&&B.cheerJ[e.i]){delete B.cheerJ[e.i];
  const nm=(B.party[e.i]||{}).name||'';e.text=(B.cheer==='u4'?'3つの 村の みんなの 声が きこえた！':'村の みんなの 声が きこえた！')+' '+nm+'は おきあがった！';}return ev;};}
// 11 決戦の 曲：保存庫と 研究所の ボスは、2の さいごの ボスの 曲
let BOSS_BIG=false;
{const _rb=ruinBattle;ruinBattle=function(en,opt){BOSS_BIG=(en||[]).some(e=>/^robot_(v0|u4)$/.test(e.id||''));return _rb(en,opt).finally(()=>{BOSS_BIG=false;});};}
{const _pm=playMusic;playMusic=function(n){if(n==='boss'&&BOSS_BIG)n='lastboss';return _pm(n);};}

// ---- 10 秋の 収穫祭：毎年 秋の さいごの 日 ----
const yearOf=()=>Math.floor((G.day-1+SEASON_LEN)/(SEASON_LEN*4))+1; // 冬の はじめに ずれこんでも、その 年の 秋の 祭り
const festDue=()=>{const fi=QUESTS.findIndex(q=>q.id==='r0');return ((season()===2&&dayIn()>=SEASON_LEN-1)||(season()===3&&dayIn()<=3))&&(G.qi||0)>=fi&&!G.flags['fest_'+yearOf()]&&!droughtOn();};
function festScene(){const y=yearOf(),h=G.harv||{},prev=G.festPrev||{};
  const kinds=Object.keys(h).filter(k=>CROPS[k]&&h[k].n>(prev[k]||0)),cnt=kinds.reduce((a,k)=>a+h[k].n-(prev[k]||0),0);
  G.festPrev=Object.fromEntries(Object.keys(h).map(k=>[k,h[k].n]));
  const nv=(G.vil||[]).length,gift=2+Math.min(6,kinds.length);G.compost=(G.compost||0)+gift;save();
  const gk=(G.vil||[]).map(v=>v.garden&&v.garden.k).filter(k=>k&&CROPS[k]); // 村人の 家の 畑の 作物も 持ちよる
  const F=kinds.sort((a,b)=>(h[b].n-(prev[b]||0))-(h[a].n-(prev[a]||0))).concat(gk).filter((v,i,a)=>a.indexOf(v)===i).slice(0,8),best=kinds[0];
  const vs=(G.vil||[]).slice(0,5).map((v,j)=>({k:v.id,x:[76,112,148,184,210][j]}));
  const C=[{k:'hero',x:40},{k:'obaba',x:16}].concat(vs);
  const S=[{p:'fest',food:F.length?F:['potato'],c:C,who:'',t:y+'年目の 秋の おわり。\n村の 収穫祭が ひらかれた。'}];
  if(F.length)S.push({p:'fest',food:F,c:C,who:'',t:'ことし とれた 作物は '+kinds.length+'しゅるい、\nあわせて '+cnt+'こ。'});
  if(best&&vs[0])S.push({p:'fest',food:F,c:C,who:vName(vs[0].k),t:'ことしの '+CROPS[best].name+'、\nほんとうに おいしかった！'});
  S.push({p:'fest',food:F.length?F:['potato'],c:C,who:'オババ',t:y===1?'村で 祭りなんて、はじめてだよ。\nらいねんも やろうね。':'ことしも にぎやかだね。\n村の みんなが '+(nv+2)+'匹に なった。'});
  return scene3(S,{end:'畑へ もどる'}).then(()=>getCard({kind:'info',title:'収穫祭の お礼',name:'たい肥 +'+gift,sub:'村の みんなが、落ち葉と 草を あつめて くれた'}));}

// ---- 裏の エンディング：ドラクエ3の オマージュ（2026-12-19 持ち主「裏クリアの エンディング、ドラクエ3の オマージュに したい。そして農耕へ が そして伝説へ の パロディ。メインテーマは 村の BGM」）----
// 3では 主人公が 称号を さずけられ「そして伝説が始まった」。ここでは 称号の かわりに、主人公が わけた 種に 名前が つき、村から 村へ わたって いく
// 借りるのは 流れと 見せ方だけ（曲・せりふ・名前は 使わない）。スタッフロールの 書き方は ほかの 作品（レガシーアドベンチャー）に そろえる
{const _ue=uraEnding;uraEnding=function(){G.uraCleared=G.uraCleared||G.day;save();const H=G.hero.name;
  return uraScene([
    {p:'u1',who:'',t:'かわいた 丘の 村に、水が もどった。\nカボチャの つるが、丘を はって いく。'},
    {p:'u2',g:.35,who:'',t:'雪山の 村では、雪の 下で\nエンドウの なえが 春を 待って いる。'},
    {p:'u3',who:'',t:'川ぞいの 村の 畑に、\n赤い トマトが ならんだ。'},
    {p:'u3',who:'',t:'研究所の いちばん 古い 種も、\n3つの 村の 畑に まかれた。'}],{music:'ending',end:'つぎへ'})
  .then(()=>{try{playMusic('ending');}catch(e){}const F=['pumpkin','pea','tomato','potato','corn','radish'],
    C=[{k:'hero',x:40},{k:'obaba',x:78},{k:'',look:'war',n:'かわいた 丘の 村の ウォンバット',x:118},{k:'',look:'sin',n:'雪山の 村の ウォンバット',x:156},{k:'',look:'poi',n:'川ぞいの 村の ウォンバット',x:194}];
    return scene3([
      {p:'fest',food:F,c:C,who:'',t:'3つの 村の みんなが、\nユーカリ村に あつまった。'},
      {p:'fest',food:F,c:C,who:'オババ',t:'遠くの 村の 野菜だって？\n……ああ、うちの 畑の 味が するよ。'},
      {p:'fest',food:F,c:C,who:'川ぞいの 村の ウォンバット',t:'この 種、どこから 来たのって きかれたら、\nなんて こたえよう？'},
      {p:'fest',food:F,c:C,who:'雪山の 村の ウォンバット',t:'「'+H+'の 種」って よぼうよ。'},
      {p:'fest',food:F,c:C,who:'かわいた 丘の 村の ウォンバット',t:'うん。いちばん さいしょに\n種を わけて くれたからね。'},
      {p:'fest',food:F,c:C,who:H,t:'……てれるなあ。'},
      {p:'night',food:F,c:[{k:'hero',x:112}],who:'',t:'その 種は いつしか「'+H+'の 種」と よばれ、\n村から 村へ わたって いった。'}],{end:'つぎへ'});})
  .then(()=>staffRoll3()).then(()=>finale3());};}
// スタッフロール：村の 曲（この ゲームの メインテーマ）。地図の 上で 畑が 村から 村へ ひろがって いく
function staffRoll3(){return new Promise(res=>{try{ensureAudio();playMusic('town');}catch(e){}
  const rm=G.reduce,H=G.hero.name,crops=Object.keys(G.harv||{}).filter(k=>CROPS[k]&&G.harv[k].n>0).map(k=>CROPS[k].name);
  const vil=(G.vil||[]).map(v=>v.name);
  const L=[['b','ウォンバット☆レガシーRPG 3'],['big','〜 そして 農耕へ 〜'],
    ['h','企画・監修'],['p','naosugi'],['h','シナリオ・プログラム・ドット絵・音楽'],['p','Claude'],
    ['h','登場'],['p',H],['p','オババ'],...vil.map(n=>['p',n]),['p','おじいちゃんたち'],['p','ばんの ロボット'],['p','3つの 村の ウォンバット'],['p','研究所の 守り神'],
    ['h','育てた 作物'],...(crops.length?crops:['ラディッシュ']).map(n=>['p',n]),
    ['h','畑を つづけた 日'],['p',G.day+'日'],
    ['big','遊んでくれて、ありがとうございました。']];
  const el=document.createElement('div');el.id='story';el.className='roll3';
  el.innerHTML='<canvas width="224" height="150"></canvas><div class="rv"><div class="rin">'+L.map(([t,s])=>t==='h'?'<h4>'+s+'</h4>':t==='b'?'<b>'+s+'</b>':'<p class="'+(t==='big'?'big':'')+'">'+s+'</p>').join('')+'</div></div><button class="rskip">とばす ▶</button>';
  document.body.appendChild(el);
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  // 地図：ユーカリ村（まん中）と 3つの 村・研究所。畑が 村から 村へ 道に そって ふえて いく
  const P={home:[112,80],u1:[44,46],u2:[178,34],u3:[66,124],lab:[190,118]},route=['home','u1','u2','u3','lab'];
  const dur=rm?20000:42000,t0=performance.now();let done=false;
  const fin=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.remove();res();},rm?0:600);};
  el.querySelector('.rskip').onclick=()=>{sfx('tap');fin();};
  const inn=el.querySelector('.rin');
  const draw=()=>{if(!el.isConnected)return;const t=Math.min(1,(performance.now()-t0)/dur);
    R(0,0,224,150,'#c8b888');for(let k=0;k<80;k++)R((k*53)%224,(k*29)%150,2,1,'#b8a878');
    R(0,0,224,14,'#8ab8d8');R(150,0,74,22,'#e8eef4');// 雪山
    x.fillStyle='#5aa8d8';for(let X=0;X<224;X++)R(X,108+Math.round(Math.sin(X*.05)*4),1,3,'#5aa8d8'); // 川
    // 道
    for(let j=1;j<route.length;j++){const [a,b]=P[route[0]],[c,d]=P[route[j]];for(let s=0;s<1;s+=.02)R(a+(c-a)*s,b+(d-b)*s,1,1,'#8a7050');}
    // 畑：時間とともに 村から 村へ
    for(let j=0;j<route.length;j++){const on=Math.max(0,Math.min(1,(t*1.25-j*.18)*2.2));if(on<=0)continue;const [cx,cy]=P[route[j]],n=Math.floor(on*9);
      for(let k=0;k<n;k++){const a=k*2.4,r=6+k*1.6;const px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r*.7;R(px-3,py-2,6,4,'#6a4a2a');R(px-2,py-3,4,2,k%3===0?'#e8c040':'#5ab83a');}}
    // 村
    for(const k of route){const [cx,cy]=P[k];if(k==='lab'){R(cx-6,cy-8,12,10,'#7a8090');R(cx-2,cy-12,4,4,'#9aa0b0');}else{R(cx-5,cy-6,10,6,'#a86a3a');R(cx-6,cy-8,12,3,'#7a3a2a');}}
    // 種を はこぶ ウォンバット
    if(!rm){const seg=Math.floor(t*4)%4+1,u=(t*4)%1,[a,b]=P.home,[c,d]=P[route[seg]];const sp=wombatSprite(['war','sin','poi','kar'][seg-1],'side',{bob:Math.floor(performance.now()/180)%2});
      x.drawImage(sp,Math.round(a+(c-a)*u-sp.width/4),Math.round(b+(d-b)*u-sp.height/2),Math.round(sp.width/2),Math.round(sp.height/2));}
    inn.style.transform='translateY('+(100-t*(100+inn.offsetHeight/inn.parentNode.offsetHeight*100))+'%)';
    if(t>=1){fin();return;}requestAnimationFrame(draw);};
  requestAnimationFrame(draw);});}
// さいご：「そして 農耕が はじまった」→ ロゴ
function finale3(){return new Promise(res=>{const el=document.createElement('div');el.id='story';el.className='chband fin3';
  el.innerHTML='<div class="cb"><b class="f1">そして 農耕が はじまった</b><canvas class="f2"></canvas><button class="go f3" style="opacity:0">畑を つづける</button></div>';
  document.body.appendChild(el);try{sfx('fanfare');}catch(e){}
  const lg=makeLogo(),c=el.querySelector('canvas');c.width=lg.width;c.height=lg.height;c.getContext('2d').drawImage(lg,0,0);
  const b=el.querySelector('button');setTimeout(()=>{el.classList.add('s2');},G.reduce?300:2600);setTimeout(()=>{b.style.opacity=1;},G.reduce?600:4200);
  b.onclick=()=>{sfx('tap');el.remove();try{playMusic('farm');}catch(e){}refresh();res();};});}
