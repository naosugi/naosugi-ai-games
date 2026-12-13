// ---- 導入：毒草の 下の 芋 → オババと 試しに 食べる → 強く なって 村が おどろく → 遺跡と 大いなるレガシー → タイトル ----
// 葉や 芽、日に あたって 緑に なった ところに 毒が 多い（ジャガイモの 実際の 性質）。ウォンバットたちは 毒草として 近よらない
// 根もとの 芋は、遺跡から こぼれた 種から 育った もの、という 設定（DESIGN.md 2章）。文は 1回 2行まで。見せて わからせる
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
