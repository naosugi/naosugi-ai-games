// ===== 冒険の 画面を 描く =====
let cv,ctx,CAM={x:0,y:0};
// 1ドットの 大きさ：スマホでも PCでも、見える 広さ（＝むずかしさ）が だいたい 同じに なる ように 決める
function fit(){const w=innerWidth,h=innerHeight,z=Math.max(1,Math.sqrt(w*h/(345*745)));VW=Math.ceil(w/z);VH=Math.ceil(h/z);cv.width=VW;cv.height=VH;ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;lightCv=null;}
let lightCv=null,lightK='';
// 夜の あかり：主役の まわりだけ 明るい。k で 夜明けの 色へ
function light(){const st=G.stage,S=STAGES[bio()],prog=st==='field'?clamp(G.t/RUN_LEN,0,1):0,win=G.st==='win'?clamp((G.winT||0)/2.2,0,1):0,dk=G.dark>0?clamp(Math.min(G.dark,9-G.dark)*1.2,0,1):0;
  const q=[st,G.ly,Math.round(prog*30),Math.round(win*16),Math.round(dk*8),VW,VH].join();
  if(q!==lightK||!lightCv){lightK=q;lightCv=lightCv||mk(VW/2,VH/2);const x=lightCv.getContext('2d'),w=lightCv.width,h=lightCv.height;x.clearRect(0,0,w,h);
    const col=S.col&&st!=='field'&&st!=='vault'&&st!=='hole'?(G.S.endless?G.S.col:S.col):st==='field'?(prog<.7?[20,18,70]:[20+(prog-.7)*260,18+(prog-.7)*60,70]):st==='vault'?[6,14,30]:[[24,12,8],[10,20,8],[4,16,34],[24,10,44],[34,20,6]][G.ly];
    const a=(G.S.la!=null?G.S.la:st==='field'?.66-.24*prog:.56)*(1-win)+dk*.4,mid=(G.S.lm!=null?G.S.lm:st==='field'?.16:.08)*(1-win)+dk*.12,R=Math.max(w,h)*(.62-dk*.36);const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*(.16-dk*.07),w/2,h/2,R);const c=v=>'rgba('+col.map(Math.round).join()+','+clamp(v,0,.97)+')';g.addColorStop(0,c(mid));g.addColorStop(.55,c((a+mid)*.6));g.addColorStop(1,c(a));x.fillStyle=g;x.fillRect(0,0,w,h);
    if(win>0){x.fillStyle='rgba(255,190,110,'+win*.22+')';x.fillRect(0,0,w,h);}}
  ctx.imageSmoothingEnabled=true;ctx.drawImage(lightCv,0,0,VW,VH);ctx.imageSmoothingEnabled=false;}
const shadowCv=()=>cached('shadow',()=>{const c=mk(32,10),x=c.getContext('2d');x.fillStyle='rgba(8,6,16,.38)';x.beginPath();x.ellipse(16,5,15,4.5,0,0,7);x.fill();return c;});
const gemCv=k=>cached('gem'+k,()=>{const z=[14,15,19,24][k],s=produceSprite(GEMS[k].crop,k?'S':'A',z),c=mk(z+2,z+2),x=c.getContext('2d'),w=silhouette(s,'#fff8dc');for(const [a,b] of [[0,1],[2,1],[1,0],[1,2]])x.drawImage(w,a,b);x.drawImage(s,1,1);return c;});
const rotCv=(k,s,n)=>cached('rot'+k+n,()=>{const z=Math.ceil(s.width*1.3),c=mk(z,z),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.translate(z/2,z/2);x.rotate(n/12*TAU);x.drawImage(s,-s.width/2,-s.height/2);return c;});
const rot=(k,s,a)=>rotCv(k,s,((Math.round(a/TAU*12)%12)+12)%12);
const jackCv=ev=>cached('jack'+ev,()=>{const s=produceSprite('pumpkin','A',26),c=mk(26,26),x=c.getContext('2d'),R=rect(x);x.drawImage(s,0,0);const q=ev?'#fff08a':'#2a1408';if(ev){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(240,120,20,.62)';x.fillRect(0,0,26,26);x.globalCompositeOperation='source-over';}R(7,11,4,3,q);R(8,10,2,1,q);R(15,11,4,3,q);R(16,10,2,1,q);R(8,17,10,2,q);R(9,19,2,1,q);R(14,19,3,1,q);return c;});
const cubeCv=(r,ev)=>cached('cube'+Math.round(r)+ev,()=>{const w=Math.round(r*2),h=Math.round(r*1.9),c=mk(w+2,h+2),R=rect(c.getContext('2d')),b=(a,q,z)=>{R(a,q,z+1,z+1,'#24180e');R(a+1,q+1,z-1,z-1,'#70502f');R(a+1,q+1,z-1,Math.max(2,z*.34|0),'#a98252');R(a+2,q+2,Math.max(1,z*.3|0),1,'#d4ae7c');};
  if(ev){const z=Math.floor(w/3);b(z,0,z);b(z*.5|0,z*.8|0,z);b(z*1.5|0,z*.8|0,z);for(let i=0;i<3;i++)b(i*z,z*1.6|0,z);}else b(1,1,w-1);return c;});
const chestCut=k=>cached('cut'+k,()=>{const o=k==='open',c=mk(12,o?13:10);c.getContext('2d').drawImage(tileCanvas(0,k),-2,o?-2:-5);return c;});   // 宝箱だけ 切りとる（床は のぞく）
const chestCv=()=>cached('chestBig',()=>scaleCv(chestCut('hchest'),2));
const CROPN=['potato','corn','tomato','eggplant'];
function ring(x,y,r,c,w,a){ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,r),Math.max(.1,r*.86),0,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
function render(){const g=G,p=g.p,x=ctx;let sx=0,sy=0;if(g.shake>0){sx=(R01()-.5)*g.shake;sy=(R01()-.5)*g.shake;}
  let cy=p.y-8;if(g.S.bound){const m=Math.max(0,g.S.bound+44-VH/2);cy=clamp(cy,-m-4,m);}CAM.x=Math.round(p.x-VW/2+sx);CAM.y=Math.round(cy-VH/2+sy);const ox=CAM.x,oy=CAM.y,T=g.rt;
  for(let a=Math.floor(ox/CH);a<=Math.floor((ox+VW)/CH);a++)for(let b=Math.floor(oy/CH);b<=Math.floor((oy+VH)/CH);b++)x.drawImage(groundChunk(bio(),g.S.bio?0:g.ly,a,b),a*CH-ox,b*CH-oy);
  x.save();x.translate(-ox,-oy);
  // 地面の もの
  for(const f of g.fx){const k=f.t/f.T;if(f.k==='hole'){x.globalAlpha=Math.min(1,(1-k)*3);x.fillStyle='#8a5a32';x.beginPath();x.ellipse(f.x,f.y,17,7,0,0,TAU);x.fill();x.fillStyle='#1a0f08';x.beginPath();x.ellipse(f.x,f.y,13,5,0,0,TAU);x.fill();x.globalAlpha=1;}
    else if(f.k==='mound'){x.globalAlpha=1-k;x.fillStyle='#5a3a1e';x.fillRect(f.x-5,f.y-3,10,5);x.fillStyle='#a8743e';x.fillRect(f.x-4,f.y-4,7,3);x.globalAlpha=1;}}
  if(p.digT>0){const r=g.s.digR;x.fillStyle='rgba(255,214,130,.13)';x.beginPath();x.ellipse(p.x,p.y-4,r,r*.86,0,0,TAU);x.fill();ring(p.x,p.y-4,r,'#ffe0a0',2,.45+.3*Math.sin(T*16));}   // 衝撃波が とどく 広さ
  drawHzUnder(x,T);
  for(const q of g.tele){if(q.t<0)continue;const k=q.t/q.T,fl=.25+.2*Math.sin(q.t*18);if(q.k==='line'){x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle='rgba(255,60,40,'+fl+')';x.fillRect(0,-q.w/2,q.L,q.w);x.fillStyle='rgba(255,90,60,.5)';x.fillRect(0,-q.w/2,q.L*k,q.w);x.strokeStyle='#ffb090';x.lineWidth=1;x.strokeRect(0,-q.w/2,q.L,q.w);x.restore();}
    else{x.fillStyle='rgba(255,60,40,'+fl+')';x.beginPath();x.ellipse(q.x,q.y,q.r,q.r*.83,0,0,TAU);x.fill();x.fillStyle='rgba(255,90,60,.5)';x.beginPath();x.ellipse(q.x,q.y,q.r*k,q.r*.83*k,0,0,TAU);x.fill();ring(q.x,q.y,q.r,'#ffb090',1,1);}}
  for(const c of g.cubes)if(c.fire){const k=1-c.t/c.T;x.globalAlpha=.35+.35*k;x.fillStyle='#ff7a2a';x.beginPath();x.ellipse(c.x,c.y,c.r,c.r*.6,0,0,TAU);x.fill();x.globalAlpha=1;for(let i=0;i<5;i++){const a=i*1.26+c.x,h=4+((T*14+i*3+c.x)%6);x.fillStyle=i%2?'#ffd850':'#ff9a2a';x.fillRect(Math.round(c.x+Math.cos(a)*c.r*.6),Math.round(c.y+Math.sin(a)*c.r*.35-h),3,h);}}
  for(const o of g.rk){const bl=o.T-o.t<5&&(o.t*6|0)%2;if(bl)x.globalAlpha=.45;if(o.k==='spot'){x.fillStyle='rgba(255,220,90,'+(.22+.1*Math.sin(T*4))+')';x.beginPath();x.ellipse(o.x,o.y,34,21,0,0,TAU);x.fill();x.fillStyle='#4a2f18';x.beginPath();x.ellipse(o.x,o.y,24,12,0,0,TAU);x.fill();x.fillStyle='#d8a040';x.beginPath();x.ellipse(o.x,o.y-3,18,8,0,0,TAU);x.fill();ring(o.x,o.y,30+Math.sin(T*4)*2,'#ffe070',2,.75);for(let i=0;i<7;i++){const q=(T*.7+i*.143)%1;x.globalAlpha=1-q;x.fillStyle=i%2?'#ffe070':'#fff';x.fillRect(Math.round(o.x+Math.sin(i*5.3)*18),Math.round(o.y-4-q*34),2,3);}x.globalAlpha=1;}
    else{x.fillStyle='rgba(255,226,120,'+(o.in?.3:.14)+')';x.beginPath();x.ellipse(o.x,o.y,38,33,0,0,TAU);x.fill();ring(o.x,o.y,38,'#ffe9a0',1.5,.8);if(o.pr>0){x.strokeStyle='#ffb020';x.lineWidth=4;x.beginPath();x.ellipse(o.x,o.y,38,33,0,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,o.pr));x.stroke();}x.drawImage(chestCv(),Math.round(o.x-12),Math.round(o.y-14));}x.globalAlpha=1;}
  for(const q of g.gems){const s=gemCv(q.k),b=q.z||Math.abs(Math.sin(T*3+q.x))*2;const fT=FRESH*g.s.fresh;if(q.t<fT&&!q.wind){const a=1-q.t/fT;x.globalAlpha=.25+.45*a;x.fillStyle='#ffe66a';x.beginPath();x.arc(q.x,q.y-b,s.width*.5+3+a*3,0,TAU);x.fill();x.globalAlpha=1;}x.drawImage(s,Math.round(q.x-s.width/2),Math.round(q.y-s.height/2-b));}
  for(const i of g.items){const b=Math.sin(T*4+i.x)*2;if(i.k==='chest'){const s=chestCv();x.globalAlpha=.3+.15*Math.sin(T*6);x.fillStyle='#ffe9a0';x.fillRect(i.x-13,i.y-190,26,186);x.fillRect(i.x-6,i.y-190,12,186);x.globalAlpha=1;x.drawImage(s,Math.round(i.x-12),Math.round(i.y-20));}
    else if(i.k==='won'){if(i.T&&i.T-i.t<3&&(i.t*9|0)%2)continue;const s=icon('won'),z=i.big?20:14,k=i.x0!=null?Math.min(1,i.t*3):1,X=i.x0!=null&&!i.pull?i.x0+(i.x-i.x0)*k:i.x,Y=i.x0!=null&&!i.pull?i.y0+(i.y-i.y0)*k-Math.sin(k*Math.PI)*40:i.y;x.drawImage(s,0,0,24,24,Math.round(X-z/2),Math.round(Y-z/2+b),z,z);}else{const s=i.k==='bento'?icon('bento'):i.k==='cloud'?icon('thunder'):windCv();ring(i.x,i.y-4,15,'#fff6c0',1,.5+.4*Math.sin(T*5));x.drawImage(s,Math.round(i.x-12),Math.round(i.y-17+b));}}
  // 立って いる もの は 足もとの 高さの 順に
  const L=[];const A0=Math.floor((ox-60)/CH),A1=Math.floor((ox+VW+60)/CH),B0=Math.floor(oy/CH),B1=Math.floor((oy+VH+110)/CH);
  for(let a=A0;a<=A1;a++)for(let b=B0;b<=B1;b++)for(const d of decoOf(bio(),g.S.bio?0:g.ly,a,b))L.push({y:d.y,d});
  for(const e of g.en)if(e.x>ox-90&&e.x<ox+VW+90&&e.y>oy-20&&e.y<oy+VH+130)L.push({y:e.y,e});
  for(const c of g.cubes)if(!c.fire)L.push({y:c.y,c});for(const a of g.m)L.push({y:a.y,p:a});hzTall(L);L.sort((a,b)=>a.y-b.y);const sh=shadowCv();
  for(const q of L){if(q.h)drawHz(q,T);else if(q.d){const s=decoSprite(q.d.k),hide=Math.abs(p.x-q.d.x)<s.width*.45&&p.y<q.d.y&&p.y>q.d.y-s.height;if(hide)x.globalAlpha=.5;x.drawImage(s,Math.round(q.d.x-s.width/2),Math.round(q.d.y-s.height));x.globalAlpha=1;}
    else if(q.c){const s=cubeCv(q.c.r,q.c.ev?1:0);if(q.c.T-q.c.t<.8&&(q.c.t*12|0)%2)x.globalAlpha=.5;x.drawImage(s,Math.round(q.c.x-s.width/2),Math.round(q.c.y-s.height+2-q.c.z));x.globalAlpha=1;}
    else if(q.e)drawE(q.e,sh,T);else q.p.i?drawA(q.p,sh,T):drawP(sh,T);}
  // わざ
  if(g.wep.pumpkin&&g.wep.pumpkin.k>0&&p.digT<=0&&!g.m[g.own.pumpkin||0].down){const p=g.m[g.own.pumpkin||0],w=g.wep.pumpkin,S=wst('pumpkin'),ev=g.evo.pumpkin?1:0,n=S.n+g.s.amt,r=S.r*g.s.area*(.3+.7*w.k),s=jackCv(ev),z=26*(.5+.5*w.k)*Math.sqrt(g.s.area);for(let i=0;i<n;i++){const a=w.a+i/n*TAU,X=p.x+Math.cos(a)*r,Y=p.y-10+Math.sin(a)*r*.86;if(ev){x.globalAlpha=.3;x.fillStyle='#ffb040';x.beginPath();x.arc(X,Y,17,0,TAU);x.fill();x.globalAlpha=1;}x.drawImage(s,Math.round(X-z/2),Math.round(Y-z/2),Math.round(z),Math.round(z));}}
  for(const q of g.pr){const GA=q.al?.55:1;if(drawPr[q.k]){x.globalAlpha=q.al?.75:1;drawPr[q.k](q,x,T);x.globalAlpha=1;}else if(q.k==='fire'){x.fillStyle='#e8501a';x.beginPath();x.arc(q.x,q.y,7,0,TAU);x.fill();x.fillStyle='#ffb02a';x.beginPath();x.arc(q.x,q.y,5,0,TAU);x.fill();x.fillStyle='#fff8d0';x.fillRect(q.x-2,q.y-2,4,4);for(let i=1;i<4;i++){x.fillStyle=i%2?'#ff9a2a':'#e8501a';x.fillRect(Math.round(q.x-q.vx*.018*i-2),Math.round(q.y-q.vy*.018*i-2+Math.sin(T*30+i)*2),5-i,5-i);}}
    else if(q.k==='wave'){const k=q.t/q.T;ring(q.x,q.y,q.r,q.ev?'#ffb0e8':'#8ad8ff',q.al?2:4,(1-k)*.8*GA);ring(q.x,q.y,q.r*.8,'#ffffff',1,(1-k)*.6*GA);for(let i=0;i<6;i++){const a=i/6*TAU+k*2;x.globalAlpha=1-k;note(q.x+Math.cos(a)*q.r*.92,q.y+Math.sin(a)*q.r*.8,q.ev?'#ffe0f4':'#e0f6ff');x.globalAlpha=1;}}
    else if(q.k==='potato'){const z=Math.max(9,Math.round(q.r*2.3));const s=rot('pot'+z,produceSprite('potato','A',z),q.a);x.drawImage(s,Math.round(q.x-s.width/2),Math.round(q.y-s.height/2));}
    else if(q.k==='star'){x.globalAlpha=.4;x.fillStyle=q.c;for(let i=1;i<4;i++)x.fillRect(Math.round(q.x-q.vx*.02*i-2),Math.round(q.y-q.vy*.02*i-2),5-i,5-i);x.globalAlpha=1;x.fillRect(Math.round(q.x-4),Math.round(q.y-1),9,3);x.fillRect(Math.round(q.x-1),Math.round(q.y-4),3,9);x.fillStyle='#fff';x.fillRect(Math.round(q.x-1),Math.round(q.y-1),3,3);}
    else if(q.k==='corn'){x.fillStyle='#8a5a10';x.fillRect(q.x-3,q.y-3,6,6);x.fillStyle=q.ev?'#ffb0d0':'#ffd850';x.fillRect(q.x-2,q.y-2,4,4);x.fillStyle='#fff';x.fillRect(q.x-2,q.y-2,2,1);}
    else if(q.k==='melon'){const z=Math.round(q.r*2.2);x.drawImage(sh,Math.round(q.x-q.r),Math.round(q.y+q.r*.6),Math.round(q.r*2),8);const s=rot('mel'+z,produceSprite('melon','A',z),q.a);x.drawImage(s,Math.round(q.x-s.width/2),Math.round(q.y-s.height/2));if(q.ev){x.fillStyle='#fff08a';x.fillRect(q.x-q.r*.4,q.y-q.r*.3,q.r*.25,q.r*.25);x.fillRect(q.x+q.r*.15,q.y-q.r*.3,q.r*.25,q.r*.25);x.fillRect(q.x-q.r*.35,q.y+q.r*.15,q.r*.7,q.r*.14);}}}
  for(const f of g.fx)if(f.t>=0)drawFx(f);
  drawHzOver(x,T);
  for(const b of g.eb){if(b.t<0)continue;const c=[['#7a2a10','#ff9a4a','#fff0c0'],['#143a6a','#5ab8ff','#e8f8ff'],['#3a1458','#c86aff','#ffe8ff']][b.c||0];x.fillStyle=c[0];x.beginPath();x.arc(b.x,b.y,b.r+1,0,TAU);x.fill();x.fillStyle=c[1];x.beginPath();x.arc(b.x,b.y,b.r-1,0,TAU);x.fill();x.fillStyle=c[2];x.fillRect(b.x-2,b.y-2,3,3);}
  for(const q of g.pt){x.fillStyle=q.c;x.globalAlpha=1-q.t/q.T*.7;x.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);}x.globalAlpha=1;
  x.restore();
  light();drawStorm(x);if(g.lfx!=null)drawLeafUp(x,g.rt-g.lfx);if(g.lvAt!=null)drawLvUp(x,g.rt-g.lvAt);
  x.save();x.translate(-ox,-oy);
  for(const n of g.num){const s=String(n.v),k=n.t/.6,w=s.length*7,y=n.y-14*Math.min(1,k*2.5);x.globalAlpha=k>.65?(1-k)/.35:1;for(let i=0;i<s.length;i++)x.drawImage(digitCv(+s[i],n.h?'#7af09a':n.c?'#ffd34d':'#ffffff'),Math.round(n.x-w/2+i*7),Math.round(y));}x.globalAlpha=1;
  for(const a of g.m)if(a.i&&g.st!=='win'&&p.digT<=0){const X=Math.round(a.x-11),Y=Math.round(a.y+3);if(a.down){x.fillStyle='#140c10';x.fillRect(X-5,Y-1,34,6);x.fillStyle='#8ad8ff';x.fillRect(X-4,Y,Math.round(32*a.res),4);}else if(a.hp<allyMax()*.98){x.fillStyle='#140c10';x.fillRect(X-1,Y-1,24,4);x.fillStyle='#7ab8e8';x.fillRect(X,Y,Math.round(22*a.hp/allyMax()),2);}}
  if(g.f.pal&&g.shT<=0&&p.digT<=0&&g.st==='play'){const o=.2+.08*Math.sin(T*4);x.globalAlpha=o;x.fillStyle='#fff2b0';x.beginPath();x.ellipse(p.x,p.y-12,25,22,0,0,TAU);x.fill();x.globalAlpha=1;ring(p.x,p.y-12,25,'#ffe070',2,.85);}
  if(onStage()){x.globalAlpha=.2;x.fillStyle='#fff0ff';for(const s of [-1,1]){x.beginPath();x.moveTo(p.x+s*90-8,p.y-VH*.6);x.lineTo(p.x+s*90+8,p.y-VH*.6);x.lineTo(p.x+70,p.y+6);x.lineTo(p.x-70,p.y+6);x.fill();}x.globalAlpha=1;ring(p.x,p.y-4,150,'#ffa0e0',2,.5+.3*Math.sin(T*8));}
  if(g.hold){const s=icon(g.hold.ic),k=Math.min(1,g.hold.t*5);x.drawImage(s,Math.round(p.x-15),Math.round(p.y-40-k*22),30,30);for(let i=0;i<6;i++){const a=i/6*TAU+T*2;star(p.x+Math.cos(a)*24,p.y-46+Math.sin(a)*18,2);}}
  if(g.word){x.font='bold 11px sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#1a1030';x.strokeText(g.word[2],g.word[0],g.word[1]-g.word[3]*16);x.fillStyle='#fff6c0';x.fillText(g.word[2],g.word[0],g.word[1]-g.word[3]*16);}
  // けずり具合が 大事な 相手（金の ハリモグラ・どろぼう・番人）は 頭の 上に HP。にげる ものは 下の 細い 線が 残り時間
  for(const e of g.en){if(e.dead||!(e.gold||e.thief||e.id.startsWith('big_')||e.d.b==='tower'))continue;const w=40,X=Math.round(e.x-w/2),Y=Math.round(e.y-e.m.h-(e.thief?27:12)),run=e.gold||e.thief;x.fillStyle='#140c10';x.fillRect(X-1,Y-1,w+2,run?9:6);x.fillStyle='#5a2a24';x.fillRect(X,Y,w,4);x.fillStyle=e.gold?'#ffd34d':e.thief?'#ffa04a':'#ff6a4a';x.fillRect(X,Y,Math.ceil(w*Math.max(0,e.hp/e.mx)),4);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(X,Y,Math.ceil(w*Math.max(0,e.hp/e.mx)),1);if(run){x.fillStyle='#8ad8ff';x.fillRect(X,Y+5,Math.round(w*clamp(e.life/(e.gold?26:17),0,1)),2);}}
  // HPの 帯（主役の 足もと）
  if(g.st!=='win'){const w=34,k=p.hp/g.s.hp,X=Math.round(p.x-w/2),Y=Math.round(p.y+5);x.fillStyle='#140c10';x.fillRect(X-1,Y-1,w+2,5);x.fillStyle=k>.5?'#6fdc7c':k>.25?'#ffc83a':'#ff5a4a';x.fillRect(X,Y,Math.round(w*k),3);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(X,Y,Math.round(w*k),1);}
  x.restore();
  arrows();
  if(g.flash>0){x.fillStyle='rgba(255,70,50,'+g.flash*1.6+')';x.fillRect(0,0,VW,VH);}}
const windCv=()=>cached('wind',()=>{const c=mk(24,24),x=c.getContext('2d');for(const [col,w] of [['#1a4a5a',5],['#b8f0e8',3]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.arc(12,12,8,.6,5);x.stroke();x.beginPath();x.arc(13,13,3.5,3,7.6);x.stroke();}return c;});
function note(a,b,c){ctx.fillStyle=c;a=Math.round(a);b=Math.round(b);ctx.fillRect(a,b,3,3);ctx.fillRect(a+2,b-6,1,7);ctx.fillRect(a+2,b-6,4,2);}
const tint=(m,c,k)=>{m.tn=m.tn||{};return m.tn[c+k]||(m.tn[c+k]=silhouette(m.c[k],c));};
function drawE(e,sh,T){const x=ctx,m=e.m,dy=G.dying&&G.dying.e===e?G.dying:null,w=m.w;if(dy&&dy.done||e.hide)return;
  let z=e.jz||0,wob=0;const mv=e.stun<=0;if(e.d.b==='fly'||e.sw&&e.d.b==='charge'||e.d.spr==='eagle'||e.d.spr==='bat')z+=9+Math.sin(T*7+e.ph)*3;else if(e.d.b==='tower')z=0;else if(e.d.b==='hop')z+=e.st?Math.abs(Math.sin(e.tm/.55*Math.PI))*13:0;else if(mv&&e.d.spr!=='robot'&&e.d.spr!=='minori')z+=Math.abs(Math.sin(T*(5+e.spd*.07)+e.ph))*2.2;else if(mv)wob=Math.sin(T*22+e.ph)>.4?1:0;
  const k=e.f<0?1:0;let X=Math.round(e.x-w/2),Y=Math.round(e.y-m.h-z-wob);if(e.st===1&&(e.boss||e.d.b==='charge'))X+=(T*30|0)%2?1:-1;
  const sw=w*.8;x.drawImage(sh,Math.round(e.x-sw/2),Math.round(e.y-sw*.1),Math.round(sw),Math.round(sw*.24));
  if(e.born>0&&!e.boss)x.globalAlpha=clamp(1-e.born,.25,1);
  if(dy){X+=(R01()*4-2)|0;x.drawImage((dy.t*10|0)%2?m.f[k]:m.c[k],X,Y);return;}
  x.drawImage(e.fl>0?m.f[k]:m.c[k],X+(e.roar>0&&!SET.calm?((T*24|0)%2?2:-2):0),Y);x.globalAlpha=1;
  if(e.roar>0){x.globalAlpha=.25+.2*Math.sin(T*9);x.drawImage(tint(m,'#ff4a2a',k),X,Y);x.globalAlpha=1;}
  if(e.slow>0||e.stun>0){x.globalAlpha=.28;x.drawImage(m.z[k],X,Y);x.globalAlpha=1;}
  // 職業の ききめが ついている しるし
  if(e.poT>0||e.buT>0){x.globalAlpha=.42;x.drawImage(tint(m,e.buT>0?'#ff7a1a':'#4ad84a',k),X,Y);x.globalAlpha=1;}
  if(e.buT>0)for(let i=0;i<3;i++){const h=3+((T*16+i*3+e.ph)%5);x.fillStyle=i%2?'#ffe066':'#ff9a2a';x.fillRect(Math.round(e.x+(i-1)*w*.24),Math.round(e.y-m.h*.55-h),3,h);}
  if(e.poT>0)for(let i=0;i<2;i++){const q=(T*1.4+i*.5+e.ph)%1;x.globalAlpha=1-q;x.fillStyle='#8af06a';x.fillRect(Math.round(e.x+(i?6:-6)),Math.round(Y+4-q*10),3,3);}x.globalAlpha=1;
  if(e.cuT>0){const a=Math.round(e.x),b=Math.round(Y-7);x.fillStyle='#1a0820';x.fillRect(a-4,b-4,9,8);x.fillStyle='#c86aff';x.fillRect(a-3,b-3,7,5);x.fillRect(a-1,b+2,3,1);x.fillStyle='#1a0820';x.fillRect(a-2,b-1,2,2);x.fillRect(a+1,b-1,2,2);}
  if(e.up>0){x.fillStyle='#ff7ab8';const a=Math.round(e.x-w*.35),b=Math.round(Y-2-(T*10+e.ph)%4);x.fillRect(a-2,b,5,2);x.fillRect(a-1,b-2,3,2);x.fillRect(a,b-3,1,1);}
  if(e.ice){x.globalAlpha=.5;x.drawImage(tint(m,'#a8e8ff',k),X,Y);x.globalAlpha=1;}
  if(e.tauT>0&&!e.boss){const a=Math.round(e.x+w*.35),b=Math.round(Y-6);x.fillStyle='#ff6a3a';x.fillRect(a,b-4,2,5);x.fillRect(a,b+2,2,2);}
  if(e.love>0){const a=Math.round(e.x),b=Math.round(Y-6-Math.abs(Math.sin(T*6+e.ph))*3);x.fillStyle='#ff8ac0';x.fillRect(a-3,b-2,3,3);x.fillRect(a+1,b-2,3,3);x.fillRect(a-2,b,5,2);x.fillRect(a-1,b+2,3,1);x.fillRect(a,b+3,1,1);}
  if(e.zz){x.fillStyle='#e8f0ff';const a=Math.round(e.x+w*.3),b=Math.round(Y-4-(T*8+e.ph)%6);x.fillRect(a,b,5,1);x.fillRect(a+2,b+2,1,1);x.fillRect(a+3,b+1,1,1);x.fillRect(a+1,b+3,1,1);x.fillRect(a,b+4,5,1);}
  else if(e.stun>0&&e.stun<5)for(let i=0;i<3;i++){const a=T*6+i*2.1;x.fillStyle='#ffe070';x.fillRect(Math.round(e.x+Math.cos(a)*w*.3),Math.round(Y-2+Math.sin(a)*3),2,2);}
  if(e.thief)x.drawImage(gemCv(3),Math.round(e.x-13),Y-18);
  if(e.gold){x.fillStyle='#fffbe0';for(let i=0;i<4;i++){const a=T*3+i*1.6;if(Math.sin(T*9+i*2)>0){const u=Math.round(e.x+Math.cos(a)*18),v=Math.round(e.y-12+Math.sin(a)*12);x.fillRect(u-1,v,3,1);x.fillRect(u,v-1,1,3);}}}}
// 仲間は 少し 小さく、ふちなし（先頭を 見失わない ように）
const ALK=.8;
function drawA(a,sh,T){const x=ctx;if(G.p.digT>0){x.fillStyle='#5a3a1e';x.beginPath();x.ellipse(a.x,a.y,10,5,0,0,TAU);x.fill();x.fillStyle='#a06c3a';x.beginPath();x.ellipse(a.x,a.y-2,7,4,0,0,TAU);x.fill();return;}
  const wp=a.mv?((a.walk|0)%2):0;let pose={};if(a.down)pose={eye:'closed',low:3};else if(a.mv)pose={walk:true,wp,bob:wp?-1:0};if(a.hurt>0)pose.eye='strain';if(G.st==='win')pose={eye:'happy',bob:(T*5+a.i|0)%2};
  const jb=a.jobs[a.jobs.length-1],s=cached('al|'+a.ch+jb+a.face+JSON.stringify(pose),()=>scaleCv(heroSprite(a.ch,'side',pose,a.face<0,jb),ALK));let z=a.pop>0?Math.sin(a.pop/.35*Math.PI)*16:0,bx=0,by=0;if(a.bump>0){const k=Math.sin(a.bump/.2*Math.PI)*8;bx=a.bx*k;by=a.by*k*.6;}
  x.drawImage(sh,Math.round(a.x-13),Math.round(a.y-3),26,8);if(!a.down)jobAura(a,sh,T,s,Math.round(a.x-19+bx+(a.face<0?-3:3)),Math.round(a.y-s.height+3-z+by),0);if(a.down)x.globalAlpha=.7;x.drawImage(s,Math.round(a.x-19+bx+(a.face<0?-3:3)),Math.round(a.y-s.height+3-z+by));x.globalAlpha=1;
  if(a.down){ring(a.x,a.y-4,38,'#8ad8ff',1.5,.5+.3*Math.sin(T*5));for(let i=0;i<3;i++){const q=T*4+i*2.1;star(a.x+Math.cos(q)*13,a.y-26+Math.sin(q)*4,2);}}}
const X0=(p,bx)=>Math.round(p.x-24+bx+(p.face<0?-4:4)),Y0=(p,s,z,by)=>Math.round(p.y-s.height+4-z+by);
// 職業の ききめが 出ている あいだの 見た目（先頭も 仲間も 同じ）
function jobAura(a,sh,T,s,X,Y,lead){const x=ctx,sc=(c,o,dx,dy)=>{x.globalAlpha=o;x.drawImage(cached('au|'+c+a.ch+a.jobs.join()+a.face+lead+s.width+(a.mv?(a.walk|0)%2:2),()=>silhouette(s,c)),X+dx,Y+dy);x.globalAlpha=1;};
  if(G.f.dan&&a.mv)for(let i=3;i>0;i--)sc('#ff9ad0',.34-i*.08,Math.round(-G.p.dx*i*9),Math.round(-G.p.dy*i*9));
  if(a.shadow>0||a.J&&a.J.kNin)sc('#2a2050',a.shadow>0?.85:.4,a.face<0?30:-30,4);
  const gl=raging()?'#ff3a2a':a.gold>0?'#ffd34d':singing()?'#ffe9a0':null;if(gl){const o=.55+.3*Math.sin(T*14);for(const [u,v] of [[-2,0],[2,0],[0,-2],[0,2]])sc(gl,o,u,v);}
  if(G.f.kAtk&&(G.run||0)>.5)for(let i=0;i<5;i++){const h=5+((T*22+i*4)%8);x.fillStyle=i%2?'#ffe066':'#ff7a2a';x.fillRect(Math.round(a.x-G.p.dx*8+(i-2)*7),Math.round(a.y-2-h),4,h);}
  if(singing()&&a.J&&a.J.sin)for(let i=0;i<3;i++){const q=(T*.6+i*.33)%1;x.globalAlpha=1-q;note(a.x+Math.sin(T*3+i*2)*16,a.y-22-q*26,'#ffe070');x.globalAlpha=1;}
  if(a.shout>0){x.strokeStyle='#ff9a4a';x.lineWidth=2;for(const u of [-1,0,1]){x.beginPath();x.moveTo(a.x+u*9,a.y-30);x.lineTo(a.x+u*15,a.y-39);x.stroke();}}}
function drawP(sh,T){const p=G.p,x=ctx;if(p.digT>0){x.fillStyle='#5a3a1e';x.beginPath();x.ellipse(p.x,p.y,13,6,0,0,TAU);x.fill();x.fillStyle='#b07a44';x.beginPath();x.ellipse(p.x,p.y-3,10,5,0,0,TAU);x.fill();for(let i=0;i<3;i++){x.fillStyle='#8a5a32';x.fillRect(Math.round(p.x+(R01()-.5)*18),Math.round(p.y-6-R01()*8),2,2);}return;}
  const mv=p.mv>.15,wp=mv?((p.walk|0)%2):0;let pose={};if(mv)pose={walk:true,wp,bob:wp?-1:0};else if((T%3.4)<.14)pose={eye:'closed'};if(p.hurt>0)pose.eye='strain';if(G.st==='win')pose={eye:'happy',bob:(T*5|0)%2};if(G.st==='lose')pose={eye:'closed',low:3};
  const jb=p.jobs[p.jobs.length-1],s=heroSprite(G.ch,'side',pose,p.face<0,jb);let z=p.pop>0?Math.sin(p.pop/.35*Math.PI)*22:0,bx=0,by=0;if(p.bump>0){const k=Math.sin(p.bump/.2*Math.PI)*9;bx=p.bx*k;by=p.by*k*.6;}
  x.drawImage(sh,Math.round(p.x-16),Math.round(p.y-4));
  jobAura(p,sh,T,s,X0(p,bx),Y0(p,s,z,by),1);
  // いつも 見つけられる ように うすい 白の ふち
  const o=cached('o|'+G.ch+jb+p.face+JSON.stringify(pose),()=>silhouette(s,'#fff6dc')),X=Math.round(p.x-24+bx+(p.face<0?-4:4)),Y=Math.round(p.y-s.height+4-z+by);
  if(p.inv>0&&G.st==='play'&&(T*16|0)%2)x.globalAlpha=.45;for(const [a,b] of [[-1,0],[1,0],[0,-1]])x.drawImage(o,X+a,Y+b);x.drawImage(s,X,Y);x.globalAlpha=1;}
function drawFx(f){const x=ctx,k=f.t/f.T,GA=f.al?.5:1;switch(f.k){
  case 'star':{const e=1-(1-k)**2,X=f.x+f.vx*e*.5,Y=f.y+f.vy*e*.5+k*k*30,s=k<.7?3:2;x.globalAlpha=1-k*k;x.fillStyle=f.c;x.fillRect(Math.round(X-s/2),Math.round(Y-s*1.5),s,s*3);x.fillRect(Math.round(X-s*1.5),Math.round(Y-s/2),s*3,s);x.globalAlpha=1;break;}
  case 'gain':{const e=Math.min(1,k*6),s=e<1?24*(1.6-e*.6):24,Y=f.y-18*Math.min(1,k*3)-(k>.75?(k-.75)*40:0);x.globalAlpha=k>.75?1-(k-.75)/.25:1;x.fillStyle='rgba(255,240,170,.35)';x.beginPath();x.arc(f.x,Y,16+Math.sin(f.t*12)*2,0,TAU);x.fill();x.drawImage(icon(f.ic),Math.round(f.x-s/2),Math.round(Y-s/2),s,s);x.globalAlpha=1;break;}
  case 'die':x.globalAlpha=GA*1-GA*k;x.drawImage(f.m.f[f.f],Math.round(f.x-f.m.w/2+f.vx*k*.3),Math.round(f.y-f.m.h*(1-k*.6)-k*6),f.m.w,Math.max(1,f.m.h*(1-k*.6)));x.globalAlpha=1;break;
  case 'ring':ring(f.x,f.y,f.r*(1-(1-k)**3),f.c,5*(1-k)+1,1-k);ring(f.x,f.y,f.r*.8*(1-(1-k)**3),'#fff',2,(1-k)*.7);break;
  case 'boom':{const r=f.r*(.4+.6*Math.sqrt(k));x.globalAlpha=GA*(1-k)*.72;x.fillStyle=f.c===2?'#7a3ac8':f.c?'#a07a4e':'#ff7a2a';x.beginPath();x.arc(f.x,f.y,r,0,TAU);x.fill();x.fillStyle=f.c===2?'#d8a0ff':f.c?'#d8b07a':'#ffd050';x.beginPath();x.arc(f.x,f.y,r*.68*(1-k*.4),0,TAU);x.fill();x.fillStyle='#fffbe0';x.beginPath();x.arc(f.x,f.y,r*.36*(1-k),0,TAU);x.fill();x.globalAlpha=1;break;}
  case 'spike':{const h=f.r*1.35*Math.min(1,k*5)*(k>.6?1-(k-.6)/.4:1);x.globalAlpha=GA*.85;for(const [o,m,w] of [[-.55,.6,.5],[.5,.7,.5],[0,1,.7]]){const X=f.x+o*f.r,H=h*m,W=f.r*w;x.fillStyle='#3a2412';x.beginPath();x.moveTo(X-W/2-1,f.y+2);x.lineTo(X,f.y-H-2);x.lineTo(X+W/2+1,f.y+2);x.fill();x.fillStyle=f.ev?'#d8783a':'#b8844a';x.beginPath();x.moveTo(X-W/2,f.y+1);x.lineTo(X,f.y-H);x.lineTo(X+W/2,f.y+1);x.fill();x.fillStyle=f.ev?'#ffd08a':'#f0c890';x.beginPath();x.moveTo(X-W/2,f.y+1);x.lineTo(X,f.y-H);x.lineTo(X-W*.12,f.y+1);x.fill();}x.globalAlpha=1;break;}
  case 'pop':{x.globalAlpha=GA*(1-k*k);const r=f.r*.5;for(let i=0;i<4;i++){const a=i*1.57+.6;x.fillStyle='#c8a060';x.beginPath();x.arc(f.x+Math.cos(a)*r*.7,f.y+Math.sin(a)*r*.7,r+1,0,TAU);x.fill();}for(let i=0;i<4;i++){const a=i*1.57+.6;x.fillStyle='#fffaf0';x.beginPath();x.arc(f.x+Math.cos(a)*r*.7,f.y+Math.sin(a)*r*.7,r,0,TAU);x.fill();}x.globalAlpha=1;break;}
  case 'claw':{const cols=f.ev?['#7cf0ff','#ff8ad8','#fff08a']:['#fff','#ffe8b0','#fff'];const sw=f.all?TAU:2.3,a0=f.a-sw/2;x.globalAlpha=GA*(1-k*k);for(let i=0;i<3;i++){const r=f.r*(.62+i*.17),q=a0+sw*Math.min(1,k*1.7);x.strokeStyle=cols[i];x.lineWidth=(3.4-i*.4)*(1-k*.6);x.beginPath();x.arc(f.x,f.y,r,Math.max(a0,q-sw*.8),q);x.stroke();}x.globalAlpha=1;break;}
  case 'rump':{x.globalAlpha=GA*(1-k)*.85;const w=f.ev?Math.PI:1.35,r=f.r*(.35+.65*Math.sqrt(k));for(const [m,c,l] of [[1,'#ffd27a',6],[.82,'#fff8e0',3],[.62,'#e8a050',3]]){x.strokeStyle=c;x.lineWidth=l*(1-k)+1;x.beginPath();x.arc(f.x,f.y,r*m,f.a-w,f.a+w);x.stroke();}for(let i=0;i<6;i++){const a=f.a+(i/5-.5)*w*1.8;star(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,3);}x.globalAlpha=1;break;}
  case 'bolt':{if(k>.9)return;const rr=rng(f.s);let X=f.x+rr()*30-15,Y=f.y-230;const pts=[[X,Y]];while(Y<f.y-20){Y+=16+rr()*14;X=f.x+(rr()-.5)*26*((f.y-Y)/120+.3);pts.push([X,Math.min(Y,f.y)]);}pts.push([f.x,f.y]);x.globalAlpha=GA*1-GA*k;for(const [c,w] of [[f.ev?'#c86aff':'#ffb020',6],['#fff6c0',3],['#ffffff',1]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();}x.fillStyle='#fff6c0';x.beginPath();x.ellipse(f.x,f.y,16*(1-k)+4,7*(1-k)+2,0,0,TAU);x.fill();x.globalAlpha=1;break;}
  case 'curse':{const r=f.r*(.3+.7*Math.sqrt(k));x.globalAlpha=(1-k)*.6;x.fillStyle='#8a2ac8';x.beginPath();x.arc(f.x,f.y,r,0,TAU);x.fill();x.fillStyle='#e8a0ff';for(let i=0;i<8;i++){const a=i/8*TAU;x.fillRect(Math.round(f.x+Math.cos(a)*r-2),Math.round(f.y+Math.sin(a)*r-2),4,4);}x.globalAlpha=1;break;}
  case 'meteor':{const q=1-k,X=f.x+q*120,Y=f.y-q*330;ctx.fillStyle='rgba(255,120,40,.28)';x.beginPath();x.ellipse(f.x,f.y,60*k,50*k,0,0,TAU);x.fill();for(let i=5;i>0;i--){x.globalAlpha=.16*(6-i);x.fillStyle=i%2?'#ff9a2a':'#ff5a1a';x.beginPath();x.arc(X+i*7,Y-i*19,15-i*1.5,0,TAU);x.fill();}x.globalAlpha=1;x.fillStyle='#3a2018';x.beginPath();x.arc(X,Y,15,0,TAU);x.fill();x.fillStyle='#8a5a3a';x.beginPath();x.arc(X-3,Y-3,9,0,TAU);x.fill();x.fillStyle='#ffb04a';x.fillRect(X+3,Y+4,5,4);x.fillRect(X-9,Y+3,4,4);break;}
  case 'arc':x.globalAlpha=GA*1-GA*k;x.strokeStyle='#d8a0ff';x.lineWidth=2;x.beginPath();x.moveTo(f.x,f.y);x.lineTo((f.x+f.x2)/2+(R01()-.5)*16,(f.y+f.y2)/2+(R01()-.5)*16);x.lineTo(f.x2,f.y2);x.stroke();x.globalAlpha=1;break;}}
function star(a,b,r){ctx.fillStyle='#fff6b0';a=Math.round(a);b=Math.round(b);ctx.fillRect(a-r,b,r*2+1,1);ctx.fillRect(a,b-r,1,r*2+1);ctx.fillRect(a-1,b-1,3,3);}
// 画面の 外の 宝箱・ぬし・金の ハリモグラの 方向
function arrows(){const L=G.items.filter(i=>i.k==='chest').map(i=>[i,'#ffd34d']);for(const e of G.en)if(e.boss)L.push([e,'#ff5a4a']);else if(e.gold||e.thief)L.push([e,'#fff2a0']);for(const o of G.rk)L.push([o,'#ffc02a']);for(const a of G.m)if(a.down)L.push([a,'#8ad8ff']);
  for(const [o,c] of L){const X=o.x-CAM.x,Y=o.y-12-CAM.y;if(X>8&&X<VW-8&&Y>70&&Y<VH-8)continue;const a=Math.atan2(Y-VH/2,X-VW/2),k=Math.min((VW/2-20)/Math.abs(Math.cos(a)||.01),(VH/2-(Math.sin(a)<0?84:24))/Math.abs(Math.sin(a)||.01));ctx.save();ctx.translate(VW/2+Math.cos(a)*k,VH/2+Math.sin(a)*k);ctx.rotate(a);for(const [f,s] of [['#1a0f0a',11],[c,8]]){ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(-s*.7,-s*.8);ctx.lineTo(-s*.3,0);ctx.lineTo(-s*.7,s*.8);ctx.fill();}ctx.restore();}}

// ユーカリの葉で 起きあがる：まわりが 暗く なり、葉が うずを まいて 集まり、はじける
function drawLeafUp(x,t){if(t<0||t>1.7)return;const X=G.p.x-CAM.x,Y=G.p.y-14-CAM.y,a=t<.15?t/.15:t<.8?1:Math.max(0,1-(t-.8)/.5),R=Math.max(VW,VH);
  const q=x.createRadialGradient(X,Y,34,X,Y,R*.6);q.addColorStop(0,'rgba(120,220,160,'+.12*a+')');q.addColorStop(.25,'rgba(10,50,34,'+.5*a+')');q.addColorStop(1,'rgba(4,20,16,'+.86*a+')');x.fillStyle=q;x.fillRect(0,0,VW,VH);
  const n=SET.calm?10:22,o=t<.75,u=o?t/.75:(t-.75)/.95;for(let i=0;i<n;i++){const b=i/n*TAU+(o?u*u*5:5+u*.8),r=o?(1-u*u)*(130+i%4*26)+20:20+(1-(1-u)**3)*(190+i%5*34),s=rot('lfu',icon('leaf'),b*2+i);x.globalAlpha=o?Math.min(1,t*6):1-u;x.drawImage(s,Math.round(X+Math.cos(b)*r-s.width/2),Math.round(Y+Math.sin(b)*r*.8-s.height/2));}
  if(t<1.1){const k=Math.min(1,t*5),z=40*k;x.globalAlpha=t>.9?1-(t-.9)/.2:1;x.drawImage(icon('leaf'),Math.round(X-z/2),Math.round(Y-40-z/2-k*8),z,z);}x.globalAlpha=1;}

// 「レベル アップ！」の 文字（ロゴと 同じ 作り方：1ピクセルずつ 縁と 色を ぬる）
let lvTxtCv=null;
function lvTxt(){if(lvTxtCv)return lvTxtCv;const W=190,H=34,F='"Hiragino Sans","Noto Sans JP","Yu Gothic",system-ui,sans-serif',t=mk(W,H).getContext('2d');t.fillStyle='#fff';t.textAlign='center';t.textBaseline='middle';t.font='900 24px '+F;t.fillText('レベル アップ！',W/2,H/2+1);
  const d=t.getImageData(0,0,W,H).data,m=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>120,nr=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(m(x+i,y+j))return 1;return 0;};const c=mk(W,H+2),g=c.getContext('2d'),P=(x,y,f)=>{g.fillStyle=f;g.fillRect(x,y,1,1);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(nr(x,y,2))P(x,y+2,'#1a0c00');}for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!m(x,y)&&nr(x,y,2))P(x,y,'#6a3200');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m(x,y)){const k=(y-6)/22;P(x,y,!m(x,y-1)?'#ffffff':k<.3?'#fff8c8':k<.55?'#ffe060':k<.8?'#ffb020':'#e07a10');}return lvTxtCv=c;}
function drawLvUp(x,t){if(t<0||t>1.6)return;const X=G.p.x-CAM.x,Y=G.p.y-CAM.y,cm=SET.calm;
  // 光の 柱（下から 上へ のびて 細く なる）
  if(t<.9){const k=Math.min(1,t/.12),f=t<.5?1:1-(t-.5)/.4,w=(30+10*Math.sin(t*30))*(t<.5?1:f);x.globalCompositeOperation='lighter';const q=x.createLinearGradient(X-w,0,X+w,0);q.addColorStop(0,'rgba(255,200,80,0)');q.addColorStop(.5,'rgba(255,240,170,'+.75*f+')');q.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=q;x.fillRect(X-w,Y-VH*k,w*2,VH*k+8);
    if(!cm)for(let i=0;i<10;i++){const a=i/10*TAU+t*3,r=(44+i%3*14)*Math.min(1,t*5);x.fillStyle='rgba(255,230,140,'+.35*f+')';x.beginPath();x.moveTo(X,Y-12);x.lineTo(X+Math.cos(a-.08)*r*3,Y-12+Math.sin(a-.08)*r*2);x.lineTo(X+Math.cos(a+.08)*r*3,Y-12+Math.sin(a+.08)*r*2);x.fill();}
    x.globalCompositeOperation='source-over';}
  // 文字が ドンと おりて くる
  const c=lvTxt(),z=Math.min(2.2,VW*.8/190),e=Math.min(1,t/.16),s=z*(e<1?1+(1-e)*1.6:1+Math.max(0,.12-(t-.16))*1.2),a=t>1.2?1-(t-1.2)/.4:1,ty=Math.max(c.height*z/2+30,Y-120-(1-e)*20);
  x.globalAlpha=Math.max(0,a);x.drawImage(c,Math.round(VW/2-c.width*s/2),Math.round(ty-c.height*s/2),Math.round(c.width*s),Math.round(c.height*s));x.globalAlpha=1;}
