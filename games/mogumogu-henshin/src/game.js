/* もぐもぐ へんしん：食べものをさわると食べて、からだがその食べものの色と柄になる */
const GAME=(()=>{
  const dots=(c,l,rx,ry)=>()=>{for(const[x,y]of l){ell(x,y,rx,ry);fill(c)}};
  const SP=[[-70,-50],[-30,-72],[20,-70],[62,-50],[-88,0],[88,-4],[-78,52],[74,54],[0,-88],[-46,74],[46,76],[-100,34],[100,30]];
  // col: からだの色 / pat: からだの柄 / pic: 食べものの絵（半径およそ50）
  const FOOD={
    ringo:{n:'りんご',col:'#E8433A',pat:dots('#FF8A74',[[-58,-52],[-66,-30]],9,15),pic(){ell(-14,4,32,36);fill('#E8433A');ell(14,4,32,36);fill('#E8433A');g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(2,-42,10,-48);line('#8A5A2B',6);ell(20,-40,14,7,-.4);fill('#4DB05C');ell(-24,-8,5,10,.4);fill('#FF9A86')}},
    banana:{n:'バナナ',col:'#FFD633',pat:dots('#B9822A',SP.slice(0,8),7,4.5),pic(){g.beginPath();g.moveTo(-40,-26);g.quadraticCurveTo(-26,34,38,24);g.quadraticCurveTo(48,16,40,6);g.quadraticCurveTo(-2,6,-24,-34);g.closePath();fill('#FFD633');g.beginPath();g.moveTo(-32,-28);g.quadraticCurveTo(-14,18,36,16);line('#E9B31C',4);poly([[-42,-26],[-23,-34],[-28,-46],[-38,-43]],'#8A6A2B')}},
    ichigo:{n:'いちご',col:'#FF5C7A',pat:dots('#FFF1B8',SP,4,6),pic(){g.beginPath();g.moveTo(0,48);g.quadraticCurveTo(-46,10,-36,-18);g.quadraticCurveTo(0,-38,36,-18);g.quadraticCurveTo(46,10,0,48);fill('#FF4F6D');dots('#FFF1B8',[[-18,-6],[4,-10],[22,0],[-10,14],[10,16],[0,32]],3,4.5)();for(const a of[-1,-.4,.4,1]){ell(a*20,-27,13,7,a*.5);fill('#4DB05C')}}},
    suika:{n:'すいか',col:'#3F9F52',pat(){for(let i=-3;i<4;i++){g.beginPath();for(let y=-110;y<=110;y+=12)g.lineTo(i*34+sin(y*.12+i)*7,y);line('#1F5E35',10)}},pic(){g.beginPath();g.moveTo(-48,-14);g.quadraticCurveTo(0,66,48,-14);g.closePath();fill('#2F8A48');g.beginPath();g.moveTo(-39,-14);g.quadraticCurveTo(0,50,39,-14);g.closePath();fill('#FF5A5A');dots(INK,[[-16,-3],[0,6],[16,-3]],3,5)()}},
    ninjin:{n:'にんじん',col:'#FF8A35',pat(){for(const[x,y,w]of[[-80,-30,30],[70,-50,34],[-84,40,26],[82,34,26],[-20,-80,26]]){g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);line('#DB6A1C',5)}},pic(){g.save();g.rotate(.5);poly([[-20,-22],[20,-22],[3,50],[-3,50]],'#FF8A35');ell(0,-22,20,9);fill('#FF8A35');for(const y of[-6,12]){g.beginPath();g.moveTo(-9,y);g.lineTo(3,y);line('#DB6A1C',4)}for(const a of[-.5,0,.5]){ell(a*24,-42,7,17,a);fill('#4DB05C')}g.restore()}},
    onigiri:{n:'おにぎり',col:'#FBFBF7',pat(){box(-46,56,92,60,4,'#2B3A35')},pic(){g.beginPath();g.moveTo(-10,-38);g.quadraticCurveTo(0,-48,10,-38);g.lineTo(44,26);g.quadraticCurveTo(46,40,32,40);g.lineTo(-32,40);g.quadraticCurveTo(-46,40,-44,26);g.closePath();fill('#fff');line('#E3E0D5',2.5);box(-17,10,34,31,3,'#2B3A35')}},
    nasu:{n:'なす',col:'#6B4BA8',pat:dots('#A98BDD',[[-62,-46],[-72,-22]],8,15),pic(){g.save();g.rotate(-.5);ell(0,10,23,38);fill('#6B4BA8');ell(-9,8,4,15,.1);fill('#A98BDD');for(const a of[-1,0,1]){ell(a*12,-22,9,13,a*.6);fill('#4B8A4E')}box(-4,-46,8,16,3,'#4B8A4E');g.restore()}},
    lemon:{n:'レモン',col:'#FFE94D',pat:dots('#F2CF22',SP,3,3),pic(){ell(0,0,38,28,-.4);fill('#FFE94D');ell(33,-15,10,7,-.4);fill('#FFE94D');ell(-33,15,8,6,-.4);fill('#FFE94D');ell(-10,-10,12,5,-.4);fill('#FFF7B0')}}};
  const BG=[['#A8DDC9','#7CC4AA'],['#FFD0A8','#F2B07C'],['#C7C2F0','#A39CDD'],['#FBC3D0','#F09CB0']];
  let kind,foods,body,ph,t1,cur,eaten,tw,bg,hop=-9;
  const C=()=>L.land?{x:W*.5,y:H*.47,R:H*.2}:{x:W*.5,y:H*.435,R:Math.min(W*.27,H*.145)};
  function layout(){if(!foods)return;const sp=L.land?W*.2:W*.31;foods.forEach((f,i)=>{f.x=W/2+(i-1)*sp;f.y=H*(L.land?.83:.8);f.r=Math.min(sp*.44,H*.095)})}
  function eat(f){cur=f;f.gone=true;f.t=V;ph='fly';play('slide',now(),420,900,.26,.2);
    later(.3,()=>{ph='mogu';t1=V;play('pop',now(),.45);say('ぱくっ')});
    [0,1,2].forEach(i=>later(.72+i*.3,()=>{play('mogu',now());say('もぐ '.repeat(i+1).trim())}));
    const sour=f.k==='lemon';
    later(1.75,()=>{ph='goku';t1=V;play('goku',now());say('ごっくん')});
    later(2.45,()=>{const go=()=>{ph='pon';t1=V;body=FOOD[f.k];eaten++;play('pon',now(),note(5),.7);play('mokkin',now()+.05,note([0,3,7][eaten-1]),.35);say(FOOD[f.k].n+'！');
        const c=C();burst(c.x,c.y,c.R);later(.75,()=>{if(eaten<3)ph='idle';else{ph='full';t1=V;later(.5,()=>{say('けぷっ');play('puu',now(),.24,260,190,.4);t1=V});finish(3.4)}})};
      if(sour){ph='sour';t1=V;say('すっぱーい！');play('slide',now(),500,1500,.6,.3);play('boing',now()+.5,380,.6,.35);later(1.3,go)}else go()})}
  return{bg:'#A8DDC9',fl:'#7CC4AA',accent:'#D9302A',len:[2,4,6],hint:'たべものを さわってね',layout,
    round(i){kind=KINDS[(i+2)%4];bg=BG[i%4];tw=isTwist()||i===1;body=null;eaten=0;ph='idle';let l=shuffle(Object.keys(FOOD).filter(k=>k!=='lemon')).slice(0,3);if(tw)l[Math.random()*3|0]='lemon';foods=l.map(k=>({k}));layout()},
    tap(x,y){if(ph==='idle'){const f=nearest(foods.filter(f=>!f.gone),x,y);if(f)eat(f)}else{hop=V;play('squeak',now(),note(pick([0,3,7,12])),.13)}},
    draw(){const c=C(),y=c.y+c.R*.88;g.fillStyle=bg[0];g.fillRect(0,0,W,H);
      ground(y-U*2,bg[1]);const ty=foods[0].y;box(W*.03,ty+foods[0].r*.25,W*.94,foods[0].r*1.15,foods[0].r*.55,'#fff');box(W*.03,ty+foods[0].r*1.05,W*.94,foods[0].r*.35,foods[0].r*.17,'#DDE6EA');
      shadow(c.x,y,c.R);const o=idle(newPose(kind)),u=V-t1,h=V-hop;if(h<.4)o.y-=sin(h/.4*Math.PI)*9;
      if(body){o.col=body.col;o.pat=body.pat}
      const nf=foods.find(f=>!f.gone);
      if(ph==='idle'){o.look=nf?[(nf.x-W/2)/W*2,1]:[0,0];o.mouth='o';o.open=.3+.3*abs(sin(V*3))}
      if(ph==='fly'){o.look=[(cur.x-W/2)/W*2,1];o.eyes='wide';o.mouth='o';o.open=1.6;o.sy=1.05}
      if(ph==='mogu'){const s=sin(V*TAU/.3);o.mouth='press';o.puff=.42+.16*s;o.sy=1+.05*s;o.sx=2-o.sy;o.eyes='happy'}
      if(ph==='goku'){o.mouth='press';o.puff=.5*(1-ease(u/.25));o.sy=1+.16*sin(clamp(u/.4)*Math.PI);o.eyes=u<.4?'x':'wide'}
      if(ph==='sour'){o.eyes='x';o.mouth='pucker';o.pk=sin(V*9)>0?1:-1;o.x=sin(V*50)*3;o.sy=.88;o.sx=1.06}
      if(ph==='pon'){o.smoke=u/.6;o.eyes='wide';o.mouth='laugh';o.open=.6;o.sy=1+.2*spring(u);o.sx=2-o.sy}
      if(ph==='full'){o.eyes='happy';o.mouth=u<.3?'o':'laugh';o.open=.4;o.rot=sin(V*4)*.05;o.y=-abs(sin(V*4))*6;o.puff=.12}
      drawChar(o,c.x,c.y,c.R,V);
      foods.forEach((f,i)=>{const wait=ph==='idle';if(!f.gone)at(f.x,f.y-(wait?abs(sin(V*3+i))*f.r*.16:0),f.r/50,()=>FOOD[f.k].pic(),wait?sin(V*3+i)*.06:0);
        else if(f===cur&&ph==='fly'){const z=ease((V-f.t)/.3);at(lerp(f.x,c.x,z),lerp(f.y,c.y+c.R*.3,z)-sin(z*Math.PI)*U*6,f.r/50*lerp(1,.35,z),()=>FOOD[f.k].pic(),z*4)}})},
    title(T){const o=idle(newPose('kaeru')),i=(V/2.6|0)%4,u=V%2.6,f=FOOD[['ichigo','banana','suika','ringo'][i]];o.col=f.col;o.pat=f.pat;o.mouth='laugh';o.open=.3+.2*sin(V*5);o.smoke=u/.5;o.sy=1+.1*spring(u);shadow(T.cx,T.cy+T.R*.8,T.R*.85);drawChar(o,T.cx,T.cy,T.R*.9,V)}};
})();
