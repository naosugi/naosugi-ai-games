// 題字「ぶつカーり」。カーを車の形にして、前のドリルで「り」をはじき飛ばす
function logo(g,u){const D=(x,y,r,z,t,f,c)=>{g.save();g.translate(x*u,y*u);g.rotate(r);g.font=`900 ${u*z}px "Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif`;if(f==='s'){g.strokeStyle=c[0];g.lineWidth=u*c[1];g.strokeText(t,0,0)}else{const q=g.createLinearGradient(0,-u*.5,0,u*.5);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));g.fillStyle=q;g.fillText(t,0,0)}g.restore()};
 g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin=g.lineCap='round';
 const red=['#ff8a5a','#e2492a','#b3301a'],blu=['#7fb4f0','#2b6fc4','#1b4c90'],L=[[-2.5,-.1,-.13,1.3,'ぶ',red],[-1.5,.1,.08,1.2,'つ',red],[2.5,-.34,.38,1.25,'り',blu]];
 const body=(w,c)=>{g.beginPath();g.roundRect(-.98*u,-.68*u,2.1*u,1.2*u,.2*u);g.lineWidth=w*u;g.strokeStyle=c;g.stroke();g.beginPath();for(const x of[-.45,.6]){g.moveTo((x+.36)*u,.6*u);g.arc(x*u,.6*u,.36*u,0,TAU)}g.stroke();g.beginPath();g.moveTo(1.1*u,-.38*u);g.lineTo(1.82*u,-.06*u);g.lineTo(1.1*u,.3*u);g.closePath();g.stroke()};
 // ぶつかった火花
 g.save();g.translate(1.88*u,-.14*u);g.beginPath();for(let i=0;i<18;i++){const a=i*TAU/18-.2,r=(i%2?.38:.86+(i%4)*.06)*u;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.strokeStyle=INK;g.lineWidth=u*.14;g.stroke();g.fillStyle='#f7c52b';g.fill();g.restore();
 g.save();g.translate(0,.1*u);L.forEach(l=>D(l[0],l[1],l[2],l[3],l[4],'s',[INK,.36]));body(.36,INK);g.restore();
 L.forEach(l=>D(l[0],l[1],l[2],l[3],l[4],'s',[INK,.36]));body(.36,INK);L.forEach(l=>D(l[0],l[1],l[2],l[3],l[4],'s',['#fff',.17]));body(.17,'#fff');L.forEach(l=>D(l[0],l[1],l[2],l[3],l[4],'f',l[5]));
 // 車体・ドリル・タイヤ
 g.beginPath();g.moveTo(1.1*u,-.38*u);g.lineTo(1.82*u,-.06*u);g.lineTo(1.1*u,.3*u);g.closePath();g.fillStyle='#c3ccd1';g.fill();g.strokeStyle='#66727a';g.lineWidth=.06*u;for(const x of[1.22,1.42,1.6]){const h=.34*(1-(x-1.1)/.75);g.beginPath();g.moveTo(x*u,(-.05-h)*u);g.lineTo((x+.07)*u,(-.05+h*.8)*u);g.stroke()}
 const q=g.createLinearGradient(0,-.68*u,0,.52*u);q.addColorStop(0,'#ffe47a');q.addColorStop(.55,'#f7c52b');q.addColorStop(1,'#e39a12');g.beginPath();g.roundRect(-.98*u,-.68*u,2.1*u,1.2*u,.2*u);g.fillStyle=q;g.fill();
 for(const x of[-.45,.6]){g.save();g.translate(x*u,.6*u);g.scale(.66*u,.66*u);part(g,'T');g.restore()}
 for(const[x,t]of[[-.42,'カ'],[.56,'ー']])D(x,-.16,0,1.02,t,'f',['#3a444c',INK]);
 g.restore();const s='こわれたら、もう1回つくればいい';g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.font=`800 ${u*.29}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.lineWidth=u*.13;g.strokeStyle='#fff';g.fillStyle=INK;g.strokeText(s,0,u*1.46);g.fillText(s,0,u*1.46)}
