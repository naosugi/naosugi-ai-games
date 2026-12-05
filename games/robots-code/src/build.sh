#!/bin/sh
# ROBOTS CODE を1ファイル（../index.html）にまとめる
#   head.html      … HTML と CSS
#   three-entry.js … 使う three.js の部品だけを書き出す入口（three r186 を esbuild でまとめる）
#   stages.js      … ステージデータ
#   sim.js         … ゲームロジック（描画なし。verify.js からも読み込む）
#   audio.js       … 効果音とBGM
#   view.js        … 3D描画
#   ui.js          … 画面と操作
# 必要なもの：node（npm で three@0.186.0 と esbuild を入れる）
# すでに入っている場所があれば RC_NODE_DIR=そのフォルダ で使い回せる
set -e
D=$(cd "$(dirname "$0")" && pwd)
node "$D/verify.js" > /dev/null
if [ -n "$RC_NODE_DIR" ] && [ -d "$RC_NODE_DIR/node_modules/three" ]; then
  W="$RC_NODE_DIR"; KEEP=1
else
  W=$(mktemp -d); KEEP=0
  ( cd "$W" && npm init -y >/dev/null && npm i three@0.186.0 esbuild >/dev/null 2>&1 )
fi
cp "$D/three-entry.js" "$W/entry.js"
( cd "$W" && npx esbuild entry.js --bundle --minify --format=iife --legal-comments=none --outfile=out.js >/dev/null 2>&1 )
{
  cat "$D/head.html"
  echo '<script>'
  echo '/*!'
  echo ' * three.js r186 (https://threejs.org/)'
  sed 's/^/ * /' "$W/node_modules/three/LICENSE"
  echo ' */'
  cat "$W/out.js"
  echo '</script>'
  echo '<script>'
  cat "$D/stages.js" "$D/sim.js" "$D/audio.js" "$D/view.js" "$D/ui.js"
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > "$D/../index.html"
rm -f "$W/entry.js" "$W/out.js"
[ "$KEEP" = 0 ] && rm -rf "$W"
echo "built $D/../index.html"
