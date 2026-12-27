// 台本の条件が、ぜんぶ full.js の cond() に読まれるか：node cond-check.js（conv.js が毎回よぶ）
// なぜ：cond() は、知らない条件を「いつも出る」にする。条件の書きまちがいや足し忘れがあると、「剣がある時」と「ない時」の文が、両方出る（2026-12-28 父の剣の時に作った）
// もう1つ：条件つきの行だけの場面で、対になる条件が片方しかない物は、text.js で人が見る
const fs=require('fs'),F=fs.readFileSync(__dirname+'/full.js','utf8'),S=JSON.parse(fs.readFileSync(__dirname+'/scenes.json'));
const T=F.slice(F.indexOf("T={'勝った時'"),F.indexOf('\n',F.indexOf("T={'勝った時'"))),K=new Set([...T.matchAll(/'([^']+)':/g)].map(m=>m[1]).concat([...T.matchAll(/[,{]([^',{}:()?!&|.]+):/g)].map(m=>m[1])));
const FACT=new Set([...JSON.stringify(S).matchAll(/"印":"([^"]+)"/g)].map(m=>m[1]));for(const f of['years.js','full.js','links.js','../links.js','../year1/story.js','../year1/rule.js'])try{for(const m of fs.readFileSync(__dirname+'/'+f,'utf8').matchAll(/'([^'\n]{4,40})'/g))FACT.add(m[1])}catch(e){}
// S1 は old の台本で、画面には year1 の物が出る
let bad=0;const see=new Set();for(const y in S)if(y!=='S1')for(const w in S[y])for(const m in S[y][w])if(m!=='t'){const B=m==='act'?Object.values(S[y][w].act).flat():S[y][w][m];for(const b of B)for(const l of b.l){const c=l.fx?l.c:l[2];if(!c||see.has(c))continue;see.add(c);for(const a of /^.{3,4}・/.test(c)?c.split('・'):[c]){const q=/^(?:去年|一年目)?(?:した|しない)：(.+)/.exec(a);if(q){if(!FACT.has(q[1])){bad++;console.log(`× 印がない：（${a}）　${y} ${m} ${b.p}`)}continue}if(/^結\d/.test(a)||/^(テラノ|プテラ|パラサ|ステゴ|トリケラ|モサ)$/.test(a)||/^一年目言え/.test(a)||K.has(a))continue;bad++;console.log(`× 読めない条件：（${a}）　${y} ${m} ${b.p}`)}}}
console.log(bad?`条件の直す所 ${bad}`:`○ 条件 ${see.size}種は、全部 読める`);process.exitCode=bad?1:0;
