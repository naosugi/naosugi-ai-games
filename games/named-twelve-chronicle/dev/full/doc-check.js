// 設定を書いたmdが、いまの台本・コードと合っているか：node doc-check.js（conv.js が毎回よぶ。release.py は、× があると公開用を作らない）
//   node doc-check.js ok … 台本が変わった月を STORY.md と見くらべて、合わせ終わった印を付ける（doc-seen.json）
//   node doc-check.js write … README.md の数の表を、コードから書き直す
// なぜ：2026-12-28、持ち主に「設定を書いてるmdファイルをちゃんと更新している？」と聞かれて見たら、STORY.md が、書き直す前の台本（12-24）のままだった。
//       台本を直した時に、文書も見る決まりがなく、道具も、台本とコードしか見ていなかった
// 見つけられるのは、題・名前・数・ファイル名と「変わったのに見直していない月」まで。あらすじの中身が正しいかは、人が読む
const fs=require('fs'),P=__dirname+'/../../',rd=f=>fs.readFileSync(P+f,'utf8'),arg=process.argv[2],crypto=require('crypto');let bad=0;const ng=t=>{bad++;console.log('× '+t)};
const MD=['README.md','STORY.md','script/README.md','script/BRANCH.md','script/LINKS.md','dev/full/README.md','dev/full/QUALITY.md','dev/year1/README.md'],ST=rd('STORY.md');
// 1. 月の題（STORY.md の表と、台本の見出し）
const heads=(f,h)=>{let t=rd('script/'+f);if(h)t=t.slice(t.indexOf('\n# '+h)).slice(1).split(/\n# /)[0];return[...t.matchAll(/^## (\d+)月：(.+)$/gm)].filter(m=>!m[2].startsWith('行動だけ')).map(m=>[m[1],m[2].trim()])};
const sec=(a,b)=>{const i=ST.indexOf(a);if(i<0){ng(`STORY.md に「${a}」の節がない`);return''}const j=ST.indexOf(b,i+a.length);return ST.slice(i,j<0?undefined:j)};
const tb=(name,s,H)=>{for(const[m,t]of H)if(!s.includes(`| ${m} | ${t} |`))ng(`STORY.md「${name}」${m}月：台本の題は「${t}」`)};
for(const[n,f]of[['トリケラの1年目','1-trikera.md'],['モサの1年目','1-mosa.md'],['ステゴの2年目','2-stego.md'],['トリケラの2年目','2-trikera.md'],['モサの2年目','2-mosa.md']])tb(n,sec('### '+n,'\n##'),heads(f));
tb('3年目',sec('## 3年目','\n## '),heads('3-common.md'));tb('4年目',sec('## 4年目','\n## '),heads('4-common.md'));
for(const h of['テラノ','プテラ','パラサ'])for(const[m,t]of heads('3-start.md',h))if(!sec('## 3年目','\n## ').includes(t+'：'))ng(`STORY.md「3年目」${h}${m}月：台本の題は「${t}」`);
// 2. 技の名前と、教わる月
const SIM=rd('dev/battle2/sim.js'),YRS=rd('dev/full/years.js'),FULL=rd('dev/full/full.js'),TEC=sec('## 技','\n## ');
for(const m of SIM.matchAll(/nm:'([^']+)'/g))if(/guard|hold|dragon|snipe|feed|shower|bolt|gust|zenrei|maai|cover|okari|smoke|candy|makasete|fire|bell|twelve/.test(SIM.slice(Math.max(0,m.index-22),m.index))&&!TEC.includes(m[1]))ng(`STORY.md「技」に「${m[1]}」がない`);
// 3. 古い名前・無いファイル
const OLD=/トウマ|ミオ|ガルド|エルザ|シオン|アオイ|リン(?![ゴク])/;
for(const f of MD){rd(f).split('\n').forEach((l,i)=>{const o=OLD.exec(l);if(o)ng(`${f}:${i+1} 元の名前「${o[0]}」`);for(const m of l.matchAll(/`(?:node |python3 )?((?:[\w.-]+\/)*[\w-]+\.(?:js|py|md|json|html|webp|png))\b/g)){const w=m[1],d=f.replace(/[^/]*$/,'');if(/^(前|今)/.test(w)||l.includes('<!-- 無くてよい -->'))continue;const base=w.split('/').pop();
 if(![P+d+w,P+w,P+'../../'+w,P+'dev/full/'+w,P+'dev/year1/'+w,P+'dev/battle2/'+w,P+'dev/'+w,P+'script/'+w,P+'dev/portrait/'+w,P+'../../games/'+w].some(q=>fs.existsSync(q)))ng(`${f}:${i+1} 無いファイル「${w}」`)}})}
// 4. 数の表（コードから書き出す）
const pick=(s,re,n)=>{const m=re.exec(s);if(!m){ng(`数が読めない：${n}（コードの形が変わった。doc-check.js の4を直す）`);return'？'}return m[1]};
const{YR}=require('./years.js'),{CHK}=require('./gate.js'),RL=rd('dev/year1/rule.js'),ML=m=>m>12?m-12:m,chk=k=>Object.entries(CHK[k].t).map(([m,v])=>`${ML(+m)}月 ${v}`).join('・');
const SND=rd('dev/full/sand.js');const N={bs:pick(SND,/Math\.max\((\d+,\d+-\d+)\*seen/,'研究費').split(/[,-]/),bx:pick(SND,/BSX=([\d.]+)/,'黒い砂の武器'),bg:pick(SND,/BGX=([\d.]+)/,'仲間の武具'),bp:pick(SND,/BGP=(\d+)/,'仲間の武具の金'),st:pick(YRS,/SPT=\[([\d,]+)\]/,'追加効果'),g1:pick(RL,/gold:(\d+)/,'ステゴ1の始めの金'),goal1:pick(RL,/GOAL=(\d+)/,'借金'),int:pick(RL,/s\.fl\.late\?200:(\d+)/,'利息'),sw:pick(FULL,/swP=\(\)=>swS\(\)==='p'\?(\d+:\d+)/,'父の剣').split(':'),own:pick(FULL,/OWN=(\d+)/,'店のもうけ'),al:pick(FULL,/if\(aug\(s\)\)s\.gold\+=(\d+)/,'手当'),jt:pick(FULL,/s\.m<9\?(\d:\d)/,'底上げ').split(':'),bo:pick(FULL,/boost=\(\)=>([\d.]+)/,'稽古の効き目'),bh:['0'+pick(FULL,/boost=\(\)=>[\d.]+\+(\.\d+)\*Math\.min\(\d+,/,'稽古の効き目'),pick(FULL,/boost=\(\)=>[\d.]+\+\.\d+\*Math\.min\((\d+),/,'稽古の効き目')],pk:pick(FULL,/PKV=([\d.]+)/,'習う'),w:pick(FULL,/PRC=\{w:\[([\d,]+)\]/,'武器'),ar:pick(FULL,/PRC=\{w:\[[\d,]+\],ar:\[([\d,]+)\]/,'鎧'),clu:pick(FULL,/CLU=(\d+)/,'手がかり'),sft:'0'+pick(YRS,/SFT=(\.\d+)/,'力の効き'),learn:pick(YRS,/LEARN=\{([^}]+)\}/,'技の月')};
const KN={cover:'前に立て',smoke:'煙に巻く',bell:'おしまいの鐘',hold:'置いとけ',gust:'追い風',feed:'お代は見てのお帰り'};
const TBL=`<!-- 数 -->
（この表は \`node doc-check.js write\` が、コードから書き出す。手で直さない）

| 年 | 始めの金 | 目標 | とどかないと終わる線 |
|---|---|---|---|
| ステゴ1 | ${N.g1} | 金${N.goal1} | 利息 10月・1月に 金${N.int} |
${[['T1','トリケラ1'],['M1','モサ1'],['S2','ステゴ2'],['T2','トリケラ2'],['M2','モサ2'],['K3','3年目の3人'],['Y4','4年目']].map(([k,n])=>`| ${n} | ${k==='K3'?['K3','P3','A3'].map(q=>YR[q].gold).join('・'):YR[k].gold} | ${k==='T2'?'金（始めの金＋850。1000より下にしない）':(k==='T1'?'金':YR[k].rn+' ')+YR[k].goal} | ${CHK[k].n} ${chk(k)} |`).join('\n')}

| 物 | 数 |
|---|---|
| 父の剣 | 買いもどす金：質屋 ${N.sw[0]}、売られた後 ${N.sw[1]} |
| 武器・鎧の3段（金） | 武器 ${N.w.split(',').join('・')}、鎧 ${N.ar.split(',').join('・')}。3段目は4年目7月から |
| モサ1の手がかり | 1つで評定 ${N.clu}点ぶん |
| 2つ目の技を使える月 | ${N.learn.split(',').map(q=>{const[a,b]=q.split(':');return`${KN[a]||a} ${ML(+b)}月`}).join('、')} |
| 力の効き | 10をこえた分は ${N.sft}倍 |
| 4年目の稽古の効き目 | ${N.bo}倍から。ほかの人の年へ届く事を1つするごとに +${N.bh[0]}（${N.bh[1]}個まで） |
| 4年目の毎月の底上げ | いちばん低い力 +${N.jt[0]}（9月から +${N.jt[1]}） |
| 4年目8月からの手当 | 毎月 金${N.al}。道具は半額 |
| 4年目のトリケラ（自分の金で店を建てた時） | 毎月 金${N.own}。道具は4月から半額 |
| 支える人に習う | それぞれ ${N.pk}倍ぶん。3つから2つ |
| 力の追加効果 | ${N.st.split(',').join('・')} で1つずつ（丈夫さ・攻撃・速さ、それぞれ） |
| 黒い砂の研究費 | 金${N.bs[1]} から、助けた人1人につき ${N.bs[2]} 安くなる（いちばん安くて ${N.bs[0]}） |
| 黒い砂の武器 | 空の敵へのダメージ ${N.bx}倍。武器の5段目 |
| 仲間の武具 | 1人 金${N.bp}。空の敵へのダメージ ${N.bg}倍 |
<!-- /数 -->`;
{const f='dev/full/README.md',t=rd(f),a=t.indexOf('<!-- 数 -->'),b=t.indexOf('<!-- /数 -->');if(a<0||b<0)ng(f+' に、数の表を置く所（<!-- 数 --> 〜 <!-- /数 -->）がない');else if(t.slice(a,b+'<!-- /数 -->'.length)!==TBL){if(arg==='write'){fs.writeFileSync(P+f,t.slice(0,a)+TBL+t.slice(b+'<!-- /数 -->'.length));console.log('数の表を書き直した')}else ng(f+' の数の表が、コードとちがう → node doc-check.js write')}}
// つながり：LINKS.md の2つの表
{const f='script/LINKS.md',t=rd(f),log=console.log;console.log=()=>{};const LK=require('../links.js');console.log=log;const i=t.indexOf('<!-- 表 -->');if(t.slice(i+'<!-- 表 -->'.length).trim()!==LK.tbl().trim())ng(f+' のつながりの表が、links.js とちがう → node dev/links.js write');
 const w=/const WC=\[[\s\S]*?\n?\}\];/.exec(FULL);if(!w)ng('full.js の WC が読めない');else{const WC=eval(w[0].replace('const WC=','')),nm={S:'ステゴ',T:'トリケラ',M:'モサ',K:'テラノ',P:'プテラ',A:'パラサ'},y=k=>k==='C3'?'3年目':k==='Y4'?'4年目':nm[k[0]]+k[1];
 const W=`<!-- 世界 -->\n| 選ぶ所 | 選択 | 変わる所 |\n|---|---|---|\n${WC.map(q=>`| ${y(q.y)} ${ML(q.m)}月 | ${[0,1].map(k=>q.d===k?`**${q.t[k]}**`:q.t[k]).join('／')} | ${q.at.map(a=>`${y(a[0])} ${ML(a[1])}月`).join('、')} |`).join('\n')}\n<!-- /世界 -->`,a=t.indexOf('<!-- 世界 -->'),b=t.indexOf('<!-- /世界 -->');
 if(a<0||b<0)ng(f+' に、世界の表を置く所がない');else if(t.slice(a,b+'<!-- /世界 -->'.length)!==W){if(arg==='write'){fs.writeFileSync(P+f,t.slice(0,a)+W+t.slice(b+'<!-- /世界 -->'.length));console.log('世界の表を書き直した')}else ng(f+' の世界の表が、コードとちがう → node doc-check.js write')}}}
if(pick(RL,/STEP=\[([\d,]+)\]/,'ステゴ1の追加効果')!==N.st)ng('追加効果の段が、rule.js と years.js でちがう');
{const a=require('../year1/rule.js').ST,b=require('./years.js').STX('S');for(const k of'bat')a[k].t.forEach((q,i)=>{if(i&&q+''!==b[k].t[i]+'')ng(`追加効果の文が、rule.js と years.js でちがう：${q[0]}`)})}
// 5. 変わったのに、文書を見直していない月（ステゴ1年目は story.js を場面ごとに）
const SEEN=__dirname+'/doc-seen.json',now={};for(const f of fs.readdirSync(P+'script').filter(f=>/^[1-5]-.*\.md$/.test(f)&&!/^1-(stego|trikera-plan)/.test(f))){let h='';for(const s of rd('script/'+f).split(/\n(?=#{1,2} )/)){const t=s.split('\n')[0].replace(/^#+ /,'');if(/^# /.test(s))h=t;now[f+' '+(/^## /.test(s)?h.split('：')[0].replace(/^台本.*/,'')+' '+t:t)]=crypto.createHash('md5').update(s.replace(/\s+/g,'')).digest('hex').slice(0,8)}}
now['dev/year1/story.js']=crypto.createHash('md5').update(rd('dev/year1/story.js')).digest('hex').slice(0,8);
if(arg==='ok'){fs.writeFileSync(SEEN,JSON.stringify(now,null,1)+'\n');console.log('見直した印を付けた')}
else{const o=fs.existsSync(SEEN)?JSON.parse(fs.readFileSync(SEEN)):{},c=[...new Set([...Object.keys(now),...Object.keys(o)])].filter(k=>now[k]!==o[k]);if(c.length)ng(`台本が変わったのに、STORY.md・LINKS.md を見直していない所 ${c.length}：${c.slice(0,8).join('／')}${c.length>8?' ほか':''}\n  → 読んで合わせたら node doc-check.js ok`)}
console.log(bad?`文書の直す所 ${bad}`:'○ 文書は、台本の題・技・数・ファイル名と合っている');process.exitCode=bad?1:0;
