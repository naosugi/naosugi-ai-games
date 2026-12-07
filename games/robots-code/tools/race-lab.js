// レースの設計用：作戦をたくさん作って総当たりし、「どの作戦にも勝てる作戦」がないかを調べる
var path = require('path'), SRC = path.join(__dirname, '..', 'src');
require(path.join(SRC, 'stages.js')); require(path.join(SRC, 'sim.js'));
var SIM = globalThis.SIM;
var DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
function hv(c) { return c === '.' ? -1 : parseInt(c, 10); }
function mkStage(o) {
  var W = o.h[0].length;
  var st = Object.assign({ id: 'rx', vs: 'race', ch: 1, name: 'race', mode: 'sim', hitRobots: true, stun: 3, hitScore: 0, vsRounds: 1, roundTurns: 40,
    palette: ['fwd', 'right', 'left', 'jump', 'attack', 'wait', 'rep'], conds: [] }, o);
  st.robots = [{ t: 'weapon', at: o.start.slice(), team: 0 }, { t: 'weapon', at: [W - 1 - o.start[0], o.start[1], [0, 3, 2, 1][o.start[2]]], team: 1 }];
  return st;
}
function mirrorProg(p) { return JSON.parse(JSON.stringify(p).replace(/"right"/g, '"TMP"').replace(/"left"/g, '"right"').replace(/"TMP"/g, '"left"')); }
function match(st, pa, pb) {
  var o = SIM.run(st, SIM.normProject(st, { r0: pa, r1: pb }), null);
  var r = o.result; return r.vs ? r.vs.winner : (r.status === 'fail' ? 'F' : '?');
}
// 1台だけで動くときの手順（ふつうの移動のモデル）
function routes(st, slack, maxN) {
  var H = st.h.map(function (row) { return row.split('').map(hv); }), W = H[0].length, D = H.length;
  var g = st.goal, s = st.start;
  function step(x, z, y, d, a) {
    if (a === 'left') return [x, z, y, (d + 3) % 4];
    if (a === 'right') return [x, z, y, (d + 1) % 4];
    var nx = x + DX[d], nz = z + DZ[d];
    if (nx < 0 || nz < 0 || nx >= W || nz >= D) return null;
    var t = H[nz][nx]; if (t < 0) return null;
    if (a === 'fwd') return t <= y ? [nx, nz, t, d] : null;
    if (a === 'jump') return t <= y + 1 ? [nx, nz, t, d] : null;
  }
  // ゴールまでの最短（向きこみ）を逆向きに BFS するかわりに、前向き BFS で距離を作る
  var key = function (q) { return q.join(','); };
  var start = [s[0], s[1], H[s[1]][s[0]], s[2]];
  var dist = {}; dist[key(start)] = 0; var Q = [start], qi = 0;
  while (qi < Q.length) { var q = Q[qi++]; ['fwd', 'jump', 'left', 'right'].forEach(function (a) { var n = step(q[0], q[1], q[2], q[3], a); if (n && dist[key(n)] == null) { dist[key(n)] = dist[key(q)] + 1; Q.push(n); } }); }
  // ゴールまでの残り（下から見積もり：マンハッタン）
  function hdist(q) { return Math.abs(q[0] - g[0]) + Math.abs(q[1] - g[1]); }
  var best = Infinity; Q.forEach(function (q) { if (q[0] === g[0] && q[1] === g[1]) best = Math.min(best, dist[key(q)]); });
  if (!isFinite(best)) return { best: best, seqs: [] };
  var out = [], L = best + slack;
  (function dfs(q, seq) {
    if (out.length >= maxN) return;
    if (q[0] === g[0] && q[1] === g[1]) { out.push(seq.slice()); return; }
    if (seq.length + hdist(q) > L) return;
    ['fwd', 'jump', 'left', 'right'].forEach(function (a) {
      if (a === 'jump' && step(q[0], q[1], q[2], q[3], 'fwd')) { var t0 = step(q[0], q[1], q[2], q[3], 'fwd'); if (t0[2] === q[2]) return; } // 平らなところのジャンプは進むと同じ
      var la = seq[seq.length - 1];
      if ((a === 'left' && la === 'right') || (a === 'right' && la === 'left')) return;
      if ((a === 'left' || a === 'right') && seq.length >= 2 && seq[seq.length - 1] === a && seq[seq.length - 2] === a) return;
      var n = step(q[0], q[1], q[2], q[3], a); if (!n) return;
      seq.push(a); dfs(n, seq); seq.pop();
    });
  })(start, []);
  return { best: best, seqs: out };
}
function compress(seq) {
  var p = [];
  seq.forEach(function (a) {
    var l = p[p.length - 1];
    if (a === 'fwd' && l && l[0] === 'fwd') l[1]++;
    else if (a === 'wait' && l && l[0] === 'wait') l[1]++;
    else p.push(a === 'fwd' || a === 'wait' ? [a, 1] : [a]);
  });
  return p;
}
function variants(seqs) {
  var out = {}, add = function (s) { var p = compress(s); out[JSON.stringify(p)] = p; };
  var mans = [['wait'], ['attack'], ['right', 'attack'], ['left', 'attack'], ['right', 'attack', 'left'], ['left', 'attack', 'right'], ['wait', 'wait']];
  seqs.forEach(function (s) {
    add(s); add(s.concat(['fwd'])); add(s.concat(['fwd', 'fwd']));
    for (var i = 0; i <= s.length; i++) mans.forEach(function (m) { add(s.slice(0, i).concat(m, s.slice(i))); });
  });
  var list = Object.keys(out).map(function (k) { return out[k]; });
  if (variants.cond) {
    // 「もし前に相手がいたらこうげき」を入れた作戦（条件を習った人向け）
    var IFA = ['if', '?rivalF', [['attack']]];
    seqs.forEach(function (s) {
      var p = compress(s.concat(['fwd']));
      for (var i = 0; i <= p.length; i++) { var q = p.slice(0, i).concat([IFA], p.slice(i)); list.push(q); }
      // 1マスずつ：前に相手がいたらこうげき、を毎回
      var each = []; s.concat(['fwd']).forEach(function (a) { if (a === 'fwd' || a === 'jump') each.push(IFA); each.push(a === 'fwd' || a === 'wait' ? [a, 1] : [a]); });
      list.push(each);
    });
  }
  return list;
}
module.exports = { SIM: SIM, mkStage: mkStage, mirrorProg: mirrorProg, match: match, routes: routes, compress: compress, variants: variants };
