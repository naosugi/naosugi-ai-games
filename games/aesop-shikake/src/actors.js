/* ───────── 紙の人形たち ─────────
   座標は本の横幅を100とした大きさ。原点は足もと（立ち上がる折り目） */
const face=(x,y,s,o,lc)=>mini(x,y,s,o,lc);
const P=(d,c,close=true)=>{g.beginPath();d();if(close)g.closePath();fill(c)};
const mood=(eyes,mouth_,open=.4,more={})=>idle({...newPose('mogura'),eyes,mouth:mouth_,open,...more});
const Q=(...a)=>g.quadraticCurveTo(...a),M=(x,y)=>g.moveTo(x,y),Ln=(x,y)=>g.lineTo(x,y);
const tree=(s=1,c='#4E9F6B',sway=0)=>{box(-1.6*s,-9*s,3.2*s,9*s,0,'#8A5A2B');g.save();g.translate(0,-9*s);g.rotate(sway);ell(0,-8*s,8.5*s,10*s);fill(c);ell(-3*s,-10*s,3*s,3.4*s);fill('#6CB885');g.restore()};
const pine=(s=1,c='#3F8F76',sway=0)=>{box(-1.4*s,-5*s,2.8*s,5*s,0,'#7B5A3E');g.save();g.translate(0,-4*s);g.rotate(sway);for(let i=0;i<3;i++)poly([[-(8-i*1.8)*s,-i*5*s],[(8-i*1.8)*s,-i*5*s],[0,-(9+i*5)*s]],c);g.restore()};
const bush=(s=1,c='#5FAE6E')=>{for(const[x,y,r]of[[-5,-3,4.5],[5,-3,4.5],[0,-5,6]]){ell(x*s,y*s,r*s,r*s*.9);fill(c)}box(-9*s,-3.4*s,18*s,3.4*s,1.6*s,c)};
const flower=(c,k=1)=>{if(k<=0)return;g.save();g.scale(k,k);g.beginPath();M(0,0);Ln(0,-7);line('#3E9A4C',.9);g.translate(0,-8.5);shape(3,3);fill(c);ell(0,0,1.1,1.1);fill('#FFE27A');g.restore()};
const hillBack=(y,c,a=8)=>P(()=>{M(-90,60);Ln(-90,y);Q(-45,y-a,0,y);Q(45,y+a*.7,90,y-a*.4);Ln(90,60)},c);
const cloud=(x,y,s,c='#fff')=>{for(const[a,b,r]of[[-5,0,3.4],[5,0,3.4],[0,-2,5]]){ell(x+a*s,y+b*s,r*s,r*s*.85);fill(c)}box(x-8*s,y-.4*s,16*s,3.4*s,1.6*s,c)};

// たびびと（たぬきさん）。coat 1:着ている 0:脱いだ
function traveler(o){
  const w=o.walk||0,f=o.pose||mood('normal','smile');
  g.save();g.rotate(o.lean||0);
  for(const s of[-1,1]){g.save();g.translate(s*4,-7);g.rotate(sin(w+(s>0?Math.PI:0))*.5*(o.walk!==undefined?1:0));box(-2,0,4,7,1.4,'#7C4B28');box(-2.4,5,6.4,3,1.4,'#D9302A');g.restore()}
  ell(0,-14,9,9.5);fill('#9B6237');ell(0,-12.5,6,7);fill('#F6D9AE');
  if(o.coat>0){const b=(o.breeze||0)*3,k=o.coat;P(()=>{M(-7,-22);Ln(7,-22);Q(11,-14,12+b,-5);Q(6,-3.4,1.5+(1-k)*7,-5);Ln(.6+(1-k)*5,-20);Ln(-.6-(1-k)*5,-20);Ln(-1.5-(1-k)*7,-5);Q(-6,-3.4,-12+b,-5);Q(-11,-14,-7,-22)},'#3F6FB5');
    if(k>.9){box(-1.6,-21,3.2,16.4,0,'#345E9C');for(const y of[-17,-12.5,-8]){ell(0,y,1,1);fill('#FFD633')}}}
  for(const s of[-1,1]){g.save();g.translate(s*8.4,-19);g.rotate(s*lerp(.35,-1.05,o.hug||0)+(o.up?s*-2.2*o.up:0));box(-2,0,4,9,2,o.coat>.5?'#345E9C':'#9B6237');ell(0,9,2.4,2.4);fill('#7C4B28');g.restore()}
  if(o.scarf!==0){box(-7,-25,14,4.6,2.2,'#FF7A3D');g.save();g.translate(5,-22);g.rotate(-(o.breeze||0)*1.3+.1);box(-1.8,0,3.6,9,1,'#FF7A3D');g.restore()}
  const h=newPose('tanuki');Object.assign(h,f,{kind:'tanuki',leaf:false,ears:true,scale:1});drawChar(h,0,-34,12.5,V);
  if(o.hat!==0){g.save();g.translate(0,-43.5);g.rotate(-.06);ell(0,0,12,2.4);fill('#7B4FA0');P(()=>{M(-6.5,-.5);Q(-6,-8,0,-8);Q(6,-8,6.5,-.5)},'#8F61B8');box(-6.4,-2.8,12.8,1.9,0,'#FFD633');g.restore()}
  if(o.sweat)for(const s of[-1,1]){const z=(V*.9+(s>0?.5:0))%1;g.globalAlpha=1-z;ell(s*(13+z*4),-40+z*9,1.1,1.6);fill('#5BB4EE');g.globalAlpha=1}
  g.restore();
}
// きたかぜ
function wind(o,puff=0){
  const c='#E7F1FB';for(const[x,y,r]of[[13,-1,8],[8,-9,8],[-3,-11,9],[6,7,8]]){ell(x,y,r,r*.92);fill('#CFE2F3')}
  ell(20+sin(V*3)*1,4,5,4);fill('#CFE2F3');ell(0,0,14+puff,13);fill(c);
  for(const y of[-3,6]){ell(-7-puff*.7,y*.2+4,4.4+puff*.7,3.8+puff*.6);fill('#A9C9EA')}
  P(()=>{M(-6,-12);Q(-4,-20,5,-19);Q(0,-16,2,-12)},c);face(-4,-2,.24,o);
}
// たいよう
function sun(o,k=1,r=11){
  for(let i=0;i<14;i++){const a=i/14*TAU+V*.25,l=r*(1.32+.34*k+.06*sin(V*4+i));poly([[cos(a-.13)*r*1.08,sin(a-.13)*r*1.08],[cos(a+.13)*r*1.08,sin(a+.13)*r*1.08],[cos(a)*l,sin(a)*l]],i%2?'#FFB52E':'#FF8F3D')}
  ell(0,0,r,r);fill('#FFD633');for(const s of[-1,1]){ell(s*r*.6,r*.26,r*.17,r*.14);fill('#FF9E6B')}face(0,-r*.12,r*.021,o);
}
// うさぎ（右向き）。run:走る足 lie:寝ころぶ
function hare(o){
  const w=o.walk||0,col='#F7E9DC',ear=o.ear||0;g.save();g.translate(0,-(o.hop||0));
  if(o.lie){ell(-3,-5.5,12,6.5);fill(col);ell(-14.5,-6,3,3);fill('#fff');ell(6,-2,4.5,2.2);fill('#EBD5C3');g.translate(10,-8);g.rotate(.12)}
  else{for(const s of[-1,1]){g.save();g.translate(s*4-1,-5);g.rotate(sin(w+(s>0?Math.PI:0))*.9*(o.walk!==undefined?1:0));ell(1.5,3,4.4,2.2);fill('#EBD5C3');g.restore()}
    ell(-9.5,-10,3,3);fill('#fff');ell(-1,-11,8.6,9.4,.12);fill(col);ell(1,-9.5,5,6);fill('#fff');
    g.save();g.translate(4,-14);g.rotate(-.7+sin(w)*.5*(o.walk!==undefined?1:0)+(o.up?-1.4:0));box(-1.4,0,2.8,7,1.4,'#EBD5C3');g.restore();g.translate(2,-24)}
  for(const s of[-1,1]){g.save();g.translate(s*3.4-(o.lie?1:0),-7);g.rotate(s*.14-ear+(o.lie?-1.25:0));ell(0,-8,2.7,9);fill(col);ell(0,-8,1.3,6.6);fill('#FFB3C0');g.restore()}
  ell(0,0,9,8.2);fill(col);for(const s of[-1,1]){ell(s*5.4,2.4,1.7,1.3);fill('#FFB3C0')}ell(0,1,1.2,.9);fill('#E2566B');face(0,-1.4,.155,o.pose||mood('normal','smile'));
  if(!o.lie){box(-6.5,7,13,2.8,1.3,'#4F8FE0')}g.restore();
}
// かめ（右向き）
function tortoise(o){
  const w=o.walk||0;for(const x of[-6,5]){g.save();g.translate(x,-4);g.rotate(sin(w+x)*.45*(o.walk!==undefined?1:0));box(-1.8,-1,3.8,5.2,1.7,'#A8C66C');g.restore()}
  P(()=>{M(-12,-5);Ln(-16,-3.6);Ln(-11.6,-3)},'#A8C66C');
  g.save();g.translate(12,-8+sin(w)*.5);g.rotate(o.up?-.35:0);box(-6,-1,7,5,2,'#A8C66C');ell(2.5,-3.2,6.4,6);fill('#B9D67C');for(const s of[-1,1]){ell(2.5+s*4,-1,1.2,.9);fill('#FF9E8A')}face(2.8,-4,.12,o.pose||mood('normal','smile'));g.restore();
  P(()=>{M(-12.5,-4.4);Q(-12,-19,0,-19);Q(12,-19,11.5,-4.4)},'#E08A3C');for(const[x,y,r]of[[0,-12.5,3.3],[-6.6,-9,2.4],[6,-9,2.4]]){ell(x,y,r,r*.9);fill('#F5B25E')}box(-13,-6,25.4,2.6,1.3,'#C46E27');
  if(o.medal){ell(9,0,0,0);g.save();g.translate(13,-2);ell(0,0,2.6,2.6);fill('#FFD633');shape(2,1.4);fill('#fff');g.restore()}
}
// からす（右向き）。peck:くちばしを下げる fly:はばたく
function crow(o){
  const col='#39406A',fl=o.fly?sin(V*16):0;g.save();g.translate(0,-(o.y||0));
  if(!o.fly)for(const x of[-2,2.5]){g.beginPath();M(x,-5);Ln(x,0);Ln(x+2.4,0);line('#F0982B',1)}
  g.translate(0,-5);g.rotate((o.peck||0)*.95);
  poly([[-8,-7],[-19,-5+fl],[-18,-1+fl],[-8,-2]],'#2E3459');ell(0,-7,10,8);fill(col);
  g.save();g.translate(-2,-10);g.rotate(o.fly?-.6+fl*.8:.12);P(()=>{M(0,0);Q(-4,8,-13,9);Q(-12,-2,0,-3)},'#525A8E');g.restore();
  g.save();g.translate(7,-16);g.rotate((o.peck||0)*.3);const op=o.open||0;poly([[4,-2.6],[15,.6-op*2],[4,1.2]],'#FFB52E');poly([[4,.8],[13,1.6+op*3],[4,3.4]],'#F0982B');ell(0,0,7,6.8);fill(col);P(()=>{M(-3,-6);Q(-5,-11,-1,-11);Q(-1,-9,2,-6.4)},col);
  at(1.5,-1,.2,()=>eye(0,0,14,o.pose||mood('normal','smile'),(o.pose||{}).eyes||'normal',1,V,'#FFF1DA'));ell(-1.6,3,1.4,1.1);fill('#E88FA5');
  if(o.stone){ell(13,1,2.6,2.2);fill('#9AA5B5')}g.restore();g.restore();
}
// みずさし。中が見える窓つき。lv:水の高さ0〜1 n:石の数 win:窓の開き
function jar(lv,n,win,tilt=0){
  g.save();g.rotate(tilt);
  P(()=>{M(17,-30);Q(28,-29,26,-17);Q(24,-9,16,-10)},'#C4743F');P(()=>{M(16,-26);Q(23,-26,21.6,-18);Q(20.6,-13,16,-14)},'#F2E6CF');
  P(()=>{M(-9,-42);Ln(9,-42);Ln(9,-35);Q(20,-31,20,-16);Q(20,0,9,0);Ln(-9,0);Q(-20,0,-20,-16);Q(-20,-31,-9,-35)},'#DB8C54');
  box(-11,-45,22,4.6,2,'#C4743F');for(let i=-2;i<3;i++)poly([[i*5-2.4,-35.5],[i*5+2.4,-35.5],[i*5,-32]],'#FFE27A');
  if(win>0){const wx=-14,wy=-29,ww=28,wh=26;g.save();g.beginPath();g.rect(wx,wy,ww,wh);g.clip();const so=g.shadowColor;g.shadowColor='transparent';g.fillStyle='#7A4526';g.fillRect(wx,wy,ww,wh);const top=wy+wh-wh*lv;
      g.fillStyle='#5BB4EE';g.beginPath();g.moveTo(wx,wy+wh);for(let i=0;i<=14;i++)g.lineTo(wx+i*2,top+sin(V*4+i)*.35);g.lineTo(wx+ww,wy+wh);g.fill();
      for(let i=0;i<n;i++){const r=i/4|0,x=[-9,-3,4,10,-6,0.5,7][i%7],y=wy+wh-2.4-(i>3?4.4:0);ell(x,y,3.6,2.8,i);g.fillStyle=['#9AA5B5','#B9C2CE','#8793A6'][i%3];g.fill()}
      g.shadowColor=so;g.restore();g.beginPath();g.rect(wx,wy,ww,wh);line('#FFE9C9',1.1)}
  if(win<1){g.save();g.translate(-14,-29);g.scale(Math.max(.02,1-win),1);box(0,0,28,26,1.5,'#E79A62');ell(14,13,5,5);fill('#FFE27A');shape(3,0);g.restore()}
  g.restore();
}
