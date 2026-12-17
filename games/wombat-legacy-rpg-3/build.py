#!/usr/bin/env python3
"""部品を1つの index.html にまとめる。

  python3 games/wombat-legacy-rpg-3/build.py

v2/ … ウォンバット☆レガシーRPG 2 の src・sim の写し。手で 書きかえない（2と diff で くらべられるように）。
      3で 変えたい ところは、下の V2_PATCH（ビルドの ときの 小さな 置きかえ）か、src/patch2.js（関数の 上書き）で 変える。
src/ … 3だけの 部分（畑・遠征・目標・レガシー・成長の きまり など）。

2の 画面（ui.js）と game.js は、名前が 3と ぶつからないように 1つの かこい（V2）の 中に 入れる。
3の コードからは V2.startBattle(...) のように よぶ。
index.html は直接編集しない（OGP の部分だけは tools/build.py が書きかえる）。
"""
import os, re
D = os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(D, p), encoding='utf-8').read()

# 2の ui.js に 入れる 小さな 置きかえ（理由つき）。どれも ちょうど 1回 見つからないと 止める
V2_PATCH = [
    ('ui.js', "requestAnimationFrame(frame);\ntitle();", "requestAnimationFrame(frame);",
     '2の タイトル画面は 使わない（3の タイトル画面から はじめる）'),
    ('ui.js', "let G=null,mode='title',", "let mode='title',",
     'G（セーブの 中身）は 3の ものを 使う'),
    ('ui.js', "const SND={on:true,a:null};try{SND.on=localStorage.getItem(SND_KEY)!=='0';}catch(e){}", "",
     '音の 入れものは 3と 同じ ものを 使う（AudioContext を 2つ 作らない）'),
    ('ui.js', "MSG_KEY='wombatlegacy2_msgspeed'", "MSG_KEY='wombatlegacy3_msgspeed'",
     '文の 速さの 保存先を 3の ものに'),
    ('game.js', "const SAVE_KEY='wombatlegacy2_save_v1',SND_KEY='wombatlegacy2_snd'", "const SAVE_KEY='wombatlegacy3_v2slot',SND_KEY='wombatlegacy3_snd'",
     '2の セーブや 音の 設定を さわらない'),
    ('ui.js', "const spr=wombatSprite(m.job,'side',pose);", "const spr=memberSprite(m,'side',pose);",
     '戦いの 絵：3の 仲間には 職業が ないので、見た目（look）で かく'),
    ('ui.js', "ctx.fillText((e.guardian?'番人 ':'ぬし ')+e.name", "ctx.fillText((e.guardian?'':'BOSS ')+e.name", '3の 用語集：ボスは「ボス」（ぬし・番人とは 言わない）'),
    ('ui.js', "sub:B.boss?'ぬしからは にげられない'", "sub:B.boss?'ボスからは にげられない'", '3の 用語集：ボス'),
    ('ui.js', "{label:'🏃 にげる',sub:", "{label:'🏃 にげる',cls:'wide sub',sub:", 'たたかう・とくぎ・ぼうぎょ・おまかせを 2×2 に。にげるは 目立たせない（IMPROVE.md T3）'),
    ('ui.js', "setMsg(`${m.name}（${jobName(m.job)}）は どうする？`", "setMsg(`${m.name}は どうする？`", '3には 職業が ないので「ポテ（）」の カッコを 出さない'),
    ('ui.js', "case 'die':if(e.side==='e'){if(BA.e[e.i])BA.e[e.i].dead=now;scatter(e.i);snd('die');",
     "case 'die':if(e.side==='e'&&!e.fled&&B.enemies[e.i].boss&&B.over==='win'){await bossDown(e.i);}else if(e.side==='e'){if(BA.e[e.i])BA.e[e.i].dead=now;scatter(e.i);snd('die');",
     'ボスを 倒した ときは 長い 演出（patch2.js の bossDown。IMPROVE.md S1）'),
    ('ui.js', "let alpha=1;if(a.dead){alpha=Math.max(0,1-(now-a.dead)/450);if(alpha<=0)return;}",
     "if(a.bd!=null){drawBossDie(e,a,p);return;}let alpha=1;if(a.dead){alpha=Math.max(0,1-(now-a.dead)/450);if(alpha<=0)return;}",
     'ボスが 消えて いく あいだは 専用の 絵（patch2.js の drawBossDie）'),
    ('ui.js', "function snd(k){if(!SND.on||document.hidden)return;", "function snd(k){if(!SND.on||document.hidden||!seOn())return;lastSE=performance.now();",
     '設定で 効果音を 0に したら 戦いの 音も 消す（前は 曲が 鳴る 設定だと 鳴っていた）。ボタンの 音の 二重鳴りよけに 時刻を のこす'),
    ('ui.js', "    else if(f.k==='z'){", "    else if(f.k==='blast'){const r=1.5+k*6;ctx.globalAlpha=1-k*k;ctx.fillStyle=k<.25?'#ffffff':'#ff8a2a';ctx.beginPath();ctx.arc(f.x,f.y,r,0,7);ctx.fill();ctx.fillStyle=k<.5?'#fff0a0':'#ffc040';ctx.beginPath();ctx.arc(f.x,f.y,r*.55,0,7);ctx.fill();ctx.globalAlpha=1;}\n    else if(f.k==='z'){",
     'ボスを 倒した ときの 小さな 爆発（ぬりつぶした 火の 玉）'),
    ('ui.js', "await bwait(e.poison?300:460);", "await bwait(e.poison?300:e.side==='e'&&e.hp<=0&&B.enemies[e.i].boss&&B.over==='win'?140:460);",
     'ボスへの とどめは、間を おかずに 倒れる 演出へ（手本の クロノ・トリガーも とどめで すぐ 止まる）'),
    ('ui.js', "function bwait(ms){const f=mode==='battle'?MSG_SPEEDS[msgSpd].f:1;", "function bwait(ms){const f=mode==='battle'?(B&&B.opt&&B.opt.replay?Math.min(.7,MSG_SPEEDS[msgSpd].f||.7):MSG_SPEEDS[msgSpd].f):1;",
     '見返しは「はやい」で 流す（遠征の 報告で 自動で 流す ので、長く しない）'),
    ('ui.js', "      {label:'🎒 どうぐ',sub:'やくそう など',fn:()=>itemMenu(i)},\n", "",
     '3には やくそうなどの どうぐが ない（回復は いやしと 村へ もどる だけ）'),
]
EXPORTS = ['enterTown','townMenu','startBattle','setMsg','setCmds','talk','talks','ask','banner','renderParty','updateTop','sparkle',
           'showPad','bwait','setMsgSpd','snd','jingle','pop','partySparkle','fieldEnter','fieldLeave','setMode','getMode','setF','getF','frameAlive']

def v2src(name):
    s = read('v2/' + name)
    for f, a, b, why in V2_PATCH:
        if f != name: continue
        n = s.count(a)
        if n != 1: raise SystemExit(f'V2_PATCH が {f} で {n}回 見つかった: {a[:40]} ({why})')
        s = s.replace(a, b)
    return s

# 2の core.js への 書きかえ（1か所ずつ、かならず 1回だけ 当たる こと）
CORE_PATCH = [
    ("const physHit=(m,t,pow,o)=>{const e=EN[t];o=o||{};", "const physHit=(m,t,pow,o)=>{const e=EN[t];o=o||{};if(!o.el&&m.eq&&EQUIP[m.eq.w]&&EQUIP[m.eq.w].el)o=Object.assign({},o,{el:EQUIP[m.eq.w].el});",
     '武器の 属性（ほのおの ツメ など）を ふつうの こうげきと 属性の ない 技に（IMPROVE.md 15章）'),
]
def core_src():
    s = read('v2/core.js')
    for a, b, why in CORE_PATCH:
        n = s.count(a)
        if n != 1: raise SystemExit(f'CORE_PATCH が {n} 回 当たった: {why}')
        s = s.replace(a, b)
    return s
GLOBAL1 = [('v2/core.js', core_src()), ('v2/render.js', read('v2/render.js')),
           ('src/render_back.js', read('src/render_back.js')), ('src/rules3.js', read('src/rules3.js'))]
V2 = ("const V2=(()=>{\n'use strict';\n" + f"// ---- v2/game.js ----\n{v2src('game.js')}\n// ---- v2/ui.js ----\n{v2src('ui.js')}\n"
      + f"// ---- src/patch2.js ----\n{read('src/patch2.js')}\n"
      + "return {" + ','.join(EXPORTS) + "};\n})();\n")
FILES3 = ['src/farm.js', 'src/happen.js', 'src/produce.js', 'src/harvest.js', 'src/dungeon.js', 'src/ruin.js', 'src/legacy.js', 'src/expedition.js', 'src/village.js', 'src/quest.js', 'src/ura.js', 'src/ura2.js', 'src/mfarm.js',
          'src/story.js', 'src/story2.js', 'src/cropev.js', 'src/title.js', 'src/main.js']
js = '\n'.join(f'// ---- {n} ----\n{s}' for n, s in GLOBAL1) + '\n' + V2 + '\n' + \
     '\n'.join(f'// ---- {n} ----\n{read(n)}' for n in FILES3 if os.path.exists(os.path.join(D, n)))

# 2の CSS と 画面の 部品を 入れる（一覧への リンクは 試作中の 一覧へ）
v2tpl = read('v2/template.html')
v2css = re.search(r'<style>(.*?)</style>', v2tpl, re.S).group(1)
v2body = re.search(r'<body>\s*(.*?)\s*<script>', v2tpl, re.S).group(1)
v2body = v2body.replace('href="../../samples/"', 'href="../../trial/"').replace('ウォンバット☆レガシーRPG 2', 'ウォンバット☆レガシーRPG 3')
tpl = read('src/template.html').replace('/*@@V2CSS@@*/', v2css).replace('/*@@CSS3@@*/', read('src/style3.css')).replace('<!--@@V2BODY@@-->', v2body)
out_path = os.path.join(D, 'index.html')
if os.path.exists(out_path):
    old = open(out_path, encoding='utf-8').read()
    m = re.search(r'<!-- OGP.*?<!-- /OGP -->', old, re.S)
    if m: tpl = re.sub(r'<!-- OGP.*?<!-- /OGP -->', lambda _: m.group(0), tpl, flags=re.S)
html = tpl.replace('/*@@BUILD@@*/', js)
open(out_path, 'w', encoding='utf-8').write(html)
print('wrote', out_path, len(html), 'bytes')
