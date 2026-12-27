/* でんき ぱちん：窓をさわると明かりが消えて、みんなが眠る。ぜんぶ消えると星が出る */
const GAME=(()=>{
  const HOUSE=[['#E2574C','#7A2E3A'],['#4FA88C','#24584F'],['#E79A3C','#7F4A20'],['#5C86D6','#2C4680']];
  let win=[],house,allAt=0,tw,cols,rows,F={};
  const stars=[...Array(34)].map(()=>[Math.random(),Math.random()*.62,.5+Math.random()]);
  function layout(){if(!win.length)return;
    const n=win.length;cols=L.land?n/2:2;rows=n/cols;
    const c=Math.min(W*.8/cols,H*(L.land?.5:.52)/rows,U*44),w=cols*c+c*.24,h=rows*c+c*.24,by=H*.93;F={c,w,h,x:W/2-w/2,y:by-h,by};
    win.forEach((o,i)=>{o.x=F.x+c*.12+c*(i%cols+.5);o.y=F.y+c*.12+c*((i/cols|0)+.5);o.r=c*.41})}
  function off(o){o.on=false;o.t=V;play('kachi',now());play('hoshi',now()+.05,note(PENTA[Math.max(0,8-win.filter(w=>!w.on).length)]+5),.14);say('ぱちん')}
  function drawWin(o){const r=o.r,k=o.on?1:1-out((V-o.t)/.25),u=V-(o.tp||-9);
    box(o.x-r*1.08,o.y-r*1.08,r*2.16,r*2.16,r*.2,'#fff');g.save();g.beginPath();g.rect(o.x-r,o.y-r,r*2,r*2);g.clip();
    g.fillStyle='#FFDC73';g.fillRect(o.x-r,o.y-r,r*2,r*2);
    const p=idle(newPose(o.k));p.scale=1;
    if(o.on){const s=o.x*.01;p.y=-abs(sin(V*3+s))*8;p.rot=sin(V*3+s)*.06;p.mouth=o.m;p.open=.4+.3*sin(V*6+s);p.tl=34;p.ta=sin(V*7)*.4;if(V-o.t<.5&&o.back){p.eyes='wide';p.sy=1+.2*spring(V-o.t)}}
    else{p.eyes='closed';p.mouth='sleep';p.open=.5+.5*sin(V*1.6+o.x);p.sy=1+.03*sin(V*1.6+o.x);p.rot=.1;p.bubble=o.b?.2+.3*(.5+.5*sin(V*1.6)):0}
    drawChar(p,o.x,o.y+r*.24,r*.66,V);
    if(k<1){g.globalAlpha=(1-k)*.72;g.fillStyle='#1B2350';g.fillRect(o.x-r,o.y-r,r*2,r*2);g.globalAlpha=1}
    g.restore();
    // ひもで引く明かり
    const ly=o.y-r*.98;g.beginPath();g.moveTo(o.x+r*.62,ly);g.lineTo(o.x+r*.62,ly+r*(.5+.12*Math.max(0,1-(V-o.t)*5)));line(o.on?'#B5752A':'#58639B',r*.05);ell(o.x+r*.62,ly+r*.55,r*.08,r*.08);fill(o.on?'#D9302A':'#8A93C4');
    g.beginPath();g.moveTo(o.x-r*1.08,o.y+r*1.12);g.lineTo(o.x+r*1.08,o.y+r*1.12);line('#fff',r*.16)}
  function moon(x,y,r,k){ell(x,y,r,r);fill('#FFE27A');ell(x-r*.5,y-r*.25,r*.88,r*.88);fill('#1E2558')}
  return{bg:'#2B3A86',fl:'#1A2150',accent:'#FFD633',dark:true,titleDark:true,len:[2,4,6],hint:'まどを さわって でんきを けしてね',layout,
    round(i){house=HOUSE[i%4];tw=isTwist()||(i===1);const n=i===0?4:pick(L.land?[4,6]:[4,6]),ks=shuffle([...KINDS,...shuffle(KINDS).slice(0,2)]);allAt=0;
      win=ks.slice(0,n).map((k,j)=>({k,on:true,t:-9,m:pick(['laugh','smile','tongue','sing']),b:j%2}));layout()},
    tap(x,y){if(allAt)return;const o=nearest(win.filter(w=>w.on),x,y);if(!o)return;off(o);
      const left=win.filter(w=>w.on).length;
      if(tw&&left===1){tw=false;later(.9,()=>{if(allAt)return;const z=win.find(w=>!w.on&&w!==o)||o;z.on=true;z.back=true;z.t=V;play('kachi',now());play('squeak',now()+.05,900,.25);say('ぱっ！')});return}
      if(!left){allAt=V;later(.9,()=>{say('しーん…')});later(1.6,()=>{[0,3,7,12,15].forEach((n,i)=>play('hoshi',now()+i*.22,note(n),.15))});finish(5)}},
    draw(){g.fillStyle='#1E2558';g.fillRect(0,0,W,H);const n=win.filter(w=>!w.on).length/win.length,k=allAt?ease((V-allAt-1.2)/1.5):0;
      stars.forEach((s,i)=>{const a=i<8?.8*n+.2:k;if(a<=0)return;g.save();g.globalAlpha=a;g.translate(s[0]*W,s[1]*H);shape(2,U*1.7*s[2]*(1+.25*sin(V*2+i)));fill('#FFF3C4');g.restore()});
      moon(W*(L.land?.9:.85),H*(L.land?.2:.3),U*7);ground(F.by,'#141A40');
      // 屋根・えんとつ・かべ
      const c=F.c;box(F.x+F.w*.74,F.y-c*.62,c*.24,c*.5,4,house[1]);poly([[F.x-c*.16,F.y+2],[F.x+F.w+c*.16,F.y+2],[F.x+F.w-c*.3,F.y-c*.42],[F.x+c*.3,F.y-c*.42]],house[1]);box(F.x,F.y,F.w,F.h,6,house[0]);
      win.forEach(drawWin);
      if(!n&&V-st.t0>3){const o=win[0];ell(o.x,o.y,o.r*(1.2+(V%1)*.3),o.r*(1.2+(V%1)*.3));g.globalAlpha=1-V%1;line('#FFF3C4',o.r*.08);g.globalAlpha=1}
      if(allAt&&k>0)for(let i=0;i<3;i++){const z=(V*.35+i/3)%1;ell(F.x+F.w*.8+sin(z*6)*U*3,F.y-c*.7-z*U*16,U*(1+z*2.4),U*(1+z*2.4));g.globalAlpha=(1-z)*.4*k;fill('#fff');g.globalAlpha=1}},
    title(T){const r=T.R*.8,o={x:T.cx,y:T.cy,r,k:'kaeru',on:V%5<3.2,t:0,m:'smile',b:1};o.t=o.on?-9:V-(V%5-3.2);stars.slice(0,14).forEach((s,i)=>{g.save();g.translate(s[0]*W,s[1]*H*.8);shape(2,U*1.5*s[2]);fill('#FFF3C4');g.restore()});box(T.cx-r*1.35,T.cy-r*1.25,r*2.7,r*2.75,r*.1,'#E2574C');drawWin(o)}};
})();
