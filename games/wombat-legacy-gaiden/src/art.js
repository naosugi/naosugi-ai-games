// ===== 絵。どうぶつ・ロボット・作物は シリーズの ものを 使い、ここでは 外伝で 足した ぶんを 描く =====
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};
const rect=x=>(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));};
const flipCv=c=>{const o=mk(c.width,c.height),x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return o;};
const scaleCv=(c,k)=>{const o=mk(Math.round(c.width*k),Math.round(c.height*k)),x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,o.width,o.height);return o;};
// まわりの すきまを 切りとる（足もとを そろえる ため）
function trim(c){const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,r=0,t=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>20){a=Math.min(a,i);r=Math.max(r,i);b=Math.min(b,j);t=Math.max(t,j);}
  if(r<a)return c;const o=mk(r-a+1,t-b+1);o.getContext('2d').drawImage(c,-a,-b);return o;}

// ---- 大収穫機 ミノリ（外伝の さいごの ぬし。前が 右）----
function minoriSprite(){return cached('minori',()=>{const c=mk(104,78),x=c.getContext('2d'),R=rect(x);
  const E=(cx,cy,rx,ry,col)=>{x.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry+.01))));x.fillRect(cx-w,cy+y,w*2+1,1);}};
  R(8,58,66,16,'#1a1c20');R(10,56,62,18,'#33383e');for(let i=0;i<5;i++){E(17+i*12,65,6,6,'#14161a');E(17+i*12,65,4,4,'#6a747e');E(17+i*12,65,1,1,'#c8d0d8');}for(let i=0;i<16;i++)R(9+i*4,73,2,2,'#14161a');
  R(6,30,66,28,'#241a14');R(8,32,62,24,'#b8442e');R(8,32,62,4,'#e8785a');R(8,51,62,5,'#7c2a1c');for(let i=0;i<7;i++)R(12+i*9,38,1,12,'#8e3424');for(let i=0;i<7;i++)R(11+i*9,34,1,1,'#ffd0b0');
  R(12,44,40,4,'#ffd060');for(let i=0;i<10;i++)if(i%2)R(12+i*4,44,4,4,'#2a1c14');           // 黄と 黒の 帯
  E(30,20,23,17,'#22343c');E(30,20,21,15,'#4a7a86');E(30,21,19,13,'#2c505a');                  // 作物を ためる ガラス
  for(const [k,a,b,s] of [['pumpkin',15,16,16],['corn',27,12,16],['tomato',36,17,14],['potato',22,21,14],['eggplant',32,22,13],['melon',12,22,14],['radish',40,22,11]])x.drawImage(produceSprite(k,'A',s),a,b);
  x.globalAlpha=.3;E(22,11,9,4,'#ffffff');x.globalAlpha=1;R(7,30,47,3,'#d8c08a');R(7,32,47,1,'#8a6a3a');
  R(54,12,20,22,'#241a14');R(56,14,16,18,'#c8ccc0');R(56,14,16,3,'#f4f6ea');R(59,19,11,7,'#101418');R(61,21,3,3,'#ff5a4a');R(66,21,3,3,'#ff5a4a');R(61,21,1,1,'#ffd0c0');R(66,21,1,1,'#ffd0c0');R(60,28,9,1,'#6a747e');
  R(62,4,2,9,'#6a747e');R(60,1,6,4,'#ff9a3a');R(61,1,2,2,'#ffe0a0');                         // 赤い 灯
  R(4,14,5,18,'#3a3f46');R(2,11,9,4,'#5a646e');                                             // えんとつ
  R(70,40,12,6,'#5a646e');R(70,40,12,2,'#98a4b0');R(72,50,12,5,'#3a4248');                  // うで
  E(90,54,13,17,'#241a14');E(90,54,11,15,'#8a5a2a');E(90,54,8,12,'#241a14');for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;for(let k=0;k<12;k++)R(90+Math.cos(a)*k*.95,54+Math.sin(a)*k*1.25,2,2,k>8?'#f0f4f8':'#b8c4d0');}E(90,54,3,3,'#ffd060');
  return c;});}
function rawMob(d){return d.spr==='robot'?trim(robotSprite(d.pal)):d.spr==='minori'?minoriSprite():d.spr==='tower'?decoSprite('tower'):enemySprite({spr:d.spr,pal:d.pal,s:d.s});}
// [右むき, 左むき, 白（右）, 白（左）]
const MSPR=new Map();
function mobSprite(id,d){let m=MSPR.get(id);if(!m){let c=rawMob(d);if(d.spr==='robot'||d.spr==='minori'||d.spr==='tower')c=scaleCv(c,d.s);else c=trim(c);
  const f=flipCv(c);m={w:c.width,h:c.height,c:[c,f],f:[silhouette(c,'#ffffff'),silhouette(f,'#ffffff')],z:[silhouette(c,'#7aa0ff'),silhouette(f,'#7aa0ff')]};MSPR.set(id,m);}return m;}
// ---- 主役 ----
function heroSprite(ch,view,pose,flip,job){const L=job||CHARS[ch].look,k='hero|'+ch+(job||'')+'|'+view+'|'+JSON.stringify(pose)+(flip?'F':'');
  return cached(k,()=>{let s;if(L==='obaba')s=view==='front'?obabaSprite(pose):obabaSide(pose);else if(!L)s=view==='side'?padTop(sprite(pose,'side'),8):sprite(pose,'front');else s=wombatSprite(L,view,pose);return flip?flipCv(s):s;});}
const padTop=(c,n)=>{const o=mk(c.width,c.height+n);o.getContext('2d').drawImage(c,0,n);return o;};
function obabaSide(pose){const s=sprite(Object.assign({eye:'half'},pose),'side'),c=mk(s.width,s.height+8),x=c.getContext('2d'),R=rect(x);x.drawImage(s,0,8);const b=8+(pose.bob||0);
  R(23,b+6,12,1,'#5a3a78');R(22,b+7,15,3,'#8a5aa8');R(21,b+9,6,4,'#8a5aa8');R(20,b+12,4,3,'#6a4088');for(const [a,q] of [[25,8],[30,7],[33,9],[23,11]])R(a,b+q,1,1,'#e8d0ff');return c;}

// ---- カードや 持ち物の 絵（24×24）----
const P24={
  claw(x,R){for(let k=0;k<3;k++)for(let i=0;i<15;i++){const w=i<3||i>12?1:i<6||i>9?2:3;R(3+k*6+i*.45,4+i,w+1,1,'#3a2a1a');R(3+k*6+i*.45,4+i,w,1,i<5?'#ffffff':i<10?'#f0e4cc':'#d8b890');}R(2,18,19,3,'#5e4128');R(3,18,17,1,'#a17a53');},
  rump(x,R){x.drawImage(sprite({},'side'),2,9,28,24,1,4,22,18);for(const [a,b] of [[0,5],[1,10],[0,15]]){R(a,b,3,1,'#ffe070');}R(2,2,2,2,'#fff6b0');R(1,19,2,2,'#fff6b0');},
  cube(x,R){const f=(a,b,s)=>{R(a-1,b-1,s+2,s+2,'#24180e');R(a,b,s,s,'#6e4f30');R(a,b,s,Math.round(s*.35),'#a07a4e');R(a,b+s-1,s,1,'#46301c');R(a+1,b+1,2,1,'#c8a070');};f(7,3,9);f(2,13,9);f(13,13,9);},
  fire(x,R){for(const [a,b,w,h,c] of [[7,3,6,4,'#d83a1a'],[5,6,12,12,'#e8501a'],[4,10,15,9,'#e8501a'],[7,9,9,10,'#ff9a2a'],[9,12,6,7,'#ffd850'],[10,15,3,4,'#fff8d0'],[14,4,3,4,'#e8501a']])R(a,b,w,h,c);},
  thunder(x,R){for(const [a,b,w,h] of [[12,1,7,5],[9,5,8,4],[6,9,12,3],[10,12,6,4],[7,15,6,4],[5,19,4,3]]){R(a-1,b-1,w+2,h+2,'#5a3a0a');}for(const [a,b,w,h] of [[12,1,7,5],[9,5,8,4],[6,9,12,3],[10,12,6,4],[7,15,6,4],[5,19,4,3]]){R(a,b,w,h,'#ffd83a');R(a,b,2,h,'#fffac8');}},
  flute(x,R){for(let i=0;i<17;i++){R(3+i,17-i*.75,4,4,'#4a2c12');}for(let i=0;i<17;i++){R(3+i,18-i*.75,3,2,'#c88a42');R(3+i,18-i*.75,2,1,'#f0c078');}for(let i=0;i<4;i++)R(7+i*3,15-i*2.3,1,1,'#2a1608');R(3,3,2,6,'#8ad8ff');R(3,3,5,1,'#8ad8ff');R(1,8,3,2,'#8ad8ff');},
  popcorn(x,R){const f=(a,b)=>{R(a-1,b,8,5,'#a8844a');R(a,b-1,6,7,'#a8844a');R(a,b,6,5,'#fff8e4');R(a+1,b+3,3,2,'#ffd870');R(a+1,b,2,2,'#ffffff');};x.drawImage(produceSprite('corn','A',18),0,6);f(14,2);f(16,10);f(9,1);},
  fang(x,R){for(let i=0;i<17;i++){const w=Math.max(1,8-i*.45);R(6+i*.5-1,3+i,w+2,1,'#4a3a22');R(6+i*.5,3+i,w,1,'#f4ead0');R(6+i*.5+w-2,3+i,Math.min(2,w),1,'#cdb88a');}R(4,2,12,3,'#8a6a3a');R(4,2,12,1,'#c8a060');},
  helm(x,R){ACC.war.side.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')R(1+i*1.55,4+j*2.2,2,3,ACC_COL.war[r[i]]);});},
  compost(x,R){R(3,12,18,9,'#2e1c0e');R(6,8,12,6,'#2e1c0e');R(4,13,16,7,'#6a4424');R(7,9,10,5,'#80552e');for(let i=0;i<9;i++)R(5+(i*5)%14,10+(i*3)%9,2,1,i%2?'#a87a48':'#432a14');R(11,4,1,5,'#4f9a34');R(8,3,3,2,'#8ad048');R(12,2,4,2,'#6ab838');},
  staff(x,R){for(let i=0;i<14;i++)R(5+i*.7,21-i,2,2,'#7a5232');R(12,3,8,8,'#2a3a7a');R(13,4,6,6,'#5a8aff');R(14,5,2,2,'#e0f0ff');R(11,9,3,3,'#d8a840');},
  wire(x,R){for(let i=0;i<4;i++){R(5,5+i*4,14,2,i%2?'#e8b830':'#ffe070');R(18,6+i*4,2,3,'#c8901a');R(4,7+i*4,2,3,'#c8901a');}R(2,3,5,2,'#fff0a0');R(17,20,5,2,'#fff0a0');},
  stone(x,R){R(5,6,14,12,'#2a2c4a');R(7,4,10,16,'#2a2c4a');R(6,7,12,10,'#7a88d8');R(8,5,8,14,'#7a88d8');R(8,7,4,3,'#d0e0ff');R(13,12,4,3,'#ff9ad8');R(9,14,3,2,'#8af0d8');for(const [a,b] of [[1,11],[21,11],[11,1],[11,21]])R(a,b,2,2,'#c8e8ff');},
  seed(x,R){x.drawImage(produceSprite('potato','A',18),3,6);R(11,3,2,5,'#4f9a34');R(7,1,4,3,'#8ad048');R(13,1,5,3,'#6ab838');},
  lantern(x,R){R(8,1,8,2,'#6a747e');R(11,2,2,3,'#6a747e');R(6,5,12,3,'#8a5a2a');R(7,8,10,10,'#ffcf5a');R(9,10,6,7,'#fff6c8');R(6,8,1,10,'#5a3a1a');R(17,8,1,10,'#5a3a1a');R(12,8,1,10,'#c88a3a');R(5,18,14,3,'#8a5a2a');},
  boots(x,R){R(4,4,8,13,'#2a1a10');R(5,5,6,11,'#b8442e');R(5,5,6,2,'#f4e0c0');R(4,14,17,7,'#2a1a10');R(5,14,15,5,'#b8442e');R(5,19,15,1,'#f4e0c0');R(13,15,5,1,'#f08a6a');for(let i=0;i<3;i++)R(0,7+i*4,3-i%2,1,'#c8e8ff');},
  bento(x,R){R(2,8,20,12,'#2a1a10');R(3,9,18,10,'#8a5a30');R(4,10,16,8,'#f4ecd0');R(4,10,8,8,'#6ab83a');for(let i=0;i<6;i++)R(5+i%3*2,11+(i/3|0)*3,1,3,'#3f8a26');R(13,11,3,3,'#e8503a');R(17,14,2,3,'#ffc83a');R(3,6,18,2,'#b8834a');},
  // 道具屋
  hp(x,R){R(2,10,20,11,'#5a4028');R(5,7,14,6,'#5a4028');R(7,11,10,10,'#1a100a');R(3,9,4,2,'#8c6f52');R(8,6,8,2,'#8c6f52');R(10,15,2,2,'#fff');R(13,15,2,2,'#fff');},
  pow(x,R){R(3,12,18,8,'#3a3f46');R(4,12,16,6,'#98a4b0');R(4,12,16,2,'#d8e0e8');for(const [a,b] of [[7,7],[12,4],[17,7]]){R(a,b,1,4,'#ffe070');}R(10,8,5,2,'#fff6c0');},
  armor(x,R){R(4,4,16,17,'#3e2a1a');R(5,5,14,15,'#86613f');R(5,5,14,3,'#a9845d');for(let i=0;i<12;i++)R(6+(i*5)%12,8+(i*3)%11,1,2,'#5e4128');R(9,4,6,4,'#d1b796');},
  speed(x,R){for(const [a,b] of [[4,10],[13,5]]){R(a,b,7,8,'#5e4128');R(a+1,b+1,5,5,'#a17a53');for(let i=0;i<3;i++)R(a+i*2.5,b-2,1,3,'#e2d9ca');}},
  growth(x,R){x.drawImage(sprite({eye:'happy'},'front'),6,2,28,28,0,1,24,23);},
  dig(x,R){R(3,17,18,4,'#5a3a1e');R(5,14,14,4,'#8a5a32');R(8,12,8,4,'#1a0f08');R(11,2,2,7,'#ffe070');R(9,7,6,2,'#ffe070');R(10,9,4,1,'#ffe070');R(11,10,2,1,'#ffe070');},
  reroll(x,R){R(5,4,11,14,'#5a4a3a');R(6,5,9,12,'#fffaf0');R(10,8,11,14,'#5a4a3a');R(11,9,9,12,'#ffe9a8');R(13,12,5,2,'#d8963a');R(13,16,5,1,'#d8963a');},
  digp(x,R){P24.dig(x,R);for(const [a,b] of [[2,11],[19,11],[4,5],[18,5]]){R(a-1,b+1,5,1,'#ff7a2a');R(a+1,b-1,1,5,'#ff7a2a');R(a,b,3,3,'#fff6b0');}},
  digr(x,R){P24.dig(x,R);R(0,10,7,2,'#8ad8ff');R(0,8,2,6,'#8ad8ff');R(17,10,7,2,'#8ad8ff');R(22,8,2,6,'#8ad8ff');},
  dig2(x,R){R(1,16,10,4,'#8a5a32');R(3,14,6,4,'#1a0f08');R(13,16,10,4,'#8a5a32');R(15,14,6,4,'#1a0f08');for(const a of [5,17]){R(a,3,2,6,'#ffe070');R(a-2,8,6,2,'#ffe070');R(a-1,10,4,1,'#ffe070');}},
  ally(x,R){x.drawImage(wombatSprite('war','front',{}),0,8,40,32,-1,5,18,15);x.drawImage(wombatSprite('kar','front',{}),0,8,40,32,8,9,18,15);},
  mag(x,R){P24.stone(x,R);},
  wonup(x,R){x.drawImage(icon('won'),0,4,18,18);R(18,4,3,12,'#3aa85a');R(16,6,7,2,'#3aa85a');R(17,4,5,2,'#3aa85a');R(18,2,3,2,'#3aa85a');},
  leaf(x,R){for(let i=0;i<16;i++){const w=Math.sin((i+1)/17*Math.PI)*7;R(12-w+Math.sin(i*.25)*2,3+i,w*2,1,i%4===0?'#8ac8a0':'#4f9a78');}for(let i=0;i<18;i++)R(12+Math.sin(i*.25)*2,3+i,1,1,'#c8f0d8');},
};
function icon(k){return cached('ic|'+k,()=>{const c=mk(24,24),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const crop={potato:'potato',pumpkin:'pumpkin',melon:'melon'}[k];if(crop)x.drawImage(produceSprite(crop,'A',22),1,1);else if(k==='corn')P24.popcorn(x,rect(x));else if(k==='won'){const R=rect(x);R(6,4,12,16,'#7a5a10');R(4,6,16,12,'#7a5a10');R(7,5,10,14,'#ffd34d');R(5,7,14,10,'#ffd34d');R(7,6,4,3,'#fff6c0');R(8,9,1,5,'#8a6410');R(12,9,1,5,'#8a6410');R(16,9,1,5,'#8a6410');R(10,13,1,2,'#8a6410');R(14,13,1,2,'#8a6410');R(7,11,11,1,'#8a6410');}
  else if(P24[k])P24[k](x,rect(x));return c;});}
// 進化した わざの 絵：金の ふちと 光
function iconEvo(k){return cached('ie|'+k,()=>{const s=icon(k),c=mk(24,24),x=c.getContext('2d'),g=silhouette(s,'#ffcf3a');for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])x.drawImage(g,a,b);x.drawImage(s,0,0);const R=rect(x);R(19,2,1,5,'#fff');R(17,4,5,1,'#fff');return c;});}
// 画面に おく ための <canvas> の 札（あとで bindIcons が 絵を 入れる）
const ic=(k,sz,evo)=>'<canvas class="ic" width="24" height="24" data-ic="'+k+'"'+(evo?' data-evo="1"':'')+' style="width:'+sz+'px;height:'+sz+'px"></canvas>';
function bindIcons(el){el.querySelectorAll('canvas[data-ic]').forEach(c=>{const x=c.getContext('2d');x.clearRect(0,0,24,24);x.drawImage(c.dataset.evo?iconEvo(c.dataset.ic):icon(c.dataset.ic),0,0);});
  el.querySelectorAll('canvas[data-mob]').forEach(c=>{const d=dexDef(c.dataset.mob);if(!d)return;const s=rawMob(d.spr==='robot'||d.spr==='minori'?d:Object.assign({},d,{s:1}));const t=c.dataset.hid?silhouette(trim(s),'#4a3c30'):trim(s),k=Math.min(c.width/t.width,c.height/t.height,1.5),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(t,(c.width-t.width*k)/2,c.height-t.height*k,t.width*k,t.height*k);});
  el.querySelectorAll('canvas[data-hero]').forEach(c=>{let s=heroSprite(c.dataset.hero,'front',{eye:c.dataset.eye||undefined},false,c.dataset.job||undefined);if(c.dataset.hid)s=silhouette(s,'#3a2e24');const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(s,Math.round((c.width-40)/2),c.height-s.height);});}

// ---- 数字（ダメージ）：3×5 の ドットの 字に ふちを つける ----
const DIG=['757','262','717','717','557','747','747','711','757','757'].map((_,i)=>[['111','101','101','101','111'],['010','110','010','010','111'],['111','001','111','100','111'],['111','001','111','001','111'],['101','101','111','001','001'],['111','100','111','001','111'],['111','100','111','101','111'],['111','001','010','010','010'],['111','101','111','101','111'],['111','101','111','001','111']][i]);
const DCV={};function digitCv(n,col){const k=n+col;if(DCV[k])return DCV[k];const c=mk(8,12),x=c.getContext('2d'),R=rect(x);for(const [f,o] of [['#1a0f0a',1],[col,0]])DIG[n].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='1'){if(o)R(1+i*2-1,1+j*2-1,4,4,f);else R(1+i*2,1+j*2,2,2,f);}});return DCV[k]=c;}

// ---- 地面 256×256 の 大きな タイル。同じ 場所は いつも 同じ 絵 ----
const CH=256,GROUND=new Map();
const h2=(x,y,s)=>{let h=(x*374761393+y*668265263+(s||0)*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const isPlot=(cx,cy)=>h2(cx,cy,3)<.45&&!(cx===0&&cy===0);
function groundChunk(st,ly,cx,cy){const k=st+ly+'|'+cx+'|'+cy;let c=GROUND.get(k);if(c){GROUND.delete(k);GROUND.set(k,c);return c;}
  c=mk(CH,CH);const x=c.getContext('2d'),R=rect(x),r=rng((cx*7919+cy*104729+ly*31)|0);
  if(st==='field'){
    R(0,0,CH,CH,'#5f9148');for(let i=0;i<26;i++){x.fillStyle=i%2?'#679a4e':'#588843';const a=16+r()*34,b=8+r()*16;x.beginPath();x.ellipse(a+r()*(CH-a*2),b+r()*(CH-b*2),a,b,0,0,7);x.fill();}   // はしを またがない（つぎ目が 見えない ように）
    for(let i=0;i<260;i++){const a=r()*CH|0,b=r()*CH|0;R(a,b,1,2,r()<.5?'#76aa58':'#4a7836');if(r()<.16){R(a+1,b-1,1,3,'#86bc64');R(a-1,b,1,2,'#86bc64');}}
    for(let i=0;i<14;i++){const a=r()*CH|0,b=r()*CH|0,q=['#fff6c0','#ffd84a','#ffb0c8','#ffffff'][r()*4|0];R(a,b,2,2,q);R(a+3,b+2,2,2,q);R(a+1,b+2,1,2,'#3f6e2e');}
    if(isPlot(cx,cy)){const w=112+(r()*4|0)*16,h=72+(r()*3|0)*16,X=24+(r()*(CH-w-48)|0),Y=24+(r()*(CH-h-48)|0),crop=['potato','corn','pumpkin','cabb','tomato'][r()*5|0];
      R(X-3,Y-3,w+6,h+6,'#4b7a38');R(X,Y,w,h,'#7a5634');for(let j=0;j<h;j+=16){R(X,Y+j,w,4,'#8f6840');R(X,Y+j+4,w,2,'#9a744a');R(X,Y+j+12,w,4,'#5e4026');for(let i=0;i<10;i++)R(X+r()*w,Y+j+r()*14,2,1,r()<.5?'#a8845a':'#553820');
        for(let i=8;i<w-6;i+=18){if(r()<.28)continue;const a=X+i+(r()*3|0),b=Y+j+10,g=['#2e6a22','#428a30','#5eaa42','#86c860'];
          if(crop==='corn'){R(a,b-13,2,14,g[1]);R(a-4,b-9,4,1,g[2]);R(a-5,b-8,2,3,g[2]);R(a+2,b-7,4,1,g[2]);R(a+5,b-6,2,3,g[2]);R(a-1,b-15,4,3,'#e8c860');}
          else{R(a-5,b-3,11,4,g[0]);R(a-6,b-5,13,3,g[1]);R(a-4,b-7,9,3,g[2]);R(a-2,b-8,4,2,g[3]);if(crop==='pumpkin'){R(a+3,b-2,6,4,'#c8641a');R(a+4,b-2,2,3,'#f09a3a');}if(crop==='tomato'){R(a-4,b-4,2,2,'#e03a2a');R(a+3,b-5,2,2,'#e03a2a');}if(crop==='cabb'){R(a-2,b-5,5,3,'#c8e8a0');}}}}}
    else if(r()<.5){x.fillStyle='#8a8452';const y0=24+r()*(CH-48);x.globalAlpha=.55;for(let i=0;i<9;i++){x.beginPath();x.ellipse(32+i*23,y0+Math.sin(i*.7)*12,20,9,0,0,7);x.fill();}x.globalAlpha=1;}
  }else if(PAL_G[st])placeGround(st,x,R,r,cx,cy);
  else{const ts=st==='hole'?LAYERS[ly].ts:STAGES[st].ts||8,T=TILESETS[ts],bd=STAGES[st].bound;
    for(let j=0;j<16;j++)for(let i=0;i<16;i++){const wy=cy*CH+j*16;let kind='floor';if(bd){if(wy<-bd-32||wy>=bd+16)kind='wall';else if(wy<-bd)kind='face';}x.drawImage(tileCanvas(ts,kind,(r()*5)|0),i*16,j*16);}
    if(st==='hole'){for(let i=0;i<10;i++){const a=r()*236|0,b=r()*240|0,q=r();
        if(q<.5){R(a,b+4,10,4,T.f3);R(a+1,b,8,6,T.face);R(a+2,b,5,2,T.face2);}                                    // 石
        else if(ly===0){R(a,b,14,2,T.f3);R(a+4,b+2,10,1,T.f3);}                                                    // 土の われめ
        else if(ly===1){for(let n=0;n<26;n++)R(a+n,b+Math.sin(n*.3+q*9)*4,2,3,n%5?'#7a5c34':'#93744a');}            // 根
        else if(ly===2){x.fillStyle='#356478';x.beginPath();x.ellipse(a+12,b+6,15,6,0,0,7);x.fill();R(a+5,b+4,9,1,'#8ad0e0');R(a+14,b+8,5,1,'#8ad0e0');} // 水たまり
        else if(ly===3){for(const [u,v,w2,c2] of [[0,4,4,'#7cf0ff'],[4,0,5,'#c8b0ff'],[9,5,4,'#ff8ad8']]){R(a+u,b+v,w2,9-v,c2);R(a+u,b+v,1,9-v,'#ffffff');}} // オパール
        else{R(a,b+2,12,2,'#e0d8b8');R(a-1,b,3,6,'#f0e8cc');R(a+11,b,3,6,'#f0e8cc');}}}                              // 骨
    else{const Y=-bd-cy*CH;for(let i=0;i<4;i++){if(Y>=0&&Y<CH+30){const a=12+i*62;R(a,Y-30,42,28,'#1a222a');R(a+2,Y-28,38,24,'#2c4a5a');for(let n=0;n<5;n++){const q=['potato','corn','tomato','pumpkin','eggplant','radish','cucumber'][r()*7|0];x.drawImage(produceSprite(q,'B',12),a+3+n*7,Y-17);}R(a+2,Y-28,38,2,'#8af0ff');x.globalAlpha=.15;R(a+6,Y-26,5,20,'#fff');x.globalAlpha=1;}}
      for(let i=0;i<5;i++){const a=(r()*15|0)*16,b=(r()*15|0)*16;if(Math.abs(cy*CH+b)>bd-20)continue;if(r()<.5){R(a+1,b+1,14,14,'#3e4854');for(let n=0;n<3;n++)R(a+3,b+3+n*4,10,2,'#14181e');}else{R(a,b+6,32,4,'#c8a040');for(let n=0;n<4;n++)R(a+n*8,b+6,4,4,'#2a2c30');}}}}
  GROUND.set(k,c);if(GROUND.size>40)GROUND.delete(GROUND.keys().next().value);return c;}
// 立っている もの（木・かかし・わら）。あたりは ない
function decoOf(st,ly,cx,cy){const out=[];if(STAGES[st].bound)return out;const n=st==='field'?3:DECO_N[st]||1;for(let i=0;i<n;i++){const q=h2(cx*9+i,cy*7,5+ly);if(st==='field'&&isPlot(cx,cy)&&i)continue;const x=cx*CH+h2(cx*3+i,cy,11)*CH,y=cy*CH+h2(cx,cy*3+i,12)*CH;if(Math.abs(x)<70&&Math.abs(y)<70)continue;
    const k=DECO_N[st]?placeDecoKind(st,q):st==='field'?(isPlot(cx,cy)?'scare':q<.5?'tree':q<.68?'hay':q<.82?'bush':null):(q<.7?'rock'+ly:null);if(k)out.push({k,x,y});}return out;}
function decoSprite(k){return cached('deco|'+k,()=>{const c=mk(84,104),x=c.getContext('2d'),R=rect(x),E=(a,b,rx,ry,col)=>{x.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry+.01))));x.fillRect(Math.round(a-w),Math.round(b+y),w*2+1,1);}};
  if(k==='tree'){E(42,100,16,3,'rgba(10,20,10,.35)');for(let i=0;i<62;i++){const w=4+(i>50?3:0)+(i<8?-1:0);R(40+Math.sin(i*.06)*3,40+i,w,1,'#b8ae9c');R(40+Math.sin(i*.06)*3,40+i,2,1,'#e8e0d2');if(i%9===4)R(42+Math.sin(i*.06)*3,40+i,2,3,'#8a7e6c');}
    for(let i=0;i<14;i++)R(42+i,52-i,2,2,'#c8beac');for(const [a,b,r1,r2] of [[26,30,20,11],[56,26,20,12],[40,14,22,12],[18,20,12,7],[66,36,14,7]]){E(a,b+3,r1,r2,'#2e4a3c');E(a,b,r1,r2,'#44685a');E(a-3,b-3,r1*.7|0,r2*.6|0,'#5e8672');}
    const r=rng(4);for(let i=0;i<90;i++){const a=r()*76+4,b=r()*40+2;if(x.getImageData(a,b,1,1).data[3])R(a,b,1,3,r()<.5?'#7ca48c':'#385a4a');}}
  else if(k==='hay'){E(42,98,20,4,'rgba(10,20,10,.35)');R(24,74,36,24,'#5a4418');R(25,75,34,22,'#d8b050');R(25,75,34,4,'#f4d888');R(25,92,34,5,'#a88030');const r=rng(6);for(let i=0;i<50;i++)R(26+r()*31,76+r()*19,3,1,r()<.5?'#f0d078':'#b08a38');R(33,75,2,22,'#8a5a2a');R(49,75,2,22,'#8a5a2a');}
  else if(k==='bush'){E(42,99,18,3,'rgba(10,20,10,.35)');for(const [a,b] of [[30,92],[54,92],[42,86]]){E(a,b,12,8,'#2e5a26');E(a-1,b-2,10,6,'#4a8236');E(a-3,b-4,5,3,'#6aa44e');}for(const [a,b] of [[28,88],[46,82],[55,90],[38,93]])R(a,b,2,2,'#ffb0c8');}
  else if(k==='scare'){E(42,100,10,2,'rgba(10,20,10,.35)');R(41,58,3,42,'#7a5232');R(24,66,37,3,'#7a5232');R(31,64,23,20,'#3a5a9a');R(31,64,23,3,'#5a80c8');R(24,65,8,6,'#3a5a9a');R(53,65,8,6,'#3a5a9a');R(36,73,5,5,'#d8a040');R(22,66,3,5,'#f0d078');R(60,66,3,5,'#f0d078');E(42,54,8,8,'#e8cf98');R(38,52,2,3,'#2a1a10');R(45,52,2,3,'#2a1a10');R(39,58,7,1,'#8a4a2a');R(29,46,27,3,'#a8742a');R(35,38,15,9,'#c8903a');R(35,44,15,2,'#8a2a1a');}
  else if(!k.startsWith('rock'))placeDeco(k,x,R,E);
  else{const ly=+k.slice(4),T=TILESETS[LAYERS[ly].ts];E(42,99,20,4,'rgba(0,0,0,.35)');const B=[[18,97,48],[16,93,52],[18,86,48],[23,79,38],[27,73,22],[30,69,14]];for(const [a,b,w] of B)R(a-1,b-1,w+2,9,'#100a08');B.forEach(([a,b,w],i)=>{R(a,b,w,7,i%2?T.face:mixHex(T.face,T.top,.25));R(a+2,b,w*.45,2,T.face2);R(a+w-5,b+2,4,5,mixHex(T.face,T.top,.5));});R(34,84,2,9,T.top);R(36,91,6,2,T.top);
    if(ly===3)for(const [a,b,h,c2] of [[50,50,16,'#7cf0ff'],[56,58,12,'#ff8ad8'],[44,60,10,'#c8b0ff']]){R(a-1,b-1,6,h+1,'#2a2040');R(a,b,4,h,c2);R(a,b,1,h,'#fff');}
    if(ly===1||ly===0)for(const [a,b] of [[26,92],[60,90]]){R(a,b,2,7,'#e8dcc8');R(a-3,b-3,8,4,ly?'#8ad048':'#c8503a');R(a-1,b-3,2,1,'#fff');}
    if(ly===4){R(30,70,14,3,'#f0e8cc');R(28,68,4,7,'#f0e8cc');R(42,68,4,7,'#f0e8cc');}}
  return trim(c);});}

// ---- ロゴ：3と 同じ 作り方（題字を 1ドットずつ 塗る。Webフォントは 使わない）----
let logoCv=null;
function makeLogo(){if(logoCv)return logoCv;const W=204,H=96,F='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",system-ui,sans-serif';
  const t=mk(W,H).getContext('2d');t.fillStyle='#fff';t.textAlign='center';t.textBaseline='middle';
  t.font='900 21px '+F;t.fillText('ウォンバット☆',W/2,15);let gx;{const A='レガシーRPG 3',B='外伝';let a=18,b=29,wa,wb;for(;;){t.font='900 '+a+'px '+F;wa=t.measureText(A).width;t.font='900 '+b+'px '+F;wb=t.measureText(B).width;if(wa+wb+7<=W-8||a<13)break;a--;b-=1.5;}const x0=(W-wa-wb-7)/2;gx=Math.round(x0+wa+3);t.font='900 '+a+'px '+F;t.fillText(A,x0+wa/2,49);t.font='900 '+b+'px '+F;t.fillText(B,x0+wa+7+wb/2,47);}   // 字の 幅は 端末で ちがうので、はかって ならべる
  t.font='bold 14px '+F;t.fillText('〜 収穫祭の 長い夜 〜',W/2,82);
  const d=t.getImageData(0,0,W,H).data,m=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>120;const near=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(m(x+i,y+j))return true;return false;};
  const c=mk(W,H+3),g=c.getContext('2d'),P=(x,y,f)=>{g.fillStyle=f;g.fillRect(x,y,1,1);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(near(x,y,2))P(x,y+2,'#0c0818');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g2=y>=30&&y<66&&x>=gx;if(!m(x,y)&&near(x,y,y>68?1:2))P(x,y,g2?'#4a0f1e':y>68?'#2a2450':'#3e2410');}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!m(x,y))continue;const g2=y>=30&&y<66&&x>=gx;
    if(y>68){P(x,y,!m(x,y-1)?'#ffffff':y<83?'#e8ecff':'#b8c0f0');continue;}
    const k=y<29?(y-4)/22:g2?(y-33)/28:(y-39)/17;P(x,y,!m(x,y-1)?'#ffffff':g2?(k<.3?'#ffe0c8':k<.55?'#ff9a5a':k<.8?'#e85038':'#a82838'):(k<.25?'#fff6c8':k<.55?'#ffd060':k<.8?'#f0a838':'#c87a28'));}
  return logoCv=c;}
// ---- 夜の 畑の 大きな 絵（トップ・導入・結末で 使う）。k：0 夜 〜 1 夜明け ----
const lerpC=(a,b,k)=>mixHex(a,b,Math.max(0,Math.min(1,k)));
function drawNight(x,W,H,t,k,hz){const R=rect(x),y0=Math.round(H*(hz||.46)),E=(a,b,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(Math.round(a),Math.round(b),rx,ry,0,0,7);x.fill();};
  const g=x.createLinearGradient(0,0,0,y0);g.addColorStop(0,lerpC('#0c1030','#4a6ab0',k));g.addColorStop(.6,lerpC('#28265e','#e89aa0',k));g.addColorStop(1,lerpC('#5a4a86','#ffd898',k));x.fillStyle=g;x.fillRect(0,0,W,y0);
  for(let i=0;i<70;i++){const a=(i*53+7)%W,b=(i*31)%(y0*.8|0);x.globalAlpha=(1-k)*(.45+.55*Math.sin(t*2+i))*.9;R(a,b,i%9?1:2,i%9?1:2,'#fff8e0');}x.globalAlpha=1;
  if(k<.6){x.globalAlpha=1-k/.6;const mx=W*.8,my=y0*.34;E(mx,my,22,22,'rgba(255,244,200,.12)');E(mx,my,14,14,'#fff2c4');E(mx-4,my-3,3,2,'#e8d49a');E(mx+5,my+4,4,3,'#e8d49a');E(mx+1,my-8,2,2,'#e8d49a');x.globalAlpha=1;}
  if(k>.3){const sy=y0+10-(k-.3)*34;E(W/2,sy,40,40,'rgba(255,230,150,.25)');E(W/2,sy,20,20,'#fff4c8');}
  x.fillStyle=lerpC('#1c2048','#6a7490',k);x.beginPath();x.moveTo(0,y0);for(let X=0;X<=W;X+=5)x.lineTo(X,y0-9+Math.sin(X*.03+1)*6);x.lineTo(W,y0+2);x.lineTo(0,y0+2);x.fill();
  const q=x.createLinearGradient(0,y0,0,H);q.addColorStop(0,lerpC('#2c4a48','#78ac58',k));q.addColorStop(1,lerpC('#152a2c','#447432',k));x.fillStyle=q;x.fillRect(0,y0,W,H-y0);
  for(let i=0;i<110;i++)R((i*37)%W,y0+4+(i*23)%(H-y0-4),1,2,i%3?lerpC('#3c5e54','#8abc64',k):lerpC('#1e3836','#568a3c',k));
  return y0;}
function drawHouse(x,a,b,k,t){const R=rect(x);R(a,b-22,40,22,lerpC('#3a2c34','#a87a50',k));R(a,b-22,40,2,lerpC('#54424a','#c89a6a',k));for(let i=0;i<12;i++)R(a-4+i,b-24-i,48-i*2,1,i%3?lerpC('#4a3430','#c8944a',k):lerpC('#5e4438','#e0b468',k));R(a+15,b-14,9,14,lerpC('#1e1620','#5a3a22',k));const f=.75+.25*Math.sin(t*3+a);x.globalAlpha=f;R(a+4,b-15,7,6,'#ffd070');R(a+29,b-15,7,6,'#ffd070');x.globalAlpha=1;R(a+7,b-15,1,6,'#5a3a22');R(a+32,b-15,1,6,'#5a3a22');}
// 作物の 山（w こぶん の ひろさ）
function drawPile(x,cx,by,n,sz){const C=['potato','pumpkin','corn','tomato','eggplant','melon','radish','cucumber','satsuma'];let i=0,row=0;const base=Math.ceil(Math.sqrt(n*2));while(i<n&&row<12){const w=base-row;if(w<=0)break;for(let j=0;j<w&&i<n;j++,i++)x.drawImage(produceSprite(C[(i*5+row)%C.length],'A',sz),Math.round(cx-w*sz*.36+j*sz*.72),Math.round(by-sz-row*sz*.55));row++;}}
