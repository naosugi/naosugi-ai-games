/* ROBOTS CODE ステージデータ
 * h: 高さマップ（行＝z、文字＝x）。'0'〜'9' と 'a'(10)〜 が柱の高さ、'.' は何もない（落ちると失敗）
 * m: 材質マップ（省略時は全部 'g'）。g=草と土（こわせる） s=石（こわせない）
 * extra: [x, y, z, 種類] 追加ブロック（dirt=土の壁、stone=石）
 * start: [x, z, 向き]  向き 0=奥(北) 1=右(東) 2=手前(南) 3=左(西)
 * 目標値（ブロック数・ターン数）は model（模範解答）から自動で計算する
 */
(function (root) {
  var CHAPTERS = [
    { ch: 1, name: '動かす', sub: '前に進む・向きをかえる・ジャンプ・荷物', skin: 'grass' },
    { ch: 2, name: 'くり返し', sub: 'くり返す・工事ロボ', skin: 'forest' },
    { ch: 3, name: '武器', sub: '武器ロボ・ビームのプログラム・敵', skin: 'volcano' },
    { ch: 4, name: '建築', sub: '前の上・くり返しの中のくり返し・マグマ', skin: 'village' },
    { ch: 5, name: 'もしも', sub: 'もし〜なら・センサー', skin: 'desert' },
    { ch: 6, name: '〜の間', sub: '〜の間くり返す・〜まで待つ', skin: 'snow' },
    { ch: 7, name: '変数', sub: '変数・たし算とかけ算', skin: 'factory' },
    { ch: 8, name: '座標', sub: 'x と z・みんな同じプログラム', skin: 'sky' },
    { ch: 9, name: '割り算と余り', sub: '割り算・余り・合図', skin: 'ocean' },
    { ch: 10, name: '関数', sub: '関数・引数・3台いっしょ', skin: 'castle' },
    { ch: 11, name: '並んだ数', sub: '全部足す・一番大きい・探す', skin: 'library' },
    { ch: 12, name: '数当て', sub: 'もっと大きい？小さい？・半分ずつ', skin: 'cave' },
    { ch: 13, name: '並べかえ', sub: '比べて入れかえる', skin: 'city' },
    { ch: 14, name: '再帰', sub: '自分を呼ぶ関数', skin: 'space' },
    { ch: 15, name: 'AIラボ', sub: '一番近い仲間・境目を学ぶ', skin: 'lab', extra: true },
    { ch: 16, name: '4次元', sub: 'となりの世界へ', skin: 'hyper', extra: true },
    { ch: 17, name: 'あんごう', sub: 'ずらし暗号・公開かぎ暗号', skin: 'vault', extra: true }
  ];

  var STAGES = [
    {
      id: '1-1', ch: 1, name: 'まっすぐ', robot: 'carrier',
      h: ['121', '121', '121', '121', '121', '111'],
      start: [1, 4, 0], goal: [1, 1], clear: ['goal'],
      palette: ['fwd'],
      initial: [['fwd', 1]],
      model: [['fwd', 3]],
      intro: '「前に進む」の数をかえて、光っているゴールまで進もう。数のところをタップすると、選べるよ。'
    },
    {
      id: '1-2', ch: 1, name: '曲がる', robot: 'carrier',
      h: ['11111', '12221', '12111', '12111', '12111', '11111'],
      start: [1, 4, 0], goal: [3, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left'],
      model: [['fwd', 3], ['right'], ['fwd', 2]],
      intro: '曲がるときは「右を向く」「左を向く」。下に並んだブロックをタップすると、プログラムに入るよ。'
    },
    {
      id: '1-3', ch: 1, name: 'S字', robot: 'carrier',
      h: ['11111', '11121', '11121', '12221', '12111', '12111', '11111'],
      start: [1, 5, 0], goal: [3, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left'],
      model: [['fwd', 2], ['right'], ['fwd', 2], ['left'], ['fwd', 2]],
      intro: '右と左を組み合わせて、S字の道を進もう。'
    },
    {
      id: '1-4', ch: 1, name: '段差', robot: 'carrier',
      h: ['1461', '1361', '1311', '1311', '1211', '1211', '1211', '1111'],
      start: [1, 6, 0], goal: [1, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump'],
      initial: [['fwd', 2], ['fwd', 1], ['fwd', 2], ['jump']],
      model: [['fwd', 2], ['jump'], ['fwd', 2], ['jump']],
      intro: '段差は「ジャンプ」で1だん上れる。まちがっているブロックをタップして消し、ジャンプを入れよう。ゴールが見えないときは、画面を指でなぞるか ↻ でカメラをまわそう。2本指で広げると大きく見えるよ。'
    },
    {
      id: '1-5', ch: 1, name: '荷物', robot: 'carrier',
      h: ['1111111', '1111111', '1211111', '1222221', '1211111', '1211111', '1111111'],
      start: [1, 5, 0], cargos: [[1, 2]], targets: [[5, 3]], clear: ['cargo'],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop'],
      initial: [['fwd', 2], ['pick'], ['right'], ['fwd', 3]],
      model: [['fwd', 2], ['pick'], ['right'], ['fwd', 3], ['drop']],
      intro: '「持つ」で前の荷物を持ち、「下ろす」で前に下ろす。荷物を光る場所へ運ぼう。'
    },
    {
      id: '1-6', ch: 1, name: 'チャレンジ：二つの荷物', robot: 'carrier', challenge: true,
      h: ['111111', '111111', '111111', '113111', '113331', '112111', '112111', '111111'],
      start: [2, 6, 0], cargos: [[2, 5], [3, 4]], targets: [[2, 3], [4, 4]], clear: ['cargo'],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop'],
      required: 'short',
      model: [['pick'], ['fwd', 1], ['jump'], ['drop'], ['right'], ['pick'], ['fwd', 1], ['drop']],
      intro: 'チャレンジ！ 荷物を2つとも光る場所へ運ぼう。ここは「短い」バッジを取らないとクリアにならないよ。'
    },
    {
      id: '2-1', ch: 2, name: '階段', robot: 'carrier',
      h: ['...', '.b.', '.a.', '.9.', '.8.', '.7.', '.6.', '.5.', '.4.', '.3.', '.2.', '.1.', '...'],
      start: [1, 11, 0], goal: [1, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      initial: [['rep', 5, [['jump']]]],
      model: [['rep', 10, [['jump']]]],
      intro: '「くり返す」の中に入れたブロックは、決めた回数だけくり返すよ。回数をかえてみよう。'
    },
    {
      id: '2-2', ch: 2, name: 'ギザギザ', robot: 'carrier',
      h: ['...11', '..11.', '.11..', '11...', '1....'],
      start: [0, 4, 0], goal: [4, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      model: [['rep', 4, [['fwd', 1], ['right'], ['fwd', 1], ['left']]]],
      intro: '同じ動きのくり返しを見つけて、「くり返す」でまとめよう。'
    },
    {
      id: 'b2', bug: true, ch: 2, name: 'バグ直し：ギザギザ', robot: 'carrier',
      h: ['11...', '.11..', '..11.', '...11', '....1'],
      start: [4, 4, 0], goal: [0, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      initial: [['rep', 4, [['fwd', 1], ['left'], ['fwd', 1], ['left']]]],
      model: [['rep', 4, [['fwd', 1], ['left'], ['fwd', 1], ['right']]]],
      intro: '🔧 バグ直し！ このプログラムには、まちがい（バグ）が1か所ある。「1ターン」で1つずつ動かして、どこでおかしくなるか見つけて直そう。'
    },
    {
      id: '2-3', ch: 2, name: '橋', robot: 'builder',
      h: ['222', '222', '222', '...', '...', '...', '222', '222'],
      start: [1, 6, 0], goal: [1, 2], clear: ['goal'], inventory: 5,
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'place'],
      initial: [['rep', 3, [['place', 'front'], ['fwd', 1]]], ['fwd', 1]],
      model: [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['fwd', 1]],
      intro: '工事ロボの登場！「置く」は前か、前の下にブロックを置ける。谷に橋をかけよう。'
    },
    {
      id: '2-4', ch: 2, name: '四角', robot: 'carrier',
      h: ['1111', '1221', '1221', '1111'],
      start: [0, 3, 0], switches: [[0, 0], [3, 0], [3, 3], [0, 3]], clear: ['switch'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      model: [['rep', 4, [['fwd', 3], ['right']]]],
      intro: '4つのスイッチを全部ふもう。スタートのすみのスイッチは、もどってきてふむよ。'
    },
    {
      id: '2-5', ch: 2, name: '土のかべ', robot: 'builder',
      h: ['...', '.1.', '.1.', '.1.', '.1.', '.1.', '.1.', '...'],
      extra: [[1, 1, 5, 'dirt'], [1, 1, 4, 'dirt'], [1, 1, 3, 'dirt'], [1, 1, 2, 'dirt']],
      start: [1, 6, 0], goal: [1, 2], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'dig'],
      initial: [['rep', 4, [['fwd', 1]]]],
      model: [['rep', 4, [['dig', 'front'], ['fwd', 1]]]],
      intro: '「こわす」で土のかべをこわせるよ。くり返すの中に「こわす」を入れよう。'
    },
    {
      id: '2-6', ch: 2, name: 'チャレンジ：とうのてっぺん', robot: 'builder', challenge: true,
      h: ['666', '...', '...', '...', '...', '4.4', '4.4', '222', '222'],
      m: ['sss', 'ggg', 'ggg', 'ggg', 'ggg', 'sgs', 'sgs', 'ggg', 'ggg'],
      extra: [[1, 3, 5, 'stone'], [1, 3, 6, 'stone']],
      start: [1, 7, 0], goal: [1, 0], clear: ['goal'], inventory: 8,
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'place', 'dig'],
      required: 'short',
      model: [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['rep', 3, [['place', 'front'], ['jump']]], ['jump']],
      intro: 'チャレンジ！ 橋と階段を作って、とうのてっぺんへ。トンネルの中ではジャンプできないよ。「短い」バッジが必要。'
    },
    /* ---------- 3章 武器 ---------- */
    {
      id: '3-1', ch: 3, name: 'ビームのプログラム', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 3]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack'], wpalette: ['energy'],
      ranges: { energy: [1, 3] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', 3]] },
      intro: '武器ロボの登場！「こうげき」すると、上の「⚡ビーム」タブのプログラムが動いて、ためたエネルギーの強さでビームが出るよ。岩の数（3）だけエネルギーをためよう。'
    },
    {
      id: '3-2', ch: 3, name: 'ぴったりクリスタル', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 12, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', 3]] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['rep', 4, [['energy', '+', 3]]]] },
      intro: 'クリスタルは、数とぴったり同じ強さでないとこわれない（岩とちがうところ）。1回でためられるのは3まで。「くり返す」で12を作ろう。'
    },
    {
      id: '3-3', ch: 3, name: '二つのクリスタル', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 9, 1], [6, 1, 9, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['rep', 2, [['attack'], ['fwd', 3]]]], weapon: [['rep', 3, [['energy', '+', 3]]]] },
      intro: 'ビームがとどくのは前の5マスまで。「⚡ビーム」タブのプログラムは、こうげきするたびに最初から動くよ。'
    },
    {
      id: '3-4', ch: 3, name: '敵が通る道', robot: 'carrier',
      h: ['11211', '11211', '22222', '11211', '22222', '11211', '11211'],
      start: [2, 6, 0], goal: [2, 0], clear: ['goal'],
      enemies: [{ t: 'normal', at: [0, 4], d: 1, path: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]] }, { t: 'normal', at: [4, 2], d: 3, path: [[4, 2], [3, 2], [2, 2], [1, 2], [0, 2]] }],
      palette: ['fwd', 'right', 'left', 'wait'],
      initial: [['fwd', 6]],
      model: [['fwd', 1], ['wait', 2], ['fwd', 2], ['wait', 2], ['fwd', 3]],
      intro: '敵が2ひき、いったりきたりしている。ぶつかったらおしまい。「待つ」で、通りすぎるのを待ってから進もう。1ターンずつ動かす「1ターン」ボタンも使ってみよう。'
    },
    {
      id: '3-5', ch: 3, name: '向かってくる敵', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      enemies: [{ t: 'normal', at: [6, 1], d: 3, hp: 8, path: [[6, 1], [5, 1], [4, 1], [3, 1], [2, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['wait', 1], ['attack'], ['fwd', 6]], weapon: [['rep', 3, [['energy', '+', 3]]]] },
      intro: '敵が向かってくる！ ビームは5マス先までしかとどかない。敵の強さは8。クリスタルとちがって、8より大きい強さでもたおせるよ。'
    },
    {
      id: 'n3a', ch: 3, name: '2台のロボット', practice: true,
      robots: [{ t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 1, 1] }],
      h: ['1111111', '222.222', '2222...'],
      start: [0, 1, 1], goals: [[6, 1, null, 1]], clear: ['goal'], inventory: 1,
      palette: { builder: ['fwd', 'right', 'left', 'place', 'rep'], carrier: ['fwd', 'right', 'left', 'rep'] },
      model: { r0: [['fwd', 2], ['left'], ['place', 'below']], r1: [['fwd', 6]] },
      intro: 'ロボットが2台！ 上のタブでロボットを切りかえて、それぞれのプログラムを作ろう。工事ロボが先に動いて、終わったら運ぶロボが動くよ。工事ロボで道のあなをうめて、運ぶロボをゴールへ。'
    },
    {
      id: '3-6', ch: 3, name: 'チャレンジ：橋をかけてこわせ', challenge: true,
      robots: [{ t: 'builder', at: [1, 2, 1] }, { t: 'weapon', at: [0, 1, 1] }],
      h: ['1111111', '22..222', '2222...'],
      start: [0, 1, 1], goals: [[6, 1, null, 1]], rocks: [[5, 1, 8, 1]], clear: ['goal'], inventory: 2,
      palette: { builder: ['fwd', 'right', 'left', 'jump', 'place', 'rep'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'rep'] }, wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['rep', 2, [['fwd', 1], ['left'], ['place', 'below'], ['right']]]], r1: [['attack'], ['fwd', 6]], weapon: [['rep', 4, [['energy', '+', 2]]]] },
      intro: 'チャレンジ！ 工事ロボが先に動いて、終わったら武器ロボが動く。工事ロボで谷に橋をかけて、武器ロボをゴールへ。'
    },
    /* ---------- 4章 建築 ---------- */
    {
      id: '4-1', ch: 4, name: 'かべを作る', robot: 'builder',
      h: ['1111', '1111', '1111', '1111'],
      start: [0, 2, 0], clear: ['build'], inventory: 6,
      build: [[0, 1, 1], [0, 2, 1], [1, 1, 1], [1, 2, 1], [2, 1, 1], [2, 2, 1]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      initial: [['place', 'front'], ['place', 'above']],
      model: [['rep', 3, [['place', 'front'], ['place', 'above'], ['right'], ['fwd', 1], ['left']]]],
      intro: '青いところにブロックを置いて、高さ2のかべを作ろう。「置く」の場所に「前の上」が増えたよ。'
    },
    {
      id: '4-2', ch: 4, name: 'コの字の橋', robot: 'builder',
      h: ['....', '.11.', '.11.', '2...'],
      start: [0, 3, 0], clear: ['build'], inventory: 9,
      build: [[0, 1, 2], [0, 1, 1], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [3, 1, 1], [3, 1, 2], [3, 1, 3]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 3, [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['right']]]],
      intro: '「くり返す」の中に「くり返す」を入れられるよ。同じ形の3つの辺を見つけよう。'
    },
    {
      id: '4-3', ch: 4, name: '二つの橋', robot: 'builder',
      h: ['222', '...', '...', '...', '...', '222'],
      start: [0, 5, 0], clear: ['build'], inventory: 8,
      build: [[0, 1, 4], [0, 1, 3], [0, 1, 2], [0, 1, 1], [2, 1, 1], [2, 1, 2], [2, 1, 3], [2, 1, 4]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 2, [['rep', 4, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 2], ['right']]]],
      intro: '行って、曲がって、もどってくる。2本の橋を、くり返しの中のくり返しで作ろう。'
    },
    {
      id: '4-4', ch: 4, name: '階段を作る', robot: 'builder',
      h: ['.7.', '.7.', '.7.', '...', '...', '...', '.4.', '.4.', '...', '...', '...', '.1.'],
      start: [1, 11, 0], goal: [1, 1], clear: ['goal'], inventory: 6,
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 2, [['rep', 3, [['place', 'front'], ['jump']]], ['fwd', 2]]]],
      intro: '前にブロックを置いてジャンプすると、1だん上れる。階段を作って、高いところのゴールへ。'
    },
    {
      id: '4-5', ch: 4, name: 'マグマのわな', robot: 'builder',
      h: ['222222', '222222', '121111', '222222', '222222'],
      start: [4, 1, 3], goal: [1, 4], clear: ['enemies', 'goal'], inventory: 1,
      magma: { pool: [[0, 1, 2]], max: 6 },
      enemies: [{ t: 'normal', at: [5, 2], d: 3, path: [[5, 2], [4, 2], [3, 2], [2, 2]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['fwd', 3], ['left'], ['dig', 'below'], ['wait', 1], ['place', 'below'], ['fwd', 3]],
      intro: '工事ロボは武器を持っていない。土をこわしてマグマを流し、みぞの敵をたおそう。マグマにはブロックを置ける。流れたマグマは3ターンで固まって岩になる。ロボットがマグマに入るとおしまい。'
    },
    {
      id: 'n4a', ch: 4, name: '横を向いてかべを作る', robot: 'builder', practice: true,
      h: ['111', '111', '111', '111'],
      start: [0, 3, 0], clear: ['build'], inventory: 6,
      build: [[1, 1, 3], [1, 2, 3], [1, 1, 2], [1, 2, 2], [1, 1, 1], [1, 2, 1]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 3, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]]],
      intro: 'かべの横を歩きながら作ろう。右を向いて「置く［前］」「置く［前の上］」、左を向いてもとの向きにもどしたら1歩進む。これを「くり返す」でまとめよう。'
    },
    {
      id: 'n4b', ch: 4, name: 'L字のかべ', robot: 'builder', practice: true,
      h: ['11111', '11111', '11111', '11111'],
      start: [0, 3, 0], clear: ['build'], inventory: 8,
      build: [[1, 1, 3], [1, 2, 3], [1, 1, 2], [1, 2, 2], [1, 1, 1], [1, 2, 1], [2, 1, 1], [2, 2, 1]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      initial: [['rep', 2, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]]],
      model: [['rep', 2, [['rep', 2, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1]]]],
      intro: '角のあるかべ。1つの辺は、入っている「くり返す」で作れる。辺を作ったら、角を外がわから回りこむ（前に進む・右を向く・前に進む）。それを、もう1つの「くり返す」で囲もう。'
    },
    {
      id: '4-6', ch: 4, name: 'チャレンジ：きょてんを作る', robot: 'builder', challenge: true,
      h: ['11111', '11111', '11111', '11111', '11111'],
      start: [0, 3, 0], clear: ['base'], inventory: 16,
      base: { x0: 1, z0: 1, w: 3, d: 3, y: 1, h: 2 },
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 4, [['rep', 2, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1]]]],
      intro: 'チャレンジ！ 真ん中のマスをかこむ、高さ2のかべのきょてんを作ろう。出入り口は1つだけ（かどではないところ）。'
    },
    /* ---------- 5章 もしも ---------- */
    {
      id: '5-1', ch: 5, name: '矢印で曲がる', robot: 'carrier',
      h: ['11111', '22222', '21112', '21212', '21212', '21222', '21111'],
      start: [0, 6, 0], goal: [2, 3], clear: ['goal'],
      marks: [[0, 1, 'R'], [4, 1, 'R'], [4, 5, 'R'], [2, 5, 'R']],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if'], conds: ['mark:R'],
      ranges: { rep: [1, 20] },
      initial: [['rep', 17, [['fwd', 1]]]],
      model: [['rep', 17, [['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']]]]]],
      intro: '「もし〜なら」の中のブロックは、その時だけ動くよ。1マス進むたびに、足もとが右矢印なら右を向こう。'
    },
    {
      id: '5-2', ch: 5, name: '右と左', robot: 'carrier',
      h: ['1111111', '1111222', '1122211', '1121111', '2221111', '2111111', '2111111'],
      start: [0, 6, 0], goal: [6, 1], clear: ['goal'],
      marks: [[0, 4, 'R'], [2, 4, 'L'], [2, 2, 'R'], [4, 2, 'L'], [4, 1, 'R']],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if'], conds: ['mark:R', 'mark:L'],
      ranges: { rep: [1, 20] },
      model: [['rep', 12, [['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']], [['if', ['?', 'mark', 'L'], [['left']]]]]]]],
      intro: '右矢印と左矢印がある。「もし〜なら」の「ちがうなら」も使えるよ。'
    },
    {
      id: '5-3', ch: 5, name: 'かべで曲がる', robot: 'carrier',
      h: ['2222222', '2111112', '2122212', '2121212', '2121212', '2121112', '2222222'],
      m: ['sssssss', 'sgggggs', 'sgsssgs', 'sgsgsgs', 'sgsgsgs', 'sgsgggs', 'sssssss'],
      start: [1, 5, 0], goal: [3, 3], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if'], conds: ['wallF'],
      ranges: { rep: [1, 20] },
      model: [['rep', 20, [['if', '?wallF', [['right']], [['fwd', 1]]]]]],
      intro: '前がかべなら右を向く、ちがうなら前に進む。これをくり返すだけで、うずまきの道を進めるかな。'
    },
    {
      id: 'n5a', ch: 5, name: '矢印の場所が3パターン', robot: 'carrier', practice: true,
      h: ['.....', '.....', '.....', '.....', '22222', '2....'],
      start: [0, 5, 0], goal: [4, 4], clear: ['goal'],
      marks: [[0, 4, 'R']],
      tests: [
        { h: ['.....', '.....', '.....', '.....', '22222', '2....'], marks: [[0, 4, 'R']], goal: [4, 4] },
        { h: ['.....', '.....', '22222', '2....', '2....', '2....'], marks: [[0, 2, 'R']], goal: [4, 2] },
        { h: ['.....', '2222.', '2....', '2....', '2....', '2....'], marks: [[0, 1, 'R']], goal: [3, 1] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if'], conds: ['mark:R'],
      ranges: { rep: [1, 20] },
      model: [['rep', 8, [['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']]]]]],
      intro: '矢印の場所が3パターンある（左上の「パターン」で見くらべられる）。実行すると3つを順に動かして、全部ゴールできたらクリア。同じプログラムでどれでも動くように「もし」を使おう。'
    },
    {
      id: 'n5b', ch: 5, name: '比べてためる', robot: 'weapon', practice: true,
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[2, 1, 6, 1], [4, 1, 12, 1]],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'if'], conds: ['cmp'], vals: ['hp'],
      ranges: { energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      initial: { r0: [['rep', 2, [['attack'], ['fwd', 2]]], ['fwd', 2]], weapon: [] },
      model: { r0: [['rep', 2, [['attack'], ['fwd', 2]]], ['fwd', 2]], weapon: [['if', ['=', '@hp', 12], [['rep', 4, [['energy', '+', 3]]]], [['rep', 2, [['energy', '+', 3]]]]]] },
      intro: 'クリスタルは6と12。ビームのプログラムは、こうげきのたびに最初から動く。「もし」の条件で「比べる…」をえらぶと「前の強さ ＝ 12」のように数を比べられる。強さで、ためる数を分けよう。'
    },
    {
      id: '5-4', ch: 5, name: 'どっちのクリスタル？', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[2, 1, 6, 1], [4, 1, 12, 1], [6, 1, 6, 1]],
      tests: [{ rocks: [[2, 1, 6, 1], [4, 1, 12, 1], [6, 1, 6, 1]] }, { rocks: [[2, 1, 12, 1], [4, 1, 12, 1], [6, 1, 6, 1]] }, { rocks: [[2, 1, 6, 1], [4, 1, 6, 1], [6, 1, 12, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'if'], conds: ['cmp'], vals: ['hp'],
      ranges: { energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: { r0: [['rep', 3, [['attack'], ['fwd', 2]]]], weapon: [['if', ['=', '@hp', 12], [['rep', 4, [['energy', '+', 3]]]], [['rep', 2, [['energy', '+', 3]]]]]] },
      intro: 'クリスタルは6か12。並び方は3パターンあって、どれでもクリアできるプログラムが必要。「⚡ビーム」タブで「もし 前の強さ＝12 なら」を使おう。'
    },
    {
      id: '5-5', ch: 5, name: '見はりの敵', robot: 'weapon',
      h: ['111111111', '222222222', '111111111'],
      start: [0, 1, 1], goal: [8, 1], clear: ['goal'],
      enemies: [{ t: 'swarm', at: [3, 1], d: 3 }, { t: 'swarm', at: [7, 1], d: 3 }],
      tests: [{ enemies: [{ t: 'swarm', at: [3, 1], d: 3 }, { t: 'swarm', at: [7, 1], d: 3 }] }, { enemies: [{ t: 'swarm', at: [2, 1], d: 3 }, { t: 'swarm', at: [4, 1], d: 3 }] }, { enemies: [{ t: 'swarm', at: [6, 1], d: 3 }, { t: 'swarm', at: [8, 1], d: 3 }] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if'], wpalette: ['energy', 'rep'], conds: ['enemyF'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['rep', 10, [['if', '?enemyF', [['attack']], [['fwd', 1]]]]]], weapon: [['energy', '+', 2]] },
      intro: '見はりの敵（強さ2）がいる。いる場所は3パターン。「もし 前に敵がいる なら こうげき、ちがうなら進む」を使おう。'
    },
    {
      id: 'b5', bug: true, ch: 5, name: 'バグ直し：角のクリスタル', robot: 'weapon',
      h: ['1111111', '1222221', '1211121', '1211121', '1222221', '1211111', '1211111'],
      start: [1, 6, 0], goal: [5, 4], clear: ['goal'],
      marks: [[1, 1, 'R'], [5, 1, 'R']],
      rocks: [[1, 4, 6, 1], [2, 1, 6, 1], [5, 2, 6, 1]],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if'], wpalette: ['energy', 'rep'], conds: ['rockF', 'mark:R'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5] },
      initial: { r0: [['rep', 16, [['if', '?rockF', [['attack']]], ['if', ['?', 'mark', 'R'], [['right']]], ['fwd', 1]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      model: { r0: [['rep', 16, [['if', '?rockF', [['attack']]], ['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      intro: '🔧 バグ直し！ 角を曲がったところで、ロボットがおかしな動きをする。「1ターン」で動かして、「もし」が ✓ になるか ✗ になるかを見ながら、どこがおかしいか見つけよう。1か所直せばいいよ。'
    },
    {
      id: '5-6', ch: 5, name: 'チャレンジ：さばくのいせき', robot: 'weapon', challenge: true,
      h: ['1111111', '1222221', '1211121', '1211121', '1222221', '1211111', '1211111'],
      start: [1, 6, 0], goal: [5, 4], clear: ['goal'],
      marks: [[1, 1, 'R'], [5, 1, 'R']],
      rocks: [[1, 3, 6, 1], [3, 1, 9, 1], [5, 3, 6, 1]],
      tests: [{ rocks: [[1, 3, 6, 1], [3, 1, 9, 1], [5, 3, 6, 1]] }, { rocks: [[1, 4, 9, 1], [4, 1, 9, 1], [5, 2, 6, 1]] }, { rocks: [[1, 2, 6, 1], [2, 1, 6, 1], [5, 2, 9, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if'], wpalette: ['energy', 'rep', 'if'], conds: ['rockF', 'mark:R', 'cmp'], vals: ['hp'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: { r0: [['rep', 16, [['if', '?rockF', [['attack']], [['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']]]]]]]], weapon: [['if', ['=', '@hp', 9], [['rep', 3, [['energy', '+', 3]]]], [['rep', 2, [['energy', '+', 3]]]]]] },
      intro: 'チャレンジ！ 道をふさぐクリスタル（6か9）をこわしながら、矢印で曲がってゴールへ。クリスタルの場所は3パターン。「ちがうなら」の中に、もう1つ「もし」を入れてみよう。'
    },
    /* ---------- 6章 〜の間 ---------- */
    {
      id: '6-1', ch: 6, name: 'がけの手前で止まる', robot: 'carrier',
      h: ['........', '2222....', '...2....', '...2....'],
      start: [0, 1, 1], goal: [3, 3], clear: ['goal'],
      tests: [
        { h: ['........', '2222....', '...2....', '...2....'], goal: [3, 3] },
        { h: ['........', '222222..', '.....2..', '.....2..'], goal: [5, 3] },
        { h: ['........', '22222222', '.......2', '.......2'], goal: [7, 3] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['holeF', 'pathF'],
      model: [['while', ['not', '?holeF'], [['fwd', 1]]], ['right'], ['fwd', 2]],
      intro: '道の長さが3パターンある。「〜の間くり返す」は、条件が合っている間ずっとくり返すよ。がけの手前まで進んだら、右に曲がってゴールへ。'
    },
    {
      id: '6-2', ch: 6, name: '曲がり角まで', robot: 'carrier',
      h: ['111112', '112222', '112111', '222111'],
      start: [0, 3, 1], goal: [5, 0], clear: ['goal'],
      tests: [
        { h: ['111112', '112222', '112111', '222111'], start: [0, 3, 1], goal: [5, 0] },
        { h: ['11112', '11112', '11112', '11122', '22221'], start: [0, 4, 1], goal: [4, 0] },
        { h: ['1112', '1112', '1222', '1211', '1211', '2211'], start: [0, 5, 1], goal: [3, 0] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['pathF', 'holeF'],
      model: [['rep', 2, [['while', '?pathF', [['fwd', 1]]], ['left'], ['while', '?pathF', [['fwd', 1]]], ['right']]]],
      intro: '曲がるまでの長さがパターンごとにちがう。「前に道がある」の間「前に進む」をくり返して、曲がり角まで進もう。'
    },
    {
      id: 'b6', bug: true, ch: 6, name: 'バグ直し：落ちるロボット', robot: 'carrier',
      h: ['........', '22222...', '....2...', '....2...'],
      start: [0, 1, 1], goal: [4, 3], clear: ['goal'],
      tests: [
        { h: ['........', '22222...', '....2...', '....2...'], goal: [4, 3] },
        { h: ['........', '222.....', '..2.....', '..2.....'], goal: [2, 3] },
        { h: ['........', '2222222.', '......2.', '......2.'], goal: [6, 3] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['wallF', 'holeF', 'pathF'],
      initial: [['while', ['not', '?wallF'], [['fwd', 1]]], ['right'], ['fwd', 2]],
      model: [['while', ['not', '?holeF'], [['fwd', 1]]], ['right'], ['fwd', 2]],
      intro: '🔧 バグ直し！ がけの手前で止まって右へ曲がるはずが、落ちてしまう。「1ターン」で動かして、「〜の間」の ✓ ✗ を見てみよう。条件を1つ直せばいいよ。'
    },
    {
      id: '6-3', ch: 6, name: 'ためつづける武器', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'], rocks: [[3, 1, 12, 1]],
      tests: [{ rocks: [[3, 1, 12, 1]] }, { rocks: [[3, 1, 6, 1]] }, { rocks: [[3, 1, 9, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'if', 'while'], conds: ['cmp'], vals: ['energy', 'hp'],
      ranges: { energy: [1, 3], wrep: [1, 3], cmp: [0, 20] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] },
      intro: 'クリスタルの数は12・6・9の3パターン。「エネルギー ＜ 前の強さ」の間「ためる」をくり返して、どれにもぴったり合わせよう。'
    },
    {
      id: '6-4', ch: 6, name: 'わたれるまで待つ', robot: 'carrier',
      h: ['11211', '11211', '22222', '11211', '22222', '11211', '11211'],
      start: [2, 6, 0], goal: [2, 0], clear: ['goal'],
      enemies: [{ t: 'normal', at: [0, 4], d: 1, path: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]] }, { t: 'normal', at: [4, 2], d: 3, path: [[4, 2], [3, 2], [2, 2], [1, 2], [0, 2]] }],
      tests: [
        { enemies: [{ t: 'normal', at: [0, 4], d: 1, path: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]] }, { t: 'normal', at: [4, 2], d: 3, path: [[4, 2], [3, 2], [2, 2], [1, 2], [0, 2]] }] },
        { enemies: [{ t: 'normal', at: [4, 4], d: 3, path: [[4, 4], [3, 4], [2, 4], [1, 4], [0, 4]] }, { t: 'normal', at: [0, 2], d: 1, path: [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], wait: 2 }] },
        { enemies: [{ t: 'normal', at: [2, 4], d: 1, path: [[2, 4], [3, 4], [4, 4]] }, { t: 'normal', at: [0, 2], d: 1, path: [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], wait: 3 }] }
      ],
      palette: ['fwd', 'right', 'left', 'wait', 'rep', 'if', 'while', 'until'], conds: ['safeF'],
      model: [['fwd', 1], ['until', '?safeF'], ['fwd', 2], ['until', '?safeF'], ['fwd', 3]],
      intro: '敵の動き方は3パターン。「〜まで待つ」を使えば、前が安全になるまで待てるよ。'
    },
    {
      id: 'm6a', ch: 6, name: 'マグマをくんで流す', robot: 'carrier',
      h: ['222222222', '122222221', '111111111', '222222222'],
      start: [4, 1, 3], clear: ['enemies'],
      magma: { pool: [[0, 1, 1], [8, 1, 1]], max: 2, jar: 5 },
      enemies: [{ t: 'normal', at: [2, 2], d: 1, path: [[2, 2], [3, 2]] }, { t: 'normal', at: [6, 2], d: 3, path: [[6, 2], [5, 2]] }],
      palette: ['fwd', 'right', 'left', 'pick', 'drop', 'wait', 'rep'],
      model: [['fwd', 3], ['pick'], ['left'], ['drop'], ['left'], ['fwd', 6], ['pick'], ['right'], ['drop']],
      ng: [[[['right'], ['right'], ['fwd', 3], ['pick'], ['right'], ['drop']], '自分の前の高いところに流す（自分にかかる）'], [[['fwd', 3], ['pick'], ['left'], ['drop']], 'かたほうだけ']],
      intro: '運ぶロボは「持つ」でマグマをつぼにくめる。「下ろす」と、そこがマグマだまりになってマグマが広がり、流れたマグマは3ターンで固まって岩になる。下のみぞに流せば、自分のいる高いところには来ない。同じ高さに流すと、自分にかかってしまうよ。'
    },
    {
      id: 'm6b', ch: 6, name: '空飛ぶ敵', robot: 'weapon',
      h: ['1111111', '1111111', '1111111', '1111111', '1111111', '1111111', '1111111'],
      start: [3, 3, 0], clear: ['enemies'],
      magma: { pool: [[2, 1, 2], [3, 1, 2], [4, 1, 2], [2, 1, 3], [4, 1, 3], [2, 1, 4], [3, 1, 4], [4, 1, 4]], max: 8 },
      enemies: [{ t: 'fly', at: [6, 3], d: 3, path: [[6, 3], [5, 3], [4, 3]] }, { t: 'fly', at: [3, 0], d: 2, path: [[3, 0], [3, 1], [3, 2]], wait: 6 }],
      tests: [
        { enemies: [{ t: 'fly', at: [6, 3], d: 3, path: [[6, 3], [5, 3], [4, 3]] }, { t: 'fly', at: [3, 0], d: 2, path: [[3, 0], [3, 1], [3, 2]], wait: 6 }] },
        { enemies: [{ t: 'fly', at: [3, 6], d: 0, path: [[3, 6], [3, 5], [3, 4]] }, { t: 'fly', at: [0, 3], d: 1, path: [[0, 3], [1, 3], [2, 3]], wait: 6 }] },
        { enemies: [{ t: 'fly', at: [0, 3], d: 1, path: [[0, 3], [1, 3], [2, 3]] }, { t: 'fly', at: [6, 3], d: 3, path: [[6, 3], [5, 3], [4, 3]], wait: 7 }] }
      ],
      palette: ['right', 'left', 'attack', 'wait', 'rep', 'if', 'while', 'until'], conds: ['enemyF'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      initial: { weapon: [['energy', '+', 3]] },
      model: { r0: [['rep', 12, [['if', '?enemyF', [['attack']], [['right']]]]]], weapon: [['rep', 2, [['energy', '+', 2]]]] },
      ng: [[{ r0: [['rep', 12, [['attack']]]], weapon: [['rep', 2, [['energy', '+', 2]]]] }, '向きをかえない'], [{ r0: [['attack'], ['attack'], ['right'], ['attack'], ['attack']], weapon: [['rep', 2, [['energy', '+', 2]]]] }, '決まった向きだけ']],
      intro: 'マグマの上を、空飛ぶ敵が行ったり来たりしている。空飛ぶ敵はマグマに落ちないので、うってたおすしかない。どこにいるかは3パターン。前に敵がいたらこうげき、いなかったら向きをかえる、をくり返そう。空飛ぶ敵の強さは4。「⚡ビーム」タブで、1回でたおせる強さにしておくと、にげられないよ。'
    },
    {
      id: 'n6a', ch: 6, name: '小さな迷路', robot: 'carrier', practice: true,
      h: ['22212', '21212', '21222', '21112', '22212'],
      start: [0, 4, 1], goal: [4, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['pathF', 'atGoal'],
      ranges: { rep: [1, 20] },
      model: [['while', ['not', '?atGoal'], [['right'], ['while', ['not', '?pathF'], [['left']]], ['fwd', 1]]]],
      intro: '小さな迷路。右手をかべにつけたまま歩くと、いつか出口に着くんだって。「右を向いて、前に道がない間 左を向いて、1歩進む」を、ゴールに着くまでくり返そう。行き止まりでもちゃんともどってこられるかな。'
    },
    {
      id: '6-5', ch: 6, name: '迷路', robot: 'carrier',
      h: ['2222222', '2121112', '2122212', '2111212', '2221212', '1111212', '2222212'],
      start: [0, 6, 1], goal: [6, 0], clear: ['goal'],
      tests: [
        { h: ['2222222', '2121112', '2122212', '2111212', '2221212', '1111212', '2222212'] },
        { h: ['2221222', '2111212', '2122212', '2121112', '2222212', '1111112', '2222222'] },
        { h: ['2222222', '2111211', '2221222', '1111212', '2221212', '2121112', '2122222'] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['pathF', 'atGoal'],
      ranges: { rep: [1, 20] },
      model: [['while', ['not', '?atGoal'], [['right'], ['while', ['not', '?pathF'], [['left']]], ['fwd', 1]]]],
      intro: '迷路は3パターン。右手をかべにつけたまま歩くと、いつか出口に着くんだって。「右を向いて、道がない間左を向いて、1歩進む」をゴールに着くまでくり返そう。'
    },
    {
      id: '6-6', ch: 6, name: 'チャレンジ：守りのとう', robot: 'weapon', challenge: true,
      h: ['1111112111111', '1111112111111', '1111112111111', '1111112111111', '1111112111111', '1111112111111', '2222222222222', '1111112111111', '1111112111111', '1111112111111', '1111112111111', '1111112111111', '1111112111111'],
      start: [6, 6, 0], clear: ['enemies'],
      enemies: [
          { t: 'normal', at: [6, 0], d: 2, path: [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6]] },
          { t: 'swarm', at: [12, 6], d: 3, path: [[12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [7, 6], [6, 6]], wait: 2 },
          { t: 'normal', at: [6, 12], d: 0, path: [[6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6]], wait: 4 },
          { t: 'swarm', at: [0, 6], d: 1, path: [[0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]], wait: 6 }
        ],
      tests: [
        { enemies: [
          { t: 'normal', at: [6, 0], d: 2, path: [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6]] },
          { t: 'swarm', at: [12, 6], d: 3, path: [[12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [7, 6], [6, 6]], wait: 2 },
          { t: 'normal', at: [6, 12], d: 0, path: [[6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6]], wait: 4 },
          { t: 'swarm', at: [0, 6], d: 1, path: [[0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]], wait: 6 }
        ] },
        { enemies: [
          { t: 'swarm', at: [0, 6], d: 1, path: [[0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]] },
          { t: 'normal', at: [6, 12], d: 0, path: [[6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6]], wait: 3 },
          { t: 'normal', at: [12, 6], d: 3, path: [[12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [7, 6], [6, 6]], wait: 7 },
          { t: 'swarm', at: [6, 0], d: 2, path: [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6]], wait: 11 }
        ] },
        { enemies: [
          { t: 'normal', at: [6, 12], d: 0, path: [[6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6]] },
          { t: 'swarm', at: [6, 0], d: 2, path: [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6]], wait: 2 },
          { t: 'normal', at: [0, 6], d: 1, path: [[0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]], wait: 5 },
          { t: 'swarm', at: [12, 6], d: 3, path: [[12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [7, 6], [6, 6]], wait: 8 }
        ] }
      ],
      palette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep', 'if', 'while', 'until'], wpalette: ['energy', 'rep'], conds: ['enemyF', 'enemyLeft'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['while', '?enemyLeft', [['while', ['not', '?enemyF'], [['right']]], ['attack']]]], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      intro: 'チャレンジ！ 4つの方向から敵がやってくる。前に敵がいなければ向きをかえ、いたらこうげき。敵が残っている間、これをくり返そう。'
    },
    /* ---------- 7章 変数 ---------- */
    {
      id: '7-1', ch: 7, name: 'はこの数を覚える', robot: 'carrier', stopGoal: true,
      h: ['11111111', '11111111', '12111111', '12222222', '11111111'],
      start: [1, 3, 0], cargos: [[1, 2, 3]], goal: [4, 3], clear: ['goal'],
      tests: [{ cargos: [[1, 2, 3]], goal: [4, 3] }, { cargos: [[1, 2, 5]], goal: [6, 3] }, { cargos: [[1, 2, 2]], goal: [3, 3] }],
      palette: ['fwd', 'right', 'left', 'set'], vars: ['apple'], toks: ['apple', '@box'],
      model: [['set', 'apple', '@box'], ['right'], ['fwd', 'apple']],
      intro: '変数「🍎りんご」は数を覚えておける箱。前のはこの数を覚えてから右を向き、その数だけ進んで、ゴールでぴったり止まろう。右を向くと、はこは前から見えなくなるよ。'
    },
    {
      id: '7-2', ch: 7, name: '数えて曲がる', robot: 'carrier', stopGoal: true,
      h: ['11111111', '11111111', '11111111', '22222222', '21111111', '21111111'],
      start: [0, 5, 0], goal: [2, 3], clear: ['goal'],
      tests: [{ h: ['11111111', '11111111', '11111111', '22222222', '21111111', '21111111'], goal: [2, 3] }, { h: ['11111111', '22222222', '21111111', '21111111', '21111111', '21111111'], goal: [4, 1] }, { h: ['11111111', '11111111', '22222222', '21111111', '21111111', '21111111'], goal: [3, 2] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add'], conds: ['pathF', 'wallF'], vars: ['apple'], toks: ['apple'],
      model: [['while', '?pathF', [['fwd', 1], ['add', 'apple', 1]]], ['right'], ['fwd', 'apple']],
      intro: '1歩進むたびに🍎りんごに1を足すと、歩いた数を数えられる。曲がったあと、同じ数だけ進んで止まろう。'
    },
    {
      id: '7-3', ch: 7, name: 'だんだん長く', robot: 'carrier',
      h: ['.........', '.2222222.', '.2.......', '.2.222...', '.2.2.2...', '.2...2...', '.22222...', '.........'],
      start: [3, 4, 0], goal: [7, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'rep', 'set', 'add'], vars: ['apple'], toks: ['apple'],
      model: [['rep', 6, [['add', 'apple', 1], ['fwd', 'apple'], ['right']]]],
      intro: '1マス、2マス、3マス…と、だんだん長くなるうずまき。変数を「前に進む」の数に使ってみよう。'
    },
    {
      id: '7-4', ch: 7, name: 'つよくなる武器', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[2, 1, 3, 1], [4, 1, 6, 1], [6, 1, 9, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'set', 'add'], vars: ['apple'], toks: ['apple'],
      ranges: { energy: [1, 9], wrep: [1, 5] },
      model: { r0: [['rep', 3, [['attack'], ['fwd', 2]]]], weapon: [['add', 'apple', 3], ['energy', '+', 'apple']] },
      intro: 'クリスタルは3、6、9。変数は、こうげきのあとも数を覚えている。「⚡ビーム」タブで🍎りんごを増やしながら使おう。'
    },
    {
      id: '7-5', ch: 7, name: 'かけ算の武器', robot: 'weapon',
      h: ['111111111', '222222222', '111111111'],
      start: [0, 1, 1], goal: [8, 1], rocks: [[1, 1, 1, 1], [3, 1, 4, 1], [5, 1, 9, 1], [7, 1, 16, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'set', 'add'], vars: ['apple'], toks: ['apple'], ops: ['+', '×'],
      ranges: { energy: [1, 9], wrep: [1, 5] },
      model: { r0: [['rep', 4, [['attack'], ['fwd', 2]]]], weapon: [['add', 'apple', 1], ['energy', '+', ['×', 'apple', 'apple']]] },
      intro: '1、4、9、16。どんなきまりかな？ 数のところをタップすると「✎ 数を作る」で ＋ や × の計算を作れるよ。'
    },
    {
      id: '7-6', ch: 7, name: 'チャレンジ：ばいばいクリスタル', robot: 'weapon', challenge: true,
      h: ['11111111111', '22222222222', '11111111111'],
      start: [0, 1, 1], goal: [10, 1], rocks: [[1, 1, 2, 1], [3, 1, 4, 1], [6, 1, 8, 1], [10, 1, 16, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'set', 'add'], wpalette: ['energy', 'rep', 'set', 'add'], vars: ['apple', 'banana'], toks: ['apple', 'banana'], ops: ['+', '×'],
      ranges: { energy: [1, 9], wrep: [1, 5] },
      model: { r0: [['set', 'apple', 1], ['rep', 4, [['attack'], ['add', 'banana', 1], ['fwd', 'banana']]]], weapon: [['set', 'apple', ['×', 'apple', 2]], ['energy', '+', 'apple']] },
      intro: 'チャレンジ！ クリスタルは2、4、8、16（前の2倍）。間のマスも1、2、3、4とふえていく。変数を2つ使おう。'
    },
    /* ---------- 8章 座標 ---------- */
    {
      id: '8-1', ch: 8, name: 'x が5のところ', robot: 'carrier', stopGoal: true, coords: true,
      h: ['........', '22222222', '........'],
      start: [1, 1, 1], goal: [5, 1], clear: ['goal'],
      tests: [{ start: [1, 1, 1] }, { start: [0, 1, 1] }, { start: [3, 1, 1] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while'], conds: ['cmp', 'pathF'], toks: ['@x'],
      model: [['while', ['<', '@x', 5], [['fwd', 1]]]],
      intro: 'マスには「座標」という番号がある。横は x、たては z。スタートの場所が3パターンあるので、「ロボットのx ＜ 5 の間 進む」で x が5のところに止まろう。'
    },
    {
      id: '8-2', ch: 8, name: 'もくてきちへ', robot: 'carrier', stopGoal: true, coords: true,
      h: ['1111111', '1111111', '1111111', '1111111', '1111111', '1111111', '1111111'],
      start: [1, 5, 1], goal: [5, 1], clear: ['goal'],
      tests: [{ start: [1, 5, 1] }, { start: [3, 4, 1] }, { start: [0, 3, 1] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while'], conds: ['cmp'], toks: ['@x', '@z'],
      model: [['while', ['<', '@x', 5], [['fwd', 1]]], ['left'], ['while', ['>', '@z', 1], [['fwd', 1]]]],
      intro: 'ゴールは x=5、z=1。スタートの場所はパターンごとにちがう。まず x を合わせて、つぎに z を合わせよう。'
    },
    {
      id: '8-3', ch: 8, name: 'みんな同じプログラム', shared: true, stopGoal: true, coords: true,
      robots: [{ t: 'carrier', at: [0, 1, 1] }, { t: 'carrier', at: [0, 2, 1] }, { t: 'carrier', at: [0, 3, 1] }],
      h: ['.......', '2222222', '2222222', '2222222', '.......'],
      start: [0, 1, 1], goals: [[2, 1], [4, 2], [6, 3]], clear: ['goal'],
      palette: ['fwd', 'right', 'left'], toks: ['@x', '@z'], ops: ['+', '×'],
      model: [['fwd', ['×', '@z', 2]]],
      intro: '3台のロボットが、同じ1つのプログラムで同時に動く。ゴールは、それぞれ自分の z の2倍の x。「ロボットのz」は、ロボットごとにちがう数になるよ。'
    },
    {
      id: '8-4', ch: 8, name: '宝の地図', robot: 'carrier', stopGoal: true, coords: true,
      h: ['1111111', '1111111', '1111111', '1111111', '1111111', '1111111', '1111111'],
      start: [1, 6, 0], cargos: [[1, 5, 4], [2, 5, 2]], goal: [4, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 5, 4], [2, 5, 2]], goal: [4, 2] }, { cargos: [[1, 5, 6], [2, 5, 1]], goal: [6, 1] }, { cargos: [[1, 5, 3], [2, 5, 3]], goal: [3, 3] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set'], conds: ['cmp'], vars: ['apple', 'banana'], toks: ['apple', 'banana', '@box', '@boxR', '@x', '@z'],
      model: [['set', 'apple', '@box'], ['set', 'banana', '@boxR'], ['right'], ['while', ['<', '@x', 'apple'], [['fwd', 1]]], ['left'], ['while', ['>', '@z', 'banana'], [['fwd', 1]]]],
      intro: '前のはこは宝の x、右ななめ前のはこは z。2つの変数に覚えてから、宝の場所で止まろう。'
    },
    {
      id: '8-5', ch: 8, name: '座標におく', robot: 'carrier', coords: true,
      h: ['11111111', '11111111', '11111111', '11111111'],
      start: [0, 2, 0], cargos: [[0, 1, 4]], targets: [[4, 2]], clear: ['cargo'],
      tests: [{ cargos: [[0, 1, 4]], targets: [[4, 2]] }, { cargos: [[0, 1, 6]], targets: [[6, 2]] }, { cargos: [[0, 1, 3]], targets: [[3, 2]] }],
      palette: ['fwd', 'right', 'left', 'pick', 'drop', 'rep', 'if', 'while', 'set'], conds: ['cmp'], vars: ['apple'], toks: ['apple', '@box', '@x'], ops: ['+', '-'],
      model: [['set', 'apple', '@box'], ['pick'], ['right'], ['while', ['<', '@x', ['-', 'apple', 1]], [['fwd', 1]]], ['drop']],
      intro: '荷物に書いてある数が、おく場所の x。下ろすと1マス前に置かれるから、どこで止まればいいかな。'
    },
    {
      id: '8-6', ch: 8, name: 'チャレンジ：3台の武器ロボ', shared: true, stopGoal: true, coords: true, challenge: true,
      robots: [{ t: 'weapon', at: [0, 1, 1] }, { t: 'weapon', at: [0, 3, 1] }, { t: 'weapon', at: [0, 5, 1] }],
      h: ['1111111', '1111111', '1111111', '1111111', '1111111', '1111111', '1111111'],
      start: [0, 1, 1], goals: [[1, 0], [3, 0], [5, 0]], rocks: [[1, 1, 3, 1], [1, 3, 9, 1], [1, 5, 15, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep'], toks: ['@x', '@z'], ops: ['+', '×'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['attack'], ['fwd', '@z'], ['left'], ['fwd', '@z']], weapon: [['energy', '+', ['×', '@z', 3]]] },
      intro: 'チャレンジ！ 3台の武器ロボが同じプログラムで動く。クリスタルの数は「z の3ばい」。こわしたら、z と同じ数だけ進んで左へ。一番上の列のゴールで止まろう。'
    },
    /* ---------- 9章 割り算と余り ---------- */
    {
      id: '9-1', ch: 9, name: '真ん中で止まる', robot: 'carrier', stopGoal: true,
      h: ['.........', '2222222..', '.........'],
      start: [0, 1, 1], goal: [3, 1], clear: ['goal'],
      tests: [{ h: ['.........', '2222222..', '.........'], goal: [3, 1] }, { h: ['.........', '22222....', '.........'], goal: [2, 1] }, { h: ['.........', '222222222', '.........'], goal: [4, 1] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add'], conds: ['pathF', 'cmp'], vars: ['apple'], toks: ['apple'], ops: ['+', '-', '÷'],
      model: [['while', '?pathF', [['fwd', 1], ['add', 'apple', 1]]], ['right'], ['right'], ['fwd', ['÷', 'apple', 2]]],
      intro: '道のはしまで行って長さを数え、もどってちょうど真ん中で止まろう。「÷」は割り算。7÷2 のように割り切れないときは、余りをすてた 3 になるよ。'
    },
    {
      id: '9-2', ch: 9, name: 'はこの数ごとに', robot: 'builder', coords: true,
      h: ['1111111111111', '1111111111111', '1111111111111', '1111111111111'],
      start: [0, 2, 1], cargos: [[1, 3, 2]], clear: ['build'], inventory: 6,
      build: [[2, 1, 1], [4, 1, 1], [6, 1, 1], [8, 1, 1], [10, 1, 1], [12, 1, 1]],
      tests: [{ cargos: [[1, 3, 2]], build: [[2, 1, 1], [4, 1, 1], [6, 1, 1], [8, 1, 1], [10, 1, 1], [12, 1, 1]], inventory: 6 }, { cargos: [[1, 3, 3]], build: [[3, 1, 1], [6, 1, 1], [9, 1, 1], [12, 1, 1]], inventory: 4 }, { cargos: [[1, 3, 4]], build: [[4, 1, 1], [8, 1, 1], [12, 1, 1]], inventory: 3 }],
      palette: ['fwd', 'right', 'left', 'place', 'rep', 'if', 'while', 'set', 'add'], conds: ['cmp'], vars: ['apple', 'banana'], toks: ['apple', 'banana', '@boxR', '@x'], ops: ['+', '-', '÷', '%'],
      ranges: { rep: [1, 20] },
      model: [['set', 'apple', '@boxR'], ['rep', 12, [['fwd', 1], ['if', ['=', ['%', '@x', 'apple'], 0], [['left'], ['place', 'front'], ['right']]]]]],
      intro: '右ななめ前のはこの数ごとに、左がわに柱を立てよう。「余り」は、割り算の余り。x を数で割った余りが0なら、ちょうどその数ごとの場所だよ。'
    },
    {
      id: '9-3', ch: 9, name: 'レーザーのとびら', robot: 'carrier', coords: true,
      h: ['..........', '2222222222', '..........'],
      start: [1, 1, 1], goal: [9, 1], clear: ['goal'],
      lasers: [[4, 1, 3, 0], [7, 1, 2, 1]],
      tests: [{ start: [1, 1, 1] }, { start: [0, 1, 1] }, { start: [2, 1, 1] }],
      palette: ['fwd', 'right', 'left', 'wait', 'rep', 'if', 'while', 'until'], conds: ['cmp'], toks: ['@x', '@turn'], ops: ['+', '-', '%'],
      model: [['while', ['<', '@x', 3], [['fwd', 1]]], ['until', ['=', ['%', '@turn', 3], 0]], ['fwd', 3], ['until', ['=', ['%', '@turn', 2], 1]], ['fwd', 3]],
      intro: 'レーザーは、ターンの数を割った余りが決まった数のときだけ消える（上の「÷3 余り0」は、3で割って余り0のターン）。入ったときにレーザーが出ているとおしまい。スタートの場所は3パターン。'
    },
    {
      id: '9-4', ch: 9, name: '余りのクリスタル', robot: 'weapon', emax: 3,
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 10, 1]], clear: ['goal'],
      tests: [{ rocks: [[3, 1, 10, 1]] }, { rocks: [[3, 1, 8, 1]] }, { rocks: [[3, 1, 13, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'if', 'while', 'set'], conds: ['cmp'], vals: ['energy', 'hp'], vars: ['apple'], toks: ['apple', '@hp', '@energy'], ops: ['+', '-', '÷', '%'],
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['rep', ['÷', '@hp', 3], [['energy', '+', 3]]], ['energy', '+', ['%', '@hp', 3]]] },
      intro: '1回にためられるのは3まで。クリスタルは10・8・13の3パターン。たとえば 10 は「3が3個と、余り1」。割り算と余りで、ぴったりの強さを作ろう。'
    },
    {
      id: 'n9a', ch: 9, name: '同時に動く', mode: 'sim', practice: true,
      robots: [{ t: 'carrier', at: [0, 2, 1] }, { t: 'carrier', at: [2, 4, 0] }],
      h: ['..2..', '..2..', '22222', '..2..', '..2..'],
      start: [0, 2, 1], goals: [[4, 2, null, 0], [2, 0, null, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'wait', 'rep'],
      initial: { r0: [['fwd', 4]], r1: [['fwd', 4]] },
      model: { r0: [['fwd', 4]], r1: [['wait', 1], ['fwd', 4]] },
      intro: '2台が同時に動く！ 1ターンに2台とも1つずつ命令を進めるよ。同じマスに同時に入るとぶつかって、おしまい。「待つ」でタイミングをずらそう。'
    },
    {
      id: '9-5', ch: 9, name: '合図を出す', mode: 'sim', required: 'fast',
      robots: [{ t: 'builder', at: [2, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }],
      h: ['...........', '.........2.', '222222...22', '...........'],
      start: [0, 2, 1], goals: [[10, 2, null, 1]], clear: ['goal'], inventory: 3,
      tests: [{ robots: [{ t: 'builder', at: [2, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }, { robots: [{ t: 'builder', at: [4, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }, { robots: [{ t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }],
      palette: { builder: ['fwd', 'right', 'left', 'place', 'rep', 'if', 'while', 'wait', 'signal', 'waitSig'], carrier: ['fwd', 'right', 'left', 'rep', 'wait', 'signal', 'waitSig'] }, conds: ['pathF'], signals: ['red', 'blue'],
      model: { r0: [['while', '?pathF', [['fwd', 1]]], ['rep', 3, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['left'], ['fwd', 1], ['signal', 'red']], r1: [['waitSig', 'red'], ['fwd', 10]] },
      intro: '2台が同時に動く。工事ロボが橋をかけて、わきによけたら「合図」を出そう。運ぶロボは合図が来るまで待つ。工事ロボのスタートは3パターン。「速い」バッジ（3パターンの合計ターン）が必要。'
    },
    {
      id: '9-6', ch: 9, name: 'チャレンジ：レーザーとクリスタル', robot: 'weapon', emax: 3, coords: true, challenge: true,
      h: ['..........', '2222222222', '..........'],
      start: [0, 1, 1], goal: [9, 1], clear: ['goal'],
      lasers: [[4, 1, 3, 0]], rocks: [[7, 1, 11, 1]],
      tests: [{ start: [0, 1, 1], rocks: [[7, 1, 11, 1]] }, { start: [1, 1, 1], rocks: [[7, 1, 7, 1]] }, { start: [2, 1, 1], rocks: [[7, 1, 10, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep', 'if', 'while', 'until'], wpalette: ['energy', 'rep', 'if', 'while', 'set'], conds: ['cmp'], vals: ['energy', 'hp'], vars: ['apple'], toks: ['apple', '@x', '@turn', '@hp', '@energy'], ops: ['+', '-', '÷', '%'],
      model: { r0: [['while', ['<', '@x', 3], [['fwd', 1]]], ['until', ['=', ['%', '@turn', 3], 0]], ['fwd', 2], ['attack'], ['fwd', 4]], weapon: [['rep', ['÷', '@hp', 3], [['energy', '+', 3]]], ['energy', '+', ['%', '@hp', 3]]] },
      intro: 'チャレンジ！ レーザーをタイミングよくくぐって、クリスタル（11・7・10）をぴったりこわそう。スタートも3パターン。'
    },
    /* ---------- 10章 関数 ---------- */
    {
      id: '10-1', ch: 10, name: 'まとめて名前をつける', robot: 'carrier',
      h: ['..........', '.222.2222.', '...222..2.', '.....2....', '..........'],
      start: [1, 1, 1], goal: [8, 2], clear: ['goal'],
      funcs: [{ name: 'A', params: [] }],
      palette: ['fwd', 'right', 'left', 'rep', 'call'], fpalette: ['fwd', 'right', 'left', 'rep'],
      model: { r0: [['call', 'A'], ['call', 'A'], ['left'], ['call', 'A'], ['right'], ['call', 'A']], A: [['fwd', 2], ['right'], ['fwd', 1], ['left']] },
      intro: '何回も出てくる動きは「関数」にまとめて、名前をつけられる。上の「📦関数A」タブに中身を作って、「A を使う」で呼び出そう。'
    },
    {
      id: '10-2', ch: 10, name: '引数 n', robot: 'carrier',
      h: ['........', '.2222...', '....2...', '.2222...', '.2......', '.222222.', '......2.', '.222222.', '.2......', '.222....', '...2....', '.222....', '.2......', '.2......', '........'],
      start: [1, 1, 1], goal: [1, 13], clear: ['goal'],
      funcs: [{ name: 'A', params: ['n'] }],
      palette: ['fwd', 'right', 'left', 'rep', 'call'], fpalette: ['fwd', 'right', 'left', 'rep'],
      model: { r0: [['call', 'A', [3]], ['call', 'A', [5]], ['call', 'A', [2]]], A: [['fwd', 'n'], ['right'], ['fwd', 2], ['right'], ['fwd', 'n'], ['left'], ['fwd', 2], ['left']] },
      intro: '関数には数をわたせる（引数）。関数の中では、わたされた数を「n」で使えるよ。はばのちがう「コの字」を3回。'
    },
    {
      id: '10-3', ch: 10, name: '3台に同じ命令', mode: 'sim',
      robots: [{ t: 'builder', at: [1, 4, 0] }, { t: 'builder', at: [4, 4, 0] }, { t: 'builder', at: [7, 4, 0] }],
      h: ['1111111111', '1111111111', '1111111111', '1111111111', '1111111111', '1111111111'],
      start: [1, 4, 0], clear: ['build'], inventory: 12,
      build: [[1, 1, 3], [1, 2, 3], [2, 1, 3], [2, 2, 3], [4, 1, 3], [4, 2, 3], [5, 1, 3], [5, 2, 3], [7, 1, 3], [7, 2, 3], [8, 1, 3], [8, 2, 3]],
      funcs: [{ name: 'A', params: [] }],
      palette: ['fwd', 'right', 'left', 'place', 'rep', 'call'], fpalette: ['fwd', 'right', 'left', 'place', 'rep'], wheres: ['front', 'below', 'above'],
      model: { r0: [['call', 'A']], r1: [['call', 'A']], r2: [['call', 'A']], A: [['place', 'front'], ['place', 'above'], ['right'], ['fwd', 1], ['left'], ['place', 'front'], ['place', 'above']] },
      intro: '3台の工事ロボが同時に動く。関数は、どのロボットのプログラムからも使える。同じかべを3つ作ろう。'
    },
    {
      id: '10-4', ch: 10, name: '追いかけてくる敵', robot: 'weapon',
      h: ['......2......', '......2......', '......2......', '......2......', '......2......', '......2......', '2222222222222', '......2......', '......2......', '......2......', '......2......', '......2......', '......2......'],
      start: [6, 6, 0], clear: ['enemies'],
      enemies: [{t:  'chaser',  at:  [6,  0],  d:  2,  wait:  0},  {t:  'chaser',  at:  [12,  6],  d:  3,  wait:  2},  {t:  'chaser',  at:  [0,  6],  d:  1,  wait:  4}],
      tests: [{ enemies: [{t:  'chaser',  at:  [6,  0],  d:  2,  wait:  0},  {t:  'chaser',  at:  [12,  6],  d:  3,  wait:  2},  {t:  'chaser',  at:  [0,  6],  d:  1,  wait:  4}] }, { enemies: [{t:  'chaser',  at:  [0,  6],  d:  1,  wait:  0},  {t:  'chaser',  at:  [6,  12],  d:  0,  wait:  0},  {t:  'chaser',  at:  [12,  6],  d:  3,  wait:  0}] }, { enemies: [{t:  'chaser',  at:  [12,  6],  d:  3,  wait:  0},  {t:  'chaser',  at:  [6,  0],  d:  2,  wait:  1},  {t:  'chaser',  at:  [6,  12],  d:  0,  wait:  2}] }],
      funcs: [{ name: 'A', params: [] }],
      palette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'call'], fpalette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep', 'if', 'while', 'until'], wpalette: ['energy', 'rep'], conds: ['enemyF', 'enemyLeft'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['while', '?enemyLeft', [['call', 'A']]]], A: [['while', ['not', '?enemyF'], [['right']]], ['attack']], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      intro: 'この敵はロボットを追いかけてくる。「見つけるまで向きをかえて、こうげき」を関数Aにして、敵が残っている間使おう。敵の来かたは3パターン。'
    },
    {
      id: 'n10a', ch: 10, name: '合図のバトン', mode: 'sim', practice: true, required: 'fast',
      robots: [{ t: 'weapon', at: [2, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }],
      h: ['........', '.....2..', '22222222', '........'],
      start: [0, 2, 1], goals: [[7, 2, null, 1]], rocks: [[4, 2, 6, 1]], clear: ['goal'],
      palette: { weapon: ['fwd', 'right', 'left', 'attack', 'rep', 'signal'], carrier: ['fwd', 'rep', 'waitSig'] },
      wpalette: ['energy', 'rep'], signals: ['red', 'blue'],
      ranges: { energy: [1, 3], wrep: [1, 5], fwd: [1, 8] },
      model: { r0: [['attack'], ['fwd', 3], ['left'], ['fwd', 1], ['signal', 'red']], r1: [['waitSig', 'red'], ['fwd', 7]], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      intro: '2台が同時に動く。武器ロボがクリスタルをこわして、わきによけたら合図「赤」を出そう。運ぶロボは「合図まで待つ」で赤を待ってから進む。ぶつかりながら進むと「速い」バッジが取れないよ。「速い」バッジが必要。'
    },
    {
      id: '10-5', ch: 10, name: '合図のリレー', mode: 'sim', required: 'fast',
      robots: [{ t: 'weapon', at: [2, 2, 1] }, { t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }],
      h: ['.............', '.......2.....', '222222222..22', '...........2.', '.............'],
      start: [0, 2, 1], goals: [[12, 2, null, 2]], rocks: [[6, 2, 6, 1]], clear: ['goal'], inventory: 2,
      tests: [{ robots: [{ t: 'weapon', at: [2, 2, 1] }, { t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }, { robots: [{ t: 'weapon', at: [3, 2, 1] }, { t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }, { robots: [{ t: 'weapon', at: [4, 2, 1] }, { t: 'builder', at: [1, 2, 1] }, { t: 'carrier', at: [0, 2, 1] }] }],
      palette: { weapon: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'wait', 'signal', 'waitSig'], builder: ['fwd', 'right', 'left', 'place', 'rep', 'if', 'while', 'wait', 'signal', 'waitSig'], carrier: ['fwd', 'right', 'left', 'rep', 'wait', 'signal', 'waitSig'] },
      wpalette: ['energy', 'rep'], conds: ['pathF', 'cmp'], toks: ['@x'], signals: ['red', 'blue'],
      ranges: { energy: [1, 3], wrep: [1, 5], fwd: [1, 12] },
      model: {
        r0: [['while', ['<', '@x', 5], [['fwd', 1]]], ['attack'], ['fwd', 2], ['left'], ['fwd', 1], ['signal', 'red']],
        r1: [['waitSig', 'red'], ['while', '?pathF', [['fwd', 1]]], ['rep', 2, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1], ['signal', 'blue']],
        r2: [['waitSig', 'blue'], ['fwd', 12]],
        weapon: [['rep', 2, [['energy', '+', 3]]]]
      },
      intro: '3台が同時に動く。武器ロボがクリスタルをこわしてよけたら合図「赤」、工事ロボが橋をかけてよけたら合図「青」。合図でバトンをわたそう。武器ロボのスタートは3パターン。「速い」バッジが必要。'
    },
    {
      id: '10-6', ch: 10, name: 'チャレンジ：探検', robot: 'weapon', challenge: true,
      h: ['2222222', '2121112', '2122212', '2111212', '2221212', '1111212', '2222212'],
      start: [0, 6, 1], goal: [6, 0], clear: ['goal'], rocks: [[3, 6, 5], [6, 3, 7]],
      tests: [
        { h: ['2222222', '2121112', '2122212', '2111212', '2221212', '1111212', '2222212'], rocks: [[3, 6, 5], [6, 3, 7]] },
        { h: ['2221222', '2111212', '2122212', '2121112', '2222212', '1111112', '2222222'], rocks: [[0, 4, 4], [4, 0, 8]] },
        { h: ['2222222', '2111211', '2221222', '1111212', '2221212', '2121112', '2122222'], rocks: [[2, 6, 6], [6, 1, 3]] }
      ],
      funcs: [{ name: 'B', params: [] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'call'], fpalette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while'], wpalette: ['energy', 'rep', 'if', 'while'], conds: ['pathF', 'rockF', 'atGoal', 'cmp'], vals: ['energy', 'hp'],
      ranges: { energy: [1, 3], wrep: [1, 5], rep: [1, 20] },
      model: { r0: [['while', ['not', '?atGoal'], [['call', 'B']]]], B: [['right'], ['while', ['not', '?pathF'], [['if', '?rockF', [['attack']], [['left']]]]], ['fwd', 1]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] },
      intro: 'チャレンジ！ 6章の迷路に、道をふさぐ岩が出てきた。「右手のほうそく」で1歩進む動きを関数Bにまとめて、岩があったらこわして進もう。迷路は3パターン。'
    },
    /* ---------- 11章 並んだ数 ---------- */
    {
      id: '11-1', ch: 11, name: '全部足す', robot: 'weapon', h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 3], [2, 1, 1], [3, 1, 4], [4, 1, 1], [5, 1, 5]], rocks: [[7, 2, 14, 1]], goal: [7, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 3], [2, 1, 1], [3, 1, 4], [4, 1, 1], [5, 1, 5]], rocks: [[7, 2, 14, 1]] }, { cargos: [[1, 1, 2], [2, 1, 7], [3, 1, 1], [4, 1, 8], [5, 1, 2]], rocks: [[7, 2, 20, 1]] }, { cargos: [[1, 1, 5], [2, 1, 5], [3, 1, 5], [4, 1, 5], [5, 1, 5]], rocks: [[7, 2, 25, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'set', 'add'], wpalette: ['energy', 'set', 'add'], vars: ['apple', 'banana'], conds: ['cmp', 'boxLF'], toks: ['apple', 'banana', '@boxL', '@x'], ops: ['+', '-', '%'],
      model: { r0: [['rep', 5, [['fwd', 1], ['add', 'apple', '@boxL']]], ['attack'], ['fwd', 2]], weapon: [['energy', '+', 'apple']] },
      intro: '左に並んだはこの数を、全部足した数がクリスタルの数。「左のはこの数」を🍎りんごに足しながら進もう。数はパターンごとにちがうよ。'
    },
    {
      id: '11-2', ch: 11, name: '一番大きい数', robot: 'weapon', h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 3], [2, 1, 9], [3, 1, 2], [4, 1, 7], [5, 1, 4]], rocks: [[7, 2, 9, 1]], goal: [7, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 3], [2, 1, 9], [3, 1, 2], [4, 1, 7], [5, 1, 4]], rocks: [[7, 2, 9, 1]] }, { cargos: [[1, 1, 8], [2, 1, 1], [3, 1, 6], [4, 1, 2], [5, 1, 5]], rocks: [[7, 2, 8, 1]] }, { cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 10]], rocks: [[7, 2, 10, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'set', 'add'], wpalette: ['energy', 'set', 'add'], vars: ['apple', 'banana'], conds: ['cmp', 'boxLF'], toks: ['apple', 'banana', '@boxL', '@x'], ops: ['+', '-', '%'],
      model: { r0: [['rep', 5, [['fwd', 1], ['if', ['>', '@boxL', 'apple'], [['set', 'apple', '@boxL']]]]], ['attack'], ['fwd', 2]], weapon: [['energy', '+', 'apple']] },
      intro: 'クリスタルの数は、並んだ中で一番大きい数。「今までより大きかったら、覚え直す」をくり返そう。'
    },
    {
      id: '11-3', ch: 11, name: '5以上を数える', robot: 'weapon', h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 6], [2, 1, 2], [3, 1, 8], [4, 1, 5], [5, 1, 1]], rocks: [[7, 2, 3, 1]], goal: [7, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 6], [2, 1, 2], [3, 1, 8], [4, 1, 5], [5, 1, 1]], rocks: [[7, 2, 3, 1]] }, { cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 9]], rocks: [[7, 2, 1, 1]] }, { cargos: [[1, 1, 7], [2, 1, 7], [3, 1, 7], [4, 1, 2], [5, 1, 7]], rocks: [[7, 2, 4, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'set', 'add'], wpalette: ['energy', 'set', 'add'], vars: ['apple', 'banana'], conds: ['cmp', 'boxLF'], toks: ['apple', 'banana', '@boxL', '@x'], ops: ['+', '-', '%'],
      model: { r0: [['rep', 5, [['fwd', 1], ['if', ['≧', '@boxL', 5], [['add', 'apple', 1]]]]], ['attack'], ['fwd', 2]], weapon: [['energy', '+', 'apple']] },
      intro: '5以上（5か、5より大きい）の数がいくつあるかが、クリスタルの数。'
    },
    {
      id: '11-4', ch: 11, name: '7を探す', robot: 'carrier', stopGoal: true, h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 2], [2, 1, 5], [3, 1, 7], [4, 1, 1], [5, 1, 4]], goal: [3, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 2], [2, 1, 5], [3, 1, 7], [4, 1, 1], [5, 1, 4]], goal: [3, 2] }, { cargos: [[1, 1, 7], [2, 1, 3], [3, 1, 1], [4, 1, 2], [5, 1, 6]], goal: [1, 2] }, { cargos: [[1, 1, 1], [2, 1, 3], [3, 1, 5], [4, 1, 4], [5, 1, 7]], goal: [5, 2] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@x'],
      model: [['while', ['≠', '@boxL', 7], [['fwd', 1]]]],
      intro: '7のはこのとなりで止まろう。7がどこにあるかは、パターンごとにちがう。'
    },
    {
      id: '11-5', ch: 11, name: '一番大きいのはどこ', robot: 'carrier', stopGoal: true, coords: true, h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 3], [2, 1, 9], [3, 1, 2], [4, 1, 7], [5, 1, 4]], goal: [2, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 3], [2, 1, 9], [3, 1, 2], [4, 1, 7], [5, 1, 4]], goal: [2, 2] }, { cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 10]], goal: [5, 2] }, { cargos: [[1, 1, 8], [2, 1, 1], [3, 1, 6], [4, 1, 2], [5, 1, 5]], goal: [1, 2] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add'], vars: ['apple', 'banana'], conds: ['cmp', 'boxLF'], toks: ['apple', 'banana', '@boxL', '@x'], ops: ['+', '-'],
      model: [['rep', 5, [['fwd', 1], ['if', ['>', '@boxL', 'apple'], [['set', 'apple', '@boxL'], ['set', 'banana', '@x']]]]], ['right'], ['right'], ['while', ['>', '@x', 'banana'], [['fwd', 1]]]],
      intro: '一番大きい数のはこのとなりで止まろう。大きさといっしょに、その場所の x も🍌バナナに覚えておくと、あとでもどれるよ。'
    },
    {
      id: '11-6', ch: 11, name: 'チャレンジ：ぐうすうだけ足す', robot: 'weapon', challenge: true, h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1],
      cargos: [[1, 1, 3], [2, 1, 4], [3, 1, 6], [4, 1, 1], [5, 1, 8]], rocks: [[7, 2, 18, 1]], goal: [7, 2], clear: ['goal'],
      tests: [{ cargos: [[1, 1, 3], [2, 1, 4], [3, 1, 6], [4, 1, 1], [5, 1, 8]], rocks: [[7, 2, 18, 1]] }, { cargos: [[1, 1, 2], [2, 1, 2], [3, 1, 2], [4, 1, 2], [5, 1, 2]], rocks: [[7, 2, 10, 1]] }, { cargos: [[1, 1, 1], [2, 1, 3], [3, 1, 5], [4, 1, 7], [5, 1, 10]], rocks: [[7, 2, 10, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'set', 'add'], wpalette: ['energy', 'set', 'add'], vars: ['apple', 'banana'], conds: ['cmp', 'boxLF'], toks: ['apple', 'banana', '@boxL', '@x'], ops: ['+', '-', '%'],
      model: { r0: [['rep', 5, [['fwd', 1], ['if', ['=', ['%', '@boxL', 2], 0], [['add', 'apple', '@boxL']]]]], ['attack'], ['fwd', 2]], weapon: [['energy', '+', 'apple']] },
      intro: 'チャレンジ！ 2で割り切れる数（ぐうすう）だけを足した数がクリスタルの数。「余り」を使おう。'
    },
    /* ---------- 12章 数当て ---------- */
    {
      id: '12-1', ch: 12, name: 'あいことばのとびら', robot: 'carrier',
      h: ['.2.', '.2.', '.2.', '.2.'], start: [1, 3, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 2], secret: 4, tries: 10 }],
      tests: [{ doors: [{ at: [1, 2], secret: 4, tries: 10 }] }, { doors: [{ at: [1, 2], secret: 9, tries: 10 }] }, { doors: [{ at: [1, 2], secret: 1, tries: 10 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'say'], vars: ['apple'], conds: ['opened', 'big', 'small'], toks: ['apple'],
      model: [['while', ['not', '?opened'], [['add', 'apple', 1], ['say', 'apple']]], ['fwd', 3]],
      intro: 'とびらは、1〜10のどれか1つの数を言うと開く。10回まで言える。1から順番に試してみよう。'
    },
    {
      id: '12-2', ch: 12, name: 'もっと大きい？小さい？', robot: 'carrier',
      h: ['.2.', '.2.', '.2.', '.2.'], start: [1, 3, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 2], secret: 17, tries: 11 }],
      tests: [{ doors: [{ at: [1, 2], secret: 17, tries: 11 }] }, { doors: [{ at: [1, 2], secret: 3, tries: 11 }] }, { doors: [{ at: [1, 2], secret: 10, tries: 11 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'say'], vars: ['apple', 'banana', 'grape'], conds: ['opened', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      model: [['set', 'apple', 10], ['say', 'apple'], ['while', '?big', [['add', 'apple', 1], ['say', 'apple']]], ['while', '?small', [['sub', 'apple', 1], ['say', 'apple']]], ['fwd', 3]],
      intro: '答えは1〜20。まちがえると、とびらが「もっと大きい」「もっと小さい」と教えてくれる。真ん中の10から始めると、11回でかならず当たるよ。'
    },
    {
      id: 'n12a', ch: 12, name: '半分にする', robot: 'carrier', practice: true,
      h: ['.2.', '.2.', '.2.', '.2.'], start: [1, 3, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 2], secret: 11, tries: 4 }],
      tests: [{ doors: [{ at: [1, 2], secret: 11, tries: 4 }] }, { doors: [{ at: [1, 2], secret: 2, tries: 4 }] }, { doors: [{ at: [1, 2], secret: 15, tries: 4 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'say'], vars: ['apple', 'banana', 'grape'], conds: ['opened', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      initial: [['set', 'apple', 1], ['set', 'banana', 15], ['while', ['not', '?opened'], [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['say', 'grape'], ['if', '?big', [], []]]], ['fwd', 3]],
      model: [['set', 'apple', 1], ['set', 'banana', 15], ['while', ['not', '?opened'], [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['say', 'grape'], ['if', '?big', [['set', 'apple', ['+', 'grape', 1]]], [['set', 'banana', ['-', 'grape', 1]]]]]], ['fwd', 3]],
      intro: '答えは1〜15で、4回まで言える。🍎は「ありえる一番小さい数」、🍌は「一番大きい数」。真ん中🍇を言うところまではできている。「もっと大きい」なら🍎を🍇の1つ上に、ちがうなら🍌を🍇の1つ下に変えよう。'
    },
    {
      id: '12-3', ch: 12, name: '半分ずつ', robot: 'carrier',
      h: ['.2.', '.2.', '.2.', '.2.'], start: [1, 3, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 2], secret: 13, tries: 5 }],
      tests: [{ doors: [{ at: [1, 2], secret: 13, tries: 5 }] }, { doors: [{ at: [1, 2], secret: 1, tries: 5 }] }, { doors: [{ at: [1, 2], secret: 16, tries: 5 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'say'], vars: ['apple', 'banana', 'grape'], conds: ['opened', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      model: [['set', 'apple', 1], ['set', 'banana', 16], ['while', ['not', '?opened'], [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['say', 'grape'], ['if', '?big', [['set', 'apple', ['+', 'grape', 1]]], [['set', 'banana', ['-', 'grape', 1]]]]]]].concat([['fwd', 3]]),
      intro: '答えは1〜16で、5回しか言えない！ 🍎は「ありえる一番小さい数」、🍌は「一番大きい数」。いつも真ん中🍇を言えば、残りが半分ずつになるよ。'
    },
    {
      id: '12-4', ch: 12, name: '1〜100を7回で', robot: 'carrier',
      h: ['.2.', '.2.', '.2.', '.2.'], start: [1, 3, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 2], secret: 73, tries: 7 }],
      tests: [{ doors: [{ at: [1, 2], secret: 73, tries: 7 }] }, { doors: [{ at: [1, 2], secret: 1, tries: 7 }] }, { doors: [{ at: [1, 2], secret: 100, tries: 7 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'say'], vars: ['apple', 'banana', 'grape'], conds: ['opened', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      ranges: { val: [0, 100] },
      model: [['set', 'apple', 1], ['set', 'banana', 100], ['while', ['not', '?opened'], [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['say', 'grape'], ['if', '?big', [['set', 'apple', ['+', 'grape', 1]]], [['set', 'banana', ['-', 'grape', 1]]]]]]].concat([['fwd', 3]]),
      intro: '1〜100の中から、たった7回で当てよう。半分ずつにするやり方（二分たんさく）なら、100個あってもすぐ見つかる。'
    },
    {
      id: '12-5', ch: 12, name: 'とびらが3つ', robot: 'carrier',
      h: ['.2.', '.2.', '.2.', '.2.', '.2.', '.2.', '.2.'], start: [1, 6, 0], goal: [1, 0], clear: ['goal'],
      doors: [{ at: [1, 5], secret: 21, tries: 6 }, { at: [1, 3], secret: 50, tries: 6 }, { at: [1, 1], secret: 7, tries: 6 }],
      funcs: [{ name: 'S', params: [] }],
      palette: ['fwd', 'right', 'left', 'rep', 'call'], fpalette: ['if', 'while', 'set', 'add', 'sub', 'say'], vars: ['apple', 'banana', 'grape'], conds: ['opened', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      ranges: { val: [0, 50] },
      model: { r0: [['rep', 3, [['call', 'S'], ['fwd', 2]]]], S: [['set', 'apple', 1], ['set', 'banana', 50], ['while', ['not', '?opened'], [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['say', 'grape'], ['if', '?big', [['set', 'apple', ['+', 'grape', 1]]], [['set', 'banana', ['-', 'grape', 1]]]]]]] },
      intro: 'とびらが3つ。どれも答えは1〜50で、6回まで。数当てのやり方を関数Sにまとめて、3回使おう。'
    },
    {
      id: '12-6', ch: 12, name: 'チャレンジ：ナゾのクリスタル', robot: 'weapon', challenge: true,
      h: ['1111111', '2222222', '1111111'], start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[3, 1, 61, 1, 7]],
      tests: [{ rocks: [[3, 1, 61, 1, 7]] }, { rocks: [[3, 1, 1, 1, 7]] }, { rocks: [[3, 1, 88, 1, 7]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'if', 'while', 'set', 'add', 'sub'], wpalette: ['energy', 'set'], vars: ['apple', 'banana', 'grape'], conds: ['targetF', 'big', 'small'], toks: ['apple', 'banana', 'grape'], ops: ['+', '-', '÷'],
      ranges: { val: [0, 100] },
      model: { r0: [['set', 'apple', 1], ['set', 'banana', 100], ['while', '?targetF', [['set', 'grape', ['÷', ['+', 'apple', 'banana'], 2]], ['attack'], ['if', '?big', [['set', 'apple', ['+', 'grape', 1]]], [['set', 'banana', ['-', 'grape', 1]]]]]], ['fwd', 6]], weapon: [['energy', '+', 'grape']] },
      intro: 'チャレンジ！ 数が見えないクリスタル（1〜100）。ぴったりでないとはね返るけど「もっと大きい／小さい」はわかる。7回までにこわそう。'
    },
    /* ---------- 13章 並べかえ ---------- */
    {
      id: '13-1', ch: 13, name: '一つだけ入れかえる', robot: 'carrier',
      h: ['111111', '222222', '222222', '111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 4 }, clear: ['sorted'],
      cargos: [[1, 1, 1], [2, 1, 3], [3, 1, 2], [4, 1, 4]],
      tests: [{ cargos: [[1, 1, 1], [2, 1, 3], [3, 1, 2], [4, 1, 4]] }, { cargos: [[1, 1, 2], [2, 1, 1], [3, 1, 3], [4, 1, 4]] }, { cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 4], [4, 1, 3]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      model: [['fwd', 1], ['while', ['<', '@boxL', '@boxNext'], [['fwd', 1]]], ['swap']],
      intro: 'はこを左から小さい順に並べよう。「左のはこを前ととりかえる」は、左のはこと、その1つ前のはこを入れかえる。1か所だけ順番がちがうところがあるよ。'
    },
    {
      id: '13-2', ch: 13, name: '大きいのを右へ', robot: 'carrier',
      h: ['1111111', '2222222', '2222222', '1111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 5 }, clear: ['sorted'],
      cargos: [[1, 1, 3], [2, 1, 1], [3, 1, 2], [4, 1, 4], [5, 1, 5]],
      tests: [{ cargos: [[1, 1, 3], [2, 1, 1], [3, 1, 2], [4, 1, 4], [5, 1, 5]] }, { cargos: [[1, 1, 1], [2, 1, 4], [3, 1, 2], [4, 1, 3], [5, 1, 5]] }, { cargos: [[1, 1, 5], [2, 1, 1], [3, 1, 2], [4, 1, 3], [5, 1, 4]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      model: [['rep', 4, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]]],
      intro: 'となりどうしを比べて、左が大きかったら入れかえる。これを左から右へ1回やると、大きい数が右へ運ばれていくよ。'
    },
    {
      id: 'n13a', ch: 13, name: '行って、もどって、もう1回', robot: 'carrier', practice: true,
      h: ['111111', '222222', '222222', '111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 4 }, clear: ['sorted'],
      cargos: [[1, 1, 2], [2, 1, 3], [3, 1, 1], [4, 1, 4]],
      tests: [{ cargos: [[1, 1, 2], [2, 1, 3], [3, 1, 1], [4, 1, 4]] }, { cargos: [[1, 1, 1], [2, 1, 3], [3, 1, 4], [4, 1, 2]] }, { cargos: [[1, 1, 3], [2, 1, 4], [3, 1, 1], [4, 1, 2]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      initial: [['rep', 3, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]]],
      model: [['rep', 2, [['rep', 3, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]], ['right'], ['right'], ['fwd', 3], ['right'], ['right']]]],
      intro: '左から右へ1回比べて入れかえても、まだ並ばない。最初の場所にもどって（右・右・前に進む3・右・右）、もう1回やろう。入っている1回分を、もどる動きといっしょに「くり返す」で囲もう。'
    },
    {
      id: '13-3', ch: 13, name: 'バブルソート', robot: 'carrier',
      h: ['111111', '222222', '222222', '111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 4 }, clear: ['sorted'],
      cargos: [[1, 1, 4], [2, 1, 3], [3, 1, 2], [4, 1, 1]],
      tests: [{ cargos: [[1, 1, 4], [2, 1, 3], [3, 1, 2], [4, 1, 1]] }, { cargos: [[1, 1, 2], [2, 1, 4], [3, 1, 1], [4, 1, 3]] }, { cargos: [[1, 1, 3], [2, 1, 1], [3, 1, 4], [4, 1, 2]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      model: [['rep', 3, [['rep', 3, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]], ['right'], ['right'], ['fwd', 3], ['right'], ['right']]]],
      intro: '「左から右へ比べて入れかえる」を何回かくり返すと、全部並ぶ。もどってくる動きも入れて、くり返そう（バブルソート）。'
    },
    {
      id: '13-4', ch: 13, name: '6個並べる', robot: 'carrier',
      funcs: [{ name: 'P', params: [] }],
      h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 6 }, clear: ['sorted'],
      cargos: [[1, 1, 6], [2, 1, 2], [3, 1, 5], [4, 1, 1], [5, 1, 4], [6, 1, 3]],
      tests: [{ cargos: [[1, 1, 6], [2, 1, 2], [3, 1, 5], [4, 1, 1], [5, 1, 4], [6, 1, 3]] }, { cargos: [[1, 1, 1], [2, 1, 6], [3, 1, 2], [4, 1, 5], [5, 1, 3], [6, 1, 4]] }, { cargos: [[1, 1, 6], [2, 1, 5], [3, 1, 4], [4, 1, 3], [5, 1, 2], [6, 1, 1]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'call'], fpalette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      model: { r0: [['rep', 5, [['call', 'P']]]], P: [['rep', 5, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]], ['right'], ['right'], ['fwd', 5], ['right'], ['right']] },
      intro: '6個のはこ。1回分の動き（比べて入れかえながら進み、もどる）を関数Pにして、何回か使おう。'
    },
    {
      id: '13-5', ch: 13, name: '並んだら止める', robot: 'carrier', final: true,
      funcs: [{ name: 'P', params: [] }], required: 'fast', vars: ['apple'],
      h: ['11111111', '22222222', '22222222', '11111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 6 }, clear: ['sorted'],
      cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 5], [5, 1, 4], [6, 1, 6]],
      tests: [{ cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 5], [5, 1, 4], [6, 1, 6]] }, { cargos: [[1, 1, 2], [2, 1, 1], [3, 1, 3], [4, 1, 4], [5, 1, 5], [6, 1, 6]] }, { cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 6], [6, 1, 5]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'call'], fpalette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap', 'set'], conds: ['cmp', 'boxLF'], toks: ['apple', '@boxL', '@boxNext', '@x'],
      model: { r0: [['set', 'apple', 1], ['while', ['=', 'apple', 1], [['set', 'apple', 0], ['call', 'P']]]], P: [['rep', 5, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap'], ['set', 'apple', 1]]]]], ['right'], ['right'], ['fwd', 5], ['right'], ['right']] },
      intro: 'ほとんど並んでいるはこ。このステージは、プログラムが終わったときに並んでいればクリア。1回も入れかえなかったら、もう並んでいる！ 入れかえたら🍎を1にして、🍎が1の間だけくり返そう。「速い」バッジが必要。'
    },
    {
      id: '13-6', ch: 13, name: 'チャレンジ：大きい順', robot: 'carrier',
      funcs: [{ name: 'P', params: [] }], challenge: true,
      h: ['1111111', '2222222', '2222222', '1111111'], start: [0, 2, 1], sortRow: { x: 1, z: 1, n: 5, desc: true }, clear: ['sorted'],
      cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 5]],
      tests: [{ cargos: [[1, 1, 1], [2, 1, 2], [3, 1, 3], [4, 1, 4], [5, 1, 5]] }, { cargos: [[1, 1, 3], [2, 1, 5], [3, 1, 1], [4, 1, 4], [5, 1, 2]] }, { cargos: [[1, 1, 2], [2, 1, 1], [3, 1, 5], [4, 1, 3], [5, 1, 4]] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'call'], fpalette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'swap'], conds: ['cmp', 'boxLF'], toks: ['@boxL', '@boxNext', '@x'],
      model: { r0: [['rep', 4, [['call', 'P']]]], P: [['rep', 4, [['fwd', 1], ['if', ['<', '@boxL', '@boxNext'], [['swap']]]]], ['right'], ['right'], ['fwd', 4], ['right'], ['right']] },
      intro: 'チャレンジ！ 今度は左から大きい順に並べよう。'
    },
    /* ---------- 14章 再帰 ---------- */
    {
      id: '14-1', ch: 14, name: '自分を呼ぶ', robot: 'carrier', stopGoal: true,
      h: ['2.......', '22222222', '........'], start: [0, 1, 1], cargos: [[0, 0, 3]], goal: [3, 1], clear: ['goal'],
      tests: [{ cargos: [[0, 0, 3]], goal: [3, 1] }, { cargos: [[0, 0, 5]], goal: [5, 1] }, { cargos: [[0, 0, 2]], goal: [2, 1] }],
      funcs: [{ name: 'A', params: ['n'] }],
      palette: ['fwd', 'right', 'left', 'call'], fpalette: ['fwd', 'right', 'left', 'if', 'call'], conds: ['cmp'], toks: ['@boxL'], ops: ['+', '-'],
      model: { r0: [['call', 'A', ['@boxL']]], A: [['if', ['>', 'n', 0], [['fwd', 1], ['call', 'A', [['-', 'n', 1]]]]]] },
      intro: '関数の中で、その関数自身を呼んでもいい（再帰）。「A(n)：もし n＞0 なら 1歩進んで A(n−1)」。左のはこの数だけ進んで止まろう。'
    },
    {
      id: '14-2', ch: 14, name: '再帰のうずまき', robot: 'carrier', stopGoal: true,
      h: ['.......', '.22222.', '.2...2.', '.2.2.2.', '.2.222.', '.2.....', '.2.....', '.......'], start: [1, 6, 0], goal: [3, 3], clear: ['goal'],
      funcs: [{ name: 'A', params: ['n'] }],
      palette: ['fwd', 'right', 'left', 'call'], fpalette: ['fwd', 'right', 'left', 'if', 'call'], conds: ['cmp'], ops: ['+', '-'],
      model: { r0: [['call', 'A', [5]]], A: [['if', ['>', 'n', 0], [['fwd', 'n'], ['right'], ['call', 'A', [['-', 'n', 1]]]]]] },
      intro: '5、4、3、2、1とみじかくなるうずまき。A(n) の中で「n マス進んで右を向き、A(n−1)」。くり返すを使わずに作ってみよう。ゴールで止まったらクリア。止まる条件を忘れると、A がずっと自分を呼びつづけてしまうよ。'
    },
    {
      id: 'n14a', ch: 14, name: '答えを返す関数', robot: 'weapon', practice: true,
      h: ['1111111', '2222222', '1111111'], start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[2, 1, 1, 1], [4, 1, 4, 1], [6, 1, 9, 1]],
      funcs: [{ name: 'F', params: ['n'] }], fcalls: ['F'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'add'], wpalette: ['energy'], fpalette: ['ret'], vars: ['apple'], toks: ['apple'], ops: [], fops: ['×'],
      ranges: { add: [1, 1] },
      model: { r0: [['rep', 3, [['add', 'apple', 1], ['attack'], ['fwd', 2]]]], weapon: [['energy', '+', ['call', 'F', ['apple']]]], F: [['ret', ['×', 'n', 'n']]] },
      intro: '関数は、計算した答えを「答えにしてもどる」で返せる。クリスタルは1、4、9（1×1、2×2、3×3）。関数F(n)を「n×n を答えにしてもどる」にして、「⚡ビーム」タブで F(🍎) をためよう。🍎は1、2、3と増やすよ。かけ算は関数の中でだけ使える。'
    },
    {
      id: '14-3', ch: 14, name: '階乗の武器', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'], start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[2, 1, 6, 1], [4, 1, 24, 1], [6, 1, 120, 1]],
      funcs: [{ name: 'F', params: ['n'] }], fcalls: ['F'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'set', 'add'], wpalette: ['energy'], fpalette: ['if', 'ret'], vars: ['apple'], conds: ['cmp'], toks: ['apple'], ops: ['+', '-', '×'],
      model: { r0: [['set', 'apple', 2], ['rep', 3, [['add', 'apple', 1], ['attack'], ['fwd', 2]]]], weapon: [['energy', '+', ['call', 'F', ['apple']]]], F: [['if', ['≦', 'n', 1], [['ret', 1]]], ['ret', ['×', 'n', ['call', 'F', [['-', 'n', 1]]]]]] },
      intro: 'クリスタルは 6（3×2×1）、24（4×3×2×1）、120（5×4×3×2×1）。F(n) は「n × F(n−1)」を答えにして返す（F(1)は1）。「⚡ビーム」タブで F(🍎) を使おう。'
    },
    {
      id: '14-4', ch: 14, name: 'フィボナッチ', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'], start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      rocks: [[2, 1, 5, 1], [4, 1, 8, 1], [6, 1, 13, 1]],
      funcs: [{ name: 'F', params: ['n'] }], fcalls: ['F'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep', 'set', 'add'], wpalette: ['energy'], fpalette: ['if', 'ret'], vars: ['apple'], conds: ['cmp'], toks: ['apple'], ops: ['+', '-'],
      model: { r0: [['set', 'apple', 4], ['rep', 3, [['add', 'apple', 1], ['attack'], ['fwd', 2]]]], weapon: [['energy', '+', ['call', 'F', ['apple']]]], F: [['if', ['≦', 'n', 2], [['ret', 1]]], ['ret', ['+', ['call', 'F', [['-', 'n', 1]]], ['call', 'F', [['-', 'n', 2]]]]]] },
      intro: '1、1、2、3、5、8、13…と、前の2つを足してできる数（フィボナッチ数）。F(n) = F(n−1) + F(n−2)。クリスタルは5番目・6番目・7番目だよ。'
    },
    {
      id: '14-5', ch: 14, name: 'フラクタルの道', robot: 'carrier', stopGoal: true,
      h: ['............', '.....22.....', '....2222....', '...22..22...', '..222..222..', '.2222..2222.', '............'], start: [1, 5, 1], goal: [10, 5], clear: ['goal'],
      funcs: [{ name: 'K', params: ['n'] }],
      palette: ['fwd', 'right', 'left', 'call'], fpalette: ['fwd', 'right', 'left', 'if', 'call'], conds: ['cmp'], ops: ['+', '-'],
      model: { r0: [['call', 'K', [2]]], K: [['if', ['=', 'n', 0], [['fwd', 1]], [['call', 'K', [['-', 'n', 1]]], ['left'], ['call', 'K', [['-', 'n', 1]]], ['right'], ['call', 'K', [['-', 'n', 1]]], ['right'], ['call', 'K', [['-', 'n', 1]]], ['left'], ['call', 'K', [['-', 'n', 1]]]]]] },
      intro: '小さな形の中に、同じ形がまた入っている道（フラクタル）。K(0) は1歩、K(n) は「K(n−1)・左・K(n−1)・右・K(n−1)・右・K(n−1)・左・K(n−1)」。K(2) で進もう。'
    },
    {
      id: '14-6', ch: 14, name: 'チャレンジ：2倍のうずまき', robot: 'weapon', challenge: true, stopGoal: true,
      h: ['.......', '.22222.', '.....2.', '...2.2.', '...222.', '.......'], start: [1, 1, 1], goal: [3, 3], clear: ['goal'],
      rocks: [[5, 1, 16, 1], [5, 4, 8, 1], [3, 4, 4, 1], [3, 3, 2, 1]],
      funcs: [{ name: 'A', params: ['n'] }, { name: 'P', params: ['n'], palette: ['if', 'ret', 'call'] }], fcalls: ['P'],
      palette: ['fwd', 'right', 'left', 'attack', 'call'], wpalette: ['energy'], fpalette: ['fwd', 'right', 'left', 'attack', 'if', 'ret', 'call'], conds: ['cmp'], toks: ['@dist'], ops: ['+', '-', '×'],
      model: { r0: [['call', 'A', [4]]], A: [['if', ['>', 'n', 0], [['attack'], ['fwd', 'n'], ['right'], ['call', 'A', [['-', 'n', 1]]]]]], P: [['if', ['=', 'n', 0], [['ret', 1]]], ['ret', ['×', 2, ['call', 'P', [['-', 'n', 1]]]]]], weapon: [['energy', '+', ['call', 'P', ['@dist']]]] },
      intro: 'チャレンジ！ うずまきの曲がり角にクリスタル。数は「2を、クリスタルまでのきょりの数だけかけた数」（きょり3なら 2×2×2）。うずまきも、2倍の計算も、再帰で作ろう。P は答えを返す関数なので、動くブロックは入れられない。ゴールで止まったらクリア。'
    },
    /* ---------- おまけ 15 AIラボ ---------- */
    {
      id: '15-1', ch: 15, name: '一番近い仲間', robot: 'carrier',
      h: ['.........', '.222222..', '2222222..', '222222222'], start: [0, 3, 1], goal: [8, 3], clear: ['goal'],
      cargos: [[0, 2, 3], [1, 2, 2], [2, 2, 9], [3, 2, 4], [4, 2, 12], [5, 2, 6], [6, 2, 10], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 2]], doors: [{ at: [7, 3], secret: 1, tries: 1 }],
      tests: [{ cargos: [[0, 2, 3], [1, 2, 2], [2, 2, 9], [3, 2, 4], [4, 2, 12], [5, 2, 6], [6, 2, 10], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 2]], doors: [{ at: [7, 3], secret: 1, tries: 1 }] }, { cargos: [[0, 2, 11], [1, 2, 2], [2, 2, 9], [3, 2, 4], [4, 2, 12], [5, 2, 6], [6, 2, 10], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 2]], doors: [{ at: [7, 3], secret: 2, tries: 1 }] }, { cargos: [[0, 2, 7], [1, 2, 2], [2, 2, 9], [3, 2, 4], [4, 2, 12], [5, 2, 6], [6, 2, 10], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 1, 2]], doors: [{ at: [7, 3], secret: 1, tries: 1 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'say'], vars: ['apple', 'banana', 'grape', 'melon'], conds: ['cmp'], toks: ['apple', 'banana', 'grape', 'melon', '@boxL', '@boxLL'], ops: ['+', '-', '×'],
      ranges: { val: [0, 100] },
      model: [['set', 'apple', '@boxL'], ['set', 'banana', 100], ['rep', 6, [['fwd', 1], ['set', 'grape', ['×', ['-', '@boxL', 'apple'], ['-', '@boxL', 'apple']]], ['if', ['<', 'grape', 'banana'], [['set', 'banana', 'grape'], ['set', 'melon', '@boxLL']]]]], ['say', 'melon'], ['fwd', 2]],
      intro: 'AI（人工知能）がよく使う「一番近い仲間」で分けるやり方。左のはこが「数」、その向こうが「仲間の番号」。スタートの左のはこの数に一番近い数を見つけて、その仲間の番号をとびらに言おう（1回だけ）。近さは「引き算した数×引き算した数」で比べるとマイナスにならないよ。'
    },
    {
      id: '15-2', ch: 15, name: '境目を学ぶ', robot: 'carrier',
      h: ['...........', '.22222.....', '.222222.2..', '22222222222'], start: [0, 3, 1], goal: [10, 3], clear: ['goal'],
      cargos: [[1, 2, 3], [2, 2, 8], [3, 2, 5], [4, 2, 11], [5, 2, 2], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 2, 7], [8, 2, 4]], doors: [{ at: [7, 3], secret: 2, tries: 1 }, { at: [9, 3], secret: 1, tries: 1 }],
      tests: [{ cargos: [[1, 2, 3], [2, 2, 8], [3, 2, 5], [4, 2, 11], [5, 2, 2], [1, 1, 1], [2, 1, 2], [3, 1, 1], [4, 1, 2], [5, 1, 1], [6, 2, 7], [8, 2, 4]], doors: [{ at: [7, 3], secret: 2, tries: 1 }, { at: [9, 3], secret: 1, tries: 1 }] }, { cargos: [[1, 2, 9], [2, 2, 4], [3, 2, 6], [4, 2, 12], [5, 2, 10], [1, 1, 2], [2, 1, 1], [3, 1, 1], [4, 1, 2], [5, 1, 2], [6, 2, 5], [8, 2, 8]], doors: [{ at: [7, 3], secret: 1, tries: 1 }, { at: [9, 3], secret: 2, tries: 1 }] }, { cargos: [[1, 2, 1], [2, 2, 2], [3, 2, 7], [4, 2, 3], [5, 2, 9], [1, 1, 1], [2, 1, 1], [3, 1, 2], [4, 1, 1], [5, 1, 2], [6, 2, 6], [8, 2, 2]], doors: [{ at: [7, 3], secret: 2, tries: 1 }, { at: [9, 3], secret: 1, tries: 1 }] }],
      funcs: [{ name: 'C', params: [] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'say', 'call'], fpalette: ['if', 'say', 'set'], vars: ['apple'], conds: ['cmp'], toks: ['apple', '@boxL', '@boxLL'], ops: ['+', '-'],
      model: { r0: [['rep', 5, [['fwd', 1], ['if', ['=', '@boxLL', 1], [['if', ['>', '@boxL', 'apple'], [['set', 'apple', '@boxL']]]]]]], ['fwd', 1], ['call', 'C'], ['fwd', 2], ['call', 'C'], ['fwd', 2]], C: [['if', ['>', '@boxL', 'apple'], [['say', 2]], [['say', 1]]]] },
      intro: '「1＝小さい仲間」「2＝大きい仲間」の見本が5つ。見本から、どこから大きい仲間になるか（境目）を学んでから、とびらの前の左のはこが1か2かを当てよう。見本から学ぶのが「機械学習」だよ。'
    },
    {
      id: '15-3', ch: 15, name: 'チャレンジ：2つの特ちょう', robot: 'carrier', challenge: true,
      h: ['.222222..', '2222222..', '2222222..', '222222222'], start: [0, 3, 1], goal: [8, 3], clear: ['goal'],
      cargos: [[0, 2, 5], [0, 1, 6], [1, 2, 1], [2, 2, 2], [3, 2, 5], [4, 2, 6], [5, 2, 1], [6, 2, 2], [1, 1, 1], [2, 1, 1], [3, 1, 5], [4, 1, 4], [5, 1, 6], [6, 1, 5], [1, 0, 1], [2, 0, 1], [3, 0, 2], [4, 0, 2], [5, 0, 3], [6, 0, 3]], doors: [{ at: [7, 3], secret: 2, tries: 1 }],
      tests: [{ cargos: [[0, 2, 5], [0, 1, 6], [1, 2, 1], [2, 2, 2], [3, 2, 5], [4, 2, 6], [5, 2, 1], [6, 2, 2], [1, 1, 1], [2, 1, 1], [3, 1, 5], [4, 1, 4], [5, 1, 6], [6, 1, 5], [1, 0, 1], [2, 0, 1], [3, 0, 2], [4, 0, 2], [5, 0, 3], [6, 0, 3]], doors: [{ at: [7, 3], secret: 2, tries: 1 }] }, { cargos: [[0, 2, 1], [0, 1, 2], [1, 2, 1], [2, 2, 2], [3, 2, 5], [4, 2, 6], [5, 2, 1], [6, 2, 2], [1, 1, 1], [2, 1, 1], [3, 1, 5], [4, 1, 4], [5, 1, 6], [6, 1, 5], [1, 0, 1], [2, 0, 1], [3, 0, 2], [4, 0, 2], [5, 0, 3], [6, 0, 3]], doors: [{ at: [7, 3], secret: 1, tries: 1 }] }, { cargos: [[0, 2, 2], [0, 1, 6], [1, 2, 1], [2, 2, 2], [3, 2, 5], [4, 2, 6], [5, 2, 1], [6, 2, 2], [1, 1, 1], [2, 1, 1], [3, 1, 5], [4, 1, 4], [5, 1, 6], [6, 1, 5], [1, 0, 1], [2, 0, 1], [3, 0, 2], [4, 0, 2], [5, 0, 3], [6, 0, 3]], doors: [{ at: [7, 3], secret: 3, tries: 1 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'say'], vars: ['apple', 'banana', 'grape', 'melon', 'cherry'], conds: ['cmp'], toks: ['apple', 'banana', 'grape', 'melon', 'cherry', '@boxL', '@boxLL', '@boxLLL'], ops: ['+', '-', '×'],
      ranges: { val: [0, 100] },
      model: [['set', 'apple', '@boxL'], ['set', 'banana', '@boxLL'], ['set', 'cherry', 100], ['rep', 6, [['fwd', 1], ['set', 'grape', ['+', ['×', ['-', '@boxL', 'apple'], ['-', '@boxL', 'apple']], ['×', ['-', '@boxLL', 'banana'], ['-', '@boxLL', 'banana']]]], ['if', ['<', 'grape', 'cherry'], [['set', 'cherry', 'grape'], ['set', 'melon', '@boxLLL']]]]], ['say', 'melon'], ['fwd', 2]],
      intro: 'チャレンジ！ 今度は数が2つ（たてと横の場所のようなもの）。2つの「引き算×引き算」を足した数が一番小さい見本の仲間（1・2・3）を当てよう。'
    },
    /* ---------- おまけ 16 4次元 ---------- */
    {
      id: '16-1', ch: 16, name: 'となりの世界', robot: 'carrier', layerW: 6,
      h: ['...........', '11111.11111', '22322.22222', '11111.11111', '...........'], m: ['ggggggggggg', 'ggggggggggg', 'ggsgggggggg', 'ggggggggggg', 'ggggggggggg'],
      start: [0, 2, 1], goal: [4, 2], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'wd'],
      model: [['fwd', 1], ['wd', 1], ['fwd', 2], ['wd', -1], ['fwd', 1]],
      intro: 'たて・横・高さのほかに、もう1つの向き「4次元」があったら？ ここでは、並んでいる2つの世界（w=0 と w=1）が4次元のとなりどうし。「4次元へ進む」で、同じ場所のまま、となりの世界へ行けるよ。'
    },
    {
      id: '16-2', ch: 16, name: 'かべがあったら4次元へ', robot: 'carrier', layerW: 10,
      h: ['...................', '111111111.111111111', '223222322.222232222', '111111111.111111111', '...................'], m: ['ggggggggggggggggggg', 'ggggggggggggggggggg', 'ggsgggsgggggggsgggg', 'ggggggggggggggggggg', 'ggggggggggggggggggg'],
      start: [0, 2, 1], goal: [18, 2], clear: ['goal'],
      tests: [{ h: ['...................', '111111111.111111111', '223222322.222232222', '111111111.111111111', '...................'], m: ['ggggggggggggggggggg', 'ggggggggggggggggggg', 'ggsgggsgggggggsgggg', 'ggggggggggggggggggg', 'ggggggggggggggggggg'], goal: [18, 2] }, { h: ['...................', '111111111.111111111', '222322222.222223222', '111111111.111111111', '...................'], m: ['ggggggggggggggggggg', 'ggggggggggggggggggg', 'gggsgggggggggggsggg', 'ggggggggggggggggggg', 'ggggggggggggggggggg'], goal: [8, 2] }, { h: ['...................', '111111111.111111111', '232222322.222232222', '111111111.111111111', '...................'], m: ['ggggggggggggggggggg', 'ggggggggggggggggggg', 'gsggggsgggggggsgggg', 'ggggggggggggggggggg', 'ggggggggggggggggggg'], goal: [18, 2] }],
      palette: ['fwd', 'right', 'left', 'jump', 'wd', 'rep', 'if', 'while'], conds: ['pathF', 'pathW', 'wallF'],
      ranges: { rep: [1, 20] },
      model: [['rep', 12, [['if', '?pathF', [['fwd', 1]], [['if', '?pathW', [['wd', 1]], [['wd', -1]]]]]]]],
      intro: 'かべの場所はパターンごとにちがう。前に進めればすすみ、だめなら4次元の前（w が大きいほう）へ、それもだめなら4次元の後ろへ。'
    },
    {
      id: '16-3', ch: 16, name: 'チャレンジ：3つの世界', robot: 'carrier', layerW: 10, challenge: true,
      h: ['.............................', '111111111.111111111.111111111', '232322222.223222222.222222223', '111111111.111111111.111111111', '.............................'], m: ['ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg', 'gsgsggggggggsgggggggggggggggs', 'ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg'],
      start: [0, 2, 1], goal: [18, 2], clear: ['goal'],
      tests: [{ h: ['.............................', '111111111.111111111.111111111', '232322222.223222222.222222223', '111111111.111111111.111111111', '.............................'], m: ['ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg', 'gsgsggggggggsgggggggggggggggs', 'ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg'], goal: [18, 2] }, { h: ['.............................', '111111111.111111111.111111111', '222232222.222223223.222222232', '111111111.111111111.111111111', '.............................'], m: ['ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg', 'ggggsggggggggggsggsggggggggsg', 'ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg'], goal: [8, 2] }, { h: ['.............................', '111111111.111111111.111111111', '222322222.222222322.222222223', '111111111.111111111.111111111', '.............................'], m: ['ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg', 'gggsggggggggggggsgggggggggggs', 'ggggggggggggggggggggggggggggg', 'ggggggggggggggggggggggggggggg'], goal: [18, 2] }],
      palette: ['fwd', 'right', 'left', 'jump', 'wd', 'rep', 'if', 'while'], conds: ['pathF', 'pathW', 'wallF', 'atGoal'],
      ranges: { rep: [1, 20] },
      model: [['rep', 12, [['if', '?pathF', [['fwd', 1]], [['if', '?pathW', [['wd', 1]], [['wd', -1]]]]]]]],
      intro: 'チャレンジ！ 世界が3つ（w=0・1・2）。ゴールがどの世界にあるかもパターンでちがう。'
    },
    /* ---------- おまけ 17 あんごう ---------- */
    {
      id: '17-1', ch: 17, name: 'ずらし暗号', robot: 'carrier', letters: true,
      h: ['.22222..', '.22222..', '22222222'], start: [0, 2, 1], clear: ['panels'],
      cargos: [[1, 0, 21], [2, 0, 18], [3, 0, 5], [4, 0, 18], [5, 0, 23]], panels: [{ at: [1, 1], want: 18 }, { at: [2, 1], want: 15 }, { at: [3, 1], want: 2 }, { at: [4, 1], want: 15 }, { at: [5, 1], want: 20 }],
      tests: [{ cargos: [[1, 0, 21], [2, 0, 18], [3, 0, 5], [4, 0, 18], [5, 0, 23]], panels: [{ at: [1, 1], want: 18 }, { at: [2, 1], want: 15 }, { at: [3, 1], want: 2 }, { at: [4, 1], want: 15 }, { at: [5, 1], want: 20 }] }, { cargos: [[1, 0, 11], [2, 0, 4], [3, 0, 19], [4, 0, 19], [5, 0, 2]], panels: [{ at: [1, 1], want: 8 }, { at: [2, 1], want: 1 }, { at: [3, 1], want: 16 }, { at: [4, 1], want: 16 }, { at: [5, 1], want: 25 }] }, { cargos: [[1, 0, 23], [2, 0, 18], [3, 0, 14], [4, 0, 2], [5, 0, 18]], panels: [{ at: [1, 1], want: 20 }, { at: [2, 1], want: 15 }, { at: [3, 1], want: 11 }, { at: [4, 1], want: 25 }, { at: [5, 1], want: 15 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'write'], conds: ['cmp'], vars: ['apple'], toks: ['apple', '@boxLL'], ops: ['+', '-'],
      model: [['rep', 5, [['fwd', 1], ['set', 'apple', ['-', '@boxLL', 3]], ['if', ['<', 'apple', 1], [['add', 'apple', 26]]], ['write', 'apple']]]],
      intro: 'むこうのはこは、文字を3つずつ後ろにずらした暗号（A→D、B→E…、X→A）。A=1、B=2…Z=26 という数として読めるよ。3つもどして、左のパネルに本当の文字を書こう。まちがえるとおしまい。'
    },
    {
      id: '17-2', ch: 17, name: 'かぎはいくつ？', robot: 'carrier', letters: true,
      h: ['.22222..', '222222..', '22222222'], start: [0, 2, 1], clear: ['panels'],
      cargos: [[0, 1, 5], [1, 0, 8], [2, 0, 17], [3, 0, 10], [4, 0, 6], [5, 0, 23]], panels: [{ at: [1, 1], want: 3 }, { at: [2, 1], want: 12 }, { at: [3, 1], want: 5 }, { at: [4, 1], want: 1 }, { at: [5, 1], want: 18 }],
      tests: [{ cargos: [[0, 1, 5], [1, 0, 8], [2, 0, 17], [3, 0, 10], [4, 0, 6], [5, 0, 23]], panels: [{ at: [1, 1], want: 3 }, { at: [2, 1], want: 12 }, { at: [3, 1], want: 5 }, { at: [4, 1], want: 1 }, { at: [5, 1], want: 18 }] }, { cargos: [[0, 1, 10], [1, 0, 23], [2, 0, 11], [3, 0, 17], [4, 0, 19], [5, 0, 13]], panels: [{ at: [1, 1], want: 13 }, { at: [2, 1], want: 1 }, { at: [3, 1], want: 7 }, { at: [4, 1], want: 9 }, { at: [5, 1], want: 3 }] }, { cargos: [[0, 1, 20], [1, 0, 13], [2, 0, 7], [3, 0, 3], [4, 0, 6], [5, 0, 25]], panels: [{ at: [1, 1], want: 19 }, { at: [2, 1], want: 13 }, { at: [3, 1], want: 9 }, { at: [4, 1], want: 12 }, { at: [5, 1], want: 5 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'write'], conds: ['cmp'], vars: ['apple', 'banana'], toks: ['apple', 'banana', '@boxL', '@boxLL'], ops: ['+', '-', '%'],
      model: [['set', 'banana', '@boxL'], ['rep', 5, [['fwd', 1], ['write', ['+', ['%', ['+', ['-', '@boxLL', 'banana'], 25], 26], 1]]]]],
      intro: 'ずらす数（かぎ）はスタートの左のはこ。パターンごとにちがう。「26で割った余り」を使うと、Zの先がAにもどるのをうまく計算できるよ。'
    },
    {
      id: '17-3', ch: 17, name: '公開かぎ暗号', robot: 'carrier',
      h: ['.2222...', '.2222...', '22222222'], start: [0, 2, 1], clear: ['panels'],
      cargos: [[1, 0, 2], [2, 0, 5], [3, 0, 7], [4, 0, 10]], panels: [{ at: [1, 1], want: 8 }, { at: [2, 1], want: 26 }, { at: [3, 1], want: 13 }, { at: [4, 1], want: 10 }],
      tests: [{ cargos: [[1, 0, 2], [2, 0, 5], [3, 0, 7], [4, 0, 10]], panels: [{ at: [1, 1], want: 8 }, { at: [2, 1], want: 26 }, { at: [3, 1], want: 13 }, { at: [4, 1], want: 10 }] }, { cargos: [[1, 0, 4], [2, 0, 6], [3, 0, 8], [4, 0, 3]], panels: [{ at: [1, 1], want: 31 }, { at: [2, 1], want: 18 }, { at: [3, 1], want: 17 }, { at: [4, 1], want: 27 }] }, { cargos: [[1, 0, 11], [2, 0, 13], [3, 0, 2], [4, 0, 9]], panels: [{ at: [1, 1], want: 11 }, { at: [2, 1], want: 19 }, { at: [3, 1], want: 8 }, { at: [4, 1], want: 3 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'write'], conds: ['cmp'], vars: ['apple'], toks: ['apple', '@boxLL'], ops: ['+', '-', '×', '%'],
      model: [['rep', 4, [['fwd', 1], ['set', 'apple', 1], ['rep', 3, [['set', 'apple', ['%', ['×', 'apple', '@boxLL'], 33]]]], ['write', 'apple']]]],
      intro: 'みんなに見せてよい「かぎ」（3と33）で数をかくす。数を3回かけて、そのたびに33で割った余りにする。これがインターネットでも使われている「公開かぎ暗号」のしくみ（ほんものは、ものすごく大きな数）。'
    },
    {
      id: '17-4', ch: 17, name: 'チャレンジ：ひみつのかぎ', robot: 'carrier', letters: 'panels', challenge: true,
      h: ['.22222..', '.22222..', '22222222'], start: [0, 2, 1], clear: ['panels'],
      cargos: [[1, 0, 24], [2, 0, 9], [3, 0, 8], [4, 0, 9], [5, 0, 14]], panels: [{ at: [1, 1], want: 18 }, { at: [2, 1], want: 15 }, { at: [3, 1], want: 2 }, { at: [4, 1], want: 15 }, { at: [5, 1], want: 20 }],
      tests: [{ cargos: [[1, 0, 24], [2, 0, 9], [3, 0, 8], [4, 0, 9], [5, 0, 14]], panels: [{ at: [1, 1], want: 18 }, { at: [2, 1], want: 15 }, { at: [3, 1], want: 2 }, { at: [4, 1], want: 15 }, { at: [5, 1], want: 20 }] }, { cargos: [[1, 0, 28], [2, 0, 19], [3, 0, 3], [4, 0, 12], [5, 0, 26]], panels: [{ at: [1, 1], want: 19 }, { at: [2, 1], want: 13 }, { at: [3, 1], want: 9 }, { at: [4, 1], want: 12 }, { at: [5, 1], want: 5 }] }, { cargos: [[1, 0, 19], [2, 0, 1], [3, 0, 13], [4, 0, 3], [5, 0, 27]], panels: [{ at: [1, 1], want: 13 }, { at: [2, 1], want: 1 }, { at: [3, 1], want: 7 }, { at: [4, 1], want: 9 }, { at: [5, 1], want: 3 }] }],
      palette: ['fwd', 'right', 'left', 'rep', 'if', 'while', 'set', 'add', 'sub', 'write'], conds: ['cmp'], vars: ['apple'], toks: ['apple', '@boxLL'], ops: ['+', '-', '×', '%'],
      model: [['rep', 5, [['fwd', 1], ['set', 'apple', 1], ['rep', 7, [['set', 'apple', ['%', ['×', 'apple', '@boxLL'], 33]]]], ['write', 'apple']]]],
      intro: 'チャレンジ！ 公開かぎ（3と33）でかくした文字を、ひみつのかぎ 7 でもどそう。7回かけて、そのたびに33で割った余り。もどった数は文字（A=1…）になるよ。'
    }
  ];

  // 画面に出す番号は、章の中で並んでいる順につける（id は保存データのために変えない。バグ直しは「5-🔧」）
  (function () {
    var cnt = {};
    STAGES.forEach(function (st) {
      if (st.bug) { st.label = st.ch + '-🔧'; return; }
      cnt[st.ch] = (cnt[st.ch] || 0) + 1;
      st.label = st.ch + '-' + cnt[st.ch];
    });
  })();

  /* ---------- 実践モード（広いマップ・答えはいくつもある・ポイントでスコアをきそう） ---------- */
  // unlock：このステージに合格すると開く（3章から14章まで、章のチャレンジごとに1つずつ。開く順に並べる）。points：はじめの持ち点
  // waves：敵のウェーブ（ウェーブごとに作戦→実行）。rounds：ウェーブのないステージで出発できる回数。model はラウンドごとのプログラムの配列
  // コストは持ち物式：ブロックは一度買うと手元に残り、ラウンドごとに、持っている数より多く使う分だけ払う
  var ARENAS = [
    {
      id: 'a1',
      arena: true,
      ch: 1,
      unlock: '3-6',
      name: 'コインの草原',
      robot: 'weapon',
      points: 30,
      rounds: 2,
      h: ['11111111111111', '11111111111111', '11111111..1111', '11111111..1111',
        '11122111111111', '11122111111111', '11111111111111', '11111111111111',
        '11111111111111', '11111111111111', '11111111111111', '11111111111111'],
      start: [0, 11, 0],
      goal: [13, 0],
      clear: ['goal'],
      coins: [[3, 9], [5, 9], [7, 9], [9, 9], [12, 7], [12, 5], [12, 3], [3, 4], [4, 5], [6, 1], [0, 5]],
      rocks: [[12, 1, 3], [6, 9, 3]],
      enemies: [{ t: 'normal', at: [13, 6], d: 3, path: [[13, 6], [12, 6], [11, 6], [10, 6]] }, { t: 'swarm', at: [5, 6], d: 1, path: [[3, 6], [4, 6], [5, 6], [6, 6], [7, 6]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep'],
      wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['fwd', 2], ['right'], ['fwd', 1], ['attack'], ['fwd', 11], ['left'], ['attack'], ['fwd', 6], ['attack'], ['fwd', 3], ['right'], ['fwd', 1]], weapon: [['energy', '+', 3], ['energy', '+', 3]] },
      alt: [{ r0: [['fwd', 11], ['right'], ['fwd', 13]], weapon: [] }],
      intro: '広い草原。ゴールに着けばクリア。コインを拾ったり、敵をたおしたり、岩をこわしたりするとポイントがふえる。2回まで出発できる（1回目が終わったところから、2回目のプログラムで続ける）。どこを通るか考えよう。'
    },
    {
      id: 'a2',
      arena: true,
      ch: 2,
      unlock: '4-6',
      name: 'まもれ！見はり小屋',
      robot: 'carrier',
      points: 35,
      h: ['11111111111111', '11111111111111', '11111111111111', '11111111111111',
        '11111111111111', '11111111111111', '11111111111111', '11111111111111',
        '11111111111111', '11111111111111'],
      start: [0, 9, 1],
      defend: [1, 4],
      clear: ['defend'],
      depots: [[2, 9]],
      coins: [[4, 7], [8, 9], [6, 2], [11, 4, 5]],
      waves: [{ spawns: [[3, 13, 1], [5, 13, 8], [9, 13, 1], [11, 13, 8]] }, { spawns: [[3, 13, 1, 'swarm'], [4, 13, 8, 'swarm'], [7, 13, 1], [8, 13, 8], [11, 13, 1, 'swarm'], [12, 13, 8, 'swarm']] }, { spawns: [[3, 13, 1], [4, 13, 8], [6, 13, 1], [7, 13, 8], [9, 13, 1, 'swarm'], [10, 13, 8, 'swarm'], [12, 13, 1], [13, 13, 8]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep'],
      model: [[['fwd', 1], ['pick'], ['left'], ['fwd', 3], ['right'], ['fwd', 2], ['drop']], [['right'], ['right'], ['fwd', 2], ['left'], ['fwd', 3], ['left'], ['pick'], ['left'], ['fwd', 3], ['right'], ['fwd', 1], ['drop']], []],
      ng: [[[[['fwd', 1], ['pick'], ['left'], ['fwd', 3], ['right'], ['fwd', 2], ['drop']], [], []], 'タレット1つだけ']],
      intro: 'きょてん（旗）を守ろう。敵は3回（ウェーブ）に分けて、右から来る。ウェーブのあいだに、プログラムを書きかえられる。運ぶロボで、タレット置き場の前で「持つ」とタレットを受け取れる（5ポイント）。「下ろす」で置くと、近くの敵を自動でうつよ。'
    },
    {
      id: 'a3',
      arena: true,
      ch: 4,
      unlock: '5-6',
      name: '島めぐり',
      robot: 'builder',
      points: 45,
      rounds: 2,
      inventory: 6,
      blockCost: 1,
      h: ['111..111..111', '111..111..111', '111..111..111', '.............',
        '.............', '111..111..111', '111..121..111', '111..111..111',
        '.............', '.............', '111..111..111', '111..111..111',
        '111..111..111'],
      start: [1, 11, 0],
      clear: ['coins'],
      coins: [[1, 6, 4], [1, 1, 4], [6, 1, 4], [6, 6, 8], [6, 11, 4], [11, 11, 4], [11, 6, 4], [11, 1, 4]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep'],
      wheres: ['front', 'below', 'above'],
      model: [['rep', 3, [['rep', 2, [['fwd', 1], ['rep', 2, [['place', 'below'], ['fwd', 1]]], ['fwd', 2]]], ['right']]], ['fwd', 1], ['rep', 2, [['place', 'below'], ['fwd', 1]]], ['fwd', 2], ['right'], ['fwd', 1], ['rep', 2, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['jump']],
      intro: '島にあるコインを全部集めよう。島のあいだは、工事ロボでブロックを置いて橋をかける。ブロックは6こ。なくなったら、1こ1ポイントで買って置ける。2回まで出発できる。'
    },
    {
      id: 'a13',
      arena: true,
      ch: 5,
      unlock: '6-6',
      name: 'オアシスの守り',
      robots: [{ t: 'carrier', at: [6, 9, 3] }, { t: 'weapon', at: [7, 7, 0] }],
      points: 40,
      h: ['111111111111111', '111111111111111', '111111111111111', '111..11111..111',
        '111..11111..111', '111111111111111', '111111111111111', '111111111111111',
        '111111111111111', '111111111111111', '111..11111..111', '111..11111..111',
        '111111111111111', '111111111111111', '111111111111111'],
      start: [6, 9, 3],
      defend: [7, 7],
      clear: ['defend'],
      depots: [[5, 9]],
      coins: [[7, 2], [12, 7], [7, 12], [2, 7], [5, 5, 4], [9, 9, 4]],
      rocks: [[1, 1, 6, 1], [13, 1, 9, 1], [1, 13, 12, 1], [13, 13, 6, 1]],
      waves: [{ spawns: [[8, 14, 7], [11, 14, 7], [14, 14, 7, 'swarm'], [17, 14, 7]] }, { spawns: [[6, 7, 0], [8, 0, 7], [10, 7, 0, 'swarm'], [12, 0, 7, 'swarm'], [14, 7, 0], [16, 0, 7]] }, { spawns: [[6, 7, 0], [7, 14, 7], [8, 7, 14], [9, 0, 7], [12, 7, 0, 'swarm'], [13, 14, 7, 'swarm'], [14, 7, 14], [15, 0, 7], [18, 7, 0], [19, 14, 7]] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'] },
      wpalette: ['energy', 'rep', 'if', 'while'],
      conds: ['enemyF', 'rockF', 'pathF', 'wallF', 'atGoal', 'cmp'],
      vals: ['hp', 'energy'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['pick'], ['right'], ['right'], ['fwd', 1], ['drop']], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }, { r0: [['right'], ['right'], ['fwd', 1], ['pick'], ['right'], ['fwd', 2], ['drop'], ['right'], ['right'], ['fwd', 2]], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }],
      ng: [[[{ r0: [['pick'], ['right'], ['right'], ['fwd', 1], ['drop']], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]] }], 'タレット1つ（東だけ）']],
      intro: 'さばくのオアシス。敵は3回のウェーブで、だんだん多くの方向から来る。次のウェーブの敵がどこから来るかは、前もってわかる。タレットの場所や、武器ロボの動きを、ウェーブごとに考えよう。すみのクリスタルをこわすとポイントになる。'
    },
    {
      // マグマの谷：運ぶロボでマグマをくんで、みぞに流す。きょてんの近くに流すと、きょてんに入って負け。空飛ぶ敵はマグマが効かない
      id: 'a19',
      arena: true,
      ch: 6,
      unlock: '6-6',
      name: 'マグマの谷',
      points: 40,
      h: ['5555555555555',
        '4444444344444',
        '4444444444444',
        '4444444444444',
        '4111111111111',
        '4444444444444',
        '4444444444444',
        '4444444344444',
        '5555555555555'],
      robots: [{ t: 'carrier', at: [7, 2, 0] }, { t: 'carrier', at: [3, 5, 3] }],
      start: [7, 2, 0],
      defend: [1, 4],
      clear: ['defend'],
      magma: { pool: [[7, 3, 1], [7, 3, 7]], max: 2, jar: 5, cost: 3 },
      depots: [[2, 5]],
      coins: [[9, 4, 5], [11, 2], [11, 6]],
      waves: [{ spawns: [[6, 12, 4], [9, 12, 4], [12, 12, 4], [15, 12, 4]] },
        { spawns: [[2, 12, 4, null, 12], [4, 12, 2, 'fly'], [6, 12, 4, null, 12], [8, 12, 6, 'fly'], [10, 12, 4, 'swarm'], [12, 12, 4, null, 12]] },
        { spawns: [[2, 12, 4, null, 12], [3, 12, 2, 'fly'], [5, 12, 4, 'swarm'], [6, 12, 6, 'fly'], [8, 12, 4, null, 12], [10, 12, 2, 'fly'], [11, 12, 4, null, 12], [13, 12, 6, 'fly'], [15, 12, 4, null, 12]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep'],
      // 早めにマグマを流すと、下ろしたところがマグマだまりになって、そのあとも歩く敵をたおし続ける（空飛ぶ敵はタレットで）
      model: [{ r0: [['wait', 3], ['pick'], ['right'], ['right'], ['fwd', 1], ['drop']], r1: [] },
        { r0: [], r1: [['pick'], ['right'], ['right'], ['drop']] },
        { r0: [], r1: [] }],
      modelNoMagma: [{ r0: [], r1: [['pick'], ['left'], ['drop']] },
        { r0: [], r1: [['right'], ['pick'], ['left'], ['left'], ['drop']] },
        { r0: [], r1: [['left'], ['left'], ['pick'], ['right'], ['wait', 3], ['drop']] }],
      ng: [[[{ r0: [['pick'], ['left'], ['fwd', 4], ['left'], ['fwd', 1], ['drop']], r1: [] }], 'きょてんの近くにマグマを流す']],
      intro: '谷のみぞを、敵が右から来る。運ぶロボは「持つ」でマグマだまりからマグマをくめる（3ポイント）。みぞに下ろすと、そこがマグマだまりになって広がり、地面を歩く敵をたおす。流れたマグマは3ターンで固まって岩になる。きょてんの近くに流すとマグマがきょてんに入って負け。コインやタレットやロボットもこわれる。空飛ぶ敵にはマグマが効かないので、タレットも使おう。'
    },
    {
      id: 'a8',
      arena: true,
      ch: 3,
      unlock: '7-6',
      name: 'タレットをプログラム',
      robot: 'carrier',
      points: 50,
      tprog: true,
      h: ['3313333333333', '3313333333333', '3313333333333', '3313333333333',
        '3313333111111', '3313333313333', '3313333313333', '3313333313333',
        '3311111111113', '3313333311113', '3333333311113', '3333333311113'],
      m: ['ssgssssssssss', 'ssgssssssssss', 'ssgssssssssss', 'ssgssssssssss',
        'ssgssssgggggg', 'ssgsssssgssss', 'ssgsssssgssss', 'ssgsssssgssss',
        'ssggggggggggs', 'ssgsssssggggs', 'ssssssssggggs', 'ssssssssggggs'],
      start: [9, 10, 3],
      defend: [10, 10],
      clear: ['defend'],
      depots: [[9, 11]],
      turret: { max: 2 },
      waves: [{ spawns: [[18, 2, 0, 'normal', 9], [22, 2, 0, 'normal', 9], [26, 2, 0, 'normal', 9], [30, 2, 0, 'swarm'], [34, 2, 0, 'normal', 9]] }, { spawns: [[28, 12, 4, 'normal', 9], [32, 12, 4, 'normal', 9], [36, 12, 4, 'normal', 9], [40, 12, 4, 'swarm'], [44, 12, 4, 'normal', 9]] }, { spawns: [[6, 2, 0, 'normal', 9], [8, 12, 4, 'normal', 9], [10, 2, 0, 'normal', 9], [12, 12, 4, 'normal', 9], [14, 2, 0, 'swarm'], [16, 12, 4, 'swarm'], [18, 2, 0, 'normal', 9], [20, 12, 4, 'normal', 9], [22, 2, 0, 'normal', 9], [24, 12, 4, 'normal', 9]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if'],
      tpalette: ['right', 'left', 'attack', 'wait', 'rep', 'if'],
      conds: ['enemyF', 'wallF'],
      ranges: { rep: [1, 20] },
      model: [{ r0: [['left'], ['pick'], ['right'], ['fwd', 1], ['right'], ['fwd', 2], ['left'], ['fwd', 6], ['left'], ['drop'], ['left'], ['fwd', 6], ['right'], ['fwd', 2]], T: [['if', '?wallF', [['rep', 2, [['right']]]]], ['rep', 20, [['rep', 3, [['attack']]]]]] }, { r0: [['left'], ['fwd', 1], ['right'], ['pick'], ['right'], ['fwd', 1], ['right'], ['fwd', 6], ['left'], ['drop'], ['left'], ['fwd', 4], ['left'], ['fwd', 3], ['right'], ['fwd', 3]], T: [['if', '?wallF', [['rep', 2, [['right']]]]], ['rep', 20, [['rep', 3, [['attack']]]]]] }, { r0: [], T: [['if', '?wallF', [['rep', 2, [['right']]]]], ['rep', 20, [['rep', 3, [['attack']]]]]] }],
      ng: [[[{ r0: [['left'], ['pick'], ['right'], ['fwd', 1], ['right'], ['fwd', 2], ['left'], ['fwd', 6], ['left'], ['drop'], ['left'], ['fwd', 6], ['right'], ['fwd', 2]], T: [] }, { r0: [['left'], ['fwd', 1], ['right'], ['pick'], ['right'], ['fwd', 1], ['right'], ['fwd', 6], ['left'], ['drop'], ['left'], ['fwd', 4], ['left'], ['fwd', 3], ['right'], ['fwd', 3]], T: [] }, { r0: [], T: [] }], 'タレットのプログラムなし（自動でうつだけ）']],
      intro: 'タレットにプログラムを入れられる！「🗼タレット」のタブのプログラムで、置いたタレットがそれぞれ動く。はじめの向きは、置いたときの運ぶロボの向き。前の5マス先までうてる。この敵はかたいので、自動でうつだけでは止められない。'
    },
    {
      id: 'a14',
      arena: true,
      ch: 1,
      unlock: '8-6',
      name: '宝島の探検',
      robot: 'weapon',
      points: 30,
      rounds: 3,
      h: ['.111111..111111.', '1111111..1233331', '1122211..1233331', '1122211..1233331',
        '1122211..1111111', '1111111111111111', '1111111..1111111', '1111111..1111111',
        '1111111..1111111', '1111111..1111111', '1111111111111111', '1111111..1111111',
        '1111111..1111111', '.111111..111111.'],
      start: [1, 12, 0],
      goal: [13, 2],
      clear: ['goal'],
      coins: [[3, 3, 5], [1, 6], [5, 8], [10, 12], [13, 11], [12, 7], [14, 5], [11, 2, 5], [5, 1]],
      rocks: [[7, 5, 6], [8, 5, 6]],
      enemies: [{ t: 'normal', at: [4, 10], d: 1, path: [[2, 10], [3, 10], [4, 10], [5, 10], [6, 10]] }, { t: 'normal', at: [12, 9], d: 0, path: [[12, 11], [12, 10], [12, 9], [12, 8], [12, 7], [12, 6]] }, { t: 'swarm', at: [10, 5], d: 1, path: [[9, 5], [10, 5], [11, 5], [12, 5], [13, 5]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add'],
      wpalette: ['energy', 'rep', 'if', 'while'],
      conds: ['enemyF', 'rockF', 'pathF', 'wallF', 'holeF', 'atGoal', 'safeF', 'cmp'],
      vals: ['hp', 'energy', 'x', 'z'],
      vars: ['apple'],
      toks: ['apple', '@x', '@z'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['fwd', 7], ['right'], ['fwd', 4], ['attack'], ['attack'], ['fwd', 2]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] }, { r0: [['attack'], ['fwd', 3], ['left'], ['fwd', 1], ['jump'], ['right'], ['jump'], ['fwd', 2], ['left'], ['fwd', 1]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] }],
      intro: '宝の島。高台の宝（ゴール）にたどり着こう。川をこえる道は2つ。コイン・敵・岩でポイントがふえる。3回まで出発できるので、1回目でようすを見てから、次のプログラムを考えてもいい。'
    },
    {
      id: 'a6',
      arena: true,
      ch: 4,
      unlock: '9-6',
      name: '工兵のとりで',
      robots: [{ t: 'carrier', at: [1, 8, 1] }, { t: 'weapon', at: [2, 6, 1] }],
      points: 50,
      tprog: true,
      h: ['111111111111111', '111111111111111', '333333111111111', '111113111111111',
        '111113111111111', '111113111111111', '111113111111111', '111113111111111',
        '111113111111111', '111113111111111', '331333111111111', '111111111111111',
        '111111111111111'],
      start: [1, 8, 1],
      defend: [2, 6],
      clear: ['defend'],
      depots: [[1, 9]],
      coins: [[9, 6], [12, 1], [12, 11]],
      waves: [{ spawns: [[6, 14, 6], [12, 14, 2, 'sapper'], [16, 14, 10], [20, 14, 6, 'swarm']] }, { spawns: [[6, 14, 6, 'sapper'], [10, 14, 2], [12, 14, 10, 'swarm'], [16, 14, 6, 'sapper']] }, { spawns: [[6, 14, 2], [8, 14, 10], [12, 14, 6, 'sapper'], [14, 14, 2, 'swarm']] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'] },
      wpalette: ['energy', 'rep', 'if'],
      tpalette: ['right', 'left', 'attack', 'wait', 'rep', 'if', 'while'],
      conds: ['enemyF', 'pathF', 'wallF', 'enemyLeft', 'cmp'],
      vals: ['hp'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['right'], ['pick'], ['left'], ['fwd', 2], ['drop'], ['right'], ['right'], ['fwd', 2], ['left'], ['pick'], ['left'], ['left'], ['fwd', 3], ['right'], ['fwd', 2], ['drop']], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }],
      ng: [[[{ r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, { r0: [], r1: [['rep', 3, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }], 'タレットなし']],
      intro: '敵「工兵」は、土のかべをこわして近道してくる。運ぶロボでタレットを置いて、武器ロボといっしょに、3回のウェーブからきょてんを守ろう。運ぶロボが先に動き、終わったら武器ロボが動くよ。'
    },
    {
      id: 'a15',
      arena: true,
      ch: 9,
      unlock: '10-6',
      name: '3台で大そうじ',
      robots: [{ t: 'weapon', at: [0, 2, 1] }, { t: 'weapon', at: [0, 6, 1] }, { t: 'weapon', at: [0, 10, 1] }],
      points: 30,
      mode: 'sim',
      rounds: 2,
      h: ['11111111111111111', '11111111111111111', '11111111111111111', '11111111111111111',
        '11222122212221211', '11111111111111111', '11111111111111111', '11111111111111111',
        '11222122212221211', '11111111111111111', '11111111111111111', '11111111111111111',
        '11111111111111111'],
      start: [0, 2, 1],
      clear: ['coins'],
      coins: [[3, 1], [7, 3], [11, 1], [15, 3], [3, 5], [7, 7], [11, 5], [15, 7], [3, 9], [7, 11], [11, 9], [15, 11]],
      rocks: [[9, 2, 6], [9, 10, 6]],
      enemies: [{ t: 'normal', at: [9, 3], d: 3 }, { t: 'normal', at: [9, 7], d: 3 }, { t: 'normal', at: [9, 11], d: 3 }, { t: 'swarm', at: [14, 0], d: 3, path: [[16, 0], [15, 0], [14, 0], [13, 0], [12, 0]] }],
      funcs: [{ name: 'A', params: [] }],
      palette: { weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'call'] },
      fpalette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while'],
      wpalette: ['energy', 'rep', 'if', 'while'],
      conds: ['enemyF', 'rockF', 'pathF', 'wallF', 'cmp'],
      vals: ['hp', 'energy'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['call', 'A']], r1: [['call', 'A']], r2: [['call', 'A']], A: [['fwd', 3], ['left'], ['fwd', 1], ['right'], ['fwd', 4], ['right'], ['fwd', 2], ['left'], ['attack'], ['fwd', 4], ['left'], ['fwd', 2], ['right'], ['fwd', 4], ['right'], ['fwd', 2]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] }],
      intro: '3台の武器ロボが同時に動く。コインを全部集めよう。見はりの敵もいる。3台が同じ動きをするところは、関数にまとめるとコストが下がる。2回まで出発できる。'
    },
    {
      id: 'a7',
      arena: true,
      ch: 10,
      unlock: '11-6',
      name: '川をはさんだ大決戦',
      robots: [{ t: 'carrier', at: [1, 7, 1] }, { t: 'weapon', at: [2, 8, 1] }],
      points: 60,
      mode: 'sim',
      tprog: true,
      h: ['111111111..111111111', '111111111..111111111', '111111111..111111111', '11111111111111111111',
        '111111111..111111111', '111113111..111111111', '111113111..111111111', '111113111..111221111',
        '111113111..111221111', '111113111..111111111', '111113111..111111111', '111113111..111111111',
        '11111111111111111111', '111111111..111111111', '111111111..111111111', '111111111..111111111'],
      start: [1, 7, 1],
      defend: [2, 8],
      clear: ['defend'],
      depots: [[0, 6], [0, 10]],
      coins: [[6, 2], [6, 14], [14, 1], [17, 6], [14, 14], [16, 10]],
      rocks: [[3, 2, 9, 1], [3, 14, 6, 1]],
      waves: [{ spawns: [[6, 19, 3], [8, 19, 12], [12, 19, 3, 'swarm'], [14, 19, 12, 'sapper'], [18, 19, 3], [20, 19, 12], [24, 19, 3, 'sapper']] }, { spawns: [[6, 19, 12, 'swarm'], [10, 19, 3], [12, 19, 12], [16, 19, 3, 'swarm'], [18, 19, 12, 'sapper'], [22, 19, 3], [24, 19, 12]] }, { spawns: [[6, 19, 3, 'sapper'], [8, 19, 12, 'swarm'], [12, 19, 3], [14, 19, 12], [18, 19, 3, 'sapper'], [20, 19, 12]] }],
      funcs: [{ name: 'A', params: ['n'] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until', 'call'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'call'] },
      fpalette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'attack', 'wait', 'rep', 'if', 'while'],
      wpalette: ['energy', 'rep', 'if', 'while'],
      tpalette: ['right', 'left', 'attack', 'wait', 'rep', 'if', 'while'],
      conds: ['enemyF', 'rockF', 'pathF', 'wallF', 'enemyLeft', 'cmp'],
      vals: ['hp', 'energy'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['left'], ['fwd', 1], ['left'], ['call', 'A', [1]], ['left'], ['fwd', 4], ['right'], ['call', 'A', [1]]], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }, { r0: [], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }, { r0: [], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }],
      ng: [[[{ r0: [], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }, { r0: [], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }, { r0: [], r1: [['rep', 4, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [['pick'], ['right'], ['right'], ['fwd', 'n'], ['drop'], ['right'], ['right'], ['fwd', 'n']] }], 'タレットなし']],
      intro: 'とても広いマップ。この2台は同時に動く。敵は川の橋をわたって、3回のウェーブで来る（工兵もいる）。同じ動きは関数Aにまとめて、数をわたして使うとコストが下がるよ。'
    },
    {
      id: 'a16',
      arena: true,
      ch: 12,
      unlock: '12-6',
      name: 'クリスタル鉱山',
      robots: [{ t: 'carrier', at: [1, 5, 0] }, { t: 'weapon', at: [3, 6, 1] }],
      points: 40,
      mode: 'sim',
      h: ['1111111111111111', '1111111111111111', '1111111133333331', '1111111111111111',
        '1111111111111111', '1111111111111111', '1111111111111111', '1111111111111111',
        '1111111111111111', '1111111133333331', '1111111111111111', '1111111111111111'],
      m: ['gggggggggggggggg', 'gggggggggggggggg', 'ggggggggsssssssg', 'gggggggggggggggg',
        'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg',
        'gggggggggggggggg', 'ggggggggsssssssg', 'gggggggggggggggg', 'gggggggggggggggg'],
      start: [1, 5, 0],
      defend: [1, 6],
      clear: ['defend'],
      depots: [[1, 4], [1, 8]],
      coins: [[6, 1], [6, 10], [13, 1, 4], [13, 10, 4]],
      rocks: [[9, 6, 9], [12, 6, 12], [10, 4, 6], [10, 8, 6], [12, 4, 23, 1, 5], [12, 8, 8, 1, 5], [14, 5, 17, 1, 5], [14, 7, 29, 1, 5]],
      waves: [{ spawns: [[10, 15, 0], [13, 15, 0], [16, 15, 0], [19, 15, 0]] }, { spawns: [[6, 15, 11], [8, 15, 11, 'swarm'], [10, 15, 11], [12, 15, 11, 'swarm'], [14, 15, 11]] }, { spawns: [[6, 15, 0], [7, 15, 11], [9, 15, 0, 'swarm'], [10, 15, 11, 'swarm'], [12, 15, 0], [13, 15, 11], [15, 15, 0], [16, 15, 11]] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'sub'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'sub'] },
      wpalette: ['energy', 'rep', 'set', 'if', 'while'],
      conds: ['rockF', 'targetF', 'enemyF', 'big', 'small', 'pathF', 'wallF'],
      vars: ['apple', 'banana', 'grape'],
      toks: ['apple', 'banana', 'grape'],
      ops: ['+', '-', '÷'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], val: [0, 30] },
      model: [{ r0: [['pick'], ['right'], ['fwd', 1], ['drop'], ['right'], ['right'], ['fwd', 1], ['left'], ['fwd', 2], ['pick'], ['left'], ['fwd', 1], ['drop']], r1: [['fwd', 2], ['attack'], ['fwd', 3], ['attack'], ['right'], ['right'], ['fwd', 5]], weapon: [['rep', 4, [['energy', '+', 3]]]] }, { r0: [], r1: [], weapon: [['rep', 4, [['energy', '+', 3]]]] }, { r0: [], r1: [], weapon: [['rep', 4, [['energy', '+', 3]]]] }],
      ng: [[[{ r0: [], r1: [['fwd', 2], ['attack'], ['fwd', 3], ['attack'], ['right'], ['right'], ['fwd', 5]], weapon: [['rep', 4, [['energy', '+', 3]]]] }, { r0: [], r1: [], weapon: [['rep', 4, [['energy', '+', 3]]]] }, { r0: [], r1: [], weapon: [['rep', 4, [['energy', '+', 3]]]] }], 'タレットなし']],
      intro: 'クリスタルの鉱山。岩をこわすと3、数の見えないナゾのクリスタル（1〜30、5回まで）をこわすと8ポイント。そのあいだも、敵が3回のウェーブで、きょてんをねらってくる。ほるか、守るか。2台は同時に動く。'
    },
    {
      id: 'a17',
      arena: true,
      ch: 13,
      unlock: '13-6',
      name: '迷路を作って守れ',
      robots: [{ t: 'builder', at: [6, 3, 0] }, { t: 'carrier', at: [1, 8, 2] }],
      points: 50,
      mode: 'sim',
      inventory: 8,
      blockCost: 1,
      h: ['111111131111111', '111111111111111', '111111131111111', '111111131111111',
        '111111131111111', '111111111111111', '111111131111111', '111111131111111',
        '111111131111111', '111111111111111', '111111131111111'],
      m: ['gggggggsggggggg', 'ggggggggggggggg', 'gggggggsggggggg', 'gggggggsggggggg',
        'gggggggsggggggg', 'ggggggggggggggg', 'gggggggsggggggg', 'gggggggsggggggg',
        'gggggggsggggggg', 'ggggggggggggggg', 'gggggggsggggggg'],
      start: [6, 3, 0],
      defend: [1, 5],
      clear: ['defend'],
      depots: [[1, 9]],
      coins: [[12, 1], [12, 9], [10, 5, 4], [3, 1], [3, 10]],
      waves: [{ spawns: [[14, 14, 2, 'normal', 9], [17, 14, 5, 'normal', 9], [20, 14, 8, 'normal', 9], [23, 14, 5, 'normal', 9]] }, { spawns: [[6, 14, 2, 'normal', 9], [8, 14, 8, 'swarm'], [10, 14, 5, 'normal', 9], [12, 14, 2, 'swarm'], [14, 14, 8, 'normal', 9], [16, 14, 5, 'normal', 9]] }, { spawns: [[6, 14, 5, 'sapper'], [10, 14, 2], [14, 14, 8], [18, 14, 5, 'sapper'], [22, 14, 2, 'swarm'], [26, 14, 8], [30, 14, 5, 'sapper']] }],
      funcs: [{ name: 'P', params: [] }],
      palette: { builder: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'call'], carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'call'] },
      fpalette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'pick', 'drop', 'wait', 'rep', 'if', 'while'],
      conds: ['pathF', 'wallF', 'enemyF', 'cmp'],
      vals: ['x', 'z'],
      vars: ['apple'],
      toks: ['apple', '@x', '@z'],
      wheres: ['front', 'below', 'above'],
      ranges: { rep: [1, 20] },
      model: [{ r0: [['fwd', 2], ['right'], ['place', 'front'], ['place', 'above'], ['right'], ['fwd', 4], ['left'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 5]], r1: [['pick'], ['left'], ['fwd', 3], ['drop'], ['right'], ['right'], ['fwd', 3], ['left'], ['pick'], ['left'], ['fwd', 3], ['left'], ['fwd', 1], ['drop'], ['left'], ['fwd', 3]], P: [] }, { r0: [], r1: [], P: [] }, { r0: [], r1: [], P: [] }],
      ng: [[[{ r0: [], r1: [['pick'], ['left'], ['fwd', 3], ['drop'], ['right'], ['right'], ['fwd', 3], ['left'], ['pick'], ['left'], ['fwd', 3], ['left'], ['fwd', 1], ['drop'], ['left'], ['fwd', 3]], P: [] }, { r0: [], r1: [], P: [] }, { r0: [], r1: [], P: [] }], 'すき間をふさがない']],
      intro: '石のかべに、すき間が3つ。工事ロボでブロックを2だん置くと、すき間をふさげる（敵は1だんならのぼる）。敵の通り道をしぼって、タレットを集めよう。3回めのウェーブには、ブロックをこわす工兵が来る。2台は同時に動く。'
    },
    {
      id: 'a11',
      arena: true,
      ch: 14,
      unlock: '14-6',
      name: '最後のとりで',
      robots: [{ t: 'carrier', at: [2, 7, 1] }, { t: 'weapon', at: [4, 9, 1] }, { t: 'builder', at: [6, 7, 1] }],
      points: 80,
      mode: 'sim',
      tprog: true,
      inventory: 6,
      blockCost: 1,
      h: ['1111111111111111111111', '1111111111111111111111', '1111111111111111111111', '1111111111111111111111',
        '3333133331111111111111', '1111111131111111111111', '1111111131111133111111', '1111111131111133111111',
        '11111111311111331..111', '11111111111111331..111', '1111111131111133111111', '1111111131111133111111',
        '1111111131111111111111', '1111111131111111111111', '3333133331111111111111', '1111111111111111111111',
        '1111111111111111111111', '1111111111111111111111'],
      m: ['gggggggggggggggggggggg', 'gggggggggggggggggggggg', 'gggggggggggggggggggggg', 'gggggggggggggggggggggg',
        'gggggggggggggggggggggg', 'gggggggggggggggggggggg', 'ggggggggggggggssgggggg', 'ggggggggggggggssgggggg',
        'ggggggggggggggssgggggg', 'ggggggggggggggssgggggg', 'ggggggggggggggssgggggg', 'ggggggggggggggssgggggg',
        'gggggggggggggggggggggg', 'gggggggggggggggggggggg', 'gggggggggggggggggggggg', 'gggggggggggggggggggggg',
        'gggggggggggggggggggggg', 'gggggggggggggggggggggg'],
      start: [2, 7, 1],
      defend: [4, 9],
      clear: ['defend'],
      depots: [[1, 6], [1, 12]],
      coins: [[12, 1, 4], [20, 4], [20, 13], [12, 16, 4], [11, 9], [18, 1], [18, 16]],
      rocks: [[3, 2, 9, 1], [3, 16, 9, 1], [16, 3, 6], [16, 14, 6]],
      waves: [{ spawns: [[20, 21, 2], [22, 21, 15, 'swarm'], [24, 4, 0, 'sapper'], [25, 4, 17], [27, 21, 2, 'swarm'], [29, 21, 15, 'sapper'], [30, 4, 0], [32, 4, 17], [34, 21, 2], [35, 21, 15, 'swarm'], [37, 4, 0, 'sapper'], [39, 4, 17], [40, 21, 2, 'swarm'], [42, 21, 15, 'sapper'], [44, 4, 0], [45, 4, 17]] }, { spawns: [[6, 21, 2], [8, 21, 15, 'swarm'], [9, 4, 0, 'sapper'], [11, 4, 17], [13, 21, 2, 'swarm'], [14, 21, 15, 'sapper'], [16, 4, 0], [18, 4, 17], [19, 21, 2], [21, 21, 15, 'swarm'], [23, 4, 0, 'sapper'], [24, 4, 17], [26, 21, 2, 'swarm'], [28, 21, 15, 'sapper'], [29, 4, 0], [31, 4, 17]] }, { spawns: [[6, 21, 2], [7, 21, 15, 'swarm'], [9, 4, 0, 'sapper'], [11, 4, 17], [12, 21, 2, 'swarm'], [14, 21, 15, 'sapper'], [16, 4, 0], [17, 4, 17], [19, 21, 2], [21, 21, 15, 'swarm'], [22, 4, 0, 'sapper'], [24, 4, 17], [26, 21, 2, 'swarm'], [27, 21, 15, 'sapper']] }],
      funcs: [{ name: 'A', params: ['n'] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until', 'call'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'call'], builder: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep', 'if', 'while', 'until', 'call'] },
      fpalette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'place', 'dig', 'attack', 'wait', 'rep', 'if', 'while'],
      wpalette: ['energy', 'rep', 'if', 'while'],
      tpalette: ['right', 'left', 'attack', 'wait', 'rep', 'if', 'while'],
      conds: ['enemyF', 'rockF', 'pathF', 'wallF', 'enemyLeft', 'cmp'],
      vals: ['hp', 'energy'],
      wheres: ['front', 'below', 'above'],
      ranges: { rep: [1, 20], energy: [1, 3], wrep: [1, 5], cmp: [0, 20] },
      model: [{ r0: [['left'], ['fwd', 1], ['left'], ['pick'], ['left'], ['fwd', 1], ['left'], ['drop'], ['right'], ['fwd', 5], ['right'], ['pick'], ['right'], ['right'], ['fwd', 3], ['left'], ['drop']], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }, { r0: [], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }, { r0: [], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }],
      ng: [[[{ r0: [], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }, { r0: [], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }, { r0: [], r1: [['rep', 6, [['rep', 20, [['if', '?enemyF', [['attack']], [['right']]]]]]]], r2: [], weapon: [['while', ['<', '@energy', 6], [['energy', '+', 3]]]], A: [], T: [] }], '武器ロボだけ']],
      intro: '最後のとりで。3台は同時に動く。敵は上・下・右から、工兵もまじって、3回の大きなウェーブで来る。タレット・かべ・武器ロボを、どう組み合わせてもいい。'
    }
  ];
  ARENAS.forEach(function (a, i) { a.label = 'じっせん' + (i + 1); });
  /* ---------- 2人であそぶ（同じ端末で、協力・対戦） ---------- */
  // 協力：1人1台ずつ受け持つ（じっせんモードと同じルール）。対戦：点対称のマップで、2人（またはCPU）が同時に動く
  var COOPS = [
    {
      id: 'c1',
      arena: true,
      coop: true,
      ch: 2,
      unlock: '3-6',
      name: '2人で運べ',
      points: 30,
      mode: 'sim',
      rounds: 2,
      robots: [{ t: 'carrier', at: [0, 7, 1] }, { t: 'weapon', at: [0, 1, 1] }],
      h: ['1111111111111', '1111111111111', '1111111111111', '1113331113331',
        '1111111111111', '1111111111111', '1111111111111', '1111111111111',
        '1111111111111'],
      start: [0, 7, 1],
      clear: ['cargo'],
      cargos: [[1, 7, 1], [1, 8, 1]],
      targets: [[11, 7], [11, 8]],
      enemies: [{ t: 'normal', at: [6, 7], d: 3 }, { t: 'normal', at: [8, 8], d: 3 }, { t: 'swarm', at: [10, 5], d: 2, path: [[10, 4], [10, 5], [10, 6]] }],
      coins: [[4, 1], [7, 1], [10, 1], [12, 4, 4], [6, 5]],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep'] },
      wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      intro: '2人で1台ずつ動かそう。運ぶロボは荷物2つを右の印まで運ぶ。武器ロボは、道をふさぐ敵をたおす。2台は同時に動く。',
      model: [{ r0: [['pick'], ['wait', 3], ['fwd', 10], ['drop'], ['right'], ['right'], ['fwd', 9], ['left'], ['pick'], ['fwd', 1], ['left'], ['fwd', 9], ['drop']], r1: [['fwd', 6], ['right'], ['fwd', 1], ['attack'], ['left'], ['fwd', 2], ['right'], ['fwd', 1], ['attack']], weapon: [['energy', '+', 3], ['energy', '+', 3]] }],
      ng: [[[{ r0: [['pick'], ['wait', 3], ['fwd', 10], ['drop'], ['right'], ['right'], ['fwd', 9], ['left'], ['pick'], ['fwd', 1], ['left'], ['fwd', 9], ['drop']], r1: [], weapon: [['energy', '+', 3], ['energy', '+', 3]] }], '武器ロボが何もしない']]
    },
    {
      id: 'c2',
      arena: true,
      coop: true,
      ch: 3,
      unlock: '3-6',
      name: '2人で守れ',
      points: 40,
      mode: 'sim',
      robots: [{ t: 'carrier', at: [5, 3, 3] }, { t: 'carrier', at: [9, 7, 1] }],
      h: ['111111111111111', '111111111111111', '111111111111111', '111111111111111',
        '111111111111111', '111111111111111', '111111111111111', '111111111111111',
        '111111111111111', '111111111111111', '111111111111111'],
      start: [5, 3, 3],
      defend: [7, 5],
      clear: ['defend'],
      depots: [[4, 3], [10, 7]],
      coins: [[1, 1], [13, 9], [7, 1], [7, 9]],
      waves: [{ spawns: [[6, 0, 5], [9, 14, 5], [12, 0, 5], [15, 14, 5]] }, { spawns: [[4, 0, 2], [5, 14, 8], [7, 0, 8, 'swarm'], [8, 14, 2, 'swarm'], [10, 0, 5], [11, 14, 5]] }, { spawns: [[4, 0, 2], [5, 14, 8], [6, 0, 5], [7, 14, 5], [8, 0, 8], [9, 14, 2], [11, 0, 5, 'swarm'], [12, 14, 5, 'swarm']] }],
      palette: { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep'] },
      intro: 'きょてんを、左右から来る敵から守ろう。1人1台の運ぶロボで、自分の側の置き場からタレットを受け取って置く。左はAさん、右はBさん。3つのウェーブがあるよ。',
      model: [{ r0: [['pick'], ['right'], ['right'], ['drop']], r1: [['pick'], ['right'], ['right'], ['drop']] }, { r0: [['right'], ['right'], ['pick'], ['left'], ['fwd', 1], ['left'], ['fwd', 1], ['drop']], r1: [['right'], ['right'], ['pick'], ['left'], ['fwd', 1], ['left'], ['fwd', 1], ['drop']] }, { r0: [], r1: [] }],
      ng: [[[{ r0: [['pick'], ['right'], ['right'], ['drop']], r1: [['pick'], ['right'], ['right'], ['drop']] }, { r0: [], r1: [] }, { r0: [], r1: [] }], 'タレット2つだけ']]
    }
  ];

  /* ---------- 2人であそぶ：はじめての人のれんしゅう（1つずつ、ボタンを光らせて教える） ---------- */
  var PRACTICE = [
    {
      id: 'pr1', lesson: 1, ch: 1, label: 'れんしゅう1', name: '動かそう', robot: 'carrier',
      h: ['11111', '12221', '12111', '12111', '12111', '11111'],
      start: [1, 4, 0], goal: [3, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left'],
      model: [['fwd', 3], ['right'], ['fwd', 2]],
      goalText: '旗まで行く',
      uses: '全部のゲーム',
      intro: 'プログラムの作り方と、動かし方をおぼえよう。光るわくのところを見てね。'
    },
    {
      id: 'pr2', lesson: 2, ch: 1, label: 'れんしゅう2', name: '持つ・下ろす', robot: 'carrier',
      h: ['11111', '11111', '11111', '11111', '11111'],
      start: [1, 4, 0], cargos: [[1, 3]], targets: [[3, 2]], clear: ['cargo'],
      palette: ['fwd', 'right', 'left', 'pick', 'drop'],
      model: [['pick'], ['fwd', 2], ['right'], ['fwd', 1], ['drop']],
      ng: [[[['pick'], ['fwd', 2], ['right'], ['fwd', 1]], '下ろさない']],
      goalText: '荷物を印に下ろす',
      uses: '協力',
      intro: '運ぶロボは、荷物を持って運べる。協力のステージで使うよ。'
    },
    {
      id: 'pr3', lesson: 3, ch: 3, label: 'れんしゅう3', name: 'ジャンプ・こうげき', robot: 'weapon', power: 1,
      h: ['121', '121', '121', '121', '121', '111'],
      start: [1, 5, 0], rocks: [[1, 2, 1]], goal: [1, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'attack'],
      model: [['jump'], ['attack'], ['fwd', 3]],
      ng: [[[['jump'], ['fwd', 3]], 'こうげきしない']],
      goalText: '岩をこわして旗へ',
      uses: 'レース・雪合戦・棒たおし',
      intro: '武器ロボは、前にビームを出して、岩をこわせる。レース・雪合戦・棒たおしで使うよ。'
    },
    {
      id: 'pr4', lesson: 4, ch: 2, label: 'れんしゅう4', name: 'こわす・置く', robot: 'builder', inventory: 2,
      h: ['.1.', '.1.', '.1.', '...', '.2.', '.1.'],
      m: ['ggg', 'ggg', 'ggg', 'ggg', 'gag', 'ggg'],
      start: [1, 5, 0], goal: [1, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'dig', 'place'],
      wheres: ['front', 'below'],
      model: [['dig', 'front'], ['fwd', 1], ['place', 'below'], ['fwd', 3]],
      ng: [[[['dig', 'front'], ['fwd', 4]], '穴をうめない'], [[['fwd', 1], ['place', 'below'], ['fwd', 3]], 'かべをこわさない']],
      goalText: '穴をこえて旗へ',
      uses: '宝さがし・棒たおし',
      intro: '工事ロボは、ブロックをこわしたり、置いたりできる。宝さがし・棒たおしで使うよ。'
    },
    {
      id: 'pr5', lesson: 5, vs: 'race', ch: 1, label: 'れんしゅう5', name: '2人で対戦',
      mode: 'sim',
      roundTurns: 20,
      hitRobots: true,
      stun: 3,
      h: ['1311131', '1111111', '1122211', '1111111', '1311131'],
      goal: [3, 2],
      robots: [{ t: 'weapon', at: [0, 2, 1], team: 0 }, { t: 'weapon', at: [6, 2, 3], team: 1 }],
      palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if'],
      conds: ['rivalF', 'pathF', 'atGoal'],
      cpu: { '1': [['fwd', 1], ['jump'], ['fwd', 1]], '2': [['fwd', 1], ['jump'], ['attack'], ['fwd', 1]], '3': [['fwd', 1], ['jump'], ['attack'], ['fwd', 1], ['if', '?atGoal', [], [['attack'], ['fwd', 1]]]] },
      uses: '対戦',
      intro: 'れんしゅうの対戦。まん中の旗に、先に着いた方の勝ち。段は「ジャンプ」でのぼる。'
    }
  ];

  /* ---------- ストーリーモード：ステージを続けて守る。ポイント・ロボット・ブロックを次のステージへ持っていく ---------- */
  //   slots：ロボットを置ける場所（えらんだ順に置く）。stipend：ステージのはじめにもらえるポイント
  //   どのステージも、いちばん少ない持ち物（start のロボット＋それまでのごほうび、持ち点は stipend だけ、武器の強さ2）でクリアできるかを verify.js で確かめる（model と modelRobots）
  var SPAL = { carrier: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'wait', 'rep', 'if', 'while', 'until'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'], builder: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep', 'if', 'while', 'until'] };
  var SCONDS = ['enemyF', 'pathF', 'wallF'];
  var SW = function (n) { return [['rep', n, [['attack']]]]; };
  var STORY = {
    start: { robots: ['carrier', 'weapon'] },
    shop: { carrier: 15, weapon: 20, builder: 15 },
    power: [2, 3, 4], powerCost: [0, 25, 40],
    stages: [
      {
        id: 's1', skin: 'grass', name: '村の見はり', stipend: 30,
        story: 'ロボット村に、ふしぎな敵が近づいてきた。村の見はり小屋を守ろう。運ぶロボでタレットを置いて、武器ロボで敵をうとう。',
        h: ['111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111111111', '111111111111'],
        slots: [[1, 8, 0], [3, 4, 1], [3, 1, 1]],
        defend: [2, 4], depots: [[1, 7]], coins: [[6, 1], [6, 7]],
        waves: [{ spawns: [[2, 11, 4], [8, 11, 3], [14, 11, 5]] }, { spawns: [[2, 11, 4], [5, 11, 2, 'swarm'], [8, 11, 6], [11, 11, 4, 'swarm'], [14, 11, 3]] },
          { spawns: [[2, 11, 1], [4, 11, 7], [7, 11, 4, 'swarm'], [9, 11, 2], [12, 11, 6, 'swarm'], [14, 11, 4], [17, 11, 3]] }],
        modelRobots: ['carrier', 'weapon'],
        model: [{ r0: [['pick'], ['right'], ['fwd', 2], ['left'], ['fwd', 2], ['drop']], r1: SW(40) }, { r0: [], r1: SW(40) }, { r0: [], r1: SW(60) }]
      },
      {
        id: 's2', skin: 'forest', name: '森の分かれ道', stipend: 30, reward: 'builder',
        story: '敵は森をぬけてやってくる。道は上と下の2本。どちらから来るかは、ウェーブの前に見られるよ。',
        h: ['1111111111111', '1111111111111', '1111111111111', '1111333333311', '1111333333311', '1111333333311', '1111111111111', '1111111111111', '1111111111111'],
        slots: [[1, 6, 3], [3, 2, 1], [3, 6, 1]],
        defend: [1, 4], depots: [[0, 6]], coins: [[8, 1], [8, 7], [12, 4, 5]],
        waves: [{ spawns: [[2, 12, 1], [6, 12, 1], [10, 12, 1, 'swarm']] }, { spawns: [[2, 12, 7], [6, 12, 7], [10, 12, 7, 'swarm']] }, { spawns: [[2, 12, 1], [4, 12, 7], [8, 12, 1, 'swarm'], [10, 12, 7, 'swarm'], [14, 12, 1], [16, 12, 7]] },
          { spawns: [[2, 12, 1], [3, 12, 7], [5, 12, 1, 'swarm'], [6, 12, 7, 'swarm'], [9, 12, 1], [10, 12, 7], [13, 12, 1, 'swarm'], [14, 12, 7, 'swarm'], [17, 12, 1], [18, 12, 7]] }],
        modelRobots: ['carrier', 'weapon'],
        model: [{ r0: [['pick'], ['right'], ['right'], ['fwd', 1], ['left'], ['drop']], r1: SW(40) }, { r0: [], r1: [['right'], ['fwd', 4], ['left'], ['rep', 40, [['attack']]]] }, { r0: [['left'], ['fwd', 1], ['pick'], ['right'], ['drop']], r1: SW(40) }, { r0: [], r1: SW(60) }]
      },
      {
        id: 's3', skin: 'village', name: '工兵が来た', stipend: 35, inventory: 4, blockCost: 1,
        story: '森をぬけると、まがった1本道。敵の工兵は、土のかべをほって近道してくる。工事ロボが仲間になったよ。',
        h: ['3333333333333', '3111111111111', '3331333333333', '3331333333333', '3131333333333', '3111333333333', '3111111111111', '3333333333333'],
        m: ['sssssssssssss', 'sgggggggggggg', 'sssgdddddddds', 'sssgdddddddds', 'sssgdddddddds', 'sgggddddddddd', 'sgggggggggggg', 'sssssssssssss'],
        slots: [[1, 5, 0], [1, 1, 1], [12, 6, 3], [2, 6, 0]],
        defend: [1, 6], depots: [[1, 4]], coins: [[8, 1], [8, 6]],
        waves: [{ spawns: [[2, 12, 1], [6, 12, 1], [10, 12, 1]] }, { spawns: [[2, 12, 1], [4, 12, 1, 'sapper'], [7, 12, 1], [10, 12, 1, 'sapper'], [12, 12, 1, 'swarm']] }, { spawns: [[2, 12, 1, 'sapper'], [4, 12, 1], [6, 12, 1, 'sapper'], [8, 12, 1], [10, 12, 1, 'swarm'], [12, 12, 1, 'swarm'], [14, 12, 1, 'sapper']] },
          { spawns: [[2, 12, 1], [3, 12, 1, 'sapper'], [5, 12, 1], [7, 12, 1, 'swarm'], [8, 12, 1, 'sapper'], [10, 12, 1], [12, 12, 1, 'swarm'], [13, 12, 1, 'sapper'], [15, 12, 1], [17, 12, 1, 'sapper']] }],
        modelRobots: ['carrier', 'weapon'],
        model: [{ r0: [['pick'], ['right'], ['drop']], r1: SW(50) }, { r0: [], r1: SW(50) }, { r0: [], r1: SW(50) }, { r0: [], r1: SW(60) }]
      },
      {
        id: 's4', skin: 'ocean', name: '川の橋', stipend: 40, inventory: 4, blockCost: 1, wheres: ['front', 'below', 'above'], reward: 'carrier',
        story: '川に橋が2つ。橋をわたった敵は、上と下の道からきょてんへ来る。工事ロボでブロックを2だんつむと、道をふさげるよ。',
        h: ['3333333.11111', '3111111111111', '3313333.11111', '3311333.11111', '3111133.11111', '3311333.11111', '3313333.11111', '3111111111111', '3333333.11111'],
        m: ['sssssssssssss', 'sgggggggggggg', 'ssgssssgggggg', 'ssggsssgggggg', 'sggggssgggggg', 'ssggsssgggggg', 'ssgssssgggggg', 'sgggggggggggg', 'sssssssssssss'],
        slots: [[1, 1, 1], [1, 7, 1], [3, 4, 1], [5, 1, 2]],
        defend: [1, 4], depots: [[4, 4]], coins: [[11, 1], [11, 7], [12, 4, 5]],
        waves: [{ spawns: [[2, 12, 1], [5, 12, 1], [8, 12, 1]] }, { spawns: [[2, 12, 7], [5, 12, 7], [8, 12, 7, 'swarm'], [10, 12, 7]] }, { spawns: [[2, 12, 1], [3, 12, 7], [6, 12, 1, 'swarm'], [7, 12, 7, 'swarm'], [10, 12, 1], [11, 12, 7]] },
          { spawns: [[2, 12, 7], [3, 12, 1], [5, 12, 7, 'sapper'], [7, 12, 1], [8, 12, 7, 'swarm'], [10, 12, 1, 'swarm'], [12, 12, 7], [13, 12, 1]] },
          { spawns: [[2, 12, 1], [3, 12, 7, 'sapper'], [4, 12, 1, 'swarm'], [6, 12, 7], [7, 12, 1], [9, 12, 7, 'sapper'], [10, 12, 1, 'swarm'], [12, 12, 7], [13, 12, 1], [15, 12, 7, 'sapper'], [16, 12, 1]] }],
        modelRobots: ['weapon', 'builder', 'carrier'],
        model: [{ r0: SW(60), r1: [['place', 'front'], ['place', 'above']], r2: [['pick'], ['left'], ['drop']] }, { r0: SW(60), r1: [], r2: [] }, { r0: SW(60), r1: [], r2: [['right'], ['pick'], ['right'], ['drop']] }, { r0: SW(70), r1: [['rep', 8, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [] }, { r0: SW(70), r1: [['rep', 8, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [] }]
      },
      {
        id: 's6', skin: 'desert', name: '砂の谷', stipend: 40, inventory: 6, blockCost: 1, wheres: ['front', 'below', 'above'],
        story: '谷をぬける2本の道。道のあいだは土のかべで、工兵はここをほって近道してくる。タレットを2つの道のどちらにも置こう。',
        h: ['3333333333333', '3111111111111', '3313333333311', '3311333333311', '3111133333311', '3311333333311', '3313333333311', '3111111111111', '3333333333333'],
        m: ['sssssssssssss', 'sgggggggggggg', 'ssgsddddddsgg', 'ssggddddddsgg', 'sggggdddddsgg', 'ssggddddddsgg', 'ssgsddddddsgg', 'sgggggggggggg', 'sssssssssssss'],
        slots: [[1, 1, 1], [1, 7, 1], [3, 4, 1], [3, 3, 0]],
        defend: [1, 4], depots: [[4, 4]], coins: [[8, 1], [8, 7], [12, 4, 5]],
        waves: [{ spawns: [[2, 12, 1], [4, 12, 7], [7, 12, 1], [9, 12, 7]] },
          { spawns: [[2, 12, 1, 'sapper'], [4, 12, 7], [6, 12, 1], [8, 12, 7, 'sapper'], [11, 12, 1, 'swarm']] },
          { spawns: [[2, 12, 7], [3, 12, 1, 'sapper'], [5, 12, 7, 'swarm'], [7, 12, 1], [9, 12, 7, 'sapper'], [11, 12, 1, 'swarm'], [13, 12, 7]] },
          { spawns: [[2, 12, 1], [3, 12, 7], [5, 12, 1, 'sapper'], [6, 12, 7, 'sapper'], [8, 12, 1, 'swarm'], [9, 12, 7, 'swarm'], [11, 12, 1], [12, 12, 7], [15, 12, 4, 'sapper']] }],
        modelRobots: ['weapon', 'builder', 'carrier'],
        model: [{ r0: SW(60), r1: [['rep', 10, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [['pick'], ['left'], ['drop']] }, { r0: SW(60), r1: [['rep', 10, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [['right'], ['pick'], ['right'], ['drop']] }, { r0: SW(70), r1: [['rep', 10, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [] }, { r0: SW(80), r1: [['rep', 10, [['place', 'front'], ['place', 'above'], ['wait', 3]]]], r2: [] }]
      },
      {
        id: 's7', skin: 'volcano', name: 'マグマの谷', stipend: 40, reward: 'weapon',
        story: '火山の谷。運ぶロボは「持つ」でマグマをつぼにくめる（3ポイント）。みぞに流すと、歩いてくる敵をたおせる。下ろしたところはマグマだまりになり、流れたマグマは3ターンで固まる。きょてんの近くに流すとマグマが入って負け。空飛ぶ敵にはマグマが効かない。くんだつぼを、きょてんのそばのつぼ置き場にもどしておくと、次のステージへ持っていけるよ（5こまで）。',
        h: ['5555555555555', '4444444344444', '4444444444444', '4444444444444', '4111111111111', '4444444444444', '4444444444444', '4444444344444', '5555555555555'],
        slots: [[7, 2, 0], [3, 5, 3], [7, 6, 2], [3, 3, 3]],
        defend: [1, 4], depots: [[2, 5]], coins: [[9, 4, 5], [11, 2], [11, 6]], jarAt: [2, 3],
        magma: { pool: [[7, 3, 1], [7, 3, 7]], max: 2, jar: 5, cost: 3 },
        waves: [{ spawns: [[6, 12, 4], [9, 12, 4], [12, 12, 4], [15, 12, 4]] },
          { spawns: [[3, 12, 4, null, 10], [4, 12, 2, 'fly'], [6, 12, 4, null, 10], [8, 12, 6, 'fly'], [10, 12, 4, 'swarm'], [12, 12, 4, null, 10]] },
          { spawns: [[2, 12, 4, null, 10], [3, 12, 2, 'fly'], [5, 12, 4, 'swarm'], [6, 12, 6, 'fly'], [8, 12, 4, null, 10], [10, 12, 2, 'fly'], [11, 12, 4, null, 10], [13, 12, 6, 'fly'], [15, 12, 4, null, 10], [8, 12, 4, null, 10]] },
          { spawns: [[2, 12, 4, null, 10], [3, 12, 4, null, 10], [4, 12, 2, 'fly'], [6, 12, 4, 'swarm'], [7, 12, 6, 'fly'], [9, 12, 4, null, 10], [10, 12, 4, null, 10], [12, 12, 2, 'fly'], [13, 12, 6, 'fly'], [15, 12, 4, null, 10], [17, 12, 4, null, 10], [8, 12, 4, null, 10]] }],
        modelRobots: ['carrier', 'carrier'],
        model: [{ r0: [['pick'], ['left'], ['fwd', 2], ['left'], ['fwd', 1], ['drop']], r1: [['pick'], ['left'], ['drop']] }, { r0: [], r1: [] }, { r0: [], r1: [] }, { r0: [], r1: [] }],
        modelNoMagma: [{ r0: [], r1: [['pick'], ['left'], ['drop']] }, { r0: [], r1: [['right'], ['pick'], ['left'], ['left'], ['drop']] }, { r0: [], r1: [['left'], ['left'], ['pick'], ['right'], ['wait', 3], ['drop']] }, { r0: [], r1: [] }]
      },
      {
        id: 's5', skin: 'snow', name: '最後の夜', stipend: 45, inventory: 6, blockCost: 1, wheres: ['front', 'below', 'above'],
        story: '最後の夜。敵は上・まん中・下の3本の道から、おしよせる。空飛ぶ敵もまざっている。マグマの谷から持ってきたつぼは、きょてんのそばのつぼ置き場にあるよ。ここを守りきろう！',
        h: ['333333333.11111', '311111111111111', '331333333.11111', '331133333.11111', '311113333.11111', '311111111111111', '311113333.11111', '331133333.11111', '331333333.11111', '311111111111111', '333333333.11111'],
        m: ['sssssssssssssss', 'sgggggggggggggg', 'ssgssssssgggggg', 'ssggddsssgggggg', 'sggggddssgggggg', 'sgggggggggggggg', 'sggggddssgggggg', 'ssggddsssgggggg', 'ssgssssssgggggg', 'sgggggggggggggg', 'sssssssssssssss'],
        slots: [[1, 1, 1], [1, 9, 1], [3, 3, 3], [3, 7, 3]],
        defend: [1, 5], depots: [[2, 3], [2, 7]], coins: [[13, 1], [13, 9], [14, 5, 5]], jarAt: [3, 2],
        waves: [{ spawns: [[2, 14, 1], [5, 14, 1], [8, 14, 5], [11, 14, 9]] },
          { spawns: [[2, 14, 5], [4, 14, 9], [6, 14, 1, 'sapper'], [9, 14, 5, 'swarm'], [11, 14, 9], [13, 14, 1]] },
          { spawns: [[2, 14, 9, 'sapper'], [3, 14, 5], [5, 14, 1], [7, 14, 5, 'swarm'], [9, 14, 9], [11, 14, 5, 'sapper'], [13, 14, 1, 'swarm']] },
          { spawns: [[2, 14, 1], [3, 14, 5], [4, 14, 9], [7, 14, 5, 'sapper'], [9, 14, 1, 'swarm'], [10, 14, 9, 'swarm'], [12, 14, 5], [14, 14, 1, 'sapper'], [16, 14, 9]] },
          { spawns: [[2, 14, 9], [3, 14, 5, 'sapper'], [4, 14, 1], [6, 14, 9, 'swarm'], [7, 14, 5], [8, 14, 1, 'fly'], [10, 14, 9, 'sapper'], [11, 14, 5], [13, 14, 1], [15, 14, 5, 'fly'], [17, 14, 9]] },
          { spawns: [[2, 14, 1], [3, 14, 5], [4, 14, 9], [6, 14, 1, 'sapper'], [7, 14, 5, 'sapper'], [8, 14, 9, 'sapper'], [10, 14, 1, 'fly'], [11, 14, 5, 'swarm'], [12, 14, 9, 'fly'], [14, 14, 1], [15, 14, 5], [16, 14, 9], [19, 14, 5, 'fly']] }],
        modelRobots: ['weapon', 'builder', 'carrier', 'carrier'],
        model: [{ r0: SW(80), r1: [['place', 'front'], ['place', 'above']], r2: [['pick'], ['left'], ['drop']], r3: [['pick'], ['right'], ['drop']] }, { r0: SW(80), r1: [], r2: [], r3: [] }, { r0: SW(80), r1: [], r2: [], r3: [] }, { r0: SW(80), r1: [], r2: [], r3: [] }, { r0: SW(90), r1: [], r2: [], r3: [] }, { r0: SW(90), r1: [], r2: [], r3: [] }]
      }
    ]
  };
  STORY.stages.forEach(function (sd, i) { sd.sindex = i; sd.palette = sd.palette || SPAL; sd.conds = sd.conds || SCONDS; });
  // 遊ぶときのステージ（えらんだロボット・持ち点・持っているブロック・武器の強さを入れる）
  function storyStage(sd, types, pts, owned, power, jars) {
    var st = JSON.parse(JSON.stringify(sd));
    st.arena = true; st.story = true; st.mode = 'sim'; st.clear = ['defend']; st.ch = 3;
    st.robots = types.map(function (t, i) { return { t: t, at: sd.slots[i] }; });
    st.start = st.robots[0].at; st.points = (pts || 0) + sd.stipend; st.owned = owned || {}; st.power = power || STORY.power[0];
    if (sd.jarAt || sd.magma) st.jars = jars || 0;
    st.defend = [sd.defend[0], sd.defend[1]];
    return st;
  }

  var VERSUS = [
    {
      id: 'v1',
      vs: 'race',
      ch: 1,
      name: 'ロボットレース',
      mode: 'sim',
      sym: 'mirror',
      hitRobots: true,
      stun: 3,
      hitScore: 0,
      roundTurns: 40,
      // となりどうしでスタート。旗へは下の1マスからしか入れない。かべや台の上を通る道と、下を通る道がある
      //   どのマップも、作戦を総当たりして「どの作戦にも負けない作戦」がないことを確かめてある（読み合いになる）
      h: ['333333333', '333313333', '311111113', '311222113', '311222113', '311222113', '311131113', '311111113', '311111113', '333333333'],
      goal: [4, 1],
      robots: [{ t: 'weapon', at: [3, 8, 0], team: 0 }, { t: 'weapon', at: [5, 8, 0], team: 1 }],
      helpers: [{ t: 'weapon', at: [1, 2, 1], team: 0 }, { t: 'weapon', at: [7, 2, 3], team: 1 }],
      layouts: [
        { h: ['333333333', '333313333', '311111113', '311222113', '311222113', '311222113', '311131113', '311111113', '311111113', '333333333'],
          cpu: { '1': [['fwd', 2], ['jump'], ['left'], ['fwd', 1], ['right'], ['fwd', 4]], '2': [['fwd', 2], ['jump'], ['fwd', 3], ['left'], ['fwd', 1], ['right'], ['fwd', 2]], '3': [['fwd', 2], ['jump'], ['fwd', 3], ['left'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['right'], ['fwd', 2]] },
          strats: [[['fwd', 2], ['jump'], ['fwd', 3], ['right'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['left'], ['fwd', 2]], [['fwd', 2], ['jump'], ['fwd', 2], ['right'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['left'], ['fwd', 3]], [['fwd', 2], ['jump'], ['fwd', 2], ['right'], ['fwd', 1], ['left'], ['fwd', 4]], [['fwd', 2], ['jump'], ['fwd', 3], ['right'], ['fwd', 1], ['left'], ['fwd', 3]]] },
        { h: ['333333333', '333313333', '311111113', '311333113', '312333213', '311131113', '311111113', '311111113', '311111113', '333333333'],
          cpu: { '1': [['fwd', 3], ['right'], ['fwd', 1], ['left'], ['jump'], ['left'], ['jump'], ['fwd', 1], ['right'], ['fwd', 3]], '2': [['fwd', 3], ['right'], ['fwd', 1], ['left'], ['jump'], ['fwd', 2], ['left'], ['fwd', 2], ['right'], ['fwd', 2]], '3': [['fwd', 3], ['right'], ['fwd', 1], ['left'], ['jump'], ['fwd', 2], ['left'], ['if', '?rivalF', [['attack']]], ['fwd', 2], ['right'], ['fwd', 2]] },
          strats: [[['fwd', 3], ['left'], ['fwd', 1], ['right'], ['jump'], ['fwd', 2], ['right'], ['if', '?rivalF', [['attack']]], ['fwd', 2], ['left'], ['fwd', 2]], [['fwd', 3], ['left'], ['fwd', 1], ['right'], ['jump'], ['right'], ['jump'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['left'], ['fwd', 4]], [['fwd', 3], ['left'], ['fwd', 1], ['right'], ['jump'], ['right'], ['jump'], ['fwd', 1], ['left'], ['fwd', 5]], [['fwd', 3], ['left'], ['fwd', 1], ['right'], ['jump'], ['fwd', 2], ['right'], ['fwd', 2], ['left'], ['fwd', 3]]] },
        { h: ['333333333', '333313333', '311111113', '312333213', '311131113', '313111313', '311131113', '311111113', '311111113', '333333333'],
          cpu: { '1': [['fwd', 4], ['right'], ['fwd', 1], ['left'], ['jump'], ['jump'], ['left'], ['fwd', 2], ['right'], ['fwd', 1]], '2': [['fwd', 4], ['right'], ['fwd', 1], ['left'], ['jump'], ['fwd', 1], ['left'], ['attack'], ['right'], ['left'], ['fwd', 2], ['right'], ['fwd', 1]], '3': [['fwd', 4], ['right'], ['fwd', 1], ['left'], ['jump'], ['fwd', 1], ['left'], ['if', '?rivalF', [['attack']]], ['fwd', 2], ['right'], ['fwd', 2]] },
          strats: [[['fwd', 4], ['left'], ['fwd', 1], ['right'], ['jump'], ['fwd', 1], ['right'], ['if', '?rivalF', [['attack']]], ['fwd', 2], ['left'], ['fwd', 2]], [['fwd', 4], ['left'], ['fwd', 1], ['right'], ['jump'], ['right'], ['jump'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['left'], ['fwd', 3]], [['fwd', 4], ['left'], ['fwd', 1], ['right'], ['jump'], ['right'], ['jump'], ['fwd', 1], ['left'], ['fwd', 4]], [['fwd', 4], ['left'], ['fwd', 1], ['right'], ['jump'], ['fwd', 1], ['right'], ['fwd', 2], ['left'], ['fwd', 3]]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'],
      conds: ['rivalF', 'pathF', 'wallF', 'atGoal'],
      helperProg: { '1': [['rep', 10, [['wait', 3], ['attack']]]], '2': [['rep', 20, [['wait', 1], ['attack']]]], '3': [['rep', 40, [['if', '?rivalF', [['attack']], [['wait', 1]]]]]] },
      cpu: { '1': [['fwd', 2], ['jump'], ['left'], ['fwd', 1], ['right'], ['fwd', 4]], '2': [['fwd', 2], ['jump'], ['fwd', 3], ['left'], ['fwd', 1], ['right'], ['fwd', 2]], '3': [['fwd', 2], ['jump'], ['fwd', 3], ['left'], ['if', '?rivalF', [['attack']]], ['fwd', 1], ['right'], ['fwd', 2]] },
      intro: 'となりどうしでスタートして、旗に先に着いた方の勝ち。旗へは、すぐ下のマスからしか入れない。かべや台の上を通るか、下を通るか。前にいる相手に「こうげき」を当てると、3ターンしびれて止まる。遊ぶたびにコースがかわるよ。'
    },
    {
      id: 'v2',
      vs: 'treasure',
      ch: 4,
      name: '宝さがし',
      mode: 'sim',
      roundTurns: 40,
      inventory: 4,
      h: ['1111111111111', '1111111111111', '1131111111111', '1131111111111',
        '1111111111111', '1113331333111', '1111111111111', '1111111111311',
        '1111111111311', '1111111111111', '1111111111111'],
      m: ['ggggggggggggg', 'ggggggggggggg', 'ggsgggggggggg', 'ggsgggggggggg',
        'ggggggggggggg', 'gggsssgsssggg', 'ggggggggggggg', 'ggggggggggsgg',
        'ggggggggggsgg', 'ggggggggggggg', 'ggggggggggggg'],
      robots: [{ t: 'builder', at: [0, 10, 0], team: 0 }, { t: 'builder', at: [12, 0, 2], team: 1 }],
      helpers: [{ t: 'builder', at: [0, 6, 1], team: 0 }, { t: 'builder', at: [12, 4, 3], team: 1 }],
      coins: [[0, 8], [12, 2], [4, 9], [8, 1], [6, 9], [6, 1], [1, 3], [11, 7]],
      layouts: [
        { treasures: [[2, 8, 3], [10, 2, 3], [5, 7, 3], [7, 3, 3], [1, 1, 3], [11, 9, 3]],
        cpu: { '1': [['fwd', 2], ['right'], ['fwd', 1], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 2], ['right'], ['fwd', 1], ['dig', 'front'], ['fwd', 4], ['left'], ['dig', 'front'], ['fwd', 1], ['left'], ['fwd', 1], ['left'], ['fwd', 2]], '3': [['fwd', 2], ['right'], ['fwd', 1], ['dig', 'front'], ['fwd', 4], ['left'], ['dig', 'front'], ['fwd', 2], ['right'], ['fwd', 1], ['left'], ['fwd', 3], ['right'], ['dig', 'front'], ['fwd', 4], ['left'], ['dig', 'front'], ['fwd', 1], ['right'], ['fwd', 1], ['right'], ['fwd', 6], ['dig', 'front'], ['fwd', 1]] },
        helperProg: { '1': [['fwd', 1], ['left'], ['fwd', 4], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 1], ['left'], ['fwd', 4], ['dig', 'front'], ['fwd', 1], ['right'], ['fwd', 10], ['right'], ['fwd', 7], ['dig', 'front'], ['fwd', 1]], '3': [['fwd', 1], ['left'], ['fwd', 4], ['dig', 'front'], ['fwd', 1], ['right'], ['fwd', 6], ['right'], ['fwd', 1], ['dig', 'front'], ['fwd', 2], ['left'], ['fwd', 4], ['right'], ['fwd', 4], ['dig', 'front'], ['fwd', 1]] } },
        { treasures: [[4, 8, 3], [8, 2, 3], [1, 5, 3], [11, 5, 3], [4, 2, 3], [8, 8, 3]],
        cpu: { '1': [['fwd', 2], ['right'], ['fwd', 3], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 2], ['right'], ['fwd', 3], ['dig', 'front'], ['fwd', 4], ['dig', 'front'], ['fwd', 1]], '3': [['fwd', 2], ['right'], ['fwd', 3], ['dig', 'front'], ['fwd', 4], ['dig', 'front'], ['fwd', 2], ['left'], ['fwd', 2], ['right'], ['fwd', 2], ['left'], ['dig', 'front'], ['fwd', 1]] },
        helperProg: { '1': [['fwd', 2], ['left'], ['fwd', 2], ['right'], ['fwd', 2], ['left'], ['fwd', 1], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 1], ['left'], ['dig', 'front'], ['fwd', 2], ['right'], ['fwd', 3], ['left'], ['fwd', 1], ['dig', 'front'], ['fwd', 2], ['right'], ['fwd', 2]], '3': [['fwd', 1], ['left'], ['dig', 'front'], ['fwd', 2], ['right'], ['fwd', 3], ['left'], ['fwd', 1], ['dig', 'front'], ['fwd', 1], ['right'], ['fwd', 7], ['right'], ['fwd', 2], ['dig', 'front'], ['fwd', 1]] } },
        { treasures: [[3, 9, 3], [9, 1, 3], [5, 3, 3], [7, 7, 3], [6, 5, 5]],
        cpu: { '1': [['fwd', 1], ['right'], ['fwd', 2], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 1], ['right'], ['fwd', 2], ['dig', 'front'], ['fwd', 5], ['left'], ['fwd', 1], ['dig', 'front'], ['fwd', 1]], '3': [['fwd', 1], ['right'], ['fwd', 2], ['dig', 'front'], ['fwd', 5], ['left'], ['fwd', 1], ['dig', 'front'], ['fwd', 2], ['left'], ['fwd', 1], ['right'], ['dig', 'front'], ['fwd', 1]] },
        helperProg: { '1': [['fwd', 2], ['left'], ['fwd', 2], ['right'], ['fwd', 3], ['left'], ['dig', 'front'], ['fwd', 1]], '2': [['fwd', 6], ['left'], ['dig', 'front'], ['fwd', 3], ['left'], ['dig', 'front'], ['fwd', 1]], '3': [['fwd', 6], ['left'], ['dig', 'front'], ['fwd', 3], ['left'], ['dig', 'front'], ['fwd', 1], ['right'], ['fwd', 2], ['right'], ['fwd', 3], ['dig', 'front'], ['fwd', 1]] } }],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep', 'if', 'while', 'until'],
      wheres: ['front', 'below', 'above'],
      conds: ['treasureF', 'pathF', 'wallF', 'holeF'],
      helperProg: { '1': [['fwd', 2], ['dig', 'front'], ['fwd', 3]], '2': [['rep', 4, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]], ['right'], ['rep', 4, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]]], '3': [['rep', 3, [['rep', 5, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]], ['right'], ['fwd', 1], ['right'], ['rep', 5, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]], ['left'], ['fwd', 1], ['left']]]] },
      cpu: { '1': [['fwd', 2], ['right'], ['rep', 6, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]]], '2': [['rep', 4, [['rep', 6, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]], ['right'], ['fwd', 1], ['right'], ['rep', 6, [['if', '?treasureF', [['dig', 'front']]], ['fwd', 1]]], ['left'], ['fwd', 1], ['left']]]], '3': [['rep', 4, [['rep', 10, [['if', '?treasureF', [['dig', 'front']]], ['if', '?pathF', [['fwd', 1]], [['jump']]]]], ['right'], ['fwd', 1], ['right'], ['rep', 10, [['if', '?treasureF', [['dig', 'front']]], ['if', '?pathF', [['fwd', 1]], [['jump']]]]], ['left'], ['fwd', 1], ['left']]]] },
      intro: '砂の山の下に宝（3）がうまっている。工事ロボで山を「こわす」と宝が出てくるので、その上に進むと取れる。先に取った方のもの。コイン（1）もある。ブロックを置いて、相手の道をふさいでもいい。遊ぶたびに宝の場所がかわるよ。'
    },
    {
      id: 'v3',
      vs: 'snow',
      ch: 6,
      name: '雪合戦',
      mode: 'sim',
      hitRobots: true,
      stun: 3,
      hitScore: 1,
      breakWalls: true,
      roundTurns: 40,
      h: ['111111.111111', '111121.121111', '111111.111111', '111111.111111',
        '111121.121111', '111111.111111', '111111.111111', '111121.121111',
        '111111.111111'],
      m: ['ggggggggggggg', 'ggggngggngggg', 'ggggggggggggg', 'ggggggggggggg',
        'ggggngggngggg', 'ggggggggggggg', 'ggggggggggggg', 'ggggngggngggg',
        'ggggggggggggg'],
      robots: [{ t: 'weapon', at: [3, 6, 1], team: 0 }, { t: 'weapon', at: [9, 2, 3], team: 1 }],
      helpers: [{ t: 'weapon', at: [3, 2, 1], team: 0 }, { t: 'weapon', at: [9, 6, 3], team: 1 }],
      vsTargets: [[2, 1, 3, 0], [2, 4, 3, 0], [2, 7, 3, 0], [10, 7, 3, 1], [10, 4, 3, 1], [10, 1, 3, 1]],
      palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'],
      conds: ['rivalF', 'targetF', 'pathF', 'holeF', 'wallF'],
      helperProg: { '1': [['fwd', 2], ['left'], ['fwd', 1], ['right'], ['rep', 10, [['attack'], ['wait', 2]]]], '2': [['fwd', 2], ['left'], ['fwd', 1], ['right'], ['rep', 30, [['attack']]]], '3': [['fwd', 2], ['left'], ['fwd', 1], ['right'], ['rep', 30, [['if', '?targetF', [['attack']], [['if', '?rivalF', [['attack']], [['wait', 1]]]]]]]] },
      cpu: { '1': [['fwd', 2], ['right'], ['fwd', 1], ['left'], ['rep', 10, [['attack'], ['wait', 1]]]], '2': [['fwd', 2], ['right'], ['fwd', 1], ['left'], ['rep', 4, [['attack']]], ['left'], ['fwd', 3], ['right'], ['rep', 4, [['attack']]], ['left'], ['fwd', 3], ['right'], ['rep', 4, [['attack']]]], '3': [['right'], ['attack'], ['left'], ['fwd', 2], ['right'], ['fwd', 1], ['left'], ['rep', 4, [['attack']]], ['left'], ['fwd', 3], ['right'], ['rep', 4, [['attack']]], ['left'], ['fwd', 3], ['right'], ['rep', 4, [['attack']]]] },
      intro: '川の向こうの雪だるま（3回当てるとたおれる）を、先に全部たおした方の勝ち。相手のロボットに当てると1点で、3ターンしびれる。雪のかべは1回当てるとこわれる。川に落ちないように！'
    },
    {
      id: 'v4',
      vs: 'pole',
      ch: 2,
      name: '棒たおし',
      mode: 'sim',
      breakWalls: true,
      roundTurns: 50,
      inventory: 6,
      h: ['111111111111111', '111111131111111', '111111111111111', '111113111311111',
        '111111131111111', '111113111311111', '111111111111111', '111111131111111',
        '111111111111111'],
      m: ['ggggggggggggggg', 'gggggggsggggggg', 'ggggggggggggggg', 'gggggsgggsggggg',
        'gggggggsggggggg', 'gggggsgggsggggg', 'ggggggggggggggg', 'gggggggsggggggg',
        'ggggggggggggggg'],
      robots: [{ t: 'weapon', at: [3, 4, 1], team: 0 }, { t: 'builder', at: [2, 6, 1], team: 0 }, { t: 'weapon', at: [11, 4, 3], team: 1 }, { t: 'builder', at: [12, 2, 3], team: 1 }],
      helpers: [{ t: 'builder', at: [0, 2, 1], team: 0 }, { t: 'builder', at: [14, 6, 3], team: 1 }],
      vsTargets: [[1, 4, 6, 0], [13, 4, 6, 1]],
      palette: { weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep', 'if', 'while', 'until'], builder: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep', 'if', 'while', 'until'] },
      wheres: ['front', 'below', 'above'],
      conds: ['targetF', 'pathF', 'wallF', 'holeF'],
      helperProg: { '1': [['fwd', 3], ['right'], ['fwd', 1], ['place', 'front']], '2': [['fwd', 3], ['right'], ['fwd', 1], ['rep', 5, [['place', 'front'], ['wait', 4]]]], '3': [['fwd', 3], ['right'], ['fwd', 1], ['rep', 40, [['if', '?pathF', [['place', 'front']], [['wait', 1]]]]]] },
      cpu: { '1': { r2: [['fwd', 5], ['rep', 12, [['attack'], ['wait', 1]]]], r3: [] }, '2': { r2: [['right'], ['fwd', 2], ['left'], ['fwd', 7], ['left'], ['fwd', 2], ['right'], ['rep', 15, [['attack']]]], r3: [['left'], ['fwd', 1], ['place', 'front']] }, '3': { r2: [['right'], ['fwd', 2], ['left'], ['fwd', 7], ['left'], ['fwd', 2], ['right'], ['rep', 20, [['if', '?targetF', [['attack']], [['if', '?pathF', [['fwd', 1]], [['attack']]]]]]]], r3: [['left'], ['fwd', 1], ['rep', 30, [['if', '?pathF', [['place', 'front']], [['wait', 1]]]]]] } },
      intro: '相手の棒（6回当てるとたおれる）を先にたおした方の勝ち。武器ロボでこうげき、工事ロボでブロックを置いて自分の棒を守ろう。置いたブロックは1回当てるとこわれる。ロボットにはこうげきが当たらない（止めるだけ）。'
    }
  ];

  root.CHAPTERS = CHAPTERS;
  root.STAGES = STAGES;
  root.ARENAS = ARENAS;
  root.COOPS = COOPS;
  root.VERSUS = VERSUS;
  root.STORY = STORY;
  root.storyStage = storyStage;
  root.PRACTICE = PRACTICE;
})(typeof window !== 'undefined' ? window : globalThis);
