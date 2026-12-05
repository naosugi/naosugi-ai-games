/* ROBOTS CODE ステージデータ
 * h: 高さマップ（行＝z、文字＝x）。'0'〜'9' と 'a'(10)〜 が柱の高さ、'.' は何もない（落ちると失敗）
 * m: 材質マップ（省略時は全部 'g'）。g=草と土（こわせる） s=石（こわせない）
 * extra: [x, y, z, 種類] 追加ブロック（dirt=土の壁、stone=石）
 * start: [x, z, 向き]  向き 0=奥(北) 1=右(東) 2=手前(南) 3=左(西)
 * 目標値（ブロック数・ターン数）は model（模範解答）から自動で計算する
 */
(function (root) {
  var CHAPTERS = [
    { ch: 1, name: 'うごかす', sub: '前に進む・向きをかえる・ジャンプ・にもつ', skin: 'grass' },
    { ch: 2, name: 'くりかえし', sub: 'くりかえす・工事ロボ', skin: 'forest' },
    { ch: 3, name: 'ぶき', sub: '武器ロボ・ぶきのプログラム・敵', skin: 'volcano' },
    { ch: 4, name: 'けんちく', sub: '前の上・くりかえしの中のくりかえし・マグマ', skin: 'village' },
    { ch: 5, name: 'もしも', sub: 'もし〜なら・センサー', skin: 'desert' },
    { ch: 6, name: '〜のあいだ', sub: '〜のあいだくりかえす・〜まで待つ', skin: 'snow' }
  ];

  var STAGES = [
    {
      id: '1-1', ch: 1, name: 'まっすぐ', robot: 'carrier',
      h: ['121', '121', '121', '121', '121', '111'],
      start: [1, 4, 0], goal: [1, 1], clear: ['goal'],
      palette: ['fwd'],
      initial: [['fwd', 1]],
      model: [['fwd', 3]],
      intro: '「前に進む」の数をかえて、光っているゴールまで進もう。数のところをタップすると、えらべるよ。'
    },
    {
      id: '1-2', ch: 1, name: 'まがる', robot: 'carrier',
      h: ['11111', '12221', '12111', '12111', '12111', '11111'],
      start: [1, 4, 0], goal: [3, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left'],
      model: [['fwd', 3], ['right'], ['fwd', 2]],
      intro: '曲がるときは「右を向く」「左を向く」。下にならんだブロックをタップすると、プログラムに入るよ。'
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
      id: '1-4', ch: 1, name: 'だんさ', robot: 'carrier',
      h: ['1461', '1361', '1311', '1311', '1211', '1211', '1211', '1111'],
      start: [1, 6, 0], goal: [1, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump'],
      initial: [['fwd', 2], ['fwd', 1], ['fwd', 2], ['jump']],
      model: [['fwd', 2], ['jump'], ['fwd', 2], ['jump']],
      intro: 'だんさは「ジャンプ」で1だん上れる。まちがっているブロックをタップして消し、ジャンプを入れよう。ゴールが見えないときは、画面を指でなぞるか ↻ でカメラをまわそう。2本指で広げると大きく見えるよ。'
    },
    {
      id: '1-5', ch: 1, name: 'にもつ', robot: 'carrier',
      h: ['1111111', '1111111', '1211111', '1222221', '1211111', '1211111', '1111111'],
      start: [1, 5, 0], cargos: [[1, 2]], targets: [[5, 3]], clear: ['cargo'],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop'],
      initial: [['fwd', 2], ['pick'], ['right'], ['fwd', 3]],
      model: [['fwd', 2], ['pick'], ['right'], ['fwd', 3], ['drop']],
      intro: '「持つ」で前のにもつを持ち、「おろす」で前におろす。にもつを光る場所へ運ぼう。'
    },
    {
      id: '1-6', ch: 1, name: 'チャレンジ：ふたつのにもつ', robot: 'carrier', challenge: true,
      h: ['111111', '111111', '111111', '113111', '113331', '112111', '112111', '111111'],
      start: [2, 6, 0], cargos: [[2, 5], [3, 4]], targets: [[2, 3], [4, 4]], clear: ['cargo'],
      palette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop'],
      required: 'short',
      model: [['pick'], ['fwd', 1], ['jump'], ['drop'], ['right'], ['pick'], ['fwd', 1], ['drop']],
      intro: 'チャレンジ！ にもつを2つとも光る場所へ運ぼう。ここは「みじかい」バッジを取らないとクリアにならないよ。'
    },
    {
      id: '2-1', ch: 2, name: 'かいだん', robot: 'carrier',
      h: ['...', '.b.', '.a.', '.9.', '.8.', '.7.', '.6.', '.5.', '.4.', '.3.', '.2.', '.1.', '...'],
      start: [1, 11, 0], goal: [1, 1], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      initial: [['rep', 5, [['jump']]]],
      model: [['rep', 10, [['jump']]]],
      intro: '「くりかえす」の中に入れたブロックは、決めた回数だけくりかえすよ。回数をかえてみよう。'
    },
    {
      id: '2-2', ch: 2, name: 'ギザギザ', robot: 'carrier',
      h: ['...11', '..11.', '.11..', '11...', '1....'],
      start: [0, 4, 0], goal: [4, 0], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      model: [['rep', 4, [['fwd', 1], ['right'], ['fwd', 1], ['left']]]],
      intro: '同じ動きのくりかえしを見つけて、「くりかえす」でまとめよう。'
    },
    {
      id: '2-3', ch: 2, name: 'はし', robot: 'builder',
      h: ['222', '222', '222', '...', '...', '...', '222', '222'],
      start: [1, 6, 0], goal: [1, 2], clear: ['goal'], inventory: 5,
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'place'],
      initial: [['rep', 3, [['place', 'front'], ['fwd', 1]]], ['fwd', 1]],
      model: [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['fwd', 1]],
      intro: '工事ロボの登場！「置く」は前か、前の下にブロックを置ける。谷にはしをかけよう。'
    },
    {
      id: '2-4', ch: 2, name: 'しかく', robot: 'carrier',
      h: ['1111', '1221', '1221', '1111'],
      start: [0, 3, 0], switches: [[0, 0], [3, 0], [3, 3], [0, 3]], clear: ['switch'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep'],
      model: [['rep', 4, [['fwd', 3], ['right']]]],
      intro: '4つのスイッチをぜんぶふもう。スタートのすみのスイッチは、もどってきてふむよ。'
    },
    {
      id: '2-5', ch: 2, name: '土のかべ', robot: 'builder',
      h: ['...', '.1.', '.1.', '.1.', '.1.', '.1.', '.1.', '...'],
      extra: [[1, 1, 5, 'dirt'], [1, 1, 4, 'dirt'], [1, 1, 3, 'dirt'], [1, 1, 2, 'dirt']],
      start: [1, 6, 0], goal: [1, 2], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'dig'],
      initial: [['rep', 4, [['fwd', 1]]]],
      model: [['rep', 4, [['dig', 'front'], ['fwd', 1]]]],
      intro: '「こわす」で土のかべをこわせるよ。くりかえすの中に「こわす」を入れよう。'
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
      intro: 'チャレンジ！ はしとかいだんを作って、とうのてっぺんへ。トンネルの中ではジャンプできないよ。「みじかい」バッジが必要。'
    },
    /* ---------- 3章 ぶき ---------- */
    {
      id: '3-1', ch: 3, name: 'ぶきのプログラム', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 3]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack'], wpalette: ['energy'],
      ranges: { energy: [1, 3] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', 3]] },
      intro: '武器ロボの登場！「こうげき」すると、上の「ぶき」タブのプログラムが動いて、たまったエネルギーの強さでビームが出るよ。岩の数（つよさ3）だけエネルギーをためよう。'
    },
    {
      id: '3-2', ch: 3, name: 'ぴったりクリスタル', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 12, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', 3]] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['rep', 4, [['energy', '+', 3]]]] },
      intro: 'クリスタル（光る岩）は、数とぴったり同じ強さでないとこわれない。1回でためられるのは3まで。「くりかえす」で12をつくろう。'
    },
    {
      id: '3-3', ch: 3, name: 'ふたつのクリスタル', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], rocks: [[3, 1, 9, 1], [6, 1, 9, 1]], clear: ['goal'],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['rep', 2, [['attack'], ['fwd', 3]]]], weapon: [['rep', 3, [['energy', '+', 3]]]] },
      intro: 'ビームがとどくのは前の5マスまで。ぶきのプログラムは、こうげきするたびに最初から動くよ。'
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
      id: '3-5', ch: 3, name: 'むかってくる敵', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'],
      enemies: [{ t: 'normal', at: [6, 1], d: 3, hp: 8, path: [[6, 1], [5, 1], [4, 1], [3, 1], [2, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'wait', 'rep'], wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      model: { r0: [['wait', 1], ['attack'], ['fwd', 6]], weapon: [['rep', 3, [['energy', '+', 3]]]] },
      intro: '敵がむかってくる！ ビームは5マス先までしかとどかない。敵のつよさは8。クリスタルとちがって、8より大きい強さでもたおせるよ。'
    },
    {
      id: '3-6', ch: 3, name: 'チャレンジ：はしをかけてこわせ', challenge: true,
      robots: [{ t: 'builder', at: [1, 2, 1] }, { t: 'weapon', at: [0, 1, 1] }],
      h: ['1111111', '22..222', '2222...'],
      start: [0, 1, 1], goals: [[6, 1, null, 1]], rocks: [[5, 1, 8, 1]], clear: ['goal'], inventory: 2,
      palette: { builder: ['fwd', 'right', 'left', 'jump', 'place', 'rep'], weapon: ['fwd', 'right', 'left', 'jump', 'attack', 'rep'] }, wpalette: ['energy', 'rep'],
      ranges: { energy: [1, 3], wrep: [1, 5] },
      required: 'short',
      model: { r0: [['rep', 2, [['fwd', 1], ['left'], ['place', 'below'], ['right']]]], r1: [['attack'], ['fwd', 6]], weapon: [['rep', 4, [['energy', '+', 2]]]] },
      intro: 'チャレンジ！ 工事ロボが先に動いて、終わったら武器ロボが動く。工事ロボで谷にはしをかけて、武器ロボをゴールへ。「みじかい」バッジが必要。'
    },
    /* ---------- 4章 けんちく ---------- */
    {
      id: '4-1', ch: 4, name: 'かべをつくる', robot: 'builder',
      h: ['1111', '1111', '1111', '1111'],
      start: [0, 2, 0], clear: ['build'], inventory: 6,
      build: [[0, 1, 1], [0, 2, 1], [1, 1, 1], [1, 2, 1], [2, 1, 1], [2, 2, 1]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      initial: [['place', 'front'], ['place', 'above']],
      model: [['rep', 3, [['place', 'front'], ['place', 'above'], ['right'], ['fwd', 1], ['left']]]],
      intro: '青いところにブロックを置いて、高さ2のかべを作ろう。「置く」の場所に「前の上」がふえたよ。'
    },
    {
      id: '4-2', ch: 4, name: 'コの字のはし', robot: 'builder',
      h: ['....', '.11.', '.11.', '2...'],
      start: [0, 3, 0], clear: ['build'], inventory: 9,
      build: [[0, 1, 2], [0, 1, 1], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [3, 1, 1], [3, 1, 2], [3, 1, 3]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 3, [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['right']]]],
      intro: '「くりかえす」の中に「くりかえす」を入れられるよ。同じ形の3つの辺を見つけよう。'
    },
    {
      id: '4-3', ch: 4, name: 'ふたつのはし', robot: 'builder',
      h: ['222', '...', '...', '...', '...', '222'],
      start: [0, 5, 0], clear: ['build'], inventory: 8,
      build: [[0, 1, 4], [0, 1, 3], [0, 1, 2], [0, 1, 1], [2, 1, 1], [2, 1, 2], [2, 1, 3], [2, 1, 4]],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 2, [['rep', 4, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 2], ['right']]]],
      intro: '行って、まがって、もどってくる。2本のはしを、くりかえしの中のくりかえしで作ろう。'
    },
    {
      id: '4-4', ch: 4, name: 'かいだんをつくる', robot: 'builder',
      h: ['.7.', '.7.', '.7.', '...', '...', '...', '.4.', '.4.', '...', '...', '...', '.1.'],
      start: [1, 11, 0], goal: [1, 1], clear: ['goal'], inventory: 6,
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['rep', 2, [['rep', 3, [['place', 'front'], ['jump']]], ['fwd', 2]]]],
      intro: '前にブロックを置いてジャンプすると、1だん上れる。かいだんを作って、高いところのゴールへ。'
    },
    {
      id: '4-5', ch: 4, name: 'マグマのわな', robot: 'builder',
      h: ['222222', '222222', '121111', '222222', '222222'],
      start: [4, 1, 3], goal: [1, 4], clear: ['enemies', 'goal'], inventory: 1,
      magma: { pool: [[0, 1, 2]], max: 6 },
      enemies: [{ t: 'normal', at: [5, 2], d: 3, path: [[5, 2], [4, 2], [3, 2], [2, 2]] }],
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'wait', 'rep'], wheres: ['front', 'below', 'above'],
      model: [['fwd', 3], ['left'], ['dig', 'below'], ['wait', 1], ['place', 'below'], ['fwd', 3]],
      intro: '工事ロボは武器を持っていない。土をこわしてマグマを流し、みぞの敵をたおそう。マグマにはブロックを置ける。ロボットがマグマに入るとおしまい。'
    },
    {
      id: '4-6', ch: 4, name: 'チャレンジ：きょてんをつくる', robot: 'builder', challenge: true,
      h: ['11111', '11111', '11111', '11111', '11111'],
      start: [0, 3, 0], clear: ['base'], inventory: 16,
      base: { x0: 1, z0: 1, w: 3, d: 3, y: 1, h: 2 },
      palette: ['fwd', 'right', 'left', 'jump', 'place', 'dig', 'rep'], wheres: ['front', 'below', 'above'],
      required: 'short',
      model: [['rep', 4, [['rep', 2, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1]]]],
      intro: 'チャレンジ！ まん中のマスをかこむ、高さ2のかべの拠点を作ろう。出入り口は1つだけ（かどではないところ）。「みじかい」バッジが必要。'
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
      intro: '前がかべなら右を向く、ちがうなら前に進む。これをくりかえすだけで、うずまきの道を進めるかな。'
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
      intro: 'クリスタルは6か12。ならび方は3パターンあって、どれでもクリアできるプログラムが必要。ぶきの中で「もし 前のつよさ＝12 なら」を使おう。'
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
      intro: '見はりの敵（つよさ2）がいる。いる場所は3パターン。「もし 前に敵がいる なら こうげき、ちがうなら進む」を使おう。'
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
      required: 'short',
      model: { r0: [['rep', 16, [['if', '?rockF', [['attack']], [['fwd', 1], ['if', ['?', 'mark', 'R'], [['right']]]]]]]], weapon: [['if', ['=', '@hp', 9], [['rep', 3, [['energy', '+', 3]]]], [['rep', 2, [['energy', '+', 3]]]]]] },
      intro: 'チャレンジ！ 道をふさぐクリスタル（6か9）をこわしながら、矢印で曲がってゴールへ。クリスタルの場所は3パターン。「もし」の中に「もし」を入れてみよう。「みじかい」バッジが必要。'
    },
    /* ---------- 6章 〜のあいだ ---------- */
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
      intro: '道の長さが3パターンある。「〜のあいだくりかえす」は、じょうけんが合っているあいだずっとくりかえすよ。がけの手前まで進んだら、右に曲がってゴールへ。'
    },
    {
      id: '6-2', ch: 6, name: 'まがりかどまで', robot: 'carrier',
      h: ['111112', '112222', '112111', '222111'],
      start: [0, 3, 1], goal: [5, 0], clear: ['goal'],
      tests: [
        { h: ['111112', '112222', '112111', '222111'], start: [0, 3, 1], goal: [5, 0] },
        { h: ['11112', '11112', '11112', '11122', '22221'], start: [0, 4, 1], goal: [4, 0] },
        { h: ['1112', '1112', '1222', '1211', '1211', '2211'], start: [0, 5, 1], goal: [3, 0] }
      ],
      palette: ['fwd', 'right', 'left', 'jump', 'rep', 'if', 'while'], conds: ['pathF', 'holeF'],
      model: [['rep', 2, [['while', '?pathF', [['fwd', 1]]], ['left'], ['while', '?pathF', [['fwd', 1]]], ['right']]]],
      intro: '曲がるまでの長さがパターンごとにちがう。「前に道がある あいだ 進む」で、まがりかどまで進もう。'
    },
    {
      id: '6-3', ch: 6, name: 'ためつづけるぶき', robot: 'weapon',
      h: ['1111111', '2222222', '1111111'],
      start: [0, 1, 1], goal: [6, 1], clear: ['goal'], rocks: [[3, 1, 12, 1]],
      tests: [{ rocks: [[3, 1, 12, 1]] }, { rocks: [[3, 1, 6, 1]] }, { rocks: [[3, 1, 9, 1]] }],
      palette: ['fwd', 'right', 'left', 'attack', 'rep'], wpalette: ['energy', 'rep', 'if', 'while'], conds: ['cmp'], vals: ['energy', 'hp'],
      ranges: { energy: [1, 3], wrep: [1, 3], cmp: [0, 20] },
      initial: { r0: [['attack'], ['fwd', 6]], weapon: [] },
      model: { r0: [['attack'], ['fwd', 6]], weapon: [['while', ['<', '@energy', '@hp'], [['energy', '+', 3]]]] },
      intro: 'クリスタルの数は12・6・9の3パターン。「エネルギー＜前のつよさ のあいだ ためる」で、どれにもぴったり合わせよう。'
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
      intro: '敵の動き方は3パターン。「〜まで待つ」を使えば、前があんぜんになるまで待てるよ。'
    },
    {
      id: '6-5', ch: 6, name: 'めいろ', robot: 'carrier',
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
      intro: 'めいろは3パターン。右手をかべにつけたまま歩くと、いつか出口に着くんだって。「右を向いて、道がないあいだ左を向いて、1歩進む」をゴールに着くまでくりかえそう。'
    },
    {
      id: '6-6', ch: 6, name: 'チャレンジ：まもりのとう', robot: 'weapon', challenge: true,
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
      required: 'short',
      model: { r0: [['while', '?enemyLeft', [['while', ['not', '?enemyF'], [['right']]], ['attack']]]], weapon: [['rep', 2, [['energy', '+', 3]]]] },
      intro: 'チャレンジ！ 4つの方向から敵がやってくる。前に敵がいなければ向きをかえ、いたらこうげき。敵がのこっているあいだ、これをくりかえそう。「みじかい」バッジが必要。'
    }
  ];

  root.CHAPTERS = CHAPTERS;
  root.STAGES = STAGES;
})(typeof window !== 'undefined' ? window : globalThis);
