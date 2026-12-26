// 本当の魔王戦に、どれくらいの力がいるか：主役の力・仲間の力・そなえを1つずつ動かして勝率を出す（先に career.js h が要る）：node final-scan.js [回数]
const fs=require('fs'),{execFileSync}=require('child_process'),N=process.argv[2]||'40',D=JSON.parse(fs.readFileSync('/tmp/career_h.json')),F=D.four[0],C=F.cap.find(c=>c.y==='本当の魔王');
const run=(hero,mem,rd,g=2)=>{const c=JSON.parse(JSON.stringify(C));for(const k in c.raw){const v=c.raw[k],L=v.hero?hero:mem;Object.assign(v,{b:L,a:L,t:L,w:v.hero?g:1,ar:v.hero?g:1,n:v.hero?1:mem?2:0})}c.rd={w:rd,l:rd,f:rd,r:rd};fs.writeFileSync('/tmp/career_x.json',JSON.stringify({four:[{...F,cap:[c]}]}));return execFileSync('node',[__dirname+'/career-sim.js','x','.','.12,.3,.6',N]).toString().trim().split(' x ')[1]};
console.log('主役の力（丈夫さ・攻撃・速さが同じ。仲間は各8、そなえ各6、装備は最高）');for(const L of[8,12,16,20,25,30,40])console.log(' 合計'+L*3,run(L,8,6));
console.log('仲間の力（主役は合計60）');for(const L of[0,5,8,12,16,20])console.log(' 各人の合計'+L*3,run(20,L,6));
console.log('そなえ（主役は合計60、仲間は各8）');for(const r of[0,2,4,6,8])console.log(' 4つとも'+r,run(20,8,r));
console.log('装備なし',run(20,8,6,0));
