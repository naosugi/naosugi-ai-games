// ---- 収穫の 場面：畑で とる ところを 大きく 見せてから、できばえの 画面（cut-in）へ ----
// 農作業は 本物の やり方に あわせる（DESIGN.md「収穫の 場面」）。ウォンバットは 前足で 土を 掘るのが とくい
//  ジャガイモ：まわりを 掘る → 茎を もって 抜く → 土に のこった 芋を さがす
//  サツマイモ：つるを 切る → 広く 掘る → 芋を 掘りだす（折れやすい）
//  ラディッシュ：葉の 根もとを もって 抜く（かるく 抜ける）
//  エダマメ：株を 抜く → さやを もぐ
//  ミニトマト・イチゴ：ヘタの 上で つまんで とる
//  キュウリ・ナス・シシトウ：はさみで 切る
//  スイカ・カボチャ：つるを はさみで 切る → かかえて はこぶ
//  トウモロコシ：実を 下へ 折って もぐ
const HV_KIND={potato:'potato',satsuma:'satsuma',radish:'radish',edamame:'edamame',pea:'twist',peanut:'potato',tomato:'twist',strawberry:'twist',cucumber:'snip',eggplant:'snip',shishito:'snip',melon:'big',pumpkin:'big',corn:'corn'};
const HV_LEAF={potato:['#3f7a30','#5a9a3e'],radish:['#4f9a36','#7ac04a'],satsuma:['#3a6a2a','#6a3a4a'],edamame:['#4a8a32','#8ac060'],peanut:['#4a8a32','#6aa848'],pea:['#4a9a2e','#7ac050'],tomato:['#3a7a2a','#5aa83a'],
  cucumber:['#2f6a2a','#4f9a36'],eggplant:['#3a6a3a','#5a4a6a'],shishito:['#3a7a2a','#6ac040'],strawberry:['#2f7a2a','#4f9a36'],melon:['#3a7a2a','#5a9a3e'],pumpkin:['#3a6a2a','#5a8a3a'],corn:['#5a8a2a','#c8b850']};
// とりどきの ジャガイモは 葉や 茎が 黄色く かれている
const HV_RIPE_LEAF={potato:['#a89a4a','#8a7a3a']};
// ---- 抜く 株（序章の 毒草＝ジャガイモと 同じ 絵。src/story.js でも 使う）----
// o: {ox,oy,rot,roots（根が 見える）,skip（根から はなれた 数）,leaf（葉の 色）}
const PULL_HANG={potato:[[-8,6],[-2,9],[4,6],[9,9]],radish:[[0,8]],satsuma:[[-9,9],[0,12],[9,9]],edamame:[[-10,-14],[-4,-20],[4,-16],[10,-12]]};
function pullPlant(x,ic,crop,o){
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const L=o.leaf||(crop==='potato'?['#4f8a3a','#3f7a30']:(HV_LEAF[crop]||HV_LEAF.potato).slice().reverse());
  x.save();x.translate(o.ox,o.oy);if(o.rot)x.rotate(o.rot);
  const lsc=crop==='radish'?.7:1; // ラディッシュは 葉が 小さい
  x.save();x.scale(lsc,lsc);
  for(let k=0;k<7;k++){const bx=-16+k*5;R(bx,-22+(k%3)*4,1,20,o.leaf?'#7a6a3a':'#3a6a2a');x.fillStyle=k%2?L[0]:L[1];x.beginPath();x.ellipse(bx+2,-24+(k%3)*4,5,3,0,0,7);x.fill();}
  if(crop==='potato'&&!o.leaf){R(-12,-30,2,2,'#f4f0ff');R(-2,-34,2,2,'#f4f0ff');R(10,-31,2,2,'#f4f0ff');}
  x.restore();
  if(crop==='edamame')PULL_HANG.edamame.forEach(([a,b],k)=>{if(k<(o.skip||0))return;x.drawImage(ic,0,0,ic.width,ic.height,a-5,b-4,10,10);});
  if(o.roots){R(-1,-2,2,8,'#c8a878');R(-5,4,10,1,'#c8a878');const sz=crop==='radish'?18:crop==='satsuma'?14:12;
    if(crop!=='edamame')(PULL_HANG[crop]||PULL_HANG.potato).forEach(([a,b],k)=>{if(k<(o.skip||0))return;x.drawImage(ic,0,0,ic.width,ic.height,a-sz/2,b-sz/3,sz,sz);});}
  x.restore();
}
function harvestScene(h){return new Promise(res=>{
  const HOW=CROPS[h.crop].how,kind=h.plant?(HOW==='たねいも'?'p_imo':HOW==='たね'?'p_seed':'p_nae'):(HV_KIND[h.crop]||'potato'),LF=HV_LEAF[h.crop]||HV_LEAF.potato;
  const el=document.createElement('div');el.className='cutin hvs';
  el.innerHTML='<div class="hv-box"><canvas width="160" height="112"></canvas><div class="hv-btns"><button class="go" data-p></button><button data-s>とばす</button></div></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,hh,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(hh));};
  const ell=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  // 実は 収穫物の 絵（できばえ 別）。植える ときは できばえが ないので B
  const ic=produceSprite(h.crop,h.plant?'B':(h.rank||'B'),24);
  const gold=h.rank==='S'||h.rank==='A';
  const GY=84,PX=104; // 地面の 高さ、株の 位置
  const WS=sprite({},'side'),WW=WS.width;
  const t0=performance.now();let done=false;
  const now=()=>performance.now();
  const finish=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.remove();res();try{questCheck();}catch(e){}},180);};
  // ---- 絵の 部品 ----
  const bg=()=>{for(let y=0;y<GY;y++){x.fillStyle=mix('#9fd4f0','#eef6f2',y/GY);x.fillRect(0,y,160,1);}
    for(let X=0;X<160;X++){const hh=66+Math.round(Math.sin(X*.05+.6)*4);R(X,hh,1,GY-hh,'#8aac6a');}
    R(0,GY-6,160,6,'#7cb256');R(0,GY,160,28,'#7a5232');R(0,GY,160,2,'#9a6e44');
    for(let k=0;k<26;k++)R((k*37)%160,GY+4+(k*11)%22,2,1,'#5e3e24');};
  const basket=()=>{R(10,GY-14,24,14,'#b8864a');R(10,GY-14,24,2,'#d8a868');for(let k=0;k<4;k++)R(12+k*6,GY-12,1,12,'#8a6030');R(8,GY-15,28,2,'#8a6030');};
  const crop=(cx,cy,sc,rot)=>{x.save();x.translate(Math.round(cx),Math.round(cy));if(rot)x.rotate(rot);x.drawImage(ic,0,0,24,24,-10*sc,-10*sc,20*sc,20*sc);x.restore();
    if(gold&&!G.reduce&&((now()/120+cx)|0)%9===0)R(cx+4*sc,cy-6*sc,2,2,'#ffffff');};
  // かごへ：低い 弧で 入れる（なげない）
  const toBasket=(k,sx,sy,t)=>{const d=clamp(t,0,1),tx=16+(k%3)*6,ty=GY-16-Math.floor(k/3)*3;return [sx+(tx-sx)*d,sy+(ty-sy)*d-Math.sin(d*Math.PI)*10];};
  const inBasket=(n,sc)=>{for(let k=0;k<n;k++)crop(16+(k%3)*6,GY-16-Math.floor(k/3)*3,sc||.5,0);};
  const womb=(wx,pose,sq,lift)=>{const s=sprite(pose||{},'side');const w=s.width,hh=s.height-(sq||0);x.drawImage(s,Math.round(wx-w/2),Math.round(GY+2-hh-(lift||0)),w,hh);};
  const dust=[];const puff=(px,py,n,c,dir)=>{for(let k=0;k<n;k++)dust.push({x:px,y:py,vx:(dir||0)*(1+Math.random()*1.5)+(Math.random()-.5)*1.4,vy:-Math.random()*1.8-.4,l:1,c:c||'#8a6a4a'});};
  const drawDust=()=>{for(const d of dust){d.x+=d.vx;d.y+=d.vy;d.vy+=.1;d.l-=.03;if(d.l>0){x.globalAlpha=d.l;R(d.x,d.y,2,2,d.c);x.globalAlpha=1;}}};
  const scissors=(sx,sy,open)=>{x.strokeStyle='#9aa4b0';x.lineWidth=1.5;const a=open?.5:.1;
    for(const s of [-1,1]){x.beginPath();x.moveTo(sx,sy);x.lineTo(sx-8*Math.cos(a*s),sy-8*Math.sin(a*s));x.stroke();}
    ell(sx+3,sy-2,2,2,'#d84a3a');ell(sx+3,sy+2,2,2,'#d84a3a');};
  const walkX=(t,stop)=>Math.min(stop,30+t*90);
  const ease=v=>v<0?0:v>1?1:v*v*(3-2*v);
  // ---- 手順：ボタンを おすたびに その 作業が 1回 すすむ ----
  const S={step:0,cnt:0,ev:[],busy:false};
  const mark=k=>{S.ev.push({k,t:now()});};
  const last=k=>{for(let i=S.ev.length-1;i>=0;i--)if(S.ev[i].k===k)return S.ev[i].t;return 0;};
  const since=k=>{const t=last(k);return t?(now()-t)/1000:-1;};
  const NS=Math.max(1,Math.min(6,h.n)); // 絵に 出す 数
  let steps=[],scene=()=>{};
  const bp=el.querySelector('[data-p]');
  const label=()=>{const st=steps[S.step];if(!st){bp.disabled=true;bp.textContent='…';return;}const left=st.n-S.cnt;bp.disabled=S.busy;bp.textContent=st.l+(st.n>1?'（あと '+left+'回）':'');};
  bp.onclick=e=>{e.stopPropagation();const st=steps[S.step];if(!st||S.busy)return;S.cnt++;st.f(S.cnt);
    if(S.cnt>=st.n){S.step++;S.cnt=0;if(st.wait){S.busy=true;setTimeout(()=>{S.busy=false;label();},st.wait);}}label();};
  el.querySelector('[data-s]').onclick=e=>{e.stopPropagation();sfx('tap');finish();};
  const end=ms=>{S.busy=true;S.step=99;label();setTimeout(finish,ms);};

  // ===== 植える（植え方ごと。どれも 3か所に 植える ようすで 見せる）=====
  const P3=[PX-22,PX+2,PX+26],per=.35;
  const seq=(k,fn)=>{const g=since(k);if(g<0)return -1;return Math.floor(g/per);}; // いま 何か所目か
  const ridge=()=>{ell(PX+2,GY+1,40,4,'#8a6240');ell(PX+2,GY,36,2,'#9a7048');};
  const walkTo=(t,k)=>{const c=seq(k);return c<0?walkX(t,P3[0]-WW/2-4):P3[Math.min(2,c)]-WW/2-4;};
  const seedling=(sx,sy,a)=>{R(sx,sy-6*a,1,6*a,'#3a7a2a');ell(sx-2,sy-6*a,3*a,2*a,LF[1]);ell(sx+3,sy-5*a,3*a,2*a,LF[0]);};
  if(kind==='p_imo'){
    steps=[{l:'芽を のこして 種いもを 切る',n:1,wait:500,f:()=>{mark('cut');sfx('pick');}},
      {l:'切り口を 下に して 溝に おく',n:1,wait:3*per*1000+200,f:()=>{mark('put');for(let i=0;i<3;i++)setTimeout(()=>sfx('plant'),i*per*1000);}},
      {l:'土を かぶせる',n:1,f:()=>{mark('cover');for(let i=0;i<3;i++)setTimeout(()=>{sfx('dig');puff(P3[i],GY,5);},i*per*1000);end(3*per*1000+600);}}];
    scene=t=>{ridge();R(P3[0]-6,GY-1,P3[2]-P3[0]+12,2,'#5e3e24');basket();
      const cut=since('cut'),put=seq('put'),cov=seq('cover');
      // 種いもは うねの 上で 切る（芽が どちらにも のこるように）
      if(put<0){const sp=cut>=0?Math.min(5,cut*14):0,cx=P3[1];if(cut<0)crop(cx,GY-6,.6,0);else{crop(cx-3-sp,GY-6,.5,0);crop(cx+3+sp,GY-6,.5,0);ell(cx-sp,GY-6,1.5,3,'#f4ecd0');ell(cx+sp,GY-6,1.5,3,'#f4ecd0');}}
      for(let i=0;i<3;i++){if(put<i)continue;if(cov>=i)ell(P3[i],GY-1,6,3,'#7a5232');else crop(P3[i],GY-2,.45,0);}
      const wx=put<0?walkX(t,P3[1]-WW/2-10):walkTo(t,cov>=0?'cover':'put');
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:cov>=2&&since('cover')>1?{eye:'happy'}:{},0);};
  }
  else if(kind==='p_seed'){
    const corn=h.crop==='corn';
    steps=[{l:'溝を つくる',n:1,wait:900,f:()=>{mark('row');sfx('dig');}},
      {l:corn?'2〜3つぶずつ たねを まく':'すじに たねを まく',n:1,wait:3*per*1000+200,f:()=>{mark('sow');for(let i=0;i<3;i++)setTimeout(()=>sfx('plant'),i*per*1000);}},
      {l:'土を かぶせて かるく おさえる',n:1,f:()=>{mark('cover');for(let i=0;i<3;i++)setTimeout(()=>{sfx('dig');puff(P3[i],GY,4);},i*per*1000);end(3*per*1000+600);}}];
    scene=t=>{ridge();basket();
      const row=since('row'),sow=seq('sow'),cov=seq('cover');
      if(row>=0){const k=Math.min(1,row/.8);R(P3[0]-8,GY-1,(P3[2]-P3[0]+16)*k,2,'#5e3e24');}
      for(let i=0;i<3;i++){if(sow<i)continue;const dots=corn?3:6;for(let d=0;d<dots;d++){const sx=P3[i]-6+d*(12/dots);if(cov<i)R(sx,GY-1,1,1,corn?'#e8c840':'#c8a070');}if(cov>=i)R(P3[i]-8,GY-1,16,2,'#7a5232');}
      const wx=sow<0?walkX(t,P3[0]-WW/2-4)+(row>=0?Math.min(1,row/.8)*(P3[2]-P3[0]):0):walkTo(t,cov>=0?'cover':'sow');
      womb(wx,t<.4||(row>=0&&row<.8)?{walk:true,wp:Math.floor(t*8)%2}:cov>=2&&since('cover')>1?{eye:'happy'}:{},0);};
  }
  else if(kind==='p_nae'){
    const satsu=h.crop==='satsuma';
    steps=[{l:satsu?'うねに なえを さす 場所を きめる':'植え穴を 掘る',n:1,wait:3*per*1000+200,f:()=>{mark('hole');for(let i=0;i<3;i++)setTimeout(()=>{sfx('dig');puff(P3[i],GY,4,'#8a6a4a',-1);},i*per*1000);}},
      {l:satsu?'なえを ななめに さしこむ':'根の 土を くずさずに 植える',n:1,wait:3*per*1000+200,f:()=>{mark('nae');for(let i=0;i<3;i++)setTimeout(()=>sfx('plant'),i*per*1000);}},
      {l:'水を たっぷり やる',n:1,f:()=>{mark('water');for(let i=0;i<3;i++)setTimeout(()=>sfx('water'),i*per*1000);end(3*per*1000+700);}}];
    scene=t=>{ridge();basket();
      const ho=seq('hole'),na=seq('nae'),wa=seq('water');
      for(let i=0;i<3;i++){if(ho>=i&&na<i)ell(P3[i],GY,4,2,'#4a3020');
        if(na>=i){if(satsu){x.strokeStyle='#5a7a3a';x.lineWidth=1;x.beginPath();x.moveTo(P3[i]-5,GY+2);x.lineTo(P3[i]+3,GY-6);x.stroke();ell(P3[i]+4,GY-7,3,2,LF[0]);ell(P3[i]+1,GY-4,3,2,LF[1]);}
          else seedling(P3[i],GY-1,1.4);}
        if(wa>=i&&since('water')-i*per<.6){for(let d=0;d<5;d++){const yy=GY-24+((since('water')-i*per)*60+d*6)%22;R(P3[i]-4+d*2,yy,1,2,'#6ab8f0');}}
        if(wa>=i)ell(P3[i],GY,7,2,'rgba(60,40,20,.5)');}
      const wx=ho<0?walkX(t,P3[0]-WW/2-4):walkTo(t,wa>=0?'water':na>=0?'nae':'hole');
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:wa>=2&&since('water')>1?{eye:'happy'}:{},0);};
  }
  // ===== ジャガイモ =====
  else if(kind==='potato'){
    const att=Math.min(3,NS),hid=Math.max(0,NS-att);
    const spots=[[PX-16,GY+8],[PX+14,GY+10],[PX-2,GY+14]].slice(0,hid);let found=0;
    steps=[{l:'まわりを 掘る',n:3,f:()=>{mark('dig');sfx('dig');puff(PX-14,GY-2,8,'#8a6a4a',-1);}},
      {l:'茎を もって 抜く',n:1,wait:1100,f:()=>{mark('pull');sfx('dig');puff(PX,GY,8);}},
      ...(hid?[{l:'土の 中を さがす',n:hid,f:i=>{found=i;mark('find');sfx('pick');puff(spots[i-1][0],spots[i-1][1]-2,6);if(i>=hid)setTimeout(()=>{mark('bask');sfx('harvest');end(1300);},500);}}]
        :[{l:'かごに 入れる',n:1,f:()=>{mark('bask');sfx('harvest');end(1300);}}])];
    scene=t=>{
      const dug=S.ev.filter(e=>e.k==='dig').length,pull=since('pull'),bask=since('bask');
      // うね（土を 寄せた 山）は 掘るほど くずれ、うしろに 土の 山が できる
      const mound=1-dug/3*.7;ell(PX,GY+1,20,6*mound+1,'#8a6240');ell(PX,GY,16,4*mound,'#9a7048');
      if(dug)ell(PX-34,GY+1,4+dug*3,2+dug*1.5,'#8a6240');
      // 掘った 土の 中の 芋（さがすと 見える）
      const finds=S.ev.filter(e=>e.k==='find');
      spots.forEach(([a,b],i)=>{if(bask>=0)return;if(i<found){const k=ease((now()-finds[i].t)/300);crop(a,b-k*4,.55,0);}else if(dug)R(a-3,b-1,6,3,'#6e4a2e');});
      basket();
      const wx=walkX(t,PX-WW/2-6),dg=since('dig');const digging=dg>=0&&dg<.3;
      womb(wx+(digging?Math.sin(dg*40):0),t<.4?{walk:true,wp:Math.floor(t*8)%2}:bask>=0?{eye:'happy'}:digging||(pull>=0&&pull<.6)?{eye:'strain'}:{},digging?2:0);
      // 株：抜くと ゆっくり 上がり、根に 芋が ついて くる → 横に ねかせる
      let oy=GY-2,ox=PX,rot=0,roots=false,skip=0;
      if(pull>=0){const a=ease(pull/.6),b=ease((pull-.6)/.4);oy=GY-2-a*14+b*12;ox=PX+b*30;rot=b*1.45;roots=true;if(pull>.9)skip=att;}
      pullPlant(x,ic,'potato',{ox,oy,rot,roots,skip:Math.min(skip,4),leaf:HV_RIPE_LEAF.potato});
      // 根から はなれた 芋は 足もとに
      const ground=[[PX+6,GY-3],[PX+14,GY-2],[PX+22,GY-3]];
      if(pull>.9&&bask<0)for(let i=0;i<att;i++)crop(ground[i][0],ground[i][1],.55,0);
      if(bask>=0){const all=ground.slice(0,att).concat(spots.map(([a,b])=>[a,b-4]));all.forEach(([a,b],k)=>{const [cx,cy]=toBasket(k,a,b,bask*1.4-k*.08);crop(cx,cy,.55,0);});}
    };
  }
  // ===== サツマイモ =====
  else if(kind==='satsuma'){
    steps=[{l:'つるを 切る',n:1,wait:700,f:()=>{mark('cut');sfx('pick');}},
      {l:'広く 掘る',n:3,f:()=>{mark('dig');sfx('dig');puff(PX-14,GY-2,8,'#8a6a4a',-1);}},
      {l:'そっと 掘りだす',n:1,wait:900,f:()=>{mark('pull');sfx('dig');}},
      {l:'かごに 入れる',n:1,f:()=>{mark('bask');sfx('harvest');end(1300);}}];
    scene=t=>{
      const cut=since('cut'),dug=S.ev.filter(e=>e.k==='dig').length,pull=since('pull'),bask=since('bask');
      ell(PX,GY+1,24,6*(1-dug/3*.6)+1,'#8a6240');if(dug)ell(PX-36,GY+1,4+dug*3,2+dug*1.5,'#8a6240');
      // つる：切ると 右へ ひいて かたづける
      const off=cut>=0?ease((cut-.2)/.5)*80:0;x.globalAlpha=cut>=0?1-ease((cut-.2)/.5):1;
      x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(PX+2+off,GY-4);x.quadraticCurveTo(PX+30+off,GY-12,160+off,GY-6);x.stroke();
      for(let k=0;k<5;k++)ell(PX+12+k*11+off,GY-8-(k%2)*3,4,3,k%2?LF[0]:LF[1]);x.globalAlpha=1;
      if(cut>=0&&cut<.4)scissors(PX+4,GY-6,cut<.15);
      basket();
      const wx=walkX(t,PX-WW/2-6),dg=since('dig'),digging=dg>=0&&dg<.3;
      womb(wx+(digging?Math.sin(dg*40):0),t<.4?{walk:true,wp:Math.floor(t*8)%2}:bask>=0?{eye:'happy'}:digging||(pull>=0&&pull<.8)?{eye:'strain'}:{},digging?2:0);
      // 芋：土の 中から ゆっくり 出てくる（折らないように）
      const tubers=[[PX-8,GY+8],[PX+2,GY+11],[PX+12,GY+8]].slice(0,Math.min(3,NS));
      if(bask<0){if(cut<0||cut<.2)R(PX-1,GY-10,2,10,'#6a5a3a');
        tubers.forEach(([a,b],i)=>{const k=pull>=0?ease((pull-i*.1)/.6):0;if(dug>=3||pull>=0){x.globalAlpha=pull>=0?1:.6;crop(a+k*14,b-k*14,.7,.9);x.globalAlpha=1;}});}
      else tubers.forEach(([a,b],i)=>{const [cx,cy]=toBasket(i,a+14,b-14,bask*1.4-i*.1);crop(cx,cy,.6,.9);});
    };
  }
  // ===== ラディッシュ =====
  else if(kind==='radish'){
    steps=[{l:'葉の 根もとを もって 抜く',n:1,wait:800,f:()=>{mark('pull');sfx('pick');puff(PX,GY,5);}},
      {l:'かごに 入れる',n:1,f:()=>{mark('bask');sfx('harvest');end(1200);}}];
    scene=t=>{
      const pull=since('pull'),bask=since('bask');
      ell(PX,GY+1,14,3,'#8a6240');basket();
      const wx=walkX(t,PX-WW/2-4);
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:bask>=0?{eye:'happy'}:{},0);
      if(bask<0){const a=pull>=0?ease(pull/.35):0;
        // 土の 上に 赤い 肩が 少し 見えている
        if(pull<0){x.save();x.beginPath();x.rect(0,0,160,GY+1);x.clip();crop(PX,GY+5,.9,0);x.restore();}
        pullPlant(x,ic,'radish',{ox:PX,oy:GY-2-a*12,rot:0,roots:pull>=0});}
      else{const [cx,cy]=toBasket(0,PX,GY-6,bask*1.4);x.globalAlpha=1-ease(bask*1.4-.7);pullPlant(x,ic,'radish',{ox:cx,oy:cy-6,rot:-.3,roots:true});x.globalAlpha=1;if(bask>.5)inBasket(Math.min(3,NS),.7);}
    };
  }
  // ===== エダマメ =====
  else if(kind==='edamame'){
    steps=[{l:'株を 抜く',n:1,wait:900,f:()=>{mark('pull');sfx('dig');puff(PX,GY,8);}},
      {l:'さやを もぐ',n:1,f:()=>{mark('pick');for(let i=0;i<4;i++)setTimeout(()=>sfx('pick'),i*300);setTimeout(()=>{sfx('harvest');end(800);},1300);}}];
    scene=t=>{
      const pull=since('pull'),pk=since('pick');
      ell(PX,GY+1,16,3,'#8a6240');basket();
      const wx=walkX(t,PX-WW/2-6);
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:pk>=0?{eye:'happy'}:pull>=0&&pull<.6?{eye:'strain'}:{},0);
      let oy=GY-2,ox=PX,rot=0;
      if(pull>=0){const a=ease(pull/.5),b=ease((pull-.5)/.4);oy=GY-2-a*10+b*6;ox=PX+b*22;rot=b*1.2;}
      const got=pk>=0?Math.min(4,Math.floor(pk/.3)):0;
      pullPlant(x,ic,'edamame',{ox,oy,rot,roots:pull>=0,skip:got});
      for(let i=0;i<got;i++){const [a,b]=PULL_HANG.edamame[i];const [cx,cy]=toBasket(i,ox+a,oy+b,(pk-i*.3)*2);crop(cx,cy,.5,0);}
    };
  }
  // ===== ミニトマト・イチゴ（つまむ）、キュウリ・ナス・シシトウ（はさみ）=====
  else if(kind==='twist'||kind==='snip'){
    const low=h.crop==='strawberry',long=h.crop==='cucumber'||h.crop==='eggplant';
    const spots=(low?[[PX-10,GY-4],[PX+2,GY-3],[PX+12,GY-5],[PX-4,GY-2]]:h.crop==='tomato'?[[PX-6,GY-16],[PX+10,GY-22],[PX-4,GY-30],[PX+12,GY-34],[PX+2,GY-40],[PX-8,GY-24]]
      :[[PX-6,GY-14],[PX+12,GY-20],[PX-4,GY-28],[PX+12,GY-34]]).slice(0,h.crop==='tomato'?NS:Math.min(4,NS));
    const per=.45;
    steps=[{l:kind==='twist'?'ヘタの 上で つまんで とる':'はさみで 切る',n:1,f:()=>{mark('go');const d=spots.length*per*1000;
      spots.forEach((_,i)=>setTimeout(()=>sfx('pick'),i*per*1000+200));setTimeout(()=>{sfx('harvest');end(700);},d+300);}}];
    scene=t=>{
      const go=since('go');basket();
      if(low){R(PX-22,GY-2,44,3,'#d8c070');for(let k=0;k<5;k++)ell(PX-14+k*7,GY-8-(k%2)*2,5,3,k%2?LF[0]:LF[1]);}
      else{R(PX+16,GY-50,2,50,'#a8783a');x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(PX,GY);x.quadraticCurveTo(PX+8,GY-26,PX+6,GY-48);x.stroke();
        for(let k=0;k<6;k++)ell(PX+(k%2?12:-6),GY-8-k*7,5,3,k%2?LF[1]:LF[0]);}
      const wx=walkX(t,PX-WW/2-(low?14:6));
      const cur=go>=0?Math.floor(go/per):-1,ph=go>=0?(go%per)/per:0;
      const reach=go>=0&&cur<spots.length&&!low?Math.min(8,(GY-spots[Math.min(cur,spots.length-1)][1])*.25):0;
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:cur>=spots.length?{eye:'happy'}:go>=0?{eye:'strain'}:{},0,reach);
      spots.forEach(([a,b],i)=>{
        if(i>cur||go<0){R(a,b-5,1,4,'#3a6a2a');crop(a,b+(long?3:0),long?.7:.5,long?.25:0);}
        else if(i===cur&&ph<.5){
          if(kind==='twist')crop(a,b,.5,Math.sin(ph*30)*.25);else{R(a,b-5,1,4,'#3a6a2a');crop(a,b+(long?3:0),long?.7:.5,long?.25:0);scissors(a+1,b-4,ph<.25);}}
        else{const [cx,cy]=toBasket(i,a,b,(ph+(i<cur?1:0)-.5)*2);crop(cx,cy,.5,0);}});
    };
  }
  // ===== スイカ・カボチャ =====
  else if(kind==='big'){
    steps=[{l:'つるを はさみで 切る',n:1,wait:600,f:()=>{mark('cut');sfx('pick');}},
      {l:'かかえて はこぶ',n:1,f:()=>{mark('carry');sfx('dig');setTimeout(()=>{sfx('harvest');end(700);},1700);}}];
    scene=t=>{
      const cut=since('cut'),ca=since('carry');
      const vx=cut>=0?ease((cut-.2)/.4)*6:0;
      x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(160,GY-3);x.quadraticCurveTo(140,GY-9,PX+18+vx,GY-6);x.stroke();
      for(let k=0;k<4;k++)ell(150-k*11,GY-7-(k%2)*3,5,3,LF[k%2]);
      if(cut>=0&&cut<.4)scissors(PX+16,GY-8,cut<.15);
      const sz=1.25,fy=GY-12;
      if(ca<0){basket();const wx=walkX(t,PX-WW/2-10);womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:{},0);crop(PX+4,fy,sz,0);return;}
      // かかえて、かごの となりまで 歩く（左を 向く）
      const a=ease(ca/.4),b=ease((ca-.4)/1.1);
      const sx=PX-WW/2-10,wx=sx+a*6-b*(sx+6-60);
      basket();
      const s=sprite(b>0&&b<1?{walk:true,wp:Math.floor(ca*7)%2}:{eye:b>=1?'happy':'strain'},'side');
      x.save();x.translate(Math.round(wx),0);x.scale(b>0?-1:1,1);x.drawImage(s,Math.round(-s.width/2),Math.round(GY+2-s.height));x.restore();
      const hx=b>0?wx-WW/2+4:PX+4-a*2,hy=fy-a*4+(b>0&&b<1?Math.abs(Math.sin(ca*14)):0);
      crop(b>=1?wx-WW/2-6:hx,b>=1?fy:hy,sz,0);
    };
  }
  // ===== トウモロコシ =====
  else if(kind==='corn'){
    const ears=[[PX+3,GY-30],[PX-3,GY-40]].slice(0,Math.min(2,NS));const per=.7;
    steps=[{l:'実を 下へ 折って もぐ',n:1,f:()=>{mark('go');ears.forEach((_,i)=>setTimeout(()=>sfx('pick'),i*per*1000+350));setTimeout(()=>{sfx('harvest');end(700);},ears.length*per*1000+300);}}];
    scene=t=>{
      const go=since('go');basket();
      R(PX,GY-62,3,62,'#6a9a3a');for(let k=0;k<5;k++){x.strokeStyle=LF[0];x.lineWidth=2;x.beginPath();x.moveTo(PX+1,GY-10-k*10);x.lineTo(PX+1+(k%2?14:-14),GY-18-k*10);x.stroke();}
      R(PX-2,GY-66,7,4,'#d8c880');
      const cur=go>=0?Math.floor(go/per):-1,ph=go>=0?(go%per)/per:0;
      const wx=walkX(t,PX-WW/2-4);
      womb(wx,t<.4?{walk:true,wp:Math.floor(t*8)%2}:cur>=ears.length?{eye:'happy'}:go>=0?{eye:'strain'}:{},0,go>=0&&cur<ears.length?8:0);
      ears.forEach(([a,b],i)=>{
        if(i>cur||go<0)crop(a,b,.6,i?-.4:.4);
        else if(i===cur&&ph<.5)crop(a,b+ph*6,.6,(i?-.4:.4)+ph*2.4); // 下へ 折る
        else{const [cx,cy]=toBasket(i,a,b+3,(ph+(i<cur?1:0)-.5)*2);crop(cx,cy,.6,1.6);}});
    };
  }
  label();
  const loop=()=>{if(done)return;const t=(now()-t0)/1000;
    bg();scene(t);drawDust();
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
});}
