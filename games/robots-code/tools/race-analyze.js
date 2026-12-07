var L = require('./race-lab.js');
function analyze(st, opt) {
  opt = opt || {};
  var R = L.routes(st, opt.slack == null ? 2 : opt.slack, opt.maxN || 400);
  var base = R.seqs.filter(function (s) { return s.length <= R.best + (opt.vslack == null ? 1 : opt.vslack); });
  var S = L.variants(base);
  var t0 = Date.now();
  // 1台だけで何ターンでゴールできるか
  var solo = S.map(function (p) { var o = L.SIM.run(st, L.SIM.normProject(st, { r0: p, r1: [] }), null).result; return o.vs && o.vs.winner === 0 ? o.vs.turns : 99; });
  console.log('最短 ' + R.best + 'ターン / 道 ' + R.seqs.length + ' / 作戦 ' + S.length + ' / 1台 ' + (Date.now() - t0) + 'ms');
  // 総当たり（A=チーム0 の作戦、B=チーム1 は左右を入れかえた同じ作戦の集まり）
  var N = S.length, M = S.map(function (p) { return L.mirrorProg(p); });
  var res = [];
  var t1 = Date.now();
  for (var i = 0; i < N; i++) { res.push(new Int8Array(N)); for (var j = 0; j < N; j++) { var w = L.match(st, S[i], M[j]); res[i][j] = w === 0 ? 1 : w === 1 ? -1 : 0; } }
  console.log('総当たり ' + N * N + '試合 ' + (Date.now() - t1) + 'ms');
  var unbeaten = [], score = [];
  for (i = 0; i < N; i++) {
    var lose = 0, win = 0; for (j = 0; j < N; j++) { if (res[i][j] < 0) lose++; if (res[i][j] > 0) win++; }
    score.push({ i: i, win: win, lose: lose, solo: solo[i] });
    if (!lose) unbeaten.push(i);
  }
  score.sort(function (a, b) { return (b.win - b.lose) - (a.win - a.lose); });
  console.log('負けなしの作戦: ' + unbeaten.length);
  unbeaten.slice(0, 5).forEach(function (i) { console.log('  ' + JSON.stringify(S[i]) + ' 1台' + solo[i]); });
  console.log('上位:'); score.slice(0, 8).forEach(function (s) { console.log('  勝' + s.win + ' 負' + s.lose + ' 1台' + s.solo + ' ' + JSON.stringify(S[s.i])); });
  // 最短で走るだけの作戦
  var plain = S.map(function (p, i) { return i; }).filter(function (i) { return solo[i] === R.best; });
  console.log('最短で走る作戦 ' + plain.length + ' のうち、いちばんよい: ' + plain.map(function (i) { return score.filter(function (s) { return s.i === i; })[0]; }).sort(function (a, b) { return (b.win - b.lose) - (a.win - a.lose); }).slice(0, 2).map(function (s) { return '勝' + s.win + '負' + s.lose + ' ' + JSON.stringify(S[s.i]); }).join(' / '));
  return { S: S, res: res, solo: solo, score: score, unbeaten: unbeaten };
}
module.exports = analyze;
if (require.main === module) {
  var st = L.mkStage({
    h: ['333333333', '311111113', '311111113', '311111113', '311111113', '311111113', '311111113', '311111113', '311111113', '333333333'],
    goal: [4, 1], start: [3, 8, 0]
  });
  analyze(st);
}
// 混合戦略の均衡（fictitious play）：どの作戦をどのくらいの割合で使うのがよいか。1つに決まるなら「正解が1つ」
function equilibrium(A, iters) {
  var N = A.length, cntR = new Float64Array(N), payR = new Float64Array(N), payC = new Float64Array(N), cntC = new Float64Array(N);
  var r = 0, c = 0;
  for (var t = 0; t < (iters || 3000); t++) {
    cntR[r]++; cntC[c]++;
    for (var i = 0; i < N; i++) { payR[i] += A[i][c]; payC[i] -= A[r][i]; }
    var br = 0, bc = 0; for (i = 1; i < N; i++) { if (payR[i] > payR[br]) br = i; if (payC[i] > payC[bc]) bc = i; }
    r = br; c = bc;
  }
  var tot = 0; for (i = 0; i < N; i++) tot += cntR[i];
  var mix = []; for (i = 0; i < N; i++) if (cntR[i] / tot > 0.03) mix.push({ i: i, p: cntR[i] / tot });
  mix.sort(function (a, b) { return b.p - a.p; });
  return mix;
}
module.exports.equilibrium = equilibrium;
