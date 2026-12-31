// 台本（script/*.md）→ 場面データ（scenes.json）。node conv.js
// 1段目（全体を通す）用。2段目で1年ずつ書き直したら、その年は years/ の手書きの場面に置きかえる
const fs=require('fs'),D=__dirname+'/../../script/',rd=f=>fs.readFileSync(D+f+'.md','utf8').split('\n');let warn=[];
const BG=[[/夜明け$|^朝$/,'ending'],[/かじ屋の店|^質屋$/,'shop'],[/宿場/,'tavern'],[/宿舎|^宿$/,'inn'],[/芝居小屋|食堂/,'tavern'],[/町の東門/,'street'],[/焼けた/,'burnt'],[/砦の裏口/,'fort'],[/店の奥/,'shop'],[/よろず屋の前|ギルドの前/,'street'],[/協会の門|裏口$|裏口。/,'street'],[/門の(前|内側|上|窓)|門。/,'fort'],[/(広場|祭り).*雪/,'festival'],[/(街道|原っぱ|畑|草地|丘).*雪/,'field'],[/^(?!.*(ギルド|よろず屋)).*雪/,'street'],[/裂け目|夜明け前|合間|戦目/,'rift'],[/町の外。夜/,'nightroad'],[/町の外/,'field'],[/^朝$/,'ending'],[/研究施設|書庫|書類部屋|総務|広報|調査部|王立協会|協会。|試験場|まとめ役|ディプロの部屋|スピノの店|廊下|食事会/,'office'],[/地下|倉庫/,'labyrinth'],[/砦|鐘の塔|窓の下|丘/,'fort'],[/焼けた|仮の店/,'burnt'],[/よろ[ずす]屋|市場の通り/,'shop'],[/市場/,'market'],[/ギルド。夜|ギルド|酒場/,'guild'],[/小屋|石段/,'ending'],[/草地|原っぱ|畑/,'field'],[/山道|森/,'forest'],[/街道|帰り道/,'field'],[/観測所|見張り台/,'night'],[/屋根/,'street']],
// 時刻（持ち主 2026-12-27「屋根の上だと夜なのに降りると昼になってる」）：見出しの「夜・夕方・日暮れ・朝・昼・雪」か、〔時：夜〕の印で、背景の絵を変える。書いていない時は昼。絵は year1/bg_src/times.py。砦は元の絵が夕方、師匠の小屋（ending）も夕方
TMV={market:'en',street:'ens',field:'ens',yard:'en',guild:'en',office:'en',shop:'en',fort:'dn',ending:'n',inn:'d',burnt:'n'},
tmOf=(p,h)=>{const x=/〔時：(.)/.exec(h||'');if(x)return{夜:'n',夕:'e',昼:'d',朝:'d',雪:'s'}[x[1]];return/夜明け/.test(p)?'':/夜/.test(p)?'n':/夕|日暮れ/.test(p)?'e':/雪/.test(p)?'s':'d'},
bgOf=(p,h)=>{const b=(BG.find(b=>b[0].test(p))||[0,'street'])[1],t=tmOf(p,h);if(t==='n'){if(b==='field')return'nightroad';if(b==='street'&&/広場|町の通り|見張り/.test(p))return'night'}return(TMV[b]||'').includes(t)&&t?b+'_'+t:b};
const BM=[['町の暮らし','town'],['鍋','nabe'],['協会','office'],['不穏','omen'],['心の声','heart'],['割れた町','split'],['ふつうの戦い','battle'],['一騎打ち','duel'],['ギガノ','giga'],['空の魔物','sky'],['魔王','maou'],['エンディング','ending'],['タイトル','title']],bmOf=t=>{const m=/曲：([^　]*)/.exec(t);if(!m)return'';if(/^(止まる|なし)/.test(m[1]))return'-';const a=m[1].split('→')[0];return(BM.find(b=>a.includes(b[0]))||[0,''])[1]};
const MO=t=>{const m=/(\d+)月/.exec(t);if(!m)return 0;const n=+m[1];return n<4?n+12:n};
// 1行を [話す人, 言葉, 条件] にする。''＝地の文、'*'＝心の声、'*テ' のように名前つきなら、その人が主役の時だけ
const FX=s=>{const o={};for(const m of s.matchAll(/(金|体力|調子|力|目標|秘密|品|信じる人|信じない人)\s*([＋+−-])\s*(\d+)/g))o[m[1]]=(/[−-]/.test(m[2])?-1:1)*m[3];for(const m of s.matchAll(/印：([^　】]+)/g))o['印']=m[1];if(/言えた/.test(s))o['言えた']=1;{const g=/伸び：(丈夫さ|攻撃|速さ)/.exec(s);if(g)o['伸び']=g[1]}{const g=/習う：([^　】]+)/.exec(s);if(g)o['習う']=g[1]}return o};
let EN=0;function parse(t){let c='';t=t.replace(/^- /,'').trim();let m=/^\*\*([^*]+)\*\*　(.*)/.exec(t);if(m){return/・/.test(m[1])?parse(m[2]).map(l=>[l[0],l[1],'結'+(EN++)]):parse(m[2]).map(l=>[l[0],l[1],m[1]])}t=t.replace(/\*\*/g,'');m=/^（([^）]{1,24})）\s*/.exec(t);if(m){c=m[1]==='あと'||/^[一-龥]*[テプパ]$/.test(m[1])?'':m[1];t=t.slice(m[0].length)}
 t=t.replace(/　曲：[^　]*$/,'').replace(/（倒れる）$/,'');
 if((m=/^\* (?:（([^）]+)）)?(?:([テプパ])：)?(.*)/.exec(t)))return[['*'+(m[2]||(m[1]?{モサ:'モ'}[m[1]]||'':'')),m[3].trim(),c]];
 if((m=/^【演出】(.*)/.exec(t)))return[['fx',m[1].trim(),c]];if((m=/^【大文字】(.*)/.exec(t)))return[['~',m[1].trim(),c]];if((m=/^【(.+?)】(.*)/.exec(t)))return[['!',m[1]+'：'+m[2],c]];if(/^― /.test(t))return[['',t.slice(2),c]];
 const o=[],re=/([^　「」。]{1,16})　?「((?:[^「」]|「[^」]*」)*)」/g;let x,last=0;while((x=re.exec(t))){{const e=/^(.+?)\(([nswdao])\)$/.exec(x[1].trim());o.push(e?[e[1],x[2],c,e[2]]:[x[1].trim(),x[2],c])};last=re.lastIndex}if(o.length){const r=t.slice(last).replace(/^[　→ ]+/,'').trim();if(r&&r.length>1)o.push(...parse(r));return o}
 return t?[['',t.replace(/^― /,''),c]]:[]}
function doc(file,opt={}){const L=rd(file),Y={};let who='*',m=0,cur=null,ch=null,no=0;const put=(b)=>{((Y[who]=Y[who]||{})[m]=Y[who][m]||[]).push(b);cur=b;ch=null};
 for(let i=0;i<L.length;i++){const t=L[i];let x;if((x=/^# (.+?)：/.exec(t))&&!/^# 台本/.test(t)){who=x[1];m=0;continue}if(/^# 支える/.test(t))break;if((x=/^## /.exec(t))){m=MO(t);cur=null;const ti=t.replace(/^## \d+月：/,'');(Y[who]=Y[who]||{}).t=Object.assign(Y[who].t||{},{[m]:ti});continue}
  if((x=/^\*\*(\d+月)　(.+?)\*\*/.exec(t))){m=MO(x[1]);put({p:x[2],bg:bgOf(x[2]),bm:bmOf(t),l:[]});continue}
  if((x=/^\*\*(.+?)（.*戦い）\*\*/.exec(t))){put({p:x[1],bg:'yard',bm:'duel',sub:x[1],l:[]});continue}
  if(/^### ＠/.test(t)){const x=/^### ＠(\S+?)(\d*)(?:　(.*))?$/.exec(t.replace(/　曲：.*/,'')),A=((Y[who]=Y[who]||{}).act=Y[who].act||{}),k=x[2]?x[1]+x[2]:m?m+x[1]:'0'+x[1];cur={p:(x[3]||'').replace(/〔.*/,''),bg:bgOf((x[3]||'').replace(/〔.*/,''),t),bm:bmOf(t),l:[]};ch=null;(A[k]=A[k]||[]).push(cur);continue}
  if(/^### /.test(t)){EN=0;const h=t.slice(4),s=/〔(.+?)(\d+)月と同じ場面〕/.exec(h),b=/戦闘：([^（　]+)/.exec(h),p=h.replace(/　?戦闘：.*|　曲：.*|〔.*/g,'');if(opt.flat)m=0;put({p,bg:bgOf(p,h),bm:bmOf(h),l:[]});if(s)cur.same=[s[1],MO(s[2]+'月')];if(b)cur.bt=b[1];else if(opt.flat&&(x=/^([一二三四五六])戦目：([^（　]+)/.exec(h)))cur.bt=x[2];continue}
  {const e=/^- (?:（([^）]+)）)?【効果】(.*)/.exec(t);if(e&&cur){cur.l.push({fx:FX(e[2]),c:e[1]||''});continue}}
  if(!cur||!/^\s*- /.test(t))continue;
  if(/^- \*\*選択/.test(t)){const qq=/問い：(.+?)(?:\*\*|$)/.exec(t);ch={o:[]};if(qq)ch.q=qq[1];cur.l.push({ch});continue}
  if(/^  - /.test(t)&&ch){if(/　／　/.test(t)){for(const q of t.match(/「[^」]+」/g))ch.o.push({t:q,l:[['me',q.slice(1,-1),'']]});continue}const[a,...r]=t.slice(4).split(/　?→\s*/),yt=/【年表：([^】]+)】/.exec(a),lab=a.replace(/【(年表|話す)：[^】]+】/g,'').trim(),res=[]; /* 年表の文は、押した後の年表だけに出す。せりふや効き目に混ぜない */const q=/「([^」]+)」/.exec(lab),nm_=lab.replace(/　?「.*/,'').replace(/　$/,'');const sp=/【話す：([^】]+)】/.exec(a); /* 主人公でない人が言う選択肢 */if(q)res.push([sp?sp[1]:'me',q[1],'']);for(const part of r.join(' ').split(/　(?=\* |― |[^　「」]{1,14}(?:\([nswdao]\))?　「)/))if(part.trim())res.push(...parse(part.trim()));{const z=s=>s.replace(/[…。、！？ 　]/g,'');if(q&&res[1]&&res[1][0]&&!'*!~'.includes(res[1][0][0])&&(w=>w.startsWith(z(q[1]))||w.endsWith(z(q[1])))(z(res[1][1])))res.shift()} /* 選択肢の言葉で始まる・終わるせりふは、二回言わない */{const fx=FX((/（(.+?)）/.exec(lab)||[])[1]||''),f2=FX((lab.match(/【.+?】/g)||[]).join('　')),L_=lab.replace(/【.+?】/g,'');Object.assign(fx,f2);if(!yt&&!fx['伸び']&&file[0]!=='o')warn.push('年表の文がない：'+file+' '+L_.slice(0,20));ch.o.push({t:L_.length>30&&nm_?nm_.replace(/【.+?】/g,''):L_.replace(/　/,' '),l:res,...(yt?{y:yt[1]}:{}),...(Object.keys(fx).length?{fx}:{})})};continue}
  if(cur.same){let a=/^- 「(.+?)」のあと　\* (.*)/.exec(t);if(a){cur.l.push(['*',a[2],'',a[1].replace(/……$/,'').replace(/[……。]+$/,'')]);continue}a=/^- (.+?)　\* (.*)/.exec(t);if(a&&!/^[*―]/.test(t.slice(2))){cur.l.push(['*',a[2],'',null]);continue}}
  // 1行に続けて書いた物（地の文→せりふ→心の声）は、分けて読む。条件は、全部に付ける
  {const cm=/^- (（[^）]{1,24}）)/.exec(t),Q=t.slice(cm?cm[0].length:2).trim().split(/　(?=\* |― |[^　「」]{1,14}(?:\([nswdao]\))?　「)/);if(cm&&Q.length>1)for(const q of Q){if(q.trim())cur.l.push(...parse('- '+cm[1]+q.trim()))}else cur.l.push(...parse(t))}}
 return Y}
const S={S1:doc('old/1-stego-line'),T1:doc('1-trikera'),M1:doc('1-mosa'),S2:doc('2-stego'),T2:doc('2-trikera'),M2:doc('2-mosa'),I3:doc('3-start'),C3:doc('3-common'),Y4:doc('4-common'),E4:doc('4-each'),L5:doc('5-last',{flat:1}),A5:doc('6-april',{flat:1})};
for(const b of S.L5['*'][0]){if(b.p==='町の外'||/負けた時/.test(b.p))b.bg='rift';if(/次の四月/.test(b.p))b.bg='field'}
// 同じ場面：元の場面から口に出す言葉と地の文を取り、主役の心の声だけをはさむ
const HE={S1:'ステゴ',T1:'トリケラ',M1:'モサ',S2:'ステゴ',T2:'トリケラ',M2:'モサ'};let miss=0;
for(const k of['T1','M1','T2','M2'])for(const m in S[k]['*'])if(m!=='t'&&m!=='act')S[k]['*'][m].forEach((b,ix)=>{if(!b.same)return;const src=Object.keys(HE).find(q=>HE[q]===b.same[0]&&q[1]===k[1]),A=(S[src]['*'][b.same[1]]||[]);const f=s=>s.replace(/[…。、！？ 　]/g,''),keys=b.l.filter(l=>l[3]).map(l=>f(l[3]));let best=null,bs=0;for(const a of A){const n=keys.filter(q=>a.l.some(l=>Array.isArray(l)&&f(l[1]).includes(q))).length;if(n>bs){bs=n;best=a}}
 if(!best){const P=b.p.replace(/。.*/,'');best=A.find(a=>a.p.includes(P))||A[0];}if(!best){warn.push('元の場面がない '+k+m+b.p);return}
 // 元の場面が続きもの（会話→戦闘→あと）の時は、その区切りのまま写す
 const hit=A.map((a,i)=>i).filter(i=>keys.some(q=>A[i].l.some(l=>Array.isArray(l)&&f(l[1]).includes(q)))),lo=hit.length?hit[0]:A.indexOf(best),hi=hit.length?hit[hit.length-1]:lo,N=[];
 for(let i=lo;i<=hi;i++)N.push({p:A[i].p,bg:A[i].bg,bm:A[i].bm,bt:A[i].bt,l:A[i].l.filter(l=>Array.isArray(l)&&l[0][0]!=='*').map(l=>[...l])});if(!N[N.length-1].bt&&A[hi+1]&&A[hi+1].bt)N.push({p:A[hi+1].p,bg:A[hi+1].bg,bm:A[hi+1].bm,bt:A[hi+1].bt,l:[]});
 let cb=0,cp=-1;for(const l of b.l){if(Array.isArray(l)&&l[3]!==undefined){let bi=-1,li=-1;if(l[3])N.some((q,x)=>{const z=q.l.findIndex(o=>o[4]!==1&&!o.ch&&f(o[1]).includes(f(l[3])));if(z>=0){bi=x;li=z;return 1}});if(bi<0){miss++;bi=cb;li=Math.min(N[bi].l.length-1,cp)}N[bi].l.splice(li+1,0,[l[0],l[1],l[2],,1]);cb=bi;cp=li+1}else N[N.length-1].l.push(l)}
 b.many=N});
for(const k of['T1','M1','T2','M2'])for(const m in S[k]['*'])if(m!=='t'&&m!=='act')S[k]['*'][m]=S[k]['*'][m].flatMap(b=>b.many||[b]).map(b=>({...b,l:b.l.map(l=>l.ch||l.fx?l:[l[0],l[1],l[2]||'',l[3]])}));
for(const y in S)for(const w in S[y])for(const m in S[y][w])if(m!=='t'&&m!=='act'){const seen=new Set();let pb='street';for(const b of S[y][w][m]){if(b.bt){if(seen.has(b.bt)&&k2(y))delete b.bt;else seen.add(b.bt)}if(!b.p)b.bg=pb;pb=b.bg;delete b.same}}
function k2(y){return'T1M1T2M2'.includes(y)}
fs.writeFileSync(__dirname+'/scenes.json',JSON.stringify(S));
let n=0,b=0,c=0,sp={},co={},lg=0;for(const y in S)for(const w in S[y])for(const m in S[y][w])if(m!=='t'&&m!=='act')for(const q of S[y][w][m]){n++;if(q.bt)b++;for(const l of q.l){if(l.ch){c++;continue}if(l.fx)continue;sp[l[0]]=(sp[l[0]]||0)+1;if(l[2])co[l[2]]=(co[l[2]]||0)+1;if(l[1].length>60)lg++;if(/^（(した|しない|去年|[^）]*・(した|しない))/.test(l[1]))console.log('× 条件が読めていない：'+l[1])}}
console.log('場面',n,'戦闘',b,'選択',c,'長い行',lg,'場所を推した心の声',miss,warn);console.log(Object.entries(sp).sort((a,b)=>b[1]-a[1]).map(q=>q.join(':')).join(' '));console.log('条件',Object.keys(co).join('／'));
// 居るのにだまったままの人・説明のない人・だれか分からない「三人」が無いかを、変換のたびに見る（わけは cast-check.js の頭）
process.exitCode=require('child_process').spawnSync('node',[__dirname+'/cast-check.js'],{stdio:'inherit'}).status;
if(require('child_process').spawnSync('node',[__dirname+'/cond-check.js'],{stdio:'inherit'}).status)process.exitCode=1;
// 文書（STORY.md など）の点検。台本を直している途中では必ず出るので、ここでは止めない。公開用を作る時（release.py）に止める
require('child_process').spawnSync('node',[__dirname+'/doc-check.js'],{stdio:'inherit'});
