/* ───────── お話 ─────────
   t:さいしょの文  a:しかけが動き終わったあとの文  n:さわる回数  w:さわったときのことば
   gim:しかけの形（tab=引くつまみ wheel=回転盤 flap=めくる紙）  hit(i):音
   back/floor:立っているページと床のページの絵  pop:立ち上がる紙 [x, 奥行き, 描き方]
   描き方の q はしかけの進み（0〜1、なめらかに動く）、u は最後にさわってからの秒数、d は動き終わったか */
const walkSnd=i=>{play('toko',now(),.3+i*.1,.35);play('toko',now()+.18,.5+i*.1,.3);play('mokkin',now(),note(PENTA[5+i]),.25)};
const sky=(c)=>{g.fillStyle=c;g.fillRect(-200,-300,400,320)};
const mix=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),A=h(a),B=h(b);return`rgb(${A.map((x,i)=>Math.round(lerp(x,B[i],k))).join()})`};
const path=(c,x0=-200,x1=200)=>{box(x0,17,x1-x0,17,0,c)};
// 予想のページ。左右どちらかを選ぶ。正解・不正解とは言わず、選んだほうを応援する
const choice=(t,skyc,land,sides)=>({t,a:()=>sides[B.pick].say,n:1,gim:'choice',sides,w:sides.map(s=>s.w),hit(){sides[B.pick].snd();[0,3,7].forEach((n,i)=>play('mokkin',now()+.15+i*.09,note(n+B.pick*2),.3))},sky:skyc,land,
  back(){hillBack(-9,'#8CC98F');cloud(0,-56,1)},floor(){for(const s of[-1,1]){ell(s*24,22,21,9);fill(sides[s<0?0:1].c)}},
  pop:[[0,12,()=>{if(B.pick!==null)return;g.translate(0,-40+sin(V*3));g.beginPath();M(-4.6,-9);Q(-4,-15,1,-15);Q(7,-14,5.4,-8.6);Q(4,-5,.6,-3.6);Ln(.6,0);line('#D9302A',3.4);ell(.6,5.4,2.1,2.1);fill('#D9302A')}],
   ...[0,1].map(i=>[i?24:-24,24,(q,u)=>{const on=B.pick===i,none=B.pick===null,b=none?abs(sin(V*2.6+i*1.57)):on?abs(sin(V*5)):0;
     if(on){g.save();g.translate(i?15:-15,0);g.rotate(sin(V*6)*.12);g.beginPath();M(0,0);Ln(0,-42);line('#8A5A2B',1.2);poly([[0,-42],[i?-15:15,-37],[0,-31]],'#D9302A');g.restore()}
     g.translate(0,-b*3.4);const k=on?1.12:1;g.scale(k,k);sides[i].draw(on)}])]});
const STORY=[
{id:'kaze',title:['きたかぜと','たいよう'],col:'#8FC3E8',dk:'#2F6F9E',
 cover(){sky('#BFE0F2');g.save();g.translate(13,-9);wind(mood('normal','pucker',.4,{pk:-1}),1);g.restore();g.save();g.translate(-13,8);sun(mood('happy','smile'),1,8);g.restore()},
 pages:[
 {t:'さむい みち。たびびとが てくてく あるいてきました。',a:'あったかい コートを きています。',n:3,gim:'tab',w:['てく てく','てく てく てく','てくてく てくてく'],hit:walkSnd,sky:'#C9DDEA',land:'#B9C9A5',
  back(){hillBack(-10,'#A9C3B4');cloud(-26,-52,1.1);cloud(24,-44,.9)},floor(){path('#D8C7A3')},
  pop:[[-34,4,()=>pine(1.5)],[36,6,()=>pine(1.2)],[18,3,()=>pine(.9,'#55A088')],[0,26,(q,u,d)=>{g.translate(lerp(-34,2,q),0);traveler({coat:1,walk:u<.6?V*14:undefined,pose:mood('normal','smile')})}],[40,38,()=>bush(.9,'#7FA88A')]]},
 choice('どっちが コートを ぬがせるかな？ さわって えらんでね。','#CFE4F0','#A9D37C',[
   {w:'きたかぜ！',say:'きたかぜを おうえんするんだね。',c:'#CFE2F3',snd(){play('zaa',now(),.7)},draw(on){g.beginPath();M(0,0);Ln(0,-16);line('#fff',1);g.translate(-1,-27);g.scale(.95,.95);wind(on?mood('happy','smile'):mood('normal','smile'),0)},icon(){wind(mood('normal','smile'),0)}},
   {w:'たいよう！',say:'たいようを おうえんするんだね。',c:'#FFE27A',snd(){play('hoshi',now(),note(12),.22)},draw(on){g.beginPath();M(0,0);Ln(0,-16);line('#fff',1);g.translate(0,-27);sun(on?mood('happy','laugh',.4):mood('normal','smile'),1,11)},icon(){sun(mood('normal','smile'),1,13)}}]),
 {t:'きたかぜが いいました。「あの コートを ふきとばして みせるぞ」',a:'いくら ふいても ぎゅうっ。コートは ぬげません。',n:4,gim:'tab',w:['ぴゅう','ぴゅう ぴゅう','びゅうう','びゅうううう！'],hit(i){play('zaa',now(),1.1+i*.15);play('slide',now(),500+i*90,240,.9,.16);if(i===4)play('squeak',now()+.8,500,.2)},sky:'#A9BFD3',land:'#A9B99B',
  back(){hillBack(-8,'#8FAAA3');cloud(-30,-56,1,'#D5E0EA')},floor(){path('#C9BA98')},
  pop:[[-38,4,(q,u)=>pine(1.5,'#3F8F76',u<1?-.35*sin(clamp(u)*Math.PI):0)],[-4,3,(q,u)=>tree(1,'#5E9E72',u<1?-.4*sin(clamp(u)*Math.PI):0)],
   [26,8,(q,u)=>{const b=u<1?sin(clamp(u)*Math.PI):0;g.translate(b*-3,-40+sin(V*2));g.beginPath();M(0,14);Ln(0,40);line('#fff',.8);wind(u<1?mood('x','o',.7+q):mood('normal','press'),b*3+q*2)}],
   [-16,28,(q,u,d)=>{const b=u<1.1?sin(clamp(u/1.1)*Math.PI):0;traveler({coat:1,lean:-.24*b,breeze:b*1.3,hug:Math.min(1,q*1.6),pose:b>.1?mood('x','wavy'):d?mood('closed','wavy'):mood('normal','flat')})}],
   [0,34,(q,u)=>{if(u<1.1)for(let i=0;i<7;i++){const k=(u*1.3+i*.13)%1,y=-14-i*6;g.globalAlpha=sin(k*Math.PI);g.beginPath();M(34-k*80,y);Q(24-k*80,y-4,14-k*80,y);line('#fff',1.1);if(i%2){g.save();g.translate(30-k*84,y+5);g.rotate(k*9);ell(0,0,2.4,1.2);fill('#E79A3C');g.restore()}g.globalAlpha=1}}]]},
 {t:'こんどは たいようの ばん。「ぼくは ぽかぽか てらすよ」',a:'だんだん あたたかく なってきました。',n:4,gim:'wheel',w:['ぽか','ぽか ぽか','ぽかぽか ぽか','ぽかぽか ぽかぽか'],hit(i){play('hoshi',now(),note(PENTA[4+i]),.22);play('hoshi',now()+.16,note(PENTA[6+i]),.18);play('mokkin',now()+.3,note(PENTA[7+i]),.25)},
  sky:q=>mix('#A9BFD3','#FFE3A8',q),land:q=>mix('#A9B99B','#A9D37C',q),
  back(q){g.save();g.translate(4,lerp(12,-44,q));g.scale(1,1);sun(q>.95?mood('happy','laugh',.4):mood('normal','smile'),q,13);g.restore();hillBack(-9,mix('#8FAAA3','#7FC08A',q))},floor(q){path(mix('#C9BA98','#EBD9A8',q))},
  pop:[[-38,4,()=>pine(1.4)],[38,5,()=>tree(1.2)],[-12,28,(q,u,d)=>traveler({coat:1,hug:1-q,sweat:d,pose:d?mood('wide','o',.2):mood('normal',q>.4?'smile':'flat')})],[30,36,q=>flower('#FF7A8A',clamp(q*2-.6))],[-40,38,q=>flower('#fff',clamp(q*2-1))]]},
 {t:'「ふう、あつい あつい」たびびとは…',a:'コートを ぬぎました！ たいようの かち。',n:3,gim:'flap',w:['ぼうしを ぽい','ボタンを ぷち ぷち','ぬいだ！'],hit(i){if(i<3){play('pop',now(),.5);play('pop',now()+.16,.4)}else{play('slide',now(),400,1200,.3,.25);play('chin',now()+.35,.3)}},sky:'#FFE3A8',land:'#A9D37C',
  back(){g.save();g.translate(22,-46);sun(mood('happy','laugh',.4),1,12);g.restore();hillBack(-8,'#7FC08A')},floor(){path('#EBD9A8')},
  pop:[[-34,5,(q,u,d)=>{tree(1.9);if(q>.7){g.save();g.translate(11,-23);g.rotate(sin(V*2)*.06);g.scale(clamp((q-.7)*4),clamp((q-.7)*4));P(()=>{M(-6,0);Ln(6,0);Q(9,8,10,16);Q(0,18,-10,16);Q(-9,8,-6,0)},'#3F6FB5');for(const y of[4,8,12]){ell(0,y,.9,.9);fill('#FFD633')}g.restore()}if(q>.25){g.save();g.translate(-10,-31);ell(0,0,9,2);fill('#7B4FA0');P(()=>{M(-5,0);Q(-4,-6,0,-6);Q(4,-6,5,0)},'#8F61B8');g.restore()}}],
   [8,28,(q,u,d)=>{if(d&&u<9)g.translate(0,-abs(sin(V*4))*2);traveler({hat:q>.25?0:1,coat:q>.72?0:q>.4?1-clamp((q-.4)*3):1,scarf:q>.72?0:1,sweat:!d,up:d?1:0,pose:d?mood('happy','laugh',.5):mood('x','o',.3)})}],
   [36,36,(q,u,d)=>flower('#FF7A8A',1)],[-18,40,(q,u,d)=>flower('#fff',d?1:.7)],[28,40,(q,u,d)=>flower('#FFD633',d?1:0)]]},
 {t:'つよく ふくより、やさしく ぽかぽか。みんな にこにこ。',a:()=>B.pick===0?'きたかぜも がんばったね。おしまい。':'たいようの かち、よそう どおり！ おしまい。',n:3,gim:'tab',end:1,w:['ぱっ','ぱっ ぱっ','ぱあっ！'],hit(i){play('chin',now(),.2);[0,3,7].forEach((n,j)=>play('mokkin',now()+j*.1,note(n+i*2),.3))},sky:'#BFE6F5',land:'#A9D37C',
  back(q){hillBack(-9,'#7FC08A');const c=['#FF7A6B','#FFB04D','#FFE15C','#6FCB7C','#5BB4EE','#A58BE0'];c.forEach((x,i)=>{if(q<=0)return;g.beginPath();g.arc(0,2,46-i*3,Math.PI,Math.PI*(1+q));g.strokeStyle=x;g.lineWidth=3.2;g.lineCap='butt';g.stroke()})},floor(){path('#EBD9A8')},
  pop:[[-26,8,()=>{g.beginPath();M(0,0);Ln(0,-30);line('#fff',.8);g.translate(0,-36+sin(V*2)*1.5);sun(mood('happy','laugh',.4),1,10)}],[27,8,()=>{g.beginPath();M(0,0);Ln(0,-26);line('#fff',.8);g.translate(0,-34+cos(V*2)*1.5);g.scale(.85,.85);wind(mood('happy','smile'),0)}],[0,28,()=>{g.translate(0,-abs(sin(V*3))*2);traveler({hat:1,coat:0,scarf:0,up:1,pose:mood('happy','laugh',.5)})}],
   ...[[-40,36,'#FF7A8A',.1],[-26,40,'#fff',.4],[26,40,'#FFD633',.4],[41,36,'#FF7A8A',.75],[-14,43,'#FFD633',.75],[13,43,'#fff',.1]].map(([x,y,c,k])=>[x,y,q=>flower(c,.4+.9*clamp((q-k)*4))])]}]},

{id:'usagi',title:['うさぎと','かめ'],col:'#A9D37C',dk:'#4E8A3A',
 cover(){sky('#D9EEB9');g.save();g.translate(-12,14);g.scale(.85,.85);hare({pose:mood('normal','laugh',.4)});g.restore();g.save();g.translate(12,15);tortoise({pose:mood('normal','smile')});g.restore()},
 pages:[
 choice('うさぎと かめが かけっこを します。どっちが かつかな？ さわって えらんでね。','#BFE6F5','#A9D37C',[
   {w:'うさぎ！',say:'うさぎを おうえんするんだね。',c:'#F7ECCB',snd(){play('slide',now(),500,1200,.3,.25)},draw(on){g.scale(1.1,1.1);hare({up:on,pose:on?mood('happy','laugh',.5):mood('normal','smile')})},icon(){g.translate(-2,30);hare({pose:mood('normal','smile')})}},
   {w:'かめ！',say:'かめを おうえんするんだね。',c:'#F5D3A0',snd(){play('toko',now(),.2,.4);play('toko',now()+.2,.3,.4)},draw(on){g.scale(1.15,1.15);tortoise({up:on,pose:on?mood('happy','laugh',.5):mood('normal','smile')})},icon(){g.scale(1.9,1.9);g.translate(-13,10);tortoise({pose:mood('normal','smile')})}}]),
 {t:'おかの うえまで かけっこ。よーい…',a:'どん！ うさぎは びゅーんと とびだしました。',n:2,gim:'tab',w:['よーい','どん！'],hit(i){if(i<2)play('squeak',now(),500,.25);else{play('don',now(),.8);play('slide',now()+.1,300,1200,.5,.25)}},sky:'#BFE6F5',land:'#A9D37C',
  back(){hillBack(-10,'#8CC98F');cloud(-22,-50,1);P(()=>{M(20,-11);Q(34,-40,50,-14);Ln(50,0);Ln(20,0)},'#6FB878')},floor(){path('#EBD9A8');for(let i=0;i<4;i++)box(-9,17+i*4.4,2,2.2,0,'#fff')},
  pop:[[36,5,()=>{g.beginPath();M(0,0);Ln(0,-22);line('#8A5A2B',1);poly([[0,-22],[11,-18.5],[0,-15]],'#D9302A')}],[-38,6,()=>tree(1.5)],
   [8,12,q=>{g.beginPath();M(0,0);Ln(0,-18);line('#8A5A2B',1.2);g.translate(0,-18);g.rotate(lerp(1.1,-.9,ease(q*2-1)));poly([[0,0],[13,-3],[13,5],[0,8]],'#FFD633')}],
   [-22,24,(q,u,d)=>{const z=q>.6?ease((q-.6)*2.5):0;g.translate(z*56,0);hare({walk:z>0?V*20:undefined,hop:z>0?abs(sin(V*12))*4:0,ear:z*.6,pose:z>0?mood('happy','laugh',.5):mood('normal','smile')})}],
   [-22,40,(q,u,d)=>{g.translate(clamp(q*2-1)*8,0);tortoise({walk:d?V*4:undefined,pose:mood('normal','smile')})}]]},
 {t:'うさぎは びゅーん。かめは のそ のそ。',a:'うさぎは もう ずっと さきです。',n:4,gim:'wheel',w:['びゅーん','のそ のそ','びゅびゅーん','のそ のそ のそ'],hit(i){if(i%2){play('slide',now(),500,1400,.35,.25);play('ka',now()+.1,.2);play('ka',now()+.22,.2)}else{play('toko',now(),.1,.4);play('toko',now()+.4,.2,.4)}},sky:'#BFE6F5',land:'#A9D37C',
  back(q){g.save();g.translate(-q*16,0);hillBack(-10,'#8CC98F');g.restore();cloud(20-q*12,-50,1.1);cloud(-30-q*8,-40,.8)},floor(q){path('#EBD9A8');for(let i=-3;i<8;i++)box(i*18-q*30,24,8,1.6,.8,'#F7ECCB')},
  pop:[[0,4,q=>{for(const x of[-34,6,46,86]){g.save();g.translate(x-q*46,0);tree(1.2);g.restore()}}],[0,18,(q,u)=>{g.translate(lerp(-26,34,ease(Math.min(1,Math.ceil(q*4-.01)/4*1.0)*1)*0+q),0);const r=u<.9;hare({walk:r?V*22:undefined,hop:r?abs(sin(V*13))*5:0,ear:r?.6:0,pose:r?mood('happy','laugh',.5):mood('normal','smile',.4,{look:[-1,0]})})}],
   [0,40,(q,u)=>{g.translate(lerp(-34,-16,q),0);tortoise({walk:u<.9?V*6:undefined,pose:mood('normal','smile')})}]]},
 {t:'「かめさんは まだまだ こないな。ちょっと ひとやすみ」',a:'うさぎは ぐう ぐう ねてしまいました。',n:3,gim:'flap',w:['ふわあ…','ごろん','ぐう ぐう'],hit(i){if(i===1)play('haa',now(),1);if(i===2){play('peta',now());play('boing',now(),180,.4,.2)}if(i===3){play('gu',now());play('pyu',now()+.75)}},sky:'#CFEBD8',land:'#A9D37C',
  back(){hillBack(-9,'#8CC98F');cloud(-26,-48,1)},floor(){path('#EBD9A8');ell(10,14,30,6);g.globalAlpha=.25;fill('#2F6F3E');g.globalAlpha=1},
  pop:[[24,7,()=>tree(3.1,'#4E9F6B',sin(V)*.02)],[2,24,(q,u,d)=>{if(q>.5)hare({lie:1,pose:d?mood('closed','sleep',.5+.5*sin(V*1.6)):mood('closed','smile')});else hare({up:u<1&&q>.05,pose:q>.1?mood('x','o',.9):mood('normal','smile')});if(d)for(let i=0;i<2;i++){const z=(V*.4+i*.5)%1;ell(16+z*7,-18-z*16,1+z*3,1+z*3);g.globalAlpha=(1-z)*.8;fill('#fff');g.globalAlpha=1}}],[-38,36,()=>bush(1.1)]]},
 {t:'そのあいだも、かめは やすまず のそ のそ のそ。しーっ。',a:'そうっと おいこしました。',n:5,gim:'tab',w:['のそ','のそ のそ','しーっ','のそ のそ のそ','そうっと…'],hit(i){play('toko',now(),.1,.26);play('toko',now()+.35,.2,.26);play('mokkin',now(),note(PENTA[4+i]),.18)},sky:'#CFEBD8',land:'#A9D37C',
  back(){hillBack(-9,'#8CC98F');cloud(18,-54,1)},floor(){path('#EBD9A8')},
  pop:[[14,6,()=>tree(3,'#4E9F6B')],[0,18,(q)=>{hare({lie:1,pose:mood('closed','sleep',.5+.5*sin(V*1.6),{})});const b=.5+.5*sin(V*1.6);ell(13,-9,1+b*3,1+b*3);g.globalAlpha=.8;fill('#CDEEFF');g.globalAlpha=1}],[0,40,(q,u,d)=>{g.translate(lerp(-40,34,q),0);tortoise({walk:u<.8?V*6:undefined,pose:d?mood('happy','smile'):mood('normal','flat',.3,{look:[0,-1]})})}]]},
 {t:'おかの うえが みえました。あと ちょっと！',a:()=>B.pick===0?'ゴール！ なんと かめの かち。びっくりだね！ おしまい。':'ゴール！ かめの かち。よそう どおりだね！ おしまい。',n:3,gim:'tab',end:1,w:['のそ のそ','のそ のそ のそ','ゴール！'],hit(i){if(i<3){play('toko',now(),.2,.35);play('toko',now()+.3,.3,.35);play('mokkin',now(),note(PENTA[6+i]),.25)}else{[0,3,7,12].forEach((n,j)=>play('mokkin',now()+j*.12,note(n),.4));play('don',now()+.48,.7);play('chin',now()+.5,.3)}},sky:'#BFE6F5',land:'#A9D37C',
  back(q,u,d){hillBack(-14,'#8CC98F',14);cloud(-28,-52,1);if(d)for(let i=0;i<9;i++){const x=-44+i*11;poly([[x,-60],[x+8,-60],[x+4,-52]],COL[1+i%4])}},floor(){path('#EBD9A8')},
  pop:[[18,12,()=>{for(const x of[-13,13])box(x-1,-34,2,34,0,'#D9302A');box(-16,-41,32,9,2,'#fff');for(let i=0;i<8;i++)box(-14.4+i*3.6,i%2?-40:-36.4,3.6,3.6,0,INK)}],[-38,6,()=>tree(1.4)],
   [0,32,(q,u,d)=>{g.translate(lerp(-34,18,q),d?-abs(sin(V*4))*3:0);g.scale(1.15,1.15);tortoise({walk:u<.8&&!d?V*6:undefined,up:d,medal:d,pose:d?mood('happy','laugh',.5):mood('normal','smile')})}],
   [0,42,(q,u,d)=>{if(!d)return;g.translate(lerp(-70,-24,out(u/.8)),0);hare({walk:u<.8?V*22:undefined,pose:u<.8?mood('wide','o',.7):mood('odd','o',.3)})}]]}]},

{id:'karasu',title:['からすと','みずさし'],col:'#F5C46B',dk:'#A8651F',
 cover(){sky('#FBE3AE');g.save();g.translate(15,21);g.scale(.72,.72);jar(.6,4,1);g.restore();g.save();g.translate(-14,19);g.scale(1.05,1.05);crow({pose:mood('normal','smile',.3,{look:[1,0]})});g.restore()},
 pages:[
 {t:'のどが からからの からす。「おみず ないかなあ」',a:'あっ！ みずさしを みつけました。',n:3,gim:'tab',w:['ぱた ぱた','ぱたぱた ぱた','あった！'],hit(i){for(let j=0;j<3;j++)play('page',now()+j*.16);play('mokkin',now(),note(PENTA[5+i]),.25);if(i===3)play('chin',now()+.5,.25)},sky:'#FFE3A8',land:'#E8CB8C',
  back(){g.save();g.translate(-22,-52);sun(mood('normal','smile'),1,9);g.restore();hillBack(-9,'#D9B36C')},floor(){ell(26,26,24,6);fill('#D9B878')},
  pop:[[-36,6,()=>tree(1.3,'#A9A85A')],[28,24,()=>{g.scale(.62,.62);jar(.3,0,0)}],[0,30,(q,u,d)=>{g.translate(lerp(-34,0,q),0);const f=u<.8;crow({fly:f||q<.02,y:f||q<.02?18+sin(V*5)*2:0,open:d?.4:0,pose:d?mood('wide','smile',.4,{look:[1,0]}):mood('normal','smile',.4,{look:[1,0]})})}]]},
 {t:'なかを のぞくと… おみずは そこの ほうに ちょっぴり。',a:'こつん。くちばしが とどきません。',n:3,gim:'flap',w:['ぱかっ','こつん','こつん こつん'],hit(i){if(i===1){play('page',now());play('pop',now()+.1,.4)}else{play('ka',now()+.18,.5);if(i===3)play('ka',now()+.42,.5);play('squeak',now()+.5,420,.18)}},sky:'#FFE3A8',land:'#E8CB8C',
  back(){hillBack(-9,'#D9B36C');cloud(-24,-50,1,'#FFF4D8')},floor(){ell(12,25,34,8);fill('#D9B878')},
  pop:[[14,24,q=>{g.scale(1.12,1.12);jar(.26,0,ease(q*3))}],[0,30,(q,u,d)=>{const p=q>.4&&u<.7?sin(clamp(u/.7)*Math.PI):0;g.translate(-19,-(q>.36?28:0));if(q>.36){box(-9,0,15,28,2,'#B79A72');box(-10,-1.5,17,3.4,1.6,'#CDB38C')}g.scale(1.05,1.05);crow({peck:p*.75,pose:d&&u>.6?mood('closed','flat'):mood('normal','smile',.4,{look:[1,.6]})})}]]},
 {t:'「そうだ！ いしを いれてみよう」',a:'おみずが だんだん あがって、うえまで きました！',n:6,gim:'tab',w:['ぽちゃん','ぽちゃん ぽちゃん','ぽちゃん','ぽちゃん ぽちゃん','もう ちょっと','うえまで きた！'],hit(i){play('pop',now()+.42,.45);play('puku',now()+.46,i/6);play('mokkin',now()+.44,note(PENTA[4+i]),.42);if(i===6)play('chin',now()+.8,.3)},sky:'#FFE3A8',land:'#E8CB8C',
  back(){hillBack(-9,'#D9B36C');cloud(24,-54,1,'#FFF4D8')},floor(q,u,d,n){ell(12,25,34,8);fill('#D9B878');for(let i=n;i<6;i++){ell(-42+i%3*8,34+(i/3|0)*6,3.6,2.8,i);fill(['#9AA5B5','#B9C2CE','#8793A6'][i%3])}},
  pop:[[14,24,(q,u,d,n)=>{g.scale(1.12,1.12);const k=clamp((u-.42)/.4),lv=n?lerp(.26+.12*(n-1),.26+.12*n,ease(k)):.26;jar(Math.min(.97,lv),u<.42?n-1:n,1);if(n&&u<.42){const z=u/.42;ell(0,-52+z*z*40,3.2,2.6);if(z<.45)fill('#9AA5B5')}if(n&&u>.42&&u<.9)for(let i=0;i<5;i++){const a=-Math.PI*(i+.5)/5,r=(u-.42)*30;ell(cos(a)*r*.5,-46+sin(a)*r+(u-.42)*(u-.42)*50,1,1.3);fill('#5BB4EE')}}],
   [0,30,(q,u,d,n)=>{g.translate(-19,-28);box(-9,0,15,28,2,'#B79A72');box(-10,-1.5,17,3.4,1.6,'#CDB38C');g.scale(1.05,1.05);crow({peck:n&&u<.3?sin(u/.3*Math.PI)*.35:0,stone:!d&&(u>1||!n),open:d?.4:0,pose:d?mood('happy','laugh'):mood('normal','smile',.4,{look:[1,.5]})})}]]},
 {t:'さあ、のめるかな？',a:'ごく ごく ごく。「ああ、おいしい！」',n:3,gim:'wheel',w:['ごく','ごく ごく','ごく ごく ごく'],hit(i){play('goku',now()+.1);if(i===3){play('goku',now()+.4);play('chin',now()+.8,.25)}},sky:'#FFE9B8',land:'#D9D08C',
  back(){hillBack(-9,'#BFC078');cloud(-26,-52,1,'#FFF4D8')},floor(){ell(12,25,34,8);fill('#CFC07A')},
  pop:[[14,24,(q)=>{g.scale(1.12,1.12);jar(.97-q*.3,6,1)}],[0,30,(q,u,d)=>{g.translate(-19,-28);box(-9,0,15,28,2,'#B79A72');box(-10,-1.5,17,3.4,1.6,'#CDB38C');g.scale(1.05,1.05);const p=q>.01&&u<.8?sin(clamp(u/.8)*Math.PI):0;crow({peck:p*.75,y:d&&u>.9?abs(sin(V*5))*3:0,open:d&&u>.9?.5:0,pose:d&&u>.8?mood('happy','laugh'):mood(p>.3?'closed':'normal','smile',.4,{look:[1,.5]})})}],[38,40,(q,u,d)=>flower('#FF7A8A',q)],[-40,40,q=>flower('#fff',clamp(q*2-1))]]},
 {t:'よく かんがえて、ひとつずつ ひとつずつ。からすさん、やったね！',a:'おしまい。',n:3,gim:'tab',end:1,w:['かあ','かあ かあ','かあ かあ かあ！'],hit(i){for(let j=0;j<i;j++){play('kero',now()+j*.2,note(-5),.4);play('squeak',now()+j*.2,520,.16)}[0,3,7].forEach((n,j)=>play('mokkin',now()+j*.1,note(n+i*2),.28))},sky:'#FFD0A0',land:'#B9C97C',
  back(q){g.save();g.translate(0,lerp(-40,-12,q));sun(mood('happy','smile'),1,15);g.restore();hillBack(-9,'#C9925C');cloud(-30,-56,1,'#FFE9D0');cloud(30,-48,.8,'#FFE9D0')},floor(){},
  pop:[[24,14,()=>{g.scale(.8,.8);jar(.6,6,1);}],[-36,8,()=>tree(1.5)],[0,28,(q,u)=>{const f=u<1.2;g.translate(-6+(f?sin(u*5)*22:0),0);g.scale(1.25,1.25);crow({fly:f,y:f?16+sin(u*8)*6:0,open:f?.5:0,pose:mood('happy','laugh')})}],
   ...[[-40,38,'#FF7A8A',.1],[-22,42,'#fff',.4],[18,42,'#FFD633',.75],[40,38,'#FF7A8A',.4]].map(([x,y,c,k])=>[x,y,q=>flower(c,.3+clamp((q-k)*4))])]}]}
];
