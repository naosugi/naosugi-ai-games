/* ROBOTS CODE 画面・ブロック編集・保存・遊んだ記録 */
(function () {
  var VERSION = 'v0.2';
  var LS_SAVE = 'robocode_save', LS_LOG = 'robocode_log';
  SIM.prepare(STAGES);
  var BY_ID = {};
  STAGES.forEach(function (s, i) { s.index = i; BY_ID[s.id] = s; });
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 保存 ---------- */
  function defSave() { return { v: 1, st: {}, skip: {}, skin: 'default', unlockAll: false, se: true, bgm: true, speed: 1, seen: {} }; }
  function loadSave() {
    try { var s = JSON.parse(localStorage.getItem(LS_SAVE) || 'null'); if (s && s.v === 1) { var d = defSave(); for (var k in s) d[k] = s[k]; return d; } } catch (e) {}
    return defSave();
  }
  var save = loadSave();
  function writeSave() { try { localStorage.setItem(LS_SAVE, JSON.stringify(save)); } catch (e) {} }
  function sst(id) { return save.st[id] || (save.st[id] = {}); }

  /* ---------- 遊んだ記録 ---------- */
  var logArr = (function () { try { var a = JSON.parse(localStorage.getItem(LS_LOG) || '[]'); if (Array.isArray(a)) return a; } catch (e) {} return []; })();
  function log(ev) {
    ev.t = Date.now(); logArr.push(ev);
    if (logArr.length > 3000) logArr.splice(0, logArr.length - 3000);
    try { localStorage.setItem(LS_LOG, JSON.stringify(logArr)); } catch (e) {}
  }

  /* ---------- ブロックの定義 ---------- */
  var OPDEF = {
    fwd: { label: '前に進む', ico: '⬆', num: true, unit: 'マス' },
    right: { label: '右を向く', ico: '↱' },
    left: { label: '左を向く', ico: '↰' },
    jump: { label: 'ジャンプ', ico: '⤴' },
    pick: { label: '持つ', ico: '✋' },
    drop: { label: 'おろす', ico: '⬇' },
    place: { label: '置く', ico: '🧱', where: true },
    dig: { label: 'こわす', ico: '⛏', where: true },
    wait: { label: '待つ', ico: '⏳', num: true, unit: 'ターン' },
    rep: { label: 'くりかえす', ico: '🔁', num: true, unit: '回' }
  };
  var WHERE = { front: '前', below: '前の下' };
  var ROBOT_NAME = { carrier: '運ぶロボ', builder: '工事ロボ' };
  function range(st, op) {
    var r = (st.ranges && st.ranges[op]) || (op === 'rep' ? [1, 10] : [1, 9]);
    return r;
  }
  function nodeText(n, hideNum) {
    var d = OPDEF[n.op], s = d.label;
    if (d.where) s += '［' + (hideNum ? '？' : WHERE[n.where]) + '］';
    if (d.num) s += ' ' + (hideNum ? '？' : n.n) + (n.op === 'fwd' ? '' : d.unit);
    return s;
  }
  function progText(list, hideNum, ind) {
    ind = ind || '';
    return list.map(function (n) {
      var line = ind + nodeText(n, hideNum);
      if (n.op === 'rep') line += '\n' + (n.body.length ? progText(n.body, hideNum, ind + '　　') : ind + '　　（からっぽ）');
      return line;
    }).join('\n');
  }
  function shortText(list) {
    return list.map(function (n) { return n.op === 'rep' ? nodeText(n) + '{' + shortText(n.body) + '}' : nodeText(n); }).join(' / ');
  }

  /* ---------- 画面きりかえ ---------- */
  var canvas = $('c');
  VIEW.init(canvas);
  var screen = '';
  function show(name) {
    screen = name;
    ['scTitle', 'scSelect', 'scGame'].forEach(function (id) { $(id).classList.toggle('hidden', id !== name); });
    canvas.style.visibility = name === 'scSelect' ? 'hidden' : 'visible';
    VIEW.setInteractive(name === 'scGame');
    $('ver').classList.toggle('hidden', name === 'scGame');
  }
  function toast(msg, ms) {
    var t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.style.opacity = 1;
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.style.opacity = 0; setTimeout(function () { t.classList.add('hidden'); }, 300); }, ms || 1800);
  }
  var modalOnClose = null;
  function modal(html, opt) {
    opt = opt || {};
    $('mbox').innerHTML = html;
    $('modal').classList.remove('hidden');
    $('modal').classList.toggle('center', !!opt.center);
    modalOnClose = opt.onClose || null;
    AUDIO.sfx('open');
  }
  function closeModal() {
    $('modal').classList.add('hidden');
    var f = modalOnClose; modalOnClose = null; if (f) f();
  }
  $('modal').addEventListener('click', function (e) {
    if (e.target === $('modal')) closeModal();
    var b = e.target.closest('[data-act]');
    if (b && modalActs[b.dataset.act]) { AUDIO.sfx('tap'); modalActs[b.dataset.act](b); }
  });
  var modalActs = {};

  /* ---------- タイトル ---------- */
  var TITLE_STAGE = {
    id: 'title', robot: 'carrier',
    h: ['..1111..', '.122221.', '11233211', '12344321', '12344321', '11233211', '.122221.', '..1111..'],
    start: [2, 5, 1], goal: [4, 3], cargos: [[5, 5]], clear: []
  };
  function anyProgress() { for (var k in save.st) if (save.st[k].p) return true; return false; }
  function showTitle() {
    show('scTitle');
    VIEW.setRobotSkin(save.skin);
    var w = SIM.load(TITLE_STAGE);
    VIEW.build(TITLE_STAGE, w, { title: true, skin: 'grass', extraRobots: [{ type: 'builder', x: 5, y: w.heights[2][5], z: 2, d: 3 }] });
    VIEW.setHost($('scTitle'));
    $('tStart').textContent = anyProgress() ? 'つづきから' : 'はじめる';
    AUDIO.playBgm('title');
  }
  $('tStart').addEventListener('click', function () { AUDIO.sfx('tap'); showSelect(); });
  $('tSet').addEventListener('click', openSettings);

  /* ---------- ステージ選択 ---------- */
  function passed(id) { var s = save.st[id]; return !!(s && s.p); }
  function unlocked(st) { return save.unlockAll || st.index === 0 || passed(STAGES[st.index - 1].id); }
  function currentStage() {
    for (var i = 0; i < STAGES.length; i++) if (!passed(STAGES[i].id)) return STAGES[i];
    return STAGES[STAGES.length - 1];
  }
  function showSelect() {
    show('scSelect');
    VIEW.stopTitle();
    AUDIO.playBgm('title');
    var cur = currentStage(), h = '';
    CHAPTERS.forEach(function (c) {
      var band = c.skin === 'forest' ? 'linear-gradient(90deg,#2f8a4a,#7dcf6a)' : 'linear-gradient(90deg,#5cc04a,#bfe86a)';
      h += '<div class="chap"><h2>' + c.ch + '章 ' + esc(c.name) + '<small>' + esc(c.sub) + '</small></h2><div class="band" style="background:' + band + '"></div><div class="tiles">';
      STAGES.filter(function (s) { return s.ch === c.ch; }).forEach(function (s) {
        var ss = save.st[s.id] || {}, lock = !unlocked(s);
        h += '<button class="tile' + (s.challenge ? ' chal' : '') + (lock ? ' lock' : '') + (s === cur ? ' cur' : '') + '" data-st="' + s.id + '">' +
          '<div class="no">' + s.id + '</div><div class="nm">' + esc(s.name.replace('チャレンジ：', '🏆')) + '</div>' +
          '<div class="bdg"><i class="c' + (ss.c ? ' on' : '') + '">✓</i><i class="s' + (ss.s ? ' on' : '') + '">◆</i><i class="f' + (ss.f ? ' on' : '') + '">⚡</i></div></button>';
      });
      h += '</div></div>';
    });
    h += '<div class="chap" style="text-align:center;font-size:13px;color:#4a5a86">試作版は2章までです。3章「ぶき」から先は、遊んだようすを見ながら作っていきます。<br>✓クリア　◆みじかい（ブロックが少ない）　⚡はやい（ターンが少ない）</div>';
    $('sList').innerHTML = h;
    var curEl = $('sList').querySelector('.tile.cur');
    if (curEl) setTimeout(function () { curEl.scrollIntoView({ block: 'center' }); }, 30);
  }
  $('sList').addEventListener('click', function (e) {
    var t = e.target.closest('.tile'); if (!t) return;
    var st = BY_ID[t.dataset.st];
    if (!unlocked(st)) { AUDIO.sfx('nope'); toast('前のステージをクリアすると開くよ'); return; }
    AUDIO.sfx('tap'); openStage(st.id);
  });
  $('sBack').addEventListener('click', function () { AUDIO.sfx('tap'); showTitle(); });
  $('sSet').addEventListener('click', openSettings);
  $('sSkin').addEventListener('click', openSkins);

  /* ---------- ゲーム ---------- */
  var G = { st: null, prog: [], sel: { p: null, i: 0 }, undo: [], redo: [], cur: '[]', running: false, step: false, stopReq: false, busy: false, records: null, idx: 0, result: null, dirty: false, range: false, ra: null, rb: null, t0: 0, runs: 0 };
  var gView = $('gView'), gProg = $('gProg');
  if (window.ResizeObserver) new ResizeObserver(function () { if (screen === 'scGame' || screen === 'scTitle') VIEW.resize(); }).observe(gView);
  if (window.ResizeObserver) new ResizeObserver(function () { if (screen === 'scTitle') VIEW.resize(); }).observe($('scTitle'));

  function chapterOf(st) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].ch === st.ch) return CHAPTERS[i]; return CHAPTERS[0]; }
  function openStage(id) {
    var st = BY_ID[id];
    G.st = st;
    var ss = sst(id);
    var spec = ss.last || st.initial || [];
    G.prog = SIM.fromSpec(spec);
    G.cur = JSON.stringify(SIM.toSpec(G.prog));
    G.undo = []; G.redo = []; G.range = false; G.ra = G.rb = null;
    G.sel = { p: null, i: G.prog.length };
    G.runs = 0; G.t0 = Date.now();
    show('scGame');
    VIEW.setRobotSkin(save.skin);
    VIEW.stopTitle();
    VIEW.setHost(gView);
    resetWorld(true);
    $('gName').innerHTML = esc(st.id + ' ' + st.name) + '<small>' + chapterOf(st).ch + '章 ' + esc(chapterOf(st).name) + '</small>';
    $('gRobotName').textContent = '🤖 ' + ROBOT_NAME[st.robot];
    renderGoals(); renderPalette(); renderProg(); setRunUI(false);
    $('bSpeed').textContent = '×' + save.speed;
    $('vCut').classList.toggle('on', VIEW.isCutaway());
    $('pRange').classList.remove('on');
    $('pRange').classList.toggle('hidden', st.palette.indexOf('rep') < 0);
    $('bRun').classList.toggle('pulse', !save.seen.ran);
    showBubble('<b>' + esc(st.id + ' ' + st.name) + '</b><br>' + esc(st.intro), 'info', [{ t: 'OK', act: 'close' }]);
    log({ e: 'start', s: id });
    AUDIO.playBgm(chapterOf(st).skin);
  }
  function resetWorld(first) {
    var w = SIM.load(G.st);
    VIEW.build(G.st, w, { skin: chapterOf(G.st).skin });
    G.dirty = false;
    renderInfo(w.robot.y, w.inv, null);
    if (!first) clearMarks();
  }
  function renderInfo(h, inv, turn) {
    var s = '<span class="chip">高さ ' + h + '</span>';
    if (G.st.inventory) s += '<span class="chip">置けるブロック のこり ' + inv + '</span>';
    if (turn != null) s += '<span class="chip">ターン ' + turn + '</span>';
    $('gInfo').innerHTML = s;
  }
  function renderGoals() {
    var st = G.st, ss = sst(st.id);
    $('gGoals').innerHTML =
      '<div class="goal' + (ss.s ? ' on' : '') + (st.required === 'short' ? ' req' : '') + '">◆みじかい<b>' + st.target.blocks + 'こ</b></div>' +
      '<div class="goal' + (ss.f ? ' on' : '') + '">⚡はやい<b>' + st.target.turns + 'ターン</b></div>';
  }
  function renderPalette() {
    $('gPalette').innerHTML = G.st.palette.map(function (op) {
      var d = OPDEF[op];
      var extra = d.where ? '［前］' : '';
      return '<button class="blk op-' + op + '" data-op="' + op + '"><span class="ico">' + d.ico + '</span>' + d.label + extra + '</button>';
    }).join('');
  }

  /* ---------- プログラムの表示 ---------- */
  function renderProg() {
    gProg.innerHTML = renderList(G.prog, null);
    $('gCount').textContent = 'ブロック' + SIM.countBlocks(G.prog) + 'こ・めやす' + G.st.target.blocks + 'こ';
    $('pUndo').disabled = !G.undo.length; $('pRedo').disabled = !G.redo.length;
    var sel = gProg.querySelector('.slot.sel');
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  }
  function renderList(list, pid) {
    var h = '';
    for (var i = 0; i <= list.length; i++) {
      var isSel = G.sel.p === pid && G.sel.i === i;
      var hint = (pid === null && list.length === 0) ? ' empty-hint' : '';
      h += '<div class="slot' + (isSel ? ' sel' : '') + hint + '" data-p="' + (pid || '') + '" data-i="' + i + '"></div>';
      if (i < list.length) h += nodeHtml(list[i]);
    }
    return h;
  }
  function numSelect(n, op) {
    var r = range(G.st, op), h = '<select data-id="' + n.id + '" data-k="n" aria-label="数">';
    var hi = Math.max(r[1], n.n);
    for (var v = r[0]; v <= hi; v++) h += '<option value="' + v + '"' + (v === n.n ? ' selected' : '') + '>' + v + '</option>';
    return h + '</select>';
  }
  function whereSelect(n) {
    return '<select data-id="' + n.id + '" data-k="where" aria-label="場所">' +
      '<option value="front"' + (n.where === 'front' ? ' selected' : '') + '>前</option>' +
      '<option value="below"' + (n.where === 'below' ? ' selected' : '') + '>前の下</option></select>';
  }
  function nodeHtml(n) {
    var d = OPDEF[n.op];
    var inner = '<span class="ico">' + d.ico + '</span><span>' + d.label + '</span>';
    if (d.where) inner += whereSelect(n);
    if (d.num) inner += numSelect(n, n.op) + (n.op === 'fwd' ? '' : '<span class="num">' + d.unit + '</span>');
    var cls = 'blk op-' + n.op + markCls(n.id);
    if (n.op === 'rep') {
      return '<div class="rep"><div class="' + cls + '" data-id="' + n.id + '">' + inner + '</div><div class="body">' + renderList(n.body, n.id) + '</div><div class="foot"></div></div>';
    }
    return '<div class="' + cls + '" data-id="' + n.id + '">' + inner + '</div>';
  }
  var marks = {};
  var warnSet = {};
  function markCls(id) {
    var c = marks[id] ? ' ' + marks[id] : '';
    if (warnSet[id]) c += ' warn' + (warnSet[id] === 1 ? ' warn1' : '');
    return c;
  }
  function addWarn(id) {
    if (warnSet[id]) return;
    var first = !Object.keys(warnSet).length;
    warnSet[id] = first ? 1 : 2;
    var el = gProg.querySelector('.blk[data-id="' + id + '"]');
    if (el) { el.classList.add('warn'); if (first) el.classList.add('warn1'); }
  }
  function setMark(id, cls) {
    gProg.querySelectorAll('.blk.' + cls).forEach(function (el) { el.classList.remove(cls); });
    for (var k in marks) if (marks[k] === cls) delete marks[k];
    if (!id) return;
    marks[id] = cls;
    var el = gProg.querySelector('.blk[data-id="' + id + '"]');
    if (el) { el.classList.add(cls); el.scrollIntoView({ block: 'nearest' }); }
  }
  function clearMarks() { marks = {}; warnSet = {}; gProg.querySelectorAll('.blk.run,.blk.err,.blk.pick1,.blk.inrange,.blk.warn').forEach(function (el) { el.classList.remove('run', 'err', 'pick1', 'inrange', 'warn', 'warn1'); }); }

  /* ---------- ノードの検索と編集 ---------- */
  function listOf(pid) {
    if (!pid) return G.prog;
    var f = find(pid); return f ? f.node.body : G.prog;
  }
  function find(id, list, pid) {
    list = list || G.prog; pid = pid || null;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.id === id) return { node: n, list: list, index: i, pid: pid };
      if (n.body) { var r = find(id, n.body, n.id); if (r) return r; }
    }
    return null;
  }
  function commit(fn, sound) {
    var before = G.cur;
    fn();
    var after = JSON.stringify(SIM.toSpec(G.prog));
    if (after === before) { renderProg(); return; }
    G.undo.push(before); if (G.undo.length > 60) G.undo.shift();
    G.redo = [];
    G.cur = after;
    afterEdit();
    if (sound) AUDIO.sfx(sound);
  }
  function afterEdit() {
    if (G.dirty) resetWorld();
    clearMarks();
    hideBubble();
    var ss = sst(G.st.id); ss.last = SIM.toSpec(G.prog); writeSave();
    renderProg();
  }
  function restoreSpec(specStr) {
    // id は新しく振り直す。選択位置は一番最後へ
    G.prog = SIM.fromSpec(JSON.parse(specStr));
    G.cur = specStr;
    G.sel = { p: null, i: G.prog.length };
    afterEdit();
  }
  function newNode(op) {
    var n = { id: SIM.newId(), op: op };
    if (op === 'fwd' || op === 'wait') n.n = 1;
    if (op === 'rep') { n.n = 2; n.body = []; }
    if (op === 'place' || op === 'dig') n.where = 'front';
    return n;
  }
  function insertOp(op) {
    if (G.running) return;
    var n = newNode(op);
    commit(function () {
      var list = listOf(G.sel.p), i = Math.min(G.sel.i, list.length);
      list.splice(i, 0, n);
      if (op === 'rep') G.sel = { p: n.id, i: 0 };
      else G.sel = { p: G.sel.p, i: i + 1 };
    }, 'add');
  }

  /* ---------- タップ操作 ---------- */
  $('gPalette').addEventListener('click', function (e) {
    var b = e.target.closest('[data-op]'); if (!b) return;
    if (G.range) { exitRange(); }
    insertOp(b.dataset.op);
  });
  gProg.addEventListener('click', function (e) {
    if (G.running) return;
    if (e.target.closest('select')) return;
    var slot = e.target.closest('.slot');
    if (slot) {
      G.sel = { p: slot.dataset.p || null, i: +slot.dataset.i };
      AUDIO.sfx('select'); renderProg(); return;
    }
    var blk = e.target.closest('.blk[data-id]');
    if (!blk) return;
    if (G.range) { rangePick(blk.dataset.id); return; }
    openBlockMenu(blk.dataset.id);
  });
  gProg.addEventListener('change', function (e) {
    var s = e.target.closest('select'); if (!s) return;
    var f = find(s.dataset.id); if (!f) return;
    var v = s.dataset.k === 'n' ? +s.value : s.value;
    commit(function () { f.node[s.dataset.k] = v; }, 'select');
  });

  function openBlockMenu(id) {
    var f = find(id); if (!f) return;
    var n = f.node, hasRep = G.st.palette.indexOf('rep') >= 0;
    var h = '<h3>' + OPDEF[n.op].ico + ' ' + esc(nodeText(n)) + '</h3><div class="mlist">';
    h += '<button class="btn red" data-act="bDel">🗑 消す</button>';
    h += '<div class="mrow" style="margin:0"><button class="btn" data-act="bUp">▲ 上へ</button><button class="btn" data-act="bDown">▼ 下へ</button></div>';
    if (hasRep) h += '<button class="btn" data-act="bWrap">🔁 くりかえすで囲む</button>';
    if (f.pid) h += '<button class="btn" data-act="bOut">↖ くりかえすの外に出す</button>';
    if (n.op === 'rep') h += '<button class="btn" data-act="bUnwrap">📤 中身だけ残して、くりかえすを消す</button>';
    h += '<button class="btn" data-act="bCopy">⧉ コピーして下に入れる</button>';
    h += '<button class="btn" data-act="bAfter">▶ このブロックの後ろに入れる</button>';
    h += '<button class="btn ghost" data-act="close">とじる</button></div>';
    modalActs.bDel = function () { closeModal(); commit(function () { var g = find(id); g.list.splice(g.index, 1); G.sel = { p: g.pid, i: g.index }; }, 'del'); };
    modalActs.bUp = function () {
      closeModal(); commit(function () {
        var g = find(id);
        if (g.index > 0) { var t = g.list[g.index - 1]; g.list[g.index - 1] = g.node; g.list[g.index] = t; }
        else if (g.pid) { var p = find(g.pid); g.list.splice(g.index, 1); p.list.splice(p.index, 0, g.node); }
      }, 'select');
    };
    modalActs.bDown = function () {
      closeModal(); commit(function () {
        var g = find(id);
        if (g.index < g.list.length - 1) { var t = g.list[g.index + 1]; g.list[g.index + 1] = g.node; g.list[g.index] = t; }
        else if (g.pid) { var p = find(g.pid); g.list.splice(g.index, 1); p.list.splice(p.index + 1, 0, g.node); }
      }, 'select');
    };
    modalActs.bWrap = function () { closeModal(); wrapRange(id, id); };
    modalActs.bOut = function () {
      closeModal(); commit(function () {
        var g = find(id), p = find(g.pid);
        g.list.splice(g.index, 1); p.list.splice(p.index + 1, 0, g.node);
        G.sel = { p: p.pid, i: p.index + 2 };
      }, 'select');
    };
    modalActs.bUnwrap = function () {
      closeModal(); commit(function () {
        var g = find(id); var body = g.node.body;
        Array.prototype.splice.apply(g.list, [g.index, 1].concat(body));
        G.sel = { p: g.pid, i: g.index + body.length };
      }, 'del');
    };
    modalActs.bCopy = function () {
      closeModal(); commit(function () {
        var g = find(id); var c = SIM.clone([g.node])[0];
        g.list.splice(g.index + 1, 0, c); G.sel = { p: g.pid, i: g.index + 2 };
      }, 'add');
    };
    modalActs.bAfter = function () { closeModal(); var g = find(id); G.sel = { p: g.pid, i: g.index + 1 }; renderProg(); };
    modalActs.close = closeModal;
    modal(h);
  }
  function wrapRange(aId, bId) {
    commit(function () {
      var a = find(aId), b = find(bId);
      if (!a || !b || a.list !== b.list) return;
      var i0 = Math.min(a.index, b.index), i1 = Math.max(a.index, b.index);
      var items = a.list.splice(i0, i1 - i0 + 1);
      var r = newNode('rep'); r.body = items;
      a.list.splice(i0, 0, r);
      G.sel = { p: a.pid, i: i0 + 1 };
    }, 'add');
  }

  /* まとめてえらぶ */
  $('pRange').addEventListener('click', function () {
    if (G.running) return;
    if (G.range) { exitRange(); return; }
    G.range = true; G.ra = G.rb = null;
    $('pRange').classList.add('on');
    AUDIO.sfx('select');
    showBubble('まとめたいブロックの<b>さいしょ</b>と<b>さいご</b>をタップしてね。', 'info', [{ t: 'やめる', act: 'rangeOff' }]);
  });
  function exitRange() { G.range = false; G.ra = G.rb = null; $('pRange').classList.remove('on'); clearMarks(); hideBubble(); }
  function rangePick(id) {
    AUDIO.sfx('select');
    if (!G.ra) { G.ra = id; marks[id] = 'pick1'; renderProg(); return; }
    var a = find(G.ra), b = find(id);
    if (a.list !== b.list) { toast('同じならびの中でえらんでね'); return; }
    var i0 = Math.min(a.index, b.index), i1 = Math.max(a.index, b.index);
    marks = {};
    for (var i = i0; i <= i1; i++) marks[a.list[i].id] = 'inrange';
    renderProg();
    var aid = a.list[i0].id, bid = a.list[i1].id, cnt = i1 - i0 + 1;
    var h = '<h3>' + cnt + 'このブロックをえらんだよ</h3><div class="mlist">';
    if (G.st.palette.indexOf('rep') >= 0) h += '<button class="btn green" data-act="rWrap">🔁 くりかえすで囲む</button>';
    h += '<button class="btn red" data-act="rDel">🗑 まとめて消す</button><button class="btn ghost" data-act="rOff">やめる</button></div>';
    modalActs.rWrap = function () { closeModal(); exitRange(); wrapRange(aid, bid); };
    modalActs.rDel = function () {
      closeModal(); exitRange();
      commit(function () { var g = find(aid); g.list.splice(g.index, cnt); G.sel = { p: g.pid, i: g.index }; }, 'del');
    };
    modalActs.rOff = function () { closeModal(); exitRange(); renderProg(); };
    modal(h);
  }

  $('pUndo').addEventListener('click', function () {
    if (G.running || !G.undo.length) return;
    G.redo.push(G.cur); restoreSpec(G.undo.pop()); AUDIO.sfx('del');
  });
  $('pRedo').addEventListener('click', function () {
    if (G.running || !G.redo.length) return;
    G.undo.push(G.cur); restoreSpec(G.redo.pop()); AUDIO.sfx('add');
  });

  /* ---------- 吹き出し ---------- */
  var bubbleActs = {
    close: hideBubble,
    rangeOff: exitRange,
    hint: function () { openHint(); },
    reset: function () { resetWorld(); hideBubble(); }
  };
  function showBubble(html, cls, acts) {
    var b = $('bubble');
    var a = (acts || []).map(function (x) { return '<button class="btn' + (x.cls ? ' ' + x.cls : '') + '" data-bact="' + x.act + '">' + x.t + '</button>'; }).join('');
    b.className = cls || '';
    b.innerHTML = html + (a ? '<div class="bact">' + a + '</div>' : '');
  }
  function hideBubble() { $('bubble').classList.add('hidden'); }
  $('bubble').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bact]'); if (!b) return;
    AUDIO.sfx('tap'); (bubbleActs[b.dataset.bact] || hideBubble)();
  });

  /* ---------- 実行 ---------- */
  function setRunUI(on) {
    G.running = on;
    gProg.classList.toggle('locked', on);
    $('gPalette').classList.toggle('locked', on);
    ['pUndo', 'pRedo', 'pRange', 'pHint'].forEach(function (id) { $(id).disabled = on; });
    $('bReset').disabled = on && !G.step;
    if (!on) { $('pUndo').disabled = !G.undo.length; $('pRedo').disabled = !G.redo.length; }
    $('bRun').innerHTML = on && !G.step ? '■ 止める' : '▶ 実行';
    $('bRun').className = 'btn ' + (on && !G.step ? 'red' : 'green');
    gView.classList.toggle('big', on);
  }
  function startRun(stepMode) {
    if (!G.prog.length) { AUDIO.sfx('nope'); toast('下のブロックをタップして、プログラムを作ろう'); return false; }
    if (G.range) exitRange();
    if (G.dirty) resetWorld();
    clearMarks(); hideBubble();
    var out = SIM.run(G.st, G.prog);
    G.records = out.records; G.result = out.result; G.idx = 0;
    G.step = stepMode; G.stopReq = false; G.dirty = true; G.busy = false;
    G.tok = ++TOK;
    G.runs++;
    if (!save.seen.ran) { save.seen.ran = 1; writeSave(); $('bRun').classList.remove('pulse'); }
    setRunUI(true);
    AUDIO.sfx('run');
    return true;
  }
  var TOK = 0;
  var KIND_SFX = { move: 'step', jump: 'jump', turn: 'turn', pick: 'pick', drop: 'drop', place: 'place', dig: 'dig', wait: 'tap', fallVoid: 'fall' };
  function playNext() {
    if (G.busy) return;
    if (G.idx >= G.records.length) { finishRun(); return; }
    var rec = G.records[G.idx++];
    G.busy = true;
    setMark(rec.nodeId, 'run');
    if (rec.warn) { addWarn(rec.nodeId); AUDIO.sfx('nope'); }
    else if (rec.fail && rec.kind !== 'fallVoid') AUDIO.sfx(rec.kind === 'move' || rec.kind === 'jump' ? 'land' : 'nope');
    else AUDIO.sfx(KIND_SFX[rec.kind] || 'tap');
    if (rec.fall > 0) setTimeout(function () { AUDIO.sfx('land'); }, 360 / save.speed);
    if (rec.events.some(function (e) { return e.type === 'switch'; })) setTimeout(function () { AUDIO.sfx('sw'); }, 220 / save.speed);
    var myTok = G.tok;
    VIEW.play(rec, save.speed).then(function () {
      if (myTok !== G.tok) return;
      G.busy = false;
      var p = VIEW.getRobotPos();
      var inv = G.st.inventory ? lastInv(G.idx) : 0;
      renderInfo(p.y, inv, rec.turn);
      if (G.idx >= G.records.length) { finishRun(); return; }
      if (G.stopReq) { stopRun(); return; }
      if (!G.step) setTimeout(playNext, 40 / save.speed);
    });
  }
  function lastInv(idx) {
    var inv = G.st.inventory || 0;
    for (var i = 0; i < idx; i++) G.records[i].events.forEach(function (e) { if (e.type === 'place') inv = e.inv; });
    return inv;
  }
  function stopRun() {
    setRunUI(false); setMark(null, 'run');
    log({ e: 'run', s: G.st.id, r: 'stop', b: SIM.countBlocks(G.prog), tu: G.idx });
    showBubble('止めたよ。', 'info', [{ t: '最初にもどす', act: 'reset' }, { t: 'OK', act: 'close' }]);
  }
  function warnInfo(ev, res) {
    if (res.warnings && res.warnings.length) { ev.w = res.warnings.length; ev.wc = res.warnings[0].code; }
    return ev;
  }
  function warnLine(res, top) {
    var ws = res.warnings || [];
    if (!ws.length) return '';
    return (top ? '' : '<br>') + 'うまくできなかった命令が<b>' + ws.length + 'こ</b>あったよ。さいしょは「' + esc(ws[0].reason) + '」（黄色のブロック）。';
  }
  function finishRun() {
    var res = G.result, st = G.st;
    setRunUI(false);
    setMark(null, 'run');
    var b = SIM.countBlocks(G.prog);
    if (res.status === 'clear') {
      var gr = SIM.grade(st, res), ss = sst(st.id);
      var newB = { c: gr.clear && !ss.c, s: gr.short && !ss.s, f: gr.fast && !ss.f };
      var wasPassed = !!ss.p;
      if (gr.clear) ss.c = 1; if (gr.short) ss.s = 1; if (gr.fast) ss.f = 1;
      if (gr.passed) ss.p = 1;
      if (gr.clean && (ss.bb == null || res.blocks < ss.bb)) { ss.bb = res.blocks; ss.best = SIM.toSpec(G.prog); }
      if (gr.clean && (ss.bt == null || res.turns < ss.bt)) ss.bt = res.turns;
      writeSave();
      log(warnInfo({ e: 'run', s: st.id, r: 'clear', b: res.blocks, tu: res.turns, sh: gr.short ? 1 : 0, fa: gr.fast ? 1 : 0, ps: gr.passed ? 1 : 0, prog: shortText(G.prog) }, res));
      if (gr.passed && !wasPassed) log({ e: 'pass', s: st.id, dur: Date.now() - G.t0 });
      AUDIO.sfx('clear');
      VIEW.celebrate().then(function () { setTimeout(function () { showResult(res, gr, newB, wasPassed); }, 250); });
      renderGoals();
    } else {
      log(warnInfo({ e: 'run', s: st.id, r: res.status, c: res.code, b: b, tu: res.turns, prog: shortText(G.prog) }, res));
      if (res.status === 'fail') {
        setMark(res.nodeId, 'err');
        AUDIO.sfx('fail');
        showBubble('⚠ <b>' + esc(res.reason) + '</b><br>赤くなったブロックを見なおそう。' + warnLine(res), 'warn', [{ t: '最初にもどす', act: 'reset' }, { t: '💡 ヒント', act: 'hint' }]);
      } else if (res.status === 'limit') {
        setMark(res.nodeId, 'err');
        AUDIO.sfx('fail');
        showBubble('⚠ <b>' + esc(res.reason) + '</b>', 'warn', [{ t: '最初にもどす', act: 'reset' }]);
      } else {
        AUDIO.sfx('nope');
        showBubble('🤔 <b>' + esc(res.reason) + '</b><br>' + (res.warnings.length ? warnLine(res, true) : 'ブロックをたして、つづきを作ろう。'), 'info', [{ t: '最初にもどす', act: 'reset' }, { t: '💡 ヒント', act: 'hint' }]);
      }
    }
  }
  $('bRun').addEventListener('click', function () {
    if (G.running) {
      if (G.step) { G.step = false; setRunUI(true); playNext(); }
      else { G.stopReq = true; }
      return;
    }
    if (startRun(false)) playNext();
  });
  $('bStep').addEventListener('click', function () {
    if (G.running) {
      if (!G.step) { G.step = true; setRunUI(true); return; }
      playNext(); return;
    }
    if (startRun(true)) playNext();
  });
  $('bSpeed').addEventListener('click', function () {
    save.speed = save.speed === 1 ? 2 : save.speed === 2 ? 4 : 1; writeSave();
    $('bSpeed').textContent = '×' + save.speed; AUDIO.sfx('tap');
  });
  $('bReset').addEventListener('click', function () {
    if (G.running) {
      if (!G.step || G.busy) return;
      G.tok = ++TOK; setRunUI(false); setMark(null, 'run');
      log({ e: 'run', s: G.st.id, r: 'stop', b: SIM.countBlocks(G.prog), tu: G.idx });
    }
    AUDIO.sfx('tap'); resetWorld(); hideBubble();
  });
  $('vRotL').addEventListener('click', function () { AUDIO.sfx('turn'); VIEW.rotate(-1); });
  $('vRotR').addEventListener('click', function () { AUDIO.sfx('turn'); VIEW.rotate(1); });
  $('vCut').addEventListener('click', function () { var on = !VIEW.isCutaway(); VIEW.setCutaway(on); $('vCut').classList.toggle('on', on); AUDIO.sfx('tap'); toast(on ? 'ロボットより上のブロックを消したよ' : 'ぜんぶ表示'); });
  $('gBack').addEventListener('click', function () {
    if (G.running) { G.stopReq = true; G.step = false; }
    AUDIO.sfx('tap'); leaveStage(); showSelect();
  });
  function leaveStage() {
    if (!G.st) return;
    log({ e: 'leave', s: G.st.id, dur: Date.now() - G.t0, ps: passed(G.st.id) ? 1 : 0 });
    G.tok = ++TOK; G.running = false; G.busy = false; G.step = false;
    setRunUI(false);
  }

  /* ---------- 結果 ---------- */
  function showResult(res, gr, newB, wasPassed) {
    var st = G.st;
    var items = [
      { k: 'c', on: gr.clear, n: newB.c, em: '✓', t: 'クリア', v: res.blocks + 'こ・' + res.turns + 'ターン' },
      { k: 's', on: gr.short, n: newB.s, em: '◆', t: 'みじかい', v: 'ブロック' + st.target.blocks + 'こ以内' },
      { k: 'f', on: gr.fast, n: newB.f, em: '⚡', t: 'はやい', v: st.target.turns + 'ターン以内' }
    ];
    var h = '<h3>' + (gr.passed ? '🎉 クリア！' : 'クリア！ でも…') + '</h3>';
    h += '<div class="result-badges">' + items.map(function (it) {
      return '<div class="rb ' + it.k + (it.on ? ' on' : '') + '" data-k="' + it.k + '"><div class="em">' + it.em + '</div><div class="t">' + it.t + (it.n ? ' NEW' : '') + '</div><div class="v">' + it.v + '</div></div>';
    }).join('') + '</div>';
    var ss = sst(st.id);
    if (!gr.clean) h += '<p>⚠ うまくできなかった命令が<b>' + res.warnings.length + 'こ</b>あったので、「みじかい」「はやい」バッジはもらえないよ。黄色のブロックを見なおそう（さいしょは「' + esc(res.warnings[0].reason) + '」）。</p>';
    if (!gr.passed) {
      if (gr.clean) h += '<p>このステージは<b>「みじかい」バッジ</b>が必要。ブロックを<b>' + st.target.blocks + 'こ以内</b>にしてみよう（今は' + res.blocks + 'こ）。</p>';
      else h += '<p>このステージは<b>「みじかい」バッジ</b>が必要。うまくできなかった命令をなくして、ブロックを<b>' + st.target.blocks + 'こ以内</b>にしよう。</p>';
      var canSkip = !save.skip[st.ch] && G.runs >= 3;
      h += '<div class="mrow"><button class="btn primary" data-act="close">なおす</button><button class="btn" data-act="rHint">💡 ヒント</button></div>';
      if (canSkip) h += '<div class="mrow"><button class="btn ghost" data-act="rSkip">とばして次へ（' + st.ch + '章で1回だけ）</button></div>';
    } else {
      if (gr.clean && !gr.short) h += '<p class="small">ブロックを' + st.target.blocks + 'こ以内にすると「みじかい」バッジ。</p>';
      else if (gr.clean && !gr.fast) h += '<p class="small">' + st.target.turns + 'ターン以内で「はやい」バッジ。</p>';
      var next = STAGES[st.index + 1];
      h += '<div class="mrow">' + (next ? '<button class="btn primary" data-act="rNext">つぎへ ▶</button>' : '<button class="btn primary" data-act="rList">ステージ一覧へ</button>') +
        '<button class="btn" data-act="close">もう一度</button></div>';
      if (next) h += '<div class="mrow"><button class="btn ghost" data-act="rList">ステージ一覧</button></div>';
    }
    // スキンの解放
    var unlockMsg = '';
    if (gr.passed && !wasPassed && st.id === '1-6' && !save.seen.sakura) {
      save.seen.sakura = 1; writeSave();
      unlockMsg = '<p style="text-align:center;background:#3a1d33;border-radius:12px;padding:8px">🎀 きせかえ「さくら」が使えるようになった！<br><span class="small">ステージ一覧の 🎨 から変えられるよ</span></p>';
    }
    if (gr.passed && !wasPassed && !STAGES[st.index + 1]) unlockMsg += '<p style="text-align:center">試作版のステージはここまで！ あそんでくれてありがとう。</p>';
    h += unlockMsg;
    modalActs.rNext = function () { closeModal(); leaveStage(); openStage(STAGES[st.index + 1].id); };
    modalActs.rList = function () { closeModal(); leaveStage(); showSelect(); };
    modalActs.rHint = function () { closeModal(); openHint(); };
    modalActs.rSkip = function () {
      save.skip[st.ch] = st.id; ss.p = 1; ss.skipped = 1; writeSave();
      log({ e: 'skip', s: st.id });
      closeModal(); toast('とばしたよ。あとでまた挑戦できるよ');
      var next = STAGES[st.index + 1]; leaveStage();
      if (next) openStage(next.id); else showSelect();
    };
    modalActs.close = closeModal;
    modal(h, { center: true });
    var delay = 150;
    items.forEach(function (it) {
      if (!it.n) return;
      setTimeout(function () { var el = $('mbox').querySelector('.rb[data-k="' + it.k + '"]'); if (el) el.classList.add('got'); AUDIO.sfx('badge'); }, delay);
      delay += 260;
    });
    if (unlockMsg && save.seen.sakura) setTimeout(function () { AUDIO.sfx('unlock'); }, delay + 100);
  }

  /* ---------- ヒント ---------- */
  function openHint() {
    if (G.running) return;
    var st = G.st, ss = sst(st.id), lv = ss.h || 0;
    var model = SIM.fromSpec(st.model);
    function body() {
      var h = '<h3>💡 ヒント</h3>';
      if (lv >= 1) h += '<p><b>ヒント1：使うブロック</b></p><div class="mrow" style="margin-top:4px">' + st.hintOps.map(function (op) { return '<span class="blk op-' + op + '" style="font-size:13px;min-height:32px">' + OPDEF[op].ico + ' ' + OPDEF[op].label + '</span>'; }).join('') + '</div>';
      if (lv >= 2) h += '<p><b>ヒント2：形（？は自分で考えよう）</b></p><div class="code">' + esc(progText(model, true)) + '</div>';
      if (lv >= 3) h += '<p><b>ヒント3：答え</b></p><div class="code">' + esc(progText(model, false)) + '</div>';
      if (lv < 3) h += '<div class="mrow"><button class="btn primary" data-act="hMore">ヒント' + (lv + 1) + 'を見る</button><button class="btn ghost" data-act="close">とじる</button></div>';
      else h += '<div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
      if (lv === 0) h += '<p class="small">ヒントは3つ。少しずつ見よう。</p>';
      return h;
    }
    modalActs.hMore = function () {
      lv++; ss.h = Math.max(ss.h || 0, lv); writeSave();
      log({ e: 'hint', s: st.id, lv: lv });
      $('mbox').innerHTML = body();
    };
    modalActs.close = closeModal;
    modal(body());
  }
  $('pHint').addEventListener('click', function () { AUDIO.sfx('tap'); openHint(); });

  /* ---------- きせかえ ---------- */
  function openSkins() {
    AUDIO.sfx('tap');
    var skins = [
      { id: 'default', name: 'いつもの', col: ['#3aa0ff', '#ffc93c'], ok: true },
      { id: 'sakura', name: 'さくら（リボンつき）', col: ['#ff8fc7', '#ff9fd0'], ok: passed('1-6') || save.unlockAll, cond: '1章のチャレンジをクリアすると使える' }
    ];
    var h = '<h3>🎨 きせかえ</h3><div class="mlist">' + skins.map(function (s) {
      return '<button class="btn' + (save.skin === s.id ? ' primary' : '') + '" data-act="skin" data-id="' + s.id + '"' + (s.ok ? '' : ' disabled') + '><span class="skinrow"><span class="sw" style="background:' + s.col[0] + '"></span><span class="sw" style="background:' + s.col[1] + '"></span>' + s.name + (s.ok ? '' : '<span class="small">　🔒 ' + s.cond + '</span>') + '</span></button>';
    }).join('') + '</div><p class="small">ほかのきせかえは、これから増やしていくよ。</p><div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modalActs.skin = function (b) { save.skin = b.dataset.id; writeSave(); VIEW.setRobotSkin(save.skin); log({ e: 'skin', v: save.skin }); openSkins(); };
    modalActs.close = closeModal;
    modal(h);
  }

  /* ---------- 設定・保護者メニュー ---------- */
  function openSettings() {
    AUDIO.sfx('tap');
    var h = '<h3>⚙️ 設定</h3>' +
      '<div class="toggle"><span>BGM</span><button class="btn' + (save.bgm ? ' green' : '') + '" data-act="tBgm">' + (save.bgm ? 'ON' : 'OFF') + '</button></div>' +
      '<div class="toggle"><span>効果音</span><button class="btn' + (save.se ? ' green' : '') + '" data-act="tSe">' + (save.se ? 'ON' : 'OFF') + '</button></div>' +
      '<p class="small">iPhoneはマナーモードだと音が出ないことがあります。</p>' +
      '<div class="mrow"><button class="btn" data-act="parent">👪 保護者メニュー</button><button class="btn" data-act="close">とじる</button></div>' +
      '<p class="small">ROBOTS CODE ' + VERSION + '（試作中）。3D表示に three.js（MIT License）を使っています。</p>';
    modalActs.tBgm = function () { save.bgm = !save.bgm; writeSave(); AUDIO.setOn('bgm', save.bgm); openSettings(); };
    modalActs.tSe = function () { save.se = !save.se; writeSave(); AUDIO.setOn('se', save.se); openSettings(); };
    modalActs.parent = openParent;
    modalActs.close = closeModal;
    modal(h);
  }
  function openParent() {
    var h = '<h3>👪 保護者メニュー</h3>' +
      '<p class="small">遊んだ記録（ステージごとの挑戦回数・失敗の理由・ヒント・かかった時間）はこの端末の中だけに保存されています。下のボタンでコピーして、改善の相談に使ってください。</p>' +
      '<div class="mlist">' +
      '<button class="btn primary" data-act="copyLog">📋 遊んだ記録をコピー（' + logArr.length + '件）</button>' +
      '<button class="btn' + (save.unlockAll ? ' green' : '') + '" data-act="tAll">🔓 全ステージを開ける：' + (save.unlockAll ? 'ON' : 'OFF') + '</button>' +
      '<button class="btn" data-act="clrLog">🧹 遊んだ記録を消す</button>' +
      '<button class="btn red" data-act="clrSave">⚠ セーブデータを消す</button>' +
      '<button class="btn ghost" data-act="back">もどる</button></div>' +
      '<p class="small">' + VERSION + '</p>';
    modalActs.copyLog = function () { copyText(buildReport()); };
    modalActs.tAll = function () { save.unlockAll = !save.unlockAll; writeSave(); log({ e: 'unlockAll', v: save.unlockAll ? 1 : 0 }); openParent(); if (screen === 'scSelect') showSelect(); };
    modalActs.clrLog = function () { if (!confirmTwice('clrLog')) return; logArr = []; try { localStorage.removeItem(LS_LOG); } catch (e) {} toast('記録を消しました'); openParent(); };
    modalActs.clrSave = function () {
      if (!confirmTwice('clrSave')) return;
      save = defSave(); writeSave(); toast('セーブデータを消しました'); closeModal(); showTitle();
    };
    modalActs.back = openSettings;
    modal(h);
  }
  var confirmState = {};
  function confirmTwice(k) {
    var now = Date.now();
    if (confirmState[k] && now - confirmState[k] < 4000) { confirmState[k] = 0; return true; }
    confirmState[k] = now; toast('もう一度おすと実行します'); return false;
  }
  function copyText(text) {
    function fallback() {
      var h = '<h3>記録</h3><p class="small">自動でコピーできなかったので、下の文字を長おししてコピーしてください。</p><textarea id="logTa" style="width:100%;height:50vh;font-size:12px" readonly>' + esc(text) + '</textarea><div class="mrow"><button class="btn" data-act="back">もどる</button></div>';
      modalActs.back = openParent;
      modal(h);
      var ta = $('logTa'); ta.focus(); ta.select();
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { toast('コピーしました。チャットなどに貼りつけてください', 2600); log({ e: 'copy' }); }, fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) { var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function dur(ms) { var s = Math.round(ms / 1000); return s >= 60 ? Math.floor(s / 60) + '分' + (s % 60) + '秒' : s + '秒'; }
  function buildReport() {
    var L = [];
    L.push('ROBOTS CODE 遊んだ記録 ' + VERSION + '（' + fmt(Date.now()) + ' に書き出し）');
    L.push('画面 ' + window.innerWidth + '×' + window.innerHeight + ' / ' + (navigator.userAgent || '').replace(/^Mozilla\/5\.0 /, '').slice(0, 80));
    var A = {};
    logArr.forEach(function (e) {
      if (!e.s) return;
      var a = A[e.s] || (A[e.s] = { runs: 0, clear: 0, fail: 0, inc: 0, stop: 0, reasons: {}, warns: {}, wruns: 0, hint: 0, time: 0, opens: 0, lastProg: '', skip: 0 });
      if (e.e === 'run' && e.w) { a.wruns++; var wr = SIM.REASONS[e.wc] || e.wc; a.warns[wr] = (a.warns[wr] || 0) + 1; }
      if (e.e === 'start') a.opens++;
      if (e.e === 'run') {
        a.runs++;
        if (e.r === 'clear') a.clear++; else if (e.r === 'fail' || e.r === 'limit') { a.fail++; var rs = SIM.REASONS[e.c] || e.c; a.reasons[rs] = (a.reasons[rs] || 0) + 1; } else if (e.r === 'incomplete') a.inc++; else if (e.r === 'stop') a.stop++;
        if (e.prog) a.lastProg = e.prog;
      }
      if (e.e === 'hint') a.hint = Math.max(a.hint, e.lv);
      if (e.e === 'leave' || e.e === 'hide') a.time += Math.min(e.dur || 0, 3600000);
      if (e.e === 'skip') a.skip = 1;
    });
    L.push('');
    L.push('【ステージごと】');
    STAGES.forEach(function (st) {
      var a = A[st.id]; if (!a) return;
      var ss = save.st[st.id] || {};
      L.push(st.id + ' ' + st.name + '：開いた' + a.opens + '回・実行' + a.runs + '回（クリア' + a.clear + '・失敗' + a.fail + '・とちゅう' + a.inc + (a.stop ? '・止めた' + a.stop : '') + '）' +
        ' ヒント' + a.hint + ' バッジ ' + (ss.c ? '✓' : '－') + (ss.s ? '◆' : '－') + (ss.f ? '⚡' : '－') + (ss.p ? '' : ' 未クリア') + (a.skip ? ' とばした' : '') + ' 時間' + dur(a.time) +
        (ss.bb != null ? ' 最少ブロック' + ss.bb + '（めやす' + st.target.blocks + '）' : ''));
      var rs = Object.keys(a.reasons);
      if (rs.length) L.push('　失敗の理由：' + rs.map(function (k) { return k + '×' + a.reasons[k]; }).join('、'));
      var ws = Object.keys(a.warns);
      if (ws.length) L.push('　うまくできなかった命令があった実行：' + a.wruns + '回（さいしょの1つ：' + ws.map(function (k) { return k + '×' + a.warns[k]; }).join('、') + '）');
      if (a.lastProg) L.push('　最後に実行したプログラム：' + a.lastProg);
    });
    var last = null;
    for (var i = logArr.length - 1; i >= 0; i--) if (logArr[i].s) { last = logArr[i]; break; }
    if (last) L.push('最後にいたステージ：' + last.s + (passed(last.s) ? '（クリア済み）' : '（まだクリアしていない）'));
    L.push('');
    L.push('【くわしい記録（新しい順・最大300件）】');
    var NAME = { start: '開始', leave: 'ステージを出た', hide: 'アプリを離れた', pass: 'クリア', hint: 'ヒント', skip: 'とばした', skin: 'きせかえ', copy: '記録をコピー', unlockAll: '全ステージ開放' };
    logArr.slice(-300).reverse().forEach(function (e) {
      var s = fmt(e.t) + ' ' + (e.s || '') + ' ';
      if (e.e === 'run') {
        var r = e.r === 'clear' ? 'クリア' + (e.sh ? '◆' : '') + (e.fa ? '⚡' : '') + (e.ps ? '' : '（バッジ不足）') : e.r === 'fail' ? '失敗（' + (SIM.REASONS[e.c] || e.c) + '）' : e.r === 'incomplete' ? 'とちゅうで終わった' : e.r === 'limit' ? '終わらない' : '止めた';
        s += '実行 ' + r + ' ブロック' + e.b + ' ターン' + e.tu + (e.w ? ' できなかった命令' + e.w + '（さいしょ：' + (SIM.REASONS[e.wc] || e.wc) + '）' : '');
      } else {
        s += NAME[e.e] || e.e;
        if (e.lv) s += e.lv;
        if (e.dur) s += '（' + dur(e.dur) + '）';
        if (e.v != null) s += ' ' + e.v;
      }
      L.push(s);
    });
    return L.join('\n');
  }

  /* ---------- 共通 ---------- */
  document.addEventListener('pointerdown', function () { AUDIO.unlock(); }, { capture: true });
  document.addEventListener('visibilitychange', function () {
    if (screen !== 'scGame' || !G.st) return;
    if (document.hidden) { log({ e: 'hide', s: G.st.id, dur: Date.now() - G.t0 }); }
    else G.t0 = Date.now();
  });
  AUDIO.setOn('se', save.se);
  AUDIO.setOn('bgm', save.bgm);
  $('ver').textContent = 'ROBOTS CODE ' + VERSION;
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  showTitle();
  window.ROBOCODE = { save: function () { return save; }, report: buildReport, openStage: openStage, G: G };
})();
