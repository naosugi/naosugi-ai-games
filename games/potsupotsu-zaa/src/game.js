/* ぽつぽつ ざあー：雲をさわるとしずくが落ちて、芽がのびる。たまると大雨、そのあと虹と花 */
const GAME=(()=>{
  const KIND=['tulip','himawari','kabu','kinoko','tanpopo'],NEED=5;
  let k,n,ph,drops,t1,tw,puff,order=[];
  const gy=()=>H*(L.land?.86:.82),C=()=>({x:W/2,y:H*(L.land?.32:.31),r:U*(L.land?17:19)});
  function cloud(c,dk,o){const r=c.r,col=dk?'#8FA3BE':'#fff',s=o.s||1;at(c.x,c.y,s,()=>{
      for(const[x,y,q]of[[-1.15,.2,.62],[1.15,.2,.62],[-.55,-.25,.8],[.5,-.32,.88],[0,.15,1]]){ell(x*r,y*r,q*r,q*r*.86);fill(col)}
      box(-r*1.5,r*.1,r*3,r*.72,r*.36,col);for(const q of[-1,1]){ell(q*r*.82,r*.3,r*.17,r*.13);fill(dk?'#E79AA8':'#FFC3CF');eye(q*r*.42,0,r*.17,o,o.eyes,q,V,INK)}mouth(0,r*.4,r/75,o,V)})}
  const drop=(x,y,s,c='#2E8FD6')=>{g.beginPath();g.moveTo(x,y-s*1.7);g.quadraticCurveTo(x+s*1.15,y-s*.1,x+s*.8,y+s*.4);g.arc(x,y+s*.3,s*.82,.1,Math.PI-.1);g.quadraticCurveTo(x-s*1.15,y-s*.1,x,y-s*1.7);fill(c)};
  const leaf=(x,y,s,a)=>at(x,y,s,()=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-12,26,-6);g.quadraticCurveTo(16,8,0,0);fill('#4DB05C')},a);
  function plant(x,y,q,bl,o={}){ // q: のび具合 0〜1、bl: 咲き具合 0〜1
    const h=U*(5+q*(k==='kabu'?12:k==='kinoko'?6:27)),sw=sin(V*2)*U*q*1.2,tx=x+sw,ty=y-h;
    if(k==='kabu'){const up=bl*U*15;if(bl>0){g.save();g.beginPath();g.rect(0,0,W,y+U);g.clip();ell(x,y+U*8-up*1.35,U*14,U*13);fill('#fff');ell(x-U*5,y+U*4-up*1.35,U*3,U*4,.4);fill('#EFE3F2');const p={...newPose('mogura'),eyes:'happy',mouth:'laugh',open:.4};mini(x,y+U*6-up*1.35,U*.26,p);g.restore()}
      for(const a of[-1,-.45,.1,.6,1]){g.beginPath();const b=y-up*1.62+(bl?U*2:0);g.moveTo(x,b);g.quadraticCurveTo(x+a*h*.4,b-h*.8,x+a*h*.9+sw,b-h);line('#3E9A4C',U*2);ell(x+a*h*.9+sw,b-h,U*(2.4+q*3),U*(2+q*2),a);fill('#4DB05C')}return}
    if(k==='kinoko'){const s=.35+.65*q+bl*.5;at(x,y+U,s*U/3.2,()=>{box(-13,-34,26,36,10,'#FFF1DA');if(bl>.3){const p={...newPose('mogura'),eyes:'normal',mouth:'smile'};idle(p);mini(0,-20,.3,p)}g.beginPath();g.moveTo(-36,-30);g.quadraticCurveTo(-32,-70,0,-70);g.quadraticCurveTo(32,-70,36,-30);g.quadraticCurveTo(0,-20,-36,-30);fill('#8E6BD0');for(const[a,b,c]of[[-17,-43,6],[4,-55,7],[20,-40,5]]){ell(a,b,c,c*.85);fill('#FFE27A')}},sin(V*2)*.04);return}
    g.beginPath();g.moveTo(x,y+U);g.quadraticCurveTo(x,y-h*.5,tx,ty);line('#3E9A4C',U*(1.4+q));
    leaf(x,y-h*.2,U*(.13+q*.22)*1.7,-.35);g.save();g.translate(x*2,0);g.scale(-1,1);leaf(x,y-h*.35,U*(.12+q*.2)*1.7,-.3);g.restore();
    const s=U*(.05+q*.07)*(1+bl*1.7);
    if(bl<=0){ell(tx,ty,U*(1.6+q*2),U*(2+q*2.6));fill('#7BC86A');return}
    at(tx,ty,s*3.2,()=>{
      if(k==='tulip'){g.beginPath();g.moveTo(-15,-8);g.quadraticCurveTo(-18,14,0,14);g.quadraticCurveTo(18,14,15,-8);g.lineTo(15,-20);g.lineTo(7,-10);g.lineTo(0,-24);g.lineTo(-7,-10);g.lineTo(-15,-20);g.closePath();fill('#FF5A4E')}
      else if(k==='tanpopo'){for(let i=0;i<16;i++){const a=i/16*TAU;ell(cos(a)*13,sin(a)*13,8,3.4,a);fill(i%2?'#FFD633':'#FFC21F')}ell(0,0,11,11);fill('#FFE27A')}
      else{for(let i=0;i<12;i++){const a=i/12*TAU+V*.1;ell(cos(a)*17,sin(a)*17,9,5,a);fill('#FFC21F')}ell(0,0,14,14);fill('#D08A3E')}
      const p=idle({...newPose('mogura'),eyes:'happy',mouth:'smile'});mini(0,k==='tulip'?-2:-3,k==='tulip'?.28:.25,p,INK)},sin(V*3)*.08)}
  function rainbow(q){const c=['#FF7A6B','#FFB04D','#FFE15C','#6FCB7C','#5BB4EE','#A58BE0'],R=Math.min(W*.5,H*.5);c.forEach((x,i)=>{g.beginPath();g.arc(W/2,gy(),R-i*U*3,Math.PI,Math.PI*(1+q));g.lineCap='butt';g.strokeStyle=x;g.lineWidth=U*3.1;g.stroke()})}
  return{bg:'#BFE3F5',fl:'#8FCB74',accent:'#2470B8',len:[3,6,9],hint:'くもを さわると あめが ふるよ',
    round(i){if(!order.length)order=shuffle(KIND);k=i===0?'tulip':order.pop();tw=isTwist();n=0;drops=[];ph='pots';puff=-9;t1=0},
    tap(x){if(ph==='pots'&&drops.length<NEED){const c=C(),i=drops.length;drops.push({x:clamp(x,c.x-c.r*1.2,c.x+c.r*1.2),t:V,i});puff=V;play('puku',now(),i/NEED);
        later(.42,()=>{n++;play('mokkin',now(),note(PENTA[5+n]),.4);play('squeak',now()+.02,note(PENTA[5+n]+12),.1);say('ぽつ '.repeat(Math.min(n,4)).trim());if(n===NEED)later(.7,()=>{ph='zaa';t1=V;say('ざあーー');play('zaa',now(),2);for(let j=0;j<16;j++)play('mokkin',now()+.1+j*.115,note(pick(PENTA.slice(5))),.13);
          later(2.1,()=>{ph='hare';t1=V;if(tw){say('もぐらさん！');play('pop',now(),.6);play('boing',now()+.05,300,.7,.35)}else{say(k==='kabu'?'すぽーん！':k==='kinoko'?'にょきっ！':'ぱっ！');play(k==='kabu'?'pop':'chin',now(),.45)}[0,3,5,7,10,12].forEach((a,j)=>play('mokkin',now()+.15+j*.09,note(a),.25));burst(W/2,gy()-U*24,U*18);finish(3.6)})})})}
      else if(ph==='hare')play('hoshi',now(),note(pick([0,3,5,7,12])),.12)},
    draw(){const c=C(),y=gy(),u=V-t1,sun=ph==='hare'?out(u/.6):0,dk=ph==='zaa';g.fillStyle=dk?'#9DB9CE':'#BFE3F5';g.fillRect(0,0,W,H);
      if(sun){rainbow(ease(u/1.1));const sx=W*(L.land?.88:.82),sy=H*.3-(1-sun)*U*30;for(let i=0;i<10;i++){const a=i/10*TAU+V*.4;poly([[sx+cos(a-.2)*U*8,sy+sin(a-.2)*U*8],[sx+cos(a+.2)*U*8,sy+sin(a+.2)*U*8],[sx+cos(a)*U*13,sy+sin(a)*U*13]],'#FFB52E')}ell(sx,sy,U*8,U*8);fill('#FFD633')}
      ground(y,'#8FCB74');ell(W/2,y+U*2,U*20,U*4.5);fill('#A8713F');
      const q=clamp((n+(n?ease((V-puff-.42)/.3)-1:0))/NEED)*.62+(dk?.38*ease(u/2):ph==='hare'?.38:0),b=ph==='hare'?1-spring(u,2.4,4):0;
      if(tw&&ph==='hare'){const o=idle(newPose('mogura'));o.hat=true;o.sink=Math.max(0,1-u/.16)*.99;o.sy=1+.25*spring(u,2.6,3.6);o.sx=2-o.sy;o.eyes='happy';o.mouth='laugh';o.open=.4;drawChar(o,W/2,y-U*14,U*18,V)}else{const kk=k;if(tw)k='tanpopo';plant(W/2,y+U,q,Math.max(0,b));k=kk}
      for(const d of drops){const z=(V-d.t)/.42;if(z<1)drop(lerp(d.x,W/2,z*z),lerp(c.y+c.r*.8,y-U*(6+q*22),z*z),U*2.6);else if(z<1.5)for(let i=0;i<5;i++){const a=-Math.PI*(i+.5)/5,r=U*8*(z-1)*2;drop(W/2+cos(a)*r,y-U*(6+q*20)+sin(a)*r,U*1*(1.5-z)*2)}}
      if(dk)for(let i=0;i<90;i++){const x=(i*97.3)%W,yy=((i*53.7)%100/100*H+V*H*1.5)%(H);if(yy>c.y&&yy<y+U*4){g.beginPath();g.moveTo(x,yy);g.lineTo(x-U*.6,yy+U*6);line('#5FA3D8',U*.9)}}
      const o=idle(newPose('obake')),pu=V-puff;o.s=(1+.08*spring(pu,3,6)*(pu<1))*(dk?1.12:1)*(sun?1-.35*sun:1);o.look=[0,1];o.mouth=dk?'laugh':pu<.3?'o':'smile';o.open=dk?.7:.3;o.eyes=dk?'x':sun?'happy':'normal';
      if(ph==='pots'&&!drops.length&&V-st.t0>2)c.y+=abs(sin(V*4))*U*2;if(dk)c.x+=sin(V*40)*U*.6;if(sun){c.x+=W*(L.land?.2:-.24)*sun;c.y-=U*4*sun}cloud(c,dk,o)},
    title(T){const o=idle(newPose('obake')),c={x:T.cx,y:T.cy-T.R*.25,r:T.R*.6};o.look=[0,1];o.mouth='smile';o.s=1+.02*sin(V*3);for(let i=0;i<3;i++){const z=(V*.7+i/3)%1;g.globalAlpha=1-ease((z-.8)*5);drop(T.cx+(i-1)*T.R*.5,T.cy+T.R*(.35+z*.55),T.R*.08);g.globalAlpha=1}cloud(c,false,o);k='tulip';const ou=U;U=T.R/48;for(const s of[-1,0,1]){k=['tanpopo','tulip','himawari'][s+1];plant(T.cx+s*T.R*.62,T.cy+T.R*1.05,.05,.5)}U=ou}};
})();
