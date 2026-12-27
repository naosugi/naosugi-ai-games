/* どんちゃか たい：寝ている仲間をさわると起きて演奏に加わる。全員そろうと大合奏 */
const GAME=(()=>{
  // 16分音符32個で1まわり。数字はラからの半音、. は休み。曲はこのゲームのために作ったもの
  const p=s=>s.trim().split(/\s+/).map(x=>x==='.'?null:+x);
  const SONG=[
    {bpm:104,up:0,mel:p('0 . 3 . 5 . 3 . 0 . -2 . 0 . . . 5 . 7 . 5 . 3 . 0 . -2 . 0 . . .'),lo:p('0 . . . . . . . -2 . . . . . . . 3 . . . . . . . 0 . . . . . . .')},
    {bpm:120,up:2,mel:p('7 7 . 5 7 . 10 . 7 . 5 . 3 . . . 5 5 . 3 5 . 7 . 3 . 0 . 0 . . .'),lo:p('3 . . . . . . . 0 . . . . . . . 5 . . . . . . . 0 . . . . . . .')},
    {bpm:92,up:-2,mel:p('0 . . 0 3 . 5 . 7 . . 7 5 . 3 . 10 . . 10 7 . 5 . 3 . 0 . 0 . . .'),lo:p('0 . . . . . . . 5 . . . . . . . 7 . . . . . . . 0 . . . . . . .')}];
  const DRUM='x..o..x.o...x.o.x..o..x.o.x.xoxo',KERO='..x...x...x..xx...x...x...x.x.x.';
  const WORD={mogura:'ころ ころ',tanuki:'ぽこ ぽこ',kaeru:'けろ けろ',obake:'ひゅ〜'},BG=[['#7ED0B2','#55B391','#A9E2CD'],['#FFC56B','#F2A33A','#FFDA9C'],['#9BB6F2','#7492DC','#BFD1F8']];
  let m,song,bg,t0,step,ph,all,tw,cs;
  function layout(){if(!m)return;m.forEach((o,i)=>{if(L.land){o.x=W*(.14+.24*i);o.y=H*.68;o.r=Math.min(W*.095,H*.19)}else{o.x=W*(i%2?.74:.26);o.y=H*(i<2?.42:.71);o.r=Math.min(W*.2,H*.105)}})}
  const hit=(o,t)=>later(Math.max(0,t-G),()=>{o.h=V});
  function sound(o,i,t,v=1){const n=i%32;
    if(o.k==='mogura'){const a=song.mel[n];if(a!==null){play('mokkin',t,note(a+song.up),.32*v);hit(o,t)}}
    if(o.k==='tanuki'){const a=DRUM[n];if(a!=='.'){a==='x'?play('don',t,.5*v):play('pon',t,note(3+song.up),.3*v);hit(o,t)}}
    if(o.k==='kaeru'&&KERO[n]==='x'){play('kero',t,note(song.up+(n%8===2?7:0)),.22*v);hit(o,t)}
    if(o.k==='obake'){const a=song.lo[n];if(a!==null){play('fue',t,note(a+12+song.up),.11*v,60/song.bpm*1.7);hit(o,t)}}}
  function wake(o){o.on=true;o.w=V;play('pop',now(),.5);play('squeak',now()+.06,820,.22);say(WORD[o.k]);
    if(t0===null){t0=now()+.25;step=0}
    if(m.every(x=>x.on)){all=step;hint('');later(.6,()=>say('みんな おきた！'))}}
  return{bg:'#7ED0B2',fl:'#55B391',accent:'#D9302A',vol:.7,len:[2,3,5],hint:'さわって おこしてね',layout,
    round(i){song=SONG[i%3];bg=BG[i%3];tw=i===1||isTwist();t0=null;step=0;ph='';all=null;cs=0;m=shuffle(KINDS).map(k=>({k,on:false,h:-9,w:-9}));layout()},
    tap(x,y){if(ph==='end')return;const o=nearest(m,x,y),z=nearest(m.filter(a=>!a.on),x,y);
      if(z&&(!o.on||Math.hypot(o.x-x,o.y-y)>o.r*1.3))return wake(z);
      o.j=V; // 起きている子は、さわると拍に合わせて合いの手
      const q=60/song.bpm/4,t=t0+Math.ceil((now()-t0)/q)*q;if(o.k==='tanuki')play('pon',t,note(7+song.up),.4);else if(o.k==='kaeru')play('kero',t,note(12+song.up),.3);else if(o.k==='obake')play('fue',t,note(17+song.up),.14,.25);else play('mokkin',t,note(pick([7,10,12,15])+song.up),.3);play('suzu',t,.1)},
    update(){if(t0===null||ph==='end')return;const q=60/song.bpm/4;
      while(t0+step*q<now()+.12){const t=t0+step*q,big=ph==='big';
        m.forEach(o=>o.on&&sound(o,step,t));if(step%8===4)play('suzu',t,big?.14:.05);if(big&&step%4===0)play('don',t,.35);
        if(all!==null&&!big&&step>all&&step%16===0&&step-all>16){
          if(tw){tw=false;const o=pick(m);all=null;later(0,()=>{o.on=false;o.w=V;say('あれ？ ねちゃった');play('gu',now())})}
          else{ph='big';cs=step;later(Math.max(0,t-G),()=>{say('どんちゃか どんちゃか');burst(W/2,H*.56,U*34)})}}
        if(big&&step-cs===32)later(0,()=>say('わっしょい わっしょい'));
        if(big&&step-cs===64){ph='end';later(Math.max(0,t-G),()=>{say('じゃん！');burst(W/2,H*.56,U*36);m.forEach(o=>{o.h=V;o.end=V})});play('don',t,.8);play('chin',t,.3);[0,7,12].forEach(n=>play('mokkin',t,note(n+song.up),.35));finish(3);return}
        step++}},
    draw(){const big=ph==='big'||ph==='end';g.fillStyle=bg[0];g.fillRect(0,0,W,H);if(big)rays(W/2,H*.56,bg[2],1);
      if(!L.land){box(0,H*.42+U*17,W,U*5,0,bg[1])}ground(L.land?H*.68+m[0].r*.75:H*.71+U*15,bg[1]);
      const beat=t0===null?0:(V-t0)*song.bpm/60;
      m.forEach((a,i)=>{const o=idle(newPose(a.k)),h=V-a.h,w=V-a.w,j=V-(a.j||-9);
        if(a.on){o.y=-abs(sin(beat*Math.PI))*(big?15:7);o.rot=(Math.floor(beat)%2?1:-1)*.07*sin(beat%1*Math.PI);if(h<.4){o.sy=1-.13*exp(-9*h)*cos(20*h);o.sx=2-o.sy}
          o.mouth='sing';o.open=clamp(1-h*3.5);if(big){o.eyes='happy';o.mouth='laugh';o.open=.35+.3*clamp(1-h*3)}if(w<.7){o.eyes='wide';o.sy+=.2*spring(w)}if(j<.45){o.y-=sin(j/.45*Math.PI)*26;o.eyes='happy'}}
        else{const b=sin(V*1.6+i);o.eyes='closed';o.mouth='sleep';o.open=.5+.5*b;o.sy=.94+.03*b;o.rot=.09;o.bubble=.2+.35*(.5+.5*b);if(t0===null&&V-st.t0>2.5&&i===0)o.y=-abs(sin(V*4))*8}
        shadow(a.x,a.y+a.r*.9,a.r*.9);drawChar(o,a.x,a.y,a.r,V);
        if(a.on&&h<.5){const c=['#FF5A4E','#FFD633','#fff','#2470B8'][i];at(a.x+a.r*(.8+h),a.y-a.r*(.9+h*1.2),a.r/50*(1-h),()=>{ell(-4,8,8,6,-.3);fill(c);g.beginPath();g.moveTo(3,7);g.lineTo(3,-16);g.lineTo(13,-11);line(c,4)})}})},
    title(T){[['tanuki',-.5,.42],['kaeru',.52,.45],['mogura',0,-.28]].forEach(([k,x,y],i)=>{const o=idle(newPose(k)),b=V*1.7+i*.33;o.y=-abs(sin(b*Math.PI))*10;o.rot=sin(b*Math.PI)*.07;o.mouth='laugh';o.open=.4;shadow(T.cx+x*T.R,T.cy+y*T.R+T.R*.45,T.R*.45);drawChar(o,T.cx+x*T.R,T.cy+y*T.R,T.R*.5,V)})}};
})();
