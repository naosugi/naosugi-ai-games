// ===== 試合の形 =====
// one:1対1  streak:1台で3連勝  ko:3対3の勝ち抜き（勝った車が残る）  all:団体戦（1人ずつ戦い、全員が勝つ）
const RULES={one:{n:'1対1',d:'1回勝負'},streak:{n:'3連戦',d:'1台で、続けて3台に勝つ'},ko:{n:'勝ち抜き戦',d:'3対3。勝った車が残って、次の相手と戦う'},all:{n:'団体戦',d:'3人が1人ずつ戦い、全員が勝つ'}};
const SEAT=['先鋒','中堅','大将'];
let M={};
// o: rule, me[], foe[], stage(または試合ごとの配列), two, lv, final, done(勝ったか, 引き分けか)→{t,btn:[[文字,処理,大事か]],pay}, quit
function match(o){const k=o.from||0;M={...o,i:k,j:k,log:[],me:o.me.map(x=>({...x,h:null})),foe:o.foe.map(x=>({...x,h:o.hand?x.car.map(()=>.75):null}))};bout()}
function bout(){const m=M,team=m.rule!=='one',pip=(l,k,own)=>!team||l.length<2?'':l.map((x,n)=>n<k?(m.rule==='all'&&own?'◎':'×'):n===k?'●':'○').join(' ');
 start({me:m.me[m.i],foe:m.foe[m.j],stage:Array.isArray(m.stage)?m.stage[m.j]:m.stage,two:m.two,lv:m.lv&&!m.me[m.i].who,final:m.final,pip:[pip(m.me,m.i,1),pip(m.foe,m.j)]})}
// 続けて戦う車は、傷の6割が直る。5割だと、見本の車では3連戦にまず勝てなかった
const wear=c=>c.parts.map(p=>{const r=p.alive&&!p.loose?p.hp/p.max:0;return r+(1-r)*.6});
function result(){const m=M,w=B.over.w,[a,b]=B.cars,me=m.me[m.i],foe=m.foe[m.j],R=Math.round;m.log.push(w);if(w===0&&S.rec)S.rec.k+=b.parts.filter(p=>!p.alive).length;
 let end=null; // true:勝ち false:負け null:続く
 if(m.rule==='one')end=w===0;
 if(m.rule==='streak'){if(w!==0)end=false;else{me.h=wear(a);if(++m.j>=m.foe.length)end=true}}
 if(m.rule==='all'){if(w!==0)end=false;else{m.i++;if(++m.j>=m.foe.length)end=true}}
 if(m.rule==='ko'){if(w===0)me.h=wear(a);if(w===1)foe.h=wear(b);if(w!==0)m.i++;if(w!==1)m.j++;const A=m.i>=m.me.length,F=m.j>=m.foe.length;if(A||F)end=F&&!A}
 const draw2=end===false&&m.rule==='ko'&&m.j>=m.foe.length||end===false&&m.rule==='one'&&w<0,why=B.over.why==='time'?'時間切れ。運転席の残りで判定':B.over.why==='fall'?'机から落ちた':w<0?'同時に壊れた':(w===0?foe.n:me.n||'自分')+'の運転席が壊れた';
 let h,col,sub='';
 if(end===null){h=m.two?`${w<0?'引き分け':(w===0?me.n:foe.n)+'の勝ち！'}`:w===0?`${m.rule==='all'?SEAT[m.i-1]+'戦、':''}勝ち！`:w<0?'引き分け':'負けた…';sub=m.rule==='streak'?`あと${m.foe.length-m.j}台。こわれた所は、半分くらい直ります`:m.rule==='all'?`次は${SEAT[m.i]}の${m.me[m.i].n}。`:`残り　${m.me.length-m.i}台　対　${m.foe.length-m.j}台`}
 else h=m.two?(draw2?'引き分け':`${end?'1P':'2P'}の勝ち！`):end?(m.rule==='one'?'勝ち！':m.rule==='streak'?'3連勝！':m.rule==='all'?'全員勝利！':'チームの勝ち！'):draw2?'引き分け':'負け…';
 col=w===0?'var(--red)':w<0?INK:'var(--blue)';if(end!==null&&!m.two)col=end?'var(--red)':'var(--blue)';
 if(w===0||m.two)SE.win();else SE.lose();bgm('');
 let tip='';if(!m.two&&end===false){if(b.dealt.shot>b.dealt.ram)tip='弾や爆発の傷が多めでした。バリアや反射板が役立ちます';else if(B.over.why==='fall')tip='押し合いで負けました。重い車や、もり・パンチが役立ちます';else if(a.first)tip=(a.first==='C'?'':`最初に壊れたのは${PARTS[a.first].n}。`)+(b.dealt.ram>a.dealt.ram?'激突で負けています。前をドリルにする、バネで衝撃を減らす、などが効きます':'もう少しです。運転席のまわりを固めてみては')}
 const D=end===null?{}:m.done(end,draw2)||{},pay=D.pay||0,bt=end===null?[['次の試合へ ▶',()=>bout(),1]]:D.btn;save();
 const c=$('res').firstChild;c.innerHTML=`<h2 style="color:${col}">${h}</h2><div>${why}${sub?'<br><b>'+sub+'</b>':''}</div><div class="cmp"><span>${me.n||'自分'}</span><span></span><span>${foe.n}</span><b>${R(a.dealt.ram)}</b><span>激突の傷</span><b>${R(b.dealt.ram)}</b><b>${R(a.dealt.shot)}</b><span>弾・爆発の傷</span><b>${R(b.dealt.shot)}</b><b>${R(a.core.hp)}</b><span>運転席の残り</span><b>${R(b.core.hp)}</b></div>${tip?`<div>${tip}</div>`:''}${D.t?`<div>${D.t}</div>`:''}${pay?`<div class="sec">＋${pay}コイン${D.first?'（初勝利）':''}　合計${S.coins}</div>`:''}<div class="row"></div>`;
 for(const[t,f,k]of bt){const e=document.createElement('button');e.textContent=t;if(k)e.className='main';e.onclick=()=>{SE.tap();stop();f()};c.lastChild.append(e)}
 // 切り札の連打の勢いで、読む前に次へ進まないように、少しの間だけ押せなくする
 c.lastChild.style.pointerEvents='none';setTimeout(()=>c.lastChild.style.pointerEvents='',450);if(pay)SE.coin();$('res').classList.add('show')}
const payOf=(win,draw,first)=>{let p=win?first?200:80:draw?50:40;if(S.car.some(x=>x.t==='N'))p=Math.round(p*1.5);S.coins+=p;return p};
