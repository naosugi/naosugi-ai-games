# 動物ドット絵（24×24 / 48×48）

ウォンバット☆シリーズで使う動物のドット絵です。183体。ウォンバット☆シリーズの129体（128種＋番外のヒメウォンバット。うち絶滅動物16体）に、[しんかルーレット](../../games/shinka-roulette/) 用の54体（植物・菌類・初期の生き物・古生物など）を足しています。どれも **右向き・全身**、地面の高さをそろえてあります。輪郭線は自動で付けています。

最初の利用先は [ウォンバット☆どうぶつ陣取り](../../games/wombat-jintori/) です。しんかルーレット用の54体は `meta.json` で `"group":"shinka"`、`rank` は 9 にしてあり、どうぶつ陣取りの動物には入っていません。

## ファイル

| ファイル | 中身 |
|---|---|
| `animals.js` | データ込みのブラウザ用の部品。このファイルだけで描ける |
| `animals.json` | データだけ（`pal`＝色の一覧、`rows`＝24文字×24行。1文字が色の番号、`.` は透明） |
| `png/<id>.png` | 1体ずつの画像（24×24） |
| `png@4x/<id>.png` | 1体ずつの画像（96×96、4倍） |
| `sheet.png` / `sheet@4x.png` | 全員を8列で並べた画像。並び順と位置は `animals.json` の `sheet.index` |
| `src/` | 作り直し用。`animals_src.py` が図形の定義、`build.py` が書き出し |

## 48×48 版（新しいゲームはこちら）

183体すべてに、48×48 版があります。24×24 版と同じ図形の定義から、2倍の細かさで描きなおし、次を自動で足しています。

- 上側を明るく、下側を暗くする影
- となりの色を暗くした輪郭（セルアウト）
- 目の白い光

アンモナイト・三葉虫・ティラノサウルス・トリケラトプス・アノマロカリス・メガネウラ・オウムガイ・ウミサソリは、模様や細部を手で描き足しています（`src/details48.py`）。

| ファイル | 中身 |
|---|---|
| `animals48.js` | データ込みのブラウザ用の部品。使い方は 24×24 版と同じで、動かして描く `drawAnimalAnim` もある |
| `animals48.json` | データだけ（`rows`＝48文字×48行、`eyes`＝目の位置） |
| `png48/<id>.png` / `png48@2x/<id>.png` | 1体ずつ（48×48 / 96×96） |
| `sheet48.png` / `sheet48@2x.png` | 全員を8列で並べた画像 |

```html
<script src="../../assets/animal-sprites/animals48.js"></script>
<script>
  drawAnimal(ctx, 'trex', 0, 0, 2);                       // 2倍で描く
  drawAnimalAnim(ctx, 'trex', 0, 0, 2, performance.now(), 'walk');  // 動かして描く
</script>
```

`drawAnimalAnim` の動き：`walk`（はずんで足が交互に動く）・`swim`（体がくねる）・`fly`（はばたく）・`sway`（風でゆれる）・`pulse`（ふくらむ）・`idle`（まばたきだけ）。歩く・泳ぐ・飛ぶ・`idle` では、4〜6秒に1回まばたきします（`opt.blink=false` で止める）。

足のない体（ヘビ・ミミズ）・枝や岩ごと描いた絵（コアラ・フクロウ）・立っている鳥などは、頼んだ動きのままだと不自然なので、`animals48.json` の `motion` に動かし方を決めてあり、`drawAnimalAnim` はそちらを使います（`wave` くねる・`crawl` はう・`bob` `hover` ふわふわ上下・`idle` など）。頼んだ動きのまま使うときは `opt.raw=true`。指定は `src/details48.py` の `MOTION`。

24×24 版（`animals.js` など）はそのまま残しています。いま使っているゲームの見た目は変わりません。

作り直し：`cd src && python3 build48.py .. meta.json`

## 手描き風の48×48版（しんかルーレット用・93種）

`painted48.json` は、画像生成で作った素材を48×48に縮めた、色数の多い版です。形式は `animals48.json` と同じで、`lid`（まばたきのまぶたの色）が加わります。いまは [しんかルーレット](../../games/shinka-roulette/) だけが使っています。上の48×48版とは絵柄がちがうので、1つのゲームで混ぜないでください。

- 素材：`src/painted/*.png`（背景 `#FF00FF`）
- 作り直し：`python3 assets/animal-sprites/src/build_painted48.py`（numpy・scipy・Pillow が必要）

## 使い方（ブラウザ）

```html
<script src="../../assets/animal-sprites/animals.js"></script>
<script>
  const c = animalCanvas('koala', 4);        // 4倍の canvas
  document.body.appendChild(c);
  img.src = animalDataURL('lion', 2, true);  // 2倍・左向き
  drawAnimal(ctx, 'fugu', 10, 10, 3);        // 既存の canvas に描く
</script>
```

表示するときは CSS に `image-rendering: pixelated;` を付けると、ぼやけずにくっきり見えます。

ゲームを1ファイルで完結させたい場合（一覧からダウンロードしてネットなしで遊べるようにする場合）は、`animals.js` の中身をそのまま `<script>` に貼り付けて使います。

## 描き直し・追加

1. `src/animals_src.py` で、その動物の関数を書きかえる（`ell`＝楕円、`circ`＝円、`rect`＝四角、`poly`＝多角形、`line`/`path`＝線、`blob`＝太い体、`px`＝1ドット）
2. `cd src && python3 build.py .. meta.json`（Pillow が必要）
3. 新しい動物を足すときは、`meta.json` に名前も足す

## 一覧

| id | 名前 |
|---|---|
| `ant` | アリ |
| `archer` | テッポウウオ |
| `bee` | ハチ |
| `crab` | カニ |
| `frog` | カエル |
| `fugu` | フグ |
| `gila` | ドクトカゲ |
| `ladybug` | テントウムシ |
| `leech` | ヒル |
| `locust` | イナゴ |
| `mouse` | ネズミ |
| `pillbug` | ダンゴムシ |
| `sparrow` | スズメ |
| `spider` | クモ |
| `worm` | ミミズ |
| `beaver` | ビーバー |
| `chameleon` | カメレオン |
| `crow` | カラス |
| `dhole` | リカオン |
| `fox` | キツネ |
| `goat` | ヤギ |
| `monkey` | サル |
| `moray` | ウツボ |
| `owl` | フクロウ |
| `penguin` | ペンギン |
| `rabbit` | ウサギ |
| `raccoon` | アライグマ |
| `skunk` | スカンク |
| `sloth` | ナマケモノ |
| `snake` | ヘビ |
| `armadillo` | アルマジロ |
| `boar` | イノシシ |
| `capybara` | カピバラ |
| `cobra` | コブラ |
| `deer` | シカ |
| `eagle` | ワシ |
| `falcon` | ハヤブサ |
| `hyena` | ハイエナ |
| `kangaroo` | カンガルー |
| `octopus` | タコ |
| `ostrich` | ダチョウ |
| `otter` | カワウソ |
| `porcupine` | ヤマアラシ |
| `ratel` | ラーテル |
| `wolf` | オオカミ |
| `anaconda` | アナコンダ |
| `bear` | クマ |
| `bison` | バイソン |
| `giraffe` | キリン |
| `gorilla` | ゴリラ |
| `hippo` | カバ |
| `komodo` | コモドオオトカゲ |
| `moose` | ヘラジカ |
| `rhino` | サイ |
| `turtle` | カメ |
| `croc` | ワニ |
| `elephant` | ゾウ |
| `lion` | ライオン |
| `orca` | シャチ |
| `tiger` | トラ |
| `koala` | コアラ |
| `echidna` | ハリモグラ |

## しんかルーレット用（54体）

植物・菌類もふくみます。`src/animals_src.py` の最後にまとめてあります。

| id | 名前 |
|---|---|
| `cell` | 単細胞生物 |
| `cyano` | シアノバクテリア |
| `earlyanimal` | 初期の動物 |
| `alga` | 藻類 |
| `cooksonia` | クックソニア |
| `lepidodendron` | リンボク |
| `ginkgo` | イチョウ |
| `cycad` | ソテツ |
| `conifer` | 針葉樹 |
| `flower` | 花 |
| `oak` | ドングリの木 |
| `broadleaf` | 広葉樹 |
| `grass` | イネ科の草 |
| `sprout` | 芽生え |
| `chytrid` | ツボカビ |
| `mycorrhiza` | 菌根菌 |
| `bracket` | サルノコシカケ |
| `lichen` | 地衣類 |
| `mold` | カビ |
| `mushroom` | キノコ |
| `cordyceps` | 冬虫夏草 |
| `yeast` | 酵母 |
| `eurypterid` | ウミサソリ |
| `scorpion` | サソリ |
| `arthropleura` | アースロプレウラ |
| `roach` | ゴキブリのなかま |
| `butterfly` | チョウ |
| `myllokunmingia` | ミロクンミンギア |
| `lobefish` | 肉鰭類の魚 |
| `ichthyostega` | イクチオステガ |
| `edaphosaurus` | エダフォサウルス |
| `protoreptile` | 初期の爬虫類 |
| `earlymammal` | 初期のほにゅうるい |
| `plateosaurus` | プラテオサウルス |
| `eodino` | 初期の恐竜 |
| `brachiosaurus` | ブラキオサウルス |
| `archaeopteryx` | 始祖鳥 |
| `eohippus` | エオヒップス |
| `smilodon` | スミロドン |
| `fern` | シダ |
| `prototaxites` | プロトタキシーテス |
| `amanita` | テングタケ |
| `shiitake` | シイタケ |
| `glowcap` | ヤコウタケ |
| `usnea` | サルオガセ |
| `morel` | アミガサタケ |
| `ammonite` | アンモナイト |
| `nautilus` | オウムガイ |
| `orthocone` | チョッカクガイ |
| `clam` | 二枚貝 |
| `moss` | コケ |
| `liverwort` | ゼニゴケ |
| `bamboo` | タケ |
| `nipponites` | ニッポニテス |
