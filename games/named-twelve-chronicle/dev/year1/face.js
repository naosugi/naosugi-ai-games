// 会話に出る人の立ち絵（汎用の絵と、その手直し。絵は portrait/cast_gen.py）。持ち主 2026-12-31「全員絵が欲しい」「名前の無い人たちは汎用絵を使って欲しい」
// 1人に1つなら文字、場面ごとに変える人は配列（同じ場面の中では、同じ人）
const GF={スピノの使い:'mer1',新しく来た人:'town4',窓口の人:'insp',研ぎ師:'kaji',ギルドの新人:'rook',師匠の寝言:'aro',マイア:'maia',受付の人:'maia',アロ:'aro',ブラキ:'bura',上司:'bura',スピノ:'spino',デイノ:'deino',早口の研究者:'deino',番号の男:'num',父:'dad',妹:'imo',ケントロ:'kent',夜番の人:'kent',八百屋:'yao',市場の八百屋:'yao',かじ屋:'kaji',石工:'farm',質屋:'mer2',手代:'mer1',問屋:'cli',絵師:'paint',丁稚:'toto',歌うたい:'bard',吟遊詩人:'bard',警備の頭:'gate2',門番:'gate',砦の人:'gate',山賊:'bandit',用心棒:'uni',用心棒の頭:'uni',
 協会の人:['soc1','soc2','insp'],職員:'soc1',となりの席の人:'soc2',書類係:'insp',係の人:'insp',協会の使い:'insp',協会の偉い人:'hood',別の偉い人:'soco',番人:'soco',食堂の人:'oldw',倉庫の人:'soco',新しい人:'soc2',
 仲間:'gui1',ギルドの人:'gui1',新人:'rook',/* 五年目の四月（後日談）：同じ顔が続かないよう、一人ずつちがう絵。前の年に出た人は、その時の顔のまま */歌の仲間:'ap1',広場の近くの人:'ap2',森の番人:'ap3',広場で見ていた人:'oldw',常連の人:'town3',お守りを買った人:'ap4',市場の人:'ap5',となりの店の人:'mer1',となりの村の人:'vil',毛布の人:'oldm',ディプロの店の人:'ap6',お客さん:'ap7',番頭の子:'toto',お守りを作る人:'ap8',荷運びの人:'ap9',若い職員:'soc2',縄の係の人:'soc1',夜の見張りの人:'ap10',塔を見ていた人:'ap11',店をなくした人:'town1',けがをしていた人:'ap12',となり町の剣士:'ap13',用心棒だった人:'uni',笑っていた人:'ap14',鍋の仲間:'ap16',乾杯の仲間:'ap17',若い見張り:'rook',新人だった人:'ap15',町の若者:'youth',
 おばあさん:'oldw',おじいさん:'oldm',子供:['kidb','kidg','nico'],子供たち:'nico',村の人:'vil',農家の人:'farm',村のおじさん:'farm',荷車の人:'vil2',くぎの人:'vil2',別の人:'vil2',釣りの人:'vil',旅の人:'town4',家の人:'town2',持ち主の人:'town1',貧しい客:'town3',店の人:'mer1',右がわの人:'town3',左がわの人:'town1',
 町の人:['town1','town2','town3','town4'],お客:['town2','town1','town4','farm'],広場の人:['town3','town4'],頭巾の人:'kyn'};
const hs_=t=>{let h=7;for(const c of t||'')h=(h*31+c.codePointAt(0))>>>0;return h};
// n＝名前、k＝場面を見分ける文（その場面の最初の文）
const faceOf=(n,k)=>{const y=s&&s.id?+s.id[1]:1;if(n==='協会の人'&&y===1)return FN[n]; /* 1年目の「協会の人」は、名前を知る前のモサ */if(n==='イクチ')return y===4?'g_ikuB':'g_ikuA'; /* 家に帰るまで（4年目4月まで）は、協会の服 */if(FN[n]&&n!=='協会の人')return FN[n];const g=GF[n];if(!g)return 0;const q=Array.isArray(g)?g[hs_(k+n)%g.length]:g;return q==='kyn'?q:'g_'+q};
// 台本に表情の印がない人は、言葉から決める
const moodOf=(id,e,t)=>{if(e!=='n'||id.slice(0,2)!=='g_')return e;if(/！？|？！|^えっ|^うわ/.test(t))return'o';if(id==='g_deino')return/^……|[。、]……/.test(t)&&!/！/.test(t)?'w':/！/.test(t)?'s':'n';if(/g_(kid|nico|toto|yao|bard)/.test(id)&&/！/.test(t))return's';return e};
