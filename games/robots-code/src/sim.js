/* ROBOTS CODE ゲームロジック（描画なし。node からも読み込める）
 * 形とルールは DEV.md と設計書「動きのルール」に合わせる
 */
(function (root) {
  var DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
  var MAX_TURNS = 800, MAX_OPS = 300000, MAX_Y = 30, MAX_DEPTH = 60, RANGE = 5, IDLE_TURNS = 40;

  var REASONS = {
    out: 'マップの外に出てしまった',
    bump: 'かべにぶつかった',
    bumpStep: '前が1段高くて進めない。「ジャンプ」なら上れる',
    bumpRock: '岩にぶつかった',
    bumpCrystal: 'クリスタルにぶつかった',
    bumpRobot: 'ほかのロボットにぶつかった',
    bumpCargo: '荷物にぶつかった',
    void: '下に落ちてしまった',
    tooHigh: '高すぎて上れない',
    head: '頭の上がつかえて、ジャンプできない',
    noClimbCargo: '荷物の上には乗れない',
    already: 'もう荷物を持っている',
    noCargo: '前に荷物がない',
    nothing: '荷物を持っていない',
    blocked: '前がふさがっていて、下ろせない',
    cargoVoid: '荷物が下に落ちてしまった',
    noBlocks: '置けるブロックがもうない',
    cantPlace: 'そこには置けない',
    occupied: 'もう何かがあって、置けない',
    nothingToDig: '前にこわすものがない',
    cantDigCargo: '荷物はこわせない',
    hard: '固くてこわせない',
    noWeapon: 'このロボットは武器を持っていない',
    noTarget: 'こうげきできるものが前にない',
    noPower: '武器のエネルギーが0だった',
    shielded: 'たてで守られてしまった',
    notMultiple: 'この敵には、決まった数の倍数の強さでないと効かない',
    notExact: 'ぴったりの強さでないと、はね返される',
    noSwap: 'ここでは入れかえられない',
    noDoor: '前に数当てのとびらがない',
    noPanel: '前に暗号のパネルがない',
    noDim: 'ここでは4次元の移動ができない',
    divZero: '0では割れない（答えは0にしたよ）',
    exprMove: '答えを返す関数（式の中で使う関数）の中では、ロボットは動けない。動くブロックを外そう',
    enemyHit: '敵にぶつかった',
    enemyReach: '敵にきょてんまで来られてしまった',
    noPoints: 'ポイントが足りない',
    noPointsStart: 'プログラムのコストが、持っているポイントより多い',
    noTurret: 'もうタレットを受け取れない',
    leftCoin: 'まだコインが残っている',
    magma: 'マグマに入ってしまった',
    baseMagma: 'マグマがきょてんに入ってしまった',
    noJar: 'つぼ置き場に、つぼがのこっていない',
    laser: 'レーザーに当たった',
    tooMuch: '1回にためられるエネルギーの数をこえた（減らして、ためたよ）',
    crash: 'ロボットどうしがぶつかった',
    stunned: 'しびれて動けない',
    deep: '関数の呼び出しが深すぎる（終わる条件がないかも）',
    noTries: 'ためせる回数をこえてしまった',
    wrongCode: '暗号の答えがちがった',
    notGoal: 'プログラムが終わったけど、まだゴールに着いていない',
    cargoLeft: 'プログラムが終わったけど、まだ光る置き場にのっていない荷物がある',
    incomplete: 'プログラムが終わったけど、まだクリアしていない',
    leftEnemy: '敵がまだ残っている',
    leftBuild: '青いところが、まだ全部うまっていない',
    noBase: 'まだきょてんになっていない（かべは高さ2、出入り口はかどではないところに1つ）',
    leftRock: '岩がまだ残っている',
    notStop: 'ゴールでぴったり止まっていない',
    notSorted: 'まだ小さい順に並んでいない',
    leftPanel: 'まだ答えを書いていないパネルがある',
    leftDoor: 'まだ開いていないとびらがある',
    limit: 'くり返しが終わらないかも（ターンが多すぎる）'
  };
  // その場でできなかっただけの命令は、飛ばして続ける（ロボットは動かない・ターンは使う）
  var MINOR = { bump: 1, bumpStep: 1, bumpRock: 1, bumpCrystal: 1, bumpRobot: 1, bumpCargo: 1, tooHigh: 1, head: 1, noClimbCargo: 1, already: 1, noCargo: 1, nothing: 1, blocked: 1, noBlocks: 1, cantPlace: 1, occupied: 1, nothingToDig: 1, cantDigCargo: 1, hard: 1, noWeapon: 1, noTarget: 1, noPower: 1, shielded: 1, notMultiple: 1, notExact: 1, noSwap: 1, noDoor: 1, noPanel: 1, noDim: 1, divZero: 1, tooMuch: 1, noPoints: 1, noTurret: 1, noJar: 1 };

  /* ---------- 実践モード：コスト・ポイント・タレット ---------- */
  // ブロックのコスト（作るときに払う）。「前に進む 5」も1つ分。くり返しや関数でまとめると安くなる
  var COST = { fwd: 1, right: 1, left: 1, jump: 1, pick: 1, drop: 1, place: 1, dig: 1, attack: 1, wait: 1, energy: 1, say: 1, swap: 1, write: 1, wd: 1, signal: 1, waitSig: 1, call: 1, ret: 1,
    rep: 3, if: 3, while: 3, until: 3, set: 2, add: 2, sub: 2 };
  var TURRET = { cost: 5, dmg: 2, range: 2, pdmg: 3 }; // pdmg：プログラムで動かすタレットが「うつ」ときの強さ（前の5マス先まで）
  var REWARD = { normal: 5, swarm: 2, chaser: 6, armor: 8, shield: 8, heat: 6, fly: 6, split: 2, sapper: 6, crystal: 3, hidden: 8 };
  function listCost(list) {
    var c = 0;
    (list || []).forEach(function (n) { c += COST[n.op] != null ? COST[n.op] : 1; if (n.body) c += listCost(n.body); if (n.els) c += listCost(n.els); });
    return c;
  }
  // 持ち物式：ブロックは一度買うと手元に残る。ラウンドごとに、持っている数より多く使う分だけ払う
  function opCounts(st, proj) {
    var p = normProject(st, proj), o = {}, seen = {};
    function walk(list) { (list || []).forEach(function (n) { o[n.op] = (o[n.op] || 0) + 1; if (n.body) walk(n.body); if (n.els) walk(n.els); }); }
    tabsFor(st).forEach(function (t) { if (seen[t.key]) return; seen[t.key] = 1; walk(p[t.key]); });
    return o;
  }
  function ownedOps(st, projs) {
    var own = Object.assign({}, (st && st.owned) || {});
    (projs || []).forEach(function (pj) { var c = opCounts(st, pj); for (var k in c) if (c[k] > (own[k] || 0)) own[k] = c[k]; });
    return own;
  }
  function extraCost(st, own, proj) {
    var c = opCounts(st, proj), x = 0;
    for (var k in c) if (c[k] > (own[k] || 0)) x += (c[k] - (own[k] || 0)) * (COST[k] != null ? COST[k] : 1);
    return x;
  }
  function progCost(st, proj) {
    var p = normProject(st, proj), c = 0, seen = {};
    tabsFor(st).forEach(function (t) { if (seen[t.key]) return; seen[t.key] = 1; c += listCost(p[t.key]); });
    return c;
  }
  var ACTIONS = { fwd: 1, right: 1, left: 1, jump: 1, pick: 1, drop: 1, place: 1, dig: 1, wait: 1, attack: 1, swap: 1, say: 1, write: 1, wd: 1 };
  var OPS2 = { '+': 1, '-': 1, '×': 1, '÷': 1, '%': 1 };
  var CMP = { '=': 1, '<': 1, '>': 1, '≠': 1, '≦': 1, '≧': 1 };

  var uid = 1;
  function newId() { return 'n' + (uid++); }

  /* ---------- 短い書き方 ⇔ ノード ---------- */
  function cloneX(x) { return JSON.parse(JSON.stringify(x)); }
  function E(x) {
    if (x == null) return { k: 'num', v: 0 };
    if (typeof x === 'number') return { k: 'num', v: x };
    if (typeof x === 'string') {
      if (x[0] === '@') return { k: 'sense', v: x.slice(1) };
      if (x === 'n' || x === 'm') return { k: 'param', v: x };
      return { k: 'var', v: x };
    }
    if (Array.isArray(x)) {
      if (x[0] === 'call') return { k: 'call', f: x[1], args: (x[2] || []).map(E) };
      if (x[0] === '@') return { k: 'sense', v: x[1], arg: x[2] };
      if (OPS2[x[0]]) return { k: 'op', o: x[0], a: E(x[1]), b: E(x[2]) };
    }
    if (x.k) return cloneX(x);
    return { k: 'num', v: 0 };
  }
  function C(x) {
    if (typeof x === 'string' && x[0] === '?') return { k: 'sense', v: x.slice(1) };
    if (Array.isArray(x)) {
      if (x[0] === 'not') return { k: 'not', a: C(x[1]) };
      if (x[0] === '?') return { k: 'sense', v: x[1], arg: x[2] };
      if (CMP[x[0]]) return { k: 'cmp', o: x[0], a: E(x[1]), b: E(x[2]) };
    }
    if (x && x.k) return cloneX(x);
    return { k: 'sense', v: 'wallF' };
  }
  function nodeFrom(s) {
    if (!Array.isArray(s)) { // 保存してあるノード（id なし）
      var n0 = cloneX(s); n0.id = newId();
      if (n0.body) n0.body = n0.body.map(nodeFrom);
      if (n0.els) n0.els = n0.els.map(nodeFrom);
      return n0;
    }
    var op = s[0], node = { id: newId(), op: op };
    switch (op) {
      case 'fwd': case 'wait': node.n = E(s[1] == null ? 1 : s[1]); break;
      case 'place': case 'dig': node.where = s[1] || 'front'; break;
      case 'rep': node.n = E(s[1] == null ? 2 : s[1]); node.body = (s[2] || []).map(nodeFrom); break;
      case 'if': node.c = C(s[1]); node.body = (s[2] || []).map(nodeFrom); node.els = s[3] ? s[3].map(nodeFrom) : null; break;
      case 'while': node.c = C(s[1]); node.body = (s[2] || []).map(nodeFrom); break;
      case 'until': node.c = C(s[1]); break;
      case 'set': case 'add': case 'sub': node.v = s[1]; node.e = E(s[2]); break;
      case 'energy': node.o = s[1]; node.e = E(s[2]); break;
      case 'call': node.f = s[1]; node.args = (s[2] || []).map(E); break;
      case 'ret': case 'say': case 'write': node.e = E(s[1]); break;
      case 'signal': case 'waitSig': node.s = s[1]; break;
      case 'wd': node.dir = s[1] || 1; break;
    }
    return node;
  }
  function fromSpec(spec) { return (spec || []).map(nodeFrom); }
  function strip(n) {
    var o = {};
    for (var k in n) {
      if (k === 'id') continue;
      if ((k === 'body' || k === 'els') && n[k]) o[k] = n[k].map(strip);
      else o[k] = n[k];
    }
    return o;
  }
  function toSpec(list) { return (list || []).map(strip); }
  function clone(list) { return fromSpec(toSpec(list)); }
  function countBlocks(list) {
    var c = 0;
    (list || []).forEach(function (n) { c += 1; if (n.body) c += countBlocks(n.body); if (n.els) c += countBlocks(n.els); });
    return c;
  }
  function usedOps(list, set) {
    set = set || {};
    (list || []).forEach(function (n) { set[n.op] = 1; if (n.body) usedOps(n.body, set); if (n.els) usedOps(n.els, set); });
    return set;
  }

  /* ---------- ステージの形をそろえる ---------- */
  function robotsOf(st) {
    if (st.robots) return st.robots.map(function (r) { return { t: r.t, x: r.at[0], z: r.at[1], d: r.at[2] || 0, team: r.team, helper: !!r.helper }; });
    return [{ t: st.robot || 'carrier', x: st.start[0], z: st.start[1], d: st.start[2] || 0 }];
  }
  // プログラムのタブ
  function tabsFor(st) {
    var tabs = [], rs = robotsOf(st);
    if (st.shared) tabs.push({ key: 'r0', kind: 'robot', rids: rs.map(function (r, i) { return i; }), type: rs[0].t, shared: true });
    else rs.forEach(function (r, i) { tabs.push({ key: 'r' + i, kind: 'robot', rids: [i], type: r.t }); });
    if (st.wpalette && rs.some(function (r) { return r.t === 'weapon'; })) tabs.push({ key: 'weapon', kind: 'weapon' });
    (st.funcs || []).forEach(function (f) { tabs.push({ key: f.name, kind: 'func', params: f.params || [] }); });
    if (st.tprog) tabs.push({ key: 'T', kind: 'turret' });
    return tabs;
  }
  // ノードの並び（id あり）はそのまま、短い書き方や保存した形はノードにする
  // こわれた保存データ（null・数・形のちがうもの）がまざっていても動くように、おかしなブロックはすてる
  function okNode(n) {
    if (Array.isArray(n)) return typeof n[0] === 'string' && n[0] !== '';
    return !!n && typeof n === 'object' && typeof n.op === 'string' && n.op !== '';
  }
  function cleanSpec(l) {
    if (!Array.isArray(l)) return [];
    return l.filter(okNode).map(function (n) {
      if (Array.isArray(n)) {
        var c = n.slice();
        if ((c[0] === 'rep' || c[0] === 'if' || c[0] === 'while') && c[2] != null) c[2] = cleanSpec(c[2]);
        if (c[0] === 'if' && c[3] != null) c[3] = Array.isArray(c[3]) ? cleanSpec(c[3]) : null;
        return c;
      }
      var o = {}; for (var k in n) o[k] = n[k];
      if (o.body != null) o.body = cleanSpec(o.body);
      if (o.els != null) o.els = Array.isArray(o.els) ? cleanSpec(o.els) : null;
      return o;
    });
  }
  function listOf(l) {
    if (!Array.isArray(l) || !l.length) return [];
    if (l[0] && l[0].id) return l;
    try { return fromSpec(cleanSpec(l)); } catch (e) { return []; }
  }
  function normProject(st, p) {
    var out = {};
    if (Array.isArray(p)) out.r0 = listOf(p);
    else if (p && typeof p === 'object') for (var k in p) out[k] = listOf(p[k]);
    tabsFor(st).forEach(function (t) { if (!out[t.key]) out[t.key] = []; });
    return out;
  }
  function projectSpec(proj) { var o = {}; for (var k in proj) o[k] = toSpec(proj[k]); return o; }
  function projectBlocks(st, proj) {
    var c = 0;
    tabsFor(st).forEach(function (t) { c += countBlocks(proj[t.key]); });
    return c;
  }

  function hval(ch) {
    if (ch === '.' || ch === ' ' || ch == null) return -1;
    var c = ch.charCodeAt(0);
    if (c >= 48 && c <= 57) return c - 48;
    if (c >= 97 && c <= 122) return c - 97 + 10;
    return -1;
  }
  function K(x, y, z) { return x + ',' + y + ',' + z; }
  function variant(st, vi) {
    if (vi != null && st.layouts && st.layouts[vi]) {
      // 対戦：ラウンドごとにちがう配置（宝の場所など）
      var o0 = {}; for (var k0 in st) o0[k0] = st[k0];
      var t0 = st.layouts[vi]; for (var k1 in t0) o0[k1] = t0[k1];
      return o0;
    }
    if (vi == null || !st.tests || !st.tests[vi]) return st;
    var o = {}; for (var k in st) o[k] = st[k];
    var t = st.tests[vi]; for (var k2 in t) o[k2] = t[k2];
    return o;
  }

  var ENEMY = {
    normal: { hp: 6 }, swarm: { hp: 2 }, armor: { hp: 6, armor: 3, heavy: true }, shield: { hp: 6, shield: true },
    heat: { hp: 6, heat: true }, fly: { hp: 4, fly: true }, mult: { hp: 6, mult: 3 }, split: { hp: 8, split: true },
    healer: { hp: 5, heal: 2 }, chaser: { hp: 6, chase: true }, sapper: { hp: 6, dig: true }
  };

  // ステージから最初の世界を作る
  function load(st0, vi) {
    var st = variant(st0, vi);
    var D = st.h.length, W = st.h[0].length;
    var w = { W: W, D: D, blocks: {}, heights: [], cargos: [], switches: [], targets: [], goals: [], rocks: [], enemies: [], marks: {}, magma: {}, ghosts: [], signals: {}, inv: st.inventory || 0, turn: 0 };
    for (var z = 0; z < D; z++) {
      w.heights.push([]);
      for (var x = 0; x < W; x++) {
        var h = hval(st.h[z][x]);
        w.heights[z].push(h);
        var mat = st.m ? st.m[z][x] : 'g';
        for (var y = 0; y < h; y++) {
          var t = mat === 's' ? 'stone' : mat === 'a' ? 'sand' : mat === 'n' ? 'snow' : (y === h - 1 ? 'grass' : 'dirt');
          w.blocks[K(x, y, z)] = t;
        }
      }
    }
    (st.extra || []).forEach(function (e) { if (e[3] === 'air') delete w.blocks[K(e[0], e[1], e[2])]; else w.blocks[K(e[0], e[1], e[2])] = e[3]; });
    // 浮いているブロックのあるマス（自分で作るステージ）：上に置く物やロボットは、いちばん上のブロックの上に乗せる
    if (st.floatTop) (st.extra || []).forEach(function (e) { if (e[3] !== 'air' && e[1] + 1 > w.heights[e[2]][e[0]]) w.heights[e[2]][e[0]] = e[1] + 1; });
    function top(x, z) { var h = w.heights[z][x]; return h < 0 ? 0 : h; }
    w.top = top;
    (st.cargos || []).forEach(function (c, i) { w.cargos.push({ id: i, x: c[0], y: c[3] != null ? c[3] : top(c[0], c[1]), z: c[1], num: c[2] }); });
    (st.targets || []).forEach(function (c) { w.targets.push({ x: c[0], y: top(c[0], c[1]), z: c[1] }); });
    (st.switches || []).forEach(function (c) { w.switches.push({ x: c[0], y: top(c[0], c[1]), z: c[1], on: false }); });
    var gl = st.goals || (st.goal ? [st.goal] : []);
    gl.forEach(function (g) { w.goals.push({ x: g[0], y: g[2] != null ? g[2] : top(g[0], g[1]), z: g[1], rid: g[3] != null ? g[3] : null }); });
    w.goal = w.goals[0] || null;
    (st.rocks || []).forEach(function (c, i) { w.rocks.push({ id: i, x: c[0], y: top(c[0], c[1]), z: c[1], hp: c[2], max: c[2], exact: !!c[3], hidden: !!c[4], left: c[4] || 0, alive: true }); });
    (st.marks || []).forEach(function (c) { w.marks[c[0] + ',' + c[1]] = c[2]; });
    (st.build || []).forEach(function (c) { w.ghosts.push({ x: c[0], y: c[1], z: c[2] }); });
    if (st.magma || st.jarAt) {
      // マグマ：source ごとに広がれるマス数（left）がある。0番はステージのマグマだまり、ほかは運ぶロボが下ろしたつぼ
      var mg = st.magma || {};
      w.magmaCfg = { max: mg.max || 12, dmg: mg.dmg || 10, jar: mg.jar || 5, cost: mg.cost || 0 };
      w.mpool = {}; w.mborn = {}; // mborn：マグマだまりから流れ出たマグマが出たターン（3ターンで固まる）
      (mg.pool || []).forEach(function (c) { delete w.blocks[K(c[0], c[1], c[2])]; w.magma[K(c[0], c[1], c[2])] = 1; w.mpool[K(c[0], c[1], c[2])] = 1; });
      w.magmaCount = (mg.pool || []).length;
      w.msrc = [{ left: w.magmaCount ? (mg.max || 12) - w.magmaCount : 0, pool: true }];
      w.jarStock = st.jars || 0; w.jarUsed = 0; w.jarGot = 0;
      if (st.jarAt) w.jarAt = { x: st.jarAt[0], z: st.jarAt[1] };
    }
    if (st.base) w.base = st.base;
    (st.doors || []).forEach(function (d, i) {
      w.doors = w.doors || [];
      var y = top(d.at[0], d.at[1]);
      w.doors.push({ id: i, x: d.at[0], z: d.at[1], y: y, secret: d.secret, tries: d.tries, left: d.tries, open: false, last: null });
      w.blocks[K(d.at[0], y, d.at[1])] = 'door'; w.blocks[K(d.at[0], y + 1, d.at[1])] = 'door';
    });
    (st.panels || []).forEach(function (pn, i) {
      w.panels = w.panels || [];
      var y = top(pn.at[0], pn.at[1]);
      w.panels.push({ id: i, x: pn.at[0], z: pn.at[1], y: y, want: pn.want, got: null });
      w.blocks[K(pn.at[0], y, pn.at[1])] = 'panel';
    });
    w.answer = 0;
    (st.lasers || []).forEach(function (g) { w.lasers = w.lasers || []; w.lasers.push({ x: g[0], z: g[1], y: top(g[0], g[1]), p: g[2], open: g[3] }); });
    (st.gates || []).forEach(function (g) { w.gates = w.gates || []; w.gates.push({ x: g[0], z: g[1], y: top(g[0], g[1]), p: g[2], open: g[3] }); });
    if (st.defend) w.defend = { x: st.defend[0], z: st.defend[1], turns: st.defend[2] };
    if (st.vs && st.treasures) {
      // うまった宝：上に砂の山がある。ほってから入ると取れる
      w.coins = st.treasures.map(function (c, i) { var y = top(c[0], c[1]); w.blocks[K(c[0], y, c[1])] = 'sand'; return { id: i, x: c[0], z: c[1], y: y, val: c[2] || 3, got: false, buried: true }; });
    } else if (st.vs && st.coins) w.coins = st.coins.map(function (c, i) { return { id: i, x: c[0], z: c[1], y: top(c[0], c[1]), val: c[2] || 1, got: false }; });
    if (st.arena) {
      w.arena = true;
      w.coins = (st.coins || []).map(function (c, i) { return { id: i, x: c[0], z: c[1], y: top(c[0], c[1]), val: c[2] || 3, got: false }; });
      w.depots = (st.depots || []).map(function (c, i) { return { id: i, x: c[0], z: c[1], y: top(c[0], c[1]) }; });
      w.turrets = [];
      w.bcost = st.blockCost || 0;
      w.tcfg = { cost: (st.turret && st.turret.cost) || TURRET.cost, dmg: (st.turret && st.turret.dmg) || TURRET.dmg, range: (st.turret && st.turret.range) || TURRET.range, max: (st.turret && st.turret.max) || 99, pdmg: (st.turret && st.turret.pdmg) || TURRET.pdmg };
      w.spawns = (st.spawns || []).map(function (sp) { return { turn: sp[0], x: sp[1], z: sp[2], t: sp[3] || 'normal', hp: sp[4] || 0, done: false }; });
      w.gatesE = (st.spawns || []).concat.apply((st.spawns || []).slice(0, 0), (st.waves || []).map(function (wv) { return wv.spawns; })).concat(st.spawns || []).reduce(function (a, sp) { var k = sp[1] + ',' + sp[2]; if (a.indexOf(k) < 0) a.push(k); return a; }, []).map(function (k) { var q = k.split(',').map(Number); return { x: q[0], z: q[1], y: top(q[0], q[1]) }; });
    }
    (st.enemies || []).forEach(function (e, i) {
      var def = ENEMY[e.t] || ENEMY.normal;
      var en = { id: i, t: e.t, x: e.at[0], z: e.at[1], y: e.y != null ? e.y : top(e.at[0], e.at[1]), d: e.d || 0, hp: e.hp || def.hp, armor: e.armor != null ? e.armor : (def.armor || 0), shield: !!def.shield, heat: !!def.heat, fly: !!def.fly, mult: e.mult || def.mult || 0, split: !!def.split, heal: def.heal || 0, chase: !!def.chase, heavy: !!def.heavy, dig: !!def.dig, path: e.path || null, pi: 0, pd: 1, alive: true, stuck: false, wait: e.wait || 0 };
      en.max = en.hp;
      w.enemies.push(en);
    });
    w.robots = robotsOf(st).map(function (r, i) {
      return { id: i, t: r.t, x: r.x, y: top(r.x, r.z), z: r.z, d: r.d, carry: null, alive: true, team: r.team || 0, helper: r.helper, stun: 0 };
    });
    w.robot = w.robots[0];
    // 2人の対戦：チームごとのとくてん・ブロック、的（雪だるま・棒）、うまった宝
    if (st.vs) {
      w.vs = st.vs; w.score = [0, 0]; w.invT = [st.inventory || 0, st.inventory || 0]; w.winner = null; w.goalT = null;
      (st.vsTargets || []).forEach(function (t) {
        w.rocks.push({ id: w.rocks.length, x: t[0], z: t[1], y: top(t[0], t[1]), hp: t[2], max: t[2], exact: false, alive: true, owner: t[3], target: st.vs === 'pole' ? 'pole' : 'snowman' });
      });
    }
    if (root.SIMX && root.SIMX.load) root.SIMX.load(w, st);
    return w;
  }

  var MAGMA_COOL = 3;
  function breakable(t) { if (t === 'door' || t === 'panel') return false; return t === 'grass' || t === 'dirt' || t === 'placed' || t === 'wood' || t === 'sand' || t === 'snow' || t === 'cooled'; }

  /* ---------- 実行 ---------- */
  function run(st0, project, vi, prior) {
    var st = variant(st0, vi);
    var proj = normProject(st, project);
    // ラウンド（作戦→実行のくり返し）：prior は、もうのりきったラウンドのプログラム
    var rounds = (prior || []).map(function (p) { return normProject(st, p); }).concat([proj]);
    var nR = st.rounds || (st.waves ? st.waves.length : 1), R = 0;
    var w = load(st0, vi);
    var records = [], ops = 0, result = null, warnings = [];
    var STOP = {}, SKIP = {};
    var cur = null; // 今のターンの記録

    function inMap(x, z) { return x >= 0 && z >= 0 && x < w.W && z < w.D; }
    function cargoAt(x, y, z) {
      for (var i = 0; i < w.cargos.length; i++) { var c = w.cargos[i]; if (!c.held && c.x === x && c.y === y && c.z === z) return c; }
      return null;
    }
    function rockAt(x, y, z) {
      for (var i = 0; i < w.rocks.length; i++) { var c = w.rocks[i]; if (c.alive && c.x === x && c.y === y && c.z === z) return c; }
      return null;
    }
    function enemyAt(x, y, z) {
      for (var i = 0; i < w.enemies.length; i++) { var e = w.enemies[i]; if (e.alive && e.x === x && e.z === z && e.y === y) return e; }
      return null;
    }
    function robotAt(x, y, z, except) {
      for (var i = 0; i < w.robots.length; i++) { var r = w.robots[i]; if (r !== except && r.alive && r.x === x && r.y === y && r.z === z) return r; }
      return null;
    }
    function block(x, y, z) { return w.blocks[K(x, y, z)]; }
    // とびら：ターンの数を「かず」で割った余りが open のときだけ開く
    function gateClosed(x, y, z) {
      if (!w.gates) return false;
      for (var i = 0; i < w.gates.length; i++) {
        var g = w.gates[i];
        if (g.x === x && g.z === z && (y === g.y || y === g.y + 1)) return (w.turn % g.p) !== g.open && !robotAt(x, g.y, z);
      }
      return false;
    }
    function turretAt(x, y, z) {
      if (!w.turrets) return null;
      for (var i = 0; i < w.turrets.length; i++) { var t = w.turrets[i]; if (t.alive !== false && t.x === x && t.z === z && (y === t.y || y === t.y + 1)) return t; }
      return null;
    }
    function depotAt(x, y, z) {
      if (!w.depots) return null;
      for (var i = 0; i < w.depots.length; i++) { var d = w.depots[i]; if (d.x === x && d.z === z && (y === d.y || y === d.y + 1)) return d; }
      return null;
    }
    function solid(x, y, z) { return !!block(x, y, z) || !!cargoAt(x, y, z) || !!rockAt(x, y, z) || gateClosed(x, y, z) || !!turretAt(x, y, z) || !!depotAt(x, y, z); }
    function landY(x, y, z) {
      while (true) {
        if (y - 1 < 0) return null;
        if (solid(x, y - 1, z)) return y;
        y--;
      }
    }
    function pos(r) { return { x: r.x, y: r.y, z: r.z, d: r.d }; }
    function front(r) { return { x: r.x + DX[r.d], z: r.z + DZ[r.d] }; }
    function doorFront(r) {
      var f = front(r);
      for (var i = 0; i < (w.doors || []).length; i++) { var d = w.doors[i]; if (!d.open && d.x === f.x && d.z === f.z) return d; }
      return null;
    }
    // パネルは前か、左どなりにあるもの
    function panelFront(r) {
      var f = front(r), dl = (r.d + 3) % 4, lx = r.x + DX[dl], lz = r.z + DZ[dl];
      for (var i = 0; i < (w.panels || []).length; i++) { var p = w.panels[i]; if (p.x === f.x && p.z === f.z) return p; }
      for (var j = 0; j < (w.panels || []).length; j++) { var q = w.panels[j]; if (q.x === lx && q.z === lz) return q; }
      return null;
    }
    // 4次元：同じ大きさの世界が x 方向に layerW ずつ並んでいる
    function wdTarget(r, dir) {
      if (!st.layerW) return null;
      var nx = r.x + dir * st.layerW;
      if (!inMap(nx, r.z) || solid(nx, r.y, r.z) || robotAt(nx, r.y, r.z)) return null;
      var ly = landY(nx, r.y, r.z);
      if (ly === null || ly !== r.y) return null;
      return nx;
    }
    var H = { cargoAt: cargoAt, solid: solid, front: front, inMap: inMap, landY: landY, K: K, REASONS: REASONS, robotAt: robotAt, enemyAt: enemyAt, block: block };

    /* ---- センサー ---- */
    function target(r) {
      for (var k = 1; k <= RANGE; k++) {
        var x = r.x + DX[r.d] * k, z = r.z + DZ[r.d] * k;
        if (!inMap(x, z)) return null;
        var e = enemyAt(x, r.y, z); if (e) return { kind: 'enemy', o: e, dist: k };
        var rk = rockAt(x, r.y, z); if (rk) return { kind: 'rock', o: rk, dist: k };
        if (w.vs) {
          // 対戦：ロボットは雪玉を止める（雪合戦・レースでは当たるとしびれる）
          var rb = robotAt(x, r.y, z, r); if (rb) return { kind: 'robot', o: rb, dist: k };
          var bt = block(x, r.y, z); if (bt) return st.breakWalls && breakable(bt) ? { kind: 'wall', o: { id: K(x, r.y, z), x: x, y: r.y, z: z, t: bt }, dist: k } : null;
        }
        if (block(x, r.y, z) || cargoAt(x, r.y, z)) return null;
      }
      return null;
    }
    function senseVal(ctx, v, arg) {
      var r = ctx.r, f = front(r), tg;
      switch (v) {
        case 'energy': return ctx.energy || 0;
        case 'hp': tg = ctx.tgt !== undefined ? ctx.tgt : target(r); return tg ? tg.o.hp : 0;
        case 'armor': tg = ctx.tgt !== undefined ? ctx.tgt : target(r); return tg && tg.kind === 'enemy' ? tg.o.armor : 0;
        case 'x': return r.x; case 'y': return r.y; case 'z': return r.z;
        case 'turn': return w.turn;
        case 'box': { var c = cargoAt(f.x, r.y, f.z); return c && c.num != null ? c.num : 0; }
        case 'boxR': { var d2 = (r.d + 1) % 4, c2 = cargoAt(f.x + DX[d2], r.y, f.z + DZ[d2]); return c2 && c2.num != null ? c2.num : 0; }
        case 'dist': tg = target(r); return tg ? tg.dist : 0;
        case 'boxL': case 'boxLL': case 'boxLLL': case 'boxNext': {
          var dl = (r.d + 3) % 4, k = v === 'boxL' ? 1 : v === 'boxLL' ? 2 : v === 'boxLLL' ? 3 : 1;
          var bx = r.x + DX[dl] * k + (v === 'boxNext' ? DX[r.d] : 0), bz = r.z + DZ[dl] * k + (v === 'boxNext' ? DZ[r.d] : 0);
          var cc = cargoAt(bx, r.y, bz); return cc && cc.num != null ? cc.num : 0;
        }
        case 'ans': return w.answer || 0;
        case 'tries': { var dd = doorFront(r); return dd ? dd.left : 0; }
        case 'w': return st.layerW ? Math.floor(r.x / st.layerW) : 0;
        case 'lx': return st.layerW ? r.x % st.layerW : r.x;
      }
      if (w.senseVal) return w.senseVal(ctx, v, arg, H);
      return 0;
    }
    function senseBool(ctx, v, arg) {
      var r = ctx.r, f = front(r), tg;
      switch (v) {
        case 'wallF': return !inMap(f.x, f.z) || solid(f.x, r.y, f.z);
        case 'holeF': { if (!inMap(f.x, f.z)) return true; if (solid(f.x, r.y, f.z)) return false; var ly = landY(f.x, r.y, f.z); return ly === null || ly < r.y; }
        case 'pathF': if (!inMap(f.x, f.z) || solid(f.x, r.y, f.z)) return false; return landY(f.x, r.y, f.z) === r.y;
        case 'enemyF': tg = target(r); return !!(tg && tg.kind === 'enemy');
        case 'rivalF': tg = target(r); return !!(tg && tg.kind === 'robot' && tg.o.team !== r.team); // 前（5マス先まで）に相手のロボット
        case 'treasureF': var tf = front(r); return (w.coins || []).some(function (k) { return !k.got && k.buried && k.x === tf.x && k.z === tf.z; });
        case 'rockF': return !!rockAt(f.x, r.y, f.z);
        case 'targetF': return !!target(r);
        case 'cargoF': return !!cargoAt(f.x, r.y, f.z);
        case 'carry': return r.carry !== null;
        case 'safeF': return !w.enemies.some(function (e) { return e.alive && Math.abs(e.x - f.x) + Math.abs(e.z - f.z) <= 1; });
        case 'atGoal': return w.goals.some(function (g) { return g.x === r.x && g.y === r.y && g.z === r.z; });
        case 'mark': return w.marks[r.x + ',' + r.z] === arg;
        case 'etype': tg = ctx.tgt !== undefined ? ctx.tgt : target(r); return !!(tg && tg.kind === 'enemy' && tg.o.t === arg);
        case 'facing': tg = ctx.tgt !== undefined ? ctx.tgt : target(r); return !!(tg && tg.kind === 'enemy' && (tg.o.d + 2) % 4 === r.d);
        case 'enemyLeft': return w.enemies.some(function (e) { return e.alive; });
        case 'big': return w.answer === 1;
        case 'small': return w.answer === -1;
        case 'opened': { var d0 = doorFront(r); return !d0 && w.answer === 0 && w.said; }
        case 'boxLF': { var dl2 = (r.d + 3) % 4; return !!cargoAt(r.x + DX[dl2], r.y, r.z + DZ[dl2]); }
        case 'pathW': return wdTarget(r, 1) != null;
      }
      if (w.senseBool) return w.senseBool(ctx, v, arg, H);
      return false;
    }

    /* ---- 式と条件 ---- */
    function warnOnce(node, code) {
      warnings.push({ code: code, reason: REASONS[code], nodeId: node.id, turn: w.turn });
      if (st.strictWarn) { result = { status: 'fail', code: code, reason: REASONS[code], nodeId: node.id }; throw STOP; } // 黄色の注意で失敗（自分で作るステージ）
    }
    function num(ctx, e, node) {
      if (!e) return 0;
      switch (e.k) {
        case 'num': return e.v | 0;
        case 'var': return (ctx.vars[e.v] || 0);
        case 'param': { var fr = ctx.frames[ctx.frames.length - 1]; return fr && fr[e.v] != null ? fr[e.v] : 0; }
        case 'sense': return senseVal(ctx, e.v, e.arg);
        case 'op': {
          var a = num(ctx, e.a, node), b = num(ctx, e.b, node);
          if (e.o === '+') return a + b;
          if (e.o === '-') return a - b;
          if (e.o === '×') return a * b;
          if (e.o === '÷' || e.o === '%') {
            if (b === 0) { warnOnce(node, 'divZero'); return 0; }
            var q = Math.floor(a / b);
            return e.o === '÷' ? q : a - q * b;
          }
          return 0;
        }
        case 'call': return syncCall(ctx, e.f, (e.args || []).map(function (x) { return num(ctx, x, node); }), node);
      }
      return 0;
    }
    function cond(ctx, c, node) {
      if (!c) return false;
      if (c.k === 'sense') return senseBool(ctx, c.v, c.arg);
      if (c.k === 'not') return !cond(ctx, c.a, node);
      if (c.k === 'cmp') {
        var a = num(ctx, c.a, node), b = num(ctx, c.b, node);
        switch (c.o) { case '=': return a === b; case '<': return a < b; case '>': return a > b; case '≠': return a !== b; case '≦': return a <= b; case '≧': return a >= b; }
      }
      return false;
    }
    // 「もし」「〜の間」「〜まで待つ」の条件を調べた結果を覚えておく（画面で ✓ ✗ を光らせるため）
    var EVM = {};
    function test(ctx, n) { var v = cond(ctx, n.c, n); EVM[n.id] = v ? 1 : 0; return v; }
    function tick(node) {
      ops++;
      if (ops > MAX_OPS) { result = { status: 'limit', code: 'limit', reason: REASONS.limit, nodeId: node.id }; throw STOP; }
    }

    /* ---- 命令の進め方（ジェネレーター。動く命令のたびに止まる） ---- */
    function* gList(ctx, list) { for (var i = 0; i < list.length; i++) yield* gNode(ctx, list[i]); }
    function* gNode(ctx, n) {
      tick(n);
      var k, i;
      switch (n.op) {
        case 'fwd': k = num(ctx, n.n, n); for (i = 0; i < k; i++) yield n; break;
        case 'wait': k = num(ctx, n.n, n); for (i = 0; i < k; i++) yield n; break;
        case 'rep': {
          k = num(ctx, n.n, n);
          var pv = ctx.it[n.id];
          // 「答えを返す」でぬけても「何回目」の表示が残らないように、finally でもどす
          try { for (i = 0; i < k; i++) { tick(n); ctx.it[n.id] = [i + 1, k]; yield* gList(ctx, n.body); } }
          finally { if (pv) ctx.it[n.id] = pv; else delete ctx.it[n.id]; }
          break;
        }
        case 'if': if (test(ctx, n)) yield* gList(ctx, n.body); else if (n.els) yield* gList(ctx, n.els); break;
        case 'while': {
          var pw = ctx.it[n.id], c = 0;
          try { while (test(ctx, n)) { tick(n); ctx.it[n.id] = [++c, 0]; yield* gList(ctx, n.body); } }
          finally { if (pw) ctx.it[n.id] = pw; else delete ctx.it[n.id]; }
          break;
        }
        case 'until': while (!test(ctx, n)) { tick(n); yield n; } break;
        case 'set': ctx.vars[n.v] = num(ctx, n.e, n); break;
        case 'add': ctx.vars[n.v] = (ctx.vars[n.v] || 0) + num(ctx, n.e, n); break;
        case 'sub': ctx.vars[n.v] = (ctx.vars[n.v] || 0) - num(ctx, n.e, n); break;
        case 'energy': {
          var v = num(ctx, n.e, n);
          if (st.emax && (v > st.emax || v < 0)) { warnOnce(n, 'tooMuch'); v = Math.max(0, Math.min(st.emax, v)); }
          ctx.energy = n.o === '+' ? (ctx.energy || 0) + v : n.o === '-' ? (ctx.energy || 0) - v : v; break;
        }
        case 'call': yield* gCall(ctx, n.f, (n.args || []).map(function (x) { return num(ctx, x, n); }), n); break;
        case 'ret': throw { ret: num(ctx, n.e, n) };
        case 'signal': w.signals[n.s] = 1; if (cur) cur.ev.push({ type: 'signal', s: n.s, rid: ctx.r.id }); break;
        case 'waitSig': while (!w.signals[n.s]) { tick(n); yield n; } break;
        default: if (ACTIONS[n.op]) yield n;
      }
    }
    function* gCall(ctx, f, args, node) {
      var body = proj[f];
      if (!body) return 0;
      if (ctx.frames.length >= MAX_DEPTH) { result = { status: 'fail', code: 'deep', reason: REASONS.deep, nodeId: node.id, tab: ctx.tab }; throw STOP; }
      var def = (st.funcs || []).filter(function (x) { return x.name === f; })[0];
      var fr = {}; ((def && def.params) || []).forEach(function (p, i) { fr[p] = args[i] != null ? args[i] : 0; });
      ctx.frames.push(fr);
      try { yield* gList(ctx, body); }
      catch (e) { if (e && e.ret !== undefined) { ctx.frames.pop(); return e.ret; } throw e; }
      ctx.frames.pop();
      return 0;
    }
    // 式の中で呼んだ関数（答えを返す関数）は、ターンを使えない。動くブロックに来たら、そこで止めて知らせる
    //   （前は 0 を返して続けていたので、なぜうまくいかないか分からなかった）
    function syncCall(ctx, f, args, node) {
      var it = gCall(ctx, f, args, node), r = it.next();
      if (!r.done) {
        var mv = r.value || node;
        result = { status: 'fail', code: 'exprMove', reason: REASONS.exprMove, nodeId: mv.id, tab: f, rid: ctx.r && ctx.r.id };
        throw STOP;
      }
      return r.value || 0;
    }
    function runWeapon(ctx, tgt) {
      if (w.vs || st.power) return { E: st.power || 1, moved: false }; // 対戦・れんしゅうは ⚡ビームのプログラムなし（いつも同じ強さ）
      var sv = { e: ctx.energy, t: ctx.tgt };
      ctx.energy = 0; ctx.tgt = tgt;
      var it = gList(ctx, proj.weapon || []), r = it.next();
      var E2 = ctx.energy || 0;
      ctx.energy = sv.e; ctx.tgt = sv.t;
      return { E: E2, moved: !r.done };
    }

    // 対戦の当たり：ロボット（しびれる）・かべ（こわれる）・相手の的（雪だるま・棒）
    function vsHit(r, tg, ev) {
      var o = tg.o, me = r.team;
      if (tg.kind === 'robot') {
        // しびれているあいだと、なおってから2ターンは、もうしびれない（ずっと止めておけないように）
        if (st.hitRobots && o.team !== me && !(o.safeUntil > w.turn)) { var sn = st.stun || 3; o.stun = sn; o.safeUntil = w.turn + sn + 3; ev.stun = o.id; w.score[me] += st.hitScore || 0; ev.team = me; ev.score = w.score.slice(); }
        else if (st.hitRobots && o.team !== me) ev.guard = 1;
        else ev.blocked = 1;
        return;
      }
      if (tg.kind === 'wall') { delete w.blocks[o.id]; ev.wall = 1; ev.x = o.x; ev.y = o.y; ev.z = o.z; ev.block = o.t; return; }
      if (tg.kind === 'rock' && o.owner != null) {
        if (o.owner === me) { ev.blocked = 1; return; }
        o.hp -= 1; ev.dmg = 1; ev.hp = o.hp;
        if (o.hp <= 0) { o.hp = 0; o.alive = false; ev.killed = 1; w.score[me] += st.vs === 'pole' ? 10 : 3; }
        else if (st.vs === 'pole') w.score[me] += 1;
        ev.team = me; ev.score = w.score.slice();
        return;
      }
      if (tg.kind === 'rock') { o.hp -= 1; ev.dmg = 1; ev.hp = o.hp; if (o.hp <= 0) { o.hp = 0; o.alive = false; ev.killed = 1; } return; }
      ev.blocked = 1;
    }
    /* ---- 1つの動作 ---- */
    function fail(act, code) {
      if (MINOR[code] && !st.strictWarn) { // strictWarn（自分で作るステージ）：黄色の注意も失敗にする
        act.warn = code; act.reason = REASONS[code];
        warnings.push({ code: code, reason: REASONS[code], nodeId: act.nodeId, tab: act.tab, rid: act.rid, turn: w.turn });
        throw SKIP;
      }
      act.fail = code; act.reason = REASONS[code];
      if (w.vs && act.rid != null && w.robots[act.rid]) { act.retire = 1; throw RETIRE; } // 対戦：そのロボットだけリタイア
      if (w.arena && code === 'magma' && act.rid != null && w.robots[act.rid]) { act.broken = 1; w.robots[act.rid].broken = true; w.robots[act.rid].carry = null; throw RETIRE; } // じっせん：マグマに入ったロボットはこわれる（そのステージだけ）
      result = { status: 'fail', code: code, reason: REASONS[code], nodeId: act.nodeId, tab: act.tab, rid: act.rid };
      throw STOP;
    }
    var RETIRE = { retire: true };
    H.fail = fail;
    function stepInto(act, r, f) {
      r.x = f.x; r.z = f.z;
      var ly = landY(r.x, r.y, r.z);
      if (ly === null) { act.kind = 'fallVoid'; act.mid = pos(r); fail(act, 'void'); }
      act.fall = r.y - ly;
      r.y = ly;
      if (enemyAt(r.x, r.y, r.z)) fail(act, 'enemyHit');
      if (w.magma[K(r.x, r.y, r.z)]) fail(act, 'magma');
    }
    var DO = {
      fwd: function (act, r, n, ctx) {
        act.kind = 'move';
        if (ctx && ctx.blockMove) { ctx.blockMove = false; fail(act, 'bumpRobot'); }
        var f = front(r);
        if (!inMap(f.x, f.z)) fail(act, 'out');
        if (enemyAt(f.x, r.y, f.z)) fail(act, 'enemyHit');
        if (solid(f.x, r.y, f.z)) { var rk = rockAt(f.x, r.y, f.z); fail(act, cargoAt(f.x, r.y, f.z) ? 'bumpCargo' : rk ? (rk.exact ? 'bumpCrystal' : 'bumpRock') : !solid(f.x, r.y + 1, f.z) && !robotAt(f.x, r.y + 1, f.z) ? 'bumpStep' : 'bump'); } // 1段だけ高いときは「ジャンプなら上れる」と言う
        if (robotAt(f.x, r.y, f.z, r)) fail(act, 'bumpRobot');
        stepInto(act, r, f);
      },
      jump: function (act, r, n, ctx) {
        act.kind = 'jump';
        if (ctx && ctx.blockMove) { ctx.blockMove = false; fail(act, 'bumpRobot'); }
        var f = front(r);
        if (!inMap(f.x, f.z)) fail(act, 'out');
        if (!solid(f.x, r.y, f.z) && !robotAt(f.x, r.y, f.z, r)) { if (enemyAt(f.x, r.y, f.z)) fail(act, 'enemyHit'); stepInto(act, r, f); return; }
        if (cargoAt(f.x, r.y, f.z)) fail(act, 'noClimbCargo');
        if (solid(f.x, r.y + 1, f.z) || robotAt(f.x, r.y + 1, f.z, r) || robotAt(f.x, r.y, f.z, r)) fail(act, 'tooHigh');
        if (solid(r.x, r.y + 1, r.z)) fail(act, 'head');
        if (enemyAt(f.x, r.y + 1, f.z)) fail(act, 'enemyHit');
        r.x = f.x; r.z = f.z; r.y = r.y + 1;
        act.up = 1;
      },
      right: function (act, r) { act.kind = 'turn'; r.d = (r.d + 1) % 4; },
      left: function (act, r) { act.kind = 'turn'; r.d = (r.d + 3) % 4; },
      wait: function (act) { act.kind = 'wait'; },
      pick: function (act, r) {
        act.kind = 'pick';
        var f = front(r);
        if (r.carry !== null) fail(act, 'already');
        if (w.magmaCfg && inMap(f.x, f.z)) {
          // マグマをつぼにくむ（マグマだまりから）／とっておいたつぼを持つ（つぼ置き場から）
          var py = [r.y, r.y - 1].filter(function (y) { return w.mpool[K(f.x, y, f.z)]; })[0];
          if (py != null) {
            if (w.arena && w.magmaCfg.cost) { if (w.points < w.magmaCfg.cost) fail(act, 'noPoints'); w.points -= w.magmaCfg.cost; w.spent += w.magmaCfg.cost; }
            r.carry = 'M'; w.jarGot++;
            act.events.push({ type: 'pickJar', from: { x: f.x, y: py, z: f.z }, cost: w.arena ? w.magmaCfg.cost : 0, pts: w.points });
            return;
          }
          if (w.jarAt && f.x === w.jarAt.x && f.z === w.jarAt.z) {
            if (w.jarStock <= 0) fail(act, 'noJar');
            w.jarStock--; r.carry = 'M';
            act.events.push({ type: 'pickJar', from: { x: f.x, y: r.y, z: f.z }, stock: w.jarStock });
            return;
          }
        }
        var dp = w.arena && inMap(f.x, f.z) ? depotAt(f.x, r.y, f.z) : null;
        if (dp) {
          // タレット置き場：ポイントを払ってタレットを受け取る
          var placed = w.turrets.length + w.robots.filter(function (q) { return q.carry === 'T'; }).length;
          if (placed >= w.tcfg.max) fail(act, 'noTurret');
          if (w.points < w.tcfg.cost) fail(act, 'noPoints');
          w.points -= w.tcfg.cost; w.spent += w.tcfg.cost; r.carry = 'T';
          act.events.push({ type: 'pickTurret', from: { x: dp.x, y: dp.y, z: dp.z }, cost: w.tcfg.cost, pts: w.points });
          return;
        }
        var c = inMap(f.x, f.z) ? cargoAt(f.x, r.y, f.z) : null;
        if (!c) fail(act, 'noCargo');
        c.held = true; r.carry = c.id;
        act.events.push({ type: 'pick', id: c.id, from: { x: c.x, y: c.y, z: c.z } });
      },
      drop: function (act, r) {
        act.kind = 'drop';
        var f = front(r);
        if (r.carry === null) fail(act, 'nothing');
        if (!inMap(f.x, f.z) || solid(f.x, r.y, f.z) || robotAt(f.x, r.y, f.z, r) || enemyAt(f.x, r.y, f.z)) fail(act, 'blocked');
        if (r.carry === 'M' && w.jarAt && f.x === w.jarAt.x && f.z === w.jarAt.z) {
          // つぼ置き場にもどす（ストーリーでは次のステージへ持っていける）
          r.carry = null; w.jarStock++;
          act.events.push({ type: 'storeJar', to: { x: f.x, y: r.y, z: f.z }, stock: w.jarStock });
          return;
        }
        if (r.carry === 'M') {
          // マグマを流す：下ろしたところから、決まったマス数まで広がる
          var my = landY(f.x, r.y, f.z);
          if (my === null) my = 0;
          r.carry = null; w.jarUsed++;
          var sid = w.msrc.length; w.msrc.push({ left: w.magmaCfg.jar - 1, grew: true, pool: true });
          w.mpool[K(f.x, my, f.z)] = 1; // 下ろしたところはマグマだまりになる（またくめる）
          delete w.mborn[K(f.x, my, f.z)]; // 流れているマグマの上に下ろしても、固まらないだまりにする
          act.events.push({ type: 'dropJar', to: { x: f.x, y: my, z: f.z } });
          magmaAt(f.x, my, f.z, sid + 1, cur.ev);
          return;
        }
        if (r.carry === 'T') {
          var ty = landY(f.x, r.y, f.z);
          if (ty === null || w.magma[K(f.x, ty, f.z)]) { r.carry = null; act.events.push({ type: 'turretVoid', to: { x: f.x, y: r.y, z: f.z } }); fail(act, 'cargoVoid'); }
          var tu = { id: w.turrets.length, x: f.x, y: ty, z: f.z, d: r.d, t: 'turret', carry: null, alive: true, born: w.turn };
          // 🗼タレットのプログラムがあれば、置いたタレットはそれぞれそのプログラムで動く（向きは運ぶロボと同じ）
          turretCtx(tu);
          w.turrets.push(tu); r.carry = null;
          act.events.push({ type: 'dropTurret', id: tu.id, to: { x: tu.x, y: tu.y, z: tu.z }, d: tu.d, prog: !!tu.ctx, fall: r.y - ty });
          return;
        }
        var c = w.cargos[r.carry];
        var ly = landY(f.x, r.y, f.z);
        if (ly === null || w.magma[K(f.x, ly, f.z)]) { act.events.push({ type: 'dropVoid', id: c.id, to: { x: f.x, y: r.y, z: f.z } }); fail(act, 'cargoVoid'); }
        c.held = false; c.x = f.x; c.y = ly; c.z = f.z; r.carry = null;
        act.events.push({ type: 'drop', id: c.id, to: { x: c.x, y: c.y, z: c.z }, fall: r.y - ly });
      },
      place: function (act, r, n) {
        act.kind = 'place';
        var f = front(r), y = n.where === 'below' ? r.y - 1 : n.where === 'above' ? r.y + 1 : r.y;
        if (w.vs) w.inv = w.invT[r.team];
        var buy = w.arena && w.inv <= 0 && w.bcost;
        if (w.inv <= 0 && !buy) fail(act, 'noBlocks');
        if (!inMap(f.x, f.z) || y < 0 || y > MAX_Y) fail(act, 'cantPlace');
        if (solid(f.x, y, f.z) || enemyAt(f.x, y, f.z) || robotAt(f.x, y, f.z)) fail(act, 'occupied');
        if (buy) {
          // 実践モード：ブロックがなくなったら、ポイントで買って置く
          if (w.points < w.bcost) fail(act, 'noPoints');
          w.points -= w.bcost; w.spent += w.bcost; w.bought++; w.inv++;
          act.events.push({ type: 'buy', cost: w.bcost, pts: w.points });
        }
        w.blocks[K(f.x, y, f.z)] = 'placed';
        if (w.magma[K(f.x, y, f.z)]) { delete w.magma[K(f.x, y, f.z)]; if (w.mpool) { delete w.mpool[K(f.x, y, f.z)]; delete w.mborn[K(f.x, y, f.z)]; } act.events.push({ type: 'unmagma', x: f.x, y: y, z: f.z }); }
        w.inv--;
        if (w.vs) w.invT[r.team] = w.inv;
        act.events.push({ type: 'place', x: f.x, y: y, z: f.z, block: 'placed', inv: w.inv });
      },
      dig: function (act, r, n) {
        act.kind = 'dig';
        var f = front(r), y = n.where === 'below' ? r.y - 1 : n.where === 'above' ? r.y + 1 : r.y;
        if (!inMap(f.x, f.z) || y < 0) fail(act, 'nothingToDig');
        if (cargoAt(f.x, y, f.z)) fail(act, 'cantDigCargo');
        if (rockAt(f.x, y, f.z)) fail(act, 'hard');
        var t = block(f.x, y, f.z);
        if (!t) fail(act, 'nothingToDig');
        if (!breakable(t)) fail(act, 'hard');
        delete w.blocks[K(f.x, y, f.z)];
        act.events.push({ type: 'dig', x: f.x, y: y, z: f.z, block: t });
        var c = cargoAt(f.x, y + 1, f.z);
        if (c) {
          var ly = landY(c.x, c.y, c.z);
          if (ly === null) { act.events.push({ type: 'dropVoid', id: c.id, to: { x: c.x, y: c.y, z: c.z } }); fail(act, 'cargoVoid'); }
          act.events.push({ type: 'cargoFall', id: c.id, from: { x: c.x, y: c.y, z: c.z }, to: { x: c.x, y: ly, z: c.z } });
          c.y = ly;
        }
      },
      attack: function (act, r, n, ctx) {
        act.kind = 'attack';
        if (r.t !== 'weapon') fail(act, 'noWeapon');
        var tg = target(r);
        var wres = runWeapon(ctx, tg);
        act.energy = wres.E;
        if (wres.moved) warnOnce(n, 'exprMove');
        if (!tg) { act.events.push({ type: 'beam', dist: RANGE, E: wres.E }); fail(act, 'noTarget'); }
        var o = tg.o, ev = { type: 'beam', dist: tg.dist, E: wres.E, kind: tg.kind, id: o.id };
        act.events.push(ev);
        if (wres.E <= 0) { ev.blocked = 1; fail(act, 'noPower'); }
        if (w.vs) { vsHit(r, tg, ev); return; }
        if (tg.kind === 'rock') {
          if (o.exact && o.hidden && wres.E !== o.hp) {
            // ナゾのクリスタル：はね返るけど「もっと大きい／小さい」を教えてくれる（できなかった命令にはしない）
            ev.bounce = 1; w.answer = o.hp > wres.E ? 1 : -1; w.said = true; ev.ans = w.answer; o.left--; ev.left = o.left;
            if (o.left <= 0) fail(act, 'noTries');
            return;
          }
          if (o.exact && wres.E !== o.hp) { ev.bounce = 1; fail(act, 'notExact'); }
          if (o.hidden) { w.answer = 0; ev.ans = 0; }
          var dmg = Math.max(0, wres.E);
          o.hp -= dmg; ev.dmg = dmg;
          if (o.hp <= 0) { o.hp = 0; o.alive = false; ev.killed = 1; reward(ev, o.hidden ? REWARD.hidden : REWARD.crystal, true); }
          ev.hp = o.hp;
        } else {
          if (o.shield && (o.d + 2) % 4 === r.d) { ev.blocked = 1; fail(act, 'shielded'); }
          if (o.mult && (wres.E <= 0 || wres.E % o.mult !== 0)) { ev.blocked = 1; fail(act, 'notMultiple'); }
          var dm = Math.max(0, wres.E - (o.armor || 0));
          o.hp -= dm; ev.dmg = dm;
          if (o.hp <= 0) killEnemy(o, ev);
          ev.hp = Math.max(0, o.hp);
        }
      },
      swap: function (act, r) {
        act.kind = 'swap';
        var dl = (r.d + 3) % 4;
        var a = cargoAt(r.x + DX[dl], r.y, r.z + DZ[dl]), b = cargoAt(r.x + DX[dl] + DX[r.d], r.y, r.z + DZ[dl] + DZ[r.d]);
        if (!a || !b) fail(act, 'noSwap');
        var ax = a.x, az = a.z; a.x = b.x; a.z = b.z; b.x = ax; b.z = az;
        act.events.push({ type: 'swap', a: a.id, b: b.id, pa: { x: a.x, y: a.y, z: a.z }, pb: { x: b.x, y: b.y, z: b.z } });
      },
      say: function (act, r, n, ctx) {
        act.kind = 'say';
        var v = num(ctx, n.e, n); act.value = v;
        var d = doorFront(r);
        if (!d) fail(act, 'noDoor');
        d.left--; w.said = true;
        var ans = v === d.secret ? 0 : (d.secret > v ? 1 : -1);
        w.answer = ans; d.last = v;
        act.events.push({ type: 'say', id: d.id, v: v, ans: ans, left: d.left });
        if (ans === 0) {
          d.open = true;
          delete w.blocks[K(d.x, d.y, d.z)]; delete w.blocks[K(d.x, d.y + 1, d.z)];
          act.events.push({ type: 'doorOpen', id: d.id, x: d.x, y: d.y, z: d.z });
        } else if (d.left <= 0) fail(act, 'noTries');
      },
      write: function (act, r, n, ctx) {
        act.kind = 'write';
        var v = num(ctx, n.e, n); act.value = v;
        var p = panelFront(r);
        if (!p) fail(act, 'noPanel');
        p.got = v;
        act.events.push({ type: 'write', id: p.id, v: v, ok: v === p.want });
        if (v !== p.want) fail(act, 'wrongCode');
      },
      wd: function (act, r, n) {
        act.kind = 'wd';
        var nx = wdTarget(r, n.dir || 1);
        if (nx == null) fail(act, 'noDim');
        act.events.push({ type: 'wd', from: { x: r.x, y: r.y, z: r.z }, to: { x: nx, y: r.y, z: r.z } });
        r.x = nx;
        if (enemyAt(r.x, r.y, r.z)) fail(act, 'enemyHit');
      }
    };
    function reward(ev, v, rock) { if (!w.arena || !v) return; w.points += v; w.earned += v; if (rock) w.broke++; else w.kills++; ev.pts = v; ev.total = w.points; }
    function killEnemy(o, ev) {
      o.alive = false; o.hp = 0; ev.killed = 1;
      reward(ev, REWARD[o.t] || 2);
      if (o.split && !o.child) {
        var hp = Math.max(1, Math.floor(o.max / 2)), kids = [];
        [(o.d + 1) % 4, (o.d + 3) % 4].forEach(function (d) {
          var x = o.x + DX[d], z = o.z + DZ[d];
          if (!inMap(x, z) || solid(x, o.y, z) || enemyAt(x, o.y, z) || robotAt(x, o.y, z)) return;
          var ly = landY(x, o.y, z); if (ly === null) return;
          var c = { id: w.enemies.length, t: 'split', x: x, y: ly, z: z, d: o.d, hp: hp, max: hp, armor: 0, shield: false, heat: false, fly: false, mult: 0, split: true, child: true, heal: 0, chase: false, heavy: false, path: null, pi: 0, pd: 1, alive: true, small: true };
          w.enemies.push(c); kids.push({ id: c.id, x: x, y: ly, z: z, d: o.d, hp: hp });
        });
        ev.spawn = kids;
      }
    }

    /* ---- 敵とマグマ ---- */
    function canEnemyEnter(e, x, z) {
      if (!inMap(x, z)) return null;
      if (solid(x, e.y, z)) {
        if (e.heavy || solid(x, e.y + 1, z) || solid(e.x, e.y + 1, e.z)) return null;
        return e.y + 1;
      }
      if (e.fly) return e.y;
      var ly = landY(x, e.y, z);
      return ly === null ? -1 : ly;
    }
    function bfsStep(e, r, hot) {
      var goal = r.x + ',' + r.z, seen = {}, q = [{ x: e.x, z: e.z, y: e.y, first: null, len: 0 }];
      seen[e.x + ',' + e.z] = 1;
      while (q.length) {
        var c = q.shift();
        if (c.x + ',' + c.z === goal) return c.first ? { x: c.first.x, z: c.first.z, len: c.len } : null;
        if (c.len > 60) continue;
        for (var d = 0; d < 4; d++) {
          var nx = c.x + DX[d], nz = c.z + DZ[d], kk = nx + ',' + nz;
          if (seen[kk]) continue;
          var ny = canEnemyEnter({ x: c.x, y: c.y, z: c.z, heavy: e.heavy, fly: e.fly }, nx, nz);
          if (ny === null || ny < 0) continue;
          if (w.magma[K(nx, ny, nz)] && !e.heat && !e.fly && !hot) continue;
          seen[kk] = 1;
          q.push({ x: nx, z: nz, y: ny, first: c.first || { x: nx, z: nz }, len: c.len + 1 });
        }
      }
      return null;
    }
    // 工兵：こわせるかべ（土・草・置いたブロック）は、こわして進む道も考える（こわすのに1ターン多くかかる）
    function digWall(x, y, z) { var t = block(x, y, z); return t && breakable(t) && !cargoAt(x, y, z) ? { x: x, y: y, z: z } : null; }
    function digStep(e, goal) {
      var best = {}, q = [{ x: e.x, z: e.z, y: e.y, c: 0, first: null }];
      best[e.x + ',' + e.z] = 0;
      while (q.length) {
        var mi = 0; for (var i = 1; i < q.length; i++) if (q[i].c < q[mi].c) mi = i;
        var c = q.splice(mi, 1)[0];
        if (c.x === goal.x && c.z === goal.z) return c.first;
        if (c.c > 120) continue;
        for (var d = 0; d < 4; d++) {
          var nx = c.x + DX[d], nz = c.z + DZ[d], kk = nx + ',' + nz;
          if (!inMap(nx, nz)) continue;
          var ny = canEnemyEnter({ x: c.x, y: c.y, z: c.z, heavy: e.heavy, fly: e.fly }, nx, nz), cost = 1, brk = null;
          if (ny === null) {
            // 前のかべの上のブロックをこわせば、1だんのぼれる
            brk = solid(nx, c.y, nz) ? digWall(nx, c.y + 1, nz) : null;
            if (!brk || solid(c.x, c.y + 1, c.z) || solid(nx, c.y + 2, nz)) continue;
            ny = c.y + 1; cost = 2;
          }
          if (ny < 0) continue;
          if (w.magma[K(nx, ny, nz)] && !e.heat && !e.fly) continue;
          var nc = c.c + cost;
          if (best[kk] != null && best[kk] <= nc) continue;
          best[kk] = nc;
          q.push({ x: nx, z: nz, y: ny, c: nc, first: c.first || { x: nx, z: nz, brk: brk } });
        }
      }
      return null;
    }
    function enemyNext(e) {
      if (e.dig && (e.toBase || e.chase)) {
        if (e.toBase && w.defend) return digStep(e, { x: w.defend.x, z: w.defend.z });
        var bd = null;
        w.robots.forEach(function (r) { if (!r.alive) return; var p = digStep(e, r); if (p && !bd) bd = p; });
        return bd;
      }
      if (e.toBase && w.defend) {
        // マグマをよけて行けないときは、マグマの中を進む（そしてダメージを受ける）
        var pb = bfsStep(e, { x: w.defend.x, z: w.defend.z }) || (w.magmaCfg ? bfsStep(e, { x: w.defend.x, z: w.defend.z }, true) : null);
        return pb ? { x: pb.x, z: pb.z } : null;
      }
      if (e.chase) {
        var best = null;
        w.robots.forEach(function (r) {
          if (!r.alive) return;
          var p = bfsStep(e, r);
          if (p && (!best || p.len < best.len)) best = p;
        });
        return best ? { x: best.x, z: best.z } : null;
      }
      if (!e.path || e.path.length < 2) return null;
      var ni = e.pi + e.pd;
      if (ni < 0 || ni >= e.path.length) { e.pd = -e.pd; ni = e.pi + e.pd; }
      return { x: e.path[ni][0], z: e.path[ni][1], ni: ni };
    }
    function stepEnemies() {
      var list = w.enemies.slice();
      list.forEach(function (e) {
        if (!e.alive) return;
        var rec = { id: e.id, from: { x: e.x, y: e.y, z: e.z, d: e.d }, kind: 'stay', events: [] };
        cur.en.push(rec);
        if (e.heal) {
          w.enemies.forEach(function (o) {
            if (o !== e && o.alive && Math.abs(o.x - e.x) + Math.abs(o.z - e.z) <= 1 && o.hp < o.max) { o.hp = Math.min(o.max, o.hp + e.heal); rec.events.push({ type: 'heal', id: o.id, hp: o.hp }); }
          });
        }
        if (e.wait > 0) { e.wait--; rec.to = rec.from; return; }
        var nx = e.stuck ? null : enemyNext(e);
        if (nx && nx.brk && block(nx.brk.x, nx.brk.y, nx.brk.z)) {
          // 工兵：かべをこわす（このターンは動かない）
          var bt = block(nx.brk.x, nx.brk.y, nx.brk.z);
          delete w.blocks[K(nx.brk.x, nx.brk.y, nx.brk.z)];
          e.d = nx.x > e.x ? 1 : nx.x < e.x ? 3 : nx.z > e.z ? 2 : 0; rec.kind = 'turn';
          rec.events.push({ type: 'ebreak', x: nx.brk.x, y: nx.brk.y, z: nx.brk.z, block: bt });
          nx = null;
        }
        if (nx) {
          var d = nx.x > e.x ? 1 : nx.x < e.x ? 3 : nx.z > e.z ? 2 : 0;
          var ny = canEnemyEnter(e, nx.x, nx.z);
          var other = ny !== null && ny >= 0 && enemyAt(nx.x, ny, nx.z);
          if (ny === null || other) {
            if (!e.chase && !e.toBase) e.pd = -e.pd;
            e.d = d; rec.kind = 'turn';
          } else if (ny < 0) {
            e.d = d; e.x = nx.x; e.z = nx.z; e.alive = false; rec.kind = 'fallVoid';
          } else {
            e.d = d; e.x = nx.x; e.z = nx.z; rec.kind = ny > e.y ? 'climb' : ny < e.y ? 'fall' : 'move';
            if (ny <= e.y - 2 && !e.fly) { e.stuck = true; rec.events.push({ type: 'stuck' }); }
            e.y = ny;
            if (nx.ni != null) e.pi = nx.ni;
          }
        }
        rec.to = { x: e.x, y: e.y, z: e.z, d: e.d };
        if (e.alive) {
          var hit = robotAt(e.x, e.y, e.z);
          if (hit) { rec.fail = 'enemyHit'; result = { status: 'fail', code: 'enemyHit', reason: REASONS.enemyHit, rid: hit.id }; throw STOP; }
          if (w.defend && e.x === w.defend.x && e.z === w.defend.z) { rec.fail = 'enemyReach'; result = { status: 'fail', code: 'enemyReach', reason: REASONS.enemyReach }; throw STOP; }
        }
      });
      // マグマのダメージ
      w.enemies.forEach(function (e) {
        if (!e.alive || e.heat || e.fly) return;
        if (w.magma[K(e.x, e.y, e.z)]) {
          e.hp -= w.magmaCfg.dmg;
          var rec = null; cur.en.forEach(function (x) { if (x.id === e.id) rec = x; });
          if (!rec) { rec = { id: e.id, from: { x: e.x, y: e.y, z: e.z, d: e.d }, to: { x: e.x, y: e.y, z: e.z, d: e.d }, kind: 'stay', events: [] }; cur.en.push(rec); }
          rec.events.push({ type: 'burn', hp: Math.max(0, e.hp) });
          if (e.hp <= 0) { e.alive = false; e.hp = 0; var dv = { type: 'die' }; reward(dv, REWARD[e.t] || 2); rec.events.push(dv); }
        }
      });
    }
    // タレット：まわり（ななめもふくむ）の一番近い敵を毎ターンうつ
    // プログラムで動くタレット：向きをかえる・うつ・待つ（うつのは前の5マス先までの最初の敵か岩）
    function turretAct(t, node) {
      var ctx = t.ctx, act = { tid: t.id, tab: 'T', nodeId: node.id, op: node.op, from: { x: t.x, y: t.y, z: t.z, d: t.d }, events: [] };
      if (ctx.pend && hasKey(ctx.pend)) act.conds = ctx.pend;
      if (hasKey(ctx.it)) { act.iters = {}; for (var ik in ctx.it) act.iters[ik] = ctx.it[ik].slice(); }
      ctx.pend = null; ctx.lastAct = act;
      cur.tacts.push(act);
      EVM = {};
      if (node.op === 'right') { act.kind = 'turn'; t.d = (t.d + 1) % 4; }
      else if (node.op === 'left') { act.kind = 'turn'; t.d = (t.d + 3) % 4; }
      else if (node.op === 'attack') {
        act.kind = 'attack';
        var tg = target(t), dm0 = w.tcfg.pdmg;
        if (!tg) act.events.push({ type: 'tbeam', dist: RANGE });
        else {
          var o = tg.o, ev = { type: 'tbeam', dist: tg.dist, kind: tg.kind, id: o.id, E: dm0 };
          act.events.push(ev);
          if (tg.kind === 'rock') {
            if (o.exact && dm0 !== o.hp) ev.bounce = 1;
            else { o.hp -= dm0; ev.dmg = dm0; if (o.hp <= 0) { o.hp = 0; o.alive = false; ev.killed = 1; reward(ev, REWARD.crystal, true); } }
            ev.hp = o.hp;
          } else if (o.shield && (o.d + 2) % 4 === t.d) ev.blocked = 1;
          else {
            var dm = Math.max(0, dm0 - (o.armor || 0));
            o.hp -= dm; ev.dmg = dm;
            if (o.hp <= 0) killEnemy(o, ev);
            ev.hp = Math.max(0, o.hp);
          }
        }
      } else act.kind = 'wait';
      if (hasKey(EVM)) act.wconds = EVM;
      act.to = { x: t.x, y: t.y, z: t.z, d: t.d };
    }
    function stepTurrets() {
      if (!w.turrets || !w.turrets.length) return;
      w.turrets.forEach(function (t) {
        if (t.born === w.turn || t.alive === false) return; // 置いたターンはまだ動かない・マグマでこわれたタレット
        if (t.ctx) { var tn = nextAction(t.ctx); if (tn) turretAct(t, tn); return; }
        var best = null, bd = 1e9;
        w.enemies.forEach(function (e) {
          if (!e.alive) return;
          var d = Math.max(Math.abs(e.x - t.x), Math.abs(e.z - t.z));
          if (d > w.tcfg.range || Math.abs(e.y - t.y) > 3) return; // 高いところからは2だん下までうてる
          var sc = d * 100 + e.hp;
          if (sc < bd) { bd = sc; best = e; }
        });
        if (!best) return;
        var ev = { type: 'tshot', tid: t.id, eid: best.id, from: { x: t.x, y: t.y, z: t.z }, to: { x: best.x, y: best.y, z: best.z } };
        var dm = Math.max(0, w.tcfg.dmg - (best.armor || 0));
        best.hp -= dm; ev.dmg = dm;
        if (best.hp <= 0) killEnemy(best, ev);
        ev.hp = Math.max(0, best.hp);
        cur.ev.push(ev);
      });
    }
    // 出てくる敵：決まったターンに出口から出て、きょてんに向かう
    function stepSpawns() {
      if (!w.spawns) return;
      w.spawns.forEach(function (sp) {
        if (sp.done || sp.turn > w.turn) return;
        var y = w.top(sp.x, sp.z);
        if (enemyAt(sp.x, y, sp.z) || robotAt(sp.x, y, sp.z)) return; // ふさがっていたら次のターン
        var def = ENEMY[sp.t] || ENEMY.normal;
        var en = { id: w.enemies.length, t: sp.t, x: sp.x, z: sp.z, y: y, d: 0, hp: sp.hp || def.hp, armor: def.armor || 0, shield: !!def.shield, heat: !!def.heat, fly: !!def.fly, mult: def.mult || 0, split: !!def.split, heal: def.heal || 0, chase: !w.defend && !!def.chase, heavy: !!def.heavy, dig: !!def.dig, path: null, pi: 0, pd: 1, alive: true, stuck: false, wait: 0, toBase: !!w.defend, spawned: true };
        en.max = en.hp;
        w.enemies.push(en); sp.done = true;
        cur.ev.push({ type: 'spawn', e: { id: en.id, t: en.t, x: en.x, y: en.y, z: en.z, d: en.d, hp: en.hp } });
      });
    }
    // マグマが入ったマスのもの：じっせん・ストーリーでは、ロボットはこわれる（そのステージだけ）・タレットとコインもこわれる・きょてんに入ったら負け
    function magmaAt(x, y, z, sid, evs) {
      var kk = K(x, y, z);
      w.magma[kk] = sid; w.magmaCount++;
      if (!w.mpool[kk]) w.mborn[kk] = w.turn; else delete w.mborn[kk];
      evs.push({ type: 'magma', x: x, y: y, z: z });
      if (w.arena) {
        (w.turrets || []).forEach(function (t) { if (t.alive && t.x === x && t.z === z && t.y === y) { t.alive = false; evs.push({ type: 'tburn', id: t.id }); } });
        (w.coins || []).forEach(function (k) { if (!k.got && !k.burnt && k.x === x && k.z === z && k.y === y) { k.burnt = true; k.got = true; evs.push({ type: 'coinBurn', id: k.id }); } });
        if (w.defend && w.defend.x === x && w.defend.z === z) { result = { status: 'fail', code: 'baseMagma', reason: REASONS.baseMagma }; throw STOP; }
      }
      var r = robotAt(x, y, z);
      if (r) {
        if (w.arena) { r.alive = false; r.broken = true; r.carry = null; evs.push({ type: 'rburn', rid: r.id }); }
        else { result = { status: 'fail', code: 'magma', reason: REASONS.magma, rid: r.id }; throw STOP; }
      }
    }
    function stepMagma() {
      if (!w.magmaCfg) return;
      // 流れ出たマグマは3ターンで固まって、こわせる岩（cooled）になる。マグマだまりは固まらない
      var solidN = [];
      Object.keys(w.mborn).forEach(function (k) {
        if (w.turn - w.mborn[k] < MAGMA_COOL) return;
        var p = k.split(',').map(Number);
        if (enemyAt(p[0], p[1], p[2]) || robotAt(p[0], p[1], p[2])) return; // 上にだれかいるときは待つ
        delete w.mborn[k]; delete w.magma[k]; delete w.mpool[k]; w.blocks[k] = 'cooled';
        solidN.push({ x: p[0], y: p[1], z: p[2] });
      });
      if (solidN.length) cur.ev.push({ type: 'cool', cells: solidN });
      w.msrc.forEach(function (src, si) {
        src.grew = false;
        if (src.left <= 0) return;
        var add = [];
        Object.keys(w.magma).forEach(function (k) {
          if (w.magma[k] !== si + 1) return;
          var p = k.split(',').map(Number);
          [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]].forEach(function (d) {
            var x = p[0] + d[0], y = p[1] + d[1], z = p[2] + d[2], kk = K(x, y, z);
            if (y < 0 || !inMap(x, z) || w.magma[kk] || solid(x, y, z) || add.indexOf(kk) >= 0) return;
            add.push(kk);
          });
        });
        add.forEach(function (kk) {
          if (src.left <= 0) return;
          src.left--; src.grew = true;
          var p = kk.split(',').map(Number);
          magmaAt(p[0], p[1], p[2], si + 1, cur.ev);
        });
      });
    }

    /* ---- クリアの判定 ---- */
    function baseOk() {
      var b = w.base; if (!b) return false;
      var doors = 0, missing = 0;
      for (var x = b.x0; x < b.x0 + b.w; x++) for (var z = b.z0; z < b.z0 + b.d; z++) {
        var edge = x === b.x0 || z === b.z0 || x === b.x0 + b.w - 1 || z === b.z0 + b.d - 1;
        if (!edge) continue;
        var corner = (x === b.x0 || x === b.x0 + b.w - 1) && (z === b.z0 || z === b.z0 + b.d - 1);
        var filled = 0;
        for (var y = b.y; y < b.y + b.h; y++) if (solid(x, y, z)) filled++;
        if (filled === b.h) continue;
        if (filled === 0 && !corner) doors++; else missing++;
      }
      return missing === 0 && doors === 1;
    }
    w.baseOk = baseOk;
    function sortedOk() {
      var sr = st.sortRow; if (!sr) return false;
      var prev = -Infinity;
      for (var i = 0; i < sr.n; i++) {
        var c = cargoAt(sr.x + i * (sr.dx || 1), w.top(sr.x + i * (sr.dx || 1), sr.z), sr.z);
        if (!c) return false;
        if (sr.desc ? c.num > prev && i > 0 : c.num < prev) return false;
        prev = c.num;
      }
      return true;
    }
    function checkClear(final) {
      var cl = st.clear || [];
      if (st.final && !final) return false;
      if (!cl.length) return false;
      return cl.every(function (c) {
        if (c === 'goal' && st.stopGoal && !final) return false;
        if (c === 'goal') return w.goals.length && w.goals.every(function (g) { return w.robots.some(function (r) { return r.alive && (g.rid == null || g.rid === r.id) && r.x === g.x && r.y === g.y && r.z === g.z; }); });
        if (c === 'cargo') return w.targets.every(function (t) { return !!cargoAt(t.x, t.y, t.z); });
        if (c === 'switch') return w.switches.every(function (s) { return s.on; });
        if (c === 'enemies') return w.enemies.every(function (e) { return !e.alive; }) && !(w.spawns || []).some(function (sp) { return !sp.done; }) && (!st.waves || w.waveDone >= st.waves.length);
        if (c === 'coins') return (w.coins || []).every(function (k) { return k.got; });
        if (c === 'rocks') return w.rocks.every(function (e) { return !e.alive; });
        if (c === 'build') return w.ghosts.every(function (g) { return solid(g.x, g.y, g.z); });
        if (c === 'base') return baseOk();
        if (c === 'defend') return w.defend && (st.waves ? w.waveDone >= st.waves.length : w.turn >= w.defend.turns);
        if (c === 'sorted') return sortedOk();
        if (c === 'panels') return (w.panels || []).every(function (p) { return p.got === p.want; });
        if (c === 'doors') return (w.doors || []).every(function (d) { return d.open; });
        if (w.clearFns && w.clearFns[c]) return w.clearFns[c](H);
        return false;
      });
    }
    // まだクリアしていないわけ（一番先に足りないもの）
    function whyNot() {
      var cl = st.clear || [];
      for (var i = 0; i < cl.length; i++) {
        var c = cl[i];
        if (c === 'enemies' && (w.enemies.some(function (e) { return e.alive; }) || (w.spawns || []).some(function (sp) { return !sp.done; }))) return 'leftEnemy';
        if (c === 'coins' && (w.coins || []).some(function (k) { return !k.got; })) return 'leftCoin';
        if (c === 'build' && !w.ghosts.every(function (g) { return solid(g.x, g.y, g.z); })) return 'leftBuild';
        if (c === 'base' && !baseOk()) return 'noBase';
        if (c === 'rocks' && w.rocks.some(function (e) { return e.alive; })) return 'leftRock';
        // 何が足りないかを子どもに言う（前は「まだクリアしていない」だけだった）
        var atGoal = w.goals.length && w.goals.every(function (g) { return w.robots.some(function (r) { return r.alive && (g.rid == null || g.rid === r.id) && r.x === g.x && r.y === g.y && r.z === g.z; }); });
        if (c === 'goal' && !atGoal) return st.stopGoal ? 'notStop' : 'notGoal';
        if (c === 'cargo' && !w.targets.every(function (t) { return !!cargoAt(t.x, t.y, t.z); })) return 'cargoLeft';
        if (c === 'sorted' && !sortedOk()) return 'notSorted';
        if (c === 'panels') return 'leftPanel';
        if (c === 'doors' && (w.doors || []).some(function (d) { return !d.open; })) return 'leftDoor';
      }
      return 'incomplete';
    }
    function dynamic() {
      if (w.defend) return true;
      if ((w.spawns || []).some(function (sp) { return !sp.done; })) return true;
      if (w.turrets && w.turrets.length && w.enemies.some(function (e) { return e.alive; })) return true;
      if (w.enemies.some(function (e) { return e.alive && !e.stuck && (e.path || e.chase); })) return true;
      if (w.magmaCfg && w.msrc.some(function (m) { return m.left > 0 && (m.pool || m.grew); })) return true;
      return false;
    }

    /* ---- ターンを進める ---- */
    var ctxs = [];
    var simMode = st.mode === 'sim' || !!st.shared;
    var seqIdx = 0, idle = 0, deciding = false;
    function turretCtx(tu) {
      tu.ctx = null;
      if (st.tprog && proj.T && proj.T.length) {
        tu.ctx = { r: tu, vars: { apple: 0, banana: 0, grape: 0, melon: 0, cherry: 0 }, frames: [], tab: 'T', done: false, it: {}, turret: true };
        tu.ctx.gen = gList(tu.ctx, proj.T);
      }
    }
    function startRound(i) {
      R = i; proj = rounds[i];
      ctxs = w.robots.map(function (r, k) {
        var tab = st.shared ? 'r0' : 'r' + k;
        var ctx = { r: r, vars: { apple: 0, banana: 0, grape: 0, melon: 0, cherry: 0 }, frames: [], tab: tab, done: false, it: {} };
        ctx.gen = gList(ctx, proj[tab] || []);
        return ctx;
      });
      seqIdx = 0; idle = 0;
      (w.turrets || []).forEach(turretCtx);
      if (st.waves) {
        var wv = st.waves[i], last = 0;
        w.spawns = wv.spawns.map(function (sp) { last = Math.max(last, sp[0]); return { turn: w.turn + sp[0], x: sp[1], z: sp[2], t: sp[3] || 'normal', hp: sp[4] || 0, done: false }; });
        w.waveEnd = w.turn + (wv.turns || last + 40);
      }
      if (w.arena) {
        // 持ち物式：持っている数より多く使うブロックの分だけ払う
        var x = extraCost(st, w.owned, proj), c = opCounts(st, proj);
        for (var k2 in c) if (c[k2] > (w.owned[k2] || 0)) w.owned[k2] = c[k2];
        w.points -= x; w.cost += x; w.spent += x;
        w.roundCost.push(x);
        if (w.points < 0) { result = { status: 'fail', code: 'noPointsStart', reason: REASONS.noPointsStart, round: i }; return false; }
      }
      return true;
    }
    function waveOver() {
      if (!st.waves) return false;
      var spDone = !(w.spawns || []).some(function (sp) { return !sp.done; });
      return (spDone && !w.enemies.some(function (e) { return e.alive; })) || w.turn >= w.waveEnd;
    }
    function nextAction(ctx) {
      if (ctx.done) return null;
      deciding = true; w.turn++;
      var r;
      EVM = {};
      try { r = ctx.gen.next(); } finally { deciding = false; w.turn--; }
      if (r.done) { ctx.done = true; if (ctx.lastAct && hasKey(EVM)) ctx.lastAct.tail = EVM; return null; }
      ctx.pend = EVM;
      return r.value;
    }
    function hasKey(o) { for (var k in o) return true; return false; }
    function doAction(ctx, node) {
      var r = ctx.r;
      var act = { rid: r.id, tab: ctx.tab, nodeId: node.id, op: node.op, from: pos(r), events: [] };
      if (ctx.pend && hasKey(ctx.pend)) act.conds = ctx.pend;
      if (hasKey(ctx.it)) { act.iters = {}; for (var ik in ctx.it) act.iters[ik] = ctx.it[ik].slice(); }
      ctx.pend = null; ctx.lastAct = act;
      cur.acts.push(act);
      EVM = {};
      try { (DO[node.op] || DO.wait)(act, r, node, ctx); }
      catch (e) {
        if (hasKey(EVM)) act.wconds = EVM;
        if (e === RETIRE) { act.to = pos(r); r.alive = false; ctx.done = true; return; }
        if (e !== SKIP) { act.to = pos(r); throw e; }
      }
      if (hasKey(EVM)) act.wconds = EVM;
      act.to = pos(r);
      w.switches.forEach(function (s, i) {
        if (!s.on && s.x === r.x && s.y === r.y && s.z === r.z) { s.on = true; act.events.push({ type: 'switch', i: i }); }
      });
      (w.coins || []).forEach(function (k) {
        if (!k.got && k.x === r.x && k.z === r.z && k.y === r.y) {
          k.got = true;
          if (w.vs) { w.score[r.team] += k.val; act.events.push({ type: 'coin', id: k.id, val: k.val, team: r.team, score: w.score.slice() }); return; }
          w.points += k.val; w.earned += k.val; w.coinN = (w.coinN || 0) + 1; act.events.push({ type: 'coin', id: k.id, val: k.val, pts: w.points });
        }
      });
      if (w.vs === 'race' && w.goalT == null && w.goals.some(function (g) { return g.x === r.x && g.z === r.z; })) { w.goalT = r.team; act.events.push({ type: 'vsGoal', team: r.team }); }
      if (w.onAct) w.onAct(act, r, H);
    }

    if (w.arena) {
      w.start = st.points || 0; w.cost = 0;
      w.points = w.start; w.spent = 0; w.earned = 0; w.kills = 0; w.broke = 0; w.coinN = 0; w.bought = 0; w.owned = Object.assign({}, st.owned || {}); w.roundCost = []; // st.owned：前のステージから持ってきたブロック（ストーリーモード）
    }
    w.waveDone = 0;
    startRound(0);
    var idleMax = w.defend && w.defend.turns ? Math.max(IDLE_TURNS, w.defend.turns) : (w.spawns && w.spawns.length ? Math.max(IDLE_TURNS, w.spawns.reduce(function (m, sp) { return Math.max(m, sp.turn); }, 0) + 40) : IDLE_TURNS);
    try {
      // 自分で作るステージのしばり：ブロックの数
      if (st.maxBlocks && projectBlocks(st, proj) > st.maxBlocks) result = { status: 'fail', code: 'tooManyBlocks', reason: 'ブロックを' + st.maxBlocks + '個より多く使っている' };
      if (!result && checkClear()) result = { status: 'clear' };
      while (!result) {
        var pending = [];
        var stunned = [];
        if (simMode) {
          ctxs.forEach(function (ctx) {
            if (!ctx.r.alive) return;
            if (ctx.r.stun > 0) { ctx.r.stun--; stunned.push(ctx.r); return; } // しびれているあいだはプログラムが止まる
            var n = ctx.retry || nextAction(ctx); ctx.retry = null; if (n) pending.push([ctx, n]);
          });
        } else {
          while (seqIdx < ctxs.length) {
            var n2 = nextAction(ctxs[seqIdx]);
            if (n2) { pending.push([ctxs[seqIdx], n2]); break; }
            seqIdx++;
          }
        }
        if (!pending.length && (st.stopGoal || st.final) && ctxs.every(function (c) { return c.done; }) && checkClear(true)) { if (cur) cur.clear = true; result = { status: 'clear' }; break; }
        if (!pending.length && !st.waves && R < nR - 1) {
          // ウェーブのないラウンド：プログラムが終わったら、そのラウンドはおしまい
          if (R === rounds.length - 1) { result = { status: 'roundEnd', round: R + 1 }; break; }
          if (!startRound(R + 1)) break;
          continue;
        }
        if (w.vs && !pending.length && !stunned.length) { result = { status: 'vsEnd' }; break; }
        if (!pending.length && !st.waves && !w.vs) {
          if (!dynamic() || idle >= idleMax) { result = { status: 'incomplete', code: whyNot(), reason: '' }; result.reason = REASONS[result.code]; break; }
          idle++;
        }
        w.turn++;
        if (w.turn > MAX_TURNS) { w.turn--; result = { status: 'limit', code: 'limit', reason: REASONS.limit }; break; }
        if (st.maxTurns && w.turn > st.maxTurns) { w.turn--; result = { status: 'fail', code: 'tooManyTurns', reason: st.maxTurns + 'ターンをこえた' }; break; }
        cur = { turn: w.turn, acts: [], en: [], ev: [], tacts: [], idle: !pending.length, round: R };
        records.push(cur);
        stunned.forEach(function (r) { cur.acts.push({ rid: r.id, tab: 'r' + r.id, kind: 'stunned', from: pos(r), to: pos(r), events: [], stun: r.stun }); });
        stepSpawns();
        if (simMode && pending.length > 1) {
          var tgs = {};
          pending.forEach(function (p) {
            var r = p[0].r, op = p[1].op;
            if (op !== 'fwd' && op !== 'jump') return;
            var f = front(r), kk = f.x + ',' + f.z;
            if (tgs[kk] && w.vs) { p[0].blockMove = true; tgs[kk].blockMove = true; return; } // 対戦：同じマスに入ろうとしたら、どちらも止まる
            if (tgs[kk]) {
              cur.acts.push({ rid: r.id, tab: p[0].tab, nodeId: p[1].id, kind: 'move', from: pos(r), to: pos(r), events: [], fail: 'crash', reason: REASONS.crash });
              result = { status: 'fail', code: 'crash', reason: REASONS.crash, nodeId: p[1].id, tab: p[0].tab, rid: r.id };
              throw STOP;
            }
            tgs[kk] = p[0];
          });
        }
        if (w.vs) {
          // 対戦：同じターンでは、先に「こうげき」など、そのあとで「進む」。しびれたロボットはそのターンもう動かない
          pending.sort(function (a, b) { var ma = a[1].op === 'fwd' || a[1].op === 'jump' ? 1 : 0, mb = b[1].op === 'fwd' || b[1].op === 'jump' ? 1 : 0; return ma - mb; });
          // 前のロボットが動いてあいたマスには、後ろのロボットも同じターンに進める（どのロボットが先に計算されても同じ結果になるように）
          var isMv = function (p) { return p[1].op === 'fwd' || p[1].op === 'jump'; };
          var mvs = pending.filter(isMv), done0 = pending.filter(function (p) { return !isMv(p); });
          while (mvs.length) {
            var pick = -1;
            for (var mi = 0; mi < mvs.length && pick < 0; mi++) {
              var fm = front(mvs[mi][0].r);
              if (!mvs.some(function (q, j) { return j !== mi && q[0].r.x === fm.x && q[0].r.z === fm.z; })) pick = mi;
            }
            if (pick < 0) { done0 = done0.concat(mvs); break; }
            done0.push(mvs.splice(pick, 1)[0]);
          }
          pending = done0;
        }
        pending.forEach(function (p) {
          if (w.vs && p[0].r.stun > 0 && (p[1].op === 'fwd' || p[1].op === 'jump')) { p[0].retry = p[1]; cur.acts.push({ rid: p[0].r.id, tab: p[0].tab, nodeId: p[1].id, kind: 'stunned', from: pos(p[0].r), to: pos(p[0].r), events: [], stun: p[0].r.stun }); return; }
          doAction(p[0], p[1]);
        });
        (w.lasers || []).forEach(function (L) {
          if ((w.turn % L.p) === L.open) return;
          var r = robotAt(L.x, L.y, L.z);
          if (r) { result = { status: 'fail', code: 'laser', reason: REASONS.laser, rid: r.id }; cur.ev.push({ type: 'laserHit', rid: r.id }); throw STOP; }
        });
        stepTurrets();
        stepMagma();
        stepEnemies();
        if (w.onTurn) w.onTurn(cur, H);
        if (w.arena) cur.pts = w.points;
        if (w.vs) {
          cur.score = w.score.slice();
          var vsOver = w.goalT != null || w.turn >= (st.roundTurns || 60);
          if (st.vsTargets) [0, 1].forEach(function (tm) { if (!w.rocks.some(function (o) { return o.alive && o.owner === tm; })) vsOver = true; });
          if (st.treasures && w.coins.every(function (k) { return k.got; })) vsOver = true;
          if (vsOver) { result = { status: 'vsEnd' }; break; }
        }
        if (st.waves && waveOver()) {
          // ウェーブをのりきった
          w.waveDone = R + 1; cur.waveEnd = R + 1;
          if (R < nR - 1 && !checkClear()) {
            if (R === rounds.length - 1) { result = { status: 'roundEnd', round: R + 1 }; break; }
            if (!startRound(R + 1)) break;
            continue;
          }
        }
        if (checkClear()) { cur.clear = true; result = { status: 'clear' }; }
      }
    } catch (e) {
      if (e !== STOP) throw e;
      if (cur && result && result.status !== 'clear') cur.fail = result.code;
      if (cur && w.arena) cur.pts = w.points;
    }
    if (w.arena && w.magmaCfg) result.jars = w.jarStock + w.robots.filter(function (r) { return r.alive && r.carry === 'M'; }).length;
    if (w.arena) result.arena = { start: w.start, cost: w.cost, spent: w.spent, earned: w.earned, final: w.points, coins: w.coinN, kills: w.kills, broke: w.broke, turrets: w.turrets.length, bought: w.bought, roundCost: w.roundCost, owned: w.owned };
    result.round = result.round != null ? result.round : R;
    if (w.vs) {
      // かち負け：レースは先にゴール、的があるときは全部たおした方、ほかはとくてんの多い方
      var sc = w.score, win = sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1;
      if (st.vs === 'race') win = w.goalT != null ? w.goalT : -1;
      if (st.vsTargets) {
        var left = [0, 1].map(function (tm) { return w.rocks.filter(function (o) { return o.alive && o.owner === tm; }).length; });
        if (left[0] === 0 && left[1] > 0) win = 1; else if (left[1] === 0 && left[0] > 0) win = 0;
      }
      if (result.status === 'fail') win = w.robots[result.rid] ? 1 - w.robots[result.rid].team : -1;
      result.vs = { score: sc.slice(), winner: win, turns: w.turn };
    }
    result.turns = w.turn;
    result.blocks = projectBlocks(st, proj);
    result.warnings = warnings;
    return { records: records, result: result, world: w };
  }

  // tests があるステージは全部まとめて動かす
  function runAll(st, project, prior) {
    var proj = normProject(st, project);
    var n = st.tests ? st.tests.length : 1, outs = [];
    for (var i = 0; i < n; i++) outs.push(run(st, proj, st.tests ? i : null, prior));
    var res = { status: 'clear', turns: 0, blocks: projectBlocks(st, proj), warnings: [], parts: outs.map(function (o) { return o.result; }) };
    for (var j = 0; j < outs.length; j++) {
      var r = outs[j].result;
      res.turns += r.turns; // パターンがあるときは合計（決めうちの「待つ」で⚡を取れないように）
      res.warnings = res.warnings.concat(r.warnings);
      if (r.status !== 'clear' && res.status === 'clear') {
        res.status = r.status; res.code = r.code; res.reason = r.reason; res.nodeId = r.nodeId; res.tab = r.tab; res.failedTest = j;
      }
    }
    if (outs.length === 1 && outs[0].result.arena) res.arena = outs[0].result.arena;
    if (outs.length === 1 && outs[0].result.jars != null) res.jars = outs[0].result.jars;
    if (outs.length === 1) res.round = outs[0].result.round;
    return { outs: outs, result: res };
  }

  // ラウンドのあるステージの模範解答は、ラウンドごとのプログラムの配列
  function modelRounds(st, m) {
    m = m || st.model;
    var multi = (st.rounds || st.waves) && Array.isArray(m) && m.length && !Array.isArray(m[0]) && typeof m[0] === 'object' && !m[0].id;
    if (!multi && (st.rounds || st.waves) && Array.isArray(m) && Array.isArray(m[0]) && Array.isArray(m[0][0])) multi = true;
    if (!multi) return { prior: null, cur: m, all: [m] };
    return { prior: m.slice(0, -1), cur: m[m.length - 1], all: m };
  }
  // 模範解答から目標値を作る
  var prepared = false;
  function prepare(stages) {
    if (prepared) return;
    prepared = true;
    stages.forEach(function (st) {
      var mr = modelRounds(st), proj = normProject(st, mr.cur);
      var res = runAll(st, proj, mr.prior).result;
      st.target = { blocks: projectBlocks(st, proj), turns: res.turns, ok: res.status === 'clear' && !res.warnings.length };
      if (res.arena) st.target.score = res.arena.final;
      var ops = {};
      for (var k in proj) usedOps(proj[k], ops);
      st.hintOps = Object.keys(ops);
    });
  }

  // 評価
  function grade(st, res) {
    var cleared = res.status === 'clear';
    // できなかった命令があると「短い」「速い」はもらえない（飛ばされた命令を近道に使えないように）
    var clean = cleared && !(res.warnings && res.warnings.length);
    var b = {
      clear: cleared,
      clean: clean,
      short: clean && res.blocks <= st.target.blocks,
      fast: clean && res.turns <= st.target.turns
    };
    b.passed = cleared && (!st.required || b[st.required]);
    return b;
  }

  root.SIM = {
    DX: DX, DZ: DZ, REASONS: REASONS, MINOR: MINOR, ENEMY: ENEMY, RANGE: RANGE,
    fromSpec: fromSpec, toSpec: toSpec, clone: clone, newId: newId, E: E, C: C, nodeFrom: nodeFrom,
    countBlocks: countBlocks, usedOps: usedOps, load: load, run: run, runAll: runAll, prepare: prepare, grade: grade,
    tabsFor: tabsFor, normProject: normProject, projectSpec: projectSpec, projectBlocks: projectBlocks, robotsOf: robotsOf,
    breakable: breakable, key: K, variant: variant,
    COST: COST, TURRET: TURRET, REWARD: REWARD, progCost: progCost, listCost: listCost, opCounts: opCounts, ownedOps: ownedOps, extraCost: extraCost, modelRounds: modelRounds
  };
})(typeof window !== 'undefined' ? window : globalThis);
