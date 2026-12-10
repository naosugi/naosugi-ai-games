# ROBOTS CODE 開発メモ

## ファイル
- `stages.js` ステージデータ（`CHAPTERS` `STAGES`）
- `sim.js` ロジック（描画なし・node でも動く）。プログラムの実行は「1ターンごとの記録」を返す
- `view.js` 3D描画（記録を受け取って動かす）
- `ui.js` 画面・ブロック編集・保存・記録
- `audio.js` 効果音・BGM
- `verify.js` 全ステージの模範解答と抜け道を確かめる（`build.sh` が最初に走らせる）

## プログラムの形（ノード）
命令（op）: `fwd{n}` `right` `left` `jump` `pick` `drop` `place{where}` `dig{where}` `wait{n}` `attack` `swap` `say{e}` `write{e}` `wd{dir}`
制御: `rep{n,body}` `if{c,body,els}` `while{c,body}` `until{c}` `call{f,args}` `ret{e}` `signal{s}` `waitSig{s}`
変数: `set|add|sub{v,e}` 武器: `energy{o:'+'|'-'|'=',e}`
式（k）: `num{v}` `var{v}` `param{v}` `sense{v,arg}` `op{o,a,b}` `call{f,args}`
条件（k）: `sense{v,arg}` `cmp{o,a,b}` `not{a}`

ステージの model は短い書き方（配列）: `['fwd',3]` `['rep',4,[...]]` `['if','?wallF',[...],[...]]` `['set','apple',['+','apple',1]]`
式の短い書き方: 数字 / `'apple'`（変数）/ `'n'`（引数）/ `'@hp'`（センサー）/ `['+',a,b]` / `['call','A',[..]]`
条件の短い書き方: `'?wallF'` / `['?','mark','R']` / `['<',a,b]` / `['not',c]`

プロジェクト（保存の形）: `{ r0:[...], r1:[...], weapon:[...], A:[...], B:[...] }`。タブごとに1つのリスト。
共有プログラム（`shared:true`）は `r0` を全ロボットが使う。

## 1ターンの記録
`{turn, acts:[{rid,tab,nodeId,kind,from,to,fail|warn,reason,events}], en:[{id,from,to,kind,hp,events}], ev:[...], clear, fail}`

## ルール
- 1マス・1回の向きかえ・1動作で1ターン。制御と変数は0ターン
- その場でできなかっただけの命令（MINOR）は飛ばして続ける。落下・マップ外・敵にぶつかる・マグマ などは止める
- 飛ばした命令があった実行では「短い」「速い」を出さない
- 同じターンではロボット全員が動いてから敵が動く
- tests（いくつかのマップ・HPの組）があるステージは、同じプログラムで全部クリアしたらクリア

## ステージの主な項目
- `h` 高さマップ、`m` 材質（g 草 / s 石 / a 砂 / n 雪）、`extra` 追加ブロック
- `robot` か `robots:[{t,at:[x,z,d]}]`（t は carrier / builder / weapon）、`shared:true` で全員が1つのプログラム、`mode:'sim'` で同時に動く（ふつうは1台ずつ順番）
- `goal` / `goals:[[x,z,y,rid]]`、`stopGoal:true` はゴールで止まって終わったときだけクリア
- `cargos:[[x,z,数]]` `targets` `switches` `rocks:[[x,z,強さ,ぴったり]]` `enemies:[{t,at,d,path,wait,hp}]`
- `magma:{pool,max,jar,cost}`（jar はつぼ1つで広がるマス数、cost はくむときのポイント）`jarAt:[x,z]`（ストーリーのつぼ置き場）。流れ出たマグマは `MAGMA_COOL`（3）ターンで `cooled` ブロックになる（`w.mborn`）。つぼを下ろしたマスは `w.mpool` に入る`modelNoMagma`（マグマを使わない模範解答。verify が比べる） `build`（青い見本）`base`（きょてん）`defend` `gates` `lasers:[[x,z,割る数,余り]]`
- `tests:[{...}]` パターン（ここに書いた項目だけ上書き）
- 画面で使えるもの：`palette`（ロボットごとにするときは `{carrier:[...]}`）`wpalette`（武器）`fpalette`（関数）`conds`（条件）`vals` `toks`（ことば）`vars`（変数）`ops`（計算）`fops`（関数のタブだけで使える計算。あるとき関数のタブは ops のかわりにこれを使う）`funcs:[{name,params}]` `fcalls`（式の中で使える関数）`signals` `wheres` `ranges` `emax`
- `required:'short'|'fast'` そのバッジがないと次に進めない

## じっせんモードのステージ（`ARENAS`）
- `arena:true` `unlock`（このステージに合格すると開く）`points`（はじめの持ち点）。`ch` は景色とBGMにだけ使う
- `coins:[[x,z,値]]`（値を書かないと3）`depots:[[x,z]]`（タレット置き場）`turret:{cost,dmg,range,max}`（書かないと 5・2・2・上限なし）`blockCost`（置けるブロックがなくなったら、この値で買って置く）
- `spawns:[[ターン,x,z,種類,強さ]]` 出てくる敵。`defend` があればきょてんへ一番短い道で向かう。種類 `sapper`（工兵）は、こわせるかべ（`breakable`）を、こわして進む道も考える（`digStep`）
- `tprog:true` と `tpalette` で「🗼タレット」のタブ（キー `T`）が出る。置いたタレットごとに `T` のプログラムを動かす（`turretAct`）。記録は1ターンごとの `tacts`
- `clear` に `coins` が使える。`enemies` は出てくる敵が全部出て、全部たおしたとき
- コストは `SIM.COST`（書いていないブロックは1）、ごほうびは `SIM.REWARD`。`SIM.progCost(st, proj)` でプログラムのコスト。結果は `result.arena`（start・cost・spent・earned・final・coins・kills・broke・turrets・bought）、1ターンごとのポイントは記録の `pts`
- `waves:[{spawns:[[ウェーブの始めからのターン,x,z,種類,強さ]], turns}]` ウェーブ。`rounds` はウェーブのないステージで出発できる回数。`model` `alt` `ng` はラウンドごとのプログラムの配列にできる（`SIM.modelRounds`）。`SIM.run(st, 今のプログラム, null, のりきったラウンドのプログラムの配列)`。ラウンドが終わると `result.status` は `roundEnd`、記録には `round`
- コストは持ち物式（`SIM.opCounts` `SIM.ownedOps` `SIM.extraCost`）
- `alt`（ほかの答え。クリアできること）`ng`（`[プログラム, 説明]`。クリアできてはいけない）を `verify.js` が確かめる。模範解答のスコアが画面の「めやす」になる

## 2人であそぶステージ（`COOPS` `VERSUS`）
- 協力（`COOPS`）はじっせんのステージと同じ書き方に `coop:true`。ロボットのタブを順に 🔵🔴 の2人に分ける
- 対戦（`VERSUS`）：`vs`（`race` `treasure` `snow` `pole`）`vsRounds`（何回戦か）。`robots` に `team`（0 か 1）。マップと `robots` は点対称にする（`verify.js` が確かめる）
- `vsTargets:[[x,z,hp,チーム]]` 雪だるま・棒（`vs` が `pole` なら棒）。`hitRobots`（相手のロボットに当たるとしびれる。`stun` ターン）`breakWalls`（雪のかべ `n` をこわせる）`hitScore`
- `treasures:[[x,z,値]]` 砂の下の宝（工事ロボが「こわす」とコインになる）。`layouts:[{treasures,coins}]` はラウンドごとの置き場所（`SIM.variant` の `vi` でえらぶ）
- `helpers:[{t,at,team}]` と `helperProg:{1,2,3}` おたすけロボ、`cpu:{1,2,3}` CPU（チーム1のプログラム。ロボットが2台なら `{r2,r3}` の形）
- 結果は `result.vs`（`score:[0,1]`・`winner`（0・1・引き分けは -1）・`turns`）。すべてのプログラムが終わったら `status` は `vsEnd`。記録の `score` は1ターンごとの点
- れんしゅう（`PRACTICE`）：`lesson`（番号）`label` `goalText`（画面の目標）`uses`（どのゲームで使うか）。1〜4は本編と同じ書き方のステージ（`power` があると武器ロボは ⚡ビームのプログラムなしで、いつもこの強さ）。5は `vs` のステージ（`verify.js` は対戦と同じように確かめる）。光らせる場所と待つ条件は `ui.js` の `GUIDE`

- 対戦の `layouts`：マップごとに `h` `cpu` `helperProg` `treasures` `strats` をかえられる（ロボットとおたすけの位置は共通）。`sym:'mirror'` は左右対称（チーム1は右と左を入れかえた同じプログラムで同じ動き）
- レースのマップを作るときは `tools/race-lab.js`（作戦の総当たりと均衡の計算。`node tools/race-cpu.js '[マップ]'` で均衡と CPU の候補を出す）
- ストーリー（`STORY`）：`start.robots`（はじめのロボット）`shop`（値段）`power`/`powerCost`（武器の強さ）`stages`。ステージは `slots`（ロボットの置き場 [x,z,向き]）`stipend`（はじめにもらえるポイント）`reward`（クリアで仲間になるロボット）`story`（お話）`skin`、ほかはじっせんの守るステージと同じ。`modelRobots` と `model` は、いちばん少ない持ち物での模範解答（`verify.js` がクリアできるか確かめる）。遊ぶときは `storyStage()` で組み立てる
