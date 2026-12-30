// 迷いの測定：その目当てにとって一番良い手を、毎月さがしながら1年遊ぶ。同じボタンばかりになっていないかを数える
const R=require('./rule.js');const X0=R.X0;
const winp=(s,f)=>1/(1+Math.exp(-R.edge(s,f)/3));
const clone=s=>JSON.parse(JSON.stringify(s));const K=['job','train','pot','only'];
const opts=s=>K.filter(k=>{const o=R.prev(s,k);return o&&!o.no});
function endMonth(s){if(s.m===9||1){}const e=R.nextEv(s);if(e)R.runEv(s,e,global.AIDS===0&&e.k==='lend'?0:Math.random()<.7||global.AIDS&&e.k==='lend');R.turn(s)}
function month(s,k){const o=R.prev(s,k);const w=o.f?Math.random()<winp(s,o.f):1;if(k==='only'&&s.m===2)s.fl.shop=1;R.act(s,k,w,{warn:s.ev.includes('song'),keep:+(process.env.KEEP||0)});if(global.AIDS){const q={job2:'rain',job5:'ter',job9:'snow'}[k+s.m];if(q&&(q!=='ter'||w))R.aid(s,q)}endMonth(s)}
function raid(s){s.fl.raid=Math.random()<winp(s,'raid')?1:0;if(s.fl.raid){s.gold+=150;s.mood=Math.min(4,s.mood+1)}else{s.fl.hurt=1;s.gold=Math.max(0,s.gold-80)}R.turn(s)}
function shop(s,g){if(s.fl.stg&&s.m<2)return; // 施設は、かんたんな決まりで使う
 if(s.hp<35&&s.gold>120)R.fac(s,'inn');if((g==='力'||g==='ぜんぶ')&&s.m<8){if(s.gold>R.price(s,'w')+40)R.fac(s,s.eq.w<=s.eq.ar?'w':'ar');if(s.mood<2&&s.gold>80)R.fac(s,'bar')}}
const GO={'借金':s=>(s.gold>=R.due(s)?60:0)+Math.min(1100,s.gold)/32,'力':s=>(s.fl.raid?50:0)+R.pw(s)*2,'縁と手がかり':s=>R.tied(s)*2.5+s.note.length*8+(s.fl.said?25:0),'ぜんぶ':s=>(s.gold>=R.due(s)?35:0)+Math.min(1100,s.gold)/60+(s.fl.raid?35:0)+(s.fl.said?20:0)+s.note.length*4+R.tied(s)};
function play(s,pol,g){while(s.m<11){if(s.m===7){raid(s);continue}if(R.payInt(s,1)==='over'){s.m=11;s.gold=0;s.fl.raid=s.fl.raid||0;break}shop(s,g);const o=opts(s);if(!o.length){endMonth(s);continue}month(s,pol(s,o))}return s}
const rnd=(s,o)=>o[Math.random()*o.length|0];
if(require.main===module){if(process.argv[3])for(const g in GO)if(g!==process.argv[3])delete GO[g];const N=+process.argv[2]||40,M=70;for(const g in GO){const c={job:0,train:0,pot:0,only:0},by=[...Array(12)].map(()=>({}));let A={paid:0,raid:0,said:0,note:0,gold:0,pw:0},same=0,ev=new Set();for(let i=0;i<N;i++){const s=R.mkS(['b','a','t'][i%3]);if(process.env.STG)s.fl.stg=1;play(s,(s,o)=>{let b,bv=-1e9;for(const k of o){let v=0;for(let j=0;j<M;j++){const q=clone(s);month(q,k);v+=GO[g](play(q,rnd,g))}if(v>bv){bv=v;b=k}}c[b]++;by[s.m][b]=(by[s.m][b]||0)+1;return b},g);A.paid+=s.gold>=R.due(s);A.raid+=s.fl.raid;A.said+=!!s.fl.said;A.note+=s.note.length;A.gold+=s.gold;A.pw+=R.pw(s)}
 const t=Object.values(c).reduce((a,b)=>a+b),J={job:'仕',train:'稽',pot:'鍋',only:'限'};console.log(g.padEnd(6,'　'),Object.entries(c).map(([k,v])=>J[k]+Math.round(v/t*100)+'%').join(' '),'| 返せた'+Math.round(A.paid/N*100)+'% 襲撃に勝つ'+Math.round(A.raid/N*100)+'% 言えた'+Math.round(A.said/N*100)+'% 手帳'+(A.note/N).toFixed(1)+' 金'+Math.round(A.gold/N)+' 力'+(A.pw/N).toFixed(0));console.log('   ',by.map((o,m)=>m===7||m===11?'':R.ML[m]+'月:'+Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>J[k]+Math.round(v/N*100)).join('')).filter(Boolean).join(' '))}
 let A={p:0,r:0,s:0};for(let i=0;i<4000;i++){const s=play(R.mkS(),rnd,'');A.p+=s.gold>=R.due(s);A.r+=s.fl.raid;A.s+=!!s.fl.said}console.log('でたらめ　返せた'+(A.p/40).toFixed(0)+'% 襲撃'+(A.r/40).toFixed(0)+'% 言えた'+(A.s/40).toFixed(0)+'%')}
