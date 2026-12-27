/* ぼうし ぽん：さわるたびに帽子が積み上がる。いっぱいになると、くしゃみで全部とんでいく */
const GAME=(()=>{
  // 頭にのせるもの。[高さ, 描き方]。幅は頭の半径を100とした大きさ
  const HATS={
    tongari:[58,()=>{poly([[-42,0],[42,0],[4,-72],[-4,-72]],'#FF5A4E');for(const[x,y]of[[-14,-14],[12,-22],[-2,-44]]){ell(x,y,6,6);fill('#FFE27A')}ell(0,-74,9,9);fill('#fff')}],
    baketsu:[46,()=>{poly([[-44,0],[44,0],[33,-50],[-33,-50]],'#4F8FE0');box(-49,-7,98,12,5,'#3A72BE')}],
    ueki:[44,()=>{poly([[-30,0],[30,0],[41,-34],[-41,-34]],'#D9773F');box(-47,-46,94,14,4,'#C2622C')}],
    oukan:[38,()=>{poly([[-42,0],[42,0],[48,-46],[22,-24],[0,-54],[-22,-24],[-48,-46]],'#FFD633');box(-42,-10,84,10,2,'#F0A81C');for(const x of[-24,0,24]){ell(x,-13,5,5);fill('#FF5A4E')}}],
    mugi:[30,()=>{ell(0,-3,76,13);fill('#F0CD73');g.beginPath();g.moveTo(-40,-5);g.quadraticCurveTo(-38,-44,0,-44);g.quadraticCurveTo(38,-44,40,-5);g.closePath();fill('#F7DC92');box(-40,-15,80,11,0,'#35A0C8')}],
    owan:[34,()=>{g.beginPath();g.moveTo(-46,0);g.quadraticCurveTo(-46,-42,0,-42);g.quadraticCurveTo(46,-42,46,0);g.closePath();fill('#B3273A');box(-20,-49,40,9,3,'#8C1B2C');box(-46,-7,92,7,2,'#FFD98A')}],
    corn:[56,()=>{poly([[-32,-2],[32,-2],[7,-72],[-7,-72]],'#FF7A3D');poly([[-23,-26],[23,-26],[16,-44],[-16,-44]],'#fff');box(-46,-8,92,10,4,'#E25F22')}],
    donut:[30,()=>{ell(0,-16,48,19);fill('#D9995A');ell(0,-20,44,15);fill('#FF9DB5');ell(0,-20,15,5);fill('#C77F42');for(const[x,y]of[[-30,-22],[-18,-13],[18,-13],[30,-22],[22,-29],[-22,-29]]){box(x-3,y-2,7,3.5,1.5,pick2(x))}}]};
  function pick2(x){return['#fff','#FFD633','#4FC3F0'][abs(x)%3]}
  const NAMES=Object.keys(HATS),TOP={mogura:-92,tanuki:-80,kaeru:-68,obake:-92},BG=[['#FFB26B','#F08F3E','#FFCB97'],['#7FCFC0','#55B3A1','#A5E0D5'],['#F7A6C4','#E881A8','#FBC6D9'],['#A9C46C','#85A648','#C5D997']];
  let kind,hats,max,ph,t1,fly,land,bg,cat,left;
  const P=()=>L.land?{x:W*.5,R:H*.155}:{x:W*.5,R:Math.min(W*.24,H*.115)},gy=()=>H*(L.land?.9:.84);
  const headY=(o,R,cy)=>cy+R*.88-R*(.88-TOP[kind]/100)*o.sy;
  function add(){const chick=cat&&hats.length===max-1;hats.push({k:chick?'chick':NAMES[(st.i*3+hats.length*(1+st.i%3)+(st.i>>2))%8],t:V});land=V+.24;const n=hats.length;
    play('slide',now(),1100,600,.2,.1);play('pon',now()+.24,note(PENTA[4+n]+12),.5);play('mokkin',now()+.24,note(PENTA[4+n]),.3);if(chick)play('piyo',now()+.4);
    say(chick?'ぴよっ':'ぽん '.repeat(Math.min(n,4)).trim());
    if(n===max){ph='muzu';t1=V+.8;later(.9,()=>{say('は…');play('haa',now(),0)});later(1.7,()=>{say('は…は…');play('haa',now(),1);play('haa',now()+.35,2);ph='ready';later(2.6,()=>ph==='ready'&&boom())})}}
  function boom(){ph='boom';t1=V;say('はっくしょん！');play('kushami',now());const p=P();let y=0;
    fly=hats.map((h,i)=>{const d=h.k==='chick';return{...h,x:0,y:-i*40,vx:(i%2?1:-1)*(120+Math.random()*190),vy:-(420+Math.random()*260),w:(Math.random()-.5)*14,chick:d}});hats=[];left=fly[0];burst(p.x,gy()-p.R*2.4,p.R*1.3);
    later(1.55,()=>{ph='back';t1=V;play('slide',now(),1300,500,.3,.14);play('peta',now()+.3);play('squeak',now()+.4,760,.25);later(.32,()=>say(cat?'ただいま':'ぽふっ'))});finish(4)}
  function drawHat(k,x,y,s,r=0){at(x,y,s,()=>k==='chick'?drawChick(0,-20,V):HATS[k][1](),r)}
  function pile(o,x,y,R,list){let py=y,n=list.length,sway=sin(V*2.6)*.012*n+(ph==='ready'?sin(V*38)*.006:0);
    list.forEach((h,i)=>{const u=V-h.t,k=clamp(u/.24),sq=u>.24?spring(u-.24,3,6)*.12:0,dx=sway*i*i*R*.35;
      drawHat(h.k,x+dx,py-(1-k*k)*R*4,R/100,sway*i*1.3);py-=(h.k==='chick'?44:HATS[h.k][0])*R/100*(1-sq)})}
  return{bg:'#FFB26B',fl:'#F08F3E',accent:'#D9302A',len:[4,8,12],hint:'さわると ぼうしが のるよ',
    round(i){kind=KINDS[(i+1)%4];bg=BG[i%4];cat=isTwist();max=i===0?3:pick([3,4,5,5]);hats=[];fly=[];ph='add';land=-9},
    tap(){if(ph==='add'&&(!hats.length||V-hats[hats.length-1].t>.2))add();else if(ph==='ready')boom();else if(ph==='back')play('squeak',now(),note(pick([0,5,7,12])),.17)},
    draw(){const p=P(),y=gy(),cy=y-p.R*.88;g.fillStyle=bg[0];g.fillRect(0,0,W,H);if(ph==='boom'&&V-t1<1.4||ph==='back')rays(p.x,cy,bg[2],(V-t1)/.35+(ph==='back'?1:0));
      ground(y-U*3,bg[1]);shadow(p.x,y,p.R);
      const o=idle(newPose(kind));o.leaf=false;const n=hats.length,h=V-land;o.sy=1-n*.022;o.sx=1+n*.014;if(h>0&&h<1){o.sy-=.14*spring(h,3,6);o.sx+=.1*spring(h,3,6)}
      o.look=[0,n?-1:0];if(n>2)o.eyes='cross';o.mouth=n>2?'wavy':'smile';
      if(ph==='add'&&!n&&V-st.t0>2){o.y=-abs(sin(V*4))*8}
      if(ph==='muzu'&&V>t1){o.eyes='x';o.mouth='o';o.open=.3;o.rot=-.05}
      if(ph==='ready'){o.eyes='x';o.mouth='o';o.open=.8+.2*sin(V*30);o.sy+=.08;o.x=sin(V*44)*1.5}
      if(ph==='boom'){const u=V-t1;o.eyes=u<.5?'x':'wide';o.mouth=u<.5?'laugh':'o';o.open=u<.5?1:.4;o.sy=1-.32*exp(-4*u)*cos(u*16);o.sx=2-o.sy;o.rot=.12*exp(-3*u)}
      if(ph==='back'){const u=V-t1-.3;o.eyes='happy';o.mouth='laugh';o.open=.4;o.sy=1-.14*spring(u);o.rot=sin(V*4)*.05}
      drawChar(o,p.x,cy,p.R,V);const hy=headY(o,p.R,cy);
      if(ph==='back'){const k=clamp((V-t1)/.3);drawHat(left.k,p.x-(1-k)*p.R*.8,hy+4-(1-k)*p.R*4,p.R/100*(1),o.rot+(1-k)*2)}
      else pile(o,p.x+o.x*p.R/100,hy+4,p.R,hats);
      if(ph==='boom'){const u=V-t1;for(const f of fly){const s=p.R/100;drawHat(f.k,p.x+(f.vx*u)*s*1.5,hy+(f.y+f.vy*u+(f.chick?0:760*u*u))*s,s,f.chick?0:f.w*u)}}},
    title(T){const o=idle(newPose('tanuki'));o.leaf=false;o.eyes=V%4>3?'cross':'normal';o.look=[0,-1];const R=T.R*.72,cy=T.cy+T.R*.3;o.sy=.95;kind='tanuki';shadow(T.cx,cy+R*.88,R);drawChar(o,T.cx,cy,R,V);let y=headY(o,R,cy)+4;['mugi','baketsu','oukan'].forEach((k,i)=>{drawHat(k,T.cx+sin(V*2.4)*i*i*1.6,y,R/100,sin(V*2.4)*i*.02);y-=HATS[k][0]*R/100})}};
})();
