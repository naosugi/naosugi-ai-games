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
    { ch: 2, name: 'くりかえし', sub: 'くりかえす・工事ロボ', skin: 'forest' }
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
    }
  ];

  root.CHAPTERS = CHAPTERS;
  root.STAGES = STAGES;
})(typeof window !== 'undefined' ? window : globalThis);
