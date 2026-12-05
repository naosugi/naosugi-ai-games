// ステージを作るときの確認用（ビルドには入れない）
//   node dbg.js 3-4            模範解答を1ターンずつ表示
//   node dbg.js 3-4 '<json>'   プロジェクトをためす
var path = require('path');
require(path.join(__dirname, 'stages.js'));
require(path.join(__dirname, 'sim.js'));
var SIM = globalThis.SIM, STAGES = globalThis.STAGES;
var st = STAGES.filter(function (s) { return s.id === process.argv[2]; })[0];
var proj = process.argv[3] ? JSON.parse(process.argv[3]) : st.model;
var all = SIM.runAll(st, proj);
all.outs.forEach(function (o, ti) {
  if (st.tests) console.log('--- パターン' + (ti + 1));
  o.records.forEach(function (r) {
    var s = 'T' + r.turn + ' ';
    s += r.acts.map(function (a) { return 'R' + a.rid + ':' + a.op + '(' + a.to.x + ',' + a.to.y + ',' + a.to.z + ' d' + a.to.d + ')' + (a.warn ? '!' + a.warn : '') + (a.fail ? 'X' + a.fail : '') + (a.energy != null ? ' E' + a.energy : '') + a.events.map(function (e) { return ' ' + e.type + (e.hp != null ? 'hp' + e.hp : ''); }).join(''); }).join(' | ');
    if (r.en.length) s += '  敵 ' + r.en.map(function (e) { return e.id + ':' + e.kind + '(' + e.to.x + ',' + e.to.y + ',' + e.to.z + ')' + e.events.map(function (x) { return x.type; }).join(''); }).join(' ');
    if (r.ev.length) s += '  ' + r.ev.map(function (e) { return e.type + (e.x != null ? '(' + e.x + ',' + e.y + ',' + e.z + ')' : ''); }).join(' ');
    if (r.clear) s += '  ★クリア';
    if (r.fail) s += '  ✖' + r.fail;
    console.log(s);
  });
  console.log('結果', JSON.stringify(o.result.status), o.result.reason || '', 'ターン', o.result.turns, 'ブロック', o.result.blocks, o.result.warnings.length ? 'warn ' + o.result.warnings.map(function (w) { return w.code; }).join(',') : '');
});
console.log('まとめ', all.result.status, 'ターン', all.result.turns, 'ブロック', all.result.blocks);
