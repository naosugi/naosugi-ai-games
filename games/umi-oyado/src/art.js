
/* ---------- 絵の部品（素材の絵がそろうまでの仮の絵。c の原点を中心に、だいたい100の大きさで描く） ---------- */
const cvs=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return[k,k.getContext('2d')]};
const lg=(c,x,y,X,Y,...s)=>{const g=c.createLinearGradient(x,y,X,Y);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g},rg=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const el=(c,x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2)};
const ink=(c,f,s,w=3)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()}};
function starP(c,r,k=.5,n=5,rot=-PI/2,x=0,y=0){c.beginPath();for(let i=0;i<=n*2;i++){const a=rot+i*PI/n,q=i%2?r*k:r;const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}
// 顔。m：0ふつう 1にっこり 2びっくり
function face(c,x,y,s,m,t,o={}){const d=o.d||16,bl=m===0&&t%4<.13,K=o.k||'#3b2430';c.save();c.translate(x,y);c.scale(s,s);
 for(const q of[-1,1]){c.save();c.translate(q*d,0);if(m===1||bl){c.beginPath();if(bl)c.moveTo(-5,0),c.lineTo(5,0);else c.arc(0,3,6,PI*1.1,PI*1.9);ink(c,0,K,3.4)}else{el(c,0,0,5.6,m===2?8:7);ink(c,K);el(c,-1.6,-2.6,2.2);ink(c,'#fff');el(c,1.8,2.4,1.1);ink(c,'#ffffffbb')}el(c,q*9,10,5.5,3.6);ink(c,o.ch||'#ff7f8e88');c.restore()}
 c.beginPath();if(m===2){c.ellipse(0,11,3.6,4.6,0,0,PI*2);ink(c,'#a8344c',K,2)}else if(m===1){c.arc(0,7,7,0,PI);c.closePath();ink(c,'#b53d55',K,2.4)}else{c.arc(0,7,5,.15*PI,.85*PI);ink(c,0,K,2.8)}c.restore()}

/* ---------- ぬの ---------- */
const CL=[{k:'star',a:'#274a8f',b:'#35609f',m:'#ffe08a'},{k:'stripe',a:'#ff8f6b',b:'#fff1d6',m:'#ff8f6b'},{k:'dot',a:'#f7a8c4',b:'#fff',m:'#fff'}];
const TILE=CL.map((q,i)=>{const[k,c]=cvs(160,160);c.fillStyle=q.a;c.fillRect(0,0,160,160);
 if(i===0){for(const[x,y,r,ro,f]of[[40,42,24,-.2,'#ffe08a'],[120,118,28,.3,'#ffe08a'],[118,36,12,.5,'#fff3cf'],[38,122,13,0,'#9fd6ff'],[78,82,8,.2,'#fff3cf']]){starP(c,r,.52,5,ro-PI/2,x,y);c.lineWidth=r*.3;ink(c,f,f,r*.3)}}
 if(i===1){c.fillStyle=q.b;for(let x=0;x<160;x+=40)c.fillRect(x,0,20,160);c.fillStyle='#4fb9b3';for(let x=8;x<160;x+=40)c.fillRect(x,0,5,160)}
 if(i===2){for(const[x,y,r,f]of[[40,40,22,'#fff'],[120,120,22,'#fff'],[120,40,13,'#fff2a8'],[40,120,13,'#b9ecdf']]){el(c,x,y,r);ink(c,f)}}
 c.globalAlpha=.1;c.strokeStyle='#fff';c.lineWidth=1.5;for(let x=0;x<160;x+=5){c.beginPath();c.moveTo(x,0);c.lineTo(x,160);c.moveTo(0,x);c.lineTo(160,x);c.stroke()}return k});
const PAT=[];const pat=(c,i)=>PAT[i]||(PAT[i]=c.createPattern(TILE[i],'repeat'));
// 巻いた布。下に布のはしが垂れる
function roll(c,i,t,sel){const sw=Math.sin(t*2+i)*3;c.beginPath();c.moveTo(-44,-18);c.lineTo(44,-18);c.lineTo(44+sw,40);for(let k=0;k<4;k++)c.quadraticCurveTo(33+sw-k*22,54,22+sw-k*22,40);c.lineTo(-44,-18);c.closePath();c.save();c.clip();c.scale(.62,.62);c.fillStyle=pat(c,i);c.fillRect(-90,-90,180,200);c.restore();ink(c,0,'#5b2f3f',4);
 c.beginPath();c.roundRect(-52,-42,104,32,16);c.save();c.clip();c.scale(.62,.62);c.rotate(.12);c.fillStyle=pat(c,i);c.fillRect(-120,-120,240,240);c.restore();c.fillStyle=lg(c,0,-42,0,-10,'#ffffff66','#ffffff00','#00000033');c.fill();ink(c,0,'#5b2f3f',4);
 for(const q of[-1,1]){el(c,q*55,-26,8,13);ink(c,'#e9c08a','#5b2f3f',3.5)}}
// 布から泳ぎ出す柄
function motif(c,i,t,s=1){c.save();c.scale(s,s);if(i===0){c.rotate(Math.sin(t*3)*.3);starP(c,20,.55);ink(c,'#ffe08a','#ffe08a',8);face(c,0,-1,.55,0,t,{d:10})}
 else if(i===1){c.beginPath();for(let k=0;k<=14;k++)c.lineTo((k-7)*5,Math.sin(t*6-k*.6)*7);ink(c,0,'#fff1d6',16);ink(c,0,'#ff8f6b',8);}
 else{el(c,0,0,18+Math.sin(t*5),18-Math.sin(t*5));ink(c,'#ffffffcc','#f7a8c4',4);face(c,0,-2,.5,1,t,{d:10})}c.restore()}

/* ---------- おきゃくさん ---------- */
const G={
 hitode:{c:0,d(c,t,m,a){c.rotate(Math.sin(t*2)*.12);const g=rg(c,-8,-12,60,'#ffd27a','#ff9d4d','#f27c3c');starP(c,44,.5);ink(c,'#ff9d4d','#a84a1f',18);starP(c,44,.5);ink(c,g,'#ff9d4d',11);c.fillStyle='#ffe7b0';for(let i=0;i<5;i++)for(let k=1;k<3;k++){const b=-PI/2+i*PI*.4;el(c,Math.cos(b)*(16+k*13),Math.sin(b)*(16+k*13),4.6-k);c.fill()}face(c,0,-2,.95,m,t,{d:12})}},
 kurage:{c:0,d(c,t,m,a){const q=Math.sin(t*3)*3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-28+i*14,6);c.bezierCurveTo(-34+i*14+q*2,22,-20+i*14-q*2,34,-28+i*14+q,48);ink(c,0,i%2?'#bfe3ff':'#e7d3ff',6)}c.beginPath();c.moveTo(-42-q,8);c.bezierCurveTo(-44-q,-54,44+q,-54,42+q,8);for(let i=0;i<4;i++)c.quadraticCurveTo(31-i*21,19,21-i*21,8);c.closePath();ink(c,rg(c,-10,-26,60,'#ffffff','#cfe6ff','#9db7f5'),'#4c62a8',4);starP(c,7,.5,5,-PI/2,-20,-22);ink(c,'#ffe08a');starP(c,7,.5,5,-PI/2,18,-26);ink(c,'#ffe08a');face(c,0,-8,.9,m,t,{d:14})}},
 sima:{c:1,d(c,t,m,a){const w=Math.sin(t*6)*6;c.beginPath();c.moveTo(-26,0);c.quadraticCurveTo(-46,-26+w,-52,-22+w);c.quadraticCurveTo(-42,0,-52,24+w);c.quadraticCurveTo(-44,24+w,-26,0);ink(c,'#ffc24d','#8a3f22',4);c.beginPath();c.moveTo(-14,-22);c.quadraticCurveTo(4,-50,22,-22);ink(c,'#ffc24d','#8a3f22',4);el(c,4,0,40,30);ink(c,'#fff3dc');c.save();c.clip();c.fillStyle='#ff8655';c.fillRect(-30,-40,14,80);c.fillRect(-4,-40,13,80);c.fillStyle='#4fb9b3';c.fillRect(-14,-40,4,80);c.restore();el(c,4,0,40,30);ink(c,0,'#8a3f22',4);c.beginPath();c.ellipse(-4,8,11,7,.5+w*.04,0,PI*2);ink(c,'#ffc24d','#8a3f22',3);face(c,25,-3,.78,m,t,{d:10})}},
 tatsu:{c:1,d(c,t,m,a){c.beginPath();c.moveTo(-4,-20);c.bezierCurveTo(-28,-2,26,14,2,34);c.bezierCurveTo(-10,46,-22,34,-12,28);ink(c,0,'#2c6e5d',25);ink(c,0,'#7bd3a8',17);c.save();c.setLineDash([3,9]);c.lineCap='butt';c.strokeStyle='#fff1b8';c.lineWidth=16;c.stroke();c.restore();c.beginPath();c.moveTo(-12,-2);c.quadraticCurveTo(-34,-4+Math.sin(t*9)*5,-16,12);ink(c,'#ffd27a','#2c6e5d',3.5);c.beginPath();for(const[x,y]of[[-22,-44],[-10,-52],[3,-54]]){c.moveTo(x+6,-34);c.lineTo(x,y)}ink(c,0,'#ffb84d',7);el(c,22,-20,17,8,.15);ink(c,'#7bd3a8','#2c6e5d',4);el(c,0,-28,24,21);ink(c,'#8fdfb6','#2c6e5d',4);el(c,18,-21,13,7,.15);ink(c,'#8fdfb6');face(c,2,-30,.8,m,t,{d:11})}},
 tako:{c:2,d(c,t,m,a){for(const q of[-1,1])for(let i=0;i<3;i++){const s=Math.sin(t*3+i+q)*5;c.beginPath();c.moveTo(q*(8+i*7),14);c.bezierCurveTo(q*(14+i*10),34,q*(24+i*12),40+s,q*(18+i*15),28-i*8+s);ink(c,0,'#a13a55',15);ink(c,0,'#f5798f',9)}c.beginPath();c.moveTo(-28,16);c.bezierCurveTo(-52,-56,52,-56,28,16);c.quadraticCurveTo(0,30,-28,16);ink(c,rg(c,-12,-28,64,'#ffb3bd','#f5798f','#e45f7c'),'#a13a55',4);for(const[x,y,r]of[[-16,-30,6],[2,-37,4.5],[20,-27,5]]){el(c,x,y,r);ink(c,'#fff6')}face(c,0,-5,1,m,t,{d:15,ch:'#d93f5f77'})}},
 fugu:{c:2,d(c,t,m,a){const r=34+(a||0)*16;for(let i=0;i<12;i++){const b=i*PI/6+.2;c.beginPath();c.moveTo(Math.cos(b-.12)*r,Math.sin(b-.12)*r*.9);c.lineTo(Math.cos(b)*(r+8+(a||0)*7),Math.sin(b)*(r+8+(a||0)*7)*.9);c.lineTo(Math.cos(b+.12)*r,Math.sin(b+.12)*r*.9);ink(c,'#fff3c9','#8c6a2a',2.6)}const w=Math.sin(t*9)*.3;for(const q of[-1,1]){c.beginPath();c.ellipse(q*(r+5),4,12,8,q*(.5+w),0,PI*2);ink(c,'#ffb96b','#8c6a2a',3.5)}el(c,0,0,r,r*.9);ink(c,lg(c,0,-r,0,r,'#ffd65c','#ffe58f','#fffbe8'),'#8c6a2a',4);for(const[x,y,q]of[[-.45,-.55,6],[0,-.7,5],[.45,-.52,6]]){el(c,x*r,y*r,q);ink(c,'#fff')}face(c,0,-3,1,m,t,{d:15})}}
};
const BYC=[['hitode','kurage'],['sima','tatsu'],['tako','fugu']];

/* ---------- アンモナイトの あかちゃん（まるい・とげとげ・まっすぐ・くねくね。どれも実際にあった殻の形をもとにする） ---------- */
const SKIN={a:'#fbe6cf',b:'#eeb592',d:'#d98f72',o:'#7d4436',s:'#c8694f'};
const kid=(c,x,y,r,t,m,K,k=.25)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);ammo(c,t,m,1,.3,K,1.35);c.restore()};const KC=[SKIN,{a:'#e6f5e4',b:'#a9d9c0',d:'#7fbfa6',o:'#2f6355',s:'#4f9c86'},{a:'#fff0c9',b:'#f2cd7e',d:'#dcae58',o:'#7a5622',s:'#c98a3a'},{a:'#fde3ea',b:'#edafc0',d:'#d88ba1',o:'#7c3b50',s:'#c2647f'}];
function coil(c,r,col,rib){const P=[];for(let a=0;a<=PI*4.6;a+=.16)P.push([a,r*Math.exp(-.125*a)]);c.beginPath();for(const[a,q]of P)if(a<=PI*2+.1)c.lineTo(Math.cos(1.1+a)*q,Math.sin(1.1+a)*q);c.closePath();ink(c,col,'#5b2f3f',4.5);c.beginPath();for(const[a,q]of P)c.lineTo(Math.cos(1.1+a)*q,Math.sin(1.1+a)*q);ink(c,0,'#5b2f3f',3.4);c.beginPath();for(let a=.4;a<PI*2;a+=.42){const q=r*Math.exp(-.125*a);c.moveTo(Math.cos(1.1+a)*q*.92,Math.sin(1.1+a)*q*.92);c.lineTo(Math.cos(1.1+a)*q*.6,Math.sin(1.1+a)*q*.6)}ink(c,0,rib,3.2)}
const BABY=[
 (c,t,m)=>{kid(c,12,23,-.47,t,m,KC[0]);coil(c,36,lg(c,-30,-30,30,30,'#ffe3b3','#ff9f9f','#c99bff'),'#ffffff99');},
 (c,t,m)=>{for(let a=.3;a<PI*2-.3;a+=.5){const q=36*Math.exp(-.125*a);c.beginPath();for(const[b,k]of[[-.13,.95],[0,1.42],[.13,.95]])c.lineTo(Math.cos(1.1+a+b)*q*k,Math.sin(1.1+a+b)*q*k);ink(c,'#fff1c4','#5b2f3f',3)}kid(c,12,23,-.47,t,m,KC[1]);coil(c,35,lg(c,-30,-30,30,30,'#a8efe0','#5cc4c8','#3f8fc4'),'#ffffff99');},
 (c,t,m)=>{c.save();c.rotate(-.45);kid(c,8,0,0,t,m,KC[2]);c.beginPath();c.moveTo(14,-16);c.lineTo(-62,-3);c.quadraticCurveTo(-68,0,-62,3);c.lineTo(14,16);c.quadraticCurveTo(7,0,14,-16);ink(c,lg(c,-60,0,14,0,'#ff8fae','#ffd0a0','#fff3c0'),'#5b2f3f',4);c.beginPath();for(let x=0;x>-54;x-=12){const h=14*(x+66)/80;c.moveTo(x,-h);c.quadraticCurveTo(x-6,0,x,h)}ink(c,0,'#c9587b99',3);c.restore()},
 (c,t,m)=>{kid(c,23,18,.1,t,m,KC[3],.23);const q=()=>{c.beginPath();c.moveTo(-8,2);c.bezierCurveTo(-30,-10,-22,-36,-2,-26);c.bezierCurveTo(16,-16,-30,16,-38,-8);c.bezierCurveTo(-48,-36,8,-56,20,-28);c.bezierCurveTo(30,-4,-28,18,-22,30);c.bezierCurveTo(-16,44,6,34,18,18)};q();ink(c,0,'#5b2f3f',21);q();ink(c,0,'#b79bf0',13);q();c.save();c.setLineDash([3,8]);c.lineCap='butt';c.lineWidth=12;c.strokeStyle='#ffffff88';c.stroke();c.restore();}
];

/* ---------- アンモナイトの頭。真横から見た形で、x の正の向きが、からの口から外 ----------
 正面の顔（2つの目・口・ほっぺ）は付けない。横向きの体に正面の顔だと気味が悪い、と持ち主から指摘（2027-01-01）。
 気持ちは、黒目の大きさと腕の動きで見せる（目を細めると、にらむか白目に見えた）。体の色やもようは化石に残りにくく、想像 */
function arm(c,x,y,a,l,w,cu,t,f,ol){const L=[],M=[];let X=x,Y=y,A=a;const n=16;for(let i=0;i<=n;i++){const u=i/n,q=w*(1-u)**.8+1.2;L.push([X-Math.sin(A)*-q,Y-Math.cos(A)*q]);M.push([X+Math.sin(A)*-q,Y+Math.cos(A)*q]);A+=(cu*u*u*2.6+Math.sin(t*1.7-u*4)*.09*(.4+u))/n*5;X+=Math.cos(A)*l/n;Y+=Math.sin(A)*l/n}
 c.beginPath();for(const q of L)c.lineTo(...q);for(const q of M.reverse())c.lineTo(...q);c.closePath();ink(c,f,ol,3.2)}
function ammo(c,t,m,out,wv,K=SKIN,big=1){c.save();c.translate((out-1)*150,0);c.scale(1,.6+.4*Math.min(1,out));const g=1+wv*.12,W=i=>t*(1+wv)+i*.9;
 // 漏斗（ろうと）。ここから水をふき出して泳ぐ
 c.beginPath();c.moveTo(4,40);c.quadraticCurveTo(44,50,78,60);c.lineTo(72,82);c.quadraticCurveTo(30,80,-6,64);c.closePath();ink(c,K.b,K.o,4);el(c,75,71,5,11,.25);ink(c,K.o);
 // おくの腕 → 頭 → 手前の腕
 for(const[i,y,a,l,cu]of[[0,-22,-.5,128,-.35],[1,-8,-.24,150,-.22],[2,8,.06,152,.2],[3,22,.34,128,.34]])arm(c,92,y,a,l*g,11,cu+Math.sin(W(i))*.12,W(i),K.d,K.o);
 c.beginPath();c.moveTo(-20,-60);c.bezierCurveTo(28,-68,70,-52,106,-29);c.quadraticCurveTo(120,0,106,31);c.bezierCurveTo(70,50,24,60,-20,58);c.closePath();ink(c,lg(c,0,-62,0,58,K.b,K.a,'#fff6ea'),K.o,4.5);
 c.save();c.clip();c.fillStyle=K.s;c.globalAlpha=.5;for(const[x,y,r,q]of[[16,-52,13,6],[40,-47,10,5],[62,-39,8,4],[80,-29,6,3.4],[24,-35,6,3.4],[96,-20,4,2.6],[10,-32,5,3]]){el(c,x,y,r,q,.3);c.fill()}c.restore();
 for(const[i,y,a,l,cu]of[[5,-19,-.38,140,.3],[6,-3,-.06,168,-.3],[7,12,.16,160,.34],[8,25,.5,124,-.28]])arm(c,98,y,a,l*g,12,cu+Math.sin(W(i))*.14,W(i),i%2?K.b:K.a,K.o);
 // 目
 c.save();c.translate(58,-8);c.scale(big,big);el(c,0,0,25,24);ink(c,K.b,K.o,3.5);el(c,0,0,19,18.5);ink(c,rg(c,0,4,20,'#ffd98a','#d98b34','#7a3f1e'));el(c,1,0,m?16.5:14,m?16.5:14.5);ink(c,'#20151c');el(c,-4,-6,5.8);ink(c,'#fff');el(c,5,6,2.3);ink(c,'#ffffffaa');
 if(t%4.6<.13){el(c,0,0,25,24);ink(c,K.b,K.o,3.5);c.beginPath();c.moveTo(-20,2);c.quadraticCurveTo(0,10,20,2);ink(c,0,K.o,3.2)}c.restore();c.restore()}
function hand(c,s=1){c.save();c.scale(s,s);c.rotate(-.35);c.beginPath();c.moveTo(-9,-4);c.lineTo(-9,-44);c.quadraticCurveTo(0,-58,9,-44);c.lineTo(9,-12);c.quadraticCurveTo(20,-20,27,-8);c.quadraticCurveTo(38,-12,43,0);c.quadraticCurveTo(53,0,52,12);c.lineTo(48,40);c.quadraticCurveTo(44,58,24,58);c.lineTo(8,58);c.quadraticCurveTo(-6,54,-14,38);c.lineTo(-30,14);c.quadraticCurveTo(-30,0,-9,12);c.closePath();ink(c,'#fff','#5b2f3f',5);c.restore()}
function coralD(c,k,g){const C=['#ff7f8e','#ffb84d','#c99bff','#ff9c7d'][k%4],D=['#a93b52','#a8641f','#6b49a8','#a84a2f'][k%4];const br=(x,y,a,l,d)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;L.push([x,y,X,Y,d]);if(d>0)for(const q of[-.5,.42])br(X,Y,a+q,l*.74,d-1)},L=[];br(0,0,-PI/2,26*g,3);for(const p of[0,1])for(const[x,y,X,Y,d]of L){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);ink(c,0,p?C:D,(5+d*3)*g+(p?0:6))}}
// まだ来ていない あかちゃんの影。canvas の filter は Safari で使えないことがあるので、先に塗りつぶした絵を作っておく
const SHADE=BABY.map(f=>{const[k,c]=cvs(320,320);c.translate(146,160);c.scale(1.4,1.4);f(c,1,0);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#06384a';c.fillRect(0,0,320,320);return k});
