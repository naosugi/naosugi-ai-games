// ---- 戦闘画面：2（ウォンバット☆レガシーRPG 2）の 戦闘画面（ui.js）を 移して、この作品に 合わせた もの ----
// 計算は 2の core.js の battleTurn。画面・入力・演出は ここ。
// BT.fight({party,inv,enemies,ruin,boss,replay,seed,title}) → Promise<'win'|'fled'|'run'|'lose'>
const BT=(()=>{
  const SW=192,SH=144,MSG_KEY='wombatlegacy3_msgspeed';
  const EL_ICON={fire:'🔥',ice:'❄',thunder:'⚡',light:'✨'};
  const ITEM_DESC={herb:'HPを 30 回復',herb2:'HPを 90 回復',herb3:'HPを 300 回復',antidote:'どくを なおす',water:'MPを 20 回復',water2:'MPを 80 回復',leaf:'たおれた 仲間を おこす'};
  const MSG_SPEEDS=[{n:'ゆっくり',f:2.6},{n:'ふつう',f:1.8},{n:'はやい',f:1},{n:'タップ',f:0}];
  let msgSpd=1;try{const v=localStorage.getItem(MSG_KEY);if(v!==null&&MSG_SPEEDS[+v])msgSpd=+v;}catch(e){}
  let el=null,cv=null,ctx=null,C=null,B=null,BA=null,disp=null,now=0,shakeT=-1e9,flashT=-1e9,fadeT=-1e9,R=Math.random,raf=0;
  let typeTimer=null,typeDone=null,typeWaiters=[],lastLineLen=0,advance=null,skipFn=null,partyPick=null,enemyMark=null,speedMul=1;
  const $b=id=>el.querySelector('#'+id);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const SNDMAP={tap:'tap',enc:'dig',hit:'pick',phit:'dig',die:'stamp',heal:'harvest',magic:'poll',win:'fanfare',lose:'night'};
  const snd=k=>{try{sfx(SNDMAP[k]||k);}catch(e){}};

  // ---------- 画面を つくる ----------
  function open(title){
    close();el=document.createElement('div');el.id='bt';
    el.innerHTML='<div id="btTop"><span id="btWhere"></span><button id="btSpd"></button></div><div id="btScreen"><canvas id="btCv" width="'+SW+'" height="'+SH+'"></canvas><div id="btFx"></div></div>'+
      '<div id="btMsg" class="win"></div><div id="btParty"></div><div id="btCmd"></div>';
    document.getElementById('app').appendChild(el);
    cv=$b('btCv');ctx=cv.getContext('2d');$b('btWhere').textContent=title||'';
    const spd=$b('btSpd');const showSpd=()=>{spd.textContent='💬'+MSG_SPEEDS[msgSpd].n;};showSpd();
    spd.onclick=e=>{e.stopPropagation();msgSpd=(msgSpd+1)%MSG_SPEEDS.length;try{localStorage.setItem(MSG_KEY,String(msgSpd));}catch(_){}showSpd();snd('tap');};
    $b('btMsg').onclick=()=>{if(advance)advance();else if(typeDone)typeDone();else if(skipFn)skipFn();};
    cv.addEventListener('click',e=>{
      if(enemyMark&&BA&&BA.pickE){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*SW,y=(e.clientY-r.top)/r.height*SH;
        for(const i of enemyMark.list){const p=BA.pos[i];if(p&&x>=p.x-2&&x<=p.x+p.w+2&&y>=p.y-10&&y<=p.y+p.h+6){snd('tap');BA.pickE(i);return;}}return;}
      if(advance)advance();else if(typeDone)typeDone();else if(skipFn)skipFn();});
    $b('btParty').addEventListener('click',e=>{const c=e.target.closest('.pc');if(!c||!partyPick)return;const i=+c.dataset.i;if(partyPick.ok(i)){snd('tap');const cb=partyPick.cb;partyPick=null;cb(i);}});
    const loop=t=>{if(!el)return;frame(t);raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);
  }
  function close(){if(el){el.remove();el=null;}cancelAnimationFrame(raf);clearInterval(typeTimer);typeTimer=null;typeDone=null;advance=null;skipFn=null;partyPick=null;enemyMark=null;}

  // ---------- 文と ボタン ----------
  function setMsg(t,more,from){const m=$b('btMsg');clearInterval(typeTimer);typeTimer=null;typeDone=null;{const w=typeWaiters;typeWaiters=[];w.forEach(f=>f());}
    if(from==null){m.textContent=t;m.classList.toggle('more',!!more);m.scrollTop=0;return;}
    const ch=[...t];let i=Math.min(from,ch.length);m.classList.remove('more');m.textContent=ch.slice(0,i).join('');
    typeDone=()=>{clearInterval(typeTimer);typeTimer=null;typeDone=null;m.textContent=t;m.classList.toggle('more',!!more);const w=typeWaiters;typeWaiters=[];w.forEach(f=>f());};
    const bottom=from>0;if(!bottom)m.scrollTop=0;
    typeTimer=setInterval(()=>{i+=2*speedMul;m.textContent=ch.slice(0,i).join('');if(bottom)m.scrollTop=m.scrollHeight;if(i>=ch.length&&typeDone)typeDone();},18);}
  function setCmds(list){
    const c=$b('btCmd');c.innerHTML='';let n=0;
    for(const it of list){const b=document.createElement('button');b.innerHTML=esc(it.label)+(it.sub?'<small>'+esc(it.sub)+'</small>':'');
      if(it.cls)b.className=it.cls;if(it.dis)b.disabled=true;b.style.animationDelay=Math.min(n++,10)*22+'ms';
      b.onclick=()=>{if(b.disabled)return;snd('tap');it.fn();};if(it.hover){b.addEventListener('pointerenter',()=>it.hover(true));b.addEventListener('pointerleave',()=>it.hover(false));}c.appendChild(b);}
    c.scrollTop=0;}
  function talk(text){return new Promise(res=>{setMsg(text,true,0);const go=()=>{if(typeDone){typeDone();return;}advance=null;res();};advance=go;setCmds([{label:'▶ つぎへ',fn:go,cls:'wide hi'}]);});}
  async function talks(a){for(const t of a)await talk(t);}
  function ask(text,opts){advance=null;return new Promise(res=>{setMsg(text);setCmds(opts.map((o,i)=>{o=typeof o==='string'?{label:o}:o;return {label:o.label,sub:o.sub,dis:o.dis,cls:o.cls||'wide',fn:()=>res(i)};}));});}
  // 文が 出きってから 待つ。長い 文は そのぶん 長く
  function bwait(ms){const f=MSG_SPEEDS[msgSpd].f/speedMul;const manual=f===0&&ms>=400&&!BA.replay;
    const extra=ms>=400?Math.max(0,lastLineLen-12)*30:0;
    return new Promise(res=>{let t=null,fin=false;const done=()=>{if(fin)return;fin=true;clearTimeout(t);skipFn=null;if(el)$b('btMsg').classList.remove('more');res();};
      const start=()=>{if(fin)return;if(manual){$b('btMsg').classList.add('more');return;}t=setTimeout(done,Math.round((ms+extra)*(f||1)));};
      skipFn=done;if(typeTimer)typeWaiters.push(start);else start();});}
  function banner(main,sub,col,dur){const fx=$b('btFx');const d=document.createElement('div');d.className='bn';d.style.setProperty('--c',col||'#ffd36b');d.style.animationDuration=(dur||1900)+'ms';
    d.innerHTML='<b>'+esc(main)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'');fx.innerHTML='';fx.appendChild(d);setTimeout(()=>{if(d.parentNode)d.remove();},(dur||1900)+50);}

  // ---------- 仲間の カード ----------
  function statusTags(m,i,hp){
    const st=[];if(hp<=0)return st;
    const poi=disp&&disp[i]&&disp[i].poison!=null?disp[i].poison:m.poison;if(poi)st.push('<i class="s-poi">どく</i>');
    const b=m.bst||{};
    const V=BA&&BA.vs,vm=V?V.m[i]:{sleep:b.sleep,stun:b.stun,silence:b.silence,rage:b.rage,kiai:m.kiai,kamae:B&&B.kamae?B.kamae[i]:0};
    if(vm){if(vm.sleep>0)st.push('<i class="s-bad">ねむり</i>');if(vm.stun>0)st.push('<i class="s-bad">まひ</i>');if(vm.silence>0)st.push('<i class="s-bad">ふういん</i>');
      if(vm.kiai>0)st.push('<i class="s-tmp">きあい'+vm.kiai+'</i>');if(vm.kamae>0)st.push('<i class="s-buf">かまえ'+vm.kamae+'</i>');}
    if(B){const bf=V?V.bf:Object.fromEntries(Object.keys(B.buff).map(k=>[k,B.buff[k].turns||0])),pd=V?V.pd:B.pdebuff,mk=V?V.mk:B.marks;
      for(const [k,n] of [['atk','攻↑'],['def','防↑'],['spd','速↑'],['eva','避↑']])if(bf[k]>0)st.push('<i class="s-buf">'+n+bf[k]+'</i>');
      if(pd.atk>0)st.push('<i class="s-bad">攻↓'+pd.atk+'</i>');if(pd.def>0)st.push('<i class="s-bad">防↓'+pd.def+'</i>');
      if(mk[i])st.push('<i class="s-buf">いのり</i>');if(vm&&vm.rage>0)st.push('<i class="s-tmp">いかり</i>');}
    const ts=BA&&BA.tstat&&BA.tstat[i];if(ts)st.push('<i class="s-tmp">'+ts+'</i>');
    return st;}
  const subOf=m=>m.hero?'主人公':m.trait&&TRAITS[m.trait]?TRAITS[m.trait].n:'';
  function renderParty(act,hurt){
    if(!el)return;
    $b('btParty').innerHTML=C.party.map((m,i)=>{const d=derived(m),hp=disp?disp[i].hp:m.hp,mp=disp?disp[i].mp:m.mp,hr=hp/d.maxhp;
      const sel=partyPick?(partyPick.ok(i)?'sel':'nosel'):'';
      return '<div data-i="'+i+'" class="pc '+(hp<=0?'dead':hr<.3?'low':'')+' '+(act===i?'act':'')+' '+(hurt===i?'hurt':'')+' '+sel+'"><div class="nm"><b>'+esc(m.name)+'</b><span class="cl">Lv'+m.lv+'</span></div>'+
        '<div class="jb">'+esc(subOf(m))+'</div>'+
        '<div class="lbl"><span>HP</span><span>'+(hp<=0?'たおれた':hp+'/'+d.maxhp)+'</span></div><div class="bar"><i style="width:'+(100*Math.max(0,hr))+'%;background:'+(hr<.3?'var(--bad)':hr<.6?'#e8d05a':'var(--hp)')+'"></i></div>'+
        '<div class="lbl"><span>MP</span><span>'+mp+'/'+d.maxmp+'</span></div><div class="bar"><i style="width:'+(d.maxmp?100*mp/d.maxmp:0)+'%;background:var(--mp)"></i></div><div class="st">'+statusTags(m,i,hp).join('')+'</div></div>';}).join('');}

  // ---------- 描画 ----------
  function grad(y0,y1,c0,c1){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(0,y0,SW,y1-y0);}
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function drawSpr(c,x,y,flip,alpha){x=Math.round(x);y=Math.round(y);if(alpha!=null)ctx.globalAlpha=alpha;if(flip){ctx.save();ctx.translate(x+c.width,y);ctx.scale(-1,1);ctx.drawImage(c,0,0);ctx.restore();}else ctx.drawImage(c,x,y);ctx.globalAlpha=1;}
  const sprOf=e=>e.robot?robotSprite(e.robot):enemySprite(e.look);
  // 主人公は かざりなし（畑と 同じ 絵）、村人は 2の 職業の かざりで 見分ける
  function memberSpr(m,pose){if(m.look)return wombatSprite(m.look,'side',pose);return cached('hero|'+JSON.stringify(pose),()=>{const r=renderWombat(pose||{});const pad={W:r.W,H:r.H+8,ax:r.ax,img:new Array(8*r.W).fill(0).concat(r.img)};return toCanvas(pad);});}
  function layoutEnemies(){
    const live=B.enemies.map((e,i)=>i).filter(i=>B.enemies[i].hp>0||!BA.pos||!BA.pos[i]);
    const sprs=live.map(i=>sprOf(B.enemies[i])),n=sprs.length,sum=sprs.reduce((s,c)=>s+c.width,0),area=132;
    const sc=sum>area*1.25?area*1.25/sum:(n===1&&B.enemies[live[0]].robot?1.4:1);
    const gap=n>1?Math.min(6,(area-sum*sc)/(n-1)):0;let x=4+Math.max(0,(area-(sum*sc+gap*(n-1)))/2);
    BA.sc=sc;const pos=BA.pos||[];live.forEach((i,k)=>{const c=sprs[k],w=c.width*sc,h=c.height*sc;pos[i]={x,y:(n>2&&k%2===1?100:110)-h,w,h};x+=w+gap;});BA.pos=pos;}
  function partyPos(i){const n=C.party.length;return {x:132+i*4,y:(n<3?26:4)+i*44-(n===1?0:0)};}
  function enemyCenter(i){const p=BA.pos[i];return p?[p.x+p.w/2,p.y+p.h/3]:[60,60];}
  function partyCenter(i){const p=partyPos(i);return [p.x+20,p.y+16];}
  function pop(xy,n,col,big){BA.pops.push({x:xy[0],y:xy[1],n:String(n),col,t0:now,big});}
  function scatter(i){const e=B.enemies[i],p=BA.pos[i];if(!p)return;const c=sprOf(e),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,px=[];
    for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const k=(y*c.width+x)*4;if(d[k+3]>0)px.push([x*BA.sc,y*BA.sc,'rgb('+d[k]+','+d[k+1]+','+d[k+2]+')']);}
    const n=Math.min(90,px.length),step=px.length/Math.max(1,n);
    for(let k=0;k<n;k++){const [x,y,col]=px[Math.floor(k*step)];BA.fx.push({k:'p',t0:now,x:p.x+x,y:p.y+y,vx:(x-p.w/2)*1.6+(Math.random()-.5)*24,vy:-25-Math.random()*35,g:90,col,life:600+Math.random()*350,sz:2});}}
  function partySparkle(i,col){const [x,y]=partyCenter(i);for(let k=0;k<16;k++){const a=Math.random()*Math.PI*2,sp=14+Math.random()*26;BA.fx.push({k:'p',t0:now,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-14,g:40,col:col||(Math.random()<.5?'#fff6b0':'#7cf0ff'),life:700+Math.random()*400,sz:Math.random()<.4?2:1});}}
  function spawnFx(kind,pts){const r=Math.random;
    for(const [x,y] of pts){const add=o=>BA.fx.push(Object.assign({t0:now,x,y},o));
      if(kind==='slash')add({k:'slash',life:220});
      else if(kind==='fire')for(let k=0;k<14;k++)add({k:'p',life:600,vx:(r()-.5)*20,vy:-20-r()*30,col:r()<.5?'#ff9a2a':'#ffdd55',dx:(r()-.5)*16,dy:(r()-.3)*14});
      else if(kind==='ice')for(let k=0;k<10;k++)add({k:'p',life:600,vx:(r()-.5)*8,vy:30+r()*20,col:r()<.5?'#9ae8ff':'#ffffff',dx:(r()-.5)*18,dy:-18-r()*8,sz:2});
      else if(kind==='thunder'){add({k:'bolt',life:300});flashT=now;}
      else if(kind==='light')for(let k=0;k<12;k++){const a=k/12*Math.PI*2;add({k:'p',life:600,vx:Math.cos(a)*24,vy:Math.sin(a)*24,col:'#fff6b0',dx:0,dy:0});}
      else if(kind==='boom'){add({k:'ring',life:450,col:'#ffb040'});shakeT=now;}
      else if(kind==='heal')for(let k=0;k<10;k++)add({k:'p',life:700,vx:(r()-.5)*6,vy:-14-r()*10,col:r()<.5?'#8aff9a':'#e8ffe8',dx:(r()-.5)*20,dy:r()*12});
      else if(kind==='buff')add({k:'ring',life:500,col:'#7ac8ff'});
      else if(kind==='bad')add({k:'ring',life:500,col:'#c060ff'});
      else if(kind==='sleep')for(let k=0;k<3;k++)add({k:'z',life:900,dx:(k-1)*6,dy:-k*4});}}
  // 遺跡の 背景：コンクリートの 通路と、ひびから はえた 草
  function drawBack(){
    const Rr=RUINS[B.ruin]||{col:['#3a3a44','#6a6a78','#9a9aa8']},c=Rr.col,t=now/1000;
    grad(0,96,'#0e0c14',c[0]);
    ctx.fillStyle=c[0];ctx.beginPath();ctx.moveTo(56,30);ctx.lineTo(136,30);ctx.lineTo(SW,96);ctx.lineTo(0,96);ctx.fill();
    rect(78,34,36,30,'#14141a');rect(80,36,32,2,c[2]);for(let k=0;k<5;k++)rect(0,40+k*11,SW,1,'rgba(0,0,0,.25)');
    rect(0,96,SW,48,c[1]);for(let k=0;k<6;k++)rect(0,96+k*k*1.4,SW,1,'rgba(0,0,0,.22)');
    for(let i=0;i<10;i++){const x=(i*37)%SW,y=86+(i*7)%10;rect(x,y,2,6+(i%3)*2,i%2?'#4f8a3a':'#6aa84a');}
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(66,112,64,10,0,0,7);ctx.fill();
    for(let i=0;i<8;i++){const x=((hash(i,2)*SW+Math.sin(t*.8+i)*4)%SW+SW)%SW,y=((hash(i,8)*SH-t*(3+hash(i,4)*4))%SH+SH)%SH;rect(x,y,1,1,'rgba(255,240,200,'+(.25+.3*Math.abs(Math.sin(t*1.7+i)))+')');}
    if(!G.reduce&&((t*2|0)%9===0))rect(0,0,SW,SH,'rgba(255,250,200,.06)');
  }
  function bossPlate(){
    if(!B.boss)return;const i=B.enemies.findIndex(e=>e.boss);if(i<0)return;const e=B.enemies[i],a=BA.e[i];
    const r=Math.max(0,((a&&a.show!=null)?a.show:e.hp)/e.max);
    rect(3,3,118,12,'rgba(0,0,0,.62)');ctx.font='bold 7px sans-serif';ctx.fillStyle='#ff8a6a';ctx.fillText((e.robot?'ロボット ':'ぬし ')+e.name.replace(/ [A-E]$/,''),6,10);
    rect(6,12,112,2,'#3a2a2a');rect(6,12,Math.round(112*r),2,r<.3?'#ff5a5a':r<.6?'#e8d05a':'#78e070');}
  function drawBattle(){
    drawBack();
    let sx=0,sy=0;if(now-shakeT<260){sx=(Math.random()-.5)*4;sy=(Math.random()-.5)*3;}
    ctx.save();ctx.translate(Math.round(sx),Math.round(sy));
    B.enemies.forEach((e,i)=>{const a=BA.e[i],p=BA.pos[i];if(!a||!p)return;
      let alpha=1;if(a.dead){alpha=Math.max(0,1-(now-a.dead)/450);if(alpha<=0)return;}
      const spr=sprOf(e);const bob=e.robot?0:Math.round(Math.sin(now/400+i)*1);const ent=Math.min(1,(now-BA.enter)/420),lunge=(now-a.lunge<220?6:0)-Math.round((1-ent)*(1-ent)*130);
      const sh=now-a.flash<300&&Math.floor((now-a.flash)/60)%2===0;
      const img=sh?cached('sil|'+(e.robot||JSON.stringify(e.look)),()=>silhouette(spr,'#ffffff')):spr;
      ctx.globalAlpha=alpha;ctx.drawImage(img,Math.round(p.x+lunge),Math.round(p.y+bob),p.w,p.h);ctx.globalAlpha=1;
      if(!a.dead){
        ctx.font='bold 8px monospace';
        if(e.st&&e.st.sleep>0){ctx.fillStyle='#cde';ctx.fillText('z',p.x+p.w-6,p.y+4+Math.sin(now/300)*2);}
        if(e.charged){ctx.fillStyle=Math.floor(now/150)%2?'#ff5a5a':'#ffd36b';ctx.fillText('!',p.x+p.w/2,p.y-2);}
        if(a.show==null)a.show=a.hp;if(a.trail==null)a.trail=a.hp;
        a.show+=(a.hp-a.show)*.25;if(Math.abs(a.hp-a.show)<.5)a.show=a.hp;
        if(now-a.flash>350){a.trail+=(a.show-a.trail)*.12;if(a.trail-a.show<.5)a.trail=a.show;}if(a.trail<a.show)a.trail=a.show;
        const w=Math.round(Math.max(20,Math.min(34,p.w*.6))),bx=Math.round(p.x+lunge+p.w/2-w/2),by=Math.round(Math.min(139,p.y+p.h+3)),r=Math.max(0,a.show/e.max),tr=Math.max(0,Math.min(1,a.trail/e.max));
        rect(bx-1,by-1,w+2,5,'#000');rect(bx,by,w,3,'#3a2a2a');rect(bx,by,Math.round(w*tr),3,'#ffffff');
        rect(bx,by,Math.round(w*r),3,r<.3?'#ff5a5a':r<.6?'#e8d05a':'#78e070');rect(bx,by,Math.round(w*r),1,'rgba(255,255,255,.35)');}});
    bossPlate();
    if(enemyMark){const blink=Math.floor(now/280)%2===0;ctx.font='bold 8px sans-serif';ctx.textAlign='center';
      for(const i of enemyMark.list){const p=BA.pos[i],e=B.enemies[i];if(!p||e.hp<=0)continue;const foc=enemyMark.focus===i;
        if(blink||foc){const cx=Math.round(p.x+p.w/2),cy=p.y-3+(foc?0:Math.round(Math.sin(now/150)));ctx.fillStyle=foc?'#ffffff':'#ffd36b';ctx.beginPath();ctx.moveTo(cx-4,cy-6);ctx.lineTo(cx+4,cy-6);ctx.lineTo(cx,cy);ctx.fill();}
        const lt=/ ([A-E])$/.exec(e.name);if(lt){const ly=Math.min(141,p.y+p.h+11);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(lt[1],p.x+p.w/2,ly);ctx.fillStyle='#fff';ctx.fillText(lt[1],p.x+p.w/2,ly);}}
      ctx.textAlign='left';}
    C.party.forEach((m,i)=>{const a=BA.p[i],p=partyPos(i),dh=(disp?disp[i].hp:m.hp)<=0;
      const ent=Math.min(1,(now-BA.enter)/420);let pose;const sl=m.bst&&(m.bst.sleep>0||m.bst.stun>0);
      if(dh)pose={eye:'closed',sq:.12,low:2};else if(BA.win)pose={eye:'happy'};else if(a.step)pose={eye:'strain',walk:true,wp:Math.floor(now/120)%2};else if(sl)pose={eye:'closed'};else pose={bob:Math.floor((now/500+i*.6)%2)};
      const spr=memberSpr(m,pose);let x=p.x-(a.step?12:0)+Math.round((1-ent)*(1-ent)*80),y=p.y;
      if(BA.win&&!dh)y-=Math.round(Math.abs(Math.sin((now-BA.win)/160+i*.9))*6);
      if(now-a.shake<260)x+=Math.round((Math.random()-.5)*4);
      const fl=now-a.shake<300&&Math.floor((now-a.shake)/60)%2===0;
      drawSpr(fl?cached('psil|'+(m.look||'hero'),()=>silhouette(spr,'#ff6060')):spr,x,y,true,dh?.7:1);});
    BA.fx=BA.fx.filter(f=>now-f.t0<f.life);
    for(const f of BA.fx){const k=(now-f.t0)/f.life,t=(now-f.t0)/1000;
      if(f.k==='p'){rect(f.x+(f.dx||0)+f.vx*t,f.y+(f.dy||0)+f.vy*t+(f.g||0)*t*t,f.sz||1.5,f.sz||1.5,f.col);}
      else if(f.k==='slash'){ctx.strokeStyle='rgba(255,255,255,'+(1-k)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(f.x-10+k*4,f.y-10);ctx.lineTo(f.x+10,f.y+10-k*4);ctx.moveTo(f.x-4,f.y-12);ctx.lineTo(f.x+12,f.y+4);ctx.stroke();}
      else if(f.k==='bolt'){ctx.strokeStyle=Math.floor(now/40)%2?'#fff8a0':'#ffd030';ctx.lineWidth=2;ctx.beginPath();let x=f.x,y=0;ctx.moveTo(x,y);while(y<f.y){y+=8;x=f.x+(Math.random()-.5)*10;ctx.lineTo(x,Math.min(y,f.y));}ctx.stroke();}
      else if(f.k==='ring'){ctx.strokeStyle=f.col;ctx.globalAlpha=1-k;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,4+k*26,0,7);ctx.stroke();ctx.globalAlpha=1;}
      else if(f.k==='z'){ctx.fillStyle='rgba(220,230,255,'+(1-k)+')';ctx.font='bold 9px monospace';ctx.fillText('Z',f.x+f.dx+k*6,f.y+f.dy-k*14);}}
    BA.pops=BA.pops.filter(p=>now-p.t0<900);
    ctx.textAlign='center';
    for(const p of BA.pops){const k=(now-p.t0)/900,y=p.y-Math.sin(Math.min(1,k*2.6)*Math.PI)*9-k*4;ctx.font=p.big?'bold 13px monospace':'bold 10px monospace';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(p.n,p.x,y);ctx.fillStyle=p.col;ctx.fillText(p.n,p.x,y);}
    ctx.textAlign='left';ctx.restore();}
  function frame(t){
    now=t;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;
    try{if(B&&BA)drawBattle();else{ctx.fillStyle='#000';ctx.fillRect(0,0,SW,SH);}}catch(e){console.error(e);}
    ctx.setTransform(1,0,0,1,0,0);
    if(now-flashT<120){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(0,0,SW,SH);}
    if(now-fadeT<400){ctx.fillStyle='rgba(0,0,0,'+(1-(now-fadeT)/400)+')';ctx.fillRect(0,0,SW,SH);}}

  // ---------- コマンド入力 ----------
  function skillSub(S){const t={guard:'仲間を かばう',heal:'1匹の HPを 回復',cure:'どくを なおす',revive:'たおれた 仲間を おこす',buff:'みんなを 強く する',status:'敵を 状態異常に',mag:'まほうで こうげき',phys:'つよい こうげき',finisher:'きあいを ためて 大わざ',mpheal:'みんなの MPを 回復'}[S.kind]||'';
    const tg={enemies:'（敵 ぜんぶ）',allies:'（仲間 ぜんぶ）'}[S.tgt]||'';return t+tg+(S.el&&EL_ICON[S.el]?' '+EL_ICON[S.el]:'');}
  function inputPhase(){return new Promise(res=>{
    const P=C.party;
    const order=aliveParty(B).filter(i=>!(P[i].bst&&(P[i].bst.sleep>0||P[i].bst.stun>0))),cmds=[];let k=0;
    aliveParty(B).forEach(i=>{if(!order.includes(i))cmds[i]={k:'attack',t:aliveEnemies(B)[0]};});
    const reserved=id=>cmds.filter(c=>c&&c.k==='item'&&c.item===id).length;
    const next=()=>{if(k>=order.length){res(cmds);return;}renderParty(order[k]);menuFor(order[k]);};
    const clearPick=()=>{enemyMark=null;partyPick=null;BA.pickE=null;};
    const choose=c=>{clearPick();cmds[order[k]]=c;k++;next();};
    const back=()=>{clearPick();if(k>0){k--;cmds[order[k]]=null;}next();};
    const auto=()=>{clearPick();for(let j=k;j<order.length;j++)cmds[order[j]]=autoCmd(B,order[j]);k=order.length;next();};
    const enemyBtn=(i,fn)=>{const e=B.enemies[i],w=(e.weak||[]).map(x=>EL_ICON[x]).join('');const hr=e.hp/e.max,bars=Math.max(1,Math.ceil(hr*5));
      const st=Object.keys(e.st||{}).filter(s=>e.st[s]>0).map(s=>ST_NAME[s]).join(' ');
      return {label:e.name+' '+w,sub:'のこり '+'▮'.repeat(bars)+'▯'.repeat(5-bars)+(w?' 弱点'+w:'')+(st?' '+st:'')+(e.charged?' ちからを ためている！':''),fn,hover:on=>{if(enemyMark)enemyMark.focus=on?i:null;}};};
    const pickE=(cb,again,title)=>{const al=aliveEnemies(B);enemyMark={list:al,all:false,focus:null};BA.pickE=i=>cb(i);
      setMsg((title||'どの 敵に？')+'\n（ボタンか、画面の 敵を おしてね）');
      setCmds([...al.map(i=>enemyBtn(i,()=>cb(i))),{label:'← もどる',cls:'wide sub',fn:()=>{clearPick();again();}}]);};
    const pickAllE=(name,cb,again)=>{const al=aliveEnemies(B);enemyMark={list:al,all:true};BA.pickE=()=>cb();
      setMsg(name+'は 敵ぜんたいに きくよ。\n使って いい？');
      setCmds([{label:'敵ぜんたいに 使う',cls:'wide hi',fn:()=>cb()},...al.map(i=>enemyBtn(i,()=>cb())),{label:'← もどる',cls:'wide sub',fn:()=>{clearPick();again();}}]);};
    const pickA=(text,filter,cb,again)=>{partyPick={ok:j=>filter(P[j],j),cb:j=>cb(j)};renderParty(order[k]);
      setMsg(text+'\n↓ 仲間の カードを おしてね');setCmds([{label:'← もどる',cls:'wide sub',fn:()=>{clearPick();renderParty(order[k]);again();}}]);};
    const pickAllA=(text,cb,again)=>{partyPick={ok:j=>P[j].hp>0,cb:()=>cb()};renderParty(order[k]);
      setMsg(text);setCmds([{label:'みんなに 使う',cls:'wide hi',fn:()=>cb()},{label:'← もどる',cls:'wide sub',fn:()=>{clearPick();renderParty(order[k]);again();}}]);};
    const menuFor=i=>{
      const m=P[i],again=()=>menuFor(i);
      setMsg(m.name+'は どうする？'+(m.bst&&m.bst.silence>0?'\n（ふういん中：MPを 使う わざは 使えない）':''));
      setCmds([
        {label:'⚔ たたかう',sub:'ふつうの こうげき',fn:()=>pickE(t=>choose({k:'attack',t}),again,'だれを こうげきする？')},
        {label:'✨ スキル',sub:'MPを 使う わざ',fn:()=>skillMenu(i)},
        {label:'🛡 ぼうぎょ',sub:'うける ダメージ 半分',fn:()=>choose({k:'defend'})},
        {label:'🎒 どうぐ',sub:'やくそう など',fn:()=>itemMenu(i)},
        {label:'🤖 おまかせ',sub:k===0?'みんな 自動で うごく':'のこりを 自動で',fn:auto,cls:'hi'},
        {label:'⏩ ずっと おまかせ',sub:'このたたかいの あいだ',fn:()=>{BA.autoAll=true;auto();}},
        {label:'🏃 にげる',sub:B.boss?'ロボットからは にげられない':'たたかいを やめる',dis:B.boss,fn:()=>{clearPick();const c=[];c[order[0]]={k:'run'};res(c);}},
        ...(k>0?[{label:'← 前の仲間に もどる',fn:back,cls:'wide sub'}]:[]),
      ]);};
    const skillMenu=i=>{
      const m=P[i],again=()=>skillMenu(i),ks=skillsOf(m).filter(k=>SKILLS[k].kind!=='passive');
      const sil=m.bst&&m.bst.silence>0;
      if(!ks.length){setMsg(m.name+'は まだ わざを つけていない。\n（村の パーティ画面で つけられる）');setCmds([{label:'← もどる',cls:'wide sub',fn:()=>menuFor(i)}]);return;}
      setMsg(m.name+'の スキル（MP '+m.mp+'）'+(m.kiai?'  きあい'+m.kiai:''));
      setCmds([...ks.map(key=>{const S=SKILLS[key];const noDead=S.tgt==='dead'&&!P.some(x=>x.hp<=0);
        const needK=(S.kiaiCost&&(m.kiai||0)<S.kiaiCost)||(S.kind==='extend'&&S.kiai&&!(m.kiai>0));
        let sub=skillSub(S);if(S.kind==='status'){const ps=[...new Set(aliveEnemies(B).map(j=>Math.round(statusChance(B,m,S,B.enemies[j])*100)))].sort((a,b)=>a-b);if(ps.length)sub+='\nいまの 敵に かかる 確率：'+(ps.length>1?ps[0]+'〜'+ps[ps.length-1]:ps[0])+'%';}
        return {label:S.name+'  MP'+(S.mp||0),sub,dis:m.mp<(S.mp||0)||noDead||needK||(sil&&(S.mp||0)>0),fn:()=>{
          if(S.tgt==='enemy')pickE(t=>choose({k:'skill',s:key,t}),again,S.name+'を どの 敵に？');
          else if(S.tgt==='enemies')pickAllE(S.name,()=>choose({k:'skill',s:key}),again);
          else if(S.tgt==='allies')pickAllA(S.name+'を みんなに 使う？',()=>choose({k:'skill',s:key}),again);
          else if(S.tgt==='ally')pickA(S.name+'を だれに？',x=>x.hp>0,t=>choose({k:'skill',s:key,t}),again);
          else if(S.tgt==='dead')pickA(S.name+'を だれに？',x=>x.hp<=0,t=>choose({k:'skill',s:key,t}),again);
          else choose({k:'skill',s:key});}};}),{label:'← もどる',cls:'wide sub',fn:()=>menuFor(i)}]);};
    const itemMenu=i=>{
      const again=()=>itemMenu(i),ids=Object.keys(ITEMS).filter(id=>!ITEMS[id].field&&(C.inv[id]||0)-reserved(id)>0);
      if(!ids.length){setMsg('どうぐを 持っていない。\n（やくそうは 村の 店で 買える）');setCmds([{label:'← もどる',cls:'wide sub',fn:()=>menuFor(i)}]);return;}
      setMsg('どの どうぐを 使う？');
      setCmds([...ids.map(id=>{const it=ITEMS[id];return {label:it.name+' ×'+(C.inv[id]-reserved(id)),sub:ITEM_DESC[id],fn:()=>{
        if(it.cure)pickA(it.name+'を だれに？',x=>x.hp>0&&x.poison,t=>choose({k:'item',item:id,t}),again);
        else if(it.revive)pickA(it.name+'を だれに？',x=>x.hp<=0,t=>choose({k:'item',item:id,t}),again);
        else pickA(it.name+'を だれに？',x=>x.hp>0,t=>choose({k:'item',item:id,t}),again);}};}),{label:'← もどる',cls:'wide sub',fn:()=>menuFor(i)}]);};
    next();});}

  // ---------- 出来事を 見せる ----------
  function fxKindOf(S){if(!S)return null;
    if(S.kind==='mag')return S.el==='best'?'light':S.el||'boom';
    if(['heal','cure','cureAll','revive','mark','mpheal'].includes(S.kind))return 'heal';
    if(['buff','extend','cheer'].includes(S.kind))return 'buff';
    if(S.kind==='status')return S.st==='sleep'?'sleep':'bad';
    if(['phys','finisher'].includes(S.kind))return S.el||'slash';
    return null;}
  async function playEvents(ev){
    const P=C.party;
    let lines=[];const say=t=>{lines.push(t);lastLineLen=[...t].length;if(lines.length>3)lines=lines.slice(-3);const pre=lines.slice(0,-1).join('\n');setMsg(lines.join('\n'),false,pre?[...pre].length+1:0);};
    for(let n=0;n<ev.length;n++){const e=ev[n];if(!el)return;
      const applyVs=()=>{if(!e.vs)return;const ch=JSON.stringify(e.vs)!==JSON.stringify(BA.vs);BA.vs=e.vs;if(ch)renderParty();};
      if(e.t!=='act')applyVs();
      switch(e.t){
        case 'act':{lines=[];say(e.text);
          if(e.side==='p'){BA.p[e.i].step=1;const c=BA.cmds&&BA.cmds[e.i];if(c&&c.k==='defend')BA.tstat[e.i]='ぼうぎょ';if(e.s&&SKILLS[e.s].kind==='guard')BA.tstat[e.i]='かばう';disp[e.i].mp=P[e.i].mp;renderParty(e.i);}else if(BA.e[e.i])BA.e[e.i].lunge=now;
          const S=e.s?SKILLS[e.s]:null,kind=fxKindOf(S);
          if(kind){const pts=[];for(let j=n+1;j<ev.length&&ev[j].t!=='act';j++){const x=ev[j];if((x.t==='hit'||x.t==='heal'||x.t==='status'||x.t==='revive')&&x.i!=null){const side=x.side||'p';pts.push(side==='e'?enemyCenter(x.i):partyCenter(x.i));}}
            if(!pts.length&&S&&S.kind==='buff')P.forEach((m,j)=>{if(m.hp>0)pts.push(partyCenter(j));});
            await bwait(250);spawnFx(kind,pts.slice(0,4));if(kind!=='slash')snd(kind==='heal'?'heal':'magic');}
          await bwait(400);if(e.side==='p'&&BA.p[e.i])BA.p[e.i].step=0;applyVs();break;}
        case 'msg':if(e.runOk){snd('tap');P.forEach((m,j)=>{if(BA.p[j])BA.p[j].step=1;});}say(e.text);await bwait(420);break;
        case 'hit':
          if(e.side==='e'){if(BA.e[e.i]){BA.e[e.i].flash=now;BA.e[e.i].hp=e.hp;}pop(enemyCenter(e.i),e.dmg,e.weak?'#ffe060':'#ffffff',e.weak||e.crit);snd('hit');if(e.weak||e.crit)shakeT=now;}
          else{disp[e.i].hp=e.hp;BA.p[e.i].shake=now;shakeT=now;pop(partyCenter(e.i),e.dmg,e.poison?'#c98bff':e.magic?'#9ad0ff':'#ff8a8a');snd('phit');renderParty(undefined,e.i);}
          if(e.text)say(e.text);await bwait(e.poison?300:460);break;
        case 'heal':
          if(e.side==='p'){disp[e.i].hp=e.hp;renderParty();pop(partyCenter(e.i),e.amt,'#8aff9a');}else{if(BA.e[e.i])BA.e[e.i].hp=B.enemies[e.i].hp;pop(enemyCenter(e.i),e.amt,'#8aff9a');}
          if(e.text)say(e.text);await bwait(420);break;
        case 'status':if(e.side==='p'&&e.st==='poison')disp[e.i].poison=true;if(e.text)say(e.text);renderParty();await bwait(420);break;
        case 'buff':renderParty();break;
        case 'sync':{let ch=false;(e.p||[]).forEach((x,i)=>{const o=disp[i];if(!o)return;
            if(x.mp>o.mp&&x.hp>0)pop(partyCenter(i),'MP+'+(x.mp-o.mp),'#8ac8ff');
            else if(x.hp>o.hp&&o.hp>0)pop(partyCenter(i),x.hp-o.hp,'#8aff9a');
            if(o.hp!==x.hp||o.mp!==x.mp||o.poison!==x.poison){o.hp=x.hp;o.mp=x.mp;o.poison=x.poison;ch=true;}});
          if(ch)renderParty();break;}
        case 'die':if(e.side==='e'){if(BA.e[e.i])BA.e[e.i].dead=now;scatter(e.i);snd('die');if(e.fled)say(B.enemies[e.i].name+'は にげだした！');}else{disp[e.i].hp=0;disp[e.i].poison=false;renderParty();}await bwait(260);break;
        case 'revive':disp[e.i].hp=e.hp;disp[e.i].poison=false;partySparkle(e.i,'#8aff9a');renderParty();if(e.text)say(e.text);await bwait(450);break;
        case 'add':if(BA.e[e.i]){BA.e[e.i].dead=0;BA.e[e.i].hp=B.enemies[e.i].hp;BA.e[e.i].show=null;BA.e[e.i].trail=null;}else BA.e.push({flash:-1e9,lunge:-1e9,dead:0,hp:B.enemies[e.i].hp});
          layoutEnemies();say(e.text||B.enemies[e.i].name+'が あらわれた！');await bwait(500);break;
        default:if(e.text){say(e.text);await bwait(400);}
      }}
    BA.vs=null;disp=P.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison}));renderParty();}

  // ---------- 1回の 戦い ----------
  async function run(o){
    C={party:o.party,inv:o.inv||{}};R=o.seed!=null?rng(o.seed):Math.random;speedMul=o.replay?2:1;
    const enemies=o.enemies||rollGroup(o.f,R).slice(0,3);
    B=newBattle(C,enemies);B.ruin=o.ruin;B.opt=o;
    BA={e:B.enemies.map(e=>({flash:-1e9,lunge:-1e9,dead:0,hp:e.hp})),p:C.party.map(()=>({step:0,shake:-1e9})),fx:[],pops:[],enter:performance.now()+150,win:0,replay:!!o.replay,tstat:{}};
    layoutEnemies();fadeT=performance.now();disp=C.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison}));renderParty();
    snd('enc');flashT=performance.now();
    try{if(SND.on&&typeof playMusic==='function'){ensureAudio();playMusic(B.boss?'boss':'battle');}}catch(e){}
    const names=[...new Set(B.enemies.map(e=>e.name.replace(/ [A-E]$/,'')))];
    if(B.boss)setTimeout(()=>{if(el){banner('BOSS',names[0],'#ff6a6a',2000);shakeT=performance.now();}},350);
    if(o.replay)setTimeout(()=>{if(el)banner('みかえし',o.replay,'#9af0ff',1600);},200);
    setMsg((o.hello?o.hello+'\n':'')+(B.boss?names[0]+'が 動きだした！':names.join('と ')+'が あらわれた！'),false,0);setCmds(o.replay?[]:[]);
    await bwait(B.boss?1600:1000);
    if(!o.replay&&!G.tipBattle){G.tipBattle=1;
      await talks(['【たたかいの ヒント】\n1匹ずつ コマンドを えらぶと、ターンが はじまるよ。','まよったら「🤖 おまかせ」を おそう。\nみんなが いい感じに うごいてくれる。','敵の 名前の横の 🔥❄⚡✨ は「弱点」。\nその まほうを 使うと 大ダメージ！','負けても 何も 失わないよ。']);}
    let turns=0;
    while(el){
      disp=C.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison}));BA.tstat={};renderParty();
      let cmds;
      if(o.replay||BA.autoAll){cmds=C.party.map((m,i)=>m.hp>0?autoCmd(B,i):null);
        if(!o.replay)setCmds([{label:'⏸ おまかせを やめる',cls:'wide',fn:()=>{BA.autoAll=false;setCmds([]);}}]);}
      else{cmds=await inputPhase();}
      if(!el)return 'quit';
      BA.cmds=cmds;enemyMark=null;partyPick=null;BA.pickE=null;renderParty();if(!BA.autoAll)setCmds(o.replay?replayBtns(o):[]);
      B.track=true;BA.vs=visState(B);
      const ev=battleTurn(B,cmds,R);turns++;
      await playEvents(ev);
      if(B.over||turns>60)break;
    }
    if(!el)return 'quit';
    return B.over||'lose';}
  function replayBtns(o){return [{label:'⏩ もっと はやく',fn:()=>{speedMul=Math.min(6,speedMul*2);}},{label:'✖ おわる',fn:()=>{o.stop=1;close();}}];}

  // 外から よぶ：勝ち・負けの 後しまつ まで（負けたら やりなおすか もどるか えらべる）
  async function fight(o){
    open(o.title);
    const snap=JSON.stringify({p:o.party.map(m=>({hp:m.hp,mp:m.mp,poison:m.poison})),inv:o.inv});
    const init=o.enemies?JSON.stringify(o.enemies):null;
    for(;;){
      const res=await run(o);
      if(res==='quit')return 'quit';
      if(o.replay){setMsg(res==='win'?'かった！':res==='lose'?'まけて しまった…':'戦いが おわった。');setCmds([]);await sleep(1300);close();return res;}
      if(res==='win'||res==='fled'){
        BA.win=now;snd('win');try{stopMusic();}catch(e){}
        if(B.boss){flashT=performance.now();shakeT=performance.now();banner('VICTORY!',B.enemies[0].name.replace(/ [A-E]$/,'')+'を 止めた','#ffd36b',2200);await sleep(900);}
        const rw=battleRewards(B);B.reward=rw;
        if(!o.noTalk)await talk((res==='fled'&&!rw.gold?'敵は みんな にげてしまった…':'やっつけた！')+(rw.gold?'\n'+rw.gold+'ウォンを ひろった。':'')+'\n（けいけんちは 畑で 食べて ためる）');
        const out={res,gold:rw.gold};close();return out;}
      if(res==='run'){close();return {res:'run',gold:0};}
      try{stopMusic();}catch(e){}snd('lose');
      await talk('ウォンバットたちは ちからつきて しまった…');
      const c=await ask('どうする？\n（どちらを えらんでも、なにも 失わないよ）',[{label:'↻ たたかいの 前から やりなおす',cls:'wide hi'},'🏠 村に もどる（HPは 全回復）']);
      const s=JSON.parse(snap);o.party.forEach((m,i)=>Object.assign(m,s.p[i]));Object.assign(o.inv,s.inv);
      if(c===0){o.enemies=init?JSON.parse(init):null;if(o.mkEnemies)o.enemies=o.mkEnemies();continue;}
      close();return {res:'lose',gold:0};
    }
  }
  return {fight,close,isOpen:()=>!!el};
})();
