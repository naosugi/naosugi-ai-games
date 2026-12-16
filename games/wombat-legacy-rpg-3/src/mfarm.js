// ---- まかせ畑（2026-12-15 持ち主の 決定）----
// 裏で 村に 畑が できるたびに、その 村の ウォンバットが 世話を する 畑が 2つ ふえる（最大 6つ。自分の 畑と あわせて 12）。
// 植えられるのは、自分で できばえ S を とった 作物だけ（育て方を 伝えられる もの）。
// 主人公が するのは 植える・収穫（と 種とり）だけ。土づくり・水やり・草とり・虫とり・芽かき・支柱・授粉・ハウスの 窓・霜の 覆い・かれた 株の かたづけは 村の みんなが する。
// できばえは 日に よって ゆれる（世話の 上手さ・天気・ときどきの 手おくれ）。S に なるとは かぎらない
const MF_VIL={u1:{look:'war',n:'かわいた 丘の 村',s:'かわいた 丘'},u2:{look:'sin',n:'雪山の 村',s:'雪山'},u3:{look:'poi',n:'川ぞいの 村',s:'川ぞい'}};
const mfVils=()=>['u1','u2','u3'].filter(k=>G.villages&&G.villages[k]);
const mfN=()=>Math.min(6,mfVils().length*2);
function mfPlots(){G.mplots=G.mplots||[];while(G.mplots.length<6){const p=newPlot();p.mk=1;G.mplots.push(p);}G.mplots.forEach(p=>p.mk=1);return G.mplots;}
const mfOK=k=>!!(G.harv&&G.harv[k]&&G.harv[k].best==='S');
const mfWho=i=>{const v=mfVils()[Math.floor(i/2)];return v?MF_VIL[v].n+'の みんな':'村の みんな';};

function mfEnter(){if(MF||!mfN())return;MF={home:G.plots,homeN:G.plotN};G.plots=mfPlots();G.plotN=mfN();sel=-1;sfx('tap');layout();refresh();G.flags=G.flags||{};if(!G.flags.mfTip){G.flags.mfTip=1;say('植えれば、あとは ほかの 村の みんなが 世話を する。とりどきに 収穫しに 来よう。');}else{const k=mfPlots().slice(0,mfN()).filter(mfReady).length;say(k?'とりどきの 畑が '+k+'つ ある。':'まかせ畑。みんなが 世話を している。');}}
function mfExit(quiet){if(!MF)return;G.plots=MF.home;G.plotN=MF.homeN;MF=null;sel=-1;layout();if(!quiet){sfx('tap');refresh();say('自分の 畑に もどった。');}}

// 昼の あいだの 世話（夜の 育ちの 前に）。r() は「きょうは 手が まわった」。ときどき 手おくれに なる
function mfCare(list){const r=()=>rnd()<.88;
  for(const p of list){
    if(p.crop&&p.dead){if(!p.dz)G.compost=(G.compost||0)+1;finishPlot(p);p.mk=1;continue;} // かれた 株は かたづけて たい肥に
    if(p.weeds&&r())p.weeds=0;
    if(!p.crop&&!p.cover&&(p.fert||0)<1&&rnd()<.6)p.fert=1;else if(!p.crop&&p.fert===1&&rnd()<.15)p.fert=2; // あいている 畑には たい肥を まぜて おく（土づくり）
    if(!p.crop||p.dead)continue;
    if(p.m<50&&G.wx!=='rain'&&r())p.m=clamp(p.m+45,0,100);
    if(p.aphid&&r())p.aphid=false;
    const a=p.age,c=p.crop;
    if(c==='potato'){if(a>=2&&a<=4&&!p.thinned&&r())p.thinned=true;if(a>=5&&a<13&&!p.earthed&&r())p.earthed=true;}
    if((c==='tomato'||c==='cucumber')&&a>=1&&!p.staked&&r())p.staked=true;
    if(c==='tomato'&&p.shoots>0&&r())p.shoots=0;
    if(c==='strawberry'&&p.runners>0&&r())p.runners=0;
    if((c==='melon'||c==='pumpkin')&&p.flower&&p.poll==null&&r()){p.poll=a;p.flower=false;}
    if(CROPS[c].fam==='ウリ科'&&!p.negi&&a<4&&p.rr>0){p.negi=1;p.rr*=.4;}
    {const f=facOf(p);if(f.house){if(G.temp+6>=30&&!f.open)f.open=true;else if(G.temp+1<12&&f.open)f.open=false;}}
    p.frostSafe=rnd()<.85;
  }}
const mfReady=p=>p.crop&&!p.dead&&actions(p).some(a=>(a.k==='pick'||a.k==='dig'||a.k==='seedtake')&&a.hint);

// 夜：自分の 畑と いっしょに 育てる（同じ 天気・同じ 育ち方）。知らせは 朝に まとめて 短く
{const _ed=endDay;endDay=function(){mfExit(true);const n=mfN();if(!n)return _ed();
  const M=mfPlots().slice(0,n);mfCare(M);
  const home=G.plots,hn=G.plotN;PSW={home,homeN:hn};G.plots=home.concat(M);MEV.length=0;
  let ev;try{ev=_ed();}finally{G.plots=home;G.plotN=hn;PSW=null;}
  const add=[];
  M.forEach((p,i)=>{const nm=p.crop&&CROPS[p.crop].name;
    if(p.dead&&p.crop&&!p.mdead&&p.seedFrom==null){p.mdead=1;add.push('まかせ畑 '+(i+1)+'の '+nm+(p.frz?'が しもで かれた':p.cd?'が 寒さで かれた':p.done?'が 役目を おえた':'が かれた')+'。あした かたづけて くれる');}
    const rd=mfReady(p);if(rd&&!p.mrd)add.push('まかせ畑 '+(i+1)+'の '+nm+'が とりどき');p.mrd=rd?1:0;});
  save();return [...ev,...add];};}

// まかせ畑で できる こと：植える・収穫・種とり・抜く（ほかの 世話は 村の みんな）
{const _ac=actions;actions=function(p){const A=_ac(p);if(!p.mk)return A;
  const keep=['plant','pick','dig','seedkeep','seedtake','covwait'];
  const B=A.filter(a=>keep.includes(a.k)||(a.k==='pull'&&p.crop&&!p.dead));
  if(p.crop&&p.dead)B.push({k:'mfwait',n:'⏳ かたづけを 待つ',sub:true});
  return B;};}
{const _oa=onAct;onAct=function(i,k){if(k==='mfwait'){say(mfWho(i)+'が あしたまでに かたづけて くれる。');return;}return _oa(i,k);};}
// だれが 世話を しているかは 札（チップ）で
{const _ch=chips;chips=function(p){const c=_ch(p);if(!MF||!p.mk)return c;const i=G.plots.indexOf(p),v=mfVils()[Math.floor(i/2)];if(v)c.unshift(['🤝 '+MF_VIL[v].s+'の みんな','good']);return c;};}

// 植える：S の 作物だけ
{const _sm=seedMenu;seedMenu=function(i){if(!MF)return _sm(i);
  const s0=G.seeds;G.seeds=Object.fromEntries(Object.keys(s0||{}).filter(k=>s0[k]&&mfOK(k)).map(k=>[k,s0[k]]));
  try{_sm(i);}finally{G.seeds=s0;}
  const bgs=document.querySelectorAll('.modalbg'),bg=bgs[bgs.length-1];if(!bg)return;
  const h2=bg.querySelector('h2');if(h2)h2.textContent='まかせ畑 '+(i+1)+'に 植える';
  const lk=bg.querySelector('.lack');if(lk)lk.remove();
  const nS=Object.keys(CROPS).filter(mfOK).length;
  const note=document.createElement('p');note.className='mfnote';
  note.textContent=nS?'できばえ S を とった 作物だけ、育て方を 伝えて 任せられる。':'まだ できばえ S を とった 作物が ない。自分の 畑で S を とると、ここに 植えられる。';
  const top=h2&&h2.nextElementSibling;if(top)top.after(note);else if(h2)h2.after(note);};}

// 兆しの 印や 作業は 自分の 畑の もの。まかせ畑を 見ている あいだは 出さない
// 「〜番の 畑へ」→「まかせ畑 〜へ」
{const _gm=goingMsg;goingMsg=function(i,k){_gm(i,k);if(MF){const m=document.getElementById('fmsg');if(m)m.textContent=m.textContent.replace(/^\d+番の 畑/,'まかせ畑 '+(i+1));}};}
{const _ds=drawSign;drawSign=function(i,t){if(MF)return;return _ds(i,t);};}

// 画面：上の「まかせ畑」ボタンと、見ている あいだの 札
{const _rf=refresh;refresh=function(){_rf();mfUI();};}
function mfUI(){
  const st=document.getElementById('stage');if(!st)return;
  let tab=document.getElementById('mfTab');
  if(!tab){tab=document.createElement('button');tab.id='mfTab';st.appendChild(tab);tab.onclick=()=>{if(busy()||night)return;MF?mfExit():mfEnter();};
    const bar=document.createElement('div');bar.id='mfBar';st.appendChild(bar);}
  const bar=document.getElementById('mfBar'),n=mfN(),qb=document.getElementById('qbar');
  tab.style.display=n?'':'none';tab.disabled=busy()||!!night;
  tab.innerHTML=MF?'🌱 自分の 畑へ':'🤝 まかせ畑'+(G.plots&&mfPlots().slice(0,n).some(mfReady)?'<em>とりどき</em>':'');
  tab.classList.toggle('on',!!MF);
  bar.style.display=MF?'':'none';
  if(MF){bar.innerHTML='<b>まかせ畑</b>'+(mfVils().length>1?mfVils().length+'つの 村の':MF_VIL[mfVils()[0]].n+'の')+' みんなが 世話';
    const acts=document.getElementById('acts'),sb=acts&&acts.querySelector('button.go.wide');if(sb)sb.remove(); // 兆しの ボタン（自分の 畑の もの）
    const nm=document.getElementById('iName');if(nm&&sel>=0)nm.textContent=nm.textContent.replace(/^\d+番の 畑/,'まかせ畑 '+(sel+1));
    if(sel<0){const s2=document.getElementById('iStage');if(s2)s2.textContent='畑を タップ。植えるのと 収穫は 自分で する。';}}
  document.body.classList.toggle('mfv',!!MF);document.body.classList.toggle('mft',!!n);

}
// 村の 場面へ 行く・夜に なる ときは、自分の 畑に もどしておく
// 歩いて いる とちゅう（作業の 前）に 場所を かえると、作業が 自分の 畑に 入って しまうので 止める
document.getElementById('nav').addEventListener('click',e=>{if(!MF)return;if(busy()){e.stopPropagation();e.preventDefault();say('いまは 作業の とちゅう。終わってから。');return;}mfExit(true);mfUI();},true);
document.getElementById('bNight').addEventListener('click',()=>{if(MF&&!busy()&&!night&&!cutOpen&&!harvestQ.length){mfExit(true);refresh();}},true);

// まかせ畑の そばに 立つ 村の ウォンバット（村ごとに 1匹）
function mfCrew(){const vs=mfVils(),n=G.plotN;
  const X=[VLANES[1],VLANES[2],W-16]; // いちばん 下の 通路の、畑と 畑の すきまに 立つ（作物に かぶらない）
  const E=vs.map((v,j)=>{const x=X[j],y=H-2;
    return {y,draw:t=>{const s=wombatSprite(MF_VIL[v].look,'front',{});const b=Math.round(Math.sin(t/400+j*2)*1);ctx.drawImage(s,Math.round(x-s.width/2),Math.round(y-s.height+b));}};});
  // とりどきの 畑：上で かごの 印が ゆれる
  G.plots.slice(0,n).forEach((p,i)=>{if(!mfReady(p))return;const pl=PLOTS[i];E.push({y:pl.y+PH+40,draw:t=>{const bx=Math.round(pl.x+pl.w/2-6),by=Math.round(pl.y-12+Math.sin(t/260+i)*2);
    R(bx,by,13,10,'#fff8e0');R(bx+1,by+10,11,1,'#c8a060');R(bx+5,by+11,3,2,'#fff8e0');R(bx+3,by+4,7,4,'#a8783a');R(bx+3,by+4,7,1,'#c8985a');R(bx+4,by+2,1,2,'#7a5228');R(bx+8,by+2,1,2,'#7a5228');R(bx+4,by+2,5,1,'#7a5228');}});});
  return E;}

// 畑が ふえた ことを、絵の カードで 知らせる（畑に いる とき）
{const _qc=questCheck;questCheck=function(){const n=mfN();
  if(G&&n>(G.mfSeen||0)&&document.body.classList.contains('farm')&&!document.getElementById('story')&&!document.getElementById('title')&&!document.querySelector('.getc,.obb,.modalbg,.hvs')&&!cutOpen&&!harvestQ.length&&!qBusy&&G.intro){
    const first=!G.mfSeen,vs=mfVils(),who=(first?vs:vs.slice(Math.floor((G.mfSeen||0)/2))).map(v=>MF_VIL[v].n).join('・');G.mfSeen=n;save();qBusy=true;
    getCard({kind:'mfield',title:first?'まかせ畑が できた':'まかせ畑が ふえた',name:'まかせ畑 '+n+'つ',
      sub:(first?'ほかの 村の':who+'の')+' みんなが 世話を して くれる。\nできばえ S の 作物を、上の「まかせ畑」から 植えよう'}).finally(()=>{qBusy=false;refresh();});return;}
  return _qc();};}
