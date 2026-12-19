// ===== 起動・入力・ループ =====
function startRun(s,c,o){if(STAGES[s].tix){if(SV.tix<1){showTitle();return;}SV.tix--;save();}newRun(s,c,o||{hard:SV.hd&&SV.clear[s]&&!STAGES[s].endless&&!STAGES[s].tix?1:0});G.wBefore=Object.keys(WUN).filter(wOpen);G.before=FOLK.filter(unlocked);wrLS(RUN_KEY,null);enterRun();}
function enterRun(){document.querySelectorAll('.title,.ov').forEach(e=>e.remove());if(!G.before)G.before=FOLK.filter(unlocked);if(!G.wBefore)G.wBefore=Object.keys(WUN).filter(wOpen);UI.sig='';$('#tip').hidden=true;UI.tipK=null;GROUND.clear();fit();music(curBgm());const o=el('placein','<b>'+(G.S.layers?'地下'+LAYERS[G.ly].f+'階':G.S.n)+'</b><span>'+(G.S.layers?LAYERS[G.ly].n:G.S.sub)+'</span>'+(G.hard?'<em>はげしい</em>':''));setTimeout(()=>o.remove(),2200);}
cv=$('#cv');
// 画面の どこを さわっても、そこが スティックの まん中に なる
const KN=$('#stick');
cv.addEventListener('pointerdown',e=>{if(IN.stick!=null||!G)return;e.preventDefault();IN.stick=e.pointerId;IN.ox=e.clientX;IN.oy=e.clientY;try{cv.setPointerCapture(e.pointerId);}catch(_){}KN.hidden=false;KN.style.transform='translate('+IN.ox+'px,'+IN.oy+'px)';KN.firstElementChild.style.transform='';});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==IN.stick)return;let x=e.clientX-IN.ox,y=e.clientY-IN.oy;const d=Math.hypot(x,y),M=46;if(d>M){const k=(d-M)/d;IN.ox+=x*k;IN.oy+=y*k;x-=x*k;y-=y*k;KN.style.transform='translate('+IN.ox+'px,'+IN.oy+'px)';}IN.sx=x/M;IN.sy=y/M;if(d<6)IN.sx=IN.sy=0;KN.firstElementChild.style.transform='translate('+x+'px,'+y+'px)';});
const upP=e=>{if(e.pointerId!==IN.stick)return;IN.stick=null;IN.sx=IN.sy=0;KN.hidden=true;};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);
const KEY={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
addEventListener('keydown',e=>{if(!G)return;if(KEY[e.code]){IN.keys[e.code]=1;e.preventDefault();}if(e.code==='Space'&&G.st==='play'){e.preventDefault();if(!e.repeat)startDig();}if(e.code==='Escape'||e.code==='KeyP'){if(G.st==='play')UI.pause();else if(G.st==='pause'){const o=[...document.querySelectorAll('.ov')];const t=o[o.length-1];if(t)t.back?t.back():t.remove();}}});
addEventListener('keyup',e=>{delete IN.keys[e.code];});addEventListener('blur',()=>{IN.keys={};});
$('#dig').addEventListener('pointerdown',e=>{e.preventDefault();startDig();});$('#pause').onclick=()=>{se('tap');UI.pause();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G){saveRun();UI.pause();}});addEventListener('pagehide',()=>saveRun());
addEventListener('resize',fit);document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
function readIn(dt){let x=IN.sx||0,y=IN.sy||0;for(const k in IN.keys){x+=KEY[k][0];y+=KEY[k][1];}IN.x=x;IN.y=y;if(G&&Math.hypot(x,y)>.2)G.mvT=(G.mvT||0)+dt;}
let last=0,svT=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.034,(t-last)/1000||0);last=t;if(!G){$('#hud').hidden=true;return;}if(G.st==='end')return;readIn(dt);step(dt*GS);if(!G)return;if(G.st==='win')G.winT=(G.winT||0)+dt;render();UI.hud();UI.tips();svT+=dt;if(svT>10){svT=0;saveRun();}}
bindIcons(document.body);saveSet();fit();showTitle();requestAnimationFrame(frame);
