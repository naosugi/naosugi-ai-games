// 全ステージの模範解答・最初のプログラム・抜け道を node で確かめる
//   node games/robots-code/src/verify.js
var path = require('path');
require(path.join(__dirname, 'stages.js'));
require(path.join(__dirname, 'sim.js'));
var SIM = globalThis.SIM, STAGES = globalThis.STAGES;
SIM.prepare(STAGES);

var bad = 0;
function check(cond, msg) { if (!cond) { bad++; console.log('  NG: ' + msg); } }
function runSpec(st, spec) { return SIM.runAll(st, spec).result; }

// パレットにないブロックや、えらべない条件を模範解答で使っていないか（画面で作れるか）
function condKey(c) {
  if (c.k === 'not') return condKey(c.a);
  if (c.k === 'cmp') return 'cmp';
  return c.v + (c.arg ? ':' + c.arg : '');
}
function vals(e, out) {
  if (!e) return;
  if (e.k === 'sense') out.push(e.v);
  if (e.k === 'op') { vals(e.a, out); vals(e.b, out); }
}
function checkBuildable(st) {
  var proj = SIM.normProject(st, st.model);
  SIM.tabsFor(st).forEach(function (t) {
    var pal = t.kind === 'weapon' ? st.wpalette : (Array.isArray(st.palette) ? st.palette : (st.palette[t.type] || st.palette[t.key]));
    (function walk(list) {
      list.forEach(function (n) {
        check(pal && pal.indexOf(n.op) >= 0, st.id + ' ' + t.key + ' のパレットに ' + n.op + ' がない');
        if (n.c) {
          var k = condKey(n.c);
          check((st.conds || []).indexOf(k) >= 0, st.id + ' 条件 ' + k + ' がえらべない');
          if (n.c.k === 'cmp' || (n.c.k === 'not' && n.c.a.k === 'cmp')) {
            var c = n.c.k === 'not' ? n.c.a : n.c, vs = [];
            vals(c.a, vs); vals(c.b, vs);
            vs.forEach(function (v) { check((st.vals || []).indexOf(v) >= 0, st.id + ' くらべる値 ' + v + ' がえらべない'); });
          }
        }
        if (n.where) check((st.wheres || ['front', 'below']).indexOf(n.where) >= 0, st.id + ' 場所 ' + n.where + ' がえらべない');
        if (n.body) walk(n.body);
        if (n.els) walk(n.els);
      });
    })(proj[t.key] || []);
  });
}

STAGES.forEach(function (st) {
  var r = runSpec(st, st.model);
  console.log(st.id + ' ' + st.name + ' : ' + r.status + ' ブロック' + r.blocks + ' ターン' + r.turns + (st.tests ? '（' + st.tests.length + 'パターン）' : ''));
  check(r.status === 'clear', st.id + ' 模範解答でクリアできない (' + r.reason + (r.failedTest != null ? ' パターン' + (r.failedTest + 1) : '') + ')');
  check(!r.warnings.length, st.id + ' 模範解答で「できなかった命令」が出る ' + (r.warnings[0] ? r.warnings[0].code : ''));
  checkBuildable(st);
  if (st.initial) {
    var ri = runSpec(st, st.initial);
    console.log('   最初のプログラム: ' + ri.status + (ri.reason ? '（' + ri.reason + '）' : ''));
    check(ri.status !== 'clear', st.id + ' 最初のプログラムでクリアできてしまう');
  }
});

// 抜け道のテスト（バッジが取れてはいけない／クリアできてはいけない）
var S = {}; STAGES.forEach(function (s) { S[s.id] = s; });
var NG = [
  ['2-6', [['rep', 4, [['place', 'front'], ['jump']]], ['jump']], 'かいだんだけでとうに上る'],
  ['2-6', [['rep', 2, [['place', 'below'], ['fwd', 1]]], ['rep', 4, [['place', 'front'], ['jump']]]], 'トンネルの中からかいだん'],
  ['2-6', [['rep', 3, [['place', 'below'], ['fwd', 1]]], ['rep', 4, [['place', 'front'], ['jump']]]], 'かいだん4回（置けない命令を近道に使う）'],
  ['1-4', [['fwd', 5]], 'ジャンプなし'],
  ['2-3', [['fwd', 4]], 'はしなし'],
  ['2-5', [['rep', 4, [['fwd', 1]]]], 'こわさない'],
  ['2-4', [['rep', 3, [['fwd', 3], ['right']]]], '3辺だけ'],
  ['3-2', { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', 3], ['energy', '+', 3], ['energy', '+', 3]] }, '9でクリスタル'],
  ['3-4', [['fwd', 6]], '待たない'],
  ['3-5', { r0: [['fwd', 6]], weapon: [] }, 'こうげきしない'],
  ['4-5', [['fwd', 3], ['left'], ['dig', 'below'], ['place', 'below'], ['fwd', 3]], 'すぐふさぐとマグマが流れない'],
  ['4-6', [['fwd', 1], ['rep', 4, [['rep', 2, [['right'], ['place', 'front'], ['place', 'above'], ['left'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1]]]], '出入り口ができない順番'],
  ['5-4', { r0: [['rep', 3, [['attack'], ['fwd', 2]]]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, 'もしなしのぶき'],
  ['5-5', { r0: [['rep', 8, [['fwd', 1]]]], weapon: [['energy', '+', 2]] }, 'こうげきしない'],
  ['6-1', [['rep', 7, [['fwd', 1]]], ['right'], ['fwd', 2]], 'くりかえす7回'],
  ['6-2', [['fwd', 2], ['left'], ['fwd', 2], ['right'], ['fwd', 3], ['left'], ['fwd', 1]], 'パターン1だけの道'],
  ['6-3', { r0: [['attack'], ['fwd', 6]], weapon: [['rep', 3, [['energy', '+', 3]]]] }, '9だけ'],
  ['6-4', [['fwd', 1], ['wait', 2], ['fwd', 2], ['wait', 2], ['fwd', 3]], '3-4の答え'],
  ['6-6', { r0: [['attack'], ['right'], ['attack'], ['right'], ['attack'], ['right'], ['attack']], weapon: [['rep', 2, [['energy', '+', 3]]]] }, 'じゅんばんを決めうち']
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
var lim2 = runSpec(S['6-1'], [['while', ['not', '?atGoal'], [['right']]]]);
console.log('上限（〜のあいだ） : ' + lim2.status);
check(lim2.status === 'limit', '終わらない「〜のあいだ」が止まらない');

// 0で割る・式の中の関数（あとの章で使う）
console.log(STAGES.length + 'ステージ');
console.log(bad ? ('NG ' + bad + '件') : 'すべてOK');
process.exit(bad ? 1 : 0);
