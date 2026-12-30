// 「居るはずの人」の抜けを見つける：node cast-check.js（全部）／ node cast-check.js M2。× が1つでもあれば、仕上がりではない
// 2026-12-27 持ち主「モサの二年目の冒頭でステゴのセリフがない。三人が何のことか分からない」から作った。
// なぜ起きたか：元の場面はステゴの年に書いた。主人公は地の文と心の声で「居る」と分かるので、口に出すせりふがなくても読めた。その「口に出す言葉」だけをモサの年へ写したら、だまって立つ人になった。
// 同じ言葉がそろっているか（same.py）だけを見ていたので、どの年にも無い物は、見つからなかった。だから、ここでは「有るはずの物が、有るか」を見る
//  ①いっしょに戦う人（主人公もふくむ）は、戦いの前か後の場面で、1回は口をひらく
//  ②その年に初めて話す人は、だれなのかを、同じ場面の地の文か心の声で言う（「私はギガノ」のように自分で名乗るのもよい）
//  ③「三人」「六人」と書く時は、それがだれか、先に分かっている
//  ⑤「三人とも」「六人で」と書いた場面では、その全員が、1回は口をひらく（主人公も。だまっている主人公の場面を、ほかの人の年へ写すと、だまって立つ人になる）。名前を呼ばれた人も、同じ
//  ④前の場面に居なかった人が話しだす時は、来た事・居る事が、先に書いてある
// わけがあって当てはまらない所は、下の OK に、わけと並べて書く
const fs=require('fs'),S=JSON.parse(fs.readFileSync(__dirname+'/scenes.json')),only=process.argv[2];
const Y=new Function(fs.readFileSync(__dirname+'/years.js','utf8').split('if(typeof module')[0]+';return{BT,T12,T3}')(),NM={toma:'ステゴ',mio:'トリケラ',rin:'モサ',teB:'テラノ',aoi:'パラサ',shion:'プテラ',gald:'アンキロ'};
const OK=[ // [年, 月, 番号, 文の一部, わけ]
 ['T1',4,'①','だまったまま：ステゴ','だまっている事を、わざと書いてある（「剣の人は、笑わなかった。何も言わずに、自分の剣のほうを見てくれた」）'],
 ['M1',4,'①','だまったまま：ステゴ','だまっている事を、わざと書いてある（「剣の人は、気づいて、だまっている」）'],
 ['T1',4,'⑤','だまったまま：ステゴ','同じ'],['M1',4,'⑤','だまったまま','同じ。トリケラは「弓の人」として、前の場面で話している'],
 ['T1',11,'⑤','ほかの人にも聞いた','三人は、町の人'],['S1',7,'⑤','ステゴ','飴を、だまって受け取る場面。「いただきます」は2年目の5月まで言わない'],
 ['S2',8,'⑤','おい、ステゴ！','答えられない場面。心の声で答えている'],['S2',3,'⑤','平たい石に','去年の思い出の文'],
 ['K3',7,'④','プテラ「協会の者です','地の文の「書類を持った協会の男」が、プテラ'],['A3',7,'④','プテラ「協会の者です','地の文の「書類を持った、協会の人」が、プテラ'],
 ['K3',7,'②','：プテラ','まだ名前を知らない。地の文の「書類を持った協会の男」で、だれか分かる'],['A3',7,'②','：プテラ','同じ'],
 ['P3',7,'②','：テラノ','まだ名前を知らない。地の文の「大きな剣の、小さな剣士」で、だれか分かる'],['A3',7,'②','：テラノ','地の文の「饅頭の時の、背の低い剣士」で、だれか分かる'],
];
// いつもその場所に居る人は、来た事を書かなくてよい
const HOME={マイア:/ギルド/,アンキロ:/ギルド|砦の前/,イクチ:/鐘の塔|塔/,アロ:/師匠の小屋/,ブラキ:/総務部/,ディプロ:/ディプロの部屋/};
const P=['ステゴ','トリケラ','モサ','テラノ','プテラ','パラサ','アンキロ','ディプロ','ギガノ','オビラ','スピノ','イクチ','アロ','マイア','ブラキ'],HR={S:'ステゴ',T:'トリケラ',M:'モサ',K:'テラノ',P:'プテラ',A:'パラサ'},AL={剣の人:'ステゴ',弓の人:'トリケラ',協会の人:'モサ',協会員:'モサ',小さな剣士:'テラノ',受付の人:'マイア',上品な商人:'ディプロ',商人風の人:'プテラ',行商人:'プテラ',番号の男:'イクチ',上司:'ブラキ'};
const IDS=['S1','T1','M1','S2','T2','M2','K3','P3','A3','YS','YT','YM','YK','YP','YA'];
// ステゴの1年目は別に作ってある（year1/story.js）。人の印を名前にして、同じ形にする
const S1=()=>{const{SC}=(Object.assign(global,require('../year1/rule.js')),require('../year1/story.js')),K={t:'ステゴ',tri:'トリケラ',mos:'モサ',ter:'テラノ',mai:'マイア',ank:'アンキロ',gig:'ギガノ'},f={note:['日付'],tie:{ank:3,ter:1,tri:1,mos:1,mai:1},fl:{k_tri:1,k_mos:1,letter:1},ev:[],m:11,pot:4,gold:30,aid:[]},o=[],ln=L=>L.map(l=>[l[0]==='~'?'!':K[l[0]]||l[0].replace('@',''),l[1],'',l[2]]);let m=4;
 for(const k of['open','reg','lesson','lesson2','town1','job1','only2','only4','raid','raidw','raidx','ev_three','only9'])if(SC[k]){const q=SC[k],L=typeof q.l==='function'?q.l(f):q.l;o.push({m:{open:4,reg:4,lesson:4,lesson2:4,town1:5,job1:5,only2:6,ev_three:7,only4:8,raid:11,raidw:11,raidx:11,only9:13}[k],b:{p:k,l:ln(L),bt:k==='raid'?'襲撃':''}})}return o};
const list=id=>{const h=HR[id[id[0]==='Y'?1:0]],y=id[0]==='Y'?4:+id[1],o=[];if(id==='S1')return{h,y,o:S1()};const add=B=>{for(const m in B||{})if(m!=='t'&&m!=='act')B[m].forEach(b=>o.push({m:+m,b}))};if(y<3)add(S[id]['*']);else if(y===3){add(S.I3[h]);add(S.C3['*'])}else{add(S.Y4['*']);add(S.E4[h])}return{h,y,o:o.map((q,i)=>[q,i]).sort((a,b)=>a[0].m-b[0].m||a[1]-b[1]).map(q=>q[0])}};
// 名前でなく、いつもの呼び方で書く人
const FAM={モサ:['兄','イクチ'],テラノ:['師匠','アロ']};
const say=l=>l[0]&&!'*!~'.includes(l[0][0])&&l[0]!=='fx',nar=l=>!l[0]||l[0][0]==='*',nm=(s)=>AL[s]||s;
const flat=(b,h,win)=>{const o=[],pu=(l,op)=>{if(l[0]==='me')l=[h,...l.slice(1)];if(l[0][0]==='*'&&l[0][1]&&l[0][1]!==h[0])return;const c=l[2]||'',w=/^(テラノ|プテラ|パラサ)/.exec(c);if(w&&w[1]!==h)return;if(win&&/(勝った|負けた)時/.test(c)&&!c.includes(win))return;o.push(l)};for(const l of b.l){if(l.fx)continue;if(l.ch)for(const q of l.ch.o)q.l.forEach(x=>pu(x,1));else pu(l)}return o};
const NUM={二:2,三:3,四:4,五:5,六:6},mo=m=>(m>12?m-12:m)+'月',seen={};let bad=0;
const no=(id,m,k,p,t)=>{const o=OK.find(q=>q[0]===id&&q[1]===(m>12?m-12:m)&&q[2]===k&&t.includes(q[3]));if(o)return;bad++;console.log(`× ${id} ${mo(m)}「${p}」 ${k} ${t}`)};
for(const id of IDS){if(only&&only!==id)continue;const{h,y,o}=list(id),met=new Set([h]),grp=[];
 o.forEach(({m,b},i)=>{const L=flat(b,h),pv=o[i-1],PL=o.slice(0,i).filter(q=>q.m===m&&q.b!==b&&!/^4/.test('')).slice(-4).flatMap(q=>flat(q.b,h)),sp=[...new Set(L.filter(say).map(l=>nm(l[0])))];
  // ① 戦いの味方
  if(b.bt&&!/回想/.test(b.bt)){const q=(Y.BT.find(q=>q[0].test(b.bt))||[])[1]||{},t=q.six?Object.values(NM).slice(0,6):q.u?q.u.map(k=>NM[k]):y===3?(m<7?[h]:Y.T3.map(k=>NM[k])):y===4?Object.values(NM).slice(0,6):Y.T12.map(k=>NM[k]);
   if(t.length>1&&t.includes(h))for(const win of['勝った','負けた']){const nx=o[i+1]&&o[i+1].m===m?flat(o[i+1].b,h,win):[],all=[...PL,...L,...nx];if(y===4&&t.length===6)for(let j=i-2;j>=0&&o[j].m===m;j--)all.push(...flat(o[j].b,h));if(y===4&&t.length===6)for(let j=i+2;j<o.length&&o[j].m===m;j++)all.push(...flat(o[j].b,h));for(const p of t)if(!all.some(l=>say(l)&&nm(l[0])===p)){const k='だまったまま：'+p+'（戦い「'+b.bt+'」の前と、'+win+'あと）';if(!seen[id+m+k])no(id,m,'①',b.p,k);seen[id+m+k]=1}}}
  // ⑤ 三人・六人の全員と、名前を呼ばれた人
  {const T=y===3?Y.T3.map(k=>NM[k]):y===4?Object.values(HR):Y.T12.map(k=>NM[k]),w=L.find(l=>nar(l)&&new RegExp((T.length===6?'六':'三')+'人(とも|で|は|が)').test(l[1])),near=[-4,-3,-2,-1,1,2,3,4].map(k=>o[i+k]).filter(q=>q&&q.m===m).flatMap(q=>flat(q.b,h)),sp2=new Set([...sp,...near.filter(say).map(l=>nm(l[0]))]);
   if(w&&(y!==3||m>6)&&T.includes(h)&&!b.bt)for(const p of T)if(!sp2.has(p))no(id,m,'⑤',b.p,`だまったまま：${p}　「${w[1].slice(0,26)}」`);
   for(const l of L.filter(say))for(const p of Object.values(HR))if(p!==nm(l[0])&&!sp.includes(p)&&new RegExp(p+'(さん)?[？！]|……'+p+'(さん)?$|^'+p+'(さん)?[。、]').test(l[1]))no(id,m,'⑤',b.p,`呼ばれたのに、だまったまま：${p}　${l[0]}「${l[1].slice(0,24)}」`)}
  L.forEach((l,j)=>{const be=L.slice(0,j),txt=be.concat(PL).filter(q=>nar(q)||say(q)).map(q=>q[1]).join('\n'),n=say(l)&&nm(l[0]);
   if(n&&P.includes(n)&&n!==h&&!be.some(q=>say(q)&&nm(q[0])===n)){const here=be.filter(nar).some(q=>q[1].includes(n)||q[1].includes(l[0])),near=L.slice(j,j+4).filter(nar).some(q=>q[1].includes(n)||q[1].includes(l[0])),self=L.some(q=>say(q)&&nm(q[0])===n&&new RegExp(n+'(だ|です|っ|！|。)').test(q[1]));
    // ② 初めて話す人
    if(id!=='S1'&&l[0]===n&&!met.has(n)&&!here&&!near&&!self)no(id,m,'②',b.p,`初めて話すのに、だれか書いていない：${l[0]}「${l[1].slice(0,24)}」`);
    // ④ とつぜん話しだす人
    else if(id!=='S1'&&met.has(n)&&!(HOME[n]&&HOME[n].test(b.p))&&!L.slice(0,j).some(q=>nar(q)&&Object.keys(AL).some(a=>AL[a]===n&&q[1].includes(a)))&&!here&&!near&&!PL.some(q=>say(q)&&nm(q[0])===n||nar(q)&&q[1].includes(n))&&!be.some(q=>say(q)&&q[1].includes(n))&&!(grp.some(g=>g.has(n)&&g.has(h)&&g.size>2)&&(y>2||L.slice(0,j).some(q=>nar(q)&&/三人/.test(q[1]))))&&!(FAM[h]&&FAM[h][1]===n&&L.slice(0,j).some(q=>nar(q)&&q[1].includes(FAM[h][0]))))no(id,m,'④',b.p,`来た事が書いていない：${l[0]}「${l[1].slice(0,24)}」`)}
   if(n)met.add(n);
   // ③ 人数
   if(nar(l))for(const x of l[1].matchAll(/(二|三|四|五|六)人(?!が?かり|分|ぶん|目|、来|も)/g)){const N=NUM[x[1]],c=new Set([h]);[...PL,...L.slice(0,j+4)].forEach(q=>{if(say(q))c.add(nm(q[0]));else {P.forEach(p=>q[1].includes(p)&&c.add(p));for(const a in AL)if(/の人$|剣士$/.test(a)&&q[1].includes(a))c.add(AL[a])}});if(c.size<N&&!(x[1]==='二'&&c.size>=2)&&!grp.some(g=>g.size>=N))no(id,m,'③',b.p,`${x[1]}人とは、だれか：「${l[1].slice(0,34)}」`)}
   if(nar(l))P.forEach(p=>l[1].includes(p)&&met.add(p))});
  const six=Object.values(HR),g=new Set([h,...sp,...P.filter(p=>L.some(l=>nar(l)&&l[1].includes(p)))].filter(p=>six.includes(p)));if(g.size>2)grp.push(g)})}
// ⑥ 大きな言葉「すべては魔王のために」が、どの年にも1回ある（ステゴの1年目だけにあって、ほかの年に無かった。2026-12-27）
for(const id of IDS){if(only&&only!==id)continue;const n=id==='S1'?require('../year1/story.js').SC.mar.l({note:[]}).filter(l=>l[0]==='~').length:list(id).o.reduce((a,q)=>a+q.b.l.filter(l=>l[0]==='~').length,0);if(n!==1){bad++;console.log(`× ${id} ⑥ 大きな言葉【大文字】が ${n}回（1回にする）`)}}
console.log(bad?`直す所 ${bad}`:'○ だまったままの人・説明のない人・だれか分からない人数は、0。大きな言葉は、どの年にも1回');process.exitCode=bad?1:0;
