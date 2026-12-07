// マップごとに CPU（Lv1<Lv2<Lv3）を選ぶ。作戦はチーム0（青）向きで作り、CPU（赤）用は左右を入れかえる
var L = require('./race-lab.js'), analyze = require('./race-analyze.js'); L.variants.cond = true;
function quiet(fn) { var l = console.log; console.log = function () {}; try { return fn(); } finally { console.log = l; } }
function pick(h) {
  var st = L.mkStage({ h: h, goal: [4, 1], start: [3, h.length - 2, 0] });
  var a = quiet(function () { return analyze(st, { slack: 2, vslack: 1, maxN: 40 }); });
  var mix = analyze.equilibrium(a.res, 2500), S = a.S, res = a.res, solo = a.solo;
  var best = Math.min.apply(null, solo);
  var simple = function (i) { return !JSON.stringify(S[i]).match(/attack|if|wait/); };
  var beats = function (i, j) { return res[i][j] > 0; };
  // Lv1：いちばん短い道を、ぴったりの数だけ進む（ぶつかったらそこで終わる）
  var c1 = S.map(function (p, i) { return i; }).filter(function (i) { return simple(i) && solo[i] === best; });
  c1.sort(function (x, y) { return JSON.stringify(S[x]).length - JSON.stringify(S[y]).length; });
  var out = null;
  c1.some(function (i1) {
    var c2 = S.map(function (p, i) { return i; }).filter(function (i) { return beats(i, i1) && !JSON.stringify(S[i]).match(/"if"/); });
    return c2.some(function (i2) {
      var c3 = mix.map(function (m) { return m.i; }).concat(S.map(function (p, i) { return i; })).filter(function (i) { return beats(i, i2) && beats(i, i1); });
      if (c3.length) { out = [i1, i2, c3[0]]; return true; }
    });
  });
  return { st: st, a: a, mix: mix, cpu: out && out.map(function (i) { return S[i]; }) };
}
module.exports = pick;
if (require.main === module) {
  var maps = JSON.parse(process.argv[2]);
  var res = maps.map(function (h) {
    var r = pick(h);
    console.log(h.join('\n')); console.log('負けなし ' + r.a.unbeaten.length + ' 均衡 ' + r.mix.length);
    r.mix.forEach(function (m) { console.log('  ' + (m.p * 100).toFixed(0) + '% ' + JSON.stringify(r.a.S[m.i])); });
    console.log('CPU(青向き): ' + (r.cpu ? r.cpu.map(function (p) { return JSON.stringify(p); }).join('\n  ') : 'なし'));
    return { h: h, cpu: r.cpu && r.cpu.map(L.mirrorProg), mix: r.mix.map(function (m) { return { p: m.p, s: r.a.S[m.i] }; }) };
  });
  require('fs').writeFileSync(process.argv[3] || 'race-chosen.json', JSON.stringify(res));
}
