/* ROBOTS CODE ゲームロジック（描画なし。node からも読み込める）
 * 動きのルールは設計書「動きのルール」に合わせる
 *  - 1マス進む・1回向きを変える・1回の動作 = 1ターン。くりかえすは0ターン
 *  - 失敗したらそこで止まる。クリア条件がそろった瞬間にクリア
 */
(function (root) {
  var DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
  var MAX_TURNS = 500, MAX_OPS = 10000, MAX_Y = 24;

  var OPS = {
    fwd: { turn: 'n' }, right: {}, left: {}, jump: {}, pick: {}, drop: {},
    place: { where: true }, dig: { where: true }, wait: { turn: 'n' }, rep: { body: true }
  };

  var REASONS = {
    out: 'マップの外に出てしまった',
    bump: 'かべにぶつかった',
    bumpCargo: 'にもつにぶつかった',
    void: '下に落ちてしまった',
    tooHigh: '高すぎて上れない',
    head: '頭の上がつかえて、ジャンプできない',
    noClimbCargo: 'にもつの上には乗れない',
    already: 'もうにもつを持っている',
    noCargo: '前ににもつがない',
    nothing: 'にもつを持っていない',
    blocked: '前がふさがっていて、おろせない',
    cargoVoid: 'にもつが下に落ちてしまった',
    noBlocks: '置けるブロックがもうない',
    cantPlace: 'そこには置けない',
    occupied: 'もう何かがあって、置けない',
    nothingToDig: '前にこわすものがない',
    cantDigCargo: 'にもつはこわせない',
    hard: 'かたくてこわせない',
    incomplete: 'プログラムが終わったけど、まだクリアしていない',
    limit: 'くりかえしが終わらないかも（ターンが多すぎる）'
  };

  // その場でできなかっただけの命令は、飛ばして続ける（ロボットは動かない・ターンは使う）
  var MINOR = { bump: 1, bumpCargo: 1, tooHigh: 1, head: 1, noClimbCargo: 1, already: 1, noCargo: 1, nothing: 1, blocked: 1, noBlocks: 1, cantPlace: 1, occupied: 1, nothingToDig: 1, cantDigCargo: 1, hard: 1 };

  var uid = 1;
  function newId() { return 'n' + (uid++); }

  // ['fwd',3] / ['rep',3,[...]] / ['place','below'] の形からノードを作る
  function fromSpec(spec) {
    return spec.map(function (s) {
      var op = s[0], node = { id: newId(), op: op };
      if (op === 'fwd' || op === 'wait') node.n = s[1] || 1;
      else if (op === 'place' || op === 'dig') node.where = s[1] || 'front';
      else if (op === 'rep') { node.n = s[1] || 2; node.body = fromSpec(s[2] || []); }
      return node;
    });
  }
  function toSpec(list) {
    return list.map(function (n) {
      if (n.op === 'fwd' || n.op === 'wait') return [n.op, n.n];
      if (n.op === 'place' || n.op === 'dig') return [n.op, n.where];
      if (n.op === 'rep') return [n.op, n.n, toSpec(n.body)];
      return [n.op];
    });
  }
  function clone(list) { return fromSpec(toSpec(list)); }
  function countBlocks(list) {
    var c = 0;
    list.forEach(function (n) { c += 1; if (n.body) c += countBlocks(n.body); });
    return c;
  }
  function usedOps(list, set) {
    set = set || {};
    list.forEach(function (n) { set[n.op] = 1; if (n.body) usedOps(n.body, set); });
    return set;
  }

  function hval(ch) {
    if (ch === '.' || ch === ' ' || ch == null) return -1;
    var c = ch.charCodeAt(0);
    if (c >= 48 && c <= 57) return c - 48;
    if (c >= 97 && c <= 122) return c - 97 + 10;
    return -1;
  }
  function K(x, y, z) { return x + ',' + y + ',' + z; }

  // ステージから最初の世界を作る
  function load(st) {
    var D = st.h.length, W = st.h[0].length;
    var w = { W: W, D: D, blocks: {}, heights: [], cargos: [], switches: [], targets: [], goal: null, inv: st.inventory || 0 };
    for (var z = 0; z < D; z++) {
      w.heights.push([]);
      for (var x = 0; x < W; x++) {
        var h = hval(st.h[z][x]);
        w.heights[z].push(h);
        var mat = st.m ? st.m[z][x] : 'g';
        for (var y = 0; y < h; y++) {
          var t = mat === 's' ? 'stone' : (y === h - 1 ? 'grass' : 'dirt');
          w.blocks[K(x, y, z)] = t;
        }
      }
    }
    (st.extra || []).forEach(function (e) { w.blocks[K(e[0], e[1], e[2])] = e[3]; });
    function top(x, z) { return w.heights[z][x]; }
    (st.cargos || []).forEach(function (c, i) { w.cargos.push({ id: i, x: c[0], y: top(c[0], c[1]), z: c[1] }); });
    (st.targets || []).forEach(function (c) { w.targets.push({ x: c[0], y: top(c[0], c[1]), z: c[1] }); });
    (st.switches || []).forEach(function (c) { w.switches.push({ x: c[0], y: top(c[0], c[1]), z: c[1], on: false }); });
    if (st.goal) w.goal = { x: st.goal[0], y: top(st.goal[0], st.goal[1]), z: st.goal[1] };
    w.robot = { x: st.start[0], y: top(st.start[0], st.start[1]), z: st.start[1], d: st.start[2] || 0, carry: null };
    return w;
  }

  function breakable(t) { return t === 'grass' || t === 'dirt' || t === 'placed' || t === 'wood'; }

  // プログラムを最後まで動かして、1ターンごとの記録を返す
  function run(st, program) {
    var w = load(st);
    var r = w.robot, records = [], turns = 0, ops = 0, result = null, warnings = [];
    var STOP = {}, SKIP = {};

    function inMap(x, z) { return x >= 0 && z >= 0 && x < w.W && z < w.D; }
    function cargoAt(x, y, z) {
      for (var i = 0; i < w.cargos.length; i++) {
        var c = w.cargos[i];
        if (c.held) continue;
        if (c.x === x && c.y === y && c.z === z) return c;
      }
      return null;
    }
    function block(x, y, z) { return w.blocks[K(x, y, z)]; }
    function solid(x, y, z) { return !!block(x, y, z) || !!cargoAt(x, y, z); }
    // (x,y,z) から落ちて止まる高さ。床がなければ null
    function landY(x, y, z) {
      while (true) {
        if (y - 1 < 0) return null;
        if (solid(x, y - 1, z)) return y;
        y--;
      }
    }
    function pos() { return { x: r.x, y: r.y, z: r.z, d: r.d }; }
    function front() { return { x: r.x + DX[r.d], z: r.z + DZ[r.d] }; }

    function checkClear() {
      var ok = true;
      (st.clear || []).forEach(function (c) {
        if (c === 'goal') ok = ok && w.goal && r.x === w.goal.x && r.y === w.goal.y && r.z === w.goal.z;
        else if (c === 'cargo') ok = ok && w.targets.every(function (t) { var cg = cargoAt(t.x, t.y, t.z); return !!cg; });
        else if (c === 'switch') ok = ok && w.switches.every(function (s) { return s.on; });
      });
      return ok;
    }

    function fail(rec, code) {
      if (MINOR[code]) {
        rec.warn = code; rec.reason = REASONS[code];
        warnings.push({ code: code, reason: REASONS[code], nodeId: rec.nodeId, turn: rec.turn });
        throw SKIP;
      }
      rec.fail = code; rec.reason = REASONS[code];
      result = { status: 'fail', code: code, reason: REASONS[code], nodeId: rec.nodeId };
      throw STOP;
    }

    function turn(node, fn) {
      turns++;
      if (turns > MAX_TURNS) {
        result = { status: 'limit', code: 'limit', reason: REASONS.limit, nodeId: node.id };
        turns--;
        throw STOP;
      }
      var rec = { turn: turns, nodeId: node.id, op: node.op, from: pos(), events: [] };
      records.push(rec);
      try { fn(rec); } catch (e) { if (e !== SKIP) throw e; }
      rec.to = pos();
      // スイッチ
      w.switches.forEach(function (s, i) {
        if (!s.on && s.x === r.x && s.y === r.y && s.z === r.z) { s.on = true; rec.events.push({ type: 'switch', i: i }); }
      });
      if (checkClear()) {
        rec.clear = true;
        result = { status: 'clear' };
        throw STOP;
      }
    }

    // 1マス前へ（前進・平らな所のジャンプ）
    function stepInto(rec, f) {
      r.x = f.x; r.z = f.z;
      var ly = landY(r.x, r.y, r.z);
      if (ly === null) { rec.kind = 'fallVoid'; rec.mid = pos(); fail(rec, 'void'); }
      rec.fall = r.y - ly;
      r.y = ly;
    }

    var exec = {
      fwd1: function (node) {
        turn(node, function (rec) {
          rec.kind = 'move';
          var f = front();
          if (!inMap(f.x, f.z)) fail(rec, 'out');
          if (solid(f.x, r.y, f.z)) fail(rec, cargoAt(f.x, r.y, f.z) ? 'bumpCargo' : 'bump');
          stepInto(rec, f);
        });
      },
      jump: function (node) {
        turn(node, function (rec) {
          rec.kind = 'jump';
          var f = front();
          if (!inMap(f.x, f.z)) fail(rec, 'out');
          if (!solid(f.x, r.y, f.z)) { stepInto(rec, f); return; }
          if (cargoAt(f.x, r.y, f.z)) fail(rec, 'noClimbCargo');
          if (solid(f.x, r.y + 1, f.z)) fail(rec, 'tooHigh');
          if (solid(r.x, r.y + 1, r.z)) fail(rec, 'head');
          r.x = f.x; r.z = f.z; r.y = r.y + 1;
          rec.up = 1;
        });
      },
      right: function (node) { turn(node, function (rec) { rec.kind = 'turn'; r.d = (r.d + 1) % 4; }); },
      left: function (node) { turn(node, function (rec) { rec.kind = 'turn'; r.d = (r.d + 3) % 4; }); },
      wait1: function (node) { turn(node, function (rec) { rec.kind = 'wait'; }); },
      pick: function (node) {
        turn(node, function (rec) {
          rec.kind = 'pick';
          var f = front();
          if (r.carry !== null) fail(rec, 'already');
          var c = inMap(f.x, f.z) ? cargoAt(f.x, r.y, f.z) : null;
          if (!c) fail(rec, 'noCargo');
          c.held = true; r.carry = c.id;
          rec.events.push({ type: 'pick', id: c.id, from: { x: c.x, y: c.y, z: c.z } });
        });
      },
      drop: function (node) {
        turn(node, function (rec) {
          rec.kind = 'drop';
          var f = front();
          if (r.carry === null) fail(rec, 'nothing');
          if (!inMap(f.x, f.z)) fail(rec, 'blocked');
          if (solid(f.x, r.y, f.z)) fail(rec, 'blocked');
          var c = w.cargos[r.carry];
          var ly = landY(f.x, r.y, f.z);
          if (ly === null) {
            rec.events.push({ type: 'dropVoid', id: c.id, to: { x: f.x, y: r.y, z: f.z } });
            fail(rec, 'cargoVoid');
          }
          c.held = false; c.x = f.x; c.y = ly; c.z = f.z; r.carry = null;
          rec.events.push({ type: 'drop', id: c.id, to: { x: c.x, y: c.y, z: c.z }, fall: r.y - ly });
        });
      },
      place: function (node) {
        turn(node, function (rec) {
          rec.kind = 'place';
          var f = front(), y = node.where === 'below' ? r.y - 1 : r.y;
          if (w.inv <= 0) fail(rec, 'noBlocks');
          if (!inMap(f.x, f.z) || y < 0 || y > MAX_Y) fail(rec, 'cantPlace');
          if (solid(f.x, y, f.z)) fail(rec, 'occupied');
          w.blocks[K(f.x, y, f.z)] = 'placed';
          w.inv--;
          rec.events.push({ type: 'place', x: f.x, y: y, z: f.z, block: 'placed', inv: w.inv });
        });
      },
      dig: function (node) {
        turn(node, function (rec) {
          rec.kind = 'dig';
          var f = front(), y = node.where === 'below' ? r.y - 1 : r.y;
          if (!inMap(f.x, f.z) || y < 0) fail(rec, 'nothingToDig');
          if (cargoAt(f.x, y, f.z)) fail(rec, 'cantDigCargo');
          var t = block(f.x, y, f.z);
          if (!t) fail(rec, 'nothingToDig');
          if (!breakable(t)) fail(rec, 'hard');
          delete w.blocks[K(f.x, y, f.z)];
          rec.events.push({ type: 'dig', x: f.x, y: y, z: f.z, block: t });
          // 上にのっていたにもつは落ちる
          var c = cargoAt(f.x, y + 1, f.z);
          if (c) {
            var ly = landY(c.x, c.y, c.z);
            if (ly === null) { rec.events.push({ type: 'dropVoid', id: c.id, to: { x: c.x, y: c.y, z: c.z } }); fail(rec, 'cargoVoid'); }
            rec.events.push({ type: 'cargoFall', id: c.id, from: { x: c.x, y: c.y, z: c.z }, to: { x: c.x, y: ly, z: c.z } });
            c.y = ly;
          }
        });
      }
    };

    function runList(list) {
      for (var i = 0; i < list.length; i++) {
        var node = list[i];
        ops++;
        if (ops > MAX_OPS) { result = { status: 'limit', code: 'limit', reason: REASONS.limit, nodeId: node.id }; throw STOP; }
        if (node.op === 'rep') {
          for (var k = 0; k < node.n; k++) runList(node.body);
        } else if (node.op === 'fwd') {
          for (var s = 0; s < node.n; s++) exec.fwd1(node);
        } else if (node.op === 'wait') {
          for (var s2 = 0; s2 < node.n; s2++) exec.wait1(node);
        } else if (exec[node.op]) {
          exec[node.op](node);
        }
      }
    }

    try {
      if (checkClear()) result = { status: 'clear' };
      else { runList(program); result = { status: 'incomplete', code: 'incomplete', reason: REASONS.incomplete }; }
    } catch (e) {
      if (e !== STOP) throw e;
    }
    result.turns = turns;
    result.blocks = countBlocks(program);
    result.warnings = warnings;
    return { records: records, result: result, world: w };
  }

  // 模範解答から目標値を作る
  var prepared = false;
  function prepare(stages) {
    if (prepared) return;
    prepared = true;
    stages.forEach(function (st) {
      var prog = fromSpec(st.model);
      var res = run(st, prog).result;
      st.target = { blocks: countBlocks(prog), turns: res.turns, ok: res.status === 'clear' };
      var ops = usedOps(prog);
      st.hintOps = Object.keys(ops);
    });
  }

  // 評価
  function grade(st, res) {
    var cleared = res.status === 'clear';
    // できなかった命令があると「みじかい」「はやい」はもらえない（飛ばされた命令を近道に使えないように）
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
    DX: DX, DZ: DZ, OPS: OPS, REASONS: REASONS, MINOR: MINOR,
    fromSpec: fromSpec, toSpec: toSpec, clone: clone, newId: newId,
    countBlocks: countBlocks, usedOps: usedOps, load: load, run: run, prepare: prepare, grade: grade,
    breakable: breakable, key: K
  };
})(typeof window !== 'undefined' ? window : globalThis);
