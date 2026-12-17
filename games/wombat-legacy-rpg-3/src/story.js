// ---- 導入：毒草の 下の 芋 → オババと 試しに 食べる → 強く なって 村が おどろく → 遺跡と 大いなるレガシー → タイトル ----
// 葉や 芽、日に あたって 緑に なった ところに 毒が 多い（ジャガイモの 実際の 性質）。ウォンバットたちは 毒草として 近よらない
// 根もとの 芋は、むかしの 人が 地下室の とびらの 上に うえた 道しるべ（エンディングで ロボットが 話す。2026-12-18 持ち主の 決定）。文は 1回 2行まで。見せて わからせる
// 序章で おぼえる 3つの わざ。仲間が 加わったら、仲間にも つけられる
const FIRST_SKILLS=['guard','thunder','heal'];
function prologue(done){
  // 曲：はじまりは おだやかな 曲（2の ending）。地面が くずれたら 止まり、タイトルコールで タイトルの 曲に もどる
  try{ensureAudio();playMusic('ending');}catch(e){}
  const P1=G.hero.name;
  // 登場人物：x は 足もとの 中心、y は 足もと
  const A={hero:{x:44,y:122,s:()=>sprite(A.hero.pose||{},'front')},
    ob:{x:260,y:120,s:()=>obabaSprite(A.ob.pose||{}),hide:true},
    v1:{x:-30,y:98,s:()=>wombatSprite('pri','front',{}),hide:true},v2:{x:260,y:96,s:()=>wombatSprite('sin','front',{}),hide:true},v3:{x:290,y:100,s:()=>wombatSprite('poi','front',{}),hide:true}};
  const ST={plant:1,pullT:0,pulls:0,flyT:-1,pots:[],hole:0,step:'',cutN:0,glow:0,title:-1,crowd:0};
  const go=(id,x,y)=>{A[id].tx=x;if(y!=null)A[id].ty=y;};
  const S=[
    {who:'',t:'ユーカリ村の はずれ。\nだれも 近よらない 草が しげっている。'},
    {who:'オババ',t:'その 草に さわるんじゃないよ。\n葉っぱを かじった 子が、ひと晩 うなされたんだ。',f:()=>{A.ob.hide=false;go('ob',176);}},
    {who:P1,t:'でも、根もとの 土だけ\nもりあがってる……。',f:()=>go('hero',92)},
    {who:'',t:'力いっぱい ひっぱろう。',pull:1,f:()=>go('hero',92)},
    {who:'',t:'ずるずると 根が 出てきた。\n根に、まるい かたまりが いくつも ついている。'},
    {who:'オババ',t:'長く 生きてきたけど、\nこんな 根っこは はじめて 見るね。',f:()=>go('ob',196)},
    {who:P1,t:'わってみたら、中は まっしろだ。\nいい においが する。',f:()=>{A.hero.pose={eye:'happy'};}},
    {who:'オババ',t:'葉っぱと 同じ 色の ところは、\nやめておきな。毒かも しれないよ。',f:()=>{A.hero.pose={};}},
    {who:'オババ',t:'ひとつは 食べずに とっておきな。\n草の 根っこは、うめると ふえる ことが あるからね。',f:()=>{ST.keep=1;}},
    {who:P1,t:'じゃあ、のこりの 3つから\n緑の ところと 芽を とろう。',cook:'cut'},
    {who:'オババ',t:'かたい 根っこは、煮れば やわらかく なる。\nゆでて ごらん。',cook:'boil'},
    {who:'',t:'ほくほくと 湯気が 立っている。',cook:'eat'},
    {who:'',t:'',lvl:1},
    {who:'村の みんな',t:'いまの 光は なに！？\n'+P1+'が 光ってた！',f:()=>{ST.crowd=1;A.v1.hide=A.v2.hide=A.v3.hide=false;go('v1',36);go('v2',170);go('v3',204);}},
    {who:P1,t:'からだが かるい……。\nあの 根っこを 食べた だけなのに。',f:()=>{ST.crowd=0;}},
    {who:'',t:'そのとき、草の あった 地面が\nがらがらと くずれた。',hole:1,f:()=>{go('hero',84);}},
    {who:P1,t:'下に、金属の とびらが ある。'},
    {who:'',t:'とびらに 字が きざまれている。\n『いつか ここへ 来る だれかへ』'},
    {who:'',t:'『わたしたちの レガシーを のこす。\nいちばん 大きな レガシーは、この 先に』'},
    {who:'オババ',t:'れがしー……？\nわたしにも さっぱり わからないね。'},
    {who:P1,t:'あの まるい 根っこも、\nこの 下から 来たのかな。'},
    {who:'オババ',t:'まずは とっておいた 根っこを、\n土に うめて ごらん。'},
    {who:'',t:'',title:1},
  ];
  let i=0,t0=performance.now(),tick=0;
  const el=document.createElement('div');el.id='story';
  el.innerHTML='<canvas id="stCv" width="224" height="150"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const pot=produceSprite('potato','B',24);
  const PX=120,PY=110; // 毒草の 場所
  const draw=()=>{if(!document.body.contains(el))return;const now=performance.now(),t=(now-t0)/1000;tick++;
    for(let y=0;y<62;y++){x.fillStyle=mix('#9fd4f0','#e8f4f8',y/62);x.fillRect(0,y,224,1);}
    for(let X=0;X<224;X++){const h=54+Math.round(Math.sin(X*.04)*5);R(X,h,1,10,'#8aac6a');}
    R(0,62,224,88,'#7cb256');for(let k=0;k<60;k++)R((k*53)%224,64+(k*29)%84,1,1,'#94c86a');
    for(const [tx,s2] of [[16,1],[206,1.2]]){R(tx,28,2,36*s2,'#e8e0d0');x.fillStyle='#6f9a6a';x.beginPath();x.ellipse(tx+1,26,12*s2,8*s2,0,0,7);x.fill();}
    // 穴と とびら
    if(ST.hole){const k=Math.min(1,(now-ST.hole)/600);x.fillStyle='#3a2a1a';x.beginPath();x.ellipse(PX,PY,30*k,11*k,0,0,7);x.fill();
      if(k>=1){R(PX-15,PY-4,30,9,'#6a7480');R(PX-15,PY-4,30,2,'#9aa4b0');R(PX-2,PY-2,4,6,'#3a4048');for(let n=0;n<5;n++)R(PX-12+n*5,PY+1,3,1,'#4a525c');}
      if(k<1&&!G.reduce)for(let n=0;n<10;n++)R(PX-26+((n*17+t*60)%52),PY-8+((n*7+t*40)%16),2,2,'#8a6a4a');}
    else{x.fillStyle='#6a4a2a';x.beginPath();x.ellipse(PX,PY,16,4,0,0,7);x.fill();}
    // 毒草（ジャガイモの 株）。抜くと 根に 芋が ついたまま 飛んで、地面に ころがる
    if(ST.plant){let ox=PX,oy=PY,rot=0;const sh=ST.pullT&&now-ST.pullT<250?Math.round(Math.sin(now/25)*2):0,lift=Math.min(ST.pulls,2)*2;
      if(ST.flyT>0){const e=v=>v<0?0:v>1?1:v*v*(3-2*v),a=e((now-ST.flyT)/700),b=e((now-ST.flyT-800)/500);oy=PY-a*16+b*14;ox=PX+b*30;rot=b*1.45; // ゆっくり ぬけて、横に ねかせる
        if(now-ST.flyT>1500){ST.plant=0;ST.pots=[[150,128],[162,132],[174,127],[186,131]];}}
      pullPlant(x,pot,'potato',{ox:ox+sh,oy:oy-lift,rot,roots:ST.flyT>0||ST.pulls>=2});}
    for(const [a,b] of ST.pots)x.drawImage(pot,0,0,pot.width,pot.height,a-8,b-8,16,16);
    // とっておいた 1つ（オババの 足もと）
    if(ST.keep&&!ST.hole)x.drawImage(pot,0,0,pot.width,pot.height,Math.round(A.ob.x-22),Math.round(A.ob.y-12),14,14);
    // 料理
    if(ST.step){const cx=140,cy=100;
      if(ST.step==='cut'){for(let k=0;k<3;k++){const a=cx-14+k*14;x.drawImage(pot,0,0,pot.width,pot.height,a-7,cy+2,14,14);if(ST.cutN>k)R(a-3,cy+5,6,4,'#f4ecd0');else{R(a-3,cy+4,2,2,'#5a9a3a');R(a+1,cy+8,2,1,'#5a9a3a');}}}
      else{R(cx-14,cy-2,28,14,'#5a5a62');R(cx-16,cy-4,32,3,'#7a7a84');for(let k=0;k<5;k++)R(cx-10+k*5,cy+13+((tick>>2)+k)%2,3,3,k%2?'#ff8a2a':'#ffd040');
        if(ST.step==='boil'&&!G.reduce)for(let k=0;k<4;k++){const yy=cy-6-((t*20+k*8)%24);x.globalAlpha=.6;R(cx-8+k*5+Math.sin(t*3+k)*2,yy,3,3,'#ffffff');x.globalAlpha=1;}
        if(ST.step==='eat'){for(let k=0;k<3;k++)R(cx-7+k*5,cy-6,4,4,'#f4ecd0');}}}
    // ひと
    for(const id of Object.keys(A).sort((p,q)=>A[p].y-A[q].y)){const a=A[id];if(a.hide)continue;
      if(a.tx!=null){const d=a.tx-a.x;a.x+=Math.sign(d)*Math.min(Math.abs(d),G.reduce?99:1.6);if(Math.abs(d)<.5)a.tx=null;}
      const s=a.s();const walking=a.tx!=null;const bob=walking&&!G.reduce?Math.abs(Math.sin(now/90))*2:0;
      const sq=id==='hero'&&ST.pullT&&now-ST.pullT<250?2:0;
      const jump=ST.crowd&&id[0]==='v'&&!G.reduce?Math.abs(Math.sin(now/120+id.length*2))*4:0;
      x.drawImage(s,Math.round(a.x-s.width/2),Math.round(a.y-s.height-bob-jump+sq),s.width,s.height-sq);
      if(ST.crowd&&id[0]==='v'){x.fillStyle='#fff';x.font='bold 10px sans-serif';x.fillText('！',a.x-3,a.y-s.height-6-jump);}}
    // レベルアップの 光
    if(ST.glow){const k=(now-ST.glow)/1000;if(k<2.4){const a=A.hero,r=10+k*30;x.globalAlpha=Math.max(0,.8-k*.33);const g=x.createRadialGradient(a.x,a.y-16,2,a.x,a.y-16,r);g.addColorStop(0,'#fffbd0');g.addColorStop(1,'rgba(255,240,150,0)');x.fillStyle=g;x.fillRect(0,0,224,150);x.globalAlpha=1;
      for(let n=0;n<12;n++){const ang=n/12*Math.PI*2+k;R(a.x+Math.cos(ang)*r*.8,a.y-16+Math.sin(ang)*r*.6,2,2,'#fff6a0');}}}
    requestAnimationFrame(draw);};
  const btns=el.querySelector('#stBtns');
  const btn=(label,fn,cls)=>{const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=()=>{sfx('tap');fn(b);};btns.appendChild(b);return b;};
  const next=()=>{i++;show();};
  const firstMeal=()=>{if(G.skills&&G.skills.guard)return G.hero.lv;const before=G.hero.lv;feedAll(expOf('potato')*4);G.skills=G.skills||{};for(const k of FIRST_SKILLS)G.skills[k]=1;G.hero.slots=['thunder','heal'];save();return before;};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who;el.querySelector('#stTxt').textContent=s.t;t0=performance.now();btns.innerHTML='';
    el.querySelector('#stBox').style.visibility=s.t?'':'hidden';
    if(s.f)s.f();
    if(s.pull){btn('ひっぱる（あと 3回）',b=>{ST.pulls++;ST.pullT=performance.now();sfx('dig');
        if(ST.pulls<3)b.textContent='ひっぱる（あと '+(3-ST.pulls)+'回）';else{b.disabled=true;b.textContent='…！';setTimeout(()=>{ST.flyT=performance.now();sfx('dig');setTimeout(next,1700);},250);}},'go');return;}
    if(s.cook==='cut'){ST.step='cut';ST.pots=[];go('hero',112);const b=btn('緑の ところと 芽を とる（あと 3こ）',b=>{ST.cutN++;sfx('pick');if(ST.cutN<3)b.textContent='緑の ところと 芽を とる（あと '+(3-ST.cutN)+'こ）';else{b.disabled=true;setTimeout(next,500);}},'go');return;}
    if(s.cook==='boil'){ST.step='boil';btn('ゆでる',b=>{b.disabled=true;sfx('water');setTimeout(next,1300);},'go');return;}
    if(s.cook==='eat'){ST.step='eat';btn('食べる',b=>{b.disabled=true;A.hero.pose={eye:'happy'};A.ob.pose={eye:'happy'};sfx('pick');setTimeout(next,700);},'go');return;}
    if(s.lvl){ST.step='';const before=firstMeal();
      ST.glow=performance.now();sfx('fanfare');
      const lv=document.createElement('div');lv.className='lvup';lv.innerHTML='<b>LEVEL UP!</b><span>Lv'+before+' → Lv'+G.hero.lv+'</span><span style="display:block;margin-top:4px">わざを おぼえた</span><span style="display:block;font-size:15px;font-weight:bold;color:#24733f">'+FIRST_SKILLS.map(k=>SKILLS[k].name).join('・')+'</span>';document.body.appendChild(lv);
      setTimeout(()=>{lv.remove();next();},2400);return;}
    if(s.hole){ST.hole=performance.now();ST.pots=[];ST.step='';sfx('dig');try{stopMusic();}catch(e){}} // 曲が 止まって 地面の 音だけ
    if(s.title){el.classList.add('out');setTimeout(()=>{el.remove();titleCall(done);},500);return;}
    btn('つぎへ',next,'go');
    if(i===0)btn('とばす',()=>{firstMeal();el.remove();done&&done();});};
  show();requestAnimationFrame(draw);
}

// ---- 終章：種の 保存庫の 記録 → エンディング（IMPROVE.md 17章 F4）----
// オババは 説明しない。記録の 字と、村の 移りかわりと、ごはんで 見せる。文は 1回 2行まで
function endingScene(){return new Promise(res=>{
  try{ensureAudio();playMusic('ending');}catch(e){}
  G.cleared=G.cleared||G.day;save();
  const H=G.hero.name,K='ばんの ロボット',D=(G.vil||[]).find(v=>v.id==='donta'),M=(G.vil||[]).find(v=>v.id==='mogu');
  // 遠征隊が 止めた ときは、主人公は 知らせを 聞いて あとから 行く（その 場に いなかった 主人公が いきなり 奥に いない ように）
  const byEx=(G.reports||[]).some(r=>r.ruin==='v0'&&r.end==='boss');
  const S=[
    byEx&&{p:'vault',who:'',t:'知らせを 聞いて、'+H+'も\n種の 保存庫へ 向かった。'},
    {p:'vault',who:'',t:'奥の とびらの 先は、\nひんやりと つめたい 部屋だった。'},
    {p:'vault',who:'',t:'たなに 小さな びんが どこまでも ならぶ。\nどの びんにも、種が 入っている。'},
    {p:'vault',who:K,t:'「ココ ハ キロクコ。\nタネ ト、ソダテカタ ノ キロク ガ アリマス」',rob:1},
    {p:'wall',who:'',t:'かべに 字が きざまれている。'},
    {p:'wall',who:'',t:'『種は、まいて 育てて また とらなければ、\nいつか 芽を 出す 力を なくす』',ln:1},
    {p:'wall',who:'',t:'『だから わたしたちは、種と 育て方を\nあちこちの 施設に のこした』',ln:2},
    {p:'wall',who:'',t:'『いちばん 大きな レガシーは、ここに ある。\n種を まき、育て、また 種を とる こと』',ln:3},
    {p:'vault',who:H,t:'畑で ずっと やってきた ことだ……。'},
    D&&{p:'vault',who:D.name,t:'じゃあ ここの 種、\nぜんぶ まいて いいのか！？'},
    M&&{p:'vault',who:M.name,t:'……いっぺんには むり。\nすこしずつ 育てて、とりなおそう。'},
    {p:'vault',who:K,t:'「タネ ヲ、オネガイ シマス」',rob:1},
    {p:'vault',who:K,t:'「チカシツ ノ トビラ ノ ウエ ニ ハ、\nイモ ヲ ウエタ。ミチシルベ」',rob:1},
    {p:'vault',who:H,t:'あの 毒草は……\nむかしの 人の 道しるべ だったんだ。'},
    {p:'village',who:'',t:'その日から、村の みんなで\n保存庫の 種を すこしずつ まいた。'},
    {p:'village',who:'',t:'村の はずれの 草はらも、\nいつか ぜんぶ 畑に なるだろう。'},
    {p:'meal',who:'オババ',t:'長く 生きてきたけど、\nこんなに にぎやかな ごはんは はじめてだよ。'},
    {p:'fin',who:'',t:''},
  ].filter(Boolean);
  let i=0,t0=performance.now(),pt0=t0,cur='';
  const el=document.createElement('div');el.id='story';el.className='ending';
  el.innerHTML='<canvas id="stCv" width="224" height="150"></canvas><div id="stBox"><b id="stWho"></b><p id="stTxt"></p></div><div id="stBtns"></div>';
  document.body.appendChild(el);
  const cv=el.querySelector('#stCv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const E=(cx,cy,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);x.fill();};
  const rm=G.reduce;
  const jarC=['#e8d8a8','#c8a060','#8a5a3a','#f0e8d0','#6a8a3a','#d8b880','#3a2a1a','#e8c860'];
  const mates=[D,M].filter(Boolean).map(v=>v.look),crowd=['pri','sin','poi','kar','war'];
  const crops=['potato','tomato','cucumber','eggplant','pumpkin','radish'];
  const food=crops.map(k=>{try{return produceSprite(k,'S',24);}catch(e){return null;}});
  const draw=()=>{if(!document.body.contains(el))return;const now=performance.now(),t=(now-pt0)/1000,s=S[i]||S[S.length-1];
    if(s.p==='vault'||s.p==='wall'){
      const g=x.createLinearGradient(0,0,0,150);g.addColorStop(0,'#1a2430');g.addColorStop(1,'#34465a');x.fillStyle=g;x.fillRect(0,0,224,150);
      if(s.p==='vault'){
        // 天井の あかりが 順に ともる
        for(let k=0;k<5;k++){const on=rm||t>k*.25;E(22+k*45,8,14,3,on?'rgba(200,230,255,.5)':'rgba(80,100,120,.4)');}
        for(let r=0;r<4;r++){const sy=22+r*22;R(4,sy+16,216,2,'#6a7a8a');R(4,sy+18,216,1,'#2a3440');
          for(let c=0;c<26;c++){const jx=8+c*8.2,cc=jarC[(c*7+r*3)%8];R(jx,sy+6,6,10,'rgba(200,230,255,.35)');R(jx+1,sy+10,4,6,cc);R(jx,sy+5,6,2,'#8a96a4');
            if(!rm&&((c+r*5+Math.floor(t*2))%23)===0)R(jx+1,sy+7,1,1,'#ffffff');}}
        R(0,112,224,38,'#2a3644');for(let X=0;X<224;X+=16)R(X,112,1,38,'#3a4858');
        // 冷たい 白い いき
        if(!rm)for(let n=0;n<8;n++){const a=(t*.3+n*.13)%1;x.globalAlpha=.25*(1-a);E(20+n*26+Math.sin(t+n)*6,112-a*20,8,3,'#e8f4ff');}x.globalAlpha=1;
        const hero=sprite({eye:i>=7?'happy':undefined},'front');x.drawImage(hero,104-hero.width/2,140-hero.height);
        mates.forEach((lk,j)=>{const sp=wombatSprite(lk,'front',{bob:rm?0:Math.floor(t*2+j)%2});x.drawImage(sp,Math.round((j?150:58)-sp.width/2),138-sp.height);});
        if(s.rob||i>=2){const rb=robotSprite('keeper');x.drawImage(rb,Math.round(188-rb.width/2),140-rb.height);}
      }else{
        // かべの 字：1行ずつ 光って うかぶ
        R(0,0,224,150,'#3a4654');for(let y=0;y<150;y+=12)for(let X=(y/12%2)*14;X<224;X+=28)R(X,y,27,11,'#46525e');
        const n=s.ln||0;for(let l=0;l<3;l++){const vis=l<n-1?1:l===n-1?Math.min(1,rm?1:t/1.2):0;x.globalAlpha=vis;
          // きざまれた 字（読めない 古い 字の かたち）
          for(let c=0;c<16;c++){const gx=34+c*10,gy=36+l*28,q=(c*37+l*11)%16;R(gx,gy+(q&1?0:3),7,1,'#e8f0c8');R(gx+(q&2?1:5),gy,1,8,'#e8f0c8');if(q&4)R(gx+1,gy+6,6,1,'#e8f0c8');if(q&8)R(gx+3,gy+2,1,4,'#e8f0c8');}
          x.globalAlpha=1;
          if(l===n-1&&vis<1){x.globalAlpha=(1-vis)*.6;R(28,36+l*28,170,10,'#fff8c0');x.globalAlpha=1;}}
        if(n===3){x.globalAlpha=rm?.4:.25+.15*Math.sin(t*3);const gg=x.createRadialGradient(112,96,4,112,96,60);gg.addColorStop(0,'#fff8c0');gg.addColorStop(1,'rgba(255,248,192,0)');x.fillStyle=gg;x.fillRect(0,0,224,150);x.globalAlpha=1;
          // 芽の しるし
          R(111,104,2,10,'#5aa83a');E(107,104,4,2.4,'#6ac04a');E(117,103,4,2.4,'#6ac04a');}
      }
    }else if(s.p==='village'){
      const n=6,st={plots:crops.slice(0,n).map(k=>({crop:k,age:6+Math.min(6,t*2)})),mates:[],door:1};
      const L=drawTitleBack(x,224,150,t,st);
      // まわりにも 畑が ひろがっている
      for(const [px,py] of [[8,L.fy+2],[176,L.fy+2],[4,L.fy+34],[184,L.fy+34]]){R(px,py,36,16,'#6a4a2a');R(px,py,36,2,'#8a6a42');for(let c=0;c<3;c++)for(let l=0;l<3;l++)E(px+6+c*12+(l-1)*2,py+8-l%2*2,3,2,l%2?'#5aa83a':'#468e2e');}
      crowd.forEach((lk,j)=>{const sp=wombatSprite(lk,'side',{bob:rm?0:Math.floor(t*3+j)%2});const wx=rm?30+j*40:((t*14+j*52)%260)-20;x.save();if(j%2){x.translate(224,0);x.scale(-1,1);}x.drawImage(sp,Math.round((j%2?224-wx:wx)-sp.width/2),146-sp.height);x.restore();});
    }else if(s.p==='meal'||s.p==='fin'){
      const g=x.createLinearGradient(0,0,0,80);g.addColorStop(0,'#f0a070');g.addColorStop(1,'#ffd8a0');x.fillStyle=g;x.fillRect(0,0,224,80);E(170,70,16,16,'#fff0c0');
      R(0,74,224,76,'#7cb256');for(let k=0;k<50;k++)R((k*53)%224,78+(k*29)%70,1,1,'#94c86a');
      // 長い 机と 料理
      R(24,102,176,6,'#a8865a');R(24,102,176,2,'#c8a878');R(30,108,4,20,'#7a5a3a');R(190,108,4,20,'#7a5a3a');
      food.forEach((sp,j)=>{E(40+j*29,101,11,3,'#f4f0e8');if(sp)x.drawImage(sp,0,0,24,24,Math.round(30+j*29),82,20,20);
        if(!rm){x.globalAlpha=.4;for(let k=0;k<2;k++)R(38+j*29+k*4,78-((t*8+j*3+k*5)%10),1,3,'#ffffff');x.globalAlpha=1;}});
      const ob=obabaSprite({eye:'happy'});x.drawImage(ob,Math.round(112-ob.width/2),100-ob.height);
      const hero=sprite({eye:'happy',bob:rm?0:Math.floor(t*2)%2},'front');x.drawImage(hero,Math.round(72-hero.width/2),100-hero.height);
      mates.concat(crowd.slice(0,3)).forEach((lk,j)=>{const sp=wombatSprite(lk,'front',{bob:rm?0:Math.floor(t*2+j)%2,eye:j%2?'happy':undefined});const xs=[150,38,186,16,206][j];x.drawImage(sp,Math.round(xs-sp.width/2),(j<1?100:146)-sp.height);});
      if(s.p==='fin'){x.globalAlpha=Math.min(.55,rm?.55:t*.4);R(0,0,224,150,'#1a1020');x.globalAlpha=Math.min(1,rm?1:t*.6);
        x.font='bold 22px sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#5a3a1a';x.strokeText('おしまい',112,62);x.fillStyle='#fff6d0';x.fillText('おしまい',112,62);
        x.font='bold 8px sans-serif';x.fillStyle='#fff';x.fillText('ウォンバット☆レガシーRPG 3',112,78);x.textAlign='left';x.globalAlpha=1;}
    }
    requestAnimationFrame(draw);};
  requestAnimationFrame(draw);
  const btns=el.querySelector('#stBtns');
  const btn=(label,fn,cls)=>{const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=()=>{sfx('tap');fn(b);};btns.appendChild(b);return b;};
  const show=()=>{const s=S[i];el.querySelector('#stWho').textContent=s.who;el.querySelector('#stTxt').textContent=s.t;btns.innerHTML='';
    el.querySelector('#stBox').style.visibility=s.t?'':'hidden';
    if(s.p!==cur){cur=s.p;pt0=performance.now();}else if(s.ln)pt0=performance.now();
    if(s.ln===3)sfx('fanfare');
    if(s.p==='fin'){btn('畑を つづける',b=>{b.disabled=true;el.remove();try{playMusic('farm');}catch(e){}refresh();res();},'go');return;}
    btn('つぎへ',()=>{i++;show();},'go');};
  show();
});}

// 物語の 区切り：黒い 画面に 題を 出す（不思議のダンジョンの 階の 札と 同じ 見せ方）。表の エンディングの あと、裏の はじまりに
function chapterBand(top,title,sub){return new Promise(res=>{
  const el=document.createElement('div');el.id='story';el.className='chband';
  el.innerHTML='<div class="cb"><canvas width="240" height="44"></canvas><small>'+top+'</small><b>'+title+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div>';
  document.body.appendChild(el);try{sfx('fanfare');}catch(e){}
  // 主人公と 仲間が 道を 歩いて いく（説明より 絵で）
  const cv=el.querySelector('canvas'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;const t0=performance.now();
  const mates=['donta','mogu'].map(id=>vilOf(id)).filter(Boolean).map(v=>v.look);
  const draw=()=>{if(!el.isConnected)return;const t=(performance.now()-t0)/1000;x.clearRect(0,0,240,44);x.fillStyle='#3a3020';x.fillRect(0,40,240,2);
    const go=G.reduce?0:Math.min(1,t/3);const hx=110+go*70;
    try{mates.forEach((lk,j)=>{const sp=wombatSprite(lk,'side',{bob:G.reduce?0:Math.floor(t*4+j)%2});x.drawImage(sp,Math.round(hx-40-j*38-sp.width/2),40-sp.height);});
      const hs=sprite({bob:G.reduce?0:Math.floor(t*4)%2},'side');x.drawImage(hs,Math.round(hx-hs.width/2),40-hs.height);}catch(e){}
    requestAnimationFrame(draw);};draw();
  let done=false;const fin=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>{el.remove();res();},G.reduce?0:450);};
  setTimeout(()=>{el.onclick=fin;},600);setTimeout(fin,G.reduce?1800:3200);});}
