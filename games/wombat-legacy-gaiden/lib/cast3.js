// 写し：ウォンバット☆レガシーRPG 3 の 遺跡の 色・ロボット・オババ。直接は 変えない
TILESETS[5]={f:'#6a6a64',f2:'#7a7a72',f3:'#55554e',face:'#8a8a80',face2:'#a4a498',top:'#2a2a28',top2:'#363632',bg:['#1a1a18','#3a3a36'],grid:true};
TILESETS[6]={f:'#4f6a6a',f2:'#5f7c7a',f3:'#3c5454',face:'#6a8a88',face2:'#86a8a4',top:'#1a2828',top2:'#243434',bg:['#0f2020','#2a4444'],grid:true,shell:true};
TILESETS[8]={f:'#5a6470',f2:'#6a7480',f3:'#4a5460',face:'#8a96a4',face2:'#aab6c4',top:'#1a222a',top2:'#26303a',bg:['#10161c','#2a3440'],grid:true};
TILESETS[7]={f:'#5a6a4a',f2:'#6c7e58',f3:'#46553a',face:'#7a9a6a',face2:'#a8c890',top:'#1e2a18',top2:'#2a3a22',bg:['#141e10','#34482a'],grid:true,beam:'#9aa890'};
function robotSprite(kind,off){
  const key='robot|'+kind+(off?'|off':'');return cached(key,()=>{
    const c=document.createElement('canvas');c.width=56;c.height=56;const x=c.getContext('2d');
    const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    if(kind==='keeper'){R(18,18,20,26,'#7a8478');R(18,18,20,3,'#a8b4a6');R(18,41,20,3,'#4a524a');R(21,8,14,10,'#7a8478');R(21,8,14,2,'#a8b4a6');R(23,11,10,4,'#111');R(25,12,2,2,off?'#2a2e30':'#9ae8ff');R(29,12,2,2,off?'#2a2e30':'#9ae8ff');
      R(12,22,6,14,'#4a524a');R(38,22,6,14,'#4a524a');R(10,34,6,4,'#7a8478');R(40,34,6,4,'#7a8478');R(22,26,12,8,'#5a6a5a');for(let i=0;i<3;i++)R(24+i*4,28,2,4,'#c8a060');
      R(20,44,6,8,'#4a524a');R(30,44,6,8,'#4a524a');R(27,4,2,4,'#4a524a');R(26,2,4,2,'#ffd060');for(let i=0;i<6;i++)R(16+i*5,46,1,1,'#3a6a2a');return c;}
    const C={wind:['#c8ccc0','#eef0e4','#6a7a8a','#5ac8ff'],carry:['#c89a40','#e8c060','#6a5020','#ff8a2a'],gate:['#5a6a5a','#8a9a8a','#2a3a2a','#5ad8ff'],freeze:['#a8c8d8','#e0f0f8','#4a6a7a','#8af0ff'],volt:['#e8c83a','#fff08a','#5a4a1a','#ffffff'],vault:['#5a6474','#8a98aa','#2e3644','#ff5a4a'],clean:['#8a8a7a','#b8b8a8','#4a4a40','#9aff6a'],guard:['#6a7c90','#9ab0c4','#3a4858','#6af0ff'],pump:['#4a7a7a','#7ab0a8','#284848','#ffd060'],farm:['#5a7a48','#8ab070','#2e4a26','#ffb040']}[kind]||['#777','#aaa','#444','#f44'];
    const [m,l,d]=C,eye=off?'#2a2e30':C[3];
    if(kind==='pump'){R(14,22,28,26,m);R(14,22,28,3,l);R(14,45,28,3,d);R(10,30,6,10,d);R(40,30,6,10,d);R(20,12,16,10,m);R(20,12,16,2,l);R(24,15,8,4,'#111');R(26,16,4,2,eye);
      for(let i=0;i<4;i++)R(18+i*6,34,3,8,d);R(42,8,4,16,d);R(44,6,6,3,d);R(12,48,32,4,'#222');}
    else if(kind==='farm'){R(16,20,24,22,m);R(16,20,24,3,l);R(16,40,24,2,d);R(20,8,16,12,m);R(20,8,16,2,l);R(22,11,12,5,'#111');R(24,12,3,3,eye);R(30,12,3,3,eye);
      R(6,22,10,4,d);R(4,26,4,12,d);R(2,36,8,3,'#c8c8c8');R(2,39,3,4,'#c8c8c8');R(7,39,3,4,'#c8c8c8');
      R(40,22,10,4,d);R(48,26,4,10,d);R(46,35,8,6,'#3a8ac8');R(48,41,2,2,'#8ac8ff');R(52,42,2,2,'#8ac8ff');
      R(14,42,28,6,d);for(let i=0;i<5;i++)R(15+i*6,48,4,4,'#222');R(26,4,4,4,d);R(27,2,2,2,'#ff6a3a');}
    else if(kind==='clean'){R(14,24,28,20,m);R(14,24,28,3,l);R(12,42,32,4,d);R(18,28,20,6,'#111');R(21,30,4,2,eye);R(31,30,4,2,eye);
      R(8,32,6,3,d);R(42,32,6,3,d);R(4,34,6,2,'#c8b890');R(46,34,6,2,'#c8b890');for(let i=0;i<5;i++)R(14+i*6,46,4,3,'#222');R(26,18,4,6,d);R(25,16,6,2,'#ff6a3a');}
    else{R(10,14,36,32,m);R(10,14,36,4,l);R(10,42,36,4,d);R(14,20,28,8,'#111');R(18,22,6,4,eye);R(32,22,6,4,eye);
      R(4,20,6,18,d);R(46,20,6,18,d);R(2,36,10,6,m);R(44,36,10,6,m);R(16,32,24,8,d);for(let i=0;i<5;i++)R(18+i*5,34,3,4,l);
      R(14,46,10,8,d);R(32,46,10,8,d);for(let i=0;i<8;i++){R(10+i*5,13,1,1,'#e8f4ff');}
      // 2章・裏の ボスは 形で 見分けが つく ように（同じ 体に 目じるしを 足す）
      if(kind==='wind'){R(27,0,2,14,d);for(const [a,b] of [[18,2],[30,2],[22,6],[30,6]])R(a,b,8,2,l);R(26,0,4,2,C[3]);R(26,10,4,4,d);}
      if(kind==='carry'){R(12,2,32,12,'#a8783a');R(12,2,32,2,'#c89a5a');R(27,2,2,12,'#7a5020');R(12,7,32,1,'#7a5020');R(2,46,52,4,'#444');for(let i=0;i<6;i++)R(4+i*9,50,6,6,'#222');}
      if(kind==='gate'){for(let i=0;i<5;i++)R(12+i*7,14,2,32,d);R(10,28,36,3,d);R(0,8,10,40,'#4a5a4a');R(46,8,10,40,'#4a5a4a');for(let i=0;i<4;i++){R(2,12+i*10,6,1,C[3]);R(48,16+i*10,6,1,C[3]);}}
      if(kind==='freeze'){for(const [a,b] of [[6,8],[46,10],[4,44],[48,42],[27,2]]){R(a,b+2,5,1,'#ffffff');R(a+2,b,1,5,'#ffffff');}R(10,10,36,3,'#ffffff');R(12,13,2,3,'#e0f4ff');R(30,13,2,4,'#e0f4ff');R(40,13,2,2,'#e0f4ff');}
      if(kind==='volt'){R(15,4,4,10,d);R(37,4,4,10,d);R(14,2,6,3,C[3]);R(36,2,6,3,C[3]);if(!off){R(20,0,3,4,'#fff08a');R(23,3,3,3,'#fff08a');R(26,5,3,4,'#fff08a');R(30,3,3,3,'#fff08a');R(33,0,3,4,'#fff08a');}}
      if(kind==='vault'){R(8,6,7,7,d);R(9,7,5,5,off?'#4a2a2a':'#ff5a4a');R(41,6,7,7,d);R(42,7,5,5,off?'#4a2a2a':'#ff5a4a');R(18,6,20,6,d);R(20,7,16,2,'#c8d0d8');}}
    return c;});
}
const FSPR=new Map();
function sprite(pose,view){const k=(view||'side')+JSON.stringify(pose);if(!FSPR.has(k))FSPR.set(k,toCanvas(view==='front'?renderFront(pose):renderWombat(pose)));return FSPR.get(k);}
function obabaSprite(pose){
  return cached('obaba|'+JSON.stringify(pose||{}),()=>{
    const s=sprite(Object.assign({eye:'half'},pose||{}),'front');const c=document.createElement('canvas');c.width=s.width+6;c.height=s.height;const x=c.getContext('2d');
    x.drawImage(s,0,0);const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
    R(11,3,18,1,'#5a3a78');R(10,4,20,4,'#8a5aa8');R(9,6,22,2,'#8a5aa8');for(const [a,b] of [[13,5],[18,4],[23,5],[27,6],[15,7]])R(a,b,1,1,'#e8d0ff');
    R(30,7,3,2,'#8a5aa8');R(32,9,2,2,'#6a4088');
    R(13,11,4,1,'#f4f0e8');R(24,11,4,1,'#f4f0e8');
    R(39,10,2,21,'#7a5232');R(37,9,4,2,'#7a5232');R(37,11,1,1,'#7a5232');
    return c;});
}
