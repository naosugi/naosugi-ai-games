// ---- トップページ（タイトル画面）・設定・導入の 終わりの タイトルコール ----
// 見た目の 基準は ウォンバット☆レガシーアドベンチャー（ロゴを ドット絵に する・画面いっぱいの 絵・上の端に 一覧と 設定・おす タイトルコール）
const GAME_TITLE='ウォンバット☆レガシーRPG 3';
// ---- 設定（効果音・曲・戦いの 文字の 速さ・画面の 揺れと 光）----
const SET_KEY='wombatlegacy3_settings';
const SET=(()=>{let s={};try{s=JSON.parse(localStorage.getItem(SET_KEY)||'{}')||{};}catch(e){}return Object.assign({se:2,bgm:2,calm:0},s);})();
function saveSet(){try{localStorage.setItem(SET_KEY,JSON.stringify(SET));}catch(e){}applySet();}
function applySet(){SND.on=SET.se>0||SET.bgm>0;try{localStorage.setItem(SND_KEY,SND.on?'1':'0');}catch(e){}
  if(G){G.snd=SET.se>0;G.reduce=!!SET.calm;}document.body.classList.toggle('reduce',!!SET.calm);
  if(SET.bgm===0){try{stopMusic();}catch(e){}}else if(MUS.gain)MUS.gain.gain.value=[0,.35,.7,1][SET.bgm];}
const seVol=()=>[0,.5,1,1.6][SET.se];
// 曲は 設定の 音量で
const _playMusic=playMusic;
playMusic=function(name){if(SET.bgm===0)return;_playMusic(name);if(MUS.gain)MUS.gain.gain.value=[0,.35,.7,1][SET.bgm];};
const msgSpdNow=()=>{try{const v=localStorage.getItem('wombatlegacy3_msgspeed');return v===null?1:+v;}catch(e){return 1;}};
function settingsMenu(back){
  const row=(lab,key,opts)=>'<div class="setr"><span>'+lab+'</span><div>'+opts.map((o,i)=>'<button data-k="'+key+'" data-v="'+i+'"'+((key==='spd'?msgSpdNow():SET[key])===i?' class="on"':'')+'>'+o+'</button>').join('')+'</div></div>';
  const h='<h2>設定</h2>'+row('効果音','se',['なし','小','中','大'])+row('曲','bgm',['なし','小','中','大'])+row('戦いの 文字の 速さ','spd',['ゆっくり','ふつう','はやい','タップ'])+row('画面の 揺れ・光','calm',['ふつう','弱める'])+
    '<p style="font-size:12px;color:#7a6040">画面の 揺れや 光で 目が つかれる ときは「弱める」に。</p><div class="row"><button data-n>閉じる</button></div>';
  const m=modal(h,back);
  m.bg.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=+b.dataset.v;if(k==='spd'){V2.setMsgSpd(v);}else SET[k]=v;saveSet();
    m.bg.querySelectorAll('[data-k="'+k+'"]').forEach(x=>x.classList.toggle('on',x===b));sfx('tap');});
  m.q('[data-n]').onclick=m.close;
}
// ---- ロゴ：題字を ドット絵に する（Webフォントは 使わない。レガシーアドベンチャーと 同じ 作り方）----
let logoCv=null;
function makeLogo(){
  if(logoCv)return logoCv;
  // 「3」の 上に 双葉（畑の ゲーム だから）。双葉の ぶん 2行目を 下げて、上の 行の ☆と 重ならない ように
  const W=200,H0=69,H=H0+22,font='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",system-ui,sans-serif';
  const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const t=tmp.getContext('2d');
  t.fillStyle='#fff';t.textAlign='center';t.textBaseline='middle';
  t.font='900 21px '+font;t.fillText('ウォンバット☆',W/2,16);
  t.font='900 17px '+font;t.fillText('レガシーRPG',W/2-12,51);t.font='900 25px '+font;t.fillText('3',W/2+52,50);
  t.font='bold 15px '+font;t.fillText('〜 そして 農耕へ 〜',W/2,H0+11);   // サブタイトル（2026-12-15 持ち主の 決定）
  // 「3」の いちばん 上を さがして、そこから 双葉を 生やす
  const d0=t.getImageData(0,0,W,H).data;let top3=H,xs=[];
  for(let y=30;y<H0;y++)for(let x=W/2+40;x<W;x++)if(d0[(y*W+x)*4+3]>120){if(y<top3){top3=y;xs=[x];}else if(y===top3)xs.push(x);}
  const sx=xs.length?Math.round((xs[0]+xs[xs.length-1])/2):W/2+52,sy=top3;
  t.fillRect(sx-1,sy-6,2,7);                                              // くき
  const leaf=(cx,cy,rx,ry,a)=>{t.beginPath();t.ellipse(cx,cy,rx,ry,a,0,Math.PI*2);t.fill();};
  leaf(sx-5,sy-9,5,3,-.7);leaf(sx+5,sy-10,5.4,3.2,.7);                // 双葉（右を 少し 大きく）
  const d=t.getImageData(0,0,W,H).data,M=new Uint8Array(W*H);for(let i=0;i<W*H;i++)M[i]=d[i*4+3]>120?1:0;
  const m=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&M[y*W+x];
  const isLeaf=(x,y)=>y<sy&&Math.abs(x-sx)<13&&y>sy-14;
  const c=document.createElement('canvas');c.width=W;c.height=H+3;const g=c.getContext('2d');
  const near=(x,y,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(m(x+dx,y+dy))return true;return false;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(near(x,y,2)){g.fillStyle='#120a04';g.fillRect(x,y+2,1,1);}          // 影
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!m(x,y)&&near(x,y,y>=H0-1?1:2)){g.fillStyle=isLeaf(x,y)?'#1f4a14':y>=H0?'#2a4a18':'#3e2410';g.fillRect(x,y,1,1);}   // 縁（双葉は こい 緑）
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m(x,y))continue;                                                // 面：金。「3」と 双葉は 若葉色
    if(isLeaf(x,y)){const stem=Math.abs(x-sx)<=1&&y>sy-6;g.fillStyle=stem?'#4f9a34':(!m(x,y-1)||!m(x,y-2))?'#d8f8a0':y<sy-8?'#8ad048':'#5ab038';g.fillRect(x,y,1,1);continue;}
    if(y>=H0){const k=(y-H0-3)/15;g.fillStyle=!m(x,y-1)?'#ffffff':k<.5?'#f4ffe0':'#c8f0a0';g.fillRect(x,y,1,1);continue;}  // サブタイトルは 若葉の 白
    const top=y<30,k=top?(y-5)/22:(y-40)/22,is3=!top&&x>W/2+40;
    g.fillStyle=is3?(k<.3?'#f4ffd0':k<.6?'#a8e060':k<.85?'#6ab838':'#3f8a2a'):(k<.25?'#fff6c8':k<.55?'#ffd060':k<.8?'#f0a838':'#c87a28');g.fillRect(x,y,1,1);
    if(!m(x,y-1)){g.fillStyle='#ffffff';g.fillRect(x,y,1,1);}}
  logoCv=c;return c;
}
// ---- トップページの 絵（IMPROVE.md O1・O2）----
// 画面の 形に あわせて 描く（スマホの たて長でも PC の よこ長でも 画面いっぱい）。
// まん中は 畑。記録が あれば、その 畑の 数・育っている 作物・仲間に なった 村人が 出る。
// はじめては 主人公と ふしぎな 草むらだけ（仲間は まだ いない）。タイトルコールは とっておいた 種いもを かかげる 主人公
function titleState(mode){
  if(mode==='call')return {call:1,plots:[],mates:[],door:1};
  const sv=load();if(!sv||!sv.intro)return {fresh:1,plots:[],mates:[],door:0};
  const n=sv.plotN||1,mates=(sv.pids||[]).map(id=>(sv.vil||[]).find(v=>v.id===id)).filter(Boolean).slice(0,2);
  return {plots:(sv.plots||[]).slice(0,Math.min(6,n)).map(p=>({crop:p.crop,age:p.age||0,dead:p.dead})),mates,door:1,ob:0};
}
function drawTitleBack(x,W,H,t,st){
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const y0=Math.round(H*.46);
  const g=x.createLinearGradient(0,0,0,y0);g.addColorStop(0,'#1e2050');g.addColorStop(.55,'#c87894');g.addColorStop(1,'#ffcf94');x.fillStyle=g;x.fillRect(0,0,W,y0);
  for(let i=0;i<40;i++){const sx=(i*53)%W,sy=(i*29)%(y0*.5);x.globalAlpha=Math.max(0,.8-sy/(y0*.5))*(.5+.5*Math.sin(t*2+i));R(sx,sy,1,1,'#fff8e0');}x.globalAlpha=1;
  const sunY=y0-2-Math.min(10,t*.6);E(W*.76,sunY,26,26,'rgba(255,230,160,.25)');E(W*.76,sunY,13,13,'#fff0c0');
  for(let i=0;i<3;i++){const cx=((t*3+i*W*.4)%(W+60))-30,cy=y0*.42+i*9;E(cx,cy,16,3,'rgba(255,214,190,.55)');E(cx+8,cy-2,9,3,'rgba(255,226,206,.55)');}
  x.fillStyle='#4a5670';x.beginPath();x.moveTo(0,y0);for(let X=0;X<=W;X+=6)x.lineTo(X,y0-9+Math.sin(X*.03+1)*5);x.lineTo(W,y0+2);x.lineTo(0,y0+2);x.fill();
  const gg=x.createLinearGradient(0,y0,0,H);gg.addColorStop(0,'#62924a');gg.addColorStop(1,'#3c6a2c');x.fillStyle=gg;x.fillRect(0,y0,W,H-y0);
  for(let i=0;i<90;i++)R((i*37)%W,y0+3+(i*23)%(H-y0-3),1,2,i%3?'#72a252':'#4e7e36');
  // 柵・畑へ 続く 道・花（地面に 奥行きと にぎやかさ）
  for(let X=2;X<W;X+=14){R(X,y0+5,2,9,'#8a6a42');R(X,y0+5,2,1,'#a8865a');}R(0,y0+7,W,1,'#9a7a4e');R(0,y0+11,W,1,'#9a7a4e');
  {const fyy=Math.round(H*.56);x.fillStyle='#a8865a';x.beginPath();x.moveTo(W/2-34,H);x.quadraticCurveTo(W/2-6,H*.8,W/2-9,fyy+20);x.lineTo(W/2+9,fyy+20);x.quadraticCurveTo(W/2+10,H*.8,W/2+34,H);x.fill();
    for(let i=0;i<24;i++){const v=i/24,py=fyy+22+v*(H-fyy-22),hw=9+v*25;R(W/2-hw+((i*7)%(hw*2)),py,2,1,'#8e6e46');}}
  for(let i=0;i<70;i++){const fx=(i*61+17)%W,fyy=y0+16+((i*37)%(H-y0-18));if(Math.abs(fx-W/2)<12+(fyy-y0)*.25)continue;R(fx,fyy,1,1,['#fff6c0','#ffd84a','#ffb0c8','#ffffff'][i%4]);}
  for(let k=0;k<2;k++){const bx=(W*.3+k*W*.35+Math.sin(t*.7+k)*W*.15),by=y0+20+k*30+Math.sin(t*1.3+k*2)*8,fl=(t*12|0)%2;R(bx-1-fl,by,1,1+fl,'#ffffff');R(bx+1+fl,by,1,1+fl,'#ffffff');R(bx,by,1,2,'#5a4a3a');}
  // ユーカリの 木（左右）
  for(const [tx,s] of [[W*.07,1.1],[W*.93,1.3],[W*.84,.75]]){const ty=y0+6;R(tx,ty-38*s,2,38*s,'#ddd4c4');R(tx+1,ty-38*s,1,38*s,'#b8ae9c');
    for(let k=0;k<4;k++)E(tx+1+(k-1.5)*6*s,ty-38*s+(k%2)*4,8*s,5*s,k%2?'#4e6e5a':'#3e5a4a');}
  // 畑（まん中）。数と 作物は 記録の まま
  const n=Math.max(1,st.plots.length||(st.fresh||st.call?0:1)),pw=Math.min(W*.24,42),ph=Math.round(pw*.5),gap=6,fy=Math.round(H*.56);
  const rows=n<=3?[n]:[3,n-3];
  const pos=[];rows.forEach((k,r)=>{const tw=k*pw+(k-1)*gap;for(let i=0;i<k;i++)pos.push([W/2-tw/2+i*(pw+gap),fy+(rows.length>1?(r-1)*(ph+8):-ph/2)]);});
  if(!st.fresh&&!st.call)pos.forEach(([px,py],i)=>{const p=st.plots[i]||{};R(px,py,pw,ph,'#6a4a2a');R(px,py,pw,2,'#8a6a42');for(let f=0;f<3;f++)R(px+2,py+5+f*Math.round(ph/3),pw-4,1,'#553a20');
    if(p.crop&&!p.dead){const gr=Math.min(1,.3+p.age/12);for(let c=0;c<3;c++){const cx=px+pw*(c+.5)/3,sw=Math.sin(t*1.6+c+i)*.8;
      for(let l=0;l<4;l++)E(cx+(l-1.5)*2.4+sw,py+ph*.45-l%2*2*gr,3.2*gr+.8,2.2*gr+.6,l%2?'#5aa83a':'#468e2e');}}});
  // ふしぎな 草むら（はじめて）または とびらの 穴
  if(st.fresh){const cx=W/2+22,cy=fy+4;for(let l=0;l<9;l++){const sw=Math.sin(t*1.3+l)*1.2;R(cx-12+l*3+sw,cy-14+(l%3)*3,1,14-(l%3)*3,'#3a6a2a');E(cx-12+l*3+sw,cy-14+(l%3)*3,3,2,l%2?'#4f8a3a':'#3f7a30');}
    for(let k=0;k<3;k++){const a=t*1.5+k*2.1;R(cx-10+Math.cos(a)*14,cy-20+Math.sin(a*1.3)*6,1,1,'#fff6a0');}}
  if(st.door){const dx=st.call?W/2+30:W*.74,dy=st.call?fy+2:fy+ph+12;E(dx,dy,15,5,'#2a1c10');R(dx-9,dy-3,18,4,'#6a7480');R(dx-9,dy-3,18,1,'#9aa4b0');R(dx-1,dy-2,2,3,'#3a4048');}
  return {fy,ph,y0};
}
function titleScene(cv,mode){
  const st=titleState(mode||'top');const x=cv.getContext('2d');const t0=performance.now();
  const pot=produceSprite('potato','S',24);let W=200,H=150;
  // 画面の 形に あわせて 絵の 大きさを きめる（スマホで 2倍、PC で 3〜4倍の ドット）
  const fit=()=>{const vw=innerWidth,vh=innerHeight,sc=Math.max(2,Math.round(Math.min(vw,vh*.75)/200));W=Math.ceil(vw/sc);H=Math.ceil(vh/sc);cv.width=W;cv.height=H;x.imageSmoothingEnabled=false;};
  fit();addEventListener('resize',fit);
  const mates=st.mates.map(v=>v.look);
  const loop=()=>{if(!document.body.contains(cv)){removeEventListener('resize',fit);return;}const t=(performance.now()-t0)/1000;
    const L=drawTitleBack(x,W,H,t,st);const feet=Math.round(Math.min(H*.76,L.fy+L.ph+52));
    const bob=k=>G&&G.reduce?0:Math.floor(t*2+k)%2;
    const blink=k=>((t+k*1.3)%4)<.15?'closed':undefined;
    // 仲間（仲間に なった 村人だけ）
    mates.forEach((lk,i)=>{const s=wombatSprite(lk,'front',{bob:bob(i+1),eye:blink(i+1)});const cx=W/2+(i?1:-1)*Math.min(W*.27,58);x.drawImage(s,Math.round(cx-s.width/2),feet-6-s.height);});
    if(st.call){const ob=obabaSprite({});x.drawImage(ob,Math.round(W/2-Math.min(W*.3,62)-ob.width/2),feet-8-ob.height);}
    // 主人公：タイトルコールでは 種いもを かかげる。ふだんは 畑を ながめて ときどき よろこぶ
    const happy=st.call||((t%7)>5.6);
    const hero=sprite({eye:happy?'happy':blink(0),bob:st.call?0:bob(0)},'front');x.drawImage(hero,Math.round(W/2-hero.width/2),feet-hero.height);
    if(st.call){const hy=feet-hero.height-16+(G&&G.reduce?0:Math.round(Math.sin(t*3)*1.5));x.drawImage(pot,0,0,24,24,Math.round(W/2-12),hy,24,24);
      for(let k=0;k<6;k++){const an=t*1.8+k*1.05,r=16+Math.sin(t*3+k)*2,sx=W/2+Math.cos(an)*r,sy=hy+12+Math.sin(an)*r*.7,tw=(Math.sin(t*7+k)+1)/2;
        x.fillStyle='rgba(255,250,200,'+tw+')';x.fillRect(Math.round(sx),Math.round(sy)-1,1,3);x.fillRect(Math.round(sx)-1,Math.round(sy),3,1);}}
    // 手前の 草（ゆれる）
    for(let X=0;X<W;X+=3){const h=5+((X*7)%6),sw=G&&G.reduce?0:Math.sin(t*1.8+X*.2)*1.2;x.fillStyle=X%2?'#2e5a22':'#3a6a2a';x.beginPath();x.moveTo(X,H);x.lineTo(X+1.5+sw,H-h);x.lineTo(X+3,H);x.fill();}
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
}
function titleDom(){
  const el=document.createElement('div');el.id='title';
  el.innerHTML='<div class="ttop"><a href="../../samples/">← ゲーム一覧</a><button data-set>設定</button></div>'+
    '<div class="tsc"><canvas class="tbg" width="200" height="150"></canvas></div><div class="tlogo"></div><div class="tmenu"></div><div class="tver">'+GAME_TITLE+'</div>';
  const lc=makeLogo(),img=document.createElement('canvas');img.width=lc.width;img.height=lc.height;img.getContext('2d').drawImage(lc,0,0);img.className='lg';el.querySelector('.tlogo').appendChild(img);
  el.querySelector('[data-set]').onclick=()=>{sfx('tap');settingsMenu();};
  return el;
}
function tbtn(menu,label,fn,primary,sub){const b=document.createElement('button');b.className='tb'+(primary?' pri':'');b.innerHTML=(primary?'<i>▶</i>':'')+'<span>'+label+'</span>'+(sub?'<small>'+sub+'</small>':'');b.onclick=()=>{sfx('tap');fn();};menu.appendChild(b);return b;}
// トップページ
function showTitle(){
  const old=document.getElementById('title');if(old)old.remove();
  const el=titleDom();document.body.appendChild(el);titleScene(el.querySelector('.tbg'),'top');
  const sv=load(),has=!!(sv&&sv.intro);const menu=el.querySelector('.tmenu');
  if(has)tbtn(menu,'つづきから',()=>{el.remove();startGame();},true,'記録'+curSlot+'　'+slotLine(sv));
  if(has)tbtn(menu,'記録を えらぶ',()=>slotSheet(false),false,'3つまで のこせる（いま '+slotUsed()+'つ）');
  // 記録が ある ときは「はじめから」と「あそびかた」を 1行に ならべる（ボタンで ウォンバットが かくれない ように）
  const two=has?(()=>{const d=document.createElement('div');d.className='trow';menu.appendChild(d);return d;})():menu;
  tbtn(two,'はじめから',()=>{if(slotUsed())slotSheet(true);else beginSlot(1);},!has);
  tbtn(two,'あそびかた',()=>help());
  // 曲は 最初に おしたあと（ブラウザが 音を ゆるしてから）
  el.addEventListener('pointerdown',()=>{try{ensureAudio();playMusic('title');}catch(e){}},{once:true});
}
// 導入の 終わりの タイトルコール：暗転 → 絵 → ロゴが ドンと おされる → 光と 揺れ
function titleCall(done){
  try{playMusic('title');}catch(e){}
  const el=titleDom();el.classList.add('tcall');document.body.appendChild(el);titleScene(el.querySelector('.tbg'),'call');
  const lg=el.querySelector('.lg');lg.style.opacity='0';
  setTimeout(()=>{lg.style.opacity='';lg.classList.add('stamp');setTimeout(()=>{sfx('dig');sfx('fanfare');if(!G.reduce){el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),400);}
    const f=document.createElement('div');f.className='tflash';el.querySelector('.tsc').appendChild(f);setTimeout(()=>f.remove(),600);},360);},900);
  // ロゴが おされたら、そのまま 畑へ（途中の トップページは 出さない）。タップで 早送り
  let gone=false;const go=()=>{if(gone)return;gone=true;el.classList.add('out');setTimeout(()=>{el.remove();done&&done();},400);};
  setTimeout(()=>el.addEventListener('pointerdown',go),1300);setTimeout(go,G.reduce?1600:3200);
}

// ---- 記録 1〜3 ----
const slotOk=n=>{const g=readSlot(n);return g&&g.intro?g:null;};
const slotUsed=()=>{let c=0;for(let n=1;n<=SLOT_N;n++)if(slotOk(n))c++;return c;};
const slotLine=g=>(g.hero&&g.hero.name?g.hero.name+'　':'')+'Lv'+(g.hero?g.hero.lv:1)+'　'+(Math.floor((g.day-1)/YEAR)+1)+'年目 '+SEASONS[seasonOf(g.day)];
const slotDate=t=>{if(!t)return '';const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
function beginSlot(n){const el=document.getElementById('title');if(el)el.remove();setSlot(n);G=farmNewGame();setupG();applySet();sel=0;save();refresh();startStory();}
function playSlot(n){if(n!==curSlot){setSlot(n);initG();applySet();}const el=document.getElementById('title');if(el)el.remove();startGame();}
// fresh：はじめから（どこに 作るかを えらぶ）
function slotSheet(fresh){
  let h='<h2>'+(fresh?'どこに 記録する？':'記録を えらぶ')+'</h2><div class="slots">';
  for(let n=1;n<=SLOT_N;n++){const g=slotOk(n);
    if(!g){h+='<div class="slot emp"><div class="sl0"><b>記録'+n+'</b><small>まだ ない</small></div><button class="go" data-new="'+n+'">はじめから</button></div>';continue;}
    const q=QUESTS[g.qi];let goal='';try{goal=q?(q.id==='drought'?'日照りの 村に 作物を わけよう':q.t):g.uraCleared?'物語を さいごまで 見た':'';}catch(e){}
    h+='<div class="slot'+(n===curSlot?' on':'')+'"><div class="sl0"><b>記録'+n+'　'+slotLine(g)+'</b><small>'+(goal?'目標：'+goal:'')+'</small><small>'+(g.savedAt?'さいごに あそんだ：'+slotDate(g.savedAt):'')+'</small></div>'+
      '<div class="slb">'+(fresh?'<button data-over="'+n+'">消して はじめから</button>':'<button class="go" data-play="'+n+'">つづきから</button><button class="qt" data-del="'+n+'">消す</button>')+'</div></div>';}
  h+='</div><div class="row"><button data-n>もどる</button></div>';
  const m=modal(h),all=(s,f)=>m.bg.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b));m.q('[data-n]').onclick=m.close;
  const nm=n=>'記録'+n+'（'+slotLine(slotOk(n))+'）';
  all('[data-new]',b=>{m.close();beginSlot(+b.dataset.new);});
  all('[data-play]',b=>{m.close();playSlot(+b.dataset.play);});
  all('[data-over]',b=>{const n=+b.dataset.over;m.close();confirmBox(nm(n)+'は 消えます。もとに もどせません。','消して はじめから',()=>beginSlot(n));});
  all('[data-del]',b=>{const n=+b.dataset.del;m.close();confirmBox(nm(n)+'を 消しますか？ もとに もどせません。','消す',()=>{
    try{localStorage.removeItem(slotKey(n));}catch(e){}
    if(n===curSlot){let to=0;for(let k=1;k<=SLOT_N;k++){const g=slotOk(k);if(g&&(!to||(g.savedAt||0)>(slotOk(to).savedAt||0)))to=k;}setSlot(to||1);initG();applySet();}
    showTitle();if(slotUsed())slotSheet(false);});});
}
