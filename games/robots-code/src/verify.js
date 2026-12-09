// 全ステージの模範解答・最初のプログラム・抜け道を node で確かめる
//   node games/robots-code/src/verify.js
var path = require('path');
require(path.join(__dirname, 'stages.js'));
require(path.join(__dirname, 'sim.js'));
var SIM = globalThis.SIM, STAGES = globalThis.STAGES, ARENAS = globalThis.ARENAS, COOPS = globalThis.COOPS, VERSUS = globalThis.VERSUS, PRACTICE = globalThis.PRACTICE;
var LESSONS = PRACTICE.filter(function (s) { return !s.vs; }), VS_LESSONS = PRACTICE.filter(function (s) { return s.vs; });
SIM.prepare(STAGES.concat(ARENAS, COOPS, LESSONS));

var bad = 0;
function check(cond, msg) { if (!cond) { bad++; console.log('  NG: ' + msg); } }
function runSpec(st, spec) {
  if (st.arena) { var mr = SIM.modelRounds(st, spec); return SIM.runAll(st, mr.cur, mr.prior).result; }
  return SIM.runAll(st, spec).result;
}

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
function checkBuildable(st, model) {
  if (st.arena && !model) { SIM.modelRounds(st).all.forEach(function (m) { checkBuildable(st, m); }); return; }
  var proj = SIM.normProject(st, model || st.model);
  SIM.tabsFor(st).forEach(function (t) {
    var fd = (st.funcs || []).filter(function (f) { return f.name === t.key; })[0];
    var pal = t.kind === 'weapon' ? st.wpalette : t.kind === 'turret' ? st.tpalette : t.kind === 'func' ? ((fd && fd.palette) || st.fpalette) : (Array.isArray(st.palette) ? st.palette : (st.palette[t.type] || st.palette[t.key]));
    var allowed = (st.vals || []).concat((st.toks || []).map(function (x) { return x.replace('@', ''); }));
    (function walk(list) {
      list.forEach(function (n) {
        check(pal && pal.indexOf(n.op) >= 0, st.id + ' ' + t.key + ' のパレットに ' + n.op + ' がない');
        if (n.c) {
          var k = condKey(n.c);
          check((st.conds || []).indexOf(k) >= 0, st.id + ' 条件 ' + k + ' がえらべない');
          if (n.c.k === 'cmp' || (n.c.k === 'not' && n.c.a.k === 'cmp')) {
            var c = n.c.k === 'not' ? n.c.a : n.c, vs = [];
            vals(c.a, vs); vals(c.b, vs);
            vs.forEach(function (v) { check(allowed.indexOf(v) >= 0, st.id + ' くらべる値 ' + v + ' がえらべない'); });
          }
        }
        ['n', 'e'].concat((n.args || []).map(function (x, i) { return 'a' + i; })).forEach(function (k) {
          var e = k[0] === 'a' && k.length > 1 ? n.args[+k.slice(1)] : n[k];
          (function walkE(x) {
            if (!x || typeof x !== 'object') return;
            if (x.k === 'op') { var tops = t.kind === 'func' && st.fops ? st.fops : (st.ops || []); check(tops.indexOf(x.o) >= 0, st.id + ' ' + t.key + ' で計算 ' + x.o + ' が使えない'); walkE(x.a); walkE(x.b); }
            if (x.k === 'sense') check(allowed.indexOf(x.v) >= 0, st.id + ' ' + x.v + ' がえらべない');
            if (x.k === 'var') check((st.vars || []).indexOf(x.v) >= 0 && allowed.indexOf(x.v) >= 0, st.id + ' へんすう ' + x.v + ' がえらべない');
            if (x.k === 'call') { check((st.fcalls || []).indexOf(x.f) >= 0, st.id + ' 式の中で ' + x.f + ' が使えない'); (x.args || []).forEach(walkE); }
          })(e);
        });
        if (n.v) check((st.vars || []).indexOf(n.v) >= 0, st.id + ' へんすう ' + n.v + ' がない');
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
    // バグ直しステージ：最初のプログラムは目に見えて失敗し、ブロックの数は答えと同じ（1か所直せばよい）
    if (st.bug) {
      check(ri.status === 'fail', st.id + ' バグ直し：最初のプログラムが「失敗」で止まらない');
      check(ri.blocks === r.blocks, st.id + ' バグ直し：最初のプログラムと答えのブロック数がちがう');
    }
  }
  if (st.bug) check(!!st.initial && !!st.label, st.id + ' バグ直し：initial と label が必要');
});

// 実践モード：模範解答でクリアでき、持ち点が足りる。ほかの答え（alt）もクリア、ng はクリアできない
// パレットは、開く時点で習ったブロックだけ
(function () {
  var BYID = {}; STAGES.forEach(function (s) { BYID[s.id] = s; });
  // 3章から14章まで、章のチャレンジをクリアするたびに1つずつ開く（開く順に並んでいる）
  var chs = ARENAS.map(function (a) { return BYID[a.unlock] && BYID[a.unlock].ch; });
  for (var c = 3; c <= 14; c++) check(chs.filter(function (x) { return x === c; }).length >= 1 && chs.filter(function (x) { return x === c; }).length <= 2, c + '章で開くじっせんステージが1つか2つではない'); // 6章は マグマの谷 もふくめて2つ
  ARENAS.forEach(function (a) { check(BYID[a.unlock] && BYID[a.unlock].challenge, a.id + ' unlock が章のチャレンジではない'); });
  check(chs.every(function (x, i) { return i === 0 || chs[i - 1] <= x; }), 'じっせんステージが開く順に並んでいない');
  ARENAS.forEach(function (st) {
    var r = runSpec(st, st.model), a = r.arena || {};
    console.log(st.id + ' ' + st.name + ' : ' + r.status + ' コスト' + a.cost + ' かせぎ' + a.earned + ' のこり' + a.final + ' ターン' + r.turns);
    check(r.status === 'clear' && !r.warnings.length, st.id + ' 実践の模範解答でクリアできない ' + (r.reason || '') + (r.warnings[0] ? r.warnings[0].code : ''));
    check(BYID[st.unlock], st.id + ' unlock のステージがない');
    checkBuildable(st);
    var learned = {};
    STAGES.slice(0, STAGES.indexOf(BYID[st.unlock]) + 1).forEach(function (s) {
      var p = s.palette; (Array.isArray(p) ? p : Object.keys(p || {}).reduce(function (x, k) { return x.concat(p[k]); }, [])).concat(s.wpalette || [], s.fpalette || []).forEach(function (o) { learned[o] = 1; });
      (s.conds || []).forEach(function (c) { learned['c:' + c] = 1; });
      if (s.mode === 'sim') learned.sim = 1;
    });
    var pal = (Array.isArray(st.palette) ? st.palette : Object.keys(st.palette || {}).reduce(function (x, k) { return x.concat(st.palette[k]); }, [])).concat(st.wpalette || [], st.fpalette || [], st.tpalette || []);
    pal.forEach(function (o) { check(learned[o], st.id + ' まだ習っていないブロック ' + o); });
    (st.conds || []).forEach(function (c) { check(learned['c:' + c], st.id + ' まだ習っていない条件 ' + c); });
    if (st.mode === 'sim') check(learned.sim, st.id + ' まだ「同時に動く」を習っていない');
    (st.alt || []).forEach(function (p, i) { var ra = runSpec(st, p); console.log('   ほかの答え' + (i + 1) + ': ' + ra.status + ' のこり' + (ra.arena && ra.arena.final)); check(ra.status === 'clear', st.id + ' ほかの答え' + (i + 1) + 'でクリアできない'); });
    (st.ng || []).forEach(function (t) { var rn = runSpec(st, t[0]); console.log('   抜け道 ' + t[1] + ': ' + rn.status + '（' + rn.reason + '）'); check(rn.status !== 'clear', st.id + ' クリアできてはいけない: ' + t[1]); });
    // プログラムが持ち点より高いと、動く前に止まる
    var big = []; for (var i = 0; i < st.points + 1; i++) big.push(['wait', 1]);
    var rb = SIM.runAll(st, { r0: big }).result;
    check(rb.status === 'fail' && rb.code === 'noPointsStart', st.id + ' 持ち点より高いプログラムが止まらない');
  });
})();

// 2人であそぶ：協力は模範解答でクリア・抜け道はだめ。対戦は CPU どうしで最後まで動き、同じプログラムどうしは引き分け
(function () {
  COOPS.forEach(function (st) {
    var r = runSpec(st, st.model), a = r.arena || {};
    console.log(st.id + ' ' + st.name + '（協力）: ' + r.status + ' のこり' + a.final);
    check(r.status === 'clear', st.id + ' 協力の模範解答でクリアできない ' + (r.reason || ''));
    checkBuildable(st);
    (st.ng || []).forEach(function (t) { var rn = runSpec(st, t[0]); check(rn.status !== 'clear', st.id + ' クリアできてはいけない: ' + t[1]); });
  });
  function compose(st, p0, p1, hl) {
    var s2 = JSON.parse(JSON.stringify(st)), proj = {};
    var ids = [0, 1].map(function (tm) { return st.robots.map(function (r, i) { return i; }).filter(function (i) { return st.robots[i].team === tm; }); });
    [p0, p1].forEach(function (p, tm) { if (Array.isArray(p)) { proj['r' + ids[tm][0]] = p; return; } var ks = Object.keys(p); ids[tm].forEach(function (id, j) { proj['r' + id] = p[ks[j]] || []; }); });
    hl.forEach(function (lv, tm) { if (!lv) return; proj['r' + s2.robots.length] = st.helperProg[lv]; s2.robots.push({ t: st.helpers[tm].t, at: st.helpers[tm].at, team: tm, helper: true }); });
    return { st: s2, proj: proj };
  }
  // れんしゅう：模範解答でクリア、からっぽではクリアしない、画面で作れる
  LESSONS.forEach(function (st) {
    var r = SIM.runAll(st, st.model).result, r0 = SIM.runAll(st, []).result;
    console.log(st.id + ' ' + st.name + '（れんしゅう）: ' + r.status + ' ' + r.turns + 'ターン');
    check(r.status === 'clear', st.id + ' れんしゅうの模範解答でクリアできない ' + (r.reason || ''));
    check(r0.status !== 'clear', st.id + ' からっぽでクリアできる');
    checkBuildable(st);
    (st.ng || []).forEach(function (t) { var rn = SIM.runAll(st, t[0]).result; check(rn.status !== 'clear', st.id + ' クリアできてはいけない: ' + t[1]); });
  });
  // マグマのあるじっせん：マグマなしでもクリアできる。マグマも使う模範解答の方が点が高い。空飛ぶ敵がまざっている（マグマだけでは守れない）
  function finalOf(st, m) { var mr = SIM.modelRounds(st, m), o = SIM.runAll(st, SIM.normProject(st, mr.cur), mr.prior).result; return o.status === 'clear' ? o.arena.final : null; }
  ARENAS.concat(globalThis.STORY.stages).filter(function (a) { return a.magma && a.modelNoMagma; }).forEach(function (a) {
    var st = a.slots ? globalThis.storyStage(a, a.modelRobots, 0, {}, 2) : a;
    var f1 = finalOf(st, a.model), f0 = finalOf(st, a.modelNoMagma);
    console.log(a.id + ' マグマあり ' + f1 + '点 / マグマなし ' + f0 + '点');
    check(f0 != null, a.id + ' マグマなしでクリアできない');
    check(f1 != null && f0 != null && f1 > f0, a.id + ' マグマを使う方が点が高くない');
    check(a.waves.some(function (wv) { return wv.spawns.some(function (sp) { return sp[3] === 'fly'; }); }), a.id + ' 空飛ぶ敵がいない');
  });
  // ストーリー：いちばん少ない持ち物（はじめのロボット＋それまでのごほうび、持ち点は stipend だけ、ブロックなし、武器の強さ2）でクリアできる
  (function () {
    var STORY = globalThis.STORY, have = STORY.start.robots.slice();
    STORY.stages.forEach(function (sd) {
      var need = sd.modelRobots.slice(), pool = have.slice();
      var ok = need.every(function (t) { var i = pool.indexOf(t); if (i < 0) return false; pool.splice(i, 1); return true; });
      check(ok, sd.id + ' 模範解答のロボットを、この時点でまだ持っていない');
      check(sd.modelRobots.length <= sd.slots.length, sd.id + ' 置ける場所よりロボットが多い');
      var st = globalThis.storyStage(sd, sd.modelRobots, 0, {}, STORY.power[0]);
      var mr = SIM.modelRounds(st), o = SIM.runAll(st, SIM.normProject(st, mr.cur), mr.prior).result;
      console.log(sd.id + ' ' + sd.name + '（ストーリー）: ' + o.status + ' のこり' + (o.arena && o.arena.final) + ' ' + o.turns + 'ターン');
      check(o.status === 'clear', sd.id + ' いちばん少ない持ち物でクリアできない ' + (o.reason || ''));
      sd.slots.forEach(function (q, i) { var w0 = SIM.load(globalThis.storyStage(sd, sd.slots.map(function () { return 'carrier'; }), 0, {}, 2)); check(w0.robots[i] && w0.heights[q[1]][q[0]] >= 1, sd.id + ' 置き場' + (i + 1) + 'が床の上にない'); });
      if (sd.reward) have.push(sd.reward);
    });
  })();
  // 対戦：マップごとに、公平か（点対称か左右対称か）・CPUの強さの順・同じ作戦どうしは引き分け、を確かめる
  //   sym:'mirror' は左右対称（チーム1は右と左を入れかえた同じプログラムで同じ動き）。ないときは点対称（同じプログラムで同じ動き）
  function mirrorP(p) { return JSON.parse(JSON.stringify(p).replace(/"right"/g, '"T_"').replace(/"left"/g, '"right"').replace(/"T_"/g, '"left"')); }
  VERSUS.concat(VS_LESSONS).forEach(function (st0) {
    var nL = st0.layouts ? st0.layouts.length : 1, line = [];
    for (var li = 0; li < nL; li++) {
      var vi = st0.layouts ? li : null, st = SIM.variant(st0, vi), mir = st.sym === 'mirror', tag = st0.id + (st0.layouts ? ' マップ' + (li + 1) : '');
      var W = st.h[0].length, D = st.h.length;
      var P = mir ? function (x, z) { return [W - 1 - x, z]; } : function (x, z) { return [W - 1 - x, D - 1 - z]; };
      var PD = mir ? function (d) { return [0, 3, 2, 1][d]; } : function (d) { return (d + 2) % 4; };
      var symOk = [st.h, st.m].every(function (g) { return !g || g.every(function (row, z) { return row.split('').every(function (c, x) { var q = P(x, z); return c === g[q[1]][q[0]]; }); }); });
      check(symOk, tag + ' マップが' + (mir ? '左右' : '点') + '対称ではない');
      function pairOk(list, own) {
        return (list || []).every(function (a) { var q = P(a[0], a[1]); return list.some(function (b) { return b[0] === q[0] && b[1] === q[1] && (own == null || b[own] !== a[own] || a[own] == null); }); });
      }
      check(st.robots.every(function (r) { var q = P(r.at[0], r.at[1]); return st.robots.some(function (o) { return o.team !== r.team && o.t === r.t && o.at[0] === q[0] && o.at[1] === q[1] && o.at[2] === PD(r.at[2]); }); }), tag + ' ロボットの位置が対称ではない');
      check(pairOk(st.vsTargets, 3) && pairOk(st.treasures) && pairOk(st.coins), tag + ' 的・宝・コインが対称ではない');
      if (st.goal) { var gq = P(st.goal[0], st.goal[1]); check(gq[0] === st.goal[0] && gq[1] === st.goal[1], tag + ' 旗が対称の位置にない'); }
      var A = function (p) { if (!mir) return p; if (Array.isArray(p)) return mirrorP(p); var o = {}; for (var k in p) o[k] = mirrorP(p[k]); return o; };
      for (var a = 1; a <= 3; a++) for (var b = 1; b <= 3; b++) {
        var c = compose(st, A(st.cpu[a]), st.cpu[b], [0, 0]);
        var o = SIM.run(c.st, SIM.normProject(c.st, c.proj), vi);
        check(o.result.status === 'vsEnd', tag + ' CPU' + a + '対CPU' + b + ' が最後まで動かない: ' + o.result.status + ' ' + (o.result.code || ''));
        if (a === b) check(o.result.vs && o.result.vs.winner === -1, tag + ' 同じ作戦どうしが引き分けにならない（CPU' + a + '）');
        if (a > b) check(o.result.vs && o.result.vs.winner === 0, tag + ' CPU' + a + ' が CPU' + b + ' に勝てない');
        if (a < b) check(o.result.vs && o.result.vs.winner !== 0, tag + ' CPU' + a + ' が CPU' + b + ' に勝ってしまう');
        line.push((li + 1) + ':' + a + '対' + b + (o.result.vs ? ['A', 'B'][o.result.vs.winner] || '分' : '?'));
      }
      // 読み合い：均衡で使う作戦（strats、チーム0向き）のどれにも、それに勝つ作戦がある（どれか1つが正解、にならない）
      (st.strats || []).forEach(function (sa, ia) {
        var beaten = st.strats.some(function (sb) { var c4 = compose(st, sa, mirrorP(sb), [0, 0]); var o4 = SIM.run(c4.st, SIM.normProject(c4.st, c4.proj), vi); return o4.result.vs && o4.result.vs.winner === 1; });
        check(beaten, tag + ' 作戦' + (ia + 1) + 'に勝てる作戦がない（正解が1つになっている）');
      });
      for (var hl = 1; hl <= 3 && st.helpers; hl++) {
        var c2 = compose(st, A(st.cpu[2]), st.cpu[2], [hl, hl]);
        var o2 = SIM.run(c2.st, SIM.normProject(c2.st, c2.proj), vi);
        check(o2.result.status === 'vsEnd' && o2.result.vs.winner === -1, tag + ' おたすけ' + hl + 'どうしが引き分けにならない');
        var c3 = compose(st, A(st.cpu[2]), st.cpu[2], [hl, 0]);
        var o3 = SIM.run(c3.st, SIM.normProject(c3.st, c3.proj), vi);
        check(o3.result.vs && o3.result.vs.winner !== 1, tag + ' おたすけ' + hl + 'がいるのに負ける');
      }
    }
    console.log(st0.id + ' ' + st0.name + '（対戦）: ' + line.join(' '));
  });
})();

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
  ['6-6', { r0: [['attack'], ['right'], ['attack'], ['right'], ['attack'], ['right'], ['attack']], weapon: [['rep', 2, [['energy', '+', 3]]]] }, 'じゅんばんを決めうち'],
  ['7-1', [['right'], ['fwd', '@box']], '曲がってからはこの数'],
  ['7-2', [['fwd', 2], ['right'], ['fwd', 2]], 'パターン1だけ'],
  ['7-4', { r0: [['rep', 3, [['attack'], ['fwd', 2]]]], weapon: [['energy', '+', 3]] }, 'へんすうなし'],
  ['8-1', [['fwd', 4]], '決めうち'],
  ['8-3', [['fwd', 2]], 'みんな2マス'],
  ['9-1', [['fwd', 6], ['right'], ['right'], ['fwd', 3]], '決めうち'],
  ['9-3', [['fwd', 2], ['wait', 1], ['fwd', 6]], '決めうちで待つ'],
  ['9-4', { r0: [['attack'], ['fwd', 6]], weapon: [['energy', '+', '@hp']] }, '1回で全部ためる'],
  ['9-4', { r0: [['attack'], ['fwd', 6]], weapon: [['rep', 3, [['energy', '+', 3]]], ['energy', '+', 1]] }, '10だけ'],
  ['10-6', { r0: [['while', ['not', '?atGoal'], [['right'], ['while', ['not', '?pathF'], [['left']]], ['fwd', 1]]]], weapon: [] }, '岩をこわさない'],
  ['11-1', { r0: [['rep', 5, [['fwd', 1]]], ['attack'], ['fwd', 2]], weapon: [['energy', '+', 14]] }, '決めうちの数'],
  ['12-1', [['say', 4], ['fwd', 3]], '決めうちの答え'],
  ['12-3', [['while', ['not', '?opened'], [['add', 'apple', 1], ['say', 'apple']]], ['fwd', 3]], '1からじゅんばん（回数が足りない）'],
  ['13-3', [['rep', 3, [['fwd', 1], ['if', ['>', '@boxL', '@boxNext'], [['swap']]]]]], '1回だけ'],
  ['14-1', { r0: [['fwd', 3]], A: [] }, '決めうち'],
  ['15-1', [['fwd', 6], ['say', 1], ['fwd', 2]], 'いつも1と言う'],
  ['n14a', { r0: [['rep', 3, [['add', 'apple', 1], ['attack'], ['fwd', 2]]]], weapon: [['energy', '+', 'apple'], ['energy', '+', 'apple']], F: [] }, '関数を使わず🍎を2回ためる'],
  ['n10a', { r0: [['attack'], ['fwd', 3], ['left'], ['fwd', 1], ['signal', 'red']], r1: [['fwd', 7], ['fwd', 1]], weapon: [['rep', 2, [['energy', '+', 3]]]] }, '合図を待たずにぶつかりながら進む'],
  ['16-2', [['fwd', 1], ['wd', 1], ['fwd', 7]], 'パターン1だけ'],
  ['17-1', [['rep', 5, [['fwd', 1], ['write', '@boxLL']]]], 'ずらさずに書く']
];
NG.forEach(function (t) {
  var r = runSpec(S[t[0]], t[1]);
  console.log('抜け道 ' + t[0] + ' ' + t[2] + ' : ' + r.status + (r.reason ? '（' + r.reason + '）' : '') + (r.warnings.length ? ' できなかった命令' + r.warnings.length + '（' + r.warnings[0].reason + '）' : ''));
  var gg = SIM.grade(S[t[0]], r);
  check(!gg.short && !gg.fast && !(r.status === 'clear' && !r.warnings.length), t[0] + ' 抜け道でバッジが取れてしまう: ' + t[2]);
});

// 「はやい」が必要なステージは、決めうちの「待つ」ではクリアにならない
[['13-5', { r0: [['rep', 5, [['call', 'P']]]], P: S['13-5'].model.P }], ['9-5', { r0: S['9-5'].model.r0, r1: [['wait', 18], ['fwd', 10]] }], ['10-5', { r0: S['10-5'].model.r0, r1: [['wait', 9], ['while', '?pathF', [['fwd', 1]]], ['rep', 2, [['place', 'below'], ['fwd', 1]]], ['fwd', 1], ['right'], ['fwd', 1]], r2: [['wait', 24], ['fwd', 12]], weapon: S['10-5'].model.weapon }]].forEach(function (t) {
  var r = runSpec(S[t[0]], t[1]), gg = SIM.grade(S[t[0]], r);
  console.log('決めうち（はやいが必要） ' + t[0] + ' : ' + r.status + (r.reason ? '（' + r.reason + '）' : '') + ' ターン' + r.turns + '（めやす' + S[t[0]].target.turns + '） 合格=' + gg.passed);
  check(!gg.passed, t[0] + ' 決めうちの「待つ」で合格してしまう');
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
// 子どもが見る文字は、小学校で習う漢字（1026字）だけ（保護者メニューの文はのぞく）
(function () {
  var fs = require('fs');
  var K = {}; fs.readFileSync(path.join(__dirname, 'kanji1026.txt'), 'utf8').split('').forEach(function (c) { K[c] = 1; });
  var PARENT = { '端': 1, '貼': 1, '離': 1 };
  ['stages.js', 'sim.js', 'view.js', 'ui.js', 'head.html'].forEach(function (f) {
    var s = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/mg, '').replace(/<style>[\s\S]*?<\/style>/, '').replace(/<!-- OGP[\s\S]*?\/OGP -->/, '');
    (s.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|>[^<>]+</g) || []).forEach(function (t) {
      var bad = t.split('').filter(function (c) { return c >= '\u4e00' && c <= '\u9fff' && !K[c] && !PARENT[c]; });
      check(!bad.length, f + ' 小学校で習わない漢字 ' + bad.join('') + '：' + t.slice(0, 40));
    });
  });
})();

console.log(STAGES.length + 'ステージ');
console.log(bad ? ('NG ' + bad + '件') : 'すべてOK');
process.exit(bad ? 1 : 0);
