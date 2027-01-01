const $=i=>document.getElementById(i),TAU=Math.PI*2,INK='#20262b';
const KEY='butsukari-1',COST=100,FREE=['C','B','T'],IDS=Object.keys(STAT).filter(t=>t!=='C'),POOL=IDS.filter(t=>!FREE.includes(t));
const clone=l=>l.map(p=>({t:p.t,v:p.v||0,j:p.j,c:p.c,r:p.r})),starters=()=>[0,1,2].map(()=>({car:clone(SAMPLES[0].car),sp:'boost'}));
const newStory=()=>({kind:'story',slots:starters(),cur:0,coins:300,got:{D:2,W:1,G:1},dry:0,won:[],ch:0,i:0,fl:{},plan:{},lose:0,rec:{b:0,w:0,p:0,k:0},time:0});
// A=ゲーム全体、S=いま使っている記録（ストーリーのセーブ・フリー・ガチャ勝ち抜き・その場でガチャのどれか）
let A={snd:true,bgm:true,fx:true,st:[null,null,null],cs:-1,free:{kind:'free',slots:starters(),cur:0,got:{}},draft:null,fg:null,pals:[],nm:'',best:0,clear:false,fr:{rule:'one',who:'cpu',stage:'desk',me:['f0','f1','f2'],foe:['c0','c1','c2']}};
// QRを読むと、ゲームが別のタブで開く。前から開いていたタブが、古い記録で上書きしないように、
// ほかのタブが書きかえていたら、書かずに読み直す
let raw0=null,gone=false;const moved=()=>{try{return raw0!==null&&localStorage.getItem(KEY)!==raw0}catch(e){return false}};
const store=()=>{if(gone)return;if(moved()){gone=true;location.reload();return}try{const t=JSON.stringify(A);localStorage.setItem(KEY,t);raw0=t}catch(e){}};
try{raw0=localStorage.getItem(KEY);const o=JSON.parse(raw0||localStorage.getItem('gashaan-3'));if(o&&o.st)A={...A,...o,fr:{...A.fr,...o.fr}};
 else{const v=JSON.parse(localStorage.getItem('gashaan-2'));if(v&&v.slots){ // ストーリーが無かった版から、車・部品・コインをセーブ1へ引きつぐ
  A.st[0]={...newStory(),slots:v.slots.map(x=>({car:clone(x.car),sp:x.sp})),cur:v.cur||0,coins:v.coins,got:v.got,won:v.won||[]};A.cs=0;A.snd=v.snd!==false;A.fx=v.fx!==false}}}catch(e){}
let S=A.free;
function use(p){S=p;S.car=S.slots[S.cur].car;S.sp=S.slots[S.cur].sp;undo=[];sel={t:'B'}}
const save=()=>{S.slots[S.cur]={car:S.car,sp:S.sp};store()};
// 同じ部品は3個まで使える。4〜6個目は強化（耐久+10%ずつ）、7個目からはコインに戻る
// フリーでは、ストーリーを始めていない人でも、最初の車（ドリル2つなど）は作れるようにする
const BASE={D:2,W:1,G:1};
const got=t=>S.kind==='free'?(A.clear?3:Math.max(BASE[t]||0,...A.st.filter(Boolean).map(s=>s.got[t]||0))):S.got[t]||0;
const have=t=>FREE.includes(t)?99:Math.min(3,got(t)),lvl=t=>S.kind!=='story'||FREE.includes(t)?0:Math.max(0,Math.min(3,got(t)-3)),used=(l,id)=>l.filter(p=>pid(p)===id).length;
const short=t=>STAT[t].s||STAT[t].n;
const lack=l=>[...new Set(l.map(pid))].filter(t=>used(l,t)>have(t)).map(t=>`${short(t)}×${used(l,t)-have(t)}`);
const sound=x=>connect(x.car).ps.every(p=>p.on)&&sumOf(x.car,'w')<=MAXW+.001&&sumOf(x.car,'p')<=MAXP; // 組み立てとして正しいか
const ready=x=>sound(x)&&!lack(x.car).length;
