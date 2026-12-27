/* ゆきだま ごろごろ：さわるたびに雪玉が転がって大きくなる。2つ重なると、ゆきだるまになる */
const GAME=(()=>{
  const LOOK=[{hat:'bucket',sc:'#FF5A4E',nose:'#F0762B'},{hat:'leaf',sc:'#35B06F',nose:'#D9302A'},{hat:'cone',sc:'#FFD633',nose:'#F0762B'},{hat:'mikan',sc:'#4F6FD8',nose:'#8A5A2B'}];
  const N=[4,3];let b,done,look,part,ph,dancing,tw,friend,trail,flakes=[...Array(26)].map(()=>[Math.random(),Math.random(),.5+Math.random()]);
  const gy=()=>H*(L.land?.84:.78),X=[()=>W/2-Math.min(W*.27,U*42),()=>W/2+Math.min(W*.27,U*42)];
  const full=[22,15],size=(p,k)=>full[p]*(.38+.62*k/N[p])*U;
  const pos=()=>{const k=ease((V-b.t)/.55);return{x:lerp(b.x0,b.x1,k),r:lerp(b.r0,b.r1,k),rot:b.rot0+(b.x1-b.x0)*k/(b.r1||1)}};
  function ball(x,y,r,rot){ell(x,y,r,r);fill('#fff');g.save();ell(x,y,r,r);g.clip();ell(x+r*.35,y+r*.4,r*1.05,r*1.05);g.globalAlpha=.0;g.globalAlpha=1;
    for(let i=0;i<5;i++){const a=rot+i*1.26;ell(x+cos(a)*r*.62,y+sin(a)*r*.62,r*.13,r*.09,a);fill('#D3E6F5')}g.restore();g.beginPath();g.arc(x,y,r*.985,.15,1.9);line('#C3DBEE',r*.07)}
  function face(x,y,r,o,look){for(const s of[-1,1])eye(x+s*r*.36,y-r*.12,r*.17,o,o.eyes,s,V,INK);
    g.save();g.translate(x,y+r*.12);g.rotate(.12);poly([[0,-r*.1],[r*.5,r*.02],[0,r*.12]],look.nose);g.restore();mouth(x,y+r*.42,r/70,o,V);for(const s of[-1,1]){ell(x+s*r*.62,y+r*.22,r*.14,r*.12);fill('#FFC3CF')}}
  function hat(k,x,y,r,rot=0){at(x,y,r/50,()=>{
    if(k==='bucket'){poly([[-26,0],[26,0],[19,-36],[-19,-36]],'#4F8FE0');box(-29,-5,58,9,4,'#3A72BE')}
    else if(k==='cone'){poly([[-24,0],[24,0],[5,-46],[-5,-46]],'#FF7A3D');poly([[-17,-15],[17,-15],[12,-26],[-12,-26]],'#fff');box(-31,-4,62,8,4,'#E25F22')}
    else if(k==='mikan'){ell(0,-15,23,19);fill('#FF9A2E');g.beginPath();g.moveTo(0,-33);g.quadraticCurveTo(16,-46,24,-34);g.quadraticCurveTo(12,-26,0,-33);fill('#35A050')}
    else for(const s of[-1,1]){g.beginPath();g.moveTo(s*8,2);g.quadraticCurveTo(s*2,-34,s*24,-44);g.quadraticCurveTo(s*34,-16,s*8,2);fill('#45A85A');g.beginPath();g.moveTo(s*10,-4);g.lineTo(s*21,-33);line('#2F7D3A',2.5)}
  },rot)}
  function man(cx,by,u,o,lk,k=1){ // 完成したゆきだるま。u は大きさ
    const r1=22*u,r2=15*u,y1=by-r1*o.sy,y2=y1-r1*o.sy*.82-r2*.72;
    for(const s of[-1,1]){const a=s*(.5+.35*sin(V*8+s));g.save();g.translate(cx+s*r1*.86,y1-r1*.25);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(s*r1*.85,-r1*.35);g.moveTo(s*r1*.6,-r1*.25);g.lineTo(s*r1*.72,-r1*.55);line('#8A5A2B',u*1.6);g.restore()}
    g.save();g.translate(cx,by);g.scale(2-o.sy,o.sy);ball(0,-r1,r1,1);for(let i=0;i<2;i++){ell(0,-r1*(1.05-i*.45),u*1.7,u*1.7);fill(INK)}g.restore();
    const hx=cx+sin(V*4)*u*1.5*o.dance;ball(hx,y2,r2,2);
    g.beginPath();g.moveTo(hx-r2*.72,y2+r2*.72);g.quadraticCurveTo(hx,y2+r2*1.12,hx+r2*.72,y2+r2*.72);line(lk.sc,u*5);g.save();g.translate(hx+r2*.5,y2+r2*.9);g.rotate(-.2+sin(V*5)*.2);box(-u*2.4,0,u*4.8,u*11,u,lk.sc);g.restore();
    face(hx,y2,r2,o,lk);hat(lk.hat,hx,y2-r2*.86,r2*1.05,sin(V*4)*.08*o.dance);return{x:hx,y:y2}}
  const begin=(p)=>{part=p;b={n:0,t:V-9,x0:0,x1:X[p](),r0:size(p,0),r1:size(p,0),rot0:0};b.x0=b.x1;trail=[]};
  return{bg:'#8CC9EC',fl:'#F2F9FF',accent:'#D9302A',len:[3,6,9],hint:'さわると ゆきだまが ころがるよ',
    round(i){look=LOOK[i%4];tw=isTwist();friend=pick(KINDS);done=null;ph='roll';dancing=0;begin(0)},
    tap(x,y){
      if(ph!=='roll'){if(ph==='man'){play('squeak',now(),note(pick([0,3,5,7,12])),.17);dancing=V}return}
      if(V-b.t<.34)return;
      const p=pos(),n=b.n+1,last=n===N[part],side=n%2?1-part:part;
      b={n,t:V,x0:p.x,x1:last&&part===0?W/2:last?W/2+U*30:X[side](),r0:p.r,r1:size(part,n),rot0:p.rot};
      play('goro',now(),n/N[part]);play('mokkin',now(),note(PENTA[4+n+part*3]),.32);say(n===N[part]?'ごろごろ どすん':['ごろ ごろ','ごろん ごろん','ごろごろ ごろ'][n%3]);
      if(!last)return;
      ph='wait';play('don',now()+.5,.8);
      if(part===0)later(.95,()=>{done={r:size(0,N[0])};begin(1);ph='roll'});
      else later(.8,()=>{ph='jump';done.t=V;play('slide',now(),300,900,.4,.25);later(.5,()=>{
        play('peta',now());ph='man';done.t=V;
        if(tw){say('あれ？');later(.7,()=>{say('ぶる ぶる ぶる');ph='shake';play('goro',now(),.2);play('goro',now()+.5,.1)});later(1.9,()=>{ph='friend';done.t=V;say('ばさっ！');play('peta',now());play('puu',now()+.05,.4,300,200,.4);play('chin',now()+.4,.2);burst(W/2,gy()-U*30,U*24);finish(3)})}
        else{say('ゆきだるま！');play('chin',now()+.1,.3);burst(W/2,gy()-U*34,U*24);finish(3)}})})},
    draw(){
      g.fillStyle=this.bg;g.fillRect(0,0,W,H);const y=gy();
      for(const[x,s]of[[.1,1],[.9,.8],[.76,.55]]){const u=U*s,tx=W*x,ty=y-U*2;box(tx-u*2,ty-u*8,u*4,u*10,0,'#7B5A3E');for(let i=0;i<3;i++){poly([[tx-u*(15-i*3.5),ty-u*(6+i*9)],[tx+u*(15-i*3.5),ty-u*(6+i*9)],[tx,ty-u*(24+i*9)]],'#4E9F86');poly([[tx-u*(5-i),ty-u*(18+i*9)],[tx+u*(5-i),ty-u*(18+i*9)],[tx,ty-u*(24+i*9)]],'#F2F9FF')}}
      if(ph==='man'||ph==='friend'){}
      ground(y,this.fl);
      for(const f of flakes){const fx=(f[0]*W+sin(V*.8+f[1]*9)*12),fy=(f[1]*H+V*26*f[2])%H;ell(fx,fy,U*.8*f[2],U*.8*f[2]);g.globalAlpha=.85;fill('#fff');g.globalAlpha=1}
      if(ph==='friend'){const o=idle(newPose(friend)),u=V-done.t;o.sy=1+.2*spring(u);o.sx=2-o.sy;o.eyes='googly';o.mouth='tongue';o.tl=46;o.ta=sin(V*8)*.4;shadow(W/2,y+U*2,U*20);drawChar(o,W/2,y-U*19,U*23,V);for(let i=0;i<7;i++){const a=i-3;ell(W/2+a*U*8,y+U*3,U*(6-abs(a)*.6),U*4);fill('#fff')}hat(look.hat,W/2,y-U*(k0(friend)),U*17,sin(V*3)*.1);return}
      if(ph==='man'||ph==='shake'){const u=V-done.t,o=newPose('obake');idle(o);o.sy=1-.18*spring(u);o.dance=ph==='man'?1:0;o.eyes=ph==='shake'?'x':V-dancing<.5?'happy':'normal';o.mouth=ph==='shake'?'wavy':'laugh';o.open=.3+.2*sin(V*8);shadow(W/2,y+U*2,U*24);man(W/2+(ph==='shake'?sin(V*50)*U*1.6:0),y+U*2-abs(sin(V*4))*U*2*o.dance,U,o,look);return}
      const p=pos();
      if(done){shadow(W/2,y+U*2,done.r);ball(W/2,y+U*2-done.r,done.r,1)}
      if(ph==='jump'){const k=clamp((V-done.t)/.5),r=p.r,ty=y+U*2-done.r*1.82-r*.72;ball(lerp(p.x,W/2,k),lerp(y+U*2-r,ty,k)-sin(k*Math.PI)*U*24,r,p.rot-k*5)}
      else{const nudge=b.n===0&&V-st.t0>2?abs(sin(V*4))*U*1.5:0;shadow(p.x,y+U*(part?6:2),p.r);ball(p.x,y+U*(part?6:2)-p.r-nudge,p.r,p.rot)}
    },
    title(T){const o=newPose('obake'),c=V%4;idle(o);o.sy=1+.03*sin(V*3);o.dance=.6;o.mouth='laugh';o.open=.3+.2*sin(V*5);if(c>3)o.eyes='happy';shadow(T.cx,T.cy+T.R*.95,T.R*.8);man(T.cx,T.cy+T.R*.95,T.R/34,o,LOOK[0])}};
  function k0(k){return{mogura:19+22,tanuki:19+19,kaeru:19+20,obake:19+22}[k]}
})();
