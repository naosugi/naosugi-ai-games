// ---- 収穫の 場面：畑で とる ところを 大きく 見せてから、できばえの 画面（cut-in）へ ----
// 作物ごとに とり方が ちがう。
//  ぬく（dig）：ジャガイモ・ラディッシュ・サツマイモ・エダマメ … 3回 ひっぱって、すぽんと ぬける
//  もぐ（pick）：ミニトマト・キュウリ・ナス・シシトウ・イチゴ … のびあがって 1つずつ もぐ
//  かかえる（big）：スイカ・カボチャ … つるを 切って、ころがして、もちあげる
//  おる（corn）：トウモロコシ … とびついて、ぽきっと おる
const HV_KIND={potato:'dig',radish:'dig',satsuma:'dig',edamame:'dig',tomato:'pick',cucumber:'pick',eggplant:'pick',shishito:'pick',strawberry:'pick',melon:'big',pumpkin:'big',corn:'corn'};
const HV_LEAF={potato:['#3f7a30','#5a9a3e'],radish:['#4f9a36','#7ac04a'],satsuma:['#3a6a2a','#6a3a4a'],edamame:['#4a8a32','#8ac060'],tomato:['#3a7a2a','#5aa83a'],
  cucumber:['#2f6a2a','#4f9a36'],eggplant:['#3a6a3a','#5a4a6a'],shishito:['#3a7a2a','#6ac040'],strawberry:['#2f7a2a','#4f9a36'],melon:['#3a7a2a','#5a9a3e'],pumpkin:['#3a6a2a','#5a8a3a'],corn:['#5a8a2a','#c8b850']};
const HV_SAY={dig:'すぽん！',pick:'ぽん！',big:'よいしょ！',corn:'ぽきっ！'};
function harvestScene(h){return new Promise(res=>{
  const kind=HV_KIND[h.crop]||'dig',LF=HV_LEAF[h.crop]||HV_LEAF.potato;
  const el=document.createElement('div');el.className='cutin hvs';
  el.innerHTML='<div class="hv-box"><canvas width="160" height="112"></canvas><div class="ci-tap">タップで とばす</div></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,hh,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(hh));};
  const ell=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const ic=document.createElement('canvas');ic.width=20;ic.height=20;iconCanvas(ic,h.crop);
  const gold=h.rank==='S'||h.rank==='A';
  const N=Math.max(1,Math.min(kind==='big'?1:kind==='corn'?2:6,h.n));
  const GY=84,PX=104; // 地面の 高さ、株の 位置
  const WS=sprite({},'side'),WW=WS.width,WH=WS.height; // ウォンバットの 大きさ
  const T_END={dig:2.5,pick:1.2+N*.32,big:2.7,corn:2.2}[kind];
  const t0=performance.now();let done=false,said=-1,last=-1;
  const beat=(k,fn)=>{if(last<k){last=k;fn();}};
  const finish=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.remove();res();},180);};
  el.onclick=()=>{sfx('tap');finish();};
  // ---- 絵の 部品 ----
  const bg=t=>{for(let y=0;y<GY;y++){x.fillStyle=mix('#9fd4f0','#eef6f2',y/GY);x.fillRect(0,y,160,1);}
    for(let X=0;X<160;X++){const hh=66+Math.round(Math.sin(X*.05+.6)*4);R(X,hh,1,GY-hh,'#8aac6a');}
    R(0,GY-6,160,6,'#7cb256');R(0,GY,160,28,'#7a5232');R(0,GY,160,2,'#9a6e44');
    for(let k=0;k<26;k++)R((k*37)%160,GY+4+(k*11)%22,2,1,'#5e3e24');
    // かご
    R(10,GY-14,24,14,'#b8864a');R(10,GY-14,24,2,'#d8a868');for(let k=0;k<4;k++)R(12+k*6,GY-12,1,12,'#8a6030');R(8,GY-15,28,2,'#8a6030');};
  const leaves=(cx,by,s,sway)=>{for(let k=0;k<7;k++){const a=(k-3)*.42+sway,l=(10+(k%3)*4)*s;x.strokeStyle=LF[0];x.lineWidth=1;x.beginPath();x.moveTo(cx,by);x.lineTo(cx+Math.sin(a)*l,by-Math.cos(a)*l);x.stroke();
    ell(cx+Math.sin(a)*l,by-Math.cos(a)*l,4*s,2.6*s,k%2?LF[0]:LF[1]);}};
  const crop=(cx,cy,sc,rot)=>{x.save();x.translate(Math.round(cx),Math.round(cy));if(rot)x.rotate(rot);x.drawImage(ic,0,0,20,20,-10*sc,-10*sc,20*sc,20*sc);x.restore();
    if(gold&&!G.reduce&&((performance.now()/120+cx)|0)%7===0)R(cx+4*sc,cy-6*sc,2,2,'#ffffff');};
  const womb=(wx,pose,sq)=>{const s=sprite(pose||{},'side');const w=s.width,hh=s.height-(sq||0);x.drawImage(s,Math.round(wx-w/2),Math.round(GY+2-hh),w,hh);};
  const word=(t,a)=>{if(a<=0)return;x.globalAlpha=Math.min(1,a);x.font='bold 15px sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#3a2618';x.strokeText(HV_SAY[kind],112,26);x.fillStyle='#fff6c0';x.fillText(HV_SAY[kind],112,26);x.textAlign='left';x.globalAlpha=1;};
  const dust=[];const puff=(px,py,n,c)=>{for(let k=0;k<n;k++)dust.push({x:px,y:py,vx:(Math.random()-.5)*2.4,vy:-Math.random()*1.8,l:1,c:c||'#c8a878'});};
  const drawDust=()=>{for(const d of dust){d.x+=d.vx;d.y+=d.vy;d.vy+=.08;d.l-=.03;if(d.l>0){x.globalAlpha=d.l;R(d.x,d.y,2,2,d.c);x.globalAlpha=1;}}};
  const toBasket=(k,sx,sy,t)=>{const d=clamp(t,0,1),tx=16+(k%3)*6,ty=GY-16-Math.floor(k/3)*3;return [sx+(tx-sx)*d,sy+(ty-sy)*d-Math.sin(d*Math.PI)*26];};
  // ---- 場面ごと ----
  const scene={
    dig(t){
      const pulls=clamp(Math.floor((t-.5)/.32),0,3),up=t>1.5;
      const tug=t>.5&&t<1.5?Math.max(0,Math.sin(((t-.5)%.32)/.32*Math.PI)):0;
      if(t>.5&&t<1.5)beat(pulls,()=>{sfx('dig');puff(PX,GY,6);});
      // 株
      let py=GY-pulls*1.5-tug*2,rot=0,px=PX;
      if(up){const k=clamp((t-1.5)/.45,0,1);px=PX-k*22;py=GY-Math.sin(k*Math.PI*.8)*46-k*8;rot=-k*.7;beat(10,()=>{sfx('harvest');puff(PX,GY,16,'#8a6a4a');said=t;});}
      if(!up)R(PX-12,GY-1,24,3,'#5e3e24');
      // ウォンバット：ひっぱると うしろへ たおれぎみ（株より 先に かいて、ぬけた 株が 手前に 見えるように）
      const wx=Math.min(PX-WW/2-4,30+t*90)-tug*3-(up?clamp((t-1.5)/.2,0,1)*4:0);
      womb(wx,t<.5?{walk:true,wp:Math.floor(t*8)%2}:up?{eye:'happy'}:{eye:'strain'},Math.round(tug*3));
      x.save();x.translate(px,py);x.rotate(rot);leaves(0,0,1.1,Math.sin(t*14)*tug*.2);
      // 根と 実（ひっぱるほど 見えてくる）
      const show=up?1:pulls/4;R(-1,0,2,6+show*4,'#c8a878');const big=h.crop==='radish'?1.2:.75;
      const fall=up?clamp((t-1.95)/.5,0,1):0;
      const hang=h.crop==='radish'?[[0,9]]:h.crop==='edamame'?[[-6,-6],[5,-9],[-2,-12],[7,-4]]:h.crop==='satsuma'?[[-7,10],[2,12],[9,9]]:[[-8,9],[-2,12],[5,9],[10,12]];
      if(show>0)hang.forEach(([a,b],k)=>{if(fall>0&&k<N)return;x.globalAlpha=up?1:Math.min(1,show*1.4);crop(a,b,big,0);x.globalAlpha=1;});
      x.restore();
      if(fall>0)for(let k=0;k<N;k++){const [a,b]=toBasket(k,px,py+8,fall-k*.04);crop(a,b,.55,fall*4);}
      word(t,said>0?1.2-(t-said)*1.4:0);},
    pick(t){
      // 支柱と 株
      R(PX+10,GY-46,2,46,'#a8783a');x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(PX,GY);x.quadraticCurveTo(PX+6,GY-24,PX+4,GY-44);x.stroke();
      for(let k=0;k<5;k++)ell(PX+(k%2?10:-4),GY-8-k*8,5,3,k%2?LF[1]:LF[0]);
      const spots=[[-6,-14],[12,-20],[-4,-28],[14,-32],[2,-38],[-8,-22]];
      const reach=t>.4?Math.min(1,(t-.4)/.25):0;
      for(let k=0;k<N;k++){const tk=.75+k*.32,d=(t-tk)/.55,[a,b]=spots[k];
        if(d<0){const sh=t>tk-.12?Math.sin(t*60)*1:0;crop(PX+a+sh,GY+b,.5,0);}
        else{if(d<1)beat(k,()=>{sfx('pick');puff(PX+a,GY+b,4,LF[1]);said=t;});const [cx,cy]=toBasket(k,PX+a,GY+b,d);crop(cx,cy,.5,d*5);}}
      const wx=Math.min(PX-WW/2-2,30+t*90);
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:{eye:said>0&&t-said<.25?'happy':'strain'},-Math.round(reach*4));
      word(t,said>0?1-(t-said)*2:0);},
    big(t){
      // つる
      x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(150,GY-2);x.quadraticCurveTo(130,GY-8,PX+14,GY-4);x.stroke();
      for(let k=0;k<4;k++)ell(150-k*12,GY-6-(k%2)*3,5,3,LF[k%2]);
      const cut=t>.7;if(cut)beat(1,()=>{sfx('pick');puff(PX+14,GY-6,6,LF[1]);});
      const roll=t>1.0&&t<1.7?(t-1.0)/.7:t>=1.7?1:0,lift=t>1.8?clamp((t-1.8)/.35,0,1):0;
      if(roll>0&&roll<1)beat(2,()=>sfx('dig'));
      if(lift>0)beat(3,()=>{sfx('harvest');said=t;});
      const wx=Math.min(PX-WW/2-14,30+t*90);
      const rx=PX+4-roll*10,ry=GY-12;
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:lift>0?{eye:'happy'}:{eye:'strain'},lift>0?0:Math.round(Math.abs(Math.sin(t*12))*2));
      if(lift>0){const hx=rx+(wx+4-rx)*lift,hy=ry+(GY-WH+4-ry)*lift-Math.sin(lift*Math.PI)*10;crop(hx,hy,1.3,0);}
      else crop(rx,ry,1.3,-roll*Math.PI*2);
      word(t,said>0?1.2-(t-said)*1.4:0);},
    corn(t){
      // 背の 高い くき
      R(PX,GY-60,3,60,'#6a9a3a');for(let k=0;k<5;k++){x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(PX+1,GY-10-k*10);x.lineTo(PX+1+(k%2?14:-14),GY-18-k*10);x.stroke();}
      R(PX-2,GY-64,7,4,'#d8c880');
      const jump=t>.5&&t<1.3?Math.sin((t-.5)/.8*Math.PI):0;
      for(let k=0;k<N;k++){const tk=.9+k*.45,d=(t-tk)/.6,ax=PX+(k?6:-4),ay=GY-34-k*10;
        if(d<0)crop(ax,ay,.6,k?.5:-.5);else{if(d<1)beat(k,()=>{sfx('pick');said=t;puff(ax,ay,5,'#c8b850');});const [cx,cy]=toBasket(k,ax,ay,d);crop(cx,cy,.6,d*4);}}
      const wx=Math.min(PX-WW/2,30+t*90);
      x.save();x.translate(0,-jump*20);womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:jump>0?{eye:'strain'}:{eye:'happy'},0);x.restore();
      word(t,said>0?1-(t-said)*1.6:0);},
  };
  const loop=()=>{if(done)return;const t=(performance.now()-t0)/1000;
    bg(t);scene[kind](t);drawDust();
    if(t>T_END){finish();return;}
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
});}
