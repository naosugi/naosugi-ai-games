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
- 飛ばした命令があった実行では「みじかい」「はやい」を出さない
- 同じターンではロボット全員が動いてから敵が動く
- tests（いくつかのマップ・HPの組）があるステージは、同じプログラムで全部クリアしたらクリア
