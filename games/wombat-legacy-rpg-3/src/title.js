// ---- トップページ（タイトル画面）・設定・導入の 終わりの タイトルコール ----
// 見た目の 基準は ウォンバット☆レガシーアドベンチャー（ロゴを ドット絵に する・画面いっぱいの 絵・上の端に 一覧と 設定・おす タイトルコール）
const GAME_TITLE='ウォンバット☆レガシーRPG 3';
// ---- 設定（効果音・曲・戦いの 文の 速さ・画面の 揺れと 光）----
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
  const h='<h2>設定</h2>'+row('効果音','se',['なし','小','中','大'])+row('曲','bgm',['なし','小','中','大'])+row('戦いの 文の 速さ','spd',['ゆっくり','ふつう','はやい','タップ'])+row('画面の 揺れ・光','calm',['ふつう','弱める'])+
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
  const W=200,H=58,font='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",system-ui,sans-serif';
  const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const t=tmp.getContext('2d');
  t.fillStyle='#fff';t.textAlign='center';t.textBaseline='middle';
  t.font='900 21px '+font;t.fillText('ウォンバット☆',W/2,16);
  t.font='900 17px '+font;t.fillText('レガシーRPG',W/2-12,41);t.font='900 25px '+font;t.fillText('3',W/2+52,40);
  const d=t.getImageData(0,0,W,H).data,M=new Uint8Array(W*H);for(let i=0;i<W*H;i++)M[i]=d[i*4+3]>120?1:0;
  const m=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&M[y*W+x];
  const c=document.createElement('canvas');c.width=W;c.height=H+3;const g=c.getContext('2d');
  const near=(x,y,r)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(m(x+dx,y+dy))return true;return false;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(near(x,y,2)){g.fillStyle='#120a04';g.fillRect(x,y+2,1,1);}          // 影
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!m(x,y)&&near(x,y,2)){g.fillStyle='#3e2410';g.fillRect(x,y,1,1);}   // 縁
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m(x,y))continue;                                                // 面：金。「3」だけ 若葉色
    const top=y<28,k=top?(y-5)/22:(y-30)/22,is3=!top&&x>W/2+40;
    g.fillStyle=is3?(k<.3?'#f4ffd0':k<.6?'#a8e060':k<.85?'#6ab838':'#3f8a2a'):(k<.25?'#fff6c8':k<.55?'#ffd060':k<.8?'#f0a838':'#c87a28');g.fillRect(x,y,1,1);
    if(!m(x,y-1)){g.fillStyle='#ffffff';g.fillRect(x,y,1,1);}}
  logoCv=c;return c;
}
// ---- 夜明けの 畑の 絵（画面いっぱい）。ときどき 主人公が 芋を ひっこぬく ----
const TW=200,TH=150;
function drawTitleBack(x,t){
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const g=x.createLinearGradient(0,0,0,100);g.addColorStop(0,'#1e2050');g.addColorStop(.5,'#c87894');g.addColorStop(1,'#ffcf94');x.fillStyle=g;x.fillRect(0,0,TW,100);
  for(let i=0;i<30;i++){const sx=(i*53)%TW,sy=(i*29)%50;x.globalAlpha=Math.max(0,.8-sy/60)*(.5+.5*Math.sin(t*2+i));R(sx,sy,1,1,'#fff8e0');}x.globalAlpha=1;
  x.fillStyle='rgba(255,230,160,.3)';x.beginPath();x.arc(150,92,24,0,7);x.fill();x.fillStyle='#fff0c0';x.beginPath();x.arc(150,92,12,0,7);x.fill();
  x.fillStyle='#4a5670';x.beginPath();x.moveTo(0,96);for(let X=0;X<=TW;X+=8)x.lineTo(X,86+Math.sin(X*.035+1)*6);x.lineTo(TW,100);x.lineTo(0,100);x.fill();
  for(const [tx,s] of [[14,1],[176,1.25],[192,.8]]){R(tx,70,2,30*s,'#d8d0c0');x.fillStyle='#3e5a4a';x.beginPath();x.ellipse(tx+1,68,11*s,7*s,0,0,7);x.fill();}
  R(0,98,TW,52,'#56843a');for(let i=0;i<40;i++)R((i*37)%TW,100+(i*23)%48,1,2,'#6a9a48');
  for(let r=0;r<3;r++){const y=106+r*13;R(6,y,TW-12,7,'#6a4a2a');R(6,y,TW-12,1,'#8a6a42');
    for(let c=0;c<8;c++){const px=16+c*23+(r%2)*9,sw=Math.sin(t*1.5+c+r)*.8;for(let l=0;l<3;l++){x.fillStyle=l%2?'#5aa83a':'#4a9a32';x.beginPath();x.ellipse(px+(l-1)*3+sw,y-1-l%2,3,2,0,0,7);x.fill();}}}
  x.fillStyle='#2a1c10';x.beginPath();x.ellipse(170,145,18,5,0,0,7);x.fill();R(161,142,18,4,'#6a7480');R(161,142,18,1,'#9aa4b0');
}
function titleScene(cv,withSe){
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;const t0=performance.now();const pot=document.createElement('canvas');pot.width=20;pot.height=20;iconCanvas(pot,'potato');
  const parts=[];let pull=-9,next=3,popped=false;
  const loop=()=>{if(!document.body.contains(cv))return;const t=(performance.now()-t0)/1000;drawTitleBack(x,t);
    // 芋ほり：ひっぱる → すぽん → 芋が とぶ
    if(t>next){pull=t;next=t+6+Math.random()*2;popped=false;}
    const k=t-pull,tug=k>=0&&k<.9;
    if(k>=.9&&!popped){popped=true;for(let n=0;n<4;n++)parts.push({x:120,y:124,vx:-16+n*11,vy:-52-n*6,t});if(withSe)sfx('harvest');}
    const happy=k>.9&&k<2.4;
    const hero=sprite({eye:tug?'strain':happy?'happy':'open',bob:tug?0:Math.floor(t*2)%2},'front');
    x.drawImage(hero,Math.round(102-hero.width/2+(tug&&!G.reduce?Math.sin(t*40):0)),148-hero.height);
    if(!(k>.9&&k<3.5)){const sh=tug&&!G.reduce?Math.sin(t*40)*1.5:0;for(let l=0;l<5;l++){x.fillStyle=l%2?'#4f8a3a':'#3f7a30';x.beginPath();x.ellipse(122+(l-2)*4+sh,132-(l%3)*3-(tug?2:0),4,3,0,0,7);x.fill();}}
    const s2=wombatSprite('kar','front',{bob:Math.floor(t*2+1)%2,eye:happy?'happy':'open'}),s3=wombatSprite('war','front',{bob:Math.floor(t*2)%2,eye:happy?'happy':'open'});
    x.drawImage(s2,Math.round(60-s2.width/2),150-s2.height);x.drawImage(s3,Math.round(150-s3.width/2),150-s3.height);
    for(let i=parts.length-1;i>=0;i--){const p=parts[i],dt=t-p.t;if(dt>1.6){parts.splice(i,1);continue;}x.drawImage(pot,0,0,20,20,Math.round(p.x+p.vx*dt-6),Math.round(p.y+p.vy*dt+60*dt*dt-6),12,12);}
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
}
function titleDom(){
  const el=document.createElement('div');el.id='title';
  el.innerHTML='<div class="ttop"><a href="../../trial/">← ゲーム一覧</a><button data-set>設定</button></div>'+
    '<div class="tsc"><canvas class="tbg" width="'+TW+'" height="'+TH+'"></canvas><div class="tlogo"></div></div><div class="tmenu"></div><div class="tver">'+GAME_TITLE+'</div>';
  const lc=makeLogo(),img=document.createElement('canvas');img.width=lc.width;img.height=lc.height;img.getContext('2d').drawImage(lc,0,0);img.className='lg';el.querySelector('.tlogo').appendChild(img);
  el.querySelector('[data-set]').onclick=()=>{sfx('tap');settingsMenu();};
  return el;
}
function tbtn(menu,label,fn,primary,sub){const b=document.createElement('button');b.className='tb'+(primary?' pri':'');b.innerHTML=(primary?'<i>▶</i>':'')+'<span>'+label+'</span>'+(sub?'<small>'+sub+'</small>':'');b.onclick=()=>{sfx('tap');fn();};menu.appendChild(b);return b;}
// トップページ
function showTitle(){
  const old=document.getElementById('title');if(old)old.remove();
  const el=titleDom();document.body.appendChild(el);titleScene(el.querySelector('.tbg'),true);
  const sv=load(),has=!!(sv&&sv.intro);const menu=el.querySelector('.tmenu');
  const begin=()=>{el.remove();G=farmNewGame();setupG();applySet();sel=0;save();refresh();startStory();};
  if(has)tbtn(menu,'つづきから',()=>{el.remove();startGame();},true,(sv.hero&&sv.hero.name?sv.hero.name+'　':'')+'Lv'+(sv.hero?sv.hero.lv:1)+'　'+(Math.floor((sv.day-1)/YEAR)+1)+'年目 '+SEASONS[seasonOf(sv.day)]);
  tbtn(menu,'はじめから',()=>{if(has)confirmBox('前の 記録は 消えます。はじめから あそびますか？','はじめから',begin);else begin();},!has);
  tbtn(menu,'あそびかた',()=>help());
  // 曲は 最初に おしたあと（ブラウザが 音を ゆるしてから）
  el.addEventListener('pointerdown',()=>{try{ensureAudio();playMusic('title');}catch(e){}},{once:true});
}
// 導入の 終わりの タイトルコール：暗転 → 絵 → ロゴが ドンと おされる → 光と 揺れ
function titleCall(done){
  const el=titleDom();el.classList.add('tcall');document.body.appendChild(el);titleScene(el.querySelector('.tbg'),false);
  const lg=el.querySelector('.lg');lg.style.opacity='0';
  setTimeout(()=>{lg.style.opacity='';lg.classList.add('stamp');setTimeout(()=>{sfx('dig');sfx('fanfare');if(!G.reduce){el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),400);}
    const f=document.createElement('div');f.className='tflash';el.querySelector('.tsc').appendChild(f);setTimeout(()=>f.remove(),600);},360);},900);
  // ロゴが おされたら、そのまま 畑へ（途中の トップページは 出さない）。タップで 早送り
  let gone=false;const go=()=>{if(gone)return;gone=true;el.classList.add('out');setTimeout(()=>{el.remove();done&&done();},400);};
  setTimeout(()=>el.addEventListener('pointerdown',go),1300);setTimeout(go,G.reduce?1600:3200);
}
