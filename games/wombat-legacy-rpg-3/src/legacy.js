// ---- 遺跡の レガシー：階ごとに 置いてある 種・知識・資材・記録・次の 遺跡の 情報 ----
// はじめは 何が あるか わからない。遺跡の 中で「目録」を 見つけると 一覧が わかる（傷んで 読めない 行も ある）
// fl：何階めで 見つかるか（0から）。hid：見つけにくい（通るたびに 運。ものしりが いると 見つけやすい）。blur：目録で 読めない
// 文言は 仮（施設を 作った 人たちの 結末は 書かない）
// 農作業の 知識（はじめは 植える・水やり・草取り・虫取り・収穫しか 知らない）
const KNOW={
  thin:{n:'芽かき',d:'芋の 芽を 2本に しぼる'},earth:{n:'土寄せ',d:'芋の 根もとに 土を 寄せる'},
  fert:{n:'たい肥づくり',d:'土に たい肥を まぜて 土を こやす'},fac:{n:'設備の つくり方',d:'マルチ・防虫ネット・ハウス・チューブ'},
  stake:{n:'支柱たて',d:'トマトや キュウリに 支柱を たてる'},prune:{n:'わき芽かき',d:'トマトの わき芽を とる'},
  poll:{n:'人の 手の 授粉',d:'カボチャや メロンの 花粉を つける'},runner:{n:'ランナー切り',d:'イチゴの ランナーを 切る'},
};
const LEGACY={
  r0:[
    {fl:0,k:'know',v:'thin',n:'芋の 育て方（1）',t:'『芽が たくさん 出たら、元気な 2本を のこして 抜く』'},
    {fl:1,k:'know',v:'earth',n:'芋の 育て方（2）',t:'『芋が 日に あたると 緑に なって 毒が ふえる。根もとに 土を 寄せる こと』'},
    {fl:1,k:'mat',n:'ビニールの きれはし',v:1},
  ],
  r1:[
    {fl:0,k:'catalog',n:'保管庫の 在庫表',t:'『保管品 一覧。温度 マイナス18度、湿度 低め を たもつ こと』'},
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'info',n:'井戸の 配管図',v:'w1',t:'『地下水は 東の 井戸から くむ。ポンプは 手でも 動く』'},
    {fl:1,k:'know',v:'fert',n:'たい肥の つくり方',bonus:3,t:'『落ち葉と 草と 土を かさねて、ときどき まぜる』'},
    {fl:1,k:'record',n:'当番の 日誌',t:'『芽が 出る 力は、年ごとに 弱く なる。ときどき まいて、種を とりなおす こと』',hid:1},
    {fl:2,k:'seed',n:'エダマメの 種',v:'edamame',hid:1},
    {fl:2,k:'know',v:'fac',n:'設備の 図面',t:'『黒い ビニールで 土を おおうと、草が はえにくく、土が かわきにくい』'},
    {fl:2,k:'record',n:'かべの 書きつけ',t:'『わたしたちが いなくなっても、種は のこる』',blur:1},
  ],
  w1:[
    {fl:0,k:'record',n:'水位の 記録',t:'『…年目 夏、水位が 少し 下がった。節水を』'},
    {fl:1,k:'mat',n:'ホースの きれはし',v:1,hid:1},
  ],
  r2:[
    {fl:0,k:'mat',n:'ビニールの まき',v:2},
    {fl:1,k:'catalog',n:'温室の 管理表',t:'『区画ごとの 作物と、植えた 日の 一覧』'},
    {fl:2,k:'seed',n:'シシトウの 種',v:'shishito'},
    {fl:2,k:'know',v:'prune',n:'栽培日誌（1）',t:'『トマトの わき芽は 小さい うちに 手で かく。ナスは 水を ほしがる』',hid:1},
    {fl:3,k:'key',n:'非常階段の かぎ',t:'『非常階段は 4階から 地上へ つづく』'},
    {fl:4,k:'know',v:'poll',n:'授粉の 記録',t:'『虫が いない 温室では、朝の うちに 雄花の 花粉を 雌花に つける』',blur:1},
    {fl:4,k:'mat',n:'防虫ネットの きれはし',v:2,hid:1},
    {fl:5,k:'record',n:'栽培日誌（2）',t:'『春に まき、夏に とり、秋に 種を とる。それを くりかえせば、また 春が 来る』'},
    {fl:6,k:'seed',n:'メロンの 種',v:'melon',hid:1,blur:1},
  ],
};
const LEG_ICON={know:'💡',catalog:'📋',seed:'🌱',mat:'🧩',compost:'🍂',record:'📖',info:'🗺',key:'🔑'};
const legGot=(r,i)=>!!(G.legacy&&G.legacy[r]&&G.legacy[r][i]);
const hasCatalog=r=>(LEGACY[r]||[]).some((L,i)=>L.k==='catalog'&&legGot(r,i));
// その階を 通りぬけた ときに 見つかる もの（live のときは 村の 持ち物に 入れる）
function findOnFloor(ruin,fl,team,r,got,live){
  const out=[];const mono=team.some(m=>m.trait==='monoshiri');
  (LEGACY[ruin]||[]).forEach((L,i)=>{if(L.fl!==fl||got[i]||(live&&legGot(ruin,i)))return;
    if(L.hid&&r()>(mono?.8:.35))return;
    got[i]=1;out.push(i);if(live)applyLegacy(ruin,i);});
  return out;
}
function applyLegacy(ruin,i){
  const L=LEGACY[ruin][i];G.legacy=G.legacy||{};(G.legacy[ruin]=G.legacy[ruin]||{})[i]=1;
  if(L.k==='seed'){G.seeds=G.seeds||{};G.seeds[L.v]=1;}
  else if(L.k==='mat')G.mat=(G.mat||0)+L.v;
  else if(L.k==='compost')G.compost=(G.compost||0)+L.v;
  else if(L.k==='info'){G.info=G.info||{};G.info[L.v]=1;}
  else if(L.k==='key'){G.short=G.short||{};G.short[ruin]=L.fl;}
  else if(L.k==='know'){G.know=G.know||{};G.know[L.v]=1;if(L.bonus)G.compost=(G.compost||0)+L.bonus;}
  if(L.t)G.records=(G.records||[]).concat([L.t]);
}
function legText(ruin,i){const L=LEGACY[ruin][i];
  return LEG_ICON[L.k]+' '+L.n+(L.k==='seed'?'（畑で 育てられる）':L.k==='mat'?'（ざいりょう +'+L.v+'）':L.k==='compost'?'（たい肥 +'+L.v+'）':L.k==='info'?'（'+RUINS[L.v].n+'の 場所が わかった）':L.k==='key'?'（つぎから '+(L.fl+1)+'階から 始められる）':L.k==='know'?'（'+KNOW[L.v].n+'：'+KNOW[L.v].d+'）':'');}
// 遺跡の「わかっていること」
function ruinKnown(id){
  const R=RUINS[id],deep=(G.deep&&G.deep[id])||0,cat=hasCatalog(id),done=G.ruins&&G.ruins[id],sc=G.scout&&G.scout[id];
  let h='<h2>📖 '+R.n+'：わかっていること</h2>';
  h+='<p style="font-size:13px;margin:2px 0">いちばん 深く 行った 階：'+(deep?deep+'階':'まだ 入っていない')+(sc||done?'（いちばん奥の とびらまで 行った）':'')+(G.short&&G.short[id]!=null?'<br>🔑 近道：'+(G.short[id]+1)+'階から 始められる':'')+'</p>';
  const L=LEGACY[id]||[];
  if(cat){h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">'+L.filter(x=>x.k==='catalog').map(x=>x.n).join('')+'を 見つけたので、ここに ある ものが わかる。</p><ul class="leg">'+
    L.map((x,i)=>'<li class="'+(legGot(id,i)?'on':'')+'">'+(legGot(id,i)?legText(id,i):x.blur?'？？？（かすれて 読めない）':LEG_ICON[x.k]+' '+x.n)+'<small>'+(x.fl+1)+'階</small></li>').join('')+'</ul>';}
  else{const got=L.map((x,i)=>i).filter(i=>legGot(id,i));
    h+='<p style="font-size:12px;color:var(--dimc,#7a6040)">中に 何が あるかは まだ わからない。どこかに 一覧が あるかも しれない。</p>'+(got.length?'<ul class="leg">'+got.map(i=>'<li class="on">'+legText(id,i)+'<small>'+(L[i].fl+1)+'階</small></li>').join('')+'</ul>':'');}
  if(R.boss&&!done)h+='<p style="font-size:12px">いちばん奥には 動いている 機械が いる（主人公たちで 止める）。</p>';
  return h;
}
// ---- 知識を 手に入れた ときに 見せる 動く 図解（ruin.js の knowShow から）----
const KNOW_EFF={thin:'芽を しぼると、1つ1つの 芋が 大きく なる',earth:'芋が 日に あたらず、緑に なりにくい',fert:'土が ふかふかに なり、作物の 育ちが よく なる',
  fac:'マルチ・防虫ネット・ハウスなどを 畑に つけられる',stake:'くきが たおれず、実が 地面に つかない',prune:'実に 栄養が いき、大きく 育つ',
  poll:'虫が いない ときでも 実が つく',runner:'つるに とられず、実に 栄養が まわる'};
function knowDraw(k,x,t){
  const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
  const W=160,H=96,cyc=3.2,p=(t%cyc)/cyc,ease=v=>v<0?0:v>1?1:v*v*(3-2*v);
  R(0,0,W,H,'#cfe8f4');R(0,58,W,38,'#8a5f3a');R(0,58,W,2,'#a87a4c');for(let i=0;i<20;i++)R((i*37)%W,62+(i*13)%30,2,1,'#6a4628');
  const paw=(px,py)=>{R(px-4,py-3,9,6,'#8a6a4a');R(px-4,py-3,9,1,'#a88a6a');R(px-3,py+3,2,2,'#2a1a10');R(px,py+3,2,2,'#2a1a10');R(px+3,py+3,2,2,'#2a1a10');};
  const leaf=(cx,cy,s,c)=>{x.fillStyle=c||'#4f9a36';x.beginPath();x.ellipse(cx,cy,4*s,2.5*s,0,0,7);x.fill();};
  if(k==='thin'){const kill=Math.floor(ease((p-.1)/.6)*3);const grow=ease((p-.7)/.3);
    for(let i=0;i<5;i++){const cx=60+i*10,keep=i===1||i===3;if(!keep&&i/2|0<kill&&[0,2,4].indexOf(i)<kill)continue;const h=keep?14+grow*12:14;R(cx,58-h,2,h,'#3a7a2a');leaf(cx+1,58-h,keep?1+grow*.5:1);}
    if(p>.1&&p<.7){const j=[0,2,4][Math.min(2,kill)];paw(60+j*10+1,40+Math.sin(t*12)*2);}
    R(68,64,12,8,'#c8a060');R(88,66,10,7,'#c8a060');}
  else if(k==='earth'){const mound=ease((p-.15)/.5);
    const pots=[[62,60],[80,61],[96,60]];for(const [a,b] of pots){R(a,b,11,7,mound>.6?'#c8a060':'#7aa04a');R(a+2,b+1,3,2,mound>.6?'#e0c080':'#9ac06a');}
    if(mound<.6)for(let i=0;i<4;i++)R(40+i*28,8+i*4,2,40-i*4,'rgba(255,240,150,'+(.5-mound*.8)+')');
    x.fillStyle='#8a5f3a';x.beginPath();x.moveTo(40,58);x.quadraticCurveTo(80,58-14*mound,120,58);x.fill();
    R(78,20,2,38-14*mound,'#3a7a2a');leaf(79,20,1.3);leaf(73,28,1);leaf(85,30,1);
    if(p>.12&&p<.65)paw(46+p*60,50-10*mound);}
  else if(k==='fert'){const L=Math.min(3,Math.floor(p*4)),mix=ease((p-.75)/.25);const cols=['#6a8a3a','#a8c858','#6a4628'];
    for(let i=0;i<L;i++)R(50,52-i*6,60,6,mix>0?'#4a3420':cols[i]);if(mix>0)for(let i=0;i<10;i++)R(52+(i*13+t*30)%56,36+(i*7)%18,2,2,'#2e1e10');
    R(124,58-20-mix*10,2,20+mix*10,'#3a7a2a');leaf(125,38-mix*10,1+mix*.6);}
  else if(k==='fac'){const roll=ease((p-.1)/.6);R(20,52,120*roll,8,'#2a2a30');R(20+120*roll-3,50,6,12,'#3a3a44');
    for(let i=0;i<6;i++){const wx=26+i*20;if(wx>20+120*roll)R(wx,50,2,8,'#5aa83a');}
    for(let i=0;i<3;i++){const hx=46+i*34;R(hx,48,4,4,'#5a9a3a');R(hx+1,40,2,8,'#3a7a2a');leaf(hx+2,40,1);}}
  else if(k==='stake'){const up=ease((p-.35)/.4);const lean=(1-up)*14;
    if(p>.15)R(90,12+(1-ease((p-.15)/.2))*-20,3,48,'#a8783a');
    x.strokeStyle='#3a7a2a';x.lineWidth=2;x.beginPath();x.moveTo(84,58);x.quadraticCurveTo(84+lean,36,84+lean*2.2,18+lean);x.stroke();
    leaf(84+lean*1.6,26+lean*.6,1.2);R(84+lean*2-3,22+lean,6,6,'#e83a2a');if(up>.9){R(86,30,6,2,'#f4ecd0');R(86,44,6,2,'#f4ecd0');}}
  else if(k==='prune'){const cut=p>.45,grow=ease((p-.5)/.4);R(80,14,2,44,'#3a7a2a');leaf(74,28,1.2);leaf(88,40,1.2);
    if(!cut){x.strokeStyle='#4a9a32';x.lineWidth=2;x.beginPath();x.moveTo(81,34);x.lineTo(92,24);x.stroke();leaf(94,22,.8);}
    if(p>.2&&p<.5)paw(94,22);R(72,40,7+grow*4,7+grow*4,'#e83a2a');}
  else if(k==='poll'){const m=ease((p-.1)/.4),fr=ease((p-.6)/.35);
    R(40,40,2,18,'#3a7a2a');leaf(41,36,1.2,'#f0d040');R(116,40,2,18,'#3a7a2a');leaf(117,36,1.2,'#f0d040');R(114,42,6,4,'#5a9a3a');
    for(let i=0;i<5;i++){const px=42+(114-42)*m+Math.sin(t*6+i)*3,py=34-Math.sin(m*Math.PI)*16+i;R(px,py,2,2,'#ffe060');}
    if(fr>0)R(112-fr*3,44,6+fr*8,5+fr*6,'#3f8a3a');}
  else if(k==='runner'){const cut=p>.5,grow=ease((p-.55)/.4);R(40,46,20,12,'#3a7a2a');leaf(44,44,1.2);leaf(54,44,1.2);
    if(!cut){x.strokeStyle='#4a9a32';x.lineWidth=1.5;x.beginPath();x.moveTo(60,52);x.quadraticCurveTo(90,40,120,54);x.stroke();leaf(122,52,1);}
    if(p>.3&&p<.55)paw(70,46);R(46,50,6+grow*3,6+grow*3,'#e8303a');}
}
