// ---- トップページ（タイトル画面）と、導入の 終わりの タイトルコール ----
const GAME_TITLE='ウォンバット☆レガシーRPG 3';
// 夜明けの 畑と、遠くの 遺跡の とびら
function drawTitleBack(x,t,k){
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const W2=224,H2=150;k=k==null?1:k;
  const g=x.createLinearGradient(0,0,0,96);g.addColorStop(0,'#2a2a5a');g.addColorStop(.55,'#d8869a');g.addColorStop(1,'#ffd49a');x.fillStyle=g;x.fillRect(0,0,W2,96);
  for(let i=0;i<26;i++){const sx=(i*53)%W2,sy=(i*29)%44;x.globalAlpha=Math.max(0,.7-sy/60)*(.5+.5*Math.sin(t*2+i));R(sx,sy,1,1,'#fff8e0');}x.globalAlpha=1;
  // 日の出
  const sunY=88-Math.min(1,k)*10;x.fillStyle='rgba(255,230,160,.35)';x.beginPath();x.arc(150,sunY,22,0,7);x.fill();x.fillStyle='#fff0c0';x.beginPath();x.arc(150,sunY,11,0,7);x.fill();
  // 遠くの 丘と ユーカリ
  x.fillStyle='#5a6a7a';x.beginPath();x.moveTo(0,90);for(let X=0;X<=W2;X+=8)x.lineTo(X,82+Math.sin(X*.035+1)*6);x.lineTo(W2,96);x.lineTo(0,96);x.fill();
  for(const [tx,s] of [[22,1],[190,1.25],[206,.8]]){R(tx,66,2,28*s,'#d8d0c0');x.fillStyle='#4a6a5a';x.beginPath();x.ellipse(tx+1,64,11*s,7*s,0,0,7);x.fill();}
  // 畑
  R(0,94,W2,56,'#5a8a3e');
  for(let r=0;r<4;r++){const y=100+r*12;R(10,y,W2-20,7,'#6a4a2a');R(10,y,W2-20,1,'#8a6a42');
    for(let c=0;c<9;c++){const px=20+c*22+(r%2)*8,sw=Math.sin(t*1.5+c+r)*.8;for(let l=0;l<3;l++){x.fillStyle=l%2?'#5aa83a':'#4a9a32';x.beginPath();x.ellipse(px+(l-1)*3+sw,y-1-l%2,3,2,0,0,7);x.fill();}}}
  // 地面の とびら（遺跡の 入口）
  x.fillStyle='#2a1c10';x.beginPath();x.ellipse(176,142,20,6,0,0,7);x.fill();R(166,139,20,5,'#6a7480');R(166,139,20,1,'#9aa4b0');
}
function titleLogo(anim){
  const chars=[...'ウォンバット☆レガシー'];
  const top=chars.map((c,i)=>'<span class="tc'+(c==='☆'?' st':'')+'" style="animation-delay:'+(anim?(.15+i*.06):0)+'s">'+c+'</span>').join('');
  return '<div class="tlogo'+(anim?' anim':'')+'"><div class="t1">'+top+'</div><div class="t2" style="animation-delay:'+(anim?1.0:0)+'s">RPG <b>3</b></div><div class="t3" style="animation-delay:'+(anim?1.6:0)+'s">畑で そだて、遺跡で 見つける</div></div>';
}
function titleScene(el,onFrame){
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;const t0=performance.now();
  const loop=()=>{if(!document.body.contains(el))return;const t=(performance.now()-t0)/1000;drawTitleBack(x,t,Math.min(1,t/3));
    const pose={bob:Math.floor(t*2)%2};const list=[[sprite(pose,'front'),92],[wombatSprite('kar','front',pose),62],[wombatSprite('war','front',pose),122]];
    for(const [s,cx] of list)x.drawImage(s,Math.round(cx-s.width/2),146-s.height);
    if(onFrame)onFrame(x,t);requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
}
// トップページ
function showTitle(){
  const el=document.createElement('div');el.id='title';
  const sv=load(),has=!!(sv&&sv.intro);
  el.innerHTML='<div class="tstage"><canvas width="224" height="150"></canvas>'+titleLogo(false)+'</div>'+
    '<div class="tbtns">'+(has?'<button class="go" data-c>つづきから</button>':'')+'<button '+(has?'':'class="go" ')+'data-n>はじめから</button>'+
    '<div class="trow"><button data-snd>音：'+(SND.on?'ON':'OFF')+'</button><a href="../../trial/">← ゲーム一覧</a></div></div>';
  document.body.appendChild(el);titleScene(el);
  const begin=()=>{el.remove();G=farmNewGame();setupG();sel=0;save();refresh();startStory();};
  const c=el.querySelector('[data-c]');if(c)c.onclick=()=>{sfx('tap');el.remove();startGame();};
  el.querySelector('[data-n]').onclick=()=>{sfx('tap');if(has)confirmBox('前の 記録は 消えます。はじめから あそびますか？','はじめから',begin);else begin();};
  el.querySelector('[data-snd]').onclick=e=>{SND.on=!SND.on;try{localStorage.setItem(SND_KEY,SND.on?'1':'0');}catch(_){}if(G)G.snd=SND.on;e.target.textContent='音：'+(SND.on?'ON':'OFF');sfx('tap');};
}
// 導入の 終わりの タイトルコール
function titleCall(done){
  const el=document.createElement('div');el.id='title';el.className='tcall';
  el.innerHTML='<div class="tstage"><canvas width="224" height="150"></canvas>'+titleLogo(true)+'<div class="tflash"></div></div><div class="tbtns"><button class="go" data-go style="visibility:hidden">はじめる</button></div>';
  document.body.appendChild(el);titleScene(el);sfx('fanfare');
  setTimeout(()=>{const b=el.querySelector('[data-go]');b.style.visibility='';b.classList.add('fadein');b.onclick=()=>{sfx('tap');el.classList.add('out');setTimeout(()=>{el.remove();done&&done();},400);};},2400);
}
