// ---- トップページと、スタッフロール（持ち主 2026-12-26） ----
// トップページは立ち絵。はじめは1年目の三人、3年目が開くと六人になる（持ち主 2026-12-26）
// 絵のねらい：六人が鍋をかこみ、焚き火が、後ろに「魔王」の影をうつす。影は、火と人が作った物で、本物ではない（この話の主題）。最後の夜を越えると、影が消えて、朝になる
const DEV=1,VER='v0.9',SHW=()=>pxA(150,110,g=>{ // 魔王の影：角・頭・肩・ひろげたマント
 g.fillStyle='#fff';const P=(...a)=>{g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.fill()};
 for(const d of[-1,1]){const X=v=>75+d*v;P([X(10),38],[X(16),30],[X(27),24],[X(33),12],[X(30),1],[X(41),12],[X(41),26],[X(33),37],[X(20),45]);P([X(0),56],[X(26),62],[X(48),70],[X(60),86],[X(72),110],[X(0),110])}
 P([58,40],[64,33],[75,30],[86,33],[92,40],[92,54],[86,64],[75,70],[64,64],[58,54])});
let SHC=null;
// 鍋と火。輪の画面（select.js）と同じ部品
function pot(g,cx,py,u,F_,T,fl){const A_=rArt(),s=1.3*u,pw=46*s,ph=38*s,hw=66*s*1.05;g.drawImage(A_.he,cx-hw/2,py+16*u-10*s,hw,20*s*1.05);if(fl){for(let i=0;i<16;i++){const a=(T*1.5+i*.37)%1,m=((i*7)%16/15-.5)*2,x=cx+m*30*s*(1-a*.35)+Math.sin(T*5+i)*2*u,h=(1-Math.abs(m)*.45)*(34*u)*Math.sqrt(F_),w=Math.max(2,Math.round(8*u*(1-a)*(F_>.8?1:.75)));g.globalAlpha=1-a*.75;g.fillStyle=['#ff6a20','#ffb030','#fff0a0'][i%3];g.fillRect(Math.round(x-w/2),Math.round(py+18*u-a*h),w,Math.round(w*1.3))}g.globalAlpha=1}g.drawImage(F_?A_.pot:A_.pot0,cx-pw/2,py+16*u-ph,pw,ph);if(F_)for(let i=0;i<3;i++){const a=(T*.35+i/3)%1;g.globalAlpha=(1-a)*.3;g.fillStyle='#fff';const w=(6+a*12)*u;g.fillRect(cx-w/2+Math.sin(T+i*2)*6*u,py+16*u-ph-a*38*u,w,w*.6)}g.globalAlpha=1}
// p=0 夜、1 朝。ax＝絵の中心（画面の幅に対して）
// 並びは、全員の顔が見える横一列。[だれ, 横の位置, 上げる量]。あとの人ほど手前
const PRT3=[['M',-1,.03],['T',1,.03],['S',0,0]],PRT6=[['P',-2.5,.0],['A',2.5,0],['M',-1.5,.05],['K',1.5,.05],['S',-.5,-.01],['T',.5,-.01]],PI_={};
// 立ち絵に、夜の色と、下からの火の明かりをのせる
const prt=(h,e,nt)=>{const id=HR[h].id,k=id+e+(nt?1:0);if(PI_[k])return PI_[k].c;const o=PI_[k]={},i=new Image;i.onload=()=>{o.c=pxA(i.width,i.height,g=>{g.drawImage(i,0,0);if(nt){g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(0,0,0,i.height);G.addColorStop(0,'rgba(24,8,60,.42)');G.addColorStop(.6,'rgba(60,14,50,.16)');G.addColorStop(1,'rgba(255,120,40,.30)');g.fillStyle=G;g.fillRect(0,0,i.width,i.height)}})};i.src=Y.api.img(id,e);return null};
function tScene(cv_,o){const g=cv_.getContext('2d'),im={};for(const k of['night','street'])im[k]=Object.assign(new Image,{src:BGS[k]});let T=0,lt=performance.now();
 const OR=[['P',-158,8,.98],['M',-108,-10,.92],['S',-58,14,1.04],['T',58,14,1.04],['K',108,-10,.92],['A',158,8,.98]];
 const fr=now=>{if(!cv_.isConnected)return;requestAnimationFrame(fr);const dt=Math.min(.05,(now-lt)/1000);lt=now;T+=dt;const W=cv_.clientWidth,H=cv_.clientHeight,q=Math.min(2,devicePixelRatio||1),p=o.p();if(!W)return;if(cv_.width!==Math.round(W*q)||cv_.height!==Math.round(H*q)){cv_.width=Math.round(W*q);cv_.height=Math.round(H*q)}g.setTransform(q,0,0,q,0,0);g.imageSmoothingEnabled=false;
  const u=Math.min(H/320,W/(o.w||600)),cx=W*(o.ax||.5),gy=H*.80,cover=(i,al)=>{if(!i.width||al<=0)return;const s=Math.max(W/i.width,H/i.height),w=i.width*s,h=i.height*s;g.globalAlpha=al;g.drawImage(i,(W-w)/2,(H-h)*.62,w,h);g.globalAlpha=1},fk=SOFT?0:Math.sin(T*9)*.5+Math.sin(T*23)*.3,nt=Math.max(0,1-p*1.7);
  g.fillStyle='#120a22';g.fillRect(0,0,W,H);cover(im.night,1);
  if(nt>0){ // 火の明かりと、影
   SHC=SHC||SHW();let G_=g.createRadialGradient(cx,gy,10*u,cx,gy,300*u);G_.addColorStop(0,`rgba(255,140,50,${(.62+fk*.06)*nt})`);G_.addColorStop(.55,`rgba(255,96,40,${.26*nt})`);G_.addColorStop(1,'rgba(255,80,30,0)');g.fillStyle=G_;g.fillRect(0,0,W,H);
   if(!SHC.dk){SHC.dk=pxA(150,110,k=>{k.drawImage(SHC,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#160824';k.fillRect(0,0,150,110)})}
   // 影は、いちど小さな絵に描いてから大きくする（重ねて塗ると、しまが出る）。火のゆれで、行ごとに少しずれる
   const y_=SHC.b||(SHC.b=pxA(170,110,()=>{})),b_=y_.getContext('2d');b_.clearRect(0,0,170,110);for(let j=0;j<110;j++)b_.drawImage(SHC.dk,0,j,150,1,10+Math.round(SOFT?0:Math.sin(T*2.1+j*.1)*(1-j/110)*1.7+fk*(1-j/110)),j,150,1);
   const k=(o.sk||2.45)*u*(1+(SOFT?0:Math.sin(T*1.1)*.015)),sx=cx+(o.sx||0)*u,w=170*k,h=110*k;g.globalAlpha=.78*nt;g.drawImage(y_,sx-w/2,o.top===undefined?gy+6*u-h:o.top*H,w,h);g.globalAlpha=1}
  if(p>0){const e=ez(Math.min(1,p*1.25));cover(im.street,e);const G_=g.createLinearGradient(0,0,0,H);G_.addColorStop(0,`rgba(255,170,120,${.55*Math.sin(Math.min(1,p*1.1)*Math.PI)})`);G_.addColorStop(1,`rgba(255,220,150,${.35*Math.sin(Math.min(1,p*1.1)*Math.PI)})`);g.fillStyle=G_;g.fillRect(0,0,W,H)}
  {const G_=g.createLinearGradient(0,H*.62,0,H);G_.addColorStop(0,'rgba(14,6,28,0)');G_.addColorStop(1,`rgba(14,6,28,${.62*nt+.12})`);g.fillStyle=G_;g.fillRect(0,0,W,H)}
  const F_=nt>0?1.35:1,fl=F_;const D=OR.map((r,i)=>({k:r[0],x:cx+r[1]*u,y:gy+(r[2]+16)*u,z:r[3]*u*.86,i}));D.push({pot:1,y:gy+10*u});D.sort((a,b)=>a.y-b.y);
  if(nt>0){g.globalCompositeOperation='lighter';const G_=g.createRadialGradient(cx,gy,4,cx,gy,150*u);G_.addColorStop(0,`rgba(255,160,70,${.42*nt})`);G_.addColorStop(1,'rgba(255,90,30,0)');g.fillStyle=G_;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  if(o.por){const six=o.por()>3,L=six?PRT6:PRT3,h=Math.min(H*(six?.48:.59),W*(six?.27:.36)),sp=Math.min(h*(six?.80:1.0),W*(six?.162:.30));L.forEach((q,i)=>{const[k,a,up]=q,e=nt<=0||(T+i*2.7)%16<1.8?'s':'n',m=prt(k,e,nt>0)||prt(k,'n',nt>0);if(!m)return;const w=h*m.width/m.height,en=SOFT?1:eo((T-.2-i*.08)/.45),x=cx+a*sp-w/2,y=H*(six?.855:.90)-h-up*h+(1-en)*h*.4+(SOFT?0:Math.sin(T*1.5+i*1.3)*1.6*u);g.globalAlpha=Math.max(0,Math.min(1,en));g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(m,x,y,w,h);g.globalAlpha=1;g.imageSmoothingEnabled=false});
   const G_=g.createLinearGradient(0,H*.66,0,H*.88);G_.addColorStop(0,'rgba(14,6,28,0)');G_.addColorStop(1,'rgba(14,6,28,.94)');g.fillStyle=G_;g.fillRect(0,H*.66,W,H*.35)}
  else for(const d of D){if(d.pot){pot(g,cx,gy-2*u,u,F_,T,fl);continue}const id=HR[d.k].b||HR[d.k].id,b=A.B[id];if(!IM[id]||!IM[id].n)continue;const wn=o.win&&o.win()||(T+d.i*2.1)%13<1.6&&b.ix.win,jq=(T+d.i*2.1)%13,[ps,n]=wn&&b.ix.cheer?joy(id,o.win&&o.win()?1:jq,o.win&&o.win()?9:1.6,T):['idle',(T*4.4+d.i*1.3|0)%b.ix.idle[1]],[sx,sy,sw,sh,ox,oy]=b.r[b.ix[ps][0]+n],dir=d.x>cx?-1:1,z=1.18*d.z;
   g.globalAlpha=.35;g.fillStyle='#0a0416';g.beginPath();g.ellipse(d.x,d.y,26*d.z,7*d.z,0,0,7);g.fill();g.globalAlpha=1;
   g.save();g.translate(d.x,d.y+3*d.z);g.scale(dir*z,z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const dr=(m,q2,al)=>{g.globalAlpha=al;g.drawImage(m,sx*q2,sy*q2,sw*q2,sh*q2,-92+ox/3,-110+oy/3,sw/3,sh/3)};dr(IM[id].n,1,1);if(nt>0)dr(IM[id].k,.5,.24*nt);g.restore();g.globalAlpha=1;g.imageSmoothingEnabled=false}
  if(nt>0&&!SOFT)for(let i=0;i<22;i++){const a=(T*(.12+i%5*.02)+i*.137)%1;g.globalAlpha=(1-a)*.8*nt;g.fillStyle=i%3?'#ffb050':'#ffe9a0';const s=Math.max(1,(i%3+1)*u);g.fillRect(Math.round(cx+Math.sin(i*7.3+T*.9)*(30+a*150)*u),Math.round(gy-a*250*u),s,s)}g.globalAlpha=1};requestAnimationFrame(fr)}
let LG0=1;
// 全画面（持ち主 2026-12-27）。iPhone の Safari は、動画のほかは全画面にできない（2026-12 に確認）ので、ホーム画面に追加するやり方を出す
const FSE=()=>document.fullscreenElement||document.webkitFullscreenElement,FSI=/iPhone|iPod/.test(navigator.userAgent),FSA=!!(navigator.standalone||matchMedia('(display-mode:standalone)').matches),FSO=!FSA&&(FSI||!!(document.fullscreenEnabled||document.webkitFullscreenEnabled));
const FSH=`<h3 class="hw2">iPhone で、画面いっぱいに遊ぶ</h3><p>1. Safari の<b>共有ボタン</b>（四角から上向きの矢印）を押す。</p><p>2. <b>「ホーム画面に追加」</b>を選ぶ。</p><p>3. ホーム画面にできた絵から開く。</p><p>※ ここまでの記録は、引きつがれない。はじめる前に追加するのが、おすすめ。</p>`;
// はじめから全画面（持ち主 2026-12-31「デフォルト全画面にして欲しい」）。ブラウザの決まりで、指でふれた時にしか切りかえられないので、最初の1回のタップで入る。自分でやめた人は、次からも入らない（nt12_fs）
if(FSO&&!FSI)document.addEventListener('click',function f(e){if(e.target.closest&&e.target.closest('a,#hf,[data-a="fs"]'))return;document.removeEventListener('click',f,true);if(jp('nt12_fs',1)!==2&&!FSE())fscr()},true);
async function fscr(){if(FSI)return modal(FSH);wr('nt12_fs',FSE()?2:1);try{if(FSE())return void await(document.exitFullscreen||document.webkitExitFullscreen).call(document);const e=document.documentElement;await(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
const HOWT=`<h3 class="hw2">あそびかた</h3><p>・一人を選んで、四月から次の三月まで、一年を生きる。</p><p>・毎月、する事を<b>一つ</b>選ぶ。目標にとどくかは、選び方しだい。</p><p>・会話で選んだ事は、<b>ほかの人の年</b>にも届く。遊び直すと、町が変わる。</p><p>・戦いは、自動で進む。技と、大技の直前に押す「見切り」が、流れを変える。</p><p>・前の年を、だれか一人分 遊ぶと、次の年が開く。</p><p>・記録は、自動で残る。</p>`;
function home(){Y.api.stop();Y.api.swOn=0;swArt(0);setHero(HR.S);bgm('title');const ck=jp(CK,null),c=ck&&HR[ck.hero]&&ck.id?ck:null,y_=jp('nt12_y1_save',null),y1=y_&&y_.v===2?y_:null,r=recs(),any=Object.keys(r).length,cl=jp('nt12_clear',0),B=[];
 if(c)B.push(['hc',`つづきから<small>${HR[c.hero].n}　${yr(c.id)}年目 ${ML2(Math.min(15,c.m))}月</small>`]);if(y1)B.push(['hs',`つづきから<small>ステゴ　1年目 ${ML2(y1.m+4)}月</small>`]);B.push(['hn',any||c||y1?'年と人を選ぶ':'はじめる']);
 const S=[...(any?[['ht','年表']]:[]),['hw','あそびかた']];
 show2(`<div class="hm"><canvas></canvas><div class="hu"><div class="l">${/\/games\//.test(location.pathname)?'<a href="../../samples/">← ゲーム一覧</a>':''}${cl?'<button id="hr">スタッフロール</button>':''}</div><div><button id="hs2">設定</button>${FSO?'<button id="hf">全画面</button>':''}</div></div><div class="hl ${LG0?'in':''}"><img src="${LOGO}" alt="すべては魔王のために"></div><div class="htx ${LG0?'in':''}"><p>${cl?'本日、魔物の予定なし。鍋、あります。':'きみの一年が、だれかの一年を変える。'}</p></div><div class="hmn">${B.map((b,i)=>`<button id="${b[0]}" class="${i?'':'y'}">${b[1]}</button>`).join('')}${S.map(b=>`<button class="s" id="${b[0]}">${b[1]}</button>`).join('')}</div><small class="hv">${VER}</small></div>`);
 tScene($$('.hm canvas'),{ax:.5,sk:4.3,top:-.03,p:()=>cl?1:0,por:()=>ok('K3',r)?6:3});if(LG0&&!SOFT)setTimeout(()=>{const h=$$('.hm');if(h){h.classList.add('sk');snd('cut')}},330);LG0=0;
 const on=(id,f)=>{const b=$$('#'+id);if(b)b.onclick=()=>{ac();f()}};
 on('hs2',()=>{snd('ok');menu('set',1)});on('hc',()=>{snd('ready');st=c;run()});on('hs',()=>{snd('ready');Y.api.resume(y1)});on('hn',()=>{snd('ready');bgm('title');any||c||y1?years():ring(1)});on('ht',()=>{snd('ok');chron(Math.max(1,...Object.keys(r).map(yr)),{back:()=>{}})});on('hf',()=>{snd('ok');fscr()});on('hw',()=>{snd('ok');modal(HOWT)});on('hr',()=>{snd('ready');roll().then(home)})}
// スタッフロール：同じ広場が、夜から朝へ変わる。遊んだ人が選んだ事も、名前といっしょに流れる
function roll(sh){return new Promise(ok=>{/* sh＝静かな終わり。夜のまま。裂け目のむこうの人は出さない */const r=recs(),mine='STMKPA'.split('').map(h=>[h,[...new Set(Object.keys(r).filter(k=>k[0]===h).sort((a,b)=>yr(a)-yr(b)).flatMap(k=>deeds(k,r[k])))].filter(t=>t!=='言えた').slice(0,5)]);
 const H=t=>`<h4>${t}</h4>`,N=(...a)=>a.map(t=>`<p>${t}</p>`).join(''),face=h=>`<img src="${Y.api.img(HR[h].id,'s')}" alt="">`;
 bgm('ending');show2(`<div class="hm sr_"><canvas></canvas><div class="rl"><div class="ri"><img class="lo" src="${LOGO}" alt="すべては魔王のために">
 ${H('六人')}${mine.map(([h,d])=>`<div class="rf">${face(h)}<div><b>${HR[h].n}</b>${sh?'':d.map(t=>`<span>${t}</span>`).join('')}</div></div>`).join('')}
 ${H('支えた人')}${N('アンキロ','ディプロ','オビラ','ギガノ')}${sh?'':H('町の人')+N('マイア','アロ','イクチ','ケントロ','ブラキ','スピノ','デイノ','歌うたい','八百屋','くぎの人','四〇七番','そして、町のみんな')+H('裂け目のむこうから')+N('魔王','本当の魔王')}
 ${H('企画・監修・テストプレイ')}${N('naosugi')}${H('物語・プログラム')}${N('Claude（Anthropic）')}${H('ドット絵・音楽・効果音')}${N('Claude（Anthropic）')}${H('立ち絵の下絵')}${N('画像生成AI')}${H('もとになったゲーム')}${N('名を持つ十二の兵')}
 ${sh?'':H('そして')+N('ここまで遊んでくれた、あなた')}</div></div><div class="re">${sh?'<p>4年目　おわり</p><small>町に、静かな夜が来た。</small>':'<p>おわり</p><small>遊んでくれて、ありがとうございました。</small>'}<button id="yag">つぎへ</button></div><button class="rs_">とばす</button><small class="rh_">押している間、はやく流れる</small></div>`);
 const box=$$('.hm'),ri=$$('.ri'),rl=$$('.rl');let y=0,t=0,done=0,fast=0,lt=performance.now();const len=()=>ri.offsetHeight+rl.offsetHeight*.25,fin=()=>{if(done)return;done=1;box.classList.add('end')};
 tScene(box.querySelector('canvas'),{w:660,ax:innerWidth>innerHeight?.31:.5,p:()=>sh?0:done?1:Math.min(1,y/len()*1.05),win:()=>done&&!sh});
 const f=now=>{if(!box.isConnected)return;const dt=Math.min(.05,(now-lt)/1000);lt=now;if(!done){y+=dt*rl.offsetHeight*(fast?.62:.105);ri.style.transform=`translateY(${rl.offsetHeight*.72-y}px)`;if(y>=len()+rl.offsetHeight*.5)fin()}requestAnimationFrame(f)};requestAnimationFrame(f);
 box.addEventListener('pointerdown',v=>{if(!v.target.closest('button'))fast=1});for(const k of['pointerup','pointercancel','pointerleave'])box.addEventListener(k,()=>fast=0);$$('.rs_').onclick=()=>{snd('ok');fin()};$$('#yag').onclick=()=>{snd('ok');ok()}})}
