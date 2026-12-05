// 全ステージの模範解答・最初のプログラム・抜け道を node で確かめる
//   node games/robots-code/src/verify.js
var path = require('path');
require(path.join(__dirname, 'stages.js'));
require(path.join(__dirname, 'sim.js'));
var SIM = globalThis.SIM, STAGES = globalThis.STAGES;
SIM.prepare(STAGES);

var bad = 0;
function check(cond, msg) { if (!cond) { bad++; console.log('  NG: ' + msg); } }
function runSpec(st, spec) { return SIM.run(st, SIM.fromSpec(spec)).result; }

STAGES.forEach(function (st) {
  var r = runSpec(st, st.model);
  console.log(st.id + ' ' + st.name + ' : ' + r.status + ' ブロック' + r.blocks + ' ターン' + r.turns);
  check(r.status === 'clear', st.id + ' 模範解答でクリアできない (' + r.reason + ')');
  check(!r.warnings.length, st.id + ' 模範解答で「できなかった命令」が出る');
  if (st.initial) {
    var ri = runSpec(st, st.initial);
    console.log('   最初のプログラム: ' + ri.status + (ri.reason ? '（' + ri.reason + '）' : ''));
    check(ri.status !== 'clear', st.id + ' 最初のプログラムでクリアできてしまう');
  }
});

// 抜け道のテスト（クリアできてはいけない）
var S = {}; STAGES.forEach(function (s) { S[s.id] = s; });
var NG = [
  ['2-6', [['rep', 4, [['place', 'front'], ['jump']]], ['jump']], 'かいだんだけでとうに上る'],
  ['2-6', [['rep', 2, [['place', 'below'], ['fwd', 1]]], ['rep', 4, [['place', 'front'], ['jump']]]], 'トンネルの中からかいだん'],
  ['2-6', [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['rep', 4, [['place', 'front'], ['jump']]]], 'かいだん4回（置けない命令を近道に使う）'],
  ['1-4', [['fwd', 5]], 'ジャンプなし'],
  ['2-3', [['fwd', 4]], 'はしなし'],
  ['2-5', [['rep', 4, [['fwd', 1]]]], 'こわさない'],
  ['2-4', [['rep', 3, [['fwd', 3], ['right']]]], '3辺だけ']
];
NG.forEach(function (t) {
  var r = runSpec(S[t[0]], t[1]);
  console.log('抜け道 ' + t[0] + ' ' + t[2] + ' : ' + r.status + (r.reason ? '（' + r.reason + '）' : '') + (r.warnings.length ? ' できなかった命令' + r.warnings.length + '（' + r.warnings[0].reason + '）' : ''));
  var gg = SIM.grade(S[t[0]], r);
  check(!gg.short && !gg.fast && !(r.status === 'clear' && !r.warnings.length), t[0] + ' 抜け道でバッジが取れてしまう: ' + t[2]);
});

// 軽いエラーは続け、落ちたら止まる
var w1 = runSpec(S['1-4'], [['fwd', 3], ['jump'], ['fwd', 2], ['jump']]);
console.log('1-4 ぶつかっても続ける : ' + w1.status + ' できなかった命令' + w1.warnings.length);
check(w1.status === 'clear' && w1.warnings.length === 1, '1-4 ぶつかったあと続けてクリアできない');
var w2 = runSpec(S['2-3'], [['place', 'front'], ['place', 'front'], ['left'], ['fwd', 3]]);
console.log('2-3 置けないのは続け、落ちたら止まる : ' + w2.status + '（' + w2.reason + '） できなかった命令' + w2.warnings.length);
check(w2.status === 'fail' && w2.code === 'out' && w2.warnings.length === 1, '2-3 置けない→続ける→止まる がおかしい');

// ベタ書きでもクリアできるが「みじかい」は取れない
var flat = runSpec(S['2-1'], [['jump'], ['jump'], ['jump'], ['jump'], ['jump'], ['jump'], ['jump'], ['jump'], ['jump'], ['jump']]);
var g = SIM.grade(S['2-1'], flat);
console.log('2-1 ベタ書き : ' + flat.status + ' みじかい=' + g.short);
check(flat.status === 'clear' && !g.short, '2-1 ベタ書きの評価がおかしい');

// 無限に近いくりかえしで止まる
var lim = runSpec(S['2-4'], [['rep', 10, [['rep', 10, [['right'], ['left']]]]]]);
console.log('上限 : ' + lim.status + ' ターン' + lim.turns);

console.log(bad ? ('NG ' + bad + '件') : 'すべてOK');
process.exit(bad ? 1 : 0);
