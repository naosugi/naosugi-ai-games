
/* ========== 2. かげの へんしん ==========
 影の動物は、置いた2つの物の形だけでできている（ボールの頭に、はっぱの耳）。だから次の組み合わせを予想できる。
 ランプの近さで影の大きさが変わり、大きいと声も低くなって、ほかの影がにげる */
const SHP={// 2色目はふち。影の時は1色でぬる
 ball:c=>{el(c,0,0,50)},leaf:c=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-44,-34,-32,-92,0,-124);c.bezierCurveTo(32,-92,44,-34,0,0)},
 spoon:c=>{c.beginPath();c.ellipse(0,-48,27,38,0,0,PI*2);c.roundRect(-8,-20,16,100,8)},
 comb:c=>{c.beginPath();c.roundRect(-66,-26,132,26,8);for(let i=0;i<7;i++)c.roundRect(-64+i*19.5,-10,11,52,5)},
 umb:c=>{c.beginPath();c.moveTo(-66,22);c.bezierCurveTo(-64,-66,64,-66,66,22);for(let i=0;i<4;i++)c.quadraticCurveTo(49.5-i*33,2,33-i*33,22);c.closePath();c.roundRect(-4,-62,8,20,4)},
 fork:c=>{c.beginPath();c.roundRect(-8,-22,16,102,8);c.roundRect(-27,-36,54,20,9);for(const x of[-27,-6,15])c.roundRect(x,-84,12,58,6)}};
const OBJ=[['ball','#ff7d6b','#9a3b2c'],['leaf','#7cc96b','#3b7a33'],['spoon','#c9d3e0','#68778c'],['comb','#ff9fc4','#a34a72'],['umb','#ffd24a','#a87a16'],['fork','#a9bdf0','#4f64a0']];
function objD(c,i){const[k,f,o]=OBJ[i];SHP[k](c);c.strokeStyle=o;c.lineWidth=10;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();if(k==='ball'){c.beginPath();c.arc(0,0,32,-2.6,-1.6);ink(c,0,'#fff9',8)}if(k==='leaf'){c.beginPath();c.moveTo(0,-8);c.lineTo(0,-100);ink(c,0,o,5)}if(k==='umb'){c.beginPath();c.moveTo(-22,8);c.quadraticCurveTo(-18,-36,0,-46);c.moveTo(22,8);c.quadraticCurveTo(18,-36,0,-46);ink(c,0,o,4)}}
// [部品, x, y, 回転, 横, 縦]。e は目（光のあな）
const h=PI/2,AML={
 '01':{e:[[72,-34,7]],v:1.5,p:[[0,-18,48,0,1.5,1.25],[0,62,-28,0,.95,.95],[1,48,-58,-.22,.62,1],[1,74,-60,.2,.62,1],[0,-98,40,0,.38,.38]]},// うさぎ
 '02':{e:[[86,-92,5]],v:.9,p:[[0,-20,46,0,1.6,1.02],[2,72,-26,.2,1,1.35],[2,-96,22,-1.1,.7,.7]]},// はくちょう
 '03':{e:[[66,26,6]],v:1.7,p:[[0,0,42,0,1.7,1.1],[3,-16,-6,PI-.05,1.25,1.5],[0,92,52,0,.3,.3],[0,-44,98,0,.3,.22],[0,40,98,0,.3,.22]]},// はりねずみ
 '04':{e:[[-26,-20,12],[26,-20,12]],v:.7,p:[[4,0,6,0,1.5,2.1],[0,-104,0,0,.36,.36],[0,104,0,0,.36,.36]]},// おばけ
 '05':{e:[[84,-24,6]],v:.8,p:[[0,-26,34,0,1.55,.95],[0,72,-16,0,.78,.72],[5,54,-76,-.35,.75,.75],[5,96,-74,.35,.75,.75],[5,-74,94,PI,.55,.7],[5,22,94,PI,.55,.7]]},// しか
 '12':{e:[[0,-54,6]],v:1.9,p:[[2,0,14,0,.9,1.15],[1,6,0,1.05,1.5,1.25],[1,-6,0,-1.05,1.5,1.25],[1,6,14,2.1,1.2,.95],[1,-6,14,-2.1,1.2,.95]]},// ちょうちょ
 '13':{e:[[78,2,8]],v:1.2,p:[[1,-92,14,h,2.1,1.7],[1,-78,14,-.95,1,.62],[1,-78,14,-2.2,1,.62],[3,8,-38,PI-.05,.75,.85]]},// さかな
 '14':{e:[[-16,-12,7],[16,-12,7]],v:1.6,p:[[4,0,10,0,.85,1.2],[1,28,0,1.35,1.5,1.3],[1,-28,0,-1.35,1.5,1.3],[1,-22,-36,-.25,.42,.42],[1,22,-36,.25,.42,.42]]},// こうもり
 '15':{e:[[66,-44,6]],v:1.3,p:[[1,-78,42,h,2.3,1.3],[1,36,58,.25,1.5,1.05],[1,-50,38,-.35,.8,1],[1,-54,40,-.85,.8,.95],[1,-56,44,-1.35,.8,.85],[5,62,-84,.15,.62,.42],[1,76,-46,1.7,.45,.28],[5,-14,92,PI,.6,.55],[5,24,92,PI,.6,.55]]},// にわとり
 '23':{e:[[104,-4,7]],v:1.1,p:[[2,-16,2,h,1.5,2.1],[3,-30,18,0,1.35,1.15],[2,112,-44,.45,.32,.45],[2,90,-48,-.1,.32,.45]]},// むかで
 '24':{e:[[112,8,5]],v:.6,p:[[4,-8,16,0,1.6,1.5],[2,86,20,1.25,1,.8],[2,-62,64,PI,.7,.42],[2,46,64,PI,.7,.42],[2,-112,38,-1.5,.3,.4]]},// かめ
 '25':{e:[[72,-120,5]],v:.7,p:[[2,-20,24,h,1.9,1.25],[2,52,-52,.25,.9,1.5],[5,-58,80,PI,.7,.8],[5,24,80,PI,.7,.8],[5,58,-136,.2,.35,.3]]},// きりん
 '34':{e:[[-22,-26,8],[22,-26,8]],v:1.4,p:[[4,0,-18,0,1.5,1.7],[3,0,42,0,1.25,2.1]]},// くらげ
 '35':{e:[[112,-6,6]],v:.45,p:[[3,-6,52,PI,1.5,2.5],[3,-6,20,0,1.35,1],[5,84,6,1.25,1,.85],[5,-60,92,PI,.8,.6],[5,48,92,PI,.8,.6],[5,-118,44,-1.9,.5,.9]]},// とげとげの かいじゅう
 '45':{e:[[-24,-10,9],[24,-10,9]],v:1,p:[[4,0,14,0,1.6,1.4],[5,104,-32,.3,1,1],[5,-104,-32,-.3,1,1],[5,62,62,PI-.5,.55,.55],[5,-62,62,PI+.5,.55,.55],[5,28,68,PI-.15,.5,.5],[5,-28,68,PI+.15,.5,.5]]}};// かに
const INKC='#56301f';
function shade(c,key,m,t,o={}){const q=AML[key],ids=[+key[0],+key[1]];c.fillStyle=c.strokeStyle=INKC;q.p.forEach((p,i)=>{const a=ids.indexOf(p[0]),sx=a?78:-78,u=E3.io(clamp(m*1.5-i*.08,0,1)),w=m>=1?Math.sin(t*5+i*1.3)*.05:0;c.save();c.translate(mix(sx,p[1],u),mix(10,p[2],u));c.rotate(mix(0,p[3],u)+w);c.scale(mix(1,p[4],u),mix(1,p[5],u));SHP[OBJ[p[0]][0]](c);c.fillStyle=INKC;c.fill();c.restore()});
 if(m>=1){const bl=t%3.4<.12;for(const[x,y,r]of q.e){el(c,x,y,r*1.15*(o.big||1),bl?1.5:r*1.15*(o.big||1));ink(c,o.ec||'#ffe7a8')}}}
const Two=(()=>{let put,m,an,res,L,LT,hop,drag,seen,nT,flee,tap0;const SX=()=>CX-(VW<1040?425:450),oP=i=>({x:SX()+i*116,y:640}),lP=()=>({x:CX+(VW<1040?375:395),y:628-(L-1)*26}),WY=292;
 const key=()=>[...put].sort().join(''),voice=(k,s)=>{const v=AML[k].v*260/Math.pow(s,1.5);sfx(()=>{if(s>1.45){nt(v*.7,0,.9,'sawtooth',.22,v*.4);nt(v*.35,0,1,'triangle',.5,v*.2);ns(0,.8,260,.4,120)}else{const n=2+AML[k].v*7%2|0;for(let i=0;i<n;i++)nt(v*(1+i*.12),i*.17,.15,'triangle',.35,v*(i%2?.8:1.45))}})};
 function leave(){if(!an)return;res.push({k:an,x:CX,y:WY,s:L,t:0,w:R(28,50)*pick([-1,1]),hop:0,ph:R(9)});if(res.length>7)res.shift();an=null}
 function choose(i){if(put.length===1&&put[0]===i){put=[];play('tap');return}if(put.length===2){if(!an)return;leave();put=[];m=0}put.push(i);play('tap');nT++;if(put.length===2){m=0;sfx(()=>{nt(220,.35,.9,'triangle',.25,660);ns(.35,.9,500,.12,2400)})}else m=0}
 function roar(){if(!an)return;hop=1;voice(an,L);if(L>1.45){flee=1.6;for(const r of res)r.w=Math.abs(r.w)*(r.x<CX?-1:1)}}
 return{reset(){put=[];m=0;an=null;res=[];L=LT=1;hop=0;drag=null;seen=new Set;nT=0;flee=0},
 down(x,y,id){const l=lP();if(hit(x,y,l.x,l.y-20,80)){drag={id,y,L:LT,mv:0};return}for(let i=0;i<6;i++){const p=oP(i);if(Math.abs(x-p.x)<58&&y>560){choose(i);return}}
  for(const r of res)if(hit(x,y,r.x,r.y,62)){r.hop=1;voice(r.k,.75);return}if(an&&hit(x,y,CX,WY,190*Math.max(1,L))){roar();return}play('tap');for(let i=0;i<5;i++)pt({x,y,vx:R(-50,50),vy:R(-90,-20),l:1,s:6,c:'#fff3c0'})},
 move(x,y,id){if(drag&&drag.id===id){if(Math.abs(y-drag.y)>14)drag.mv=1;if(drag.mv)LT=clamp(drag.L+(drag.y-y)/130,.55,1.75)}},
 up(x,y,id){if(!drag||drag.id!==id)return;if(!drag.mv){LT=LT<.8?1:LT<1.3?1.75:.55;if(an)after(.35,roar)}else if(an)roar();play('whoosh');nT+=5;drag=null},
 draw(c,dt){putBG(c,'two',c=>{c.fillStyle='#8a4f33';c.fillRect(0,0,VW,H);for(let x=0;x<VW;x+=70){c.fillStyle='#00000012';c.fillRect(x,0,4,545)}});
  L+=(LT-L)*(1-Math.exp(-dt*6));flee=Math.max(0,flee-dt);hop=Math.max(0,hop-dt*1.7);const rx=Math.min(VW/2-8,500),fl=1+Math.sin(T*9)*.004;c.fillStyle=rg(c,CX,280,rx*1.06,'#fff2c4','#ffdf96','#f8bd68','#c97d45','#8a4f3300');c.fillRect(0,0,VW,548);
  {const l=lP();c.beginPath();c.moveTo(l.x-30,l.y-70);c.lineTo(CX-180*L,300);c.lineTo(CX+200*L,210);c.lineTo(l.x+6,l.y-90);c.closePath();c.fillStyle=lg(c,l.x,l.y-60,CX,260,'#fff6c8aa','#fff6c800');c.fill()}
  // かべの下を歩く、影のなかま
  for(const r of res){r.t+=dt;r.hop=Math.max(0,r.hop-dt*1.6);const u=E3.io(ramp(r.t,0,1.1));r.x+=r.w*dt*(flee>0?6:u);const e=Math.min(VW/2-70,470);if(r.x>CX+e){r.x=CX+e;r.w=-Math.abs(r.w)}if(r.x<CX-e){r.x=CX-e;r.w=Math.abs(r.w)}r.s=mix(r.s,.36,u*.12);r.y=mix(r.y,488,u*.12);c.save();c.translate(r.x+(flee>0?Math.sin(T*50)*3:0),r.y-Math.abs(Math.sin(T*6+r.ph))*6-Math.sin(r.hop*PI)*70);c.rotate(Math.sin(T*6+r.ph)*.06+(r.hop>0?(1-r.hop)*PI*2:0));c.scale(r.s*(r.w<0?-1:1),r.s);shade(c,r.k,1,T+r.ph,{big:1.5});c.restore()}
  if(put.length){c.save();c.beginPath();c.rect(0,0,VW,548);c.clip();const k=an?key():0,sh=L>1.45&&hop>0?Math.sin(T*60)*7*hop:0;c.translate(CX+sh,WY-(an?Math.abs(Math.sin(T*3))*8+Math.sin(hop*PI)*46:0)+(L-1)*18);c.scale(L*fl*1.1,L*1.1*(1+(an?Math.sin(T*6)*.02:0)));if(an)c.rotate(Math.sin(T*3)*.05);
   if(put.length===1){c.translate(0,20);SHP[OBJ[put[0]][0]](c);c.fillStyle=INKC;c.fill()}else{m+=dt/1.15;const k=key();if(m<.3)c.translate(Math.sin(T*50)*4,0);shade(c,k,clamp((m-.25)/.85,0,1),T,{big:L>1.45?1.25:1,ec:L>1.45&&hop>0?'#fff':'#ffe7a8'});if(m>=1.1&&!an){an=k;hop=1;const first=!seen.has(k);seen.add(k);play('ok');voice(k,L);burst(CX,WY,first?18:8,380)}}c.restore()}
  // つくえと ランプ
  c.fillStyle=lg(c,0,546,0,H,'#7a4029','#4e2618');c.fillRect(0,548,VW,H);c.fillStyle='#a8603d';c.fillRect(0,542,VW,13);
  for(let i=0;i<6;i++){const p=oP(i),on=put.includes(i);c.save();if(on){const q=put.indexOf(i);c.translate(CX+(put.length===1?0:q?64:-64),528+(L-1)*18);c.scale(.5,.5)}else{el(c,p.x,p.y+46,44,9);ink(c,'#0004');c.translate(p.x,p.y+(i===1?50:0)+Math.sin(T*2+i)*3);c.scale(.82,.82)}objD(c,i);c.restore();if(on){c.save();c.globalAlpha=.3;c.setLineDash([9,9]);el(c,p.x,p.y,46);ink(c,0,'#ffd9a0',4);c.restore()}}
  const l=lP(),z=.82+(L-1)*.35;c.save();c.translate(l.x,l.y);c.scale(z,z);el(c,0,64,58,13);ink(c,'#c8503e','#5b1f18',5);c.beginPath();c.moveTo(0,60);c.lineTo(12,-10);ink(c,0,'#5b1f18',17);ink(c,0,'#e8705c',9);c.translate(6,-34);c.rotate(-.75);c.beginPath();c.moveTo(-54,-34);c.lineTo(54,-34);c.lineTo(28,32);c.lineTo(-28,32);c.closePath();ink(c,'#e8705c','#5b1f18',6);el(c,0,-36,50,15);ink(c,'#fffbe0','#5b1f18',5);c.restore();
  if(idle>(nT<2?1.3:7)){if(put.length<2){const i=[0,1,4,2,3,5].find(i=>!put.includes(i)),p=oP(i);showHand(c,p.x,p.y)}else if(an&&nT<5||an)showHand(c,l.x,l.y-20)}}}})();
