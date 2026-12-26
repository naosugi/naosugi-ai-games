// 面のデータ。seq は落ちてくる順番（G草 H草食 C肉食）。運で解けない面を出さないため固定する。
// moves と star は solve.js の結果から決めた：「よく考える」自動プレイがほぼ解ける手数に、すこし余裕を足したもの。
const seq=s=>s.split(' ');
const STAGES=[
 {name:'そうげん 1',theme:'savanna',h:'zebra',c:'lion',hn:'シマウマ',cn:'ライオン',goal:{h:3},moves:8,star3:6,star2:7,
  tip:'くさを 3つ つなげて、\nシマウマの となりに おこう',seq:seq('GG GH GG HG GG GH GG HG')},
 {name:'そうげん 2',theme:'savanna',h:'zebra',c:'lion',hn:'シマウマ',cn:'ライオン',goal:{c:2},moves:9,star3:6,star2:7,
  tip:'おなかいっぱいの シマウマを、\nライオンの となりへ',seq:seq('GG GH CG HG GC GG GG HG GC HG GG HG CG GH GG GG HG HG')},
 {name:'そうげん 3',theme:'dusk',h:'zebra',c:'lion',hn:'シマウマ',cn:'ライオン',goal:{c:4},moves:17,star3:13,star2:15,
  tip:'ライオンの フンから くさが はえる。\nそれも つなげてみよう',seq:seq('GG HG CG CG GH GG HG GG GC GG GG HH HC GG GG HG GC GH HG GG GG GG')},
 {name:'ワニの かわ',theme:'river',h:'buffalo',c:'croc',hn:'スイギュウ',cn:'ワニ',goal:{c:5},flow:1,moves:16,star3:13,star2:14,
  tip:'1て おくたびに、したの だんが\nみぎへ 1マス ながれるよ',seq:seq('GG GH GC GH HC GG GG GG GG GG HC CH CG GG GG HC GH GG GH GC CG HG')},
 {name:'きょうりゅうの ぬし',theme:'dino',h:'triceratops',c:'trex',plant:'fern',gn:'シダ',hn:'トリケラトプス',cn:'ティラノサウルス',goal:{b:8},boss:1,moves:19,star3:15,star2:17,
  tip:'ティラノサウルスは うごかない。\nまわりに トリケラトプスを よぼう',seq:seq('GG HG GG GG HG HG HH GG GG HG GG GH GG HG HG GG GG GH HG GG HG GG HG GG')}
];
