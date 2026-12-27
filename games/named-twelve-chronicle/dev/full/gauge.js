// 1年ごとの量と手ごたえを、合格の線とくらべる：node gauge.js（全部）／ node gauge.js S2
// 線は、持ち主がよいと言ったトリケラ1年目（行294・せりふ135・選択4・行動の場面27）と、ステゴ1年目（場面と選択がさらに多い）から決めた。足切りであって、水増しの目標ではない
const S=JSON.parse(require('fs').readFileSync(__dirname+'/scenes.json')),LINE={行:260,せりふ:110,選択:4,前半の選択:1,前の選択を受ける行:5,行動の場面:20};
const all=(o)=>Object.entries(o||{}).filter(([m])=>+m).flatMap(([m,a])=>a.map(b=>[+m,b])),only=process.argv[2];let bad=0;
function year(n,B,act){const L=[],ng=[];let ch=0,early=0,back=0;B.forEach(([m,b],i)=>{for(const l of b.l){if(l.ch){ch++;if(m<=8)early++;for(const o of l.ch.o){L.push(...o.l);if(!o.l.length)ng.push(`${m}月 選択「${o.t.slice(0,12)}」のあとに文がない`)}}else if(!l.fx){L.push(l);if(l[2]&&!/^(勝|負)|見切った|受けた/.test(l[2]))back++}}
  if(b.bt){const nx=(B[i+1]&&B[i+1][0]===m?B[i+1][1].l:[]).map(l=>Array.isArray(l)&&l[2]||'');if(!nx.some(c=>/負/.test(c)))ng.push(`${m}月 戦い「${b.bt}」のあとに、負けた時の文がない`)}});
 const v={行:L.length,せりふ:L.filter(l=>l[0]&&!'*!~'.includes(l[0][0])&&l[0]!=='fx').length,選択:ch,前半の選択:early,前の選択を受ける行:back,行動の場面:act};
 console.log(`\n${n}　`+Object.keys(LINE).map(k=>`${v[k]>=LINE[k]?'○':'×'}${k} ${v[k]}/${LINE[k]}`).join('　'));for(const t of ng)console.log('  × '+t);bad+=ng.length+Object.keys(LINE).filter(k=>v[k]<LINE[k]).length}
const N=o=>Object.values(o||{}).flat().length;
for(const y of['T1','M1','S2','T2','M2'])if(!only||only===y)year(y,all(S[y]['*']),N(S[y]['*'].act));
for(const h in S.I3){const k={テラノ:'K3',プテラ:'P3',パラサ:'A3'}[h];if(!only||only===k)year(k,[...all(S.I3[h]),...all(S.C3['*'])],N(S.I3[h].act))}
for(const h in S.E4)if(!only||only==='Y4')year('Y4 '+h,[...all(S.Y4['*']),...all(S.E4[h])].sort((a,b)=>a[0]-b[0]),N(S.Y4['*'].act)+N(S.E4[h].act));
console.log(`\n足りない所：${bad}`);
