// ---- 畑の できごと（IMPROVE.md 13章）----
// 朝の 知らせに「兆し」が 出る。主人公が 畑に いれば、その日の ひと手間で 防げる。遺跡へ 行くと 防げない。
// ねらい：「自分で 戦って 早く 進む」か「畑を 守る」かを、遊ぶ 人が 兆しを 見て 選べる ように する。
// 被害は 一部だけ（シリーズの「負けても 失うのは 時間だけ」）。
// どれも 現実に 合わせた：
//  霜：覆い（不織布など）を 夜に かけると 軽い 霜から 守れる
//  アオムシ：モンシロチョウの 幼虫。オーストラリアの 南部・東部にも 多く、ラディッシュなど アブラナ科の 葉を 食べる。小さい うちに 手で とる
//  大雨：畑に 水が たまると 芋が 息が できず いたみやすい。水の 逃げ道（みぞ）を ほる
const SIGNS={
  frost:{i:'❄',t:()=>'あしたの 朝は 冷えこみそう（'+G.ftemp+'℃）。しもが おりるかも',a:'🧣 覆いを かける',
    done:'畑に 覆いを かけた。これで しもから 守れる。',ok:'覆いの おかげで、しもから 畑を 守れた'},
  cater:{i:'🦋',t:()=>'モンシロチョウが ラディッシュの まわりを 飛んでいる。葉の うらに アオムシが いるかも',a:'🐛 アオムシを とる',
    done:'葉の うらを 見て、小さな アオムシを 手で とった。',ok:'アオムシを とって おいたので、ラディッシュの 葉は ぶじ'},
  rain:{i:'☔',t:()=>'あしたは 大雨に なりそう。畑に 水が たまるかも',a:'⛏ 水の 逃げ道を ほる',
    done:'畑の まわりに みぞを ほった。水が 流れて いく。',ok:'みぞの おかげで、大雨でも 畑に 水が たまらなかった'},
};
const live=p=>p.crop&&!p.dead;
const plotsOf=f=>G.plots.slice(0,plotN()).filter(p=>live(p)&&!facOf(p).house&&f(p));
// その日に 起こりうる 兆し（作物と 天気から）
function signCands(){
  const out=[];
  if(G.ftemp<7&&plotsOf(p=>(p.crop==='potato'&&!p.frost)||(p.crop==='satsuma'&&!p.frost)||(p.crop==='peanut'&&!p.frost)||TENDER.includes(p.crop)).length)out.push('frost');
  if(G.temp>=12&&plotsOf(p=>p.crop==='radish'&&!facOf(p).net).length)out.push('cater');
  if(G.fc==='rain'&&plotsOf(p=>p.crop==='potato'||p.crop==='satsuma').length)out.push('rain');
  return out;
}
// 新しい 日の 兆しを 決める（endDay の 最後）。force：かならず 1つ 出す（はじめて さそわれた 朝）
function rollSign(force){
  G.sign=null;let c=signCands();
  if(force&&!c.length){ // 出せる ものが ないときは、天気の ほうを 合わせる（芋が ある ときは 大雨）
    if(plotsOf(p=>p.crop==='potato'||p.crop==='satsuma').length){G.fc='rain';G.ftemp=rollTemp(G.day+1,'rain');c=['rain'];}
  }
  if(!c.length)return;
  const k=force?c[0]:c.find(k=>rnd()<(k==='frost'?Math.min(1,(7-G.ftemp)/6):k==='cater'?.08:.3));
  if(k)G.sign={k,day:G.day,done:false};
}
const signToday=()=>G.sign&&G.sign.day===G.day?G.sign:null;
// 畑で できる ひと手間（主人公が 畑に いて、けがを していない とき）
function signAct(){
  const s=signToday();if(!s||s.done||busy()||night||G.hero.cond==='hurt')return;
  s.done=true;const S=SIGNS[s.k];sfx('dig');
  G.plots.forEach((p,i)=>{if(i<plotN()&&live(p))fx.bits(i,s.k==='frost'?'#f4f4f0':s.k==='cater'?'#a8e070':'#7a5a3a');});
  say(S.done);save();refresh();
}
// 夜：兆しの 結果（endDay の 中。G.day は もう 次の日）
function signNight(ev){
  const s=G.sign;if(!s||s.day!==G.day-1)return;const S=SIGNS[s.k];
  // 留守番（おじいちゃんたち。ウォンで たのむ）が いれば、主人公の かわりに 防いで くれる
  if(!s.done&&G.keeper===s.day){s.done=true;ev.unshift('留守番の おじいちゃんたちが 手を 打って くれた。'+S.ok);if(s.k==='frost')G.frostToday=false;return;}
  if(s.done){ev.unshift(S.ok);if(s.k==='frost')G.frostToday=false;return;}
  // 防げなかった（遺跡へ 行った・けが・しなかった）
  const away=G.hero.out?'遺跡へ 行って いる あいだに、':'';
  if(s.k==='frost'){G.frostToday=true;if(away)ev.push(away+'覆いを かけられなかった');}   // 霜の 中身は farm.js の いつもの 霜
  else if(s.k==='cater'){for(const p of plotsOf(p=>p.crop==='radish'&&!facOf(p).net)){p.q-=12;p.cater=G.day;}
    ev.push(away+'アオムシに ラディッシュの 葉を 食べられた（できばえが 下がった）');}
  else if(s.k==='rain'&&G.wx==='rain'){for(const p of plotsOf(p=>p.crop==='potato'||p.crop==='satsuma')){p.q-=8;p.m=100;}
    ev.push(away+'大雨で 畑に 水が たまった。芋が いたみやすい（できばえが 下がった）');}
}
// 絵：兆しが 出ている 日の 畑（チョウ・覆い・空の くもり は 天気の 絵に まかせる）
function drawSign(i,t){
  const s=signToday(),pl=PLOTS[i],p=G.plots[i];if(!s||i>=plotN())return;
  if(s.k==='cater'&&!s.done&&p.crop==='radish'){
    for(let k=0;k<2;k++){const x=Math.round(pl.x+pl.w*(.3+.4*k)+(G.reduce?0:Math.sin(t*2+k*3)*6)),y=Math.round(pl.y-6-(G.reduce?0:Math.abs(Math.sin(t*5+k))*4));
      const up=G.reduce||(t*8+k)%2<1;R(x-2,y,2,up?2:1,'#fbfbf4');R(x+1,y,2,up?2:1,'#fbfbf4');R(x,y,1,3,'#3a3a3a');R(x-2,y,1,1,'#3a3a3a');}}
  if(s.k==='frost'&&s.done&&live(p)){R(pl.x+1,pl.y+pl.h-14,pl.w-2,10,'rgba(248,248,240,.78)');for(let x=pl.x+3;x<pl.x+pl.w-2;x+=6)R(x,pl.y+pl.h-14,1,10,'rgba(210,210,200,.8)');}
  if(s.k==='rain'&&s.done){R(pl.x-2,pl.y+pl.h-1,pl.w+4,2,'#5a3e24');R(pl.x-2,pl.y+pl.h-1,pl.w+4,1,'#7ab0d8');}
}
